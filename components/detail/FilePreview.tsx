'use client';

import { useEffect, useMemo, useState } from 'react';
import type { SkillPackageManifest } from '@/lib/types';
import { SkillMd } from './SkillMd';

export function FilePreview({
  skillName,
  manifest,
  initialMd,
}: {
  skillName: string;
  manifest: SkillPackageManifest;
  initialMd: string;
}) {
  const defaultPath = useMemo(() => manifest.files.find((file) => file.path === manifest.root)?.path ?? 'SKILL.md', [manifest]);
  const [selected, setSelected] = useState(defaultPath);
  const [content, setContent] = useState(initialMd);
  const [error, setError] = useState('');
  const current = manifest.files.find((file) => file.path === selected);

  useEffect(() => {
    let cancelled = false;
    setError('');
    if (selected === 'SKILL.md') {
      setContent(initialMd);
      return;
    }
    fetch(`/api/skills/${skillName}/files?path=${encodeURIComponent(selected)}`)
      .then(async (response) => {
        const data = await response.json().catch(() => ({}));
        if (!response.ok) throw new Error(data.error?.message || '文件不可预览');
        if (!cancelled) setContent(data.content || '');
      })
      .catch((err: Error) => {
        if (!cancelled) {
          setError(err.message);
          setContent('');
        }
      });
    return () => {
      cancelled = true;
    };
  }, [initialMd, selected, skillName]);

  return (
    <div className="file-preview">
      <div className="file-preview-list">
        {manifest.files.map((file) => (
          <button
            type="button"
            key={file.path}
            className={file.path === selected ? 'active' : ''}
            onClick={() => setSelected(file.path)}
          >
            <span>{file.path}</span>
            <small>{file.previewable ? '可预览' : '不可预览'}</small>
          </button>
        ))}
      </div>
      <div className="file-preview-body">
        <div className="file-preview-head">
          <code>{selected}</code>
          <span>{current?.size ?? 0} B</span>
        </div>
        {!current?.previewable && selected !== 'SKILL.md' ? (
          <div className="empty-state"><h3>这个文件暂不支持在线预览</h3><p>二进制、超限或不安全类型不会被执行或渲染。</p></div>
        ) : error ? (
          <div className="empty-state"><h3>{error}</h3></div>
        ) : current?.previewKind === 'markdown' || selected.endsWith('.md') ? (
          <SkillMd md={content} />
        ) : (
          <pre className="plain-preview">{content}</pre>
        )}
      </div>
    </div>
  );
}

export function UsageGuide({ content }: { content?: string }) {
  if (!content?.trim()) {
    return <div className="empty-state"><h3>暂无使用指南</h3><p>可以先阅读 SKILL.md，或提醒发布者补充部署/使用步骤。</p></div>;
  }
  return <SkillMd md={content} />;
}
