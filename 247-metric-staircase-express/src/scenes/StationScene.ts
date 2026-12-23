import Phaser from 'phaser';
import {
  BATCHES,
  METRIC_STEPS,
  buildResyncPrompt,
  decimalsEqual,
  formatDecimal,
  getBaseUnitName,
  getUnitSymbol,
  scrambleDecimal,
  shiftDecimal,
} from '../metricData';
import { stationAudio } from '../audio';
import { gameEvents } from '../events';
import { DecimalValue, MetricProblem, UnitCategory } from '../types';

const WORLD_W = 1280;
const WORLD_H = 720;

interface TierLayout {
  index: number;
  x: number; // center x
  y: number; // top surface y
  left: number;
  right: number;
  width: number;
}

interface DroneEntity {
  sprite: Phaser.GameObjects.Sprite;
  baseX: number;
  baseY: number;
  ampX: number;
  ampY: number;
  phase: number;
  speed: number;
  zapCooldown: number;
  chargeTime: number;
  facingRight: boolean;
}

interface FloatingBadge {
  container: Phaser.GameObjects.Container;
  life: number;
  maxLife: number;
  vy: number;
}

interface TubePulse {
  x: number;
  speed: number;
  color: number;
}

interface AnimMeta {
  origin: [number, number];
  cycleSeconds?: number;
  strideHeights?: number;
}

export class StationScene extends Phaser.Scene {
  private tiers: TierLayout[] = [];
  private animMeta: Record<string, AnimMeta> = {};

  // Visual layers
  private bgImage!: Phaser.GameObjects.Image;
  private tubeGfx!: Phaser.GameObjects.Graphics;
  private escalatorGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private scannerContainer!: Phaser.GameObjects.Container;
  private scannerLaser!: Phaser.GameObjects.Rectangle;
  private scannerLabel!: Phaser.GameObjects.Text;
  private scannerSubLabel!: Phaser.GameObjects.Text;
  private startMarker!: Phaser.GameObjects.Container;

  // Step labels updated per unit category
  private stepUnitTexts: Phaser.GameObjects.Text[] = [];
  private stepGlowRects: Phaser.GameObjects.Rectangle[] = [];

  // Entities
  private courier!: Phaser.GameObjects.Sprite;
  private parcelContainer!: Phaser.GameObjects.Container;
  private parcelSprite!: Phaser.GameObjects.Image;
  private parcelTagBg!: Phaser.GameObjects.Graphics;
  private parcelTagText!: Phaser.GameObjects.Text;
  private parcelSubText!: Phaser.GameObjects.Text;

  private powerupContainer!: Phaser.GameObjects.Container;
  private powerupSprite!: Phaser.GameObjects.Image;
  private powerupActive = false;
  private powerupTier = -1;
  private powerupSpawnTimer = 9;

  private drones: DroneEntity[] = [];
  private floatingBadges: FloatingBadge[] = [];
  private tubePulses: TubePulse[] = [];

  // Simulation state
  public screen: 'title' | 'playing' | 'summary' | 'gameover' = 'title';
  public score = 0;
  public highScore = 0;
  public batchIndex = 0;
  public parcelIndex = 0;
  public streak = 0;
  public autoScanners = 1; // start with 1 auto-scanner so players can experience it early

  private batchAttempts = 0;
  private batchClears = 0;

  // Courier continuous position in tier space [0..6]
  private courierPos = 3.0;
  private currentTier = 3;
  private targetWalkTier: number | null = null;
  private facingRight = true;
  private currentAnim = '';
  private interactTimer = 0;
  private isPausedSim = false;
  private resyncOpen = false;
  private parcelAnimating = false;
  private escalatorScroll = 0;
  private sceneTime = 0;

  // Active parcel state
  private activeProblem!: MetricProblem;
  private parcelTier = 3;
  private parcelValue: DecimalValue = { mantissa: 1, exp: 0 };
  private glitchedValue: DecimalValue | null = null;
  private carrying = false;
  private glitchImmunity = 0;

  // Input
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keys!: {
    A: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
    W: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    SPACE: Phaser.Input.Keyboard.Key;
    ENTER: Phaser.Input.Keyboard.Key;
    F: Phaser.Input.Keyboard.Key;
    E: Phaser.Input.Keyboard.Key;
  };
  private gamepadActionLatch = false;

  // Callbacks
  private onPersistScore?: (score: number) => void;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'StationScene' });
  }

  public setHighScore(hs: number, persistCb: (score: number) => void): void {
    this.highScore = hs;
    this.onPersistScore = persistCb;
  }

  preload(): void {
    this.load.image('station_bg', 'assets/backgrounds/station_bg.png');
    this.load.image('parcel', 'assets/sprites/parcel.png');
    this.load.image('auto_scanner', 'assets/sprites/auto_scanner.png');
    this.load.image('courier_fallback', 'assets/courier_idle.png');
    this.load.image('drone_fallback', 'assets/drone_idle.png');

    this.load.pack('courier_idle_pack', 'assets/courier_idle/pack.json');
    this.load.pack('courier_run_pack', 'assets/courier_run/pack.json');
    this.load.pack('courier_interact_pack', 'assets/courier_interact/pack.json');
    this.load.pack('drone_hover_pack', 'assets/drone_hover/pack.json');
  }

  create(): void {
    // Reset per-run flags & counters cleanly for scene.restart()
    this.screen = 'title';
    this.score = 0;
    this.streak = 0;
    this.autoScanners = 1;
    this.batchAttempts = 0;
    this.batchClears = 0;
    this.carrying = false;
    this.glitchedValue = null;
    this.isPausedSim = false;
    this.resyncOpen = false;
    this.parcelAnimating = false;
    this.floatingBadges = [];
    this.drones = [];
    this.stepUnitTexts = [];
    this.stepGlowRects = [];
    this.tiers = [];

    this.readAnimMetadata();
    this.buildTierGeometry();
    this.buildBackground();
    this.buildPneumaticTubes();
    this.buildStaircasePlatforms();
    this.buildCustomsScanner();
    this.buildCourier();
    this.buildParcel();
    this.buildPowerup();
    this.setupInput();

    // Seed tube pulses
    this.tubePulses = [
      { x: 140, speed: 150, color: 0x47e8ff },
      { x: 520, speed: 185, color: 0x45e8b0 },
      { x: 920, speed: 165, color: 0xffc44d },
    ];

    // Load first batch visually in background for live title screen
    this.batchIndex = 0;
    this.parcelIndex = 0;
    this.loadProblemVisual(BATCHES[0].problems[0], false);
    this.spawnDronesForBatch(BATCHES[0]);

    // Responsive layout
    this.layoutScene(this.scale.width, this.scale.height);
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

    this.emitHud();
    gameEvents.emit('ready');
  }

  private readAnimMetadata(): void {
    const keys = ['courier_idle', 'courier_run', 'courier_interact', 'drone_hover'];
    for (const k of keys) {
      const json = this.cache.json.get(`${k}__anims`);
      if (json && Array.isArray(json.origin)) {
        this.animMeta[k] = {
          origin: [json.origin[0], json.origin[1]],
          cycleSeconds: typeof json.cycleSeconds === 'number' ? json.cycleSeconds : undefined,
          strideHeights: typeof json.strideHeights === 'number' ? json.strideHeights : undefined,
        };
      } else {
        this.animMeta[k] = {
          origin: k === 'drone_hover' ? [0.5, 0.5] : [0.5, 0.98],
        };
      }
    }
  }

  private buildTierGeometry(): void {
    const startX = 128;
    const stepDx = 170.66;
    const startY = 264;
    const stepDy = 56;
    const platW = 126;

    for (let i = 0; i < 7; i++) {
      const cx = Math.round(startX + i * stepDx);
      const y = startY + i * stepDy;
      this.tiers.push({
        index: i,
        x: cx,
        y,
        left: cx - platW / 2,
        right: cx + platW / 2,
        width: platW,
      });
    }
  }

  private buildBackground(): void {
    this.bgImage = this.add.image(WORLD_W / 2, WORLD_H / 2, 'station_bg').setDepth(0);
    // Subtle dark atmospheric tint so neon staircase & parcels pop with high contrast
    this.bgImage.setTint(0x9bb7cc);
  }

  private buildPneumaticTubes(): void {
    this.tubeGfx = this.add.graphics().setDepth(2);
    this.escalatorGfx = this.add.graphics().setDepth(3);
    this.fxGfx = this.add.graphics().setDepth(18);
  }

  private buildStaircasePlatforms(): void {
    for (let i = 0; i < METRIC_STEPS.length; i++) {
      const step = METRIC_STEPS[i];
      const t = this.tiers[i];

      // Pillar support column down to floor
      const pillarH = WORLD_H - t.y + 40;
      const pillar = this.add
        .rectangle(t.x, t.y + pillarH / 2 + 12, t.width - 28, pillarH, 0x0b1728, 0.78)
        .setDepth(4);
      pillar.setStrokeStyle(1, step.accentHex, 0.22);

      // Main platform body
      const deck = this.add
        .rectangle(t.x, t.y + 20, t.width, 40, 0x10233a, 0.96)
        .setDepth(5);
      deck.setStrokeStyle(2, step.accentHex, 0.65);

      // Top glowing neon rail
      const rail = this.add
        .rectangle(t.x, t.y + 2, t.width - 4, 5, step.accentHex, 0.95)
        .setDepth(6);
      this.stepGlowRects.push(rail);

      // Step symbol badge (k, h, da, base, d, c, m)
      const symText = this.add
        .text(t.x, t.y + 16, step.symbol, {
          fontFamily: '"Space Mono", monospace',
          fontSize: step.symbol === 'base' ? '15px' : '18px',
          fontStyle: 'bold',
          color: step.accentCss,
        })
        .setOrigin(0.5, 0.5)
        .setDepth(7);
      symText.setShadow(0, 0, step.accentCss, 6, false, true);

      // Prefix + active unit label directly under symbol
      const unitText = this.add
        .text(t.x, t.y + 32, step.prefix, {
          fontFamily: '"Chakra Petch", sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#cbe8f8',
        })
        .setOrigin(0.5, 0.5)
        .setDepth(7);
      this.stepUnitTexts.push(unitText);

      // Interactive click/tap zone covering platform + airspace above it
      const hitZone = this.add
        .zone(t.x, t.y - 36, t.width + 26, 136)
        .setInteractive({ useHandCursor: true })
        .setDepth(19);
      hitZone.on('pointerdown', () => {
        if (this.screen !== 'playing' || this.resyncOpen || this.parcelAnimating) return;
        stationAudio.unlockAndStartBgm();
        this.handleTierTap(i);
      });
    }

    // Subtle x10 / ÷10 educational direction guides along the staircase
    const guideDown = this.add
      .text(850, 224, 'DOWN STEP = ×10  ↘', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#47e8ff',
        backgroundColor: 'rgba(8, 20, 36, 0.82)',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(6);
    guideDown.setAlpha(0.92);

    const guideUp = this.add
      .text(430, 622, '↖  UP STEP = ÷10', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ffc44d',
        backgroundColor: 'rgba(8, 20, 36, 0.82)',
        padding: { x: 10, y: 4 },
      })
      .setOrigin(0.5)
      .setDepth(6);
    guideUp.setAlpha(0.92);
  }

  private buildCustomsScanner(): void {
    this.scannerContainer = this.add.container(0, 0).setDepth(8);

    // Scanner arch frame
    const leftPost = this.add.rectangle(-46, -54, 8, 108, 0x16324d, 0.95);
    leftPost.setStrokeStyle(1.5, 0x4df5a7, 0.85);
    const rightPost = this.add.rectangle(46, -54, 8, 108, 0x16324d, 0.95);
    rightPost.setStrokeStyle(1.5, 0x4df5a7, 0.85);
    const topBar = this.add.rectangle(0, -108, 108, 24, 0x0c2238, 0.96);
    topBar.setStrokeStyle(2, 0x4df5a7, 0.95);

    // Translucent scanner field
    const field = this.add.rectangle(0, -52, 84, 96, 0x4df5a7, 0.11);

    // Animated laser sweep line
    this.scannerLaser = this.add.rectangle(0, -52, 84, 3, 0x4df5a7, 0.9);

    this.scannerLabel = this.add
      .text(0, -108, 'TARGET: mm', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#8effc8',
      })
      .setOrigin(0.5);

    this.scannerSubLabel = this.add
      .text(0, -130, 'CUSTOMS SCANNER', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#4df5a7',
        backgroundColor: 'rgba(6, 18, 32, 0.85)',
        padding: { x: 6, y: 2 },
      })
      .setOrigin(0.5);

    this.scannerContainer.add([
      field,
      this.scannerLaser,
      leftPost,
      rightPost,
      topBar,
      this.scannerLabel,
      this.scannerSubLabel,
    ]);

    // Subtle start-tier drop indicator
    this.startMarker = this.add.container(0, 0).setDepth(7);
    const dropRing = this.add.rectangle(0, -4, 72, 6, 0x47e8ff, 0.7);
    const dropText = this.add
      .text(0, -124, 'DROP TUBE', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#7ceeff',
        backgroundColor: 'rgba(6, 18, 32, 0.78)',
        padding: { x: 5, y: 2 },
      })
      .setOrigin(0.5);
    this.startMarker.add([dropRing, dropText]);
  }

  private buildCourier(): void {
    const hasIdle = this.anims.exists('courier_idle');
    const startTex = hasIdle ? 'courier_idle__f000' : 'courier_fallback';
    const pt = this.getWorldPointForPos(this.courierPos);

    this.courier = this.add.sprite(pt.x, pt.y, startTex).setDepth(12);
    this.playCourierAnim('courier_idle');
  }

  private playCourierAnim(animKey: string, speedScale = 1): void {
    if (this.currentAnim === animKey) {
      if (this.courier.anims.isPlaying) {
        this.courier.anims.timeScale = speedScale;
      }
      return;
    }
    this.currentAnim = animKey;
    const meta = this.animMeta[animKey];
    if (meta) {
      this.courier.setOrigin(meta.origin[0], meta.origin[1]);
    } else {
      this.courier.setOrigin(0.5, 0.98);
    }
    this.courier.setScale(1);

    if (this.anims.exists(animKey)) {
      this.courier.play(animKey, true);
      this.courier.anims.timeScale = speedScale;
    }
  }

  private buildParcel(): void {
    this.parcelContainer = this.add.container(0, 0).setDepth(13);
    this.parcelSprite = this.add.image(0, -18, 'parcel').setScale(0.2);

    this.parcelTagBg = this.add.graphics();
    this.parcelTagText = this.add
      .text(0, -56, '4.5 m', {
        fontFamily: '"Space Mono", monospace',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.parcelSubText = this.add
      .text(0, -76, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#47e8ff',
      })
      .setOrigin(0.5);

    this.parcelContainer.add([
      this.parcelSprite,
      this.parcelTagBg,
      this.parcelTagText,
      this.parcelSubText,
    ]);
  }

  private buildPowerup(): void {
    this.powerupContainer = this.add.container(0, 0).setDepth(11).setVisible(false);
    const halo = this.add.circle(0, -32, 26, 0xffc44d, 0.16);
    halo.setStrokeStyle(2, 0x47e8ff, 0.7);
    this.powerupSprite = this.add.image(0, -32, 'auto_scanner').setScale(0.18);
    const label = this.add
      .text(0, -64, 'AUTO-SCAN', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '10px',
        fontStyle: 'bold',
        color: '#ffd670',
        backgroundColor: 'rgba(8, 18, 32, 0.86)',
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5);
    this.powerupContainer.add([halo, this.powerupSprite, label]);
  }

  private setupInput(): void {
    if (!this.input.keyboard) return;
    this.cursors = this.input.keyboard.createCursorKeys();
    this.keys = {
      A: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
      D: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      W: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
      S: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
      SPACE: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
      ENTER: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
      F: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.F),
      E: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
    };

    this.input.keyboard.on('keydown-SPACE', () => {
      if (this.screen === 'playing') this.triggerPrimaryAction();
    });
    this.input.keyboard.on('keydown-ENTER', () => {
      if (this.screen === 'playing') this.triggerPrimaryAction();
    });
    this.input.keyboard.on('keydown-F', () => {
      if (this.screen === 'playing' && this.carrying && this.glitchedValue && !this.resyncOpen) {
        this.openResyncPrompt();
      }
    });
    this.input.keyboard.on('keydown-E', () => {
      if (this.screen === 'playing') this.triggerAutoScan();
    });
  }

  private layoutScene(viewW: number, viewH: number): void {
    if (!this.cameras || !this.cameras.main) return;
    const cam = this.cameras.main;
    const zoom = Math.min(viewW / WORLD_W, viewH / WORLD_H);
    cam.setZoom(zoom);
    cam.centerOn(WORLD_W / 2, WORLD_H / 2);

    // Ensure background fills the entire viewport with no letterbox bars
    const visibleW = viewW / zoom;
    const visibleH = viewH / zoom;
    const bgScale = Math.max(visibleW / this.bgImage.width, visibleH / this.bgImage.height) * 1.04;
    this.bgImage.setScale(bgScale);
    this.bgImage.setPosition(WORLD_W / 2, WORLD_H / 2);
  }

  // ---- Public Game Flow Controls ----

  public startNewGame(): void {
    stationAudio.unlockAndStartBgm();
    stationAudio.play('click');
    this.score = 0;
    this.streak = 0;
    this.batchIndex = 0;
    this.autoScanners = 1;
    this.startBatch(0);
  }

  public startNextBatch(): void {
    stationAudio.unlockAndStartBgm();
    stationAudio.play('click');
    if (this.batchIndex + 1 < BATCHES.length) {
      this.batchIndex += 1;
      this.autoScanners = Math.min(2, this.autoScanners + 1);
      this.startBatch(this.batchIndex);
    } else {
      // Restart full loop from Batch 1
      this.score = 0;
      this.streak = 0;
      this.batchIndex = 0;
      this.autoScanners = 1;
      this.startBatch(0);
    }
  }

  private startBatch(idx: number): void {
    const batch = BATCHES[idx];
    this.screen = 'playing';
    this.parcelIndex = 0;
    this.batchAttempts = 0;
    this.batchClears = 0;
    this.resyncOpen = false;
    this.parcelAnimating = false;
    this.powerupActive = false;
    this.powerupContainer.setVisible(false);
    this.powerupSpawnTimer = 8;

    gameEvents.emit('resyncClose');
    this.spawnDronesForBatch(batch);
    this.loadProblemVisual(batch.problems[0], true);
    this.emitHud();
    this.emitFeedback(`Batch ${batch.id}: ${batch.name} — ${batch.subtitle}`, 'info');
  }

  private spawnDronesForBatch(batch: typeof BATCHES[number]): void {
    for (const d of this.drones) {
      d.sprite.destroy();
    }
    this.drones = [];

    const hasAnim = this.anims.exists('drone_hover');
    const tex = hasAnim ? 'drone_hover__f000' : 'drone_fallback';
    const meta = this.animMeta['drone_hover'];

    for (let i = 0; i < batch.droneCount; i++) {
      // Spread drones across different staircase corridors
      const laneTier = Math.min(5, Math.max(1, 1 + Math.round(((i + 0.5) / batch.droneCount) * 4.5)));
      const t = this.tiers[laneTier];
      const sp = this.add.sprite(t.x, t.y - 105, tex).setDepth(14);
      sp.setOrigin(meta ? meta.origin[0] : 0.5, meta ? meta.origin[1] : 0.5);
      sp.setScale(1);
      if (hasAnim) {
        sp.play('drone_hover');
      }

      this.drones.push({
        sprite: sp,
        baseX: t.x,
        baseY: t.y - 98,
        ampX: 115 + (i % 2) * 45,
        ampY: 26,
        phase: i * 2.1,
        speed: (batch.droneSpeed / 100) * (0.95 + i * 0.14),
        zapCooldown: 2.5 + i * 1.2,
        chargeTime: 0,
        facingRight: true,
      });
    }
  }

  private loadProblemVisual(problem: MetricProblem, animateDrop: boolean): void {
    this.activeProblem = problem;
    this.parcelTier = problem.startTier;
    this.parcelValue = { ...problem.startValue };
    this.glitchedValue = null;
    this.carrying = false;
    this.glitchImmunity = 1.5;
    this.targetWalkTier = null;

    // Update step unit labels for current category
    this.updateStepUnitLabels(problem.category);

    // Position customs scanner on target tier
    const targetT = this.tiers[problem.targetTier];
    this.scannerContainer.setPosition(targetT.x, targetT.y);
    const targetUnit = getUnitSymbol(problem.targetTier, problem.category);
    this.scannerLabel.setText(`TARGET: ${targetUnit}`);

    // Position start drop tube marker
    const startT = this.tiers[problem.startTier];
    this.startMarker.setPosition(startT.x, startT.y);

    // Place courier near start tier if not already close
    if (!animateDrop) {
      this.courierPos = problem.startTier;
      this.currentTier = problem.startTier;
    }

    // Place parcel at start tier
    this.updateParcelTagVisual();
    this.parcelContainer.setVisible(true);
    this.parcelContainer.setScale(1);

    if (animateDrop) {
      this.parcelAnimating = true;
      this.parcelContainer.setPosition(startT.x, 94);
      this.tweens.add({
        targets: this.parcelContainer,
        y: startT.y,
        duration: 380,
        ease: 'Bounce.easeOut',
        onComplete: () => {
          this.parcelAnimating = false;
          // Auto-pickup if courier is already standing on startTier
          if (this.currentTier === this.parcelTier && !this.carrying) {
            this.pickUpParcel();
          }
          this.emitHud();
        },
      });
    } else {
      this.parcelContainer.setPosition(startT.x, startT.y);
    }

    this.emitHud();
  }

  private updateStepUnitLabels(category: UnitCategory): void {
    for (let i = 0; i < METRIC_STEPS.length; i++) {
      const unit = getUnitSymbol(i, category);
      const label = i === 3 ? `${getBaseUnitName(category)} (${unit})` : `${METRIC_STEPS[i].prefix} (${unit})`;
      this.stepUnitTexts[i].setText(label);
    }
  }

  private updateParcelTagVisual(): void {
    const unit = getUnitSymbol(this.parcelTier, this.activeProblem.category);
    const displayVal = this.glitchedValue ?? this.parcelValue;
    const text = `${formatDecimal(displayVal)} ${unit}`;
    this.parcelTagText.setText(text);

    const isGlitched = this.glitchedValue !== null;
    const atTarget = this.carrying && this.parcelTier === this.activeProblem.targetTier;

    let borderHex = 0x47e8ff;
    let fillHex = 0x09182b;
    let subStr = this.carrying ? 'CARRYING' : 'PICK UP';
    let subColor = '#47e8ff';

    if (isGlitched) {
      borderHex = 0xff5a50;
      fillHex = 0x2b0c12;
      subStr = 'GLITCHED! FIX (F)';
      subColor = '#ff7b73';
    } else if (atTarget) {
      borderHex = 0x4df5a7;
      fillHex = 0x09281d;
      subStr = 'READY — LOCK IN!';
      subColor = '#6cffbd';
    }

    this.parcelSubText.setText(subStr).setColor(subColor);

    const w = Math.max(92, this.parcelTagText.width + 24);
    const h = 30;
    this.parcelTagBg.clear();
    this.parcelTagBg.fillStyle(fillHex, 0.94);
    this.parcelTagBg.fillRoundedRect(-w / 2, -56 - h / 2, w, h, 7);
    this.parcelTagBg.lineStyle(2, borderHex, 0.95);
    this.parcelTagBg.strokeRoundedRect(-w / 2, -56 - h / 2, w, h, 7);
  }

  // ---- Player Movement & Actions ----

  public moveToTier(tier: number): void {
    if (this.screen !== 'playing' || this.resyncOpen || this.parcelAnimating) return;
    const clamped = Phaser.Math.Clamp(Math.round(tier), 0, 6);
    this.targetWalkTier = clamped;
  }

  private handleTierTap(tier: number): void {
    // If tapping current tier while carrying at target, trigger lock-in!
    if (this.currentTier === tier && this.carrying && tier === this.activeProblem.targetTier && !this.glitchedValue) {
      this.triggerPrimaryAction();
      return;
    }
    // If tapping current tier while glitched, open resync!
    if (this.currentTier === tier && this.carrying && this.glitchedValue) {
      this.openResyncPrompt();
      return;
    }
    this.targetWalkTier = tier;
  }

  public triggerPrimaryAction(): void {
    if (this.screen !== 'playing' || this.resyncOpen || this.parcelAnimating) return;
    stationAudio.unlockAndStartBgm();

    // If not carrying and standing on parcel tier -> pick up
    if (!this.carrying) {
      if (this.currentTier === this.parcelTier) {
        this.pickUpParcel();
      } else {
        this.targetWalkTier = this.parcelTier;
        this.emitFeedback('Moving to pick up the parcel!', 'info');
      }
      return;
    }

    // Play interact gesture animation
    this.interactTimer = 0.45;
    this.playCourierAnim('courier_interact', 1);

    // Submit at current tier
    this.batchAttempts += 1;

    // 1. Check wrong tier
    if (this.currentTier !== this.activeProblem.targetTier) {
      const targetUnit = getUnitSymbol(this.activeProblem.targetTier, this.activeProblem.category);
      const currUnit = getUnitSymbol(this.currentTier, this.activeProblem.category);
      this.bounceParcelBack(
        `Wrong tier! Target is ${targetUnit} (${METRIC_STEPS[this.activeProblem.targetTier].prefix}), you are on ${currUnit}. Parcel bounced back!`
      );
      return;
    }

    // 2. Check if glitched
    if (this.glitchedValue !== null && !decimalsEqual(this.glitchedValue, this.parcelValue)) {
      const expected = `${formatDecimal(this.parcelValue)} ${getUnitSymbol(this.activeProblem.targetTier, this.activeProblem.category)}`;
      this.bounceParcelBack(
        `Glitched digit rejected! True value is ${expected} — fix glitches with RE-SYNC before locking in!`
      );
      return;
    }

    // 3. Valid clear!
    this.clearCurrentParcel(false);
  }

  public openResyncPrompt(): void {
    if (!this.carrying || !this.glitchedValue || this.resyncOpen) return;
    this.resyncOpen = true;
    const prompt = buildResyncPrompt(
      this.activeProblem.startValue,
      this.activeProblem.startTier,
      this.parcelTier,
      this.activeProblem.category,
      this.glitchedValue
    );
    gameEvents.emit('resyncOpen', prompt);
  }

  public submitResyncChoice(isCorrect: boolean): void {
    if (!this.resyncOpen) return;
    this.resyncOpen = false;
    gameEvents.emit('resyncClose');

    if (isCorrect) {
      this.glitchedValue = null;
      this.glitchImmunity = 2.6;
      this.score += 50;
      this.updateHighScore();
      stationAudio.play('resync');
      this.updateParcelTagVisual();
      this.spawnFloatingBadge(this.courier.x, this.courier.y - 110, 'RE-SYNCED +50', '#4df5a7');
      this.emitFeedback('Label re-synced! Proceed to the customs scanner.', 'success');
      this.emitHud();
    } else {
      this.bounceParcelBack('Incorrect re-sync value! Parcel bounced back to start for a retry.');
    }
  }

  public triggerAutoScan(): void {
    if (this.screen !== 'playing' || this.resyncOpen || this.parcelAnimating) return;
    if (this.autoScanners <= 0) {
      this.emitFeedback('No Auto-Scanner charges! Collect floating golden scanners on the staircase.', 'warn');
      return;
    }
    stationAudio.unlockAndStartBgm();
    this.autoScanners -= 1;
    this.batchAttempts += 1;

    // Auto-solve: clear glitch, snap parcel to target tier with correct value
    this.carrying = false;
    this.glitchedValue = null;
    this.parcelTier = this.activeProblem.targetTier;
    this.parcelValue = shiftDecimal(
      this.activeProblem.startValue,
      this.activeProblem.targetTier - this.activeProblem.startTier
    );
    const targetT = this.tiers[this.activeProblem.targetTier];
    this.parcelContainer.setPosition(targetT.x, targetT.y);
    this.updateParcelTagVisual();

    stationAudio.play('powerup');
    this.spawnFloatingBadge(targetT.x, targetT.y - 96, 'AUTO-SCANNED!', '#ffc44d');
    this.clearCurrentParcel(true);
  }

  private pickUpParcel(): void {
    if (this.carrying) return;
    this.carrying = true;
    stationAudio.play('pickup');
    this.updateParcelTagVisual();
    this.spawnFloatingBadge(this.courier.x, this.courier.y - 102, 'PARCEL LOADED', '#47e8ff');
    this.emitHud();
  }

  private clearCurrentParcel(viaAutoScan: boolean): void {
    this.parcelAnimating = true;
    this.carrying = false;
    this.batchClears += 1;
    this.streak += 1;
    const mult = Math.min(4, 1 + Math.floor((this.streak - 1) / 2));
    const pts = 100 * mult;
    this.score += pts;
    this.updateHighScore();

    const startStr = `${formatDecimal(this.activeProblem.startValue)} ${getUnitSymbol(
      this.activeProblem.startTier,
      this.activeProblem.category
    )}`;
    const endStr = `${formatDecimal(this.parcelValue)} ${getUnitSymbol(
      this.activeProblem.targetTier,
      this.activeProblem.category
    )}`;

    stationAudio.play('clear');
    const targetT = this.tiers[this.activeProblem.targetTier];
    this.spawnFloatingBadge(targetT.x, targetT.y - 118, `+${pts} CLEARED!`, '#4df5a7');
    this.emitFeedback(
      `${viaAutoScan ? 'Auto-Scanned! ' : 'Customs Cleared! '}${startStr} = ${endStr}`,
      'success'
    );

    // Whisk parcel up into pneumatic tube
    this.tweens.add({
      targets: this.parcelContainer,
      y: 88,
      scaleX: 0.55,
      scaleY: 0.55,
      duration: 420,
      ease: 'Back.easeIn',
      onComplete: () => {
        this.parcelAnimating = false;
        this.advanceToNextParcel();
      },
    });
    this.emitHud();
  }

  private bounceParcelBack(reason: string): void {
    this.parcelAnimating = true;
    this.carrying = false;
    this.streak = 0;
    this.glitchedValue = null;
    stationAudio.play('bounce');

    this.cameras.main.shake(180, 0.006);
    this.emitFeedback(reason, 'error');
    this.spawnFloatingBadge(this.courier.x, this.courier.y - 108, 'BOUNCED BACK!', '#ff6257');

    // Reset value and arc back to start tier
    const startT = this.tiers[this.activeProblem.startTier];
    this.parcelTier = this.activeProblem.startTier;
    this.parcelValue = { ...this.activeProblem.startValue };
    this.updateParcelTagVisual();

    this.tweens.add({
      targets: this.parcelContainer,
      x: startT.x,
      y: startT.y,
      duration: 480,
      ease: 'Bounce.easeOut',
      onComplete: () => {
        this.parcelAnimating = false;
        if (this.currentTier === this.parcelTier) {
          this.pickUpParcel();
        }
        this.emitHud();
      },
    });
    this.emitHud();
  }

  private advanceToNextParcel(): void {
    const batch = BATCHES[this.batchIndex];
    if (this.parcelIndex + 1 < batch.problems.length) {
      this.parcelIndex += 1;
      this.loadProblemVisual(batch.problems[this.parcelIndex], true);
    } else {
      // Batch complete!
      this.screen = 'summary';
      const accuracy =
        this.batchAttempts > 0
          ? Math.min(100, Math.round((this.batchClears / this.batchAttempts) * 100))
          : 100;
      this.emitHud();
      gameEvents.emit('summary', {
        batchIndex: this.batchIndex,
        totalBatches: BATCHES.length,
        batchName: batch.name,
        isFinalVictory: this.batchIndex + 1 >= BATCHES.length,
        score: this.score,
        highScore: this.highScore,
        accuracy,
        parcelsCleared: batch.problems.length,
      });
    }
  }

  private updateHighScore(): void {
    if (this.score > this.highScore) {
      this.highScore = this.score;
      this.onPersistScore?.(this.highScore);
    }
  }

  // ---- Simulation Update ----

  update(_time: number, deltaMs: number): void {
    if (this.isPausedSim) return;
    const dt = Math.min(deltaMs / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.sceneTime += dt;
    this.escalatorScroll = (this.escalatorScroll + dt * 44) % 24;

    // Animate scanner laser sweep
    if (this.scannerLaser) {
      this.scannerLaser.y = -52 + Math.sin(this.sceneTime * 4.2) * 40;
    }

    // Update tube pulses
    for (const p of this.tubePulses) {
      p.x += p.speed * dt;
      if (p.x > WORLD_W - 70) p.x = 70;
    }

    // Update floating badges
    for (let i = this.floatingBadges.length - 1; i >= 0; i--) {
      const b = this.floatingBadges[i];
      b.life -= dt;
      b.container.y += b.vy * dt;
      b.container.setAlpha(Phaser.Math.Clamp(b.life / (b.maxLife * 0.45), 0, 1));
      if (b.life <= 0) {
        b.container.destroy();
        this.floatingBadges.splice(i, 1);
      }
    }

    if (this.screen === 'playing' && !this.resyncOpen) {
      this.updateCourierMovement(dt);
      this.updateDrones(dt);
      this.updatePowerup(dt);
    } else if (this.screen === 'title') {
      // Gentle alive idle animation on title screen
      this.updateDronesVisualOnly(dt);
      const pt = this.getWorldPointForPos(this.courierPos);
      this.courier.setPosition(pt.x, pt.y);
      this.playCourierAnim('courier_idle', 1);
    }

    this.drawDynamicTubesAndEscalators();
    this.drawFxOverlay();
  }

  private updateCourierMovement(dt: number): void {
    if (this.glitchImmunity > 0) this.glitchImmunity -= dt;
    if (this.interactTimer > 0) this.interactTimer -= dt;

    let moveDir = 0;

    // Keyboard input
    if (this.cursors && this.keys) {
      if (this.cursors.left.isDown || this.keys.A.isDown || this.cursors.up.isDown || this.keys.W.isDown) {
        moveDir -= 1;
      }
      if (this.cursors.right.isDown || this.keys.D.isDown || this.cursors.down.isDown || this.keys.S.isDown) {
        moveDir += 1;
      }
    }

    // Hardware gamepad support
    const pads = typeof navigator !== 'undefined' && navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads && pads[0];
    if (pad) {
      const ax = pad.axes[0] || 0;
      if (ax < -0.35 || pad.buttons[14]?.pressed) moveDir = -1;
      else if (ax > 0.35 || pad.buttons[15]?.pressed) moveDir = 1;

      const btnA = Boolean(pad.buttons[0]?.pressed);
      if (btnA && !this.gamepadActionLatch) {
        this.gamepadActionLatch = true;
        this.triggerPrimaryAction();
      } else if (!btnA) {
        this.gamepadActionLatch = false;
      }
    }

    // Direct keyboard overrides tap-to-walk target
    if (moveDir !== 0) {
      this.targetWalkTier = null;
    } else if (this.targetWalkTier !== null) {
      const diff = this.targetWalkTier - this.courierPos;
      if (Math.abs(diff) <= 0.04) {
        this.courierPos = this.targetWalkTier;
        this.targetWalkTier = null;
      } else {
        moveDir = Math.sign(diff);
      }
    }

    const tiersPerSec = 2.45;
    if (moveDir !== 0 && !this.parcelAnimating) {
      const nextPos = Phaser.Math.Clamp(this.courierPos + moveDir * tiersPerSec * dt, 0, 6);
      if (this.targetWalkTier !== null) {
        if ((moveDir > 0 && nextPos >= this.targetWalkTier) || (moveDir < 0 && nextPos <= this.targetWalkTier)) {
          this.courierPos = this.targetWalkTier;
          this.targetWalkTier = null;
        } else {
          this.courierPos = nextPos;
        }
      } else {
        this.courierPos = nextPos;
      }
      this.facingRight = moveDir > 0;
    }

    // Check tier boundary crossing!
    const newTier = Math.round(this.courierPos);
    if (newTier !== this.currentTier) {
      const stepDelta = newTier - this.currentTier; // +1 = down-right (x10), -1 = up-left (/10)
      this.currentTier = newTier;
      this.onTierChanged(stepDelta);
    }

    // Position courier sprite along staircase + escalator
    const pt = this.getWorldPointForPos(this.courierPos);
    this.courier.setPosition(pt.x, pt.y);
    this.courier.setFlipX(!this.facingRight);

    // Choose animation
    if (this.interactTimer > 0) {
      this.playCourierAnim('courier_interact', 1);
    } else if (moveDir !== 0 && !this.parcelAnimating) {
      const runMeta = this.animMeta['courier_run'];
      const speedPx = tiersPerSec * 180;
      const cycleSec = runMeta?.cycleSeconds ?? 0.6;
      const stride = runMeta?.strideHeights ?? 1.8;
      const rate = Phaser.Math.Clamp((speedPx * cycleSec) / (stride * 92), 0.75, 1.85);
      this.playCourierAnim('courier_run', rate);
    } else {
      this.playCourierAnim('courier_idle', 1);
    }

    // Sync carried parcel position
    if (this.carrying && !this.parcelAnimating) {
      const carryOffsetX = this.facingRight ? 34 : -34;
      const bob = Math.sin(this.sceneTime * 7) * 2.5;
      this.parcelContainer.setPosition(pt.x + carryOffsetX, pt.y - 38 + bob);
    }

    // Auto-pickup when stepping onto parcel's tier
    if (!this.carrying && !this.parcelAnimating && Math.abs(this.courierPos - this.parcelTier) < 0.22) {
      this.pickUpParcel();
    }

    // Highlight active tier rail
    for (let i = 0; i < this.stepGlowRects.length; i++) {
      this.stepGlowRects[i].setAlpha(i === this.currentTier ? 1 : 0.48);
    }
  }

  private onTierChanged(stepDelta: number): void {
    if (!this.carrying) {
      this.emitHud();
      return;
    }

    this.parcelTier = this.currentTier;
    this.parcelValue = shiftDecimal(this.parcelValue, stepDelta);
    if (this.glitchedValue) {
      this.glitchedValue = shiftDecimal(this.glitchedValue, stepDelta);
    }

    const pt = this.getWorldPointForPos(this.courierPos);
    if (stepDelta > 0) {
      stationAudio.play('shift_mul');
      this.spawnFloatingBadge(pt.x, pt.y - 106, '×10', '#47e8ff');
    } else {
      stationAudio.play('shift_div');
      this.spawnFloatingBadge(pt.x, pt.y - 106, '÷10', '#ffc44d');
    }

    this.updateParcelTagVisual();
    this.emitHud();
  }

  private updateDronesVisualOnly(dt: number): void {
    for (const d of this.drones) {
      d.phase += d.speed * dt;
      const prevX = d.sprite.x;
      d.sprite.x = d.baseX + Math.sin(d.phase) * d.ampX;
      d.sprite.y = d.baseY + Math.cos(d.phase * 1.6) * d.ampY;
      d.facingRight = d.sprite.x >= prevX;
      d.sprite.setFlipX(!d.facingRight);
    }
  }

  private updateDrones(dt: number): void {
    for (const d of this.drones) {
      d.phase += d.speed * dt;
      const prevX = d.sprite.x;
      d.sprite.x = d.baseX + Math.sin(d.phase) * d.ampX;
      d.sprite.y = d.baseY + Math.cos(d.phase * 1.6) * d.ampY;
      d.facingRight = d.sprite.x >= prevX;
      d.sprite.setFlipX(!d.facingRight);

      if (d.zapCooldown > 0) {
        d.zapCooldown -= dt;
        d.chargeTime = 0;
        continue;
      }

      // Can only scramble when courier is carrying a clean parcel and not immune
      if (this.carrying && !this.glitchedValue && this.glitchImmunity <= 0 && !this.parcelAnimating) {
        const dist = Phaser.Math.Distance.Between(
          d.sprite.x,
          d.sprite.y,
          this.parcelContainer.x,
          this.parcelContainer.y - 20
        );
        if (dist < 92) {
          d.chargeTime += dt;
          if (d.chargeTime >= 0.36) {
            // Zap! Scramble one digit on the parcel
            d.chargeTime = 0;
            d.zapCooldown = 5.5;
            this.glitchedValue = scrambleDecimal(this.parcelValue);
            stationAudio.play('glitch');
            this.cameras.main.shake(120, 0.004);
            this.updateParcelTagVisual();
            this.spawnFloatingBadge(this.parcelContainer.x, this.parcelContainer.y - 95, 'DIGIT GLITCHED!', '#ff6257');
            this.emitFeedback('Glitch Drone scrambled a digit! Press F or tap FIX GLITCH to re-sync.', 'warn');
            this.emitHud();
          }
        } else {
          d.chargeTime = Math.max(0, d.chargeTime - dt * 2);
        }
      } else {
        d.chargeTime = 0;
      }
    }
  }

  private updatePowerup(dt: number): void {
    if (this.powerupActive) {
      const t = this.tiers[this.powerupTier];
      this.powerupContainer.setPosition(t.x, t.y + Math.sin(this.sceneTime * 4.5) * 6);
      this.powerupSprite.rotation = Math.sin(this.sceneTime * 2.4) * 0.14;

      if (Math.abs(this.courierPos - this.powerupTier) < 0.32) {
        this.powerupActive = false;
        this.powerupContainer.setVisible(false);
        this.autoScanners = Math.min(2, this.autoScanners + 1);
        this.powerupSpawnTimer = 14;
        stationAudio.play('powerup');
        this.spawnFloatingBadge(t.x, t.y - 84, '+1 AUTO-SCANNER!', '#ffc44d');
        this.emitFeedback('Auto-Scanner collected! Press E or tap AUTO-SCAN to instantly solve.', 'success');
        this.emitHud();
      }
      return;
    }

    if (this.autoScanners < 2) {
      this.powerupSpawnTimer -= dt;
      if (this.powerupSpawnTimer <= 0) {
        // Spawn on a tier at least 2 steps away from courier
        const candidates = [0, 1, 2, 3, 4, 5, 6].filter(
          (idx) => Math.abs(idx - this.currentTier) >= 2 && idx !== this.activeProblem.targetTier
        );
        const pick = candidates[Math.floor((this.sceneTime * 13) % candidates.length)] ?? 3;
        this.powerupTier = pick;
        this.powerupActive = true;
        const t = this.tiers[pick];
        this.powerupContainer.setPosition(t.x, t.y).setVisible(true);
      }
    }
  }

  private getWorldPointForPos(pos: number): { x: number; y: number } {
    const clamped = Phaser.Math.Clamp(pos, 0, 6);
    const i0 = Math.floor(clamped);
    const i1 = Math.min(6, i0 + 1);
    const frac = clamped - i0;
    const t0 = this.tiers[i0];
    const t1 = this.tiers[i1];
    return {
      x: Phaser.Math.Linear(t0.x, t1.x, frac),
      y: Phaser.Math.Linear(t0.y, t1.y, frac),
    };
  }

  private drawDynamicTubesAndEscalators(): void {
    // 1. Pneumatic ceiling manifold + vertical drop tubes
    const g = this.tubeGfx;
    g.clear();

    // Main horizontal glass manifold at y = 94
    g.fillStyle(0x0c243b, 0.72);
    g.fillRoundedRect(60, 84, WORLD_W - 120, 20, 10);
    g.lineStyle(2, 0x38d9f5, 0.45);
    g.strokeRoundedRect(60, 84, WORLD_W - 120, 20, 10);

    // Moving luminous capsules inside main manifold
    for (const p of this.tubePulses) {
      g.fillStyle(p.color, 0.75);
      g.fillRoundedRect(p.x - 18, 89, 36, 10, 5);
    }

    // Vertical branch chutes to each tier
    for (let i = 0; i < this.tiers.length; i++) {
      const t = this.tiers[i];
      const isTarget = this.activeProblem && i === this.activeProblem.targetTier;
      const isStart = this.activeProblem && i === this.activeProblem.startTier;
      const chuteBottom = t.y - 114;
      const color = isTarget ? 0x4df5a7 : isStart ? 0x47e8ff : 0x265475;
      const alpha = isTarget || isStart ? 0.55 : 0.24;

      g.fillStyle(0x091c2e, 0.45);
      g.fillRect(t.x - 8, 104, 16, Math.max(20, chuteBottom - 104));
      g.lineStyle(1.5, color, alpha);
      g.strokeRect(t.x - 8, 104, 16, Math.max(20, chuteBottom - 104));
    }

    // 2. Diagonal floating metric escalators between adjacent tiers
    const eg = this.escalatorGfx;
    eg.clear();

    for (let i = 0; i < 6; i++) {
      const a = this.tiers[i];
      const b = this.tiers[i + 1];
      const x1 = a.right - 2;
      const y1 = a.y + 4;
      const x2 = b.left + 2;
      const y2 = b.y + 4;

      // Escalator truss beam
      eg.lineStyle(14, 0x0d2138, 0.94);
      eg.beginPath();
      eg.moveTo(x1, y1 + 8);
      eg.lineTo(x2, y2 + 8);
      eg.strokePath();

      // Glowing cyan top handrail
      eg.lineStyle(3, 0x38d9f5, 0.85);
      eg.beginPath();
      eg.moveTo(x1, y1);
      eg.lineTo(x2, y2);
      eg.strokePath();

      // Animated moving escalator treads/chevrons
      const steps = 4;
      for (let s = 0; s < steps; s++) {
        const u = ((s / steps) + this.escalatorScroll / 24) % 1;
        const px = Phaser.Math.Linear(x1, x2, u);
        const py = Phaser.Math.Linear(y1 + 6, y2 + 6, u);
        eg.fillStyle(0x47e8ff, 0.78);
        eg.fillCircle(px, py, 3);
      }
    }
  }

  private drawFxOverlay(): void {
    const g = this.fxGfx;
    g.clear();

    // Draw drone telegraph rings & zap beams
    for (const d of this.drones) {
      if (d.chargeTime > 0 && this.carrying) {
        const ratio = Phaser.Math.Clamp(d.chargeTime / 0.36, 0, 1);
        g.lineStyle(2.5, 0xff6257, 0.55 + ratio * 0.45);
        g.strokeCircle(d.sprite.x, d.sprite.y, 26 + (1 - ratio) * 18);
        g.lineStyle(2, 0xff8c42, 0.65);
        g.beginPath();
        g.moveTo(d.sprite.x, d.sprite.y);
        g.lineTo(this.parcelContainer.x, this.parcelContainer.y - 20);
        g.strokePath();
      }
    }
  }

  private spawnFloatingBadge(x: number, y: number, text: string, colorHex: string): void {
    const c = this.add.container(x, y).setDepth(20);
    const label = this.add
      .text(0, 0, text, {
        fontFamily: '"Space Mono", monospace',
        fontSize: '18px',
        fontStyle: 'bold',
        color: colorHex,
        stroke: '#061220',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    c.add(label);
    this.floatingBadges.push({
      container: c,
      life: 0.95,
      maxLife: 0.95,
      vy: -56,
    });
  }

  private emitFeedback(text: string, tone: 'info' | 'success' | 'warn' | 'error'): void {
    gameEvents.emit('feedback', { text, tone });
  }

  private emitHud(): void {
    const batch = BATCHES[this.batchIndex] ?? BATCHES[0];
    const startSym = this.activeProblem
      ? `${formatDecimal(this.activeProblem.startValue)} ${getUnitSymbol(this.activeProblem.startTier, this.activeProblem.category)}`
      : '';
    const targetSym = this.activeProblem
      ? getUnitSymbol(this.activeProblem.targetTier, this.activeProblem.category)
      : '';

    gameEvents.emit('hud', {
      screen: this.screen,
      batchIndex: this.batchIndex,
      totalBatches: BATCHES.length,
      batchName: batch.name,
      parcelIndex: this.parcelIndex,
      parcelsInBatch: batch.problems.length,
      score: this.score,
      highScore: this.highScore,
      streak: this.streak,
      multiplier: Math.min(4, 1 + Math.floor(Math.max(0, this.streak - 1) / 2)),
      missionText: `${startSym} → ${targetSym}`,
      missionCategory: batch.categoryLabel,
      carrying: this.carrying,
      atTargetTier: this.activeProblem ? this.currentTier === this.activeProblem.targetTier : false,
      glitched: this.glitchedValue !== null,
      autoScanners: this.autoScanners,
      currentTier: this.currentTier,
      targetTier: this.activeProblem ? this.activeProblem.targetTier : 3,
    });
  }

  // ---- Debug / Test Handle Getters ----

  public getDebugState() {
    return {
      screen: this.screen,
      score: this.score,
      highScore: this.highScore,
      lives: 3,
      batchIndex: this.batchIndex,
      parcelIndex: this.parcelIndex,
      streak: this.streak,
      currentTier: this.currentTier,
      targetTier: this.activeProblem ? this.activeProblem.targetTier : 3,
      carrying: this.carrying,
      glitched: this.glitchedValue !== null,
      autoScanners: this.autoScanners,
      player: {
        x: Math.round(this.courier ? this.courier.x : 0),
        y: Math.round(this.courier ? this.courier.y : 0),
        tier: this.currentTier,
      },
    };
  }

  public pauseSim(): void {
    this.isPausedSim = true;
  }

  public resumeSim(): void {
    this.isPausedSim = false;
  }
}
