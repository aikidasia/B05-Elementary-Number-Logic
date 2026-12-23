import { CHAMBER_RULES, evaluatePlacement, rotateVertices } from './geometry';
import { getChamberBadgeCenter, type GalleryLayout, type RectBox } from './layout';
import type {
  ChamberId,
  ConfettiPiece,
  DustParticle,
  FeedbackBanner,
  SculptureEntity,
  ShapeSpec,
  Vec2,
} from './types';

export interface RenderContextState {
  layout: GalleryLayout;
  sculptures: SculptureEntity[];
  activeSculpture: SculptureEntity | null;
  hoveredChamber: ChamberId | null;
  lockedChambers: ChamberId[];
  lightRatio: number; // 0..1 (1 = full gallery brightness, 0 = dim)
  pointer: Vec2;
  time: number;
  banner: FeedbackBanner | null;
  confetti: ConfettiPiece[];
  particles: DustParticle[];
  winSpotlight: number; // 0..1
  levelHint: string;
  isCoarsePointer: boolean;
}

function drawRoundedRectPath(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number
): void {
  const rad = Math.min(r, w * 0.5, h * 0.5);
  ctx.beginPath();
  ctx.moveTo(x + rad, y);
  ctx.arcTo(x + w, y, x + w, y + h, rad);
  ctx.arcTo(x + w, y + h, x, y + h, rad);
  ctx.arcTo(x, y + h, x, y, rad);
  ctx.arcTo(x, y, x + w, y, rad);
  ctx.closePath();
}

export function renderGallery(
  ctx: CanvasRenderingContext2D,
  state: RenderContextState
): void {
  const { layout, time } = state;
  const { width, height } = layout;

  // 1. Warm travertine gallery floor
  const bgGrad = ctx.createLinearGradient(0, 0, width, height);
  bgGrad.addColorStop(0, '#f7f3ec');
  bgGrad.addColorStop(0.5, '#f2ece1');
  bgGrad.addColorStop(1, '#eae2d4');
  ctx.fillStyle = bgGrad;
  ctx.fillRect(0, 0, width, height);

  // Subtle architectural stone tile grid
  ctx.save();
  ctx.strokeStyle = 'rgba(165, 146, 114, 0.13)';
  ctx.lineWidth = 1;
  const tileStep = layout.compact ? 42 : 56;
  ctx.beginPath();
  for (let gx = tileStep; gx < width; gx += tileStep) {
    ctx.moveTo(gx, 0);
    ctx.lineTo(gx, height);
  }
  for (let gy = tileStep; gy < height; gy += tileStep) {
    ctx.moveTo(0, gy);
    ctx.lineTo(width, gy);
  }
  ctx.stroke();
  ctx.restore();

  // 2. Marble Pedestal Dock
  drawPedestalDock(ctx, state);

  // 3. Concentric Nested Venn Galleries
  drawVennChambers(ctx, state);

  // 4. Placed Sculptures first, then resting pedestal sculptures, then lifted active sculpture on top
  const placed = state.sculptures.filter((s) => s.placedChamber !== null);
  const resting = state.sculptures.filter(
    (s) => s.placedChamber === null && s !== state.activeSculpture
  );

  for (const s of placed) {
    drawSculpture(ctx, s, layout.shapeRadius * 0.9, false, time);
  }
  for (const s of resting) {
    drawSculpture(ctx, s, layout.shapeRadius, false, time);
  }

  // 5. Energy Drain Clock: ambient dimming overlay with museum spotlight around active area
  drawLightingOverlay(ctx, state);

  // 6. Active/dragged sculpture rendered above lighting veil so it gleams under the spotlight
  if (state.activeSculpture) {
    drawSculpture(ctx, state.activeSculpture, layout.shapeRadius * 1.08, true, time);
  }

  // 7. Dust particles & celebratory confetti
  drawParticles(ctx, state.particles);
  drawConfetti(ctx, state.confetti);

  // 8. Live Attribute Gate Strip (always crisp above lighting)
  drawAttributeGateStrip(ctx, state);

  // 9. Floating Feedback Banner
  if (state.banner) {
    drawFeedbackBanner(ctx, state.banner, layout);
  }
}

function drawPedestalDock(
  ctx: CanvasRenderingContext2D,
  state: RenderContextState
): void {
  const { layout, sculptures, activeSculpture } = state;
  const { dock } = layout;

  // Marble gallery plinth panel
  ctx.save();
  drawRoundedRectPath(ctx, dock.x, dock.y, dock.w, dock.h, 16);
  ctx.fillStyle = 'rgba(253, 250, 245, 0.86)';
  ctx.fill();
  ctx.lineWidth = 1.5;
  ctx.strokeStyle = 'rgba(184, 138, 59, 0.34)';
  ctx.stroke();

  // Dock heading
  ctx.fillStyle = '#5c5344';
  ctx.font = `700 ${layout.compact ? 12 : 13}px SpectralMuseum, Georgia, serif`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(
    'SCULPTURE PEDESTALS',
    dock.x + dock.w * 0.5,
    dock.y + (layout.compact ? 14 : 18)
  );

  // Draw each marble pedestal
  const { w: pw, h: ph } = layout.pedestalSize;
  sculptures.forEach((sc, idx) => {
    const pos = layout.pedestals[idx];
    if (!pos) return;
    const isSelected = sc === activeSculpture;
    const isPlaced = sc.placedChamber !== null;

    const px = pos.x - pw * 0.5;
    const py = pos.y - ph * 0.5;

    // Pedestal shadow
    ctx.save();
    drawRoundedRectPath(ctx, px + 2, py + 4, pw, ph, 12);
    ctx.fillStyle = 'rgba(30, 26, 20, 0.08)';
    ctx.fill();

    // Beveled alabaster marble block
    const pedGrad = ctx.createLinearGradient(px, py, px, py + ph);
    if (isPlaced) {
      pedGrad.addColorStop(0, '#efeae0');
      pedGrad.addColorStop(1, '#e6dfd3');
    } else if (isSelected) {
      pedGrad.addColorStop(0, '#fffdf7');
      pedGrad.addColorStop(1, '#f7eccf');
    } else {
      pedGrad.addColorStop(0, '#ffffff');
      pedGrad.addColorStop(1, '#f2ece1');
    }
    drawRoundedRectPath(ctx, px, py, pw, ph, 12);
    ctx.fillStyle = pedGrad;
    ctx.fill();

    ctx.lineWidth = isSelected ? 2 : 1.25;
    ctx.strokeStyle = isSelected
      ? '#b88a3b'
      : sc.spec.delicate && !isPlaced
      ? 'rgba(200, 75, 49, 0.5)'
      : 'rgba(165, 148, 120, 0.42)';
    ctx.stroke();

    // Subtle brass inner plaque rim
    drawRoundedRectPath(ctx, px + 4, py + 4, pw - 8, ph - 8, 8);
    ctx.lineWidth = 0.8;
    ctx.strokeStyle = 'rgba(184, 138, 59, 0.22)';
    ctx.stroke();

    // Delicate badge & crack indicators
    if (sc.spec.delicate && !isPlaced) {
      ctx.fillStyle = sc.cracks > 0 ? '#c84b31' : '#b86b35';
      ctx.font = `400 ${layout.compact ? 9 : 10}px VarelaGallery, sans-serif`;
      ctx.textAlign = 'right';
      ctx.textBaseline = 'top';
      ctx.fillText(
        sc.cracks > 0 ? 'CRACKED!' : 'FRAGILE',
        px + pw - 6,
        py + 5
      );
    }

    // Checkmark on empty pedestal once placed
    if (isPlaced) {
      ctx.fillStyle = 'rgba(43, 122, 120, 0.55)';
      ctx.font = `700 ${layout.compact ? 14 : 16}px VarelaGallery, sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('✓', pos.x, pos.y);
    }

    ctx.restore();
  });

  ctx.restore();
}

function drawVennChambers(
  ctx: CanvasRenderingContext2D,
  state: RenderContextState
): void {
  const { layout, hoveredChamber, lockedChambers, activeSculpture, time } = state;
  const compact = layout.compact;

  const evalForHover =
    activeSculpture && hoveredChamber
      ? evaluatePlacement(activeSculpture.spec, hoveredChamber)
      : null;

  const isLocked = (id: ChamberId) => lockedChambers.includes(id);

  // Helper to get stroke color based on hover/lock state
  const chamberStyle = (id: ChamberId) => {
    const rule = CHAMBER_RULES[id];
    const hovered = hoveredChamber === id && activeSculpture !== null;
    const locked = isLocked(id);
    let fill = rule.fillRgba;
    let stroke = rule.borderRgba;
    let lineWidth = 2;

    if (locked) {
      fill = 'rgba(145, 58, 52, 0.14)';
      stroke = 'rgba(176, 56, 46, 0.82)';
      lineWidth = 2.4;
    } else if (hovered && evalForHover) {
      lineWidth = 3.2;
      if (evalForHover.isDeepest) {
        stroke = '#1e7a68';
        fill = 'rgba(72, 184, 166, 0.28)';
      } else if (evalForHover.valid) {
        stroke = '#c78a22';
        fill = 'rgba(235, 194, 96, 0.30)';
      } else {
        stroke = '#c84b31';
        fill = 'rgba(218, 92, 70, 0.24)';
      }
    }

    return { fill, stroke, lineWidth, locked, hovered };
  };

  // --- 1. QUADRILATERAL (Outer Wing) ---
  {
    const st = chamberStyle('quad');
    drawRoundedRectPath(
      ctx,
      layout.quad.x,
      layout.quad.y,
      layout.quad.w,
      layout.quad.h,
      layout.quad.radius
    );
    ctx.fillStyle = st.fill;
    ctx.fill();
    ctx.lineWidth = st.lineWidth;
    ctx.strokeStyle = st.stroke;
    ctx.stroke();

    // Label at top-left
    ctx.fillStyle = '#3c4552';
    ctx.font = `700 ${compact ? 13 : 16}px SpectralMuseum, Georgia, serif`;
    ctx.textAlign = 'left';
    ctx.textBaseline = 'top';
    ctx.fillText('QUADRILATERAL', layout.quad.x + 16, layout.quad.y + 10);

    ctx.fillStyle = '#626d7d';
    ctx.font = `400 ${compact ? 10 : 12}px VarelaGallery, sans-serif`;
    ctx.fillText(
      '4 straight sides',
      layout.quad.x + 16,
      layout.quad.y + (compact ? 25 : 29)
    );
  }

  // --- 2. TRAPEZOID (Left sub-wing inside Quad) ---
  {
    const st = chamberStyle('trap');
    drawRoundedRectPath(
      ctx,
      layout.trap.x,
      layout.trap.y,
      layout.trap.w,
      layout.trap.h,
      layout.trap.radius
    );
    ctx.fillStyle = st.fill;
    ctx.fill();
    ctx.lineWidth = st.lineWidth;
    ctx.strokeStyle = st.stroke;
    ctx.stroke();

    ctx.fillStyle = '#7d4916';
    ctx.font = `700 ${compact ? 12 : 15}px SpectralMuseum, Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(
      'TRAPEZOID',
      layout.trap.x + layout.trap.w * 0.5,
      layout.trap.y + 10
    );

    ctx.fillStyle = '#8f5e2c';
    ctx.font = `400 ${compact ? 10 : 11}px VarelaGallery, sans-serif`;
    ctx.fillText(
      '1 parallel pair',
      layout.trap.x + layout.trap.w * 0.5,
      layout.trap.y + (compact ? 25 : 29)
    );
  }

  // --- 3. PARALLELOGRAM (Right main sub-wing inside Quad) ---
  {
    const st = chamberStyle('para');
    drawRoundedRectPath(
      ctx,
      layout.para.x,
      layout.para.y,
      layout.para.w,
      layout.para.h,
      layout.para.radius
    );
    ctx.fillStyle = st.fill;
    ctx.fill();
    ctx.lineWidth = st.lineWidth;
    ctx.strokeStyle = st.stroke;
    ctx.stroke();

    ctx.fillStyle = '#1f5273';
    ctx.font = `700 ${compact ? 12 : 15}px SpectralMuseum, Georgia, serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'top';
    ctx.fillText(
      'PARALLELOGRAM',
      layout.para.x + layout.para.w * 0.5,
      layout.para.y + 9
    );

    ctx.fillStyle = '#386a8a';
    ctx.font = `400 ${compact ? 10 : 11}px VarelaGallery, sans-serif`;
    ctx.fillText(
      '2 pairs of parallel sides',
      layout.para.x + layout.para.w * 0.5,
      layout.para.y + (compact ? 23 : 27)
    );
  }

  // --- 4. RECTANGLE Ellipse (Left inside Parallelogram) ---
  {
    const st = chamberStyle('rect');
    ctx.beginPath();
    ctx.ellipse(
      layout.rect.cx,
      layout.rect.cy,
      layout.rect.rx,
      layout.rect.ry,
      0,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = st.fill;
    ctx.fill();
    ctx.lineWidth = st.lineWidth;
    ctx.strokeStyle = st.stroke;
    ctx.stroke();
  }

  // --- 5. RHOMBUS Ellipse (Right inside Parallelogram) ---
  {
    const st = chamberStyle('rhomb');
    ctx.beginPath();
    ctx.ellipse(
      layout.rhomb.cx,
      layout.rhomb.cy,
      layout.rhomb.rx,
      layout.rhomb.ry,
      0,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = st.fill;
    ctx.fill();
    ctx.lineWidth = st.lineWidth;
    ctx.strokeStyle = st.stroke;
    ctx.stroke();
  }

  // --- 6. SQUARE Intersection Lens (Clipped intersection of Rect & Rhomb) ---
  {
    const st = chamberStyle('square');
    ctx.save();
    ctx.beginPath();
    ctx.ellipse(
      layout.rect.cx,
      layout.rect.cy,
      layout.rect.rx,
      layout.rect.ry,
      0,
      0,
      Math.PI * 2
    );
    ctx.clip();

    ctx.beginPath();
    ctx.ellipse(
      layout.rhomb.cx,
      layout.rhomb.cy,
      layout.rhomb.rx,
      layout.rhomb.ry,
      0,
      0,
      Math.PI * 2
    );
    ctx.fillStyle = st.fill;
    ctx.fill();
    ctx.lineWidth = st.lineWidth + 0.6;
    ctx.strokeStyle = st.stroke;
    ctx.stroke();
    ctx.restore();
  }

  // Crisp labels for Rectangle, Rhombus, Square (drawn after fills so never occluded)
  ctx.save();
  ctx.textAlign = 'center';
  ctx.textBaseline = 'top';

  // Rectangle label (left crescent)
  const rectLabelX = layout.rect.cx - layout.rect.rx * 0.44;
  const ellipseLabelY = layout.rect.cy - layout.rect.ry * 0.72;
  ctx.fillStyle = '#185452';
  ctx.font = `700 ${compact ? 11 : 14}px SpectralMuseum, Georgia, serif`;
  ctx.fillText('RECTANGLE', rectLabelX, ellipseLabelY);
  ctx.fillStyle = '#256c69';
  ctx.font = `400 ${compact ? 9 : 11}px VarelaGallery, sans-serif`;
  ctx.fillText('4 right angles', rectLabelX, ellipseLabelY + (compact ? 14 : 18));

  // Rhombus label (right crescent)
  const rhombLabelX = layout.rhomb.cx + layout.rhomb.rx * 0.44;
  ctx.fillStyle = '#5c3463';
  ctx.font = `700 ${compact ? 11 : 14}px SpectralMuseum, Georgia, serif`;
  ctx.fillText('RHOMBUS', rhombLabelX, ellipseLabelY);
  ctx.fillStyle = '#73447a';
  ctx.font = `400 ${compact ? 9 : 11}px VarelaGallery, sans-serif`;
  ctx.fillText('4 equal sides', rhombLabelX, ellipseLabelY + (compact ? 14 : 18));

  // Square label (center lens)
  const sqLabelY = layout.squareCenter.y - layout.rect.ry * 0.62;
  ctx.fillStyle = '#755312';
  ctx.font = `700 ${compact ? 12 : 15}px SpectralMuseum, Georgia, serif`;
  ctx.fillText('SQUARE', layout.squareCenter.x, sqLabelY);
  ctx.fillStyle = '#8c671e';
  ctx.font = `400 ${compact ? 9 : 10}px VarelaGallery, sans-serif`;
  ctx.fillText('90° & equal', layout.squareCenter.x, sqLabelY + (compact ? 14 : 18));
  ctx.restore();

  // --- 7. Shifting Gallery Guard Lock Badges ---
  for (const lockedId of lockedChambers) {
    const pos = getChamberBadgeCenter(lockedId, layout);
    const pulse = 0.5 + 0.5 * Math.sin(time * 4.5);

    ctx.save();
    // Subtle crimson velvet-rope ring
    const badgeR = compact ? 18 : 23;
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, badgeR + 4 + pulse * 3, 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(196, 62, 50, ${0.35 + pulse * 0.25})`;
    ctx.lineWidth = 2;
    ctx.setLineDash([5, 4]);
    ctx.stroke();
    ctx.setLineDash([]);

    // Brass-rimmed crimson patrol medallion
    ctx.beginPath();
    ctx.arc(pos.x, pos.y, badgeR, 0, Math.PI * 2);
    ctx.fillStyle = 'rgba(182, 52, 42, 0.92)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = '#f2d48f';
    ctx.stroke();

    // Minimalist lock / shield glyph
    ctx.fillStyle = '#fff9ee';
    ctx.font = `700 ${compact ? 10 : 11}px VarelaGallery, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText('GUARD', pos.x, pos.y - 4);
    ctx.font = `400 ${compact ? 8 : 9}px VarelaGallery, sans-serif`;
    ctx.fillStyle = '#f8dfad';
    ctx.fillText('LOCKED', pos.x, pos.y + 7);
    ctx.restore();
  }
}

function drawSculpture(
  ctx: CanvasRenderingContext2D,
  entity: SculptureEntity,
  radius: number,
  isLifted: boolean,
  time: number
): void {
  const { spec } = entity;
  const shakeX =
    entity.shakeTimer > 0
      ? Math.sin(entity.shakeTimer * 52) * 7 * (entity.shakeTimer / 0.35)
      : 0;
  const cx = entity.x + shakeX;
  const cy = entity.y - entity.lift * 10;

  const verts = rotateVertices(spec.vertices, spec.rotationDeg).map((v) => ({
    x: cx + v.x * radius * entity.scale,
    y: cy + v.y * radius * entity.scale,
  }));

  ctx.save();

  // Golden placement glow ring
  if (entity.glowTimer > 0) {
    const g = entity.glowTimer / 0.9;
    ctx.beginPath();
    ctx.arc(cx, cy, radius * (1.2 + (1 - g) * 0.5), 0, Math.PI * 2);
    ctx.strokeStyle = `rgba(218, 168, 62, ${g * 0.75})`;
    ctx.lineWidth = 3;
    ctx.stroke();
  }

  // Drop shadow (shifts downward as sculpture lifts)
  ctx.save();
  ctx.beginPath();
  verts.forEach((v, i) => {
    const sx = v.x + (isLifted ? 6 : 2);
    const sy = v.y + (isLifted ? 14 : 4);
    if (i === 0) ctx.moveTo(sx, sy);
    else ctx.lineTo(sx, sy);
  });
  ctx.closePath();
  ctx.fillStyle = isLifted
    ? 'rgba(22, 26, 33, 0.24)'
    : 'rgba(22, 26, 33, 0.14)';
  ctx.fill();
  ctx.restore();

  // Polygon sculpture body with subtle museum sheen gradient
  ctx.beginPath();
  verts.forEach((v, i) => {
    if (i === 0) ctx.moveTo(v.x, v.y);
    else ctx.lineTo(v.x, v.y);
  });
  ctx.closePath();

  const grad = ctx.createLinearGradient(
    cx - radius,
    cy - radius,
    cx + radius,
    cy + radius
  );
  grad.addColorStop(0, lightenHex(spec.fillColor, 0.18));
  grad.addColorStop(1, spec.fillColor);
  ctx.fillStyle = grad;
  ctx.fill();

  ctx.lineWidth = isLifted ? 2.8 : 2;
  ctx.strokeStyle = isLifted ? '#1f242c' : spec.strokeColor;
  ctx.lineJoin = 'round';
  ctx.stroke();

  // Delicate filigree inner outline + crack lines if cracked
  if (spec.delicate) {
    ctx.save();
    ctx.strokeStyle =
      entity.cracks > 0
        ? 'rgba(200, 48, 36, 0.9)'
        : `rgba(255, 250, 240, ${0.55 + 0.25 * Math.sin(time * 3)})`;
    ctx.lineWidth = 1.4;
    ctx.setLineDash([3, 3]);
    ctx.stroke();
    ctx.setLineDash([]);

    if (entity.cracks >= 1) {
      ctx.beginPath();
      ctx.moveTo(cx - radius * 0.45, cy - radius * 0.28);
      ctx.lineTo(cx - radius * 0.08, cy + radius * 0.05);
      ctx.lineTo(cx + radius * 0.36, cy - radius * 0.12);
      ctx.moveTo(cx - radius * 0.08, cy + radius * 0.05);
      ctx.lineTo(cx + radius * 0.12, cy + radius * 0.4);
      ctx.strokeStyle = '#3b1510';
      ctx.lineWidth = 1.8;
      ctx.stroke();
    }
    ctx.restore();
  }

  // Crisp Geometric Markings (right-angle boxes, congruence ticks, parallel chevrons)
  drawGeometryMarkings(ctx, spec, verts, isLifted ? 1.0 : 0.82);

  ctx.restore();
}

function drawGeometryMarkings(
  ctx: CanvasRenderingContext2D,
  spec: ShapeSpec,
  verts: Vec2[],
  alpha: number
): void {
  const n = verts.length;
  ctx.save();
  ctx.globalAlpha = alpha;

  // 1. Right-angle square indicators at 90-degree vertices
  for (const vi of spec.rightAngleIndices) {
    const prev = verts[(vi - 1 + n) % n];
    const curr = verts[vi];
    const next = verts[(vi + 1) % n];

    const u1 = unitVec(prev.x - curr.x, prev.y - curr.y);
    const u2 = unitVec(next.x - curr.x, next.y - curr.y);
    const sz = 6.5;

    const p1 = { x: curr.x + u1.x * sz, y: curr.y + u1.y * sz };
    const p2 = { x: p1.x + u2.x * sz, y: p1.y + u2.y * sz };
    const p3 = { x: curr.x + u2.x * sz, y: curr.y + u2.y * sz };

    ctx.beginPath();
    ctx.moveTo(p1.x, p1.y);
    ctx.lineTo(p2.x, p2.y);
    ctx.lineTo(p3.x, p3.y);
    ctx.strokeStyle = 'rgba(255, 255, 255, 0.92)';
    ctx.lineWidth = 1.6;
    ctx.stroke();
  }

  // 2. Congruence tick marks (| for group 0, || for group 1)
  spec.congruentEdgeGroups.forEach((group, groupIdx) => {
    const tickCount = groupIdx === 0 ? 1 : 2;
    for (const edgeIdx of group) {
      const a = verts[edgeIdx];
      const b = verts[(edgeIdx + 1) % n];
      const mx = (a.x + b.x) * 0.5;
      const my = (a.y + b.y) * 0.5;
      const dir = unitVec(b.x - a.x, b.y - a.y);
      const norm = { x: -dir.y, y: dir.x };
      const tickLen = 4.2;
      const spacing = 3.2;

      ctx.strokeStyle = 'rgba(28, 32, 38, 0.85)';
      ctx.lineWidth = 1.5;
      for (let t = 0; t < tickCount; t++) {
        const off = (t - (tickCount - 1) * 0.5) * spacing;
        const px = mx + dir.x * off;
        const py = my + dir.y * off;
        ctx.beginPath();
        ctx.moveTo(px - norm.x * tickLen, py - norm.y * tickLen);
        ctx.lineTo(px + norm.x * tickLen, py + norm.y * tickLen);
        ctx.stroke();
      }
    }
  });

  // 3. Parallel pair chevrons (> for pair 0, >> for pair 1) placed slightly offset from midpoint
  spec.parallelEdgePairs.forEach((pair, pairIdx) => {
    const arrowCount = pairIdx === 0 ? 1 : 2;
    pair.forEach((edgeIdx, sideInPair) => {
      const a = verts[edgeIdx];
      const b = verts[(edgeIdx + 1) % n];
      // Orient both opposite edges in the same direction for clean visual parallel arrows
      const pStart = sideInPair === 0 ? a : b;
      const pEnd = sideInPair === 0 ? b : a;
      const dir = unitVec(pEnd.x - pStart.x, pEnd.y - pStart.y);
      const norm = { x: -dir.y, y: dir.x };

      // Offset slightly from center (at 0.32 along edge) so ticks at 0.50 don't collide
      const tPos = 0.31;
      const bx = pStart.x + (pEnd.x - pStart.x) * tPos;
      const by = pStart.y + (pEnd.y - pStart.y) * tPos;

      ctx.strokeStyle = 'rgba(255, 255, 255, 0.94)';
      ctx.lineWidth = 1.5;
      for (let k = 0; k < arrowCount; k++) {
        const shift = (k - (arrowCount - 1) * 0.5) * 4.2;
        const cx = bx + dir.x * shift;
        const cy = by + dir.y * shift;
        const wing = 3.8;
        ctx.beginPath();
        ctx.moveTo(cx - dir.x * wing + norm.x * wing, cy - dir.y * wing + norm.y * wing);
        ctx.lineTo(cx + dir.x * 1.5, cy + dir.y * 1.5);
        ctx.lineTo(cx - dir.x * wing - norm.x * wing, cy - dir.y * wing - norm.y * wing);
        ctx.stroke();
      }
    });
  });

  ctx.restore();
}

function drawLightingOverlay(
  ctx: CanvasRenderingContext2D,
  state: RenderContextState
): void {
  const { layout, lightRatio, pointer, activeSculpture, winSpotlight } = state;

  // Golden celebratory spotlight on win
  if (winSpotlight > 0.01) {
    ctx.save();
    const cx = layout.venn.x + layout.venn.w * 0.5;
    const cy = layout.venn.y + layout.venn.h * 0.5;
    const rad = Math.max(layout.venn.w, layout.venn.h) * 0.72;
    const g = ctx.createRadialGradient(cx, cy, 10, cx, cy, rad);
    g.addColorStop(0, `rgba(255, 224, 130, ${0.38 * winSpotlight})`);
    g.addColorStop(0.65, `rgba(240, 196, 85, ${0.14 * winSpotlight})`);
    g.addColorStop(1, 'rgba(240, 196, 85, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, layout.width, layout.height);
    ctx.restore();
    return;
  }

  // Energy drain dimming as moves are consumed (0 at full moves -> up to 0.56 darkness at 0 moves)
  const darkness = Math.max(0, (1 - lightRatio) * 0.56);
  if (darkness <= 0.02) return;

  ctx.save();
  const focusX = activeSculpture ? activeSculpture.x : pointer.x || layout.width * 0.55;
  const focusY = activeSculpture ? activeSculpture.y : pointer.y || layout.height * 0.52;
  const spotR = Math.max(layout.width, layout.height) * 0.36;

  const grad = ctx.createRadialGradient(
    focusX,
    focusY,
    spotR * 0.18,
    focusX,
    focusY,
    spotR * 1.35
  );
  grad.addColorStop(0, `rgba(18, 22, 30, ${darkness * 0.16})`);
  grad.addColorStop(0.6, `rgba(18, 22, 30, ${darkness * 0.68})`);
  grad.addColorStop(1, `rgba(14, 18, 26, ${darkness})`);

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, layout.width, layout.height);
  ctx.restore();
}

function drawAttributeGateStrip(
  ctx: CanvasRenderingContext2D,
  state: RenderContextState
): void {
  const { layout, activeSculpture, hoveredChamber, lockedChambers, levelHint, isCoarsePointer } =
    state;
  const bar: RectBox = layout.gateBar;

  ctx.save();
  drawRoundedRectPath(ctx, bar.x, bar.y, bar.w, bar.h, 12);
  ctx.fillStyle = 'rgba(253, 250, 245, 0.94)';
  ctx.fill();
  ctx.lineWidth = 1.25;
  ctx.strokeStyle = 'rgba(184, 138, 59, 0.38)';
  ctx.stroke();

  if (!activeSculpture) {
    ctx.fillStyle = '#47515e';
    ctx.font = `400 ${layout.compact ? 12 : 14}px VarelaGallery, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const prompt = isCoarsePointer
      ? `Tap or drag a sculpture into its deepest Venn chamber · ${levelHint}`
      : `Drag a sculpture (or click & click) to inspect live attribute gates · ${levelHint}`;
    ctx.fillText(prompt, bar.x + bar.w * 0.5, bar.y + bar.h * 0.5, bar.w - 24);
    ctx.restore();
    return;
  }

  const evalRes = evaluatePlacement(activeSculpture.spec, hoveredChamber);
  const locked = hoveredChamber ? lockedChambers.includes(hoveredChamber) : false;

  // Left: Selected shape & hovered chamber tag
  const leftPad = 12;
  const midY = bar.y + bar.h * 0.5;
  const targetText = hoveredChamber
    ? locked
      ? `${CHAMBER_RULES[hoveredChamber].shortName} (LOCKED)`
      : `→ ${CHAMBER_RULES[hoveredChamber].shortName}`
    : 'Inspecting';

  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillStyle = '#1f242c';
  ctx.font = `700 ${layout.compact ? 12 : 14}px SpectralMuseum, Georgia, serif`;
  const titleStr = `${activeSculpture.spec.name} ${targetText}`;
  const titleMaxW = bar.w * 0.32;
  ctx.fillText(titleStr, bar.x + leftPad, midY, titleMaxW);

  // Right: 4 live attribute gate pills
  const gates = evalRes.gates;
  const gatesStartX = bar.x + bar.w * 0.34;
  const gatesW = bar.w * 0.66 - 10;
  const pillGap = 6;
  const pillW = (gatesW - pillGap * (gates.length - 1)) / gates.length;
  const pillH = bar.h - 10;

  gates.forEach((g, idx) => {
    const px = gatesStartX + idx * (pillW + pillGap);
    const py = bar.y + 5;

    let bg = 'rgba(31, 36, 44, 0.06)';
    let border = 'rgba(31, 36, 44, 0.16)';
    let ink = '#3c4552';
    let icon = '•';

    if (g.state === 'pass') {
      bg = 'rgba(43, 122, 120, 0.15)';
      border = 'rgba(43, 122, 120, 0.55)';
      ink = '#175755';
      icon = '✓';
    } else if (g.state === 'fail') {
      bg = 'rgba(200, 75, 49, 0.16)';
      border = 'rgba(200, 75, 49, 0.68)';
      ink = '#9e2e19';
      icon = '✗';
    }

    drawRoundedRectPath(ctx, px, py, pillW, pillH, 8);
    ctx.fillStyle = bg;
    ctx.fill();
    ctx.lineWidth = 1.2;
    ctx.strokeStyle = border;
    ctx.stroke();

    ctx.fillStyle = ink;
    ctx.font = `400 ${layout.compact ? 10 : 12}px VarelaGallery, sans-serif`;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(`${icon} ${g.valueText}`, px + pillW * 0.5, py + pillH * 0.5, pillW - 8);
  });

  ctx.restore();
}

function drawFeedbackBanner(
  ctx: CanvasRenderingContext2D,
  banner: FeedbackBanner,
  layout: GalleryLayout
): void {
  const alpha = Math.min(1, banner.timer * 2.5);
  ctx.save();
  ctx.globalAlpha = alpha;

  const cx = layout.venn.x + layout.venn.w * 0.5;
  const cy = layout.venn.y + layout.venn.h - (layout.compact ? 28 : 34);

  ctx.font = `700 ${layout.compact ? 12 : 14}px VarelaGallery, sans-serif`;
  const textW = ctx.measureText(banner.text).width;
  const subW = banner.subtext ? ctx.measureText(banner.subtext).width * 0.88 : 0;
  const boxW = Math.min(layout.venn.w - 24, Math.max(textW, subW) + 34);
  const boxH = banner.subtext ? (layout.compact ? 42 : 48) : layout.compact ? 32 : 36;

  let bg = '#1f242c';
  let border = '#b88a3b';
  if (banner.tone === 'success') {
    bg = '#1b5755';
    border = '#7ad1c8';
  } else if (banner.tone === 'warn') {
    bg = '#7d5314';
    border = '#f0c869';
  } else if (banner.tone === 'error') {
    bg = '#8a2b1c';
    border = '#f29b8a';
  }

  drawRoundedRectPath(ctx, cx - boxW * 0.5, cy - boxH * 0.5, boxW, boxH, 12);
  ctx.fillStyle = bg;
  ctx.fill();
  ctx.lineWidth = 1.6;
  ctx.strokeStyle = border;
  ctx.stroke();

  ctx.fillStyle = '#fffdf8';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  if (banner.subtext) {
    ctx.fillText(banner.text, cx, cy - 8, boxW - 20);
    ctx.font = `400 ${layout.compact ? 10 : 12}px VarelaGallery, sans-serif`;
    ctx.fillStyle = 'rgba(255, 253, 248, 0.88)';
    ctx.fillText(banner.subtext, cx, cy + 9, boxW - 20);
  } else {
    ctx.fillText(banner.text, cx, cy, boxW - 20);
  }

  ctx.restore();
}

function drawParticles(
  ctx: CanvasRenderingContext2D,
  particles: DustParticle[]
): void {
  for (const p of particles) {
    const a = Math.max(0, p.life / p.maxLife);
    ctx.save();
    ctx.globalAlpha = a;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x, p.y, p.radius * (0.5 + 0.5 * a), 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
}

function drawConfetti(
  ctx: CanvasRenderingContext2D,
  confetti: ConfettiPiece[]
): void {
  for (const c of confetti) {
    ctx.save();
    ctx.translate(c.x, c.y);
    ctx.rotate(c.angle);
    ctx.fillStyle = c.color;
    const s = c.size;
    if (c.kind === 'square') {
      ctx.fillRect(-s * 0.5, -s * 0.5, s, s);
    } else if (c.kind === 'rect') {
      ctx.fillRect(-s * 0.7, -s * 0.35, s * 1.4, s * 0.7);
    } else {
      ctx.beginPath();
      ctx.moveTo(0, -s * 0.65);
      ctx.lineTo(s * 0.5, 0);
      ctx.lineTo(0, s * 0.65);
      ctx.lineTo(-s * 0.5, 0);
      ctx.closePath();
      ctx.fill();
    }
    ctx.restore();
  }
}

function unitVec(x: number, y: number): Vec2 {
  const len = Math.hypot(x, y) || 1;
  return { x: x / len, y: y / len };
}

function lightenHex(hex: string, amount: number): string {
  const clean = hex.replace('#', '');
  const num = parseInt(clean, 16);
  const r = Math.min(255, Math.round(((num >> 16) & 255) + 255 * amount));
  const g = Math.min(255, Math.round(((num >> 8) & 255) + 255 * amount));
  const b = Math.min(255, Math.round((num & 255) + 255 * amount));
  return `rgb(${r}, ${g}, ${b})`;
}
