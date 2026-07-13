import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getSkillDownload } from '@/lib/data/skills';

export async function GET(_req: NextRequest, { params }: { params: { name: string } }) {
  const download = getSkillDownload(params.name);
  if (!download) return new NextResponse('Not Found', { status: 404 });
  const zip = download.kind === 'zip';

  return new NextResponse(new Uint8Array(download.data), {
    status: 200,
    headers: {
      'Content-Type': zip ? 'application/zip' : 'text/markdown; charset=utf-8',
      'Content-Disposition': `attachment; filename="${params.name}.${zip ? 'zip' : 'md'}"`,
    },
  });
}
