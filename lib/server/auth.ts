import { cookies } from 'next/headers';
import { verifySessionToken, signSessionToken } from './security';
import { mutateStore, readStore, sanitizePublicUser, type PublicUser, type StoredUser } from './store';
import crypto from 'node:crypto';

export const SESSION_COOKIE_NAME = 'toolbox_session';
const SESSION_TTL_MS = 1000 * 60 * 60 * 24 * 14; // 14 days

export async function createUserSession(userId: string): Promise<{ token: string; expiresAt: Date }> {
  const sessionId = crypto.randomUUID();
  const expiresAt = new Date(Date.now() + SESSION_TTL_MS);

  await mutateStore((store) => {
    // Prune expired sessions
    const now = Date.now();
    store.sessions = store.sessions.filter((s) => new Date(s.expiresAt).getTime() > now);
    store.sessions.push({
      id: sessionId,
      userId,
      expiresAt: expiresAt.toISOString(),
      createdAt: new Date().toISOString(),
    });
  });

  return {
    token: signSessionToken(sessionId),
    expiresAt,
  };
}

export async function setSessionCookie(token: string, expiresAt: Date) {
  const cookieStore = await cookies();
  cookieStore.set(SESSION_COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    path: '/',
    expires: expiresAt,
  });
}

export async function clearSessionCookie() {
  const cookieStore = await cookies();
  const existing = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (existing) {
    const sessionId = verifySessionToken(existing);
    if (sessionId) {
      await mutateStore((store) => {
        store.sessions = store.sessions.filter((s) => s.id !== sessionId);
      });
    }
  }
  cookieStore.delete(SESSION_COOKIE_NAME);
}

export async function getCurrentStoredUser(): Promise<StoredUser | null> {
  try {
    const cookieStore = await cookies();
    const rawCookie = cookieStore.get(SESSION_COOKIE_NAME)?.value;
    if (!rawCookie) return null;

    const sessionId = verifySessionToken(rawCookie);
    if (!sessionId) return null;

    const store = await readStore();
    const session = store.sessions.find((s) => s.id === sessionId);
    if (!session) return null;

    if (new Date(session.expiresAt).getTime() <= Date.now()) {
      return null;
    }

    const user = store.users.find((u) => u.id === session.userId);
    if (!user || !user.isActive) return null;

    return user;
  } catch {
    return null;
  }
}

export async function getCurrentUser(): Promise<PublicUser | null> {
  const user = await getCurrentStoredUser();
  return user ? sanitizePublicUser(user) : null;
}

export async function requireAuthUser(): Promise<PublicUser> {
  const user = await getCurrentUser();
  if (!user) {
    throw new Error('UNAUTHORIZED');
  }
  return user;
}

export async function requireAdminUser(): Promise<PublicUser> {
  const user = await requireAuthUser();
  if (user.role !== 'admin') {
    throw new Error('FORBIDDEN');
  }
  return user;
}

export function isConfiguredAdminEmail(email: string): boolean {
  const raw = process.env.ADMIN_EMAILS ?? '';
  const list = raw
    .split(',')
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean);
  return list.includes(email.trim().toLowerCase());
}
