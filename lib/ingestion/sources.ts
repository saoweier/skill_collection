export interface SeedSource {
  repo: string;
  branch: string;
  label?: string;
}

export const SEED_SOURCES: SeedSource[] = [
  { repo: 'anbeime/skill', branch: 'main', label: 'anbeime/skill 技能聚合商店' },
];

export interface DiscoveredCandidate {
  name: string;
  url: string;
  sourceCategory?: string;
  sourceRating?: number;
  sourceDescription?: string;
}

interface LocalSkillEntry {
  name: string;
  category?: string;
  rating?: number;
  description?: string;
}

interface LocalSkillsJson {
  categories?: Record<string, { count?: number; skills?: string[] }>;
  highlights?: { core_skills?: LocalSkillEntry[] };
}

interface TreeEntry {
  path: string;
  type: string;
}

const SKIP_NAMES = new Set([
  'pptx', 'xlsx', 'pdf', 'docx', 'find-skill', 'skill-creator',
]);

function githubToken(): string | undefined {
  return process.env.GITHUB_TOKEN || undefined;
}

function rawUrl(repo: string, branch: string, filePath: string): string {
  return `https://raw.githubusercontent.com/${repo}/${branch}/${filePath}`;
}

async function fetchLocalSkillsMeta(source: SeedSource): Promise<Map<string, LocalSkillEntry>> {
  const map = new Map<string, LocalSkillEntry>();
  try {
    const response = await fetch(rawUrl(source.repo, source.branch, 'data/local_skills.json'), {
      headers: { Accept: 'application/json' },
    });
    if (!response.ok) return map;
    const data = (await response.json()) as LocalSkillsJson;
    for (const [category, info] of Object.entries(data.categories ?? {})) {
      for (const name of info.skills ?? []) {
        if (SKIP_NAMES.has(name)) continue;
        const existing = map.get(name);
        if (existing) existing.category = category;
        else map.set(name, { name, category });
      }
    }
    for (const entry of data.highlights?.core_skills ?? []) {
      if (SKIP_NAMES.has(entry.name)) continue;
      const existing = map.get(entry.name);
      if (existing) {
        existing.rating = entry.rating;
        existing.description = entry.description;
      } else {
        map.set(entry.name, entry);
      }
    }
  } catch (error) {
    console.error(`[ingestion] local_skills.json fetch failed:`, error);
  }
  return map;
}

async function listSkillMdPaths(source: SeedSource): Promise<string[]> {
  const token = githubToken();
  const headers: Record<string, string> = { Accept: 'application/vnd.github+json', 'User-Agent': 'skillreview-ingestion' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const response = await fetch(`https://api.github.com/repos/${source.repo}/git/trees/${source.branch}?recursive=1`, { headers });
  if (!response.ok) throw new Error(`trees API HTTP ${response.status}`);
  const data = (await response.json()) as { tree?: TreeEntry[]; truncated?: boolean };
  return (data.tree ?? [])
    .filter((item) => item.type === 'blob' && /^skills\/[^/]+\/.*SKILL\.md$/i.test(item.path))
    .map((item) => item.path);
}

function pickPrimaryPath(topDir: string, paths: string[]): string | undefined {
  const root = `skills/${topDir}/SKILL.md`;
  if (paths.includes(root)) return root;
  const nested = `skills/${topDir}/${topDir}/SKILL.md`;
  if (paths.includes(nested)) return nested;
  const clean = paths.filter((p) => !/__MACOSX/i.test(p));
  return (clean.length ? clean : paths).sort((a, b) => a.split('/').length - b.split('/').length)[0];
}

export async function discoverCandidates(source: SeedSource): Promise<DiscoveredCandidate[]> {
  const [meta, allPaths] = await Promise.all([fetchLocalSkillsMeta(source), listSkillMdPaths(source)]);
  const byTop = new Map<string, string[]>();
  for (const p of allPaths) {
    const top = p.split('/')[1];
    if (SKIP_NAMES.has(top)) continue;
    if (!byTop.has(top)) byTop.set(top, []);
    byTop.get(top)!.push(p);
  }
  const candidates: DiscoveredCandidate[] = [];
  for (const top of Array.from(byTop.keys())) {
    const primary = pickPrimaryPath(top, byTop.get(top)!);
    if (!primary) continue;
    const entry = meta.get(top);
    candidates.push({
      name: top,
      url: rawUrl(source.repo, source.branch, primary),
      sourceCategory: entry?.category,
      sourceRating: entry?.rating,
      sourceDescription: entry?.description,
    });
  }
  return candidates.sort((a, b) => a.name.localeCompare(b.name));
}

export async function expandSeedSources(): Promise<{ candidates: DiscoveredCandidate[]; source: SeedSource }[]> {
  const results: { candidates: DiscoveredCandidate[]; source: SeedSource }[] = [];
  for (const source of SEED_SOURCES) {
    try {
      const candidates = await discoverCandidates(source);
      results.push({ candidates, source });
    } catch (error) {
      console.error(`[ingestion] seed source ${source.repo} discovery failed:`, error);
      results.push({ candidates: [], source });
    }
  }
  return results;
}
