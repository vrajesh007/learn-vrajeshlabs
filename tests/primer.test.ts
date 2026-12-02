import { describe, expect, it } from 'vitest';
import {
  ONE_CLICK_TRACE,
  OWNERSHIP_QUIZ,
  PRIMER_MODELS,
  scoreOwnershipQuiz,
} from '../src/data/primer';

describe('Day 0 Primer data & quiz', () => {
  it('provides all 5 core mental models and 5 one-click trace steps', () => {
    expect(PRIMER_MODELS).toHaveLength(5);
    expect(ONE_CLICK_TRACE).toHaveLength(5);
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
