import crypto from 'node:crypto';
import http from 'node:http';
import { createCampusDb, verifyPassword } from './db.mjs';

function escapeHtml(raw) {
  return String(raw)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function parseCookies(header) {
  const out = {};
  if (!header) return out;
  for (const part of header.split(';')) {
    const idx = part.indexOf('=');
    if (idx > 0) {
      out[part.slice(0, idx).trim()] = part.slice(idx + 1).trim();
    }
  }
  return out;
}

async function readJsonBody(req) {
  const chunks = [];
  for await (const chunk of req) chunks.push(chunk);
  const raw = Buffer.concat(chunks).toString('utf8');
  if (!raw) return {};
  try {
    return JSON.parse(raw);
  } catch {
    return {};
  }
}

export function createCampusServer({ mode = 'vulnerable' } = {}) {
  const { db, resetQueryCount, getQueryCount } = createCampusDb(mode);
  const isHardened = mode === 'hardened';

  const getSessionStudent = (req) => {
    const cookies = parseCookies(req.headers.cookie);
    const sid = cookies.campushub_sid;
    if (!sid) return null;
    const row = db
      .prepare(
        'SELECT s.id, s.email, s.name, s.role FROM sessions sess JOIN students s ON s.id = sess.student_id WHERE sess.sid = ?',
      )
      .get(sid);
    return row ?? null;
  };

  const sendJson = (res, status, data, extraHeaders = {}) => {
    res.writeHead(status, {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    });
    res.end(JSON.stringify(data));
  };

  const server = http.createServer(async (req, res) => {
    const url = new URL(req.url ?? '/', 'http://127.0.0.1');
    const path = url.pathname;
    const method = (req.method ?? 'GET').toUpperCase();

    // CORS headers (Boundary 02)
    const origin = req.headers.origin;
    const corsHeaders = isHardened
      ? {
          'Access-Control-Allow-Origin': 'http://localhost:4000',
          Vary: 'Origin',
        }
      : {
          // BUG: wildcard * paired with credentials: true (invalid in browsers)
          'Access-Control-Allow-Origin': '*',
          'Access-Control-Allow-Credentials': 'true',
        };

    if (method === 'OPTIONS') {
      res.writeHead(204, {
        ...corsHeaders,
        'Access-Control-Allow-Methods': 'GET, POST, OPTIONS',
        'Access-Control-Allow-Headers': 'Content-Type',
      });
      res.end();
      return;
    }

    // Minimal live HTML page showing comments (Boundary 01 XSS)
    if (method === 'GET' && path === '/') {
      const comments = db.prepare('SELECT author, body FROM comments ORDER BY id DESC').all();
      const items = comments
        .map((c) => {
          const renderedBody = isHardened ? escapeHtml(c.body) : c.body; // BUG: raw HTML injection in vulnerable mode
          return `<li><strong>${escapeHtml(c.author)}:</strong> ${renderedBody}</li>`;
        })
        .join('');

      res.writeHead(200, {
        'Content-Type': 'text/html; charset=utf-8',
        ...(isHardened ? { 'Content-Security-Policy': "default-src 'self'" } : {}),
      });
      res.end(`<!doctype html>
<html lang="en">
<head><meta charset="utf-8"><title>CampusHub Lab (${mode})</title></head>
<body style="font-family:system-ui;max-width:680px;margin:2rem auto;padding:0 1rem">
  <h1>CampusHub Lab — Mode: ${mode}</h1>
  <p>Endpoints: <code>POST /api/login</code>, <code>GET /api/grades/104</code>, <code>GET /api/lecturers?name=O'Neill</code>, <code>GET /api/timetable/104</code>, <code>POST /api/comments</code></p>
  <h2>Discussion Board</h2>
  <ul>${items}</ul>
</body>
</html>`);
      return;
    }

    // Health & readiness probes (Boundary 07)
    if (method === 'GET' && (path === '/healthz' || path === '/readyz')) {
      const check = db.prepare('SELECT 1 AS ok').get();
      return sendJson(res, check?.ok === 1 ? 200 : 503, { ok: check?.ok === 1, mode });
    }

    // Login (Boundary 03: PBKDF2 + HttpOnly/SameSite cookies)
    if (method === 'POST' && path === '/api/login') {
      const body = await readJsonBody(req);
      const email = String(body.email ?? '');
      const password = String(body.password ?? '');
      const student = db
        .prepare('SELECT id, email, name, role, password_hash FROM students WHERE email = ?')
        .get(email);

      if (!student || !verifyPassword(password, student.password_hash, mode)) {
        return sendJson(res, 401, { error: 'Invalid credentials' }, corsHeaders);
      }

      const sid = crypto.randomBytes(16).toString('hex');
      db.prepare('INSERT INTO sessions (sid, student_id, created_at) VALUES (?, ?, ?)').run(
        sid,
        student.id,
        Date.now(),
      );

      const cookieHeader = isHardened
        ? `campushub_sid=${sid}; Path=/; HttpOnly; SameSite=Lax; Max-Age=1800`
        : `campushub_sid=${sid}; Path=/; Max-Age=1800`; // BUG: missing HttpOnly & SameSite

      return sendJson(
        res,
        200,
        { id: student.id, name: student.name, email: student.email },
        { ...corsHeaders, 'Set-Cookie': cookieHeader },
      );
    }

    // Grades endpoint (Boundary 03: AuthN vs AuthZ / IDOR)
    if (method === 'GET' && path.startsWith('/api/grades/')) {
      const user = getSessionStudent(req);
      if (!user) return sendJson(res, 401, { error: 'Unauthorized' }, corsHeaders);

      const targetId = Number(path.split('/').pop());
      if (isHardened && user.role !== 'faculty' && user.id !== targetId) {
        return sendJson(res, 403, { error: 'Forbidden: cannot read another student’s grades' }, corsHeaders);
      }

      const grades = db
        .prepare(
          'SELECT c.code, c.title, e.grade FROM enrollments e JOIN courses c ON c.id = e.course_id WHERE e.student_id = ?',
        )
        .all(targetId);
      const student = db.prepare('SELECT id, name FROM students WHERE id = ?').get(targetId);

      return sendJson(res, 200, { student, grades }, corsHeaders);
    }

    // Lecturer search (Boundary 04: SQL Injection on O'Neill)
    if (method === 'GET' && path === '/api/lecturers') {
      const q = String(url.searchParams.get('name') ?? '');
      try {
        const rows = isHardened
          ? db
              .prepare('SELECT id, name, office FROM lecturers WHERE name LIKE ?')
              .all(`%${q}%`)
          : db
              // BUG: raw string interpolation crashes on O'Neill and allows SQL injection
              .prepare(`SELECT id, name, office, private_salary_note FROM lecturers WHERE name LIKE '%${q}%'`)
              .all();
        return sendJson(res, 200, { lecturers: rows }, corsHeaders);
      } catch (err) {
        return sendJson(
          res,
          500,
          { error: 'SQL syntax error', detail: err instanceof Error ? err.message : String(err) },
          corsHeaders,
        );
      }
    }

    // Timetable endpoint (Boundary 05: N+1 loop vs single JOIN)
    if (method === 'GET' && path.startsWith('/api/timetable/')) {
      const targetId = Number(path.split('/').pop());
      resetQueryCount();

      let classes;
      if (isHardened) {
        classes = db
          .prepare(
            `SELECT c.code, c.title, c.room, l.name AS lecturer
             FROM enrollments e
             JOIN courses c ON c.id = e.course_id
             JOIN lecturers l ON l.id = c.lecturer_id
             WHERE e.student_id = ?`,
          )
          .all(targetId);
      } else {
        // BUG: N+1 query storm inside a loop
        const enrollments = db
          .prepare('SELECT course_id FROM enrollments WHERE student_id = ?')
          .all(targetId);
        classes = enrollments.map((row) =>
          db
            .prepare(
              'SELECT c.code, c.title, c.room, l.name AS lecturer FROM courses c JOIN lecturers l ON l.id = c.lecturer_id WHERE c.id = ?',
            )
            .get(row.course_id),
        );
      }

      const sqlQueryCount = getQueryCount();
      return sendJson(
        res,
        200,
        { studentId: targetId, sqlQueryCount, classes },
        { ...corsHeaders, 'X-SQL-Queries': String(sqlQueryCount), 'X-Lab-Mode': mode },
      );
    }

    // Comments POST (Boundary 01 XSS)
    if (method === 'POST' && path === '/api/comments') {
      const body = await readJsonBody(req);
      const author = String(body.author ?? 'Anonymous').slice(0, 60);
      const text = String(body.body ?? '').slice(0, 500);
      db.prepare('INSERT INTO comments (author, body) VALUES (?, ?)').run(author, text);
      return sendJson(res, 201, { saved: true }, corsHeaders);
    }

    sendJson(res, 404, { error: 'Not found' }, corsHeaders);
  });

  return { server, db, mode };
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const mode = process.env.LAB_MODE === 'hardened' ? 'hardened' : 'vulnerable';
  const port = Number(process.env.PORT ?? 4000);
  const { server } = createCampusServer({ mode });
  server.listen(port, '127.0.0.1', () => {
    console.log(`CampusHub Lab (${mode}) listening on http://127.0.0.1:${port}`);
  });
}
