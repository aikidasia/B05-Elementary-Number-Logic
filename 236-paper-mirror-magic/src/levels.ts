import { LevelConfig, Vec2 } from './types';

function makeSymmetricVertical(rightHalfTopToBottom: Vec2[]): Vec2[] {
  // Right half includes x >= 0 points from top (0, yTop) down to bottom (0, yBot)
  const pts: Vec2[] = [...rightHalfTopToBottom];
  for (let i = rightHalfTopToBottom.length - 2; i >= 1; i--) {
    const p = rightHalfTopToBottom[i];
    pts.push({ x: -p.x, y: p.y });
  }
  return pts;
}

function makeStarPolygon(points: number, rOuterEven: number, rOuterOdd: number, rInner: number): Vec2[] {
  const verts: Vec2[] = [];
  const total = points * 2;
  for (let i = 0; i < total; i++) {
    const angle = (i * Math.PI * 2) / total;
    const isOuter = i % 2 === 0;
    const outerIdx = i / 2;
    const r = isOuter ? (outerIdx % 2 === 0 ? rOuterEven : rOuterOdd) : rInner;
    verts.push({
      x: Math.cos(angle) * r,
      y: Math.sin(angle) * r,
    });
  }
  return verts;
}

function makeDualSymmetricPlaque(): Vec2[] {
  // Symmetric across x=0 (90°) and y=0 (0°), wider than tall so NOT symmetric across 45°/135°
  const q1: Vec2[] = [
    { x: 0.0, y: -0.64 },
    { x: 0.24, y: -0.52 },
    { x: 0.48, y: -0.60 },
    { x: 0.68, y: -0.44 },
    { x: 0.74, y: -0.24 },
    { x: 0.90, y: -0.12 },
    { x: 0.90, y: 0.0 },
  ];
  const pts: Vec2[] = [...q1];
  // Mirror across y=0 (x, -y) for Q4
  for (let i = q1.length - 2; i >= 0; i--) {
    pts.push({ x: q1[i].x, y: -q1[i].y });
  }
  // Mirror across x=0 (-x, y) for Q3 & Q2
  const rightCount = pts.length;
  for (let i = rightCount - 2; i >= 1; i--) {
    pts.push({ x: -pts[i].x, y: pts[i].y });
  }
  return pts;
}

function makeDiagonalKite(): Vec2[] {
  // Symmetric ONLY across 45° line (y = x): reflection swaps (x, y) <-> (y, x)
  // Top-left crown at (-0.72, -0.72), long bottom-right tail at (0.86, 0.86)
  return [
    { x: -0.72, y: -0.72 },
    { x: -0.22, y: -0.78 },
    { x: 0.12, y: -0.52 },
    { x: 0.46, y: -0.54 },
    { x: 0.34, y: -0.06 },
    { x: 0.66, y: 0.30 },
    { x: 0.86, y: 0.86 },
    // Mirror across y = x: swap (x, y) of preceding points in reverse
    { x: 0.30, y: 0.66 },
    { x: -0.06, y: 0.34 },
    { x: -0.54, y: 0.46 },
    { x: -0.52, y: 0.12 },
    { x: -0.78, y: -0.22 },
  ];
}

function makeLanternCrest(): Vec2[] {
  // Symmetric ONLY across vertical axis x = 0 (90°)
  return makeSymmetricVertical([
    { x: 0.0, y: -0.88 },
    { x: 0.16, y: -0.68 },
    { x: 0.46, y: -0.64 },
    { x: 0.36, y: -0.44 },
    { x: 0.74, y: -0.24 },
    { x: 0.82, y: 0.10 },
    { x: 0.64, y: 0.42 },
    { x: 0.34, y: 0.56 },
    { x: 0.42, y: 0.78 },
    { x: 0.14, y: 0.68 },
    { x: 0.0, y: 0.86 },
  ]);
}

function makeDiamondCutout(cx: number, cy: number, rx: number, ry: number): Vec2[] {
  return [
    { x: cx, y: cy - ry },
    { x: cx + rx, y: cy },
    { x: cx, y: cy + ry },
    { x: cx - rx, y: cy },
  ];
}

export const LEVELS: LevelConfig[] = [
  // Level 1: Axis Placement — 1 Vertical Line of Symmetry
  {
    id: 1,
    mode: 'axis',
    name: 'Lantern Crest',
    subtitle: 'Drag the gold mirror axis to find 1 vertical line of symmetry.',
    fuseSeconds: 60,
    polygon: makeLanternCrest(),
    cutouts: [
      makeDiamondCutout(0, -0.18, 0.16, 0.22),
      makeDiamondCutout(-0.42, 0.04, 0.11, 0.14),
      makeDiamondCutout(0.42, 0.04, 0.11, 0.14),
    ],
    validAngles: [90],
    startAngle: 25,
    paperColor: '#F7EFE2',
    accentColor: '#D9381E',
  },

  // Level 2: Grid Painting — Vertical Mirror (6x6)
  {
    id: 2,
    mode: 'grid',
    name: 'Crimson Blossom',
    subtitle: 'Paint the right half so it mirrors the left lotus pattern.',
    fuseSeconds: 65,
    gridSize: 6,
    mirrorType: 'vertical',
    targetGrid: [
      [0, 0, 1, 1, 0, 0],
      [0, 1, 1, 1, 1, 0],
      [1, 1, 0, 0, 1, 1],
      [1, 0, 1, 1, 0, 1],
      [0, 1, 1, 1, 1, 0],
      [0, 0, 1, 1, 0, 0],
    ],
    initialErrors: [[2, 3], [5, 5]],
  },

  // Level 3: Axis Placement — 1 Diagonal Line of Symmetry (45°)
  {
    id: 3,
    mode: 'axis',
    name: 'Festival Kite',
    subtitle: 'Rotate the mirror axis to find 1 diagonal line of symmetry.',
    fuseSeconds: 60,
    polygon: makeDiagonalKite(),
    cutouts: [
      makeDiamondCutout(-0.22, -0.22, 0.14, 0.14),
      makeDiamondCutout(0.24, 0.24, 0.12, 0.12),
    ],
    validAngles: [45],
    startAngle: 120,
    paperColor: '#F7EFE2',
    accentColor: '#D9381E',
  },

  // Level 4: Grid Painting — Horizontal Mirror (6x6)
  {
    id: 4,
    mode: 'grid',
    name: 'Bridge Reflection',
    subtitle: 'Reflect the arched lantern bridge across the horizontal water line.',
    fuseSeconds: 65,
    gridSize: 6,
    mirrorType: 'horizontal',
    targetGrid: [
      [0, 1, 1, 1, 1, 0],
      [1, 1, 0, 0, 1, 1],
      [1, 0, 1, 1, 0, 1],
      [1, 0, 1, 1, 0, 1],
      [1, 1, 0, 0, 1, 1],
      [0, 1, 1, 1, 1, 0],
    ],
    initialErrors: [[4, 2], [5, 0]],
  },

  // Level 5: Axis Placement — 2 Lines of Symmetry (0° & 90°)
  {
    id: 5,
    mode: 'axis',
    name: 'Twin-Crest Plaque',
    subtitle: 'Find both lines of symmetry (horizontal and vertical).',
    fuseSeconds: 70,
    polygon: makeDualSymmetricPlaque(),
    cutouts: [
      makeDiamondCutout(0, 0, 0.22, 0.15),
      makeDiamondCutout(-0.54, 0, 0.12, 0.10),
      makeDiamondCutout(0.54, 0, 0.12, 0.10),
    ],
    validAngles: [0, 90],
    startAngle: 45,
    paperColor: '#F7EFE2',
    accentColor: '#D9381E',
  },

  // Level 6: Grid Painting — Diagonal Mirror (6x6, \)
  {
    id: 6,
    mode: 'grid',
    name: 'Diagonal Fan',
    subtitle: 'Paint the lower-left triangle to mirror across the diagonal fold.',
    fuseSeconds: 75,
    gridSize: 6,
    mirrorType: 'diag_main',
    targetGrid: [
      [1, 1, 1, 0, 0, 0],
      [1, 1, 0, 1, 0, 0],
      [1, 0, 1, 1, 1, 0],
      [0, 1, 1, 1, 0, 1],
      [0, 0, 1, 0, 1, 1],
      [0, 0, 0, 1, 1, 1],
    ],
    initialErrors: [[4, 0], [5, 2]],
  },

  // Level 7: Axis Placement — 4 Lines of Symmetry (0°, 45°, 90°, 135°)
  {
    id: 7,
    mode: 'axis',
    name: 'Star Medallion',
    subtitle: 'Discover all 4 lines of symmetry on this imperial festival star.',
    fuseSeconds: 80,
    polygon: makeStarPolygon(8, 0.88, 0.76, 0.44),
    cutouts: [
      makeStarPolygon(4, 0.24, 0.24, 0.14),
    ],
    validAngles: [0, 45, 90, 135],
    startAngle: 20,
    paperColor: '#F7EFE2',
    accentColor: '#D9381E',
  },

  // Level 8: Grid Painting — Dual 4-Way Kaleidoscope (8x8)
  {
    id: 8,
    mode: 'grid',
    name: 'Grand Kaleidoscope',
    subtitle: 'Complete the 4-way mirror medallion across both axes!',
    fuseSeconds: 95,
    gridSize: 8,
    mirrorType: 'both',
    targetGrid: [
      [0, 0, 1, 1, 1, 1, 0, 0],
      [0, 1, 0, 1, 1, 0, 1, 0],
      [1, 0, 1, 0, 0, 1, 0, 1],
      [1, 1, 0, 1, 1, 0, 1, 1],
      [1, 1, 0, 1, 1, 0, 1, 1],
      [1, 0, 1, 0, 0, 1, 0, 1],
      [0, 1, 0, 1, 1, 0, 1, 0],
      [0, 0, 1, 1, 1, 1, 0, 0],
    ],
    initialErrors: [[0, 7], [5, 3], [7, 1]],
  },
];
