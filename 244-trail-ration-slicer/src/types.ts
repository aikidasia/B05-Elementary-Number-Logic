export type OperationMode = 'whole_by_unit' | 'unit_by_whole';

export type LoafFlavor = 'honey' | 'berry' | 'maple';

export type GameScreen = 'title' | 'playing' | 'gameover';

export type OrderPhase = 'choose_mode' | 'slicing' | 'packing' | 'complete';

export interface OrderDef {
  id: number;
  crewName: string;
  loafFlavor: LoafFlavor;
  mode: OperationMode;
  /** For whole_by_unit: number of whole loaves (W). For unit_by_whole: always 1 starting unit fraction (1/startDenom). */
  wholeCount: number;
  /** For whole_by_unit: target unit fraction denominator (1/D). For unit_by_whole: starting unit fraction denominator (1/D). */
  unitDenom: number;
  /** For unit_by_whole: number of hikers sharing the leftover fraction (H). For whole_by_unit: 0. */
  hikerCount: number;
  prompt: string;
}

export interface ValidationResult {
  ok: boolean;
  equationText: string;
  explanation: string;
}

export interface SaveRecord {
  schemaVersion: number;
  highScore: number;
  bestStreak: number;
  ordersCompleted: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  phase: OrderPhase;
  score: number;
  lives: number;
  streak: number;
  bestStreak: number;
  highScore: number;
  orderIndex: number;
  totalShiftOrders: number;
  endless: boolean;
  currentOrder: OrderDef | null;
  cutsPerLoaf: number[];
  packedCount: number;
  totalSlices: number;
  ready: boolean;
  player: {
    x: number;
    y: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  chooseMode(mode: OperationMode): void;
  sliceAllOnce(): void;
  beginPacking(): void;
  packNextPiece(): void;
  resetCuts(): void;
  nextOrder(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
