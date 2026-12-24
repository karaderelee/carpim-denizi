export type GameMode = 'single' | 'two';

export type DifficultyId = 'baslangic' | 'gelisme' | 'uzman' | 'usta';

export type ChapterId =
  | 'table-2'
  | 'table-3'
  | 'table-4'
  | 'table-5'
  | 'table-6'
  | 'table-7'
  | 'table-8'
  | 'table-9'
  | 'table-10'
  | 'ocean-mix';

export type ScreenId =
  | 'menu'
  | 'chapters'
  | 'playing'
  | 'results'
  | 'achievements';

export interface ChapterConfig {
  id: ChapterId;
  title: string;
  subtitle: string;
  tables: number[];
  badge: string;
  accentColor: string;
  gradientFrom: string;
  gradientTo: string;
  waterTop: string;
  waterMid: string;
  waterBottom: string;
}

export interface DifficultyConfig {
  id: DifficultyId;
  label: string;
  description: string;
  questionDurationSec: number;
  fishCount: number;
  minSpeed: number;
  maxSpeed: number;
  directionChangeIntervalMs: [number, number];
  movementVariety: 'gentle' | 'wave' | 'curved' | 'agile';
  color: string;
  stars: number;
}

export interface MultiplicationQuestion {
  id: string;
  a: number;
  b: number;
  answer: number;
  key: string; // e.g. "7x8"
  options: number[]; // includes answer, all unique
}

export interface PlayerHudState {
  playerId: 1 | 2;
  name: string;
  score: number;
  streak: number;
  bestStreak: number;
  correctCount: number;
  wrongCount: number;
  timeoutCount: number;
  currentQuestion: MultiplicationQuestion;
  questionTimeLeft: number;
  questionDuration: number;
  lastFeedback?: {
    type: 'correct' | 'wrong' | 'timeout' | 'bonus';
    delta: number;
    label: string;
    timestamp: number;
  };
}

export interface OperationRecord {
  key: string;
  a: number;
  b: number;
  correct: number;
  wrong: number;
  timeout: number;
}

export interface PlayerRoundSummary {
  playerId: 1 | 2;
  name: string;
  score: number;
  correctCount: number;
  wrongCount: number;
  timeoutCount: number;
  bestStreak: number;
  accuracy: number; // 0-100
  tableStats: Record<number, { correct: number; wrong: number; timeout: number }>;
  missedOperations: Array<{ key: string; a: number; b: number; answer: number; count: number }>;
  bestTable: number | null;
  weakestTables: number[];
  starsEarned: 0 | 1 | 2 | 3;
}

export interface RoundResult {
  mode: GameMode;
  chapterId: ChapterId;
  difficultyId: DifficultyId;
  durationSec: number;
  players: PlayerRoundSummary[];
  winner: 1 | 2 | 'draw' | null;
  newlyUnlockedAchievements: string[];
  isNewHighScore: boolean;
  newLeaderboardIds?: string[];
}

export type RoundDurationSec = 60 | 90 | 120 | 150;

export interface GameSettings {
  soundEnabled: boolean;
  musicEnabled: boolean;
  reducedMotion: boolean;
  roundDurationSec: RoundDurationSec;
  player1Name: string;
  player2Name: string;
}

export interface LeaderboardEntry {
  id: string;
  playerName: string;
  score: number;
  accuracy: number;
  bestStreak: number;
  chapterId: ChapterId;
  difficultyId: DifficultyId;
  durationSec: number;
  mode: GameMode;
  date: string;
}

export interface TableProgress {
  correct: number;
  wrong: number;
  timeout: number;
}

export interface ChapterDifficultyRecord {
  bestScore: number;
  bestAccuracy: number;
  stars: 0 | 1 | 2 | 3;
  plays: number;
}

export interface AchievementDef {
  id: string;
  title: string;
  description: string;
  icon: string;
  color: string;
}

export interface PlayerProgress {
  totalGamesPlayed: number;
  totalCorrect: number;
  totalWrong: number;
  totalTimeout: number;
  highestScore: number;
  longestStreak: number;
  twoPlayerWins: number;
  tableStats: Record<number, TableProgress>;
  operationErrors: Record<string, { a: number; b: number; count: number }>;
  chapterRecords: Record<string, ChapterDifficultyRecord>; // key: `${chapterId}:${difficultyId}`
  unlockedAchievements: string[];
  leaderboard: LeaderboardEntry[];
  recentScores: Array<{
    date: string;
    chapterId: ChapterId;
    difficultyId: DifficultyId;
    mode: GameMode;
    score: number;
    accuracy: number;
  }>;
}

export interface GameLaunchConfig {
  mode: GameMode;
  chapterId: ChapterId;
  difficultyId: DifficultyId;
  settings: GameSettings;
  weakOperations: Array<{ a: number; b: number; count: number }>;
}
