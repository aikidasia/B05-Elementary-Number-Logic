import Phaser from 'phaser';
import { kitchenAudio } from '../audio';

export class BootScene extends Phaser.Scene {
  constructor() {
    super('BootScene');
  }

  preload(): void {
    const { width, height } = this.scale;
    const bg = this.add.rectangle(width / 2, height / 2, width, height, 0x4e2412);
    bg.setOrigin(0.5);

    const label = this.add
      .text(width / 2, height / 2, 'Heating the Stone Oven...', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '32px',
        color: '#fff3d6',
      })
      .setOrigin(0.5);

    this.load.on('progress', (val: number) => {
      label.setText(`Heating the Stone Oven... ${Math.round(val * 100)}%`);
    });

    // Background & props
    this.load.image('trattoria_counter', 'assets/backgrounds/trattoria_counter.png');
    this.load.image('pizza_margherita_round', 'assets/sprites/pizza_margherita_round.png');
    this.load.image('pizza_pepperoni_round', 'assets/sprites/pizza_pepperoni_round.png');
    this.load.image('pizza_veggie_rect', 'assets/sprites/pizza_veggie_rect.png');
    this.load.image('pizza_pepperoni_rect', 'assets/sprites/pizza_pepperoni_rect.png');
    this.load.image('wooden_peel', 'assets/sprites/wooden_peel.png');
    this.load.image('serving_plate', 'assets/sprites/serving_plate.png');
    this.load.image('service_bell', 'assets/sprites/service_bell.png');
    this.load.image('stone_oven_top', 'assets/sprites/stone_oven_top.png');
    this.load.image('chef_pizzaiolo', 'assets/sprites/chef_pizzaiolo.png');

    // 4-frame critic portrait spritesheet (2048x512 -> 512x512 per frame)
    this.load.spritesheet('critic_portraits', 'assets/sprites/critic_portraits_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  async create(): Promise<void> {
    // Ensure offline @font-face fonts are ready before rendering Canvas text
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1200)),
      ]);
    } catch {
      // Proceed even if fonts API is unavailable
    }

    // Kick off audio preload in background (non-blocking)
    void kitchenAudio.preload();

    this.scene.start('KitchenScene');
  }
}
