export type TileType = 0 | 1 | 2 | 3;

export interface TileMeta {
  id: TileType;
  name: string;
  shapeName: string;
  shortLabel: string;
  colorHex: string;
  colorInt: number;
  glowInt: number;
  frame: number;
}

export interface LevelDef {
  id: number;
  title: string;
  patternLabel: string;
  ruleType: 'repeating' | 'growing';
  coreLength: number;
  /** Full expected sequence of TileTypes across the bridge */
  sequence: TileType[];
  /** Indices (0-based) that start as empty gaps for the player to fill */
  gaps: number[];
  /** Tile types offered in the satchel for this level */
  palette: TileType[];
  /** Kid-friendly hint shown when Hint is toggled */
  hintText: string;
}

export interface SaveData {
  schemaVersion: number;
  highestUnlocked: number;
  starsPerLevel: Record<number, number>;
  bestScore: number;
  muted: boolean;
}

export type GameScreen = 'title' | 'playing' | 'testing' | 'rescue' | 'level_clear' | 'victory';

export interface GameHandleState {
  screen: GameScreen;
  level: number;
  score: number;
  stars: number;
  lives: number;
  gapsFilled: number;
  totalGaps: number;
  selectedTile: TileType;
  selectedGap: number;
  player: { x: number; y: number };
  [key: string]: unknown;
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLevel?(levelIndex: number): void;
  placeTile?(gapIndex: number, tileType: TileType): void;
  sendCaravan?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete(key: string): Promise<void>;
        onAutoSave?(cb: () => Record<string, unknown>, opts?: { intervalMs?: number }): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
      };
    };
  }
}
