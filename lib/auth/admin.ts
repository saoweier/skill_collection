import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import type { SafeUser } from '@/lib/types';
import { getCurrentUserFromRequest } from './get-current-user';

export function adminUsernames(): string[] {
  return (process.env.ADMIN_USERNAMES ?? '')
    .split(/[\n,]/)
    .map((item) => item.trim())
    .filter(Boolean);
}

export function isAdminUser(user: SafeUser | null): boolean {
  if (!user) return false;
  const admins = adminUsernames();
  if (!admins.length) return false;
  return admins.includes(user.username);
}

export async function requireAdmin(req: NextRequest): Promise<{ ok: true; user: SafeUser } | { ok: false; response: Response }> {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return { ok: false, response: NextResponse.json({ error: { message: '请先登录' } }, { status: 401 }) };
  }
  if (!isAdminUser(user)) {
    return { ok: false, response: NextResponse.json({ error: { message: '需要管理员权限' } }, { status: 403 }) };
  }
  return { ok: true, user };
}
