import Phaser from 'phaser';
import { audioManager } from '../audio';
import { gameEvents } from '../events';
import { evaluateSplit, getDefaultCutIndex, ROOF_LEVELS } from '../levels';
import { loadSavedValue, saveValue } from '../platform';
import type {
  GameScreen,
  GameStateSnapshot,
  RoofLevel,
  RoundPhase,
  SlotId,
  SplitConfig,
  SplitOrientation,
} from '../types';

interface CellEntry {
  r: number;
  c: number;
  sprite: Phaser.GameObjects.Sprite;
  overloaded: boolean;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

interface GridLayout {
  originX: number;
  originY: number;
  cellSize: number;
  gridW: number;
  gridH: number;
  combinerX: number;
  combinerY: number;
  combinerScale: number;
}

export class BlueprintScene extends Phaser.Scene {
  private bgTile!: Phaser.GameObjects.TileSprite;
  private draftingGfx!: Phaser.GameObjects.Graphics;
  private wireGfx!: Phaser.GameObjects.Graphics;
  private laserGfx!: Phaser.GameObjects.Graphics;
  private sparkGfx!: Phaser.GameObjects.Graphics;

  private technician!: Phaser.GameObjects.Image;
  private combinerSprite!: Phaser.GameObjects.Image;
  private cells: CellEntry[] = [];
  private sparks: SparkParticle[] = [];

  private dimTopText!: Phaser.GameObjects.Text;
  private dimLeftText!: Phaser.GameObjects.Text;
  private calloutAText!: Phaser.GameObjects.Text;
  private calloutBText!: Phaser.GameObjects.Text;
  private roofBadgeText!: Phaser.GameObjects.Text;
  private floatingScoreText!: Phaser.GameObjects.Text;

  // Game state
  private screen: GameScreen = 'title';
  private phase: RoundPhase = 'slice';
  private roundIndex = 0;
  private score = 0;
  private bestScore = 0;
  private lives = 3;
  private chain = 1;
  private bestChain = 1;
  private friendlySplits = 0;
  private roofsPowered = 0;
  private hadErrorThisRoof = false;
  private timeRemaining = 0;
  private timeLimit = 0;
  private activeSlot: SlotId = 'a';

  private level: RoofLevel = ROOF_LEVELS[0];
  private orientation: SplitOrientation = 'vertical';
  private cutIndex = 8;
  private split: SplitConfig = evaluateSplit(6, 12, 'vertical', 8);

  // Animation & interaction state
  private layout: GridLayout = {
    originX: 120,
    originY: 120,
    cellSize: 44,
    gridW: 528,
    gridH: 264,
    combinerX: 760,
    combinerY: 252,
    combinerScale: 0.42,
  };
  private elapsed = 0;
  private splitGap = 0;
  private targetSplitGap = 0;
  private surgeProgress = 0;
  private warnCooldown = 0;
  private isDraggingSlice = false;
  private dragStartX = 0;
  private dragStartY = 0;
  private dragMoved = false;
  private gamepadCooldown = 0;
  private paused = false;

  // Event cleanup references
  private unsubs: Array<() => void> = [];

  constructor() {
    super({ key: 'BlueprintScene' });
  }

  public preload(): void {
    this.load.image('blueprint_bg', 'assets/backgrounds/blueprint_bg.png');
    this.load.spritesheet('solar_cell', 'assets/sprites/solar_cell_states_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
    this.load.image('technician', 'assets/sprites/technician.png');
    this.load.image('combiner_box', 'assets/sprites/combiner_box.png');
  }

  public create(): void {
    // Reset per-run state safely for singleton reuse
    this.screen = 'title';
    this.phase = 'slice';
    this.roundIndex = 0;
    this.score = 0;
    this.lives = 3;
    this.chain = 1;
    this.bestChain = 1;
    this.friendlySplits = 0;
    this.roofsPowered = 0;
    this.elapsed = 0;
    this.splitGap = 0;
    this.targetSplitGap = 0;
    this.surgeProgress = 0;
    this.sparks = [];
    this.cells = [];
    this.paused = false;

    loadSavedValue('best_score').then((val) => {
      if (val) {
        const parsed = parseInt(val, 10);
        if (!Number.isNaN(parsed)) {
          this.bestScore = Math.max(this.bestScore, parsed);
          this.emitState();
        }
      }
    });

    const w = this.scale.width;
    const h = this.scale.height;

    // Seamless architectural blueprint backdrop
    this.bgTile = this.add.tileSprite(0, 0, w, h, 'blueprint_bg').setOrigin(0, 0).setDepth(0);
    this.bgTile.setTileScale(0.55, 0.55);

    this.draftingGfx = this.add.graphics().setDepth(2);
    this.wireGfx = this.add.graphics().setDepth(4);
    this.laserGfx = this.add.graphics().setDepth(14);
    this.sparkGfx = this.add.graphics().setDepth(22);

    this.combinerSprite = this.add.image(0, 0, 'combiner_box').setDepth(8);
    this.technician = this.add.image(0, 0, 'technician').setDepth(16);

    const monoStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: '"Space Mono", monospace',
      fontSize: '15px',
      fontStyle: 'bold',
      color: '#eaf8ff',
      backgroundColor: '#071426cc',
      padding: { x: 7, y: 3 },
    };
    const displayStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: '"Chakra Petch", sans-serif',
      fontSize: '18px',
      fontStyle: 'bold',
      color: '#2cf4ff',
      backgroundColor: '#061326dd',
      padding: { x: 8, y: 3 },
    };

    this.dimTopText = this.add.text(0, 0, '', monoStyle).setOrigin(0.5, 1).setDepth(12);
    this.dimLeftText = this.add.text(0, 0, '', monoStyle).setOrigin(1, 0.5).setDepth(12);
    this.calloutAText = this.add.text(0, 0, '', displayStyle).setOrigin(0.5, 0.5).setDepth(18);
    this.calloutBText = this.add
      .text(0, 0, '', { ...displayStyle, color: '#49e6b8' })
      .setOrigin(0.5, 0.5)
      .setDepth(18);
    this.roofBadgeText = this.add
      .text(0, 0, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        color: '#8cb4d4',
        backgroundColor: '#071426bb',
        padding: { x: 8, y: 3 },
      })
      .setOrigin(0, 0.5)
      .setDepth(12);
    this.floatingScoreText = this.add
      .text(0, 0, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#ffd15c',
        stroke: '#051021',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(24)
      .setAlpha(0);

    // Load preview level 1 behind title screen
    this.loadRoof(0);

    // Pointer input for dragging/tapping the cyan laser cutter
    this.input.on('pointerdown', this.handlePointerDown, this);
    this.input.on('pointermove', this.handlePointerMove, this);
    this.input.on('pointerup', this.handlePointerUp, this);

    // Responsive resize handler
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.bgTile.setSize(gameSize.width, gameSize.height);
      this.recomputeLayout();
      this.positionCellsAndProps();
    };
    this.scale.on('resize', onResize);

    // Subscribe to UI events
    this.registerEvent('ui:start', () => this.startShift());
    this.registerEvent('ui:replay', () => this.startShift());
    this.registerEvent('ui:toggle-orientation', () => this.toggleOrientation());
    this.registerEvent('ui:set-orientation', (o) => this.setOrientation(o));
    this.registerEvent('ui:lock-slice', () => this.lockSlice());
    this.registerEvent('ui:reslice', () => this.reslice());
    this.registerEvent('ui:select-slot', (slot) => {
      this.activeSlot = slot;
    });
    this.registerEvent('ui:submit-combiner', (vals) => this.handleCombinerSubmit(vals));
    this.registerEvent('ui:next-roof', () => this.advanceRoof());

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      this.unsubs.forEach((fn) => fn());
      this.unsubs = [];
    });

    this.recomputeLayout();
    this.positionCellsAndProps();
    this.emitState();
    gameEvents.emit('scene:ready');
  }

  private registerEvent<K extends keyof import('../events').GameEvents>(
    event: K,
    handler: import('../events').GameEvents[K]
  ): void {
    gameEvents.on(event, handler as any);
    this.unsubs.push(() => gameEvents.off(event, handler as any));
  }

  public startShift(): void {
    audioManager.unlockAndStartMusic();
    this.screen = 'playing';
    this.score = 0;
    this.lives = 3;
    this.chain = 1;
    this.bestChain = 1;
    this.friendlySplits = 0;
    this.roofsPowered = 0;
    this.loadRoof(0);
    this.emitState();
  }

  private loadRoof(index: number): void {
    this.roundIndex = index;
    this.level = ROOF_LEVELS[index % ROOF_LEVELS.length];
    this.phase = 'slice';
    this.hadErrorThisRoof = false;
    this.timeLimit = this.level.timeLimitSec;
    this.timeRemaining = this.level.timeLimitSec;
    this.orientation = this.level.cols >= this.level.rows ? 'vertical' : 'horizontal';
    this.cutIndex = getDefaultCutIndex(this.level.rows, this.level.cols, this.orientation);
    this.split = evaluateSplit(this.level.rows, this.level.cols, this.orientation, this.cutIndex);
    this.splitGap = 0;
    this.targetSplitGap = 0;
    this.surgeProgress = 0;
    this.activeSlot = 'a';

    this.rebuildSolarCells();
    this.recomputeLayout();
    this.positionCellsAndProps();
    gameEvents.emit('split:preview', this.split);
    this.emitState();
  }

  private rebuildSolarCells(): void {
    for (const c of this.cells) {
      c.sprite.destroy();
    }
    this.cells = [];

    const overloadedSet = new Set(this.level.overloadedCells.map((p) => `${p.r},${p.c}`));
    for (let r = 0; r < this.level.rows; r++) {
      for (let c = 0; c < this.level.cols; c++) {
        const overloaded = overloadedSet.has(`${r},${c}`);
        const sprite = this.add.sprite(0, 0, 'solar_cell', overloaded ? 2 : 0).setDepth(6);
        this.cells.push({ r, c, sprite, overloaded });
      }
    }
  }

  private recomputeLayout(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const isPortrait = h > w && w <= 640;
    const isCompactLandscape = h <= 460 && w > h;

    const topSafe = isCompactLandscape ? 50 : 68;
    const leftSafe = isCompactLandscape ? 38 : 26;
    const rightDockW = isPortrait ? 18 : isCompactLandscape ? 290 : w <= 900 ? 298 : 340;
    const bottomDockH = isPortrait ? h * 0.47 : 26;

    const areaLeft = leftSafe + 48; // room for left row label
    const areaTop = topSafe + 40; // room for top col label & badge
    const areaRight = w - rightDockW - 18;
    const areaBottom = h - bottomDockH - 22;

    const availW = Math.max(180, areaRight - areaLeft);
    const availH = Math.max(140, areaBottom - areaTop);

    // Reserve a bit of space on the right of the grid for the Combiner Box sprite
    const combinerReserve = isPortrait ? 0 : Math.min(82, availW * 0.14);
    const maxCellW = (availW - combinerReserve - 20) / this.level.cols;
    const maxCellH = (availH - 20) / this.level.rows;
    const cellSize = Math.max(16, Math.min(54, Math.floor(Math.min(maxCellW, maxCellH))));

    const gridW = cellSize * this.level.cols;
    const gridH = cellSize * this.level.rows;

    const totalClusterW = gridW + (isPortrait ? 0 : combinerReserve + 18);
    const originX = Math.round(areaLeft + (availW - totalClusterW) * 0.5);
    const originY = Math.round(areaTop + (availH - gridH) * 0.5);

    const combinerScale = Math.max(0.22, Math.min(0.42, (cellSize * 2.1) / 256));
    const combinerX = isPortrait
      ? originX + gridW * 0.5
      : originX + gridW + 24 + 128 * combinerScale;
    const combinerY = isPortrait
      ? originY + gridH + 26
      : originY + gridH * 0.5;

    this.layout = {
      originX,
      originY,
      cellSize,
      gridW,
      gridH,
      combinerX,
      combinerY,
      combinerScale,
    };
  }

  private getCellPosition(r: number, c: number): { x: number; y: number } {
    const { originX, originY, cellSize } = this.layout;
    let dx = 0;
    let dy = 0;
    if (this.splitGap > 0.1) {
      if (this.split.orientation === 'vertical') {
        dx = c < this.split.cutIndex ? -this.splitGap * 0.5 : this.splitGap * 0.5;
      } else {
        dy = r < this.split.cutIndex ? -this.splitGap * 0.5 : this.splitGap * 0.5;
      }
    }
    return {
      x: originX + (c + 0.5) * cellSize + dx,
      y: originY + (r + 0.5) * cellSize + dy,
    };
  }

  private positionCellsAndProps(): void {
    const { originX, originY, cellSize, gridW, gridH, combinerX, combinerY, combinerScale } = this.layout;
    const cellScale = (cellSize * 0.96) / 256;

    for (const entry of this.cells) {
      const pos = this.getCellPosition(entry.r, entry.c);
      entry.sprite.setPosition(pos.x, pos.y).setScale(cellScale);
    }

    this.combinerSprite
      .setPosition(combinerX, combinerY)
      .setScale(combinerScale)
      .setVisible(!(this.scale.height > this.scale.width && this.scale.width <= 640));

    // Position dimension labels cleanly clear of the technician
    this.dimTopText
      .setOrigin(0.5, 0)
      .setText(`${this.level.cols} COLS`)
      .setPosition(originX + gridW * 0.5, originY + gridH + 14);

    const leftLabelX =
      this.split.orientation === 'horizontal'
        ? Math.max(58, originX - cellSize * 1.1 - 24)
        : originX - 14;
    this.dimLeftText
      .setOrigin(1, 0.5)
      .setText(`${this.level.rows} ROWS`)
      .setPosition(leftLabelX, originY + gridH * 0.5);

    this.roofBadgeText
      .setText(`BP-0${this.level.id} // ${this.level.name.toUpperCase()}`)
      .setPosition(originX, originY - 34);

    this.updateTechnicianAndCallouts();
  }

  private updateTechnicianAndCallouts(): void {
    const { originX, originY, cellSize, gridW, gridH } = this.layout;
    const techScale = Math.max(0.20, Math.min(0.36, (cellSize * 1.75) / 256));
    this.technician.setScale(techScale);

    if (this.split.orientation === 'vertical') {
      const cutX = originX + this.split.cutIndex * cellSize;
      this.technician.setPosition(cutX, originY - cellSize * 0.55 - 10).setRotation(Math.PI * 0.5);

      const aCenterX = originX + (this.split.aCols * cellSize) * 0.5 - this.splitGap * 0.5;
      const bCenterX = originX + (this.split.cutIndex + this.split.bCols * 0.5) * cellSize + this.splitGap * 0.5;
      const midY = originY + gridH * 0.5;
      this.calloutAText.setText(`${this.split.aRows} × ${this.split.aCols}`).setPosition(aCenterX, midY);
      this.calloutBText.setText(`${this.split.bRows} × ${this.split.bCols}`).setPosition(bCenterX, midY);
    } else {
      const cutY = originY + this.split.cutIndex * cellSize;
      this.technician.setPosition(originX - cellSize * 0.55 - 14, cutY).setRotation(0);

      const midX = originX + gridW * 0.5;
      const aCenterY = originY + (this.split.aRows * cellSize) * 0.5 - this.splitGap * 0.5;
      const bCenterY = originY + (this.split.cutIndex + this.split.bRows * 0.5) * cellSize + this.splitGap * 0.5;
      this.calloutAText.setText(`${this.split.aRows} × ${this.split.aCols}`).setPosition(midX, aCenterY);
      this.calloutBText.setText(`${this.split.bRows} × ${this.split.bCols}`).setPosition(midX, bCenterY);
    }

    const showCallouts = this.screen === 'playing';
    this.calloutAText.setVisible(showCallouts);
    this.calloutBText.setVisible(showCallouts);
  }

  // Pointer drag / tap slicing on the grid
  private isInsideGridPad(x: number, y: number, pad = 28): boolean {
    const { originX, originY, gridW, gridH } = this.layout;
    return x >= originX - pad && x <= originX + gridW + pad && y >= originY - pad && y <= originY + gridH + pad;
  }

  private handlePointerDown(pointer: Phaser.Input.Pointer): void {
    if (this.screen !== 'playing' || this.phase !== 'slice') return;
    if (!this.isInsideGridPad(pointer.x, pointer.y)) return;

    audioManager.unlockAndStartMusic();
    this.isDraggingSlice = true;
    this.dragStartX = pointer.x;
    this.dragStartY = pointer.y;
    this.dragMoved = false;
    this.updateCutFromPointer(pointer.x, pointer.y, false);
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    if (!this.isDraggingSlice || this.screen !== 'playing' || this.phase !== 'slice') return;
    const dx = pointer.x - this.dragStartX;
    const dy = pointer.y - this.dragStartY;
    const dist = Math.hypot(dx, dy);

    if (dist > 14) {
      this.dragMoved = true;
      // Auto-orient laser to drag direction: dragging vertically cuts vertically, dragging horizontally cuts horizontally
      if (Math.abs(dy) > Math.abs(dx) * 1.25 && this.orientation !== 'vertical') {
        this.orientation = 'vertical';
      } else if (Math.abs(dx) > Math.abs(dy) * 1.25 && this.orientation !== 'horizontal') {
        this.orientation = 'horizontal';
      }
    }
    this.updateCutFromPointer(pointer.x, pointer.y, true);
  }

  private handlePointerUp(): void {
    if (!this.isDraggingSlice) return;
    this.isDraggingSlice = false;
    if (this.dragMoved && this.phase === 'slice') {
      this.lockSlice();
    }
  }

  private updateCutFromPointer(px: number, py: number, isDrag: boolean): void {
    const { originX, originY, cellSize } = this.layout;
    const rawCut =
      this.orientation === 'vertical'
        ? Math.round((px - originX) / cellSize)
        : Math.round((py - originY) / cellSize);

    const nextSplit = evaluateSplit(this.level.rows, this.level.cols, this.orientation, rawCut);
    if (nextSplit.cutIndex !== this.split.cutIndex || nextSplit.orientation !== this.split.orientation) {
      this.cutIndex = nextSplit.cutIndex;
      this.split = nextSplit;
      audioManager.playSfx('snap');
      this.spawnSparksAtCut(6, this.split.isFriendly ? 0xffd15c : 0x2cf4ff);
      this.updateTechnicianAndCallouts();
      gameEvents.emit('split:preview', this.split);
      if (!isDrag) {
        this.emitState();
      }
    }
  }

  public toggleOrientation(): void {
    if (this.screen !== 'playing' || this.phase !== 'slice') return;
    this.setOrientation(this.orientation === 'vertical' ? 'horizontal' : 'vertical');
  }

  public setOrientation(orientation: SplitOrientation): void {
    this.orientation = orientation;
    this.cutIndex = getDefaultCutIndex(this.level.rows, this.level.cols, this.orientation);
    this.split = evaluateSplit(this.level.rows, this.level.cols, this.orientation, this.cutIndex);
    audioManager.playSfx('snap');
    this.updateTechnicianAndCallouts();
    gameEvents.emit('split:preview', this.split);
    this.emitState();
  }

  public lockSlice(): void {
    if (this.screen !== 'playing' || this.phase !== 'slice') return;
    this.phase = 'combine';
    this.targetSplitGap = 16;
    this.activeSlot = 'a';
    audioManager.playSfx('slice');
    navigator.vibrate?.(15);
    this.spawnSparksAtCut(22, this.split.isFriendly ? 0xffd15c : 0x2cf4ff);
    this.emitState();
  }

  public reslice(): void {
    if (this.screen !== 'playing' || this.phase !== 'combine') return;
    this.phase = 'slice';
    this.targetSplitGap = 0;
    this.emitState();
  }

  public handleCombinerSubmit(vals: { a: number | null; b: number | null; total: number | null }): boolean {
    if (this.screen !== 'playing' || this.phase !== 'combine') return false;

    const aOk = vals.a === this.split.aProduct;
    const bOk = vals.b === this.split.bProduct;
    const totalOk = vals.total === this.split.totalProduct;

    if (aOk && bOk && totalOk) {
      this.triggerPowerSurge();
      return true;
    }

    this.hadErrorThisRoof = true;
    audioManager.playSfx('error');
    navigator.vibrate?.([20, 30, 20]);
    this.spawnSparksAtPoint(this.layout.combinerX, this.layout.combinerY, 18, 0xff8c3b);

    let hint = 'Check your partial products and sum!';
    if (!aOk) {
      hint = `Check Sub-Array A: ${this.split.aRows} × ${this.split.aCols} (try counting ${this.split.aRows} groups of ${this.split.aCols}).`;
    } else if (!bOk) {
      hint = `Sub-Array A is right! Now check Sub-Array B: ${this.split.bRows} × ${this.split.bCols}.`;
    } else if (!totalOk) {
      hint = `Both sub-arrays are right! Now add ${this.split.aProduct} + ${this.split.bProduct} carefully.`;
    }

    gameEvents.emit('combiner:feedback', { aOk, bOk, totalOk, hint, isError: true });
    return false;
  }

  private triggerPowerSurge(): void {
    this.phase = 'surge';
    this.surgeProgress = 0;
    this.roofsPowered += 1;
    if (this.split.isFriendly) this.friendlySplits += 1;

    if (!this.hadErrorThisRoof) {
      this.chain = Math.min(5, this.chain + 1);
    } else {
      this.chain = 1;
    }
    this.bestChain = Math.max(this.bestChain, this.chain);

    const basePoints = 100 + this.level.rows * this.level.cols;
    const speedBonus = this.timeLimit > 0 ? Math.round(this.timeRemaining * 3) : 0;
    const pointsEarned = Math.round(basePoints * this.split.precisionMultiplier * this.chain) + speedBonus;
    this.score += pointsEarned;

    if (this.score > this.bestScore) {
      this.bestScore = this.score;
      saveValue('best_score', String(this.bestScore));
    }

    // Energize all cells to frame 1 (bright cyan-gold)
    for (const entry of this.cells) {
      entry.sprite.setFrame(1);
    }

    audioManager.playSfx('success');
    navigator.vibrate?.(25);
    this.spawnScreenEdgeSparks(36, 0x2cf4ff);
    this.spawnScreenEdgeSparks(22, 0xffd15c);
    this.spawnSparksAtPoint(this.layout.combinerX, this.layout.combinerY, 28, 0xffd15c);

    // Floating telemetry pop
    this.floatingScoreText
      .setText(`+${pointsEarned} PTS`)
      .setPosition(this.layout.originX + this.layout.gridW * 0.5, this.layout.originY + this.layout.gridH * 0.5)
      .setAlpha(1);

    const eqText = `(${this.split.aRows}×${this.split.aCols}) + (${this.split.bRows}×${this.split.bCols}) = ${this.split.aProduct} + ${this.split.bProduct} = ${this.split.totalProduct}`;
    const isFinalRoof = this.roundIndex + 1 >= ROOF_LEVELS.length;

    gameEvents.emit('combiner:feedback', {
      aOk: true,
      bOk: true,
      totalOk: true,
      hint: 'POWER SURGE COMPLETE!',
      isError: false,
    });
    gameEvents.emit('surge:complete', {
      pointsEarned,
      basePoints,
      precisionMultiplier: this.split.precisionMultiplier,
      precisionLabel: this.split.precisionLabel,
      chainMultiplier: this.chain,
      speedBonus,
      equationText: eqText,
      isFinalRoof,
    });
    this.emitState();
  }

  public advanceRoof(): void {
    if (this.screen !== 'playing' || this.phase !== 'surge') return;
    if (this.roundIndex + 1 >= ROOF_LEVELS.length) {
      this.screen = 'gameover';
      this.emitState();
      return;
    }
    this.loadRoof(this.roundIndex + 1);
  }

  private handleOverloadTrip(): void {
    this.lives = Math.max(0, this.lives - 1);
    this.chain = 1;
    audioManager.playSfx('error');
    this.spawnScreenEdgeSparks(30, 0xff4f5e);

    if (this.lives <= 0) {
      this.screen = 'gameover';
      this.emitState();
      return;
    }

    // Reset current roof timer with a fresh fuse
    this.timeRemaining = this.timeLimit;
    this.emitState();
  }

  private spawnSparksAtCut(count: number, color: number): void {
    const { originX, originY, cellSize, gridW, gridH } = this.layout;
    for (let i = 0; i < count; i++) {
      const t = Math.random();
      const x =
        this.split.orientation === 'vertical'
          ? originX + this.split.cutIndex * cellSize
          : originX + t * gridW;
      const y =
        this.split.orientation === 'vertical'
          ? originY + t * gridH
          : originY + this.split.cutIndex * cellSize;
      const angle = Math.random() * Math.PI * 2;
      const speed = 50 + Math.random() * 140;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.35 + Math.random() * 0.35,
        maxLife: 0.7,
        color,
        size: 2 + Math.random() * 2.5,
      });
    }
  }

  private spawnSparksAtPoint(x: number, y: number, count: number, color: number): void {
    for (let i = 0; i < count; i++) {
      const angle = Math.random() * Math.PI * 2;
      const speed = 60 + Math.random() * 170;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.4 + Math.random() * 0.4,
        maxLife: 0.8,
        color,
        size: 2.2 + Math.random() * 2.8,
      });
    }
  }

  private spawnScreenEdgeSparks(count: number, color: number): void {
    const w = this.scale.width;
    const h = this.scale.height;
    for (let i = 0; i < count; i++) {
      const edge = i % 4;
      let x = 0;
      let y = 0;
      let vx = 0;
      let vy = 0;
      if (edge === 0) {
        x = Math.random() * w;
        y = 4;
        vx = (Math.random() - 0.5) * 90;
        vy = 70 + Math.random() * 130;
      } else if (edge === 1) {
        x = Math.random() * w;
        y = h - 4;
        vx = (Math.random() - 0.5) * 90;
        vy = -(70 + Math.random() * 130);
      } else if (edge === 2) {
        x = 4;
        y = Math.random() * h;
        vx = 70 + Math.random() * 130;
        vy = (Math.random() - 0.5) * 90;
      } else {
        x = w - 4;
        y = Math.random() * h;
        vx = -(70 + Math.random() * 130);
        vy = (Math.random() - 0.5) * 90;
      }
      this.sparks.push({
        x,
        y,
        vx,
        vy,
        life: 0.5 + Math.random() * 0.45,
        maxLife: 0.95,
        color,
        size: 2.5 + Math.random() * 2.5,
      });
    }
  }

  private pollGamepad(dt: number): void {
    if (this.gamepadCooldown > 0) {
      this.gamepadCooldown -= dt;
      return;
    }
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads.find((p) => p && p.connected);
    if (!pad) return;

    const ax = pad.axes[0] ?? 0;
    const ay = pad.axes[1] ?? 0;

    if (this.screen === 'title' && pad.buttons[0]?.pressed) {
      this.startShift();
      this.gamepadCooldown = 0.3;
      return;
    }
    if (this.screen === 'playing' && this.phase === 'slice') {
      if (pad.buttons[2]?.pressed || pad.buttons[3]?.pressed) {
        this.toggleOrientation();
        this.gamepadCooldown = 0.25;
      } else if (pad.buttons[0]?.pressed) {
        this.lockSlice();
        this.gamepadCooldown = 0.3;
      } else if (Math.abs(ax) > 0.5 || Math.abs(ay) > 0.5) {
        const delta = this.orientation === 'vertical' ? Math.sign(ax) : Math.sign(ay);
        if (delta !== 0) {
          this.split = evaluateSplit(this.level.rows, this.level.cols, this.orientation, this.split.cutIndex + delta);
          this.cutIndex = this.split.cutIndex;
          audioManager.playSfx('snap');
          this.updateTechnicianAndCallouts();
          gameEvents.emit('split:preview', this.split);
          this.gamepadCooldown = 0.16;
        }
      }
    } else if (this.screen === 'playing' && this.phase === 'surge' && pad.buttons[0]?.pressed) {
      this.advanceRoof();
      this.gamepadCooldown = 0.3;
    }
  }

  public stepSim(dt: number): void {
    if (this.paused) return;
    this.elapsed += dt;

    // Gentle ambient blueprint drift
    this.bgTile.tilePositionX += dt * 7;
    this.bgTile.tilePositionY += dt * 4;

    // Smooth split separation animation
    if (Math.abs(this.splitGap - this.targetSplitGap) > 0.05) {
      this.splitGap += (this.targetSplitGap - this.splitGap) * Math.min(1, dt * 14);
      this.positionCellsAndProps();
    }

    // Floating score text fade & rise
    if (this.floatingScoreText.alpha > 0) {
      this.floatingScoreText.y -= dt * 28;
      this.floatingScoreText.alpha = Math.max(0, this.floatingScoreText.alpha - dt * 0.55);
    }

    // Surge progress
    if (this.phase === 'surge') {
      this.surgeProgress = Math.min(1, this.surgeProgress + dt * 1.4);
    }

    // Overloaded grid stability timer
    if (this.screen === 'playing' && this.phase !== 'surge' && this.timeLimit > 0) {
      const prevSec = Math.ceil(this.timeRemaining);
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      if (this.timeRemaining <= 15 && this.timeRemaining > 0) {
        this.warnCooldown -= dt;
        if (this.warnCooldown <= 0) {
          this.warnCooldown = 2.6;
          audioManager.playSfx('warn');
          this.spawnScreenEdgeSparks(8, 0xff8c3b);
        }
      }
      if (this.timeRemaining <= 0) {
        this.handleOverloadTrip();
      } else if (Math.ceil(this.timeRemaining) !== prevSec) {
        this.emitState();
      }
    }

    // Update sparks
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vx *= 0.94;
      s.vy *= 0.94;
      s.life -= dt;
      if (s.life <= 0) this.sparks.splice(i, 1);
    }

    this.pollGamepad(dt);
    this.drawVisualOverlays();
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSim(dt);
  }

  private drawVisualOverlays(): void {
    const { originX, originY, cellSize, gridW, gridH, combinerX, combinerY } = this.layout;

    // 1. Subtle architectural framing & dimension brackets
    this.draftingGfx.clear();
    this.draftingGfx.lineStyle(1.5, 0x2cf4ff, 0.35);
    this.draftingGfx.strokeRect(originX - 6, originY - 6, gridW + 12, gridH + 12);

    // Corner blueprint ticks
    const tick = 10;
    this.draftingGfx.lineStyle(2, 0x2cf4ff, 0.85);
    this.draftingGfx.lineBetween(originX - 10, originY - 10, originX - 10 + tick, originY - 10);
    this.draftingGfx.lineBetween(originX - 10, originY - 10, originX - 10, originY - 10 + tick);
    this.draftingGfx.lineBetween(originX + gridW + 10, originY + gridH + 10, originX + gridW + 10 - tick, originY + gridH + 10);
    this.draftingGfx.lineBetween(originX + gridW + 10, originY + gridH + 10, originX + gridW + 10, originY + gridH + 10 - tick);

    // Subtle fading grid glow pulse across sub-arrays
    const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 4.2);
    const aX = originX - this.splitGap * 0.5;
    const aY = originY - (this.split.orientation === 'horizontal' ? this.splitGap * 0.5 : 0);
    const aW = this.split.aCols * cellSize;
    const aH = this.split.aRows * cellSize;

    const bX =
      this.split.orientation === 'vertical'
        ? originX + this.split.cutIndex * cellSize + this.splitGap * 0.5
        : originX;
    const bY =
      this.split.orientation === 'horizontal'
        ? originY + this.split.cutIndex * cellSize + this.splitGap * 0.5
        : originY;
    const bW = this.split.bCols * cellSize;
    const bH = this.split.bRows * cellSize;

    if (this.screen === 'playing') {
      const aActive = this.phase === 'combine' && (this.activeSlot === 'a' || this.activeSlot === 'total');
      const bActive = this.phase === 'combine' && (this.activeSlot === 'b' || this.activeSlot === 'total');

      this.draftingGfx.lineStyle(aActive ? 3 : 1.5, 0x2cf4ff, aActive ? 0.65 + 0.35 * pulse : 0.32);
      this.draftingGfx.strokeRect(aX - 2, aY - 2, aW + 4, aH + 4);

      this.draftingGfx.lineStyle(bActive ? 3 : 1.5, 0x49e6b8, bActive ? 0.65 + 0.35 * pulse : 0.32);
      this.draftingGfx.strokeRect(bX - 2, bY - 2, bW + 4, bH + 4);
    }

    // 2. Conduit Wires connecting Sub-Array A and Sub-Array B to the Combiner Box
    this.wireGfx.clear();
    if (this.combinerSprite.visible && this.screen === 'playing') {
      const portTopY = combinerY - 22 * this.layout.combinerScale * 2;
      const portBotY = combinerY + 22 * this.layout.combinerScale * 2;
      const portLeftX = combinerX - 110 * this.layout.combinerScale;

      const wireColorA = this.phase === 'surge' ? 0xffd15c : 0x2cf4ff;
      const wireColorB = this.phase === 'surge' ? 0xffd15c : 0x49e6b8;
      const wireAlpha = this.phase === 'slice' ? 0.28 : 0.85;

      // Wire A: route cleanly along the top margin of the array into top port
      const topBusY = originY - 12;
      this.wireGfx.lineStyle(this.phase === 'surge' ? 4 : 2.5, wireColorA, wireAlpha);
      this.wireGfx.beginPath();
      this.wireGfx.moveTo(aX + aW * 0.5, aY);
      this.wireGfx.lineTo(aX + aW * 0.5, topBusY);
      this.wireGfx.lineTo(portLeftX - 18, topBusY);
      this.wireGfx.lineTo(portLeftX - 18, portTopY);
      this.wireGfx.lineTo(portLeftX, portTopY);
      this.wireGfx.strokePath();

      // Wire B: route cleanly along the bottom margin into bottom port
      const botBusY = originY + gridH + 10;
      this.wireGfx.lineStyle(this.phase === 'surge' ? 4 : 2.5, wireColorB, wireAlpha);
      this.wireGfx.beginPath();
      this.wireGfx.moveTo(bX + bW * 0.5, bY + bH);
      this.wireGfx.lineTo(bX + bW * 0.5, botBusY);
      this.wireGfx.lineTo(portLeftX - 12, botBusY);
      this.wireGfx.lineTo(portLeftX - 12, portBotY);
      this.wireGfx.lineTo(portLeftX, portBotY);
      this.wireGfx.strokePath();

      // Animated current pulse dots along wires during combine/surge
      if (this.phase === 'combine' || this.phase === 'surge') {
        const flowT = (this.elapsed * (this.phase === 'surge' ? 2.6 : 0.9)) % 1;
        const dotAX = Phaser.Math.Linear(aX + aW * 0.5, portLeftX - 18, flowT);
        const dotBX = Phaser.Math.Linear(bX + bW * 0.5, portLeftX - 12, flowT);
        this.wireGfx.fillStyle(this.phase === 'surge' ? 0xffffff : 0x2cf4ff, 0.95);
        this.wireGfx.fillCircle(dotAX, topBusY, this.phase === 'surge' ? 5 : 3.5);
        this.wireGfx.fillStyle(this.phase === 'surge' ? 0xffffff : 0x49e6b8, 0.95);
        this.wireGfx.fillCircle(dotBX, botBusY, this.phase === 'surge' ? 5 : 3.5);
      }
    }

    // 3. Bright Cyan Laser Cutter Beam
    this.laserGfx.clear();
    if (this.screen === 'playing' && (this.phase === 'slice' || this.phase === 'combine')) {
      const beamColor = this.split.isFriendly ? 0xffd15c : 0x2cf4ff;
      const beamAlpha = this.phase === 'slice' ? 0.85 + 0.15 * pulse : 0.42;

      if (this.split.orientation === 'vertical') {
        const lx = originX + this.split.cutIndex * cellSize;
        this.laserGfx.lineStyle(8, beamColor, beamAlpha * 0.25);
        this.laserGfx.lineBetween(lx, originY - 14, lx, originY + gridH + 14);
        this.laserGfx.lineStyle(2.5, 0xffffff, beamAlpha);
        this.laserGfx.lineBetween(lx, originY - 10, lx, originY + gridH + 10);
      } else {
        const ly = originY + this.split.cutIndex * cellSize;
        this.laserGfx.lineStyle(8, beamColor, beamAlpha * 0.25);
        this.laserGfx.lineBetween(originX - 14, ly, originX + gridW + 14, ly);
        this.laserGfx.lineStyle(2.5, 0xffffff, beamAlpha);
        this.laserGfx.lineBetween(originX - 10, ly, originX + gridW + 10, ly);
      }
    }

    // 4. Electrical Sparks
    this.sparkGfx.clear();
    for (const s of this.sparks) {
      const a = Math.max(0, s.life / s.maxLife);
      this.sparkGfx.fillStyle(s.color, a);
      this.sparkGfx.fillCircle(s.x, s.y, s.size * a + 0.8);
    }
  }

  public getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      phase: this.phase,
      score: this.score,
      bestScore: this.bestScore,
      lives: this.lives,
      roundIndex: this.roundIndex,
      totalRounds: ROOF_LEVELS.length,
      chain: this.chain,
      bestChain: this.bestChain,
      friendlySplits: this.friendlySplits,
      roofsPowered: this.roofsPowered,
      timeRemaining: this.timeRemaining,
      timeLimit: this.timeLimit,
      rows: this.level.rows,
      cols: this.level.cols,
      split: this.split,
      activeSlot: this.activeSlot,
      player: {
        x: Math.round(this.technician?.x ?? 0),
        y: Math.round(this.technician?.y ?? 0),
      },
    };
  }

  public setPaused(flag: boolean): void {
    this.paused = flag;
  }

  private emitState(): void {
    gameEvents.emit('state:changed', this.getSnapshot());
  }
}
