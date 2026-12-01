export interface ChecklistItem {
  id: string;
  category: string;
  boundarySlug: string;
  text: string;
  commandOrCheck: string;
}

export const PRESHIP_CHECKLIST: ChecklistItem[] = [
  {
    id: 'ai-keys',
    category: 'AI & Secrets',
    boundarySlug: 'ai-setup',
    text: 'Zero LLM or third-party secret API keys exist in frontend source or built dist/ bundles.',
    commandOrCheck: 'grep -rn "sk-\|AIza" dist/ || echo "clean"',
  },
  {
    id: 'ai-budget',
    category: 'AI & Secrets',
    boundarySlug: 'ai-setup',
    text: 'Server-side AI endpoints enforce per-user rate limits and hard provider monthly spend caps.',
    commandOrCheck: 'Verify provider billing cap + rate-limit middleware',
  },
  {
    id: 'browser-xss',
    category: 'Browser & Client',
    boundarySlug: 'browser',
    text: 'No user-supplied strings are passed to innerHTML, dangerouslySetInnerHTML, or javascript: hrefs.',
    commandOrCheck: 'Test with <img src=x onerror=alert(1)> in every text field',
  },
  {
    id: 'browser-race',
    category: 'Browser & Client',
    boundarySlug: 'browser',
    text: 'Search/filter fetches cancel or ignore stale responses using AbortController or request IDs.',
    commandOrCheck: 'Throttle DevTools Network to Slow 3G and type rapidly',
  },
  {
    id: 'net-cors',
    category: 'Network & Security',
    boundarySlug: 'network',
    text: 'CORS allows only explicit trusted origins and never pairs wildcard * with credentials.',
    commandOrCheck: 'Inspect Access-Control-Allow-Origin in DevTools Network tab',
  },
  {
    id: 'net-csrf',
    category: 'Network & Security',
    boundarySlug: 'network',
    text: 'State-changing endpoints using cookie auth enforce SameSite=Lax/Strict and Origin/CSRF validation.',
    commandOrCheck: 'Verify Set-Cookie flags and reject cross-site POST forms',
  },
  {
    id: 'auth-hash',
    category: 'Identity & Access',
    boundarySlug: 'identity',
    text: 'Passwords use per-user random salts with PBKDF2, scrypt, bcrypt, or Argon2id (never raw SHA-256).',
    commandOrCheck: 'Inspect stored hashes for two identical test passwords',
  },
  {
    id: 'auth-cookie',
    category: 'Identity & Access',
    boundarySlug: 'identity',
    text: 'Session cookies set HttpOnly, Secure (in HTTPS prod), SameSite=Lax, and server-side logout revocation.',
    commandOrCheck: 'Run document.cookie in DevTools Console -> session absent',
  },
  {
    id: 'auth-idor',
    category: 'Identity & Access',
    boundarySlug: 'identity',
    text: 'Every object fetch/mutation checks ownership (owner_id = session.userId) on the server, not just login.',
    commandOrCheck: 'Request /api/resource/<other_user_id> -> must return 403',
  },
  {
    id: 'logic-sql',
    category: 'AI Code Review',
    boundarySlug: 'ai-review',
    text: 'Every database query uses parameterized placeholders (no template-string SQL interpolation).',
    commandOrCheck: 'Search for O\'Neill and \' OR 1=1 -- across every filter',
  },
  {
    id: 'logic-idem',
    category: 'AI Code Review',
    boundarySlug: 'ai-review',
    text: 'Payments, submissions, and mutations are idempotent against double-clicks and network retries.',
    commandOrCheck: 'DB UNIQUE constraint + Idempotency-Key handling',
  },
  {
    id: 'data-index',
    category: 'Data & Performance',
    boundarySlug: 'data',
    text: 'Core list/filter queries avoid N+1 loops and use indexes verified on 50k+ realistic rows.',
    commandOrCheck: 'EXPLAIN ANALYZE -> confirm Index Scan and bounded query count',
  },
  {
    id: 'pkg-lock',
    category: 'Packaging & Git',
    boundarySlug: 'packaging',
    text: 'package-lock.json is committed, CI runs npm ci, and .env files are ignored in .gitignore.',
    commandOrCheck: 'git status && npm run build && inspect dist/ chunk sizes',
  },
  {
    id: 'ops-ready',
    category: 'Deploy & Incidents',
    boundarySlug: 'deployment',
    text: 'Readiness probe checks real DB health, migrations are backward-compatible, and rollback is tested.',
    commandOrCheck: 'GET /readyz returns 503 when DB is unreachable',
  },
];

export const COPYABLE_AGENTS_RULES = `# Engineering Verification Rules (Drop into AGENTS.md / .cursorrules)

Before declaring any feature or bugfix complete:
1. Security Boundaries:
   - Never place API keys, DB URLs, or secrets in client-exposed env vars (VITE_ / NEXT_PUBLIC_).
   - Never build SQL queries via string interpolation; always use bound parameters.
   - Every authenticated route reading or mutating user data MUST verify ownership (AuthZ / IDOR), not just login (AuthN).
   - Session tokens live in HttpOnly, SameSite=Lax, Secure cookies — never localStorage.
2. Reliability & Performance:
   - Guard all mutations against double-submits (DB unique constraints or idempotency keys).
   - Cancel stale async frontend fetches (AbortController) to prevent race overwrites.
   - Check for N+1 queries inside loops and confirm indexes on filtered foreign keys.
3. Packaging & Verification:
   - Run typecheck, unit tests, and production build; inspect dist/ size and console errors before committing.
   - Keep Git commits atomic by concern; never commit .env files or unrelated refactors.
   - Never drop a database column in the same deploy that stops reading it (use expand-and-contract).`;
