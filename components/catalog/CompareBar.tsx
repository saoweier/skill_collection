'use client';

import { useCompare } from './CompareContext';

export function CompareBar() {
  const { selected, remove, openModal } = useCompare();

  if (selected.length === 0) return null;

  return (
    <div className="cmp-bar show">
      <div className="cmp-chips">
        {selected.map((n) => (
          <span key={n} className="cmp-chip">
            {n}
            <span
              className="x"
              onClick={() => remove(n)}
              role="button"
              tabIndex={0}
            >
              ×
            </span>
          </span>
        ))}
      </div>
      <span className="cmp-count">已选 {selected.length} / 3</span>
      <button
        type="button"
        className="cmp-go"
        disabled={selected.length < 2}
        onClick={openModal}
      >
        ⚖ 开始比对 →
      </button>
    </div>
  );
}
