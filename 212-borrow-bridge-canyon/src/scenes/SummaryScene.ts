import Phaser from 'phaser';
import { audio } from '../audio';
import { sharedState } from '../state';
import { ShiftStats } from '../types';

export class SummaryScene extends Phaser.Scene {
  private stats!: ShiftStats;
  private bg!: Phaser.GameObjects.Image;
  private uiLayer!: Phaser.GameObjects.Container;
  private restarting = false;

  constructor() {
    super('SummaryScene');
  }

  init(data?: Partial<ShiftStats>): void {
    this.restarting = false;
    const d = data && typeof data === 'object' ? data : {};
    this.stats = {
      score: Number.isFinite(d.score) ? Number(d.score) : 0,
      ordersCompleted: Number.isFinite(d.ordersCompleted) ? Number(d.ordersCompleted) : 8,
      totalOrders: Number.isFinite(d.totalOrders) ? Number(d.totalOrders) : 8,
      starsEarned: Number.isFinite(d.starsEarned) ? Number(d.starsEarned) : 20,
      maxStars: Number.isFinite(d.maxStars) ? Number(d.maxStars) : 24,
      bestStreak: Number.isFinite(d.bestStreak) ? Number(d.bestStreak) : 0,
      borrowsPerformed: Number.isFinite(d.borrowsPerformed) ? Number(d.borrowsPerformed) : 0,
      mistakes: Number.isFinite(d.mistakes) ? Number(d.mistakes) : 0,
      mode: d.mode ?? sharedState.selectedMode ?? 'standard',
      isNewHighScore: Boolean(d.isNewHighScore),
    };
  }

  create(): void {
    this.restarting = false;
    audio.attach(this);
    sharedState.setScreen('gameover');
    audio.play('sfx_scale_chime', 0.75);

    this.bg = this.add.image(0, 0, 'depot_floor').setOrigin(0.5);
    this.uiLayer = this.add.container(0, 0);

    this.buildLayout();

    const onResize = () => {
      if (!this.scene.isActive('SummaryScene')) return;
      this.buildLayout();
    };
    this.scale.on('resize', onResize);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        this.playAgain();
      }
    };
    this.input.keyboard?.on('keydown', onKeyDown);

    this.events.once('shutdown', () => {
      this.restarting = false;
      this.scale.off('resize', onResize);
      this.input.keyboard?.off('keydown', onKeyDown);
    });
  }

  private buildLayout(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 480 || w < 720;

    const bgScale = Math.max(w / this.bg.width, h / this.bg.height);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);

    this.uiLayer.removeAll(true);

    const scrim = this.add.rectangle(w / 2, h / 2, w, h, 0x0b1520, 0.56);
    this.uiLayer.add(scrim);

    const cardW = Math.min(compact ? 540 : 620, w - 32);
    const cardH = Math.min(compact ? 330 : 460, h - 24);
    const cx = w / 2;
    const cy = h / 2;

    const g = this.add.graphics();
    g.fillStyle(0x09111a, 0.6).fillRoundedRect(cx - cardW / 2 + 6, cy - cardH / 2 + 8, cardW, cardH, 18);
    g.fillStyle(0x1f3a56, 0.97).fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
    g.lineStyle(4, 0xf5c45e, 1).strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
    g.fillStyle(0x253c52, 0.96).fillRoundedRect(cx - cardW / 2 + 10, cy - cardH / 2 + 10, cardW - 20, cardH - 20, 12);
    this.uiLayer.add(g);

    const topY = cy - cardH / 2 + (compact ? 44 : 62);
    const qm = this.add.image(cx - cardW / 2 + (compact ? 62 : 82), topY + 6, 'quartermaster').setScale(compact ? 0.28 : 0.38);
    this.uiLayer.add(qm);

    const headerX = cx - cardW / 2 + (compact ? 110 : 150);
    const title = this.add
      .text(headerX, topY - (compact ? 10 : 14), 'SHIFT COMPLETE!', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '26px' : '36px',
        color: '#ffe08a',
        stroke: '#0e1b29',
        strokeThickness: 5,
      })
      .setOrigin(0, 0.5);

    const subtitleText = this.stats.isNewHighScore
      ? 'NEW DEPOT HIGH SCORE! Outstanding regrouping!'
      : 'Every Alpine supply crate weighed and dispatched!';
    const subtitle = this.add
      .text(headerX, topY + (compact ? 18 : 24), subtitleText, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '13px' : '15px',
        color: '#d4e8fb',
      })
      .setOrigin(0, 0.5);
    this.uiLayer.add([title, subtitle]);

    // Stats grid (2 rows x 3 cols)
    const gridY = cy + (compact ? 4 : 6);
    const cells = [
      { label: 'FINAL SCORE', value: `${this.stats.score}` },
      { label: 'ORDERS SENT', value: `${this.stats.ordersCompleted} / ${this.stats.totalOrders}` },
      { label: 'STARS EARNED', value: `★ ${this.stats.starsEarned} / ${this.stats.maxStars}` },
      { label: 'BEST STREAK', value: `${this.stats.bestStreak}` },
      { label: 'BORROWS SPLIT', value: `${this.stats.borrowsPerformed}` },
      { label: 'HIGH SCORE', value: `${sharedState.save.highScore}` },
    ];

    const colW = Math.floor((cardW - 60) / 3);
    const rowH = compact ? 54 : 72;
    const startX = cx - colW;
    const startY = gridY - rowH / 2 - 6;

    cells.forEach((cell, i) => {
      const col = i % 3;
      const row = Math.floor(i / 3);
      const bx = startX + col * colW;
      const by = startY + row * (rowH + 10);

      const box = this.add.graphics();
      box
        .fillStyle(0x162738, 0.95)
        .fillRoundedRect(bx - colW / 2 + 5, by - rowH / 2, colW - 10, rowH, 10);
      box
        .lineStyle(2, 0x456b8e, 1)
        .strokeRoundedRect(bx - colW / 2 + 5, by - rowH / 2, colW - 10, rowH, 10);

      const lTxt = this.add
        .text(bx, by - (compact ? 12 : 16), cell.label, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: compact ? '10px' : '12px',
          color: '#8db7de',
        })
        .setOrigin(0.5);

      const vTxt = this.add
        .text(bx, by + (compact ? 10 : 12), cell.value, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '17px' : '22px',
          color: i === 0 || i === 2 ? '#ffd269' : '#ffffff',
        })
        .setOrigin(0.5);

      this.uiLayer.add([box, lTxt, vTxt]);
    });

    // Buttons: PLAY AGAIN + TITLE
    const btnY = cy + cardH / 2 - (compact ? 42 : 56);
    const btnW = compact ? 180 : 210;
    const btnH = compact ? 46 : 54;

    const againBtn = this.makeButton(cx - btnW / 2 - 12, btnY, btnW, btnH, '▶  PLAY AGAIN', 0xe89b3c, 0xffe09e, '#1b1207', () =>
      this.playAgain()
    );
    const titleBtn = this.makeButton(cx + btnW / 2 + 12, btnY, btnW, btnH, 'TITLE MENU', 0x2a4b6c, 0x73a9db, '#ffffff', () => {
      if (this.restarting) return;
      this.restarting = true;
      audio.play('sfx_tick', 0.6);
      this.scene.start('TitleScene');
    });
    this.uiLayer.add([againBtn, titleBtn]);
  }

  private makeButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    fill: number,
    stroke: number,
    textColor: string,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(fill, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 12);
    g.lineStyle(3, stroke, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, 12);

    const t = this.add
      .text(0, 0, label, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '18px',
        color: textColor,
      })
      .setOrigin(0.5);

    const hit = this.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
    hit.on('pointerover', () => c.setScale(1.03));
    hit.on('pointerout', () => c.setScale(1.0));
    hit.on('pointerdown', onClick);

    c.add([g, t, hit]);
    return c;
  }

  private playAgain(): void {
    if (this.restarting) return;
    this.restarting = true;
    audio.play('sfx_col_lock', 0.7);
    this.scene.start('WorkshopScene', { mode: this.stats.mode });
  }
}
