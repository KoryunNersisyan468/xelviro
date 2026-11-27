import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import crypto from 'node:crypto';
import { checkRateLimit, generateOpaqueToken, getClientIp, hashPassword, isSameOriginOrLocal } from '@/lib/server/security';
import { mutateStore, readStore, sanitizePublicUser } from '@/lib/server/store';
import { createUserSession, isConfiguredAdminEmail, setSessionCookie } from '@/lib/server/auth';

import { LOCALES } from '@/lib/i18n/config';

const registerSchema = z.object({
  email: z.string().trim().email().max(180),
  password: z.string().min(8).max(128),
  displayName: z.string().trim().min(2).max(80),
  preferredLocale: z.enum(LOCALES).optional(),
  preferredTheme: z.enum(['light', 'dark']).optional(),
});

export async function POST(request: NextRequest) {
  if (!isSameOriginOrLocal(request)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`register:${ip}`, 10, 60_000);
  if (!rl.allowed) {
    return NextResponse.json(
      { error: 'Too many registration attempts. Please try again shortly.' },
      { status: 429 }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON body.' }, { status: 400 });
  }

  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { error: 'Validation failed.', issues: parsed.error.flatten().fieldErrors },
      { status: 400 }
    );
  }

  const storeSnapshot = await readStore();
  if (!storeSnapshot.platformConfig.allowRegistrations) {
    return NextResponse.json({ error: 'New registrations are currently paused.' }, { status: 403 });
  }

  const normalizedEmail = parsed.data.email.toLowerCase();
  const verificationToken = generateOpaqueToken();

  const created = await mutateStore((store) => {
    const exists = store.users.some((u) => u.email.toLowerCase() === normalizedEmail);
    if (exists) return null;

    const isFirstAccount = store.users.length === 0;
    const role = isFirstAccount || isConfiguredAdminEmail(normalizedEmail) ? 'admin' : 'user';
    const now = new Date().toISOString();

    const newUser = {
      id: crypto.randomUUID(),
      email: normalizedEmail,
      displayName: parsed.data.displayName,
      passwordHash: hashPassword(parsed.data.password),
      role: role as 'user' | 'admin',
      isActive: true,
      emailVerified: false,
      verificationToken,
      resetToken: null,
      resetTokenExpiresAt: null,
      preferredLocale: parsed.data.preferredLocale ?? 'en',
      preferredTheme: parsed.data.preferredTheme ?? 'light',
      createdAt: now,
      updatedAt: now,
    };
    store.users.push(newUser);
    return newUser;
  });

  if (!created) {
    return NextResponse.json({ error: 'EMAIL_EXISTS' }, { status: 409 });
  }

  const session = await createUserSession(created.id);
  await setSessionCookie(session.token, session.expiresAt);

  return NextResponse.json(
    {
      user: sanitizePublicUser(created),
      verificationPending: true,
    },
    { status: 201 }
  );
}
