export interface Vec2 {
  x: number;
  y: number;
}

export type BeamColor = 'gold' | 'ruby' | 'sapphire' | 'emerald';

export type AngleClass = 'acute' | 'right' | 'obtuse' | 'straight';

export interface EmitterConfig {
  x: number;
  y: number;
  dirDeg: number; // Direction sunbeam travels in degrees (0=East, 90=South, 180=West, 270=North)
  color: BeamColor;
}

export interface MirrorConfig {
  id: string;
  x: number;
  y: number;
  /** Direction of the reference ray (pointing BACK toward expected incoming beam) in degrees. */
  refBaseDeg: number;
  /** Sign (+1 clockwise / -1 counter-clockwise) for protractor arc sweep from refBaseDeg. */
  arcSign: 1 | -1;
  /** Starting measured angle on the protractor (in degrees, 15..165). */
  initialAngleDeg: number;
  /** Target measured angle that solves the puzzle (used for helpful hints & verification). */
  targetAngleDeg: number;
  /** True for a prism-splitting double reflector that emits a second ray offset by splitOffsetDeg. */
  isPrism?: boolean;
  /** Secondary ray angular offset relative to primary reflected ray (degrees). */
  splitOffsetDeg?: number;
  /** Optional gear mount ID if this mirror rides on a rotating pillar gear. */
  gearId?: string;
  /** Angular offset on the gear rim (radians). */
  gearAngleOffset?: number;
}

export interface ReceiverConfig {
  id: string;
  x: number;
  y: number;
  requiredColor: BeamColor;
}

export interface WallRect {
  x: number; // top-left x in logical world (1000x640)
  y: number; // top-left y
  w: number;
  h: number;
}

export interface StainedGlassConfig {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: BeamColor;
}

export interface CloudConfig {
  id: string;
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  radiusX: number;
  radiusY: number;
  speed: number; // cycles per second (oscillates smoothly between endpoints)
  phase: number; // 0..1 initial phase
}

export interface GearConfig {
  id: string;
  cx: number;
  cy: number;
  radius: number;
  mountRadius: number;
  /** Center angle of oscillation in radians */
  centerAngleRad: number;
  /** Swing amplitude in radians (oscillates smoothly so mirror aligns rhythmically) */
  swingRad: number;
  /** Speed in radians per second */
  speed: number;
  /** Initial phase */
  phase: number;
}

export interface AngleClue {
  mirrorId: string;
  totalDeg: 90 | 180;
  knownDeg: number;
  unknownDeg: number;
  /** Start degree of the total corner/line arc (usually refBaseDeg) */
  startDeg: number;
  /** Sweep direction (+1 or -1) matching mirror.arcSign */
  arcSign: 1 | -1;
  equationLabel: string; // e.g. "35° + ? = 90°"
}

export interface ChamberConfig {
  index: number;
  roman: string;
  name: string;
  skillBadge: string;
  goalText: string;
  hintText: string;
  winText: string;
  emitter: EmitterConfig;
  mirrors: MirrorConfig[];
  receivers: ReceiverConfig[];
  walls: WallRect[];
  stainedGlass?: StainedGlassConfig[];
  clouds?: CloudConfig[];
  gears?: GearConfig[];
  clues?: AngleClue[];
}

export interface RuntimeMirror {
  config: MirrorConfig;
  x: number;
  y: number;
  angleDeg: number; // Current protractor measured angle (10..170)
}

export interface RuntimeCloud {
  config: CloudConfig;
  x: number;
  y: number;
}

export interface RuntimeGear {
  config: GearConfig;
  angleRad: number;
}

export interface RaySegment {
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: BeamColor;
  endReason: 'wall' | 'mirror' | 'prism' | 'receiver' | 'cloud' | 'bounds' | 'backface';
}

export interface TraceResult {
  segments: RaySegment[];
  hitReceiverIds: string[];
  wrongColorHits: Array<{ receiverId: string; got: BeamColor; want: BeamColor }>;
  blockedByCloud: boolean;
  hitBackface: boolean;
}

export interface GameStateSnapshot {
  screen: 'title' | 'playing' | 'gameover';
  score: number;
  lives: number;
  chamberIndex: number;
  chamberName: string;
  selectedMirrorId: string | null;
  selectedAngleDeg: number;
  selectedAngleClass: AngleClass;
  completedChambers: number[];
  beamFired: boolean;
  player: { x: number; y: number };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  loadChamber(index: number): void;
  setMirrorAngle(mirrorId: string, angleDeg: number): void;
  fireBeam(): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
