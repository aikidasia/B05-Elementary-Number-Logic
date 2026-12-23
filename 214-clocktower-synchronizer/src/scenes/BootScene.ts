import Phaser from 'phaser';
import { loadSaveData } from '../platform';
import { soundManager } from '../audio/SoundManager';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;
    const barW = Math.min(320, width * 0.6);
    const bg = this.add.graphics();
    bg.fillStyle(0x1c1512, 1).fillRect(0, 0, width, height);

    const frame = this.add.graphics();
    frame.lineStyle(2, 0xd4a44c, 1).strokeRoundedRect(width / 2 - barW / 2, height / 2 - 12, barW, 24, 6);

    const fill = this.add.graphics();
    const label = this.add
      .text(width / 2, height / 2 - 34, 'Winding Station Clocks...', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#f5e4c3',
      })
      .setOrigin(0.5);

    this.load.on('progress', (value: number) => {
      fill.clear();
      fill.fillStyle(0xd4a44c, 1);
      fill.fillRoundedRect(width / 2 - barW / 2 + 4, height / 2 - 8, (barW - 8) * value, 16, 4);
    });

    this.load.on('complete', () => {
      label.destroy();
      fill.destroy();
      frame.destroy();
      bg.destroy();
    });

    // Visual assets
    this.load.image('station_backdrop', 'assets/backgrounds/station_backdrop.png');
    this.load.image('train_express', 'assets/sprites/train_express.png');
    this.load.image('train_commuter', 'assets/sprites/train_commuter.png');
    this.load.image('timekeeper', 'assets/sprites/timekeeper.png');
    this.load.image('clock_bezel', 'assets/sprites/clock_bezel.png');
    this.load.image('pocket_chronometer', 'assets/sprites/pocket_chronometer.png');

    // Audio assets
    this.load.audio('bgm_railway', 'assets/audio/bgm_railway.mp3');
    this.load.audio('sfx_tick', 'assets/audio/sfx_tick.wav');
    this.load.audio('sfx_hour_chime', 'assets/audio/sfx_hour_chime.wav');
    this.load.audio('sfx_bell', 'assets/audio/sfx_bell.wav');
    this.load.audio('sfx_whistle', 'assets/audio/sfx_whistle.wav');
    this.load.audio('sfx_stamp', 'assets/audio/sfx_stamp.wav');
    this.load.audio('sfx_rumble', 'assets/audio/sfx_rumble.wav');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.wav');
    this.load.audio('sfx_gameover', 'assets/audio/sfx_gameover.wav');
  }

  public create(): void {
    // Hydrate saved state without blocking startup
    void loadSaveData().then((save) => {
      this.registry.set('saveData', save);
      soundManager.setMuted(save.muted, this);
    });

    this.scene.start('TitleScene');
  }
}
