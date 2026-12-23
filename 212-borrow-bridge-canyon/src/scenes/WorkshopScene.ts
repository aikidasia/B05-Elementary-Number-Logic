import Phaser from 'phaser';
import { audio } from '../audio';
import { generateShiftOrders, splitDigits } from '../orders';
import { isCoarsePointer } from '../platform';
import { sharedState } from '../state';
import { DifficultyMode, ShiftStats, SubtractionOrder } from '../types';

interface ColRect {
  x: number;
  y: number;
  w: number;
  topY: number;
  topH: number;
  midY: number;
  midH: number;
  botY: number;
  botH: number;
}

const COL_NAMES = ['HUNDREDS', 'TENS', 'ONES'] as const;
const COL_UNITS = ['100', '10', '1'] as const;
const BLOCK_KEYS = ['hundred_pallet', 'ten_rod', 'one_crate'] as const;
const ORDER_TIME_LIMIT = 45; // seconds for full speed bonus bar

export class WorkshopScene extends Phaser.Scene {
  private mode: DifficultyMode = 'standard';
  private orders: SubtractionOrder[] = [];
  private orderIndex = 0;

  // Math state for current order
  private origTopDigits: [number, number, number] = [0, 0, 0];
  private topDigits: [number, number, number] = [0, 0, 0];
  private bottomDigits: [number, number, number] = [0, 0, 0];
  private answerDigits: [number, number, number] = [0, 0, 0];
  private answerTouched: [boolean, boolean, boolean] = [false, false, false];
  private lockedCols: [boolean, boolean, boolean] = [false, false, false];
  private activeCol: 0 | 1 | 2 = 2;

  // Progression & stats
  private score = 0;
  private streak = 0;
  private bestStreak = 0;
  private starsEarned = 0;
  private borrowsPerformed = 0;
  private mistakes = 0;
  private magnetCharges = 2;
  private chuteCharges = 2;
  private orderTimer = ORDER_TIME_LIMIT;
  private orderTransitioning = false;
  private shiftFinishing = false;

  // Storm gust hazard state
  private gustActive = false;
  private gustTimeLeft = 0;
  private gustCooldown = 12;
  private gustPhase = 0;

  // Dragging state
  private dragSourceCol: 0 | 1 | null = null;
  private dragGhost: Phaser.GameObjects.Image | null = null;
  private dragRope: Phaser.GameObjects.Graphics | null = null;
  private splitterBounds = new Phaser.Geom.Rectangle(0, 0, 100, 100);
  private colRects: [ColRect, ColRect, ColRect] = [
    { x: 0, y: 0, w: 100, topY: 0, topH: 100, midY: 0, midH: 50, botY: 0, botH: 100 },
    { x: 0, y: 0, w: 100, topY: 0, topH: 100, midY: 0, midH: 50, botY: 0, botH: 100 },
    { x: 0, y: 0, w: 100, topY: 0, topH: 100, midY: 0, midH: 50, botY: 0, botH: 100 },
  ];

  // Display layers
  private bg!: Phaser.GameObjects.Image;
  private boardLayer!: Phaser.GameObjects.Container;
  private hudLayer!: Phaser.GameObjects.Container;
  private fxLayer!: Phaser.GameObjects.Container;
  private windLayer!: Phaser.GameObjects.Container;

  // Live animated references updated in update()
  private surchargeBarFill: Phaser.GameObjects.Graphics | null = null;
  private surchargeBarRect = { x: 0, y: 0, w: 100, h: 12 };
  private surchargeStarsText: Phaser.GameObjects.Text | null = null;
  private splitterSprite: Phaser.GameObjects.Image | null = null;
  private splitterGlow: Phaser.GameObjects.Graphics | null = null;
  private pressureLamps: Array<Phaser.GameObjects.Arc | null> = [null, null, null];
  private onesCrateSprites: Array<{ sp: Phaser.GameObjects.Image; bx: number; by: number }> = [];
  private statusBannerText: Phaser.GameObjects.Text | null = null;
  private statusBannerBg: Phaser.GameObjects.Graphics | null = null;
  private statusBannerRect = { x: 0, y: 0, w: 300, h: 36 };
  private windStreaks: Array<{ line: Phaser.GameObjects.Rectangle; speed: number }> = [];

  private bannerMessage = '';
  private bannerTone: 'info' | 'warn' | 'good' | 'gust' = 'info';
  private elapsed = 0;
  private padCooldown = 0;

  constructor() {
    super('WorkshopScene');
  }

  init(data?: { mode?: DifficultyMode }): void {
    this.mode = data?.mode ?? sharedState.selectedMode ?? 'standard';
    sharedState.selectedMode = this.mode;
    this.orders = generateShiftOrders(this.mode);
    this.orderIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.starsEarned = 0;
    this.borrowsPerformed = 0;
    this.mistakes = 0;
    this.magnetCharges = 2;
    this.chuteCharges = 2;
    this.orderTransitioning = false;
    this.shiftFinishing = false;
    this.gustActive = false;
    this.gustTimeLeft = 0;
    this.gustCooldown = 11;
    this.dragSourceCol = null;
    this.dragGhost = null;
    this.dragRope = null;
    this.surchargeBarFill = null;
    this.surchargeStarsText = null;
    this.splitterSprite = null;
    this.splitterGlow = null;
    this.pressureLamps = [null, null, null];
    this.onesCrateSprites = [];
    this.statusBannerText = null;
    this.statusBannerBg = null;
    this.windStreaks = [];
    this.elapsed = 0;
    this.padCooldown = 0;
  }

  create(): void {
    audio.attach(this);
    sharedState.setScreen('playing');

    this.bg = this.add.image(0, 0, 'depot_floor').setOrigin(0.5);
    this.boardLayer = this.add.container(0, 0);
    this.hudLayer = this.add.container(0, 0);
    this.windLayer = this.add.container(0, 0);
    this.fxLayer = this.add.container(0, 0);

    this.loadOrder(0);

    // Global pointer move & up for forgiving drag-and-drop to Splitter Press
    const onPointerMove = (pointer: Phaser.Input.Pointer) => {
      if (this.dragSourceCol === null || !this.dragGhost) return;
      this.dragGhost.setPosition(pointer.x, pointer.y);
      this.drawDragRope(pointer.x, pointer.y);
      this.updateSplitterHoverHighlight(pointer.x, pointer.y);
    };

    const onPointerUp = (pointer: Phaser.Input.Pointer) => {
      if (this.dragSourceCol === null) return;
      const src = this.dragSourceCol;
      const inSplitter = Phaser.Geom.Rectangle.Contains(
        this.getExpandedSplitterBounds(),
        pointer.x,
        pointer.y
      );
      this.endDrag();
      if (inSplitter) {
        this.performUnpack(src);
      } else {
        audio.play('sfx_crate_thud', 0.35, 0.9);
      }
    };

    this.input.on('pointermove', onPointerMove);
    this.input.on('pointerup', onPointerUp);
    this.input.on('pointerupoutside', onPointerUp);

    // Keyboard controls for snappy desktop play
    const onKeyDown = (e: KeyboardEvent) => {
      if (this.orderTransitioning || this.shiftFinishing) return;
      if (e.key >= '0' && e.key <= '9') {
        const val = parseInt(e.key, 10);
        this.setDigitValue(this.activeCol, val);
      } else if (e.code === 'ArrowUp' || e.code === 'Equal') {
        this.adjustActiveDigit(1);
      } else if (e.code === 'ArrowDown' || e.code === 'Minus') {
        this.adjustActiveDigit(-1);
      } else if (e.code === 'Enter') {
        e.preventDefault();
        this.tryLockActiveColumn();
      } else if (e.code === 'KeyB') {
        this.triggerSmartUnpack();
      } else if (e.code === 'Space') {
        e.preventDefault();
        if (this.gustActive) {
          this.steadyStormGust();
        } else {
          this.tryLockActiveColumn();
        }
      }
    };
    this.input.keyboard?.on('keydown', onKeyDown);

    const onResize = () => {
      if (!this.scene.isActive('WorkshopScene')) return;
      this.rebuildUI();
    };
    this.scale.on('resize', onResize);

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      this.input.off('pointermove', onPointerMove);
      this.input.off('pointerup', onPointerUp);
      this.input.off('pointerupoutside', onPointerUp);
      this.input.keyboard?.off('keydown', onKeyDown);
      this.endDrag();
    });
  }

  private getCurrentOrder(): SubtractionOrder {
    return this.orders[Math.min(this.orderIndex, this.orders.length - 1)];
  }

  private loadOrder(idx: number): void {
    this.orderIndex = idx;
    const order = this.getCurrentOrder();
    const top = splitDigits(order.minuend);
    const bot = splitDigits(order.subtrahend);

    this.origTopDigits = [top[0], top[1], top[2]];
    this.topDigits = [top[0], top[1], top[2]];
    this.bottomDigits = [bot[0], bot[1], bot[2]];
    this.answerDigits = [0, 0, 0];
    this.answerTouched = [false, false, false];
    this.lockedCols = [false, false, false];
    this.activeCol = 2; // Always start at ONES (right-to-left)
    this.orderTimer = ORDER_TIME_LIMIT;
    this.orderTransitioning = false;
    this.gustActive = false;
    this.gustTimeLeft = 0;
    this.gustCooldown = this.mode === 'relaxed' ? 9999 : idx >= 2 ? Phaser.Math.Between(9, 13) : 9999;
    this.clearWindVisuals();

    this.updateGuidanceBanner();
    this.syncSharedState();
    this.rebuildUI();
  }

  private syncSharedState(): void {
    const gs = sharedState.gameState;
    gs.screen = 'playing';
    gs.score = this.score;
    gs.lives = 3;
    gs.orderIndex = this.orderIndex;
    gs.totalOrders = this.orders.length;
    gs.activeCol = this.activeCol;
    gs.topDigits = [this.topDigits[0], this.topDigits[1], this.topDigits[2]];
    gs.bottomDigits = [this.bottomDigits[0], this.bottomDigits[1], this.bottomDigits[2]];
    gs.answerDigits = [
      this.answerTouched[0] || this.lockedCols[0] ? this.answerDigits[0] : null,
      this.answerTouched[1] || this.lockedCols[1] ? this.answerDigits[1] : null,
      this.answerTouched[2] || this.lockedCols[2] ? this.answerDigits[2] : null,
    ];
    gs.lockedCols = [this.lockedCols[0], this.lockedCols[1], this.lockedCols[2]];
    gs.gustActive = this.gustActive;
    gs.streak = this.streak;
    gs.magnetCharges = this.magnetCharges;
    gs.chuteCharges = this.chuteCharges;
    gs.mode = this.mode;
    gs.player = {
      x: Math.round(this.colRects[this.activeCol].x),
      y: Math.round(this.colRects[this.activeCol].botY),
      score: this.score,
      streak: this.streak,
    };
  }

  private columnNeedsBorrow(col: 0 | 1 | 2): boolean {
    return !this.lockedCols[col] && this.topDigits[col] < this.bottomDigits[col];
  }

  private updateGuidanceBanner(customMsg?: string, tone?: 'info' | 'warn' | 'good' | 'gust'): void {
    if (customMsg) {
      this.bannerMessage = customMsg;
      this.bannerTone = tone ?? 'info';
    } else if (this.gustActive) {
      this.bannerMessage = 'STORM GUST! Tap rattling Ones crates to steady (+25)!';
      this.bannerTone = 'gust';
    } else {
      const col = this.activeCol;
      const top = this.topDigits[col];
      const bot = this.bottomDigits[col];
      const colName = COL_NAMES[col];
      if (top < bot) {
        if (col === 2 && this.topDigits[1] === 0) {
          this.bannerMessage = `BORROW ACROSS 0! Tens is 0 — unpack a Hundred-Pallet first!`;
        } else {
          const donor = col === 2 ? 'Ten-Rod' : 'Hundred-Pallet';
          const verb = isCoarsePointer() ? 'Drag or tap Unpack on a' : 'Drag a';
          this.bannerMessage = `${colName}: ${top} < ${bot}! ${verb} ${donor} into the Splitter Press!`;
        }
        this.bannerTone = 'warn';
      } else {
        const order = this.getCurrentOrder();
        const prefix = order.priority ? 'PRIORITY! ' : '';
        this.bannerMessage = `${prefix}${colName}: ${top} − ${bot} = ? Set the scale & tap LOCK!`;
        this.bannerTone = 'info';
      }
    }
    this.refreshBannerVisual();
  }

  private refreshBannerVisual(): void {
    if (!this.statusBannerText || !this.statusBannerText.scene || !this.statusBannerBg || !this.statusBannerBg.scene) {
      return;
    }
    this.statusBannerText.setText(this.bannerMessage);
    const { x, y, w, h } = this.statusBannerRect;
    this.statusBannerBg.clear();
    const fillMap = {
      info: 0x172b3e,
      warn: 0x5c2b12,
      good: 0x164a2d,
      gust: 0x1c4566,
    };
    const strokeMap = {
      info: 0x5c94c8,
      warn: 0xf59e3d,
      good: 0x5ce08d,
      gust: 0x7dd3fc,
    };
    this.statusBannerBg.fillStyle(fillMap[this.bannerTone], 0.96).fillRoundedRect(x, y, w, h, 10);
    this.statusBannerBg.lineStyle(2, strokeMap[this.bannerTone], 1).strokeRoundedRect(x, y, w, h, 10);
  }

  // =========================================================================
  // CORE MATH & WORKSHOP INTERACTIONS
  // =========================================================================

  /**
   * Unpacks 1 unit from sourceCol (0 = Hundreds, 1 = Tens) into +10 in sourceCol + 1.
   */
  public performUnpack(sourceCol: 0 | 1): boolean {
    if (this.orderTransitioning || this.shiftFinishing) return false;

    if (this.lockedCols[sourceCol]) {
      audio.play('sfx_nudge_buzz', 0.5);
      this.updateGuidanceBanner('That column is already locked on the Cargo Scale!', 'warn');
      return false;
    }

    if (this.topDigits[sourceCol] <= 0) {
      audio.play('sfx_nudge_buzz', 0.6);
      if (sourceCol === 1 && this.topDigits[0] > 0) {
        this.updateGuidanceBanner('Tens is empty (0)! Unpack a Hundred-Pallet first!', 'warn');
        this.flashColumn(0, 0xf5c45e);
      } else {
        this.updateGuidanceBanner(`No ${COL_NAMES[sourceCol]} left to unpack!`, 'warn');
      }
      return false;
    }

    const targetCol = (sourceCol + 1) as 1 | 2;
    if (this.lockedCols[targetCol]) {
      audio.play('sfx_nudge_buzz', 0.5);
      this.updateGuidanceBanner(`${COL_NAMES[targetCol]} is already solved!`, 'warn');
      return false;
    }

    // Perform regrouping
    this.topDigits[sourceCol] -= 1;
    this.topDigits[targetCol] += 10;
    this.borrowsPerformed += 1;

    audio.play('sfx_splitter_press', 0.75);
    this.animateSplitterUnpack(sourceCol, targetCol);
    this.syncSharedState();
    this.updateGuidanceBanner();
    this.rebuildUI();
    return true;
  }

  private triggerSmartUnpack(): boolean {
    if (this.activeCol === 2) {
      if (this.topDigits[1] > 0) return this.performUnpack(1);
      if (this.topDigits[0] > 0) return this.performUnpack(0);
    } else if (this.activeCol === 1) {
      if (this.topDigits[0] > 0) return this.performUnpack(0);
    }
    audio.play('sfx_nudge_buzz', 0.5);
    return false;
  }

  public setDigitValue(col: 0 | 1 | 2, value: number): void {
    if (this.orderTransitioning || this.shiftFinishing || this.lockedCols[col]) return;
    if (col !== this.activeCol) return;
    const clamped = ((Math.round(value) % 10) + 10) % 10;
    this.answerDigits[col] = clamped;
    this.answerTouched[col] = true;
    audio.play('sfx_tick', 0.55);
    this.syncSharedState();
    this.rebuildUI();
  }

  public adjustActiveDigit(delta: number): void {
    if (this.orderTransitioning || this.shiftFinishing) return;
    const col = this.activeCol;
    const next = ((this.answerDigits[col] + delta) % 10 + 10) % 10;
    this.setDigitValue(col, next);
  }

  public tryLockActiveColumn(): boolean {
    if (this.orderTransitioning || this.shiftFinishing) return false;
    const col = this.activeCol;
    const top = this.topDigits[col];
    const bot = this.bottomDigits[col];

    // Check if borrowing is needed first
    if (top < bot) {
      audio.play('sfx_nudge_buzz', 0.7);
      this.flashColumn(col, 0xef4444);
      this.cameras.main.shake(140, 0.004);
      if (col === 2 && this.topDigits[1] === 0) {
        this.updateGuidanceBanner('BORROW ACROSS 0! Unpack a Hundred-Pallet first!', 'warn');
        this.flashColumn(0, 0xf5c45e);
      } else {
        const donor = col === 2 ? 'Ten-Rod' : 'Hundred-Pallet';
        this.updateGuidanceBanner(`Not enough ${COL_NAMES[col]} (${top} < ${bot})! Unpack a ${donor}!`, 'warn');
      }
      return false;
    }

    const expected = top - bot;
    const chosen = this.answerDigits[col];

    if (chosen !== expected) {
      this.mistakes += 1;
      this.streak = 0;
      audio.play('sfx_nudge_buzz', 0.65);
      this.flashColumn(col, 0xf97316);
      this.cameras.main.shake(120, 0.003);
      this.updateGuidanceBanner(`Check ${COL_NAMES[col]}: ${top} − ${bot} = ? (not ${chosen})`, 'warn');
      this.syncSharedState();
      return false;
    }

    // Exact match for this column!
    this.lockedCols[col] = true;
    this.answerTouched[col] = true;
    audio.play('sfx_col_lock', 0.75);
    this.spawnFloatingText(
      this.colRects[col].x,
      this.colRects[col].botY - 12,
      `${COL_NAMES[col]} LOCKED!`,
      '#7ef5a5'
    );

    // Advance right-to-left: 2 -> 1 -> 0
    if (col === 2) {
      this.activeCol = 1;
      this.updateGuidanceBanner();
      this.syncSharedState();
      this.rebuildUI();
    } else if (col === 1) {
      // If 2-digit problem (top[0]===0 && bottom[0]===0), auto-complete Hundreds!
      if (this.topDigits[0] === 0 && this.bottomDigits[0] === 0) {
        this.answerDigits[0] = 0;
        this.lockedCols[0] = true;
        this.completeCurrentOrder();
      } else {
        this.activeCol = 0;
        this.updateGuidanceBanner();
        this.syncSharedState();
        this.rebuildUI();
      }
    } else {
      // All 3 columns locked! Validate & dispatch on Cargo Scale
      this.completeCurrentOrder();
    }
    return true;
  }

  public triggerCraneMagnet(): boolean {
    if (this.orderTransitioning || this.shiftFinishing) return false;
    if (this.magnetCharges <= 0) {
      audio.play('sfx_nudge_buzz', 0.45);
      this.updateGuidanceBanner('Crane Magnet recharging! Complete 2 orders for +1 charge.', 'warn');
      return false;
    }
    const col = this.activeCol;
    if (this.topDigits[col] < this.bottomDigits[col]) {
      audio.play('sfx_nudge_buzz', 0.6);
      this.updateGuidanceBanner('Unpack crates at the Splitter Press before using Crane Magnet!', 'warn');
      return false;
    }
    this.magnetCharges -= 1;
    audio.play('sfx_tool', 0.75);
    const expected = this.topDigits[col] - this.bottomDigits[col];
    this.answerDigits[col] = expected;
    this.answerTouched[col] = true;
    this.spawnFloatingText(this.colRects[col].x, this.colRects[col].botY - 30, 'MAGNET SNAP!', '#7dd3fc');
    return this.tryLockActiveColumn();
  }

  public triggerRollerChute(): boolean {
    if (this.orderTransitioning || this.shiftFinishing) return false;
    if (this.chuteCharges <= 0) {
      audio.play('sfx_nudge_buzz', 0.45);
      this.updateGuidanceBanner('Roller Chute recharging! Complete 2 orders for +1 charge.', 'warn');
      return false;
    }
    const col = this.activeCol;
    if (this.topDigits[col] >= this.bottomDigits[col]) {
      audio.play('sfx_nudge_buzz', 0.5);
      this.updateGuidanceBanner(`${COL_NAMES[col]} has enough crates — no borrowing needed!`, 'info');
      return false;
    }
    // Determine which pack needs to be unpacked next (supports across-zero automatically!)
    let sourceCol: 0 | 1 | null = null;
    if (col === 2) {
      sourceCol = this.topDigits[1] > 0 ? 1 : this.topDigits[0] > 0 ? 0 : null;
    } else if (col === 1) {
      sourceCol = this.topDigits[0] > 0 ? 0 : null;
    }
    if (sourceCol === null) return false;

    this.chuteCharges -= 1;
    audio.play('sfx_tool', 0.7);
    return this.performUnpack(sourceCol);
  }

  public steadyStormGust(): boolean {
    if (!this.gustActive) return false;
    this.gustActive = false;
    this.gustTimeLeft = 0;
    this.gustCooldown = Phaser.Math.Between(14, 20);
    this.clearWindVisuals();
    this.score += 25;
    audio.play('sfx_col_lock', 0.65, 1.15);
    this.spawnFloatingText(this.colRects[2].x, this.colRects[2].topY + 20, 'STEADIED! +25', '#7dd3fc');
    this.updateGuidanceBanner();
    this.syncSharedState();
    this.rebuildUI();
    return true;
  }

  private completeCurrentOrder(): void {
    this.orderTransitioning = true;
    this.gustActive = false;
    this.clearWindVisuals();

    const order = this.getCurrentOrder();
    const ratio = Math.max(0, this.orderTimer / ORDER_TIME_LIMIT);
    const stars = ratio >= 0.58 ? 3 : ratio >= 0.28 ? 2 : 1;
    const speedBonus = stars === 3 ? 100 : stars === 2 ? 60 : 30;
    const priorityBonus = order.priority ? 150 : 0;

    this.streak += 1;
    if (this.streak > this.bestStreak) this.bestStreak = this.streak;
    const streakBonus = Math.min(this.streak * 20, 120);
    const gained = 150 + speedBonus + priorityBonus + streakBonus;

    this.score += gained;
    this.starsEarned += stars;

    // Recharge workshop tools every 2 completed orders
    if ((this.orderIndex + 1) % 2 === 0) {
      this.magnetCharges = Math.min(3, this.magnetCharges + 1);
      this.chuteCharges = Math.min(3, this.chuteCharges + 1);
    }

    audio.play('sfx_scale_chime', 0.8);
    this.updateGuidanceBanner(
      `DISPATCHED! ${order.minuend} − ${order.subtrahend} = ${order.difference}  (+${gained} pts, ${'★'.repeat(stars)})`,
      'good'
    );
    this.syncSharedState();
    this.rebuildUI();

    // Celebratory particle burst from Cargo Scale
    this.spawnCelebrationBurst(this.scale.width * 0.38, this.colRects[1].botY);

    this.time.delayedCall(1250, () => {
      if (!this.scene.isActive('WorkshopScene')) return;
      if (this.orderIndex + 1 >= this.orders.length) {
        void this.finishShift();
      } else {
        this.loadOrder(this.orderIndex + 1);
      }
    });
  }

  private async finishShift(): Promise<void> {
    if (this.shiftFinishing) return;
    this.shiftFinishing = true;
    const isNewHigh = await sharedState.recordShiftResult(
      this.score,
      this.orders.length,
      this.bestStreak
    );
    const stats: ShiftStats = {
      score: this.score,
      ordersCompleted: this.orders.length,
      totalOrders: this.orders.length,
      starsEarned: this.starsEarned,
      maxStars: this.orders.length * 3,
      bestStreak: this.bestStreak,
      borrowsPerformed: this.borrowsPerformed,
      mistakes: this.mistakes,
      mode: this.mode,
      isNewHighScore: isNewHigh,
    };
    if (this.scene.isActive('WorkshopScene')) {
      this.scene.start('SummaryScene', stats);
    }
  }

  // =========================================================================
  // DRAG-AND-DROP HELPERS
  // =========================================================================

  private startDrag(sourceCol: 0 | 1, pointer: Phaser.Input.Pointer): void {
    if (this.orderTransitioning || this.shiftFinishing) return;
    if (this.lockedCols[sourceCol] || this.topDigits[sourceCol] <= 0) {
      if (sourceCol === 1 && this.topDigits[0] > 0) {
        audio.play('sfx_nudge_buzz', 0.6);
        this.updateGuidanceBanner('Tens is 0! Drag a Hundred-Pallet to the Splitter Press first!', 'warn');
        this.flashColumn(0, 0xf5c45e);
      }
      return;
    }

    audio.unlockAndStartBgm();
    audio.play('sfx_crate_thud', 0.5, 1.1);
    this.dragSourceCol = sourceCol;

    const key = BLOCK_KEYS[sourceCol];
    const scale = sourceCol === 0 ? 0.32 : 0.3;
    this.dragGhost = this.add
      .image(pointer.x, pointer.y, key)
      .setScale(scale)
      .setAlpha(0.92)
      .setDepth(50);
    this.fxLayer.add(this.dragGhost);

    this.dragRope = this.add.graphics().setDepth(49);
    this.fxLayer.add(this.dragRope);
    this.drawDragRope(pointer.x, pointer.y);
    this.updateSplitterHoverHighlight(pointer.x, pointer.y);
  }

  private drawDragRope(px: number, py: number): void {
    if (!this.dragRope || this.dragSourceCol === null) return;
    const src = this.colRects[this.dragSourceCol];
    this.dragRope.clear();
    this.dragRope.lineStyle(4, 0xf5c45e, 0.85);
    this.dragRope.beginPath();
    this.dragRope.moveTo(src.x, src.topY + src.topH * 0.5);
    this.dragRope.lineTo(px, py);
    this.dragRope.strokePath();
  }

  private getExpandedSplitterBounds(): Phaser.Geom.Rectangle {
    return new Phaser.Geom.Rectangle(
      this.splitterBounds.x - 26,
      this.splitterBounds.y - 26,
      this.splitterBounds.width + 52,
      this.splitterBounds.height + 52
    );
  }

  private updateSplitterHoverHighlight(px: number, py: number): void {
    if (!this.splitterGlow) return;
    const hovered = Phaser.Geom.Rectangle.Contains(this.getExpandedSplitterBounds(), px, py);
    this.splitterGlow.clear();
    if (this.dragSourceCol !== null) {
      this.splitterGlow.lineStyle(4, hovered ? 0x5ce08d : 0xf5c45e, hovered ? 1 : 0.75);
      this.splitterGlow.strokeRoundedRect(
        this.splitterBounds.x - 6,
        this.splitterBounds.y - 6,
        this.splitterBounds.width + 12,
        this.splitterBounds.height + 12,
        14
      );
    }
  }

  private endDrag(): void {
    this.dragSourceCol = null;
    if (this.dragGhost) {
      this.dragGhost.destroy();
      this.dragGhost = null;
    }
    if (this.dragRope) {
      this.dragRope.destroy();
      this.dragRope = null;
    }
    if (this.splitterGlow) {
      this.splitterGlow.clear();
    }
  }

  // =========================================================================
  // VISUAL FEEDBACK & ANIMATIONS
  // =========================================================================

  private animateSplitterUnpack(sourceCol: 0 | 1, targetCol: 1 | 2): void {
    const sx = this.splitterBounds.centerX;
    const sy = this.splitterBounds.centerY;
    const tx = this.colRects[targetCol].x;
    const ty = this.colRects[targetCol].topY + this.colRects[targetCol].topH * 0.5;

    if (this.splitterSprite) {
      this.tweens.add({
        targets: this.splitterSprite,
        scaleX: this.splitterSprite.scaleX * 0.88,
        scaleY: this.splitterSprite.scaleY * 1.12,
        duration: 95,
        yoyo: true,
        ease: 'Back.easeOut',
      });
    }

    const blockKey = BLOCK_KEYS[targetCol];
    const blockScale = targetCol === 1 ? 0.14 : 0.12;
    for (let i = 0; i < 10; i++) {
      const sp = this.add.image(sx, sy, blockKey).setScale(blockScale).setAlpha(0.95);
      this.fxLayer.add(sp);
      this.tweens.add({
        targets: sp,
        x: tx + Phaser.Math.Between(-24, 24),
        y: ty + Phaser.Math.Between(-18, 18),
        angle: Phaser.Math.Between(-18, 18),
        duration: 340 + i * 28,
        ease: 'Cubic.easeOut',
        onComplete: () => sp.destroy(),
      });
    }

    this.spawnFloatingText(
      this.colRects[sourceCol].x,
      this.colRects[sourceCol].topY + 14,
      '−1',
      '#fca5a5'
    );
    this.spawnFloatingText(tx, this.colRects[targetCol].topY + 14, '+10', '#7ef5a5');
  }

  private flashColumn(col: 0 | 1 | 2, color: number): void {
    const r = this.colRects[col];
    const overlay = this.add.rectangle(
      r.x,
      r.topY + (r.botY + r.botH - r.topY) / 2,
      r.w,
      r.botY + r.botH - r.topY,
      color,
      0.28
    );
    this.fxLayer.add(overlay);
    this.tweens.add({
      targets: overlay,
      alpha: 0,
      duration: 380,
      onComplete: () => overlay.destroy(),
    });
  }

  private spawnFloatingText(x: number, y: number, msg: string, color: string): void {
    const txt = this.add
      .text(x, y, msg, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '20px',
        color,
        stroke: '#0d1a26',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    this.fxLayer.add(txt);
    this.tweens.add({
      targets: txt,
      y: y - 34,
      alpha: 0,
      duration: 820,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  private spawnCelebrationBurst(cx: number, cy: number): void {
    const colors = [0xffd269, 0x7ef5a5, 0x7dd3fc, 0xf59e3d];
    for (let i = 0; i < 18; i++) {
      const ang = (Math.PI * 2 * i) / 18 + Phaser.Math.FloatBetween(-0.15, 0.15);
      const dist = Phaser.Math.Between(45, 130);
      const dot = this.add.circle(cx, cy, Phaser.Math.Between(4, 7), colors[i % colors.length], 1);
      this.fxLayer.add(dot);
      this.tweens.add({
        targets: dot,
        x: cx + Math.cos(ang) * dist,
        y: cy + Math.sin(ang) * dist - 20,
        alpha: 0,
        scale: 0.3,
        duration: 680,
        ease: 'Cubic.easeOut',
        onComplete: () => dot.destroy(),
      });
    }
  }

  private triggerStormGust(): void {
    if (this.gustActive || this.orderTransitioning || this.mode === 'relaxed') return;
    this.gustActive = true;
    this.gustTimeLeft = 4.5;
    this.gustPhase = 0;
    audio.play('sfx_storm_gust', 0.65);
    this.updateGuidanceBanner();
    this.syncSharedState();

    this.clearWindVisuals();
    const w = this.scale.width;
    const h = this.scale.height;
    for (let i = 0; i < 12; i++) {
      const line = this.add.rectangle(
        Phaser.Math.Between(-200, w),
        Phaser.Math.Between(60, h - 40),
        Phaser.Math.Between(80, 180),
        3,
        0xd8f3ff,
        Phaser.Math.FloatBetween(0.25, 0.55)
      );
      this.windLayer.add(line);
      this.windStreaks.push({ line, speed: Phaser.Math.Between(520, 860) });
    }
  }

  private clearWindVisuals(): void {
    this.windLayer.removeAll(true);
    this.windStreaks = [];
  }

  // =========================================================================
  // RESPONSIVE LAYOUT & RENDERING
  // =========================================================================

  private rebuildUI(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 480 || w < 860;
    const tiny = h < 420;

    // Fit background cleanly
    const bgScale = Math.max(w / this.bg.width, h / this.bg.height);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);

    this.boardLayer.removeAll(true);
    this.hudLayer.removeAll(true);
    this.onesCrateSprites = [];
    this.pressureLamps = [null, null, null];

    const order = this.getCurrentOrder();
    const padX = compact ? 10 : 18;
    const topHudH = tiny ? 46 : compact ? 52 : 60;
    const bannerH = tiny ? 30 : compact ? 34 : 38;

    // ---- 1. TOP HUD BAR ----
    const hudBg = this.add.graphics();
    hudBg.fillStyle(0x132436, 0.94).fillRect(0, 0, w, topHudH);
    hudBg.lineStyle(2, 0x4c7fae, 1).lineBetween(0, topHudH, w, topHudH);
    this.hudLayer.add(hudBg);

    // Order Counter + Priority Badge (left)
    const orderTag = this.add
      .text(padX, topHudH * 0.34, `ORDER ${this.orderIndex + 1}/${this.orders.length}`, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: tiny ? '14px' : compact ? '16px' : '18px',
        color: '#ffffff',
      })
      .setOrigin(0, 0.5);

    const subLbl = order.priority
      ? `★ PRIORITY: ${order.label.toUpperCase()} (+150)`
      : `${order.label.toUpperCase()}`;
    const orderSub = this.add
      .text(padX, topHudH * 0.74, subLbl, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: tiny ? '10px' : '12px',
        color: order.priority ? '#ffd269' : '#8db7de',
      })
      .setOrigin(0, 0.5);
    this.hudLayer.add([orderTag, orderSub]);

    // Rolling Cargo Cart / Weight Surcharge Meter (center-left)
    const barW = Math.min(compact ? 170 : 250, Math.max(110, w * 0.24));
    const barX = Math.max(padX + (compact ? 148 : 195), w * 0.32 - barW / 2);
    const barY = topHudH * 0.54;
    this.surchargeBarRect = { x: barX, y: barY, w: barW, h: tiny ? 10 : 12 };

    const barLabel = this.add
      .text(barX, topHudH * 0.26, 'CARGO SPEED BONUS', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: tiny ? '9px' : '11px',
        color: '#a3c8ea',
      })
      .setOrigin(0, 0.5);

    this.surchargeStarsText = this.add
      .text(barX + barW, topHudH * 0.26, '★★★', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: tiny ? '11px' : '13px',
        color: '#ffd269',
      })
      .setOrigin(1, 0.5);

    const barFrame = this.add.graphics();
    barFrame
      .fillStyle(0x0b1622, 1)
      .fillRoundedRect(barX, barY, barW, this.surchargeBarRect.h, 5);
    barFrame
      .lineStyle(1.5, 0x4b749c, 1)
      .strokeRoundedRect(barX, barY, barW, this.surchargeBarRect.h, 5);
    this.surchargeBarFill = this.add.graphics();
    this.hudLayer.add([barLabel, this.surchargeStarsText, barFrame, this.surchargeBarFill]);
    this.updateSurchargeBarVisual();

    // Right HUD: Score, Streak, Mute, Menu
    const btnSize = tiny ? 36 : 42;
    const menuBtnX = w - padX - btnSize / 2;
    const muteBtnX = menuBtnX - btnSize - 8;

    const scoreRightX = muteBtnX - btnSize / 2 - 14;
    const scoreTxt = this.add
      .text(scoreRightX, topHudH * 0.34, `SCORE ${this.score}`, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: tiny ? '14px' : compact ? '16px' : '18px',
        color: '#ffd269',
      })
      .setOrigin(1, 0.5);

    const streakTxt = this.add
      .text(scoreRightX, topHudH * 0.74, `STREAK ×${this.streak}`, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: tiny ? '10px' : '12px',
        color: this.streak >= 2 ? '#7ef5a5' : '#9fc2e4',
      })
      .setOrigin(1, 0.5);
    this.hudLayer.add([scoreTxt, streakTxt]);

    this.addHudIconButton(
      muteBtnX,
      topHudH / 2,
      btnSize,
      audio.isMuted() ? 'OFF' : 'SFX',
      () => {
        audio.unlockAndStartBgm();
        const nowMuted = audio.toggleMute();
        void sharedState.setMuted(nowMuted);
        this.rebuildUI();
      },
      audio.isMuted() ? '#f87171' : '#7ef5a5',
      '11px'
    );

    this.addHudIconButton(menuBtnX, topHudH / 2, btnSize, '☰', () => {
      audio.play('sfx_tick', 0.5);
      this.scene.start('TitleScene');
    });

    // ---- 2. QUARTERMASTER STATUS BANNER ----
    const bannerY = topHudH + (tiny ? 5 : 8);
    const bannerW = w - padX * 2;
    this.statusBannerRect = { x: padX, y: bannerY, w: bannerW, h: bannerH };
    this.statusBannerBg = this.add.graphics();
    this.hudLayer.add(this.statusBannerBg);

    const qmMini = this.add
      .image(padX + (tiny ? 18 : 22), bannerY + bannerH / 2, 'quartermaster')
      .setScale(tiny ? 0.11 : 0.14);
    this.statusBannerText = this.add
      .text(padX + (tiny ? 38 : 46), bannerY + bannerH / 2, this.bannerMessage, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: tiny ? '12px' : compact ? '14px' : '15px',
        color: '#ffffff',
        wordWrap: { width: bannerW - 56 },
      })
      .setOrigin(0, 0.5);
    this.hudLayer.add([qmMini, this.statusBannerText]);
    this.refreshBannerVisual();

    // ---- 3. MAIN WORKSPACE GEOMETRY ----
    const workTop = bannerY + bannerH + (tiny ? 6 : 10);
    const workBot = h - (tiny ? 8 : 14);
    const workH = Math.max(200, workBot - workTop);

    // Split workspace: Left ~68% = 3 Place-Value Columns, Right ~30% = Splitter Press + Tools
    const gapMain = compact ? 10 : 16;
    const rightW = Math.min(compact ? 220 : 285, Math.max(175, Math.floor((w - padX * 2) * 0.28)));
    const minusGutter = tiny ? 22 : 30;
    const leftAreaX = padX + minusGutter;
    const leftAreaW = w - padX * 2 - rightW - gapMain - minusGutter;
    const colGap = compact ? 8 : 12;
    const colW = Math.floor((leftAreaW - colGap * 2) / 3);

    const headerH = tiny ? 24 : 30;
    const innerH = workH - headerH;
    const topRowH = Math.floor(innerH * 0.45);
    const midRowH = Math.floor(innerH * 0.18);
    const botRowH = innerH - topRowH - midRowH - 8;

    const topRowY = workTop + headerH;
    const midRowY = topRowY + topRowH + 4;
    const botRowY = midRowY + midRowH + 4;

    // Minus sign on the left of the Dispatch Order row
    const minusTxt = this.add
      .text(padX + minusGutter * 0.45, midRowY + midRowH / 2, '−', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: tiny ? '28px' : '38px',
        color: '#ffd269',
        stroke: '#0c1824',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    this.boardLayer.add(minusTxt);

    // Horizontal subtraction bar line between Row 2 and Row 3
    const subBar = this.add.graphics();
    subBar.lineStyle(4, 0xe8a838, 0.95);
    subBar.lineBetween(leftAreaX - 6, midRowY + midRowH + 2, leftAreaX + colW * 3 + colGap * 2 + 6, midRowY + midRowH + 2);
    this.boardLayer.add(subBar);

    // Draw the 3 Place-Value Columns
    for (let c = 0; c < 3; c++) {
      const col = c as 0 | 1 | 2;
      const cx = leftAreaX + col * (colW + colGap) + colW / 2;
      const rect: ColRect = {
        x: cx,
        y: workTop,
        w: colW,
        topY: topRowY,
        topH: topRowH,
        midY: midRowY,
        midH: midRowH,
        botY: botRowY,
        botH: botRowH,
      };
      this.colRects[col] = rect;
      this.drawColumn(col, rect, tiny, compact);
    }

    // ---- 4. RIGHT STATION PANEL: SPLITTER PRESS + TOOLS ----
    const rightX = leftAreaX + leftAreaW + gapMain;
    this.drawRightStation(rightX, workTop, rightW, workH, tiny, compact);
  }

  private drawColumn(col: 0 | 1 | 2, r: ColRect, tiny: boolean, compact: boolean): void {
    const isActive = this.activeCol === col && !this.orderTransitioning;
    const isLocked = this.lockedCols[col];
    const needsBorrow = this.columnNeedsBorrow(col);
    const isAcrossZeroDonor = col === 0 && this.activeCol === 2 && this.topDigits[2] < this.bottomDigits[2] && this.topDigits[1] === 0;
    const leftX = r.x - r.w / 2;

    // Column Header Plate + Pressure Gauge Lamp
    const hdrH = r.topY - r.y - 2;
    const hdrG = this.add.graphics();
    hdrG
      .fillStyle(isLocked ? 0x1b4b32 : isActive ? 0x265887 : 0x17293a, 0.96)
      .fillRoundedRect(leftX, r.y, r.w, hdrH, { tl: 10, tr: 10, bl: 2, br: 2 });
    hdrG
      .lineStyle(2, isLocked ? 0x5ce08d : isActive ? 0xf5c45e : 0x456b8e, 1)
      .strokeRoundedRect(leftX, r.y, r.w, hdrH, { tl: 10, tr: 10, bl: 2, br: 2 });
    this.boardLayer.add(hdrG);

    const hdrLabel = this.add
      .text(leftX + 10, r.y + hdrH / 2, `${COL_NAMES[col]} (${COL_UNITS[col]})`, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: tiny ? '11px' : compact ? '12px' : '14px',
        color: isLocked ? '#9ef5be' : isActive ? '#ffe6a3' : '#bcd6ef',
      })
      .setOrigin(0, 0.5);
    this.boardLayer.add(hdrLabel);

    // Pressure Gauge Lamp on right side of column header
    const lampColor = isLocked
      ? 0x4ade80
      : needsBorrow
        ? 0xef4444
        : isAcrossZeroDonor
          ? 0xf59e0b
          : 0x3b82f6;
    const lamp = this.add.circle(leftX + r.w - 14, r.y + hdrH / 2, tiny ? 5 : 6.5, lampColor, 1);
    lamp.setStrokeStyle(1.5, 0xffffff, 0.85);
    this.boardLayer.add(lamp);
    this.pressureLamps[col] = lamp;

    // ---- ROW 1: SUPPLY INVENTORY BAY ----
    const topG = this.add.graphics();
    const topBorder = needsBorrow
      ? 0xef4444
      : isAcrossZeroDonor
        ? 0xf5c45e
        : isActive
          ? 0x7ec0f5
          : 0x3d6082;
    topG.fillStyle(0x1c2f42, 0.88).fillRoundedRect(leftX, r.topY, r.w, r.topH, 8);
    topG.lineStyle(isActive || needsBorrow || isAcrossZeroDonor ? 3 : 2, topBorder, 1).strokeRoundedRect(leftX, r.topY, r.w, r.topH, 8);
    this.boardLayer.add(topG);

    // High-contrast top digit counter (top-right of bay) + crossed-out original if regrouped
    const digitBadgeW = tiny ? 46 : 58;
    const digitBadgeH = tiny ? 32 : 40;
    const badgeX = leftX + r.w - digitBadgeW - 6;
    const badgeY = r.topY + 6;

    const badgeG = this.add.graphics();
    badgeG.fillStyle(0x0d1926, 0.96).fillRoundedRect(badgeX, badgeY, digitBadgeW, digitBadgeH, 7);
    badgeG
      .lineStyle(2, needsBorrow ? 0xef4444 : 0xe8a838, 1)
      .strokeRoundedRect(badgeX, badgeY, digitBadgeW, digitBadgeH, 7);
    this.boardLayer.add(badgeG);

    const topDigitTxt = this.add
      .text(badgeX + digitBadgeW / 2, badgeY + digitBadgeH / 2, `${this.topDigits[col]}`, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: tiny ? '20px' : '26px',
        color: needsBorrow ? '#ff8585' : '#ffffff',
      })
      .setOrigin(0.5);
    this.boardLayer.add(topDigitTxt);

    // Show crossed-out original digit directly below the digit badge so it never overlaps crates
    if (this.topDigits[col] !== this.origTopDigits[col]) {
      const origX = badgeX + digitBadgeW / 2;
      const origY = badgeY + digitBadgeH + (tiny ? 12 : 15);
      const origTxt = this.add
        .text(origX, origY, `${this.origTopDigits[col]}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: tiny ? '14px' : '16px',
          color: '#94a3b8',
        })
        .setOrigin(0.5);
      const slash = this.add.graphics();
      slash.lineStyle(2.5, 0xef4444, 0.95).lineBetween(origX - 10, origY + 8, origX + 10, origY - 8);
      this.boardLayer.add([origTxt, slash]);
    }

    // Visual crate/block grid inside the Supply Bay
    const count = this.topDigits[col];
    const hasUnpackBtn = (col === 0 || col === 1) && !isLocked && count > 0;
    const unpackBtnH = hasUnpackBtn ? (tiny ? 26 : 30) : 0;
    const blockAreaX = leftX + 8;
    const blockAreaY = r.topY + (tiny ? 8 : 10);
    const blockAreaW = r.w - digitBadgeW - 22;
    const blockAreaH = r.topH - unpackBtnH - (tiny ? 14 : 18);

    this.drawBlockVisuals(col, count, blockAreaX, blockAreaY, blockAreaW, blockAreaH, tiny);

    // Interactive drag zone for Hundreds (0) and Tens (1)
    if (col === 0 || col === 1) {
      const dragZone = this.add
        .zone(leftX + r.w / 2, r.topY + (r.topH - unpackBtnH) / 2, r.w - 8, r.topH - unpackBtnH)
        .setInteractive({ useHandCursor: count > 0 && !isLocked });
      dragZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        this.startDrag(col, pointer);
      });
      this.boardLayer.add(dragZone);

      // Forgiving one-tap UNPACK button right at the bottom of the bay
      if (hasUnpackBtn) {
        const shouldHighlight =
          (col === 1 && this.activeCol === 2 && this.topDigits[2] < this.bottomDigits[2]) ||
          (col === 0 && (isAcrossZeroDonor || (this.activeCol === 1 && this.topDigits[1] < this.bottomDigits[1])));
        const btnW = Math.min(r.w - 16, 152);
        const btnX = r.x;
        const btnY = r.topY + r.topH - unpackBtnH / 2 - 4;

        const uBtn = this.add.container(btnX, btnY);
        const uG = this.add.graphics();
        uG
          .fillStyle(shouldHighlight ? 0xd97706 : 0x264769, 1)
          .fillRoundedRect(-btnW / 2, -unpackBtnH / 2, btnW, unpackBtnH, 6);
        uG
          .lineStyle(2, shouldHighlight ? 0xfef08a : 0x6ba4d9, 1)
          .strokeRoundedRect(-btnW / 2, -unpackBtnH / 2, btnW, unpackBtnH, 6);
        const uLbl = this.add
          .text(0, 0, 'UNPACK → +10', {
            fontFamily: 'ChakraPetch, sans-serif',
            fontSize: tiny ? '11px' : '12px',
            color: shouldHighlight ? '#1b1105' : '#e2f0ff',
          })
          .setOrigin(0.5);
        const uHit = this.add.zone(0, 0, btnW, Math.max(36, unpackBtnH)).setInteractive({ useHandCursor: true });
        uHit.on('pointerdown', () => {
          audio.unlockAndStartBgm();
          this.performUnpack(col);
        });
        uBtn.add([uG, uLbl, uHit]);
        this.boardLayer.add(uBtn);
      }
    } else if (col === 2) {
      // Clicking/tapping Ones bay steadies a Storm Gust!
      const steadyZone = this.add
        .zone(r.x, r.topY + r.topH / 2, r.w, r.topH)
        .setInteractive({ useHandCursor: this.gustActive });
      steadyZone.on('pointerdown', () => {
        audio.unlockAndStartBgm();
        if (this.gustActive) {
          this.steadyStormGust();
        }
      });
      this.boardLayer.add(steadyZone);
    }

    // ---- ROW 2: DISPATCH ORDER (Subtrahend) ----
    const midG = this.add.graphics();
    midG.fillStyle(0x142230, 0.94).fillRoundedRect(leftX, r.midY, r.w, r.midH, 8);
    midG.lineStyle(2, 0x456a8d, 1).strokeRoundedRect(leftX, r.midY, r.w, r.midH, 8);
    this.boardLayer.add(midG);

    const dispatchTag = this.add
      .text(leftX + 10, r.midY + r.midH / 2, 'DISPATCH', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: tiny ? '10px' : '11px',
        color: '#7da5c9',
      })
      .setOrigin(0, 0.5);

    const botDigitTxt = this.add
      .text(leftX + r.w - (tiny ? 28 : 35), r.midY + r.midH / 2, `${this.bottomDigits[col]}`, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: tiny ? '22px' : '28px',
        color: '#ffd269',
      })
      .setOrigin(0.5);
    this.boardLayer.add([dispatchTag, botDigitTxt]);

    // ---- ROW 3: CARGO SCALE (Difference Slot) ----
    const botG = this.add.graphics();
    botG
      .fillStyle(isLocked ? 0x173a29 : isActive ? 0x1e3c59 : 0x152534, 0.94)
      .fillRoundedRect(leftX, r.botY, r.w, r.botH, 8);
    botG
      .lineStyle(isActive ? 3 : 2, isLocked ? 0x5ce08d : isActive ? 0xf5c45e : 0x3b5c7a, 1)
      .strokeRoundedRect(leftX, r.botY, r.w, r.botH, 8);
    this.boardLayer.add(botG);

    // Subtle cargo_scale sprite plate behind the scale slot
    const scalePlate = this.add
      .image(r.x, r.botY + r.botH * 0.5, 'cargo_scale')
      .setAlpha(isLocked ? 0.32 : 0.24);
    const spScale = Math.min((r.w - 16) / scalePlate.width, (r.botH - 10) / scalePlate.height) * 1.45;
    scalePlate.setScale(spScale);
    this.boardLayer.add(scalePlate);

    if (isLocked) {
      const valTxt = this.add
        .text(r.x, r.botY + r.botH * 0.42, `${this.answerDigits[col]}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: tiny ? '28px' : '38px',
          color: '#7ef5a5',
          stroke: '#0a1f14',
          strokeThickness: 5,
        })
        .setOrigin(0.5);
      const okLbl = this.add
        .text(r.x, r.botY + r.botH * 0.8, '✓ WEIGHED', {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: tiny ? '11px' : '13px',
          color: '#9ef5be',
        })
        .setOrigin(0.5);
      this.boardLayer.add([valTxt, okLbl]);
    } else if (isActive) {
      // Active interactive Cargo Scale controls: [ - ]  [ DIGIT ]  [ + ]  and [ LOCK / WEIGH ]
      const stepperY = r.botY + r.botH * 0.34;
      const stepBtnSize = tiny ? 36 : 44;
      const stepOffset = Math.min(r.w * 0.33, 56);

      this.addScaleStepButton(r.x - stepOffset, stepperY, stepBtnSize, '−', () => this.adjustActiveDigit(-1));
      this.addScaleStepButton(r.x + stepOffset, stepperY, stepBtnSize, '+', () => this.adjustActiveDigit(1));

      // Center digit display (tapping increments too!)
      const digitBoxW = tiny ? 42 : 52;
      const digitBoxH = tiny ? 38 : 46;
      const dBg = this.add.graphics();
      dBg.fillStyle(0x0b1622, 0.98).fillRoundedRect(r.x - digitBoxW / 2, stepperY - digitBoxH / 2, digitBoxW, digitBoxH, 8);
      dBg.lineStyle(2.5, 0xf5c45e, 1).strokeRoundedRect(r.x - digitBoxW / 2, stepperY - digitBoxH / 2, digitBoxW, digitBoxH, 8);
      const dTxt = this.add
        .text(r.x, stepperY, `${this.answerDigits[col]}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: tiny ? '24px' : '30px',
          color: '#ffffff',
        })
        .setOrigin(0.5);
      const dHit = this.add.zone(r.x, stepperY, digitBoxW, digitBoxH).setInteractive({ useHandCursor: true });
      dHit.on('pointerdown', () => {
        audio.unlockAndStartBgm();
        this.adjustActiveDigit(1);
      });
      this.boardLayer.add([dBg, dTxt, dHit]);

      // LOCK / WEIGH button
      const lockW = Math.min(r.w - 18, 150);
      const lockH = tiny ? 30 : 38;
      const lockY = r.botY + r.botH - lockH / 2 - (tiny ? 5 : 8);
      const isLastCol = col === 0 || (col === 1 && this.topDigits[0] === 0 && this.bottomDigits[0] === 0);
      const lockLabel = isLastCol ? 'WEIGH & SEND!' : 'LOCK COLUMN';

      const lBtn = this.add.container(r.x, lockY);
      const lG = this.add.graphics();
      lG
        .fillStyle(needsBorrow ? 0x5c3422 : 0x22a858, 1)
        .fillRoundedRect(-lockW / 2, -lockH / 2, lockW, lockH, 8);
      lG
        .lineStyle(2, needsBorrow ? 0xf59e3d : 0x9ef5be, 1)
        .strokeRoundedRect(-lockW / 2, -lockH / 2, lockW, lockH, 8);
      const lTxt = this.add
        .text(0, 0, lockLabel, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: tiny ? '12px' : '14px',
          color: '#ffffff',
        })
        .setOrigin(0.5);
      const lHit = this.add.zone(0, 0, lockW, Math.max(40, lockH)).setInteractive({ useHandCursor: true });
      lHit.on('pointerdown', () => {
        audio.unlockAndStartBgm();
        this.tryLockActiveColumn();
      });
      lBtn.add([lG, lTxt, lHit]);
      this.boardLayer.add(lBtn);
    } else {
      // Waiting column (to the left of active column — subtraction progresses right to left!)
      const waitTxt = this.add
        .text(r.x, r.botY + r.botH / 2, '← NEXT', {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: tiny ? '12px' : '14px',
          color: '#6387ab',
        })
        .setOrigin(0.5);
      this.boardLayer.add(waitTxt);
    }
  }

  private drawBlockVisuals(
    col: 0 | 1 | 2,
    count: number,
    areaX: number,
    areaY: number,
    areaW: number,
    areaH: number,
    tiny: boolean
  ): void {
    if (count <= 0) {
      const emptyTxt = this.add
        .text(areaX + areaW / 2, areaY + areaH / 2, 'EMPTY (0)', {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: tiny ? '11px' : '13px',
          color: '#6b8cad',
        })
        .setOrigin(0.5);
      this.boardLayer.add(emptyTxt);
      return;
    }

    const key = BLOCK_KEYS[col];
    const maxCols = col === 0 ? 3 : col === 1 ? 5 : 5;
    const rows = Math.ceil(count / maxCols);
    const cols = Math.min(count, maxCols);

    const cellW = areaW / Math.max(1, cols);
    const cellH = areaH / Math.max(1, rows);
    const srcW = col === 1 ? 128 : 256;
    const srcH = 256;
    const targetScale = Math.min((cellW * 0.86) / srcW, (cellH * 0.86) / srcH, col === 0 ? 0.24 : col === 1 ? 0.25 : 0.16);

    for (let i = 0; i < count; i++) {
      const gc = i % maxCols;
      const gr = Math.floor(i / maxCols);
      const bx = areaX + (gc + 0.5) * (areaW / Math.min(maxCols, count - gr * maxCols > 0 ? Math.min(maxCols, count) : maxCols));
      const by = areaY + (gr + 0.5) * cellH;
      const sp = this.add.image(bx, by, key).setScale(targetScale);
      this.boardLayer.add(sp);
      if (col === 2) {
        this.onesCrateSprites.push({ sp, bx, by });
      }
    }
  }

  private drawRightStation(
    x: number,
    y: number,
    w: number,
    h: number,
    tiny: boolean,
    compact: boolean
  ): void {
    // Outer station panel
    const panelG = this.add.graphics();
    panelG.fillStyle(0x162738, 0.92).fillRoundedRect(x, y, w, h, 12);
    panelG.lineStyle(2.5, 0x4f83b3, 1).strokeRoundedRect(x, y, w, h, 12);
    this.boardLayer.add(panelG);

    const cx = x + w / 2;
    const pressH = Math.floor(h * 0.52);

    // Splitter Press title
    const pressTitle = this.add
      .text(cx, y + (tiny ? 14 : 18), 'SPLITTER PRESS', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: tiny ? '13px' : '16px',
        color: '#ffe08a',
      })
      .setOrigin(0.5);
    this.boardLayer.add(pressTitle);

    // Drop target area for Splitter Press
    const spBoxX = x + 10;
    const spBoxY = y + (tiny ? 26 : 32);
    const spBoxW = w - 20;
    const spBoxH = pressH - (tiny ? 36 : 44);
    this.splitterBounds = new Phaser.Geom.Rectangle(spBoxX, spBoxY, spBoxW, spBoxH);

    const spBg = this.add.graphics();
    spBg.fillStyle(0x0f1c29, 0.9).fillRoundedRect(spBoxX, spBoxY, spBoxW, spBoxH, 10);
    spBg.lineStyle(2, 0xe8a838, 0.85).strokeRoundedRect(spBoxX, spBoxY, spBoxW, spBoxH, 10);
    this.boardLayer.add(spBg);

    this.splitterGlow = this.add.graphics();
    this.boardLayer.add(this.splitterGlow);

    const spImg = this.add.image(cx, spBoxY + spBoxH * 0.45, 'splitter_press');
    const spScale = Math.min((spBoxW - 14) / 340, (spBoxH * 0.72) / 245);
    spImg.setScale(spScale);
    this.splitterSprite = spImg;
    this.boardLayer.add(spImg);

    const spHint = this.add
      .text(cx, spBoxY + spBoxH - (tiny ? 11 : 14), 'Drop 100 or 10 → Unpack ×10', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: tiny ? '10px' : '12px',
        color: '#b8d7f5',
      })
      .setOrigin(0.5);
    this.boardLayer.add(spHint);

    // Tapping Splitter Press directly also smart-unpacks!
    const spHit = this.add
      .zone(cx, spBoxY + spBoxH / 2, spBoxW, spBoxH)
      .setInteractive({ useHandCursor: true });
    spHit.on('pointerdown', () => {
      audio.unlockAndStartBgm();
      this.triggerSmartUnpack();
    });
    this.boardLayer.add(spHit);

    // ---- WORKSHOP TOOLS DOCK (Bottom half of right panel) ----
    const toolsTop = y + pressH + (tiny ? 4 : 8);
    const toolsH = h - pressH - (tiny ? 12 : 16);

    const toolHdr = this.add
      .text(cx, toolsTop + (tiny ? 8 : 10), 'WORKSHOP TOOLS', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: tiny ? '11px' : '13px',
        color: '#8db7de',
      })
      .setOrigin(0.5);
    this.boardLayer.add(toolHdr);

    const btnW = w - 20;
    const btnGap = tiny ? 6 : 8;
    const btnH = Math.max(36, Math.floor((toolsH - (tiny ? 24 : 30) - btnGap) / 2));
    const btn1Y = toolsTop + (tiny ? 22 : 26) + btnH / 2;
    const btn2Y = btn1Y + btnH + btnGap;

    this.addToolButton(
      cx,
      btn1Y,
      btnW,
      btnH,
      `ROLLER CHUTE  ×${this.chuteCharges}`,
      'Auto-unpack needed pack',
      this.chuteCharges > 0,
      0x1f5a85,
      tiny,
      compact,
      () => this.triggerRollerChute()
    );

    this.addToolButton(
      cx,
      btn2Y,
      btnW,
      btnH,
      `CRANE MAGNET  ×${this.magnetCharges}`,
      'Snap exact column crates',
      this.magnetCharges > 0,
      0x2c6648,
      tiny,
      compact,
      () => this.triggerCraneMagnet()
    );
  }

  private addToolButton(
    x: number,
    y: number,
    w: number,
    h: number,
    title: string,
    sub: string,
    enabled: boolean,
    fillColor: number,
    tiny: boolean,
    _compact: boolean,
    onClick: () => void
  ): void {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(enabled ? fillColor : 0x1c2936, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 8);
    g.lineStyle(2, enabled ? 0x89c4f4 : 0x3b4d5e, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, 8);

    const t = this.add
      .text(0, tiny ? -6 : -8, title, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: tiny ? '11px' : '13px',
        color: enabled ? '#ffffff' : '#6c8299',
      })
      .setOrigin(0.5);

    const s = this.add
      .text(0, tiny ? 7 : 9, sub, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: tiny ? '9px' : '11px',
        color: enabled ? '#c9e4ff' : '#53677a',
      })
      .setOrigin(0.5);

    const hit = this.add.zone(0, 0, w, Math.max(44, h)).setInteractive({ useHandCursor: enabled });
    hit.on('pointerdown', () => {
      audio.unlockAndStartBgm();
      onClick();
    });

    c.add([g, t, s, hit]);
    this.boardLayer.add(c);
  }

  private addScaleStepButton(x: number, y: number, size: number, symbol: string, onClick: () => void): void {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(0x28527a, 1).fillRoundedRect(-size / 2, -size / 2, size, size, 8);
    g.lineStyle(2, 0x8ac4f7, 1).strokeRoundedRect(-size / 2, -size / 2, size, size, 8);
    const t = this.add
      .text(0, -1, symbol, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: size < 40 ? '20px' : '24px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    const hit = this.add.zone(0, 0, Math.max(44, size), Math.max(44, size)).setInteractive({ useHandCursor: true });
    hit.on('pointerdown', () => {
      audio.unlockAndStartBgm();
      onClick();
    });
    c.add([g, t, hit]);
    this.boardLayer.add(c);
  }

  private addHudIconButton(
    x: number,
    y: number,
    size: number,
    icon: string,
    onClick: () => void,
    color = '#ffffff',
    fontSize?: string
  ): void {
    const c = this.add.container(x, y);
    const bg = this.add.circle(0, 0, size / 2, 0x1f3a56, 1).setStrokeStyle(2, 0x5c94c8);
    const txt = this.add
      .text(0, 0, icon, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: fontSize ?? (size < 40 ? '15px' : '18px'),
        color,
      })
      .setOrigin(0.5);
    const hit = this.add.zone(0, 0, Math.max(44, size), Math.max(44, size)).setInteractive({ useHandCursor: true });
    hit.on('pointerdown', onClick);
    c.add([bg, txt, hit]);
    this.hudLayer.add(c);
  }

  private updateSurchargeBarVisual(): void {
    if (!this.surchargeBarFill) return;
    const { x, y, w, h } = this.surchargeBarRect;
    const ratio = Phaser.Math.Clamp(this.orderTimer / ORDER_TIME_LIMIT, 0, 1);
    const color = ratio >= 0.58 ? 0x4ade80 : ratio >= 0.28 ? 0xf5c45e : 0xf97316;

    this.surchargeBarFill.clear();
    if (ratio > 0) {
      this.surchargeBarFill.fillStyle(color, 1).fillRoundedRect(x + 1, y + 1, Math.max(4, (w - 2) * ratio), h - 2, 4);
    }

    if (this.surchargeStarsText) {
      const stars = ratio >= 0.58 ? '★★★' : ratio >= 0.28 ? '★★☆' : '★☆☆';
      this.surchargeStarsText.setText(stars);
    }
  }

  // =========================================================================
  // SIMULATION LOOP & HARDWARE GAMEPAD SUPPORT
  // =========================================================================

  public stepSimulation(deltaMs: number): void {
    const dt = Math.min(deltaMs, 100) / 1000;
    this.elapsed += dt;

    if (!this.orderTransitioning && !this.shiftFinishing) {
      // Weight Surcharge gentle countdown
      this.orderTimer = Math.max(0, this.orderTimer - dt);
      this.updateSurchargeBarVisual();

      // Storm Gust scheduler (Standard & Across Zeros modes on orders 3+)
      if (this.gustActive) {
        this.gustTimeLeft -= dt;
        this.gustPhase += dt * 24;
        for (const item of this.onesCrateSprites) {
          item.sp.x = item.bx + Math.sin(this.gustPhase + item.by) * 5;
          item.sp.angle = Math.sin(this.gustPhase * 1.3 + item.bx) * 10;
        }
        for (const ws of this.windStreaks) {
          ws.line.x += ws.speed * dt;
          if (ws.line.x > this.scale.width + 120) {
            ws.line.x = -120;
            ws.line.y = Phaser.Math.Between(60, this.scale.height - 40);
          }
        }
        if (this.gustTimeLeft <= 0) {
          this.gustActive = false;
          this.gustCooldown = Phaser.Math.Between(14, 20);
          this.clearWindVisuals();
          for (const item of this.onesCrateSprites) {
            item.sp.x = item.bx;
            item.sp.angle = 0;
          }
          this.updateGuidanceBanner();
          this.syncSharedState();
        }
      } else if (this.mode !== 'relaxed' && this.orderIndex >= 2) {
        this.gustCooldown -= dt;
        if (this.gustCooldown <= 0) {
          this.triggerStormGust();
        }
      }
    }

    // Pulse Pressure Gauge lamps on columns needing borrowing
    const pulse = 0.55 + 0.45 * Math.sin(this.elapsed * 7.5);
    for (let c = 0; c < 3; c++) {
      const lamp = this.pressureLamps[c];
      if (!lamp) continue;
      if (this.columnNeedsBorrow(c as 0 | 1 | 2)) {
        lamp.setScale(0.9 + pulse * 0.45);
        lamp.setAlpha(0.65 + pulse * 0.35);
      } else {
        lamp.setScale(1);
        lamp.setAlpha(1);
      }
    }

    // Poll hardware gamepad if connected
    this.pollHardwareGamepad(dt);
  }

  private pollHardwareGamepad(dt: number): void {
    if (this.padCooldown > 0) {
      this.padCooldown -= dt;
      return;
    }
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    if (pad.buttons[12]?.pressed || pad.axes[1] < -0.6) {
      this.adjustActiveDigit(1);
      this.padCooldown = 0.2;
    } else if (pad.buttons[13]?.pressed || pad.axes[1] > 0.6) {
      this.adjustActiveDigit(-1);
      this.padCooldown = 0.2;
    } else if (pad.buttons[0]?.pressed) {
      this.tryLockActiveColumn();
      this.padCooldown = 0.28;
    } else if (pad.buttons[2]?.pressed) {
      this.triggerSmartUnpack();
      this.padCooldown = 0.28;
    } else if (pad.buttons[3]?.pressed) {
      if (this.gustActive) this.steadyStormGust();
      else this.triggerCraneMagnet();
      this.padCooldown = 0.3;
    }
  }

  update(_time: number, delta: number): void {
    this.stepSimulation(delta);
  }
}
