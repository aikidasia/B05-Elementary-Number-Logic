import Phaser from 'phaser';
import { PizzaTextureKey, RectSliceGeo, RoundSliceGeo } from './types';

export interface SlicedTextureResult {
  key: string;
  offsetX: number; // local offset of slice center relative to pizza center
  offsetY: number;
  width: number;
  height: number;
}

/**
 * Generates an offscreen clipped raster texture for a single radial wedge slice
 * directly from the loaded Phaser pizza image so every slice shows real toppings!
 */
export function createRoundSliceTexture(
  scene: Phaser.Scene,
  sourceKey: PizzaTextureKey,
  slice: RoundSliceGeo,
  displayDiameter: number,
  uniqueId: string
): SlicedTextureResult {
  const texKey = `slice_round_${uniqueId}_${slice.index}`;
  if (scene.textures.exists(texKey)) {
    scene.textures.remove(texKey);
  }

  const size = Math.max(64, Math.ceil(displayDiameter) + 12);
  const cx = size / 2;
  const cy = size / 2;
  const r = displayDiameter / 2;

  const canvasTex = scene.textures.createCanvas(texKey, size, size);
  if (!canvasTex) {
    return { key: sourceKey, offsetX: 0, offsetY: 0, width: size, height: size };
  }
  const ctx = canvasTex.getContext();
  const srcImg = scene.textures.get(sourceKey).getSourceImage() as HTMLImageElement | HTMLCanvasElement;

  ctx.clearRect(0, 0, size, size);
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, r + 2, slice.startAngle, slice.endAngle);
  ctx.closePath();
  ctx.clip();

  // Draw the full pizza image scaled into the canvas
  ctx.drawImage(srcImg, cx - r, cy - r, displayDiameter, displayDiameter);
  ctx.restore();

  // Crisp freshly cut crust edge outline
  ctx.save();
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.arc(cx, cy, r, slice.startAngle, slice.endAngle);
  ctx.closePath();
  ctx.strokeStyle = '#5c2d13';
  ctx.lineWidth = 3;
  ctx.stroke();

  // Subtle warm inner highlight along cut seams
  ctx.beginPath();
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(slice.startAngle) * r, cy + Math.sin(slice.startAngle) * r);
  ctx.moveTo(cx, cy);
  ctx.lineTo(cx + Math.cos(slice.endAngle) * r, cy + Math.sin(slice.endAngle) * r);
  ctx.strokeStyle = 'rgba(255, 232, 175, 0.72)';
  ctx.lineWidth = 1.8;
  ctx.stroke();
  ctx.restore();

  canvasTex.refresh();

  return {
    key: texKey,
    offsetX: Math.cos(slice.midAngle) * (r * 0.52),
    offsetY: Math.sin(slice.midAngle) * (r * 0.52),
    width: size,
    height: size,
  };
}

/**
 * Generates an offscreen clipped raster texture for a rectangular Sicilian pizza slice.
 */
export function createRectSliceTexture(
  scene: Phaser.Scene,
  sourceKey: PizzaTextureKey,
  slice: RectSliceGeo,
  displayW: number,
  displayH: number,
  uniqueId: string
): SlicedTextureResult {
  const texKey = `slice_rect_${uniqueId}_${slice.index}`;
  if (scene.textures.exists(texKey)) {
    scene.textures.remove(texKey);
  }

  // Note: rectangular pizza PNGs are 512x512 padded with the body centered vertically
  // (veggie_rect body is y=96..416 -> 320px tall; pepperoni_rect body is y=82..430 -> 348px tall)
  const srcImg = scene.textures.get(sourceKey).getSourceImage() as HTMLImageElement | HTMLCanvasElement;
  const srcW = srcImg.width || 512;
  const srcH = srcImg.height || 512;
  const trimY0 = sourceKey === 'pizza_veggie_rect' ? 96 : 82;
  const trimH = sourceKey === 'pizza_veggie_rect' ? 320 : 348;

  const pad = 6;
  const sliceW = Math.max(20, Math.round((slice.x1 - slice.x0) * displayW));
  const sliceH = Math.max(20, Math.round((slice.y1 - slice.y0) * displayH));
  const cw = sliceW + pad * 2;
  const ch = sliceH + pad * 2;

  const canvasTex = scene.textures.createCanvas(texKey, cw, ch);
  if (!canvasTex) {
    return { key: sourceKey, offsetX: 0, offsetY: 0, width: cw, height: ch };
  }
  const ctx = canvasTex.getContext();
  ctx.clearRect(0, 0, cw, ch);

  const sx = slice.x0 * srcW;
  const sy = trimY0 + slice.y0 * trimH;
  const sw = (slice.x1 - slice.x0) * srcW;
  const sh = (slice.y1 - slice.y0) * trimH;

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(pad, pad, sliceW, sliceH, 5);
  ctx.clip();
  ctx.drawImage(srcImg, sx, sy, sw, sh, pad, pad, sliceW, sliceH);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.roundRect(pad, pad, sliceW, sliceH, 5);
  ctx.strokeStyle = '#5c2d13';
  ctx.lineWidth = 3;
  ctx.stroke();
  ctx.restore();

  canvasTex.refresh();

  const cxNorm = (slice.x0 + slice.x1) * 0.5 - 0.5;
  const cyNorm = (slice.y0 + slice.y1) * 0.5 - 0.5;

  return {
    key: texKey,
    offsetX: cxNorm * displayW,
    offsetY: cyNorm * displayH,
    width: cw,
    height: ch,
  };
}
