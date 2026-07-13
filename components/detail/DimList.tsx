'use client';

import type { Skill } from '@/lib/types';
import { Radar } from './Radar';

const DIMS: { label: string; key: 't' | 'c' | 'u' | 'r' | 'st' }[] = [
  { label: '触发准确性', key: 't' },
  { label: '内容质量', key: 'c' },
  { label: '实用性', key: 'u' },
  { label: '可复现性', key: 'r' },
  { label: '结构规范度', key: 'st' },
];

export function DimList({ skill, onRate }: { skill: Skill; onRate: () => void }) {
  return (
    <div className="r-card">
      <div className="radar-wrap">
        <div className="radar-score">
          {skill.score} <small>/5</small>
        </div>
        <div className="radar-count">基于 {skill.scCount} 条评分</div>
        <Radar s={skill.s} />
      </div>
      <div className="dim-list">
        {DIMS.map((d) => (
          <div className="dim-row" key={d.key}>
            <span className="label">{d.label}</span>
            <div className="dim-bar">
              <div className="dim-fill" style={{ width: `${(skill.s[d.key] / 5) * 100}%` }} />
            </div>
            <b>{skill.s[d.key]}</b>
          </div>
        ))}
      </div>
      <button
        type="button"
        className="btn btn-primary"
        style={{ width: '100%', justifyContent: 'center', marginTop: 14 }}
        onClick={onRate}
      >
        ✎ 我要评分
      </button>
    </div>
  );
}
