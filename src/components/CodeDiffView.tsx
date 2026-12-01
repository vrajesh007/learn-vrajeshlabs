import type { ReactNode } from 'react';

const KEYWORDS = new Set([
  'const',
  'let',
  'var',
  'async',
  'await',
  'return',
  'if',
  'else',
  'function',
  'export',
  'import',
  'from',
  'SELECT',
  'FROM',
  'WHERE',
  'JOIN',
  'AND',
  'OR',
  'INSERT',
  'INTO',
  'UNIQUE',
  'ALTER',
  'TABLE',
  'DROP',
  'COLUMN',
]);

function highlightLine(code: string): ReactNode[] {
  const trimmed = code.trim();
  if (trimmed.startsWith('//') || trimmed.startsWith('--') || trimmed.startsWith('#')) {
    return [<span key="cmt" className="tok-cmt">{code}</span>];
  }

  const regex = /("[^"]*"|'[^']*'|`[^`]*`|\b[A-Za-z_][A-Za-z0-9_]*\b|\b\d+\b)/g;
  const nodes: ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let idx = 0;

  while ((match = regex.exec(code)) !== null) {
    if (match.index > lastIndex) {
      nodes.push(code.slice(lastIndex, match.index));
    }
    const token = match[0];
    if (token.startsWith('"') || token.startsWith("'") || token.startsWith('`')) {
      nodes.push(<span key={idx++} className="tok-str">{token}</span>);
    } else if (/^\d+$/.test(token)) {
      nodes.push(<span key={idx++} className="tok-num">{token}</span>);
    } else if (KEYWORDS.has(token)) {
      nodes.push(<span key={idx++} className="tok-kw">{token}</span>);
    } else {
      nodes.push(token);
    }
    lastIndex = match.index + token.length;
  }

  if (lastIndex < code.length) {
    nodes.push(code.slice(lastIndex));
  }
  return nodes;
}

export interface CodeLineItem {
  lineNumber: number;
  code: string;
  state?: 'normal' | 'bug' | 'fixed';
  onClick?: () => void;
}

interface CodeDiffViewProps {
  title: string;
  badge?: string;
  lines: CodeLineItem[];
}

export function CodeDiffView({ title, badge, lines }: CodeDiffViewProps) {
  return (
    <div className="code-panel">
      <div className="code-panel__bar">
        <span>{title}</span>
        {badge && <span>{badge}</span>}
      </div>
      <div className="code-lines">
        {lines.map((line) => {
          const stateClass =
            line.state === 'bug'
              ? 'code-line--bug'
              : line.state === 'fixed'
                ? 'code-line--fixed'
                : '';

          if (line.onClick) {
            return (
              <button
                key={line.lineNumber}
                type="button"
                className={`code-line code-line--clickable ${stateClass}`}
                onClick={line.onClick}
              >
                <span className="code-line__num">{line.lineNumber}</span>
                <span>{highlightLine(line.code)}</span>
              </button>
            );
          }

          return (
            <div key={line.lineNumber} className={`code-line ${stateClass}`}>
              <span className="code-line__num">{line.lineNumber}</span>
              <span>{highlightLine(line.code)}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
