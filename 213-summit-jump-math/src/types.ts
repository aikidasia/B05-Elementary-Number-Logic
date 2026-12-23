export type ScreenState = 'title' | 'playing' | 'quiz' | 'victory';

export interface IcePatch {
  from: number;
  to: number;
  slideDelta: number; // e.g., +2 or -2
}

export interface WindZone {
  from: number;
  to: number;
  magnitudes: number[]; // cycles through these on each jump from inside zone, e.g. [+2, -2]
}

export interface PortalSpec {
  at: number;
  delta: number; // teleports forward or backward by this amount
  label: string; // e.g., "+20" or "-20"
}

export interface RopeBridge {
  from: number;
  to: number;
  slideBack: number; // negative or positive displacement back to practice earlier jump
}

export interface GoatStop {
  at: number;
  question: string;
  answer: number;
  choices: number[];
}

export interface LevelConfig {
  id: number;
  name: string;
  gradeLabel: string;
  start: number;
  target: number;
  minLine: number;
  maxLine: number;
  par: number;
  allowHundreds: boolean;
  anchors: number[];
  icePatches: IcePatch[];
  windZones: WindZone[];
  portals: PortalSpec[];
  ropeBridges: RopeBridge[];
  goatStops: GoatStop[];
}

export interface JumpArcRecord {
  from: number;
  to: number;
  delta: number;
  kind: 'jump' | 'ten' | 'ice' | 'wind' | 'portal' | 'bridge';
  label: string;
  color: number;
}

export interface SaveData {
  schemaVersion: number;
  unlockedPeak: number; // 0-indexed highest unlocked peak
  bestStars: Record<number, number>; // levelId -> 1..3
  bestMoves: Record<number, number>; // levelId -> lowest moves
  muted: boolean;
  totalSummits: number;
}

export interface GameSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  levelIndex: number;
  levelName: string;
  elevation: number;
  target: number;
  moves: number;
  par: number;
  anchor: number;
  isJumping: boolean;
  player: { x: number; y: number; elevation: number };
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(levelIndex?: number): void;
  jump(delta: number): void;
  selectLevel(levelIndex: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        onAutoSave?: (
          callback: (reason: string) => Record<string, unknown> | void,
          options?: { intervalMs?: number; key?: string }
        ) => () => void;
      };
      gamepad?: {
        setControls?: (cfg: unknown) => void;
      };
    };
  }
}
