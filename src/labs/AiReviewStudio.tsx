import { useState } from 'react';
import { StudioShell } from '../components/StudioShell';
import { StudioFilm } from '../components/StudioFilm';
import { IdeWorkbench } from '../components/IdeWorkbench';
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
      <StudioFilm title="Four Clean-Looking AI Diffs That Break Prod" mediaPath="/media/ai-review/pr-audit-traps" duration="2:15" />
      <IdeWorkbench tool="Pull request review" command={`campushub / ${pr.prNumber}`}>
        <div className="pr-workspace">
          <section className="pr-editor">
            <div className="ide-section-head">
              <h2>{pr.title}</h2>
              <span className={`review-state ${isPatched ? 'is-patched' : ''}`}>{isPatched ? 'Patched' : 'Changes requested'}</span>
            </div>
            <CodeDiffView
              title={pr.filePath}
              badge={isPatched ? 'Patched lines' : 'Select a highlighted line'}
              lines={pr.lines.map((line) => ({
                lineNumber: line.lineNumber,
                code: isPatched && line.fixedCode ? line.fixedCode : line.code,
                state: line.isBuggy ? (isPatched ? 'fixed' : 'bug') : 'normal',
                onClick: line.isBuggy ? () => setInspectedLine(line.lineNumber) : undefined,
              }))}
            />

            {activeAnnotation && <div className="pr-thread" aria-live="polite">
              <span className="ide-meta">Review note · Line {activeAnnotation.lineNumber}</span>
              <h3>{activeAnnotation.bugTitle}</h3>
              <p>{activeAnnotation.bugExplanation}</p>
            </div>}
          </section>
          <aside className="ide-inspector pr-inspector">
            <div className="ide-meta">Student prompt</div>
            <blockquote>{pr.aiPromptUsed}</blockquote>
            <div className="ide-meta">Production symptom</div>
            <p>{pr.symptom}</p>
            <div className="pr-actions">
              <button type="button" className="ide-action ide-action--secondary" onClick={() => setExploitRan(true)}>{pr.exploitLabel}</button>
              <button type="button" className="ide-action" onClick={() => togglePatch(!isPatched)}>
                {isPatched ? 'Revert to AI Original' : 'Apply Engineering Patch'}
              </button>
            </div>
            {exploitRan && <div className="pr-outcome" role="status">
              <b>{isPatched ? 'Exploit blocked' : 'Exploit succeeded'}</b>
              <p>{isPatched ? pr.fixedOutcome : pr.vulnerableOutcome}</p>
            </div>}
          </aside>
        </div>
      </IdeWorkbench>
    </StudioShell>
  );
}
