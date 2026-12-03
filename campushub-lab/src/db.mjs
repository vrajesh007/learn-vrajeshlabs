import crypto from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';

export function hashPasswordVulnerable(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export function hashPasswordHardened(password, salt) {
  const hash = crypto.pbkdf2Sync(password, salt, 60_000, 32, 'sha256').toString('hex');
  return `pbkdf2$${salt}$${hash}`;
}

export function verifyPassword(password, storedHash, mode) {
  if (mode === 'hardened' && storedHash.startsWith('pbkdf2$')) {
    const [, salt, expectedHex] = storedHash.split('$');
    const derived = crypto.pbkdf2Sync(password, salt, 60_000, 32, 'sha256');
    const expected = Buffer.from(expectedHex, 'hex');
    return derived.length === expected.length && crypto.timingSafeEqual(derived, expected);
  }
  return hashPasswordVulnerable(password) === storedHash;
}

export function createCampusDb(mode = 'vulnerable') {
  const db = new DatabaseSync(':memory:');
  let queryCount = 0;

  const origPrepare = db.prepare.bind(db);
  db.prepare = (sql) => {
    const stmt = origPrepare(sql);
    const wrap = (fnName) => {
      if (typeof stmt[fnName] === 'function') {
        const orig = stmt[fnName].bind(stmt);
        stmt[fnName] = (...args) => {
          queryCount += 1;
          return orig(...args);
        };
      }
    };
    wrap('all');
    wrap('get');
    wrap('run');
    return stmt;
  };

  db.exec(`
    CREATE TABLE students (
      id INTEGER PRIMARY KEY,
      email TEXT UNIQUE NOT NULL,
      name TEXT NOT NULL,
      role TEXT NOT NULL DEFAULT 'student',
      password_hash TEXT NOT NULL
    );

    CREATE TABLE sessions (
      sid TEXT PRIMARY KEY,
      student_id INTEGER NOT NULL,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE lecturers (
      id INTEGER PRIMARY KEY,
      name TEXT NOT NULL,
      office TEXT NOT NULL,
      private_salary_note TEXT NOT NULL
    );

    CREATE TABLE courses (
      id INTEGER PRIMARY KEY,
      code TEXT NOT NULL,
      title TEXT NOT NULL,
      room TEXT NOT NULL,
      lecturer_id INTEGER NOT NULL
    );

    CREATE TABLE enrollments (
      student_id INTEGER NOT NULL,
      course_id INTEGER NOT NULL,
      semester INTEGER NOT NULL,
      grade TEXT NOT NULL,
      PRIMARY KEY (student_id, course_id)
    );

    CREATE TABLE comments (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      author TEXT NOT NULL,
      body TEXT NOT NULL
    );
  `);

  if (mode === 'hardened') {
    db.exec(`CREATE INDEX idx_enrollments_student_sem ON enrollments (student_id, semester);`);
  }

  const insertStudent = origPrepare(
    'INSERT INTO students (id, email, name, role, password_hash) VALUES (?, ?, ?, ?, ?)',
  );
  const seedUsers = [
    [104, 'mira@campushub.edu', 'Mira Shah', 'student', 'campus2026!', 'salt_mira_9f21c8'],
    [105, 'rohan@campushub.edu', 'Rohan Mehta', 'student', 'campus2026!', 'salt_rohan_4e80a1'],
    [106, 'aanya@campushub.edu', 'Aanya Patel', 'student', 'algorithms99', 'salt_aanya_7b12d0'],
  ];

  for (const [id, email, name, role, pw, salt] of seedUsers) {
    const stored =
      mode === 'hardened' ? hashPasswordHardened(pw, salt) : hashPasswordVulnerable(pw);
    insertStudent.run(id, email, name, role, stored);
  }

  const insertLecturer = origPrepare(
    'INSERT INTO lecturers (id, name, office, private_salary_note) VALUES (?, ?, ?, ?)',
  );
  const lecturers = [
    [1, "Prof. Liam O'Neill", 'SEAS-304', 'CONFIDENTIAL: Band A'],
    [2, 'Dr. Kavita Rao', 'SEAS-211', 'CONFIDENTIAL: Band B'],
    [3, 'Prof. Devika Nair', 'SEAS-118', 'CONFIDENTIAL: Band A'],
  ];
  for (const row of lecturers) insertLecturer.run(...row);

  const insertCourse = origPrepare(
    'INSERT INTO courses (id, code, title, room, lecturer_id) VALUES (?, ?, ?, ?, ?)',
  );
  const courses = [
    [1, 'CS204', 'Systems & Web Security', 'SEAS-302', 1],
    [2, 'CS301', 'Database Internals', 'SEAS-114', 2],
    [3, 'CS210', 'Computer Networks', 'SEAS-205', 3],
    [4, 'CS220', 'Operating Systems', 'SEAS-309', 1],
    [5, 'CS240', 'Software Architecture', 'SEAS-108', 2],
    [6, 'CS260', 'Distributed Systems', 'SEAS-401', 3],
    [7, 'CS280', 'Compilers & Tooling', 'SEAS-215', 1],
    [8, 'CS295', 'Production Reliability Lab', 'SEAS-310', 2],
  ];
  for (const row of courses) insertCourse.run(...row);

  const insertEnrollment = origPrepare(
    'INSERT INTO enrollments (student_id, course_id, semester, grade) VALUES (?, ?, ?, ?)',
  );
  for (const [courseId] of courses) {
    insertEnrollment.run(104, courseId, 4, 'A');
    insertEnrollment.run(105, courseId, 4, 'A+');
  }

  origPrepare('INSERT INTO comments (author, body) VALUES (?, ?)').run(
    'Mira Shah',
    'CS204 lab starts at 10:00 in SEAS-302.',
  );

  return {
    db,
    resetQueryCount() {
      queryCount = 0;
    },
    getQueryCount() {
      return queryCount;
    },
  };
}
