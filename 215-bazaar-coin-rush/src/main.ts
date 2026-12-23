import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { TitleScene } from './scenes/TitleScene';
import { MarketScene } from './scenes/MarketScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: window.innerWidth,
  height: window.innerHeight,
  backgroundColor: '#3b2213',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    roundPixels: false,
  },
  scene: [BootScene, TitleScene, MarketScene],
};

const game = new Phaser.Game(config);

// Handle WebGL context loss cleanly
game.canvas?.addEventListener('webglcontextlost', (ev) => {
  ev.preventDefault();
});
