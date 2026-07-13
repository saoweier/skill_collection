import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/admin';
import { runSkillIngestion } from '@/lib/ingestion';

export async function POST(req: NextRequest) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.response;
  const body = (await req.json().catch(() => ({}))) as { sources?: string[] };
  const result = await runSkillIngestion(Array.isArray(body.sources) ? body.sources : undefined, 'manual');
  return NextResponse.json(result);
}
