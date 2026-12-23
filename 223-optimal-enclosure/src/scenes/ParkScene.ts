import Phaser from 'phaser';
import { computeIsoLayout, gridToScreen, screenToGrid, type IsoLayout } from '../iso';
import { evaluateEnclosure, LEVELS, rectContainsTile, rectTouchesTileOrthogonally } from '../levels';
import type { ParkAudio } from '../audio';
import type {
  ConstraintStatus,
  EnclosureRect,
  LevelDef,
  ScreenMode,
} from '../types';

type DragKind =
  | 'move'
  | 'n'
  | 's'
  | 'w'
  | 'e'
  | 'nw'
  | 'ne'
  | 'sw'
  | 'se';

interface DragSession {
  kind: DragKind;
  pointerId: number;
  startGridCol: number;
  startGridRow: number;
  origRect: EnclosureRect;
}

interface AnimalActor {
  sprite: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Ellipse;
  /** Normalized position [0.18..0.82] inside the current enclosure rect */
  u: number;
  v: number;
  targetU: number;
  targetV: number;
  hopPhase: number;
  hopSpeed: number;
  wanderTimer: number;
  facingRight: boolean;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  rot: number;
  vrot: number;
  size: number;
  color: number;
  life: number;
  maxLife: number;
}

export interface ParkSceneCallbacks {
  onStateChange: (
    level: LevelDef,
    levelIndex: number,
    rect: EnclosureRect,
    status: ConstraintStatus,
    screen: ScreenMode
  ) => void;
  onLevelCleared: (
    level: LevelDef,
    levelIndex: number,
    rect: EnclosureRect,
    status: ConstraintStatus
  ) => void;
}

export class ParkScene extends Phaser.Scene {
  private audio!: ParkAudio;
  private callbacks!: ParkSceneCallbacks;

  private levelIndex = 0;
  private level: LevelDef = LEVELS[0];
  private rect: EnclosureRect = { ...LEVELS[0].startRect };
  private status: ConstraintStatus = evaluateEnclosure(LEVELS[0], LEVELS[0].startRect);
  private screenMode: ScreenMode = 'title';
  private clearedThisAttempt = false;
  private clearTimer = 0;
  private prevAreaMatch = false;

  private layout: IsoLayout = computeIsoLayout(1280, 720, 8, 7);
  private elapsed = 0;

  // Graphics layers (depth-ordered)
  private bgGfx!: Phaser.GameObjects.Graphics;
  private floorGfx!: Phaser.GameObjects.Graphics;
  private backFenceGfx!: Phaser.GameObjects.Graphics;
  private frontFenceGfx!: Phaser.GameObjects.Graphics;
  private handleGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;

  // Sprite pools
  private animals: AnimalActor[] = [];
  private propSprites: Phaser.GameObjects.Image[] = [];

  // Dimension pill labels on canvas
  private widthLabel!: Phaser.GameObjects.Text;
  private heightLabel!: Phaser.GameObjects.Text;
  private badgeLabel!: Phaser.GameObjects.Text;

  // Interaction state
  private drag: DragSession | null = null;
  private hoveredHandle: DragKind | null = null;
  private confetti: ConfettiPiece[] = [];
  private resizeHandler?: () => void;
  private keyCooldown = 0;
  private padCooldown = 0;
  private keys?: {
    up: Phaser.Input.Keyboard.Key;
    down: Phaser.Input.Keyboard.Key;
    left: Phaser.Input.Keyboard.Key;
    right: Phaser.Input.Keyboard.Key;
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    shift: Phaser.Input.Keyboard.Key;
    r: Phaser.Input.Keyboard.Key;
  };

  constructor() {
    super({ key: 'ParkScene' });
  }

  public configure(audio: ParkAudio, callbacks: ParkSceneCallbacks): void {
    this.audio = audio;
    this.callbacks = callbacks;
  }

  preload(): void {
    this.load.image('capybara', 'assets/sprites/capybara.png');
    this.load.image('red_panda', 'assets/sprites/red_panda.png');
    this.load.image('tortoise', 'assets/sprites/tortoise.png');
    this.load.image('flamingo', 'assets/sprites/flamingo.png');
    this.load.image('meerkat', 'assets/sprites/meerkat.png');
    this.load.image('shade_tree', 'assets/sprites/shade_tree.png');
    this.load.image('viewing_deck', 'assets/sprites/viewing_deck.png');
  }

  create(): void {
    this.drag = null;
    this.hoveredHandle = null;
    this.confetti = [];
    this.clearedThisAttempt = false;
    this.clearTimer = 0;

    // Depth-ordered Graphics layers
    this.bgGfx = this.add.graphics().setDepth(0);
    this.floorGfx = this.add.graphics().setDepth(10);
    this.backFenceGfx = this.add.graphics().setDepth(20);
    // Props & animals live in depth 25..65 sorted by isometric (col + row)
    this.frontFenceGfx = this.add.graphics().setDepth(70);
    this.handleGfx = this.add.graphics().setDepth(80);
    this.fxGfx = this.add.graphics().setDepth(95);

    const pillStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'LilitaOne, VarelaRound, sans-serif',
      fontSize: '15px',
      color: '#ffffff',
      backgroundColor: '#1f4e5f',
      padding: { x: 9, y: 4 },
      stroke: '#102b35',
      strokeThickness: 2,
    };

    this.widthLabel = this.add.text(0, 0, 'W = 6', pillStyle).setOrigin(0.5).setDepth(85);
    this.heightLabel = this.add.text(0, 0, 'H = 2', pillStyle).setOrigin(0.5).setDepth(85);
    this.badgeLabel = this.add
      .text(0, 0, 'PERFECT!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#ffffff',
        backgroundColor: '#26a65b',
        padding: { x: 12, y: 5 },
        stroke: '#124e2b',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(90)
      .setVisible(false);

    // Input listeners
    this.input.on('pointerdown', this.onPointerDown, this);
    this.input.on('pointermove', this.onPointerMove, this);
    this.input.on('pointerup', this.onPointerUp, this);
    this.input.on('pointerupoutside', this.onPointerUp, this);

    if (this.input.keyboard) {
      this.keys = {
        up: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.UP),
        down: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.DOWN),
        left: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.LEFT),
        right: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.RIGHT),
        w: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        s: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        shift: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SHIFT),
        r: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.R),
      };
    }

    this.resizeHandler = () => {
      this.recomputeLayout();
      this.drawStaticBackground();
      this.syncPropSprites();
      this.renderPark();
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.loadLevel(this.levelIndex, this.screenMode);
  }

  public setScreenMode(mode: ScreenMode): void {
    this.screenMode = mode;
    if (mode !== 'playing') {
      this.drag = null;
      this.hoveredHandle = null;
    }
    this.emitState();
    this.renderPark();
  }

  public getScreenMode(): ScreenMode {
    return this.screenMode;
  }

  public getLevelIndex(): number {
    return this.levelIndex;
  }

  public getLevel(): LevelDef {
    return this.level;
  }

  public getRect(): EnclosureRect {
    return { ...this.rect };
  }

  public getStatus(): ConstraintStatus {
    return { ...this.status };
  }

  public loadLevel(index: number, mode: ScreenMode = 'playing'): void {
    const clamped = Math.max(0, Math.min(LEVELS.length - 1, index));
    this.levelIndex = clamped;
    this.level = LEVELS[clamped];
    this.rect = { ...this.level.startRect };
    this.status = evaluateEnclosure(this.level, this.rect);
    this.prevAreaMatch = this.status.areaMatch;
    this.screenMode = mode;
    this.clearedThisAttempt = false;
    this.clearTimer = 0;
    this.drag = null;
    this.hoveredHandle = null;
    this.confetti = [];

    this.recomputeLayout();
    this.drawStaticBackground();
    this.rebuildSprites();
    this.renderPark();
    this.emitState();
  }

  public resetLevel(): void {
    this.audio?.playClick();
    this.loadLevel(this.levelIndex, 'playing');
  }

  public setRect(col: number, row: number, w: number, h: number, triggerClear = true): void {
    const nw = Math.max(1, Math.min(this.level.gridCols, Math.round(w)));
    const nh = Math.max(1, Math.min(this.level.gridRows, Math.round(h)));
    const nc = Math.max(0, Math.min(this.level.gridCols - nw, Math.round(col)));
    const nr = Math.max(0, Math.min(this.level.gridRows - nh, Math.round(row)));

    const changed =
      nc !== this.rect.col || nr !== this.rect.row || nw !== this.rect.w || nh !== this.rect.h;
    this.rect = { col: nc, row: nr, w: nw, h: nh };
    this.status = evaluateEnclosure(this.level, this.rect);

    if (changed) {
      if (this.status.areaMatch && !this.prevAreaMatch) {
        this.audio?.playAreaMatch();
      } else {
        this.audio?.playSnap();
      }
      this.prevAreaMatch = this.status.areaMatch;
    }

    this.renderPark();
    this.emitState();

    if (triggerClear && this.screenMode === 'playing' && this.status.allValid && !this.clearedThisAttempt) {
      this.triggerVictoryCelebration();
    }
  }

  public stepSimulation(dt: number): void {
    this.elapsed += dt;

    if (this.keyCooldown > 0) this.keyCooldown -= dt;
    if (this.padCooldown > 0) this.padCooldown -= dt;

    if (this.screenMode === 'playing' && !this.clearedThisAttempt) {
      this.pollKeyboardAndGamepad();
    }

    // Update animals gently wandering/hopping inside the enclosure
    this.updateAnimals(dt);

    // Update confetti
    if (this.confetti.length > 0) {
      this.updateConfetti(dt);
    }

    // Trigger clear modal after brief celebration
    if (this.clearedThisAttempt && this.clearTimer > 0) {
      this.clearTimer -= dt;
      if (this.clearTimer <= 0) {
        this.clearTimer = 0;
        this.screenMode = this.levelIndex === LEVELS.length - 1 ? 'victory' : 'levelclear';
        this.callbacks?.onLevelCleared(this.level, this.levelIndex, this.getRect(), this.getStatus());
        this.emitState();
      }
    }

    this.renderPark();
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  private recomputeLayout(): void {
    const w = this.scale.width || window.innerWidth;
    const h = this.scale.height || window.innerHeight;
    this.layout = computeIsoLayout(w, h, this.level.gridCols, this.level.gridRows);
  }

  private drawStaticBackground(): void {
    const w = this.scale.width || window.innerWidth;
    const h = this.scale.height || window.innerHeight;
    const g = this.bgGfx;
    g.clear();

    // Soft sunlit sage-to-mint blueprint drafting surface
    g.fillGradientStyle(0xd9efe4, 0xcbe8dc, 0xb6decb, 0xc3e4d4, 1);
    g.fillRect(0, 0, w, h);

    // Subtle isometric blueprint drafting lines across the mat
    g.lineStyle(1, 0x2c6e63, 0.08);
    const step = 48;
    for (let x = -h; x < w + h; x += step) {
      g.lineBetween(x, 0, x + h * 2, h);
      g.lineBetween(x + h * 2, 0, x, h);
    }

    // Soft warm sunlight radial glow behind the park island
    g.fillStyle(0xfff9e2, 0.32);
    g.fillEllipse(w * 0.5, h * 0.52, Math.min(w * 0.85, 920), Math.min(h * 0.72, 520));
  }

  private rebuildSprites(): void {
    // Clean up previous animals & props
    for (const a of this.animals) {
      a.sprite.destroy();
      a.shadow.destroy();
    }
    this.animals = [];

    for (const p of this.propSprites) {
      p.destroy();
    }
    this.propSprites = [];

    // Spawn level animals
    const count = this.level.animalCount;
    for (let i = 0; i < count; i++) {
      const u = count === 1 ? 0.5 : 0.24 + (i / (count - 1)) * 0.52;
      const v = 0.34 + ((i % 2) * 0.32);
      const shadow = this.add.ellipse(0, 0, 26, 12, 0x1a4228, 0.26).setDepth(26);
      const sprite = this.add.image(0, 0, this.level.animal).setOrigin(0.5, 0.85).setDepth(30);
      this.animals.push({
        sprite,
        shadow,
        u,
        v,
        targetU: u,
        targetV: v,
        hopPhase: i * 1.9,
        hopSpeed: 3.1 + i * 0.4,
        wanderTimer: 1.5 + i * 1.1,
        facingRight: i % 2 === 0,
      });
    }

    // Spawn static props (viewing decks & shade trees)
    for (const deck of this.level.viewingDecks) {
      const img = this.add.image(0, 0, 'viewing_deck').setOrigin(0.5, 0.78);
      img.setData('kind', 'viewing_deck');
      img.setData('col', deck.col);
      img.setData('row', deck.row);
      this.propSprites.push(img);
    }

    for (const shade of this.level.shadeTiles) {
      const img = this.add.image(0, 0, 'shade_tree').setOrigin(0.5, 0.82);
      img.setData('kind', 'shade_tree');
      img.setData('col', shade.col);
      img.setData('row', shade.row);
      this.propSprites.push(img);
    }

    this.syncPropSprites();
    this.updateAnimals(0);
  }

  private syncPropSprites(): void {
    const scaleBase = this.layout.tileW / 256;
    for (const img of this.propSprites) {
      const kind = img.getData('kind') as string;
      const col = img.getData('col') as number;
      const row = img.getData('row') as number;
      const pos = gridToScreen(this.layout, col + 0.5, row + 0.5);
      img.setPosition(pos.x, pos.y + this.layout.halfH * 0.2);
      const mult = kind === 'shade_tree' ? 1.15 : 1.02;
      img.setScale(scaleBase * mult);
      img.setDepth(28 + (col + row) * 1.5);
    }
  }

  private updateAnimals(dt: number): void {
    const happy = this.status.allValid || this.clearedThisAttempt;
    const scaleBase = (this.layout.tileW / 256) * 0.72;

    for (let i = 0; i < this.animals.length; i++) {
      const a = this.animals[i];
      a.hopPhase += dt * (happy ? 8.5 : a.hopSpeed);
      a.wanderTimer -= dt;

      if (a.wanderTimer <= 0) {
        a.wanderTimer = 1.6 + ((i * 0.73 + this.elapsed * 0.3) % 2.2);
        // Pick deterministic-feeling playful target inside enclosure
        const seed = Math.sin((this.elapsed + 1) * (i + 2.3) * 1.7);
        const seed2 = Math.cos((this.elapsed + 2) * (i + 1.9) * 1.3);
        a.targetU = 0.2 + (seed * 0.5 + 0.5) * 0.6;
        a.targetV = 0.2 + (seed2 * 0.5 + 0.5) * 0.6;
      }

      const du = a.targetU - a.u;
      const dv = a.targetV - a.v;
      const dist = Math.hypot(du, dv);
      if (dist > 0.01 && dt > 0) {
        const step = Math.min(dist, dt * 0.28);
        a.u += (du / dist) * step;
        a.v += (dv / dist) * step;
        a.facingRight = du - dv >= 0;
      }

      // Clamp safely inside [0.15..0.85]
      a.u = Math.max(0.15, Math.min(0.85, a.u));
      a.v = Math.max(0.15, Math.min(0.85, a.v));

      const gCol = this.rect.col + a.u * this.rect.w;
      const gRow = this.rect.row + a.v * this.rect.h;
      const pos = gridToScreen(this.layout, gCol, gRow);

      const bounce = happy
        ? Math.abs(Math.sin(a.hopPhase)) * this.layout.tileH * 0.42
        : Math.max(0, Math.sin(a.hopPhase)) * this.layout.tileH * 0.12;

      a.shadow.setPosition(pos.x, pos.y + 2);
      a.shadow.setSize(this.layout.tileW * 0.36, this.layout.tileH * 0.28);
      a.shadow.setDepth(27 + (gCol + gRow) * 1.5);

      a.sprite.setPosition(pos.x, pos.y - bounce);
      const squash = happy ? 1 + Math.sin(a.hopPhase * 2) * 0.06 : 1;
      a.sprite.setScale((a.facingRight ? 1 : -1) * scaleBase * (1 / squash), scaleBase * squash);
      a.sprite.setDepth(28 + (gCol + gRow) * 1.5 + 0.2);
    }
  }

  private renderPark(): void {
    const g = this.floorGfx;
    const bf = this.backFenceGfx;
    const ff = this.frontFenceGfx;
    const hg = this.handleGfx;
    g.clear();
    bf.clear();
    ff.clear();
    hg.clear();

    const cols = this.level.gridCols;
    const rows = this.level.gridRows;
    const L = this.layout;

    // 1. Extruded Park Island Rim (diorama base)
    const pTop = gridToScreen(L, 0, 0);
    const pRight = gridToScreen(L, cols, 0);
    const pBottom = gridToScreen(L, cols, rows);
    const pLeft = gridToScreen(L, 0, rows);
    const rimDepth = Math.max(12, L.tileH * 0.42);

    // Soft island drop shadow
    g.fillStyle(0x183d33, 0.18);
    g.beginPath();
    g.moveTo(pLeft.x - 4, pLeft.y + rimDepth + 8);
    g.lineTo(pBottom.x, pBottom.y + rimDepth + 14);
    g.lineTo(pRight.x + 4, pRight.y + rimDepth + 8);
    g.lineTo(pRight.x, pRight.y + 4);
    g.lineTo(pLeft.x, pLeft.y + 4);
    g.closePath();
    g.fillPath();

    // Left-front earth rim
    g.fillStyle(0x9a7753, 1);
    g.beginPath();
    g.moveTo(pLeft.x, pLeft.y);
    g.lineTo(pBottom.x, pBottom.y);
    g.lineTo(pBottom.x, pBottom.y + rimDepth);
    g.lineTo(pLeft.x, pLeft.y + rimDepth);
    g.closePath();
    g.fillPath();

    // Right-front earth rim (slightly shaded)
    g.fillStyle(0x7c5d3e, 1);
    g.beginPath();
    g.moveTo(pBottom.x, pBottom.y);
    g.lineTo(pRight.x, pRight.y);
    g.lineTo(pRight.x, pRight.y + rimDepth);
    g.lineTo(pBottom.x, pBottom.y + rimDepth);
    g.closePath();
    g.fillPath();

    // 2. Render Park Grid Tiles
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const isBoardwalk = this.level.boardwalk.some((t) => t.col === c && t.row === r);
        const isDeck = this.level.viewingDecks.some((t) => t.col === c && t.row === r);
        const isShade = this.level.shadeTiles.some((t) => t.col === c && t.row === r);
        const isHeat = this.level.heatwaveTiles.some((t) => t.col === c && t.row === r);
        const inside = rectContainsTile(this.rect, { col: c, row: r });

        let fillColor = (c + r) % 2 === 0 ? 0x86cc70 : 0x7bc266;
        let strokeColor = 0xffffff;
        let strokeAlpha = 0.24;

        if (isBoardwalk || isDeck) {
          fillColor = (c + r) % 2 === 0 ? 0xcba16e : 0xc09562;
          strokeColor = 0x7e5a34;
          strokeAlpha = 0.45;
        } else if (isHeat) {
          const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 4 + c + r);
          fillColor = pulse > 0.5 ? 0xf2a75c : 0xea984a;
          strokeColor = 0xd45b2c;
          strokeAlpha = 0.55;
        } else if (inside) {
          if (this.status.allValid) {
            fillColor = (c + r) % 2 === 0 ? 0x99eb7d : 0x8be270;
          } else if (this.status.areaMatch) {
            fillColor = (c + r) % 2 === 0 ? 0xa4ea7a : 0x97e16d;
          } else {
            fillColor = (c + r) % 2 === 0 ? 0xb4e97c : 0xa7df70;
          }
          strokeColor = 0xffffff;
          strokeAlpha = 0.48;
        }

        // Conflict overlay (boardwalk or heatwave inside enclosure)
        if (inside && (isBoardwalk || isHeat)) {
          fillColor = 0xed6a5a;
          strokeColor = 0x9e2519;
          strokeAlpha = 0.85;
        }

        this.fillIsoTile(g, c, r, fillColor, 1);
        this.strokeIsoTile(g, c, r, strokeColor, strokeAlpha, 1.2);

        const center = gridToScreen(L, c + 0.5, r + 0.5);

        // Boardwalk wood plank lines
        if (isBoardwalk || isDeck) {
          g.lineStyle(1.2, 0x8b6238, 0.45);
          for (let k = 0.25; k <= 0.75; k += 0.25) {
            const a = gridToScreen(L, c, r + k);
            const b = gridToScreen(L, c + 1, r + k);
            g.lineBetween(a.x, a.y, b.x, b.y);
          }
        }

        // Viewing Deck sightline indicator
        if (isDeck) {
          const touched = rectTouchesTileOrthogonally(this.rect, { col: c, row: r });
          const pulse = 0.65 + 0.35 * Math.sin(this.elapsed * 5);
          this.strokeIsoTile(g, c, r, touched ? 0x26a65b : 0xf2a922, touched ? 0.95 : pulse, 2.8);
          // Highlight the south adjacent viewing tile target
          if (r + 1 < rows) {
            this.strokeIsoTile(
              g,
              c,
              r + 1,
              touched ? 0x26a65b : 0xf59e0b,
              touched ? 0.85 : 0.75 * pulse,
              2.6
            );
            const targetCenter = gridToScreen(L, c + 0.5, r + 1.5);
            g.fillStyle(touched ? 0x26a65b : 0xf59e0b, touched ? 0.25 : 0.22 * pulse);
            g.fillCircle(targetCenter.x, targetCenter.y, L.tileH * 0.26);
          }
        }

        // Shade Canopy cool shadow ring
        if (isShade) {
          const pulse = 0.7 + 0.3 * Math.sin(this.elapsed * 3.5);
          g.fillStyle(0x1b7a5e, 0.28);
          g.fillEllipse(center.x, center.y + 1, L.tileW * 0.74, L.tileH * 0.68);
          this.strokeIsoTile(
            g,
            c,
            r,
            inside ? 0x16a34a : 0x0ea5a4,
            inside ? 0.95 : 0.85 * pulse,
            2.4
          );
        }

        // Heatwave sun emblem + shimmer
        if (isHeat) {
          const pulse = 0.75 + 0.25 * Math.sin(this.elapsed * 4.5 + c + r);
          g.fillStyle(0xfff3c4, 0.65 * pulse);
          g.fillCircle(center.x, center.y, L.tileH * 0.17);
          g.lineStyle(1.6, 0xfff3c4, 0.7 * pulse);
          g.strokeCircle(center.x, center.y, L.tileH * 0.27);
        }

        // Subtle clover/flower detail on empty meadow tiles
        if (!isBoardwalk && !isDeck && !isHeat && !isShade && (c * 7 + r * 13) % 5 === 0) {
          g.fillStyle(inside ? 0xfff8b8 : 0xeff7d8, 0.75);
          g.fillCircle(center.x - 4, center.y + 1, 2.1);
          g.fillCircle(center.x + 5, center.y - 2, 1.7);
        }
      }
    }

    // 3. Enclosure Glass & Timber Viewing Walls
    const fenceH = Math.max(14, L.tileH * 0.55);
    const r = this.rect;
    const isValid = this.status.allValid;
    const wallGlassColor = isValid
      ? 0x5eead4
      : this.status.areaMatch
      ? 0x7dd3fc
      : 0x93c5fd;
    const railColor = isValid ? 0x15803d : 0x6b4c30;

    // Back walls: North (col..col+w at row) and West (row..row+h at col)
    this.drawFenceSegment(bf, r.col, r.row, r.col + r.w, r.row, fenceH, wallGlassColor, railColor, 0.36);
    this.drawFenceSegment(bf, r.col, r.row, r.col, r.row + r.h, fenceH, wallGlassColor, railColor, 0.36);

    // Front walls: South (col..col+w at row+h) and East (row..row+h at col+w)
    this.drawFenceSegment(ff, r.col, r.row + r.h, r.col + r.w, r.row + r.h, fenceH, wallGlassColor, railColor, 0.28);
    this.drawFenceSegment(ff, r.col + r.w, r.row, r.col + r.w, r.row + r.h, fenceH, wallGlassColor, railColor, 0.28);

    // Blueprint glowing ground outline around enclosure
    const cNW = gridToScreen(L, r.col, r.row);
    const cNE = gridToScreen(L, r.col + r.w, r.row);
    const cSE = gridToScreen(L, r.col + r.w, r.row + r.h);
    const cSW = gridToScreen(L, r.col, r.row + r.h);

    ff.lineStyle(3, isValid ? 0x16a34a : this.status.areaMatch ? 0x0284c7 : 0x1f4e5f, 0.95);
    ff.beginPath();
    ff.moveTo(cNW.x, cNW.y);
    ff.lineTo(cNE.x, cNE.y);
    ff.lineTo(cSE.x, cSE.y);
    ff.lineTo(cSW.x, cSW.y);
    ff.closePath();
    ff.strokePath();

    // 4. Crisp Blueprint Edge Dimension Labels
    const southMid = gridToScreen(L, r.col + r.w * 0.5, r.row + r.h);
    const eastMid = gridToScreen(L, r.col + r.w, r.row + r.h * 0.5);

    const pillBg = isValid ? '#16a34a' : this.status.areaMatch ? '#0d9488' : '#1f4e5f';
    this.widthLabel
      .setText(`W = ${r.w}`)
      .setBackgroundColor(pillBg)
      .setPosition(southMid.x - 10, southMid.y + 20);
    this.heightLabel
      .setText(`H = ${r.h}`)
      .setBackgroundColor(pillBg)
      .setPosition(eastMid.x + 14, eastMid.y + 18);

    const encCenter = gridToScreen(L, r.col + r.w * 0.5, r.row + r.h * 0.5);
    if (isValid && this.screenMode === 'playing') {
      const pop = 1 + Math.sin(this.elapsed * 8) * 0.05;
      this.badgeLabel
        .setText('OPTIMAL HABITAT!')
        .setPosition(encCenter.x, encCenter.y - L.tileH * 0.85)
        .setScale(pop)
        .setVisible(true);
    } else {
      this.badgeLabel.setVisible(false);
    }

    // 5. Interactive Resize Handles (shown during gameplay)
    if (this.screenMode === 'playing' && !this.clearedThisAttempt) {
      const handles = this.getHandlePositions();
      for (const h of handles) {
        const isActive = this.drag?.kind === h.kind || this.hoveredHandle === h.kind;
        const isCorner = h.kind.length === 2;
        const radius = isCorner ? (isActive ? 10 : 7.5) : isActive ? 12.5 : 10;

        // Outer shadow ring
        hg.fillStyle(0x102b35, 0.35);
        hg.fillCircle(h.x, h.y + 2, radius + 1.5);

        // Main handle knob
        hg.fillStyle(isActive ? 0xf59e0b : isCorner ? 0x0d9488 : 0x14b8a6, 1);
        hg.fillCircle(h.x, h.y, radius);

        // Crisp white ring
        hg.lineStyle(2.5, 0xffffff, 1);
        hg.strokeCircle(h.x, h.y, radius);

        // Center dot
        hg.fillStyle(0xffffff, 0.95);
        hg.fillCircle(h.x, h.y, isCorner ? 2.4 : 3.2);
      }
    }

    // 6. Confetti particles
    this.renderConfetti();
  }

  private fillIsoTile(
    g: Phaser.GameObjects.Graphics,
    col: number,
    row: number,
    color: number,
    alpha: number
  ): void {
    const p0 = gridToScreen(this.layout, col, row);
    const p1 = gridToScreen(this.layout, col + 1, row);
    const p2 = gridToScreen(this.layout, col + 1, row + 1);
    const p3 = gridToScreen(this.layout, col, row + 1);
    g.fillStyle(color, alpha);
    g.beginPath();
    g.moveTo(p0.x, p0.y);
    g.lineTo(p1.x, p1.y);
    g.lineTo(p2.x, p2.y);
    g.lineTo(p3.x, p3.y);
    g.closePath();
    g.fillPath();
  }

  private strokeIsoTile(
    g: Phaser.GameObjects.Graphics,
    col: number,
    row: number,
    color: number,
    alpha: number,
    lineWidth: number
  ): void {
    const p0 = gridToScreen(this.layout, col, row);
    const p1 = gridToScreen(this.layout, col + 1, row);
    const p2 = gridToScreen(this.layout, col + 1, row + 1);
    const p3 = gridToScreen(this.layout, col, row + 1);
    g.lineStyle(lineWidth, color, alpha);
    g.beginPath();
    g.moveTo(p0.x, p0.y);
    g.lineTo(p1.x, p1.y);
    g.lineTo(p2.x, p2.y);
    g.lineTo(p3.x, p3.y);
    g.closePath();
    g.strokePath();
  }

  private drawFenceSegment(
    g: Phaser.GameObjects.Graphics,
    c0: number,
    r0: number,
    c1: number,
    r1: number,
    height: number,
    glassColor: number,
    railColor: number,
    glassAlpha: number
  ): void {
    const a = gridToScreen(this.layout, c0, r0);
    const b = gridToScreen(this.layout, c1, r1);

    // Translucent glass wall panel
    g.fillStyle(glassColor, glassAlpha);
    g.beginPath();
    g.moveTo(a.x, a.y);
    g.lineTo(b.x, b.y);
    g.lineTo(b.x, b.y - height);
    g.lineTo(a.x, a.y - height);
    g.closePath();
    g.fillPath();

    // Top timber handrail
    g.lineStyle(3.2, railColor, 0.95);
    g.lineBetween(a.x, a.y - height, b.x, b.y - height);

    // Subtle glass sheen highlight
    g.lineStyle(1.4, 0xffffff, 0.55);
    g.lineBetween(a.x, a.y - height + 3, b.x, b.y - height + 3);

    // Fence posts at each unit interval
    const steps = Math.max(Math.abs(c1 - c0), Math.abs(r1 - r0));
    g.lineStyle(2.4, railColor, 0.95);
    for (let i = 0; i <= steps; i++) {
      const t = steps === 0 ? 0 : i / steps;
      const px = a.x + (b.x - a.x) * t;
      const py = a.y + (b.y - a.y) * t;
      g.lineBetween(px, py, px, py - height - 2);
    }
  }

  private getHandlePositions(): Array<{ kind: DragKind; x: number; y: number }> {
    const r = this.rect;
    const L = this.layout;
    const midCol = r.col + r.w * 0.5;
    const midRow = r.row + r.h * 0.5;
    const lift = Math.max(8, L.tileH * 0.25);

    const pts: Array<{ kind: DragKind; col: number; row: number }> = [
      { kind: 'n', col: midCol, row: r.row },
      { kind: 's', col: midCol, row: r.row + r.h },
      { kind: 'w', col: r.col, row: midRow },
      { kind: 'e', col: r.col + r.w, row: midRow },
      { kind: 'nw', col: r.col, row: r.row },
      { kind: 'ne', col: r.col + r.w, row: r.row },
      { kind: 'sw', col: r.col, row: r.row + r.h },
      { kind: 'se', col: r.col + r.w, row: r.row + r.h },
    ];

    return pts.map((p) => {
      const sc = gridToScreen(L, p.col, p.row);
      return { kind: p.kind, x: sc.x, y: sc.y - lift };
    });
  }

  private hitTestHandle(px: number, py: number): DragKind | null {
    const handles = this.getHandlePositions();
    let best: DragKind | null = null;
    let bestDist = 28; // Generous touch-friendly radius
    for (const h of handles) {
      const d = Math.hypot(px - h.x, py - h.y);
      if (d < bestDist) {
        bestDist = d;
        best = h.kind;
      }
    }
    return best;
  }

  private onPointerDown(pointer: Phaser.Input.Pointer): void {
    this.audio?.unlockAndStartBgm();
    if (this.screenMode !== 'playing' || this.clearedThisAttempt) return;

    const handle = this.hitTestHandle(pointer.x, pointer.y);
    const gPos = screenToGrid(this.layout, pointer.x, pointer.y);

    if (handle) {
      this.drag = {
        kind: handle,
        pointerId: pointer.id,
        startGridCol: gPos.col,
        startGridRow: gPos.row,
        origRect: { ...this.rect },
      };
      this.audio?.playClick();
      return;
    }

    // Check if pointer is inside the enclosure for drag-to-move
    const inside =
      gPos.col >= this.rect.col &&
      gPos.col <= this.rect.col + this.rect.w &&
      gPos.row >= this.rect.row &&
      gPos.row <= this.rect.row + this.rect.h;

    if (inside) {
      this.drag = {
        kind: 'move',
        pointerId: pointer.id,
        startGridCol: gPos.col,
        startGridRow: gPos.row,
        origRect: { ...this.rect },
      };
      this.audio?.playClick();
    }
  }

  private onPointerMove(pointer: Phaser.Input.Pointer): void {
    if (this.screenMode !== 'playing' || this.clearedThisAttempt) return;

    if (!this.drag) {
      const h = this.hitTestHandle(pointer.x, pointer.y);
      this.hoveredHandle = h;
      this.input.setDefaultCursor(h ? 'grab' : 'default');
      return;
    }

    if (pointer.id !== this.drag.pointerId) return;
    this.input.setDefaultCursor('grabbing');

    const gPos = screenToGrid(this.layout, pointer.x, pointer.y);
    const dCol = Math.round(gPos.col - this.drag.startGridCol);
    const dRow = Math.round(gPos.row - this.drag.startGridRow);
    const orig = this.drag.origRect;
    const maxC = this.level.gridCols;
    const maxR = this.level.gridRows;

    let c0 = orig.col;
    let r0 = orig.row;
    let c1 = orig.col + orig.w;
    let r1 = orig.row + orig.h;

    if (this.drag.kind === 'move') {
      c0 = Math.max(0, Math.min(maxC - orig.w, orig.col + dCol));
      r0 = Math.max(0, Math.min(maxR - orig.h, orig.row + dRow));
      c1 = c0 + orig.w;
      r1 = r0 + orig.h;
    } else {
      if (this.drag.kind.includes('w')) {
        c0 = Math.max(0, Math.min(c1 - 1, orig.col + dCol));
      }
      if (this.drag.kind.includes('e')) {
        c1 = Math.min(maxC, Math.max(c0 + 1, orig.col + orig.w + dCol));
      }
      if (this.drag.kind.includes('n')) {
        r0 = Math.max(0, Math.min(r1 - 1, orig.row + dRow));
      }
      if (this.drag.kind.includes('s')) {
        r1 = Math.min(maxR, Math.max(r0 + 1, orig.row + orig.h + dRow));
      }
    }

    const nw = c1 - c0;
    const nh = r1 - r0;
    if (c0 !== this.rect.col || r0 !== this.rect.row || nw !== this.rect.w || nh !== this.rect.h) {
      // Do not trigger level clear mid-drag; wait until pointer up so player can adjust smoothly
      this.setRect(c0, r0, nw, nh, false);
    }
  }

  private onPointerUp(pointer: Phaser.Input.Pointer): void {
    if (!this.drag || pointer.id !== this.drag.pointerId) return;
    this.drag = null;
    this.input.setDefaultCursor('default');

    if (this.screenMode === 'playing' && this.status.allValid && !this.clearedThisAttempt) {
      this.triggerVictoryCelebration();
    }
  }

  private pollKeyboardAndGamepad(): void {
    if (this.keys && this.keyCooldown <= 0) {
      if (Phaser.Input.Keyboard.JustDown(this.keys.r)) {
        this.resetLevel();
        this.keyCooldown = 0.25;
        return;
      }

      const left = this.keys.left.isDown || this.keys.a.isDown;
      const right = this.keys.right.isDown || this.keys.d.isDown;
      const up = this.keys.up.isDown || this.keys.w.isDown;
      const down = this.keys.down.isDown || this.keys.s.isDown;

      if (left || right || up || down) {
        const resize = this.keys.shift.isDown;
        const dc = (right ? 1 : 0) - (left ? 1 : 0);
        const dr = (down ? 1 : 0) - (up ? 1 : 0);
        if (resize) {
          this.setRect(this.rect.col, this.rect.row, this.rect.w + dc, this.rect.h + dr, true);
        } else {
          this.setRect(this.rect.col + dc, this.rect.row + dr, this.rect.w, this.rect.h, true);
        }
        this.keyCooldown = 0.16;
      }
    }

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (pad && this.padCooldown <= 0) {
      const axX = pad.axes[0] ?? 0;
      const axY = pad.axes[1] ?? 0;
      const dc = axX > 0.5 || pad.buttons[15]?.pressed ? 1 : axX < -0.5 || pad.buttons[14]?.pressed ? -1 : 0;
      const dr = axY > 0.5 || pad.buttons[13]?.pressed ? 1 : axY < -0.5 || pad.buttons[12]?.pressed ? -1 : 0;
      const resize = Boolean(pad.buttons[0]?.pressed || pad.buttons[4]?.pressed || pad.buttons[5]?.pressed);
      if (dc !== 0 || dr !== 0) {
        if (resize) {
          this.setRect(this.rect.col, this.rect.row, this.rect.w + dc, this.rect.h + dr, true);
        } else {
          this.setRect(this.rect.col + dc, this.rect.row + dr, this.rect.w, this.rect.h, true);
        }
        this.padCooldown = 0.18;
      }
    }
  }

  private triggerVictoryCelebration(): void {
    this.clearedThisAttempt = true;
    this.clearTimer = 0.85;
    this.audio?.playClear();
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(25);
    }

    // Spawn joyful confetti burst over the enclosure
    const center = gridToScreen(
      this.layout,
      this.rect.col + this.rect.w * 0.5,
      this.rect.row + this.rect.h * 0.5
    );
    const colors = [0x26a65b, 0xf59e0b, 0x14b8a6, 0xf43f5e, 0x38bdf8, 0xfacc15];
    for (let i = 0; i < 42; i++) {
      const angle = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.25;
      const speed = 110 + Math.random() * 190;
      this.confetti.push({
        x: center.x + (Math.random() - 0.5) * 40,
        y: center.y - 16 + (Math.random() - 0.5) * 20,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 130,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 10,
        size: 5 + Math.random() * 5,
        color: colors[i % colors.length],
        life: 0,
        maxLife: 1.1 + Math.random() * 0.6,
      });
    }
  }

  private updateConfetti(dt: number): void {
    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.life += dt;
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vy += 320 * dt;
      c.rot += c.vrot * dt;
      if (c.life >= c.maxLife) {
        this.confetti.splice(i, 1);
      }
    }
  }

  private renderConfetti(): void {
    const g = this.fxGfx;
    g.clear();
    for (const c of this.confetti) {
      const alpha = Math.max(0, 1 - c.life / c.maxLife);
      g.fillStyle(c.color, alpha);
      g.fillRect(c.x - c.size * 0.5, c.y - c.size * 0.35, c.size, c.size * 0.7);
    }
  }

  private emitState(): void {
    this.callbacks?.onStateChange(
      this.level,
      this.levelIndex,
      this.getRect(),
      this.getStatus(),
      this.screenMode
    );
  }
}
