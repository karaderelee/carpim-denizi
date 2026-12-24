import Phaser from 'phaser';
import { getChapterById } from '../engine/chapters';
import { getDifficultyById, ROUND_DURATION_SECONDS } from '../engine/difficulty';
import { gameEventBus } from '../engine/eventBus';
import { soundManager } from '../engine/soundManager';
import type { GameLaunchConfig, GameSettings, RoundResult } from '../engine/types';
import { generateAllAssets } from './AssetGenerator';
import type { ArenaBounds } from './FishEntity';
import { PlayerArena } from './PlayerArena';

interface RisingBubble {
  sprite: Phaser.GameObjects.Image;
  speedY: number;
  swayPhase: number;
  swayAmp: number;
  baseX: number;
}

interface BgCreature {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  bobPhase: number;
  baseY: number;
}

export class FishingScene extends Phaser.Scene {
  private launchConfig!: GameLaunchConfig;
  private arenas: PlayerArena[] = [];
  private roundDuration: number = ROUND_DURATION_SECONDS;
  private roundTimeLeft: number = ROUND_DURATION_SECONDS;
  private isPaused = false;
  private isRoundFinished = false;
  private hudEmitAccum = 0;

  private bgLayer!: Phaser.GameObjects.Container;
  private dividerGraphics!: Phaser.GameObjects.Graphics;
  private bubbles: RisingBubble[] = [];
  private bgCreatures: BgCreature[] = [];
  private seaweeds: Array<{ sprite: Phaser.GameObjects.Image; phase: number }> = [];
  private unsubPause?: () => void;
  private unsubSettings?: () => void;

  constructor() {
    super({ key: 'FishingScene' });
  }

  public init(data: GameLaunchConfig): void {
    this.launchConfig = data;
    this.roundDuration = data.settings.roundDurationSec ?? ROUND_DURATION_SECONDS;
    this.roundTimeLeft = this.roundDuration;
    this.isPaused = false;
    this.isRoundFinished = false;
    this.hudEmitAccum = 0;
    this.arenas = [];
    this.bubbles = [];
    this.bgCreatures = [];
    this.seaweeds = [];
  }

  public create(): void {
    // Enable multi-touch for 2-player tablets & interactive whiteboards
    this.input.addPointer(3);

    generateAllAssets(this);

    this.bgLayer = this.add.container(0, 0).setDepth(0);
    this.dividerGraphics = this.add.graphics().setDepth(15);

    this.buildUnderwaterWorld();
    this.createArenas();

    this.scale.on('resize', this.handleResize, this);

    this.unsubPause = gameEventBus.on('game:pause', (paused) => {
      this.isPaused = paused;
      this.emitHud();
    });

    this.unsubSettings = gameEventBus.on('settings:changed', (settings: GameSettings) => {
      this.launchConfig.settings = settings;
      for (const arena of this.arenas) {
        arena.setReducedMotion(settings.reducedMotion);
      }
    });

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      this.cleanup();
    });

    this.emitHud();
  }

  private getHudReserveTop(width: number, height: number): number {
    if (this.launchConfig.mode === 'two') {
      return height > width ? 88 : 112;
    }
    return width < 640 ? 128 : 112;
  }

  private computeArenaBounds(width: number, height: number): ArenaBounds[] {
    const topPad = this.getHudReserveTop(width, height);
    const bottomPad = Math.max(38, Math.round(height * 0.08));

    if (this.launchConfig.mode === 'single') {
      return [
        {
          left: 8,
          right: width - 8,
          top: topPad,
          bottom: height - bottomPad,
        },
      ];
    }

    // Two-player mode: side-by-side in landscape / tablet / desktop / whiteboard,
    // stacked top-bottom only if screen is very narrow portrait
    const isPortraitCompact = height > width && width < 640;
    if (isPortraitCompact) {
      const midY = Math.round((topPad + (height - bottomPad)) / 2);
      return [
        {
          left: 6,
          right: width - 6,
          top: topPad,
          bottom: midY - 26,
        },
        {
          left: 6,
          right: width - 6,
          top: midY + 46,
          bottom: height - 24,
        },
      ];
    }

    const midX = Math.round(width / 2);
    return [
      {
        left: 8,
        right: midX - 8,
        top: topPad,
        bottom: height - bottomPad,
      },
      {
        left: midX + 8,
        right: width - 8,
        top: topPad,
        bottom: height - bottomPad,
      },
    ];
  }

  private createArenas(): void {
    const { width, height } = this.scale;
    const difficulty = getDifficultyById(this.launchConfig.difficultyId);
    const boundsList = this.computeArenaBounds(width, height);
    const reduced = this.launchConfig.settings.reducedMotion;
    const p1Custom = this.launchConfig.settings.player1Name?.trim();
    const p2Custom = this.launchConfig.settings.player2Name?.trim();

    if (this.launchConfig.mode === 'single') {
      this.arenas = [
        new PlayerArena(
          this,
          1,
          p1Custom || 'Oyuncu',
          this.launchConfig.chapterId,
          difficulty,
          boundsList[0],
          reduced,
          this.launchConfig.weakOperations
        ),
      ];
    } else {
      // Identical seed so both players start on the exact same multiplication operation simultaneously,
      // while progressing completely independently afterwards!
      const sharedSeed = Math.floor(Math.random() * 1_000_000_000);
      this.arenas = [
        new PlayerArena(
          this,
          1,
          p1Custom || 'Mavi Kaptan',
          this.launchConfig.chapterId,
          difficulty,
          boundsList[0],
          reduced,
          this.launchConfig.weakOperations,
          sharedSeed
        ),
        new PlayerArena(
          this,
          2,
          p2Custom || 'Mercan Kaptan',
          this.launchConfig.chapterId,
          difficulty,
          boundsList[1],
          reduced,
          this.launchConfig.weakOperations,
          sharedSeed
        ),
      ];
    }

    this.drawTwoPlayerDivider(width, height);
  }

  private buildUnderwaterWorld(): void {
    const { width, height } = this.scale;
    this.bgLayer.removeAll(true);
    this.bubbles = [];
    this.bgCreatures = [];
    this.seaweeds = [];

    const chapter = getChapterById(this.launchConfig.chapterId);

    // 1. Multi-stop layered ocean gradient via dynamic canvas texture
    const bgKey = `ocean-bg-${this.launchConfig.chapterId}-${Math.round(width)}x${Math.round(height)}`;
    if (this.textures.exists(bgKey)) {
      this.textures.remove(bgKey);
    }
    const bgTex = this.textures.createCanvas(bgKey, Math.max(16, Math.round(width)), Math.max(16, Math.round(height)));
    if (bgTex) {
      const ctx = bgTex.getContext();
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, chapter.waterTop);
      grad.addColorStop(0.52, chapter.waterMid);
      grad.addColorStop(1, chapter.waterBottom);
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);

      // Soft sunlight rays from top
      ctx.save();
      for (let i = 0; i < 6; i++) {
        const rx = width * (0.12 + i * 0.16);
        const rayGrad = ctx.createLinearGradient(rx, 0, rx + 70, height * 0.72);
        rayGrad.addColorStop(0, 'rgba(255, 255, 255, 0.16)');
        rayGrad.addColorStop(1, 'rgba(255, 255, 255, 0)');
        ctx.fillStyle = rayGrad;
        ctx.beginPath();
        ctx.moveTo(rx - 30, 0);
        ctx.lineTo(rx + 45, 0);
        ctx.lineTo(rx + 150, height * 0.78);
        ctx.lineTo(rx - 10, height * 0.78);
        ctx.closePath();
        ctx.fill();
      }
      ctx.restore();

      // Distant reef silhouettes for depth
      ctx.fillStyle = 'rgba(7, 32, 62, 0.25)';
      ctx.beginPath();
      ctx.moveTo(0, height);
      ctx.quadraticCurveTo(width * 0.2, height - 110, width * 0.42, height - 65);
      ctx.quadraticCurveTo(width * 0.7, height - 130, width, height - 70);
      ctx.lineTo(width, height);
      ctx.closePath();
      ctx.fill();

      // Warm sandy ocean floor
      const sandGrad = ctx.createLinearGradient(0, height - 75, 0, height);
      sandGrad.addColorStop(0, '#fcd34d');
      sandGrad.addColorStop(0.45, '#f59e0b');
      sandGrad.addColorStop(1, '#b45309');
      ctx.fillStyle = sandGrad;
      ctx.beginPath();
      ctx.moveTo(0, height - 34);
      ctx.quadraticCurveTo(width * 0.25, height - 58, width * 0.52, height - 36);
      ctx.quadraticCurveTo(width * 0.78, height - 18, width, height - 44);
      ctx.lineTo(width, height);
      ctx.lineTo(0, height);
      ctx.closePath();
      ctx.fill();

      bgTex.refresh();
      const bgImg = this.add.image(width / 2, height / 2, bgKey);
      this.bgLayer.add(bgImg);
    }

    // 2. Slow distant marine silhouettes (turtles & jellyfish)
    const creatureCount = width < 640 ? 2 : 4;
    for (let i = 0; i < creatureCount; i++) {
      const isTurtle = i % 2 === 0;
      const cx = Math.random() * width;
      const cy = height * (0.24 + Math.random() * 0.42);
      const sprite = this.add.image(cx, cy, isTurtle ? 'bg-turtle' : 'bg-jellyfish');
      sprite.setScale(0.65 + Math.random() * 0.45);
      sprite.setAlpha(0.75);
      const vx = (isTurtle ? 14 : 8) * (Math.random() < 0.5 ? 1 : -1);
      if (isTurtle && vx < 0) sprite.setFlipX(true);
      this.bgLayer.add(sprite);
      this.bgCreatures.push({
        sprite,
        vx,
        bobPhase: Math.random() * Math.PI * 2,
        baseY: cy,
      });
    }

    // 3. Seabed decorations (seaweed, corals, starfish, seashells)
    const decorCount = Math.max(4, Math.min(10, Math.floor(width / 160)));
    const coralKeys = ['coral-pink', 'coral-orange', 'coral-purple'];

    for (let i = 0; i < decorCount; i++) {
      const dx = (width / (decorCount + 1)) * (i + 1) + (Math.random() - 0.5) * 45;
      const seaweed = this.add.image(dx, height - 16, 'seaweed').setOrigin(0.5, 1);
      seaweed.setScale(0.55 + Math.random() * 0.4);
      seaweed.setAlpha(0.85);
      this.bgLayer.add(seaweed);
      this.seaweeds.push({ sprite: seaweed, phase: Math.random() * Math.PI * 2 });

      if (i % 2 === 0) {
        const coral = this.add
          .image(dx + 28, height - 12, coralKeys[i % coralKeys.length])
          .setOrigin(0.5, 1);
        coral.setScale(0.52 + Math.random() * 0.25);
        this.bgLayer.add(coral);
      } else {
        const itemKey = i % 4 === 1 ? 'starfish' : 'seashell';
        const item = this.add.image(dx - 24, height - 22, itemKey);
        item.setScale(0.55 + Math.random() * 0.2);
        item.setAngle((Math.random() - 0.5) * 24);
        this.bgLayer.add(item);
      }
    }

    // 4. Rising bubbles
    const bubbleCount = width < 640 ? 10 : 18;
    for (let i = 0; i < bubbleCount; i++) {
      const bx = Math.random() * width;
      const by = Math.random() * height;
      const sprite = this.add.image(bx, by, 'bubble');
      const scale = 0.22 + Math.random() * 0.45;
      sprite.setScale(scale);
      sprite.setAlpha(0.3 + Math.random() * 0.35);
      this.bgLayer.add(sprite);
      this.bubbles.push({
        sprite,
        speedY: 18 + Math.random() * 34,
        swayPhase: Math.random() * Math.PI * 2,
        swayAmp: 8 + Math.random() * 14,
        baseX: bx,
      });
    }
  }

  private drawTwoPlayerDivider(width: number, height: number): void {
    this.dividerGraphics.clear();
    if (this.launchConfig.mode !== 'two') return;

    const isPortraitCompact = height > width && width < 640;
    const topPad = this.getHudReserveTop(width, height);

    if (isPortraitCompact) {
      const midY = Math.round((topPad + (height - 40)) / 2);
      // Soft tinted halves for clear player identity
      this.dividerGraphics.fillStyle(0x0284c7, 0.1);
      this.dividerGraphics.fillRect(0, topPad, width, midY - topPad);
      this.dividerGraphics.fillStyle(0xf97316, 0.1);
      this.dividerGraphics.fillRect(0, midY, width, height - midY);

      this.dividerGraphics.lineStyle(4, 0xffffff, 0.75);
      this.dividerGraphics.lineBetween(0, midY, width, midY);
    } else {
      const midX = Math.round(width / 2);
      this.dividerGraphics.fillStyle(0x0284c7, 0.08);
      this.dividerGraphics.fillRect(0, 0, midX, height);
      this.dividerGraphics.fillStyle(0xf97316, 0.08);
      this.dividerGraphics.fillRect(midX, 0, width - midX, height);

      this.dividerGraphics.lineStyle(4, 0xffffff, 0.75);
      this.dividerGraphics.lineBetween(midX, topPad - 12, midX, height);
    }
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    const { width, height } = gameSize;
    if (width < 50 || height < 50) return;

    this.buildUnderwaterWorld();
    this.drawTwoPlayerDivider(width, height);

    const boundsList = this.computeArenaBounds(width, height);
    this.arenas.forEach((arena, idx) => {
      if (boundsList[idx]) {
        arena.resize(boundsList[idx]);
      }
    });
  }

  public update(time: number, delta: number): void {
    if (this.isPaused || this.isRoundFinished) return;

    const dtSec = Math.min(delta / 1000, 0.05);
    const reduced = this.launchConfig.settings.reducedMotion;
    const { width, height } = this.scale;

    // Animate background bubbles
    const bubbleMult = reduced ? 0.3 : 1;
    for (const b of this.bubbles) {
      b.sprite.y -= b.speedY * dtSec * bubbleMult;
      b.swayPhase += dtSec * 1.6 * bubbleMult;
      b.sprite.x = b.baseX + Math.sin(b.swayPhase) * b.swayAmp;
      if (b.sprite.y < -30) {
        b.sprite.y = height + 20;
        b.baseX = Math.random() * width;
      }
    }

    // Animate distant marine creatures
    for (const c of this.bgCreatures) {
      c.sprite.x += c.vx * dtSec * bubbleMult;
      c.bobPhase += dtSec * 0.9 * bubbleMult;
      c.sprite.y = c.baseY + Math.sin(c.bobPhase) * 12;
      if (c.vx > 0 && c.sprite.x > width + 100) c.sprite.x = -100;
      if (c.vx < 0 && c.sprite.x < -100) c.sprite.x = width + 100;
    }

    // Gentle seaweed sway
    if (!reduced) {
      for (const s of this.seaweeds) {
        s.phase += dtSec * 1.4;
        s.sprite.setRotation(Math.sin(s.phase) * 0.07);
      }
    }

    // Update each player's arena independently
    for (const arena of this.arenas) {
      arena.update(dtSec, time);
    }

    // Global 90-second match countdown
    this.roundTimeLeft = Math.max(0, this.roundTimeLeft - dtSec);

    this.hudEmitAccum += dtSec;
    if (this.hudEmitAccum >= 0.08) {
      this.hudEmitAccum = 0;
      this.emitHud();
    }

    if (this.roundTimeLeft <= 0) {
      this.finishRound();
    }
  }

  private emitHud(): void {
    gameEventBus.emit('hud:update', {
      roundTimeLeft: this.roundTimeLeft,
      roundDuration: this.roundDuration,
      isPaused: this.isPaused,
      players: this.arenas.map((a) => a.getHudState()),
    });
  }

  private finishRound(): void {
    if (this.isRoundFinished) return;
    this.isRoundFinished = true;
    this.emitHud();

    const players = this.arenas.map((a) => a.buildRoundSummary());
    let winner: 1 | 2 | 'draw' | null = null;

    if (this.launchConfig.mode === 'two' && players.length === 2) {
      if (players[0].score > players[1].score) winner = 1;
      else if (players[1].score > players[0].score) winner = 2;
      else winner = 'draw';
      soundManager.playWinnerCelebration();
    } else {
      soundManager.playRoundComplete();
    }

    const result: RoundResult = {
      mode: this.launchConfig.mode,
      chapterId: this.launchConfig.chapterId,
      difficultyId: this.launchConfig.difficultyId,
      durationSec: this.roundDuration,
      players,
      winner,
      newlyUnlockedAchievements: [],
      isNewHighScore: false,
    };

    gameEventBus.emit('round:complete', result);
  }

  private cleanup(): void {
    this.scale.off('resize', this.handleResize, this);
    this.unsubPause?.();
    this.unsubSettings?.();
    for (const arena of this.arenas) {
      arena.destroy();
    }
    this.arenas = [];
  }
}
