export type RoundingPlace = 10 | 100 | 1000;

export type ScreenMode = 'title' | 'playing' | 'gameover';

export type RoundPhase =
  | 'ready'
  | 'dragging'
  | 'rolling'
  | 'pumping'
  | 'launching'
  | 'success'
  | 'dispatcher'
  | 'gameover';

export type LaunchOutcome = 'none' | 'success' | 'sputter' | 'overshoot';

export interface Mission {
  index: number;
  place: RoundingPlace;
  rawValue: number;
  lower: number;
  midpoint: number;
  upper: number;
  correct: number;
  isExactMidpoint: boolean;
  label: string;
}

export interface DispatcherFeedback {
  outcome: 'sputter' | 'overshoot';
  badge: string;
  quote: string;
  formula: string;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestPerfectSnaps: number;
  toursCompleted: number;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  phase: RoundPhase;
  score: number;
  highScore: number;
  lives: number;
  streak: number;
  missionIndex: number;
  totalMissions: number;
  orbitsHit: number;
  perfectSnaps: number;
  zoom: number;
  placedValue: number | null;
  lastOutcome: LaunchOutcome;
  mission: Mission | null;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startTour(): void;
  placeAndDrop(rawOrTargetValue: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
