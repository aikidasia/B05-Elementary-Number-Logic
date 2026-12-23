export interface Fraction {
  num: number;
  den: number;
}

export interface ElixirColor {
  name: string;
  bodyHex: number;
  glowHex: number;
  topHex: number;
  cssHex: string;
}

export interface FlaskData {
  id: string;
  fraction: Fraction;
  color: ElixirColor;
  slotIndex: number;
}

export interface LevelConfig {
  round: number;
  title: string;
  hint: string;
  fractions: Fraction[];
  recommendedGridDen: number;
}

export interface MismatchInfo {
  leftIndex: number;
  rightIndex: number;
  left: Fraction;
  right: Fraction;
  commonDen: number;
  leftScaled: number;
  rightScaled: number;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  round: number;
  score: number;
  blooms: number;
  lives: number;
  streak: number;
  benchmarkOn: boolean;
  benchmarkLevel: number;
  gridOn: boolean;
  gridDenominator: number;
  isTilted: boolean;
  isEvaluating: boolean;
  order: string[];
  isSorted: boolean;
  player: {
    x: number;
    y: number;
    selectedSlot: number | null;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  checkOrder(): void;
  toggleBenchmark(): void;
  toggleGrid(): void;
  stepGridDenominator(delta: number): void;
  swapSlots(a: number, b: number): void;
  sortFlasksForDebug(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
