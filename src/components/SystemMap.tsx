import { useState, useSyncExternalStore } from 'react';
import { Link } from 'react-router-dom';
import { BOUNDARIES } from '../data/curriculum';
import { ArchitectureGlyph } from './ArchitectureGlyph';

const parts = [
  { name: 'Browser', zone: 'Client', x: 105, y: 92, mx: 83, my: 34 },
  { name: 'Network', zone: 'Edge', x: 320, y: 92, mx: 255, my: 34 },
  { name: 'Identity', zone: 'Server', x: 537, y: 92, mx: 83, my: 135 },
  { name: 'Code review', zone: 'Server', x: 353, y: 263, mx: 255, my: 135 },
  { name: 'Database', zone: 'Data', x: 752, y: 92, mx: 83, my: 237 },
  { name: 'Packaging', zone: 'Build', x: 106, y: 263, mx: 255, my: 237 },
  { name: 'Deployment', zone: 'Build', x: 691, y: 263, mx: 171, my: 339 },
];

const wires = [
  { ends: [0,1], d: 'M144 92 C207 92 218 80 275 88', m: 'M109 36 Q166 25 230 35', label: 'HTTP', x: 209, y: 77, mx: 170, my: 23 },
  { ends: [1,2], d: 'M364 91 C411 91 434 76 505 91', m: 'M278 54 C303 107 83 82 80 113', label: 'Cookie', x: 434, y: 73, mx: 180, my: 88 },
  { ends: [2,3], d: 'M521 122 C513 184 380 166 358 232', m: 'M105 137 Q165 126 230 136' },
  { ends: [3,4], d: 'M393 251 C465 251 470 190 570 190 S708 199 739 128', m: 'M278 156 C316 205 106 185 88 217', label: 'SQL', x: 588, y: 180, mx: 169, my: 189 },
  { ends: [5,0], d: 'M79 240 C43 204 37 154 64 117', m: 'M283 227 C332 222 332 112 328 55 Q327 1 90 7', build: true },
  { ends: [5,6], d: 'M147 274 C212 276 205 341 281 341 L520 341 C600 341 594 272 654 272', m: 'M239 258 Q204 277 190 319', build: true, label: 'CI / Build', x: 479, y: 332, mx: 218, my: 309 },
  { ends: [3,6], d: 'M390 262 C477 262 545 244 649 261', m: 'M285 148 C326 177 336 312 202 339', build: true },
];

const narrowCanvas = window.matchMedia('(max-width: 650px)');
const observeCanvas = (update: () => void) => {
  narrowCanvas.addEventListener('change', update);
  return () => narrowCanvas.removeEventListener('change', update);
};

export function SystemMap() {
  const [selected, setSelected] = useState(0);
  const mobile = useSyncExternalStore(observeCanvas, () => narrowCanvas.matches);
  const meta = BOUNDARIES[selected];
  return (
    <section className="atlas" aria-labelledby="map-heading">
      <div className="atlas-head">
        <div><svg className="sheet-symbol" width="19" height="19" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.3"><path d="M5 6v8m1-10h9v10"/><rect x="2" y="2" width="5" height="4" fill="var(--sheet)"/><rect x="2" y="13" width="5" height="4"/><rect x="12" y="13" width="6" height="4"/></svg><h2 id="map-heading">CampusHub architecture</h2></div>
        <span className="atlas-head__meta">Track 02 <span><i>/</i> System map</span></span>
      </div>
      <div className="atlas-layout">
        <div className="drawing-sheet">
          <div className="drawing-legend"><span>Request path</span><span>Build path</span></div>
          <svg className="architecture" viewBox={mobile ? '0 0 350 403' : '0 0 854 350'} aria-label="CampusHub architecture. Select a boundary to open its studio.">
            <defs>
              <pattern id="hatch" width="4" height="4" patternUnits="userSpaceOnUse"><path d="M-1 1 1 -1M0 4 4 0M3 5 5 3" stroke="#9e906d" strokeWidth=".85" /></pattern>
            </defs>
            {wires.map((wire) => {
              const active = wire.ends.includes(selected);
              const route = mobile ? wire.m : wire.d;
              return <g key={wire.d} onMouseEnter={() => setSelected(wire.ends[1])} className={['wire',wire.build && 'wire--build',active && 'wire--active'].filter(Boolean).join(' ')}>
                <path className="wire-trace" d={route} />
                <path className="wire-signal" d={route} pathLength="100" />
                {wire.label && <text x={mobile ? wire.mx : wire.x} y={mobile ? wire.my : wire.y}>{wire.label}</text>}
              </g>;
            })}
            {parts.map((part, index) => {
              const boundary = BOUNDARIES[index];
              const x = mobile ? part.mx : part.x, y = mobile ? part.my : part.y;
              return <Link to={boundary.route} key={boundary.slug} aria-label={`Open ${boundary.title}`}
                onMouseEnter={() => setSelected(index)} onFocus={() => setSelected(index)}
                className={`drawing-node ${selected === index ? 'is-selected' : ''}`}>
                <g transform={`translate(${x} ${y})`}>
                  <rect x="-78" y={mobile ? -34 : -60} width="156" height={mobile ? 89 : 131} className="node-target" rx="3" />
                  <g transform={mobile ? 'scale(.72)' : undefined}>
                  <path d="m-49 26 43 -21 53 15 -36 22Z" fill="url(#hatch)" />
                  <ellipse className="node-registration" cx="0" cy="20" rx="66" ry="26" /><g className="node-object"><ArchitectureGlyph kind={boundary.slug} /></g>
                  </g>
                  <g className="node-caption" transform={mobile ? 'translate(0 41)' : 'translate(0 56)'}>
                    <text textAnchor="middle"><tspan className="node-index">{String(index+1).padStart(2,'0')}</tspan><tspan dx="6">{part.name}</tspan></text>
                    <text textAnchor="middle" y="17" className="node-zone">{part.zone}</text>
                  </g>
                </g>
              </Link>;
            })}
          </svg>
        </div>
        <aside className="boundary-inspector" aria-live="polite">
          <div className="inspector-top"><span className="scope-mark" aria-hidden="true">⌖</span> Boundary inspector</div>
          <div className="inspector-body">
            <span className="inspector-seq">Boundary 0{meta.number} / 07</span>
            <h3>{meta.shortTitle}</h3>
            <div className="inspect-label">What to look for</div>
            <ul>{meta.aiFailureModes.map(line => <li key={line}>{line}</li>)}</ul>
          </div>
          <Link className="inspect-link" to={meta.route}>Open {parts[selected].name.toLowerCase()} studio <span aria-hidden="true">↗</span></Link>
        </aside>
      </div>
      <div className="sheet-foot"><span>Fig. 01 <i>/</i> Application topology</span><span>{mobile ? 'Tap a component to enter its studio' : 'Hover to inspect · Select to enter a studio'}</span></div>
    </section>
  );
}
