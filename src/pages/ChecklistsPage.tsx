import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { COPYABLE_AGENTS_RULES, PRESHIP_CHECKLIST } from '../data/checklists';

export function ChecklistsPage() {
  const [checked, setChecked] = useState<Record<string, boolean>>(() => {
    try {
      const raw = localStorage.getItem('learn_preship_checks');
      return raw ? (JSON.parse(raw) as Record<string, boolean>) : {};
    } catch {
      return {};
    }
  });
  const [filter, setFilter] = useState<string>('All');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem('learn_preship_checks', JSON.stringify(checked));
    } catch {
      // ignore storage errors
    }
  }, [checked]);

  const categories = useMemo(
    () => ['All', ...Array.from(new Set(PRESHIP_CHECKLIST.map((item) => item.category)))],
    [],
  );

  const visibleItems =
    filter === 'All'
      ? PRESHIP_CHECKLIST
      : PRESHIP_CHECKLIST.filter((item) => item.category === filter);

  const completedCount = PRESHIP_CHECKLIST.filter((i) => checked[i.id]).length;

  const copyRules = async () => {
    try {
      await navigator.clipboard.writeText(COPYABLE_AGENTS_RULES);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="container">
      <header className="page-header">
        <span className="mono" style={{ color: 'var(--accent)', fontSize: '0.82rem' }}>
          Pre-Ship Survival Kit
        </span>
        <h1>Verify Before You Push or Deploy</h1>
        <p>
          Run through these {PRESHIP_CHECKLIST.length} checks before shipping any AI-assisted
          project. Progress is stored locally in your browser.
        </p>
      </header>

      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '0.8rem',
          marginBottom: '1.1rem',
        }}
      >
        <div className="sublab-tabs" style={{ marginBottom: 0 }}>
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              className={`sublab-tab ${filter === cat ? 'is-active' : ''}`}
              onClick={() => setFilter(cat)}
            >
              {cat}
            </button>
          ))}
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '0.65rem' }}>
          <span className="pill pill--accent">
            {completedCount} / {PRESHIP_CHECKLIST.length} verified
          </span>
          <button
            type="button"
            className="btn btn--sm"
            onClick={() => setChecked({})}
          >
            Reset
          </button>
        </div>
      </div>

      <div className="studio-split">
        <section className="pane">
          <div className="pane__head">
            <span className="pane__title">Interactive Pre-Ship Audit ({visibleItems.length} checks)</span>
            <span className="pill">Saved locally</span>
          </div>
          <div className="pane__body" style={{ gap: '0.65rem' }}>
            {visibleItems.map((item) => {
              const isDone = Boolean(checked[item.id]);
              return (
                <label
                  key={item.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '22px minmax(0, 1fr)',
                    gap: '0.7rem',
                    padding: '0.75rem 0.85rem',
                    borderRadius: '6px',
                    border: `1px solid ${isDone ? 'var(--safe-line)' : 'var(--line)'}`,
                    background: isDone ? 'var(--safe-soft)' : 'var(--code-bg)',
                    cursor: 'pointer',
                  }}
                >
                  <input
                    type="checkbox"
                    checked={isDone}
                    onChange={() =>
                      setChecked((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                    }
                    style={{ marginTop: '0.25rem' }}
                  />
                  <div>
                    <div
                      style={{
                        display: 'grid',
                        gridTemplateColumns: 'minmax(0, 1fr) auto',
                        alignItems: 'baseline',
                        gap: '0.65rem',
                      }}
                    >
                      <span style={{ color: 'var(--ink)', fontWeight: 500, fontSize: '0.94rem' }}>
                        {item.text}
                      </span>
                      <Link
                        to={item.boundarySlug === 'ai-setup' ? '/ai-setup' : `/boundary/${item.boundarySlug}`}
                        className="mono"
                        style={{ color: 'var(--accent)', fontSize: '0.74rem', whiteSpace: 'nowrap' }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        Open lab
                      </Link>
                    </div>
                    <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink-3)', marginTop: '0.25rem' }}>
                      Check: {item.commandOrCheck}
                    </div>
                  </div>
                </label>
              );
            })}
          </div>
        </section>

        <section className="pane">
          <div className="pane__head">
            <span className="pane__title">Drop-In AI Agent Rules (AGENTS.md)</span>
            <button type="button" className="btn btn--sm btn--primary" onClick={copyRules}>
              {copied ? 'Copied!' : 'Copy Rules'}
            </button>
          </div>
          <div className="pane__body">
            <p style={{ fontSize: '0.92rem' }}>
              Paste this file into the root of any student project so coding agents verify security,
              performance, and packaging boundaries before claiming a task is finished.
            </p>
            <pre
              className="code-panel mono"
              style={{ padding: '0.9rem', whiteSpace: 'pre-wrap', fontSize: '0.8rem' }}
            >
              {COPYABLE_AGENTS_RULES}
            </pre>
          </div>
        </section>
      </div>
    </div>
  );
}
