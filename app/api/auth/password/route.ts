import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getCurrentUserFromRequest } from '@/lib/auth/get-current-user';
import { findUserById } from '@/lib/auth/users';
import { verifyPassword } from '@/lib/auth/password';
import { changeCurrentUserPassword } from '@/lib/data/skills';

export async function PATCH(req: NextRequest) {
  const safe = await getCurrentUserFromRequest(req);
  if (!safe) return NextResponse.json({ error: { message: '请先登录' } }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { currentPassword?: string; newPassword?: string };
  const currentPassword = String(body.currentPassword ?? '');
  const newPassword = String(body.newPassword ?? '');
  if (newPassword.length < 8) {
    return NextResponse.json({ error: { field: 'newPassword', message: '新密码至少 8 个字符' } }, { status: 400 });
  }
  const user = findUserById(safe.id);
  if (!user || !verifyPassword(currentPassword, user.salt, user.passwordHash)) {
    return NextResponse.json({ error: { field: 'currentPassword', message: '当前密码不正确' } }, { status: 400 });
  }
  await changeCurrentUserPassword(safe.id, newPassword);
  return NextResponse.json({ ok: true });
}
