import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getCurrentUserFromRequest } from '@/lib/auth/get-current-user';
import { addScore, getRatingReviews, getSkillByName } from '@/lib/data/skills';
import type { Scores } from '@/lib/types';

const DIMS = ['t', 'c', 'u', 'r', 'st'] as const;

export async function POST(req: NextRequest, { params }: { params: { name: string } }) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: { message: '请先登录后再评分' } }, { status: 401 });
  }

  const skill = getSkillByName(params.name);
  if (!skill) {
    return NextResponse.json({ error: { message: '技能不存在' } }, { status: 404 });
  }

  const body = (await req.json().catch(() => ({}))) as { s?: Partial<Scores>; comment?: string };
  const s = body.s;
  if (!s || typeof s !== 'object') {
    return NextResponse.json({ error: { message: '评分数据缺失' } }, { status: 400 });
  }

  const parsed: Scores = { t: 0, c: 0, u: 0, r: 0, st: 0 };
  for (const d of DIMS) {
    const v = Number(s[d]);
    if (!Number.isFinite(v) || v < 1 || v > 5) {
      return NextResponse.json({ error: { field: d, message: '每个维度需为 1-5 的整数' } }, { status: 400 });
    }
    parsed[d] = v;
  }

  const rawComment = body.comment ? String(body.comment).trim() : '';
  if (rawComment.length > 1000) {
    return NextResponse.json({ error: { field: 'comment', message: '使用评价不能超过 1000 字' } }, { status: 400 });
  }
  const comment = rawComment || undefined;
  const updated = await addScore(params.name, {
    skillId: skill.id ?? '',
    userId: user.id,
    s: parsed,
    comment,
  });

  return NextResponse.json({
    score: updated?.score ?? 0,
    scCount: updated?.scCount ?? 0,
    s: updated?.s,
    review: getRatingReviews(params.name).find((item) => item.username === user.username) ?? null,
  });
}
