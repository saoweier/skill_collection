'use client';

import { useRouter } from 'next/navigation';
import type { Skill } from '@/lib/types';
import { categoryFor, hexToRgba } from '@/lib/data/format';
import { useCompare } from './CompareContext';
import { Stars } from '@/components/ui';

export function SkillCard({ skill }: { skill: Skill }) {
  const router = useRouter();
  const { has, toggle } = useCompare();
  const selected = has(skill.n);
  const category = categoryFor(skill.cat);

  const goDetail = () => router.push(`/skill/${skill.n}`);

  return (
    <div
      className={`card ${selected ? 'selected' : ''}`}
      role="button"
      tabIndex={0}
      onClick={goDetail}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          goDetail();
        }
      }}
    >
      {skill.fork && (
        <div style={{ position: 'absolute', top: 14, right: 14 }}>
          <span className="fork-badge">⑂ FORK</span>
        </div>
      )}
      <div className="card-head">
        <div className="card-head-left">
          <div className="card-icon">
            <span style={{ background: skill.icBg }}>{skill.icon || category.defaultIcon}</span>
          </div>
          <div style={{ minWidth: 0 }}>
            <div className="card-title">{skill.n}</div>
            <div className="card-author">
              <img src={`https://i.pravatar.cc/32?img=${skill.av}`} alt="" /> by {skill.author}
            </div>
          </div>
        </div>
        <span
          className="card-cat"
          style={{ background: hexToRgba(skill.catColor, 0.14), color: skill.catColor }}
        >
          {skill.sourceCategory || skill.cat}
        </span>
      </div>
      <div className="card-desc">{skill.desc}</div>
      <div className="card-trigger">
        ▶ <b>触发：</b>
        &quot;{skill.trigger}&quot;
      </div>
      <div className="card-tags">
        {skill.tags.map((t) => (
          <span key={t} className="tag">
            {t}
          </span>
        ))}
      </div>
      <div className="card-foot">
        <div className="score">
          <Stars score={skill.score} />
          <b>{skill.score}</b>
          <small>({skill.scCount})</small>
        </div>
        <div className="foot-right">
          <span className="metric">⬇ {skill.installs}</span>
          <button
            type="button"
            className={`compare-btn ${selected ? 'active' : ''}`}
            onClick={(e) => {
              e.stopPropagation();
              toggle(skill.n);
            }}
            title="加入对比"
          >
            {selected ? '✓' : '⊕'}
          </button>
        </div>
      </div>
    </div>
  );
}
