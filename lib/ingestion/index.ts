import { createHash } from 'crypto';
import type { ExternalSkillCandidate, IngestionSchedulerStatus, IngestionTrigger, SkillPackageManifest } from '@/lib/types';
import { addIngestionRun, getIngestionRuns, upsertIngestionCandidate } from '@/lib/data/skills';
import { parseSkillMd } from '@/lib/packages';
import { expandSeedSources, type DiscoveredCandidate } from './sources';

const DEFAULT_INTERVAL_MS = 24 * 60 * 60 * 1000;
const DESCRIPTION_MAX = 500;

export function ingestionIntervalMs(): number {
  const raw = Number(process.env.SKILL_INGESTION_INTERVAL_MS);
  return Number.isFinite(raw) && raw > 0 ? raw : DEFAULT_INTERVAL_MS;
}

type SchedulerState = {
  intervalMs: number;
  lastRunAt?: string;
  nextRunAt?: string;
  running: boolean;
};

function schedulerState(): SchedulerState {
  const g = globalThis as unknown as { __ingestionScheduler?: SchedulerState };
  if (!g.__ingestionScheduler) {
    g.__ingestionScheduler = { intervalMs: ingestionIntervalMs(), running: false };
  }
  return g.__ingestionScheduler;
}

export function getIngestionSchedulerStatus(): IngestionSchedulerStatus {
  const state = schedulerState();
  const runs = getIngestionRuns();
  const lastRunAt = state.lastRunAt ?? runs[0]?.finishedAt;
  return {
    enabled: state.nextRunAt !== undefined,
    intervalMs: state.intervalMs,
    lastRunAt,
    nextRunAt: state.nextRunAt,
    running: state.running,
  };
}

interface UnifiedCandidate {
  url: string;
  sourceCategory?: string;
  sourceRating?: number;
  sourceDescription?: string;
}

function manifestFor(md: string): SkillPackageManifest {
  const data = Buffer.from(md, 'utf8');
  return {
    kind: 'single',
    root: 'SKILL.md',
    totalBytes: data.length,
    files: [{
      path: 'SKILL.md',
      size: data.length,
      mime: 'text/markdown',
      sha256: createHash('sha256').update(data).digest('hex'),
      previewable: true,
      previewKind: 'markdown',
    }],
  };
}

function cleanText(input: string | undefined): string | undefined {
  if (!input) return undefined;
  const cleaned = input
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return undefined;
  return cleaned.length > DESCRIPTION_MAX ? `${cleaned.slice(0, DESCRIPTION_MAX)}…` : cleaned;
}

function toRawUrl(source: string): string {
  try {
    const url = new URL(source);
    if (url.hostname === 'github.com') {
      const parts = url.pathname.split('/').filter(Boolean);
      if (parts.length >= 2) {
        return `https://raw.githubusercontent.com/${parts[0]}/${parts[1]}/main/SKILL.md`;
      }
    }
  } catch {
    // keep source as-is
  }
  return source;
}

async function resolveCandidates(explicit?: string[]): Promise<{ candidates: UnifiedCandidate[]; origin: 'manual' | 'seed' }> {
  if (explicit && explicit.length) {
    return { candidates: explicit.map((url) => ({ url: toRawUrl(url) })), origin: 'manual' };
  }
  const expanded = await expandSeedSources();
  const candidates: UnifiedCandidate[] = expanded.flatMap((group) =>
    group.candidates.map((c: DiscoveredCandidate) => ({
      url: c.url,
      sourceCategory: c.sourceCategory,
      sourceRating: c.sourceRating,
      sourceDescription: c.sourceDescription,
    })),
  );
  return { candidates, origin: 'seed' };
}

export async function runSkillIngestion(inputSources?: string[], trigger: IngestionTrigger = 'manual') {
  const startedAt = new Date().toISOString();
  schedulerState().running = true;
  try {
    const resolved = await resolveCandidates(inputSources);
    let discovered = 0;
    let parsed = 0;
    let duplicates = 0;
    let failed = 0;
    let candidates = 0;
    const records: ExternalSkillCandidate[] = [];

    for (const candidate of resolved.candidates) {
      discovered += 1;
      try {
        const response = await fetch(candidate.url, { headers: { Accept: 'text/plain, application/vnd.github.raw' } });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const md = await response.text();
        if (!/SKILL|name:|description:/i.test(md)) throw new Error('No recognizable SKILL.md content');
        const manifest = manifestFor(md);
        const hash = manifest.files[0].sha256;
        const preview = parseSkillMd(md, 'external', manifest);
        if (!preview.fields.n?.value) throw new Error('Missing skill name');
        const record = await upsertIngestionCandidate({
          status: 'candidate',
          sourceUrl: candidate.url,
          sourceHash: hash,
          name: preview.fields.n?.value,
          description: cleanText(candidate.sourceDescription ?? preview.fields.desc?.value),
          trigger: cleanText(preview.fields.trigger?.value),
          tags: preview.fields.tags?.value.split(',').map((item) => item.trim()).filter(Boolean),
          md,
          manifest,
          guideCandidates: preview.guideCandidates,
          sourceCategory: candidate.sourceCategory,
          sourceRating: candidate.sourceRating,
        });
        records.push(record);
        parsed += 1;
        if (record.status === 'duplicate') duplicates += 1;
        else candidates += 1;
      } catch (error) {
        failed += 1;
        records.push(await upsertIngestionCandidate({
          status: 'failed',
          sourceUrl: candidate.url,
          sourceHash: createHash('sha256').update(candidate.url).digest('hex'),
          failureReason: error instanceof Error ? error.message : 'Unknown ingestion failure',
          sourceCategory: candidate.sourceCategory,
          sourceRating: candidate.sourceRating,
        }));
      }
    }

    const finishedAt = new Date().toISOString();
    const run = await addIngestionRun({
      startedAt,
      finishedAt,
      discovered,
      parsed,
      duplicates,
      failed,
      candidates,
      trigger,
      source: trigger === 'auto' ? 'auto' : resolved.origin,
    });
    const state = schedulerState();
    state.lastRunAt = finishedAt;
    state.nextRunAt = new Date(Date.now() + state.intervalMs).toISOString();
    return { run, records };
  } finally {
    schedulerState().running = false;
  }
}
