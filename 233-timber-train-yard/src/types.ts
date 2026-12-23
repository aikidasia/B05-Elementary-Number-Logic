export type GameScreen = 'title' | 'playing' | 'victory' | 'gameover';

export type ManifestMode = 'pack' | 'unpack';

export type WeatherType = 'clear' | 'wind' | 'frost' | 'dusk' | 'storm';

export type SpecialCarType = 'standard' | 'express' | 'antique' | 'oversized';

export interface ShiftStep {
  mode: ManifestMode;
  numerator: number;
  denominator: number;
  extraDockPlanks?: number;
  label: string;
}

export interface ShiftConfig {
  id: number;
  name: string;
  weather: WeatherType;
  special: SpecialCarType;
  weatherLabel: string;
  timeLimitSeconds?: number;
  requireBalancedOrder?: boolean;
  steps: ShiftStep[];
}

export interface MixedFraction {
  whole: number;
  rem: number;
  denom: number;
}

export interface YardSnapshot {
  screen: GameScreen;
  score: number;
  highScore: number;
  lives: number;
  shiftIndex: number;
  shiftTotal: number;
  shiftName: string;
  stepIndex: number;
  stepTotal: number;
  mode: ManifestMode;
  weather: WeatherType;
  special: SpecialCarType;
  targetNum: number;
  targetDenom: number;
  trainPlanks: number;
  dockPlanks: number;
  carCounts: number[];
  isExactMatch: boolean;
  lampsOn: boolean;
  timeRemaining: number | null;
  player: { x: number; y: number };
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestShift: number;
}

export interface GameHandle {
  state: YardSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  pullSignal(): void;
  toggleLamps(): void;
  loadOnePlank(): boolean;
  unloadOnePlank(): boolean;
  solveStepForTest(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
