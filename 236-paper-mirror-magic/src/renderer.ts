import {
  AxisLevelConfig,
  FloatingLantern,
  GridLevelConfig,
  LevelConfig,
  LoadedAssets,
  Particle,
  Vec2,
} from './types';
import {
  GridEvalResult,
  SymmetryMaskHelper,
  isCellLocked,
  matchValidAxis,
} from './symmetry';

export interface BoardMetrics {
  cx: number;
  cy: number;
  radius: number;
  gridLeft: number;
  gridTop: number;
  gridSizePx: number;
  cellPx: number;
}

export interface RenderContextState {
  width: number;
  height: number;
  time: number;
  screen: string;
  level: LevelConfig;
  // Axis mode state
  axisAngleDeg: number;
  foundAxes: number[];
  isDraggingAxis: boolean;
  mismatchFlash: number;
  // Grid mode state
  grid: number[][];
  gridEval: GridEvalResult | null;
  hoverCell: [number, number] | null;
  hintCell: [number, number] | null;
  hintTimer: number;
  // Shared animation
  foldPreviewProgress: number; // 0..1
  celebrationGlow: number; // 0..1
  particles: Particle[];
  lanterns: FloatingLantern[];
}

export class FestivalRenderer {
  private maskHelper: SymmetryMaskHelper;
  private stars: { x: number; y: number; r: number; phase: number; speed: number }[] = [];

  constructor() {
    this.maskHelper = new SymmetryMaskHelper(320);
    // Deterministic decorative sky stars
    for (let i = 0; i < 42; i++) {
      const seed = (i + 1) * 9301 + 49297;
      const rx = ((seed * 37) % 1000) / 1000;
      const ry = ((seed * 73) % 720) / 1000;
      this.stars.push({
        x: rx,
        y: ry,
        r: 1 + (i % 3) * 0.65,
        phase: (i * 1.7) % (Math.PI * 2),
        speed: 1.2 + (i % 4) * 0.45,
      });
    }
  }

  public computeBoardMetrics(width: number, height: number, level: LevelConfig): BoardMetrics {
    const topSafe = height < 480 ? 64 : 84;
    const bottomSafe = height < 480 ? 68 : 92;
    const sideSafe = 28;
    const availW = Math.max(180, width - sideSafe * 2);
    const availH = Math.max(180, height - topSafe - bottomSafe);
    const cx = width * 0.5;
    const cy = topSafe + availH * 0.5;
    const maxRadius = Math.min(availW, availH) * 0.47;
    const radius = Math.min(maxRadius, 240);

    const gridSizePx = Math.min(availW, availH) * 0.88;
    const clampedGrid = Math.min(gridSizePx, 440);
    const n = level.mode === 'grid' ? level.gridSize : 6;
    const cellPx = clampedGrid / n;
    const actualGridPx = cellPx * n;

    return {
      cx,
      cy,
      radius,
      gridLeft: cx - actualGridPx * 0.5,
      gridTop: cy - actualGridPx * 0.5,
      gridSizePx: actualGridPx,
      cellPx,
    };
  }

  public render(
    ctx: CanvasRenderingContext2D,
    assets: LoadedAssets,
    state: RenderContextState,
  ): BoardMetrics {
    const { width, height, time } = state;
    const metrics = this.computeBoardMetrics(width, height, state.level);

    // 1. Background sky image (cover)
    this.drawBackground(ctx, assets.bgSky, width, height, time);

    // 2. Ambient background lanterns (behind the craft mat)
    this.drawLanterns(ctx, assets, state.lanterns, false, time);

    // 3. Active puzzle board (visible during playing / level_clear / gameover, dimmed subtly behind title)
    if (state.screen === 'playing' || state.screen === 'level_clear' || state.screen === 'gameover') {
      if (state.level.mode === 'axis') {
        this.drawAxisPuzzle(ctx, state.level, metrics, state);
      } else {
        this.drawGridPuzzle(ctx, state.level, metrics, state);
      }
    } else {
      // Decorative showcase medallion gently rotating on title / victory screens
      this.drawTitleShowcase(ctx, metrics, time);
    }

    // 4. Celebratory lanterns lifting in foreground
    this.drawLanterns(ctx, assets, state.lanterns, true, time);

    // 5. Golden sparkle dust & ember particles
    this.drawParticles(ctx, state.particles);

    return metrics;
  }

  private drawBackground(
    ctx: CanvasRenderingContext2D,
    bg: HTMLImageElement,
    width: number,
    height: number,
    time: number,
  ): void {
    if (bg.complete && bg.naturalWidth > 0) {
      const imgAspect = bg.naturalWidth / bg.naturalHeight;
      const viewAspect = width / height;
      let drawW = width;
      let drawH = height;
      let ox = 0;
      let oy = 0;
      if (viewAspect > imgAspect) {
        drawH = width / imgAspect;
        oy = (height - drawH) * 0.5;
      } else {
        drawW = height * imgAspect;
        ox = (width - drawW) * 0.5;
      }
      ctx.drawImage(bg, ox, oy, drawW, drawH);
    } else {
      const grad = ctx.createLinearGradient(0, 0, 0, height);
      grad.addColorStop(0, '#131836');
      grad.addColorStop(1, '#1E2749');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, width, height);
    }

    // Twinkling gold-foil stars
    ctx.save();
    for (const s of this.stars) {
      const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(time * s.speed + s.phase));
      ctx.fillStyle = `rgba(255, 224, 130, ${alpha.toFixed(3)})`;
      ctx.beginPath();
      ctx.arc(s.x * width, s.y * height, s.r, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  }

  private drawLanterns(
    ctx: CanvasRenderingContext2D,
    assets: LoadedAssets,
    lanterns: FloatingLantern[],
    celebrationOnly: boolean,
    time: number,
  ): void {
    for (const l of lanterns) {
      if (l.isCelebration !== celebrationOnly) continue;
      const img = l.variant === 'vermilion' ? assets.lanternVermilion : assets.lanternGold;
      const swayX = Math.sin(time * l.swaySpeed + l.swayPhase) * l.swayAmp;
      const x = l.x + swayX;
      const y = l.y;
      const size = 96 * l.scale;

      ctx.save();
      ctx.globalAlpha = l.alpha;

      // Warm lantern halo
      const halo = ctx.createRadialGradient(x, y - size * 0.08, size * 0.08, x, y - size * 0.08, size * 0.85);
      halo.addColorStop(0, l.variant === 'vermilion' ? 'rgba(255, 160, 70, 0.45)' : 'rgba(255, 224, 120, 0.45)');
      halo.addColorStop(1, 'rgba(255, 160, 70, 0)');
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y - size * 0.08, size * 0.85, 0, Math.PI * 2);
      ctx.fill();

      if (img.complete && img.naturalWidth > 0) {
        ctx.drawImage(img, x - size * 0.5, y - size * 0.5, size, size);
      }
      ctx.restore();
    }
  }

  private drawTitleShowcase(ctx: CanvasRenderingContext2D, metrics: BoardMetrics, time: number): void {
    const { cx, cy, radius } = metrics;
    ctx.save();
    ctx.translate(cx, cy);
    ctx.rotate(time * 0.08);
    ctx.globalAlpha = 0.22;

    // Delicate rotating gold-foil mandala behind title overlay
    ctx.strokeStyle = '#F4C430';
    ctx.lineWidth = 1.5;
    for (let ring = 0; ring < 3; ring++) {
      const r = radius * (0.55 + ring * 0.25);
      ctx.beginPath();
      ctx.arc(0, 0, r, 0, Math.PI * 2);
      ctx.stroke();
    }
    for (let i = 0; i < 8; i++) {
      const a = (i * Math.PI) / 4;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * radius * 0.25, Math.sin(a) * radius * 0.25);
      ctx.lineTo(Math.cos(a) * radius * 1.08, Math.sin(a) * radius * 1.08);
      ctx.stroke();
    }
    ctx.restore();
  }

  private tracePolygon(
    ctx: CanvasRenderingContext2D,
    polygon: Vec2[],
    cutouts: Vec2[][] | undefined,
    scale: number,
  ): void {
    ctx.beginPath();
    for (let i = 0; i < polygon.length; i++) {
      const x = polygon[i].x * scale;
      const y = polygon[i].y * scale;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.closePath();

    if (cutouts) {
      for (const hole of cutouts) {
        for (let i = 0; i < hole.length; i++) {
          const x = hole[i].x * scale;
          const y = hole[i].y * scale;
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.closePath();
      }
    }
  }

  private drawAxisPuzzle(
    ctx: CanvasRenderingContext2D,
    level: AxisLevelConfig,
    metrics: BoardMetrics,
    state: RenderContextState,
  ): void {
    const { cx, cy, radius } = metrics;
    const polyRadius = radius * 0.80;
    const matRadius = radius * 1.03;

    // 1. Ornate Indigo & Gold Craft Mat
    ctx.save();
    ctx.translate(cx, cy);

    const matGrad = ctx.createRadialGradient(0, 0, matRadius * 0.1, 0, 0, matRadius);
    matGrad.addColorStop(0, '#232F5C');
    matGrad.addColorStop(0.78, '#172042');
    matGrad.addColorStop(1, '#0F1530');
    ctx.fillStyle = matGrad;
    ctx.shadowColor = 'rgba(0, 0, 0, 0.55)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    ctx.beginPath();
    ctx.arc(0, 0, matRadius, 0, Math.PI * 2);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    // Double gold-foil mat border
    ctx.strokeStyle = 'rgba(244, 196, 48, 0.65)';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(0, 0, matRadius - 4, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = 'rgba(244, 196, 48, 0.25)';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(0, 0, matRadius - 12, 0, Math.PI * 2);
    ctx.stroke();

    // 24 compass snap ticks around mat rim (every 15 degrees)
    for (let deg = 0; deg < 360; deg += 15) {
      const rad = (deg * Math.PI) / 180;
      const isMajor = deg % 45 === 0;
      const rIn = matRadius - (isMajor ? 18 : 13);
      const rOut = matRadius - 6;
      ctx.strokeStyle = isMajor ? 'rgba(255, 215, 0, 0.72)' : 'rgba(244, 196, 48, 0.28)';
      ctx.lineWidth = isMajor ? 2 : 1;
      ctx.beginPath();
      ctx.moveTo(Math.cos(rad) * rIn, Math.sin(rad) * rIn);
      ctx.lineTo(Math.cos(rad) * rOut, Math.sin(rad) * rOut);
      ctx.stroke();
    }

    // 2. Layered Paper-Cut Medallion
    // Bottom vermilion paper shadow/backing layer (offset slightly for paper-cut depth)
    ctx.save();
    ctx.shadowColor = 'rgba(8, 10, 24, 0.65)';
    ctx.shadowBlur = 16;
    ctx.shadowOffsetY = 7;
    ctx.fillStyle = level.accentColor;
    this.tracePolygon(ctx, level.polygon, level.cutouts, polyRadius * 1.035);
    ctx.fill('evenodd');
    ctx.restore();

    // Main warm cream parchment paper medallion
    const paperGrad = ctx.createLinearGradient(-polyRadius, -polyRadius, polyRadius, polyRadius);
    paperGrad.addColorStop(0, '#FFF9EE');
    paperGrad.addColorStop(0.5, level.paperColor);
    paperGrad.addColorStop(1, '#EADBC2');
    ctx.fillStyle = paperGrad;
    this.tracePolygon(ctx, level.polygon, level.cutouts, polyRadius);
    ctx.fill('evenodd');

    // Decorative inner vermilion filigree stroke
    ctx.strokeStyle = '#D9381E';
    ctx.lineWidth = 2.2;
    this.tracePolygon(ctx, level.polygon, level.cutouts, polyRadius * 0.94);
    ctx.stroke();

    // Crisp gold-foil outer rim
    ctx.strokeStyle = state.celebrationGlow > 0 ? '#FFD700' : '#D9A726';
    ctx.lineWidth = 2.5;
    this.tracePolygon(ctx, level.polygon, level.cutouts, polyRadius);
    ctx.stroke();

    // 3. Live Fold Preview Animation (when active)
    const activeRad = (state.axisAngleDeg * Math.PI) / 180;
    if (state.foldPreviewProgress > 0.01) {
      const foldCos = Math.cos(state.foldPreviewProgress * Math.PI);
      ctx.save();
      ctx.rotate(activeRad);
      // Clip to one half-plane (y >= 0) and fold it across y = 0 onto the other half
      ctx.scale(1, foldCos);
      ctx.rotate(-activeRad);
      ctx.globalAlpha = 0.45;
      ctx.fillStyle = '#F4C430';
      this.tracePolygon(ctx, level.polygon, level.cutouts, polyRadius);
      ctx.fill('evenodd');
      ctx.strokeStyle = '#FFD700';
      ctx.lineWidth = 2;
      ctx.stroke();
      ctx.restore();
    }

    // 4. Live XOR Mismatch Crimson Shimmer (when axis is NOT on a true line of symmetry)
    const matchedAngle = matchValidAxis(state.axisAngleDeg, level.validAngles, 4.0);
    const isCurrentlyValid = matchedAngle !== null;

    if (!isCurrentlyValid && state.foundAxes.length < level.validAngles.length) {
      const basePulse = 0.24 + 0.14 * (0.5 + 0.5 * Math.sin(state.time * 6.5));
      const flashBoost = state.mismatchFlash * 0.35;
      const alpha = Math.min(0.72, basePulse + flashBoost);
      const maskCanvas = this.maskHelper.renderMismatchCanvas(level, state.axisAngleDeg, alpha);
      const drawDim = (polyRadius / 0.92) * 2;
      ctx.drawImage(maskCanvas, -drawDim * 0.5, -drawDim * 0.5, drawDim, drawDim);
    } else if (isCurrentlyValid && state.foundAxes.length < level.validAngles.length) {
      // Subtle golden resonance glow when aligned on a valid axis!
      ctx.save();
      ctx.strokeStyle = 'rgba(255, 215, 0, 0.85)';
      ctx.lineWidth = 4;
      ctx.shadowColor = '#FFD700';
      ctx.shadowBlur = 16;
      this.tracePolygon(ctx, level.polygon, undefined, polyRadius);
      ctx.stroke();
      ctx.restore();
    }

    // 5. Already-Found Gold-Foil Symmetry Creases
    for (const foundDeg of state.foundAxes) {
      const fr = (foundDeg * Math.PI) / 180;
      const len = polyRadius * 1.08;
      ctx.save();
      ctx.strokeStyle = '#FFD700';
      ctx.lineWidth = 3;
      ctx.shadowColor = 'rgba(255, 215, 0, 0.75)';
      ctx.shadowBlur = 10;
      ctx.beginPath();
      ctx.moveTo(-Math.cos(fr) * len, -Math.sin(fr) * len);
      ctx.lineTo(Math.cos(fr) * len, Math.sin(fr) * len);
      ctx.stroke();

      // Tiny gold diamond pins at ends
      for (const sign of [-1, 1]) {
        const px = Math.cos(fr) * len * sign;
        const py = Math.sin(fr) * len * sign;
        ctx.fillStyle = '#FFF3B0';
        ctx.beginPath();
        ctx.arc(px, py, 5, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    }

    // 6. Active Draggable Mirror Axis (if more axes remain to be found)
    if (state.foundAxes.length < level.validAngles.length) {
      const axisLen = matRadius * 0.98;
      const dx = Math.cos(activeRad) * axisLen;
      const dy = Math.sin(activeRad) * axisLen;

      ctx.save();
      // Dashed golden reflection guide line
      ctx.strokeStyle = isCurrentlyValid ? '#FFE87C' : '#F4C430';
      ctx.lineWidth = isCurrentlyValid ? 4 : 3;
      ctx.shadowColor = isCurrentlyValid ? '#FFD700' : 'rgba(244, 196, 48, 0.65)';
      ctx.shadowBlur = isCurrentlyValid ? 16 : 8;
      ctx.setLineDash(isCurrentlyValid ? [] : [10, 6]);
      ctx.beginPath();
      ctx.moveTo(-dx, -dy);
      ctx.lineTo(dx, dy);
      ctx.stroke();
      ctx.setLineDash([]);

      // Ornate draggable gold handles at both ends
      for (const sign of [-1, 1]) {
        const hx = dx * sign;
        const hy = dy * sign;
        const handleR = state.isDraggingAxis ? 16 : 14;

        ctx.fillStyle = isCurrentlyValid ? '#FFD700' : '#D9381E';
        ctx.strokeStyle = '#FFF3B0';
        ctx.lineWidth = 2.5;
        ctx.beginPath();
        ctx.arc(hx, hy, handleR, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();

        // Inner gold dot
        ctx.fillStyle = '#FFF9E6';
        ctx.beginPath();
        ctx.arc(hx, hy, 4.5, 0, Math.PI * 2);
        ctx.fill();
      }

      // Angle readout pill offset perpendicularly from the axis line so it never overlaps the line
      const roundedDeg = Math.round(state.axisAngleDeg);
      const along = matRadius * 0.72;
      const perp = -28;
      const lx = Math.cos(activeRad) * along - Math.sin(activeRad) * perp;
      const ly = Math.sin(activeRad) * along + Math.cos(activeRad) * perp;
      ctx.shadowBlur = 0;
      ctx.shadowColor = 'transparent';
      ctx.fillStyle = 'rgba(19, 24, 54, 0.94)';
      ctx.strokeStyle = isCurrentlyValid ? '#FFD700' : 'rgba(244, 196, 48, 0.65)';
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, lx - 24, ly - 12, 48, 24, 8);
      ctx.fill();
      ctx.stroke();

      ctx.fillStyle = isCurrentlyValid ? '#FFE87C' : '#F7EFE2';
      ctx.font = '700 13px Spectral, Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`${roundedDeg}°`, lx, ly + 1);
      ctx.restore();
    }

    // Progress badge on top rim of craft mat when multiple axes exist
    if (level.validAngles.length > 1) {
      const badgeY = -matRadius - 2;
      ctx.save();
      ctx.fillStyle = 'rgba(19, 24, 54, 0.92)';
      ctx.strokeStyle = '#F4C430';
      ctx.lineWidth = 1.5;
      this.roundRect(ctx, -72, badgeY - 14, 144, 28, 14);
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = '#FFD700';
      ctx.font = '700 13px Spectral, Georgia, serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(`Mirrors: ${state.foundAxes.length} / ${level.validAngles.length}`, 0, badgeY + 1);
      ctx.restore();
    }

    ctx.restore();
  }

  private drawGridPuzzle(
    ctx: CanvasRenderingContext2D,
    level: GridLevelConfig,
    metrics: BoardMetrics,
    state: RenderContextState,
  ): void {
    const { gridLeft, gridTop, gridSizePx, cellPx } = metrics;
    const n = level.gridSize;
    const pad = 14;

    ctx.save();

    // 1. Ornate Frame Backing
    ctx.shadowColor = 'rgba(0, 0, 0, 0.58)';
    ctx.shadowBlur = 24;
    ctx.shadowOffsetY = 8;
    ctx.fillStyle = '#182145';
    this.roundRect(ctx, gridLeft - pad, gridTop - pad, gridSizePx + pad * 2, gridSizePx + pad * 2, 16);
    ctx.fill();
    ctx.shadowColor = 'transparent';

    ctx.strokeStyle = state.celebrationGlow > 0 ? '#FFD700' : 'rgba(244, 196, 48, 0.72)';
    ctx.lineWidth = 2.5;
    this.roundRect(ctx, gridLeft - pad, gridTop - pad, gridSizePx + pad * 2, gridSizePx + pad * 2, 16);
    ctx.stroke();

    // 2. Draw Grid Cells
    const shimmerPulse = 0.5 + 0.5 * Math.sin(state.time * 6.5);
    const evalRes = state.gridEval;

    for (let r = 0; r < n; r++) {
      for (let c = 0; c < n; c++) {
        const x = gridLeft + c * cellPx;
        const y = gridTop + r * cellPx;
        const inset = Math.max(2, cellPx * 0.05);
        const w = cellPx - inset * 2;
        const h = cellPx - inset * 2;

        const locked = isCellLocked(r, c, n, level.mirrorType);
        const painted = state.grid[r]?.[c] === 1;
        const isMismatch = evalRes ? evalRes.mismatched[r][c] : false;
        const isHover = state.hoverCell && state.hoverCell[0] === r && state.hoverCell[1] === c;
        const isHint = state.hintTimer > 0 && state.hintCell && state.hintCell[0] === r && state.hintCell[1] === c;

        // Base parchment tile
        if (painted) {
          const tileGrad = ctx.createLinearGradient(x, y, x + cellPx, y + cellPx);
          tileGrad.addColorStop(0, '#E64833');
          tileGrad.addColorStop(1, '#B82514');
          ctx.fillStyle = tileGrad;
        } else {
          ctx.fillStyle = locked ? '#EFE4D0' : '#F7EFE2';
        }

        this.roundRect(ctx, x + inset, y + inset, w, h, Math.max(4, cellPx * 0.12));
        ctx.fill();

        // Subtle paper-cut bevel border
        ctx.strokeStyle = painted ? 'rgba(255, 215, 0, 0.5)' : 'rgba(30, 39, 73, 0.18)';
        ctx.lineWidth = 1.2;
        ctx.stroke();

        // Decorative gold-foil diamond motif on painted tiles (when matched or locked)
        if (painted && !isMismatch) {
          const mx = x + cellPx * 0.5;
          const my = y + cellPx * 0.5;
          const dr = cellPx * 0.2;
          ctx.strokeStyle = 'rgba(255, 224, 120, 0.72)';
          ctx.lineWidth = 1.4;
          ctx.beginPath();
          ctx.moveTo(mx, my - dr);
          ctx.lineTo(mx + dr, my);
          ctx.lineTo(mx, my + dr);
          ctx.lineTo(mx - dr, my);
          ctx.closePath();
          ctx.stroke();
        }

        // Gold corner stud on locked pattern cells so player knows which side is fixed
        if (locked) {
          ctx.fillStyle = painted ? 'rgba(255, 224, 120, 0.85)' : 'rgba(180, 145, 70, 0.42)';
          ctx.beginPath();
          ctx.arc(x + inset + 5, y + inset + 5, 2.3, 0, Math.PI * 2);
          ctx.fill();
        }

        // Red asymmetrical shimmer highlight
        if (isMismatch) {
          ctx.fillStyle = `rgba(255, 42, 56, ${(0.18 + 0.24 * shimmerPulse).toFixed(3)})`;
          this.roundRect(ctx, x + inset, y + inset, w, h, Math.max(4, cellPx * 0.12));
          ctx.fill();

          ctx.save();
          ctx.strokeStyle = `rgba(255, 76, 88, ${(0.72 + 0.28 * shimmerPulse).toFixed(3)})`;
          ctx.lineWidth = 2.4;
          ctx.setLineDash([5, 4]);
          this.roundRect(ctx, x + inset + 1, y + inset + 1, w - 2, h - 2, Math.max(4, cellPx * 0.12));
          ctx.stroke();
          ctx.setLineDash([]);

          // If painted in error, show a crisp light X so players know to click/erase it
          if (painted) {
            const mx = x + cellPx * 0.5;
            const my = y + cellPx * 0.5;
            const xr = cellPx * 0.17;
            ctx.strokeStyle = `rgba(255, 235, 230, ${(0.7 + 0.3 * shimmerPulse).toFixed(3)})`;
            ctx.lineWidth = 2.6;
            ctx.lineCap = 'round';
            ctx.beginPath();
            ctx.moveTo(mx - xr, my - xr);
            ctx.lineTo(mx + xr, my + xr);
            ctx.moveTo(mx + xr, my - xr);
            ctx.lineTo(mx - xr, my + xr);
            ctx.stroke();
          }
          ctx.restore();
        }

        // Hint pulse highlight
        if (isHint) {
          ctx.save();
          ctx.strokeStyle = '#FFD700';
          ctx.lineWidth = 3.5;
          ctx.shadowColor = '#FFD700';
          ctx.shadowBlur = 12;
          this.roundRect(ctx, x + inset, y + inset, w, h, Math.max(4, cellPx * 0.12));
          ctx.stroke();
          ctx.restore();
        } else if (isHover && !locked) {
          ctx.strokeStyle = 'rgba(244, 196, 48, 0.85)';
          ctx.lineWidth = 2;
          this.roundRect(ctx, x + inset, y + inset, w, h, Math.max(4, cellPx * 0.12));
          ctx.stroke();
        }
      }
    }

    // 3. Live Fold Preview Sweep (when Fold Preview button is pressed)
    if (state.foldPreviewProgress > 0.01) {
      const foldCos = Math.cos(state.foldPreviewProgress * Math.PI);
      const cx = gridLeft + gridSizePx * 0.5;
      const cy = gridTop + gridSizePx * 0.5;
      ctx.save();
      ctx.translate(cx, cy);
      if (level.mirrorType === 'vertical' || level.mirrorType === 'both') {
        ctx.scale(foldCos, 1);
      } else if (level.mirrorType === 'horizontal') {
        ctx.scale(1, foldCos);
      } else if (level.mirrorType === 'diag_main') {
        ctx.rotate(Math.PI / 4);
        ctx.scale(1, foldCos);
        ctx.rotate(-Math.PI / 4);
      }
      ctx.globalAlpha = 0.28;
      ctx.fillStyle = '#FFD700';
      ctx.fillRect(-gridSizePx * 0.5, -gridSizePx * 0.5, gridSizePx, gridSizePx);
      ctx.restore();
    }

    // 4. Gleaming Gold-Foil Mirror Axis Line(s)
    this.drawGridMirrorAxis(ctx, level, metrics, state.time);

    // 5. Remaining Asymmetric Cell Counter Pill positioned cleanly above top mirror bead
    const mismatchCount = evalRes ? evalRes.mismatchCount : 0;
    const pillText = mismatchCount === 0 ? 'Perfect Balance!' : `${mismatchCount} to Mirror`;
    const pillW = 136;
    const pillX = gridLeft + gridSizePx * 0.5 - pillW * 0.5;
    const pillY = gridTop - pad - 24;
    ctx.fillStyle = 'rgba(19, 24, 54, 0.94)';
    ctx.strokeStyle = mismatchCount === 0 ? '#FFD700' : '#FF5B4D';
    ctx.lineWidth = 1.5;
    this.roundRect(ctx, pillX, pillY, pillW, 24, 12);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = mismatchCount === 0 ? '#FFE87C' : '#FFD2CC';
    ctx.font = '700 13px Spectral, Georgia, serif';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(pillText, gridLeft + gridSizePx * 0.5, pillY + 13);

    ctx.restore();
  }

  private drawGridMirrorAxis(
    ctx: CanvasRenderingContext2D,
    level: GridLevelConfig,
    metrics: BoardMetrics,
    time: number,
  ): void {
    const { gridLeft, gridTop, gridSizePx } = metrics;
    const ext = 10;
    const glow = 10 + 5 * Math.sin(time * 4);

    const drawGoldLine = (x1: number, y1: number, x2: number, y2: number) => {
      ctx.save();
      ctx.strokeStyle = '#FFD700';
      ctx.lineWidth = 4;
      ctx.shadowColor = 'rgba(255, 215, 0, 0.9)';
      ctx.shadowBlur = glow;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // White-gold core sheen
      ctx.strokeStyle = '#FFF9D6';
      ctx.lineWidth = 1.5;
      ctx.shadowBlur = 0;
      ctx.beginPath();
      ctx.moveTo(x1, y1);
      ctx.lineTo(x2, y2);
      ctx.stroke();

      // Ornate end beads
      for (const [bx, by] of [[x1, y1], [x2, y2]]) {
        ctx.fillStyle = '#FFD700';
        ctx.strokeStyle = '#131836';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(bx, by, 5.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    };

    const midX = gridLeft + gridSizePx * 0.5;
    const midY = gridTop + gridSizePx * 0.5;

    if (level.mirrorType === 'vertical' || level.mirrorType === 'both') {
      drawGoldLine(midX, gridTop - ext, midX, gridTop + gridSizePx + ext);
    }
    if (level.mirrorType === 'horizontal' || level.mirrorType === 'both') {
      drawGoldLine(gridLeft - ext, midY, gridLeft + gridSizePx + ext, midY);
    }
    if (level.mirrorType === 'diag_main') {
      drawGoldLine(gridLeft - ext * 0.7, gridTop - ext * 0.7, gridLeft + gridSizePx + ext * 0.7, gridTop + gridSizePx + ext * 0.7);
    }
    if (level.mirrorType === 'diag_anti') {
      drawGoldLine(gridLeft + gridSizePx + ext * 0.7, gridTop - ext * 0.7, gridLeft - ext * 0.7, gridTop + gridSizePx + ext * 0.7);
    }
  }

  private drawParticles(ctx: CanvasRenderingContext2D, particles: Particle[]): void {
    for (const p of particles) {
      ctx.save();
      ctx.globalAlpha = Math.max(0, p.alpha);
      ctx.translate(p.x, p.y);
      ctx.rotate(p.rotation);
      ctx.fillStyle = p.color;

      if (p.kind === 'sparkle') {
        // 4-point golden star
        const s = p.size;
        ctx.beginPath();
        ctx.moveTo(0, -s);
        ctx.quadraticCurveTo(s * 0.18, -s * 0.18, s, 0);
        ctx.quadraticCurveTo(s * 0.18, s * 0.18, 0, s);
        ctx.quadraticCurveTo(-s * 0.18, s * 0.18, -s, 0);
        ctx.quadraticCurveTo(-s * 0.18, -s * 0.18, 0, -s);
        ctx.closePath();
        ctx.fill();
      } else if (p.kind === 'confetti') {
        ctx.fillRect(-p.size * 0.6, -p.size * 0.35, p.size * 1.2, p.size * 0.7);
      } else {
        ctx.beginPath();
        ctx.arc(0, 0, p.size * 0.5, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.restore();
    }
  }

  private roundRect(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number,
  ): void {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }
}
