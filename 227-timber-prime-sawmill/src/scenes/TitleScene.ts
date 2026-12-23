import Phaser from 'phaser';
import { sawmillAudio } from '../audio/sawmillAudio';
import { getSaveData } from '../storage';

export class TitleScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private vignette!: Phaser.GameObjects.Rectangle;
  private gantryPreview!: Phaser.GameObjects.Image;
  private bladeL!: Phaser.GameObjects.Image;
  private bladeR!: Phaser.GameObjects.Image;
  private sampleLog!: Phaser.GameObjects.Container;
  private samplePrime!: Phaser.GameObjects.Container;
  private titleGroup!: Phaser.GameObjects.Container;
  private startBtn!: Phaser.GameObjects.Container;
  private dustEmitter?: Phaser.GameObjects.Particles.ParticleEmitter;
  private starting = false;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public init(): void {
    this.starting = false;
  }

  public create(): void {
    const { width, height } = this.scale;

    this.bg = this.add.image(width / 2, height / 2, 'sawmill_bg').setDepth(0);
    this.vignette = this.add
      .rectangle(width / 2, height / 2, width, height, 0x1a0e06, 0.42)
      .setDepth(1);

    // Live animated sawmill machinery in the background
    this.bladeL = this.add.image(0, 0, 'sawblade').setDepth(2);
    this.bladeR = this.add.image(0, 0, 'sawblade').setDepth(2);
    this.gantryPreview = this.add.image(0, 0, 'gantry_splitter').setDepth(3);

    // Decorative floating logs on left and right
    this.sampleLog = this.createPreviewLog('log_composite', '24', '#fff5dc');
    this.sampleLog.setDepth(4);
    this.samplePrime = this.createPreviewLog('log_prime', '7', '#a8ffce');
    this.samplePrime.setDepth(4);

    // Ambient sunlit sawdust motes
    this.dustEmitter = this.add.particles(0, 0, 'sawdust_p', {
      x: { min: 0, max: Math.max(width, 1280) },
      y: { min: 0, max: Math.max(height, 720) },
      speedX: { min: -12, max: 18 },
      speedY: { min: 8, max: 22 },
      scale: { start: 0.45, end: 0.1 },
      alpha: { start: 0.55, end: 0 },
      lifespan: 4500,
      frequency: 140,
      quantity: 1,
    });
    this.dustEmitter.setDepth(5);

    this.buildTitleUI();
    this.layout(width, height);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);

    // Keyboard start
    const onKeyDown = (ev: KeyboardEvent) => {
      if (ev.code === 'Enter' || ev.code === 'Space') {
        this.startShift();
      }
    };
    this.input.keyboard?.on('keydown', onKeyDown);

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      this.input.keyboard?.off('keydown', onKeyDown);
    });

    this.syncHandle();
  }

  private createPreviewLog(texture: string, label: string, color: string): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const img = this.add.image(0, 0, texture).setScale(0.32);
    const txt = this.add
      .text(texture === 'log_composite' ? -10 : 0, texture === 'log_composite' ? 10 : 0, label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '36px',
        color,
        stroke: '#241208',
        strokeThickness: 6,
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5);
    c.add([img, txt]);
    return c;
  }

  private buildTitleUI(): void {
    const save = getSaveData();
    this.titleGroup = this.add.container(0, 0).setDepth(10);

    // Timber plaque backdrop
    const plaque = this.add.graphics();
    plaque.fillStyle(0x2a180d, 0.92);
    plaque.fillRoundedRect(-320, -160, 640, 316, 20);
    plaque.lineStyle(5, 0xc78946, 1);
    plaque.strokeRoundedRect(-320, -160, 640, 316, 20);
    plaque.lineStyle(2, 0x3ee089, 0.75);
    plaque.strokeRoundedRect(-308, -148, 616, 292, 14);

    const gradeBadgeBg = this.add.graphics();
    gradeBadgeBg.fillStyle(0x165e3d, 1);
    gradeBadgeBg.fillRoundedRect(-150, -140, 300, 30, 15);
    gradeBadgeBg.lineStyle(2, 0x5effa8, 0.9);
    gradeBadgeBg.strokeRoundedRect(-150, -140, 300, 30, 15);

    const gradeBadge = this.add
      .text(0, -125, 'GRADE 4 MATH • FACTOR TREES', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#d8ffe9',
      })
      .setOrigin(0.5);

    const titleText = this.add
      .text(0, -48, 'TIMBER PRIME\nSAWMILL', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '54px',
        color: '#ffdf9e',
        stroke: '#241208',
        strokeThickness: 9,
        align: 'center',
        lineSpacing: -4,
        padding: { x: 10, y: 6 },
      })
      .setOrigin(0.5);

    const subtitle = this.add
      .text(0, 44, 'Split composite logs into factor pairs until every branch ends\nin glowing emerald prime billets!', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '17px',
        color: '#f2dec4',
        align: 'center',
        lineSpacing: 4,
      })
      .setOrigin(0.5);

    const bestStr =
      save.bestScore > 0
        ? `Best Score: ${save.bestScore}  •  Highest Shift: ${save.highestShift}`
        : 'Drag or tap logs into the Twin-Blade Saw • Pull lever if jammed!';
    const statsLine = this.add
      .text(0, 102, bestStr, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#80f5b5',
      })
      .setOrigin(0.5);

    this.titleGroup.add([plaque, gradeBadgeBg, gradeBadge, titleText, subtitle, statsLine]);

    // Primary Start CTA button
    this.startBtn = this.add.container(0, 0).setDepth(12);
    const btnBg = this.add.graphics();
    const drawBtn = (hover: boolean) => {
      btnBg.clear();
      btnBg.fillStyle(hover ? 0x26b86f : 0x1c9658, 1);
      btnBg.fillRoundedRect(-135, -30, 270, 60, 14);
      btnBg.lineStyle(4, hover ? 0xa3ffd0 : 0x5bf0a5, 1);
      btnBg.strokeRoundedRect(-135, -30, 270, 60, 14);
    };
    drawBtn(false);

    const btnText = this.add
      .text(0, 0, 'START SHIFT', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '30px',
        color: '#ffffff',
        stroke: '#0e3d24',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.startBtn.add([btnBg, btnText]);
    this.startBtn.setSize(270, 60);
    this.startBtn.setInteractive({ useHandCursor: true });

    this.startBtn.on('pointerover', () => {
      drawBtn(true);
      this.startBtn.setScale(this.startBtn.scaleX * 1.04);
    });
    this.startBtn.on('pointerout', () => {
      drawBtn(false);
      this.layout(this.scale.width, this.scale.height);
    });
    this.startBtn.on('pointerdown', () => {
      this.startShift();
    });

    // Subtle idle pulse on start button
    this.tweens.add({
      targets: btnText,
      scaleX: 1.04,
      scaleY: 1.04,
      duration: 900,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  private layout(w: number, h: number): void {
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
    this.vignette.setPosition(w / 2, h / 2).setSize(w, h);

    const compact = h < 480 || w < 700;
    const uiScale = compact ? Math.min(w / 820, h / 430) * 0.92 : Math.min(1, w / 920, h / 650);

    // Background gantry silhouette behind plaque
    const gantryScale = Math.min(w / 1000, h / 600) * 0.65;
    const gx = w * 0.5;
    const gy = h * 0.84;
    this.gantryPreview.setPosition(gx, gy).setScale(gantryScale).setAlpha(0.75);
    this.bladeL.setPosition(gx - 38 * gantryScale, gy + 30 * gantryScale).setScale(gantryScale * 0.48).setAlpha(0.75);
    this.bladeR.setPosition(gx + 38 * gantryScale, gy + 30 * gantryScale).setScale(gantryScale * 0.48).setAlpha(0.75);

    this.sampleLog.setPosition(w * 0.14, h * 0.72).setScale(uiScale * 0.95).setAngle(-6);
    this.samplePrime.setPosition(w * 0.86, h * 0.72).setScale(uiScale * 0.95).setAngle(6);

    this.titleGroup.setPosition(w / 2, h * (compact ? 0.42 : 0.43)).setScale(uiScale);
    this.startBtn.setPosition(w / 2, h * (compact ? 0.82 : 0.78)).setScale(Math.max(0.78, uiScale));
  }

  public startShift(): void {
    if (this.starting) return;
    this.starting = true;
    sawmillAudio.unlockAndStart();
    sawmillAudio.playClick();
    this.scene.start('SawmillScene');
  }

  public update(_time: number, delta: number): void {
    const dt = delta / 1000;
    this.bladeL.rotation += dt * 3.8;
    this.bladeR.rotation -= dt * 3.8;
    this.sampleLog.y += Math.sin(_time * 0.0025) * 0.12;
    this.samplePrime.y += Math.cos(_time * 0.0028) * 0.12;
  }

  private syncHandle(): void {
    const save = getSaveData();
    if (window.game) {
      window.game.state.screen = 'title';
      window.game.state.bestScore = save.bestScore;
      window.game.startPlay = () => this.startShift();
    }
  }
}
