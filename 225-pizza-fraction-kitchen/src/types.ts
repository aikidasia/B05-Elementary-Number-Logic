export type PanShape = 'round' | 'rect';

export type PizzaTextureKey =
  | 'pizza_margherita_round'
  | 'pizza_pepperoni_round'
  | 'pizza_veggie_rect'
  | 'pizza_pepperoni_rect';

export type GameScreen = 'title' | 'playing' | 'gameover' | 'victory';

export type KitchenPhase = 'cutting' | 'serving' | 'cleanup' | 'transition';

export type CutOrientation = 'vertical' | 'horizontal';

export interface OrderSpec {
  id: number;
  title: string;
  shape: PanShape;
  texture: PizzaTextureKey;
  numerator: number;
  denominator: number;
  hint: string;
}

export interface RoundSliceGeo {
  index: number;
  startAngle: number; // radians in [0, 2*PI)
  endAngle: number;   // radians > startAngle
  span: number;       // radians
  areaRatio: number;  // fraction of total pie area (0..1)
  midAngle: number;
}

export interface RectSliceGeo {
  index: number;
  x0: number; // normalized 0..1
  y0: number; // normalized 0..1
  x1: number; // normalized 0..1
  y1: number; // normalized 0..1
  areaRatio: number;
}

export interface FairnessEvaluation {
  sliceCount: number;
  areas: number[];
  minArea: number;
  maxArea: number;
  isEqualArea: boolean;
  isPristine: boolean;
  matchesDenominator: boolean;
  unequalIndices: number[];
  message: string;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  phase: KitchenPhase;
  score: number;
  lives: number;
  patience: number;
  maxPatience: number;
  orderIndex: number;
  totalOrders: number;
  streak: number;
  pristineCount: number;
  servedSlices: number;
  targetNumerator: number;
  targetDenominator: number;
  cutCount: number;
  player: {
    x: number;
    y: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  placeDemoFairCuts(): void;
  serveDemoExact(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
