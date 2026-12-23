import Phaser from 'phaser';
import { BrushMode } from '../types';
import { getColorById } from '../commissions';

export interface MosaicCallbacks {
  onReady: () => void;
  onGridChanged: (paintedCount: number) => void;
  onPaintTenth: () => void;
  onPaintHundredth: () => void;
  onScrape: () => void;
}

interface SparkleMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: number;
}

interface PopFlash {
  col: number;
  row: number;
  t: number;
  color: number;
}

interface CrackSegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
}

const GRID_SIZE = 10;

export class MosaicScene extends Phaser.Scene {
  private callbacks!: MosaicCallbacks;

  /** 10x10 grid storing color ID or null (row-major: grid[row][col]) */
  private grid: (string | null)[][] = [];
  private brushMode: BrushMode = 'tenth';
  private selectedColorId = 'ruby';
  private interactiveEnabled = false;
  private isTitleShowcase = true;

  // Layout geometry in canvas pixels
  private boardX = 0;
  private boardY = 0;
  private boardSize = 400;
  private cellSize = 40;

  // Display objects
  private bgImage?: Phaser.GameObjects.Image;
  private frameGfx?: Phaser.GameObjects.Graphics;
  private paneGfx?: Phaser.GameObjects.Graphics;
  private glassOverlay?: Phaser.GameObjects.TileSprite;
  private leadGfx?: Phaser.GameObjects.Graphics;
  private hoverGfx?: Phaser.GameObjects.Graphics;
  private fxGfx?: Phaser.GameObjects.Graphics;
  private sunbeamGfx?: Phaser.GameObjects.Graphics;
  private colLabels: Phaser.GameObjects.Text[] = [];

  // Interaction state
  private hoverCol = -1;
  private hoverRow = -1;
  private isPointerDown = false;
  private dragAction: 'paint' | 'erase' = 'paint';
  private lastDraggedKey = '';

  // Visual effect state
  private elapsed = 0;
  private popFlashes: PopFlash[] = [];
  private sparkles: SparkleMote[] = [];
  private warningActive = false;
  private warningTimer = 0;
  private warningPaneKeys = new Set<string>();
  private crackSegments: CrackSegment[] = [];
  private crackAlpha = 0;
  private sunlightActive = false;
  private sunlightIntensity = 0;

  // Bound resize handler reference for clean teardown
  private handleResizeBound = () => this.relayout();

  constructor() {
    super({ key: 'MosaicScene' });
  }

  init(data?: { callbacks?: MosaicCallbacks }): void {
    if (data?.callbacks) {
      this.callbacks = data.callbacks;
    }
    this.grid = Array.from({ length: GRID_SIZE }, () =>
      Array<string | null>(GRID_SIZE).fill(null)
    );
    this.hoverCol = -1;
    this.hoverRow = -1;
    this.isPointerDown = false;
    this.warningActive = false;
    this.warningTimer = 0;
    this.warningPaneKeys.clear();
    this.crackSegments = [];
    this.crackAlpha = 0;
    this.sunlightActive = false;
    this.sunlightIntensity = 0;
    this.popFlashes = [];
    this.sparkles = [];
    this.interactiveEnabled = false;
    this.isTitleShowcase = true;
  }

  preload(): void {
    this.load.image('cathedral_bg', 'assets/backgrounds/cathedral_workshop.png');
    this.load.image('glass_tex', 'assets/backgrounds/glass_texture.png');
  }

  create(): void {
    // 1. Atmospheric Cathedral Backdrop
    this.bgImage = this.add.image(0, 0, 'cathedral_bg').setOrigin(0.5, 0.5).setDepth(0);

    // 2. Stone & Brass Frame Graphics
    this.frameGfx = this.add.graphics().setDepth(2);

    // 3. Stained-Glass Panes Layer
    this.paneGfx = this.add.graphics().setDepth(4);

    // 4. Antique Seeded Cathedral Glass Surface Overlay (clipped to board bounds)
    this.glassOverlay = this.add
      .tileSprite(0, 0, 400, 400, 'glass_tex')
      .setOrigin(0, 0)
      .setAlpha(0.09)
      .setBlendMode(Phaser.BlendModes.NORMAL)
      .setDepth(5);

    // 5. Crisp Black Lead Cames
    this.leadGfx = this.add.graphics().setDepth(6);

    // 6. Hover Preview Outline
    this.hoverGfx = this.add.graphics().setDepth(7);

    // 7. Crack / Warning / Sparkle FX Layer
    this.fxGfx = this.add.graphics().setDepth(8);

    // 8. Radiant Sunlight Beams Layer
    this.sunbeamGfx = this.add
      .graphics()
      .setBlendMode(Phaser.BlendModes.ADD)
      .setDepth(9);

    // 9. Tenth Column Labels (0.1 .. 1.0)
    this.colLabels = [];
    for (let c = 0; c < GRID_SIZE; c++) {
      const labelText = c === 9 ? '1.0' : `0.${c + 1}`;
      const txt = this.add
        .text(0, 0, labelText, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '12px',
          color: '#e9cc84',
          stroke: '#0c0d11',
          strokeThickness: 3,
        })
        .setOrigin(0.5, 1)
        .setDepth(7);
      this.colLabels.push(txt);
    }

    // Seed decorative showcase mosaic while on the Title overlay
    this.seedTitleShowcasePattern();

    // Input listeners
    this.input.mouse?.disableContextMenu();
    this.input.on('pointermove', (p: Phaser.Input.Pointer) => this.onPointerMove(p));
    this.input.on('pointerdown', (p: Phaser.Input.Pointer) => this.onPointerDown(p));
    this.input.on('pointerup', () => this.onPointerUp());
    this.input.on('gameout', () => {
      this.hoverCol = -1;
      this.hoverRow = -1;
      this.isPointerDown = false;
    });

    // Responsive layout hook
    this.scale.on('resize', this.handleResizeBound);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResizeBound);
    });

    // Wait a tick for DOM layout to settle, then layout immediately too
    this.relayout();
    this.time.delayedCall(60, () => this.relayout());

    this.callbacks?.onReady();
  }

  private seedTitleShowcasePattern(): void {
    const palette = ['ruby', 'amber', 'sapphire', 'emerald', 'amethyst', 'turquoise'];
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const dx = Math.abs(c - 4.5);
        const dy = Math.abs(r - 4.5);
        const dist = dx + dy;
        if (dist <= 6.2) {
          const idx = Math.floor(dist) % palette.length;
          this.grid[r][c] = palette[idx];
        } else {
          this.grid[r][c] = null;
        }
      }
    }
  }

  public startGameplay(): void {
    this.isTitleShowcase = false;
    this.interactiveEnabled = true;
    this.clearBoard(true);
    this.relayout();
  }

  public setInteractive(enabled: boolean): void {
    this.interactiveEnabled = enabled;
    if (!enabled) {
      this.isPointerDown = false;
      this.hoverCol = -1;
      this.hoverRow = -1;
    }
  }

  public setBrushMode(mode: BrushMode): void {
    this.brushMode = mode;
  }

  public setSelectedColor(colorId: string): void {
    this.selectedColorId = colorId;
  }

  public getPaintedCount(): number {
    let count = 0;
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        if (this.grid[r][c] !== null) count++;
      }
    }
    return count;
  }

  public clearBoard(silent = false): void {
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        this.grid[r][c] = null;
      }
    }
    this.clearFeedbackEffects();
    this.redrawPanes();
    if (!silent) {
      this.callbacks?.onScrape();
    }
    this.callbacks?.onGridChanged(0);
  }

  public clearFeedbackEffects(): void {
    this.warningActive = false;
    this.warningTimer = 0;
    this.warningPaneKeys.clear();
    this.crackSegments = [];
    this.crackAlpha = 0;
    this.sunlightActive = false;
    this.sunlightIntensity = 0;
  }

  public paintColumnDirect(col: number): void {
    if (col < 0 || col >= GRID_SIZE) return;
    this.clearWarningOnly();
    const colorId = this.brushMode === 'scrape' ? null : this.selectedColorId;
    for (let r = 0; r < GRID_SIZE; r++) {
      this.grid[r][col] = colorId;
      if (colorId) {
        this.addPopFlash(col, r, getColorById(colorId).glowHex);
      }
    }
    if (colorId) {
      this.callbacks?.onPaintTenth();
    } else {
      this.callbacks?.onScrape();
    }
    this.redrawPanes();
    this.callbacks?.onGridChanged(this.getPaintedCount());
  }

  public paintCellDirect(col: number, row: number): void {
    if (col < 0 || col >= GRID_SIZE || row < 0 || row >= GRID_SIZE) return;
    this.clearWarningOnly();
    const colorId = this.brushMode === 'scrape' ? null : this.selectedColorId;
    this.grid[row][col] = colorId;
    if (colorId) {
      this.addPopFlash(col, row, getColorById(colorId).glowHex);
      this.callbacks?.onPaintHundredth();
    } else {
      this.callbacks?.onScrape();
    }
    this.redrawPanes();
    this.callbacks?.onGridChanged(this.getPaintedCount());
  }

  private clearWarningOnly(): void {
    this.warningActive = false;
    this.warningPaneKeys.clear();
  }

  /** Called when the player submits a wrong total: soft crack lines + amber warning pulse */
  public triggerCrackWarning(targetHundredths: number): void {
    const paintedCoords: Array<{ c: number; r: number }> = [];
    for (let c = 0; c < GRID_SIZE; c++) {
      for (let r = 0; r < GRID_SIZE; r++) {
        if (this.grid[r][c] !== null) {
          paintedCoords.push({ c, r });
        }
      }
    }

    this.warningActive = true;
    this.warningTimer = 0;
    this.warningPaneKeys.clear();

    if (paintedCoords.length > targetHundredths) {
      // Pulse the excess panes in soft amber
      const excess = paintedCoords.slice(targetHundredths);
      for (const p of excess) {
        this.warningPaneKeys.add(`${p.c},${p.r}`);
      }
    } else if (paintedCoords.length > 0) {
      // Pulse painted panes softly to invite adding more
      for (const p of paintedCoords) {
        this.warningPaneKeys.add(`${p.c},${p.r}`);
      }
    } else {
      // Empty grid: pulse the first column lightly as a hint
      for (let r = 0; r < GRID_SIZE; r++) {
        this.warningPaneKeys.add(`0,${r}`);
      }
    }

    // Generate delicate branching glass cracks across the center of the window
    this.crackSegments = [];
    this.crackAlpha = 0.92;
    const cx = this.boardX + this.boardSize * 0.5;
    const cy = this.boardY + this.boardSize * 0.5;
    const branches = 5;
    for (let b = 0; b < branches; b++) {
      let angle = (b / branches) * Math.PI * 2 + 0.35;
      let px = cx + Math.cos(angle) * (this.boardSize * 0.04);
      let py = cy + Math.sin(angle) * (this.boardSize * 0.04);
      const steps = 4;
      for (let s = 0; s < steps; s++) {
        angle += ((s % 2 === 0 ? 1 : -1) * 0.32);
        const len = this.boardSize * (0.08 + s * 0.025);
        const nx = px + Math.cos(angle) * len;
        const ny = py + Math.sin(angle) * len;
        this.crackSegments.push({ x1: px, y1: py, x2: nx, y2: ny });
        px = nx;
        py = ny;
      }
    }
  }

  /** Called when the painted area matches the exact decimal/fraction commission */
  public triggerSunlightReveal(): void {
    this.clearWarningOnly();
    this.crackAlpha = 0;
    this.sunlightActive = true;
    this.sunlightIntensity = 0.05;

    // Burst of radiant golden sparkles across painted panes
    for (let i = 0; i < 42; i++) {
      this.spawnSparkle(true);
    }
  }

  private spawnSparkle(burst = false): void {
    const x = this.boardX + Math.random() * this.boardSize;
    const y = this.boardY + Math.random() * this.boardSize;
    const colors = [0xfff4c2, 0xffe082, 0xffffff, 0x99f2ff, 0xffb3d9];
    this.sparkles.push({
      x,
      y,
      vx: (Math.random() - 0.5) * (burst ? 48 : 16),
      vy: -14 - Math.random() * (burst ? 46 : 22),
      size: 2 + Math.random() * (burst ? 4.5 : 3),
      alpha: 0.95,
      life: 0,
      maxLife: 0.75 + Math.random() * 1.0,
      color: colors[Math.floor(Math.random() * colors.length)],
    });
  }

  private addPopFlash(col: number, row: number, color: number): void {
    this.popFlashes.push({ col, row, t: 0, color });
  }

  public relayout(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    if (w <= 0 || h <= 0) return;

    // Cover background cleanly
    if (this.bgImage) {
      this.bgImage.setPosition(w * 0.5, h * 0.5);
      const texW = this.bgImage.width || 2048;
      const texH = this.bgImage.height || 1024;
      const bgScale = Math.max(w / texW, h / texH);
      this.bgImage.setScale(bgScale);
    }

    // Measure the DOM center play slot (#window-slot) so the 10x10 window never overlaps HUD panels
    const slotEl = document.getElementById('window-slot');
    let slotLeft = 280;
    let slotTop = 64;
    let slotW = Math.max(200, w - 540);
    let slotH = Math.max(200, h - 80);

    if (slotEl) {
      const rect = slotEl.getBoundingClientRect();
      if (rect.width > 80 && rect.height > 80) {
        slotLeft = rect.left;
        slotTop = rect.top;
        slotW = rect.width;
        slotH = rect.height;
      }
    }

    const labelPadTop = 30;
    const framePad = 18;
    const availW = Math.max(160, slotW - framePad * 2);
    const availH = Math.max(160, slotH - framePad * 2 - labelPadTop);
    const rawSize = Math.min(availW, availH, 540);
    // Keep cellSize an integer so crisp black lead lines never blur across subpixels
    this.cellSize = Math.max(16, Math.floor(rawSize / GRID_SIZE));
    this.boardSize = this.cellSize * GRID_SIZE;
    this.boardX = Math.round(slotLeft + (slotW - this.boardSize) * 0.5);
    this.boardY = Math.round(slotTop + labelPadTop + (slotH - labelPadTop - this.boardSize) * 0.5);

    if (this.glassOverlay) {
      this.glassOverlay.setPosition(this.boardX, this.boardY);
      this.glassOverlay.setSize(this.boardSize, this.boardSize);
      this.glassOverlay.setTileScale(0.42, 0.42);
    }

    // Reposition tenth labels cleanly above the stone frame bezel
    const labelFontPx = this.cellSize < 28 ? 10 : 12;
    for (let c = 0; c < GRID_SIZE; c++) {
      const txt = this.colLabels[c];
      if (txt) {
        txt.setFontSize(labelFontPx);
        txt.setPosition(
          this.boardX + c * this.cellSize + this.cellSize * 0.5,
          this.boardY - 17
        );
      }
    }

    this.drawStoneFrame();
    this.redrawPanes();
    this.drawLeadGrid();
  }

  private drawStoneFrame(): void {
    if (!this.frameGfx) return;
    const g = this.frameGfx;
    g.clear();

    const pad = 14;
    const fx = this.boardX - pad;
    const fy = this.boardY - pad;
    const fw = this.boardSize + pad * 2;
    const fh = this.boardSize + pad * 2;

    // Soft outer shadow
    g.fillStyle(0x050408, 0.72);
    g.fillRoundedRect(fx - 6, fy - 4, fw + 12, fh + 14, 14);

    // Carved dark gothic stone surround
    g.fillStyle(0x241f2b, 0.96);
    g.fillRoundedRect(fx, fy, fw, fh, 10);

    // Subtle stone inner bevel & gilded brass trim
    g.lineStyle(2.5, 0xd4a853, 0.85);
    g.strokeRoundedRect(fx + 2, fy + 2, fw - 4, fh - 4, 8);

    // Corner brass rivets / rosettes
    const corners = [
      [fx + 7, fy + 7],
      [fx + fw - 7, fy + 7],
      [fx + 7, fy + fh - 7],
      [fx + fw - 7, fy + fh - 7],
    ];
    for (const [cx, cy] of corners) {
      g.fillStyle(0xf0c96e, 0.95);
      g.fillCircle(cx, cy, 3);
      g.lineStyle(1, 0x0c0d11, 0.9);
      g.strokeCircle(cx, cy, 3);
    }

    // Dark recessed backing behind the 10x10 glass panes
    g.fillStyle(0x0c0d12, 1);
    g.fillRect(this.boardX - 2, this.boardY - 2, this.boardSize + 4, this.boardSize + 4);
  }

  private redrawPanes(): void {
    if (!this.paneGfx) return;
    const g = this.paneGfx;
    g.clear();

    const cs = this.cellSize;
    const sunBoost = this.sunlightActive ? 0.25 * this.sunlightIntensity : 0;

    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const px = this.boardX + c * cs;
        const py = this.boardY + r * cs;
        const colorId = this.grid[r][c];

        if (colorId === null) {
          // Unpainted frosted cathedral lead-glass
          const checkerTint = (r + c) % 2 === 0 ? 0x1b1e2c : 0x171a26;
          g.fillStyle(checkerTint, 0.94);
          g.fillRect(px + 1, py + 1, cs - 2, cs - 2);
          // Very faint top bevel
          g.fillStyle(0xffffff, 0.04);
          g.fillRect(px + 2, py + 2, cs - 4, Math.max(2, cs * 0.22));
        } else {
          const gc = getColorById(colorId);
          // Rich jewel base
          g.fillStyle(gc.hex, 0.96);
          g.fillRect(px + 1, py + 1, cs - 2, cs - 2);

          // Inner luminous stained-glass core glow
          const inset = Math.max(3, Math.floor(cs * 0.14));
          g.fillStyle(gc.glowHex, 0.38 + sunBoost);
          g.fillRect(px + inset, py + inset, cs - inset * 2, cs - inset * 2);

          // Upper-left glass facet sheen
          g.fillStyle(0xffffff, 0.22 + sunBoost * 0.6);
          g.fillTriangle(
            px + 2,
            py + 2,
            px + cs * 0.65,
            py + 2,
            px + 2,
            py + cs * 0.55
          );

          // Bottom-right subtle depth shadow inside the lead came
          g.fillStyle(0x08070d, 0.24);
          g.fillRect(px + 2, py + cs - Math.max(3, cs * 0.14), cs - 4, Math.max(2, cs * 0.12));
        }
      }
    }
  }

  private drawLeadGrid(): void {
    if (!this.leadGfx) return;
    const g = this.leadGfx;
    g.clear();

    const bx = this.boardX;
    const by = this.boardY;
    const bs = this.boardSize;
    const cs = this.cellSize;

    // Horizontal lead lines (hundredths rows)
    g.lineStyle(2, 0x0a0b0f, 0.98);
    for (let r = 0; r <= GRID_SIZE; r++) {
      const y = by + r * cs;
      g.lineBetween(bx, y, bx + bs, y);
    }

    // Vertical lead lines (slightly thicker so 10 tenths columns read effortlessly!)
    for (let c = 0; c <= GRID_SIZE; c++) {
      const x = bx + c * cs;
      const isOuter = c === 0 || c === GRID_SIZE;
      g.lineStyle(isOuter ? 4 : 3, 0x0a0b0f, 1);
      g.lineBetween(x, by, x, by + bs);
    }

    // Outer crisp dark lead border
    g.lineStyle(4, 0x08090c, 1);
    g.strokeRect(bx, by, bs, bs);
  }

  private pointerToCell(p: Phaser.Input.Pointer): { col: number; row: number } | null {
    const col = Math.floor((p.x - this.boardX) / this.cellSize);
    const row = Math.floor((p.y - this.boardY) / this.cellSize);
    if (col < 0 || col >= GRID_SIZE || row < 0 || row >= GRID_SIZE) {
      return null;
    }
    return { col, row };
  }

  private onPointerMove(p: Phaser.Input.Pointer): void {
    if (!this.interactiveEnabled) return;
    const cell = this.pointerToCell(p);
    if (!cell) {
      this.hoverCol = -1;
      this.hoverRow = -1;
      return;
    }
    this.hoverCol = cell.col;
    this.hoverRow = cell.row;

    if (this.isPointerDown) {
      this.applyBrushAt(cell.col, cell.row, true);
    }
  }

  private onPointerDown(p: Phaser.Input.Pointer): void {
    if (!this.interactiveEnabled) return;
    const cell = this.pointerToCell(p);
    if (!cell) return;

    this.hoverCol = cell.col;
    this.hoverRow = cell.row;
    this.isPointerDown = true;
    this.lastDraggedKey = '';

    // Determine gesture intent (paint vs erase) on initial tap
    const forceErase = p.rightButtonDown() || this.brushMode === 'scrape';
    if (forceErase) {
      this.dragAction = 'erase';
    } else if (this.brushMode === 'tenth') {
      // If the entire column is already painted with the exact selected color, toggle it off
      let allSame = true;
      for (let r = 0; r < GRID_SIZE; r++) {
        if (this.grid[r][cell.col] !== this.selectedColorId) {
          allSame = false;
          break;
        }
      }
      this.dragAction = allSame ? 'erase' : 'paint';
    } else {
      // Hundredths mode: toggle off if clicking the same color
      this.dragAction =
        this.grid[cell.row][cell.col] === this.selectedColorId ? 'erase' : 'paint';
    }

    this.applyBrushAt(cell.col, cell.row, false);
  }

  private onPointerUp(): void {
    this.isPointerDown = false;
    this.lastDraggedKey = '';
  }

  private applyBrushAt(col: number, row: number, isDrag: boolean): void {
    const effectiveMode: BrushMode =
      this.dragAction === 'erase' && this.brushMode !== 'tenth' ? 'scrape' : this.brushMode;

    if (effectiveMode === 'tenth') {
      const key = `col:${col}`;
      if (isDrag && this.lastDraggedKey === key) return;
      this.lastDraggedKey = key;

      this.clearWarningOnly();
      const targetColor = this.dragAction === 'erase' ? null : this.selectedColorId;
      let changed = false;
      for (let r = 0; r < GRID_SIZE; r++) {
        if (this.grid[r][col] !== targetColor) {
          this.grid[r][col] = targetColor;
          changed = true;
          if (targetColor) {
            this.addPopFlash(col, r, getColorById(targetColor).glowHex);
          }
        }
      }
      if (changed) {
        if (targetColor) {
          this.callbacks?.onPaintTenth();
        } else {
          this.callbacks?.onScrape();
        }
        this.redrawPanes();
        this.callbacks?.onGridChanged(this.getPaintedCount());
      }
      return;
    }

    // Single-pane (hundredth or scrape)
    const key = `${col},${row}`;
    if (isDrag && this.lastDraggedKey === key) return;
    this.lastDraggedKey = key;

    const targetColor = this.dragAction === 'erase' ? null : this.selectedColorId;
    if (this.grid[row][col] !== targetColor) {
      this.clearWarningOnly();
      this.grid[row][col] = targetColor;
      if (targetColor) {
        this.addPopFlash(col, row, getColorById(targetColor).glowHex);
        this.callbacks?.onPaintHundredth();
      } else {
        this.callbacks?.onScrape();
      }
      this.redrawPanes();
      this.callbacks?.onGridChanged(this.getPaintedCount());
    }
  }

  public stepSimulation(dtSec: number): void {
    this.elapsed += dtSec;

    // Update pop flashes
    for (let i = this.popFlashes.length - 1; i >= 0; i--) {
      this.popFlashes[i].t += dtSec * 4.5;
      if (this.popFlashes[i].t >= 1) {
        this.popFlashes.splice(i, 1);
      }
    }

    // Update warning amber pulse & crack fade
    if (this.warningActive) {
      this.warningTimer += dtSec;
    }
    if (this.crackAlpha > 0) {
      this.crackAlpha = Math.max(0, this.crackAlpha - dtSec * 0.55);
    }

    // Update sunlight reveal beams & sparkles
    if (this.sunlightActive) {
      const prev = this.sunlightIntensity;
      this.sunlightIntensity = Math.min(1, this.sunlightIntensity + dtSec * 2.2);
      if (Math.abs(this.sunlightIntensity - prev) > 0.01) {
        this.redrawPanes();
      }
      if (Math.random() < dtSec * 18) {
        this.spawnSparkle(false);
      }
    } else if (this.isTitleShowcase && Math.random() < dtSec * 5) {
      this.spawnSparkle(false);
    }

    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const s = this.sparkles[i];
      s.life += dtSec;
      s.x += s.vx * dtSec;
      s.y += s.vy * dtSec;
      s.alpha = Math.max(0, 1 - s.life / s.maxLife);
      if (s.life >= s.maxLife) {
        this.sparkles.splice(i, 1);
      }
    }

    this.renderHoverPreview();
    this.renderFxLayer();
    this.renderSunbeams();
  }

  update(_time: number, delta: number): void {
    const dtSec = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dtSec);
  }

  private renderHoverPreview(): void {
    if (!this.hoverGfx) return;
    const g = this.hoverGfx;
    g.clear();

    if (!this.interactiveEnabled || this.hoverCol < 0 || this.hoverRow < 0) {
      return;
    }

    const cs = this.cellSize;
    const activeColor = getColorById(this.selectedColorId);

    if (this.brushMode === 'tenth') {
      const x = this.boardX + this.hoverCol * cs;
      g.fillStyle(activeColor.glowHex, 0.22);
      g.fillRect(x + 2, this.boardY + 2, cs - 4, this.boardSize - 4);
      g.lineStyle(2.5, 0xffe699, 0.92);
      g.strokeRect(x + 1.5, this.boardY + 1.5, cs - 3, this.boardSize - 3);
    } else if (this.brushMode === 'hundredth') {
      const x = this.boardX + this.hoverCol * cs;
      const y = this.boardY + this.hoverRow * cs;
      g.fillStyle(activeColor.glowHex, 0.28);
      g.fillRect(x + 2, y + 2, cs - 4, cs - 4);
      g.lineStyle(2.5, 0xffe699, 0.95);
      g.strokeRect(x + 1.5, y + 1.5, cs - 3, cs - 3);
    } else {
      // Scrape mode outline
      const x = this.boardX + this.hoverCol * cs;
      const y = this.boardY + this.hoverRow * cs;
      g.fillStyle(0xffffff, 0.14);
      g.fillRect(x + 2, y + 2, cs - 4, cs - 4);
      g.lineStyle(2, 0xe8dfd0, 0.85);
      g.strokeRect(x + 2, y + 2, cs - 4, cs - 4);
    }
  }

  private renderFxLayer(): void {
    if (!this.fxGfx) return;
    const g = this.fxGfx;
    g.clear();

    const cs = this.cellSize;

    // 1. Pop flashes on newly painted panes
    for (const pf of this.popFlashes) {
      const alpha = (1 - pf.t) * 0.65;
      const px = this.boardX + pf.col * cs;
      const py = this.boardY + pf.row * cs;
      g.fillStyle(0xffffff, alpha);
      g.fillRect(px + 2, py + 2, cs - 4, cs - 4);
    }

    // 2. Soft amber warning pulse on wrong answer
    if (this.warningActive && this.warningPaneKeys.size > 0) {
      const pulse = 0.28 + 0.34 * (0.5 + 0.5 * Math.sin(this.warningTimer * 6.5));
      for (const key of this.warningPaneKeys) {
        const [cStr, rStr] = key.split(',');
        const c = Number(cStr);
        const r = Number(rStr);
        const px = this.boardX + c * cs;
        const py = this.boardY + r * cs;
        g.fillStyle(0xffb347, pulse);
        g.fillRect(px + 2, py + 2, cs - 4, cs - 4);
        g.lineStyle(2, 0xffd27a, pulse + 0.2);
        g.strokeRect(px + 2, py + 2, cs - 4, cs - 4);
      }
    }

    // 3. Soft glass crack lines
    if (this.crackAlpha > 0.01) {
      g.lineStyle(2, 0xfff0d4, this.crackAlpha);
      for (const seg of this.crackSegments) {
        g.lineBetween(seg.x1, seg.y1, seg.x2, seg.y2);
      }
    }

    // 4. Floating diamond sparkles
    for (const s of this.sparkles) {
      g.fillStyle(s.color, s.alpha);
      const r = s.size;
      g.fillTriangle(s.x, s.y - r, s.x + r * 0.55, s.y, s.x, s.y + r);
      g.fillTriangle(s.x, s.y - r, s.x - r * 0.55, s.y, s.x, s.y + r);
      g.fillTriangle(s.x - r, s.y, s.x, s.y - r * 0.55, s.x + r, s.y);
      g.fillTriangle(s.x - r, s.y, s.x, s.y + r * 0.55, s.x + r, s.y);
    }
  }

  private renderSunbeams(): void {
    if (!this.sunbeamGfx) return;
    const g = this.sunbeamGfx;
    g.clear();

    if (!this.sunlightActive && !this.isTitleShowcase) return;

    const power = this.sunlightActive
      ? this.sunlightIntensity
      : 0.22 + 0.08 * Math.sin(this.elapsed * 1.4);

    const bx = this.boardX;
    const by = this.boardY;
    const bs = this.boardSize;

    // Diagonal golden cathedral sunbeams streaming through the 10x10 window
    const rayCount = 4;
    for (let i = 0; i < rayCount; i++) {
      const sway = Math.sin(this.elapsed * 0.9 + i * 1.4) * 14;
      const topX = bx + bs * (0.12 + i * 0.24) + sway;
      const rayW = bs * 0.14;
      const alpha = (0.14 + 0.06 * Math.sin(this.elapsed * 2 + i)) * power;

      g.fillStyle(0xffe7a3, alpha);
      g.fillPoints(
        [
          new Phaser.Math.Vector2(topX, by - 30),
          new Phaser.Math.Vector2(topX + rayW, by - 30),
          new Phaser.Math.Vector2(topX + rayW + bs * 0.35, by + bs + 60),
          new Phaser.Math.Vector2(topX + bs * 0.2, by + bs + 60),
        ],
        true
      );
    }

    // Radiant golden halo around the completed window
    if (this.sunlightActive) {
      g.lineStyle(6, 0xffe699, 0.45 * power);
      g.strokeRect(bx - 3, by - 3, bs + 6, bs + 6);
    }
  }
}
