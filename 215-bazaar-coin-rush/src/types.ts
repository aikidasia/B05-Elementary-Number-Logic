export type DenominationId = 'penny' | 'nickel' | 'dime' | 'quarter' | 'dollar';

export type GameMode = 'rush' | 'relaxed';

export type MarketEventType = 'none' | 'rain' | 'vip' | 'musician';

export type ConstraintType =
  | 'fewest'
  | 'no_quarters'
  | 'no_dimes'
  | 'max_dimes'
  | 'min_nickels';

export interface ConstraintSpec {
  type: ConstraintType;
  limit?: number;
  label: string;
  shortHint: string;
}

export interface DenominationDef {
  id: DenominationId;
  name: string;
  shortLabel: string;
  cents: number;
  textureKey: string;
  frame?: number;
  /** Relative visual radius/width multiplier for realistic coin scale */
  scaleFactor: number;
  slotAccent: number;
  keyHint: string;
}

export interface GoodsItem {
  id: string;
  name: string;
  frame: number;
  minPrice: number;
  maxPrice: number;
}

export interface CustomerOrder {
  orderNumber: number;
  customerFrame: number;
  customerName: string;
  item: GoodsItem;
  priceCents: number;
  paidCents: number;
  changeOwedCents: number;
  paymentBreakdown: DenominationId[];
  constraint: ConstraintSpec;
  event: MarketEventType;
  timeLimitSec: number;
  optimalCoinCount: number;
}

export type TrayCounts = Record<DenominationId, number>;

export interface ValidationResult {
  ok: boolean;
  totalCents: number;
  expectedCents: number;
  coinCount: number;
  optimalCoinCount: number;
  reason: 'exact' | 'short' | 'over' | 'constraint_count' | 'constraint_rule';
  feedbackTitle: string;
  feedbackDetail: string;
}

export type UpgradeId = 'banners' | 'tray_polish' | 'coin_slots';

export interface UpgradeDef {
  id: UpgradeId;
  name: string;
  description: string;
  maxLevel: number;
  costs: number[]; // in cents (tips)
  iconEmoji: string;
}

export interface UpgradeState {
  banners: number;
  tray_polish: number;
  coin_slots: number;
}

export interface SaveData {
  schemaVersion: number;
  highScore: number;
  totalServed: number;
  tipBankCents: number;
  upgrades: UpgradeState;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  mode: GameMode;
  score: number;
  lives: number;
  streak: number;
  bestStreak: number;
  customersServed: number;
  tipBankCents: number;
  event: MarketEventType;
  orderPriceCents: number;
  orderPaidCents: number;
  changeOwedCents: number;
  trayCount: number;
  trayTotalHidden: boolean;
  lastSubmittedTotal: number | null;
  constraintLabel: string;
  shopOpen: boolean;
  upgrades: UpgradeState;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startMode?(mode: GameMode): void;
  addCoin?(id: DenominationId): void;
  clearTray?(): void;
  submitTray?(): ValidationResult | null;
  triggerEvent?(event: MarketEventType): void;
  openShop?(open: boolean): void;
  buyUpgrade?(id: UpgradeId): boolean;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
