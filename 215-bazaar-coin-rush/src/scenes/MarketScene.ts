import Phaser from 'phaser';
import { registerAutoSave } from '@pillowfort/web-kit/platform';
import { bazaarAudio } from '../audio';
import { DENOM_BY_ID, DENOMINATIONS, PALETTE, UPGRADES } from '../data';
import {
  emptyTrayCounts,
  formatCents,
  formatDollarFull,
  generateOrder,
  totalTrayCents,
  validateTray,
} from '../math';
import { getSave, persistSave } from '../storage';
import type {
  CustomerOrder,
  DenominationId,
  GameMode,
  MarketEventType,
  TrayCounts,
  UpgradeId,
  UpgradeState,
  ValidationResult,
} from '../types';

interface TrayPiece {
  id: DenominationId;
  sprite: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Ellipse;
  relX: number; // normalized offset from tray center (-1..1)
  relY: number;
}

interface DrawerSlotVisual {
  id: DenominationId;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  icon: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  outBadge: Phaser.GameObjects.Container;
  hitZone: Phaser.GameObjects.Zone;
}

export class MarketScene extends Phaser.Scene {
  // Run state
  private mode: GameMode = 'rush';
  private score = 0;
  private lives = 3;
  private streak = 0;
  private bestStreak = 0;
  private customersServed = 0;
  private waveTarget = 6;
  private waveNumber = 1;
  private orderIndex = 0;
  private tipBankCents = 0;
  private runTipsEarned = 0;
  private upgrades: UpgradeState = { banners: 0, tray_polish: 0, coin_slots: 0 };

  private currentOrder!: CustomerOrder;
  private activeEvent: MarketEventType = 'none';
  private timeRemaining = 30;
  private orderDuration = 30;
  private trayPieces: TrayPiece[] = [];
  private trayTotalHidden = true;
  private lastSubmittedTotal: number | null = null;
  private awaitingNextCustomer = false;
  private shopOpen = false;
  private roundOver = false;
  private roundWon = false;

  // Layout geometry
  private trayX = 640;
  private trayY = 400;
  private trayRadius = 120;
  private coinBaseSize = 66;

  // World & UI references
  private bg!: Phaser.GameObjects.Image;
  private awning!: Phaser.GameObjects.Image;
  private bannerLeft!: Phaser.GameObjects.Image;
  private bannerRight!: Phaser.GameObjects.Image;
  private rainOverlay!: Phaser.GameObjects.Graphics;
  private rainDrops: { x: number; y: number; len: number; speed: number }[] = [];
  private musicNotes: { text: Phaser.GameObjects.Text; vx: number; vy: number; life: number }[] = [];
  private noteTimer = 0;
  private glintTimer = 0;

  // Customer & Order UI
  private customerContainer!: Phaser.GameObjects.Container;
  private customerPortrait!: Phaser.GameObjects.Image;
  private speechBg!: Phaser.GameObjects.Graphics;
  private itemIcon!: Phaser.GameObjects.Image;
  private itemTitleText!: Phaser.GameObjects.Text;
  private priceText!: Phaser.GameObjects.Text;
  private paidLabelText!: Phaser.GameObjects.Text;
  private paymentSprites: Phaser.GameObjects.Image[] = [];
  private constraintBg!: Phaser.GameObjects.Graphics;
  private constraintText!: Phaser.GameObjects.Text;
  private timerTrack!: Phaser.GameObjects.Graphics;
  private timerFill!: Phaser.GameObjects.Graphics;
  private timerLabel!: Phaser.GameObjects.Text;

  // Counter centerpiece: Brass tray, Tip Jar, Action buttons
  private trayShadow!: Phaser.GameObjects.Ellipse;
  private traySprite!: Phaser.GameObjects.Image;
  private trayGlow!: Phaser.GameObjects.Graphics;
  private trayTotalPlaque!: Phaser.GameObjects.Container;
  private trayTotalBg!: Phaser.GameObjects.Graphics;
  private trayTotalText!: Phaser.GameObjects.Text;

  private tipJarContainer!: Phaser.GameObjects.Container;
  private tipJarSprite!: Phaser.GameObjects.Image;
  private tipAmountText!: Phaser.GameObjects.Text;
  private tipShopBadge!: Phaser.GameObjects.Text;

  private submitBtn!: Phaser.GameObjects.Container;
  private clearBtn!: Phaser.GameObjects.Container;

  // Feedback banner
  private feedbackContainer!: Phaser.GameObjects.Container;
  private feedbackBg!: Phaser.GameObjects.Graphics;
  private feedbackTitle!: Phaser.GameObjects.Text;
  private feedbackDetail!: Phaser.GameObjects.Text;

  // Bottom cash drawer
  private drawerFrame!: Phaser.GameObjects.Graphics;
  private drawerSlots: DrawerSlotVisual[] = [];

  // Top HUD
  private hudContainer!: Phaser.GameObjects.Container;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudStreakText!: Phaser.GameObjects.Text;
  private hudLivesText!: Phaser.GameObjects.Text;
  private hudEventPill!: Phaser.GameObjects.Container;
  private hudEventBg!: Phaser.GameObjects.Graphics;
  private hudEventText!: Phaser.GameObjects.Text;
  private muteText!: Phaser.GameObjects.Text;
  private shopBtnBadge!: Phaser.GameObjects.Arc;

  // Modals
  private modalContainer!: Phaser.GameObjects.Container;

  // Dragging state
  private dragSource:
    | { kind: 'drawer'; id: DenominationId; startX: number; startY: number }
    | { kind: 'tray'; piece: TrayPiece; startX: number; startY: number }
    | null = null;
  private dragGhost: Phaser.GameObjects.Image | null = null;
  private dragMoved = false;

  private autoSaveUnsub: (() => void) | null = null;

  constructor() {
    super({ key: 'MarketScene' });
  }

  public init(data?: { mode?: GameMode }): void {
    this.mode = data?.mode ?? 'rush';
    const save = getSave();
    this.score = 0;
    this.lives = 3;
    this.streak = 0;
    this.bestStreak = 0;
    this.customersServed = 0;
    this.waveNumber = 1;
    this.orderIndex = 0;
    this.tipBankCents = save.tipBankCents;
    this.runTipsEarned = 0;
    this.upgrades = { ...save.upgrades };

    this.activeEvent = 'none';
    this.trayPieces = [];
    this.trayTotalHidden = true;
    this.lastSubmittedTotal = null;
    this.awaitingNextCustomer = false;
    this.shopOpen = false;
    this.roundOver = false;
    this.roundWon = false;
    this.dragSource = null;
    this.dragGhost = null;
    this.dragMoved = false;
    this.rainDrops = [];
    this.musicNotes = [];
    this.drawerSlots = [];
    this.paymentSprites = [];
  }

  public create(): void {
    bazaarAudio.unlockAndStartBgm();

    // 1. Background & stall architecture
    this.bg = this.add.image(0, 0, 'market_counter').setOrigin(0.5).setDepth(0);
    this.rainOverlay = this.add.graphics().setDepth(4);
    this.awning = this.add.image(0, 0, 'awning_valance').setOrigin(0.5, 0).setDepth(5);
    this.bannerLeft = this.add.image(0, 0, 'banners_prop').setOrigin(0.5, 0).setDepth(6);
    this.bannerRight = this.add.image(0, 0, 'banners_prop').setOrigin(0.5, 0).setDepth(6);

    // 2. Brass Tray centerpiece
    this.trayShadow = this.add.ellipse(0, 0, 220, 200, 0x1a0c04, 0.38).setDepth(8);
    this.trayGlow = this.add.graphics().setDepth(9);
    this.traySprite = this.add.image(0, 0, 'brass_tray').setOrigin(0.5).setDepth(10);

    // Hidden Total Plaque
    this.trayTotalPlaque = this.add.container(0, 0).setDepth(26);
    this.trayTotalBg = this.add.graphics();
    this.trayTotalText = this.add
      .text(0, 0, 'Tray Total: ???', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#fff6df',
      })
      .setOrigin(0.5);
    this.trayTotalPlaque.add([this.trayTotalBg, this.trayTotalText]);

    // 3. Tip Jar (left of tray)
    this.tipJarContainer = this.add.container(0, 0).setDepth(15);
    this.tipJarSprite = this.add.image(0, 0, 'tip_jar').setOrigin(0.5);
    this.tipAmountText = this.add
      .text(0, 44, '$0.00', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#ffd76b',
        stroke: '#2e180c',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.tipShopBadge = this.add
      .text(0, 64, 'TIP JAR · SHOP', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '12px',
        color: '#fff5e0',
        backgroundColor: '#5c3721',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5);
    const tipHit = this.add.zone(0, 10, 120, 140).setInteractive({ useHandCursor: true });
    tipHit.on('pointerdown', () => {
      if (this.roundOver) return;
      bazaarAudio.playClick();
      this.toggleShop(true);
    });
    this.tipJarContainer.add([this.tipJarSprite, this.tipAmountText, this.tipShopBadge, tipHit]);

    // 4. Customer & Speech Bubble
    this.customerContainer = this.add.container(0, 0).setDepth(12);
    this.customerPortrait = this.add.image(0, 0, 'customers_sheet', 0).setOrigin(0.5);
    this.speechBg = this.add.graphics();
    this.itemIcon = this.add.image(0, 0, 'goods_sheet', 0).setOrigin(0.5);
    this.itemTitleText = this.add
      .text(0, 0, 'Spice Pouch', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '22px',
        color: PALETTE.inkText,
      })
      .setOrigin(0, 0.5);
    this.priceText = this.add
      .text(0, 0, 'Price: 65¢', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#a8341c',
      })
      .setOrigin(0, 0.5);
    this.paidLabelText = this.add
      .text(0, 0, 'Paid: $1.00', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#1e6f73',
      })
      .setOrigin(0, 0.5);
    this.constraintBg = this.add.graphics();
    this.constraintText = this.add
      .text(0, 0, 'Fewest Coins', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#fff9eb',
      })
      .setOrigin(0.5);
    this.timerTrack = this.add.graphics();
    this.timerFill = this.add.graphics();
    this.timerLabel = this.add
      .text(0, 0, '30s', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '12px',
        color: '#fff9eb',
      })
      .setOrigin(0.5);

    this.customerContainer.add([
      this.customerPortrait,
      this.speechBg,
      this.itemIcon,
      this.itemTitleText,
      this.priceText,
      this.paidLabelText,
      this.constraintBg,
      this.constraintText,
      this.timerTrack,
      this.timerFill,
      this.timerLabel,
    ]);

    // 5. Action Buttons (Submit & Clear)
    this.submitBtn = this.createActionButton(
      'SUBMIT\nCHANGE',
      PALETTE.sage,
      0x26542f,
      () => this.submitTray()
    );
    this.clearBtn = this.createActionButton(
      'CLEAR\nTRAY',
      PALETTE.terracotta,
      PALETTE.terracottaDark,
      () => {
        bazaarAudio.playClick();
        this.clearTray();
      }
    );

    // 6. Cash Register Drawer
    this.drawerFrame = this.add.graphics().setDepth(14);
    this.buildDrawerSlots();

    // 7. Feedback Toast Banner
    this.feedbackContainer = this.add.container(0, 0).setDepth(35).setAlpha(0);
    this.feedbackBg = this.add.graphics();
    this.feedbackTitle = this.add
      .text(0, -11, '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#fff9eb',
      })
      .setOrigin(0.5);
    this.feedbackDetail = this.add
      .text(0, 12, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#fff3d6',
      })
      .setOrigin(0.5);
    this.feedbackContainer.add([this.feedbackBg, this.feedbackTitle, this.feedbackDetail]);

    // 8. Top HUD
    this.hudContainer = this.add.container(0, 0).setDepth(40);
    this.buildTopHud();

    // 9. Modal Layer (Upgrades Shop & Round Summary)
    this.modalContainer = this.add.container(0, 0).setDepth(60).setVisible(false);

    // 10. Pointer drag handlers & Keyboard shortcuts
    this.setupGlobalInput();

    // 11. Layout & start first customer!
    this.initRainDrops();
    this.layout(this.scale.width, this.scale.height);
    this.spawnNextCustomer();

    const onResize = (size: Phaser.Structs.Size) => {
      this.layout(size.width, size.height);
      if (this.shopOpen) this.renderShopModal();
      if (this.roundOver) this.renderSummaryModal();
    };
    this.scale.on('resize', onResize);

    // Register auto-save
    this.autoSaveUnsub = registerAutoSave(
      () => ({
        bazaar_coin_rush_save_v1: {
          schemaVersion: 1,
          highScore: Math.max(getSave().highScore, this.score),
          totalServed: getSave().totalServed + this.customersServed,
          tipBankCents: this.tipBankCents,
          upgrades: { ...this.upgrades },
        },
      }),
      { intervalMs: 12000 }
    );

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      bazaarAudio.setRain(false);
      this.autoSaveUnsub?.();
      this.autoSaveUnsub = null;
      this.clearKeyboardListeners();
    });

    this.syncHandle();
  }

  private createActionButton(
    label: string,
    fillHex: number,
    borderHex: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0).setDepth(22);
    const bg = this.add.graphics();
    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '19px',
        color: '#fff9eb',
        align: 'center',
        stroke: '#26140a',
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    const hit = this.add.zone(0, 0, 140, 62).setInteractive({ useHandCursor: true });

    const draw = (w: number, h: number, hover: boolean) => {
      bg.clear();
      bg.fillStyle(0x1f0f07, 0.38).fillRoundedRect(-w / 2 + 3, -h / 2 + 4, w, h, 14);
      bg.fillStyle(fillHex, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 14);
      bg.lineStyle(3, hover ? PALETTE.saffronBright : borderHex, 1).strokeRoundedRect(
        -w / 2,
        -h / 2,
        w,
        h,
        14
      );
      hit.setSize(w, h);
    };

    c.setData('drawFn', draw);
    c.setData('textObj', txt);
    c.setData('size', { w: 148, h: 64 });
    draw(148, 64, false);

    hit.on('pointerover', () => {
      const sz = c.getData('size') as { w: number; h: number };
      draw(sz.w, sz.h, true);
      this.tweens.add({ targets: c, scale: 1.04, duration: 80 });
    });
    hit.on('pointerout', () => {
      const sz = c.getData('size') as { w: number; h: number };
      draw(sz.w, sz.h, false);
      this.tweens.add({ targets: c, scale: 1, duration: 80 });
    });
    hit.on('pointerdown', () => {
      if (this.shopOpen || this.roundOver) return;
      bazaarAudio.unlockAndStartBgm();
      this.tweens.add({ targets: c, scale: 0.95, duration: 60, yoyo: true });
      onClick();
    });

    c.add([bg, txt, hit]);
    return c;
  }

  private buildDrawerSlots(): void {
    const isTouch = window.matchMedia?.('(pointer: coarse)')?.matches ?? false;
    for (const def of DENOMINATIONS) {
      const container = this.add.container(0, 0).setDepth(18);
      const bg = this.add.graphics();
      const icon = this.add
        .image(0, -10, def.textureKey, def.frame)
        .setOrigin(0.5);
      const label = this.add
        .text(0, 32, isTouch ? def.shortLabel : `${def.shortLabel} [${def.keyHint}]`, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '16px',
          color: '#fff6df',
          stroke: '#29150a',
          strokeThickness: 3,
        })
        .setOrigin(0.5);

      // "OUT" ribbon for low-register constraints
      const outBadge = this.add.container(0, -8).setVisible(false);
      const outG = this.add.graphics();
      outG.fillStyle(PALETTE.terracotta, 0.95).fillRoundedRect(-36, -13, 72, 26, 7);
      outG.lineStyle(2, 0xfff5e0, 0.9).strokeRoundedRect(-36, -13, 72, 26, 7);
      const outT = this.add
        .text(0, 0, 'OUT', {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '15px',
          color: '#fff9eb',
        })
        .setOrigin(0.5);
      outBadge.add([outG, outT]);

      const hitZone = this.add.zone(0, 0, 110, 92).setInteractive({ useHandCursor: true });
      hitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.shopOpen || this.roundOver || this.awaitingNextCustomer) return;
        bazaarAudio.unlockAndStartBgm();
        if (this.isDenominationBanned(def.id)) {
          bazaarAudio.playMismatch();
          this.tweens.add({
            targets: container,
            x: container.x + 6,
            duration: 45,
            yoyo: true,
            repeat: 2,
          });
          this.showFeedback(
            this.currentOrder.constraint.label,
            this.currentOrder.constraint.shortHint,
            false
          );
          return;
        }
        this.beginDrawerDrag(def.id, pointer.x, pointer.y);
      });

      container.add([bg, icon, label, outBadge, hitZone]);
      this.drawerSlots.push({
        id: def.id,
        container,
        bg,
        icon,
        label,
        outBadge,
        hitZone,
      });
    }
  }

  private buildTopHud(): void {
    this.hudContainer.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 450 || w < 740;
    const hudH = compact ? 42 : 50;

    // Warm dark timber top bar
    const bar = this.add.graphics();
    bar.fillStyle(PALETTE.woodDark, 0.92).fillRect(0, 0, w, hudH);
    bar.lineStyle(2, PALETTE.saffron, 0.7).lineBetween(0, hudH, w, hudH);
    this.hudContainer.add(bar);

    // Leave safe top-left room for host Play menu
    const leftStart = Math.max(56, w * 0.055);
    const cy = hudH / 2;
    const fSize = compact ? '14px' : '17px';

    this.hudScoreText = this.add
      .text(leftStart, cy, `Score: ${this.score}`, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: fSize,
        color: '#ffd76b',
      })
      .setOrigin(0, 0.5);
    this.hudContainer.add(this.hudScoreText);

    this.hudStreakText = this.add
      .text(leftStart + (compact ? 112 : 148), cy, `Streak: ${this.streak}`, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '13px' : '15px',
        color: '#fff5dc',
      })
      .setOrigin(0, 0.5);
    this.hudContainer.add(this.hudStreakText);

    this.hudLivesText = this.add
      .text(
        leftStart + (compact ? 202 : 258),
        cy,
        this.mode === 'rush' ? '♥'.repeat(Math.max(0, this.lives)) : 'Relaxed',
        {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: fSize,
          color: this.mode === 'rush' ? '#ff7d66' : '#7ee0d6',
        }
      )
      .setOrigin(0, 0.5);
    this.hudContainer.add(this.hudLivesText);

    // Center Event Pill (visible during Rain / Royal VIP / Street Musician)
    this.hudEventPill = this.add.container(w * 0.54, cy).setVisible(false);
    this.hudEventBg = this.add.graphics();
    this.hudEventText = this.add
      .text(0, 0, '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '13px' : '15px',
        color: '#fff9eb',
      })
      .setOrigin(0.5);
    this.hudEventPill.add([this.hudEventBg, this.hudEventText]);
    this.hudContainer.add(this.hudEventPill);

    // Right-side controls: Shop, Mute, Menu (comfortable 44px tap targets)
    const btnY = cy;
    const menuX = w - 34;
    const muteX = menuX - 50;
    const shopX = muteX - (compact ? 72 : 84);

    // Shop button
    const shopW = compact ? 74 : 88;
    const shopH = compact ? 32 : 36;
    const shopBg = this.add.graphics();
    shopBg.fillStyle(PALETTE.saffron, 1).fillRoundedRect(shopX - shopW / 2, btnY - shopH / 2, shopW, shopH, 10);
    shopBg.lineStyle(2, 0x5c3721, 1).strokeRoundedRect(shopX - shopW / 2, btnY - shopH / 2, shopW, shopH, 10);
    const shopLbl = this.add
      .text(shopX, btnY, 'SHOP', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '14px' : '16px',
        color: '#3b2213',
      })
      .setOrigin(0.5);
    this.shopBtnBadge = this.add
      .circle(shopX + shopW / 2 - 4, btnY - shopH / 2 + 4, 6, 0xc94f35)
      .setVisible(false);
    const shopHit = this.add.zone(shopX, btnY, Math.max(shopW, 44), 44).setInteractive({ useHandCursor: true });
    shopHit.on('pointerdown', () => {
      if (this.roundOver) return;
      bazaarAudio.playClick();
      this.toggleShop(!this.shopOpen);
    });
    this.hudContainer.add([shopBg, shopLbl, this.shopBtnBadge, shopHit]);

    // Mute button
    const muteBg = this.add.graphics();
    muteBg.fillStyle(PALETTE.woodMid, 1).fillRoundedRect(muteX - 20, btnY - 17, 40, 34, 9);
    muteBg.lineStyle(1.5, PALETTE.saffron, 0.8).strokeRoundedRect(muteX - 20, btnY - 17, 40, 34, 9);
    this.muteText = this.add
      .text(muteX, btnY, bazaarAudio.isMuted() ? '🔇' : '🔊', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '17px',
        color: '#fff9eb',
      })
      .setOrigin(0.5);
    const muteHit = this.add.zone(muteX, btnY, 44, 44).setInteractive({ useHandCursor: true });
    muteHit.on('pointerdown', () => {
      bazaarAudio.unlockAndStartBgm();
      const m = bazaarAudio.toggleMute();
      this.muteText.setText(m ? '🔇' : '🔊');
    });
    this.hudContainer.add([muteBg, this.muteText, muteHit]);

    // Home / Menu button
    const menuBg = this.add.graphics();
    menuBg.fillStyle(PALETTE.woodMid, 1).fillRoundedRect(menuX - 20, btnY - 17, 40, 34, 9);
    menuBg.lineStyle(1.5, PALETTE.saffron, 0.8).strokeRoundedRect(menuX - 20, btnY - 17, 40, 34, 9);
    const menuLbl = this.add
      .text(menuX, btnY, '⌂', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#fff9eb',
      })
      .setOrigin(0.5);
    const menuHit = this.add.zone(menuX, btnY, 44, 44).setInteractive({ useHandCursor: true });
    menuHit.on('pointerdown', () => {
      bazaarAudio.playClick();
      bazaarAudio.setRain(false);
      this.scene.start('TitleScene');
    });
    this.hudContainer.add([menuBg, menuLbl, menuHit]);

    this.refreshHud();
  }

  private setupGlobalInput(): void {
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.dragSource || !this.dragGhost) return;
      const dx = pointer.x - this.dragSource.startX;
      const dy = pointer.y - this.dragSource.startY;
      if (Math.hypot(dx, dy) > 10) {
        this.dragMoved = true;
      }
      this.dragGhost.setPosition(pointer.x, pointer.y);

      const overTray = Phaser.Math.Distance.Between(pointer.x, pointer.y, this.trayX, this.trayY) <= this.trayRadius * 1.25;
      this.drawTrayGlow(overTray);
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.dragSource) return;
      const src = this.dragSource;
      this.dragSource = null;
      this.drawTrayGlow(false);

      if (this.dragGhost) {
        this.dragGhost.destroy();
        this.dragGhost = null;
      }

      if (src.kind === 'drawer') {
        const distToTray = Phaser.Math.Distance.Between(pointer.x, pointer.y, this.trayX, this.trayY);
        if (!this.dragMoved) {
          // Quick tap on drawer slot -> smoothly place on tray
          this.addPieceToTray(src.id);
        } else if (distToTray <= this.trayRadius * 1.35) {
          // Dropped on brass tray
          const relX = Phaser.Math.Clamp((pointer.x - this.trayX) / (this.trayRadius * 0.72), -0.82, 0.82);
          const relY = Phaser.Math.Clamp((pointer.y - this.trayY) / (this.trayRadius * 0.72), -0.82, 0.82);
          this.addPieceToTray(src.id, relX, relY);
        } else {
          bazaarAudio.playClick();
        }
      } else if (src.kind === 'tray') {
        const distToTray = Phaser.Math.Distance.Between(pointer.x, pointer.y, this.trayX, this.trayY);
        if (!this.dragMoved || distToTray > this.trayRadius * 1.15) {
          // Tapped or dragged off tray -> remove piece
          this.removePieceFromTray(src.piece);
        } else {
          // Repositioned within tray
          const relX = Phaser.Math.Clamp((pointer.x - this.trayX) / (this.trayRadius * 0.72), -0.82, 0.82);
          const relY = Phaser.Math.Clamp((pointer.y - this.trayY) / (this.trayRadius * 0.72), -0.82, 0.82);
          src.piece.relX = relX;
          src.piece.relY = relY;
          src.piece.sprite.setVisible(true);
          src.piece.shadow.setVisible(true);
          this.positionTrayPiece(src.piece);
          bazaarAudio.playTrayTap();
        }
      }
    });

    // Keyboard shortcuts
    const kb = this.input.keyboard;
    if (!kb) return;
    kb.on('keydown-ONE', () => this.handleKeyDenom('penny'));
    kb.on('keydown-TWO', () => this.handleKeyDenom('nickel'));
    kb.on('keydown-THREE', () => this.handleKeyDenom('dime'));
    kb.on('keydown-FOUR', () => this.handleKeyDenom('quarter'));
    kb.on('keydown-FIVE', () => this.handleKeyDenom('dollar'));
    kb.on('keydown-ENTER', () => {
      if (!this.shopOpen && !this.roundOver) this.submitTray();
    });
    kb.on('keydown-SPACE', () => {
      if (!this.shopOpen && !this.roundOver) this.submitTray();
    });
    kb.on('keydown-BACKSPACE', () => {
      if (!this.shopOpen && !this.roundOver) this.clearTray();
    });
    kb.on('keydown-C', () => {
      if (!this.shopOpen && !this.roundOver) this.clearTray();
    });
    kb.on('keydown-M', () => {
      const m = bazaarAudio.toggleMute();
      this.muteText?.setText(m ? '🔇' : '🔊');
    });
    kb.on('keydown-U', () => {
      if (!this.roundOver) this.toggleShop(!this.shopOpen);
    });
  }

  private clearKeyboardListeners(): void {
    const kb = this.input.keyboard;
    if (!kb) return;
    ['ONE', 'TWO', 'THREE', 'FOUR', 'FIVE', 'ENTER', 'SPACE', 'BACKSPACE', 'C', 'M', 'U'].forEach(
      (k) => kb.off(`keydown-${k}`)
    );
  }

  private handleKeyDenom(id: DenominationId): void {
    if (this.shopOpen || this.roundOver || this.awaitingNextCustomer) return;
    bazaarAudio.unlockAndStartBgm();
    if (this.isDenominationBanned(id)) {
      bazaarAudio.playMismatch();
      this.showFeedback(this.currentOrder.constraint.label, this.currentOrder.constraint.shortHint, false);
      return;
    }
    this.addPieceToTray(id);
  }

  private beginDrawerDrag(id: DenominationId, x: number, y: number): void {
    const def = DENOM_BY_ID[id];
    this.dragSource = { kind: 'drawer', id, startX: x, startY: y };
    this.dragMoved = false;
    this.dragGhost?.destroy();
    this.dragGhost = this.add
      .image(x, y, def.textureKey, def.frame)
      .setDepth(55)
      .setAlpha(0.92);
    this.scaleDenomSprite(this.dragGhost, id, 1.15);
    if (id === 'dollar') bazaarAudio.playBill();
    else bazaarAudio.playCoin();
  }

  private beginTrayDrag(piece: TrayPiece, x: number, y: number): void {
    const def = DENOM_BY_ID[piece.id];
    this.dragSource = { kind: 'tray', piece, startX: x, startY: y };
    this.dragMoved = false;
    piece.sprite.setVisible(false);
    piece.shadow.setVisible(false);
    this.dragGhost?.destroy();
    this.dragGhost = this.add
      .image(x, y, def.textureKey, def.frame)
      .setDepth(55)
      .setAlpha(0.92);
    this.scaleDenomSprite(this.dragGhost, piece.id, 1.15);
    if (piece.id === 'dollar') bazaarAudio.playBill();
    else bazaarAudio.playCoin();
  }

  private scaleDenomSprite(sprite: Phaser.GameObjects.Image, id: DenominationId, mult = 1): void {
    const def = DENOM_BY_ID[id];
    if (id === 'dollar') {
      const targetW = this.coinBaseSize * 1.65 * mult;
      sprite.setScale(targetW / 370);
    } else {
      // Coins sit at ~256px opaque diameter inside 512px spritesheet cells
      const targetD = this.coinBaseSize * def.scaleFactor * mult;
      sprite.setScale(targetD / 256);
    }
  }

  public addPieceToTray(id: DenominationId, relX?: number, relY?: number): void {
    if (this.trayPieces.length >= 24) return;
    if (this.isDenominationBanned(id)) return;

    // Hide total again whenever player edits the tray
    this.trayTotalHidden = true;

    // Pick a tidy spiral/organic offset if not explicitly dropped
    let rx = relX;
    let ry = relY;
    if (rx === undefined || ry === undefined) {
      const idx = this.trayPieces.length;
      const angle = idx * 2.39996; // golden angle spiral
      const r = Math.min(0.75, 0.18 + Math.sqrt(idx) * 0.19);
      rx = Math.cos(angle) * r;
      ry = Math.sin(angle) * r;
    }

    const def = DENOM_BY_ID[id];
    const shadow = this.add
      .ellipse(0, 0, this.coinBaseSize * 0.72, this.coinBaseSize * 0.52, 0x241206, 0.35)
      .setDepth(19);
    const sprite = this.add
      .image(0, 0, def.textureKey, def.frame)
      .setOrigin(0.5)
      .setDepth(20 + this.trayPieces.length * 0.05)
      .setRotation((Math.random() - 0.5) * (id === 'dollar' ? 0.16 : 0.45));
    this.scaleDenomSprite(sprite, id, 1);

    const piece: TrayPiece = { id, sprite, shadow, relX: rx, relY: ry };
    this.positionTrayPiece(piece);

    sprite.setInteractive({ useHandCursor: true });
    sprite.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.shopOpen || this.roundOver || this.awaitingNextCustomer) return;
      this.beginTrayDrag(piece, pointer.x, pointer.y);
    });

    // Bouncy settle animation
    const finalScale = sprite.scale;
    sprite.setScale(finalScale * 1.28);
    this.tweens.add({
      targets: sprite,
      scale: finalScale,
      duration: 140,
      ease: 'Back.Out',
    });

    this.trayPieces.push(piece);
    this.updateTrayTotalPlaque(null, null);
    if (id === 'dollar') bazaarAudio.playBill();
    else bazaarAudio.playTrayTap();
    navigator.vibrate?.(10);
    this.syncHandle();
  }

  private removePieceFromTray(piece: TrayPiece): void {
    const idx = this.trayPieces.indexOf(piece);
    if (idx === -1) return;
    this.trayPieces.splice(idx, 1);
    piece.sprite.destroy();
    piece.shadow.destroy();
    this.trayTotalHidden = true;
    this.updateTrayTotalPlaque(null, null);
    bazaarAudio.playCoin();
    this.syncHandle();
  }

  public clearTray(): void {
    for (const p of this.trayPieces) {
      p.sprite.destroy();
      p.shadow.destroy();
    }
    this.trayPieces = [];
    this.trayTotalHidden = true;
    this.lastSubmittedTotal = null;
    this.updateTrayTotalPlaque(null, null);
    this.syncHandle();
  }

  private positionTrayPiece(piece: TrayPiece): void {
    const px = this.trayX + piece.relX * this.trayRadius * 0.68;
    const py = this.trayY + piece.relY * this.trayRadius * 0.64;
    piece.sprite.setPosition(px, py);
    piece.shadow.setPosition(px + 3, py + 5);
    this.scaleDenomSprite(piece.sprite, piece.id, 1);
    const sw = piece.id === 'dollar' ? this.coinBaseSize * 1.35 : this.coinBaseSize * DENOM_BY_ID[piece.id].scaleFactor * 0.85;
    const sh = piece.id === 'dollar' ? this.coinBaseSize * 0.72 : sw * 0.82;
    piece.shadow.setSize(sw, sh);
  }

  private getTrayCounts(): TrayCounts {
    const counts = emptyTrayCounts();
    for (const p of this.trayPieces) {
      counts[p.id]++;
    }
    return counts;
  }

  private isDenominationBanned(id: DenominationId): boolean {
    if (!this.currentOrder) return false;
    if (this.currentOrder.constraint.type === 'no_quarters' && id === 'quarter') return true;
    if (this.currentOrder.constraint.type === 'no_dimes' && id === 'dime') return true;
    return false;
  }

  public submitTray(): ValidationResult | null {
    if (this.awaitingNextCustomer || this.roundOver || this.shopOpen || !this.currentOrder) {
      return null;
    }
    const counts = this.getTrayCounts();
    const res = validateTray(counts, this.currentOrder.changeOwedCents, this.currentOrder.constraint);
    this.trayTotalHidden = false;
    this.lastSubmittedTotal = res.totalCents;
    this.updateTrayTotalPlaque(res.totalCents, res.ok);

    if (res.ok) {
      this.handleCorrectSubmission(res);
    } else {
      this.handleWrongSubmission(res);
    }
    this.syncHandle();
    return res;
  }

  private handleCorrectSubmission(res: ValidationResult): void {
    this.awaitingNextCustomer = true;
    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    this.customersServed += 1;

    // Calculate score & tips
    const speedRatio =
      this.mode === 'rush' && this.orderDuration > 0
        ? Math.max(0, this.timeRemaining / this.orderDuration)
        : 0.65;
    const basePoints = 100 + this.streak * 25 + Math.round(speedRatio * 60);
    const eventMult = this.activeEvent === 'vip' ? 2 : this.activeEvent === 'musician' ? 1.5 : 1;
    const earnedPoints = Math.round(basePoints * eventMult);
    this.score += earnedPoints;

    // Tips calculation with upgrades & events
    let tipCents = 15 + Math.round(speedRatio * 20) + Math.min(25, this.streak * 5);
    tipCents += this.upgrades.tray_polish * 15;
    if (this.activeEvent === 'rain') tipCents += 10;
    if (this.activeEvent === 'vip') tipCents *= 2;
    if (this.activeEvent === 'musician') tipCents = Math.round(tipCents * 1.5);
    tipCents = Math.round(tipCents * (1 + this.upgrades.banners * 0.25));

    this.tipBankCents += tipCents;
    this.runTipsEarned += tipCents;

    bazaarAudio.playDing();
    this.time.delayedCall(200, () => bazaarAudio.playTip());
    navigator.vibrate?.([15, 30, 15]);

    // Sparkle celebration & floating +Tip popup
    this.spawnFloatingPopup(this.trayX, this.trayY - 20, `+${earnedPoints} pts`, '#fff9eb');
    this.spawnFloatingPopup(
      this.tipJarContainer.x,
      this.tipJarContainer.y - 36,
      `+${formatCents(tipCents)} Tip!`,
      '#ffd76b'
    );
    this.tweens.add({
      targets: this.tipJarSprite,
      scale: this.tipJarSprite.scale * 1.18,
      duration: 140,
      yoyo: true,
    });

    this.showFeedback(res.feedbackTitle, `${res.feedbackDetail} · +${formatCents(tipCents)} Tip!`, true);
    this.refreshHud();
    this.saveProgressCheckpoint();

    // Advance to next customer or wave summary
    this.time.delayedCall(1250, () => {
      if (!this.scene.isActive()) return;
      if (this.mode === 'rush' && this.customersServed >= this.waveTarget * this.waveNumber) {
        this.finishRound(true);
      } else {
        this.spawnNextCustomer();
      }
    });
  }

  private handleWrongSubmission(res: ValidationResult): void {
    bazaarAudio.playMismatch();
    this.streak = 0;
    if (this.mode === 'rush') {
      this.lives = Math.max(0, this.lives - 1);
    }
    this.refreshHud();

    // Shake brass tray gently
    this.tweens.add({
      targets: this.traySprite,
      x: this.trayX + 8,
      duration: 50,
      yoyo: true,
      repeat: 3,
      onComplete: () => this.traySprite.setX(this.trayX),
    });

    this.showFeedback(res.feedbackTitle, res.feedbackDetail, false);

    if (this.mode === 'rush' && this.lives <= 0) {
      this.time.delayedCall(900, () => {
        if (this.scene.isActive()) this.finishRound(false);
      });
    }
  }

  private spawnNextCustomer(forcedEvent?: MarketEventType): void {
    this.awaitingNextCustomer = false;
    this.tweens.killTweensOf(this.feedbackContainer);
    this.feedbackContainer.setAlpha(0);
    this.clearTray();
    this.orderIndex += 1;

    // Trigger dynamic market events every 3rd order (or when forced)
    if (forcedEvent !== undefined) {
      this.activeEvent = forcedEvent;
    } else if (this.orderIndex % 3 === 0) {
      const cycle: MarketEventType[] = ['rain', 'vip', 'musician'];
      this.activeEvent = cycle[(Math.floor(this.orderIndex / 3) - 1) % cycle.length];
    } else {
      this.activeEvent = 'none';
    }

    bazaarAudio.setRain(this.activeEvent === 'rain');
    if (this.activeEvent === 'vip' || this.activeEvent === 'musician') {
      bazaarAudio.playFanfare();
    }

    this.currentOrder = generateOrder(this.orderIndex, this.mode, this.activeEvent, this.upgrades);
    this.orderDuration = this.currentOrder.timeLimitSec;
    this.timeRemaining = this.orderDuration;

    this.renderCustomerOrder();
    this.refreshDrawerRestrictions();
    this.refreshHud();

    // Slide-in entrance animation for customer
    const targetY = this.customerContainer.y;
    this.customerContainer.setAlpha(0).setY(targetY - 18);
    this.tweens.add({
      targets: this.customerContainer,
      y: targetY,
      alpha: 1,
      duration: 280,
      ease: 'Cubic.Out',
    });

    this.syncHandle();
  }

  public triggerEvent(ev: MarketEventType): void {
    if (this.roundOver) return;
    this.spawnNextCustomer(ev);
  }

  private renderCustomerOrder(): void {
    if (!this.currentOrder) return;
    const ord = this.currentOrder;
    this.customerPortrait.setFrame(ord.customerFrame);
    this.itemIcon.setFrame(ord.item.frame);
    this.itemTitleText.setText(`${ord.customerName}: ${ord.item.name}`);
    this.priceText.setText(`Price: ${formatCents(ord.priceCents)}`);
    this.paidLabelText.setText(`Paid: ${formatDollarFull(ord.paidCents)}`);
    this.constraintText.setText(ord.constraint.label);

    // Rebuild visual payment coin/bill pile
    for (const s of this.paymentSprites) s.destroy();
    this.paymentSprites = [];
    for (const id of ord.paymentBreakdown) {
      const def = DENOM_BY_ID[id];
      const sp = this.add.image(0, 0, def.textureKey, def.frame).setOrigin(0.5);
      this.customerContainer.add(sp);
      this.paymentSprites.push(sp);
    }

    this.layoutCustomerBubble(this.scale.width, this.scale.height);
    this.updateTimerBar();
  }

  private refreshDrawerRestrictions(): void {
    for (const slot of this.drawerSlots) {
      const banned = this.isDenominationBanned(slot.id);
      slot.outBadge.setVisible(banned);
      slot.icon.setAlpha(banned ? 0.35 : 1);
    }
  }

  private updateTrayTotalPlaque(revealedCents: number | null, ok: boolean | null): void {
    const text =
      revealedCents === null
        ? `Tray Total: ???  (${this.trayPieces.length})`
        : `Tray Total: ${formatCents(revealedCents)} ${ok ? '✓' : '✗'}`;
    this.trayTotalText.setText(text);
    const padX = 18;
    const pw = Math.max(156, this.trayTotalText.width + padX * 2);
    const ph = 32;
    this.trayTotalBg.clear();
    const fill =
      ok === null ? PALETTE.woodDark : ok ? PALETTE.sage : PALETTE.terracotta;
    this.trayTotalBg.fillStyle(fill, 0.96).fillRoundedRect(-pw / 2, -ph / 2, pw, ph, 11);
    this.trayTotalBg.lineStyle(2, PALETTE.saffron, 0.9).strokeRoundedRect(-pw / 2, -ph / 2, pw, ph, 11);
  }

  private drawTrayGlow(active: boolean): void {
    this.trayGlow.clear();
    if (active) {
      this.trayGlow.lineStyle(6, PALETTE.saffronBright, 0.85);
      this.trayGlow.strokeCircle(this.trayX, this.trayY, this.trayRadius + 5);
    } else if (this.upgrades.tray_polish > 0) {
      this.trayGlow.lineStyle(3, PALETTE.saffron, 0.35 + this.upgrades.tray_polish * 0.14);
      this.trayGlow.strokeCircle(this.trayX, this.trayY, this.trayRadius + 2);
    }
  }

  private showFeedback(title: string, detail: string, ok: boolean): void {
    this.feedbackTitle.setText(title);
    this.feedbackDetail.setText(detail);
    const bw = Math.min(this.scale.width - 40, Math.max(this.feedbackTitle.width, this.feedbackDetail.width) + 44);
    const bh = 58;
    this.feedbackBg.clear();
    this.feedbackBg.fillStyle(0x1e0e06, 0.4).fillRoundedRect(-bw / 2 + 3, -bh / 2 + 4, bw, bh, 14);
    this.feedbackBg.fillStyle(ok ? PALETTE.sage : PALETTE.terracotta, 0.97).fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
    this.feedbackBg.lineStyle(2.5, PALETTE.saffronBright, 0.95).strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);

    this.tweens.killTweensOf(this.feedbackContainer);
    this.feedbackContainer.setAlpha(1).setScale(0.92);
    this.tweens.add({
      targets: this.feedbackContainer,
      scale: 1,
      duration: 140,
      ease: 'Back.Out',
    });
    this.tweens.add({
      targets: this.feedbackContainer,
      alpha: 0,
      delay: ok ? 1050 : 2100,
      duration: 280,
    });
  }

  private spawnFloatingPopup(x: number, y: number, text: string, color: string): void {
    const t = this.add
      .text(x, y, text, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '22px',
        color,
        stroke: '#2a1509',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(50);
    this.tweens.add({
      targets: t,
      y: y - 54,
      alpha: 0,
      duration: 950,
      ease: 'Cubic.Out',
      onComplete: () => t.destroy(),
    });
  }

  private refreshHud(): void {
    this.hudScoreText?.setText(`Score: ${this.score}`);
    this.hudStreakText?.setText(`Streak: ${this.streak}`);
    if (this.mode === 'rush') {
      this.hudLivesText?.setText('♥'.repeat(Math.max(0, this.lives)) || '♡');
    } else {
      this.hudLivesText?.setText('Relaxed');
    }

    this.tipAmountText?.setText(formatDollarFull(this.tipBankCents));

    // Show banners when upgraded
    const hasBanners = this.upgrades.banners > 0;
    this.bannerLeft?.setVisible(hasBanners);
    this.bannerRight?.setVisible(hasBanners);

    // Event pill
    if (this.activeEvent === 'none') {
      this.hudEventPill?.setVisible(false);
    } else {
      const map: Record<Exclude<MarketEventType, 'none'>, { label: string; color: number }> = {
        rain: { label: '☔ Sudden Rain (+10¢ Tip)', color: 0x2c6680 },
        vip: { label: '👑 Royal VIP (2× Tips!)', color: 0x9c2c44 },
        musician: { label: '🎵 Street Musician (1.5× Tips!)', color: 0xb86f1c },
      };
      const cfg = map[this.activeEvent];
      this.hudEventText.setText(cfg.label);
      const pw = this.hudEventText.width + 24;
      this.hudEventBg.clear();
      this.hudEventBg.fillStyle(cfg.color, 1).fillRoundedRect(-pw / 2, -14, pw, 28, 14);
      this.hudEventBg.lineStyle(1.5, PALETTE.saffronBright, 0.9).strokeRoundedRect(-pw / 2, -14, pw, 28, 14);
      this.hudEventPill.setVisible(true);
    }

    // Shop affordability dot
    const canAfford = UPGRADES.some((u) => {
      const lv = this.upgrades[u.id];
      return lv < u.maxLevel && this.tipBankCents >= u.costs[lv];
    });
    this.shopBtnBadge?.setVisible(canAfford);
    this.drawTrayGlow(false);
  }

  private updateTimerBar(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 450 || w < 740;
    const barW = Math.min(w * 0.52, 460);
    const barH = compact ? 10 : 13;
    const bx = this.speechBg.getData('barX') as number ?? 0;
    const by = this.speechBg.getData('barY') as number ?? 68;

    this.timerTrack.clear();
    this.timerFill.clear();

    if (this.mode === 'relaxed') {
      this.timerTrack.fillStyle(PALETTE.tealDark, 0.85).fillRoundedRect(bx, by, 148, barH + 6, 8);
      this.timerLabel.setPosition(bx + 74, by + (barH + 6) / 2).setText('Relaxed · No Timer').setVisible(true);
      return;
    }

    const ratio = this.orderDuration > 0 ? Phaser.Math.Clamp(this.timeRemaining / this.orderDuration, 0, 1) : 1;
    this.timerTrack.fillStyle(0x3a2213, 0.85).fillRoundedRect(bx, by, barW, barH, 6);
    const color = ratio > 0.5 ? 0x52a35e : ratio > 0.25 ? 0xe9a936 : 0xc94f35;
    if (ratio > 0.01) {
      this.timerFill.fillStyle(color, 1).fillRoundedRect(bx + 2, by + 2, Math.max(4, (barW - 4) * ratio), barH - 4, 4);
    }
    this.timerLabel
      .setPosition(bx + barW + 24, by + barH / 2)
      .setText(`${Math.ceil(this.timeRemaining)}s`)
      .setColor(ratio <= 0.25 ? '#b32d17' : '#4a2a16')
      .setVisible(true);
  }

  private toggleShop(open: boolean): void {
    this.shopOpen = open;
    if (open) {
      this.renderShopModal();
      this.modalContainer.setVisible(true);
    } else {
      this.modalContainer.removeAll(true);
      this.modalContainer.setVisible(false);
    }
    this.syncHandle();
  }

  public buyUpgrade(id: UpgradeId): boolean {
    const def = UPGRADES.find((u) => u.id === id);
    if (!def) return false;
    const lv = this.upgrades[id];
    if (lv >= def.maxLevel) return false;
    const cost = def.costs[lv];
    if (this.tipBankCents < cost) {
      bazaarAudio.playMismatch();
      return false;
    }
    this.tipBankCents -= cost;
    this.upgrades[id] = lv + 1;
    bazaarAudio.playFanfare();
    this.refreshHud();
    this.saveProgressCheckpoint();
    if (this.shopOpen) this.renderShopModal();
    this.syncHandle();
    return true;
  }

  private renderShopModal(): void {
    this.modalContainer.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 450 || w < 700;

    const scrim = this.add.rectangle(w / 2, h / 2, w, h, 0x1c0d06, 0.72).setInteractive();
    this.modalContainer.add(scrim);

    const panelW = Math.min(w - 32, compact ? 580 : 650);
    const panelH = Math.min(h - 28, compact ? 330 : 420);
    const cx = w / 2;
    const cy = h / 2;

    const card = this.add.graphics();
    card.fillStyle(PALETTE.parchment, 0.99).fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 20);
    card.lineStyle(5, PALETTE.woodMid, 1).strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 20);
    this.modalContainer.add(card);

    const header = this.add
      .text(cx, cy - panelH / 2 + (compact ? 28 : 34), 'STALL UPGRADES SHOP', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '24px' : '30px',
        color: '#8f2e1b',
      })
      .setOrigin(0.5);
    const bankTxt = this.add
      .text(cx, cy - panelH / 2 + (compact ? 54 : 66), `Tip Jar Balance: ${formatDollarFull(this.tipBankCents)}`, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '16px' : '19px',
        color: '#1e6f73',
      })
      .setOrigin(0.5);
    this.modalContainer.add([header, bankTxt]);

    const rowH = compact ? 64 : 82;
    const startY = cy - panelH / 2 + (compact ? 104 : 126);

    UPGRADES.forEach((u, i) => {
      const ry = startY + i * (rowH + 10);
      const rw = panelW - 44;
      const lv = this.upgrades[u.id];
      const maxed = lv >= u.maxLevel;
      const cost = maxed ? 0 : u.costs[lv];
      const canBuy = !maxed && this.tipBankCents >= cost;

      const rowG = this.add.graphics();
      rowG.fillStyle(0xf2e3c6, 1).fillRoundedRect(cx - rw / 2, ry - rowH / 2, rw, rowH, 12);
      rowG.lineStyle(2, PALETTE.parchmentBorder, 0.7).strokeRoundedRect(cx - rw / 2, ry - rowH / 2, rw, rowH, 12);
      this.modalContainer.add(rowG);

      const nameT = this.add
        .text(cx - rw / 2 + 16, ry - (compact ? 12 : 15), `${u.iconEmoji} ${u.name}  (Lv ${lv}/${u.maxLevel})`, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: compact ? '16px' : '19px',
          color: PALETTE.inkText,
        })
        .setOrigin(0, 0.5);
      const descT = this.add
        .text(cx - rw / 2 + 16, ry + (compact ? 12 : 14), u.description, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '12px' : '14px',
          color: PALETTE.mutedInk,
          wordWrap: { width: rw - 160 },
        })
        .setOrigin(0, 0.5);
      this.modalContainer.add([nameT, descT]);

      // Buy button
      const bw = 116;
      const bh = compact ? 42 : 46;
      const bx = cx + rw / 2 - bw / 2 - 12;
      const bG = this.add.graphics();
      bG.fillStyle(maxed ? 0x7d6b5d : canBuy ? PALETTE.sage : 0xb39a82, 1).fillRoundedRect(
        bx - bw / 2,
        ry - bh / 2,
        bw,
        bh,
        10
      );
      const bLbl = this.add
        .text(bx, ry, maxed ? 'MAXED' : `BUY ${formatCents(cost)}`, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: compact ? '14px' : '16px',
          color: '#fff9eb',
        })
        .setOrigin(0.5);
      const bHit = this.add.zone(bx, ry, bw, Math.max(bh, 44)).setInteractive({ useHandCursor: canBuy });
      bHit.on('pointerdown', () => this.buyUpgrade(u.id));
      this.modalContainer.add([bG, bLbl, bHit]);
    });

    // Close button
    const closeW = 148;
    const closeH = 44;
    const closeY = cy + panelH / 2 - (compact ? 28 : 34);
    const closeG = this.add.graphics();
    closeG.fillStyle(PALETTE.terracotta, 1).fillRoundedRect(cx - closeW / 2, closeY - closeH / 2, closeW, closeH, 12);
    const closeT = this.add
      .text(cx, closeY, 'BACK TO STALL', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '16px',
        color: '#fff9eb',
      })
      .setOrigin(0.5);
    const closeHit = this.add.zone(cx, closeY, closeW, 44).setInteractive({ useHandCursor: true });
    closeHit.on('pointerdown', () => {
      bazaarAudio.playClick();
      this.toggleShop(false);
    });
    this.modalContainer.add([closeG, closeT, closeHit]);
  }

  private finishRound(won: boolean): void {
    this.roundOver = true;
    this.roundWon = won;
    bazaarAudio.setRain(false);
    if (won) bazaarAudio.playFanfare();
    else bazaarAudio.playMismatch();
    this.saveProgressCheckpoint();
    this.renderSummaryModal();
    this.modalContainer.setVisible(true);
    this.syncHandle();
  }

  private renderSummaryModal(): void {
    this.modalContainer.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 450 || w < 700;

    const scrim = this.add.rectangle(w / 2, h / 2, w, h, 0x1c0d06, 0.74).setInteractive();
    this.modalContainer.add(scrim);

    const panelW = Math.min(w - 36, compact ? 520 : 560);
    const panelH = Math.min(h - 32, compact ? 300 : 370);
    const cx = w / 2;
    const cy = h / 2;

    const card = this.add.graphics();
    card.fillStyle(PALETTE.parchment, 0.99).fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 20);
    card.lineStyle(5, PALETTE.woodMid, 1).strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 20);
    this.modalContainer.add(card);

    const title = this.add
      .text(
        cx,
        cy - panelH * 0.34,
        this.roundWon ? `WAVE ${this.waveNumber} COMPLETE!` : 'MARKET SHIFT ENDED',
        {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: compact ? '28px' : '36px',
          color: this.roundWon ? '#2f6e3b' : '#9c2c1b',
        }
      )
      .setOrigin(0.5);

    const stats = this.add
      .text(
        cx,
        cy - panelH * 0.02,
        `Score: ${this.score}   ·   Best: ${Math.max(getSave().highScore, this.score)}\n` +
          `Customers Served: ${this.customersServed}   ·   Best Streak: ${this.bestStreak}\n` +
          `Tips Earned: ${formatDollarFull(this.runTipsEarned)}   ·   Tip Jar: ${formatDollarFull(this.tipBankCents)}`,
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '15px' : '18px',
          color: PALETTE.inkText,
          align: 'center',
          lineSpacing: 8,
        }
      )
      .setOrigin(0.5);

    this.modalContainer.add([title, stats]);

    const btnY = cy + panelH * 0.31;
    const btnW = Math.min(180, (panelW - 60) / 2);
    const btnH = 48;

    const primaryLbl = this.roundWon ? `NEXT WAVE ${this.waveNumber + 1}` : 'PLAY AGAIN';
    this.addModalButton(cx - btnW / 2 - 10, btnY, btnW, btnH, primaryLbl, PALETTE.sage, () => {
      bazaarAudio.playClick();
      if (this.roundWon) {
        this.waveNumber += 1;
        this.lives = Math.min(3, this.lives + 1);
        this.roundOver = false;
        this.modalContainer.removeAll(true);
        this.modalContainer.setVisible(false);
        this.spawnNextCustomer();
      } else {
        this.scene.restart({ mode: this.mode });
      }
    });

    this.addModalButton(cx + btnW / 2 + 10, btnY, btnW, btnH, 'MAIN MENU', PALETTE.terracotta, () => {
      bazaarAudio.playClick();
      this.scene.start('TitleScene');
    });
  }

  private addModalButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    color: number,
    onClick: () => void
  ): void {
    const g = this.add.graphics();
    g.fillStyle(color, 1).fillRoundedRect(x - w / 2, y - h / 2, w, h, 12);
    g.lineStyle(2, PALETTE.saffronBright, 0.9).strokeRoundedRect(x - w / 2, y - h / 2, w, h, 12);
    const t = this.add
      .text(x, y, label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '16px',
        color: '#fff9eb',
      })
      .setOrigin(0.5);
    const hit = this.add.zone(x, y, w, Math.max(h, 44)).setInteractive({ useHandCursor: true });
    hit.on('pointerdown', onClick);
    this.modalContainer.add([g, t, hit]);
  }

  private saveProgressCheckpoint(): void {
    const prev = getSave();
    void persistSave({
      schemaVersion: 1,
      highScore: Math.max(prev.highScore, this.score),
      totalServed: Math.max(prev.totalServed, this.customersServed),
      tipBankCents: this.tipBankCents,
      upgrades: { ...this.upgrades },
    });
  }

  private initRainDrops(): void {
    this.rainDrops = [];
    for (let i = 0; i < 42; i++) {
      this.rainDrops.push({
        x: Math.random() * this.scale.width,
        y: Math.random() * this.scale.height * 0.45,
        len: 12 + Math.random() * 14,
        speed: 380 + Math.random() * 180,
      });
    }
  }

  private layout(w: number, h: number): void {
    const compact = h < 450 || w < 740;

    // Background cover
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);

    // Awning & Bunting Banners
    const hudH = compact ? 42 : 50;
    const awningScaleX = Math.max(w / 500, 1.4);
    const awningScaleY = compact ? 0.28 : 0.42;
    this.awning.setPosition(w / 2, hudH - 8).setScale(awningScaleX, awningScaleY);

    const bScale = Math.min(0.62, w / 1500);
    this.bannerLeft.setPosition(w * 0.16, hudH + 2).setScale(bScale);
    this.bannerRight.setPosition(w * 0.84, hudH + 2).setScale(bScale);

    // Center Brass Tray
    this.trayX = w * 0.5;
    this.trayY = h * (compact ? 0.545 : 0.555);
    this.trayRadius = Math.min(w * 0.145, h * (compact ? 0.165 : 0.185));
    this.coinBaseSize = Math.max(40, Math.min(72, this.trayRadius * 0.56));

    this.traySprite.setPosition(this.trayX, this.trayY).setScale((this.trayRadius * 2) / 504);
    this.trayShadow
      .setPosition(this.trayX + 4, this.trayY + 8)
      .setSize(this.trayRadius * 1.98, this.trayRadius * 1.92);
    this.drawTrayGlow(false);

    // Hidden Total Plaque right under tray
    this.trayTotalPlaque.setPosition(this.trayX, this.trayY + this.trayRadius + (compact ? 14 : 18));
    this.updateTrayTotalPlaque(
      this.trayTotalHidden ? null : this.lastSubmittedTotal,
      this.trayTotalHidden ? null : this.lastSubmittedTotal === this.currentOrder?.changeOwedCents
    );

    // Reposition any coins currently on the tray
    for (const p of this.trayPieces) {
      this.positionTrayPiece(p);
    }

    // Tip Jar on left of counter
    const tipX = Math.max(66, this.trayX - this.trayRadius - Math.min(150, w * 0.14));
    const tipY = this.trayY - 6;
    this.tipJarContainer.setPosition(tipX, tipY);
    const tipSize = Math.min(110, this.trayRadius * 0.85);
    this.tipJarSprite.setScale(tipSize / 256);
    this.tipAmountText.setY(tipSize * 0.44).setFontSize(compact ? 16 : 20);
    this.tipShopBadge.setY(tipSize * 0.65).setFontSize(compact ? 10 : 12);

    // Action Buttons on right of counter
    const actX = Math.min(w - 84, this.trayX + this.trayRadius + Math.min(155, w * 0.145));
    const btnW = Math.min(154, Math.max(114, w * 0.135));
    const btnH = compact ? 48 : 62;
    this.submitBtn.setPosition(actX, this.trayY - btnH * 0.62);
    this.clearBtn.setPosition(actX, this.trayY + btnH * 0.62);
    [this.submitBtn, this.clearBtn].forEach((b) => {
      b.setData('size', { w: btnW, h: btnH });
      const draw = b.getData('drawFn') as (bw: number, bh: number, hover: boolean) => void;
      const txt = b.getData('textObj') as Phaser.GameObjects.Text;
      txt.setFontSize(compact ? 15 : 18);
      draw(btnW, btnH, false);
    });

    // Feedback toast centered above tray
    this.feedbackContainer.setPosition(w / 2, this.trayY - this.trayRadius - (compact ? 10 : 16));

    // Customer & speech bubble
    this.layoutCustomerBubble(w, h);

    // Bottom Wooden Cash Register Drawer
    this.layoutDrawer(w, h);

    // Rebuild Top HUD cleanly on resize
    this.buildTopHud();
  }

  private layoutCustomerBubble(w: number, h: number): void {
    const compact = h < 450 || w < 740;
    const hudH = compact ? 42 : 50;
    const bandTop = hudH + (compact ? 8 : 14);
    const bubbleH = compact ? 86 : 112;
    const bubbleW = Math.min(w - 140, compact ? 520 : 620);
    const portraitSize = compact ? 74 : 104;

    const totalW = portraitSize + 14 + bubbleW;
    const startX = Math.max(16, (w - totalW) / 2);
    const centerY = bandTop + bubbleH / 2 + (this.activeEvent === 'rain' ? 6 : 0);

    this.customerContainer.setPosition(startX, centerY);
    this.customerPortrait.setPosition(portraitSize / 2, -6).setScale(portraitSize / 270);

    const bx = portraitSize + 14;
    const by = -bubbleH / 2;

    this.speechBg.clear();
    this.speechBg.fillStyle(0x211108, 0.32).fillRoundedRect(bx + 3, by + 4, bubbleW, bubbleH, 16);
    this.speechBg.fillStyle(PALETTE.parchment, 0.97).fillRoundedRect(bx, by, bubbleW, bubbleH, 16);
    this.speechBg.lineStyle(3, PALETTE.parchmentBorder, 1).strokeRoundedRect(bx, by, bubbleW, bubbleH, 16);

    const iconSize = compact ? 52 : 68;
    this.itemIcon.setPosition(bx + iconSize * 0.65, -10).setScale(iconSize / 260);

    const textX = bx + iconSize * 1.25;
    this.itemTitleText
      .setPosition(textX, by + (compact ? 18 : 22))
      .setFontSize(compact ? 16 : 20);
    this.priceText
      .setPosition(textX, by + (compact ? 40 : 48))
      .setFontSize(compact ? 16 : 20);

    // Paid amount & visual coin pile on the right half of speech bubble
    const paidX = bx + bubbleW * 0.52;
    this.paidLabelText
      .setPosition(paidX, by + (compact ? 18 : 22))
      .setFontSize(compact ? 15 : 18);

    const miniSize = compact ? 26 : 34;
    this.paymentSprites.forEach((sp, i) => {
      const id = this.currentOrder?.paymentBreakdown[i];
      const isBill = id === 'dollar';
      const step = isBill ? miniSize * 1.35 : miniSize * 0.92;
      sp.setPosition(paidX + 20 + i * Math.min(step, 40), by + (compact ? 45 : 53));
      sp.setScale(isBill ? (miniSize * 1.55) / 370 : miniSize / 256);
    });

    // Constraint Pill (top-right inside bubble)
    const cLabelW = Math.max(104, this.constraintText.width + 20);
    const cLabelH = compact ? 22 : 26;
    const cx = bx + bubbleW - cLabelW / 2 - 10;
    const cy = by + (compact ? 18 : 22);
    const isSpecial = this.currentOrder && this.currentOrder.constraint.type !== 'fewest';
    this.constraintBg.clear();
    this.constraintBg
      .fillStyle(isSpecial ? PALETTE.terracotta : PALETTE.teal, 1)
      .fillRoundedRect(cx - cLabelW / 2, cy - cLabelH / 2, cLabelW, cLabelH, 11);
    this.constraintText.setPosition(cx, cy).setFontSize(compact ? 11 : 13);

    // Timer bar coordinates right below the main info inside the bubble
    this.speechBg.setData('barX', bx + 14);
    this.speechBg.setData('barY', by + bubbleH - (compact ? 16 : 20));
    this.updateTimerBar();
  }

  private layoutDrawer(w: number, h: number): void {
    const compact = h < 450 || w < 740;
    const drawerW = Math.min(w - 20, compact ? 640 : 780);
    const drawerH = compact ? 86 : 114;
    const dx = w / 2 - drawerW / 2;
    const dy = h - drawerH - 8;

    this.drawerFrame.clear();
    this.drawerFrame.fillStyle(0x1f0f07, 0.5).fillRoundedRect(dx + 4, dy + 4, drawerW, drawerH, 16);
    this.drawerFrame.fillStyle(PALETTE.woodDark, 0.98).fillRoundedRect(dx, dy, drawerW, drawerH, 16);
    this.drawerFrame.lineStyle(3, PALETTE.saffron, 0.85).strokeRoundedRect(dx, dy, drawerW, drawerH, 16);

    const pad = 10;
    const gap = 8;
    const slotW = (drawerW - pad * 2 - gap * 4) / 5;
    const slotH = drawerH - pad * 2;

    this.drawerSlots.forEach((slot, i) => {
      const sx = dx + pad + slotW / 2 + i * (slotW + gap);
      const sy = dy + drawerH / 2;
      slot.container.setPosition(sx, sy);

      const def = DENOM_BY_ID[slot.id];
      slot.bg.clear();
      slot.bg.fillStyle(0x28160c, 1).fillRoundedRect(-slotW / 2, -slotH / 2, slotW, slotH, 10);
      slot.bg.lineStyle(2, def.slotAccent, 0.7).strokeRoundedRect(-slotW / 2, -slotH / 2, slotW, slotH, 10);

      const iconMax = Math.min(slotW * 0.62, slotH * 0.56);
      if (slot.id === 'dollar') {
        slot.icon.setPosition(0, -slotH * 0.14).setScale((iconMax * 1.45) / 370);
      } else {
        slot.icon.setPosition(0, -slotH * 0.14).setScale((iconMax * def.scaleFactor) / 256);
      }
      slot.label.setPosition(0, slotH * 0.32).setFontSize(compact ? 13 : 16);
      slot.hitZone.setSize(Math.max(slotW, 44), Math.max(slotH, 44));
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta * 0.001, 0.1);
    this.stepSimulation(dt);
  }

  private stepSimulation(dt: number): void {
    // Rain effect
    this.rainOverlay.clear();
    if (this.activeEvent === 'rain') {
      this.rainOverlay.fillStyle(0x1a3547, 0.16).fillRect(0, 0, this.scale.width, this.scale.height * 0.44);
      this.rainOverlay.lineStyle(2, 0xbfe6ff, 0.55);
      for (const drop of this.rainDrops) {
        drop.x -= drop.speed * 0.18 * dt;
        drop.y += drop.speed * dt;
        if (drop.y > this.scale.height * 0.44) {
          drop.y = -10;
          drop.x = Math.random() * (this.scale.width + 80);
        }
        this.rainOverlay.lineBetween(drop.x, drop.y, drop.x - 4, drop.y + drop.len);
      }
    }

    // Street Musician floating notes
    if (this.activeEvent === 'musician') {
      this.noteTimer += dt;
      if (this.noteTimer >= 0.55) {
        this.noteTimer = 0;
        const glyph = Math.random() < 0.5 ? '♪' : '♫';
        const nt = this.add
          .text(
            this.customerContainer.x + 56 + (Math.random() - 0.5) * 30,
            this.customerContainer.y - 10,
            glyph,
            {
              fontFamily: 'LilitaOne, sans-serif',
              fontSize: '22px',
              color: '#ffd76b',
              stroke: '#3b2213',
              strokeThickness: 3,
            }
          )
          .setDepth(30);
        this.musicNotes.push({ text: nt, vx: (Math.random() - 0.5) * 28, vy: -42, life: 1.4 });
      }
    }
    for (let i = this.musicNotes.length - 1; i >= 0; i--) {
      const n = this.musicNotes[i];
      n.life -= dt;
      n.text.x += n.vx * dt;
      n.text.y += n.vy * dt;
      n.text.setAlpha(Math.max(0, n.life / 1.4));
      if (n.life <= 0) {
        n.text.destroy();
        this.musicNotes.splice(i, 1);
      }
    }

    // Subtle metallic coin glint on tray
    if (this.trayPieces.length > 0 && !this.shopOpen && !this.roundOver) {
      this.glintTimer += dt;
      if (this.glintTimer >= 1.8) {
        this.glintTimer = 0;
        const p = this.trayPieces[Math.floor(Math.random() * this.trayPieces.length)];
        const sparkle = this.add
          .text(p.sprite.x + 6, p.sprite.y - 6, '✦', {
            fontFamily: 'VarelaRound, sans-serif',
            fontSize: '15px',
            color: '#fffce0',
          })
          .setOrigin(0.5)
          .setDepth(32);
        this.tweens.add({
          targets: sparkle,
          scale: 1.5,
          alpha: 0,
          duration: 380,
          onComplete: () => sparkle.destroy(),
        });
      }
    }

    // Rush mode countdown
    if (
      this.mode === 'rush' &&
      !this.shopOpen &&
      !this.roundOver &&
      !this.awaitingNextCustomer &&
      this.orderDuration > 0
    ) {
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      this.updateTimerBar();
      if (this.timeRemaining <= 0) {
        this.handleTimeout();
      }
    }

    this.syncHandle();
  }

  private handleTimeout(): void {
    bazaarAudio.playMismatch();
    this.streak = 0;
    this.lives = Math.max(0, this.lives - 1);
    this.refreshHud();
    this.showFeedback(
      "Time's Up!",
      `Owed ${formatCents(this.currentOrder.changeOwedCents)}. Next customer arriving!`,
      false
    );
    this.awaitingNextCustomer = true;
    this.time.delayedCall(1000, () => {
      if (!this.scene.isActive()) return;
      if (this.lives <= 0) {
        this.finishRound(false);
      } else {
        this.spawnNextCustomer();
      }
    });
  }

  private syncHandle(): void {
    const counts = this.getTrayCounts();
    window.game = {
      state: {
        screen: this.roundOver ? 'gameover' : 'playing',
        mode: this.mode,
        score: this.score,
        lives: this.lives,
        streak: this.streak,
        bestStreak: this.bestStreak,
        customersServed: this.customersServed,
        tipBankCents: this.tipBankCents,
        event: this.activeEvent,
        orderPriceCents: this.currentOrder?.priceCents ?? 0,
        orderPaidCents: this.currentOrder?.paidCents ?? 0,
        changeOwedCents: this.currentOrder?.changeOwedCents ?? 0,
        trayCount: this.trayPieces.length,
        trayTotalHidden: this.trayTotalHidden,
        lastSubmittedTotal: this.lastSubmittedTotal,
        constraintLabel: this.currentOrder?.constraint.label ?? '',
        shopOpen: this.shopOpen,
        upgrades: { ...this.upgrades },
        player: { x: Math.round(this.trayX), y: Math.round(this.trayY) },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(stepDt);
        }
      },
      pause: () => this.scene.pause(),
      resume: () => this.scene.resume(),
      startMode: (m: GameMode) => this.scene.restart({ mode: m }),
      addCoin: (id: DenominationId) => this.addPieceToTray(id),
      clearTray: () => this.clearTray(),
      submitTray: () => this.submitTray(),
      triggerEvent: (ev: MarketEventType) => this.triggerEvent(ev),
      openShop: (open: boolean) => this.toggleShop(open),
      buyUpgrade: (id: UpgradeId) => this.buyUpgrade(id),
    };
    void totalTrayCents(counts);
  }
}
