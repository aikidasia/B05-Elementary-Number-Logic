export type FlowerKind = 0 | 1 | 2 | 3 | 4 | 5;

export interface FlowerStyle {
  kind: FlowerKind;
  name: string;
  frame: number;
  hex: string;
  color: number;
  darkColor: number;
}

export const FLOWER_STYLES: readonly FlowerStyle[] = [
  { kind: 0, name: 'Red Roses', frame: 0, hex: '#e04856', color: 0xe04856, darkColor: 0x8f2230 },
  { kind: 1, name: 'Sunflowers', frame: 1, hex: '#f2b830', color: 0xf2b830, darkColor: 0x996a10 },
  { kind: 2, name: 'Royal Irises', frame: 2, hex: '#9461e0', color: 0x9461e0, darkColor: 0x522e8c },
  { kind: 3, name: 'Hydrangeas', frame: 4, hex: '#48a4e8', color: 0x48a4e8, darkColor: 0x205d8f },
  { kind: 4, name: 'Coral Tulips', frame: 5, hex: '#f27474', color: 0xf27474, darkColor: 0x9c3939 },
  { kind: 5, name: 'White Jasmine', frame: 6, hex: '#f5f0dc', color: 0xf5f0dc, darkColor: 0x9e9578 },
];

export interface SeedPacketDef {
  id: string;
  seeds: number;
  flower: FlowerKind;
  hint?: string;
}

export interface CourtyardLevel {
  id: number;
  name: string;
  subtitle: string;
  parSeconds: number;
  /** Normalized 0..1 coordinates on estate_map.png */
  mapX: number;
  mapY: number;
  /** ASCII rows: '.' soil, 'H' hedge, 'P' pillar, 'U' urn, 'F' fountain, '#' stone */
  grid: string[];
  /** Optional external fountain above top edge if no 'F' tile inside grid */
  externalFountain?: boolean;
  packets: SeedPacketDef[];
  tip: string;
}

export interface PlacedBed {
  packetId: string;
  flower: FlowerKind;
  row: number;
  col: number;
  rows: number;
  cols: number;
  seeds: number;
}

export interface SaveProgress {
  schemaVersion: number;
  completed: Record<number, { stars: number; bestScore: number; bestTimeSec: number }>;
  totalScore: number;
  muted: boolean;
}

export interface GameStateSnapshot {
  screen: 'title' | 'map' | 'playing' | 'victory' | 'gameover';
  score: number;
  lives: number;
  levelId: number;
  levelName: string;
  placedBeds: number;
  totalPackets: number;
  filledTiles: number;
  totalSoilTiles: number;
  fountainActive: boolean;
  selectedPacketId: string | null;
  lastEquation: string;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLevel?(levelId: number): void;
  openMap?(): void;
  solveCurrentLevel?(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
    pillowfort?: {
      storage?: {
        get<T = unknown>(key: string, defaultValue?: T): Promise<T | null>;
        set<T>(key: string, value: T): Promise<T>;
        delete(key: string): Promise<void>;
        onAutoSave?(
          cb: (reason: string) => Record<string, unknown> | void,
          options?: { intervalMs?: number; key?: string }
        ): () => void;
      };
      gamepad?: {
        setControls?(controls: unknown): void;
      };
    };
  }
}
