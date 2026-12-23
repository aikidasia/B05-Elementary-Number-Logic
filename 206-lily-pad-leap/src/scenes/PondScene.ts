import Phaser from 'phaser';
import { STAGES } from '../stages';
import { pondAudio } from '../audio';
import {
  AnimMeta,
  BlossomDef,
  BubbleDef,
  CurrentDef,
  GameStateSnapshot,
  PadDef,
  ScreenMode,
  SkipInterval,
  StageConfig,
} from '../types';

const WORLD_HEIGHT = 720;
const WATER_Y = 560;
const BASE_SPEED = 275;
const BASE_JUMP = -615;
const GRAVITY_Y = 1280;
const FROG_BODY_W = 46;
const FROG_BODY_H = 52;

interface PadEntity {
  def: PadDef;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text | null;
  hintTag: Phaser.GameObjects.Container | null;
  glowRing: Phaser.GameObjects.Ellipse;
  baseY: number;
  currentY: number;
  width: number;
  state: 'idle' | 'sinking' | 'submerged';
  sinkTimer: number;
  mossSubmerge: number;
  bobPhase: number;
  visited: boolean;
  bonusActive: boolean;
}

interface BlossomEntity {
  def: BlossomDef;
  sprite: Phaser.GameObjects.Image;
  glow: Phaser.GameObjects.Arc;
  baseY: number;
  collected: boolean;
  bloomed: boolean;
  bobPhase: number;
}

interface BubbleEntity {
  def: BubbleDef;
  sprite: Phaser.GameObjects.Image;
  baseY: number;
  cooldown: number;
  phase: number;
}

interface RippleRing {
  x: number;
  y: number;
  radius: number;
  maxRadius: number;
  alpha: number;
  color: number;
}

interface Firefly {
  x: number;
  y: number;
  vx: number;
  vy: number;
  phase: number;
  guideIndex: number; // -1 = ambient, >=0 = friendly chain firefly
  dot: Phaser.GameObjects.Arc;
  halo: Phaser.GameObjects.Arc;
}

export class PondScene extends Phaser.Scene {
  private stageIndex = 0;
  private stage!: StageConfig;
  private screenMode: ScreenMode = 'title';

  // Cameras & layers
  private uiCam!: Phaser.Cameras.Scene2D.Camera;
  private worldLayer!: Phaser.GameObjects.Layer;
  private uiLayer!: Phaser.GameObjects.Layer;

  // Parallax & water
  private skyBg!: Phaser.GameObjects.TileSprite;
  private midBg!: Phaser.GameObjects.TileSprite;
  private waterTile!: Phaser.GameObjects.TileSprite;
  private waterOverlayGfx!: Phaser.GameObjects.Graphics;
  private currentGfx!: Phaser.GameObjects.Graphics;

  // Frog state (custom crisp arcade-style kinematics for rock-solid one-way pads + sim())
  private frog!: Phaser.GameObjects.Sprite;
  private frogX = 180;
  private frogY = WATER_Y - 12;
  private frogVx = 0;
  private frogVy = 0;
  private frogFacingRight = true;
  private onGround = false;
  private standingPad: PadEntity | null = null;
  private coyoteTimer = 0;
  private jumpBufferTimer = 0;
  private currentAnim = '';
  private animLockTimer = 0;
  private animMetas: Record<string, AnimMeta> = {};
  private hasVideoAnims = false;
  private invincibleTimer = 0;
  private trailTimer = 0;

  // Skip-counting state
  private interval: SkipInterval = 2;
  private chain = 0;
  private maxChain = 0;
  private lastMultiple: number | null = null;
  private expectedNext: number | null = null;
  private score = 0;
  private stars = 0;
  private lives = 3;
  private bubbleSlowTimer = 0;
  private checkpointX = 180;
  private checkpointY = WATER_Y - 12;
  private checkpointVal: number | null = 2;

  // World entities
  private pads: PadEntity[] = [];
  private blossoms: BlossomEntity[] = [];
  private bubbles: BubbleEntity[] = [];
  private ripples: RippleRing[] = [];
  private fireflies: Firefly[] = [];
  private timeAcc = 0;
  private paused = false;

  // Input state
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private keyA!: Phaser.Input.Keyboard.Key;
  private keyD!: Phaser.Input.Keyboard.Key;
  private keyW!: Phaser.Input.Keyboard.Key;
  private keySpace!: Phaser.Input.Keyboard.Key;
  private keyEnter!: Phaser.Input.Keyboard.Key;
  private touchLeft = false;
  private touchRight = false;
  private touchJumpJustPressed = false;
  private touchJumpHeld = false;
  private prevGamepadJump = false;
  private prevGamepadLB = false;
  private prevGamepadRB = false;
  private isTouchDevice = false;

  // HUD elements (screen-space on uiLayer)
  private hudRoot!: Phaser.GameObjects.Container;
  private topLeftPanel!: Phaser.GameObjects.Container;
  private stageTitleTxt!: Phaser.GameObjects.Text;
  private heartsTxt!: Phaser.GameObjects.Text;
  private scoreTxt!: Phaser.GameObjects.Text;

  private topCenterPanel!: Phaser.GameObjects.Container;
  private intervalBtns: Map<SkipInterval, { bg: Phaser.GameObjects.Rectangle; txt: Phaser.GameObjects.Text }> = new Map();
  private sequenceTxt!: Phaser.GameObjects.Text;
  private chainTxt!: Phaser.GameObjects.Text;
  private boostBarBg!: Phaser.GameObjects.Rectangle;
  private boostBarFill!: Phaser.GameObjects.Rectangle;
  private bubbleStatusTxt!: Phaser.GameObjects.Text;

  private topRightPanel!: Phaser.GameObjects.Container;
  private muteBtnTxt!: Phaser.GameObjects.Text;

  private touchControlsContainer!: Phaser.GameObjects.Container;
  private touchLeftBtn!: Phaser.GameObjects.Container;
  private touchRightBtn!: Phaser.GameObjects.Container;
  private touchJumpBtn!: Phaser.GameObjects.Container;

  private overlayContainer!: Phaser.GameObjects.Container;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super('PondScene');
  }

  init(data?: { stageIndex?: number; startMode?: ScreenMode }): void {
    this.stageIndex = Phaser.Math.Clamp(data?.stageIndex ?? 0, 0, STAGES.length - 1);
    this.screenMode = data?.startMode ?? 'title';
    this.stage = STAGES[this.stageIndex];
    this.interval = this.stage.defaultInterval;
    this.chain = 0;
    this.maxChain = 0;
    this.lastMultiple = null;
    this.expectedNext = null;
    this.score = 0;
    this.stars = 0;
    this.lives = 3;
    this.frogFacingRight = true;
    this.bubbleSlowTimer = 0;
    this.invincibleTimer = 0;
    this.coyoteTimer = 0;
    this.jumpBufferTimer = 0;
    this.animLockTimer = 0;
    this.currentAnim = '';
    this.paused = false;
    this.touchLeft = false;
    this.touchRight = false;
    this.touchJumpJustPressed = false;
    this.touchJumpHeld = false;
    this.pads = [];
    this.blossoms = [];
    this.bubbles = [];
    this.ripples = [];
    this.fireflies = [];
    this.intervalBtns.clear();
  }

  create(): void {
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window);

    // Load animation metadata from animation.json packs
    this.loadAnimationMetadata();

    // Create dedicated world & UI layers + overlay camera
    this.worldLayer = this.add.layer();
    this.uiLayer = this.add.layer();

    const { width, height } = this.scale;
    this.uiCam = this.cameras.add(0, 0, width, height);
    this.uiCam.setScroll(0, 0);
    this.uiCam.setZoom(1);
    this.cameras.main.ignore(this.uiLayer);
    this.uiCam.ignore(this.worldLayer);

    // Build diorama world
    this.buildBackgrounds();
    this.buildStageEntities();
    this.buildFrog();
    this.buildFireflies();

    // Build HUD and overlays
    this.buildHud();
    this.buildTouchControls();
    this.overlayContainer = this.add.container(0, 0);
    this.uiLayer.add(this.overlayContainer);

    // Setup inputs
    this.setupKeyboard();

    // Camera bounds & follow
    this.cameras.main.setBounds(0, 0, this.stage.worldWidth, WORLD_HEIGHT);
    this.cameras.main.startFollow(this.frog, true, 0.1, 0.08, -110, 40);

    // Initial responsive layout
    this.layoutViewport(width, height);
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutViewport(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', this.handleShutdown, this);

    // Show appropriate initial screen
    if (this.screenMode === 'title') {
      this.showTitleOverlay();
    } else {
      this.startGameplay();
    }

    // Expose typed window.game handle
    this.registerWindowHandle();
  }

  private handleShutdown(): void {
    if (this.resizeHandler) {
      this.scale.off('resize', this.resizeHandler);
      this.resizeHandler = undefined;
    }
  }

  private loadAnimationMetadata(): void {
    const names = ['frog_idle', 'frog_hop', 'frog_jump', 'frog_hurt'];
    this.hasVideoAnims = true;
    for (const name of names) {
      const json = this.cache.json.get(`${name}__anims`) as Record<string, any> | undefined;
      if (!this.anims.exists(name)) {
        this.hasVideoAnims = false;
      }
      if (json && Array.isArray(json.origin) && Array.isArray(json.textureSize)) {
        this.animMetas[name] = {
          origin: [json.origin[0], json.origin[1]],
          textureSize: [json.textureSize[0], json.textureSize[1]],
          contentBox: json.contentBox,
          cycleSeconds: json.cycleSeconds,
          strideHeights: json.strideHeights,
        };
      } else {
        this.animMetas[name] = {
          origin: [0.5, 0.92],
          textureSize: [128, 128],
        };
      }
    }
  }

  private buildBackgrounds(): void {
    const padX = 500;
    const padTop = 320;
    const bgWidth = this.stage.worldWidth + padX * 2;

    this.skyBg = this.add
      .tileSprite(-padX, -padTop, bgWidth, WORLD_HEIGHT + padTop + 80, 'pond_sky')
      .setOrigin(0, 0)
      .setScrollFactor(0.14, 0)
      .setDepth(0);
    // Scale sky vertically so 1024px tall texture fits cleanly without clipping on mobile
    this.skyBg.setTileScale(0.86, 0.86);
    this.worldLayer.add(this.skyBg);

    this.midBg = this.add
      .tileSprite(-padX, -padTop * 0.45, bgWidth, WORLD_HEIGHT + padTop * 0.5, 'pond_mid')
      .setOrigin(0, 0)
      .setScrollFactor(0.36, 0)
      .setDepth(2)
      .setAlpha(0.88);
    this.midBg.setTileScale(0.82, 0.82);
    this.worldLayer.add(this.midBg);

    // Water surface band
    this.waterTile = this.add
      .tileSprite(-padX, WATER_Y - 14, bgWidth + 600, WORLD_HEIGHT - WATER_Y + 320, 'water_tile')
      .setOrigin(0, 0)
      .setDepth(5)
      .setAlpha(0.94);
    this.waterTile.setTileScale(0.42, 0.36);
    this.worldLayer.add(this.waterTile);

    // Dynamic water ripples & current flow graphics
    this.waterOverlayGfx = this.add.graphics().setDepth(6);
    this.worldLayer.add(this.waterOverlayGfx);

    this.currentGfx = this.add.graphics().setDepth(7);
    this.worldLayer.add(this.currentGfx);
  }

  private buildStageEntities(): void {
    // 1. Lily Pads
    for (const def of this.stage.pads) {
      const baseY = WATER_Y - def.yOffset;
      const targetWidth = def.width ?? (def.kind === 'goal' ? 195 : 146);

      const container = this.add.container(def.x, baseY).setDepth(10);
      this.worldLayer.add(container);

      // Soft water shadow / aura under pad
      const glowRing = this.add.ellipse(0, 12, targetWidth * 0.96, 26, 0x0b3c3c, 0.28);
      container.add(glowRing);

      const texKey =
        def.kind === 'goal' ? 'goal_pad' : def.kind === 'moss' ? 'moss_pad' : 'lily_pad';
      const sprite = this.add.image(0, 0, texKey).setOrigin(0.5, 0.62);
      const scale = targetWidth / 295; // Opaque pad width in 512px PNG is ~295px
      sprite.setScale(scale);
      container.add(sprite);

      let label: Phaser.GameObjects.Text | null = null;
      if (def.value !== null) {
        label = this.add
          .text(0, 2, String(def.value), {
            fontFamily: 'LilitaOne, sans-serif',
            fontSize: def.value >= 100 ? '28px' : '32px',
            color: '#fffef2',
            stroke: '#103b2e',
            strokeThickness: 6,
            shadow: { offsetX: 0, offsetY: 2, color: '#09241c', blur: 3, fill: true },
          })
          .setOrigin(0.5, 0.55);
        container.add(label);
      } else if (def.kind === 'goal') {
        label = this.add
          .text(0, 6, 'GOAL', {
            fontFamily: 'LilitaOne, sans-serif',
            fontSize: '24px',
            color: '#fff5b8',
            stroke: '#6b283f',
            strokeThickness: 6,
          })
          .setOrigin(0.5, 0.55);
        container.add(label);
      }

      // Optional interval hint flag for mixed stages
      let hintTag: Phaser.GameObjects.Container | null = null;
      if (def.hintInterval) {
        hintTag = this.add.container(0, -64);
        const tagBg = this.add.rectangle(0, 0, 92, 28, 0x164a3e, 0.92);
        tagBg.setStrokeStyle(2, 0xf7d86a, 0.95);
        const tagTxt = this.add
          .text(0, 0, `Try ×${def.hintInterval}!`, {
            fontFamily: 'LilitaOne, sans-serif',
            fontSize: '16px',
            color: '#fff6c4',
          })
          .setOrigin(0.5);
        hintTag.add([tagBg, tagTxt]);
        container.add(hintTag);
      }

      // Bonus pads start ghostly until chain >= 3 illuminates them
      const isBonus = def.kind === 'bonus';
      if (isBonus) {
        container.setAlpha(0.24);
        sprite.setTint(0xf5e58c);
      }

      this.pads.push({
        def,
        container,
        sprite,
        label,
        hintTag,
        glowRing,
        baseY,
        currentY: baseY,
        width: targetWidth * 0.86,
        state: 'idle',
        sinkTimer: 0,
        mossSubmerge: 0,
        bobPhase: Math.random() * Math.PI * 2,
        visited: def.kind === 'start',
        bonusActive: !isBonus,
      });

      if (def.kind === 'start') {
        this.checkpointX = def.x;
        this.checkpointY = baseY - 6;
        this.checkpointVal = def.value;
      }
    }

    // 2. Floating Lotus Blossoms
    for (const def of this.stage.blossoms) {
      const baseY = WATER_Y - def.yOffset;
      const glow = this.add.circle(def.x, baseY, 26, 0xffe680, 0.28).setDepth(11);
      const sprite = this.add.image(def.x, baseY, 'lotus_blossom').setDepth(12);
      const bloomed = def.requiresChain === 0;
      sprite.setScale(bloomed ? 0.21 : 0.13);
      sprite.setAlpha(bloomed ? 1 : 0.62);
      glow.setVisible(bloomed);
      this.worldLayer.add([glow, sprite]);

      this.blossoms.push({
        def,
        sprite,
        glow,
        baseY,
        collected: false,
        bloomed,
        bobPhase: Math.random() * Math.PI * 2,
      });
    }

    // 3. Bubble Traps
    for (const def of this.stage.bubbles) {
      const baseY = WATER_Y - def.yOffset;
      const sprite = this.add.image(def.x, baseY, 'bubble_trap').setDepth(14).setScale(0.24);
      this.worldLayer.add(sprite);
      this.bubbles.push({
        def,
        sprite,
        baseY,
        cooldown: 0,
        phase: Math.random() * Math.PI * 2,
      });
    }
  }

  private buildFrog(): void {
    this.frogX = this.checkpointX;
    this.frogY = this.checkpointY;
    this.frogVx = 0;
    this.frogVy = 0;
    this.onGround = true;

    const startTex = this.hasVideoAnims ? 'frog_idle__f000' : 'frog_fallback';
    this.frog = this.add.sprite(this.frogX, this.frogY, startTex).setDepth(20);
    this.worldLayer.add(this.frog);

    this.playFrogAnim('frog_idle', true);
    // Start standing on the start pad
    const startPad = this.pads.find((p) => p.def.kind === 'start') ?? null;
    this.standingPad = startPad;
    if (startPad && startPad.def.value !== null) {
      this.lastMultiple = startPad.def.value;
      this.expectedNext = startPad.def.value + this.interval;
    }
  }

  private buildFireflies(): void {
    // 14 ambient pond fireflies + 6 friendly chain guide fireflies
    for (let i = 0; i < 20; i++) {
      const isGuide = i >= 14;
      const x = isGuide ? this.frogX + 60 : Math.random() * this.stage.worldWidth;
      const y = isGuide ? this.frogY - 50 : 120 + Math.random() * (WATER_Y - 180);
      const halo = this.add
        .circle(x, y, isGuide ? 11 : 7, isGuide ? 0xffe97d : 0xdfffa0, isGuide ? 0.35 : 0.22)
        .setDepth(25);
      const dot = this.add
        .circle(x, y, isGuide ? 3.5 : 2.2, 0xfffce0, isGuide ? 0.95 : 0.8)
        .setDepth(26);
      if (isGuide) {
        halo.setVisible(false);
        dot.setVisible(false);
      }
      this.worldLayer.add([halo, dot]);
      this.fireflies.push({
        x,
        y,
        vx: (Math.random() - 0.5) * 24,
        vy: (Math.random() - 0.5) * 16,
        phase: Math.random() * Math.PI * 2,
        guideIndex: isGuide ? i - 14 : -1,
        dot,
        halo,
      });
    }
  }

  private buildHud(): void {
    this.hudRoot = this.add.container(0, 0).setDepth(100);
    this.uiLayer.add(this.hudRoot);

    // Top-left panel: Stage name, hearts, score/stars
    this.topLeftPanel = this.add.container(0, 0);
    const tlBg = this.add.rectangle(0, 0, 224, 72, 0x0e3438, 0.84).setOrigin(0, 0);
    tlBg.setStrokeStyle(2, 0x7fd8b4, 0.85);
    this.stageTitleTxt = this.add.text(12, 8, this.stage.name, {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '18px',
      color: '#fff6c7',
    });
    this.heartsTxt = this.add.text(12, 36, '♥ ♥ ♥', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '18px',
      color: '#ff7b89',
    });
    this.scoreTxt = this.add.text(104, 38, '★ 0   0 pts', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '15px',
      color: '#d9fff0',
    });
    this.topLeftPanel.add([tlBg, this.stageTitleTxt, this.heartsTxt, this.scoreTxt]);
    this.hudRoot.add(this.topLeftPanel);

    // Top-center panel: Skip-Counting Rhythm Bar
    this.topCenterPanel = this.add.container(0, 0);
    const tcBg = this.add.rectangle(0, 0, 396, 82, 0x0e3438, 0.88).setOrigin(0.5, 0);
    tcBg.setStrokeStyle(2, 0x9ce8c2, 0.9);
    this.topCenterPanel.add(tcBg);

    const intervals: SkipInterval[] = [2, 5, 10];
    const startX = -152;
    intervals.forEach((val, idx) => {
      const bx = startX + idx * 66;
      const bg = this.add
        .rectangle(bx, 24, 58, 34, 0x1a5952, 0.95)
        .setStrokeStyle(2, 0x7fd8b4, 0.9)
        .setInteractive({ useHandCursor: true });
      const txt = this.add
        .text(bx, 24, `×${val}`, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '20px',
          color: '#e6fff4',
        })
        .setOrigin(0.5);

      bg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation?.();
        pondAudio.unlockAndStartBgm();
        this.setSkipInterval(val);
      });

      this.intervalBtns.set(val, { bg, txt });
      this.topCenterPanel.add([bg, txt]);
    });

    this.sequenceTxt = this.add
      .text(88, 22, 'Next: 4', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '22px',
        color: '#ffe97d',
      })
      .setOrigin(0.5);
    this.topCenterPanel.add(this.sequenceTxt);

    // Chain & Speed Meter row
    this.chainTxt = this.add
      .text(-182, 59, 'Chain 0', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#b8f7dc',
      })
      .setOrigin(0, 0.5);
    this.boostBarBg = this.add
      .rectangle(-82, 59, 170, 12, 0x082226, 0.95)
      .setOrigin(0, 0.5)
      .setStrokeStyle(1.5, 0x67b89c, 0.8);
    this.boostBarFill = this.add.rectangle(-80, 59, 2, 8, 0x5df29a).setOrigin(0, 0.5);
    this.bubbleStatusTxt = this.add
      .text(102, 59, 'Keys 1/2/3', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#9ad4c8',
      })
      .setOrigin(0, 0.5);
    this.topCenterPanel.add([this.chainTxt, this.boostBarBg, this.boostBarFill, this.bubbleStatusTxt]);
    this.hudRoot.add(this.topCenterPanel);

    // Top-right panel: Mute & Restart buttons
    this.topRightPanel = this.add.container(0, 0);
    const muteBg = this.add
      .rectangle(-96, 24, 44, 44, 0x0e3438, 0.86)
      .setStrokeStyle(2, 0x7fd8b4, 0.85)
      .setInteractive({ useHandCursor: true });
    this.muteBtnTxt = this.add
      .text(-96, 24, pondAudio.isMuted() ? '🔇' : '🔊', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '20px',
        color: '#e8fff5',
      })
      .setOrigin(0.5);
    muteBg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      pondAudio.unlockAndStartBgm();
      const muted = pondAudio.toggleMute();
      this.muteBtnTxt.setText(muted ? '🔇' : '🔊');
    });

    const restartBg = this.add
      .rectangle(-42, 24, 44, 44, 0x0e3438, 0.86)
      .setStrokeStyle(2, 0x7fd8b4, 0.85)
      .setInteractive({ useHandCursor: true });
    const restartTxt = this.add
      .text(-42, 24, '↻', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '24px',
        color: '#fff6c7',
      })
      .setOrigin(0.5);
    restartBg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      pondAudio.unlockAndStartBgm();
      this.scene.restart({ stageIndex: this.stageIndex, startMode: 'playing' });
    });

    this.topRightPanel.add([muteBg, this.muteBtnTxt, restartBg, restartTxt]);
    this.hudRoot.add(this.topRightPanel);

    this.refreshHud();
  }

  private buildTouchControls(): void {
    this.touchControlsContainer = this.add.container(0, 0).setDepth(110);
    this.uiLayer.add(this.touchControlsContainer);

    const makeBtn = (
      label: string,
      radius: number,
      fillColor: number,
      onDown: () => void,
      onUp: () => void
    ): Phaser.GameObjects.Container => {
      const c = this.add.container(0, 0);
      const circle = this.add
        .circle(0, 0, radius, fillColor, 0.72)
        .setStrokeStyle(3, 0xe8ffde, 0.88)
        .setInteractive({ useHandCursor: true });
      const txt = this.add
        .text(0, 0, label, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: radius >= 36 ? '22px' : '26px',
          color: '#ffffff',
          stroke: '#0d362c',
          strokeThickness: 4,
        })
        .setOrigin(0.5);
      c.add([circle, txt]);

      circle.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation?.();
        pondAudio.unlockAndStartBgm();
        circle.setScale(0.92);
        onDown();
      });
      circle.on('pointerup', () => {
        circle.setScale(1);
        onUp();
      });
      circle.on('pointerout', () => {
        circle.setScale(1);
        onUp();
      });
      return c;
    };

    this.touchLeftBtn = makeBtn(
      '◀',
      32,
      0x1a685b,
      () => {
        this.touchLeft = true;
      },
      () => {
        this.touchLeft = false;
      }
    );
    this.touchRightBtn = makeBtn(
      '▶',
      32,
      0x1a685b,
      () => {
        this.touchRight = true;
      },
      () => {
        this.touchRight = false;
      }
    );
    this.touchJumpBtn = makeBtn(
      'HOP',
      38,
      0x2f9b5e,
      () => {
        this.touchJumpJustPressed = true;
        this.touchJumpHeld = true;
      },
      () => {
        this.touchJumpHeld = false;
      }
    );

    this.touchControlsContainer.add([this.touchLeftBtn, this.touchRightBtn, this.touchJumpBtn]);
    this.updateTouchVisibility();
  }

  private updateTouchVisibility(): void {
    const show = this.isTouchDevice && this.screenMode === 'playing';
    this.touchControlsContainer.setVisible(show);
  }

  private setupKeyboard(): void {
    const kb = this.input.keyboard;
    if (!kb) return;
    this.cursors = kb.createCursorKeys();
    this.keyA = kb.addKey(Phaser.Input.Keyboard.KeyCodes.A);
    this.keyD = kb.addKey(Phaser.Input.Keyboard.KeyCodes.D);
    this.keyW = kb.addKey(Phaser.Input.Keyboard.KeyCodes.W);
    this.keySpace = kb.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE);
    this.keyEnter = kb.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER);

    // Interval switching shortcuts: 1/2/3 AND 5/0 AND Q/E
    kb.on('keydown-ONE', () => this.handleIntervalHotkey(2));
    kb.on('keydown-TWO', () => this.handleIntervalHotkey(5));
    kb.on('keydown-THREE', () => this.handleIntervalHotkey(10));
    kb.on('keydown-FIVE', () => this.handleIntervalHotkey(5));
    kb.on('keydown-ZERO', () => this.handleIntervalHotkey(10));
    kb.on('keydown-Q', () => this.cycleInterval(-1));
    kb.on('keydown-E', () => this.cycleInterval(1));

    // Unlock audio on first pointer or key gesture
    this.input.once('pointerdown', () => {
      pondAudio.unlockAndStartBgm();
    });
    kb.once('keydown', () => {
      pondAudio.unlockAndStartBgm();
    });
  }

  private handleIntervalHotkey(val: SkipInterval): void {
    if (this.screenMode !== 'playing') return;
    pondAudio.unlockAndStartBgm();
    this.setSkipInterval(val);
  }

  private cycleInterval(dir: number): void {
    if (this.screenMode !== 'playing') return;
    const order: SkipInterval[] = [2, 5, 10];
    const idx = order.indexOf(this.interval);
    const next = order[(idx + dir + order.length) % order.length];
    this.setSkipInterval(next);
  }

  public setSkipInterval(val: SkipInterval): void {
    if (this.interval === val) return;
    this.interval = val;
    pondAudio.playIntervalSwitch();
    // If currently standing on a pad that is a valid multiple of the new interval, continue from it!
    if (this.standingPad && this.standingPad.def.value !== null) {
      if (this.standingPad.def.value % val === 0) {
        this.lastMultiple = this.standingPad.def.value;
        this.expectedNext = this.standingPad.def.value + val;
      } else {
        this.lastMultiple = null;
        this.expectedNext = null;
        this.chain = 0;
      }
    } else if (this.lastMultiple !== null && this.lastMultiple % val === 0) {
      this.expectedNext = this.lastMultiple + val;
    } else {
      this.lastMultiple = null;
      this.expectedNext = null;
    }
    this.spawnFloatingText(this.frogX, this.frogY - 82, `Counting by ${val}s!`, '#ffe97d');
    this.refreshHud();
  }

  private layoutViewport(w: number, h: number): void {
    if (!this.cameras?.main || !this.uiCam) return;

    this.cameras.main.setViewport(0, 0, w, h);
    this.uiCam.setViewport(0, 0, w, h);

    // Scale world camera cleanly to fill viewport height while showing generous horizontal pond view
    const worldZoom = Phaser.Math.Clamp(h / 660, 0.56, 1.35);
    this.cameras.main.setZoom(worldZoom);
    this.cameras.main.setBounds(0, 0, this.stage.worldWidth, WORLD_HEIGHT);

    // Responsive HUD layout
    const compact = w < 860 || h < 480;
    const hudScale = compact ? Math.min(0.84, w / 860) : 1;
    const safeTop = compact ? 10 : 14;
    // Leave top-left breathing room on phones for host Play menu
    const safeLeft = compact ? 52 : 16;

    this.topLeftPanel.setPosition(safeLeft, safeTop).setScale(hudScale);
    this.topCenterPanel.setPosition(w / 2, safeTop).setScale(hudScale);
    this.topRightPanel.setPosition(w - 14, safeTop).setScale(hudScale);

    // Prevent top-left and top-center overlap on very narrow viewports
    const leftRightEdge = safeLeft + 224 * hudScale;
    const centerLeftEdge = w / 2 - 198 * hudScale;
    if (leftRightEdge + 8 > centerLeftEdge) {
      this.topCenterPanel.setPosition(w / 2 + (leftRightEdge - centerLeftEdge) * 0.45, safeTop);
    }

    // Position touch buttons in bottom corners
    const padBottom = Math.max(54, h * 0.14);
    this.touchLeftBtn.setPosition(54, h - padBottom);
    this.touchRightBtn.setPosition(136, h - padBottom);
    this.touchJumpBtn.setPosition(w - 64, h - padBottom);

    // Center active overlay
    this.overlayContainer.setPosition(w / 2, h / 2);
    const overlayScale = Phaser.Math.Clamp(Math.min(w / 760, h / 540), 0.62, 1.05);
    this.overlayContainer.setScale(overlayScale);

    // Update control hint text for pointer type
    this.bubbleStatusTxt.setText(this.isTouchDevice ? 'Tap ×2/×5/×10' : 'Keys 1/2/3');
  }

  private showTitleOverlay(): void {
    this.overlayContainer.removeAll(true);
    this.hudRoot.setVisible(false);
    this.updateTouchVisibility();

    const plate = this.add
      .rectangle(0, 0, 560, 390, 0x0d363a, 0.88)
      .setStrokeStyle(4, 0x9ce8c2, 0.95);
    const innerBorder = this.add
      .rectangle(0, 0, 542, 372, 0x12474a, 0.35)
      .setStrokeStyle(2, 0xf7df7e, 0.65);

    const title = this.add
      .text(0, -134, 'Lily Pad Leap', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '54px',
        color: '#fff6be',
        stroke: '#0d362c',
        strokeThickness: 8,
      })
      .setOrigin(0.5);

    const subtitle = this.add
      .text(0, -82, 'Skip-Counting Pond Adventure (2s, 5s & 10s)', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '18px',
        color: '#b8f7dc',
      })
      .setOrigin(0.5);

    const instructions = this.add
      .text(
        0,
        -24,
        this.isTouchDevice
          ? 'Hop on multiples of your rhythm to build speed!\nOff-sequence pads sink into the pond.'
          : 'Move: Arrow Keys / A-D   •   Hop: Space / W / Up\nSwitch Rhythm: 1 (×2), 2 (×5), 3 (×10) or click HUD',
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '15px',
          color: '#e6fff4',
          align: 'center',
          lineSpacing: 6,
        }
      )
      .setOrigin(0.5);

    // Stage selector pills
    const stageLabel = this.add
      .text(0, 32, 'Choose Pond:', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#ffe97d',
      })
      .setOrigin(0.5);

    const stageItems: Phaser.GameObjects.GameObject[] = [
      plate,
      innerBorder,
      title,
      subtitle,
      instructions,
      stageLabel,
    ];

    const pillLabels = ['1: 2s', '2: 5s', '3: 10s', '4: Mixed'];
    pillLabels.forEach((lbl, idx) => {
      const px = -168 + idx * 112;
      const isSelected = idx === this.stageIndex;
      const pillBg = this.add
        .rectangle(px, 68, 100, 36, isSelected ? 0x2fa866 : 0x16504d, 0.95)
        .setStrokeStyle(2, isSelected ? 0xfff099 : 0x7fd8b4, 0.95)
        .setInteractive({ useHandCursor: true });
      const pillTxt = this.add
        .text(px, 68, lbl, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '18px',
          color: '#ffffff',
        })
        .setOrigin(0.5);

      pillBg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation?.();
        pondAudio.unlockAndStartBgm();
        pondAudio.playIntervalSwitch();
        if (idx !== this.stageIndex) {
          this.scene.restart({ stageIndex: idx, startMode: 'title' });
        }
      });
      stageItems.push(pillBg, pillTxt);
    });

    // Primary Start CTA button
    const startBg = this.add
      .rectangle(0, 138, 230, 56, 0x35b86c, 1)
      .setStrokeStyle(3, 0xfff2a6, 1)
      .setInteractive({ useHandCursor: true });
    const startTxt = this.add
      .text(0, 138, 'Hop In!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '30px',
        color: '#ffffff',
        stroke: '#0e4228',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    startBg.on('pointerover', () => startBg.setFillStyle(0x41cc7a));
    startBg.on('pointerout', () => startBg.setFillStyle(0x35b86c));
    startBg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      pondAudio.unlockAndStartBgm();
      this.startGameplay();
    });

    stageItems.push(startBg, startTxt);
    this.overlayContainer.add(stageItems);
  }

  public startGameplay(): void {
    this.screenMode = 'playing';
    this.overlayContainer.removeAll(true);
    this.hudRoot.setVisible(true);
    this.updateTouchVisibility();
    pondAudio.ensureBgm();
    this.refreshHud();
    this.spawnFloatingText(
      this.frogX + 40,
      this.frogY - 96,
      `${this.stage.recommendedLabel}!`,
      '#fff2a6'
    );
  }

  private showStageClearOverlay(): void {
    this.screenMode = 'stageclear';
    this.overlayContainer.removeAll(true);
    this.updateTouchVisibility();
    pondAudio.playStageClear();

    const hasNext = this.stageIndex < STAGES.length - 1;
    const plate = this.add
      .rectangle(0, 0, 480, 310, 0x0d363a, 0.92)
      .setStrokeStyle(4, 0xffe97d, 0.98);
    const title = this.add
      .text(0, -104, hasNext ? 'Pond Cleared!' : 'All Ponds Cleared!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '42px',
        color: '#fff4a8',
        stroke: '#0d362c',
        strokeThickness: 7,
      })
      .setOrigin(0.5);

    const stats = this.add
      .text(
        0,
        -24,
        `${this.stage.name}\nScore: ${this.score}   •   Blossoms: ★ ${this.stars}\nBest Chain: ×${this.maxChain}`,
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '20px',
          color: '#e6fff4',
          align: 'center',
          lineSpacing: 8,
        }
      )
      .setOrigin(0.5);

    const items: Phaser.GameObjects.GameObject[] = [plate, title, stats];

    if (hasNext) {
      const nextBg = this.add
        .rectangle(-92, 92, 175, 52, 0x35b86c, 1)
        .setStrokeStyle(3, 0xfff2a6, 1)
        .setInteractive({ useHandCursor: true });
      const nextTxt = this.add
        .text(-92, 92, 'Next Pond', {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '24px',
          color: '#ffffff',
        })
        .setOrigin(0.5);
      nextBg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        pointer.event?.stopPropagation?.();
        this.scene.restart({ stageIndex: this.stageIndex + 1, startMode: 'playing' });
      });
      items.push(nextBg, nextTxt);
    }

    const replayX = hasNext ? 102 : 0;
    const replayBg = this.add
      .rectangle(replayX, 92, 165, 52, 0x1d6c66, 1)
      .setStrokeStyle(2, 0x9ce8c2, 1)
      .setInteractive({ useHandCursor: true });
    const replayTxt = this.add
      .text(replayX, 92, hasNext ? 'Replay' : 'Play Again', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '24px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    replayBg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      this.scene.restart({ stageIndex: hasNext ? this.stageIndex : 0, startMode: 'playing' });
    });
    items.push(replayBg, replayTxt);

    this.overlayContainer.add(items);
  }

  private showGameOverOverlay(): void {
    this.screenMode = 'gameover';
    this.overlayContainer.removeAll(true);
    this.updateTouchVisibility();

    const plate = this.add
      .rectangle(0, 0, 440, 280, 0x102e3a, 0.92)
      .setStrokeStyle(4, 0xff9d8a, 0.95);
    const title = this.add
      .text(0, -86, 'Splash! Try Again', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '40px',
        color: '#ffd2c4',
        stroke: '#2e141a',
        strokeThickness: 7,
      })
      .setOrigin(0.5);

    const stats = this.add
      .text(0, -14, `Score: ${this.score}   •   Best Chain: ×${this.maxChain}`, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '19px',
        color: '#e6fff4',
      })
      .setOrigin(0.5);

    const retryBg = this.add
      .rectangle(0, 76, 200, 54, 0x35b86c, 1)
      .setStrokeStyle(3, 0xfff2a6, 1)
      .setInteractive({ useHandCursor: true });
    const retryTxt = this.add
      .text(0, 76, 'Hop Again', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '26px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    retryBg.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      pointer.event?.stopPropagation?.();
      this.scene.restart({ stageIndex: this.stageIndex, startMode: 'playing' });
    });

    this.overlayContainer.add([plate, title, stats, retryBg, retryTxt]);
  }

  private refreshHud(): void {
    this.stageTitleTxt.setText(this.stage.name);
    const hearts = '♥ '.repeat(Math.max(0, this.lives)).trim() || '—';
    this.heartsTxt.setText(hearts);
    this.scoreTxt.setText(`★ ${this.stars}   ${this.score} pts`);

    // Highlight active skip-counting interval button
    this.intervalBtns.forEach(({ bg, txt }, val) => {
      const active = val === this.interval;
      bg.setFillStyle(active ? 0x35b86c : 0x174d48, 0.96);
      bg.setStrokeStyle(active ? 3 : 1.5, active ? 0xfff099 : 0x7fd8b4, 0.95);
      txt.setColor(active ? '#ffffff' : '#bfe8d9');
    });

    if (this.lastMultiple !== null && this.expectedNext !== null) {
      this.sequenceTxt.setText(`${this.lastMultiple} → ${this.expectedNext}`);
    } else {
      this.sequenceTxt.setText(`Any ×${this.interval}`);
    }

    const boostTier = this.getEffectiveBoostTier();
    this.chainTxt.setText(
      this.chain >= 3 ? `Chain ×${this.chain} ✨` : `Chain ×${this.chain}`
    );
    const fillRatio = this.bubbleSlowTimer > 0 ? 0.08 : Phaser.Math.Clamp(this.chain / 4, 0, 1);
    this.boostBarFill.width = Math.max(4, 166 * fillRatio);
    this.boostBarFill.setFillStyle(
      this.bubbleSlowTimer > 0
        ? 0x76c7ff
        : boostTier >= 3
        ? 0xffe966
        : boostTier >= 1
        ? 0x62f29b
        : 0x3eb889
    );

    if (this.bubbleSlowTimer > 0) {
      this.bubbleStatusTxt.setText('Bubble Slow!');
      this.bubbleStatusTxt.setColor('#9ce0ff');
    } else if (this.chain >= 3) {
      this.bubbleStatusTxt.setText('Fireflies Active!');
      this.bubbleStatusTxt.setColor('#ffe97d');
    } else {
      this.bubbleStatusTxt.setText(this.isTouchDevice ? 'Tap ×2/×5/×10' : 'Keys 1/2/3');
      this.bubbleStatusTxt.setColor('#9ad4c8');
    }
  }

  private getEffectiveBoostTier(): number {
    if (this.bubbleSlowTimer > 0) return 0;
    return Math.min(3, Math.max(0, this.chain - 1));
  }

  private playFrogAnim(name: string, force = false): void {
    if (!force && this.currentAnim === name) return;
    this.currentAnim = name;

    const meta = this.animMetas[name];
    if (this.hasVideoAnims && this.anims.exists(name)) {
      this.frog.setOrigin(meta.origin[0], meta.origin[1]);
      this.frog.setScale(1);
      this.frog.play(name, true);
    } else {
      this.frog.setOrigin(0.5, 0.95);
      this.frog.setScale(1);
    }
    this.frog.setFlipX(!this.frogFacingRight);
  }

  update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.timeAcc += dt;

    // Keyboard quick-start on title / restart on gameover / next on stageclear
    if (this.screenMode === 'title') {
      if (
        (this.keySpace && Phaser.Input.Keyboard.JustDown(this.keySpace)) ||
        (this.keyEnter && Phaser.Input.Keyboard.JustDown(this.keyEnter))
      ) {
        pondAudio.unlockAndStartBgm();
        this.startGameplay();
      }
      this.updateAmbientWaterAndFireflies(dt);
      this.updatePads(dt);
      this.updateBlossomsAndBubbles(dt);
      return;
    }

    if (this.screenMode !== 'playing') {
      this.updateAmbientWaterAndFireflies(dt);
      return;
    }

    // Read keyboard + touch + gamepad inputs
    let moveDir = 0;
    if (this.cursors?.left.isDown || this.keyA?.isDown || this.touchLeft) moveDir -= 1;
    if (this.cursors?.right.isDown || this.keyD?.isDown || this.touchRight) moveDir += 1;

    let jumpJustPressed =
      (this.cursors && Phaser.Input.Keyboard.JustDown(this.cursors.up)) ||
      (this.keyW && Phaser.Input.Keyboard.JustDown(this.keyW)) ||
      (this.keySpace && Phaser.Input.Keyboard.JustDown(this.keySpace)) ||
      this.touchJumpJustPressed;
    this.touchJumpJustPressed = false;

    let jumpHeld =
      Boolean(this.cursors?.up.isDown || this.keyW?.isDown || this.keySpace?.isDown || this.touchJumpHeld);

    // Hardware Gamepad support
    const gp = typeof navigator !== 'undefined' ? navigator.getGamepads?.()?.[0] : null;
    if (gp) {
      const axisX = gp.axes[0] ?? 0;
      if (axisX < -0.25 || gp.buttons[14]?.pressed) moveDir = -1;
      else if (axisX > 0.25 || gp.buttons[15]?.pressed) moveDir = 1;
      const gpJump = Boolean(gp.buttons[0]?.pressed || gp.buttons[1]?.pressed);
      if (gpJump && !this.prevGamepadJump) jumpJustPressed = true;
      if (gpJump) jumpHeld = true;
      this.prevGamepadJump = gpJump;

      const gpLB = Boolean(gp.buttons[4]?.pressed);
      const gpRB = Boolean(gp.buttons[5]?.pressed);
      if (gpLB && !this.prevGamepadLB) this.cycleInterval(-1);
      if (gpRB && !this.prevGamepadRB) this.cycleInterval(1);
      this.prevGamepadLB = gpLB;
      this.prevGamepadRB = gpRB;
    }

    // Timers
    if (this.bubbleSlowTimer > 0) {
      this.bubbleSlowTimer = Math.max(0, this.bubbleSlowTimer - dt);
      if (this.bubbleSlowTimer === 0) this.refreshHud();
    }
    if (this.invincibleTimer > 0) {
      this.invincibleTimer = Math.max(0, this.invincibleTimer - dt);
    }
    if (this.animLockTimer > 0) {
      this.animLockTimer = Math.max(0, this.animLockTimer - dt);
    }

    // Speed & jump scaling from chain streak
    const boostTier = this.getEffectiveBoostTier();
    const maxSpeed = BASE_SPEED * (1 + boostTier * 0.14);
    const jumpVel =
      this.bubbleSlowTimer > 0
        ? BASE_JUMP * 0.84
        : BASE_JUMP * (1 + boostTier * 0.065);

    // Horizontal acceleration
    const accel = this.onGround ? 1900 : 1250;
    const targetVx = moveDir * maxSpeed;
    if (moveDir !== 0) {
      this.frogFacingRight = moveDir > 0;
      this.frogVx = Phaser.Math.Linear(this.frogVx, targetVx, Math.min(1, (accel * dt) / maxSpeed));
    } else {
      const friction = this.onGround ? 0.0004 : 0.08;
      this.frogVx *= Math.pow(friction, dt);
      if (Math.abs(this.frogVx) < 6) this.frogVx = 0;
    }

    // Current ripple horizontal push
    for (const cur of this.stage.currents) {
      if (
        this.frogX >= cur.x &&
        this.frogX <= cur.x + cur.width &&
        this.frogY >= WATER_Y - 120
      ) {
        this.frogVx += cur.forceX * dt * 2.6;
      }
    }

    // Coyote time & jump buffering
    if (this.onGround) {
      this.coyoteTimer = 0.11;
    } else {
      this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
    }
    if (jumpJustPressed) {
      this.jumpBufferTimer = 0.13;
    } else {
      this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
    }

    if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
      this.frogVy = jumpVel;
      this.onGround = false;
      this.standingPad = null;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      pondAudio.playHop(boostTier);
      this.spawnRipple(this.frogX, this.frogY + 6, 48, 0x9cf2e6);
      this.playFrogAnim('frog_jump', true);
      this.animLockTimer = 0.25;
    }

    // Variable jump height when releasing jump early
    if (!jumpHeld && this.frogVy < -240) {
      this.frogVy *= 0.9;
    }

    // Apply gravity
    const prevY = this.frogY;
    this.frogVy = Math.min(920, this.frogVy + GRAVITY_Y * dt);
    this.frogX = Phaser.Math.Clamp(this.frogX + this.frogVx * dt, 40, this.stage.worldWidth - 40);
    this.frogY += this.frogVy * dt;

    // Update pads before landing resolution
    this.updatePads(dt);

    // One-way lily pad landing & standing support
    this.resolvePadCollisions(prevY);

    // Check water splash fall
    if (this.frogY > WATER_Y + 46) {
      this.handleWaterFall();
    }

    // Check blossoms & bubble traps
    this.updateBlossomsAndBubbles(dt);

    // Update frog sprite position & animation
    this.frog.setPosition(this.frogX, this.frogY);
    this.frog.setFlipX(!this.frogFacingRight);

    if (this.animLockTimer <= 0) {
      if (!this.onGround) {
        this.playFrogAnim('frog_jump');
      } else if (Math.abs(this.frogVx) > 28) {
        this.playFrogAnim('frog_hop');
        // Match gait speed cleanly
        const hopMeta = this.animMetas['frog_hop'];
        const cycleSec = hopMeta?.cycleSeconds ?? 0.5;
        const stride = hopMeta?.strideHeights ?? 1.4;
        const rate = Phaser.Math.Clamp((Math.abs(this.frogVx) * cycleSec) / (stride * 78), 0.7, 1.85);
        this.frog.anims.timeScale = rate;
      } else {
        this.playFrogAnim('frog_idle');
        this.frog.anims.timeScale = 1;
      }
    }

    // Speed-chain glowing emerald sparkle trail
    if (boostTier >= 2 && (Math.abs(this.frogVx) > 150 || !this.onGround)) {
      this.trailTimer -= dt;
      if (this.trailTimer <= 0) {
        this.trailTimer = 0.06;
        const p = this.add
          .circle(this.frogX, this.frogY - 24, 4.5, boostTier >= 3 ? 0xffe966 : 0x62f29b, 0.85)
          .setDepth(18);
        this.worldLayer.add(p);
        this.tweens.add({
          targets: p,
          alpha: 0,
          scale: 0.2,
          y: p.y + 10,
          duration: 280,
          onComplete: () => p.destroy(),
        });
      }
    }

    // Ambient water shimmer & fireflies
    this.updateAmbientWaterAndFireflies(dt);
  }

  private resolvePadCollisions(prevY: number): void {
    let landedPad: PadEntity | null = null;
    const halfBody = FROG_BODY_W * 0.42;

    if (this.frogVy >= 0) {
      for (const pad of this.pads) {
        if (pad.state === 'submerged') continue;
        if (pad.def.kind === 'bonus' && !pad.bonusActive) continue;

        const padTop = pad.currentY - 4;
        const halfPad = pad.width * 0.5;
        const withinX = this.frogX + halfBody >= pad.def.x - halfPad && this.frogX - halfBody <= pad.def.x + halfPad;
        const crossedTop = prevY <= padTop + 18 && this.frogY >= padTop - 4;

        if (withinX && crossedTop) {
          landedPad = pad;
          break;
        }
      }
    }

    if (landedPad) {
      const wasAirborne = !this.onGround || this.standingPad !== landedPad;
      this.frogY = landedPad.currentY - 4;
      this.frogVy = 0;
      this.onGround = true;
      this.standingPad = landedPad;

      if (wasAirborne) {
        this.onPadLanded(landedPad);
      }
    } else {
      // Check if still standing on current pad
      if (this.onGround && this.standingPad) {
        const pad = this.standingPad;
        const halfPad = pad.width * 0.5;
        const stillOnX =
          this.frogX + halfBody >= pad.def.x - halfPad &&
          this.frogX - halfBody <= pad.def.x + halfPad;
        if (!stillOnX || pad.state === 'submerged' || (pad.def.kind === 'bonus' && !pad.bonusActive)) {
          this.onGround = false;
          this.standingPad = null;
        } else {
          this.frogY = pad.currentY - 4;
          this.frogVy = 0;
        }
      }
    }
  }

  private onPadLanded(pad: PadEntity): void {
    // Goal pad!
    if (pad.def.kind === 'goal') {
      this.score += 150 + this.chain * 20;
      this.refreshHud();
      this.spawnRipple(pad.def.x, pad.currentY + 12, 110, 0xffe97d);
      this.showStageClearOverlay();
      return;
    }

    const val = pad.def.value;
    if (val === null) return;

    const isMultiple = val % this.interval === 0;
    if (!isMultiple) {
      // Off-sequence! Pad wobbles and sinks into the pond!
      pad.state = 'sinking';
      pad.sinkTimer = 0;
      this.chain = 0;
      this.lastMultiple = null;
      this.expectedNext = null;
      pondAudio.playSinkWarn();
      this.playFrogAnim('frog_hurt', true);
      this.animLockTimer = 0.35;
      pad.sprite.setTint(0xff9c84);
      this.spawnRipple(pad.def.x, pad.currentY + 10, 72, 0xff8e72);
      this.spawnFloatingText(pad.def.x, pad.currentY - 56, `Not ×${this.interval}!`, '#ff9c84');
      this.refreshHud();
      return;
    }

    // Valid multiple! Support frog, spring bounce, update checkpoint & chain!
    this.checkpointX = pad.def.x;
    this.checkpointY = pad.baseY - 6;
    this.checkpointVal = val;

    // Gentle dip tween on landing
    this.tweens.add({
      targets: pad.sprite,
      y: 7,
      duration: 90,
      yoyo: true,
      ease: 'Sine.easeOut',
    });

    if (this.lastMultiple === val && pad.visited) {
      // Resting on the same pad
      this.spawnRipple(pad.def.x, pad.currentY + 10, 44, 0x9cf2e6);
      return;
    }

    pad.visited = true;

    if (this.expectedNext !== null && val === this.expectedNext) {
      // Consecutive true multiple! Extend chain!
      this.chain += 1;
      this.maxChain = Math.max(this.maxChain, this.chain);
      this.lastMultiple = val;
      this.expectedNext = val + this.interval;
      const pts = 25 * this.chain;
      this.score += pts;
      pondAudio.playCorrect(this.chain);
      this.spawnRipple(pad.def.x, pad.currentY + 10, 76, this.chain >= 3 ? 0xffe97d : 0x62f29b);
      this.spawnFloatingText(
        pad.def.x,
        pad.currentY - 58,
        this.chain >= 2 ? `CHAIN ×${this.chain}! +${pts}` : `+${pts}`,
        this.chain >= 3 ? '#ffe97d' : '#8cffb8'
      );
    } else {
      // Valid starting multiple (or skipped to another multiple of active interval)
      this.chain = 1;
      this.maxChain = Math.max(this.maxChain, 1);
      this.lastMultiple = val;
      this.expectedNext = val + this.interval;
      this.score += 20;
      pondAudio.playCorrect(1);
      this.spawnRipple(pad.def.x, pad.currentY + 10, 58, 0x7ef5c4);
      this.spawnFloatingText(pad.def.x, pad.currentY - 54, `${val}! Next: ${val + this.interval}`, '#c2ffe0');
    }

    // Highlight checkpoint hint if present
    if (pad.def.hintInterval && pad.def.hintInterval !== this.interval) {
      this.spawnFloatingText(
        pad.def.x,
        pad.currentY - 92,
        `Switch to ×${pad.def.hintInterval} ahead!`,
        '#fff2a6'
      );
    }

    this.refreshHud();
  }

  private handleWaterFall(): void {
    pondAudio.playSplash();
    this.spawnRipple(this.frogX, WATER_Y + 6, 96, 0xa8f4ff);
    this.chain = 0;
    this.lives -= 1;
    this.bubbleSlowTimer = 0;

    if (this.lives <= 0) {
      this.refreshHud();
      this.showGameOverOverlay();
      return;
    }

    // Respawn on last safe lily pad
    this.frogX = this.checkpointX;
    this.frogY = this.checkpointY - 24;
    this.frogVx = 0;
    this.frogVy = 0;
    this.onGround = false;
    this.standingPad = null;
    this.invincibleTimer = 1.0;
    if (this.checkpointVal !== null && this.checkpointVal % this.interval === 0) {
      this.lastMultiple = this.checkpointVal;
      this.expectedNext = this.checkpointVal + this.interval;
    } else {
      this.lastMultiple = null;
      this.expectedNext = null;
    }

    // Restore any sunken pads so player is never trapped
    for (const pad of this.pads) {
      if (pad.state !== 'idle') {
        pad.state = 'idle';
        pad.sinkTimer = 0;
        pad.mossSubmerge = 0;
        pad.sprite.clearTint();
        pad.container.setAlpha(pad.def.kind === 'bonus' && !pad.bonusActive ? 0.24 : 1);
      }
    }

    this.playFrogAnim('frog_hurt', true);
    this.animLockTimer = 0.4;
    this.spawnFloatingText(this.frogX, this.frogY - 56, 'Splash!', '#9ce0ff');
    this.refreshHud();
  }

  private updatePads(dt: number): void {
    const firefliesActive = this.chain >= 3;

    for (const pad of this.pads) {
      pad.bobPhase += dt * 2.1;
      const gentleBob = Math.sin(pad.bobPhase) * 3.2;

      // Hidden firefly bonus pad illumination
      if (pad.def.kind === 'bonus') {
        if (firefliesActive && !pad.bonusActive) {
          pad.bonusActive = true;
          this.tweens.add({
            targets: pad.container,
            alpha: 1,
            duration: 320,
          });
          this.spawnRipple(pad.def.x, pad.baseY, 64, 0xffe97d);
        } else if (!firefliesActive && pad.bonusActive && this.standingPad !== pad) {
          pad.bonusActive = false;
          this.tweens.add({
            targets: pad.container,
            alpha: 0.24,
            duration: 420,
          });
        }
      }

      // Off-sequence sinking pads
      if (pad.state === 'sinking') {
        pad.sinkTimer += dt;
        const progress = Math.min(1, pad.sinkTimer / 0.65);
        const wobbleX = Math.sin(pad.sinkTimer * 44) * 5 * (1 - progress * 0.4);
        pad.currentY = pad.baseY + progress * 72;
        pad.container.setPosition(pad.def.x + wobbleX, pad.currentY);
        pad.container.setAlpha(1 - progress * 0.85);
        if (pad.sinkTimer >= 0.65) {
          pad.state = 'submerged';
          pad.sinkTimer = 0;
          this.spawnRipple(pad.def.x, WATER_Y + 4, 65, 0x8de8ff);
        }
        continue;
      }

      if (pad.state === 'submerged') {
        pad.sinkTimer += dt;
        if (pad.sinkTimer >= 2.8) {
          // Resurface cleanly
          pad.state = 'idle';
          pad.sinkTimer = 0;
          pad.sprite.clearTint();
          pad.container.setAlpha(1);
          pad.currentY = pad.baseY;
          pad.container.setPosition(pad.def.x, pad.currentY);
        }
        continue;
      }

      // Sinking moss pad slowly submerges while frog stands on it
      if (pad.def.kind === 'moss') {
        if (this.standingPad === pad && this.screenMode === 'playing') {
          pad.mossSubmerge += dt * 44;
          const wobble = Math.sin(this.timeAcc * 22) * 2.5;
          pad.currentY = pad.baseY + pad.mossSubmerge;
          pad.container.setPosition(pad.def.x + wobble, pad.currentY);
          if (pad.mossSubmerge > 64) {
            pad.state = 'submerged';
            pad.sinkTimer = 0;
            pad.mossSubmerge = 0;
            pad.container.setAlpha(0.15);
            this.onGround = false;
            this.standingPad = null;
          }
          continue;
        } else if (pad.mossSubmerge > 0) {
          pad.mossSubmerge = Math.max(0, pad.mossSubmerge - dt * 36);
        }
      }

      pad.currentY = pad.baseY + gentleBob + pad.mossSubmerge;
      pad.container.setPosition(pad.def.x, pad.currentY);

      // Highlight expected next multiple subtly with a golden glow ring
      if (
        this.screenMode === 'playing' &&
        pad.def.value !== null &&
        this.expectedNext !== null &&
        pad.def.value === this.expectedNext &&
        pad.bonusActive
      ) {
        pad.glowRing.setFillStyle(0xffe97d, 0.34 + Math.sin(this.timeAcc * 6) * 0.14);
      } else {
        pad.glowRing.setFillStyle(0x0b3c3c, 0.28);
      }
    }
  }

  private updateBlossomsAndBubbles(dt: number): void {
    // 1. Floating Blossoms
    for (const bl of this.blossoms) {
      if (bl.collected) continue;
      bl.bobPhase += dt * 2.6;
      const y = bl.baseY + Math.sin(bl.bobPhase) * 8;
      bl.sprite.setY(y);
      bl.glow.setY(y);

      const shouldBloom = this.chain >= bl.def.requiresChain;
      if (shouldBloom !== bl.bloomed) {
        bl.bloomed = shouldBloom;
        bl.glow.setVisible(shouldBloom);
        this.tweens.add({
          targets: bl.sprite,
          scale: shouldBloom ? 0.22 : 0.13,
          alpha: shouldBloom ? 1 : 0.62,
          duration: 240,
          ease: 'Back.easeOut',
        });
      }

      if (bl.bloomed && this.screenMode === 'playing') {
        const dx = this.frogX - bl.def.x;
        const dy = this.frogY - 30 - y;
        if (dx * dx + dy * dy < 44 * 44) {
          bl.collected = true;
          bl.sprite.setVisible(false);
          bl.glow.setVisible(false);
          this.stars += 1;
          this.score += 50;
          pondAudio.playBlossom();
          this.spawnFloatingText(bl.def.x, y - 22, '★ +50', '#ffd1eb');
          this.refreshHud();
        }
      }
    }

    // 2. Bubble Traps
    for (const bub of this.bubbles) {
      bub.phase += dt * bub.def.speed;
      const y = bub.baseY + Math.sin(bub.phase) * bub.def.bobRange;
      bub.sprite.setY(y);
      bub.sprite.setRotation(Math.sin(bub.phase * 0.8) * 0.12);

      if (bub.cooldown > 0) {
        bub.cooldown = Math.max(0, bub.cooldown - dt);
        bub.sprite.setAlpha(bub.cooldown > 0 ? 0.2 : 0.95);
        continue;
      }

      if (this.screenMode === 'playing' && this.invincibleTimer <= 0) {
        const dx = this.frogX - bub.def.x;
        const dy = this.frogY - 28 - y;
        if (dx * dx + dy * dy < 38 * 38) {
          bub.cooldown = 3.0;
          this.bubbleSlowTimer = 2.0;
          pondAudio.playBubblePop();
          this.spawnRipple(bub.def.x, y, 52, 0xa8e8ff);
          this.spawnFloatingText(bub.def.x, y - 24, 'Bubble Trap!', '#a8e8ff');
          this.refreshHud();
        }
      }
    }
  }

  private updateAmbientWaterAndFireflies(dt: number): void {
    // Scroll water texture gently for rippling shader feel
    this.waterTile.tilePositionX += dt * 18;
    this.waterTile.tilePositionY = Math.sin(this.timeAcc * 1.4) * 5;

    // Draw sunlit watercolor shimmer lines & expanding splash rings
    const g = this.waterOverlayGfx;
    g.clear();

    const camLeft = this.cameras.main.scrollX - 100;
    const camRight = camLeft + this.scale.width / this.cameras.main.zoom + 240;

    // Shimmer wave ribbons
    g.lineStyle(2.5, 0xe8fff8, 0.24);
    for (let row = 0; row < 4; row++) {
      const ry = WATER_Y + 14 + row * 32;
      const step = 110;
      const firstX = Math.floor(camLeft / step) * step;
      for (let x = firstX; x < camRight; x += step) {
        const wave = Math.sin(this.timeAcc * 2.2 + x * 0.015 + row * 1.7) * 10;
        g.beginPath();
        g.moveTo(x + wave, ry);
        g.lineTo(x + wave + 46, ry);
        g.strokePath();
      }
    }

    // Expanding concentric splash rings
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i];
      r.radius += dt * 95;
      r.alpha = Math.max(0, 1 - r.radius / r.maxRadius) * 0.72;
      if (r.radius >= r.maxRadius) {
        this.ripples.splice(i, 1);
        continue;
      }
      g.lineStyle(2.5, r.color, r.alpha);
      g.strokeEllipse(r.x, r.y, r.radius * 2, r.radius * 0.52);
    }

    // Current ripple directional flow streaks
    const cg = this.currentGfx;
    cg.clear();
    for (const cur of this.stage.currents) {
      const dir = Math.sign(cur.forceX);
      cg.lineStyle(3, 0xb8f6ff, 0.55);
      for (let k = 0; k < 5; k++) {
        const offset = ((this.timeAcc * 75 * dir + k * 68) % cur.width + cur.width) % cur.width;
        const sx = cur.x + offset;
        const sy = WATER_Y + 6 + (k % 3) * 18;
        const len = 28 * dir;
        cg.beginPath();
        cg.moveTo(sx, sy);
        cg.lineTo(sx + len, sy);
        // Little arrow chevron
        cg.lineTo(sx + len - 7 * dir, sy - 4);
        cg.moveTo(sx + len, sy);
        cg.lineTo(sx + len - 7 * dir, sy + 4);
        cg.strokePath();
      }
    }

    // Update drifting & friendly chain fireflies
    const showGuides = this.chain >= 3 && this.screenMode === 'playing';
    for (const ff of this.fireflies) {
      ff.phase += dt * 3.4;
      const pulse = 0.55 + Math.sin(ff.phase) * 0.45;

      if (ff.guideIndex >= 0) {
        ff.dot.setVisible(showGuides);
        ff.halo.setVisible(showGuides);
        if (showGuides) {
          const angle = this.timeAcc * 2.4 + ff.guideIndex * ((Math.PI * 2) / 6);
          const targetX = this.frogX + 68 + Math.cos(angle) * 52;
          const targetY = this.frogY - 68 + Math.sin(angle * 1.3) * 32;
          ff.x = Phaser.Math.Linear(ff.x, targetX, Math.min(1, dt * 4.5));
          ff.y = Phaser.Math.Linear(ff.y, targetY, Math.min(1, dt * 4.5));
          ff.dot.setPosition(ff.x, ff.y).setAlpha(0.75 + pulse * 0.25);
          ff.halo.setPosition(ff.x, ff.y).setAlpha(0.2 + pulse * 0.28);
        }
      } else {
        ff.x += ff.vx * dt;
        ff.y += (ff.vy + Math.sin(ff.phase * 0.7) * 10) * dt;
        if (ff.x < 0) ff.x = this.stage.worldWidth;
        if (ff.x > this.stage.worldWidth) ff.x = 0;
        if (ff.y < 80) ff.y = WATER_Y - 80;
        if (ff.y > WATER_Y - 40) ff.y = 110;
        ff.dot.setPosition(ff.x, ff.y).setAlpha(0.4 + pulse * 0.55);
        ff.halo.setPosition(ff.x, ff.y).setAlpha(0.1 + pulse * 0.22);
      }
    }
  }

  private spawnRipple(x: number, y: number, maxRadius: number, color: number): void {
    this.ripples.push({ x, y, radius: 10, maxRadius, alpha: 0.75, color });
  }

  private spawnFloatingText(x: number, y: number, message: string, color: string): void {
    const txt = this.add
      .text(x, y, message, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '24px',
        color,
        stroke: '#0d342c',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(35);
    this.worldLayer.add(txt);

    this.tweens.add({
      targets: txt,
      y: y - 44,
      alpha: 0,
      duration: 950,
      ease: 'Cubic.easeOut',
      onComplete: () => txt.destroy(),
    });
  }

  private getSnapshot(): GameStateSnapshot {
    return {
      screen: this.screenMode,
      score: this.score,
      stars: this.stars,
      lives: this.lives,
      stageIndex: this.stageIndex,
      stageName: this.stage.name,
      interval: this.interval,
      chain: this.chain,
      maxChain: this.maxChain,
      lastMultiple: this.lastMultiple,
      expectedNext: this.expectedNext,
      boostTier: this.getEffectiveBoostTier(),
      bubbleSlowTimer: this.bubbleSlowTimer,
      player: {
        x: Math.round(this.frogX),
        y: Math.round(this.frogY),
        vx: Math.round(this.frogVx),
        vy: Math.round(this.frogVy),
        onGround: this.onGround,
      },
    };
  }

  private registerWindowHandle(): void {
    const scene = this;
    window.game = {
      get state(): GameStateSnapshot {
        return scene.getSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause(): void {
        scene.paused = true;
      },
      resume(): void {
        scene.paused = false;
      },
      startStage(index?: number): void {
        const idx = index ?? scene.stageIndex;
        if (idx === scene.stageIndex && scene.screenMode === 'title') {
          scene.startGameplay();
        } else {
          scene.scene.restart({ stageIndex: idx, startMode: 'playing' });
        }
      },
      setInterval(val: SkipInterval): void {
        scene.setSkipInterval(val);
      },
    };
  }
}
