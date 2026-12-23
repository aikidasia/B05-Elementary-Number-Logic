import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { ROOM_LEVELS, TILE_SHOP_ITEMS, TRIM_SHOP_ITEMS } from '../data';
import {
  cellKey,
  computePerimeterRuns,
  decomposeRegions,
  edgeKey,
  expandCutLine,
  findConcaveCorners,
  isValidInteriorEdge,
  parseLevelCells,
} from '../geometry';
import {
  CellCoord,
  ChalkCut,
  CutEdge,
  InspectionResult,
  PerimeterRun,
  RectRegion,
  RoomLevel,
  RoomPhase,
  TileStyleId,
  WallTrimId,
} from '../types';

export interface StudioSceneStateEvent {
  level: RoomLevel;
  phase: RoomPhase;
  regions: RectRegion[];
  allValidRectangles: boolean;
  cutCount: number;
  actualArea: number;
  hintVisible: boolean;
}

export class StudioScene extends Phaser.Scene {
  public bus!: EventEmitter;

  private bgImage?: Phaser.GameObjects.Image;
  private boardContainer!: Phaser.GameObjects.Container;
  private shadowGfx!: Phaser.GameObjects.Graphics;
  private wallGfx!: Phaser.GameObjects.Graphics;
  private floorSprites: Phaser.GameObjects.Image[] = [];
  private gridGfx!: Phaser.GameObjects.Graphics;
  private regionGfx!: Phaser.GameObjects.Graphics;
  private hintGfx!: Phaser.GameObjects.Graphics;
  private cutGfx!: Phaser.GameObjects.Graphics;
  private previewGfx!: Phaser.GameObjects.Graphics;
  private tileContainer!: Phaser.GameObjects.Container;
  private overlayGfx!: Phaser.GameObjects.Graphics;
  private labelContainer!: Phaser.GameObjects.Container;
  private rulerContainer!: Phaser.GameObjects.Container;
  private particleContainer!: Phaser.GameObjects.Container;

  // Level & geometry state
  private level: RoomLevel = ROOM_LEVELS[0];
  private cells: CellCoord[] = [];
  private cellSet = new Set<string>();
  private gridW = 1;
  private gridH = 1;
  private perimeterRuns: PerimeterRun[] = [];
  private concaveCorners: CellCoord[] = [];

  private cuts: ChalkCut[] = [];
  private regions: RectRegion[] = [];
  private allValidRectangles = false;
  private phase: RoomPhase = 'slicing';
  private hintVisible = false;
  private usedHintThisRoom = false;

  // Equipped cosmetics
  private equippedTile: TileStyleId = 'terracotta';
  private equippedTrim: WallTrimId = 'sandstone';

  // Layout metrics
  private boardOriginX = 0;
  private boardOriginY = 0;
  private cellSize = 64;

  // Pointer hover/drag state
  private hoveredEdge: CutEdge | null = null;
  private dragStartWorld: { x: number; y: number } | null = null;
  private isGameActive = false;

  // Tile laying animation queue
  private layingTimers: Phaser.Time.TimerEvent[] = [];
  private sparkleParticles: Array<{
    go: Phaser.GameObjects.Arc;
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
  }> = [];
  private pulseTime = 0;

  constructor() {
    super({ key: 'StudioScene' });
  }

  public setEventBus(bus: EventEmitter): void {
    this.bus = bus;
  }

  public preload(): void {
    this.load.image('studio_bg', 'assets/backgrounds/studio_bg.png');
    this.load.image('floor_concrete', 'assets/sprites/floor_concrete.png');
    this.load.image('master_setter', 'assets/sprites/master_setter.png');
    for (const tile of TILE_SHOP_ITEMS) {
      this.load.image(tile.textureKey, tile.imagePath);
    }
  }

  public create(): void {
    this.layingTimers = [];
    this.sparkleParticles = [];
    this.floorSprites = [];
    this.hoveredEdge = null;
    this.dragStartWorld = null;

    this.bgImage = this.add.image(0, 0, 'studio_bg').setOrigin(0.5, 0.5).setDepth(0);

    this.boardContainer = this.add.container(0, 0).setDepth(5);
    this.shadowGfx = this.add.graphics();
    this.wallGfx = this.add.graphics();
    this.gridGfx = this.add.graphics();
    this.regionGfx = this.add.graphics();
    this.hintGfx = this.add.graphics();
    this.cutGfx = this.add.graphics();
    this.previewGfx = this.add.graphics();
    this.tileContainer = this.add.container(0, 0);
    this.overlayGfx = this.add.graphics();
    this.rulerContainer = this.add.container(0, 0);
    this.labelContainer = this.add.container(0, 0);
    this.particleContainer = this.add.container(0, 0);

    this.boardContainer.add([
      this.shadowGfx,
      this.wallGfx,
      this.gridGfx,
      this.regionGfx,
      this.tileContainer,
      this.hintGfx,
      this.cutGfx,
      this.previewGfx,
      this.overlayGfx,
      this.rulerContainer,
      this.labelContainer,
      this.particleContainer,
    ]);

    this.input.on('pointermove', this.onPointerMove, this);
    this.input.on('pointerdown', this.onPointerDown, this);
    this.input.on('pointerup', this.onPointerUp, this);

    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
      this.clearLayingTimers();
    });

    this.loadLevel(this.level, false);
    this.handleResize();
    this.bus?.emit('scene-ready');
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.pulseTime += dt;

    // Gentle pulse on Blueprint Hint or concave corner notches
    if (this.hintVisible && (this.phase === 'slicing' || this.phase === 'calculating')) {
      this.drawHintOverlay();
    }

    // Update sparkle/chalk particles
    for (let i = this.sparkleParticles.length - 1; i >= 0; i--) {
      const p = this.sparkleParticles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.go.destroy();
        this.sparkleParticles.splice(i, 1);
        continue;
      }
      p.go.x += p.vx * dt;
      p.go.y += p.vy * dt;
      p.vy += 80 * dt;
      const t = 1 - p.life / p.maxLife;
      p.go.setAlpha(t);
      p.go.setScale(0.5 + 0.7 * t);
    }
  }

  public setGameActive(active: boolean): void {
    this.isGameActive = active;
  }

  public setCosmetics(tile: TileStyleId, trim: WallTrimId): void {
    this.equippedTile = tile;
    this.equippedTrim = trim;
    if (this.wallGfx) {
      this.redrawBoardVisuals();
    }
  }

  public loadLevel(level: RoomLevel, emitState = true): void {
    this.clearLayingTimers();
    this.level = level;
    const parsed = parseLevelCells(level);
    this.cells = parsed.cells;
    this.cellSet = parsed.cellSet;
    this.gridW = parsed.gridW;
    this.gridH = parsed.gridH;
    this.perimeterRuns = computePerimeterRuns(this.cells, this.cellSet, this.gridW, this.gridH);
    this.concaveCorners = findConcaveCorners(this.cellSet, this.gridW, this.gridH);

    this.cuts = [];
    this.hintVisible = false;
    this.usedHintThisRoom = false;
    this.phase = 'slicing';
    this.hoveredEdge = null;

    this.tileContainer.removeAll(true);
    this.overlayGfx.clear();

    this.recomputeRegions();
    this.handleResize();

    if (emitState) {
      this.emitState();
    }
  }

  public undoCut(): void {
    if (this.phase === 'laying' || this.cuts.length === 0) return;
    if (this.phase === 'inspected') {
      this.resetInspectionVisuals();
    }
    this.cuts.pop();
    this.recomputeRegions();
    this.redrawDynamicLayers();
    this.bus?.emit('sfx', 'erase');
    this.emitState();
  }

  public clearCuts(): void {
    if (this.phase === 'laying') return;
    if (this.phase === 'inspected') {
      this.resetInspectionVisuals();
    }
    if (this.cuts.length === 0) return;
    this.cuts = [];
    this.recomputeRegions();
    this.redrawDynamicLayers();
    this.bus?.emit('sfx', 'erase');
    this.emitState();
  }

  public toggleHint(): boolean {
    if (this.phase === 'laying') return this.hintVisible;
    this.hintVisible = !this.hintVisible;
    if (this.hintVisible) {
      this.usedHintThisRoom = true;
    }
    this.drawHintOverlay();
    this.bus?.emit('sfx', 'click');
    this.emitState();
    return this.hintVisible;
  }

  /** Helper for deterministic playtesting / quick hint application */
  public applyHintCuts(): void {
    if (this.phase === 'laying') return;
    this.cuts = [];
    for (const seed of this.level.hintSeeds) {
      const expanded = expandCutLine(seed, this.cellSet, this.cuts);
      if (expanded.length > 0) {
        this.cuts.push({
          id: `cut_hint_${this.cuts.length}`,
          orientation: seed.orientation,
          edges: expanded,
        });
      }
    }
    this.recomputeRegions();
    this.redrawDynamicLayers();
    this.emitState();
  }

  public resetInspectionVisuals(): void {
    this.clearLayingTimers();
    this.tileContainer.removeAll(true);
    this.overlayGfx.clear();
    this.phase = this.allValidRectangles ? 'calculating' : 'slicing';
    this.redrawDynamicLayers();
    this.emitState();
  }

  public getStateSnapshot(): {
    level: RoomLevel;
    phase: RoomPhase;
    actualArea: number;
    allValidRectangles: boolean;
    regions: RectRegion[];
  } {
    return {
      level: this.level,
      phase: this.phase,
      actualArea: this.cells.length,
      allValidRectangles: this.allValidRectangles,
      regions: this.regions,
    };
  }

  public layTilesAndInspect(
    orderedCount: number,
    alreadyCompleted: boolean,
    onComplete: (result: InspectionResult) => void
  ): void {
    if (this.phase === 'laying') return;
    this.clearLayingTimers();
    this.tileContainer.removeAll(true);
    this.overlayGfx.clear();
    this.hoveredEdge = null;
    this.previewGfx.clear();

    this.phase = 'laying';
    this.emitState();

    // Order cells by region (A, then B, then C...) for educational clarity
    const orderedCells: CellCoord[] = [];
    for (const reg of this.regions) {
      const sorted = [...reg.cells].sort((a, b) => (a.y !== b.y ? a.y - b.y : a.x - b.x));
      orderedCells.push(...sorted);
    }

    const actualArea = orderedCells.length;
    const tilesToLayOnFloor = Math.min(orderedCount, actualArea);
    const surplusCount = Math.max(0, orderedCount - actualArea);
    const tileTexKey =
      TILE_SHOP_ITEMS.find((t) => t.id === this.equippedTile)?.textureKey ?? 'tile_terracotta';

    const stepMs = Math.max(18, Math.min(48, Math.floor(950 / Math.max(1, tilesToLayOnFloor + surplusCount))));

    // 1. Lay tiles onto floor cells
    for (let i = 0; i < tilesToLayOnFloor; i++) {
      const cell = orderedCells[i];
      const timer = this.time.delayedCall(i * stepMs, () => {
        const cx = (cell.x + 0.5) * this.cellSize;
        const cy = (cell.y + 0.5) * this.cellSize;
        const tileImg = this.add.image(cx, cy - 12, tileTexKey);
        const targetScale = (this.cellSize - 2) / 256;
        tileImg.setScale(targetScale * 1.18).setAlpha(0.2);
        this.tileContainer.add(tileImg);

        this.tweens.add({
          targets: tileImg,
          y: cy,
          scale: targetScale,
          alpha: 1,
          duration: 150,
          ease: 'Back.easeOut',
        });

        if (i % 2 === 0 || tilesToLayOnFloor <= 12) {
          this.bus?.emit('sfx', 'tileClack', 0.92 + (i % 5) * 0.04);
        }
      });
      this.layingTimers.push(timer);
    }

    // 2. If over-ordered, stack wasted surplus tiles beside the floorplan
    const surplusStartDelay = tilesToLayOnFloor * stepMs + 120;
    const maxVisibleSurplus = Math.min(surplusCount, 12);
    for (let s = 0; s < maxVisibleSurplus; s++) {
      const timer = this.time.delayedCall(surplusStartDelay + s * 45, () => {
        const stackX = this.gridW * this.cellSize + this.cellSize * 0.65 + (s % 2) * 10;
        const stackY = this.gridH * this.cellSize * 0.5 + 24 - s * 7;
        const tileImg = this.add.image(stackX, stackY - 24, tileTexKey);
        const targetScale = (this.cellSize * 0.72) / 256;
        tileImg.setScale(targetScale).setRotation(((s % 3) - 1) * 0.14).setTint(0xffb4a2);
        this.tileContainer.add(tileImg);

        this.tweens.add({
          targets: tileImg,
          y: stackY,
          duration: 140,
          ease: 'Bounce.easeOut',
        });
        this.bus?.emit('sfx', 'tileClack', 0.78);
      });
      this.layingTimers.push(timer);
    }

    // 3. Final inspection verdict
    const finishDelay =
      surplusCount > 0
        ? surplusStartDelay + maxVisibleSurplus * 45 + 240
        : tilesToLayOnFloor * stepMs + 260;

    const endTimer = this.time.delayedCall(finishDelay, () => {
      this.phase = 'inspected';
      const diff = orderedCount - actualArea;
      const passed = diff === 0;

      if (passed) {
        this.spawnCelebrationSparkles();
        this.bus?.emit('sfx', 'pass');
      } else if (diff < 0) {
        // Highlight bare concrete cells
        this.overlayGfx.clear();
        this.overlayGfx.lineStyle(3.5, 0xd6362b, 0.95);
        this.overlayGfx.fillStyle(0xd6362b, 0.22);
        for (let i = tilesToLayOnFloor; i < actualArea; i++) {
          const c = orderedCells[i];
          this.overlayGfx.fillRect(
            c.x * this.cellSize + 3,
            c.y * this.cellSize + 3,
            this.cellSize - 6,
            this.cellSize - 6
          );
          this.overlayGfx.strokeRect(
            c.x * this.cellSize + 3,
            c.y * this.cellSize + 3,
            this.cellSize - 6,
            this.cellSize - 6
          );
        }
        this.bus?.emit('sfx', 'fail');
      } else {
        // Highlight wasted surplus box
        this.overlayGfx.clear();
        this.overlayGfx.lineStyle(3, 0xd6362b, 0.95);
        this.overlayGfx.strokeRoundedRect(
          this.gridW * this.cellSize + 6,
          this.gridH * this.cellSize * 0.5 - 68,
          this.cellSize * 1.25,
          120,
          10
        );
        this.bus?.emit('sfx', 'fail');
      }

      const baseCoins = this.level.rewardCoins;
      const bonus = !this.usedHintThisRoom ? 10 : 0;
      const coinsEarned = passed
        ? alreadyCompleted
          ? Math.max(10, Math.floor(baseCoins * 0.35))
          : baseCoins + bonus
        : 0;

      this.emitState();
      onComplete({
        passed,
        ordered: orderedCount,
        actual: actualArea,
        diff,
        coinsEarned,
        usedHint: this.usedHintThisRoom,
        firstClear: passed && !alreadyCompleted,
      });
    });
    this.layingTimers.push(endTimer);
  }

  private clearLayingTimers(): void {
    for (const t of this.layingTimers) {
      t.remove(false);
    }
    this.layingTimers = [];
  }

  private handleResize(): void {
    if (!this.scale) return;
    const width = this.scale.width;
    const height = this.scale.height;

    // Cover-scale Mediterranean studio drafting background
    if (this.bgImage) {
      this.bgImage.setPosition(width / 2, height / 2);
      const scaleX = width / this.bgImage.width;
      const scaleY = height / this.bgImage.height;
      this.bgImage.setScale(Math.max(scaleX, scaleY));
    }

    // Reserve right panel width for Order Tray and top/bottom safe zones
    const rightReserve = width < 700 ? 245 : height < 460 ? 268 : 316;
    const topReserve = height < 460 ? 78 : 106;
    const bottomReserve = height < 460 ? 58 : 76;
    const leftReserve = 28;
    const rulerMargin = 42;

    const availW = Math.max(180, width - rightReserve - leftReserve - rulerMargin * 2);
    const availH = Math.max(160, height - topReserve - bottomReserve - rulerMargin * 2);

    this.cellSize = Math.floor(Math.min(availW / this.gridW, availH / this.gridH, 76));
    this.cellSize = Math.max(28, this.cellSize);

    const boardPixelW = this.gridW * this.cellSize;
    const boardPixelH = this.gridH * this.cellSize;

    const playCenterX = leftReserve + (width - rightReserve - leftReserve) / 2;
    const playCenterY = topReserve + (height - topReserve - bottomReserve) / 2;

    this.boardOriginX = Math.round(playCenterX - boardPixelW / 2);
    this.boardOriginY = Math.round(playCenterY - boardPixelH / 2);

    this.boardContainer.setPosition(this.boardOriginX, this.boardOriginY);
    this.redrawBoardVisuals();
  }

  private redrawBoardVisuals(): void {
    // Rebuild concrete floor sprites at current cellSize
    for (const spr of this.floorSprites) {
      spr.destroy();
    }
    this.floorSprites = [];

    const cs = this.cellSize;
    const trim = TRIM_SHOP_ITEMS.find((t) => t.id === this.equippedTrim) ?? TRIM_SHOP_ITEMS[0];

    // 1. Soft architectural drop shadow under room footprint
    this.shadowGfx.clear();
    this.shadowGfx.fillStyle(0x2b2118, 0.24);
    for (const c of this.cells) {
      this.shadowGfx.fillRoundedRect(c.x * cs - 4, c.y * cs + 6, cs + 14, cs + 10, 6);
    }

    // 2. Outer architectural Wall Trim border
    this.wallGfx.clear();
    const wallPad = Math.max(8, Math.round(cs * 0.16));
    this.wallGfx.fillStyle(trim.outerColor, 1);
    for (const c of this.cells) {
      this.wallGfx.fillRoundedRect(
        c.x * cs - wallPad,
        c.y * cs - wallPad,
        cs + wallPad * 2,
        cs + wallPad * 2,
        5
      );
    }
    const innerPad = Math.max(4, Math.round(wallPad * 0.58));
    this.wallGfx.fillStyle(trim.innerColor, 1);
    for (const c of this.cells) {
      this.wallGfx.fillRect(
        c.x * cs - innerPad,
        c.y * cs - innerPad,
        cs + innerPad * 2,
        cs + innerPad * 2
      );
    }
    // Decorative trim accent line along outer perimeter
    this.wallGfx.lineStyle(2, trim.accentColor, 0.9);
    for (const run of this.perimeterRuns) {
      const offset = innerPad * 0.55;
      if (run.side === 'top') {
        this.wallGfx.lineBetween(
          run.x1 * cs - offset,
          run.y1 * cs - offset,
          run.x2 * cs + offset,
          run.y2 * cs - offset
        );
      } else if (run.side === 'bottom') {
        this.wallGfx.lineBetween(
          run.x1 * cs - offset,
          run.y1 * cs + offset,
          run.x2 * cs + offset,
          run.y2 * cs + offset
        );
      } else if (run.side === 'left') {
        this.wallGfx.lineBetween(
          run.x1 * cs - offset,
          run.y1 * cs - offset,
          run.x2 * cs - offset,
          run.y2 * cs + offset
        );
      } else {
        this.wallGfx.lineBetween(
          run.x1 * cs + offset,
          run.y1 * cs - offset,
          run.x2 * cs + offset,
          run.y2 * cs + offset
        );
      }
    }

    // 3. Bare concrete subfloor sprites on each cell
    const floorScale = cs / 256;
    for (const c of this.cells) {
      const img = this.add.image((c.x + 0.5) * cs, (c.y + 0.5) * cs, 'floor_concrete');
      img.setScale(floorScale);
      this.boardContainer.addAt(img, 2); // right above wallGfx, below gridGfx
      this.floorSprites.push(img);
    }

    // 4. Crisp architectural 1x1 unit grid lines
    this.gridGfx.clear();
    this.gridGfx.lineStyle(1.5, 0x3b5878, 0.35);
    for (const c of this.cells) {
      this.gridGfx.strokeRect(c.x * cs, c.y * cs, cs, cs);
    }
    // Outer inner-wall crisp ink line
    this.gridGfx.lineStyle(2.5, 0x2b2118, 0.78);
    for (const run of this.perimeterRuns) {
      this.gridGfx.lineBetween(run.x1 * cs, run.y1 * cs, run.x2 * cs, run.y2 * cs);
    }

    // 5. Snap Ruler dimension badges along outer walls
    this.drawSnapRulers();

    // 6. Dynamic layers (regions, cuts, hints)
    this.redrawDynamicLayers();
  }

  private drawSnapRulers(): void {
    this.rulerContainer.removeAll(true);
    const cs = this.cellSize;
    const wallPad = Math.max(8, Math.round(cs * 0.16));
    const offset = wallPad + 16;

    const gfx = this.add.graphics();
    gfx.lineStyle(2, 0x8b6844, 0.85);
    this.rulerContainer.add(gfx);

    for (const run of this.perimeterRuns) {
      let lx = 0;
      let ly = 0;
      if (run.side === 'top') {
        const y = run.y1 * cs - offset;
        gfx.lineBetween(run.x1 * cs + 4, y, run.x2 * cs - 4, y);
        gfx.lineBetween(run.x1 * cs + 4, y - 4, run.x1 * cs + 4, y + 4);
        gfx.lineBetween(run.x2 * cs - 4, y - 4, run.x2 * cs - 4, y + 4);
        lx = ((run.x1 + run.x2) / 2) * cs;
        ly = y;
      } else if (run.side === 'bottom') {
        const y = run.y1 * cs + offset;
        gfx.lineBetween(run.x1 * cs + 4, y, run.x2 * cs - 4, y);
        gfx.lineBetween(run.x1 * cs + 4, y - 4, run.x1 * cs + 4, y + 4);
        gfx.lineBetween(run.x2 * cs - 4, y - 4, run.x2 * cs - 4, y + 4);
        lx = ((run.x1 + run.x2) / 2) * cs;
        ly = y;
      } else if (run.side === 'left') {
        const x = run.x1 * cs - offset;
        gfx.lineBetween(x, run.y1 * cs + 4, x, run.y2 * cs - 4);
        gfx.lineBetween(x - 4, run.y1 * cs + 4, x + 4, run.y1 * cs + 4);
        gfx.lineBetween(x - 4, run.y2 * cs - 4, x + 4, run.y2 * cs - 4);
        lx = x;
        ly = ((run.y1 + run.y2) / 2) * cs;
      } else {
        const x = run.x1 * cs + offset;
        gfx.lineBetween(x, run.y1 * cs + 4, x, run.y2 * cs - 4);
        gfx.lineBetween(x - 4, run.y1 * cs + 4, x + 4, run.y1 * cs + 4);
        gfx.lineBetween(x - 4, run.y2 * cs - 4, x + 4, run.y2 * cs - 4);
        lx = x;
        ly = ((run.y1 + run.y2) / 2) * cs;
      }

      const pill = this.add.circle(lx, ly, 12, 0xfbf3e4, 1);
      pill.setStrokeStyle(2, 0x8b6844, 1);
      const txt = this.add
        .text(lx, ly, String(run.length), {
          fontFamily: 'VarelaUI, sans-serif',
          fontSize: '13px',
          fontStyle: 'bold',
          color: '#2b2118',
        })
        .setOrigin(0.5, 0.5);
      this.rulerContainer.add([pill, txt]);
    }
  }

  private redrawDynamicLayers(): void {
    const cs = this.cellSize;
    this.regionGfx.clear();
    this.cutGfx.clear();
    this.labelContainer.removeAll(true);

    // 1. Subtle tinted rectangle highlights when all regions are valid rectangles
    if (this.allValidRectangles && this.phase !== 'inspected') {
      for (const reg of this.regions) {
        this.regionGfx.fillStyle(reg.colorHex, 0.22);
        this.regionGfx.fillRect(reg.x * cs + 1, reg.y * cs + 1, reg.w * cs - 2, reg.h * cs - 2);
        this.regionGfx.lineStyle(2.5, reg.colorHex, 0.72);
        this.regionGfx.strokeRect(reg.x * cs + 2, reg.y * cs + 2, reg.w * cs - 4, reg.h * cs - 4);

        // Floating dimension badge centered in each rectangle
        const cx = (reg.x + reg.w / 2) * cs;
        const cy = (reg.y + reg.h / 2) * cs;
        const badgeText = `${reg.label}: ${reg.w} × ${reg.h}`;
        const labelTxt = this.add
          .text(cx, cy, badgeText, {
            fontFamily: 'VarelaUI, sans-serif',
            fontSize: cs < 42 ? '12px' : '15px',
            fontStyle: 'bold',
            color: '#fffaf0',
          })
          .setOrigin(0.5, 0.5);

        const padX = 9;
        const padY = 5;
        const bg = this.add.graphics();
        bg.fillStyle(reg.colorHex, 0.94);
        bg.lineStyle(2, 0xfffaf0, 0.92);
        bg.fillRoundedRect(
          cx - labelTxt.width / 2 - padX,
          cy - labelTxt.height / 2 - padY,
          labelTxt.width + padX * 2,
          labelTxt.height + padY * 2,
          8
        );
        bg.strokeRoundedRect(
          cx - labelTxt.width / 2 - padX,
          cy - labelTxt.height / 2 - padY,
          labelTxt.width + padX * 2,
          labelTxt.height + padY * 2,
          8
        );
        this.labelContainer.add([bg, labelTxt]);
      }
    }

    // 2. Concave inner corner chalk-notch dots (helpful visual cue during slicing)
    if (!this.allValidRectangles && this.phase === 'slicing') {
      this.regionGfx.fillStyle(0xd99b26, 0.9);
      this.regionGfx.lineStyle(2, 0x2b2118, 0.8);
      for (const corner of this.concaveCorners) {
        this.regionGfx.fillCircle(corner.x * cs, corner.y * cs, 5.5);
        this.regionGfx.strokeCircle(corner.x * cs, corner.y * cs, 5.5);
      }
    }

    // 3. Active Chalk Divider cuts (crisp hand-drawn chalk lines)
    for (const cut of this.cuts) {
      this.drawChalkSegmentList(this.cutGfx, cut.edges, 0xfffaf0, 0x1e4e8c, 5.5, 1.0);
    }

    // 4. Blueprint Ghost hint overlay
    this.drawHintOverlay();
  }

  private drawHintOverlay(): void {
    this.hintGfx.clear();
    if (!this.hintVisible || this.phase === 'laying' || this.phase === 'inspected') return;

    const cs = this.cellSize;
    const alpha = 0.55 + 0.35 * Math.sin(this.pulseTime * 4.5);
    this.hintGfx.lineStyle(4, 0x1d9bf0, alpha);

    for (const seed of this.level.hintSeeds) {
      const edges = expandCutLine(seed, this.cellSet, []);
      for (const e of edges) {
        if (e.orientation === 'v') {
          const x = e.x * cs;
          const y1 = e.y * cs + 4;
          const y2 = (e.y + 1) * cs - 4;
          this.drawDashedLine(this.hintGfx, x, y1, x, y2, 7, 5);
        } else {
          const y = e.y * cs;
          const x1 = e.x * cs + 4;
          const x2 = (e.x + 1) * cs - 4;
          this.drawDashedLine(this.hintGfx, x1, y, x2, y, 7, 5);
        }
      }
    }
  }

  private drawChalkSegmentList(
    gfx: Phaser.GameObjects.Graphics,
    edges: CutEdge[],
    coreColor: number,
    outlineColor: number,
    thickness: number,
    alpha: number
  ): void {
    const cs = this.cellSize;
    // Outer ink/cobalt halo so white chalk pops on pale concrete
    gfx.lineStyle(thickness + 3, outlineColor, alpha * 0.72);
    for (const e of edges) {
      if (e.orientation === 'v') {
        gfx.lineBetween(e.x * cs, e.y * cs, e.x * cs, (e.y + 1) * cs);
      } else {
        gfx.lineBetween(e.x * cs, e.y * cs, (e.x + 1) * cs, e.y * cs);
      }
    }
    // Inner chalk core
    gfx.lineStyle(thickness, coreColor, alpha);
    for (const e of edges) {
      if (e.orientation === 'v') {
        gfx.lineBetween(e.x * cs, e.y * cs, e.x * cs, (e.y + 1) * cs);
      } else {
        gfx.lineBetween(e.x * cs, e.y * cs, (e.x + 1) * cs, e.y * cs);
      }
    }
  }

  private drawDashedLine(
    gfx: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    dashLen: number,
    gapLen: number
  ): void {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    if (dist <= 0) return;
    const ux = dx / dist;
    const uy = dy / dist;
    let d = 0;
    while (d < dist) {
      const segEnd = Math.min(d + dashLen, dist);
      gfx.lineBetween(x1 + ux * d, y1 + uy * d, x1 + ux * segEnd, y1 + uy * segEnd);
      d += dashLen + gapLen;
    }
  }

  private pickNearestInteriorEdge(worldX: number, worldY: number): CutEdge | null {
    const lx = worldX - this.boardOriginX;
    const ly = worldY - this.boardOriginY;
    const cs = this.cellSize;

    const gx = lx / cs;
    const gy = ly / cs;

    if (gx < -0.2 || gy < -0.2 || gx > this.gridW + 0.2 || gy > this.gridH + 0.2) {
      return null;
    }

    const nearestCol = Math.round(gx);
    const nearestRow = Math.round(gy);
    const cellX = Math.floor(gx);
    const cellY = Math.floor(gy);

    const distV = Math.abs(gx - nearestCol);
    const distH = Math.abs(gy - nearestRow);
    const maxDist = 0.36;

    const candV: CutEdge = { orientation: 'v', x: nearestCol, y: cellY };
    const candH: CutEdge = { orientation: 'h', x: cellX, y: nearestRow };

    const vValid = distV <= maxDist && isValidInteriorEdge(candV, this.cellSet);
    const hValid = distH <= maxDist && isValidInteriorEdge(candH, this.cellSet);

    if (vValid && hValid) {
      return distV <= distH ? candV : candH;
    }
    if (vValid) return candV;
    if (hValid) return candH;
    return null;
  }

  private onPointerMove(pointer: Phaser.Input.Pointer): void {
    if (!this.isGameActive || this.phase === 'laying' || this.phase === 'inspected') {
      this.previewGfx.clear();
      return;
    }

    const edge = this.pickNearestInteriorEdge(pointer.x, pointer.y);
    this.hoveredEdge = edge;
    this.previewGfx.clear();

    if (!edge) return;

    const existingCut = this.findCutContainingEdge(edge);
    if (existingCut) {
      // Hovering over an existing cut highlights it in warm coral to signal click-to-remove
      this.drawChalkSegmentList(this.previewGfx, existingCut.edges, 0xffd2c2, 0xc85a32, 6, 0.9);
      return;
    }

    const previewEdges = expandCutLine(edge, this.cellSet, this.cuts);
    if (previewEdges.length > 0) {
      this.drawChalkSegmentList(this.previewGfx, previewEdges, 0xfff8d6, 0xd99b26, 4.5, 0.72);
    }
  }

  private onPointerDown(pointer: Phaser.Input.Pointer): void {
    if (!this.isGameActive || this.phase === 'laying' || this.phase === 'inspected') return;
    this.dragStartWorld = { x: pointer.x, y: pointer.y };
  }

  private onPointerUp(pointer: Phaser.Input.Pointer): void {
    if (!this.isGameActive || this.phase === 'laying' || this.phase === 'inspected') {
      this.dragStartWorld = null;
      return;
    }

    // Use midpoint of drag if player dragged along a gridline, else click point
    let sampleX = pointer.x;
    let sampleY = pointer.y;
    if (this.dragStartWorld) {
      const dragDist = Math.hypot(
        pointer.x - this.dragStartWorld.x,
        pointer.y - this.dragStartWorld.y
      );
      if (dragDist > 12) {
        sampleX = (pointer.x + this.dragStartWorld.x) / 2;
        sampleY = (pointer.y + this.dragStartWorld.y) / 2;
      }
    }
    this.dragStartWorld = null;

    const edge = this.pickNearestInteriorEdge(sampleX, sampleY) ?? this.hoveredEdge;
    if (!edge) return;

    const existingIdx = this.cuts.findIndex((c) =>
      c.edges.some((e) => edgeKey(e) === edgeKey(edge))
    );

    if (existingIdx >= 0) {
      this.cuts.splice(existingIdx, 1);
      this.bus?.emit('sfx', 'erase');
    } else {
      const expanded = expandCutLine(edge, this.cellSet, this.cuts);
      if (expanded.length === 0) return;
      this.cuts.push({
        id: `cut_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        orientation: edge.orientation,
        edges: expanded,
      });
      this.spawnChalkDust(expanded);
      this.bus?.emit('sfx', 'chalk');
    }

    this.previewGfx.clear();
    this.recomputeRegions();
    this.redrawDynamicLayers();
    this.emitState();
  }

  private findCutContainingEdge(edge: CutEdge): ChalkCut | undefined {
    const key = edgeKey(edge);
    return this.cuts.find((c) => c.edges.some((e) => edgeKey(e) === key));
  }

  private recomputeRegions(): void {
    const result = decomposeRegions(this.cells, this.cellSet, this.cuts);
    this.regions = result.regions;
    this.allValidRectangles = result.allValidRectangles;
    if (this.phase !== 'laying' && this.phase !== 'inspected') {
      this.phase = this.allValidRectangles ? 'calculating' : 'slicing';
    }
  }

  private spawnChalkDust(edges: CutEdge[]): void {
    const cs = this.cellSize;
    for (const e of edges) {
      const cx = e.orientation === 'v' ? e.x * cs : (e.x + 0.5) * cs;
      const cy = e.orientation === 'v' ? (e.y + 0.5) * cs : e.y * cs;
      for (let i = 0; i < 3; i++) {
        const dot = this.add.circle(
          cx + Phaser.Math.Between(-6, 6),
          cy + Phaser.Math.Between(-6, 6),
          Phaser.Math.Between(2, 4),
          0xfffaf0,
          0.9
        );
        this.particleContainer.add(dot);
        this.sparkleParticles.push({
          go: dot,
          vx: Phaser.Math.Between(-35, 35),
          vy: Phaser.Math.Between(-45, -10),
          life: 0,
          maxLife: 0.45,
        });
      }
    }
  }

  private spawnCelebrationSparkles(): void {
    const cs = this.cellSize;
    const colors = [0xf6cf65, 0xfffaf0, 0x2e72c4, 0xd96b43];
    for (let i = 0; i < 28; i++) {
      const cell = this.cells[i % this.cells.length];
      const cx = (cell.x + Math.random()) * cs;
      const cy = (cell.y + Math.random()) * cs;
      const star = this.add.circle(cx, cy, Phaser.Math.Between(3, 6), colors[i % colors.length], 1);
      this.particleContainer.add(star);
      this.sparkleParticles.push({
        go: star,
        vx: Phaser.Math.Between(-75, 75),
        vy: Phaser.Math.Between(-120, -35),
        life: 0,
        maxLife: 0.9 + Math.random() * 0.4,
      });
    }
  }

  private emitState(): void {
    const payload: StudioSceneStateEvent = {
      level: this.level,
      phase: this.phase,
      regions: this.regions,
      allValidRectangles: this.allValidRectangles,
      cutCount: this.cuts.length,
      actualArea: this.cells.length,
      hintVisible: this.hintVisible,
    };
    this.bus?.emit('studio-state', payload);
  }
}
