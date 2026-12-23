export type GameScreen = 'title' | 'playing' | 'gameover';

export type RoundPhase =
  | 'setup'
  | 'hammering'
  | 'walking_success'
  | 'walking_fail'
  | 'bouncing'
  | 'celebrating';

export interface LevelDef {
  id: number;
  numerator: number;
  denominator: number;
  maxWhole: 1 | 2;
  actTitle: string;
  unlocksPoleId?: string;
}

export interface BalancePoleDef {
  id: string;
  name: string;
  description: string;
  primaryColor: number;
  glowColor: number;
  tipColor: number;
  cssGradient: string;
  swatchHex: string;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestStreak: number;
  highestLevel: number;
  unlockedPoles: string[];
  equippedPoleId: string;
}

export interface GameHandleState {
  screen: GameScreen;
  score: number;
  streak: number;
  level: number;
  maxWhole: 1 | 2;
  target: { numerator: number; denominator: number };
  partitionsPerWhole: number;
  pegTick: number;
  phase: RoundPhase;
  equippedPole: string;
  unlockedPoles: string[];
  lives: number;
  player: { x: number; y: number };
  lastFeedback: string;
}

export interface GameHandle {
  state: GameHandleState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  setPartitions(n: number): void;
  setPegTick(tick: number): void;
  triggerWalk(): void;
  startGame(): void;
  nextLevel(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
