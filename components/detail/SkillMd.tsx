import type { ReactNode } from 'react';

function renderInline(text: string, keyBase: string): ReactNode[] {
  const nodes: ReactNode[] = [];
  const regex = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let k = 0;
  while ((m = regex.exec(text)) !== null) {
    if (m.index > last) nodes.push(text.slice(last, m.index));
    const tok = m[0];
    if (tok.startsWith('**')) {
      nodes.push(<strong key={`${keyBase}-${k}`}>{tok.slice(2, -2)}</strong>);
    } else {
      nodes.push(<code key={`${keyBase}-${k}`}>{tok.slice(1, -1)}</code>);
    }
    last = m.index + tok.length;
    k++;
  }
  if (last < text.length) nodes.push(text.slice(last));
  return nodes;
}

export function SkillMd({ md }: { md: string }) {
  const lines = md.split('\n');
  const blocks: ReactNode[] = [];
  let i = 0;
  let key = 0;

  while (i < lines.length) {
    const line = lines[i];
    if (line.startsWith('### ')) {
      blocks.push(<h3 key={key++}>{renderInline(line.slice(4), `h${key}`)}</h3>);
      i++;
    } else if (line.startsWith('- ')) {
      const items: ReactNode[] = [];
      while (i < lines.length && lines[i].startsWith('- ')) {
        items.push(<li key={items.length}>{renderInline(lines[i].slice(2), `li${i}`)}</li>);
        i++;
      }
      blocks.push(<ul key={key++}>{items}</ul>);
    } else if (line.startsWith('> ')) {
      blocks.push(
        <blockquote key={key++}>{renderInline(line.slice(2), `bq${key}`)}</blockquote>
      );
      i++;
    } else if (line.trim() === '') {
      i++;
    } else {
      const para: string[] = [];
      while (
        i < lines.length &&
        lines[i].trim() !== '' &&
        !lines[i].startsWith('### ') &&
        !lines[i].startsWith('- ') &&
        !lines[i].startsWith('> ')
      ) {
        para.push(lines[i]);
        i++;
      }
      blocks.push(<p key={key++}>{renderInline(para.join(' '), `p${key}`)}</p>);
    }
  }

  return <div className="md">{blocks}</div>;
}
