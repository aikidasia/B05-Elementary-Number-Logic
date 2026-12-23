export type EquationFormat =
  | 'unknown_first'    // ? × B = P
  | 'unknown_second'   // A × ? = P
  | 'unknown_divisor'  // P ÷ ? = Q
  | 'unknown_quotient'; // P ÷ D = ?

export interface VelvetTheme {
  id: string;
  name: string;
  velvetDark: number;
  velvetLight: number;
  trimTint: number;
}

export interface RelicDef {
  id: string;
  name: string;
  era: string;
  textureKey: string;
  imagePath: string;
}

export interface PuzzleCase {
  caseNumber: number;
  format: EquationFormat;
  unknownAnswer: number; // 1..12 — what the dial selects
  knownFactor: number;   // 1..12 — columns per row in the visual array
  targetTotal: number;   // unknownAnswer * knownFactor
  relic: RelicDef;
  velvet: VelvetTheme;
  isMystery: boolean;
}

export interface LifetimeSave {
  schemaVersion: number;
  bestScore: number;
  bestStreak: number;
  totalUnlocked: number;
  relicCounts: Record<string, number>;
  muted: boolean;
}

export type ScreenMode = 'title' | 'playing' | 'gameover';

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  bestScore: number;
  lives: number;
  caseNumber: number;
  streak: number;
  multiplier: number;
  dialValue: number;
  lockoutRemaining: number;
  isMystery: boolean;
  relicsCollected: number;
  uniqueRelics: number;
  equation: string;
  targetAnswer: number;
  knownFactor: number;
  targetTotal: number;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setDial?(value: number): void;
  submitGuess?(): void;
  startGame?(): void;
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
        setControls?: (config: unknown) => void;
      };
    };
  }
}
