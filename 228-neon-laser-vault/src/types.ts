export type Frequency = 2 | 3 | 4 | 5 | 6 | 9 | 10;

export interface EmitterMeta {
  freq: Frequency;
  label: string;
  colorHex: string;
  colorNum: number;
  ruleHint: string;
}

export const EMITTER_META: Record<Frequency, EmitterMeta> = {
  2: {
    freq: 2,
    label: '×2',
    colorHex: '#38e8ff',
    colorNum: 0x38e8ff,
    ruleHint: 'Even numbers (ends in 0, 2, 4, 6, 8)',
  },
  3: {
    freq: 3,
    label: '×3',
    colorHex: '#ff3cac',
    colorNum: 0xff3cac,
    ruleHint: 'Digit sum is divisible by 3',
  },
  4: {
    freq: 4,
    label: '×4',
    colorHex: '#a78bfa',
    colorNum: 0xa78bfa,
    ruleHint: 'Divisible by 4 (half is even)',
  },
  5: {
    freq: 5,
    label: '×5',
    colorHex: '#ffd166',
    colorNum: 0xffd166,
    ruleHint: 'Ends in 0 or 5',
  },
  6: {
    freq: 6,
    label: '×6',
    colorHex: '#38f29c',
    colorNum: 0x38f29c,
    ruleHint: 'Divisible by BOTH 2 and 3',
  },
  9: {
    freq: 9,
    label: '×9',
    colorHex: '#ff8a3d',
    colorNum: 0xff8a3d,
    ruleHint: 'Digit sum is divisible by 9',
  },
  10: {
    freq: 10,
    label: '×10',
    colorHex: '#5eead4',
    colorNum: 0x5eead4,
    ruleHint: 'Ends in 0',
  },
};

export interface LevelConfig {
  id: number;
  name: string;
  subtitle: string;
  availableEmitters: Frequency[];
  initialEmitters: Frequency[];
  startNumber: number;
  exitNumber: number;
  jewelNumbers: number[];
  gapNumbers: number[];
  initialDrones: number;
  droneSpeed: number; // tiles per second
  gadgets: {
    jammer: number;
    prism: number;
    scanner: number;
  };
}

export type GameScreen = 'title' | 'playing' | 'levelclear' | 'gameover' | 'victory';

export interface PlayerSnapshot {
  col: number;
  row: number;
  tileNumber: number;
  x: number;
  y: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  highScore: number;
  lives: number;
  level: number;
  totalLevels: number;
  jewelsCollected: number;
  jewelsTotal: number;
  activeEmitters: Frequency[];
  shiftTimer: number;
  droneCount: number;
  jammerRemaining: number;
  scannerRemaining: number;
  player: PlayerSnapshot;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  restartLevel(): void;
  toggleEmitter(freq: Frequency): void;
  useGadget(gadget: 'jammer' | 'prism' | 'scanner'): boolean;
  stepDirection(dc: number, dr: number): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
