export type GameScreen = 'title' | 'playing' | 'gameover';
export type RoundPhase = 'slice' | 'combine' | 'surge';
export type SplitOrientation = 'vertical' | 'horizontal';
export type SlotId = 'a' | 'b' | 'total';

export interface CellCoord {
  r: number;
  c: number;
}

export interface RoofLevel {
  id: number;
  name: string;
  rows: number;
  cols: number;
  overloadedCells: CellCoord[];
  timeLimitSec: number; // 0 means untimed intro roof
}

export interface SplitConfig {
  orientation: SplitOrientation;
  cutIndex: number; // 1..cols-1 for vertical, 1..rows-1 for horizontal
  aRows: number;
  aCols: number;
  bRows: number;
  bCols: number;
  aProduct: number;
  bProduct: number;
  totalProduct: number;
  precisionMultiplier: number;
  precisionLabel: string;
  isFriendly: boolean;
}

export interface SurgeSummary {
  pointsEarned: number;
  basePoints: number;
  precisionMultiplier: number;
  precisionLabel: string;
  chainMultiplier: number;
  speedBonus: number;
  equationText: string;
  isFinalRoof: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  phase: RoundPhase;
  score: number;
  bestScore: number;
  lives: number;
  roundIndex: number;
  totalRounds: number;
  chain: number;
  bestChain: number;
  friendlySplits: number;
  roofsPowered: number;
  timeRemaining: number;
  timeLimit: number;
  rows: number;
  cols: number;
  split: SplitConfig;
  activeSlot: SlotId;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startShift(): void;
  lockSlice(): void;
  submitCombiner(a: number, b: number, total: number): boolean;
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
        setControls?(config: unknown): void;
      };
    };
  }
}
