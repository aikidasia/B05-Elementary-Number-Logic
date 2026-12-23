export type GameScreen = 'title' | 'playing' | 'celebrating';
export type PuzzleMode = 'mosaic' | 'tower';

export type Shape2DType =
  | 'eq_triangle'
  | 'rhombus'
  | 'trapezoid'
  | 'hexagon'
  | 'square'
  | 'right_triangle';

export type Solid3DType =
  | 'cube'
  | 'rect_prism'
  | 'cylinder'
  | 'cone'
  | 'tri_prism';

export type ToolId = 'caliper_guide' | 'auto_align' | 'golden_finish';

export interface MosaicSlotDef {
  id: string;
  shape: Shape2DType;
  /** Center X on the puzzle board (world units, S = 1.0) */
  x: number;
  /** Center Z on the puzzle board (world units, S = 1.0) */
  z: number;
  /** Target rotation in degrees (clockwise in top-down XZ view) */
  rotDeg: number;
  /** Whether flipped along local X (mainly for asymmetric shapes) */
  flipped?: boolean;
  /** Paint color hex override */
  color: number;
}

export interface MosaicPuzzleDef {
  id: string;
  mode: 'mosaic';
  name: string;
  subtitle: string;
  mathTip: string;
  rotStepDeg: number;
  rewardGears: number;
  slots: MosaicSlotDef[];
}

export interface TowerSlotDef {
  id: string;
  solid: Solid3DType;
  /** Target center X on pedestal */
  x: number;
  /** Target base Y above pedestal top (0 = resting on pedestal) */
  baseY: number;
  /** Target center Z on pedestal */
  z: number;
  /** Layer index (0 = bottom, must be placed bottom-up) */
  layer: number;
  /** Optional Y rotation in degrees */
  rotYDeg?: number;
  /** Paint color hex */
  color: number;
}

export interface TowerPuzzleDef {
  id: string;
  mode: 'tower';
  name: string;
  subtitle: string;
  mathTip: string;
  rewardGears: number;
  slots: TowerSlotDef[];
}

export type PuzzleDef = MosaicPuzzleDef | TowerPuzzleDef;

export interface ToolDef {
  id: ToolId;
  name: string;
  description: string;
  cost: number;
}

export interface SaveData {
  schemaVersion: number;
  gears: number;
  completedIds: string[];
  unlockedTools: ToolId[];
  activeTools: Record<ToolId, boolean>;
  currentPuzzleId: string;
  muted: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen | 'gameover';
  score: number;
  lives: number;
  gears: number;
  puzzleId: string;
  mode: PuzzleMode;
  placedCount: number;
  totalCount: number;
  completedCount: number;
  player: { x: number; y: number; z: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectPuzzle(puzzleId: string): void;
  solveCurrent(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T>(key: string, fallback?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete?(key: string): Promise<void>;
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
