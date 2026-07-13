import type {
  Category,
  ExternalSkillCandidate,
  Favorite,
  IngestionRunSummary,
  RatingReview,
  SafeUser,
  ScoreSubmission,
  Skill,
  SkillGuideCandidate,
  SkillPackageManifest,
  Scores,
  User,
  UserReview,
} from '../types';
import * as fs from 'fs';
import * as path from 'path';
import { DATA_DIR } from '../data-path';
import {
  CATEGORY_COLORS,
  CATEGORY_IC_BG,
  CATEGORY_META,
  defaultIconForCategory,
  HOT_TAGS,
  HOT_TAG_SET,
  installCount,
  isCategory,
  trendPercent,
} from './format';
import { mutateJson, newId, readJsonSync } from '../store';
import {
  buildPackageZip,
  commitPendingUpload,
  discardPackage,
  packageManifestFor,
  readPackageFile,
  replacePackageFromUpload,
} from '../packages';
import { updateUserPassword, updateUserProfile } from '../auth/users';

export { categoryFor, defaultIconForCategory, folderForCategory, hexToRgba, installCount, trendPercent, starsString, CATEGORY_META, HOT_TAGS } from './format';

const EMPTY_SCORES: Scores = { t: 0, c: 0, u: 0, r: 0, st: 0 };

function today(): string {
  return new Date().toISOString().slice(0, 10);
}

function round1(n: number): number {
  return Math.round(n * 10) / 10;
}

function deriveAvatar(seed: string): number {
  let h = 0;
  for (const c of seed) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return (h % 70) + 1;
}

function readSkills(): Skill[] {
  return readJsonSync<Skill[]>('skills', []);
}

function baseDefaults(skill: Skill): Skill {
  const s: Skill = { ...skill };
  if (!s.catColor) s.catColor = CATEGORY_COLORS[s.cat] ?? '#6B7280';
  if (!s.icBg) s.icBg = CATEGORY_IC_BG[s.cat] ?? '#F3F4F6';
  if (!s.icon) s.icon = defaultIconForCategory(s.cat);
  if (!s.version) s.version = 'v1.0';
  if (!s.av) s.av = deriveAvatar(s.author || s.n);
  if (!s.publishedAt) s.publishedAt = today();
  if (!s.updatedAt) s.updatedAt = '刚刚';
  if (!s.keywords) {
    s.keywords = [s.trigger.replace(/^用户说"?|"?$/g, '').split('/')[0].trim() || s.trigger];
  }
  if (!s.md) {
    s.md = `### 这是什么
${s.desc}
### 何时触发
- ${s.trigger}
### 核心能力
${s.desc} 适用于 ${s.cat.toLowerCase()} 场景。`;
  }
  if (!s.versions) {
    s.versions = [
      { ver: s.version ?? 'v1.0', date: s.publishedAt ?? today(), author: s.author, change: '初始版本', current: true },
    ];
  }
  if (!s.comments) s.comments = [];
  if (!s.usageGuide && s.md && /(openspec|init|install|deploy|setup|安装|初始化|部署)/i.test(s.md)) {
    s.usageGuide = {
      content: '请参考 SKILL.md 中的安装、初始化或使用步骤；如果该 skill 需要 OpenSpec，请先完成对应 init/配置后再使用。',
      source: 'auto',
      updatedAt: s.updatedAt ?? today(),
    };
  }
  return s;
}

function withRelated(skill: Skill, all: Skill[]): Skill {
  if (skill.related && skill.related.length) return skill;
  const sameCat = all.filter((x) => x.n !== skill.n && x.cat === skill.cat).slice(0, 3).map((x) => x.n);
  const fallback = sameCat.length
    ? sameCat
    : all.filter((x) => x.n !== skill.n).slice(0, 3).map((x) => x.n);
  return { ...skill, related: fallback };
}

function enrichAll(list: Skill[]): Skill[] {
  const enriched = list.map(baseDefaults);
  return enriched.map((s) => withRelated(s, enriched));
}

export function getAllSkills(): Skill[] {
  return enrichAll(readSkills());
}

export function getSkillByName(name: string): Skill | undefined {
  return getAllSkills().find((s) => s.n === name);
}

export function getRelated(name: string, limit = 3): Skill[] {
  const skill = getSkillByName(name);
  if (!skill) return [];
  const names = skill.related ?? [];
  const result: Skill[] = [];
  for (const n of names) {
    const r = getSkillByName(n);
    if (r && result.length < limit) result.push(r);
  }
  return result;
}

export function getTopHot(n = 3): Skill[] {
  const skills = getAllSkills();
  return [...skills]
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return trendPercent(b.hotTrend) - trendPercent(a.hotTrend);
    })
    .slice(0, n);
}

export function getCategories(): { name: '全部' | Category; color: string; count: number }[] {
  const skills = readSkills();
  return CATEGORY_META.map((c) => ({
    ...c,
    count: c.name === '全部' ? skills.length : skills.filter((s) => s.cat === c.name).length,
  }));
}

export function getHotTags(): { tag: string; hot: boolean }[] {
  return HOT_TAGS.map((t) => ({ tag: '#' + t, hot: HOT_TAG_SET.has(t) }));
}

export interface SkillInput {
  n: string;
  cat: Category;
  icon?: string;
  desc: string;
  trigger: string;
  tags: string[];
  md?: string;
  uploadId?: string;
  usageGuide?: string;
}

function publicName(user: SafeUser): string {
  return user.displayName?.trim() || user.username;
}

function publicAvatar(user: SafeUser): number {
  return deriveAvatar(user.avatarUrl || publicName(user));
}

export async function createSkill(input: SkillInput, author: SafeUser): Promise<Skill> {
  const skillId = newId('sk');
  let manifest: SkillPackageManifest | undefined;
  let md = input.md && input.md.trim() ? input.md : undefined;
  if (input.uploadId) {
    const pending = await commitPendingUpload(input.uploadId, author.id, skillId);
    manifest = pending.manifest;
    md = pending.md;
  }
  const skill: Skill = {
    id: skillId,
    n: input.n,
    cat: input.cat,
    catColor: CATEGORY_COLORS[input.cat] ?? '#6B7280',
    icon: input.icon?.trim() || defaultIconForCategory(input.cat),
    icBg: CATEGORY_IC_BG[input.cat] ?? '#F3F4F6',
    author: publicName(author),
    authorId: author.id,
    av: publicAvatar(author),
    desc: input.desc,
    trigger: input.trigger,
    tags: input.tags.map((t) => (t.startsWith('#') ? t : '#' + t)).filter(Boolean),
    s: { ...EMPTY_SCORES },
    score: 0,
    scCount: 0,
    installs: '0',
    version: 'v1.0',
    publishedAt: today(),
    updatedAt: '刚刚',
    submittedAt: new Date().toISOString(),
    md,
    package: manifest,
    usageGuide: input.usageGuide?.trim()
      ? { content: input.usageGuide.trim(), source: 'publisher', updatedAt: new Date().toISOString() }
      : undefined,
    source: { type: 'user', importedAt: new Date().toISOString() },
  };
  try {
    await mutateJson<Skill[]>('skills', [], (list) => {
      list.push(skill);
    });
  } catch (error) {
    if (manifest) await discardPackage(skillId);
    throw error;
  }
  return baseDefaults(skill);
}

export async function addScore(skillName: string, submission: Omit<ScoreSubmission, 'id' | 'skillName' | 'createdAt'>): Promise<Skill | undefined> {
  const record: ScoreSubmission = {
    ...submission,
    id: newId('sc'),
    skillName,
    createdAt: new Date().toISOString(),
  };
  const scoresFile = path.join(DATA_DIR, 'scores.json');
  const backupFile = path.join(DATA_DIR, 'scores.pre-upsert.bak.json');
  if (fs.existsSync(scoresFile) && !fs.existsSync(backupFile)) fs.copyFileSync(scoresFile, backupFile);
  await mutateJson<ScoreSubmission[]>('scores', [], (list) => {
    const latest = new Map<string, ScoreSubmission>();
    for (const item of list) {
      const key = `${item.skillName}\0${item.userId}`;
      const current = latest.get(key);
      if (!current || item.createdAt.localeCompare(current.createdAt) >= 0) latest.set(key, item);
    }
    list.splice(0, list.length, ...Array.from(latest.values()));
    const existing = list.findIndex((item) => item.skillName === skillName && item.userId === submission.userId);
    if (existing >= 0) {
      record.id = list[existing].id;
      list[existing] = record;
    } else {
      list.push(record);
    }
  });

  const updated = await mutateJson<Skill[]>('skills', [], (list) => {
    const sk = list.find((s) => s.n === skillName);
    if (!sk) return;
    const all = readJsonSync<ScoreSubmission[]>('scores', []).filter((x) => x.skillName === skillName);
    const count = all.length || 1;
    const sum = all.reduce(
      (acc, x) => ({
        t: acc.t + x.s.t,
        c: acc.c + x.s.c,
        u: acc.u + x.s.u,
        r: acc.r + x.s.r,
        st: acc.st + x.s.st,
      }),
      { t: 0, c: 0, u: 0, r: 0, st: 0 },
    );
    sk.s = {
      t: round1(sum.t / count),
      c: round1(sum.c / count),
      u: round1(sum.u / count),
      r: round1(sum.r / count),
      st: round1(sum.st / count),
    };
    sk.score = round1((sk.s.t + sk.s.c + sk.s.u + sk.s.r + sk.s.st) / 5);
    sk.scCount = all.length;
  });

  const refreshed = updated.find((s) => s.n === skillName);
  return refreshed ? baseDefaults(refreshed) : undefined;
}

export function getRawSkillMd(name: string): string | undefined {
  const sk = readSkills().find((s) => s.n === name);
  if (!sk) return undefined;
  if (sk.id && sk.package) {
    const raw = readPackageFile(sk.id, sk.package.root);
    if (raw) return raw.toString('utf8');
  }
  return sk.md ?? baseDefaults(sk).md ?? '';
}

export function getSkillUsageGuide(name: string) {
  return getSkillByName(name)?.usageGuide;
}

export function getSkillPackageFileIndex(name: string): SkillPackageManifest | undefined {
  return getSkillPackageManifest(name);
}

export function getSkillPackageTextFile(name: string, relativePath: string): { path: string; content: string; mime: string } | undefined {
  const skill = readSkills().find((item) => item.n === name);
  if (!skill) return undefined;
  const manifest = packageManifestFor(skill);
  const file = manifest.files.find((item) => item.path === relativePath);
  if (relativePath === 'SKILL.md' && (!skill.id || !file)) {
    return { path: 'SKILL.md', content: getRawSkillMd(name) ?? '', mime: 'text/markdown' };
  }
  if (!file || !file.previewable || !skill.id) return undefined;
  const raw = readPackageFile(skill.id, file.path);
  if (!raw) return undefined;
  return { path: file.path, content: raw.toString('utf8'), mime: file.mime };
}

export async function updateCurrentUserProfile(userId: string, patch: { displayName?: string; avatarUrl?: string }): Promise<SafeUser | null> {
  const user = await updateUserProfile(userId, patch);
  if (!user) return null;
  await mutateJson<Skill[]>('skills', [], (skills) => {
    for (const skill of skills) {
      if (skill.authorId === userId) {
        skill.author = publicName(user);
        skill.av = publicAvatar(user);
      }
    }
  });
  return user;
}

export async function changeCurrentUserPassword(userId: string, password: string): Promise<boolean> {
  return updateUserPassword(userId, password);
}

function avatarFor(seed: string): number {
  return deriveAvatar(seed);
}

export function getRatingReviews(name: string): RatingReview[] {
  const users = readJsonSync<User[]>('users', []);
  return readJsonSync<ScoreSubmission[]>('scores', [])
    .filter((item) => item.skillName === name && item.comment?.trim())
    .map((item) => {
      const user = users.find((candidate) => candidate.id === item.userId);
      const username = user?.displayName || user?.username || '已注销用户';
      return {
        id: item.id,
        username,
        avatar: avatarFor(user?.avatarUrl || username),
        s: item.s,
        score: round1((item.s.t + item.s.c + item.s.u + item.s.r + item.s.st) / 5),
        comment: item.comment!.trim(),
        createdAt: item.createdAt,
      };
    })
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

export function getSkillPackageManifest(name: string): SkillPackageManifest | undefined {
  const skill = readSkills().find((item) => item.n === name);
  return skill ? packageManifestFor(skill) : undefined;
}

export function getSkillDownload(name: string):
  | { kind: 'markdown'; data: Buffer }
  | { kind: 'zip'; data: Buffer }
  | undefined {
  const skill = readSkills().find((item) => item.n === name);
  if (!skill) return undefined;
  const manifest = packageManifestFor(skill);
  if (manifest.kind === 'package' && skill.id && skill.package) {
    return { kind: 'zip', data: buildPackageZip(skill.id, manifest) };
  }
  return { kind: 'markdown', data: Buffer.from(getRawSkillMd(name) ?? '', 'utf8') };
}

function readFavorites(): Favorite[] {
  return readJsonSync<Favorite[]>('favorites', []);
}

export function getUserSkills(userId: string): Skill[] {
  return getAllSkills().filter((skill) => skill.authorId === userId);
}

export function getUserFavorites(userId: string): Skill[] {
  const ids = new Set(readFavorites().filter((item) => item.userId === userId).map((item) => item.skillId));
  return getAllSkills().filter((skill) => skill.id && ids.has(skill.id));
}

export function isSkillFavorite(userId: string, skillId: string): boolean {
  return readFavorites().some((item) => item.userId === userId && item.skillId === skillId);
}

export async function setSkillFavorite(userId: string, skillId: string, favorite: boolean): Promise<boolean> {
  await mutateJson<Favorite[]>('favorites', [], (list) => {
    const index = list.findIndex((item) => item.userId === userId && item.skillId === skillId);
    if (favorite && index < 0) list.push({ id: newId('fav'), userId, skillId, createdAt: new Date().toISOString() });
    if (!favorite && index >= 0) list.splice(index, 1);
  });
  return favorite;
}

export function getUserScore(userId: string, skillName: string): ScoreSubmission | undefined {
  return readJsonSync<ScoreSubmission[]>('scores', []).find(
    (item) => item.userId === userId && item.skillName === skillName,
  );
}

export function getUserReviews(userId: string): UserReview[] {
  return readJsonSync<ScoreSubmission[]>('scores', [])
    .filter((item) => item.userId === userId)
    .map((item) => ({
      id: item.id,
      skillName: item.skillName,
      username: '',
      avatar: 0,
      s: item.s,
      score: round1((item.s.t + item.s.c + item.s.u + item.s.r + item.s.st) / 5),
      comment: item.comment ?? '',
      createdAt: item.createdAt,
    }))
    .sort((a, b) => b.createdAt.localeCompare(a.createdAt));
}

async function recomputeSkillScore(skillName: string): Promise<void> {
  const all = readJsonSync<ScoreSubmission[]>('scores', []).filter((item) => item.skillName === skillName);
  await mutateJson<Skill[]>('skills', [], (list) => {
    const skill = list.find((item) => item.n === skillName);
    if (!skill) return;
    if (!all.length) {
      skill.s = { ...EMPTY_SCORES };
      skill.score = 0;
      skill.scCount = 0;
      return;
    }
    const sum = all.reduce(
      (acc, item) => ({
        t: acc.t + item.s.t, c: acc.c + item.s.c, u: acc.u + item.s.u,
        r: acc.r + item.s.r, st: acc.st + item.s.st,
      }),
      { t: 0, c: 0, u: 0, r: 0, st: 0 },
    );
    skill.s = {
      t: round1(sum.t / all.length), c: round1(sum.c / all.length), u: round1(sum.u / all.length),
      r: round1(sum.r / all.length), st: round1(sum.st / all.length),
    };
    skill.score = round1((skill.s.t + skill.s.c + skill.s.u + skill.s.r + skill.s.st) / 5);
    skill.scCount = all.length;
  });
}

export async function deleteUserScore(userId: string, skillName: string): Promise<boolean> {
  let removed = false;
  await mutateJson<ScoreSubmission[]>('scores', [], (list) => {
    const index = list.findIndex((item) => item.userId === userId && item.skillName === skillName);
    if (index >= 0) {
      list.splice(index, 1);
      removed = true;
    }
  });
  if (removed) await recomputeSkillScore(skillName);
  return removed;
}

export async function updateOwnedSkill(
  userId: string,
  name: string,
  patch: Partial<Pick<Skill, 'desc' | 'trigger' | 'tags' | 'icon' | 'cat'>> & { usageGuide?: string },
): Promise<Skill | undefined> {
  const list = await mutateJson<Skill[]>('skills', [], (skills) => {
    const skill = skills.find((item) => item.n === name && item.authorId === userId);
    if (!skill) return;
    const { usageGuide, ...rest } = patch;
    if (rest.cat !== undefined && !isCategory(rest.cat)) return;
    if (rest.icon !== undefined && (!rest.icon.trim() || rest.icon.trim().length > 16)) return;
    Object.assign(skill, rest, { updatedAt: '刚刚' });
    if (rest.cat) {
      skill.catColor = CATEGORY_COLORS[rest.cat];
      skill.icBg = CATEGORY_IC_BG[rest.cat];
      if (!skill.icon) skill.icon = defaultIconForCategory(rest.cat);
    }
    if (usageGuide !== undefined) {
      skill.usageGuide = usageGuide.trim()
        ? { content: usageGuide.trim(), source: 'owner', updatedAt: new Date().toISOString() }
        : undefined;
    }
  });
  const skill = list.find((item) => item.n === name && item.authorId === userId);
  return skill ? baseDefaults(skill) : undefined;
}

export async function replaceOwnedPackage(userId: string, name: string, uploadId: string): Promise<Skill | undefined> {
  const current = readSkills().find((item) => item.n === name && item.authorId === userId);
  if (!current?.id) return undefined;
  const pending = await replacePackageFromUpload(uploadId, userId, current.id);
  const list = await mutateJson<Skill[]>('skills', [], (skills) => {
    const skill = skills.find((item) => item.n === name && item.authorId === userId);
    if (!skill) return;
    skill.package = pending.manifest;
    skill.md = pending.md;
    if (pending.guideCandidates?.[0] && !skill.usageGuide) {
      skill.usageGuide = {
        content: pending.guideCandidates[0].content,
        source: pending.guideCandidates[0].sourcePath,
        updatedAt: new Date().toISOString(),
      };
    }
    skill.updatedAt = '刚刚';
  });
  return list.find((item) => item.n === name && item.authorId === userId);
}

export async function deleteOwnedSkill(userId: string, name: string): Promise<boolean> {
  let removed: Skill | undefined;
  await mutateJson<Skill[]>('skills', [], (list) => {
    const index = list.findIndex((item) => item.n === name && item.authorId === userId);
    if (index >= 0) removed = list.splice(index, 1)[0];
  });
  if (!removed) return false;
  await mutateJson<ScoreSubmission[]>('scores', [], (list) => list.filter((item) => item.skillName !== name));
  if (removed.id) {
    await mutateJson<Favorite[]>('favorites', [], (list) => list.filter((item) => item.skillId !== removed!.id));
    await discardPackage(removed.id);
  }
  return true;
}

function readCandidates(): ExternalSkillCandidate[] {
  return readJsonSync<ExternalSkillCandidate[]>('ingestion-candidates', []);
}

function readRuns(): IngestionRunSummary[] {
  return readJsonSync<IngestionRunSummary[]>('ingestion-runs', []);
}

export function getIngestionCandidates(): ExternalSkillCandidate[] {
  return readCandidates().sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
}

export function getIngestionRuns(): IngestionRunSummary[] {
  return readRuns().sort((a, b) => b.startedAt.localeCompare(a.startedAt));
}

export function findDuplicateCandidate(input: { sourceUrl: string; sourceHash: string; name?: string }): string | undefined {
  const skills = readSkills();
  const existingSkill = skills.find((skill) =>
    skill.source?.url === input.sourceUrl ||
    skill.source?.hash === input.sourceHash ||
    Boolean(input.name && skill.n === input.name),
  );
  if (existingSkill) return existingSkill.id || existingSkill.n;
  const candidate = readCandidates().find((item) =>
    item.sourceUrl === input.sourceUrl ||
    item.sourceHash === input.sourceHash ||
    Boolean(input.name && item.name === input.name),
  );
  return candidate?.id;
}

export async function upsertIngestionCandidate(candidate: Omit<ExternalSkillCandidate, 'id' | 'discoveredAt' | 'updatedAt'>): Promise<ExternalSkillCandidate> {
  const now = new Date().toISOString();
  const duplicateOf = findDuplicateCandidate(candidate);
  const record: ExternalSkillCandidate = {
    ...candidate,
    id: newId('cand'),
    status: duplicateOf ? 'duplicate' : candidate.status,
    duplicateOf,
    discoveredAt: now,
    updatedAt: now,
  };
  await mutateJson<ExternalSkillCandidate[]>('ingestion-candidates', [], (list) => {
    const existing = list.findIndex((item) => item.sourceUrl === candidate.sourceUrl || item.sourceHash === candidate.sourceHash);
    if (existing >= 0) {
      list[existing] = { ...list[existing], ...record, id: list[existing].id, discoveredAt: list[existing].discoveredAt, updatedAt: now };
    } else {
      list.push(record);
    }
  });
  return record;
}

export async function addIngestionRun(summary: Omit<IngestionRunSummary, 'id'>): Promise<IngestionRunSummary> {
  const run = { ...summary, id: newId('run') };
  await mutateJson<IngestionRunSummary[]>('ingestion-runs', [], (list) => {
    list.push(run);
  });
  return run;
}

export async function reviewIngestionCandidate(
  id: string,
  action: 'approve' | 'reject',
  reviewer: SafeUser,
  reason?: string,
): Promise<ExternalSkillCandidate | undefined> {
  let candidate: ExternalSkillCandidate | undefined;
  await mutateJson<ExternalSkillCandidate[]>('ingestion-candidates', [], (list) => {
    candidate = list.find((item) => item.id === id);
    if (!candidate) return;
    candidate.status = action === 'approve' ? 'approved' : 'rejected';
    candidate.reviewReason = reason;
    candidate.updatedAt = new Date().toISOString();
  });
  if (!candidate || action !== 'approve' || !candidate.name || !candidate.md) return candidate;
  if (getSkillByName(candidate.name)) return candidate;
  const guide = candidate.guideCandidates?.[0];
  await mutateJson<Skill[]>('skills', [], (skills) => {
    const externalCat = CATEGORY_META[CATEGORY_META.length - 1].name as Category;
    skills.push({
      id: newId('sk'),
      n: candidate!.name!,
      cat: externalCat,
      catColor: CATEGORY_COLORS[externalCat] ?? '#6B7280',
      icon: '🧩',
      icBg: CATEGORY_IC_BG[externalCat] ?? '#F3F4F6',
      author: 'External',
      authorId: reviewer.id,
      av: deriveAvatar(candidate!.sourceUrl),
      desc: candidate!.description || 'Imported external skill',
      trigger: candidate!.trigger || 'Use when this skill matches the task',
      tags: (candidate!.tags?.length ? candidate!.tags : ['#external']).map((tag) => tag.startsWith('#') ? tag : `#${tag}`),
      s: { ...EMPTY_SCORES },
      score: 0,
      scCount: 0,
      installs: '0',
      version: 'v1.0',
      publishedAt: today(),
      updatedAt: 'just now',
      submittedAt: new Date().toISOString(),
      md: candidate!.md,
      package: candidate!.manifest,
      usageGuide: guide ? { content: guide.content, source: guide.sourcePath, updatedAt: new Date().toISOString() } : undefined,
      source: { type: 'github', url: candidate!.sourceUrl, hash: candidate!.sourceHash, importedAt: new Date().toISOString() },
      sourceCategory: candidate!.sourceCategory,
      sourceRating: candidate!.sourceRating,
    });
  });
  return candidate;
}
