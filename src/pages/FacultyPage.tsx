import { Link } from 'react-router-dom';
import { CLASSROOM_NOTES, GRADING_PARTS, SYLLABUS_ROWS } from '../data/faculty';
import '../styles/faculty.css';

export function FacultyPage() {
  return (
    <div className="container faculty-page">
      <header className="faculty-intro">
        <p className="course-label">
          <span aria-hidden="true" />
          Course notes for CS faculty
        </p>
        <h1>How this works in a real semester.</h1>
        <div className="faculty-intro__prose">
          <p>
            Most undergraduates can now generate a working login screen and backend in ten minutes
            with a coding assistant. The app opens on <code>localhost</code>, so it feels finished—until
            you ask where the session cookie lives, why one student can read another student&apos;s
            grades, or why a timetable page runs twenty-one database queries.
          </p>
          <p>
            This studio does not pretend AI tools are going away, and it does not grade syntax
            memorization. It assumes students will use AI to write code, and spends the semester
            teaching them to <strong>inspect, break, review, and operate</strong> what gets built.
          </p>
        </div>
      </header>

      <section className="faculty-section" aria-labelledby="format-heading">
        <div className="faculty-section__head">
          <h2 id="format-heading">Running it week to week</h2>
          <span className="faculty-section__note">
            Designed as a 14-week undergraduate elective, or trimmed to a 6-week studio module inside Software Engineering.
          </span>
        </div>

        <div className="classroom-strip">
          {CLASSROOM_NOTES.map((item) => (
            <div key={item.label} className="classroom-item">
              <span className="classroom-item__label">{item.label}</span>
              <p>{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="faculty-section" aria-labelledby="grading-heading">
        <div className="faculty-section__head">
          <h2 id="grading-heading">Grading when students have AI</h2>
          <span className="faculty-section__note">
            Every component asks for evidence a student has to trace themselves.
          </span>
        </div>

        <div className="grading-list">
          {GRADING_PARTS.map((part) => (
            <article key={part.title} className="grading-row">
              <div className="grading-row__weight">{part.weight}</div>
              <div>
                <h3>{part.title}</h3>
              </div>
              <div>
                <p className="grading-row__summary">{part.summary}</p>
                <p className="grading-row__example">{part.example}</p>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className="faculty-section" aria-labelledby="schedule-heading">
        <div className="faculty-section__head">
          <h2 id="schedule-heading">14-week outline</h2>
          <span className="faculty-section__note">
            Every row links directly to the interactive studio used in lecture and lab.
          </span>
        </div>

        <div className="faculty-table-wrap">
          <table className="faculty-table">
            <thead>
              <tr>
                <th>Weeks</th>
                <th>Studio</th>
                <th>What students inspect</th>
                <th>What they submit</th>
              </tr>
            </thead>
            <tbody>
              {SYLLABUS_ROWS.map((row) => (
                <tr key={row.weeks}>
                  <td className="faculty-table__week">{row.weeks}</td>
                  <td>
                    <Link to={row.route} className="faculty-table__link">
                      {row.module}
                    </Link>
                  </td>
                  <td>{row.inClass}</td>
                  <td>{row.turnIn}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <aside className="faculty-footer-note">
          <p>
            <strong>Want to test a live lecture moment right now?</strong> Turn on{' '}
            <strong>Projector</strong> in the top bar, open Boundary 03, and hit{' '}
            <code>POST /api/auth-demo</code> with Chrome DevTools open.
          </p>
          <div className="chip-row">
            <Link to="/primer" className="btn btn--sm">
              Read Day 0 Primer
            </Link>
            <Link to="/boundary/identity" className="btn btn--sm btn--primary">
              Try Boundary 03 Live
            </Link>
          </div>
        </aside>
      </section>
    </div>
  );
}
