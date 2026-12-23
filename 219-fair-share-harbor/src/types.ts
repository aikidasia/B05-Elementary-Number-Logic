export type RoundMode = 'equal_groups' | 'capacity_fill';

export type PaintJobId = 'classic' | 'sunburst' | 'mint' | 'cobalt' | 'berry';

export interface PaintJobDef {
  id: PaintJobId;
  name: string;
  cost: number;
  tint: number;
  swatchHex: string;
  pennantHex: number;
  description: string;
}

export interface PierTierDef {
  tier: number;
  name: string;
  cost: number;
  maxBoats: number;
  maxBarrels: number;
  coinBonus: number;
  description: string;
}

export interface RoundConfig {
  roundNumber: number;
  mode: RoundMode;
  totalBarrels: number;
  /** Number of moored tugboats waiting at the pier */
  boatCount: number;
  /** Used in capacity_fill mode: exact capacity each filled boat must hold */
  boatCapacity: number;
  /** Expected quotient (barrels per boat in equal_groups, or full boats in capacity_fill) */
  expectedQuotient: number;
  /** Expected remainder on Overflow Pier */
  expectedRemainder: number;
  /** Whether a slippery-deck wave can occur during this round */
  allowSlipperyDeck: boolean;
}

export interface SaveData {
  schemaVersion: number;
  coins: number;
  roundsCompleted: number;
  streak: number;
  pierTier: number;
  unlockedPaints: PaintJobId[];
  equippedPaint: PaintJobId;
  seabirdsFed: number;
  luckyBoostActive: boolean;
}

export interface RoundEvaluation {
  success: boolean;
  reason: 'ok' | 'dock_not_empty' | 'uneven_boats' | 'wrong_remainder' | 'partial_capacity' | 'over_capacity';
  equationText: string;
  headline: string;
  explanation: string;
  capsizeIndices: number[];
  coinsEarned: number;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  coins: number;
  round: number;
  mode: RoundMode;
  totalBarrels: number;
  boatCount: number;
  boatCapacity: number;
  dockBarrels: number;
  overflowBarrels: number;
  boatLoads: number[];
  carriedCount: number;
  batchSize: number;
  pierTier: number;
  equippedPaint: PaintJobId;
  slipperyActive: boolean;
  lastOutcome: 'none' | 'success' | 'capsize';
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  setSail(): void;
  resetRound(): void;
  openShop(): void;
  closeShop(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
