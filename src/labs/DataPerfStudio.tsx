import { useState } from 'react';
import { StudioShell } from '../components/StudioShell';
import { StudioFilm } from '../components/StudioFilm';
import { CodeDiffView } from '../components/CodeDiffView';
import { TelemetryConsole, TelemetryStat } from '../components/TelemetryConsole';
import { DatabaseTrace, LatencyCurve } from '../components/DatabaseTrace';
import { BOUNDARIES } from '../data/curriculum';
import { computeDbMetrics } from '../lib/engines';

const meta = BOUNDARIES[4];

export function DataPerfStudio() {
  const [mode, setMode] = useState<'vulnerable' | 'hardened'>('vulnerable');
  const [tab, setTab] = useState('index');
  const [totalRows, setTotalRows] = useState(100_000);
  const [courses, setCourses] = useState(20);
  const indexed = mode === 'hardened';
  const isIndex = tab === 'index';
  const inputs = { totalRows, coursesPerStudent: courses };
  const metrics = computeDbMetrics({ ...inputs, indexed, joinQuery: indexed });
  const alternative = computeDbMetrics({ ...inputs, indexed: !indexed, joinQuery: !indexed });

  return (
    <StudioShell
      badge="Boundary 05 / 07 · Storage & Latency"
      title={meta.title}
      subtitle={meta.subtitle}
      mode={mode}
      onModeChange={setMode}
      tabs={[
        { id: 'index', label: 'Full scan & B-tree index' },
        { id: 'nplus1', label: 'N+1 queries & tail latency' },
      ]}
      activeTab={tab}
      onTabChange={setTab}
      whyAiBreaks="On a laptop with 12 seed rows, a sequential scan and an N+1 ORM loop both finish in 4ms. AI ships them without indexes or joins, and the portal freezes once real semester data arrives."
      verifyIn30s={meta.verifyIn30s}
      vivaQuestion={meta.vivaQuestion}
      vivaAnswer={meta.vivaAnswer}
      currentBoundaryIndex={4}
    >
      <StudioFilm title="Why 4ms on Your Laptop Becomes 4s in Prod" mediaPath="/media/data/indexes-and-nplus1" duration="2:15" />
      <TelemetryConsole title="Query profiler" service="campushub-db">
        <div className="tele-layout">
          <div className="tele-plot">
            {isIndex
              ? <DatabaseTrace key={`${mode}-${totalRows}`} indexed={indexed} totalRows={totalRows} />
              : <LatencyCurve metrics={metrics} alternative={alternative} indexed={indexed} />}
          </div>
          <aside className="tele-desk">
            <h3>{isIndex ? 'Execution plan' : 'Query workload'}</h3>
            <label className="tele-field" htmlFor={isIndex ? 'rows-slider' : 'courses-slider'}>
              <span>{isIndex ? 'Dataset volume' : 'Courses per student'}</span>
              <strong>{isIndex ? `${totalRows.toLocaleString()} rows` : courses}</strong>
            </label>
            {isIndex
              ? <input id="rows-slider" type="range" min="1000" max="100000" step="1000" value={totalRows} onChange={e => setTotalRows(Number(e.target.value))} />
              : <input id="courses-slider" type="range" min="2" max="50" value={courses} onChange={e => setCourses(Number(e.target.value))} />}
            <p>{isIndex
              ? indexed ? 'The root narrows the search to a branch. The leaf holds the matching key range.' : 'Without a composite index, the database inspects every row. Each tile groups up to 500 rows.'
              : indexed ? 'One JOIN fetches enrollments, courses and lecturers in a single round trip.' : `One query loads the enrollments. The loop then makes ${courses} more trips to fetch lecturer details.`}</p>
            {!isIndex && <div className="tele-query-strips" aria-label={`${metrics.queryCount} sequential queries`}>
              {Array.from({ length: metrics.queryCount }, (_, i) => <i key={i} style={{ background: indexed ? 'var(--safe)' : undefined }} />)}
            </div>}
            <dl className="tele-side-stats">
              {isIndex ? <>
                <TelemetryStat label="Rows examined" value={metrics.rowsExamined.toLocaleString()} />
                <TelemetryStat label="Key comparisons" value={indexed ? metrics.btreeSteps : '—'} />
              </> : <TelemetryStat label="SQL round trips" value={metrics.queryCount} />}
            </dl>
          </aside>
        </div>
        <div className="tele-db-foot">
          <dl className="tele-percentiles">
            <TelemetryStat label="p50 latency" value={metrics.p50Ms.toLocaleString()} unit="ms" />
            <TelemetryStat label="p95 latency" value={metrics.p95Ms.toLocaleString()} unit="ms" />
            <TelemetryStat label="p99 latency" value={metrics.p99Ms.toLocaleString()} unit="ms" />
          </dl>
          <p className="tele-plan"><strong>{isIndex ? 'EXPLAIN ANALYZE' : 'p99'}</strong>{isIndex ? metrics.planSummary : '99 in 100 requests finish within this time. The slowest 1% take longer.'}</p>
        </div>
      </TelemetryConsole>
      <div className="tele-source">
        <CodeDiffView
          title={isIndex ? 'migrations/004_enrollments_index.sql' : 'src/routes/timetable.ts'}
          lines={isIndex
            ? indexed ? [
              { lineNumber: 1, code: 'CREATE INDEX idx_enrollments_student_sem', state: 'fixed' },
              { lineNumber: 2, code: '  ON enrollments (student_id, semester);', state: 'fixed' },
            ] : [
              { lineNumber: 1, code: '-- Missing composite index on (student_id, semester)', state: 'bug' },
              { lineNumber: 2, code: 'SELECT * FROM enrollments WHERE student_id = 104 AND semester = 4;', state: 'bug' },
            ]
            : indexed ? [
              { lineNumber: 1, code: 'const rows = await db.query(`', state: 'fixed' },
              { lineNumber: 2, code: '  SELECT e.course_id, c.title, l.name AS lecturer', state: 'fixed' },
              { lineNumber: 3, code: '  FROM enrollments e JOIN courses c ON c.id = e.course_id', state: 'fixed' },
              { lineNumber: 4, code: '  JOIN lecturers l ON l.id = c.lecturer_id WHERE e.student_id = ?`, [id]);', state: 'fixed' },
            ] : [
              { lineNumber: 1, code: 'const enrollments = await db.findEnrollments(studentId); // 1 query' },
              { lineNumber: 2, code: 'for (const e of enrollments) {', state: 'bug' },
              { lineNumber: 3, code: '  e.lecturer = await db.findLecturer(e.courseId); // +N queries!', state: 'bug' },
              { lineNumber: 4, code: '}' },
            ]}
        />
      </div>
    </StudioShell>
  );
}
