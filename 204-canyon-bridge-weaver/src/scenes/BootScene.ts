import Phaser from 'phaser';
import { loadSave } from '../platform';
import { SaveData } from '../types';

export class BootScene extends Phaser.Scene {
  private fontsReady = false;
  private saveData?: SaveData;

  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const { width, height } = this.scale;
    const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x161d38);
    bg.setOrigin(0.5);

    const barW = Math.min(360, width * 0.6);
    const barBg = this.add.rectangle(width / 2, height / 2, barW, 18, 0x263259).setOrigin(0.5);
    barBg.setStrokeStyle(2, 0xf4b942, 0.7);
    const barFill = this.add.rectangle(width / 2 - barW / 2 + 3, height / 2, 4, 12, 0xf4b942).setOrigin(0, 0.5);

    this.load.on('progress', (val: number) => {
      barFill.width = Math.max(4, (barW - 6) * val);
    });

    // Backgrounds
    this.load.image('canyon_sky', 'assets/backgrounds/canyon_sky.png');
    this.load.image('canyon_mid', 'assets/backgrounds/canyon_mid.png');

    // Sprites
    this.load.image('cliff_ledge', 'assets/sprites/cliff_ledge.png');
    this.load.image('weaver', 'assets/sprites/weaver.png');
    this.load.image('lantern_cart', 'assets/sprites/lantern_cart.png');
    this.load.image('rescue_bird', 'assets/sprites/rescue_bird.png');

    // Spritesheets
    this.load.spritesheet('plank_tiles', 'assets/sprites/plank_tiles_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('weaver_walk', 'assets/sprites/weaver_walk_8x4.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('rescue_bird_fly', 'assets/sprites/rescue_bird_fly_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });

    // Audio
    this.load.audio('bgm_twilight', 'assets/audio/bgm_twilight.mp3');
    this.load.audio('sfx_pick', 'assets/audio/sfx_pick.wav');
    this.load.audio('sfx_place', 'assets/audio/sfx_place.wav');
    this.load.audio('sfx_remove', 'assets/audio/sfx_remove.wav');
    this.load.audio('sfx_click', 'assets/audio/sfx_click.wav');
    this.load.audio('sfx_cart_roll', 'assets/audio/sfx_cart_roll.wav');
    this.load.audio('sfx_collapse', 'assets/audio/sfx_collapse.wav');
    this.load.audio('sfx_bird_rescue', 'assets/audio/sfx_bird_rescue.wav');
    this.load.audio('sfx_hint', 'assets/audio/sfx_hint.wav');
    this.load.audio('sfx_success', 'assets/audio/sfx_success.wav');
  }

  create(): void {
    // Generate soft radial glow texture once
    if (!this.textures.exists('glow_orb')) {
      const cTex = this.textures.createCanvas('glow_orb', 64, 64);
      if (cTex) {
        const ctx = cTex.getContext();
        const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
        grad.addColorStop(0, 'rgba(255, 240, 185, 1)');
        grad.addColorStop(0.45, 'rgba(255, 200, 95, 0.55)');
        grad.addColorStop(1, 'rgba(255, 180, 60, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        cTex.refresh();
      }
    }

    // Create animations once
    if (!this.anims.exists('weaver-walk')) {
      this.anims.create({
        key: 'weaver-walk',
        frames: this.anims.generateFrameNumbers('weaver_walk', { start: 2, end: 17 }),
        frameRate: 12,
        repeat: -1,
      });
    }
    if (!this.anims.exists('bird-fly')) {
      this.anims.create({
        key: 'bird-fly',
        frames: this.anims.generateFrameNumbers('rescue_bird_fly', { start: 2, end: 21 }),
        frameRate: 12,
        repeat: -1,
      });
    }

    // Hydrate fonts & save concurrently without stalling boot
    const fontPromise = document.fonts?.load
      ? Promise.race([
          Promise.all([
            document.fonts.load('48px LilitaOne'),
            document.fonts.load('18px VarelaRound'),
          ]).then(() => document.fonts.ready),
          new Promise((r) => setTimeout(r, 700)),
        ])
      : Promise.resolve();

    Promise.all([fontPromise, loadSave()]).then(([, save]) => {
      this.fontsReady = true;
      this.saveData = save;
      this.registry.set('saveData', save);
      this.scene.start('TitleScene');
    });
  }
}
