import Phaser from 'phaser';
import EventEmitter from 'eventemitter3';
import {
  ELIXIR_COLORS,
  GRID_DENOMINATORS,
  findFirstMismatch,
  formatFraction,
  fracValue,
  getLevelConfig,
  isSortedAscending,
} from '../fractions';
import { GreenhouseAudio } from '../audio';
import {
  FlaskData,
  GameStateSnapshot,
  LevelConfig,
  MismatchInfo,
} from '../types';

// Measured pixel bounds of inner clear glass cylinder in 256x512 flask_glass.png
const FLASK_TEX_W = 256;
const FLASK_TEX_H = 512;
const FLASK_INNER_LEFT = 88;
const FLASK_INNER_RIGHT = 166;
const FLASK_INNER_TOP = 63;
const FLASK_INNER_BOTTOM = 425;
const FLASK_INNER_H = FLASK_INNER_BOTTOM - FLASK_INNER_TOP; // 362

interface Bubble {
  rx: number; // 0..1 across inner width
  ry: number; // 0..1 of liquid height
  speed: number;
  radius: number;
}

interface FlaskVisual {
  data: FlaskData;
  container: Phaser.GameObjects.Container;
  glassSprite: Phaser.GameObjects.Image;
  liquidGfx: Phaser.GameObjects.Graphics;
  highlightGfx: Phaser.GameObjects.Graphics;
  badgeContainer: Phaser.GameObjects.Container;
  badgeNumText: Phaser.GameObjects.Text;
  badgeDenText: Phaser.GameObjects.Text;
  equivBadge: Phaser.GameObjects.Container;
  equivText: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
  bubbles: Bubble[];
  targetX: number;
  targetY: number;
  currentScale: number;
  isDragging: boolean;
  mismatchPulse: number;
}

interface DustParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  radius: number;
  color: number;
}

interface AmbientMote {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  phase: number;
}

export class GreenhouseScene extends Phaser.Scene {
  public eventsBus = new EventEmitter();
  private audio: GreenhouseAudio;

  // Game progression state
  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private round = 1;
  private score = 0;
  private blooms = 0;
  private streak = 0;
  private attemptsThisRound = 0;
  private currentLevel!: LevelConfig;

  // Tool state
  private benchmarkOn = false;
  private benchmarkLevel = 0.5;
  private draggingBenchmark = false;
  private gridOn = false;
  private gridDenominator = 12;

  // Evaluation & shelf tilt physics
  private isEvaluating = false;
  private isTilted = false;
  private shelfAngle = 0;
  private shelfTargetAngle = 0;
  private shelfAngleVel = 0;
  private nextRoundTimer = 0;
  private elapsedSec = 0;

  // Selection & drag state
  private selectedSlot: number | null = null;
  private draggedFlask: FlaskVisual | null = null;
  private dragStartPointer = { x: 0, y: 0 };
  private dragMoved = false;
  private hoveredSlot: number | null = null;

  // Layout metrics
  private viewW = 1280;
  private viewH = 720;
  private shelfCenterX = 680;
  private shelfPivotY = 560;
  private shelfWidth = 680;
  private shelfTopLocalY = -22;
  private flaskScale = 0.54;
  private slotXs: number[] = [];

  // Scene display objects
  private bgSprite!: Phaser.GameObjects.Image;
  private vignetteGfx!: Phaser.GameObjects.Graphics;
  private ambientGfx!: Phaser.GameObjects.Graphics;
  private botanistSprite!: Phaser.GameObjects.Image;
  private botanistBaseY = 600;
  private botanistBaseScale = 0.7;
  private botanistCheerTimer = 0;

  private shelfContainer!: Phaser.GameObjects.Container;
  private shelfSprite!: Phaser.GameObjects.Image;
  private shelfDecorGfx!: Phaser.GameObjects.Graphics;
  private leastLabel!: Phaser.GameObjects.Text;
  private greatestLabel!: Phaser.GameObjects.Text;
  private slotHighlightGfx!: Phaser.GameObjects.Graphics;

  private flasksLayer!: Phaser.GameObjects.Container;
  private flasks: FlaskVisual[] = [];

  private gridContainer!: Phaser.GameObjects.Container;
  private gridGfx!: Phaser.GameObjects.Graphics;
  private gridLabelTexts: Phaser.GameObjects.Text[] = [];

  private benchmarkContainer!: Phaser.GameObjects.Container;
  private benchmarkGfx!: Phaser.GameObjects.Graphics;
  private benchmarkHandle!: Phaser.GameObjects.Container;
  private benchmarkHandleBg!: Phaser.GameObjects.Graphics;
  private benchmarkHandleText!: Phaser.GameObjects.Text;
  private benchmarkSnapFlash = 0;

  private bloomContainer!: Phaser.GameObjects.Container;
  private bloomSprites: Phaser.GameObjects.Image[] = [];
  private vfxGfx!: Phaser.GameObjects.Graphics;

  private dustParticles: DustParticle[] = [];
  private ambientMotes: AmbientMote[] = [];

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor(audio: GreenhouseAudio) {
    super({ key: 'GreenhouseScene' });
    this.audio = audio;
  }

  preload(): void {
    this.load.image('greenhouse_bg', 'assets/backgrounds/greenhouse_bg.png');
    this.load.image('botanist', 'assets/sprites/botanist.png');
    this.load.image('workbench_shelf', 'assets/sprites/workbench_shelf.png');
    this.load.image('flask_glass', 'assets/sprites/flask_glass.png');
    this.load.spritesheet('bloom_flowers', 'assets/sprites/bloom_flowers_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  create(): void {
    // Reset per-run flags cleanly
    this.screen = 'title';
    this.round = 1;
    this.score = 0;
    this.blooms = 0;
    this.streak = 0;
    this.attemptsThisRound = 0;
    this.benchmarkOn = false;
    this.benchmarkLevel = 0.5;
    this.draggingBenchmark = false;
    this.gridOn = false;
    this.isEvaluating = false;
    this.isTilted = false;
    this.shelfAngle = 0;
    this.shelfTargetAngle = 0;
    this.shelfAngleVel = 0;
    this.nextRoundTimer = 0;
    this.selectedSlot = null;
    this.draggedFlask = null;
    this.dustParticles = [];
    this.bloomSprites = [];
    this.flasks = [];

    this.viewW = this.scale.width || 1280;
    this.viewH = this.scale.height || 720;

    // 1. Background
    this.bgSprite = this.add.image(this.viewW / 2, this.viewH / 2, 'greenhouse_bg');
    this.vignetteGfx = this.add.graphics();

    // 2. Ambient sunbeam motes
    this.ambientGfx = this.add.graphics();
    this.ambientMotes = [];
    for (let i = 0; i < 28; i++) {
      this.ambientMotes.push({
        x: Math.random() * this.viewW,
        y: Math.random() * this.viewH,
        vx: 6 + Math.random() * 10,
        vy: -5 - Math.random() * 9,
        radius: 1.5 + Math.random() * 2.5,
        phase: Math.random() * Math.PI * 2,
      });
    }

    // 3. Bloom container (behind/above shelf so flowers sprout majestically)
    this.bloomContainer = this.add.container(0, 0);

    // 4. Botanist character on the left
    this.botanistSprite = this.add.image(150, 600, 'botanist').setOrigin(0.5, 1.0);

    // 5. Tilting Wooden Workbench Shelf Container
    this.shelfContainer = this.add.container(this.shelfCenterX, this.shelfPivotY);
    this.shelfSprite = this.add.image(0, 0, 'workbench_shelf').setOrigin(0.5, 0.5);
    this.shelfDecorGfx = this.add.graphics();
    this.slotHighlightGfx = this.add.graphics();

    this.leastLabel = this.add
      .text(-220, 6, 'LEAST', {
        fontFamily: 'Varela Round, sans-serif',
        fontSize: '13px',
        color: '#f4cc6c',
        stroke: '#1b1409',
        strokeThickness: 3,
      })
      .setOrigin(0, 0.5);

    this.greatestLabel = this.add
      .text(220, 6, 'GREATEST', {
        fontFamily: 'Varela Round, sans-serif',
        fontSize: '13px',
        color: '#6ff5b3',
        stroke: '#1b1409',
        strokeThickness: 3,
      })
      .setOrigin(1, 0.5);

    this.flasksLayer = this.add.container(0, 0);

    // Common-Denominator Grid Overlay (over flasks)
    this.gridContainer = this.add.container(0, 0);
    this.gridGfx = this.add.graphics();
    this.gridContainer.add(this.gridGfx);
    this.gridContainer.setVisible(false);

    // 1/2 Benchmark Line Overlay (over flasks & grid)
    this.benchmarkContainer = this.add.container(0, 0);
    this.benchmarkGfx = this.add.graphics();
    this.benchmarkHandle = this.add.container(0, 0);
    this.benchmarkHandleBg = this.add.graphics();
    this.benchmarkHandleText = this.add
      .text(0, 0, '1/2', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#141c15',
      })
      .setOrigin(0.5, 0.5);
    this.benchmarkHandle.add([this.benchmarkHandleBg, this.benchmarkHandleText]);
    this.benchmarkHandle.setSize(52, 34);
    this.benchmarkHandle.setInteractive({ useHandCursor: true });
    this.benchmarkHandle.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.isEvaluating) return;
      this.audio.unlockAndStartBgm();
      this.draggingBenchmark = true;
      this.audio.playPickup();
      pointer.event?.stopPropagation?.();
    });
    this.benchmarkContainer.add([this.benchmarkGfx, this.benchmarkHandle]);
    this.benchmarkContainer.setVisible(false);

    this.shelfContainer.add([
      this.shelfSprite,
      this.shelfDecorGfx,
      this.leastLabel,
      this.greatestLabel,
      this.slotHighlightGfx,
      this.flasksLayer,
      this.gridContainer,
      this.benchmarkContainer,
    ]);

    // 6. Top VFX layer (golden dust pops & rising spores)
    this.vfxGfx = this.add.graphics();

    // Pointer listeners for dragging flasks & benchmark line
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.handlePointerMove(pointer);
    });
    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      this.handlePointerUp(pointer);
    });

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (this.screen === 'title') {
        if (ev.code === 'Enter' || ev.code === 'Space') {
          this.startGame();
        }
        return;
      }
      if (this.screen !== 'playing' || this.isEvaluating) return;
      if (ev.code === 'KeyB') {
        this.toggleBenchmark();
      } else if (ev.code === 'KeyG') {
        this.toggleGrid();
      } else if (ev.code === 'Enter') {
        this.checkOrder();
      } else if (ev.code === 'ArrowLeft') {
        this.moveKeyboardSelection(-1);
      } else if (ev.code === 'ArrowRight') {
        this.moveKeyboardSelection(1);
      } else if (ev.code === 'Space') {
        if (this.selectedSlot !== null) {
          const next = (this.selectedSlot + 1) % this.flasks.length;
          this.swapSlots(this.selectedSlot, next);
          this.selectedSlot = next;
        } else if (this.flasks.length > 0) {
          this.selectedSlot = 0;
          this.audio.playPickup();
        }
      }
    });

    // Load initial round visually behind the title overlay
    this.loadRound(1);
    this.layoutScene(this.viewW, this.viewH);

    // Responsive resize subscription + cleanup
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });

    this.eventsBus.emit('ready', this.getStateSnapshot());
  }

  public startGame(): void {
    if (this.screen === 'playing') return;
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.screen = 'playing';
    this.emitState();
  }

  public toggleBenchmark(): void {
    if (this.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();
    this.benchmarkOn = !this.benchmarkOn;
    if (this.benchmarkOn) {
      this.benchmarkLevel = 0.5;
      this.benchmarkSnapFlash = 0.35;
    }
    this.benchmarkContainer.setVisible(this.benchmarkOn);
    this.audio.playTool();
    this.redrawBenchmark();
    this.emitState();
  }

  public toggleGrid(): void {
    if (this.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();
    this.gridOn = !this.gridOn;
    this.gridContainer.setVisible(this.gridOn);
    this.audio.playTool();
    this.updateEquivBadges();
    this.redrawGrid();
    this.emitState();
  }

  public stepGridDenominator(delta: number): void {
    if (this.screen !== 'playing') return;
    this.audio.unlockAndStartBgm();
    const idx = GRID_DENOMINATORS.indexOf(this.gridDenominator);
    const cur = idx >= 0 ? idx : 5;
    const nextIdx = Phaser.Math.Clamp(cur + delta, 0, GRID_DENOMINATORS.length - 1);
    if (nextIdx !== cur) {
      this.gridDenominator = GRID_DENOMINATORS[nextIdx];
      this.audio.playClick();
      this.updateEquivBadges();
      this.redrawGrid();
      this.emitState();
    }
  }

  private moveKeyboardSelection(dir: number): void {
    const n = this.flasks.length;
    if (n === 0) return;
    if (this.selectedSlot === null) {
      this.selectedSlot = dir > 0 ? 0 : n - 1;
    } else {
      this.selectedSlot = (this.selectedSlot + dir + n) % n;
    }
    this.audio.playClick();
    this.emitState();
  }

  private loadRound(roundNum: number): void {
    this.round = roundNum;
    this.currentLevel = getLevelConfig(roundNum);
    this.attemptsThisRound = 0;
    this.isEvaluating = false;
    this.isTilted = false;
    this.shelfTargetAngle = 0;
    this.selectedSlot = null;
    this.draggedFlask = null;
    this.nextRoundTimer = 0;

    // Default grid denominator to this round's recommended common denominator
    this.gridDenominator = this.currentLevel.recommendedGridDen;

    // Clear previous flasks
    for (const f of this.flasks) {
      f.container.destroy();
    }
    this.flasks = [];

    // Clear previous round's temporary blooms (keep up to 4 most recent in background? No, clear cleanly per round so new rare flowers sprout!)
    for (const b of this.bloomSprites) {
      b.destroy();
    }
    this.bloomSprites = [];

    // Shuffle elixir colors deterministically per round so colors don't give away order
    const colors = [...ELIXIR_COLORS];
    const rot = (roundNum * 2) % colors.length;
    const rotatedColors = colors.slice(rot).concat(colors.slice(0, rot));

    this.currentLevel.fractions.forEach((frac, idx) => {
      const color = rotatedColors[idx % rotatedColors.length];
      const data: FlaskData = {
        id: `r${roundNum}_f${idx}`,
        fraction: { ...frac },
        color,
        slotIndex: idx,
      };
      const fv = this.createFlaskVisual(data);
      this.flasks.push(fv);
      this.flasksLayer.add(fv.container);
    });

    this.computeSlotPositions();
    for (const fv of this.flasks) {
      fv.targetX = this.slotXs[fv.data.slotIndex];
      fv.targetY = this.shelfTopLocalY;
      fv.container.setPosition(fv.targetX, fv.targetY);
    }

    this.updateEquivBadges();
    this.redrawGrid();
    this.redrawBenchmark();
    this.eventsBus.emit('roundChanged', this.currentLevel);
    this.emitState();
  }

  private createFlaskVisual(data: FlaskData): FlaskVisual {
    const container = this.add.container(0, 0);

    const glassSprite = this.add
      .image(0, 0, 'flask_glass')
      .setOrigin(0.5, 1.0);
    const liquidGfx = this.add.graphics();
    const highlightGfx = this.add.graphics();

    // Fraction badge mounted neatly at the brass base
    const badgeContainer = this.add.container(0, 12);
    const badgeBg = this.add.graphics();
    badgeBg.fillStyle(0x161d15, 0.94);
    badgeBg.lineStyle(2, 0xe8be62, 0.95);
    badgeBg.fillRoundedRect(-28, -28, 56, 54, 10);
    badgeBg.strokeRoundedRect(-28, -28, 56, 54, 10);
    // Vinculum fraction bar
    badgeBg.lineStyle(2, 0xf4cc6c, 1);
    badgeBg.lineBetween(-15, -1, 15, -1);

    const badgeNumText = this.add
      .text(0, -14, String(data.fraction.num), {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '21px',
        fontStyle: 'bold',
        color: '#fcf5e3',
      })
      .setOrigin(0.5, 0.5);

    const badgeDenText = this.add
      .text(0, 13, String(data.fraction.den), {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '21px',
        fontStyle: 'bold',
        color: '#f4cc6c',
      })
      .setOrigin(0.5, 0.5);

    badgeContainer.add([badgeBg, badgeNumText, badgeDenText]);

    // Equivalent fraction pill shown above rim when Common-Denominator Grid is active
    const equivBadge = this.add.container(0, -260);
    const equivBg = this.add.graphics();
    equivBg.fillStyle(0x132b1e, 0.92);
    equivBg.lineStyle(1.5, 0x4de39a, 0.95);
    equivBg.fillRoundedRect(-32, -13, 64, 26, 8);
    equivBg.strokeRoundedRect(-32, -13, 64, 26, 8);
    const equivText = this.add
      .text(0, 0, '', {
        fontFamily: 'Varela Round, sans-serif',
        fontSize: '14px',
        color: '#8effc8',
      })
      .setOrigin(0.5, 0.5);
    equivBadge.add([equivBg, equivText]);
    equivBadge.setVisible(false);

    // Generous interactive hit zone covering cylinder + badge
    const hitZone = this.add
      .zone(0, -120, 110, 290)
      .setOrigin(0.5, 0.5)
      .setInteractive({ useHandCursor: true });

    container.add([
      highlightGfx,
      glassSprite,
      liquidGfx,
      badgeContainer,
      equivBadge,
      hitZone,
    ]);

    // Rising micro-bubbles inside the elixir
    const bubbles: Bubble[] = [];
    for (let i = 0; i < 6; i++) {
      bubbles.push({
        rx: 0.18 + Math.random() * 0.64,
        ry: Math.random(),
        speed: 0.18 + Math.random() * 0.25,
        radius: 1.6 + Math.random() * 2.2,
      });
    }

    const fv: FlaskVisual = {
      data,
      container,
      glassSprite,
      liquidGfx,
      highlightGfx,
      badgeContainer,
      badgeNumText,
      badgeDenText,
      equivBadge,
      equivText,
      hitZone,
      bubbles,
      targetX: 0,
      targetY: 0,
      currentScale: 1,
      isDragging: false,
      mismatchPulse: 0,
    };

    hitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.isEvaluating) return;
      this.audio.unlockAndStartBgm();
      this.clearTilt();

      this.draggedFlask = fv;
      this.dragStartPointer = { x: pointer.x, y: pointer.y };
      this.dragMoved = false;
      this.hoveredSlot = fv.data.slotIndex;
      this.flasksLayer.bringToTop(fv.container);
    });

    return fv;
  }

  private clearTilt(): void {
    if (this.isTilted) {
      this.isTilted = false;
      this.shelfTargetAngle = 0;
      for (const f of this.flasks) {
        f.mismatchPulse = 0;
      }
      this.eventsBus.emit('hideHint');
      this.emitState();
    }
  }

  private handlePointerMove(pointer: Phaser.Input.Pointer): void {
    if (this.draggingBenchmark) {
      const localY = pointer.y - this.shelfPivotY;
      const bottomY = this.getLiquidBottomLocalY();
      const height = this.getLiquidHeightPx();
      const rawLevel = (bottomY - localY) / height;
      this.benchmarkLevel = Phaser.Math.Clamp(rawLevel, 0.05, 0.95);
      this.redrawBenchmark();
      return;
    }

    if (!this.draggedFlask) return;

    const dx = pointer.x - this.dragStartPointer.x;
    const dy = pointer.y - this.dragStartPointer.y;
    if (!this.dragMoved && Math.hypot(dx, dy) > 8) {
      this.dragMoved = true;
      this.draggedFlask.isDragging = true;
      this.selectedSlot = null;
      this.audio.playPickup();
    }

    if (this.dragMoved) {
      const localX = pointer.x - this.shelfCenterX;
      const clampedX = Phaser.Math.Clamp(
        localX,
        -this.shelfWidth * 0.48,
        this.shelfWidth * 0.48
      );
      this.draggedFlask.container.x = clampedX;
      this.draggedFlask.container.y = this.shelfTopLocalY - 18;

      // Determine nearest slot
      let bestSlot = 0;
      let bestDist = Infinity;
      for (let i = 0; i < this.slotXs.length; i++) {
        const d = Math.abs(clampedX - this.slotXs[i]);
        if (d < bestDist) {
          bestDist = d;
          bestSlot = i;
        }
      }
      this.hoveredSlot = bestSlot;
    }
  }

  private handlePointerUp(_pointer: Phaser.Input.Pointer): void {
    if (this.draggingBenchmark) {
      this.draggingBenchmark = false;
      if (Math.abs(this.benchmarkLevel - 0.5) < 0.07) {
        this.benchmarkLevel = 0.5;
        this.benchmarkSnapFlash = 0.45;
        this.audio.playSnap();
      } else {
        this.audio.playClick();
      }
      this.redrawBenchmark();
      this.emitState();
      return;
    }

    if (!this.draggedFlask) return;
    const fv = this.draggedFlask;
    this.draggedFlask = null;
    fv.isDragging = false;

    if (this.dragMoved) {
      const targetSlot = this.hoveredSlot ?? fv.data.slotIndex;
      if (targetSlot !== fv.data.slotIndex) {
        this.swapSlots(fv.data.slotIndex, targetSlot);
      } else {
        this.audio.playPlace();
      }
    } else {
      // Click / Tap-to-Select & Swap
      const clickedSlot = fv.data.slotIndex;
      if (this.selectedSlot === null) {
        this.selectedSlot = clickedSlot;
        this.audio.playPickup();
      } else if (this.selectedSlot === clickedSlot) {
        this.selectedSlot = null;
        this.audio.playClick();
      } else {
        this.swapSlots(this.selectedSlot, clickedSlot);
        this.selectedSlot = null;
      }
    }

    this.hoveredSlot = null;
    this.emitState();
  }

  public swapSlots(slotA: number, slotB: number): void {
    if (slotA === slotB) return;
    const fA = this.flasks.find((f) => f.data.slotIndex === slotA);
    const fB = this.flasks.find((f) => f.data.slotIndex === slotB);
    if (!fA || !fB) return;

    fA.data.slotIndex = slotB;
    fB.data.slotIndex = slotA;
    fA.targetX = this.slotXs[slotB];
    fB.targetX = this.slotXs[slotA];

    this.clearTilt();
    this.audio.playSwap();
    this.emitState();
  }

  public sortFlasksForDebug(): void {
    const sorted = [...this.flasks].sort(
      (a, b) => fracValue(a.data.fraction) - fracValue(b.data.fraction)
    );
    sorted.forEach((f, idx) => {
      f.data.slotIndex = idx;
      f.targetX = this.slotXs[idx];
      f.container.x = f.targetX;
    });
    this.clearTilt();
    this.emitState();
  }

  private getOrderedFlasks(): FlaskVisual[] {
    return [...this.flasks].sort((a, b) => a.data.slotIndex - b.data.slotIndex);
  }

  public checkOrder(): void {
    if (this.screen !== 'playing' || this.isEvaluating) return;
    this.audio.unlockAndStartBgm();
    this.selectedSlot = null;
    this.attemptsThisRound++;

    const ordered = this.getOrderedFlasks();
    const fracs = ordered.map((f) => f.data.fraction);

    if (isSortedAscending(fracs)) {
      this.triggerBloomSuccess(ordered);
    } else {
      const mismatch = findFirstMismatch(fracs);
      if (mismatch) {
        this.triggerShelfTilt(ordered, mismatch);
      }
    }
  }

  private triggerBloomSuccess(ordered: FlaskVisual[]): void {
    this.isEvaluating = true;
    this.isTilted = false;
    this.shelfTargetAngle = 0;
    this.updateEquivBadges();
    this.eventsBus.emit('hideHint');

    this.streak++;
    const bonus = this.attemptsThisRound === 1 ? 50 : 0;
    const gained = 100 + bonus + Math.min(this.streak * 10, 50);
    this.score += gained;
    this.blooms += ordered.length;
    this.botanistCheerTimer = 1.6;

    this.audio.playBloom();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate?.([15, 30, 20]);
      } catch {
        // Ignore on unsupported browsers
      }
    }

    // Golden dust pop at every flask base + rising bioluminescent spores
    const baseYWorld = this.shelfPivotY + this.shelfTopLocalY;
    ordered.forEach((fv, idx) => {
      const wx = this.shelfCenterX + fv.targetX;
      // Golden dust burst around base
      for (let i = 0; i < 16; i++) {
        const ang = (Math.PI * 2 * i) / 16 + Math.random() * 0.3;
        const spd = 40 + Math.random() * 95;
        this.dustParticles.push({
          x: wx + (Math.random() - 0.5) * 28,
          y: baseYWorld - 6,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd * 0.55 - 35,
          life: 0,
          maxLife: 0.55 + Math.random() * 0.4,
          radius: 2.5 + Math.random() * 3.5,
          color: i % 2 === 0 ? 0xffe484 : 0x6ff5b3,
        });
      }
      // Rising spores toward bloom flower
      for (let i = 0; i < 10; i++) {
        this.dustParticles.push({
          x: wx + (Math.random() - 0.5) * 34,
          y: baseYWorld - 60 - Math.random() * 110,
          vx: (Math.random() - 0.5) * 24,
          vy: -85 - Math.random() * 75,
          life: 0,
          maxLife: 0.9 + Math.random() * 0.6,
          radius: 2 + Math.random() * 3,
          color: fv.data.color.glowHex,
        });
      }

      // Sprout rare luminous flower above each flask
      const flowerFrame = (this.round + idx) % 4;
      const flowerY = Math.max(
        118,
        this.shelfPivotY + this.getLiquidTopLocalY() - 56
      );
      const flowerScale = Phaser.Math.Clamp(this.flaskScale * 0.86, 0.28, 0.52);
      const flower = this.add
        .image(wx, flowerY, 'bloom_flowers', flowerFrame)
        .setOrigin(0.5, 0.85)
        .setScale(0.01);
      this.bloomContainer.add(flower);
      this.bloomSprites.push(flower);

      this.tweens.add({
        targets: flower,
        scaleX: flowerScale,
        scaleY: flowerScale,
        duration: 460,
        delay: idx * 70,
        ease: 'Back.easeOut',
      });
    });

    this.eventsBus.emit('bloomSuccess', {
      round: this.round,
      gained,
      bloomsAdded: ordered.length,
    });

    this.nextRoundTimer = 2.1;
    this.emitState();
  }

  private triggerShelfTilt(
    ordered: FlaskVisual[],
    mismatch: MismatchInfo
  ): void {
    this.isTilted = true;
    this.streak = 0;
    // Tilt toward the heavier (left) misplaced flask
    const leftSide = mismatch.leftIndex < ordered.length / 2;
    this.shelfTargetAngle = leftSide ? -0.075 : 0.075;
    this.shelfAngleVel = leftSide ? -0.35 : 0.35;

    ordered[mismatch.leftIndex].mismatchPulse = 1.0;
    ordered[mismatch.rightIndex].mismatchPulse = 1.0;

    this.audio.playTilt();
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      try {
        navigator.vibrate?.(25);
      } catch {
        // Ignore
      }
    }

    this.eventsBus.emit('mismatch', mismatch);
    this.emitState();
  }

  private getLiquidBottomLocalY(): number {
    return (
      this.shelfTopLocalY -
      (FLASK_TEX_H - FLASK_INNER_BOTTOM) * this.flaskScale
    );
  }

  private getLiquidTopLocalY(): number {
    return (
      this.shelfTopLocalY - (FLASK_TEX_H - FLASK_INNER_TOP) * this.flaskScale
    );
  }

  private getLiquidHeightPx(): number {
    return FLASK_INNER_H * this.flaskScale;
  }

  private computeSlotPositions(): void {
    const count = Math.max(1, this.flasks.length);
    const usableW = this.shelfWidth * 0.78;
    const spacing = count > 1 ? Math.min(136, usableW / count) : 0;
    const totalSpan = spacing * (count - 1);
    this.slotXs = [];
    for (let i = 0; i < count; i++) {
      this.slotXs.push(-totalSpan / 2 + i * spacing);
    }
  }

  private layoutScene(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(280, h);

    // Cover-scale background
    const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024);
    this.bgSprite.setPosition(this.viewW / 2, this.viewH / 2).setScale(bgScale);

    // Subtle dark gradient edges for HUD contrast
    this.vignetteGfx.clear();
    this.vignetteGfx.fillGradientStyle(
      0x0b120c,
      0x0b120c,
      0x0b120c,
      0x0b120c,
      0.55,
      0.55,
      0,
      0
    );
    this.vignetteGfx.fillRect(0, 0, this.viewW, Math.min(110, this.viewH * 0.18));
    this.vignetteGfx.fillGradientStyle(
      0x0b120c,
      0x0b120c,
      0x0b120c,
      0x0b120c,
      0,
      0,
      0.62,
      0.62
    );
    this.vignetteGfx.fillRect(
      0,
      this.viewH - Math.min(100, this.viewH * 0.16),
      this.viewW,
      Math.min(100, this.viewH * 0.16)
    );

    const compact = this.viewH < 480 || this.viewW < 760;
    const showBotanist = this.viewW >= 620;

    // Shelf size and position
    this.shelfWidth = Math.min(
      this.viewW * (showBotanist ? 0.72 : 0.9),
      760
    );
    this.shelfCenterX = showBotanist
      ? Math.max(this.viewW * 0.55, this.shelfWidth * 0.5 + 145)
      : this.viewW * 0.5;
    // Clamp so right side never clips
    this.shelfCenterX = Math.min(
      this.shelfCenterX,
      this.viewW - this.shelfWidth * 0.5 - 24
    );
    this.shelfPivotY = this.viewH * (compact ? 0.77 : 0.79);

    const shelfScaleX = this.shelfWidth / 504;
    const shelfScaleY = Phaser.Math.Clamp(shelfScaleX * 0.72, 0.42, 0.82);
    this.shelfSprite.setScale(shelfScaleX, shelfScaleY);
    this.shelfTopLocalY = -18 * shelfScaleY;
    this.shelfContainer.setPosition(this.shelfCenterX, this.shelfPivotY);

    // Direction labels along the front edge of shelf
    const labelY = 8 * shelfScaleY;
    this.leastLabel
      .setPosition(-this.shelfWidth * 0.43, labelY)
      .setFontSize(compact ? '11px' : '13px');
    this.greatestLabel
      .setPosition(this.shelfWidth * 0.43, labelY)
      .setFontSize(compact ? '11px' : '13px');

    this.shelfDecorGfx.clear();
    this.shelfDecorGfx.lineStyle(2, 0xf4cc6c, 0.45);
    this.shelfDecorGfx.lineBetween(
      -this.shelfWidth * 0.28,
      labelY,
      this.shelfWidth * 0.28,
      labelY
    );
    // Arrowhead pointing right
    this.shelfDecorGfx.fillStyle(0x6ff5b3, 0.75);
    this.shelfDecorGfx.fillTriangle(
      this.shelfWidth * 0.28 + 8,
      labelY,
      this.shelfWidth * 0.28 - 2,
      labelY - 4,
      this.shelfWidth * 0.28 - 2,
      labelY + 4
    );

    // Botanist standing to the left of the shelf
    this.botanistSprite.setVisible(showBotanist);
    if (showBotanist) {
      const targetBotanistH = Phaser.Math.Clamp(this.viewH * 0.46, 175, 340);
      this.botanistBaseScale = targetBotanistH / 512;
      const bx = Math.max(
        68,
        this.shelfCenterX - this.shelfWidth * 0.5 - 52 * this.botanistBaseScale
      );
      this.botanistBaseY = Math.min(this.viewH - 64, this.shelfPivotY + 56);
      this.botanistSprite
        .setPosition(bx, this.botanistBaseY)
        .setScale(this.botanistBaseScale);
    }

    // Flask scale fits cleanly between top HUD and wooden shelf
    const maxFlaskH = Math.min(
      this.shelfPivotY - (compact ? 92 : 155),
      compact ? 210 : 300
    );
    const maxFlaskByWidth =
      (this.shelfWidth * 0.76) / Math.max(3, this.flasks.length) / 145;
    this.flaskScale = Phaser.Math.Clamp(
      Math.min(maxFlaskH / FLASK_TEX_H, maxFlaskByWidth),
      0.34,
      0.62
    );

    this.computeSlotPositions();
    for (const fv of this.flasks) {
      fv.glassSprite.setScale(this.flaskScale);
      const badgeScale = Phaser.Math.Clamp(this.flaskScale / 0.52, 0.74, 1.05);
      fv.badgeContainer
        .setPosition(0, 14 * badgeScale)
        .setScale(badgeScale);
      fv.equivBadge
        .setPosition(0, -FLASK_TEX_H * this.flaskScale - 16)
        .setScale(Phaser.Math.Clamp(badgeScale, 0.78, 1.0));
      fv.hitZone.setPosition(0, -FLASK_TEX_H * this.flaskScale * 0.46);
      fv.hitZone.setSize(
        Math.max(82, 165 * this.flaskScale + 18),
        FLASK_TEX_H * this.flaskScale + 54
      );
      fv.targetX = this.slotXs[fv.data.slotIndex];
      fv.targetY = this.shelfTopLocalY;
      if (!fv.isDragging) {
        fv.container.setPosition(fv.targetX, fv.targetY);
      }
    }

    this.redrawGrid();
    this.redrawBenchmark();
  }

  private updateEquivBadges(): void {
    for (const fv of this.flasks) {
      const f = fv.data.fraction;
      if (!this.isEvaluating && this.gridOn && this.gridDenominator % f.den === 0) {
        const scaledNum = f.num * (this.gridDenominator / f.den);
        fv.equivText.setText(`${scaledNum}/${this.gridDenominator}`);
        fv.equivBadge.setVisible(true);
      } else {
        fv.equivBadge.setVisible(false);
      }
    }
  }

  private redrawGrid(): void {
    this.gridGfx.clear();
    for (const t of this.gridLabelTexts) {
      t.destroy();
    }
    this.gridLabelTexts = [];

    if (!this.gridOn) return;

    const bottomY = this.getLiquidBottomLocalY();
    const topY = this.getLiquidTopLocalY();
    const h = bottomY - topY;
    const halfW = this.shelfWidth * 0.44;
    const den = this.gridDenominator;

    // Translucent emerald-tinted glass backdrop panel
    this.gridGfx.fillStyle(0x0f2e22, 0.16);
    this.gridGfx.fillRoundedRect(-halfW, topY - 4, halfW * 2, h + 8, 8);
    this.gridGfx.lineStyle(1.5, 0x4de39a, 0.5);
    this.gridGfx.strokeRoundedRect(-halfW, topY - 4, halfW * 2, h + 8, 8);

    // Draw horizontal division lines for each 1/den step
    for (let i = 0; i <= den; i++) {
      const y = bottomY - (i / den) * h;
      const isHalf = den % 2 === 0 && i === den / 2;
      const isEdge = i === 0 || i === den;
      this.gridGfx.lineStyle(
        isHalf ? 2 : isEdge ? 1.5 : 1,
        isHalf ? 0xffe484 : 0x6ff5b3,
        isHalf ? 0.85 : isEdge ? 0.75 : 0.48
      );
      this.gridGfx.lineBetween(-halfW, y, halfW, y);

      // Show crisp unit labels on the left margin without crowding
      const stepLabel = den <= 8 ? 1 : den <= 12 ? 2 : 4;
      if (i % stepLabel === 0 || isHalf || isEdge) {
        const lbl = this.add
          .text(-halfW - 6, y, `${i}/${den}`, {
            fontFamily: 'Varela Round, sans-serif',
            fontSize: '12px',
            color: isHalf ? '#ffe484' : '#96f7c9',
            stroke: '#0d1a12',
            strokeThickness: 3,
          })
          .setOrigin(1, 0.5);
        this.gridContainer.add(lbl);
        this.gridLabelTexts.push(lbl);
      }
    }
  }

  private redrawBenchmark(): void {
    this.benchmarkGfx.clear();
    if (!this.benchmarkOn) return;

    const bottomY = this.getLiquidBottomLocalY();
    const h = this.getLiquidHeightPx();
    const y = bottomY - this.benchmarkLevel * h;
    const halfW = this.shelfWidth * 0.45;
    const isHalf = Math.abs(this.benchmarkLevel - 0.5) < 0.015;

    // Outer luminous glow beam
    this.benchmarkGfx.lineStyle(
      isHalf ? 7 : 5,
      isHalf ? 0xffe07a : 0x73f2ff,
      0.26 + this.benchmarkSnapFlash * 0.5
    );
    this.benchmarkGfx.lineBetween(-halfW, y, halfW, y);

    // Crisp bright center line
    this.benchmarkGfx.lineStyle(
      2.5,
      isHalf ? 0xfff0a8 : 0xb3fbff,
      0.95
    );
    this.benchmarkGfx.lineBetween(-halfW, y, halfW, y);

    // Brass draggable handle medallion on the right side
    this.benchmarkHandle.setPosition(halfW + 24, y);
    this.benchmarkHandleBg.clear();
    this.benchmarkHandleBg.fillStyle(isHalf ? 0xf4cc6c : 0x73f2ff, 1);
    this.benchmarkHandleBg.lineStyle(2, 0x2a1d08, 1);
    this.benchmarkHandleBg.fillRoundedRect(-26, -15, 52, 30, 10);
    this.benchmarkHandleBg.strokeRoundedRect(-26, -15, 52, 30, 10);

    const pct = Math.round(this.benchmarkLevel * 100);
    this.benchmarkHandleText.setText(isHalf ? '1/2' : `${pct}%`);
  }

  private redrawFlaskLiquids(dt: number): void {
    const innerLeft = (FLASK_INNER_LEFT - FLASK_TEX_W / 2) * this.flaskScale;
    const innerW = (FLASK_INNER_RIGHT - FLASK_INNER_LEFT) * this.flaskScale;
    const bottomLocalY = -(FLASK_TEX_H - FLASK_INNER_BOTTOM) * this.flaskScale;
    const innerH = FLASK_INNER_H * this.flaskScale;

    for (const fv of this.flasks) {
      const val = fracValue(fv.data.fraction);
      const fillH = Math.max(4, val * innerH);
      const fillTopY = bottomLocalY - fillH;

      // Update rising micro-bubbles
      for (const b of fv.bubbles) {
        b.ry += b.speed * dt;
        if (b.ry > 1) {
          b.ry -= 1;
          b.rx = 0.16 + Math.random() * 0.68;
        }
      }

      const g = fv.liquidGfx;
      g.clear();

      // Main glowing elixir column
      g.fillStyle(fv.data.color.bodyHex, 0.88);
      g.fillRoundedRect(innerLeft, fillTopY, innerW, fillH, {
        tl: 3,
        tr: 3,
        bl: 5,
        br: 5,
      });

      // Luminous inner core highlight
      g.fillStyle(fv.data.color.glowHex, 0.45);
      g.fillRect(
        innerLeft + innerW * 0.18,
        fillTopY + 3,
        innerW * 0.36,
        Math.max(2, fillH - 6)
      );

      // Rising micro-bubbles
      g.fillStyle(fv.data.color.topHex, 0.72);
      for (const b of fv.bubbles) {
        const bx = innerLeft + b.rx * innerW;
        const by = bottomLocalY - b.ry * (fillH - 6) - 3;
        g.fillCircle(bx, by, b.radius * Math.max(0.7, this.flaskScale * 1.4));
      }

      // Glowing curved meniscus at exact fraction height
      g.fillStyle(fv.data.color.topHex, 0.94);
      g.fillEllipse(
        innerLeft + innerW / 2,
        fillTopY + 1,
        innerW - 2,
        Math.max(5, 10 * this.flaskScale)
      );

      // Subtle glass specular reflection over liquid
      g.fillStyle(0xffffff, 0.22);
      g.fillRect(
        innerLeft + innerW * 0.12,
        bottomLocalY - innerH + 4,
        Math.max(3, innerW * 0.12),
        innerH - 8
      );

      // Subtle denominator tick marks along right inner wall
      const den = fv.data.fraction.den;
      g.lineStyle(1, 0x3b2a14, 0.45);
      for (let t = 1; t < den; t++) {
        const ty = bottomLocalY - (t / den) * innerH;
        const tickLen = t * 2 === den ? innerW * 0.34 : innerW * 0.2;
        g.lineBetween(innerLeft + innerW - tickLen, ty, innerLeft + innerW, ty);
      }

      // Selection / hover / mismatch glow halo behind flask
      const hg = fv.highlightGfx;
      hg.clear();
      const isSelected = this.selectedSlot === fv.data.slotIndex;
      if (isSelected || fv.isDragging) {
        hg.lineStyle(3.5, 0xffe484, 0.92);
        hg.strokeRoundedRect(
          innerLeft - 10,
          bottomLocalY - innerH - 12,
          innerW + 20,
          innerH + 34,
          12
        );
      } else if (fv.mismatchPulse > 0) {
        const pulseAlpha =
          0.35 + 0.45 * Math.abs(Math.sin(this.elapsedSec * 7));
        hg.lineStyle(4, 0xff8c2b, pulseAlpha);
        hg.strokeRoundedRect(
          innerLeft - 12,
          bottomLocalY - innerH - 14,
          innerW + 24,
          innerH + 38,
          12
        );
      }
    }
  }

  private redrawSlotHighlights(): void {
    this.slotHighlightGfx.clear();
    for (let i = 0; i < this.slotXs.length; i++) {
      const sx = this.slotXs[i];
      const isHovered = this.hoveredSlot === i && this.dragMoved;
      this.slotHighlightGfx.fillStyle(
        isHovered ? 0xffe484 : 0x4de39a,
        isHovered ? 0.32 : 0.12
      );
      this.slotHighlightGfx.fillEllipse(
        sx,
        this.shelfTopLocalY + 2,
        isHovered ? 84 : 66,
        isHovered ? 18 : 13
      );
    }
  }

  public stepSimulation(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);
    this.elapsedSec += clampedDt;

    // 1. Shelf spring tilt physics
    const stiffness = 62;
    const damping = 9.5;
    const accel =
      (this.shelfTargetAngle - this.shelfAngle) * stiffness -
      this.shelfAngleVel * damping;
    this.shelfAngleVel += accel * clampedDt;
    this.shelfAngle += this.shelfAngleVel * clampedDt;
    this.shelfContainer.setRotation(this.shelfAngle);

    // 2. Smooth flask interpolation toward target slots
    for (const fv of this.flasks) {
      if (!fv.isDragging) {
        const lift = this.selectedSlot === fv.data.slotIndex ? -12 : 0;
        fv.container.x = Phaser.Math.Linear(
          fv.container.x,
          fv.targetX,
          Math.min(1, clampedDt * 14)
        );
        fv.container.y = Phaser.Math.Linear(
          fv.container.y,
          fv.targetY + lift,
          Math.min(1, clampedDt * 14)
        );
        fv.currentScale = Phaser.Math.Linear(
          fv.currentScale,
          this.selectedSlot === fv.data.slotIndex ? 1.04 : 1.0,
          Math.min(1, clampedDt * 14)
        );
      } else {
        fv.currentScale = Phaser.Math.Linear(
          fv.currentScale,
          1.07,
          Math.min(1, clampedDt * 14)
        );
      }
      fv.container.setScale(fv.currentScale);
    }

    // 3. Botanist subtle breathing & celebration cheer
    if (this.botanistSprite.visible) {
      let bobY = Math.sin(this.elapsedSec * 2.2) * 2.5;
      if (this.botanistCheerTimer > 0) {
        this.botanistCheerTimer = Math.max(0, this.botanistCheerTimer - clampedDt);
        bobY -= Math.abs(Math.sin(this.elapsedSec * 11)) * 12;
      }
      this.botanistSprite.y = this.botanistBaseY + bobY;
      this.botanistSprite.setRotation(
        this.isTilted ? -0.05 : Math.sin(this.elapsedSec * 1.4) * 0.015
      );
    }

    // 4. Gentle sway on bloomed flowers
    this.bloomSprites.forEach((flower, idx) => {
      flower.setRotation(Math.sin(this.elapsedSec * 2.4 + idx * 1.2) * 0.06);
    });

    // 5. Benchmark snap flash decay
    if (this.benchmarkSnapFlash > 0) {
      this.benchmarkSnapFlash = Math.max(0, this.benchmarkSnapFlash - clampedDt);
      if (this.benchmarkOn) {
        this.redrawBenchmark();
      }
    }

    // 6. Redraw flask liquids, bubbles & slot highlights
    this.redrawFlaskLiquids(clampedDt);
    this.redrawSlotHighlights();

    // 7. Ambient greenhouse motes
    this.ambientGfx.clear();
    for (const m of this.ambientMotes) {
      m.x += m.vx * clampedDt;
      m.y += m.vy * clampedDt;
      if (m.x > this.viewW + 10) m.x = -10;
      if (m.y < -10) m.y = this.viewH + 10;
      const alpha = 0.22 + 0.24 * Math.sin(this.elapsedSec * 1.8 + m.phase);
      this.ambientGfx.fillStyle(0xffe699, alpha);
      this.ambientGfx.fillCircle(m.x, m.y, m.radius);
    }

    // 8. Golden dust & spore particles
    this.vfxGfx.clear();
    for (let i = this.dustParticles.length - 1; i >= 0; i--) {
      const p = this.dustParticles[i];
      p.life += clampedDt;
      if (p.life >= p.maxLife) {
        this.dustParticles.splice(i, 1);
        continue;
      }
      p.x += p.vx * clampedDt;
      p.y += p.vy * clampedDt;
      p.vx *= 0.96;
      const t = 1 - p.life / p.maxLife;
      this.vfxGfx.fillStyle(p.color, t * 0.9);
      this.vfxGfx.fillCircle(p.x, p.y, p.radius * (0.4 + 0.6 * t));
    }

    // 9. Advance to next round after bloom celebration
    if (this.nextRoundTimer > 0) {
      this.nextRoundTimer -= clampedDt;
      if (this.nextRoundTimer <= 0) {
        this.nextRoundTimer = 0;
        this.loadRound(this.round + 1);
      }
    }
  }

  update(_time: number, delta: number): void {
    this.stepSimulation(delta / 1000);
  }

  public getStateSnapshot(): GameStateSnapshot {
    const ordered = this.getOrderedFlasks();
    const fracs = ordered.map((f) => f.data.fraction);
    return {
      screen: this.screen,
      round: this.round,
      score: this.score,
      blooms: this.blooms,
      lives: 3,
      streak: this.streak,
      benchmarkOn: this.benchmarkOn,
      benchmarkLevel: Number(this.benchmarkLevel.toFixed(3)),
      gridOn: this.gridOn,
      gridDenominator: this.gridDenominator,
      isTilted: this.isTilted,
      isEvaluating: this.isEvaluating,
      order: fracs.map(formatFraction),
      isSorted: isSortedAscending(fracs),
      player: {
        x: Math.round(this.botanistSprite?.x ?? 150),
        y: Math.round(this.botanistSprite?.y ?? 600),
        selectedSlot: this.selectedSlot,
      },
    };
  }

  private emitState(): void {
    this.eventsBus.emit('stateChanged', this.getStateSnapshot());
  }
}
