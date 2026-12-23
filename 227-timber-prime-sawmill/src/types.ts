export type ScreenName = 'title' | 'playing' | 'gameover';

export interface FactorPairOption {
  a: number;
  b: number;
  isValid: boolean;
}

export type LogNodeStatus = 'ready' | 'in_gantry' | 'split' | 'stamped_prime';

export interface LogNode {
  id: number;
  value: number;
  isPrime: boolean;
  isKnotty: boolean;
  depth: number;
  parentId: number | null;
  childrenIds: [number, number] | null;
  status: LogNodeStatus;
  /** Computed layout coordinates in viewport pixels */
  x: number;
  y: number;
}

export interface ShiftConfig {
  shiftNumber: number;
  title: string;
  logs: number[];
}

export interface SaveData {
  bestScore: number;
  highestShift: number;
  totalPrimesStamped: number;
}

export interface GameStateSnapshot {
  screen: ScreenName;
  score: number;
  bestScore: number;
  lives: number;
  maxLives: number;
  combo: number;
  multiplier: number;
  shiftNumber: number;
  logIndex: number;
  logsInShift: number;
  currentRootValue: number;
  jammed: boolean;
  activeGantryNodeId: number | null;
  activeOptions: FactorPairOption[];
  primesCollectedInShift: number;
  treesCompleted: number;
  conveyorSpeed: number;
  player: {
    x: number;
    y: number;
    state: string;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startPlay?(): void;
  loadNextReadyLog?(): boolean;
  selectOption?(index: number): boolean;
  pullLever?(): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
