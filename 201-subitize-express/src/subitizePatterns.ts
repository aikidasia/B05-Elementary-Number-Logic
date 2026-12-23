import Phaser from 'phaser';
import { DecompositionInfo, SubitizePatternType } from './types';

export function getPatternTextureKey(value: number, type: SubitizePatternType): string {
  return `pattern_${type}_${value}`;
}

export function getDecomposition(value: number): DecompositionInfo {
  const clamped = Math.max(1, Math.min(10, Math.round(value)));
  const topRow = Math.min(5, clamped);
  const bottomRow = Math.max(0, clamped - 5);
  let equationText: string;
  if (clamped === 1) {
    equationText = '1 dot!';
  } else if (clamped <= 5) {
    equationText = `${clamped} dots!`;
  } else {
    equationText = `5 and ${bottomRow} make ${clamped}!`;
  }
  return {
    value: clamped,
    topRow,
    bottomRow,
    equationText,
  };
}

// Canonical subitizing dot positions in normalized [0..1] square
const DOT_LAYOUTS: Record<number, Array<[number, number]>> = {
  1: [[0.5, 0.5]],
  2: [
    [0.28, 0.28],
    [0.72, 0.72],
  ],
  3: [
    [0.25, 0.25],
    [0.5, 0.5],
    [0.75, 0.75],
  ],
  4: [
    [0.28, 0.28],
    [0.72, 0.28],
    [0.28, 0.72],
    [0.72, 0.72],
  ],
  5: [
    [0.25, 0.25],
    [0.75, 0.25],
    [0.5, 0.5],
    [0.25, 0.75],
    [0.75, 0.75],
  ],
  6: [
    [0.28, 0.22],
    [0.72, 0.22],
    [0.28, 0.5],
    [0.72, 0.5],
    [0.28, 0.78],
    [0.72, 0.78],
  ],
  // 7 = 5 (left/top cluster) + 2
  7: [
    [0.22, 0.22],
    [0.5, 0.22],
    [0.78, 0.22],
    [0.36, 0.5],
    [0.64, 0.5],
    [0.32, 0.78],
    [0.68, 0.78],
  ],
  // 8 = 4 + 4
  8: [
    [0.2, 0.28],
    [0.4, 0.28],
    [0.6, 0.28],
    [0.8, 0.28],
    [0.2, 0.72],
    [0.4, 0.72],
    [0.6, 0.72],
    [0.8, 0.72],
  ],
  // 9 = 3x3
  9: [
    [0.22, 0.22],
    [0.5, 0.22],
    [0.78, 0.22],
    [0.22, 0.5],
    [0.5, 0.5],
    [0.78, 0.5],
    [0.22, 0.78],
    [0.5, 0.78],
    [0.78, 0.78],
  ],
  // 10 = 5 + 5
  10: [
    [0.14, 0.3],
    [0.32, 0.3],
    [0.5, 0.3],
    [0.68, 0.3],
    [0.86, 0.3],
    [0.14, 0.7],
    [0.32, 0.7],
    [0.5, 0.7],
    [0.68, 0.7],
    [0.86, 0.7],
  ],
};

function drawWoodenToken(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number,
  fillHex: string,
  highlightHex: string
): void {
  ctx.save();
  // Soft drop shadow
  ctx.beginPath();
  ctx.arc(cx, cy + 2.5, r, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(72, 42, 18, 0.22)';
  ctx.fill();

  // Main painted circle
  ctx.beginPath();
  ctx.arc(cx, cy, r, 0, Math.PI * 2);
  ctx.fillStyle = fillHex;
  ctx.fill();

  // Dark walnut outline
  ctx.lineWidth = Math.max(2.5, r * 0.16);
  ctx.strokeStyle = '#4a2b14';
  ctx.stroke();

  // Specular toy-paint sheen
  ctx.beginPath();
  ctx.arc(cx - r * 0.28, cy - r * 0.28, r * 0.26, 0, Math.PI * 2);
  ctx.fillStyle = highlightHex;
  ctx.fill();
  ctx.restore();
}

function drawDotsPattern(ctx: CanvasRenderingContext2D, size: number, value: number): void {
  const coords = DOT_LAYOUTS[value] || DOT_LAYOUTS[1];
  const pad = size * 0.1;
  const inner = size - pad * 2;
  const radius =
    value <= 4 ? size * 0.125 : value <= 6 ? size * 0.105 : value <= 9 ? size * 0.088 : size * 0.074;

  // Color-code 1-5 vs 6-10 subtly for subitizing grouping (5 in barn red, extra in sky blue for 7 & 10)
  coords.forEach(([nx, ny], idx) => {
    const cx = pad + nx * inner;
    const cy = pad + ny * inner;
    const isSecondGroup = (value === 10 && idx >= 5) || (value === 7 && idx >= 5);
    const fill = isSecondGroup ? '#2f82c4' : '#d64538';
    const hi = isSecondGroup ? '#88c6f7' : '#ff9c8f';
    drawWoodenToken(ctx, cx, cy, radius, fill, hi);
  });
}

function drawTenFramePattern(ctx: CanvasRenderingContext2D, size: number, value: number): void {
  const cols = 5;
  const rows = 2;
  const frameW = size * 0.88;
  const frameH = frameW * (rows / cols);
  const startX = (size - frameW) / 2;
  const startY = (size - frameH) / 2;
  const cellW = frameW / cols;
  const cellH = frameH / rows;

  ctx.save();
  // Warm wooden backing board
  ctx.fillStyle = '#fffaf0';
  ctx.strokeStyle = '#5a3519';
  ctx.lineWidth = 4.5;
  roundRect(ctx, startX - 4, startY - 4, frameW + 8, frameH + 8, 10);
  ctx.fill();
  ctx.stroke();

  // Grid cells
  ctx.lineWidth = 3;
  ctx.strokeStyle = '#7c4e28';
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const x = startX + c * cellW;
      const y = startY + r * cellH;
      ctx.strokeRect(x, y, cellW, cellH);

      const idx = r * cols + c;
      if (idx < value) {
        const isBottom = r === 1;
        drawWoodenToken(
          ctx,
          x + cellW / 2,
          y + cellH / 2,
          cellW * 0.34,
          isBottom ? '#2f82c4' : '#d64538',
          isBottom ? '#88c6f7' : '#ff9c8f'
        );
      }
    }
  }
  ctx.restore();
}

function drawSingleHand(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  scale: number,
  fingersUp: number,
  mirror: boolean
): void {
  ctx.save();
  ctx.translate(cx, cy);
  if (mirror) ctx.scale(-1, 1);
  ctx.scale(scale, scale);

  const skinFill = '#f7c58e';
  const skinShadow = '#e6a563';
  const outline = '#4a2b14';

  // Which fingers are raised for 1..5:
  // 1: index
  // 2: index + middle
  // 3: index + middle + ring
  // 4: index + middle + ring + pinky
  // 5: thumb + index + middle + ring + pinky
  const up = {
    thumb: fingersUp >= 5,
    index: fingersUp >= 1,
    middle: fingersUp >= 2,
    ring: fingersUp >= 3,
    pinky: fingersUp >= 4,
  };

  ctx.lineJoin = 'round';
  ctx.lineCap = 'round';

  // Draw raised fingers first (behind palm overlap)
  const drawFinger = (x: number, y: number, w: number, h: number, angle: number, raised: boolean) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate(angle);
    ctx.fillStyle = raised ? skinFill : skinShadow;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 4.5;
    if (raised) {
      roundRect(ctx, -w / 2, -h, w, h + 10, w / 2);
      ctx.fill();
      ctx.stroke();
      // Fingernail / highlight dot
      ctx.fillStyle = '#ffe5c4';
      ctx.beginPath();
      ctx.ellipse(0, -h + w * 0.45, w * 0.25, w * 0.2, 0, 0, Math.PI * 2);
      ctx.fill();
    }
    ctx.restore();
  };

  // Raised fingers: index, middle, ring, pinky
  drawFinger(-24, -14, 17, 54, -0.1, up.index);
  drawFinger(-6, -18, 17, 60, -0.02, up.middle);
  drawFinger(12, -16, 17, 54, 0.06, up.ring);
  drawFinger(28, -8, 15, 42, 0.16, up.pinky);

  // Thumb
  if (up.thumb) {
    drawFinger(-38, 14, 17, 40, -0.78, true);
  }

  // Palm
  ctx.fillStyle = skinFill;
  ctx.strokeStyle = outline;
  ctx.lineWidth = 4.5;
  roundRect(ctx, -36, -18, 72, 62, 22);
  ctx.fill();
  ctx.stroke();

  // Warm cuff / wrist base
  ctx.fillStyle = '#3888c4';
  roundRect(ctx, -26, 36, 52, 16, 6);
  ctx.fill();
  ctx.stroke();

  // Curled fingers drawn cleanly on top of palm so count is unmistakable
  const drawCurled = (x: number, y: number, w: number) => {
    ctx.fillStyle = skinShadow;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 4;
    roundRect(ctx, x - w / 2, y - 10, w, 24, w / 2);
    ctx.fill();
    ctx.stroke();
  };

  if (!up.index) drawCurled(-22, -6, 16);
  if (!up.middle) drawCurled(-5, -6, 16);
  if (!up.ring) drawCurled(12, -6, 16);
  if (!up.pinky) drawCurled(27, -2, 14);
  if (!up.thumb) {
    ctx.save();
    ctx.translate(-22, 16);
    ctx.rotate(0.5);
    drawCurled(0, 0, 16);
    ctx.restore();
  }

  ctx.restore();
}

function drawFingersPattern(ctx: CanvasRenderingContext2D, size: number, value: number): void {
  if (value <= 5) {
    drawSingleHand(ctx, size * 0.5, size * 0.58, (size / 180) * 0.96, value, false);
  } else {
    // Left hand = full 5, right hand = value - 5
    const s = (size / 180) * 0.62;
    drawSingleHand(ctx, size * 0.29, size * 0.58, s, 5, false);
    drawSingleHand(ctx, size * 0.71, size * 0.58, s, value - 5, true);
  }
}

function roundRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function generateAllPatternTextures(scene: Phaser.Scene): void {
  const size = 192;
  const types: SubitizePatternType[] = ['dots', 'tenframe', 'fingers'];

  for (const type of types) {
    for (let v = 1; v <= 10; v++) {
      const key = getPatternTextureKey(v, type);
      if (scene.textures.exists(key)) continue;

      const canvasTex = scene.textures.createCanvas(key, size, size);
      if (!canvasTex) continue;
      const ctx = canvasTex.getContext();
      ctx.clearRect(0, 0, size, size);

      if (type === 'dots') {
        drawDotsPattern(ctx, size, v);
      } else if (type === 'tenframe') {
        drawTenFramePattern(ctx, size, v);
      } else {
        drawFingersPattern(ctx, size, v);
      }
      canvasTex.refresh();
    }
  }
}

export function generateParticleTextures(scene: Phaser.Scene): void {
  if (!scene.textures.exists('fx_star')) {
    const tex = scene.textures.createCanvas('fx_star', 48, 48);
    if (tex) {
      const ctx = tex.getContext();
      ctx.translate(24, 24);
      ctx.beginPath();
      for (let i = 0; i < 10; i++) {
        const rad = i % 2 === 0 ? 20 : 9;
        const ang = (i * Math.PI) / 5 - Math.PI / 2;
        const px = Math.cos(ang) * rad;
        const py = Math.sin(ang) * rad;
        if (i === 0) ctx.moveTo(px, py);
        else ctx.lineTo(px, py);
      }
      ctx.closePath();
      ctx.fillStyle = '#fff5b8';
      ctx.fill();
      ctx.lineWidth = 2.5;
      ctx.strokeStyle = '#c47b16';
      ctx.stroke();
      tex.refresh();
    }
  }

  if (!scene.textures.exists('fx_puff')) {
    const tex = scene.textures.createCanvas('fx_puff', 64, 64);
    if (tex) {
      const ctx = tex.getContext();
      const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 28);
      grad.addColorStop(0, 'rgba(255, 252, 245, 0.95)');
      grad.addColorStop(0.65, 'rgba(255, 248, 235, 0.6)');
      grad.addColorStop(1, 'rgba(255, 248, 235, 0)');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(32, 32, 28, 0, Math.PI * 2);
      ctx.fill();
      tex.refresh();
    }
  }
}
