import { useState } from 'react';
import { StudioShell } from '../components/StudioShell';
import { StudioFilm } from '../components/StudioFilm';
import { TelemetryConsole } from '../components/TelemetryConsole';
import { IncidentTrace } from '../components/IncidentTrace';
import { BOUNDARIES } from '../data/curriculum';
import { evaluateIncidentAction, type IncidentActionId, type IncidentScenarioId } from '../lib/engines';

const meta = BOUNDARIES[6];
const actions: { id: IncidentActionId; title: string }[] = [
  { id: 'rollback', title: 'Rollback to v2.14.0' },
  { id: 'feature-flag', title: 'Disable feature flag' },
  { id: 'expand-contract', title: 'Expand-and-contract schema' },
  { id: 'ai-hotfix', title: 'Push unreviewed AI hotfix' },
];

export function DeploymentStudio() {
  const [mode, setMode] = useState<'vulnerable' | 'hardened'>('vulnerable');
  const [tab, setTab] = useState('warroom');
  const [dbDown, setDbDown] = useState(true);
  const [scenario, setScenario] = useState<IncidentScenarioId>('error-spike');
  const [action, setAction] = useState<IncidentActionId>('rollback');
  const hardened = mode === 'hardened';
  const outcome = evaluateIncidentAction(scenario, action);
  const warroom = tab === 'warroom';
  const isolated = dbDown && hardened;

  return (
    <StudioShell
      badge="Boundary 07 / 07 · Production Ops"
      title={meta.title}
      subtitle={meta.subtitle}
      mode={warroom ? undefined : mode}
      onModeChange={setMode}
      tabs={[
        { id: 'warroom', label: 'Incident war room' },
        { id: 'readiness', label: 'Production readiness' },
      ]}
      activeTab={tab}
      onTabChange={setTab}
      whyAiBreaks="AI optimizes for running on localhost with a single user. It skips readiness checks, forgets container binding, and writes destructive migrations that break rollbacks."
      verifyIn30s={meta.verifyIn30s}
      vivaQuestion={meta.vivaQuestion}
      vivaAnswer={meta.vivaAnswer}
      currentBoundaryIndex={6}
    >
      <StudioFilm title="Friday 4:45 PM: When Rollback Makes It Worse" mediaPath="/media/deployment/friday-rollback" duration="2:15" />
      <TelemetryConsole title={warroom ? 'Incident telemetry' : 'Readiness monitor'} service="campushub-api">
        {warroom ? <>
          <div className="tele-layout">
            <div className="tele-plot"><IncidentTrace key={`${scenario}-${action}`} outcome={outcome} /></div>
            <aside className="tele-desk">
              <h3>Response desk</h3>
              <label className="tele-input-label" htmlFor="incident-scenario">Incident scenario</label>
              <select id="incident-scenario" value={scenario} onChange={e => { setScenario(e.target.value as IncidentScenarioId); setAction('rollback'); }}>
                <option value="error-spike">Grade export crash</option>
                <option value="schema-drop">Dropped database column</option>
              </select>
              <p>{scenario === 'error-spike'
                ? 'The Friday release crashes on students with no advisor. Grade exports start returning HTTP 500.'
                : 'The release dropped students.advisor_id. Old pods still read that column.'}</p>
              <fieldset className="tele-actions">
                <legend>Response to simulate</legend>
                {actions.map(({ id, title }) => <label key={id}><input type="radio" name="release-action" checked={action === id} onChange={() => setAction(id)} /><span>{title}</span></label>)}
              </fieldset>
            </aside>
          </div>
          <div className={`tele-verdict ${outcome.recovered ? 'is-safe' : 'is-danger'}`} aria-live="polite">
            <svg viewBox="0 0 22 22" width="21" height="21" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
              {outcome.recovered ? <><circle cx="11" cy="11" r="8.5" /><path d="m6.5 11 3 3 6-6" /></> : <><path d="M10 3.6a1.2 1.2 0 0 1 2 0l8.1 14a1.2 1.2 0 0 1-1 1.8H2.9a1.2 1.2 0 0 1-1-1.8z" /><path d="M11 8v5m0 2v1" /></>}
            </svg>
            <strong>{outcome.title}</strong>
          </div>
        </> : <div className="tele-layout">
          <div className="tele-plot">
            <div className="tele-figure-top"><h2>Pod readiness</h2><span className={`tele-status ${dbDown && !hardened ? 'is-danger' : 'is-safe'}`}><i />{isolated ? 'Isolated' : dbDown ? 'False green' : 'Healthy'}</span></div>
            <div className="tele-figure-note">{hardened ? 'Dependency-aware probe' : 'Process-only health check'}</div>
            <div className="tele-probe">
              <div><span>Load balancer</span><b>{isolated ? 'Hold traffic' : 'Route traffic'}</b></div>
              <i className={isolated ? 'stopped' : ''} />
              <div><span>App pod</span><b>{isolated ? '503' : '200 OK'}</b></div>
              <i className={dbDown ? 'stopped' : ''} />
              <div><span>Database</span><b>{dbDown ? 'Offline' : 'Online'}</b></div>
            </div>
            <p className="tele-probe-note">{isolated ? 'The readiness check fails with HTTP 503. The load balancer removes this pod from rotation.'
              : dbDown ? 'The process returns HTTP 200 even while database queries fail. The load balancer keeps routing student requests to the broken pod.'
              : 'The database accepts connections. Both the process check and the dependency check return HTTP 200.'}</p>
          </div>
          <aside className="tele-desk">
            <h3>Probe settings</h3>
            <dl className="tele-settings">
              <dt>Bind address</dt><dd>{hardened ? '0.0.0.0:$PORT' : '127.0.0.1:3000'}</dd>
              <dt>Endpoint</dt><dd>{hardened ? 'GET /readyz' : 'GET /healthz'}</dd>
            </dl>
            <p>{hardened ? 'The container listens on the injected port. The probe runs SELECT 1 with a one-second timeout.' : 'Loopback binding blocks external traffic in a container. The probe checks only the running process.'}</p>
            <button type="button" className="tele-action-button" onClick={() => setDbDown(v => !v)}>{dbDown ? 'Restore database connection' : 'Disconnect database'}</button>
          </aside>
        </div>}
      </TelemetryConsole>
      {warroom && <div className="tele-report">
        <section className="tele-log"><h3>Production logs</h3><ol>
          {outcome.logs.map(line => {
            const [, time, level, message] = /^(\S+)\s+(\S+)\s+(.*)$/.exec(line) ?? ['', '', '', line];
            return <li key={line}><time>{time}</time><b className={`tele-log-${level.toLowerCase()}`}>{level}</b><span>{message}</span></li>;
          })}
        </ol></section>
        <section className="tele-postmortem"><h3>Blameless postmortem</h3>
          <dl>{[['Root cause', outcome.postmortem.rootCause], ['Blast radius', outcome.postmortem.blastRadius], ['Prevention', outcome.postmortem.prevention]].map(([label, body]) => <div key={label}><dt>{label}</dt><dd>{body}</dd></div>)}</dl>
        </section>
      </div>}
    </StudioShell>
  );
}
