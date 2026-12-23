import type { CourtyardLevel } from './types';

export const COURTYARD_LEVELS: readonly CourtyardLevel[] = [
  {
    id: 1,
    name: 'Sunlit Terrace',
    subtitle: 'Rectangular Arrays',
    parSeconds: 45,
    mapX: 0.19,
    mapY: 0.27,
    externalFountain: true,
    grid: [
      '......',
      '......',
      '......',
      '......',
    ],
    packets: [
      { id: 'p1', seeds: 12, flower: 0, hint: '3 × 4' },
      { id: 'p2', seeds: 12, flower: 1, hint: '3 × 4' },
    ],
    tip: 'Drag a rectangle of rows × columns to match the seed packet!',
  },
  {
    id: 2,
    name: 'The Narrow Walk',
    subtitle: 'Flip 90° to Fit',
    parSeconds: 55,
    mapX: 0.48,
    mapY: 0.25,
    grid: [
      '..H....',
      '..H....',
      '..H....',
      '..H....',
      '..F....',
    ],
    packets: [
      { id: 'p1', seeds: 10, flower: 2, hint: '5 × 2' },
      { id: 'p2', seeds: 12, flower: 4, hint: '3 × 4' },
      { id: 'p3', seeds: 8, flower: 5, hint: '2 × 4' },
    ],
    tip: 'Narrow hedge alley! Press R or Space to rotate 2 × 5 into 5 × 2.',
  },
  {
    id: 3,
    name: 'Twin Pillars',
    subtitle: '3 × 6 = 6 × 3',
    parSeconds: 65,
    mapX: 0.35,
    mapY: 0.56,
    grid: [
      '.........',
      '.........',
      '.........',
      'PFP......',
      'PUP......',
      'PUP......',
    ],
    packets: [
      { id: 'p1', seeds: 18, flower: 0, hint: '3 × 6' },
      { id: 'p2', seeds: 18, flower: 3, hint: '6 × 3' },
      { id: 'p3', seeds: 9, flower: 1, hint: '3 × 3' },
    ],
    tip: 'Both 3 × 6 and 6 × 3 hold 18 seeds! Rotate to fit the right wing.',
  },
  {
    id: 4,
    name: 'Boxwood Maze',
    subtitle: '2 × 6 & 6 × 2',
    parSeconds: 75,
    mapX: 0.16,
    mapY: 0.74,
    grid: [
      '.....H..',
      '.....H..',
      '.....H..',
      'HHFHHH..',
      '........',
      '........',
    ],
    packets: [
      { id: 'p1', seeds: 15, flower: 2, hint: '3 × 5' },
      { id: 'p2', seeds: 12, flower: 4 },
      { id: 'p3', seeds: 12, flower: 1 },
    ],
    tip: 'Notice how 2 × 6 and 6 × 2 tile the bottom and right corridors!',
  },
  {
    id: 5,
    name: 'Rosewood Cloister',
    subtitle: 'Four-Bed Courtyard',
    parSeconds: 85,
    mapX: 0.49,
    mapY: 0.79,
    grid: [
      '....H....',
      '....H....',
      '....H....',
      '....F....',
      'HHHHP....',
      '.........',
      '.........',
    ],
    packets: [
      { id: 'p1', seeds: 16, flower: 0 },
      { id: 'p2', seeds: 20, flower: 3 },
      { id: 'p3', seeds: 12, flower: 5 },
      { id: 'p4', seeds: 6, flower: 1 },
    ],
    tip: 'Fill every corner with zero unplanted gaps to wake the fountain.',
  },
  {
    id: 6,
    name: 'Sundial Court',
    subtitle: 'Commutative Wings',
    parSeconds: 95,
    mapX: 0.84,
    mapY: 0.76,
    grid: [
      '.....P...',
      '.....P...',
      '.....P...',
      'HHFHHP...',
      '.....P...',
      '.....U...',
      '.....U...',
    ],
    packets: [
      { id: 'p1', seeds: 15, flower: 4 },
      { id: 'p2', seeds: 21, flower: 2 },
      { id: 'p3', seeds: 9, flower: 1 },
      { id: 'p4', seeds: 6, flower: 3 },
    ],
    tip: 'Count the tall right garden (7 × 3 = 21) and split the lower plot!',
  },
  {
    id: 7,
    name: 'Grand Conservatory',
    subtitle: 'Master Architect',
    parSeconds: 115,
    mapX: 0.80,
    mapY: 0.29,
    grid: [
      '......H...',
      '......H...',
      '......H...',
      '......H...',
      'PPFPPPH...',
      '......H...',
      '..........',
      '..........',
    ],
    packets: [
      { id: 'p1', seeds: 24, flower: 0 },
      { id: 'p2', seeds: 18, flower: 3 },
      { id: 'p3', seeds: 12, flower: 1 },
      { id: 'p4', seeds: 8, flower: 2 },
      { id: 'p5', seeds: 6, flower: 5 },
    ],
    tip: 'Five royal seed packets! Use 4×6, 6×3, 2×6, 2×4, and 1×6.',
  },
];

export function countSoilTiles(level: CourtyardLevel): number {
  let count = 0;
  for (const row of level.grid) {
    for (const ch of row) {
      if (ch === '.') count++;
    }
  }
  return count;
}

export function getLevelById(id: number): CourtyardLevel {
  return COURTYARD_LEVELS.find((l) => l.id === id) ?? COURTYARD_LEVELS[0];
}

export function getFactorPairs(product: number): Array<[number, number]> {
  const pairs: Array<[number, number]> = [];
  for (let r = 1; r <= product; r++) {
    if (product % r === 0) {
      pairs.push([r, product / r]);
    }
  }
  return pairs;
}
