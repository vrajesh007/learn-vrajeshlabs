export interface SyllabusRow {
  weeks: string;
  module: string;
  route: string;
  inClass: string;
  turnIn: string;
}

export interface GradingPart {
  title: string;
  weight: string;
  summary: string;
  example: string;
}

export interface ClassroomFormat {
  label: string;
  detail: string;
}

export const CLASSROOM_NOTES: ClassroomFormat[] = [
  {
    label: 'Lecture (45–60 min)',
    detail:
      'Switch on Projector mode, open one boundary, and break CampusHub live on screen. Show the actual Set-Cookie header, OPTIONS preflight, or EXPLAIN plan in Chrome DevTools rather than static slides.',
  },
  {
    label: 'Lab (2 hours)',
    detail:
      'Instead of starting from an empty folder, students pull a branch with two or three realistic AI-written flaws. They reproduce each bug, patch it with a minimal diff, and add a test that fails before the fix.',
  },
  {
    label: 'Prerequisites & cost',
    detail:
      'One introductory programming course (C, Python, or Java) is enough—students who have never built a web app start on the Day 0 Primer. Everything runs in the browser or on a laptop with zero paid API keys.',
  },
];

export const GRADING_PARTS: GradingPart[] = [
  {
    title: 'Bug-hunt & audit labs',
    weight: '40%',
    summary:
      'Students inherit a small working repository with subtle planted bugs across auth, queries, or packaging. Telling an assistant to rewrite the whole file is not accepted; credit goes to isolating the exact boundary that failed and writing a tight fix.',
    example:
      'Sample submission: steps to reproduce an IDOR leak on /api/grades, a 4-line ownership check, and one automated test asserting 403.',
  },
  {
    title: 'Five-minute DevTools check-ins',
    weight: '30%',
    summary:
      'At two or three points in the semester, each student sits down with their laptop for five minutes. No slides, no memorized definitions—just open the Network or Application tab and explain what the browser is doing right now.',
    example:
      'Sample question: "Log into your app, open Console, run document.cookie, and show me why your session token is or is not there."',
  },
  {
    title: 'Code reviews & incident write-ups',
    weight: '30%',
    summary:
      'Most of a working engineer’s week is reading code written by someone else (or by a model) and deciding whether it is safe to merge. Students grade realistic pull requests and write a short postmortem after a staging drill.',
    example:
      'Sample deliverable: a one-page incident report explaining why rolling back code failed after a column-drop migration, and how expand-and-contract prevents it.',
  },
];

export const SYLLABUS_ROWS: SyllabusRow[] = [
  {
    weeks: 'Week 1',
    module: 'Day 0 Primer & AI setup',
    route: '/primer',
    inClass:
      'Two-computer trust boundary, reading URLs and HTTP responses, using DevTools, setting up an agent harness, and keeping API keys off the client.',
    turnIn:
      'A working local server proxy with a spend cap and zero secret keys visible in the Network tab.',
  },
  {
    weeks: 'Weeks 2–3',
    module: '01 · Browser & client',
    route: '/boundary/browser',
    inClass:
      'Why the browser is untrusted, how innerHTML turns text into script (XSS), why disabled UI buttons are easy to bypass, and stale search responses.',
    turnIn:
      'Minimal patch fixing an XSS sink, a client-trusted price field, and an uncanceled fetch race.',
  },
  {
    weeks: 'Weeks 4–5',
    module: '02 · Network & web security',
    route: '/boundary/network',
    inClass:
      'Origins, CORS preflight (OPTIONS), why CORS is not a server firewall, and how cross-site forms exploit cookies without SameSite.',
    turnIn:
      'Annotated DevTools Network capture comparing an allowed origin, a blocked origin, and a stopped CSRF post.',
  },
  {
    weeks: 'Weeks 6–7',
    module: '03 · Login, identity & access',
    route: '/boundary/identity',
    inClass:
      'Per-user salts with PBKDF2/Argon2, HttpOnly and SameSite cookies, server sessions vs. stateless JWT logout, and AuthN vs. AuthZ (IDOR).',
    turnIn:
      'Auth design note plus passing tests proving one logged-in student cannot read another student’s records.',
  },
  {
    weeks: 'Weeks 8–9',
    module: '04 · Reliable logic & AI code review',
    route: '/boundary/ai-review',
    inClass:
      'Reading plausible AI diffs closely: double-submit race conditions, string-interpolated SQL breaking on O’Neill, and prompt injection in grading helpers.',
    turnIn:
      'Line-by-line review comments rejecting a flawed pull request, followed by the patched diff.',
  },
  {
    weeks: 'Week 10–11',
    module: '05 · Databases & performance',
    route: '/boundary/data',
    inClass:
      'Reading EXPLAIN plans, composite B-tree indexes vs. full table scans, spotting N+1 ORM loops, and why p99 matters more than localhost averages.',
    turnIn:
      'Before-and-after query benchmark on 100,000 seeded rows showing index usage and a single JOIN.',
  },
  {
    weeks: 'Week 12',
    module: '06 · Git, npm & build output',
    route: '/boundary/packaging',
    inClass:
      'What Vite puts in dist/, tree-shaking, VITE_ secret leaks, package-lock.json integrity, typosquatted packages, and clean Git branches you can revert.',
    turnIn:
      'A clean PR branch with a passing npm ci check and a build-output audit script.',
  },
  {
    weeks: 'Weeks 13–14',
    module: '07 · Deployment & incidents',
    route: '/boundary/deployment',
    inClass:
      'Localhost vs. container networking (0.0.0.0), /healthz vs. /readyz database probes, feature flags, and expand-and-contract migrations.',
    turnIn:
      'Staging outage exercise and a one-page blameless postmortem.',
  },
];
