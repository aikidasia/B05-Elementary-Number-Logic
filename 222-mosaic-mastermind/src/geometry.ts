import { REGION_PALETTE } from './data';
import { CellCoord, ChalkCut, CutEdge, PerimeterRun, RectRegion, RoomLevel } from './types';

export function cellKey(x: number, y: number): string {
  return `${x},${y}`;
}

export function edgeKey(edge: CutEdge): string {
  return `${edge.orientation}:${edge.x},${edge.y}`;
}

export function parseLevelCells(level: RoomLevel): {
  cells: CellCoord[];
  cellSet: Set<string>;
  gridW: number;
  gridH: number;
} {
  const cells: CellCoord[] = [];
  const cellSet = new Set<string>();
  const gridH = level.layout.length;
  let gridW = 0;

  for (let y = 0; y < gridH; y++) {
    const row = level.layout[y];
    gridW = Math.max(gridW, row.length);
    for (let x = 0; x < row.length; x++) {
      if (row[x] === '#') {
        cells.push({ x, y });
        cellSet.add(cellKey(x, y));
      }
    }
  }

  return { cells, cellSet, gridW, gridH };
}

/**
 * Checks whether a unit interior edge separates two valid room cells.
 */
export function isValidInteriorEdge(edge: CutEdge, cellSet: Set<string>): boolean {
  if (edge.orientation === 'v') {
    return cellSet.has(cellKey(edge.x - 1, edge.y)) && cellSet.has(cellKey(edge.x, edge.y));
  }
  return cellSet.has(cellKey(edge.x, edge.y - 1)) && cellSet.has(cellKey(edge.x, edge.y));
}

/**
 * Expands a single interior seed edge along its gridline in both directions until
 * it hits an outer wall or an existing perpendicular chalk cut.
 */
export function expandCutLine(
  seed: CutEdge,
  cellSet: Set<string>,
  existingCuts: ChalkCut[]
): CutEdge[] {
  if (!isValidInteriorEdge(seed, cellSet)) return [];

  const existingEdgeSet = new Set<string>();
  for (const cut of existingCuts) {
    for (const e of cut.edges) {
      existingEdgeSet.add(edgeKey(e));
    }
  }

  const edges: CutEdge[] = [seed];

  if (seed.orientation === 'v') {
    // Expand upward (decreasing y)
    let y = seed.y;
    while (true) {
      // Stop if a perpendicular horizontal cut crosses at row y on BOTH sides of column x
      const hLeft = existingEdgeSet.has(`h:${seed.x - 1},${y}`);
      const hRight = existingEdgeSet.has(`h:${seed.x},${y}`);
      if (hLeft && hRight) break;
      const nextEdge: CutEdge = { orientation: 'v', x: seed.x, y: y - 1 };
      if (!isValidInteriorEdge(nextEdge, cellSet)) break;
      edges.unshift(nextEdge);
      y -= 1;
    }
    // Expand downward (increasing y)
    y = seed.y;
    while (true) {
      const hLeft = existingEdgeSet.has(`h:${seed.x - 1},${y + 1}`);
      const hRight = existingEdgeSet.has(`h:${seed.x},${y + 1}`);
      if (hLeft && hRight) break;
      const nextEdge: CutEdge = { orientation: 'v', x: seed.x, y: y + 1 };
      if (!isValidInteriorEdge(nextEdge, cellSet)) break;
      edges.push(nextEdge);
      y += 1;
    }
  } else {
    // Expand leftward (decreasing x)
    let x = seed.x;
    while (true) {
      const vTop = existingEdgeSet.has(`v:${x},${seed.y - 1}`);
      const vBot = existingEdgeSet.has(`v:${x},${seed.y}`);
      if (vTop && vBot) break;
      const nextEdge: CutEdge = { orientation: 'h', x: x - 1, y: seed.y };
      if (!isValidInteriorEdge(nextEdge, cellSet)) break;
      edges.unshift(nextEdge);
      x -= 1;
    }
    // Expand rightward (increasing x)
    x = seed.x;
    while (true) {
      const vTop = existingEdgeSet.has(`v:${x + 1},${seed.y - 1}`);
      const vBot = existingEdgeSet.has(`v:${x + 1},${seed.y}`);
      if (vTop && vBot) break;
      const nextEdge: CutEdge = { orientation: 'h', x: x + 1, y: seed.y };
      if (!isValidInteriorEdge(nextEdge, cellSet)) break;
      edges.push(nextEdge);
      x += 1;
    }
  }

  return edges;
}

/**
 * Splits room cells into connected components separated by chalk cuts,
 * and evaluates whether each component is a valid non-overlapping rectangle.
 */
export function decomposeRegions(
  cells: CellCoord[],
  cellSet: Set<string>,
  cuts: ChalkCut[]
): { regions: RectRegion[]; allValidRectangles: boolean } {
  const blockedEdges = new Set<string>();
  for (const cut of cuts) {
    for (const e of cut.edges) {
      blockedEdges.add(edgeKey(e));
    }
  }

  const visited = new Set<string>();
  const rawComponents: CellCoord[][] = [];

  for (const start of cells) {
    const startKey = cellKey(start.x, start.y);
    if (visited.has(startKey)) continue;

    const queue: CellCoord[] = [start];
    visited.add(startKey);
    const comp: CellCoord[] = [];

    while (queue.length > 0) {
      const cur = queue.shift()!;
      comp.push(cur);

      // Right: (cur.x + 1, cur.y), separated by v:(cur.x + 1, cur.y)
      if (
        cellSet.has(cellKey(cur.x + 1, cur.y)) &&
        !blockedEdges.has(`v:${cur.x + 1},${cur.y}`) &&
        !visited.has(cellKey(cur.x + 1, cur.y))
      ) {
        visited.add(cellKey(cur.x + 1, cur.y));
        queue.push({ x: cur.x + 1, y: cur.y });
      }
      // Left: (cur.x - 1, cur.y), separated by v:(cur.x, cur.y)
      if (
        cellSet.has(cellKey(cur.x - 1, cur.y)) &&
        !blockedEdges.has(`v:${cur.x},${cur.y}`) &&
        !visited.has(cellKey(cur.x - 1, cur.y))
      ) {
        visited.add(cellKey(cur.x - 1, cur.y));
        queue.push({ x: cur.x - 1, y: cur.y });
      }
      // Down: (cur.x, cur.y + 1), separated by h:(cur.x, cur.y + 1)
      if (
        cellSet.has(cellKey(cur.x, cur.y + 1)) &&
        !blockedEdges.has(`h:${cur.x},${cur.y + 1}`) &&
        !visited.has(cellKey(cur.x, cur.y + 1))
      ) {
        visited.add(cellKey(cur.x, cur.y + 1));
        queue.push({ x: cur.x, y: cur.y + 1 });
      }
      // Up: (cur.x, cur.y - 1), separated by h:(cur.x, cur.y)
      if (
        cellSet.has(cellKey(cur.x, cur.y - 1)) &&
        !blockedEdges.has(`h:${cur.x},${cur.y}`) &&
        !visited.has(cellKey(cur.x, cur.y - 1))
      ) {
        visited.add(cellKey(cur.x, cur.y - 1));
        queue.push({ x: cur.x, y: cur.y - 1 });
      }
    }

    rawComponents.push(comp);
  }

  // Sort components top-to-bottom, then left-to-right for stable A, B, C labeling
  const analyzed = rawComponents.map((comp) => {
    let minX = Infinity;
    let maxX = -Infinity;
    let minY = Infinity;
    let maxY = -Infinity;
    for (const c of comp) {
      if (c.x < minX) minX = c.x;
      if (c.x > maxX) maxX = c.x;
      if (c.y < minY) minY = c.y;
      if (c.y > maxY) maxY = c.y;
    }
    const w = maxX - minX + 1;
    const h = maxY - minY + 1;
    const isRectangle = comp.length === w * h;
    return { comp, minX, minY, w, h, isRectangle };
  });

  analyzed.sort((a, b) => (a.minY !== b.minY ? a.minY - b.minY : a.minX - b.minX));

  const labels = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  const regions: RectRegion[] = analyzed.map((item, idx) => {
    const palette = REGION_PALETTE[idx % REGION_PALETTE.length];
    return {
      id: `region_${item.minX}_${item.minY}_${item.w}x${item.h}`,
      label: labels[idx] ?? String(idx + 1),
      x: item.minX,
      y: item.minY,
      w: item.w,
      h: item.h,
      area: item.comp.length,
      isRectangle: item.isRectangle,
      cells: item.comp,
      colorHex: palette.hex,
      cssColor: palette.css,
    };
  });

  const allValidRectangles = regions.length > 0 && regions.every((r) => r.isRectangle);
  return { regions, allValidRectangles };
}

/**
 * Extracts merged straight outer wall segments for Snap Ruler dimension badges.
 */
export function computePerimeterRuns(
  cells: CellCoord[],
  cellSet: Set<string>,
  gridW: number,
  gridH: number
): PerimeterRun[] {
  const runs: PerimeterRun[] = [];

  // Top & bottom horizontal outer walls
  for (let y = 0; y < gridH; y++) {
    // Top edges along row y
    let x = 0;
    while (x < gridW) {
      if (cellSet.has(cellKey(x, y)) && !cellSet.has(cellKey(x, y - 1))) {
        const startX = x;
        while (x < gridW && cellSet.has(cellKey(x, y)) && !cellSet.has(cellKey(x, y - 1))) {
          x++;
        }
        runs.push({ side: 'top', x1: startX, y1: y, x2: x, y2: y, length: x - startX });
      } else {
        x++;
      }
    }

    // Bottom edges along row y
    x = 0;
    while (x < gridW) {
      if (cellSet.has(cellKey(x, y)) && !cellSet.has(cellKey(x, y + 1))) {
        const startX = x;
        while (x < gridW && cellSet.has(cellKey(x, y)) && !cellSet.has(cellKey(x, y + 1))) {
          x++;
        }
        runs.push({ side: 'bottom', x1: startX, y1: y + 1, x2: x, y2: y + 1, length: x - startX });
      } else {
        x++;
      }
    }
  }

  // Left & right vertical outer walls
  for (let x = 0; x < gridW; x++) {
    let y = 0;
    while (y < gridH) {
      if (cellSet.has(cellKey(x, y)) && !cellSet.has(cellKey(x - 1, y))) {
        const startY = y;
        while (y < gridH && cellSet.has(cellKey(x, y)) && !cellSet.has(cellKey(x - 1, y))) {
          y++;
        }
        runs.push({ side: 'left', x1: x, y1: startY, x2: x, y2: y, length: y - startY });
      } else {
        y++;
      }
    }

    y = 0;
    while (y < gridH) {
      if (cellSet.has(cellKey(x, y)) && !cellSet.has(cellKey(x + 1, y))) {
        const startY = y;
        while (y < gridH && cellSet.has(cellKey(x, y)) && !cellSet.has(cellKey(x + 1, y))) {
          y++;
        }
        runs.push({ side: 'right', x1: x + 1, y1: startY, x2: x + 1, y2: y, length: y - startY });
      } else {
        y++;
      }
    }
  }

  // Keep cells param referenced for cleanliness
  void cells;
  return runs;
}

/**
 * Finds concave (reflex) inner corner vertices where exactly 3 of the 4 surrounding cells exist.
 * These are the natural places students slice rectilinear polygons!
 */
export function findConcaveCorners(
  cellSet: Set<string>,
  gridW: number,
  gridH: number
): CellCoord[] {
  const corners: CellCoord[] = [];
  for (let y = 1; y < gridH; y++) {
    for (let x = 1; x < gridW; x++) {
      let count = 0;
      if (cellSet.has(cellKey(x - 1, y - 1))) count++;
      if (cellSet.has(cellKey(x, y - 1))) count++;
      if (cellSet.has(cellKey(x - 1, y))) count++;
      if (cellSet.has(cellKey(x, y))) count++;
      if (count === 3) {
        corners.push({ x, y });
      }
    }
  }
  return corners;
}
