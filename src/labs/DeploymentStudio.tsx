import { useState } from 'react';
import { StudioShell } from '../components/StudioShell';
import { BOUNDARIES } from '../data/curriculum';
import {
  evaluateIncidentAction,
  type IncidentActionId,
  type IncidentScenarioId,
} from '../lib/engines';

const meta = BOUNDARIES[6];

export function DeploymentStudio() {
  const [mode, setMode] = useState<'vulnerable' | 'hardened'>('vulnerable');
  const [tab, setTab] = useState('warroom');
  const [dbDown, setDbDown] = useState(true);

  // Sub-lab 2: Dual-Scenario War Room
  const [scenario, setScenario] = useState<IncidentScenarioId>('error-spike');
  const [action, setAction] = useState<IncidentActionId>('rollback');

  const isHardened = mode === 'hardened';
  const outcome = evaluateIncidentAction(scenario, action);

  const svgPoints = outcome.series
    .map((val, idx) => {
      const x = 18 + idx * 52;
      const y = 132 - Math.min(100, val) * 1.15;
      return `${x},${y.toFixed(1)}`;
    })
    .join(' ');

  return (
    <StudioShell
      badge="Boundary 07 / 07 · Production Ops"
      title={meta.title}
      subtitle={meta.subtitle}
      mode={mode}
      onModeChange={setMode}
      tabs={[
        { id: 'warroom', label: '1. Production Incident War Room (2 Scenarios)' },
        { id: 'readiness', label: '2. Localhost vs. Production & /readyz' },
      ]}
      activeTab={tab}
      onTabChange={setTab}
      whyAiBreaks="AI optimizes for running on localhost:3000 with a single user. It skips readiness checks, forgets 0.0.0.0 container binding, and writes destructive migrations that break rollbacks."
      verifyIn30s={meta.verifyIn30s}
      vivaQuestion={meta.vivaQuestion}
      vivaAnswer={meta.vivaAnswer}
      currentBoundaryIndex={6}
    >
      {tab === 'warroom' && (
        <div className="studio-split">
          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">Friday 4:40 PM Release Incident</span>
              <span className={`pill ${outcome.recovered ? 'pill--safe' : 'pill--danger'}`}>
                {outcome.recovered ? 'Mitigated' : 'Still Degraded'}
              </span>
            </div>
            <div className="pane__body">
              <div className="field">
                <label htmlFor="incident-scenario">Select Incident Scenario</label>
                <select
                  id="incident-scenario"
                  className="select"
                  value={scenario}
                  onChange={(e) => {
                    const next = e.target.value as IncidentScenarioId;
                    setScenario(next);
                    setAction('rollback');
                  }}
                >
                  <option value="error-spike">
                    Scenario A: v2.14.1 Export Null Crash (38% 500 error spike)
                  </option>
                  <option value="schema-drop">
                    Scenario B: Destructive Migration Dropped students.advisor_id
                  </option>
                </select>
              </div>

              <p style={{ fontSize: '0.92rem' }}>
                {scenario === 'error-spike'
                  ? 'A new grade-export release crashed on students without an advisor. Choose your incident response:'
                  : 'A single deploy dropped column students.advisor_id while old pods still queried it. Test what happens when you naively click Rollback vs. Expand-and-Contract:'}
              </p>

              <div className="chip-row">
                <button
                  type="button"
                  className={`btn btn--sm ${action === 'rollback' ? 'btn--primary' : ''}`}
                  onClick={() => setAction('rollback')}
                >
                  1. Rollback to v2.14.0
                </button>
                <button
                  type="button"
                  className={`btn btn--sm ${action === 'feature-flag' ? 'btn--primary' : ''}`}
                  onClick={() => setAction('feature-flag')}
                >
                  2. Disable Feature Flag
                </button>
                <button
                  type="button"
                  className={`btn btn--sm ${action === 'expand-contract' ? 'btn--primary' : ''}`}
                  onClick={() => setAction('expand-contract')}
                >
                  3. Expand-and-Contract Schema
                </button>
                <button
                  type="button"
                  className={`btn btn--sm ${action === 'ai-hotfix' ? 'btn--danger' : ''}`}
                  onClick={() => setAction('ai-hotfix')}
                >
                  4. Push Unreviewed AI Hotfix
                </button>
              </div>

              <div className={`callout ${outcome.recovered ? 'callout--safe' : 'callout--danger'}`}>
                <strong>{outcome.title}</strong>
                <div style={{ marginTop: '0.4rem', fontSize: '0.88rem' }}>
                  Final Error Rate: <strong>{outcome.finalErrorRate}%</strong> · p99:{' '}
                  <strong>{outcome.finalP99Ms}ms</strong> · Impact Duration:{' '}
                  <strong>{outcome.recoveryMinutes} min</strong>
                </div>
              </div>

              <div className="callout">
                <div className="mono" style={{ color: 'var(--accent)', fontSize: '0.78rem' }}>
                  Generated Blameless Postmortem
                </div>
                <p style={{ fontSize: '0.86rem', marginTop: '0.35rem' }}>
                  <strong>Root cause:</strong> {outcome.postmortem.rootCause}
                </p>
                <p style={{ fontSize: '0.86rem', marginTop: '0.25rem' }}>
                  <strong>Blast radius:</strong> {outcome.postmortem.blastRadius}
                </p>
                <p style={{ fontSize: '0.86rem', marginTop: '0.25rem' }}>
                  <strong>Prevention:</strong> {outcome.postmortem.prevention}
                </p>
              </div>
            </div>
          </section>

          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">X-Ray: Error Rate Telemetry (%) &amp; Server Logs</span>
              <span className="pill">{outcome.finalErrorRate}% errors</span>
            </div>
            <div className="pane__body">
              <svg
                viewBox="0 0 410 150"
                style={{
                  width: '100%',
                  height: 'auto',
                  background: 'var(--code-bg)',
                  border: '1px solid var(--line)',
                  borderRadius: '4px',
                }}
                role="img"
                aria-label="HTTP 500 error rate timeline"
              >
                <line x1="18" y1="132" x2="392" y2="132" stroke="var(--line-2)" strokeWidth="1" />
                <line x1="18" y1="74" x2="392" y2="74" stroke="var(--line)" strokeDasharray="4 4" />
                <text x="22" y="24" fill="var(--ink-3)" fontSize="10" fontFamily="var(--mono)">
                  HTTP 500 Error Rate (0% – 100%)
                </text>
                <polyline
                  fill="none"
                  stroke={outcome.recovered ? 'var(--safe)' : 'var(--danger)'}
                  strokeWidth="3"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  points={svgPoints}
                />
                {outcome.series.map((val, idx) => (
                  <circle
                    key={idx}
                    cx={18 + idx * 52}
                    cy={132 - Math.min(100, val) * 1.15}
                    r="3.5"
                    fill={outcome.recovered ? 'var(--safe)' : 'var(--danger)'}
                  />
                ))}
              </svg>

              <div className="code-panel">
                <div className="code-panel__bar">
                  <span>Structured Production Logs</span>
                  <span>campushub-api</span>
                </div>
                <div style={{ padding: '0.65rem 0.85rem', display: 'flex', flexDirection: 'column', gap: '0.35rem' }}>
                  {outcome.logs.map((line, i) => (
                    <div key={i} className="mono" style={{ fontSize: '0.77rem' }}>
                      {line}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {tab === 'readiness' && (
        <div className="studio-split">
          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">Why &quot;The Status Light Is Green&quot; Lies</span>
              <span className={`pill ${isHardened ? 'pill--safe' : 'pill--danger'}`}>
                {isHardened ? 'Real /readyz DB Probe' : 'Naive /healthz = 200 OK'}
              </span>
            </div>
            <div className="pane__body">
              <p>
                CampusHub&apos;s container started, so <code>GET /healthz</code> returns{' '}
                <code>200 OK</code>. Now simulate the database connection failing:
              </p>

              <button
                type="button"
                className={`btn ${dbDown ? 'btn--danger' : 'btn--safe'}`}
                onClick={() => setDbDown((v) => !v)}
              >
                Database Status: {dbDown ? 'UNREACHABLE (Click to Restore)' : 'HEALTHY (Click to Kill DB)'}
              </button>

              <div
                className={`callout ${
                  dbDown && !isHardened ? 'callout--danger' : 'callout--safe'
                }`}
              >
                {dbDown
                  ? isHardened
                    ? 'Protected: GET /readyz runs SELECT 1 -> returns 503 Service Unavailable. Load balancer stops routing student traffic to broken pods and pages on-call.'
                    : 'FALSE GREEN: GET /healthz still returns 200 OK even though every student sees a 500 error! Load balancer keeps sending traffic to dead pods.'
                  : 'Database reachable: Both /healthz and /readyz return 200 OK.'}
              </div>
            </div>
          </section>

          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">X-Ray: Localhost vs. Production</span>
              <span className="pill">Environment parity</span>
            </div>
            <div className="pane__body">
              <div className="packet-track">
                <div className="packet-hop">
                  <div className="packet-hop__head">
                    <span>Bind Address</span>
                    <span>{isHardened ? '0.0.0.0:$PORT' : '127.0.0.1:3000'}</span>
                  </div>
                  <div className="packet-hop__code">
                    {isHardened
                      ? 'Container accepts traffic from the cloud load balancer on injected PORT.'
                      : 'Binding 127.0.0.1 inside Docker makes the app unreachable from outside the container.'}
                  </div>
                </div>

                <div className={`packet-hop ${dbDown && !isHardened ? 'packet-hop--danger' : 'packet-hop--safe'}`}>
                  <div className="packet-hop__head">
                    <span>Readiness Probe</span>
                    <span>{dbDown ? (isHardened ? '503 (Stopped routing)' : '200 (Lied to LB!)') : '200 OK'}</span>
                  </div>
                  <div className="packet-hop__code">
                    {isHardened
                      ? 'GET /readyz -> runs SELECT 1 with 1s timeout before reporting healthy.'
                      : 'GET /healthz -> returns { ok: true } hardcoded without checking DB or secrets.'}
                  </div>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}
    </StudioShell>
  );
}
