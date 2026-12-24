import Phaser from 'phaser';
import {
  applyCorrectAnswer,
  applyTimeoutPenalty,
  applyWrongAnswer,
  calculateAccuracy,
  calculateStars,
  createInitialScoreState,
  type ScoreState,
} from '../engine/scoring';
import { QuestionGenerator } from '../engine/questionGenerator';
import { soundManager } from '../engine/soundManager';
import type {
  ChapterId,
  DifficultyConfig,
  MultiplicationQuestion,
  PlayerHudState,
  PlayerRoundSummary,
} from '../engine/types';
import { FishEntity, type ArenaBounds } from './FishEntity';

export class PlayerArena {
  public readonly playerId: 1 | 2;
  public readonly name: string;
  private readonly scene: Phaser.Scene;
  private readonly difficulty: DifficultyConfig;
  private readonly generator: QuestionGenerator;
  private bounds: ArenaBounds;
  private reducedMotion: boolean;

  private scoreState: ScoreState = createInitialScoreState();
  private currentQuestion: MultiplicationQuestion;
  private questionTimeLeft: number;
  private fishList: FishEntity[] = [];
  private isTransitioning = false;
  private lastFeedback: PlayerHudState['lastFeedback'];

  private tableStats: Record<number, { correct: number; wrong: number; timeout: number }> = {};
  private missedMap: Record<
    string,
    { key: string; a: number; b: number; answer: number; count: number }
  > = {};

  constructor(
    scene: Phaser.Scene,
    playerId: 1 | 2,
    name: string,
    chapterId: ChapterId,
    difficulty: DifficultyConfig,
    bounds: ArenaBounds,
    reducedMotion: boolean,
    weakOperations: Array<{ a: number; b: number; count: number }>,
    seed?: number
  ) {
    this.scene = scene;
    this.playerId = playerId;
    this.name = name;
    this.difficulty = difficulty;
    this.bounds = bounds;
    this.reducedMotion = reducedMotion;
    this.generator = new QuestionGenerator(chapterId, weakOperations, seed);
    this.questionTimeLeft = difficulty.questionDurationSec;
    this.currentQuestion = this.generator.next(this.getEffectiveFishCount());

    this.spawnFishForCurrentQuestion();
  }

  private getEffectiveFishCount(): number {
    const arenaW = this.bounds.right - this.bounds.left;
    const arenaH = this.bounds.bottom - this.bounds.top;
    // On very compact screens (e.g. narrow mobile 2P), cap fish count slightly so fish stay large & readable
    if (arenaW < 340 || arenaH < 240) {
      return Math.min(this.difficulty.fishCount, 5);
    }
    return this.difficulty.fishCount;
  }

  private computeFishScale(): number {
    const arenaW = this.bounds.right - this.bounds.left;
    const arenaH = this.bounds.bottom - this.bounds.top;
    const minDim = Math.min(arenaW, arenaH);
    // Scale proportionally for phones (360px), tablets (768px), desktops (1366px), and whiteboards (1920px)
    const raw = minDim / 680;
    return Phaser.Math.Clamp(raw, 0.44, 0.92);
  }

  public setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
    for (const f of this.fishList) {
      f.setReducedMotion(reduced);
    }
  }

  public resize(newBounds: ArenaBounds): void {
    this.bounds = newBounds;
    const newScale = this.computeFishScale();
    for (const fish of this.fishList) {
      fish.updateScale(newScale);
      const padX = Math.max(44, 88 * newScale);
      const padY = Math.max(36, 58 * newScale);
      const cx = Phaser.Math.Clamp(
        fish.container.x,
        newBounds.left + padX,
        Math.max(newBounds.left + padX + 10, newBounds.right - padX)
      );
      const cy = Phaser.Math.Clamp(
        fish.container.y,
        newBounds.top + padY,
        Math.max(newBounds.top + padY + 10, newBounds.bottom - padY)
      );
      fish.container.setPosition(cx, cy);
    }
  }

  private clearFish(): void {
    for (const f of this.fishList) {
      f.destroy();
    }
    this.fishList = [];
  }

  private spawnFishForCurrentQuestion(): void {
    this.clearFish();

    const options = this.currentQuestion.options;
    const scale = this.computeFishScale();
    const padX = Math.max(52, 95 * scale);
    const padY = Math.max(44, 65 * scale);

    const innerW = Math.max(80, this.bounds.right - this.bounds.left - padX * 2);
    const innerH = Math.max(80, this.bounds.bottom - this.bounds.top - padY * 2);

    // Grid-jittered spawning so fish start cleanly spaced and never stack on top of each other
    const cols = innerW >= innerH ? Math.ceil(Math.sqrt(options.length * 1.4)) : Math.ceil(Math.sqrt(options.length * 0.75));
    const rows = Math.ceil(options.length / Math.max(1, cols));

    const slots: Array<{ x: number; y: number }> = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const cellW = innerW / cols;
        const cellH = innerH / rows;
        const jitterX = (Math.random() - 0.5) * cellW * 0.4;
        const jitterY = (Math.random() - 0.5) * cellH * 0.4;
        slots.push({
          x: this.bounds.left + padX + cellW * (c + 0.5) + jitterX,
          y: this.bounds.top + padY + cellH * (r + 0.5) + jitterY,
        });
      }
    }

    // Shuffle slots
    for (let i = slots.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [slots[i], slots[j]] = [slots[j], slots[i]];
    }

    const speciesOffset = Math.floor(Math.random() * 6);

    options.forEach((value, idx) => {
      const slot = slots[idx] ?? {
        x: this.bounds.left + padX + Math.random() * innerW,
        y: this.bounds.top + padY + Math.random() * innerH,
      };
      const isCorrect = value === this.currentQuestion.answer;
      const fish = new FishEntity(
        this.scene,
        slot.x,
        slot.y,
        value,
        isCorrect,
        speciesOffset + idx,
        this.difficulty,
        scale,
        this.reducedMotion,
        (selected) => this.handleFishSelect(selected)
      );
      this.fishList.push(fish);
    });
  }

  private ensureTableStat(tableNum: number): { correct: number; wrong: number; timeout: number } {
    if (!this.tableStats[tableNum]) {
      this.tableStats[tableNum] = { correct: 0, wrong: 0, timeout: 0 };
    }
    return this.tableStats[tableNum];
  }

  private recordMissedOp(q: MultiplicationQuestion): void {
    this.generator.recordMistake(q.a, q.b);
    const existing = this.missedMap[q.key];
    if (existing) {
      existing.count += 1;
    } else {
      this.missedMap[q.key] = {
        key: q.key,
        a: q.a,
        b: q.b,
        answer: q.answer,
        count: 1,
      };
    }
  }

  private spawnCelebrationBurst(x: number, y: number, isBonus: boolean): void {
    const count = this.reducedMotion ? 5 : isBonus ? 18 : 11;
    for (let i = 0; i < count; i++) {
      const key = i % 3 === 0 ? 'sparkle-particle' : i % 2 === 0 ? 'star-particle' : 'bubble';
      const particle = this.scene.add.image(x, y, key).setDepth(35);
      const startScale = key === 'bubble' ? 0.35 : 0.45 + Math.random() * 0.35;
      particle.setScale(startScale);

      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.4;
      const dist = (isBonus ? 95 : 65) + Math.random() * 55;
      const tx = x + Math.cos(angle) * dist;
      const ty = y + Math.sin(angle) * dist - 18;

      this.scene.tweens.add({
        targets: particle,
        x: tx,
        y: ty,
        alpha: 0,
        scale: 0.1,
        angle: (Math.random() - 0.5) * 260,
        duration: this.reducedMotion ? 300 : 520 + Math.random() * 220,
        ease: 'Cubic.easeOut',
        onComplete: () => particle.destroy(),
      });
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const label = this.scene.add
      .text(x, y - 16, text, {
        fontFamily: 'Nunito, "Segoe UI", system-ui, sans-serif',
        fontSize: '28px',
        fontStyle: '900',
        color,
        stroke: '#0f172a',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setDepth(40);

    this.scene.tweens.add({
      targets: label,
      y: y - (this.reducedMotion ? 36 : 74),
      alpha: 0,
      scale: 1.15,
      duration: this.reducedMotion ? 450 : 750,
      ease: 'Cubic.easeOut',
      onComplete: () => label.destroy(),
    });
  }

  private handleFishSelect(fish: FishEntity): void {
    if (this.isTransitioning) return;

    const q = this.currentQuestion;
    const fx = fish.container.x;
    const fy = fish.container.y;

    if (fish.isCorrect) {
      this.isTransitioning = true;
      const res = applyCorrectAnswer(this.scoreState);
      this.scoreState = res.state;
      this.ensureTableStat(q.a).correct += 1;

      if (res.bonusType) {
        soundManager.playBonus();
      } else {
        soundManager.playFishCatch();
      }

      this.spawnCelebrationBurst(fx, fy, Boolean(res.bonusType));
      const floatMsg =
        res.bonusType === 'streak10'
          ? `✓ +${res.delta} SÜPER SERİ!`
          : res.bonusType === 'streak5'
            ? `✓ +${res.delta} SERİ BONUS!`
            : `✓ +${res.delta}`;
      this.spawnFloatingText(fx, fy, floatMsg, res.bonusType ? '#fde047' : '#4ade80');

      this.lastFeedback = {
        type: res.bonusType ? 'bonus' : 'correct',
        delta: res.delta,
        label: floatMsg,
        timestamp: Date.now(),
      };

      fish.playCorrectAnimation(() => {
        this.advanceToNextQuestion();
      });
    } else {
      const res = applyWrongAnswer(this.scoreState);
      this.scoreState = res.state;
      this.ensureTableStat(q.a).wrong += 1;
      this.recordMissedOp(q);

      soundManager.playWrong();
      fish.playWrongAnimation();
      this.spawnFloatingText(fx, fy, '✗ -5', '#fca5a5');

      this.lastFeedback = {
        type: 'wrong',
        delta: res.delta,
        label: '✗ Yanlış (-5)',
        timestamp: Date.now(),
      };
    }
  }

  private handleQuestionTimeout(): void {
    if (this.isTransitioning) return;
    this.isTransitioning = true;

    const q = this.currentQuestion;
    const res = applyTimeoutPenalty(this.scoreState);
    this.scoreState = res.state;
    this.ensureTableStat(q.a).timeout += 1;
    this.recordMissedOp(q);

    soundManager.playTimeout();

    // Briefly reveal the correct answer on the correct fish and show a clear banner
    const correctFish = this.fishList.find((f) => f.isCorrect);
    if (correctFish) {
      correctFish.highlightAsCorrectReveal();
    }

    const centerX = (this.bounds.left + this.bounds.right) / 2;
    const centerY = (this.bounds.top + this.bounds.bottom) / 2;
    this.spawnFloatingText(
      centerX,
      centerY,
      `⏱ Süre Doldu! ${q.a} × ${q.b} = ${q.answer}`,
      '#fde047'
    );

    this.lastFeedback = {
      type: 'timeout',
      delta: res.delta,
      label: `⏱ Doğru cevap: ${q.answer}`,
      timestamp: Date.now(),
    };

    this.scene.time.delayedCall(900, () => {
      this.advanceToNextQuestion();
    });
  }

  private advanceToNextQuestion(): void {
    this.currentQuestion = this.generator.next(this.getEffectiveFishCount());
    this.questionTimeLeft = this.difficulty.questionDurationSec;
    this.isTransitioning = false;
    this.spawnFishForCurrentQuestion();
  }

  public update(dtSec: number, now: number): void {
    for (const fish of this.fishList) {
      fish.update(dtSec, now, this.bounds, this.fishList);
    }

    if (!this.isTransitioning) {
      this.questionTimeLeft = Math.max(0, this.questionTimeLeft - dtSec);
      if (this.questionTimeLeft <= 0) {
        this.handleQuestionTimeout();
      }
    }
  }

  public getHudState(): PlayerHudState {
    return {
      playerId: this.playerId,
      name: this.name,
      score: this.scoreState.score,
      streak: this.scoreState.streak,
      bestStreak: this.scoreState.bestStreak,
      correctCount: this.scoreState.correctCount,
      wrongCount: this.scoreState.wrongCount,
      timeoutCount: this.scoreState.timeoutCount,
      currentQuestion: this.currentQuestion,
      questionTimeLeft: this.questionTimeLeft,
      questionDuration: this.difficulty.questionDurationSec,
      lastFeedback: this.lastFeedback,
    };
  }

  public buildRoundSummary(): PlayerRoundSummary {
    const accuracy = calculateAccuracy(
      this.scoreState.correctCount,
      this.scoreState.wrongCount,
      this.scoreState.timeoutCount
    );
    const starsEarned = calculateStars(this.scoreState.score, accuracy);

    let bestTable: number | null = null;
    let bestRate = -1;
    const weakCandidates: Array<{ table: number; rate: number }> = [];

    for (const [tStr, stat] of Object.entries(this.tableStats)) {
      const tableNum = Number(tStr);
      const total = stat.correct + stat.wrong + stat.timeout;
      if (total === 0) continue;
      const rate = stat.correct / total;
      if (rate > bestRate || (rate === bestRate && stat.correct > 0)) {
        bestRate = rate;
        bestTable = tableNum;
      }
      if (rate < 0.75 || stat.wrong + stat.timeout > 0) {
        weakCandidates.push({ table: tableNum, rate });
      }
    }

    weakCandidates.sort((a, b) => a.rate - b.rate);
    const weakestTables = weakCandidates.slice(0, 3).map((w) => w.table);

    const missedOperations = Object.values(this.missedMap).sort((a, b) => b.count - a.count);

    return {
      playerId: this.playerId,
      name: this.name,
      score: this.scoreState.score,
      correctCount: this.scoreState.correctCount,
      wrongCount: this.scoreState.wrongCount,
      timeoutCount: this.scoreState.timeoutCount,
      bestStreak: this.scoreState.bestStreak,
      accuracy,
      tableStats: { ...this.tableStats },
      missedOperations,
      bestTable,
      weakestTables,
      starsEarned,
    };
  }

  public destroy(): void {
    this.clearFish();
  }
}
