export type BrushMode = 'tenth' | 'hundredth' | 'scrape';

export type ScreenState = 'title' | 'playing' | 'celebrating' | 'gameover';

export interface GlassColor {
  id: string;
  name: string;
  shortName: string;
  hex: number;
  cssTop: string;
  cssBottom: string;
  glowHex: number;
  rare?: boolean;
}

export interface MathTerm {
  kind: 'decimal' | 'fraction';
  /** For decimals: display string like "0.35". For fractions: numerator & denominator. */
  text?: string;
  num?: number;
  den?: number;
}

export interface Commission {
  id: number;
  tier: string;
  patron: string;
  note: string;
  terms: MathTerm[];
  targetHundredths: number;
  /** Optional rare glass color ID gifted on completing this commission */
  giftColorId?: string;
  giftMessage?: string;
}

export interface SavedProgress {
  schemaVersion: number;
  commissionIndex: number;
  completedCount: number;
  score: number;
  streak: number;
  unlockedRareIds: string[];
  guideEnabled: boolean;
}

export interface GameSnapshot {
  screen: ScreenState;
  score: number;
  lives: number;
  commissionIndex: number;
  commissionId: number;
  targetHundredths: number;
  paintedHundredths: number;
  brushMode: BrushMode;
  selectedColorId: string;
  unlockedRareIds: string[];
  streak: number;
  lastResult: 'none' | 'match' | 'too_low' | 'too_high';
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  /** Test/debug helpers for deterministic verification */
  setBrush(mode: BrushMode): void;
  paintColumn(col: number): void;
  paintCell(col: number, row: number): void;
  clearBoard(): void;
  checkWindow(): boolean;
  nextCommission(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
