export interface XssToken {
  text: string;
  kind: 'text' | 'tag' | 'danger';
  reason?: string;
}

export interface XssSandboxResult {
  tokens: XssToken[];
  hasExecutablePayload: boolean;
  findings: string[];
  escapedHtml: string;
}

const TAG_REGEX = /(<\/?[a-zA-Z][^>]*>)/g;
const DANGEROUS_TAG_RE = /^<\s*(script|iframe|object|embed|svg|math|link|style)\b/i;
const INLINE_HANDLER_RE = /\bon[a-z]+\s*=/i;
const JS_URI_RE = /javascript\s*:/i;

function escapeHtml(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function parseHtmlForXssSandbox(input: string): XssSandboxResult {
  if (!input) {
    return { tokens: [], hasExecutablePayload: false, findings: [], escapedHtml: '' };
  }

  const parts = input.split(TAG_REGEX).filter((p) => p.length > 0);
  const tokens: XssToken[] = [];
  const findings: string[] = [];

  for (const part of parts) {
    if (!part.startsWith('<')) {
      tokens.push({ text: part, kind: 'text' });
      continue;
    }

    const reasons: string[] = [];
    if (DANGEROUS_TAG_RE.test(part)) {
      reasons.push('Executable or active HTML element injected into DOM');
    }
    if (INLINE_HANDLER_RE.test(part)) {
      reasons.push('Inline event handler attribute (e.g. onerror / onclick) executes JS');
    }
    if (JS_URI_RE.test(part)) {
      reasons.push('javascript: URI executes script when activated');
    }

    if (reasons.length > 0) {
      tokens.push({ text: part, kind: 'danger', reason: reasons.join('; ') });
      for (const r of reasons) {
        if (!findings.includes(r)) findings.push(r);
      }
    } else {
      tokens.push({ text: part, kind: 'tag' });
    }
  }

  return {
    tokens,
    hasExecutablePayload: findings.length > 0,
    findings,
    escapedHtml: escapeHtml(input),
  };
}

export interface CorsProbeTarget {
  targetOrigin: string;
  isCrossOrigin: boolean;
  label: string;
}

export function resolveCorsProbeTarget(
  windowOrigin: string,
  configuredOrigin: string,
): CorsProbeTarget {
  const cleanConfigured = configuredOrigin.trim().replace(/\/+$/, '');
  if (cleanConfigured && cleanConfigured !== windowOrigin) {
    return {
      targetOrigin: cleanConfigured,
      isCrossOrigin: true,
      label: `Cross-origin probe -> ${cleanConfigured}`,
    };
  }

  try {
    const parsed = new URL(windowOrigin);
    if (parsed.hostname === 'localhost') {
      const alt = `${parsed.protocol}//127.0.0.1${parsed.port ? `:${parsed.port}` : ''}`;
      return {
        targetOrigin: alt,
        isCrossOrigin: true,
        label: `Local cross-origin probe -> ${alt}`,
      };
    }
    if (parsed.hostname === '127.0.0.1') {
      const alt = `${parsed.protocol}//localhost${parsed.port ? `:${parsed.port}` : ''}`;
      return {
        targetOrigin: alt,
        isCrossOrigin: true,
        label: `Local cross-origin probe -> ${alt}`,
      };
    }
  } catch {
    // Fall through to same-origin inspection mode
  }

  return {
    targetOrigin: windowOrigin,
    isCrossOrigin: false,
    label: 'Header Inspection Mode (same-origin)',
  };
}

export interface CorsFlowInput {
  origin: string;
  customHeader: boolean;
  credentials: boolean;
  serverPolicy: 'strict' | 'allow-campushub' | 'wildcard';
}

export interface CorsFlowResult {
  preflightTriggered: boolean;
  serverReceivedRequest: boolean;
  responseAcaoHeader: string;
  browserAllowedJsRead: boolean;
  explanation: string;
}

export function evaluateCorsFlow(input: CorsFlowInput): CorsFlowResult {
  const preflightTriggered = input.customHeader;
  const responseAcaoHeader =
    input.serverPolicy === 'wildcard'
      ? '*'
      : input.serverPolicy === 'allow-campushub'
        ? 'https://campushub.edu'
        : 'https://campushub.edu';

  const originMatches =
    input.serverPolicy === 'wildcard'
      ? !input.credentials
      : input.origin === 'https://campushub.edu';

  const browserAllowedJsRead = originMatches;

  let explanation = '';
  if (input.serverPolicy === 'wildcard' && input.credentials) {
    explanation =
      'Browsers forbid Access-Control-Allow-Origin: * when credentials: "include" is set. The response is hidden from JS.';
  } else if (browserAllowedJsRead) {
    explanation =
      'The server allowed this exact Origin, so the browser hands the JSON response body to page JavaScript.';
  } else {
    explanation =
      'The server still received and processed the HTTP request, but the browser blocked page JavaScript from reading the response because Origin did not match Access-Control-Allow-Origin.';
  }

  return {
    preflightTriggered,
    serverReceivedRequest: true,
    responseAcaoHeader,
    browserAllowedJsRead,
    explanation,
  };
}

export async function derivePbkdf2Hex(
  password: string,
  salt: string,
  iterations = 100_000,
): Promise<{ hex: string; durationMs: number; iterations: number }> {
  const safeIterations = Math.max(1000, Math.min(iterations, 250_000));
  const start = performance.now();
  const enc = new TextEncoder();
  const keyMaterial = await crypto.subtle.importKey(
    'raw',
    enc.encode(password),
    { name: 'PBKDF2' },
    false,
    ['deriveBits'],
  );
  const bits = await crypto.subtle.deriveBits(
    {
      name: 'PBKDF2',
      salt: enc.encode(salt),
      iterations: safeIterations,
      hash: 'SHA-256',
    },
    keyMaterial,
    256,
  );
  const bytes = new Uint8Array(bits);
  const hex = Array.from(bytes)
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
  return {
    hex,
    durationMs: Math.max(0.1, Number((performance.now() - start).toFixed(1))),
    iterations: safeIterations,
  };
}

export async function sha256Hex(input: string): Promise<string> {
  const enc = new TextEncoder();
  const digest = await crypto.subtle.digest('SHA-256', enc.encode(input));
  return Array.from(new Uint8Array(digest))
    .map((b) => b.toString(16).padStart(2, '0'))
    .join('');
}

export interface DbMetricsInput {
  totalRows: number;
  indexed: boolean;
  coursesPerStudent: number;
  joinQuery: boolean;
}

export interface DbMetricsResult {
  totalRows: number;
  rowsExamined: number;
  btreeSteps: number;
  queryCount: number;
  p50Ms: number;
  p95Ms: number;
  p99Ms: number;
  planSummary: string;
}

export function computeDbMetrics(input: DbMetricsInput): DbMetricsResult {
  const totalRows = Math.max(100, Math.min(Math.round(input.totalRows), 500_000));
  const courses = Math.max(1, Math.min(Math.round(input.coursesPerStudent), 60));
  const btreeSteps = Math.max(1, Math.ceil(Math.log2(totalRows)));
  const rowsExamined = input.indexed ? Math.min(totalRows, btreeSteps + courses) : totalRows;
  const queryCount = input.joinQuery ? 1 : 1 + courses;

  const scanCostMs = input.indexed ? 1.8 + btreeSteps * 0.14 : (totalRows / 1000) * 1.45;
  const roundTripCostMs = queryCount * (input.joinQuery ? 2.4 : 4.6);

  const p50Ms = Number((scanCostMs + roundTripCostMs).toFixed(1));
  const p95Ms = Number((p50Ms * (input.joinQuery && input.indexed ? 1.55 : 2.8)).toFixed(1));
  const p99Ms = Number((p50Ms * (input.joinQuery && input.indexed ? 2.1 : 5.4)).toFixed(1));

  const planSummary = input.indexed
    ? `Index Scan using idx_enrollments_student_sem (cost=0.42..${(rowsExamined * 0.4).toFixed(1)} rows=${courses})`
    : `Seq Scan on enrollments (cost=0.00..${(totalRows * 0.025).toFixed(1)} rows=${totalRows} -- full table read)`;

  return {
    totalRows,
    rowsExamined,
    btreeSteps,
    queryCount,
    p50Ms,
    p95Ms,
    p99Ms,
    planSummary,
  };
}

export interface BundleConfig {
  eagerEditor: boolean;
  barrelIcons: boolean;
  momentLocales: boolean;
  exposedViteSecret: boolean;
}

export interface BundleChunk {
  id: string;
  label: string;
  kb: number;
  status: 'lean' | 'bloat' | 'secret';
  note: string;
}

export interface BundleStats {
  chunks: BundleChunk[];
  totalKb: number;
  load3gSec: number;
  leakedSecretInDist: boolean;
}

export function computeBundleStats(cfg: BundleConfig): BundleStats {
  const chunks: BundleChunk[] = [
    {
      id: 'app',
      label: 'campushub-app.js',
      kb: 42,
      status: 'lean',
      note: 'Core timetable UI and routing',
    },
    {
      id: 'editor',
      label: cfg.eagerEditor ? 'rich-editor-all.js (eager)' : 'editor-chunk.js (lazy)',
      kb: cfg.eagerEditor ? 348 : 0,
      status: cfg.eagerEditor ? 'bloat' : 'lean',
      note: cfg.eagerEditor
        ? 'Loaded on login page even though only assignment submission uses it'
        : 'Split via dynamic import(); 0 KB on initial timetable load',
    },
    {
      id: 'icons',
      label: cfg.barrelIcons ? 'icons-barrel-all.js' : 'icons-4-svgs.js',
      kb: cfg.barrelIcons ? 214 : 6,
      status: cfg.barrelIcons ? 'bloat' : 'lean',
      note: cfg.barrelIcons
        ? 'AI wrote import * as Icons -> defeated tree-shaking (1,400 unused icons)'
        : 'Named imports of 4 icons actually rendered',
    },
    {
      id: 'dates',
      label: cfg.momentLocales ? 'moment + 130 locales.js' : 'Intl.DateTimeFormat',
      kb: cfg.momentLocales ? 286 : 0,
      status: cfg.momentLocales ? 'bloat' : 'lean',
      note: cfg.momentLocales
        ? 'Legacy date library bundled every locale file into dist/'
        : 'Native browser Intl API adds 0 KB',
    },
    {
      id: 'env',
      label: cfg.exposedViteSecret ? 'dist/index.js (VITE_DB_SECRET!)' : 'server-only .env',
      kb: cfg.exposedViteSecret ? 12 : 1,
      status: cfg.exposedViteSecret ? 'secret' : 'lean',
      note: cfg.exposedViteSecret
        ? 'VITE_ prefix inlined raw secret string into public client JS'
        : 'Secrets stay on Cloudflare Functions / server runtime only',
    },
  ];

  const totalKb = chunks.reduce((sum, c) => sum + c.kb, 0);
  const load3gSec = Number(((totalKb * 8) / 750 + 0.35).toFixed(2));
  return {
    chunks,
    totalKb,
    load3gSec,
    leakedSecretInDist: cfg.exposedViteSecret,
  };
}

export type IncidentScenarioId = 'error-spike' | 'schema-drop';
export type IncidentActionId = 'rollback' | 'feature-flag' | 'ai-hotfix' | 'expand-contract';

export interface IncidentOutcome {
  recovered: boolean;
  title: string;
  recoveryMinutes: number;
  finalErrorRate: number;
  finalP99Ms: number;
  series: number[];
  logs: string[];
  postmortem: {
    rootCause: string;
    blastRadius: string;
    prevention: string;
  };
}

export function evaluateIncidentAction(
  scenario: IncidentScenarioId,
  action: IncidentActionId,
): IncidentOutcome {
  if (scenario === 'error-spike') {
    if (action === 'rollback') {
      return {
        recovered: true,
        title: 'Rollback to v2.14.0 succeeded',
        recoveryMinutes: 2,
        finalErrorRate: 0.2,
        finalP99Ms: 118,
        series: [0.3, 0.4, 38, 41, 39, 8, 0.5, 0.2],
        logs: [
          '16:44:02 WARN  release=v2.14.1 route=/api/grades/export status=500 err="TypeError: Cannot read properties of undefined"',
          '16:45:10 INFO  deploy action=rollback target=v2.14.0 initiated_by=oncall',
          '16:46:24 INFO  readiness=/readyz status=200 replicas=4/4 healthy',
          '16:47:01 INFO  error_rate=0.2% p99=118ms incident_mitigated=true',
        ],
        postmortem: {
          rootCause: 'AI-generated export refactor assumed every student had an advisor object without null guarding.',
          blastRadius: '38% of /api/grades/export requests failed for 6 minutes; zero data corruption.',
          prevention: 'Add regression test with null advisor row + canary rollout to 5% traffic before 100%.',
        },
      };
    }
    if (action === 'feature-flag') {
      return {
        recovered: true,
        title: 'Disabled export_v2 feature flag instantly',
        recoveryMinutes: 1,
        finalErrorRate: 0.2,
        finalP99Ms: 112,
        series: [0.3, 0.4, 38, 41, 4, 0.3, 0.2, 0.2],
        logs: [
          '16:44:02 WARN  release=v2.14.1 flag=export_v2=true status=500',
          '16:44:45 INFO  config flag=export_v2 updated false -> falling back to export_v1',
          '16:45:02 INFO  error_rate=0.2% p99=112ms no redeploy required',
        ],
        postmortem: {
          rootCause: 'New export code path lacked null check for undeclared majors.',
          blastRadius: 'Stopped in under 60 seconds because risky code shipped behind a kill-switch flag.',
          prevention: 'Keep kill-switches on new endpoints and gate graduation on 24h zero-error soak.',
        },
      };
    }
    if (action === 'ai-hotfix') {
      return {
        recovered: false,
        title: 'Unreviewed Friday AI hotfix widened outage',
        recoveryMinutes: 45,
        finalErrorRate: 64,
        finalP99Ms: 2450,
        series: [0.3, 0.4, 38, 41, 44, 58, 67, 64],
        logs: [
          '16:46:11 INFO  push branch=main commit="fix export crash (AI)" ci=skipped',
          '16:47:30 ERROR auth middleware threw ReferenceError; /api/timetable and /api/grades returning 500',
          '16:48:12 CRIT  error_rate=64% affecting all logged-in students',
        ],
        postmortem: {
          rootCause: 'Pushing an unreviewed AI diff under pressure skipped CI and broke shared auth middleware.',
          blastRadius: 'Escalated from one export button to full portal outage.',
          prevention: 'Never hotfix forward past CI during an incident; restore last known good state first.',
        },
      };
    }
    return {
      recovered: true,
      title: 'Expand-and-contract verified (no schema change needed)',
      recoveryMinutes: 3,
      finalErrorRate: 0.3,
      finalP99Ms: 120,
      series: [0.3, 0.4, 38, 41, 14, 1.2, 0.3, 0.3],
      logs: [
        '16:45:00 INFO  verified schema unchanged; reverted application route safely',
      ],
      postmortem: {
        rootCause: 'Application bug without schema drift.',
        blastRadius: 'Contained via safe revert.',
        prevention: 'Separate app code changes from schema migrations.',
      },
    };
  }

  // Scenario 2: Destructive column-drop migration (student.advisor_id dropped in one deploy)
  if (action === 'rollback') {
    return {
      recovered: false,
      title: 'Rollback FAILED — old code crashes on dropped column',
      recoveryMinutes: 55,
      finalErrorRate: 82,
      finalP99Ms: 1940,
      series: [0.2, 0.3, 46, 52, 74, 85, 83, 82],
      logs: [
        '16:41:05 INFO  migration 019_drop_advisor_id.sql applied (ALTER TABLE students DROP COLUMN advisor_id)',
        '16:42:18 ERROR v2.15.0 dashboard query failed -> oncall triggered rollback to v2.14.0',
        '16:43:04 CRIT  v2.14.0 SQL error: column students.advisor_id does not exist (82% 500s)',
        '16:43:15 CRIT  cannot roll back code because database schema is no longer backward-compatible',
      ],
      postmortem: {
        rootCause: 'A single deploy dropped advisor_id while previous code versions still queried it.',
        blastRadius: 'Rollback made the outage worse (82% 500s) until a point-in-time DB restore completed.',
        prevention: 'Use Expand-and-Contract: deploy code that stops reading the column first, wait one release, then drop the column.',
      },
    };
  }

  if (action === 'expand-contract') {
    return {
      recovered: true,
      title: 'Expand-and-Contract migration preserved zero-downtime',
      recoveryMinutes: 2,
      finalErrorRate: 0.2,
      finalP99Ms: 115,
      series: [0.2, 0.3, 46, 12, 1.8, 0.4, 0.2, 0.2],
      logs: [
        '16:42:00 INFO  migration 020_readd_nullable_advisor_id.sql applied (non-blocking)',
        '16:42:40 INFO  deployed dual-read shim; old and new app versions both pass /readyz',
        '16:43:15 INFO  backfill job restored advisor_id from audit log; error_rate=0.2%',
      ],
      postmortem: {
        rootCause: 'Destructive DDL ran before all running pods stopped referencing advisor_id.',
        blastRadius: 'Mitigated by re-adding nullable column + dual-read compatibility before final cleanup.',
        prevention: 'Lint migrations in CI to block DROP COLUMN unless preceded by a stop-reading release.',
      },
    };
  }

  if (action === 'feature-flag') {
    return {
      recovered: false,
      title: 'Feature flag could not undo dropped DB column',
      recoveryMinutes: 35,
      finalErrorRate: 51,
      finalP99Ms: 1620,
      series: [0.2, 0.3, 46, 52, 50, 51, 51, 51],
      logs: [
        '16:42:50 INFO  toggled flag=new_advisor_card=false',
        '16:43:01 ERROR legacy profile query STILL executes SELECT advisor_id FROM students -> 500',
      ],
      postmortem: {
        rootCause: 'Flags switch code paths, but cannot restore a dropped database column.',
        blastRadius: '51% of profile endpoints stayed broken until schema compatibility was restored.',
        prevention: 'Never couple destructive DB drops with app deploys.',
      },
    };
  }

  return {
    recovered: false,
    title: 'AI hotfix patched one route but missed 3 other SQL queries',
    recoveryMinutes: 40,
    finalErrorRate: 44,
    finalP99Ms: 1410,
    series: [0.2, 0.3, 46, 52, 49, 45, 44, 44],
    logs: [
      '16:44:22 WARN  hotfix removed advisor_id from /api/profile, but /api/grades and /api/export still fail',
    ],
    postmortem: {
      rootCause: 'Schema contract broke across multiple queries simultaneously.',
      blastRadius: 'Partial recovery only; remaining endpoints continued failing.',
      prevention: 'Use expand-and-contract migrations plus contract tests across all queries.',
    },
  };
}
