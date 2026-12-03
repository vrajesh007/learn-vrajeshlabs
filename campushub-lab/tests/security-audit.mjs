import assert from 'node:assert/strict';
import { after, before, describe, it } from 'node:test';
import { createCampusServer } from '../src/server.mjs';

const mode = process.env.LAB_MODE === 'hardened' ? 'hardened' : 'vulnerable';

describe(`CampusHub Lab Security & Performance Audit (LAB_MODE=${mode})`, () => {
  let server;
  let db;
  let baseUrl;
  let miraCookie = '';

  before(async () => {
    const app = createCampusServer({ mode });
    server = app.server;
    db = app.db;
    await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve));
    const addr = server.address();
    baseUrl = `http://127.0.0.1:${addr.port}`;
  });

  after(async () => {
    await new Promise((resolve) => server.close(resolve));
  });

  it('Boundary 03 · Identical passwords must produce distinct salted hashes in SQLite', () => {
    const mira = db.prepare('SELECT password_hash FROM students WHERE id = 104').get();
    const rohan = db.prepare('SELECT password_hash FROM students WHERE id = 105').get();
    assert.notEqual(
      mira.password_hash,
      rohan.password_hash,
      'Mira and Rohan share the same password and currently have identical unsalted hashes!',
    );
  });

  it('Boundary 03 · Login Set-Cookie must include HttpOnly and SameSite=Lax', async () => {
    const res = await fetch(`${baseUrl}/api/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email: 'mira@campushub.edu', password: 'campus2026!' }),
    });
    assert.equal(res.status, 200);
    const setCookie = res.headers.get('set-cookie') ?? '';
    miraCookie = setCookie.split(';')[0];
    assert.match(setCookie, /HttpOnly/i, 'Session cookie is missing HttpOnly');
    assert.match(setCookie, /SameSite=Lax/i, 'Session cookie is missing SameSite=Lax');
  });

  it('Boundary 03 · IDOR check: Mira (#104) must receive 403 Forbidden for Rohan (#105) grades', async () => {
    if (!miraCookie) {
      const login = await fetch(`${baseUrl}/api/login`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email: 'mira@campushub.edu', password: 'campus2026!' }),
      });
      miraCookie = (login.headers.get('set-cookie') ?? '').split(';')[0];
    }
    const res = await fetch(`${baseUrl}/api/grades/105`, {
      headers: { Cookie: miraCookie },
    });
    assert.equal(res.status, 403, 'IDOR leak: Mira was able to read Rohan (#105) grades!');
  });

  it('Boundary 01 · Discussion board must escape <img onerror> XSS payloads', async () => {
    const payload = '<img src=x onerror="alert(1)">';
    await fetch(`${baseUrl}/api/comments`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ author: 'Attacker', body: payload }),
    });
    const html = await (await fetch(`${baseUrl}/`)).text();
    assert.equal(
      html.includes(payload),
      false,
      'XSS vulnerability: raw <img onerror> tag rendered unescaped in HTML!',
    );
  });

  it('Boundary 02 · CORS must never combine wildcard * with Access-Control-Allow-Credentials: true', async () => {
    const res = await fetch(`${baseUrl}/api/timetable/104`);
    const acao = res.headers.get('access-control-allow-origin');
    const creds = res.headers.get('access-control-allow-credentials');
    assert.equal(
      acao === '*' && creds === 'true',
      false,
      'Invalid CORS policy: wildcard * combined with Access-Control-Allow-Credentials: true',
    );
  });

  it("Boundary 04 · Lecturer search must handle O'Neill safely and reject SQL injection", async () => {
    const oneillRes = await fetch(`${baseUrl}/api/lecturers?name=${encodeURIComponent("O'Neill")}`);
    assert.equal(oneillRes.status, 200, "Searching O'Neill crashed with SQL syntax error!");
    const oneillJson = await oneillRes.json();
    assert.equal(oneillJson.lecturers.length, 1);

    const sqliRes = await fetch(
      `${baseUrl}/api/lecturers?name=${encodeURIComponent("' OR 1=1 --")}`,
    );
    const sqliJson = await sqliRes.json();
    assert.equal(
      sqliJson.lecturers.length,
      0,
      'SQL injection succeeded: returned all lecturer rows!',
    );
  });

  it('Boundary 05 · Timetable route must use a single JOIN instead of N+1 queries', async () => {
    const res = await fetch(`${baseUrl}/api/timetable/104`);
    assert.equal(res.status, 200);
    const json = await res.json();
    assert.ok(
      json.sqlQueryCount <= 2,
      `N+1 query storm detected: executed ${json.sqlQueryCount} SQL queries for 8 courses!`,
    );
  });
});
