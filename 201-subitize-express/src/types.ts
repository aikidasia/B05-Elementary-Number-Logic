export type SubitizePatternType = 'dots' | 'tenframe' | 'fingers';

export type GameScreen = 'title' | 'playing' | 'gameover';

export type PlaySubState = 'running' | 'replay' | 'departing';

export interface LevelConfig {
  level: number;
  name: string;
  minNum: number;
  maxNum: number;
  targetCrates: number;
  beltSpeed: number; // fraction of belt width per second
  spawnInterval: number; // seconds between crates
  maxOnBelt: number;
  patterns: SubitizePatternType[];
  rainbowChance: number;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestLevel: number;
  bestStreak: number;
  muted: boolean;
}

export interface DecompositionInfo {
  value: number;
  topRow: number;
  bottomRow: number;
  equationText: string;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  subState: PlaySubState;
  score: number;
  highScore: number;
  level: number;
  levelName: string;
  lives: number;
  maxLives: number;
  streak: number;
  maxStreak: number;
  accuracy: number;
  cratesLoaded: number;
  cratesTarget: number;
  activeCrateValue: number | null;
  activeCratePattern: SubitizePatternType | null;
  activeCrateRainbow: boolean;
  muted: boolean;
  player: {
    x: number;
    y: number;
    pose: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  routeToCar(carNumber: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T>;
        set(key: string, value: unknown): Promise<void>;
        delete?(key: string): Promise<void>;
        onAutoSave?(
          collector: () => Record<string, unknown>,
          options?: { intervalMs?: number }
        ): () => void;
      };
      gamepad?: {
        setControls?(config: unknown): void;
        hide?(): void;
      };
    };
  }
}
