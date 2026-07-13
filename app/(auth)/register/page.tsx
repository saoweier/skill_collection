'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';

export default function RegisterPage() {
  const router = useRouter();
  const [email, setEmail] = useState('');
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('两次输入的密码不一致');
      return;
    }
    setLoading(true);
    const res = await fetch('/api/auth/register', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, username, password }),
    });
    setLoading(false);
    if (res.ok) {
      const next = new URLSearchParams(window.location.search).get('next') || '/';
      router.push(next);
      router.refresh();
      return;
    }
    const data = await res.json().catch(() => ({}));
    setError(data?.error?.message || '注册失败');
  };

  return (
    <div className="auth-wrap">
      <div className="auth-card">
        <Link href="/" className="back-home">← 返回广场</Link>
        <h1>创建账号</h1>
        <div className="sub">注册后即可提交你的 skill 到市集</div>
        {error && <div className="form-alert">{error}</div>}
        <form onSubmit={submit}>
          <div className="field">
            <label>邮箱</label>
            <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@example.com" required />
          </div>
          <div className="field">
            <label>用户名</label>
            <input value={username} onChange={(e) => setUsername(e.target.value)} placeholder="至少 2 个字符" required />
          </div>
          <div className="form-row">
            <div className="field">
              <label>密码</label>
              <input type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="至少 8 位" required />
            </div>
            <div className="field">
              <label>确认密码</label>
              <input type="password" value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="再输一次" required />
            </div>
          </div>
          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', marginTop: 6 }} disabled={loading}>
            {loading ? '创建中…' : '注册并登录'}
          </button>
        </form>
        <div className="form-foot">
          已有账号？<Link href="/login">登录</Link>
        </div>
      </div>
    </div>
  );
}
