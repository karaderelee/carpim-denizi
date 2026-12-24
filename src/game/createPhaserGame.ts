import Phaser from 'phaser';
import type { GameLaunchConfig } from '../engine/types';
import { FishingScene } from './FishingScene';

export function createPhaserGame(
  parent: HTMLElement,
  launchConfig: GameLaunchConfig
): Phaser.Game {
  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent,
    width: parent.clientWidth || window.innerWidth,
    height: parent.clientHeight || window.innerHeight,
    backgroundColor: '#0284c7',
    antialias: true,
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.CENTER_BOTH,
    },
    input: {
      activePointers: 4,
    },
    scene: [FishingScene],
  };

  const game = new Phaser.Game(config);
  game.scene.start('FishingScene', launchConfig);
  return game;
}
