import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ONE_CLICK_TRACE,
  OWNERSHIP_QUIZ,
  PRIMER_MODELS,
  scoreOwnershipQuiz,
} from '../data/primer';

export function PrimerPage() {
  const [traceIdx, setTraceIdx] = useState(0);
  const [answers, setAnswers] = useState<Record<string, 'browser' | 'server'>>({});

  const activeTrace = ONE_CLICK_TRACE[traceIdx] ?? ONE_CLICK_TRACE[0];
  const quizScore = scoreOwnershipQuiz(answers);

  return (
    <div className="container">
      <header className="page-header">
        <span className="mono" style={{ color: 'var(--accent)', fontSize: '0.82rem' }}>
          Day 0 · 3-Minute Primer
        </span>
        <h1>How a Web App Actually Works (Before Any AI Touches It)</h1>
        <p>
          Never built an app or vibe-coded with AI before? Start here. Once these five plain-English
          mental models click, every security hole, slow query, and deployment incident in the
          studio stops feeling like magic jargon.
        </p>
      </header>

      <section aria-labelledby="one-click-heading" style={{ marginBottom: '2.5rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBottom: '0.9rem',
          }}
        >
          <div>
            <h2 id="one-click-heading" style={{ fontSize: '1.65rem' }}>
              Trace One Click: What Happens When Mira Opens Her Grades
            </h2>
            <p style={{ fontSize: '0.92rem', color: 'var(--ink-3)', marginTop: '0.2rem' }}>
              Step through all five stages from your source code to the database.
            </p>
          </div>
          <div className="chip-row">
            <button
              type="button"
              className="btn btn--sm"
              disabled={traceIdx === 0}
              onClick={() => setTraceIdx((i) => Math.max(0, i - 1))}
            >
              Previous step
            </button>
            <button
              type="button"
              className="btn btn--sm btn--primary"
              onClick={() => setTraceIdx((i) => (i + 1) % ONE_CLICK_TRACE.length)}
            >
              {traceIdx === ONE_CLICK_TRACE.length - 1 ? 'Replay from 01' : 'Next step'}
            </button>
          </div>
        </div>

        <div className="sublab-tabs" role="tablist" aria-label="One click trace stages">
          {ONE_CLICK_TRACE.map((item, idx) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={idx === traceIdx}
              className={`sublab-tab ${idx === traceIdx ? 'is-active' : ''}`}
              onClick={() => setTraceIdx(idx)}
            >
              {item.step} · {item.computer === 'wire' ? 'HTTP & Cookie' : item.computer}
            </button>
          ))}
        </div>

        <div className="pane">
          <div className="pane__head">
            <span className="pane__title">
              Step {activeTrace.step} / 05 — {activeTrace.title}
            </span>
            <span className="pill pill--accent">{activeTrace.actorLabel}</span>
          </div>
          <div className="pane__body">
            <p style={{ color: 'var(--ink)', fontSize: '1rem' }}>{activeTrace.whatHappens}</p>
            <div className="callout callout--info">
              <strong>The invisible rule:</strong> {activeTrace.hiddenRule}
            </div>
            <div>
              <Link to={activeTrace.relatedRoute} className="btn btn--sm">
                {activeTrace.relatedLabel}
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section aria-labelledby="five-models-heading" style={{ marginBottom: '2.5rem' }}>
        <h2 id="five-models-heading" style={{ fontSize: '1.65rem', marginBottom: '0.9rem' }}>
          The 5 Mental Models Behind Everything Else
        </h2>
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
            gap: '1rem',
          }}
        >
          {PRIMER_MODELS.map((model) => (
            <article key={model.id} className="editorial-card">
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'baseline',
                  gap: '0.5rem',
                }}
              >
                <span className="editorial-card__weight">Model {model.number}</span>
                <span className="pill">{model.analogy}</span>
              </div>
              <h3 style={{ fontSize: '1.3rem' }}>{model.title}</h3>
              <p style={{ color: 'var(--ink)', fontWeight: 500, fontSize: '0.95rem' }}>
                {model.summary}
              </p>
              <p style={{ fontSize: '0.91rem' }}>{model.plainEnglish}</p>
              <div className="callout callout--danger" style={{ fontSize: '0.86rem' }}>
                <strong>Where AI trips beginners:</strong> {model.whereAiTrips}
              </div>
              <div className="chip-row" style={{ marginTop: 'auto', paddingTop: '0.35rem' }}>
                {model.unlocks.map((u) => (
                  <Link key={u.route} to={u.route} className="btn btn--sm">
                    {u.label}
                  </Link>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="ownership-quiz-heading" style={{ marginBottom: '2rem' }}>
        <div
          style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'baseline',
            flexWrap: 'wrap',
            gap: '0.75rem',
            marginBottom: '0.9rem',
          }}
        >
          <div>
            <h2 id="ownership-quiz-heading" style={{ fontSize: '1.65rem' }}>
              Quick Check: Which Computer Owns This?
            </h2>
            <p style={{ fontSize: '0.92rem', color: 'var(--ink-3)', marginTop: '0.2rem' }}>
              Test the Two-Computer Rule before jumping into the labs.
            </p>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: '0.6rem' }}>
            <span className="pill pill--accent">
              {quizScore.correct} / {quizScore.total} right ({quizScore.answered} answered)
            </span>
            {quizScore.answered > 0 && (
              <button type="button" className="btn btn--sm" onClick={() => setAnswers({})}>
                Reset
              </button>
            )}
          </div>
        </div>

        <div className="pane">
          <div className="pane__body" style={{ gap: '0.75rem' }}>
            {OWNERSHIP_QUIZ.map((item) => {
              const pick = answers[item.id];
              const isRight = pick === item.correctSide;
              return (
                <div
                  key={item.id}
                  style={{
                    padding: '0.85rem 1rem',
                    borderRadius: '6px',
                    border: `1px solid ${
                      !pick
                        ? 'var(--line)'
                        : isRight
                          ? 'var(--safe-line)'
                          : 'var(--danger-line)'
                    }`,
                    background: !pick
                      ? 'var(--code-bg)'
                      : isRight
                        ? 'var(--safe-soft)'
                        : 'var(--danger-soft)',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '0.55rem',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      flexWrap: 'wrap',
                      gap: '0.65rem',
                    }}
                  >
                    <strong style={{ color: 'var(--ink)', fontSize: '0.95rem' }}>
                      {item.artifact}
                    </strong>
                    <div className="chip-row">
                      <button
                        type="button"
                        className={`btn btn--sm ${pick === 'browser' ? 'btn--primary' : ''}`}
                        onClick={() => setAnswers((prev) => ({ ...prev, [item.id]: 'browser' }))}
                      >
                        User&apos;s Browser (Untrusted)
                      </button>
                      <button
                        type="button"
                        className={`btn btn--sm ${pick === 'server' ? 'btn--primary' : ''}`}
                        onClick={() => setAnswers((prev) => ({ ...prev, [item.id]: 'server' }))}
                      >
                        Your Server (Trusted)
                      </button>
                    </div>
                  </div>
                  {pick && (
                    <p style={{ fontSize: '0.88rem', color: 'var(--ink)' }}>
                      <strong>{isRight ? 'Correct:' : 'Not quite:'}</strong> {item.explanation}
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <nav className="studio-pager" aria-label="Next steps after primer">
        <Link to="/" className="btn">
          Explore the System Map
        </Link>
        <div className="chip-row">
          <Link to="/ai-setup" className="btn btn--primary">
            Start Track 1: Building With AI
          </Link>
          <Link to="/boundary/identity" className="btn">
            Jump to Boundary 03: Login &amp; Cookies
          </Link>
        </div>
      </nav>
    </div>
  );
}
