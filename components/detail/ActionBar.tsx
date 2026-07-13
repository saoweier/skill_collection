'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export function ActionBar({
  onRate, onEdit, skillName, favorite: initialFavorite, loggedIn, isOwner,
}: {
  onRate: () => void; onEdit: () => void; skillName: string; favorite: boolean; loggedIn: boolean; isOwner: boolean;
}) {
  const router = useRouter();
  const [favorite, setFavorite] = useState(initialFavorite);
  const toggleFavorite = async () => {
    if (!loggedIn) {
      router.push(`/login?next=/skill/${skillName}`);
      return;
    }
    const next = !favorite;
    const response = await fetch(`/api/skills/${skillName}/favorite`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ favorite: next }),
    });
    if (response.ok) setFavorite(next);
  };
  return (
    <div className="actionbar"><div className="actionbar-inner">
      <span className="back" onClick={() => router.push('/')} role="button" tabIndex={0}>← 返回广场</span>
      <div className="actionbar-spacer" />
      {isOwner && <button type="button" className="btn btn-outline" onClick={onEdit}>✎ 编辑 skill</button>}
      <button type="button" className="btn btn-outline" onClick={toggleFavorite}>{favorite ? '★ 已收藏' : '☆ 收藏'}</button>
      <button type="button" className="btn btn-teal">⑂ Fork 改良</button>
      <button type="button" className="btn btn-primary" onClick={onRate}>✎ 我要评分</button>
      <a className="btn btn-outline" href={`/api/skills/${skillName}/download`}>⬇ 安装</a>
    </div></div>
  );
}
