export type GameScreen = 'title' | 'playing' | 'gameover';

export type ChallengeKind =
  | 'match_5min'
  | 'match_exact'
  | 'elapsed_forward'
  | 'elapsed_backward'
  | 'dual_sync';

export interface ClockTask {
  stationName: string;
  initialMinutes: number; // 0..719
  targetMinutes: number;  // 0..719
  promptLabel: string;    // e.g. "SET TO 03:15" or "ARRIVAL (+1h 35m)"
}

export interface TrainChallenge {
  id: number;
  trainName: string;
  routeLabel: string;
  kind: ChallengeKind;
  badgeText: string;
  headline: string;
  subline: string;
  clocks: ClockTask[];
  isDual: boolean;
}

export interface SaveData {
  bestScore: number;
  bestTrains: number;
  muted: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  patience: number;
  maxPatience: number;
  timeRemaining: number;
  trainIndex: number;
  totalTrains: number;
  streak: number;
  peekEnabled: boolean;
  clockTimes: number[];
  targetTimes: number[];
  player: {
    x: number;
    y: number;
    rank: string;
  };
  [key: string]: unknown;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame?: () => void;
  setClockTime?: (clockIndex: number, totalMinutes: number) => void;
  dispatch?: () => void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        getItem?(key: string): Promise<string | null> | string | null;
        setItem?(key: string, value: string): Promise<void> | void;
      };
      gamepad?: {
        setControls?(controls: unknown): void;
      };
    };
  }
}
