import fs from 'node:fs/promises';
import path from 'node:path';
import crypto from 'node:crypto';
import { LOCALES, normalizeLocale, type Locale } from '@/lib/i18n/config';
import { TOOL_REGISTRY } from '@/lib/tools/registry';
import { TOOL_CATEGORIES } from '@/lib/tools/categories';
import { INITIAL_BLOG_ARTICLES, type BlogArticle } from '@/lib/blog/posts';
import {
  DEFAULT_ADVERTISING_CONFIG,
  type AdvertisingConfig,
} from '@/lib/advertising/config';

export type UserRole = 'user' | 'admin';

export interface StoredUser {
  id: string;
  email: string;
  displayName: string;
  passwordHash: string;
  role: UserRole;
  isActive: boolean;
  emailVerified: boolean;
  verificationToken: string | null;
  resetToken: string | null;
  resetTokenExpiresAt: string | null;
  preferredLocale: Locale;
  preferredTheme: 'light' | 'dark' | 'system';
  createdAt: string;
  updatedAt: string;
}

export interface StoredSession {
  id: string;
  userId: string;
  expiresAt: string;
  createdAt: string;
}

export interface ToolRuntimeConfig {
  slug: string;
  enabled: boolean;
  featured: boolean;
  usageCount: number;
}

export interface CategoryOverride {
  id: string;
  nameEn: string;
  nameRu: string;
  nameHy: string;
  names?: Partial<Record<Locale, string>>;
}

export interface SavedToolRecord {
  userId: string;
  toolSlug: string;
  createdAt: string;
}

export interface UsageHistoryRecord {
  id: string;
  userId: string | null;
  kind: 'tool' | 'ai';
  slug: string;
  locale: Locale;
  createdAt: string;
}

export interface AIUsageLog {
  id: string;
  userId: string | null;
  moduleSlug: string;
  provider: string;
  model: string;
  locale: Locale;
  promptChars: number;
  status: 'success' | 'error';
  errorCode?: string;
  createdAt: string;
}

export interface Announcement {
  id: string;
  titleEn: string;
  titleRu: string;
  titleHy: string;
  titles?: Partial<Record<Locale, string>>;
  active: boolean;
  createdAt: string;
}

export interface ContactMessage {
  id: string;
  name: string;
  email: string;
  subject: string;
  message: string;
  resolved: boolean;
  createdAt: string;
}

export interface ErrorLogRecord {
  id: string;
  source: string;
  message: string;
  createdAt: string;
}

export interface PlatformConfig {
  aiRateLimitPerMinute: number;
  aiMaxInputChars: number;
  maintenanceMode: boolean;
  allowRegistrations: boolean;
}

export interface StoreSchema {
  users: StoredUser[];
  sessions: StoredSession[];
  toolConfigs: Record<string, ToolRuntimeConfig>;
  categoryOverrides: Record<string, CategoryOverride>;
  savedTools: SavedToolRecord[];
  usageHistory: UsageHistoryRecord[];
  aiLogs: AIUsageLog[];
  blogPosts: BlogArticle[];
  announcements: Announcement[];
  contactMessages: ContactMessage[];
  errorLogs: ErrorLogRecord[];
  platformConfig: PlatformConfig;
  advertisingConfig: AdvertisingConfig;
}

const DATA_DIR = path.join(process.cwd(), 'data');
const STORE_PATH = path.join(DATA_DIR, 'toolbox-store.json');

export function resolveCategoryName(
  override: CategoryOverride | undefined,
  fallback: Record<Locale, string>,
  locale: Locale
): string {
  if (!override) return fallback[locale];
  const fromMap = override.names?.[locale]?.trim();
  if (fromMap) return fromMap;
  if (locale === 'ru' && override.nameRu?.trim()) return override.nameRu;
  if (locale === 'hy' && override.nameHy?.trim()) return override.nameHy;
  if (locale === 'en' && override.nameEn?.trim()) return override.nameEn;
  return fallback[locale];
}

export function resolveAnnouncementTitle(
  announcement: Announcement | undefined,
  locale: Locale
): string | null {
  if (!announcement) return null;
  const fromMap = announcement.titles?.[locale]?.trim();
  if (fromMap) return fromMap;
  if (locale === 'ru' && announcement.titleRu?.trim()) return announcement.titleRu;
  if (locale === 'hy' && announcement.titleHy?.trim()) return announcement.titleHy;
  return announcement.titleEn || announcement.titles?.en || null;
}

function backfillBlogPost(post: BlogArticle): BlogArticle {
  const initialMatch = INITIAL_BLOG_ARTICLES.find((a) => a.slug === post.slug);
  const category = {} as Record<Locale, string>;
  const title = {} as Record<Locale, string>;
  const excerpt = {} as Record<Locale, string>;
  const body = {} as Record<Locale, string[]>;

  for (const loc of LOCALES) {
    category[loc] =
      post.category?.[loc] || initialMatch?.category?.[loc] || post.category?.en || 'Editorial';
    title[loc] = post.title?.[loc] || initialMatch?.title?.[loc] || post.title?.en || '';
    excerpt[loc] = post.excerpt?.[loc] || initialMatch?.excerpt?.[loc] || post.excerpt?.en || '';
    const existingBody = post.body?.[loc];
    body[loc] =
      Array.isArray(existingBody) && existingBody.length > 0
        ? existingBody
        : initialMatch?.body?.[loc] || post.body?.en || [];
  }

  return {
    ...post,
    category,
    title,
    excerpt,
    body,
  };
}

function createInitialStore(): StoreSchema {
  const toolConfigs: Record<string, ToolRuntimeConfig> = {};
  for (const t of TOOL_REGISTRY) {
    toolConfigs[t.slug] = {
      slug: t.slug,
      enabled: true,
      featured: Boolean(t.featured),
      usageCount: 0,
    };
  }

  const categoryOverrides: Record<string, CategoryOverride> = {};
  for (const c of TOOL_CATEGORIES) {
    categoryOverrides[c.id] = {
      id: c.id,
      nameEn: c.name.en,
      nameRu: c.name.ru,
      nameHy: c.name.hy,
      names: { ...c.name },
    };
  }

  return {
    users: [],
    sessions: [],
    toolConfigs,
    categoryOverrides,
    savedTools: [],
    usageHistory: [],
    aiLogs: [],
    blogPosts: INITIAL_BLOG_ARTICLES,
    announcements: [],
    contactMessages: [],
    errorLogs: [],
    platformConfig: {
      aiRateLimitPerMinute: 15,
      aiMaxInputChars: 12000,
      maintenanceMode: false,
      allowRegistrations: true,
    },
    advertisingConfig: {
      ...DEFAULT_ADVERTISING_CONFIG,
      enabled: process.env.NEXT_PUBLIC_ADSENSE_ENABLED === 'true',
      publisherId: /^ca-pub-\d{16}$/.test((process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID || '').trim())
        ? (process.env.NEXT_PUBLIC_ADSENSE_PUBLISHER_ID || '').trim()
        : '',
      autoAds: process.env.NEXT_PUBLIC_ADSENSE_AUTO_ADS === 'true',
    },
  };
}

declare global {
  var _storeMutex: Promise<void> | undefined;
}

async function readStoreRaw(): Promise<StoreSchema> {
  try {
    const raw = await fs.readFile(STORE_PATH, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoreSchema>;
    const defaults = createInitialStore();

    const mergedCategories: Record<string, CategoryOverride> = { ...defaults.categoryOverrides };
    for (const [id, existing] of Object.entries(parsed.categoryOverrides ?? {})) {
      const def = defaults.categoryOverrides[id];
      mergedCategories[id] = {
        id,
        nameEn: existing.nameEn || def?.nameEn || id,
        nameRu: existing.nameRu || def?.nameRu || id,
        nameHy: existing.nameHy || def?.nameHy || id,
        names: {
          ...(def?.names ?? {}),
          ...(existing.names ?? {}),
          ...(existing.nameEn ? { en: existing.nameEn } : {}),
          ...(existing.nameRu ? { ru: existing.nameRu } : {}),
          ...(existing.nameHy ? { hy: existing.nameHy } : {}),
        },
      };
    }

    const migratedPosts =
      parsed.blogPosts && parsed.blogPosts.length > 0
        ? parsed.blogPosts.map(backfillBlogPost)
        : defaults.blogPosts;

    const migratedUsers = Array.isArray(parsed.users)
      ? parsed.users.map((u) => ({
          ...u,
          preferredLocale: normalizeLocale(u.preferredLocale),
        }))
      : defaults.users;

    return {
      ...defaults,
      ...parsed,
      users: migratedUsers,
      toolConfigs: { ...defaults.toolConfigs, ...(parsed.toolConfigs ?? {}) },
      categoryOverrides: mergedCategories,
      platformConfig: { ...defaults.platformConfig, ...(parsed.platformConfig ?? {}) },
      advertisingConfig: {
        ...defaults.advertisingConfig,
        ...(parsed.advertisingConfig ?? {}),
        placements: {
          ...defaults.advertisingConfig.placements,
          ...(parsed.advertisingConfig?.placements ?? {}),
        },
      },
      blogPosts: migratedPosts,
    };
  } catch {
    const initial = createInitialStore();
    await writeStoreRaw(initial);
    return initial;
  }
}

async function writeStoreRaw(store: StoreSchema): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  const tmpPath = `${STORE_PATH}.${crypto.randomUUID()}.tmp`;
  await fs.writeFile(tmpPath, JSON.stringify(store, null, 2), 'utf8');
  await fs.rename(tmpPath, STORE_PATH);
}

export async function readStore(): Promise<StoreSchema> {
  return readStoreRaw();
}

export async function mutateStore<T>(fn: (store: StoreSchema) => T | Promise<T>): Promise<T> {
  const prev = global._storeMutex ?? Promise.resolve();
  let result!: T;
  const next = prev.then(async () => {
    const store = await readStoreRaw();
    result = await fn(store);
    await writeStoreRaw(store);
  });
  global._storeMutex = next.catch(() => {});
  await next;
  return result;
}

export function sanitizePublicUser(user: StoredUser) {
  return {
    id: user.id,
    email: user.email,
    displayName: user.displayName,
    role: user.role,
    isActive: user.isActive,
    emailVerified: user.emailVerified,
    preferredLocale: normalizeLocale(user.preferredLocale),
    preferredTheme: user.preferredTheme,
    createdAt: user.createdAt,
  };
}

export type PublicUser = ReturnType<typeof sanitizePublicUser>;
