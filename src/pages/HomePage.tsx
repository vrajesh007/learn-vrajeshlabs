import { Link } from 'react-router-dom';
import { BOUNDARIES } from '../data/curriculum';
import { SystemMap } from '../components/SystemMap';

export function HomePage() {
  return (
    <div className="container course-home">
      <header className="course-intro">
        <div className="intro-title">
          <p className="course-label"><span aria-hidden="true" /> Undergraduate computer science</p>
          <h1>Inside an AI-built app.</h1>
          <p className="intro-deck">
            Trace a request through CampusHub. Inspect where AI-generated code fails, then change
            the implementation and watch the system respond. New to web dev or AI?{' '}
            <Link to="/primer" style={{ color: 'var(--accent)', textDecoration: 'underline' }}>
              Start with the 3-minute Day 0 Primer
            </Link>
            .
          </p>
        </div>
        <div className="setup-entry">
          <span className="track-label">Track 01 <i>/</i> Getting started</span>
          <Link to="/ai-setup">Building with AI <span aria-hidden="true">↗</span></Link>
          <p>Set up a coding harness, choose a model, and verify its work.</p>
        </div>
      </header>
      <SystemMap />
      <section className="studio-directory" aria-labelledby="index-heading">
        <div className="directory-head"><h2 id="index-heading">Studio index</h2><Link to="/faculty">View faculty syllabus</Link></div>
        {BOUNDARIES.map(b => <Link to={b.route} key={b.id} className="directory-row">
          <span className="directory-num">0{b.number}</span><h3>{b.title}</h3><span className="directory-topic">{b.layerTag}</span><span className="directory-open">Open studio</span>
        </Link>)}
      </section>
    </div>
  );
}
