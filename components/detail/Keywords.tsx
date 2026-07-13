export function Keywords({ keywords }: { keywords: string[] }) {
  return (
    <div className="kw-list">
      {keywords.map((k) => (
        <span key={k} className="kw">
          {k}
        </span>
      ))}
    </div>
  );
}
