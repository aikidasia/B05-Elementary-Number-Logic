import Phaser from 'phaser';
import type { ForgeOrder, GameScreen, GameStateSnapshot } from '../types';
import {
  FORGE_ORDERS,
  denominatorName,
  formatFractionResult,
  generateEndlessOrder,
  lcm,
} from '../math/fractions';
import { ForgeAudio } from '../audio/forgeAudio';
import { CrystalBarView } from '../render/crystalBar';
import { AlloyMoldView } from '../render/alloyMold';
import { BrassButton } from '../render/brassButton';

interface EmberParticle {
  gfx: Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  baseAlpha: number;
}

const MAX_DENOMINATOR = 48;

export class ForgeScene extends Phaser.Scene {
  private audio!: ForgeAudio;
  private isCoarsePointer = false;

  // Game state
  private screen: GameScreen = 'title';
  private orderIndex = 0;
  private endless = false;
  private currentOrder: ForgeOrder = FORGE_ORDERS[0];
  private multA = 1;
  private multB = 1;
  private score = 0;
  private streak = 0;
  private bestStreak = 0;
  private lcdHits = 0;
  private ordersForged = 0;
  private forged = false;
  private forgingInProgress = false;
  private lastFeedback = '';
  private simTime = 0;
  private gamepadCooldown = 0;

  // Background & atmosphere
  private bgImage!: Phaser.GameObjects.Image;
  private bgVignette!: Phaser.GameObjects.Graphics;
  private embers: EmberParticle[] = [];
  private sparkLayer!: Phaser.GameObjects.Container;

  // Gameplay layer
  private playLayer!: Phaser.GameObjects.Container;
  private hudBarBg!: Phaser.GameObjects.Graphics;
  private hudOrderText!: Phaser.GameObjects.Text;
  private hudTitleText!: Phaser.GameObjects.Text;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudStreakText!: Phaser.GameObjects.Text;
  private muteBtn!: BrassButton;
  private helpBtn!: BrassButton;

  private feedbackBg!: Phaser.GameObjects.Graphics;
  private feedbackText!: Phaser.GameObjects.Text;

  private barA!: CrystalBarView;
  private barB!: CrystalBarView;
  private alloyMold!: AlloyMoldView;

  // Operation medallion & cutter icon
  private opMedallionGfx!: Phaser.GameObjects.Graphics;
  private opMedallionText!: Phaser.GameObjects.Text;
  private cutterSprite!: Phaser.GameObjects.Image;

  // Slice controls
  private sliceAPanelGfx!: Phaser.GameObjects.Graphics;
  private sliceALabel!: Phaser.GameObjects.Text;
  private sliceAMinusBtn!: BrassButton;
  private sliceAPlusBtn!: BrassButton;

  private sliceBPanelGfx!: Phaser.GameObjects.Graphics;
  private sliceBLabel!: Phaser.GameObjects.Text;
  private sliceBMinusBtn!: BrassButton;
  private sliceBPlusBtn!: BrassButton;

  private forgeBtn!: BrassButton;
  private nextBtn!: BrassButton;
  private resetBtn!: BrassButton;
  private controlHintText!: Phaser.GameObjects.Text;

  // Title overlay layer
  private titleLayer!: Phaser.GameObjects.Container;
  private titleBackdrop!: Phaser.GameObjects.Graphics;
  private titleEmblem!: Phaser.GameObjects.Image;
  private titleEmblemBaseY = 0;
  private titleCutterLeft!: Phaser.GameObjects.Image;
  private titleCutterRight!: Phaser.GameObjects.Image;
  private titleHeading!: Phaser.GameObjects.Text;
  private titleSubtitle!: Phaser.GameObjects.Text;
  private titleGuideCard!: Phaser.GameObjects.Graphics;
  private titleGuideText!: Phaser.GameObjects.Text;
  private startBtn!: BrassButton;

  // Help modal layer
  private helpLayer!: Phaser.GameObjects.Container;
  private helpBackdrop!: Phaser.GameObjects.Graphics;
  private helpCard!: Phaser.GameObjects.Graphics;
  private helpHeading!: Phaser.GameObjects.Text;
  private helpBody!: Phaser.GameObjects.Text;
  private helpCloseBtn!: BrassButton;

  // Victory / Gameover overlay layer
  private endLayer!: Phaser.GameObjects.Container;
  private endBackdrop!: Phaser.GameObjects.Graphics;
  private endCard!: Phaser.GameObjects.Graphics;
  private endEmblem!: Phaser.GameObjects.Image;
  private endHeading!: Phaser.GameObjects.Text;
  private endStatsText!: Phaser.GameObjects.Text;
  private playAgainBtn!: BrassButton;
  private endlessBtn!: BrassButton;

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'ForgeScene' });
  }

  public setAudio(audio: ForgeAudio): void {
    this.audio = audio;
  }

  preload(): void {
    this.load.image('forge_anvil', 'assets/backgrounds/forge_anvil.png');
    this.load.image('forge_emblem', 'assets/sprites/forge_emblem.png');
    this.load.image('grid_cutter', 'assets/sprites/grid_cutter.png');
  }

  create(): void {
    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;

    // Reset per-run flags cleanly on restart
    this.screen = 'title';
    this.orderIndex = 0;
    this.endless = false;
    this.currentOrder = FORGE_ORDERS[0];
    this.multA = 1;
    this.multB = 1;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.lcdHits = 0;
    this.ordersForged = 0;
    this.forged = false;
    this.forgingInProgress = false;
    this.lastFeedback = '';
    this.embers = [];

    this.input.mouse?.disableContextMenu();

    this.buildBackground();
    this.buildPlayLayer();
    this.buildTitleLayer();
    this.buildHelpLayer();
    this.buildEndLayer();
    this.bindKeyboard();

    this.loadOrder(FORGE_ORDERS[0], false);
    this.setScreen('title');
    this.layout(this.scale.width, this.scale.height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });
  }

  private buildBackground(): void {
    this.bgImage = this.add.image(0, 0, 'forge_anvil').setOrigin(0.5, 0.5);
    this.bgVignette = this.add.graphics();
    this.sparkLayer = this.add.container(0, 0);

    // Subtle rising forge embers
    for (let i = 0; i < 24; i++) {
      const r = Phaser.Math.FloatBetween(1.4, 3.2);
      const col = i % 3 === 0 ? 0xffd166 : i % 3 === 1 ? 0xff8c42 : 0xe0aaff;
      const gfx = this.add.circle(
        Phaser.Math.FloatBetween(0, Math.max(640, this.scale.width)),
        Phaser.Math.FloatBetween(0, Math.max(400, this.scale.height)),
        r,
        col,
        0.4
      );
      this.embers.push({
        gfx,
        vx: Phaser.Math.FloatBetween(-10, 10),
        vy: Phaser.Math.FloatBetween(-26, -12),
        life: Phaser.Math.FloatBetween(0, 4),
        maxLife: Phaser.Math.FloatBetween(3.5, 6.5),
        baseAlpha: Phaser.Math.FloatBetween(0.22, 0.52),
      });
    }
  }

  private buildPlayLayer(): void {
    this.playLayer = this.add.container(0, 0);

    // Top HUD
    this.hudBarBg = this.add.graphics();
    this.hudOrderText = this.add
      .text(0, 0, 'ORDER 1 / 10', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        color: '#ffd166',
      })
      .setOrigin(0, 0.5);

    this.hudTitleText = this.add
      .text(0, 0, 'Apprentice Seam', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        color: '#dfd5c3',
      })
      .setOrigin(0, 0.5);

    this.hudScoreText = this.add
      .text(0, 0, 'SCORE 0', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        color: '#f8f2e4',
      })
      .setOrigin(0.5, 0.5);

    this.hudStreakText = this.add
      .text(0, 0, 'STREAK ×0', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        color: '#90e0ef',
      })
      .setOrigin(0.5, 0.5);

    this.muteBtn = new BrassButton(this, {
      label: this.audio?.isMuted() ? 'MUTE' : 'SFX',
      width: 58,
      height: 36,
      variant: 'icon',
      fontSize: 13,
      onClick: () => {
        this.audio?.unlockAndStartBgm();
        const muted = this.audio?.toggleMute() ?? false;
        this.muteBtn.setLabel(muted ? 'MUTE' : 'SFX');
        if (!muted) this.audio?.play('ui_click');
      },
    });

    this.helpBtn = new BrassButton(this, {
      label: '?',
      width: 44,
      height: 36,
      variant: 'icon',
      fontSize: 17,
      onClick: () => {
        this.audio?.unlockAndStartBgm();
        this.audio?.play('ui_click');
        this.helpLayer.setVisible(true);
      },
    });

    // Feedback banner
    this.feedbackBg = this.add.graphics();
    this.feedbackText = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        color: '#f3ebd8',
        align: 'center',
      })
      .setOrigin(0.5, 0.5);

    // Crystal bars
    this.barA = new CrystalBarView(this, 'amethyst');
    this.barA.onSliceClick = (delta) => this.sliceA(delta);

    this.barB = new CrystalBarView(this, 'sapphire');
    this.barB.onSliceClick = (delta) => this.sliceB(delta);

    // Operation medallion + precision grid-cutter icon
    this.opMedallionGfx = this.add.graphics();
    this.opMedallionText = this.add
      .text(0, 0, '+', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '34px',
        color: '#ffe599',
      })
      .setOrigin(0.5, 0.5);

    this.cutterSprite = this.add.image(0, 0, 'grid_cutter').setOrigin(0.5, 0.5).setAlpha(0.88);

    // Slice control pills
    this.sliceAPanelGfx = this.add.graphics();
    this.sliceALabel = this.add
      .text(0, 0, 'H-CUTS ×1', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        color: '#e5b8ff',
      })
      .setOrigin(0.5, 0.5);
    this.sliceAMinusBtn = new BrassButton(this, {
      label: '−',
      width: 44,
      height: 38,
      variant: 'amethyst',
      fontSize: 22,
      onClick: () => this.sliceA(-1),
    });
    this.sliceAPlusBtn = new BrassButton(this, {
      label: '+',
      width: 44,
      height: 38,
      variant: 'amethyst',
      fontSize: 22,
      onClick: () => this.sliceA(1),
    });

    this.sliceBPanelGfx = this.add.graphics();
    this.sliceBLabel = this.add
      .text(0, 0, 'V-CUTS ×1', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '14px',
        color: '#90e0ef',
      })
      .setOrigin(0.5, 0.5);
    this.sliceBMinusBtn = new BrassButton(this, {
      label: '−',
      width: 44,
      height: 38,
      variant: 'sapphire',
      fontSize: 22,
      onClick: () => this.sliceB(-1),
    });
    this.sliceBPlusBtn = new BrassButton(this, {
      label: '+',
      width: 44,
      height: 38,
      variant: 'sapphire',
      fontSize: 22,
      onClick: () => this.sliceB(1),
    });

    // Primary forge / next / reset buttons
    this.forgeBtn = new BrassButton(this, {
      label: 'FORGE ALLOY',
      width: 158,
      height: 46,
      variant: 'primary',
      fontSize: 16,
      onClick: () => this.forge(),
    });

    this.nextBtn = new BrassButton(this, {
      label: 'NEXT ORDER →',
      width: 168,
      height: 46,
      variant: 'primary',
      fontSize: 16,
      onClick: () => this.nextOrder(),
    });
    this.nextBtn.setVisible(false);

    this.resetBtn = new BrassButton(this, {
      label: 'RESET CUTS',
      width: 118,
      height: 34,
      variant: 'secondary',
      fontSize: 13,
      onClick: () => this.resetCuts(),
    });

    // Alloy mold
    this.alloyMold = new AlloyMoldView(this);

    // Subtle footer control hint
    this.controlHintText = this.add
      .text(
        0,
        0,
        this.isCoarsePointer
          ? 'Tap a crystal bar or + / − to slice • Tap FORGE ALLOY when denominators match'
          : 'Click a bar or + / − to slice (Keys: Q/A & E/D) • Space / Enter to Forge • R to Reset',
        {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '13px',
          color: '#9e978b',
        }
      )
      .setOrigin(0.5, 0.5);

    this.playLayer.add([
      this.hudBarBg,
      this.hudOrderText,
      this.hudTitleText,
      this.hudScoreText,
      this.hudStreakText,
      this.muteBtn.container,
      this.helpBtn.container,
      this.feedbackBg,
      this.feedbackText,
      this.barA.container,
      this.barB.container,
      this.opMedallionGfx,
      this.opMedallionText,
      this.cutterSprite,
      this.sliceAPanelGfx,
      this.sliceALabel,
      this.sliceAMinusBtn.container,
      this.sliceAPlusBtn.container,
      this.sliceBPanelGfx,
      this.sliceBLabel,
      this.sliceBMinusBtn.container,
      this.sliceBPlusBtn.container,
      this.forgeBtn.container,
      this.nextBtn.container,
      this.resetBtn.container,
      this.alloyMold.container,
      this.controlHintText,
    ]);
  }

  private buildTitleLayer(): void {
    this.titleLayer = this.add.container(0, 0).setDepth(20);
    this.titleBackdrop = this.add.graphics();

    // Emblem visual center is at y ≈ 0.68 inside 512×512 padded sprite
    this.titleEmblem = this.add.image(0, 0, 'forge_emblem').setOrigin(0.5, 0.68);
    this.titleCutterLeft = this.add.image(0, 0, 'grid_cutter').setOrigin(0.5, 0.5).setAngle(-32);
    this.titleCutterRight = this.add.image(0, 0, 'grid_cutter').setOrigin(0.5, 0.5).setAngle(32);

    this.titleHeading = this.add
      .text(0, 0, 'COMMON DENOMINATOR\nFOUNDRY', {
        fontFamily: 'Spectral, Georgia, serif',
        fontStyle: 'bold',
        fontSize: '42px',
        color: '#fcefd3',
        align: 'center',
        stroke: '#12151e',
        strokeThickness: 6,
      })
      .setOrigin(0.5, 0.5);

    this.titleSubtitle = this.add
      .text(0, 0, 'Stained-Glass Fraction Forge  •  Grade 5 Math', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        color: '#f4c56a',
        letterSpacing: 1.5,
      })
      .setOrigin(0.5, 0.5);

    this.titleGuideCard = this.add.graphics();
    this.titleGuideText = this.add
      .text(
        0,
        0,
        '1. Slice Amethyst horizontally & Sapphire vertically into matching unit sizes\n' +
          '2. Form equivalent fractions with a shared common denominator\n' +
          '3. Press FORGE ALLOY to fuse (+) or carve (−) the crystal bars',
        {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '15px',
          color: '#e8e0cf',
          align: 'center',
          lineSpacing: 6,
        }
      )
      .setOrigin(0.5, 0.5);

    this.startBtn = new BrassButton(this, {
      label: 'START FORGING',
      width: 230,
      height: 54,
      variant: 'primary',
      fontSize: 20,
      onClick: () => this.startGame(),
    });
    this.startBtn.setHighlighted(true);

    this.titleLayer.add([
      this.titleBackdrop,
      this.titleCutterLeft,
      this.titleCutterRight,
      this.titleEmblem,
      this.titleHeading,
      this.titleSubtitle,
      this.titleGuideCard,
      this.titleGuideText,
      this.startBtn.container,
    ]);
  }

  private buildHelpLayer(): void {
    this.helpLayer = this.add.container(0, 0).setDepth(35).setVisible(false);
    this.helpBackdrop = this.add.graphics();
    this.helpCard = this.add.graphics();

    this.helpHeading = this.add
      .text(0, 0, 'CRYSTAL-SMITH FORGE GUIDE', {
        fontFamily: 'Spectral, Georgia, serif',
        fontStyle: 'bold',
        fontSize: '26px',
        color: '#ffd166',
      })
      .setOrigin(0.5, 0.5);

    this.helpBody = this.add
      .text(
        0,
        0,
        '• Unlike denominators (like 2/3 and 1/4) have different-sized crystal pieces.\n' +
          '• Use the + / − cutters (or tap a bar) to slice Bar A horizontally and Bar B vertically.\n' +
          '• Slicing multiplies both numerator and denominator equally (2/3 → 8/12, 1/4 → 3/12).\n' +
          '• Once both bars share the same denominator, press FORGE ALLOY to add (+) or subtract (−)!\n' +
          '• Matching the Least Common Denominator earns a +50 Precision Bonus.',
        {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '16px',
          color: '#ece5d5',
          lineSpacing: 8,
          wordWrap: { width: 520 },
        }
      )
      .setOrigin(0.5, 0.5);

    this.helpCloseBtn = new BrassButton(this, {
      label: 'BACK TO ANVIL',
      width: 190,
      height: 46,
      variant: 'primary',
      fontSize: 16,
      onClick: () => {
        this.audio?.play('ui_click');
        this.helpLayer.setVisible(false);
      },
    });

    this.helpLayer.add([
      this.helpBackdrop,
      this.helpCard,
      this.helpHeading,
      this.helpBody,
      this.helpCloseBtn.container,
    ]);
  }

  private buildEndLayer(): void {
    this.endLayer = this.add.container(0, 0).setDepth(30).setVisible(false);
    this.endBackdrop = this.add.graphics();
    this.endCard = this.add.graphics();
    this.endEmblem = this.add.image(0, 0, 'forge_emblem').setOrigin(0.5, 0.68);

    this.endHeading = this.add
      .text(0, 0, 'MASTER FOUNDRY COMPLETE!', {
        fontFamily: 'Spectral, Georgia, serif',
        fontStyle: 'bold',
        fontSize: '34px',
        color: '#ffd166',
        stroke: '#12151e',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5);

    this.endStatsText = this.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '18px',
        color: '#f3ebd8',
        align: 'center',
        lineSpacing: 8,
      })
      .setOrigin(0.5, 0.5);

    this.playAgainBtn = new BrassButton(this, {
      label: 'PLAY AGAIN',
      width: 185,
      height: 50,
      variant: 'primary',
      fontSize: 17,
      onClick: () => this.restartGame(),
    });

    this.endlessBtn = new BrassButton(this, {
      label: 'ENDLESS FORGE',
      width: 185,
      height: 50,
      variant: 'sapphire',
      fontSize: 17,
      onClick: () => this.startEndlessMode(),
    });

    this.endLayer.add([
      this.endBackdrop,
      this.endCard,
      this.endEmblem,
      this.endHeading,
      this.endStatsText,
      this.playAgainBtn.container,
      this.endlessBtn.container,
    ]);
  }

  private bindKeyboard(): void {
    this.input.keyboard?.on('keydown', (event: KeyboardEvent) => {
      if (this.helpLayer.visible) {
        if (event.code === 'Escape' || event.code === 'Space' || event.code === 'Enter') {
          this.helpLayer.setVisible(false);
        }
        return;
      }

      if (this.screen === 'title') {
        if (event.code === 'Space' || event.code === 'Enter') {
          this.startGame();
        }
        return;
      }

      if (this.screen === 'gameover') {
        if (event.code === 'Space' || event.code === 'Enter') {
          this.restartGame();
        }
        return;
      }

      switch (event.code) {
        case 'KeyQ':
        case 'ArrowRight':
          this.sliceA(1);
          break;
        case 'KeyA':
        case 'ArrowLeft':
          this.sliceA(-1);
          break;
        case 'KeyE':
        case 'ArrowUp':
          this.sliceB(1);
          break;
        case 'KeyD':
        case 'ArrowDown':
          this.sliceB(-1);
          break;
        case 'KeyR':
          this.resetCuts();
          break;
        case 'KeyM': {
          const muted = this.audio?.toggleMute() ?? false;
          this.muteBtn.setLabel(muted ? 'MUTE' : 'SFX');
          break;
        }
        case 'Space':
        case 'Enter':
          if (this.forged) {
            this.nextOrder();
          } else {
            this.forge();
          }
          break;
      }
    });
  }

  public startGame(): void {
    this.audio?.unlockAndStartBgm();
    this.audio?.play('ui_click');
    this.orderIndex = 0;
    this.endless = false;
    this.score = 0;
    this.streak = 0;
    this.bestStreak = 0;
    this.lcdHits = 0;
    this.ordersForged = 0;
    this.loadOrder(FORGE_ORDERS[0], true);
    this.setScreen('playing');
  }

  public restartGame(): void {
    this.startGame();
  }

  private startEndlessMode(): void {
    this.audio?.unlockAndStartBgm();
    this.audio?.play('ui_click');
    this.endless = true;
    this.orderIndex = FORGE_ORDERS.length;
    this.loadOrder(generateEndlessOrder(this.orderIndex + 1), true);
    this.setScreen('playing');
  }

  private setScreen(next: GameScreen): void {
    this.screen = next;
    this.titleLayer.setVisible(next === 'title');
    this.endLayer.setVisible(next === 'gameover');
    this.playLayer.setAlpha(next === 'title' ? 0.36 : 1);
    this.barA.setLocked(next !== 'playing' || this.forged || this.forgingInProgress);
    this.barB.setLocked(next !== 'playing' || this.forged || this.forgingInProgress);
    this.layout(this.scale.width, this.scale.height);
  }

  private loadOrder(order: ForgeOrder, announceHint: boolean): void {
    this.currentOrder = order;
    this.multA = 1;
    this.multB = 1;
    this.forged = false;
    this.forgingInProgress = false;

    this.barA.setFraction(order.a.num, order.a.den, 1);
    this.barB.setFraction(order.b.num, order.b.den, 1);
    this.barA.setLocked(this.screen !== 'playing');
    this.barB.setLocked(this.screen !== 'playing');

    this.opMedallionText.setText(order.op === '+' ? '+' : '−');
    this.forgeBtn.setVisible(true).setDisabled(false);
    this.nextBtn.setVisible(false);
    this.resetBtn.setVisible(true).setDisabled(false);
    this.sliceAMinusBtn.setDisabled(true);
    this.sliceAPlusBtn.setDisabled(false);
    this.sliceBMinusBtn.setDisabled(true);
    this.sliceBPlusBtn.setDisabled(false);

    const matched = this.isDenominatorMatched();
    this.barA.setMatched(matched);
    this.barB.setMatched(matched);
    this.alloyMold.reset(matched ? this.getDenA() : null);

    if (announceHint) {
      const defaultMsg =
        order.hint ??
        `Subdivide ${order.a.num}/${order.a.den} and ${order.b.num}/${order.b.den} into matching unit pieces, then press FORGE ALLOY.`;
      this.setFeedback(defaultMsg, '#e8e0cf');
    }
    this.refreshHud();
  }

  private getDenA(): number {
    return this.currentOrder.a.den * this.multA;
  }

  private getDenB(): number {
    return this.currentOrder.b.den * this.multB;
  }

  private isDenominatorMatched(): boolean {
    return this.getDenA() === this.getDenB();
  }

  public sliceA(delta: number): void {
    if (this.screen !== 'playing' || this.forged || this.forgingInProgress) return;
    this.audio?.unlockAndStartBgm();

    const next = this.multA + delta;
    if (next < 1 || this.currentOrder.a.den * next > MAX_DENOMINATOR) return;

    this.multA = next;
    this.barA.setFraction(this.currentOrder.a.num, this.currentOrder.a.den, this.multA);
    this.barA.triggerSliceFlash();
    this.audio?.play(delta > 0 ? 'slice' : 'reset_cut', {
      rate: 0.92 + Math.min(0.35, this.multA * 0.045),
    });
    this.spawnEdgeSparks(this.barA.container.x, this.barA.container.y, 0xe0aaff, 7);
    this.onSliceUpdated();
  }

  public sliceB(delta: number): void {
    if (this.screen !== 'playing' || this.forged || this.forgingInProgress) return;
    this.audio?.unlockAndStartBgm();

    const next = this.multB + delta;
    if (next < 1 || this.currentOrder.b.den * next > MAX_DENOMINATOR) return;

    this.multB = next;
    this.barB.setFraction(this.currentOrder.b.num, this.currentOrder.b.den, this.multB);
    this.barB.triggerSliceFlash();
    this.audio?.play(delta > 0 ? 'slice' : 'reset_cut', {
      rate: 0.92 + Math.min(0.35, this.multB * 0.045),
    });
    this.spawnEdgeSparks(this.barB.container.x, this.barB.container.y, 0x90e0ef, 7);
    this.onSliceUpdated();
  }

  private resetCuts(): void {
    if (this.screen !== 'playing' || this.forged || this.forgingInProgress) return;
    this.audio?.unlockAndStartBgm();
    if (this.multA === 1 && this.multB === 1) return;
    this.multA = 1;
    this.multB = 1;
    this.barA.setFraction(this.currentOrder.a.num, this.currentOrder.a.den, 1);
    this.barB.setFraction(this.currentOrder.b.num, this.currentOrder.b.den, 1);
    this.audio?.play('reset_cut');
    this.onSliceUpdated();
  }

  private onSliceUpdated(): void {
    const denA = this.getDenA();
    const denB = this.getDenB();
    const matched = denA === denB;

    this.barA.setMatched(matched);
    this.barB.setMatched(matched);
    this.alloyMold.setMatchedDenominator(matched ? denA : null);
    this.forgeBtn.setHighlighted(matched);

    this.sliceAMinusBtn.setDisabled(this.multA <= 1);
    this.sliceAPlusBtn.setDisabled(this.currentOrder.a.den * (this.multA + 1) > MAX_DENOMINATOR);
    this.sliceBMinusBtn.setDisabled(this.multB <= 1);
    this.sliceBPlusBtn.setDisabled(this.currentOrder.b.den * (this.multB + 1) > MAX_DENOMINATOR);

    if (matched) {
      const unitLabel = denominatorName(denA);
      this.setFeedback(
        `Common denominator locked: ${unitLabel}! Press FORGE ALLOY to bond.`,
        '#ffd166'
      );
    } else {
      this.setFeedback(
        `Current cuts: ${denominatorName(denA)} vs ${denominatorName(denB)} — match both denominators to forge.`,
        '#dfd5c3'
      );
    }

    this.refreshHud();
  }

  public forge(): void {
    if (this.screen !== 'playing' || this.forged || this.forgingInProgress) return;
    this.audio?.unlockAndStartBgm();

    const denA = this.getDenA();
    const denB = this.getDenB();

    if (denA !== denB) {
      // MISMATCH BOUNCE!
      this.streak = 0;
      this.audio?.play('mismatch');
      this.barA.playBounce(1);
      this.barB.playBounce(-1);
      this.cameras.main.shake(150, 0.0045);

      const midX = (this.barA.container.x + this.barB.container.x) / 2;
      const midY = this.barA.container.y;
      this.spawnEdgeSparks(midX, midY, 0xff9f43, 18);

      this.setFeedback(
        `Mismatched cuts! (${denominatorName(denA)} vs ${denominatorName(denB)}) — Subdivide both bars to the same unit size.`,
        '#ff8f70'
      );
      this.refreshHud();
      if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
        navigator.vibrate?.(25);
      }
      return;
    }

    // CLEAN BOND!
    this.forgingInProgress = true;
    this.barA.setLocked(true);
    this.barB.setLocked(true);
    this.forgeBtn.setDisabled(true);
    this.resetBtn.setDisabled(true);
    this.sliceAMinusBtn.setDisabled(true);
    this.sliceAPlusBtn.setDisabled(true);
    this.sliceBMinusBtn.setDisabled(true);
    this.sliceBPlusBtn.setDisabled(true);

    const numA = this.currentOrder.a.num * this.multA;
    const numB = this.currentOrder.b.num * this.multB;
    const commonDen = denA;
    const leastDen = lcm(this.currentOrder.a.den, this.currentOrder.b.den);
    const hitLcd = commonDen === leastDen;

    this.streak += 1;
    this.bestStreak = Math.max(this.bestStreak, this.streak);
    this.ordersForged += 1;
    if (hitLcd) this.lcdHits += 1;

    const basePts = 100;
    const lcdBonus = hitLcd ? 50 : 0;
    const streakBonus = Math.min(100, (this.streak - 1) * 20);
    const earned = basePts + lcdBonus + streakBonus;
    this.score += earned;

    this.audio?.play('bond_chime');
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.(15);
    }

    const resNum = this.currentOrder.op === '+' ? numA + numB : numA - numB;
    const fmt = formatFractionResult(resNum, commonDen);
    const displayRes = fmt.mixed ?? fmt.simplified ?? fmt.raw;
    const bonusCopy = hitLcd ? ` • LCD Precision +${lcdBonus}` : '';
    this.setFeedback(`CLEAN BOND! Forged ${displayRes}  (+${earned} pts${bonusCopy})`, '#80ffdb');
    this.refreshHud();

    this.alloyMold.playForgeAnimation({
      numA,
      numB,
      den: commonDen,
      op: this.currentOrder.op,
      fromA: this.barA.getShadedCellWorldPositions(),
      fromB: this.barB.getShadedCellWorldPositions(),
      onUnitLand: () => {
        this.audio?.play('unit_slide', { volume: 0.45, jitter: 0.09 });
      },
      onComplete: () => {
        this.forgingInProgress = false;
        this.forged = true;
        this.forgeBtn.setVisible(false);
        this.resetBtn.setVisible(false);
        const isFinalCurated = !this.endless && this.orderIndex >= FORGE_ORDERS.length - 1;
        this.nextBtn
          .setLabel(isFinalCurated ? 'FINISH SHIFT →' : 'NEXT ORDER →')
          .setVisible(true)
          .setHighlighted(true);
        this.audio?.play('level_complete', { volume: 0.65 });
        this.spawnEdgeSparks(this.alloyMold.container.x, this.alloyMold.container.y, 0xffd166, 20);
      },
    });
  }

  public nextOrder(): void {
    if (this.screen !== 'playing' || !this.forged || this.forgingInProgress) return;
    this.audio?.play('ui_click');

    this.orderIndex += 1;
    if (!this.endless && this.orderIndex >= FORGE_ORDERS.length) {
      this.showEndScreen();
      return;
    }

    const next = this.endless
      ? generateEndlessOrder(this.orderIndex + 1)
      : FORGE_ORDERS[this.orderIndex];
    this.loadOrder(next, true);
  }

  private showEndScreen(): void {
    this.endStatsText.setText(
      `FINAL SCORE:  ${this.score}\n` +
        `ORDERS FORGED:  ${this.ordersForged}\n` +
        `LCD PRECISION:  ${this.lcdHits} / ${this.ordersForged}\n` +
        `BEST STREAK:  ×${this.bestStreak}`
    );
    this.setScreen('gameover');
    this.audio?.play('level_complete');
  }

  private setFeedback(msg: string, colorHex: string): void {
    this.lastFeedback = msg;
    this.feedbackText.setText(msg).setColor(colorHex);
  }

  private refreshHud(): void {
    const orderNum = this.orderIndex + 1;
    this.hudOrderText.setText(
      this.endless ? `MASTER #${orderNum}` : `ORDER ${orderNum} / ${FORGE_ORDERS.length}`
    );
    this.hudTitleText.setText(this.currentOrder.title);
    this.hudScoreText.setText(`SCORE ${this.score}`);
    this.hudStreakText.setText(`STREAK ×${this.streak}`);

    this.sliceALabel.setText(`H-CUTS ×${this.multA}`);
    this.sliceBLabel.setText(`V-CUTS ×${this.multB}`);
    this.muteBtn.setLabel(this.audio?.isMuted() ? 'MUTE' : 'SFX');
  }

  private spawnEdgeSparks(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Phaser.Math.FloatBetween(0, Math.PI * 2);
      const dist = Phaser.Math.FloatBetween(24, 88);
      const dot = this.add.circle(x, y, Phaser.Math.FloatBetween(2, 4.2), color, 0.95);
      this.sparkLayer.add(dot);
      this.tweens.add({
        targets: dot,
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist,
        alpha: 0,
        scale: 0.2,
        duration: Phaser.Math.Between(260, 520),
        ease: 'Quad.easeOut',
        onComplete: () => dot.destroy(),
      });
    }
  }

  private layout(w: number, h: number): void {
    const cx = w / 2;
    const cy = h / 2;
    const compact = h < 520 || w < 780;

    // Cover-scale anvil background cleanly
    const tex = this.textures.get('forge_anvil').getSourceImage() as HTMLImageElement | undefined;
    const bgW = tex?.width || 2048;
    const bgH = tex?.height || 1024;
    const bgScale = Math.max(w / bgW, h / bgH);
    this.bgImage.setPosition(cx, cy).setScale(bgScale);

    // Subtle dark vignette for legibility
    this.bgVignette.clear();
    this.bgVignette.fillStyle(0x090b12, 0.36);
    this.bgVignette.fillRect(0, 0, w, h);

    // --- TOP HUD BAR ---
    // Keep top-left 60px clear on mobile for host Play menu
    const hudH = compact ? 42 : 48;
    const hudY = compact ? 25 : 30;
    const leftSafe = compact ? 64 : 24;
    const rightSafe = compact ? 16 : 24;

    this.hudBarBg.clear();
    this.hudBarBg.fillStyle(0x10141f, 0.84);
    this.hudBarBg.fillRoundedRect(leftSafe - 8, hudY - hudH / 2, w - leftSafe - rightSafe + 16, hudH, 10);
    this.hudBarBg.lineStyle(1.4, 0xb8864c, 0.65);
    this.hudBarBg.strokeRoundedRect(leftSafe - 8, hudY - hudH / 2, w - leftSafe - rightSafe + 16, hudH, 10);

    const hudFont = compact ? '13px' : '15px';
    this.hudOrderText.setFontSize(hudFont).setPosition(leftSafe + 6, hudY);

    const showOrderTitle = w >= 920;
    this.hudTitleText
      .setVisible(showOrderTitle)
      .setFontSize('14px')
      .setPosition(leftSafe + 132, hudY);

    const rightBtnsW = 114;
    const midRight = w - rightSafe - rightBtnsW;
    const scoreX = showOrderTitle ? cx + 48 : cx - 18;
    const streakX = Math.min(midRight - 64, scoreX + (compact ? 118 : 148));

    this.hudScoreText.setFontSize(hudFont).setPosition(scoreX, hudY);
    this.hudStreakText.setFontSize(hudFont).setPosition(streakX, hudY);

    this.muteBtn
      .setSize(compact ? 52 : 58, compact ? 34 : 36, compact ? 12 : 13)
      .setPosition(w - rightSafe - 74, hudY);
    this.helpBtn
      .setSize(compact ? 40 : 44, compact ? 34 : 36, compact ? 15 : 17)
      .setPosition(w - rightSafe - 22, hudY);

    // --- FEEDBACK BANNER ---
    const fbY = compact ? 61 : 80;
    const fbH = compact ? 24 : 30;
    const fbW = Math.min(w - 36, 760);
    this.feedbackBg.clear();
    this.feedbackBg.fillStyle(0x141926, 0.84);
    this.feedbackBg.fillRoundedRect(cx - fbW / 2, fbY - fbH / 2, fbW, fbH, 8);
    this.feedbackBg.lineStyle(1, 0x8f6b43, 0.55);
    this.feedbackBg.strokeRoundedRect(cx - fbW / 2, fbY - fbH / 2, fbW, fbH, 8);

    this.feedbackText
      .setFontSize(compact ? '12px' : '15px')
      .setPosition(cx, fbY)
      .setWordWrapWidth(fbW - 24);

    // --- ANVIL CRYSTAL BARS & CENTER CONTROLS ---
    const centerGap = compact ? 148 : 194;
    const sideMargin = compact ? 22 : 48;
    const barW = Math.max(180, Math.min(compact ? 270 : 360, (w - sideMargin * 2 - centerGap) / 2));
    const barH = compact ? Math.max(74, Math.min(88, h * 0.22)) : Math.max(120, Math.min(162, h * 0.22));
    const barY = compact ? Math.max(162, h * 0.425) : Math.max(230, h * 0.37);

    const barAX = cx - centerGap / 2 - barW / 2;
    const barBX = cx + centerGap / 2 + barW / 2;

    this.barA.setLayout(barAX, barY, barW, barH, compact);
    this.barB.setLayout(barBX, barY, barW, barH, compact);

    // Center Operation Medallion & Cutter
    const medY = barY - (compact ? 18 : 30);
    const medR = compact ? 24 : 30;
    this.opMedallionGfx.clear();
    this.opMedallionGfx.fillStyle(0x141824, 0.94);
    this.opMedallionGfx.fillCircle(cx, medY, medR);
    this.opMedallionGfx.lineStyle(2.4, 0xd9a157, 0.95);
    this.opMedallionGfx.strokeCircle(cx, medY, medR);
    this.opMedallionText.setFontSize(compact ? '28px' : '36px').setPosition(cx, medY - 1);

    this.cutterSprite
      .setPosition(cx, medY - (compact ? 48 : 68))
      .setScale(compact ? 0.16 : 0.22)
      .setVisible(!compact || h >= 410);

    // Slice control pills below each bar
    const pillY = barY + barH / 2 + (compact ? 41 : 52);
    const pillW = Math.min(barW, compact ? 196 : 226);
    const pillH = compact ? 38 : 44;

    this.drawSlicePill(this.sliceAPanelGfx, barAX, pillY, pillW, pillH, 0x9d4edd);
    this.sliceALabel.setFontSize(compact ? '12px' : '14px').setPosition(barAX, pillY);
    this.sliceAMinusBtn
      .setSize(44, compact ? 34 : 38, 20)
      .setPosition(barAX - pillW / 2 + 24, pillY);
    this.sliceAPlusBtn
      .setSize(44, compact ? 34 : 38, 20)
      .setPosition(barAX + pillW / 2 - 24, pillY);

    this.drawSlicePill(this.sliceBPanelGfx, barBX, pillY, pillW, pillH, 0x2ea8e6);
    this.sliceBLabel.setFontSize(compact ? '12px' : '14px').setPosition(barBX, pillY);
    this.sliceBMinusBtn
      .setSize(44, compact ? 34 : 38, 20)
      .setPosition(barBX - pillW / 2 + 24, pillY);
    this.sliceBPlusBtn
      .setSize(44, compact ? 34 : 38, 20)
      .setPosition(barBX + pillW / 2 - 24, pillY);

    // Center Forge / Next / Reset buttons
    const forgeBtnY = barY + (compact ? 32 : 48);
    const forgeBtnW = compact ? 136 : 164;
    const forgeBtnH = compact ? 40 : 48;
    this.forgeBtn.setSize(forgeBtnW, forgeBtnH, compact ? 14 : 16).setPosition(cx, forgeBtnY);
    this.nextBtn.setSize(forgeBtnW + 10, forgeBtnH, compact ? 14 : 16).setPosition(cx, forgeBtnY);
    this.resetBtn
      .setSize(compact ? 104 : 118, compact ? 30 : 34, compact ? 11 : 13)
      .setPosition(cx, forgeBtnY + (compact ? 39 : 48));

    // --- ALLOY MOLD ---
    const moldW = Math.min(w - 48, compact ? 540 : 660);
    const moldH = compact ? 48 : 84;
    const moldY = compact ? h - 36 : Math.min(h - 76, pillY + 132);
    this.alloyMold.setLayout(cx, moldY, moldW, moldH, compact);

    // Footer hint
    this.controlHintText
      .setVisible(!compact && h >= 580)
      .setPosition(cx, h - 18);

    // --- TITLE OVERLAY ---
    this.layoutTitle(w, h, compact);

    // --- HELP MODAL ---
    this.layoutHelp(w, h, compact);

    // --- END SCREEN ---
    this.layoutEnd(w, h, compact);
  }

  private drawSlicePill(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    w: number,
    h: number,
    accent: number
  ): void {
    g.clear();
    g.fillStyle(0x131722, 0.88);
    g.fillRoundedRect(x - w / 2, y - h / 2, w, h, 10);
    g.lineStyle(1.4, accent, 0.65);
    g.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 10);
  }

  private layoutTitle(w: number, h: number, compact: boolean): void {
    const cx = w / 2;
    const cy = h / 2;

    this.titleBackdrop.clear();
    this.titleBackdrop.fillStyle(0x0b0e16, 0.72);
    this.titleBackdrop.fillRect(0, 0, w, h);

    const emblemScale = compact ? 0.24 : 0.36;
    const emblemY = compact ? cy - 118 : cy - 168;
    this.titleEmblemBaseY = emblemY;
    this.titleEmblem.setPosition(cx, emblemY).setScale(emblemScale);

    const cutterScale = compact ? 0.26 : 0.38;
    const cutterOffset = compact ? 74 : 112;
    this.titleCutterLeft.setPosition(cx - cutterOffset, emblemY + 6).setScale(cutterScale);
    this.titleCutterRight.setPosition(cx + cutterOffset, emblemY + 6).setScale(cutterScale);

    this.titleHeading
      .setFontSize(compact ? '28px' : '44px')
      .setPosition(cx, compact ? cy - 44 : cy - 54);

    this.titleSubtitle
      .setFontSize(compact ? '12px' : '15px')
      .setPosition(cx, compact ? cy + 10 : cy + 20);

    const cardW = Math.min(w - 36, compact ? 540 : 620);
    const cardH = compact ? 72 : 96;
    const cardY = compact ? cy + 62 : cy + 88;
    this.titleGuideCard.clear();
    this.titleGuideCard.fillStyle(0x151a26, 0.9);
    this.titleGuideCard.fillRoundedRect(cx - cardW / 2, cardY - cardH / 2, cardW, cardH, 12);
    this.titleGuideCard.lineStyle(1.6, 0xc89050, 0.8);
    this.titleGuideCard.strokeRoundedRect(cx - cardW / 2, cardY - cardH / 2, cardW, cardH, 12);

    this.titleGuideText
      .setFontSize(compact ? '12px' : '15px')
      .setWordWrapWidth(cardW - 28)
      .setPosition(cx, cardY);

    this.startBtn
      .setSize(compact ? 200 : 236, compact ? 48 : 54, compact ? 18 : 20)
      .setPosition(cx, compact ? cy + 132 : cy + 178);
  }

  private layoutHelp(w: number, h: number, compact: boolean): void {
    const cx = w / 2;
    const cy = h / 2;
    const cardW = Math.min(w - 36, 580);
    const cardH = compact ? Math.min(h - 32, 310) : 360;

    this.helpBackdrop.clear();
    this.helpBackdrop.fillStyle(0x07090f, 0.82);
    this.helpBackdrop.fillRect(0, 0, w, h);

    this.helpCard.clear();
    this.helpCard.fillStyle(0x151a26, 0.98);
    this.helpCard.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 14);
    this.helpCard.lineStyle(2, 0xd9a157, 0.92);
    this.helpCard.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 14);

    this.helpHeading
      .setFontSize(compact ? '20px' : '25px')
      .setPosition(cx, cy - cardH / 2 + (compact ? 32 : 42));

    this.helpBody
      .setFontSize(compact ? '13px' : '16px')
      .setWordWrapWidth(cardW - 44)
      .setPosition(cx, cy - 6);

    this.helpCloseBtn
      .setSize(184, 44, 15)
      .setPosition(cx, cy + cardH / 2 - (compact ? 34 : 42));
  }

  private layoutEnd(w: number, h: number, compact: boolean): void {
    const cx = w / 2;
    const cy = h / 2;
    const cardW = Math.min(w - 36, 520);
    const cardH = compact ? Math.min(h - 24, 330) : 410;

    this.endBackdrop.clear();
    this.endBackdrop.fillStyle(0x080b12, 0.8);
    this.endBackdrop.fillRect(0, 0, w, h);

    this.endCard.clear();
    this.endCard.fillStyle(0x161b28, 0.96);
    this.endCard.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 14);
    this.endCard.lineStyle(2.2, 0xffd166, 0.92);
    this.endCard.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 14);

    this.endEmblem
      .setPosition(cx, cy - cardH / 2 + (compact ? 64 : 84))
      .setScale(compact ? 0.24 : 0.34);

    this.endHeading
      .setFontSize(compact ? '24px' : '32px')
      .setPosition(cx, cy - (compact ? 28 : 22));

    this.endStatsText
      .setFontSize(compact ? '14px' : '18px')
      .setPosition(cx, cy + (compact ? 42 : 60));

    const btnY = cy + cardH / 2 - (compact ? 38 : 48);
    this.playAgainBtn.setSize(compact ? 160 : 185, 46, compact ? 14 : 16).setPosition(cx - (compact ? 92 : 106), btnY);
    this.endlessBtn.setSize(compact ? 160 : 185, 46, compact ? 14 : 16).setPosition(cx + (compact ? 92 : 106), btnY);
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.simTime += dt;
    const w = this.scale.width;
    const h = this.scale.height;

    // Drift glowing forge embers upward
    for (const e of this.embers) {
      e.life += dt;
      e.gfx.x += (e.vx + Math.sin(this.simTime * 1.4 + e.life) * 8) * dt;
      e.gfx.y += e.vy * dt;
      const t = (e.life % e.maxLife) / e.maxLife;
      e.gfx.alpha = e.baseAlpha * Math.sin(t * Math.PI);
      if (e.gfx.y < -12 || e.life >= e.maxLife) {
        e.life = 0;
        e.gfx.x = Phaser.Math.FloatBetween(0, w);
        e.gfx.y = h + Phaser.Math.FloatBetween(4, 24);
      }
    }

    // Gentle emblem float on title screen
    if (this.screen === 'title' && this.titleEmblemBaseY > 0) {
      this.titleEmblem.y = this.titleEmblemBaseY + Math.sin(this.simTime * 2.1) * 5;
    }

    // Update crystal bars (slice flash + matched golden pulse)
    this.barA.update(dt, this.simTime);
    this.barB.update(dt, this.simTime);

    // Poll hardware gamepad if connected
    this.pollGamepad(dt);
  }

  private pollGamepad(dt: number): void {
    if (this.gamepadCooldown > 0) {
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
      return;
    }
    const pads = typeof navigator !== 'undefined' ? navigator.getGamepads?.() : null;
    if (!pads) return;
    const pad = pads[0];
    if (!pad) return;

    const btn = (idx: number) => Boolean(pad.buttons[idx]?.pressed);

    if (this.screen === 'title' && (btn(0) || btn(9))) {
      this.startGame();
      this.gamepadCooldown = 0.25;
      return;
    }
    if (this.screen === 'gameover' && (btn(0) || btn(9))) {
      this.restartGame();
      this.gamepadCooldown = 0.25;
      return;
    }
    if (this.screen !== 'playing') return;

    if (btn(0)) {
      if (this.forged) this.nextOrder();
      else this.forge();
      this.gamepadCooldown = 0.25;
    } else if (btn(14)) {
      this.sliceA(-1);
      this.gamepadCooldown = 0.18;
    } else if (btn(15)) {
      this.sliceA(1);
      this.gamepadCooldown = 0.18;
    } else if (btn(12)) {
      this.sliceB(1);
      this.gamepadCooldown = 0.18;
    } else if (btn(13)) {
      this.sliceB(-1);
      this.gamepadCooldown = 0.18;
    } else if (btn(2)) {
      this.resetCuts();
      this.gamepadCooldown = 0.22;
    }
  }

  public getStateSnapshot(): GameStateSnapshot {
    const denA = this.getDenA();
    const denB = this.getDenB();
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      level: this.orderIndex + 1,
      totalLevels: FORGE_ORDERS.length,
      endless: this.endless,
      streak: this.streak,
      bestStreak: this.bestStreak,
      lcdHits: this.lcdHits,
      ordersForged: this.ordersForged,
      operation: this.currentOrder.op,
      barA: {
        baseNum: this.currentOrder.a.num,
        baseDen: this.currentOrder.a.den,
        multiplier: this.multA,
        num: this.currentOrder.a.num * this.multA,
        den: denA,
      },
      barB: {
        baseNum: this.currentOrder.b.num,
        baseDen: this.currentOrder.b.den,
        multiplier: this.multB,
        num: this.currentOrder.b.num * this.multB,
        den: denB,
      },
      denominatorsMatch: denA === denB,
      forged: this.forged,
      muted: this.audio?.isMuted() ?? false,
      lastFeedback: this.lastFeedback,
      player: {
        x: Math.round(this.scale.width / 2),
        y: Math.round(this.scale.height / 2),
      },
    };
  }
}
