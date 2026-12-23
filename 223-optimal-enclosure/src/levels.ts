import type { ConstraintStatus, EnclosureRect, LevelDef, TileCoord } from './types';

function rowTiles(row: number, startCol: number, endCol: number): TileCoord[] {
  const out: TileCoord[] = [];
  for (let c = startCol; c <= endCol; c++) {
    out.push({ col: c, row });
  }
  return out;
}

function rectTiles(c0: number, r0: number, c1: number, r1: number): TileCoord[] {
  const out: TileCoord[] = [];
  for (let r = r0; r <= r1; r++) {
    for (let c = c0; c <= c1; c++) {
      out.push({ col: c, row: r });
    }
  }
  return out;
}

export const LEVELS: LevelDef[] = [
  {
    id: 1,
    name: 'Capybara Meadow',
    subtitle: 'Shortest Fence Budget',
    animal: 'capybara',
    animalCount: 2,
    gridCols: 8,
    gridRows: 7,
    targetArea: 12,
    perimeterGoalType: 'min',
    perimeterTarget: 14,
    startRect: { col: 1, row: 2, w: 6, h: 2 },
    boardwalk: [],
    viewingDecks: [],
    shadeTiles: [],
    heatwaveTiles: [],
    hint: 'Try making the rectangle closer to a square! What two numbers multiply to 12 with the smallest sum?',
    mathInsight: 'Both 6 × 2 and 4 × 3 give 12 sq units of grass, but 4 × 3 is more compact and cuts the fence from 16 down to 14 units!',
  },
  {
    id: 2,
    name: 'Red Panda Retreat',
    subtitle: 'Perfect Square Savings',
    animal: 'red_panda',
    animalCount: 2,
    gridCols: 9,
    gridRows: 7,
    targetArea: 16,
    perimeterGoalType: 'min',
    perimeterTarget: 16,
    startRect: { col: 0, row: 2, w: 8, h: 2 },
    boardwalk: [],
    viewingDecks: [],
    shadeTiles: [],
    heatwaveTiles: [],
    hint: 'A square always gives the shortest fence for its area. Which equal sides multiply to 16?',
    mathInsight: 'A 4 × 4 square holds 16 sq units of grass using only 16 units of fence — 4 units shorter than 8 × 2!',
  },
  {
    id: 3,
    name: 'Flamingo Promenade',
    subtitle: 'Longest Viewing Fence',
    animal: 'flamingo',
    animalCount: 3,
    gridCols: 10,
    gridRows: 7,
    targetArea: 10,
    perimeterGoalType: 'max',
    perimeterTarget: 22,
    startRect: { col: 2, row: 2, w: 5, h: 2 },
    boardwalk: [],
    viewingDecks: [],
    shadeTiles: [],
    heatwaveTiles: [],
    hint: 'Visitors want the LONGEST glass viewing fence! Stretch the 10 sq units into a long, skinny strip.',
    mathInsight: 'Stretching 10 sq units into a 10 × 1 promenade increases the viewing fence from 14 all the way to 22 units!',
  },
  {
    id: 4,
    name: 'Tortoise Sanctuary',
    subtitle: '24 Sq Units Optimization',
    animal: 'tortoise',
    animalCount: 2,
    gridCols: 9,
    gridRows: 8,
    targetArea: 24,
    perimeterGoalType: 'min',
    perimeterTarget: 20,
    startRect: { col: 0, row: 2, w: 8, h: 3 },
    boardwalk: [],
    viewingDecks: [],
    shadeTiles: [],
    heatwaveTiles: [],
    hint: 'Factors of 24 are 3 × 8 (fence 22) and 4 × 6 (fence 20). Reshape it to the closer pair!',
    mathInsight: 'A 6 × 4 sanctuary gives the same 24 sq units of grass as 8 × 3, while saving 2 full units of perimeter fence!',
  },
  {
    id: 5,
    name: 'Boardwalk Vista',
    subtitle: 'Touch the Viewing Deck',
    animal: 'meerkat',
    animalCount: 3,
    gridCols: 9,
    gridRows: 8,
    targetArea: 18,
    perimeterGoalType: 'min',
    perimeterTarget: 18,
    startRect: { col: 0, row: 3, w: 9, h: 2 },
    boardwalk: rowTiles(0, 0, 8),
    viewingDecks: [{ col: 4, row: 0 }],
    shadeTiles: [],
    heatwaveTiles: [],
    hint: 'Reshape 18 sq units into 6 × 3 (or 3 × 6) for fence 18, and slide it up against the Viewing Deck without overlapping the boardwalk!',
    mathInsight: '6 × 3 gives 18 sq units with the shortest fence (18) while placing the glass wall right beside the visitor viewing deck.',
  },
  {
    id: 6,
    name: 'Twin Deck Boardwalk',
    subtitle: 'Connect Both Vistas',
    animal: 'flamingo',
    animalCount: 3,
    gridCols: 10,
    gridRows: 8,
    targetArea: 12,
    perimeterGoalType: 'max',
    perimeterTarget: 16,
    startRect: { col: 3, row: 3, w: 4, h: 3 },
    boardwalk: [...rowTiles(0, 0, 9), ...rectTiles(0, 5, 1, 7)],
    viewingDecks: [
      { col: 4, row: 0 },
      { col: 8, row: 0 },
    ],
    shadeTiles: [],
    heatwaveTiles: [],
    hint: 'To reach BOTH viewing decks with 12 sq units, stretch into a 6 × 2 strip along row 1 (perimeter 16)!',
    mathInsight: 'Changing 4 × 3 into 6 × 2 keeps the area at 12 sq units, boosts the viewing fence to 16, and connects both visitor decks!',
  },
  {
    id: 7,
    name: 'Heatwave Canopy',
    subtitle: 'Include Cool Shade',
    animal: 'capybara',
    animalCount: 2,
    gridCols: 9,
    gridRows: 8,
    targetArea: 20,
    perimeterGoalType: 'min',
    perimeterTarget: 18,
    startRect: { col: 0, row: 4, w: 5, h: 4 },
    boardwalk: [],
    viewingDecks: [],
    shadeTiles: [{ col: 1, row: 1 }],
    heatwaveTiles: rectTiles(5, 0, 8, 2),
    hint: 'Keep 4 × 5 or 5 × 4 (area 20, fence 18), cover the cool Shade Tree tile, and stay clear of the scorching sun tiles!',
    mathInsight: 'A compact 4 × 5 or 5 × 4 layout hits 20 sq units with only 18 fence units while sheltering the capybaras under the shade canopy.',
  },
  {
    id: 8,
    name: 'Grand Oasis Masterplan',
    subtitle: 'Deck + Shade + Budget',
    animal: 'red_panda',
    animalCount: 3,
    gridCols: 10,
    gridRows: 8,
    targetArea: 24,
    perimeterGoalType: 'min',
    perimeterTarget: 20,
    startRect: { col: 0, row: 3, w: 6, h: 4 },
    boardwalk: rowTiles(0, 0, 9),
    viewingDecks: [{ col: 6, row: 0 }],
    shadeTiles: [{ col: 3, row: 4 }],
    heatwaveTiles: rectTiles(8, 1, 9, 4),
    hint: 'Build a 6 × 4 or 4 × 6 habitat (area 24, fence 20) that includes the Shade Tree at (3,4), touches the Viewing Deck, and avoids the heatwave!',
    mathInsight: 'Masterful planning! A 6 × 4 or 4 × 6 sanctuary minimizes fence to 20 units for 24 sq units while balancing shade, heat avoidance, and visitor views.',
  },
];

export function rectContainsTile(rect: EnclosureRect, tile: TileCoord): boolean {
  return (
    tile.col >= rect.col &&
    tile.col < rect.col + rect.w &&
    tile.row >= rect.row &&
    tile.row < rect.row + rect.h
  );
}

export function rectTouchesTileOrthogonally(rect: EnclosureRect, tile: TileCoord): boolean {
  // Check if any of the 4 orthogonal neighbors of `tile` is inside `rect`
  const neighbors: TileCoord[] = [
    { col: tile.col + 1, row: tile.row },
    { col: tile.col - 1, row: tile.row },
    { col: tile.col, row: tile.row + 1 },
    { col: tile.col, row: tile.row - 1 },
  ];
  return neighbors.some((n) => rectContainsTile(rect, n));
}

export function evaluateEnclosure(level: LevelDef, rect: EnclosureRect): ConstraintStatus {
  const area = rect.w * rect.h;
  const perimeter = 2 * (rect.w + rect.h);
  const areaMatch = area === level.targetArea;
  const perimeterMatch =
    level.perimeterGoalType === 'min'
      ? perimeter <= level.perimeterTarget
      : perimeter >= level.perimeterTarget;

  const boardwalkClear = level.boardwalk.every((t) => !rectContainsTile(rect, t));

  const totalDeckCount = level.viewingDecks.length;
  const touchedDeckCount = level.viewingDecks.filter((d) =>
    rectTouchesTileOrthogonally(rect, d)
  ).length;
  const viewingDecksTouched = touchedDeckCount === totalDeckCount;

  const totalShadeCount = level.shadeTiles.length;
  const includedShadeCount = level.shadeTiles.filter((s) =>
    rectContainsTile(rect, s)
  ).length;
  const shadeIncluded = includedShadeCount === totalShadeCount;

  const heatwaveClear = level.heatwaveTiles.every((h) => !rectContainsTile(rect, h));

  const allValid =
    areaMatch &&
    perimeterMatch &&
    boardwalkClear &&
    viewingDecksTouched &&
    shadeIncluded &&
    heatwaveClear;

  return {
    area,
    perimeter,
    areaMatch,
    perimeterMatch,
    boardwalkClear,
    viewingDecksTouched,
    touchedDeckCount,
    totalDeckCount,
    shadeIncluded,
    includedShadeCount,
    totalShadeCount,
    heatwaveClear,
    allValid,
  };
}
