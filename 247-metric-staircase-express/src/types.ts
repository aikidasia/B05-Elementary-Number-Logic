export type UnitCategory = 'length' | 'mass' | 'capacity';

export interface MetricStepDef {
  index: number; // 0 (kilo) to 6 (milli)
  symbol: string; // 'k', 'h', 'da', 'base', 'd', 'c', 'm'
  prefix: string; // 'kilo-', 'hecto-', 'deka-', 'base', 'deci-', 'centi-', 'milli-'
  power: number; // +3 down to -3
  accentHex: number;
  accentCss: string;
}

/**
 * Exact base-10 value: mantissa * 10^exp (e.g. 4.5 => mantissa=45, exp=-1)
 * Avoids floating-point drift on repeated x10 / /10 shifts.
 */
export interface DecimalValue {
  mantissa: number; // positive integer (normalized without trailing zeros unless 0)
  exp: number; // base-10 exponent
}

export interface MetricProblem {
  category: UnitCategory;
  startTier: number; // 0..6
  targetTier: number; // 0..6
  startValue: DecimalValue;
}

export interface BatchConfig {
  id: number;
  name: string;
  subtitle: string;
  categoryLabel: string;
  droneCount: number;
  droneSpeed: number;
  problems: MetricProblem[];
}

export interface ResyncPromptData {
  startDisplay: string;
  currentUnit: string;
  stepsDelta: number; // positive = down (x10), negative = up (/10)
  correctDisplay: string;
  choices: { label: string; isCorrect: boolean }[];
}

export interface HudSnapshot {
  screen: 'title' | 'playing' | 'summary' | 'gameover';
  batchIndex: number;
  totalBatches: number;
  batchName: string;
  parcelIndex: number;
  parcelsInBatch: number;
  score: number;
  highScore: number;
  streak: number;
  multiplier: number;
  missionText: string;
  missionCategory: string;
  carrying: boolean;
  atTargetTier: boolean;
  glitched: boolean;
  autoScanners: number;
  currentTier: number;
  targetTier: number;
}

export interface SummarySnapshot {
  batchIndex: number;
  totalBatches: number;
  batchName: string;
  isFinalVictory: boolean;
  score: number;
  highScore: number;
  accuracy: number;
  parcelsCleared: number;
}

export interface GameHandle {
  state: {
    screen: 'title' | 'playing' | 'summary' | 'gameover';
    score: number;
    highScore: number;
    lives: number;
    batchIndex: number;
    parcelIndex: number;
    streak: number;
    currentTier: number;
    targetTier: number;
    carrying: boolean;
    glitched: boolean;
    autoScanners: number;
    player: { x: number; y: number; tier: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  nextBatch(): void;
  moveToTier(tier: number): void;
  triggerAction(): void;
  triggerAutoScan(): void;
  submitResync(isCorrect: boolean): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
