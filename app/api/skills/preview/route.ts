import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import { getCurrentUserFromRequest } from '@/lib/auth/get-current-user';
import {
  createPendingUpload,
  PackageError,
  unpackZip,
  type PackageInput,
} from '@/lib/packages';

export async function POST(req: NextRequest) {
  const user = await getCurrentUserFromRequest(req);
  if (!user) return NextResponse.json({ error: { message: '请先登录' } }, { status: 401 });

  try {
    const form = await req.formData();
    const uploads = form.getAll('files').filter((value): value is File => value instanceof File);
    const paths = form.getAll('paths').map(String);
    const pasted = String(form.get('md') ?? '').trim();

    let files: PackageInput[];
    let inputKind: 'file' | 'folder' | 'zip' | 'paste';
    if (uploads.length === 1 && uploads[0].name.toLowerCase().endsWith('.zip')) {
      files = unpackZip(Buffer.from(await uploads[0].arrayBuffer()));
      inputKind = 'zip';
    } else if (uploads.length) {
      files = await Promise.all(
        uploads.map(async (file, index) => ({
          path: paths[index] || file.name,
          data: Buffer.from(await file.arrayBuffer()),
        })),
      );
      inputKind = paths.some((item) => item.includes('/')) ? 'folder' : 'file';
    } else if (pasted) {
      files = [{ path: 'SKILL.md', data: Buffer.from(pasted, 'utf8') }];
      inputKind = 'paste';
    } else {
      throw new PackageError('请选择 SKILL.md、skill 文件夹、zip，或粘贴 Markdown');
    }

    const selectedRoot = String(form.get('selectedRoot') ?? '') || undefined;
    const { pending, preview } = await createPendingUpload(user.id, files, inputKind, selectedRoot);
    return NextResponse.json({ ...preview, inputKind, originalRoot: pending.originalRoot, selectedRoot: pending.selectedRoot });
  } catch (error) {
    const message = error instanceof PackageError ? error.message : '无法解析技能包';
    return NextResponse.json({ error: { message, candidates: error instanceof PackageError ? error.candidates : undefined } }, { status: 400 });
  }
}
