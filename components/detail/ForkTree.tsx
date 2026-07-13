import Link from 'next/link';
import type { Skill } from '@/lib/types';

interface TreeNode {
  skill: Skill;
  isCurrent: boolean;
  isRoot: boolean;
  depth: number;
}

export function ForkTree({ skill, allSkills }: { skill: Skill; allSkills: Skill[] }) {
  const byName = (name: string) => allSkills.find((s) => s.n === name);

  const chain: Skill[] = [];
  let cur: Skill | undefined = skill;
  const seen = new Set<string>();
  while (cur && !seen.has(cur.n)) {
    chain.unshift(cur);
    seen.add(cur.n);
    cur = cur.from ? byName(cur.from) : undefined;
  }

  const children = allSkills.filter((s) => s.from === skill.n);

  const nodes: TreeNode[] = chain.map((s, idx) => ({
    skill: s,
    isCurrent: s.n === skill.n,
    isRoot: idx === 0,
    depth: idx,
  }));
  children.forEach((c) =>
    nodes.push({ skill: c, isCurrent: false, isRoot: false, depth: chain.length })
  );

  if (nodes.length <= 1 && children.length === 0 && !skill.fork) {
    return <div className="tree"><div className="node">✨ {skill.icon} {skill.n} <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>（原创）</span></div></div>;
  }

  return (
    <div className="tree">
      {nodes.map((node) => (
        <div
          key={`${node.skill.n}-${node.depth}`}
          className={`node ${node.isCurrent ? 'me' : ''}`}
          style={{ paddingLeft: node.depth * 18 }}
        >
          {node.isRoot ? (
            <span>✨ </span>
          ) : (
            <span style={{ color: 'var(--text-muted)' }}>└─ ⑂ </span>
          )}
          {node.isCurrent ? (
            <span>
              {node.skill.icon} {node.skill.n}{' '}
              <span style={{ color: 'var(--text-muted)', fontSize: 11, fontWeight: 400 }}>
                （当前 · 你）
              </span>
            </span>
          ) : (
            <>
              <Link href={`/skill/${node.skill.n}`}>
                {node.skill.icon} {node.skill.n}
              </Link>{' '}
              <span style={{ color: 'var(--text-muted)', fontSize: 11 }}>
                （{node.isRoot ? `原创 · ${node.skill.author}` : node.skill.author}）
              </span>
            </>
          )}
        </div>
      ))}
    </div>
  );
}
