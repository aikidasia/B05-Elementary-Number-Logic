import type { RoofLevel, SplitConfig, SplitOrientation } from './types';

export const ROOF_LEVELS: RoofLevel[] = [
  {
    id: 1,
    name: 'Civic Annex',
    rows: 6,
    cols: 12,
    overloadedCells: [],
    timeLimitSec: 0, // Untimed warm-up roof
  },
  {
    id: 2,
    name: 'Helios Tower',
    rows: 7,
    cols: 14,
    overloadedCells: [{ r: 3, c: 11 }],
    timeLimitSec: 65,
  },
  {
    id: 3,
    name: 'Meridian Depot',
    rows: 8,
    cols: 13,
    overloadedCells: [{ r: 2, c: 10 }, { r: 6, c: 4 }],
    timeLimitSec: 60,
  },
  {
    id: 4,
    name: 'Solstice Lab',
    rows: 6,
    cols: 15,
    overloadedCells: [{ r: 1, c: 12 }, { r: 4, c: 13 }],
    timeLimitSec: 58,
  },
  {
    id: 5,
    name: 'Aurora Hangar',
    rows: 9,
    cols: 12,
    overloadedCells: [{ r: 4, c: 9 }, { r: 7, c: 11 }],
    timeLimitSec: 55,
  },
  {
    id: 6,
    name: 'Zenith Array',
    rows: 7,
    cols: 16,
    overloadedCells: [{ r: 2, c: 13 }, { r: 5, c: 7 }, { r: 1, c: 14 }],
    timeLimitSec: 55,
  },
  {
    id: 7,
    name: 'Apex Foundry',
    rows: 8,
    cols: 15,
    overloadedCells: [{ r: 3, c: 12 }, { r: 6, c: 11 }, { r: 1, c: 5 }],
    timeLimitSec: 50,
  },
  {
    id: 8,
    name: 'Hyperion Core',
    rows: 9,
    cols: 14,
    overloadedCells: [{ r: 2, c: 11 }, { r: 5, c: 12 }, { r: 7, c: 4 }],
    timeLimitSec: 48,
  },
];

export function evaluateSplit(
  rows: number,
  cols: number,
  orientation: SplitOrientation,
  rawCutIndex: number
): SplitConfig {
  const maxCut = orientation === 'vertical' ? cols - 1 : rows - 1;
  const cutIndex = Math.max(1, Math.min(maxCut, Math.round(rawCutIndex)));

  const aRows = orientation === 'vertical' ? rows : cutIndex;
  const aCols = orientation === 'vertical' ? cutIndex : cols;
  const bRows = orientation === 'vertical' ? rows : rows - cutIndex;
  const bCols = orientation === 'vertical' ? cols - cutIndex : cols;

  const part1 = orientation === 'vertical' ? aCols : aRows;
  const part2 = orientation === 'vertical' ? bCols : bRows;

  let precisionMultiplier = 1.0;
  let precisionLabel = 'STANDARD SPLIT · ×1.0';
  let isFriendly = false;

  if (part1 === 10 || part2 === 10) {
    precisionMultiplier = 2.0;
    precisionLabel = 'BENCHMARK 10! · ×2.0 BONUS';
    isFriendly = true;
  } else if (part1 === 5 || part2 === 5) {
    precisionMultiplier = 1.5;
    precisionLabel = 'BENCHMARK 5! · ×1.5 BONUS';
    isFriendly = true;
  } else if (part1 === part2) {
    precisionMultiplier = 1.25;
    precisionLabel = 'SYMMETRY SPLIT · ×1.25';
    isFriendly = true;
  }

  const aProduct = aRows * aCols;
  const bProduct = bRows * bCols;

  return {
    orientation,
    cutIndex,
    aRows,
    aCols,
    bRows,
    bCols,
    aProduct,
    bProduct,
    totalProduct: aProduct + bProduct,
    precisionMultiplier,
    precisionLabel,
    isFriendly,
  };
}

export function getDefaultCutIndex(rows: number, cols: number, orientation: SplitOrientation): number {
  const span = orientation === 'vertical' ? cols : rows;
  // Start slightly off the 10-mark so the player actively discovers & snaps to 10!
  if (span > 11) return Math.min(span - 1, 8);
  return Math.max(1, Math.floor(span / 2));
}
