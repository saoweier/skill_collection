import { NextResponse } from 'next/server';
import { getIngestionCandidates, getIngestionRuns } from '@/lib/data/skills';

export async function GET() {
  return NextResponse.json({ candidates: getIngestionCandidates(), runs: getIngestionRuns() });
}
