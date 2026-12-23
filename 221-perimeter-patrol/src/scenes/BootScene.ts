import Phaser from 'phaser';

export const ANIM_PACKS = [
  'collie_idle',
  'collie_bark',
  'sheep_idle',
  'sheep_walk',
  'sheep_happy',
  'rancher_idle',
] as const;

export type AnimKey = (typeof ANIM_PACKS)[number];

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    const { width, height } = this.scale;
    const barW = Math.min(360, width * 0.65);
    const barH = 18;
    const bx = (width - barW) / 2;
    const by = height * 0.62;

    const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x5c9b4d);
    const track = this.add.rectangle(bx + barW / 2, by, barW, barH, 0x3b2410).setStrokeStyle(3, 0xf8e7be);
    const fill = this.add.rectangle(bx + 3, by, 0, barH - 6, 0x7bd158).setOrigin(0, 0.5);

    this.load.on('progress', (p: number) => {
      fill.width = Math.max(4, (barW - 6) * p);
    });

    this.load.once('complete', () => {
      bg.destroy();
      track.destroy();
      fill.destroy();
    });

    // Backgrounds & static sprites
    this.load.image('meadow_tile', 'assets/backgrounds/meadow_tile.png');
    this.load.image('pasture_hills', 'assets/backgrounds/pasture_hills.png');
    this.load.image('fence_post', 'assets/sprites/fence_post.png');
    this.load.spritesheet('boulders', 'assets/sprites/boulders_2x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });

    // Character animations (packed with animation.json + power-of-two frames)
    for (const animKey of ANIM_PACKS) {
      this.load.pack(`${animKey}_pack`, `assets/${animKey}/pack.json`);
    }

    // Audio
    this.load.audio('pastoral_bgm', 'assets/audio/pastoral_bgm.mp3');
    this.load.audio('fence_place', 'assets/audio/fence_place.wav');
    this.load.audio('fence_remove', 'assets/audio/fence_remove.wav');
    this.load.audio('rope_stretch', 'assets/audio/rope_stretch.wav');
    this.load.audio('collie_bark', 'assets/audio/collie_bark.wav');
    this.load.audio('collie_alert', 'assets/audio/collie_alert.wav');
    this.load.audio('sheep_baa', 'assets/audio/sheep_baa.wav');
    this.load.audio('deduce_chime', 'assets/audio/deduce_chime.wav');
    this.load.audio('victory_fanfare', 'assets/audio/victory_fanfare.wav');
    this.load.audio('ui_click', 'assets/audio/ui_click.wav');
  }

  create(): void {
    const startNext = () => {
      this.scene.start('GameScene');
    };
    if (document.fonts?.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise<void>((resolve) => setTimeout(resolve, 600)),
      ]).then(startNext);
    } else {
      startNext();
    }
  }
}
