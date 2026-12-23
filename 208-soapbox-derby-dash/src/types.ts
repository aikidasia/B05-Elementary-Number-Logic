export type ChassisKey = 'car_bullet' | 'car_roadster' | 'car_rocket';

export interface RacerDef {
  id: number;
  name: string;
  shortName: string;
  colorHex: string;
  colorNum: number;
  stripeHex: string;
  chassis: ChassisKey;
}

export interface PuzzleClue {
  racerId: number;
  targetOrdinal: number; // 1-indexed (1..totalSlots)
  clueHtml: string;      // Kid-friendly clue with highlighted ordinal terms
  cluePlain: string;     // Plain text version
}

export interface AnchorPlacement {
  racerId: number;
  ordinal: number; // 1-indexed
}

export interface LevelPuzzle {
  levelIndex: number;    // 0-based
  heatNumber: number;    // 1-based display
  title: string;
  rangeLabel: string;    // e.g. "1st–5th"
  totalSlots: number;    // 5, 10, 15, or 20
  anchors: AnchorPlacement[];
  clues: PuzzleClue[];
}

export interface SaveData {
  highestLevelUnlocked: number;
  bestScores: Record<number, number>;
  muted: boolean;
}

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface GameHandleState {
  screen: GameScreen;
  score: number;
  lives: number;
  level: number;
  heatTitle: string;
  totalSlots: number;
  mistakes: number;
  placedCount: number;
  requiredCount: number;
  hintActive: boolean;
  muted: boolean;
  player: {
    selectedRacerId: number | null;
    marshalWaving: boolean;
  };
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  loadLevel(levelIndex: number): void;
  checkPhotoFinish(): void;
  autoSolveForTest(): void;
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
