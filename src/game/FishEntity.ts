import Phaser from 'phaser';
import type { DifficultyConfig } from '../engine/types';
import { FISH_SPECIES, type FishSpeciesKey } from './AssetGenerator';

export interface ArenaBounds {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

export class FishEntity {
  public readonly container: Phaser.GameObjects.Container;
  public readonly value: number;
  public readonly isCorrect: boolean;
  public readonly fishSprite: Phaser.GameObjects.Image;
  private readonly badgeBg: Phaser.GameObjects.Arc;
  private readonly numberText: Phaser.GameObjects.Text;

  public vx: number;
  public vy: number;
  private baseSpeed: number;
  private wavePhase: number;
  private waveFreq: number;
  private waveAmp: number;
  private nextTurnAt: number;
  private scaleFactor: number;
  private reducedMotion: boolean;
  private readonly difficulty: DifficultyConfig;
  private readonly scene: Phaser.Scene;
  private wrongCooldownUntil = 0;
  private destroyed = false;
  private caught = false;

  constructor(
    scene: Phaser.Scene,
    x: number,
    y: number,
    value: number,
    isCorrect: boolean,
    speciesIndex: number,
    difficulty: DifficultyConfig,
    scaleFactor: number,
    reducedMotion: boolean,
    onSelect: (fish: FishEntity) => void
  ) {
    this.scene = scene;
    this.value = value;
    this.isCorrect = isCorrect;
    this.difficulty = difficulty;
    this.scaleFactor = scaleFactor;
    this.reducedMotion = reducedMotion;

    const speciesKey: FishSpeciesKey = FISH_SPECIES[speciesIndex % FISH_SPECIES.length];

    this.container = scene.add.container(x, y);
    this.container.setDepth(20);

    this.fishSprite = scene.add.image(0, 0, speciesKey);
    this.fishSprite.setScale(scaleFactor);

    // High-contrast circular medallion centered on the fish torso so the number
    // is always crisp, readable, and locked to the fish body
    const badgeRadius = Math.round(31 * scaleFactor);
    this.badgeBg = scene.add.circle(0, 1, badgeRadius, 0x0f172a, 0.72);
    this.badgeBg.setStrokeStyle(Math.max(2, 3 * scaleFactor), 0xffffff, 0.92);

    const fontSize = Math.max(18, Math.round((value >= 100 ? 28 : 34) * scaleFactor));
    this.numberText = scene.add
      .text(0, 1, String(value), {
        fontFamily: 'Nunito, "Segoe UI", system-ui, sans-serif',
        fontSize: `${fontSize}px`,
        fontStyle: '900',
        color: '#ffffff',
        stroke: '#0f172a',
        strokeThickness: Math.max(3, Math.round(4 * scaleFactor)),
      })
      .setOrigin(0.5);

    this.container.add([this.fishSprite, this.badgeBg, this.numberText]);

    // Enlarged interactive hit area centered on the Container's (0, 0) origin.
    // Note: In Phaser 3, Container hit areas map local (0,0) to (width/2, height/2),
    // so the rectangle MUST start at (0, 0) to cover the entire fish symmetrically.
    const hitW = 220 * scaleFactor * 1.3;
    const hitH = 148 * scaleFactor * 1.4;
    this.container.setSize(hitW, hitH);
    this.container.setInteractive({
      hitArea: new Phaser.Geom.Rectangle(0, 0, hitW, hitH),
      hitAreaCallback: Phaser.Geom.Rectangle.Contains,
      useHandCursor: true,
    });

    this.container.on('pointerdown', () => {
      if (this.destroyed || this.caught) return;
      const now = this.scene.time.now;
      if (now < this.wrongCooldownUntil) return;
      onSelect(this);
    });

    // Motion parameters
    const speedRange = difficulty.maxSpeed - difficulty.minSpeed;
    const motionScale = reducedMotion ? 0.65 : 1;
    this.baseSpeed = (difficulty.minSpeed + Math.random() * speedRange) * motionScale;

    const angle = Math.random() * Math.PI * 2;
    this.vx = Math.cos(angle) * this.baseSpeed;
    this.vy = Math.sin(angle) * this.baseSpeed * 0.55;
    if (Math.abs(this.vx) < this.baseSpeed * 0.4) {
      this.vx = (Math.random() < 0.5 ? -1 : 1) * this.baseSpeed * 0.7;
    }

    this.wavePhase = Math.random() * Math.PI * 2;
    this.waveFreq =
      difficulty.movementVariety === 'gentle'
        ? 1.4
        : difficulty.movementVariety === 'wave'
          ? 2.2
          : difficulty.movementVariety === 'curved'
            ? 2.8
            : 3.4;
    this.waveAmp =
      (reducedMotion ? 8 : 1) *
      (difficulty.movementVariety === 'gentle'
        ? 16
        : difficulty.movementVariety === 'wave'
          ? 28
          : difficulty.movementVariety === 'curved'
            ? 38
            : 46);

    this.nextTurnAt = this.scene.time.now + this.randomTurnDelay();
    this.updateFacing();

    // Gentle pop-in entrance
    this.container.setScale(0.2);
    this.container.setAlpha(0);
    scene.tweens.add({
      targets: this.container,
      scale: 1,
      alpha: 1,
      duration: reducedMotion ? 120 : 260,
      ease: 'Back.easeOut',
    });
  }

  private randomTurnDelay(): number {
    const [minMs, maxMs] = this.difficulty.directionChangeIntervalMs;
    return minMs + Math.random() * (maxMs - minMs);
  }

  public getRadius(): number {
    return 72 * this.scaleFactor;
  }

  public setReducedMotion(reduced: boolean): void {
    this.reducedMotion = reduced;
  }

  public updateScale(newScale: number): void {
    this.scaleFactor = newScale;
    this.fishSprite.setScale(newScale);
    const badgeRadius = Math.round(31 * newScale);
    this.badgeBg.setRadius(badgeRadius);
    const fontSize = Math.max(18, Math.round((this.value >= 100 ? 28 : 34) * newScale));
    this.numberText.setFontSize(fontSize);

    const hitW = 220 * newScale * 1.3;
    const hitH = 148 * newScale * 1.4;
    this.container.setSize(hitW, hitH);
    if (this.container.input?.hitArea instanceof Phaser.Geom.Rectangle) {
      this.container.input.hitArea.setTo(0, 0, hitW, hitH);
    }
    this.updateFacing();
  }

  private updateFacing(): void {
    const facingLeft = this.vx < 0;
    this.fishSprite.setFlipX(facingLeft);
    // Keep number centered on the wide part of the fish body, away from the eye
    const offsetX = (facingLeft ? 10 : -10) * this.scaleFactor;
    this.badgeBg.setPosition(offsetX, 1);
    this.numberText.setPosition(offsetX, 1);
  }

  public update(dtSec: number, now: number, bounds: ArenaBounds, siblings: FishEntity[]): void {
    if (this.destroyed || this.caught) return;

    // Periodic direction changes based on difficulty
    if (now >= this.nextTurnAt) {
      this.nextTurnAt = now + this.randomTurnDelay();
      if (Math.random() < 0.55) {
        this.vx = -this.vx;
      }
      const maxVy = this.baseSpeed * (this.difficulty.movementVariety === 'agile' ? 0.75 : 0.45);
      this.vy = (Math.random() * 2 - 1) * maxVy;
    }

    // Soft separation force to prevent excessive overlapping
    const minDist = this.getRadius() * 1.95;
    let sepX = 0;
    let sepY = 0;
    for (const other of siblings) {
      if (other === this || other.destroyed || other.caught) continue;
      const dx = this.container.x - other.container.x;
      const dy = this.container.y - other.container.y;
      const distSq = dx * dx + dy * dy;
      if (distSq > 0.01 && distSq < minDist * minDist) {
        const dist = Math.sqrt(distSq);
        const push = ((minDist - dist) / minDist) * 140;
        sepX += (dx / dist) * push;
        sepY += (dy / dist) * push;
      }
    }

    this.wavePhase += dtSec * this.waveFreq;
    const waveVy = Math.sin(this.wavePhase) * this.waveAmp * (this.reducedMotion ? 0.25 : 1);

    let nextX = this.container.x + (this.vx + sepX) * dtSec;
    let nextY = this.container.y + (this.vy + waveVy + sepY) * dtSec;

    const padX = Math.max(44, 88 * this.scaleFactor);
    const padY = Math.max(36, 58 * this.scaleFactor);
    const minX = bounds.left + padX;
    const maxX = Math.max(minX + 10, bounds.right - padX);
    const minY = bounds.top + padY;
    const maxY = Math.max(minY + 10, bounds.bottom - padY);

    if (nextX <= minX) {
      nextX = minX;
      this.vx = Math.abs(this.vx);
    } else if (nextX >= maxX) {
      nextX = maxX;
      this.vx = -Math.abs(this.vx);
    }

    if (nextY <= minY) {
      nextY = minY;
      this.vy = Math.abs(this.vy);
    } else if (nextY >= maxY) {
      nextY = maxY;
      this.vy = -Math.abs(this.vy);
    }

    this.container.setPosition(nextX, nextY);
    this.updateFacing();

    // Subtle organic tail-swim tilt (only on fish sprite, not number)
    if (!this.reducedMotion) {
      const tilt = Math.sin(this.wavePhase * 1.4) * 0.05;
      this.fishSprite.setRotation(tilt);
    } else {
      this.fishSprite.setRotation(0);
    }
  }

  public playCorrectAnimation(onComplete: () => void): void {
    if (this.destroyed) return;
    this.caught = true;
    this.container.disableInteractive();

    // Visual green check ring for colorblind-friendly clarity
    this.badgeBg.setFillStyle(0x16a34a, 0.95);
    this.badgeBg.setStrokeStyle(4, 0xfef08a, 1);

    this.scene.tweens.add({
      targets: this.container,
      scale: this.reducedMotion ? 1.12 : 1.32,
      y: this.container.y - (this.reducedMotion ? 12 : 34),
      alpha: 0,
      duration: this.reducedMotion ? 220 : 380,
      ease: 'Back.easeIn',
      onComplete: () => {
        this.destroy();
        onComplete();
      },
    });
  }

  public playWrongAnimation(): void {
    if (this.destroyed || this.caught) return;
    this.wrongCooldownUntil = this.scene.time.now + 450;

    // Visual warning feedback (color + border + shake)
    this.badgeBg.setFillStyle(0xdc2626, 0.92);
    this.badgeBg.setStrokeStyle(4, 0xfca5a5, 1);

    const baseX = this.container.x;
    if (!this.reducedMotion) {
      this.scene.tweens.add({
        targets: this.container,
        x: { from: baseX - 9, to: baseX + 9 },
        duration: 55,
        yoyo: true,
        repeat: 2,
        onComplete: () => {
          if (!this.destroyed) {
            this.badgeBg.setFillStyle(0x0f172a, 0.72);
            this.badgeBg.setStrokeStyle(Math.max(2, 3 * this.scaleFactor), 0xffffff, 0.92);
          }
        },
      });
    } else {
      this.scene.time.delayedCall(260, () => {
        if (!this.destroyed) {
          this.badgeBg.setFillStyle(0x0f172a, 0.72);
          this.badgeBg.setStrokeStyle(Math.max(2, 3 * this.scaleFactor), 0xffffff, 0.92);
        }
      });
    }
  }

  public highlightAsCorrectReveal(): void {
    if (this.destroyed) return;
    this.caught = true;
    this.container.disableInteractive();
    this.badgeBg.setFillStyle(0x16a34a, 0.95);
    this.badgeBg.setStrokeStyle(5, 0xfde047, 1);

    this.scene.tweens.add({
      targets: this.container,
      scale: 1.25,
      duration: 240,
      yoyo: true,
      repeat: 1,
    });
  }

  public destroy(): void {
    if (this.destroyed) return;
    this.destroyed = true;
    this.container.destroy(true);
  }
}
