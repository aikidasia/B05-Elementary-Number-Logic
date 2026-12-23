export type Operation = '+' | '-';

export type GameScreen = 'title' | 'playing' | 'gameover';

export interface Fraction {
  num: number;
  den: number;
}

export interface ForgeOrder {
  id: number;
  title: string;
  a: Fraction;
  b: Fraction;
  op: Operation;
  hint?: string;
}

export interface BarState {
  baseNum: number;
  baseDen: number;
  multiplier: number;
  num: number;
  den: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  level: number;
  totalLevels: number;
  endless: boolean;
  streak: number;
  bestStreak: number;
  lcdHits: number;
  ordersForged: number;
  operation: Operation;
  barA: BarState;
  barB: BarState;
  denominatorsMatch: boolean;
  forged: boolean;
  muted: boolean;
  lastFeedback: string;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  start(): void;
  sliceA(delta: number): void;
  sliceB(delta: number): void;
  forge(): void;
  nextOrder(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
