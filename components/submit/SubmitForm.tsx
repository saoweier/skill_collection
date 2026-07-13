'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { Category, SkillParsePreview } from '@/lib/types';
import { categoryFor } from '@/lib/data/format';

interface SubmitFormProps {
  categories: Category[];
}

const initialForm = (category: Category) => ({
  n: '',
  cat: category,
  icon: categoryFor(category).defaultIcon,
  desc: '',
  trigger: '',
  tags: '',
  md: '',
  uploadId: '',
  usageGuide: '',
});

export function SubmitForm({ categories }: SubmitFormProps) {
  const router = useRouter();
  const [form, setForm] = useState(initialForm(categories[0] ?? '鍏朵粬'));
  const [preview, setPreview] = useState<SkillParsePreview | null>(null);
  const [alert, setAlert] = useState('');
  const [fieldErr, setFieldErr] = useState<Record<string, string>>({});
  const [loading, setLoading] = useState(false);
  const [parsing, setParsing] = useState(false);
  const [pendingFiles, setPendingFiles] = useState<File[]>([]);
  const [rootCandidates, setRootCandidates] = useState<string[]>([]);
  const [iconTouched, setIconTouched] = useState(false);

  const set =
    (key: keyof typeof form) =>
    (event: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement | HTMLSelectElement>) =>
      setForm((current) => ({ ...current, [key]: event.target.value }));

  const setCategory = (event: React.ChangeEvent<HTMLSelectElement>) => {
    const cat = event.target.value as Category;
    setForm((current) => ({ ...current, cat, icon: iconTouched ? current.icon : categoryFor(cat).defaultIcon }));
  };

  const parse = async (files?: FileList | File[] | null, selectedRoot?: string) => {
    setParsing(true);
    setAlert('');
    const body = new FormData();
    const selectedFiles = files ? Array.from(files) : pendingFiles;
    if (selectedFiles.length) {
      setPendingFiles(selectedFiles);
      selectedFiles.forEach((file) => {
        body.append('files', file);
        body.append('paths', file.webkitRelativePath || file.name);
      });
    } else {
      body.append('md', form.md);
    }
    if (selectedRoot) body.append('selectedRoot', selectedRoot);
    const response = await fetch('/api/skills/preview', { method: 'POST', body });
    const data = (await response.json().catch(() => ({}))) as SkillParsePreview & {
      error?: { message?: string; candidates?: string[] };
    };
    setParsing(false);
    if (!response.ok) {
      setAlert(data.error?.message || '技能包解析失败');
      setRootCandidates(data.error?.candidates ?? []);
      return;
    }
    setRootCandidates([]);
    setPreview(data);
    setForm((current) => ({
      ...current,
      n: data.fields.n?.value || current.n,
      desc: data.fields.desc?.value || current.desc,
      trigger: data.fields.trigger?.value || current.trigger,
      tags: data.fields.tags?.value || current.tags,
      uploadId: data.uploadId,
      usageGuide: data.guideCandidates?.[0]?.content || current.usageGuide,
    }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.uploadId) {
      setAlert('请先上传并解析技能包，或解析粘贴的 SKILL.md');
      return;
    }
    setLoading(true);
    setAlert('');
    setFieldErr({});
    const response = await fetch('/api/skills', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(form),
    });
    setLoading(false);
    const data = (await response.json().catch(() => ({}))) as {
      name?: string;
      error?: { field?: string; message?: string };
    };
    if (response.ok) {
      router.push(`/skill/${data.name}`);
      router.refresh();
      return;
    }
    if (data.error?.field) setFieldErr({ [data.error.field]: data.error.message ?? '校验失败' });
    else setAlert(data.error?.message || '提交失败');
  };

  return (
    <div className="auth-card" style={{ maxWidth: 'none' }}>
      <Link href="/" className="back-home">← 返回广场</Link>
      <h1>提交技能包</h1>
      <div className="sub">上传后自动解析 SKILL.md 和附属说明文件，你可以确认或修正结果。</div>
      {alert && <div className="form-alert">{alert}</div>}

      {rootCandidates.length > 0 && (
        <div className="package-preview">
          <b>请选择要导入的 skill 根目录</b>
          {rootCandidates.map((root) => (
            <button type="button" className="btn btn-outline" key={root} onClick={() => parse(pendingFiles, root)}>{root}</button>
          ))}
        </div>
      )}

      <div className="skill-upload-grid">
        <label className="skill-upload-option">
          <b>上传文件</b>
          <span>单个 SKILL.md 或完整 zip</span>
          <input type="file" accept=".md,.zip,text/markdown,application/zip" disabled={parsing} onChange={(event) => parse(event.target.files)} />
        </label>
        <label className="skill-upload-option">
          <b>选择文件夹</b>
          <span>保留 references、scripts、assets 等附属文件</span>
          <input
            type="file"
            multiple
            disabled={parsing}
            {...({ webkitdirectory: '', directory: '' } as React.InputHTMLAttributes<HTMLInputElement>)}
            onChange={(event) => parse(event.target.files)}
          />
        </label>
      </div>

      <div className="field">
        <label>或粘贴 SKILL.md</label>
        <textarea value={form.md} onChange={set('md')} placeholder={'---\nname: my-skill\ndescription: ...\n---\n\n# My Skill'} style={{ minHeight: 140 }} />
        <button type="button" className="btn btn-outline" disabled={parsing || !form.md.trim()} onClick={() => parse()}>
          {parsing ? '解析中…' : '解析粘贴内容'}
        </button>
      </div>

      {preview && (
        <div className="package-preview">
          <b>{preview.manifest.kind === 'package' ? '多文件技能包' : '单文件技能'}</b>
          <span>{preview.manifest.files.length} 个文件 · {(preview.manifest.totalBytes / 1024).toFixed(1)} KB</span>
          <span>来源：{preview.inputKind ?? 'file'} · 原始根目录：{preview.originalRoot || '根目录'} · 采用：{preview.selectedRoot || '.'}</span>
          <div className="package-preview-files">
            {preview.manifest.files.map((file) => (
              <code key={file.path}>{file.path} · {file.size} B · {file.previewable ? '可预览' : '不可预览'} · {file.sha256.slice(0, 8)}</code>
            ))}
          </div>
          {preview.warnings.map((warning) => <div className="form-error" key={warning}>{warning}</div>)}
        </div>
      )}

      <form onSubmit={submit}>
        <div className="form-row">
          <div className="field">
            <label>技能名（kebab-case）</label>
            <input value={form.n} onChange={set('n')} placeholder="my-cool-skill" required />
            {preview?.fields.n && <div className="hint">解析自：{preview.fields.n.source}</div>}
            {fieldErr.n && <div className="form-error">{fieldErr.n}</div>}
          </div>
          <div className="field" style={{ maxWidth: 160 }}>
            <label>图标 emoji</label>
            <input value={form.icon} onChange={(event) => { setIconTouched(true); setForm((current) => ({ ...current, icon: event.target.value })); }} placeholder="🧩" />
          </div>
        </div>
        <div className="field">
          <label>分类</label>
          <select value={form.cat} onChange={setCategory}>
            {categories.map((category) => <option key={category} value={category}>{category}</option>)}
          </select>
          <div className="submit-icon-options" aria-label="推荐图标">
            {categoryFor(form.cat).iconOptions.map((icon) => (
              <button type="button" key={icon} className={form.icon === icon ? 'active' : ''} onClick={() => { setIconTouched(true); setForm((current) => ({ ...current, icon })); }}>{icon}</button>
            ))}
          </div>
          {fieldErr.cat && <div className="form-error">{fieldErr.cat}</div>}
        </div>
        <div className="field">
          <label>描述</label>
          <textarea value={form.desc} onChange={set('desc')} placeholder="一句话讲清楚这个 skill 是做什么的" required />
          {preview?.fields.desc && <div className="hint">解析自：{preview.fields.desc.source}</div>}
          {fieldErr.desc && <div className="form-error">{fieldErr.desc}</div>}
        </div>
        <div className="field">
          <label>触发词</label>
          <input value={form.trigger} onChange={set('trigger')} placeholder="用户说：帮我设计这个页面" required />
          {preview?.fields.trigger && <div className="hint">解析自：{preview.fields.trigger.source}</div>}
          {fieldErr.trigger && <div className="form-error">{fieldErr.trigger}</div>}
        </div>
        <div className="field">
          <label>标签（逗号分隔）</label>
          <input value={form.tags} onChange={set('tags')} placeholder="tdd, 测试, 流程" />
        </div>
        <div className="field">
          <label>使用 / 部署指南（可编辑，可留空）</label>
          <textarea value={form.usageGuide} onChange={set('usageGuide')} placeholder="例如：先运行 init / 安装依赖 / 如何验证是否生效" style={{ minHeight: 150 }} />
          {preview?.guideCandidates?.length ? (
            <div className="guide-candidates">
              <b>解析到的指南来源</b>
              {preview.guideCandidates.map((candidate) => (
                <button type="button" key={`${candidate.sourcePath}-${candidate.title}`} onClick={() => setForm((current) => ({ ...current, usageGuide: candidate.content }))}>
                  {candidate.sourcePath} · {candidate.kind}
                </button>
              ))}
            </div>
          ) : (
            <div className="hint">没有解析到指南也没关系，用户仍可阅读 SKILL.md。</div>
          )}
        </div>
        {!preview && (
          <p id="submit-requirement" className="submit-requirement" role="status" aria-live="polite">
            先上传或粘贴 SKILL.md，并完成解析；解析成功后才能提交。
          </p>
        )}
        <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }} disabled={loading || !preview} aria-describedby={!preview ? 'submit-requirement' : undefined}>
          {loading ? '提交中…' : '确认并提交技能'}
        </button>
      </form>
    </div>
  );
}
