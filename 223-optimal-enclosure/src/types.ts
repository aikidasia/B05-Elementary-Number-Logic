export type AnimalKind = 'capybara' | 'red_panda' | 'tortoise' | 'flamingo' | 'meerkat';

export type PerimeterGoalType = 'min' | 'max';

export interface TileCoord {
  col: number;
  row: number;
}

export interface EnclosureRect {
  col: number;
  row: number;
  w: number;
  h: number;
}

export interface LevelDef {
  id: number;
  name: string;
  subtitle: string;
  animal: AnimalKind;
  animalCount: number;
  gridCols: number;
  gridRows: number;
  targetArea: number;
  perimeterGoalType: PerimeterGoalType;
  perimeterTarget: number;
  startRect: EnclosureRect;
  /** Wooden boardwalk tiles (enclosure cannot overlap these). */
  boardwalk: TileCoord[];
  /** Visitor viewing deck tiles (placed on boardwalk; enclosure must be orthogonally adjacent to every deck). */
  viewingDecks: TileCoord[];
  /** Lush shade tree tiles (must be INCLUDED inside the enclosure to protect animals from heat). */
  shadeTiles: TileCoord[];
  /** Scorching heatwave tiles (enclosure must AVOID overlapping these). */
  heatwaveTiles: TileCoord[];
  hint: string;
  mathInsight: string;
}

export interface ConstraintStatus {
  area: number;
  perimeter: number;
  areaMatch: boolean;
  perimeterMatch: boolean;
  boardwalkClear: boolean;
  viewingDecksTouched: boolean;
  touchedDeckCount: number;
  totalDeckCount: number;
  shadeIncluded: boolean;
  includedShadeCount: number;
  totalShadeCount: number;
  heatwaveClear: boolean;
  allValid: boolean;
}

export interface SaveData {
  schemaVersion: number;
  currentLevelIndex: number;
  clearedLevelIds: number[];
  muted: boolean;
}

export type ScreenMode = 'title' | 'playing' | 'levelclear' | 'victory';

export interface GameStateSnapshot {
  screen: ScreenMode;
  score: number;
  lives: number;
  levelIndex: number;
  levelId: number;
  levelName: string;
  clearedCount: number;
  totalLevels: number;
  rect: EnclosureRect;
  area: number;
  targetArea: number;
  perimeter: number;
  perimeterTarget: number;
  perimeterGoalType: PerimeterGoalType;
  allValid: boolean;
  player: {
    x: number;
    y: number;
    w: number;
    h: number;
  };
}

export interface GameHandle {
  state: GameStateSnapshot;
  sim(seconds: number): void;
  pause(): void;
  resume(): void;
  startGame(): void;
  loadLevel(index: number): void;
  setRect(col: number, row: number, w: number, h: number): void;
}

declare global {
  interface Window {
    game?: GameHandle;
  }
}
