export type ComparisonSymbol = '<' | '>' | '=';

export type ScreenMode = 'title' | 'playing' | 'gameover';

export type RoundMode = 'compare' | 'equalize';

export interface HatDefinition {
  id: string;
  name: string;
  frame: number; // -1 for none, 0..3 for circus_hats_4x1 frames
  cost: number;
  description: string;
  offsetYBear: number;
  offsetYRingmaster: number;
  scaleBear: number;
  scaleRingmaster: number;
}

export interface SaveData {
  schemaVersion: number;
  tickets: number;
  highScore: number;
  bestStreak: number;
  unlockedHats: string[];
  equippedHat: string;
  roundsSolved: number;
}

export interface RoundChallenge {
  roundNumber: number;
  leftCount: number;
  rightCount: number;
  mode: RoundMode;
  timeLimit: number;
}

export interface DoveQuestion {
  left: number;
  right: number;
  answer: ComparisonSymbol;
  reward: number;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  lives: number;
  tickets: number;
  streak: number;
  round: number;
  leftCount: number;
  rightCount: number;
  roundMode: RoundMode;
  beamAngleDeg: number;
  locked: boolean;
  equippedHat: string;
  hatShopOpen: boolean;
  doveModalOpen: boolean;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  submitWedge(symbol: ComparisonSymbol): void;
  adjustBears(side: 'left' | 'right', delta: 1 | -1): void;
  spawnDoveNow(): void;
  spawnBallNow(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
