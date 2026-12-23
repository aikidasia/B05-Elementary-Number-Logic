import Phaser from 'phaser';
import { KitchenScene } from './scenes/KitchenScene';

async function boot(): Promise<void> {
  // Wait briefly for offline OFL fonts so Canvas/WebGL text renders cleanly
  try {
    await Promise.race([
      document.fonts.ready,
      new Promise<void>((resolve) => setTimeout(resolve, 600)),
    ]);
  } catch {
    // Proceed with fallback fonts if FontFaceSet is unavailable
  }

  const config: Phaser.Types.Core.GameConfig = {
    type: Phaser.AUTO,
    parent: 'game-container',
    backgroundColor: '#1b1008',
    scale: {
      mode: Phaser.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
    },
    render: {
      antialias: true,
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scene: [KitchenScene],
  };

  const game = new Phaser.Game(config);

  // Gracefully handle WebGL context loss
  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (event) => {
      event.preventDefault();
      window.game?.pause();
    });
    canvas.addEventListener('webglcontextrestored', () => {
      window.game?.resume();
    });
  }
}

boot();
