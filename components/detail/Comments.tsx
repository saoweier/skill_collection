import type { RatingReview } from '@/lib/types';

const DIMS: [keyof RatingReview['s'], string][] = [
  ['t', '触发'],
  ['c', '内容'],
  ['u', '实用'],
  ['r', '复现'],
  ['st', '结构'],
];

export function Comments({ reviews }: { reviews: RatingReview[] }) {
  if (reviews.length === 0) {
    return <div style={{ color: 'var(--text-muted)', fontSize: 13.5 }}>暂无文字评价，评分后可以分享真实使用感受。</div>;
  }
  return (
    <>
      {reviews.map((review) => (
        <div key={review.id} className="cmt">
          <img src={`https://i.pravatar.cc/64?img=${review.avatar}`} alt="" />
          <div className="cmt-body">
            <div className="cmt-head">
              <span className="cmt-name">{review.username}</span>
              <span className="cmt-mini-radar">⭐{review.score.toFixed(1)}</span>
              <span className="cmt-date">{new Date(review.createdAt).toLocaleDateString('zh-CN')}</span>
            </div>
            <div className="review-dims">
              {DIMS.map(([key, label]) => <span key={key}>{label} {review.s[key]}</span>)}
            </div>
            <div className="cmt-text">{review.comment}</div>
          </div>
        </div>
      ))}
    </>
  );
}
