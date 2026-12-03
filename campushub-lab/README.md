# CampusHub Lab — Real Node + SQLite Audit Starter

A zero-dependency, runnable Node + SQLite starter application paired with **Learn with Vrajesh Labs**.

Students clone this repository, run the vulnerable server locally, reproduce seven real AI-generated security and performance bugs using `curl` and Chrome DevTools, and patch `src/db.mjs` + `src/server.mjs` until all audit tests pass.

## Quick Start (Requires Node 22.5+)

```bash
cd campushub-lab

# 1. Run the audit suite against the default vulnerable starter (all 7 tests fail)
npm test

# 2. Start the live vulnerable CampusHub server on http://127.0.0.1:4000
npm start

# 3. Instructor reference mode: verify all 7 tests pass when hardened
npm run test:hardened
npm run start:hardened
```

## Try Breaking It Live (`curl` Commands for Class / Lab)

```bash
# Boundary 03 · Login as Mira (#104) and inspect Set-Cookie flags
curl -i -c cookies.txt -X POST http://127.0.0.1:4000/api/login \
  -H 'Content-Type: application/json' \
  -d '{"email":"mira@campushub.edu","password":"campus2026!"}'

# Boundary 03 · IDOR: Use Mira's valid cookie to read Rohan (#105)'s grades
curl -i -b cookies.txt http://127.0.0.1:4000/api/grades/105

# Boundary 04 · SQL Injection: crash on O'Neill, then dump all faculty + salary notes
curl -i "http://127.0.0.1:4000/api/lecturers?name=O%27Neill"
curl -i "http://127.0.0.1:4000/api/lecturers?name=%27%20OR%201%3D1%20--"

# Boundary 05 · N+1 Query Storm: inspect X-SQL-Queries header (9 queries vs 1 JOIN)
curl -i http://127.0.0.1:4000/api/timetable/104
```
