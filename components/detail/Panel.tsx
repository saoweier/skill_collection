import type { ReactNode } from 'react';

export function Panel({
  icon,
  title,
  children,
}: {
  icon: string;
  title: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="panel">
      <h2>
        <span className="ico">{icon}</span> {title}
      </h2>
      {children}
    </div>
  );
}
