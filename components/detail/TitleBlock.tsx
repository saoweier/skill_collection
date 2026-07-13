'use client';

import { useEffect, useRef, useState } from 'react';
import type { Skill } from '@/lib/types';
import { categoryFor, hexToRgba } from '@/lib/data/format';

export function TitleBlock({ skill }: { skill: Skill }) {
  const category = categoryFor(skill.cat);
  const titleRef = useRef<HTMLDivElement>(null);
  const [summaryVisible, setSummaryVisible] = useState(false);

  useEffect(() => {
    const title = titleRef.current;
    if (!title) return;
    const observer = new IntersectionObserver(([entry]) => {
      setSummaryVisible(!entry.isIntersecting);
    });
    observer.observe(title);
    return () => observer.disconnect();
  }, []);

  return (
    <>
      <div ref={titleRef} className="title-block">
        <div className="title-row">
        <div className="title-icon" style={{ background: skill.icBg }}>
          {skill.icon || category.defaultIcon}
        </div>
        <div className="title-meta">
          <h1 className="t">
            {skill.n}
            {skill.version && <span className="ver">{skill.version}</span>}
            {skill.fork && skill.from && (
              <span className="fork-tag">⑂ forked from {skill.from}</span>
            )}
          </h1>
          <div className="title-desc">{skill.desc}</div>
          <div className="title-meta-row">
            <span className="author">
              <img src={`https://i.pravatar.cc/64?img=${skill.av}`} alt="" /> by {skill.author}
            </span>
            {skill.publishedAt && <span>📅 发布 {skill.publishedAt}</span>}
            {skill.updatedAt && <span>🔄 更新 {skill.updatedAt}</span>}
            <span
              className="pill"
              style={{ background: hexToRgba(skill.catColor, 0.14), color: skill.catColor }}
            >
              {skill.sourceCategory || skill.cat}
            </span>
            {skill.sourceRating ? (
              <span className="pill" style={{ background: '#FFF7E6', color: '#D48806' }}>
                {'★'.repeat(skill.sourceRating)} 来源精选
              </span>
            ) : null}
            {skill.tags.map((t) => (
              <span key={t} className="tag">
                {t}
              </span>
            ))}
          </div>
        </div>
        </div>
      </div>
      <div
        className={`skill-summary-float${summaryVisible ? ' is-visible' : ''}`}
        aria-hidden={!summaryVisible}
        aria-label="悬浮技能描述，悬停或聚焦可展开"
        tabIndex={summaryVisible ? 0 : -1}
      >
        <span className="skill-summary-name">{skill.n}</span>
        <span className="skill-summary-description">{skill.desc}</span>
        <span className="skill-summary-expanded">{skill.desc}</span>
      </div>
    </>
  );
}
