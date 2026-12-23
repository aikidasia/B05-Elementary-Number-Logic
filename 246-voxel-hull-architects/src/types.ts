export type ContractMode = 'single' | 'composite';

export type CompositeSplit = 'horizontal' | 'vertical';

export interface PrismDims {
  L: number;
  W: number;
  H: number;
}

export interface SpecialConstraint {
  type: 'exactBase' | 'exactHeight';
  value: number;
  label: string;
}

export interface CompositeHullSpec {
  /** Total outer bounding length along X */
  outerL: number;
  /** Total outer bounding width along Z */
  outerW: number;
  /** Cutout corner length (removed from +X, +Z corner) */
  cutL: number;
  /** Cutout corner width (removed from +X, +Z corner) */
  cutW: number;
  /** Uniform target height for equal-height L-hulls, or Prism A height for stepped hulls */
  heightA: number;
  /** Height of the second wing (same as heightA for uniform L-hull, different for stepped composite) */
  heightB: number;
  /** Whether the two wings have different heights (fixes split orientation to the stepped boundary) */
  stepped: boolean;
}

export interface ContractDef {
  id: number;
  code: string;
  title: string;
  mode: ContractMode;
  targetVolume: number;
  maxL: number;
  maxW: number;
  maxH: number;
  rewardCredits: number;
  brief: string;
  specialConstraint?: SpecialConstraint;
  composite?: CompositeHullSpec;
}

export interface UpgradeState {
  boomTier: number; // 0..2: increases max L/W capacity
  winchTier: number; // 0..2: increases max H capacity
  hullBayTier: number; // 0..2: increases contract credit payout bonus
}

export interface SaveData {
  schemaVersion: number;
  credits: number;
  currentContractIdx: number;
  completedContracts: Record<number, number>; // contractId -> stars (1..3)
  upgrades: UpgradeState;
  muted: boolean;
}

export type ValidationStatus =
  | 'exact'
  | 'overflow'
  | 'air_pocket'
  | 'overlap'
  | 'constraint_mismatch';

export interface ValidationResult {
  status: ValidationStatus;
  builtVolume: number;
  targetVolume: number;
  diff: number; // built - target
  overlapCount: number;
  airPocketCount: number;
  overflowCount: number;
  message: string;
  detail: string;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  player: { x: number; y: number; z: number };
  contractId: number;
  contractMode: ContractMode;
  targetVolume: number;
  builtVolume: number;
  credits: number;
  craneBusy: boolean;
  dimsA: PrismDims;
  dimsB: PrismDims;
  splitMode: CompositeSplit;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  selectContract(index: number): void;
  setDims(L: number, W: number, H: number, which?: 'A' | 'B'): void;
  setSplitMode(mode: CompositeSplit): void;
  submitCargo(): void;
  resetView(): void;
  toggleUpgrades(open?: boolean): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
