import Link from 'next/link';
import type { Skill } from '@/lib/types';

export function RelatedList({ related }: { related: Skill[] }) {
  if (related.length === 0) return null;
  return (
    <div className="r-card">
      <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 6 }}>🔗 相关推荐</div>
      {related.map((r) => (
        <Link key={r.n} href={`/skill/${r.n}`} className="rel-item">
          <div className="rel-ico" style={{ background: r.icBg }}>
            {r.icon}
          </div>
          <div style={{ flex: 1 }}>
            <div className="rel-name">{r.n}</div>
            <div className="rel-score">
              ⭐{r.score} · ⬇{r.installs}
            </div>
          </div>
        </Link>
      ))}
    </div>
  );
}
