import { useId } from 'react';
import type { IncidentOutcome } from '../lib/engines';
import { TelemetryStat } from './TelemetryConsole';

export function IncidentTrace({ outcome }: { outcome: IncidentOutcome }) {
  const clipId = useId();
  const firstDecline = outcome.series.findIndex((value, i, samples) => i > 2 && value < samples[i - 1]);
  const points = outcome.series.map((v, i) => [48 + i * 74, 185 - v * 1.46]);
  function line(from: number, to: number) {
    return points.slice(from, to + 1).map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ');
  }
  const last = points.length - 1;
  const split = Math.max(2, firstDecline - 1);
  const segments = [{ from: 0, to: split, color: 'var(--t-red)' },
    { from: split, to: last, color: outcome.recovered ? 'var(--t-green)' : 'var(--t-red)' }];
  const status = outcome.recovered ? 'Recovered' : outcome.finalErrorRate >= 60 ? 'Critical' : 'Degraded';

  return (
    <>
      <div className="tele-figure-top">
        <h2>HTTP error rate</h2>
        <span className={`tele-status ${outcome.recovered ? 'is-safe' : 'is-danger'}`}><i />{status}</span>
      </div>
      <div className="tele-figure-note">Failed requests as a share of traffic</div>
      <svg viewBox="0 0 600 216" className="tele-incident-chart" role="img" aria-label={`HTTP 500 error rate timeline, ${outcome.series.join(', ')} percent. ${status}.`}>
        <defs><clipPath id={clipId}><rect className="tele-reveal" x="45" y="0" width="530" height="195" /></clipPath></defs>
        {[0, 25, 50, 75, 100].map(v => <g key={v}><line className="tele-gridline" x1="48" x2="566" y1={185 - v * 1.46} y2={185 - v * 1.46} /><text x="36" y={189 - v * 1.46} textAnchor="end">{v}%</text></g>)}
        {points.map(([x], i) => <line key={i} x1={x} x2={x} y1="33" y2="185" className="tele-gridline tele-minor" />)}
        <line className="tele-marker" x1={points[2][0]} x2={points[2][0]} y1="21" y2="185" />
        <text x={points[2][0] + 6} y="17">Release spike</text>
        <g clipPath={`url(#${clipId})`}>
          {segments.map(({ from: a, to: b, color }) => {
            const d = line(a, b);
            return <g key={a} style={{ color }}>
              <path d={`${d} L${points[b][0]} 185 H${points[a][0]} Z`} fill="currentColor" opacity=".14" />
              <path d={d} className="tele-incident-line" />
            </g>;
          })}
          {points.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={i === last ? 5 : 3} fill="var(--t-paper)" stroke={outcome.recovered && i > split ? 'var(--t-green)' : 'var(--t-red)'} strokeWidth="2" />)}
        </g>
        <text x="48" y="208">Baseline</text><text x="566" y="208" textAnchor="end">Latest sample</text>
      </svg>
      <dl className="tele-percentiles">
        <TelemetryStat label="Final error rate" value={outcome.finalErrorRate} unit="%" />
        <TelemetryStat label="p99 latency" value={outcome.finalP99Ms.toLocaleString()} unit="ms" />
        <TelemetryStat label="Impact duration" value={outcome.recoveryMinutes} unit="min" />
      </dl>
    </>
  );
}
