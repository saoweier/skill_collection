import { NextResponse } from 'next/server';
import { createUser, findUserByEmail, findUserByUsername } from '@/lib/auth/users';
import { createSession } from '@/lib/auth/session';
import { setSessionCookie } from '@/lib/auth/cookies';

function fieldError(field: string, message: string) {
  return NextResponse.json({ error: { field, message } }, { status: 400 });
}

export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as {
    email?: string;
    username?: string;
    password?: string;
  };
  const email = String(body.email ?? '').trim();
  const username = String(body.username ?? '').trim();
  const password = String(body.password ?? '');

  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return fieldError('email', '邮箱格式不正确');
  if (username.length < 2) return fieldError('username', '用户名至少 2 个字符');
  if (password.length < 8) return fieldError('password', '密码至少 8 位');
  if (findUserByEmail(email)) return fieldError('email', '该邮箱已注册');
  if (findUserByUsername(username)) return fieldError('username', '该用户名已被占用');

  const user = await createUser({ email, username, password });
  const token = await createSession(user.id);
  const res = NextResponse.json({ user });
  setSessionCookie(res, token);
  return res;
}
