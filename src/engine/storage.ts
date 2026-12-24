import { evaluateNewAchievements } from './achievements';
import { ROUND_DURATION_OPTIONS, ROUND_DURATION_SECONDS } from './difficulty';
import type {
  GameSettings,
  LeaderboardEntry,
  PlayerProgress,
  RoundDurationSec,
  RoundResult,
} from './types';

const PROGRESS_KEY = 'balik_avi_progress_v1';
const SETTINGS_KEY = 'balik_avi_settings_v1';

export function createDefaultSettings(): GameSettings {
  const prefersReduced =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  return {
    soundEnabled: true,
    musicEnabled: false,
    reducedMotion: Boolean(prefersReduced),
    roundDurationSec: ROUND_DURATION_SECONDS,
    player1Name: '',
    player2Name: '',
  };
}

export function createDefaultProgress(): PlayerProgress {
  return {
    totalGamesPlayed: 0,
    totalCorrect: 0,
    totalWrong: 0,
    totalTimeout: 0,
    highestScore: 0,
    longestStreak: 0,
    twoPlayerWins: 0,
    tableStats: {},
    operationErrors: {},
    chapterRecords: {},
    unlockedAchievements: [],
    leaderboard: [],
    recentScores: [],
  };
}

export function loadSettings(): GameSettings {
  try {
    const raw = localStorage.getItem(SETTINGS_KEY);
    if (!raw) return createDefaultSettings();
    const parsed = JSON.parse(raw) as Partial<GameSettings>;
    const defaults = createDefaultSettings();
    const duration = ROUND_DURATION_OPTIONS.includes(parsed.roundDurationSec as RoundDurationSec)
      ? (parsed.roundDurationSec as RoundDurationSec)
      : defaults.roundDurationSec;
    return {
      ...defaults,
      ...parsed,
      roundDurationSec: duration,
    };
  } catch {
    return createDefaultSettings();
  }
}

export function saveSettings(settings: GameSettings): void {
  try {
    localStorage.setItem(SETTINGS_KEY, JSON.stringify(settings));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadProgress(): PlayerProgress {
  try {
    const raw = localStorage.getItem(PROGRESS_KEY);
    if (!raw) return createDefaultProgress();
    const parsed = JSON.parse(raw) as Partial<PlayerProgress>;
    return {
      ...createDefaultProgress(),
      ...parsed,
    };
  } catch {
    return createDefaultProgress();
  }
}

export function saveProgress(progress: PlayerProgress): void {
  try {
    localStorage.setItem(PROGRESS_KEY, JSON.stringify(progress));
  } catch {
    // Ignore storage quota errors
  }
}

export function resetProgress(): PlayerProgress {
  const fresh = createDefaultProgress();
  saveProgress(fresh);
  return fresh;
}

export function recordRoundProgress(
  prev: PlayerProgress,
  round: RoundResult
): {
  progress: PlayerProgress;
  newlyUnlocked: string[];
  isNewHighScore: boolean;
  newLeaderboardIds: string[];
} {
  const next: PlayerProgress = {
    ...prev,
    tableStats: { ...prev.tableStats },
    operationErrors: { ...prev.operationErrors },
    chapterRecords: { ...prev.chapterRecords },
    unlockedAchievements: [...prev.unlockedAchievements],
    leaderboard: [...(prev.leaderboard ?? [])],
    recentScores: [...prev.recentScores],
  };

  next.totalGamesPlayed += 1;

  // Primary player stats (for single player: player 1; for two player: track best / combined safely)
  const primary =
    round.mode === 'single'
      ? round.players[0]
      : round.players[0].score >= round.players[1].score
        ? round.players[0]
        : round.players[1];

  const isNewHighScore = primary.score > prev.highestScore && primary.score > 0;
  const nowIso = new Date().toISOString();
  const newLeaderboardIds: string[] = [];

  for (const player of round.players) {
    next.totalCorrect += player.correctCount;
    next.totalWrong += player.wrongCount;
    next.totalTimeout += player.timeoutCount;
    if (player.score > next.highestScore) {
      next.highestScore = player.score;
    }
    if (player.bestStreak > next.longestStreak) {
      next.longestStreak = player.bestStreak;
    }

    // Add entry to persistent leaderboard
    const entryId = `lb-${Date.now()}-${player.playerId}-${Math.random().toString(36).slice(2, 7)}`;
    const entry: LeaderboardEntry = {
      id: entryId,
      playerName: player.name,
      score: player.score,
      accuracy: player.accuracy,
      bestStreak: player.bestStreak,
      chapterId: round.chapterId,
      difficultyId: round.difficultyId,
      durationSec: round.durationSec,
      mode: round.mode,
      date: nowIso,
    };
    next.leaderboard.push(entry);
    newLeaderboardIds.push(entryId);

    // Merge table stats (in single player, always; in 2P, merge player 1 & 2)
    for (const [tableStr, stat] of Object.entries(player.tableStats)) {
      const tableNum = Number(tableStr);
      const existing = next.tableStats[tableNum] ?? { correct: 0, wrong: 0, timeout: 0 };
      next.tableStats[tableNum] = {
        correct: existing.correct + stat.correct,
        wrong: existing.wrong + stat.wrong,
        timeout: existing.timeout + stat.timeout,
      };
    }

    for (const missed of player.missedOperations) {
      const existing = next.operationErrors[missed.key];
      next.operationErrors[missed.key] = {
        a: missed.a,
        b: missed.b,
        count: (existing?.count ?? 0) + missed.count,
      };
    }
  }

  // Sort leaderboard by score desc, then accuracy desc, then bestStreak desc, keep top 20
  next.leaderboard.sort((a, b) => {
    if (b.score !== a.score) return b.score - a.score;
    if (b.accuracy !== a.accuracy) return b.accuracy - a.accuracy;
    return b.bestStreak - a.bestStreak;
  });
  next.leaderboard = next.leaderboard.slice(0, 20);

  if (round.mode === 'two' && (round.winner === 1 || round.winner === 2)) {
    next.twoPlayerWins += 1;
  }

  const recordKey = `${round.chapterId}:${round.difficultyId}`;
  const prevRec = next.chapterRecords[recordKey] ?? {
    bestScore: 0,
    bestAccuracy: 0,
    stars: 0,
    plays: 0,
  };
  next.chapterRecords[recordKey] = {
    bestScore: Math.max(prevRec.bestScore, primary.score),
    bestAccuracy: Math.max(prevRec.bestAccuracy, primary.accuracy),
    stars: Math.max(prevRec.stars, primary.starsEarned) as 0 | 1 | 2 | 3,
    plays: prevRec.plays + 1,
  };

  next.recentScores.unshift({
    date: nowIso,
    chapterId: round.chapterId,
    difficultyId: round.difficultyId,
    mode: round.mode,
    score: primary.score,
    accuracy: primary.accuracy,
  });
  next.recentScores = next.recentScores.slice(0, 15);

  const newlyUnlocked = evaluateNewAchievements(next, round);
  next.unlockedAchievements = Array.from(
    new Set([...next.unlockedAchievements, ...newlyUnlocked])
  );

  saveProgress(next);
  return { progress: next, newlyUnlocked, isNewHighScore, newLeaderboardIds };
}

export function getWeakOperationsList(
  progress: PlayerProgress
): Array<{ a: number; b: number; count: number }> {
  return Object.values(progress.operationErrors)
    .filter((op) => op.count > 0)
    .sort((x, y) => y.count - x.count);
}
