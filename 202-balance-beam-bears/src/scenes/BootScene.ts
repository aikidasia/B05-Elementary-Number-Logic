import Phaser from 'phaser';
import { COLORS, HEX } from '../data/gameData';
import { circusAudio } from '../systems/audio';
import { hydrateSaveData } from '../systems/storage';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;

    this.cameras.main.setBackgroundColor('#2b1810');
    const barBg = this.add.rectangle(width / 2, height / 2 + 24, Math.min(320, width * 0.6), 18, COLORS.woodDark, 1);
    barBg.setStrokeStyle(3, COLORS.gold);
    const barFill = this.add.rectangle(width / 2 - barBg.width / 2 + 4, height / 2 + 24, 4, 10, COLORS.goldBright, 1).setOrigin(0, 0.5);

    const loadingText = this.add
      .text(width / 2, height / 2 - 14, 'Setting up the Big Top...', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '20px',
        color: HEX.cream,
      })
      .setOrigin(0.5);

    this.load.on('progress', (val: number) => {
      barFill.width = Math.max(4, (barBg.width - 8) * val);
    });
    this.load.on('complete', () => {
      loadingText.setText('Curtain rising!');
    });

    // Backgrounds
    this.load.image('circus_tent', 'assets/backgrounds/circus_tent.png');
    this.load.image('pennant_banners', 'assets/backgrounds/pennant_banners.png');

    // Sprites
    this.load.image('ringmaster', 'assets/sprites/ringmaster.png');
    this.load.image('circus_bear', 'assets/sprites/circus_bear.png');
    this.load.image('seesaw_beam', 'assets/sprites/seesaw_beam.png');
    this.load.image('seesaw_fulcrum', 'assets/sprites/seesaw_fulcrum.png');
    this.load.image('clown_ball', 'assets/sprites/clown_ball.png');
    this.load.image('circus_dove', 'assets/sprites/circus_dove.png');
    this.load.image('ticket_icon', 'assets/sprites/ticket_icon.png');

    // Hats 4x1 sheet
    this.load.spritesheet('circus_hats', 'assets/sprites/circus_hats_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });

    // Animated spritesheets (512x512 cells, 8x4 grids)
    this.load.spritesheet('circus_dove_fly', 'assets/sprites/circus_dove_fly_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('circus_bear_cheer', 'assets/sprites/circus_bear_cheer_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('ringmaster_cheer', 'assets/sprites/ringmaster_cheer_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  public create(): void {
    this.createGeneratedParticles();
    this.registerAnimations();
    circusAudio.preload();

    const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
    Promise.all([fontsReady, hydrateSaveData()]).finally(() => {
      this.scene.start('CircusScene');
    });
  }

  private createGeneratedParticles(): void {
    if (!this.textures.exists('star_particle')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      const cx = 16;
      const cy = 16;
      const outer = 14;
      const inner = 6;
      g.beginPath();
      for (let i = 0; i < 10; i++) {
        const r = i % 2 === 0 ? outer : inner;
        const a = (Math.PI / 5) * i - Math.PI / 2;
        const x = cx + Math.cos(a) * r;
        const y = cy + Math.sin(a) * r;
        if (i === 0) g.moveTo(x, y);
        else g.lineTo(x, y);
      }
      g.closePath();
      g.fillPath();
      g.generateTexture('star_particle', 32, 32);
      g.destroy();
    }

    if (!this.textures.exists('confetti_rect')) {
      const g = this.add.graphics();
      g.fillStyle(0xffffff, 1);
      g.fillRoundedRect(2, 4, 16, 10, 3);
      g.generateTexture('confetti_rect', 20, 18);
      g.destroy();
    }

    if (!this.textures.exists('soft_glow')) {
      const canvasTex = this.textures.createCanvas('soft_glow', 64, 64);
      if (canvasTex) {
        const ctx = canvasTex.getContext();
        const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
        grad.addColorStop(0, 'rgba(255, 232, 130, 0.95)');
        grad.addColorStop(0.55, 'rgba(255, 200, 70, 0.35)');
        grad.addColorStop(1, 'rgba(255, 200, 70, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 64, 64);
        canvasTex.refresh();
      }
    }
  }

  private registerAnimations(): void {
    if (!this.anims.exists('dove_fly')) {
      this.anims.create({
        key: 'dove_fly',
        frames: this.anims.generateFrameNumbers('circus_dove_fly', { start: 2, end: 25 }),
        frameRate: 12,
        repeat: -1,
      });
    }
    if (!this.anims.exists('bear_cheer')) {
      this.anims.create({
        key: 'bear_cheer',
        frames: this.anims.generateFrameNumbers('circus_bear_cheer', { start: 2, end: 26 }),
        frameRate: 12,
        repeat: -1,
      });
    }
    if (!this.anims.exists('ringmaster_cheer')) {
      this.anims.create({
        key: 'ringmaster_cheer',
        frames: this.anims.generateFrameNumbers('ringmaster_cheer', { start: 2, end: 23 }),
        frameRate: 12,
        repeat: -1,
      });
    }
  }
}
