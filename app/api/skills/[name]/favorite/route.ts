import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getCurrentUserFromRequest } from '@/lib/auth/get-current-user';
import { getSkillByName, isSkillFavorite, setSkillFavorite } from '@/lib/data/skills';

export async function GET(req: NextRequest, { params }: { params: { name: string } }) {
  const user = await getCurrentUserFromRequest(req);
  const skill = getSkillByName(params.name);
  if (!skill) return NextResponse.json({ error: { message: '技能不存在' } }, { status: 404 });
  return NextResponse.json({ favorite: Boolean(user && skill.id && isSkillFavorite(user.id, skill.id)) });
}

export async function POST(req: NextRequest, { params }: { params: { name: string } }) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) return NextResponse.json({ error: { message: '请先登录' } }, { status: 401 });
  const skill = getSkillByName(params.name);
  if (!skill?.id) return NextResponse.json({ error: { message: '技能不存在' } }, { status: 404 });
  const body = (await req.json().catch(() => ({}))) as { favorite?: boolean };
  return NextResponse.json({ favorite: await setSkillFavorite(user.id, skill.id, Boolean(body.favorite)) });
}
