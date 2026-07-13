import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { createSkill, getAllSkills, getSkillByName } from '@/lib/data/skills';
import { getCurrentUserFromRequest } from '@/lib/auth/get-current-user';
import type { Category } from '@/lib/types';

const VALID_CATS: Category[] = ['前端 / UI', '数据库', '设计审美', '调试 / 诊断', '工程流程', '其他'];

function fieldError(field: string, message: string) {
  return NextResponse.json({ error: { field, message } }, { status: 400 });
}

export async function GET() {
  return NextResponse.json(getAllSkills());
}

export async function POST(req: NextRequest) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) {
    return NextResponse.json({ error: { message: '请先登录' } }, { status: 401 });
  }

  const body = (await req.json().catch(() => ({}))) as {
    n?: string;
    cat?: string;
    icon?: string;
    desc?: string;
    trigger?: string;
    tags?: string[] | string;
    md?: string;
    uploadId?: string;
    usageGuide?: string;
  };

  const n = String(body.n ?? '').trim();
  const cat = String(body.cat ?? '').trim() as Category;
  const icon = String(body.icon ?? '').trim();
  const desc = String(body.desc ?? '').trim();
  const trigger = String(body.trigger ?? '').trim();
  const tagsRaw = Array.isArray(body.tags)
    ? body.tags
    : String(body.tags ?? '')
        .split(/[,，\n]/)
        .map((t) => t.trim())
        .filter(Boolean);
  const md = body.md != null ? String(body.md).trim() : '';
  const uploadId = body.uploadId != null ? String(body.uploadId).trim() : '';
  const usageGuide = body.usageGuide != null ? String(body.usageGuide).trim() : '';

  if (!/^[a-z0-9][a-z0-9-]{1,62}$/.test(n)) {
    return fieldError('n', '名称只能含小写字母、数字、连字符，2-63 位，以字母/数字开头');
  }
  if (!VALID_CATS.includes(cat)) return fieldError('cat', '请选择有效分类');
  if (desc.length < 5) return fieldError('desc', '描述至少 5 个字符');
  if (!trigger) return fieldError('trigger', '请填写触发词');
  if (getSkillByName(n)) return fieldError('n', '该技能名已存在');
  if (!uploadId && md.length > 20000) return fieldError('md', 'SKILL.md 内容过长（上限 20000 字符）');

  try {
    const skill = await createSkill(
      {
        n,
        cat,
        icon: icon || undefined,
        desc,
        trigger,
        tags: tagsRaw,
        md: md || undefined,
        uploadId: uploadId || undefined,
        usageGuide: usageGuide || undefined,
      },
      user,
    );
    return NextResponse.json({ name: skill.n });
  } catch (error) {
    return NextResponse.json(
      { error: { message: error instanceof Error ? error.message : '技能包提交失败' } },
      { status: 400 },
    );
  }
}
