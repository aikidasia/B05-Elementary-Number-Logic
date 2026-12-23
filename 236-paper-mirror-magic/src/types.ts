export type GameScreen = 'title' | 'playing' | 'level_clear' | 'gameover' | 'victory';

export type PuzzleMode = 'axis' | 'grid';

export type GridMirrorType = 'vertical' | 'horizontal' | 'diag_main' | 'diag_anti' | 'both';

export interface Vec2 {
  x: number;
  y: number;
}

export interface AxisLevelConfig {
  id: number;
  mode: 'axis';
  name: string;
  subtitle: string;
  fuseSeconds: number;
  /** Polygon vertices in normalized [-1, 1] coordinates around (0, 0) */
  polygon: Vec2[];
  /** Optional inner decorative cutout/motif polygons sharing the exact symmetry group */
  cutouts?: Vec2[][];
  /** True lines of symmetry in degrees in [0, 180) (0=horizontal, 90=vertical, 45=\, 135=/) */
  validAngles: number[];
  /** Initial starting angle for the draggable mirror axis in degrees */
  startAngle: number;
  /** Decorative paper tint */
  paperColor: string;
  accentColor: string;
}

export interface GridLevelConfig {
  id: number;
  mode: 'grid';
  name: string;
  subtitle: string;
  fuseSeconds: number;
  gridSize: number;
  mirrorType: GridMirrorType;
  /**
   * 2D array of target/pattern cells (1 = painted vermilion, 0 = empty parchment).
   * Only cells in the locked pattern side are fixed; editable cells start from initialErrors or 0.
   */
  targetGrid: number[][];
  /** Optional pre-placed error cells [row, col] on the editable side to erase/correct */
  initialErrors?: [number, number][];
}

export type LevelConfig = AxisLevelConfig | GridLevelConfig;

export interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: string;
  kind: 'sparkle' | 'ember' | 'confetti';
  rotation: number;
  vRot: number;
}

export interface FloatingLantern {
  x: number;
  y: number;
  vy: number;
  swayAmp: number;
  swaySpeed: number;
  swayPhase: number;
  scale: number;
  variant: 'vermilion' | 'gold';
  alpha: number;
  isCelebration: boolean;
}

export interface LoadedAssets {
  bgSky: HTMLImageElement;
  lanternVermilion: HTMLImageElement;
  lanternGold: HTMLImageElement;
  brassScissors: HTMLImageElement;
  inkBrush: HTMLImageElement;
}

export interface GameStateSnapshot {
  screen: GameScreen;
  score: number;
  bestScore: number;
  lives: number;
  levelIndex: number;
  levelCount: number;
  levelName: string;
  mode: PuzzleMode;
  fuseRemaining: number;
  fuseMax: number;
  mismatchedCount: number;
  foundAxesCount: number;
  requiredAxesCount: number;
  currentAngleDeg: number;
  player: { x: number; y: number; mode: PuzzleMode };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  loadLevel(index: number): void;
  solveCurrentLevel(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
