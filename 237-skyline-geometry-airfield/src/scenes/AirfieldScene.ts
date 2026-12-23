import Phaser from 'phaser';
import { AirfieldAudio } from '../audio';
import { CATEGORY_META, generateGeometrySpec, getMismatchReason } from '../geometry';
import {
  GameStateSnapshot,
  GeometrySpec,
  PolygonCategory,
  ScreenState,
  Vec2,
  WaveConfig,
} from '../types';
import { UIController } from '../ui';
import { getWaveConfig } from '../waves';

const WORLD_W = 1280;
const WORLD_H = 720;

const APPROACH_START: Vec2 = { x: 48, y: 360 };
const GATE_0_POS: Vec2 = { x: 430, y: 360 };
const HANGAR_X = 1045;
const HANGAR_BAY_X = 955;

interface RunwayGateNode {
  id: number;
  x: number;
  y: number;
  state: 0 | 1; // 0 = upper branch, 1 = lower branch
  upperTarget: { type: 'gate'; index: number } | { type: 'hangar'; index: number };
  lowerTarget: { type: 'gate'; index: number } | { type: 'hangar'; index: number };
  hitZone?: Phaser.GameObjects.Zone;
}

interface HangarNode {
  index: number;
  category: PolygonCategory;
  x: number;
  y: number;
  bayX: number;
  sprite?: Phaser.GameObjects.Image;
  labelText?: Phaser.GameObjects.Text;
  subText?: Phaser.GameObjects.Text;
  hitZone?: Phaser.GameObjects.Zone;
  shieldFlash: number; // 0..1
  acceptFlash: number; // 0..1
}

interface ActiveGlider {
  id: number;
  spec: GeometrySpec;
  x: number;
  y: number;
  vx: number;
  vy: number;
  visualAngleRad: number;
  mode: 'approaching' | 'landing' | 'bouncing';
  nextNode: { type: 'gate'; index: number } | { type: 'hangar'; index: number };
  targetHangarIndex: number;
  timer: number;
  alpha: number;
  scale: number;
  highlightError: boolean;
}

interface FloatingCallout {
  text: Phaser.GameObjects.Text;
  vy: number;
  life: number;
  maxLife: number;
}

export class AirfieldScene extends Phaser.Scene {
  private audio!: AirfieldAudio;
  private ui!: UIController;

  private screen: ScreenState = 'title';
  private waveConfig: WaveConfig = getWaveConfig(1);
  private waveNumber = 1;
  private score = 0;
  private streak = 0;
  private bestStreak = 0;
  private lives = 5;
  private readonly maxLives = 5;
  private glidersSorted = 0;
  private totalSorted = 0;
  private totalMistakes = 0;

  private boost = 1.0;
  private boostActive = false;
  private parallelScanOn = true;
  private rightSquareOn = true;

  private crosswindActive = false;
  private crosswindTimer = 0;
  private crosswindCooldown = 10;
  private crosswindAngleDeg = 0;
  private windStreakPhase = 0;

  private spawnTimer = 0;
  private spawnCounter = 0;
  private gliderIdSeq = 1;
  private chevronPhase = 0;
  private radarAngle = 0;
  private waveQueue: PolygonCategory[] = [];

  private gates: RunwayGateNode[] = [];
  private hangars: HangarNode[] = [];
  private gliders: ActiveGlider[] = [];
  private callouts: FloatingCallout[] = [];
  private hoveredGliderId: number | null = null;

  // World layers
  private bgImage!: Phaser.GameObjects.Image;
  private runwayGfx!: Phaser.GameObjects.Graphics;
  private hangarGfx!: Phaser.GameObjects.Graphics;
  private gateGfx!: Phaser.GameObjects.Graphics;
  private gliderGfx!: Phaser.GameObjects.Graphics;
  private scannerGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private towerSprite!: Phaser.GameObjects.Image;
  private windsockSprite!: Phaser.GameObjects.Image;
  private gateKeyTexts: Phaser.GameObjects.Text[] = [];

  private resizeHandler?: () => void;

  constructor() {
    super({ key: 'AirfieldScene' });
  }

  setServices(audio: AirfieldAudio, ui: UIController): void {
    this.audio = audio;
    this.ui = ui;
  }

  preload(): void {
    if (!this.textures.exists('airfield_bg')) {
      this.load.image('airfield_bg', 'assets/backgrounds/airfield_bg.png');
    }
    if (!this.textures.exists('control_tower')) {
      this.load.image('control_tower', 'assets/sprites/control_tower.png');
    }
    if (!this.textures.exists('hangar_bay')) {
      this.load.image('hangar_bay', 'assets/sprites/hangar_bay.png');
    }
    if (!this.textures.exists('windsock')) {
      this.load.image('windsock', 'assets/sprites/windsock.png');
    }
  }

  create(): void {
    // Reset per-run state cleanly
    this.gliders = [];
    this.callouts = [];
    this.gateKeyTexts = [];
    this.hoveredGliderId = null;

    // Background image stretched to cover logical world
    this.bgImage = this.add.image(WORLD_W / 2, WORLD_H / 2, 'airfield_bg');
    this.bgImage.setDisplaySize(WORLD_W, WORLD_H);
    this.bgImage.setDepth(0);

    // Layered graphics for crisp vector runways, gates, gliders, and live geometry scanner
    this.runwayGfx = this.add.graphics().setDepth(2);
    this.hangarGfx = this.add.graphics().setDepth(6);
    this.gateGfx = this.add.graphics().setDepth(8);
    this.gliderGfx = this.add.graphics().setDepth(12);
    this.scannerGfx = this.add.graphics().setDepth(15);
    this.fxGfx = this.add.graphics().setDepth(18);

    // Control Tower (upper-left overlooking junction)
    this.towerSprite = this.add.image(255, 182, 'control_tower');
    this.towerSprite.setDisplaySize(136, 136);
    this.towerSprite.setDepth(14);

    // Windsock (lower-left near approach runway)
    this.windsockSprite = this.add.image(205, 520, 'windsock');
    this.windsockSprite.setDisplaySize(102, 102);
    this.windsockSprite.setDepth(14);

    // Build initial wave topology so the title screen sits over a live animated airfield
    this.setupWave(1, true);
    this.spawnDemoGlider();

    // Pointer hover/tap inspection on gliders
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.updateHoveredGlider(worldPt.x, worldPt.y);
    });

    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio?.unlockAndStartBgm();
      if (this.screen !== 'playing') return;
      const worldPt = this.cameras.main.getWorldPoint(pointer.x, pointer.y);
      this.updateHoveredGlider(worldPt.x, worldPt.y);
    });

    // Keyboard bindings
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (this.screen === 'title') {
        if (ev.code === 'Enter' || ev.code === 'Space') {
          this.startGame();
        }
        return;
      }
      if (ev.code === 'Escape' || ev.code === 'KeyP') {
        this.togglePause();
        return;
      }
      if (this.screen === 'wave_clear' && (ev.code === 'Enter' || ev.code === 'Space')) {
        this.nextWave();
        return;
      }
      if (this.screen === 'gameover' && (ev.code === 'Enter' || ev.code === 'KeyR')) {
        this.restartGame();
        return;
      }
      if (this.screen !== 'playing') return;

      if (ev.code === 'Digit1') this.flipGate(0);
      else if (ev.code === 'Digit2') this.flipGate(1);
      else if (ev.code === 'Digit3') this.flipGate(2);
      else if (ev.code === 'ArrowUp' || ev.code === 'KeyW') this.cycleTargetHangar(-1);
      else if (ev.code === 'ArrowDown' || ev.code === 'KeyS') this.cycleTargetHangar(1);
      else if (ev.code === 'Space') {
        ev.preventDefault();
        this.toggleBoost();
      } else if (ev.code === 'KeyR') {
        this.restartGame();
      }
    });

    // Responsive camera framing
    this.layoutCamera();
    this.resizeHandler = () => this.layoutCamera();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.ui?.setMutedVisual(this.audio?.isMuted() ?? false);
    this.ui?.sync(this.getStateSnapshot());
  }

  private layoutCamera(): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const vw = this.scale.width;
    const vh = this.scale.height;
    const zoom = Math.min(vw / WORLD_W, vh / WORLD_H);
    cam.setZoom(zoom);
    cam.centerOn(WORLD_W / 2, WORLD_H / 2);
  }

  // --- Public Control Methods (called by UI and window.game) ---

  startGame(): void {
    this.audio?.unlockAndStartBgm();
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.lives = this.maxLives;
    this.totalSorted = 0;
    this.totalMistakes = 0;
    this.boost = 1.0;
    this.boostActive = false;
    this.screen = 'playing';
    this.ui?.clearFeedbackBanner();
    this.ui?.showStamp('RUNWAYS OPEN — READY');
    this.setupWave(1, false);
    this.ui?.sync(this.getStateSnapshot());
  }

  restartGame(): void {
    this.startGame();
  }

  nextWave(): void {
    this.audio?.unlockAndStartBgm();
    this.screen = 'playing';
    this.boost = Math.min(1.0, this.boost + 0.45);
    this.boostActive = false;
    this.ui?.clearFeedbackBanner();
    this.setupWave(this.waveNumber + 1, false);
    this.ui?.showStamp(`WAVE ${this.waveNumber} • ${this.waveConfig.title.toUpperCase()}`);
    this.ui?.sync(this.getStateSnapshot());
  }

  pause(): void {
    if (this.screen === 'playing') {
      this.screen = 'paused';
      this.ui?.sync(this.getStateSnapshot());
    }
  }

  resume(): void {
    if (this.screen === 'paused') {
      this.screen = 'playing';
      this.ui?.sync(this.getStateSnapshot());
    }
  }

  togglePause(): void {
    if (this.screen === 'playing') this.pause();
    else if (this.screen === 'paused') this.resume();
  }

  toggleParallelScan(): void {
    this.parallelScanOn = !this.parallelScanOn;
    this.audio?.play('scanner', { volume: 0.45 });
    this.ui?.sync(this.getStateSnapshot());
  }

  toggleRightSquare(): void {
    this.rightSquareOn = !this.rightSquareOn;
    this.audio?.play('scanner', { volume: 0.45, rate: 1.15 });
    this.ui?.sync(this.getStateSnapshot());
  }

  toggleBoost(): void {
    if (this.screen !== 'playing') return;
    if (!this.boostActive && this.boost < 0.15) return;
    this.boostActive = !this.boostActive;
    if (this.boostActive) {
      this.audio?.play('boost', { volume: 0.65 });
    }
    this.ui?.sync(this.getStateSnapshot());
  }

  flipGate(index: number): void {
    if (this.screen !== 'playing') return;
    const gate = this.gates[index];
    if (!gate) return;
    gate.state = gate.state === 0 ? 1 : 0;
    this.audio?.play('gate_flip', { jitter: 0.08 });
    this.ui?.sync(this.getStateSnapshot());
  }

  routeToHangar(hangarIndex: number): void {
    if (this.screen !== 'playing') return;
    const count = this.hangars.length;
    if (hangarIndex < 0 || hangarIndex >= count) return;

    if (count === 2) {
      this.gates[0].state = hangarIndex === 0 ? 0 : 1;
    } else if (count === 3) {
      if (hangarIndex === 0) {
        this.gates[0].state = 0;
      } else {
        this.gates[0].state = 1;
        this.gates[1].state = hangarIndex === 1 ? 0 : 1;
      }
    } else if (count === 4) {
      if (hangarIndex < 2) {
        this.gates[0].state = 0;
        this.gates[1].state = hangarIndex === 0 ? 0 : 1;
      } else {
        this.gates[0].state = 1;
        this.gates[2].state = hangarIndex === 2 ? 0 : 1;
      }
    }

    this.audio?.play('gate_flip', { jitter: 0.08 });
    this.ui?.sync(this.getStateSnapshot());
  }

  private getCurrentActiveHangarIndex(): number {
    let curr: { type: 'gate'; index: number } | { type: 'hangar'; index: number } = {
      type: 'gate',
      index: 0,
    };
    let guard = 0;
    while (curr.type === 'gate' && guard < 6) {
      const g = this.gates[curr.index];
      curr = g.state === 0 ? g.upperTarget : g.lowerTarget;
      guard++;
    }
    return curr.type === 'hangar' ? curr.index : 0;
  }

  private cycleTargetHangar(delta: number): void {
    const count = this.hangars.length;
    if (count === 0) return;
    const cur = this.getCurrentActiveHangarIndex();
    const next = (cur + delta + count) % count;
    this.routeToHangar(next);
  }

  // --- Wave & Topology Setup ---

  private setupWave(waveNum: number, isTitleDemo: boolean): void {
    this.waveNumber = waveNum;
    this.waveConfig = getWaveConfig(waveNum);
    this.glidersSorted = 0;
    this.spawnTimer = isTitleDemo ? 0.5 : 0.7;
    this.spawnCounter = 0;
    this.crosswindActive = false;
    this.crosswindTimer = 0;
    this.crosswindAngleDeg = 0;
    this.crosswindCooldown = this.waveConfig.crosswindInterval * 0.65;

    // Clear previous gliders and interactive display objects
    this.gliders = [];
    for (const c of this.callouts) c.text.destroy();
    this.callouts = [];
    for (const t of this.gateKeyTexts) t.destroy();
    this.gateKeyTexts = [];
    for (const g of this.gates) g.hitZone?.destroy();
    for (const h of this.hangars) {
      h.sprite?.destroy();
      h.labelText?.destroy();
      h.subText?.destroy();
      h.hitZone?.destroy();
    }

    // Build balanced wave spawn queue so every active hangar category appears fairly
    this.waveQueue = [];
    const cats = this.waveConfig.hangars;
    for (let i = 0; i < this.waveConfig.targetCount + 6; i++) {
      this.waveQueue.push(cats[i % cats.length]);
    }
    // Deterministic Fisher-Yates shuffle seeded by waveNum
    let seed = waveNum * 9973 + 17;
    const rand = () => {
      seed = (seed * 16807) % 2147483647;
      return (seed - 1) / 2147483646;
    };
    for (let i = this.waveQueue.length - 1; i > 0; i--) {
      const j = Math.floor(rand() * (i + 1));
      const tmp = this.waveQueue[i];
      this.waveQueue[i] = this.waveQueue[j];
      this.waveQueue[j] = tmp;
    }

    // Build hangar nodes based on hangar count (2, 3, or 4)
    const count = cats.length;
    const hangarYs =
      count === 2
        ? [225, 495]
        : count === 3
          ? [172, 360, 548]
          : [148, 289, 431, 572];

    const hangarScale = count === 4 ? 0.34 : count === 3 ? 0.40 : 0.44;

    this.hangars = cats.map((cat, idx) => {
      const y = hangarYs[idx];
      const meta = CATEGORY_META[cat];
      const sprite = this.add.image(HANGAR_X + 26, y, 'hangar_bay');
      sprite.setScale(hangarScale);
      sprite.setDepth(5);

      const labelText = this.add
        .text(HANGAR_X + 32, y - 8, meta.shortName, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: count === 4 ? '15px' : '17px',
          fontStyle: 'bold',
          color: '#1F2933',
          align: 'center',
        })
        .setOrigin(0.5)
        .setDepth(10);

      const subText = this.add
        .text(HANGAR_X + 32, y + 12, meta.summary, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: count === 4 ? '10.5px' : '11.5px',
          color: '#2B3A46',
          align: 'center',
        })
        .setOrigin(0.5)
        .setDepth(10);

      const hitZone = this.add
        .zone(HANGAR_X + 20, y, 220, count === 4 ? 116 : 138)
        .setInteractive({ useHandCursor: true })
        .setDepth(16);
      hitZone.on('pointerdown', () => {
        this.routeToHangar(idx);
      });

      return {
        index: idx,
        category: cat,
        x: HANGAR_X,
        y,
        bayX: HANGAR_BAY_X,
        sprite,
        labelText,
        subText,
        hitZone,
        shieldFlash: 0,
        acceptFlash: 0,
      };
    });

    // Build Runway Gate tree
    this.gates = [];
    if (count === 2) {
      this.gates.push({
        id: 0,
        x: GATE_0_POS.x,
        y: GATE_0_POS.y,
        state: 0,
        upperTarget: { type: 'hangar', index: 0 },
        lowerTarget: { type: 'hangar', index: 1 },
      });
    } else if (count === 3) {
      this.gates.push({
        id: 0,
        x: GATE_0_POS.x,
        y: GATE_0_POS.y,
        state: 0,
        upperTarget: { type: 'hangar', index: 0 },
        lowerTarget: { type: 'gate', index: 1 },
      });
      this.gates.push({
        id: 1,
        x: 700,
        y: 454,
        state: 0,
        upperTarget: { type: 'hangar', index: 1 },
        lowerTarget: { type: 'hangar', index: 2 },
      });
    } else {
      this.gates.push({
        id: 0,
        x: GATE_0_POS.x,
        y: GATE_0_POS.y,
        state: 0,
        upperTarget: { type: 'gate', index: 1 },
        lowerTarget: { type: 'gate', index: 2 },
      });
      this.gates.push({
        id: 1,
        x: 695,
        y: 218,
        state: 0,
        upperTarget: { type: 'hangar', index: 0 },
        lowerTarget: { type: 'hangar', index: 1 },
      });
      this.gates.push({
        id: 2,
        x: 695,
        y: 502,
        state: 0,
        upperTarget: { type: 'hangar', index: 2 },
        lowerTarget: { type: 'hangar', index: 3 },
      });
    }

    // Interactive click zones and number badges for each gate
    this.gates.forEach((gate, idx) => {
      const zone = this.add
        .zone(gate.x, gate.y, 88, 88)
        .setInteractive({ useHandCursor: true })
        .setDepth(17);
      zone.on('pointerdown', () => {
        this.flipGate(idx);
      });
      gate.hitZone = zone;

      const keyLabel = this.add
        .text(gate.x, gate.y + 38, `GATE ${idx + 1}`, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#1F2933',
          backgroundColor: '#F5EFE0',
          padding: { x: 5, y: 2 },
        })
        .setOrigin(0.5)
        .setDepth(11);
      this.gateKeyTexts.push(keyLabel);
    });
  }

  private spawnDemoGlider(): void {
    const spec = generateGeometrySpec('right_triangle', 0);
    this.gliders.push({
      id: this.gliderIdSeq++,
      spec,
      x: 180,
      y: APPROACH_START.y,
      vx: 72,
      vy: 0,
      visualAngleRad: 0,
      mode: 'approaching',
      nextNode: { type: 'gate', index: 0 },
      targetHangarIndex: -1,
      timer: 0,
      alpha: 1,
      scale: 1,
      highlightError: false,
    });
  }

  private spawnNextGlider(): void {
    const cat =
      this.waveQueue.length > 0
        ? this.waveQueue.shift()!
        : this.waveConfig.hangars[this.spawnCounter % this.waveConfig.hangars.length];
    const spec = generateGeometrySpec(cat, this.spawnCounter + this.waveNumber);
    this.spawnCounter++;

    this.gliders.push({
      id: this.gliderIdSeq++,
      spec,
      x: APPROACH_START.x,
      y: APPROACH_START.y,
      vx: this.waveConfig.gliderSpeed,
      vy: 0,
      visualAngleRad: 0,
      mode: 'approaching',
      nextNode: { type: 'gate', index: 0 },
      targetHangarIndex: -1,
      timer: 0,
      alpha: 1,
      scale: 1,
      highlightError: false,
    });
  }

  private getNodePos(node: { type: 'gate'; index: number } | { type: 'hangar'; index: number }): Vec2 {
    if (node.type === 'gate') {
      const g = this.gates[node.index];
      return { x: g.x, y: g.y };
    }
    const h = this.hangars[node.index];
    return { x: h.bayX, y: h.y };
  }

  // --- Deterministic Simulation Step ---

  update(_time: number, deltaMs: number): void {
    const dt = Math.min(0.05, deltaMs / 1000);
    this.stepSimulation(dt);
  }

  sim(seconds: number): void {
    const step = 1 / 60;
    let remaining = Math.max(0, seconds);
    while (remaining > 0.0001) {
      const dt = Math.min(step, remaining);
      this.stepSimulation(dt);
      remaining -= dt;
    }
  }

  private stepSimulation(dt: number): void {
    this.radarAngle += dt * 1.4;
    this.chevronPhase = (this.chevronPhase + dt * 42) % 32;

    // Gentle live demo animation on title screen
    if (this.screen === 'title') {
      this.updateTitleDemo(dt);
      this.renderAll();
      return;
    }

    if (this.screen !== 'playing') {
      this.renderAll();
      return;
    }

    // Scanner Boost meter & time dilation
    if (this.boostActive) {
      this.boost = Math.max(0, this.boost - dt * 0.28);
      if (this.boost <= 0) {
        this.boostActive = false;
      }
    } else {
      this.boost = Math.min(1, this.boost + dt * 0.14);
    }

    const simDt = this.boostActive ? dt * 0.35 : dt;

    // Crosswind event scheduler
    if (this.waveConfig.crosswindEnabled) {
      if (this.crosswindActive) {
        this.crosswindTimer -= dt;
        this.windStreakPhase += dt * 360;
        if (this.crosswindTimer <= 0) {
          this.crosswindActive = false;
          this.crosswindAngleDeg = 0;
          this.crosswindCooldown = this.waveConfig.crosswindInterval;
        }
      } else {
        this.crosswindCooldown -= dt;
        if (this.crosswindCooldown <= 0 && this.gliders.length > 0) {
          this.crosswindActive = true;
          this.crosswindTimer = 5.2;
          this.crosswindAngleDeg = (this.spawnCounter % 2 === 0 ? 1 : -1) * 22;
          this.audio?.play('crosswind', { volume: 0.55 });
        }
      }
    }

    // Windsock flutter animation
    if (this.windsockSprite) {
      const targetRot = this.crosswindActive
        ? Phaser.Math.DegToRad(this.crosswindAngleDeg * 1.3 + Math.sin(this.radarAngle * 10) * 8)
        : Math.sin(this.radarAngle * 2.2) * 0.08;
      this.windsockSprite.rotation = Phaser.Math.Linear(this.windsockSprite.rotation, targetRot, Math.min(1, dt * 6));
    }

    // Glider spawning (cap simultaneous gliders at 3 so screen stays crisp)
    const approachingCount = this.gliders.filter((g) => g.mode === 'approaching').length;
    this.spawnTimer -= simDt;
    if (this.spawnTimer <= 0 && approachingCount < 3) {
      this.spawnNextGlider();
      this.spawnTimer = this.waveConfig.spawnInterval;
    }

    // Decay hangar flashes
    for (const h of this.hangars) {
      if (h.shieldFlash > 0) h.shieldFlash = Math.max(0, h.shieldFlash - dt * 2.2);
      if (h.acceptFlash > 0) h.acceptFlash = Math.max(0, h.acceptFlash - dt * 2.2);
    }

    // Update active gliders
    const speed = this.waveConfig.gliderSpeed;
    for (let i = this.gliders.length - 1; i >= 0; i--) {
      const g = this.gliders[i];

      if (g.mode === 'approaching') {
        const targetPos = this.getNodePos(g.nextNode);
        const dx = targetPos.x - g.x;
        const dy = targetPos.y - g.y;
        const dist = Math.hypot(dx, dy);
        const stepDist = speed * simDt;

        // Smooth heading + crosswind tilt
        const pathAngle = Math.atan2(dy, dx);
        const windTilt = this.crosswindActive ? Phaser.Math.DegToRad(this.crosswindAngleDeg) : 0;
        g.visualAngleRad = Phaser.Math.Angle.RotateTo(g.visualAngleRad, pathAngle + windTilt, dt * 4.5);

        if (dist <= stepDist + 4) {
          g.x = targetPos.x;
          g.y = targetPos.y;
          if (g.nextNode.type === 'gate') {
            const gate = this.gates[g.nextNode.index];
            g.nextNode = gate.state === 0 ? gate.upperTarget : gate.lowerTarget;
          } else {
            this.resolveHangarArrival(g, g.nextNode.index);
          }
        } else {
          g.x += (dx / dist) * stepDist;
          g.y += (dy / dist) * stepDist;
        }
      } else if (g.mode === 'landing') {
        g.timer += dt;
        g.x += 120 * dt;
        g.scale = Math.max(0.25, 1 - g.timer * 1.4);
        g.alpha = Math.max(0, 1 - g.timer * 2.1);
        if (g.timer >= 0.48) {
          this.gliders.splice(i, 1);
        }
      } else if (g.mode === 'bouncing') {
        g.timer += dt;
        g.x += g.vx * dt;
        g.y += g.vy * dt;
        g.visualAngleRad += 4.2 * dt;
        g.alpha = Math.max(0, 1 - g.timer * 0.95);
        if (g.timer >= 1.05) {
          this.gliders.splice(i, 1);
        }
      }
    }

    // Update floating score/feedback callouts
    for (let i = this.callouts.length - 1; i >= 0; i--) {
      const c = this.callouts[i];
      c.life += dt;
      c.text.y += c.vy * dt;
      c.text.alpha = Math.max(0, 1 - c.life / c.maxLife);
      if (c.life >= c.maxLife) {
        c.text.destroy();
        this.callouts.splice(i, 1);
      }
    }

    this.ui?.sync(this.getStateSnapshot());
    this.renderAll();
  }

  private updateTitleDemo(dt: number): void {
    if (this.gliders.length === 0) {
      this.spawnDemoGlider();
    }
    for (let i = this.gliders.length - 1; i >= 0; i--) {
      const g = this.gliders[i];
      const targetPos = this.getNodePos(g.nextNode);
      const dx = targetPos.x - g.x;
      const dy = targetPos.y - g.y;
      const dist = Math.hypot(dx, dy);
      const stepDist = 78 * dt;
      g.visualAngleRad = Math.atan2(dy, dx);
      if (dist <= stepDist + 4) {
        if (g.nextNode.type === 'gate') {
          this.gates[0].state = this.gates[0].state === 0 ? 1 : 0;
          g.nextNode = this.gates[0].state === 0 ? this.gates[0].upperTarget : this.gates[0].lowerTarget;
        } else {
          this.gliders.splice(i, 1);
        }
      } else {
        g.x += (dx / dist) * stepDist;
        g.y += (dy / dist) * stepDist;
      }
    }
  }

  private resolveHangarArrival(glider: ActiveGlider, hangarIndex: number): void {
    const hangar = this.hangars[hangarIndex];
    if (!hangar) return;

    if (glider.spec.category === hangar.category) {
      // Correct sort!
      glider.mode = 'landing';
      glider.timer = 0;
      hangar.acceptFlash = 1.0;

      this.streak += 1;
      if (this.streak > this.bestStreak) this.bestStreak = this.streak;
      const points = 100 * Math.min(5, this.streak);
      this.score += points;
      this.glidersSorted += 1;
      this.totalSorted += 1;

      const meta = CATEGORY_META[glider.spec.category];
      this.audio?.play('stamp', { volume: 0.72, jitter: 0.04 });
      this.ui?.showStamp(`CLEARED • ${meta.shortName}`, false);
      this.spawnFloatingCallout(hangar.bayX - 18, hangar.y - 26, `+${points} STAMPED!`, '#2A9D8F');

      // Check wave clear
      if (this.glidersSorted >= this.waveConfig.targetCount) {
        this.screen = 'wave_clear';
        this.boostActive = false;
        this.crosswindActive = false;
        this.audio?.play('wave_clear', { volume: 0.75 });
        this.ui?.sync(this.getStateSnapshot());
      }
    } else {
      // Misrouted — bounce off hangar shield with educational attribute highlight!
      glider.mode = 'bouncing';
      glider.timer = 0;
      glider.highlightError = true;
      glider.vx = -175;
      glider.vy = hangar.y < WORLD_H / 2 ? -95 : 95;
      hangar.shieldFlash = 1.0;

      this.streak = 0;
      this.lives = Math.max(0, this.lives - 1);
      this.totalMistakes += 1;

      const reason = getMismatchReason(glider.spec.category, hangar.category);
      this.audio?.play('bounce', { volume: 0.75 });
      this.cameras.main.shake(180, 0.0045);
      this.ui?.showStamp(`BOUNCED • ${CATEGORY_META[glider.spec.category].shortName}`, true);
      this.ui?.showFeedbackBanner(reason, 3600);
      this.spawnFloatingCallout(hangar.bayX - 24, hangar.y - 24, 'SHIELD BOUNCE!', '#E85D4A');

      if (this.lives <= 0) {
        this.screen = 'gameover';
        this.boostActive = false;
        this.crosswindActive = false;
        this.audio?.play('gameover', { volume: 0.75 });
        this.ui?.sync(this.getStateSnapshot());
      }
    }
  }

  private spawnFloatingCallout(x: number, y: number, label: string, colorHex: string): void {
    const txt = this.add
      .text(x, y, label, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: colorHex,
        stroke: '#F5EFE0',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(22);
    this.callouts.push({ text: txt, vy: -36, life: 0, maxLife: 1.15 });
  }

  private updateHoveredGlider(wx: number, wy: number): void {
    let bestId: number | null = null;
    let bestDist = 72;
    for (const g of this.gliders) {
      if (g.mode !== 'approaching') continue;
      const d = Math.hypot(g.x - wx, g.y - wy);
      if (d < bestDist) {
        bestDist = d;
        bestId = g.id;
      }
    }
    this.hoveredGliderId = bestId;
  }

  private getInspectedGlider(): ActiveGlider | null {
    if (this.hoveredGliderId !== null) {
      const hovered = this.gliders.find((g) => g.id === this.hoveredGliderId && g.mode === 'approaching');
      if (hovered) return hovered;
    }
    // Default to the frontmost approaching glider (largest X)
    let front: ActiveGlider | null = null;
    for (const g of this.gliders) {
      if (g.mode !== 'approaching') continue;
      if (!front || g.x > front.x) front = g;
    }
    return front;
  }

  // --- Rendering ---

  private renderAll(): void {
    this.renderRunways();
    this.renderHangars();
    this.renderGates();
    this.renderGliders();
    this.renderScannerAndCrosswind();
  }

  private renderRunways(): void {
    const g = this.runwayGfx;
    g.clear();

    // Collect all runway segments
    const segments: Array<{ from: Vec2; to: Vec2; active: boolean }> = [];
    const activeSet = new Set<string>();

    // Determine currently routed path from Gate 0 to active hangar
    activeSet.add('approach');
    let curr: { type: 'gate'; index: number } | { type: 'hangar'; index: number } = {
      type: 'gate',
      index: 0,
    };
    let guard = 0;
    while (curr.type === 'gate' && guard < 6) {
      const gate = this.gates[curr.index];
      const next = gate.state === 0 ? gate.upperTarget : gate.lowerTarget;
      activeSet.add(`g${gate.id}-${gate.state}`);
      curr = next;
      guard++;
    }

    segments.push({ from: APPROACH_START, to: GATE_0_POS, active: true });
    for (const gate of this.gates) {
      segments.push({
        from: { x: gate.x, y: gate.y },
        to: this.getNodePos(gate.upperTarget),
        active: activeSet.has(`g${gate.id}-0`),
      });
      segments.push({
        from: { x: gate.x, y: gate.y },
        to: this.getNodePos(gate.lowerTarget),
        active: activeSet.has(`g${gate.id}-1`),
      });
    }

    // 1. Charcoal outer runway border
    for (const seg of segments) {
      g.lineStyle(54, 0x1f2933, 1);
      g.beginPath();
      g.moveTo(seg.from.x, seg.from.y);
      g.lineTo(seg.to.x, seg.to.y);
      g.strokePath();
    }

    // 2. Sky-blue runway asphalt surface
    for (const seg of segments) {
      g.lineStyle(46, seg.active ? 0x5da9e9 : 0x7cb9e8, seg.active ? 1 : 0.72);
      g.beginPath();
      g.moveTo(seg.from.x, seg.from.y);
      g.lineTo(seg.to.x, seg.to.y);
      g.strokePath();
    }

    // 3. Cream centerline dashes & animated goldenrod chevrons on active route
    for (const seg of segments) {
      const dx = seg.to.x - seg.from.x;
      const dy = seg.to.y - seg.from.y;
      const len = Math.hypot(dx, dy);
      const ux = dx / len;
      const uy = dy / len;
      const nx = -uy;
      const ny = ux;

      // Dashed cream centerline
      g.lineStyle(3, 0xf5efe0, seg.active ? 0.92 : 0.45);
      for (let d = 14; d < len - 14; d += 26) {
        const x1 = seg.from.x + ux * d;
        const y1 = seg.from.y + uy * d;
        const x2 = seg.from.x + ux * Math.min(len - 10, d + 13);
        const y2 = seg.from.y + uy * Math.min(len - 10, d + 13);
        g.beginPath();
        g.moveTo(x1, y1);
        g.lineTo(x2, y2);
        g.strokePath();
      }

      // Active path moving chevrons
      if (seg.active) {
        g.lineStyle(3.5, 0xffe082, 0.95);
        for (let d = this.chevronPhase; d < len - 18; d += 32) {
          const cx = seg.from.x + ux * d;
          const cy = seg.from.y + uy * d;
          g.beginPath();
          g.moveTo(cx - ux * 8 + nx * 9, cy - uy * 8 + ny * 9);
          g.lineTo(cx + ux * 4, cy + uy * 4);
          g.lineTo(cx - ux * 8 - nx * 9, cy - uy * 8 - ny * 9);
          g.strokePath();
        }
      }
    }
  }

  private renderHangars(): void {
    const g = this.hangarGfx;
    g.clear();

    const activeHangarIdx = this.getCurrentActiveHangarIndex();

    for (const h of this.hangars) {
      const meta = CATEGORY_META[h.category];
      const isSelected = h.index === activeHangarIdx;

      // Category nameplate pill over hangar roof
      const pillW = 180;
      const pillH = 46;
      const px = h.x + 32 - pillW / 2;
      const py = h.y - pillH / 2;

      g.fillStyle(0xf5efe0, 0.96);
      g.fillRoundedRect(px, py, pillW, pillH, 8);
      g.lineStyle(isSelected ? 3.5 : 2.5, isSelected ? 0xe85d4a : 0x1f2933, 1);
      g.strokeRoundedRect(px, py, pillW, pillH, 8);

      // Left color accent bar inside nameplate
      g.fillStyle(meta.colorInt, 1);
      g.fillRoundedRect(px + 3, py + 3, 10, pillH - 6, 4);

      // Energy Shield Arc at hangar entrance
      const shieldColor = h.shieldFlash > 0 ? 0xe85d4a : h.acceptFlash > 0 ? 0x2a9d8f : meta.colorInt;
      const shieldAlpha = h.shieldFlash > 0 ? 0.95 : h.acceptFlash > 0 ? 0.9 : isSelected ? 0.85 : 0.45;
      const shieldWidth = h.shieldFlash > 0 ? 7 : isSelected ? 4.5 : 3;

      g.lineStyle(shieldWidth, shieldColor, shieldAlpha);
      g.beginPath();
      g.arc(h.bayX + 18, h.y, 44, Phaser.Math.DegToRad(128), Phaser.Math.DegToRad(232), false);
      g.strokePath();

      if (h.shieldFlash > 0) {
        g.lineStyle(12 * h.shieldFlash, 0xff8a7a, h.shieldFlash * 0.45);
        g.beginPath();
        g.arc(h.bayX + 18, h.y, 48 + (1 - h.shieldFlash) * 14, Phaser.Math.DegToRad(122), Phaser.Math.DegToRad(238), false);
        g.strokePath();
      }
      if (h.acceptFlash > 0) {
        g.lineStyle(10 * h.acceptFlash, 0x72efdd, h.acceptFlash * 0.5);
        g.beginPath();
        g.arc(h.bayX + 18, h.y, 48 + (1 - h.acceptFlash) * 16, Phaser.Math.DegToRad(122), Phaser.Math.DegToRad(238), false);
        g.strokePath();
      }
    }
  }

  private renderGates(): void {
    const g = this.gateGfx;
    g.clear();

    for (const gate of this.gates) {
      const target = gate.state === 0 ? gate.upperTarget : gate.lowerTarget;
      const tPos = this.getNodePos(target);
      const angle = Math.atan2(tPos.y - gate.y, tPos.x - gate.x);

      // Outer circular turntable pad
      g.fillStyle(0xf5efe0, 1);
      g.fillCircle(gate.x, gate.y, 26);
      g.lineStyle(3.5, 0x1f2933, 1);
      g.strokeCircle(gate.x, gate.y, 26);

      // Inner accent ring
      g.lineStyle(2, 0x2a9d8f, 0.7);
      g.strokeCircle(gate.x, gate.y, 19);

      // Directional switch pointer arrow
      const tipX = gate.x + Math.cos(angle) * 20;
      const tipY = gate.y + Math.sin(angle) * 20;
      const leftX = gate.x + Math.cos(angle + 2.35) * 13;
      const leftY = gate.y + Math.sin(angle + 2.35) * 13;
      const rightX = gate.x + Math.cos(angle - 2.35) * 13;
      const rightY = gate.y + Math.sin(angle - 2.35) * 13;

      g.fillStyle(0xe85d4a, 1);
      g.beginPath();
      g.moveTo(tipX, tipY);
      g.lineTo(leftX, leftY);
      g.lineTo(rightX, rightY);
      g.closePath();
      g.fillPath();
      g.lineStyle(2, 0x1f2933, 1);
      g.strokePath();

      // Center rivet
      g.fillStyle(0x1f2933, 1);
      g.fillCircle(gate.x, gate.y, 4);
    }
  }

  private renderGliders(): void {
    const g = this.gliderGfx;
    g.clear();

    for (const glider of this.gliders) {
      const meta = CATEGORY_META[glider.spec.category];
      const cos = Math.cos(glider.visualAngleRad);
      const sin = Math.sin(glider.visualAngleRad);
      const sc = glider.scale;

      const toWorld = (pt: Vec2, ox = 0, oy = 0): Vec2 => ({
        x: glider.x + (pt.x * cos - pt.y * sin) * sc + ox,
        y: glider.y + (pt.x * sin + pt.y * cos) * sc + oy,
      });

      const worldVerts = glider.spec.vertices.map((v) => toWorld(v));
      const shadowVerts = glider.spec.vertices.map((v) => toWorld(v, 5, 7));

      // 1. Soft tarmac drop shadow
      g.fillStyle(0x1f2933, 0.22 * glider.alpha);
      g.beginPath();
      shadowVerts.forEach((v, idx) => (idx === 0 ? g.moveTo(v.x, v.y) : g.lineTo(v.x, v.y)));
      g.closePath();
      g.fillPath();

      // 2. Exact geometric wing polygon fill
      const wingFill = glider.highlightError ? 0xe85d4a : 0xf5efe0;
      g.fillStyle(wingFill, glider.alpha);
      g.beginPath();
      worldVerts.forEach((v, idx) => (idx === 0 ? g.moveTo(v.x, v.y) : g.lineTo(v.x, v.y)));
      g.closePath();
      g.fillPath();

      // 3. Subtle mid-century accent stripe across wing center
      const nose = toWorld({ x: 24, y: 0 });
      const tail = toWorld({ x: -24, y: 0 });
      g.lineStyle(6 * sc, meta.colorInt, 0.35 * glider.alpha);
      g.beginPath();
      g.moveTo(tail.x, tail.y);
      g.lineTo(nose.x, nose.y);
      g.strokePath();

      // 4. Crisp charcoal polygon wing outline
      g.lineStyle(3.2 * sc, 0x1f2933, glider.alpha);
      g.beginPath();
      worldVerts.forEach((v, idx) => (idx === 0 ? g.moveTo(v.x, v.y) : g.lineTo(v.x, v.y)));
      g.closePath();
      g.strokePath();

      // 5. Sleek mid-century fuselage & cockpit canopy
      const fuseNose = toWorld({ x: 18, y: 0 });
      const fuseTail = toWorld({ x: -20, y: 0 });
      g.lineStyle(5 * sc, 0x1f2933, glider.alpha);
      g.beginPath();
      g.moveTo(fuseTail.x, fuseTail.y);
      g.lineTo(fuseNose.x, fuseNose.y);
      g.strokePath();

      const cockpit = toWorld({ x: 4, y: 0 });
      g.fillStyle(0x5da9e9, glider.alpha);
      g.fillCircle(cockpit.x, cockpit.y, 5.5 * sc);
      g.lineStyle(1.8 * sc, 0x1f2933, glider.alpha);
      g.strokeCircle(cockpit.x, cockpit.y, 5.5 * sc);
    }
  }

  private renderScannerAndCrosswind(): void {
    const s = this.scannerGfx;
    const fx = this.fxGfx;
    s.clear();
    fx.clear();

    // Control tower radar sweep line
    const tx = this.towerSprite.x;
    const ty = this.towerSprite.y;
    s.lineStyle(2.5, 0x2a9d8f, 0.45);
    s.beginPath();
    s.moveTo(tx, ty);
    s.lineTo(tx + Math.cos(this.radarAngle) * 56, ty + Math.sin(this.radarAngle) * 56);
    s.strokePath();

    // Scanner Boost slow-mo tint ring around tower
    if (this.boostActive) {
      fx.lineStyle(4, 0x5da9e9, 0.35);
      fx.strokeRect(4, 4, WORLD_W - 8, WORLD_H - 8);
    }

    // Live Parallel-Line Scanner & Right-Angle Square on inspected glider
    const inspected = this.getInspectedGlider();
    if (inspected && (this.parallelScanOn || this.rightSquareOn)) {
      const cos = Math.cos(inspected.visualAngleRad);
      const sin = Math.sin(inspected.visualAngleRad);
      const sc = inspected.scale;
      const toW = (pt: Vec2): Vec2 => ({
        x: inspected.x + (pt.x * cos - pt.y * sin) * sc,
        y: inspected.y + (pt.x * sin + pt.y * cos) * sc,
      });
      const verts = inspected.spec.vertices.map(toW);
      const n = verts.length;

      // Translucent scanner beam from Control Tower to inspected glider
      const dx = inspected.x - tx;
      const dy = inspected.y - ty;
      const dist = Math.hypot(dx, dy) || 1;
      const nx = -dy / dist;
      const ny = dx / dist;
      s.fillStyle(this.boostActive ? 0xe9b44c : 0x5da9e9, 0.14);
      s.beginPath();
      s.moveTo(tx, ty);
      s.lineTo(inspected.x + nx * 42, inspected.y + ny * 42);
      s.lineTo(inspected.x - nx * 42, inspected.y - ny * 42);
      s.closePath();
      s.fillPath();

      // Inspection reticle ring around glider
      s.lineStyle(2, this.boostActive ? 0xe9b44c : 0x2a9d8f, 0.72);
      s.strokeCircle(inspected.x, inspected.y, 49);

      // A) Live Parallel-Line Scanner
      if (this.parallelScanOn) {
        const pairColors = [0x00b4d8, 0xe85d4a];
        inspected.spec.parallelPairs.forEach((pair, pIdx) => {
          const color = pairColors[pIdx % pairColors.length];
          for (const edgeIdx of pair) {
            const a = verts[edgeIdx];
            const b = verts[(edgeIdx + 1) % n];
            // Highlight parallel edge
            s.lineStyle(5, color, 0.95);
            s.beginPath();
            s.moveTo(a.x, a.y);
            s.lineTo(b.x, b.y);
            s.strokePath();

            // Draw matching parallel arrow chevrons (> for pair 0, >> for pair 1)
            const ex = b.x - a.x;
            const ey = b.y - a.y;
            const elen = Math.hypot(ex, ey) || 1;
            let ux = ex / elen;
            let uy = ey / elen;
            // Canonical direction so both parallel edges point the same way
            if (ux < -0.01 || (Math.abs(ux) <= 0.01 && uy < 0)) {
              ux = -ux;
              uy = -uy;
            }
            const enx = -uy;
            const eny = ux;
            const mx = (a.x + b.x) * 0.5;
            const my = (a.y + b.y) * 0.5;

            const offsets = pIdx === 0 ? [0] : [-4, 4];
            s.lineStyle(2.5, 0x1f2933, 1);
            for (const off of offsets) {
              const cx = mx + ux * off;
              const cy = my + uy * off;
              s.beginPath();
              s.moveTo(cx - ux * 5 + enx * 6, cy - uy * 5 + eny * 6);
              s.lineTo(cx + ux * 4, cy + uy * 4);
              s.lineTo(cx - ux * 5 - enx * 6, cy - uy * 5 - eny * 6);
              s.strokePath();
            }
          }
        });

        // If all 4 sides are equal (Rhombus), draw crisp equal-side tick marks so it stands out from Parallelogram!
        if (inspected.spec.equalSideGroups.some((grp) => grp.length === 4)) {
          s.lineStyle(2.5, 0x9b5de5, 1);
          for (let e = 0; e < n; e++) {
            const a = verts[e];
            const b = verts[(e + 1) % n];
            const ex = b.x - a.x;
            const ey = b.y - a.y;
            const elen = Math.hypot(ex, ey) || 1;
            const enx = -ey / elen;
            const eny = ex / elen;
            const mx = a.x + ex * 0.32;
            const my = a.y + ey * 0.32;
            s.beginPath();
            s.moveTo(mx - enx * 6, my - eny * 6);
            s.lineTo(mx + enx * 6, my + eny * 6);
            s.strokePath();
          }
        }
      }

      // B) Live Right-Angle Square & Angle Arcs
      if (this.rightSquareOn) {
        for (let i = 0; i < n; i++) {
          const prev = verts[(i - 1 + n) % n];
          const curr = verts[i];
          const next = verts[(i + 1) % n];
          const ax = prev.x - curr.x;
          const ay = prev.y - curr.y;
          const bx = next.x - curr.x;
          const by = next.y - curr.y;
          const magA = Math.hypot(ax, ay) || 1;
          const magB = Math.hypot(bx, by) || 1;
          const uax = ax / magA;
          const uay = ay / magA;
          const ubx = bx / magB;
          const uby = by / magB;

          const deg = inspected.spec.anglesDeg[i];
          if (Math.abs(deg - 90) <= 1.2) {
            // Crisp goldenrod 90° Right-Angle Square!
            const sz = 12;
            const p1 = { x: curr.x + uax * sz, y: curr.y + uay * sz };
            const p2 = { x: curr.x + (uax + ubx) * sz, y: curr.y + (uay + uby) * sz };
            const p3 = { x: curr.x + ubx * sz, y: curr.y + uby * sz };
            s.fillStyle(0xe9b44c, 0.55);
            s.beginPath();
            s.moveTo(curr.x, curr.y);
            s.lineTo(p1.x, p1.y);
            s.lineTo(p2.x, p2.y);
            s.lineTo(p3.x, p3.y);
            s.closePath();
            s.fillPath();

            s.lineStyle(2.5, 0x1f2933, 1);
            s.beginPath();
            s.moveTo(p1.x, p1.y);
            s.lineTo(p2.x, p2.y);
            s.lineTo(p3.x, p3.y);
            s.strokePath();
          } else if (deg > 96) {
            // Obtuse angle highlight (>90°) in coral
            const r = 13;
            const a1 = Math.atan2(uay, uax);
            const a2 = Math.atan2(uby, ubx);
            let diff = Phaser.Math.Angle.Wrap(a2 - a1);
            s.lineStyle(3, 0xe85d4a, 0.95);
            s.beginPath();
            s.arc(curr.x, curr.y, r, a1, a1 + diff, diff < 0);
            s.strokePath();
          } else if (n === 3) {
            // Acute angle arc on triangles in teal
            const r = 11;
            const a1 = Math.atan2(uay, uax);
            const a2 = Math.atan2(uby, ubx);
            let diff = Phaser.Math.Angle.Wrap(a2 - a1);
            s.lineStyle(2.5, 0x2a9d8f, 0.85);
            s.beginPath();
            s.arc(curr.x, curr.y, r, a1, a1 + diff, diff < 0);
            s.strokePath();
          }
        }
      }
    }

    // Crosswind visual wind streaks sweeping across airfield
    if (this.crosswindActive) {
      fx.lineStyle(2.5, 0xf5efe0, 0.55);
      const dir = this.crosswindAngleDeg >= 0 ? 1 : -1;
      for (let i = 0; i < 8; i++) {
        const yBase = 110 + i * 74;
        const xStart = ((this.windStreakPhase + i * 190) % (WORLD_W + 240)) - 120;
        fx.beginPath();
        fx.moveTo(xStart, yBase);
        fx.lineTo(xStart + 115, yBase + dir * 24);
        fx.strokePath();
      }
    }
  }

  getStateSnapshot(): GameStateSnapshot {
    const inspected = this.getInspectedGlider();
    return {
      screen: this.screen,
      score: this.score,
      streak: this.streak,
      bestStreak: this.bestStreak,
      lives: this.lives,
      maxLives: this.maxLives,
      wave: this.waveNumber,
      glidersSorted: this.glidersSorted,
      waveTarget: this.waveConfig.targetCount,
      totalSorted: this.totalSorted,
      totalMistakes: this.totalMistakes,
      boost: this.boost,
      boostActive: this.boostActive,
      parallelScanOn: this.parallelScanOn,
      rightSquareOn: this.rightSquareOn,
      crosswindActive: this.crosswindActive,
      crosswindAngleDeg: this.crosswindAngleDeg,
      gates: this.gates.map((g) => g.state),
      hangars: this.hangars.map((h) => h.category),
      activeGliders: this.gliders.length,
      player: {
        x: this.towerSprite ? this.towerSprite.x : 255,
        y: this.towerSprite ? this.towerSprite.y : 182,
        inspectedCategory: inspected ? inspected.spec.category : null,
      },
    };
  }
}
