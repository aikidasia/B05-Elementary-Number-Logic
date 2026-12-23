import Phaser from 'phaser';
import { soundManager } from '../audio/soundManager';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  preload(): void {
    const { width, height } = this.scale;
    const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x23170d);
    const label = this.add
      .text(width / 2, height / 2 - 20, 'Winding the Bell Tower...', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#f4e3c1',
      })
      .setOrigin(0.5);

    const barBg = this.add.rectangle(width / 2, height / 2 + 24, 280, 14, 0x3b2615);
    barBg.setStrokeStyle(2, 0xc89a4b);
    const barFill = this.add.rectangle(width / 2 - 136, height / 2 + 24, 0, 8, 0xe8b954).setOrigin(0, 0.5);

    this.load.on('progress', (val: number) => {
      barFill.width = 272 * val;
    });

    this.load.image('workshop_bg', 'assets/backgrounds/workshop_bg.png');
    this.load.image('horologist', 'assets/sprites/horologist.png');
    this.load.image('gear_copper', 'assets/sprites/gear_copper.png');
    this.load.image('gear_brass_gold', 'assets/sprites/gear_brass_gold.png');
    this.load.image('tower_bell', 'assets/sprites/tower_bell.png');
    this.load.spritesheet('ornaments_sheet', 'assets/sprites/ornaments_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });

    this.events.once('shutdown', () => {
      bg.destroy();
      label.destroy();
      barBg.destroy();
      barFill.destroy();
    });
  }

  create(): void {
    // Preload audio asynchronously while awaiting fonts
    void soundManager.init();

    const startMain = () => {
      if (this.scene.isActive('BootScene')) {
        this.scene.start('ClockworkScene');
      }
    };

    if (document.fonts && document.fonts.ready) {
      Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600)),
      ]).then(startMain);
    } else {
      startMain();
    }
  }
}
