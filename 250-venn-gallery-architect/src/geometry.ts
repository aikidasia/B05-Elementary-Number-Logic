import type {
  AttributeGateStatus,
  ChamberId,
  PlacementEvaluation,
  ShapeSpec,
  Vec2,
} from './types';

export interface ChamberRule {
  id: ChamberId;
  name: string;
  shortName: string;
  ruleSummary: string;
  depth: number;
  accentColor: string;
  fillRgba: string;
  borderRgba: string;
}

export const CHAMBER_RULES: Record<ChamberId, ChamberRule> = {
  quad: {
    id: 'quad',
    name: 'Quadrilateral',
    shortName: 'Quadrilateral',
    ruleSummary: '4 straight sides',
    depth: 1,
    accentColor: '#6f7c8c',
    fillRgba: 'rgba(218, 224, 232, 0.34)',
    borderRgba: 'rgba(111, 124, 140, 0.62)',
  },
  trap: {
    id: 'trap',
    name: 'Trapezoid',
    shortName: 'Trapezoid',
    ruleSummary: 'Exactly 1 pair of parallel sides',
    depth: 2,
    accentColor: '#c47a34',
    fillRgba: 'rgba(242, 206, 158, 0.38)',
    borderRgba: 'rgba(196, 122, 52, 0.72)',
  },
  para: {
    id: 'para',
    name: 'Parallelogram',
    shortName: 'Parallelogram',
    ruleSummary: '2 pairs of parallel sides',
    depth: 2,
    accentColor: '#3a7ca5',
    fillRgba: 'rgba(174, 211, 232, 0.36)',
    borderRgba: 'rgba(58, 124, 165, 0.72)',
  },
  rect: {
    id: 'rect',
    name: 'Rectangle',
    shortName: 'Rectangle',
    ruleSummary: '2 parallel pairs + 4 right angles',
    depth: 3,
    accentColor: '#2b7a78',
    fillRgba: 'rgba(136, 209, 202, 0.42)',
    borderRgba: 'rgba(43, 122, 120, 0.78)',
  },
  rhomb: {
    id: 'rhomb',
    name: 'Rhombus',
    shortName: 'Rhombus',
    ruleSummary: '2 parallel pairs + 4 equal sides',
    depth: 3,
    accentColor: '#8d5b97',
    fillRgba: 'rgba(205, 174, 214, 0.42)',
    borderRgba: 'rgba(141, 91, 151, 0.78)',
  },
  square: {
    id: 'square',
    name: 'Square',
    shortName: 'Square',
    ruleSummary: '4 right angles AND 4 equal sides',
    depth: 4,
    accentColor: '#b88a3b',
    fillRgba: 'rgba(242, 215, 138, 0.56)',
    borderRgba: 'rgba(184, 138, 59, 0.92)',
  },
};

export function evaluatePlacement(
  spec: ShapeSpec,
  chamberId: ChamberId | null
): PlacementEvaluation {
  const a = spec.attributes;
  const gates: AttributeGateStatus[] = [
    {
      key: 'sides',
      label: 'Sides',
      valueText: `${a.sides} sides`,
      state: a.sides === 4 ? 'pass' : 'fail',
    },
    {
      key: 'parallel',
      label: 'Parallel Pairs',
      valueText: `${a.parallelPairs} ${a.parallelPairs === 1 ? 'pair' : 'pairs'}`,
      state: 'neutral',
    },
    {
      key: 'rightAngles',
      label: 'Right Angles',
      valueText: a.rightAngles ? '4 × 90°' : 'Not all 90°',
      state: 'neutral',
    },
    {
      key: 'congruent',
      label: 'Equal Sides',
      valueText: a.congruentSides ? '4 equal' : 'Unequal',
      state: 'neutral',
    },
  ];

  if (!chamberId) {
    return {
      valid: true,
      isDeepest: false,
      failingReasons: [],
      deepestHint: '',
      gates,
    };
  }

  const failingReasons: string[] = [];

  if (a.sides !== 4) {
    failingReasons.push('Needs 4 straight sides');
    gates[0].state = 'fail';
  }

  if (chamberId === 'trap') {
    if (a.parallelPairs === 1) {
      gates[1].state = 'pass';
    } else {
      gates[1].state = 'fail';
      failingReasons.push(
        a.parallelPairs === 2
          ? 'Has 2 parallel pairs (Trapezoid needs exactly 1)'
          : 'Needs 1 pair of parallel sides'
      );
    }
  } else if (
    chamberId === 'para' ||
    chamberId === 'rect' ||
    chamberId === 'rhomb' ||
    chamberId === 'square'
  ) {
    if (a.parallelPairs === 2) {
      gates[1].state = 'pass';
    } else {
      gates[1].state = 'fail';
      failingReasons.push('Needs 2 pairs of parallel sides');
    }
  }

  if (chamberId === 'rect' || chamberId === 'square') {
    if (a.rightAngles) {
      gates[2].state = 'pass';
    } else {
      gates[2].state = 'fail';
      failingReasons.push('Needs 4 right angles (90°)');
    }
  }

  if (chamberId === 'rhomb' || chamberId === 'square') {
    if (a.congruentSides) {
      gates[3].state = 'pass';
    } else {
      gates[3].state = 'fail';
      failingReasons.push('Needs 4 congruent (equal) sides');
    }
  }

  const valid = failingReasons.length === 0;
  const isDeepest = valid && chamberId === spec.deepestChamber;
  const deepestName = CHAMBER_RULES[spec.deepestChamber].name;
  const deepestHint =
    valid && !isDeepest
      ? `Valid here, but can go deeper! Try ${deepestName}.`
      : '';

  return {
    valid,
    isDeepest,
    failingReasons,
    deepestHint,
    gates,
  };
}

/** Rotate a list of vertices by degrees around (0, 0) */
export function rotateVertices(verts: Vec2[], deg: number): Vec2[] {
  if (!deg) return verts.map((v) => ({ x: v.x, y: v.y }));
  const rad = (deg * Math.PI) / 180;
  const c = Math.cos(rad);
  const s = Math.sin(rad);
  return verts.map((v) => ({
    x: v.x * c - v.y * s,
    y: v.x * s + v.y * c,
  }));
}

// ---------- Mathematically Verified Polygon Factories ----------

export function makeSquare(
  id: string,
  rotationDeg = 0,
  opts?: { delicate?: boolean; name?: string; fillColor?: string }
): ShapeSpec {
  const s = 0.72;
  return {
    id,
    name: opts?.name ?? (rotationDeg % 90 !== 0 ? 'Tilted Square' : 'Square'),
    vertices: [
      { x: -s, y: -s },
      { x: s, y: -s },
      { x: s, y: s },
      { x: -s, y: s },
    ],
    rotationDeg,
    attributes: {
      sides: 4,
      parallelPairs: 2,
      rightAngles: true,
      congruentSides: true,
    },
    deepestChamber: 'square',
    delicate: opts?.delicate,
    fillColor: opts?.fillColor ?? '#e6b85c',
    strokeColor: '#7a5817',
    rightAngleIndices: [0, 1, 2, 3],
    parallelEdgePairs: [
      [0, 2],
      [1, 3],
    ],
    congruentEdgeGroups: [[0, 1, 2, 3]],
  };
}

export function makeRectangle(
  id: string,
  rotationDeg = 0,
  opts?: { delicate?: boolean; name?: string; fillColor?: string }
): ShapeSpec {
  const w = 0.96;
  const h = 0.54;
  return {
    id,
    name: opts?.name ?? 'Rectangle',
    vertices: [
      { x: -w, y: -h },
      { x: w, y: -h },
      { x: w, y: h },
      { x: -w, y: h },
    ],
    rotationDeg,
    attributes: {
      sides: 4,
      parallelPairs: 2,
      rightAngles: true,
      congruentSides: false,
    },
    deepestChamber: 'rect',
    delicate: opts?.delicate,
    fillColor: opts?.fillColor ?? '#55aba5',
    strokeColor: '#1d5451',
    rightAngleIndices: [0, 1, 2, 3],
    parallelEdgePairs: [
      [0, 2],
      [1, 3],
    ],
    congruentEdgeGroups: [
      [0, 2],
      [1, 3],
    ],
  };
}

export function makeRhombus(
  id: string,
  rotationDeg = 0,
  opts?: { delicate?: boolean; name?: string; fillColor?: string }
): ShapeSpec {
  // True rhombus: diagonals perpendicular and unequal -> all 4 sides exactly equal, no 90° angles
  const rx = 0.98;
  const ry = 0.56;
  return {
    id,
    name: opts?.name ?? 'Rhombus',
    vertices: [
      { x: 0, y: -ry },
      { x: rx, y: 0 },
      { x: 0, y: ry },
      { x: -rx, y: 0 },
    ],
    rotationDeg,
    attributes: {
      sides: 4,
      parallelPairs: 2,
      rightAngles: false,
      congruentSides: true,
    },
    deepestChamber: 'rhomb',
    delicate: opts?.delicate,
    fillColor: opts?.fillColor ?? '#a676b2',
    strokeColor: '#54335c',
    rightAngleIndices: [],
    parallelEdgePairs: [
      [0, 2],
      [1, 3],
    ],
    congruentEdgeGroups: [[0, 1, 2, 3]],
  };
}

export function makeParallelogram(
  id: string,
  rotationDeg = 0,
  opts?: { delicate?: boolean; name?: string; fillColor?: string }
): ShapeSpec {
  // Base width 1.56, slant offset 0.34, height 0.96 -> side lengths 1.56 and ~1.02 (unequal, no 90° angles)
  return {
    id,
    name: opts?.name ?? 'Parallelogram',
    vertices: [
      { x: -0.62, y: -0.48 },
      { x: 0.94, y: -0.48 },
      { x: 0.62, y: 0.48 },
      { x: -0.94, y: 0.48 },
    ],
    rotationDeg,
    attributes: {
      sides: 4,
      parallelPairs: 2,
      rightAngles: false,
      congruentSides: false,
    },
    deepestChamber: 'para',
    delicate: opts?.delicate,
    fillColor: opts?.fillColor ?? '#629ec4',
    strokeColor: '#254e6b',
    rightAngleIndices: [],
    parallelEdgePairs: [
      [0, 2],
      [1, 3],
    ],
    congruentEdgeGroups: [
      [0, 2],
      [1, 3],
    ],
  };
}

export function makeIsoscelesTrapezoid(
  id: string,
  rotationDeg = 0,
  opts?: { delicate?: boolean; name?: string; fillColor?: string }
): ShapeSpec {
  return {
    id,
    name: opts?.name ?? 'Isosceles Trapezoid',
    vertices: [
      { x: -0.52, y: -0.52 },
      { x: 0.52, y: -0.52 },
      { x: 0.94, y: 0.52 },
      { x: -0.94, y: 0.52 },
    ],
    rotationDeg,
    attributes: {
      sides: 4,
      parallelPairs: 1,
      rightAngles: false,
      congruentSides: false,
    },
    deepestChamber: 'trap',
    delicate: opts?.delicate,
    fillColor: opts?.fillColor ?? '#df9a57',
    strokeColor: '#7a4919',
    rightAngleIndices: [],
    parallelEdgePairs: [[0, 2]],
    congruentEdgeGroups: [[1, 3]],
  };
}

export function makeRightTrapezoid(
  id: string,
  rotationDeg = 0,
  opts?: { delicate?: boolean; name?: string; fillColor?: string }
): ShapeSpec {
  return {
    id,
    name: opts?.name ?? 'Right Trapezoid',
    vertices: [
      { x: -0.82, y: -0.52 },
      { x: 0.34, y: -0.52 },
      { x: 0.88, y: 0.52 },
      { x: -0.82, y: 0.52 },
    ],
    rotationDeg,
    attributes: {
      sides: 4,
      parallelPairs: 1,
      rightAngles: false,
      congruentSides: false,
    },
    deepestChamber: 'trap',
    delicate: opts?.delicate,
    fillColor: opts?.fillColor ?? '#d98850',
    strokeColor: '#733e1b',
    rightAngleIndices: [0, 3],
    parallelEdgePairs: [[0, 2]],
    congruentEdgeGroups: [],
  };
}

export function makeKite(
  id: string,
  rotationDeg = 0,
  opts?: { delicate?: boolean; name?: string; fillColor?: string }
): ShapeSpec {
  // Symmetric kite: 0 parallel pairs, 2 pairs of adjacent congruent sides
  return {
    id,
    name: opts?.name ?? 'Kite',
    vertices: [
      { x: 0, y: -0.88 },
      { x: 0.62, y: -0.22 },
      { x: 0, y: 0.94 },
      { x: -0.62, y: -0.22 },
    ],
    rotationDeg,
    attributes: {
      sides: 4,
      parallelPairs: 0,
      rightAngles: false,
      congruentSides: false,
    },
    deepestChamber: 'quad',
    delicate: opts?.delicate,
    fillColor: opts?.fillColor ?? '#8e9bab',
    strokeColor: '#3f4954',
    rightAngleIndices: [],
    parallelEdgePairs: [],
    congruentEdgeGroups: [
      [0, 3],
      [1, 2],
    ],
  };
}

export function makeGeneralQuad(
  id: string,
  rotationDeg = 0,
  opts?: { delicate?: boolean; name?: string; fillColor?: string }
): ShapeSpec {
  // Irregular convex quadrilateral: 0 parallel pairs, no right angles, unequal sides
  return {
    id,
    name: opts?.name ?? 'Irregular Quad',
    vertices: [
      { x: -0.78, y: -0.54 },
      { x: 0.42, y: -0.72 },
      { x: 0.92, y: 0.36 },
      { x: -0.48, y: 0.72 },
    ],
    rotationDeg,
    attributes: {
      sides: 4,
      parallelPairs: 0,
      rightAngles: false,
      congruentSides: false,
    },
    deepestChamber: 'quad',
    delicate: opts?.delicate,
    fillColor: opts?.fillColor ?? '#9ca6b0',
    strokeColor: '#454f59',
    rightAngleIndices: [],
    parallelEdgePairs: [],
    congruentEdgeGroups: [],
  };
}
