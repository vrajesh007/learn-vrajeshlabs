import { useMemo, useState } from 'react';
import { BrowserWorkbench, DevTools, PacketTimeline, type PacketStep } from '../components/BrowserWorkbench';
import { StudioShell } from '../components/StudioShell';
import { StudioFilm } from '../components/StudioFilm';
import { CodeDiffView } from '../components/CodeDiffView';
import { BOUNDARIES } from '../data/curriculum';
import { evaluateCorsFlow, resolveCorsProbeTarget } from '../lib/engines';

const meta = BOUNDARIES[1];

export function NetworkStudio() {
  const [mode, setMode] = useState<'vulnerable' | 'hardened'>('vulnerable');
  const [tab, setTab] = useState('cors');

  // Sub-lab 1: CORS
  const [callerOrigin, setCallerOrigin] = useState('https://evil-quiz.site');
  const [customHeader, setCustomHeader] = useState(true);
  const [includeCreds, setIncludeCreds] = useState(true);
  const [probeOutput, setProbeOutput] = useState<string | null>(null);

  // Sub-lab 2: CSRF
  const [csrfTriggered, setCsrfTriggered] = useState(false);

  const isHardened = mode === 'hardened';

  const corsResult = useMemo(
    () =>
      evaluateCorsFlow({
        origin: callerOrigin,
        customHeader,
        credentials: includeCreds,
        serverPolicy: isHardened ? 'strict' : 'wildcard',
      }),
    [callerOrigin, customHeader, includeCreds, isHardened],
  );

  const probeTarget = useMemo(() => {
    const winOrigin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';
    const configured = (import.meta.env.VITE_CORS_DEMO_ORIGIN as string | undefined) ?? '';
    return resolveCorsProbeTarget(winOrigin, configured);
  }, []);

  const runLiveCorsProbe = async (apiMode: 'open' | 'strict' | 'misconfigured') => {
    const url = `${probeTarget.targetOrigin}/api/cors-demo?mode=${apiMode}`;
    setProbeOutput(`Fetching ${url}...`);
    try {
      const res = await fetch(url, {
        method: 'GET',
        headers: { 'X-Campus-Client': 'studio-probe' },
        credentials: apiMode === 'misconfigured' ? 'include' : 'omit',
      });
      const json = await res.json();
      setProbeOutput(
        `HTTP ${res.status} (${probeTarget.label}) · ACAO: ${json.allowedOriginHeader} · ${json.note}`,
      );
    } catch {
      setProbeOutput(
        `The browser could not read this response (${probeTarget.label}). Inspect the request and its preflight in DevTools → Network for the cause.`,
      );
    }
  };

  const responseHeaders = [
    { name: 'Access-Control-Allow-Origin', value: corsResult.responseAcaoHeader },
    ...(includeCreds ? [{ name: 'Access-Control-Allow-Credentials', value: 'true' }] : []),
  ];
  const requestOrigin = { name: 'Origin', value: callerOrigin };
  const steps: PacketStep[] = [];
  if (corsResult.preflightTriggered) {
    steps.push(
      { direction: 'request', label: 'OPTIONS /api/timetable', headers: [
        requestOrigin,
        { name: 'Access-Control-Request-Headers', value: 'X-Campus-Client' },
      ] },
      { direction: 'response', label: 'Preflight response', headers: responseHeaders },
    );
  }
  const preflightBlocked = corsResult.preflightTriggered && !corsResult.browserAllowedJsRead;
  if (!preflightBlocked) {
    steps.push(
      { direction: 'request', label: 'GET /api/timetable', headers: [requestOrigin] },
      { direction: 'response', label: '200 OK', headers: responseHeaders },
    );
  }

  return (
    <StudioShell
      badge="Boundary 02 / 07 · Wire & Browser Policy"
      title={meta.title}
      subtitle={meta.subtitle}
      mode={mode}
      onModeChange={(next) => {
        setMode(next);
        setCsrfTriggered(false);
      }}
      tabs={[
        { id: 'cors', label: '1. HTTP & CORS Preflight' },
        { id: 'csrf', label: '2. CSRF Cross-Site Forge' },
      ]}
      activeTab={tab}
      onTabChange={setTab}
      whyAiBreaks="To silence a red CORS console error quickly, AI sets Access-Control-Allow-Origin: * alongside credentials or assumes CORS blocks unauthorized server mutations."
      verifyIn30s={meta.verifyIn30s}
      vivaQuestion={meta.vivaQuestion}
      vivaAnswer={meta.vivaAnswer}
      currentBoundaryIndex={1}
    >
      <StudioFilm title="The Free Pizza Tab: CORS & CSRF" mediaPath="/media/network/cors-and-csrf" duration="2:15" />
      {tab === 'cors' && (
        <BrowserWorkbench traceFirstOnMobile title="Timetable" path="/timetable">
          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">Build a cross-origin request</span>
              <span className={`pill ${corsResult.browserAllowedJsRead ? 'pill--safe' : 'pill--danger'}`}>
                {corsResult.browserAllowedJsRead ? 'JS Can Read JSON' : 'Browser Blocks JS Read'}
              </span>
            </div>
            <div className="pane__body">
              <div className="field">
                <label htmlFor="caller-origin">Requesting Website Origin</label>
                <select
                  id="caller-origin"
                  className="select mono"
                  value={callerOrigin}
                  onChange={(e) => setCallerOrigin(e.target.value)}
                >
                  <option value="https://evil-quiz.site">https://evil-quiz.site (attacker tab)</option>
                  <option value="https://campushub.edu">https://campushub.edu (trusted app)</option>
                </select>
              </div>

              <div className="toggle-grid">
                <button
                  type="button"
                  className={`toggle-pill ${customHeader ? 'is-on' : ''}`}
                  onClick={() => setCustomHeader((v) => !v)}
                >
                  Custom Header (X-Campus-Client): {customHeader ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  className={`toggle-pill ${includeCreds ? 'is-warn' : ''}`}
                  onClick={() => setIncludeCreds((v) => !v)}
                >
                  credentials: &quot;include&quot;: {includeCreds ? 'ON' : 'OFF'}
                </button>
              </div>

              <div className="callout callout--info">
                <strong>Live CORS probe</strong><p className="bw-probe-target">{probeTarget.label}</p>
                <div className="chip-row" style={{ marginTop: '0.6rem' }}>
                  <button type="button" className="btn btn--sm btn--safe" onClick={() => runLiveCorsProbe('open')}>
                    Hit /api/cors-demo (open)
                  </button>
                  <button type="button" className="btn btn--sm btn--danger" onClick={() => runLiveCorsProbe('strict')}>
                    Hit /api/cors-demo (strict)
                  </button>
                  <button type="button" className="btn btn--sm" onClick={() => runLiveCorsProbe('misconfigured')}>
                    Hit (* + creds)
                  </button>
                </div>
                {probeOutput && (
                  <p className="mono" style={{ marginTop: '0.65rem', fontSize: '0.8rem' }}>
                    {probeOutput}
                  </p>
                )}
              </div>
            </div>
          </section>

          <DevTools panel="Network">
            <div className="pane__head">
              <span className="pane__title">HTTP exchange</span>
              <span className="pill">
                {corsResult.preflightTriggered ? 'Preflight' : 'Simple GET'}
              </span>
            </div>
            <div className="pane__body">
              <PacketTimeline steps={steps} signal={String(includeCreds)} />
              <div className={`callout ${corsResult.browserAllowedJsRead ? 'callout--safe' : 'callout--danger'}`}>
                <strong>{corsResult.browserAllowedJsRead ? 'Read allowed. ' : 'Read blocked. '}</strong>
                {preflightBlocked
                  ? 'The server received OPTIONS. Its permission headers failed the browser’s check, so the browser stopped before sending GET.'
                  : corsResult.browserAllowedJsRead
                    ? 'The response satisfies the origin and credential checks. Page JavaScript receives the timetable.'
                    : corsResult.explanation}
              </div>
            </div>
          </DevTools>
        </BrowserWorkbench>
      )}

      {tab === 'csrf' && (
        <BrowserWorkbench traceFirstOnMobile title="Account settings" path="/account/email">
          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">Trace a cross-site form</span>
              <span className={`pill ${isHardened ? 'pill--safe' : 'pill--danger'}`}>
                {isHardened ? 'SameSite=Lax + CSRF Token' : 'SameSite=None, No Token'}
              </span>
            </div>
            <div className="pane__body">
              <p>
                Mira has CampusHub open in one tab. A second site submits a form to CampusHub from another tab. Watch which credentials the browser sends.
              </p>

              <button
                type="button"
                className="btn btn--danger"
                onClick={() => setCsrfTriggered(true)}
              >
                Click &quot;Claim Free Pizza&quot; in Tab 2
              </button>

              {csrfTriggered && (
                <div className={`callout ${isHardened ? 'callout--safe' : 'callout--danger'}`}>
                  {isHardened
                    ? 'Blocked (403): Browser withheld the SameSite=Lax cookie on cross-site POST, and the server also rejected the missing X-CSRF-Token.'
                    : 'COMPROMISED (200 OK): Browser automatically attached Mira\'s session cookie to the cross-site POST. Her recovery email was silently changed to attacker@evil.site.'}
                </div>
              )}
            </div>
          </section>

          <DevTools panel="Network">
            <div className="pane__head">
              <span className="pane__title">Cross-site exchange</span>
              <span className="pill">{isHardened ? 'Cookie withheld' : 'Cookie auto-attached'}</span>
            </div>
            <div className="pane__body">
              <PacketTimeline idle={!csrfTriggered} steps={[
                { direction: 'request', label: 'Cross-site POST', headers: [
                  { name: 'Origin', value: 'https://evil-pizza.site' },
                  { name: 'Cookie', value: isHardened ? 'Withheld by SameSite=Lax' : 'CampusHub session attached' },
                ] },
                { direction: 'response', label: !csrfTriggered ? 'Awaiting submission' : isHardened ? '403 Forbidden' : '200 OK' },
              ]} />

              <CodeDiffView
                title="src/middleware/session.ts"
                lines={
                  isHardened
                    ? [
                        { lineNumber: 1, code: 'Set-Cookie: campushub_sid=...; HttpOnly; Secure; SameSite=Lax', state: 'fixed' },
                        { lineNumber: 2, code: 'if (req.headers.origin !== "https://campushub.edu") return res.status(403).end();', state: 'fixed' },
                      ]
                    : [
                        { lineNumber: 1, code: 'Set-Cookie: campushub_sid=...; Path=/  // No SameSite protection', state: 'bug' },
                        { lineNumber: 2, code: '// No Origin or CSRF token check on POST /api/email', state: 'bug' },
                      ]
                }
              />
            </div>
          </DevTools>
        </BrowserWorkbench>
      )}
    </StudioShell>
  );
}
