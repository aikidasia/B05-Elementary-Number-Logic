import type { ChamberId, Vec2 } from './types';

export interface RectBox {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface EllipseBox {
  cx: number;
  cy: number;
  rx: number;
  ry: number;
}

export interface GalleryLayout {
  width: number;
  height: number;
  isPortrait: boolean;
  compact: boolean;
  gateBar: RectBox;
  dock: RectBox;
  venn: RectBox;
  quad: RectBox & { radius: number };
  trap: RectBox & { radius: number };
  para: RectBox & { radius: number };
  rect: EllipseBox;
  rhomb: EllipseBox;
  squareCenter: Vec2;
  /** Default sculpture visual radius in CSS pixels */
  shapeRadius: number;
  /** Pedestal positions for current level's shapes */
  pedestals: Vec2[];
  pedestalSize: { w: number; h: number };
}

function clamp(v: number, lo: number, hi: number): number {
  return Math.max(lo, Math.min(hi, v));
}

export function computeLayout(
  width: number,
  height: number,
  shapeCount: number
): GalleryLayout {
  const isPortrait = width < height * 1.02;
  const compact = height < 460 || width < 860;
  const topSafe = compact ? 48 : 60;
  const sideMargin = compact ? 10 : 18;
  const bottomMargin = compact ? 10 : 16;

  const gateH = compact ? 32 : 40;
  const gateBar: RectBox = {
    x: sideMargin,
    y: topSafe + 4,
    w: width - sideMargin * 2,
    h: gateH,
  };

  const bodyTop = gateBar.y + gateBar.h + (compact ? 8 : 12);
  const bodyH = Math.max(180, height - bodyTop - bottomMargin);
  const bodyW = Math.max(260, width - sideMargin * 2);

  let dock: RectBox;
  let venn: RectBox;

  if (!isPortrait) {
    const dockW = clamp(bodyW * 0.24, 152, 260);
    const gap = compact ? 10 : 16;
    dock = { x: sideMargin, y: bodyTop, w: dockW, h: bodyH };
    venn = {
      x: dock.x + dock.w + gap,
      y: bodyTop,
      w: bodyW - dockW - gap,
      h: bodyH,
    };
  } else {
    const dockH = clamp(bodyH * 0.28, 130, 210);
    const gap = 12;
    venn = { x: sideMargin, y: bodyTop, w: bodyW, h: bodyH - dockH - gap };
    dock = { x: sideMargin, y: venn.y + venn.h + gap, w: bodyW, h: dockH };
  }

  // Nested Venn geometry strictly inside `venn`
  const quadRadius = Math.min(venn.w, venn.h) * 0.065;
  const quad = {
    x: venn.x,
    y: venn.y,
    w: venn.w,
    h: venn.h,
    radius: quadRadius,
  };

  // Trapezoid on the left inside Quadrilateral (leaving clean bottom-left space for Quad-only shapes)
  const trap = {
    x: venn.x + venn.w * 0.035,
    y: venn.y + venn.h * 0.14,
    w: venn.w * 0.24,
    h: venn.h * 0.56,
    radius: Math.min(venn.w * 0.12, venn.h * 0.16),
  };

  // Parallelogram on the right inside Quadrilateral
  const para = {
    x: venn.x + venn.w * 0.305,
    y: venn.y + venn.h * 0.1,
    w: venn.w * 0.66,
    h: venn.h * 0.83,
    radius: Math.min(venn.w * 0.08, venn.h * 0.12),
  };

  // Rectangle & Rhombus as overlapping ellipses strictly inside Parallelogram
  const ellipseCy = para.y + para.h * 0.52;
  const ellipseRx = para.w * 0.32;
  const ellipseRy = para.h * 0.355;
  const rect: EllipseBox = {
    cx: para.x + para.w * 0.36,
    cy: ellipseCy,
    rx: ellipseRx,
    ry: ellipseRy,
  };
  const rhomb: EllipseBox = {
    cx: para.x + para.w * 0.64,
    cy: ellipseCy,
    rx: ellipseRx,
    ry: ellipseRy,
  };
  const squareCenter: Vec2 = {
    x: (rect.cx + rhomb.cx) * 0.5,
    y: ellipseCy,
  };

  // Compute marble pedestal grid inside `dock`
  const count = Math.max(1, shapeCount);
  const pedestals: Vec2[] = [];
  let cols: number;
  let rows: number;

  if (!isPortrait) {
    cols = count > 4 || dock.h < 340 ? 2 : 1;
    rows = Math.ceil(count / cols);
  } else {
    rows = count > 5 ? 2 : 1;
    cols = Math.ceil(count / rows);
  }

  const headerPad = compact ? 24 : 30;
  const padX = compact ? 8 : 12;
  const padY = compact ? 6 : 10;
  const usableW = Math.max(60, dock.w - padX * 2);
  const usableH = Math.max(60, dock.h - headerPad - padY);
  const cellW = usableW / cols;
  const cellH = usableH / rows;

  for (let i = 0; i < count; i++) {
    const c = i % cols;
    const r = Math.floor(i / cols);
    const itemsInRow = r === rows - 1 ? count - r * cols : cols;
    const rowOffsetX = ((cols - itemsInRow) * cellW) / 2;
    pedestals.push({
      x: dock.x + padX + rowOffsetX + (c + 0.5) * cellW,
      y: dock.y + headerPad + (r + 0.5) * cellH,
    });
  }

  const pedW = clamp(cellW - 10, 48, 108);
  const pedH = clamp(cellH - 10, 46, 94);
  const shapeRadius = clamp(Math.min(pedW, pedH) * 0.36, 17, 34);

  return {
    width,
    height,
    isPortrait,
    compact,
    gateBar,
    dock,
    venn,
    quad,
    trap,
    para,
    rect,
    rhomb,
    squareCenter,
    shapeRadius,
    pedestals,
    pedestalSize: { w: pedW, h: pedH },
  };
}

function pointInRoundedRect(
  x: number,
  y: number,
  r: RectBox & { radius: number }
): boolean {
  if (x < r.x || x > r.x + r.w || y < r.y || y > r.y + r.h) return false;
  const rad = Math.min(r.radius, r.w * 0.5, r.h * 0.5);
  const ix = clamp(x, r.x + rad, r.x + r.w - rad);
  const iy = clamp(y, r.y + rad, r.y + r.h - rad);
  const dx = x - ix;
  const dy = y - iy;
  return dx * dx + dy * dy <= rad * rad + 0.5;
}

function pointInEllipse(x: number, y: number, e: EllipseBox): boolean {
  const dx = (x - e.cx) / e.rx;
  const dy = (y - e.cy) / e.ry;
  return dx * dx + dy * dy <= 1;
}

/** Hit-test deepest Venn chamber at canvas point (x, y) */
export function hitTestChamber(
  x: number,
  y: number,
  layout: GalleryLayout
): ChamberId | null {
  const inRect = pointInEllipse(x, y, layout.rect);
  const inRhomb = pointInEllipse(x, y, layout.rhomb);
  if (inRect && inRhomb) return 'square';
  if (inRect) return 'rect';
  if (inRhomb) return 'rhomb';
  if (pointInRoundedRect(x, y, layout.para)) return 'para';
  if (pointInRoundedRect(x, y, layout.trap)) return 'trap';
  if (pointInRoundedRect(x, y, layout.quad)) return 'quad';
  return null;
}

/** Center anchor for a chamber (used for guard badges, keyboard targeting, and slot placement) */
export function getChamberSlotPosition(
  chamberId: ChamberId,
  slotIndex: number,
  layout: GalleryLayout
): Vec2 {
  const offset = slotIndex === 0 ? 0 : (slotIndex % 2 === 1 ? 1 : -1) * layout.shapeRadius * 1.35;

  switch (chamberId) {
    case 'square':
      return {
        x: layout.squareCenter.x,
        y: layout.squareCenter.y + layout.rect.ry * 0.08 + offset * 0.45,
      };
    case 'rect':
      return {
        x: layout.rect.cx - layout.rect.rx * 0.44,
        y: layout.rect.cy + layout.rect.ry * 0.08 + offset * 0.6,
      };
    case 'rhomb':
      return {
        x: layout.rhomb.cx + layout.rhomb.rx * 0.44,
        y: layout.rhomb.cy + layout.rhomb.ry * 0.08 + offset * 0.6,
      };
    case 'para':
      return {
        x: layout.para.x + layout.para.w * 0.14 + slotIndex * layout.shapeRadius * 2.1,
        y: layout.para.y + layout.para.h * 0.88,
      };
    case 'trap':
      return {
        x: layout.trap.x + layout.trap.w * 0.5,
        y: layout.trap.y + layout.trap.h * 0.58 + offset * 0.65,
      };
    case 'quad':
      return {
        x: layout.quad.x + layout.quad.w * 0.145 + slotIndex * layout.shapeRadius * 2.2,
        y: layout.quad.y + layout.quad.h * 0.84,
      };
  }
}

export function getChamberBadgeCenter(
  chamberId: ChamberId,
  layout: GalleryLayout
): Vec2 {
  return getChamberSlotPosition(chamberId, 0, layout);
}
