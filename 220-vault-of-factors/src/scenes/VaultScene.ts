import Phaser from 'phaser';
import { VaultAudio } from '../audio';
import { formatEquation, generatePuzzle, RELICS } from '../puzzles';
import { GameStateSnapshot, LifetimeSave, PuzzleCase, ScreenMode } from '../types';

export interface VaultSceneCallbacks {
  onReady: () => void;
  onOpenGallery: () => void;
  onWingComplete: (stats: { score: number; streak: number; casesSolved: number; uniqueRelics: number }) => void;
  onSaveChanged: (save: LifetimeSave) => void;
}

interface StudCell {
  row: number;
  col: number;
  sprite: Phaser.GameObjects.Image;
}

export class VaultScene extends Phaser.Scene {
  private audio!: VaultAudio;
  private save!: LifetimeSave;
  private callbacks!: VaultSceneCallbacks;

  // Run state
  private screenMode: ScreenMode = 'title';
  private score = 0;
  private streak = 0;
  private caseNumber = 1;
  private casesSolved = 0;
  private dialValue = 1;
  private displayedRows = 1;
  private rowAnimTimer = 0;
  private lockoutRemaining = 0;
  private isAnimatingUnlock = false;
  private isMysteryTransition = false;
  private lastPairKey = '';
  private currentPuzzle!: PuzzleCase;
  private elapsedTime = 0;

  // Dial drag & gamepad state
  private isDraggingDial = false;
  private dialCenterX = 0;
  private dialCenterY = 0;
  private dialRadius = 110;
  private dialCurrentAngle = 0;
  private dialTargetAngle = 0;
  private lastDragAngle = 0;
  private dragAccumAngle = 0;
  private gpCooldown = 0;
  private gpSubmitHeld = false;

  // Display objects — Background & Atmosphere
  private bgImage!: Phaser.GameObjects.Image;
  private bgVignette!: Phaser.GameObjects.Graphics;
  private dustMotes: { sprite: Phaser.GameObjects.Image; vx: number; vy: number; phase: number }[] = [];

  // Conservator
  private conservator!: Phaser.GameObjects.Image;
  private conservatorBaseX = 0;
  private conservatorBaseY = 0;
  private conservatorReactTimer = 0;
  private conservatorReactType: 'none' | 'inspect' | 'celebrate' | 'startled' = 'none';

  // Display Case & Array
  private caseContainer!: Phaser.GameObjects.Container;
  private caseGfx!: Phaser.GameObjects.Graphics;
  private caseWidth = 460;
  private caseHeight = 420;
  private arrayAreaX = 0;
  private arrayAreaY = 0;
  private arrayAreaW = 0;
  private arrayAreaH = 0;
  private equationTitleText!: Phaser.GameObjects.Text;
  private equationMainText!: Phaser.GameObjects.Text;
  private arrayColsHeaderText!: Phaser.GameObjects.Text;
  private arraySummaryText!: Phaser.GameObjects.Text;
  private warningLampGfx!: Phaser.GameObjects.Graphics;
  private warningFlashAlpha = 0;
  private lockoutBannerBg!: Phaser.GameObjects.Graphics;
  private lockoutBannerText!: Phaser.GameObjects.Text;

  // Steel bolts
  private bolts: Phaser.GameObjects.Graphics[] = [];
  private boltHomeX: number[] = [];

  // Visual array studs & labels
  private arrayContainer!: Phaser.GameObjects.Container;
  private arrayStuds: StudCell[] = [];
  private rowIndexLabels: Phaser.GameObjects.Text[] = [];
  private skipCountLabels: Phaser.GameObjects.Text[] = [];

  // Relic reveal & mystery door
  private relicGlow!: Phaser.GameObjects.Image;
  private relicSprite!: Phaser.GameObjects.Image;
  private relicCaptionText!: Phaser.GameObjects.Text;
  private mysteryOverlayContainer!: Phaser.GameObjects.Container;
  private mysteryDoorSprite!: Phaser.GameObjects.Image;
  private mysteryBannerText!: Phaser.GameObjects.Text;
  private mysterySubText!: Phaser.GameObjects.Text;

  // Dial & Controls
  private dialContainer!: Phaser.GameObjects.Container;
  private dialBezelGfx!: Phaser.GameObjects.Graphics;
  private dialGearSprite!: Phaser.GameObjects.Image;
  private dialPointerGfx!: Phaser.GameObjects.Graphics;
  private dialCenterBadgeBg!: Phaser.GameObjects.Graphics;
  private dialCenterNumText!: Phaser.GameObjects.Text;
  private dialNumberButtons: { value: number; bg: Phaser.GameObjects.Arc; label: Phaser.GameObjects.Text }[] = [];
  private dialHitZone!: Phaser.GameObjects.Zone;

  private minusBtnContainer!: Phaser.GameObjects.Container;
  private minusBtnBg!: Phaser.GameObjects.Graphics;
  private plusBtnContainer!: Phaser.GameObjects.Container;
  private plusBtnBg!: Phaser.GameObjects.Graphics;
  private dialValueLabel!: Phaser.GameObjects.Text;

  private unlockBtnContainer!: Phaser.GameObjects.Container;
  private unlockBtnBg!: Phaser.GameObjects.Graphics;
  private unlockBtnText!: Phaser.GameObjects.Text;
  private unlockBtnHit!: Phaser.GameObjects.Zone;

  // Floating feedback toast
  private feedbackText!: Phaser.GameObjects.Text;

  // Top HUD
  private hudContainer!: Phaser.GameObjects.Container;
  private hudBgGfx!: Phaser.GameObjects.Graphics;
  private hudCaseText!: Phaser.GameObjects.Text;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudStreakText!: Phaser.GameObjects.Text;
  private hudRelicText!: Phaser.GameObjects.Text;
  private galleryBtnContainer!: Phaser.GameObjects.Container;
  private galleryBtnBg!: Phaser.GameObjects.Graphics;
  private galleryBtnText!: Phaser.GameObjects.Text;
  private muteBtnContainer!: Phaser.GameObjects.Container;
  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;

  // Bound listeners for cleanup
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private keydownHandler?: (ev: KeyboardEvent) => void;

  constructor() {
    super({ key: 'VaultScene' });
  }

  public configure(audio: VaultAudio, save: LifetimeSave, callbacks: VaultSceneCallbacks): void {
    this.audio = audio;
    this.save = save;
    this.callbacks = callbacks;
  }

  public init(): void {
    this.screenMode = 'title';
    this.score = 0;
    this.streak = 0;
    this.caseNumber = 1;
    this.casesSolved = 0;
    this.dialValue = 1;
    this.displayedRows = 1;
    this.rowAnimTimer = 0;
    this.lockoutRemaining = 0;
    this.isAnimatingUnlock = false;
    this.isMysteryTransition = false;
    this.isDraggingDial = false;
    this.warningFlashAlpha = 0;
    this.conservatorReactTimer = 0;
    this.conservatorReactType = 'none';
    this.lastPairKey = '';
    this.dustMotes = [];
    this.arrayStuds = [];
    this.rowIndexLabels = [];
    this.skipCountLabels = [];
    this.dialNumberButtons = [];
    this.bolts = [];
    this.boltHomeX = [];
  }

  public preload(): void {
    this.load.image('vault_bg', 'assets/backgrounds/vault_bg.png');
    this.load.image('conservator', 'assets/sprites/conservator.png');
    this.load.image('brass_gear', 'assets/sprites/brass_gear.png');
    this.load.image('mystery_door', 'assets/sprites/mystery_door.png');
    for (const relic of RELICS) {
      this.load.image(relic.textureKey, relic.imagePath);
    }
  }

  public create(): void {
    this.createProceduralTextures();
    this.buildBackground();
    this.buildConservator();
    this.buildDisplayCase();
    this.buildDialAndControls();
    this.buildMysteryOverlay();
    this.buildHud();
    this.bindInputs();

    this.loadNextPuzzle(false);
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
      if (this.keydownHandler) {
        this.input.keyboard?.off('keydown', this.keydownHandler);
        this.keydownHandler = undefined;
      }
    });

    this.callbacks?.onReady();
  }

  private createProceduralTextures(): void {
    if (!this.textures.exists('gold_stud')) {
      const c = this.textures.createCanvas('gold_stud', 48, 48);
      if (c) {
        const ctx = c.getContext();
        const cx = 24;
        const cy = 24;
        // Subtle 8-tooth mini gear stud
        ctx.save();
        ctx.translate(cx, cy);
        ctx.fillStyle = '#8a5a14';
        ctx.beginPath();
        for (let i = 0; i < 16; i++) {
          const r = i % 2 === 0 ? 21 : 16.5;
          const a = (i * Math.PI) / 8;
          if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
          else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
        }
        ctx.closePath();
        ctx.fill();

        const grad = ctx.createRadialGradient(-5, -6, 2, 0, 0, 17);
        grad.addColorStop(0, '#fff7cc');
        grad.addColorStop(0.45, '#f0be4d');
        grad.addColorStop(0.85, '#b6791b');
        grad.addColorStop(1, '#6f440c');
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(0, 0, 15.5, 0, Math.PI * 2);
        ctx.fill();

        ctx.strokeStyle = '#ffebb0';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
        ctx.stroke();

        ctx.fillStyle = '#472a08';
        ctx.beginPath();
        ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
        c.refresh();
      }
    }

    if (!this.textures.exists('dust_mote')) {
      const c = this.textures.createCanvas('dust_mote', 24, 24);
      if (c) {
        const ctx = c.getContext();
        const grad = ctx.createRadialGradient(12, 12, 0, 12, 12, 12);
        grad.addColorStop(0, 'rgba(255, 232, 160, 0.95)');
        grad.addColorStop(0.5, 'rgba(235, 175, 70, 0.4)');
        grad.addColorStop(1, 'rgba(235, 175, 70, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 24, 24);
        c.refresh();
      }
    }

    if (!this.textures.exists('relic_glow')) {
      const c = this.textures.createCanvas('relic_glow', 256, 256);
      if (c) {
        const ctx = c.getContext();
        const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 126);
        grad.addColorStop(0, 'rgba(255, 244, 194, 0.95)');
        grad.addColorStop(0.35, 'rgba(244, 189, 74, 0.55)');
        grad.addColorStop(0.7, 'rgba(210, 136, 36, 0.16)');
        grad.addColorStop(1, 'rgba(210, 136, 36, 0)');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, 256, 256);
        c.refresh();
      }
    }
  }

  private buildBackground(): void {
    this.bgImage = this.add.image(0, 0, 'vault_bg').setOrigin(0.5, 0.5).setDepth(0);
    this.bgVignette = this.add.graphics().setDepth(1);

    // Floating warm dust motes
    for (let i = 0; i < 20; i++) {
      const sp = this.add.image(
        Phaser.Math.Between(40, 1240),
        Phaser.Math.Between(60, 680),
        'dust_mote'
      );
      sp.setDepth(2);
      sp.setScale(Phaser.Math.FloatBetween(0.35, 0.9));
      sp.setAlpha(Phaser.Math.FloatBetween(0.18, 0.55));
      this.dustMotes.push({
        sprite: sp,
        vx: Phaser.Math.FloatBetween(-8, 8),
        vy: Phaser.Math.FloatBetween(-12, -3),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }
  }

  private buildConservator(): void {
    this.conservator = this.add.image(0, 0, 'conservator').setOrigin(0.5, 1.0).setDepth(6);
  }

  private buildDisplayCase(): void {
    this.caseContainer = this.add.container(0, 0).setDepth(10);
    this.caseGfx = this.add.graphics();
    this.warningLampGfx = this.add.graphics();

    this.equationTitleText = this.add
      .text(0, 0, 'ANCIENT NUMBER-LOCK', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#e6c278',
      })
      .setOrigin(0.5, 0.5);

    this.equationMainText = this.add
      .text(0, 0, '? × 7 = 56', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '36px',
        fontStyle: 'bold',
        color: '#fff4d4',
        stroke: '#241208',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5);

    this.arrayColsHeaderText = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#f2d9a0',
      })
      .setOrigin(0.5, 0.5);

    this.arrayContainer = this.add.container(0, 0);

    this.arraySummaryText = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#fae6b8',
      })
      .setOrigin(0.5, 0.5);

    // 4 steel lock bolts (2 left, 2 right)
    for (let i = 0; i < 4; i++) {
      const bolt = this.add.graphics();
      this.bolts.push(bolt);
      this.boltHomeX.push(0);
    }

    // Relic reveal inside case
    this.relicGlow = this.add.image(0, 0, 'relic_glow').setVisible(false).setAlpha(0);
    this.relicSprite = this.add.image(0, 0, RELICS[0].textureKey).setVisible(false).setAlpha(0);
    this.relicCaptionText = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#fff2c4',
        stroke: '#221006',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setVisible(false);

    // Lockout countdown banner
    this.lockoutBannerBg = this.add.graphics().setVisible(false);
    this.lockoutBannerText = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#ffe5e5',
        stroke: '#3c0808',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setVisible(false);

    this.caseContainer.add([
      this.caseGfx,
      ...this.bolts,
      this.warningLampGfx,
      this.equationTitleText,
      this.equationMainText,
      this.arrayColsHeaderText,
      this.arrayContainer,
      this.arraySummaryText,
      this.relicGlow,
      this.relicSprite,
      this.relicCaptionText,
      this.lockoutBannerBg,
      this.lockoutBannerText,
    ]);
  }

  private buildDialAndControls(): void {
    this.dialContainer = this.add.container(0, 0).setDepth(12);
    this.dialBezelGfx = this.add.graphics();

    // Brass gear sprite — true geometric center is (0.5, 0.6426) inside 512x512 canvas
    this.dialGearSprite = this.add.image(0, 0, 'brass_gear').setOrigin(0.5, 0.6426);

    this.dialPointerGfx = this.add.graphics();
    this.dialCenterBadgeBg = this.add.graphics();
    this.dialCenterNumText = this.add
      .text(0, 0, '1', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '34px',
        fontStyle: 'bold',
        color: '#fff4cf',
        stroke: '#2b1608',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5);

    // Interactive drag zone over dial
    this.dialHitZone = this.add.zone(0, 0, 220, 220).setInteractive({ useHandCursor: true });
    this.dialHitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio.unlock();
      if (!this.canInteract()) return;
      this.isDraggingDial = true;
      this.lastDragAngle = Math.atan2(pointer.y - this.dialCenterY, pointer.x - this.dialCenterX);
      this.dragAccumAngle = 0;
    });

    this.dialContainer.add([
      this.dialBezelGfx,
      this.dialGearSprite,
      this.dialHitZone,
      this.dialCenterBadgeBg,
      this.dialCenterNumText,
      this.dialPointerGfx,
    ]);

    // 12 clickable number medallions around the dial
    for (let v = 1; v <= 12; v++) {
      const bg = this.add
        .circle(0, 0, 17, 0x2c170d, 1)
        .setStrokeStyle(2, 0xd8a649)
        .setInteractive({ useHandCursor: true });
      const label = this.add
        .text(0, 0, String(v), {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '15px',
          fontStyle: 'bold',
          color: '#f8e6bd',
        })
        .setOrigin(0.5, 0.5);

      bg.on('pointerdown', () => {
        this.audio.unlock();
        if (!this.canInteract()) return;
        this.setDialValue(v, true);
      });

      this.dialNumberButtons.push({ value: v, bg, label });
      this.dialContainer.add([bg, label]);
    }

    // Stepper [-] [+] buttons & readout
    this.minusBtnContainer = this.add.container(0, 0);
    this.minusBtnBg = this.add.graphics();
    const minusTxt = this.add
      .text(0, -1, '−', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#2a1608',
      })
      .setOrigin(0.5, 0.5);
    const minusHit = this.add.zone(0, 0, 50, 46).setInteractive({ useHandCursor: true });
    minusHit.on('pointerdown', () => {
      this.audio.unlock();
      if (!this.canInteract()) return;
      this.stepDial(-1);
    });
    this.minusBtnContainer.add([this.minusBtnBg, minusTxt, minusHit]);

    this.plusBtnContainer = this.add.container(0, 0);
    this.plusBtnBg = this.add.graphics();
    const plusTxt = this.add
      .text(0, -1, '+', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#2a1608',
      })
      .setOrigin(0.5, 0.5);
    const plusHit = this.add.zone(0, 0, 50, 46).setInteractive({ useHandCursor: true });
    plusHit.on('pointerdown', () => {
      this.audio.unlock();
      if (!this.canInteract()) return;
      this.stepDial(1);
    });
    this.plusBtnContainer.add([this.plusBtnBg, plusTxt, plusHit]);

    this.dialValueLabel = this.add
      .text(0, 0, 'DIAL: 1', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '16px',
        fontStyle: 'bold',
        color: '#f5dfae',
      })
      .setOrigin(0.5, 0.5);

    // Big tactile UNLOCK button
    this.unlockBtnContainer = this.add.container(0, 0);
    this.unlockBtnBg = this.add.graphics();
    this.unlockBtnText = this.add
      .text(0, 0, 'TURN KEY • UNLOCK', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#241307',
      })
      .setOrigin(0.5, 0.5);
    this.unlockBtnHit = this.add.zone(0, 0, 220, 52).setInteractive({ useHandCursor: true });
    this.unlockBtnHit.on('pointerdown', () => {
      this.audio.unlock();
      if (!this.canInteract()) return;
      this.submitGuess();
    });
    this.unlockBtnContainer.add([this.unlockBtnBg, this.unlockBtnText, this.unlockBtnHit]);

    this.dialContainer.add([
      this.minusBtnContainer,
      this.plusBtnContainer,
      this.dialValueLabel,
      this.unlockBtnContainer,
    ]);

    this.feedbackText = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#ffe89c',
        stroke: '#241106',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(30)
      .setVisible(false);
  }

  private buildMysteryOverlay(): void {
    this.mysteryOverlayContainer = this.add.container(0, 0).setDepth(25).setVisible(false);
    const dim = this.add.rectangle(0, 0, 4000, 4000, 0x0b0604, 0.72);
    this.mysteryDoorSprite = this.add.image(0, 0, 'mystery_door').setOrigin(0.5, 0.5);
    this.mysteryBannerText = this.add
      .text(0, 0, 'HIDDEN MYSTERY DOOR REVEALED!', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '28px',
        fontStyle: 'bold',
        color: '#ffe699',
        stroke: '#2b1506',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5);
    this.mysterySubText = this.add
      .text(0, 0, '2× Bonus Score & Rare Vault Relic Inside', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '17px',
        color: '#f2d9a8',
        stroke: '#221006',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5);

    this.mysteryOverlayContainer.add([
      dim,
      this.mysteryDoorSprite,
      this.mysteryBannerText,
      this.mysterySubText,
    ]);
  }

  private buildHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(20);
    this.hudBgGfx = this.add.graphics();

    const style: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'Spectral, Georgia, serif',
      fontSize: '16px',
      fontStyle: 'bold',
      color: '#f8e6bd',
      stroke: '#1d0f08',
      strokeThickness: 2,
    };

    this.hudCaseText = this.add.text(0, 0, 'CASE 1 / 12', style).setOrigin(0, 0.5);
    this.hudScoreText = this.add.text(0, 0, 'SCORE 0', style).setOrigin(0, 0.5);
    this.hudStreakText = this.add
      .text(0, 0, 'STREAK 0', { ...style, color: '#ffd978' })
      .setOrigin(0, 0.5);
    this.hudRelicText = this.add
      .text(0, 0, 'RELICS 0/6', { ...style, color: '#a8f0c6' })
      .setOrigin(0, 0.5);

    // Gallery Button
    this.galleryBtnContainer = this.add.container(0, 0);
    this.galleryBtnBg = this.add.graphics();
    this.galleryBtnText = this.add
      .text(0, 0, 'GALLERY', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#261408',
      })
      .setOrigin(0.5, 0.5);
    const galHit = this.add.zone(0, 0, 96, 36).setInteractive({ useHandCursor: true });
    galHit.on('pointerdown', () => {
      this.audio.unlock();
      this.callbacks?.onOpenGallery();
    });
    this.galleryBtnContainer.add([this.galleryBtnBg, this.galleryBtnText, galHit]);

    // Mute Button
    this.muteBtnContainer = this.add.container(0, 0);
    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add
      .text(0, 0, this.audio.isMuted() ? 'MUTED' : 'SOUND', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#f6e4bc',
      })
      .setOrigin(0.5, 0.5);
    const muteHit = this.add.zone(0, 0, 76, 36).setInteractive({ useHandCursor: true });
    muteHit.on('pointerdown', () => {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      this.save.muted = muted;
      this.callbacks?.onSaveChanged(this.save);
      this.muteBtnText.setText(muted ? 'MUTED' : 'SOUND');
    });
    this.muteBtnContainer.add([this.muteBtnBg, this.muteBtnText, muteHit]);

    this.hudContainer.add([
      this.hudBgGfx,
      this.hudCaseText,
      this.hudScoreText,
      this.hudStreakText,
      this.hudRelicText,
      this.galleryBtnContainer,
      this.muteBtnContainer,
    ]);
    this.hudContainer.setScrollFactor(0, 0, true);
  }

  private bindInputs(): void {
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDraggingDial || !pointer.isDown || !this.canInteract()) return;
      const angle = Math.atan2(pointer.y - this.dialCenterY, pointer.x - this.dialCenterX);
      let delta = angle - this.lastDragAngle;
      while (delta > Math.PI) delta -= Math.PI * 2;
      while (delta < -Math.PI) delta += Math.PI * 2;
      this.lastDragAngle = angle;
      this.dragAccumAngle += delta;

      const stepRad = (Math.PI * 2) / 12;
      while (this.dragAccumAngle >= stepRad) {
        this.dragAccumAngle -= stepRad;
        this.stepDial(1);
      }
      while (this.dragAccumAngle <= -stepRad) {
        this.dragAccumAngle += stepRad;
        this.stepDial(-1);
      }
    });

    this.input.on('pointerup', () => {
      this.isDraggingDial = false;
    });

    this.keydownHandler = (ev: KeyboardEvent) => {
      if (this.screenMode !== 'playing') return;
      if (!this.canInteract()) return;
      this.audio.unlock();

      if (ev.key === 'ArrowRight' || ev.key === 'ArrowUp' || ev.key === 'd' || ev.key === 'D') {
        ev.preventDefault();
        this.stepDial(1);
      } else if (ev.key === 'ArrowLeft' || ev.key === 'ArrowDown' || ev.key === 'a' || ev.key === 'A') {
        ev.preventDefault();
        this.stepDial(-1);
      } else if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        this.submitGuess();
      } else if (ev.key >= '1' && ev.key <= '9') {
        this.setDialValue(Number(ev.key), true);
      } else if (ev.key === '0') {
        this.setDialValue(10, true);
      } else if (ev.key === '-') {
        this.setDialValue(11, true);
      } else if (ev.key === '=') {
        this.setDialValue(12, true);
      }
    };
    this.input.keyboard?.on('keydown', this.keydownHandler);
  }

  public startNewRun(): void {
    this.audio.unlock();
    this.screenMode = 'playing';
    this.score = 0;
    this.streak = 0;
    this.caseNumber = 1;
    this.casesSolved = 0;
    this.lockoutRemaining = 0;
    this.isAnimatingUnlock = false;
    this.isMysteryTransition = false;
    this.lastPairKey = '';
    this.loadNextPuzzle(false);
    this.updateHud();
  }

  public continueExpedition(): void {
    this.audio.unlock();
    this.screenMode = 'playing';
    this.caseNumber += 1;
    this.loadNextPuzzle(false);
    this.updateHud();
  }

  public startPlayingFromTitle(): void {
    this.audio.unlock();
    this.screenMode = 'playing';
    this.updateHud();
  }

  private canInteract(): boolean {
    return (
      this.screenMode === 'playing' &&
      this.lockoutRemaining <= 0 &&
      !this.isAnimatingUnlock &&
      !this.isMysteryTransition
    );
  }

  public getMultiplier(): number {
    return Math.min(5, 1 + Math.floor(this.streak / 2));
  }

  private loadNextPuzzle(isMystery: boolean): void {
    this.currentPuzzle = generatePuzzle(this.caseNumber, isMystery, this.lastPairKey);
    this.lastPairKey = `${this.currentPuzzle.unknownAnswer}x${this.currentPuzzle.knownFactor}`;

    // Start dial at a neutral value different from the answer so the player actively spins
    const startDial = this.currentPuzzle.unknownAnswer === 2 ? 3 : 2;
    this.dialValue = startDial;
    this.displayedRows = startDial;
    this.dialTargetAngle = -((this.dialValue - 1) * ((Math.PI * 2) / 12));
    this.dialCurrentAngle = this.dialTargetAngle;
    this.lockoutRemaining = 0;
    this.isAnimatingUnlock = false;

    this.relicGlow.setVisible(false).setAlpha(0);
    this.relicSprite.setVisible(false).setAlpha(0);
    this.relicCaptionText.setVisible(false);
    this.lockoutBannerBg.setVisible(false);
    this.lockoutBannerText.setVisible(false);

    // Reset steel bolts to locked position
    for (let i = 0; i < this.bolts.length; i++) {
      this.bolts[i].x = this.boltHomeX[i];
    }

    this.redrawCaseFrame();
    this.rebuildVisualArray();
    this.refreshDialVisuals();
    this.refreshEquationAndSummary();
    this.updateHud();
  }

  public stepDial(delta: number): void {
    let next = this.dialValue + delta;
    if (next > 12) next = 1;
    if (next < 1) next = 12;
    this.setDialValue(next, true);
  }

  public setDialValue(value: number, withAudio: boolean): void {
    const clamped = Phaser.Math.Clamp(Math.round(value), 1, 12);
    if (clamped === this.dialValue) return;
    this.dialValue = clamped;
    this.dialTargetAngle = -((this.dialValue - 1) * ((Math.PI * 2) / 12));

    if (withAudio) {
      this.audio.play('ratchet', 0.94 + this.dialValue * 0.014, 0.55);
    }

    this.conservatorReactType = 'inspect';
    this.conservatorReactTimer = 0.35;

    // If decreasing, shrink immediately; if increasing, expand row by row smoothly
    if (this.displayedRows > this.dialValue) {
      this.displayedRows = this.dialValue;
      this.rebuildVisualArray();
    } else if (this.displayedRows === this.dialValue - 1) {
      this.displayedRows = this.dialValue;
      this.rebuildVisualArray(true);
    } else {
      this.rowAnimTimer = 0.01;
    }

    this.refreshDialVisuals();
    this.refreshEquationAndSummary();
  }

  public submitGuess(): void {
    if (!this.canInteract()) return;

    // Ensure full array is visible for the submitted value
    if (this.displayedRows !== this.dialValue) {
      this.displayedRows = this.dialValue;
      this.rebuildVisualArray();
    }

    if (this.dialValue === this.currentPuzzle.unknownAnswer) {
      this.handleCorrectUnlock();
    } else {
      this.handleWrongGuess();
    }
  }

  private handleCorrectUnlock(): void {
    this.isAnimatingUnlock = true;
    this.streak += 1;
    this.casesSolved += 1;

    const mult = this.getMultiplier();
    const basePoints = this.currentPuzzle.isMystery ? 250 : 100;
    const earned = basePoints * mult;
    this.score += earned;

    // Update lifetime save
    this.save.bestScore = Math.max(this.save.bestScore, this.score);
    this.save.bestStreak = Math.max(this.save.bestStreak, this.streak);
    this.save.totalUnlocked += 1;
    const rId = this.currentPuzzle.relic.id;
    this.save.relicCounts[rId] = (this.save.relicCounts[rId] || 0) + 1;
    this.callbacks?.onSaveChanged(this.save);

    this.audio.play('unlock', 1.0, 0.85);
    this.conservatorReactType = 'celebrate';
    this.conservatorReactTimer = 1.2;

    // Retract steel bolts outward with metallic sparks
    for (let i = 0; i < this.bolts.length; i++) {
      const isLeft = i < 2;
      this.tweens.add({
        targets: this.bolts[i],
        x: this.boltHomeX[i] + (isLeft ? -34 : 34),
        duration: 260,
        ease: 'Back.easeIn',
      });
    }

    // Show floating score burst
    this.showFeedback(
      this.currentPuzzle.isMystery ? `MYSTERY UNLOCKED! +${earned}` : `UNLOCKED! +${earned} (×${mult})`,
      '#ffe88a'
    );

    // Reveal the gleaming historical relic inside the velvet case
    this.time.delayedCall(260, () => {
      this.audio.play('relic', 1.0, 0.78);
      this.arrayContainer.setVisible(false);
      this.arrayColsHeaderText.setVisible(false);

      const relY = this.arrayAreaY + this.arrayAreaH * 0.45;
      this.relicGlow.setPosition(0, relY).setVisible(true).setScale(0.3).setAlpha(0);
      this.relicSprite
        .setTexture(this.currentPuzzle.relic.textureKey)
        .setPosition(0, relY + 18)
        .setVisible(true)
        .setScale(0.25)
        .setAlpha(0);

      const maxRelicDim = Math.min(this.arrayAreaW * 0.46, this.arrayAreaH * 0.68, 175);
      const targetScale = maxRelicDim / 256;

      this.relicCaptionText
        .setText(`${this.currentPuzzle.relic.name} Collected!`)
        .setPosition(0, this.arrayAreaY + this.arrayAreaH * 0.88)
        .setVisible(true)
        .setAlpha(0);

      this.tweens.add({
        targets: this.relicGlow,
        scale: targetScale * 1.45,
        alpha: 0.9,
        duration: 420,
        ease: 'Cubic.easeOut',
      });
      this.tweens.add({
        targets: this.relicSprite,
        y: relY - 6,
        scale: targetScale,
        alpha: 1,
        duration: 460,
        ease: 'Back.easeOut',
      });
      this.tweens.add({
        targets: this.relicCaptionText,
        alpha: 1,
        duration: 320,
        delay: 140,
      });

      this.updateHud();
    });

    // Advance to next case, Mystery Door, or Wing Complete
    this.time.delayedCall(1550, () => {
      this.arrayContainer.setVisible(true);
      this.arrayColsHeaderText.setVisible(true);

      // Wing Complete milestone at case 12 (only once at 12)
      if (this.caseNumber === 12 && !this.currentPuzzle.isMystery) {
        this.isAnimatingUnlock = false;
        this.screenMode = 'gameover';
        this.callbacks?.onWingComplete({
          score: this.score,
          streak: this.save.bestStreak,
          casesSolved: this.casesSolved,
          uniqueRelics: Object.keys(this.save.relicCounts).length,
        });
        return;
      }

      // Every 3rd consecutive solve unlocks a Hidden Mystery Door!
      if (!this.currentPuzzle.isMystery && this.streak > 0 && this.streak % 3 === 0) {
        this.triggerMysteryDoorSequence();
      } else {
        this.caseNumber += 1;
        this.loadNextPuzzle(false);
      }
    });
  }

  private triggerMysteryDoorSequence(): void {
    this.isMysteryTransition = true;
    this.isAnimatingUnlock = false;
    this.audio.play('mystery', 1.0, 0.85);

    this.mysteryOverlayContainer.setVisible(true).setAlpha(0);
    this.mysteryDoorSprite.setScale(0.45);

    this.tweens.add({
      targets: this.mysteryOverlayContainer,
      alpha: 1,
      duration: 260,
    });
    this.tweens.add({
      targets: this.mysteryDoorSprite,
      scale: Math.min(this.scale.height * 0.56 / 512, 0.85),
      duration: 520,
      ease: 'Back.easeOut',
    });

    this.time.delayedCall(1450, () => {
      this.tweens.add({
        targets: this.mysteryOverlayContainer,
        alpha: 0,
        duration: 240,
        onComplete: () => {
          this.mysteryOverlayContainer.setVisible(false);
          this.isMysteryTransition = false;
          this.caseNumber += 1;
          this.loadNextPuzzle(true);
        },
      });
    });
  }

  private handleWrongGuess(): void {
    this.streak = 0;
    this.lockoutRemaining = 3.0;
    this.warningFlashAlpha = 1.0;
    this.audio.play('buzz', 1.0, 0.72);

    this.conservatorReactType = 'startled';
    this.conservatorReactTimer = 0.65;

    // Gentle case shake
    const origX = this.caseContainer.x;
    this.tweens.add({
      targets: this.caseContainer,
      x: origX - 8,
      duration: 45,
      yoyo: true,
      repeat: 4,
      onComplete: () => {
        this.caseContainer.x = origX;
      },
    });

    const attemptedTotal = this.dialValue * this.currentPuzzle.knownFactor;
    const hint =
      attemptedTotal < this.currentPuzzle.targetTotal
        ? `${attemptedTotal} is too low — try a larger factor!`
        : `${attemptedTotal} is too high — try a smaller factor!`;

    this.showFeedback(hint, '#ff8e8e');
    this.updateLockoutVisuals();
    this.updateHud();
  }

  private showFeedback(msg: string, color: string): void {
    const isCompact = this.scale.width < 900 || this.scale.height < 480;
    this.feedbackText
      .setFontSize(isCompact ? '16px' : '21px')
      .setBackgroundColor('rgba(24, 12, 8, 0.88)')
      .setPadding(10, 4, 10, 4)
      .setText(msg)
      .setColor(color)
      .setVisible(true)
      .setAlpha(1);
    const minSafeY = (isCompact ? 46 : 54) + 20;
    const startY = Math.max(minSafeY, this.caseContainer.y - this.caseHeight / 2 - 26);
    this.feedbackText.setPosition(this.caseContainer.x, startY);
    this.tweens.killTweensOf(this.feedbackText);
    this.tweens.add({
      targets: this.feedbackText,
      y: Math.max(minSafeY - 4, startY - 10),
      alpha: 0,
      duration: 1350,
      delay: 420,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        this.feedbackText.setVisible(false);
      },
    });
  }

  private rebuildVisualArray(animateNewestRow = false): void {
    this.arrayContainer.removeAll(true);
    this.arrayStuds = [];
    this.rowIndexLabels = [];
    this.skipCountLabels = [];

    const rows = this.displayedRows;
    const cols = this.currentPuzzle.knownFactor;

    const padLeft = 28;
    const padRight = 40;
    const padTop = 10;
    const padBottom = 10;
    const usableW = Math.max(80, this.arrayAreaW - padLeft - padRight);
    const usableH = Math.max(70, this.arrayAreaH - padTop - padBottom);

    // Reserve grid pitch based on max(rows, 6) and max(cols, 6) so rows grow steadily without jarring jumps
    const maxCols = Math.max(cols, 1);
    const maxRows = Math.max(rows, Math.min(12, Math.max(this.currentPuzzle.unknownAnswer, rows)));
    const cellSize = Math.min(usableW / maxCols, usableH / maxRows, 34);
    const gridW = cellSize * cols;
    const gridH = cellSize * rows;

    const startX = -gridW / 2 + cellSize / 2 - (padRight - padLeft) * 0.35;
    const startY = this.arrayAreaY + padTop + cellSize / 2 + Math.max(0, (usableH - cellSize * maxRows) * 0.25);

    const studScale = Math.min((cellSize * 0.84) / 48, 0.72);
    const labelFontSize = Math.max(11, Math.min(14, Math.floor(cellSize * 0.56)));

    for (let r = 0; r < rows; r++) {
      const y = startY + r * cellSize;
      const isNewest = animateNewestRow && r === rows - 1;

      const rowNum = this.add
        .text(startX - cellSize * 0.65 - 10, y, `${r + 1}`, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: `${labelFontSize}px`,
          fontStyle: 'bold',
          color: '#d8b46d',
        })
        .setOrigin(1, 0.5);
      this.rowIndexLabels.push(rowNum);
      this.arrayContainer.add(rowNum);

      for (let c = 0; c < cols; c++) {
        const x = startX + c * cellSize;
        const stud = this.add.image(x, y, 'gold_stud').setScale(isNewest ? studScale * 0.2 : studScale);
        this.arrayStuds.push({ row: r, col: c, sprite: stud });
        this.arrayContainer.add(stud);

        if (isNewest) {
          this.tweens.add({
            targets: stud,
            scale: studScale,
            duration: 140,
            delay: c * 12,
            ease: 'Back.easeOut',
          });
        }
      }

      const skipVal = (r + 1) * cols;
      const skipTxt = this.add
        .text(startX + (cols - 1) * cellSize + cellSize * 0.65 + 10, y, `${skipVal}`, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: `${labelFontSize}px`,
          fontStyle: 'bold',
          color: r === rows - 1 ? '#fff1bf' : '#bfa069',
        })
        .setOrigin(0, 0.5);
      this.skipCountLabels.push(skipTxt);
      this.arrayContainer.add(skipTxt);
    }

    if (animateNewestRow) {
      this.audio.play('tick', 0.88 + rows * 0.032, 0.42);
    }
  }

  private refreshEquationAndSummary(): void {
    const p = this.currentPuzzle;
    this.equationTitleText.setText(
      p.isMystery ? '★ GOLDEN MYSTERY LOCK (2× BONUS) ★' : `VELVET DISPLAY CASE #${p.caseNumber}`
    );
    this.equationTitleText.setColor(p.isMystery ? '#ffe278' : '#e6c278');
    this.equationMainText.setText(formatEquation(p, this.dialValue));

    this.arrayColsHeaderText.setText(
      `${this.dialValue} ${this.dialValue === 1 ? 'row' : 'rows'} × ${p.knownFactor} gold studs per row`
    );

    const liveTotal = this.dialValue * p.knownFactor;
    this.arraySummaryText.setText(`Array Total: ${liveTotal}   •   Target Lock: ${p.targetTotal}`);
    this.dialValueLabel.setText(`GEAR TEETH: ${this.dialValue}`);
    this.dialCenterNumText.setText(String(this.dialValue));
  }

  private refreshDialVisuals(): void {
    for (const item of this.dialNumberButtons) {
      const selected = item.value === this.dialValue;
      item.bg.setFillStyle(selected ? 0xe7b64c : 0x2c170d, 1);
      item.bg.setStrokeStyle(selected ? 2.5 : 1.5, selected ? 0xfff5cb : 0xb58638);
      item.label.setColor(selected ? '#231105' : '#f4dfb6');
      item.bg.setScale(selected ? 1.14 : 1.0);
    }
    this.dialPointerGfx.setRotation(((this.dialValue - 1) * Math.PI * 2) / 12);
  }

  private updateLockoutVisuals(): void {
    const locked = this.lockoutRemaining > 0;
    this.lockoutBannerBg.setVisible(locked);
    this.lockoutBannerText.setVisible(locked);

    if (locked) {
      this.lockoutBannerText.setText(`DIAL LOCKED • ${this.lockoutRemaining.toFixed(1)}s`);
      this.unlockBtnText.setText(`LOCKED (${this.lockoutRemaining.toFixed(1)}s)`);
      this.unlockBtnText.setColor('#ffd4d4');
    } else {
      this.unlockBtnText.setText('TURN KEY • UNLOCK');
      this.unlockBtnText.setColor('#241307');
    }
    this.drawUnlockButton(locked);
    this.drawWarningLamp();
  }

  private updateHud(): void {
    const caseLabel =
      this.caseNumber <= 12 ? `CASE ${this.caseNumber} / 12` : `CASE ${this.caseNumber}`;
    this.hudCaseText.setText(caseLabel);
    this.hudScoreText.setText(`SCORE ${this.score}`);
    const mult = this.getMultiplier();
    this.hudStreakText.setText(
      this.streak > 0 ? `STREAK ${this.streak} • ×${mult}` : 'STREAK 0'
    );
    const uniqueCount = Object.keys(this.save.relicCounts).length;
    this.hudRelicText.setText(`RELICS ${uniqueCount}/${RELICS.length}`);
  }

  private redrawCaseFrame(): void {
    const g = this.caseGfx;
    const w = this.caseWidth;
    const h = this.caseHeight;
    const v = this.currentPuzzle.velvet;
    g.clear();

    // Drop shadow
    g.fillStyle(0x090503, 0.65);
    g.fillRoundedRect(-w / 2 + 8, -h / 2 + 10, w, h, 16);

    // Mahogany outer cabinet
    g.fillStyle(0x3a1c13, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
    g.lineStyle(4, v.trimTint, 1);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);

    // Inner recessed brass bevel
    g.lineStyle(2, 0x6f4b1a, 0.9);
    g.strokeRoundedRect(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 10);

    // Equation plaque at top
    const eqH = Math.min(82, h * 0.22);
    g.fillStyle(0x1f0f0a, 0.96);
    g.fillRoundedRect(-w / 2 + 16, -h / 2 + 14, w - 32, eqH, 8);
    g.lineStyle(2, v.trimTint, 0.85);
    g.strokeRoundedRect(-w / 2 + 16, -h / 2 + 14, w - 32, eqH, 8);

    // Velvet interior display cavity
    const velTop = -h / 2 + 14 + eqH + 10;
    const velH = h - (eqH + 68);
    g.fillStyle(v.velvetDark, 1);
    g.fillRoundedRect(-w / 2 + 18, velTop, w - 36, velH, 10);
    g.fillStyle(v.velvetLight, 0.55);
    g.fillRoundedRect(-w / 2 + 26, velTop + 8, w - 52, velH - 16, 8);
    g.lineStyle(2, v.trimTint, 0.7);
    g.strokeRoundedRect(-w / 2 + 18, velTop, w - 36, velH, 10);

    // Subtle glass sheen diagonal stripe
    g.fillStyle(0xffffff, 0.045);
    g.beginPath();
    g.moveTo(-w / 2 + 30, velTop + 4);
    g.lineTo(-w / 2 + 115, velTop + 4);
    g.lineTo(-w / 2 + 45, velTop + velH - 4);
    g.lineTo(-w / 2 + 22, velTop + velH - 4);
    g.closePath();
    g.fillPath();

    // Bottom brass summary bar
    const sumY = velTop + velH + 8;
    const sumH = h / 2 - sumY - 10;
    g.fillStyle(0x21110b, 0.94);
    g.fillRoundedRect(-w / 2 + 18, sumY, w - 36, Math.max(28, sumH), 7);
    g.lineStyle(1.5, v.trimTint, 0.75);
    g.strokeRoundedRect(-w / 2 + 18, sumY, w - 36, Math.max(28, sumH), 7);

    // Corner brass rivets
    const rivets = [
      [-w / 2 + 11, -h / 2 + 11],
      [w / 2 - 11, -h / 2 + 11],
      [-w / 2 + 11, h / 2 - 11],
      [w / 2 - 11, h / 2 - 11],
    ];
    g.fillStyle(0xf2cb70, 1);
    for (const [rx, ry] of rivets) {
      g.fillCircle(rx, ry, 3.5);
    }

    // Store array area bounds (in caseContainer local coordinates)
    this.arrayAreaX = 0;
    this.arrayAreaY = velTop + 26;
    this.arrayAreaW = w - 52;
    this.arrayAreaH = Math.max(80, velH - 34);

    // Position text inside case
    this.equationTitleText.setPosition(0, -h / 2 + 14 + eqH * 0.24);
    this.equationMainText.setPosition(0, -h / 2 + 14 + eqH * 0.66);
    this.arrayColsHeaderText.setPosition(0, velTop + 14);
    this.arraySummaryText.setPosition(0, sumY + Math.max(28, sumH) / 2);

    // Redraw 4 steel lock bolts
    const boltY1 = velTop + velH * 0.28;
    const boltY2 = velTop + velH * 0.72;
    const boltCoords = [
      { x: -w / 2 - 6, y: boltY1, left: true },
      { x: -w / 2 - 6, y: boltY2, left: true },
      { x: w / 2 + 6, y: boltY1, left: false },
      { x: w / 2 + 6, y: boltY2, left: false },
    ];
    for (let i = 0; i < 4; i++) {
      const b = this.bolts[i];
      const info = boltCoords[i];
      b.clear();
      b.fillStyle(0x7c8791, 1);
      b.fillRoundedRect(-14, -9, 28, 18, 4);
      b.fillStyle(0xb9c5cf, 0.85);
      b.fillRect(-11, -6, 22, 5);
      b.lineStyle(2, 0x2d3338, 1);
      b.strokeRoundedRect(-14, -9, 28, 18, 4);
      this.boltHomeX[i] = info.x;
      b.setPosition(info.x, info.y);
    }

    // Lockout banner background
    const lbW = Math.min(w - 60, 290);
    const lbH = 44;
    this.lockoutBannerBg.clear();
    this.lockoutBannerBg.fillStyle(0x6b0d14, 0.96);
    this.lockoutBannerBg.fillRoundedRect(-lbW / 2, velTop + velH / 2 - lbH / 2, lbW, lbH, 10);
    this.lockoutBannerBg.lineStyle(2.5, 0xff6b6b, 1);
    this.lockoutBannerBg.strokeRoundedRect(-lbW / 2, velTop + velH / 2 - lbH / 2, lbW, lbH, 10);
    this.lockoutBannerText.setPosition(0, velTop + velH / 2);

    this.drawWarningLamp();
  }

  private drawWarningLamp(): void {
    const g = this.warningLampGfx;
    g.clear();
    const lampY = -this.caseHeight / 2 - 6;
    const active = this.lockoutRemaining > 0 || this.warningFlashAlpha > 0.05;
    const pulse = active ? 0.65 + 0.35 * Math.sin(this.elapsedTime * 14) : 0;

    // Brass lamp housing
    g.fillStyle(0x8e6220, 1);
    g.fillRoundedRect(-18, lampY - 5, 36, 12, 4);

    // Outer crimson glow when flashing
    if (active) {
      g.fillStyle(0xff2b2b, 0.32 * pulse + 0.25 * this.warningFlashAlpha);
      g.fillCircle(0, lampY - 8, 28);
      g.fillStyle(0xff4242, 0.55 * pulse + 0.35 * this.warningFlashAlpha);
      g.fillCircle(0, lampY - 8, 16);
    }

    // Glass dome
    g.fillStyle(active ? 0xff3b3b : 0x521818, 1);
    g.fillCircle(0, lampY - 7, 10);
    g.lineStyle(2, 0xd8a84e, 1);
    g.strokeCircle(0, lampY - 7, 10);

    // Specular dot
    g.fillStyle(0xffffff, active ? 0.85 : 0.3);
    g.fillCircle(-3, lampY - 10, 3);
  }

  private drawUnlockButton(locked: boolean): void {
    const g = this.unlockBtnBg;
    const bw = 224;
    const bh = 50;
    g.clear();
    if (locked) {
      g.fillStyle(0x5d191b, 1);
      g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      g.lineStyle(2, 0xe86b6b, 1);
      g.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
    } else {
      g.fillStyle(0xdca43c, 1);
      g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      g.fillStyle(0xf8db8e, 0.5);
      g.fillRoundedRect(-bw / 2 + 3, -bh / 2 + 3, bw - 6, bh * 0.44, 8);
      g.lineStyle(2.5, 0xfff1be, 1);
      g.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
    }
  }

  private layout(w: number, h: number): void {
    // 1. Background cover
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);

    this.bgVignette.clear();
    this.bgVignette.fillStyle(0x0c0705, 0.32);
    this.bgVignette.fillRect(0, 0, w, h);

    // 2. Top HUD Bar (clear of top-left host Play menu on compact/mobile screens)
    const isCompact = w < 900 || h < 480;
    const hudH = isCompact ? 46 : 54;
    const hudLeftSafe = isCompact ? 56 : 18;
    const hudRightSafe = 16;

    this.hudBgGfx.clear();
    this.hudBgGfx.fillStyle(0x1b0e09, 0.9);
    this.hudBgGfx.fillRect(0, 0, w, hudH);
    this.hudBgGfx.lineStyle(2, 0xc7963e, 0.85);
    this.hudBgGfx.lineBetween(0, hudH, w, hudH);

    const hudY = hudH / 2;
    const hudFont = isCompact ? '13px' : '16px';
    this.hudCaseText.setFontSize(hudFont);
    this.hudScoreText.setFontSize(hudFont);
    this.hudStreakText.setFontSize(hudFont);
    this.hudRelicText.setFontSize(hudFont);

    const muteW = isCompact ? 68 : 78;
    const galW = isCompact ? 84 : 98;
    const btnH = isCompact ? 32 : 36;

    const muteX = w - hudRightSafe - muteW / 2;
    const galX = muteX - muteW / 2 - 10 - galW / 2;

    this.muteBtnContainer.setPosition(muteX, hudY);
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(0x3a2016, 1);
    this.muteBtnBg.fillRoundedRect(-muteW / 2, -btnH / 2, muteW, btnH, 7);
    this.muteBtnBg.lineStyle(1.5, 0xc7963e, 0.9);
    this.muteBtnBg.strokeRoundedRect(-muteW / 2, -btnH / 2, muteW, btnH, 7);

    this.galleryBtnContainer.setPosition(galX, hudY);
    this.galleryBtnBg.clear();
    this.galleryBtnBg.fillStyle(0xe2ad46, 1);
    this.galleryBtnBg.fillRoundedRect(-galW / 2, -btnH / 2, galW, btnH, 7);
    this.galleryBtnBg.lineStyle(1.5, 0xfff0be, 1);
    this.galleryBtnBg.strokeRoundedRect(-galW / 2, -btnH / 2, galW, btnH, 7);

    // Distribute left/center HUD counters cleanly without colliding with buttons
    const statsRight = galX - galW / 2 - 14;
    const statsSpan = Math.max(240, statsRight - hudLeftSafe);
    this.hudCaseText.setPosition(hudLeftSafe, hudY);
    this.hudScoreText.setPosition(hudLeftSafe + statsSpan * 0.26, hudY);
    this.hudStreakText.setPosition(hudLeftSafe + statsSpan * 0.51, hudY);
    this.hudRelicText.setPosition(hudLeftSafe + statsSpan * 0.78, hudY);

    // 3. Stage geometry (Landscape vs Portrait)
    const stageTop = hudH + 14;
    const stageH = h - stageTop - 12;
    const isPortrait = h > w * 1.05;

    if (!isPortrait) {
      // Landscape 3-column museum layout: Conservator | Velvet Case | Brass Dial
      const showConservator = w >= 660;
      const leftMargin = showConservator ? Math.min(w * 0.17, 195) : 14;
      const rightPanelW = Math.min(Math.max(w * 0.3, 245), 340);
      const centerW = Math.min(Math.max(w - leftMargin - rightPanelW - 36, 280), 560);

      this.caseWidth = centerW;
      this.caseHeight = Math.min(stageH - 12, 495);

      const caseX = leftMargin + centerW / 2 + 8;
      const caseY = stageTop + stageH / 2 + 4;
      this.caseContainer.setPosition(caseX, caseY);

      // Conservator standing on the left facing the display case
      this.conservator.setVisible(showConservator);
      if (showConservator) {
        const consH = Math.min(stageH * 0.78, 360);
        this.conservator.setScale(consH / 512);
        this.conservatorBaseX = leftMargin * 0.52;
        this.conservatorBaseY = h - 14;
        this.conservator.setPosition(this.conservatorBaseX, this.conservatorBaseY);
      }

      // Dial & controls on right
      const dialX = Math.min(w - rightPanelW / 2 - 12, caseX + centerW / 2 + rightPanelW / 2 + 18);
      const dialR = Math.min(rightPanelW * 0.35, stageH * (isCompact ? 0.255 : 0.28), 118);
      this.dialRadius = Math.max(62, dialR);
      const dialY = isCompact
        ? stageTop + this.dialRadius + 24
        : stageTop + stageH * 0.39;
      this.dialCenterX = dialX;
      this.dialCenterY = dialY;
      this.dialContainer.setPosition(dialX, dialY);
    } else {
      // Portrait stacked layout
      this.conservator.setVisible(false);
      this.caseWidth = Math.min(w - 28, 440);
      this.caseHeight = Math.min(stageH * 0.52, 390);
      this.caseContainer.setPosition(w / 2, stageTop + this.caseHeight / 2 + 8);

      const lowerTop = stageTop + this.caseHeight + 20;
      const lowerH = h - lowerTop - 12;
      this.dialRadius = Math.max(62, Math.min(w * 0.26, lowerH * 0.28, 100));
      this.dialCenterX = w / 2;
      this.dialCenterY = lowerTop + this.dialRadius + 16;
      this.dialContainer.setPosition(this.dialCenterX, this.dialCenterY);
    }

    // 4. Scale & draw Dial components
    const gearDisplayDiameter = this.dialRadius * 1.92;
    this.dialGearSprite.setScale(gearDisplayDiameter / 360);
    this.dialHitZone.setSize(this.dialRadius * 2.3, this.dialRadius * 2.3);

    this.dialBezelGfx.clear();
    this.dialBezelGfx.fillStyle(0x160c08, 0.85);
    this.dialBezelGfx.fillCircle(0, 0, this.dialRadius + 24);
    this.dialBezelGfx.lineStyle(3, 0xd4a146, 0.95);
    this.dialBezelGfx.strokeCircle(0, 0, this.dialRadius + 24);
    this.dialBezelGfx.lineStyle(1.5, 0x6f4a19, 0.9);
    this.dialBezelGfx.strokeCircle(0, 0, this.dialRadius + 18);

    // Center badge
    const badgeR = Math.max(24, this.dialRadius * 0.28);
    this.dialCenterBadgeBg.clear();
    this.dialCenterBadgeBg.fillStyle(0x28140b, 0.96);
    this.dialCenterBadgeBg.fillCircle(0, 0, badgeR);
    this.dialCenterBadgeBg.lineStyle(2.5, 0xf2c86c, 1);
    this.dialCenterBadgeBg.strokeCircle(0, 0, badgeR);
    this.dialCenterNumText.setFontSize(`${Math.round(badgeR * 1.15)}px`);

    // Top golden indicator arrow
    this.dialPointerGfx.clear();
    const py = -(this.dialRadius + 22);
    this.dialPointerGfx.fillStyle(0xffe184, 1);
    this.dialPointerGfx.fillTriangle(0, py + 15, -9, py - 5, 9, py - 5);
    this.dialPointerGfx.lineStyle(2, 0x3b2009, 1);
    this.dialPointerGfx.strokeTriangle(0, py + 15, -9, py - 5, 9, py - 5);

    // Position 12 medallions clockwise starting at 12 o'clock
    const numRingR = this.dialRadius + 4;
    const medR = Math.max(12.5, Math.min(17, this.dialRadius * 0.155));
    for (let i = 0; i < this.dialNumberButtons.length; i++) {
      const angle = -Math.PI / 2 + (i * Math.PI * 2) / 12;
      const nx = Math.cos(angle) * numRingR;
      const ny = Math.sin(angle) * numRingR;
      const item = this.dialNumberButtons[i];
      item.bg.setPosition(nx, ny).setRadius(medR);
      item.label.setPosition(nx, ny).setFontSize(`${Math.round(medR * 0.92)}px`);
    }

    // Stepper row below dial
    const stepperY = this.dialRadius + (isCompact ? 46 : 52);
    const stepSpread = Math.max(82, this.dialRadius * 0.85);
    this.minusBtnContainer.setPosition(-stepSpread, stepperY);
    this.plusBtnContainer.setPosition(stepSpread, stepperY);
    this.dialValueLabel.setFontSize(isCompact ? '14px' : '16px').setPosition(0, stepperY);

    for (const bg of [this.minusBtnBg, this.plusBtnBg]) {
      bg.clear();
      bg.fillStyle(0xe5b24a, 1);
      bg.fillRoundedRect(-22, -20, 44, 40, 8);
      bg.lineStyle(2, 0xfff0be, 1);
      bg.strokeRoundedRect(-22, -20, 44, 40, 8);
    }

    // Unlock button below stepper (clamped safely inside viewport)
    const maxUnlockLocalY = h - this.dialCenterY - 32;
    const unlockY = Math.min(stepperY + (isCompact ? 48 : 54), maxUnlockLocalY);
    this.unlockBtnContainer.setPosition(0, unlockY);
    this.drawUnlockButton(this.lockoutRemaining > 0);

    // Mystery overlay centered
    this.mysteryOverlayContainer.setPosition(w / 2, h / 2);
    this.mysteryDoorSprite.setPosition(0, -10);
    this.mysteryBannerText.setPosition(0, -Math.min(h * 0.34, 195));
    this.mysterySubText.setPosition(0, Math.min(h * 0.34, 195));

    // Equation font scaling
    const eqFontSize = Math.max(24, Math.min(38, Math.floor(this.caseWidth * 0.082)));
    this.equationMainText.setFontSize(`${eqFontSize}px`);

    if (this.currentPuzzle) {
      this.redrawCaseFrame();
      this.rebuildVisualArray();
      this.refreshDialVisuals();
      this.refreshEquationAndSummary();
    }
  }

  public stepSimulation(dt: number): void {
    this.elapsedTime += dt;

    // 1. Float dust motes
    const w = this.scale.width;
    const h = this.scale.height;
    for (const m of this.dustMotes) {
      m.sprite.x += m.vx * dt;
      m.sprite.y += m.vy * dt;
      m.sprite.alpha = 0.22 + 0.25 * (0.5 + 0.5 * Math.sin(this.elapsedTime * 1.6 + m.phase));
      if (m.sprite.y < 30) {
        m.sprite.y = h - 10;
        m.sprite.x = Phaser.Math.Between(30, Math.max(60, w - 30));
      }
      if (m.sprite.x < 10) m.sprite.x = w - 10;
      if (m.sprite.x > w - 10) m.sprite.x = 10;
    }

    // 2. Smooth dial rotation toward target angle
    let angleDiff = this.dialTargetAngle - this.dialCurrentAngle;
    while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
    while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
    this.dialCurrentAngle += angleDiff * Math.min(1, dt * 16);
    this.dialGearSprite.setRotation(this.dialCurrentAngle);

    // 3. Row-by-row live array expansion when jumping multiple rows
    if (this.displayedRows < this.dialValue) {
      this.rowAnimTimer -= dt;
      if (this.rowAnimTimer <= 0) {
        this.displayedRows += 1;
        this.rowAnimTimer = 0.06;
        this.rebuildVisualArray(true);
      }
    }

    // 4. 3-second lockout timer & red warning light decay
    if (this.lockoutRemaining > 0) {
      this.lockoutRemaining = Math.max(0, this.lockoutRemaining - dt);
      this.updateLockoutVisuals();
    } else if (this.warningFlashAlpha > 0) {
      this.warningFlashAlpha = Math.max(0, this.warningFlashAlpha - dt * 2.5);
      this.drawWarningLamp();
    }

    // 5. Conservator gentle idle & reaction animation
    if (this.conservator.visible) {
      let offsetY = Math.sin(this.elapsedTime * 2.2) * 3;
      let rot = 0;
      if (this.conservatorReactTimer > 0) {
        this.conservatorReactTimer = Math.max(0, this.conservatorReactTimer - dt);
        if (this.conservatorReactType === 'celebrate') {
          offsetY = -Math.abs(Math.sin(this.elapsedTime * 11)) * 18;
          rot = Math.sin(this.elapsedTime * 14) * 0.05;
        } else if (this.conservatorReactType === 'inspect') {
          rot = 0.045;
        } else if (this.conservatorReactType === 'startled') {
          rot = -0.06 * Math.sin(this.elapsedTime * 28);
        }
      }
      this.conservator.setPosition(this.conservatorBaseX, this.conservatorBaseY + offsetY);
      this.conservator.setRotation(rot);
    }

    // 6. Relic glow rotation
    if (this.relicGlow.visible) {
      this.relicGlow.rotation += dt * 0.8;
    }

    // 7. Hardware gamepad polling
    this.pollGamepad(dt);
  }

  private pollGamepad(dt: number): void {
    if (!this.canInteract()) return;
    if (this.gpCooldown > 0) this.gpCooldown = Math.max(0, this.gpCooldown - dt);
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads && pads[0];
    if (!pad) return;

    const axisX = pad.axes[0] || 0;
    const dpadRight = pad.buttons[15]?.pressed;
    const dpadLeft = pad.buttons[14]?.pressed;
    const dpadUp = pad.buttons[12]?.pressed;
    const dpadDown = pad.buttons[13]?.pressed;

    if (this.gpCooldown <= 0) {
      if (axisX > 0.5 || dpadRight || dpadUp) {
        this.stepDial(1);
        this.gpCooldown = 0.18;
      } else if (axisX < -0.5 || dpadLeft || dpadDown) {
        this.stepDial(-1);
        this.gpCooldown = 0.18;
      }
    }

    const submitPressed = Boolean(pad.buttons[0]?.pressed);
    if (submitPressed && !this.gpSubmitHeld) {
      this.submitGuess();
    }
    this.gpSubmitHeld = submitPressed;
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public getStateSnapshot(): GameStateSnapshot {
    const uniqueRelics = Object.keys(this.save.relicCounts).length;
    const totalRelics = Object.values(this.save.relicCounts).reduce((a, b) => a + b, 0);
    return {
      screen: this.screenMode,
      score: this.score,
      bestScore: this.save.bestScore,
      lives: 3,
      caseNumber: this.caseNumber,
      streak: this.streak,
      multiplier: this.getMultiplier(),
      dialValue: this.dialValue,
      lockoutRemaining: Number(this.lockoutRemaining.toFixed(2)),
      isMystery: this.currentPuzzle ? this.currentPuzzle.isMystery : false,
      relicsCollected: totalRelics,
      uniqueRelics,
      equation: this.currentPuzzle ? formatEquation(this.currentPuzzle, '?') : '',
      targetAnswer: this.currentPuzzle ? this.currentPuzzle.unknownAnswer : 0,
      knownFactor: this.currentPuzzle ? this.currentPuzzle.knownFactor : 0,
      targetTotal: this.currentPuzzle ? this.currentPuzzle.targetTotal : 0,
      player: {
        x: Math.round(this.conservator?.x ?? 0),
        y: Math.round(this.conservator?.y ?? 0),
      },
    };
  }
}
