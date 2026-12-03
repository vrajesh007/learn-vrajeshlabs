import { useMemo, useState } from 'react';
import { StudioShell } from '../components/StudioShell';
import { StudioFilm } from '../components/StudioFilm';
import { BundleTreemap } from '../components/BundleTreemap';
import { GitHistory } from '../components/GitHistory';
import { IdeWorkbench } from '../components/IdeWorkbench';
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
      <StudioFilm title="Inside the dist/ Suitcase & The Typosquat Trap" mediaPath="/media/packaging/bundle-and-git" duration="2:15" />
      <IdeWorkbench tool="Build terminal" command={{ bundle: 'npm run build', git: 'git log --graph', lockfile: installCmd === 'ci' ? 'npm ci' : 'npm install' }[tab] ?? ''}>
        {tab === 'bundle' && <>
          <div className="bundle-workspace">
            <BundleTreemap stats={stats} />
            <aside className="ide-inspector">
              <div className="ide-meta">Build configuration</div>
              <div className="build-switches">
                {[
                  { title: 'Rich editor', value: eagerEditor, choices: ['Lazy import', 'Eager import'], toggle: () => setEagerEditor(v => !v) },
                  { title: 'Icon imports', value: barrelIcons, choices: ['Named imports', 'Whole library'], toggle: () => setBarrelIcons(v => !v) },
                  { title: 'Date locales', value: momentLocales, choices: ['Native Intl', 'Bundle all locales'], toggle: () => setMomentLocales(v => !v) },
                  { title: 'VITE_DB_SECRET', value: exposedViteSecret, choices: ['Server only', 'In public bundle'], toggle: () => setExposedViteSecret(v => !v) },
                ].map(control => <button type="button" key={control.title} aria-pressed={control.value} onClick={control.toggle}>
                  <span><b>{control.title}</b><small>{control.choices[Number(control.value)]}</small></span>
                  <i aria-hidden="true" />
                </button>)}
              </div>
              <div className="ide-statline"><span>Estimated 3G load</span><strong>{stats.load3gSec} s</strong></div>
            </aside>
          </div>
          <section className="bundle-source" aria-label="Public bundle source">
            <div className="bundle-source__bar">
              <span>dist/assets/index-8a92c.js</span>
              <strong className={exposedViteSecret ? 'has-match' : ''}>{exposedViteSecret ? '1 exposed secret' : '0 exposed secrets'}</strong>
            </div>
            <div className="bundle-source__code">
              <span className="bundle-source__gutter" aria-hidden="true">1</span>
              <code>const e="/api/timetable",n=Object.freeze(&#123;base:e&#125;);{exposedViteSecret && <>const t=<mark>"postgres://admin:AU_PROD_991@db.campushub.internal/main"</mark>;</>}export&#123;n as config&#125;;</code>
            </div>
            <p>{exposedViteSecret ? 'Vite inlines the prefixed value at build time. Every browser receives the literal string, even when Git ignores .env.' : 'Only public configuration reaches the browser. The database credential stays on the server.'}</p>
          </section>
        </>}

        {tab === 'lockfile' && (
          <div className="pr-workspace">
            <section className="pr-editor">
              <div className="ide-section-head"><h2>Dependency resolution</h2></div>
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
              <div className="pr-thread" aria-live="polite">
                <span className="ide-meta">Install output</span>
                <h3>{installCmd === 'ci' ? 'Pinned dependency tree' : 'Unverified dependency'}</h3>
                <p>{installCmd === 'ci'
                  ? 'npm ci checks the lockfile against the manifest and verifies downloaded packages against their recorded integrity hashes.'
                  : 'The AI suggested “lodas-utils” in place of lodash. Its postinstall script can access local credentials during installation.'}</p>
              </div>
            </section>
            <aside className="ide-inspector">
              <div className="ide-meta">Install strategy</div>
              <h3>Two laptops, two weeks apart</h3>
              <p>Without a committed lockfile, two teammates can resolve different versions from the same caret range.</p>
              <div className="pr-actions">
                <button type="button" className={`ide-action ${installCmd === 'install' ? '' : 'ide-action--secondary'}`}
                  aria-pressed={installCmd === 'install'} onClick={() => setInstallCmd('install')}>Unpinned npm install + AI suggestion</button>
                <button type="button" className={`ide-action ${installCmd === 'ci' ? '' : 'ide-action--secondary'}`}
                  aria-pressed={installCmd === 'ci'} onClick={() => setInstallCmd('ci')}>Committed lockfile + npm ci + verify registry</button>
              </div>
            </aside>
          </div>
        )}

        {tab === 'git' && <GitHistory key={mode} hardened={isHardened} />}
      </IdeWorkbench>
    </StudioShell>
  );
}
