import type { ReactNode } from 'react';
import '../styles/telemetry.css';

interface ConsoleProps {
  title: string;
  service: string;
  children: ReactNode;
}

export function TelemetryConsole({ title, service, children }: ConsoleProps) {
  return (
    <section className="tele-console" aria-label={title}>
      <header className="tele-bar">
        <span className="tele-bar-title">
          <svg width="27" height="19" viewBox="0 0 27 19" fill="none" aria-hidden="true">
            <path d="M1 11h6l3-8 4.5 13 3.5-9 2 4h6" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
          </svg>
          {title}
        </span>
        <span className="tele-service">{service}</span>
      </header>
      {children}
    </section>
  );
}

export function TelemetryStat({ label, value, unit }: { label: string; value: string | number; unit?: string }) {
  return (
    <div className="tele-stat">
      <dt>{label}</dt>
      <dd>{value}{unit && <small>{unit}</small>}</dd>
    </div>
  );
}
