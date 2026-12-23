export type FruitId = 'apple' | 'pear' | 'orange' | 'berry';

export type ScaleValue = 2 | 5 | 10;

export type GamePhase = 'title' | 'build' | 'orders' | 'day_complete' | 'gameover';

export type CrateMode = 'full' | 'half' | 'remove';

export interface FruitMeta {
  id: FruitId;
  name: string;
  color: string;
  colorHex: number;
  lightBg: string;
  crateKey: string;
  halfKey: string;
  iconPath: string;
}

export const FRUITS: Record<FruitId, FruitMeta> = {
  apple: {
    id: 'apple',
    name: 'Apples',
    color: '#d93829',
    colorHex: 0xd93829,
    lightBg: '#fde8e6',
    crateKey: 'crate_apple',
    halfKey: 'half_apple',
    iconPath: 'assets/sprites/crate_apple.png',
  },
  pear: {
    id: 'pear',
    name: 'Pears',
    color: '#7da628',
    colorHex: 0x7da628,
    lightBg: '#f0f7df',
    crateKey: 'crate_pear',
    halfKey: 'half_pear',
    iconPath: 'assets/sprites/crate_pear.png',
  },
  orange: {
    id: 'orange',
    name: 'Oranges',
    color: '#ea7a17',
    colorHex: 0xea7a17,
    lightBg: '#fef0e0',
    crateKey: 'crate_orange',
    halfKey: 'half_orange',
    iconPath: 'assets/sprites/crate_orange.png',
  },
  berry: {
    id: 'berry',
    name: 'Berries',
    color: '#5b4bb7',
    colorHex: 0x5b4bb7,
    lightBg: '#ece9fb',
    crateKey: 'crate_berry',
    halfKey: 'half_berry',
    iconPath: 'assets/sprites/crate_berry.png',
  },
};

export interface StallData {
  fruit: FruitId;
  target: number;
  /** Number of half-crate units stacked (2 = 1 full crate, 1 = 1 half crate) */
  halfUnits: number;
}

export type OrderKind = 'difference' | 'total' | 'lookup_fruit' | 'lookup_value' | 'extreme_diff';

export interface BuyerOrder {
  id: string;
  buyerIndex: number;
  buyerName: string;
  kind: OrderKind;
  promptHtml: string;
  promptText: string;
  choices: { label: string; value: string | number }[];
  correctValue: string | number;
  highlightFruits: FruitId[];
  maxPatience: number;
  patience: number;
}

export interface DayConfig {
  dayNumber: number;
  recommendedScale: ScaleValue;
  title: string;
  tip: string;
  stalls: { fruit: FruitId; target: number }[];
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  phase: GamePhase;
  day: number;
  score: number;
  coins: number;
  lives: number;
  maxLives: number;
  scale: ScaleValue;
  crateMode: CrateMode;
  ordersCompleted: number;
  ordersTotal: number;
  bestScore: number;
  stalls: { fruit: FruitId; target: number; stackedValue: number; halfUnits: number }[];
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
      };
      gamepad?: {
        setControls(config: unknown): void;
      };
    };
  }
}
