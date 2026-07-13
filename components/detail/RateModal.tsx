'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import type { ScoreSubmission, Skill } from '@/lib/types';

const RATE_DIMS: [string, string, 't' | 'c' | 'u' | 'r' | 'st'][] = [
  ['触发准确性', '该触发时触发、不该触发时安静。命中精准不误触', 't'],
  ['内容质量', '步骤是否可执行、有没有反例、表述清不清楚', 'c'],
  ['实用性', '真的解决问题吗？放到自己工作流里是否常用', 'u'],
  ['可复现性', '别人拿到能直接跑吗？依赖说明、资源打包全不全', 'r'],
  ['结构规范度', '是否符合 skill 编写规范（progressive disclosure、bundled resources）', 'st'],
];

export function RateModal({
  skill,
  open,
  onClose,
  existing,
}: {
  skill: Skill;
  open: boolean;
  onClose: () => void;
  existing: ScoreSubmission | null;
}) {
  const router = useRouter();
  const [vals, setVals] = useState<number[]>(existing ? [existing.s.t, existing.s.c, existing.s.u, existing.s.r, existing.s.st] : [0, 0, 0, 0, 0]);
  const [hover, setHover] = useState<number[]>([0, 0, 0, 0, 0]);
  const [note, setNote] = useState(existing?.comment ?? '');
  const [alert, setAlert] = useState('');
  const [loading, setLoading] = useState(false);

  if (!open) return null;

  const submit = async () => {
    if (vals.some((v) => v < 1)) {
      setAlert('请为每个维度都打分（1-5 星）');
      return;
    }
    setAlert('');
    setLoading(true);
    const res = await fetch(`/api/skills/${skill.n}/score`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        s: {
          t: vals[0],
          c: vals[1],
          u: vals[2],
          r: vals[3],
          st: vals[4],
        },
        comment: note.trim() || undefined,
      }),
    });
    setLoading(false);

    if (res.status === 401) {
      onClose();
      router.push(`/login?next=/skill/${skill.n}`);
      return;
    }
    if (!res.ok) {
      const data = await res.json().catch(() => ({}));
      setAlert(data?.error?.message || '提交失败，请稍后再试');
      return;
    }

    setVals([0, 0, 0, 0, 0]);
    setNote('');
    onClose();
    router.refresh();
  };

  return (
    <div
      className="modal-mask show"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal">
        <div className="modal-head">
          <div>
            <h2>
              ✎ {existing ? '更新我的评分' : `给 ${skill.n} 评分`}
            </h2>
            <div className="sub">五个维度各打 1-5 星，引导提示帮你判断怎么打</div>
          </div>
          <button type="button" className="modal-close" onClick={onClose}>
            ×
          </button>
        </div>
        <div className="modal-body">
          {RATE_DIMS.map((d, i) => {
            const shown = hover[i] || vals[i];
            return (
              <div className="rate-dim" key={d[0]}>
                <div className="rate-dim-head">
                  <span className="rate-dim-label">{d[0]}</span>
                  <b className="mono" style={{ color: 'var(--gold)' }}>
                    {vals[i]}
                  </b>
                </div>
                <div className="rate-dim-hint">{d[1]}</div>
                <div
                  className="stars-input"
                  onMouseLeave={() =>
                    setHover((h) => {
                      const next = [...h];
                      next[i] = 0;
                      return next;
                    })
                  }
                >
                  {[1, 2, 3, 4, 5].map((star) => (
                    <span
                      key={star}
                      className={star <= shown ? 'on' : ''}
                      onMouseEnter={() =>
                        setHover((h) => {
                          const next = [...h];
                          next[i] = star;
                          return next;
                        })
                      }
                      onClick={() =>
                        setVals((v) => {
                          const next = [...v];
                          next[i] = star;
                          return next;
                        })
                      }
                    >
                      ★
                    </span>
                  ))}
                </div>
              </div>
            );
          })}
          <div style={{ marginTop: 8 }}>
            <div className="rate-dim-label" style={{ marginBottom: 6 }}>
              使用评价（选填，将公开展示）
            </div>
            <textarea
              className="rate-textarea"
              placeholder="这段评价会和你的五维评分一起展示，写下真实使用感受、建议或踩过的坑…"
              value={note}
              onChange={(e) => setNote(e.target.value)}
            />
          </div>
          {alert && <div className="form-error" style={{ marginTop: 10 }}>{alert}</div>}
        </div>
        <div className="modal-foot">
          <button type="button" className="btn btn-outline" onClick={onClose}>
            取消
          </button>
          <button type="button" className="btn btn-primary" onClick={submit} disabled={loading}>
            {loading ? '提交中…' : '提交评分'}
          </button>
        </div>
      </div>
    </div>
  );
}
