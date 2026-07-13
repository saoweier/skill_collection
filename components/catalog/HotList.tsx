import Link from 'next/link';
import type { Skill } from '@/lib/types';

const MEDALS: { grade: 'g1' | 'g2' | 'g3'; emoji: string; cls: 'gold' | 'silver' | 'bronze' }[] = [
  { grade: 'g1', emoji: '🥇', cls: 'gold' },
  { grade: 'g2', emoji: '🥈', cls: 'silver' },
  { grade: 'g3', emoji: '🥉', cls: 'bronze' },
];

export function HotList({ skills, onViewAll }: { skills: Skill[]; onViewAll: () => void }) {
  return (
    <section className="hotlist">
      <div className="hotlist-head">
        <div className="hotlist-title">
          <span className="pulse" />
          本周热榜 TOP 3
        </div>
        <button type="button" className="hotlist-link" onClick={onViewAll}>查看完整榜单 →</button>
      </div>
      <div className="hotlist-grid">
        {skills.map((s, i) => {
          const m = MEDALS[i] ?? MEDALS[2];
          return (
            <Link key={s.n} href={`/skill/${s.n}`} className={`hot-card ${m.cls}`}>
              <div className={`medal ${m.grade}`}>{m.emoji}</div>
              <div className="hot-info">
                <div className="hot-name">{s.n}</div>
                <div className="hot-desc">{s.desc}</div>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div className="hot-score">
                  <b>{s.score}</b>
                  <small>⭐</small>
                </div>
                <div className="hot-trend">{s.hotTrend ?? '▲ 0%'}</div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
