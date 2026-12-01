import { useState } from 'react';
import { Link } from 'react-router-dom';
import { StudioShell } from '../components/StudioShell';
import { CodeDiffView } from '../components/CodeDiffView';
import { TRACK_ONE_META } from '../data/curriculum';

type ModelTaskId = 'ui-tweak' | 'auth-arch' | 'race-bug' | 'private-data';

const MODEL_SCENARIOS: Record<
  ModelTaskId,
  {
    label: string;
    recommended: string;
    avoid: string;
    cost: string;
    latency: string;
    reason: string;
    harnessTip: string;
  }
> = {
  'ui-tweak': {
    label: 'Rename component & fix mobile padding',
    recommended: 'Fast / Flash tier (e.g., Gemini Flash / Claude Haiku / GPT-4o-mini)',
    avoid: 'Overpaying for slow deep-reasoning models on mechanical edits',
    cost: '~$0.002 / turn',
    latency: '1–3s',
    reason: 'Deterministic, small-scope edits benefit from speed and tight browser preview loops.',
    harnessTip: 'Give the exact file path and verify with visual viewport check (390px + 1440px).',
  },
  'auth-arch': {
    label: 'Design login, cookies, RBAC & DB schema',
    recommended: 'Frontier Reasoning tier (e.g., Gemini Pro / Claude Opus-Sonnet / o3)',
    avoid: 'Fast autocomplete models that skip AuthZ ownership checks or suggest localStorage JWTs',
    cost: '~$0.05–$0.15 / design',
    latency: '10–30s',
    reason: 'Security boundaries require modeling attacker paths, session lifecycle, and DB constraints together.',
    harnessTip: 'Write a 1-page design spec + threat list first, then generate failing security tests before code.',
  },
  'race-bug': {
    label: 'Debug intermittent double-submit or stale UI bug',
    recommended: 'Frontier Reasoning model + Agent with terminal/test tools',
    avoid: 'Pasting 10 lines into a web chat without stack traces or concurrency reproduction',
    cost: '~$0.08 / session',
    latency: '15–40s',
    reason: 'Concurrency bugs hide across frontend fetch timing, middleware, and DB constraints.',
    harnessTip: 'Make the agent write a reproduction test that fails before allowing it to edit app code.',
  },
  'private-data': {
    label: 'Prototype on confidential exam records / offline lab',
    recommended: 'Local open-weights model (Ollama / LM Studio: Qwen / Llama / Gemma)',
    avoid: 'Pasting real student PII or production credentials into consumer cloud chats',
    cost: '$0 API spend',
    latency: 'Hardware-bound',
    reason: 'Zero third-party data retention; pairs well with synthetic seeded fixtures.',
    harnessTip: 'Never feed real `.env` secrets or real student tables to any external prompt.',
  },
};

export function AiSetupStudio() {
  const [mode, setMode] = useState<'vulnerable' | 'hardened'>('vulnerable');
  const [tab, setTab] = useState('harness');
  const [taskId, setTaskId] = useState<ModelTaskId>('auth-arch');
  const [attackCount, setAttackCount] = useState(0);

  const isHardened = mode === 'hardened';
  const task = MODEL_SCENARIOS[taskId];

  const harnessSteps = isHardened
    ? [
        { step: '01 · Spec & Constraints', status: 'safe', detail: 'AGENTS.md pins CSP, AuthZ ownership, and zero client secrets.' },
        { step: '02 · Model Plans & Edits', status: 'safe', detail: 'Agent reads existing routes before writing minimal diff.' },
        { step: '03 · Automated Tool Verification', status: 'safe', detail: 'Runs tsc --noEmit, vitest, and headless browser console check.' },
        { step: '04 · Human Boundary Audit', status: 'safe', detail: 'Student inspects git diff + DevTools before merging PR.' },
      ]
    : [
        { step: '01 · One-line Vibe Prompt', status: 'danger', detail: '"Build a campus portal with login and AI grading." Zero constraints.' },
        { step: '02 · Model Guesses Defaults', status: 'danger', detail: 'Puts JWT in localStorage, interpolates SQL, exposes VITE_API_KEY.' },
        { step: '03 · Happy-Path Click Only', status: 'danger', detail: 'UI loads on localhost -> student assumes it is production-ready.' },
        { step: '04 · Silent Production Failures', status: 'danger', detail: 'Keys drained, IDOR leaked, N+1 slows down at 50 students.' },
      ];

  const drainedDollars = isHardened ? 0 : attackCount * 14.5;

  return (
    <StudioShell
      badge="Track 1 · Building With AI"
      title={TRACK_ONE_META.title}
      subtitle={TRACK_ONE_META.subtitle}
      mode={mode}
      onModeChange={setMode}
      tabs={[
        { id: 'harness', label: '1. AI Harness & Verification Loop' },
        { id: 'models', label: '2. Model & Cost Matrix' },
        { id: 'apikeys', label: '3. API Keys, Proxy & Budget Caps' },
      ]}
      activeTab={tab}
      onTabChange={setTab}
      whyAiBreaks="Raw chat prompting optimizes for code that looks right on the happy path. Without a harness (repo rules, automated tests, and server-side key isolation), AI happily leaks keys into client JS and skips edge cases."
      verifyIn30s={TRACK_ONE_META.verifyIn30s}
      vivaQuestion={TRACK_ONE_META.vivaQuestion}
      vivaAnswer={TRACK_ONE_META.vivaAnswer}
    >
      {tab === 'harness' && (
        <div className="studio-split">
          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">Coding Workflow Comparison</span>
              <span className={`pill ${isHardened ? 'pill--safe' : 'pill--danger'}`}>
                {isHardened ? 'Verified Harness' : 'Raw Vibe Coding'}
              </span>
            </div>
            <div className="pane__body">
              <p>
                An <strong>AI harness</strong> is everything wrapped around the model: project rules
                (<code>AGENTS.md</code>), file &amp; terminal tools, automated tests, and browser
                checks. Two students using the exact same model get wildly different quality
                depending on their harness.
              </p>

              <div className="callout callout--info">
                <strong>Rule of thumb:</strong> Never ask an AI agent to judge its own code by
                reading it. Give it deterministic tools—TypeScript compiler, unit tests,{' '}
                <code>EXPLAIN</code>, and Chrome DevTools—so bugs fail loudly.
              </div>

              <div className="chip-row">
                <button
                  type="button"
                  className={`btn btn--sm ${!isHardened ? 'btn--danger' : ''}`}
                  onClick={() => setMode('vulnerable')}
                >
                  Inspect Raw Chat Loop
                </button>
                <button
                  type="button"
                  className={`btn btn--sm ${isHardened ? 'btn--safe' : ''}`}
                  onClick={() => setMode('hardened')}
                >
                  Inspect Verified Harness Loop
                </button>
                <Link to="/boundary/packaging" className="btn btn--sm">
                  See Git Discipline in Boundary 06
                </Link>
              </div>
            </div>
          </section>

          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">X-Ray: Execution Loop</span>
              <span className="pill">{isHardened ? '4 verified gates' : '0 automated gates'}</span>
            </div>
            <div className="pane__body">
              <div className="packet-track">
                {harnessSteps.map((item) => (
                  <div
                    key={item.step}
                    className={`packet-hop ${
                      item.status === 'safe' ? 'packet-hop--safe' : 'packet-hop--danger'
                    }`}
                  >
                    <div className="packet-hop__head">
                      <strong>{item.step}</strong>
                      <span>{item.status === 'safe' ? 'VERIFIED' : 'UNCHECKED'}</span>
                    </div>
                    <div className="packet-hop__code">{item.detail}</div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </div>
      )}

      {tab === 'models' && (
        <div className="studio-split">
          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">Pick an Engineering Task</span>
              <span className="pill pill--accent">Right model for the job</span>
            </div>
            <div className="pane__body">
              <p>
                Students often use one model for everything—either burning budget on tiny CSS
                tweaks or letting a cheap autocomplete model invent broken authentication. Pick a
                real CampusHub task:
              </p>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                {(Object.keys(MODEL_SCENARIOS) as ModelTaskId[]).map((id) => (
                  <button
                    key={id}
                    type="button"
                    className={`sublab-tab ${taskId === id ? 'is-active' : ''}`}
                    style={{ textAlign: 'left' }}
                    onClick={() => setTaskId(id)}
                  >
                    {MODEL_SCENARIOS[id].label}
                  </button>
                ))}
              </div>
            </div>
          </section>

          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">X-Ray: Model Recommendation</span>
              <span className="pill">{task.latency}</span>
            </div>
            <div className="pane__body">
              <div className="metric-row">
                <div className="metric-box">
                  <div className="metric-box__label">Typical Cost</div>
                  <div className="metric-box__val">{task.cost}</div>
                </div>
                <div className="metric-box">
                  <div className="metric-box__label">Latency</div>
                  <div className="metric-box__val">{task.latency}</div>
                </div>
              </div>

              <div className="callout callout--safe">
                <strong>Use:</strong> {task.recommended}
              </div>
              <div className="callout callout--danger">
                <strong>Avoid:</strong> {task.avoid}
              </div>
              <p>{task.reason}</p>
              <div className="callout callout--info">
                <strong>Harness discipline:</strong> {task.harnessTip}
              </div>
            </div>
          </section>
        </div>
      )}

      {tab === 'apikeys' && (
        <div className="studio-split">
          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">CampusHub AI Essay Helper</span>
              <span className={`pill ${isHardened ? 'pill--safe' : 'pill--danger'}`}>
                {isHardened ? 'Server Proxy + Quota' : 'Frontend Key Exposed'}
              </span>
            </div>
            <div className="pane__body">
              <p>
                A student adds AI feedback to CampusHub and sets{' '}
                <code>VITE_GEMINI_API_KEY=AIzaSyB9...</code> inside React so they don&apos;t have to
                write a backend endpoint.
              </p>

              <div className="chip-row">
                <button
                  type="button"
                  className="btn btn--danger"
                  onClick={() => setAttackCount((c) => c + 1)}
                >
                  Simulate Bot Scraping Key from DevTools ({attackCount}x)
                </button>
                <button
                  type="button"
                  className="btn btn--sm"
                  onClick={() => setAttackCount(0)}
                >
                  Reset
                </button>
              </div>

              <div className="metric-row">
                <div className="metric-box">
                  <div className="metric-box__label">Key Visible in Browser</div>
                  <div
                    className={`metric-box__val ${
                      isHardened ? 'metric-box__val--safe' : 'metric-box__val--danger'
                    }`}
                  >
                    {isHardened ? 'NO' : 'YES (plaintext)'}
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-box__label">Unauthorized Spend</div>
                  <div
                    className={`metric-box__val ${
                      drainedDollars > 0 ? 'metric-box__val--danger' : 'metric-box__val--safe'
                    }`}
                  >
                    ${drainedDollars.toFixed(2)}
                  </div>
                </div>
              </div>

              {attackCount > 0 && (
                <div className={`callout ${isHardened ? 'callout--safe' : 'callout--danger'}`}>
                  {isHardened
                    ? 'Blocked: Browser only calls POST /api/ai-feedback with a session cookie. Rate limiter capped abuse at 10 req/min and provider key never left the server.'
                    : `Drained $${drainedDollars.toFixed(2)}: Attacker opened DevTools -> Sources -> searched "AIza", copied the key, and ran automated calls against your billing account.`}
                </div>
              )}
            </div>
          </section>

          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">X-Ray: Network Header &amp; Code Diff</span>
              <span className="pill">{isHardened ? 'Server-only env' : 'Bundled into dist/'}</span>
            </div>
            <div className="pane__body">
              <CodeDiffView
                title={isHardened ? 'functions/api/ai-feedback.ts (Server)' : 'src/EssayHelper.tsx (Browser)'}
                badge={isHardened ? 'Hardened' : 'Exposed'}
                lines={
                  isHardened
                    ? [
                        { lineNumber: 1, code: '// Browser calls your own backend route — no API key in frontend' },
                        { lineNumber: 2, code: 'export async function onRequestPost({ request, env }) {', state: 'fixed' },
                        { lineNumber: 3, code: '  await assertSessionAndRateLimit(request, { maxPerMin: 10 });', state: 'fixed' },
                        { lineNumber: 4, code: '  const res = await fetch(LLM_URL, {', state: 'normal' },
                        { lineNumber: 5, code: '    headers: { Authorization: `Bearer ${env.GEMINI_API_KEY}` },', state: 'fixed' },
                        { lineNumber: 6, code: '  });', state: 'normal' },
                        { lineNumber: 7, code: '  return Response.json(await res.json());', state: 'normal' },
                        { lineNumber: 8, code: '}' },
                      ]
                    : [
                        { lineNumber: 1, code: '// BUG: VITE_ variables are statically compiled into public dist/ JS!' },
                        { lineNumber: 2, code: 'const apiKey = import.meta.env.VITE_GEMINI_API_KEY;', state: 'bug' },
                        { lineNumber: 3, code: 'await fetch("https://generativelanguage.googleapis.com/v1/...", {' },
                        { lineNumber: 4, code: '  headers: { "x-goog-api-key": apiKey }, // Visible in DevTools!', state: 'bug' },
                        { lineNumber: 5, code: '});' },
                      ]
                }
              />
            </div>
          </section>
        </div>
      )}
    </StudioShell>
  );
}
