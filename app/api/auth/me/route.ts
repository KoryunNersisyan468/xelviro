import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { clearSessionCookie, getCurrentStoredUser } from '@/lib/server/auth';
import { hashPassword, isSameOriginOrLocal, verifyPassword } from '@/lib/server/security';
import { mutateStore, readStore, sanitizePublicUser } from '@/lib/server/store';
import { LOCALES } from '@/lib/i18n/config';

export async function GET() {
  const user = await getCurrentStoredUser();
  if (!user) {
    return NextResponse.json({ user: null, savedTools: [], history: [] });
  }

  const store = await readStore();
  const savedTools = store.savedTools
    .filter((s) => s.userId === user.id)
    .map((s) => s.toolSlug);
  const history = store.usageHistory
    .filter((h) => h.userId === user.id)
    .slice(-30)
    .reverse();

  return NextResponse.json({
    user: sanitizePublicUser(user),
    savedTools,
    history,
  });
}

const patchProfileSchema = z.object({
  displayName: z.string().trim().min(2).max(80).optional(),
  preferredLocale: z.enum(LOCALES).optional(),
  preferredTheme: z.enum(['light', 'dark', 'system']).optional(),
  currentPassword: z.string().min(1).max(128).optional(),
  newPassword: z.string().min(8).max(128).optional(),
});

export async function PATCH(request: NextRequest) {
  if (!isSameOriginOrLocal(request)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const currentUser = await getCurrentStoredUser();
  if (!currentUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = patchProfileSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Validation failed.' }, { status: 400 });
  }

  if (parsed.data.newPassword) {
    if (!parsed.data.currentPassword || !verifyPassword(parsed.data.currentPassword, currentUser.passwordHash)) {
      return NextResponse.json({ error: 'Current password is incorrect.' }, { status: 400 });
    }
  }

  const updated = await mutateStore((store) => {
    const target = store.users.find((u) => u.id === currentUser.id);
    if (!target) return null;

    if (parsed.data.displayName) target.displayName = parsed.data.displayName;
    if (parsed.data.preferredLocale) target.preferredLocale = parsed.data.preferredLocale;
    if (parsed.data.preferredTheme) target.preferredTheme = parsed.data.preferredTheme;
    if (parsed.data.newPassword) target.passwordHash = hashPassword(parsed.data.newPassword);
    target.updatedAt = new Date().toISOString();

    return sanitizePublicUser(target);
  });

  if (!updated) {
    return NextResponse.json({ error: 'User not found.' }, { status: 404 });
  }

  return NextResponse.json({ user: updated });
}

export async function DELETE(request: NextRequest) {
  if (!isSameOriginOrLocal(request)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const currentUser = await getCurrentStoredUser();
  if (!currentUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  await mutateStore((store) => {
    store.users = store.users.filter((u) => u.id !== currentUser.id);
    store.sessions = store.sessions.filter((s) => s.userId !== currentUser.id);
    store.savedTools = store.savedTools.filter((s) => s.userId !== currentUser.id);
    store.usageHistory = store.usageHistory.filter((h) => h.userId !== currentUser.id);
  });

  await clearSessionCookie();
  return NextResponse.json({ deleted: true });
}
