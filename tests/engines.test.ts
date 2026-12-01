import { describe, expect, it } from 'vitest';
import {
  computeBundleStats,
  computeDbMetrics,
  derivePbkdf2Hex,
  evaluateCorsFlow,
  evaluateIncidentAction,
  parseHtmlForXssSandbox,
  resolveCorsProbeTarget,
} from '../src/lib/engines';

describe('parseHtmlForXssSandbox', () => {
  it('flags script tags and inline event handlers without executing HTML', () => {
    const res = parseHtmlForXssSandbox('Hello <img src=x onerror="fetch(\'https://evil.test\')"> world');
    expect(res.hasExecutablePayload).toBe(true);
    expect(res.findings.length).toBeGreaterThan(0);
    expect(res.tokens.some((t) => t.kind === 'danger')).toBe(true);
  });

  it('handles empty input safely', () => {
    const res = parseHtmlForXssSandbox('');
    expect(res.hasExecutablePayload).toBe(false);
    expect(res.tokens).toEqual([]);
  });

  it('treats plain text safely with zero danger tokens', () => {
    const res = parseHtmlForXssSandbox('CS204 midterm is in SEAS-302 at 10:00');
    expect(res.hasExecutablePayload).toBe(false);
    expect(res.findings).toEqual([]);
  });
});

describe('resolveCorsProbeTarget', () => {
  it('crosses localhost <-> 127.0.0.1 automatically in local dev', () => {
    const res = resolveCorsProbeTarget('http://localhost:5173', '');
    expect(res.isCrossOrigin).toBe(true);
    expect(res.targetOrigin).toBe('http://127.0.0.1:5173');
  });

  it('uses configured VITE_CORS_DEMO_ORIGIN when distinct from window origin', () => {
    const res = resolveCorsProbeTarget(
      'https://learn.vrajeshlabs.com',
      'https://learn-vrajeshlabs.pages.dev',
    );
    expect(res.isCrossOrigin).toBe(true);
    expect(res.targetOrigin).toBe('https://learn-vrajeshlabs.pages.dev');
  });

  it('honestly marks single-origin production mode as header inspection', () => {
    const res = resolveCorsProbeTarget('https://learn.vrajeshlabs.com', '');
    expect(res.isCrossOrigin).toBe(false);
    expect(res.targetOrigin).toBe('https://learn.vrajeshlabs.com');
  });
});

describe('evaluateCorsFlow', () => {
  it('always executes server request even when browser blocks cross-origin JS read', () => {
    const flow = evaluateCorsFlow({
      origin: 'https://evil-quiz.site',
      customHeader: true,
      credentials: false,
      serverPolicy: 'strict',
    });
    expect(flow.preflightTriggered).toBe(true);
    expect(flow.serverReceivedRequest).toBe(true);
    expect(flow.browserAllowedJsRead).toBe(false);
  });

  it('blocks wildcard * when credentials are included', () => {
    const flow = evaluateCorsFlow({
      origin: 'https://campushub.edu',
      customHeader: false,
      credentials: true,
      serverPolicy: 'wildcard',
    });
    expect(flow.browserAllowedJsRead).toBe(false);
  });
});

describe('derivePbkdf2Hex', () => {
  it('handles empty password safely and produces distinct hashes for different salts', async () => {
    const empty = await derivePbkdf2Hex('', 'salt-a', 1000);
    expect(empty.hex.length).toBeGreaterThan(16);

    const a = await derivePbkdf2Hex('campus123', 'salt-mira', 1000);
    const b = await derivePbkdf2Hex('campus123', 'salt-rohan', 1000);
    expect(a.hex).not.toBe(b.hex);
  });
});

describe('computeDbMetrics', () => {
  it('clamps extreme row counts and shows dramatic index speedup', () => {
    const fullScan = computeDbMetrics({ totalRows: 100_000, indexed: false, coursesPerStudent: 20, joinQuery: false });
    const indexed = computeDbMetrics({ totalRows: 100_000, indexed: true, coursesPerStudent: 20, joinQuery: true });
    expect(fullScan.rowsExamined).toBe(100_000);
    expect(indexed.rowsExamined).toBeLessThan(100);
    expect(fullScan.queryCount).toBe(21);
    expect(indexed.queryCount).toBe(1);
    expect(indexed.p99Ms).toBeLessThan(fullScan.p99Ms);

    const clamped = computeDbMetrics({ totalRows: -50, indexed: true, coursesPerStudent: 0, joinQuery: false });
    expect(Number.isFinite(clamped.p50Ms)).toBe(true);
    expect(clamped.rowsExamined).toBeGreaterThan(0);
  });
});

describe('computeBundleStats', () => {
  it('detects leaked VITE_ secret and shrinks bundle when optimized', () => {
    const bloated = computeBundleStats({
      eagerEditor: true,
      barrelIcons: true,
      momentLocales: true,
      exposedViteSecret: true,
    });
    const lean = computeBundleStats({
      eagerEditor: false,
      barrelIcons: false,
      momentLocales: false,
      exposedViteSecret: false,
    });
    expect(bloated.leakedSecretInDist).toBe(true);
    expect(lean.leakedSecretInDist).toBe(false);
    expect(lean.totalKb).toBeLessThan(bloated.totalKb / 4);
  });
});

describe('evaluateIncidentAction', () => {
  it('shows rollback failing on destructive column-drop migration', () => {
    const res = evaluateIncidentAction('schema-drop', 'rollback');
    expect(res.recovered).toBe(false);
    expect(res.finalErrorRate).toBeGreaterThan(40);
  });

  it('recovers cleanly with expand-and-contract on schema-drop and rollback on 500-spike', () => {
    const schemaFix = evaluateIncidentAction('schema-drop', 'expand-contract');
    expect(schemaFix.recovered).toBe(true);
    expect(schemaFix.finalErrorRate).toBeLessThan(1);

    const spikeFix = evaluateIncidentAction('error-spike', 'rollback');
    expect(spikeFix.recovered).toBe(true);
  });
});
