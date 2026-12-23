import Phaser from 'phaser';
import type { KitchenAudio } from '../audio';
import { gameBus } from '../events';
import {
  getOrderForIndex,
  getPieceFractionLabel,
  getWrongModeExplanation,
  SHIFT_ORDER_COUNT,
  validatePackedOrder,
} from '../orders';
import { attachAutoSave, loadRecords, persistRecords } from '../storage';
import type {
  GameScreen,
  GameStateSnapshot,
  LoafFlavor,
  OperationMode,
  OrderDef,
  OrderPhase,
  SaveRecord,
} from '../types';

const LOAF_TEXTURE_BY_FLAVOR: Record<LoafFlavor, string> = {
  honey: 'loaf_honey',
  berry: 'loaf_berry',
  maple: 'loaf_maple',
};

const LOAF_BODY_BOUNDS: Record<LoafFlavor, { x: number; y: number; w: number; h: number }> = {
  honey: { x: 4, y: 5, w: 504, h: 246 },
  berry: { x: 4, y: 26, w: 501, h: 202 },
  maple: { x: 4, y: 20, w: 504, h: 216 },
};

const MAX_PARTS_PER_BAR = 6;

interface SliceVisual {
  loafIndex: number;
  sliceIndex: number;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  badgeBg: Phaser.GameObjects.Graphics;
  badgeText: Phaser.GameObjects.Text;
  homeX: number;
  homeY: number;
  width: number;
  height: number;
  packed: boolean;
}

interface LayoutMetrics {
  width: number;
  height: number;
  playTop: number;
  playBottom: number;
  boardX: number;
  boardY: number;
  boardScale: number;
  surfaceLeft: number;
  surfaceRight: number;
  surfaceTop: number;
  surfaceBottom: number;
  packX: number;
  packY: number;
  packScale: number;
}

export class KitchenScene extends Phaser.Scene {
  private audio!: KitchenAudio;
  private records: SaveRecord = {
    schemaVersion: 1,
    highScore: 0,
    bestStreak: 0,
    ordersCompleted: 0,
  };
  private unsubAutoSave: (() => void) | null = null;

  // Game State
  private screen: GameScreen = 'title';
  private phase: OrderPhase = 'choose_mode';
  private score = 0;
  private streak = 0;
  private bestStreak = 0;
  private orderIndex = 0;
  private endless = false;
  private currentOrder: OrderDef | null = null;
  private partsPerLoaf: number[] = [];
  private packedCount = 0;
  private ready = false;
  private validating = false;

  // Layout & persistent scene props
  private layout!: LayoutMetrics;
  private bgImage!: Phaser.GameObjects.Image;
  private boardImage!: Phaser.GameObjects.Image;
  private packImage!: Phaser.GameObjects.Image;
  private packTitleText!: Phaser.GameObjects.Text;
  private packCountText!: Phaser.GameObjects.Text;
  private knifeSprite!: Phaser.GameObjects.Image;
  private swipeTrail!: Phaser.GameObjects.Graphics;

  // Dynamic round objects
  private boardLayer!: Phaser.GameObjects.Container;
  private packLayer!: Phaser.GameObjects.Container;
  private slices: SliceVisual[] = [];
  private loafHitZones: Phaser.Geom.Rectangle[] = [];
  private pouchSlots: { x: number; y: number; filled: boolean }[] = [];

  // Swipe tracking
  private isSwiping = false;
  private swipeStartX = 0;
  private swipeStartY = 0;
  private swipeSlicedLoaves = new Set<number>();

  // Bound event listeners for clean shutdown
  private boundResize = (gameSize: Phaser.Structs.Size) => {
    this.computeLayout(gameSize.width, gameSize.height);
    this.applyStaticLayout();
    this.rebuildBoardVisuals(false);
    this.rebuildPackVisuals();
  };

  constructor() {
    super({ key: 'KitchenScene' });
  }

  setAudio(audio: KitchenAudio): void {
    this.audio = audio;
  }

  preload(): void {
    this.load.image('camp_counter', 'assets/backgrounds/camp_counter.png');
    this.load.image('cutting_board', 'assets/sprites/cutting_board.png');
    this.load.image('loaf_honey', 'assets/sprites/loaf_honey.png');
    this.load.image('loaf_berry', 'assets/sprites/loaf_berry.png');
    this.load.image('loaf_maple', 'assets/sprites/loaf_maple.png');
    this.load.image('ration_pouch', 'assets/sprites/ration_pouch.png');
    this.load.image('camp_knife', 'assets/sprites/camp_knife.png');
    this.load.image('trail_pack', 'assets/sprites/trail_pack.png');
  }

  create(): void {
    // Reset all per-run flags safely on create/restart
    this.screen = 'title';
    this.phase = 'choose_mode';
    this.score = 0;
    this.streak = 0;
    this.orderIndex = 0;
    this.endless = false;
    this.currentOrder = null;
    this.partsPerLoaf = [];
    this.packedCount = 0;
    this.validating = false;
    this.slices = [];
    this.loafHitZones = [];
    this.pouchSlots = [];

    this.createCrumbTexture();
    this.computeLayout(this.scale.width, this.scale.height);

    // Background wooden camp counter
    this.bgImage = this.add.image(0, 0, 'camp_counter').setOrigin(0.5);

    // Rustic wooden cutting board
    this.boardImage = this.add.image(0, 0, 'cutting_board').setOrigin(0.5);

    // Open canvas trail pack
    this.packImage = this.add.image(0, 0, 'trail_pack').setOrigin(0.5);

    // Trail pack header & counter labels (in-canvas, high contrast)
    this.packTitleText = this.add
      .text(0, 0, 'TRAIL PACK', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#fdf4e1',
        stroke: '#3b2213',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    this.packCountText = this.add
      .text(0, 0, 'Ready', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#fae4b8',
        backgroundColor: '#3b2213cc',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5);

    // Dynamic layers for loaves/slices and packed pouches
    this.boardLayer = this.add.container(0, 0).setDepth(5);
    this.packLayer = this.add.container(0, 0).setDepth(6);

    // Camp knife (animated during cuts)
    this.knifeSprite = this.add
      .image(0, 0, 'camp_knife')
      .setOrigin(0.5, 0.5)
      .setDepth(20)
      .setAlpha(0);

    // Swipe visual guide line
    this.swipeTrail = this.add.graphics().setDepth(19);

    this.applyStaticLayout();
    this.setupShowcaseTitleBoard();
    this.bindInputHandlers();
    this.bindBusHandlers();

    this.scale.on('resize', this.boundResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.boundResize);
      this.unbindBusHandlers();
      this.unsubAutoSave?.();
      this.unsubAutoSave = null;
    });

    // Hydrate saved records asynchronously
    void loadRecords().then((rec) => {
      this.records = rec;
      this.bestStreak = Math.max(this.bestStreak, rec.bestStreak);
      this.emitState();
    });
    this.unsubAutoSave = attachAutoSave(() => this.buildSaveRecord());

    this.ready = true;
    this.emitState();
  }

  private createCrumbTexture(): void {
    if (this.textures.exists('crumb_dot')) return;
    const g = this.make.graphics({ x: 0, y: 0 }, false);
    g.fillStyle(0xffffff, 1);
    g.fillCircle(6, 6, 5);
    g.generateTexture('crumb_dot', 12, 12);
    g.destroy();
  }

  private computeLayout(width: number, height: number): void {
    const compact = height < 500 || width < 860;
    const playTop = compact ? 74 : 106;
    const playBottom = height - (compact ? 74 : 108);
    const playH = Math.max(180, playBottom - playTop);
    const centerY = playTop + playH * 0.5;

    // Cutting board occupies left ~60% of viewport
    const boardZoneW = width * 0.62;
    const boardMaxW = boardZoneW * 0.92;
    const boardMaxH = playH * 0.92;
    // cutting_board opaque body is 504 x 317 inside 512 x 512
    const boardScale = Math.min(boardMaxW / 504, boardMaxH / 317, 1.38);
    const boardX = width * 0.34;
    const boardY = centerY;

    // Usable cutting surface right of the handle cutout (x: 78..482, y: 118..394 relative to 512x512 center 256,256)
    const surfaceLeft = boardX + (78 - 256) * boardScale;
    const surfaceRight = boardX + (482 - 256) * boardScale;
    const surfaceTop = boardY + (120 - 256) * boardScale;
    const surfaceBottom = boardY + (392 - 256) * boardScale;

    // Trail pack occupies right ~34% of viewport
    const packZoneW = width * 0.34;
    const packHFactor = compact ? 0.62 : 0.72;
    const packScale = Math.min((packZoneW * 0.85) / 310, (playH * packHFactor) / 300, 1.05);
    const packX = width * 0.81;
    const packY = compact ? centerY - 6 : centerY + 6;

    this.layout = {
      width,
      height,
      playTop,
      playBottom,
      boardX,
      boardY,
      boardScale,
      surfaceLeft,
      surfaceRight,
      surfaceTop,
      surfaceBottom,
      packX,
      packY,
      packScale,
    };
  }

  private applyStaticLayout(): void {
    const { width, height, boardX, boardY, boardScale, packX, packY, packScale } = this.layout;

    // Cover background
    const bgScale = Math.max(width / 2048, height / 1024);
    this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(bgScale);

    // Cutting board
    this.boardImage.setPosition(boardX, boardY).setScale(boardScale);

    // Trail pack
    this.packImage.setPosition(packX, packY).setScale(packScale);
    const compCenterX = packX + 19 * packScale;
    const packTopEdge = packY - 155 * packScale;
    const packBottomEdge = packY + 158 * packScale;
    const showPackLabels = this.screen !== 'title';
    this.packTitleText
      .setPosition(compCenterX, packTopEdge - 14)
      .setFontSize(height < 500 ? '15px' : '20px')
      .setVisible(showPackLabels);
    this.packCountText
      .setPosition(compCenterX, packBottomEdge + (height < 500 ? 6 : 12))
      .setFontSize(height < 500 ? '12px' : '15px')
      .setVisible(showPackLabels);
  }

  private setupShowcaseTitleBoard(): void {
    // Show a welcoming preview loaf & pouch on the live workbench behind the title signboard
    this.boardLayer.removeAll(true);
    this.packLayer.removeAll(true);

    const { surfaceLeft, surfaceRight, surfaceTop, surfaceBottom, packX, packY, packScale } = this.layout;
    const cx = (surfaceLeft + surfaceRight) * 0.5;
    const cy = (surfaceTop + surfaceBottom) * 0.5;
    const availW = surfaceRight - surfaceLeft;
    const availH = surfaceBottom - surfaceTop;

    const preview1 = this.add
      .image(cx, cy - availH * 0.22, 'loaf_honey')
      .setScale(Math.min((availW * 0.78) / 504, (availH * 0.36) / 246));
    const preview2 = this.add
      .image(cx, cy + availH * 0.22, 'loaf_berry')
      .setScale(Math.min((availW * 0.78) / 501, (availH * 0.36) / 202));

    this.boardLayer.add([preview1, preview2]);

    const compX = packX + 19 * packScale;
    const compY = packY - 8 * packScale;
    const pouchShadow = this.add.graphics();
    pouchShadow.fillStyle(0x261206, 0.3);
    pouchShadow.fillRoundedRect(compX - 58 * packScale, compY - 64 * packScale, 120 * packScale, 134 * packScale, 10);

    const pouch = this.add
      .image(compX, compY, 'ration_pouch')
      .setScale(packScale * 0.52)
      .setAngle(-3);
    this.packLayer.add([pouchShadow, pouch]);

    this.tweens.add({
      targets: pouch,
      angle: 3,
      duration: 2400,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });
  }

  // --- Input Handling (Swipe & Tap Slicing) ---

  private bindInputHandlers(): void {
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.phase !== 'slicing') return;
      this.isSwiping = true;
      this.swipeStartX = pointer.x;
      this.swipeStartY = pointer.y;
      this.swipeSlicedLoaves.clear();
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isSwiping || this.screen !== 'playing' || this.phase !== 'slicing') return;
      this.swipeTrail.clear();
      this.swipeTrail.lineStyle(4, 0xfff3c4, 0.85);
      this.swipeTrail.beginPath();
      this.swipeTrail.moveTo(this.swipeStartX, this.swipeStartY);
      this.swipeTrail.lineTo(pointer.x, pointer.y);
      this.swipeTrail.strokePath();

      const dist = Phaser.Math.Distance.Between(this.swipeStartX, this.swipeStartY, pointer.x, pointer.y);
      if (dist > 26) {
        const line = new Phaser.Geom.Line(this.swipeStartX, this.swipeStartY, pointer.x, pointer.y);
        for (let i = 0; i < this.loafHitZones.length; i++) {
          if (!this.swipeSlicedLoaves.has(i) && Phaser.Geom.Intersects.LineToRectangle(line, this.loafHitZones[i])) {
            this.swipeSlicedLoaves.add(i);
            this.addCutToLoaf(i, pointer.x);
          }
        }
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (!this.isSwiping) return;
      this.isSwiping = false;
      this.swipeTrail.clear();

      if (this.screen !== 'playing' || this.phase !== 'slicing') return;

      // If it was a tap/click (didn't trigger a swipe cut), check if user tapped a loaf directly
      if (this.swipeSlicedLoaves.size === 0) {
        for (let i = 0; i < this.loafHitZones.length; i++) {
          if (this.loafHitZones[i].contains(pointer.x, pointer.y)) {
            this.addCutToLoaf(i, pointer.x);
            break;
          }
        }
      }
    });
  }

  // --- Event Bus Wiring ---

  private onUiStart = () => this.startGame();
  private onUiChooseMode = (mode: OperationMode) => this.chooseMode(mode);
  private onUiCutAll = () => this.sliceAllOnce();
  private onUiToPack = () => this.beginPacking();
  private onUiPackNext = () => this.packNextPiece();
  private onUiValidate = () => this.runValidation();
  private onUiResetCuts = () => this.resetCuts();
  private onUiNextOrder = () => this.nextOrder();
  private onUiEndless = () => this.startEndless();
  private onUiNewShift = () => this.startNewShift();

  private bindBusHandlers(): void {
    gameBus.on('ui:start', this.onUiStart);
    gameBus.on('ui:choose-mode', this.onUiChooseMode);
    gameBus.on('ui:cut-all', this.onUiCutAll);
    gameBus.on('ui:to-pack', this.onUiToPack);
    gameBus.on('ui:pack-next', this.onUiPackNext);
    gameBus.on('ui:validate', this.onUiValidate);
    gameBus.on('ui:reset-cuts', this.onUiResetCuts);
    gameBus.on('ui:next-order', this.onUiNextOrder);
    gameBus.on('ui:endless', this.onUiEndless);
    gameBus.on('ui:new-shift', this.onUiNewShift);
  }

  private unbindBusHandlers(): void {
    gameBus.off('ui:start', this.onUiStart);
    gameBus.off('ui:choose-mode', this.onUiChooseMode);
    gameBus.off('ui:cut-all', this.onUiCutAll);
    gameBus.off('ui:to-pack', this.onUiToPack);
    gameBus.off('ui:pack-next', this.onUiPackNext);
    gameBus.off('ui:validate', this.onUiValidate);
    gameBus.off('ui:reset-cuts', this.onUiResetCuts);
    gameBus.off('ui:next-order', this.onUiNextOrder);
    gameBus.off('ui:endless', this.onUiEndless);
    gameBus.off('ui:new-shift', this.onUiNewShift);
  }

  // --- Public Game Actions ---

  startGame(): void {
    this.audio?.unlockAndStartBgm();
    this.audio?.playClick();
    this.screen = 'playing';
    this.score = 0;
    this.streak = 0;
    this.orderIndex = 0;
    this.endless = false;
    this.loadOrder(0);
  }

  startNewShift(): void {
    this.audio?.playClick();
    this.screen = 'playing';
    this.score = 0;
    this.streak = 0;
    this.orderIndex = 0;
    this.endless = false;
    this.loadOrder(0);
  }

  startEndless(): void {
    this.audio?.playClick();
    this.screen = 'playing';
    this.endless = true;
    this.orderIndex = SHIFT_ORDER_COUNT;
    this.loadOrder(this.orderIndex);
  }

  private loadOrder(idx: number): void {
    this.orderIndex = idx;
    this.currentOrder = getOrderForIndex(idx);
    this.phase = 'choose_mode';
    this.validating = false;
    this.packedCount = 0;
    const barCount = this.currentOrder.mode === 'whole_by_unit' ? this.currentOrder.wholeCount : 1;
    this.partsPerLoaf = Array.from({ length: barCount }, () => 1);

    this.rebuildBoardVisuals(false);
    this.rebuildPackVisuals();
    this.emitState();
  }

  chooseMode(chosen: OperationMode): void {
    if (this.screen !== 'playing' || this.phase !== 'choose_mode' || !this.currentOrder) return;
    this.audio?.unlockAndStartBgm();

    if (chosen === this.currentOrder.mode) {
      this.audio?.playModeOk();
      this.phase = 'slicing';
      gameBus.emit('feedback', {
        text:
          chosen === 'whole_by_unit'
            ? `Spot on! Slicing ${this.currentOrder.wholeCount} wholes into 1/${this.currentOrder.unitDenom} pieces makes more portions.`
            : `Spot on! Splitting 1/${this.currentOrder.unitDenom} among ${this.currentOrder.hikerCount} hikers makes a smaller unit fraction.`,
        kind: 'success',
        durationMs: 2600,
      });
      this.rebuildBoardVisuals(false);
      this.rebuildPackVisuals();
      this.emitState();
    } else {
      this.audio?.playError();
      this.streak = 0;
      this.cameras.main.shake(120, 0.004);
      gameBus.emit('feedback', {
        text: getWrongModeExplanation(this.currentOrder),
        kind: 'warn',
        durationMs: 4200,
      });
      this.emitState();
    }
  }

  addCutToLoaf(loafIndex: number, cutHintX?: number): void {
    if (this.screen !== 'playing' || this.phase !== 'slicing' || !this.currentOrder) return;
    const currentParts = this.partsPerLoaf[loafIndex];
    if (currentParts === undefined) return;

    if (currentParts >= MAX_PARTS_PER_BAR) {
      this.audio?.playError();
      gameBus.emit('feedback', {
        text: 'Maximum slices reached! Tap "Reset Cuts" if you want to start over.',
        kind: 'info',
        durationMs: 2200,
      });
      return;
    }

    this.partsPerLoaf[loafIndex] = currentParts + 1;
    this.audio?.playSlice();
    navigator.vibrate?.(12);

    const zone = this.loafHitZones[loafIndex];
    const slashX = cutHintX && zone ? Phaser.Math.Clamp(cutHintX, zone.left + 12, zone.right - 12) : zone?.centerX ?? this.layout.boardX;
    const slashY = zone?.centerY ?? this.layout.boardY;

    this.playKnifeSlash(slashX, slashY, zone?.height ?? 80);
    this.spawnCrumbs(slashX, slashY, this.currentOrder.loafFlavor);

    this.rebuildBoardVisuals(true);
    this.emitState();
  }

  sliceAllOnce(): void {
    if (this.screen !== 'playing' || this.phase !== 'slicing' || !this.currentOrder) return;
    let slicedAny = false;
    for (let i = 0; i < this.partsPerLoaf.length; i++) {
      if (this.partsPerLoaf[i] < MAX_PARTS_PER_BAR) {
        this.partsPerLoaf[i] += 1;
        slicedAny = true;
      }
    }
    if (!slicedAny) {
      this.audio?.playError();
      gameBus.emit('feedback', {
        text: 'Maximum slices reached! Tap "Reset Cuts" to start fresh.',
        kind: 'info',
        durationMs: 2200,
      });
      return;
    }

    this.audio?.playSlice();
    navigator.vibrate?.(12);
    const midZone = this.loafHitZones[Math.floor(this.loafHitZones.length / 2)];
    if (midZone) {
      this.playKnifeSlash(midZone.centerX, midZone.centerY, midZone.height * 1.4);
      this.spawnCrumbs(midZone.centerX, midZone.centerY, this.currentOrder.loafFlavor);
    }

    this.rebuildBoardVisuals(true);
    this.emitState();
  }

  resetCuts(): void {
    if (this.screen !== 'playing' || !this.currentOrder) return;
    if (this.phase !== 'slicing' && this.phase !== 'packing') return;
    this.audio?.playClick();
    this.phase = 'slicing';
    this.packedCount = 0;
    this.validating = false;
    this.partsPerLoaf = this.partsPerLoaf.map(() => 1);
    this.rebuildBoardVisuals(false);
    this.rebuildPackVisuals();
    gameBus.emit('feedback', {
      text: 'Cutting board reset! Ready for fresh slices.',
      kind: 'info',
      durationMs: 1800,
    });
    this.emitState();
  }

  beginPacking(): void {
    if (this.screen !== 'playing' || this.phase !== 'slicing' || !this.currentOrder) return;
    if (!this.partsPerLoaf.some((p) => p > 1)) return;
    this.audio?.playClick();
    this.phase = 'packing';
    this.packedCount = 0;
    this.validating = false;
    this.rebuildBoardVisuals(false);
    this.rebuildPackVisuals();
    this.emitState();
  }

  packNextPiece(): void {
    if (this.screen !== 'playing' || this.phase !== 'packing') return;
    const next = this.slices.find((s) => !s.packed);
    if (next) {
      this.packSlice(next);
    }
  }

  private packSlice(slice: SliceVisual): void {
    if (slice.packed || this.phase !== 'packing') return;
    slice.packed = true;
    slice.container.disableInteractive();
    this.packedCount += 1;
    this.audio?.playPack();
    navigator.vibrate?.(10);

    // Choose target pouch slot in the trail pack
    const slotIdx = Math.min(this.packedCount - 1, Math.max(0, this.pouchSlots.length - 1));
    const slot = this.pouchSlots[slotIdx] ?? { x: this.layout.packX, y: this.layout.packY };
    const targetX = slot.x;
    const targetY = slot.y;

    this.tweens.add({
      targets: slice.container,
      x: targetX,
      y: targetY,
      scaleX: 0.42,
      scaleY: 0.42,
      alpha: 0.15,
      duration: 210,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        slice.container.setVisible(false);
        this.rebuildPackVisuals();
        this.emitState();

        // Auto-validate once every sliced piece is packed
        if (this.packedCount >= this.slices.length && !this.validating) {
          this.validating = true;
          this.time.delayedCall(260, () => this.runValidation());
        }
      },
    });
  }

  private runValidation(): void {
    if (!this.currentOrder || this.phase !== 'packing') return;
    const res = validatePackedOrder(this.currentOrder, this.partsPerLoaf, this.packedCount);

    if (res.ok) {
      this.phase = 'complete';
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      const bonus = Math.min(this.streak - 1, 5) * 25;
      this.score += 100 + bonus;

      this.records.highScore = Math.max(this.records.highScore, this.score);
      this.records.bestStreak = Math.max(this.records.bestStreak, this.bestStreak);
      this.records.ordersCompleted += 1;
      void persistRecords(this.buildSaveRecord());

      this.audio?.playComplete();
      this.spawnCelebrationBurst(this.layout.packX, this.layout.packY);
      this.emitState();
      gameBus.emit('order:validated', res);
    } else {
      this.validating = false;
      this.streak = 0;
      this.audio?.playError();
      this.cameras.main.shake(150, 0.005);
      gameBus.emit('feedback', {
        text: res.explanation,
        kind: 'warn',
        durationMs: 5200,
      });
      // Return to slicing after a brief beat? Keep in packing with Reset Cuts highlighted, or auto-reset cuts cleanly!
      this.time.delayedCall(900, () => {
        if (this.phase === 'packing' && !this.validating) {
          this.phase = 'slicing';
          this.packedCount = 0;
          this.partsPerLoaf = this.partsPerLoaf.map(() => 1);
          this.rebuildBoardVisuals(false);
          this.rebuildPackVisuals();
          this.emitState();
        }
      });
      this.emitState();
    }
  }

  nextOrder(): void {
    if (this.screen !== 'playing') return;
    this.audio?.playClick();
    const nextIdx = this.orderIndex + 1;
    if (!this.endless && nextIdx >= SHIFT_ORDER_COUNT) {
      this.screen = 'gameover';
      this.emitState();
      gameBus.emit('shift:complete', this.getSnapshot());
      return;
    }
    this.loadOrder(nextIdx);
  }

  // --- Visual Builders ---

  private rebuildBoardVisuals(animatePop: boolean): void {
    if (this.screen === 'title' || !this.currentOrder) return;

    this.boardLayer.removeAll(true);
    this.slices = [];
    this.loafHitZones = [];

    const order = this.currentOrder;
    const { surfaceLeft, surfaceRight, surfaceTop, surfaceBottom } = this.layout;
    const availW = surfaceRight - surfaceLeft;
    const availH = surfaceBottom - surfaceTop;
    const centerX = (surfaceLeft + surfaceRight) * 0.5;
    const texKey = LOAF_TEXTURE_BY_FLAVOR[order.loafFlavor];
    const body = LOAF_BODY_BOUNDS[order.loafFlavor];

    if (order.mode === 'whole_by_unit') {
      const count = order.wholeCount;
      const rowGap = count >= 4 ? 10 : 14;
      const maxBarH = (availH - rowGap * (count - 1) - 16) / count;
      const barW = Math.min(availW * 0.88, maxBarH * 3.1);
      const barH = Math.min(maxBarH, barW * (body.h / body.w));
      const totalStackH = count * barH + (count - 1) * rowGap;
      const startY = surfaceTop + (availH - totalStackH) * 0.5 + barH * 0.5;

      for (let loafIdx = 0; loafIdx < count; loafIdx++) {
        const y = startY + loafIdx * (barH + rowGap);
        const parts = this.partsPerLoaf[loafIdx] ?? 1;
        const gap = parts > 1 ? 6 : 0;
        const totalGap = gap * (parts - 1);
        const pieceW = (barW - totalGap) / parts;
        const leftEdge = centerX - barW * 0.5;

        this.loafHitZones.push(new Phaser.Geom.Rectangle(leftEdge - 8, y - barH * 0.5 - 4, barW + 16, barH + 8));

        for (let s = 0; s < parts; s++) {
          const pieceCenterX = leftEdge + s * (pieceW + gap) + pieceW * 0.5;
          const label = getPieceFractionLabel(order, parts);
          this.createSliceVisual({
            loafIndex: loafIdx,
            sliceIndex: s,
            texKey,
            body,
            u0: s / parts,
            u1: (s + 1) / parts,
            x: pieceCenterX,
            y,
            width: pieceW,
            height: barH,
            label,
            animatePop,
          });
        }
      }
    } else {
      // unit_by_whole: Show the full whole loaf outline with the starting 1/D highlighted on the left
      const startDenom = order.unitDenom;
      const parts = this.partsPerLoaf[0] ?? 1;
      const barW = availW * 0.9;
      const barH = Math.min(availH * 0.54, barW * (body.h / body.w));
      const centerY = surfaceTop + availH * 0.52;
      const leftEdge = centerX - barW * 0.5;
      const topEdge = centerY - barH * 0.5;

      // Whole loaf context frame & dashed dividers
      const g = this.add.graphics();
      // Soft cream ghost background for the unused (D-1)/D portion
      const activeSectionW = barW / startDenom;
      g.fillStyle(0xfdf4e1, 0.24);
      g.fillRoundedRect(leftEdge, topEdge, barW, barH, 10);

      // Dashed whole-loaf border
      g.lineStyle(3, 0x3b2213, 0.65);
      this.drawDashedRect(g, leftEdge, topEdge, barW, barH, 10, 6);

      // Divider lines for the initial 1/D sections across the whole loaf
      for (let d = 1; d < startDenom; d++) {
        const dx = leftEdge + d * activeSectionW;
        g.lineStyle(2.5, 0x3b2213, 0.5);
        this.drawDashedLine(g, dx, topEdge, dx, topEdge + barH, 6, 5);
      }

      // When subdivided into >1 parts, project faint subdivision lines across the ghosted whole loaf
      // so Grade 5 learners visually see D * parts = total equal parts in the whole!
      if (parts > 1) {
        const totalSub = startDenom * parts;
        const subW = barW / totalSub;
        g.lineStyle(1.5, 0x2d5a3c, 0.42);
        for (let k = 1; k < totalSub; k++) {
          if (k % parts === 0) continue;
          const sx = leftEdge + k * subW;
          this.drawDashedLine(g, sx, topEdge + 3, sx, topEdge + barH - 3, 4, 4);
        }
      }
      this.boardLayer.add(g);

      // Top context caption: "1 Whole Loaf" and bottom live subdivision callout
      const wholeCaption = this.add
        .text(centerX, topEdge - 18, `1 Whole Loaf (starting piece: 1/${startDenom})`, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: this.layout.height < 500 ? '14px' : '17px',
          color: '#fdf4e1',
          stroke: '#3b2213',
          strokeThickness: 4,
        })
        .setOrigin(0.5);
      this.boardLayer.add(wholeCaption);

      const ghostCenterX = leftEdge + activeSectionW + (barW - activeSectionW) * 0.5;
      const ghostLabel = this.add
        .text(
          ghostCenterX,
          centerY,
          parts > 1
            ? `Rest of whole loaf\n(${startDenom * parts} equal parts total)`
            : `Rest of whole loaf\n(${startDenom - 1}/${startDenom} already packed)`,
          {
            fontFamily: 'VarelaRound, sans-serif',
            fontSize: this.layout.height < 500 ? '12px' : '14px',
            fontStyle: 'bold',
            color: '#3b2213',
            align: 'center',
          }
        )
        .setOrigin(0.5)
        .setAlpha(0.78);
      this.boardLayer.add(ghostLabel);

      // Hit zone covers the active 1/D section (with generous touch padding)
      this.loafHitZones.push(
        new Phaser.Geom.Rectangle(leftEdge - 10, topEdge - 10, Math.max(activeSectionW + 20, 90), barH + 20)
      );

      // Render the active 1/D section split into `parts` vertical pieces
      const gap = parts > 1 ? 4 : 0;
      const totalGap = gap * (parts - 1);
      const pieceW = (activeSectionW - totalGap) / parts;
      const label = getPieceFractionLabel(order, parts);

      for (let s = 0; s < parts; s++) {
        const pieceCenterX = leftEdge + s * (pieceW + gap) + pieceW * 0.5;
        const u0 = s / (startDenom * parts);
        const u1 = (s + 1) / (startDenom * parts);
        this.createSliceVisual({
          loafIndex: 0,
          sliceIndex: s,
          texKey,
          body,
          u0,
          u1,
          x: pieceCenterX,
          y: centerY,
          width: pieceW,
          height: barH,
          label,
          animatePop,
        });
      }
    }
  }

  private createSliceVisual(cfg: {
    loafIndex: number;
    sliceIndex: number;
    texKey: string;
    body: { x: number; y: number; w: number; h: number };
    u0: number;
    u1: number;
    x: number;
    y: number;
    width: number;
    height: number;
    label: string;
    animatePop: boolean;
  }): void {
    const container = this.add.container(cfg.x, cfg.y);

    // Subtle wooden drop shadow beneath each slice
    const shadow = this.add.graphics();
    shadow.fillStyle(0x261206, 0.34);
    shadow.fillRoundedRect(-cfg.width * 0.5 + 3, -cfg.height * 0.5 + 4, cfg.width, cfg.height, 6);
    container.add(shadow);

    // Cropped raster loaf slice
    const cropX = cfg.body.x + cfg.u0 * cfg.body.w;
    const cropW = Math.max(4, (cfg.u1 - cfg.u0) * cfg.body.w);
    const cropY = cfg.body.y;
    const cropH = cfg.body.h;

    const scaleX = cfg.width / cropW;
    const scaleY = cfg.height / cropH;
    const sprite = this.add.image(0, 0, cfg.texKey);
    sprite.setCrop(cropX, cropY, cropW, cropH);
    // Offset so the cropped sub-rect sits centered at (0, 0) in the container
    const cropCenterX = cropX + cropW * 0.5;
    const cropCenterY = cropY + cropH * 0.5;
    sprite.setPosition((256 - cropCenterX) * scaleX, (128 - cropCenterY) * scaleY);
    sprite.setScale(scaleX, scaleY);
    container.add(sprite);

    // Crisp bright outline when ready to pack
    if (this.phase === 'packing') {
      const outline = this.add.graphics();
      outline.lineStyle(3, 0xf7b733, 0.95);
      outline.strokeRoundedRect(-cfg.width * 0.5, -cfg.height * 0.5, cfg.width, cfg.height, 6);
      container.add(outline);
    }

    // Bright readable fraction pill badge
    const compact = this.layout.height < 500 || cfg.width < 52;
    const fontSize = compact ? 13 : 17;
    const badgeText = this.add
      .text(0, 0, cfg.label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: `${fontSize}px`,
        color: '#2c190d',
      })
      .setOrigin(0.5);

    const padX = compact ? 5 : 8;
    const padY = compact ? 2 : 3;
    const bw = Math.max(26, badgeText.width + padX * 2);
    const bh = badgeText.height + padY * 2;

    const badgeBg = this.add.graphics();
    badgeBg.fillStyle(0xfff9e8, 0.95);
    badgeBg.lineStyle(2.5, 0x2d5a3c, 1);
    badgeBg.fillRoundedRect(-bw * 0.5, -bh * 0.5, bw, bh, 8);
    badgeBg.strokeRoundedRect(-bw * 0.5, -bh * 0.5, bw, bh, 8);

    container.add([badgeBg, badgeText]);

    const visual: SliceVisual = {
      loafIndex: cfg.loafIndex,
      sliceIndex: cfg.sliceIndex,
      container,
      sprite,
      badgeBg,
      badgeText,
      homeX: cfg.x,
      homeY: cfg.y,
      width: cfg.width,
      height: cfg.height,
      packed: false,
    };

    if (this.phase === 'packing') {
      const hitW = Math.max(44, cfg.width);
      const hitH = Math.max(44, cfg.height);
      container.setSize(hitW, hitH);
      container.setInteractive({ useHandCursor: true, draggable: true });
      this.input.setDraggable(container);

      let downX = 0;
      let downY = 0;

      container.on('pointerdown', (p: Phaser.Input.Pointer) => {
        if (visual.packed) return;
        downX = p.x;
        downY = p.y;
        container.setDepth(15);
        this.tweens.add({ targets: container, scaleX: 1.08, scaleY: 1.08, duration: 90 });
      });

      container.on('drag', (_p: Phaser.Input.Pointer, dragX: number, dragY: number) => {
        if (visual.packed) return;
        container.setPosition(dragX, dragY);
      });

      container.on('pointerup', (p: Phaser.Input.Pointer) => {
        if (visual.packed) return;
        const moveDist = Phaser.Math.Distance.Between(downX, downY, p.x, p.y);
        const droppedOnPack = p.x > this.layout.width * 0.56;
        if (moveDist < 16 || droppedOnPack) {
          this.packSlice(visual);
        } else {
          container.setDepth(0);
          this.tweens.add({
            targets: container,
            x: visual.homeX,
            y: visual.homeY,
            scaleX: 1,
            scaleY: 1,
            duration: 180,
            ease: 'Back.easeOut',
          });
        }
      });
    }

    if (cfg.animatePop) {
      container.setScale(0.92);
      this.tweens.add({
        targets: container,
        scaleX: 1,
        scaleY: 1,
        duration: 160,
        ease: 'Back.easeOut',
      });
    }

    this.boardLayer.add(container);
    this.slices.push(visual);
  }

  private rebuildPackVisuals(): void {
    if (this.screen === 'title' || !this.currentOrder) return;
    this.packTitleText.setVisible(true);
    this.packCountText.setVisible(true);
    this.packLayer.removeAll(true);
    this.pouchSlots = [];

    const order = this.currentOrder;
    const { packX, packY, packScale } = this.layout;
    // Open compartment interior of trail_pack is offset (+19, -10) from 512x512 sprite center
    const compX = packX + 19 * packScale;
    const compY = packY - 10 * packScale;
    const compW = 148 * packScale;
    const compH = 228 * packScale;

    if (order.mode === 'unit_by_whole') {
      // Dedicated kraft pouch slot per hiker!
      const hikers = order.hikerCount;
      const cols = hikers <= 2 ? 1 : 2;
      const rows = Math.ceil(hikers / cols);
      const cellW = compW / cols;
      const cellH = compH / rows;
      const pouchScale = Math.min((cellW * 0.88) / 226, (cellH * 0.82) / 248, 0.42 * packScale);

      for (let i = 0; i < hikers; i++) {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const sx = compX - compW * 0.5 + (c + 0.5) * cellW;
        const sy = compY - compH * 0.5 + (r + 0.5) * cellH;
        const filled = i < this.packedCount;
        this.pouchSlots.push({ x: sx, y: sy, filled });

        if (filled) {
          const sh = this.add.graphics();
          sh.fillStyle(0x261206, 0.34);
          sh.fillRoundedRect(
            sx - 110 * pouchScale + 3,
            sy - 120 * pouchScale + 4,
            220 * pouchScale,
            240 * pouchScale,
            6
          );
          this.packLayer.add(sh);
        }

        const pouch = this.add
          .image(sx, sy, 'ration_pouch')
          .setScale(pouchScale)
          .setAlpha(filled ? 1 : 0.45);
        this.packLayer.add(pouch);

        const labelText = filled
          ? getPieceFractionLabel(order, this.partsPerLoaf[0] ?? 1)
          : `Hiker ${i + 1}`;
        const tag = this.add
          .text(sx, sy + 6, labelText, {
            fontFamily: 'LilitaOne, sans-serif',
            fontSize: this.layout.height < 500 ? '12px' : '14px',
            color: filled ? '#1c4a2a' : '#4a2a12',
            backgroundColor: filled ? '#e3f5e4ee' : '#fff5deee',
            padding: { x: 5, y: 2 },
          })
          .setOrigin(0.5);
        this.packLayer.add(tag);
      }

      this.packCountText.setText(`Hikers: ${this.packedCount} / ${hikers}`);
    } else {
      // whole_by_unit: Pack kraft ration pouches neatly into the open trail pack
      const totalSlices = this.partsPerLoaf.reduce((sum, p) => sum + p, 0);
      const displaySlots = Math.max(totalSlices, this.packedCount, 4);
      const cols = displaySlots <= 6 ? 2 : 3;
      const rows = Math.ceil(displaySlots / cols);
      const cellW = compW / cols;
      const cellH = compH / rows;
      const pouchScale = Math.min((cellW * 0.92) / 226, (cellH * 0.92) / 248, 0.34 * packScale);

      for (let i = 0; i < displaySlots; i++) {
        const c = i % cols;
        const r = Math.floor(i / cols);
        const sx = compX - compW * 0.5 + (c + 0.5) * cellW;
        const sy = compY - compH * 0.5 + (r + 0.5) * cellH;
        const filled = i < this.packedCount;
        this.pouchSlots.push({ x: sx, y: sy, filled });

        if (filled) {
          const sh = this.add.graphics();
          sh.fillStyle(0x261206, 0.32);
          sh.fillRoundedRect(
            sx - 110 * pouchScale + 2,
            sy - 120 * pouchScale + 3,
            220 * pouchScale,
            240 * pouchScale,
            5
          );
          this.packLayer.add(sh);
          const pouch = this.add.image(sx, sy, 'ration_pouch').setScale(pouchScale);
          this.packLayer.add(pouch);
        } else if (this.phase === 'packing' && i < totalSlices) {
          const g = this.add.graphics();
          g.lineStyle(1.5, 0x5c361a, 0.45);
          g.strokeRoundedRect(sx - cellW * 0.38, sy - cellH * 0.38, cellW * 0.76, cellH * 0.76, 5);
          this.packLayer.add(g);
        }
      }

      this.packCountText.setText(
        this.phase === 'packing' || this.packedCount > 0
          ? `Packed: ${this.packedCount} pouches`
          : 'Waiting for slices'
      );
    }
  }

  // --- Effects & Juice ---

  private playKnifeSlash(x: number, y: number, spanH: number): void {
    this.tweens.killTweensOf(this.knifeSprite);
    this.knifeSprite
      .setPosition(x, y - spanH * 0.75)
      .setScale(0.72)
      .setAngle(12)
      .setAlpha(1);

    this.tweens.add({
      targets: this.knifeSprite,
      y: y + spanH * 0.65,
      angle: -8,
      alpha: 0,
      duration: 210,
      ease: 'Cubic.easeOut',
    });
  }

  private spawnCrumbs(x: number, y: number, flavor: LoafFlavor): void {
    const palette =
      flavor === 'berry'
        ? [0xb83b3b, 0x3b4d7a, 0xe8c488]
        : flavor === 'maple'
          ? [0x7a421d, 0x452212, 0xe0a143]
          : [0xf2c252, 0xd49635, 0x8ea352];

    for (let i = 0; i < 12; i++) {
      const color = palette[i % palette.length];
      const dot = this.add.image(x, y, 'crumb_dot').setTint(color).setDepth(18).setScale(Phaser.Math.FloatBetween(0.35, 0.85));
      const angle = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const speed = Phaser.Math.FloatBetween(24, 72);
      this.tweens.add({
        targets: dot,
        x: x + Math.cos(angle) * speed,
        y: y + Math.sin(angle) * speed,
        alpha: 0,
        scale: 0.1,
        duration: Phaser.Math.Between(240, 420),
        ease: 'Quad.easeOut',
        onComplete: () => dot.destroy(),
      });
    }
  }

  private spawnCelebrationBurst(x: number, y: number): void {
    const colors = [0xf7b733, 0x4a9260, 0xfdf4e1, 0xd96b38];
    for (let i = 0; i < 24; i++) {
      const dot = this.add
        .image(x, y, 'crumb_dot')
        .setTint(colors[i % colors.length])
        .setDepth(22)
        .setScale(Phaser.Math.FloatBetween(0.5, 1.1));
      const angle = (i / 24) * Math.PI * 2 + Phaser.Math.FloatBetween(-0.15, 0.15);
      const dist = Phaser.Math.FloatBetween(55, 130);
      this.tweens.add({
        targets: dot,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        scale: 0.15,
        duration: Phaser.Math.Between(420, 680),
        ease: 'Cubic.easeOut',
        onComplete: () => dot.destroy(),
      });
    }
  }

  private drawDashedLine(
    g: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    dash: number,
    gap: number
  ): void {
    const dist = Phaser.Math.Distance.Between(x1, y1, x2, y2);
    const dx = (x2 - x1) / dist;
    const dy = (y2 - y1) / dist;
    let pos = 0;
    while (pos < dist) {
      const end = Math.min(pos + dash, dist);
      g.beginPath();
      g.moveTo(x1 + dx * pos, y1 + dy * pos);
      g.lineTo(x1 + dx * end, y1 + dy * end);
      g.strokePath();
      pos += dash + gap;
    }
  }

  private drawDashedRect(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    w: number,
    h: number,
    dash: number,
    gap: number
  ): void {
    this.drawDashedLine(g, x, y, x + w, y, dash, gap);
    this.drawDashedLine(g, x + w, y, x + w, y + h, dash, gap);
    this.drawDashedLine(g, x + w, y + h, x, y + h, dash, gap);
    this.drawDashedLine(g, x, y + h, x, y, dash, gap);
  }

  // --- Snapshot & Persistence ---

  private buildSaveRecord(): SaveRecord {
    return {
      schemaVersion: 1,
      highScore: Math.max(this.records.highScore, this.score),
      bestStreak: Math.max(this.records.bestStreak, this.bestStreak),
      ordersCompleted: this.records.ordersCompleted,
    };
  }

  getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      phase: this.phase,
      score: this.score,
      lives: 3,
      streak: this.streak,
      bestStreak: this.bestStreak,
      highScore: Math.max(this.records.highScore, this.score),
      orderIndex: this.orderIndex,
      totalShiftOrders: SHIFT_ORDER_COUNT,
      endless: this.endless,
      currentOrder: this.currentOrder,
      cutsPerLoaf: [...this.partsPerLoaf],
      packedCount: this.packedCount,
      totalSlices: this.partsPerLoaf.reduce((a, b) => a + b, 0),
      ready: this.ready,
      player: {
        x: Math.round(this.layout?.boardX ?? 0),
        y: Math.round(this.layout?.boardY ?? 0),
      },
    };
  }

  private emitState(): void {
    gameBus.emit('state:update', this.getSnapshot());
  }
}
