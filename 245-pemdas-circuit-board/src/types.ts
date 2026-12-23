export type OpSymbol = '+' | '-' | '×' | '÷';
export type OpenBracket = '(' | '[' | '{';
export type CloseBracket = ')' | ']' | '}';
export type CircuitMode = 'sequence' | 'patch';

export interface NumToken {
  type: 'num';
  id: string;
  value: number;
  spikeValues?: number[];
  spikeIndex?: number;
  isEvaluated?: boolean;
}

export interface OpToken {
  type: 'op';
  id: string;
  op: OpSymbol;
}

export interface OpenToken {
  type: 'open';
  id: string;
  bracket: OpenBracket;
}

export interface CloseToken {
  type: 'close';
  id: string;
  bracket: CloseBracket;
}

export type CircuitToken = NumToken | OpToken | OpenToken | CloseToken;

export interface LevelDef {
  id: number;
  title: string;
  subtitle: string;
  mode: CircuitMode;
  oscillatorUnlock?: number; // 0..5 index of synth oscillator layer unlocked
  oscillatorName?: string;
  /** For 'sequence' mode: raw token list */
  tokens?: CircuitToken[];
  /** For 'patch' mode: flat numbers & operators + target voltage */
  patchNumbers?: number[];
  patchOps?: OpSymbol[];
  targetVoltage?: number;
  /** Default initial parenthesis span in patch mode [openNumIdx, closeNumIdx] */
  initialParen?: [number, number];
  /** Optional spike definition for patch mode */
  patchSpike?: { numIndex: number; values: number[] };
  hint: string;
}

export interface SaveData {
  highScore: number;
  maxLevelReached: number;
  bestStreak: number;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover' | 'victory';
  score: number;
  lives: number;
  level: number;
  totalLevels: number;
  mode: CircuitMode;
  faults: number;
  cleanStreak: number;
  oscillatorsActive: number;
  targetVoltage: number | null;
  currentVoltage: number | null;
  isEndless: boolean;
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
  startLevel?: (levelNum: number) => void;
  getValidOps?: () => number[];
  tapOp?: (tokenIndex: number) => boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
