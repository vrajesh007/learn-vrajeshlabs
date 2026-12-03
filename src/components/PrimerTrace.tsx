import { useEffect, useState, type CSSProperties } from 'react';
import { Link } from 'react-router-dom';
import { ONE_CLICK_TRACE } from '../data/primer';
import { PrimerGlyph } from './PrimerGlyph';

const labels = [
  ['Build dist/', 'Build machine'],
  ['User’s browser', 'User’s computer · Untrusted'],
  ['HTTPS + cookie wristband', 'In transit'],
  ['Cloud server', 'Your cloud machine · Trusted'],
  ['Database', 'Private storage'],
];

export function PrimerTrace() {
  const [index, setIndex] = useState(0);
  const [playing, setPlaying] = useState(false);
  const last = ONE_CLICK_TRACE.length - 1;
  const active = ONE_CLICK_TRACE[index];
  useEffect(() => {
    if (!playing) return;
    const timer = window.setTimeout(() => {
      setIndex(index + 1);
      if (index + 1 === last) setPlaying(false);
    }, 2200);
    return () => window.clearTimeout(timer);
  }, [index, playing, last]);

  function seek(next: number) {
    setPlaying(false);
    setIndex(next);
  }

  return <section className="atlas primer-trace" id="first-click" aria-labelledby="trace-heading">
    <header className="atlas-head"><div className="trace-title"><h2 id="trace-heading">Trace one click</h2><code>campushub.edu/grades</code></div>
      <div className="trace-controls"><button type="button" onClick={() => { if (!playing) setIndex(0); setPlaying(!playing); }}>{playing ? 'Pause replay' : 'Replay'}</button>
      <div><button type="button" disabled={index === 0} onClick={() => seek(index - 1)}>Previous step</button>
        <button type="button" className="trace-next" disabled={index === last} onClick={() => seek(index + 1)}>Next step</button></div>
    </div>
    </header>
    <div className="trace-sheet" style={{ '--station': index } as CSSProperties}>
      <div className="trace-track" aria-hidden="true"><i /></div>
      {ONE_CLICK_TRACE.map((item, i) => <button type="button" className="trace-station" key={item.id}
        aria-pressed={i === index} onClick={() => seek(i)}>
        {item.computer === 'server' && <span className="trust-cut">Trust boundary</span>}
        <PrimerGlyph kind={item.computer} />
        <span className="station-copy"><small>{item.step} / {labels[i][1]}</small><strong>{labels[i][0]}</strong></span>
      </button>)}
    </div>
    <div className="trace-reading" aria-live="polite">
      <div><span className="trace-counter">Step {active.step} / 05</span><h3>{active.title}</h3><p>{active.whatHappens}</p></div>
      <aside><h4>The hidden rule</h4><p>{active.hiddenRule}</p><Link to={active.relatedRoute}>{active.relatedLabel} ↗</Link></aside>
    </div>
  </section>;
}
