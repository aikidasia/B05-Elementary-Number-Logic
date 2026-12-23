export interface IsoLayout {
  originX: number;
  originY: number;
  tileW: number;
  tileH: number;
  halfW: number;
  halfH: number;
}

/**
 * Computes isometric tile size and top-corner origin so the entire grid
 * sits cleanly centered inside the viewport safe zone (clearing top HUD & bottom strip).
 */
export function computeIsoLayout(
  viewW: number,
  viewH: number,
  gridCols: number,
  gridRows: number
): IsoLayout {
  const isCompactH = viewH < 480;
  const topPad = isCompactH ? 62 : viewW < 540 ? 128 : 96;
  const bottomPad = isCompactH ? 42 : 66;
  const sidePad = Math.max(24, viewW * 0.06);

  const availW = Math.max(240, viewW - sidePad * 2);
  const availH = Math.max(180, viewH - topPad - bottomPad);

  // An isometric grid of (cols x rows) has total diamond span:
  // width = (cols + rows) * halfW
  // height = (cols + rows) * halfH + extra vertical clearance for fences/trees
  const span = gridCols + gridRows;
  const maxTileWByWidth = (availW / span) * 2;
  const maxTileWByHeight = ((availH * 0.88) / span) * 4;

  const tileW = Math.max(36, Math.min(92, Math.min(maxTileWByWidth, maxTileWByHeight)));
  const tileH = tileW * 0.5;
  const halfW = tileW * 0.5;
  const halfH = tileH * 0.5;

  // Center the grid's bounding box inside the safe zone
  // Leftmost corner is at col=0, row=gridRows -> x = originX - gridRows * halfW
  // Rightmost corner is at col=gridCols, row=0 -> x = originX + gridCols * halfW
  // Horizontal center of diamond = originX + (gridCols - gridRows) * halfW / 2
  const centerX = viewW * 0.5;
  const originX = centerX - ((gridCols - gridRows) * halfW) * 0.5;

  const totalDiamondH = span * halfH;
  const safeCenterY = topPad + availH * 0.52;
  const originY = safeCenterY - totalDiamondH * 0.5;

  return { originX, originY, tileW, tileH, halfW, halfH };
}

/**
 * Converts continuous isometric grid coordinates (col, row) to screen pixels.
 * Tile (c, r) has corners (c, r), (c+1, r), (c+1, r+1), (c, r+1).
 */
export function gridToScreen(
  layout: IsoLayout,
  col: number,
  row: number
): { x: number; y: number } {
  return {
    x: layout.originX + (col - row) * layout.halfW,
    y: layout.originY + (col + row) * layout.halfH,
  };
}

/**
 * Converts screen pixel coordinates (x, y) back to continuous grid coordinates (col, row).
 */
export function screenToGrid(
  layout: IsoLayout,
  x: number,
  y: number
): { col: number; row: number } {
  const dx = (x - layout.originX) / layout.halfW;
  const dy = (y - layout.originY) / layout.halfH;
  return {
    col: (dx + dy) * 0.5,
    row: (dy - dx) * 0.5,
  };
}
