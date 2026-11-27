import { NextRequest, NextResponse } from 'next/server';
import { clearSessionCookie } from '@/lib/server/auth';
import { isSameOriginOrLocal } from '@/lib/server/security';

export async function POST(request: NextRequest) {
  if (!isSameOriginOrLocal(request)) {
    return NextResponse.json({ error: 'Invalid request origin.' }, { status: 403 });
  }
  await clearSessionCookie();
  return NextResponse.json({ ok: true });
}
