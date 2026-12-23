export type ScreenMode = 'title' | 'playing' | 'testing' | 'shop' | 'gameover' | 'victory';

export type JobOperation = '+' | '-';

export type HazardType = 'thermal' | 'vibration' | 'surge' | 'wind';

export interface StrutJob {
  id: string;
  shift: number;
  spanIndex: number;
  op: JobOperation;
  /** Initial string representation for Term A (e.g. "12.4") */
  termAStr: string;
  /** Initial string representation for Term B (e.g. "3.75") */
  termBStr: string;
  /** Initial column shift offset for Row A (-1 or +1, 0 if aligned) */
  initOffsetA: number;
  /** Initial column shift offset for Row B (-1 or +1, 0 if aligned) */
  initOffsetB: number;
  /** Optional mid-job thermal drift applied to Term A (in hundredths, e.g. +15 = +0.15 m) */
  thermalDriftHundredths?: number;
  /** Temperature shift label e.g. "+14°C" or "-10°C" */
  thermalTempLabel?: string;
  /** Reward in credits */
  baseReward: number;
}

export interface ShiftConfig {
  shiftNumber: number;
  name: string;
  subtitle: string;
  hazards: HazardType[];
  jobs: StrutJob[];
}

export interface UpgradeLevels {
  calibration: number; // 0..3 -> tolerance 0.00, 0.01, 0.02, 0.03 m
  clamps: number;      // 0..3 -> faster rail snap & auto-align
  workbench: number;   // 0..3 -> vibration damping 0%, 35%, 65%, 90%
}

export interface SaveData {
  schemaVersion: number;
  shiftIndex: number;
  credits: number;
  score: number;
  perfectWelds: number;
  upgrades: UpgradeLevels;
}

export interface TestOutcome {
  passed: boolean;
  perfect: boolean;
  playerMeters: number;
  targetMeters: number;
  diffMeters: number; // player - target (<0 short/gap, >0 long/buckle)
  earnedCredits: number;
  earnedScore: number;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  lives: number;
  credits: number;
  shift: number;
  span: number;
  perfectWelds: number;
  upgrades: UpgradeLevels;
  activeHazard: HazardType | null;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  /** Helper for deterministic verification */
  debugAlignAndSolve?: () => void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
