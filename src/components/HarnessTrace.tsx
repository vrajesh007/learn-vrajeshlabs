import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { IdeWorkbench } from './IdeWorkbench';

interface Beat {
  node: number;
  caption: string;
  output: string;
  state?: 'failed' | 'passed';
}

const raw: Beat[] = [
  { node: 0, caption: 'Prompt received', output: 'Build a feedback form for CampusHub.\nRepository instructions: none loaded.' },
  { node: 1, caption: 'Draft generated', output: 'Edited the feedback form and its API client.' },
  { node: 2, caption: 'Tool gates bypassed', state: 'failed', output: 'SKIP  tsc · vitest · browser inspection\nNo terminal or browser tools attached.' },
  { node: 3, caption: 'Three silent bugs shipped', state: 'failed', output: 'MERGE  Happy-path preview accepted.\nMISSED  JWT stored in localStorage\nMISSED  Interpolated SQL\nMISSED  VITE_GEMINI_API_KEY in the client bundle' },
];
const verified: Beat[] = [
  { node: 0, caption: 'Repository rules loaded', output: 'READ  AGENTS.md\nRequire typed sessions, record ownership and server-only provider keys.' },
  { node: 1, caption: 'Plan and edit', output: 'PLAN  Update feedback handler and add an ownership test.\nEDIT  feedback.ts · feedback.test.ts' },
  { node: 2, caption: 'Merge held', state: 'failed', output: '$ tsc --noEmit\nTS18047  session is possibly null.\n$ vitest run feedback\nFAIL  another student cannot read feedback (IDOR)\nExpected 403, received 200.' },
  { node: 1, caption: 'Returned to patch', output: 'PATCH  Narrow session before use. Scope the record lookup to the signed-in student.' },
  { node: 2, caption: 'All gates passed', state: 'passed', output: 'PASS  tsc --noEmit\nPASS  vitest run feedback · ownership checks\nPASS  DevTools · no provider key in browser traffic' },
  { node: 3, caption: 'Human audit and merge', state: 'passed', output: 'REVIEW  Inspect the diff, ownership test and request headers.\nMERGE   Approved after all three checks passed.' },
];
const stages = ['Prompt + AGENTS.md', 'Model plan & edit', 'Tool gates', 'Human boundary audit'];

export function HarnessTrace({ hardened }: { hardened: boolean }) {
  const beats = hardened ? verified : raw;
  const last = beats.length - 1;
  const [step, setStep] = useState(last);
  const [playing, setPlaying] = useState(false);
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setStep(step + 1);
      if (step + 1 === last) setPlaying(false);
    }, 1400);
    return () => window.clearTimeout(timer);
  }, [playing, step, last]);
  const trace = beats.slice(0, step + 1);
  const active = beats[step];
  const showBranch = step >= (hardened ? 3 : 2);
  return <IdeWorkbench tool="Agent harness · campushub" command="feedback.ts">
    <div className="harness-layout">
      <section className="setup-paper">
        <div className="ide-section-head"><h2>Verification loop</h2><span className="ide-small">{hardened ? 'Verified harness' : 'Raw chat'}</span></div>
        <p>A harness gives the model repository rules, a terminal and a browser. Follow one feedback feature from prompt to merge.</p>
        <div className="harness-rail">
          <svg viewBox="0 0 64 240" preserveAspectRatio="none" aria-hidden="true">
            <path d="M22 30V210" className="rail-track" />
            {showBranch && <path className={hardened ? 'rail-patch' : 'rail-bypass'} d={hardened ? 'M22 150 C62 150 62 90 28 90m5 -5 -6 5 6 5' : 'M22 90 C62 90 62 210 28 210m5 -5 -6 5 6 5'} />}
          </svg>
          <ol>{stages.map((name, i) => {
            const seen = trace.filter(beat => beat.node === i).at(-1);
            return <li key={name} data-state={seen ? seen.state ?? 'visited' : 'waiting'} aria-current={active.node === i ? 'step' : undefined}>
              <i aria-hidden="true">{i + 1}</i><div><strong>{name}</strong><small>{seen?.caption ?? 'Waiting'}</small></div>
            </li>;
          })}</ol>
        </div>
        <div className="setup-controls">
          <button className="ide-action" onClick={() => { if (!playing) setStep(0); setPlaying(!playing); }}>{playing ? 'Pause' : 'Replay'}</button>
          <button onClick={() => { setPlaying(false); setStep(step === last ? 0 : step + 1); }}>Step</button>
          <output aria-live="polite">Event {step + 1} of {beats.length}</output>
        </div>
      </section>
      <section className="harness-log">
        <h3>Terminal transcript</h3><span className="setup-log-label">Simulated run</span>
        {trace.map((beat, i) => <pre key={i} data-state={beat.state}><span>{String(i+1).padStart(2,'0')}</span><code>{beat.output}</code></pre>)}
        <Link to="/boundary/packaging">Inspect the Git history in Boundary 06 ↗</Link>
      </section>
    </div>
  </IdeWorkbench>;
}
