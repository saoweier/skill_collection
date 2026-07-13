import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { requireAdmin } from '@/lib/auth/admin';
import { reviewIngestionCandidate } from '@/lib/data/skills';

export async function PATCH(req: NextRequest, { params }: { params: { id: string } }) {
  const guard = await requireAdmin(req);
  if (!guard.ok) return guard.response;
  const body = (await req.json().catch(() => ({}))) as { action?: 'approve' | 'reject'; reason?: string };
  if (body.action !== 'approve' && body.action !== 'reject') {
    return NextResponse.json({ error: { message: 'action must be approve or reject' } }, { status: 400 });
  }
  const candidate = await reviewIngestionCandidate(params.id, body.action, guard.user, body.reason);
  if (!candidate) return NextResponse.json({ error: { message: '候选不存在' } }, { status: 404 });
  return NextResponse.json({ candidate });
}
