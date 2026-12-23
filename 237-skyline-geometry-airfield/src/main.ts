import Phaser from 'phaser';
import { AirfieldAudio } from './audio';
import { AirfieldScene } from './scenes/AirfieldScene';
import { GameHandle } from './types';
import { UIController } from './ui';

async function bootstrap(): Promise<void> {
  // Wait for offline @font-face fonts so Phaser canvas text renders with ChakraPetch & VarelaRound
  if (document.fonts && document.fonts.ready) {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1200)),
      ]);
    } catch {
      // Proceed with fallback fonts if browser rejects font promise
    }
  }

  const audio = new AirfieldAudio();
  void audio.init();

  const scene = new AirfieldScene();

  const ui = new UIController({
    onStart: () => scene.startGame(),
    onResume: () => scene.resume(),
    onRestart: () => scene.restartGame(),
    onNextWave: () => scene.nextWave(),
    onTogglePause: () => scene.togglePause(),
    onToggleMute: () => audio.toggleMute(),
    onToggleParallel: () => scene.toggleParallelScan(),
    onToggleSquare: () => scene.toggleRightSquare(),
    onToggleBoost: () => scene.toggleBoost(),
  });

  scene.setServices(audio, ui);

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: 'game-container',
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#2C5E5E',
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

  // WebGL context loss safeguard
  game.events.once('ready', () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
        scene.pause();
      });
    }
  });

  // Expose deterministic debug/playtest handle on window.game
  const handle: GameHandle = {
    get state() {
      return scene.getStateSnapshot();
    },
    sim(seconds: number) {
      scene.sim(seconds);
    },
    pause() {
      scene.pause();
    },
    resume() {
      scene.resume();
    },
    startGame() {
      scene.startGame();
    },
    restartGame() {
      scene.restartGame();
    },
    nextWave() {
      scene.nextWave();
    },
    flipGate(index: number) {
      scene.flipGate(index);
    },
    routeToHangar(index: number) {
      scene.routeToHangar(index);
    },
    toggleBoost() {
      scene.toggleBoost();
    },
    toggleParallelScan() {
      scene.toggleParallelScan();
    },
    toggleRightSquare() {
      scene.toggleRightSquare();
    },
  };

  window.game = handle;
}

void bootstrap();
