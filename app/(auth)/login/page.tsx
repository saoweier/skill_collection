'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function LoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const res = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, password }),
    });
    setLoading(false);
    if (res.ok) {
      const next = new URLSearchParams(window.location.search).get('next') || '/';
      router.push(next);
      router.refresh();
      return;
    }
    const data = await res.json().catch(() => ({}));
    setError(data?.error?.message || '登录失败');
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <Link href="/" className="back-home">← 返回广场</Link>
        <h1>登录 skillreview</h1>
        <div className="sub">登录后即可提交技能、打分与下载</div>
        {error && <div className="form-alert">{error}</div>}
        <form onSubmit={submit}>
          <div className="field">
            <label>邮箱</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
          </div>
          <div className="field">
            <label>密码</label>
            <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="至少 8 位" required />
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 6 }} disabled={loading}>
            {loading ? '登录中…' : '登录'}
          </button>
        </form>
        <div className="form-foot">
          还没有账号？<Link href="/register">注册</Link>
        </div>
      </div>
    </div>
  );
}
