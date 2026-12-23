import Phaser from 'phaser';
import { DerbyScene } from './scenes/DerbyScene';

async function bootGame(): Promise<void> {
  // Wait for local OFL fonts to load before rendering canvas text
  try {
    if (document.fonts && document.fonts.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise<void>((resolve) => setTimeout(resolve, 600)),
      ]);
    }
  } catch {
    // proceed with fallback font
  }

  const derbyScene = new DerbyScene();

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#2e3b46',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [derbyScene],
  };

  const phaserGame = new Phaser.Game(config);

  // Handle WebGL context loss gracefully
  phaserGame.events.once('ready', () => {
    const canvas = phaserGame.canvas;
    if (canvas) {
      canvas.addEventListener('webglcontextlost', (e) => {
        e.preventDefault();
      });
    }
  });

  // Expose typed window.game handle for deterministic testing & inspection
  window.game = {
    get state() {
      return derbyScene.getHandleState();
    },
    sim(seconds: number) {
      derbyScene.stepSim(seconds);
    },
    pause() {
      phaserGame.scene.pause('DerbyScene');
    },
    resume() {
      phaserGame.scene.resume('DerbyScene');
    },
    startGame() {
      derbyScene.startGame();
    },
    loadLevel(levelIndex: number) {
      derbyScene.loadLevel(levelIndex);
    },
    checkPhotoFinish() {
      derbyScene.checkPhotoFinish();
    },
    autoSolveForTest() {
      derbyScene.autoSolveForTest();
    },
  };
}

bootGame();
