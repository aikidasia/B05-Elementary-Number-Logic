export type CalibrationMode = 'ascending' | 'rounding';
export type GameModeChoice = 'career' | 'ascending' | 'rounding';
export type ZoomLevel = 0 | 1 | 2 | 3; // 0: Wholes, 1: Tenths, 2: Hundredths, 3: Thousandths
export type RoundingTarget = 'tenth' | 'hundredth';
export type GameScreen = 'title' | 'playing' | 'gameover';

export interface UpgradeState {
  precisionLoupe: boolean;
  thermalStabilizer: boolean;
  chronometerMainspring: boolean;
}

export interface VaultSaveData {
  schemaVersion: number;
  highScore: number;
  bestStage: number;
  tokens: number;
  upgrades: UpgradeState;
  totalCalibrations: number;
}

export interface SpringComponent {
  id: string;
  /** Integer value in thousandths (e.g. 2405 represents 2.405) */
  baseThousandths: number;
  /** Current integer value in thousandths including thermal drift */
  currentThousandths: number;
  /** How many decimal places to display (1, 2, or 3) unless drifted */
  displayDecimals: number;
  spriteKey: 'brass_gear' | 'steel_gear' | 'balance_spring';
  /** Index in the Escapement Rack (null if still in component tray) */
  slotIndex: number | null;
  drifting: boolean;
  driftDirection: 1 | -1;
  driftProgress: number;
  locked: boolean;
}

export interface AscendingPuzzle {
  mode: 'ascending';
  stage: number;
  promptTitle: string;
  promptHint: string;
  /** Anchor whole number range (e.g. 2 means 2.000..3.000) */
  focusWhole: number;
  recommendedZoom: ZoomLevel;
  springs: SpringComponent[];
}

export interface RoundingPuzzle {
  mode: 'rounding';
  stage: number;
  promptTitle: string;
  promptHint: string;
  targetPlace: RoundingTarget;
  /** Integer value in thousandths */
  baseThousandths: number;
  currentThousandths: number;
  displayDecimals: number;
  /** Correct rounded benchmark in thousandths (e.g. 2500 for 2.5, 2420 for 2.42) */
  expectedBenchmarkThousandths: number;
  /** Lower and upper benchmark choices in thousandths */
  lowerBenchmarkThousandths: number;
  upperBenchmarkThousandths: number;
  focusWhole: number;
  recommendedZoom: ZoomLevel;
  drifting: boolean;
  driftDirection: 1 | -1;
  driftProgress: number;
}

export type CalibrationPuzzle = AscendingPuzzle | RoundingPuzzle;

export interface GamePublicState {
  screen: GameScreen;
  score: number;
  lives: number;
  stage: number;
  streak: number;
  maxStreak: number;
  timeLeft: number;
  tokens: number;
  runTokens: number;
  modeChoice: GameModeChoice;
  activeMode: CalibrationMode;
  zoomLevel: ZoomLevel;
  viewMin: number;
  viewMax: number;
  thermalTemp: number;
  thermalActive: boolean;
  upgrades: UpgradeState;
  player: {
    loupeZoom: ZoomLevel;
    stage: number;
    streak: number;
  };
}

export interface GameHandle {
  state: GamePublicState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(mode?: GameModeChoice): void;
  zoomIn(targetValue?: number): void;
  zoomOut(): void;
  setZoomLevel(level: ZoomLevel, anchorValue?: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
