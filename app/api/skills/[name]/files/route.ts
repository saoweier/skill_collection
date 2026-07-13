import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getSkillPackageTextFile } from '@/lib/data/skills';

export async function GET(req: NextRequest, { params }: { params: { name: string } }) {
  const filePath = req.nextUrl.searchParams.get('path') || 'SKILL.md';
  const file = getSkillPackageTextFile(params.name, filePath);
  if (!file) return NextResponse.json({ error: { message: '文件不可预览' } }, { status: 404 });
  return NextResponse.json(file);
}
