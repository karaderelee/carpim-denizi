import type { AchievementDef, PlayerProgress, RoundResult } from './types';

export const ACHIEVEMENTS: AchievementDef[] = [
  {
    id: 'first-catch',
    title: 'İlk Av',
    description: 'İlk oyun turunu tamamla.',
    icon: '🐟',
    color: '#38bdf8',
  },
  {
    id: 'streak-5',
    title: '5’li Seri',
    description: 'Arka arkaya 5 doğru balığı yakala.',
    icon: '🔥',
    color: '#fb923c',
  },
  {
    id: 'streak-10',
    title: '10’lu Süper Seri',
    description: 'Arka arkaya 10 doğru balığı yakala.',
    icon: '⚡',
    color: '#facc15',
  },
  {
    id: 'score-100',
    title: 'Yüzlük Kaptan',
    description: 'Bir turda en az 100 puan topla.',
    icon: '🏆',
    color: '#fbbf24',
  },
  {
    id: 'score-200',
    title: 'Altın Balıkçı',
    description: 'Bir turda en az 200 puan topla.',
    icon: '👑',
    color: '#f59e0b',
  },
  {
    id: 'accuracy-90',
    title: 'Keskin Göz',
    description: 'En az 10 soruda %90 ve üzeri başarı yakala.',
    icon: '🎯',
    color: '#22c55e',
  },
  {
    id: 'ocean-explorer',
    title: 'Büyük Okyanus Kaşifi',
    description: 'Büyük Okyanus (Karışık Mod) bölümünü tamamla.',
    icon: '🌊',
    color: '#0ea5e9',
  },
  {
    id: 'master-difficulty',
    title: 'Usta Dalgıç',
    description: 'Usta zorluk seviyesinde en az 60 puan al.',
    icon: '🦈',
    color: '#a855f7',
  },
  {
    id: 'two-player-champ',
    title: 'İkili Yarış Şampiyonu',
    description: 'İki kişilik modda bir tur tamamla.',
    icon: '🤝',
    color: '#ec4899',
  },
  {
    id: 'correct-100',
    title: 'Çarpım Koleksiyoncusu',
    description: 'Toplamda 100 doğru balık yakala.',
    icon: '🌟',
    color: '#14b8a6',
  },
];

export function evaluateNewAchievements(
  progress: PlayerProgress,
  round: RoundResult
): string[] {
  const unlocked = new Set(progress.unlockedAchievements);
  const newlyUnlocked: string[] = [];

  const check = (id: string, condition: boolean) => {
    if (condition && !unlocked.has(id)) {
      unlocked.add(id);
      newlyUnlocked.push(id);
    }
  };

  const bestRoundScore = Math.max(...round.players.map((p) => p.score));
  const bestRoundStreak = Math.max(...round.players.map((p) => p.bestStreak));
  const hasHighAccuracy = round.players.some(
    (p) => p.correctCount + p.wrongCount + p.timeoutCount >= 10 && p.accuracy >= 90
  );

  check('first-catch', progress.totalGamesPlayed >= 1);
  check('streak-5', bestRoundStreak >= 5 || progress.longestStreak >= 5);
  check('streak-10', bestRoundStreak >= 10 || progress.longestStreak >= 10);
  check('score-100', bestRoundScore >= 100 || progress.highestScore >= 100);
  check('score-200', bestRoundScore >= 200 || progress.highestScore >= 200);
  check('accuracy-90', hasHighAccuracy);
  check('ocean-explorer', round.chapterId === 'ocean-mix');
  check('master-difficulty', round.difficultyId === 'usta' && bestRoundScore >= 60);
  check('two-player-champ', round.mode === 'two');
  check('correct-100', progress.totalCorrect >= 100);

  return newlyUnlocked;
}
