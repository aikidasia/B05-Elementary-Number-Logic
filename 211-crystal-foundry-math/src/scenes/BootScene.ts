import Phaser from 'phaser';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    const bg = this.add.rectangle(w / 2, h / 2, w, h, 0x16100c);
    const title = this.add
      .text(w / 2, h / 2 - 22, 'CRYSTAL FOUNDRY MATH', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '28px',
        color: '#f6b94c',
      })
      .setOrigin(0.5);

    const barBg = this.add.rectangle(w / 2, h / 2 + 24, 280, 14, 0x2c2018).setStrokeStyle(2, 0xb8863b);
    const barFill = this.add.rectangle(w / 2 - 136, h / 2 + 24, 4, 10, 0xf59e0b).setOrigin(0, 0.5);

    this.load.on('progress', (p: number) => {
      barFill.width = Math.max(4, 272 * p);
    });

    this.load.image('foundry_bg', 'assets/backgrounds/foundry_bg.png');
    this.load.image('apprentice', 'assets/sprites/apprentice.png');
    this.load.image('apprentice_cheer', 'assets/sprites/apprentice_cheer.png');
    this.load.image('crystal_ones', 'assets/sprites/crystal_ones.png');
    this.load.image('crystal_tens', 'assets/sprites/crystal_tens.png');
    this.load.image('crystal_hundreds', 'assets/sprites/crystal_hundreds.png');
    this.load.image('ingot', 'assets/sprites/ingot.png');
    this.load.image('slag', 'assets/sprites/slag.png');

    this.load.spritesheet('crucible', 'assets/sprites/crucible_2x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('brass_lever', 'assets/sprites/brass_lever_2x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.spritesheet('apprentice_idle', 'assets/sprites/apprentice_idle_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });

    this.events.once('shutdown', () => {
      bg.destroy();
      title.destroy();
      barBg.destroy();
      barFill.destroy();
    });
  }

  create(): void {
    // Generate reusable soft glow & spark textures once
    if (!this.textures.exists('soft_glow')) {
      const c = this.textures.createCanvas('soft_glow', 128, 128);
      if (c) {
        const ctx = c.getContext();
        const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
        grad.addColorStop(0, 'rgba(255, 240, 190, 0.95)');
        grad.addColorStop(0.45, 'rgba(255, 175, 65, 0.45)');
        grad.addColorStop(1, 'rgba(255, 120, 20, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 128, 128);
        c.refresh();
      }
    }

    if (!this.textures.exists('spark_dot')) {
      const c = this.textures.createCanvas('spark_dot', 16, 16);
      if (c) {
        const ctx = c.getContext();
        const grad = ctx.createRadialGradient(8, 8, 1, 8, 8, 7);
        grad.addColorStop(0, 'rgba(255, 255, 235, 1)');
        grad.addColorStop(0.5, 'rgba(255, 185, 70, 0.85)');
        grad.addColorStop(1, 'rgba(255, 90, 20, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 16, 16);
        c.refresh();
      }
    }

    if (!this.anims.exists('apprentice_idle_anim')) {
      this.anims.create({
        key: 'apprentice_idle_anim',
        frames: this.anims.generateFrameNumbers('apprentice_idle', { start: 0, end: 15 }),
        frameRate: 10,
        repeat: -1,
      });
    }

    const startNext = () => {
      this.scene.start('FoundryScene');
    };

    if (document.fonts && document.fonts.ready) {
      document.fonts.ready.then(startNext).catch(startNext);
    } else {
      startNext();
    }
  }
}
