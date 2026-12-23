import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import { nauticalAudio } from '../audio';
import { GRID_MAX, HANDCRAFTED_VOYAGES, getUpgradeCost, getVoyage } from '../voyages';
import type {
  GameStateSnapshot,
  GridPoint,
  ScreenMode,
  ToastMessage,
  UpgradeKey,
  UpgradeLevels,
  VoyageDef,
} from '../types';

interface GridLayout {
  deskX: number;
  deskY: number;
  deskW: number;
  deskH: number;
  originX: number; // pixel x of (0, 0)
  originY: number; // pixel y of (0, 0)
  cellSize: number;
  gridSpan: number;
}

interface SquallCloud {
  sprite: Phaser.GameObjects.Image;
  gx: number;
  gy: number;
  vx: number;
  vy: number;
  baseScale: number;
}

interface WakeDot {
  x: number;
  y: number;
  life: number;
  maxLife: number;
  radius: number;
}

interface RippleRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: number;
}

interface SpinRose {
  sprite: Phaser.GameObjects.Image;
  gx: number;
  gy: number;
  age: number;
  burstDuration: number;
}

interface FloatingLabel {
  text: Phaser.GameObjects.Text;
  vy: number;
  age: number;
  maxAge: number;
}

export class ChartScene extends Phaser.Scene {
  public readonly bus = new EventEmitter();

  private screenMode: ScreenMode = 'title';
  private score = 0;
  private salvage = 0;
  private lives = 3;
  private maxLives = 3;
  private voyageIndex = 0;
  private currentVoyage: VoyageDef = getVoyage(0);
  private plottedPoints: GridPoint[] = [];
  private cursor: GridPoint = { x: 0, y: 0 };
  private islandsCharted = 0;
  private attempts = 0;
  private correctPlots = 0;
  private streak = 0;
  private upgrades: UpgradeLevels = { spyglass: 0, hull: 0, sails: 0 };

  // Layout
  private layout: GridLayout = {
    deskX: 20,
    deskY: 60,
    deskW: 600,
    deskH: 600,
    originX: 90,
    originY: 590,
    cellSize: 48,
    gridSpan: 480,
  };

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private deskGraphics!: Phaser.GameObjects.Graphics;
  private islandGraphics!: Phaser.GameObjects.Graphics;
  private gridGraphics!: Phaser.GameObjects.Graphics;
  private pathGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;
  private decorCompass!: Phaser.GameObjects.Image;
  private schooner!: Phaser.GameObjects.Image;

  private axisLabels: Phaser.GameObjects.Text[] = [];
  private axisTitles: Phaser.GameObjects.Text[] = [];
  private pathCalloutX!: Phaser.GameObjects.Text;
  private pathCalloutY!: Phaser.GameObjects.Text;
  private islandBanner!: Phaser.GameObjects.Text;

  private buoySprites: { sprite: Phaser.GameObjects.Image; gx: number; gy: number }[] = [];
  private spinRoses: SpinRose[] = [];
  private shoalSprites: { sprite: Phaser.GameObjects.Image; gx: number; gy: number }[] = [];
  private relicSprite: Phaser.GameObjects.Image | null = null;
  private squallClouds: SquallCloud[] = [];
  private wakeDots: WakeDot[] = [];
  private ripples: RippleRing[] = [];
  private floatingLabels: FloatingLabel[] = [];

  // Schooner movement (in grid coordinates for clean resize independence!)
  private shipGridX = 0;
  private shipGridY = 0;
  private shipAngle = 0; // radians, 0 = East (right)
  private sailingWaypoints: GridPoint[] = [];
  private isSailing = false;
  private pendingArrivalCallback: (() => void) | null = null;
  private wakeEmitTimer = 0;
  private bobTime = 0;
  private titleCruiseAngle = 0;

  // Input / Gamepad
  private keyCooldown = 0;
  private gamepadDropLatch = false;
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyW?: Phaser.Input.Keyboard.Key;
  private keyA?: Phaser.Input.Keyboard.Key;
  private keyS?: Phaser.Input.Keyboard.Key;
  private keyD?: Phaser.Input.Keyboard.Key;
  private keySpace?: Phaser.Input.Keyboard.Key;
  private keyEnter?: Phaser.Input.Keyboard.Key;
  private keyR?: Phaser.Input.Keyboard.Key;
  private keyM?: Phaser.Input.Keyboard.Key;

  private _isReady = false;
  private _voyageRevealTimer = 0;
  private _voyageRevealPending = false;
  private _damageFlashTimer = 0;

  constructor() {
    super({ key: 'ChartScene' });
  }

  preload(): void {
    this.load.image('parchment_sea', 'assets/backgrounds/parchment_sea.png');
    this.load.image('schooner', 'assets/sprites/schooner.png');
    this.load.image('compass_rose', 'assets/sprites/compass_rose.png');
    this.load.image('sonar_buoy', 'assets/sprites/sonar_buoy.png');
    this.load.image('rocky_shoals', 'assets/sprites/rocky_shoals.png');
    this.load.image('treasure_relic', 'assets/sprites/treasure_relic.png');
    this.load.image('squall_cloud', 'assets/sprites/squall_cloud.png');
  }

  create(): void {
    // Reset singleton state cleanly
    this.screenMode = 'title';
    this.score = 0;
    this.salvage = 0;
    this.lives = 3;
    this.maxLives = 3;
    this.voyageIndex = 0;
    this.currentVoyage = getVoyage(0);
    this.plottedPoints = [];
    this.cursor = { x: 0, y: 0 };
    this.islandsCharted = 0;
    this.attempts = 0;
    this.correctPlots = 0;
    this.streak = 0;
    this.upgrades = { spyglass: 0, hull: 0, sails: 0 };
    this.shipGridX = 0;
    this.shipGridY = 0;
    this.shipAngle = 0;
    this.sailingWaypoints = [];
    this.isSailing = false;
    this.pendingArrivalCallback = null;
    this._voyageRevealPending = false;
    this._voyageRevealTimer = 0;
    this._damageFlashTimer = 0;

    this.axisLabels = [];
    this.axisTitles = [];
    this.buoySprites = [];
    this.spinRoses = [];
    this.shoalSprites = [];
    this.relicSprite = null;
    this.squallClouds = [];
    this.wakeDots = [];
    this.ripples = [];
    this.floatingLabels = [];

    // Background parchment sea
    this.bgImage = this.add.image(0, 0, 'parchment_sea').setOrigin(0.5, 0.5).setDepth(0);

    // Brass desk frame & grid layers
    this.deskGraphics = this.add.graphics().setDepth(2);
    this.islandGraphics = this.add.graphics().setDepth(4);
    this.gridGraphics = this.add.graphics().setDepth(6);
    this.pathGraphics = this.add.graphics().setDepth(12);
    this.fxGraphics = this.add.graphics().setDepth(14);

    // Decorative corner compass rose on the parchment chart
    this.decorCompass = this.add
      .image(0, 0, 'compass_rose')
      .setOrigin(0.5, 0.5)
      .setAlpha(0.28)
      .setDepth(3);

    // Dynamic path callouts
    const calloutStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#fff6e0',
      backgroundColor: 'rgba(20, 34, 42, 0.88)',
      padding: { left: 5, right: 5, top: 2, bottom: 2 },
    };
    this.pathCalloutX = this.add.text(0, 0, '', calloutStyle).setOrigin(0.5, 0.5).setDepth(16).setVisible(false);
    this.pathCalloutY = this.add.text(0, 0, '', calloutStyle).setOrigin(0.5, 0.5).setDepth(16).setVisible(false);

    this.islandBanner = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#f9e7b2',
        stroke: '#16242b',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(24)
      .setVisible(false);

    // Survey Schooner
    this.schooner = this.add.image(0, 0, 'schooner').setOrigin(0.5, 0.5).setDepth(18);

    // Build axis labels 0..GRID_MAX
    this.createAxisLabels();

    // Input setup
    this.setupInputs();

    // Compute initial layout & draw
    this.handleResize(this.scale.width, this.scale.height);
    this.scale.on('resize', this.onScaleResize, this);
    this.events.once('shutdown', this.onShutdown, this);

    this._isReady = true;
    this.bus.emit('ready');
    this.emitState();
  }

  private onScaleResize(gameSize: Phaser.Structs.Size): void {
    this.handleResize(gameSize.width, gameSize.height);
  }

  private onShutdown(): void {
    this.scale.off('resize', this.onScaleResize, this);
    this.input.off('pointerdown', this.onPointerDown, this);
  }

  private createAxisLabels(): void {
    const numStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'SpaceMono, monospace',
      fontSize: '13px',
      fontStyle: 'bold',
      color: '#2b1d12',
    };
    // 1..10 on X-axis (10 labels) and 1..10 on Y-axis (10 labels) -> origin labeled as (0,0)
    for (let i = 1; i <= GRID_MAX; i++) {
      const tx = this.add.text(0, 0, `${i}`, numStyle).setOrigin(0.5, 0).setDepth(9);
      tx.setData('axis', 'x');
      tx.setData('val', i);
      this.axisLabels.push(tx);
    }
    for (let j = 1; j <= GRID_MAX; j++) {
      const ty = this.add.text(0, 0, `${j}`, numStyle).setOrigin(1, 0.5).setDepth(9);
      ty.setData('axis', 'y');
      ty.setData('val', j);
      this.axisLabels.push(ty);
    }

    const xTitle = this.add
      .text(0, 0, 'X · EAST →', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#9c5406',
      })
      .setOrigin(0.5, 0)
      .setDepth(9);
    const yTitle = this.add
      .text(0, 0, '↑ Y · NORTH', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#116961',
      })
      .setOrigin(0, 0.5)
      .setDepth(9);
    const originTitle = this.add
      .text(0, 0, '(0,0)', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#5a3a18',
      })
      .setOrigin(1, 0)
      .setDepth(9);

    this.axisTitles.push(xTitle, yTitle, originTitle);
  }

  private setupInputs(): void {
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keyW = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W);
      this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyS = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S);
      this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
      this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.keyEnter = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
      this.keyR = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R);
      this.keyM = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.M);
    }

    this.input.on('pointerdown', this.onPointerDown, this);
  }

  private onPointerDown(pointer: Phaser.Input.Pointer): void {
    nauticalAudio.unlockAndStartBgm();
    if (this.screenMode !== 'playing' || this.isSailing || this._voyageRevealPending) return;

    const pt = this.screenToGrid(pointer.x, pointer.y);
    if (!pt) return;

    // Clicking the already selected intersection drops the buoy immediately!
    if (pt.x === this.cursor.x && pt.y === this.cursor.y) {
      this.dropBuoy();
    } else {
      this.cursor = pt;
      nauticalAudio.play('tick_step', { volume: 0.45, jitter: 0.08 });
      this.redrawPaths();
      this.emitState();
    }
  }

  private handleResize(width: number, height: number): void {
    const compact = width <= 900 || height <= 480;
    const rightReserve = compact ? 248 : 308;
    const topReserve = compact ? 48 : 62;
    const bottomReserve = compact ? 12 : 16;
    const leftReserve = compact ? 10 : 18;

    const availW = Math.max(240, width - rightReserve - leftReserve);
    const availH = Math.max(220, height - topReserve - bottomReserve);

    // Desk frame bounds
    const deskW = Math.min(availW, availH + 56);
    const deskH = availH;
    const deskX = leftReserve + (availW - deskW) * 0.5;
    const deskY = topReserve;

    // Inner margins for axes & labels
    const padLeft = compact ? 38 : 54;
    const padBottom = compact ? 36 : 48;
    const padTop = compact ? 24 : 32;
    const padRight = compact ? 22 : 30;

    const usableW = Math.max(150, deskW - padLeft - padRight);
    const usableH = Math.max(150, deskH - padTop - padBottom);
    const gridSpan = Math.min(usableW, usableH);
    const cellSize = gridSpan / GRID_MAX;

    const extraX = (usableW - gridSpan) * 0.5;
    const extraY = (usableH - gridSpan) * 0.5;

    this.layout = {
      deskX,
      deskY,
      deskW,
      deskH,
      originX: deskX + padLeft + extraX,
      originY: deskY + padTop + extraY + gridSpan,
      cellSize,
      gridSpan,
    };

    // Scale parchment background to cover full viewport
    if (this.bgImage) {
      this.bgImage.setPosition(width * 0.5, height * 0.5);
      const scaleX = width / this.bgImage.width;
      const scaleY = height / this.bgImage.height;
      this.bgImage.setScale(Math.max(scaleX, scaleY));
    }

    // Position decorative compass rose in upper-right quadrant of chart
    if (this.decorCompass) {
      const cPos = this.gridToScreen(8.7, 8.7);
      this.decorCompass.setPosition(cPos.x, cPos.y);
      this.decorCompass.setScale((cellSize * 2.3) / 256);
    }

    this.drawDeskAndGrid(compact);
    this.repositionEntities();
    this.redrawIslandAndRoutes();
    this.redrawPaths();
  }

  public gridToScreen(gx: number, gy: number): { x: number; y: number } {
    return {
      x: this.layout.originX + gx * this.layout.cellSize,
      y: this.layout.originY - gy * this.layout.cellSize,
    };
  }

  private screenToGrid(sx: number, sy: number): GridPoint | null {
    const { originX, originY, cellSize } = this.layout;
    const gx = Math.round((sx - originX) / cellSize);
    const gy = Math.round((originY - sy) / cellSize);
    if (gx < 0 || gx > GRID_MAX || gy < 0 || gy > GRID_MAX) return null;
    // Check tolerance within 0.65 cells of grid bounds
    const snap = this.gridToScreen(gx, gy);
    if (Math.hypot(sx - snap.x, sy - snap.y) > cellSize * 0.72) return null;
    return { x: gx, y: gy };
  }

  private drawDeskAndGrid(compact: boolean): void {
    const { deskX, deskY, deskW, deskH, originX, originY, cellSize, gridSpan } = this.layout;

    // 1. Brass Radar Desk Frame
    this.deskGraphics.clear();
    // Outer dark mahogany/slate bezel
    this.deskGraphics.fillStyle(0x16242b, 0.92);
    this.deskGraphics.fillRoundedRect(deskX - 6, deskY - 6, deskW + 12, deskH + 12, 14);
    // Warm parchment chart surface inset
    this.deskGraphics.fillStyle(0xf5e9cf, 0.86);
    this.deskGraphics.fillRoundedRect(deskX + 4, deskY + 4, deskW - 8, deskH - 8, 9);
    // Outer brass rim
    this.deskGraphics.lineStyle(4, 0xd4a64a, 1);
    this.deskGraphics.strokeRoundedRect(deskX, deskY, deskW, deskH, 11);
    // Inner engraved brass filigree border
    this.deskGraphics.lineStyle(1.5, 0x8c6522, 0.85);
    this.deskGraphics.strokeRoundedRect(deskX + 7, deskY + 7, deskW - 14, deskH - 14, 7);

    // Corner brass rivets
    const rivets = [
      [deskX + 12, deskY + 12],
      [deskX + deskW - 12, deskY + 12],
      [deskX + 12, deskY + deskH - 12],
      [deskX + deskW - 12, deskY + deskH - 12],
    ];
    for (const [rx, ry] of rivets) {
      this.deskGraphics.fillStyle(0xf2cf78, 1);
      this.deskGraphics.fillCircle(rx, ry, 3.5);
      this.deskGraphics.lineStyle(1, 0x6e4c14, 1);
      this.deskGraphics.strokeCircle(rx, ry, 3.5);
    }

    // 2. Quadrant-I Grid
    this.gridGraphics.clear();
    // Subtle ocean-parchment tint inside the grid square
    this.gridGraphics.fillStyle(0xcce2df, 0.34);
    this.gridGraphics.fillRect(originX, originY - gridSpan, gridSpan, gridSpan);

    // Minor grid lines
    for (let i = 1; i <= GRID_MAX; i++) {
      const major = i % 5 === 0;
      const gx = originX + i * cellSize;
      const gy = originY - i * cellSize;
      this.gridGraphics.lineStyle(major ? 1.5 : 1, 0x4f3d28, major ? 0.38 : 0.22);
      this.gridGraphics.lineBetween(gx, originY, gx, originY - gridSpan);
      this.gridGraphics.lineBetween(originX, gy, originX + gridSpan, gy);
    }

    // Subtle intersection dots for crisp tactile click targets
    this.gridGraphics.fillStyle(0x4f3d28, 0.3);
    for (let ix = 0; ix <= GRID_MAX; ix++) {
      for (let iy = 0; iy <= GRID_MAX; iy++) {
        const p = this.gridToScreen(ix, iy);
        this.gridGraphics.fillCircle(p.x, p.y, 1.8);
      }
    }

    // Bold X-Axis (Amber-Gold, East)
    this.gridGraphics.lineStyle(3.5, 0xc77712, 1);
    this.gridGraphics.lineBetween(originX, originY, originX + gridSpan + 10, originY);
    // Arrowhead East
    this.gridGraphics.fillStyle(0xc77712, 1);
    this.gridGraphics.fillTriangle(
      originX + gridSpan + 14,
      originY,
      originX + gridSpan + 5,
      originY - 5,
      originX + gridSpan + 5,
      originY + 5,
    );

    // Bold Y-Axis (Prussian Teal, North)
    this.gridGraphics.lineStyle(3.5, 0x16786f, 1);
    this.gridGraphics.lineBetween(originX, originY, originX, originY - gridSpan - 10);
    // Arrowhead North
    this.gridGraphics.fillStyle(0x16786f, 1);
    this.gridGraphics.fillTriangle(
      originX,
      originY - gridSpan - 14,
      originX - 5,
      originY - gridSpan - 5,
      originX + 5,
      originY - gridSpan - 5,
    );

    // Origin Brass Ring
    this.gridGraphics.fillStyle(0xd4a64a, 1);
    this.gridGraphics.fillCircle(originX, originY, 4.5);
    this.gridGraphics.lineStyle(1.5, 0x2b1d12, 1);
    this.gridGraphics.strokeCircle(originX, originY, 4.5);

    // Reposition axis number labels
    const fontSize = compact ? '11px' : '13px';
    for (const label of this.axisLabels) {
      label.setFontSize(fontSize);
      const axis = label.getData('axis') as 'x' | 'y';
      const val = label.getData('val') as number;
      if (axis === 'x') {
        const p = this.gridToScreen(val, 0);
        label.setPosition(p.x, p.y + (compact ? 6 : 8));
      } else {
        const p = this.gridToScreen(0, val);
        label.setPosition(p.x - (compact ? 7 : 10), p.y);
      }
    }

    // Axis Titles
    const [xTitle, yTitle, originTitle] = this.axisTitles;
    if (xTitle && yTitle && originTitle) {
      const titleSize = compact ? '10px' : '12px';
      xTitle.setFontSize(titleSize);
      yTitle.setFontSize(titleSize);
      originTitle.setFontSize(compact ? '9px' : '11px');
      xTitle.setPosition(originX + gridSpan * 0.5, originY + (compact ? 21 : 27));
      yTitle.setPosition(originX + 8, originY - gridSpan - (compact ? 14 : 17));
      originTitle.setPosition(originX - 6, originY + (compact ? 6 : 8));
    }
  }

  private repositionEntities(): void {
    const { cellSize } = this.layout;

    // Schooner scale (~1.05 cells wide)
    const shipPos = this.gridToScreen(this.shipGridX, this.shipGridY);
    this.schooner.setPosition(shipPos.x, shipPos.y);
    this.schooner.setScale((cellSize * 1.12) / 256);

    // Buoys
    for (const b of this.buoySprites) {
      const p = this.gridToScreen(b.gx, b.gy);
      b.sprite.setPosition(p.x, p.y);
      b.sprite.setScale((cellSize * 0.62) / 256);
    }

    // Spinning compass roses
    for (const r of this.spinRoses) {
      const p = this.gridToScreen(r.gx, r.gy);
      r.sprite.setPosition(p.x, p.y);
    }

    // Shoals
    for (const sh of this.shoalSprites) {
      const p = this.gridToScreen(sh.gx, sh.gy);
      sh.sprite.setPosition(p.x, p.y);
      sh.sprite.setScale((cellSize * 0.78) / 256);
    }

    // Treasure relic
    if (this.relicSprite && this.plottedPoints.length > 0) {
      const c = this.getPointsCentroid(this.currentVoyage.points);
      const p = this.gridToScreen(c.x, c.y);
      this.relicSprite.setPosition(p.x, p.y);
      this.relicSprite.setScale((cellSize * 0.95) / 256);
      this.islandBanner.setPosition(p.x, p.y - cellSize * 0.85);
    }

    // Squall clouds
    for (const sq of this.squallClouds) {
      const p = this.gridToScreen(sq.gx, sq.gy);
      sq.sprite.setPosition(p.x, p.y);
      sq.baseScale = (cellSize * 2.25) / 256;
      sq.sprite.setScale(sq.baseScale);
    }
  }

  private redrawIslandAndRoutes(): void {
    this.islandGraphics.clear();
    if (this.plottedPoints.length === 0) return;

    const screenPts = this.plottedPoints.map((pt) => this.gridToScreen(pt.x, pt.y));
    const complete = this.plottedPoints.length >= this.currentVoyage.points.length;

    // If complete and closed polygon, draw watercolor geometric island fill!
    if (complete && this.currentVoyage.closePolygon && screenPts.length >= 3) {
      // Soft sandy beach outer rim
      this.islandGraphics.lineStyle(10, 0xe8d094, 0.82);
      this.islandGraphics.beginPath();
      this.islandGraphics.moveTo(screenPts[0].x, screenPts[0].y);
      for (let i = 1; i < screenPts.length; i++) {
        this.islandGraphics.lineTo(screenPts[i].x, screenPts[i].y);
      }
      this.islandGraphics.closePath();
      this.islandGraphics.strokePath();

      // Lush emerald island interior
      this.islandGraphics.fillStyle(this.currentVoyage.islandColor, 0.42);
      this.islandGraphics.beginPath();
      this.islandGraphics.moveTo(screenPts[0].x, screenPts[0].y);
      for (let i = 1; i < screenPts.length; i++) {
        this.islandGraphics.lineTo(screenPts[i].x, screenPts[i].y);
      }
      this.islandGraphics.closePath();
      this.islandGraphics.fillPath();
    }

    // Inked nautical dashed connecting lines between plotted buoys
    if (screenPts.length >= 2) {
      for (let i = 0; i < screenPts.length - 1; i++) {
        this.drawDashedLine(
          this.islandGraphics,
          screenPts[i].x,
          screenPts[i].y,
          screenPts[i + 1].x,
          screenPts[i + 1].y,
          0x2b1d12,
          2.6,
          8,
          5,
          0.85,
        );
      }
      if (complete && this.currentVoyage.closePolygon && screenPts.length >= 3) {
        this.drawDashedLine(
          this.islandGraphics,
          screenPts[screenPts.length - 1].x,
          screenPts[screenPts.length - 1].y,
          screenPts[0].x,
          screenPts[0].y,
          0x2b1d12,
          2.6,
          8,
          5,
          0.85,
        );
      }
    }
  }

  private redrawPaths(): void {
    this.pathGraphics.clear();
    if (this.screenMode !== 'playing') {
      this.pathCalloutX.setVisible(false);
      this.pathCalloutY.setVisible(false);
      return;
    }

    const origin = this.gridToScreen(0, 0);
    const xFoot = this.gridToScreen(this.cursor.x, 0);
    const target = this.gridToScreen(this.cursor.x, this.cursor.y);
    const { cellSize, gridSpan } = this.layout;

    // Spyglass upgrade: full crisp crosshairs to both axes
    if (this.upgrades.spyglass > 0) {
      const yFoot = this.gridToScreen(0, this.cursor.y);
      this.drawDashedLine(
        this.pathGraphics,
        yFoot.x,
        yFoot.y,
        origin.x + gridSpan,
        yFoot.y,
        0x2ea89c,
        1.5,
        5,
        5,
        0.45,
      );
      this.drawDashedLine(
        this.pathGraphics,
        xFoot.x,
        origin.y,
        xFoot.x,
        origin.y - gridSpan,
        0xe69d2c,
        1.5,
        5,
        5,
        0.45,
      );
    }

    // 1st Leg: Horizontal X-Axis path (Amber-Gold) from (0,0) -> (cursor.x, 0)
    if (this.cursor.x > 0) {
      this.drawDashedLine(this.pathGraphics, origin.x, origin.y, xFoot.x, xFoot.y, 0xe69d2c, 4, 9, 5, 0.95);
      // Small brass dot at X turn point
      this.pathGraphics.fillStyle(0xe69d2c, 1);
      this.pathGraphics.fillCircle(xFoot.x, xFoot.y, 4.5);

      this.pathCalloutX
        .setText(`X=${this.cursor.x}`)
        .setColor('#ffd080')
        .setPosition((origin.x + xFoot.x) * 0.5, origin.y - 16)
        .setVisible(true);
    } else {
      this.pathCalloutX.setVisible(false);
    }

    // 2nd Leg: Vertical Y-Axis path (Teal) from (cursor.x, 0) -> (cursor.x, cursor.y)
    if (this.cursor.y > 0) {
      this.drawDashedLine(this.pathGraphics, xFoot.x, xFoot.y, target.x, target.y, 0x1ea395, 4, 9, 5, 0.95);
      const labelOffsetX = this.cursor.x >= GRID_MAX - 1 ? -30 : 30;
      this.pathCalloutY
        .setText(`Y=${this.cursor.y}`)
        .setColor('#86f0e4')
        .setPosition(xFoot.x + labelOffsetX, (xFoot.y + target.y) * 0.5)
        .setVisible(true);
    } else {
      this.pathCalloutY.setVisible(false);
    }

    // Brass Target Reticle at (cursor.x, cursor.y)
    const r = Math.max(10, cellSize * 0.34);
    this.pathGraphics.lineStyle(2.5, 0xd4a64a, 1);
    this.pathGraphics.strokeCircle(target.x, target.y, r);
    this.pathGraphics.lineStyle(1.5, 0x2b1d12, 0.85);
    this.pathGraphics.strokeCircle(target.x, target.y, r + 3);
    // Crosshair ticks
    this.pathGraphics.lineStyle(2, 0x2b1d12, 0.85);
    this.pathGraphics.lineBetween(target.x - r - 5, target.y, target.x - r + 3, target.y);
    this.pathGraphics.lineBetween(target.x + r - 3, target.y, target.x + r + 5, target.y);
    this.pathGraphics.lineBetween(target.x, target.y - r - 5, target.x, target.y - r + 3);
    this.pathGraphics.lineBetween(target.x, target.y + r - 3, target.x, target.y + r + 5);
  }

  private drawDashedLine(
    g: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    color: number,
    lineWidth: number,
    dashLen: number,
    gapLen: number,
    alpha: number,
  ): void {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    if (dist < 1) return;
    const dx = (x2 - x1) / dist;
    const dy = (y2 - y1) / dist;
    g.lineStyle(lineWidth, color, alpha);
    let d = 0;
    while (d < dist) {
      const end = Math.min(dist, d + dashLen);
      g.lineBetween(x1 + dx * d, y1 + dy * d, x1 + dx * end, y1 + dy * end);
      d += dashLen + gapLen;
    }
  }

  // =========================================================================
  // PUBLIC GAMEPLAY ACTIONS
  // =========================================================================

  public startNewGame(): void {
    nauticalAudio.unlockAndStartBgm();
    this.score = 0;
    this.salvage = 0;
    this.maxLives = 3;
    this.lives = 3;
    this.voyageIndex = 0;
    this.islandsCharted = 0;
    this.attempts = 0;
    this.correctPlots = 0;
    this.streak = 0;
    this.upgrades = { spyglass: 0, hull: 0, sails: 0 };
    this.screenMode = 'playing';
    this.loadVoyage(0);
    this.emitToast('Chart the Quadrant! Sail East along X first, then North along Y.', 'info');
  }

  public startNextVoyage(): void {
    nauticalAudio.unlockAndStartBgm();
    this.voyageIndex += 1;
    this.screenMode = 'playing';
    this.loadVoyage(this.voyageIndex);
  }

  private loadVoyage(index: number): void {
    this.clearVoyageObjects();
    this.currentVoyage = getVoyage(index);
    this.plottedPoints = [];
    this.cursor = { x: 0, y: 0 };
    this.shipGridX = 0;
    this.shipGridY = 0;
    this.shipAngle = 0;
    this.sailingWaypoints = [];
    this.isSailing = false;
    this.pendingArrivalCallback = null;
    this._voyageRevealPending = false;
    this._voyageRevealTimer = 0;
    this.islandBanner.setVisible(false);

    // Spawn drifting squall clouds for later voyages
    if (this.currentVoyage.squallCount > 0) {
      this.spawnSqualls(this.currentVoyage.squallCount);
      nauticalAudio.play('squall_wind', { volume: 0.55 });
      this.emitToast('Squall warning! Move your cursor or upgrade Spyglass to part the mist.', 'info');
    }

    this.repositionEntities();
    this.redrawIslandAndRoutes();
    this.redrawPaths();
    this.emitState();
  }

  private clearVoyageObjects(): void {
    for (const b of this.buoySprites) b.sprite.destroy();
    this.buoySprites = [];
    for (const r of this.spinRoses) r.sprite.destroy();
    this.spinRoses = [];
    for (const sh of this.shoalSprites) sh.sprite.destroy();
    this.shoalSprites = [];
    for (const sq of this.squallClouds) sq.sprite.destroy();
    this.squallClouds = [];
    if (this.relicSprite) {
      this.relicSprite.destroy();
      this.relicSprite = null;
    }
  }

  private spawnSqualls(count: number): void {
    const { cellSize } = this.layout;
    for (let i = 0; i < count; i++) {
      const gx = 2 + ((i * 3.1) % 7);
      const gy = 2 + ((i * 2.7 + 1.5) % 7);
      const p = this.gridToScreen(gx, gy);
      const baseScale = (cellSize * 2.25) / 256;
      const sprite = this.add
        .image(p.x, p.y, 'squall_cloud')
        .setOrigin(0.5, 0.5)
        .setScale(baseScale)
        .setAlpha(0.76)
        .setDepth(20);
      this.squallClouds.push({
        sprite,
        gx,
        gy,
        vx: (i % 2 === 0 ? 1 : -1) * (0.22 + i * 0.06),
        vy: (i % 2 === 0 ? 0.14 : -0.16),
        baseScale,
      });
    }
  }

  public moveCursor(dx: number, dy: number): void {
    if (this.screenMode !== 'playing' || this.isSailing || this._voyageRevealPending) return;
    const nx = Phaser.Math.Clamp(this.cursor.x + dx, 0, GRID_MAX);
    const ny = Phaser.Math.Clamp(this.cursor.y + dy, 0, GRID_MAX);
    if (nx !== this.cursor.x || ny !== this.cursor.y) {
      this.cursor = { x: nx, y: ny };
      nauticalAudio.play('tick_step', { volume: 0.4, jitter: 0.08 });
      this.redrawPaths();
      this.emitState();
    }
  }

  public dropBuoyAt(gx: number, gy: number): void {
    this.cursor = {
      x: Phaser.Math.Clamp(Math.round(gx), 0, GRID_MAX),
      y: Phaser.Math.Clamp(Math.round(gy), 0, GRID_MAX),
    };
    this.redrawPaths();
    this.dropBuoy();
  }

  public dropBuoy(): void {
    if (this.screenMode !== 'playing' || this.isSailing || this._voyageRevealPending) return;
    nauticalAudio.unlockAndStartBgm();

    const target = this.currentVoyage.points[this.plottedPoints.length];
    if (!target) return;

    this.attempts += 1;
    const gx = this.cursor.x;
    const gy = this.cursor.y;

    // 1. Exact Match!
    if (gx === target.x && gy === target.y) {
      this.correctPlots += 1;
      this.streak += 1;
      const bonusFromSails = this.upgrades.sails * 10;
      const salvageGain = 20 + bonusFromSails + Math.min(20, (this.streak - 1) * 5);
      const scoreGain = 50 + Math.min(50, (this.streak - 1) * 10);

      // Sail schooner X-first, then Y-second!
      this.sailSchoonerXThenY(gx, gy, () => {
        this.salvage += salvageGain;
        this.score += scoreGain;
        this.plottedPoints.push({ x: gx, y: gy });

        this.spawnBuoyAndCompassHighlight(gx, gy, `+${salvageGain}g`);
        this.redrawIslandAndRoutes();
        nauticalAudio.play('buoy_splash', { volume: 0.75 });
        nauticalAudio.play('compass_chime', { volume: 0.65 });
        navigator.vibrate?.(15);

        if (this.plottedPoints.length >= this.currentVoyage.points.length) {
          this.triggerIslandReveal();
        } else {
          this.emitToast(`Buoy dropped at (${gx}, ${gy})! +${salvageGain} Salvage`, 'success');
          this.emitState();
        }
      });
      this.emitState();
      return;
    }

    // 2. Reversed (y, x) -> Rocky Shoals Hazard!
    this.streak = 0;
    const isSwapped = gx === target.y && gy === target.x && target.x !== target.y;
    this.lives = Math.max(0, this.lives - 1);

    this.spawnRockyShoal(gx, gy);
    nauticalAudio.play('shoal_crunch', { volume: 0.85 });
    navigator.vibrate?.([25, 30, 25]);
    this.cameras.main.shake(220, 0.008);
    this.triggerShipDamageFlash();

    if (isSwapped) {
      this.emitToast(
        `Rocky Shoals at (${gx}, ${gy})! You reversed X and Y — Sail East along X first, then North along Y!`,
        'danger',
      );
    } else if (this.currentVoyage.kind === 'two-rule-sequence' && this.currentVoyage.sequenceRule) {
      const r = this.currentVoyage.sequenceRule;
      this.emitToast(
        `Reef scrape at (${gx}, ${gy})! Follow the rule: X +${r.dx} (East), Y +${r.dy} (North).`,
        'danger',
      );
    } else {
      this.emitToast(
        `Reef scrape at (${gx}, ${gy})! Check East X = ${target.x} first, then North Y = ${target.y}.`,
        'danger',
      );
    }

    if (this.lives <= 0) {
      this.screenMode = 'gameover';
      this.emitState();
    } else {
      this.emitState();
    }
  }

  private sailSchoonerXThenY(targetX: number, targetY: number, onArrive: () => void): void {
    const waypoints: GridPoint[] = [];
    // First leg: horizontal along X to (targetX, currentY)
    if (Math.abs(targetX - this.shipGridX) > 0.01) {
      waypoints.push({ x: targetX, y: this.shipGridY });
    }
    // Second leg: vertical along Y to (targetX, targetY)
    if (Math.abs(targetY - this.shipGridY) > 0.01) {
      waypoints.push({ x: targetX, y: targetY });
    }

    if (waypoints.length === 0) {
      onArrive();
      return;
    }

    this.sailingWaypoints = waypoints;
    this.isSailing = true;
    this.pendingArrivalCallback = onArrive;
  }

  private spawnBuoyAndCompassHighlight(gx: number, gy: number, popupText: string): void {
    const p = this.gridToScreen(gx, gy);
    const { cellSize } = this.layout;

    // Sonar buoy sprite
    const buoy = this.add
      .image(p.x, p.y, 'sonar_buoy')
      .setOrigin(0.5, 0.5)
      .setScale((cellSize * 0.62) / 256)
      .setDepth(15);
    this.buoySprites.push({ sprite: buoy, gx, gy });

    // Spinning compass rose highlight around the buoy!
    const rose = this.add
      .image(p.x, p.y, 'compass_rose')
      .setOrigin(0.5, 0.5)
      .setScale((cellSize * 0.2) / 256)
      .setAlpha(0.95)
      .setDepth(14);
    this.spinRoses.push({
      sprite: rose,
      gx,
      gy,
      age: 0,
      burstDuration: 0.9,
    });

    // Water splash ripple
    this.ripples.push({
      x: p.x,
      y: p.y,
      radius: 4,
      maxRadius: cellSize * 0.95,
      alpha: 0.9,
      color: 0x3bd4c2,
    });

    // Floating salvage popup
    const txt = this.add
      .text(p.x, p.y - cellSize * 0.45, popupText, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ffe07d',
        stroke: '#16242b',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(25);
    this.floatingLabels.push({ text: txt, vy: -36, age: 0, maxAge: 1.05 });
  }

  private spawnRockyShoal(gx: number, gy: number): void {
    const p = this.gridToScreen(gx, gy);
    const { cellSize } = this.layout;

    // Avoid duplicating shoals on exact same cell
    const exists = this.shoalSprites.some((s) => s.gx === gx && s.gy === gy);
    if (!exists) {
      const shoal = this.add
        .image(p.x, p.y, 'rocky_shoals')
        .setOrigin(0.5, 0.5)
        .setScale((cellSize * 0.78) / 256)
        .setDepth(13);
      this.shoalSprites.push({ sprite: shoal, gx, gy });
    }

    this.ripples.push({
      x: p.x,
      y: p.y,
      radius: 6,
      maxRadius: cellSize * 0.9,
      alpha: 0.95,
      color: 0xe65245,
    });

    const txt = this.add
      .text(p.x, p.y - cellSize * 0.45, 'SHOALS!', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ff8a80',
        stroke: '#2c0b09',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(25);
    this.floatingLabels.push({ text: txt, vy: -30, age: 0, maxAge: 1.1 });
  }

  private triggerShipDamageFlash(): void {
    this._damageFlashTimer = 0.28;
    this.schooner.setTint(0xff4433).setTintMode(Phaser.TintModes.FILL);
  }

  private triggerIslandReveal(): void {
    this.islandsCharted += 1;
    this.salvage += this.currentVoyage.bonusSalvage;
    this.score += this.currentVoyage.bonusSalvage * 2;
    this._voyageRevealPending = true;
    this._voyageRevealTimer = 1.25;

    // Clear squalls triumphantly
    for (const sq of this.squallClouds) {
      sq.sprite.setAlpha(0.15);
    }

    // Place treasure relic at centroid
    const c = this.getPointsCentroid(this.currentVoyage.points);
    const p = this.gridToScreen(c.x, c.y);
    const { cellSize } = this.layout;

    this.relicSprite = this.add
      .image(p.x, p.y, 'treasure_relic')
      .setOrigin(0.5, 0.5)
      .setScale((cellSize * 0.95) / 256)
      .setDepth(19);

    this.islandBanner
      .setText(`${this.currentVoyage.islandName} Charted!`)
      .setPosition(p.x, p.y - cellSize * 0.85)
      .setVisible(true);

    // Golden ripple burst
    this.ripples.push({
      x: p.x,
      y: p.y,
      radius: 10,
      maxRadius: cellSize * 2.2,
      alpha: 0.95,
      color: 0xf2cf78,
    });

    nauticalAudio.play('island_fanfare', { volume: 0.8 });
    this.emitToast(
      `${this.currentVoyage.islandName} revealed! +${this.currentVoyage.bonusSalvage}g Salvage Bonus!`,
      'success',
    );
    this.emitState();
  }

  public purchaseUpgrade(key: UpgradeKey): boolean {
    const level = this.upgrades[key];
    const cost = getUpgradeCost(key, level);
    if (cost === null || this.salvage < cost) return false;

    this.salvage -= cost;
    this.upgrades[key] = level + 1;

    if (key === 'hull') {
      this.maxLives = Math.min(5, this.maxLives + 1);
      this.lives = Math.min(this.maxLives, this.lives + 1);
      this.emitToast('Reinforced Hull fitted! +1 Max Hull & Repaired.', 'success');
    } else if (key === 'spyglass') {
      this.emitToast('Brass Spyglass upgraded! Axis guide lines & wider squall clearing active.', 'success');
    } else if (key === 'sails') {
      this.emitToast('Swift Sails rigged! Faster sailing & +10 bonus salvage per buoy.', 'success');
    }

    nauticalAudio.play('upgrade_brass', { volume: 0.75 });
    this.redrawPaths();
    this.emitState();
    return true;
  }

  public toggleMute(): boolean {
    const muted = nauticalAudio.toggleMute();
    this.emitState();
    return muted;
  }

  private getPointsCentroid(pts: GridPoint[]): { x: number; y: number } {
    if (pts.length === 0) return { x: 5, y: 5 };
    let sx = 0;
    let sy = 0;
    for (const p of pts) {
      sx += p.x;
      sy += p.y;
    }
    return { x: sx / pts.length, y: sy / pts.length };
  }

  // =========================================================================
  // UPDATE & DETERMINISTIC SIMULATION STEP
  // =========================================================================

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(deltaMs / 1000, 0.1);
    this.pollInputs(dt);
    this.stepSimulation(dt);
  }

  public sim(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const dt = Math.min(step, remaining);
      this.stepSimulation(dt);
      remaining -= dt;
    }
  }

  private pollInputs(dt: number): void {
    if (this.keyCooldown > 0) this.keyCooldown -= dt;

    if (this.keyM && Phaser.Input.Keyboard.JustDown(this.keyM)) {
      this.toggleMute();
    }

    if (this.screenMode !== 'playing') return;

    // Keyboard directional stepping
    if (this.keyCooldown <= 0) {
      let dx = 0;
      let dy = 0;
      if (this.cursors?.left.isDown || this.keyA?.isDown) dx = -1;
      else if (this.cursors?.right.isDown || this.keyD?.isDown) dx = 1;
      else if (this.cursors?.up.isDown || this.keyW?.isDown) dy = 1;
      else if (this.cursors?.down.isDown || this.keyS?.isDown) dy = -1;

      if (dx !== 0 || dy !== 0) {
        this.moveCursor(dx, dy);
        this.keyCooldown = 0.14;
      }
    }

    if (
      (this.keySpace && Phaser.Input.Keyboard.JustDown(this.keySpace)) ||
      (this.keyEnter && Phaser.Input.Keyboard.JustDown(this.keyEnter))
    ) {
      this.dropBuoy();
    }

    if (this.keyR && Phaser.Input.Keyboard.JustDown(this.keyR)) {
      this.cursor = { x: 0, y: 0 };
      this.redrawPaths();
      this.emitState();
    }

    // Hardware Gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    if (pad) {
      if (this.keyCooldown <= 0) {
        const axX = pad.axes[0] ?? 0;
        const axY = pad.axes[1] ?? 0;
        let gx = 0;
        let gy = 0;
        if (axX < -0.5 || pad.buttons[14]?.pressed) gx = -1;
        else if (axX > 0.5 || pad.buttons[15]?.pressed) gx = 1;
        else if (axY < -0.5 || pad.buttons[12]?.pressed) gy = 1;
        else if (axY > 0.5 || pad.buttons[13]?.pressed) gy = -1;

        if (gx !== 0 || gy !== 0) {
          this.moveCursor(gx, gy);
          this.keyCooldown = 0.16;
        }
      }

      const dropPressed = Boolean(pad.buttons[0]?.pressed || pad.buttons[2]?.pressed);
      if (dropPressed && !this.gamepadDropLatch) {
        this.gamepadDropLatch = true;
        this.dropBuoy();
      } else if (!dropPressed) {
        this.gamepadDropLatch = false;
      }
    }
  }

  private stepSimulation(dt: number): void {
    this.bobTime += dt;

    // Gentle rotation of decorative chart compass rose
    if (this.decorCompass) {
      this.decorCompass.rotation += dt * 0.08;
    }

    // Damage flash recovery
    if (this._damageFlashTimer > 0) {
      this._damageFlashTimer -= dt;
      if (this._damageFlashTimer <= 0) {
        this.schooner.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }
    }

    // Title screen ambient cruise so the world feels alive behind the title card
    if (this.screenMode === 'title') {
      this.titleCruiseAngle += dt * 0.45;
      const cx = 5 + Math.cos(this.titleCruiseAngle) * 2.8;
      const cy = 5 + Math.sin(this.titleCruiseAngle) * 2.2;
      const prev = this.gridToScreen(this.shipGridX, this.shipGridY);
      this.shipGridX = cx;
      this.shipGridY = cy;
      const next = this.gridToScreen(cx, cy);
      this.shipAngle = Math.atan2(next.y - prev.y, next.x - prev.x);
      this.schooner.setPosition(next.x, next.y + Math.sin(this.bobTime * 3.2) * 2);
      this.schooner.setRotation(this.shipAngle);
      this.emitWake(dt, next.x, next.y);
    } else {
      // Sailing animation along X-first, then Y-second waypoints
      if (this.isSailing && this.sailingWaypoints.length > 0) {
        const speed = 5.4 + this.upgrades.sails * 2.4; // grid cells per second
        const wp = this.sailingWaypoints[0];
        const dx = wp.x - this.shipGridX;
        const dy = wp.y - this.shipGridY;
        const dist = Math.hypot(dx, dy);

        if (dist <= speed * dt) {
          this.shipGridX = wp.x;
          this.shipGridY = wp.y;
          this.sailingWaypoints.shift();
          if (this.sailingWaypoints.length === 0) {
            this.isSailing = false;
            const cb = this.pendingArrivalCallback;
            this.pendingArrivalCallback = null;
            cb?.();
          }
        } else {
          this.shipGridX += (dx / dist) * speed * dt;
          this.shipGridY += (dy / dist) * speed * dt;
          // Screen-space angle (note Y is inverted on screen!)
          this.shipAngle = Math.atan2(-dy, dx);
        }

        const sp = this.gridToScreen(this.shipGridX, this.shipGridY);
        this.schooner.setPosition(sp.x, sp.y + Math.sin(this.bobTime * 7) * 1.5);
        this.schooner.setRotation(this.shipAngle);
        this.emitWake(dt, sp.x, sp.y);
      } else {
        // Gentle idle bobbing at anchor
        const sp = this.gridToScreen(this.shipGridX, this.shipGridY);
        this.schooner.setPosition(sp.x, sp.y + Math.sin(this.bobTime * 2.8) * 2.4);
        this.schooner.setRotation(this.shipAngle + Math.sin(this.bobTime * 2.1) * 0.045);
      }
    }

    // Voyage reveal pause before opening the Voyage Complete modal
    if (this._voyageRevealPending) {
      this._voyageRevealTimer -= dt;
      if (this._voyageRevealTimer <= 0) {
        this._voyageRevealPending = false;
        this.screenMode = 'voyage-complete';
        this.emitState();
      }
    }

    // Update spinning compass rose highlights on plotted buoys
    const { cellSize } = this.layout;
    for (const r of this.spinRoses) {
      r.age += dt;
      const t = Math.min(1, r.age / r.burstDuration);
      const easeOut = 1 - Math.pow(1 - t, 3);
      const targetScale = (cellSize * (1.28 - 0.36 * easeOut)) / 256;
      r.sprite.setScale(targetScale);
      // Fast dramatic spin during burst, then slow steady golden rotation
      const spinSpeed = t < 1 ? 5.5 * (1 - t * 0.7) : 0.45;
      r.sprite.rotation += dt * spinSpeed;
      r.sprite.setAlpha(t < 1 ? 0.95 : 0.55);
    }

    // Update drifting squall clouds (clear softly when cursor/spyglass is nearby)
    const clearRadius = 2.0 + this.upgrades.spyglass * 1.4;
    for (const sq of this.squallClouds) {
      sq.gx += sq.vx * dt;
      sq.gy += sq.vy * dt;
      if (sq.gx < 1.2 || sq.gx > GRID_MAX - 1.2) sq.vx *= -1;
      if (sq.gy < 1.2 || sq.gy > GRID_MAX - 1.2) sq.vy *= -1;
      const p = this.gridToScreen(sq.gx, sq.gy);
      sq.sprite.setPosition(p.x, p.y);
      sq.sprite.rotation += dt * 0.35;

      const distToCursor = Math.hypot(sq.gx - this.cursor.x, sq.gy - this.cursor.y);
      const targetAlpha =
        this._voyageRevealPending || this.screenMode !== 'playing'
          ? 0.15
          : distToCursor < clearRadius
            ? 0.18
            : 0.78;
      sq.sprite.setAlpha(Phaser.Math.Linear(sq.sprite.alpha, targetAlpha, Math.min(1, dt * 6)));
    }

    // Update floating labels
    for (let i = this.floatingLabels.length - 1; i >= 0; i--) {
      const fl = this.floatingLabels[i];
      fl.age += dt;
      fl.text.y += fl.vy * dt;
      fl.text.setAlpha(Math.max(0, 1 - fl.age / fl.maxAge));
      if (fl.age >= fl.maxAge) {
        fl.text.destroy();
        this.floatingLabels.splice(i, 1);
      }
    }

    // Update foam wake & water ripples
    this.fxGraphics.clear();
    for (let i = this.wakeDots.length - 1; i >= 0; i--) {
      const w = this.wakeDots[i];
      w.life -= dt;
      if (w.life <= 0) {
        this.wakeDots.splice(i, 1);
        continue;
      }
      const ratio = w.life / w.maxLife;
      this.fxGraphics.fillStyle(0xffffff, ratio * 0.58);
      this.fxGraphics.fillCircle(w.x, w.y, w.radius * (1.35 - ratio * 0.35));
    }

    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const rp = this.ripples[i];
      rp.radius += (rp.maxRadius - rp.radius) * Math.min(1, dt * 4.2) + dt * 14;
      rp.alpha -= dt * 1.15;
      if (rp.alpha <= 0) {
        this.ripples.splice(i, 1);
        continue;
      }
      this.fxGraphics.lineStyle(2.5, rp.color, rp.alpha);
      this.fxGraphics.strokeCircle(rp.x, rp.y, rp.radius);
    }
  }

  private emitWake(dt: number, x: number, y: number): void {
    this.wakeEmitTimer += dt;
    if (this.wakeEmitTimer >= 0.045) {
      this.wakeEmitTimer = 0;
      const offset = 12;
      const bx = x - Math.cos(this.shipAngle) * offset;
      const by = y - Math.sin(this.shipAngle) * offset;
      this.wakeDots.push({
        x: bx,
        y: by,
        life: 0.65,
        maxLife: 0.65,
        radius: 3.5 + this.upgrades.sails * 0.8,
      });
    }
  }

  // =========================================================================
  // STATE SNAPSHOT & EVENTS
  // =========================================================================

  public getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screenMode,
      score: this.score,
      salvage: this.salvage,
      lives: this.lives,
      maxLives: this.maxLives,
      voyageIndex: this.voyageIndex,
      totalVoyages: HANDCRAFTED_VOYAGES.length,
      voyageName: this.currentVoyage.name,
      islandName: this.currentVoyage.islandName,
      shapeLabel: this.currentVoyage.shapeLabel,
      voyageKind: this.currentVoyage.kind,
      points: this.currentVoyage.points,
      plottedCount: this.plottedPoints.length,
      sequenceRule: this.currentVoyage.sequenceRule,
      cursor: { ...this.cursor },
      player: {
        x: Number(this.shipGridX.toFixed(2)),
        y: Number(this.shipGridY.toFixed(2)),
        sailing: this.isSailing,
      },
      islandsCharted: this.islandsCharted,
      attempts: this.attempts,
      correctPlots: this.correctPlots,
      streak: this.streak,
      upgrades: { ...this.upgrades },
      squallActive: this.currentVoyage.squallCount > 0,
      muted: nauticalAudio.isMuted(),
    };
  }

  public isReady(): boolean {
    return this._isReady;
  }

  private emitState(): void {
    this.bus.emit('state', this.getStateSnapshot());
  }

  private emitToast(text: string, tone: ToastMessage['tone']): void {
    this.bus.emit('toast', { text, tone } satisfies ToastMessage);
  }
}
