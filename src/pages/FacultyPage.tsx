import { Link } from 'react-router-dom';
import { CLASSROOM_NOTES, GRADING_PARTS, SYLLABUS_ROWS } from '../data/faculty';
import { ArchitectureGlyph } from '../components/ArchitectureGlyph';
import '../styles/faculty.css';

function studioId(route: string) {
  return route.split('/').pop()!;
}

function SemesterMap() {
  return <nav className="semester-map atlas" aria-labelledby="map-heading">
    <header><h2 id="map-heading">Semester at a glance</h2><span>14 weeks</span></header>
    <ol>{SYLLABUS_ROWS.map(row => {
      const weeks = row.weeks.match(/\d+/g)!.map(Number);
      const [first, last = first] = weeks;
      return <li key={row.route}>
        <a href={'#syllabus-' + studioId(row.route)}>
          <span className="semester-range">{row.weeks.replace(/^Weeks? /, '')}</span>
          <span>{row.module.replace(/^\d+ · /, '')}</span>
          <span className="semester-track" aria-hidden="true"><i style={{ gridColumn: first + ' / ' + (last + 1) }} /></span>
        </a>
      </li>;
    })}</ol>
  </nav>;
}

export function FacultyPage() {
  return <div className="container faculty-page">
    <header className="faculty-intro">
      <div>
        <p className="course-label"><span aria-hidden="true" />Course notes for CS faculty</p>
        <h1>Teaching with CampusHub.</h1>
        <p className="intro-deck">A student builds a login screen with AI. It works on <code>localhost</code>. Can they show where the session lives and prove that one student can’t read another’s grades?</p>
        <p className="faculty-intro-note">Across a semester, students inspect, break, review, and operate the apps they build with a coding assistant.</p>
        <nav className="faculty-contents" aria-label="Teaching guide sections">
          <a href="#format-heading">Class format</a><a href="#grading-heading">Grading</a><a href="#schedule-heading">Full syllabus</a>
        </nav>
      </div>
      <SemesterMap />
    </header>

    <section className="faculty-section" aria-labelledby="format-heading">
      <header className="faculty-section-head">
        <h2 id="format-heading">Running it week to week</h2>
        <p>Teach the full 14-week elective or use a six-week module in Software Engineering.</p>
      </header>
      <dl className="classroom-strip">{CLASSROOM_NOTES.map(note => <div key={note.label}>
        <dt>{note.label}</dt><dd>{note.detail}</dd>
      </div>)}</dl>
    </section>

    <section className="faculty-section" aria-labelledby="grading-heading">
      <header className="faculty-section-head">
        <h2 id="grading-heading">Grading when students have AI</h2>
        <p>Each assessment asks for evidence the student can trace themselves.</p>
      </header>
      <div className="faculty-grades">{GRADING_PARTS.map(part => <article key={part.title}>
        <div className="grade-weight"><strong>{part.weight}</strong>
          <span aria-hidden="true"><i style={{ width: part.weight }} /></span>
        </div>
        <h3>{part.title}</h3>
        <div><p>{part.summary}</p><p className="grade-example">{part.example}</p></div>
      </article>)}</div>
    </section>

    <section className="faculty-section" aria-labelledby="schedule-heading">
      <header className="faculty-section-head"><h2 id="schedule-heading">14-week syllabus</h2>
        <p>Open a studio to try the same activity students use in lecture and lab.</p>
      </header>
      <ol className="faculty-syllabus">{SYLLABUS_ROWS.map(row => {
        const id = studioId(row.route);
        return <li key={row.route} id={'syllabus-' + id} tabIndex={-1}>
          <div className="syllabus-studio">
            <svg viewBox="-76 -52 142 110" aria-hidden="true"><ArchitectureGlyph kind={id === 'primer' ? 'browser' : id} /></svg>
            <div><span>{row.weeks}</span><h3><Link to={row.route}>{row.module} <small aria-hidden="true">↗</small></Link></h3></div>
          </div>
          <dl><div><dt>What students inspect</dt><dd>{row.inClass}</dd></div>
            <div><dt>What they submit</dt><dd>{row.turnIn}</dd></div></dl>
        </li>;
      })}</ol>
    </section>

    <aside className="faculty-footer-note">
      <div><h2>Try a live lecture</h2><p>Turn on Projector in the top bar. Open Boundary 03 and inspect <code>POST /api/auth-demo</code> in Chrome DevTools.</p></div>
      <div className="chip-row"><Link to="/primer" className="btn btn--sm">Read Day 0 Primer</Link>
        <Link to="/boundary/identity" className="btn btn--sm btn--primary">Try Boundary 03 Live</Link></div>
    </aside>
  </div>;
}
