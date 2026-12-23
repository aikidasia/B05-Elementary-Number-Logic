import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const { width, height } = this.scale;

    const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x3e2415);
    bg.setOrigin(0.5);

    const loadingText = this.add
      .text(width / 2, height / 2 - 20, 'Warming up the Bakery Oven...', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '24px',
        color: '#fff4df',
      })
      .setOrigin(0.5);

    const barBg = this.add.rectangle(width / 2, height / 2 + 24, 280, 14, 0x6b3f23);
    const barFill = this.add.rectangle(width / 2 - 138, height / 2 + 24, 4, 10, 0xf7c552).setOrigin(0, 0.5);

    this.load.on('progress', (val: number) => {
      barFill.width = Math.max(4, 276 * val);
    });

    this.load.on('complete', () => {
      loadingText.setText('Ready to Bake!');
    });

    // Backgrounds & single sprites
    this.load.image('bakery_counter', 'assets/backgrounds/bakery_counter.png');
    this.load.image('muffin_tray', 'assets/sprites/muffin_tray.png');
    this.load.image('star_tip', 'assets/sprites/star_tip.png');
    this.load.image('doily_plate', 'assets/sprites/doily_plate.png');

    // Spritesheets (power-of-two dimensions from asset_add_asset)
    this.load.spritesheet('muffins', 'assets/sprites/muffins_sheet_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('oven', 'assets/sprites/oven_sheet_2x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('baker', 'assets/sprites/baker_sheet_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('customers', 'assets/sprites/customers_sheet_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });

    // Audio
    this.load.audio('bakery_bgm', 'assets/audio/bakery_bgm.mp3');
    this.load.audio('sfx_pickup', 'assets/audio/sfx_pickup.wav');
    this.load.audio('sfx_place', 'assets/audio/sfx_place.wav');
    this.load.audio('sfx_exact10', 'assets/audio/sfx_exact10.wav');
    this.load.audio('sfx_oven_ding', 'assets/audio/sfx_oven_ding.wav');
    this.load.audio('sfx_overfill', 'assets/audio/sfx_overfill.wav');
    this.load.audio('sfx_underfill', 'assets/audio/sfx_underfill.wav');
    this.load.audio('sfx_star', 'assets/audio/sfx_star.wav');
    this.load.audio('sfx_breathe', 'assets/audio/sfx_breathe.wav');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.wav');
  }

  create(): void {
    const startBakery = () => {
      this.scene.start('BakeryScene');
    };

    if (document.fonts && document.fonts.load) {
      Promise.race([
        Promise.all([
          document.fonts.load('400 36px "Lilita One"'),
          document.fonts.load('400 18px "Varela Round"'),
          document.fonts.ready,
        ]),
        new Promise((resolve) => setTimeout(resolve, 900)),
      ]).then(startBakery, startBakery);
    } else {
      startBakery();
    }
  }
}
