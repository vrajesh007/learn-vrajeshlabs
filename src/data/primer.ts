export interface PrimerModel {
  id: string;
  number: string;
  title: string;
  analogy: string;
  summary: string;
  plainEnglish: string;
  whereAiTrips: string;
  unlocks: { label: string; route: string }[];
}

export interface ClickTraceStep {
  id: string;
  step: string;
  computer: 'browser' | 'wire' | 'server' | 'database' | 'build';
  actorLabel: string;
  title: string;
  whatHappens: string;
  hiddenRule: string;
  relatedRoute: string;
  relatedLabel: string;
}

export interface OwnershipQuizItem {
  id: string;
  artifact: string;
  correctSide: 'browser' | 'server';
  explanation: string;
}

export const PRIMER_MODELS: PrimerModel[] = [
  {
    id: 'two-computers',
    number: '01',
    title: 'The Two-Computer Rule',
    analogy: 'Client vs. Server',
    summary: 'Every web app is two separate computers talking over the internet—and you only control one of them.',
    plainEnglish:
      'The browser (or phone) belongs to the user. Anything sent to it—HTML, CSS, JavaScript, disabled buttons, or frontend env vars—can be read, edited, or bypassed in seconds. Only your remote server can keep secrets and enforce rules.',
    whereAiTrips:
      'AI often puts API keys in frontend files or hides admin buttons only in React JSX without enforcing the rule on the server.',
    unlocks: [
      { label: 'Track 1 · AI Setup', route: '/ai-setup' },
      { label: '01 · Browser & Client', route: '/boundary/browser' },
    ],
  },
  {
    id: 'goldfish-http',
    number: '02',
    title: 'The Goldfish Rule',
    analogy: 'Stateless HTTP & Cookies',
    summary: 'HTTP has zero memory—after every click, the server immediately forgets who you are.',
    plainEnglish:
      'Without a memory trick, you would type your password on every page load. So after login, the server hands your browser a small wristband (a Cookie via Set-Cookie). On every next request, Chrome automatically shows that wristband so the server recognizes Mira.',
    whereAiTrips:
      'Almost every auth hack is a wristband mistake: letting scripts steal it (missing HttpOnly), letting another site trigger it (missing SameSite / CSRF), or checking login without checking whose grades are requested (IDOR).',
    unlocks: [
      { label: '02 · Network & Web Security', route: '/boundary/network' },
      { label: '03 · Login, Identity & Access', route: '/boundary/identity' },
    ],
  },
  {
    id: 'recipe-to-box',
    number: '03',
    title: 'The Recipe-to-Box Rule',
    analogy: 'Source, npm, Build & Git',
    summary: 'Browsers never run your raw source files—they download a compiled box called dist/.',
    plainEnglish:
      'Developers write TypeScript/React and pull third-party libraries via npm (tracked by package-lock.json). A bundler compiles everything into plain JS/CSS inside dist/. Git records snapshots (commits) so teams can collaborate and cleanly undo one bad change.',
    whereAiTrips:
      'AI imports giant libraries eagerly, leaks VITE_ secrets straight into public dist/ files, suggests typosquatted npm packages, and mixes 30 edits into one un-revertable commit.',
    unlocks: [
      { label: '06 · Git, npm & Build Output', route: '/boundary/packaging' },
    ],
  },
  {
    id: 'filing-cabinet',
    number: '04',
    title: 'The Filing Cabinet Rule',
    analogy: 'Database Indexes & Queries',
    summary: 'Code that feels instant on 10 test rows can freeze when 100,000 real student rows arrive.',
    plainEnglish:
      'Without an index, a database flips through every single row in a table (Full Scan). Adding a sorted B-Tree index lets it jump to Mira in ~17 checks. Fetching related data in one JOIN avoids firing 20+ separate queries in a loop (N+1).',
    whereAiTrips:
      'AI writes clean ORM loops and omits composite indexes because localhost seed data is tiny and hides tail latency (p99).',
    unlocks: [
      { label: '05 · Databases & Performance', route: '/boundary/data' },
    ],
  },
  {
    id: 'vibe-coding-gap',
    number: '05',
    title: 'What "Vibe Coding With AI" Actually Changes',
    analogy: 'Generation vs. Verification',
    summary: 'AI can build a working screen in 60 seconds—which lets beginners skip every boundary above.',
    plainEnglish:
      'When developers wrote apps by hand, they bumped into HTTP headers, SQL, and build failures slowly. With coding agents, one English prompt produces 10 working files on localhost. Real engineering today is verifying those invisible boundaries, reviewing diffs, and shipping safely.',
    whereAiTrips:
      'AI optimizes for passing one happy-path click on localhost, skipping concurrency races, SQL/prompt injection, readiness probes, and safe database rollbacks.',
    unlocks: [
      { label: '04 · Reliable Logic & AI Review', route: '/boundary/ai-review' },
      { label: '07 · Deployment & Incidents', route: '/boundary/deployment' },
    ],
  },
];

export const ONE_CLICK_TRACE: ClickTraceStep[] = [
  {
    id: 'build',
    step: '01',
    computer: 'build',
    actorLabel: 'Before users arrive · Build & Git',
    title: 'Your code is packed into dist/',
    whatHappens: 'Vite compiles TypeScript/React + npm packages into static HTML, CSS, and JS files and deploys them to hosting.',
    hiddenRule: 'Anything prefixed VITE_ or imported into frontend JS becomes public text inside dist/.',
    relatedRoute: '/boundary/packaging',
    relatedLabel: 'Inspect Boundary 06',
  },
  {
    id: 'browser',
    step: '02',
    computer: 'browser',
    actorLabel: 'User’s Laptop · Browser',
    title: 'Mira opens campushub.edu/grades',
    whatHappens: 'Chrome downloads the static UI and prepares a background request for Mira’s grades.',
    hiddenRule: 'Everything running here is inspectable and editable by whoever owns the laptop.',
    relatedRoute: '/boundary/browser',
    relatedLabel: 'Inspect Boundary 01',
  },
  {
    id: 'wire',
    step: '03',
    computer: 'wire',
    actorLabel: 'Over HTTPS · Network & Cookie',
    title: 'Browser sends GET /api/grades with her cookie wristband',
    whatHappens: 'Because HTTP has no memory, Chrome automatically attaches Mira’s session cookie to prove she already signed in.',
    hiddenRule: 'Cookie flags (HttpOnly, Secure, SameSite) and CORS rules decide who can read or trigger this request.',
    relatedRoute: '/boundary/network',
    relatedLabel: 'Inspect Boundary 02',
  },
  {
    id: 'server',
    step: '04',
    computer: 'server',
    actorLabel: 'Your Cloud Machine · Server',
    title: 'Server checks identity AND ownership',
    whatHappens: 'Your backend looks up Mira’s session (AuthN) and verifies she is only asking for studentId=104 (AuthZ).',
    hiddenRule: 'Never trust URL parameters or request bodies from the browser without server-side ownership checks.',
    relatedRoute: '/boundary/identity',
    relatedLabel: 'Inspect Boundary 03',
  },
  {
    id: 'database',
    step: '05',
    computer: 'database',
    actorLabel: 'Storage · Database',
    title: 'Database fetches Mira’s rows via an index',
    whatHappens: 'A parameterized SQL JOIN jumps down a B-Tree index in ~17 steps and returns only Mira’s grades.',
    hiddenRule: 'Without parameters, indexes, and safe migrations, one bad query or deploy can leak data or take down prod.',
    relatedRoute: '/boundary/data',
    relatedLabel: 'Inspect Boundary 05',
  },
];

export const OWNERSHIP_QUIZ: OwnershipQuizItem[] = [
  {
    id: 'quiz-api-key',
    artifact: 'Your Gemini / OpenAI API key',
    correctSide: 'server',
    explanation: 'Server only. Putting an API key in browser JS lets anyone open DevTools, copy it, and drain your billing cap.',
  },
  {
    id: 'quiz-disabled-btn',
    artifact: 'A disabled "Admin Only" React button',
    correctSide: 'browser',
    explanation: 'Lives in the user’s browser—so any user can bypass it with curl or fetch(). Permissions must always be re-checked on the server.',
  },
  {
    id: 'quiz-password-hash',
    artifact: 'Salted PBKDF2 password verification',
    correctSide: 'server',
    explanation: 'Server only. Password hashes and salts live in your database and are verified server-side before issuing an HttpOnly session cookie.',
  },
  {
    id: 'quiz-dist-js',
    artifact: 'The built dist/assets/index.js bundle',
    correctSide: 'browser',
    explanation: 'Downloaded directly to every visitor’s browser. Treat every single byte in dist/ as public to the entire internet.',
  },
  {
    id: 'quiz-owner-check',
    artifact: 'Checking studentId === session.userId (IDOR guard)',
    correctSide: 'server',
    explanation: 'Server only. The browser can freely change ?studentId=104 to 105; only the server can refuse unauthorized rows with 403 Forbidden.',
  },
];

export function scoreOwnershipQuiz(answers: Record<string, 'browser' | 'server'>): {
  answered: number;
  correct: number;
  total: number;
} {
  let answered = 0;
  let correct = 0;
  for (const item of OWNERSHIP_QUIZ) {
    const pick = answers[item.id];
    if (pick) {
      answered += 1;
      if (pick === item.correctSide) correct += 1;
    }
  }
  return { answered, correct, total: OWNERSHIP_QUIZ.length };
}
