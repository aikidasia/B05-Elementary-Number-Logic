export interface GridPoint {
  x: number;
  y: number;
}

export interface PolygonSide {
  /** Start grid vertex */
  from: GridPoint;
  /** End grid vertex */
  to: GridPoint;
  /** True length in grid meters */
  length: number;
  /** Whether this side is hidden as "?" for the player to deduce */
  missing?: boolean;
  /** Friendly Grade 3 math hint explaining how to deduce this side */
  hintText?: string;
  /** Indices of parallel sides that help deduce this missing side */
  relatedSideIndices?: number[];
}

export interface LevelDef {
  id: number;
  name: string;
  subtitle: string;
  gridCols: number;
  gridRows: number;
  /** Ordered clockwise vertices of the rectilinear pasture polygon */
  vertices: GridPoint[];
  /** Indices of sides (matching vertices[i] -> vertices[(i+1)%n]) that are unlabeled "?" */
  missingSideIndices: number[];
  /** Per-missing-side deduction explanations */
  deductionHints: Record<number, { text: string; relatedSides: number[] }>;
  /** Grid cell coordinates (integer col, row) occupied by boulders */
  boulders: Array<{ col: number; row: number; variant: 0 | 1 }>;
  /** Initial sheep positions in grid cell space (fractional allowed, inside polygon) */
  sheep: Array<{ x: number; y: number }>;
  /** Opening message from the border collie */
  collieIntro: string;
  /** Victory deduction summary shown on level complete */
  victoryDeduction?: string;
}

export type ToolMode = 'fence' | 'rope';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export interface FenceAnalysis {
  placedCount: number;
  targetPerimeter: number;
  remaining: number;
  isClosedLoop: boolean;
  openEndpoints: GridPoint[];
  enclosesAllSheep: boolean;
  avoidsBoulders: boolean;
  matchesBlueprint: boolean;
  isSolved: boolean;
  feedbackType: 'solved' | 'gap' | 'over' | 'under' | 'sheep_outside' | 'boulder_inside' | 'extra_branches';
  feedbackMessage: string;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  lives: number;
  levelIndex: number;
  levelCount: number;
  placedFence: number;
  targetPerimeter: number;
  remainingWire: number;
  toolMode: ToolMode;
  blueprintVisible: boolean;
  solvedLevels: number[];
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  loadLevel(index: number): void;
  solveCurrentLevel?(): void;
  setTool?(mode: ToolMode): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
      };
      gamepad?: {
        setControls(config: unknown): void;
        hide?(): void;
      };
    };
  }
}
