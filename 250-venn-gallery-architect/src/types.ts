export type ChamberId = 'quad' | 'trap' | 'para' | 'rect' | 'rhomb' | 'square';

export type GameScreen = 'title' | 'playing' | 'win' | 'gameover';

export interface Vec2 {
  x: number;
  y: number;
}

export interface ShapeAttributes {
  sides: number;
  parallelPairs: 0 | 1 | 2;
  rightAngles: boolean;
  congruentSides: boolean;
}

export interface ShapeSpec {
  id: string;
  name: string;
  /** Local polygon vertices in normalized units (~radius 1.0), centered at (0,0) */
  vertices: Vec2[];
  /** Visual rotation in degrees applied to vertices */
  rotationDeg: number;
  attributes: ShapeAttributes;
  deepestChamber: ChamberId;
  delicate?: boolean;
  fillColor: string;
  strokeColor: string;
  /** Vertex indices that have a 90-degree angle */
  rightAngleIndices: number[];
  /** Pairs of edge indices (i = edge from v[i] to v[(i+1)%n]) that are parallel */
  parallelEdgePairs: [number, number][];
  /** Groups of edge indices that have equal length (used for congruence tick marks) */
  congruentEdgeGroups: number[][];
}

export interface LevelConfig {
  id: number;
  title: string;
  subtitle: string;
  maxMoves: number;
  guardCount: number;
  /** Candidate chambers that guards are allowed to lock on this level */
  guardPool: ChamberId[];
  hint: string;
  shapes: ShapeSpec[];
}

export interface SculptureEntity {
  spec: ShapeSpec;
  /** World-space current center position */
  x: number;
  y: number;
  /** Home marble pedestal position */
  homeX: number;
  homeY: number;
  /** Target position for smooth spring / bounce-back */
  targetX: number;
  targetY: number;
  /** Placed chamber id if curated, else null */
  placedChamber: ChamberId | null;
  placedSlotIndex: number;
  /** Visual elevation (0 = resting, 1 = lifted) */
  lift: number;
  /** Visual scale multiplier */
  scale: number;
  /** Number of invalid drops suffered (delicate shatters at 2) */
  cracks: number;
  shattered: boolean;
  /** Shake timer in seconds for bounce-back feedback */
  shakeTimer: number;
  /** Pulse timer in seconds for valid placement glow */
  glowTimer: number;
}

export interface AttributeGateStatus {
  key: 'sides' | 'parallel' | 'rightAngles' | 'congruent';
  label: string;
  valueText: string;
  /** 'pass' = satisfies chamber, 'fail' = violates chamber, 'neutral' = not required by chamber */
  state: 'pass' | 'fail' | 'neutral';
}

export interface PlacementEvaluation {
  valid: boolean;
  isDeepest: boolean;
  failingReasons: string[];
  deepestHint: string;
  gates: AttributeGateStatus[];
}

export interface FeedbackBanner {
  text: string;
  subtext?: string;
  tone: 'success' | 'warn' | 'error' | 'info';
  timer: number;
  maxTimer: number;
}

export interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  angle: number;
  vAngle: number;
  color: string;
  kind: 'square' | 'rhombus' | 'rect';
  life: number;
}

export interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  color: string;
  life: number;
  maxLife: number;
}

export interface SaveProgress {
  completedStars: Record<number, number>;
  bestScore: number;
  highestUnlocked: number;
}

export interface GameHandle {
  state: {
    screen: GameScreen;
    score: number;
    lives: number;
    level: number;
    movesLeft: number;
    maxMoves: number;
    placedCount: number;
    totalShapes: number;
    lockedChambers: ChamberId[];
    player: { x: number; y: number };
  };
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startLevel(levelIndex: number): void;
  placeShapeById(shapeId: string, chamberId: ChamberId): string;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
