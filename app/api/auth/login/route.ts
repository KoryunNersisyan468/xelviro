import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { checkRateLimit, getClientIp, isSameOriginOrLocal, verifyPassword } from '@/lib/server/security';
import { readStore, sanitizePublicUser } from '@/lib/server/store';
import { createUserSession, setSessionCookie } from '@/lib/server/auth';

const loginSchema = z.object({
  email: z.string().trim().email().max(180),
  password: z.string().min(1).max(128),
});

export async function POST(request: NextRequest) {
  if (!isSameOriginOrLocal(request)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`login:${ip}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Too many login attempts. Please wait a minute.' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'INVALID_CREDENTIALS' }, { status: 400 });
  }

  const normalizedEmail = parsed.data.email.toLowerCase();
  const store = await readStore();
  const user = store.users.find((u) => u.email.toLowerCase() === normalizedEmail);

  if (!user || !verifyPassword(parsed.data.password, user.passwordHash)) {
    return NextResponse.json({ error: 'INVALID_CREDENTIALS' }, { status: 401 });
  }

  if (!user.isActive) {
    return NextResponse.json({ error: 'This account has been suspended.' }, { status: 403 });
  }

  const session = await createUserSession(user.id);
  await setSessionCookie(session.token, session.expiresAt);

  return NextResponse.json({ user: sanitizePublicUser(user) });
}
