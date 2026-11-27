import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import crypto from 'node:crypto';
import { getCurrentStoredUser } from '@/lib/server/auth';
import { checkRateLimit, getClientIp, isSameOriginOrLocal } from '@/lib/server/security';
import { mutateStore } from '@/lib/server/store';
import { getToolBySlug } from '@/lib/tools/registry';

import { LOCALES } from '@/lib/i18n/config';

const usageSchema = z.object({
  action: z.enum(['record', 'toggleSave']),
  slug: z.string().trim().min(1).max(120),
  locale: z.enum(LOCALES).default('en'),
});

export async function POST(request: NextRequest) {
  if (!isSameOriginOrLocal(request)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`usage:${ip}`, 60, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Too many requests.' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = usageSchema.safeParse(body);
  if (!parsed.success || !getToolBySlug(parsed.data.slug)) {
    return NextResponse.json({ error: 'Unknown tool slug.' }, { status: 400 });
  }

  const user = await getCurrentStoredUser();

  if (parsed.data.action === 'toggleSave') {
    if (!user) {
      return NextResponse.json({ error: 'Sign in required to save tools.' }, { status: 401 });
    }
    const saved = await mutateStore((store) => {
      const idx = store.savedTools.findIndex(
        (s) => s.userId === user.id && s.toolSlug === parsed.data.slug
      );
      if (idx >= 0) {
        store.savedTools.splice(idx, 1);
        return false;
      }
      store.savedTools.push({
        userId: user.id,
        toolSlug: parsed.data.slug,
        createdAt: new Date().toISOString(),
      });
      return true;
    });

    return NextResponse.json({ saved });
  }

  await mutateStore((store) => {
    const cfg = store.toolConfigs[parsed.data.slug];
    if (cfg) {
      cfg.usageCount += 1;
    }
    if (user) {
      store.usageHistory.push({
        id: crypto.randomUUID(),
        userId: user.id,
        kind: 'tool',
        slug: parsed.data.slug,
        locale: parsed.data.locale,
        createdAt: new Date().toISOString(),
      });
      if (store.usageHistory.length > 5000) {
        store.usageHistory = store.usageHistory.slice(-4000);
      }
    }
  });

  return NextResponse.json({ ok: true });
}
