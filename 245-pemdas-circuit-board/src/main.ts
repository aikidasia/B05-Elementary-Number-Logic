import Phaser from 'phaser';
import { SynthAudio } from './audio/SynthAudio';
import { TitleScene } from './scenes/TitleScene';
import { GameScene } from './scenes/GameScene';
import { GameHandle } from './types';

async function bootstrap(): Promise<void> {
  // Wait for offline OFL @font-face typography before drawing Phaser canvas text
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Fallback to system monospace if font API rejects
    }
  }

  const synth = new SynthAudio();

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#090d12',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [TitleScene, GameScene],
  };

  const game = new Phaser.Game(config);
  game.registry.set('synth', synth);

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Expose deterministic window.game handle for playtesting & debugging
  const handle: GameHandle = {
    state: {
      screen: 'title',
      score: 0,
      lives: 3,
      level: 1,
      totalLevels: 10,
      mode: 'sequence',
      faults: 0,
      cleanStreak: 0,
      oscillatorsActive: 1,
      targetVoltage: null,
      currentVoltage: null,
      isEndless: false,
      player: { x: 0, y: 0 },
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      const gs = game.scene.getScene('GameScene') as GameScene | null;
      if (gs && gs.scene.isActive()) {
        for (let i = 0; i < steps; i++) {
          gs.stepSimulation(dt);
        }
      }
    },
    pause() {
      game.scene.getScenes(true).forEach((s) => s.scene.pause());
    },
    resume() {
      game.scene.getScenes(false).forEach((s) => {
        if (s.scene.isPaused()) s.scene.resume();
      });
    },
  };

  window.game = handle;
}

bootstrap();
