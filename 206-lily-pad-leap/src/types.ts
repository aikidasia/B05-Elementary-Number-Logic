export type SkipInterval = 2 | 5 | 10;

export type ScreenMode = 'title' | 'playing' | 'stageclear' | 'gameover';

export type PadKind = 'start' | 'normal' | 'moss' | 'bonus' | 'checkpoint' | 'goal';

export interface PadDef {
  id: string;
  x: number;
  yOffset: number; // Offset above water surface (0 = water level, >0 = elevated)
  value: number | null; // null for start/goal pads if unlabeled, or starting multiple
  kind: PadKind;
  width?: number;
  hintInterval?: SkipInterval; // Optional signpost cue for mixed stages
}

export interface BlossomDef {
  id: string;
  x: number;
  yOffset: number; // Height above water surface
  requiresChain: number; // Minimum chain to bloom open (0 = always open, 1+ = blooms on chain)
}

export interface BubbleDef {
  id: string;
  x: number;
  yOffset: number;
  bobRange: number;
  speed: number;
}

export interface CurrentDef {
  id: string;
  x: number;
  width: number;
  forceX: number; // Positive = pushes right, negative = pushes left
}

export interface StageConfig {
  index: number;
  name: string;
  subtitle: string;
  defaultInterval: SkipInterval;
  recommendedLabel: string;
  worldWidth: number;
  pads: PadDef[];
  blossoms: BlossomDef[];
  bubbles: BubbleDef[];
  currents: CurrentDef[];
}

export interface AnimMeta {
  origin: [number, number];
  textureSize: [number, number];
  contentBox?: [number, number, number, number];
  cycleSeconds?: number;
  strideHeights?: number;
}

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  stars: number;
  lives: number;
  stageIndex: number;
  stageName: string;
  interval: SkipInterval;
  chain: number;
  maxChain: number;
  lastMultiple: number | null;
  expectedNext: number | null;
  boostTier: number;
  bubbleSlowTimer: number;
  player: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    onGround: boolean;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startStage(index?: number): void;
  setInterval(interval: SkipInterval): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
