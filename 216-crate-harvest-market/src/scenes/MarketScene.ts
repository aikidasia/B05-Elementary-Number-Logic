import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  BuyerOrder,
  CrateMode,
  DayConfig,
  FRUITS,
  FruitId,
  GamePhase,
  GameStateSnapshot,
  ScaleValue,
  StallData,
} from '../types';
import {
  MAX_CRATES_PER_COLUMN,
  formatNumber,
  generateOrdersForDay,
  getDayConfig,
  getStackedValue,
} from '../data/levels';
import { AudioManager } from '../audio';
import { vibrateLight } from '../platform';

interface GraphBounds {
  x: number;
  y: number;
  width: number;
  height: number;
  axisX: number;
  baseY: number;
  topY: number;
  unitHeight: number;
  colWidth: number;
  colCenters: number[];
}

export class MarketScene extends Phaser.Scene {
  public readonly eventsBus = new EventEmitter();
  private audio!: AudioManager;

  // Game State
  public phase: GamePhase = 'title';
  public day = 1;
  public score = 0;
  public coins = 0;
  public bestScore = 0;
  public lives = 3;
  public readonly maxLives = 3;
  public scaleVal: ScaleValue = 2;
  public crateMode: CrateMode = 'full';
  public dayConfig: DayConfig = getDayConfig(1);
  public stalls: StallData[] = [];
  public orders: BuyerOrder[] = [];
  public currentOrderIndex = 0;
  public ordersCompletedToday = 0;
  public coinsEarnedToday = 0;
  public isPaused = false;

  // Comparison / Slice Line state (Orders Phase)
  private slicePrimaryCol: number | null = null;
  private sliceSecondaryCol: number | null = null;

  // Layout & Display Objects
  private bgImage!: Phaser.GameObjects.Image;
  private boardGfx!: Phaser.GameObjects.Graphics;
  private sliceGfx!: Phaser.GameObjects.Graphics;
  private craneBeamGfx!: Phaser.GameObjects.Graphics;
  private craneRopeGfx!: Phaser.GameObjects.Graphics;
  private craneSprite!: Phaser.GameObjects.Image;
  private craneTargetX = 640;
  private craneX = 640;
  private craneRopeExtend = 0;
  private hoveredCol = -1;

  private axisLabels: Phaser.GameObjects.Text[] = [];
  private stallLabels: Phaser.GameObjects.Text[] = [];
  private stallBadges: Phaser.GameObjects.Text[] = [];
  private crateSprites: Phaser.GameObjects.Container[][] = [];
  private colZones: Phaser.GameObjects.Zone[] = [];
  private feedbackTexts: Phaser.GameObjects.Text[] = [];
  private sliceLabels: Phaser.GameObjects.Text[] = [];
  private wrongCols = new Set<number>();
  private dustMotes: { obj: Phaser.GameObjects.Arc; vx: number; vy: number; phase: number }[] = [];

  private bounds: GraphBounds = {
    x: 380,
    y: 120,
    width: 820,
    height: 460,
    axisX: 430,
    baseY: 540,
    topY: 160,
    unitHeight: 54,
    colWidth: 180,
    colCenters: [],
  };

  private resizeHandler: ((gameSize: Phaser.Structs.Size) => void) | null = null;

  constructor() {
    super({ key: 'MarketScene' });
  }

  public setAudio(audio: AudioManager): void {
    this.audio = audio;
  }

  public setBestScore(best: number): void {
    this.bestScore = Math.max(this.bestScore, best);
  }

  public init(): void {
    this.hoveredCol = -1;
    this.wrongCols.clear();
    this.slicePrimaryCol = null;
    this.sliceSecondaryCol = null;
    this.axisLabels = [];
    this.stallLabels = [];
    this.stallBadges = [];
    this.crateSprites = [];
    this.colZones = [];
    this.feedbackTexts = [];
    this.sliceLabels = [];
    this.dustMotes = [];
  }

  public preload(): void {
    this.load.image('market_bg', 'assets/backgrounds/market_bg.png');
    this.load.image('crate_apple', 'assets/sprites/crate_apple.png');
    this.load.image('crate_pear', 'assets/sprites/crate_pear.png');
    this.load.image('crate_orange', 'assets/sprites/crate_orange.png');
    this.load.image('crate_berry', 'assets/sprites/crate_berry.png');
    this.load.image('half_apple', 'assets/sprites/half_apple.png');
    this.load.image('half_pear', 'assets/sprites/half_pear.png');
    this.load.image('half_orange', 'assets/sprites/half_orange.png');
    this.load.image('half_berry', 'assets/sprites/half_berry.png');
    this.load.image('crane_trolley', 'assets/sprites/crane_trolley.png');
  }

  public create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // 1. Sunlit Market Background
    this.bgImage = this.add.image(w / 2, h / 2, 'market_bg').setDepth(0);

    // 2. Ambient floating sunlit pollen motes
    for (let i = 0; i < 18; i++) {
      const mote = this.add
        .circle(
          Phaser.Math.Between(0, w),
          Phaser.Math.Between(0, h),
          Phaser.Math.FloatBetween(1.8, 3.8),
          0xfff6c2,
          Phaser.Math.FloatBetween(0.25, 0.55)
        )
        .setDepth(2);
      this.dustMotes.push({
        obj: mote,
        vx: Phaser.Math.FloatBetween(6, 16),
        vy: Phaser.Math.FloatBetween(-5, 5),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }

    // 3. Graphics layers
    this.boardGfx = this.add.graphics().setDepth(5);
    this.craneBeamGfx = this.add.graphics().setDepth(24);
    this.craneRopeGfx = this.add.graphics().setDepth(25);
    this.craneSprite = this.add.image(w * 0.65, 110, 'crane_trolley').setDepth(26);
    this.sliceGfx = this.add.graphics().setDepth(30);

    // Disable browser context menu on canvas so right-click removes crates cleanly
    this.input.mouse?.disableContextMenu();

    // Pointer hover tracking for smooth crane gliding
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.phase !== 'build' && this.phase !== 'orders') return;
      const col = this.getColumnAtScreenPos(pointer.x, pointer.y);
      if (col !== this.hoveredCol) {
        this.hoveredCol = col;
        if (col >= 0 && col < this.bounds.colCenters.length) {
          this.craneTargetX = this.bounds.colCenters[col];
        }
        this.redrawBoard();
      }
    });

    // Resize handling (cleanly unsubscribed on shutdown)
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = null;
      }
    });

    // Setup Title demo stacks so the live world behind the title screen looks vibrant & inviting!
    this.setupTitleDemo();
    this.layoutScene(w, h);
    this.eventsBus.emit('ready');
    this.emitState();
  }

  private setupTitleDemo(): void {
    this.phase = 'title';
    this.day = 1;
    this.scaleVal = 2;
    this.dayConfig = getDayConfig(1);
    this.stalls = [
      { fruit: 'apple', target: 8, halfUnits: 8 },
      { fruit: 'pear', target: 5, halfUnits: 5 },
      { fruit: 'orange', target: 11, halfUnits: 11 },
      { fruit: 'berry', target: 6, halfUnits: 6 },
    ];
    this.craneTargetX = this.scale.width * 0.55;
    this.craneX = this.craneTargetX;
  }

  public startNewGame(): void {
    this.audio?.unlockAndStartBgm();
    this.audio?.playSfx('click');
    this.day = 1;
    this.score = 0;
    this.coins = 0;
    this.lives = this.maxLives;
    this.isPaused = false;
    this.startDay(1);
  }

  public startDay(dayNumber: number): void {
    this.day = dayNumber;
    this.dayConfig = getDayConfig(dayNumber);
    this.phase = 'build';
    this.scaleVal = this.dayConfig.recommendedScale;
    this.crateMode = 'full';
    this.orders = [];
    this.currentOrderIndex = 0;
    this.ordersCompletedToday = 0;
    this.coinsEarnedToday = 0;
    this.wrongCols.clear();
    this.slicePrimaryCol = null;
    this.sliceSecondaryCol = null;
    this.clearFeedbackTexts();

    this.stalls = this.dayConfig.stalls.map((s) => ({
      fruit: s.fruit,
      target: s.target,
      halfUnits: 0,
    }));

    this.layoutScene(this.scale.width, this.scale.height);
    if (this.bounds.colCenters.length > 0) {
      this.craneTargetX = this.bounds.colCenters[0];
    }
    this.emitState();
    this.eventsBus.emit('toast', {
      text: `Day ${this.day}: ${this.dayConfig.tip}`,
      kind: 'info',
    });
  }

  public setScaleValue(scale: ScaleValue): void {
    if (this.phase !== 'build') return;
    if (this.scaleVal === scale) return;
    this.audio?.unlockAndStartBgm();
    this.audio?.playSfx('click');
    this.scaleVal = scale;
    this.wrongCols.clear();
    this.clearFeedbackTexts();
    this.updateAxisLabels(true);
    this.redrawBoard();
    this.updateStallBadges();
    this.emitState();
  }

  public setCrateMode(mode: CrateMode): void {
    if (this.phase !== 'build') return;
    this.audio?.unlockAndStartBgm();
    this.audio?.playSfx('click');
    this.crateMode = mode;
    this.emitState();
  }

  public clearAllCrates(): void {
    if (this.phase !== 'build') return;
    this.audio?.unlockAndStartBgm();
    this.audio?.playSfx('crate_remove');
    this.wrongCols.clear();
    this.clearFeedbackTexts();
    for (let i = 0; i < this.stalls.length; i++) {
      this.stalls[i].halfUnits = 0;
    }
    this.rebuildAllCrateVisuals();
    this.redrawBoard();
    this.updateStallBadges();
    this.emitState();
  }

  public applyCrateAction(colIndex: number, modeOverride?: CrateMode): void {
    if (this.phase !== 'build') return;
    if (colIndex < 0 || colIndex >= this.stalls.length) return;
    this.audio?.unlockAndStartBgm();

    const mode = modeOverride ?? this.crateMode;
    const stall = this.stalls[colIndex];
    const maxHalfUnits = MAX_CRATES_PER_COLUMN * 2;

    if (colIndex < this.bounds.colCenters.length) {
      this.craneTargetX = this.bounds.colCenters[colIndex];
    }

    this.wrongCols.delete(colIndex);
    this.clearFeedbackTexts();

    if (mode === 'remove') {
      if (stall.halfUnits <= 0) {
        this.audio?.playSfx('error');
        return;
      }
      // Remove half crate if top is half, otherwise remove 1 full crate (2 units)
      const delta = stall.halfUnits % 2 === 1 ? 1 : 2;
      stall.halfUnits = Math.max(0, stall.halfUnits - delta);
      this.audio?.playSfx('crate_remove');
      vibrateLight(10);
      this.rebuildColumnVisuals(colIndex, false);
      this.updateStallBadges();
      this.redrawBoard();
      this.emitState();
      return;
    }

    const addUnits = mode === 'full' ? 2 : 1;
    if (stall.halfUnits + addUnits > maxHalfUnits) {
      this.audio?.playSfx('error');
      this.eventsBus.emit('toast', {
        text: `Column is full (max ${MAX_CRATES_PER_COLUMN} crates)! Try a bigger scale!`,
        kind: 'warn',
      });
      this.shakeColumn(colIndex);
      return;
    }

    stall.halfUnits += addUnits;
    this.audio?.playSfx('crate_drop');
    vibrateLight(14);
    this.animateCraneDrop();
    this.rebuildColumnVisuals(colIndex, true);
    this.spawnCrateDust(colIndex);
    this.updateStallBadges();
    this.redrawBoard();
    this.emitState();
  }

  public checkGraph(): void {
    if (this.phase !== 'build') return;
    this.audio?.unlockAndStartBgm();
    this.wrongCols.clear();
    this.clearFeedbackTexts();

    const mismatches: { col: number; fruit: FruitId; stacked: number; target: number }[] = [];

    this.stalls.forEach((stall, idx) => {
      const val = getStackedValue(stall.halfUnits, this.scaleVal);
      if (Math.abs(val - stall.target) > 0.001) {
        this.wrongCols.add(idx);
        mismatches.push({
          col: idx,
          fruit: stall.fruit,
          stacked: val,
          target: stall.target,
        });
      }
    });

    if (mismatches.length === 0) {
      // Graph verified!
      this.audio?.playSfx('success');
      vibrateLight(25);
      const bonus = 50 + this.day * 10;
      this.score += bonus;
      this.coins += bonus;
      this.coinsEarnedToday += bonus;
      this.updateBestScore();
      this.spawnCelebrationBurst(this.bounds.x + this.bounds.width / 2, this.bounds.y + this.bounds.height * 0.4);
      this.eventsBus.emit('toast', {
        text: `Graph verified! +${bonus} coins — Buyers arriving!`,
        kind: 'success',
      });

      // Transition to Buyer Orders Phase
      this.phase = 'orders';
      this.orders = generateOrdersForDay(this.stalls, this.scaleVal, this.day);
      this.currentOrderIndex = 0;
      this.slicePrimaryCol = null;
      this.sliceSecondaryCol = null;
      this.layoutScene(this.scale.width, this.scale.height);
      this.emitState();
      return;
    }

    // Mis-scaled error! Deduct from Warehouse Ledger Integrity
    this.audio?.playSfx('error');
    vibrateLight(30);
    this.lives = Math.max(0, this.lives - 1);
    this.redrawBoard();

    mismatches.forEach((m) => {
      this.shakeColumn(m.col);
      const cx = this.bounds.colCenters[m.col];
      const topCrateY = this.getColumnTopY(m.col) - 24;
      const badge = this.add
        .text(cx, Math.max(this.bounds.topY + 12, topCrateY), `${formatNumber(m.stacked)} ≠ ${m.target}`, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '18px',
          color: '#ffffff',
          backgroundColor: '#c92a2a',
          padding: { x: 8, y: 4 },
        })
        .setOrigin(0.5)
        .setDepth(35);
      this.feedbackTexts.push(badge);
    });

    const first = mismatches[0];
    this.eventsBus.emit('toast', {
      text: `${FRUITS[first.fruit].name} shows ${formatNumber(first.stacked)}, but log says ${first.target}! (-1 Ledger)`,
      kind: 'error',
    });

    if (this.lives <= 0) {
      this.triggerGameOver('Warehouse ledger ran out of accuracy seals!');
      return;
    }

    this.emitState();
  }

  public submitOrderAnswer(choiceValue: string | number): void {
    if (this.phase !== 'orders') return;
    const order = this.orders[this.currentOrderIndex];
    if (!order) return;
    this.audio?.unlockAndStartBgm();

    if (String(choiceValue) === String(order.correctValue)) {
      this.audio?.playSfx('bell');
      vibrateLight(20);
      const speedBonus = Math.round((order.patience / order.maxPatience) * 25);
      const earned = 35 + speedBonus;
      this.score += earned;
      this.coins += earned;
      this.coinsEarnedToday += earned;
      this.ordersCompletedToday += 1;
      this.updateBestScore();

      this.spawnCelebrationBurst(this.bounds.x + this.bounds.width * 0.5, this.bounds.y + this.bounds.height * 0.35);
      this.eventsBus.emit('toast', {
        text: `Order filled for ${order.buyerName}! +${earned} coins`,
        kind: 'success',
      });

      this.slicePrimaryCol = null;
      this.sliceSecondaryCol = null;
      this.redrawSliceLines();

      this.currentOrderIndex += 1;
      if (this.currentOrderIndex >= this.orders.length) {
        this.phase = 'day_complete';
        this.audio?.playSfx('success');
      }
      this.emitState();
    } else {
      this.audio?.playSfx('error');
      vibrateLight(30);
      this.lives = Math.max(0, this.lives - 1);
      order.patience = Math.max(2, order.patience - 5);
      this.eventsBus.emit('toast', {
        text: 'Not quite! Tap bars on the graph to compare heights. (-1 Ledger)',
        kind: 'error',
      });
      if (this.lives <= 0) {
        this.triggerGameOver('Too many ledger mistakes during buyer orders!');
        return;
      }
      this.emitState();
    }
  }

  public nextDay(): void {
    this.audio?.unlockAndStartBgm();
    this.audio?.playSfx('click');
    // Restore 1 ledger seal at the start of a new day (up to maxLives)
    this.lives = Math.min(this.maxLives, this.lives + 1);
    this.startDay(this.day + 1);
  }

  public toggleSliceColumn(colIndex: number): void {
    if (this.phase !== 'orders') return;
    if (colIndex < 0 || colIndex >= this.stalls.length) return;
    this.audio?.unlockAndStartBgm();
    this.audio?.playSfx('click');

    if (this.slicePrimaryCol === colIndex) {
      this.slicePrimaryCol = this.sliceSecondaryCol;
      this.sliceSecondaryCol = null;
    } else if (this.sliceSecondaryCol === colIndex) {
      this.sliceSecondaryCol = null;
    } else if (this.slicePrimaryCol === null) {
      this.slicePrimaryCol = colIndex;
    } else {
      this.sliceSecondaryCol = colIndex;
    }

    this.redrawSliceLines();
    this.redrawBoard();
  }

  public getColumnAtScreenPos(screenX: number, screenY: number): number {
    if (
      screenX < this.bounds.axisX ||
      screenX > this.bounds.x + this.bounds.width ||
      screenY < this.bounds.topY - 40 ||
      screenY > this.bounds.baseY + 46
    ) {
      return -1;
    }
    const count = this.stalls.length;
    if (count === 0) return -1;
    const relX = screenX - this.bounds.axisX;
    const colIdx = Math.floor(relX / this.bounds.colWidth);
    return Phaser.Math.Clamp(colIdx, 0, count - 1);
  }

  public stepSimulation(dtSeconds: number): void {
    if (this.isPaused) return;
    const dt = Math.min(dtSeconds, 0.1);

    // Smooth crane trolley glide
    if (this.phase === 'title') {
      const t = this.time.now * 0.0009;
      const mid = this.bounds.axisX + (this.bounds.width - (this.bounds.axisX - this.bounds.x)) * 0.5;
      this.craneTargetX = mid + Math.sin(t) * Math.min(180, this.bounds.width * 0.25);
    }
    this.craneX = Phaser.Math.Linear(this.craneX, this.craneTargetX, Math.min(1, dt * 10));
    this.craneRopeExtend = Phaser.Math.Linear(this.craneRopeExtend, 0, Math.min(1, dt * 7));
    this.updateCraneTransform();

    // Drift sunlit dust motes
    const w = this.scale.width;
    const h = this.scale.height;
    for (const m of this.dustMotes) {
      m.phase += dt * 1.4;
      m.obj.x += m.vx * dt;
      m.obj.y += (m.vy + Math.sin(m.phase) * 6) * dt;
      if (m.obj.x > w + 10) m.obj.x = -10;
      if (m.obj.y < -10) m.obj.y = h + 10;
      if (m.obj.y > h + 10) m.obj.y = -10;
    }

    // Drain active buyer patience meter during Orders Phase
    if (this.phase === 'orders') {
      const order = this.orders[this.currentOrderIndex];
      if (order) {
        order.patience = Math.max(0, order.patience - dt);
        this.eventsBus.emit('patience', {
          patience: order.patience,
          maxPatience: order.maxPatience,
        });
        if (order.patience <= 0) {
          this.audio?.playSfx('error');
          this.lives = Math.max(0, this.lives - 1);
          this.eventsBus.emit('toast', {
            text: `${order.buyerName} couldn't wait any longer! (-1 Ledger)`,
            kind: 'error',
          });
          if (this.lives <= 0) {
            this.triggerGameOver('Buyers lost patience waiting for orders!');
            return;
          }
          // Advance to next buyer
          this.slicePrimaryCol = null;
          this.sliceSecondaryCol = null;
          this.redrawSliceLines();
          this.currentOrderIndex += 1;
          if (this.currentOrderIndex >= this.orders.length) {
            this.phase = 'day_complete';
          }
          this.emitState();
        }
      }
    }
  }

  public update(_time: number, delta: number): void {
    this.stepSimulation(delta / 1000);
  }

  private triggerGameOver(reason: string): void {
    this.phase = 'gameover';
    this.updateBestScore();
    this.eventsBus.emit('gameover_reason', reason);
    this.emitState();
  }

  private updateBestScore(): void {
    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      this.eventsBus.emit('best_score', { bestScore: this.bestScore, bestDay: this.day });
    }
  }

  private animateCraneDrop(): void {
    this.craneRopeExtend = 24;
  }

  private updateCraneTransform(): void {
    if (!this.craneSprite || !this.craneRopeGfx) return;
    const beamY = this.bounds.topY - 38;
    const trolleyScale = Phaser.Math.Clamp(this.bounds.unitHeight / 170, 0.22, 0.36);
    this.craneSprite.setPosition(this.craneX, beamY + 12 + this.craneRopeExtend * 0.45);
    this.craneSprite.setScale(trolleyScale);

    this.craneRopeGfx.clear();
    if (this.craneRopeExtend > 1.5) {
      this.craneRopeGfx.lineStyle(3, 0x5c3a1e, 0.9);
      this.craneRopeGfx.lineBetween(this.craneX, beamY, this.craneX, this.craneSprite.y - 12);
    }
  }

  private getColumnTopY(colIndex: number): number {
    const stall = this.stalls[colIndex];
    if (!stall) return this.bounds.baseY;
    const cratesHeight = (stall.halfUnits / 2) * this.bounds.unitHeight;
    return this.bounds.baseY - cratesHeight;
  }

  private layoutScene(w: number, h: number): void {
    if (!this.bgImage) return;

    // Cover-scale background
    const tex = this.textures.get('market_bg').getSourceImage();
    const bgScale = Math.max(w / tex.width, h / tex.height);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);

    const isCompactHeight = h < 480;
    const isTitle = this.phase === 'title';

    // Reserve left space for the Wooden Clipboard during gameplay
    const leftReserve = isTitle
      ? Math.max(24, w * 0.12)
      : Math.min(340, Math.max(248, w * 0.31));
    const rightMargin = isTitle ? Math.max(24, w * 0.12) : 20;
    const topMargin = isCompactHeight ? 58 : 74;
    const bottomMargin =
      this.phase === 'build' ? (isCompactHeight ? 72 : 96) : isCompactHeight ? 22 : 34;

    const boardX = leftReserve + 12;
    const boardY = topMargin;
    const boardW = Math.max(280, w - boardX - rightMargin);
    const boardH = Math.max(200, h - boardY - bottomMargin);

    const axisOffset = isCompactHeight ? 44 : 58;
    const topPad = isCompactHeight ? 42 : 58;
    const bottomPad = isCompactHeight ? 34 : 46;
    const usableH = Math.max(120, boardH - topPad - bottomPad);
    const unitH = usableH / MAX_CRATES_PER_COLUMN;

    const count = Math.max(1, this.stalls.length);
    const plotW = Math.max(180, boardW - axisOffset - 16);
    const colW = plotW / count;
    const colCenters: number[] = [];
    for (let i = 0; i < count; i++) {
      colCenters.push(boardX + axisOffset + colW * (i + 0.5));
    }

    this.bounds = {
      x: boardX,
      y: boardY,
      width: boardW,
      height: boardH,
      axisX: boardX + axisOffset,
      baseY: boardY + boardH - bottomPad,
      topY: boardY + topPad,
      unitHeight: unitH,
      colWidth: colW,
      colCenters,
    };

    if (colCenters.length > 0 && (this.craneX < boardX || this.craneX > boardX + boardW)) {
      this.craneX = colCenters[0];
      this.craneTargetX = colCenters[0];
    }

    this.rebuildAxisLabels();
    this.rebuildStallLabelsAndZones();
    this.rebuildAllCrateVisuals();
    this.redrawBoard();
    this.redrawCraneBeam();
    this.redrawSliceLines();
    this.updateCraneTransform();
  }

  private redrawCraneBeam(): void {
    this.craneBeamGfx.clear();
    const beamY = this.bounds.topY - 38;
    const x0 = this.bounds.axisX - 8;
    const x1 = this.bounds.x + this.bounds.width - 8;
    // Wooden gantry rail
    this.craneBeamGfx.fillStyle(0x7a4822, 1);
    this.craneBeamGfx.fillRoundedRect(x0, beamY - 6, x1 - x0, 12, 5);
    this.craneBeamGfx.lineStyle(2, 0x472811, 1);
    this.craneBeamGfx.strokeRoundedRect(x0, beamY - 6, x1 - x0, 12, 5);
    // Brass rail stripe
    this.craneBeamGfx.fillStyle(0xd9a74a, 0.9);
    this.craneBeamGfx.fillRect(x0 + 6, beamY - 1, x1 - x0 - 12, 3);
  }

  private redrawBoard(): void {
    this.boardGfx.clear();
    const { x, y, width, height, axisX, baseY, topY, unitHeight, colWidth, colCenters } = this.bounds;

    // Warm cream translucent graph board backing with wooden border
    this.boardGfx.fillStyle(0xfff9ec, 0.88);
    this.boardGfx.fillRoundedRect(x, y, width, height, 18);
    this.boardGfx.lineStyle(4, 0x8b5228, 1);
    this.boardGfx.strokeRoundedRect(x, y, width, height, 18);
    this.boardGfx.lineStyle(2, 0xd9a76a, 0.8);
    this.boardGfx.strokeRoundedRect(x + 4, y + 4, width - 8, height - 8, 14);

    // Column hover / highlight bands
    for (let i = 0; i < this.stalls.length; i++) {
      const colX = axisX + i * colWidth;
      const isWrong = this.wrongCols.has(i);
      const isHovered = this.hoveredCol === i && (this.phase === 'build' || this.phase === 'orders');
      const isSliced = this.slicePrimaryCol === i || this.sliceSecondaryCol === i;

      if (isWrong) {
        this.boardGfx.fillStyle(0xe03131, 0.16);
        this.boardGfx.fillRoundedRect(colX + 6, topY - 4, colWidth - 12, baseY - topY + 6, 10);
        this.boardGfx.lineStyle(3, 0xe03131, 0.85);
        this.boardGfx.strokeRoundedRect(colX + 6, topY - 4, colWidth - 12, baseY - topY + 6, 10);
      } else if (isSliced) {
        this.boardGfx.fillStyle(0xf59f00, 0.14);
        this.boardGfx.fillRoundedRect(colX + 6, topY - 4, colWidth - 12, baseY - topY + 6, 10);
      } else if (isHovered) {
        this.boardGfx.fillStyle(FRUITS[this.stalls[i].fruit].colorHex, 0.1);
        this.boardGfx.fillRoundedRect(colX + 6, topY - 4, colWidth - 12, baseY - topY + 6, 10);
      }
    }

    // Crisp horizontal gridlines (whole crate lines + subtle half-crate guides)
    const rightEdge = x + width - 16;
    for (let u = 0; u <= MAX_CRATES_PER_COLUMN; u++) {
      const ly = baseY - u * unitHeight;
      if (u === 0) {
        this.boardGfx.lineStyle(3, 0x5c3a1e, 0.95);
        this.boardGfx.lineBetween(axisX - 6, ly, rightEdge, ly);
      } else {
        this.boardGfx.lineStyle(1.5, 0xc9b393, 0.85);
        this.boardGfx.lineBetween(axisX - 4, ly, rightEdge, ly);
      }

      // Subtle half-crate dashed guide between whole lines
      if (u < MAX_CRATES_PER_COLUMN) {
        const halfY = ly - unitHeight * 0.5;
        this.boardGfx.lineStyle(1, 0xdccbb0, 0.55);
        for (let dx = axisX + 4; dx < rightEdge - 8; dx += 14) {
          this.boardGfx.lineBetween(dx, halfY, Math.min(dx + 6, rightEdge), halfY);
        }
      }
    }

    // Y-axis vertical line
    this.boardGfx.lineStyle(3, 0x5c3a1e, 0.95);
    this.boardGfx.lineBetween(axisX, topY - 8, axisX, baseY);

    // Stall wooden floor pads along X-axis
    for (let i = 0; i < colCenters.length; i++) {
      const cx = colCenters[i];
      const padW = Math.min(colWidth * 0.72, 118);
      const colorHex = FRUITS[this.stalls[i].fruit].colorHex;
      this.boardGfx.fillStyle(colorHex, 0.22);
      this.boardGfx.fillRoundedRect(cx - padW / 2, baseY - 5, padW, 10, 5);
    }
  }

  private rebuildAxisLabels(): void {
    this.axisLabels.forEach((t) => t.destroy());
    this.axisLabels = [];

    const fontSize = this.scale.height < 480 ? '13px' : '16px';
    for (let u = 0; u <= MAX_CRATES_PER_COLUMN; u++) {
      const ly = this.bounds.baseY - u * this.bounds.unitHeight;
      const val = u * this.scaleVal;
      const txt = this.add
        .text(this.bounds.axisX - 12, ly, String(val), {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize,
          color: '#4e2e14',
        })
        .setOrigin(1, 0.5)
        .setDepth(10);
      this.axisLabels.push(txt);
    }
  }

  private updateAxisLabels(animate = false): void {
    this.axisLabels.forEach((txt, u) => {
      txt.setText(String(u * this.scaleVal));
      if (animate) {
        this.tweens.add({
          targets: txt,
          scaleX: { from: 1.35, to: 1 },
          scaleY: { from: 1.35, to: 1 },
          duration: 220,
          ease: 'Back.easeOut',
        });
      }
    });
  }

  private rebuildStallLabelsAndZones(): void {
    this.stallLabels.forEach((t) => t.destroy());
    this.stallBadges.forEach((t) => t.destroy());
    this.colZones.forEach((z) => z.destroy());
    this.stallLabels = [];
    this.stallBadges = [];
    this.colZones = [];

    const isCompact = this.scale.height < 480;
    const labelFont = isCompact ? '13px' : '17px';
    const badgeFont = isCompact ? '12px' : '14px';

    for (let i = 0; i < this.stalls.length; i++) {
      const stall = this.stalls[i];
      const meta = FRUITS[stall.fruit];
      const cx = this.bounds.colCenters[i];

      const nameTxt = this.add
        .text(cx, this.bounds.baseY + (isCompact ? 16 : 22), meta.name, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: labelFont,
          color: meta.color,
          stroke: '#fff9ec',
          strokeThickness: 4,
        })
        .setOrigin(0.5)
        .setDepth(12);
      this.stallLabels.push(nameTxt);

      const badge = this.add
        .text(cx, this.bounds.topY - 12, '', {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: badgeFont,
          color: '#4e2e14',
          backgroundColor: '#fff3d6',
          padding: { x: 7, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(29)
        .setVisible(false);
      this.stallBadges.push(badge);

      // Interactive column hit zone
      const zoneW = Math.max(50, this.bounds.colWidth - 8);
      const zoneH = this.bounds.baseY - this.bounds.topY + 46;
      const zone = this.add
        .zone(cx, this.bounds.topY + zoneH / 2 - 12, zoneW, zoneH)
        .setInteractive({ useHandCursor: true })
        .setDepth(20);

      zone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        if (this.phase === 'build') {
          if (pointer.rightButtonDown()) {
            this.applyCrateAction(i, 'remove');
          } else {
            this.applyCrateAction(i);
          }
        } else if (this.phase === 'orders') {
          this.toggleSliceColumn(i);
        }
      });

      this.colZones.push(zone);
    }

    this.updateStallBadges();
  }

  private updateStallBadges(): void {
    // Show subtle crate count during build phase (e.g. "2½ crates") so kids still multiply by scale!
    for (let i = 0; i < this.stalls.length; i++) {
      const badge = this.stallBadges[i];
      if (!badge) continue;
      const hu = this.stalls[i].halfUnits;
      if (hu <= 0 || this.phase === 'title') {
        badge.setVisible(false);
        continue;
      }
      const full = Math.floor(hu / 2);
      const hasHalf = hu % 2 === 1;
      const label = hasHalf ? (full > 0 ? `${full}½` : '½') : `${full}`;
      const topY = this.getColumnTopY(i) - 24;
      badge.setText(`${label} crate${hu === 2 ? '' : 's'}`);
      badge.setPosition(this.bounds.colCenters[i], Math.max(this.bounds.topY - 6, topY));
      badge.setVisible(true);
    }
  }

  private rebuildAllCrateVisuals(): void {
    for (const col of this.crateSprites) {
      col.forEach((c) => c.destroy());
    }
    this.crateSprites = this.stalls.map(() => []);
    for (let i = 0; i < this.stalls.length; i++) {
      this.rebuildColumnVisuals(i, false);
    }
  }

  private rebuildColumnVisuals(colIndex: number, animateTop: boolean): void {
    if (!this.crateSprites[colIndex]) {
      this.crateSprites[colIndex] = [];
    }
    this.crateSprites[colIndex].forEach((c) => c.destroy());
    this.crateSprites[colIndex] = [];

    const stall = this.stalls[colIndex];
    if (!stall) return;
    const meta = FRUITS[stall.fruit];
    const cx = this.bounds.colCenters[colIndex];
    const fullCount = Math.floor(stall.halfUnits / 2);
    const hasHalf = stall.halfUnits % 2 === 1;

    // Visual scale matched to grid unitHeight and colWidth
    const desiredW = Math.min(this.bounds.colWidth * 0.72, this.bounds.unitHeight * 1.55, 118);
    const fullScale = desiredW / 248;

    const totalVisualItems = fullCount + (hasHalf ? 1 : 0);

    for (let idx = 0; idx < totalVisualItems; idx++) {
      const isHalf = hasHalf && idx === totalVisualItems - 1;
      const targetY = this.bounds.baseY - idx * this.bounds.unitHeight;

      const container = this.add.container(cx, targetY).setDepth(14 + idx);
      const spriteKey = isHalf ? meta.halfKey : meta.crateKey;
      const img = this.add.image(0, 0, spriteKey).setOrigin(0.5, 0.94);

      if (isHalf) {
        // Visually unmistakably half-height while preserving crisp isometric width
        img.setScale(fullScale, fullScale * 0.78);
      } else {
        // Fit full crate snugly to unitHeight
        const verticalFit = (this.bounds.unitHeight * 1.24) / 235;
        const s = Math.min(fullScale, verticalFit * 1.15);
        img.setScale(s);
      }
      container.add(img);

      if (isHalf) {
        const halfPill = this.add
          .text(desiredW * 0.34, -this.bounds.unitHeight * 0.36, '½', {
            fontFamily: 'LilitaOne, sans-serif',
            fontSize: this.scale.height < 480 ? '13px' : '16px',
            color: '#fff9ec',
            backgroundColor: meta.color,
            padding: { x: 5, y: 1 },
          })
          .setOrigin(0.5);
        container.add(halfPill);
      }

      if (animateTop && idx === totalVisualItems - 1) {
        container.y = Math.max(this.bounds.topY - 24, targetY - 48);
        container.setScale(0.88, 1.12);
        this.tweens.add({
          targets: container,
          y: targetY,
          scaleX: 1,
          scaleY: 1,
          duration: 210,
          ease: 'Bounce.easeOut',
        });
      }

      this.crateSprites[colIndex].push(container);
    }
  }

  private redrawSliceLines(): void {
    this.sliceGfx.clear();
    this.sliceLabels.forEach((t) => t.destroy());
    this.sliceLabels = [];

    if (this.phase !== 'orders') return;

    const rightEdge = this.bounds.x + this.bounds.width - 14;
    const drawSlice = (colIdx: number, colorHex: number, tagColor: string) => {
      const y = this.getColumnTopY(colIdx);
      const val = getStackedValue(this.stalls[colIdx].halfUnits, this.scaleVal);

      // Dashed horizontal comparison line
      this.sliceGfx.lineStyle(3, colorHex, 0.95);
      for (let dx = this.bounds.axisX; dx < rightEdge; dx += 16) {
        this.sliceGfx.lineBetween(dx, y, Math.min(dx + 10, rightEdge), y);
      }

      // Value pill on Y-axis
      const tag = this.add
        .text(this.bounds.axisX - 6, y, formatNumber(val), {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '15px',
          color: '#ffffff',
          backgroundColor: tagColor,
          padding: { x: 6, y: 2 },
        })
        .setOrigin(1, 0.5)
        .setDepth(32);
      this.sliceLabels.push(tag);
    };

    if (this.slicePrimaryCol !== null) {
      drawSlice(this.slicePrimaryCol, 0xe67700, '#e67700');
    }
    if (this.sliceSecondaryCol !== null) {
      drawSlice(this.sliceSecondaryCol, 0x1971c2, '#1971c2');
    }

    // If two stalls are selected, draw a vertical visual comparison bracket between their heights!
    if (this.slicePrimaryCol !== null && this.sliceSecondaryCol !== null) {
      const y1 = this.getColumnTopY(this.slicePrimaryCol);
      const y2 = this.getColumnTopY(this.sliceSecondaryCol);
      const topY = Math.min(y1, y2);
      const botY = Math.max(y1, y2);
      const midX = (this.bounds.colCenters[this.slicePrimaryCol] + this.bounds.colCenters[this.sliceSecondaryCol]) * 0.5;

      this.sliceGfx.lineStyle(4, 0x2b8a3e, 0.95);
      this.sliceGfx.lineBetween(midX, topY, midX, botY);
      this.sliceGfx.lineBetween(midX - 10, topY, midX + 10, topY);
      this.sliceGfx.lineBetween(midX - 10, botY, midX + 10, botY);

      const diffCrates = Math.abs(
        this.stalls[this.slicePrimaryCol].halfUnits - this.stalls[this.sliceSecondaryCol].halfUnits
      ) / 2;
      const diffLabel = this.add
        .text(midX, (topY + botY) * 0.5, `↕ ${diffCrates} crate${diffCrates === 1 ? '' : 's'}`, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '14px',
          color: '#ffffff',
          backgroundColor: '#2b8a3e',
          padding: { x: 7, y: 3 },
        })
        .setOrigin(0.5)
        .setDepth(33);
      this.sliceLabels.push(diffLabel);
    }
  }

  private shakeColumn(colIndex: number): void {
    const col = this.crateSprites[colIndex];
    if (!col || col.length === 0) return;
    const baseX = this.bounds.colCenters[colIndex];
    col.forEach((c) => {
      this.tweens.add({
        targets: c,
        x: { from: baseX - 7, to: baseX + 7 },
        duration: 55,
        yoyo: true,
        repeat: 3,
        onComplete: () => {
          c.x = baseX;
        },
      });
    });
  }

  private spawnCrateDust(colIndex: number): void {
    const cx = this.bounds.colCenters[colIndex];
    const cy = this.getColumnTopY(colIndex) + 8;
    for (let i = 0; i < 6; i++) {
      const p = this.add.circle(cx, cy, Phaser.Math.FloatBetween(3, 6), 0xf3d9a4, 0.85).setDepth(28);
      const angle = Phaser.Math.FloatBetween(Math.PI * 1.1, Math.PI * 1.9);
      const dist = Phaser.Math.FloatBetween(18, 38);
      this.tweens.add({
        targets: p,
        x: cx + Math.cos(angle) * dist,
        y: cy + Math.sin(angle) * dist * 0.5,
        alpha: 0,
        scale: 0.2,
        duration: 320,
        onComplete: () => p.destroy(),
      });
    }
  }

  private spawnCelebrationBurst(x: number, y: number): void {
    const colors = [0xffd43b, 0xff6b6b, 0x51cf66, 0xff922b, 0x845ef7];
    for (let i = 0; i < 22; i++) {
      const color = colors[i % colors.length];
      const p = this.add.circle(x, y, Phaser.Math.FloatBetween(4, 8), color, 1).setDepth(40);
      const angle = (Math.PI * 2 * i) / 22 + Phaser.Math.FloatBetween(-0.2, 0.2);
      const dist = Phaser.Math.FloatBetween(60, 175);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist - 20,
        alpha: 0,
        scale: 0.25,
        duration: Phaser.Math.Between(480, 760),
        ease: 'Cubic.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  private clearFeedbackTexts(): void {
    this.feedbackTexts.forEach((t) => t.destroy());
    this.feedbackTexts = [];
  }

  public getStateSnapshot(): GameStateSnapshot {
    const screen: 'title' | 'playing' | 'gameover' =
      this.phase === 'title' ? 'title' : this.phase === 'gameover' ? 'gameover' : 'playing';
    return {
      screen,
      phase: this.phase,
      day: this.day,
      score: this.score,
      coins: this.coins,
      lives: this.lives,
      maxLives: this.maxLives,
      scale: this.scaleVal,
      crateMode: this.crateMode,
      ordersCompleted: this.ordersCompletedToday,
      ordersTotal: this.orders.length,
      bestScore: this.bestScore,
      stalls: this.stalls.map((s) => ({
        fruit: s.fruit,
        target: s.target,
        stackedValue: getStackedValue(s.halfUnits, this.scaleVal),
        halfUnits: s.halfUnits,
      })),
      player: {
        x: Math.round(this.craneX),
        y: Math.round(this.bounds.topY - 38),
      },
    };
  }

  private emitState(): void {
    this.eventsBus.emit('state', {
      snapshot: this.getStateSnapshot(),
      dayConfig: this.dayConfig,
      currentOrder: this.orders[this.currentOrderIndex] ?? null,
      coinsEarnedToday: this.coinsEarnedToday,
    });
  }
}
