export interface GridPoint {
  x: number;
  y: number;
}

export type VoyageKind = 'ordered-pairs' | 'two-rule-sequence';

export interface SequenceRule {
  start: GridPoint;
  dx: number;
  dy: number;
  stepsToPlot: number; // number of points including or after start
}

export interface VoyageDef {
  id: number;
  name: string;
  islandName: string;
  shapeLabel: string;
  kind: VoyageKind;
  points: GridPoint[];
  closePolygon: boolean;
  sequenceRule?: SequenceRule;
  squallCount: number;
  islandColor: number;
  bonusSalvage: number;
}

export interface UpgradeLevels {
  spyglass: number; // 0..2
  hull: number;     // 0..2
  sails: number;    // 0..2
}

export type UpgradeKey = keyof UpgradeLevels;

export type ScreenMode = 'title' | 'playing' | 'voyage-complete' | 'gameover';

export interface ToastMessage {
  text: string;
  tone: 'info' | 'success' | 'danger';
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  salvage: number;
  lives: number;
  maxLives: number;
  voyageIndex: number;
  totalVoyages: number;
  voyageName: string;
  islandName: string;
  shapeLabel: string;
  voyageKind: VoyageKind;
  points: GridPoint[];
  plottedCount: number;
  sequenceRule?: SequenceRule;
  cursor: GridPoint;
  player: {
    x: number;
    y: number;
    sailing: boolean;
  };
  islandsCharted: number;
  attempts: number;
  correctPlots: number;
  streak: number;
  upgrades: UpgradeLevels;
  squallActive: boolean;
  muted: boolean;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  dropAt(x: number, y: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
