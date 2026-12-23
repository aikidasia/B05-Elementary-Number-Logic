import Phaser from 'phaser';
import type {
  AscendingPuzzle,
  CalibrationPuzzle,
  GameModeChoice,
  GamePublicState,
  GameScreen,
  RoundingPuzzle,
  SpringComponent,
  UpgradeState,
  VaultSaveData,
  ZoomLevel,
} from '../types';
import { HorologyAudio } from '../systems/audio';
import { TelescopingScale, ZOOM_LABELS, ZOOM_STEP } from '../systems/numberLine';
import {
  formatThousandths,
  formatTickLabel,
  generatePuzzle,
  getRoundingBounds,
  getRoundingExplanation,
  roundThousandthsToTarget,
} from '../systems/puzzles';
import { bindVaultAutoSave, hydrateVaultSave, persistVaultSave } from '../systems/storage';
import { VaultOverlays } from '../systems/ui';

interface InteractiveRect {
  x: number;
  y: number;
  w: number;
  h: number;
  action: () => void;
  hoverText?: string;
}

interface SpringVisual {
  data: SpringComponent;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  ring: Phaser.GameObjects.Graphics;
  plate: Phaser.GameObjects.Graphics;
  label: Phaser.GameObjects.Text;
  homeX: number;
  homeY: number;
  dragging: boolean;
  grinding: boolean;
}

interface SparkParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  color: number;
  size: number;
}

interface PulseRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  life: number;
  maxLife: number;
  color: number;
}

export class VaultScene extends Phaser.Scene {
  // Core systems
  private audio!: HorologyAudio;
  private overlays!: VaultOverlays;
  private scaleModel = new TelescopingScale();
  private saveData!: VaultSaveData;
  private unbindAutoSave: (() => void) | null = null;

  // Game state
  private screen: GameScreen = 'title';
  private paused = false;
  private modeChoice: GameModeChoice = 'career';
  private stage = 1;
  private score = 0;
  private streak = 0;
  private maxStreak = 0;
  private stagesCleared = 0;
  private runTokens = 0;
  private timeLeft = 90;
  private stageMistakes = 0;
  private puzzle: CalibrationPuzzle | null = null;
  private stageTransitioning = false;
  private feedbackText = '';
  private feedbackColor = '#2ee59d';
  private feedbackTimer = 0;

  // Thermal drift state
  private thermalTemp = 20.0; // Nominal 20.0°C
  private thermalCooldown = 9.0;
  private thermalActive = false;

  // Escapement ticking & grind timers
  private tickAccum = 0;
  private grindAccum = 0;
  private ambientAngle = 0;

  // Layout geometry (recomputed on resize)
  private W = 1280;
  private H = 720;
  private scaleBox = { x: 80, y: 150, w: 1120, h: 160, trackY: 245, padX: 46 };
  private rackSlots: Array<{ x: number; y: number; r: number }> = [];

  // Visual layers
  private bgImage!: Phaser.GameObjects.Image;
  private bgGears: Phaser.GameObjects.Image[] = [];
  private staticGfx!: Phaser.GameObjects.Graphics;
  private scaleGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private hudTexts: Record<string, Phaser.GameObjects.Text> = {};
  private hudRubyIcon!: Phaser.GameObjects.Image;
  private scaleTickLabels: Phaser.GameObjects.Text[] = [];
  private breadcrumbTexts: Phaser.GameObjects.Text[] = [];
  private dynamicButtons: InteractiveRect[] = [];
  private hoverActionRect: InteractiveRect | null = null;

  // Ascending mode visuals
  private springVisuals: SpringVisual[] = [];
  private selectedSpringId: string | null = null;
  private rackSlotLabels: Phaser.GameObjects.Text[] = [];

  // Rounding mode visuals
  private roundingContainer: Phaser.GameObjects.Container | null = null;
  private roundingSpringImg: Phaser.GameObjects.Image | null = null;
  private roundingReadoutText: Phaser.GameObjects.Text | null = null;
  private roundingDecidingBadge: Phaser.GameObjects.Text | null = null;
  private benchmarkButtons: Array<{
    thousandths: number;
    x: number;
    y: number;
    w: number;
    h: number;
    label: string;
  }> = [];

  // Particles & pulses
  private sparks: SparkParticle[] = [];
  private pulses: PulseRing[] = [];
  private floatingTexts: Array<{
    obj: Phaser.GameObjects.Text;
    vy: number;
    life: number;
    maxLife: number;
  }> = [];

  // Bound listener cleanup
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private wheelHandler?: (
    pointer: Phaser.Input.Pointer,
    gameObjects: Phaser.GameObjects.GameObject[],
    deltaX: number,
    deltaY: number,
  ) => void;

  constructor() {
    super({ key: 'VaultScene' });
  }

  init(): void {
    // Reset per-run state cleanly on scene restart
    this.screen = 'title';
    this.paused = false;
    this.stage = 1;
    this.score = 0;
    this.streak = 0;
    this.maxStreak = 0;
    this.stagesCleared = 0;
    this.runTokens = 0;
    this.timeLeft = 90;
    this.stageMistakes = 0;
    this.puzzle = null;
    this.stageTransitioning = false;
    this.feedbackText = '';
    this.feedbackTimer = 0;
    this.thermalTemp = 20.0;
    this.thermalCooldown = 9.0;
    this.thermalActive = false;
    this.selectedSpringId = null;
    this.sparks = [];
    this.pulses = [];
    this.floatingTexts = [];
    this.springVisuals = [];
    this.rackSlotLabels = [];
    this.benchmarkButtons = [];
    this.dynamicButtons = [];
  }

  preload(): void {
    this.load.image('watch_plate_bg', 'assets/backgrounds/watch_plate_bg.png');
    this.load.image('brass_gear', 'assets/sprites/brass_gear.png');
    this.load.image('steel_gear', 'assets/sprites/steel_gear.png');
    this.load.image('balance_spring', 'assets/sprites/balance_spring.png');
    this.load.image('ruby_bearing', 'assets/sprites/ruby_bearing.png');
    this.load.image('loupe_emblem', 'assets/sprites/loupe_emblem.png');
  }

  create(): void {
    this.W = this.scale.width;
    this.H = this.scale.height;

    this.audio = new HorologyAudio();
    void this.audio.preload();

    this.overlays = new VaultOverlays({
      onStart: (mode) => this.startNewRun(mode),
      onReplay: () => this.startNewRun(this.modeChoice),
      onReturnTitle: () => this.returnToTitle(),
      onBuyUpgrade: (key, cost) => this.purchaseUpgrade(key, cost),
      onClickSound: () => {
        this.audio.unlockAndStartBgm();
        this.audio.playGearClick(1.1);
      },
      onCloseModal: () => {
        if (this.screen === 'playing') {
          this.paused = false;
        }
      },
    });

    // Background & decorative rotating watch gears
    this.bgImage = this.add.image(this.W / 2, this.H / 2, 'watch_plate_bg').setDepth(0);
    const gearKeys = ['brass_gear', 'steel_gear', 'brass_gear', 'steel_gear'] as const;
    this.bgGears = gearKeys.map((key) =>
      this.add.image(0, 0, key).setAlpha(0.14).setDepth(1),
    );

    // Core graphics layers
    this.staticGfx = this.add.graphics().setDepth(5);
    this.scaleGfx = this.add.graphics().setDepth(10);
    this.fxGfx = this.add.graphics().setDepth(45);

    this.createHudObjects();
    this.setupInput();
    this.computeLayout();
    this.renderAllStaticAndScale();

    // Responsive resize subscription
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.W = gameSize.width;
      this.H = gameSize.height;
      this.computeLayout();
      this.repositionPuzzleVisuals();
      this.renderAllStaticAndScale();
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      if (this.wheelHandler) {
        this.input.off('wheel', this.wheelHandler);
      }
      if (this.unbindAutoSave) {
        this.unbindAutoSave();
        this.unbindAutoSave = null;
      }
    });

    // Expose window.game handle immediately
    this.registerWindowHandle();

    // Hydrate save data & unlock Start CTA
    void hydrateVaultSave().then((loaded) => {
      this.saveData = loaded;
      this.overlays.syncStats(this.saveData);
      this.overlays.setReady(true);
      this.overlays.showTitle(this.saveData);
      this.unbindAutoSave = bindVaultAutoSave(() => this.saveData);
    });
  }

  private createHudObjects(): void {
    const mono = (size: number, color = '#edf2f7', bold = true): Phaser.Types.GameObjects.Text.TextStyle => ({
      fontFamily: 'SpaceMono, monospace',
      fontSize: `${size}px`,
      fontStyle: bold ? 'bold' : 'normal',
      color,
    });
    const serif = (size: number, color = '#f7e6bf'): Phaser.Types.GameObjects.Text.TextStyle => ({
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: `${size}px`,
      fontStyle: 'bold',
      color,
    });

    this.hudRubyIcon = this.add.image(0, 0, 'ruby_bearing').setDepth(22).setVisible(false);

    this.hudTexts = {
      stage: this.add.text(0, 0, 'STAGE 1', mono(14, '#f2cf7e')).setDepth(22),
      score: this.add.text(0, 0, 'SCORE 0', mono(14, '#edf2f7')).setDepth(22),
      streak: this.add.text(0, 0, 'STREAK 0', mono(13, '#2ee59d')).setDepth(22),
      tokens: this.add.text(0, 0, '0', mono(14, '#ff7b98')).setDepth(22),
      timer: this.add.text(0, 0, '01:30', mono(18, '#f7e6bf')).setOrigin(0.5, 0.5).setDepth(22),
      thermal: this.add.text(0, 0, '20.0°C', mono(12, '#9eb0c2')).setOrigin(0.5, 0.5).setDepth(22),
      coolBtn: this.add.text(0, 0, 'COOL', mono(11, '#14191f')).setOrigin(0.5, 0.5).setDepth(22),
      btnShop: this.add.text(0, 0, 'SHOP', mono(12, '#f2cf7e')).setOrigin(0.5, 0.5).setDepth(22),
      btnHelp: this.add.text(0, 0, '?', mono(14, '#f2cf7e')).setOrigin(0.5, 0.5).setDepth(22),
      btnMute: this.add.text(0, 0, 'SFX', mono(12, '#f2cf7e')).setOrigin(0.5, 0.5).setDepth(22),
      promptTitle: this.add.text(0, 0, '', serif(20, '#f7e6bf')).setOrigin(0.5, 0.5).setDepth(22),
      promptHint: this.add.text(0, 0, '', mono(12, '#c8d6e5', false)).setOrigin(0.5, 0.5).setDepth(22),
      zoomBadge: this.add.text(0, 0, 'WHOLES (1)', mono(12, '#f2cf7e')).setOrigin(0.5, 0.5).setDepth(22),
      feedback: this.add.text(0, 0, '', mono(13, '#2ee59d')).setOrigin(0.5, 0.5).setDepth(35),
      zoomOutBtn: this.add.text(0, 0, '−', mono(18, '#f7e6bf')).setOrigin(0.5, 0.5).setDepth(22),
      zoomInBtn: this.add.text(0, 0, '+', mono(18, '#f7e6bf')).setOrigin(0.5, 0.5).setDepth(22),
      panLeftBtn: this.add.text(0, 0, '◀', mono(13, '#f2cf7e')).setOrigin(0.5, 0.5).setDepth(22),
      panRightBtn: this.add.text(0, 0, '▶', mono(13, '#f2cf7e')).setOrigin(0.5, 0.5).setDepth(22),
      rackLeftLbl: this.add.text(0, 0, '◄ SMALLEST', mono(11, '#d4a853')).setOrigin(0, 0.5).setDepth(22),
      rackRightLbl: this.add.text(0, 0, 'LARGEST ►', mono(11, '#d4a853')).setOrigin(1, 0.5).setDepth(22),
    };

    // Pre-create 11 tick label objects for the telescoping scale
    this.scaleTickLabels = [];
    for (let i = 0; i <= 10; i++) {
      const t = this.add.text(0, 0, '', mono(12, '#e2ebf3')).setOrigin(0.5, 0).setDepth(22);
      this.scaleTickLabels.push(t);
    }

    // Pre-create 4 breadcrumb text objects
    this.breadcrumbTexts = [];
    for (let i = 0; i < 4; i++) {
      const t = this.add.text(0, 0, '', mono(11, '#d4a853')).setOrigin(0, 0.5).setDepth(22);
      this.breadcrumbTexts.push(t);
    }

    this.setGameplayHudVisible(false);
  }

  private setGameplayHudVisible(visible: boolean): void {
    Object.values(this.hudTexts).forEach((t) => t.setVisible(visible));
    this.hudRubyIcon.setVisible(visible);
    this.scaleTickLabels.forEach((t) => t.setVisible(visible));
    this.breadcrumbTexts.forEach((t) => t.setVisible(visible));
    if (visible && this.puzzle) {
      const isAsc = this.puzzle.mode === 'ascending';
      this.hudTexts.rackLeftLbl.setVisible(isAsc);
      this.hudTexts.rackRightLbl.setVisible(isAsc);
    }
  }

  private setupInput(): void {
    // Pointer click handler for canvas buttons, telescoping scale segments, and rack slots
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.paused) return;
      this.audio.unlockAndStartBgm();

      // 1. Check dynamic HUD/scale buttons first
      for (const rect of this.dynamicButtons) {
        if (
          pointer.x >= rect.x &&
          pointer.x <= rect.x + rect.w &&
          pointer.y >= rect.y &&
          pointer.y <= rect.y + rect.h
        ) {
          rect.action();
          return;
        }
      }

      // 2. Check rounding benchmark snap targets if in rounding mode
      if (this.puzzle?.mode === 'rounding' && !this.stageTransitioning) {
        for (const btn of this.benchmarkButtons) {
          if (
            pointer.x >= btn.x &&
            pointer.x <= btn.x + btn.w &&
            pointer.y >= btn.y &&
            pointer.y <= btn.y + btn.h
          ) {
            this.handleRoundingGuess(btn.thousandths, btn.x + btn.w / 2, btn.y + btn.h / 2);
            return;
          }
        }
      }

      // 3. Check telescoping scale track click (click segment to zoom in, or click benchmark notch in rounding mode)
      const sb = this.scaleBox;
      if (
        pointer.x >= sb.x + sb.padX - 18 &&
        pointer.x <= sb.x + sb.w - sb.padX + 18 &&
        pointer.y >= sb.trackY - 46 &&
        pointer.y <= sb.trackY + 48
      ) {
        this.handleScaleClick(pointer.x, pointer.y);
        return;
      }

      // 4. In ascending mode, if a spring is selected via tap, tapping a rack slot places it there
      if (this.puzzle?.mode === 'ascending' && this.selectedSpringId && !this.stageTransitioning) {
        const slotIdx = this.findRackSlotAt(pointer.x, pointer.y);
        if (slotIdx !== -1) {
          this.placeSpringInSlot(this.selectedSpringId, slotIdx);
          this.selectedSpringId = null;
          return;
        }
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.paused) return;
      this.hoverActionRect = null;
      for (const rect of this.dynamicButtons) {
        if (
          pointer.x >= rect.x &&
          pointer.x <= rect.x + rect.w &&
          pointer.y >= rect.y &&
          pointer.y <= rect.y + rect.h
        ) {
          this.hoverActionRect = rect;
          break;
        }
      }
    });

    // Mouse wheel zooming on the telescoping number line
    this.wheelHandler = (
      pointer: Phaser.Input.Pointer,
      _gameObjects: Phaser.GameObjects.GameObject[],
      _deltaX: number,
      deltaY: number,
    ) => {
      if (this.screen !== 'playing' || this.paused) return;
      this.audio.unlockAndStartBgm();
      const sb = this.scaleBox;
      const trackLeft = sb.x + sb.padX;
      const trackW = sb.w - sb.padX * 2;
      const norm = Phaser.Math.Clamp((pointer.x - trackLeft) / trackW, 0, 1);
      const anchorVal = this.scaleModel.normToValue(norm);
      if (deltaY < 0) {
        if (this.scaleModel.zoomIn(anchorVal)) {
          this.audio.playGearClick(1.25);
        }
      } else if (deltaY > 0) {
        if (this.scaleModel.zoomOut()) {
          this.audio.playGearClick(0.85);
        }
      }
    };
    this.input.on('wheel', this.wheelHandler);

    // Keyboard shortcuts (+/- zoom, arrow pan, C to cool thermal drift, M mute)
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (this.screen !== 'playing' || this.paused) return;
      if (ev.key === '+' || ev.key === '=') {
        if (this.scaleModel.zoomIn(this.getFocusAnchorValue())) {
          this.audio.playGearClick(1.25);
        }
      } else if (ev.key === '-' || ev.key === '_') {
        if (this.scaleModel.zoomOut()) {
          this.audio.playGearClick(0.85);
        }
      } else if (ev.key === 'ArrowLeft') {
        if (this.scaleModel.pan(-1)) this.audio.playGearClick(0.95);
      } else if (ev.key === 'ArrowRight') {
        if (this.scaleModel.pan(1)) this.audio.playGearClick(1.05);
      } else if (ev.key === 'c' || ev.key === 'C') {
        this.triggerCoolVent();
      } else if (ev.key === 'm' || ev.key === 'M') {
        this.audio.toggleMute();
      }
    });
  }

  private getFocusAnchorValue(): number {
    if (!this.puzzle) return 5.0;
    if (this.puzzle.mode === 'rounding') {
      return this.puzzle.currentThousandths / 1000;
    }
    if (this.selectedSpringId) {
      const s = this.puzzle.springs.find((sp) => sp.id === this.selectedSpringId);
      if (s) return s.currentThousandths / 1000;
    }
    if (this.puzzle.springs.length > 0) {
      const avg =
        this.puzzle.springs.reduce((acc, sp) => acc + sp.currentThousandths, 0) /
        this.puzzle.springs.length;
      return avg / 1000;
    }
    return this.puzzle.focusWhole + 0.5;
  }

  private handleScaleClick(px: number, py: number): void {
    const sb = this.scaleBox;
    const trackLeft = sb.x + sb.padX;
    const trackW = sb.w - sb.padX * 2;
    const norm = Phaser.Math.Clamp((px - trackLeft) / trackW, 0, 1);
    const clickedVal = this.scaleModel.normToValue(norm);

    // In rounding mode, check if user clicked directly on a benchmark notch!
    if (this.puzzle?.mode === 'rounding' && !this.stageTransitioning) {
      const rp = this.puzzle;
      const requiredLevel: ZoomLevel = rp.targetPlace === 'tenth' ? 1 : 2;
      if (this.scaleModel.level >= requiredLevel) {
        const lowerNorm = this.scaleModel.valueToNorm(rp.lowerBenchmarkThousandths / 1000);
        const upperNorm = this.scaleModel.valueToNorm(rp.upperBenchmarkThousandths / 1000);
        const lowerX = trackLeft + lowerNorm * trackW;
        const upperX = trackLeft + upperNorm * trackW;
        const hitRadius = Math.max(28, trackW * 0.045);

        if (lowerNorm >= -0.02 && lowerNorm <= 1.02 && Math.abs(px - lowerX) <= hitRadius) {
          this.handleRoundingGuess(rp.lowerBenchmarkThousandths, lowerX, sb.trackY);
          return;
        }
        if (upperNorm >= -0.02 && upperNorm <= 1.02 && Math.abs(px - upperX) <= hitRadius) {
          this.handleRoundingGuess(rp.upperBenchmarkThousandths, upperX, sb.trackY);
          return;
        }
      }
    }

    // Otherwise, clicking a segment zooms smoothly into that sub-range!
    if (this.scaleModel.level < 3) {
      this.scaleModel.zoomIn(clickedVal);
      this.audio.playGearClick(1.25);
      this.spawnPulse(px, py, 34, 0xd4a853);
    } else {
      // Already at thousandths; brief tap feedback
      this.audio.playGearClick(1.4);
    }
  }

  // =========================================================================
  // GAME LIFECYCLE
  // =========================================================================

  public startNewRun(mode: GameModeChoice): void {
    this.audio.unlockAndStartBgm();
    this.modeChoice = mode;
    this.screen = 'playing';
    this.paused = false;
    this.stage = 1;
    this.score = 0;
    this.streak = 0;
    this.maxStreak = 0;
    this.stagesCleared = 0;
    this.runTokens = 0;
    const baseTime = this.saveData?.upgrades.chronometerMainspring ? 105 : 90;
    this.timeLeft = baseTime;
    this.thermalTemp = 20.0;
    this.thermalCooldown = 9.0;
    this.thermalActive = false;
    this.feedbackText = '';
    this.feedbackTimer = 0;
    this.overlays.hideAll();
    this.setGameplayHudVisible(true);
    this.loadStage(1);
  }

  public returnToTitle(): void {
    this.screen = 'title';
    this.paused = false;
    this.clearPuzzleVisuals();
    this.setGameplayHudVisible(false);
    this.overlays.showTitle(this.saveData);
    this.renderAllStaticAndScale();
  }

  private endRun(): void {
    this.screen = 'gameover';
    this.paused = false;
    this.audio.playErrorRecoil();
    this.clearPuzzleVisuals();
    this.setGameplayHudVisible(false);

    if (this.saveData) {
      this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
      this.saveData.bestStage = Math.max(this.saveData.bestStage, this.stage);
      void persistVaultSave(this.saveData);
    }

    this.overlays.showSummary({
      score: this.score,
      stagesCleared: this.stagesCleared,
      maxStreak: this.maxStreak,
      runTokens: this.runTokens,
      save: this.saveData,
    });
    this.renderAllStaticAndScale();
  }

  private purchaseUpgrade(key: keyof UpgradeState, cost: number): boolean {
    if (!this.saveData || this.saveData.upgrades[key] || this.saveData.tokens < cost) {
      return false;
    }
    this.saveData.tokens -= cost;
    this.saveData.upgrades[key] = true;
    this.audio.playUpgradeUnlock();
    this.overlays.syncStats(this.saveData);
    void persistVaultSave(this.saveData);
    // Refresh rounding highlight if active
    if (this.puzzle?.mode === 'rounding') {
      this.updateRoundingReadout();
    }
    return true;
  }

  // =========================================================================
  // STAGE LOADING & PUZZLE VISUALS
  // =========================================================================

  private loadStage(stageNum: number): void {
    this.stage = stageNum;
    this.stageMistakes = 0;
    this.stageTransitioning = false;
    this.selectedSpringId = null;
    this.thermalActive = false;
    this.thermalTemp = 20.0;
    this.thermalCooldown = Math.max(5.5, 11 - stageNum * 0.8);
    this.clearPuzzleVisuals();

    this.puzzle = generatePuzzle(stageNum, this.modeChoice);

    // Start the telescoping scale at Wholes (0..10) on Stage 1 so the player experiences the full zoom,
    // or smoothly transition to the relevant Whole / Tenth range on later stages for snappy flow.
    if (stageNum === 1) {
      this.scaleModel.reset(false);
    } else if (this.puzzle.mode === 'rounding') {
      // Start one level above target so player zooms in 1 step!
      const startLevel: ZoomLevel = this.puzzle.targetPlace === 'tenth' ? 0 : 1;
      this.scaleModel.setLevel(startLevel, this.puzzle.currentThousandths / 1000, false);
    } else {
      this.scaleModel.setLevel(1, this.puzzle.focusWhole + 0.5, false);
    }

    this.hudTexts.promptTitle.setText(this.puzzle.promptTitle);
    this.hudTexts.promptHint.setText(this.puzzle.promptHint);
    this.hudTexts.rackLeftLbl.setVisible(this.puzzle.mode === 'ascending');
    this.hudTexts.rackRightLbl.setVisible(this.puzzle.mode === 'ascending');

    this.computeLayout();
    if (this.puzzle.mode === 'ascending') {
      this.buildAscendingVisuals(this.puzzle);
    } else {
      this.buildRoundingVisuals(this.puzzle);
    }
    this.renderAllStaticAndScale();
  }

  private clearPuzzleVisuals(): void {
    this.springVisuals.forEach((sv) => sv.container.destroy());
    this.springVisuals = [];
    this.rackSlotLabels.forEach((lbl) => lbl.destroy());
    this.rackSlotLabels = [];
    if (this.roundingContainer) {
      this.roundingContainer.destroy();
      this.roundingContainer = null;
    }
    this.roundingSpringImg = null;
    this.roundingReadoutText = null;
    this.roundingDecidingBadge = null;
    this.benchmarkButtons = [];
  }

  private buildAscendingVisuals(puzzle: AscendingPuzzle): void {
    const compact = this.H < 500;
    const n = puzzle.springs.length;
    const trayY = this.H - (compact ? 50 : 86);
    const spread = Math.min(this.W - 120, n * (compact ? 116 : 148));
    const startX = this.W / 2 - spread / 2 + spread / (2 * n);
    const stepX = spread / n;

    // Create rack slot index labels
    this.rackSlotLabels = [];
    for (let i = 0; i < n; i++) {
      const slot = this.rackSlots[i];
      const lbl = this.add
        .text(slot.x, slot.y + slot.r + (compact ? 10 : 14), `#${i + 1}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '10px' : '11px',
          color: '#9eb0c2',
        })
        .setOrigin(0.5, 0.5)
        .setDepth(16);
      this.rackSlotLabels.push(lbl);
    }

    const gearDisplaySize = compact ? 56 : 76;

    puzzle.springs.forEach((sp, i) => {
      const homeX = startX + i * stepX;
      const homeY = trayY;
      const container = this.add.container(homeX, homeY).setDepth(28);

      const ring = this.add.graphics();
      const sprite = this.add.image(0, 0, sp.spriteKey);
      sprite.setDisplaySize(gearDisplaySize, gearDisplaySize);

      const plate = this.add.graphics();
      const label = this.add
        .text(0, 0, formatThousandths(sp.currentThousandths, sp.displayDecimals), {
          fontFamily: 'SpaceMono, monospace',
          fontSize: compact ? '13px' : '15px',
          fontStyle: 'bold',
          color: '#fff8e7',
        })
        .setOrigin(0.5, 0.5);

      container.add([ring, sprite, plate, label]);
      const hitSize = Math.max(gearDisplaySize + 18, 64);
      container.setSize(hitSize, hitSize);
      container.setInteractive({ useHandCursor: true, draggable: true });

      const sv: SpringVisual = {
        data: sp,
        container,
        sprite,
        ring,
        plate,
        label,
        homeX,
        homeY,
        dragging: false,
        grinding: false,
      };
      this.drawSpringPlate(sv, false);

      let dragMoved = false;

      container.on('pointerdown', () => {
        if (this.screen !== 'playing' || this.paused || this.stageTransitioning) return;
        this.audio.unlockAndStartBgm();
        this.audio.playGearClick(1.08);
        dragMoved = false;
        this.selectedSpringId = sp.id;
        container.setDepth(40);
      });

      container.on('dragstart', () => {
        if (this.screen !== 'playing' || this.paused || this.stageTransitioning) return;
        sv.dragging = true;
        container.setDepth(42);
      });

      container.on('drag', (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
        if (!sv.dragging) return;
        if (Math.hypot(dragX - container.x, dragY - container.y) > 4) {
          dragMoved = true;
        }
        container.setPosition(dragX, dragY);
      });

      container.on('dragend', () => {
        if (!sv.dragging) return;
        sv.dragging = false;
        container.setDepth(28);

        if (!dragMoved) {
          // Treat as a tap-select; snap back to current slot or home
          this.snapSpringVisualToCurrentPos(sv);
          return;
        }

        const slotIdx = this.findRackSlotAt(container.x, container.y);
        if (slotIdx !== -1) {
          this.placeSpringInSlot(sp.id, slotIdx);
          this.selectedSpringId = null;
        } else {
          // Dropped outside rack -> return to component tray
          sp.slotIndex = null;
          this.snapSpringVisualToCurrentPos(sv);
          this.evaluateAscendingRack();
        }
      });

      this.springVisuals.push(sv);
    });
  }

  private drawSpringPlate(sv: SpringVisual, selected: boolean): void {
    const compact = this.H < 500;
    const plateW = compact ? 68 : 80;
    const plateH = compact ? 22 : 25;
    sv.plate.clear();
    sv.plate.fillStyle(0x10161d, 0.92);
    sv.plate.fillRoundedRect(-plateW / 2, -plateH / 2, plateW, plateH, 6);

    let borderColor = 0xd4a853;
    if (sv.data.locked) borderColor = 0x2ee59d;
    else if (sv.grinding) borderColor = 0xff5a36;
    else if (sv.data.drifting) borderColor = 0xf59e0b;
    else if (selected) borderColor = 0x5eead4;

    sv.plate.lineStyle(selected || sv.grinding ? 2.2 : 1.5, borderColor, 1);
    sv.plate.strokeRoundedRect(-plateW / 2, -plateH / 2, plateW, plateH, 6);

    sv.ring.clear();
    const radius = compact ? 31 : 41;
    if (selected) {
      sv.ring.lineStyle(2.5, 0x5eead4, 0.9);
      sv.ring.strokeCircle(0, 0, radius + 3);
    } else if (sv.data.locked) {
      sv.ring.lineStyle(3, 0x2ee59d, 0.95);
      sv.ring.strokeCircle(0, 0, radius + 3);
    } else if (sv.grinding) {
      sv.ring.lineStyle(2.5, 0xff5a36, 0.95);
      sv.ring.strokeCircle(0, 0, radius + 3);
    } else if (sv.data.drifting) {
      sv.ring.lineStyle(2.5, 0xf59e0b, 0.85);
      sv.ring.strokeCircle(0, 0, radius + 4);
    }
  }

  private findRackSlotAt(x: number, y: number): number {
    let best = -1;
    let bestDist = Infinity;
    for (let i = 0; i < this.rackSlots.length; i++) {
      const s = this.rackSlots[i];
      const d = Math.hypot(x - s.x, y - s.y);
      if (d <= s.r * 1.45 && d < bestDist) {
        best = i;
        bestDist = d;
      }
    }
    return best;
  }

  private placeSpringInSlot(springId: string, targetSlot: number): void {
    if (!this.puzzle || this.puzzle.mode !== 'ascending') return;
    const moving = this.puzzle.springs.find((s) => s.id === springId);
    if (!moving) return;

    const prevSlot = moving.slotIndex;
    const occupant = this.puzzle.springs.find(
      (s) => s.slotIndex === targetSlot && s.id !== springId,
    );

    if (occupant) {
      occupant.slotIndex = prevSlot;
    }
    moving.slotIndex = targetSlot;

    this.audio.playGearClick(1.2);
    this.springVisuals.forEach((sv) => this.snapSpringVisualToCurrentPos(sv));
    this.evaluateAscendingRack();
  }

  private snapSpringVisualToCurrentPos(sv: SpringVisual): void {
    let tx = sv.homeX;
    let ty = sv.homeY;
    if (sv.data.slotIndex !== null && this.rackSlots[sv.data.slotIndex]) {
      tx = this.rackSlots[sv.data.slotIndex].x;
      ty = this.rackSlots[sv.data.slotIndex].y;
    }
    this.tweens.add({
      targets: sv.container,
      x: tx,
      y: ty,
      duration: 140,
      ease: 'Cubic.easeOut',
    });
  }

  private evaluateAscendingRack(): void {
    if (!this.puzzle || this.puzzle.mode !== 'ascending' || this.stageTransitioning) return;

    const n = this.puzzle.springs.length;
    const bySlot: Array<SpringVisual | null> = new Array(n).fill(null);
    for (const sv of this.springVisuals) {
      sv.grinding = false;
      if (sv.data.slotIndex !== null) {
        bySlot[sv.data.slotIndex] = sv;
      }
    }

    let anyGrind = false;
    for (let i = 0; i < n - 1; i++) {
      const left = bySlot[i];
      const right = bySlot[i + 1];
      if (left && right && left.data.currentThousandths > right.data.currentThousandths) {
        left.grinding = true;
        right.grinding = true;
        anyGrind = true;
        // Spawn sparks between the grinding gears!
        const mx = (this.rackSlots[i].x + this.rackSlots[i + 1].x) / 2;
        const my = this.rackSlots[i].y;
        this.spawnSparks(mx, my, 10, 0xff7b36);
      }
    }

    if (anyGrind) {
      this.stageMistakes++;
      this.audio.playGrind();
      this.showFeedback(
        'ESCAPEMENT GRINDING! Adjacent gears are out of ascending order.',
        '#ff7b54',
        2.6,
      );
      this.cameras.main.shake(120, 0.004);
    }

    const allFilled = bySlot.every((s) => s !== null);
    if (allFilled && !anyGrind) {
      // Double check strict ascending across all slots
      let sorted = true;
      for (let i = 0; i < n - 1; i++) {
        if (bySlot[i]!.data.currentThousandths > bySlot[i + 1]!.data.currentThousandths) {
          sorted = false;
          break;
        }
      }
      if (sorted) {
        this.handleStageSuccess();
      }
    }
  }

  // =========================================================================
  // ROUNDING MODE VISUALS & EVALUATION
  // =========================================================================

  private buildRoundingVisuals(puzzle: RoundingPuzzle): void {
    const compact = this.H < 500;
    const availTop = this.scaleBox.y + this.scaleBox.h + (compact ? 22 : 30);
    const centerY = availTop + (this.H - availTop) * 0.46;
    this.roundingContainer = this.add.container(this.W / 2, centerY).setDepth(24);

    const cardW = Math.min(560, this.W - 36);
    const spriteSize = compact ? 58 : 78;
    const springImg = this.add.image(-cardW * 0.34, compact ? -20 : -28, 'steel_gear');
    springImg.setDisplaySize(spriteSize, spriteSize);
    this.roundingSpringImg = springImg;

    const readoutText = this.add
      .text(compact ? 18 : 22, compact ? -32 : -44, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '26px' : '36px',
        fontStyle: 'bold',
        color: '#f7e6bf',
      })
      .setOrigin(0.5, 0.5);
    this.roundingReadoutText = readoutText;

    const decidingBadge = this.add
      .text(compact ? 18 : 22, compact ? -8 : -10, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '11px' : '13px',
        color: '#2ee59d',
      })
      .setOrigin(0.5, 0.5);
    this.roundingDecidingBadge = decidingBadge;

    this.roundingContainer.add([springImg, readoutText, decidingBadge]);
    this.updateRoundingReadout();
    this.rebuildRoundingButtons();
  }

  private updateRoundingReadout(): void {
    if (!this.puzzle || this.puzzle.mode !== 'rounding' || !this.roundingReadoutText) return;
    const formatted = formatThousandths(this.puzzle.currentThousandths, this.puzzle.displayDecimals);
    this.roundingReadoutText.setText(`${formatted} mm`);

    if (this.roundingDecidingBadge) {
      const placeName = this.puzzle.targetPlace === 'tenth' ? 'HUNDREDTHS' : 'THOUSANDTHS';
      const decidingDigit =
        this.puzzle.targetPlace === 'tenth'
          ? Math.floor((this.puzzle.currentThousandths % 100) / 10)
          : this.puzzle.currentThousandths % 10;

      if (this.saveData?.upgrades.precisionLoupe) {
        const dir = decidingDigit >= 5 ? '≥ 5 → ROUND UP' : '< 5 → ROUND DOWN';
        this.roundingDecidingBadge
          .setText(`LOUPE: ${placeName} DIGIT IS ${decidingDigit} (${dir})`)
          .setColor('#2ee59d');
      } else {
        this.roundingDecidingBadge
          .setText(`TARGET: NEAREST ${this.puzzle.targetPlace.toUpperCase()}`)
          .setColor('#d4a853');
      }
    }
  }

  private rebuildRoundingButtons(): void {
    this.benchmarkButtons = [];
    if (!this.puzzle || this.puzzle.mode !== 'rounding') return;

    const compact = this.H < 500;
    const availTop = this.scaleBox.y + this.scaleBox.h + (compact ? 22 : 30);
    const centerY = availTop + (this.H - availTop) * 0.46;
    const btnY = centerY + (compact ? 12 : 20);
    const btnW = compact ? 148 : 184;
    const btnH = compact ? 38 : 46;
    const gap = compact ? 16 : 26;
    const decimals = this.puzzle.targetPlace === 'tenth' ? 1 : 2;

    const lowerLbl = formatThousandths(this.puzzle.lowerBenchmarkThousandths, decimals);
    const upperLbl = formatThousandths(this.puzzle.upperBenchmarkThousandths, decimals);

    this.benchmarkButtons.push(
      {
        thousandths: this.puzzle.lowerBenchmarkThousandths,
        x: this.W / 2 - btnW - gap / 2,
        y: btnY,
        w: btnW,
        h: btnH,
        label: `SNAP ${lowerLbl}`,
      },
      {
        thousandths: this.puzzle.upperBenchmarkThousandths,
        x: this.W / 2 + gap / 2,
        y: btnY,
        w: btnW,
        h: btnH,
        label: `SNAP ${upperLbl}`,
      },
    );
  }

  private handleRoundingGuess(chosenThousandths: number, fxX: number, fxY: number): void {
    if (!this.puzzle || this.puzzle.mode !== 'rounding' || this.stageTransitioning) return;

    const expected = roundThousandthsToTarget(
      this.puzzle.currentThousandths,
      this.puzzle.targetPlace,
    );

    if (chosenThousandths === expected) {
      this.spawnPulse(fxX, fxY, 64, 0x2ee59d);
      this.spawnSparks(fxX, fxY, 18, 0x2ee59d);
      this.handleStageSuccess();
    } else {
      this.stageMistakes++;
      this.streak = 0;
      this.audio.playErrorRecoil();
      this.spawnSparks(fxX, fxY, 12, 0xff5a36);
      this.cameras.main.shake(110, 0.004);
      const explanation = getRoundingExplanation(
        this.puzzle.currentThousandths,
        this.puzzle.targetPlace,
      );
      this.showFeedback(explanation, '#ff8a65', 3.8);
    }
  }

  // =========================================================================
  // STAGE COMPLETION & PRECISION BONUSES
  // =========================================================================

  private handleStageSuccess(): void {
    if (this.stageTransitioning) return;
    this.stageTransitioning = true;

    // Lock all springs visually
    if (this.puzzle?.mode === 'ascending') {
      this.puzzle.springs.forEach((sp) => (sp.locked = true));
      this.rackSlots.forEach((slot) => {
        this.spawnPulse(slot.x, slot.y, slot.r * 1.9, 0x2ee59d);
        this.spawnSparks(slot.x, slot.y, 12, 0x2ee59d);
      });
    }

    this.stagesCleared++;
    const perfect = this.stageMistakes === 0;
    this.streak = perfect ? this.streak + 1 : 1;
    this.maxStreak = Math.max(this.maxStreak, this.streak);

    const basePts = 150 + this.stage * 45;
    const streakBonus = this.streak * 30;
    const earnedPts = basePts + (perfect ? streakBonus : 0);
    this.score += earnedPts;

    const mainspringExtra = this.saveData?.upgrades.chronometerMainspring ? 3 : 0;
    const timeBonus = (perfect ? 8 : 4) + (this.stage >= 3 ? 2 : 0) + mainspringExtra;
    this.timeLeft = Math.min(180, this.timeLeft + timeBonus);

    const earnedTokens = perfect ? 5 + Math.floor(this.stage / 2) : 3;
    this.runTokens += earnedTokens;

    if (this.saveData) {
      this.saveData.tokens += earnedTokens;
      this.saveData.totalCalibrations += 1;
      this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
      this.saveData.bestStage = Math.max(this.saveData.bestStage, this.stage + 1);
      this.overlays.syncStats(this.saveData);
      void persistVaultSave(this.saveData);
    }

    this.audio.playLockChime();
    this.time.delayedCall(180, () => {
      if (this.screen === 'playing') this.audio.playBonusChime();
    });

    const bonusMsg = perfect
      ? `PRECISION LOCK! +${earnedPts} PTS  •  +${timeBonus}s BONUS  •  +${earnedTokens} RUBIES`
      : `CALIBRATED! +${earnedPts} PTS  •  +${timeBonus}s  •  +${earnedTokens} RUBIES`;
    this.showFeedback(bonusMsg, '#2ee59d', 2.0);
    this.spawnFloatingText(this.W / 2, this.scaleBox.y + 30, `+${timeBonus}s PRECISION BONUS`, '#2ee59d');

    this.time.delayedCall(1250, () => {
      if (this.screen === 'playing') {
        this.loadStage(this.stage + 1);
      }
    });
  }

  private showFeedback(msg: string, color: string, duration: number): void {
    this.feedbackText = msg;
    this.feedbackColor = color;
    this.feedbackTimer = duration;
    this.hudTexts.feedback.setText(msg).setColor(color).setVisible(true);
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const obj = this.add
      .text(x, y, text, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '16px',
        fontStyle: 'bold',
        color,
        stroke: '#0b0f14',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(50);
    this.floatingTexts.push({ obj, vy: -34, life: 1.35, maxLife: 1.35 });
  }

  private spawnSparks(x: number, y: number, count: number, color: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 65 + Math.random() * 145;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd - 20,
        life: 0.35 + Math.random() * 0.25,
        maxLife: 0.6,
        color,
        size: 2 + Math.random() * 2.5,
      });
    }
  }

  private spawnPulse(x: number, y: number, maxRadius: number, color: number): void {
    this.pulses.push({
      x,
      y,
      radius: 10,
      maxRadius,
      life: 0.45,
      maxLife: 0.45,
      color,
    });
  }

  // =========================================================================
  // THERMAL DRIFT MECHANIC
  // =========================================================================

  private triggerCoolVent(): void {
    if (!this.thermalActive || !this.puzzle) return;
    this.thermalActive = false;
    this.thermalTemp = 20.0;
    this.thermalCooldown = this.saveData?.upgrades.thermalStabilizer ? 15.0 : 9.5;
    this.audio.playCoolVent();

    if (this.puzzle.mode === 'ascending') {
      this.puzzle.springs.forEach((sp) => {
        sp.drifting = false;
        sp.driftProgress = 0;
      });
    } else {
      this.puzzle.drifting = false;
      this.puzzle.driftProgress = 0;
    }

    this.showFeedback('THERMAL VENT ENGAGED — Springs stabilized at 20.0°C', '#5eead4', 2.0);
    this.spawnPulse(this.W / 2, 28, 42, 0x5eead4);
  }

  private updateThermalDrift(dt: number): void {
    if (this.stage < 2 || !this.puzzle || this.stageTransitioning) return;

    const stabilizerMult = this.saveData?.upgrades.thermalStabilizer ? 0.4 : 1.0;

    if (!this.thermalActive) {
      this.thermalCooldown -= dt * stabilizerMult;
      this.thermalTemp += (20.0 - this.thermalTemp) * Math.min(1, dt * 3);
      if (this.thermalCooldown <= 0) {
        this.thermalActive = true;
        this.audio.playThermalWarn();
        // Pick one unplaced / active spring to drift
        if (this.puzzle.mode === 'ascending') {
          const candidates = this.puzzle.springs.filter((s) => !s.locked);
          if (candidates.length > 0) {
            const pick = candidates[Math.floor(Math.random() * candidates.length)];
            pick.drifting = true;
            pick.driftProgress = 0;
          }
        } else {
          this.puzzle.drifting = true;
          this.puzzle.driftProgress = 0;
        }
        this.showFeedback(
          'THERMAL DRIFT! Heat is warming a spring — tap COOL or lock it quickly!',
          '#f59e0b',
          2.8,
        );
      }
      return;
    }

    // Active thermal drift warms the chamber and slowly shifts a thousandth every few seconds
    this.thermalTemp = Math.min(34.5, this.thermalTemp + dt * 2.1 * stabilizerMult);

    if (this.puzzle.mode === 'ascending') {
      const drifting = this.puzzle.springs.find((s) => s.drifting && !s.locked);
      if (drifting) {
        drifting.driftProgress += dt * stabilizerMult;
        if (drifting.driftProgress >= 3.2) {
          drifting.driftProgress = 0;
          const nextVal = Phaser.Math.Clamp(
            drifting.currentThousandths + drifting.driftDirection,
            100,
            9900,
          );
          // Avoid colliding with another spring's exact value
          const collision = this.puzzle.springs.some(
            (s) => s.id !== drifting.id && s.currentThousandths === nextVal,
          );
          if (!collision) {
            drifting.currentThousandths = nextVal;
            drifting.displayDecimals = 3;
            const sv = this.springVisuals.find((v) => v.data.id === drifting.id);
            if (sv) {
              sv.label.setText(formatThousandths(drifting.currentThousandths, 3));
              this.spawnSparks(sv.container.x, sv.container.y, 6, 0xf59e0b);
            }
            this.evaluateAscendingRack();
          }
        }
      }
    } else if (this.puzzle.drifting) {
      this.puzzle.driftProgress += dt * stabilizerMult;
      if (this.puzzle.driftProgress >= 3.4) {
        this.puzzle.driftProgress = 0;
        // Shift by ±1 thousandth while keeping the bounds & expected benchmark cleanly synced!
        const nextVal = Phaser.Math.Clamp(
          this.puzzle.currentThousandths + this.puzzle.driftDirection,
          101,
          9899,
        );
        this.puzzle.currentThousandths = nextVal;
        this.puzzle.displayDecimals = 3;
        const { lower, upper } = getRoundingBounds(nextVal, this.puzzle.targetPlace);
        this.puzzle.lowerBenchmarkThousandths = lower;
        this.puzzle.upperBenchmarkThousandths = upper;
        this.puzzle.expectedBenchmarkThousandths = roundThousandthsToTarget(
          nextVal,
          this.puzzle.targetPlace,
        );
        this.updateRoundingReadout();
        this.rebuildRoundingButtons();
      }
    }
  }

  // =========================================================================
  // MAIN SIMULATION LOOP (supports deterministic sim(seconds))
  // =========================================================================

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.ambientAngle += dt * 0.22;
    this.bgGears.forEach((g, idx) => {
      g.rotation = this.ambientAngle * (idx % 2 === 0 ? 1 : -0.75);
    });

    if (this.screen !== 'playing' || this.paused) {
      return;
    }

    // Smooth telescoping scale interpolation
    this.scaleModel.update(dt);

    // Chronometer countdown
    if (!this.stageTransitioning) {
      this.timeLeft = Math.max(0, this.timeLeft - dt);
      if (this.timeLeft <= 0) {
        this.endRun();
        return;
      }
    }

    // Soft escapement ticking every 1.0s
    this.tickAccum += dt;
    if (this.tickAccum >= 1.0) {
      this.tickAccum -= 1.0;
      this.audio.playTick();
    }

    // Thermal drift update
    this.updateThermalDrift(dt);

    // Feedback banner fade
    if (this.feedbackTimer > 0) {
      this.feedbackTimer -= dt;
      if (this.feedbackTimer <= 0) {
        this.hudTexts.feedback.setVisible(false);
      }
    }

    // Animate springs (meshed spin when locked, jitter when grinding, gentle heat shimmer when drifting)
    let hasGrinding = false;
    this.springVisuals.forEach((sv, idx) => {
      if (sv.data.locked) {
        sv.sprite.rotation += dt * (idx % 2 === 0 ? 1.8 : -1.8);
      } else if (sv.grinding) {
        hasGrinding = true;
        sv.sprite.rotation = Math.sin(this.ambientAngle * 55 + idx) * 0.14;
      } else if (sv.data.drifting) {
        sv.sprite.rotation += dt * 0.65;
      } else if (sv.data.slotIndex !== null) {
        sv.sprite.rotation += dt * 0.25;
      }
      this.drawSpringPlate(sv, this.selectedSpringId === sv.data.id);
    });

    if (hasGrinding) {
      this.grindAccum += dt;
      if (this.grindAccum >= 0.85) {
        this.grindAccum = 0;
        const firstGrind = this.springVisuals.find((s) => s.grinding);
        if (firstGrind) {
          this.spawnSparks(firstGrind.container.x + 26, firstGrind.container.y, 4, 0xff7b36);
        }
      }
    } else {
      this.grindAccum = 0;
    }

    if (this.roundingSpringImg) {
      const speed = this.puzzle?.mode === 'rounding' && this.puzzle.drifting ? 1.4 : 0.35;
      this.roundingSpringImg.rotation += dt * speed;
    }

    // Update particles & pulses
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 240 * dt;
      p.life -= dt;
      if (p.life <= 0) this.sparks.splice(i, 1);
    }

    for (let i = this.pulses.length - 1; i >= 0; i--) {
      const r = this.pulses[i];
      r.life -= dt;
      const pct = 1 - Math.max(0, r.life / r.maxLife);
      r.radius = 12 + (r.maxRadius - 12) * pct;
      if (r.life <= 0) this.pulses.splice(i, 1);
    }

    for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
      const ft = this.floatingTexts[i];
      ft.obj.y += ft.vy * dt;
      ft.life -= dt;
      ft.obj.setAlpha(Math.max(0, ft.life / ft.maxLife));
      if (ft.life <= 0) {
        ft.obj.destroy();
        this.floatingTexts.splice(i, 1);
      }
    }

    this.renderAllStaticAndScale();
  }

  // =========================================================================
  // LAYOUT & RENDERING
  // =========================================================================

  private computeLayout(): void {
    const W = this.W;
    const H = this.H;
    const compact = H < 500;
    const narrow = W < 760;

    // Cover background
    if (this.bgImage) {
      const sx = W / this.bgImage.width;
      const sy = H / this.bgImage.height;
      const sc = Math.max(sx, sy);
      this.bgImage.setPosition(W / 2, H / 2).setScale(sc);
    }

    // Ambient corner gears
    const gearPos = [
      [W * 0.08, H * 0.22, compact ? 110 : 170],
      [W * 0.92, H * 0.24, compact ? 100 : 155],
      [W * 0.1, H * 0.84, compact ? 105 : 165],
      [W * 0.91, H * 0.82, compact ? 115 : 180],
    ];
    this.bgGears.forEach((g, i) => {
      g.setPosition(gearPos[i][0], gearPos[i][1]).setDisplaySize(gearPos[i][2], gearPos[i][2]);
    });

    const topHudH = compact ? 42 : 52;
    const bannerH = compact ? 44 : 58;
    const sideMargin = Math.max(16, Math.min(48, W * 0.04));

    const scaleY = topHudH + bannerH + (compact ? 6 : 12);
    const scaleH = compact ? Math.max(114, H * 0.34) : Math.max(152, Math.min(188, H * 0.27));
    this.scaleBox = {
      x: sideMargin,
      y: scaleY,
      w: W - sideMargin * 2,
      h: scaleH,
      trackY: scaleY + scaleH * 0.62,
      padX: narrow ? 26 : 44,
    };

    // Position HUD texts cleanly across top bar
    const hudMidY = topHudH / 2;
    const leftPad = Math.max(18, sideMargin);
    this.hudTexts.stage.setPosition(leftPad, hudMidY).setOrigin(0, 0.5).setFontSize(compact ? 12 : 14);
    this.hudTexts.score
      .setPosition(leftPad + (narrow ? 78 : 104), hudMidY)
      .setOrigin(0, 0.5)
      .setFontSize(compact ? 12 : 14);
    this.hudTexts.streak
      .setPosition(leftPad + (narrow ? 164 : 226), hudMidY)
      .setOrigin(0, 0.5)
      .setFontSize(compact ? 11 : 13)
      .setVisible(this.screen === 'playing' && !narrow);

    const tokenX = narrow ? leftPad + 168 : leftPad + 330;
    this.hudRubyIcon
      .setPosition(tokenX, hudMidY)
      .setDisplaySize(compact ? 18 : 22, compact ? 18 : 22);
    this.hudTexts.tokens
      .setPosition(tokenX + 14, hudMidY)
      .setOrigin(0, 0.5)
      .setFontSize(compact ? 12 : 14);

    // Center timer + thermal gauge
    this.hudTexts.timer.setPosition(W * 0.5, hudMidY).setFontSize(compact ? 16 : 20);
    const thermX = W * 0.5 + (narrow ? 76 : 108);
    this.hudTexts.thermal.setPosition(thermX, hudMidY).setFontSize(compact ? 11 : 12);
    this.hudTexts.coolBtn.setPosition(thermX + (narrow ? 48 : 56), hudMidY);

    // Right utility buttons
    const rightEdge = W - leftPad;
    this.hudTexts.btnMute.setPosition(rightEdge - 22, hudMidY);
    this.hudTexts.btnHelp.setPosition(rightEdge - 66, hudMidY);
    this.hudTexts.btnShop.setPosition(rightEdge - 116, hudMidY);

    // Mission banner
    this.hudTexts.promptTitle
      .setPosition(W / 2, topHudH + (compact ? 15 : 21))
      .setFontSize(compact ? 15 : 21);
    this.hudTexts.promptHint
      .setPosition(W / 2, topHudH + (compact ? 33 : 44))
      .setFontSize(compact ? 10 : 12);

    // Feedback toast directly below scale box
    this.hudTexts.feedback
      .setPosition(W / 2, this.scaleBox.y + this.scaleBox.h + (compact ? 13 : 17))
      .setFontSize(compact ? 11 : 13);

    // Escapement Rack slots (for ascending mode)
    const count = this.puzzle?.mode === 'ascending' ? this.puzzle.springs.length : 4;
    const rackY = this.scaleBox.y + this.scaleBox.h + (compact ? 58 : 88);
    const slotR = compact ? 31 : 44;
    const slotSpacing = Math.min(compact ? 94 : 132, (W - sideMargin * 2 - 40) / count);
    const rackStartX = W / 2 - ((count - 1) * slotSpacing) / 2;

    this.rackSlots = [];
    for (let i = 0; i < count; i++) {
      this.rackSlots.push({
        x: rackStartX + i * slotSpacing,
        y: rackY,
        r: slotR,
      });
    }

    if (this.rackSlots.length > 0) {
      this.hudTexts.rackLeftLbl.setPosition(this.rackSlots[0].x - slotR, rackY - slotR - (compact ? 11 : 14));
      this.hudTexts.rackRightLbl.setPosition(
        this.rackSlots[this.rackSlots.length - 1].x + slotR,
        rackY - slotR - (compact ? 11 : 14),
      );
    }
  }

  private repositionPuzzleVisuals(): void {
    if (!this.puzzle) return;
    const compact = this.H < 500;
    if (this.puzzle.mode === 'ascending') {
      const n = this.puzzle.springs.length;
      const trayY = this.H - (compact ? 50 : 86);
      const spread = Math.min(this.W - 120, n * (compact ? 116 : 148));
      const startX = this.W / 2 - spread / 2 + spread / (2 * n);
      const stepX = spread / n;

      this.springVisuals.forEach((sv, i) => {
        sv.homeX = startX + i * stepX;
        sv.homeY = trayY;
        if (!sv.dragging) {
          if (sv.data.slotIndex !== null && this.rackSlots[sv.data.slotIndex]) {
            sv.container.setPosition(
              this.rackSlots[sv.data.slotIndex].x,
              this.rackSlots[sv.data.slotIndex].y,
            );
          } else {
            sv.container.setPosition(sv.homeX, sv.homeY);
          }
        }
      });

      this.rackSlotLabels.forEach((lbl, i) => {
        if (this.rackSlots[i]) {
          lbl.setPosition(this.rackSlots[i].x, this.rackSlots[i].y + this.rackSlots[i].r + (compact ? 10 : 14));
        }
      });
    } else if (this.roundingContainer) {
      const availTop = this.scaleBox.y + this.scaleBox.h + (compact ? 22 : 30);
      const centerY = availTop + (this.H - availTop) * 0.46;
      this.roundingContainer.setPosition(this.W / 2, centerY);
      this.rebuildRoundingButtons();
    }
  }

  private renderAllStaticAndScale(): void {
    this.staticGfx.clear();
    this.scaleGfx.clear();
    this.fxGfx.clear();
    this.dynamicButtons = [];

    // Subtle Optical Loupe frame vignette (always visible for horology immersion)
    this.staticGfx.lineStyle(3, 0xd4a853, 0.35);
    this.staticGfx.strokeRect(6, 6, this.W - 12, this.H - 12);

    if (this.screen !== 'playing') {
      return;
    }

    const compact = this.H < 500;
    const topHudH = compact ? 42 : 52;
    const sb = this.scaleBox;

    // 1. Top HUD Bar Plate
    this.staticGfx.fillStyle(0x10161d, 0.94);
    this.staticGfx.fillRect(0, 0, this.W, topHudH);
    this.staticGfx.lineStyle(1.5, 0xd4a853, 0.55);
    this.staticGfx.lineBetween(0, topHudH, this.W, topHudH);

    // 1b. Mission Banner Dark Contrast Plaque (ensures crisp legibility over brass top bridge)
    const bannerH = compact ? 42 : 54;
    const bannerW = Math.min(this.W - 32, Math.max(540, this.hudTexts.promptHint.width + 52));
    this.staticGfx.fillStyle(0x0f151d, 0.92);
    this.staticGfx.fillRoundedRect(this.W / 2 - bannerW / 2, topHudH + 4, bannerW, bannerH, 10);
    this.staticGfx.lineStyle(1.4, 0xd4a853, 0.58);
    this.staticGfx.strokeRoundedRect(this.W / 2 - bannerW / 2, topHudH + 4, bannerW, bannerH, 10);

    // 1c. Feedback Toast Contrast Pill (when active)
    if (this.feedbackTimer > 0 && this.hudTexts.feedback.visible) {
      const fbW = Math.min(this.W - 32, this.hudTexts.feedback.width + 32);
      const fbH = compact ? 22 : 26;
      const fbY = this.hudTexts.feedback.y;
      this.fxGfx.fillStyle(0x0d131a, 0.94);
      this.fxGfx.fillRoundedRect(this.W / 2 - fbW / 2, fbY - fbH / 2, fbW, fbH, 8);
      this.fxGfx.lineStyle(1.2, 0xd4a853, 0.7);
      this.fxGfx.strokeRoundedRect(this.W / 2 - fbW / 2, fbY - fbH / 2, fbW, fbH, 8);
    }

    // Update live HUD strings
    const mins = Math.floor(this.timeLeft / 60);
    const secs = Math.floor(this.timeLeft % 60);
    this.hudTexts.stage.setText(`STG ${this.stage}`);
    this.hudTexts.score.setText(`SCORE ${this.score}`);
    this.hudTexts.streak.setText(`STREAK ${this.streak}`);
    this.hudTexts.tokens.setText(`${this.saveData ? this.saveData.tokens : 0}`);
    this.hudTexts.timer
      .setText(`${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`)
      .setColor(this.timeLeft <= 15 ? '#ff6b6b' : '#f7e6bf');

    this.hudTexts.thermal
      .setText(`${this.thermalTemp.toFixed(1)}°C`)
      .setColor(this.thermalActive ? '#f59e0b' : '#8da2b8');

    // COOL button (interactive when thermal drift is active)
    const coolX = this.hudTexts.coolBtn.x;
    const coolY = this.hudTexts.coolBtn.y;
    this.hudTexts.coolBtn.setVisible(this.thermalActive);
    if (this.thermalActive) {
      const cw = 48;
      const ch = compact ? 24 : 28;
      this.staticGfx.fillStyle(0x5eead4, 0.95);
      this.staticGfx.fillRoundedRect(coolX - cw / 2, coolY - ch / 2, cw, ch, 6);
      this.dynamicButtons.push({
        x: coolX - cw / 2,
        y: coolY - ch / 2,
        w: cw,
        h: ch,
        action: () => this.triggerCoolVent(),
      });
    }

    // Right utility buttons (SHOP, ?, SFX/MUTE)
    this.hudTexts.btnMute.setText(this.audio.isMuted() ? 'MUTE' : 'SFX');
    this.drawHudButton(this.hudTexts.btnShop.x, this.hudTexts.btnShop.y, 48, compact ? 28 : 32, () => {
      this.audio.playGearClick(1.1);
      this.paused = true;
      this.overlays.showUpgrades(this.saveData, 'playing');
    });
    this.drawHudButton(this.hudTexts.btnHelp.x, this.hudTexts.btnHelp.y, 34, compact ? 28 : 32, () => {
      this.audio.playGearClick(1.1);
      this.paused = true;
      this.overlays.showGuide('playing');
    });
    this.drawHudButton(this.hudTexts.btnMute.x, this.hudTexts.btnMute.y, 44, compact ? 28 : 32, () => {
      this.audio.toggleMute();
    });

    // 2. Telescoping Number Line Loupe Deck
    this.scaleGfx.fillStyle(0x131a22, 0.94);
    this.scaleGfx.fillRoundedRect(sb.x, sb.y, sb.w, sb.h, 12);
    this.scaleGfx.lineStyle(2, 0xd4a853, 0.72);
    this.scaleGfx.strokeRoundedRect(sb.x, sb.y, sb.w, sb.h, 12);

    // Inner optical dial rim highlight
    this.scaleGfx.lineStyle(1, 0xf2cf7e, 0.22);
    this.scaleGfx.strokeRoundedRect(sb.x + 4, sb.y + 4, sb.w - 8, sb.h - 8, 9);

    // Breadcrumb trail & Zoom buttons in top header of deck
    const headerY = sb.y + (compact ? 18 : 22);
    const crumbs = this.scaleModel.getBreadcrumbs();
    let cx = sb.x + 14;
    this.breadcrumbTexts.forEach((txt, i) => {
      if (i < crumbs.length) {
        const c = crumbs[i];
        const prefix = i > 0 ? '› ' : '';
        txt
          .setText(`${prefix}${c.label}`)
          .setPosition(cx, headerY)
          .setColor(c.active ? '#2ee59d' : '#d4a853')
          .setFontSize(compact ? 10 : 11)
          .setVisible(true);
        const bw = txt.width + 10;
        if (!c.active) {
          this.dynamicButtons.push({
            x: cx - 2,
            y: headerY - 14,
            w: bw,
            h: 28,
            action: () => {
              this.scaleModel.setLevel(c.level, (c.min + c.max) / 2);
              this.audio.playGearClick(0.9);
            },
          });
        }
        cx += bw + 4;
      } else {
        txt.setVisible(false);
      }
    });

    // Zoom & Pan controls on top-right of deck
    const ctrlRight = sb.x + sb.w - 14;
    const btnH = compact ? 26 : 30;
    const zInX = ctrlRight - 18;
    const zOutX = ctrlRight - 56;
    const pRightX = ctrlRight - 98;
    const pLeftX = ctrlRight - 134;

    this.hudTexts.zoomInBtn.setPosition(zInX, headerY).setAlpha(this.scaleModel.level < 3 ? 1 : 0.35);
    this.hudTexts.zoomOutBtn.setPosition(zOutX, headerY).setAlpha(this.scaleModel.level > 0 ? 1 : 0.35);
    this.hudTexts.panRightBtn.setPosition(pRightX, headerY).setAlpha(this.scaleModel.level > 0 ? 1 : 0.3);
    this.hudTexts.panLeftBtn.setPosition(pLeftX, headerY).setAlpha(this.scaleModel.level > 0 ? 1 : 0.3);
    this.hudTexts.zoomBadge
      .setText(ZOOM_LABELS[this.scaleModel.level])
      .setPosition(pLeftX - (compact ? 64 : 84), headerY)
      .setVisible(this.W >= 820);

    this.drawScaleControlButton(zInX, headerY, 32, btnH, this.scaleModel.level < 3, () => {
      if (this.scaleModel.zoomIn(this.getFocusAnchorValue())) this.audio.playGearClick(1.25);
    });
    this.drawScaleControlButton(zOutX, headerY, 32, btnH, this.scaleModel.level > 0, () => {
      if (this.scaleModel.zoomOut()) this.audio.playGearClick(0.85);
    });
    this.drawScaleControlButton(pRightX, headerY, 30, btnH, this.scaleModel.level > 0, () => {
      if (this.scaleModel.pan(1)) this.audio.playGearClick(1.05);
    });
    this.drawScaleControlButton(pLeftX, headerY, 30, btnH, this.scaleModel.level > 0, () => {
      if (this.scaleModel.pan(-1)) this.audio.playGearClick(0.95);
    });

    // Draw the micro-scale brushed steel rail & ultra-crisp ticks
    const trackLeft = sb.x + sb.padX;
    const trackW = sb.w - sb.padX * 2;
    const trackY = sb.trackY;

    // Subtle recessed steel channel
    this.scaleGfx.fillStyle(0x0b1016, 0.9);
    this.scaleGfx.fillRoundedRect(trackLeft - 8, trackY - 6, trackW + 16, 12, 6);
    this.scaleGfx.lineStyle(2, 0xd4a853, 0.85);
    this.scaleGfx.lineBetween(trackLeft, trackY, trackLeft + trackW, trackY);

    // 100 micro-ticks (sub-divisions of 10 per major interval)
    for (let i = 0; i <= 100; i++) {
      const x = trackLeft + (i / 100) * trackW;
      const isMajor = i % 10 === 0;
      const isHalf = i % 5 === 0 && !isMajor;
      if (isMajor) {
        this.scaleGfx.lineStyle(2.2, 0xf2cf7e, 0.95);
        this.scaleGfx.lineBetween(x, trackY - 18, x, trackY + 18);
      } else if (isHalf) {
        this.scaleGfx.lineStyle(1.4, 0x9eb0c2, 0.8);
        this.scaleGfx.lineBetween(x, trackY - 11, x, trackY + 11);
      } else {
        this.scaleGfx.lineStyle(1, 0x5c7085, 0.52);
        this.scaleGfx.lineBetween(x, trackY - 6, x, trackY + 6);
      }
    }

    // Major tick numeric labels
    const ticks = this.scaleModel.getMajorTicks();
    for (let i = 0; i <= 10; i++) {
      const x = trackLeft + (i / 10) * trackW;
      const lbl = this.scaleTickLabels[i];
      lbl
        .setText(formatTickLabel(ticks[i], this.scaleModel.level))
        .setPosition(x, trackY + (compact ? 20 : 23))
        .setFontSize(compact ? 10 : 12)
        .setColor('#e2ebf3')
        .setVisible(true);
    }

    // 3. Plot puzzle markers on the telescoping scale
    if (this.puzzle?.mode === 'ascending') {
      this.renderAscendingScaleMarkers(trackLeft, trackW, trackY);
      this.renderEscapementRack();
    } else if (this.puzzle?.mode === 'rounding') {
      this.renderRoundingScaleMarkers(trackLeft, trackW, trackY);
      this.renderRoundingWorkspace();
    }

    // 4. Particles & green lock pulses
    this.pulses.forEach((r) => {
      const alpha = Math.max(0, r.life / r.maxLife);
      this.fxGfx.lineStyle(3.5, r.color, alpha);
      this.fxGfx.strokeCircle(r.x, r.y, r.radius);
    });

    this.sparks.forEach((p) => {
      const alpha = Math.max(0, p.life / p.maxLife);
      this.fxGfx.fillStyle(p.color, alpha);
      this.fxGfx.fillCircle(p.x, p.y, p.size);
    });
  }

  private drawHudButton(x: number, y: number, w: number, h: number, action: () => void): void {
    this.staticGfx.fillStyle(0x1f2a36, 0.92);
    this.staticGfx.fillRoundedRect(x - w / 2, y - h / 2, w, h, 6);
    this.staticGfx.lineStyle(1.2, 0xd4a853, 0.65);
    this.staticGfx.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 6);
    this.dynamicButtons.push({ x: x - w / 2, y: y - h / 2, w, h, action });
  }

  private drawScaleControlButton(
    x: number,
    y: number,
    w: number,
    h: number,
    enabled: boolean,
    action: () => void,
  ): void {
    this.scaleGfx.fillStyle(enabled ? 0x222f3e : 0x161d26, 0.95);
    this.scaleGfx.fillRoundedRect(x - w / 2, y - h / 2, w, h, 6);
    this.scaleGfx.lineStyle(1.2, 0xd4a853, enabled ? 0.8 : 0.25);
    this.scaleGfx.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 6);
    if (enabled) {
      this.dynamicButtons.push({ x: x - w / 2, y: y - h / 2, w, h, action });
    }
  }

  private renderAscendingScaleMarkers(trackLeft: number, trackW: number, trackY: number): void {
    if (!this.puzzle || this.puzzle.mode !== 'ascending') return;

    this.puzzle.springs.forEach((sp, idx) => {
      const val = sp.currentThousandths / 1000;
      const norm = this.scaleModel.valueToNorm(val);
      const isSelected = this.selectedSpringId === sp.id;

      if (norm >= -0.01 && norm <= 1.01) {
        const mx = trackLeft + Phaser.Math.Clamp(norm, 0, 1) * trackW;
        const pinColor = sp.locked
          ? 0x2ee59d
          : isSelected
            ? 0x5eead4
            : sp.drifting
              ? 0xf59e0b
              : 0xd92b4b;
        const stemTop = trackY - (isSelected ? 34 : 24 + (idx % 2) * 6);
        this.scaleGfx.lineStyle(isSelected ? 2.5 : 1.8, pinColor, 0.95);
        this.scaleGfx.lineBetween(mx, trackY, mx, stemTop);
        this.scaleGfx.fillStyle(pinColor, 1);
        this.scaleGfx.fillCircle(mx, stemTop, isSelected ? 6.5 : 5);
        this.scaleGfx.lineStyle(1.2, 0xf7e6bf, 0.9);
        this.scaleGfx.strokeCircle(mx, stemTop, isSelected ? 6.5 : 5);
      }
    });
  }

  private renderEscapementRack(): void {
    if (!this.puzzle || this.puzzle.mode !== 'ascending') return;
    const slots = this.rackSlots;
    if (slots.length === 0) return;

    // Connecting brass escapement bridge bar
    const first = slots[0];
    const last = slots[slots.length - 1];
    this.staticGfx.fillStyle(0x161e27, 0.88);
    this.staticGfx.fillRoundedRect(
      first.x - first.r - 18,
      first.y - first.r - 8,
      last.x - first.x + first.r * 2 + 36,
      first.r * 2 + 16,
      16,
    );
    this.staticGfx.lineStyle(1.8, 0xd4a853, 0.55);
    this.staticGfx.strokeRoundedRect(
      first.x - first.r - 18,
      first.y - first.r - 8,
      last.x - first.x + first.r * 2 + 36,
      first.r * 2 + 16,
      16,
    );

    // Individual gear sockets
    slots.forEach((slot, idx) => {
      const occupant = this.springVisuals.find((sv) => sv.data.slotIndex === idx);
      let ringCol = 0x8c6c31;
      if (occupant?.data.locked) ringCol = 0x2ee59d;
      else if (occupant?.grinding) ringCol = 0xff5a36;
      else if (this.selectedSpringId && !occupant) ringCol = 0x5eead4;

      this.staticGfx.fillStyle(0x0c1117, 0.92);
      this.staticGfx.fillCircle(slot.x, slot.y, slot.r);
      this.staticGfx.lineStyle(2.2, ringCol, 0.95);
      this.staticGfx.strokeCircle(slot.x, slot.y, slot.r);

      // Center ruby pivot dot when empty
      if (!occupant) {
        this.staticGfx.fillStyle(0xd92b4b, 0.65);
        this.staticGfx.fillCircle(slot.x, slot.y, 5);
      }

      // Draw "<" chevron between slots
      if (idx < slots.length - 1) {
        const mx = (slot.x + slots[idx + 1].x) / 2;
        const my = slot.y;
        const leftOcc = this.springVisuals.find((sv) => sv.data.slotIndex === idx);
        const rightOcc = this.springVisuals.find((sv) => sv.data.slotIndex === idx + 1);
        const badPair =
          leftOcc &&
          rightOcc &&
          leftOcc.data.currentThousandths > rightOcc.data.currentThousandths;

        this.staticGfx.lineStyle(2.5, badPair ? 0xff5a36 : 0xd4a853, badPair ? 1 : 0.7);
        this.staticGfx.lineBetween(mx + 4, my - 6, mx - 4, my);
        this.staticGfx.lineBetween(mx - 4, my, mx + 4, my + 6);
      }
    });
  }

  private renderRoundingScaleMarkers(trackLeft: number, trackW: number, trackY: number): void {
    if (!this.puzzle || this.puzzle.mode !== 'rounding') return;
    const rp = this.puzzle;
    const val = rp.currentThousandths / 1000;
    const norm = this.scaleModel.valueToNorm(val);

    // Highlight rounding benchmark interval when visible
    const lowerNorm = this.scaleModel.valueToNorm(rp.lowerBenchmarkThousandths / 1000);
    const upperNorm = this.scaleModel.valueToNorm(rp.upperBenchmarkThousandths / 1000);

    if (upperNorm >= 0 && lowerNorm <= 1) {
      const lx = trackLeft + Phaser.Math.Clamp(lowerNorm, 0, 1) * trackW;
      const ux = trackLeft + Phaser.Math.Clamp(upperNorm, 0, 1) * trackW;
      this.scaleGfx.fillStyle(0xd4a853, 0.14);
      this.scaleGfx.fillRect(lx, trackY - 22, Math.max(4, ux - lx), 44);

      // Precision Loupe upgrade highlights the winning half in emerald!
      if (this.saveData?.upgrades.precisionLoupe) {
        const expected = roundThousandthsToTarget(rp.currentThousandths, rp.targetPlace);
        const midX = (lx + ux) / 2;
        this.scaleGfx.fillStyle(0x2ee59d, 0.18);
        if (expected === rp.lowerBenchmarkThousandths) {
          this.scaleGfx.fillRect(lx, trackY - 22, Math.max(2, midX - lx), 44);
        } else {
          this.scaleGfx.fillRect(midX, trackY - 22, Math.max(2, ux - midX), 44);
        }
      }

      // Interactive ruby benchmark sockets on the scale when zoomed to target place
      const requiredLevel: ZoomLevel = rp.targetPlace === 'tenth' ? 1 : 2;
      if (this.scaleModel.level >= requiredLevel) {
        [
          { norm: lowerNorm, x: trackLeft + lowerNorm * trackW },
          { norm: upperNorm, x: trackLeft + upperNorm * trackW },
        ].forEach((b) => {
          if (b.norm >= -0.01 && b.norm <= 1.01) {
            this.scaleGfx.fillStyle(0xd92b4b, 0.95);
            this.scaleGfx.fillCircle(b.x, trackY, 9);
            this.scaleGfx.lineStyle(2.2, 0xf2cf7e, 1);
            this.scaleGfx.strokeCircle(b.x, trackY, 9);
          }
        });
      }
    }

    // Target measurement optical needle
    if (norm >= -0.01 && norm <= 1.01) {
      const mx = trackLeft + Phaser.Math.Clamp(norm, 0, 1) * trackW;
      const col = rp.drifting ? 0xf59e0b : 0x5eead4;
      this.scaleGfx.lineStyle(2.8, col, 1);
      this.scaleGfx.lineBetween(mx, trackY - 34, mx, trackY + 14);
      this.scaleGfx.fillStyle(col, 1);
      this.scaleGfx.fillTriangle(mx, trackY - 12, mx - 7, trackY - 28, mx + 7, trackY - 28);
    }
  }

  private renderRoundingWorkspace(): void {
    if (!this.puzzle || this.puzzle.mode !== 'rounding') return;
    const compact = this.H < 500;
    const availTop = this.scaleBox.y + this.scaleBox.h + (compact ? 22 : 30);
    const centerY = availTop + (this.H - availTop) * 0.46;
    const cardW = Math.min(560, this.W - 36);
    const cardH = compact ? 124 : 176;

    this.staticGfx.fillStyle(0x131a22, 0.94);
    this.staticGfx.fillRoundedRect(this.W / 2 - cardW / 2, centerY - cardH / 2, cardW, cardH, 14);
    this.staticGfx.lineStyle(1.8, this.puzzle.drifting ? 0xf59e0b : 0xd4a853, 0.78);
    this.staticGfx.strokeRoundedRect(this.W / 2 - cardW / 2, centerY - cardH / 2, cardW, cardH, 14);

    // Draw the two tactile benchmark snap plates
    this.benchmarkButtons.forEach((btn) => {
      this.staticGfx.fillStyle(0x1f2b38, 0.96);
      this.staticGfx.fillRoundedRect(btn.x, btn.y, btn.w, btn.h, 9);
      this.staticGfx.lineStyle(2, 0xd4a853, 0.92);
      this.staticGfx.strokeRoundedRect(btn.x, btn.y, btn.w, btn.h, 9);
    });

    this.syncBenchmarkButtonLabels();
  }

  private syncBenchmarkButtonLabels(): void {
    if (!this.roundingContainer) return;
    this.benchmarkButtons.forEach((btn, idx) => {
      const key = `benchBtn_${idx}`;
      let txt = this.roundingContainer!.getByName(key) as Phaser.GameObjects.Text | null;
      if (!txt) {
        txt = this.add
          .text(0, 0, btn.label, {
            fontFamily: 'SpaceMono, monospace',
            fontSize: this.H < 500 ? '13px' : '15px',
            fontStyle: 'bold',
            color: '#f7e6bf',
          })
          .setOrigin(0.5, 0.5)
          .setName(key);
        this.roundingContainer!.add(txt);
      }
      txt.setText(btn.label);
      txt.setPosition(
        btn.x + btn.w / 2 - this.roundingContainer!.x,
        btn.y + btn.h / 2 - this.roundingContainer!.y,
      );
    });
  }

  // =========================================================================
  // WINDOW.GAME DEBUG / PLAYTEST HANDLE
  // =========================================================================

  private registerWindowHandle(): void {
    const getState = (): GamePublicState => ({
      screen: this.screen,
      score: this.score,
      lives: Math.ceil(this.timeLeft / 30),
      stage: this.stage,
      streak: this.streak,
      maxStreak: this.maxStreak,
      timeLeft: Math.round(this.timeLeft * 10) / 10,
      tokens: this.saveData ? this.saveData.tokens : 0,
      runTokens: this.runTokens,
      modeChoice: this.modeChoice,
      activeMode: this.puzzle ? this.puzzle.mode : 'ascending',
      zoomLevel: this.scaleModel.level,
      viewMin: this.scaleModel.targetMin,
      viewMax: this.scaleModel.targetMax,
      thermalTemp: Math.round(this.thermalTemp * 10) / 10,
      thermalActive: this.thermalActive,
      upgrades: this.saveData
        ? { ...this.saveData.upgrades }
        : { precisionLoupe: false, thermalStabilizer: false, chronometerMainspring: false },
      player: {
        loupeZoom: this.scaleModel.level,
        stage: this.stage,
        streak: this.streak,
      },
    });

    window.game = {
      get state() {
        return getState();
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          this.stepSimulation(dt);
        }
      },
      pause: () => {
        this.paused = true;
      },
      resume: () => {
        this.paused = false;
      },
      startGame: (mode?: GameModeChoice) => {
        this.startNewRun(mode ?? this.overlays.getSelectedMode());
      },
      zoomIn: (targetValue?: number) => {
        this.scaleModel.zoomIn(targetValue ?? this.getFocusAnchorValue());
        this.renderAllStaticAndScale();
      },
      zoomOut: () => {
        this.scaleModel.zoomOut();
        this.renderAllStaticAndScale();
      },
      setZoomLevel: (level: ZoomLevel, anchorValue?: number) => {
        this.scaleModel.setLevel(level, anchorValue ?? this.getFocusAnchorValue(), true);
        this.renderAllStaticAndScale();
      },
    };
  }
}
