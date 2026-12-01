import { Link } from 'react-router-dom';
import { BOUNDARIES } from '../data/curriculum';
import { SystemMap } from '../components/SystemMap';

export function HomePage() {
  return (
    <div className="container">
      <section className="home-hero">
        <div className="home-hero__grid">
          <div>
            <h1>Inspect, break, and harden the systems AI generates</h1>
            <p className="home-hero__lead">
              An interactive undergraduate computer science studio centered on one running
              application, <strong>CampusHub</strong>. Instead of memorizing rules, students
              interact with every boundary where login, security, performance, packaging, and
              production deployments fail.
            </p>
          </div>

          <div className="track1-banner">
            <span className="track1-banner__label">Track 1 · Start here before writing code</span>
            <h2>Building With AI: Harnesses, Models &amp; API Keys</h2>
            <p>
              How coding agents verify work, when to pick fast vs. reasoning vs. local models, and
              why API keys and budgets belong behind a server proxy.
            </p>
            <div className="track1-banner__actions">
              <Link to="/ai-setup" className="btn btn--primary">
                Open AI Setup Studio
              </Link>
              <Link to="/faculty" className="btn">
                Faculty Syllabus
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="map-section" aria-labelledby="system-map-heading">
        <div className="map-section__head">
          <h2 id="system-map-heading">Track 2 · The 7 System Boundaries</h2>
          <span className="map-section__hint">
            Hover or focus any boundary to inspect AI failure modes. Click to enter its live studio.
          </span>
        </div>

        <SystemMap />

        <div className="boundary-index" aria-label="All seven boundaries">
          {BOUNDARIES.map((b) => (
            <Link key={b.slug} to={b.route} className="boundary-row">
              <div>
                <div className="boundary-row__top">
                  <span className="boundary-row__num">Boundary 0{b.number}</span>
                  <span className="boundary-row__tag">{b.layerTag}</span>
                </div>
                <h3 style={{ marginTop: '0.35rem', marginBottom: '0.3rem' }}>{b.title}</h3>
                <p>{b.subtitle}</p>
              </div>
              <span style={{ fontSize: '0.84rem', color: 'var(--accent)', fontWeight: 500 }}>
                Open interactive lab
              </span>
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}
