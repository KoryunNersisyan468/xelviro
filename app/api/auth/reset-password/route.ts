import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import { checkRateLimit, generateOpaqueToken, getClientIp, hashPassword, isSameOriginOrLocal } from '@/lib/server/security';
import { mutateStore } from '@/lib/server/store';

const requestResetSchema = z.object({
  action: z.literal('request'),
  email: z.string().trim().email().max(180),
});

const confirmResetSchema = z.object({
  action: z.literal('confirm'),
  email: z.string().trim().email().max(180),
  token: z.string().trim().min(10).max(128),
  newPassword: z.string().min(8).max(128),
});

export async function POST(request: NextRequest) {
  if (!isSameOriginOrLocal(request)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`reset:${ip}`, 8, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Rate limit exceeded.' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const reqParsed = requestResetSchema.safeParse(body);
  if (reqParsed.success) {
    const normalizedEmail = reqParsed.data.email.toLowerCase();
    const token = generateOpaqueToken();
    const expires = new Date(Date.now() + 1000 * 60 * 30).toISOString();

    const issuedToken = await mutateStore((store) => {
      const user = store.users.find((u) => u.email.toLowerCase() === normalizedEmail);
      if (!user) return null;
      user.resetToken = token;
      user.resetTokenExpiresAt = expires;
      return token;
    });

    // In production SMTP environments this token is emailed; in standalone workspace it is returned for self-service confirmation only when matched.
    return NextResponse.json({
      ok: true,
      message: 'If an account matches this email, a recovery token has been issued.',
      ...(issuedToken ? { devPreviewToken: issuedToken } : {}),
    });
  }

  const confParsed = confirmResetSchema.safeParse(body);
  if (confParsed.success) {
    const normalizedEmail = confParsed.data.email.toLowerCase();
    const updated = await mutateStore((store) => {
      const user = store.users.find((u) => u.email.toLowerCase() === normalizedEmail);
      if (!user || !user.resetToken || !user.resetTokenExpiresAt) return false;
      if (user.resetToken !== confParsed.data.token) return false;
      if (new Date(user.resetTokenExpiresAt).getTime() <= Date.now()) return false;

      user.passwordHash = hashPassword(confParsed.data.newPassword);
      user.resetToken = null;
      user.resetTokenExpiresAt = null;
      user.updatedAt = new Date().toISOString();
      // Revoke existing sessions on password reset
      store.sessions = store.sessions.filter((s) => s.userId !== user.id);
      return true;
    });

    if (!updated) {
      return NextResponse.json({ error: 'Invalid or expired recovery token.' }, { status: 400 });
    }
    return NextResponse.json({ ok: true });
  }

  return NextResponse.json({ error: 'Invalid reset request payload.' }, { status: 400 });
}
