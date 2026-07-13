import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getCurrentUserFromRequest } from '@/lib/auth/get-current-user';
import { deleteOwnedSkill, getSkillByName, replaceOwnedPackage, updateOwnedSkill } from '@/lib/data/skills';
import { isCategory } from '@/lib/data/format';
import type { Category } from '@/lib/types';

export async function PATCH(req: NextRequest, { params }: { params: { name: string } }) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) return NextResponse.json({ error: { message: '请先登录' } }, { status: 401 });
  const skill = getSkillByName(params.name);
  if (!skill || skill.authorId !== user.id) return NextResponse.json({ error: { message: '无权修改' } }, { status: 403 });
  const body = (await req.json().catch(() => ({}))) as {
    desc?: string; trigger?: string; tags?: string[]; icon?: string; cat?: Category; uploadId?: string; usageGuide?: string;
  };
  if (body.uploadId) {
    const updated = await replaceOwnedPackage(user.id, params.name, body.uploadId);
    return NextResponse.json({ skill: updated });
  }
  if (body.cat !== undefined && !isCategory(body.cat)) {
    return NextResponse.json({ error: { field: 'cat', message: '请选择有效分类' } }, { status: 400 });
  }
  if (body.icon !== undefined && (!body.icon.trim() || body.icon.trim().length > 16)) {
    return NextResponse.json({ error: { field: 'icon', message: '请输入 1–16 个字符的图标' } }, { status: 400 });
  }
  const updated = await updateOwnedSkill(user.id, params.name, body);
  if (!updated) return NextResponse.json({ error: { message: '更新失败，请稍后重试' } }, { status: 400 });
  return NextResponse.json({ skill: updated });
}

export async function DELETE(req: NextRequest, { params }: { params: { name: string } }) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) return NextResponse.json({ error: { message: '请先登录' } }, { status: 401 });
  const body = (await req.json().catch(() => ({}))) as { confirm?: string };
  if (body.confirm !== params.name) return NextResponse.json({ error: { message: '请输入技能名确认删除' } }, { status: 400 });
  if (!(await deleteOwnedSkill(user.id, params.name))) return NextResponse.json({ error: { message: '无权删除' } }, { status: 403 });
  return NextResponse.json({ deleted: true });
}
