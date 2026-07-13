'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { ThemeToggle } from './ThemeToggle';
import type { SafeUser } from '@/lib/types';

interface NavProps {
  variant?: 'catalog' | 'detail';
  searchValue?: string;
  onSearchChange?: (value: string) => void;
}

function UserChip({
  user,
  loaded,
  onLogout,
}: {
  user: SafeUser | null;
  loaded: boolean;
  onLogout: () => void;
}) {
  const [open, setOpen] = useState(false);
  const menuRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (!open) return;
    const closeOnOutside = (event: PointerEvent) => {
      if (!menuRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false);
    };
    document.addEventListener('pointerdown', closeOnOutside);
    document.addEventListener('keydown', closeOnEscape);
    return () => {
      document.removeEventListener('pointerdown', closeOnOutside);
      document.removeEventListener('keydown', closeOnEscape);
    };
  }, [open]);

  if (!loaded) return null;
  if (!user) {
    return (
      <Link href="/login" className="btn btn-outline" style={{ height: 38, padding: '0 14px' }}>
        登录
      </Link>
    );
  }

  const label = user.displayName || user.username;
  return (
    <div className="user-menu" ref={menuRef}>
      <button
        type="button"
        className="user-menu-trigger"
        onClick={() => setOpen((value) => !value)}
        onMouseEnter={() => setOpen(true)}
      >
        {user.avatarUrl ? <img src={user.avatarUrl} alt="" /> : <span>{label.slice(0, 1).toUpperCase()}</span>}
        <b>{label}</b>
      </button>
      {open && (
        <div className="user-menu-popover">
          <Link href="/me">我的内容库</Link>
          <Link href="/me#profile">资料设置</Link>
          <Link href="/me#password">修改密码</Link>
          <Link href="/ingestion">热门 Skill 采集</Link>
          <Link href="/submit">上传 skill</Link>
          <button type="button" onClick={onLogout}>退出登录</button>
        </div>
      )}
    </div>
  );
}

export function Nav({ variant = 'catalog', searchValue, onSearchChange }: NavProps) {
  const router = useRouter();
  const [user, setUser] = useState<SafeUser | null>(null);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    fetch('/api/auth/me')
      .then((r) => r.json())
      .then((d: { user: SafeUser | null }) => {
        setUser(d.user ?? null);
        setLoaded(true);
      })
      .catch(() => setLoaded(true));
  }, []);

  const logout = async () => {
    await fetch('/api/auth/logout', { method: 'POST' });
    setUser(null);
    router.refresh();
  };

  return (
    <nav className={variant === 'detail' ? 'detail-nav' : 'nav'}>
      <div className="nav-inner">
        <Link href="/" className="logo">
          <div className="logo-mark">S</div>
          skill<span>review</span>
        </Link>

        {variant === 'catalog' ? (
          <>
            <div className="search">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="11" cy="11" r="7" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input
                placeholder="搜索技能 / 触发词 / 作者"
                value={searchValue}
                onChange={(e) => onSearchChange?.(e.target.value)}
              />
              <kbd>⌘K</kbd>
            </div>
            <div className="nav-actions">
              <Link href="/submit" className="btn btn-ghost">
                + 提交技能
              </Link>
              <ThemeToggle />
              <UserChip user={user} loaded={loaded} onLogout={logout} />
            </div>
          </>
        ) : (
          <>
            <div className="nav-spacer" />
            <div className="nav-search">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2">
                <circle cx="11" cy="11" r="7" />
                <path d="m21 21-4.3-4.3" />
              </svg>
              <input placeholder="搜索技能…" />
            </div>
            <ThemeToggle />
            <UserChip user={user} loaded={loaded} onLogout={logout} />
          </>
        )}
      </div>
    </nav>
  );
}
