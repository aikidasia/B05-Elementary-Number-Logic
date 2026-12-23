import Phaser from 'phaser';
import { BootScene } from './scenes/BootScene';
import { StationScene } from './scenes/StationScene';

const config: Phaser.Types.Core.GameConfig = {
  type: Phaser.AUTO,
  parent: 'game-container',
  width: window.innerWidth || 1280,
  height: window.innerHeight || 720,
  backgroundColor: '#f3d7a3',
  scale: {
    mode: Phaser.Scale.RESIZE,
    autoCenter: Phaser.Scale.NO_CENTER,
    width: '100%',
    height: '100%',
  },
  render: {
    antialias: true,
    mipmapFilter: 'LINEAR_MIPMAP_LINEAR',
    roundPixels: false,
  },
  input: {
    activePointers: 3,
  },
  scene: [BootScene, StationScene],
};

const game = new Phaser.Game(config);

game.events.once('ready', () => {
  const canvas = game.canvas;
  if (canvas) {
    canvas.addEventListener('webglcontextlost', (e) => {
      e.preventDefault();
    });
  }
});
