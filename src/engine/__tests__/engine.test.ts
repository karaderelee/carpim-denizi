import { describe, expect, it } from 'vitest';
import { CHAPTERS } from '../chapters';
import { DIFFICULTIES, ROUND_DURATION_SECONDS } from '../difficulty';
import { QuestionGenerator } from '../questionGenerator';
import {
  applyCorrectAnswer,
  applyTimeoutPenalty,
  applyWrongAnswer,
  calculateAccuracy,
  createInitialScoreState,
} from '../scoring';

describe('Scoring System', () => {
  it('never drops score below 0 on wrong answers or timeouts', () => {
    let state = createInitialScoreState();
    state = applyWrongAnswer(state).state;
    expect(state.score).toBe(0);
    state = applyTimeoutPenalty(state).state;
    expect(state.score).toBe(0);
  });

  it('adds +10 for correct, -5 for wrong, -5 for timeout', () => {
    let state = createInitialScoreState();
    state = applyCorrectAnswer(state).state;
    expect(state.score).toBe(10);
    state = applyWrongAnswer(state).state;
    expect(state.score).toBe(5);
    state = applyTimeoutPenalty(state).state;
    expect(state.score).toBe(0);
  });

  it('awards +10 bonus at 5 streak and +20 bonus at 10 streak, each only once per streak', () => {
    let state = createInitialScoreState();
    let streak5Bonuses = 0;
    let streak10Bonuses = 0;

    for (let i = 1; i <= 12; i++) {
      const res = applyCorrectAnswer(state);
      state = res.state;
      if (res.bonusType === 'streak5') streak5Bonuses += 1;
      if (res.bonusType === 'streak10') streak10Bonuses += 1;
    }

    expect(streak5Bonuses).toBe(1);
    expect(streak10Bonuses).toBe(1);
    // 12 * 10 + 10 (streak 5) + 20 (streak 10) = 150
    expect(state.score).toBe(150);
    expect(state.bestStreak).toBe(12);
  });

  it('resets streak on wrong answer', () => {
    let state = createInitialScoreState();
    for (let i = 0; i < 4; i++) state = applyCorrectAnswer(state).state;
    expect(state.streak).toBe(4);
    state = applyWrongAnswer(state).state;
    expect(state.streak).toBe(0);
    expect(state.bestStreak).toBe(4);
  });

  it('calculates accuracy correctly', () => {
    expect(calculateAccuracy(0, 0, 0)).toBe(0);
    expect(calculateAccuracy(8, 1, 1)).toBe(80);
    expect(calculateAccuracy(10, 0, 0)).toBe(100);
  });
});

describe('Question Generator & Chapters', () => {
  it('defines all 10 chapters and 4 difficulties with exact durations', () => {
    expect(CHAPTERS).toHaveLength(10);
    expect(ROUND_DURATION_SECONDS).toBe(90);
    expect(DIFFICULTIES.map((d) => d.questionDurationSec)).toEqual([10, 8, 6, 5]);
  });

  it('generates only 2-table operations for table-2, never repeats consecutively, and always includes unique answer', () => {
    const gen = new QuestionGenerator('table-2', [], 42);
    let prevKey = '';

    for (let i = 0; i < 120; i++) {
      const q = gen.next(6);
      expect(q.a).toBe(2);
      expect(q.b).toBeGreaterThanOrEqual(1);
      expect(q.b).toBeLessThanOrEqual(10);
      expect(q.answer).toBe(q.a * q.b);
      expect(q.key).not.toBe(prevKey);
      expect(q.options).toContain(q.answer);
      expect(new Set(q.options).size).toBe(6);
      expect(q.options.every((n) => n > 0)).toBe(true);
      prevKey = q.key;
    }
  });

  it('generates mixed 2-10 tables for ocean-mix', () => {
    const gen = new QuestionGenerator('ocean-mix', [], 123);
    const seenTables = new Set<number>();
    for (let i = 0; i < 150; i++) {
      const q = gen.next(7);
      expect(q.a).toBeGreaterThanOrEqual(2);
      expect(q.a).toBeLessThanOrEqual(10);
      expect(q.options).toContain(q.answer);
      seenTables.add(q.a);
    }
    expect(seenTables.size).toBe(9);
  });

  it('produces identical starting questions for two players using shared seed', () => {
    const p1 = new QuestionGenerator('table-7', [], 9999);
    const p2 = new QuestionGenerator('table-7', [], 9999);
    const q1 = p1.next(6);
    const q2 = p2.next(6);
    expect(q1.key).toBe(q2.key);
    expect(q1.answer).toBe(q2.answer);
  });
});
