import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getCurrentUserFromRequest } from '@/lib/auth/get-current-user';
import { updateCurrentUserProfile } from '@/lib/data/skills';

function validAvatar(value: string): boolean {
  if (!value) return true;
  if (/^avatar:[a-z0-9_-]{1,32}$/i.test(value)) return true;
  try {
    const url = new URL(value);
    return url.protocol === 'https:' || url.protocol === 'http:';
  } catch {
    return false;
  }
}

export async function PATCH(req: NextRequest) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) return NextResponse.json({ error: { message: '请先登录' } }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { displayName?: string; avatarUrl?: string };
  const displayName = String(body.displayName ?? '').trim();
  const avatarUrl = String(body.avatarUrl ?? '').trim();
  if (displayName.length < 2 || displayName.length > 40) {
    return NextResponse.json({ error: { field: 'displayName', message: '显示名称需要 2-40 个字符' } }, { status: 400 });
  }
  if (!validAvatar(avatarUrl)) {
    return NextResponse.json({ error: { field: 'avatarUrl', message: '头像地址需要是 http/https URL 或内置头像标识' } }, { status: 400 });
  }
  const updated = await updateCurrentUserProfile(user.id, { displayName, avatarUrl });
  return NextResponse.json({ user: updated });
}
