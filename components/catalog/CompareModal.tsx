'use client';

import type { Skill } from '@/lib/types';
import { hexToRgba, installCount } from '@/lib/data/format';
import { useCompare } from './CompareContext';

const DIMS: { key: 't' | 'c' | 'u' | 'r' | 'st'; label: string }[] = [
  { key: 't', label: '触发准确性' },
  { key: 'c', label: '内容质量' },
  { key: 'u', label: '实用性' },
  { key: 'r', label: '可复现性' },
  { key: 'st', label: '结构规范度' },
];

export function CompareModal({ skills }: { skills: Skill[] }) {
  const { selected, modalOpen, closeModal } = useCompare();

  if (!modalOpen) return null;
  const picks = skills.filter((s) => selected.includes(s.n));
  if (picks.length < 2) return null;

  const maxScore = Math.max(...picks.map((p) => p.score));
  const maxInst = Math.max(...picks.map((p) => installCount(p.installs)));

  return (
    <div
      className="modal-mask show"
      onClick={(e) => {
        if (e.target === e.currentTarget) closeModal();
      }}
    >
      <div className="modal">
        <div className="modal-head">
          <div>
            <h2>⚖ 技能对比</h2>
            <div className="sub">五维评分 / 关键指标 一眼看出差异（橙色为本行最优）</div>
          </div>
          <button type="button" className="modal-close" onClick={closeModal}>
            ×
          </button>
        </div>
        <table className="cmp-table">
          <thead>
            <tr>
              <th>对比维度</th>
              {picks.map((p) => (
                <th key={p.n} className="skill-col">
                  {p.icon} {p.n}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {DIMS.map((d) => {
              const max = Math.max(...picks.map((p) => p.s[d.key]));
              return (
                <tr key={d.key}>
                  <td>{d.label}</td>
                  {picks.map((p) => (
                    <td key={p.n}>
                      <div className="bars">
                        <div className="bar-track">
                          <div
                            className="bar-fill"
                            style={{
                              width: `${(p.s[d.key] / 5) * 100}%`,
                              background: p.s[d.key] === max ? 'var(--orange)' : 'var(--teal)',
                              opacity: p.s[d.key] === max ? 1 : 0.6,
                            }}
                          />
                        </div>
                        <b className={p.s[d.key] === max ? 'win' : ''}>{p.s[d.key]}</b>
                      </div>
                    </td>
                  ))}
                </tr>
              );
            })}
            <tr>
              <td>综合评分</td>
              {picks.map((p) => (
                <td
                  key={p.n}
                  className={p.score === maxScore ? 'win' : ''}
                  style={{ fontWeight: 700 }}
                >
                  ⭐ {p.score}{' '}
                  <small style={{ color: 'var(--text-muted)', fontWeight: 400 }}>
                    ({p.scCount}评)
                  </small>
                </td>
              ))}
            </tr>
            <tr>
              <td>安装量</td>
              {picks.map((p) => (
                <td
                  key={p.n}
                  className={installCount(p.installs) === maxInst ? 'win' : ''}
                  style={{ fontFeatureSettings: '"tnum"' }}
                >
                  ⬇ {p.installs}
                </td>
              ))}
            </tr>
            <tr>
              <td>作者</td>
              {picks.map((p) => (
                <td key={p.n}>
                  <img
                    src={`https://i.pravatar.cc/24?img=${p.av}`}
                    style={{
                      width: 18,
                      height: 18,
                      borderRadius: '50%',
                      verticalAlign: 'middle',
                    }}
                    alt=""
                  />{' '}
                  {p.author}
                </td>
              ))}
            </tr>
            <tr>
              <td>分类</td>
              {picks.map((p) => (
                <td key={p.n}>
                  <span
                    className="card-cat"
                    style={{ background: hexToRgba(p.catColor, 0.14), color: p.catColor }}
                  >
                    {p.cat}
                  </span>
                </td>
              ))}
            </tr>
            <tr>
              <td>来源</td>
              {picks.map((p) => (
                <td key={p.n}>{p.fork ? `⑂ fork 自 ${p.from}` : '✨ 原创'}</td>
              ))}
            </tr>
            <tr>
              <td>标签</td>
              {picks.map((p) => (
                <td key={p.n}>
                  {p.tags.map((t) => (
                    <span key={t} className="tag" style={{ fontSize: 11 }}>
                      {t}
                    </span>
                  ))}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  );
}
