export const SCORE_CORRECT = 10;
export const SCORE_WRONG = -5;
export const SCORE_TIMEOUT = -5;
export const BONUS_STREAK_5 = 10;
export const BONUS_STREAK_10 = 20;

export interface ScoreState {
  score: number;
  streak: number;
  bestStreak: number;
  correctCount: number;
  wrongCount: number;
  timeoutCount: number;
  bonus5Awarded: boolean;
  bonus10Awarded: boolean;
}

export interface ScoreUpdateResult {
  state: ScoreState;
  delta: number;
  bonusDelta: number;
  bonusType: 'streak5' | 'streak10' | null;
}

export function createInitialScoreState(): ScoreState {
  return {
    score: 0,
    streak: 0,
    bestStreak: 0,
    correctCount: 0,
    wrongCount: 0,
    timeoutCount: 0,
    bonus5Awarded: false,
    bonus10Awarded: false,
  };
}

export function applyCorrectAnswer(prev: ScoreState): ScoreUpdateResult {
  const nextStreak = prev.streak + 1;
  let bonusDelta = 0;
  let bonusType: 'streak5' | 'streak10' | null = null;
  let bonus5Awarded = prev.bonus5Awarded;
  let bonus10Awarded = prev.bonus10Awarded;

  if (nextStreak === 5 && !bonus5Awarded) {
    bonusDelta = BONUS_STREAK_5;
    bonusType = 'streak5';
    bonus5Awarded = true;
  } else if (nextStreak === 10 && !bonus10Awarded) {
    bonusDelta = BONUS_STREAK_10;
    bonusType = 'streak10';
    bonus10Awarded = true;
  }

  const totalDelta = SCORE_CORRECT + bonusDelta;

  return {
    state: {
      score: Math.max(0, prev.score + totalDelta),
      streak: nextStreak,
      bestStreak: Math.max(prev.bestStreak, nextStreak),
      correctCount: prev.correctCount + 1,
      wrongCount: prev.wrongCount,
      timeoutCount: prev.timeoutCount,
      bonus5Awarded,
      bonus10Awarded,
    },
    delta: totalDelta,
    bonusDelta,
    bonusType,
  };
}

export function applyWrongAnswer(prev: ScoreState): ScoreUpdateResult {
  const nextScore = Math.max(0, prev.score + SCORE_WRONG);
  return {
    state: {
      ...prev,
      score: nextScore,
      streak: 0,
      wrongCount: prev.wrongCount + 1,
      bonus5Awarded: false,
      bonus10Awarded: false,
    },
    delta: nextScore - prev.score,
    bonusDelta: 0,
    bonusType: null,
  };
}

export function applyTimeoutPenalty(prev: ScoreState): ScoreUpdateResult {
  const nextScore = Math.max(0, prev.score + SCORE_TIMEOUT);
  return {
    state: {
      ...prev,
      score: nextScore,
      streak: 0,
      timeoutCount: prev.timeoutCount + 1,
      bonus5Awarded: false,
      bonus10Awarded: false,
    },
    delta: nextScore - prev.score,
    bonusDelta: 0,
    bonusType: null,
  };
}

export function calculateAccuracy(
  correctCount: number,
  wrongCount: number,
  timeoutCount: number
): number {
  const total = correctCount + wrongCount + timeoutCount;
  if (total === 0) return 0;
  return Math.round((correctCount / total) * 100);
}

export function calculateStars(score: number, accuracy: number): 0 | 1 | 2 | 3 {
  if (score >= 120 && accuracy >= 80) return 3;
  if (score >= 60 && accuracy >= 60) return 2;
  if (score >= 20 || accuracy >= 40) return 1;
  return 0;
}
