import { useEffect, useState } from 'react';
import type { DbMetricsResult } from '../lib/engines';

const tree = [
  { x: 300, y: 25, key: '100  |  200' },
  { x: 80, y: 98, key: '30  |  60' },
  { x: 300, y: 98, key: '130  |  160' },
  { x: 520, y: 98, key: '230  |  260' },
  { x: 56, y: 177, key: '…' },
  { x: 171, y: 177, key: '100–129' },
  { x: 300, y: 177, key: '130–159' },
  { x: 429, y: 177, key: '160–199' },
  { x: 544, y: 177, key: '…' },
];
const edges = [[0, 1], [0, 2], [0, 3], [1, 4], [2, 5], [2, 6], [2, 7], [3, 8]];
const route = [0, 2, 5];
const treeStages = ['Ready to look up student 104', '104 falls between keys 100 and 200', '104 falls below key 130', 'Matching leaf contains student 104'];

function Tree({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 600 204" className="tele-tree" role="img" aria-label="Three-level B-tree with a highlighted route to the leaf containing student 104">
      {edges.map(([a, b]) => {
        const start = tree[a];
        const end = tree[b];
        const active = route.indexOf(b) > 0 && route.indexOf(b) < step;
        const path = `M${start.x} ${start.y + 16} C${start.x} ${start.y + 44},${end.x} ${end.y - 43},${end.x} ${end.y - 16}`;
        return <g key={b}><path d={path} className="tele-branch" />{active && <path d={path} pathLength="1" className="tele-branch tele-branch-active" />}</g>;
      })}
      {tree.map((node, i) => {
        const active = route.slice(0, step).includes(i);
        const width = node.key === '…' ? 42 : 100;
        return (
          <g key={i} className={active ? 'tele-node is-active' : 'tele-node'}>
            <rect x={node.x - width / 2} y={node.y - 16} width={width} height="32" rx="3" />
            <text x={node.x} y={node.y + 5} textAnchor="middle">{node.key}</text>
          </g>
        );
      })}
    </svg>
  );
}

function PageMap({ pages, count }: { pages: number; count: number }) {
  const columns = 25;
  const rows = Math.ceil(pages / columns);
  return (
    <svg viewBox="0 0 600 204" className="tele-page-map" role="img" aria-label={`Sequential scan, ${count} of ${pages} page groups visited`}>
      {Array.from({ length: pages }, (_, i) => {
        const x = 6 + (i % columns) * 23.6;
        const y = 5 + Math.floor(i / columns) * (194 / rows);
        const last = i + 1 === count;
        const hit = i === pages - 1 && count === pages;
        return (
          <g key={i} className={`tele-page ${i < count ? 'is-read' : ''} ${last ? 'is-head' : ''} ${hit ? 'is-hit' : ''}`}>
            <rect x={x} y={y} width="19" height={Math.min(19, 170 / rows)} rx="1.5" />
            <path d={`M${x + 4} ${y + 6}h10m-10 4h6`} />
          </g>
        );
      })}
      {count > 0 && count < pages && <line
        className="tele-scan-beam"
        transform={`translate(${6 + (count - 1) % columns * 23.6} ${5 + Math.floor((count - 1) / columns) * (194 / rows)})`}
        x1="20" x2="20" y1="-2" y2={Math.min(19, 170 / rows) + 2}
      />}
    </svg>
  );
}

export function DatabaseTrace({ indexed, totalRows }: { indexed: boolean; totalRows: number }) {
  // Each tile represents up to 500 rows, so the scan remains readable across the full slider range.
  const pages = Math.ceil(totalRows / 500);
  const end = indexed ? 3 : pages;
  const [step, setStep] = useState(end);
  const [running, setRunning] = useState(false);
  const last = step === end;

  useEffect(() => {
    if (!running || last) return;
    const tick = window.setTimeout(() => {
      const next = Math.min(end, step + 1);
      setStep(next);
      if (next === end) setRunning(false);
    }, indexed ? 560 : Math.max(16, Math.min(300, 3600 / pages)));
    return () => window.clearTimeout(tick);
  }, [running, last, step, end, indexed, pages]);

  function advance() {
    setRunning(false);
    setStep(last ? 1 : step + 1);
  }

  return (
    <>
      <div className="tele-figure-top">
        <h2>{indexed ? 'B-tree traversal' : 'Sequential scan'}</h2>
        <span className="tele-key"><i className={indexed ? 'green' : 'red'} />{indexed ? 'Index path' : 'Pages read'}</span>
      </div>
      <div className="tele-figure-note"><code>enrollments</code><span>Student 104 · semester 4</span></div>
      <div className="tele-db-drawing">{indexed ? <Tree step={step} /> : <PageMap pages={pages} count={step} />}</div>
      <div className="tele-trace-controls">
        <span className="tele-trace-status">{indexed ? treeStages[step] : `${step} / ${pages} page groups read`}</span>
        <div className="tele-button-pair">
          <button type="button" onClick={() => { if (last) setStep(0); setRunning(!running); }}>
            {running ? 'Pause' : last ? 'Replay trace' : 'Play trace'}
          </button>
          <button type="button" onClick={advance}>Step</button>
        </div>
      </div>
    </>
  );
}

export function LatencyCurve({ metrics, alternative, indexed }: { metrics: DbMetricsResult; alternative: DbMetricsResult; indexed: boolean }) {
  // A log axis keeps both the fast JOIN and the long N+1 tail legible on the same scale.
  const ticks = [1, 10, 100, 1000, 10000];
  const x = (ms: number) => 49 + 517 * Math.log10(Math.max(1, ms)) / 4;
  const y = (p: number) => 177 - p * 1.48;
  function curve(m: DbMetricsResult) {
    const a = x(m.p50Ms), b = x(m.p95Ms), c = x(m.p99Ms);
    return `M49 177 C${(49 + a) / 2} 177,${a - 16} ${y(50) + 35},${a} ${y(50)} S${b - 15} ${y(95) + 3},${b} ${y(95)} S${c - 4} ${y(99)},${c} ${y(99)}`;
  }
  return (
    <>
      <div className="tele-figure-top"><h2>Timetable latency</h2></div>
      <div className="tele-figure-note">Share of requests completed within each duration</div>
      <svg viewBox="0 0 600 208" className="tele-latency" role="img" aria-label={`Modeled latency distribution. p50 ${metrics.p50Ms} milliseconds, p95 ${metrics.p95Ms}, p99 ${metrics.p99Ms}`}>
        {[0, 50, 100].map(p => <g key={p}><line className="tele-gridline" x1="49" x2="566" y1={y(p)} y2={y(p)} /><text x="38" y={y(p) + 4} textAnchor="end">{p}%</text></g>)}
        {ticks.map(t => <g key={t}><line className="tele-gridline" x1={x(t)} x2={x(t)} y1="29" y2="177" /><text x={x(t)} y="198" textAnchor="middle">{t >= 1000 ? `${t / 1000}s` : `${t}ms`}</text></g>)}
        <path className="tele-other-curve" d={curve(alternative)} />
        <g key={`${indexed}-${metrics.p99Ms}`} style={{ color: indexed ? 'var(--t-green)' : 'var(--t-red)' }}>
          <path className="tele-current-curve" d={curve(metrics)} pathLength="1" />
          {[[metrics.p50Ms, 50], [metrics.p95Ms, 95], [metrics.p99Ms, 99]].map(([ms, p]) => <circle key={p} cx={x(ms)} cy={y(p)} r="4" fill="currentColor" />)}
        </g>
      </svg>
      <div className="tele-legend"><span className="tele-key"><i className={indexed ? 'green' : 'red'} />{indexed ? 'Indexed JOIN' : 'N+1 loop'}</span><span className="tele-key"><i className="dashed" />{indexed ? 'N+1 loop' : 'Indexed JOIN'}</span><span>Log time scale</span></div>
    </>
  );
}
