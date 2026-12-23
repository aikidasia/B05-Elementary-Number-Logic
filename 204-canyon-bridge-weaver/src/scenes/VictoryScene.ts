import Phaser from 'phaser';
import { AudioManager } from '../audio';
import { DEFAULT_SAVE } from '../platform';
import { SaveData } from '../types';

interface VictoryData {
  score?: number;
  totalStars?: number;
}

export class VictoryScene extends Phaser.Scene {
  private sky!: Phaser.GameObjects.Image;
  private mesas!: Phaser.GameObjects.TileSprite;
  private cart!: Phaser.GameObjects.Image;
  private weaver!: Phaser.GameObjects.Sprite;
  private bird!: Phaser.GameObjects.Sprite;
  private panel!: Phaser.GameObjects.Container;
  private panelBg!: Phaser.GameObjects.Graphics;
  private heading!: Phaser.GameObjects.Text;
  private statsText!: Phaser.GameObjects.Text;
  private replayBtn!: Phaser.GameObjects.Container;
  private replayBg!: Phaser.GameObjects.Graphics;
  private replayLabel!: Phaser.GameObjects.Text;
  private fireflies: { sp: Phaser.GameObjects.Image; x: number; y: number; phase: number }[] = [];
  private elapsed = 0;
  private score = 0;
  private totalStars = 0;
  private restarting = false;

  constructor() {
    super({ key: 'VictoryScene' });
  }

  init(data: VictoryData): void {
    this.score = data?.score ?? 0;
    const save = (this.registry.get('saveData') as SaveData | undefined) ?? structuredClone(DEFAULT_SAVE);
    this.totalStars = data?.totalStars ?? Object.values(save.starsPerLevel).reduce((a, b) => a + b, 0);
    this.restarting = false;
    this.elapsed = 0;
  }

  create(): void {
    this.fireflies = [];
    const audio = this.registry.get('audioManager') as AudioManager | undefined;
    audio?.play('sfx_success', 0.75);

    this.sky = this.add.image(0, 0, 'canyon_sky').setOrigin(0.5).setDepth(0);
    this.mesas = this.add.tileSprite(0, 0, 2048, 1024, 'canyon_mid').setOrigin(0.5, 1).setDepth(1);

    this.cart = this.add.image(0, 0, 'lantern_cart').setOrigin(0.5, 0.95).setDepth(4);
    this.weaver = this.add.sprite(0, 0, 'weaver').setOrigin(0.5, 0.95).setDepth(5);
    this.bird = this.add.sprite(0, 0, 'rescue_bird_fly', 2).setOrigin(0.5).setDepth(6);
    this.bird.play('bird-fly');

    for (let i = 0; i < 24; i++) {
      const sp = this.add.image(0, 0, 'glow_orb').setBlendMode(Phaser.BlendModes.ADD).setDepth(8);
      this.fireflies.push({
        sp,
        x: Math.random(),
        y: 0.1 + Math.random() * 0.8,
        phase: Math.random() * Math.PI * 2,
      });
    }

    this.panel = this.add.container(0, 0).setDepth(20);
    this.panelBg = this.add.graphics();
    this.heading = this.add.text(0, -82, 'Caravan Arrived!', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '48px',
      color: '#fff6dc',
      stroke: '#241b3d',
      strokeThickness: 7,
    }).setOrigin(0.5);

    const save = (this.registry.get('saveData') as SaveData | undefined) ?? DEFAULT_SAVE;
    this.statsText = this.add.text(
      0,
      -10,
      `Every canyon span holds strong!\n★ Stars Earned: ${this.totalStars} / 18\nScore: ${this.score}   •   Best: ${Math.max(this.score, save.bestScore)}`,
      {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '20px',
        color: '#ffe49e',
        align: 'center',
        lineSpacing: 8,
      }
    ).setOrigin(0.5);

    this.replayBtn = this.add.container(0, 82);
    this.replayBg = this.add.graphics();
    this.replayLabel = this.add.text(0, 0, 'PLAY AGAIN', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '28px',
      color: '#2a1808',
    }).setOrigin(0.5);
    this.replayBtn.add([this.replayBg, this.replayLabel]);
    this.drawReplayBtn(false);

    const hit = new Phaser.Geom.Rectangle(-115, -30, 230, 60);
    this.replayBtn.setInteractive(hit, Phaser.Geom.Rectangle.Contains);
    this.replayBtn.input!.cursor = 'pointer';
    this.replayBtn.on('pointerover', () => this.drawReplayBtn(true));
    this.replayBtn.on('pointerout', () => this.drawReplayBtn(false));
    this.replayBtn.on('pointerdown', () => this.playAgain());

    this.panel.add([this.panelBg, this.heading, this.statsText, this.replayBtn]);

    this.input.keyboard?.on('keydown-ENTER', () => this.playAgain());
    this.input.keyboard?.on('keydown-SPACE', () => this.playAgain());

    this.layout();
    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.layout, this);
    });

    if (window.game) {
      window.game.state.screen = 'victory';
      window.game.state.score = this.score;
      window.game.state.stars = this.totalStars;
    }
  }

  private drawReplayBtn(hover: boolean): void {
    this.replayBg.clear();
    this.replayBg.fillStyle(0x161229, 0.55);
    this.replayBg.fillRoundedRect(-110, -24, 220, 56, 18);
    this.replayBg.fillStyle(hover ? 0xffd166 : 0xf4b942, 1);
    this.replayBg.fillRoundedRect(-110, -28, 220, 56, 18);
    this.replayBg.lineStyle(3, 0xfff7dc, 1);
    this.replayBg.strokeRoundedRect(-107, -25, 214, 50, 15);
  }

  private playAgain(): void {
    if (this.restarting) return;
    this.restarting = true;
    const audio = this.registry.get('audioManager') as AudioManager | undefined;
    audio?.play('sfx_click', 0.7);
    this.scene.start('GameScene', { levelIndex: 0, score: 0 });
  }

  private layout(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 480 || w < 700;

    const skyScale = Math.max(w / 2048, h / 1024);
    this.sky.setPosition(w / 2, h / 2).setScale(skyScale);
    const mesaScale = Math.max(w / 2048, (h * 0.55) / 1024);
    this.mesas.setPosition(w / 2, h + 10).setSize(w / mesaScale, 1024).setScale(mesaScale);

    const charScale = Phaser.Math.Clamp(h / 720, 0.45, 0.85) * 0.6;
    this.cart.setPosition(w * 0.25, h * 0.86).setScale(charScale);
    this.weaver.setPosition(w * 0.75, h * 0.86).setScale(charScale * 0.9);
    this.bird.setScale(charScale * 0.48);

    this.panel.setPosition(w / 2, h * 0.45).setScale(compact ? 0.78 : 1);
    this.panelBg.clear();
    const pw = Math.min(w - 32, 520);
    const ph = 270;
    this.panelBg.fillStyle(0x1b2347, 0.88);
    this.panelBg.fillRoundedRect(-pw / 2, -ph / 2, pw, ph, 26);
    this.panelBg.lineStyle(4, 0xf4b942, 0.9);
    this.panelBg.strokeRoundedRect(-pw / 2, -ph / 2, pw, ph, 26);
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.elapsed += dt;
    this.mesas.tilePositionX += dt * 10;

    const w = this.scale.width;
    const h = this.scale.height;
    this.bird.setPosition(((this.elapsed * 68) % (w + 160)) - 80, h * 0.15 + Math.sin(this.elapsed * 2.5) * 12);

    for (const f of this.fireflies) {
      const alpha = 0.3 + 0.6 * (0.5 + 0.5 * Math.sin(this.elapsed * 3 + f.phase));
      f.sp
        .setPosition(f.x * w + Math.sin(this.elapsed + f.phase) * 20, f.y * h + Math.cos(this.elapsed * 0.9 + f.phase) * 14)
        .setAlpha(alpha)
        .setScale(0.22 + alpha * 0.2);
    }
  }
}
