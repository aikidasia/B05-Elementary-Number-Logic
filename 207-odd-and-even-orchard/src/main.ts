import Phaser from 'phaser';
import { orchardAudio } from './audio';
import { OrchardScene } from './scenes/OrchardScene';
import { OrchardUI } from './ui/OrchardUI';

async function boot(): Promise<void> {
  try {
    await document.fonts.ready;
  } catch {
    // Ignore font readiness errors on older browsers
  }

  orchardAudio.init().catch(() => {});

  const ui = new OrchardUI();
  void ui;

  const scene = new OrchardScene();

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#2e4a1f',
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [scene],
  });

  // Handle WebGL context loss gracefully
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        scene.setPaused(true);
      });
      canvas.addEventListener('webglcontextrestored', () => {
        scene.setPaused(false);
      });
    }
  });

  window.game = {
    state: scene.getSnapshot(),
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
      if (window.game) {
        window.game.state = scene.getSnapshot();
      }
    },
    pause() {
      scene.setPaused(true);
    },
    resume() {
      scene.setPaused(false);
    },
    startGame() {
      scene.startNewGame();
    },
    sortActive(choice) {
      scene.sortActiveBasket(choice);
    },
    restart() {
      scene.startNewGame();
    },
  };
}

boot();
