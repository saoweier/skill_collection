'use client';

import { useState } from 'react';
import type { Skill } from '@/lib/types';

export function InstallCard({ skill }: { skill: Skill }) {
  const [copied, setCopied] = useState(false);
  const path = `~/.agents/skills/${skill.n}/`;

  const copy = async () => {
    try {
      await navigator.clipboard.writeText(path);
    } catch {
      /* 剪贴板不可用时静默 */
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 1500);
  };

  return (
    <div className="r-card">
      <div style={{ fontSize: 13, fontWeight: 700, marginBottom: 10 }}>⬇ 安装</div>
      <div className="install-cmd">
        <span>{path}</span>
        <span className="copy" onClick={copy} role="button" tabIndex={0}>
          {copied ? '✓ 已复制' : '复制'}
        </span>
      </div>
      <a
        className="btn btn-outline"
        style={{ width: '100%', justifyContent: 'center', marginTop: 10, textDecoration: 'none' }}
        href={`/api/skills/${skill.n}/download`}
      >
        ⬇ 下载{skill.package?.kind === 'package' ? '完整技能包' : ' SKILL.md'}
      </a>
      <div style={{ fontSize: 11.5, color: 'var(--text-muted)', marginTop: 8 }}>
        下载后放入 {path} 即可在自己环境使用
      </div>
    </div>
  );
}
