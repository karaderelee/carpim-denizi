import { getChapterById } from './chapters';
import type { ChapterId, MultiplicationQuestion } from './types';

function createSeededRandom(seed: number): () => number {
  let state = seed >>> 0;
  return () => {
    state = (state + 0x6d2b79f5) >>> 0;
    let t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

export class QuestionGenerator {
  private readonly tables: number[];
  private readonly rng: () => number;
  private lastKey: string | null = null;
  private counter = 0;
  private retryQueue: Array<{ a: number; b: number; cooldown: number }> = [];

  constructor(
    chapterId: ChapterId,
    weakOperations: Array<{ a: number; b: number; count: number }> = [],
    seed?: number
  ) {
    const chapter = getChapterById(chapterId);
    this.tables = [...chapter.tables];
    this.rng = seed !== undefined ? createSeededRandom(seed) : Math.random;

    // Seed retry queue with relevant past weak operations (filtered to this chapter's tables)
    const relevant = weakOperations
      .filter((op) => this.tables.includes(op.a) && op.b >= 1 && op.b <= 10)
      .sort((x, y) => y.count - x.count)
      .slice(0, 4);

    for (const op of relevant) {
      this.retryQueue.push({ a: op.a, b: op.b, cooldown: 2 });
    }
  }

  public recordMistake(a: number, b: number): void {
    const exists = this.retryQueue.some((item) => item.a === a && item.b === b);
    if (!exists) {
      // Wait at least 2 questions before re-asking so it never repeats immediately
      this.retryQueue.push({ a, b, cooldown: 2 });
    }
  }

  public next(optionCount: number): MultiplicationQuestion {
    // Decrement cooldowns on retry queue
    for (const item of this.retryQueue) {
      if (item.cooldown > 0) item.cooldown -= 1;
    }

    let a = this.tables[0];
    let b = 1;

    // 35% chance to pick a ready retry question if available and not equal to lastKey
    const readyIdx = this.retryQueue.findIndex(
      (item) => item.cooldown <= 0 && `${item.a}x${item.b}` !== this.lastKey
    );

    if (readyIdx !== -1 && this.rng() < 0.35) {
      const picked = this.retryQueue.splice(readyIdx, 1)[0];
      a = picked.a;
      b = picked.b;
    } else {
      let attempts = 0;
      do {
        a = this.tables[Math.floor(this.rng() * this.tables.length)];
        b = Math.floor(this.rng() * 10) + 1;
        attempts += 1;
      } while (`${a}x${b}` === this.lastKey && attempts < 20);
    }

    const key = `${a}x${b}`;
    this.lastKey = key;
    this.counter += 1;

    const answer = a * b;
    const options = this.buildOptions(a, b, answer, optionCount);

    return {
      id: `q-${this.counter}-${key}`,
      a,
      b,
      answer,
      key,
      options,
    };
  }

  private buildOptions(a: number, b: number, answer: number, count: number): number[] {
    const safeCount = Math.max(3, count);
    const candidates = new Set<number>();

    // Plausible multiplication distractors
    const pool: number[] = [
      a * Math.max(1, b - 1),
      a * Math.min(10, b + 1),
      a * Math.max(1, b - 2),
      a * Math.min(10, b + 2),
      Math.max(1, a - 1) * b,
      (a + 1) * b,
      answer + a,
      answer - a,
      answer + b,
      answer - b,
      answer + 1,
      answer - 1,
      answer + 2,
      answer - 2,
      answer + 10,
      answer - 10,
      a + b,
    ];

    // Shuffle pool
    const shuffled = pool
      .filter((n) => Number.isInteger(n) && n > 0 && n !== answer && n <= 120)
      .sort(() => this.rng() - 0.5);

    for (const val of shuffled) {
      if (candidates.size >= safeCount - 1) break;
      candidates.add(val);
    }

    // Fallback nearby numbers if we still need more
    let offset = 1;
    while (candidates.size < safeCount - 1) {
      const up = answer + offset;
      const down = answer - offset;
      if (up > 0 && up !== answer) candidates.add(up);
      if (candidates.size < safeCount - 1 && down > 0 && down !== answer) {
        candidates.add(down);
      }
      offset += 1;
    }

    const result = [answer, ...Array.from(candidates).slice(0, safeCount - 1)];
    // Fisher-Yates shuffle
    for (let i = result.length - 1; i > 0; i--) {
      const j = Math.floor(this.rng() * (i + 1));
      [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
  }
}
