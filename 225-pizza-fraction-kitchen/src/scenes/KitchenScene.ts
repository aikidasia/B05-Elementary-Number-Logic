import Phaser from 'phaser';
import { kitchenAudio } from '../audio';
import {
  buildRectSlices,
  buildRoundSlices,
  evaluateFairness,
  getIdealRectCuts,
  getIdealRoundSpokes,
  normalizeAngle,
  snapRadialAngle,
  snapRectCoord,
} from '../fractionMath';
import { CRITIC_QUIPS, SHIFT_ORDERS } from '../orders';
import { createRectSliceTexture, createRoundSliceTexture } from '../sliceRenderer';
import {
  CutOrientation,
  FairnessEvaluation,
  GameScreen,
  GameStateSnapshot,
  KitchenPhase,
  OrderSpec,
} from '../types';

interface InteractiveSlice {
  index: number;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  badgeBg: Phaser.GameObjects.Graphics;
  badgeText: Phaser.GameObjects.Text;
  texKey: string;
  homeX: number;
  homeY: number;
  onPlate: boolean;
  plateSlot: number;
}

interface ButtonObj {
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  w: number;
  h: number;
  enabled: boolean;
  baseColor: number;
  borderColor: number;
}

interface LayoutMetrics {
  w: number;
  h: number;
  s: number;
  topH: number;
  ticketX: number;
  ticketY: number;
  ticketW: number;
  ticketH: number;
  panX: number;
  panY: number;
  panRadius: number;
  rectW: number;
  rectH: number;
  plateX: number;
  plateY: number;
  plateRadius: number;
  bellX: number;
  bellY: number;
}

export class KitchenScene extends Phaser.Scene {
  // Core state
  private screen: GameScreen = 'title';
  private phase: KitchenPhase = 'cutting';
  private orderIndex = 0;
  private score = 0;
  private patience = 100;
  private readonly maxPatience = 100;
  private streak = 0;
  private pristineCount = 0;
  private mistakesOnOrder = 0;
  private consecutiveMistakes = 0;
  private cleanupTimer = 0;
  private readonly cleanupDuration = 2.3;
  private elapsedTime = 0;
  private sliceGenCounter = 0;

  // Cutting state
  private spokeAngles: number[] = [];
  private vCuts: number[] = [];
  private hCuts: number[] = [];
  private cutHistory: Array<{ type: 'spoke' | 'v' | 'h' }> = [];
  private rectCutMode: CutOrientation = 'vertical';
  private pointerHoveringPan = false;
  private hoverAngle = 0;
  private hoverNormX = 0.5;
  private hoverNormY = 0.5;
  private lastEvaluation: FairnessEvaluation | null = null;
  private failHighlightTimer = 0;
  private failSliceIndices: number[] = [];

  // Serving state
  private slices: InteractiveSlice[] = [];
  private activeDragSlice: InteractiveSlice | null = null;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = false;

  // Layout cache
  private m!: LayoutMetrics;

  // Background & static props
  private counterTile!: Phaser.GameObjects.TileSprite;
  private vignetteGfx!: Phaser.GameObjects.Graphics;
  private stoneOven!: Phaser.GameObjects.Image;
  private emberParticles: Array<{ x: number; y: number; vy: number; alpha: number; r: number; life: number }> = [];
  private emberGfx!: Phaser.GameObjects.Graphics;

  // Top HUD
  private hudBarGfx!: Phaser.GameObjects.Graphics;
  private orderProgressText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private streakText!: Phaser.GameObjects.Text;
  private criticMedallionGfx!: Phaser.GameObjects.Graphics;
  private criticPortrait!: Phaser.GameObjects.Sprite;
  private patienceBarGfx!: Phaser.GameObjects.Graphics;
  private patienceLabelText!: Phaser.GameObjects.Text;
  private criticSpeechBg!: Phaser.GameObjects.Graphics;
  private criticSpeechText!: Phaser.GameObjects.Text;
  private muteBtn!: ButtonObj;

  // Left Order Ticket
  private ticketContainer!: Phaser.GameObjects.Container;
  private ticketGfx!: Phaser.GameObjects.Graphics;
  private ticketTitleText!: Phaser.GameObjects.Text;
  private ticketPanBadge!: Phaser.GameObjects.Text;
  private ticketNumText!: Phaser.GameObjects.Text;
  private ticketDenText!: Phaser.GameObjects.Text;
  private ticketSubText!: Phaser.GameObjects.Text;
  private stampContainer!: Phaser.GameObjects.Container;
  private stampGfx!: Phaser.GameObjects.Graphics;
  private stampText!: Phaser.GameObjects.Text;

  // Center Cutting Station
  private stepBannerGfx!: Phaser.GameObjects.Graphics;
  private stepBannerText!: Phaser.GameObjects.Text;
  private peelSprite!: Phaser.GameObjects.Image;
  private rectTrayGfx!: Phaser.GameObjects.Graphics;
  private pizzaSprite!: Phaser.GameObjects.Image;
  private panGuideGfx!: Phaser.GameObjects.Graphics;
  private cutOverlayGfx!: Phaser.GameObjects.Graphics;
  private sensorSweepGfx!: Phaser.GameObjects.Graphics;
  private sensorPillGfx!: Phaser.GameObjects.Graphics;
  private sensorPillText!: Phaser.GameObjects.Text;
  private panHitZone!: Phaser.GameObjects.Zone;

  // Cutting Action Buttons
  private orientBtn!: ButtonObj;
  private undoBtn!: ButtonObj;
  private clearBtn!: ButtonObj;
  private checkBtn!: ButtonObj;

  // Right Serving Station
  private plateCounterBg!: Phaser.GameObjects.Graphics;
  private plateCounterText!: Phaser.GameObjects.Text;
  private plateSprite!: Phaser.GameObjects.Image;
  private plateRingGfx!: Phaser.GameObjects.Graphics;
  private bellSprite!: Phaser.GameObjects.Image;
  private serveBtn!: ButtonObj;

  // Cleanup overlay
  private cleanupContainer!: Phaser.GameObjects.Container;
  private cleanupGfx!: Phaser.GameObjects.Graphics;
  private cleanupText!: Phaser.GameObjects.Text;
  private cleanupBarGfx!: Phaser.GameObjects.Graphics;

  // Title & End Modals
  private titleContainer!: Phaser.GameObjects.Container;
  private titleBackdrop!: Phaser.GameObjects.Rectangle;
  private titleCardGfx!: Phaser.GameObjects.Graphics;
  private titleChef!: Phaser.GameObjects.Image;
  private titleHeading!: Phaser.GameObjects.Text;
  private titleTagline!: Phaser.GameObjects.Text;
  private startBtn!: ButtonObj;

  private endContainer!: Phaser.GameObjects.Container;
  private endBackdrop!: Phaser.GameObjects.Rectangle;
  private endCardGfx!: Phaser.GameObjects.Graphics;
  private endTitleText!: Phaser.GameObjects.Text;
  private endStarsText!: Phaser.GameObjects.Text;
  private endStatsText!: Phaser.GameObjects.Text;
  private restartBtn!: ButtonObj;

  // Resize handler reference for clean unsubscribe
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super('KitchenScene');
  }

  init(): void {
    this.screen = 'title';
    this.phase = 'cutting';
    this.orderIndex = 0;
    this.score = 0;
    this.patience = this.maxPatience;
    this.streak = 0;
    this.pristineCount = 0;
    this.mistakesOnOrder = 0;
    this.consecutiveMistakes = 0;
    this.cleanupTimer = 0;
    this.elapsedTime = 0;
    this.spokeAngles = [];
    this.vCuts = [];
    this.hCuts = [];
    this.cutHistory = [];
    this.rectCutMode = 'vertical';
    this.pointerHoveringPan = false;
    this.hoverAngle = 0;
    this.hoverNormX = 0.5;
    this.hoverNormY = 0.5;
    this.lastEvaluation = null;
    this.failHighlightTimer = 0;
    this.failSliceIndices = [];
    this.slices = [];
    this.activeDragSlice = null;
    this.emberParticles = [];
  }

  create(): void {
    this.computeMetrics(this.scale.width, this.scale.height);

    // 1. Background terracotta counter
    this.counterTile = this.add.tileSprite(0, 0, this.m.w, this.m.h, 'trattoria_counter').setOrigin(0, 0);
    this.counterTile.setDepth(0);

    this.vignetteGfx = this.add.graphics().setDepth(1);

    // Stone oven accent in bottom-left corner
    this.stoneOven = this.add.image(0, 0, 'stone_oven_top').setDepth(2).setAlpha(0.95);
    this.emberGfx = this.add.graphics().setDepth(3);

    // 2. Top HUD
    this.hudBarGfx = this.add.graphics().setDepth(20);
    this.orderProgressText = this.add.text(0, 0, 'ORDER 1/8', {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: '22px',
      color: '#fff4dc',
      stroke: '#3c190a',
      strokeThickness: 4,
    }).setDepth(22).setOrigin(0, 0.5);

    this.scoreText = this.add.text(0, 0, '$0', {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: '24px',
      color: '#ffd65c',
      stroke: '#3c190a',
      strokeThickness: 4,
    }).setDepth(22).setOrigin(0, 0.5);

    this.streakText = this.add.text(0, 0, '', {
      fontFamily: '"Varela Round", sans-serif',
      fontSize: '14px',
      color: '#ffdf8c',
      stroke: '#3c190a',
      strokeThickness: 3,
    }).setDepth(22).setOrigin(0, 0.5);

    this.criticMedallionGfx = this.add.graphics().setDepth(21);
    this.criticPortrait = this.add.sprite(0, 0, 'critic_portraits', 0).setDepth(22);
    // Portrait head sits around y=0.68 of the 512px frame
    this.criticPortrait.setOrigin(0.5, 0.68);

    this.patienceBarGfx = this.add.graphics().setDepth(21);
    this.patienceLabelText = this.add.text(0, 0, 'CRITIC PATIENCE', {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: '14px',
      color: '#fff0d2',
      stroke: '#3c190a',
      strokeThickness: 3,
    }).setDepth(22).setOrigin(0, 0.5);

    this.criticSpeechBg = this.add.graphics().setDepth(21);
    this.criticSpeechText = this.add.text(0, 0, CRITIC_QUIPS.waiting[0], {
      fontFamily: '"Varela Round", sans-serif',
      fontSize: '14px',
      color: '#431d0b',
    }).setDepth(22).setOrigin(0.5, 0.5);

    this.muteBtn = this.createButton(0, 0, 92, 44, kitchenAudio.isMuted() ? 'MUTED' : 'SOUND', 0x6b3218, 0xd89c54, () => {
      kitchenAudio.unlockAndStartBgm();
      const muted = kitchenAudio.toggleMute();
      this.muteBtn.label.setText(muted ? 'MUTED' : 'SOUND');
      if (!muted) kitchenAudio.play('click');
    }, 23);

    // 3. Left Order Ticket
    this.ticketContainer = this.add.container(0, 0).setDepth(10);
    this.ticketGfx = this.add.graphics();
    this.ticketTitleText = this.add.text(0, 0, '', {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: '20px',
      color: '#471e0c',
      align: 'center',
      wordWrap: { width: 220 },
    }).setOrigin(0.5, 0);

    this.ticketPanBadge = this.add.text(0, 0, 'ROUND PIE', {
      fontFamily: '"Varela Round", sans-serif',
      fontSize: '13px',
      color: '#ffffff',
      backgroundColor: '#b84220',
      padding: { x: 8, y: 3 },
    }).setOrigin(0.5, 0.5);

    this.ticketNumText = this.add.text(0, 0, '1', {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: '52px',
      color: '#b82a18',
    }).setOrigin(0.5, 0.5);

    this.ticketDenText = this.add.text(0, 0, '2', {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: '52px',
      color: '#471e0c',
    }).setOrigin(0.5, 0.5);

    this.ticketSubText = this.add.text(0, 0, '', {
      fontFamily: '"Varela Round", sans-serif',
      fontSize: '15px',
      color: '#5a2b14',
      align: 'center',
      wordWrap: { width: 210 },
    }).setOrigin(0.5, 0.5);

    this.stampContainer = this.add.container(0, 0).setVisible(false);
    this.stampGfx = this.add.graphics();
    this.stampText = this.add.text(0, 0, 'PERFETTO!', {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: '22px',
      color: '#b51e16',
    }).setOrigin(0.5, 0.5);
    this.stampContainer.add([this.stampGfx, this.stampText]);

    this.ticketContainer.add([
      this.ticketGfx,
      this.ticketTitleText,
      this.ticketPanBadge,
      this.ticketNumText,
      this.ticketDenText,
      this.ticketSubText,
      this.stampContainer,
    ]);

    // 4. Center Cutting Station
    this.stepBannerGfx = this.add.graphics().setDepth(12);
    this.stepBannerText = this.add.text(0, 0, '', {
      fontFamily: '"Varela Round", sans-serif',
      fontSize: '16px',
      color: '#fff6e0',
      align: 'center',
    }).setDepth(13).setOrigin(0.5, 0.5);

    this.peelSprite = this.add.image(0, 0, 'wooden_peel').setDepth(4).setOrigin(0.5, 0.42);
    this.rectTrayGfx = this.add.graphics().setDepth(4);
    this.pizzaSprite = this.add.image(0, 0, 'pizza_margherita_round').setDepth(5).setOrigin(0.5, 0.5);
    this.panGuideGfx = this.add.graphics().setDepth(6);
    this.cutOverlayGfx = this.add.graphics().setDepth(8);
    this.sensorSweepGfx = this.add.graphics().setDepth(9);

    this.sensorPillGfx = this.add.graphics().setDepth(12);
    this.sensorPillText = this.add.text(0, 0, 'Fairness Sensor: Ready', {
      fontFamily: '"Varela Round", sans-serif',
      fontSize: '14px',
      color: '#fff8e8',
    }).setDepth(13).setOrigin(0.5, 0.5);

    this.panHitZone = this.add.zone(0, 0, 300, 300).setInteractive({ cursor: 'crosshair' }).setDepth(7);

    // Cutting action buttons
    this.orientBtn = this.createButton(0, 0, 126, 44, 'CUT: VERT |', 0x5c3621, 0xe8b66b, () => {
      if (this.phase !== 'cutting') return;
      kitchenAudio.play('click');
      this.rectCutMode = this.rectCutMode === 'vertical' ? 'horizontal' : 'vertical';
      this.orientBtn.label.setText(this.rectCutMode === 'vertical' ? 'CUT: VERT |' : 'CUT: HORIZ —');
      this.redrawCutOverlays();
    }, 14);

    this.undoBtn = this.createButton(0, 0, 88, 44, 'UNDO', 0x7c3b20, 0xe8b66b, () => {
      if (this.phase !== 'cutting') return;
      this.undoLastCut();
    }, 14);

    this.clearBtn = this.createButton(0, 0, 92, 44, 'CLEAR', 0x8a2e1e, 0xf09b78, () => {
      if (this.phase !== 'cutting') return;
      this.clearAllCuts();
    }, 14);

    this.checkBtn = this.createButton(0, 0, 158, 46, 'SLICE & CHECK', 0x267c46, 0x8be6a3, () => {
      if (this.phase !== 'cutting') return;
      this.runFairnessCheck();
    }, 14);

    // 5. Right Serving Station
    this.plateCounterBg = this.add.graphics().setDepth(12);
    this.plateCounterText = this.add.text(0, 0, 'PLATE: 0', {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: '20px',
      color: '#fff6e0',
      stroke: '#3c190a',
      strokeThickness: 3,
    }).setDepth(13).setOrigin(0.5, 0.5);

    this.plateSprite = this.add.image(0, 0, 'serving_plate').setDepth(4).setOrigin(0.5, 0.5);
    this.plateRingGfx = this.add.graphics().setDepth(5);

    this.bellSprite = this.add.image(0, 0, 'service_bell').setDepth(12).setInteractive({ useHandCursor: true });
    this.bellSprite.on('pointerdown', () => {
      if (this.screen === 'playing' && this.phase === 'serving') {
        this.ringBellAndServe();
      }
    });

    this.serveBtn = this.createButton(0, 0, 146, 46, 'RING & SERVE', 0xc97b16, 0xffe484, () => {
      if (this.screen === 'playing' && this.phase === 'serving') {
        this.ringBellAndServe();
      }
    }, 14);

    // 6. Rush-Hour Cleanup Overlay
    this.cleanupContainer = this.add.container(0, 0).setDepth(30).setVisible(false);
    this.cleanupGfx = this.add.graphics();
    this.cleanupBarGfx = this.add.graphics();
    this.cleanupText = this.add.text(0, -18, 'RUSH-HOUR CLEANUP!\nSweeping flour mess...', {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: '24px',
      color: '#fff5dd',
      align: 'center',
      stroke: '#4e1d0d',
      strokeThickness: 4,
    }).setOrigin(0.5, 0.5);
    this.cleanupContainer.add([this.cleanupGfx, this.cleanupBarGfx, this.cleanupText]);

    // 7. Title Overlay
    this.createTitleOverlay();

    // 8. End-of-Shift / Game Over Modal
    this.createEndOverlay();

    // 9. Pointer & keyboard bindings
    this.bindInputs();

    // Load Order 1 visually behind title so live kitchen is visible
    this.loadOrder(0, false);

    // Apply initial layout
    this.applyLayout();

    // Responsive resize listener (cleaned up on shutdown)
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.computeMetrics(gameSize.width, gameSize.height);
      this.applyLayout();
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once(Phaser.Scenes.Events.SHUTDOWN, () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      this.destroySlices();
    });

    // Expose live handle to window.game
    this.syncWindowHandle();
  }

  private createTitleOverlay(): void {
    this.titleContainer = this.add.container(0, 0).setDepth(50);
    this.titleBackdrop = this.add.rectangle(0, 0, 1280, 720, 0x261006, 0.62).setOrigin(0.5).setInteractive();
    this.titleCardGfx = this.add.graphics();
    this.titleChef = this.add.image(0, 0, 'chef_pizzaiolo').setOrigin(0.5, 0.5);
    this.titleHeading = this.add.text(0, 0, 'PIZZA FRACTION\nKITCHEN', {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: '48px',
      color: '#fff4d4',
      align: 'center',
      stroke: '#5e1e0c',
      strokeThickness: 8,
      lineSpacing: 4,
    }).setOrigin(0.5, 0.5);

    this.titleTagline = this.add.text(
      0,
      0,
      'Cut equal unit-fraction slices (1/2, 1/3, 1/4, 1/6, 1/8)\nand serve picky critics before patience runs out!',
      {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '17px',
        color: '#ffe8bf',
        align: 'center',
        lineSpacing: 4,
      }
    ).setOrigin(0.5, 0.5);

    this.startBtn = this.createButton(0, 0, 230, 58, 'OPEN KITCHEN', 0xcf381c, 0xffe07d, () => {
      this.startNewGame();
    }, 52);

    this.titleContainer.add([
      this.titleBackdrop,
      this.titleCardGfx,
      this.titleChef,
      this.titleHeading,
      this.titleTagline,
      this.startBtn.container,
    ]);
  }

  private createEndOverlay(): void {
    this.endContainer = this.add.container(0, 0).setDepth(60).setVisible(false);
    this.endBackdrop = this.add.rectangle(0, 0, 1280, 720, 0x1e0b04, 0.72).setOrigin(0.5).setInteractive();
    this.endCardGfx = this.add.graphics();
    this.endTitleText = this.add.text(0, 0, 'SHIFT COMPLETE!', {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: '42px',
      color: '#ffe07d',
      stroke: '#4f1b0a',
      strokeThickness: 7,
      align: 'center',
    }).setOrigin(0.5, 0.5);

    this.endStarsText = this.add.text(0, 0, '★★★', {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: '46px',
      color: '#ffd03b',
      stroke: '#5e2809',
      strokeThickness: 5,
    }).setOrigin(0.5, 0.5);

    this.endStatsText = this.add.text(0, 0, '', {
      fontFamily: '"Varela Round", sans-serif',
      fontSize: '18px',
      color: '#fff2d8',
      align: 'center',
      lineSpacing: 8,
    }).setOrigin(0.5, 0.5);

    this.restartBtn = this.createButton(0, 0, 210, 54, 'PLAY AGAIN', 0x267c46, 0x99f0b0, () => {
      this.startNewGame();
    }, 62);

    this.endContainer.add([
      this.endBackdrop,
      this.endCardGfx,
      this.endTitleText,
      this.endStarsText,
      this.endStatsText,
      this.restartBtn.container,
    ]);
  }

  private createButton(
    x: number,
    y: number,
    w: number,
    h: number,
    text: string,
    baseColor: number,
    borderColor: number,
    onClick: () => void,
    depth: number
  ): ButtonObj {
    const container = this.add.container(x, y).setDepth(depth);
    const bg = this.add.graphics();
    const label = this.add.text(0, 0, text, {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: '18px',
      color: '#fff9eb',
      stroke: '#2d1206',
      strokeThickness: 3,
    }).setOrigin(0.5, 0.5);

    container.add([bg, label]);
    const btn: ButtonObj = {
      container,
      bg,
      label,
      w,
      h,
      enabled: true,
      baseColor,
      borderColor,
    };

    this.drawButton(btn, false);
    container.setSize(w, h);
    container.setInteractive({ useHandCursor: true });

    container.on('pointerover', () => {
      if (btn.enabled) this.drawButton(btn, true);
    });
    container.on('pointerout', () => {
      this.drawButton(btn, false);
      container.setScale(1);
    });
    container.on('pointerdown', () => {
      if (!btn.enabled) return;
      container.setScale(0.95);
      onClick();
    });
    container.on('pointerup', () => {
      container.setScale(1);
    });

    return btn;
  }

  private drawButton(btn: ButtonObj, hovered: boolean): void {
    const g = btn.bg;
    g.clear();
    const hw = btn.w / 2;
    const hh = btn.h / 2;
    const radius = 12;

    // Shadow
    g.fillStyle(0x200c04, 0.5);
    g.fillRoundedRect(-hw, -hh + 4, btn.w, btn.h, radius);

    // Body
    const fill = !btn.enabled
      ? 0x5c4a40
      : hovered
        ? Phaser.Display.Color.IntegerToColor(btn.baseColor).brighten(16).color
        : btn.baseColor;
    g.fillStyle(fill, 1);
    g.fillRoundedRect(-hw, -hh, btn.w, btn.h, radius);

    // Top warm highlight
    if (btn.enabled) {
      g.fillStyle(0xffffff, 0.16);
      g.fillRoundedRect(-hw + 3, -hh + 2, btn.w - 6, btn.h * 0.42, radius - 2);
    }

    // Border
    g.lineStyle(2.5, btn.enabled ? btn.borderColor : 0x807067, 1);
    g.strokeRoundedRect(-hw, -hh, btn.w, btn.h, radius);

    btn.label.setAlpha(btn.enabled ? 1 : 0.6);
  }

  private setButtonEnabled(btn: ButtonObj, enabled: boolean): void {
    btn.enabled = enabled;
    this.drawButton(btn, false);
  }

  private bindInputs(): void {
    // Pan cutting interaction
    this.panHitZone.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.phase !== 'cutting') return;
      this.pointerHoveringPan = true;
      this.updateHoverCutCoords(p.x, p.y);
      this.redrawCutOverlays();
    });

    this.panHitZone.on('pointerout', () => {
      this.pointerHoveringPan = false;
      this.redrawCutOverlays();
    });

    this.panHitZone.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.phase !== 'cutting') return;
      kitchenAudio.unlockAndStartBgm();
      this.pointerHoveringPan = true;
      this.updateHoverCutCoords(p.x, p.y);
      this.placeCutAtHover();
    });

    // Global pointer drag for slices
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => {
      if (!this.activeDragSlice) return;
      const dist = Phaser.Math.Distance.Between(this.dragStartX, this.dragStartY, p.x, p.y);
      if (dist > 8) this.dragMoved = true;
      this.activeDragSlice.container.setPosition(p.x, p.y);
    });

    this.input.on('pointerup', (p: Phaser.Input.Pointer) => {
      if (!this.activeDragSlice) return;
      const slice = this.activeDragSlice;
      this.activeDragSlice = null;
      slice.container.setScale(1);
      slice.container.setDepth(11);

      const distToPlate = Phaser.Math.Distance.Between(p.x, p.y, this.m.plateX, this.m.plateY);
      const droppedOnPlate = distToPlate <= this.m.plateRadius * 1.18;

      if (!this.dragMoved) {
        // Quick tap toggles slice between pan and plate for effortless mobile & desktop play!
        if (slice.onPlate) {
          this.returnSliceToPan(slice);
        } else {
          this.placeSliceOnPlate(slice);
        }
      } else if (droppedOnPlate) {
        this.placeSliceOnPlate(slice);
      } else {
        this.returnSliceToPan(slice);
      }
    });

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown-ENTER', () => {
      if (this.screen === 'title' || this.screen === 'gameover' || this.screen === 'victory') {
        this.startNewGame();
      } else if (this.phase === 'cutting') {
        this.runFairnessCheck();
      } else if (this.phase === 'serving') {
        this.ringBellAndServe();
      }
    });

    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.screen === 'title') {
        this.startNewGame();
      } else if (this.phase === 'cutting') {
        this.runFairnessCheck();
      } else if (this.phase === 'serving') {
        this.ringBellAndServe();
      }
    });

    this.input.keyboard?.on('keydown-Z', () => {
      if (this.screen === 'playing' && this.phase === 'cutting') {
        this.undoLastCut();
      }
    });

    this.input.keyboard?.on('keydown-R', () => {
      if (this.screen === 'playing' && this.phase === 'cutting') {
        if (this.getCurrentOrder().shape === 'rect') {
          this.rectCutMode = this.rectCutMode === 'vertical' ? 'horizontal' : 'vertical';
          this.orientBtn.label.setText(this.rectCutMode === 'vertical' ? 'CUT: VERT |' : 'CUT: HORIZ —');
          kitchenAudio.play('click');
          this.redrawCutOverlays();
        }
      }
    });
  }

  private getCurrentOrder(): OrderSpec {
    return SHIFT_ORDERS[Math.min(this.orderIndex, SHIFT_ORDERS.length - 1)];
  }

  public startNewGame(): void {
    kitchenAudio.unlockAndStartBgm();
    kitchenAudio.play('dough');

    this.screen = 'playing';
    this.orderIndex = 0;
    this.score = 0;
    this.patience = this.maxPatience;
    this.streak = 0;
    this.pristineCount = 0;
    this.mistakesOnOrder = 0;
    this.consecutiveMistakes = 0;
    this.cleanupTimer = 0;

    this.titleContainer.setVisible(false);
    this.endContainer.setVisible(false);
    this.cleanupContainer.setVisible(false);

    this.loadOrder(0, true);
    this.updateHudText();
    this.syncWindowHandle();
  }

  private loadOrder(idx: number, playAudio: boolean): void {
    this.orderIndex = idx;
    this.phase = 'cutting';
    this.mistakesOnOrder = 0;
    this.spokeAngles = [];
    this.vCuts = [];
    this.hCuts = [];
    this.cutHistory = [];
    this.rectCutMode = 'vertical';
    this.orientBtn.label.setText('CUT: VERT |');
    this.lastEvaluation = null;
    this.failHighlightTimer = 0;
    this.failSliceIndices = [];
    this.stampContainer.setVisible(false);
    this.destroySlices();

    const order = this.getCurrentOrder();
    this.pizzaSprite.setTexture(order.texture).setVisible(true).setAlpha(1);

    // Update ticket
    this.ticketTitleText.setText(order.title);
    this.ticketPanBadge.setText(order.shape === 'round' ? 'ROUND PIE' : 'RECTANGULAR PAN');
    this.ticketNumText.setText(String(order.numerator));
    this.ticketDenText.setText(String(order.denominator));
    this.ticketSubText.setText(
      `Serve ${order.numerator} ${order.numerator === 1 ? 'slice' : 'slices'} of 1/${order.denominator}`
    );

    // Critic calm expression
    this.setCriticReaction(0, CRITIC_QUIPS.waiting[idx % CRITIC_QUIPS.waiting.length]);

    // Step banner
    this.redrawStepBanner(
      order.shape === 'round'
        ? `STEP 1: Tap pizza to place ${order.denominator} equal radial cuts (1/${order.denominator})`
        : `STEP 1: Place cuts to split into ${order.denominator} equal slices (1/${order.denominator})`
    );

    // Subtle dough arrival bounce
    if (playAudio) {
      kitchenAudio.play('dough');
      this.pizzaSprite.setScale(0.2);
      this.tweens.add({
        targets: this.pizzaSprite,
        scaleX: this.getPizzaScaleX(),
        scaleY: this.getPizzaScaleY(),
        duration: 280,
        ease: 'Back.easeOut',
      });
    }

    this.applyLayout();
    this.updateCuttingButtons();
    this.updatePlateCounter();
    this.redrawCutOverlays();
    this.syncWindowHandle();
  }

  private updateHoverCutCoords(px: number, py: number): void {
    const order = this.getCurrentOrder();
    if (order.shape === 'round') {
      const raw = Math.atan2(py - this.m.panY, px - this.m.panX);
      this.hoverAngle = snapRadialAngle(raw);
    } else {
      const left = this.m.panX - this.m.rectW / 2;
      const top = this.m.panY - this.m.rectH / 2;
      this.hoverNormX = snapRectCoord((px - left) / this.m.rectW);
      this.hoverNormY = snapRectCoord((py - top) / this.m.rectH);
    }
  }

  private placeCutAtHover(): void {
    const order = this.getCurrentOrder();
    if (order.shape === 'round') {
      const ang = normalizeAngle(this.hoverAngle);
      // Avoid duplicate spokes within 6 degrees
      for (const existing of this.spokeAngles) {
        const diff = Math.abs(Math.atan2(Math.sin(ang - existing), Math.cos(ang - existing)));
        if (diff < 0.11) return;
      }
      if (this.spokeAngles.length >= 12) return;
      this.spokeAngles.push(ang);
      this.cutHistory.push({ type: 'spoke' });
      kitchenAudio.play('cut', { jitter: 0.08 });
    } else {
      if (this.rectCutMode === 'vertical') {
        const x = this.hoverNormX;
        if (this.vCuts.some((v) => Math.abs(v - x) < 0.045)) return;
        if (this.vCuts.length >= 7) return;
        this.vCuts.push(x);
        this.cutHistory.push({ type: 'v' });
        kitchenAudio.play('cut', { jitter: 0.08 });
      } else {
        const y = this.hoverNormY;
        if (this.hCuts.some((h) => Math.abs(h - y) < 0.045)) return;
        if (this.hCuts.length >= 5) return;
        this.hCuts.push(y);
        this.cutHistory.push({ type: 'h' });
        kitchenAudio.play('cut', { jitter: 0.08 });
      }
    }

    this.failHighlightTimer = 0;
    this.failSliceIndices = [];
    this.updateLiveSensorPreview();
    this.updateCuttingButtons();
    this.redrawCutOverlays();
    this.syncWindowHandle();
  }

  private undoLastCut(): void {
    const last = this.cutHistory.pop();
    if (!last) return;
    if (last.type === 'spoke') this.spokeAngles.pop();
    else if (last.type === 'v') this.vCuts.pop();
    else if (last.type === 'h') this.hCuts.pop();

    kitchenAudio.play('click');
    this.failHighlightTimer = 0;
    this.failSliceIndices = [];
    this.updateLiveSensorPreview();
    this.updateCuttingButtons();
    this.redrawCutOverlays();
    this.syncWindowHandle();
  }

  private clearAllCuts(): void {
    if (this.cutHistory.length === 0) return;
    this.spokeAngles = [];
    this.vCuts = [];
    this.hCuts = [];
    this.cutHistory = [];
    this.failHighlightTimer = 0;
    this.failSliceIndices = [];
    kitchenAudio.play('click');
    this.updateLiveSensorPreview();
    this.updateCuttingButtons();
    this.redrawCutOverlays();
    this.syncWindowHandle();
  }

  private evaluateCurrentCuts(): FairnessEvaluation {
    const order = this.getCurrentOrder();
    if (order.shape === 'round') {
      const slices = buildRoundSlices(this.spokeAngles);
      return evaluateFairness(
        slices.map((s) => s.areaRatio),
        order.denominator
      );
    } else {
      const slices = buildRectSlices(this.vCuts, this.hCuts);
      return evaluateFairness(
        slices.map((s) => s.areaRatio),
        order.denominator
      );
    }
  }

  private updateLiveSensorPreview(): void {
    const evalRes = this.evaluateCurrentCuts();
    this.lastEvaluation = evalRes;

    let color = 0x5c3720;
    let text = 'Fairness Sensor: Place cuts';
    if (evalRes.sliceCount >= 2) {
      if (evalRes.isEqualArea && evalRes.matchesDenominator) {
        color = 0x1f6e3d;
        text = `Sensor: ${evalRes.sliceCount} Equal 1/${evalRes.sliceCount} Slices!`;
      } else if (evalRes.isEqualArea) {
        color = 0x8a5b14;
        text = `Sensor: ${evalRes.sliceCount} Equal Slices (Need ${this.getCurrentOrder().denominator})`;
      } else {
        color = 0x8f2218;
        text = `Sensor: ${evalRes.sliceCount} Slices — Unequal Areas!`;
      }
    }
    this.drawSensorPill(color, text);
  }

  private drawSensorPill(fillColor: number, text: string): void {
    this.sensorPillText.setText(text);
    const pw = Math.max(240 * this.m.s, this.sensorPillText.width + 28);
    const ph = 30 * this.m.s;
    const x = this.m.panX;
    const y = this.m.panY + (this.getCurrentOrder().shape === 'round' ? this.m.panRadius : this.m.rectH / 2) + 26 * this.m.s;

    this.sensorPillText.setPosition(x, y);
    this.sensorPillGfx.clear();
    this.sensorPillGfx.fillStyle(fillColor, 0.94);
    this.sensorPillGfx.fillRoundedRect(x - pw / 2, y - ph / 2, pw, ph, ph / 2);
    this.sensorPillGfx.lineStyle(2, 0xffe2a6, 0.85);
    this.sensorPillGfx.strokeRoundedRect(x - pw / 2, y - ph / 2, pw, ph, ph / 2);
  }

  private runFairnessCheck(): void {
    const order = this.getCurrentOrder();
    const evalRes = this.evaluateCurrentCuts();
    this.lastEvaluation = evalRes;

    if (evalRes.sliceCount < 2) {
      this.drawSensorPill(0x8a5b14, 'Place at least 2 slices first!');
      kitchenAudio.play('click');
      return;
    }

    // Visual fairness scan sweep animation
    this.playSensorSweep(evalRes.isEqualArea && evalRes.matchesDenominator);

    if (!evalRes.isEqualArea) {
      // Immediate Fairness Failure!
      kitchenAudio.play('fairFail');
      this.mistakesOnOrder++;
      this.consecutiveMistakes++;
      this.streak = 0;
      this.patience = Math.max(0, this.patience - 16);
      this.failHighlightTimer = 1.6;
      this.failSliceIndices = evalRes.unequalIndices.length > 0
        ? evalRes.unequalIndices
        : Array.from({ length: evalRes.sliceCount }, (_, i) => i);

      this.drawSensorPill(0xa61d14, evalRes.message);
      this.setCriticReaction(
        this.patience < 35 ? 3 : 2,
        CRITIC_QUIPS.unequal[this.mistakesOnOrder % CRITIC_QUIPS.unequal.length]
      );
      this.cameras.main.shake(180, 0.006);
      this.updateHudText();
      this.redrawCutOverlays();

      if (this.patience <= 0) {
        this.triggerGameOver();
        return;
      }

      // Repeated mistakes trigger brief rush-hour cleanup delay
      if (this.consecutiveMistakes >= 2) {
        this.triggerCleanupDelay();
      }
      this.syncWindowHandle();
      return;
    }

    if (!evalRes.matchesDenominator) {
      // Equal area, but wrong unit-fraction denominator!
      kitchenAudio.play('fairFail');
      this.mistakesOnOrder++;
      this.patience = Math.max(0, this.patience - 8);
      this.drawSensorPill(0x9a5c0f, evalRes.message);
      this.setCriticReaction(2, CRITIC_QUIPS.wrongDenom[this.mistakesOnOrder % CRITIC_QUIPS.wrongDenom.length]);
      this.updateHudText();
      if (this.patience <= 0) {
        this.triggerGameOver();
      }
      this.syncWindowHandle();
      return;
    }

    // SUCCESS! Partition is equal-area and matches target denominator!
    kitchenAudio.play('fairPass');
    this.consecutiveMistakes = 0;
    this.phase = 'serving';
    this.drawSensorPill(0x1f7a3f, evalRes.message);
    this.setCriticReaction(1, `Bellissimo! Now serve ${order.numerator}/${order.denominator}!`);
    this.redrawStepBanner(
      `STEP 2: Drag or tap ${order.numerator} ${order.numerator === 1 ? 'slice' : 'slices'} (1/${order.denominator}) to plate, then Serve!`
    );

    this.spawnInteractiveSlices();
    this.updateCuttingButtons();
    this.updatePlateCounter();
    this.syncWindowHandle();
  }

  private playSensorSweep(passed: boolean): void {
    const color = passed ? 0x52ff88 : 0xff4238;
    const obj = { t: 0 };
    this.tweens.add({
      targets: obj,
      t: 1,
      duration: 360,
      ease: 'Cubic.easeOut',
      onUpdate: () => {
        this.sensorSweepGfx.clear();
        const alpha = (1 - obj.t) * 0.75;
        const r = (this.m.panRadius + 16) * (0.4 + 0.75 * obj.t);
        this.sensorSweepGfx.lineStyle(6 * (1 - obj.t * 0.5), color, alpha);
        this.sensorSweepGfx.strokeCircle(this.m.panX, this.m.panY, r);
      },
      onComplete: () => {
        this.sensorSweepGfx.clear();
      },
    });
  }

  private triggerCleanupDelay(): void {
    this.phase = 'cleanup';
    this.cleanupTimer = this.cleanupDuration;
    this.consecutiveMistakes = 0;
    kitchenAudio.play('cleanup');
    this.setCriticReaction(3, CRITIC_QUIPS.cleanup[Math.floor(Math.random() * CRITIC_QUIPS.cleanup.length)]);
    this.cleanupContainer.setVisible(true);
    this.updateCuttingButtons();
    this.syncWindowHandle();
  }

  private spawnInteractiveSlices(): void {
    this.destroySlices();
    const order = this.getCurrentOrder();
    const uid = String(++this.sliceGenCounter);

    this.pizzaSprite.setVisible(false);
    this.cutOverlayGfx.clear();

    if (order.shape === 'round') {
      const geos = buildRoundSlices(this.spokeAngles);
      const dia = this.m.panRadius * 2;
      for (const geo of geos) {
        const res = createRoundSliceTexture(this, order.texture, geo, dia, uid);
        // Slightly separate slices radially by 5px so the cut feels super crisp
        const sep = 5 * this.m.s;
        const hx = this.m.panX + Math.cos(geo.midAngle) * sep;
        const hy = this.m.panY + Math.sin(geo.midAngle) * sep;
        const badgeLocalX = res.offsetX;
        const badgeLocalY = res.offsetY;
        this.createSliceEntity(geo.index, res.key, hx, hy, badgeLocalX, badgeLocalY, order.denominator, geo.span);
      }
    } else {
      const geos = buildRectSlices(this.vCuts, this.hCuts);
      for (const geo of geos) {
        const res = createRectSliceTexture(this, order.texture, geo, this.m.rectW, this.m.rectH, uid);
        const hx = this.m.panX + res.offsetX * 1.04;
        const hy = this.m.panY + res.offsetY * 1.04;
        this.createSliceEntity(geo.index, res.key, hx, hy, 0, 0, order.denominator, 0);
      }
    }
  }

  private createSliceEntity(
    index: number,
    texKey: string,
    homeX: number,
    homeY: number,
    badgeX: number,
    badgeY: number,
    denominator: number,
    _span: number
  ): void {
    const container = this.add.container(homeX, homeY).setDepth(11);
    const sprite = this.add.image(0, 0, texKey).setOrigin(0.5, 0.5);

    const badgeBg = this.add.graphics();
    const br = Math.max(16, 20 * this.m.s);
    badgeBg.fillStyle(0xfff7e4, 0.95);
    badgeBg.fillCircle(badgeX, badgeY, br);
    badgeBg.lineStyle(2.5, 0x732c10, 1);
    badgeBg.strokeCircle(badgeX, badgeY, br);

    const badgeText = this.add.text(badgeX, badgeY, `1/${denominator}`, {
      fontFamily: '"Lilita One", sans-serif',
      fontSize: `${Math.round(Math.max(13, 16 * this.m.s))}px`,
      color: '#6b1f0d',
    }).setOrigin(0.5, 0.5);

    container.add([sprite, badgeBg, badgeText]);

    // Hit area centered on the slice body (around badgeX, badgeY) so wedges don't overlap each other's hitboxes!
    const hitR = Math.max(28, 42 * this.m.s);
    const hitCircle = new Phaser.Geom.Circle(badgeX, badgeY, hitR);
    container.setInteractive(hitCircle, Phaser.Geom.Circle.Contains);
    if (container.input) {
      container.input.cursor = 'grab';
    }

    const sliceObj: InteractiveSlice = {
      index,
      container,
      sprite,
      badgeBg,
      badgeText,
      texKey,
      homeX,
      homeY,
      onPlate: false,
      plateSlot: -1,
    };

    container.on('pointerdown', (p: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.phase !== 'serving') return;
      kitchenAudio.unlockAndStartBgm();
      kitchenAudio.play('pick', { jitter: 0.08 });
      this.activeDragSlice = sliceObj;
      this.dragStartX = p.x;
      this.dragStartY = p.y;
      this.dragMoved = false;
      container.setDepth(28);
      container.setScale(1.08);
    });

    this.slices.push(sliceObj);
  }

  private placeSliceOnPlate(slice: InteractiveSlice): void {
    const order = this.getCurrentOrder();
    if (!slice.onPlate) {
      slice.onPlate = true;
      slice.plateSlot = this.getServedCount() - 1;
    }

    kitchenAudio.play('drop', { jitter: 0.06 });

    // Arrange served slices neatly on the serving plate
    let targetX = this.m.plateX;
    let targetY = this.m.plateY;

    if (order.shape === 'round') {
      // Round wedges reassemble cleanly right on the ceramic plate center!
      const sep = 3 * this.m.s;
      const geos = buildRoundSlices(this.spokeAngles);
      const geo = geos[slice.index];
      const ang = geo ? geo.midAngle : 0;
      targetX = this.m.plateX + Math.cos(ang) * sep;
      targetY = this.m.plateY + Math.sin(ang) * sep;
    } else {
      // Rectangular slices arrange neatly in a compact fan/grid on the plate
      const served = this.slices.filter((s) => s.onPlate);
      const cols = Math.min(3, Math.max(1, Math.ceil(Math.sqrt(served.length))));
      served.forEach((s, i) => {
        const r = Math.floor(i / cols);
        const c = i % cols;
        const rows = Math.ceil(served.length / cols);
        const sx = this.m.plateX + (c - (cols - 1) / 2) * (this.m.plateRadius * 0.56);
        const sy = this.m.plateY + (r - (rows - 1) / 2) * (this.m.plateRadius * 0.52);
        this.tweens.add({
          targets: s.container,
          x: sx,
          y: sy,
          scaleX: 0.68,
          scaleY: 0.68,
          duration: 180,
          ease: 'Back.easeOut',
        });
      });
      this.updatePlateCounter();
      this.syncWindowHandle();
      return;
    }

    const plateScale = (this.m.plateRadius * 0.82) / Math.max(1, this.m.panRadius);
    this.tweens.add({
      targets: slice.container,
      x: targetX,
      y: targetY,
      scaleX: plateScale,
      scaleY: plateScale,
      duration: 180,
      ease: 'Back.easeOut',
    });

    this.updatePlateCounter();
    this.syncWindowHandle();
  }

  private returnSliceToPan(slice: InteractiveSlice): void {
    slice.onPlate = false;
    slice.plateSlot = -1;
    this.tweens.add({
      targets: slice.container,
      x: slice.homeX,
      y: slice.homeY,
      scaleX: 1,
      scaleY: 1,
      duration: 180,
      ease: 'Cubic.easeOut',
    });
    this.updatePlateCounter();
    this.syncWindowHandle();
  }

  private getServedCount(): number {
    return this.slices.filter((s) => s.onPlate).length;
  }

  private updatePlateCounter(): void {
    const order = this.getCurrentOrder();
    const count = this.getServedCount();
    const text = this.phase === 'serving'
      ? `ON PLATE: ${count}/${order.denominator}`
      : `SERVING PLATE`;
    this.plateCounterText.setFontSize(`${Math.round(Math.max(13, 19 * this.m.s))}px`);
    this.plateCounterText.setText(text);

    const pw = Math.max(150 * this.m.s, this.plateCounterText.width + 26);
    const ph = 32 * this.m.s;
    const x = this.m.plateX;
    const y = this.m.plateY - this.m.plateRadius - 24 * this.m.s;
    this.plateCounterText.setPosition(x, y);

    const fillColor = this.phase === 'serving' && count === order.numerator ? 0x1f7a3f : 0x572a14;
    this.plateCounterBg.clear();
    this.plateCounterBg.fillStyle(fillColor, 0.94);
    this.plateCounterBg.fillRoundedRect(x - pw / 2, y - ph / 2, pw, ph, ph / 2);
    this.plateCounterBg.lineStyle(2, 0xffe09c, 0.9);
    this.plateCounterBg.strokeRoundedRect(x - pw / 2, y - ph / 2, pw, ph, ph / 2);

    // Enable Serve button only during serving phase with at least 1 slice
    this.setButtonEnabled(this.serveBtn, this.phase === 'serving' && count > 0);
  }

  private ringBellAndServe(): void {
    const order = this.getCurrentOrder();
    const count = this.getServedCount();

    kitchenAudio.play('bell');
    this.tweens.add({
      targets: this.bellSprite,
      scaleY: this.bellSprite.scaleY * 0.84,
      duration: 70,
      yoyo: true,
      ease: 'Quad.easeOut',
    });

    if (count !== order.numerator) {
      // Wrong numerator served!
      kitchenAudio.play('fairFail');
      this.mistakesOnOrder++;
      this.consecutiveMistakes++;
      this.streak = 0;
      this.patience = Math.max(0, this.patience - 14);
      this.setCriticReaction(
        this.patience < 35 ? 3 : 2,
        `I ordered ${order.numerator}/${order.denominator}, not ${count}/${order.denominator}!`
      );
      this.cameras.main.shake(150, 0.005);
      this.updateHudText();

      if (this.patience <= 0) {
        this.triggerGameOver();
        return;
      }
      this.syncWindowHandle();
      return;
    }

    // ORDER SERVED PERFECTLY!
    this.phase = 'transition';
    this.streak++;
    const isPristine = this.mistakesOnOrder === 0 && (this.lastEvaluation?.isPristine ?? false);
    const baseTip = 100;
    const pristineBonus = isPristine ? 50 : 0;
    const streakBonus = this.streak >= 2 ? 25 * (this.streak - 1) : 0;
    const totalEarned = baseTip + pristineBonus + streakBonus;
    this.score += totalEarned;
    if (isPristine) this.pristineCount++;

    // Restore a bit of critic patience on success
    this.patience = Math.min(this.maxPatience, this.patience + 12);

    this.setCriticReaction(
      1,
      `${CRITIC_QUIPS.delighted[this.orderIndex % CRITIC_QUIPS.delighted.length]} +$${totalEarned}`
    );

    // Slam gourmet stamp onto order ticket!
    this.slamGourmetStamp(isPristine ? 'PERFETTO!' : 'BELLISSIMO!');
    this.updateHudText();
    this.syncWindowHandle();

    // Advance to next order or victory after brief celebration
    this.time.delayedCall(1250, () => {
      if (this.screen !== 'playing') return;
      if (this.orderIndex + 1 >= SHIFT_ORDERS.length) {
        this.triggerVictory();
      } else {
        this.loadOrder(this.orderIndex + 1, true);
      }
    });
  }

  private slamGourmetStamp(label: string): void {
    kitchenAudio.play('stamp');
    this.stampText.setText(label);

    const w = 142 * this.m.s;
    const h = 42 * this.m.s;
    this.stampGfx.clear();
    this.stampGfx.fillStyle(0xfff5de, 0.88);
    this.stampGfx.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
    this.stampGfx.lineStyle(4, 0xb51e16, 0.94);
    this.stampGfx.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
    this.stampGfx.lineStyle(1.5, 0xb51e16, 0.72);
    this.stampGfx.strokeRoundedRect(-w / 2 + 4, -h / 2 + 4, w - 8, h - 8, 5);

    this.stampContainer
      .setPosition(10 * this.m.s, this.m.ticketH * 0.36)
      .setRotation(-0.14)
      .setScale(2.1)
      .setAlpha(0)
      .setVisible(true);

    this.tweens.add({
      targets: this.stampContainer,
      scale: 1,
      alpha: 1,
      duration: 180,
      ease: 'Back.easeOut',
    });
    this.cameras.main.shake(120, 0.004);
  }

  private triggerVictory(): void {
    this.screen = 'victory';
    this.phase = 'transition';
    kitchenAudio.play('fairPass');

    const stars = this.pristineCount >= 6 ? '★★★' : this.pristineCount >= 3 ? '★★☆' : '★☆☆';
    this.endTitleText.setText('SHIFT COMPLETE!');
    this.endStarsText.setText(stars);
    this.endStatsText.setText(
      `Total Tips Earned: $${this.score}\n` +
      `Orders Completed: ${SHIFT_ORDERS.length} / ${SHIFT_ORDERS.length}\n` +
      `Pristine Equal Cuts: ${this.pristineCount}`
    );
    this.endContainer.setVisible(true);
    this.syncWindowHandle();
  }

  private triggerGameOver(): void {
    this.screen = 'gameover';
    this.phase = 'transition';
    kitchenAudio.play('fairFail');

    this.endTitleText.setText('CRITIC WALKED OUT!');
    this.endStarsText.setText('☆☆☆');
    this.endStatsText.setText(
      `Total Tips Earned: $${this.score}\n` +
      `Orders Completed: ${this.orderIndex} / ${SHIFT_ORDERS.length}\n` +
      `Pristine Equal Cuts: ${this.pristineCount}`
    );
    this.endContainer.setVisible(true);
    this.syncWindowHandle();
  }

  private setCriticReaction(frame: number, speech: string): void {
    this.criticPortrait.setFrame(frame);
    this.criticSpeechText.setText(speech);
    this.drawCriticSpeechBubble();
  }

  private drawCriticSpeechBubble(): void {
    const padX = 16 * this.m.s;
    const bw = Math.min(this.m.w * 0.42, Math.max(190 * this.m.s, this.criticSpeechText.width + padX * 2));
    const bh = 28 * this.m.s;
    const bx = this.m.w * 0.5;
    const by = this.m.topH + 17 * this.m.s;

    this.criticSpeechText.setPosition(bx, by);
    this.criticSpeechBg.clear();
    this.criticSpeechBg.fillStyle(0xfff5de, 0.96);
    this.criticSpeechBg.fillRoundedRect(bx - bw / 2, by - bh / 2, bw, bh, 12);
    this.criticSpeechBg.lineStyle(2, 0x8b441b, 0.9);
    this.criticSpeechBg.strokeRoundedRect(bx - bw / 2, by - bh / 2, bw, bh, 12);
  }

  private updateCuttingButtons(): void {
    const isCutting = this.phase === 'cutting';
    const order = this.getCurrentOrder();
    const hasCuts = this.cutHistory.length > 0;
    const sliceCount = this.evaluateCurrentCuts().sliceCount;

    this.orientBtn.container.setVisible(isCutting && order.shape === 'rect');
    this.undoBtn.container.setVisible(isCutting);
    this.clearBtn.container.setVisible(isCutting);
    this.checkBtn.container.setVisible(isCutting);

    this.setButtonEnabled(this.undoBtn, isCutting && hasCuts);
    this.setButtonEnabled(this.clearBtn, isCutting && hasCuts);
    this.setButtonEnabled(this.checkBtn, isCutting && sliceCount >= 2);
  }

  private destroySlices(): void {
    for (const s of this.slices) {
      s.container.destroy();
      if (this.textures.exists(s.texKey)) {
        this.textures.remove(s.texKey);
      }
    }
    this.slices = [];
    this.activeDragSlice = null;
  }

  private getPizzaScaleX(): number {
    const order = this.getCurrentOrder();
    if (order.shape === 'round') {
      return (this.m.panRadius * 2) / 503;
    }
    return this.m.rectW / 504;
  }

  private getPizzaScaleY(): number {
    const order = this.getCurrentOrder();
    if (order.shape === 'round') {
      return (this.m.panRadius * 2) / 503;
    }
    const trimH = order.texture === 'pizza_veggie_rect' ? 320 : 348;
    return this.m.rectH / trimH;
  }

  private computeMetrics(w: number, h: number): void {
    const s = Math.max(0.52, Math.min(1.18, Math.min(w / 1180, h / 660)));
    const topH = Math.round(64 * s);
    const workTop = topH + Math.round(38 * s);
    const workH = h - workTop;
    const centerY = workTop + workH * 0.49;

    const ticketW = Math.round(220 * s);
    const ticketH = Math.round(270 * s);
    const ticketX = Math.max(ticketW * 0.54 + 12, w * 0.13);
    const ticketY = workTop + ticketH * 0.5 + 18 * s;

    const panX = w * 0.49;
    const panY = centerY + 6 * s;
    const panRadius = Math.round(Math.min(148 * s, workH * 0.30, w * 0.145));
    const rectW = Math.round(Math.min(320 * s, w * 0.31));
    const rectH = Math.round(rectW * 0.66);

    const plateRadius = Math.round(Math.min(112 * s, workH * 0.22, w * 0.11));
    const plateX = Math.min(w - plateRadius - 18 * s, w * 0.84);
    const plateY = centerY - 28 * s;

    const bellX = plateX;
    const bellY = Math.min(h - 70 * s, plateY + plateRadius + 56 * s);

    this.m = {
      w,
      h,
      s,
      topH,
      ticketX,
      ticketY,
      ticketW,
      ticketH,
      panX,
      panY,
      panRadius,
      rectW,
      rectH,
      plateX,
      plateY,
      plateRadius,
      bellX,
      bellY,
    };
  }

  private redrawStepBanner(text?: string): void {
    if (text !== undefined) {
      this.stepBannerText.setText(text);
    }
    const m = this.m;
    const order = this.getCurrentOrder();
    this.stepBannerText.setFontSize(`${Math.round(Math.max(13, 15 * m.s))}px`);
    const bannerY = m.panY - (order.shape === 'round' ? m.panRadius : m.rectH / 2) - 34 * m.s;
    this.stepBannerText.setPosition(m.panX, bannerY);
    const bw = Math.min(m.w * 0.56, Math.max(260 * m.s, this.stepBannerText.width + 36));
    const bh = 30 * m.s;
    this.stepBannerGfx.clear();
    this.stepBannerGfx.fillStyle(0x3a1809, 0.9);
    this.stepBannerGfx.fillRoundedRect(m.panX - bw / 2, bannerY - bh / 2, bw, bh, 14);
    this.stepBannerGfx.lineStyle(2, 0xd89344, 0.88);
    this.stepBannerGfx.strokeRoundedRect(m.panX - bw / 2, bannerY - bh / 2, bw, bh, 14);
  }

  private applyLayout(): void {
    const m = this.m;
    const order = this.getCurrentOrder();

    // Background & vignette
    this.counterTile.setSize(m.w, m.h);
    this.counterTile.setTileScale(0.55 * m.s, 0.55 * m.s);

    this.vignetteGfx.clear();
    // Subtle warm wood counter mat in center
    this.vignetteGfx.fillStyle(0x3a1808, 0.24);
    this.vignetteGfx.fillRect(0, m.topH, m.w, m.h - m.topH);

    // Stone oven in bottom-left corner
    const ovenSize = 180 * m.s;
    this.stoneOven.setPosition(ovenSize * 0.46, m.h - ovenSize * 0.42);
    this.stoneOven.setDisplaySize(ovenSize, ovenSize);

    // Top HUD bar
    this.hudBarGfx.clear();
    this.hudBarGfx.fillStyle(0x3d190b, 0.96);
    this.hudBarGfx.fillRect(0, 0, m.w, m.topH);
    this.hudBarGfx.lineStyle(3, 0xd89344, 0.95);
    this.hudBarGfx.lineBetween(0, m.topH, m.w, m.topH);

    // Left HUD (leave safe room on mobile for top-left host Play menu)
    const leftSafe = m.w < 920 ? 68 : 22;
    this.orderProgressText
      .setFontSize(`${Math.round(20 * m.s)}px`)
      .setPosition(leftSafe, m.topH * 0.34);
    this.scoreText
      .setFontSize(`${Math.round(22 * m.s)}px`)
      .setPosition(leftSafe, m.topH * 0.72);
    this.streakText
      .setFontSize(`${Math.round(14 * m.s)}px`)
      .setPosition(leftSafe + 92 * m.s, m.topH * 0.72);

    // Center HUD: Critic Medallion + Patience Meter
    const medR = 26 * m.s;
    const medX = m.w * 0.5 - 120 * m.s;
    const medY = m.topH * 0.5;
    this.criticMedallionGfx.clear();
    this.criticMedallionGfx.fillStyle(0xffe9c2, 1);
    this.criticMedallionGfx.fillCircle(medX, medY, medR);
    this.criticMedallionGfx.lineStyle(3, 0xd89344, 1);
    this.criticMedallionGfx.strokeCircle(medX, medY, medR);

    this.criticPortrait.setPosition(medX, medY + 4 * m.s);
    this.criticPortrait.setScale((medR * 2.65) / 512);

    this.patienceLabelText
      .setFontSize(`${Math.round(13 * m.s)}px`)
      .setPosition(medX + medR + 12 * m.s, m.topH * 0.28);

    this.criticSpeechText.setFontSize(`${Math.round(Math.max(12, 14 * m.s))}px`);
    this.drawCriticSpeechBubble();
    this.redrawPatienceBar();

    // Mute button top-right
    this.muteBtn.container.setPosition(m.w - 58 * m.s - 10, m.topH * 0.5);
    this.muteBtn.container.setScale(Math.max(0.78, m.s));

    // Left Order Ticket
    this.ticketContainer.setPosition(m.ticketX, m.ticketY);
    this.redrawTicketGraphic();
    this.ticketTitleText
      .setFontSize(`${Math.round(19 * m.s)}px`)
      .setWordWrapWidth(m.ticketW - 22)
      .setPosition(0, -m.ticketH * 0.41);
    this.ticketPanBadge
      .setFontSize(`${Math.round(12 * m.s)}px`)
      .setPosition(0, -m.ticketH * 0.22);
    this.ticketNumText
      .setFontSize(`${Math.round(48 * m.s)}px`)
      .setPosition(0, -m.ticketH * 0.03);
    this.ticketDenText
      .setFontSize(`${Math.round(48 * m.s)}px`)
      .setPosition(0, m.ticketH * 0.19);
    this.ticketSubText
      .setFontSize(`${Math.round(14 * m.s)}px`)
      .setWordWrapWidth(m.ticketW - 24)
      .setPosition(0, m.ticketH * 0.38);

    // Step Banner above Pan
    this.redrawStepBanner();

    // Center Pan & Pizza
    this.peelSprite.setVisible(order.shape === 'round');
    this.peelSprite.setPosition(m.panX, m.panY);
    const peelDia = m.panRadius * 2.95;
    this.peelSprite.setDisplaySize(peelDia, peelDia);

    this.rectTrayGfx.clear();
    if (order.shape === 'rect') {
      const tw = m.rectW + 26 * m.s;
      const th = m.rectH + 26 * m.s;
      this.rectTrayGfx.fillStyle(0x2c140a, 0.45);
      this.rectTrayGfx.fillRoundedRect(m.panX - tw / 2 + 4, m.panY - th / 2 + 6, tw, th, 14);
      this.rectTrayGfx.fillStyle(0x474a52, 1);
      this.rectTrayGfx.fillRoundedRect(m.panX - tw / 2, m.panY - th / 2, tw, th, 14);
      this.rectTrayGfx.lineStyle(3, 0x8f96a3, 1);
      this.rectTrayGfx.strokeRoundedRect(m.panX - tw / 2, m.panY - th / 2, tw, th, 14);
    }

    this.pizzaSprite.setPosition(m.panX, m.panY);
    this.pizzaSprite.setScale(this.getPizzaScaleX(), this.getPizzaScaleY());

    // Pan Hit Zone
    if (order.shape === 'round') {
      this.panHitZone.setPosition(m.panX, m.panY).setSize(m.panRadius * 2.15, m.panRadius * 2.15);
    } else {
      this.panHitZone.setPosition(m.panX, m.panY).setSize(m.rectW + 16, m.rectH + 16);
    }
    this.panHitZone.input?.hitArea?.setSize?.(this.panHitZone.width, this.panHitZone.height);

    // Action Buttons under Pan
    const btnY = Math.min(m.h - 32 * m.s, m.panY + (order.shape === 'round' ? m.panRadius : m.rectH / 2) + 72 * m.s);
    const btnScale = Math.max(0.76, m.s);
    if (order.shape === 'rect') {
      this.orientBtn.container.setPosition(m.panX - 185 * btnScale, btnY).setScale(btnScale);
      this.undoBtn.container.setPosition(m.panX - 70 * btnScale, btnY).setScale(btnScale);
      this.clearBtn.container.setPosition(m.panX + 28 * btnScale, btnY).setScale(btnScale);
      this.checkBtn.container.setPosition(m.panX + 160 * btnScale, btnY).setScale(btnScale);
    } else {
      this.undoBtn.container.setPosition(m.panX - 134 * btnScale, btnY).setScale(btnScale);
      this.clearBtn.container.setPosition(m.panX - 36 * btnScale, btnY).setScale(btnScale);
      this.checkBtn.container.setPosition(m.panX + 98 * btnScale, btnY).setScale(btnScale);
    }

    // Right Serving Station
    this.plateSprite.setPosition(m.plateX, m.plateY);
    this.plateSprite.setDisplaySize(m.plateRadius * 2.1, m.plateRadius * 2.1);

    this.plateRingGfx.clear();
    this.plateRingGfx.lineStyle(2.5, 0xffe4a8, 0.5);
    this.plateRingGfx.strokeCircle(m.plateX, m.plateY, m.plateRadius * 0.92);

    this.bellSprite.setPosition(m.bellX, m.bellY - 12 * m.s);
    const bellSize = 72 * m.s;
    this.bellSprite.setDisplaySize(bellSize, bellSize);

    this.serveBtn.container.setPosition(m.bellX, Math.min(m.h - 30 * m.s, m.bellY + 34 * m.s)).setScale(btnScale);

    // Cleanup overlay
    this.cleanupContainer.setPosition(m.panX, m.panY);
    this.cleanupGfx.clear();
    const cw = 320 * m.s;
    const ch = 128 * m.s;
    this.cleanupGfx.fillStyle(0x521d0c, 0.94);
    this.cleanupGfx.fillRoundedRect(-cw / 2, -ch / 2, cw, ch, 16);
    this.cleanupGfx.lineStyle(3, 0xffd275, 1);
    this.cleanupGfx.strokeRoundedRect(-cw / 2, -ch / 2, cw, ch, 16);

    // Title overlay layout
    this.titleContainer.setPosition(m.w / 2, m.h / 2);
    this.titleBackdrop.setSize(m.w, m.h);
    const tcW = Math.min(m.w - 40, 620 * m.s);
    const tcH = Math.min(m.h - 40, 390 * m.s);
    this.titleCardGfx.clear();
    this.titleCardGfx.fillStyle(0x4a1d0d, 0.96);
    this.titleCardGfx.fillRoundedRect(-tcW / 2, -tcH / 2, tcW, tcH, 24);
    this.titleCardGfx.lineStyle(4, 0xf2b955, 1);
    this.titleCardGfx.strokeRoundedRect(-tcW / 2, -tcH / 2, tcW, tcH, 24);

    const chefSize = 180 * m.s;
    this.titleChef.setPosition(-tcW * 0.30, -10 * m.s).setDisplaySize(chefSize, chefSize);
    this.titleHeading
      .setFontSize(`${Math.round(42 * m.s)}px`)
      .setPosition(tcW * 0.14, -tcH * 0.22);
    this.titleTagline
      .setFontSize(`${Math.round(Math.max(13, 16 * m.s))}px`)
      .setWordWrapWidth(tcW * 0.62)
      .setPosition(tcW * 0.14, tcH * 0.08);
    this.startBtn.container.setPosition(tcW * 0.14, tcH * 0.31).setScale(Math.max(0.82, m.s));

    // End modal layout
    this.endContainer.setPosition(m.w / 2, m.h / 2);
    this.endBackdrop.setSize(m.w, m.h);
    const ecW = Math.min(m.w - 40, 480 * m.s);
    const ecH = Math.min(m.h - 40, 340 * m.s);
    this.endCardGfx.clear();
    this.endCardGfx.fillStyle(0x4a1d0d, 0.97);
    this.endCardGfx.fillRoundedRect(-ecW / 2, -ecH / 2, ecW, ecH, 22);
    this.endCardGfx.lineStyle(4, 0xf2b955, 1);
    this.endCardGfx.strokeRoundedRect(-ecW / 2, -ecH / 2, ecW, ecH, 22);
    this.endTitleText.setFontSize(`${Math.round(36 * m.s)}px`).setPosition(0, -ecH * 0.31);
    this.endStarsText.setFontSize(`${Math.round(44 * m.s)}px`).setPosition(0, -ecH * 0.11);
    this.endStatsText.setFontSize(`${Math.round(17 * m.s)}px`).setPosition(0, ecH * 0.11);
    this.restartBtn.container.setPosition(0, ecH * 0.35).setScale(Math.max(0.82, m.s));

    this.redrawPanGuides();
    this.updateLiveSensorPreview();
    this.updatePlateCounter();
    this.redrawCutOverlays();
  }

  private redrawTicketGraphic(): void {
    const g = this.ticketGfx;
    const w = this.m.ticketW;
    const h = this.m.ticketH;
    g.clear();

    // Shadow
    g.fillStyle(0x210c04, 0.42);
    g.fillRoundedRect(-w / 2 + 5, -h / 2 + 7, w, h, 10);

    // Cream parchment card
    g.fillStyle(0xfff6e0, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
    g.lineStyle(3, 0xb87b40, 1);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);

    // Brass clip at top
    g.fillStyle(0xd99c38, 1);
    g.fillRoundedRect(-26 * this.m.s, -h / 2 - 8 * this.m.s, 52 * this.m.s, 18 * this.m.s, 5);
    g.lineStyle(2, 0x6b4110, 1);
    g.strokeRoundedRect(-26 * this.m.s, -h / 2 - 8 * this.m.s, 52 * this.m.s, 18 * this.m.s, 5);

    // Crisp fraction vinculum bar between numerator & denominator
    const barW = 76 * this.m.s;
    g.fillStyle(0x471e0c, 1);
    g.fillRoundedRect(-barW / 2, h * 0.075, barW, 5 * this.m.s, 2);
  }

  private redrawPatienceBar(): void {
    const g = this.patienceBarGfx;
    g.clear();
    const medR = 26 * this.m.s;
    const bx = this.m.w * 0.5 - 120 * this.m.s + medR + 12 * this.m.s;
    const by = this.m.topH * 0.62;
    const bw = Math.min(220 * this.m.s, this.m.w * 0.22);
    const bh = 16 * this.m.s;

    g.fillStyle(0x240e06, 1);
    g.fillRoundedRect(bx, by - bh / 2, bw, bh, bh / 2);

    const pct = Phaser.Math.Clamp(this.patience / this.maxPatience, 0, 1);
    const barColor = pct > 0.55 ? 0x45c95e : pct > 0.28 ? 0xf2ad29 : 0xe3392b;
    if (pct > 0) {
      g.fillStyle(barColor, 1);
      g.fillRoundedRect(bx + 2, by - bh / 2 + 2, Math.max(8, (bw - 4) * pct), bh - 4, (bh - 4) / 2);
    }

    g.lineStyle(2, 0xf2c983, 0.9);
    g.strokeRoundedRect(bx, by - bh / 2, bw, bh, bh / 2);
  }

  private redrawPanGuides(): void {
    const g = this.panGuideGfx;
    g.clear();
    const order = this.getCurrentOrder();
    if (order.shape === 'round') {
      // Subtle 24-tick compass/clock rim marks around the round pizza so players can eyeball equal angles
      const rIn = this.m.panRadius + 4 * this.m.s;
      for (let i = 0; i < 24; i++) {
        const ang = (i * Math.PI * 2) / 24 - Math.PI / 2;
        const major = i % 2 === 0; // every 30 degrees (hits 60, 90, 120, 180)
        const rOut = rIn + (major ? 10 : 5) * this.m.s;
        g.lineStyle(major ? 2.2 : 1.3, 0xfff0cc, major ? 0.65 : 0.35);
        g.lineBetween(
          this.m.panX + Math.cos(ang) * rIn,
          this.m.panY + Math.sin(ang) * rIn,
          this.m.panX + Math.cos(ang) * rOut,
          this.m.panY + Math.sin(ang) * rOut
        );
      }
      // Small center pivot dot
      g.fillStyle(0xfff5d6, 0.85);
      g.fillCircle(this.m.panX, this.m.panY, 4.5 * this.m.s);
    } else {
      // Subtle edge ticks along rectangular baking tray
      const left = this.m.panX - this.m.rectW / 2;
      const top = this.m.panY - this.m.rectH / 2;
      for (const frac of [1 / 4, 1 / 3, 1 / 2, 2 / 3, 3 / 4]) {
        const tx = left + frac * this.m.rectW;
        g.lineStyle(2, 0xfff0cc, 0.55);
        g.lineBetween(tx, top - 9 * this.m.s, tx, top - 2 * this.m.s);
        g.lineBetween(tx, top + this.m.rectH + 2 * this.m.s, tx, top + this.m.rectH + 9 * this.m.s);
      }
      const midY = top + this.m.rectH * 0.5;
      g.lineStyle(2, 0xfff0cc, 0.55);
      g.lineBetween(left - 9 * this.m.s, midY, left - 2 * this.m.s, midY);
      g.lineBetween(left + this.m.rectW + 2 * this.m.s, midY, left + this.m.rectW + 9 * this.m.s, midY);
    }
  }

  private redrawCutOverlays(): void {
    const g = this.cutOverlayGfx;
    g.clear();
    if (this.phase !== 'cutting') return;

    const order = this.getCurrentOrder();

    if (order.shape === 'round') {
      const r = this.m.panRadius;

      // Highlight unequal slices in red if fairness sensor just failed
      if (this.failHighlightTimer > 0 && this.failSliceIndices.length > 0) {
        const geos = buildRoundSlices(this.spokeAngles);
        for (const idx of this.failSliceIndices) {
          const sl = geos[idx];
          if (!sl) continue;
          g.fillStyle(0xff2a1f, 0.38 * Math.min(1, this.failHighlightTimer));
          g.slice(this.m.panX, this.m.panY, r, sl.startAngle, sl.endAngle, false);
          g.fillPath();
        }
      }

      // Draw placed radial spokes
      for (const ang of this.spokeAngles) {
        const ex = this.m.panX + Math.cos(ang) * r;
        const ey = this.m.panY + Math.sin(ang) * r;
        g.lineStyle(6, 0x3b1507, 0.65);
        g.lineBetween(this.m.panX, this.m.panY, ex, ey);
        g.lineStyle(3, 0xfff5d6, 0.98);
        g.lineBetween(this.m.panX, this.m.panY, ex, ey);
      }

      // Live hover guide line
      if (this.pointerHoveringPan) {
        const ex = this.m.panX + Math.cos(this.hoverAngle) * (r + 6);
        const ey = this.m.panY + Math.sin(this.hoverAngle) * (r + 6);
        g.lineStyle(2.5, 0xffe066, 0.85);
        this.drawDashedLine(g, this.m.panX, this.m.panY, ex, ey, 8, 6);
      }
    } else {
      const left = this.m.panX - this.m.rectW / 2;
      const top = this.m.panY - this.m.rectH / 2;

      if (this.failHighlightTimer > 0 && this.failSliceIndices.length > 0) {
        const geos = buildRectSlices(this.vCuts, this.hCuts);
        for (const idx of this.failSliceIndices) {
          const sl = geos[idx];
          if (!sl) continue;
          g.fillStyle(0xff2a1f, 0.38 * Math.min(1, this.failHighlightTimer));
          g.fillRect(
            left + sl.x0 * this.m.rectW,
            top + sl.y0 * this.m.rectH,
            (sl.x1 - sl.x0) * this.m.rectW,
            (sl.y1 - sl.y0) * this.m.rectH
          );
        }
      }

      // Placed vertical cuts
      for (const vx of this.vCuts) {
        const x = left + vx * this.m.rectW;
        g.lineStyle(6, 0x3b1507, 0.65);
        g.lineBetween(x, top, x, top + this.m.rectH);
        g.lineStyle(3, 0xfff5d6, 0.98);
        g.lineBetween(x, top, x, top + this.m.rectH);
      }
      // Placed horizontal cuts
      for (const hy of this.hCuts) {
        const y = top + hy * this.m.rectH;
        g.lineStyle(6, 0x3b1507, 0.65);
        g.lineBetween(left, y, left + this.m.rectW, y);
        g.lineStyle(3, 0xfff5d6, 0.98);
        g.lineBetween(left, y, left + this.m.rectW, y);
      }

      // Live hover guide line
      if (this.pointerHoveringPan) {
        g.lineStyle(2.5, 0xffe066, 0.85);
        if (this.rectCutMode === 'vertical') {
          const x = left + this.hoverNormX * this.m.rectW;
          this.drawDashedLine(g, x, top - 4, x, top + this.m.rectH + 4, 8, 6);
        } else {
          const y = top + this.hoverNormY * this.m.rectH;
          this.drawDashedLine(g, left - 4, y, left + this.m.rectW + 4, y, 8, 6);
        }
      }
    }
  }

  private drawDashedLine(
    g: Phaser.GameObjects.Graphics,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    dash: number,
    gap: number
  ): void {
    const total = Phaser.Math.Distance.Between(x0, y0, x1, y1);
    if (total <= 1) return;
    const dx = (x1 - x0) / total;
    const dy = (y1 - y0) / total;
    let d = 0;
    while (d < total) {
      const end = Math.min(d + dash, total);
      g.lineBetween(x0 + dx * d, y0 + dy * d, x0 + dx * end, y0 + dy * end);
      d += dash + gap;
    }
  }

  private updateHudText(): void {
    this.orderProgressText.setText(`ORDER ${Math.min(this.orderIndex + 1, SHIFT_ORDERS.length)}/${SHIFT_ORDERS.length}`);
    this.scoreText.setText(`$${this.score}`);
    this.streakText.setText(this.streak >= 2 ? `★ ${this.streak}x STREAK` : '');
    this.redrawPatienceBar();
  }

  public stepSimulation(dt: number): void {
    this.elapsedTime += dt;

    // Gentle stone-oven ember particles
    this.updateEmbers(dt);

    if (this.screen !== 'playing') return;

    // Gentle critic patience drain during active play (very fair for Grade 3 math!)
    if (this.phase === 'cutting' || this.phase === 'serving') {
      this.patience = Math.max(0, this.patience - dt * 1.15);
      this.redrawPatienceBar();
      if (this.patience <= 0) {
        this.triggerGameOver();
        return;
      }
    }

    // Fail highlight decay
    if (this.failHighlightTimer > 0) {
      this.failHighlightTimer = Math.max(0, this.failHighlightTimer - dt);
      this.redrawCutOverlays();
    }

    // Rush-hour cleanup timer
    if (this.phase === 'cleanup') {
      this.cleanupTimer = Math.max(0, this.cleanupTimer - dt);
      const pct = 1 - this.cleanupTimer / this.cleanupDuration;
      const bw = 240 * this.m.s;
      const bh = 16 * this.m.s;
      this.cleanupBarGfx.clear();
      this.cleanupBarGfx.fillStyle(0x290e05, 1);
      this.cleanupBarGfx.fillRoundedRect(-bw / 2, 26 * this.m.s, bw, bh, 8);
      this.cleanupBarGfx.fillStyle(0xffc94d, 1);
      this.cleanupBarGfx.fillRoundedRect(-bw / 2 + 2, 26 * this.m.s + 2, Math.max(6, (bw - 4) * pct), bh - 4, 6);

      if (this.cleanupTimer <= 0) {
        this.cleanupContainer.setVisible(false);
        this.phase = 'cutting';
        this.clearAllCuts();
        this.setCriticReaction(0, 'Board is clean! Try equal slices now.');
        this.updateCuttingButtons();
      }
    }

    this.syncWindowHandle();
  }

  private updateEmbers(dt: number): void {
    if (this.emberParticles.length < 14 && Math.random() < dt * 7) {
      const ox = this.stoneOven.x + (Math.random() - 0.5) * 60 * this.m.s;
      const oy = this.stoneOven.y - 10 * this.m.s;
      this.emberParticles.push({
        x: ox,
        y: oy,
        vy: -(18 + Math.random() * 26) * this.m.s,
        alpha: 0.9,
        r: (2.2 + Math.random() * 2.5) * this.m.s,
        life: 0.9 + Math.random() * 0.8,
      });
    }

    this.emberGfx.clear();
    for (let i = this.emberParticles.length - 1; i >= 0; i--) {
      const p = this.emberParticles[i];
      p.y += p.vy * dt;
      p.x += Math.sin(this.elapsedTime * 4 + i) * 8 * dt;
      p.life -= dt;
      if (p.life <= 0) {
        this.emberParticles.splice(i, 1);
        continue;
      }
      this.emberGfx.fillStyle(0xffae33, Math.min(0.85, p.life));
      this.emberGfx.fillCircle(p.x, p.y, p.r);
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  // Deterministic helpers for window.game playtest probes
  public placeDemoFairCuts(): void {
    if (this.screen !== 'playing' || this.phase !== 'cutting') return;
    const order = this.getCurrentOrder();
    if (order.shape === 'round') {
      this.spokeAngles = getIdealRoundSpokes(order.denominator);
      this.cutHistory = this.spokeAngles.map(() => ({ type: 'spoke' as const }));
    } else {
      const ideal = getIdealRectCuts(order.denominator);
      this.vCuts = [...ideal.vCuts];
      this.hCuts = [...ideal.hCuts];
      this.cutHistory = [
        ...this.vCuts.map(() => ({ type: 'v' as const })),
        ...this.hCuts.map(() => ({ type: 'h' as const })),
      ];
    }
    this.updateLiveSensorPreview();
    this.updateCuttingButtons();
    this.redrawCutOverlays();
    this.runFairnessCheck();
  }

  public serveDemoExact(): void {
    if (this.screen !== 'playing' || this.phase !== 'serving') return;
    const order = this.getCurrentOrder();
    for (let i = 0; i < Math.min(order.numerator, this.slices.length); i++) {
      this.placeSliceOnPlate(this.slices[i]);
    }
    this.ringBellAndServe();
  }

  public getStateSnapshot(): GameStateSnapshot {
    const order = this.getCurrentOrder();
    return {
      screen: this.screen,
      phase: this.phase,
      score: this.score,
      lives: Math.ceil((this.patience / this.maxPatience) * 3),
      patience: Math.round(this.patience),
      maxPatience: this.maxPatience,
      orderIndex: this.orderIndex,
      totalOrders: SHIFT_ORDERS.length,
      streak: this.streak,
      pristineCount: this.pristineCount,
      servedSlices: this.getServedCount(),
      targetNumerator: order.numerator,
      targetDenominator: order.denominator,
      cutCount: this.cutHistory.length,
      player: {
        x: Math.round(this.m?.panX ?? 640),
        y: Math.round(this.m?.panY ?? 360),
      },
    };
  }

  private syncWindowHandle(): void {
    const snap = this.getStateSnapshot();
    if (window.game) {
      window.game.state = snap;
    }
  }
}
