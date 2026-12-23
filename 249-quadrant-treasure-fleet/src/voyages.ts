import type { GridPoint, VoyageDef } from './types';

export const GRID_MAX = 10;

export const HANDCRAFTED_VOYAGES: VoyageDef[] = [
  {
    id: 1,
    name: 'Coral Triangle',
    islandName: 'Coral Triangle Reef',
    shapeLabel: 'Triangle',
    kind: 'ordered-pairs',
    points: [
      { x: 2, y: 3 },
      { x: 7, y: 3 },
      { x: 5, y: 8 },
    ],
    closePolygon: true,
    squallCount: 0,
    islandColor: 0x3fa37c,
    bonusSalvage: 60,
  },
  {
    id: 2,
    name: 'Sunken Bastion',
    islandName: 'Sunken Bastion Shoal',
    shapeLabel: 'Rectangle',
    kind: 'ordered-pairs',
    points: [
      { x: 2, y: 2 },
      { x: 8, y: 2 },
      { x: 8, y: 6 },
      { x: 2, y: 6 },
    ],
    closePolygon: true,
    squallCount: 0,
    islandColor: 0x4b9374,
    bonusSalvage: 75,
  },
  {
    id: 3,
    name: 'Tradewind Passage',
    islandName: 'Tradewind Atoll Chain',
    shapeLabel: 'Coordinate Sequence',
    kind: 'two-rule-sequence',
    sequenceRule: {
      start: { x: 1, y: 2 },
      dx: 2,
      dy: 2,
      stepsToPlot: 4,
    },
    points: [
      { x: 1, y: 2 },
      { x: 3, y: 4 },
      { x: 5, y: 6 },
      { x: 7, y: 8 },
    ],
    closePolygon: false,
    squallCount: 0,
    islandColor: 0x3b8f8c,
    bonusSalvage: 90,
  },
  {
    id: 4,
    name: 'Emerald Trapezoid',
    islandName: 'Emerald Trapezoid Cay',
    shapeLabel: 'Trapezoid',
    kind: 'ordered-pairs',
    points: [
      { x: 2, y: 2 },
      { x: 9, y: 2 },
      { x: 7, y: 7 },
      { x: 4, y: 7 },
    ],
    closePolygon: true,
    squallCount: 2,
    islandColor: 0x379968,
    bonusSalvage: 100,
  },
  {
    id: 5,
    name: 'Gale Reef Route',
    islandName: 'Gale Reef Relic Chain',
    shapeLabel: 'Two-Rule Sequence',
    kind: 'two-rule-sequence',
    sequenceRule: {
      start: { x: 1, y: 1 },
      dx: 3,
      dy: 2,
      stepsToPlot: 4,
    },
    points: [
      { x: 1, y: 1 },
      { x: 4, y: 3 },
      { x: 7, y: 5 },
      { x: 10, y: 7 },
    ],
    closePolygon: false,
    squallCount: 3,
    islandColor: 0x4c9e82,
    bonusSalvage: 115,
  },
  {
    id: 6,
    name: 'Crown Archipelago',
    islandName: 'Crown of the Quadrant',
    shapeLabel: 'Pentagon',
    kind: 'ordered-pairs',
    points: [
      { x: 2, y: 2 },
      { x: 8, y: 2 },
      { x: 9, y: 6 },
      { x: 5, y: 9 },
      { x: 1, y: 6 },
    ],
    closePolygon: true,
    squallCount: 3,
    islandColor: 0x4e9960,
    bonusSalvage: 140,
  },
];

const ENDLESS_NAMES = [
  'Sextant Lagoon',
  'Gilded Shoal',
  'Compass Key',
  'Astrolabe Reef',
  'Meridian Isle',
  'Mariner Atoll',
];

export function getVoyage(index: number): VoyageDef {
  if (index < HANDCRAFTED_VOYAGES.length) {
    return HANDCRAFTED_VOYAGES[index];
  }
  return buildEndlessVoyage(index);
}

function buildEndlessVoyage(index: number): VoyageDef {
  const seed = index + 1;
  const isSequence = seed % 2 === 1;
  const name = ENDLESS_NAMES[seed % ENDLESS_NAMES.length];

  if (isSequence) {
    const dx = 1 + (seed % 3); // 1..3
    const dy = 1 + ((seed + 1) % 3); // 1..3
    const startX = 1 + (seed % 2);
    const startY = 1 + ((seed + 1) % 2);
    const points: GridPoint[] = [];
    for (let i = 0; i < 4; i++) {
      const px = startX + dx * i;
      const py = startY + dy * i;
      if (px <= GRID_MAX && py <= GRID_MAX) {
        points.push({ x: px, y: py });
      }
    }
    return {
      id: index + 1,
      name,
      islandName: `${name} Passage`,
      shapeLabel: 'Two-Rule Sequence',
      kind: 'two-rule-sequence',
      sequenceRule: {
        start: { x: startX, y: startY },
        dx,
        dy,
        stepsToPlot: points.length,
      },
      points,
      closePolygon: false,
      squallCount: 3,
      islandColor: 0x3e9484,
      bonusSalvage: 120 + (index - HANDCRAFTED_VOYAGES.length) * 15,
    };
  }

  // Geometric polygon (diamond or parallelogram)
  const cx = 5;
  const cy = 5;
  const rx = 2 + (seed % 3);
  const ry = 2 + ((seed + 1) % 3);
  const points: GridPoint[] = [
    { x: Math.max(1, cx - rx), y: cy },
    { x: cx, y: Math.min(GRID_MAX - 1, cy + ry) },
    { x: Math.min(GRID_MAX - 1, cx + rx), y: cy },
    { x: cx, y: Math.max(1, cy - ry) },
  ];

  return {
    id: index + 1,
    name,
    islandName: `${name} Diamond`,
    shapeLabel: 'Diamond',
    kind: 'ordered-pairs',
    points,
    closePolygon: true,
    squallCount: 3,
    islandColor: 0x459c72,
    bonusSalvage: 130 + (index - HANDCRAFTED_VOYAGES.length) * 15,
  };
}

export const UPGRADE_COSTS: Record<'spyglass' | 'hull' | 'sails', [number, number]> = {
  spyglass: [50, 100],
  hull: [60, 120],
  sails: [50, 100],
};

export function getUpgradeCost(key: 'spyglass' | 'hull' | 'sails', level: number): number | null {
  const costs = UPGRADE_COSTS[key];
  if (level >= costs.length) return null;
  return costs[level];
}
