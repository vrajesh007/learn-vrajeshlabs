import { useState, type KeyboardEvent } from 'react';
import { Link } from 'react-router-dom';
import { DEVTOOLS_TABS, HTTP_STATUS_SAMPLES, URL_ANATOMY_PARTS, type UrlAnatomyPart } from '../data/primer';
import '../styles/primer-field-guide.css';

const originParts = URL_ANATOMY_PARTS.filter(part => part.partOfOrigin);
const targetParts = URL_ANATOMY_PARTS.filter(part => !part.partOfOrigin);
const reasonPhrases: Record<number, string> = {
  200: 'OK', 401: 'Unauthorized', 403: 'Forbidden', 429: 'Too Many Requests', 500: 'Internal Server Error',
};

function AddressInspector() {
  const [active, setActive] = useState(originParts.find(part => part.id === 'host') ?? originParts[0]);

  function segment(part: UrlAnatomyPart) {
    return <button key={part.id} type="button" aria-pressed={part.id === active.id}
      aria-label={`${part.segment} — ${part.label}`} onClick={() => setActive(part)}>{part.segment}</button>;
  }

  return <section className="fg-address" aria-labelledby="fg-address-heading">
    <header className="fg-browser-head">
      <span className="bw-window-lights" aria-hidden="true"><i /><i /><i /></span>
      <span className="bw-browser-tab"><span className="bw-tab-mark" aria-hidden="true">C</span>CampusHub grades</span>
    </header>
    <div className="fg-address-sheet">
      <div className="fg-address-title"><h3 id="fg-address-heading">Inspect the address</h3><small>Select a segment</small></div>
      <div className="fg-location" role="group" aria-label="Select a URL segment">
        <svg className="fg-lock" width="18" height="18" viewBox="0 0 20 20" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.5"><rect x="4" y="8" width="12" height="10" rx="2"/><path d="M6.5 8V5a3.5 3.5 0 0 1 7 0v3M10 12v3"/></svg>
        <div className="fg-url"><span className="fg-origin">{originParts.map(segment)}<span className="fg-bracket">Browser origin <small>(scheme + host + port)</small></span></span>{targetParts.map(segment)}</div>
      </div>
      <div className="fg-address-notes" aria-live="polite">
        <div className="fg-selection" key={active.id}><h4>{active.label.replace(' -> ', ' → ')}</h4><p>{active.plainEnglish}</p></div>
        <div className="fg-selection fg-why" key={active.id + '-why'}><p>{active.whyItMatters}</p><Link to={active.unlocksRoute}>See lab</Link></div>
      </div>
      <p className="fg-origin-note">CORS compares origins. Cookie scope uses the host or domain and path. Cookies can be shared across ports.</p>
    </div>
  </section>;
}

function HttpEnvelope() {
  const [sample, setSample] = useState(HTTP_STATUS_SAMPLES[0]);
  return <section className="fg-http" aria-labelledby="fg-http-heading">
    <header className="fg-http-bar"><h3 id="fg-http-heading">HTTP message envelope</h3>
      <div className="fg-statuses" role="group" aria-label="Response status code">
        {HTTP_STATUS_SAMPLES.map(item => <button type="button" key={item.code} data-family={item.family}
          aria-pressed={item.code === sample.code} onClick={() => setSample(item)}>{item.code}</button>)}
      </div>
    </header>
    <div className="fg-envelope">
      <section><h4>Request</h4><small>Request line</small><code>GET /api/grades?studentId=104 HTTP/1.1</code>
        <small>Headers</small><code>Host: campushub.edu<br />Cookie: campushub_sid=...</code>
      </section>
      <section key={sample.code} className="fg-selection" data-family={sample.family} aria-live="polite"><h4>Response <span className="fg-family">{sample.family}</span></h4>
        <small>Status line</small><code className="fg-status-line">HTTP/1.1 {sample.code} {reasonPhrases[sample.code]}</code>
        <small>Headers</small><code>{sample.headers.join('\n')}</code>
        <small>JSON body</small><code>{sample.bodyPreview}</code>
      </section>
    </div>
    <div className="fg-http-reading"><strong>{reasonPhrases[sample.code]}</strong><p>{sample.meaning}</p><p><b>CampusHub example</b> {sample.campushubExample}</p></div>
  </section>;
}

function ToolsDrawer() {
  const [index, setIndex] = useState(0);
  const active = DEVTOOLS_TABS[index];
  function navigate(event: KeyboardEvent<HTMLButtonElement>, current: number) {
    const n = DEVTOOLS_TABS.length;
    const keys: Record<string, number> = { ArrowLeft: (current + n - 1) % n, ArrowRight: (current + 1) % n, Home: 0, End: n - 1 };
    const next = keys[event.key];
    if (next === undefined) return;
    event.preventDefault();
    setIndex(next);
    document.getElementById(`fg-tab-${DEVTOOLS_TABS[next].id}`)?.focus();
  }
  return <section className="fg-tools" aria-labelledby="fg-tools-heading">
    <header><h3 id="fg-tools-heading">DevTools</h3><div className="fg-shortcuts"><kbd>Cmd+Opt+I</kbd><span>or</span><kbd>F12</kbd></div></header>
    <div role="tablist" aria-label="DevTools panels" className="fg-tool-tabs">{DEVTOOLS_TABS.map((tab, i) =>
      <button key={tab.id} id={`fg-tab-${tab.id}`} type="button" role="tab" aria-selected={index === i}
        aria-controls="fg-tool-panel" tabIndex={index === i ? 0 : -1} onKeyDown={event => navigate(event, i)}
        onClick={() => setIndex(i)}>{tab.tabName.replace(' -> ', ' → ')}</button>
    )}</div>
    <div id="fg-tool-panel" role="tabpanel" tabIndex={0} aria-labelledby={`fg-tab-${active.id}`}>
      <div className="fg-tool-content fg-selection" key={active.id}><div><p>{active.whatItShows}</p>
        {active.id !== 'network' && <small>{active.shortcut.replaceAll(' -> ', ' → ')}</small>}</div>
        <div className="fg-check"><h4>First check</h4><p>{active.firstCheck}</p><Link to={active.tryInRoute}>{active.tryInLabel}</Link></div>
      </div>
    </div>
  </section>;
}

export function PrimerFieldGuide() {
  return <section className="primer-field-guide" aria-labelledby="field-guide-heading">
    <header className="primer-section-head"><h2 id="field-guide-heading">Before you open a lab</h2></header>
    <div className="atlas fg-workbench"><AddressInspector /><HttpEnvelope /><ToolsDrawer /></div>
  </section>;
}
