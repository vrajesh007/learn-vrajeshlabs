import { useState, type CSSProperties, type ReactNode } from 'react';
import '../styles/browser-workbench.css';

function DeviceIcon({ server = false }: { server?: boolean }) {
  return (
    <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
      {server ? <>
        <rect x="3" y="3" width="18" height="7" rx="1.5" /><rect x="3" y="14" width="18" height="7" rx="1.5" />
        <path d="M6 6.5h5m-5 11h5m5-11h2m-2 11h2" />
      </> : <>
        <rect x="2.5" y="4" width="19" height="14" rx="1.5" /><path d="M2.5 8h19M8 21h8m-4-3v3" />
      </>}
    </svg>
  );
}

interface BrowserWorkbenchProps {
  path: string;
  title: string;
  traceFirstOnMobile?: boolean;
  children: ReactNode;
}

export function BrowserWorkbench({ path, title, traceFirstOnMobile, children }: BrowserWorkbenchProps) {
  return (
    <div className="bw-window">
      <div className="bw-chrome" aria-hidden="true">
        <span className="bw-window-lights"><i /><i /><i /></span>
        <span className="bw-browser-tab"><span className="bw-tab-mark">C</span>{title}</span>
        <div className="bw-location">
          <svg width="12" height="14" viewBox="0 0 12 14" fill="none" stroke="currentColor">
            <rect x="2" y="6" width="8" height="6" rx="1.5" /><path d="M3.5 6V4a2.5 2.5 0 0 1 5 0v2" />
          </svg>
          <span><b>campushub.edu</b>{path}</span>
        </div>
      </div>
      <div className={traceFirstOnMobile ? 'bw-workspace bw-workspace--trace-first' : 'bw-workspace'}>{children}</div>
    </div>
  );
}

export function DevTools({ panel, children }: { panel: string; children: ReactNode }) {
  return (
    <section className="bw-inspector">
      <details open>
        <summary className="bw-inspector-bar">
          <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.3" aria-hidden="true">
            <rect x="1" y="2" width="14" height="12" rx="1" /><path d="M1 6h14M6 6v8" />
          </svg>
          <span>DevTools</span><strong>{panel}</strong>
        </summary>
        {children}
      </details>
    </section>
  );
}

type PacketHeader = { name: string; value: string };
export type PacketStep = { direction: 'request' | 'response'; label: string; leg?: 'client' | 'upstream'; headers?: PacketHeader[] };

export function PacketTimeline({ steps, idle = false, signal = '', destination = 'Server', via }: { steps: PacketStep[]; idle?: boolean; signal?: string; destination?: string; via?: string }) {
  const [replay, setReplay] = useState(0);
  const traceKey = JSON.stringify([steps, idle, signal, replay]);
  return (
    <div className="bw-timeline">
      {via && <button type="button" className="bw-replay" disabled={idle} onClick={() => setReplay(n => n + 1)}>Replay trace</button>}
      <div className="bw-endpoints">
        <span><DeviceIcon /> Browser</span>
        {via ? <span>{via}</span> : <button type="button" className="bw-replay" disabled={idle} onClick={() => setReplay(n => n + 1)}>Replay trace</button>}
        <span><DeviceIcon server /> {destination}</span>
      </div>
      <ol className="bw-steps">
        {steps.map((step, i) => (
          <li className={'bw-step bw-step--' + step.direction} data-leg={step.leg} key={step.direction + step.label}>
            <div className="bw-step-caption">
              <span className="bw-step-no">{String(i + 1).padStart(2, '0')}</span>
              <span className="sr-only">{step.direction === 'request' ? 'Request' : 'Response'}</span>
              {step.label}
            </div>
            <div className="bw-wire" aria-hidden="true">
              <span key={traceKey} className={'bw-signal' + (idle ? ' is-idle' : '')} style={{ '--signal-delay': (i * 660) + 'ms' } as CSSProperties} />
            </div>
            {step.headers && <div className="bw-headers">
              {step.headers.map(header => (
                <details key={header.name}>
                  <summary>{header.name}</summary>
                  <code>{header.value}</code>
                </details>
              ))}
            </div>}
          </li>
        ))}
      </ol>
    </div>
  );
}

export function HashFingerprint({ name, id, salt, digest }: { name: string; id: number; salt?: string; digest: string }) {
  const ready = /^[0-9a-f]{64}$/.test(digest);
  const bits = ready ? [...digest].flatMap(char => parseInt(char, 16).toString(2).padStart(4, '0').split('')) : [];
  return (
    <figure className="bw-hash">
      <figcaption><span>{name}</span><small>student {id}</small></figcaption>
      <svg viewBox="0 0 256 64" role="img" aria-label={ready ? name + '’s 256-bit digest' : 'Computing digest'}>
        {bits.map((bit, i) => <rect key={i} x={(i % 32) * 8} y={Math.floor(i / 32) * 8} width="6" height="6" rx=".65" className={bit === '1' ? 'bit-set' : 'bit-empty'} />)}
      </svg>
      <code>{digest}</code>
      <small>{salt ? 'Salt · ' + salt : 'Unsalted'}</small>
    </figure>
  );
}
