import type { Version } from '@/lib/types';

export function VersionTimeline({ versions }: { versions: Version[] }) {
  return (
    <div className="timeline">
      {versions.map((v) => (
        <div key={v.ver} className={`tl-item ${v.current ? 'current' : ''}`}>
          <div className="tl-ver">
            {v.ver}
            {v.current && <span className="cur">当前</span>}
          </div>
          <div className="tl-date">
            {v.date} · by {v.author}
          </div>
          <div className="tl-change">{v.change}</div>
        </div>
      ))}
    </div>
  );
}
