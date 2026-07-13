import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { findUserByEmail } from '@/lib/auth/users';
import { verifyPassword } from '@/lib/auth/password';
import { createSession } from '@/lib/auth/session';
import { setSessionCookie } from '@/lib/auth/cookies';

export async function POST(req: NextRequest) {
  const body = (await req.json().catch(() => ({}))) as { email?: string; password?: string };
  const email = String(body.email ?? '').trim();
  const password = String(body.password ?? '');

  const user = findUserByEmail(email);
  const ok = user ? verifyPassword(password, user.salt, user.passwordHash) : false;
  if (!user || !ok) {
    return NextResponse.json({ error: { message: '邮箱或密码错误' } }, { status: 401 });
  }

  const token = await createSession(user.id);
  const res = NextResponse.json({ user: { id: user.id, username: user.username } });
  setSessionCookie(res, token);
  return res;
}
