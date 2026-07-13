import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Variant = 'primary' | 'teal' | 'ghost' | 'outline';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export function Button({ variant = 'primary', className = '', ...props }: ButtonProps) {
  return <button className={`btn btn-${variant} ${className}`} {...props} />;
}

export function Tag({
  children,
  hot,
  onClick,
  className = '',
}: {
  children: ReactNode;
  hot?: boolean;
  onClick?: () => void;
  className?: string;
}) {
  return (
    <span className={`tag ${hot ? 'hot' : ''} ${className}`} onClick={onClick}>
      {children}
    </span>
  );
}

export function Pill({
  children,
  bg,
  color,
  className = '',
}: {
  children: ReactNode;
  bg?: string;
  color?: string;
  className?: string;
}) {
  const style = bg || color ? { background: bg, color } : undefined;
  return (
    <span className={`pill ${className}`} style={style}>
      {children}
    </span>
  );
}

export function Medal({ grade, emoji }: { grade: 'g1' | 'g2' | 'g3'; emoji: string }) {
  return <div className={`medal ${grade}`}>{emoji}</div>;
}

export function Stars({ score, className = '' }: { score: number; className?: string }) {
  const f = Math.round(score);
  const stars = '★★★★★'.slice(0, f) + '☆☆☆☆☆'.slice(0, 5 - f);
  return <span className={`stars ${className}`}>{stars}</span>;
}
