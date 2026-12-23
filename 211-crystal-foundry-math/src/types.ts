export type ColumnIndex = 0 | 1 | 2; // 0 = Hundreds, 1 = Tens, 2 = Ones

export type ScreenMode = 'title' | 'playing' | 'gameover';

export type PressureShift = 'none' | 'surge' | 'flicker';

export interface OrderProblem {
  id: number;
  a: number;
  b: number;
  sum: number;
  digitsA: [number, number, number]; // [hundreds, tens, ones]
  digitsB: [number, number, number]; // [hundreds, tens, ones]
  label: string;
}

export interface ColumnState {
  index: ColumnIndex;
  name: 'HUNDREDS' | 'TENS' | 'ONES';
  shortName: '100s' | '10s' | '1s';
  placeValue: 100 | 10 | 1;
  poured: boolean;
  count: number;
  isOverheating: boolean;
  overheatTimer: number;
  overheatMax: number;
  jammedTaps: number;
  ignitionFlash: number;
}

export interface SlagSpillState {
  id: number;
  xNorm: number; // 0..1 across play area
  yNorm: number; // 0..1 vertical deck offset
  tapsLeft: number;
}

export interface FoundryStats {
  highScore: number;
  bestStreak: number;
  ordersForged: number;
}

export interface GamePublicState {
  screen: ScreenMode;
  score: number;
  lives: number;
  stability: number;
  streak: number;
  orderNumber: number;
  targetA: number;
  targetB: number;
  targetSum: number;
  columns: {
    name: string;
    poured: boolean;
    count: number;
    overheating: boolean;
    overheatTimer: number;
    jammedTaps: number;
  }[];
  slagCount: number;
  pressureShift: PressureShift;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GamePublicState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame?: () => void;
  pourColumn?: (colIndex: ColumnIndex) => boolean;
  pullCarry?: (fromColIndex: 1 | 2) => boolean;
  forgeIngot?: () => boolean;
  cleanAllSlag?: () => void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
