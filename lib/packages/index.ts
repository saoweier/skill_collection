import { createHash } from 'crypto';
import { promises as fsp } from 'fs';
import * as fs from 'fs';
import * as path from 'path';
import { DATA_DIR } from '../data-path';
import AdmZip from 'adm-zip';
import matter from 'gray-matter';
import type {
  PendingSkillUpload,
  SkillGuideCandidate,
  SkillPackageFile,
  SkillPackageManifest,
  SkillParsePreview,
} from '../types';
import { newId } from '../store';

const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');
const PACKAGES_DIR = path.join(DATA_DIR, 'packages');
const MAX_FILES = 100;
const MAX_FILE_BYTES = 2 * 1024 * 1024;
const MAX_TOTAL_BYTES = 10 * 1024 * 1024;
const MAX_ZIP_BYTES = 5 * 1024 * 1024;
const UPLOAD_TTL_MS = 30 * 60 * 1000;

const MIME: Record<string, string> = {
  '.md': 'text/markdown',
  '.txt': 'text/plain',
  '.json': 'application/json',
  '.yaml': 'text/yaml',
  '.yml': 'text/yaml',
  '.js': 'text/javascript',
  '.ts': 'text/typescript',
  '.tsx': 'text/typescript',
  '.jsx': 'text/javascript',
  '.css': 'text/css',
  '.html': 'text/html',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml',
  '.webp': 'image/webp',
  '.pdf': 'application/pdf',
};

const TEXT_PREVIEW_EXTENSIONS = new Set(['.md', '.txt', '.json', '.yaml', '.yml', '.js', '.ts', '.tsx', '.jsx', '.css']);
const MAX_PREVIEW_BYTES = 512 * 1024;

export interface PackageInput {
  path: string;
  data: Buffer;
}

export class PackageError extends Error {
  constructor(message: string, public candidates?: string[]) {
    super(message);
  }
}

export function normalizePackagePath(input: string): string {
  const raw = input.replace(/\\/g, '/').replace(/^\.\/+/, '');
  if (!raw || raw.startsWith('/') || /^[A-Za-z]:\//.test(raw) || raw.includes('\0')) {
    throw new PackageError('包含不安全的绝对路径');
  }
  const parts = raw.split('/');
  if (parts.some((part) => !part || part === '.' || part === '..')) {
    throw new PackageError('包含不安全的路径穿越');
  }
  return parts.join('/');
}

function validateFiles(files: PackageInput[], selectedRoot?: string): { files: PackageInput[]; originalRoot?: string } {
  if (!files.length) throw new PackageError('没有可上传的文件');
  if (files.length > MAX_FILES) throw new PackageError(`文件数不能超过 ${MAX_FILES}`);
  let total = 0;
  const seen = new Set<string>();
  const normalized = files.map((file) => {
    const safePath = normalizePackagePath(file.path);
    if (seen.has(safePath)) throw new PackageError(`文件路径重复：${safePath}`);
    seen.add(safePath);
    if (file.data.length > MAX_FILE_BYTES) throw new PackageError(`单文件不能超过 2 MB：${safePath}`);
    total += file.data.length;
    return { path: safePath, data: file.data };
  });
  if (total > MAX_TOTAL_BYTES) throw new PackageError('解压后总大小不能超过 10 MB');
  const candidates = normalized.filter((file) => file.path === 'SKILL.md' || file.path.endsWith('/SKILL.md'));
  if (!candidates.length) throw new PackageError('未找到 SKILL.md');
  const candidateRoots = candidates.map((item) => item.path === 'SKILL.md' ? '.' : item.path.slice(0, -'/SKILL.md'.length));
  if (candidates.length > 1 && !selectedRoot) {
    throw new PackageError('发现多个 SKILL.md，请选择要导入的 skill 根目录', candidateRoots);
  }
  const chosen = selectedRoot
    ? candidates.find((item) => (item.path === 'SKILL.md' ? '.' : item.path.slice(0, -'/SKILL.md'.length)) === selectedRoot)
    : candidates[0];
  if (!chosen) throw new PackageError('选择的 skill 根目录无效');
  const skillPath = chosen.path;
  const originalRoot = skillPath === 'SKILL.md' ? undefined : skillPath.slice(0, -'/SKILL.md'.length);
  const scoped = originalRoot
    ? normalized
        .filter((file) => file.path.startsWith(`${originalRoot}/`))
        .map((file) => ({ ...file, path: file.path.slice(originalRoot.length + 1) }))
    : normalized;
  const targetSeen = new Set<string>();
  for (const file of scoped) {
    if (targetSeen.has(file.path)) throw new PackageError(`规范化后文件路径冲突：${file.path}`);
    targetSeen.add(file.path);
  }
  return { files: scoped, originalRoot };
}

export function unpackZip(buffer: Buffer): PackageInput[] {
  if (buffer.length > MAX_ZIP_BYTES) throw new PackageError('zip 不能超过 5 MB');
  let zip: AdmZip;
  try {
    zip = new AdmZip(buffer);
  } catch {
    throw new PackageError('zip 文件损坏或格式不受支持');
  }
  const entries = zip.getEntries().filter((entry) => !entry.isDirectory);
  const files = entries.map((entry) => {
    const mode = (entry.header.attr >>> 16) & 0xffff;
    if ((mode & 0o170000) === 0o120000) throw new PackageError('不允许符号链接');
    return { path: entry.entryName, data: entry.getData() };
  });
  return files;
}

function guideRoleFor(filePath: string): SkillPackageFile['guideRole'] {
  const lower = filePath.toLowerCase();
  const base = path.basename(lower);
  if (base === 'readme.md') return 'readme';
  if (base === 'usage.md' || base === 'guide.md') return 'usage';
  if (base === 'deploy.md' || base === 'deployment.md') return 'deploy';
  if (base === 'install.md' || base === 'installation.md') return 'install';
  if (lower.startsWith('references/') || lower.startsWith('reference/')) return 'reference';
  if (base === 'reference.md') return 'reference';
  return undefined;
}

function previewKindFor(filePath: string): SkillPackageFile['previewKind'] | undefined {
  const ext = path.extname(filePath).toLowerCase();
  if (ext === '.md') return 'markdown';
  if (ext === '.json') return 'json';
  if (ext === '.yaml' || ext === '.yml') return 'yaml';
  if (['.js', '.ts', '.tsx', '.jsx', '.css'].includes(ext)) return 'code';
  if (ext === '.txt') return 'text';
  return undefined;
}

function isPreviewable(file: PackageInput): boolean {
  return file.data.length <= MAX_PREVIEW_BYTES && TEXT_PREVIEW_EXTENSIONS.has(path.extname(file.path).toLowerCase());
}

function fileMeta(file: PackageInput): SkillPackageFile {
  return {
    path: file.path,
    size: file.data.length,
    mime: MIME[path.extname(file.path).toLowerCase()] ?? 'application/octet-stream',
    sha256: createHash('sha256').update(file.data).digest('hex'),
    previewable: isPreviewable(file),
    previewKind: previewKindFor(file.path),
    guideRole: guideRoleFor(file.path),
  };
}

function slug(value: string): string {
  return value
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 63);
}

function sectionGuideCandidates(md: string): SkillGuideCandidate[] {
  const candidates: SkillGuideCandidate[] = [];
  const matches = Array.from(md.matchAll(/^#{1,3}\s*(.+?)\s*$([\s\S]*?)(?=^#{1,3}\s+|\s*$)/gim));
  for (const match of matches) {
    const title = match[1].trim();
    const lower = title.toLowerCase();
    if (!/(usage|use|install|init|setup|deploy|run|verify|使用|安装|初始化|部署|运行|验证)/i.test(lower)) continue;
    const content = match[2].trim();
    if (!content) continue;
    candidates.push({
      title,
      sourcePath: 'SKILL.md',
      kind: /deploy|部署/i.test(title) ? 'deploy' : /install|setup|安装|初始化|init/i.test(title) ? 'install' : 'section',
      content: `## ${title}\n\n${content}`.slice(0, 4000),
    });
  }
  return candidates;
}

function fileGuideCandidates(files: PackageInput[]): SkillGuideCandidate[] {
  return files
    .filter((file) => file.path !== 'SKILL.md' && isPreviewable(file) && guideRoleFor(file.path))
    .map((file) => ({
      title: file.path,
      sourcePath: file.path,
      kind: guideRoleFor(file.path) ?? 'reference',
      content: file.data.toString('utf8').trim().slice(0, 4000),
    }))
    .filter((item) => item.content);
}

function buildGuideCandidates(md: string, files: PackageInput[]): SkillGuideCandidate[] {
  const combined = [...sectionGuideCandidates(md), ...fileGuideCandidates(files)];
  const seen = new Set<string>();
  return combined.filter((item) => {
    const key = `${item.sourcePath}\0${item.title}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  }).slice(0, 8);
}

export function parseSkillMd(md: string, uploadId: string, manifest: SkillPackageManifest, guideCandidates: SkillGuideCandidate[] = []): SkillParsePreview {
  let parsed: { data: Record<string, unknown>; content: string };
  const warnings: string[] = [];
  try {
    const result = matter(md);
    parsed = { data: result.data as Record<string, unknown>, content: result.content };
  } catch {
    parsed = { data: {}, content: md };
    warnings.push('frontmatter 解析失败，请人工检查字段');
  }
  const data = parsed.data;
  const content = parsed.content.trim();
  const heading = content.match(/^#\s+(.+)$/m)?.[1]?.trim();
  const firstParagraph = content
    .replace(/^#{1,6}\s+.*$/gm, '')
    .split(/\n\s*\n/)
    .map((p) => p.replace(/\n/g, ' ').trim())
    .find(Boolean);
  const triggerSection = content.match(
    /^#{1,6}\s*(?:何时触发|触发条件|When to use|Triggers?)\s*$([\s\S]*?)(?=^#{1,6}\s|\s*$)/im,
  )?.[1]
    ?.replace(/^[-*]\s*/gm, '')
    .trim();
  const nameRaw = String(data.name ?? heading ?? '');
  const description = String(data.description ?? firstParagraph ?? '');
  const trigger = String(data.trigger ?? data.triggers ?? triggerSection ?? '');
  const tagsValue = Array.isArray(data.tags) ? data.tags.join(', ') : String(data.tags ?? '');
  if (!data.name && heading) warnings.push('名称由一级标题推导，请确认 slug');
  if (!trigger) warnings.push('未识别到触发条件，请手工填写');
  return {
    uploadId,
    fields: {
      n: nameRaw ? { value: slug(nameRaw), source: data.name ? 'frontmatter' : 'heading' } : undefined,
      desc: description
        ? { value: description.slice(0, 300), source: data.description ? 'frontmatter' : 'fallback' }
        : undefined,
      trigger: trigger
        ? { value: trigger.slice(0, 300), source: data.trigger || data.triggers ? 'frontmatter' : 'section' }
        : undefined,
      tags: tagsValue ? { value: tagsValue, source: 'frontmatter' } : undefined,
    },
    manifest,
    warnings,
    guideCandidates,
  };
}

async function writeFiles(root: string, files: PackageInput[]): Promise<void> {
  for (const file of files) {
    const target = path.join(root, ...file.path.split('/'));
    await fsp.mkdir(path.dirname(target), { recursive: true });
    await fsp.writeFile(target, file.data);
  }
}

export async function createPendingUpload(
  userId: string,
  rawFiles: PackageInput[],
  inputKind: PendingSkillUpload['inputKind'] = 'file',
  selectedRoot?: string,
): Promise<{ pending: PendingSkillUpload; preview: SkillParsePreview }> {
  const normalized = validateFiles(rawFiles, selectedRoot);
  const files = normalized.files;
  await cleanupExpiredUploads();
  const id = newId('up');
  const root = path.join(UPLOADS_DIR, id);
  await fsp.mkdir(root, { recursive: true });
  await writeFiles(root, files);
  const manifest: SkillPackageManifest = {
    kind: files.length === 1 ? 'single' : 'package',
    root: 'SKILL.md',
    totalBytes: files.reduce((sum, file) => sum + file.data.length, 0),
    files: files.map(fileMeta),
  };
  const md = files.find((file) => file.path === 'SKILL.md')!.data.toString('utf8');
  const guideCandidates = buildGuideCandidates(md, files);
  const pending: PendingSkillUpload = {
    id,
    userId,
    createdAt: new Date().toISOString(),
    expiresAt: new Date(Date.now() + UPLOAD_TTL_MS).toISOString(),
    manifest,
    md,
    inputKind,
    originalRoot: normalized.originalRoot,
    selectedRoot: normalized.originalRoot ?? '.',
    guideCandidates,
  };
  await fsp.writeFile(path.join(root, 'upload.json'), JSON.stringify(pending, null, 2), 'utf8');
  return { pending, preview: parseSkillMd(pending.md, id, manifest, guideCandidates) };
}

export async function readPendingUpload(id: string, userId: string): Promise<PendingSkillUpload> {
  const safeId = /^[a-z0-9_]+$/i.test(id) ? id : '';
  if (!safeId) throw new PackageError('上传记录无效');
  try {
    const pending = JSON.parse(await fsp.readFile(path.join(UPLOADS_DIR, safeId, 'upload.json'), 'utf8')) as PendingSkillUpload;
    if (pending.userId !== userId) throw new PackageError('该上传不属于当前用户');
    if (Date.parse(pending.expiresAt) <= Date.now()) throw new PackageError('上传已过期，请重新选择文件');
    return pending;
  } catch (error) {
    if (error instanceof PackageError) throw error;
    throw new PackageError('上传记录不存在或已过期');
  }
}

export async function commitPendingUpload(id: string, userId: string, skillId: string): Promise<PendingSkillUpload> {
  const pending = await readPendingUpload(id, userId);
  await fsp.mkdir(PACKAGES_DIR, { recursive: true });
  const source = path.join(UPLOADS_DIR, id);
  const target = path.join(PACKAGES_DIR, skillId);
  await fsp.rm(path.join(source, 'upload.json'), { force: true });
  await fsp.rename(source, target);
  return pending;
}

export async function discardPackage(skillId: string): Promise<void> {
  await fsp.rm(path.join(PACKAGES_DIR, skillId), { recursive: true, force: true });
}

export async function replacePackageFromUpload(
  uploadId: string,
  userId: string,
  skillId: string,
): Promise<PendingSkillUpload> {
  const pending = await readPendingUpload(uploadId, userId);
  const source = path.join(UPLOADS_DIR, uploadId);
  const target = path.join(PACKAGES_DIR, skillId);
  const backup = `${target}.backup-${Date.now()}`;
  await fsp.mkdir(PACKAGES_DIR, { recursive: true });
  try {
    if (fs.existsSync(target)) await fsp.rename(target, backup);
    await fsp.rm(path.join(source, 'upload.json'), { force: true });
    await fsp.rename(source, target);
    await fsp.rm(backup, { recursive: true, force: true });
    return pending;
  } catch (error) {
    await fsp.rm(target, { recursive: true, force: true });
    if (fs.existsSync(backup)) await fsp.rename(backup, target);
    throw error;
  }
}

export function packageManifestFor(skill: { id?: string; md?: string; package?: SkillPackageManifest }): SkillPackageManifest {
  if (skill.package) return skill.package;
  const bytes = Buffer.byteLength(skill.md ?? '', 'utf8');
  const data = Buffer.from(skill.md ?? '', 'utf8');
  return {
    kind: 'single',
    root: 'SKILL.md',
    totalBytes: bytes,
    files: [{
      path: 'SKILL.md',
      size: bytes,
      mime: 'text/markdown',
      sha256: createHash('sha256').update(data).digest('hex'),
      previewable: true,
      previewKind: 'markdown',
    }],
  };
}

export function readPackageFile(skillId: string, relativePath: string): Buffer | undefined {
  try {
    const safePath = normalizePackagePath(relativePath);
    return fs.readFileSync(path.join(PACKAGES_DIR, skillId, ...safePath.split('/')));
  } catch {
    return undefined;
  }
}

export function buildPackageZip(skillId: string, manifest: SkillPackageManifest): Buffer {
  const zip = new AdmZip();
  for (const file of manifest.files) {
    const data = readPackageFile(skillId, file.path);
    if (!data) throw new PackageError(`包文件缺失：${file.path}`);
    zip.addFile(file.path, data);
  }
  return zip.toBuffer();
}

export async function cleanupExpiredUploads(): Promise<void> {
  try {
    const ids = await fsp.readdir(UPLOADS_DIR);
    for (const id of ids) {
      try {
        const raw = await fsp.readFile(path.join(UPLOADS_DIR, id, 'upload.json'), 'utf8');
        const pending = JSON.parse(raw) as PendingSkillUpload;
        if (Date.parse(pending.expiresAt) <= Date.now()) {
          await fsp.rm(path.join(UPLOADS_DIR, id), { recursive: true, force: true });
        }
      } catch {
        await fsp.rm(path.join(UPLOADS_DIR, id), { recursive: true, force: true });
      }
    }
  } catch {
    await fsp.mkdir(UPLOADS_DIR, { recursive: true });
  }
}
