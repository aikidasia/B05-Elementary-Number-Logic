import Phaser from 'phaser';
import { BakeryAudio } from '../audio';
import { createCustomerOrder, generateClusterChoices, getClusterOffsets } from '../orders';
import { DEFAULT_SAVE, loadSaveData, persistSaveData, registerAutoSave } from '../platform';
import {
  BakerPose,
  ClusterChoice,
  CustomerOrder,
  GameScreen,
  GameStateSnapshot,
  SaveData,
} from '../types';

interface ClusterVisual {
  choice: ClusterChoice;
  container: Phaser.GameObjects.Container;
  plate: Phaser.GameObjects.Image;
  muffins: Phaser.GameObjects.Image[];
  badgeBg: Phaser.GameObjects.Graphics;
  badgeText: Phaser.GameObjects.Text;
  homeX: number;
  homeY: number;
  baseScale: number;
  hitZone: Phaser.GameObjects.Zone;
}

const COL_NORM = [0.155, 0.327, 0.5, 0.673, 0.845];
const ROW_NORM = [0.328, 0.672];
const MAX_LIVES = 3;
const BREATH_PENALTY = 2;

export class BakeryScene extends Phaser.Scene {
  // Core state
  private screen: GameScreen = 'title';
  private score = 0;
  private ordersCompleted = 0;
  private lives = MAX_LIVES;
  private streak = 0;
  private prevFilled = -1;
  private saveData: SaveData = { ...DEFAULT_SAVE };
  private isPaused = false;
  private busyAnimating = false;

  // Active order & choices
  private order!: CustomerOrder;
  private choices: ClusterChoice[] = [];
  private selectedClusterIdx = -1;
  private draggingCluster: ClusterVisual | null = null;
  private dragOffsetX = 0;
  private dragOffsetY = 0;
  private bakerPose: BakerPose = 'idle';
  private bakerPoseTimer = 0;
  private steamTimer = 0;
  private elapsedTime = 0;
  private lastGamepadButtons: boolean[] = [];
  private lastGamepadAxisX = 0;

  // Systems
  private audio!: BakeryAudio;
  private unsubAutoSave?: () => void;

  // Layout geometry
  private layoutW = 1280;
  private layoutH = 720;
  private uiScale = 1;
  private trayX = 640;
  private trayY = 340;
  private trayW = 460;
  private trayH = 230;
  private ovenX = 1080;
  private ovenY = 340;
  private bakerX = 180;
  private bakerY = 350;
  private custX = 430;
  private custY = 125;

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private trayDropGlow!: Phaser.GameObjects.Graphics;
  private traySprite!: Phaser.GameObjects.Image;
  private traySlotRings: Phaser.GameObjects.Graphics[] = [];
  private trayMuffinSprites: Array<Phaser.GameObjects.Image | null> = [];
  private trayZone!: Phaser.GameObjects.Zone;
  private bondPlate!: Phaser.GameObjects.Graphics;
  private bondText!: Phaser.GameObjects.Text;

  private ovenSprite!: Phaser.GameObjects.Image;
  private ovenGlow!: Phaser.GameObjects.Graphics;
  private ovenTagBg!: Phaser.GameObjects.Graphics;
  private ovenTagText!: Phaser.GameObjects.Text;

  private bakerSprite!: Phaser.GameObjects.Image;
  private customerFrameBg!: Phaser.GameObjects.Graphics;
  private customerSprite!: Phaser.GameObjects.Image;
  private customerHitZone!: Phaser.GameObjects.Zone;

  private speechBg!: Phaser.GameObjects.Graphics;
  private customerNameText!: Phaser.GameObjects.Text;
  private customerMsgText!: Phaser.GameObjects.Text;
  private patienceBg!: Phaser.GameObjects.Graphics;
  private patienceFill!: Phaser.GameObjects.Graphics;
  private patienceLabel!: Phaser.GameObjects.Text;

  private breathBtn!: Phaser.GameObjects.Container;
  private breathBtnBg!: Phaser.GameObjects.Graphics;
  private breathBtnText!: Phaser.GameObjects.Text;

  // Top HUD
  private hudLeftBg!: Phaser.GameObjects.Graphics;
  private hudStarIcon!: Phaser.GameObjects.Image;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudOrdersText!: Phaser.GameObjects.Text;
  private hudLivesText!: Phaser.GameObjects.Text;
  private hudStreakText!: Phaser.GameObjects.Text;

  private hudRightBg!: Phaser.GameObjects.Graphics;
  private hudBestText!: Phaser.GameObjects.Text;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;

  private clusterVisuals: ClusterVisual[] = [];
  private feedbackText!: Phaser.GameObjects.Text;

  // Overlays (in-canvas, game-cohesive)
  private titleOverlay!: Phaser.GameObjects.Container;
  private gameoverOverlay!: Phaser.GameObjects.Container;

  constructor() {
    super({ key: 'BakeryScene' });
  }

  init(): void {
    this.screen = 'title';
    this.score = 0;
    this.ordersCompleted = 0;
    this.lives = MAX_LIVES;
    this.streak = 0;
    this.prevFilled = -1;
    this.isPaused = false;
    this.busyAnimating = false;
    this.selectedClusterIdx = -1;
    this.draggingCluster = null;
    this.bakerPose = 'idle';
    this.bakerPoseTimer = 0;
    this.steamTimer = 0;
    this.elapsedTime = 0;
    this.clusterVisuals = [];
    this.trayMuffinSprites = new Array(10).fill(null);
    this.traySlotRings = [];
  }

  create(): void {
    this.audio = new BakeryAudio(this, this.saveData.muted);

    // Hydrate saved high score asynchronously without blocking boot
    void loadSaveData().then((loaded) => {
      this.saveData = loaded;
      this.audio.setMuted(loaded.muted);
      this.updateHudText();
      this.updateMuteLabel();
    });

    this.unsubAutoSave = registerAutoSave(() => ({
      ...this.saveData,
      bestScore: Math.max(this.saveData.bestScore, this.score),
      bestOrders: Math.max(this.saveData.bestOrders, this.ordersCompleted),
      muted: this.audio.isMuted(),
    }));

    // Build scene layers
    this.buildWorld();
    this.buildHud();
    this.buildTitleOverlay();
    this.buildGameOverOverlay();

    // Generate initial preview order so live bakery behind title looks warm & full
    this.order = createCustomerOrder(0, -1);
    this.prevFilled = this.order.initialFilled;
    this.choices = generateClusterChoices(10 - this.order.currentFilled, this.order.muffinFlavors[0] ?? 0);

    // Input setup
    this.setupInputs();

    // Initial responsive layout
    this.applyLayout(this.scale.width, this.scale.height);
    this.renderTrayMuffins();
    this.rebuildClusters();
    this.updateHudText();
    this.updateCustomerUi();
    this.updateOvenUi(false);

    // Resize listener with clean teardown
    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', this.handleShutdown, this);

    // Register deterministic window.game handle
    this.registerGameHandle();
  }

  private handleResize = (gameSize: Phaser.Structs.Size): void => {
    if (!this.scene.isActive()) return;
    this.applyLayout(gameSize.width, gameSize.height);
  };

  private handleShutdown(): void {
    this.scale.off('resize', this.handleResize, this);
    this.unsubAutoSave?.();
    this.unsubAutoSave = undefined;
    this.audio?.destroy();
  }

  private buildWorld(): void {
    this.bgImage = this.add.image(0, 0, 'bakery_counter').setOrigin(0.5).setDepth(0);

    // Customer portrait station (top center-left)
    this.customerFrameBg = this.add.graphics().setDepth(10);
    this.customerSprite = this.add.image(0, 0, 'customers', 0).setOrigin(0.5, 0.5).setDepth(11);
    this.customerHitZone = this.add
      .zone(0, 0, 120, 120)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .setDepth(15);
    this.customerHitZone.on('pointerdown', () => {
      if (this.screen === 'playing' && !this.busyAnimating) {
        this.triggerDeepBreath();
      }
    });

    // Customer speech bubble & steaming patience meter
    this.speechBg = this.add.graphics().setDepth(10);
    this.customerNameText = this.add
      .text(0, 0, 'Grandma Rose', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '20px',
        color: '#6b3a1e',
      })
      .setOrigin(0, 0.5)
      .setDepth(12);
    this.customerMsgText = this.add
      .text(0, 0, 'Make 10 muffins, please!', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '16px',
        color: '#4c2c17',
      })
      .setOrigin(0, 0.5)
      .setDepth(12);

    this.patienceBg = this.add.graphics().setDepth(11);
    this.patienceFill = this.add.graphics().setDepth(12);
    this.patienceLabel = this.add
      .text(0, 0, 'Patience', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '13px',
        color: '#7a4a2b',
      })
      .setOrigin(0, 0.5)
      .setDepth(12);

    // Deep Breath calm button
    this.breathBtnBg = this.add.graphics();
    this.breathBtnText = this.add
      .text(0, 0, 'Deep Breath\n(-2 ★)', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '16px',
        color: '#1e5045',
        align: 'center',
      })
      .setOrigin(0.5);
    this.breathBtn = this.add.container(0, 0, [this.breathBtnBg, this.breathBtnText]).setDepth(16);
    this.breathBtn.setSize(136, 52);
    this.breathBtn.setInteractive({ useHandCursor: true });
    this.breathBtn.on('pointerdown', () => {
      if (this.screen === 'playing' && !this.busyAnimating) {
        this.triggerDeepBreath();
      }
    });
    this.breathBtn.on('pointerover', () => this.breathBtn.setScale(1.05));
    this.breathBtn.on('pointerout', () => this.breathBtn.setScale(1));

    // Apprentice Baker (middle left)
    this.bakerSprite = this.add.image(0, 0, 'baker', 0).setOrigin(0.5, 0.55).setDepth(14);

    // 2x5 Copper Muffin Tray (center)
    this.trayDropGlow = this.add.graphics().setDepth(11);
    this.traySprite = this.add.image(0, 0, 'muffin_tray').setOrigin(0.5).setDepth(12);
    this.trayZone = this.add
      .zone(0, 0, 480, 250)
      .setOrigin(0.5)
      .setInteractive({ useHandCursor: true })
      .setDepth(13);
    this.trayZone.on('pointerdown', () => {
      if (this.screen === 'playing' && !this.busyAnimating && this.selectedClusterIdx >= 0) {
        const idx = this.selectedClusterIdx;
        this.selectedClusterIdx = -1;
        this.highlightSelectedCluster();
        this.attemptPlaceCluster(idx);
      }
    });

    for (let i = 0; i < 10; i++) {
      const ring = this.add.graphics().setDepth(13);
      this.traySlotRings.push(ring);
    }

    // Number Bond Pill below tray
    this.bondPlate = this.add.graphics().setDepth(15);
    this.bondText = this.add
      .text(0, 0, '7 + ? = 10', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '26px',
        color: '#5a2d12',
      })
      .setOrigin(0.5)
      .setDepth(16);

    // Countertop Oven (middle right)
    this.ovenGlow = this.add.graphics().setDepth(11);
    this.ovenSprite = this.add.image(0, 0, 'oven', 0).setOrigin(0.5).setDepth(12);
    this.ovenTagBg = this.add.graphics().setDepth(15);
    this.ovenTagText = this.add
      .text(0, 0, 'LOCKED', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '16px',
        color: '#fff6e5',
      })
      .setOrigin(0.5)
      .setDepth(16);

    // Floating feedback banner above tray
    this.feedbackText = this.add
      .text(0, 0, '', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '28px',
        color: '#fff9eb',
        stroke: '#5b2b12',
        strokeThickness: 6,
        align: 'center',
      })
      .setOrigin(0.5)
      .setDepth(50)
      .setAlpha(0);
  }

  private buildHud(): void {
    this.hudLeftBg = this.add.graphics().setDepth(30);
    this.hudStarIcon = this.add.image(0, 0, 'star_tip').setOrigin(0.5).setDepth(31);
    this.hudScoreText = this.add
      .text(0, 0, '0', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '24px',
        color: '#6b3610',
      })
      .setOrigin(0, 0.5)
      .setDepth(31);
    this.hudOrdersText = this.add
      .text(0, 0, 'Orders: 0', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '16px',
        color: '#5c341b',
      })
      .setOrigin(0, 0.5)
      .setDepth(31);
    this.hudLivesText = this.add
      .text(0, 0, '♥♥♥', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '22px',
        color: '#d94d5c',
      })
      .setOrigin(0, 0.5)
      .setDepth(31);
    this.hudStreakText = this.add
      .text(0, 0, '', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '16px',
        color: '#c96f00',
      })
      .setOrigin(0, 0.5)
      .setDepth(31);

    this.hudRightBg = this.add.graphics().setDepth(30);
    this.hudBestText = this.add
      .text(0, 0, 'Best: 0 ★', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '16px',
        color: '#5c341b',
      })
      .setOrigin(1, 0.5)
      .setDepth(31);

    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add
      .text(0, 0, 'SFX', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: '15px',
        color: '#5c341b',
      })
      .setOrigin(0.5);
    this.muteBtn = this.add.container(0, 0, [this.muteBtnBg, this.muteBtnText]).setDepth(32);
    this.muteBtn.setSize(48, 44);
    this.muteBtn.setInteractive({ useHandCursor: true });
    this.muteBtn.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.saveData.muted = muted;
      persistSaveData(this.saveData);
      this.updateMuteLabel();
      if (!muted) this.audio.playSfx('sfx_click', 0.5);
    });
  }

  private buildTitleOverlay(): void {
    this.titleOverlay = this.add.container(0, 0).setDepth(80);
    this.refreshTitleOverlay();
  }

  private refreshTitleOverlay(): void {
    this.titleOverlay.removeAll(true);
    const w = this.layoutW;
    const h = this.layoutH;
    const u = this.uiScale;

    const dim = this.add
      .rectangle(w / 2, h / 2, w, h, 0x2b1508, 0.45)
      .setInteractive();

    const cardW = Math.min(w * 0.86, 580 * Math.max(0.82, u));
    const cardH = Math.min(h * 0.82, 370 * Math.max(0.82, u));
    const cx = w / 2;
    const cy = h / 2;

    const card = this.add.graphics();
    // Warm cozy wooden bakery signboard
    card.fillStyle(0x6b3a1e, 1);
    card.fillRoundedRect(cx - cardW / 2 - 6, cy - cardH / 2 - 6, cardW + 12, cardH + 12, 26);
    card.fillStyle(0xfff6e3, 1);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 22);
    card.lineStyle(4, 0xd89c4a, 1);
    card.strokeRoundedRect(cx - cardW / 2 + 8, cy - cardH / 2 + 8, cardW - 16, cardH - 16, 16);

    const bakerIcon = this.add
      .image(cx - cardW * 0.4, cy - cardH * 0.04, 'baker', 1)
      .setScale(0.34 * Math.max(0.75, u));
    const muffinDeco = this.add
      .image(cx + cardW * 0.4, cy - cardH * 0.04, 'muffins', 0)
      .setScale(0.27 * Math.max(0.75, u));

    const titleFontSize = Math.round(Math.max(28, Math.min(46, 42 * u)));
    const title = this.add
      .text(cx, cy - cardH * 0.31, 'TEN FRAME BAKERY', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: `${titleFontSize}px`,
        color: '#7a3512',
        stroke: '#ffd984',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const subSize = Math.round(Math.max(15, Math.min(19, 18 * u)));
    const subtitle = this.add
      .text(cx, cy - cardH * 0.07, 'Fill each 2x5 tray to make 10!\nUnlock the oven & earn star tips.', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: `${subSize}px`,
        color: '#5a321a',
        align: 'center',
        lineSpacing: 5,
        wordWrap: { width: cardW * 0.54 },
      })
      .setOrigin(0.5);

    const isTouch = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
    const hintCopy = isTouch
      ? 'Drag pastry plates onto the tray • Tap Deep Breath to calm customers'
      : 'Drag pastry plates (or press 1-4) to make 10 • Deep Breath calms customers';
    const hintSize = Math.round(Math.max(13, Math.min(15, 14 * u)));
    const hint = this.add
      .text(cx, cy + cardH * 0.12, hintCopy, {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: `${hintSize}px`,
        color: '#8a5632',
        align: 'center',
        wordWrap: { width: cardW - 44 },
      })
      .setOrigin(0.5);

    const btnW = Math.max(190, Math.round(220 * u));
    const btnH = Math.max(52, Math.round(60 * u));
    const btnY = cy + cardH * 0.31;

    const btnBg = this.add.graphics();
    btnBg.fillStyle(0xb65d18, 1);
    btnBg.fillRoundedRect(-btnW / 2, -btnH / 2 + 4, btnW, btnH, 18);
    btnBg.fillStyle(0xf5b138, 1);
    btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 18);
    btnBg.lineStyle(3, 0xfff5d6, 1);
    btnBg.strokeRoundedRect(-btnW / 2 + 3, -btnH / 2 + 3, btnW - 6, btnH - 6, 15);

    const btnLabel = this.add
      .text(0, -1, 'START BAKING', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: `${Math.round(Math.max(20, 25 * u))}px`,
        color: '#512308',
      })
      .setOrigin(0.5);

    const playBtn = this.add.container(cx, btnY, [btnBg, btnLabel]);
    playBtn.setSize(btnW, btnH);
    playBtn.setInteractive({ useHandCursor: true });
    playBtn.on('pointerover', () => playBtn.setScale(1.05));
    playBtn.on('pointerout', () => playBtn.setScale(1));
    playBtn.on('pointerdown', () => this.startGame());

    // Also allow tapping dim backdrop to start comfortably on touch screens
    dim.on('pointerdown', () => this.startGame());

    this.titleOverlay.add([dim, card, bakerIcon, muffinDeco, title, subtitle, hint, playBtn]);
    this.titleOverlay.setVisible(this.screen === 'title');
  }

  private buildGameOverOverlay(): void {
    this.gameoverOverlay = this.add.container(0, 0).setDepth(85);
    this.gameoverOverlay.setVisible(false);
  }

  private refreshGameOverOverlay(): void {
    this.gameoverOverlay.removeAll(true);
    const w = this.layoutW;
    const h = this.layoutH;
    const u = this.uiScale;

    const dim = this.add.rectangle(w / 2, h / 2, w, h, 0x2b1508, 0.58).setInteractive();
    const cardW = Math.min(w * 0.84, 480 * Math.max(0.82, u));
    const cardH = Math.min(h * 0.78, 330 * Math.max(0.82, u));
    const cx = w / 2;
    const cy = h / 2;

    const card = this.add.graphics();
    card.fillStyle(0x6b3a1e, 1);
    card.fillRoundedRect(cx - cardW / 2 - 6, cy - cardH / 2 - 6, cardW + 12, cardH + 12, 26);
    card.fillStyle(0xfff6e3, 1);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 22);
    card.lineStyle(4, 0xd89c4a, 1);
    card.strokeRoundedRect(cx - cardW / 2 + 8, cy - cardH / 2 + 8, cardW - 16, cardH - 16, 16);

    const heading = this.add
      .text(cx, cy - cardH * 0.3, 'SHIFT COMPLETE!', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: `${Math.round(Math.max(26, 38 * u))}px`,
        color: '#7a3512',
      })
      .setOrigin(0.5);

    const stats = this.add
      .text(
        cx,
        cy - cardH * 0.02,
        `Golden Star Tips: ★ ${this.score}\nOrders Baked: ${this.ordersCompleted}\nBest Tips: ★ ${this.saveData.bestScore}`,
        {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: `${Math.round(Math.max(16, 21 * u))}px`,
          color: '#542e16',
          align: 'center',
          lineSpacing: 8,
        }
      )
      .setOrigin(0.5);

    const btnW = Math.max(190, Math.round(215 * u));
    const btnH = Math.max(50, Math.round(56 * u));
    const btnY = cy + cardH * 0.31;

    const btnBg = this.add.graphics();
    btnBg.fillStyle(0xb65d18, 1);
    btnBg.fillRoundedRect(-btnW / 2, -btnH / 2 + 4, btnW, btnH, 18);
    btnBg.fillStyle(0xf5b138, 1);
    btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 18);

    const btnLabel = this.add
      .text(0, -1, 'BAKE AGAIN', {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: `${Math.round(Math.max(19, 24 * u))}px`,
        color: '#512308',
      })
      .setOrigin(0.5);

    const againBtn = this.add.container(cx, btnY, [btnBg, btnLabel]);
    againBtn.setSize(btnW, btnH);
    againBtn.setInteractive({ useHandCursor: true });
    againBtn.on('pointerover', () => againBtn.setScale(1.05));
    againBtn.on('pointerout', () => againBtn.setScale(1));
    againBtn.on('pointerdown', () => this.startGame());

    this.gameoverOverlay.add([dim, card, heading, stats, againBtn]);
    this.gameoverOverlay.setVisible(this.screen === 'gameover');
  }

  private setupInputs(): void {
    // Global pointer move & up for super-smooth drag-and-drop
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.draggingCluster) return;
      this.draggingCluster.container.setPosition(
        pointer.x + this.dragOffsetX,
        pointer.y + this.dragOffsetY
      );
      this.updateTrayHoverPreview(pointer.x, pointer.y);
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.draggingCluster) return;
      const dragged = this.draggingCluster;
      this.draggingCluster = null;
      this.trayDropGlow.clear();

      const dx = dragged.container.x - dragged.homeX;
      const dy = dragged.container.y - dragged.homeY;
      const movedDist = Math.hypot(dx, dy);

      if (this.isPointOverTray(dragged.container.x, dragged.container.y) || this.isPointOverTray(pointer.x, pointer.y)) {
        const idx = this.clusterVisuals.indexOf(dragged);
        this.attemptPlaceCluster(idx);
      } else if (movedDist < 14) {
        // Quick tap selects cluster (tap tray to place, or tap again to deselect)
        const idx = this.clusterVisuals.indexOf(dragged);
        this.selectedClusterIdx = this.selectedClusterIdx === idx ? -1 : idx;
        this.returnClusterHome(dragged);
        this.highlightSelectedCluster();
        if (this.selectedClusterIdx >= 0) {
          this.showFeedback('Drag or tap the tray!', '#fff6dc');
        }
      } else {
        this.returnClusterHome(dragged);
      }
      this.updateBondReadout();
    });

    // Keyboard shortcuts
    const kb = this.input.keyboard;
    if (kb) {
      kb.on('keydown-SPACE', () => {
        if (this.screen === 'title' || this.screen === 'gameover') this.startGame();
      });
      kb.on('keydown-ENTER', () => {
        if (this.screen === 'title' || this.screen === 'gameover') this.startGame();
      });
      kb.on('keydown-ONE', () => this.tryKeyboardPlace(0));
      kb.on('keydown-TWO', () => this.tryKeyboardPlace(1));
      kb.on('keydown-THREE', () => this.tryKeyboardPlace(2));
      kb.on('keydown-FOUR', () => this.tryKeyboardPlace(3));
      kb.on('keydown-B', () => {
        if (this.screen === 'playing' && !this.busyAnimating) this.triggerDeepBreath();
      });
      kb.on('keydown-M', () => {
        const muted = this.audio.toggleMute();
        this.saveData.muted = muted;
        persistSaveData(this.saveData);
        this.updateMuteLabel();
      });
    }
  }

  private tryKeyboardPlace(idx: number): void {
    if (this.screen !== 'playing' || this.busyAnimating) return;
    if (idx < 0 || idx >= this.choices.length || this.choices[idx].used) return;
    this.audio.unlockAndStartBgm();
    this.attemptPlaceCluster(idx);
  }

  public startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_click', 0.6);

    this.screen = 'playing';
    this.score = 0;
    this.ordersCompleted = 0;
    this.lives = MAX_LIVES;
    this.streak = 0;
    this.busyAnimating = false;
    this.selectedClusterIdx = -1;
    this.draggingCluster = null;
    this.setBakerPose('idle', 0);

    this.titleOverlay.setVisible(false);
    this.gameoverOverlay.setVisible(false);

    this.startNextOrder(false);
    this.updateHudText();
  }

  private startNextOrder(animateEntrance: boolean): void {
    this.busyAnimating = false;
    this.selectedClusterIdx = -1;
    this.order = createCustomerOrder(this.ordersCompleted, this.prevFilled);
    this.prevFilled = this.order.initialFilled;
    this.choices = generateClusterChoices(
      10 - this.order.currentFilled,
      this.order.muffinFlavors[0] ?? 0
    );

    this.renderTrayMuffins();
    this.rebuildClusters();
    this.updateCustomerUi();
    this.updateOvenUi(false);
    this.updateBondReadout();

    if (animateEntrance) {
      this.customerSprite.setScale(0.1);
      this.tweens.add({
        targets: this.customerSprite,
        scale: this.getCustomerBaseScale(),
        duration: 320,
        ease: 'Back.easeOut',
      });
      this.traySprite.setScale(this.trayW / 512 * 0.85, this.trayH / 256 * 0.85);
      this.tweens.add({
        targets: this.traySprite,
        scaleX: this.trayW / 512,
        scaleY: this.trayH / 256,
        duration: 280,
        ease: 'Back.easeOut',
      });
    }
  }

  private applyLayout(w: number, h: number): void {
    this.layoutW = w;
    this.layoutH = h;
    const u = Math.min(w / 1280, h / 720);
    this.uiScale = Math.max(0.54, Math.min(1.25, u));

    // Background cover
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);

    // Top HUD safe margins (keep top-left breathing room on phones)
    const isNarrow = w < 900;
    const padX = Math.max(16, w * 0.018);
    const topY = Math.max(12, h * 0.02);
    const hudH = Math.max(40, Math.round(46 * this.uiScale));

    // Left HUD plate
    const leftW = Math.min(w * 0.42, Math.round(350 * Math.max(0.75, this.uiScale)));
    this.hudLeftBg.clear();
    this.hudLeftBg.fillStyle(0xfff6e5, 0.94);
    this.hudLeftBg.fillRoundedRect(padX, topY, leftW, hudH, 16);
    this.hudLeftBg.lineStyle(3, 0x8f562e, 1);
    this.hudLeftBg.strokeRoundedRect(padX, topY, leftW, hudH, 16);

    const cyHud = topY + hudH / 2;
    this.hudStarIcon.setPosition(padX + 24 * Math.max(0.75, this.uiScale), cyHud);
    this.hudStarIcon.setScale(0.13 * Math.max(0.75, this.uiScale));
    this.hudScoreText
      .setPosition(padX + 42 * Math.max(0.75, this.uiScale), cyHud)
      .setFontSize(`${Math.round(Math.max(17, 23 * this.uiScale))}px`);
    this.hudOrdersText
      .setPosition(padX + leftW * 0.34, cyHud)
      .setFontSize(`${Math.round(Math.max(13, 16 * this.uiScale))}px`);
    this.hudLivesText
      .setPosition(padX + leftW * 0.68, cyHud)
      .setFontSize(`${Math.round(Math.max(16, 21 * this.uiScale))}px`);
    this.hudStreakText
      .setPosition(padX + 10, topY + hudH + 14)
      .setFontSize(`${Math.round(Math.max(13, 16 * this.uiScale))}px`);

    // Right HUD plate + Mute button
    const muteSize = Math.max(44, Math.round(46 * this.uiScale));
    const rightBtnX = w - padX - muteSize / 2;
    this.muteBtn.setPosition(rightBtnX, cyHud);
    this.muteBtn.setSize(muteSize, Math.max(44, hudH));
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(0xfff6e5, 0.94);
    this.muteBtnBg.fillRoundedRect(-muteSize / 2, -hudH / 2, muteSize, hudH, 14);
    this.muteBtnBg.lineStyle(3, 0x8f562e, 1);
    this.muteBtnBg.strokeRoundedRect(-muteSize / 2, -hudH / 2, muteSize, hudH, 14);
    this.muteBtnText.setFontSize(`${Math.round(Math.max(13, 15 * this.uiScale))}px`);

    const bestPlateW = Math.round(Math.max(105, 138 * this.uiScale));
    const bestPlateX = rightBtnX - muteSize / 2 - 10 - bestPlateW;
    this.hudRightBg.clear();
    this.hudRightBg.fillStyle(0xfff6e5, 0.94);
    this.hudRightBg.fillRoundedRect(bestPlateX, topY, bestPlateW, hudH, 16);
    this.hudRightBg.lineStyle(3, 0x8f562e, 1);
    this.hudRightBg.strokeRoundedRect(bestPlateX, topY, bestPlateW, hudH, 16);
    this.hudBestText
      .setPosition(bestPlateX + bestPlateW - 12, cyHud)
      .setFontSize(`${Math.round(Math.max(13, 16 * this.uiScale))}px`);

    // Customer Station (Upper Band)
    const custBandY = topY + hudH + Math.max(46, h * 0.088);
    this.custX = isNarrow ? w * 0.25 : w * 0.30;
    this.custY = custBandY;

    const custScale = this.getCustomerBaseScale();
    const frameR = Math.max(38, Math.round(52 * this.uiScale));
    this.customerFrameBg.clear();
    this.customerFrameBg.fillStyle(0xfff4df, 0.95);
    this.customerFrameBg.fillCircle(this.custX, this.custY, frameR + 4);
    this.customerFrameBg.lineStyle(4, 0x9b6036, 1);
    this.customerFrameBg.strokeCircle(this.custX, this.custY, frameR + 4);

    this.customerSprite.setPosition(this.custX, this.custY).setScale(custScale);
    this.customerHitZone.setPosition(this.custX, this.custY).setSize(frameR * 2.2, frameR * 2.2);

    // Speech bubble + patience meter next to customer
    const speechX = this.custX + frameR + 14;
    const speechW = Math.min(w * 0.34, Math.round(350 * Math.max(0.75, this.uiScale)));
    const speechH = Math.max(70, Math.round(86 * this.uiScale));
    const speechY = this.custY - speechH / 2;

    this.speechBg.clear();
    this.speechBg.fillStyle(0xfff9ec, 0.96);
    this.speechBg.fillRoundedRect(speechX, speechY, speechW, speechH, 16);
    this.speechBg.lineStyle(3, 0xb87b46, 1);
    this.speechBg.strokeRoundedRect(speechX, speechY, speechW, speechH, 16);

    this.customerNameText
      .setPosition(speechX + 14, speechY + speechH * 0.23)
      .setFontSize(`${Math.round(Math.max(15, 20 * this.uiScale))}px`);
    this.customerMsgText
      .setPosition(speechX + 14, speechY + speechH * 0.50)
      .setFontSize(`${Math.round(Math.max(13, 15 * this.uiScale))}px`);
    this.patienceLabel
      .setPosition(speechX + 14, speechY + speechH * 0.78)
      .setFontSize(`${Math.round(Math.max(11, 13 * this.uiScale))}px`);

    // Deep Breath button to right of speech bubble
    const breathW = Math.max(106, Math.round(134 * this.uiScale));
    const breathH = Math.max(46, Math.round(54 * this.uiScale));
    const breathX = Math.min(w - padX - breathW / 2, speechX + speechW + 14 + breathW / 2);
    this.breathBtn.setPosition(breathX, this.custY).setSize(breathW, breathH);
    this.breathBtnBg.clear();
    this.breathBtnBg.fillStyle(0x4b9e8a, 1);
    this.breathBtnBg.fillRoundedRect(-breathW / 2, -breathH / 2 + 3, breathW, breathH, 16);
    this.breathBtnBg.fillStyle(0xb7f0df, 1);
    this.breathBtnBg.fillRoundedRect(-breathW / 2, -breathH / 2, breathW, breathH, 16);
    this.breathBtnBg.lineStyle(3, 0x3b8573, 1);
    this.breathBtnBg.strokeRoundedRect(-breathW / 2, -breathH / 2, breathW, breathH, 16);
    this.breathBtnText.setFontSize(`${Math.round(Math.max(13, 16 * this.uiScale))}px`);

    // Middle Prep Counter: Baker + 2x5 Tray + Oven
    const midY = h * 0.505;
    this.trayW = Math.min(w * 0.42, h * 0.29 * 2, 500);
    this.trayH = this.trayW * 0.5;
    this.trayX = w * 0.49;
    this.trayY = midY;

    this.traySprite.setPosition(this.trayX, this.trayY).setScale(this.trayW / 512, this.trayH / 256);
    this.trayZone.setPosition(this.trayX, this.trayY).setSize(this.trayW + 40, this.trayH + 40);

    // Number bond pill right below tray
    const bondY = this.trayY + this.trayH / 2 + Math.max(22, 26 * this.uiScale);
    this.bondText
      .setPosition(this.trayX, bondY)
      .setFontSize(`${Math.round(Math.max(17, 25 * this.uiScale))}px`);
    this.drawBondPlate();

    // Apprentice Baker on left
    this.bakerX = Math.max(w * 0.13, this.trayX - this.trayW / 2 - Math.max(76, 108 * this.uiScale));
    this.bakerY = midY + 4;
    const bakerScale = Math.min(0.68, Math.max(0.38, 0.62 * this.uiScale));
    this.bakerSprite.setPosition(this.bakerX, this.bakerY).setScale(bakerScale);

    // Bakery Oven on right
    this.ovenX = Math.min(w * 0.87, this.trayX + this.trayW / 2 + Math.max(82, 118 * this.uiScale));
    this.ovenY = midY - 6;
    const ovenScale = Math.min(0.68, Math.max(0.38, 0.62 * this.uiScale));
    this.ovenSprite.setPosition(this.ovenX, this.ovenY).setScale(ovenScale);

    const ovenTagY = this.ovenY + 128 * ovenScale + Math.max(14, 18 * this.uiScale);
    this.ovenTagText
      .setPosition(this.ovenX, ovenTagY)
      .setFontSize(`${Math.round(Math.max(13, 15 * this.uiScale))}px`);

    this.feedbackText
      .setPosition(this.trayX, this.trayY - this.trayH / 2 - Math.max(18, 24 * this.uiScale))
      .setFontSize(`${Math.round(Math.max(18, 28 * this.uiScale))}px`);

    // Reposition tray slots, patience bar, oven tag, clusters, and overlays
    this.renderTrayMuffins();
    this.layoutClusters();
    this.updatePatienceBar();
    this.updateOvenUi(this.order?.currentFilled === 10);
    this.refreshTitleOverlay();
    if (this.screen === 'gameover') {
      this.refreshGameOverOverlay();
    }
  }

  private getCustomerBaseScale(): number {
    return Math.min(0.42, Math.max(0.26, 0.38 * this.uiScale));
  }

  private getSlotWorldPos(slotIndex: number): { x: number; y: number } {
    const row = Math.floor(slotIndex / 5);
    const col = slotIndex % 5;
    const left = this.trayX - this.trayW / 2;
    const top = this.trayY - this.trayH / 2;
    return {
      x: left + COL_NORM[col] * this.trayW,
      y: top + ROW_NORM[row] * this.trayH,
    };
  }

  private renderTrayMuffins(): void {
    // Clear existing muffin sprites
    for (let i = 0; i < 10; i++) {
      if (this.trayMuffinSprites[i]) {
        this.trayMuffinSprites[i]!.destroy();
        this.trayMuffinSprites[i] = null;
      }
      this.traySlotRings[i]?.clear();
    }
    if (!this.order) return;

    const cupDiameter = this.trayW * 0.148;
    const muffinScale = (cupDiameter * 0.96) / 256;

    for (let i = 0; i < 10; i++) {
      const pos = this.getSlotWorldPos(i);
      const flavor = this.order.muffinFlavors[i];

      if (flavor >= 0) {
        const spr = this.add
          .image(pos.x, pos.y, 'muffins', flavor)
          .setOrigin(0.5)
          .setScale(muffinScale)
          .setDepth(14);
        this.trayMuffinSprites[i] = spr;
      } else {
        // Subtle cream dashed-feel inner glow ring on empty slots so ten-frame is crystal clear
        const g = this.traySlotRings[i];
        g.lineStyle(2.5, 0xffe9be, 0.65);
        g.strokeCircle(pos.x, pos.y, cupDiameter * 0.36);
      }
    }
  }

  private rebuildClusters(): void {
    // Destroy old clusters
    for (const cv of this.clusterVisuals) {
      cv.container.destroy(true);
      cv.hitZone.destroy();
    }
    this.clusterVisuals = [];

    for (let i = 0; i < this.choices.length; i++) {
      const choice = this.choices[i];
      const plate = this.add.image(0, 0, 'doily_plate').setOrigin(0.5);

      const muffins: Phaser.GameObjects.Image[] = [];
      const offsets = getClusterOffsets(choice.count);
      for (const off of offsets) {
        const m = this.add.image(off.x, off.y, 'muffins', choice.flavor).setOrigin(0.5);
        muffins.push(m);
      }

      const badgeBg = this.add.graphics();
      const badgeText = this.add
        .text(0, 0, `+${choice.count}`, {
          fontFamily: '"Lilita One", sans-serif',
          fontSize: '20px',
          color: '#5a2d12',
        })
        .setOrigin(0.5);

      const container = this.add
        .container(0, 0, [plate, ...muffins, badgeBg, badgeText])
        .setDepth(22);

      const hitZone = this.add
        .zone(0, 0, 140, 140)
        .setOrigin(0.5)
        .setInteractive({ useHandCursor: true })
        .setDepth(25);

      const cv: ClusterVisual = {
        choice,
        container,
        plate,
        muffins,
        badgeBg,
        badgeText,
        homeX: 0,
        homeY: 0,
        baseScale: 1,
        hitZone,
      };

      hitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.screen !== 'playing' || this.busyAnimating || choice.used) return;
        this.audio.unlockAndStartBgm();
        this.audio.playSfx('sfx_pickup', 0.55);

        this.draggingCluster = cv;
        this.dragOffsetX = cv.container.x - pointer.x;
        this.dragOffsetY = cv.container.y - pointer.y;
        cv.container.setDepth(60);
        this.tweens.add({
          targets: cv.container,
          scale: cv.baseScale * 1.12,
          duration: 90,
          ease: 'Quad.easeOut',
        });
      });

      this.clusterVisuals.push(cv);
    }

    this.layoutClusters();
  }

  private layoutClusters(): void {
    const w = this.layoutW;
    const h = this.layoutH;
    const u = this.uiScale;
    const counterY = h * 0.825;
    const count = this.clusterVisuals.length;
    if (count === 0) return;

    const plateDiameter = Math.min(w * 0.17, h * 0.22, 134 * Math.max(0.75, u));
    const plateScale = plateDiameter / 256;
    const spanW = Math.min(w * 0.78, plateDiameter * 5.2);
    const startX = w / 2 - spanW / 2 + spanW / (count * 2);
    const stepX = spanW / count;

    for (let i = 0; i < count; i++) {
      const cv = this.clusterVisuals[i];
      cv.homeX = startX + i * stepX;
      cv.homeY = counterY;
      cv.baseScale = 1;

      cv.plate.setScale(plateScale);

      const offsets = getClusterOffsets(cv.choice.count);
      const muffinRadius = plateDiameter * (cv.choice.count <= 3 ? 0.34 : cv.choice.count <= 6 ? 0.27 : 0.22);
      const muffinScale = muffinRadius / 256;
      const spread = plateDiameter * 0.33;

      for (let j = 0; j < cv.muffins.length; j++) {
        const off = offsets[j] ?? { x: 0, y: 0 };
        cv.muffins[j].setPosition(off.x * spread, off.y * spread - 4).setScale(muffinScale);
      }

      const badgeY = plateDiameter * 0.44;
      const badgeW = Math.max(46, Math.round(52 * u));
      const badgeH = Math.max(26, Math.round(28 * u));
      cv.badgeBg.clear();
      cv.badgeBg.fillStyle(0xffefc9, 1);
      cv.badgeBg.fillRoundedRect(-badgeW / 2, badgeY - badgeH / 2, badgeW, badgeH, 12);
      cv.badgeBg.lineStyle(2.5, 0x8f562e, 1);
      cv.badgeBg.strokeRoundedRect(-badgeW / 2, badgeY - badgeH / 2, badgeW, badgeH, 12);

      cv.badgeText
        .setPosition(0, badgeY)
        .setFontSize(`${Math.round(Math.max(15, 19 * u))}px`);

      if (this.draggingCluster !== cv) {
        cv.container.setPosition(cv.homeX, cv.homeY).setScale(cv.baseScale);
      }
      cv.hitZone.setPosition(cv.homeX, cv.homeY).setSize(plateDiameter * 1.12, plateDiameter * 1.18);
      cv.container.setVisible(!cv.choice.used);
      cv.hitZone.setVisible(!cv.choice.used);
    }

    this.highlightSelectedCluster();
  }

  private highlightSelectedCluster(): void {
    for (let i = 0; i < this.clusterVisuals.length; i++) {
      const cv = this.clusterVisuals[i];
      if (i === this.selectedClusterIdx && !cv.choice.used) {
        cv.plate.setTint(0xffe69c);
        cv.container.setScale(1.08);
      } else {
        cv.plate.clearTint();
        if (this.draggingCluster !== cv) {
          cv.container.setScale(1);
        }
      }
    }
  }

  private isPointOverTray(x: number, y: number): boolean {
    const pad = 42;
    return (
      x >= this.trayX - this.trayW / 2 - pad &&
      x <= this.trayX + this.trayW / 2 + pad &&
      y >= this.trayY - this.trayH / 2 - pad &&
      y <= this.trayY + this.trayH / 2 + pad
    );
  }

  private updateTrayHoverPreview(px: number, py: number): void {
    this.trayDropGlow.clear();
    if (!this.draggingCluster) return;

    const over =
      this.isPointOverTray(this.draggingCluster.container.x, this.draggingCluster.container.y) ||
      this.isPointOverTray(px, py);

    if (!over) {
      this.updateBondReadout();
      return;
    }

    const total = this.order.currentFilled + this.draggingCluster.choice.count;
    const glowColor = total === 10 ? 0xffd24c : total > 10 ? 0xf26d5b : 0x8ad8c0;

    this.trayDropGlow.lineStyle(6, glowColor, 0.9);
    this.trayDropGlow.strokeRoundedRect(
      this.trayX - this.trayW / 2 - 6,
      this.trayY - this.trayH / 2 - 6,
      this.trayW + 12,
      this.trayH + 12,
      20
    );

    const status =
      total === 10
        ? `${this.order.currentFilled} + ${this.draggingCluster.choice.count} = 10!`
        : total > 10
          ? `${this.order.currentFilled} + ${this.draggingCluster.choice.count} = ${total} (Too many!)`
          : `${this.order.currentFilled} + ${this.draggingCluster.choice.count} = ${total} (Need ${10 - total} more)`;
    this.bondText.setText(status);
    this.drawBondPlate();
  }

  private returnClusterHome(cv: ClusterVisual): void {
    cv.container.setDepth(22);
    this.tweens.add({
      targets: cv.container,
      x: cv.homeX,
      y: cv.homeY,
      scale: cv.baseScale,
      duration: 180,
      ease: 'Back.easeOut',
    });
  }

  public attemptPlaceCluster(clusterIdx: number): void {
    if (this.screen !== 'playing' || this.busyAnimating) return;
    const cv = this.clusterVisuals[clusterIdx];
    if (!cv || cv.choice.used) return;

    const addCount = cv.choice.count;
    const newTotal = this.order.currentFilled + addCount;

    if (newTotal === 10) {
      this.handleExactTen(cv);
    } else if (newTotal > 10) {
      this.handleOverfill(cv, newTotal);
    } else {
      this.handleUnderfill(cv, newTotal);
    }
  }

  private handleExactTen(cv: ClusterVisual): void {
    this.busyAnimating = true;
    cv.choice.used = true;
    cv.container.setVisible(false);
    cv.hitZone.setVisible(false);

    const prevCount = this.order.currentFilled;
    for (let i = prevCount; i < 10; i++) {
      this.order.muffinFlavors[i] = cv.choice.flavor;
    }
    this.order.currentFilled = 10;
    this.renderTrayMuffins();

    // Pop-in bounce on newly added muffins
    for (let i = prevCount; i < 10; i++) {
      const spr = this.trayMuffinSprites[i];
      if (spr) {
        const targetS = spr.scale;
        spr.setScale(targetS * 0.2);
        this.tweens.add({
          targets: spr,
          scale: targetS,
          duration: 240,
          delay: (i - prevCount) * 35,
          ease: 'Back.easeOut',
        });
      }
    }

    // Unlock oven + cheer baker!
    this.audio.playSfx('sfx_exact10', 0.72);
    this.setBakerPose('cheer', 1.4);
    this.updateOvenUi(true);
    this.bondText.setText(`${prevCount} + ${cv.choice.count} = 10! Perfect!`);
    this.drawBondPlate();
    this.customerMsgText.setText('Mmm! Perfect 10! Thank you!');
    this.showFeedback('EXACT 10! OVEN UNLOCKED!', '#ffe875');

    // Calculate star tips
    this.ordersCompleted += 1;
    this.streak += 1;
    const patienceBonus = Math.round((this.order.patience / 100) * 5);
    const streakBonus = Math.min(5, Math.max(0, this.streak - 1));
    const earned = 10 + patienceBonus + streakBonus;
    this.score += earned;

    if (this.score > this.saveData.bestScore) {
      this.saveData.bestScore = this.score;
    }
    if (this.ordersCompleted > this.saveData.bestOrders) {
      this.saveData.bestOrders = this.ordersCompleted;
    }
    persistSaveData(this.saveData);

    // Oven ding + flying golden stars + next order
    this.time.delayedCall(380, () => {
      if (!this.scene.isActive() || this.screen !== 'playing') return;
      this.audio.playSfx('sfx_oven_ding', 0.7);
      this.spawnStarTips(Math.min(5, 2 + Math.floor(earned / 5)));
      this.updateHudText();
    });

    this.time.delayedCall(1250, () => {
      if (!this.scene.isActive() || this.screen !== 'playing') return;
      this.startNextOrder(true);
    });
  }

  private handleOverfill(cv: ClusterVisual, attemptedTotal: number): void {
    this.audio.playSfx('sfx_overfill', 0.7);
    this.setBakerPose('surprised', 1.1);
    this.streak = 0;
    this.updateHudText();

    const overflow = attemptedTotal - 10;
    this.customerMsgText.setText(`Whoa! ${attemptedTotal} is too many!`);
    this.showFeedback(`OVERFILL! (${this.order.currentFilled} + ${cv.choice.count} = ${attemptedTotal})`, '#ff9c8a');

    // Shake tray playfully
    const baseX = this.trayX;
    this.tweens.add({
      targets: this.traySprite,
      x: baseX + 8,
      duration: 55,
      yoyo: true,
      repeat: 3,
      onComplete: () => this.traySprite.setX(baseX),
    });

    // Spawn bouncing overflow muffins that pop off the tray!
    for (let i = 0; i < Math.min(6, overflow + 1); i++) {
      const m = this.add
        .image(this.trayX + Phaser.Math.Between(-40, 40), this.trayY, 'muffins', cv.choice.flavor)
        .setScale(0.24 * this.uiScale)
        .setDepth(55);
      const vx = Phaser.Math.Between(-150, 150);
      const peakY = this.trayY - Phaser.Math.Between(70, 130);
      this.tweens.add({
        targets: m,
        x: m.x + vx,
        y: peakY,
        angle: Phaser.Math.Between(-180, 180),
        duration: 280,
        ease: 'Quad.easeOut',
        onComplete: () => {
          this.tweens.add({
            targets: m,
            y: peakY + 140,
            alpha: 0,
            duration: 300,
            ease: 'Quad.easeIn',
            onComplete: () => m.destroy(),
          });
        },
      });
    }

    this.returnClusterHome(cv);
    this.updateBondReadout();
  }

  private handleUnderfill(cv: ClusterVisual, newTotal: number): void {
    this.audio.playSfx('sfx_place', 0.6);
    this.time.delayedCall(120, () => {
      if (this.scene.isActive()) this.audio.playSfx('sfx_underfill', 0.55);
    });

    const prevCount = this.order.currentFilled;
    for (let i = prevCount; i < newTotal; i++) {
      this.order.muffinFlavors[i] = cv.choice.flavor;
    }
    this.order.currentFilled = newTotal;
    this.renderTrayMuffins();

    const remaining = 10 - newTotal;
    this.customerMsgText.setText(`Almost! Need ${remaining} more to make 10.`);
    this.showFeedback(`OVEN LOCKED • Need ${remaining} more!`, '#ffe5b4');

    // Subtle oven lock rattle
    const ox = this.ovenX;
    this.tweens.add({
      targets: this.ovenSprite,
      x: ox + 5,
      duration: 50,
      yoyo: true,
      repeat: 2,
      onComplete: () => this.ovenSprite.setX(ox),
    });

    // Refresh pastry counter clusters so the exact remaining complement is always available!
    this.choices = generateClusterChoices(remaining, cv.choice.flavor);
    this.rebuildClusters();
    this.updateOvenUi(false);
    this.updateBondReadout();
  }

  public triggerDeepBreath(): void {
    if (this.screen !== 'playing' || this.busyAnimating) return;
    this.audio.unlockAndStartBgm();
    this.audio.playSfx('sfx_breathe', 0.72);

    this.order.patience = this.order.maxPatience;
    this.order.breathsTaken += 1;
    this.score = Math.max(0, this.score - BREATH_PENALTY);

    this.setBakerPose('breathe', 1.3);
    this.customerMsgText.setText('Aah, deep breath... take your time!');
    this.showFeedback(`Deep Breath! Patience Reset (-${BREATH_PENALTY} ★)`, '#b7f5e1');
    this.updateHudText();
    this.updatePatienceBar();

    // Expanding calm mint aura rings around customer
    for (let i = 0; i < 2; i++) {
      const ring = this.add.circle(this.custX, this.custY, 32, 0xb7f0df, 0).setDepth(40);
      ring.setStrokeStyle(4, 0x8de0c8, 0.85);
      this.tweens.add({
        targets: ring,
        scale: 2.6,
        alpha: 0,
        duration: 680,
        delay: i * 160,
        ease: 'Sine.easeOut',
        onComplete: () => ring.destroy(),
      });
    }
  }

  private spawnStarTips(count: number): void {
    this.audio.playSfx('sfx_star', 0.65);
    const targetX = this.hudStarIcon.x;
    const targetY = this.hudStarIcon.y;

    for (let i = 0; i < count; i++) {
      const star = this.add
        .image(this.custX + Phaser.Math.Between(-24, 24), this.custY, 'star_tip')
        .setScale(0.18 * this.uiScale)
        .setDepth(65);
      this.tweens.add({
        targets: star,
        x: targetX,
        y: targetY,
        scale: 0.12 * this.uiScale,
        angle: 360,
        duration: 540,
        delay: i * 75,
        ease: 'Cubic.easeInOut',
        onComplete: () => {
          star.destroy();
          this.tweens.add({
            targets: this.hudStarIcon,
            scale: 0.17 * Math.max(0.75, this.uiScale),
            duration: 90,
            yoyo: true,
          });
        },
      });
    }
  }

  private setBakerPose(pose: BakerPose, durationSec: number): void {
    this.bakerPose = pose;
    this.bakerPoseTimer = durationSec;
    const frameMap: Record<BakerPose, number> = {
      idle: 0,
      cheer: 1,
      surprised: 2,
      breathe: 3,
    };
    this.bakerSprite.setFrame(frameMap[pose]);

    if (pose === 'cheer') {
      this.tweens.add({
        targets: this.bakerSprite,
        y: this.bakerY - 14,
        duration: 160,
        yoyo: true,
        repeat: 1,
        ease: 'Sine.easeOut',
      });
    }
  }

  private showFeedback(msg: string, color: string): void {
    this.tweens.killTweensOf(this.feedbackText);
    this.feedbackText.setText(msg).setColor(color).setAlpha(1).setScale(0.85);
    this.tweens.add({
      targets: this.feedbackText,
      scale: 1,
      duration: 140,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.tweens.add({
          targets: this.feedbackText,
          alpha: 0,
          duration: 380,
          delay: 900,
        });
      },
    });
  }

  private updateHudText(): void {
    this.hudScoreText.setText(`${this.score}`);
    this.hudOrdersText.setText(`Orders: ${this.ordersCompleted}`);
    const hearts = '♥'.repeat(Math.max(0, this.lives)) + '♡'.repeat(Math.max(0, MAX_LIVES - this.lives));
    this.hudLivesText.setText(hearts);
    this.hudStreakText.setText(this.streak >= 2 ? `Warm Streak x${this.streak}!` : '');
    this.hudBestText.setText(`Best: ${Math.max(this.saveData.bestScore, this.score)} ★`);
  }

  private updateMuteLabel(): void {
    this.muteBtnText.setText(this.audio.isMuted() ? 'OFF' : 'SFX');
  }

  private updateCustomerUi(): void {
    if (!this.order) return;
    this.customerSprite.setFrame(this.order.customerFrame);
    this.customerNameText.setText(this.order.customerName);
    this.customerMsgText.setText(`I have ${this.order.currentFilled}. Let's make 10!`);
    this.updatePatienceBar();
  }

  private updatePatienceBar(): void {
    if (!this.order) return;
    const isNarrow = this.layoutW < 900;
    const frameR = Math.max(38, Math.round(52 * this.uiScale));
    const speechX = this.custX + frameR + 14;
    const speechW = Math.min(this.layoutW * 0.34, Math.round(350 * Math.max(0.75, this.uiScale)));
    const speechH = Math.max(70, Math.round(86 * this.uiScale));
    const speechY = this.custY - speechH / 2;

    const barX = speechX + (isNarrow ? 68 : 76);
    const barW = Math.max(70, speechW - (isNarrow ? 82 : 92));
    const barH = Math.max(12, Math.round(14 * this.uiScale));
    const barY = speechY + speechH * 0.78 - barH / 2;

    const pct = Phaser.Math.Clamp(this.order.patience / this.order.maxPatience, 0, 1);
    const fillColor = pct > 0.55 ? 0x5dc49c : pct > 0.28 ? 0xf2b544 : 0xe55d55;

    this.patienceBg.clear();
    this.patienceBg.fillStyle(0xe8d5bc, 1);
    this.patienceBg.fillRoundedRect(barX, barY, barW, barH, 7);

    this.patienceFill.clear();
    if (pct > 0.01) {
      this.patienceFill.fillStyle(fillColor, 1);
      this.patienceFill.fillRoundedRect(barX, barY, Math.max(10, barW * pct), barH, 7);
    }
  }

  private updateOvenUi(unlocked: boolean): void {
    this.ovenSprite.setFrame(unlocked ? 1 : 0);
    this.ovenGlow.clear();

    const need = this.order ? Math.max(0, 10 - this.order.currentFilled) : 0;
    if (unlocked) {
      this.ovenGlow.fillStyle(0xffcf56, 0.38);
      this.ovenGlow.fillCircle(this.ovenX, this.ovenY, 96 * this.uiScale);
      this.ovenTagText.setText('BAKING! 10/10');
    } else {
      this.ovenTagText.setText(`LOCKED • Need ${need}`);
    }

    const tagW = Math.max(112, this.ovenTagText.width + 22);
    const tagH = Math.max(26, Math.round(28 * this.uiScale));
    this.ovenTagBg.clear();
    this.ovenTagBg.fillStyle(unlocked ? 0xd98218 : 0x6b3e22, 0.95);
    this.ovenTagBg.fillRoundedRect(
      this.ovenTagText.x - tagW / 2,
      this.ovenTagText.y - tagH / 2,
      tagW,
      tagH,
      12
    );
  }

  private updateBondReadout(): void {
    if (!this.order) return;
    if (this.order.currentFilled === 10) {
      this.bondText.setText('10 / 10 — READY TO BAKE!');
    } else {
      this.bondText.setText(`${this.order.currentFilled} + ? = 10`);
    }
    this.drawBondPlate();
  }

  private drawBondPlate(): void {
    const padX = 24;
    const plateW = Math.max(180, this.bondText.width + padX * 2);
    const plateH = Math.max(34, Math.round(40 * this.uiScale));
    this.bondPlate.clear();
    this.bondPlate.fillStyle(0xfff6e5, 0.96);
    this.bondPlate.fillRoundedRect(
      this.bondText.x - plateW / 2,
      this.bondText.y - plateH / 2,
      plateW,
      plateH,
      16
    );
    this.bondPlate.lineStyle(3, 0xc7893b, 1);
    this.bondPlate.strokeRoundedRect(
      this.bondText.x - plateW / 2,
      this.bondText.y - plateH / 2,
      plateW,
      plateH,
      16
    );
  }

  private stepSimulation(dtSec: number): void {
    if (this.isPaused) return;
    this.elapsedTime += dtSec;

    // Subtle cozy idle bob for baker & customer
    if (this.bakerPose === 'idle') {
      this.bakerSprite.y = this.bakerY + Math.sin(this.elapsedTime * 2.4) * 3;
    }
    this.customerSprite.y = this.custY + Math.sin(this.elapsedTime * 2.1 + 1.2) * 2.5;

    // Reset temporary baker pose back to idle
    if (this.bakerPoseTimer > 0) {
      this.bakerPoseTimer -= dtSec;
      if (this.bakerPoseTimer <= 0) {
        this.setBakerPose('idle', 0);
      }
    }

    if (this.screen !== 'playing' || this.busyAnimating) return;

    // Drain customer patience smoothly
    this.order.patience = Math.max(0, this.order.patience - this.order.patienceDrainPerSec * dtSec);
    this.updatePatienceBar();

    // Emit gentle steam puffs when customer patience gets warm/low
    if (this.order.patience < 68) {
      this.steamTimer += dtSec;
      const interval = this.order.patience < 30 ? 0.35 : 0.65;
      if (this.steamTimer >= interval) {
        this.steamTimer = 0;
        this.spawnSteamPuff();
      }
    }

    // Patience ran out!
    if (this.order.patience <= 0) {
      this.handlePatienceExpired();
    }
  }

  private spawnSteamPuff(): void {
    const puff = this.add
      .circle(
        this.custX + Phaser.Math.Between(-22, 22),
        this.custY - 36 * this.uiScale,
        Phaser.Math.Between(6, 10) * this.uiScale,
        0xffffff,
        0.55
      )
      .setDepth(28);
    this.tweens.add({
      targets: puff,
      y: puff.y - 38 * this.uiScale,
      x: puff.x + Phaser.Math.Between(-12, 12),
      scale: 1.8,
      alpha: 0,
      duration: 750,
      ease: 'Sine.easeOut',
      onComplete: () => puff.destroy(),
    });
  }

  private handlePatienceExpired(): void {
    this.busyAnimating = true;
    this.audio.playSfx('sfx_underfill', 0.65);
    this.setBakerPose('surprised', 1.0);
    this.lives = Math.max(0, this.lives - 1);
    this.streak = 0;
    this.updateHudText();

    if (this.lives <= 0) {
      this.screen = 'gameover';
      if (this.score > this.saveData.bestScore) {
        this.saveData.bestScore = this.score;
      }
      if (this.ordersCompleted > this.saveData.bestOrders) {
        this.saveData.bestOrders = this.ordersCompleted;
      }
      persistSaveData(this.saveData);
      this.refreshGameOverOverlay();
      this.gameoverOverlay.setVisible(true);
      return;
    }

    this.showFeedback('Customer had to head out! Next order...', '#ffd0a6');
    this.time.delayedCall(950, () => {
      if (!this.scene.isActive() || this.screen !== 'playing') return;
      this.startNextOrder(true);
    });
  }

  private pollHardwareGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    let pad: Gamepad | null = null;
    for (let i = 0; i < pads.length; i++) {
      if (pads[i]?.connected) {
        pad = pads[i];
        break;
      }
    }
    if (!pad) return;

    const pressed = (idx: number): boolean => {
      const cur = Boolean(pad!.buttons[idx]?.pressed);
      const prev = Boolean(this.lastGamepadButtons[idx]);
      return cur && !prev;
    };

    const axisX = pad.axes[0] ?? 0;
    if (this.screen === 'title' || this.screen === 'gameover') {
      if (pressed(0) || pressed(9)) this.startGame();
    } else if (this.screen === 'playing' && !this.busyAnimating) {
      if (pressed(14) || (axisX < -0.55 && this.lastGamepadAxisX >= -0.55)) {
        this.selectedClusterIdx = (this.selectedClusterIdx <= 0 ? this.choices.length - 1 : this.selectedClusterIdx - 1);
        this.highlightSelectedCluster();
      } else if (pressed(15) || (axisX > 0.55 && this.lastGamepadAxisX <= 0.55)) {
        this.selectedClusterIdx = (this.selectedClusterIdx + 1) % this.choices.length;
        this.highlightSelectedCluster();
      } else if (pressed(0) && this.selectedClusterIdx >= 0) {
        const idx = this.selectedClusterIdx;
        this.selectedClusterIdx = -1;
        this.highlightSelectedCluster();
        this.attemptPlaceCluster(idx);
      } else if (pressed(1) || pressed(3)) {
        this.triggerDeepBreath();
      }
    }

    this.lastGamepadAxisX = axisX;
    this.lastGamepadButtons = pad.buttons.map((b) => b.pressed);
  }

  update(_time: number, delta: number): void {
    const dtSec = Math.min(0.1, delta / 1000);
    this.pollHardwareGamepad();
    this.stepSimulation(dtSec);
  }

  private getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      bestScore: Math.max(this.saveData.bestScore, this.score),
      ordersCompleted: this.ordersCompleted,
      lives: this.lives,
      maxLives: MAX_LIVES,
      streak: this.streak,
      trayFilled: this.order ? this.order.currentFilled : 0,
      trayNeeded: this.order ? Math.max(0, 10 - this.order.currentFilled) : 10,
      patience: this.order ? Math.round(this.order.patience) : 100,
      ovenUnlocked: this.order ? this.order.currentFilled === 10 : false,
      clusters: this.choices.map((c) => (c.used ? 0 : c.count)),
      player: {
        x: Math.round(this.bakerX),
        y: Math.round(this.bakerY),
        pose: this.bakerPose,
      },
    };
  }

  private registerGameHandle(): void {
    const sceneRef = this;
    window.game = {
      get state(): GameStateSnapshot {
        return sceneRef.getStateSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sceneRef.stepSimulation(dt);
        }
      },
      pause(): void {
        sceneRef.isPaused = true;
      },
      resume(): void {
        sceneRef.isPaused = false;
      },
      startGame(): void {
        sceneRef.startGame();
      },
      placeClusterIndex(index: number): void {
        sceneRef.attemptPlaceCluster(index);
      },
      triggerDeepBreath(): void {
        sceneRef.triggerDeepBreath();
      },
    };
  }
}
