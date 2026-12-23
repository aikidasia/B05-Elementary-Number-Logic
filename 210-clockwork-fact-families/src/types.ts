export type GameScreen = 'title' | 'playing' | 'gameover';
export type PuzzlePhase = 'triad' | 'equations' | 'solved';
export type DriveOperator = '+' | '-';
export type SlotRole = 'whole' | 'left' | 'right';

export interface PuzzleLevel {
  id: number;
  title: string;
  tier: 'Within 10' | 'Within 20';
  target: { a: number; b: number; c: number };
  tray: number[];
  ornamentFrame: number;
  ornamentName: string;
}

export interface TriadSlots {
  whole: number | null;
  left: number | null;
  right: number | null;
}

export interface EquationDef {
  op: DriveOperator;
  left: number;
  right: number;
  result: number;
  key: string;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  unlockedOrnaments: number[];
  highestLevelCleared: number;
}

export interface GamePublicState {
  screen: GameScreen;
  phase: PuzzlePhase;
  levelIndex: number;
  levelCount: number;
  score: number;
  highScore: number;
  multiplier: number;
  lives: number;
  ornamentsCount: number;
  triad: TriadSlots;
  activeOperator: DriveOperator;
  solvedEquations: string[];
  builderNumbers: number[];
  frictionCount: number;
  muted: boolean;
  player: {
    name: string;
    selectedTrayIndex: number | null;
  };
}

export interface GameHandle {
  state: GamePublicState;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  placeGear(role: SlotRole, value: number): void;
  setOperator(op: DriveOperator): void;
  pickEquationNumber(value: number): void;
  nextLevel(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
