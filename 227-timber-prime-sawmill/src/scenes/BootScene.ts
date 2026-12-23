import Phaser from 'phaser';
import { hydrateSaveData } from '../storage';

export class BootScene extends Phaser.Scene {
  constructor() {
    super({ key: 'BootScene' });
  }

  public preload(): void {
    this.load.image('sawmill_bg', 'assets/backgrounds/sawmill_bg.png');
    this.load.image('gantry_splitter', 'assets/sprites/gantry_splitter.png');
    this.load.image('log_composite', 'assets/sprites/log_composite.png');
    this.load.image('log_knotty', 'assets/sprites/log_knotty.png');
    this.load.image('log_prime', 'assets/sprites/log_prime.png');
    this.load.image('prime_bin', 'assets/sprites/prime_bin.png');
    this.load.image('reset_lever', 'assets/sprites/reset_lever.png');
    this.load.image('reset_lever_pulled', 'assets/sprites/reset_lever_pulled.png');
    this.load.image('sawblade', 'assets/sprites/sawblade.png');
  }

  public create(): void {
    this.createParticleTextures();

    const fontsReady = document.fonts
      ? Promise.all([
          document.fonts.load('400 48px LilitaOne'),
          document.fonts.load('400 20px VarelaRound'),
          document.fonts.ready,
        ])
      : Promise.resolve();
    Promise.all([fontsReady, hydrateSaveData()])
      .catch(() => {})
      .finally(() => {
        this.scene.start('TitleScene');
      });
  }

  private createParticleTextures(): void {
    if (!this.textures.exists('sawdust_p')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xf5cfa0, 1);
      g.fillRoundedRect(2, 4, 12, 8, 3);
      g.fillStyle(0xd69b5a, 1);
      g.fillRect(4, 6, 6, 3);
      g.generateTexture('sawdust_p', 16, 16);
      g.destroy();
    }

    if (!this.textures.exists('spark_p')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0x4eff9e, 1);
      g.fillCircle(8, 8, 6);
      g.fillStyle(0xffffff, 1);
      g.fillCircle(8, 8, 3);
      g.generateTexture('spark_p', 16, 16);
      g.destroy();
    }

    if (!this.textures.exists('steam_p')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xe8eef2, 0.85);
      g.fillCircle(16, 16, 14);
      g.fillStyle(0xffffff, 0.65);
      g.fillCircle(13, 13, 8);
      g.generateTexture('steam_p', 32, 32);
      g.destroy();
    }
  }
}
