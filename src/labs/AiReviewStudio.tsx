import { useState } from 'react';
import { StudioShell } from '../components/StudioShell';
import { CodeDiffView } from '../components/CodeDiffView';
import { BOUNDARIES } from '../data/curriculum';
import { PR_AUDITS } from '../data/prAudits';

const meta = BOUNDARIES[3];

export function AiReviewStudio() {
  const [selectedPrId, setSelectedPrId] = useState(PR_AUDITS[0].id);
  const [patchedIds, setPatchedIds] = useState<Record<string, boolean>>({});
  const [inspectedLine, setInspectedLine] = useState<number | null>(null);
  const [exploitRan, setExploitRan] = useState(false);

  const pr = PR_AUDITS.find((p) => p.id === selectedPrId) ?? PR_AUDITS[0];
  const isPatched = Boolean(patchedIds[pr.id]);

  const togglePatch = (nextPatched: boolean) => {
    setPatchedIds((prev) => ({ ...prev, [pr.id]: nextPatched }));
  };

  const activeAnnotation =
    pr.lines.find((l) => l.lineNumber === inspectedLine && l.isBuggy) ??
    pr.lines.find((l) => l.isBuggy);

  return (
    <StudioShell
      badge="Boundary 04 / 07 · Application & LLM Logic"
      title={meta.title}
      subtitle={meta.subtitle}
      mode={isPatched ? 'hardened' : 'vulnerable'}
      onModeChange={(next) => {
        togglePatch(next === 'hardened');
      }}
      tabs={PR_AUDITS.map((item) => ({
        id: item.id,
        label: `${item.prNumber} · ${item.title}`,
      }))}
      activeTab={pr.id}
      onTabChange={(id) => {
        setSelectedPrId(id);
        setInspectedLine(null);
        setExploitRan(false);
      }}
      whyAiBreaks="AI generates clean-looking code that passes a single manual happy-path click while hiding concurrency races, string-built SQL, missing AuthZ checks, and prompt injection."
      verifyIn30s={meta.verifyIn30s}
      vivaQuestion={meta.vivaQuestion}
      vivaAnswer={meta.vivaAnswer}
      currentBoundaryIndex={3}
    >
      <div className="studio-split">
        <section className="pane">
          <div className="pane__head">
            <span className="pane__title">{pr.prNumber}: {pr.title}</span>
            <span className={`pill ${isPatched ? 'pill--safe' : 'pill--danger'}`}>
              {isPatched ? 'Patched & Verified' : 'Flaws Unpatched'}
            </span>
          </div>
          <div className="pane__body">
            <div className="callout callout--info">
              <strong>Prompt the student gave AI:</strong> {pr.aiPromptUsed}
            </div>

            <p>
              <strong>Production symptom:</strong> {pr.symptom}
            </p>

            <div className="chip-row">
              <button
                type="button"
                className={`btn ${isPatched ? 'btn--safe' : 'btn--danger'}`}
                onClick={() => setExploitRan(true)}
              >
                {pr.exploitLabel}
              </button>
              <button
                type="button"
                className="btn btn--primary"
                onClick={() => togglePatch(!isPatched)}
              >
                {isPatched ? 'Revert to AI Original' : 'Apply Engineering Patch'}
              </button>
            </div>

            {exploitRan && (
              <div className={`callout ${isPatched ? 'callout--safe' : 'callout--danger'}`}>
                <strong>{isPatched ? 'Exploit Blocked:' : 'Exploit Succeeded:'}</strong>{' '}
                {isPatched ? pr.fixedOutcome : pr.vulnerableOutcome}
              </div>
            )}

            {activeAnnotation && (
              <div className="callout">
                <div className="mono" style={{ color: 'var(--accent)', fontSize: '0.78rem' }}>
                  Line {activeAnnotation.lineNumber} review note
                </div>
                <strong style={{ display: 'block', margin: '0.2rem 0' }}>
                  {activeAnnotation.bugTitle}
                </strong>
                <p style={{ fontSize: '0.9rem', color: 'var(--ink-2)' }}>
                  {activeAnnotation.bugExplanation}
                </p>
              </div>
            )}
          </div>
        </section>

        <section className="pane">
          <div className="pane__head">
            <span className="pane__title">X-Ray: Interactive PR Diff (Click Highlighted Lines)</span>
            <span className="pill">{pr.filePath}</span>
          </div>
          <div className="pane__body">
            <CodeDiffView
              title={pr.filePath}
              badge={isPatched ? 'Hardened Diff' : 'Click any red line to inspect'}
              lines={pr.lines.map((line) => ({
                lineNumber: line.lineNumber,
                code: isPatched && line.fixedCode ? line.fixedCode : line.code,
                state: line.isBuggy ? (isPatched ? 'fixed' : 'bug') : 'normal',
                onClick: line.isBuggy ? () => setInspectedLine(line.lineNumber) : undefined,
              }))}
            />
          </div>
        </section>
      </div>
    </StudioShell>
  );
}
