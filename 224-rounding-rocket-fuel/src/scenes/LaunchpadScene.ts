import Phaser from 'phaser';
import type {
  DispatcherFeedback,
  GameStateSnapshot,
  LaunchOutcome,
  Mission,
  RoundPhase,
  ScreenMode,
} from '../types';
import { buildDispatcherFeedback, buildMissionTour, formatNum } from '../missions';
import type { GameAudio } from '../audio';

export interface SceneCallbacks {
  onSceneReady: () => void;
  onShowDispatcher: (feedback: DispatcherFeedback) => void;
  onShowSummary: (summary: {
    score: number;
    highScore: number;
    orbitsHit: number;
    totalMissions: number;
    perfectSnaps: number;
    isNewRecord: boolean;
  }) => void;
  onScoreSaved: (score: number, perfectSnaps: number, completed: boolean) => void;
}

interface LayoutMetrics {
  w: number;
  h: number;
  hudH: number;
  pad: number;
  isCompact: boolean;
  consoleX: number;
  consoleY: number;
  consoleW: number;
  consoleH: number;
  hillLeftX: number;
  hillRightX: number;
  hillBaseY: number;
  hillHeight: number;
  gaugeCx: number;
  gaugeCy: number;
  gaugeR: number;
  dockX: number;
  dockY: number;
  dropBtnX: number;
  dropBtnY: number;
  dropBtnW: number;
  dropBtnH: number;
  zoomOutX: number;
  zoomInX: number;
  zoomY: number;
  zoomBtnSize: number;
  padCenterX: number;
  padGroundY: number;
  orbitY: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  r: number;
  life: number;
  maxLife: number;
  color: number;
  alpha: number;
}

export class LaunchpadScene extends Phaser.Scene {
  private audio!: GameAudio;
  private callbacks!: SceneCallbacks;
  private highScore = 0;

  // Game state
  private screen: ScreenMode = 'title';
  private phase: RoundPhase = 'ready';
  private missions: Mission[] = [];
  private missionIdx = 0;
  private score = 0;
  private streak = 0;
  private orbitsHit = 0;
  private perfectSnaps = 0;
  private lastOutcome: LaunchOutcome = 'none';
  private retryCountForMission = 0;

  // Hill & canister interaction state
  private zoom = 1.0;
  private targetZoom = 1.0;
  private zoomCenter = 0.5;
  private canisterOnHill = false;
  private isDraggingCanister = false;
  private dragMoved = false;
  private placedU = 0.5; // normalized [0, 1] along lower..upper
  private rollU = 0.5;
  private rollVel = 0;
  private chosenTank: 'left' | 'right' = 'left';
  private chosenBenchmark = 0;
  private leftTankFill = 0;
  private rightTankFill = 0;
  private rocketFuelFill = 0;
  private pumpProgress = 0;
  private launchElapsed = 0;
  private successTimer = 0;
  private lastTickStep = -1;
  private crestPinged = false;
  private idleTime = 0;
  private padShake = 0;

  // Layout
  private m!: LayoutMetrics;

  // Visual objects
  private bgImage!: Phaser.GameObjects.Image;
  private worldGfx!: Phaser.GameObjects.Graphics;
  private gantrySprite!: Phaser.GameObjects.Image;
  private rocketSprite!: Phaser.GameObjects.Image;
  private officerSprite!: Phaser.GameObjects.Image;
  private canisterSprite!: Phaser.GameObjects.Image;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private consoleGfx!: Phaser.GameObjects.Graphics;
  private hudGfx!: Phaser.GameObjects.Graphics;

  // Text objects
  private hudMissionText!: Phaser.GameObjects.Text;
  private hudTargetText!: Phaser.GameObjects.Text;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudStreakText!: Phaser.GameObjects.Text;
  private muteBtnBg!: Phaser.GameObjects.Rectangle;
  private muteBtnText!: Phaser.GameObjects.Text;

  private rawTitleText!: Phaser.GameObjects.Text;
  private rawValueText!: Phaser.GameObjects.Text;
  private gaugeLabelText!: Phaser.GameObjects.Text;
  private zoomValText!: Phaser.GameObjects.Text;
  private zoomOutHit!: Phaser.GameObjects.Rectangle;
  private zoomInHit!: Phaser.GameObjects.Rectangle;
  private zoomOutLabel!: Phaser.GameObjects.Text;
  private zoomInLabel!: Phaser.GameObjects.Text;

  private leftTankLabel!: Phaser.GameObjects.Text;
  private rightTankLabel!: Phaser.GameObjects.Text;
  private midCrestLabel!: Phaser.GameObjects.Text;
  private leftSlopeHint!: Phaser.GameObjects.Text;
  private rightSlopeHint!: Phaser.GameObjects.Text;
  private canisterValueBadge!: Phaser.GameObjects.Text;
  private promptHintText!: Phaser.GameObjects.Text;
  private orbitTagText!: Phaser.GameObjects.Text;

  private dropBtnHit!: Phaser.GameObjects.Rectangle;
  private dropBtnLabel!: Phaser.GameObjects.Text;
  private floatText!: Phaser.GameObjects.Text;
  private tickLabels: Phaser.GameObjects.Text[] = [];

  // Particles
  private particles: Particle[] = [];

  // Keyboard & gamepad
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA?: Phaser.Input.Keyboard.Key;
  private keyD?: Phaser.Input.Keyboard.Key;
  private keySpace?: Phaser.Input.Keyboard.Key;
  private keyEnter?: Phaser.Input.Keyboard.Key;
  private gamepadPrevA = false;
  private gamepadPrevLB = false;
  private gamepadPrevRB = false;

  // Resize listener bound reference for clean shutdown
  private boundOnResize?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'LaunchpadScene' });
  }

  configure(audio: GameAudio, callbacks: SceneCallbacks, initialHighScore: number): void {
    this.audio = audio;
    this.callbacks = callbacks;
    this.highScore = initialHighScore;
  }

  setHighScore(hs: number): void {
    this.highScore = Math.max(this.highScore, hs);
  }

  preload(): void {
    this.load.image('launchpad_bg', 'assets/backgrounds/launchpad_bg.png');
    this.load.image('rocket', 'assets/sprites/rocket.png');
    this.load.image('fuel_officer', 'assets/sprites/fuel_officer.png');
    this.load.image('gantry_tower', 'assets/sprites/gantry_tower.png');
    this.load.image('fuel_canister', 'assets/sprites/fuel_canister.png');
  }

  create(): void {
    // Reset per-run state safely
    this.screen = 'title';
    this.phase = 'ready';
    this.missions = buildMissionTour();
    this.missionIdx = 0;
    this.score = 0;
    this.streak = 0;
    this.orbitsHit = 0;
    this.perfectSnaps = 0;
    this.lastOutcome = 'none';
    this.chosenTank = 'left';
    this.chosenBenchmark = 0;
    this.particles = [];
    this.tickLabels = [];

    // 1. Background
    this.bgImage = this.add.image(0, 0, 'launchpad_bg').setOrigin(0.5, 0.5).setDepth(0);

    // 2. World graphics (orbital ring target, launchpad fuel hose, pad glow)
    this.worldGfx = this.add.graphics().setDepth(2);

    // 3. Launchpad sprites
    this.gantrySprite = this.add.image(0, 0, 'gantry_tower').setOrigin(0.5, 1).setDepth(4);
    this.rocketSprite = this.add.image(0, 0, 'rocket').setOrigin(0.5, 1).setDepth(6);
    this.officerSprite = this.add.image(0, 0, 'fuel_officer').setOrigin(0.5, 1).setDepth(8);

    // 4. Particles / exhaust graphics
    this.fxGfx = this.add.graphics().setDepth(7);

    // 5. Console graphics & HUD graphics
    this.consoleGfx = this.add.graphics().setDepth(10);
    this.hudGfx = this.add.graphics().setDepth(20);

    // 6. Canister sprite (draggable)
    this.canisterSprite = this.add.image(0, 0, 'fuel_canister').setOrigin(0.5, 0.5).setDepth(15);

    // 7. Create crisp typography elements
    const monoBold = (size: number, color = '#f5ebd6') => ({
      fontFamily: 'SpaceMono, monospace',
      fontStyle: 'bold',
      fontSize: `${size}px`,
      color,
    });
    const displayBold = (size: number, color = '#f5ebd6') => ({
      fontFamily: 'ChakraPetch, sans-serif',
      fontStyle: 'bold',
      fontSize: `${size}px`,
      color,
    });

    this.hudMissionText = this.add.text(0, 0, 'MISSION 1/10', monoBold(15, '#4ce0d2')).setDepth(22);
    this.hudTargetText = this.add.text(0, 0, 'ROUND TO NEAREST 10', displayBold(18, '#f5ebd6')).setOrigin(0.5, 0.5).setDepth(22);
    this.hudScoreText = this.add.text(0, 0, 'SCORE 0', monoBold(15, '#f5b82e')).setOrigin(1, 0.5).setDepth(22);
    this.hudStreakText = this.add.text(0, 0, 'STREAK 0', monoBold(14, '#3ddc84')).setOrigin(1, 0.5).setDepth(22);

    this.muteBtnBg = this.add
      .rectangle(0, 0, 76, 44, 0x1f3c4c, 0.95)
      .setStrokeStyle(2, 0x24a89e)
      .setDepth(21)
      .setInteractive({ useHandCursor: true });
    this.muteBtnText = this.add
      .text(0, 0, 'AUDIO', monoBold(13, '#f5ebd6'))
      .setOrigin(0.5, 0.5)
      .setDepth(22);

    this.muteBtnBg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation();
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.muteBtnText.setText(muted ? 'MUTED' : 'AUDIO');
      this.muteBtnBg.setStrokeStyle(2, muted ? 0xf05a28 : 0x24a89e);
      if (!muted) this.audio.play('click');
    });

    this.rawTitleText = this.add.text(0, 0, 'RAW TELEMETRY', monoBold(12, '#4ce0d2')).setDepth(14);
    this.rawValueText = this.add.text(0, 0, '47 L', monoBold(26, '#f5b82e')).setDepth(14);
    this.gaugeLabelText = this.add.text(0, 0, 'MIDPOINT PROXIMITY', monoBold(11, '#d6c8ad')).setOrigin(0.5, 0.5).setDepth(14);

    // Zoom controls
    this.zoomOutHit = this.add
      .rectangle(0, 0, 44, 44, 0x1a3646, 1)
      .setStrokeStyle(2, 0x4ce0d2)
      .setDepth(14)
      .setInteractive({ useHandCursor: true });
    this.zoomOutLabel = this.add.text(0, 0, '−', displayBold(22, '#f5ebd6')).setOrigin(0.5, 0.5).setDepth(15);

    this.zoomInHit = this.add
      .rectangle(0, 0, 44, 44, 0x1a3646, 1)
      .setStrokeStyle(2, 0x4ce0d2)
      .setDepth(14)
      .setInteractive({ useHandCursor: true });
    this.zoomInLabel = this.add.text(0, 0, '+', displayBold(22, '#f5ebd6')).setOrigin(0.5, 0.5).setDepth(15);

    this.zoomValText = this.add.text(0, 0, '1.0×', monoBold(13, '#f5ebd6')).setOrigin(0.5, 0.5).setDepth(15);

    this.zoomOutHit.on('pointerdown', (p: Phaser.Input.Pointer) => {
      p.event?.stopPropagation();
      this.adjustZoom(-0.25);
    });
    this.zoomInHit.on('pointerdown', (p: Phaser.Input.Pointer) => {
      p.event?.stopPropagation();
      this.adjustZoom(0.25);
    });

    // Hill & Tank labels
    this.leftTankLabel = this.add.text(0, 0, '40 L', monoBold(16, '#f5ebd6')).setOrigin(0.5, 0.5).setDepth(14);
    this.rightTankLabel = this.add.text(0, 0, '50 L', monoBold(16, '#f5ebd6')).setOrigin(0.5, 0.5).setDepth(14);
    this.midCrestLabel = this.add.text(0, 0, 'MIDPOINT 45', monoBold(12, '#3ddc84')).setOrigin(0.5, 1).setDepth(14);
    this.leftSlopeHint = this.add.text(0, 0, '← ROLLS LEFT', monoBold(11, '#f5b82e')).setOrigin(0.5, 0.5).setDepth(13);
    this.rightSlopeHint = this.add.text(0, 0, 'ROLLS RIGHT →', monoBold(11, '#3ddc84')).setOrigin(0.5, 0.5).setDepth(13);

    this.canisterValueBadge = this.add
      .text(0, 0, '47 L', monoBold(15, '#0f1b24'))
      .setOrigin(0.5, 0.5)
      .setBackgroundColor('#f5b82e')
      .setPadding(6, 3, 6, 3)
      .setDepth(16);

    const isCoarse = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
    const hintCopy = isCoarse
      ? 'Drag fuel onto the hill or tap a tick, then tap DROP & FUEL'
      : 'Drag fuel onto the hill (or click a tick & press DROP & FUEL)';
    this.promptHintText = this.add.text(0, 0, hintCopy, displayBold(13, '#d6c8ad')).setOrigin(0.5, 0.5).setDepth(14);

    this.orbitTagText = this.add
      .text(0, 0, 'ORBITAL RING TARGET', monoBold(11, '#f5b82e'))
      .setOrigin(0.5, 1)
      .setDepth(5);

    // Drop & Fuel confirm button
    this.dropBtnHit = this.add
      .rectangle(0, 0, 176, 46, 0xf05a28, 1)
      .setStrokeStyle(2.5, 0xf5ebd6)
      .setDepth(14)
      .setInteractive({ useHandCursor: true });
    this.dropBtnLabel = this.add.text(0, 0, 'DROP & FUEL', displayBold(16, '#f5ebd6')).setOrigin(0.5, 0.5).setDepth(15);

    this.dropBtnHit.on('pointerdown', (p: Phaser.Input.Pointer) => {
      p.event?.stopPropagation();
      if (this.screen === 'playing' && (this.phase === 'ready' || this.phase === 'dragging') && this.canisterOnHill) {
        this.audio.play('click');
        this.triggerRollFromPlaced();
      }
    });

    // Floating feedback text
    this.floatText = this.add
      .text(0, 0, '', displayBold(22, '#3ddc84'))
      .setOrigin(0.5, 0.5)
      .setStroke('#0f1b24', 5)
      .setDepth(30)
      .setVisible(false);

    // Pool of tick labels (up to 11)
    for (let i = 0; i < 11; i++) {
      const t = this.add.text(0, 0, '', monoBold(11, '#d6c8ad')).setOrigin(0.5, 0).setDepth(13).setVisible(false);
      this.tickLabels.push(t);
    }

    // Pointer interaction for hill & canister
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing') return;
      if (this.phase !== 'ready' && this.phase !== 'dragging') return;
      this.audio.unlockAndStartBgm();

      // Ignore clicks on buttons handled separately
      if (this.isPointInRect(pointer.x, pointer.y, this.zoomOutHit)) return;
      if (this.isPointInRect(pointer.x, pointer.y, this.zoomInHit)) return;
      if (this.isPointInRect(pointer.x, pointer.y, this.muteBtnBg)) return;
      if (this.canisterOnHill && this.isPointInRect(pointer.x, pointer.y, this.dropBtnHit)) return;

      const distCanister = Phaser.Math.Distance.Between(
        pointer.x,
        pointer.y,
        this.canisterSprite.x,
        this.canisterSprite.y,
      );
      const inHillZone =
        pointer.x >= this.m.consoleX + 12 &&
        pointer.x <= this.m.consoleX + this.m.consoleW - 12 &&
        pointer.y >= this.m.hillBaseY - this.m.hillHeight - 60 &&
        pointer.y <= this.m.hillBaseY + 42;

      if (distCanister < 68 || inHillZone) {
        this.isDraggingCanister = true;
        this.dragMoved = false;
        this.phase = 'dragging';
        this.canisterOnHill = true;
        this.updateCanisterFromPointerX(pointer.x);
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDraggingCanister || this.screen !== 'playing') return;
      if (pointer.isDown) {
        this.dragMoved = true;
        this.updateCanisterFromPointerX(pointer.x);
      }
    });

    this.input.on('pointerup', () => {
      if (!this.isDraggingCanister) return;
      this.isDraggingCanister = false;
      if (this.screen !== 'playing' || this.phase !== 'dragging') return;
      if (this.dragMoved) {
        // Direct drag-and-release rolls immediately!
        this.triggerRollFromPlaced();
      } else {
        // Single click/tap places canister on the hill so player can fine-tune or click DROP & FUEL
        this.phase = 'ready';
        this.audio.play('slide_tick');
      }
    });

    // Mouse wheel zoom over console
    this.input.on('wheel', (pointer: Phaser.Input.Pointer, _go: unknown, _dx: number, dy: number) => {
      if (this.screen !== 'playing') return;
      if (
        pointer.x >= this.m.consoleX &&
        pointer.x <= this.m.consoleX + this.m.consoleW &&
        pointer.y >= this.m.consoleY &&
        pointer.y <= this.m.consoleY + this.m.consoleH
      ) {
        this.adjustZoom(dy < 0 ? 0.25 : -0.25);
      }
    });

    // Keyboard controls
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.keyA = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A);
      this.keyD = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D);
      this.keySpace = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
      this.keyEnter = this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);
    }

    // Initial layout & resize subscription
    this.layout(this.scale.width, this.scale.height);
    this.boundOnResize = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.boundOnResize);
    this.events.once('shutdown', () => {
      if (this.boundOnResize) {
        this.scale.off('resize', this.boundOnResize);
        this.boundOnResize = undefined;
      }
    });

    this.setGameplayVisible(false);
    this.callbacks?.onSceneReady();
  }

  private isPointInRect(px: number, py: number, rect: Phaser.GameObjects.Rectangle): boolean {
    if (!rect.visible) return false;
    const hw = rect.width * 0.5;
    const hh = rect.height * 0.5;
    return px >= rect.x - hw && px <= rect.x + hw && py >= rect.y - hh && py <= rect.y + hh;
  }

  private setGameplayVisible(visible: boolean): void {
    const els: Array<Phaser.GameObjects.GameObject & { setVisible(v: boolean): unknown }> = [
      this.consoleGfx,
      this.hudGfx,
      this.hudMissionText,
      this.hudTargetText,
      this.hudScoreText,
      this.hudStreakText,
      this.muteBtnBg,
      this.muteBtnText,
      this.rawTitleText,
      this.rawValueText,
      this.gaugeLabelText,
      this.zoomOutHit,
      this.zoomOutLabel,
      this.zoomInHit,
      this.zoomInLabel,
      this.zoomValText,
      this.leftTankLabel,
      this.rightTankLabel,
      this.midCrestLabel,
      this.leftSlopeHint,
      this.rightSlopeHint,
      this.canisterSprite,
      this.canisterValueBadge,
      this.promptHintText,
      this.dropBtnHit,
      this.dropBtnLabel,
    ];
    for (const el of els) el.setVisible(visible);
    for (const tl of this.tickLabels) tl.setVisible(visible);
  }

  // Public API called from main.ts / UI / window.game
  startTour(): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('click');
    this.missions = buildMissionTour();
    this.missionIdx = 0;
    this.score = 0;
    this.streak = 0;
    this.orbitsHit = 0;
    this.perfectSnaps = 0;
    this.lastOutcome = 'none';
    this.screen = 'playing';
    this.setGameplayVisible(true);
    this.loadMission(0, false);
  }

  retryCurrentMission(): void {
    this.audio.play('click');
    this.retryCountForMission += 1;
    this.loadMission(this.missionIdx, true);
  }

  advanceAfterMiss(): void {
    this.audio.play('click');
    if (this.missionIdx + 1 >= this.missions.length) {
      this.finishTour();
    } else {
      this.loadMission(this.missionIdx + 1, false);
    }
  }

  placeAndDrop(rawOrTargetValue: number): void {
    if (this.screen !== 'playing') return;
    if (this.phase !== 'ready' && this.phase !== 'dragging') return;
    const mission = this.getCurrentMission();
    if (!mission) return;
    const u = Phaser.Math.Clamp(
      (rawOrTargetValue - mission.lower) / (mission.upper - mission.lower),
      0.01,
      0.99,
    );
    this.canisterOnHill = true;
    this.placedU = u;
    this.triggerRollFromPlaced();
  }

  private getCurrentMission(): Mission | null {
    return this.missions[this.missionIdx] ?? null;
  }

  private loadMission(idx: number, isRetry: boolean): void {
    this.missionIdx = idx;
    if (!isRetry) this.retryCountForMission = 0;
    this.phase = 'ready';
    this.lastOutcome = 'none';
    this.canisterOnHill = false;
    this.isDraggingCanister = false;
    this.placedU = 0.5;
    this.rollU = 0.5;
    this.rollVel = 0;
    this.leftTankFill = 0;
    this.rightTankFill = 0;
    this.rocketFuelFill = 0;
    this.pumpProgress = 0;
    this.launchElapsed = 0;
    this.successTimer = 0;
    this.zoom = 1.0;
    this.targetZoom = 1.0;
    this.zoomCenter = 0.5;
    this.lastTickStep = -1;
    this.crestPinged = false;
    this.floatText.setVisible(false);

    const mission = this.getCurrentMission();
    if (mission) {
      this.hudMissionText.setText(`MISSION ${mission.index}/${this.missions.length}`);
      this.hudTargetText.setText(mission.label);
      this.rawValueText.setText(`${formatNum(mission.rawValue)} L`);
      this.leftTankLabel.setText(`${formatNum(mission.lower)} L`);
      this.rightTankLabel.setText(`${formatNum(mission.upper)} L`);
      this.midCrestLabel.setText(`CREST ${formatNum(mission.midpoint)}`);
      this.canisterValueBadge.setText(`${formatNum(mission.rawValue)} L`);
    }
    this.updateHudStats();
    this.resetRocketToPad();
  }

  private updateHudStats(): void {
    this.hudScoreText.setText(`SCORE ${formatNum(this.score)}`);
    this.hudStreakText.setText(`STREAK ×${this.streak}`);
  }

  private resetRocketToPad(): void {
    if (!this.m) return;
    this.rocketSprite.setPosition(this.m.padCenterX, this.m.padGroundY);
    this.rocketSprite.setRotation(0);
    this.rocketSprite.setAlpha(1);
    const rocketTargetH = Math.min(this.m.h * 0.42, 260);
    this.rocketSprite.setScale(rocketTargetH / 512);
  }

  private adjustZoom(delta: number): void {
    const next = Phaser.Math.Clamp(Math.round((this.targetZoom + delta) * 4) / 4, 1.0, 2.0);
    if (next !== this.targetZoom) {
      this.targetZoom = next;
      this.audio.play('click', { rate: delta > 0 ? 1.15 : 0.9 });
    }
  }

  private getVisibleUWindow(): { uMin: number; uMax: number } {
    const span = 1 / this.zoom;
    const half = span * 0.5;
    const center = Phaser.Math.Clamp(this.zoomCenter, half, 1 - half);
    return { uMin: center - half, uMax: center + half };
  }

  private uToHillPos(u: number): { x: number; y: number } {
    const { uMin, uMax } = this.getVisibleUWindow();
    const frac = (u - uMin) / (uMax - uMin);
    const x = this.m.hillLeftX + frac * (this.m.hillRightX - this.m.hillLeftX);
    const clampedU = Phaser.Math.Clamp(u, 0, 1);
    const elevation = Math.pow(Math.sin(Math.PI * clampedU), 1.35);
    const y = this.m.hillBaseY - elevation * this.m.hillHeight;
    return { x, y };
  }

  private pointerXToU(px: number): number {
    const { uMin, uMax } = this.getVisibleUWindow();
    const frac = Phaser.Math.Clamp(
      (px - this.m.hillLeftX) / (this.m.hillRightX - this.m.hillLeftX),
      0,
      1,
    );
    return Phaser.Math.Clamp(uMin + frac * (uMax - uMin), 0.01, 0.99);
  }

  private updateCanisterFromPointerX(px: number): void {
    const u = this.pointerXToU(px);
    this.setPlacedU(u);
  }

  private setPlacedU(u: number): void {
    this.placedU = Phaser.Math.Clamp(u, 0.01, 0.99);
    const step = Math.round(this.placedU * 20);
    if (step !== this.lastTickStep) {
      this.lastTickStep = step;
      this.audio.play('slide_tick', { rate: 0.85 + this.placedU * 0.35, volume: 0.45 });
    }
    const nearCrest = Math.abs(this.placedU - 0.5) < 0.03;
    if (nearCrest && !this.crestPinged) {
      this.crestPinged = true;
      this.audio.play('crest_ping', { volume: 0.55 });
    } else if (!nearCrest) {
      this.crestPinged = false;
    }
  }

  private triggerRollFromPlaced(): void {
    const mission = this.getCurrentMission();
    if (!mission) return;
    this.phase = 'rolling';
    this.rollU = this.placedU;

    // Exact midpoint (u >= 0.5 within slight tolerance for exact midpoint numbers) ALWAYS snaps right/up!
    const snapsRight = this.placedU >= 0.495;
    this.chosenTank = snapsRight ? 'right' : 'left';
    this.chosenBenchmark = snapsRight ? mission.upper : mission.lower;
    this.rollVel = snapsRight ? 0.32 : -0.32;

    if (Math.abs(this.placedU - 0.5) < 0.045) {
      this.audio.play('crest_ping', { volume: 0.75 });
      const crestPos = this.uToHillPos(0.5);
      this.spawnBurst(crestPos.x, crestPos.y - 16, 0x3ddc84, 14);
    }
  }

  private startLaunchSequence(): void {
    const mission = this.getCurrentMission();
    if (!mission) return;
    this.phase = 'launching';
    this.launchElapsed = 0;

    if (this.chosenBenchmark === mission.correct) {
      this.lastOutcome = 'success';
    } else if (this.chosenBenchmark < mission.correct) {
      this.lastOutcome = 'sputter';
    } else {
      this.lastOutcome = 'overshoot';
    }

    this.audio.play('launch', { volume: 0.78 });
    this.padShake = 0.45;
  }

  private completeLaunchOutcome(): void {
    const mission = this.getCurrentMission();
    if (!mission) return;

    if (this.lastOutcome === 'success') {
      this.phase = 'success';
      this.successTimer = 1.65;
      this.audio.play('orbit_success', { volume: 0.85 });

      const trueU = (mission.rawValue - mission.lower) / (mission.upper - mission.lower);
      const isPerfectSnap = Math.abs(this.placedU - trueU) <= 0.065;
      const basePts = this.retryCountForMission === 0 ? 100 : 60;
      const snapBonus = isPerfectSnap ? 50 : 0;
      this.streak += 1;
      const streakBonus = Math.min(this.streak - 1, 4) * 25;
      const gained = basePts + snapBonus + streakBonus;

      this.score += gained;
      this.orbitsHit += 1;
      if (isPerfectSnap) this.perfectSnaps += 1;

      if (this.score > this.highScore) {
        this.highScore = this.score;
      }
      this.callbacks?.onScoreSaved(this.score, this.perfectSnaps, false);
      this.updateHudStats();

      // Celebratory burst at orbital ring
      this.spawnBurst(this.m.padCenterX, this.m.orbitY, 0x4ce0d2, 26);
      this.spawnBurst(this.m.padCenterX, this.m.orbitY, 0xf5b82e, 18);

      const banner = isPerfectSnap
        ? `PERFECT SNAP! +${gained} PTS`
        : `ORBIT LOCKED! +${gained} PTS`;
      this.floatText
        .setText(banner)
        .setColor(isPerfectSnap ? '#f5b82e' : '#3ddc84')
        .setPosition(this.m.padCenterX, this.m.orbitY + 52)
        .setVisible(true);
    } else {
      this.phase = 'dispatcher';
      this.streak = 0;
      this.updateHudStats();
      this.audio.play('comms_beep', { volume: 0.8 });
      const feedback = buildDispatcherFeedback(mission, this.chosenBenchmark);
      this.callbacks?.onShowDispatcher(feedback);
    }
  }

  private finishTour(): void {
    this.screen = 'gameover';
    this.phase = 'gameover';
    const isNewRecord = this.score >= this.highScore && this.score > 0;
    this.highScore = Math.max(this.highScore, this.score);
    this.callbacks?.onScoreSaved(this.score, this.perfectSnaps, true);
    this.callbacks?.onShowSummary({
      score: this.score,
      highScore: this.highScore,
      orbitsHit: this.orbitsHit,
      totalMissions: this.missions.length,
      perfectSnaps: this.perfectSnaps,
      isNewRecord,
    });
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const speed = 55 + Math.random() * 145;
      this.particles.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        r: 3 + Math.random() * 4.5,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.45,
        color,
        alpha: 1,
      });
    }
  }

  private spawnExhaust(x: number, y: number, intense: boolean, sputter: boolean): void {
    const count = intense ? 4 : 2;
    for (let i = 0; i < count; i++) {
      const color = sputter
        ? Phaser.Utils.Array.GetRandom([0x8b9aa3, 0x5c6d78, 0xf5b82e])
        : Phaser.Utils.Array.GetRandom([0xff7942, 0xf5b82e, 0xf5ebd6, 0x4ce0d2]);
      this.particles.push({
        x: x + (Math.random() - 0.5) * 20,
        y: y + Math.random() * 6,
        vx: (Math.random() - 0.5) * (intense ? 95 : 55),
        vy: 85 + Math.random() * (intense ? 190 : 90),
        r: sputter ? 6 + Math.random() * 6 : 4 + Math.random() * 6,
        life: 0,
        maxLife: 0.35 + Math.random() * 0.35,
        color,
        alpha: 0.95,
      });
    }
  }

  // Deterministic step helper (also used by window.game.sim)
  stepSimulation(dt: number): void {
    const clampedDt = Math.min(dt, 0.05);
    this.idleTime += clampedDt;

    // Smooth zoom interpolation
    this.zoom = Phaser.Math.Linear(this.zoom, this.targetZoom, Math.min(1, clampedDt * 10));
    const targetCenter = this.canisterOnHill && this.zoom > 1.05 ? this.placedU : 0.5;
    this.zoomCenter = Phaser.Math.Linear(this.zoomCenter, targetCenter, Math.min(1, clampedDt * 6));
    if (this.zoomValText) {
      this.zoomValText.setText(`${this.zoom.toFixed(1)}×`);
    }

    // Keyboard & Gamepad sliding when playing & ready
    if (this.screen === 'playing' && (this.phase === 'ready' || this.phase === 'dragging')) {
      let moveDir = 0;
      if (this.cursors?.left.isDown || this.keyA?.isDown) moveDir -= 1;
      if (this.cursors?.right.isDown || this.keyD?.isDown) moveDir += 1;

      // Hardware gamepad support
      const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : [];
      const gp = pads?.[0];
      if (gp) {
        const ax = gp.axes[0] ?? 0;
        if (Math.abs(ax) > 0.25) moveDir += Math.sign(ax);
        if (gp.buttons[14]?.pressed) moveDir -= 1;
        if (gp.buttons[15]?.pressed) moveDir += 1;

        const aNow = Boolean(gp.buttons[0]?.pressed);
        if (aNow && !this.gamepadPrevA && this.canisterOnHill) {
          this.triggerRollFromPlaced();
        }
        this.gamepadPrevA = aNow;

        const lbNow = Boolean(gp.buttons[4]?.pressed);
        if (lbNow && !this.gamepadPrevLB) this.adjustZoom(-0.25);
        this.gamepadPrevLB = lbNow;

        const rbNow = Boolean(gp.buttons[5]?.pressed);
        if (rbNow && !this.gamepadPrevRB) this.adjustZoom(0.25);
        this.gamepadPrevRB = rbNow;
      }

      if (moveDir !== 0) {
        this.canisterOnHill = true;
        this.setPlacedU(this.placedU + moveDir * clampedDt * 0.52);
      }

      if (
        this.canisterOnHill &&
        ((this.keySpace && Phaser.Input.Keyboard.JustDown(this.keySpace)) ||
          (this.keyEnter && Phaser.Input.Keyboard.JustDown(this.keyEnter)))
      ) {
        this.triggerRollFromPlaced();
      }
    }

    // Phase state machine
    if (this.phase === 'rolling') {
      const accel = this.chosenTank === 'right' ? 1.85 : -1.85;
      this.rollVel += accel * clampedDt;
      this.rollU += this.rollVel * clampedDt;

      if (this.chosenTank === 'left' && this.rollU <= 0) {
        this.rollU = 0;
        this.leftTankFill = 1;
        this.audio.play('roll_snap', { volume: 0.8 });
        this.spawnBurst(this.m.hillLeftX, this.m.hillBaseY, 0xf5b82e, 14);
        this.phase = 'pumping';
        this.pumpProgress = 0;
      } else if (this.chosenTank === 'right' && this.rollU >= 1) {
        this.rollU = 1;
        this.rightTankFill = 1;
        this.audio.play('roll_snap', { volume: 0.8 });
        this.spawnBurst(this.m.hillRightX, this.m.hillBaseY, 0x3ddc84, 14);
        this.phase = 'pumping';
        this.pumpProgress = 0;
      }
    } else if (this.phase === 'pumping') {
      this.pumpProgress += clampedDt * 1.45;
      this.rocketFuelFill = Math.min(1, this.pumpProgress);
      if (this.pumpProgress >= 1) {
        this.startLaunchSequence();
      }
    } else if (this.phase === 'launching') {
      this.launchElapsed += clampedDt;
      if (this.padShake > 0) this.padShake = Math.max(0, this.padShake - clampedDt);

      const startY = this.m.padGroundY;
      const targetOrbitY = this.m.orbitY + 24;

      if (this.lastOutcome === 'success') {
        const dur = 1.35;
        const t = Math.min(1, this.launchElapsed / dur);
        const eased = 1 - Math.pow(1 - t, 2.4);
        const y = Phaser.Math.Linear(startY, targetOrbitY, eased);
        const shakeX = this.padShake > 0 ? (Math.random() - 0.5) * 6 : 0;
        this.rocketSprite.setPosition(this.m.padCenterX + shakeX, y);
        const baseScale = Math.min(this.m.h * 0.42, 260) / 512;
        this.rocketSprite.setScale(baseScale * Phaser.Math.Linear(1, 0.58, eased));
        this.spawnExhaust(this.rocketSprite.x, this.rocketSprite.y - 4, true, false);
        if (t >= 1) {
          this.completeLaunchOutcome();
        }
      } else if (this.lastOutcome === 'sputter') {
        const dur = 1.45;
        const t = Math.min(1, this.launchElapsed / dur);
        const peakY = Phaser.Math.Linear(startY, targetOrbitY, 0.45);
        if (t < 0.55) {
          const upT = t / 0.55;
          const y = Phaser.Math.Linear(startY, peakY, 1 - Math.pow(1 - upT, 2));
          const wobble = Math.sin(t * 42) * 5;
          this.rocketSprite.setPosition(this.m.padCenterX + wobble, y);
          this.rocketSprite.setRotation(Math.sin(t * 28) * 0.08);
          this.spawnExhaust(this.rocketSprite.x, this.rocketSprite.y - 4, false, true);
        } else {
          if (Math.abs(t - 0.56) < 0.03) {
            this.audio.play('sputter_fail', { volume: 0.85 });
          }
          const downT = (t - 0.55) / 0.45;
          const y = Phaser.Math.Linear(peakY, startY, downT * downT);
          this.rocketSprite.setPosition(this.m.padCenterX, y);
          this.rocketSprite.setRotation(Math.sin(downT * 8) * 0.12);
          if (Math.random() < 0.45) {
            this.spawnExhaust(this.rocketSprite.x, this.rocketSprite.y - 8, false, true);
          }
        }
        if (t >= 1) {
          this.resetRocketToPad();
          this.completeLaunchOutcome();
        }
      } else if (this.lastOutcome === 'overshoot') {
        const dur = 1.15;
        const t = Math.min(1, this.launchElapsed / dur);
        if (Math.abs(t - 0.25) < 0.03) {
          this.audio.play('overshoot_fail', { volume: 0.85 });
        }
        const eased = Math.pow(t, 1.55);
        const y = Phaser.Math.Linear(startY, -160, eased);
        this.rocketSprite.setPosition(this.m.padCenterX + Math.sin(t * 36) * 4, y);
        const baseScale = Math.min(this.m.h * 0.42, 260) / 512;
        this.rocketSprite.setScale(baseScale * Phaser.Math.Linear(1, 0.35, eased));
        this.spawnExhaust(this.rocketSprite.x, this.rocketSprite.y - 4, true, false);
        if (t >= 1) {
          this.completeLaunchOutcome();
        }
      }
    } else if (this.phase === 'success') {
      this.successTimer -= clampedDt;
      // Gentle orbital bob
      this.rocketSprite.y = this.m.orbitY + 24 + Math.sin(this.idleTime * 6) * 5;
      if (this.successTimer <= 0) {
        if (this.missionIdx + 1 >= this.missions.length) {
          this.finishTour();
        } else {
          this.loadMission(this.missionIdx + 1, false);
        }
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += clampedDt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
      } else {
        p.x += p.vx * clampedDt;
        p.y += p.vy * clampedDt;
        p.alpha = 1 - p.life / p.maxLife;
      }
    }

    // Officer subtle animation (anchored flush with bottom foreground)
    if (this.officerSprite && this.m) {
      const hop = this.phase === 'success' ? Math.abs(Math.sin(this.idleTime * 11)) * 14 : Math.sin(this.idleTime * 2.5) * 2;
      this.officerSprite.y = this.m.h + 4 - hop;
    }

    // Redraw dynamic graphics
    this.renderFrame();
  }

  update(_time: number, delta: number): void {
    this.stepSimulation(delta / 1000);
  }

  private renderFrame(): void {
    if (!this.m) return;
    this.drawWorldLayer();
    this.drawParticles();
    if (this.screen === 'playing') {
      this.drawHudLayer();
      this.drawConsoleAndHill();
    }
  }

  private drawWorldLayer(): void {
    const g = this.worldGfx;
    g.clear();

    // Glowing Orbital Ring target band over the rocket launch corridor
    const rx = this.m.padCenterX;
    const ry = this.m.orbitY;
    const ringW = Math.min(this.m.w * 0.24, 210);
    const pulse = 0.55 + 0.25 * Math.sin(this.idleTime * 3.2);

    g.lineStyle(5, 0xf5b82e, pulse * 0.35);
    g.strokeEllipse(rx, ry, ringW, 28);
    g.lineStyle(2.5, 0xf5b82e, 0.9);
    g.strokeEllipse(rx, ry, ringW * 0.92, 22);

    // Target crosshair pip
    g.fillStyle(0x4ce0d2, 0.9);
    g.fillCircle(rx, ry, 4.5);

    this.orbitTagText.setPosition(rx, ry - 18);

    // Fuel hose conduit from console to gantry during pumping only
    if (this.screen === 'playing' && this.phase === 'pumping') {
      const startX = this.m.consoleX + this.m.consoleW - 6;
      const startY = this.m.hillBaseY + 12;
      const midX = this.gantrySprite.x;
      const midY = this.m.padGroundY - 26;
      const endX = this.rocketSprite.x;
      const endY = this.m.padGroundY - this.rocketSprite.displayHeight * 0.55;

      g.lineStyle(6, 0x152b38, 0.95);
      g.beginPath();
      g.moveTo(startX, startY);
      g.lineTo(midX, midY);
      g.lineTo(endX, endY);
      g.strokePath();

      const fuelColor = this.chosenTank === 'right' ? 0x3ddc84 : 0xf5b82e;
      g.lineStyle(3, fuelColor, 0.95);
      g.beginPath();
      g.moveTo(startX, startY);
      g.lineTo(midX, midY);
      g.lineTo(endX, endY);
      g.strokePath();

      if (this.phase === 'pumping') {
        const px = Phaser.Math.Linear(startX, endX, this.pumpProgress);
        const py = Phaser.Math.Linear(startY, endY, this.pumpProgress);
        g.fillStyle(0xf5ebd6, 1);
        g.fillCircle(px, py, 6);
      }
    }

    // Rocket fuel level bar on the launchpad deck
    if (this.screen === 'playing') {
      const barW = 92;
      const barH = 10;
      const bx = this.m.padCenterX - barW * 0.5;
      const by = this.m.padGroundY + 8;
      g.fillStyle(0x0f1b24, 0.85);
      g.fillRoundedRect(bx, by, barW, barH, 4);
      g.lineStyle(1.5, 0xf5ebd6, 0.6);
      g.strokeRoundedRect(bx, by, barW, barH, 4);
      if (this.rocketFuelFill > 0) {
        g.fillStyle(this.chosenTank === 'right' ? 0x3ddc84 : 0xf5b82e, 1);
        g.fillRoundedRect(bx + 2, by + 2, (barW - 4) * this.rocketFuelFill, barH - 4, 3);
      }
    }
  }

  private drawParticles(): void {
    const g = this.fxGfx;
    g.clear();
    for (const p of this.particles) {
      g.fillStyle(p.color, p.alpha);
      g.fillCircle(p.x, p.y, p.r);
    }
  }

  private drawHudLayer(): void {
    const g = this.hudGfx;
    g.clear();
    g.fillStyle(0x0e2330, 0.92);
    g.fillRect(0, 0, this.m.w, this.m.hudH);
    g.lineStyle(2, 0x24a89e, 0.85);
    g.beginPath();
    g.moveTo(0, this.m.hudH);
    g.lineTo(this.m.w, this.m.hudH);
    g.strokePath();

    // Target benchmark pill behind hudTargetText
    const pillW = Math.min(this.m.w * 0.34, 290);
    const pillH = Math.min(this.m.hudH - 14, 36);
    const pillX = this.m.w * 0.46 - pillW * 0.5;
    const pillY = (this.m.hudH - pillH) * 0.5;
    g.fillStyle(0xf05a28, 0.95);
    g.fillRoundedRect(pillX, pillY, pillW, pillH, 8);
    g.lineStyle(2, 0xf5ebd6, 0.9);
    g.strokeRoundedRect(pillX, pillY, pillW, pillH, 8);
  }

  private drawConsoleAndHill(): void {
    const g = this.consoleGfx;
    g.clear();

    const { consoleX: cx, consoleY: cy, consoleW: cw, consoleH: ch } = this.m;

    // 1. Retro Space-Agency Console Chassis
    g.fillStyle(0x112531, 0.93);
    g.fillRoundedRect(cx, cy, cw, ch, 14);
    g.lineStyle(3, 0xf5ebd6, 0.92);
    g.strokeRoundedRect(cx, cy, cw, ch, 14);
    g.lineStyle(1.5, 0x24a89e, 0.45);
    g.strokeRoundedRect(cx + 6, cy + 6, cw - 12, ch - 12, 10);

    // Subtle crisp telemetry grid inside console
    g.lineStyle(1, 0x24a89e, 0.14);
    const gridStep = 28;
    for (let gx = cx + 20; gx < cx + cw - 16; gx += gridStep) {
      g.beginPath();
      g.moveTo(gx, cy + 14);
      g.lineTo(gx, cy + ch - 14);
      g.strokePath();
    }
    for (let gy = cy + 20; gy < cy + ch - 14; gy += gridStep) {
      g.beginPath();
      g.moveTo(cx + 14, gy);
      g.lineTo(cx + cw - 14, gy);
      g.strokePath();
    }

    // 2. Raw Telemetry Readout Box (top-left of console)
    const rawBoxW = Math.min(cw * 0.28, 168);
    const rawBoxH = this.m.isCompact ? 48 : 58;
    g.fillStyle(0x0a1922, 0.92);
    g.fillRoundedRect(cx + 14, cy + 12, rawBoxW, rawBoxH, 8);
    g.lineStyle(2, 0xf5b82e, 0.85);
    g.strokeRoundedRect(cx + 14, cy + 12, rawBoxW, rawBoxH, 8);

    // 3. Curved Color Meter Gauge (top-center of console, shifts yellow -> green at midpoint crest)
    const isSettled =
      this.phase === 'rolling' ||
      this.phase === 'pumping' ||
      this.phase === 'launching' ||
      this.phase === 'success' ||
      this.phase === 'dispatcher';
    const activeU = isSettled ? this.rollU : this.placedU;
    const proximity = this.canisterOnHill ? Math.max(0, 1 - Math.abs(activeU - 0.5) * 2) : 0;
    this.drawMidpointGauge(g, this.m.gaugeCx, this.m.gaugeCy, this.m.gaugeR, activeU, proximity);

    // 4. Hill-Shaped Number Line
    const mission = this.getCurrentMission();
    if (!mission) return;

    const { uMin, uMax } = this.getVisibleUWindow();
    const steps = 64;

    // Filled hill silhouette
    g.fillStyle(0x1b3a4a, 0.72);
    g.beginPath();
    const firstPt = this.uToHillPos(uMin);
    g.moveTo(firstPt.x, this.m.hillBaseY);
    for (let i = 0; i <= steps; i++) {
      const u = uMin + (i / steps) * (uMax - uMin);
      const pt = this.uToHillPos(u);
      g.lineTo(pt.x, pt.y);
    }
    const lastPt = this.uToHillPos(uMax);
    g.lineTo(lastPt.x, this.m.hillBaseY);
    g.closePath();
    g.fillPath();

    // Left slope arc (amber-gold: rolls left) & Right slope arc (emerald-green: rolls right)
    for (let i = 0; i < steps; i++) {
      const u0 = uMin + (i / steps) * (uMax - uMin);
      const u1 = uMin + ((i + 1) / steps) * (uMax - uMin);
      const p0 = this.uToHillPos(u0);
      const p1 = this.uToHillPos(u1);
      const midSeg = (u0 + u1) * 0.5;
      const distMid = Math.abs(midSeg - 0.5);
      const color =
        distMid < 0.04 ? 0x3ddc84 : midSeg < 0.5 ? 0xf5b82e : 0x24c79a;
      g.lineStyle(5, color, 0.95);
      g.beginPath();
      g.moveTo(p0.x, p0.y);
      g.lineTo(p1.x, p1.y);
      g.strokePath();
    }

    // Midpoint vertical crest guide line
    if (0.5 >= uMin && 0.5 <= uMax) {
      const crest = this.uToHillPos(0.5);
      g.lineStyle(2, 0x3ddc84, 0.75);
      g.beginPath();
      g.moveTo(crest.x, crest.y);
      g.lineTo(crest.x, this.m.hillBaseY);
      g.strokePath();

      g.fillStyle(0x3ddc84, 1);
      g.fillCircle(crest.x, crest.y, 7);
      g.lineStyle(2, 0xf5ebd6, 1);
      g.strokeCircle(crest.x, crest.y, 7);

      this.midCrestLabel.setPosition(crest.x, crest.y - 12).setVisible(true);
    } else {
      this.midCrestLabel.setVisible(false);
    }

    // Tick marks along the hill (10 major divisions, plus finer ticks when zoomed)
    const tickCount = 10;
    let labelIdx = 0;
    for (let i = 0; i <= tickCount; i++) {
      const u = i / tickCount;
      if (u < uMin - 0.001 || u > uMax + 0.001) continue;
      const pt = this.uToHillPos(u);
      const isMajor = i === 0 || i === 5 || i === 10;
      const tickLen = isMajor ? 14 : 9;
      g.lineStyle(isMajor ? 2.5 : 1.5, i === 5 ? 0x3ddc84 : 0xf5ebd6, isMajor ? 0.95 : 0.65);
      g.beginPath();
      g.moveTo(pt.x, pt.y - 3);
      g.lineTo(pt.x, pt.y + tickLen);
      g.strokePath();

      // Sub-ticks when zoomed in (>= 1.4x)
      if (this.zoom >= 1.35 && i < tickCount) {
        const subU = (i + 0.5) / tickCount;
        if (subU >= uMin && subU <= uMax) {
          const spt = this.uToHillPos(subU);
          g.lineStyle(1, 0x4ce0d2, 0.55);
          g.beginPath();
          g.moveTo(spt.x, spt.y - 2);
          g.lineTo(spt.x, spt.y + 6);
          g.strokePath();
        }
      }

      // Show numeric labels cleanly without crowding
      const showLabel = this.zoom >= 1.45 ? i > 0 && i < 10 : i === 2 || i === 4 || i === 6 || i === 8;
      if (showLabel && labelIdx < this.tickLabels.length) {
        const val = Math.round(mission.lower + u * mission.place);
        const tl = this.tickLabels[labelIdx++];
        tl.setText(formatNum(val)).setPosition(pt.x, pt.y + tickLen + 2).setVisible(true);
      }
    }
    for (let k = labelIdx; k < this.tickLabels.length; k++) {
      this.tickLabels[k].setVisible(false);
    }

    // Slope direction cues
    const leftCuePt = this.uToHillPos(Phaser.Math.Clamp(0.24, uMin + 0.08, 0.44));
    const rightCuePt = this.uToHillPos(Phaser.Math.Clamp(0.76, 0.56, uMax - 0.08));
    this.leftSlopeHint.setPosition(leftCuePt.x, this.m.hillBaseY - 12);
    this.rightSlopeHint.setPosition(rightCuePt.x, this.m.hillBaseY - 12);

    // 5. Left & Right Benchmark Fuel Tanks
    const tankW = this.m.isCompact ? 68 : 82;
    const tankH = this.m.isCompact ? 42 : 48;
    const leftTx = this.m.hillLeftX - tankW * 0.5;
    const rightTx = this.m.hillRightX - tankW * 0.5;
    const tankY = this.m.hillBaseY + 6;

    const highlightLeft = this.canisterOnHill && activeU < 0.495;
    const highlightRight = this.canisterOnHill && activeU >= 0.495;

    // Left tank
    g.fillStyle(0x0c1d28, 0.95);
    g.fillRoundedRect(leftTx, tankY, tankW, tankH, 8);
    if (this.leftTankFill > 0) {
      g.fillStyle(0xf5b82e, 0.8);
      g.fillRoundedRect(leftTx + 3, tankY + 3, tankW - 6, tankH - 6, 6);
    }
    g.lineStyle(highlightLeft ? 3 : 2, highlightLeft ? 0xf5b82e : 0xd6c8ad, 0.95);
    g.strokeRoundedRect(leftTx, tankY, tankW, tankH, 8);
    this.leftTankLabel.setPosition(this.m.hillLeftX, tankY + tankH * 0.5);

    // Right tank
    g.fillStyle(0x0c1d28, 0.95);
    g.fillRoundedRect(rightTx, tankY, tankW, tankH, 8);
    if (this.rightTankFill > 0) {
      g.fillStyle(0x3ddc84, 0.8);
      g.fillRoundedRect(rightTx + 3, tankY + 3, tankW - 6, tankH - 6, 6);
    }
    g.lineStyle(highlightRight ? 3 : 2, highlightRight ? 0x3ddc84 : 0xd6c8ad, 0.95);
    g.strokeRoundedRect(rightTx, tankY, tankW, tankH, 8);
    this.rightTankLabel.setPosition(this.m.hillRightX, tankY + tankH * 0.5);

    // 6. Position the Fuel Canister & Telemetry Drop-Line
    if (this.phase === 'pumping' || this.phase === 'launching' || this.phase === 'success' || this.phase === 'dispatcher') {
      // Canister has snapped into the chosen tank
      this.canisterSprite.setVisible(false);
      this.canisterValueBadge.setVisible(false);
    } else if (this.canisterOnHill || this.phase === 'rolling') {
      this.canisterSprite.setVisible(true);
      this.canisterValueBadge.setVisible(true);
      const u = this.phase === 'rolling' ? this.rollU : this.placedU;
      const pt = this.uToHillPos(u);
      const canY = pt.y - this.canisterSprite.displayHeight * 0.46;
      this.canisterSprite.setPosition(pt.x, canY);
      const tilt = this.phase === 'rolling' ? (this.chosenTank === 'right' ? 0.28 : -0.28) : 0;
      this.canisterSprite.setRotation(tilt);

      // Vertical telemetry drop line
      g.lineStyle(2, proximity > 0.82 ? 0x3ddc84 : 0xf5b82e, 0.85);
      g.beginPath();
      g.moveTo(pt.x, pt.y);
      g.lineTo(pt.x, canY + this.canisterSprite.displayHeight * 0.35);
      g.strokePath();

      const liveVal = Math.round(mission.lower + u * mission.place);
      this.canisterValueBadge
        .setText(`${formatNum(liveVal)} L`)
        .setBackgroundColor(proximity > 0.85 ? '#3ddc84' : '#f5b82e')
        .setPosition(pt.x, canY - this.canisterSprite.displayHeight * 0.54);
    } else {
      // Resting in bottom-center dock waiting to be dragged/placed
      this.canisterSprite.setVisible(true);
      this.canisterValueBadge.setVisible(true);
      const bob = Math.sin(this.idleTime * 4) * 3;
      this.canisterSprite.setPosition(this.m.dockX, this.m.dockY + bob);
      this.canisterSprite.setRotation(0);
      this.canisterValueBadge
        .setText(`${formatNum(mission.rawValue)} L`)
        .setBackgroundColor('#f5b82e')
        .setPosition(this.m.dockX, this.m.dockY - this.canisterSprite.displayHeight * 0.58 + bob);
    }

    // Show DROP & FUEL button cleanly when canister is placed on hill & awaiting confirmation
    const canDrop = this.canisterOnHill && (this.phase === 'ready' || this.phase === 'dragging');
    this.dropBtnHit.setVisible(canDrop);
    this.dropBtnLabel.setVisible(canDrop);
    this.promptHintText.setVisible(!canDrop && this.phase === 'ready');
  }

  private drawMidpointGauge(
    g: Phaser.GameObjects.Graphics,
    cx: number,
    cy: number,
    r: number,
    activeU: number,
    proximity: number,
  ): void {
    // Gauge dark dial plate
    g.fillStyle(0x0a1922, 0.92);
    g.beginPath();
    g.arc(cx, cy, r + 8, Math.PI, 0, false);
    g.closePath();
    g.fillPath();

    // Segmented arc: Yellow at outer ends -> Chartreuse -> Bright Green at top crest (12 o'clock)
    const segs = 24;
    for (let i = 0; i < segs; i++) {
      const a0 = Math.PI + (i / segs) * Math.PI;
      const a1 = Math.PI + ((i + 1) / segs) * Math.PI;
      const t = Math.abs((i + 0.5) / segs - 0.5) * 2; // 0 at crest, 1 at ends
      // Interpolate yellow (#f5b82e) -> green (#3ddc84)
      const rr = Math.round(Phaser.Math.Linear(0x3d, 0xf5, t));
      const gg = Math.round(Phaser.Math.Linear(0xdc, 0xb8, t));
      const bb = Math.round(Phaser.Math.Linear(0x84, 0x2e, t));
      const col = (rr << 16) | (gg << 8) | bb;
      g.lineStyle(7, col, 0.95);
      g.beginPath();
      g.arc(cx, cy, r, a0, a1, false);
      g.strokePath();
    }

    // Center crest tick
    g.lineStyle(2.5, 0xf5ebd6, 0.95);
    g.beginPath();
    g.moveTo(cx, cy - r - 5);
    g.lineTo(cx, cy - r + 7);
    g.strokePath();

    // Needle pointing to activeU (PI = left/0, 1.5*PI = crest/0.5, 2*PI = right/1)
    const needleAngle = this.canisterOnHill ? Math.PI + activeU * Math.PI : Math.PI * 1.5;
    const nx = cx + Math.cos(needleAngle) * (r - 4);
    const ny = cy + Math.sin(needleAngle) * (r - 4);
    g.lineStyle(3, proximity > 0.85 ? 0x3ddc84 : 0xf5ebd6, 1);
    g.beginPath();
    g.moveTo(cx, cy);
    g.lineTo(nx, ny);
    g.strokePath();
    g.fillStyle(0xf05a28, 1);
    g.fillCircle(cx, cy, 4.5);

    const status = !this.canisterOnHill
      ? 'MIDPOINT METER'
      : proximity > 0.86
        ? 'AT CREST! SNAPS UP'
        : activeU < 0.5
          ? 'BELOW MIDPOINT (LEFT)'
          : 'PAST MIDPOINT (RIGHT)';
    this.gaugeLabelText
      .setText(status)
      .setColor(proximity > 0.86 ? '#3ddc84' : '#d6c8ad')
      .setPosition(cx, cy + 12);
  }

  private layout(w: number, h: number): void {
    const isCompact = h < 500 || w < 760;
    const hudH = Phaser.Math.Clamp(Math.round(h * 0.1), 48, 64);
    const pad = isCompact ? 10 : 18;

    const consoleX = pad;
    const consoleY = hudH + pad;
    const consoleW = Math.round(w * (isCompact ? 0.6 : 0.58)) - pad;
    const consoleH = h - consoleY - pad;

    const hillPadX = isCompact ? 46 : 64;
    const hillLeftX = consoleX + hillPadX;
    const hillRightX = consoleX + consoleW - hillPadX;
    const hillBaseY = consoleY + consoleH - (isCompact ? 64 : 88);
    const hillHeight = Math.max(76, Math.min(consoleH * 0.48, 250));

    const gaugeR = isCompact ? 28 : 40;
    const gaugeCx = consoleX + consoleW * 0.52;
    const gaugeCy = consoleY + (isCompact ? 48 : 64);

    const dockX = consoleX + consoleW * 0.5;
    const dockY = hillBaseY + (isCompact ? 24 : 30);

    const dropBtnW = isCompact ? 148 : 176;
    const dropBtnH = 44;
    const dropBtnX = dockX;
    const dropBtnY = consoleY + consoleH - (isCompact ? 26 : 32);

    const zoomBtnSize = 44;
    const zoomY = consoleY + (isCompact ? 34 : 40);
    const zoomInX = consoleX + consoleW - 32;
    const zoomOutX = zoomInX - 96;

    const padZoneLeft = consoleX + consoleW + pad;
    const padZoneW = w - padZoneLeft - pad;
    const padCenterX = padZoneLeft + padZoneW * 0.56;
    const padGroundY = h - (isCompact ? 26 : 44);
    const orbitY = hudH + Math.max(42, h * 0.11);

    this.m = {
      w,
      h,
      hudH,
      pad,
      isCompact,
      consoleX,
      consoleY,
      consoleW,
      consoleH,
      hillLeftX,
      hillRightX,
      hillBaseY,
      hillHeight,
      gaugeCx,
      gaugeCy,
      gaugeR,
      dockX,
      dockY,
      dropBtnX,
      dropBtnY,
      dropBtnW,
      dropBtnH,
      zoomOutX,
      zoomInX,
      zoomY,
      zoomBtnSize,
      padCenterX,
      padGroundY,
      orbitY,
    };

    // Scale background to cover viewport seamlessly
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Position launchpad sprites
    const gantryH = Math.min(h * 0.52, 330);
    this.gantrySprite
      .setScale(gantryH / 512)
      .setPosition(padCenterX - Math.min(padZoneW * 0.28, 96), padGroundY + 4);

    if (this.phase !== 'launching' && this.phase !== 'success') {
      this.resetRocketToPad();
    }

    const officerH = Math.min(h * 0.3, 175);
    this.officerSprite
      .setScale(officerH / 512)
      .setPosition(padCenterX + Math.min(padZoneW * 0.3, 108), padGroundY + 18);

    // Canister scale
    const canH = isCompact ? 50 : 66;
    this.canisterSprite.setScale(canH / 256);

    // HUD layout
    const hudMidY = hudH * 0.5;
    this.hudMissionText.setFontSize(isCompact ? 13 : 15).setPosition(pad, hudMidY).setOrigin(0, 0.5);
    this.hudTargetText.setFontSize(isCompact ? 14 : 18).setPosition(w * 0.46, hudMidY);
    this.muteBtnBg.setPosition(w - pad - 38, hudMidY);
    this.muteBtnText.setPosition(w - pad - 38, hudMidY);
    this.hudScoreText.setFontSize(isCompact ? 13 : 15).setPosition(w - pad - 88, hudMidY);
    this.hudStreakText
      .setFontSize(isCompact ? 12 : 14)
      .setPosition(w - pad - (isCompact ? 182 : 210), hudMidY);

    // Console texts & buttons
    this.rawTitleText.setPosition(consoleX + 24, consoleY + 18);
    this.rawValueText
      .setFontSize(isCompact ? 20 : 26)
      .setPosition(consoleX + 24, consoleY + (isCompact ? 34 : 36));

    this.zoomOutHit.setPosition(zoomOutX, zoomY).setSize(zoomBtnSize, zoomBtnSize);
    this.zoomOutLabel.setPosition(zoomOutX, zoomY);
    this.zoomInHit.setPosition(zoomInX, zoomY).setSize(zoomBtnSize, zoomBtnSize);
    this.zoomInLabel.setPosition(zoomInX, zoomY);
    this.zoomValText.setPosition((zoomOutX + zoomInX) * 0.5, zoomY);

    this.dropBtnHit.setPosition(dropBtnX, dropBtnY).setSize(dropBtnW, dropBtnH);
    this.dropBtnLabel.setPosition(dropBtnX, dropBtnY);
    this.promptHintText
      .setFontSize(isCompact ? 11 : 13)
      .setPosition(dockX, consoleY + consoleH - 14);
  }

  getStateSnapshot(): GameStateSnapshot {
    const mission = this.getCurrentMission();
    const placedValue =
      this.canisterOnHill && mission
        ? Math.round(mission.lower + this.placedU * mission.place)
        : null;
    return {
      screen: this.screen,
      phase: this.phase,
      score: this.score,
      highScore: this.highScore,
      lives: 3,
      streak: this.streak,
      missionIndex: this.missionIdx + 1,
      totalMissions: this.missions.length,
      orbitsHit: this.orbitsHit,
      perfectSnaps: this.perfectSnaps,
      zoom: Number(this.zoom.toFixed(2)),
      placedValue,
      lastOutcome: this.lastOutcome,
      mission,
      player: {
        x: Math.round(this.officerSprite?.x ?? 0),
        y: Math.round(this.officerSprite?.y ?? 0),
      },
    };
  }
}
