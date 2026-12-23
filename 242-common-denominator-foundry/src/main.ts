import Phaser from 'phaser';
import { ForgeAudio } from './audio/forgeAudio';
import { ForgeScene } from './scenes/ForgeScene';
import type { GameHandle, GameStateSnapshot } from './types';

async function boot(): Promise<void> {
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const audio = new ForgeAudio();
  void audio.init();

  const forgeScene = new ForgeScene();
  forgeScene.setAudio(audio);

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#11141b',
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
      width: '100%',
      height: '100%',
    },
    scene: [forgeScene],
  };

  const game = new Phaser.Game(config);

  const attachContextLossHandler = (): void => {
    const canvas = game.canvas;
    if (!canvas) return;
    canvas.addEventListener('webglcontextlost', (ev) => {
      ev.preventDefault();
    });
  };
  game.events.once('ready', attachContextLossHandler);

  const fallbackState: GameStateSnapshot = {
    screen: 'title',
    score: 0,
    lives: 3,
    level: 1,
    totalLevels: 10,
    endless: false,
    streak: 0,
    bestStreak: 0,
    lcdHits: 0,
    ordersForged: 0,
    operation: '+',
    barA: { baseNum: 1, baseDen: 2, multiplier: 1, num: 1, den: 2 },
    barB: { baseNum: 1, baseDen: 4, multiplier: 1, num: 1, den: 4 },
    denominatorsMatch: false,
    forged: false,
    muted: false,
    lastFeedback: '',
    player: { x: 0, y: 0 },
  };

  const handle: GameHandle = {
    get state(): GameStateSnapshot {
      try {
        return forgeScene.getStateSnapshot();
      } catch {
        return fallbackState;
      }
    },
    sim(seconds: number): void {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        forgeScene.stepSimulation(dt);
      }
    },
    pause(): void {
      game.scene.pause('ForgeScene');
    },
    resume(): void {
      game.scene.resume('ForgeScene');
    },
    start(): void {
      forgeScene.startGame();
    },
    sliceA(delta: number): void {
      forgeScene.sliceA(delta);
    },
    sliceB(delta: number): void {
      forgeScene.sliceB(delta);
    },
    forge(): void {
      forgeScene.forge();
    },
    nextOrder(): void {
      forgeScene.nextOrder();
    },
  };

  window.game = handle;
}

void boot();
