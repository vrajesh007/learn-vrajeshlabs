import { useMemo, useState } from 'react';
import { StudioShell } from '../components/StudioShell';
import { CodeDiffView } from '../components/CodeDiffView';
import { BOUNDARIES } from '../data/curriculum';
import { computeDbMetrics } from '../lib/engines';

const meta = BOUNDARIES[4];

export function DataPerfStudio() {
  const [mode, setMode] = useState<'vulnerable' | 'hardened'>('vulnerable');
  const [tab, setTab] = useState('index');
  const [totalRows, setTotalRows] = useState(100_000);
  const [coursesPerStudent, setCoursesPerStudent] = useState(20);

  const isHardened = mode === 'hardened';

  const metrics = useMemo(
    () =>
      computeDbMetrics({
        totalRows,
        indexed: isHardened,
        coursesPerStudent,
        joinQuery: isHardened,
      }),
    [totalRows, isHardened, coursesPerStudent],
  );

  // 200-block visual representation of table pages
  const blocks = useMemo(() => {
    const arr: ('idle' | 'scanned' | 'btree' | 'hit')[] = Array.from({ length: 200 }, () => 'idle');
    if (!isHardened) {
      const scanFraction = Math.min(200, Math.max(20, Math.round((totalRows / 100_000) * 200)));
      for (let i = 0; i < scanFraction; i++) {
        arr[i] = i === scanFraction - 1 ? 'hit' : 'scanned';
      }
    } else {
      const btreePath = [10, 48, 112, 167];
      for (const idx of btreePath) arr[idx] = 'btree';
      arr[184] = 'hit';
      arr[185] = 'hit';
    }
    return arr;
  }, [isHardened, totalRows]);

  const maxBar = Math.max(metrics.p99Ms, 100);

  return (
    <StudioShell
      badge="Boundary 05 / 07 · Storage & Latency"
      title={meta.title}
      subtitle={meta.subtitle}
      mode={mode}
      onModeChange={setMode}
      tabs={[
        { id: 'index', label: '1. Full Table Scan vs. B-Tree Index' },
        { id: 'nplus1', label: '2. N+1 Query Storm & Tail Latency' },
      ]}
      activeTab={tab}
      onTabChange={setTab}
      whyAiBreaks="On a laptop with 12 seed rows, a sequential scan and an N+1 ORM loop both finish in 4ms. AI ships them without indexes or joins, and the portal freezes once real semester data arrives."
      verifyIn30s={meta.verifyIn30s}
      vivaQuestion={meta.vivaQuestion}
      vivaAnswer={meta.vivaAnswer}
      currentBoundaryIndex={4}
    >
      {tab === 'index' && (
        <div className="studio-split">
          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">CampusHub Enrollments Table</span>
              <span className={`pill ${isHardened ? 'pill--safe' : 'pill--danger'}`}>
                {isHardened ? 'B-Tree Index Scan' : 'Sequential Full Scan'}
              </span>
            </div>
            <div className="pane__body">
              <div className="field">
                <label htmlFor="rows-slider">
                  Dataset volume: <strong>{totalRows.toLocaleString()} rows</strong>
                </label>
                <input
                  id="rows-slider"
                  type="range"
                  min={1000}
                  max={100000}
                  step={1000}
                  value={totalRows}
                  onChange={(e) => setTotalRows(Number(e.target.value))}
                />
              </div>

              <div className="metric-row">
                <div className="metric-box">
                  <div className="metric-box__label">Rows Examined</div>
                  <div
                    className={`metric-box__val ${
                      isHardened ? 'metric-box__val--safe' : 'metric-box__val--danger'
                    }`}
                  >
                    {metrics.rowsExamined.toLocaleString()}
                  </div>
                </div>
                <div className="metric-box">
                  <div className="metric-box__label">B-Tree Hops (log2 N)</div>
                  <div className="metric-box__val">{isHardened ? metrics.btreeSteps : 'N/A'}</div>
                </div>
                <div className="metric-box">
                  <div className="metric-box__label">p50 Latency</div>
                  <div
                    className={`metric-box__val ${
                      isHardened ? 'metric-box__val--safe' : 'metric-box__val--danger'
                    }`}
                  >
                    {metrics.p50Ms}ms
                  </div>
                </div>
              </div>

              <div className="code-panel">
                <div className="code-panel__bar">
                  <span>EXPLAIN ANALYZE</span>
                  <span>PostgreSQL / SQLite Planner</span>
                </div>
                <div style={{ padding: '0.75rem 0.9rem' }} className="mono">
                  {metrics.planSummary}
                </div>
              </div>
            </div>
          </section>

          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">X-Ray: Disk Pages Touched (200 Pages)</span>
              <span className="pill">
                {isHardened ? '4 index hops -> 2 leaf hits' : 'Scans every page sequentially'}
              </span>
            </div>
            <div className="pane__body">
              <div className="db-grid" aria-label="Database page scan visualization">
                {blocks.map((status, i) => (
                  <div
                    key={i}
                    className={`db-cell ${
                      status === 'scanned'
                        ? 'db-cell--scanned'
                        : status === 'btree'
                          ? 'db-cell--btree'
                          : status === 'hit'
                            ? 'db-cell--hit'
                            : ''
                    }`}
                  />
                ))}
              </div>
              <div className="chip-row" style={{ fontSize: '0.8rem', color: 'var(--ink-3)' }}>
                <span className="pill pill--danger">Red: wasted full-scan pages</span>
                <span className="pill pill--info">Blue: B-Tree index hops</span>
                <span className="pill pill--safe">Green: matching student rows</span>
              </div>
              <CodeDiffView
                title="migrations/004_enrollments_index.sql"
                lines={
                  isHardened
                    ? [
                        { lineNumber: 1, code: 'CREATE INDEX idx_enrollments_student_sem', state: 'fixed' },
                        { lineNumber: 2, code: '  ON enrollments (student_id, semester);', state: 'fixed' },
                      ]
                    : [
                        { lineNumber: 1, code: '-- Missing composite index on (student_id, semester)', state: 'bug' },
                        { lineNumber: 2, code: 'SELECT * FROM enrollments WHERE student_id = 104 AND semester = 4;', state: 'bug' },
                      ]
                }
              />
            </div>
          </section>
        </div>
      )}

      {tab === 'nplus1' && (
        <div className="studio-split">
          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">Timetable Loader (Courses per Student)</span>
              <span className={`pill ${isHardened ? 'pill--safe' : 'pill--danger'}`}>
                {metrics.queryCount} SQL {metrics.queryCount === 1 ? 'Query' : 'Queries'}
              </span>
            </div>
            <div className="pane__body">
              <div className="field">
                <label htmlFor="courses-slider">
                  Enrolled items loaded on page: <strong>{coursesPerStudent} courses</strong>
                </label>
                <input
                  id="courses-slider"
                  type="range"
                  min={2}
                  max={50}
                  step={1}
                  value={coursesPerStudent}
                  onChange={(e) => setCoursesPerStudent(Number(e.target.value))}
                />
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.6rem' }}>
                <div className="bar-row">
                  <span>p50</span>
                  <div className="bar-track">
                    <div
                      className={`bar-fill ${isHardened ? 'bar-fill--safe' : ''}`}
                      style={{ width: `${Math.min(100, (metrics.p50Ms / maxBar) * 100)}%` }}
                    />
                  </div>
                  <span>{metrics.p50Ms}ms</span>
                </div>
                <div className="bar-row">
                  <span>p95</span>
                  <div className="bar-track">
                    <div
                      className={`bar-fill ${isHardened ? 'bar-fill--safe' : 'bar-fill--danger'}`}
                      style={{ width: `${Math.min(100, (metrics.p95Ms / maxBar) * 100)}%` }}
                    />
                  </div>
                  <span>{metrics.p95Ms}ms</span>
                </div>
                <div className="bar-row">
                  <span>p99</span>
                  <div className="bar-track">
                    <div
                      className={`bar-fill ${isHardened ? 'bar-fill--safe' : 'bar-fill--danger'}`}
                      style={{ width: `${Math.min(100, (metrics.p99Ms / maxBar) * 100)}%` }}
                    />
                  </div>
                  <span>{metrics.p99Ms}ms</span>
                </div>
              </div>

              <div className={`callout ${isHardened ? 'callout--safe' : 'callout--danger'}`}>
                {isHardened
                  ? '1 round trip: Single JOIN fetches courses + rooms + lecturers together. Tail latency (p99) stays flat even for students with 50 rows.'
                  : `N+1 Storm (${metrics.queryCount} round trips): 1 query fetches course IDs, then a for-loop runs ${coursesPerStudent} separate SELECTs. Heavy students hit ${metrics.p99Ms}ms p99 wait times.`}
              </div>
            </div>
          </section>

          <section className="pane">
            <div className="pane__head">
              <span className="pane__title">X-Ray: ORM Loop vs. Single JOIN</span>
              <span className="pill">{isHardened ? '1 query' : `1 + ${coursesPerStudent} queries`}</span>
            </div>
            <div className="pane__body">
              <CodeDiffView
                title="src/routes/timetable.ts"
                lines={
                  isHardened
                    ? [
                        { lineNumber: 1, code: 'const rows = await db.query(`', state: 'fixed' },
                        { lineNumber: 2, code: '  SELECT e.course_id, c.title, l.name AS lecturer', state: 'fixed' },
                        { lineNumber: 3, code: '  FROM enrollments e JOIN courses c ON c.id = e.course_id', state: 'fixed' },
                        { lineNumber: 4, code: '  JOIN lecturers l ON l.id = c.lecturer_id WHERE e.student_id = ?`, [id]);', state: 'fixed' },
                      ]
                    : [
                        { lineNumber: 1, code: 'const enrollments = await db.findEnrollments(studentId); // 1 query' },
                        { lineNumber: 2, code: 'for (const e of enrollments) {', state: 'bug' },
                        { lineNumber: 3, code: '  e.lecturer = await db.findLecturer(e.courseId); // +N queries!', state: 'bug' },
                        { lineNumber: 4, code: '}' },
                      ]
                }
              />
            </div>
          </section>
        </div>
      )}
    </StudioShell>
  );
}
