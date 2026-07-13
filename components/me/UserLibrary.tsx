'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { SafeUser, Skill, UserReview } from '@/lib/types';
import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';
import { SkillMetadataEditor } from './SkillMetadataEditor';

type Tab = 'uploads' | 'favorites' | 'reviews';

export function UserLibrary({
  user,
  uploads,
  favorites,
  reviews,
}: {
  user: SafeUser;
  uploads: Skill[];
  favorites: Skill[];
  reviews: UserReview[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>('uploads');
  const [editingSkill, setEditingSkill] = useState<Skill | null>(null);

  const removeFavorite = async (skill: Skill) => {
    await fetch(`/api/skills/${skill.n}/favorite`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ favorite: false }),
    });
    router.refresh();
  };

  const deleteReview = async (review: UserReview) => {
    if (!window.confirm(`删除对 ${review.skillName} 的评分与评价？`)) return;
    await fetch(`/api/skills/${review.skillName}/my-score`, { method: 'DELETE' });
    router.refresh();
  };

  const deleteSkill = async (skill: Skill) => {
    const confirm = window.prompt(`永久删除 ${skill.n} 及评分、收藏和包文件？请输入技能名确认`);
    if (confirm !== skill.n) return;
    await fetch(`/api/skills/${skill.n}/manage`, {
      method: 'DELETE',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ confirm }),
    });
    router.refresh();
  };

  const replacePackage = async (skill: Skill, files: FileList | null) => {
    if (!files?.length) return;
    const body = new FormData();
    Array.from(files).forEach((file) => {
      body.append('files', file);
      body.append('paths', file.webkitRelativePath || file.name);
    });
    const previewResponse = await fetch('/api/skills/preview', { method: 'POST', body });
    const preview = await previewResponse.json();
    if (!previewResponse.ok) {
      window.alert(preview.error?.message || '解析失败');
      return;
    }
    await fetch(`/api/skills/${skill.n}/manage`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ uploadId: preview.uploadId }),
    });
    router.refresh();
  };

  return (
    <>
      <Nav variant="detail" />
      <main className="me-page">
        <div className="me-head">
          <div>
            <h1>{user.displayName || user.username} 的内容库</h1>
            <p>管理上传、收藏、评价、头像、名称和密码</p>
          </div>
          <Link href="/submit" className="btn btn-primary">+ 提交技能</Link>
        </div>

        <div className="me-stats">
          <span><b>{uploads.length}</b> 我的上传</span>
          <span><b>{favorites.length}</b> 我的收藏</span>
          <span><b>{reviews.length}</b> 我的评价</span>
        </div>

        <div className="settings-grid">
          <ProfileForm user={user} />
          <PasswordForm />
        </div>

        <div className="me-tabs">
          <button className={tab === 'uploads' ? 'active' : ''} onClick={() => setTab('uploads')}>我的上传</button>
          <button className={tab === 'favorites' ? 'active' : ''} onClick={() => setTab('favorites')}>我的收藏</button>
          <button className={tab === 'reviews' ? 'active' : ''} onClick={() => setTab('reviews')}>我的评价</button>
        </div>

        {tab === 'uploads' && (
          <section className="me-list">
            {!uploads.length && <Empty text="还没有上传技能" href="/submit" action="提交第一个技能" />}
            {uploads.map((skill) => (
              <Row
                key={skill.n}
                skill={skill}
                actions={(
                  <>
                    <button onClick={() => setEditingSkill(skill)}>编辑</button>
                    <label className="me-file">更新包
                      <input type="file" multiple {...({ webkitdirectory: '', directory: '' } as React.InputHTMLAttributes<HTMLInputElement>)} onChange={(event) => replacePackage(skill, event.target.files)} />
                    </label>
                    <button className="danger" onClick={() => deleteSkill(skill)}>删除</button>
                  </>
                )}
              />
            ))}
          </section>
        )}

        {tab === 'favorites' && (
          <section className="me-list">
            {!favorites.length && <Empty text="还没有收藏技能" href="/" action="逛逛市场" />}
            {favorites.map((skill) => <Row key={skill.n} skill={skill} actions={<button onClick={() => removeFavorite(skill)}>取消收藏</button>} />)}
          </section>
        )}

        {tab === 'reviews' && (
          <section className="me-list">
            {!reviews.length && <Empty text="还没有评分评价" href="/" action="发现技能" />}
            {reviews.map((review) => (
              <div className="me-row" key={review.id}>
                <div>
                  <Link href={`/skill/${review.skillName}`}><b>{review.skillName}</b></Link>
                  <p>★ {review.score.toFixed(1)} · {review.comment || '未填写文字评价'}</p>
                </div>
                <div className="me-actions">
                  <Link href={`/skill/${review.skillName}`}>修改</Link>
                  <button className="danger" onClick={() => deleteReview(review)}>删除</button>
                </div>
              </div>
            ))}
          </section>
        )}
      </main>
      {editingSkill && <SkillMetadataEditor skill={editingSkill} onClose={() => setEditingSkill(null)} onSaved={() => { setEditingSkill(null); router.refresh(); }} />}
      <Footer />
    </>
  );
}

function ProfileForm({ user }: { user: SafeUser }) {
  const router = useRouter();
  const [displayName, setDisplayName] = useState(user.displayName || user.username);
  const [avatarUrl, setAvatarUrl] = useState(user.avatarUrl || '');
  const [message, setMessage] = useState('');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    const response = await fetch('/api/auth/profile', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ displayName, avatarUrl }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      setMessage(data.error?.message || '资料更新失败');
      return;
    }
    setMessage('资料已更新');
    router.refresh();
  };

  return (
    <form id="profile" className="settings-card" onSubmit={submit}>
      <h2>资料设置</h2>
      <label>显示名称<input value={displayName} onChange={(event) => setDisplayName(event.target.value)} /></label>
      <label>头像 URL<input value={avatarUrl} onChange={(event) => setAvatarUrl(event.target.value)} placeholder="https://..." /></label>
      <button className="btn btn-outline" type="submit">保存资料</button>
      {message && <p>{message}</p>}
    </form>
  );
}

function PasswordForm() {
  const [currentPassword, setCurrentPassword] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [message, setMessage] = useState('');

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    const response = await fetch('/api/auth/password', {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ currentPassword, newPassword }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      setMessage(data.error?.message || '密码修改失败');
      return;
    }
    setCurrentPassword('');
    setNewPassword('');
    setMessage('密码已更新');
  };

  return (
    <form id="password" className="settings-card" onSubmit={submit}>
      <h2>修改密码</h2>
      <label>当前密码<input type="password" value={currentPassword} onChange={(event) => setCurrentPassword(event.target.value)} /></label>
      <label>新密码<input type="password" value={newPassword} onChange={(event) => setNewPassword(event.target.value)} /></label>
      <button className="btn btn-outline" type="submit">更新密码</button>
      {message && <p>{message}</p>}
    </form>
  );
}

function Row({ skill, actions }: { skill: Skill; actions: React.ReactNode }) {
  return (
    <div className="me-row">
      <div>
        <Link href={`/skill/${skill.n}`}><b>{skill.icon} {skill.n}</b></Link>
        <p>{skill.desc}</p>
      </div>
      <div className="me-actions">{actions}</div>
    </div>
  );
}

function Empty({ text, href, action }: { text: string; href: string; action: string }) {
  return <div className="empty-state"><h3>{text}</h3><Link className="btn btn-outline" href={href}>{action}</Link></div>;
}
