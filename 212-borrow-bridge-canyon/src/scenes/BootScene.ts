import Phaser from 'phaser';
import { audio } from '../audio';
import { sharedState } from '../state';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#162230');

    const barW = Math.min(340, width * 0.65);
    const barH = 18;
    const bx = (width - barW) / 2;
    const by = height / 2;

    const frame = this.add.graphics();
    frame.fillStyle(0x22384f, 1).fillRoundedRect(bx - 4, by - 4, barW + 8, barH + 8, 6);
    frame.lineStyle(2, 0x6ba4d9, 1).strokeRoundedRect(bx - 4, by - 4, barW + 8, barH + 8, 6);

    const fill = this.add.graphics();
    this.load.on('progress', (p: number) => {
      fill.clear();
      fill.fillStyle(0xe89b3c, 1).fillRoundedRect(bx, by, Math.max(8, barW * p), barH, 4);
    });

    // Visual assets
    this.load.image('depot_floor', 'assets/backgrounds/depot_floor.png');
    this.load.image('hundred_pallet', 'assets/sprites/hundred_pallet.png');
    this.load.image('ten_rod', 'assets/sprites/ten_rod.png');
    this.load.image('one_crate', 'assets/sprites/one_crate.png');
    this.load.image('splitter_press', 'assets/sprites/splitter_press.png');
    this.load.image('cargo_scale', 'assets/sprites/cargo_scale.png');
    this.load.image('quartermaster', 'assets/sprites/quartermaster.png');

    // Audio assets
    this.load.audio('bgm_workshop', 'assets/audio/bgm_alpine_workshop.mp3');
    this.load.audio('sfx_crate_thud', 'assets/audio/sfx_crate_thud.wav');
    this.load.audio('sfx_splitter_press', 'assets/audio/sfx_splitter_press.wav');
    this.load.audio('sfx_scale_chime', 'assets/audio/sfx_scale_chime.wav');
    this.load.audio('sfx_col_lock', 'assets/audio/sfx_col_lock.wav');
    this.load.audio('sfx_nudge_buzz', 'assets/audio/sfx_nudge_buzz.wav');
    this.load.audio('sfx_storm_gust', 'assets/audio/sfx_storm_gust.wav');
    this.load.audio('sfx_tick', 'assets/audio/sfx_tick.wav');
    this.load.audio('sfx_tool', 'assets/audio/sfx_tool.wav');
  }

  create(): void {
    audio.attach(this);
    // Start hydrating save data in the background without blocking boot
    void sharedState.hydrate();

    const goTitle = () => {
      if (this.scene.isActive('BootScene')) {
        this.scene.start('TitleScene');
      }
    };

    if (document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]).then(goTitle);
    } else {
      goTitle();
    }
  }
}
