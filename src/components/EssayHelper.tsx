import { BrowserWorkbench, DevTools, PacketTimeline, type PacketStep } from './BrowserWorkbench';
import { CodeDiffView, type CodeLineItem } from './CodeDiffView';

const cap = 50;
const fee = 0.5;
const initialSpend = 49;
export const initialUsage = { attempts: 0, reviews: 0, last: 'preview' as 'preview' | 'review' | 'scrape' | 'cap' };
const clientLines: CodeLineItem[] = [
  { lineNumber: 1, code: 'const key = import.meta.env.VITE_GEMINI_API_KEY;', state: 'bug' },
  { lineNumber: 2, code: 'await generateFeedback(essay, {' },
  { lineNumber: 3, code: '  headers: { "x-goog-api-key": key },', state: 'bug' },
  { lineNumber: 4, code: '});' },
];
const proxyLines: CodeLineItem[] = [
  { lineNumber: 1, code: 'const user = await requireSession(request);' },
  { lineNumber: 2, code: 'await limitPerMinute(user.id, 10);', state: 'fixed' },
  { lineNumber: 3, code: 'await reserveMonthlyBudget(user.id, fee, 50);', state: 'fixed' },
  { lineNumber: 4, code: 'return generateFeedback(essay, env.GEMINI_API_KEY);', state: 'fixed' },
];

export function EssayHelper({ hardened, usage, update, draft, setDraft }: {
  hardened: boolean; usage: typeof initialUsage; update: (u: typeof initialUsage) => void;
  draft: string; setDraft: (text: string) => void;
}) {
  const unauthorized = hardened ? 0 : usage.attempts * 14.5;
  const spend = initialSpend + usage.reviews * fee + unauthorized;
  const scale = Math.max(cap * 2, spend);
  const blocked = hardened && usage.last === 'scrape';
  const capped = usage.last === 'cap';
  const steps: PacketStep[] = hardened ? [
    { direction: 'request', leg: 'client', label: 'POST /api/ai-feedback', headers: [{ name: 'Cookie', value: 'session=demo_session' }] },
    ...(blocked || capped ? [] : [
      { direction: 'request' as const, leg: 'upstream' as const, label: 'Rate check passed · budget reserved' },
      { direction: 'response' as const, leg: 'upstream' as const, label: 'Provider returns feedback' },
    ]),
    { direction: 'response', leg: 'client', label: blocked ? '429 Too Many Requests' : capped ? '429 Monthly cap reached' : '200 Feedback' },
  ] : [
    { direction: 'request', label: 'Generate feedback directly', headers: [{ name: 'x-goog-api-key', value: 'AIzaSyB9… (demo fragment)' }] },
    { direction: 'response', label: '200 Provider response' },
  ];
  const wordCount = draft.trim().split(/\s+/).filter(Boolean).length;
  const feedback = usage.last === 'review' ? 'Feedback returned. Add one concrete example that supports your opening claim.' : '';
  return <BrowserWorkbench title="Essay helper" path="/essay-helper">
    <section className="pane"><div className="pane__head"><h2 className="pane__title">CampusHub Essay Helper</h2></div>
      <div className="pane__body">
        <label className="essay-draft">Essay draft<textarea className="input" rows={2} value={draft} onChange={e => setDraft(e.target.value)} /></label>
        <div className="chip-row"><button className="btn btn--primary" disabled={!wordCount} onClick={() => {
          const denied = hardened && spend + fee > cap;
          update({ ...usage, reviews: usage.reviews + (denied ? 0 : 1), last: denied ? 'cap' : 'review' });
        }}>Request feedback</button><small>Simulated · $0.50 per review</small></div>
        <div className="essay-budget"><div><h3>Monthly spend</h3><strong>${spend.toFixed(2)}</strong></div>
          <div className="spend-scale" role="img" aria-label={`Monthly spend $${spend.toFixed(2)}, including $${unauthorized.toFixed(2)} unauthorized. Budget $${cap}.`}>
            <i className="spend-authorized" style={{ width: `${100 * (spend - unauthorized) / scale}%` }} />
            <i className="spend-unauthorized" style={{ width: `${100 * unauthorized / scale}%` }} />
            <i className="spend-cap" style={{ left: `${100 * cap / scale}%` }} />
          </div>
          <small>$49 opening balance · $50 {hardened ? 'hard cap' : 'budget target, unenforced'}</small>
        </div>
        <div className="essay-limit"><strong>Bot rate limit</strong><span>{hardened ? '10 requests / minute' : 'Unmetered'}</span>
          <progress max={10} value={hardened ? 10 : 0} aria-label="Bot requests used in the demo minute" />
          <small>{hardened ? `All 10 slots used this minute · ${usage.attempts} excess requests blocked.` : 'Each simulated scrape adds $14.50 in provider charges.'}</small>
        </div>
        <div className="chip-row"><button className="btn btn--danger" onClick={() => update({ ...usage, attempts: usage.attempts + 1, last: 'scrape' })}>Simulate Bot Scrape from DevTools</button><button className="btn btn--sm" onClick={() => update(initialUsage)}>Reset</button></div>
        <div role="status" className="essay-outcome"><strong>Unauthorized spend · ${unauthorized.toFixed(2)}</strong>
          <p>{blocked ? '429 Too Many Requests. The proxy stopped the request before billing.' : capped ? '429 Monthly cap reached. No provider call was made.' : feedback || (usage.last === 'scrape' ? 'The exposed client credential allowed the simulated charge.' : 'Ready for a simulated request.')}</p></div>
      </div>
    </section>
    <DevTools panel="Network & source"><div className="pane__body">
      <PacketTimeline steps={steps} signal={JSON.stringify(usage)} destination="LLM API" via={hardened ? 'Proxy' : undefined} />
      <CodeDiffView title={hardened ? 'functions/api/ai-feedback.ts' : 'src/EssayHelper.tsx'} lines={hardened ? proxyLines : clientLines} />
    </div></DevTools>
  </BrowserWorkbench>;
}
