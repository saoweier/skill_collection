'use client';

import { useMemo, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import type { ExternalSkillCandidate, IngestionRunSummary, IngestionSchedulerStatus } from '@/lib/types';
import { Nav } from '@/components/layout/Nav';
import { Footer } from '@/components/layout/Footer';

function formatInterval(ms: number): string {
  const hours = Math.round(ms / (60 * 60 * 1000));
  if (hours >= 24 && hours % 24 === 0) return `${hours / 24} 天`;
  if (hours >= 1) return `${hours} 小时`;
  return `${Math.round(ms / 60000)} 分钟`;
}

export function IngestionConsole({
  initialCandidates,
  initialRuns,
  schedulerStatus,
  isAdmin,
}: {
  initialCandidates: ExternalSkillCandidate[];
  initialRuns: IngestionRunSummary[];
  schedulerStatus?: IngestionSchedulerStatus;
  isAdmin?: boolean;
}) {
  const router = useRouter();
  const [sources, setSources] = useState('');
  const [running, setRunning] = useState(false);
  const [message, setMessage] = useState('');
  const latest = initialRuns[0];
  const stats = useMemo(() => {
    return initialCandidates.reduce(
      (acc, item) => {
        acc[item.status] = (acc[item.status] ?? 0) + 1;
        return acc;
      },
      {} as Record<string, number>,
    );
  }, [initialCandidates]);

  const run = async () => {
    setRunning(true);
    setMessage('');
    const sourceList = sources
      .split(/\n/)
      .map((item) => item.trim())
      .filter(Boolean);
    const response = await fetch('/api/ingestion/run', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sources: sourceList.length ? sourceList : undefined }),
    });
    const data = await response.json().catch(() => ({}));
    setRunning(false);
    if (!response.ok) {
      setMessage(data.error?.message || '采集失败');
      return;
    }
    setMessage(`采集完成：发现 ${data.run.discovered}，解析 ${data.run.parsed}，候选 ${data.run.candidates}，重复 ${data.run.duplicates}，失败 ${data.run.failed}`);
    router.refresh();
  };

  const review = async (candidate: ExternalSkillCandidate, action: 'approve' | 'reject') => {
    const reason = action === 'reject' ? window.prompt('拒绝原因（可选）') ?? '' : 'manual review';
    const response = await fetch(`/api/ingestion/candidates/${candidate.id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action, reason }),
    });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) {
      window.alert(data.error?.message || '审核失败');
      return;
    }
    router.refresh();
  };

  return (
    <>
      <Nav variant="detail" />
      <main className="ingestion-page">
        <div className="ingestion-hero">
          <Link href="/" className="back-home">← 返回广场</Link>
          <h1>热门 Skill 采集中心</h1>
          <p>
            系统自动定时从内置优质 skill 来源发现并抓取候选，先进入候选池，审核通过后才会发布到市场。
            {!isAdmin && ' 此页为只读视图，采集与审核由管理员操作。'}
          </p>
        </div>

        {schedulerStatus && (
          <section className="ingestion-panel compact">
            <h2>调度状态</h2>
            <p>
              自动采集：
              <b>{schedulerStatus.enabled ? `每 ${formatInterval(schedulerStatus.intervalMs)}` : '未启用'}</b>
              {schedulerStatus.running && <span> · 采集中…</span>}
              {schedulerStatus.lastRunAt && (
                <> · 上次运行 {new Date(schedulerStatus.lastRunAt).toLocaleString()}</>
              )}
              {schedulerStatus.nextRunAt && (
                <> · 下次运行 {new Date(schedulerStatus.nextRunAt).toLocaleString()}</>
              )}
            </p>
          </section>
        )}

        {isAdmin && (
          <section className="ingestion-panel">
            <div>
              <h2>手动运行一次采集</h2>
              <p>每行一个来源，留空则按内置种子源 / 环境变量 <code>SKILL_INGESTION_SOURCES</code> 自动发现。</p>
            </div>
            <textarea
              value={sources}
              onChange={(event) => setSources(event.target.value)}
              placeholder={'https://github.com/owner/repo\nhttps://raw.githubusercontent.com/owner/repo/main/SKILL.md\n（留空使用内置种子源）'}
            />
            <button type="button" className="btn btn-primary" onClick={run} disabled={running}>
              {running ? '采集中…' : '开始采集'}
            </button>
            {message && <div className="ingestion-message">{message}</div>}
          </section>
        )}

        <div className="ingestion-stats">
          <span><b>{stats.candidate ?? 0}</b> 待审核</span>
          <span><b>{stats.approved ?? 0}</b> 已通过</span>
          <span><b>{stats.duplicate ?? 0}</b> 重复</span>
          <span><b>{stats.failed ?? 0}</b> 失败</span>
        </div>

        {latest && (
          <section className="ingestion-panel compact">
            <h2>最近一次运行</h2>
            <p>
              {new Date(latest.finishedAt).toLocaleString()}
              {latest.trigger && <> · {latest.trigger === 'auto' ? '自动' : '手动'}</>}
              · 发现 {latest.discovered} · 解析 {latest.parsed} · 候选 {latest.candidates} · 重复 {latest.duplicates} · 失败 {latest.failed}
            </p>
          </section>
        )}

        <section className="ingestion-list">
          <h2>候选池</h2>
          {!initialCandidates.length && <div className="empty-state"><h3>还没有候选 skill</h3><p>系统会自动采集，候选会出现在这里。</p></div>}
          {initialCandidates.map((candidate) => (
            <article className="candidate-card" key={candidate.id}>
              <div className="candidate-main">
                <div className={`candidate-status ${candidate.status}`}>{candidate.status}</div>
                <h3>
                  {candidate.name || '未解析出名称'}
                  {candidate.sourceRating ? <span className="candidate-rating">{'★'.repeat(candidate.sourceRating)}</span> : null}
                </h3>
                <p>{candidate.description || candidate.failureReason || '暂无描述'}</p>
                <code>{candidate.sourceUrl}</code>
                {candidate.sourceCategory && <small className="candidate-cat">分类：{candidate.sourceCategory}</small>}
                {candidate.duplicateOf && <small>重复项：{candidate.duplicateOf}</small>}
                {candidate.guideCandidates?.length ? <small>指南候选：{candidate.guideCandidates.length}</small> : null}
              </div>
              <div className="candidate-actions">
                {candidate.status === 'approved' && candidate.name && <Link className="btn btn-outline" href={`/skill/${candidate.name}`}>查看</Link>}
                {isAdmin && candidate.status === 'candidate' && (
                  <>
                    <button type="button" onClick={() => review(candidate, 'approve')}>通过入库</button>
                    <button type="button" className="danger" onClick={() => review(candidate, 'reject')}>拒绝</button>
                  </>
                )}
              </div>
            </article>
          ))}
        </section>
      </main>
      <Footer />
    </>
  );
}
