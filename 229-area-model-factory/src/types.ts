export type GameScreen = 'title' | 'playing' | 'gameover';

export type AssemblyPhase = 'rails' | 'boxes' | 'welding' | 'summing' | 'launching';

export type RailSlotId = 'topTens' | 'topOnes' | 'leftTens' | 'leftOnes';
export type BoxSlotId = 'tt' | 'ot' | 'to' | 'oo';
export type ActiveSlotId = RailSlotId | BoxSlotId | 'sum';

export type PowerUpType = 'overclock' | 'magnet' | 'shield';

export interface MultiplicationOrder {
  orderNumber: number;
  factorA: number; // Top rail (2-digit)
  factorB: number; // Left rail (2-digit)
  topTens: number;
  topOnes: number;
  leftTens: number;
  leftOnes: number;
  partials: Record<BoxSlotId, number>;
  total: number;
}

export interface BeltJamState {
  active: boolean;
  progress: number; // 0 to 100
  timeLeft: number; // seconds until overheat
  maxTime: number;
}

export interface PowerUpInventory {
  overclock: number;
  magnet: number;
  shield: number;
}

export interface ActiveBuffs {
  overclockCratesLeft: number;
  shieldActive: boolean;
}

export interface FactorySnapshot {
  screen: GameScreen;
  score: number;
  bestScore: number;
  lives: number;
  maxLives: number;
  streak: number;
  maxStreak: number;
  cratesShipped: number;
  phase: AssemblyPhase;
  order: MultiplicationOrder;
  activeSlot: ActiveSlotId;
  inputBuffer: string;
  railValues: Record<RailSlotId, number | null>;
  railLocked: Record<RailSlotId, boolean>;
  boxValues: Record<BoxSlotId, number | null>;
  mismatchedBoxes: BoxSlotId[];
  jam: BeltJamState;
  powerUps: PowerUpInventory;
  buffs: ActiveBuffs;
  coachMessage: string;
  coachTone: 'info' | 'warn' | 'success';
  player: { x: number; y: number };
}

export interface GameHandle {
  state: FactorySnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  triggerJamForTest(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
