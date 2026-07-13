import type { Category } from '../types';

export interface CategoryDefinition {
  name: Category;
  color: string;
  iconBackground: string;
  folder: string;
  defaultIcon: string;
  iconOptions: readonly string[];
}

export const CATEGORY_REGISTRY: readonly CategoryDefinition[] = [
  { name: '前端 / UI', color: '#3B82F6', iconBackground: '#E8F0FE', folder: 'frontend', defaultIcon: '🖥️', iconOptions: ['🖥️', '🧩', '🎨', '📱', '✨'] },
  { name: '后端 / API', color: '#2563EB', iconBackground: '#EAF1FF', folder: 'base', defaultIcon: '🔌', iconOptions: ['🔌', '⚙️', '🧱', '📡', '🧰'] },
  { name: '数据库', color: '#10B981', iconBackground: '#E6F7F0', folder: 'database', defaultIcon: '🗄️', iconOptions: ['🗄️', '📊', '🔎', '⚡', '🧱'] },
  { name: '数据分析', color: '#0F766E', iconBackground: '#E4F7F3', folder: 'teal', defaultIcon: '📈', iconOptions: ['📈', '📊', '🔬', '🧮', '🗂️'] },
  { name: 'AI / LLM', color: '#7C3AED', iconBackground: '#F1EBFF', folder: 'teal', defaultIcon: '🤖', iconOptions: ['🤖', '🧠', '✨', '💬', '🪄'] },
  { name: '设计审美', color: '#8B5CF6', iconBackground: '#F3EEFF', folder: 'design', defaultIcon: '🎨', iconOptions: ['🎨', '🖌️', '✦', '🪄', '📐'] },
  { name: '测试 / QA', color: '#0891B2', iconBackground: '#E5F7FC', folder: 'debug', defaultIcon: '🧪', iconOptions: ['🧪', '✅', '🔍', '🧫', '📋'] },
  { name: '调试 / 诊断', color: '#EF4444', iconBackground: '#FEE8E8', folder: 'debug', defaultIcon: '🔧', iconOptions: ['🔧', '🐞', '🩺', '🧪', '🛡️'] },
  { name: '安全', color: '#DC2626', iconBackground: '#FDEBEC', folder: 'base', defaultIcon: '🛡️', iconOptions: ['🛡️', '🔐', '🔒', '🕵️', '🚨'] },
  { name: 'DevOps / 部署', color: '#EA580C', iconBackground: '#FFF0E6', folder: 'workflow', defaultIcon: '🚀', iconOptions: ['🚀', '☁️', '🐳', '📦', '🛰️'] },
  { name: '架构 / 重构', color: '#4F46E5', iconBackground: '#ECEEFF', folder: 'base', defaultIcon: '🏗️', iconOptions: ['🏗️', '🧱', '🗺️', '🔀', '🧭'] },
  { name: '文档 / 写作', color: '#A16207', iconBackground: '#FFF8DE', folder: 'orange', defaultIcon: '📝', iconOptions: ['📝', '📚', '✍️', '📄', '🗒️'] },
  { name: '效率 / 自动化', color: '#16A34A', iconBackground: '#EAF8EB', folder: 'workflow', defaultIcon: '⚡', iconOptions: ['⚡', '🤝', '🔁', '🧭', '🛠️'] },
  { name: '工程流程', color: '#F59E0B', iconBackground: '#FEF3E0', folder: 'workflow', defaultIcon: '⚙️', iconOptions: ['⚙️', '🔁', '📦', '🚀', '✅'] },
  { name: '其他', color: '#6B7280', iconBackground: '#F3F4F6', folder: 'orange', defaultIcon: '🧩', iconOptions: ['🧩', '💡', '🧭', '🛠️', '📎'] },
];

export const CATEGORY_BY_NAME: Record<Category, CategoryDefinition> = Object.fromEntries(
  CATEGORY_REGISTRY.map((definition) => [definition.name, definition]),
) as Record<Category, CategoryDefinition>;

export function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && value in CATEGORY_BY_NAME;
}

export function categoryFor(cat: Category): CategoryDefinition {
  return CATEGORY_BY_NAME[cat] ?? CATEGORY_BY_NAME['其他'];
}

export function folderForCategory(cat: Category): string {
  return categoryFor(cat).folder;
}

export function defaultIconForCategory(cat: Category): string {
  return categoryFor(cat).defaultIcon;
}

export function hexToRgba(h: string, a: number): string {
  const x = h.replace('#', '');
  const r = parseInt(x.slice(0, 2), 16);
  const g = parseInt(x.slice(2, 4), 16);
  const b = parseInt(x.slice(4, 6), 16);
  return `rgba(${r},${g},${b},${a})`;
}

export function installCount(installs: string): number {
  const m = installs.match(/([\d.]+)/);
  return m ? parseFloat(m[1]) : 0;
}

export function trendPercent(trend?: string): number {
  if (!trend) return 0;
  const m = trend.match(/([\d.]+)/);
  return m ? parseFloat(m[1]) : 0;
}

export function starsString(score: number): string {
  const f = Math.round(score);
  return '★★★★★'.slice(0, f) + '☆☆☆☆☆'.slice(0, 5 - f);
}

export const CATEGORY_META: { name: '全部' | Category; color: string }[] = [
  { name: '全部', color: '#FF6B35' },
  ...CATEGORY_REGISTRY.map(({ name, color }) => ({ name, color })),
];

export const CATEGORY_COLORS: Record<Category, string> = Object.fromEntries(
  CATEGORY_REGISTRY.map(({ name, color }) => [name, color]),
) as Record<Category, string>;

export const CATEGORY_IC_BG: Record<Category, string> = Object.fromEntries(
  CATEGORY_REGISTRY.map(({ name, iconBackground }) => [name, iconBackground]),
) as Record<Category, string>;

export const HOT_TAGS = ['tdd', 'animation', 'postgres', 'design-system', 'debug', 'shadcn', 'responsive', 'mysql', 'motion'];
export const HOT_TAG_SET = new Set(['tdd', 'animation']);
