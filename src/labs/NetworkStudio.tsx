import { useMemo, useState } from 'react';
import { StudioShell } from '../components/StudioShell';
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
        `BLOCKED BY CHROME CORS (${probeTarget.label}): Open DevTools -> Network tab to see the real OPTIONS preflight and server 200 response that Chrome hid from JS!`,
      );
    }
  };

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
      {tab === 'cors' && (
        <div className="studio-split">
          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">Cross-Origin Request Builder</span>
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
                <strong>Real Chrome DevTools Probe ({probeTarget.label}):</strong>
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

          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">X-Ray: Packet Sequence</span>
              <span className="pill">
                {corsResult.preflightTriggered ? 'OPTIONS Preflight + GET' : 'Simple GET'}
              </span>
            </div>
            <div className="pane__body">
              <div className="packet-track">
                {corsResult.preflightTriggered && (
                  <div className="packet-hop">
                    <div className="packet-hop__head">
                      <span>1. Browser -&gt; Server (Preflight)</span>
                      <span>OPTIONS /api/timetable</span>
                    </div>
                    <div className="packet-hop__code">
                      {`Origin: ${callerOrigin}\nAccess-Control-Request-Method: GET\nAccess-Control-Request-Headers: X-Campus-Client`}
                    </div>
                  </div>
                )}

                <div className="packet-hop">
                  <div className="packet-hop__head">
                    <span>{corsResult.preflightTriggered ? '2' : '1'}. Server Executed &amp; Replied</span>
                    <span>HTTP 200 OK</span>
                  </div>
                  <div className="packet-hop__code">
                    {`Access-Control-Allow-Origin: ${corsResult.responseAcaoHeader}\n${
                      !isHardened && includeCreds ? 'Access-Control-Allow-Credentials: true\n' : ''
                    }Vary: Origin`}
                  </div>
                </div>

                <div
                  className={`packet-hop ${
                    corsResult.browserAllowedJsRead ? 'packet-hop--safe' : 'packet-hop--danger'
                  }`}
                >
                  <div className="packet-hop__head">
                    <span>{corsResult.preflightTriggered ? '3' : '2'}. Browser Enforcement</span>
                    <span>{corsResult.browserAllowedJsRead ? 'ALLOWED' : 'BLOCKED'}</span>
                  </div>
                  <div className="packet-hop__code">{corsResult.explanation}</div>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {tab === 'csrf' && (
        <div className="studio-split">
          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">Two-Tab Attack: Mira Visits evil-pizza.site</span>
              <span className={`pill ${isHardened ? 'pill--safe' : 'pill--danger'}`}>
                {isHardened ? 'SameSite=Lax + CSRF Token' : 'SameSite=None, No Token'}
              </span>
            </div>
            <div className="pane__body">
              <p>
                Mira is logged into <strong>campushub.edu</strong> in Tab 1. In Tab 2 she clicks a
                &quot;Free Campus Pizza&quot; link containing a hidden auto-submitting{' '}
                <code>&lt;form method=&quot;POST&quot; action=&quot;https://campushub.edu/api/email&quot;&gt;</code>.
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

          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">X-Ray: Forged Cross-Site Request</span>
              <span className="pill">{isHardened ? 'Cookie withheld' : 'Cookie auto-attached'}</span>
            </div>
            <div className="pane__body">
              <div className="packet-track">
                <div className={`packet-hop ${isHardened ? 'packet-hop--safe' : 'packet-hop--danger'}`}>
                  <div className="packet-hop__head">
                    <span>POST https://campushub.edu/api/email</span>
                    <span>Origin: https://evil-pizza.site</span>
                  </div>
                  <div className="packet-hop__code">
                    {isHardened
                      ? 'Cookie: (withheld by SameSite=Lax)\nX-CSRF-Token: (missing)\nBody: email=attacker@evil.site'
                      : 'Cookie: campushub_sid=mira_live_session  <-- sent automatically!\nBody: email=attacker@evil.site'}
                  </div>
                </div>
              </div>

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
          </section>
        </div>
      )}
    </StudioShell>
  );
}
