import Phaser from 'phaser';
import { VaultScene } from './scenes/VaultScene';

async function boot(): Promise<void> {
  // Wait for local OFL fonts to load before rendering canvas text
  if (document.fonts && document.fonts.ready) {
    try {
      await document.fonts.ready;
    } catch {
      // Proceed even if font readiness rejects
    }
  }

  const root = document.getElementById('game-root');
  if (!root) return;

  const game = new Phaser.Game({
    type: Phaser.AUTO,
    parent: root,
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: '#14191f',
    antialias: true,
    roundPixels: false,
    render: {
      mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    },
    scale: {
      mode: Phaser.Scale.RESIZE,
      autoCenter: Phaser.Scale.NO_CENTER,
    },
    scene: [VaultScene],
  });

  // Guard against WebGL context loss
  game.canvas?.addEventListener('webglcontextlost', (event) => {
    event.preventDefault();
  });
}

void boot();
