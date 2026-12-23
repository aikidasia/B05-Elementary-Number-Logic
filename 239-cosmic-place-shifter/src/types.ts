export type GameScreen = 'title' | 'playing' | 'gameover';

export type SectorId = 'microscopic' | 'planetary' | 'galactic';

export interface DecimalValue {
  /** Significant digits stripped of leading/trailing zeros, e.g. "42" for 4.2 or 420 or 0.042 */
  sigDigits: string;
  /** Power of 10 of sigDigits[0], e.g. 0 for 4.2, 2 for 420, -2 for 0.042 */
  leadPower: number;
}

export interface PlaceColumn {
  power: number;
  label: string;
  shortLabel: string;
  powText: string;
  isDecimal: boolean;
}

export interface ColumnCell {
  power: number;
  kind: 'digit' | 'zero' | 'empty';
  char: string;
  /** Index in sigDigits if kind === 'digit', otherwise -1 */
  digitIndex: number;
}

export interface MissionDef {
  id: number;
  sector: SectorId;
  sectorName: string;
  sectorColor: number;
  sectorHex: string;
  shipName: string;
  cargoName: string;
  startStr: string;
  targetStr: string;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  bestCargo: number;
  bestStreak: number;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  streak: number;
  bestStreak: number;
  cargoCount: number;
  missionIndex: number;
  totalMissions: number;
  sector: SectorId;
  currentValue: string;
  targetValue: string;
  shiftDelta: number;
  fuelLeft: number;
  parMoves: number;
  movesUsed: number;
  overshot: boolean;
  docking: boolean;
  player: {
    x: number;
    y: number;
    aligned: boolean;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  fireThruster(deltaPower: number): boolean;
  startGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
