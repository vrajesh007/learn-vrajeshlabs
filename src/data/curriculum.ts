export interface BoundaryMeta {
  id: string;
  number: number;
  slug: string;
  route: string;
  shortTitle: string;
  title: string;
  subtitle: string;
  layerTag: string;
  aiFailureModes: string[];
  verifyIn30s: string;
  vivaQuestion: string;
  vivaAnswer: string;
  preShipCheck: string;
}

export const BOUNDARIES: BoundaryMeta[] = [
  {
    id: 'browser',
    number: 1,
    slug: 'browser',
    route: '/boundary/browser',
    shortTitle: 'Browser & client',
    title: 'Browser & Client Surface',
    subtitle: 'DOM execution, XSS injection, client-side trust illusions, and async UI race conditions.',
    layerTag: 'Untrusted device',
    aiFailureModes: [
      'Renders user HTML with innerHTML / dangerouslySetInnerHTML',
      'Enforces price or role rules only in disabled UI buttons',
      'Fires overlapping search fetches without AbortController',
    ],
    verifyIn30s: 'Paste <img src=x onerror=alert(1)> into inputs, send a raw fetch() bypassing disabled buttons, and throttle Network to Slow 3G while typing fast.',
    vivaQuestion: 'Why is hiding an admin button in React or checking role === "admin" in browser JS not security?',
    vivaAnswer: 'Anything running in the browser belongs to the user. An attacker can open DevTools or run curl/fetch directly against the API without ever touching your UI.',
    preShipCheck: 'Zero raw HTML sinks for user data, all mutations validated server-side, and async UI fetches cancel stale requests.',
  },
  {
    id: 'network',
    number: 2,
    slug: 'network',
    route: '/boundary/network',
    shortTitle: 'Network & web security',
    title: 'Network & Web Security',
    subtitle: 'HTTP headers, CORS preflights, CSRF cross-site forging, and browser origin boundaries.',
    layerTag: 'Wire & browser policy',
    aiFailureModes: [
      'Sets Access-Control-Allow-Origin: * alongside credentials',
      'Assumes CORS protects private endpoints like a firewall',
      'Omits SameSite / CSRF token on cookie-authenticated POSTs',
    ],
    verifyIn30s: 'Open DevTools Network tab, inspect OPTIONS preflight and Access-Control-Allow-Origin, and confirm state-changing routes reject cross-site form posts.',
    vivaQuestion: 'If a server returns Access-Control-Allow-Origin: https://campushub.edu and evil.com calls POST /api/delete, did the server still execute the request?',
    vivaAnswer: 'For a simple request without preflight, yes—the server receives and runs it; CORS only stops evil.com JS from reading the response. Preventing execution requires CSRF defenses and auth checks.',
    preShipCheck: 'Explicit CORS allowlist (never * with credentials) and SameSite=Lax + CSRF defense on state-changing routes.',
  },
  {
    id: 'identity',
    number: 3,
    slug: 'identity',
    route: '/boundary/identity',
    shortTitle: 'Login, identity & access',
    title: 'Login, Identity & Access',
    subtitle: 'Salted password hashing, HttpOnly cookies, session vs. JWT revocation, and IDOR authorization.',
    layerTag: 'AuthN & AuthZ',
    aiFailureModes: [
      'Stores JWTs in localStorage where any XSS steals them',
      'Reuses no salt or fast SHA-256 for passwords instead of PBKDF2/Argon2',
      'Checks req.user exists (AuthN) but forgets owner_id === req.user.id (AuthZ / IDOR)',
    ],
    verifyIn30s: 'Open DevTools Application -> Cookies (verify HttpOnly, Secure, SameSite), type document.cookie in Console, and try requesting another studentId in the URL.',
    vivaQuestion: 'Mira signs out on her phone, but an attacker copied her stateless JWT five minutes earlier. Can the attacker still read her grades?',
    vivaAnswer: 'Yes, until the JWT expires—unless you maintain a server-side session or revocation list, because stateless JWTs are self-contained and only checked by signature and exp.',
    preShipCheck: 'Per-user random salt + slow KDF, HttpOnly/SameSite/Secure session cookies, and server-side ownership checks on every object lookup.',
  },
  {
    id: 'ai-review',
    number: 4,
    slug: 'ai-review',
    route: '/boundary/ai-review',
    shortTitle: 'Reliable logic & AI review',
    title: 'Reliable Features & AI Code Review',
    subtitle: 'Auditing plausible AI pull requests for race conditions, SQL injection, IDOR, and prompt injection.',
    layerTag: 'Application & LLM logic',
    aiFailureModes: [
      'Happy-path code duplicates records on double-click (no idempotency)',
      'Concatenates strings into SQL queries that break on O\'Neill',
      'Concatenates untrusted student text directly into an LLM system prompt',
    ],
    verifyIn30s: 'Read the diff line by line for raw string SQL, missing ownership checks, missing idempotency keys, and untrusted input crossing into LLM instructions.',
    vivaQuestion: 'Why does an AI-written feature that passes a manual click-through test still fail in production?',
    vivaAnswer: 'Manual happy-path clicks rarely trigger concurrent double-submits, apostrophes/special inputs, cross-user ID tampering, or adversarial prompt injection.',
    preShipCheck: 'Every AI PR reviewed against an explicit threat checklist with automated regression tests for edge cases and abuse paths.',
  },
  {
    id: 'data',
    number: 5,
    slug: 'data',
    route: '/boundary/data',
    shortTitle: 'Databases & performance',
    title: 'Databases & Performance',
    subtitle: 'Full table scans vs. B-Tree indexes, N+1 ORM query storms, EXPLAIN plans, and p95/p99 tail latency.',
    layerTag: 'Storage & latency',
    aiFailureModes: [
      'Fetches a list then runs 1 SQL query per row inside a loop (N+1)',
      'Ships tables with zero composite indexes on filter columns',
      'Measures only localhost average latency instead of p99 under realistic rows',
    ],
    verifyIn30s: 'Seed 50k+ rows locally, log SQL query count per HTTP request, and run EXPLAIN ANALYZE to confirm Index Scan instead of Seq Scan.',
    vivaQuestion: 'Your endpoint has a 40ms median (p50) response time, yet students complain the portal hangs. How can both be true?',
    vivaAnswer: 'Students with 1-2 courses hit fast paths, while students with 20+ courses trigger N+1 queries or full scans—pushing p99 tail latency past 1.5 seconds while p50 stays low.',
    preShipCheck: 'Bounded queries with pagination, zero N+1 loops, composite indexes verified via EXPLAIN ANALYZE on realistic data volume.',
  },
  {
    id: 'packaging',
    number: 6,
    slug: 'packaging',
    route: '/boundary/packaging',
    shortTitle: 'Git, npm & build output',
    title: 'Git, npm, Packaging & Build Output',
    subtitle: 'Tree-shaking & bundle bloat, leaked VITE_ secrets in dist/, lockfile supply-chain risk, and Git discipline.',
    layerTag: 'Supply chain & build',
    aiFailureModes: [
      'Adds import * as Icons or heavy editors to the initial login chunk',
      'Prefixes server secrets with VITE_ / NEXT_PUBLIC_, embedding them in dist/',
      'Commits 40 AI-edited files + .env directly to main with unpinned packages',
    ],
    verifyIn30s: 'Run npm run build, inspect dist/ chunk sizes, grep dist/ for API key prefixes, verify package-lock.json diff, and check git status before committing.',
    vivaQuestion: 'A student kept API_SECRET in .env and never committed .env to Git, yet attackers stole the key from their live website. How?',
    vivaAnswer: 'They prefixed it with VITE_ or NEXT_PUBLIC_ (or imported it in client code), so the bundler statically inlined the secret string into the public JavaScript bundle served to every browser.',
    preShipCheck: 'Lockfile committed and installed via npm ci, dist/ checked for size and secret leaks, and atomic Git branches with .gitignore verified.',
  },
  {
    id: 'deployment',
    number: 7,
    slug: 'deployment',
    route: '/boundary/deployment',
    shortTitle: 'Deployment & incidents',
    title: 'Deployment, Incidents & Release Decisions',
    subtitle: 'Localhost vs. production readiness, zero-downtime migrations, telemetry, rollbacks, and postmortems.',
    layerTag: 'Production ops',
    aiFailureModes: [
      'Binds server to 127.0.0.1 instead of 0.0.0.0 inside containers',
      'Returns 200 OK on /healthz even when the database connection is dead',
      'Drops a DB column in one deploy so rolling back old app pods crashes prod',
    ],
    verifyIn30s: 'Verify /readyz checks real DB connectivity, confirm rollback path works against the current DB schema, and inspect structured error logs + p99 alerts.',
    vivaQuestion: 'Why did rolling back to yesterday\'s working code make a production outage worse after a database migration?',
    vivaAnswer: 'Because the migration dropped or renamed a column that yesterday\'s code still selects. Safe schema changes require expand-and-contract across separate deploys.',
    preShipCheck: 'Separate /healthz and /readyz probes, backward-compatible migrations, feature flags for risky launches, and rehearsed rollback procedure.',
  },
];

export const TRACK_ONE_META = {
  id: 'ai-setup',
  route: '/ai-setup',
  title: 'Building With AI: Harnesses, Models & API Keys',
  subtitle: 'How real engineers configure coding agents, choose models, protect API keys & budgets, and verify AI-generated code.',
  verifyIn30s: 'Check DevTools Network to ensure zero LLM API keys leave the browser, confirm hard monthly spend limits, and run tests automatically inside your agent loop.',
  vivaQuestion: 'Why is pasting a Gemini or OpenAI API key into a React component dangerous even if you obfuscate or base64-encode it?',
  vivaAnswer: 'Every request from the browser is visible in Chrome DevTools Network headers in plaintext. Anyone can copy the key and drain your billing quota in minutes. Keys must live on a server proxy with rate limits.',
  preShipCheck: 'LLM API keys stored strictly server-side behind rate limits + budget alerts, and AI coding agents run typecheck + tests before declaring work done.',
};
