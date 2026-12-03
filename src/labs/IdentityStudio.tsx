import { useEffect, useState } from 'react';
import { BrowserWorkbench, DevTools, HashFingerprint, PacketTimeline } from '../components/BrowserWorkbench';
import { StudioFilm } from '../components/StudioFilm';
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
  const [secure, setSecure] = useState(true);
  const [sameSite, setSameSite] = useState<'None' | 'Lax'>('None');
  const [authStrategy, setAuthStrategy] = useState<'jwt' | 'session'>('jwt');
  const [loggedOutOnPhone, setLoggedOutOnPhone] = useState(false);
  const [xssCookieCheck, setXssCookieCheck] = useState(false);
  const [realApiLog, setRealApiLog] = useState<string | null>(null);

  // Sub-lab 3: AuthN vs AuthZ (IDOR)
  const [requestedId, setRequestedId] = useState('104');

  const isHardened = mode === 'hardened';

  useEffect(() => {
    setHttpOnly(isHardened);
    setSameSite(isHardened ? 'Lax' : 'None');
    setAuthStrategy(isHardened ? 'session' : 'jwt');
    setSecure(true);
    setXssCookieCheck(false);
  }, [isHardened]);

  useEffect(() => {
    let active = true;
    async function compute() {
      if (!isHardened) {
        const start = performance.now();
        const a = await sha256Hex(pwMira);
        const durationMs = Number((performance.now() - start).toFixed(1));
        const b = await sha256Hex(pwRohan);
        if (!active) return;
        setHashState({ miraHash: a, rohanHash: b, durationMs, matched: a === b });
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
          visibleInJs ? 'YES' : 'NO'
        }`,
      );
    } catch {
      setRealApiLog('Could not reach /api/auth-demo. Run via Vite dev server or Cloudflare Pages.');
    }
  };

  const cookieAccepted = sameSite === 'Lax' || secure;
  const cookieValue = `campushub_sid=mira_9f4c2a; Path=/; Max-Age=1800${httpOnly ? '; HttpOnly' : ''}; SameSite=${sameSite}${secure ? '; Secure' : ''}`;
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
        { id: 'passwords', label: '1. Passwords & salts' },
        { id: 'cookies', label: '2. Cookies & sessions' },
        { id: 'idor', label: '3. Record ownership' },
      ]}
      activeTab={tab}
      onTabChange={setTab}
      whyAiBreaks="AI tutorials default to stateless JWTs in localStorage, forget per-user salts, and add requireAuth middleware without scoping database queries by req.user.id."
      verifyIn30s={meta.verifyIn30s}
      vivaQuestion={meta.vivaQuestion}
      vivaAnswer={meta.vivaAnswer}
      currentBoundaryIndex={2}
    >
      <StudioFilm title="The GPU Race &amp; The Ghost Laptop" duration="2:15" mediaPath="/media/identity/auth-boundaries" />
      {tab === 'passwords' && (
        <BrowserWorkbench traceFirstOnMobile title="Student accounts" path="/account/passwords">
          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">Compare two passwords</span>
              <span className={`pill ${isHardened ? 'pill--safe' : 'pill--danger'}`}>
                {isHardened ? 'Web Crypto PBKDF2 + Salt' : 'Unsalted SHA-256'}
              </span>
            </div>
            <div className="pane__body">
              <p>
                Mira and Rohan start with the same password. Change either input to see what the database would store.
              </p>

              <div className="bw-password-fields">
                <div className="field">
                  <label htmlFor="pw-mira">Mira’s password</label>
                  <input id="pw-mira" className="input mono" value={pwMira} onChange={e => setPwMira(e.target.value)} />
                </div>
                <div className="field">
                  <label htmlFor="pw-rohan">Rohan’s password</label>
                  <input id="pw-rohan" className="input mono" value={pwRohan} onChange={e => setPwRohan(e.target.value)} />
                </div>
              </div>

              <div className={`callout ${isHardened ? 'callout--safe' : 'callout--danger'}`}>
                {isHardened
                  ? 'PBKDF2 mixes in a different salt for each student and runs 60,000 iterations. The same password produces two distinct digests.'
                  : hashState.matched
                    ? 'The digests match bit for bit. Anyone who can read these rows can tell that the students share a password.'
                    : 'The digests differ. Without salts, any two students who reuse a password will still share the same digest.'}
              </div>
            </div>
          </section>

          <DevTools panel="Storage">
            <div className="pane__head">
              <span className="pane__title">Stored password digests</span>
              <span className="pill">Web Crypto · {isHardened ? 'PBKDF2' : 'SHA-256'}</span>
            </div>
            <div className="pane__body">
              <div className="bw-hashes">
                <HashFingerprint name="Mira" id={104} digest={hashState.miraHash} salt={isHardened ? 'salt_mira_9f21c8' : undefined} />
                <HashFingerprint name="Rohan" id={105} digest={hashState.rohanHash} salt={isHardened ? 'salt_rohan_4e80a1' : undefined} />
              </div>
              <p className="bw-hash-note">Each filled square is a 1 in the 256-bit digest.
                {' '}Mira’s hash took {hashState.durationMs < 0.1 ? '<0.1' : hashState.durationMs} ms.</p>
            </div>
          </DevTools>
        </BrowserWorkbench>
      )}

      {tab === 'cookies' && (
        <BrowserWorkbench traceFirstOnMobile title="Mira’s account" path="/account/session">
          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">Inspect a login session</span>
              <span className={`pill ${httpOnly && authStrategy === 'session' ? 'pill--safe' : 'pill--danger'}`}>
                {authStrategy === 'session' ? 'Server Session' : 'Stateless JWT'}
              </span>
            </div>
            <div className="pane__body">
              <div className="toggle-grid">
                <button
                  type="button"
                  className={`toggle-pill ${httpOnly ? 'is-on' : 'is-warn'}`}
                  aria-pressed={httpOnly}
                  onClick={() => setHttpOnly((v) => !v)}
                >
                  HttpOnly: {httpOnly ? 'ON' : 'OFF'}
                </button>
                <button type="button" className={`toggle-pill ${secure ? 'is-on' : 'is-warn'}`}
                  aria-pressed={secure} onClick={() => setSecure(value => !value)}>
                  Secure: {secure ? 'ON' : 'OFF'}
                </button>
                <button
                  type="button"
                  className={`toggle-pill ${sameSite === 'Lax' ? 'is-on' : 'is-warn'}`}
                  aria-pressed={sameSite === 'Lax'}
                  onClick={() => setSameSite((s) => (s === 'Lax' ? 'None' : 'Lax'))}
                >
                  SameSite: {sameSite}
                </button>
                <button
                  type="button"
                  className={`toggle-pill ${authStrategy === 'session' ? 'is-on' : 'is-warn'}`}
                  aria-pressed={authStrategy === 'session'}
                  onClick={() => setAuthStrategy((s) => (s === 'session' ? 'jwt' : 'session'))}
                >
                  Store: {authStrategy === 'session' ? 'Server Session Table' : 'Stateless JWT'}
                </button>
              </div>

              <div className="chip-row">
                <button
                  type="button"
                  className="btn btn--sm btn--danger"
                  onClick={() => setXssCookieCheck(true)}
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
                <div className={`callout ${!cookieAccepted || httpOnly ? 'callout--safe' : 'callout--danger'}`}>
                  {!cookieAccepted ? 'The simulated browser rejected this cookie. JavaScript has no cookie to read.'
                    : httpOnly ? 'HttpOnly hides this session cookie from document.cookie.'
                      : 'Page JavaScript can read the session cookie because HttpOnly is off.'}
                </div>
              )}

              {loggedOutOnPhone && (
                <div
                  className={`callout ${
                    !cookieAccepted || authStrategy === 'session' ? 'callout--safe' : 'callout--danger'
                  }`}
                >
                  {!cookieAccepted ? 'The browser never stored the cookie. The laptop has no session token.' : authStrategy === 'session'
                    ? 'Revoked immediately: Server deleted session row #9f4c. The copied laptop cookie now gets 401 Unauthorized.'
                    : 'STILL VALID FOR 23 HOURS: A stateless JWT only checks signature + exp. Logging out on her phone only cleared phone storage—the copied laptop token still reads Mira\'s grades.'}
                </div>
              )}

              <div className="callout callout--info">
                <strong>Live cookie endpoint</strong><p>Uses the studio mode. Inspect the actual cookie in your browser’s DevTools.</p>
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

          <DevTools panel="Application">
            <div className="pane__head">
              <span className="pane__title">Session handshake</span>
              <span className="pill">Simulated HTTPS</span>
            </div>
            <div className="pane__body">
              <PacketTimeline steps={[
                { direction: 'request', label: 'POST /api/login' },
                { direction: 'response', label: '200 OK', headers: [{ name: 'Set-Cookie', value: cookieValue }] },
              ]} />
              <div className="bw-cookie-jar">
                <table>
                  <caption>Cookie jar · campushub.edu</caption>
                  <thead><tr><th>Name</th><th>HttpOnly</th><th>Secure</th><th>SameSite</th></tr></thead>
                  <tbody>{cookieAccepted
                    ? <tr><td>campushub_sid</td><td>{httpOnly ? 'Yes' : 'No'}</td><td>{secure ? 'Yes' : 'No'}</td><td>{sameSite}</td></tr>
                    : <tr><td colSpan={4}>Cookie rejected. SameSite=None requires Secure.</td></tr>}
                  </tbody>
                </table>
              </div>
            </div>
          </DevTools>
        </BrowserWorkbench>
      )}

      {tab === 'idor' && (
        <BrowserWorkbench title="Student grades" path="/student/grades">
          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">Mira’s grade record</span>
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

          <DevTools panel="Sources">
            <div className="pane__head">
              <span className="pane__title">Record ownership check</span>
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
          </DevTools>
        </BrowserWorkbench>
      )}
    </StudioShell>
  );
}
