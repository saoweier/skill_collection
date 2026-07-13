'use client';

import type { Category } from '@/lib/types';

interface CategoryItem {
  name: '全部' | Category;
  color: string;
  count: number;
}

interface HotTag {
  tag: string;
  hot: boolean;
}

interface SidebarProps {
  categories: CategoryItem[];
  hotTags: HotTag[];
  activeCat: '全部' | Category;
  activeTag: string | null;
  onCat: (c: '全部' | Category) => void;
  onTag: (t: string) => void;
}

export function Sidebar({
  categories,
  hotTags,
  activeCat,
  activeTag,
  onCat,
  onTag,
}: SidebarProps) {
  return (
    <aside className="sidebar">
      <div className="side-block">
        <div className="side-title">分类</div>
        <div className="cat-list">
          {categories.map((c) => (
            <div
              key={c.name}
              className={`cat-item ${activeCat === c.name ? 'active' : ''}`}
              onClick={() => onCat(c.name)}
            >
              <span className="label">
                <span className="dot" style={{ background: c.color }} />
                {c.name}
              </span>
              <span className="count">{c.count}</span>
            </div>
          ))}
        </div>
      </div>
      <div className="side-block">
        <div className="side-title">热门标签</div>
        <div className="tag-cloud">
          {hotTags.map((t) => (
            <span
              key={t.tag}
              className={`tag ${t.hot ? 'hot' : ''} ${activeTag === t.tag ? 'active-tag' : ''}`}
              onClick={() => onTag(t.tag)}
              style={activeTag === t.tag ? activeTagStyle : undefined}
            >
              {t.tag}
            </span>
          ))}
        </div>
      </div>
    </aside>
  );
}

const activeTagStyle: React.CSSProperties = {
  background: 'var(--orange)',
  color: '#fff',
  borderColor: 'var(--orange)',
};
