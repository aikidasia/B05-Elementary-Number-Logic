import Phaser from 'phaser';
import { audio } from '../audio';
import {
  LEVELS,
  analyzePlayerFence,
  edgeKey,
  getBlueprintEdgeSet,
  getLevelSides,
  getSideEdgeKeys,
  getTargetPerimeter,
  isPointInPolygon,
  parseEdgeKey,
} from '../levels';
import { loadSaveData, persistSaveData, type SaveData } from '../platform';
import type { FenceAnalysis, GridPoint, LevelDef, ScreenMode, ToolMode } from '../types';
import { GameUI } from '../ui';
import type { AnimKey } from './BootScene';

interface SheepActor {
  sprite: Phaser.GameObjects.Sprite;
  shadow: Phaser.GameObjects.Ellipse;
  gridX: number;
  gridY: number;
  targetX: number;
  targetY: number;
  pauseTimer: number;
  speed: number;
  isWanderingToGap: boolean;
  celebrating: boolean;
  facingRight: boolean;
}

interface SideBadgeObj {
  sideIndex: number;
  container: Phaser.GameObjects.Container;
  bg: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  isMissing: boolean;
  revealed: boolean;
}

interface RopeMeasurement {
  from: GridPoint;
  to: GridPoint;
}

export class GameScene extends Phaser.Scene {
  private ui!: GameUI;
  private saveData: SaveData = { solvedLevels: [], highestUnlocked: 5, muted: false };

  // Core game state
  private screenMode: ScreenMode = 'title';
  private levelIndex = 0;
  private score = 0;
  private toolMode: ToolMode = 'fence';
  private blueprintVisible = true;
  private levelSolved = false;
  private placedEdges = new Set<string>();
  private undoStack: Array<{ key: string; added: boolean }> = [];
  private highlightedSides = new Set<number>();
  private highlightTimer = 0;
  private gapAlertTimer = 0;
  private lastOpenEndpoints: GridPoint[] = [];

  // Layout metrics
  private boardX = 0;
  private boardY = 0;
  private cellSize = 56;
  private simTime = 0;

  // Visual layers
  private meadowBg!: Phaser.GameObjects.TileSprite;
  private titleHills!: Phaser.GameObjects.Image;
  private pastureGfx!: Phaser.GameObjects.Graphics;
  private blueprintGfx!: Phaser.GameObjects.Graphics;
  private fenceRailGfx!: Phaser.GameObjects.Graphics;
  private hoverGfx!: Phaser.GameObjects.Graphics;
  private ropeGfx!: Phaser.GameObjects.Graphics;
  private vfxGfx!: Phaser.GameObjects.Graphics;

  private boulderSprites: Phaser.GameObjects.Image[] = [];
  private postSprites = new Map<string, Phaser.GameObjects.Image>();
  private sideBadges: SideBadgeObj[] = [];
  private ropeLabelBg!: Phaser.GameObjects.Graphics;
  private ropeLabelText!: Phaser.GameObjects.Text;

  // Characters
  private sheepActors: SheepActor[] = [];
  private collieSprite!: Phaser.GameObjects.Sprite;
  private collieShadow!: Phaser.GameObjects.Ellipse;
  private collieBarking = false;
  private rancherSprite!: Phaser.GameObjects.Sprite;
  private rancherShadow!: Phaser.GameObjects.Ellipse;

  // Pointer interaction state
  private isDraggingFence = false;
  private dragFenceAction: 'add' | 'remove' | null = null;
  private hoverEdgeKey: string | null = null;
  private isDraggingRope = false;
  private activeRope: RopeMeasurement | null = null;
  private lastRopeDist = 0;

  // Floating particles for celebration
  private particles: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    color: number;
    size: number;
    life: number;
    maxLife: number;
  }> = [];

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private keydownHandler?: (ev: KeyboardEvent) => void;

  constructor() {
    super('GameScene');
  }

  init(): void {
    this.screenMode = 'title';
    this.levelSolved = false;
    this.placedEdges.clear();
    this.undoStack = [];
    this.highlightedSides.clear();
    this.highlightTimer = 0;
    this.gapAlertTimer = 0;
    this.lastOpenEndpoints = [];
    this.isDraggingFence = false;
    this.dragFenceAction = null;
    this.hoverEdgeKey = null;
    this.isDraggingRope = false;
    this.activeRope = null;
    this.particles = [];
    this.boulderSprites = [];
    this.postSprites.clear();
    this.sideBadges = [];
    this.sheepActors = [];
    this.collieBarking = false;
  }

  create(): void {
    audio.attach(this, this.saveData.muted);

    // Load saved progress asynchronously without blocking boot
    loadSaveData().then((data) => {
      this.saveData = data;
      this.score = data.solvedLevels.length * 100;
      audio.setMuted(data.muted);
      this.ui?.setMuted(data.muted);
    });

    // Background tiled meadow grass (mipmap-safe via enableTileSpriteHardwareRepeat)
    this.meadowBg = this.add
      .tileSprite(0, 0, this.scale.width, this.scale.height, 'meadow_tile')
      .setOrigin(0, 0)
      .setTileScale(0.32, 0.32)
      .setDepth(0);

    // Title screen sunny rolling hills panorama
    this.titleHills = this.add
      .image(this.scale.width / 2, this.scale.height / 2, 'pasture_hills')
      .setDepth(2);

    // Gameplay layered graphics
    this.pastureGfx = this.add.graphics().setDepth(4);
    this.blueprintGfx = this.add.graphics().setDepth(6);
    this.fenceRailGfx = this.add.graphics().setDepth(12);
    this.hoverGfx = this.add.graphics().setDepth(16);
    this.ropeGfx = this.add.graphics().setDepth(24);
    this.vfxGfx = this.add.graphics().setDepth(30);

    // Measuring rope floating distance pill
    this.ropeLabelBg = this.add.graphics().setDepth(25);
    this.ropeLabelText = this.add
      .text(0, 0, '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#4a280a',
      })
      .setOrigin(0.5, 0.5)
      .setDepth(26)
      .setVisible(false);

    // Rancher & Border Collie companions
    this.rancherShadow = this.add.ellipse(0, 0, 44, 14, 0x1d3b14, 0.28).setDepth(17);
    this.rancherSprite = this.add.sprite(0, 0, 'rancher_idle__f000').setDepth(18);
    this.playAnimWithOrigin(this.rancherSprite, 'rancher_idle');

    this.collieShadow = this.add.ellipse(0, 0, 48, 15, 0x1d3b14, 0.28).setDepth(17);
    this.collieSprite = this.add.sprite(0, 0, 'collie_idle__f000').setDepth(19);
    this.playAnimWithOrigin(this.collieSprite, 'collie_idle');
    this.collieSprite.setInteractive({ useHandCursor: true });
    this.collieSprite.on('pointerdown', () => {
      if (this.screenMode === 'playing') {
        audio.unlockAndStartBgm();
        this.triggerHint();
      }
    });

    // Connect HTML/CSS UI
    this.ui = new GameUI();
    this.ui.on('start', () => this.startGame());
    this.ui.on('setTool', (mode) => {
      audio.unlockAndStartBgm();
      audio.play('ui_click', 0.45);
      this.setToolMode(mode);
    });
    this.ui.on('toggleBlueprint', () => {
      audio.unlockAndStartBgm();
      audio.play('ui_click', 0.45);
      this.blueprintVisible = !this.blueprintVisible;
      this.ui.setBlueprintVisible(this.blueprintVisible);
      this.redrawBlueprint();
    });
    this.ui.on('hint', () => {
      audio.unlockAndStartBgm();
      this.triggerHint();
    });
    this.ui.on('undo', () => {
      audio.unlockAndStartBgm();
      this.undoLastFence();
    });
    this.ui.on('clear', () => {
      audio.unlockAndStartBgm();
      this.clearAllFences();
    });
    this.ui.on('check', () => {
      audio.unlockAndStartBgm();
      this.checkFenceNow();
    });
    this.ui.on('nextLevel', () => {
      audio.unlockAndStartBgm();
      audio.play('ui_click', 0.5);
      const next = (this.levelIndex + 1) % LEVELS.length;
      this.loadLevel(next);
    });
    this.ui.on('replayLevel', () => {
      audio.unlockAndStartBgm();
      audio.play('ui_click', 0.5);
      this.loadLevel(this.levelIndex);
    });
    this.ui.on('selectLevel', (idx) => {
      audio.unlockAndStartBgm();
      audio.play('ui_click', 0.5);
      this.loadLevel(idx);
    });
    this.ui.on('toggleMute', () => {
      audio.unlockAndStartBgm();
      const muted = !audio.isMuted();
      audio.setMuted(muted);
      this.saveData.muted = muted;
      this.ui.setMuted(muted);
      persistSaveData(this.saveData);
    });

    // Input handlers on canvas
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => this.onPointerDown(p));
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => this.onPointerMove(p));
    this.input.on('pointerup', () => this.onPointerUp());

    this.keydownHandler = (ev: KeyboardEvent) => this.onKeyDown(ev);
    window.addEventListener('keydown', this.keydownHandler);

    // Responsive layout listener
    this.resizeHandler = () => this.relayout();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      if (this.keydownHandler) {
        window.removeEventListener('keydown', this.keydownHandler);
      }
    });

    // Load initial level in background for live title meadow + ready CTA
    this.loadLevel(0, false);
    this.enterTitleMode();
    this.ui.setReady();
    this.registerGameHandle();
  }

  private getAnimOrigin(key: AnimKey): [number, number] {
    const data = this.cache.json.get(`${key}__anims`) as { origin?: [number, number] } | undefined;
    return data?.origin ?? [0.5, 0.96];
  }

  private playAnimWithOrigin(sprite: Phaser.GameObjects.Sprite, key: AnimKey): void {
    const [ox, oy] = this.getAnimOrigin(key);
    sprite.setOrigin(ox, oy);
    sprite.setScale(1);
    if (sprite.anims.currentAnim?.key !== key || !sprite.anims.isPlaying) {
      sprite.play(key);
    }
  }

  private enterTitleMode(): void {
    this.screenMode = 'title';
    this.titleHills.setVisible(true);
    this.pastureGfx.setVisible(false);
    this.blueprintGfx.setVisible(false);
    this.fenceRailGfx.setVisible(false);
    this.hoverGfx.setVisible(false);
    this.ropeGfx.setVisible(false);
    this.ropeLabelBg.setVisible(false);
    this.ropeLabelText.setVisible(false);
    for (const b of this.boulderSprites) b.setVisible(false);
    for (const p of this.postSprites.values()) p.setVisible(false);
    for (const sb of this.sideBadges) sb.container.setVisible(false);

    this.ui.showTitle();
    this.relayout();
  }

  startGame(): void {
    audio.unlockAndStartBgm();
    audio.play('collie_bark', 0.55);
    this.screenMode = 'playing';
    this.titleHills.setVisible(false);
    this.pastureGfx.setVisible(true);
    this.blueprintGfx.setVisible(true);
    this.fenceRailGfx.setVisible(true);
    this.hoverGfx.setVisible(true);
    this.ropeGfx.setVisible(true);
    for (const b of this.boulderSprites) b.setVisible(true);
    for (const p of this.postSprites.values()) p.setVisible(true);
    for (const sb of this.sideBadges) sb.container.setVisible(true);

    this.ui.showGameplay();
    this.loadLevel(this.levelIndex, true);
    this.triggerCollieBark();
  }

  loadLevel(index: number, showUi = true): void {
    this.levelIndex = Phaser.Math.Clamp(index, 0, LEVELS.length - 1);
    const level = this.currentLevel();

    this.levelSolved = false;
    this.placedEdges.clear();
    this.undoStack = [];
    this.highlightedSides.clear();
    this.highlightTimer = 0;
    this.gapAlertTimer = 0;
    this.lastOpenEndpoints = [];
    this.activeRope = null;
    this.isDraggingFence = false;
    this.isDraggingRope = false;
    this.hoverEdgeKey = null;
    this.setToolMode('fence');

    // Clear old sprites & badges
    for (const b of this.boulderSprites) b.destroy();
    this.boulderSprites = [];
    for (const p of this.postSprites.values()) p.destroy();
    this.postSprites.clear();
    for (const sb of this.sideBadges) sb.container.destroy();
    this.sideBadges = [];
    for (const s of this.sheepActors) {
      s.sprite.destroy();
      s.shadow.destroy();
    }
    this.sheepActors = [];

    // Spawn boulders
    for (const b of level.boulders) {
      const img = this.add.image(0, 0, 'boulders', b.variant).setDepth(10);
      img.setData('gridCol', b.col);
      img.setData('gridRow', b.row);
      img.setVisible(this.screenMode === 'playing');
      this.boulderSprites.push(img);
    }

    // Spawn sheep inside pasture
    for (let i = 0; i < level.sheep.length; i++) {
      const sp = level.sheep[i];
      const shadow = this.add.ellipse(0, 0, 38, 12, 0x1e3f15, 0.25).setDepth(13);
      const sprite = this.add.sprite(0, 0, 'sheep_idle__f000').setDepth(14);
      this.playAnimWithOrigin(sprite, 'sheep_idle');
      const facingRight = i % 2 === 0;
      sprite.setFlipX(!facingRight);
      this.sheepActors.push({
        sprite,
        shadow,
        gridX: sp.x,
        gridY: sp.y,
        targetX: sp.x,
        targetY: sp.y,
        pauseTimer: 0.8 + i * 0.7,
        speed: 0.55 + (i % 3) * 0.12,
        isWanderingToGap: false,
        celebrating: false,
        facingRight,
      });
    }

    // Create side length badges (clickable on "?" sides for deduction hint)
    const sides = getLevelSides(level);
    sides.forEach((side, sIdx) => {
      const container = this.add.container(0, 0).setDepth(20);
      const bg = this.add.graphics();
      const isMissing = Boolean(side.missing);
      const label = this.add
        .text(0, 0, isMissing ? '?' : `${side.length} m`, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: isMissing ? '20px' : '16px',
          color: isMissing ? '#7a2c04' : '#4a280a',
        })
        .setOrigin(0.5, 0.5);

      container.add([bg, label]);
      const badge: SideBadgeObj = {
        sideIndex: sIdx,
        container,
        bg,
        label,
        isMissing,
        revealed: !isMissing,
      };
      this.drawSideBadgeBg(badge);

      if (isMissing) {
        const hitZone = new Phaser.Geom.Rectangle(-24, -18, 48, 36);
        container.setInteractive(hitZone, Phaser.Geom.Rectangle.Contains);
        container.on('pointerdown', () => {
          if (this.screenMode === 'playing' && !this.levelSolved) {
            audio.unlockAndStartBgm();
            this.triggerHintForSide(sIdx);
          }
        });
      }

      container.setVisible(this.screenMode === 'playing');
      this.sideBadges.push(badge);
    });

    if (showUi) {
      this.ui.setLevelInfo(this.levelIndex, level, this.saveData.solvedLevels);
      this.ui.hideVictory();
    }

    this.relayout();
    this.refreshFenceState(false);
  }

  private currentLevel(): LevelDef {
    return LEVELS[this.levelIndex];
  }

  private drawSideBadgeBg(badge: SideBadgeObj, highlighted = false): void {
    badge.bg.clear();
    const w = badge.isMissing && !badge.revealed ? 36 : 48;
    const h = 28;
    let fill = 0xfff7e2;
    let stroke = 0x7d4a21;
    if (badge.isMissing && !badge.revealed) {
      fill = 0xffd54f;
      stroke = 0xb85200;
    } else if (badge.isMissing && badge.revealed) {
      fill = 0x67c148;
      stroke = 0x2a6118;
      badge.label.setColor('#ffffff');
    } else if (highlighted) {
      fill = 0xfff0a3;
      stroke = 0xd97706;
    }
    badge.bg.fillStyle(0x2c1b0c, 0.22);
    badge.bg.fillRoundedRect(-w / 2, -h / 2 + 2, w, h, 10);
    badge.bg.fillStyle(fill, 0.96);
    badge.bg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
    badge.bg.lineStyle(2.5, stroke, 1);
    badge.bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
  }

  private relayout(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.meadowBg.setSize(w, h);

    // Cover-scale title hills panorama
    const imgW = this.titleHills.width || 2048;
    const imgH = this.titleHills.height || 1024;
    const coverScale = Math.max(w / imgW, h / imgH);
    this.titleHills.setPosition(w / 2, h / 2).setScale(coverScale);

    const level = this.currentLevel();

    if (this.screenMode === 'title') {
      // Arrange rancher, collie, and sheep in a charming sunny scene on the title meadow
      const groundY = h * 0.67;
      this.rancherSprite.setPosition(w * 0.32, groundY).setFlipX(false).setVisible(true);
      this.rancherShadow.setPosition(w * 0.32, groundY - 2).setVisible(true);

      this.collieSprite.setPosition(w * 0.43, groundY + 6).setFlipX(false).setVisible(true);
      this.collieShadow.setPosition(w * 0.43, groundY + 4).setVisible(true);

      this.sheepActors.forEach((s, idx) => {
        const sx = w * (0.58 + idx * 0.09);
        const sy = groundY + (idx % 2 === 0 ? -4 : 10);
        s.sprite.setPosition(sx, sy).setVisible(true);
        s.shadow.setPosition(sx, sy - 2).setVisible(true);
      });
      return;
    }

    // Gameplay responsive board sizing (respect top HUD & bottom toolbar safe zones)
    const compact = h < 460;
    const topSafe = compact ? 62 : 94;
    const bottomSafe = compact ? 86 : 118;
    const sideSafe = w > 760 ? 84 : 24;

    const availW = Math.max(200, w - sideSafe * 2);
    const availH = Math.max(160, h - topSafe - bottomSafe);

    this.cellSize = Math.floor(Math.min(availW / level.gridCols, availH / level.gridRows, 74));
    const boardW = this.cellSize * level.gridCols;
    const boardH = this.cellSize * level.gridRows;

    this.boardX = Math.round((w - boardW) / 2);
    this.boardY = Math.round(topSafe + (availH - boardH) / 2);

    // Position boulders
    for (const b of this.boulderSprites) {
      const col = b.getData('gridCol') as number;
      const row = b.getData('gridRow') as number;
      const cx = this.boardX + (col + 0.5) * this.cellSize;
      const cy = this.boardY + (row + 0.5) * this.cellSize;
      const scale = (this.cellSize * 0.94) / 256;
      b.setPosition(cx, cy).setScale(scale);
    }

    // Position rancher & border collie right alongside the pasture
    const compX =
      this.boardX > 88 ? this.boardX * 0.52 : Math.max(46, this.boardX + this.cellSize * 0.5);
    const compBaseY = this.boardY + boardH * 0.72;
    this.rancherSprite.setPosition(compX, compBaseY - 26).setFlipX(false).setVisible(w >= 620);
    this.rancherShadow.setPosition(compX, compBaseY - 28).setVisible(w >= 620);

    const collieX =
      this.boardX > 88 ? this.boardX * 0.56 : Math.min(w - 44, this.boardX + boardW + 34);
    const collieY = this.boardY + boardH * 0.72 + (w >= 620 ? 34 : 0);
    this.collieSprite.setPosition(collieX, collieY).setFlipX(collieX > w / 2).setVisible(true);
    this.collieShadow.setPosition(collieX, collieY - 2).setVisible(true);

    // Update sheep screen positions
    for (const s of this.sheepActors) {
      const sx = this.boardX + s.gridX * this.cellSize;
      const sy = this.boardY + s.gridY * this.cellSize;
      s.sprite.setPosition(sx, sy);
      s.shadow.setPosition(sx, sy - 2);
    }

    this.redrawPastureBase();
    this.redrawBlueprint();
    this.redrawFences();
    this.redrawRope();
  }

  private gridToScreen(gx: number, gy: number): { x: number; y: number } {
    return {
      x: this.boardX + gx * this.cellSize,
      y: this.boardY + gy * this.cellSize,
    };
  }

  private redrawPastureBase(): void {
    this.pastureGfx.clear();
    const level = this.currentLevel();
    const boardW = level.gridCols * this.cellSize;
    const boardH = level.gridRows * this.cellSize;

    // Soft wooden board frame backdrop
    this.pastureGfx.fillStyle(0x284e1d, 0.22);
    this.pastureGfx.fillRoundedRect(
      this.boardX - 10,
      this.boardY - 10,
      boardW + 20,
      boardH + 20,
      18
    );

    // Sunlit clover pasture interior fill
    const pts = level.vertices.map((v) => this.gridToScreen(v.x, v.y));
    this.pastureGfx.fillStyle(0xb7e86f, 0.36);
    this.pastureGfx.beginPath();
    this.pastureGfx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      this.pastureGfx.lineTo(pts[i].x, pts[i].y);
    }
    this.pastureGfx.closePath();
    this.pastureGfx.fillPath();

    // Subtle grid lines across the entire meadow grid
    this.pastureGfx.lineStyle(1, 0x2c5620, 0.24);
    for (let c = 0; c <= level.gridCols; c++) {
      const x = this.boardX + c * this.cellSize;
      this.pastureGfx.lineBetween(x, this.boardY, x, this.boardY + boardH);
    }
    for (let r = 0; r <= level.gridRows; r++) {
      const y = this.boardY + r * this.cellSize;
      this.pastureGfx.lineBetween(this.boardX, y, this.boardX + boardW, y);
    }

    // Subtle grid intersection dots
    this.pastureGfx.fillStyle(0xffffff, 0.42);
    for (let c = 0; c <= level.gridCols; c++) {
      for (let r = 0; r <= level.gridRows; r++) {
        this.pastureGfx.fillCircle(this.boardX + c * this.cellSize, this.boardY + r * this.cellSize, 2.2);
      }
    }
  }

  private redrawBlueprint(): void {
    this.blueprintGfx.clear();
    const level = this.currentLevel();
    const sides = getLevelSides(level);

    sides.forEach((side, idx) => {
      const a = this.gridToScreen(side.from.x, side.from.y);
      const b = this.gridToScreen(side.to.x, side.to.y);
      const isHighlighted = this.highlightedSides.has(idx);
      const isMissing = Boolean(side.missing) && !this.levelSolved;

      if (this.blueprintVisible || isHighlighted) {
        // Soft outer blueprint glow
        const glowColor = isHighlighted ? 0xffd54f : isMissing ? 0xffa726 : 0x5be3ff;
        const glowAlpha = isHighlighted ? 0.55 : isMissing ? 0.34 : 0.3;
        this.blueprintGfx.lineStyle(10, glowColor, glowAlpha);
        this.blueprintGfx.lineBetween(a.x, a.y, b.x, b.y);

        // Dashed blueprint line
        const dashColor = isHighlighted ? 0xfff59d : isMissing ? 0xffe082 : 0xe0fbff;
        this.drawDashedLine(this.blueprintGfx, a.x, a.y, b.x, b.y, 10, 7, 3.2, dashColor, 0.92);
      }

      // Position side badge slightly outside the pasture edge
      const badge = this.sideBadges[idx];
      if (badge) {
        const midX = (a.x + b.x) / 2;
        const midY = (a.y + b.y) / 2;
        // Outward normal for clockwise polygon in screen coordinates (Y down):
        // Edge vector (dx, dy) -> outward left normal is (dy, -dx)
        const dx = Math.sign(side.to.x - side.from.x);
        const dy = Math.sign(side.to.y - side.from.y);
        const nx = dy;
        const ny = -dx;
        const offset = Math.max(22, this.cellSize * 0.42);
        badge.container.setPosition(midX + nx * offset, midY + ny * offset);
        badge.container.setVisible(this.screenMode === 'playing');
        this.drawSideBadgeBg(badge, isHighlighted);
      }
    });

    // Pulse open gap endpoints if player recently checked with a gap
    if (this.gapAlertTimer > 0 && this.lastOpenEndpoints.length > 0) {
      const pulse = 1 + Math.sin(this.simTime * 10) * 0.22;
      for (const ep of this.lastOpenEndpoints) {
        const p = this.gridToScreen(ep.x, ep.y);
        this.blueprintGfx.lineStyle(4, 0xff4d3d, 0.9);
        this.blueprintGfx.strokeCircle(p.x, p.y, 14 * pulse);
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
    gapLen: number,
    width: number,
    color: number,
    alpha: number
  ): void {
    const dist = Math.hypot(x2 - x1, y2 - y1);
    if (dist < 1) return;
    const ux = (x2 - x1) / dist;
    const uy = (y2 - y1) / dist;
    gfx.lineStyle(width, color, alpha);
    let d = 0;
    while (d < dist) {
      const end = Math.min(dist, d + dashLen);
      gfx.lineBetween(x1 + ux * d, y1 + uy * d, x1 + ux * end, y1 + uy * end);
      d += dashLen + gapLen;
    }
  }

  private redrawFences(): void {
    this.fenceRailGfx.clear();

    // Track active vertices for wooden fence posts
    const activeVertices = new Set<string>();

    for (const key of this.placedEdges) {
      const [a, b] = parseEdgeKey(key);
      activeVertices.add(`${a.x},${a.y}`);
      activeVertices.add(`${b.x},${b.y}`);

      const pa = this.gridToScreen(a.x, a.y);
      const pb = this.gridToScreen(b.x, b.y);

      const isHoriz = a.y === b.y;
      if (isHoriz) {
        // Drop shadow
        this.fenceRailGfx.lineStyle(10, 0x251708, 0.25);
        this.fenceRailGfx.lineBetween(pa.x, pa.y + 5, pb.x, pb.y + 5);
        // Upper & lower wooden rails with dark ink outline
        this.fenceRailGfx.lineStyle(8, 0x5c3314, 1);
        this.fenceRailGfx.lineBetween(pa.x, pa.y - 6, pb.x, pb.y - 6);
        this.fenceRailGfx.lineBetween(pa.x, pa.y + 2, pb.x, pb.y + 2);
        this.fenceRailGfx.lineStyle(4.5, 0xd89648, 1);
        this.fenceRailGfx.lineBetween(pa.x, pa.y - 6.5, pb.x, pb.y - 6.5);
        this.fenceRailGfx.lineBetween(pa.x, pa.y + 1.5, pb.x, pb.y + 1.5);
      } else {
        // Vertical wooden fence rail
        this.fenceRailGfx.lineStyle(10, 0x251708, 0.24);
        this.fenceRailGfx.lineBetween(pa.x + 3, pa.y + 3, pb.x + 3, pb.y + 3);
        this.fenceRailGfx.lineStyle(9, 0x5c3314, 1);
        this.fenceRailGfx.lineBetween(pa.x, pa.y, pb.x, pb.y);
        this.fenceRailGfx.lineStyle(5, 0xd89648, 1);
        this.fenceRailGfx.lineBetween(pa.x - 0.5, pa.y, pb.x - 0.5, pb.y);
      }
    }

    // Remove unused fence post sprites
    for (const [vk, sprite] of this.postSprites.entries()) {
      if (!activeVertices.has(vk)) {
        sprite.destroy();
        this.postSprites.delete(vk);
      }
    }

    // Create / position active fence posts
    const postScale = (this.cellSize * 0.42) / 256;
    for (const vk of activeVertices) {
      const [vx, vy] = vk.split(',').map(Number);
      const pos = this.gridToScreen(vx, vy);
      let post = this.postSprites.get(vk);
      if (!post) {
        post = this.add.image(pos.x, pos.y, 'fence_post').setOrigin(0.5, 0.78).setDepth(15);
        this.postSprites.set(vk, post);
      }
      post.setPosition(pos.x, pos.y + 2).setScale(postScale).setVisible(this.screenMode === 'playing');
    }
  }

  private redrawHover(): void {
    this.hoverGfx.clear();
    if (this.screenMode !== 'playing' || this.toolMode !== 'fence' || !this.hoverEdgeKey) return;
    const [a, b] = parseEdgeKey(this.hoverEdgeKey);
    const pa = this.gridToScreen(a.x, a.y);
    const pb = this.gridToScreen(b.x, b.y);
    const exists = this.placedEdges.has(this.hoverEdgeKey);
    this.hoverGfx.lineStyle(10, exists ? 0xff5a47 : 0xffe478, 0.65);
    this.hoverGfx.lineBetween(pa.x, pa.y, pb.x, pb.y);
  }

  private redrawRope(): void {
    this.ropeGfx.clear();
    this.ropeLabelBg.clear();
    if (this.screenMode !== 'playing' || !this.activeRope) {
      this.ropeLabelText.setVisible(false);
      return;
    }

    const { from, to } = this.activeRope;
    const p1 = this.gridToScreen(from.x, from.y);
    const p2 = this.gridToScreen(to.x, to.y);

    // Braided golden measuring rope
    this.ropeGfx.lineStyle(8, 0x5c360c, 0.9);
    this.ropeGfx.lineBetween(p1.x, p1.y, p2.x, p2.y);
    this.ropeGfx.lineStyle(4.5, 0xf6c94c, 1);
    this.ropeGfx.lineBetween(p1.x, p1.y, p2.x, p2.y);

    // Tick marks every 1 m along orthogonal ropes
    const dx = Math.abs(to.x - from.x);
    const dy = Math.abs(to.y - from.y);
    const steps = Math.max(dx, dy);
    if ((dx === 0 || dy === 0) && steps > 0) {
      for (let i = 1; i < steps; i++) {
        const tx = Phaser.Math.Linear(p1.x, p2.x, i / steps);
        const ty = Phaser.Math.Linear(p1.y, p2.y, i / steps);
        this.ropeGfx.fillStyle(0xfff9db, 1);
        this.ropeGfx.fillCircle(tx, ty, 3.5);
      }
    }

    // Knot endpoints
    this.ropeGfx.fillStyle(0x8d4e16, 1);
    this.ropeGfx.fillCircle(p1.x, p1.y, 7);
    this.ropeGfx.fillCircle(p2.x, p2.y, 7);
    this.ropeGfx.fillStyle(0xffe07d, 1);
    this.ropeGfx.fillCircle(p1.x, p1.y, 3.5);
    this.ropeGfx.fillCircle(p2.x, p2.y, 3.5);

    // Distance label
    let labelStr = '0 m';
    if (dx === 0 && dy === 0) labelStr = 'Drag to measure';
    else if (dy === 0) labelStr = `${dx} m`;
    else if (dx === 0) labelStr = `${dy} m`;
    else labelStr = `${dx} m ↔, ${dy} m ↕`;

    const mx = (p1.x + p2.x) / 2;
    const my = (p1.y + p2.y) / 2 - 22;
    this.ropeLabelText.setText(labelStr).setPosition(mx, my).setVisible(true);

    const bw = Math.max(54, this.ropeLabelText.width + 20);
    const bh = 30;
    this.ropeLabelBg.fillStyle(0xfff8dc, 0.96);
    this.ropeLabelBg.fillRoundedRect(mx - bw / 2, my - bh / 2, bw, bh, 11);
    this.ropeLabelBg.lineStyle(2.5, 0x8d4e16, 1);
    this.ropeLabelBg.strokeRoundedRect(mx - bw / 2, my - bh / 2, bw, bh, 11);
    this.ropeLabelBg.setVisible(true);
  }

  private findClosestGridEdge(worldX: number, worldY: number): string | null {
    const level = this.currentLevel();
    const gx = (worldX - this.boardX) / this.cellSize;
    const gy = (worldY - this.boardY) / this.cellSize;

    if (gx < -0.35 || gx > level.gridCols + 0.35 || gy < -0.35 || gy > level.gridRows + 0.35) {
      return null;
    }

    const nearestCol = Phaser.Math.Clamp(Math.round(gx), 0, level.gridCols);
    const nearestRow = Phaser.Math.Clamp(Math.round(gy), 0, level.gridRows);
    const floorCol = Phaser.Math.Clamp(Math.floor(gx), 0, level.gridCols - 1);
    const floorRow = Phaser.Math.Clamp(Math.floor(gy), 0, level.gridRows - 1);

    const distToHoriz = Math.abs(gy - nearestRow);
    const distToVert = Math.abs(gx - nearestCol);
    const threshold = 0.36;

    if (distToHoriz <= distToVert && distToHoriz <= threshold) {
      if (gx >= -0.2 && gx <= level.gridCols + 0.2) {
        return edgeKey(floorCol, nearestRow, floorCol + 1, nearestRow);
      }
    } else if (distToVert <= threshold) {
      if (gy >= -0.2 && gy <= level.gridRows + 0.2) {
        return edgeKey(nearestCol, floorRow, nearestCol, floorRow + 1);
      }
    }
    return null;
  }

  private findNearestVertex(worldX: number, worldY: number): GridPoint | null {
    const level = this.currentLevel();
    const gx = (worldX - this.boardX) / this.cellSize;
    const gy = (worldY - this.boardY) / this.cellSize;
    if (gx < -0.5 || gx > level.gridCols + 0.5 || gy < -0.5 || gy > level.gridRows + 0.5) {
      return null;
    }
    return {
      x: Phaser.Math.Clamp(Math.round(gx), 0, level.gridCols),
      y: Phaser.Math.Clamp(Math.round(gy), 0, level.gridRows),
    };
  }

  private onPointerDown(pointer: Phaser.Input.Pointer): void {
    if (this.screenMode !== 'playing' || this.levelSolved) return;
    audio.unlockAndStartBgm();

    // Right-click or Shift acts as quick measuring rope on desktop
    const useRope =
      this.toolMode === 'rope' || pointer.rightButtonDown() || pointer.event?.shiftKey;

    if (useRope) {
      const v = this.findNearestVertex(pointer.x, pointer.y);
      if (v) {
        this.isDraggingRope = true;
        this.activeRope = { from: v, to: v };
        this.lastRopeDist = 0;
        this.redrawRope();
      }
      return;
    }

    const key = this.findClosestGridEdge(pointer.x, pointer.y);
    if (!key) return;

    this.isDraggingFence = true;
    const exists = this.placedEdges.has(key);
    this.dragFenceAction = exists ? 'remove' : 'add';
    this.applyFenceEdge(key, this.dragFenceAction === 'add');
  }

  private onPointerMove(pointer: Phaser.Input.Pointer): void {
    if (this.screenMode !== 'playing') return;

    if (this.isDraggingRope && this.activeRope) {
      const v = this.findNearestVertex(pointer.x, pointer.y);
      if (v && (v.x !== this.activeRope.to.x || v.y !== this.activeRope.to.y)) {
        this.activeRope.to = v;
        const dist =
          Math.abs(v.x - this.activeRope.from.x) + Math.abs(v.y - this.activeRope.from.y);
        if (dist !== this.lastRopeDist) {
          this.lastRopeDist = dist;
          audio.play('rope_stretch', 0.35);
        }
        this.redrawRope();
      }
      return;
    }

    const key = this.findClosestGridEdge(pointer.x, pointer.y);
    if (key !== this.hoverEdgeKey) {
      this.hoverEdgeKey = key;
      this.redrawHover();
    }

    if (this.isDraggingFence && this.dragFenceAction && key && !this.levelSolved) {
      this.applyFenceEdge(key, this.dragFenceAction === 'add');
    }
  }

  private onPointerUp(): void {
    this.isDraggingFence = false;
    this.dragFenceAction = null;
    this.isDraggingRope = false;
  }

  private onKeyDown(ev: KeyboardEvent): void {
    if (this.screenMode === 'title') {
      if (ev.code === 'Space' || ev.code === 'Enter') {
        ev.preventDefault();
        this.startGame();
      }
      return;
    }
    if (this.screenMode !== 'playing') return;

    const k = ev.key.toLowerCase();
    if (k === 'r') {
      this.setToolMode(this.toolMode === 'rope' ? 'fence' : 'rope');
    } else if (k === 'z') {
      this.undoLastFence();
    } else if (k === 'c') {
      this.clearAllFences();
    } else if (k === 'h') {
      this.triggerHint();
    } else if (ev.code === 'Space' || ev.code === 'Enter') {
      ev.preventDefault();
      if (this.levelSolved) {
        this.ui.hideVictory();
        this.loadLevel((this.levelIndex + 1) % LEVELS.length);
      } else {
        this.checkFenceNow();
      }
    }
  }

  setToolMode(mode: ToolMode): void {
    this.toolMode = mode;
    this.ui?.setToolMode(mode);
    if (mode === 'fence') {
      this.activeRope = null;
      this.redrawRope();
    } else {
      this.ui?.setCollieMessage(
        '📏 Measuring Rope active! Drag between any two grid corners to measure distance.',
        'normal'
      );
    }
    this.redrawHover();
  }

  private applyFenceEdge(key: string, add: boolean): void {
    const has = this.placedEdges.has(key);
    if (add && !has) {
      this.placedEdges.add(key);
      this.undoStack.push({ key, added: true });
      audio.play('fence_place', 0.62);
      this.redrawFences();
      this.refreshFenceState(true);
    } else if (!add && has) {
      this.placedEdges.delete(key);
      this.undoStack.push({ key, added: false });
      audio.play('fence_remove', 0.55);
      this.redrawFences();
      this.refreshFenceState(false);
    }
  }

  private undoLastFence(): void {
    if (this.levelSolved || this.undoStack.length === 0) return;
    const action = this.undoStack.pop()!;
    if (action.added) {
      this.placedEdges.delete(action.key);
    } else {
      this.placedEdges.add(action.key);
    }
    audio.play('fence_remove', 0.45);
    this.redrawFences();
    this.refreshFenceState(false);
  }

  private clearAllFences(): void {
    if (this.levelSolved || this.placedEdges.size === 0) return;
    this.placedEdges.clear();
    this.undoStack = [];
    this.gapAlertTimer = 0;
    audio.play('fence_remove', 0.5);
    this.redrawFences();
    this.refreshFenceState(false);
    this.ui.setCollieMessage('🐾 Pasture cleared! Ready to build a fresh fence.', 'normal');
  }

  private refreshFenceState(checkAutoSolve: boolean): FenceAnalysis {
    const level = this.currentLevel();
    const analysis = analyzePlayerFence(this.placedEdges, level);
    this.ui.updatePerimeterMeter(analysis);

    // Check if any missing side was just fully built — pop a subtle chime!
    const sides = getLevelSides(level);
    sides.forEach((side, idx) => {
      const badge = this.sideBadges[idx];
      if (badge && badge.isMissing && !badge.revealed) {
        const keys = getSideEdgeKeys(side);
        if (keys.every((k) => this.placedEdges.has(k)) && analysis.isClosedLoop) {
          badge.revealed = true;
          badge.label.setText(`${side.length} m ✓`);
          this.drawSideBadgeBg(badge);
          audio.play('deduce_chime', 0.65);
        }
      }
    });

    if (checkAutoSolve && analysis.isSolved && !this.levelSolved) {
      this.handleLevelVictory();
    } else if (analysis.remaining < 0) {
      this.ui.setCollieMessage(
        `🐾 Heads up! You are ${Math.abs(analysis.remaining)} m over the ${analysis.targetPerimeter} m wire budget.`,
        'alert'
      );
    }

    return analysis;
  }

  private checkFenceNow(): void {
    if (this.levelSolved) return;
    const analysis = analyzePlayerFence(this.placedEdges, this.currentLevel());
    this.ui.updatePerimeterMeter(analysis);

    if (analysis.isSolved) {
      this.handleLevelVictory();
      return;
    }

    // Give friendly feedback and alert animation
    audio.play('collie_alert', 0.65);
    this.triggerCollieBark();
    this.ui.setCollieMessage(analysis.feedbackMessage, 'alert');

    if (analysis.openEndpoints.length > 0) {
      this.lastOpenEndpoints = analysis.openEndpoints;
      this.gapAlertTimer = 3.2;
      this.redrawBlueprint();

      // Send nearest sheep playfully trotting toward the gap then back!
      const gap = analysis.openEndpoints[0];
      if (this.sheepActors.length > 0) {
        const s = this.sheepActors[0];
        s.targetX = Phaser.Math.Linear(s.gridX, gap.x, 0.65);
        s.targetY = Phaser.Math.Linear(s.gridY, gap.y, 0.65);
        s.pauseTimer = 0;
        s.isWanderingToGap = true;
        audio.play('sheep_baa', 0.55);
      }
    }
  }

  private triggerHint(): void {
    const level = this.currentLevel();
    const unrevealed = this.sideBadges.find((b) => b.isMissing && !b.revealed);
    if (unrevealed) {
      this.triggerHintForSide(unrevealed.sideIndex);
      return;
    }
    audio.play('collie_bark', 0.55);
    this.triggerCollieBark();
    this.ui.setCollieMessage(
      `🐾 Perimeter is the sum of all outer edges (${getTargetPerimeter(level)} m). Trace the glowing outline with no gaps!`,
      'normal'
    );
  }

  private triggerHintForSide(sideIndex: number): void {
    const level = this.currentLevel();
    const hint = level.deductionHints[sideIndex];
    audio.play('collie_bark', 0.55);
    this.triggerCollieBark();

    this.highlightedSides.clear();
    this.highlightedSides.add(sideIndex);
    if (hint) {
      for (const rel of hint.relatedSides) {
        this.highlightedSides.add(rel);
      }
      this.ui.setCollieMessage(`🐕 Hint: ${hint.text}`, 'normal');
    }
    this.highlightTimer = 5.0;
    this.redrawBlueprint();
  }

  private triggerCollieBark(): void {
    if (this.collieBarking) return;
    this.collieBarking = true;
    this.playAnimWithOrigin(this.collieSprite, 'collie_bark');
    this.collieSprite.once('animationcomplete', () => {
      this.collieBarking = false;
      this.playAnimWithOrigin(this.collieSprite, 'collie_idle');
    });
  }

  private handleLevelVictory(): void {
    this.levelSolved = true;
    this.gapAlertTimer = 0;
    const level = this.currentLevel();

    // Reveal all "?" badges with celebratory green checkmarks
    const sides = getLevelSides(level);
    this.sideBadges.forEach((badge, idx) => {
      if (badge.isMissing) {
        badge.revealed = true;
        badge.label.setText(`${sides[idx].length} m ✓`);
        this.drawSideBadgeBg(badge);
      }
    });

    // Save completion & score
    if (!this.saveData.solvedLevels.includes(level.id)) {
      this.saveData.solvedLevels.push(level.id);
      persistSaveData(this.saveData);
    }
    this.score = this.saveData.solvedLevels.length * 100;

    // Audio & animations
    audio.play('collie_bark', 0.72);
    this.time.delayedCall(220, () => audio.play('sheep_baa', 0.55));
    this.time.delayedCall(340, () => audio.play('victory_fanfare', 0.72));

    this.triggerCollieBark();
    this.ui.setCollieMessage(
      '🐾 Woof! Woof! All side lengths add up and every sheep is safe!',
      'success'
    );

    // Make every sheep hop happily!
    for (const s of this.sheepActors) {
      s.celebrating = true;
      this.playAnimWithOrigin(s.sprite, 'sheep_happy');
      s.sprite.once('animationcomplete', () => {
        s.celebrating = false;
        this.playAnimWithOrigin(s.sprite, 'sheep_idle');
      });
    }

    // Burst cheerful confetti petals
    const cx = this.boardX + (level.gridCols * this.cellSize) / 2;
    const cy = this.boardY + (level.gridRows * this.cellSize) / 2;
    const colors = [0xffe066, 0x73cf55, 0xff8a65, 0x64d2ff, 0xffffff];
    for (let i = 0; i < 42; i++) {
      const ang = (Math.PI * 2 * i) / 42 + Math.random() * 0.2;
      const spd = 90 + Math.random() * 190;
      this.particles.push({
        x: cx + (Math.random() - 0.5) * 120,
        y: cy + (Math.random() - 0.5) * 60,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 90,
        color: colors[i % colors.length],
        size: 4 + Math.random() * 5,
        life: 0,
        maxLife: 1.1 + Math.random() * 0.6,
      });
    }

    // Show Victory Modal after brief celebration moment
    this.time.delayedCall(950, () => {
      if (this.levelSolved && this.screenMode === 'playing') {
        this.ui.showVictory(this.levelIndex, level, this.saveData.solvedLevels);
      }
    });
  }

  /** Helper for automated verification & instant test solving */
  solveCurrentLevel(): void {
    if (this.screenMode !== 'playing') {
      this.startGame();
    }
    const blueprint = getBlueprintEdgeSet(this.currentLevel());
    this.placedEdges = new Set(blueprint);
    this.redrawFences();
    this.refreshFenceState(true);
  }

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.05, deltaMs / 1000);
    this.stepSimulation(dt);
  }

  private stepSimulation(dt: number): void {
    this.simTime += dt;

    if (this.highlightTimer > 0) {
      this.highlightTimer -= dt;
      if (this.highlightTimer <= 0) {
        this.highlightedSides.clear();
        this.redrawBlueprint();
      }
    }

    if (this.gapAlertTimer > 0) {
      this.gapAlertTimer -= dt;
      this.redrawBlueprint();
      if (this.gapAlertTimer <= 0) {
        this.lastOpenEndpoints = [];
        this.redrawBlueprint();
      }
    }

    // Update grazing sheep movement during gameplay
    if (this.screenMode === 'playing') {
      const level = this.currentLevel();
      for (const s of this.sheepActors) {
        if (s.celebrating) continue;

        const dx = s.targetX - s.gridX;
        const dy = s.targetY - s.gridY;
        const dist = Math.hypot(dx, dy);

        if (dist > 0.05) {
          const step = Math.min(dist, s.speed * dt);
          s.gridX += (dx / dist) * step;
          s.gridY += (dy / dist) * step;
          s.facingRight = dx >= 0;
          s.sprite.setFlipX(!s.facingRight);
          this.playAnimWithOrigin(s.sprite, 'sheep_walk');
        } else {
          this.playAnimWithOrigin(s.sprite, 'sheep_idle');
          s.pauseTimer -= dt;
          if (s.pauseTimer <= 0) {
            s.pauseTimer = 1.8 + Math.random() * 2.4;
            if (s.isWanderingToGap) {
              // Return gently inside pasture
              s.isWanderingToGap = false;
              const home = level.sheep[0];
              s.targetX = home.x;
              s.targetY = home.y;
            } else {
              // Pick a gentle nearby grazing point strictly inside the pasture polygon
              for (let tries = 0; tries < 8; tries++) {
                const candX = s.gridX + (Math.random() - 0.5) * 1.4;
                const candY = s.gridY + (Math.random() - 0.5) * 1.2;
                if (
                  isPointInPolygon(candX, candY, level.vertices) &&
                  isPointInPolygon(candX + 0.25, candY, level.vertices) &&
                  isPointInPolygon(candX - 0.25, candY, level.vertices) &&
                  isPointInPolygon(candX, candY + 0.25, level.vertices) &&
                  isPointInPolygon(candX, candY - 0.25, level.vertices)
                ) {
                  s.targetX = candX;
                  s.targetY = candY;
                  break;
                }
              }
            }
          }
        }

        const sx = this.boardX + s.gridX * this.cellSize;
        const sy = this.boardY + s.gridY * this.cellSize;
        s.sprite.setPosition(sx, sy);
        s.shadow.setPosition(sx, sy - 2);
      }
    }

    // Update celebration confetti particles
    if (this.particles.length > 0) {
      this.vfxGfx.clear();
      for (let i = this.particles.length - 1; i >= 0; i--) {
        const p = this.particles[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          this.particles.splice(i, 1);
          continue;
        }
        p.vy += 260 * dt;
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        const alpha = 1 - p.life / p.maxLife;
        this.vfxGfx.fillStyle(p.color, alpha);
        this.vfxGfx.fillCircle(p.x, p.y, p.size);
      }
    } else {
      this.vfxGfx.clear();
    }
  }

  private registerGameHandle(): void {
    const self = this;
    window.game = {
      get state() {
        const lvl = self.currentLevel();
        const target = getTargetPerimeter(lvl);
        return {
          screen: self.screenMode,
          score: self.score,
          lives: 3,
          levelIndex: self.levelIndex,
          levelCount: LEVELS.length,
          placedFence: self.placedEdges.size,
          targetPerimeter: target,
          remainingWire: target - self.placedEdges.size,
          toolMode: self.toolMode,
          blueprintVisible: self.blueprintVisible,
          solvedLevels: [...self.saveData.solvedLevels],
          player: {
            x: Math.round(self.collieSprite?.x ?? 0),
            y: Math.round(self.collieSprite?.y ?? 0),
          },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(dt);
        }
      },
      pause() {
        self.scene.pause();
      },
      resume() {
        self.scene.resume();
      },
      startGame() {
        self.startGame();
      },
      loadLevel(index: number) {
        if (self.screenMode === 'title') {
          self.levelIndex = index;
          self.startGame();
        } else {
          self.loadLevel(index, true);
        }
      },
      solveCurrentLevel() {
        self.solveCurrentLevel();
      },
      setTool(mode: ToolMode) {
        self.setToolMode(mode);
      },
    };
  }
}
