import Phaser from 'phaser';
import {
  ColumnIndex,
  ColumnState,
  FoundryStats,
  GamePublicState,
  OrderProblem,
  PressureShift,
  ScreenMode,
  SlagSpillState,
} from '../types';
import { checkForgeReadiness, generateOrder } from '../systems/problems';
import { FoundryAudio } from '../systems/audio';
import { loadFoundryStats, saveFoundryStats } from '../systems/storage';

interface ColumnVisual {
  container: Phaser.GameObjects.Container;
  headerBg: Phaser.GameObjects.Graphics;
  headerText: Phaser.GameObjects.Text;
  subText: Phaser.GameObjects.Text;
  chuteBtn: Phaser.GameObjects.Container;
  chuteBg: Phaser.GameObjects.Graphics;
  chuteLabel: Phaser.GameObjects.Text;
  chuteDigits: Phaser.GameObjects.Text;
  crucible: Phaser.GameObjects.Sprite;
  crucibleGlow: Phaser.GameObjects.Image;
  crystalLayer: Phaser.GameObjects.Container;
  countBadgeBg: Phaser.GameObjects.Graphics;
  countText: Phaser.GameObjects.Text;
  overheatBarBg: Phaser.GameObjects.Graphics;
  overheatBarFill: Phaser.GameObjects.Graphics;
  overheatText: Phaser.GameObjects.Text;
  colX: number;
  crucibleY: number;
  chuteY: number;
}

interface LeverVisual {
  fromCol: 1 | 2; // 2 = Ones->Tens, 1 = Tens->Hundreds
  container: Phaser.GameObjects.Container;
  glow: Phaser.GameObjects.Image;
  sprite: Phaser.GameObjects.Sprite;
  badgeBg: Phaser.GameObjects.Graphics;
  badgeText: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
  pulledTimer: number;
}

interface SlagVisual {
  id: number;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
}

interface FloatingShard {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  rotSpeed: number;
  life: number;
}

interface EmberParticle {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

const COL_META = [
  { name: 'HUNDREDS' as const, shortName: '100s' as const, placeValue: 100 as const, color: 0x38bdf8, hex: '#7dd3fc', tex: 'crystal_hundreds' },
  { name: 'TENS' as const, shortName: '10s' as const, placeValue: 10 as const, color: 0x34d399, hex: '#6ee7b7', tex: 'crystal_tens' },
  { name: 'ONES' as const, shortName: '1s' as const, placeValue: 1 as const, color: 0xf59e0b, hex: '#fcd34d', tex: 'crystal_ones' },
];

export class FoundryScene extends Phaser.Scene {
  private screenMode: ScreenMode = 'title';
  private score = 0;
  private streak = 0;
  private stability = 100; // 0..100 (4 hits of 25%)
  private orderNumber = 1;
  private currentOrder: OrderProblem = generateOrder(1);
  private columns: ColumnState[] = [];
  private slagSpills: SlagSpillState[] = [];
  private nextSlagId = 1;

  private pressureShift: PressureShift = 'none';
  private pressureTimer = 0;
  private pressureCooldown = 6;
  private flickerPhase = 0;
  private alarmCooldown = 0;
  private cheerTimer = 0;
  private orderTransitioning = false;
  private isTouchDevice = false;

  private stats: FoundryStats = { highScore: 0, bestStreak: 0, ordersForged: 0 };
  private audio!: FoundryAudio;

  // Visuals
  private bgImage!: Phaser.GameObjects.Image;
  private dividersGfx!: Phaser.GameObjects.Graphics;
  private pipesGfx!: Phaser.GameObjects.Graphics;
  private colVisuals: ColumnVisual[] = [];
  private levers: LeverVisual[] = [];
  private slagVisuals: Map<number, SlagVisual> = new Map();
  private shards: FloatingShard[] = [];
  private embers: EmberParticle[] = [];

  // Apprentice
  private apprentice!: Phaser.GameObjects.Sprite;
  private apprenticeBaseScale = 0.5;

  // Forge station
  private forgeContainer!: Phaser.GameObjects.Container;
  private forgePanelBg!: Phaser.GameObjects.Graphics;
  private forgeTitleText!: Phaser.GameObjects.Text;
  private forgeWeightText!: Phaser.GameObjects.Text;
  private forgeIngotPreview!: Phaser.GameObjects.Image;
  private forgeBtnBg!: Phaser.GameObjects.Graphics;
  private forgeBtnText!: Phaser.GameObjects.Text;
  private forgeHitZone!: Phaser.GameObjects.Zone;
  private forgeGlow!: Phaser.GameObjects.Image;

  // HUD
  private hudContainer!: Phaser.GameObjects.Container;
  private hudBg!: Phaser.GameObjects.Graphics;
  private orderBadgeText!: Phaser.GameObjects.Text;
  private equationBg!: Phaser.GameObjects.Graphics;
  private equationTextA!: Phaser.GameObjects.Text;
  private equationPlus!: Phaser.GameObjects.Text;
  private equationTextB!: Phaser.GameObjects.Text;
  private equationEq!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private streakText!: Phaser.GameObjects.Text;
  private stabilityBg!: Phaser.GameObjects.Graphics;
  private stabilityFill!: Phaser.GameObjects.Graphics;
  private stabilityText!: Phaser.GameObjects.Text;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteBg!: Phaser.GameObjects.Graphics;
  private muteLabel!: Phaser.GameObjects.Text;

  // Pressure & Feedback banners
  private pressureBanner!: Phaser.GameObjects.Container;
  private pressureBannerBg!: Phaser.GameObjects.Graphics;
  private pressureBannerText!: Phaser.GameObjects.Text;

  private feedbackContainer!: Phaser.GameObjects.Container;
  private feedbackBg!: Phaser.GameObjects.Graphics;
  private feedbackText!: Phaser.GameObjects.Text;
  private feedbackTimer = 0;

  // Lighting & surge overlays
  private darknessOverlay!: Phaser.GameObjects.Rectangle;
  private surgeBorderGfx!: Phaser.GameObjects.Graphics;
  private lightHalos: Phaser.GameObjects.Image[] = [];

  // Overlays (Title & Game Over)
  private titleOverlay!: Phaser.GameObjects.Container;
  private gameOverOverlay!: Phaser.GameObjects.Container;
  private gameOverStatsText!: Phaser.GameObjects.Text;

  // Gamepad polling debounce
  private prevGamepadButtons: boolean[] = [];

  // Layout metrics
  private viewW = 1280;
  private viewH = 720;
  private uiScale = 1;

  constructor() {
    super({ key: 'FoundryScene' });
  }

  init(): void {
    this.screenMode = 'title';
    this.score = 0;
    this.streak = 0;
    this.stability = 100;
    this.orderNumber = 1;
    this.currentOrder = generateOrder(1);
    this.slagSpills = [];
    this.nextSlagId = 1;
    this.pressureShift = 'none';
    this.pressureTimer = 0;
    this.pressureCooldown = 6;
    this.flickerPhase = 0;
    this.alarmCooldown = 0;
    this.cheerTimer = 0;
    this.orderTransitioning = false;
    this.feedbackTimer = 0;
    this.shards = [];
    this.embers = [];
    this.colVisuals = [];
    this.levers = [];
    this.lightHalos = [];
    this.slagVisuals.clear();
    this.prevGamepadButtons = [];
    this.isTouchDevice =
      typeof window !== 'undefined' &&
      (window.matchMedia?.('(pointer: coarse)').matches || 'ontouchstart' in window);
  }

  create(): void {
    this.audio = new FoundryAudio();
    this.audio.init();
    loadFoundryStats().then((s) => {
      this.stats = s;
    });

    this.viewW = this.scale.width;
    this.viewH = this.scale.height;

    // 1. Background
    this.bgImage = this.add.image(this.viewW / 2, this.viewH / 2, 'foundry_bg').setDepth(0);

    // 2. Structural iron dividers & overhead brass pipes
    this.pipesGfx = this.add.graphics().setDepth(4);
    this.dividersGfx = this.add.graphics().setDepth(5);

    // 3. Build 3 place-value columns (Hundreds | Tens | Ones)
    this.resetColumnsForOrder(this.currentOrder);
    for (let i = 0; i < 3; i++) {
      this.colVisuals.push(this.createColumnVisual(i as ColumnIndex));
    }

    // 4. Build 2 brass carry levers (Tens->Hundreds at divider 0-1, Ones->Tens at divider 1-2)
    this.levers.push(this.createLeverVisual(1));
    this.levers.push(this.createLeverVisual(2));

    // 5. Apprentice character on left floor
    this.apprentice = this.add
      .sprite(0, 0, 'apprentice_idle', 0)
      .setOrigin(0.5, 1)
      .setDepth(18);
    this.apprentice.play('apprentice_idle_anim');

    // 6. Forge Ingot Station on right
    this.createForgeStation();

    // 7. Ambient furnace embers
    for (let i = 0; i < 18; i++) {
      const sp = this.add
        .image(Math.random() * this.viewW, Math.random() * this.viewH, 'spark_dot')
        .setDepth(15)
        .setBlendMode(Phaser.BlendModes.ADD)
        .setAlpha(0.5);
      this.embers.push({
        sprite: sp,
        vx: (Math.random() - 0.5) * 18,
        vy: -18 - Math.random() * 26,
        life: Math.random() * 3,
        maxLife: 2.2 + Math.random() * 2.5,
      });
    }

    // 8. Flickering Lights & Surge Flare overlays
    this.darknessOverlay = this.add
      .rectangle(this.viewW / 2, this.viewH / 2, this.viewW, this.viewH, 0x05030a, 0)
      .setDepth(55);
    for (let i = 0; i < 6; i++) {
      const halo = this.add
        .image(0, 0, 'soft_glow')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setDepth(56)
        .setAlpha(0);
      this.lightHalos.push(halo);
    }
    this.surgeBorderGfx = this.add.graphics().setDepth(57);

    // 9. Top HUD, Pressure Banner, Feedback Toast
    this.createHud();
    this.createPressureBanner();
    this.createFeedbackBanner();

    // 10. Title & Game Over Overlays
    this.createTitleOverlay();
    this.createGameOverOverlay();

    // 11. Keyboard shortcuts
    this.bindKeyboard();

    // 12. Responsive resize handling
    this.layout(this.viewW, this.viewH);
    this.refreshAllVisuals();
    this.scale.on('resize', this.handleResize, this);

    // 13. Register window.game debug/test handle
    this.exposeGameHandle();

    // Clean up on shutdown
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
      this.input.keyboard?.removeAllListeners();
      this.audio?.dispose();
    });
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    if (!this.scene?.isActive()) return;
    this.layout(gameSize.width, gameSize.height);
    this.refreshAllVisuals();
  }

  private createColumnVisual(index: ColumnIndex): ColumnVisual {
    const meta = COL_META[index];
    const container = this.add.container(0, 0).setDepth(10);

    const headerBg = this.add.graphics();
    const headerText = this.add
      .text(0, 0, meta.name, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '18px',
        color: meta.hex,
        stroke: '#120b07',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    const subText = this.add
      .text(0, 0, meta.shortName, {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '13px',
        color: '#e7d5bc',
      })
      .setOrigin(0.5);

    // Ore Chute / POUR button
    const chuteBtn = this.add.container(0, 0);
    const chuteBg = this.add.graphics();
    const chuteDigits = this.add
      .text(0, -10, '0 + 0', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '20px',
        color: '#fff7e6',
        stroke: '#160d07',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    const chuteLabel = this.add
      .text(0, 13, 'POUR', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        color: '#fde68a',
      })
      .setOrigin(0.5);
    chuteBtn.add([chuteBg, chuteDigits, chuteLabel]);
    chuteBtn.setInteractive(new Phaser.Geom.Rectangle(-70, -32, 140, 64), Phaser.Geom.Rectangle.Contains);
    chuteBtn.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      if (this.screenMode === 'playing') {
        this.handleChuteTap(index);
      }
    });

    // Crucible + Glow + Crystal stack layer
    const crucibleGlow = this.add
      .image(0, 0, 'soft_glow')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(meta.color)
      .setAlpha(0.32);

    const crucible = this.add.sprite(0, 0, 'crucible', 0).setOrigin(0.5, 0.5);
    const crystalLayer = this.add.container(0, 0);

    // Count medallion on crucible front
    const countBadgeBg = this.add.graphics();
    const countText = this.add
      .text(0, 0, '0', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '30px',
        color: '#fff8eb',
        stroke: '#120a06',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    // Overheat gauge below crucible
    const overheatBarBg = this.add.graphics();
    const overheatBarFill = this.add.graphics();
    const overheatText = this.add
      .text(0, 0, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        color: '#fecaca',
        stroke: '#240505',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    container.add([
      headerBg,
      headerText,
      subText,
      crucibleGlow,
      crystalLayer,
      crucible,
      countBadgeBg,
      countText,
      overheatBarBg,
      overheatBarFill,
      overheatText,
      chuteBtn,
    ]);

    return {
      container,
      headerBg,
      headerText,
      subText,
      chuteBtn,
      chuteBg,
      chuteLabel,
      chuteDigits,
      crucible,
      crucibleGlow,
      crystalLayer,
      countBadgeBg,
      countText,
      overheatBarBg,
      overheatBarFill,
      overheatText,
      colX: 0,
      crucibleY: 0,
      chuteY: 0,
    };
  }

  private createLeverVisual(fromCol: 1 | 2): LeverVisual {
    const container = this.add.container(0, 0).setDepth(22);
    const glow = this.add
      .image(0, 0, 'soft_glow')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0xffc94a)
      .setAlpha(0);
    const sprite = this.add.sprite(0, 0, 'brass_lever', 0).setOrigin(0.5);
    const badgeBg = this.add.graphics();
    const badgeText = this.add
      .text(0, 0, '← 10→1', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        color: '#fef3c7',
        stroke: '#1c1008',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    const hitZone = this.add
      .zone(0, 0, 88, 108)
      .setInteractive({ useHandCursor: true });
    hitZone.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      if (this.screenMode === 'playing') {
        this.pullCarryLever(fromCol);
      }
    });

    container.add([glow, sprite, badgeBg, badgeText, hitZone]);

    return {
      fromCol,
      container,
      glow,
      sprite,
      badgeBg,
      badgeText,
      hitZone,
      pulledTimer: 0,
    };
  }

  private createForgeStation(): void {
    this.forgeContainer = this.add.container(0, 0).setDepth(16);
    this.forgePanelBg = this.add.graphics();
    this.forgeGlow = this.add
      .image(0, 0, 'soft_glow')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(0x34d399)
      .setAlpha(0);

    this.forgeTitleText = this.add
      .text(0, 0, 'INGOT WEIGHT', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        color: '#f3d29c',
        stroke: '#160d07',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    this.forgeWeightText = this.add
      .text(0, 0, '000', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '36px',
        color: '#fff8e7',
        stroke: '#160d07',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    this.forgeIngotPreview = this.add.image(0, 0, 'ingot').setOrigin(0.5);

    this.forgeBtnBg = this.add.graphics();
    this.forgeBtnText = this.add
      .text(0, 0, 'FORGE INGOT', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '17px',
        color: '#fffbeb',
        stroke: '#18100a',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    this.forgeHitZone = this.add
      .zone(0, 0, 160, 64)
      .setInteractive({ useHandCursor: true });
    this.forgeHitZone.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      if (this.screenMode === 'playing') {
        this.attemptForgeIngot();
      }
    });

    this.forgeContainer.add([
      this.forgePanelBg,
      this.forgeGlow,
      this.forgeTitleText,
      this.forgeWeightText,
      this.forgeIngotPreview,
      this.forgeBtnBg,
      this.forgeBtnText,
      this.forgeHitZone,
    ]);
  }

  private createHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(70);
    this.hudBg = this.add.graphics();

    this.orderBadgeText = this.add
      .text(0, 0, 'ORDER #1', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '18px',
        color: '#fbbf24',
        stroke: '#120b07',
        strokeThickness: 4,
      })
      .setOrigin(0, 0.5);

    this.equationBg = this.add.graphics();
    this.equationTextA = this.add
      .text(0, 0, '27', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '26px',
        color: '#fde68a',
        stroke: '#120b07',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.equationPlus = this.add
      .text(0, 0, '+', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '24px',
        color: '#cbd5e1',
      })
      .setOrigin(0.5);
    this.equationTextB = this.add
      .text(0, 0, '16', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '26px',
        color: '#7dd3fc',
        stroke: '#120b07',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.equationEq = this.add
      .text(0, 0, '= ?', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '24px',
        color: '#6ee7b7',
      })
      .setOrigin(0.5);

    this.scoreText = this.add
      .text(0, 0, 'SCORE 0', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '17px',
        color: '#fff7e6',
      })
      .setOrigin(0.5);

    this.streakText = this.add
      .text(0, 0, 'STREAK 0', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '15px',
        color: '#6ee7b7',
      })
      .setOrigin(0.5);

    this.stabilityBg = this.add.graphics();
    this.stabilityFill = this.add.graphics();
    this.stabilityText = this.add
      .text(0, 0, 'STABILITY 100%', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        color: '#fef3c7',
        stroke: '#140c08',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    // Mute button (44x44px tap target)
    this.muteBtn = this.add.container(0, 0);
    this.muteBg = this.add.graphics();
    this.muteLabel = this.add
      .text(0, 0, 'SFX', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '14px',
        color: '#fef3c7',
      })
      .setOrigin(0.5);
    this.muteBtn.add([this.muteBg, this.muteLabel]);
    this.muteBtn.setInteractive(new Phaser.Geom.Rectangle(-24, -22, 48, 44), Phaser.Geom.Rectangle.Contains);
    this.muteBtn.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      const muted = this.audio.toggleMute();
      this.muteLabel.setText(muted ? 'MUTE' : 'SFX');
      this.drawMuteButton();
    });

    this.hudContainer.add([
      this.hudBg,
      this.orderBadgeText,
      this.equationBg,
      this.equationTextA,
      this.equationPlus,
      this.equationTextB,
      this.equationEq,
      this.scoreText,
      this.streakText,
      this.stabilityBg,
      this.stabilityFill,
      this.stabilityText,
      this.muteBtn,
    ]);
  }

  private createPressureBanner(): void {
    this.pressureBanner = this.add.container(0, 0).setDepth(72).setVisible(false);
    this.pressureBannerBg = this.add.graphics();
    this.pressureBannerText = this.add
      .text(0, 0, '', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '16px',
        color: '#fffbeb',
        stroke: '#1e0804',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.pressureBanner.add([this.pressureBannerBg, this.pressureBannerText]);
  }

  private createFeedbackBanner(): void {
    this.feedbackContainer = this.add.container(0, 0).setDepth(74).setVisible(false);
    this.feedbackBg = this.add.graphics();
    this.feedbackText = this.add
      .text(0, 0, '', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '16px',
        color: '#fffbeb',
        stroke: '#120a06',
        strokeThickness: 3,
      })
      .setOrigin(0.5);
    this.feedbackContainer.add([this.feedbackBg, this.feedbackText]);
  }

  private createTitleOverlay(): void {
    this.titleOverlay = this.add.container(0, 0).setDepth(90);
    const dim = this.add.rectangle(0, 0, 100, 100, 0x0d0806, 0.62).setName('dim');
    const card = this.add.graphics().setName('card');

    const title = this.add
      .text(0, -108, 'CRYSTAL FOUNDRY MATH', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '42px',
        color: '#fbbf24',
        stroke: '#1b0f07',
        strokeThickness: 7,
      })
      .setOrigin(0.5)
      .setName('title');

    const subtitle = this.add
      .text(0, -60, 'REGROUPING FOUNDRY  •  GRADE 2–3 ADDITION', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '17px',
        color: '#7dd3fc',
        stroke: '#120b07',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setName('subtitle');

    const howTo = this.add
      .text(
        0,
        -6,
        '1. Pour Ore Chutes into Ones, Tens & Hundreds\n2. Pull Brass 10→1 Levers before 10+ crystals overheat!\n3. Pull Forge Ingot to verify the exact sum!',
        {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: '16px',
          color: '#f5e6d3',
          align: 'center',
          lineSpacing: 6,
        },
      )
      .setOrigin(0.5)
      .setName('howto');

    const startBtnBg = this.add.graphics().setName('startBtnBg');
    const startBtnText = this.add
      .text(0, 92, 'START SHIFT', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '24px',
        color: '#fffbeb',
        stroke: '#241205',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setName('startBtnText');

    const startZone = this.add
      .zone(0, 92, 260, 66)
      .setInteractive({ useHandCursor: true })
      .setName('startZone');
    startZone.on('pointerdown', () => {
      this.startShift();
    });

    const controlsHint = this.add
      .text(
        0,
        142,
        this.isTouchDevice
          ? 'Tap Chutes, Carry Levers & Forge Ingot'
          : 'Click or use Keys: [1/2/3] Pour  •  [J/K] Carry  •  [Space] Forge',
        {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: '14px',
          color: '#d6c1a7',
        },
      )
      .setOrigin(0.5)
      .setName('controlsHint');

    this.titleOverlay.add([dim, card, title, subtitle, howTo, startBtnBg, startBtnText, startZone, controlsHint]);
  }

  private createGameOverOverlay(): void {
    this.gameOverOverlay = this.add.container(0, 0).setDepth(92).setVisible(false);
    const dim = this.add.rectangle(0, 0, 100, 100, 0x0d0706, 0.72).setName('goDim');
    const card = this.add.graphics().setName('goCard');

    const heading = this.add
      .text(0, -96, 'FURNACE MELTDOWN!', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '38px',
        color: '#f87171',
        stroke: '#1d0707',
        strokeThickness: 6,
      })
      .setOrigin(0.5)
      .setName('goHeading');

    this.gameOverStatsText = this.add
      .text(0, -10, '', {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: '18px',
        color: '#fef3c7',
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5)
      .setName('goStats');

    const retryBg = this.add.graphics().setName('retryBg');
    const retryText = this.add
      .text(0, 94, 'NEW SHIFT', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '22px',
        color: '#fffbeb',
        stroke: '#241205',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setName('retryText');

    const retryZone = this.add
      .zone(0, 94, 240, 62)
      .setInteractive({ useHandCursor: true })
      .setName('retryZone');
    retryZone.on('pointerdown', () => {
      this.startShift();
    });

    this.gameOverOverlay.add([dim, card, heading, this.gameOverStatsText, retryBg, retryText, retryZone]);
  }

  private bindKeyboard(): void {
    const kb = this.input.keyboard;
    if (!kb) return;

    kb.on('keydown', (ev: KeyboardEvent) => {
      if (this.screenMode === 'title' || this.screenMode === 'gameover') {
        if (ev.code === 'Space' || ev.code === 'Enter') {
          this.startShift();
        }
        return;
      }

      if (this.screenMode !== 'playing') return;
      this.audio.unlockAndStartBgm();

      if (ev.code === 'Digit1' || ev.code === 'KeyA') this.handleChuteTap(0);
      else if (ev.code === 'Digit2' || ev.code === 'KeyS') this.handleChuteTap(1);
      else if (ev.code === 'Digit3' || ev.code === 'KeyD') this.handleChuteTap(2);
      else if (ev.code === 'KeyJ' || ev.code === 'KeyQ') this.pullCarryLever(1);
      else if (ev.code === 'KeyK' || ev.code === 'KeyE') this.pullCarryLever(2);
      else if (ev.code === 'Space' || ev.code === 'Enter') this.attemptForgeIngot();
      else if (ev.code === 'KeyC') this.cleanFirstSlag();
      else if (ev.code === 'KeyM') {
        const muted = this.audio.toggleMute();
        this.muteLabel.setText(muted ? 'MUTE' : 'SFX');
        this.drawMuteButton();
      }
    });
  }

  // ==================== RESPONSIVE LAYOUT ====================

  private layout(w: number, h: number): void {
    this.viewW = w;
    this.viewH = h;
    const isCompact = w < 920 || h < 460;
    this.uiScale = Phaser.Math.Clamp(Math.min(w / 1280, h / 720), 0.56, 1.15);

    // Background cover fit
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);

    // Top HUD bar
    const hudH = Math.max(54, Math.min(76, h * 0.125));
    this.hudBg.clear();
    this.hudBg.fillStyle(0x160f0b, 0.92);
    this.hudBg.fillRect(0, 0, w, hudH);
    this.hudBg.lineStyle(3, 0xb8863b, 0.9);
    this.hudBg.lineBetween(0, hudH, w, hudH);

    // Leave safe margin on top-left for mobile host Play button
    const leftSafe = isCompact ? 56 : 20;
    const hudMidY = hudH / 2;

    this.orderBadgeText
      .setPosition(leftSafe, hudMidY)
      .setFontSize(isCompact ? '15px' : '19px');

    // Center equation plaque
    const eqW = isCompact ? Math.min(240, w * 0.3) : 290;
    const eqH = hudH - 12;
    const eqX = isCompact ? w * 0.37 : w * 0.4;
    this.equationBg.clear();
    this.equationBg.fillStyle(0x261a12, 0.96);
    this.equationBg.fillRoundedRect(eqX - eqW / 2, hudMidY - eqH / 2, eqW, eqH, 10);
    this.equationBg.lineStyle(2, 0xd99b38, 0.95);
    this.equationBg.strokeRoundedRect(eqX - eqW / 2, hudMidY - eqH / 2, eqW, eqH, 10);

    const eqFont = isCompact ? '21px' : '27px';
    this.equationTextA.setFontSize(eqFont).setPosition(eqX - eqW * 0.28, hudMidY);
    this.equationPlus.setFontSize(eqFont).setPosition(eqX - eqW * 0.08, hudMidY);
    this.equationTextB.setFontSize(eqFont).setPosition(eqX + eqW * 0.12, hudMidY);
    this.equationEq.setFontSize(isCompact ? '19px' : '24px').setPosition(eqX + eqW * 0.34, hudMidY);

    // Score & Streak
    const statsX = isCompact ? w * 0.62 : w * 0.65;
    this.scoreText.setFontSize(isCompact ? '14px' : '17px').setPosition(statsX, hudMidY - (isCompact ? 9 : 11));
    this.streakText.setFontSize(isCompact ? '13px' : '15px').setPosition(statsX, hudMidY + (isCompact ? 10 : 12));

    // Stability bar
    const stabW = isCompact ? 120 : 168;
    const stabH = isCompact ? 20 : 24;
    const stabX = w - (isCompact ? 132 : 178);
    this.stabilityBg.clear();
    this.stabilityBg.fillStyle(0x2a1812, 1);
    this.stabilityBg.fillRoundedRect(stabX - stabW / 2, hudMidY - stabH / 2, stabW, stabH, 8);
    this.stabilityBg.lineStyle(2, 0xb8863b, 0.9);
    this.stabilityBg.strokeRoundedRect(stabX - stabW / 2, hudMidY - stabH / 2, stabW, stabH, 8);
    this.stabilityText
      .setFontSize(isCompact ? '12px' : '14px')
      .setPosition(stabX, hudMidY);
    this.drawStabilityBar(stabX, hudMidY, stabW, stabH);

    // Mute button
    this.muteBtn.setPosition(w - 34, hudMidY);
    this.drawMuteButton();

    // Main playfield coordinates (reserve clean top strip for pressure banner)
    const playTop = hudH + (isCompact ? 26 : 36);
    const playBottom = h - 10;
    const playH = playBottom - playTop;

    // Horizontal bands: Apprentice (left 13%), 3 Columns (middle 64%), Forge Station (right 21%)
    const appX = w * 0.085;
    const colsLeft = w * 0.165;
    const colsRight = w * 0.785;
    const colsW = colsRight - colsLeft;
    const colSpan = colsW / 3;
    const forgeX = w * 0.89;

    // Apprentice placement
    this.apprenticeBaseScale = Phaser.Math.Clamp((playH * 0.62) / 340, 0.34, 0.72);
    this.apprentice.setPosition(appX, playBottom - playH * 0.04).setScale(this.apprenticeBaseScale);

    // Vertical positions inside columns
    const headerY = playTop + playH * 0.075;
    const chuteY = playTop + playH * 0.245;
    const crucibleY = playTop + playH * 0.65;
    const gaugeY = playTop + playH * 0.885;

    // Draw crisp riveted iron & brass column dividers and overhead carry pipes
    this.dividersGfx.clear();
    this.pipesGfx.clear();

    // Overhead carry pipes connecting Ones -> Tens -> Hundreds
    const pipeY = crucibleY - playH * 0.17;
    this.pipesGfx.lineStyle(Math.max(8, 13 * this.uiScale), 0x785021, 0.95);
    this.pipesGfx.lineBetween(colsLeft + colSpan * 0.5, pipeY, colsLeft + colSpan * 2.5, pipeY);
    this.pipesGfx.lineStyle(Math.max(3, 5 * this.uiScale), 0xdba44a, 0.9);
    this.pipesGfx.lineBetween(colsLeft + colSpan * 0.5, pipeY - 2, colsLeft + colSpan * 2.5, pipeY - 2);

    // Column dividers
    for (let d = 0; d <= 3; d++) {
      const dx = colsLeft + d * colSpan;
      this.dividersGfx.fillStyle(0x1f1713, 0.92);
      this.dividersGfx.fillRect(dx - 5, playTop + 4, 10, playH - 8);
      this.dividersGfx.lineStyle(2, 0xc7923e, 0.85);
      this.dividersGfx.lineBetween(dx - 5, playTop + 4, dx - 5, playBottom - 4);
      this.dividersGfx.lineBetween(dx + 5, playTop + 4, dx + 5, playBottom - 4);
      // Rivets along dividers
      this.dividersGfx.fillStyle(0xe5b869, 0.9);
      for (let ry = playTop + 20; ry < playBottom - 16; ry += 46) {
        this.dividersGfx.fillCircle(dx, ry, 2.5);
      }
    }

    // Position each column
    const crucibleScale = Phaser.Math.Clamp(Math.min((colSpan * 0.72) / 256, (playH * 0.42) / 256), 0.38, 0.82);
    const chuteW = Math.min(colSpan * 0.78, 152);
    const chuteH = Math.max(46, Math.min(62, playH * 0.135));

    for (let i = 0; i < 3; i++) {
      const cv = this.colVisuals[i];
      const cx = colsLeft + colSpan * (i + 0.5);
      cv.colX = cx;
      cv.crucibleY = crucibleY;
      cv.chuteY = chuteY;
      cv.container.setPosition(0, 0);

      // Header plate
      const hw = Math.min(colSpan * 0.84, 174);
      const hh = Math.max(34, playH * 0.095);
      cv.headerBg.clear();
      cv.headerBg.fillStyle(0x1c130e, 0.92);
      cv.headerBg.fillRoundedRect(cx - hw / 2, headerY - hh / 2, hw, hh, 8);
      cv.headerBg.lineStyle(2, COL_META[i].color, 0.88);
      cv.headerBg.strokeRoundedRect(cx - hw / 2, headerY - hh / 2, hw, hh, 8);

      cv.headerText
        .setPosition(cx, headerY - hh * 0.15)
        .setFontSize(isCompact ? '14px' : '18px');
      cv.subText
        .setPosition(cx, headerY + hh * 0.26)
        .setFontSize(isCompact ? '11px' : '13px');

      // Chute button
      cv.chuteBtn.setPosition(cx, chuteY);
      cv.chuteBtn.input?.hitArea.setTo(-chuteW / 2, -chuteH / 2, chuteW, chuteH);
      cv.chuteDigits.setFontSize(isCompact ? '16px' : '20px').setPosition(0, -chuteH * 0.17);
      cv.chuteLabel.setFontSize(isCompact ? '12px' : '14px').setPosition(0, chuteH * 0.22);

      // Crucible
      cv.crucible.setPosition(cx, crucibleY).setScale(crucibleScale);
      cv.crucibleGlow.setPosition(cx, crucibleY - 22 * crucibleScale).setScale(crucibleScale * 2.2);
      cv.crystalLayer.setPosition(cx, crucibleY - 84 * crucibleScale);

      // Count badge on crucible front
      const badgeR = Math.max(20, 27 * crucibleScale);
      cv.countBadgeBg.setPosition(cx, crucibleY + 14 * crucibleScale);
      cv.countText
        .setPosition(cx, crucibleY + 14 * crucibleScale)
        .setFontSize(isCompact ? '22px' : '30px');
      this.drawCountBadge(cv, this.columns[i], badgeR);

      // Overheat gauge
      cv.overheatBarBg.setPosition(cx, gaugeY);
      cv.overheatBarFill.setPosition(cx, gaugeY);
      cv.overheatText.setPosition(cx, gaugeY + 16).setFontSize(isCompact ? '12px' : '14px');
    }

    // Position 2 Brass Carry Levers on the column dividers
    const leverScale = Phaser.Math.Clamp(crucibleScale * 0.56, 0.24, 0.44);
    for (const lv of this.levers) {
      const dividerIdx = lv.fromCol === 1 ? 1 : 2;
      const lx = colsLeft + dividerIdx * colSpan;
      const ly = crucibleY - playH * 0.05;
      lv.container.setPosition(lx, ly);
      lv.sprite.setScale(leverScale);
      lv.glow.setScale(leverScale * 2.8);
      lv.badgeText.setPosition(0, 46 * leverScale + 18).setFontSize(isCompact ? '12px' : '14px');
      lv.hitZone.setSize(Math.max(64, colSpan * 0.42), Math.max(78, playH * 0.24));
    }

    // Forge Ingot Station on the right
    const forgeW = Math.max(138, w * 0.185);
    const forgeH = playH * 0.82;
    const forgeY = playTop + playH * 0.5;
    this.forgeContainer.setPosition(forgeX, forgeY);
    this.forgePanelBg.clear();
    this.forgePanelBg.fillStyle(0x1a120d, 0.92);
    this.forgePanelBg.fillRoundedRect(-forgeW / 2, -forgeH / 2, forgeW, forgeH, 14);
    this.forgePanelBg.lineStyle(3, 0xc7923e, 0.9);
    this.forgePanelBg.strokeRoundedRect(-forgeW / 2, -forgeH / 2, forgeW, forgeH, 14);

    this.forgeTitleText.setPosition(0, -forgeH * 0.38).setFontSize(isCompact ? '13px' : '16px');
    this.forgeWeightText.setPosition(0, -forgeH * 0.22).setFontSize(isCompact ? '28px' : '38px');
    this.forgeIngotPreview
      .setPosition(0, forgeH * 0.02)
      .setScale(Phaser.Math.Clamp((forgeH * 0.3) / 256, 0.24, 0.46));
    this.forgeGlow.setPosition(0, forgeH * 0.02).setScale(1.3 * this.uiScale);

    const fBtnW = forgeW - 20;
    const fBtnH = Math.max(46, Math.min(62, forgeH * 0.18));
    const fBtnY = forgeH * 0.34;
    this.forgeBtnText.setPosition(0, fBtnY).setFontSize(isCompact ? '14px' : '17px');
    this.forgeHitZone.setPosition(0, fBtnY).setSize(fBtnW, fBtnH);

    // Pressure Banner (cleanly in reserved strip below top HUD)
    this.pressureBanner.setPosition((colsLeft + colsRight) / 2, hudH + (isCompact ? 13 : 18));

    // Feedback Toast (bottom center)
    this.feedbackContainer.setPosition((colsLeft + colsRight) / 2, playBottom - 20);

    // Darkness & Light Halos
    this.darknessOverlay.setPosition(w / 2, h / 2).setSize(w, h);
    for (let i = 0; i < 3; i++) {
      this.lightHalos[i]
        .setPosition(this.colVisuals[i].colX, crucibleY - 12)
        .setTint(COL_META[i].color)
        .setScale(crucibleScale * 2.8);
    }
    this.lightHalos[3].setPosition(this.levers[0].container.x, this.levers[0].container.y).setTint(0xffc94a).setScale(1.1);
    this.lightHalos[4].setPosition(this.levers[1].container.x, this.levers[1].container.y).setTint(0xffc94a).setScale(1.1);
    this.lightHalos[5].setPosition(forgeX, forgeY).setTint(0x34d399).setScale(1.5);

    // Reposition active slag spills
    for (const sp of this.slagSpills) {
      const sv = this.slagVisuals.get(sp.id);
      if (sv) {
        sv.container.setPosition(colsLeft + sp.xNorm * colsW, playBottom - 44 - sp.yNorm * 45);
      }
    }

    // Layout Title & Game Over overlays
    this.layoutOverlays(w, h, isCompact);
  }

  private layoutOverlays(w: number, h: number, isCompact: boolean): void {
    // Title overlay
    this.titleOverlay.setPosition(w / 2, h / 2);
    const dim = this.titleOverlay.getByName('dim') as Phaser.GameObjects.Rectangle;
    dim.setSize(w, h);
    const cardW = Math.min(w - 32, isCompact ? 560 : 660);
    const cardH = Math.min(h - 24, isCompact ? 320 : 370);
    const card = this.titleOverlay.getByName('card') as Phaser.GameObjects.Graphics;
    card.clear();
    card.fillStyle(0x1a110c, 0.94);
    card.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 18);
    card.lineStyle(4, 0xd99b38, 1);
    card.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 18);

    const title = this.titleOverlay.getByName('title') as Phaser.GameObjects.Text;
    const sub = this.titleOverlay.getByName('subtitle') as Phaser.GameObjects.Text;
    const howTo = this.titleOverlay.getByName('howto') as Phaser.GameObjects.Text;
    const startBtnBg = this.titleOverlay.getByName('startBtnBg') as Phaser.GameObjects.Graphics;
    const startBtnText = this.titleOverlay.getByName('startBtnText') as Phaser.GameObjects.Text;
    const startZone = this.titleOverlay.getByName('startZone') as Phaser.GameObjects.Zone;
    const controlsHint = this.titleOverlay.getByName('controlsHint') as Phaser.GameObjects.Text;

    title.setFontSize(isCompact ? '28px' : '42px').setY(-cardH * 0.32);
    sub.setFontSize(isCompact ? '13px' : '16px').setY(-cardH * 0.17);
    howTo.setFontSize(isCompact ? '13px' : '16px').setY(cardH * 0.01);

    const btnW = 240;
    const btnH = isCompact ? 50 : 60;
    const btnY = cardH * 0.26;
    startBtnBg.clear();
    startBtnBg.fillStyle(0xd97706, 1);
    startBtnBg.fillRoundedRect(-btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
    startBtnBg.lineStyle(3, 0xfef08a, 1);
    startBtnBg.strokeRoundedRect(-btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
    startBtnText.setFontSize(isCompact ? '20px' : '24px').setY(btnY);
    startZone.setPosition(0, btnY).setSize(btnW, btnH);
    controlsHint.setFontSize(isCompact ? '12px' : '14px').setY(cardH * 0.42);

    // Game Over overlay
    this.gameOverOverlay.setPosition(w / 2, h / 2);
    const goDim = this.gameOverOverlay.getByName('goDim') as Phaser.GameObjects.Rectangle;
    goDim.setSize(w, h);
    const goW = Math.min(w - 32, 520);
    const goH = Math.min(h - 28, isCompact ? 290 : 340);
    const goCard = this.gameOverOverlay.getByName('goCard') as Phaser.GameObjects.Graphics;
    goCard.clear();
    goCard.fillStyle(0x1a0e0c, 0.95);
    goCard.fillRoundedRect(-goW / 2, -goH / 2, goW, goH, 18);
    goCard.lineStyle(4, 0xef4444, 1);
    goCard.strokeRoundedRect(-goW / 2, -goH / 2, goW, goH, 18);

    const goHead = this.gameOverOverlay.getByName('goHeading') as Phaser.GameObjects.Text;
    const retryBg = this.gameOverOverlay.getByName('retryBg') as Phaser.GameObjects.Graphics;
    const retryText = this.gameOverOverlay.getByName('retryText') as Phaser.GameObjects.Text;
    const retryZone = this.gameOverOverlay.getByName('retryZone') as Phaser.GameObjects.Zone;

    goHead.setFontSize(isCompact ? '28px' : '38px').setY(-goH * 0.3);
    this.gameOverStatsText.setFontSize(isCompact ? '15px' : '18px').setY(-goH * 0.02);

    const rBtnY = goH * 0.3;
    retryBg.clear();
    retryBg.fillStyle(0xd97706, 1);
    retryBg.fillRoundedRect(-115, rBtnY - 27, 230, 54, 12);
    retryBg.lineStyle(3, 0xfef08a, 1);
    retryBg.strokeRoundedRect(-115, rBtnY - 27, 230, 54, 12);
    retryText.setY(rBtnY);
    retryZone.setPosition(0, rBtnY).setSize(230, 54);
  }

  // ==================== GAME FLOW ====================

  public startShift(): void {
    this.audio.unlockAndStartBgm();
    this.audio.play('lever');
    this.screenMode = 'playing';
    this.score = 0;
    this.streak = 0;
    this.stability = 100;
    this.orderNumber = 1;
    this.pressureShift = 'none';
    this.pressureTimer = 0;
    this.pressureCooldown = 6;
    this.orderTransitioning = false;
    this.clearAllSlagVisuals();

    this.titleOverlay.setVisible(false);
    this.gameOverOverlay.setVisible(false);

    this.loadOrder(1);
    this.showFeedback('Start at ONES: tap POUR, then pull 10→1 if it reaches 10+!', 0xf59e0b, 4.0);
  }

  private loadOrder(num: number): void {
    this.orderNumber = num;
    this.currentOrder = generateOrder(num);
    this.resetColumnsForOrder(this.currentOrder);
    this.orderTransitioning = false;

    // Progressive Mid-Run Pressure Shifts:
    // Order 2: Surge Flare intro
    // Order 3: Ore Chute Jam intro
    // Order 4: Flickering Foundry Lights intro
    // Order 5+: Mix of jams + timed surge/flicker shifts
    if (num === 2) {
      this.activatePressureShift('surge', 13);
    } else if (num === 3) {
      this.columns[2].jammedTaps = 3; // Jam Ones chute
      this.showFeedback('CHUTE JAM! Tap the jammed ONES chute 3 times to clear it!', 0xf97316, 3.8);
    } else if (num === 4) {
      this.activatePressureShift('flicker', 14);
    } else if (num >= 5) {
      // Chance of chute jam on a non-zero column
      const jamCol = (Math.random() < 0.55 ? 2 : 1) as ColumnIndex;
      if (Math.random() < 0.7) {
        this.columns[jamCol].jammedTaps = 3;
      }
      if (num % 2 === 1) {
        this.activatePressureShift('surge', 12);
      } else {
        this.activatePressureShift('flicker', 13);
      }
    }

    this.refreshAllVisuals();
  }

  private resetColumnsForOrder(order: OrderProblem): void {
    const baseOverheat = Math.max(7.0, 11.5 - this.orderNumber * 0.35);
    this.columns = [0, 1, 2].map((idx) => {
      const m = COL_META[idx];
      const bothZero = order.digitsA[idx] === 0 && order.digitsB[idx] === 0;
      return {
        index: idx as ColumnIndex,
        name: m.name,
        shortName: m.shortName,
        placeValue: m.placeValue,
        poured: bothZero && idx === 0, // Auto-skip Hundreds chute if 2-digit problem (0 + 0)
        count: 0,
        isOverheating: false,
        overheatTimer: baseOverheat,
        overheatMax: baseOverheat,
        jammedTaps: 0,
        ignitionFlash: 0,
      };
    });
  }

  public handleChuteTap(colIndex: ColumnIndex): boolean {
    if (this.screenMode !== 'playing' || this.orderTransitioning) return false;
    const col = this.columns[colIndex];
    if (!col) return false;

    // Handle Ore Chute Jam first
    if (col.jammedTaps > 0) {
      col.jammedTaps--;
      this.audio.play('tap', { rate: 0.95 + (3 - col.jammedTaps) * 0.12 });
      const cv = this.colVisuals[colIndex];
      this.tweens.add({
        targets: cv.chuteBtn,
        x: cv.colX + (Math.random() > 0.5 ? 7 : -7),
        duration: 50,
        yoyo: true,
        onComplete: () => cv.chuteBtn.setX(cv.colX),
      });
      this.spawnSparks(cv.colX, cv.chuteY, 0xf97316, 6);
      if (col.jammedTaps === 0) {
        this.showFeedback(`${col.name} chute unjammed! Tap again to POUR!`, 0x34d399, 2.2);
      }
      this.refreshColumnVisual(colIndex);
      return true;
    }

    if (col.poured) {
      this.audio.play('error', { volume: 0.35 });
      return false;
    }

    const addCount = this.currentOrder.digitsA[colIndex] + this.currentOrder.digitsB[colIndex];
    col.poured = true;
    col.count += addCount;
    this.audio.play('pour');

    // Animate pouring crystals dropping into crucible
    const cv = this.colVisuals[colIndex];
    this.spawnPourCascade(colIndex, Math.min(addCount, 12));
    this.tweens.add({
      targets: cv.crucible,
      scaleY: cv.crucible.scaleY * 0.9,
      duration: 90,
      yoyo: true,
    });

    this.checkOverheatState(colIndex);
    this.refreshAllVisuals();
    return true;
  }

  private checkOverheatState(colIndex: ColumnIndex): void {
    const col = this.columns[colIndex];
    if (col.count >= 10) {
      if (!col.isOverheating) {
        col.isOverheating = true;
        col.overheatTimer = col.overheatMax;
        this.audio.play('alarm', { volume: 0.55 });
        const nextName = colIndex === 2 ? 'TENS' : 'HUNDREDS';
        this.showFeedback(
          `${col.name} OVERHEATING (${col.count})! Pull the 10→1 lever into ${nextName}!`,
          0xef4444,
          3.2,
        );
      }
    } else {
      col.isOverheating = false;
      col.overheatTimer = col.overheatMax;
    }
  }

  public pullCarryLever(fromCol: 1 | 2): boolean {
    if (this.screenMode !== 'playing' || this.orderTransitioning) return false;
    const src = this.columns[fromCol];
    const dst = this.columns[(fromCol - 1) as ColumnIndex];
    const lever = this.levers.find((l) => l.fromCol === fromCol);

    if (src.count < 10) {
      this.audio.play('error', { volume: 0.45 });
      this.showFeedback(
        `${src.name} only has ${src.count}. Need 10+ crystals to carry 10→1!`,
        0xf59e0b,
        2.4,
      );
      return false;
    }

    // Pull lever animation & smelting transfer: 10 units -> 1 unit in next column left
    src.count -= 10;
    dst.count += 1;
    this.score += 25;

    if (lever) {
      lever.pulledTimer = 0.45;
      lever.sprite.setFrame(1);
    }

    this.audio.play('lever');
    this.audio.play('smelt');
    this.triggerApprenticeReaction(false);

    // Visual molten smelting arc from src crucible to dst crucible
    const srcVis = this.colVisuals[fromCol];
    const dstVis = this.colVisuals[fromCol - 1];
    this.spawnSmeltArc(srcVis.colX, srcVis.crucibleY - 24, dstVis.colX, dstVis.crucibleY - 24, COL_META[fromCol - 1].color);

    this.checkOverheatState(fromCol);
    this.checkOverheatState((fromCol - 1) as ColumnIndex);

    this.showFeedback(
      `Regrouped 10 ${src.name} → 1 ${dst.name}!`,
      COL_META[fromCol - 1].color,
      2.2,
    );

    this.refreshAllVisuals();
    return true;
  }

  public attemptForgeIngot(): boolean {
    if (this.screenMode !== 'playing' || this.orderTransitioning) return false;
    const check = checkForgeReadiness(this.columns, this.currentOrder.sum, this.slagSpills.length);

    if (!check.ok) {
      this.audio.play('error');
      this.showFeedback(check.reason, 0xef4444, 2.8);
      this.cameras.main.shake(120, 0.004);
      return false;
    }

    // Success! Exact ingot weight verified!
    this.orderTransitioning = true;
    this.streak++;
    const orderPoints = 100 + Math.min(this.streak * 25, 150);
    this.score += orderPoints;
    this.stability = Math.min(100, this.stability + 10);

    // Persist stats
    this.stats.ordersForged++;
    this.stats.highScore = Math.max(this.stats.highScore, this.score);
    this.stats.bestStreak = Math.max(this.stats.bestStreak, this.streak);
    saveFoundryStats(this.stats);

    this.audio.play('forge');
    this.triggerApprenticeReaction(true);

    // Celebratory ingot pop + sparks
    this.spawnSparks(this.forgeContainer.x, this.forgeContainer.y, 0xfbbf24, 18);
    this.spawnSparks(this.forgeContainer.x, this.forgeContainer.y, 0x38bdf8, 12);
    this.tweens.add({
      targets: this.forgeIngotPreview,
      scale: this.forgeIngotPreview.scale * 1.38,
      angle: 8,
      duration: 240,
      yoyo: true,
      ease: 'Back.easeOut',
      onComplete: () => this.forgeIngotPreview.setAngle(0),
    });

    this.showFeedback(
      `${this.currentOrder.a} + ${this.currentOrder.b} = ${this.currentOrder.sum}! Ingot Forged! +${orderPoints}`,
      0x10b981,
      2.6,
    );

    this.refreshAllVisuals();

    this.time.delayedCall(1550, () => {
      if (this.screenMode === 'playing') {
        this.loadOrder(this.orderNumber + 1);
      }
    });

    return true;
  }

  private triggerMeltdown(colIndex: ColumnIndex): void {
    const col = this.columns[colIndex];
    const cv = this.colVisuals[colIndex];

    this.audio.play('meltdown');
    this.cameras.main.shake(320, 0.012);
    this.streak = 0;
    this.stability = Math.max(0, this.stability - 25);

    // 1. Spawn 2 molten slag spills on the deck (capped at 4 total)
    const toSpawn = Math.min(2, Math.max(0, 4 - this.slagSpills.length));
    for (let s = 0; s < toSpawn; s++) {
      this.spawnSlagSpill();
    }

    // 2. Ricochet hot crystal shards across adjacent columns
    for (let k = 0; k < 4; k++) {
      const shard = this.add
        .image(cv.colX, cv.crucibleY - 25, COL_META[colIndex].tex)
        .setScale(0.18)
        .setDepth(40)
        .setTint(0xff6b35);
      const dir = k % 2 === 0 ? -1 : 1;
      this.shards.push({
        sprite: shard,
        vx: dir * (160 + Math.random() * 190),
        vy: -(180 + Math.random() * 160),
        rotSpeed: dir * (6 + Math.random() * 6),
        life: 1.1,
      });
    }

    // 3. Ignite neighboring crucibles (mini meltdown visual + heat pressure)
    const neighbors = [colIndex - 1, colIndex + 1].filter((i) => i >= 0 && i <= 2) as ColumnIndex[];
    for (const ni of neighbors) {
      const nc = this.columns[ni];
      nc.ignitionFlash = 1.6;
      if (nc.isOverheating) {
        nc.overheatTimer = Math.max(2.0, nc.overheatTimer - 2.5);
      }
      this.spawnSparks(this.colVisuals[ni].colX, this.colVisuals[ni].crucibleY, 0xef4444, 12);
    }

    // Reset triggered crucible timer slightly so player has time to recover
    col.overheatTimer = col.overheatMax * 0.78;

    this.showFeedback(
      `MELTDOWN in ${col.name}! Clean molten slag & pull 10→1 lever!`,
      0xef4444,
      3.5,
    );

    if (this.stability <= 0) {
      this.triggerGameOver();
    } else {
      this.refreshAllVisuals();
    }
  }

  private spawnSlagSpill(): void {
    const id = this.nextSlagId++;
    const xNorm = 0.14 + Math.random() * 0.72;
    const yNorm = Math.random() * 0.75;
    const spill: SlagSpillState = { id, xNorm, yNorm, tapsLeft: 2 };
    this.slagSpills.push(spill);

    const colsLeft = this.viewW * 0.165;
    const colsW = this.viewW * 0.62;
    const x = colsLeft + xNorm * colsW;
    const y = this.viewH - 54 - yNorm * 45;

    const container = this.add.container(x, y).setDepth(35);
    const sprite = this.add.image(0, 0, 'slag').setScale(0.32 * this.uiScale);
    const label = this.add
      .text(0, -28 * this.uiScale, 'TAP SLAG (2)', {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: '13px',
        color: '#fef08a',
        stroke: '#240705',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    container.add([sprite, label]);
    container.setInteractive(new Phaser.Geom.Rectangle(-42, -32, 84, 64), Phaser.Geom.Rectangle.Contains);
    container.on('pointerdown', () => {
      this.audio.unlockAndStartBgm();
      this.tapSlag(id);
    });

    this.slagVisuals.set(id, { id, container, sprite, label });
  }

  private tapSlag(id: number): void {
    const idx = this.slagSpills.findIndex((s) => s.id === id);
    if (idx === -1) return;
    const sp = this.slagSpills[idx];
    const sv = this.slagVisuals.get(id);
    sp.tapsLeft--;
    this.audio.play('tap', { rate: 1.15 });

    if (sv) {
      this.spawnSparks(sv.container.x, sv.container.y, 0xf97316, 8);
    }

    if (sp.tapsLeft <= 0) {
      this.slagSpills.splice(idx, 1);
      if (sv) {
        sv.container.destroy();
        this.slagVisuals.delete(id);
      }
      this.score += 15;
      if (this.slagSpills.length === 0) {
        this.showFeedback('Molten slag cleared!', 0x34d399, 1.8);
      }
    } else if (sv) {
      sv.label.setText(`TAP SLAG (${sp.tapsLeft})`);
      sv.sprite.setScale(sv.sprite.scale * 0.85);
    }
    this.refreshAllVisuals();
  }

  public cleanFirstSlag(): void {
    if (this.slagSpills.length > 0) {
      this.tapSlag(this.slagSpills[0].id);
    }
  }

  public cleanAllSlag(): void {
    this.clearAllSlagVisuals();
    this.refreshAllVisuals();
  }

  private clearAllSlagVisuals(): void {
    for (const sv of this.slagVisuals.values()) {
      sv.container.destroy();
    }
    this.slagVisuals.clear();
    this.slagSpills = [];
  }

  private activatePressureShift(kind: PressureShift, durationSec: number): void {
    this.pressureShift = kind;
    this.pressureTimer = durationSec;
    if (kind === 'surge') {
      this.audio.play('alarm', { rate: 1.25 });
      this.showPressureBanner('SURGE FLARE! OVERHEAT TIMERS 2× FASTER!', 0xea580c);
    } else if (kind === 'flicker') {
      this.showPressureBanner('FOUNDRY LIGHTS FLICKERING — FOLLOW THE CRYSTAL GLOW!', 0x4f46e5);
    } else {
      this.pressureBanner.setVisible(false);
    }
  }

  private showPressureBanner(msg: string, color: number): void {
    this.pressureBannerText.setText(msg);
    const padX = 20;
    const bw = Math.min(this.viewW - 40, this.pressureBannerText.width + padX * 2);
    const bh = 30;
    this.pressureBannerBg.clear();
    this.pressureBannerBg.fillStyle(color, 0.92);
    this.pressureBannerBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
    this.pressureBannerBg.lineStyle(2, 0xfef3c7, 0.9);
    this.pressureBannerBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
    this.pressureBanner.setVisible(true);
  }

  private showFeedback(msg: string, color: number, duration = 2.6): void {
    this.feedbackText.setText(msg);
    const bw = Math.min(this.viewW - 36, this.feedbackText.width + 32);
    const bh = 34;
    this.feedbackBg.clear();
    this.feedbackBg.fillStyle(0x160f0b, 0.94);
    this.feedbackBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
    this.feedbackBg.lineStyle(2, color, 0.95);
    this.feedbackBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
    this.feedbackContainer.setVisible(true).setAlpha(1);
    this.feedbackTimer = duration;
  }

  private triggerApprenticeReaction(cheer: boolean): void {
    if (cheer) {
      this.cheerTimer = 1.4;
      this.apprentice.stop();
      this.apprentice.setTexture('apprentice_cheer');
      this.tweens.add({
        targets: this.apprentice,
        y: this.apprentice.y - 16,
        duration: 180,
        yoyo: true,
        ease: 'Quad.easeOut',
      });
    } else {
      this.tweens.add({
        targets: this.apprentice,
        scaleY: this.apprenticeBaseScale * 0.92,
        duration: 90,
        yoyo: true,
      });
    }
  }

  private triggerGameOver(): void {
    this.screenMode = 'gameover';
    this.pressureShift = 'none';
    this.pressureBanner.setVisible(false);
    this.darknessOverlay.setAlpha(0);
    this.surgeBorderGfx.clear();

    this.stats.highScore = Math.max(this.stats.highScore, this.score);
    this.stats.bestStreak = Math.max(this.stats.bestStreak, this.streak);
    saveFoundryStats(this.stats);

    this.gameOverStatsText.setText(
      `Orders Completed: ${this.orderNumber - 1}\nScore: ${this.score}   •   Best Score: ${this.stats.highScore}\nBest Streak: ${this.stats.bestStreak}`,
    );
    this.gameOverOverlay.setVisible(true);
  }

  // ==================== VFX HELPERS ====================

  private spawnPourCascade(colIndex: ColumnIndex, count: number): void {
    const cv = this.colVisuals[colIndex];
    const tex = COL_META[colIndex].tex;
    for (let i = 0; i < count; i++) {
      const drop = this.add
        .image(cv.colX + (Math.random() - 0.5) * 34, cv.chuteY + 20, tex)
        .setScale(0.16 * this.uiScale)
        .setDepth(28);
      this.tweens.add({
        targets: drop,
        y: cv.crucibleY - 22,
        angle: (Math.random() - 0.5) * 90,
        duration: 220 + i * 28,
        ease: 'Quad.easeIn',
        onComplete: () => {
          this.spawnSparks(drop.x, drop.y, COL_META[colIndex].color, 2);
          drop.destroy();
        },
      });
    }
  }

  private spawnSmeltArc(x1: number, y1: number, x2: number, y2: number, color: number): void {
    const orb = this.add
      .image(x1, y1, 'soft_glow')
      .setBlendMode(Phaser.BlendModes.ADD)
      .setTint(color)
      .setScale(0.7)
      .setDepth(38);
    const midX = (x1 + x2) / 2;
    const midY = Math.min(y1, y2) - 90 * this.uiScale;
    const curve = new Phaser.Curves.QuadraticBezier(
      new Phaser.Math.Vector2(x1, y1),
      new Phaser.Math.Vector2(midX, midY),
      new Phaser.Math.Vector2(x2, y2),
    );
    const follower = { t: 0 };
    this.tweens.add({
      targets: follower,
      t: 1,
      duration: 360,
      ease: 'Cubic.easeInOut',
      onUpdate: () => {
        const pt = curve.getPoint(follower.t);
        orb.setPosition(pt.x, pt.y);
      },
      onComplete: () => {
        this.spawnSparks(x2, y2, color, 12);
        orb.destroy();
      },
    });
  }

  private spawnSparks(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const sp = this.add
        .image(x, y, 'spark_dot')
        .setBlendMode(Phaser.BlendModes.ADD)
        .setTint(color)
        .setScale(0.7 + Math.random() * 0.7)
        .setDepth(42);
      const ang = Math.random() * Math.PI * 2;
      const spd = 40 + Math.random() * 120;
      this.tweens.add({
        targets: sp,
        x: x + Math.cos(ang) * spd,
        y: y + Math.sin(ang) * spd - 20,
        alpha: 0,
        scale: 0.1,
        duration: 320 + Math.random() * 240,
        ease: 'Quad.easeOut',
        onComplete: () => sp.destroy(),
      });
    }
  }

  // ==================== VISUAL REFRESH ====================

  private refreshAllVisuals(): void {
    // Top HUD
    this.orderBadgeText.setText(`ORDER #${this.orderNumber}`);
    this.equationTextA.setText(`${this.currentOrder.a}`);
    this.equationTextB.setText(`${this.currentOrder.b}`);
    this.scoreText.setText(`SCORE ${this.score}`);
    this.streakText.setText(`STREAK ×${Math.max(1, this.streak)}`);
    this.stabilityText.setText(`STABILITY ${Math.round(this.stability)}%`);

    const isCompact = this.viewW < 920 || this.viewH < 460;
    const hudH = Math.max(54, Math.min(76, this.viewH * 0.125));
    const stabW = isCompact ? 120 : 168;
    const stabH = isCompact ? 20 : 24;
    const stabX = this.viewW - (isCompact ? 132 : 178);
    this.drawStabilityBar(stabX, hudH / 2, stabW, stabH);

    // Columns
    for (let i = 0; i < 3; i++) {
      this.refreshColumnVisual(i as ColumnIndex);
    }

    // Carry levers
    for (const lv of this.levers) {
      const ready = this.columns[lv.fromCol].count >= 10;
      lv.badgeBg.clear();
      lv.badgeBg.fillStyle(ready ? 0xd97706 : 0x241912, 0.95);
      lv.badgeBg.fillRoundedRect(-38, lv.badgeText.y - 13, 76, 26, 7);
      lv.badgeBg.lineStyle(2, ready ? 0xfef08a : 0x8a6434, 1);
      lv.badgeBg.strokeRoundedRect(-38, lv.badgeText.y - 13, 76, 26, 7);
      lv.badgeText.setColor(ready ? '#ffffff' : '#b89f82');
      lv.glow.setAlpha(ready ? 0.65 : 0);
    }

    // Forge Station
    const check = checkForgeReadiness(this.columns, this.currentOrder.sum, this.slagSpills.length);
    this.forgeWeightText.setText(`${check.currentWeight}`);
    this.forgeWeightText.setColor(check.ok ? '#6ee7b7' : '#fff8e7');

    const forgeW = Math.max(138, this.viewW * 0.185);
    const playH = this.viewH - hudH - 20;
    const forgeH = playH * 0.82;
    const fBtnW = forgeW - 20;
    const fBtnH = Math.max(46, Math.min(62, forgeH * 0.18));
    const fBtnY = forgeH * 0.34;

    this.forgeBtnBg.clear();
    this.forgeBtnBg.fillStyle(check.ok ? 0x059669 : 0x4b3626, 1);
    this.forgeBtnBg.fillRoundedRect(-fBtnW / 2, fBtnY - fBtnH / 2, fBtnW, fBtnH, 10);
    this.forgeBtnBg.lineStyle(2.5, check.ok ? 0xa7f3d0 : 0x9a7545, 1);
    this.forgeBtnBg.strokeRoundedRect(-fBtnW / 2, fBtnY - fBtnH / 2, fBtnW, fBtnH, 10);
    this.forgeGlow.setAlpha(check.ok ? 0.55 : 0.08);
    this.forgeIngotPreview.setAlpha(check.ok ? 1 : 0.45);
  }

  private refreshColumnVisual(index: ColumnIndex): void {
    const col = this.columns[index];
    const cv = this.colVisuals[index];
    const meta = COL_META[index];

    const colSpan = (this.viewW * 0.62) / 3;
    const hudH = Math.max(54, Math.min(76, this.viewH * 0.125));
    const playH = this.viewH - hudH - 20;
    const chuteW = Math.min(colSpan * 0.78, 152);
    const chuteH = Math.max(46, Math.min(62, playH * 0.135));

    // Highlight next recommended unpoured column (rightmost unpoured)
    const unpouredRightmost = [2, 1, 0].find((idx) => !this.columns[idx].poured);
    const isRecommended = unpouredRightmost === index && !col.poured;

    // Chute button styling
    cv.chuteBg.clear();
    const dA = this.currentOrder.digitsA[index];
    const dB = this.currentOrder.digitsB[index];
    cv.chuteDigits.setText(`${dA} + ${dB}`);

    if (col.jammedTaps > 0) {
      cv.chuteBg.fillStyle(0x9a3412, 0.98);
      cv.chuteBg.fillRoundedRect(-chuteW / 2, -chuteH / 2, chuteW, chuteH, 10);
      cv.chuteBg.lineStyle(3, 0xfdba74, 1);
      cv.chuteBg.strokeRoundedRect(-chuteW / 2, -chuteH / 2, chuteW, chuteH, 10);
      cv.chuteLabel.setText(`JAM! TAP (${col.jammedTaps})`).setColor('#fef08a');
    } else if (col.poured) {
      cv.chuteBg.fillStyle(0x231b16, 0.85);
      cv.chuteBg.fillRoundedRect(-chuteW / 2, -chuteH / 2, chuteW, chuteH, 10);
      cv.chuteBg.lineStyle(2, 0x574537, 0.8);
      cv.chuteBg.strokeRoundedRect(-chuteW / 2, -chuteH / 2, chuteW, chuteH, 10);
      cv.chuteLabel.setText('POURED ✓').setColor('#86efac');
    } else {
      cv.chuteBg.fillStyle(isRecommended ? 0xb45309 : 0x3b281c, 0.96);
      cv.chuteBg.fillRoundedRect(-chuteW / 2, -chuteH / 2, chuteW, chuteH, 10);
      cv.chuteBg.lineStyle(isRecommended ? 3 : 2, isRecommended ? 0xfef08a : meta.color, 1);
      cv.chuteBg.strokeRoundedRect(-chuteW / 2, -chuteH / 2, chuteW, chuteH, 10);
      cv.chuteLabel.setText('POUR').setColor('#fffbeb');
    }

    // Crucible normal vs overheated frame
    cv.crucible.setFrame(col.isOverheating || col.ignitionFlash > 0 ? 1 : 0);
    cv.crucibleGlow.setTint(col.isOverheating ? 0xff4500 : meta.color);
    cv.crucibleGlow.setAlpha(col.isOverheating ? 0.72 : col.count > 0 ? 0.36 : 0.14);

    // Rebuild visible crystal stack inside crucible rim (shows exact count up to 18)
    cv.crystalLayer.removeAll(true);
    const visCount = Math.min(col.count, 18);
    const cScale = cv.crucible.scale * 0.3;
    for (let k = 0; k < visCount; k++) {
      const row = Math.floor(k / 5);
      const colInRow = k % 5;
      const itemsInRow = Math.min(5, visCount - row * 5);
      const spreadX = (colInRow - (itemsInRow - 1) / 2) * (28 * cv.crucible.scale);
      const offsetY = -row * (22 * cv.crucible.scale) + (colInRow % 2 === 0 ? 0 : 4 * cv.crucible.scale);
      const gem = this.add
        .image(spreadX, offsetY, meta.tex)
        .setScale(cScale)
        .setAngle(((k * 17) % 21) - 10);
      cv.crystalLayer.add(gem);
    }

    // Count badge
    const badgeR = Math.max(20, 27 * cv.crucible.scale);
    this.drawCountBadge(cv, col, badgeR);
    cv.countText.setText(`${col.count}`);

    // Overheat gauge
    this.drawOverheatGauge(cv, col);
  }

  private drawCountBadge(cv: ColumnVisual, col: ColumnState, r: number): void {
    cv.countBadgeBg.clear();
    const fill = col.count >= 10 ? 0xdc2626 : 0x1a120d;
    const stroke = col.count >= 10 ? 0xfef08a : COL_META[col.index].color;
    cv.countBadgeBg.fillStyle(fill, 0.96);
    cv.countBadgeBg.fillCircle(0, 0, r);
    cv.countBadgeBg.lineStyle(3, stroke, 1);
    cv.countBadgeBg.strokeCircle(0, 0, r);
  }

  private drawOverheatGauge(cv: ColumnVisual, col: ColumnState): void {
    cv.overheatBarBg.clear();
    cv.overheatBarFill.clear();
    if (!col.isOverheating) {
      cv.overheatText.setText('');
      return;
    }

    const barW = Math.min(132, ((this.viewW * 0.62) / 3) * 0.74);
    const barH = 12;
    const ratio = Phaser.Math.Clamp(col.overheatTimer / col.overheatMax, 0, 1);

    cv.overheatBarBg.fillStyle(0x280909, 0.95);
    cv.overheatBarBg.fillRoundedRect(-barW / 2, -barH / 2, barW, barH, 6);
    cv.overheatBarBg.lineStyle(2, 0xfca5a5, 0.95);
    cv.overheatBarBg.strokeRoundedRect(-barW / 2, -barH / 2, barW, barH, 6);

    const heatColor = ratio < 0.35 ? 0xef4444 : 0xf97316;
    cv.overheatBarFill.fillStyle(heatColor, 1);
    cv.overheatBarFill.fillRoundedRect(-barW / 2 + 2, -barH / 2 + 2, Math.max(4, (barW - 4) * ratio), barH - 4, 4);

    cv.overheatText.setText(`OVERHEAT ${col.overheatTimer.toFixed(1)}s`);
  }

  private drawStabilityBar(cx: number, cy: number, w: number, h: number): void {
    this.stabilityFill.clear();
    const ratio = Phaser.Math.Clamp(this.stability / 100, 0, 1);
    const col = ratio > 0.5 ? 0x10b981 : ratio > 0.25 ? 0xf59e0b : 0xef4444;
    this.stabilityFill.fillStyle(col, 0.95);
    this.stabilityFill.fillRoundedRect(cx - w / 2 + 3, cy - h / 2 + 3, Math.max(0, (w - 6) * ratio), h - 6, 5);
  }

  private drawMuteButton(): void {
    const muted = this.audio.isMuted();
    this.muteBg.clear();
    this.muteBg.fillStyle(muted ? 0x451a1a : 0x2c2017, 0.95);
    this.muteBg.fillRoundedRect(-22, -18, 44, 36, 8);
    this.muteBg.lineStyle(2, muted ? 0xf87171 : 0xd99b38, 0.95);
    this.muteBg.strokeRoundedRect(-22, -18, 44, 36, 8);
  }

  // ==================== UPDATE & DETERMINISTIC SIM ====================

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
    this.pollHardwareGamepad();
  }

  public stepSimulation(dt: number): void {
    // Ambient embers always drift
    for (const e of this.embers) {
      e.life += dt;
      e.sprite.x += e.vx * dt;
      e.sprite.y += e.vy * dt;
      if (e.life >= e.maxLife || e.sprite.y < 40) {
        e.life = 0;
        e.sprite.x = Math.random() * this.viewW;
        e.sprite.y = this.viewH - 20;
      }
      const p = e.life / e.maxLife;
      e.sprite.setAlpha(Math.sin(p * Math.PI) * 0.55);
    }

    // Ricocheting crystal shards
    for (let i = this.shards.length - 1; i >= 0; i--) {
      const sh = this.shards[i];
      sh.life -= dt;
      sh.vy += 460 * dt;
      sh.sprite.x += sh.vx * dt;
      sh.sprite.y += sh.vy * dt;
      sh.sprite.angle += sh.rotSpeed;
      if (sh.sprite.y > this.viewH - 36 && sh.vy > 0) {
        sh.vy *= -0.58;
        sh.vx *= 0.85;
      }
      sh.sprite.setAlpha(Math.max(0, sh.life));
      if (sh.life <= 0) {
        sh.sprite.destroy();
        this.shards.splice(i, 1);
      }
    }

    // Apprentice cheer recovery
    if (this.cheerTimer > 0) {
      this.cheerTimer -= dt;
      if (this.cheerTimer <= 0) {
        this.apprentice.setTexture('apprentice_idle', 0);
        this.apprentice.play('apprentice_idle_anim');
      }
    }

    // Lever return animation
    for (const lv of this.levers) {
      if (lv.pulledTimer > 0) {
        lv.pulledTimer -= dt;
        if (lv.pulledTimer <= 0) {
          lv.sprite.setFrame(0);
        }
      }
      // Subtle pulse when ready
      const ready = this.columns[lv.fromCol]?.count >= 10;
      if (ready && this.screenMode === 'playing') {
        const pulse = 1 + Math.sin(this.time.now * 0.01) * 0.08;
        lv.badgeText.setScale(pulse);
      } else {
        lv.badgeText.setScale(1);
      }
    }

    // Feedback toast fade
    if (this.feedbackTimer > 0) {
      this.feedbackTimer -= dt;
      if (this.feedbackTimer <= 0.4) {
        this.feedbackContainer.setAlpha(Math.max(0, this.feedbackTimer / 0.4));
      }
      if (this.feedbackTimer <= 0) {
        this.feedbackContainer.setVisible(false);
      }
    }

    if (this.screenMode !== 'playing' || this.orderTransitioning) return;

    // Pressure shifts timer
    if (this.pressureShift !== 'none') {
      this.pressureTimer -= dt;
      if (this.pressureTimer <= 0) {
        this.pressureShift = 'none';
        this.pressureBanner.setVisible(false);
        this.pressureCooldown = 8;
      }
    } else if (this.orderNumber >= 2) {
      this.pressureCooldown -= dt;
      if (this.pressureCooldown <= 0) {
        const nextShift: PressureShift =
          this.orderNumber >= 4 && Math.random() < 0.5 ? 'flicker' : 'surge';
        this.activatePressureShift(nextShift, 11);
      }
    }

    // Visual effects for Surge Flare & Flickering Lights
    this.surgeBorderGfx.clear();
    if (this.pressureShift === 'surge') {
      const pulse = 0.45 + 0.35 * Math.sin(this.time.now * 0.014);
      this.surgeBorderGfx.lineStyle(10, 0xf97316, pulse);
      this.surgeBorderGfx.strokeRect(5, 5, this.viewW - 10, this.viewH - 10);
    }

    if (this.pressureShift === 'flicker') {
      this.flickerPhase += dt * 7.5;
      const flick = 0.64 + 0.14 * Math.sin(this.flickerPhase) + 0.06 * Math.sin(this.flickerPhase * 3.1);
      this.darknessOverlay.setAlpha(Phaser.Math.Clamp(flick, 0.52, 0.8));
      for (let i = 0; i < this.lightHalos.length; i++) {
        this.lightHalos[i].setAlpha(0.68 + 0.15 * Math.sin(this.flickerPhase + i));
      }
    } else {
      this.darknessOverlay.setAlpha(Math.max(0, this.darknessOverlay.alpha - dt * 2.5));
      for (const h of this.lightHalos) {
        h.setAlpha(Math.max(0, h.alpha - dt * 2.5));
      }
    }

    // Update column overheat countdowns & shake
    const speedMult = this.pressureShift === 'surge' ? 2.0 : 1.0;
    let anyOverheating = false;

    for (let i = 0; i < 3; i++) {
      const col = this.columns[i];
      const cv = this.colVisuals[i];

      if (col.ignitionFlash > 0) {
        col.ignitionFlash = Math.max(0, col.ignitionFlash - dt);
        if (col.ignitionFlash === 0) {
          this.refreshColumnVisual(i as ColumnIndex);
        }
      }

      if (col.isOverheating) {
        anyOverheating = true;
        col.overheatTimer -= dt * speedMult;
        const shakeAmt = col.overheatTimer < 3 ? 4.5 : 2.2;
        cv.crucible.setX(cv.colX + (Math.random() - 0.5) * shakeAmt * 2);
        this.drawOverheatGauge(cv, col);

        if (col.overheatTimer <= 0) {
          cv.crucible.setX(cv.colX);
          this.triggerMeltdown(i as ColumnIndex);
          break;
        }
      } else {
        cv.crucible.setX(cv.colX);
      }
    }

    if (anyOverheating) {
      this.alarmCooldown -= dt;
      if (this.alarmCooldown <= 0) {
        this.audio.play('alarm', { volume: 0.35, rate: this.pressureShift === 'surge' ? 1.25 : 1.0 });
        this.alarmCooldown = this.pressureShift === 'surge' ? 1.0 : 1.8;
      }
    } else {
      this.alarmCooldown = 0;
    }
  }

  private pollHardwareGamepad(): void {
    const pads = navigator.getGamepads?.();
    if (!pads) return;
    const pad = pads.find((p) => p && p.connected);
    if (!pad) return;

    const pressed = (idx: number) => Boolean(pad.buttons[idx]?.pressed);
    const justPressed = (idx: number) => pressed(idx) && !this.prevGamepadButtons[idx];

    if (this.screenMode === 'title' || this.screenMode === 'gameover') {
      if (justPressed(0) || justPressed(9)) this.startShift();
    } else if (this.screenMode === 'playing') {
      if (justPressed(0)) this.attemptForgeIngot(); // A
      if (justPressed(2)) this.handleChuteTap(2); // X -> Pour Ones
      if (justPressed(3)) this.handleChuteTap(1); // Y -> Pour Tens
      if (justPressed(1)) this.handleChuteTap(0); // B -> Pour Hundreds
      if (justPressed(4)) this.pullCarryLever(1); // LB -> Carry Tens->Hundreds
      if (justPressed(5)) this.pullCarryLever(2); // RB -> Carry Ones->Tens
    }

    this.prevGamepadButtons = pad.buttons.map((b) => Boolean(b.pressed));
  }

  // ==================== WINDOW.GAME HANDLE ====================

  private getPublicState(): GamePublicState {
    return {
      screen: this.screenMode,
      score: this.score,
      lives: Math.ceil(this.stability / 25),
      stability: this.stability,
      streak: this.streak,
      orderNumber: this.orderNumber,
      targetA: this.currentOrder.a,
      targetB: this.currentOrder.b,
      targetSum: this.currentOrder.sum,
      columns: this.columns.map((c) => ({
        name: c.name,
        poured: c.poured,
        count: c.count,
        overheating: c.isOverheating,
        overheatTimer: Number(c.overheatTimer.toFixed(2)),
        jammedTaps: c.jammedTaps,
      })),
      slagCount: this.slagSpills.length,
      pressureShift: this.pressureShift,
      player: {
        x: Math.round(this.apprentice?.x ?? 0),
        y: Math.round(this.apprentice?.y ?? 0),
      },
    };
  }

  private exposeGameHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return self.getPublicState();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(stepDt);
        }
      },
      pause() {
        self.scene.pause();
      },
      resume() {
        self.scene.resume();
      },
      startGame: () => self.startShift(),
      pourColumn: (colIndex: ColumnIndex) => self.handleChuteTap(colIndex),
      pullCarry: (fromColIndex: 1 | 2) => self.pullCarryLever(fromColIndex),
      forgeIngot: () => self.attemptForgeIngot(),
      cleanAllSlag: () => self.cleanAllSlag(),
    };
  }
}
