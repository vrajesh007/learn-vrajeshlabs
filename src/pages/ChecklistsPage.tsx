import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IdeWorkbench } from '../components/IdeWorkbench';
import { COPYABLE_AGENTS_RULES, PRESHIP_CHECKLIST } from '../data/checklists';
import '../styles/checklists.css';

const storageKey = 'learn_preship_checks';
const categories = [...new Set(PRESHIP_CHECKLIST.map(item => item.category))];
const ruleLines = COPYABLE_AGENTS_RULES.split('\n');

function readChecks(): Record<string, boolean> {
  try {
    const saved = JSON.parse(localStorage.getItem(storageKey) ?? '{}');
    return Object.fromEntries(PRESHIP_CHECKLIST.map(({ id }) => [id, saved?.[id] === true]));
  } catch {
    return {};
  }
}

function CopyButton({ text, label, primary = false }: { text: string; label: string; primary?: boolean }) {
  const [feedback, setFeedback] = useState<{ message: string } | null>(null);
  useEffect(() => {
    if (!feedback) return;
    const timer = window.setTimeout(() => setFeedback(null), 2200);
    return () => window.clearTimeout(timer);
  }, [feedback]);

  async function copy() {
    try {
      await navigator.clipboard.writeText(text);
      setFeedback({ message: 'Copied' });
    } catch {
      setFeedback({ message: 'Copy failed' });
    }
  }

  return <button type="button" className={primary ? 'ide-action' : 'ledger-copy'} onClick={copy}>
    <span aria-live="polite">{feedback?.message ?? label}</span>
  </button>;
}

function downloadRules() {
  const url = URL.createObjectURL(new Blob([COPYABLE_AGENTS_RULES], { type: 'text/markdown;charset=utf-8' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'AGENTS.md';
  link.click();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function RulesPanel() {
  return <aside className="check-rules" id="agent-rules" aria-labelledby="rules-heading">
    <h2 id="rules-heading">Drop-in agent rules</h2>
    <IdeWorkbench tool="AGENTS.md · repo root" command="cat AGENTS.md">
      <div className="rules-source" role="region" aria-label="AGENTS.md source">
        {ruleLines.map((line, index) => <div className="rules-line" key={index}>
          <span aria-hidden="true">{index + 1}</span>
          <code>{line.startsWith('#') || /^\d+\./.test(line)
            ? <strong>{line}</strong>
            : line.startsWith('   - ') ? <><b>{'   - '}</b>{line.slice(5)}</> : line}</code>
        </div>)}
      </div>
      <div className="rules-export">
        <p>Place this file in your project root to give your coding agent the same verification rules.</p>
        <div><CopyButton primary text={COPYABLE_AGENTS_RULES} label="Copy AGENTS.md" />
          <button type="button" className="rules-download" onClick={downloadRules}>Download AGENTS.md</button></div>
      </div>
    </IdeWorkbench>
  </aside>;
}

export function ChecklistsPage() {
  const [checked, setChecked] = useState(readChecks);
  const [filter, setFilter] = useState('All');
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(checked));
    } catch {
      // The ledger still works in memory when browser storage is unavailable.
    }
  }, [checked]);

  const total = PRESHIP_CHECKLIST.length;
  const verified = PRESHIP_CHECKLIST.filter(item => checked[item.id]).length;
  const ready = verified === total;
  const groups = categories.map(category => {
    const items = PRESHIP_CHECKLIST.filter(item => item.category === category);
    return { category, items, count: items.filter(item => checked[item.id]).length };
  });
  const filters = [{ name: 'All', progress: verified + '/' + total },
    ...groups.map(({ category, count, items }) => ({ name: category, progress: count + '/' + items.length }))];

  return <div className="container preship">
    <header className="preship-intro">
      <p className="course-label"><span aria-hidden="true" />Pre-Ship Survival Kit</p>
      <h1>Verify before you ship.</h1>
      <p className="intro-deck">Run each check against your project before you push or deploy. This browser saves your progress.</p>
    </header>

    <section className="release-strip" aria-label="Release readiness">
      <div className="release-count"><strong>{verified} <small>/ {total}</small></strong> checks verified</div>
      <div className="release-meter" role="progressbar" aria-label="Checks verified" aria-valuemin={0} aria-valuemax={total} aria-valuenow={verified}>
        {PRESHIP_CHECKLIST.map(item => <i key={item.id} data-done={!!checked[item.id]} />)}
      </div>
      <span role="status" className="release-state" data-ready={ready}>{ready ? 'Ready to ship' : 'Release blocked'}</span>
      <button type="button" className="release-reset" disabled={!verified} onClick={() => setChecked({})}>Reset</button>
    </section>

    <div className="check-workspace">
      <section className="flight-ledger" aria-labelledby="ledger-heading">
        <header className="ledger-head"><h2 id="ledger-heading">Pre-ship flight checks</h2>
          <a className="rules-jump" href="#agent-rules">Agent rules ↓</a>
        </header>
        <div className="ledger-filters" role="group" aria-label="Filter checks by category">
          {filters.map(({ name, progress }) => <button key={name} type="button" aria-pressed={filter === name} onClick={() => setFilter(name)}>
            {name} <span>{progress}</span>
          </button>)}
        </div>
        <label className="ledger-filter-select">Category
          <select value={filter} onChange={event => setFilter(event.target.value)}>
            {filters.map(({ name, progress }) => <option key={name} value={name}>{name} · {progress}</option>)}
          </select>
        </label>
        {groups.filter(group => filter === 'All' || filter === group.category).map(({ category, items, count }) =>
          <section className="ledger-group" key={category}>
            <header><h3>{category}</h3><span>{count} / {items.length}</span></header>
            <ul>{items.map(item => <li key={item.id} className="ledger-row">
              <label><input type="checkbox" checked={!!checked[item.id]}
                onChange={() => setChecked(prev => ({ ...prev, [item.id]: !prev[item.id] }))} />
                <span>{item.text}</span>
              </label>
              <div className="ledger-snippet"><code>{item.commandOrCheck}</code>
                <CopyButton text={item.commandOrCheck} label="Copy command" />
              </div>
              <Link className="ledger-link" to={item.boundarySlug === 'ai-setup' ? '/ai-setup' : '/boundary/' + item.boundarySlug}>Open lab ↗</Link>
            </li>)}</ul>
          </section>)}
      </section>
      <RulesPanel />
    </div>
  </div>;
}
