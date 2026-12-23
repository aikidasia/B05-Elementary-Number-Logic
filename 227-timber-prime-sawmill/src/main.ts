import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { SawmillScene } from './scenes/SawmillScene';
import type { GameStateSnapshot } from './types';

const initialState: GameStateSnapshot = {
  screen: 'title',
  score: 0,
  bestScore: 0,
  lives: 3,
  maxLives: 3,
  combo: 0,
  multiplier: 1,
  shiftNumber: 1,
  logIndex: 0,
  logsInShift: 5,
  currentRootValue: 12,
  jammed: false,
  activeGantryNodeId: null,
  activeOptions: [],
  primesCollectedInShift: 0,
  treesCompleted: 0,
  conveyorSpeed: 1,
  player: { x: 0, y: 0, state: 'idle' },
};

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: window.innerWidth || 1280,
  height: window.innerHeight || 720,
  backgroundColor: '#1b120b',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    roundPixels: false,
  },
  scene: [BootScene, TitleScene, SawmillScene],
};

const game = new Phaser.Game(config);

// Handle WebGL context loss gracefully
game.events.once('ready', () => {
  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }
});

window.game = {
  state: initialState,
  sim(seconds: number) {
    const steps = Math.max(1, Math.round(seconds * 60));
    const stepMs = (seconds * 1000) / steps;
    for (let i = 0; i < steps; i++) {
      game.step(performance.now() + i * stepMs, stepMs);
    }
  },
  pause() {
    game.loop.sleep();
  },
  resume() {
    game.loop.wake();
  },
};
