import Phaser from 'phaser';
import { bazaarAudio } from '../audio';
import { hydrateSave } from '../storage';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    const { width, height } = this.scale;
    this.cameras.main.setBackgroundColor('#3b2213');

    const barW = Math.min(340, width * 0.6);
    const barH = 18;
    const barX = width / 2 - barW / 2;
    const barY = height / 2 + 12;

    const label = this.add
      .text(width / 2, height / 2 - 22, 'Opening the Bazaar...', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '20px',
        color: '#fff4da',
      })
      .setOrigin(0.5);

    const bg = this.add.graphics();
    bg.fillStyle(0x26150b, 1).fillRoundedRect(barX, barY, barW, barH, 9);
    bg.lineStyle(2, 0xe9a936, 0.8).strokeRoundedRect(barX, barY, barW, barH, 9);

    const fill = this.add.graphics();
    this.load.on('progress', (p: number) => {
      fill.clear();
      fill.fillStyle(0xe9a936, 1).fillRoundedRect(barX + 3, barY + 3, Math.max(8, (barW - 6) * p), barH - 6, 6);
    });
    this.load.once('complete', () => {
      label.destroy();
      bg.destroy();
      fill.destroy();
    });

    this.load.image('market_counter', 'assets/backgrounds/market_counter.png');
    this.load.image('brass_tray', 'assets/sprites/brass_tray.png');
    this.load.image('dollar_bill', 'assets/sprites/dollar_bill.png');
    this.load.image('tip_jar', 'assets/sprites/tip_jar.png');
    this.load.image('banners_prop', 'assets/sprites/banners_prop.png');
    this.load.image('awning_valance', 'assets/sprites/awning_valance.png');

    this.load.spritesheet('coins_sheet', 'assets/sprites/coins_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('goods_sheet', 'assets/sprites/goods_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('customers_sheet', 'assets/sprites/customers_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  public async create(): Promise<void> {
    // Explicitly load offline OFL fonts so Canvas/WebGL renders them on frame 1
    const fontLoad = document.fonts
      ? Promise.all([
          document.fonts.load('48px LilitaOne'),
          document.fonts.load('18px VarelaRound'),
          document.fonts.ready,
        ]).catch(() => undefined)
      : Promise.resolve();

    await Promise.all([
      fontLoad,
      hydrateSave(),
      bazaarAudio.preload().catch(() => undefined),
    ]);

    this.scene.start('TitleScene');
  }
}
