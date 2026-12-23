import type { GridState, LevelDef, ValidationResult } from './types';

export const LEVELS: LevelDef[] = [
  {
    id: 1,
    herbName: 'Sweet Basil',
    herbAccent: '#22c55e',
    vNum: 1,
    vDen: 2,
    hNum: 1,
    hDen: 2,
    promptVerb: 'water',
    tip: 'Slice 2 vertical columns and 2 horizontal rows. Count the double-shaded cell out of all 4 cells!'
  },
  {
    id: 2,
    herbName: 'Peppermint',
    herbAccent: '#10b981',
    vNum: 1,
    vDen: 3,
    hNum: 1,
    hDen: 2,
    promptVerb: 'water',
    tip: '1/3 vertically × 1/2 horizontally splits the bed into 3 × 2 = 6 equal cells.'
  },
  {
    id: 3,
    herbName: 'Garden Thyme',
    herbAccent: '#16a34a',
    vNum: 2,
    vDen: 3,
    hNum: 1,
    hDen: 2,
    promptVerb: 'harvest',
    tip: 'Shade 2 of 3 columns, then 1 of 2 rows. How many overlap cells out of 6?'
  },
  {
    id: 4,
    herbName: 'Fresh Cilantro',
    herbAccent: '#22c55e',
    vNum: 3,
    vDen: 4,
    hNum: 1,
    hDen: 2,
    promptVerb: 'water',
    tip: '3 shaded columns × 1 shaded row gives the numerator; 4 × 2 gives the denominator.'
  },
  {
    id: 5,
    herbName: 'Lemon Balm',
    herbAccent: '#84cc16',
    vNum: 2,
    vDen: 3,
    hNum: 3,
    hDen: 4,
    promptVerb: 'water',
    tip: 'Multiply numerators (2 × 3) for the overlap cells, and denominators (3 × 4) for total cells!'
  },
  {
    id: 6,
    herbName: 'Rosemary',
    herbAccent: '#15803d',
    vNum: 3,
    vDen: 5,
    hNum: 2,
    hDen: 3,
    promptVerb: 'harvest',
    tip: 'Five vertical columns and three horizontal rows create 15 equal tray cells.'
  },
  {
    id: 7,
    herbName: 'Greek Oregano',
    herbAccent: '#059669',
    vNum: 4,
    vDen: 5,
    hNum: 3,
    hDen: 4,
    promptVerb: 'water',
    tip: 'Look at the bright teal overlap rectangle: 4 wide by 3 tall out of 5 × 4 total cells.'
  },
  {
    id: 8,
    herbName: 'Emerald Sage',
    herbAccent: '#047857',
    vNum: 5,
    vDen: 6,
    hNum: 3,
    hDen: 4,
    promptVerb: 'harvest',
    tip: 'Master tray! 5/6 vertically and 3/4 horizontally creates 24 cells total.'
  }
];

export function gcd(a: number, b: number): number {
  let x = Math.abs(Math.round(a));
  let y = Math.abs(Math.round(b));
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function validateAttempt(level: LevelDef, grid: GridState): ValidationResult {
  const verticalOk = grid.vDen === level.vDen && grid.vNum === level.vNum;
  const horizontalOk = grid.hDen === level.hDen && grid.hNum === level.hNum;

  const expectedNum = level.vNum * level.hNum;
  const expectedDen = level.vDen * level.hDen;
  const d = gcd(expectedNum, expectedDen);
  const reducedNum = expectedNum / d;
  const reducedDen = expectedDen / d;

  const exactAreaMatch = grid.predNum === expectedNum && grid.predDen === expectedDen;
  const simplifiedMatch =
    grid.predDen > 0 &&
    grid.predNum * expectedDen === expectedNum * grid.predDen;
  const productOk = exactAreaMatch || simplifiedMatch;

  let message = '';
  if (verticalOk && horizontalOk && productOk) {
    if (reducedDen !== expectedDen) {
      message = `Perfect! ${level.vNum}/${level.vDen} × ${level.hNum}/${level.hDen} = ${expectedNum}/${expectedDen} (or ${reducedNum}/${reducedDen}) of the bed!`;
    } else {
      message = `Perfect! ${level.vNum}/${level.vDen} × ${level.hNum}/${level.hDen} = ${expectedNum}/${expectedDen} of the bed!`;
    }
  } else if (!verticalOk && !horizontalOk) {
    message = `Adjust both bed slices: ${level.vNum}/${level.vDen} vertical herb columns and ${level.hNum}/${level.hDen} horizontal water rows.`;
  } else if (!verticalOk) {
    if (grid.vDen !== level.vDen) {
      message = `Check vertical herb slices: divide the bed into ${level.vDen} equal columns first.`;
    } else {
      message = `Check vertical herb shading: shade ${level.vNum} of the ${level.vDen} columns.`;
    }
  } else if (!horizontalOk) {
    if (grid.hDen !== level.hDen) {
      message = `Check horizontal water slices: divide the bed into ${level.hDen} equal rows first.`;
    } else {
      message = `Check horizontal water shading: shade ${level.hNum} of the ${level.hDen} rows.`;
    }
  } else {
    message = `Your grid matches! Now count the teal overlap cells (${level.vNum} × ${level.hNum}) over all cells (${level.vDen} × ${level.hDen}).`;
  }

  return {
    ok: verticalOk && horizontalOk && productOk,
    verticalOk,
    horizontalOk,
    productOk,
    exactAreaMatch,
    simplifiedMatch,
    expectedNum,
    expectedDen,
    reducedNum,
    reducedDen,
    message
  };
}
