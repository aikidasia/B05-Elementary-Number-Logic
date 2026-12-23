export type TileStyleId =
  | 'terracotta'
  | 'cobalt_star'
  | 'terracotta_diamond'
  | 'azure_wave'
  | 'gold_sunburst';

export type WallTrimId =
  | 'sandstone'
  | 'terracotta_cornice'
  | 'cobalt_majolica'
  | 'gilded_marble';

export type GameScreen = 'title' | 'playing' | 'gameover';

export type RoomPhase = 'slicing' | 'calculating' | 'laying' | 'inspected';

export interface CellCoord {
  x: number;
  y: number;
}

/**
 * A single unit-length interior grid edge separating two adjacent room cells.
 * - 'v': vertical edge at column x, between (x-1, y) and (x, y)
 * - 'h': horizontal edge at row y, between (x, y-1) and (x, y)
 */
export interface CutEdge {
  orientation: 'v' | 'h';
  x: number;
  y: number;
}

/**
 * A full chalk cut line drawn by the player (composed of 1+ contiguous unit CutEdges).
 */
export interface ChalkCut {
  id: string;
  orientation: 'v' | 'h';
  edges: CutEdge[];
}

export interface RectRegion {
  id: string;
  label: string;
  x: number;
  y: number;
  w: number;
  h: number;
  area: number;
  isRectangle: boolean;
  cells: CellCoord[];
  colorHex: number;
  cssColor: string;
}

export interface PerimeterRun {
  side: 'top' | 'bottom' | 'left' | 'right';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  length: number;
}

export interface RoomLevel {
  id: string;
  index: number;
  name: string;
  shapeLabel: string;
  clientQuote: string;
  rewardCoins: number;
  /** ASCII rows where '#' is a floor cell and '.' is empty exterior */
  layout: string[];
  /** Suggested blueprint ghost cuts (each is a seed CutEdge that expands cleanly) */
  hintSeeds: CutEdge[];
}

export interface TileShopItem {
  id: TileStyleId;
  name: string;
  price: number;
  textureKey: string;
  imagePath: string;
}

export interface TrimShopItem {
  id: WallTrimId;
  name: string;
  price: number;
  outerColor: number;
  innerColor: number;
  accentColor: number;
  cssOuter: string;
  cssInner: string;
  cssAccent: string;
}

export interface InspectionResult {
  passed: boolean;
  ordered: number;
  actual: number;
  diff: number; // ordered - actual (0 = exact, <0 = too few, >0 = too many)
  coinsEarned: number;
  usedHint: boolean;
  firstClear: boolean;
}

export interface SaveData {
  schemaVersion: number;
  coins: number;
  currentLevelIndex: number;
  completedLevels: string[];
  unlockedTiles: TileStyleId[];
  unlockedTrims: WallTrimId[];
  equippedTile: TileStyleId;
  equippedTrim: WallTrimId;
  muted: boolean;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    phase: RoomPhase;
    score: number;
    coins: number;
    lives: number;
    levelIndex: number;
    levelName: string;
    actualArea: number;
    allValidRectangles: boolean;
    regionCount: number;
    orderedTiles: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startNewGame(): void;
  applyHintCut?(): void;
  submitOrder?(total: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?(
          cb: () => Record<string, unknown>,
          opts?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
