import type { DifficultyConfig, DifficultyId, RoundDurationSec } from './types';

export const ROUND_DURATION_SECONDS: RoundDurationSec = 90;
export const ROUND_DURATION_OPTIONS: RoundDurationSec[] = [60, 90, 120, 150];

export const DIFFICULTIES: DifficultyConfig[] = [
  {
    id: 'baslangic',
    label: 'Başlangıç',
    description: '10 sn süre • 5 sakin balık',
    questionDurationSec: 10,
    fishCount: 5,
    minSpeed: 55,
    maxSpeed: 95,
    directionChangeIntervalMs: [2800, 4800],
    movementVariety: 'gentle',
    color: '#22c55e',
    stars: 1,
  },
  {
    id: 'gelisme',
    label: 'Gelişme',
    description: '8 sn süre • 6 dalgalı balık',
    questionDurationSec: 8,
    fishCount: 6,
    minSpeed: 85,
    maxSpeed: 135,
    directionChangeIntervalMs: [2100, 3800],
    movementVariety: 'wave',
    color: '#0ea5e9',
    stars: 2,
  },
  {
    id: 'uzman',
    label: 'Uzman',
    description: '6 sn süre • 7 hızlı balık',
    questionDurationSec: 6,
    fishCount: 7,
    minSpeed: 120,
    maxSpeed: 180,
    directionChangeIntervalMs: [1500, 2900],
    movementVariety: 'curved',
    color: '#f59e0b',
    stars: 3,
  },
  {
    id: 'usta',
    label: 'Usta',
    description: '5 sn süre • 8 çevik balık',
    questionDurationSec: 5,
    fishCount: 8,
    minSpeed: 155,
    maxSpeed: 225,
    directionChangeIntervalMs: [1100, 2200],
    movementVariety: 'agile',
    color: '#ef4444',
    stars: 4,
  },
];

export function getDifficultyById(id: DifficultyId): DifficultyConfig {
  return DIFFICULTIES.find((d) => d.id === id) ?? DIFFICULTIES[0];
}
