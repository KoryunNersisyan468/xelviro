import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import crypto from 'node:crypto';
import { getCurrentStoredUser } from '@/lib/server/auth';
import { isSameOriginOrLocal } from '@/lib/server/security';
import { mutateStore, readStore, sanitizePublicUser } from '@/lib/server/store';
import type { AdPlacementId } from '@/lib/advertising/config';
import { LOCALES, type Locale } from '@/lib/i18n/config';
import { TOOL_CATEGORIES } from '@/lib/tools/categories';

async function verifyAdmin() {
  const user = await getCurrentStoredUser();
  if (!user) return { error: NextResponse.json({ error: 'Unauthorized' }, { status: 401 }), user: null };
  if (user.role !== 'admin') return { error: NextResponse.json({ error: 'Forbidden' }, { status: 403 }), user: null };
  return { error: null, user };
}

export async function GET() {
  const { error } = await verifyAdmin();
  if (error) return error;

  const store = await readStore();
  const totalToolRuns = Object.values(store.toolConfigs).reduce((acc, t) => acc + t.usageCount, 0);

  return NextResponse.json({
    metrics: {
      totalUsers: store.users.length,
      activeTools: Object.values(store.toolConfigs).filter((t) => t.enabled).length,
      totalToolRuns,
      aiRequests: store.aiLogs.length,
    },
    users: store.users.map(sanitizePublicUser),
    toolConfigs: store.toolConfigs,
    categoryOverrides: store.categoryOverrides,
    blogPosts: store.blogPosts,
    aiLogs: store.aiLogs.slice(-100).reverse(),
    platformConfig: store.platformConfig,
    advertisingConfig: store.advertisingConfig,
    announcements: store.announcements,
    contactMessages: store.contactMessages,
    errorLogs: store.errorLogs.slice(-50).reverse(),
  });
}

const adminActionSchema = z.discriminatedUnion('type', [
  z.object({
    type: z.literal('toggleUserRole'),
    userId: z.string().min(1),
  }),
  z.object({
    type: z.literal('toggleUserActive'),
    userId: z.string().min(1),
  }),
  z.object({
    type: z.literal('updateToolConfig'),
    slug: z.string().min(1),
    enabled: z.boolean().optional(),
    featured: z.boolean().optional(),
  }),
  z.object({
    type: z.literal('updateCategory'),
    id: z.string().min(1),
    nameEn: z.string().trim().min(2).max(80),
    nameRu: z.string().trim().min(2).max(80),
    nameHy: z.string().trim().min(2).max(80),
    names: z.record(z.enum(LOCALES), z.string().trim().max(80)).optional(),
  }),
  z.object({
    type: z.literal('updatePlatformConfig'),
    aiRateLimitPerMinute: z.number().int().min(1).max(120),
    aiMaxInputChars: z.number().int().min(500).max(32000),
    maintenanceMode: z.boolean(),
    allowRegistrations: z.boolean(),
  }),
  z.object({
    type: z.literal('createBlogPost'),
    slug: z.string().trim().min(3).max(120),
    titleEn: z.string().trim().min(3).max(160),
    titleRu: z.string().trim().min(3).max(160),
    titleHy: z.string().trim().min(3).max(160),
    excerptEn: z.string().trim().min(10).max(400),
    excerptRu: z.string().trim().min(10).max(400),
    excerptHy: z.string().trim().min(10).max(400),
    bodyEn: z.string().trim().min(10).max(8000),
    bodyRu: z.string().trim().min(10).max(8000),
    bodyHy: z.string().trim().min(10).max(8000),
    titles: z.record(z.enum(LOCALES), z.string().trim().max(160)).optional(),
    excerpts: z.record(z.enum(LOCALES), z.string().trim().max(400)).optional(),
    bodies: z.record(z.enum(LOCALES), z.string().trim().max(8000)).optional(),
  }),
  z.object({
    type: z.literal('toggleBlogPublished'),
    id: z.string().min(1),
  }),
  z.object({
    type: z.literal('deleteBlogPost'),
    id: z.string().min(1),
  }),
  z.object({
    type: z.literal('createAnnouncement'),
    titleEn: z.string().trim().min(3).max(200),
    titleRu: z.string().trim().min(3).max(200),
    titleHy: z.string().trim().min(3).max(200),
    titles: z.record(z.enum(LOCALES), z.string().trim().max(200)).optional(),
  }),
  z.object({
    type: z.literal('toggleAnnouncement'),
    id: z.string().min(1),
  }),
  z.object({
    type: z.literal('resolveMessage'),
    id: z.string().min(1),
  }),
  z.object({
    type: z.literal('updateAdvertisingConfig'),
    enabled: z.boolean(),
    publisherId: z
      .string()
      .trim()
      .refine((v) => v === '' || /^ca-pub-\d{16}$/.test(v), {
        message: 'Publisher ID must match ca-pub-XXXXXXXXXXXXXXXX (16 digits) or be empty.',
      }),
    autoAds: z.boolean(),
    requireConsent: z.boolean(),
    excludedPaths: z.array(z.string().trim().max(120)).max(50),
    excludedTools: z.array(z.string().trim().max(80)).max(50),
    placements: z.record(
      z.enum([
        'home-mid',
        'tools-catalog-top',
        'tool-below-output',
        'ai-below-studio',
        'blog-in-article',
        'blog-footer',
      ]),
      z.object({
        enabled: z.boolean(),
        slotId: z
          .string()
          .trim()
          .refine((v) => v === '' || /^\d{6,16}$/.test(v), {
            message: 'Ad slot ID must be numeric (6–16 digits) or empty.',
          }),
        desktop: z.boolean(),
        mobile: z.boolean(),
      })
    ),
  }),
]);

export async function POST(request: NextRequest) {
  if (!isSameOriginOrLocal(request)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }

  const { error, user: adminUser } = await verifyAdmin();
  if (error || !adminUser) return error!;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = adminActionSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Invalid admin command payload.' }, { status: 400 });
  }

  const cmd = parsed.data;

  await mutateStore((store) => {
    switch (cmd.type) {
      case 'toggleUserRole': {
        if (cmd.userId === adminUser.id) break; // prevent self-demotion lockouts
        const target = store.users.find((u) => u.id === cmd.userId);
        if (target) {
          target.role = target.role === 'admin' ? 'user' : 'admin';
          target.updatedAt = new Date().toISOString();
        }
        break;
      }
      case 'toggleUserActive': {
        if (cmd.userId === adminUser.id) break;
        const target = store.users.find((u) => u.id === cmd.userId);
        if (target) {
          target.isActive = !target.isActive;
          target.updatedAt = new Date().toISOString();
        }
        break;
      }
      case 'updateToolConfig': {
        const cfg = store.toolConfigs[cmd.slug];
        if (cfg) {
          if (typeof cmd.enabled === 'boolean') cfg.enabled = cmd.enabled;
          if (typeof cmd.featured === 'boolean') cfg.featured = cmd.featured;
        }
        break;
      }
      case 'updateCategory': {
        const defaultCat = TOOL_CATEGORIES.find((c) => c.id === cmd.id);
        const existingNames = store.categoryOverrides[cmd.id]?.names ?? defaultCat?.name ?? {};
        store.categoryOverrides[cmd.id] = {
          id: cmd.id,
          nameEn: cmd.nameEn,
          nameRu: cmd.nameRu,
          nameHy: cmd.nameHy,
          names: {
            ...existingNames,
            ...(cmd.names ?? {}),
            en: cmd.nameEn,
            ru: cmd.nameRu,
            hy: cmd.nameHy,
          },
        };
        break;
      }
      case 'updatePlatformConfig': {
        store.platformConfig = {
          aiRateLimitPerMinute: cmd.aiRateLimitPerMinute,
          aiMaxInputChars: cmd.aiMaxInputChars,
          maintenanceMode: cmd.maintenanceMode,
          allowRegistrations: cmd.allowRegistrations,
        };
        break;
      }
      case 'createBlogPost': {
        const safeSlug = cmd.slug.toLowerCase().replace(/[^a-z0-9-]/g, '-');
        const categoryLabels: Record<Locale, string> = {
          en: 'Editorial',
          ru: 'Редакция',
          hy: 'Խմբագրական',
          es: 'Editorial',
          'zh-CN': '编辑精选',
          hi: 'संपादकीय',
          ar: 'تحريري',
          fr: 'Éditorial',
          de: 'Redaktion',
          pt: 'Editorial',
          ja: '編集記事',
          ko: '에디토리얼',
          it: 'Editoriale',
        };
        const titleMap = {} as Record<Locale, string>;
        const excerptMap = {} as Record<Locale, string>;
        const bodyMap = {} as Record<Locale, string[]>;
        for (const loc of LOCALES) {
          titleMap[loc] =
            cmd.titles?.[loc]?.trim() ||
            (loc === 'ru' ? cmd.titleRu : loc === 'hy' ? cmd.titleHy : cmd.titleEn);
          excerptMap[loc] =
            cmd.excerpts?.[loc]?.trim() ||
            (loc === 'ru' ? cmd.excerptRu : loc === 'hy' ? cmd.excerptHy : cmd.excerptEn);
          const rawBody =
            cmd.bodies?.[loc]?.trim() ||
            (loc === 'ru' ? cmd.bodyRu : loc === 'hy' ? cmd.bodyHy : cmd.bodyEn);
          bodyMap[loc] = rawBody.split('\n\n').filter(Boolean);
        }
        store.blogPosts.unshift({
          id: crypto.randomUUID(),
          slug: safeSlug,
          publishedAt: new Date().toISOString().slice(0, 10),
          readMinutes: 4,
          category: categoryLabels,
          title: titleMap,
          excerpt: excerptMap,
          body: bodyMap,
          relatedToolSlugs: ['json-formatter'],
          published: true,
        });
        break;
      }
      case 'toggleBlogPublished': {
        const post = store.blogPosts.find((p) => p.id === cmd.id);
        if (post) post.published = !post.published;
        break;
      }
      case 'deleteBlogPost': {
        store.blogPosts = store.blogPosts.filter((p) => p.id !== cmd.id);
        break;
      }
      case 'createAnnouncement': {
        store.announcements.unshift({
          id: crypto.randomUUID(),
          titleEn: cmd.titleEn,
          titleRu: cmd.titleRu,
          titleHy: cmd.titleHy,
          titles: {
            ...(cmd.titles ?? {}),
            en: cmd.titleEn,
            ru: cmd.titleRu,
            hy: cmd.titleHy,
          },
          active: true,
          createdAt: new Date().toISOString(),
        });
        break;
      }
      case 'toggleAnnouncement': {
        const a = store.announcements.find((x) => x.id === cmd.id);
        if (a) a.active = !a.active;
        break;
      }
      case 'resolveMessage': {
        const m = store.contactMessages.find((x) => x.id === cmd.id);
        if (m) m.resolved = !m.resolved;
        break;
      }
      case 'updateAdvertisingConfig': {
        const current = store.advertisingConfig;
        const nextPlacements = { ...current.placements };
        for (const [k, v] of Object.entries(cmd.placements)) {
          const id = k as AdPlacementId;
          if (nextPlacements[id] && v) {
            nextPlacements[id] = {
              ...nextPlacements[id],
              enabled: v.enabled,
              slotId: v.slotId,
              desktop: v.desktop,
              mobile: v.mobile,
            };
          }
        }
        store.advertisingConfig = {
          enabled: cmd.enabled,
          publisherId: cmd.publisherId,
          autoAds: cmd.autoAds,
          requireConsent: cmd.requireConsent,
          excludedPaths: cmd.excludedPaths.filter(Boolean),
          excludedTools: cmd.excludedTools.filter(Boolean),
          placements: nextPlacements,
        };
        break;
      }
    }
  });

  return NextResponse.json({ ok: true });
}
