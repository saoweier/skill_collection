import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getCurrentUserFromRequest } from '@/lib/auth/get-current-user';

export async function GET(req: NextRequest) {
  const user = await getCurrentUserFromRequest(req);
  return NextResponse.json({ user });
}
