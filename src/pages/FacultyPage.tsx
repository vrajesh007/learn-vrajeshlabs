import { Link } from 'react-router-dom';
import { ASSESSMENT_PILLARS, SYLLABUS_WEEKS } from '../data/faculty';

export function FacultyPage() {
  return (
    <div className="container">
      <header className="page-header">
        <span className="mono" style={{ color: 'var(--accent)', fontSize: '0.82rem' }}>
          For CS Faculty &amp; Curriculum Committees
        </span>
        <h1>Teaching Systems Engineering in the AI Era</h1>
        <p>
          When undergraduates can generate full web applications in minutes with AI, traditional
          syntax assignments stop measuring engineering competence. This 14-week course framework
          shifts assessment from <em>code generation</em> to{' '}
          <strong>boundary inspection, adversarial auditing, and operational verification</strong>.
        </p>
      </header>

      <section aria-labelledby="assessment-heading" style={{ marginBottom: '2.5rem' }}>
        <h2 id="assessment-heading" style={{ fontSize: '1.65rem', marginBottom: '0.9rem' }}>
          AI-Resistant Undergraduate Assessment Model
        </h2>
        <div className="faculty-grid">
          {ASSESSMENT_PILLARS.map((pillar) => (
            <article key={pillar.title} className="editorial-card">
              <span className="editorial-card__weight">Weight: {pillar.weight}</span>
              <h3 style={{ fontSize: '1.25rem' }}>{pillar.title}</h3>
              <p style={{ fontSize: '0.92rem' }}>
                <strong>Why it resists blind vibe-coding:</strong> {pillar.whyAiProof}
              </p>
              <p style={{ fontSize: '0.9rem', color: 'var(--ink-3)' }}>
                <strong>Execution:</strong> {pillar.howItRuns}
              </p>
            </article>
          ))}
        </div>
      </section>

      <section aria-labelledby="syllabus-heading">
        <h2 id="syllabus-heading" style={{ fontSize: '1.65rem', marginBottom: '0.9rem' }}>
          14-Week Undergraduate Semester Map
        </h2>
        <div className="syllabus-table-wrap">
          <table className="syllabus-table">
            <thead>
              <tr>
                <th>Schedule</th>
                <th>Module</th>
                <th>Bloom&apos;s Focus</th>
                <th>Core Engineering Concepts</th>
                <th>Lab Deliverable</th>
              </tr>
            </thead>
            <tbody>
              {SYLLABUS_WEEKS.map((row) => (
                <tr key={row.week}>
                  <td className="mono" style={{ whiteSpace: 'nowrap', color: 'var(--accent)' }}>
                    {row.week}
                  </td>
                  <td>
                    <Link
                      to={row.boundaryRoute}
                      style={{ color: 'var(--ink)', fontWeight: 500, textDecoration: 'underline' }}
                    >
                      {row.module}
                    </Link>
                  </td>
                  <td>
                    <span className="pill">{row.bloomStage}</span>
                  </td>
                  <td>{row.focus}</td>
                  <td>{row.deliverable}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
