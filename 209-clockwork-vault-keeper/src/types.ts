export type ScreenState = 'title' | 'playing' | 'gameover';

export type OrderType = 'deposit' | 'withdrawal';

export type BlockType = 'hundred' | 'ten' | 'one';

export interface BlockCounts {
  hundreds: number;
  tens: number;
  ones: number;
}

export interface Order {
  id: number;
  type: OrderType;
  target: number;
  customerName: string;
  customerTitle: string;
  prompt: string;
  subHint: string;
  initialBlocks: BlockCounts;
  requireCanonical: boolean;
}

export interface OrderEvaluation {
  valid: boolean;
  total: number;
  isCanonical: boolean;
  reason: 'ok' | 'wrong_total_low' | 'wrong_total_high' | 'not_canonical_ones' | 'not_canonical_tens';
  hint: string;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  round: number;
  totalRounds: number;
  streak: number;
  order: Order;
  counts: BlockCounts;
  tableTotal: number;
  isCanonical: boolean;
  lockedTimer: number;
  celebrateTimer: number;
  impatientCustomer: boolean;
  feedbackText: string;
  player: {
    x: number;
    y: number;
    z: number;
    selectedTray: BlockType | null;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  addBlock(type: BlockType): void;
  removeBlock(type: BlockType): void;
  bundle(from: 'one' | 'ten'): boolean;
  breakApart(from: 'ten' | 'hundred'): boolean;
  submitOrder(): boolean;
  nextRound(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
