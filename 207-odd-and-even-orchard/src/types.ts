export type ScreenState = 'title' | 'playing' | 'jammed' | 'upgrade' | 'gameover';

export type WeatherType = 'sunny' | 'leaf_gust' | 'frosty' | 'rain';

export type Parity = 'even' | 'odd';

export type VipId = 'grandma' | 'baron' | 'ranger';

export type UpgradeId = 'turbo' | 'horseshoe' | 'braces';

export interface BasketData {
  id: number;
  countA: number;
  countB: number; // > 0 when this is a Sum-Test double-basket order!
  isSumTest: boolean;
  total: number;
  parity: Parity;
  pairedCount: number; // how many apples have been visually paired into 2-slot trays
  frostHits: number; // > 0 during frosty weather; requires taps to thaw
  rainBonus: boolean; // true during rain showers (2x points!)
  leafObscured: boolean; // true during leaf gusts (hides printed number badge)
  vipId: VipId | null;
  x: number;
  y: number;
  slotIndex: number;
}

export interface VipOrder {
  vipId: VipId;
  name: string;
  quote: string;
  targetParity: Parity | 'any_sum';
  bonusPoints: number;
  fulfilled: boolean;
}

export interface JamPuzzle {
  number: number;
  parity: Parity;
  prompt: string;
}

export interface JamState {
  active: boolean;
  reason: string;
  progress: number; // 0..100
  tapsNeeded: number;
  tapsDone: number;
  phase: 'tapping' | 'puzzle';
  puzzle: JamPuzzle;
  squirrelsActive: number;
}

export interface UpgradesOwned {
  turbo: boolean;
  horseshoe: boolean;
  braces: boolean;
}

export interface GameStateSnapshot {
  screen: ScreenState;
  round: number;
  maxRounds: number;
  score: number;
  highScore: number;
  coins: number;
  streak: number;
  lives: number;
  maxLives: number;
  sortedThisRound: number;
  goalThisRound: number;
  totalSorted: number;
  totalMistakes: number;
  weather: WeatherType;
  activeBasket: BasketData | null;
  vipOrder: VipOrder | null;
  jam: JamState | null;
  upgrades: UpgradesOwned;
  player: { x: number; y: number; carryingBasketId: number | null };
  victory: boolean;
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  sortActive(choice: Parity): void;
  restart(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
