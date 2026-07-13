import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getCurrentUserFromRequest } from '@/lib/auth/get-current-user';
import { deleteUserScore, getUserScore } from '@/lib/data/skills';

export async function GET(req: NextRequest, { params }: { params: { name: string } }) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) return NextResponse.json({ score: null });
  return NextResponse.json({ score: getUserScore(user.id, params.name) ?? null });
}

export async function DELETE(req: NextRequest, { params }: { params: { name: string } }) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) return NextResponse.json({ error: { message: '请先登录' } }, { status: 401 });
  return NextResponse.json({ deleted: await deleteUserScore(user.id, params.name) });
}
