export interface SyllabusWeek {
  week: string;
  module: string;
  boundaryRoute: string;
  focus: string;
  bloomStage: string;
  deliverable: string;
}

export interface AssessmentPillar {
  title: string;
  weight: string;
  whyAiProof: string;
  howItRuns: string;
}

export const SYLLABUS_WEEKS: SyllabusWeek[] = [
  {
    week: 'Weeks 1–2',
    module: 'Track 1 · Building With AI',
    boundaryRoute: '/ai-setup',
    focus: 'Coding harnesses, model trade-offs, server-side API key proxies, spend caps, specs & tests as AI guardrails.',
    bloomStage: 'Configure & Verify',
    deliverable: 'Configured dev harness + server proxy lab with zero leaked keys in DevTools.',
  },
  {
    week: 'Weeks 3–4',
    module: 'Boundary 1 · Browser & Client',
    boundaryRoute: '/boundary/browser',
    focus: 'DOM trust model, XSS sinks, Content Security Policy, client validation bypass, async UI race conditions.',
    bloomStage: 'Inspect & Break',
    deliverable: 'Audit report + patch fixing 3 planted client bugs in CampusHub.',
  },
  {
    week: 'Weeks 5–6',
    module: 'Boundary 2 · Network & Web Security',
    boundaryRoute: '/boundary/network',
    focus: 'HTTP lifecycle, TLS/DNS basics, CORS preflight mechanics, SameSite cookies, CSRF defense.',
    bloomStage: 'Trace & Defend',
    deliverable: 'Live DevTools Network capture explaining CORS preflight & CSRF mitigation.',
  },
  {
    week: 'Weeks 7–8',
    module: 'Boundary 3 · Login, Identity & Access',
    boundaryRoute: '/boundary/identity',
    focus: 'PBKDF2/Argon2 salting, HttpOnly cookies, Sessions vs. JWT revocation, OAuth concepts, IDOR/BOLA.',
    bloomStage: 'Break & Harden',
    deliverable: 'Auth threat model + passing automated AuthZ ownership test suite.',
  },
  {
    week: 'Weeks 9–10',
    module: 'Boundary 4 · Reliable Logic & AI Code Review',
    boundaryRoute: '/boundary/ai-review',
    focus: 'Reviewing AI-generated PRs: idempotency, race conditions, parameterized SQL, LLM prompt injection.',
    bloomStage: 'Audit & Justify',
    deliverable: 'Line-by-line review rejecting and patching a flawed AI pull request.',
  },
  {
    week: 'Week 11',
    module: 'Boundary 5 · Databases & Performance',
    boundaryRoute: '/boundary/data',
    focus: 'Composite B-Tree indexes, EXPLAIN ANALYZE, eliminating N+1 queries, p50 vs. p99 latency.',
    bloomStage: 'Measure & Optimize',
    deliverable: 'Before/after EXPLAIN benchmark on 100k seeded rows.',
  },
  {
    week: 'Week 12',
    module: 'Boundary 6 · Git, npm & Build Output',
    boundaryRoute: '/boundary/packaging',
    focus: 'Bundle treemaps, tree-shaking, .env leak audits, package-lock.json supply-chain hygiene, atomic Git history.',
    bloomStage: 'Inspect & Package',
    deliverable: 'Clean PR history + bundle size & secret audit script in CI.',
  },
  {
    week: 'Weeks 13–14',
    module: 'Boundary 7 · Deployment & Incidents',
    boundaryRoute: '/boundary/deployment',
    focus: 'Production environments, /readyz probes, expand-and-contract migrations, rollbacks, incident postmortems.',
    bloomStage: 'Operate & Recover',
    deliverable: 'Live staging incident drill + 1-page blameless postmortem.',
  },
];

export const ASSESSMENT_PILLARS: AssessmentPillar[] = [
  {
    title: 'Audit-First Labs (No Greenfield Essay Grading)',
    weight: '40%',
    whyAiProof: 'Students are handed a realistic AI-generated repository with subtle planted bugs. Asking AI to "rewrite it" fails unless the student diagnoses the exact boundary failure and writes a targeted regression test.',
    howItRuns: 'Each lab grades three artifacts: reproduction steps, minimal diff fix, and an automated test that fails before the fix and passes after.',
  },
  {
    title: '5-Minute Live DevTools Viva',
    weight: '30%',
    whyAiProof: 'Cannot be outsourced to an LLM. A student who actually understands cookies, CORS, SQL plans, or bundles can point directly to the evidence in Chrome DevTools or terminal output in real time.',
    howItRuns: 'Instructor asks 2 concrete inspection questions per milestone (e.g., "Show me why document.cookie cannot read your session token").',
  },
  {
    title: 'PR Reviews & Blameless Incident Postmortems',
    weight: '30%',
    whyAiProof: 'Tests engineering judgment rather than syntax recall: deciding when to block a merge, when rollback fails on a schema change, and how to prevent recurrence.',
    howItRuns: 'Students submit structured PR critiques and a final 1-page postmortem after resolving a simulated production incident.',
  },
];
