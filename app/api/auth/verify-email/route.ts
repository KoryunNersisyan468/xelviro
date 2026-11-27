import { NextRequest, NextResponse } from 'next/server';
import { getCurrentStoredUser } from '@/lib/server/auth';
import { isSameOriginOrLocal } from '@/lib/server/security';
import { mutateStore, sanitizePublicUser } from '@/lib/server/store';

export async function POST(request: NextRequest) {
  if (!isSameOriginOrLocal(request)) {
    return NextResponse.json({ error: 'Invalid origin.' }, { status: 403 });
  }

  const currentUser = await getCurrentStoredUser();
  if (!currentUser) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const updated = await mutateStore((store) => {
    const user = store.users.find((u) => u.id === currentUser.id);
    if (!user) return null;
    user.emailVerified = true;
    user.verificationToken = null;
    user.updatedAt = new Date().toISOString();
    return sanitizePublicUser(user);
  });

  return NextResponse.json({ user: updated });
}
