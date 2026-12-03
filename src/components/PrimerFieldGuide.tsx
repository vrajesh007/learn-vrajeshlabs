import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  DEVTOOLS_TABS,
  HTTP_STATUS_SAMPLES,
  URL_ANATOMY_PARTS,
  type UrlAnatomyPart,
} from '../data/primer';

export function PrimerFieldGuide() {
  const [selectedUrlPart, setSelectedUrlPart] = useState<UrlAnatomyPart['id']>('host');
  const [selectedStatus, setSelectedStatus] = useState<number>(403);

  const activeUrl =
    URL_ANATOMY_PARTS.find((part) => part.id === selectedUrlPart) ?? URL_ANATOMY_PARTS[0];
  const activeStatus =
    HTTP_STATUS_SAMPLES.find((s) => s.code === selectedStatus) ?? HTTP_STATUS_SAMPLES[0];

  return (
    <section className="primer-field-guide" aria-labelledby="field-guide-heading" style={{ marginBottom: '2.5rem' }}>
      <header className="primer-section-head">
        <h2 id="field-guide-heading">Before you open a lab: URL, HTTP &amp; DevTools</h2>
      </header>

      <div className="studio-split" style={{ marginBottom: '1.25rem' }}>
        <div className="pane">
          <div className="pane__head">
            <span className="pane__title">1. Decode a URL &amp; Origin</span>
            <span className={`pill ${activeUrl.partOfOrigin ? 'pill--accent' : ''}`}>
              {activeUrl.partOfOrigin ? 'Part of Browser Origin' : 'Request Target / Input'}
            </span>
          </div>
          <div className="pane__body">
            <p style={{ fontSize: '0.9rem' }}>
              Click any segment below. The first three segments (<strong>scheme + host + port</strong>)
              define the browser&apos;s <strong>Origin</strong>—the rule behind CORS and cookies.
            </p>
            <div className="chip-row mono" role="tablist" aria-label="URL segments">
              {URL_ANATOMY_PARTS.map((part) => (
                <button
                  key={part.id}
                  type="button"
                  role="tab"
                  aria-selected={part.id === selectedUrlPart}
                  className={`sublab-tab ${part.id === selectedUrlPart ? 'is-active' : ''}`}
                  onClick={() => setSelectedUrlPart(part.id)}
                >
                  {part.segment}
                </button>
              ))}
            </div>
            <div className="callout callout--info">
              <strong>{activeUrl.label}:</strong> {activeUrl.plainEnglish}
            </div>
            <p style={{ fontSize: '0.88rem' }}>
              <strong>Why it matters later:</strong> {activeUrl.whyItMatters}{' '}
              <Link to={activeUrl.unlocksRoute} style={{ color: 'var(--accent)', textDecoration: 'underline' }}>
                See lab
              </Link>
            </p>
          </div>
        </div>

        <div className="pane">
          <div className="pane__head">
            <span className="pane__title">2. Anatomy of One HTTP Message</span>
            <span
              className={`pill ${
                activeStatus.family === '2xx'
                  ? 'pill--safe'
                  : activeStatus.family === '4xx'
                    ? 'pill--accent'
                    : 'pill--danger'
              }`}
            >
              {activeStatus.code} {activeStatus.name}
            </span>
          </div>
          <div className="pane__body">
            <div className="chip-row" role="tablist" aria-label="HTTP status codes">
              {HTTP_STATUS_SAMPLES.map((sample) => (
                <button
                  key={sample.code}
                  type="button"
                  role="tab"
                  aria-selected={sample.code === selectedStatus}
                  className={`btn btn--sm ${sample.code === selectedStatus ? 'btn--primary' : ''}`}
                  onClick={() => setSelectedStatus(sample.code)}
                >
                  {sample.code} ({sample.family})
                </button>
              ))}
            </div>

            <div className="code-panel">
              <div className="code-panel__bar">
                <span>HTTP Response Envelope</span>
                <span>{activeStatus.family} family</span>
              </div>
              <div style={{ padding: '0.65rem 0.85rem' }} className="mono">
                <div>HTTP/1.1 {activeStatus.code} {activeStatus.name}</div>
                {activeStatus.headers.map((h) => (
                  <div key={h} style={{ color: 'var(--ink-3)' }}>{h}</div>
                ))}
                <div style={{ marginTop: '0.45rem', color: 'var(--ink)' }}>{activeStatus.bodyPreview}</div>
              </div>
            </div>

            <p style={{ fontSize: '0.88rem' }}>
              <strong>{activeStatus.meaning}</strong> {activeStatus.campushubExample}
            </p>
          </div>
        </div>
      </div>

      <div className="faculty-grid" style={{ marginBottom: 0 }}>
        {DEVTOOLS_TABS.map((tab) => (
          <article key={tab.id} className="editorial-card">
            <span className="editorial-card__weight">DevTools · {tab.tabName}</span>
            <div className="mono" style={{ fontSize: '0.76rem', color: 'var(--ink-3)' }}>
              {tab.shortcut}
            </div>
            <p style={{ fontSize: '0.9rem', color: 'var(--ink)' }}>{tab.whatItShows}</p>
            <p style={{ fontSize: '0.86rem' }}>
              <strong>First check:</strong> {tab.firstCheck}
            </p>
            <div style={{ marginTop: 'auto', paddingTop: '0.25rem' }}>
              <Link to={tab.tryInRoute} className="btn btn--sm">
                {tab.tryInLabel}
              </Link>
            </div>
          </article>
        ))}
      </div>
    </section>
  );
}
