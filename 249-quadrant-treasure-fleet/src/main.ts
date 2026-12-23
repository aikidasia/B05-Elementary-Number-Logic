import Phaser from 'phaser';
import { nauticalAudio } from './audio';
import { ChartScene } from './scenes/ChartScene';
import { GameUI } from './ui';

async function bootstrap(): Promise<void> {
  // Wait for local @font-face fonts so canvas labels render with crisp typography
  if (document.fonts && document.fonts.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1200)),
      ]);
    } catch {
      // Ignore font-ready errors
    }
  }

  void nauticalAudio.preload();

  const chartScene = new ChartScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#16242b',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [chartScene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Wire diegetic HUD overlay
  new GameUI(chartScene);

  // Expose deterministic window.game handle for playtesting and inspection
  window.game = {
    get state() {
      return chartScene.getStateSnapshot();
    },
    sim(seconds: number) {
      chartScene.sim(seconds);
    },
    pause() {
      game.scene.pause('ChartScene');
    },
    resume() {
      game.scene.resume('ChartScene');
    },
    startGame() {
      chartScene.startNewGame();
    },
    dropAt(x: number, y: number) {
      chartScene.dropBuoyAt(x, y);
    },
  };
}

void bootstrap();
