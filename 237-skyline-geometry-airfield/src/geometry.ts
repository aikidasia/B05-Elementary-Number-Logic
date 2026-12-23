import { CategoryMeta, GeometrySpec, PolygonCategory, Vec2 } from './types';

export const CATEGORY_META: Record<PolygonCategory, CategoryMeta> = {
  acute_triangle: {
    id: 'acute_triangle',
    name: 'Acute Triangle',
    shortName: 'ACUTE △',
    family: 'triangle',
    colorHex: '#2A9D8F',
    colorInt: 0x2a9d8f,
    summary: 'All 3 angles < 90°',
  },
  right_triangle: {
    id: 'right_triangle',
    name: 'Right Triangle',
    shortName: 'RIGHT △',
    family: 'triangle',
    colorHex: '#E9B44C',
    colorInt: 0xe9b44c,
    summary: '1 right (90°) angle',
  },
  obtuse_triangle: {
    id: 'obtuse_triangle',
    name: 'Obtuse Triangle',
    shortName: 'OBTUSE △',
    family: 'triangle',
    colorHex: '#E85D4A',
    colorInt: 0xe85d4a,
    summary: '1 obtuse (>90°) angle',
  },
  trapezoid: {
    id: 'trapezoid',
    name: 'Trapezoid',
    shortName: 'TRAPEZOID',
    family: 'quadrilateral',
    colorHex: '#D97B48',
    colorInt: 0xd97b48,
    summary: '1 pair parallel sides',
  },
  parallelogram: {
    id: 'parallelogram',
    name: 'Parallelogram',
    shortName: 'PARALLELOGRAM',
    family: 'quadrilateral',
    colorHex: '#4E89AE',
    colorInt: 0x4e89ae,
    summary: '2 parallel pairs, no 90°',
  },
  rhombus: {
    id: 'rhombus',
    name: 'Rhombus',
    shortName: 'RHOMBUS',
    family: 'quadrilateral',
    colorHex: '#9B5DE5',
    colorInt: 0x9b5de5,
    summary: '4 equal sides, no 90°',
  },
  rectangle: {
    id: 'rectangle',
    name: 'Rectangle',
    shortName: 'RECTANGLE',
    family: 'quadrilateral',
    colorHex: '#2D7DD2',
    colorInt: 0x2d7dd2,
    summary: '4 right (90°) angles',
  },
};

function centerVertices(verts: Vec2[]): Vec2[] {
  let minX = Infinity;
  let maxX = -Infinity;
  let minY = Infinity;
  let maxY = -Infinity;
  for (const v of verts) {
    if (v.x < minX) minX = v.x;
    if (v.x > maxX) maxX = v.x;
    if (v.y < minY) minY = v.y;
    if (v.y > maxY) maxY = v.y;
  }
  const cx = (minX + maxX) * 0.5;
  const cy = (minY + maxY) * 0.5;
  return verts.map((v) => ({ x: v.x - cx, y: v.y - cy }));
}

function rotateVertices(verts: Vec2[], deg: number): Vec2[] {
  const rad = (deg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return verts.map((v) => ({
    x: v.x * c - v.y * s,
    y: v.x * s + v.y * c,
  }));
}

function computeAnglesDeg(verts: Vec2[]): number[] {
  const n = verts.length;
  const angles: number[] = [];
  for (let i = 0; i < n; i++) {
    const prev = verts[(i - 1 + n) % n];
    const curr = verts[i];
    const next = verts[(i + 1) % n];
    const ax = prev.x - curr.x;
    const ay = prev.y - curr.y;
    const bx = next.x - curr.x;
    const by = next.y - curr.y;
    const magA = Math.hypot(ax, ay);
    const magB = Math.hypot(bx, by);
    const dot = (ax * bx + ay * by) / (magA * magB);
    const clamped = Math.max(-1, Math.min(1, dot));
    angles.push((Math.acos(clamped) * 180) / Math.PI);
  }
  return angles;
}

function computeParallelPairs(verts: Vec2[]): [number, number][] {
  const n = verts.length;
  const dirs: Vec2[] = [];
  for (let i = 0; i < n; i++) {
    const a = verts[i];
    const b = verts[(i + 1) % n];
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy);
    dirs.push({ x: dx / len, y: dy / len });
  }
  const pairs: [number, number][] = [];
  for (let i = 0; i < n; i++) {
    for (let j = i + 1; j < n; j++) {
      const cross = Math.abs(dirs[i].x * dirs[j].y - dirs[i].y * dirs[j].x);
      if (cross < 0.03) {
        pairs.push([i, j]);
      }
    }
  }
  return pairs;
}

function computeEqualSideGroups(verts: Vec2[]): number[][] {
  const n = verts.length;
  const lens: number[] = [];
  for (let i = 0; i < n; i++) {
    const a = verts[i];
    const b = verts[(i + 1) % n];
    lens.push(Math.hypot(b.x - a.x, b.y - a.y));
  }
  const used = new Array<boolean>(n).fill(false);
  const groups: number[][] = [];
  for (let i = 0; i < n; i++) {
    if (used[i]) continue;
    const grp = [i];
    used[i] = true;
    for (let j = i + 1; j < n; j++) {
      if (!used[j] && Math.abs(lens[i] - lens[j]) / Math.max(lens[i], lens[j]) < 0.035) {
        grp.push(j);
        used[j] = true;
      }
    }
    if (grp.length > 1) {
      groups.push(grp);
    }
  }
  return groups;
}

function buildSpec(category: PolygonCategory, rawVerts: Vec2[], baseTiltDeg: number): GeometrySpec {
  const centered = centerVertices(rawVerts);
  const rotated = rotateVertices(centered, baseTiltDeg);
  const anglesDeg = computeAnglesDeg(rotated);
  const rightAngleVertices: number[] = [];
  anglesDeg.forEach((deg, idx) => {
    if (Math.abs(deg - 90) <= 1.2) {
      rightAngleVertices.push(idx);
    }
  });
  const parallelPairs = computeParallelPairs(rotated);
  const equalSideGroups = computeEqualSideGroups(rotated);

  return {
    category,
    vertices: rotated,
    parallelPairs,
    rightAngleVertices,
    anglesDeg,
    equalSideGroups,
    baseTiltDeg,
  };
}

/**
 * Generates an unmistakable, mathematically exact polygon wing for a Grade 4 geometry glider.
 */
export function generateGeometrySpec(category: PolygonCategory, variantSeed: number): GeometrySpec {
  const v = Math.abs(Math.floor(variantSeed)) % 4;
  // Subtle non-axis tilt options so students read true angles rather than screen alignment
  const gentleTilts = [0, 8, -9, 12];
  const tilt = gentleTilts[v];

  switch (category) {
    case 'acute_triangle': {
      // Equilateral or crisp acute isosceles (all angles between 50° and 70°)
      const variants: Vec2[][] = [
        [{ x: 34, y: 0 }, { x: -24, y: -32 }, { x: -24, y: 32 }], // ~66°, 57°, 57°
        [{ x: 32, y: -4 }, { x: -26, y: -30 }, { x: -20, y: 32 }], // ~68°, 58°, 54°
        [{ x: 30, y: 0 }, { x: -26, y: -33 }, { x: -26, y: 33 }], // ~60°, 60°, 60°
        [{ x: 35, y: 3 }, { x: -22, y: -31 }, { x: -26, y: 29 }], // ~64°, 62°, 54°
      ];
      return buildSpec(category, variants[v], tilt);
    }

    case 'right_triangle': {
      // Exact 90° corner at vertex 1
      const variants: Vec2[][] = [
        [{ x: 34, y: -26 }, { x: -26, y: -26 }, { x: -26, y: 30 }],
        [{ x: 34, y: 26 }, { x: -26, y: 26 }, { x: -26, y: -28 }],
        [{ x: 32, y: -22 }, { x: -24, y: -22 }, { x: -24, y: 32 }],
        [{ x: 30, y: 28 }, { x: -26, y: 28 }, { x: -26, y: -24 }],
      ];
      return buildSpec(category, variants[v], tilt);
    }

    case 'obtuse_triangle': {
      // Unmistakable wide obtuse angle (> 118°)
      const variants: Vec2[][] = [
        [{ x: 36, y: 12 }, { x: -6, y: -14 }, { x: -34, y: 26 }], // ~126° at vertex 1
        [{ x: 36, y: -12 }, { x: -6, y: 14 }, { x: -34, y: -26 }], // ~126° at vertex 1
        [{ x: 38, y: 14 }, { x: -4, y: -12 }, { x: -36, y: 22 }], // ~132°
        [{ x: 35, y: -16 }, { x: -8, y: 10 }, { x: -34, y: -24 }], // ~124°
      ];
      return buildSpec(category, variants[v], tilt * 0.6);
    }

    case 'trapezoid': {
      // Strictly 1 pair of parallel sides (top & bottom horizontal before tilt), legs clearly non-parallel
      const variants: Vec2[][] = [
        [{ x: -16, y: -26 }, { x: 16, y: -26 }, { x: 34, y: 26 }, { x: -34, y: 26 }], // Isosceles trapezoid
        [{ x: -32, y: -26 }, { x: 32, y: -26 }, { x: 16, y: 26 }, { x: -16, y: 26 }], // Inverted trapezoid
        [{ x: -22, y: -25 }, { x: 12, y: -25 }, { x: 34, y: 25 }, { x: -32, y: 25 }], // Asymmetric trapezoid
        [{ x: -28, y: -24 }, { x: 26, y: -24 }, { x: 14, y: 24 }, { x: -28, y: 24 }], // Right trapezoid (still 1 parallel pair)
      ];
      return buildSpec(category, variants[v], tilt);
    }

    case 'parallelogram': {
      // 2 pairs of parallel sides, opposite sides equal, adjacent sides clearly unequal (ratio ~1.7), angles ~60°/120° (no 90°)
      const variants: Vec2[][] = [
        [{ x: -20, y: -22 }, { x: 36, y: -22 }, { x: 20, y: 22 }, { x: -36, y: 22 }],
        [{ x: -36, y: -22 }, { x: 20, y: -22 }, { x: 36, y: 22 }, { x: -20, y: 22 }],
        [{ x: -18, y: -20 }, { x: 38, y: -20 }, { x: 18, y: 20 }, { x: -38, y: 20 }],
        [{ x: -34, y: -21 }, { x: 22, y: -21 }, { x: 34, y: 21 }, { x: -22, y: 21 }],
      ];
      return buildSpec(category, variants[v], tilt);
    }

    case 'rhombus': {
      // All 4 sides strictly equal, angles ~62° and ~118° (never 90° so it doesn't collide with rectangle)
      const variants: Vec2[][] = [
        [{ x: 0, y: -32 }, { x: 24, y: 0 }, { x: 0, y: 32 }, { x: -24, y: 0 }], // Diamond orientation
        [{ x: 34, y: 0 }, { x: 0, y: 22 }, { x: -34, y: 0 }, { x: 0, y: -22 }], // Wide diamond
        [{ x: -14, y: -24 }, { x: 34, y: -24 }, { x: 14, y: 24 }, { x: -34, y: 24 }], // Slanted equal-side rhombus (side=48 vs sqrt(28^2+48^2) -> make exact!)
        [{ x: 0, y: -30 }, { x: 20, y: 0 }, { x: 0, y: 30 }, { x: -20, y: 0 }],
      ];
      // Ensure variant 2 is strictly equilateral (side = 42, angle = 60°: dx = 21, dy = 36.373)
      const s = 42;
      const dx = s * Math.cos(Math.PI / 3);
      const dy = s * Math.sin(Math.PI / 3);
      variants[2] = [
        { x: -s / 2 + dx / 2, y: -dy / 2 },
        { x: s / 2 + dx / 2, y: -dy / 2 },
        { x: s / 2 - dx / 2, y: dy / 2 },
        { x: -s / 2 - dx / 2, y: dy / 2 },
      ];
      return buildSpec(category, variants[v], tilt * 0.7);
    }

    case 'rectangle': {
      // Exact 4 right (90°) angles, clearly rectangular (aspect ~1.65)
      const variants: Vec2[][] = [
        [{ x: -33, y: -20 }, { x: 33, y: -20 }, { x: 33, y: 20 }, { x: -33, y: 20 }],
        [{ x: -21, y: -32 }, { x: 21, y: -32 }, { x: 21, y: 32 }, { x: -21, y: 32 }],
        [{ x: -35, y: -19 }, { x: 35, y: -19 }, { x: 35, y: 19 }, { x: -35, y: 19 }],
        [{ x: -20, y: -30 }, { x: 20, y: -30 }, { x: 20, y: 30 }, { x: -20, y: 30 }],
      ];
      return buildSpec(category, variants[v], tilt);
    }
  }
}

/**
 * Produces a concise Grade 4 math explanation when a glider bounces off the wrong hangar shield.
 */
export function getMismatchReason(actual: PolygonCategory, wrongHangar: PolygonCategory): string {
  const actualMeta = CATEGORY_META[actual];
  const wrongMeta = CATEGORY_META[wrongHangar];

  if (actualMeta.family !== wrongMeta.family) {
    return actualMeta.family === 'triangle'
      ? `3 sides (Triangle) — not a ${wrongMeta.name}!`
      : `4 sides (Quadrilateral) — not a ${wrongMeta.name}!`;
  }

  // Triangle mismatches
  if (actual === 'right_triangle') {
    return 'Has a 90° right angle — belongs in Right Triangle!';
  }
  if (actual === 'obtuse_triangle') {
    return 'Has 1 obtuse angle (> 90°) — belongs in Obtuse Triangle!';
  }
  if (actual === 'acute_triangle') {
    return 'All 3 angles are acute (< 90°) — belongs in Acute Triangle!';
  }

  // Quadrilateral mismatches
  if (actual === 'trapezoid') {
    return 'Only 1 pair of parallel sides — belongs in Trapezoid!';
  }
  if (actual === 'rectangle') {
    return 'Has 4 right (90°) angles — belongs in Rectangle!';
  }
  if (actual === 'rhombus') {
    if (wrongHangar === 'rectangle') {
      return 'All 4 sides equal, but no 90° corners — Rhombus!';
    }
    return 'All 4 sides are equal length — belongs in Rhombus!';
  }
  if (actual === 'parallelogram') {
    if (wrongHangar === 'trapezoid') {
      return 'Has 2 pairs of parallel sides — belongs in Parallelogram!';
    }
    if (wrongHangar === 'rectangle') {
      return 'No 90° right angles — belongs in Parallelogram!';
    }
    return 'Opposite sides equal, not all 4 — Parallelogram!';
  }

  return `Mismatch! That glider is a ${actualMeta.name}.`;
}
