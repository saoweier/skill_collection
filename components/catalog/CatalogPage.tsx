'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import type { Category, Skill } from '@/lib/types';
import { installCount } from '@/lib/data/format';
import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';
import { Hero } from './Hero';
import { HotList } from './HotList';
import { Sidebar } from './Sidebar';
import { Tabs } from './Tabs';
import { SkillCard } from './SkillCard';
import { CompareProvider } from './CompareContext';
import { CompareBar } from './CompareBar';
import { CompareModal } from './CompareModal';

type SortKey = 'hot' | 'new' | 'top' | 'mostInstalls' | 'rising';
const TAB_KEYS: SortKey[] = ['hot', 'new', 'top', 'rising'];
const PAGE_SIZE = 8;

interface CategoryItem {
  name: '全部' | Category;
  color: string;
  count: number;
}
interface HotTag {
  tag: string;
  hot: boolean;
}
interface HeroStats {
  count: number;
  creators: number;
  ratings: string;
}

interface CatalogPageProps {
  skills: Skill[];
  categories: CategoryItem[];
  hotTags: HotTag[];
  hot: Skill[];
  stats: HeroStats;
}

export function CatalogPage({
  skills,
  categories,
  hotTags,
  hot,
  stats,
}: CatalogPageProps) {
  const [query, setQuery] = useState('');
  const [activeCat, setActiveCat] = useState<'全部' | Category>('全部');
  const [activeTag, setActiveTag] = useState<string | null>(null);
  const [sort, setSort] = useState<SortKey>('hot');
  const [limit, setLimit] = useState(PAGE_SIZE);

  const resetLimit = () => setLimit(PAGE_SIZE);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    const list = skills.filter((s) => {
      if (activeCat !== '全部' && s.cat !== activeCat) return false;
      if (activeTag && !s.tags.includes(activeTag)) return false;
      if (q) {
        const hay = `${s.n} ${s.trigger} ${s.author} ${s.tags.join(' ')} ${s.desc}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
    return [...list].sort((a, b) => {
      switch (sort) {
        case 'hot':
          return b.score - a.score || b.scCount - a.scCount;
        case 'new':
          return skills.indexOf(b) - skills.indexOf(a);
        case 'top':
          return b.score - a.score;
        case 'mostInstalls':
          return installCount(b.installs) - installCount(a.installs);
        case 'rising':
          return installCount(a.installs) - installCount(b.installs);
        default:
          return 0;
      }
    });
  }, [skills, query, activeCat, activeTag, sort]);

  const visible = filtered.slice(0, limit);
  const hasMore = limit < filtered.length;
  const tabActive = TAB_KEYS.includes(sort) ? sort : null;

  return (
    <CompareProvider>
      <Nav
        variant="catalog"
        searchValue={query}
        onSearchChange={(v) => {
          setQuery(v);
          resetLimit();
        }}
      />
      <Hero stats={stats} />
      <HotList
        skills={hot}
        onViewAll={() => {
          setQuery('');
          setActiveCat('全部');
          setActiveTag(null);
          setSort('hot');
          setLimit(skills.length);
          requestAnimationFrame(() => document.getElementById('catalog-results')?.scrollIntoView({ behavior: 'smooth', block: 'start' }));
        }}
      />
      <div className="container">
        <Sidebar
          categories={categories}
          hotTags={hotTags}
          activeCat={activeCat}
          activeTag={activeTag}
          onCat={(c) => {
            setActiveCat(c);
            setActiveTag(null);
            resetLimit();
          }}
          onTag={(t) => {
            setActiveTag((prev) => (prev === t ? null : t));
            resetLimit();
          }}
        />
        <main id="catalog-results" tabIndex={-1}>
          {skills.length === 0 ? (
            <div className="empty-state">
              <div className="es-icon">🧩</div>
              <h3>市集还是空的</h3>
              <p>成为第一个贡献 skill 的人吧</p>
              <Link href="/submit" className="btn btn-primary">
                + 提交技能
              </Link>
            </div>
          ) : (
            <>
              <Tabs
                tab={tabActive}
                sort={sort}
                onTab={(k) => {
                  setSort(k);
                  resetLimit();
                }}
                onSort={(k) => {
                  setSort(k);
                  resetLimit();
                }}
              />
              <div className="grid">
                {visible.map((s) => (
                  <SkillCard key={s.n} skill={s} />
                ))}
              </div>
              {visible.length === 0 && (
                <div
                  style={{
                    padding: 48,
                    textAlign: 'center',
                    color: 'var(--text-muted)',
                  }}
                >
                  没有匹配的技能
                </div>
              )}
              {hasMore && (
                <button
                  type="button"
                  className="load-more"
                  onClick={() => setLimit((l) => l + PAGE_SIZE)}
                >
                  加载更多 ↓
                </button>
              )}
            </>
          )}
        </main>
      </div>
      <Footer />
      <CompareBar />
      <CompareModal skills={skills} />
    </CompareProvider>
  );
}
