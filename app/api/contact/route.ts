import { NextRequest, NextResponse } from 'next/server';
import { z } from 'zod';
import crypto from 'node:crypto';
import { checkRateLimit, getClientIp, isSameOriginOrLocal } from '@/lib/server/security';
import { mutateStore } from '@/lib/server/store';

const contactSchema = z.object({
  name: z.string().trim().min(2).max(100),
  email: z.string().trim().email().max(180),
  subject: z.string().trim().min(2).max(140),
  message: z.string().trim().min(10).max(4000),
});

export async function POST(request: NextRequest) {
  if (!isSameOriginOrLocal(request)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }

  const ip = getClientIp(request);
  const rl = checkRateLimit(`contact:${ip}`, 5, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Too many messages submitted. Try again shortly.' }, { status: 429 });
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: 'Invalid JSON.' }, { status: 400 });
  }

  const parsed = contactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: 'Please complete all contact fields accurately.' }, { status: 400 });
  }

  await mutateStore((store) => {
    store.contactMessages.unshift({
      id: crypto.randomUUID(),
      name: parsed.data.name,
      email: parsed.data.email,
      subject: parsed.data.subject,
      message: parsed.data.message,
      resolved: false,
      createdAt: new Date().toISOString(),
    });
  });

  return NextResponse.json({ ok: true }, { status: 201 });
}
