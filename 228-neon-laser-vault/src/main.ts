import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { VaultScene } from './scenes/VaultScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  backgroundColor: '#080d18',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
    width: window.innerWidth,
    height: window.innerHeight,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    powerPreference: 'high-performance',
  },
  scene: [BootScene, VaultScene],
};

const game = new Phaser.Game(config);

// Handle WebGL context loss gracefully
window.addEventListener('webglcontextlost', (ev) => {
  ev.preventDefault();
});

window.addEventListener('webglcontextrestored', () => {
  if (game.isBooted) {
    game.scale.refresh();
  }
});
