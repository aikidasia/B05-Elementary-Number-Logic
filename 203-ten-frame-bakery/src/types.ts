export type GameScreen = 'title' | 'playing' | 'gameover';

export type BakerPose = 'idle' | 'cheer' | 'surprised' | 'breathe';

export interface ClusterChoice {
  id: number;
  count: number;
  flavor: number; // 0..3 index into muffins_sheet_4x1
  used: boolean;
}

export interface CustomerOrder {
  customerFrame: number; // 0..3 index into customers_sheet_4x1
  customerName: string;
  initialFilled: number; // 1..9
  currentFilled: number; // 1..10
  muffinFlavors: number[]; // length 10, -1 if empty, 0..3 if filled
  patience: number; // 0..100
  maxPatience: number;
  patienceDrainPerSec: number;
  breathsTaken: number;
}

export interface SaveData {
  schemaVersion: number;
  bestScore: number;
  bestOrders: number;
  muted: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  bestScore: number;
  ordersCompleted: number;
  lives: number;
  maxLives: number;
  streak: number;
  trayFilled: number;
  trayNeeded: number;
  patience: number;
  ovenUnlocked: boolean;
  clusters: number[];
  player: {
    x: number;
    y: number;
    pose: BakerPose;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame?: () => void;
  placeClusterIndex?: (index: number) => void;
  triggerDeepBreath?: () => void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        onAutoSave?(
          callback: (reason: string) => Record<string, unknown> | void,
          options?: { intervalMs?: number; key?: string }
        ): () => void;
      };
      gamepad?: {
        setControls?: (config: unknown) => void;
      };
    };
  }
}
