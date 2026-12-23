import Phaser from 'phaser';
import { YardAudio } from '../audio';
import { CAMPAIGN_SHIFTS, formatImproper, formatMixed, generateEndlessShift, toMixed } from '../levels';
import { GameScreen, ShiftConfig, ShiftStep, YardSnapshot } from '../types';

const WORLD_W = 1600;
const WORLD_H = 900;
const TRACK_Y = 315;
const DOCK_MIN_X = 240;
const DOCK_MAX_X = 1350;
const DOCK_MIN_Y = 510;
const DOCK_MAX_Y = 700;

interface RailcarEntity {
  index: number;
  baseX: number;
  currentX: number;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  slotGraphics: Phaser.GameObjects.Graphics;
  badgeText: Phaser.GameObjects.Text;
  badgeBg: Phaser.GameObjects.Graphics;
  coupleRing: Phaser.GameObjects.Graphics;
  deckWidth: number;
  deckHeight: number;
  planks: PlankEntity[];
  coupled: boolean;
  frostPhase: number;
}

interface PlankEntity {
  id: number;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  location: 'dock' | 'car';
  carIndex: number;
  slotIndex: number;
  dockX: number;
  dockY: number;
  dragStartX: number;
  dragStartY: number;
  isDragging: boolean;
}

interface LampEntity {
  x: number;
  y: number;
  fixture: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Image;
}

interface LeafParticle {
  gfx: Phaser.GameObjects.Ellipse;
  vx: number;
  vy: number;
  rotSpeed: number;
}

interface SteamPuff {
  gfx: Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export interface YardSceneHooks {
  audio: YardAudio;
  onStateChange: (snapshot: YardSnapshot, weatherLabel: string, stepLabel: string) => void;
  onToast: (message: string, kind: 'info' | 'error' | 'success', durationMs?: number) => void;
  onFlashManifest: (kind: 'error' | 'success') => void;
  onWrongMatch: (snapshot: YardSnapshot, balanceError: boolean) => void;
  onHighScore: (score: number, shift: number) => void;
}

export class YardScene extends Phaser.Scene {
  private hooks!: YardSceneHooks;

  // Game state
  private screen: GameScreen = 'title';
  private score = 0;
  private highScore = 0;
  private lives = 3;
  private shiftIndex = 0;
  private stepIndex = 0;
  private currentShift: ShiftConfig = CAMPAIGN_SHIFTS[0];
  private currentStep: ShiftStep = CAMPAIGN_SHIFTS[0].steps[0];
  private lampsOn = true;
  private timeRemaining: number | null = null;
  private isTransitioning = false;
  private elapsedSec = 0;
  private nextWindGustSec = 5.5;
  private duskAlphaCurrent = 0;
  private nextPlankId = 1;

  // World display objects
  private trainRoot!: Phaser.GameObjects.Container;
  private locomotive!: Phaser.GameObjects.Image;
  private railcars: RailcarEntity[] = [];
  private planks: PlankEntity[] = [];
  private conductor!: Phaser.GameObjects.Image;
  private conductorLanternGlow!: Phaser.GameObjects.Image;
  private signalContainer!: Phaser.GameObjects.Container;
  private signalSwitch!: Phaser.GameObjects.Image;
  private signalGlow!: Phaser.GameObjects.Arc;
  private signalLabel!: Phaser.GameObjects.Text;
  private dockScaleText!: Phaser.GameObjects.Text;
  private frostOverlay!: Phaser.GameObjects.Graphics;
  private duskOverlay!: Phaser.GameObjects.Rectangle;
  private lamps: LampEntity[] = [];
  private leaves: LeafParticle[] = [];
  private steamPuffs: SteamPuff[] = [];
  private steamTimer = 0;

  private boundResize?: () => void;

  constructor() {
    super('YardScene');
  }

  public configure(hooks: YardSceneHooks, initialHighScore: number): void {
    this.hooks = hooks;
    this.highScore = initialHighScore;
  }

  public preload(): void {
    this.load.image('yard_bg', 'assets/backgrounds/yard_bg.png');
    this.load.image('locomotive', 'assets/sprites/locomotive.png');
    this.load.image('flatbed_car', 'assets/sprites/flatbed_car.png');
    this.load.image('express_car', 'assets/sprites/express_car.png');
    this.load.image('timber_plank', 'assets/sprites/timber_plank.png');
    this.load.image('conductor', 'assets/sprites/conductor.png');
    this.load.image('yard_lamp', 'assets/sprites/yard_lamp.png');
    this.load.image('signal_switch', 'assets/sprites/signal_switch.png');
  }

  public create(): void {
    // Reset singleton scene state cleanly on boot and scene.restart()
    this.score = 0;
    this.lives = 3;
    this.shiftIndex = 0;
    this.stepIndex = 0;
    this.railcars = [];
    this.planks = [];
    this.lamps = [];
    this.leaves = [];
    this.steamPuffs = [];
    this.isTransitioning = false;
    this.elapsedSec = 0;
    this.steamTimer = 0;

    this.createGlowTexture();
    this.buildStaticYard();
    this.buildAtmosphere();
    this.bindKeyboard();
    this.setupResponsiveCamera();

    // Show live animated shift 1 behind the title screen!
    this.loadShift(0, 0, true);
    this.screen = 'title';
    this.emitState();
  }

  private createGlowTexture(): void {
    if (this.textures.exists('lamp_glow')) return;
    const size = 256;
    const canvasTex = this.textures.createCanvas('lamp_glow', size, size);
    if (!canvasTex) return;
    const ctx = canvasTex.getContext();
    const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
    grad.addColorStop(0, 'rgba(255, 224, 130, 0.85)');
    grad.addColorStop(0.42, 'rgba(255, 190, 80, 0.36)');
    grad.addColorStop(1, 'rgba(255, 160, 40, 0)');
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, size, size);
    canvasTex.refresh();
  }

  private buildStaticYard(): void {
    // Full-bleed illustrated top-down freight yard background
    const bg = this.add.image(WORLD_W / 2, WORLD_H / 2, 'yard_bg');
    const scaleX = WORLD_W / bg.width;
    const scaleY = WORLD_H / bg.height;
    bg.setScale(Math.max(scaleX, scaleY));
    bg.setDepth(0);

    // Subtle dock scale readout engraved on the bottom edge of the wooden platform
    this.dockScaleText = this.add
      .text(WORLD_W / 2, 742, 'LOADING DOCK: 0 LOOSE PLANKS', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '20px',
        color: '#f7e6c8',
        backgroundColor: 'rgba(22, 26, 32, 0.82)',
        padding: { x: 14, y: 5 },
      })
      .setOrigin(0.5)
      .setDepth(12);

    // Frost shimmer graphics along the steel rails (visible during frost/storm shifts)
    this.frostOverlay = this.add.graphics().setDepth(8);

    // Train container (holds locomotive + railcars so the whole consist can arrive/depart smoothly)
    this.trainRoot = this.add.container(0, 0).setDepth(20);
    this.locomotive = this.add.image(1340, TRACK_Y, 'locomotive');
    this.locomotive.setScale(0.72);
    this.trainRoot.add(this.locomotive);

    // Friendly rail-yard conductor standing by the left side of the dock
    this.conductor = this.add.image(128, 600, 'conductor').setScale(0.54).setDepth(35);
    this.conductor.setAngle(-90); // Facing right toward the dock & train
    this.conductorLanternGlow = this.add
      .image(154, 574, 'lamp_glow')
      .setScale(0.75)
      .setBlendMode(Phaser.BlendModes.ADD)
      .setAlpha(0.55)
      .setDepth(34);

    // Interactive Rail Signal Switch at the right end of the dock
    this.signalContainer = this.add.container(1468, 560).setDepth(38);
    this.signalSwitch = this.add.image(0, 0, 'signal_switch').setScale(0.52);
    this.signalGlow = this.add.circle(20, 4, 24, 0xff4d4f, 0.48).setBlendMode(Phaser.BlendModes.ADD);
    this.signalLabel = this.add
      .text(0, 80, 'PULL SIGNAL', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '16px',
        color: '#ffd166',
        backgroundColor: 'rgba(20, 24, 30, 0.88)',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5);
    this.signalContainer.add([this.signalSwitch, this.signalGlow, this.signalLabel]);
    this.signalContainer.setSize(130, 150);
    this.signalContainer.setInteractive({ useHandCursor: true });
    this.signalContainer.on('pointerdown', () => {
      if (this.screen !== 'playing') return;
      this.pullSignal();
    });
  }

  private buildAtmosphere(): void {
    // Dusk darkness veil (multiplied/darkened indigo over the yard)
    this.duskOverlay = this.add
      .rectangle(WORLD_W / 2, WORLD_H / 2, WORLD_W + 400, WORLD_H + 400, 0x0b132b, 0)
      .setDepth(65);

    // 3 Overhead Yard Lamps along the upper yard corridor
    const lampXs = [360, 790, 1220];
    const lampY = 175;
    for (const lx of lampXs) {
      const glow = this.add
        .image(lx, lampY + 185, 'lamp_glow')
        .setScale(3.2)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0)
        .setDepth(68);
      const fixture = this.add
        .image(lx, lampY, 'yard_lamp')
        .setScale(0.42)
        .setDepth(72)
        .setInteractive({ useHandCursor: true });

      fixture.on('pointerdown', () => {
        if (this.screen !== 'playing') return;
        this.toggleLamps();
      });

      this.lamps.push({ x: lx, y: lampY, fixture, glow });
    }
  }

  private bindKeyboard(): void {
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.screen === 'playing') this.pullSignal();
    });
    this.input.keyboard?.on('keydown-ENTER', () => {
      if (this.screen === 'playing') this.pullSignal();
    });
    this.input.keyboard?.on('keydown-L', () => {
      if (this.screen === 'playing') this.toggleLamps();
    });
    this.input.keyboard?.on('keydown-R', () => {
      if (this.screen === 'playing') this.resetCurrentStep();
    });
  }

  private setupResponsiveCamera(): void {
    const updateCamera = () => {
      const cam = this.cameras?.main;
      if (!cam) return;
      const w = this.scale.width;
      const h = this.scale.height;
      const zoom = Math.min(w / WORLD_W, h / WORLD_H);
      cam.setZoom(zoom);
      cam.centerOn(WORLD_W / 2, WORLD_H / 2);
    };

    updateCamera();
    this.boundResize = updateCamera;
    this.scale.on('resize', updateCamera);
    this.events.once('shutdown', () => {
      if (this.boundResize) {
        this.scale.off('resize', this.boundResize);
      }
    });
  }

  // ---- Public Control API ----

  public startNewGame(): void {
    this.hooks.audio.unlockAndStartBgm();
    this.hooks.audio.play('ui_click');
    this.score = 0;
    this.lives = 3;
    this.screen = 'playing';
    this.loadShift(0, 0, false);
    this.hooks.onToast('Shift 1: Click or drag 1/4 planks onto the flatbeds, then pull the Signal!', 'info', 4200);
    this.emitState();
  }

  public continueEndless(): void {
    this.hooks.audio.unlockAndStartBgm();
    this.hooks.audio.play('ui_click');
    this.lives = Math.max(this.lives, 3);
    this.screen = 'playing';
    this.loadShift(this.shiftIndex + 1, 0, false);
    this.emitState();
  }

  public resetCurrentStep(): void {
    if (this.screen !== 'playing' || this.isTransitioning) return;
    this.hooks.audio.play('ui_click');
    this.loadShift(this.shiftIndex, this.stepIndex, false);
    this.hooks.onToast('Manifest reset.', 'info', 1800);
  }

  public toggleLamps(): void {
    this.lampsOn = !this.lampsOn;
    this.hooks.audio.play('lamp_click');
    this.emitState();
  }

  // ---- Shift & Entity Construction ----

  private getShiftConfig(index: number): ShiftConfig {
    if (index < CAMPAIGN_SHIFTS.length) {
      return CAMPAIGN_SHIFTS[index];
    }
    return generateEndlessShift(index + 1);
  }

  private loadShift(shiftIdx: number, stepIdx: number, instant: boolean): void {
    this.shiftIndex = shiftIdx;
    this.stepIndex = stepIdx;
    this.currentShift = this.getShiftConfig(shiftIdx);
    this.currentStep = this.currentShift.steps[stepIdx];
    this.isTransitioning = false;

    // Weather defaults: dusk starts with lamps OFF so player notices & clicks lamps!
    const isDarkWeather = this.currentShift.weather === 'dusk' || this.currentShift.weather === 'storm';
    this.lampsOn = !isDarkWeather;
    this.timeRemaining = this.currentShift.timeLimitSeconds ?? null;
    this.nextWindGustSec = 4.5;

    this.clearCurrentEntities();
    this.trainRoot.x = 0;
    this.buildRailcarsForStep();
    this.buildPlanksForStep();
    this.refreshFrostRails();

    if (!instant) {
      const startOffset = -380;
      const loadedPlanks = this.planks.filter((p) => p.location === 'car');
      const finalXs = loadedPlanks.map((p) => p.container.x);
      this.trainRoot.x = startOffset;
      loadedPlanks.forEach((p, idx) => {
        p.container.x = finalXs[idx] + startOffset;
      });
      this.tweens.addCounter({
        from: startOffset,
        to: 0,
        duration: 550,
        ease: 'Cubic.Out',
        onUpdate: (tw) => {
          const ox = tw.getValue() ?? 0;
          this.trainRoot.x = ox;
          loadedPlanks.forEach((p, idx) => {
            if (!p.isDragging && p.location === 'car') {
              p.container.x = finalXs[idx] + ox;
            }
          });
        },
      });
    }

    if (isDarkWeather && this.screen === 'playing') {
      this.hooks.onToast('Dusk is falling! Click the overhead yard lamps (or press L) to light the tracks.', 'info', 4000);
    }

    this.updateAllReadouts();
    this.emitState();
  }

  private clearCurrentEntities(): void {
    for (const car of this.railcars) {
      car.container.destroy(true);
    }
    this.railcars = [];

    for (const p of this.planks) {
      p.container.destroy(true);
    }
    this.planks = [];

    for (const leaf of this.leaves) {
      leaf.gfx.destroy();
    }
    this.leaves = [];
  }

  private buildRailcarsForStep(): void {
    const { numerator, denominator } = this.currentStep;
    const minCars = Math.ceil(numerator / denominator);
    // Provide exact needed cars (at least 2, up to 4)
    const numCars = Math.min(4, Math.max(2, minCars + (numerator % denominator === 0 ? 1 : 0)));

    const isExpress = this.currentShift.special === 'express';
    const texKey = isExpress ? 'express_car' : 'flatbed_car';
    const carSpacing = numCars === 4 ? 265 : 295;
    const carScale = numCars === 4 ? 0.68 : 0.76;

    // Position locomotive on the right, railcars extending left from locomotive
    const locoX = 1365;
    this.locomotive.setPosition(locoX, TRACK_Y);
    this.locomotive.setScale(numCars === 4 ? 0.68 : 0.74);

    // Antique tint badge cue
    if (this.currentShift.special === 'antique') {
      this.locomotive.setTint(0xffdf99);
    } else {
      this.locomotive.clearTint();
    }

    const startCarX = locoX - 245 - (numCars - 1) * carSpacing;

    for (let i = 0; i < numCars; i++) {
      const baseX = startCarX + i * carSpacing;
      const container = this.add.container(baseX, TRACK_Y);

      const sprite = this.add.image(0, 0, texKey).setScale(carScale);
      const deckWidth = (isExpress ? 224 : 254) * carScale;
      const deckHeight = (isExpress ? 80 : 88) * carScale;

      const slotGraphics = this.add.graphics();
      const coupleRing = this.add.graphics();

      const badgeBg = this.add.graphics();
      const badgeText = this.add
        .text(0, -76, `0/${denominator}`, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '18px',
          color: '#f8f1e5',
        })
        .setOrigin(0.5);

      container.add([sprite, slotGraphics, coupleRing, badgeBg, badgeText]);

      // Clicking an empty/partial railcar loads a plank in Pack mode, or unloads one in Unpack mode
      sprite.setInteractive({ useHandCursor: true });
      sprite.on('pointerdown', () => {
        if (this.screen !== 'playing' || this.isTransitioning) return;
        const car = this.railcars[i];
        if (!car) return;
        if (this.currentStep.mode === 'unpack' && car.planks.length > 0) {
          this.movePlankToDock(car.planks[car.planks.length - 1]);
        } else if (this.currentStep.mode === 'pack' && car.planks.length < this.currentStep.denominator) {
          const dockPlank = this.planks.find((p) => p.location === 'dock');
          if (dockPlank) this.movePlankToCar(dockPlank, i);
        }
      });

      this.trainRoot.add(container);

      const entity: RailcarEntity = {
        index: i,
        baseX,
        currentX: baseX,
        container,
        sprite,
        slotGraphics,
        badgeText,
        badgeBg,
        coupleRing,
        deckWidth,
        deckHeight,
        planks: [],
        coupled: false,
        frostPhase: i * 1.65,
      };
      this.railcars.push(entity);
      this.drawCarSlots(entity);
    }
  }

  private drawCarSlots(car: RailcarEntity): void {
    const denom = this.currentStep.denominator;
    const g = car.slotGraphics;
    g.clear();

    const left = -car.deckWidth / 2;
    const top = -car.deckHeight / 2;
    const slotW = car.deckWidth / denom;

    // Subtle recessed slot grid
    g.lineStyle(2, 0xf5c469, 0.55);
    g.strokeRect(left, top, car.deckWidth, car.deckHeight);

    for (let s = 1; s < denom; s++) {
      const sx = left + s * slotW;
      g.lineStyle(2, 0xf5c469, 0.5);
      g.beginPath();
      g.moveTo(sx, top + 4);
      g.lineTo(sx, top + car.deckHeight - 4);
      g.strokePath();
    }

    // Coupling indicator ring on right coupler if full
    car.coupleRing.clear();
    if (car.coupled) {
      car.coupleRing.lineStyle(3, 0x48c774, 0.95);
      car.coupleRing.strokeRoundedRect(left - 6, top - 6, car.deckWidth + 12, car.deckHeight + 12, 8);
    }
  }

  private buildPlanksForStep(): void {
    const { mode, numerator, denominator, extraDockPlanks = 0 } = this.currentStep;
    const totalPlanks = mode === 'pack' ? numerator + extraDockPlanks : numerator;

    // Compute tidy dock grid positions
    const cols = Math.min(totalPlanks, 9);
    const rows = Math.ceil(totalPlanks / cols);
    const cellW = Math.min(115, (DOCK_MAX_X - DOCK_MIN_X) / Math.max(1, cols));
    const cellH = rows > 1 ? 94 : 0;
    const startX = WORLD_W / 2 - ((cols - 1) * cellW) / 2;
    const startY = rows > 1 ? 545 : 585;

    for (let i = 0; i < totalPlanks; i++) {
      const col = i % cols;
      const row = Math.floor(i / cols);
      const dockX = startX + col * cellW;
      const dockY = startY + row * cellH;

      const plank = this.createPlankEntity(dockX, dockY, denominator);
      this.planks.push(plank);

      if (mode === 'unpack') {
        // Pre-load full cars left-to-right, remainder on end-car
        const carIdx = Math.floor(i / denominator);
        if (carIdx < this.railcars.length) {
          this.placePlankInCarImmediate(plank, carIdx);
        }
      }
    }
  }

  private createPlankEntity(dockX: number, dockY: number, denominator: number): PlankEntity {
    const container = this.add.container(dockX, dockY).setDepth(30);
    const shadow = this.add.rectangle(3, 5, 36, 82, 0x0b0e12, 0.42);
    const sprite = this.add.image(0, 0, 'timber_plank').setScale(0.32);
    const label = this.add
      .text(0, 0, `1/${denominator}`, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        color: '#231407',
        backgroundColor: 'rgba(255, 240, 204, 0.9)',
        padding: { x: 4, y: 1 },
      })
      .setOrigin(0.5);

    container.add([shadow, sprite, label]);
    container.setSize(52, 86);
    container.setInteractive({ useHandCursor: true, draggable: true });

    const plank: PlankEntity = {
      id: this.nextPlankId++,
      container,
      sprite,
      label,
      location: 'dock',
      carIndex: -1,
      slotIndex: -1,
      dockX,
      dockY,
      dragStartX: dockX,
      dragStartY: dockY,
      isDragging: false,
    };

    container.on('pointerdown', () => {
      if (this.screen !== 'playing' || this.isTransitioning) return;
      plank.dragStartX = container.x;
      plank.dragStartY = container.y;
      plank.isDragging = false;
      this.hooks.audio.play('plank_pickup', { jitter: 0.08 });
      container.setDepth(55);
      container.setScale(1.1);
    });

    container.on('drag', (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
      if (this.screen !== 'playing' || this.isTransitioning) return;
      if (Phaser.Math.Distance.Between(plank.dragStartX, plank.dragStartY, dragX, dragY) > 10) {
        plank.isDragging = true;
      }
      container.setPosition(dragX, dragY);
    });

    container.on('pointerup', () => {
      if (this.screen !== 'playing' || this.isTransitioning) return;
      container.setScale(1);
      container.setDepth(30);

      if (!plank.isDragging) {
        // Crisp single-click / tap toggle!
        if (plank.location === 'dock') {
          const targetCar = this.findFirstOpenCarIndex();
          if (targetCar !== -1) {
            this.movePlankToCar(plank, targetCar);
          } else {
            this.snapPlankBack(plank);
          }
        } else {
          this.movePlankToDock(plank);
        }
        return;
      }

      // Drag-and-drop resolution
      const dropX = container.x;
      const dropY = container.y;

      // Check if dropped onto a railcar
      if (dropY < 455) {
        let bestCar = -1;
        let bestDist = 170;
        for (const car of this.railcars) {
          const wx = this.trainRoot.x + car.container.x;
          const dist = Math.abs(dropX - wx);
          if (dist < bestDist && car.planks.length < this.currentStep.denominator) {
            bestDist = dist;
            bestCar = car.index;
          }
        }
        if (bestCar !== -1) {
          this.movePlankToCar(plank, bestCar);
          return;
        }
      }

      // Check if dropped onto the wooden dock
      if (dropY >= 445) {
        plank.dockX = Phaser.Math.Clamp(dropX, DOCK_MIN_X, DOCK_MAX_X);
        plank.dockY = Phaser.Math.Clamp(dropY, DOCK_MIN_Y, DOCK_MAX_Y);
        this.movePlankToDock(plank);
        return;
      }

      this.snapPlankBack(plank);
    });

    return plank;
  }

  private findFirstOpenCarIndex(): number {
    const cap = this.currentStep.denominator;
    for (const car of this.railcars) {
      if (car.planks.length < cap) return car.index;
    }
    return -1;
  }

  private getSlotWorldPos(car: RailcarEntity, slotIndex: number): { x: number; y: number } {
    const denom = this.currentStep.denominator;
    const slotW = car.deckWidth / denom;
    const localX = -car.deckWidth / 2 + slotW * (slotIndex + 0.5);
    return {
      x: this.trainRoot.x + car.container.x + localX,
      y: this.trainRoot.y + car.container.y,
    };
  }

  private placePlankInCarImmediate(plank: PlankEntity, carIndex: number): void {
    const car = this.railcars[carIndex];
    if (!car) return;
    plank.location = 'car';
    plank.carIndex = carIndex;
    plank.slotIndex = car.planks.length;
    car.planks.push(plank);
    this.syncCarPlankScales(car);
    car.coupled = car.planks.length === this.currentStep.denominator;
    this.drawCarSlots(car);
  }

  private movePlankToCar(plank: PlankEntity, carIndex: number): void {
    const targetCar = this.railcars[carIndex];
    if (!targetCar || targetCar.planks.length >= this.currentStep.denominator) {
      this.snapPlankBack(plank);
      return;
    }

    // Remove from old car if already on a car
    if (plank.location === 'car' && plank.carIndex !== -1) {
      const oldCar = this.railcars[plank.carIndex];
      oldCar.planks = oldCar.planks.filter((p) => p !== plank);
      oldCar.coupled = oldCar.planks.length === this.currentStep.denominator;
      this.reindexCarPlanks(oldCar);
      this.drawCarSlots(oldCar);
    }

    plank.location = 'car';
    plank.carIndex = carIndex;
    plank.slotIndex = targetCar.planks.length;
    targetCar.planks.push(plank);

    const pos = this.getSlotWorldPos(targetCar, plank.slotIndex);
    const slotScale = this.computePlankScaleForCar(targetCar);

    this.tweens.add({
      targets: plank.container,
      x: pos.x,
      y: pos.y,
      duration: 150,
      ease: 'Quad.Out',
      onComplete: () => {
        plank.sprite.setScale(slotScale.sx, slotScale.sy);
      },
    });
    plank.sprite.setScale(slotScale.sx, slotScale.sy);
    plank.label.setFontSize(this.currentStep.denominator >= 6 ? '12px' : '14px');

    this.hooks.audio.play('plank_thud', { jitter: 0.08 });

    // Check if this car just became FULL -> auto-couple!
    if (targetCar.planks.length === this.currentStep.denominator) {
      targetCar.coupled = true;
      this.drawCarSlots(targetCar);
      this.hooks.audio.play('car_couple');
      this.tweens.add({
        targets: targetCar.container,
        y: TRACK_Y - 7,
        duration: 90,
        yoyo: true,
        ease: 'Quad.Out',
      });
    }

    this.updateAllReadouts();
    this.emitState();
  }

  private movePlankToDock(plank: PlankEntity): void {
    if (plank.location === 'car' && plank.carIndex !== -1) {
      const oldCar = this.railcars[plank.carIndex];
      oldCar.planks = oldCar.planks.filter((p) => p !== plank);
      oldCar.coupled = oldCar.planks.length === this.currentStep.denominator;
      this.reindexCarPlanks(oldCar);
      this.drawCarSlots(oldCar);
    }

    plank.location = 'dock';
    plank.carIndex = -1;
    plank.slotIndex = -1;
    plank.sprite.setScale(0.32, 0.32);
    plank.label.setFontSize('15px');

    this.tweens.add({
      targets: plank.container,
      x: plank.dockX,
      y: plank.dockY,
      duration: 160,
      ease: 'Quad.Out',
    });

    this.hooks.audio.play('plank_thud', { rate: 1.12, jitter: 0.06 });
    this.updateAllReadouts();
    this.emitState();
  }

  private snapPlankBack(plank: PlankEntity): void {
    if (plank.location === 'dock') {
      this.tweens.add({
        targets: plank.container,
        x: plank.dockX,
        y: plank.dockY,
        duration: 130,
        ease: 'Quad.Out',
      });
    } else if (plank.carIndex !== -1) {
      const car = this.railcars[plank.carIndex];
      const pos = this.getSlotWorldPos(car, plank.slotIndex);
      this.tweens.add({
        targets: plank.container,
        x: pos.x,
        y: pos.y,
        duration: 130,
        ease: 'Quad.Out',
      });
    }
  }

  private computePlankScaleForCar(car: RailcarEntity): { sx: number; sy: number } {
    const denom = this.currentStep.denominator;
    const slotW = (car.deckWidth / denom) * 0.84;
    const slotH = car.deckHeight * 0.88;
    // timber_plank opaque body is ~89x248 inside 128x256
    return {
      sx: Math.min(0.32, slotW / 92),
      sy: Math.min(0.32, slotH / 242),
    };
  }

  private reindexCarPlanks(car: RailcarEntity): void {
    car.planks.forEach((p, idx) => {
      p.slotIndex = idx;
      const pos = this.getSlotWorldPos(car, idx);
      this.tweens.add({
        targets: p.container,
        x: pos.x,
        y: pos.y,
        duration: 120,
        ease: 'Quad.Out',
      });
    });
  }

  private syncCarPlankScales(car: RailcarEntity): void {
    const s = this.computePlankScaleForCar(car);
    car.planks.forEach((p, idx) => {
      p.slotIndex = idx;
      const pos = this.getSlotWorldPos(car, idx);
      p.container.setPosition(pos.x, pos.y);
      p.sprite.setScale(s.sx, s.sy);
      p.label.setFontSize(this.currentStep.denominator >= 6 ? '12px' : '14px');
    });
  }

  // ---- Equivalence Check & Dispatch ----

  private checkBalancedOrder(): boolean {
    if (!this.currentShift.requireBalancedOrder || this.currentStep.mode !== 'pack') {
      return true;
    }
    const cap = this.currentStep.denominator;
    let seenNonFull = false;
    for (const car of this.railcars) {
      if (seenNonFull && car.planks.length > 0) return false;
      if (car.planks.length < cap) seenNonFull = true;
    }
    return true;
  }

  private isCurrentExactMatch(): boolean {
    const trainCount = this.railcars.reduce((sum, c) => sum + c.planks.length, 0);
    const dockCount = this.planks.filter((p) => p.location === 'dock').length;

    if (this.currentStep.mode === 'pack') {
      return trainCount === this.currentStep.numerator && this.checkBalancedOrder();
    }
    return dockCount === this.currentStep.numerator;
  }

  public pullSignal(): void {
    if (this.screen !== 'playing' || this.isTransitioning) return;

    const exact = this.isCurrentExactMatch();
    const balanceOk = this.checkBalancedOrder();

    if (!exact) {
      // Gentle whistle warning + red flash + helpful math hint
      this.hooks.audio.play('whistle_warn');
      this.hooks.onFlashManifest('error');
      this.hooks.onWrongMatch(this.getSnapshot(), !balanceOk);

      this.lives = Math.max(0, this.lives - 1);
      this.cameras.main.shake(180, 0.004);

      if (this.lives <= 0) {
        this.screen = 'gameover';
        this.hooks.onHighScore(this.score, this.shiftIndex);
      }
      this.emitState();
      return;
    }

    // Exact equivalence! Clear signal and dispatch!
    this.isTransitioning = true;
    this.hooks.audio.play('signal_bell');
    this.hooks.audio.play('train_depart');
    this.hooks.onFlashManifest('success');

    const basePts = 150 + this.shiftIndex * 30;
    const speedBonus = this.timeRemaining !== null ? Math.ceil(this.timeRemaining) * 5 : 0;
    this.score += basePts + speedBonus;
    if (this.score > this.highScore) {
      this.highScore = this.score;
    }
    this.hooks.onHighScore(this.score, this.shiftIndex + 1);

    const d = this.currentStep.denominator;
    const eqText = `${formatImproper(this.currentStep.numerator, d)} = ${formatMixed(this.currentStep.numerator, d)}`;
    this.hooks.onToast(`Signal Cleared! ${eqText} (+${basePts + speedBonus} pts)`, 'success', 2600);

    // Animate conductor waving & green signal glow
    this.signalGlow.setFillStyle(0x48c774, 0.8);
    this.tweens.add({
      targets: this.conductor,
      y: 586,
      duration: 140,
      yoyo: true,
      repeat: 2,
    });

    // Chug train out to the right (moving loaded planks with it!)
    const loadedPlanks = this.planks.filter((p) => p.location === 'car');
    const startTrainX = this.trainRoot.x;
    const plankStartXs = loadedPlanks.map((p) => p.container.x);

    this.tweens.addCounter({
      from: 0,
      to: 1800,
      duration: 1100,
      ease: 'Quad.In',
      onUpdate: (tw) => {
        const dx = tw.getValue() ?? 0;
        this.trainRoot.x = startTrainX + dx;
        loadedPlanks.forEach((p, idx) => {
          p.container.x = plankStartXs[idx] + dx;
        });
      },
      onComplete: () => {
        this.advanceAfterStep();
      },
    });

    this.emitState();
  }

  private advanceAfterStep(): void {
    // Check if current shift has another step (e.g. Oversized Heavy Haul)
    if (this.stepIndex + 1 < this.currentShift.steps.length) {
      this.loadShift(this.shiftIndex, this.stepIndex + 1, false);
      return;
    }

    // Completed campaign Shift 8 -> celebrate Victory (with Endless option)
    if (this.shiftIndex + 1 === CAMPAIGN_SHIFTS.length) {
      this.screen = 'victory';
      this.isTransitioning = false;
      this.emitState();
      return;
    }

    // Otherwise roll in next shift!
    this.loadShift(this.shiftIndex + 1, 0, false);
  }

  // ---- Weather, Particles & Simulation Loop ----

  private refreshFrostRails(): void {
    this.frostOverlay.clear();
    const isFrost = this.currentShift.weather === 'frost' || this.currentShift.weather === 'storm';
    if (!isFrost) return;
    this.frostOverlay.lineStyle(4, 0x9ef0ff, 0.55);
    this.frostOverlay.lineBetween(0, TRACK_Y - 38, WORLD_W, TRACK_Y - 38);
    this.frostOverlay.lineBetween(0, TRACK_Y + 38, WORLD_W, TRACK_Y + 38);
  }

  private triggerWindGust(): void {
    this.hooks.audio.play('wind_gust', { volume: 0.5 });

    // Spawn golden-orange autumn leaves sweeping left-to-right
    const colors = [0xd97706, 0xe76f51, 0xf4a261, 0xb45309];
    for (let i = 0; i < 14; i++) {
      const leaf = this.add
        .ellipse(
          -40 - Math.random() * 260,
          140 + Math.random() * 620,
          16 + Math.random() * 8,
          9 + Math.random() * 5,
          colors[i % colors.length],
          0.92,
        )
        .setDepth(60);
      this.leaves.push({
        gfx: leaf,
        vx: 320 + Math.random() * 220,
        vy: 30 + Math.random() * 65,
        rotSpeed: (Math.random() - 0.5) * 6,
      });
    }

    // Gently nudge loose planks on the dock (keeping them cleanly inside dock bounds)
    const loosePlanks = this.planks.filter((p) => p.location === 'dock' && !p.isDragging);
    for (const p of loosePlanks) {
      const nx = Phaser.Math.Clamp(p.dockX + (Math.random() * 34 - 10), DOCK_MIN_X, DOCK_MAX_X);
      const ny = Phaser.Math.Clamp(p.dockY + (Math.random() * 20 - 10), DOCK_MIN_Y, DOCK_MAX_Y);
      p.dockX = nx;
      p.dockY = ny;
      this.tweens.add({
        targets: p.container,
        x: nx,
        y: ny,
        duration: 420,
        ease: 'Sine.Out',
      });
    }
  }

  private spawnSteamPuff(): void {
    const wx = this.trainRoot.x + this.locomotive.x + 56;
    const wy = this.trainRoot.y + this.locomotive.y - 6;
    if (wx < -100 || wx > WORLD_W + 100) return;

    const puff = this.add.circle(wx, wy, 10, 0xf0f4f8, 0.45).setDepth(58);
    this.steamPuffs.push({
      gfx: puff,
      vx: -38 - Math.random() * 24,
      vy: -28 - Math.random() * 20,
      life: 0,
      maxLife: 1.15,
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.stepSim(dt);
  }

  public stepSim(dt: number): void {
    this.elapsedSec += dt;

    // Gentle steam puffs from locomotive smokestack
    this.steamTimer += dt;
    if (this.steamTimer >= 0.45) {
      this.steamTimer = 0;
      this.spawnSteamPuff();
    }
    for (let i = this.steamPuffs.length - 1; i >= 0; i--) {
      const s = this.steamPuffs[i];
      s.life += dt;
      s.gfx.x += s.vx * dt;
      s.gfx.y += s.vy * dt;
      const t = s.life / s.maxLife;
      s.gfx.setScale(1 + t * 2.2);
      s.gfx.setAlpha(Math.max(0, 0.42 * (1 - t)));
      if (s.life >= s.maxLife) {
        s.gfx.destroy();
        this.steamPuffs.splice(i, 1);
      }
    }

    // Dusk lighting & lamp pools
    const isDarkWeather = this.currentShift.weather === 'dusk' || this.currentShift.weather === 'storm';
    const targetDusk = isDarkWeather ? (this.lampsOn ? 0.2 : 0.58) : 0;
    this.duskAlphaCurrent += (targetDusk - this.duskAlphaCurrent) * Math.min(1, dt * 5);
    this.duskOverlay.setAlpha(this.duskAlphaCurrent);

    const targetLampGlow = this.lampsOn ? (isDarkWeather ? 0.85 : 0.22) : 0;
    for (const lamp of this.lamps) {
      lamp.glow.setAlpha(targetLampGlow + Math.sin(this.elapsedSec * 2.5 + lamp.x) * 0.03);
    }

    // Conductor lantern subtle flicker
    this.conductorLanternGlow.setAlpha(0.5 + Math.sin(this.elapsedSec * 4.2) * 0.08);

    // Signal lens glow pulse
    const exact = this.isCurrentExactMatch();
    if (!this.isTransitioning) {
      this.signalGlow.setFillStyle(exact ? 0x48c774 : 0xff4d4f, 0.48 + Math.sin(this.elapsedSec * 5) * 0.16);
    }

    if (this.screen !== 'playing' || this.isTransitioning) return;

    // Express mail timer
    if (this.timeRemaining !== null) {
      const prevSec = Math.ceil(this.timeRemaining);
      this.timeRemaining -= dt;
      if (Math.ceil(this.timeRemaining) !== prevSec) {
        this.emitState();
      }
      if (this.timeRemaining <= 0) {
        this.hooks.audio.play('whistle_warn');
        this.lives = Math.max(0, this.lives - 1);
        if (this.lives <= 0) {
          this.screen = 'gameover';
          this.hooks.onHighScore(this.score, this.shiftIndex);
        } else {
          this.timeRemaining = this.currentShift.timeLimitSeconds ?? 45;
          this.hooks.onToast('Express timer expired! Fresh clock started — hurry!', 'error', 3000);
        }
        this.emitState();
      }
    }

    // Frosty icy rail gentle flatbed slide
    const isFrost = this.currentShift.weather === 'frost' || this.currentShift.weather === 'storm';
    if (isFrost) {
      for (const car of this.railcars) {
        const amp = car.coupled ? 3 : 16;
        const offset = Math.sin(this.elapsedSec * 1.65 + car.frostPhase) * amp;
        car.container.x = car.baseX + offset;
        // Keep planks on this car riding along smoothly
        for (const p of car.planks) {
          if (!p.isDragging) {
            const pos = this.getSlotWorldPos(car, p.slotIndex);
            p.container.x = pos.x;
            p.container.y = pos.y;
          }
        }
      }
    }

    // Autumn wind gusts
    const isWind = this.currentShift.weather === 'wind' || this.currentShift.weather === 'storm';
    if (isWind) {
      this.nextWindGustSec -= dt;
      if (this.nextWindGustSec <= 0) {
        this.nextWindGustSec = 6.5 + Math.random() * 2.5;
        this.triggerWindGust();
      }
    }

    // Update leaf particles
    for (let i = this.leaves.length - 1; i >= 0; i--) {
      const leaf = this.leaves[i];
      leaf.gfx.x += leaf.vx * dt;
      leaf.gfx.y += (leaf.vy + Math.sin(this.elapsedSec * 6 + i) * 35) * dt;
      leaf.gfx.rotation += leaf.rotSpeed * dt;
      if (leaf.gfx.x > WORLD_W + 80) {
        leaf.gfx.destroy();
        this.leaves.splice(i, 1);
      }
    }
  }

  private updateAllReadouts(): void {
    const denom = this.currentStep.denominator;
    for (const car of this.railcars) {
      const count = car.planks.length;
      const isFull = count === denom;
      car.badgeText.setText(isFull ? `${count}/${denom} FULL` : `${count}/${denom}`);
      car.badgeText.setColor(isFull ? '#62e38f' : '#f8f1e5');

      const bw = isFull ? 114 : 64;
      car.badgeBg.clear();
      car.badgeBg.fillStyle(isFull ? 0x154d2b : 0x1b222a, 0.92);
      car.badgeBg.lineStyle(2, isFull ? 0x48c774 : 0xd99b52, 0.9);
      car.badgeBg.fillRoundedRect(-bw / 2, -91, bw, 30, 7);
      car.badgeBg.strokeRoundedRect(-bw / 2, -91, bw, 30, 7);
    }

    const dockCount = this.planks.filter((p) => p.location === 'dock').length;
    this.dockScaleText.setText(
      `LOADING DOCK: ${dockCount}/${denom} (${dockCount} LOOSE 1/${denom} PLANK${dockCount === 1 ? '' : 'S'})`,
    );
  }

  // ---- Debug / Test Helpers ----

  public loadOnePlank(): boolean {
    if (this.screen !== 'playing' || this.isTransitioning) return false;
    const dockPlank = this.planks.find((p) => p.location === 'dock');
    const openCar = this.findFirstOpenCarIndex();
    if (!dockPlank || openCar === -1) return false;
    this.movePlankToCar(dockPlank, openCar);
    return true;
  }

  public unloadOnePlank(): boolean {
    if (this.screen !== 'playing' || this.isTransitioning) return false;
    for (let i = this.railcars.length - 1; i >= 0; i--) {
      const car = this.railcars[i];
      if (car.planks.length > 0) {
        this.movePlankToDock(car.planks[car.planks.length - 1]);
        return true;
      }
    }
    return false;
  }

  public solveStepForTest(): void {
    if (this.screen !== 'playing' || this.isTransitioning) return;
    if (this.currentStep.mode === 'pack') {
      // Unload excess, load exact numerator
      while (this.unloadOnePlank()) {
        // clear all
      }
      for (let i = 0; i < this.currentStep.numerator; i++) {
        this.loadOnePlank();
      }
    } else {
      while (this.unloadOnePlank()) {
        // move all to dock
      }
    }
  }

  public getSnapshot(): YardSnapshot {
    const trainPlanks = this.railcars.reduce((sum, c) => sum + c.planks.length, 0);
    const dockPlanks = this.planks.filter((p) => p.location === 'dock').length;
    return {
      screen: this.screen,
      score: this.score,
      highScore: this.highScore,
      lives: this.lives,
      shiftIndex: this.shiftIndex,
      shiftTotal: CAMPAIGN_SHIFTS.length,
      shiftName: this.currentShift.name,
      stepIndex: this.stepIndex,
      stepTotal: this.currentShift.steps.length,
      mode: this.currentStep.mode,
      weather: this.currentShift.weather,
      special: this.currentShift.special,
      targetNum: this.currentStep.numerator,
      targetDenom: this.currentStep.denominator,
      trainPlanks,
      dockPlanks,
      carCounts: this.railcars.map((c) => c.planks.length),
      isExactMatch: this.isCurrentExactMatch(),
      lampsOn: this.lampsOn,
      timeRemaining: this.timeRemaining,
      player: {
        x: Math.round(this.conductor?.x ?? 128),
        y: Math.round(this.conductor?.y ?? 600),
      },
    };
  }

  private emitState(): void {
    this.hooks.onStateChange(
      this.getSnapshot(),
      this.currentShift.weatherLabel,
      this.currentStep.label,
    );
  }
}
