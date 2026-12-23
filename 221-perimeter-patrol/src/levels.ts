import type { FenceAnalysis, GridPoint, LevelDef, PolygonSide } from './types';

export const LEVELS: LevelDef[] = [
  {
    id: 1,
    name: 'Sunny Meadow',
    subtitle: 'Find the perimeter of a rectangle',
    gridCols: 10,
    gridRows: 7,
    // 5 x 4 rectangle -> Perimeter = 5 + 4 + 5 + 4 = 18 m
    vertices: [
      { x: 2, y: 1 },
      { x: 7, y: 1 },
      { x: 7, y: 5 },
      { x: 2, y: 5 },
    ],
    missingSideIndices: [],
    deductionHints: {},
    boulders: [
      { col: 8, row: 1, variant: 0 },
      { col: 1, row: 5, variant: 1 },
    ],
    sheep: [
      { x: 3.3, y: 2.3 },
      { x: 5.7, y: 2.6 },
      { x: 4.5, y: 4.0 },
    ],
    collieIntro: '🐾 Woof! Click or drag along the glowing blueprint to enclose the meadow (18 m)!',
  },
  {
    id: 2,
    name: 'Boulder Bend',
    subtitle: 'Route around a mossy boulder',
    gridCols: 10,
    gridRows: 7,
    // L-shape: 6 + 2 + 3 + 3 + 3 + 5 = 22 m
    vertices: [
      { x: 2, y: 1 },
      { x: 8, y: 1 },
      { x: 8, y: 3 },
      { x: 5, y: 3 },
      { x: 5, y: 6 },
      { x: 2, y: 6 },
    ],
    missingSideIndices: [],
    deductionHints: {},
    boulders: [
      { col: 6, row: 4, variant: 0 },
      { col: 7, row: 4, variant: 1 },
    ],
    sheep: [
      { x: 3.4, y: 2.0 },
      { x: 6.5, y: 2.0 },
      { x: 3.5, y: 4.6 },
    ],
    collieIntro: '🐾 Watch out for those boulders! Follow all 6 sides of the L-shaped pasture (22 m).',
  },
  {
    id: 3,
    name: 'Mystery Meadow',
    subtitle: 'Deduce the missing "?" side length',
    gridCols: 10,
    gridRows: 7,
    // 6 x 3 rectangle -> 6 + 3 + ?(6) + 3 = 18 m
    vertices: [
      { x: 2, y: 2 },
      { x: 8, y: 2 },
      { x: 8, y: 5 },
      { x: 2, y: 5 },
    ],
    missingSideIndices: [2],
    deductionHints: {
      2: {
        text: 'Opposite sides of a rectangle are equal! Top is 6 m, so ? = 6 m (18 − 6 − 3 − 3 = 6).',
        relatedSides: [0],
      },
    },
    boulders: [
      { col: 1, row: 1, variant: 1 },
      { col: 8, row: 5, variant: 0 },
    ],
    sheep: [
      { x: 3.2, y: 3.5 },
      { x: 5.0, y: 3.1 },
      { x: 6.8, y: 3.9 },
    ],
    collieIntro: '🐾 A side length is missing ("?")! Compare with the opposite edge or use the Rope tool.',
    victoryDeduction: 'Missing side deduced: Opposite of 6 m = 6 m ✓',
  },
  {
    id: 4,
    name: 'Rocky L-Pasture',
    subtitle: 'Subtract parallel sides to find "?"',
    gridCols: 11,
    gridRows: 7,
    // L-shape: top 7, right 3, inner-horz ?(4), inner-vert 2, bottom 3, left 5 -> 24 m
    vertices: [
      { x: 2, y: 1 },
      { x: 9, y: 1 },
      { x: 9, y: 4 },
      { x: 5, y: 4 },
      { x: 5, y: 6 },
      { x: 2, y: 6 },
    ],
    missingSideIndices: [2],
    deductionHints: {
      2: {
        text: 'Top edge is 7 m and bottom edge is 3 m. So the inner ? edge = 7 − 3 = 4 m!',
        relatedSides: [0, 4],
      },
    },
    boulders: [
      { col: 6, row: 4, variant: 0 },
      { col: 8, row: 5, variant: 1 },
    ],
    sheep: [
      { x: 3.3, y: 2.3 },
      { x: 7.2, y: 2.5 },
      { x: 3.4, y: 4.9 },
      { x: 5.2, y: 2.8 },
    ],
    collieIntro: '🐾 Can you find the "?" notch above the boulders? Subtract the bottom (3 m) from the top (7 m)!',
    victoryDeduction: 'Missing side deduced: 7 m − 3 m = 4 m ✓',
  },
  {
    id: 5,
    name: 'Twin Boulders',
    subtitle: 'Find TWO missing sides in a U-pasture',
    gridCols: 11,
    gridRows: 7,
    // U-shape: top 8, right ?(5), bottom-r 2, inner-up 2, inner-top ?(4), inner-down 2, bottom-l 2, left 5 -> 30 m
    vertices: [
      { x: 1, y: 1 },
      { x: 9, y: 1 },
      { x: 9, y: 6 },
      { x: 7, y: 6 },
      { x: 7, y: 4 },
      { x: 3, y: 4 },
      { x: 3, y: 6 },
      { x: 1, y: 6 },
    ],
    missingSideIndices: [1, 4],
    deductionHints: {
      1: {
        text: 'The right edge matches the opposite left edge: 5 m!',
        relatedSides: [7],
      },
      4: {
        text: 'Top is 8 m, and the two bottom feet are 2 m + 2 m = 4 m. So inner ? = 8 − 4 = 4 m!',
        relatedSides: [0, 2, 6],
      },
    },
    boulders: [
      { col: 4, row: 4, variant: 0 },
      { col: 5, row: 5, variant: 1 },
    ],
    sheep: [
      { x: 2.0, y: 2.5 },
      { x: 5.0, y: 2.4 },
      { x: 8.0, y: 2.6 },
      { x: 2.0, y: 5.0 },
      { x: 8.0, y: 5.0 },
    ],
    collieIntro: '🐾 Two sides are missing! Use opposite sides & try pulling the Measuring Rope across the boulders.',
    victoryDeduction: 'Missing sides: Right = 5 m, Center Notch = 8 − 2 − 2 = 4 m ✓',
  },
  {
    id: 6,
    name: 'Grand Sanctuary',
    subtitle: 'Master puzzle with stepped corners',
    gridCols: 12,
    gridRows: 8,
    // T/Stepped shape:
    // (4,1)->(8,1) [4], (8,1)->(8,3) [2], (8,3)->(11,3) [3], (11,3)->(11,6) [3],
    // (11,6)->(2,6) [?9], (2,6)->(2,3) [3], (2,3)->(4,3) [2], (4,3)->(4,1) [?2]
    // Total = 4+2+3+3+9+3+2+2 = 28 m
    vertices: [
      { x: 4, y: 1 },
      { x: 8, y: 1 },
      { x: 8, y: 3 },
      { x: 11, y: 3 },
      { x: 11, y: 6 },
      { x: 2, y: 6 },
      { x: 2, y: 3 },
      { x: 4, y: 3 },
    ],
    missingSideIndices: [4, 7],
    deductionHints: {
      4: {
        text: 'Add all top horizontal steps: 2 m + 4 m + 3 m = 9 m for the bottom edge!',
        relatedSides: [0, 2, 6],
      },
      7: {
        text: 'The upper-left step matches the opposite upper-right step: 2 m!',
        relatedSides: [1],
      },
    },
    boulders: [
      { col: 2, row: 1, variant: 0 },
      { col: 9, row: 1, variant: 1 },
    ],
    sheep: [
      { x: 6.0, y: 2.0 },
      { x: 3.2, y: 4.5 },
      { x: 6.5, y: 4.6 },
      { x: 9.5, y: 4.5 },
      { x: 4.8, y: 5.1 },
    ],
    collieIntro: '🐾 Final challenge! Add up the top steps to deduce the long bottom "?" edge (28 m total).',
    victoryDeduction: 'Missing sides: Bottom = 2 + 4 + 3 = 9 m, Upper-Left = 2 m ✓',
  },
];

export function edgeKey(ax: number, ay: number, bx: number, by: number): string {
  if (ax < bx || (ax === bx && ay < by)) {
    return `${ax},${ay}-${bx},${by}`;
  }
  return `${bx},${by}-${ax},${ay}`;
}

export function parseEdgeKey(key: string): [GridPoint, GridPoint] {
  const [p1, p2] = key.split('-');
  const [ax, ay] = p1.split(',').map(Number);
  const [bx, by] = p2.split(',').map(Number);
  return [{ x: ax, y: ay }, { x: bx, y: by }];
}

export function getLevelSides(level: LevelDef): PolygonSide[] {
  const sides: PolygonSide[] = [];
  const n = level.vertices.length;
  for (let i = 0; i < n; i++) {
    const from = level.vertices[i];
    const to = level.vertices[(i + 1) % n];
    const length = Math.abs(to.x - from.x) + Math.abs(to.y - from.y);
    const missing = level.missingSideIndices.includes(i);
    const hint = level.deductionHints[i];
    sides.push({
      from,
      to,
      length,
      missing,
      hintText: hint?.text,
      relatedSideIndices: hint?.relatedSides,
    });
  }
  return sides;
}

export function getTargetPerimeter(level: LevelDef): number {
  return getLevelSides(level).reduce((sum, s) => sum + s.length, 0);
}

export function getBlueprintEdgeSet(level: LevelDef): Set<string> {
  const set = new Set<string>();
  const sides = getLevelSides(level);
  for (const s of sides) {
    const dx = Math.sign(s.to.x - s.from.x);
    const dy = Math.sign(s.to.y - s.from.y);
    let cx = s.from.x;
    let cy = s.from.y;
    for (let step = 0; step < s.length; step++) {
      const nx = cx + dx;
      const ny = cy + dy;
      set.add(edgeKey(cx, cy, nx, ny));
      cx = nx;
      cy = ny;
    }
  }
  return set;
}

export function getSideEdgeKeys(side: PolygonSide): string[] {
  const keys: string[] = [];
  const dx = Math.sign(side.to.x - side.from.x);
  const dy = Math.sign(side.to.y - side.from.y);
  let cx = side.from.x;
  let cy = side.from.y;
  for (let step = 0; step < side.length; step++) {
    const nx = cx + dx;
    const ny = cy + dy;
    keys.push(edgeKey(cx, cy, nx, ny));
    cx = nx;
    cy = ny;
  }
  return keys;
}

export function isPointInPolygon(px: number, py: number, vertices: GridPoint[]): boolean {
  let inside = false;
  for (let i = 0, j = vertices.length - 1; i < vertices.length; j = i++) {
    const xi = vertices[i].x;
    const yi = vertices[i].y;
    const xj = vertices[j].x;
    const yj = vertices[j].y;
    const intersect = (yi > py) !== (yj > py) && px < ((xj - xi) * (py - yi)) / (yj - yi) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

/**
 * Analyzes the player's placed unit fence edges against the level's perimeter goal.
 */
export function analyzePlayerFence(placedEdges: Set<string>, level: LevelDef): FenceAnalysis {
  const targetPerimeter = getTargetPerimeter(level);
  const placedCount = placedEdges.size;
  const remaining = targetPerimeter - placedCount;
  const blueprint = getBlueprintEdgeSet(level);

  // Build vertex adjacency graph
  const adj = new Map<string, string[]>();
  const addAdj = (u: string, v: string) => {
    const list = adj.get(u);
    if (list) list.push(v);
    else adj.set(u, [v]);
  };

  for (const key of placedEdges) {
    const [a, b] = parseEdgeKey(key);
    const ak = `${a.x},${a.y}`;
    const bk = `${b.x},${b.y}`;
    addAdj(ak, bk);
    addAdj(bk, ak);
  }

  const openEndpoints: GridPoint[] = [];
  let hasBranch = false;
  for (const [vk, neighbors] of adj.entries()) {
    if (neighbors.length === 1) {
      const [x, y] = vk.split(',').map(Number);
      openEndpoints.push({ x, y });
    } else if (neighbors.length > 2) {
      hasBranch = true;
    }
  }

  // Check single connected component
  let isSingleComponent = false;
  if (adj.size > 0) {
    const visited = new Set<string>();
    const start = adj.keys().next().value as string;
    const queue = [start];
    visited.add(start);
    while (queue.length > 0) {
      const cur = queue.shift()!;
      for (const nxt of adj.get(cur) ?? []) {
        if (!visited.has(nxt)) {
          visited.add(nxt);
          queue.push(nxt);
        }
      }
    }
    isSingleComponent = visited.size === adj.size;
  }

  const isClosedLoop = placedCount >= 4 && openEndpoints.length === 0 && !hasBranch && isSingleComponent;

  // Trace loop vertices if closed
  let loopVertices: GridPoint[] = [];
  if (isClosedLoop) {
    const start = adj.keys().next().value as string;
    let prev = '';
    let cur = start;
    do {
      const [x, y] = cur.split(',').map(Number);
      loopVertices.push({ x, y });
      const neighbors = adj.get(cur) ?? [];
      const next = neighbors[0] === prev ? neighbors[1] : neighbors[0];
      prev = cur;
      cur = next;
    } while (cur !== start && loopVertices.length <= placedCount + 1);
  }

  const enclosesAllSheep =
    isClosedLoop && level.sheep.every((s) => isPointInPolygon(s.x, s.y, loopVertices));
  const avoidsBoulders =
    isClosedLoop &&
    level.boulders.every((b) => !isPointInPolygon(b.col + 0.5, b.row + 0.5, loopVertices));

  let matchesBlueprint = placedCount === blueprint.size;
  if (matchesBlueprint) {
    for (const k of blueprint) {
      if (!placedEdges.has(k)) {
        matchesBlueprint = false;
        break;
      }
    }
  }

  const isSolved =
    isClosedLoop &&
    placedCount === targetPerimeter &&
    enclosesAllSheep &&
    avoidsBoulders &&
    (matchesBlueprint || level.missingSideIndices.length > 0);

  if (isSolved) {
    return {
      placedCount,
      targetPerimeter,
      remaining: 0,
      isClosedLoop,
      openEndpoints,
      enclosesAllSheep,
      avoidsBoulders,
      matchesBlueprint,
      isSolved: true,
      feedbackType: 'solved',
      feedbackMessage: '🐾 Woof! Woof! Exact perimeter! Every sheep is safely enclosed!',
    };
  }

  if (hasBranch) {
    return {
      placedCount,
      targetPerimeter,
      remaining,
      isClosedLoop,
      openEndpoints,
      enclosesAllSheep,
      avoidsBoulders,
      matchesBlueprint,
      isSolved: false,
      feedbackType: 'extra_branches',
      feedbackMessage: '🐾 Ruff? There is an extra fence branch! Remove stray segments to make one clean loop.',
    };
  }

  if (!isClosedLoop && placedCount > 0) {
    const gapMsg =
      remaining < 0
        ? `🐾 Ruff! You used ${Math.abs(remaining)} m too much wire and still have a gap!`
        : '🐾 Ruff! Watch out—there is a gap in the fence where sheep could wander out!';
    return {
      placedCount,
      targetPerimeter,
      remaining,
      isClosedLoop,
      openEndpoints,
      enclosesAllSheep,
      avoidsBoulders,
      matchesBlueprint,
      isSolved: false,
      feedbackType: 'gap',
      feedbackMessage: gapMsg,
    };
  }

  if (isClosedLoop && !enclosesAllSheep) {
    return {
      placedCount,
      targetPerimeter,
      remaining,
      isClosedLoop,
      openEndpoints,
      enclosesAllSheep,
      avoidsBoulders,
      matchesBlueprint,
      isSolved: false,
      feedbackType: 'sheep_outside',
      feedbackMessage: '🐾 Baa! One or more sheep are outside your fence! Enclose the whole flock.',
    };
  }

  if (isClosedLoop && !avoidsBoulders) {
    return {
      placedCount,
      targetPerimeter,
      remaining,
      isClosedLoop,
      openEndpoints,
      enclosesAllSheep,
      avoidsBoulders,
      matchesBlueprint,
      isSolved: false,
      feedbackType: 'boulder_inside',
      feedbackMessage: '🐾 Ruff! Route the fence around the mossy boulders, not over them!',
    };
  }

  if (remaining < 0) {
    return {
      placedCount,
      targetPerimeter,
      remaining,
      isClosedLoop,
      openEndpoints,
      enclosesAllSheep,
      avoidsBoulders,
      matchesBlueprint,
      isSolved: false,
      feedbackType: 'over',
      feedbackMessage: `🐾 Too much fence! You are ${Math.abs(remaining)} m over the ${targetPerimeter} m budget.`,
    };
  }

  return {
    placedCount,
    targetPerimeter,
    remaining,
    isClosedLoop,
    openEndpoints,
    enclosesAllSheep,
    avoidsBoulders,
    matchesBlueprint,
    isSolved: false,
    feedbackType: 'under',
    feedbackMessage: `🐾 Almost! You still have ${remaining} m of fence wire left to match the ${targetPerimeter} m pasture.`,
  };
}

export function formatPerimeterEquation(level: LevelDef): string {
  const sides = getLevelSides(level);
  const sum = sides.reduce((acc, s) => acc + s.length, 0);
  return `${sides.map((s) => s.length).join(' + ')} = ${sum}\u00A0m`;
}
