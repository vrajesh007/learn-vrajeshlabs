import { describe, expect, it } from 'vitest';
import {
  DEVTOOLS_TABS,
  HTTP_STATUS_SAMPLES,
  ONE_CLICK_TRACE,
  OWNERSHIP_QUIZ,
  PRIMER_MODELS,
  URL_ANATOMY_PARTS,
  scoreOwnershipQuiz,
} from '../src/data/primer';

describe('Day 0 Primer data & quiz', () => {
  it('provides all 5 core mental models and 5 one-click trace steps', () => {
    expect(PRIMER_MODELS).toHaveLength(5);
    expect(ONE_CLICK_TRACE).toHaveLength(5);
  });

  it('defines exact 3 browser origin segments, HTTP status families, and 3 DevTools tabs', () => {
    const originParts = URL_ANATOMY_PARTS.filter((p) => p.partOfOrigin).map((p) => p.id);
    expect(originParts).toEqual(['scheme', 'host', 'port']);
    expect(HTTP_STATUS_SAMPLES.map((s) => s.code)).toEqual([200, 401, 403, 429, 500]);
    expect(DEVTOOLS_TABS.map((t) => t.id)).toEqual(['network', 'application', 'console']);
  });

  it('scores empty, partial, and complete ownership quiz answers accurately', () => {
    expect(scoreOwnershipQuiz({})).toEqual({
      answered: 0,
      correct: 0,
      total: OWNERSHIP_QUIZ.length,
    });

    const partial = scoreOwnershipQuiz({
      'quiz-api-key': 'server',
      'quiz-dist-js': 'server', // intentionally wrong
    });
    expect(partial.answered).toBe(2);
    expect(partial.correct).toBe(1);

    const allRight = Object.fromEntries(
      OWNERSHIP_QUIZ.map((item) => [item.id, item.correctSide]),
    ) as Record<string, 'browser' | 'server'>;
    expect(scoreOwnershipQuiz(allRight)).toEqual({
      answered: OWNERSHIP_QUIZ.length,
      correct: OWNERSHIP_QUIZ.length,
      total: OWNERSHIP_QUIZ.length,
    });
  });
});
