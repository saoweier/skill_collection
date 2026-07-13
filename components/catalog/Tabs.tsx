'use client';

type SortKey = 'hot' | 'new' | 'top' | 'mostInstalls' | 'rising';

const TABS: { key: SortKey; label: string; badge?: string }[] = [
  { key: 'hot', label: '🔥 热门', badge: 'HOT' },
  { key: 'new', label: '🆕 最新' },
  { key: 'top', label: '⭐ 高分' },
  { key: 'rising', label: '🌱 新晋' },
];

const SORTS: { key: SortKey; label: string }[] = [
  { key: 'hot', label: '综合热度' },
  { key: 'new', label: '最新发布' },
  { key: 'top', label: '评分最高' },
  { key: 'mostInstalls', label: '安装最多' },
];

interface TabsProps {
  tab: SortKey | null;
  sort: SortKey;
  onTab: (k: SortKey) => void;
  onSort: (k: SortKey) => void;
}

export function Tabs({ tab, sort, onTab, onSort }: TabsProps) {
  return (
    <div className="tabs">
      {TABS.map((t) => (
        <span
          key={t.key}
          className={`tab ${tab === t.key ? 'active' : ''}`}
          onClick={() => onTab(t.key)}
        >
          {t.label}
          {t.badge && <span className="badge">{t.badge}</span>}
        </span>
      ))}
      <div className="sort-bar">
        排序
        <select value={sort} onChange={(e) => onSort(e.target.value as SortKey)}>
          {SORTS.map((s) => (
            <option key={s.key} value={s.key}>
              {s.label}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
