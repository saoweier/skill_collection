import type { Scores } from '@/lib/types';

const DIMS: { label: string; key: keyof Scores }[] = [
  { label: '触发准确性', key: 't' },
  { label: '内容质量', key: 'c' },
  { label: '实用性', key: 'u' },
  { label: '可复现性', key: 'r' },
  { label: '结构规范度', key: 'st' },
];

export function Radar({ s }: { s: Scores }) {
  const cx = 110;
  const cy = 100;
  const R = 70;
  const n = DIMS.length;
  const pt = (i: number, r: number): [number, number] => {
    const ang = -Math.PI / 2 + (i * 2 * Math.PI) / n;
    return [cx + r * Math.cos(ang), cy + r * Math.sin(ang)];
  };

  const elements: React.ReactNode[] = [];

  for (let layer = 1; layer <= 5; layer++) {
    const r = (R * layer) / 5;
    const pts = DIMS.map((_, i) => pt(i, r).join(',')).join(' ');
    elements.push(
      <polygon key={`grid-${layer}`} points={pts} fill="none" stroke="var(--border)" strokeWidth={1} />
    );
  }

  DIMS.forEach((d, i) => {
    const [x, y] = pt(i, R);
    elements.push(
      <line key={`axis-${d.key}`} x1={cx} y1={cy} x2={x} y2={y} stroke="var(--border)" strokeWidth={1} />
    );
    const [lx, ly] = pt(i, R + 16);
    elements.push(
      <text
        key={`label-${d.key}`}
        x={lx}
        y={ly + 3}
        textAnchor="middle"
        fontSize={9.5}
        fill="var(--text-muted)"
        fontFamily="Inter"
      >
        {d.label}
      </text>
    );
    elements.push(
      <text
        key={`val-${d.key}`}
        x={lx}
        y={ly + 13}
        textAnchor="middle"
        fontSize={9}
        fill="var(--orange)"
        fontFamily="var(--font-jbmono), monospace"
        fontWeight={700}
      >
        {s[d.key]}
      </text>
    );
  });

  const dataPts = DIMS.map((d, i) => pt(i, (R * s[d.key]) / 5).join(',')).join(' ');
  elements.push(
    <polygon
      key="data"
      points={dataPts}
      fill="rgba(255,107,53,.22)"
      stroke="var(--orange)"
      strokeWidth={2}
    />
  );
  DIMS.forEach((d, i) => {
    const [x, y] = pt(i, (R * s[d.key]) / 5);
    elements.push(<circle key={`pt-${d.key}`} cx={x} cy={y} r={3} fill="var(--orange)" />);
  });

  return (
    <svg width="220" height="200" style={{ margin: '8px 0 4px' }}>
      {elements}
    </svg>
  );
}
