import { useEffect, useState } from 'react';
import { StudioShell } from '../components/StudioShell';
import { CodeDiffView } from '../components/CodeDiffView';
import { BOUNDARIES } from '../data/curriculum';
import { derivePbkdf2Hex, sha256Hex } from '../lib/engines';

const meta = BOUNDARIES[2];

const STUDENT_RECORDS: Record<string, { name: string; gpa: string; courses: string }> = {
  '104': { name: 'Mira Shah (You)', gpa: '3.74', courses: 'CS204: A, CS301: A-, MA202: B+' },
  '105': { name: 'Rohan Mehta (Other student)', gpa: '3.92', courses: 'CS204: A+, CS301: A, EE210: A' },
  '106': { name: 'Aanya Patel (Other student)', gpa: '3.48', courses: 'CS204: B+, CS301: A-, HS102: A' },
};

export function IdentityStudio() {
  const [mode, setMode] = useState<'vulnerable' | 'hardened'>('vulnerable');
  const [tab, setTab] = useState('passwords');

  // Sub-lab 1: Real Web Crypto PBKDF2
  const [pwMira, setPwMira] = useState('campus2026!');
  const [pwRohan, setPwRohan] = useState('campus2026!');
  const [hashState, setHashState] = useState({
    miraHash: 'computing...',
    rohanHash: 'computing...',
    durationMs: 0,
    matched: false,
  });

  // Sub-lab 2: Cookies, Sessions & JWT + Real /api/auth-demo
  const [httpOnly, setHttpOnly] = useState(false);
  const [sameSite, setSameSite] = useState<'None' | 'Lax'>('None');
  const [authStrategy, setAuthStrategy] = useState<'jwt' | 'session'>('jwt');
  const [loggedOutOnPhone, setLoggedOutOnPhone] = useState(false);
  const [xssCookieCheck, setXssCookieCheck] = useState<string | null>(null);
  const [realApiLog, setRealApiLog] = useState<string | null>(null);

  // Sub-lab 3: AuthN vs AuthZ (IDOR)
  const [requestedId, setRequestedId] = useState('104');

  const isHardened = mode === 'hardened';

  useEffect(() => {
    setHttpOnly(isHardened);
    setSameSite(isHardened ? 'Lax' : 'None');
    setAuthStrategy(isHardened ? 'session' : 'jwt');
    setXssCookieCheck(null);
  }, [isHardened]);

  useEffect(() => {
    let active = true;
    async function compute() {
      if (!isHardened) {
        const [a, b] = await Promise.all([sha256Hex(pwMira), sha256Hex(pwRohan)]);
        if (!active) return;
        setHashState({ miraHash: a, rohanHash: b, durationMs: 0.2, matched: a === b });
      } else {
        const [a, b] = await Promise.all([
          derivePbkdf2Hex(pwMira, 'salt_mira_9f21c8', 60_000),
          derivePbkdf2Hex(pwRohan, 'salt_rohan_4e80a1', 60_000),
        ]);
        if (!active) return;
        setHashState({
          miraHash: a.hex,
          rohanHash: b.hex,
          durationMs: a.durationMs,
          matched: a.hex === b.hex,
        });
      }
    }
    compute();
    return () => {
      active = false;
    };
  }, [pwMira, pwRohan, isHardened]);

  const callRealAuthDemo = async (method: 'POST' | 'GET') => {
    const endpoint =
      method === 'POST'
        ? `/api/auth-demo?mode=${isHardened ? 'hardened' : 'vulnerable'}`
        : '/api/auth-demo';
    try {
      const res = await fetch(endpoint, { method, credentials: 'include' });
      const data = await res.json();
      const visibleInJs = document.cookie.includes('campushub_demo_sid');
      setRealApiLog(
        `${method} ${endpoint} -> HTTP ${res.status}\nSet-Cookie: ${
          data.setCookieHeader ?? '(none)'
        }\nServer received cookie: ${data.receivedCookie ?? '(none)'}\ndocument.cookie sees campushub_demo_sid? ${
          visibleInJs ? 'YES (exposed to JS!)' : 'NO (hidden by HttpOnly)'
        }`,
      );
    } catch {
      setRealApiLog('Could not reach /api/auth-demo. Run via Vite dev server or Cloudflare Pages.');
    }
  };

  const targetRecord = STUDENT_RECORDS[requestedId] ?? STUDENT_RECORDS['104'];
  const idorBlocked = isHardened && requestedId !== '104';

  return (
    <StudioShell
      badge="Boundary 03 / 07 · AuthN & AuthZ"
      title={meta.title}
      subtitle={meta.subtitle}
      mode={mode}
      onModeChange={setMode}
      tabs={[
        { id: 'passwords', label: '1. Real PBKDF2 Hashing & Salts' },
        { id: 'cookies', label: '2. Cookies, Sessions & DevTools' },
        { id: 'idor', label: '3. AuthN vs AuthZ (IDOR)' },
      ]}
      activeTab={tab}
      onTabChange={setTab}
      whyAiBreaks="AI tutorials default to stateless JWTs in localStorage, forget per-user salts, and add requireAuth middleware without scoping database queries by req.user.id."
      verifyIn30s={meta.verifyIn30s}
      vivaQuestion={meta.vivaQuestion}
      vivaAnswer={meta.vivaAnswer}
      currentBoundaryIndex={2}
    >
      {tab === 'passwords' && (
        <div className="studio-split">
          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">Two Students Pick the Same Password</span>
              <span className={`pill ${isHardened ? 'pill--safe' : 'pill--danger'}`}>
                {isHardened ? 'Web Crypto PBKDF2 + Salt' : 'Fast Unsalted SHA-256'}
              </span>
            </div>
            <div className="pane__body">
              <p>
                Type any password below. Your browser executes real <code>crypto.subtle</code>{' '}
                cryptography live. Watch what happens when Mira and Rohan choose the same password.
              </p>

              <div className="field">
                <label htmlFor="pw-mira">Mira&apos;s password</label>
                <input
                  id="pw-mira"
                  className="input mono"
                  value={pwMira}
                  onChange={(e) => setPwMira(e.target.value)}
                />
              </div>
              <div className="field">
                <label htmlFor="pw-rohan">Rohan&apos;s password</label>
                <input
                  id="pw-rohan"
                  className="input mono"
                  value={pwRohan}
                  onChange={(e) => setPwRohan(e.target.value)}
                />
              </div>

              <div className={`callout ${hashState.matched ? 'callout--danger' : 'callout--safe'}`}>
                {hashState.matched
                  ? 'LEAK: Both database rows hold the exact same hash. An attacker who cracks one immediately knows every other student sharing that password—and fast SHA-256 lets GPUs test billions per second.'
                  : 'SAFE: Even with identical passwords, unique random salts produce completely different PBKDF2 outputs, and 60,000+ iterations slow offline brute-force dramatically.'}
              </div>
            </div>
          </section>

          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">X-Ray: Stored Database Rows (Live Web Crypto)</span>
              <span className="pill">{hashState.durationMs}ms / hash</span>
            </div>
            <div className="pane__body">
              <div className="packet-track">
                <div className={`packet-hop ${hashState.matched ? 'packet-hop--danger' : 'packet-hop--safe'}`}>
                  <div className="packet-hop__head">
                    <span>student: mira (id=104)</span>
                    <span>{isHardened ? 'salt_mira_9f21c8' : 'no salt'}</span>
                  </div>
                  <div className="packet-hop__code">{hashState.miraHash}</div>
                </div>

                <div className={`packet-hop ${hashState.matched ? 'packet-hop--danger' : 'packet-hop--safe'}`}>
                  <div className="packet-hop__head">
                    <span>student: rohan (id=105)</span>
                    <span>{isHardened ? 'salt_rohan_4e80a1' : 'no salt'}</span>
                  </div>
                  <div className="packet-hop__code">{hashState.rohanHash}</div>
                </div>
              </div>
            </div>
          </section>
        </div>
      )}

      {tab === 'cookies' && (
        <div className="studio-split">
          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">Session, Cookie &amp; Logout Simulator</span>
              <span className={`pill ${httpOnly && authStrategy === 'session' ? 'pill--safe' : 'pill--danger'}`}>
                {authStrategy === 'session' ? 'Server Session' : 'Stateless JWT'}
              </span>
            </div>
            <div className="pane__body">
              <div className="toggle-grid">
                <button
                  type="button"
                  className={`toggle-pill ${httpOnly ? 'is-on' : 'is-warn'}`}
                  onClick={() => setHttpOnly((v) => !v)}
                >
                  HttpOnly: {httpOnly ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  className={`toggle-pill ${sameSite === 'Lax' ? 'is-on' : 'is-warn'}`}
                  onClick={() => setSameSite((s) => (s === 'Lax' ? 'None' : 'Lax'))}
                >
                  SameSite: {sameSite}
                </button>
                <button
                  type="button"
                  className={`toggle-pill ${authStrategy === 'session' ? 'is-on' : 'is-warn'}`}
                  onClick={() => setAuthStrategy((s) => (s === 'session' ? 'jwt' : 'session'))}
                >
                  Store: {authStrategy === 'session' ? 'Server Session Table' : 'Stateless JWT'}
                </button>
              </div>

              <div className="chip-row">
                <button
                  type="button"
                  className="btn btn--sm btn--danger"
                  onClick={() =>
                    setXssCookieCheck(
                      httpOnly
                        ? 'Blocked: document.cookie returned "" — HttpOnly prevents JS from ever reading the session ID.'
                        : 'STOLEN: document.cookie returned "campushub_sid=mira_live_9f4c"! Any third-party script or XSS can exfiltrate it.',
                    )
                  }
                >
                  Run XSS: document.cookie
                </button>
                <button
                  type="button"
                  className="btn btn--sm"
                  onClick={() => setLoggedOutOnPhone((v) => !v)}
                >
                  {loggedOutOnPhone ? 'Reset Phone Logout' : 'Sign Out on Phone -> Test Laptop Token'}
                </button>
              </div>

              {xssCookieCheck && (
                <div className={`callout ${httpOnly ? 'callout--safe' : 'callout--danger'}`}>
                  {xssCookieCheck}
                </div>
              )}

              {loggedOutOnPhone && (
                <div
                  className={`callout ${
                    authStrategy === 'session' ? 'callout--safe' : 'callout--danger'
                  }`}
                >
                  {authStrategy === 'session'
                    ? 'Revoked immediately: Server deleted session row #9f4c. The copied laptop cookie now gets 401 Unauthorized.'
                    : 'STILL VALID FOR 23 HOURS: A stateless JWT only checks signature + exp. Logging out on her phone only cleared phone storage—the copied laptop token still reads Mira\'s grades.'}
                </div>
              )}

              <div className="callout callout--info">
                <strong>Real Chrome DevTools Cookie Endpoint:</strong>
                <div className="chip-row" style={{ marginTop: '0.55rem' }}>
                  <button type="button" className="btn btn--sm btn--primary" onClick={() => callRealAuthDemo('POST')}>
                    POST /api/auth-demo ({isHardened ? 'Hardened' : 'Vulnerable'})
                  </button>
                  <button type="button" className="btn btn--sm" onClick={() => callRealAuthDemo('GET')}>
                    GET /api/auth-demo (Inspect Cookie)
                  </button>
                </div>
                {realApiLog && (
                  <pre className="mono" style={{ marginTop: '0.6rem', whiteSpace: 'pre-wrap', fontSize: '0.78rem' }}>
                    {realApiLog}
                  </pre>
                )}
              </div>
            </div>
          </section>

          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">X-Ray: Set-Cookie Header</span>
              <span className="pill">HTTP Response</span>
            </div>
            <div className="pane__body">
              <div className="packet-track">
                <div className={`packet-hop ${httpOnly && sameSite === 'Lax' ? 'packet-hop--safe' : 'packet-hop--danger'}`}>
                  <div className="packet-hop__head">
                    <span>POST /api/login -&gt; 200 OK</span>
                    <span>Response Header</span>
                  </div>
                  <div className="packet-hop__code">
                    {`Set-Cookie: campushub_sid=mira_9f4c2a; Path=/; Max-Age=1800${
                      httpOnly ? '; HttpOnly' : ''
                    }; SameSite=${sameSite}${isHardened ? '; Secure' : ''}`}
                  </div>
                </div>
              </div>

              <CodeDiffView
                title="Why each cookie attribute matters"
                lines={[
                  { lineNumber: 1, code: 'HttpOnly      // Hides cookie from document.cookie (defeats XSS token theft)', state: httpOnly ? 'fixed' : 'bug' },
                  { lineNumber: 2, code: 'Secure        // Sent only over HTTPS (blocks coffee-shop Wi-Fi sniffing)', state: isHardened ? 'fixed' : 'bug' },
                  { lineNumber: 3, code: 'SameSite=Lax  // Withholds cookie on cross-site POST forms (blocks CSRF)', state: sameSite === 'Lax' ? 'fixed' : 'bug' },
                  { lineNumber: 4, code: 'Server lookup // Lets logout revoke stolen sessions immediately', state: authStrategy === 'session' ? 'fixed' : 'bug' },
                ]}
              />
            </div>
          </section>
        </div>
      )}

      {tab === 'idor' && (
        <div className="studio-split">
          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">Logged in as Mira (studentId = 104)</span>
              <span className={`pill ${idorBlocked || requestedId === '104' ? 'pill--safe' : 'pill--danger'}`}>
                {idorBlocked ? '403 Forbidden' : requestedId === '104' ? 'Own Record' : '200 OK · IDOR Leak!'}
              </span>
            </div>
            <div className="pane__body">
              <p>
                Mira has a genuine, valid login cookie (<strong>AuthN passed</strong>). Now tamper
                with the URL parameter to request another student&apos;s grades:
              </p>

              <div className="chip-row">
                {(['104', '105', '106'] as const).map((id) => (
                  <button
                    key={id}
                    type="button"
                    className={`btn btn--sm ${requestedId === id ? 'btn--primary' : ''}`}
                    onClick={() => setRequestedId(id)}
                  >
                    GET /api/grades?studentId={id}
                  </button>
                ))}
              </div>

              <div className={`callout ${idorBlocked ? 'callout--safe' : requestedId === '104' ? 'callout--info' : 'callout--danger'}`}>
                {idorBlocked ? (
                  <>
                    <strong>403 Forbidden:</strong> Server compared <code>session.userId (104)</code>{' '}
                    against <code>requestedId ({requestedId})</code> and refused access.
                  </>
                ) : (
                  <>
                    <strong>HTTP 200 OK — Returned:</strong> {targetRecord.name} · GPA{' '}
                    {targetRecord.gpa} ({targetRecord.courses})
                  </>
                )}
              </div>
            </div>
          </section>

          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">X-Ray: Missing Ownership Check</span>
              <span className="pill">{isHardened ? 'Scoped by session.userId' : 'Unscoped query'}</span>
            </div>
            <div className="pane__body">
              <CodeDiffView
                title="src/routes/grades.ts"
                lines={
                  isHardened
                    ? [
                        { lineNumber: 1, code: 'app.get("/api/grades", requireAuth, async (req, res) => {' },
                        { lineNumber: 2, code: '  const targetId = String(req.query.studentId);' },
                        { lineNumber: 3, code: '  if (req.user.role !== "faculty" && req.user.id !== targetId) {', state: 'fixed' },
                        { lineNumber: 4, code: '    return res.status(403).json({ error: "Forbidden" });', state: 'fixed' },
                        { lineNumber: 5, code: '  }', state: 'fixed' },
                        { lineNumber: 6, code: '  return res.json(await db.getGrades(targetId));' },
                        { lineNumber: 7, code: '});' },
                      ]
                    : [
                        { lineNumber: 1, code: 'app.get("/api/grades", requireAuth, async (req, res) => {' },
                        { lineNumber: 2, code: '  // BUG: requireAuth only checked Mira is logged in (AuthN)!' },
                        { lineNumber: 3, code: '  const grades = await db.getGrades(req.query.studentId);', state: 'bug' },
                        { lineNumber: 4, code: '  return res.json(grades);' },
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
