export type GameScreen = 'title' | 'playing' | 'gameover';

export type TankGoalType = 'exact_denominator' | 'lowest_terms';

export interface TankSpec {
  id: string;
  label: string;
  startNumerator: number;
  startDenominator: number;
  goalType: TankGoalType;
  targetDenominator?: number;
}

export interface ArchLevel {
  id: number;
  name: string;
  skillTag: string;
  hint: string;
  reservoirNumerator: number;
  reservoirDenominator: number;
  tanks: TankSpec[];
}

export interface TankState {
  id: string;
  label: string;
  numerator: number;
  denominator: number;
  goalType: TankGoalType;
  targetDenominator?: number;
  /** Animated water level ratio [0..1] for smooth rendering */
  displayRatio: number;
  /** Last applied scaling operation for Scribe Tablet clarity */
  lastOp?: string;
}

export interface SaveData {
  schemaVersion: number;
  unlockedArch: number;
  starsByArch: Record<number, number>;
  highScore: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  levelIndex: number;
  levelCount: number;
  archName: string;
  reservoir: { numerator: number; denominator: number };
  tanks: Array<{
    id: string;
    numerator: number;
    denominator: number;
    goalType: TankGoalType;
    targetDenominator?: number;
    aligned: boolean;
    goalMet: boolean;
  }>;
  tools: {
    calipers: boolean;
    pendulum: boolean;
    tablet: boolean;
  };
  player: { x: number; y: number };
  sluiceOpen: boolean;
  overflows: number;
  unlockedArch: number;
  starsByArch: Record<number, number>;
  muted: boolean;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectLevel(index: number): void;
  pullSluice(): void;
  adjustTankNumerator(tankIndex: number, delta: number): void;
  scaleTank(tankIndex: number, op: 'mul2' | 'mul3' | 'div2' | 'div3'): void;
  toggleTool(tool: 'calipers' | 'pendulum' | 'tablet'): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
