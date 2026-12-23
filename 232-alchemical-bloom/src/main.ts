import Phaser from 'phaser';
import { GreenhouseAudio } from './audio';
import { GreenhouseScene } from './scenes/GreenhouseScene';
import { UIController } from './ui';
import { GameHandle } from './types';

async function waitForFonts(): Promise<void> {
  if (!('fonts' in document)) return;
  await Promise.race([
    document.fonts.ready,
    new Promise((resolve) => setTimeout(resolve, 1200)),
  ]);
}

async function boot(): Promise<void> {
  await waitForFonts();

  const audio = new GreenhouseAudio();
  void audio.preload();

  const scene = new GreenhouseScene(audio);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#141c15',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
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
      });
    }
  });

  new UIController(scene, audio);

  const handle: GameHandle = {
    get state() {
      return scene.getStateSnapshot();
    },
    sim(seconds: number) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds / steps;
      for (let i = 0; i < steps; i++) {
        scene.stepSimulation(dt);
      }
    },
    pause() {
      game.scene.pause('GreenhouseScene');
    },
    resume() {
      game.scene.resume('GreenhouseScene');
    },
    startGame() {
      scene.startGame();
    },
    checkOrder() {
      scene.checkOrder();
    },
    toggleBenchmark() {
      scene.toggleBenchmark();
    },
    toggleGrid() {
      scene.toggleGrid();
    },
    stepGridDenominator(delta: number) {
      scene.stepGridDenominator(delta);
    },
    swapSlots(a: number, b: number) {
      scene.swapSlots(a, b);
    },
    sortFlasksForDebug() {
      scene.sortFlasksForDebug();
    },
  };

  window.game = handle;
}

void boot();
