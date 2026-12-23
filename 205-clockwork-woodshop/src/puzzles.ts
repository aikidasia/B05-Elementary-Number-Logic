import type {
  MosaicPuzzleDef,
  PuzzleDef,
  Shape2DType,
  Solid3DType,
  ToolDef,
  TowerPuzzleDef,
} from './types';

export const UNIT_S = 1.0;
export const TRI_H = Math.sqrt(3) / 2; // ~0.8660254

export const COLORS = {
  crimson: 0xf24648,
  cobalt: 0x3b8eea,
  sunshine: 0xffcc22,
  forest: 0x34b864,
  tangerine: 0xff8433,
  plum: 0xa652a8,
  beech: 0xebd0a7,
};

export interface Shape2DSpec {
  type: Shape2DType;
  label: string;
  attributes: string;
  /** 2D polygon vertices in local XZ coordinates (counter-clockwise or clockwise) */
  vertices: Array<[number, number]>;
  /** Rotational symmetry period in degrees (e.g. 60 for hexagon, 120 for eq_triangle) */
  symmetryDeg: number;
  /** True if horizontal flip is identical to some rotation */
  flipInvariant: boolean;
  defaultColor: number;
}

export const SHAPE_2D_SPECS: Record<Shape2DType, Shape2DSpec> = {
  eq_triangle: {
    type: 'eq_triangle',
    label: 'Triangle',
    attributes: '3 equal sides • 3 corners',
    vertices: [
      [0, (-2 * TRI_H) / 3],
      [0.5, TRI_H / 3],
      [-0.5, TRI_H / 3],
    ],
    symmetryDeg: 120,
    flipInvariant: true,
    defaultColor: COLORS.forest,
  },
  rhombus: {
    type: 'rhombus',
    label: 'Rhombus',
    attributes: '4 equal sides • 2 sharp & 2 wide corners',
    vertices: [
      [-TRI_H, 0],
      [0, -0.5],
      [TRI_H, 0],
      [0, 0.5],
    ],
    symmetryDeg: 180,
    flipInvariant: true,
    defaultColor: COLORS.cobalt,
  },
  trapezoid: {
    type: 'trapezoid',
    label: 'Trapezoid',
    attributes: '4 sides • 1 long base & 1 short top',
    vertices: [
      [-1.0, TRI_H / 2],
      [1.0, TRI_H / 2],
      [0.5, -TRI_H / 2],
      [-0.5, -TRI_H / 2],
    ],
    symmetryDeg: 360,
    flipInvariant: true,
    defaultColor: COLORS.crimson,
  },
  hexagon: {
    type: 'hexagon',
    label: 'Hexagon',
    attributes: '6 equal sides • 6 corners',
    vertices: [
      [1.0, 0],
      [0.5, TRI_H],
      [-0.5, TRI_H],
      [-1.0, 0],
      [-0.5, -TRI_H],
      [0.5, -TRI_H],
    ],
    symmetryDeg: 60,
    flipInvariant: true,
    defaultColor: COLORS.sunshine,
  },
  square: {
    type: 'square',
    label: 'Square',
    attributes: '4 equal sides • 4 square corners',
    vertices: [
      [-0.5, -0.5],
      [0.5, -0.5],
      [0.5, 0.5],
      [-0.5, 0.5],
    ],
    symmetryDeg: 90,
    flipInvariant: true,
    defaultColor: COLORS.tangerine,
  },
  right_triangle: {
    type: 'right_triangle',
    label: 'Right Triangle',
    attributes: '3 sides • 1 square L-corner',
    vertices: [
      [-0.5, 0.5],
      [0.5, 0.5],
      [-0.5, -0.5],
    ],
    symmetryDeg: 360,
    flipInvariant: false,
    defaultColor: COLORS.crimson,
  },
};

export interface Solid3DSpec {
  type: Solid3DType;
  label: string;
  flatAttributes: string;
  curvedWarning: string;
  width: number;
  height: number;
  depth: number;
  /** Whether flat upright orientation can support another block on top */
  canSupportOnTop: boolean;
  /** Whether tipping/turning exposes a curved or pointy surface that rolls/falls */
  hasCurvedOrPointyMode: boolean;
  uprightLabel: string;
  tippedLabel: string;
  defaultColor: number;
}

export const SOLID_3D_SPECS: Record<Solid3DType, Solid3DSpec> = {
  cube: {
    type: 'cube',
    label: 'Cube',
    flatAttributes: '6 flat square faces — stacks great!',
    curvedWarning: 'Balanced on a corner! Set flat face down.',
    width: 1.0,
    height: 1.0,
    depth: 1.0,
    canSupportOnTop: true,
    hasCurvedOrPointyMode: true,
    uprightLabel: 'Flat Face Down',
    tippedLabel: 'Tipped on Corner',
    defaultColor: COLORS.crimson,
  },
  rect_prism: {
    type: 'rect_prism',
    label: 'Prism Beam',
    flatAttributes: '6 flat rectangular faces — sturdy bridge!',
    curvedWarning: 'Tipped on edge! Lay flat face down.',
    width: 2.2,
    height: 0.72,
    depth: 1.0,
    canSupportOnTop: true,
    hasCurvedOrPointyMode: true,
    uprightLabel: 'Flat Base Down',
    tippedLabel: 'Tipped on Edge',
    defaultColor: COLORS.cobalt,
  },
  cylinder: {
    type: 'cylinder',
    label: 'Cylinder',
    flatAttributes: '2 flat circular bases — stands & stacks!',
    curvedWarning: 'Curved side rolls! Turn flat circle base down.',
    width: 0.96,
    height: 1.05,
    depth: 0.96,
    canSupportOnTop: true,
    hasCurvedOrPointyMode: true,
    uprightLabel: 'Flat Circle Down',
    tippedLabel: 'Curved Side (Rolls!)',
    defaultColor: COLORS.sunshine,
  },
  cone: {
    type: 'cone',
    label: 'Cone',
    flatAttributes: '1 flat circle base & 1 pointy tip — top roof!',
    curvedWarning: 'Curved cone side rolls! Turn flat circle base down.',
    width: 1.04,
    height: 1.15,
    depth: 1.04,
    canSupportOnTop: false,
    hasCurvedOrPointyMode: true,
    uprightLabel: 'Flat Base Down',
    tippedLabel: 'Curved Side (Rolls!)',
    defaultColor: COLORS.forest,
  },
  tri_prism: {
    type: 'tri_prism',
    label: 'Roof Prism',
    flatAttributes: 'Flat bottom base & sloped roof — top piece!',
    curvedWarning: 'Roof ridge wobbles! Turn flat bottom down.',
    width: 2.2,
    height: 0.95,
    depth: 1.0,
    canSupportOnTop: false,
    hasCurvedOrPointyMode: true,
    uprightLabel: 'Flat Base Down',
    tippedLabel: 'Upside-Down Ridge',
    defaultColor: COLORS.tangerine,
  },
};

export const MOSAIC_PUZZLES: MosaicPuzzleDef[] = [
  {
    id: 'mosaic_star',
    mode: 'mosaic',
    name: 'Brass Star',
    subtitle: '2 Trapezoids make a Hexagon! Add 3 Triangles for star points.',
    mathTip: '2 Trapezoids = 1 Hexagon!',
    rotStepDeg: 60,
    rewardGears: 3,
    slots: [
      { id: 's0', shape: 'trapezoid', x: 0, z: -TRI_H / 2, rotDeg: 0, color: COLORS.crimson },
      { id: 's1', shape: 'trapezoid', x: 0, z: TRI_H / 2, rotDeg: 180, color: COLORS.crimson },
      { id: 's2', shape: 'eq_triangle', x: 0, z: -TRI_H - TRI_H / 3, rotDeg: 0, color: COLORS.sunshine },
      { id: 's3', shape: 'eq_triangle', x: 1.0, z: (2 * TRI_H) / 3, rotDeg: 240, color: COLORS.forest },
      { id: 's4', shape: 'eq_triangle', x: -1.0, z: (2 * TRI_H) / 3, rotDeg: 120, color: COLORS.cobalt },
    ],
  },
  {
    id: 'mosaic_bird',
    mode: 'mosaic',
    name: 'Clockwork Bird',
    subtitle: 'Compose a Hexagon body, Trapezoid tail, Rhombus wings & Triangle head!',
    mathTip: 'Match 60° & 120° corners to fit!',
    rotStepDeg: 60,
    rewardGears: 3,
    slots: [
      { id: 'b0', shape: 'hexagon', x: 0, z: 0, rotDeg: 0, color: COLORS.sunshine },
      { id: 'b1', shape: 'eq_triangle', x: 1.0, z: (-2 * TRI_H) / 3, rotDeg: 300, color: COLORS.forest },
      { id: 'b2', shape: 'eq_triangle', x: 1.5, z: -TRI_H / 3, rotDeg: 240, color: COLORS.tangerine },
      { id: 'b3', shape: 'trapezoid', x: -1.25, z: TRI_H / 2, rotDeg: 120, color: COLORS.crimson },
      { id: 'b4', shape: 'rhombus', x: 0, z: -TRI_H - 0.5, rotDeg: 90, color: COLORS.cobalt },
      { id: 'b5', shape: 'eq_triangle', x: 0, z: TRI_H + TRI_H / 3, rotDeg: 180, color: COLORS.forest },
    ],
  },
  {
    id: 'mosaic_train',
    mode: 'mosaic',
    name: 'Toy Train',
    subtitle: 'Snap Squares, Right Triangles & a Hexagon wheel! Try Flip (F) too.',
    mathTip: 'Squares have 4 right corners!',
    rotStepDeg: 45,
    rewardGears: 4,
    slots: [
      { id: 't0', shape: 'square', x: -0.5, z: 0, rotDeg: 0, color: COLORS.cobalt },
      { id: 't1', shape: 'square', x: 0.5, z: 0, rotDeg: 0, color: COLORS.crimson },
      { id: 't2', shape: 'right_triangle', x: 1.5, z: 0, rotDeg: 0, flipped: false, color: COLORS.sunshine },
      { id: 't3', shape: 'right_triangle', x: -0.5, z: -1.0, rotDeg: 0, flipped: true, color: COLORS.forest },
      { id: 't4', shape: 'square', x: 0.5, z: -1.0, rotDeg: 0, color: COLORS.tangerine },
    ],
  },
  {
    id: 'mosaic_owl',
    mode: 'mosaic',
    name: 'Wooden Owl',
    subtitle: 'Build a wise owl using 2 Trapezoids, 2 Rhombuses, a Hexagon & Triangles!',
    mathTip: 'Combine shapes to make bigger shapes!',
    rotStepDeg: 60,
    rewardGears: 4,
    slots: [
      { id: 'o0', shape: 'hexagon', x: 0, z: -TRI_H, rotDeg: 0, color: COLORS.sunshine },
      { id: 'o1', shape: 'trapezoid', x: 0, z: TRI_H / 2, rotDeg: 0, color: COLORS.crimson },
      { id: 'o2', shape: 'trapezoid', x: 0, z: (3 * TRI_H) / 2, rotDeg: 180, color: COLORS.tangerine },
      { id: 'o3', shape: 'eq_triangle', x: -1.0, z: -TRI_H - (2 * TRI_H) / 3, rotDeg: 60, color: COLORS.forest },
      { id: 'o4', shape: 'eq_triangle', x: 1.0, z: -TRI_H - (2 * TRI_H) / 3, rotDeg: 300, color: COLORS.forest },
      { id: 'o5', shape: 'rhombus', x: -1.5, z: TRI_H, rotDeg: 90, color: COLORS.cobalt },
      { id: 'o6', shape: 'rhombus', x: 1.5, z: TRI_H, rotDeg: 90, color: COLORS.cobalt },
    ],
  },
];

export const TOWER_PUZZLES: TowerPuzzleDef[] = [
  {
    id: 'tower_lighthouse',
    mode: 'tower',
    name: 'Toy Lighthouse',
    subtitle: 'Stack Cylinders on flat circular bases, then cap with a Cone!',
    mathTip: 'Flat bases stack — curved sides roll!',
    rewardGears: 3,
    slots: [
      { id: 'l0', solid: 'cylinder', x: 0, baseY: 0, z: 0, layer: 0, color: COLORS.crimson },
      { id: 'l1', solid: 'cylinder', x: 0, baseY: 1.05, z: 0, layer: 1, color: COLORS.sunshine },
      { id: 'l2', solid: 'cone', x: 0, baseY: 2.10, z: 0, layer: 2, color: COLORS.cobalt },
    ],
  },
  {
    id: 'tower_castle',
    mode: 'tower',
    name: 'Castle Gate',
    subtitle: 'Set 2 Cubes as pillars, lay a flat Prism Beam, then add the Roof!',
    mathTip: 'Flat faces hold heavy bridges steady!',
    rewardGears: 3,
    slots: [
      { id: 'c0', solid: 'cube', x: -0.62, baseY: 0, z: 0, layer: 0, color: COLORS.crimson },
      { id: 'c1', solid: 'cube', x: 0.62, baseY: 0, z: 0, layer: 0, color: COLORS.crimson },
      { id: 'c2', solid: 'rect_prism', x: 0, baseY: 1.0, z: 0, layer: 1, color: COLORS.cobalt },
      { id: 'c3', solid: 'tri_prism', x: 0, baseY: 1.72, z: 0, layer: 2, color: COLORS.tangerine },
    ],
  },
  {
    id: 'tower_rocket',
    mode: 'tower',
    name: 'Clockwork Rocket',
    subtitle: 'Start with a wide Prism base, stack Cube & Cylinder, top with a Cone!',
    mathTip: 'Cones have a pointy tip — always place on top!',
    rewardGears: 4,
    slots: [
      { id: 'r0', solid: 'rect_prism', x: 0, baseY: 0, z: 0, layer: 0, color: COLORS.cobalt },
      { id: 'r1', solid: 'cube', x: 0, baseY: 0.72, z: 0, layer: 1, color: COLORS.crimson },
      { id: 'r2', solid: 'cylinder', x: 0, baseY: 1.72, z: 0, layer: 2, color: COLORS.sunshine },
      { id: 'r3', solid: 'cone', x: 0, baseY: 2.77, z: 0, layer: 3, color: COLORS.forest },
    ],
  },
  {
    id: 'tower_bell',
    mode: 'tower',
    name: 'Grand Bell Tower',
    subtitle: 'Build a tall clockwork tower with Cubes, a Beam, a Cylinder & Cone!',
    mathTip: 'Check every flat face before dropping!',
    rewardGears: 5,
    slots: [
      { id: 'g0', solid: 'cube', x: -0.62, baseY: 0, z: 0, layer: 0, color: COLORS.cobalt },
      { id: 'g1', solid: 'cube', x: 0.62, baseY: 0, z: 0, layer: 0, color: COLORS.cobalt },
      { id: 'g2', solid: 'rect_prism', x: 0, baseY: 1.0, z: 0, layer: 1, color: COLORS.crimson },
      { id: 'g3', solid: 'cylinder', x: 0, baseY: 1.72, z: 0, layer: 2, color: COLORS.sunshine },
      { id: 'g4', solid: 'cone', x: 0, baseY: 2.77, z: 0, layer: 3, color: COLORS.forest },
    ],
  },
];

export const ALL_PUZZLES: PuzzleDef[] = [...MOSAIC_PUZZLES, ...TOWER_PUZZLES];

export const WORKBENCH_TOOLS: ToolDef[] = [
  {
    id: 'caliper_guide',
    name: 'Caliper Snap Guide',
    description: 'Shows brass slot outlines and adds gentle magnetic snapping.',
    cost: 3,
  },
  {
    id: 'auto_align',
    name: 'Auto-Align Ratchet',
    description: 'Automatically turns dragged pieces to match nearby slots!',
    cost: 5,
  },
  {
    id: 'golden_finish',
    name: 'Golden Wood Finish',
    description: 'Upgrades your wooden shapes with gilded brass shimmer.',
    cost: 6,
  },
];

export function getPuzzleById(id: string): PuzzleDef {
  return ALL_PUZZLES.find((p) => p.id === id) ?? ALL_PUZZLES[0];
}
