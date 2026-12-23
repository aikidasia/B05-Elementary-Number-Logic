import Phaser from 'phaser';
import { bazaarAudio } from '../audio';
import { PALETTE } from '../data';
import { formatDollarFull } from '../math';
import { getSave } from '../storage';
import type { GameMode } from '../types';

export class TitleScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private awning!: Phaser.GameObjects.Image;
  private bannerL!: Phaser.GameObjects.Image;
  private bannerR!: Phaser.GameObjects.Image;
  private tray!: Phaser.GameObjects.Image;
  private tipJar!: Phaser.GameObjects.Image;
  private demoCoins: Phaser.GameObjects.Image[] = [];
  private uiRoot!: Phaser.GameObjects.Container;
  private muteBtnText!: Phaser.GameObjects.Text;
  private starting = false;
  private elapsed = 0;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public init(): void {
    this.starting = false;
    this.elapsed = 0;
    this.demoCoins = [];
  }

  public create(): void {
    this.bg = this.add.image(0, 0, 'market_counter').setOrigin(0.5);
    this.awning = this.add.image(0, 0, 'awning_valance').setOrigin(0.5, 0);
    this.bannerL = this.add.image(0, 0, 'banners_prop').setOrigin(0.5, 0);
    this.bannerR = this.add.image(0, 0, 'banners_prop').setOrigin(0.5, 0);
    this.tray = this.add.image(0, 0, 'brass_tray').setOrigin(0.5);
    this.tipJar = this.add.image(0, 0, 'tip_jar').setOrigin(0.5);

    // Decorative coins glistening on the brass tray on the live title counter
    const frames = [3, 2, 1, 0];
    for (let i = 0; i < frames.length; i++) {
      const c = this.add.image(0, 0, 'coins_sheet', frames[i]).setOrigin(0.5);
      this.demoCoins.push(c);
    }

    this.uiRoot = this.add.container(0, 0).setDepth(20);
    this.buildUi();
    this.layout(this.scale.width, this.scale.height);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);

    // Keyboard quick-start
    const onEnter = () => this.launchMode('rush');
    this.input.keyboard?.on('keydown-ENTER', onEnter);
    this.input.keyboard?.on('keydown-SPACE', onEnter);

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      this.input.keyboard?.off('keydown-ENTER', onEnter);
      this.input.keyboard?.off('keydown-SPACE', onEnter);
    });

    this.syncHandle();
  }

  private buildUi(): void {
    this.uiRoot.removeAll(true);
    const save = getSave();
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 460 || w < 700;

    // Warm dark vignette wash behind title sign so text pops cleanly
    const scrim = this.add.graphics();
    scrim.fillStyle(0x2a160a, 0.36);
    scrim.fillRect(0, 0, w, h);
    this.uiRoot.add(scrim);

    // Wooden signboard panel
    const panelW = Math.min(w - 36, compact ? 540 : 620);
    const panelH = Math.min(h - 32, compact ? 275 : 370);
    const cx = w / 2;
    const cy = h / 2 + (compact ? 10 : 8);

    const card = this.add.graphics();
    // Drop shadow
    card.fillStyle(0x1b0d05, 0.5);
    card.fillRoundedRect(cx - panelW / 2 + 6, cy - panelH / 2 + 8, panelW, panelH, 22);
    // Warm parchment face
    card.fillStyle(PALETTE.parchment, 0.97);
    card.fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 22);
    // Rich wooden frame
    card.lineStyle(6, PALETTE.woodMid, 1);
    card.strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 22);
    card.lineStyle(2, PALETTE.saffron, 0.85);
    card.strokeRoundedRect(cx - panelW / 2 + 8, cy - panelH / 2 + 8, panelW - 16, panelH - 16, 16);
    this.uiRoot.add(card);

    // Title
    const titleSize = compact ? 36 : 52;
    const title = this.add
      .text(cx, cy - panelH * 0.30, 'BAZAAR COIN RUSH', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: `${titleSize}px`,
        color: '#8f2e1b',
        stroke: '#fff7e6',
        strokeThickness: 6,
      })
      .setOrigin(0.5);
    this.uiRoot.add(title);

    const subtitle = this.add
      .text(
        cx,
        cy - panelH * 0.14,
        'Count customer coins & return exact change on the brass tray!',
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '14px' : '17px',
          color: PALETTE.mutedInk,
          align: 'center',
          wordWrap: { width: panelW - 48 },
        }
      )
      .setOrigin(0.5);
    this.uiRoot.add(subtitle);

    // Mode Buttons side by side
    const btnW = Math.min(240, (panelW - 60) / 2);
    const btnH = compact ? 76 : 92;
    const btnY = cy + panelH * 0.11;
    const gap = 18;

    this.createModeButton(
      cx - btnW / 2 - gap / 2,
      btnY,
      btnW,
      btnH,
      'RUSH MODE',
      'Timed · Combos & Tips',
      PALETTE.terracotta,
      PALETTE.terracottaDark,
      () => this.launchMode('rush'),
      compact
    );

    this.createModeButton(
      cx + btnW / 2 + gap / 2,
      btnY,
      btnW,
      btnH,
      'RELAXED MODE',
      'No Timer · Practice Pace',
      PALETTE.teal,
      PALETTE.tealDark,
      () => this.launchMode('relaxed'),
      compact
    );

    // Footer tip / high score ribbon
    const isTouch = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
    const hintStr = isTouch
      ? 'Tap or drag coins onto the tray · Total stays hidden until Submit!'
      : 'Drag or click coins onto the tray · Keys 1–5 & Enter · Total stays hidden!';
    const footerText =
      save.highScore > 0 || save.tipBankCents > 0
        ? `Best Score: ${save.highScore}   ·   Tip Jar: ${formatDollarFull(save.tipBankCents)}`
        : hintStr;

    const footer = this.add
      .text(cx, cy + panelH * 0.37, footerText, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '12px' : '14px',
        color: PALETTE.mutedInk,
        align: 'center',
        wordWrap: { width: panelW - 40 },
      })
      .setOrigin(0.5);
    this.uiRoot.add(footer);

    // Top-right Mute button (44x44+ tap target)
    const muteX = w - 38;
    const muteY = 32;
    const muteBg = this.add.graphics();
    muteBg.fillStyle(PALETTE.woodDark, 0.9).fillRoundedRect(muteX - 24, muteY - 22, 48, 44, 12);
    muteBg.lineStyle(2, PALETTE.saffron, 0.9).strokeRoundedRect(muteX - 24, muteY - 22, 48, 44, 12);
    this.uiRoot.add(muteBg);

    this.muteBtnText = this.add
      .text(muteX, muteY, bazaarAudio.isMuted() ? '🔇' : '🔊', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '20px',
        color: PALETTE.creamText,
      })
      .setOrigin(0.5);
    this.uiRoot.add(this.muteBtnText);

    const muteZone = this.add
      .zone(muteX, muteY, 52, 48)
      .setInteractive({ useHandCursor: true });
    muteZone.on('pointerdown', () => {
      bazaarAudio.unlockAndStartBgm();
      const muted = bazaarAudio.toggleMute();
      this.muteBtnText.setText(muted ? '🔇' : '🔊');
    });
    this.uiRoot.add(muteZone);
  }

  private createModeButton(
    x: number,
    y: number,
    w: number,
    h: number,
    title: string,
    sub: string,
    fillHex: number,
    borderHex: number,
    onClick: () => void,
    compact: boolean
  ): void {
    const container = this.add.container(x, y);
    const g = this.add.graphics();
    const draw = (hover: boolean) => {
      g.clear();
      g.fillStyle(0x211108, 0.35).fillRoundedRect(-w / 2 + 3, -h / 2 + 5, w, h, 16);
      g.fillStyle(fillHex, hover ? 1 : 0.96).fillRoundedRect(-w / 2, -h / 2, w, h, 16);
      g.lineStyle(3, hover ? PALETTE.saffronBright : borderHex, 1).strokeRoundedRect(
        -w / 2,
        -h / 2,
        w,
        h,
        16
      );
    };
    draw(false);

    const t1 = this.add
      .text(0, -h * 0.14, title, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '20px' : '24px',
        color: '#fff9eb',
        stroke: '#2c170b',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    const t2 = this.add
      .text(0, h * 0.22, sub, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '12px' : '13px',
        color: '#ffefc9',
      })
      .setOrigin(0.5);

    const hit = this.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
    hit.on('pointerover', () => {
      draw(true);
      this.tweens.add({ targets: container, scale: 1.03, duration: 90 });
    });
    hit.on('pointerout', () => {
      draw(false);
      this.tweens.add({ targets: container, scale: 1, duration: 90 });
    });
    hit.on('pointerdown', () => {
      bazaarAudio.unlockAndStartBgm();
      bazaarAudio.playClick();
      onClick();
    });

    container.add([g, t1, t2, hit]);
    this.uiRoot.add(container);
  }

  public launchMode(mode: GameMode): void {
    if (this.starting) return;
    this.starting = true;
    bazaarAudio.unlockAndStartBgm();
    this.scene.start('MarketScene', { mode });
  }

  private layout(w: number, h: number): void {
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);

    const awningScale = Math.max(w / 504, (h * 0.18) / 200);
    this.awning.setPosition(w / 2, -16).setScale(awningScale * 1.04, Math.min(0.65, awningScale * 0.55));

    const bScale = Math.min(0.8, w / 1100);
    this.bannerL.setPosition(w * 0.22, Math.max(12, h * 0.04)).setScale(bScale);
    this.bannerR.setPosition(w * 0.78, Math.max(12, h * 0.04)).setScale(bScale);

    const traySize = Math.min(w * 0.34, h * 0.44);
    this.tray.setPosition(w * 0.5, h * 0.58).setScale(traySize / 512).setAlpha(0.95);
    this.tipJar.setPosition(w * 0.14, h * 0.62).setScale((traySize * 0.48) / 256);

    const offsets = [
      [-0.22, -0.14],
      [0.18, -0.16],
      [-0.14, 0.16],
      [0.2, 0.12],
    ];
    this.demoCoins.forEach((c, i) => {
      const [ox, oy] = offsets[i];
      c.setPosition(this.tray.x + ox * traySize, this.tray.y + oy * traySize);
      c.setScale((traySize * 0.24) / 512);
    });

    this.buildUi();
  }

  public update(_time: number, delta: number): void {
    this.elapsed += delta * 0.001;
    // Gentle breeze sway on bunting banners
    this.bannerL.setRotation(Math.sin(this.elapsed * 1.6) * 0.03);
    this.bannerR.setRotation(Math.cos(this.elapsed * 1.5) * 0.03);
    this.syncHandle();
  }

  private syncHandle(): void {
    const save = getSave();
    window.game = {
      state: {
        screen: 'title',
        mode: 'rush',
        score: 0,
        lives: 3,
        streak: 0,
        bestStreak: 0,
        customersServed: 0,
        tipBankCents: save.tipBankCents,
        event: 'none',
        orderPriceCents: 0,
        orderPaidCents: 0,
        changeOwedCents: 0,
        trayCount: 0,
        trayTotalHidden: true,
        lastSubmittedTotal: null,
        constraintLabel: '',
        shopOpen: false,
        upgrades: { ...save.upgrades },
        player: { x: Math.round(this.scale.width / 2), y: Math.round(this.scale.height / 2) },
      },
      sim: (seconds: number) => {
        this.elapsed += seconds;
      },
      pause: () => this.scene.pause(),
      resume: () => this.scene.resume(),
      startMode: (mode: GameMode) => this.launchMode(mode),
    };
  }
}
