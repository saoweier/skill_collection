'use client';

import { useEffect, useState } from 'react';
import type { Category, Skill } from '@/lib/types';
import { CATEGORY_REGISTRY, categoryFor, hexToRgba } from '@/lib/data/format';

type FormState = {
  cat: Category;
  icon: string;
  desc: string;
  trigger: string;
  tags: string;
  usageGuide: string;
};

function initialState(skill: Skill): FormState {
  return {
    cat: skill.cat,
    icon: skill.icon,
    desc: skill.desc,
    trigger: skill.trigger,
    tags: skill.tags.join(', '),
    usageGuide: skill.usageGuide?.content ?? '',
  };
}

export function SkillMetadataEditor({ skill, onClose, onSaved }: { skill: Skill; onClose: () => void; onSaved: () => void }) {
  const [form, setForm] = useState<FormState>(() => initialState(skill));
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);
  const category = categoryFor(form.cat);

  useEffect(() => {
    const closeOnEscape = (event: KeyboardEvent) => event.key === 'Escape' && onClose();
    window.addEventListener('keydown', closeOnEscape);
    return () => window.removeEventListener('keydown', closeOnEscape);
  }, [onClose]);

  const chooseCategory = (cat: Category) => {
    const next = categoryFor(cat);
    setForm((current) => ({
      ...current,
      cat,
      icon: next.iconOptions.includes(current.icon) ? next.defaultIcon : current.icon,
    }));
  };

  const save = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!form.desc.trim() || !form.trigger.trim() || !form.icon.trim()) {
      setError('请完整填写图标、简介和触发词。');
      return;
    }
    setSaving(true);
    setError('');
    const response = await fetch(`/api/skills/${encodeURIComponent(skill.n)}/manage`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        ...form,
        desc: form.desc.trim(),
        trigger: form.trigger.trim(),
        icon: form.icon.trim(),
        tags: form.tags.split(/[,，]/).map((tag) => tag.trim()).filter(Boolean),
      }),
    });
    const payload = await response.json().catch(() => ({}));
    setSaving(false);
    if (!response.ok) {
      setError(payload.error?.message || '保存失败，请稍后重试。');
      return;
    }
    onSaved();
  };

  return (
    <div className="skill-editor-backdrop" role="presentation" onMouseDown={(event) => event.currentTarget === event.target && onClose()}>
      <section className="skill-editor" role="dialog" aria-modal="true" aria-labelledby="skill-editor-title">
        <header className="skill-editor-head">
          <div>
            <span className="skill-editor-kicker">编辑 skill</span>
            <h2 id="skill-editor-title">{skill.n}</h2>
            <p>先确认它解决什么问题，再调整它在市场中的表达。</p>
          </div>
          <button type="button" className="skill-editor-close" onClick={onClose} aria-label="关闭编辑器">×</button>
        </header>

        <form onSubmit={save} className="skill-editor-body">
          <div className="skill-editor-main">
            <section className="editor-section">
              <div className="editor-section-title"><span>01</span><div><b>定位与识别</b><small>分类决定筛选、配色与默认图标。</small></div></div>
              <div className="category-choice" role="group" aria-label="Skill 分类">
                {CATEGORY_REGISTRY.map((item) => (
                  <button type="button" key={item.name} onClick={() => chooseCategory(item.name)} className={form.cat === item.name ? 'active' : ''} style={form.cat === item.name ? { borderColor: item.color, background: hexToRgba(item.color, 0.1), color: item.color } : undefined}>
                    <span>{item.defaultIcon}</span>{item.name}
                  </button>
                ))}
              </div>
              <div className="editor-icon-row">
                <label className="field"><span>推荐图标</span><div className="icon-choice">{category.iconOptions.map((icon) => <button type="button" key={icon} onClick={() => setForm((current) => ({ ...current, icon }))} className={form.icon === icon ? 'active' : ''}>{icon}</button>)}</div></label>
                <label className="field editor-custom-icon"><span>自定义 emoji</span><input value={form.icon} maxLength={16} onChange={(event) => setForm((current) => ({ ...current, icon: event.target.value }))} /></label>
              </div>
            </section>

            <section className="editor-section">
              <div className="editor-section-title"><span>02</span><div><b>能力说明</b><small>让同事快速判断这个 skill 是否适合当前任务。</small></div></div>
              <label className="field"><span>一句话简介</span><textarea value={form.desc} onChange={(event) => setForm((current) => ({ ...current, desc: event.target.value }))} required /></label>
              <label className="field"><span>何时触发</span><input value={form.trigger} onChange={(event) => setForm((current) => ({ ...current, trigger: event.target.value }))} required /></label>
              <label className="field"><span>标签</span><input value={form.tags} onChange={(event) => setForm((current) => ({ ...current, tags: event.target.value }))} placeholder="用逗号分隔，例如 testing, workflow" /></label>
            </section>

            <section className="editor-section">
              <div className="editor-section-title"><span>03</span><div><b>如何使用</b><small>把同事真正需要的前置条件、步骤或验证方式写在这里。</small></div></div>
              <label className="field"><span>使用 / 部署指南</span><textarea className="editor-guide" value={form.usageGuide} onChange={(event) => setForm((current) => ({ ...current, usageGuide: event.target.value }))} placeholder="例如：先运行 init，配置依赖后执行…" /></label>
            </section>
          </div>

          <aside className="skill-editor-preview" aria-label="公开展示预览">
            <span className="skill-editor-kicker">市场预览</span>
            <div className="preview-skill-card">
              <div className="preview-icon" style={{ background: category.iconBackground }}>{form.icon || category.defaultIcon}</div>
              <span className="preview-category" style={{ background: hexToRgba(category.color, 0.14), color: category.color }}>{form.cat}</span>
              <h3>{skill.n}</h3>
              <p>{form.desc || '用一句话说明这个 skill 能帮助同事完成什么。'}</p>
              <div className="preview-trigger"><b>触发</b>{form.trigger || '在需要时触发'}</div>
              <div className="preview-tags">{form.tags.split(/[,，]/).filter(Boolean).slice(0, 4).map((tag) => <span key={tag}>#{tag.trim().replace(/^#/, '')}</span>)}</div>
            </div>
            <div className="preview-usage"><b>使用时，你的同事会看到</b><p>{form.usageGuide || '补充前置条件、关键步骤和验证方式，让 skill 更容易被正确使用。'}</p></div>
          </aside>

          <footer className="skill-editor-actions">
            {error && <p role="alert">{error}</p>}
            <div><button type="button" className="btn btn-outline" onClick={onClose} disabled={saving}>取消</button><button type="submit" className="btn btn-primary" disabled={saving}>{saving ? '保存中…' : '保存修改'}</button></div>
          </footer>
        </form>
      </section>
    </div>
  );
}
