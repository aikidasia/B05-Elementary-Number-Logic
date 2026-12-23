export type PolygonCategory =
  | 'acute_triangle'
  | 'right_triangle'
  | 'obtuse_triangle'
  | 'trapezoid'
  | 'parallelogram'
  | 'rhombus'
  | 'rectangle';

export type ScreenState = 'title' | 'playing' | 'paused' | 'wave_clear' | 'gameover';

export interface Vec2 {
  x: number;
  y: number;
}

export interface CategoryMeta {
  id: PolygonCategory;
  name: string;
  shortName: string;
  family: 'triangle' | 'quadrilateral';
  colorHex: string;
  colorInt: number;
  summary: string;
}

export interface GeometrySpec {
  category: PolygonCategory;
  vertices: Vec2[]; // Centered around (0, 0), in logical glider units (~[-38..38])
  parallelPairs: [number, number][]; // Edge index pairs (edge i connects v[i] -> v[(i+1)%n])
  rightAngleVertices: number[]; // Vertex indices that are strictly 90 deg
  anglesDeg: number[]; // Interior angle in degrees at each vertex
  equalSideGroups: number[][]; // Groups of edge indices with equal length
  baseTiltDeg: number; // Mild visual orientation variety
}

export interface WaveConfig {
  wave: number;
  title: string;
  subtitle: string;
  hangars: PolygonCategory[];
  targetCount: number;
  gliderSpeed: number; // Logical px/sec
  spawnInterval: number; // Seconds between spawns
  crosswindEnabled: boolean;
  crosswindInterval: number; // Seconds between gusts
}

export interface GameStateSnapshot {
  screen: ScreenState;
  score: number;
  streak: number;
  bestStreak: number;
  lives: number;
  maxLives: number;
  wave: number;
  glidersSorted: number;
  waveTarget: number;
  totalSorted: number;
  totalMistakes: number;
  boost: number; // 0..1
  boostActive: boolean;
  parallelScanOn: boolean;
  rightSquareOn: boolean;
  crosswindActive: boolean;
  crosswindAngleDeg: number;
  gates: number[];
  hangars: PolygonCategory[];
  activeGliders: number;
  player: {
    x: number;
    y: number;
    inspectedCategory: PolygonCategory | null;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  restartGame(): void;
  nextWave(): void;
  flipGate(index: number): void;
  routeToHangar(index: number): void;
  toggleBoost(): void;
  toggleParallelScan(): void;
  toggleRightSquare(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
