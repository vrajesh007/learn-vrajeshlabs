import { useMemo, useState } from 'react';
import { StudioShell } from '../components/StudioShell';
import { CodeDiffView } from '../components/CodeDiffView';
import { BOUNDARIES } from '../data/curriculum';
import { computeBundleStats } from '../lib/engines';

const meta = BOUNDARIES[5];

export function PackagingStudio() {
  const [mode, setMode] = useState<'vulnerable' | 'hardened'>('vulnerable');
  const [tab, setTab] = useState('bundle');

  const [eagerEditor, setEagerEditor] = useState(true);
  const [barrelIcons, setBarrelIcons] = useState(true);
  const [momentLocales, setMomentLocales] = useState(true);
  const [exposedViteSecret, setExposedViteSecret] = useState(true);
  const [installCmd, setInstallCmd] = useState<'install' | 'ci'>('install');

  const isHardened = mode === 'hardened';

  const applyGlobalMode = (next: 'vulnerable' | 'hardened') => {
    setMode(next);
    const bad = next === 'vulnerable';
    setEagerEditor(bad);
    setBarrelIcons(bad);
    setMomentLocales(bad);
    setExposedViteSecret(bad);
    setInstallCmd(bad ? 'install' : 'ci');
  };

  const stats = useMemo(
    () =>
      computeBundleStats({
        eagerEditor,
        barrelIcons,
        momentLocales,
        exposedViteSecret,
      }),
    [eagerEditor, barrelIcons, momentLocales, exposedViteSecret],
  );

  return (
    <StudioShell
      badge="Boundary 06 / 07 · Supply Chain & Build"
      title={meta.title}
      subtitle={meta.subtitle}
      mode={mode}
      onModeChange={applyGlobalMode}
      tabs={[
        { id: 'bundle', label: '1. Bundle Treemap & .env Leak' },
        { id: 'lockfile', label: '2. package-lock.json & Supply Chain' },
        { id: 'git', label: '3. Git Discipline With AI' },
      ]}
      activeTab={tab}
      onTabChange={setTab}
      whyAiBreaks="AI installs bloated or hallucinated npm packages, writes wildcard barrel imports that kill tree-shaking, prefixes server secrets with VITE_, and dumps 40 mixed files into one commit."
      verifyIn30s={meta.verifyIn30s}
      vivaQuestion={meta.vivaQuestion}
      vivaAnswer={meta.vivaAnswer}
      currentBoundaryIndex={5}
    >
      {tab === 'bundle' && (
        <div className="studio-split">
          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">Toggle Build &amp; Env Decisions</span>
              <span className={`pill ${stats.leakedSecretInDist ? 'pill--danger' : 'pill--safe'}`}>
                {stats.totalKb} KB · {stats.load3gSec}s on 3G
              </span>
            </div>
            <div className="pane__body">
              <div className="toggle-grid">
                <button
                  type="button"
                  className={`toggle-pill ${eagerEditor ? 'is-warn' : 'is-on'}`}
                  onClick={() => setEagerEditor((v) => !v)}
                >
                  Eager Rich Editor: {eagerEditor ? 'ON (+348KB)' : 'Lazy (0KB)'}
                </button>
                <button
                  type="button"
                  className={`toggle-pill ${barrelIcons ? 'is-warn' : 'is-on'}`}
                  onClick={() => setBarrelIcons((v) => !v)}
                >
                  import * as Icons: {barrelIcons ? 'ON (+214KB)' : 'Tree-shaken (6KB)'}
                </button>
                <button
                  type="button"
                  className={`toggle-pill ${momentLocales ? 'is-warn' : 'is-on'}`}
                  onClick={() => setMomentLocales((v) => !v)}
                >
                  moment + locales: {momentLocales ? 'ON (+286KB)' : 'Native Intl (0KB)'}
                </button>
                <button
                  type="button"
                  className={`toggle-pill ${exposedViteSecret ? 'is-warn' : 'is-on'}`}
                  onClick={() => setExposedViteSecret((v) => !v)}
                >
                  VITE_DB_SECRET in .env: {exposedViteSecret ? 'LEAKED' : 'Server-only'}
                </button>
              </div>

              <div className={`callout ${stats.leakedSecretInDist ? 'callout--danger' : 'callout--safe'}`}>
                {stats.leakedSecretInDist
                  ? 'CRITICAL SECRET LEAK: Vite statically replaced import.meta.env.VITE_DB_SECRET with the literal secret string inside public dist/assets/index.js—even though .env is in .gitignore!'
                  : 'Clean dist/ output: Zero server secrets compiled into public browser assets.'}
              </div>

              <CodeDiffView
                title="dist/assets/index-8a92c.js (Served to every browser)"
                badge={stats.leakedSecretInDist ? 'Secret exposed!' : 'Clean'}
                lines={
                  stats.leakedSecretInDist
                    ? [
                        { lineNumber: 1, code: 'const t = "postgres://admin:AU_PROD_991@db.campushub.internal/main";', state: 'bug' },
                        { lineNumber: 2, code: '// ^ Compiled directly from VITE_DB_SECRET during npm run build!' },
                      ]
                    : [
                        { lineNumber: 1, code: 'const apiBase = "/api/timetable"; // Only public config reaches dist/', state: 'fixed' },
                      ]
                }
              />
            </div>
          </section>

          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">X-Ray: Proportional dist/ Bundle Treemap</span>
              <span className="pill">{stats.totalKb} KB total</span>
            </div>
            <div className="pane__body">
              <div className="treemap">
                {stats.chunks
                  .filter((c) => c.kb > 0)
                  .map((chunk) => {
                    const basis = Math.max(18, Math.round((chunk.kb / Math.max(1, stats.totalKb)) * 100));
                    return (
                      <div
                        key={chunk.id}
                        className={`treemap-block treemap-block--${chunk.status}`}
                        style={{ flex: `${basis} 1 ${Math.max(130, basis * 3)}px` }}
                      >
                        <div className="mono" style={{ fontSize: '0.78rem', color: 'var(--ink)' }}>
                          {chunk.label}
                        </div>
                        <strong className="mono" style={{ fontSize: '1.05rem', color: 'var(--ink)' }}>
                          {chunk.kb} KB
                        </strong>
                        <span style={{ fontSize: '0.78rem', color: 'var(--ink-2)' }}>{chunk.note}</span>
                      </div>
                    );
                  })}
              </div>
            </div>
          </section>
        </div>
      )}

      {tab === 'lockfile' && (
        <div className="studio-split">
          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">npm Resolution &amp; Hallucinated Packages</span>
              <span className={`pill ${installCmd === 'ci' ? 'pill--safe' : 'pill--danger'}`}>
                {installCmd === 'ci' ? 'npm ci (Pinned Lockfile)' : 'npm install (Floating ^)'}
              </span>
            </div>
            <div className="pane__body">
              <p>
                Two teammates run install two weeks apart. With floating caret ranges (<code>^</code>)
                and no lockfile discipline, Teammate B gets a different minor version—or installs a
                typosquatted AI-suggested package running a malicious <code>postinstall</code> script.
              </p>

              <div className="chip-row">
                <button
                  type="button"
                  className={`btn btn--sm ${installCmd === 'install' ? 'btn--danger' : ''}`}
                  onClick={() => setInstallCmd('install')}
                >
                  Unpinned npm install + AI suggestion
                </button>
                <button
                  type="button"
                  className={`btn btn--sm ${installCmd === 'ci' ? 'btn--safe' : ''}`}
                  onClick={() => setInstallCmd('ci')}
                >
                  Committed lockfile + npm ci + verify registry
                </button>
              </div>

              <div className={`callout ${installCmd === 'ci' ? 'callout--safe' : 'callout--danger'}`}>
                {installCmd === 'ci'
                  ? 'Reproducible build: npm ci installs exact SHA-512 integrity hashes from package-lock.json and rejects drift in CI.'
                  : 'Supply-chain risk: AI hallucinated "lodas-utils" (typosquat of lodash). Its postinstall script reads ~/.ssh and .env during npm install before you even start the app.'}
              </div>
            </div>
          </section>

          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">X-Ray: package.json vs. package-lock.json</span>
              <span className="pill">Supply chain</span>
            </div>
            <div className="pane__body">
              <CodeDiffView
                title={installCmd === 'ci' ? 'package-lock.json (Verified)' : 'AI-suggested package.json diff'}
                lines={
                  installCmd === 'ci'
                    ? [
                        { lineNumber: 1, code: '"integrity": "sha512-v2kDEe57lecTulaDIuNTPy3Ry4gLGJ6Z1O3vE1krgX...",', state: 'fixed' },
                        { lineNumber: 2, code: '// CI runs: npm ci --ignore-scripts (only approved native scripts run)', state: 'fixed' },
                      ]
                    : [
                        { lineNumber: 1, code: '"dependencies": {' },
                        { lineNumber: 2, code: '  "lodas-utils": "^1.0.4",  // Typosquat! 14 downloads, runs postinstall', state: 'bug' },
                        { lineNumber: 3, code: '  "date-parser": "*"        // Unpinned wildcard drifts across laptops', state: 'bug' },
                        { lineNumber: 4, code: '}' },
                      ]
                }
              />
            </div>
          </section>
        </div>
      )}

      {tab === 'git' && (
        <div className="studio-split">
          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">Git History When Vibe-Coding</span>
              <span className={`pill ${isHardened ? 'pill--safe' : 'pill--danger'}`}>
                {isHardened ? 'Atomic Branches + Revertable' : 'Monolithic Commit on main'}
              </span>
            </div>
            <div className="pane__body">
              <p>
                When an AI agent touches 35 files at once and you commit directly to <code>main</code>,
                a single auth regression forces you to throw away hours of unrelated UI work—and
                accidentally committed <code>.env</code> secrets stay in Git history forever even
                after you delete the file.
              </p>

              <div className="metric-row">
                <div className="metric-box">
                  <div className="metric-box__label">Safe Rollback Command</div>
                  <div className="metric-box__val mono" style={{ fontSize: '0.9rem' }}>
                    {isHardened ? 'git revert a91f2c' : 'Impossible cleanly'}
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-box__label">.env in Git History</div>
                  <div
                    className={`metric-box__val ${
                      isHardened ? 'metric-box__val--safe' : 'metric-box__val--danger'
                    }`}
                  >
                    {isHardened ? '0 secrets' : 'EXPOSED FOREVER'}
                  </div>
                </div>
              </div>
            </div>
          </section>

          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">X-Ray: Commit Graph</span>
              <span className="pill">{isHardened ? '3 atomic PR commits' : '1 tangled commit'}</span>
            </div>
            <div className="pane__body">
              <div className="packet-track">
                {isHardened ? (
                  <>
                    <div className="packet-hop packet-hop--safe">
                      <div className="packet-hop__head">
                        <span>c1a80b · feat(auth): add HttpOnly session cookies + tests</span>
                        <span>branch: feat/auth</span>
                      </div>
                      <div className="packet-hop__code">3 files changed · CI passed · .env ignored</div>
                    </div>
                    <div className="packet-hop packet-hop--safe">
                      <div className="packet-hop__head">
                        <span>a91f2c · feat(export): add CSV grade export</span>
                        <span>branch: feat/export</span>
                      </div>
                      <div className="packet-hop__code">2 files changed · Bug found? Run git revert a91f2c in 10s</div>
                    </div>
                    <div className="packet-hop packet-hop--safe">
                      <div className="packet-hop__head">
                        <span>f44d01 · style(timetable): refine mobile spacing</span>
                        <span>branch: ui/mobile</span>
                      </div>
                      <div className="packet-hop__code">1 file changed · Unaffected when export is reverted</div>
                    </div>
                  </>
                ) : (
                  <div className="packet-hop packet-hop--danger">
                    <div className="packet-hop__head">
                      <span>9e220a · &quot;ai updates final v3&quot; (pushed straight to main)</span>
                      <span>41 files changed</span>
                    </div>
                    <div className="packet-hop__code">
                      Mixed auth rewrite + broken export + CSS tweaks + .env (contains GEMINI_API_KEY). Deleting .env in a later commit does NOT erase 9e220a—you must rotate the key immediately.
                    </div>
                  </div>
                )}
              </div>
            </div>
          </section>
        </div>
      )}
    </StudioShell>
  );
}
