import Phaser from 'phaser';
import { AudioManager } from '../audio';
import { DEFAULT_SAVE } from '../platform';
import { SaveData } from '../types';

export class TitleScene extends Phaser.Scene {
  private sky!: Phaser.GameObjects.Image;
  private mesas!: Phaser.GameObjects.TileSprite;
  private leftCliff!: Phaser.GameObjects.Image;
  private rightCliff!: Phaser.GameObjects.Image;
  private bridgeGfx!: Phaser.GameObjects.Graphics;
  private samplePlanks: Phaser.GameObjects.Image[] = [];
  private weaver!: Phaser.GameObjects.Sprite;
  private cart!: Phaser.GameObjects.Image;
  private bird!: Phaser.GameObjects.Sprite;
  private lanternGlows: Phaser.GameObjects.Image[] = [];
  private fireflies: { sprite: Phaser.GameObjects.Image; baseX: number; baseY: number; phase: number; speed: number }[] = [];

  private uiContainer!: Phaser.GameObjects.Container;
  private titlePlate!: Phaser.GameObjects.Graphics;
  private titleText!: Phaser.GameObjects.Text;
  private subtitleText!: Phaser.GameObjects.Text;
  private playBtnContainer!: Phaser.GameObjects.Container;
  private playBtnBg!: Phaser.GameObjects.Graphics;
  private playBtnText!: Phaser.GameObjects.Text;
  private progressText!: Phaser.GameObjects.Text;
  private audio!: AudioManager;
  private starting = false;
  private elapsed = 0;

  constructor() {
    super({ key: 'TitleScene' });
  }

  create(): void {
    this.starting = false;
    this.elapsed = 0;
    this.samplePlanks = [];
    this.lanternGlows = [];
    this.fireflies = [];

    const save = (this.registry.get('saveData') as SaveData | undefined) ?? structuredClone(DEFAULT_SAVE);
    this.audio = new AudioManager(this, save.muted);
    this.registry.set('audioManager', this.audio);

    // Background layers
    this.sky = this.add.image(0, 0, 'canyon_sky').setOrigin(0.5, 0.5).setDepth(0);
    this.mesas = this.add.tileSprite(0, 0, 2048, 1024, 'canyon_mid').setOrigin(0.5, 1).setDepth(1);

    // Bridge graphics
    this.bridgeGfx = this.add.graphics().setDepth(3);

    // Sample AB pattern planks across the title bridge
    const previewSeq = [0, 1, 0, 1, 0, 1];
    for (let i = 0; i < previewSeq.length; i++) {
      const p = this.add.image(0, 0, 'plank_tiles', previewSeq[i]).setOrigin(0.5, 0.5).setDepth(4);
      this.samplePlanks.push(p);
    }

    // Left & right cliffs
    this.leftCliff = this.add.image(0, 0, 'cliff_ledge').setOrigin(0.5, 0.5).setDepth(5);
    this.rightCliff = this.add.image(0, 0, 'cliff_ledge').setOrigin(0.5, 0.5).setFlipX(true).setDepth(5);

    // Lantern glows
    for (let i = 0; i < 2; i++) {
      const g = this.add.image(0, 0, 'glow_orb').setBlendMode(Phaser.BlendModes.ADD).setAlpha(0.7).setDepth(6);
      this.lanternGlows.push(g);
    }

    // Characters on the live title scene
    this.cart = this.add.image(0, 0, 'lantern_cart').setOrigin(0.5, 0.96).setDepth(6);
    this.weaver = this.add.sprite(0, 0, 'weaver').setOrigin(0.5, 0.96).setDepth(7);
    this.bird = this.add.sprite(0, 0, 'rescue_bird_fly', 2).setOrigin(0.5, 0.5).setDepth(8);
    this.bird.play('bird-fly');

    // Atmospheric twilight fireflies
    for (let i = 0; i < 16; i++) {
      const sp = this.add.image(0, 0, 'glow_orb').setBlendMode(Phaser.BlendModes.ADD).setDepth(9);
      this.fireflies.push({
        sprite: sp,
        baseX: Math.random(),
        baseY: 0.15 + Math.random() * 0.65,
        phase: Math.random() * Math.PI * 2,
        speed: 0.6 + Math.random() * 1.1,
      });
    }

    // Title UI container (in-canvas storybook paper-craft banner)
    this.uiContainer = this.add.container(0, 0).setDepth(20);
    this.titlePlate = this.add.graphics();
    this.titleText = this.add.text(0, 0, 'Canyon Bridge Weaver', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '52px',
      color: '#fff6dc',
      stroke: '#241b3d',
      strokeThickness: 8,
      shadow: { offsetX: 0, offsetY: 5, color: '#151029', blur: 6, fill: true },
    }).setOrigin(0.5);

    this.subtitleText = this.add.text(0, 0, 'Match the pattern to guide the lantern caravan!', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '20px',
      color: '#ffe29c',
      stroke: '#1e1938',
      strokeThickness: 4,
    }).setOrigin(0.5);

    const totalStars = Object.values(save.starsPerLevel).reduce((a, b) => a + b, 0);
    const progMsg = totalStars > 0 ? `★ ${totalStars} / 18 Stars Earned   •   Best Score: ${save.bestScore}` : '6 Pattern Spans  •  AB, AAB, ABC & Growing Patterns';
    this.progressText = this.add.text(0, 0, progMsg, {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '15px',
      color: '#d6e4ff',
      stroke: '#161b33',
      strokeThickness: 3,
    }).setOrigin(0.5);

    // Tactile Play button
    this.playBtnContainer = this.add.container(0, 0);
    this.playBtnBg = this.add.graphics();
    this.playBtnText = this.add.text(0, 0, 'PLAY', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '34px',
      color: '#2a1808',
      stroke: '#ffeec2',
      strokeThickness: 3,
    }).setOrigin(0.5);

    this.playBtnContainer.add([this.playBtnBg, this.playBtnText]);
    this.drawPlayButton(false);

    const hitArea = new Phaser.Geom.Rectangle(-115, -34, 230, 68);
    this.playBtnContainer.setInteractive(hitArea, Phaser.Geom.Rectangle.Contains);
    this.playBtnContainer.input!.cursor = 'pointer';

    this.playBtnContainer.on('pointerover', () => {
      this.drawPlayButton(true);
      this.tweens.add({ targets: this.playBtnContainer, scale: 1.06, duration: 110, ease: 'Back.Out' });
    });
    this.playBtnContainer.on('pointerout', () => {
      this.drawPlayButton(false);
      this.tweens.add({ targets: this.playBtnContainer, scale: 1.0, duration: 110 });
    });
    this.playBtnContainer.on('pointerdown', () => {
      this.startGame();
    });

    this.uiContainer.add([this.titlePlate, this.titleText, this.subtitleText, this.playBtnContainer, this.progressText]);

    // Keyboard start
    this.input.keyboard?.on('keydown-ENTER', () => this.startGame());
    this.input.keyboard?.on('keydown-SPACE', () => this.startGame());

    this.layout();
    this.scale.on('resize', this.layout, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.layout, this);
    });

    this.syncHandle();
  }

  private drawPlayButton(hover: boolean): void {
    this.playBtnBg.clear();
    const w = 220;
    const h = 64;
    // Drop shadow
    this.playBtnBg.fillStyle(0x161229, 0.55);
    this.playBtnBg.fillRoundedRect(-w / 2, -h / 2 + 6, w, h, 20);
    // Warm amber paper button
    this.playBtnBg.fillStyle(hover ? 0xffd166 : 0xf4b942, 1);
    this.playBtnBg.fillRoundedRect(-w / 2, -h / 2, w, h, 20);
    // Inner paper highlight
    this.playBtnBg.lineStyle(4, hover ? 0xfff7dc : 0xffe49e, 1);
    this.playBtnBg.strokeRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 17);
  }

  private startGame(): void {
    if (this.starting) return;
    this.starting = true;
    this.audio.unlockAndStartBgm();
    this.audio.play('sfx_click', 0.7);
    this.scene.start('GameScene', { levelIndex: 0, score: 0 });
  }

  private layout(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 480 || w < 700;

    // Sky cover
    const skyScale = Math.max(w / 2048, h / 1024);
    this.sky.setPosition(w / 2, h / 2).setScale(skyScale);

    // Mesas along bottom
    const mesaScale = Math.max(w / 2048, (h * 0.55) / 1024);
    this.mesas.setPosition(w / 2, h + 10).setSize(w / mesaScale, 1024).setScale(mesaScale);

    // Cliffs
    const cliffScale = Phaser.Math.Clamp(h / 720, 0.45, 0.92);
    const bridgeY = h * (compact ? 0.76 : 0.72);
    const cliffOffsetX = Math.max(70, w * 0.11);
    this.leftCliff.setPosition(cliffOffsetX, bridgeY + 18 * cliffScale).setScale(cliffScale);
    this.rightCliff.setPosition(w - cliffOffsetX, bridgeY + 18 * cliffScale).setScale(cliffScale);

    // Lantern glows at cliff hooks
    this.lanternGlows[0].setPosition(cliffOffsetX + 95 * cliffScale, bridgeY - 92 * cliffScale).setScale(1.8 * cliffScale);
    this.lanternGlows[1].setPosition(w - cliffOffsetX - 95 * cliffScale, bridgeY - 92 * cliffScale).setScale(1.8 * cliffScale);

    // Sample planks across the span
    const spanLeft = cliffOffsetX + 95 * cliffScale;
    const spanRight = w - cliffOffsetX - 95 * cliffScale;
    const spanW = Math.max(160, spanRight - spanLeft);
    const plankCount = this.samplePlanks.length;
    const plankDisplaySize = Math.min((spanW / plankCount) * 0.82, compact ? 44 : 64);

    for (let i = 0; i < plankCount; i++) {
      const t = (i + 0.5) / plankCount;
      const px = spanLeft + t * spanW;
      const sag = Math.sin(t * Math.PI) * (compact ? 12 : 20);
      this.samplePlanks[i]
        .setPosition(px, bridgeY + sag)
        .setScale(plankDisplaySize / 256);
    }

    // Characters
    const charScale = Phaser.Math.Clamp(h / 720, 0.42, 0.78) * 0.52;
    this.cart.setPosition(spanLeft + spanW * 0.25, bridgeY + 2).setScale(charScale * 0.92);
    this.weaver.setPosition(spanLeft + spanW * 0.58, bridgeY + 2).setScale(charScale * 0.85);
    this.bird.setScale(charScale * 0.5);

    // Title UI
    this.uiContainer.setPosition(w / 2, h * (compact ? 0.32 : 0.34));
    const titleSize = compact ? Math.min(36, Math.floor(w * 0.065)) : Math.min(58, Math.floor(w * 0.058));
    const subSize = compact ? 15 : 21;
    this.titleText.setFontSize(`${titleSize}px`).setPosition(0, compact ? -54 : -78);
    this.subtitleText.setFontSize(`${subSize}px`).setPosition(0, compact ? -14 : -22);
    this.playBtnContainer.setPosition(0, compact ? 38 : 48).setScale(compact ? 0.84 : 1);
    this.progressText.setFontSize(compact ? '13px' : '15px').setPosition(0, compact ? 84 : 106);

    // Soft paper-craft backdrop ribbon behind title text
    this.titlePlate.clear();
    const plateW = Math.min(w - 32, Math.max(this.titleText.width + 64, this.subtitleText.width + 52));
    const plateH = compact ? 92 : 124;
    this.titlePlate.fillStyle(0x1b2347, 0.78);
    this.titlePlate.fillRoundedRect(-plateW / 2, (compact ? -84 : -118), plateW, plateH, 22);
    this.titlePlate.lineStyle(3, 0xf4b942, 0.72);
    this.titlePlate.strokeRoundedRect(-plateW / 2, (compact ? -84 : -118), plateW, plateH, 22);

    this.drawBridgeRopes(spanLeft, spanRight, bridgeY, compact ? 12 : 20);
  }

  private drawBridgeRopes(leftX: number, rightX: number, baseY: number, sagMax: number): void {
    this.bridgeGfx.clear();
    const steps = 24;
    const sway = Math.sin(this.elapsed * 1.4) * 3;

    // Lower support rope
    this.bridgeGfx.lineStyle(6, 0x6b4a2b, 1);
    this.bridgeGfx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = Phaser.Math.Linear(leftX, rightX, t);
      const y = baseY + Math.sin(t * Math.PI) * (sagMax + sway) + 12;
      if (i === 0) this.bridgeGfx.moveTo(x, y);
      else this.bridgeGfx.lineTo(x, y);
    }
    this.bridgeGfx.strokePath();

    // Upper handrail rope
    this.bridgeGfx.lineStyle(4, 0xc79a63, 0.9);
    this.bridgeGfx.beginPath();
    for (let i = 0; i <= steps; i++) {
      const t = i / steps;
      const x = Phaser.Math.Linear(leftX, rightX, t);
      const y = baseY - 46 + Math.sin(t * Math.PI) * (sagMax * 1.2 + sway);
      if (i === 0) this.bridgeGfx.moveTo(x, y);
      else this.bridgeGfx.lineTo(x, y);
    }
    this.bridgeGfx.strokePath();
  }

  private syncHandle(): void {
    if (window.game) {
      window.game.state.screen = 'title';
      window.game.state.level = 1;
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.elapsed += dt;

    // Gentle mesa drift
    this.mesas.tilePositionX += dt * 8;

    // Bird soaring gracefully in upper right twilight sky
    const w = this.scale.width;
    const h = this.scale.height;
    const birdX = ((this.elapsed * 55) % (w + 180)) - 90;
    const birdY = h * 0.16 + Math.sin(this.elapsed * 2.2) * 14;
    this.bird.setPosition(birdX, birdY);

    // Lantern pulse
    const pulse = 0.62 + Math.sin(this.elapsed * 3.1) * 0.14;
    for (const g of this.lanternGlows) {
      g.setAlpha(pulse);
    }

    // Fireflies
    for (const f of this.fireflies) {
      const fx = f.baseX * w + Math.sin(this.elapsed * f.speed + f.phase) * 28;
      const fy = f.baseY * h + Math.cos(this.elapsed * f.speed * 0.8 + f.phase) * 18;
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.elapsed * 2.5 + f.phase));
      f.sprite.setPosition(fx, fy).setAlpha(alpha).setScale(0.2 + alpha * 0.18);
    }
  }
}
