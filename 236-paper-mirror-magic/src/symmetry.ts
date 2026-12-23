import { AxisLevelConfig, GridLevelConfig, GridMirrorType, Vec2 } from './types';

/** Normalize any angle in degrees into [0, 180) since a reflection axis is undirected. */
export function normalizeAxisAngle(deg: number): number {
  let a = deg % 180;
  if (a < 0) a += 180;
  if (a >= 179.999) a = 0;
  return a;
}

/** Smallest angular difference between two undirected axis angles in [0, 90]. */
export function axisAngleDiff(aDeg: number, bDeg: number): number {
  const a = normalizeAxisAngle(aDeg);
  const b = normalizeAxisAngle(bDeg);
  const diff = Math.abs(a - b);
  return Math.min(diff, 180 - diff);
}

/** Gently snap axis angle toward clean 15-degree craft notches when close. */
export function snapAxisAngle(deg: number, snapThresholdDeg = 4.5): number {
  const norm = normalizeAxisAngle(deg);
  const step = 15;
  const nearest = Math.round(norm / step) * step;
  if (Math.abs(norm - nearest) <= snapThresholdDeg) {
    return normalizeAxisAngle(nearest);
  }
  return norm;
}

/** Check if an angle matches one of the level's valid symmetry axes within tolerance. */
export function matchValidAxis(
  angleDeg: number,
  validAngles: number[],
  toleranceDeg = 5.5,
): number | null {
  for (const valid of validAngles) {
    if (axisAngleDiff(angleDeg, valid) <= toleranceDeg) {
      return normalizeAxisAngle(valid);
    }
  }
  return null;
}

/**
 * Offscreen XOR-based pixel-exact symmetric difference mask for Axis Placement mode.
 * Draws the original polygon & cutouts, XORs with its reflection across `angleDeg`,
 * and tints the remaining mismatched regions crimson red.
 */
export class SymmetryMaskHelper {
  private canvas: HTMLCanvasElement;
  private ctx: CanvasRenderingContext2D;
  private size: number;

  constructor(size = 256) {
    this.size = size;
    this.canvas = document.createElement('canvas');
    this.canvas.width = size;
    this.canvas.height = size;
    const ctx = this.canvas.getContext('2d');
    if (!ctx) throw new Error('Failed to create offscreen 2D context');
    this.ctx = ctx;
  }

  private traceShape(ctx: CanvasRenderingContext2D, polygon: Vec2[], cutouts: Vec2[][] | undefined, radius: number): void {
    ctx.beginPath();
    for (let i = 0; i < polygon.length; i++) {
      const px = polygon[i].x * radius;
      const py = polygon[i].y * radius;
      if (i === 0) ctx.moveTo(px, py);
      else ctx.lineTo(px, py);
    }
    ctx.closePath();

    if (cutouts) {
      for (const hole of cutouts) {
        for (let i = 0; i < hole.length; i++) {
          const px = hole[i].x * radius;
          const py = hole[i].y * radius;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
      }
    }
  }

  /**
   * Rebuilds the red mismatch canvas for the given level and axis angle.
   * Returns the offscreen canvas ready to draw centered on the medallion.
   */
  public renderMismatchCanvas(
    level: AxisLevelConfig,
    angleDeg: number,
    pulseAlpha: number,
  ): HTMLCanvasElement {
    const ctx = this.ctx;
    const s = this.size;
    const half = s / 2;
    const radius = half * 0.92;
    const rad = (angleDeg * Math.PI) / 180;

    ctx.clearRect(0, 0, s, s);

    // 1. Draw original polygon
    ctx.save();
    ctx.translate(half, half);
    ctx.globalCompositeOperation = 'source-over';
    ctx.fillStyle = '#FFFFFF';
    this.traceShape(ctx, level.polygon, level.cutouts, radius);
    ctx.fill('evenodd');

    // 2. XOR with reflected polygon across line at angle `rad`
    ctx.globalCompositeOperation = 'xor';
    ctx.rotate(rad);
    ctx.scale(1, -1);
    ctx.rotate(-rad);
    this.traceShape(ctx, level.polygon, level.cutouts, radius);
    ctx.fill('evenodd');

    // 3. Tint remaining symmetric-difference pixels pulsing crimson red
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.globalCompositeOperation = 'source-in';
    ctx.fillStyle = `rgba(255, 46, 59, ${pulseAlpha.toFixed(3)})`;
    ctx.fillRect(0, 0, s, s);
    ctx.restore();

    return this.canvas;
  }
}

/** Determine whether cell (r, c) is on the locked pattern side of a grid level. */
export function isCellLocked(r: number, c: number, gridSize: number, mirrorType: GridMirrorType): boolean {
  const half = gridSize / 2;
  switch (mirrorType) {
    case 'vertical':
      return c < half;
    case 'horizontal':
      return r < half;
    case 'diag_main':
      // Upper-right triangle + diagonal spine locked; lower-left (r > c) is editable
      return c >= r;
    case 'diag_anti':
      return r + c <= gridSize - 1;
    case 'both':
      // Top-left quadrant locked; other 3 quadrants editable
      return r < half && c < half;
  }
}

/** Return the canonical mirror partner coordinates on the locked pattern side for (r, c). */
export function getMirrorPartner(
  r: number,
  c: number,
  gridSize: number,
  mirrorType: GridMirrorType,
): [number, number] {
  const last = gridSize - 1;
  switch (mirrorType) {
    case 'vertical':
      return [r, last - c];
    case 'horizontal':
      return [last - r, c];
    case 'diag_main':
      return [c, r];
    case 'diag_anti':
      return [last - c, last - r];
    case 'both': {
      const half = gridSize / 2;
      const pr = r < half ? r : last - r;
      const pc = c < half ? c : last - c;
      return [pr, pc];
    }
  }
}

export interface GridEvalResult {
  mismatched: boolean[][];
  mismatchCount: number;
  solved: boolean;
}

/** Evaluate symmetry of every cell on the grid against its locked mirror partner. */
export function evaluateGrid(level: GridLevelConfig, grid: number[][]): GridEvalResult {
  const n = level.gridSize;
  const mismatched: boolean[][] = Array.from({ length: n }, () => Array(n).fill(false));
  let mismatchCount = 0;

  for (let r = 0; r < n; r++) {
    for (let c = 0; c < n; c++) {
      if (isCellLocked(r, c, n, level.mirrorType)) continue;
      const [pr, pc] = getMirrorPartner(r, c, n, level.mirrorType);
      const expected = grid[pr][pc];
      if (grid[r][c] !== expected) {
        mismatched[r][c] = true;
        mismatchCount++;
      }
    }
  }

  return {
    mismatched,
    mismatchCount,
    solved: mismatchCount === 0,
  };
}
