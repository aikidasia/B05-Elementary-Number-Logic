export type GameScreen = 'title' | 'playing' | 'gameover';

export type MissionStage = 'chunks' | 'remainder' | 'launching' | 'cleared';

export type RemainderRule = 'round_up' | 'ignore' | 'exact_remainder' | 'exact_zero';

export type VehicleType = 'bus' | 'cable_car' | 'tent' | 'supply_crate';

export interface Mission {
  id: number;
  passName: string;
  dividend: number;
  divisor: number;
  vehicle: VehicleType;
  itemLabel: string;       // e.g. "hikers", "lanterns", "snack packs"
  groupSingular: string;   // e.g. "bus", "crate", "tent"
  groupPlural: string;     // e.g. "buses", "crates", "tents"
  story: string;
  rule: RemainderRule;
  fogDurationSec: number;
  hints: {
    round_up: string;
    ignore: string;
    exact_remainder: string;
  };
  launchSummary: (quotient: number, remainder: number) => string;
}

export interface ChunkLogEntry {
  before: number;
  multiplier: number;
  subtracted: number;
  after: number;
}

export interface MissionBonusBreakdown {
  basePoints: number;
  clearRouteBonus: number;
  firstTryBonus: number;
  totalEarned: number;
  wasClearRoute: boolean;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  lives: number;
  missionIndex: number;
  totalMissions: number;
  passName: string;
  stage: MissionStage;
  dividend: number;
  divisor: number;
  remaining: number;
  partialQuotient: number;
  fogProgress: number;       // 0..1
  mistActive: boolean;
  mistRemainingSec: number;
  clearRoutesCount: number;
  firstTryCount: number;
  wrongAttemptsThisMission: number;
  player: {
    x: number;
    y: number;
    convoyProgress: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  selectChunk(multiplier: number): boolean;
  undoChunk(): boolean;
  selectRemainderAction(action: RemainderRule): boolean;
  nextMission(): void;
  startGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
