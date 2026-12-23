export type ScreenMode = 'title' | 'playing' | 'level_complete' | 'gameover';

export interface LevelDef {
  id: number;
  herbName: string;
  herbAccent: string;
  vNum: number; // First fraction numerator (vertical herb columns)
  vDen: number; // First fraction denominator (vertical divisions)
  hNum: number; // Second fraction numerator (horizontal water rows)
  hDen: number; // Second fraction denominator (horizontal divisions)
  promptVerb: 'water' | 'harvest';
  tip: string;
}

export interface GridState {
  vDen: number;
  vNum: number;
  hDen: number;
  hNum: number;
  predNum: number;
  predDen: number;
}

export interface ValidationResult {
  ok: boolean;
  verticalOk: boolean;
  horizontalOk: boolean;
  productOk: boolean;
  exactAreaMatch: boolean;
  simplifiedMatch: boolean;
  expectedNum: number;
  expectedDen: number;
  reducedNum: number;
  reducedDen: number;
  message: string;
}

export interface PersistedProgress {
  bestScore: number;
  highestLevel: number;
}

export interface GameRuntimeState {
  screen: ScreenMode;
  score: number;
  lives: number;
  levelIndex: number;
  totalLevels: number;
  streak: number;
  totalStars: number;
  attemptsThisLevel: number;
  sprinklersActive: boolean;
  muted: boolean;
  grid: GridState;
  target: {
    herbName: string;
    vNum: number;
    vDen: number;
    hNum: number;
    hDen: number;
  };
  player: {
    x: number;
    y: number;
  };
}

export interface GameHandle {
  state: GameRuntimeState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  setGrid(partial: Partial<GridState>): void;
  activateSprinklers(): ValidationResult;
  nextLevel(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
