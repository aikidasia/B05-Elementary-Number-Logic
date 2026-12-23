import Phaser from 'phaser';
import { kitchenAudio } from '../audio';
import { formatCupsVerbose, generateRecipe, VESSEL_CONFIGS } from '../recipes';
import { loadRecords, saveRecords } from '../storage';
import type {
  ChefMood,
  GameScreen,
  GameStateSnapshot,
  PersistentRecords,
  RecipeOrder,
  VesselConfig,
  VesselId,
  VesselState,
} from '../types';

interface VesselNode {
  config: VesselConfig;
  state: VesselState;
  container: Phaser.GameObjects.Container;
  halo: Phaser.GameObjects.Graphics;
  sprite: Phaser.GameObjects.Image;
  liquidGfx: Phaser.GameObjects.Graphics;
  etchingGfx: Phaser.GameObjects.Graphics;
  etchingLabels: Phaser.GameObjects.Text[];
  namePlateBg: Phaser.GameObjects.Graphics;
  nameText: Phaser.GameObjects.Text;
  volumeText: Phaser.GameObjects.Text;
  emptyBtn: Phaser.GameObjects.Container;
  emptyBtnBg: Phaser.GameObjects.Graphics;
  emptyBtnText: Phaser.GameObjects.Text;
  baseX: number;
  baseY: number;
  spriteScale: number;
  hitRadius: number;
}

interface PourStreamEffect {
  fromX: number;
  fromY: number;
  toX: number;
  toY: number;
  elapsed: number;
  duration: number;
  color: number;
}

const ORDER_TIME_BY_TIER: Record<number, number> = {
  1: 65,
  2: 60,
  3: 55,
  4: 50,
};

export class KitchenScene extends Phaser.Scene {
  private screen: GameScreen = 'title';
  private paused = false;
  private chartOpen = false;
  private score = 0;
  private lives = 3;
  private streak = 0;
  private orderNumber = 1;
  private ordersCompleted = 0;
  private timeRemaining = 65;
  private currentRecipe: RecipeOrder = generateRecipe(1);
  private records: PersistentRecords = { highScore: 0, bestStreak: 0, ordersCompleted: 0 };

  private selectedVessel: VesselId | null = null;
  private dragSource: VesselId | null = null;
  private dragHoverTarget: VesselId | null = null;
  private pointerDownPos = { x: 0, y: 0 };
  private isDragging = false;

  // Scene display objects
  private bgImage!: Phaser.GameObjects.Image;
  private hearthGlow!: Phaser.GameObjects.Graphics;
  private hearthFireRect = { x: 0, y: 0, w: 0, h: 0 };
  private ambientTime = 0;

  private vesselNodes = new Map<VesselId, VesselNode>();
  private dragArcGfx!: Phaser.GameObjects.Graphics;
  private pourStreamGfx!: Phaser.GameObjects.Graphics;
  private activeStreams: PourStreamEffect[] = [];

  // Particle emitters
  private emberEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private steamEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private burstEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private sparkEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;

  // Canvas HUD
  private hudContainer!: Phaser.GameObjects.Container;
  private topBarBg!: Phaser.GameObjects.Graphics;
  private orderScrollBg!: Phaser.GameObjects.Graphics;
  private dishNameText!: Phaser.GameObjects.Text;
  private recipeExprText!: Phaser.GameObjects.Text;
  private recipeSubText!: Phaser.GameObjects.Text;

  private scoreText!: Phaser.GameObjects.Text;
  private streakText!: Phaser.GameObjects.Text;
  private livesText!: Phaser.GameObjects.Text;
  private timerBg!: Phaser.GameObjects.Graphics;
  private timerText!: Phaser.GameObjects.Text;

  private chartBtn!: Phaser.GameObjects.Container;
  private chartBtnBg!: Phaser.GameObjects.Graphics;
  private chartBtnText!: Phaser.GameObjects.Text;

  private muteBtn!: Phaser.GameObjects.Container;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;

  private serveBtn!: Phaser.GameObjects.Container;
  private serveBtnBg!: Phaser.GameObjects.Graphics;
  private serveBtnText!: Phaser.GameObjects.Text;
  private servePulsePhase = 0;

  // Head chef portrait & dialogue bubble
  private chefContainer!: Phaser.GameObjects.Container;
  private chefFrameBg!: Phaser.GameObjects.Graphics;
  private chefSprite!: Phaser.GameObjects.Sprite;
  private speechBg!: Phaser.GameObjects.Graphics;
  private speechText!: Phaser.GameObjects.Text;
  private chefMood: ChefMood = 'watchful';
  private chefMessage = 'Fill a vessel from the Kettle, then pour into the Royal Cauldron!';
  private chefMoodTimer = 0;

  // Floating feedback toast
  private toastText!: Phaser.GameObjects.Text;
  private toastTimer = 0;

  // Cached DOM buttons / overlays
  private domBound = false;

  constructor() {
    super({ key: 'KitchenScene' });
  }

  public preload(): void {
    this.load.image('kitchen_hearth', 'assets/backgrounds/kitchen_hearth.png');
    this.load.image('broth_kettle', 'assets/sprites/broth_kettle.png');
    this.load.image('gallon_jug', 'assets/sprites/gallon_jug.png');
    this.load.image('quart_pitcher', 'assets/sprites/quart_pitcher.png');
    this.load.image('pint_mug', 'assets/sprites/pint_mug.png');
    this.load.image('cup_ladle', 'assets/sprites/cup_ladle.png');
    this.load.image('royal_cauldron', 'assets/sprites/royal_cauldron.png');
    this.load.spritesheet('head_chef', 'assets/sprites/head_chef_sheet_4x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  public create(): void {
    // Reset per-run singleton scene state
    this.screen = 'title';
    this.paused = false;
    this.chartOpen = false;
    this.score = 0;
    this.lives = 3;
    this.streak = 0;
    this.orderNumber = 1;
    this.ordersCompleted = 0;
    this.currentRecipe = generateRecipe(1);
    this.timeRemaining = ORDER_TIME_BY_TIER[1];
    this.selectedVessel = null;
    this.dragSource = null;
    this.dragHoverTarget = null;
    this.isDragging = false;
    this.activeStreams = [];
    this.vesselNodes.clear();
    this.ambientTime = 0;
    this.chefMood = 'watchful';
    this.chefMessage = 'Fill a vessel from the Kettle, then pour into the Royal Cauldron!';
    this.chefMoodTimer = 0;
    this.toastTimer = 0;

    this.createParticleTextures();
    this.createBackground();
    this.createParticles();
    this.createVessels();
    this.createStreamLayers();
    this.createHud();
    this.createChefPanel();
    this.bindInputHandlers();
    this.bindDomOverlays();
    this.registerWindowHandle();

    // Initial responsive layout
    this.layoutScene(this.scale.width, this.scale.height);
    this.scale.on('resize', this.handleResize, this);
    this.events.once(Phaser.Scenes.Events.SHUTDOWN, this.onShutdown, this);

    // Load persistent records & enable Start button
    kitchenAudio.preload();
    loadRecords().then((recs) => {
      this.records = recs;
      this.updateTitleBestScore();
    });

    const startBtn = document.getElementById('btn-start') as HTMLButtonElement | null;
    if (startBtn) {
      startBtn.disabled = false;
    }

    // Device-aware hint copy
    const hintEl = document.getElementById('title-control-hint');
    if (hintEl && window.matchMedia?.('(pointer: coarse)').matches) {
      hintEl.textContent =
        'Tap or drag a vessel to pour into another. Match the Royal Cauldron volume, then tap Serve!';
    }

    this.setHudVisible(false);
    this.showOverlay('title');
  }

  private onShutdown(): void {
    this.scale.off('resize', this.handleResize, this);
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    if (!this.scene || !this.scene.isActive()) return;
    this.layoutScene(gameSize.width, gameSize.height);
  }

  private createParticleTextures(): void {
    if (!this.textures.exists('pt_circle')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillCircle(12, 12, 12);
      g.generateTexture('pt_circle', 24, 24);
      g.destroy();
    }
    if (!this.textures.exists('pt_spark')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillPoints(
        [
          new Phaser.Math.Vector2(12, 0),
          new Phaser.Math.Vector2(15, 9),
          new Phaser.Math.Vector2(24, 12),
          new Phaser.Math.Vector2(15, 15),
          new Phaser.Math.Vector2(12, 24),
          new Phaser.Math.Vector2(9, 15),
          new Phaser.Math.Vector2(0, 12),
          new Phaser.Math.Vector2(9, 9),
        ],
        true,
      );
      g.generateTexture('pt_spark', 24, 24);
      g.destroy();
    }
  }

  private createBackground(): void {
    this.bgImage = this.add.image(0, 0, 'kitchen_hearth').setOrigin(0.5, 0.5).setDepth(0);
    this.hearthGlow = this.add.graphics().setDepth(1);
  }

  private createParticles(): void {
    this.emberEmitter = this.add
      .particles(0, 0, 'pt_circle', {
        lifespan: { min: 1400, max: 2600 },
        speedY: { min: -48, max: -18 },
        speedX: { min: -16, max: 16 },
        scale: { start: 0.28, end: 0.04 },
        alpha: { start: 0.85, end: 0 },
        tint: [0xffb347, 0xff6b1a, 0xffe066],
        frequency: 160,
        quantity: 1,
        blendMode: 'ADD',
      })
      .setDepth(2);

    this.steamEmitter = this.add
      .particles(0, 0, 'pt_circle', {
        lifespan: { min: 1200, max: 2100 },
        speedY: { min: -36, max: -16 },
        speedX: { min: -10, max: 10 },
        scale: { start: 0.25, end: 0.95 },
        alpha: { start: 0.22, end: 0 },
        tint: 0xfff3d6,
        frequency: 260,
        quantity: 1,
      })
      .setDepth(4);

    this.burstEmitter = this.add
      .particles(0, 0, 'pt_circle', {
        lifespan: { min: 350, max: 700 },
        speed: { min: 65, max: 210 },
        angle: { min: 200, max: 340 },
        gravityY: 360,
        scale: { start: 0.42, end: 0.08 },
        alpha: { start: 0.95, end: 0 },
        tint: [0xf5b82e, 0xe89417, 0xffe484],
        emitting: false,
      })
      .setDepth(18);

    this.sparkEmitter = this.add
      .particles(0, 0, 'pt_spark', {
        lifespan: { min: 500, max: 950 },
        speed: { min: 35, max: 130 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.55, end: 0.05 },
        alpha: { start: 1, end: 0 },
        tint: [0xfff4a3, 0xffd24c, 0xffffff],
        blendMode: 'ADD',
        emitting: false,
      })
      .setDepth(19);
  }

  private createVessels(): void {
    for (const cfg of VESSEL_CONFIGS) {
      const container = this.add.container(0, 0).setDepth(10);
      const halo = this.add.graphics();
      const sprite = this.add.image(0, 0, cfg.textureKey).setOrigin(0.5, 0.92);
      const liquidGfx = this.add.graphics();
      const etchingGfx = this.add.graphics();
      const namePlateBg = this.add.graphics();

      const nameText = this.add
        .text(0, 0, cfg.label, {
          fontFamily: 'SpectralBold, Georgia, serif',
          fontSize: '14px',
          color: '#fbe8c2',
          align: 'center',
        })
        .setOrigin(0.5, 0.5);

      const volumeText = this.add
        .text(0, 0, cfg.isSource ? '∞ Broth' : `0 c`, {
          fontFamily: 'MedievalSharp, Georgia, serif',
          fontSize: '16px',
          color: '#ffd977',
          align: 'center',
        })
        .setOrigin(0.5, 0.5);

      const etchingLabels: Phaser.GameObjects.Text[] = [];
      for (const e of cfg.etchings) {
        const lbl = this.add
          .text(0, 0, e.label, {
            fontFamily: 'SpectralBold, Georgia, serif',
            fontSize: '11px',
            color: '#fff2c9',
            stroke: '#2e1607',
            strokeThickness: 3,
          })
          .setOrigin(0, 0.5);
        etchingLabels.push(lbl);
      }

      // Quick-empty button for non-source vessels
      const emptyBtn = this.add.container(0, 0);
      const emptyBtnBg = this.add.graphics();
      const emptyBtnText = this.add
        .text(0, 0, 'Empty', {
          fontFamily: 'SpectralBold, Georgia, serif',
          fontSize: '12px',
          color: '#ffe8c2',
        })
        .setOrigin(0.5, 0.5);
      emptyBtn.add([emptyBtnBg, emptyBtnText]);
      emptyBtn.setVisible(false);

      container.add([
        halo,
        sprite,
        liquidGfx,
        etchingGfx,
        ...etchingLabels,
        namePlateBg,
        nameText,
        volumeText,
        emptyBtn,
      ]);

      const state: VesselState = {
        id: cfg.id,
        cups: cfg.isSource ? cfg.capacityCups : 0,
        capacityCups: cfg.capacityCups,
        displayCups: cfg.isSource ? cfg.capacityCups : 0,
        glowAlpha: 0,
      };

      const node: VesselNode = {
        config: cfg,
        state,
        container,
        halo,
        sprite,
        liquidGfx,
        etchingGfx,
        etchingLabels,
        namePlateBg,
        nameText,
        volumeText,
        emptyBtn,
        emptyBtnBg,
        emptyBtnText,
        baseX: 0,
        baseY: 0,
        spriteScale: 0.4,
        hitRadius: 70,
      };

      this.vesselNodes.set(cfg.id, node);
    }
  }

  private createStreamLayers(): void {
    this.dragArcGfx = this.add.graphics().setDepth(16);
    this.pourStreamGfx = this.add.graphics().setDepth(17);
  }

  private createHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(25);
    this.topBarBg = this.add.graphics();
    this.orderScrollBg = this.add.graphics();

    this.dishNameText = this.add
      .text(0, 0, '', {
        fontFamily: 'SpectralBold, Georgia, serif',
        fontSize: '14px',
        color: '#6e2c14',
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    this.recipeExprText = this.add
      .text(0, 0, '', {
        fontFamily: 'MedievalSharp, Georgia, serif',
        fontSize: '28px',
        color: '#341506',
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    this.recipeSubText = this.add
      .text(0, 0, '', {
        fontFamily: 'SpectralBold, Georgia, serif',
        fontSize: '13px',
        color: '#73421a',
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    this.scoreText = this.add
      .text(0, 0, 'Score: 0', {
        fontFamily: 'SpectralBold, Georgia, serif',
        fontSize: '17px',
        color: '#fce7be',
        stroke: '#261105',
        strokeThickness: 3,
      })
      .setOrigin(0, 0.5);

    this.streakText = this.add
      .text(0, 0, 'Streak: 0', {
        fontFamily: 'SpectralBold, Georgia, serif',
        fontSize: '14px',
        color: '#ffd166',
        stroke: '#261105',
        strokeThickness: 3,
      })
      .setOrigin(0, 0.5);

    this.livesText = this.add
      .text(0, 0, 'Seals: 3', {
        fontFamily: 'SpectralBold, Georgia, serif',
        fontSize: '15px',
        color: '#ff9b7a',
        stroke: '#261105',
        strokeThickness: 3,
      })
      .setOrigin(0, 0.5);

    this.timerBg = this.add.graphics();
    this.timerText = this.add
      .text(0, 0, '65s', {
        fontFamily: 'MedievalSharp, Georgia, serif',
        fontSize: '24px',
        color: '#fff1cc',
        stroke: '#2a1205',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5);

    // Chart toggle button
    this.chartBtn = this.add.container(0, 0);
    this.chartBtnBg = this.add.graphics();
    this.chartBtnText = this.add
      .text(0, 0, 'Chart', {
        fontFamily: 'SpectralBold, Georgia, serif',
        fontSize: '15px',
        color: '#fff2cf',
      })
      .setOrigin(0.5, 0.5);
    this.chartBtn.add([this.chartBtnBg, this.chartBtnText]);

    // Mute toggle button
    this.muteBtn = this.add.container(0, 0);
    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add
      .text(0, 0, 'Sound', {
        fontFamily: 'SpectralBold, Georgia, serif',
        fontSize: '15px',
        color: '#fff2cf',
      })
      .setOrigin(0.5, 0.5);
    this.muteBtn.add([this.muteBtnBg, this.muteBtnText]);

    // Serve button (wax-seal crimson & gold)
    this.serveBtn = this.add.container(0, 0);
    this.serveBtnBg = this.add.graphics();
    this.serveBtnText = this.add
      .text(0, 0, 'SERVE', {
        fontFamily: 'MedievalSharp, Georgia, serif',
        fontSize: '22px',
        color: '#fff7e0',
        stroke: '#461006',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5);
    this.serveBtn.add([this.serveBtnBg, this.serveBtnText]);

    // Feedback toast
    this.toastText = this.add
      .text(0, 0, '', {
        fontFamily: 'MedievalSharp, Georgia, serif',
        fontSize: '24px',
        color: '#fff4c4',
        stroke: '#331205',
        strokeThickness: 5,
        align: 'center',
      })
      .setOrigin(0.5, 0.5)
      .setAlpha(0);

    this.hudContainer.add([
      this.topBarBg,
      this.orderScrollBg,
      this.dishNameText,
      this.recipeExprText,
      this.recipeSubText,
      this.scoreText,
      this.streakText,
      this.livesText,
      this.timerBg,
      this.timerText,
      this.chartBtn,
      this.muteBtn,
      this.serveBtn,
      this.toastText,
    ]);
    this.hudContainer.setScrollFactor(0, 0, true);
  }

  private createChefPanel(): void {
    this.chefContainer = this.add.container(0, 0).setDepth(24);
    this.chefFrameBg = this.add.graphics();
    this.chefSprite = this.add.sprite(0, 0, 'head_chef', 0).setOrigin(0.5, 0.72);
    this.speechBg = this.add.graphics();
    this.speechText = this.add
      .text(0, 0, this.chefMessage, {
        fontFamily: 'SpectralBold, Georgia, serif',
        fontSize: '14px',
        color: '#341908',
        wordWrap: { width: 250 },
        lineSpacing: 2,
      })
      .setOrigin(0, 0.5);

    this.chefContainer.add([this.chefFrameBg, this.chefSprite, this.speechBg, this.speechText]);
    this.chefContainer.setScrollFactor(0, 0, true);
  }

  private bindInputHandlers(): void {
    // Pointer interactions for vessels + drag-and-drop pouring
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.chartOpen || this.paused) return;
      kitchenAudio.unlockAndStartBgm();

      // Check UI buttons first (Chart, Mute, Serve, Empty buttons)
      if (this.tryHandleHudClick(pointer.x, pointer.y)) return;

      const hitId = this.findVesselAt(pointer.x, pointer.y);
      if (!hitId) {
        this.selectedVessel = null;
        this.refreshAllVesselVisuals();
        return;
      }

      this.pointerDownPos = { x: pointer.x, y: pointer.y };
      const node = this.vesselNodes.get(hitId)!;

      // Right-click empties non-source vessel quickly
      if (pointer.rightButtonDown() && !node.config.isSource && node.state.cups > 0) {
        this.emptyVessel(hitId);
        return;
      }

      // Start potential drag if vessel has liquid to pour
      if (node.config.isSource || node.state.cups > 0) {
        this.dragSource = hitId;
        this.isDragging = false;
        this.dragHoverTarget = null;
      } else if (this.selectedVessel && this.selectedVessel !== hitId) {
        // Clicked an empty vessel while another source is selected -> pour into it!
        this.pour(this.selectedVessel, hitId);
        this.selectedVessel = null;
        this.refreshAllVesselVisuals();
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (this.screen !== 'playing' || this.chartOpen || !this.dragSource || !pointer.isDown) {
        return;
      }
      const dist = Phaser.Math.Distance.Between(
        this.pointerDownPos.x,
        this.pointerDownPos.y,
        pointer.x,
        pointer.y,
      );
      if (dist > 14) {
        this.isDragging = true;
      }
      if (this.isDragging) {
        const hover = this.findVesselAt(pointer.x, pointer.y);
        this.dragHoverTarget = hover && hover !== this.dragSource && hover !== 'kettle' ? hover : null;
        this.drawDragArc(pointer.x, pointer.y);
      }
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      this.dragArcGfx.clear();
      if (this.screen !== 'playing' || this.chartOpen || this.paused) {
        this.dragSource = null;
        this.isDragging = false;
        return;
      }

      if (this.dragSource) {
        const src = this.dragSource;
        const wasDragging = this.isDragging;
        this.dragSource = null;
        this.isDragging = false;
        this.dragHoverTarget = null;

        if (wasDragging) {
          const dropTarget = this.findVesselAt(pointer.x, pointer.y);
          if (dropTarget && dropTarget !== src) {
            this.pour(src, dropTarget);
            this.selectedVessel = null;
          }
          this.refreshAllVesselVisuals();
          return;
        }

        // Otherwise it was a crisp tap/click on `src`
        if (this.selectedVessel && this.selectedVessel !== src) {
          this.pour(this.selectedVessel, src);
          this.selectedVessel = null;
        } else if (this.selectedVessel === src) {
          this.selectedVessel = null;
          kitchenAudio.playClick();
        } else {
          this.selectedVessel = src;
          kitchenAudio.playClink();
          const n = this.vesselNodes.get(src)!;
          this.tweens.add({
            targets: n.container,
            y: n.baseY - 10,
            duration: 130,
            ease: 'Back.easeOut',
          });
        }
        this.refreshAllVesselVisuals();
      }
    });

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (this.screen !== 'playing') {
        if ((ev.code === 'Space' || ev.code === 'Enter') && this.screen === 'title') {
          this.startGame();
        }
        return;
      }
      if (ev.code === 'KeyC') {
        this.toggleChart();
        return;
      }
      if (ev.code === 'KeyM') {
        this.toggleMute();
        return;
      }
      if (this.chartOpen) {
        if (ev.code === 'Escape') this.toggleChart(false);
        return;
      }
      if (ev.code === 'Space' || ev.code === 'Enter') {
        this.serveOrder();
        return;
      }
      if (ev.code === 'KeyE' && this.selectedVessel && this.selectedVessel !== 'kettle') {
        this.emptyVessel(this.selectedVessel);
        this.selectedVessel = null;
        this.refreshAllVesselVisuals();
        return;
      }
      const keyMap: Record<string, VesselId> = {
        Digit1: 'kettle',
        Digit2: 'gallon',
        Digit3: 'quart',
        Digit4: 'pint',
        Digit5: 'cup',
        Digit6: 'cauldron',
      };
      const mapped = keyMap[ev.code];
      if (mapped) {
        if (this.selectedVessel && this.selectedVessel !== mapped) {
          this.pour(this.selectedVessel, mapped);
          this.selectedVessel = null;
        } else {
          const n = this.vesselNodes.get(mapped)!;
          if (n.config.isSource || n.state.cups > 0) {
            this.selectedVessel = this.selectedVessel === mapped ? null : mapped;
            kitchenAudio.playClink();
          }
        }
        this.refreshAllVesselVisuals();
      }
    });
  }

  private bindDomOverlays(): void {
    if (this.domBound) return;
    this.domBound = true;

    const startBtn = document.getElementById('btn-start');
    startBtn?.addEventListener('click', () => {
      this.startGame();
    });

    const closeChartBtn = document.getElementById('btn-close-chart');
    closeChartBtn?.addEventListener('click', () => {
      this.toggleChart(false);
    });

    const chartOverlay = document.getElementById('chart-overlay');
    chartOverlay?.addEventListener('click', (e) => {
      if (e.target === chartOverlay) {
        this.toggleChart(false);
      }
    });

    const restartBtn = document.getElementById('btn-restart');
    restartBtn?.addEventListener('click', () => {
      this.startGame();
    });
  }

  private showOverlay(which: 'none' | 'title' | 'chart' | 'gameover'): void {
    const titleEl = document.getElementById('title-overlay');
    const chartEl = document.getElementById('chart-overlay');
    const goEl = document.getElementById('gameover-overlay');
    titleEl?.classList.toggle('hidden', which !== 'title');
    chartEl?.classList.toggle('hidden', which !== 'chart');
    goEl?.classList.toggle('hidden', which !== 'gameover');
  }

  private updateTitleBestScore(): void {
    const el = document.getElementById('title-best-score');
    if (!el) return;
    el.textContent =
      this.records.highScore > 0
        ? `Best Banquet Score: ${this.records.highScore}  •  Best Streak: ${this.records.bestStreak}`
        : '';
  }

  private setHudVisible(visible: boolean): void {
    this.hudContainer.setVisible(visible);
    this.chefContainer.setVisible(visible);
  }

  public startGame(): void {
    kitchenAudio.unlockAndStartBgm();
    kitchenAudio.playClick();

    this.screen = 'playing';
    this.paused = false;
    this.chartOpen = false;
    this.score = 0;
    this.lives = 3;
    this.streak = 0;
    this.orderNumber = 1;
    this.ordersCompleted = 0;
    this.selectedVessel = null;
    this.dragSource = null;
    this.isDragging = false;
    this.activeStreams = [];

    this.resetAllVessels();
    this.loadOrder(1);
    this.setChefMood(
      'watchful',
      'New banquet order! Fill a vessel from the Kettle, then pour into the Cauldron.',
      4.5,
    );

    this.showOverlay('none');
    this.setHudVisible(true);
    this.refreshHudText();
    this.refreshAllVesselVisuals();
  }

  private resetAllVessels(): void {
    for (const node of this.vesselNodes.values()) {
      node.state.cups = node.config.isSource ? node.config.capacityCups : 0;
      node.state.displayCups = node.state.cups;
      node.state.glowAlpha = 0;
      node.container.y = node.baseY;
    }
  }

  private loadOrder(num: number): void {
    this.orderNumber = num;
    this.currentRecipe = generateRecipe(num);
    this.timeRemaining = ORDER_TIME_BY_TIER[this.currentRecipe.tier] ?? 50;
    // Clear cauldron for new order (keep measuring vessels cleared too so each recipe starts crisp)
    this.resetAllVessels();
    this.refreshHudText();
    this.refreshAllVesselVisuals();
  }

  public toggleChart(open?: boolean): void {
    if (this.screen !== 'playing') return;
    kitchenAudio.playClick();
    this.chartOpen = open !== undefined ? open : !this.chartOpen;
    this.showOverlay(this.chartOpen ? 'chart' : 'none');
  }

  private toggleMute(): void {
    kitchenAudio.toggleMute();
    this.muteBtnText.setText(kitchenAudio.isMuted() ? 'Muted' : 'Sound');
  }

  private tryHandleHudClick(x: number, y: number): boolean {
    if (this.isPointInBox(x, y, this.chartBtn.x, this.chartBtn.y, 82, 44)) {
      this.toggleChart();
      return true;
    }
    if (this.isPointInBox(x, y, this.muteBtn.x, this.muteBtn.y, 82, 44)) {
      this.toggleMute();
      return true;
    }
    if (this.isPointInBox(x, y, this.serveBtn.x, this.serveBtn.y, 134, 52)) {
      this.serveOrder();
      return true;
    }
    // Check vessel Quick-Empty buttons
    for (const node of this.vesselNodes.values()) {
      if (!node.emptyBtn.visible) continue;
      const worldX = node.container.x + node.emptyBtn.x;
      const worldY = node.container.y + node.emptyBtn.y;
      if (this.isPointInBox(x, y, worldX, worldY, 72, 34)) {
        this.emptyVessel(node.config.id);
        return true;
      }
    }
    return false;
  }

  private isPointInBox(px: number, py: number, cx: number, cy: number, w: number, h: number): boolean {
    return px >= cx - w / 2 && px <= cx + w / 2 && py >= cy - h / 2 && py <= cy + h / 2;
  }

  private findVesselAt(x: number, y: number): VesselId | null {
    let best: VesselId | null = null;
    let bestDist = Infinity;
    for (const node of this.vesselNodes.values()) {
      const spriteCenterY = node.baseY - (node.sprite.displayHeight * 0.42);
      const dx = x - node.baseX;
      const dy = y - spriteCenterY;
      const rx = Math.max(node.hitRadius, node.sprite.displayWidth * 0.48);
      const ry = Math.max(node.hitRadius, node.sprite.displayHeight * 0.56);
      const norm = (dx * dx) / (rx * rx) + (dy * dy) / (ry * ry);
      if (norm <= 1.0 && norm < bestDist) {
        bestDist = norm;
        best = node.config.id;
      }
    }
    return best;
  }

  public pour(fromId: VesselId, toId: VesselId): boolean {
    if (this.screen !== 'playing' || fromId === toId) return false;
    const from = this.vesselNodes.get(fromId);
    const to = this.vesselNodes.get(toId);
    if (!from || !to) return false;

    // Cannot pour back into infinite broth kettle
    if (to.config.isSource) {
      kitchenAudio.playClink();
      this.setChefMood('watchful', 'Keep the stock kettle pure! Use the Empty button to drain a vessel.', 3);
      return false;
    }

    // Encourage measuring first rather than pouring kettle straight into cauldron
    if (from.config.isSource && to.config.isTarget) {
      kitchenAudio.playClink();
      this.setChefMood(
        'watchful',
        'Measure with the Jug, Pitcher, Mug, or Ladle before pouring into the Royal Cauldron!',
        3.5,
      );
      return false;
    }

    if (!from.config.isSource && from.state.cups <= 0) {
      kitchenAudio.playClink();
      this.setChefMood('watchful', `The ${from.config.label} is empty! Fill it from the Broth Kettle first.`, 3);
      return false;
    }

    // Determine pour amount & overfill condition
    if (to.config.isTarget) {
      // Pouring into Royal Cauldron
      const pourAmount = from.state.cups;
      const projected = to.state.cups + pourAmount;
      if (projected > this.currentRecipe.targetCups) {
        // OVERFILL SPLASH ON HEARTH!
        this.triggerOverfillSplash(
          from,
          to,
          `OVERFILL! ${to.state.cups} c + ${pourAmount} c = ${projected} c (needed ${this.currentRecipe.targetCups} c)!`,
        );
        return false;
      }

      from.state.cups = 0;
      to.state.cups = projected;
      this.animatePour(from, to, pourAmount);

      if (to.state.cups === this.currentRecipe.targetCups) {
        to.state.glowAlpha = 1;
        kitchenAudio.playChime();
        this.emitSparkles(to.baseX, to.baseY - to.sprite.displayHeight * 0.45, 16);
        this.showToast('Exact Volume! Click SERVE!', '#ffe77a');
        this.setChefMood('happy', 'Magnificent! The etchings glow—click SERVE for the Royal Taster!', 4);
      } else {
        this.checkMilestoneGlow(to);
      }
      this.refreshHudText();
      this.refreshAllVesselVisuals();
      return true;
    }

    // Pouring into a measuring vessel (gallon / quart / pint / cup)
    const space = to.state.capacityCups - to.state.cups;
    if (space <= 0) {
      this.triggerOverfillSplash(
        from,
        to,
        `OVERFILL! The ${to.config.label} is already full (${to.state.capacityCups} c)! Soup splashed on the hearth!`,
      );
      return false;
    }

    const amount = from.config.isSource ? space : Math.min(from.state.cups, space);
    if (!from.config.isSource) {
      from.state.cups -= amount;
    }
    to.state.cups += amount;
    this.animatePour(from, to, amount);

    this.checkMilestoneGlow(to);
    if (!from.config.isSource && from.state.cups > 0) {
      this.checkMilestoneGlow(from);
    }
    this.refreshHudText();
    this.refreshAllVesselVisuals();
    return true;
  }

  private checkMilestoneGlow(node: VesselNode): void {
    const hitEtching = node.config.etchings.some((e) => e.cups === node.state.cups);
    if (hitEtching && node.state.cups > 0) {
      node.state.glowAlpha = 1;
      kitchenAudio.playChime();
      this.emitSparkles(node.baseX, node.baseY - node.sprite.displayHeight * 0.45, 8);
    }
  }

  private triggerOverfillSplash(from: VesselNode, to: VesselNode, reason: string): void {
    kitchenAudio.playSizzle();
    this.streak = 0;
    this.timeRemaining = Math.max(0, this.timeRemaining - 10);

    // Visual splash stream toward the hearth fire + sizzle steam
    this.activeStreams.push({
      fromX: to.baseX,
      fromY: to.baseY - to.sprite.displayHeight * 0.6,
      toX: this.hearthFireRect.x,
      toY: this.hearthFireRect.y,
      elapsed: 0,
      duration: 0.42,
      color: 0xff9f2e,
    });

    this.burstEmitter.setPosition(to.baseX, to.baseY - to.sprite.displayHeight * 0.6);
    this.burstEmitter.explode(20);
    this.steamEmitter.emitParticleAt(this.hearthFireRect.x, this.hearthFireRect.y, 12);
    this.cameras.main.shake(220, 0.008);

    // Tilt source slightly back
    this.tweens.add({
      targets: from.sprite,
      angle: { from: -12, to: 0 },
      duration: 240,
      ease: 'Back.easeOut',
    });

    this.showToast('SIZZLE! -10s Hearth Spill!', '#ff7755');
    this.setChefMood('angry', reason, 4.5);
    this.refreshHudText();

    if (this.timeRemaining <= 0) {
      this.handleOrderTimeout();
    }
  }

  public emptyVessel(id: VesselId): void {
    const node = this.vesselNodes.get(id);
    if (!node || node.config.isSource || node.state.cups <= 0) return;
    kitchenAudio.playEmpty();
    node.state.cups = 0;
    node.state.glowAlpha = 0;
    this.tweens.add({
      targets: node.state,
      displayCups: 0,
      duration: 240,
      ease: 'Cubic.easeOut',
    });
    this.burstEmitter.setPosition(node.baseX, node.baseY - node.sprite.displayHeight * 0.4);
    this.burstEmitter.explode(8);
    this.refreshHudText();
    this.refreshAllVesselVisuals();
  }

  public serveOrder(): boolean {
    if (this.screen !== 'playing' || this.chartOpen) return false;
    const cauldron = this.vesselNodes.get('cauldron')!;
    const current = cauldron.state.cups;
    const target = this.currentRecipe.targetCups;

    if (current === target) {
      // EXACT MATCH! Royal Taster Fanfare!
      kitchenAudio.playFanfare();
      this.streak += 1;
      this.ordersCompleted += 1;
      const timeBonus = Math.round(this.timeRemaining * 4);
      const streakBonus = Math.min(this.streak - 1, 5) * 50;
      const earned = 150 + timeBonus + streakBonus;
      this.score += earned;

      if (this.score > this.records.highScore || this.streak > this.records.bestStreak) {
        this.records = {
          highScore: Math.max(this.records.highScore, this.score),
          bestStreak: Math.max(this.records.bestStreak, this.streak),
          ordersCompleted: Math.max(this.records.ordersCompleted, this.ordersCompleted),
        };
        saveRecords(this.records);
      }

      this.emitSparkles(cauldron.baseX, cauldron.baseY - cauldron.sprite.displayHeight * 0.5, 26);
      this.showToast(`Royal Approval! +${earned} pts`, '#ffe875');
      this.setChefMood(
        'happy',
        `Splendid! Exactly ${target} c (${formatCupsVerbose(target)})! Streak x${this.streak}!`,
        3.5,
      );

      this.loadOrder(this.orderNumber + 1);
      return true;
    }

    // SHORTED THE CAULDRON -> Head Chef yells & station timer penalty/reset!
    kitchenAudio.playGrumble();
    this.streak = 0;
    const diff = target - current;
    this.timeRemaining = Math.max(0, Math.min(this.timeRemaining - 12, Math.floor(this.timeRemaining * 0.72)));
    this.cameras.main.shake(200, 0.007);
    this.showToast(`Too Short by ${diff} c! -12s`, '#ff8866');
    this.setChefMood(
      'angry',
      `Shorted the cauldron! You have ${current} c, but "${this.currentRecipe.expression}" needs ${target} c (${diff} c more)!`,
      5,
    );
    this.refreshHudText();

    if (this.timeRemaining <= 0) {
      this.handleOrderTimeout();
    }
    return false;
  }

  private handleOrderTimeout(): void {
    this.lives -= 1;
    this.streak = 0;
    kitchenAudio.playGrumble();
    this.cameras.main.shake(260, 0.01);

    if (this.lives <= 0) {
      this.triggerGameOver('The Royal Banquet guests waited too long for their soup!');
      return;
    }

    this.showToast(`Time Up! ${this.lives} Royal Seals left`, '#ff6644');
    this.setChefMood(
      'angry',
      `Station timer expired! We lost a Royal Seal. Fresh timer—try "${this.currentRecipe.expression}" again!`,
      4.5,
    );
    this.loadOrder(this.orderNumber);
  }

  private triggerGameOver(reason: string): void {
    this.screen = 'gameover';
    this.selectedVessel = null;
    this.dragSource = null;
    this.setHudVisible(false);

    if (this.score > this.records.highScore) {
      this.records.highScore = this.score;
      saveRecords(this.records);
    }

    const reasonEl = document.getElementById('gameover-reason');
    const scoreEl = document.getElementById('go-score');
    const ordersEl = document.getElementById('go-orders');
    const bestEl = document.getElementById('go-best');
    if (reasonEl) reasonEl.textContent = reason;
    if (scoreEl) scoreEl.textContent = String(this.score);
    if (ordersEl) ordersEl.textContent = String(this.ordersCompleted);
    if (bestEl) bestEl.textContent = String(Math.max(this.records.highScore, this.score));

    this.showOverlay('gameover');
  }

  private animatePour(from: VesselNode, to: VesselNode, _amount: number): void {
    kitchenAudio.playPour();

    const tiltDir = to.baseX >= from.baseX ? 16 : -16;
    this.tweens.add({
      targets: from.sprite,
      angle: tiltDir,
      duration: 150,
      yoyo: true,
      ease: 'Sine.easeInOut',
    });

    this.tweens.add({
      targets: from.state,
      displayCups: from.state.cups,
      duration: 300,
      ease: 'Cubic.easeOut',
    });
    this.tweens.add({
      targets: to.state,
      displayCups: to.state.cups,
      duration: 320,
      ease: 'Cubic.easeOut',
    });

    this.activeStreams.push({
      fromX: from.baseX + (to.baseX >= from.baseX ? 18 : -18),
      fromY: from.baseY - from.sprite.displayHeight * 0.72,
      toX: to.baseX,
      toY: to.baseY - to.sprite.displayHeight * 0.68,
      elapsed: 0,
      duration: 0.32,
      color: 0xf4b631,
    });

    this.burstEmitter.setPosition(to.baseX, to.baseY - to.sprite.displayHeight * 0.65);
    this.burstEmitter.explode(8);
  }

  private emitSparkles(x: number, y: number, count: number): void {
    this.sparkEmitter.setPosition(x, y);
    this.sparkEmitter.explode(count);
  }

  private setChefMood(mood: ChefMood, message: string, duration = 4): void {
    this.chefMood = mood;
    this.chefMessage = message;
    this.chefMoodTimer = duration;
    const frameMap: Record<ChefMood, number> = { watchful: 0, happy: 1, angry: 2 };
    this.chefSprite.setFrame(frameMap[mood]);
    this.speechText.setText(message);

    // Pop animation on chef bust
    this.tweens.killTweensOf(this.chefSprite);
    const baseScale = this.chefSprite.getData('baseScale') ?? 0.22;
    this.chefSprite.setScale(baseScale * 1.12);
    this.tweens.add({
      targets: this.chefSprite,
      scale: baseScale,
      duration: 200,
      ease: 'Back.easeOut',
    });
  }

  private showToast(msg: string, color: string): void {
    this.toastText.setText(msg).setColor(color).setAlpha(1);
    this.toastTimer = 2.1;
  }

  private refreshHudText(): void {
    this.dishNameText.setText(`Order #${this.orderNumber}  •  ${this.currentRecipe.dishName}`);
    this.recipeExprText.setText(this.currentRecipe.expression);
    const cauldronCups = this.vesselNodes.get('cauldron')?.state.cups ?? 0;
    const exact = cauldronCups === this.currentRecipe.targetCups;
    this.recipeSubText.setText(
      exact
        ? `Cauldron: ${cauldronCups} c  ★ READY TO SERVE!`
        : `Cauldron: ${cauldronCups} c  •  Hint: ${this.currentRecipe.hint}`,
    );
    this.recipeSubText.setColor(exact ? '#1e6e24' : '#73421a');

    this.scoreText.setText(`Score: ${this.score}`);
    this.streakText.setText(`Streak: ${this.streak}x`);
    this.livesText.setText(`Seals: ${'♦'.repeat(Math.max(0, this.lives))}`);
    this.timerText.setText(`${Math.ceil(this.timeRemaining)}s`);
    this.timerText.setColor(this.timeRemaining <= 12 ? '#ff7c66' : '#fff1cc');
  }

  private drawDragArc(pointerX: number, pointerY: number): void {
    this.dragArcGfx.clear();
    if (!this.dragSource) return;
    const from = this.vesselNodes.get(this.dragSource)!;
    const startX = from.baseX;
    const startY = from.baseY - from.sprite.displayHeight * 0.68;

    let endX = pointerX;
    let endY = pointerY;
    if (this.dragHoverTarget) {
      const target = this.vesselNodes.get(this.dragHoverTarget)!;
      endX = target.baseX;
      endY = target.baseY - target.sprite.displayHeight * 0.65;
    }

    const midX = (startX + endX) * 0.5;
    const midY = Math.min(startY, endY) - 65;

    const curve = new Phaser.Curves.QuadraticBezier(
      new Phaser.Math.Vector2(startX, startY),
      new Phaser.Math.Vector2(midX, midY),
      new Phaser.Math.Vector2(endX, endY),
    );
    const pts = curve.getPoints(18);
    this.dragArcGfx.lineStyle(6, this.dragHoverTarget ? 0xffe066 : 0xf2a93b, 0.85);
    this.dragArcGfx.beginPath();
    this.dragArcGfx.moveTo(pts[0].x, pts[0].y);
    for (let i = 1; i < pts.length; i++) {
      this.dragArcGfx.lineTo(pts[i].x, pts[i].y);
    }
    this.dragArcGfx.strokePath();

    // Target dot
    this.dragArcGfx.fillStyle(this.dragHoverTarget ? 0xfff5b0 : 0xf2a93b, 0.95);
    this.dragArcGfx.fillCircle(endX, endY, this.dragHoverTarget ? 9 : 6);
  }

  private refreshAllVesselVisuals(): void {
    for (const node of this.vesselNodes.values()) {
      const isSelected = this.selectedVessel === node.config.id;
      const isDragTarget = this.dragHoverTarget === node.config.id;

      // Smooth return Y if not selected
      if (!isSelected && Math.abs(node.container.y - node.baseY) > 1) {
        this.tweens.add({
          targets: node.container,
          y: node.baseY,
          duration: 140,
          ease: 'Sine.easeOut',
        });
      }

      // Selection / hover halo
      node.halo.clear();
      if (isSelected || isDragTarget) {
        const w = node.sprite.displayWidth * 0.56;
        const h = node.sprite.displayHeight * 0.52;
        node.halo.lineStyle(4, isDragTarget ? 0x9bff8a : 0xffe066, 0.95);
        node.halo.fillStyle(isDragTarget ? 0x9bff8a : 0xffd24c, 0.16);
        node.halo.fillEllipse(0, -node.sprite.displayHeight * 0.42, w * 2, h * 2);
        node.halo.strokeEllipse(0, -node.sprite.displayHeight * 0.42, w * 2, h * 2);
      }

      // Volume text & Empty button visibility
      if (node.config.isSource) {
        node.volumeText.setText('∞ Broth');
        node.emptyBtn.setVisible(false);
      } else if (node.config.isTarget) {
        const exact = node.state.cups === this.currentRecipe.targetCups;
        node.volumeText.setText(`${node.state.cups} c`);
        node.volumeText.setColor(exact ? '#8dff7a' : '#ffd977');
        node.emptyBtn.setVisible(node.state.cups > 0);
      } else {
        node.volumeText.setText(`${node.state.cups} / ${node.state.capacityCups} c`);
        node.volumeText.setColor(node.state.cups === node.state.capacityCups ? '#9bff8a' : '#ffd977');
        node.emptyBtn.setVisible(node.state.cups > 0);
      }
    }
  }

  private drawVesselLiquidAndEtchings(node: VesselNode): void {
    const { config, state, sprite, liquidGfx, etchingGfx, etchingLabels } = node;
    liquidGfx.clear();
    etchingGfx.clear();

    if (config.isSource) return;

    const dw = sprite.displayWidth;
    const dh = sprite.displayHeight;
    const left = -dw * 0.5;
    const top = -dh * 0.92;

    const rx = left + config.liquidRect.x * dw;
    const ry = top + config.liquidRect.y * dh;
    const rw = config.liquidRect.w * dw;
    const rh = config.liquidRect.h * dh;

    // For Royal Cauldron, draw dark recessed glass backing so low/empty liquid is super clear
    if (config.isTarget) {
      liquidGfx.fillStyle(0x1f1108, 0.84);
      liquidGfx.fillRoundedRect(rx, ry, rw, rh, 8);
    }

    const maxCap = config.isTarget
      ? Math.max(16, Math.ceil((this.currentRecipe.targetCups + 4) / 4) * 4)
      : state.capacityCups;

    const fillRatio = Phaser.Math.Clamp(state.displayCups / maxCap, 0, 1);
    if (fillRatio > 0.005) {
      const fillH = Math.max(4, rh * fillRatio);
      const fillY = ry + rh - fillH;

      // Rich golden-amber broth body
      liquidGfx.fillStyle(0xd98216, 0.88);
      liquidGfx.fillRoundedRect(rx + 2, fillY, rw - 4, fillH, { tl: 3, tr: 3, bl: 6, br: 6 });

      // Warm brighter amber highlight band
      liquidGfx.fillStyle(0xf7b932, 0.72);
      liquidGfx.fillRect(rx + 4, fillY, rw - 8, Math.max(4, fillH * 0.45));

      // Gentle animated surface meniscus wave
      const waveOffset = Math.sin(this.ambientTime * 4.5 + node.baseX * 0.02) * 1.5;
      liquidGfx.fillStyle(0xffe999, 0.9);
      liquidGfx.fillEllipse(rx + rw * 0.5, fillY + 1 + waveOffset * 0.3, rw - 6, 6);
    }

    // Etching tick marks & glowing milestone runes
    const exactTarget = config.isTarget && state.cups === this.currentRecipe.targetCups;
    const pulse = 0.65 + 0.35 * Math.sin(this.ambientTime * 6);

    for (let i = 0; i < config.etchings.length; i++) {
      const e = config.etchings[i];
      const lbl = etchingLabels[i];
      if (e.cups > maxCap) {
        lbl.setVisible(false);
        continue;
      }
      lbl.setVisible(true);

      const ey = ry + rh - (e.cups / maxCap) * rh;
      const isReached = state.cups === e.cups && state.cups > 0;
      const isGlowing = isReached || exactTarget;

      if (isGlowing) {
        etchingGfx.lineStyle(4, 0xfff08a, 0.45 * pulse);
        etchingGfx.lineBetween(rx + 2, ey, rx + rw - 2, ey);
      }
      etchingGfx.lineStyle(isGlowing ? 2.5 : 1.5, isGlowing ? 0xfff5a8 : 0x5c3615, isGlowing ? 1 : 0.78);
      etchingGfx.lineBetween(rx + 3, ey, rx + rw * 0.42, ey);

      lbl.setPosition(rx + rw * 0.46, ey);
      lbl.setColor(isGlowing ? '#fff8b8' : '#f4dfb8');
      lbl.setScale(isGlowing ? 1.08 : 1);
    }

    // Target glowing etching star on Royal Cauldron when exact volume is reached!
    if (exactTarget) {
      const targetY = ry + rh - (this.currentRecipe.targetCups / maxCap) * rh;
      etchingGfx.lineStyle(5, 0xffe66d, 0.55 * pulse);
      etchingGfx.lineBetween(rx - 4, targetY, rx + rw + 4, targetY);
      etchingGfx.lineStyle(2.5, 0xffffff, 0.95);
      etchingGfx.lineBetween(rx - 2, targetY, rx + rw + 2, targetY);
    }
  }

  public layoutScene(w: number, h: number): void {
    const compact = h < 500 || w < 760;

    // 1. Cover-fit background hearth
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // Hearth fire center (aligned with stone fireplace arch in kitchen_hearth.png)
    this.hearthFireRect = {
      x: w * 0.5,
      y: h * 0.52,
      w: Math.min(w * 0.34, 340),
      h: Math.min(h * 0.24, 170),
    };
    this.emberEmitter.setPosition(this.hearthFireRect.x, this.hearthFireRect.y + 18);

    // 2. Top HUD safe-zone layout
    const topPad = compact ? 8 : 14;
    const barH = compact ? 64 : 84;
    const scrollW = Math.min(compact ? 310 : 410, w * 0.44);
    const scrollH = compact ? 64 : 82;
    const scrollX = w * 0.5;
    const scrollY = topPad + scrollH * 0.5;

    this.topBarBg.clear();
    this.topBarBg.fillStyle(0x1f0f06, 0.72);
    this.topBarBg.fillRect(0, 0, w, barH + topPad);
    this.topBarBg.lineStyle(2, 0xa86f2c, 0.85);
    this.topBarBg.lineBetween(0, barH + topPad, w, barH + topPad);

    // Order parchment scroll
    this.orderScrollBg.clear();
    this.orderScrollBg.fillStyle(0xf2dfb5, 0.98);
    this.orderScrollBg.fillRoundedRect(scrollX - scrollW / 2, topPad, scrollW, scrollH, 10);
    this.orderScrollBg.lineStyle(3, 0x824c1b, 1);
    this.orderScrollBg.strokeRoundedRect(scrollX - scrollW / 2, topPad, scrollW, scrollH, 10);

    this.dishNameText
      .setPosition(scrollX, topPad + (compact ? 13 : 16))
      .setFontSize(compact ? '12px' : '14px');
    this.recipeExprText
      .setPosition(scrollX, topPad + (compact ? 35 : 44))
      .setFontSize(compact ? '22px' : '29px');
    this.recipeSubText
      .setPosition(scrollX, topPad + (compact ? 54 : 69))
      .setFontSize(compact ? '11px' : '13px');

    // Left stats (clear of top-left host menu on phones by ~16-24px margin)
    const leftX = compact ? 16 : 22;
    this.scoreText.setPosition(leftX, topPad + (compact ? 14 : 18)).setFontSize(compact ? '14px' : '18px');
    this.streakText.setPosition(leftX, topPad + (compact ? 34 : 42)).setFontSize(compact ? '12px' : '15px');
    this.livesText.setPosition(leftX, topPad + (compact ? 52 : 64)).setFontSize(compact ? '13px' : '15px');

    // Right controls: Timer + Chart + Sound
    const rightMargin = compact ? 12 : 20;
    const btnW = compact ? 68 : 78;
    const btnH = compact ? 38 : 42;
    const btnY = topPad + scrollH * 0.5;

    this.muteBtn.setPosition(w - rightMargin - btnW * 0.5, btnY);
    this.drawPillButton(this.muteBtnBg, btnW, btnH, 0x5c3317, 0xd8a348);
    this.muteBtnText.setFontSize(compact ? '13px' : '15px');

    this.chartBtn.setPosition(this.muteBtn.x - btnW - 8, btnY);
    this.drawPillButton(this.chartBtnBg, btnW, btnH, 0x6f3918, 0xe8b954);
    this.chartBtnText.setFontSize(compact ? '13px' : '15px');

    const timerX = this.chartBtn.x - btnW * 0.5 - (compact ? 38 : 46);
    this.timerBg.clear();
    this.timerBg.fillStyle(0x3a190a, 0.9);
    this.timerBg.fillRoundedRect(timerX - 32, btnY - 21, 64, 42, 8);
    this.timerBg.lineStyle(2, 0xd8a348, 0.9);
    this.timerBg.strokeRoundedRect(timerX - 32, btnY - 21, 64, 42, 8);
    this.timerText.setPosition(timerX, btnY).setFontSize(compact ? '20px' : '24px');

    // 3. Head Chef reaction panel (positioned upper-left below top bar so it never overlaps vessels!)
    const chefY = topPad + barH + (compact ? 42 : 56);
    const chefX = compact ? 52 : 70;
    const chefScale = compact ? 0.17 : 0.23;
    this.chefContainer.setPosition(chefX, chefY);
    this.chefSprite.setScale(chefScale).setData('baseScale', chefScale);

    const frameR = compact ? 32 : 42;
    this.chefFrameBg.clear();
    this.chefFrameBg.fillStyle(0x2a1408, 0.88);
    this.chefFrameBg.fillCircle(0, 0, frameR);
    this.chefFrameBg.lineStyle(3, 0xdba549, 1);
    this.chefFrameBg.strokeCircle(0, 0, frameR);

    const bubbleW = Math.min(compact ? 210 : 285, w * 0.36);
    const bubbleH = compact ? 52 : 66;
    const bubbleX = frameR + 10;
    this.speechBg.clear();
    this.speechBg.fillStyle(0xf8ebd0, 0.94);
    this.speechBg.fillRoundedRect(bubbleX, -bubbleH / 2, bubbleW, bubbleH, 10);
    this.speechBg.lineStyle(2, 0x8b5620, 1);
    this.speechBg.strokeRoundedRect(bubbleX, -bubbleH / 2, bubbleW, bubbleH, 10);
    this.speechText
      .setPosition(bubbleX + 10, 0)
      .setFontSize(compact ? '12px' : '14px')
      .setWordWrapWidth(bubbleW - 18);

    // 4. Kitchen counter vessels arranged cleanly left-to-right across the wooden workbench
    const counterY = h * (compact ? 0.77 : 0.78);
    const usableW = Math.min(w - (compact ? 24 : 64), 1240);
    const startX = (w - usableW) * 0.5;
    const xFractions = [0.09, 0.27, 0.43, 0.57, 0.70, 0.88];
    const targetHeights = compact
      ? [132, 146, 118, 102, 84, 150]
      : [210, 232, 186, 156, 128, 240];

    const maxFitScale = Math.min(1, usableW / 980);

    VESSEL_CONFIGS.forEach((cfg, idx) => {
      const node = this.vesselNodes.get(cfg.id)!;
      const vx = startX + usableW * xFractions[idx];
      const vy = counterY;
      const desiredH = targetHeights[idx] * maxFitScale;
      const scale = desiredH / 512;

      node.baseX = vx;
      node.baseY = vy;
      node.spriteScale = scale;
      node.hitRadius = Math.max(46, desiredH * 0.45);
      node.container.setPosition(vx, this.selectedVessel === cfg.id ? vy - 10 : vy);
      node.sprite.setScale(scale);

      // Nameplate & volume readout directly below vessel base on the wooden table front
      const plateW = Math.min(compact ? 104 : 132, usableW * 0.145);
      const plateH = compact ? 38 : 44;
      const plateY = compact ? 22 : 28;
      node.namePlateBg.clear();
      node.namePlateBg.fillStyle(0x281307, 0.88);
      node.namePlateBg.fillRoundedRect(-plateW / 2, plateY - plateH / 2, plateW, plateH, 8);
      node.namePlateBg.lineStyle(1.5, 0xc9933c, 0.85);
      node.namePlateBg.strokeRoundedRect(-plateW / 2, plateY - plateH / 2, plateW, plateH, 8);

      node.nameText.setPosition(0, plateY - (compact ? 9 : 10)).setFontSize(compact ? '11px' : '13px');
      node.volumeText.setPosition(0, plateY + (compact ? 9 : 10)).setFontSize(compact ? '13px' : '16px');

      // Quick-Empty button tucked neatly below nameplate
      node.emptyBtn.setPosition(0, plateY + plateH / 2 + (compact ? 14 : 17));
      this.drawPillButton(node.emptyBtnBg, compact ? 58 : 66, compact ? 24 : 26, 0x5c2415, 0xc88e3d);
      node.emptyBtnText.setFontSize(compact ? '11px' : '12px');
    });

    // Position steam over kettle
    const kettle = this.vesselNodes.get('kettle')!;
    this.steamEmitter.setPosition(kettle.baseX, kettle.baseY - kettle.sprite.displayHeight * 0.65);

    // 5. Serve button positioned prominently above the Royal Cauldron
    const cauldron = this.vesselNodes.get('cauldron')!;
    const serveY = Math.max(
      topPad + barH + (compact ? 32 : 44),
      cauldron.baseY - cauldron.sprite.displayHeight - (compact ? 24 : 32),
    );
    this.serveBtn.setPosition(cauldron.baseX, serveY);
    this.drawPillButton(this.serveBtnBg, compact ? 116 : 138, compact ? 44 : 50, 0x8f2213, 0xf2c258);
    this.serveBtnText.setFontSize(compact ? '19px' : '23px');

    // Toast centered above counter
    this.toastText.setPosition(w * 0.5, topPad + barH + (compact ? 36 : 52)).setFontSize(compact ? '20px' : '26px');

    this.refreshAllVesselVisuals();
  }

  private drawPillButton(
    gfx: Phaser.GameObjects.Graphics,
    w: number,
    h: number,
    fillColor: number,
    borderColor: number,
  ): void {
    gfx.clear();
    gfx.fillStyle(fillColor, 0.96);
    gfx.fillRoundedRect(-w / 2, -h / 2, w, h, 9);
    gfx.lineStyle(2.5, borderColor, 1);
    gfx.strokeRoundedRect(-w / 2, -h / 2, w, h, 9);
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.ambientTime += dt;

    // Flickering warm hearth firelight glow
    this.hearthGlow.clear();
    const glowPulse = 0.22 + 0.08 * Math.sin(this.ambientTime * 5.2) + 0.04 * Math.sin(this.ambientTime * 11.7);
    this.hearthGlow.fillStyle(0xff8c24, glowPulse);
    this.hearthGlow.fillEllipse(
      this.hearthFireRect.x,
      this.hearthFireRect.y,
      this.hearthFireRect.w * 1.35,
      this.hearthFireRect.h * 1.35,
    );

    // Draw dynamic liquid levels & glowing etchings on every vessel
    for (const node of this.vesselNodes.values()) {
      this.drawVesselLiquidAndEtchings(node);
    }

    // Update animated pour streams
    this.pourStreamGfx.clear();
    for (let i = this.activeStreams.length - 1; i >= 0; i--) {
      const s = this.activeStreams[i];
      s.elapsed += dt;
      if (s.elapsed >= s.duration) {
        this.activeStreams.splice(i, 1);
        continue;
      }
      const p = s.elapsed / s.duration;
      const alpha = Math.sin(Math.PI * p);
      const midX = (s.fromX + s.toX) * 0.5;
      const midY = Math.min(s.fromY, s.toY) - 55;
      const curve = new Phaser.Curves.QuadraticBezier(
        new Phaser.Math.Vector2(s.fromX, s.fromY),
        new Phaser.Math.Vector2(midX, midY),
        new Phaser.Math.Vector2(s.toX, s.toY),
      );
      const pts = curve.getPoints(16);
      this.pourStreamGfx.lineStyle(9, s.color, alpha * 0.92);
      this.pourStreamGfx.beginPath();
      this.pourStreamGfx.moveTo(pts[0].x, pts[0].y);
      for (let j = 1; j < pts.length; j++) {
        this.pourStreamGfx.lineTo(pts[j].x, pts[j].y);
      }
      this.pourStreamGfx.strokePath();
    }

    // Pulse Serve button when Cauldron matches exact target
    const cauldron = this.vesselNodes.get('cauldron');
    if (cauldron && this.screen === 'playing' && cauldron.state.cups === this.currentRecipe.targetCups) {
      this.servePulsePhase += dt * 6;
      const s = 1 + 0.06 * Math.sin(this.servePulsePhase);
      this.serveBtn.setScale(s);
    } else {
      this.serveBtn.setScale(1);
    }

    // Toast fade
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0.45) {
        this.toastText.setAlpha(Math.max(0, this.toastTimer / 0.45));
      }
    }

    // Chef mood decay back to watchful
    if (this.chefMoodTimer > 0) {
      this.chefMoodTimer -= dt;
      if (this.chefMoodTimer <= 0 && this.chefMood !== 'watchful') {
        this.chefMood = 'watchful';
        this.chefSprite.setFrame(0);
      }
    }

    // Active gameplay timer
    if (this.screen === 'playing' && !this.paused && !this.chartOpen) {
      const prevSec = Math.ceil(this.timeRemaining);
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      const nextSec = Math.ceil(this.timeRemaining);
      if (nextSec !== prevSec) {
        this.timerText.setText(`${nextSec}s`);
        this.timerText.setColor(nextSec <= 12 ? '#ff7c66' : '#fff1cc');
      }
      if (this.timeRemaining <= 0) {
        this.handleOrderTimeout();
      }
    }
  }

  private buildStateSnapshot(): GameStateSnapshot {
    const vessels = {} as Record<VesselId, { cups: number; capacity: number }>;
    for (const [id, node] of this.vesselNodes.entries()) {
      vessels[id] = { cups: node.state.cups, capacity: node.state.capacityCups };
    }
    const selNode = this.selectedVessel ? this.vesselNodes.get(this.selectedVessel) : null;
    return {
      screen: this.screen,
      score: this.score,
      highScore: this.records.highScore,
      lives: this.lives,
      streak: this.streak,
      orderNumber: this.orderNumber,
      timeRemaining: Math.round(this.timeRemaining * 10) / 10,
      recipe:
        this.screen === 'playing'
          ? {
              dishName: this.currentRecipe.dishName,
              expression: this.currentRecipe.expression,
              targetCups: this.currentRecipe.targetCups,
            }
          : null,
      vessels,
      selectedVessel: this.selectedVessel,
      chartOpen: this.chartOpen,
      player: {
        x: Math.round(selNode?.baseX ?? this.scale.width * 0.5),
        y: Math.round(selNode?.baseY ?? this.scale.height * 0.78),
        selectedVessel: this.selectedVessel,
      },
    };
  }

  private registerWindowHandle(): void {
    const self = this;
    window.game = {
      get state(): GameStateSnapshot {
        return self.buildStateSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.ceil(seconds / 0.05));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(dt);
        }
      },
      pause(): void {
        self.paused = true;
      },
      resume(): void {
        self.paused = false;
      },
      startGame(): void {
        self.startGame();
      },
      pour(from: VesselId, to: VesselId): boolean {
        return self.pour(from, to);
      },
      emptyVessel(id: VesselId): void {
        self.emptyVessel(id);
      },
      serveOrder(): boolean {
        return self.serveOrder();
      },
      toggleChart(open?: boolean): void {
        self.toggleChart(open);
      },
    };
  }
}
