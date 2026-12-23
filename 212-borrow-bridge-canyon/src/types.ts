export type DifficultyMode = 'standard' | 'zeros' | 'relaxed';

export type ScreenName = 'title' | 'playing' | 'gameover';

export interface SubtractionOrder {
  id: number;
  minuend: number;
  subtrahend: number;
  difference: number;
  priority: boolean;
  label: string;
  tier: 1 | 2 | 3;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  totalOrdersDispatched: number;
  bestStreak: number;
  muted: boolean;
}

export interface ShiftStats {
  score: number;
  ordersCompleted: number;
  totalOrders: number;
  starsEarned: number;
  maxStars: number;
  bestStreak: number;
  borrowsPerformed: number;
  mistakes: number;
  mode: DifficultyMode;
  isNewHighScore: boolean;
}

export interface GameHandleState {
  screen: ScreenName;
  score: number;
  lives: number;
  orderIndex: number;
  totalOrders: number;
  activeCol: number;
  topDigits: [number, number, number];
  bottomDigits: [number, number, number];
  answerDigits: [number | null, number | null, number | null];
  lockedCols: [boolean, boolean, boolean];
  gustActive: boolean;
  streak: number;
  magnetCharges: number;
  chuteCharges: number;
  mode: DifficultyMode;
  player: {
    x: number;
    y: number;
    score: number;
    streak: number;
  };
  [key: string]: unknown;
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startShift?(mode?: DifficultyMode): void;
  unpackColumn?(sourceCol: 0 | 1): boolean;
  setAnswerDigit?(col: 0 | 1 | 2, value: number): void;
  lockActiveColumn?(): boolean;
  useMagnet?(): boolean;
  useRollerChute?(): boolean;
  steadyGust?(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        clear(): Promise<void>;
        keys(): Promise<string[]>;
        onAutoSave(
          callback: (reason: string) => Record<string, unknown> | unknown | void,
          options?: { intervalMs?: number; key?: string }
        ): () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
        hide?: () => void;
      };
    };
  }
}
