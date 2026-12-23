import Phaser from 'phaser';
import { audioManager } from '../audio';
import { hydrateProgress, registerAutoSave } from '../platform';

export class BootScene extends Phaser.Scene {
  private _booted = false;

  constructor() {
    super('BootScene');
  }

  public init(): void {
    this._booted = false;
  }

  public preload(): void {
    const { width, height } = this.scale;
    const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x1b2e1e);
    const barBg = this.add.rectangle(width / 2, height / 2 + 24, Math.min(320, width * 0.7), 16, 0x2d4a31).setStrokeStyle(2, 0xd4b876);
    const barFill = this.add.rectangle(barBg.x - barBg.width / 2 + 4, barBg.y, 0, 8, 0xf2b830).setOrigin(0, 0.5);
    const label = this.add.text(width / 2, height / 2 - 12, 'Preparing the Royal Garden...', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '18px',
      color: '#f5ecd7',
    }).setOrigin(0.5);

    this.load.on('progress', (val: number) => {
      barFill.width = Math.max(4, (barBg.width - 8) * val);
    });
    this.load.on('complete', () => {
      bg.destroy();
      barBg.destroy();
      barFill.destroy();
      label.destroy();
    });

    // Backgrounds
    this.load.image('title_garden', 'assets/backgrounds/title_garden.png');
    this.load.image('estate_map', 'assets/backgrounds/estate_map.png');
    this.load.image('courtyard_stone', 'assets/backgrounds/courtyard_stone.png');

    // Sprites & Sheets
    this.load.image('gardener', 'assets/sprites/gardener.png');
    this.load.image('soil_tile', 'assets/sprites/soil_tile.png');

    this.load.spritesheet('fountain_states', 'assets/sprites/fountain_states_2x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('flowers_sheet', 'assets/sprites/flowers_sheet_4x2.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('obstacles_sheet', 'assets/sprites/obstacles_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('wildlife_sheet', 'assets/sprites/wildlife_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });

    // Audio
    this.load.audio('garden_theme', 'assets/audio/garden_theme.mp3');
    this.load.audio('trowel_tick', 'assets/audio/trowel_tick.wav');
    this.load.audio('bloom_pop', 'assets/audio/bloom_pop.wav');
    this.load.audio('rotate_whoosh', 'assets/audio/rotate_whoosh.wav');
    this.load.audio('uproot', 'assets/audio/uproot.wav');
    this.load.audio('error_thud', 'assets/audio/error_thud.wav');
    this.load.audio('fountain_rush', 'assets/audio/fountain_rush.wav');
    this.load.audio('ui_click', 'assets/audio/ui_click.wav');
  }

  public create(): void {
    if (this._booted) return;
    this._booted = true;

    // Create simple soft particle texture once
    if (!this.textures.exists('petal_dot')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillCircle(8, 8, 7);
      g.generateTexture('petal_dot', 16, 16);
      g.destroy();
    }

    const fontsReady =
      typeof document !== 'undefined' && document.fonts?.load
        ? Promise.race([
            Promise.all([
              document.fonts.load('700 28px Silkscreen'),
              document.fonts.load('400 16px VarelaRound'),
              document.fonts.ready,
            ]),
            new Promise((r) => setTimeout(r, 900)),
          ])
        : Promise.resolve();

    Promise.all([hydrateProgress(), fontsReady]).finally(() => {
      audioManager.initFromProgress();
      registerAutoSave();
      if (this.scene.isActive('BootScene')) {
        this.scene.start('TitleScene');
      }
    });
  }
}
