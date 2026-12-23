export type OpType = '+' | '-' | '×' | '÷';

export interface GearOp {
  id: string;
  op: OpType;
  value: number;
  label: string;
}

export interface StageConfig {
  id: number;
  name: string;
  subtitle: string;
  slots: 1 | 2;
  /** Hidden rule applied in order (slot 0, then optional slot 1) */
  hiddenRule: Array<{ op: OpType; value: number }>;
  /** Available numbered acorn test inputs for this stage */
  acornInputs: number[];
  /** Minimum distinct test inputs required in the ledger before unlocking */
  minTestsRequired: number;
  /** Gear tray choices available to snap into the duplicate mill */
  gearTray: GearOp[];
  /** Base golden grain reward for clearing this stage */
  grainReward: number;
}

export interface LedgerEntry {
  input: number;
  expectedOutput: number;
  duplicateOutput: number | null;
  status: 'pending' | 'match' | 'mismatch';
}

export type UpgradeId = 'polished_cogs' | 'auto_feeder' | 'hint_glass';

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  description: string;
  cost: number;
}

export interface SaveData {
  schemaVersion: number;
  currentStageIndex: number;
  unlockedStageIndex: number;
  goldenGrain: number;
  completedStages: number[];
  upgrades: UpgradeId[];
  muted: boolean;
}

export type GameScreen = 'title' | 'playing' | 'stage_clear' | 'victory';

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    goldenGrain: number;
    stageIndex: number;
    stageName: string;
    ledgerCount: number;
    slottedGears: Array<string | null>;
    gateOpen: boolean;
    lives: number;
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  dropAcorn(value: number): void;
  selectGear(gearId: string, slotIndex?: number): void;
  testMill(): void;
  nextStage(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
