export type GameScreen = 'title' | 'playing' | 'gameover';

export type VesselId = 'kettle' | 'gallon' | 'quart' | 'pint' | 'cup' | 'cauldron';

export type ChefMood = 'watchful' | 'happy' | 'angry';

export interface VesselConfig {
  id: VesselId;
  label: string;
  shortUnit: string;
  capacityCups: number; // Infinity for kettle
  textureKey: string;
  isSource?: boolean;
  isTarget?: boolean;
  /** Normalized glass interior rect inside texture [0..1] for dynamic broth rendering */
  liquidRect: { x: number; y: number; w: number; h: number };
  /** Etching milestone intervals in cups */
  etchings: { cups: number; label: string }[];
}

export interface VesselState {
  id: VesselId;
  cups: number;
  capacityCups: number;
  displayCups: number; // smoothly tweened fill level
  glowAlpha: number;
}

export interface RecipeOrder {
  id: number;
  dishName: string;
  expression: string;
  targetCups: number;
  tier: number;
  hint: string;
}

export interface PersistentRecords {
  highScore: number;
  bestStreak: number;
  ordersCompleted: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  highScore: number;
  lives: number;
  streak: number;
  orderNumber: number;
  timeRemaining: number;
  recipe: {
    dishName: string;
    expression: string;
    targetCups: number;
  } | null;
  vessels: Record<VesselId, { cups: number; capacity: number }>;
  selectedVessel: VesselId | null;
  chartOpen: boolean;
  player: {
    x: number;
    y: number;
    selectedVessel: VesselId | null;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  pour(from: VesselId, to: VesselId): boolean;
  emptyVessel(id: VesselId): void;
  serveOrder(): boolean;
  toggleChart(open?: boolean): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
