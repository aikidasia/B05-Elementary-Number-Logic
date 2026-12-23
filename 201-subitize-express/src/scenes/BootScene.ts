import Phaser from 'phaser';
import { generateAllPatternTextures, generateParticleTextures } from '../subitizePatterns';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const { width, height } = this.scale;
    const cx = width / 2;
    const cy = height / 2;

    this.cameras.main.setBackgroundColor('#f3d7a3');

    const title = this.add
      .text(cx, cy - 28, 'SUBITIZE EXPRESS', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '36px',
        color: '#5a3114',
      })
      .setOrigin(0.5);

    const barBg = this.add.rectangle(cx, cy + 20, 260, 18, 0xd8b37a).setStrokeStyle(3, 0x5a3114);
    const barFill = this.add.rectangle(cx - 126, cy + 20, 4, 12, 0xd9483b).setOrigin(0, 0.5);

    this.load.on('progress', (p: number) => {
      barFill.width = Math.max(4, 252 * p);
    });

    this.load.once('complete', () => {
      title.destroy();
      barBg.destroy();
      barFill.destroy();
    });

    // Visual assets
    this.load.image('station_bg', 'assets/backgrounds/station_bg.png');
    this.load.spritesheet('stationmaster', 'assets/sprites/stationmaster_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.image('locomotive', 'assets/sprites/locomotive.png');
    this.load.image('train_car', 'assets/sprites/train_car.png');
    this.load.image('crate_wood', 'assets/sprites/crate_wood.png');
    this.load.image('crate_rainbow', 'assets/sprites/crate_rainbow.png');

    // Audio assets
    this.load.audio('bgm_station', 'assets/audio/station_bgm.mp3');
    this.load.audio('sfx_clack', 'assets/audio/clack.wav');
    this.load.audio('sfx_whistle', 'assets/audio/whistle.wav');
    this.load.audio('sfx_chime', 'assets/audio/chime.wav');
    this.load.audio('sfx_rainbow', 'assets/audio/rainbow.wav');
    this.load.audio('sfx_derail', 'assets/audio/derail.wav');
    this.load.audio('sfx_chug', 'assets/audio/chug.wav');
    this.load.audio('sfx_ui_tap', 'assets/audio/ui_tap.wav');
    this.load.audio('sfx_level_up', 'assets/audio/level_up.wav');
  }

  create(): void {
    generateAllPatternTextures(this);
    generateParticleTextures(this);

    const startStation = () => {
      this.scene.start('StationScene');
    };

    if (typeof document !== 'undefined' && document.fonts?.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise<void>((resolve) => setTimeout(resolve, 600)),
      ]).then(startStation);
    } else {
      startStation();
    }
  }
}
