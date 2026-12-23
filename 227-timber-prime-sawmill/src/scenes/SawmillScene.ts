import Phaser from 'phaser';
import { sawmillAudio } from '../audio/sawmillAudio';
import {
  generateFactorOptions,
  getShiftConfig,
  isKnottyNumber,
  isPrime,
  primeFactorization,
} from '../math/factorEngine';
import { getSaveData, recordProgress } from '../storage';
import type { FactorPairOption, LogNode, ShiftConfig } from '../types';

interface LogVisual {
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  subBadge: Phaser.GameObjects.Text;
  glowRing: Phaser.GameObjects.Graphics;
}

interface LayoutMetrics {
  w: number;
  h: number;
  compact: boolean;
  hudH: number;
  footerH: number;
  deckY: number;
  conveyorX: number;
  conveyorW: number;
  gantryX: number;
  gantryY: number;
  gantryScale: number;
  leverX: number;
  leverY: number;
  leverScale: number;
  binX: number;
  binY: number;
  binScale: number;
  treeTopY: number;
  treeBottomY: number;
  treeLeftX: number;
  treeRightX: number;
}

export class SawmillScene extends Phaser.Scene {
  // Core state
  private score = 0;
  private lives = 3;
  private readonly maxLives = 3;
  private combo = 0;
  private multiplier = 1;
  private shiftNumber = 1;
  private shiftConfig: ShiftConfig = getShiftConfig(1);
  private logIndex = 0;
  private treesCompleted = 0;
  private primesCollectedInShift = 0;
  private jammed = false;
  private gameOver = false;
  private transitioningTree = false;
  private helpOpen = false;
  private conveyorSpeed = 1.0;
  private conveyorOffset = 0;
  private isCoarsePointer = false;

  // Factor tree data
  private nodes: Map<number, LogNode> = new Map();
  private rootNodeId: number | null = null;
  private nextNodeId = 1;
  private activeGantryNodeId: number | null = null;
  private activeOptions: FactorPairOption[] = [];

  // Visuals
  private L!: LayoutMetrics;
  private bg!: Phaser.GameObjects.Image;
  private workbenchBg!: Phaser.GameObjects.Graphics;
  private conveyorGfx!: Phaser.GameObjects.Graphics;
  private nextQueueText!: Phaser.GameObjects.Text;
  private nextLogPreview!: Phaser.GameObjects.Container;
  private nextLogPreviewImg!: Phaser.GameObjects.Image;
  private nextLogPreviewTxt!: Phaser.GameObjects.Text;
  private gantryTag!: Phaser.GameObjects.Text;
  private leverTag!: Phaser.GameObjects.Text;
  private binTag!: Phaser.GameObjects.Text;
  private bladeL!: Phaser.GameObjects.Image;
  private bladeR!: Phaser.GameObjects.Image;
  private gantryImg!: Phaser.GameObjects.Image;
  private gantryDropHighlight!: Phaser.GameObjects.Graphics;
  private gantryLogPreview!: Phaser.GameObjects.Container;
  private gantryLogImg!: Phaser.GameObjects.Image;
  private gantryLogText!: Phaser.GameObjects.Text;
  private leverImg!: Phaser.GameObjects.Image;
  private leverPrompt!: Phaser.GameObjects.Container;
  private leverPromptBg!: Phaser.GameObjects.Graphics;
  private leverPromptText!: Phaser.GameObjects.Text;
  private binImg!: Phaser.GameObjects.Image;
  private binHighlight!: Phaser.GameObjects.Graphics;
  private binCountText!: Phaser.GameObjects.Text;

  // Tree rendering
  private branchGfx!: Phaser.GameObjects.Graphics;
  private nodeVisuals: Map<number, LogVisual> = new Map();
  private draggingNodeId: number | null = null;
  private dragStartPos = { x: 0, y: 0 };
  private dragMoved = false;

  // HUD
  private hudBg!: Phaser.GameObjects.Graphics;
  private scoreText!: Phaser.GameObjects.Text;
  private comboText!: Phaser.GameObjects.Text;
  private shiftText!: Phaser.GameObjects.Text;
  private shiftBarGfx!: Phaser.GameObjects.Graphics;
  private lifeIcons: Phaser.GameObjects.Image[] = [];
  private helpBtn!: Phaser.GameObjects.Container;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteLabel!: Phaser.GameObjects.Text;

  // Footer status
  private footerBg!: Phaser.GameObjects.Graphics;
  private footerText!: Phaser.GameObjects.Text;

  // Factor selector modal
  private selectorContainer!: Phaser.GameObjects.Container;
  private selectorVisible = false;

  // Floating toast / celebration
  private bannerContainer!: Phaser.GameObjects.Container;
  private bannerBg!: Phaser.GameObjects.Graphics;
  private bannerTitle!: Phaser.GameObjects.Text;
  private bannerSub!: Phaser.GameObjects.Text;

  // Help & GameOver overlays
  private helpModal!: Phaser.GameObjects.Container;
  private gameOverModal!: Phaser.GameObjects.Container;

  // Particles
  private sawdustEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private sparkEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private steamEmitter!: Phaser.GameObjects.Particles.ParticleEmitter;
  private jamSteamTimer = 0;

  // Gamepad edge detection
  private prevPadButtons: boolean[] = [];

  constructor() {
    super({ key: 'SawmillScene' });
  }

  public init(): void {
    this.score = 0;
    this.lives = this.maxLives;
    this.combo = 0;
    this.multiplier = 1;
    this.shiftNumber = 1;
    this.shiftConfig = getShiftConfig(1);
    this.logIndex = 0;
    this.treesCompleted = 0;
    this.primesCollectedInShift = 0;
    this.jammed = false;
    this.gameOver = false;
    this.transitioningTree = false;
    this.helpOpen = false;
    this.conveyorSpeed = 1.0;
    this.conveyorOffset = 0;
    this.nodes.clear();
    this.nodeVisuals.clear();
    this.rootNodeId = null;
    this.nextNodeId = 1;
    this.activeGantryNodeId = null;
    this.activeOptions = [];
    this.draggingNodeId = null;
    this.selectorVisible = false;
    this.lifeIcons = [];
    this.prevPadButtons = [];
    this.isCoarsePointer =
      typeof window !== 'undefined' &&
      typeof window.matchMedia === 'function' &&
      window.matchMedia('(pointer: coarse)').matches;
  }

  public create(): void {
    this.L = this.computeLayout(this.scale.width, this.scale.height);

    // Background
    this.bg = this.add.image(0, 0, 'sawmill_bg').setDepth(0);

    // Workbench mat for the Factor Tree
    this.workbenchBg = this.add.graphics().setDepth(2);

    // Conveyor belt graphics & next preview
    this.conveyorGfx = this.add.graphics().setDepth(3);
    this.nextQueueText = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        color: '#ffdf9e',
        stroke: '#241208',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(5);

    this.nextLogPreview = this.add.container(0, 0).setDepth(5);
    this.nextLogPreviewImg = this.add.image(0, 0, 'log_composite').setScale(0.18);
    this.nextLogPreviewTxt = this.add
      .text(-6, 5, '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#fff6df',
        stroke: '#241208',
        strokeThickness: 4,
        padding: { x: 4, y: 2 },
      })
      .setOrigin(0.5);
    this.nextLogPreview.add([this.nextLogPreviewImg, this.nextLogPreviewTxt]);

    const tagStyle: Phaser.Types.GameObjects.Text.TextStyle = {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '12px',
      color: '#f5dfc0',
      backgroundColor: '#241309cc',
      padding: { x: 6, y: 2 },
    };
    this.gantryTag = this.add.text(0, 0, 'TWIN-BLADE SAW', tagStyle).setOrigin(0.5).setDepth(9);
    this.leverTag = this.add.text(0, 0, 'STEAM LEVER', tagStyle).setOrigin(0.5).setDepth(9);
    this.binTag = this.add.text(0, 0, 'PRIME BIN', tagStyle).setOrigin(0.5).setDepth(9);

    // Twin-Blade Splitter Gantry
    this.bladeL = this.add.image(0, 0, 'sawblade').setDepth(4);
    this.bladeR = this.add.image(0, 0, 'sawblade').setDepth(4);
    this.gantryImg = this.add.image(0, 0, 'gantry_splitter').setDepth(6);
    this.gantryDropHighlight = this.add.graphics().setDepth(7);

    // Active log shown inside gantry slot
    this.gantryLogPreview = this.add.container(0, 0).setDepth(8).setVisible(false);
    this.gantryLogImg = this.add.image(0, 0, 'log_composite').setScale(0.24);
    this.gantryLogText = this.add
      .text(-10, 0, '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '30px',
        color: '#fff6df',
        stroke: '#261207',
        strokeThickness: 6,
      })
      .setOrigin(0.5);
    this.gantryLogPreview.add([this.gantryLogImg, this.gantryLogText]);

    // Steam-Vent Reset Lever
    this.leverImg = this.add
      .image(0, 0, 'reset_lever')
      .setDepth(6)
      .setInteractive({ useHandCursor: true });
    this.leverImg.on('pointerdown', () => {
      sawmillAudio.unlockAndStart();
      if (this.jammed && !this.gameOver) {
        this.pullResetLever();
      } else {
        // Play a playful steam puff when pulled while unjammed
        this.playSteamPuff();
      }
    });

    this.leverPrompt = this.add.container(0, 0).setDepth(16).setVisible(false);
    this.leverPromptBg = this.add.graphics();
    this.leverPromptBg.fillStyle(0xc92a2a, 0.96);
    this.leverPromptBg.fillRoundedRect(-76, -20, 152, 40, 10);
    this.leverPromptBg.lineStyle(3, 0xffd43b, 1);
    this.leverPromptBg.strokeRoundedRect(-76, -20, 152, 40, 10);
    this.leverPromptText = this.add
      .text(0, 0, 'PULL LEVER!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#ffffff',
        stroke: '#4a0c0c',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.leverPrompt.add([this.leverPromptBg, this.leverPromptText]);
    this.tweens.add({
      targets: this.leverPrompt,
      scaleX: 1.08,
      scaleY: 1.08,
      duration: 380,
      yoyo: true,
      repeat: -1,
      ease: 'Sine.easeInOut',
    });

    // Prime Collection Bin
    this.binImg = this.add.image(0, 0, 'prime_bin').setDepth(6);
    this.binHighlight = this.add.graphics().setDepth(7);
    this.binCountText = this.add
      .text(0, 0, '0', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '22px',
        color: '#b8ffd6',
        stroke: '#0d3620',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(8);

    // Factor Tree Branch Lines
    this.branchGfx = this.add.graphics().setDepth(9);

    // Particles
    this.sawdustEmitter = this.add
      .particles(0, 0, 'sawdust_p', {
        speed: { min: 65, max: 230 },
        angle: { min: 0, max: 360 },
        scale: { start: 1.0, end: 0.15 },
        alpha: { start: 0.95, end: 0 },
        gravityY: 260,
        rotate: { min: 0, max: 360 },
        lifespan: { min: 450, max: 900 },
        emitting: false,
      })
      .setDepth(22);

    this.sparkEmitter = this.add
      .particles(0, 0, 'spark_p', {
        speed: { min: 90, max: 280 },
        angle: { min: 0, max: 360 },
        scale: { start: 1.1, end: 0.1 },
        alpha: { start: 1, end: 0 },
        gravityY: 160,
        lifespan: { min: 350, max: 750 },
        emitting: false,
      })
      .setDepth(23);

    this.steamEmitter = this.add
      .particles(0, 0, 'steam_p', {
        speedX: { min: -55, max: 55 },
        speedY: { min: -160, max: -65 },
        scale: { start: 0.5, end: 1.75 },
        alpha: { start: 0.78, end: 0 },
        lifespan: { min: 550, max: 950 },
        emitting: false,
      })
      .setDepth(24);

    // HUD & Footer
    this.buildHUD();
    this.buildFooter();
    this.buildBanner();
    this.buildSelectorContainer();
    this.buildHelpModal();
    this.buildGameOverModal();

    // Pointer drag handlers
    this.input.on('pointermove', this.onPointerMove, this);
    this.input.on('pointerup', this.onPointerUp, this);

    // Keyboard shortcuts
    const onKeyDown = (ev: KeyboardEvent) => {
      if (this.gameOver) {
        if (ev.code === 'Enter' || ev.code === 'Space') {
          this.scene.restart();
        }
        return;
      }
      if (ev.code === 'KeyM') {
        this.handleMuteToggle();
        return;
      }
      if (ev.code === 'KeyH' || ev.code === 'Escape') {
        if (this.helpOpen) {
          this.toggleHelp(false);
        } else if (this.selectorVisible && ev.code === 'Escape') {
          this.cancelGantrySelection();
        }
        return;
      }
      if (this.jammed && (ev.code === 'Space' || ev.code === 'KeyR' || ev.code === 'Enter')) {
        this.pullResetLever();
        return;
      }
      if (this.selectorVisible && !this.jammed) {
        if (ev.code === 'Digit1') this.chooseFactorOption(0);
        else if (ev.code === 'Digit2') this.chooseFactorOption(1);
        else if (ev.code === 'Digit3') this.chooseFactorOption(2);
        else if (ev.code === 'Digit4') this.chooseFactorOption(3);
      }
    };
    this.input.keyboard?.on('keydown', onKeyDown);

    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.L = this.computeLayout(gameSize.width, gameSize.height);
      this.applyLayout();
      this.layoutAndDrawTree();
      if (this.selectorVisible) this.rebuildFactorSelectorUI();
    };
    this.scale.on('resize', onResize);

    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
      this.input.off('pointermove', this.onPointerMove, this);
      this.input.off('pointerup', this.onPointerUp, this);
      this.input.keyboard?.off('keydown', onKeyDown);
    });

    this.applyLayout();
    this.spawnCurrentLog(false);
    this.updateHUD();
    this.registerGameHandle();
  }

  private computeLayout(w: number, h: number): LayoutMetrics {
    const compact = h < 480 || w < 720;
    const hudH = compact ? 44 : 56;
    const footerH = compact ? 30 : 36;
    const deckH = Math.max(96, Math.min(180, (h - hudH - footerH) * 0.31));
    const deckY = hudH + deckH * 0.54;

    const gantryScale = Math.min(deckH / 340, w / 2100) * 0.92;
    const leverScale = gantryScale * 0.72;
    const binScale = gantryScale * 0.88;

    return {
      w,
      h,
      compact,
      hudH,
      footerH,
      deckY,
      conveyorX: w * 0.14,
      conveyorW: w * 0.25,
      gantryX: w * 0.48,
      gantryY: deckY,
      gantryScale: Math.max(0.24, Math.min(0.46, gantryScale)),
      leverX: w * 0.68,
      leverY: deckY + 6,
      leverScale: Math.max(0.18, Math.min(0.36, leverScale)),
      binX: w * 0.87,
      binY: deckY + 4,
      binScale: Math.max(0.22, Math.min(0.42, binScale)),
      treeTopY: hudH + deckH + (compact ? 12 : 18),
      treeBottomY: h - footerH - (compact ? 10 : 14),
      treeLeftX: Math.max(24, w * 0.05),
      treeRightX: Math.min(w - 24, w * 0.95),
    };
  }

  private buildHUD(): void {
    this.hudBg = this.add.graphics().setDepth(30);

    this.scoreText = this.add
      .text(0, 0, 'SCORE 0', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '22px',
        color: '#ffdf9e',
        stroke: '#241208',
        strokeThickness: 5,
      })
      .setOrigin(0, 0.5)
      .setDepth(31);

    this.comboText = this.add
      .text(0, 0, 'x1', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#80f5b5',
        stroke: '#0e3620',
        strokeThickness: 5,
      })
      .setOrigin(0, 0.5)
      .setDepth(31);

    this.shiftText = this.add
      .text(0, 0, 'SHIFT 1 • LOG 1/5', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#f5e4ca',
        stroke: '#1e1008',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(31);

    this.shiftBarGfx = this.add.graphics().setDepth(31);

    for (let i = 0; i < this.maxLives; i++) {
      const icon = this.add.image(0, 0, 'sawblade').setDepth(31);
      this.lifeIcons.push(icon);
    }

    // Help button (44x44 tap target)
    this.helpBtn = this.createHudButton('?', () => {
      sawmillAudio.unlockAndStart();
      sawmillAudio.playClick();
      this.toggleHelp(!this.helpOpen);
    });

    // Mute button (44x44 tap target)
    this.muteBtn = this.createHudButton(sawmillAudio.isMuted() ? 'OFF' : 'SFX', () => {
      this.handleMuteToggle();
    });
    this.muteLabel = this.muteBtn.getAt(1) as Phaser.GameObjects.Text;
  }

  private createHudButton(label: string, onClick: () => void): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0).setDepth(32);
    const bg = this.add.graphics();
    bg.fillStyle(0x3b2213, 0.95);
    bg.fillRoundedRect(-22, -18, 44, 36, 9);
    bg.lineStyle(2, 0xc78946, 1);
    bg.strokeRoundedRect(-22, -18, 44, 36, 9);

    const txt = this.add
      .text(0, 0, label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: label.length > 1 ? '14px' : '20px',
        color: '#ffdf9e',
      })
      .setOrigin(0.5);

    c.add([bg, txt]);
    c.setSize(44, 44);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerdown', onClick);
    return c;
  }

  private handleMuteToggle(): void {
    const muted = sawmillAudio.toggleMute();
    if (!muted) sawmillAudio.playClick();
    if (this.muteLabel) {
      this.muteLabel.setText(muted ? 'OFF' : 'SFX');
      this.muteLabel.setColor(muted ? '#ff8f8f' : '#ffdf9e');
    }
  }

  private buildFooter(): void {
    this.footerBg = this.add.graphics().setDepth(30);
    this.footerText = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '15px',
        color: '#f7e6cc',
        stroke: '#1d0f07',
        strokeThickness: 3,
      })
      .setOrigin(0.5)
      .setDepth(31);
  }

  private buildBanner(): void {
    this.bannerContainer = this.add.container(0, 0).setDepth(42).setVisible(false);
    this.bannerBg = this.add.graphics();
    this.bannerTitle = this.add
      .text(0, -11, '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '28px',
        color: '#a8ffce',
        stroke: '#0e3620',
        strokeThickness: 6,
      })
      .setOrigin(0.5);
    this.bannerSub = this.add
      .text(0, 17, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '16px',
        color: '#ffefcc',
      })
      .setOrigin(0.5);
    this.bannerContainer.add([this.bannerBg, this.bannerTitle, this.bannerSub]);
  }

  private buildSelectorContainer(): void {
    this.selectorContainer = this.add.container(0, 0).setDepth(38).setVisible(false);
  }

  private buildHelpModal(): void {
    this.helpModal = this.add.container(0, 0).setDepth(50).setVisible(false);
  }

  private toggleHelp(show: boolean): void {
    this.helpOpen = show;
    this.helpModal.removeAll(true);
    this.helpModal.setVisible(show);
    if (!show) return;

    const { w, h, compact } = this.L;
    const dimmer = this.add
      .rectangle(w / 2, h / 2, w, h, 0x0e0703, 0.72)
      .setInteractive();
    dimmer.on('pointerdown', () => this.toggleHelp(false));

    const pw = Math.min(540, w - 36);
    const ph = Math.min(310, h - 44);
    const card = this.add.graphics();
    card.fillStyle(0x2b180c, 0.98);
    card.fillRoundedRect(w / 2 - pw / 2, h / 2 - ph / 2, pw, ph, 18);
    card.lineStyle(4, 0xc78946, 1);
    card.strokeRoundedRect(w / 2 - pw / 2, h / 2 - ph / 2, pw, ph, 18);

    const title = this.add
      .text(w / 2, h / 2 - ph / 2 + 30, 'HOW TO RUN THE SAWMILL', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '22px' : '26px',
        color: '#ffdf9e',
        stroke: '#241208',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    const body = this.add
      .text(
        w / 2,
        h / 2 - 4,
        [
          '1. Drag or tap any log into the Twin-Blade Saw Gantry.',
          '2. Composite logs open 4 factor pairs — pick one that',
          '    multiplies to the log number to split the factor tree!',
          '3. Prime logs cannot be split — they spark emerald on the',
          '    sawblade and lock into the Prime Collection Bin.',
          '4. Wrong factor pairs jam the saw! Pull the red Steam Lever',
          '    to clear the jam. Clean streaks build up to a 3x score!',
        ].join('\n'),
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '13px' : '15px',
          color: '#f5e4ca',
          lineSpacing: compact ? 3 : 6,
          align: 'left',
        }
      )
      .setOrigin(0.5);

    const closeBtn = this.add.container(w / 2, h / 2 + ph / 2 - 34);
    const cBg = this.add.graphics();
    cBg.fillStyle(0x1c9658, 1);
    cBg.fillRoundedRect(-72, -20, 144, 40, 10);
    cBg.lineStyle(2, 0x6bffb3, 1);
    cBg.strokeRoundedRect(-72, -20, 144, 40, 10);
    const cTxt = this.add
      .text(0, 0, 'GOT IT!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#ffffff',
      })
      .setOrigin(0.5);
    closeBtn.add([cBg, cTxt]);
    closeBtn.setSize(144, 44);
    closeBtn.setInteractive({ useHandCursor: true });
    closeBtn.on('pointerdown', () => {
      sawmillAudio.playClick();
      this.toggleHelp(false);
    });

    this.helpModal.add([dimmer, card, title, body, closeBtn]);
  }

  private buildGameOverModal(): void {
    this.gameOverModal = this.add.container(0, 0).setDepth(55).setVisible(false);
  }

  private showGameOverModal(): void {
    this.gameOver = true;
    this.selectorContainer.setVisible(false);
    this.selectorVisible = false;
    recordProgress(this.score, this.shiftNumber, 0);
    const save = getSaveData();

    this.gameOverModal.removeAll(true);
    this.gameOverModal.setVisible(true);

    const { w, h, compact } = this.L;
    const dimmer = this.add.rectangle(w / 2, h / 2, w, h, 0x100804, 0.78).setInteractive();

    const pw = Math.min(460, w - 36);
    const ph = Math.min(300, h - 40);
    const card = this.add.graphics();
    card.fillStyle(0x2a170c, 0.98);
    card.fillRoundedRect(w / 2 - pw / 2, h / 2 - ph / 2, pw, ph, 18);
    card.lineStyle(4, 0xd94848, 1);
    card.strokeRoundedRect(w / 2 - pw / 2, h / 2 - ph / 2, pw, ph, 18);

    const title = this.add
      .text(w / 2, h / 2 - ph / 2 + 38, 'SAWS WORN OUT!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '30px' : '38px',
        color: '#ff9494',
        stroke: '#2c0b0b',
        strokeThickness: 7,
      })
      .setOrigin(0.5);

    const stats = this.add
      .text(
        w / 2,
        h / 2 - 4,
        [
          `Final Score: ${this.score}   (Best: ${save.bestScore})`,
          `Shift Reached: ${this.shiftNumber}  •  Trees Cleared: ${this.treesCompleted}`,
          `Primes Stamped: ${this.primesCollectedInShift}`,
        ].join('\n'),
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '15px' : '17px',
          color: '#f5e4ca',
          align: 'center',
          lineSpacing: 8,
        }
      )
      .setOrigin(0.5);

    const retryBtn = this.add.container(w / 2, h / 2 + ph / 2 - 42);
    const rBg = this.add.graphics();
    rBg.fillStyle(0x1c9658, 1);
    rBg.fillRoundedRect(-105, -24, 210, 48, 12);
    rBg.lineStyle(3, 0x6bffb3, 1);
    rBg.strokeRoundedRect(-105, -24, 210, 48, 12);
    const rTxt = this.add
      .text(0, 0, 'PLAY AGAIN', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '24px',
        color: '#ffffff',
        stroke: '#0e3620',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    retryBtn.add([rBg, rTxt]);
    retryBtn.setSize(210, 48);
    retryBtn.setInteractive({ useHandCursor: true });
    retryBtn.on('pointerdown', () => {
      sawmillAudio.playClick();
      this.scene.restart();
    });

    this.gameOverModal.add([dimmer, card, title, stats, retryBtn]);
    this.syncHandleState();
  }

  private applyLayout(): void {
    const { w, h, compact, hudH, footerH, gantryX, gantryY, gantryScale, leverX, leverY, leverScale, binX, binY, binScale } = this.L;

    // Background cover
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);

    // Workbench mat for factor tree
    this.workbenchBg.clear();
    const padX = Math.max(14, w * 0.025);
    const matX = padX;
    const matY = this.L.treeTopY - 8;
    const matW = w - padX * 2;
    const matH = this.L.treeBottomY - matY + 8;
    this.workbenchBg.fillStyle(0x1e1108, 0.72);
    this.workbenchBg.fillRoundedRect(matX, matY, matW, matH, 16);
    this.workbenchBg.lineStyle(3, 0x9c6635, 0.85);
    this.workbenchBg.strokeRoundedRect(matX, matY, matW, matH, 16);

    // Gantry & twin sawblades
    this.gantryImg.setPosition(gantryX, gantryY).setScale(gantryScale);
    this.bladeL.setPosition(gantryX - 42 * gantryScale, gantryY + 34 * gantryScale).setScale(gantryScale * 0.56);
    this.bladeR.setPosition(gantryX + 42 * gantryScale, gantryY + 34 * gantryScale).setScale(gantryScale * 0.56);
    this.gantryLogPreview.setPosition(gantryX, gantryY + 34 * gantryScale).setScale(Math.max(0.7, gantryScale * 2.2));

    // Reset Lever
    this.leverImg.setPosition(leverX, leverY).setScale(leverScale);
    this.leverPrompt.setPosition(leverX, leverY - 190 * leverScale - 16);

    // Prime Collection Bin
    this.binImg.setPosition(binX, binY).setScale(binScale);
    this.binCountText.setPosition(binX, binY + 132 * binScale);

    // Station nameplates positioned neatly at top edge of workbench mat
    const tagY = this.L.treeTopY - 8;
    this.gantryTag.setPosition(gantryX, tagY).setFontSize(compact ? '10px' : '12px');
    this.leverTag.setPosition(leverX, tagY).setFontSize(compact ? '10px' : '12px');
    this.binTag.setPosition(binX, tagY).setFontSize(compact ? '10px' : '12px');

    // Next queue label and mini log resting on the conveyor belt
    const beltY = this.L.deckY + (compact ? 10 : 18);
    this.nextLogPreview
      .setPosition(this.L.conveyorX, beltY - (compact ? 18 : 24))
      .setScale(compact ? 0.78 : 1.0);
    this.nextQueueText.setPosition(this.L.conveyorX, beltY - (compact ? 42 : 54));

    // Top HUD bar
    this.hudBg.clear();
    this.hudBg.fillStyle(0x211209, 0.92);
    this.hudBg.fillRect(0, 0, w, hudH);
    this.hudBg.lineStyle(2, 0xb87b3d, 0.95);
    this.hudBg.lineBetween(0, hudH, w, hudH);

    const hudMidY = hudH / 2;
    this.scoreText.setPosition(16, hudMidY).setFontSize(compact ? '18px' : '23px');
    this.comboText.setPosition(compact ? 142 : 185, hudMidY).setFontSize(compact ? '17px' : '21px');

    this.shiftText.setPosition(w * 0.5, hudMidY - (compact ? 6 : 8)).setFontSize(compact ? '13px' : '15px');

    // Buttons on far right
    this.muteBtn.setPosition(w - 30, hudMidY);
    this.helpBtn.setPosition(w - 82, hudMidY);

    // Blade durability icons to left of Help button
    const iconScale = compact ? 0.1 : 0.13;
    const iconGap = compact ? 26 : 34;
    const rightMostLifeX = w - 126;
    for (let i = 0; i < this.lifeIcons.length; i++) {
      this.lifeIcons[i]
        .setPosition(rightMostLifeX - (this.maxLives - 1 - i) * iconGap, hudMidY)
        .setScale(iconScale);
    }

    // Footer bar
    this.footerBg.clear();
    this.footerBg.fillStyle(0x1b0f07, 0.9);
    this.footerBg.fillRect(0, h - footerH, w, footerH);
    this.footerBg.lineStyle(2, 0x8a5a2b, 0.85);
    this.footerBg.lineBetween(0, h - footerH, w, h - footerH);
    this.footerText.setPosition(w / 2, h - footerH / 2).setFontSize(compact ? '13px' : '15px');

    // Banner position
    this.bannerContainer.setPosition(w / 2, this.L.treeTopY + 34);

    this.drawConveyor();
    this.updateHUD();
  }

  private drawConveyor(): void {
    const g = this.conveyorGfx;
    g.clear();
    const { conveyorW, deckY, compact } = this.L;
    const beltY = deckY + (compact ? 10 : 18);
    const beltH = compact ? 24 : 32;
    const beltW = Math.max(120, conveyorW + 40);

    // Steel frame
    g.fillStyle(0x2f2b29, 0.96);
    g.fillRoundedRect(-8, beltY - beltH / 2, beltW, beltH, 8);
    g.lineStyle(3, 0x706862, 1);
    g.strokeRoundedRect(-8, beltY - beltH / 2, beltW, beltH, 8);

    // Animated rollers
    const spacing = compact ? 24 : 30;
    const offset = this.conveyorOffset % spacing;
    for (let rx = offset; rx < beltW - 14; rx += spacing) {
      g.fillStyle(this.multiplier >= 3 ? 0x52e096 : 0xb5864c, 0.95);
      g.fillCircle(rx, beltY, compact ? 6 : 8);
      g.fillStyle(0x3a2a1e, 1);
      g.fillCircle(rx, beltY, compact ? 2.5 : 3.5);
    }
  }

  private spawnCurrentLog(animateFromConveyor = true): void {
    this.clearTreeVisuals();
    this.nodes.clear();
    this.activeGantryNodeId = null;
    this.activeOptions = [];
    this.selectorVisible = false;
    this.selectorContainer.setVisible(false);
    this.gantryLogPreview.setVisible(false);

    const val = this.shiftConfig.logs[this.logIndex];
    const root: LogNode = {
      id: this.nextNodeId++,
      value: val,
      isPrime: isPrime(val),
      isKnotty: isKnottyNumber(val),
      depth: 0,
      parentId: null,
      childrenIds: null,
      status: 'ready',
      x: this.L.w / 2,
      y: this.L.treeTopY + 46,
    };

    this.nodes.set(root.id, root);
    this.rootNodeId = root.id;

    this.createNodeVisual(root);
    this.layoutAndDrawTree();

    if (animateFromConveyor) {
      const vis = this.nodeVisuals.get(root.id);
      if (vis) {
        const targetX = root.x;
        const targetY = root.y;
        vis.container.setPosition(this.L.conveyorX - 40, this.L.deckY + 10);
        vis.container.setScale(0.75);
        const dur = Math.max(220, 480 / this.conveyorSpeed);
        this.tweens.add({
          targets: vis.container,
          x: targetX,
          y: targetY,
          scaleX: 1,
          scaleY: 1,
          duration: dur,
          ease: 'Back.easeOut',
        });
        sawmillAudio.playDrop();
      }
    }

    this.updateNextQueueLabel();
    this.updateGuidanceText();
    this.updateHUD();
    this.syncHandleState();
  }

  private clearTreeVisuals(): void {
    for (const vis of this.nodeVisuals.values()) {
      vis.container.destroy();
    }
    this.nodeVisuals.clear();
    this.branchGfx.clear();
  }

  private createNodeVisual(node: LogNode): LogVisual {
    const container = this.add.container(node.x, node.y).setDepth(12);

    const glowRing = this.add.graphics();
    const texKey =
      node.status === 'stamped_prime'
        ? 'log_prime'
        : node.isKnotty
          ? 'log_knotty'
          : 'log_composite';

    const sprite = this.add.image(0, 0, texKey);
    const labelOffsetX = texKey === 'log_composite' ? -10 : 0;
    const label = this.add
      .text(labelOffsetX, 0, String(node.value), {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '30px',
        color: node.status === 'stamped_prime' ? '#b8ffd6' : '#fff7e4',
        stroke: '#241208',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const subBadge = this.add
      .text(0, 28, node.isKnotty ? 'KNOTTY' : '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '11px',
        color: '#ffd68a',
        stroke: '#241208',
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    container.add([glowRing, sprite, label, subBadge]);
    container.setSize(120, 62);
    container.setInteractive({ useHandCursor: true });

    container.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      sawmillAudio.unlockAndStart();
      if (this.gameOver || this.helpOpen || this.transitioningTree) return;
      if (this.jammed) {
        this.nudgeLeverPrompt();
        return;
      }
      if (node.status !== 'ready') return;
      if (this.selectorVisible) return;

      this.draggingNodeId = node.id;
      this.dragStartPos = { x: pointer.x, y: pointer.y };
      this.dragMoved = false;
      container.setDepth(28);
      sawmillAudio.playPickup();
      this.tweens.add({
        targets: container,
        scaleX: 1.12,
        scaleY: 1.12,
        duration: 100,
      });
      this.drawDropHighlights(true, node.isPrime);
    });

    const vis: LogVisual = { container, sprite, label, subBadge, glowRing };
    this.nodeVisuals.set(node.id, vis);
    return vis;
  }

  private onPointerMove(pointer: Phaser.Input.Pointer): void {
    if (this.draggingNodeId === null) return;
    const vis = this.nodeVisuals.get(this.draggingNodeId);
    if (!vis) return;

    const dx = pointer.x - this.dragStartPos.x;
    const dy = pointer.y - this.dragStartPos.y;
    if (Math.hypot(dx, dy) > 10) {
      this.dragMoved = true;
    }
    vis.container.setPosition(pointer.x, pointer.y);
  }

  private onPointerUp(pointer: Phaser.Input.Pointer): void {
    if (this.draggingNodeId === null) return;
    const nodeId = this.draggingNodeId;
    this.draggingNodeId = null;
    this.drawDropHighlights(false, false);

    const node = this.nodes.get(nodeId);
    const vis = this.nodeVisuals.get(nodeId);
    if (!node || !vis) return;

    vis.container.setDepth(12);
    vis.container.setScale(1);

    // Tap-to-load into gantry if user tapped without dragging far
    if (!this.dragMoved) {
      this.loadLogIntoGantry(nodeId);
      return;
    }

    // Check drop onto Twin-Blade Gantry
    const distGantry = Phaser.Math.Distance.Between(pointer.x, pointer.y, this.L.gantryX, this.L.gantryY + 12);
    if (distGantry < Math.max(90, 260 * this.L.gantryScale)) {
      this.loadLogIntoGantry(nodeId);
      return;
    }

    // Check drop onto Prime Collection Bin
    const distBin = Phaser.Math.Distance.Between(pointer.x, pointer.y, this.L.binX, this.L.binY);
    if (distBin < Math.max(80, 240 * this.L.binScale)) {
      if (node.isPrime) {
        this.stampPrimeNode(node, true);
      } else {
        // Bounce back with friendly hint
        sawmillAudio.playDrop();
        this.showQuickToast(
          `${node.value} is Composite!`,
          'Split it in the Twin-Blade Saw first.',
          0xc77d28
        );
        this.snapNodeBack(node, vis);
      }
      return;
    }

    // Otherwise snap back cleanly to tree position
    sawmillAudio.playDrop();
    this.snapNodeBack(node, vis);
  }

  private snapNodeBack(node: LogNode, vis: LogVisual): void {
    this.tweens.add({
      targets: vis.container,
      x: node.x,
      y: node.y,
      duration: 180,
      ease: 'Cubic.easeOut',
    });
  }

  private drawDropHighlights(active: boolean, isPrimeDrag: boolean): void {
    this.gantryDropHighlight.clear();
    this.binHighlight.clear();
    if (!active) return;

    const rG = Math.max(54, 155 * this.L.gantryScale);
    this.gantryDropHighlight.lineStyle(4, 0xffdf6b, 0.95);
    this.gantryDropHighlight.strokeCircle(this.L.gantryX, this.L.gantryY + 24 * this.L.gantryScale, rG);

    const rB = Math.max(48, 140 * this.L.binScale);
    this.binHighlight.lineStyle(4, isPrimeDrag ? 0x5effa8 : 0xc78946, 0.85);
    this.binHighlight.strokeCircle(this.L.binX, this.L.binY, rB);
  }

  public loadLogIntoGantry(nodeId: number): boolean {
    if (this.gameOver || this.jammed || this.transitioningTree) return false;
    const node = this.nodes.get(nodeId);
    if (!node || node.status !== 'ready') return false;

    sawmillAudio.playSawWhir();

    // Prime log sparks against the sawblade and locks into the prime bin!
    if (node.isPrime) {
      this.stampPrimeNode(node, false);
      return true;
    }

    // Composite log enters gantry and opens Factor Pair Selector
    node.status = 'in_gantry';
    this.activeGantryNodeId = node.id;
    this.activeOptions = generateFactorOptions(node.value);

    const vis = this.nodeVisuals.get(node.id);
    if (vis) {
      vis.container.setAlpha(0.35);
      vis.container.setPosition(node.x, node.y);
    }

    this.gantryLogImg.setTexture(node.isKnotty ? 'log_knotty' : 'log_composite');
    this.gantryLogText.setText(String(node.value));
    this.gantryLogText.setX(node.isKnotty ? 0 : -10);
    this.gantryLogPreview.setVisible(true);

    this.selectorVisible = true;
    this.rebuildFactorSelectorUI();
    this.updateGuidanceText();
    this.syncHandleState();
    return true;
  }

  private cancelGantrySelection(): void {
    if (this.activeGantryNodeId === null) return;
    const node = this.nodes.get(this.activeGantryNodeId);
    if (node && node.status === 'in_gantry') {
      node.status = 'ready';
      const vis = this.nodeVisuals.get(node.id);
      if (vis) vis.container.setAlpha(1);
    }
    this.activeGantryNodeId = null;
    this.activeOptions = [];
    this.selectorVisible = false;
    this.selectorContainer.setVisible(false);
    this.gantryLogPreview.setVisible(false);
    this.updateGuidanceText();
    this.syncHandleState();
  }

  private rebuildFactorSelectorUI(): void {
    this.selectorContainer.removeAll(true);
    if (!this.selectorVisible || this.activeGantryNodeId === null) {
      this.selectorContainer.setVisible(false);
      return;
    }
    const node = this.nodes.get(this.activeGantryNodeId);
    if (!node) return;

    this.selectorContainer.setVisible(true);
    const { w, h, compact } = this.L;

    const panelW = Math.min(480, w - 32);
    const panelH = compact ? 168 : 210;
    const cx = w * 0.5;
    const cy = Math.min(h - this.L.footerH - panelH / 2 - 10, this.L.treeTopY + panelH / 2 + 12);

    const bg = this.add.graphics();
    bg.fillStyle(0x28160b, 0.96);
    bg.fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 16);
    bg.lineStyle(4, 0xd4964e, 1);
    bg.strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 16);

    const headerLabel = node.isKnotty
      ? `KNOTTY LOG ${node.value} — PICK A FACTOR PAIR`
      : `SPLIT ${node.value} — PICK A FACTOR PAIR`;
    const header = this.add
      .text(cx, cy - panelH / 2 + (compact ? 22 : 28), headerLabel, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '17px' : '22px',
        color: '#ffdf9e',
        stroke: '#241208',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    this.selectorContainer.add([bg, header]);

    // 2x2 grid of factor pair buttons
    const gapX = compact ? 12 : 16;
    const gapY = compact ? 10 : 14;
    const btnW = (panelW - 36 - gapX) / 2;
    const btnH = compact ? 44 : 54;
    const startX = cx - btnW / 2 - gapX / 2;
    const startY = cy - (compact ? 10 : 8);

    this.activeOptions.forEach((opt, idx) => {
      const col = idx % 2;
      const row = Math.floor(idx / 2);
      const bx = startX + col * (btnW + gapX);
      const by = startY + row * (btnH + gapY);

      const btn = this.add.container(bx, by);
      const bGfx = this.add.graphics();
      const drawBtn = (hover: boolean) => {
        bGfx.clear();
        bGfx.fillStyle(hover ? 0x6e4321 : 0x4f2e16, 1);
        bGfx.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 11);
        bGfx.lineStyle(3, hover ? 0xffe082 : 0xc78946, 1);
        bGfx.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 11);
      };
      drawBtn(false);

      const txt = this.add
        .text(0, 0, `${opt.a} × ${opt.b}`, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: compact ? '23px' : '28px',
          color: '#fff6e0',
          stroke: '#241208',
          strokeThickness: 5,
        })
        .setOrigin(0.5);

      const parts: Phaser.GameObjects.GameObject[] = [bGfx, txt];
      if (!this.isCoarsePointer) {
        const keyHint = this.add
          .text(-btnW / 2 + 14, 0, `${idx + 1}`, {
            fontFamily: 'VarelaRound, sans-serif',
            fontSize: '12px',
            color: '#c7a47c',
          })
          .setOrigin(0.5);
        parts.push(keyHint);
      }

      btn.add(parts);
      btn.setSize(btnW, Math.max(44, btnH));
      btn.setInteractive({ useHandCursor: true });
      btn.on('pointerover', () => drawBtn(true));
      btn.on('pointerout', () => drawBtn(false));
      btn.on('pointerdown', () => {
        sawmillAudio.unlockAndStart();
        this.chooseFactorOption(idx);
      });

      this.selectorContainer.add(btn);
    });

    // Small Cancel button in top-right of panel
    const cancelBtn = this.add.container(cx + panelW / 2 - 24, cy - panelH / 2 + 22);
    const cBg = this.add.graphics();
    cBg.fillStyle(0x4a2415, 1);
    cBg.fillCircle(0, 0, 14);
    cBg.lineStyle(2, 0xc78946, 1);
    cBg.strokeCircle(0, 0, 14);
    const cTxt = this.add
      .text(0, -1, '×', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#ffdf9e',
      })
      .setOrigin(0.5);
    cancelBtn.add([cBg, cTxt]);
    cancelBtn.setSize(36, 36);
    cancelBtn.setInteractive({ useHandCursor: true });
    cancelBtn.on('pointerdown', () => {
      sawmillAudio.playClick();
      this.cancelGantrySelection();
    });
    this.selectorContainer.add(cancelBtn);
  }

  public chooseFactorOption(index: number): boolean {
    if (!this.selectorVisible || this.jammed || this.gameOver) return false;
    const opt = this.activeOptions[index];
    if (!opt || this.activeGantryNodeId === null) return false;
    const parent = this.nodes.get(this.activeGantryNodeId);
    if (!parent) return false;

    if (opt.isValid) {
      // VALID SPLIT!
      sawmillAudio.playWoodSplit();
      this.selectorVisible = false;
      this.selectorContainer.setVisible(false);
      this.gantryLogPreview.setVisible(false);
      this.activeGantryNodeId = null;
      this.activeOptions = [];

      // Swirling sawdust burst from twin blades
      const dustCount = parent.isKnotty ? 34 : 22;
      this.sawdustEmitter.explode(dustCount, this.L.gantryX, this.L.gantryY + 26 * this.L.gantryScale);
      this.cameras.main.shake(110, parent.isKnotty ? 0.005 : 0.003);

      // Award split points
      const splitPts = (parent.isKnotty ? 40 : 25) * this.multiplier;
      this.score += splitPts;
      this.spawnFloatingScore(this.L.gantryX, this.L.gantryY - 12, `+${splitPts}`, '#ffdf9e');

      // Spawn two child logs
      const leftChild: LogNode = {
        id: this.nextNodeId++,
        value: opt.a,
        isPrime: isPrime(opt.a),
        isKnotty: isKnottyNumber(opt.a),
        depth: parent.depth + 1,
        parentId: parent.id,
        childrenIds: null,
        status: 'ready',
        x: parent.x - 60,
        y: parent.y + 70,
      };
      const rightChild: LogNode = {
        id: this.nextNodeId++,
        value: opt.b,
        isPrime: isPrime(opt.b),
        isKnotty: isKnottyNumber(opt.b),
        depth: parent.depth + 1,
        parentId: parent.id,
        childrenIds: null,
        status: 'ready',
        x: parent.x + 60,
        y: parent.y + 70,
      };

      parent.status = 'split';
      parent.childrenIds = [leftChild.id, rightChild.id];
      this.nodes.set(leftChild.id, leftChild);
      this.nodes.set(rightChild.id, rightChild);

      const pVis = this.nodeVisuals.get(parent.id);
      if (pVis) {
        pVis.container.setAlpha(0.75);
        pVis.subBadge.setText(`${opt.a} × ${opt.b}`);
        pVis.subBadge.setColor('#c9f2d8');
      }

      const lVis = this.createNodeVisual(leftChild);
      const rVis = this.createNodeVisual(rightChild);
      this.layoutAndDrawTree();

      // Animate children popping down from parent
      [
        { node: leftChild, vis: lVis },
        { node: rightChild, vis: rVis },
      ].forEach(({ node, vis }) => {
        const tx = node.x;
        const ty = node.y;
        vis.container.setPosition(parent.x, parent.y);
        vis.container.setScale(0.4);
        this.tweens.add({
          targets: vis.container,
          x: tx,
          y: ty,
          scaleX: 1,
          scaleY: 1,
          duration: 280,
          ease: 'Back.easeOut',
        });
      });

      this.updateHUD();
      this.updateGuidanceText();
      this.syncHandleState();
      return true;
    } else {
      // WRONG FACTOR PAIR -> SAW JAMS!
      this.triggerSawJam(opt.a, opt.b, parent.value);
      return true;
    }
  }

  private triggerSawJam(a: number, b: number, target: number): void {
    sawmillAudio.playJamClank();
    this.jammed = true;
    this.combo = 0;
    this.multiplier = 1;
    this.conveyorSpeed = 1.0;
    this.lives = Math.max(0, this.lives - 1);

    this.selectorVisible = false;
    this.selectorContainer.setVisible(false);

    // Return log to ready state so player can retry after pulling lever
    if (this.activeGantryNodeId !== null) {
      const node = this.nodes.get(this.activeGantryNodeId);
      if (node) {
        node.status = 'ready';
        const vis = this.nodeVisuals.get(node.id);
        if (vis) vis.container.setAlpha(1);
      }
      this.activeGantryNodeId = null;
      this.activeOptions = [];
    }
    this.gantryLogPreview.setVisible(false);

    this.cameras.main.shake(220, 0.009);
    this.gantryImg.setTint(0xff6b6b);
    this.leverPrompt.setVisible(true);
    this.steamEmitter.explode(14, this.L.gantryX, this.L.gantryY - 12);

    this.showQuickToast(
      `SAW JAMMED! ${a} × ${b} = ${a * b} (not ${target})`,
      'Pull the red Steam Lever to reset the blades!',
      0xb82929
    );

    this.updateHUD();
    this.updateGuidanceText();
    this.syncHandleState();

    if (this.lives <= 0) {
      this.time.delayedCall(650, () => {
        this.showGameOverModal();
      });
    }
  }

  public pullResetLever(): boolean {
    if (!this.jammed || this.gameOver) return false;
    sawmillAudio.playSteamHiss();
    this.jammed = false;
    this.gantryImg.clearTint();
    this.leverPrompt.setVisible(false);

    this.leverImg.setTexture('reset_lever_pulled');
    this.playSteamPuff();

    this.time.delayedCall(380, () => {
      if (this.leverImg && this.leverImg.active) {
        this.leverImg.setTexture('reset_lever');
      }
    });

    this.showQuickToast('STEAM VENTED!', 'Blades clear — back to splitting!', 0x1d7a4a);
    this.updateGuidanceText();
    this.syncHandleState();
    return true;
  }

  private playSteamPuff(): void {
    sawmillAudio.playSteamHiss();
    this.steamEmitter.explode(18, this.L.leverX - 18, this.L.leverY - 40 * this.L.leverScale);
    this.steamEmitter.explode(12, this.L.gantryX, this.L.gantryY - 30 * this.L.gantryScale);
  }

  private nudgeLeverPrompt(): void {
    sawmillAudio.playJamClank();
    this.cameras.main.shake(100, 0.004);
    this.showQuickToast('SAW IS JAMMED!', 'Tap or click the red Steam Lever first!', 0xb82929);
  }

  private stampPrimeNode(node: LogNode, directToBin: boolean): void {
    node.status = 'stamped_prime';
    this.primesCollectedInShift++;
    sawmillAudio.playPrimeChime(this.combo);

    const vis = this.nodeVisuals.get(node.id);
    if (vis) {
      vis.sprite.setTexture('log_prime');
      vis.label.setX(0);
      vis.label.setColor('#b8ffd6');
      vis.subBadge.setText('PRIME ✓');
      vis.subBadge.setColor('#6bffb3');
      vis.container.setPosition(node.x, node.y);
      vis.container.setScale(1);
    }

    // Sparks at sawblade (or bin)
    const sparkX = directToBin ? this.L.binX : this.L.gantryX;
    const sparkY = directToBin ? this.L.binY - 12 : this.L.gantryY + 24 * this.L.gantryScale;
    this.sparkEmitter.explode(26, sparkX, sparkY);
    this.cameras.main.shake(90, 0.003);

    // Flying stamped emerald billet arc into the Prime Collection Bin!
    const flyer = this.add.container(sparkX, sparkY).setDepth(26);
    const fImg = this.add.image(0, 0, 'log_prime').setScale(0.22);
    const fTxt = this.add
      .text(0, 0, String(node.value), {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '26px',
        color: '#b8ffd6',
        stroke: '#0d3620',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    flyer.add([fImg, fTxt]);

    this.tweens.add({
      targets: flyer,
      x: this.L.binX,
      y: this.L.binY - 20 * this.L.binScale,
      scaleX: 0.45,
      scaleY: 0.45,
      angle: 18,
      duration: 420,
      ease: 'Cubic.easeIn',
      onComplete: () => {
        flyer.destroy();
        this.sparkEmitter.explode(14, this.L.binX, this.L.binY - 16 * this.L.binScale);
        this.tweens.add({
          targets: this.binImg,
          scaleX: this.L.binScale * 1.1,
          scaleY: this.L.binScale * 0.92,
          duration: 110,
          yoyo: true,
        });
      },
    });

    const basePts = directToBin ? 60 : 45;
    const pts = basePts * this.multiplier;
    this.score += pts;
    this.spawnFloatingScore(
      sparkX,
      sparkY - 22,
      directToBin ? `QUICK PRIME! +${pts}` : `PRIME! +${pts}`,
      '#6bffb3'
    );

    recordProgress(this.score, this.shiftNumber, 1);
    this.layoutAndDrawTree();
    this.updateHUD();
    this.updateGuidanceText();
    this.checkTreeCompletion();
    this.syncHandleState();
  }

  private checkTreeCompletion(): void {
    // Tree is complete when every leaf (node without children) is stamped_prime
    let allLeavesPrime = true;
    for (const node of this.nodes.values()) {
      if (!node.childrenIds && node.status !== 'stamped_prime') {
        allLeavesPrime = false;
        break;
      }
    }
    if (!allLeavesPrime || this.transitioningTree) return;

    this.transitioningTree = true;
    this.treesCompleted++;
    this.combo++;
    this.multiplier = this.combo >= 5 ? 3 : this.combo >= 3 ? 2 : 1;
    this.conveyorSpeed = 1 + (this.multiplier - 1) * 0.45;

    const root = this.rootNodeId !== null ? this.nodes.get(this.rootNodeId) : null;
    const rootVal = root ? root.value : 0;
    const factors = primeFactorization(rootVal);
    const equation =
      factors.length > 1 ? `${rootVal} = ${factors.join(' × ')}` : `${rootVal} is PRIME!`;

    const treeBonus = (100 + factors.length * 25) * this.multiplier;
    this.score += treeBonus;
    recordProgress(this.score, this.shiftNumber, 0);

    sawmillAudio.playTreeComplete();
    this.sparkEmitter.explode(36, this.L.w / 2, this.L.treeTopY + 60);

    const multNote = this.multiplier > 1 ? ` • ${this.multiplier}x STREAK!` : '';
    this.showQuickToast(
      `TREE COMPLETE! ${equation}`,
      `+${treeBonus} PTS${multNote}`,
      0x187d4b,
      1500
    );

    this.updateHUD();
    this.syncHandleState();

    this.time.delayedCall(1450, () => {
      if (this.gameOver) return;
      this.transitioningTree = false;
      this.logIndex++;
      if (this.logIndex >= this.shiftConfig.logs.length) {
        // Advance Shift!
        this.shiftNumber++;
        this.shiftConfig = getShiftConfig(this.shiftNumber);
        this.logIndex = 0;
        if (this.lives < this.maxLives) {
          this.lives++;
        }
        recordProgress(this.score, this.shiftNumber, 0);
        this.showQuickToast(
          `SHIFT ${this.shiftNumber}: ${this.shiftConfig.title.toUpperCase()}`,
          'Conveyor rolling — fresh timber incoming!',
          0x236b99,
          1500
        );
      }
      this.spawnCurrentLog(true);
    });
  }

  private layoutAndDrawTree(): void {
    if (this.rootNodeId === null) return;
    const root = this.nodes.get(this.rootNodeId);
    if (!root) return;

    // Measure max depth & leaf weights
    const leafWeight = (id: number): number => {
      const n = this.nodes.get(id);
      if (!n || !n.childrenIds) return 1;
      return leafWeight(n.childrenIds[0]) + leafWeight(n.childrenIds[1]);
    };

    let maxDepth = 0;
    for (const n of this.nodes.values()) {
      if (n.depth > maxDepth) maxDepth = n.depth;
    }

    const usableW = this.L.treeRightX - this.L.treeLeftX;
    const usableH = Math.max(120, this.L.treeBottomY - this.L.treeTopY);
    const levels = Math.max(1, maxDepth + 1);
    const rowH = Math.min(this.L.compact ? 74 : 96, usableH / Math.max(levels, 2));
    const topOffset = this.L.treeTopY + Math.max(40, (usableH - (levels - 1) * rowH) * 0.24);

    // Scale nodes slightly smaller if tree gets deep or wide
    const totalLeaves = leafWeight(root.id);
    const baseNodeScale = this.L.compact ? 0.2 : 0.27;
    const depthScale = Math.min(1, 3.3 / Math.max(3.3, levels));
    const widthScale = Math.min(1, usableW / Math.max(usableW, totalLeaves * 112));
    const spriteScale = Math.max(0.14, baseNodeScale * Math.min(depthScale, widthScale));

    const placeSubtree = (id: number, minX: number, maxX: number) => {
      const n = this.nodes.get(id);
      if (!n) return;
      n.x = (minX + maxX) / 2;
      n.y = topOffset + n.depth * rowH;

      const vis = this.nodeVisuals.get(id);
      if (vis) {
        if (this.draggingNodeId !== id) {
          vis.container.setPosition(n.x, n.y);
        }
        vis.sprite.setScale(spriteScale);
        const fontSize = Math.max(18, Math.round(108 * spriteScale));
        vis.label.setFontSize(`${fontSize}px`);
        const isRegularComposite = n.status !== 'stamped_prime' && !n.isKnotty;
        vis.label.setX(isRegularComposite ? -30 * spriteScale : 0);
        vis.label.setY(isRegularComposite ? 26 * spriteScale : 0);

        const bodyOffsetY = isRegularComposite ? 30 * spriteScale : 0;
        const bodyW = Math.max(66, (n.status === 'stamped_prime' ? 320 : 395) * spriteScale);
        const bodyH = Math.max(44, (isRegularComposite ? 186 : 244) * spriteScale);
        vis.subBadge.setY(bodyOffsetY + bodyH / 2 + 11);
        vis.subBadge.setFontSize(`${Math.max(10, Math.round(44 * spriteScale))}px`);
        vis.container.setSize(bodyW + 10, bodyH + 10);

        vis.glowRing.clear();
        if (n.status === 'ready') {
          vis.glowRing.lineStyle(3, n.isKnotty ? 0xffb84d : 0xffe49e, 0.8);
          vis.glowRing.strokeRoundedRect(-bodyW / 2 - 4, bodyOffsetY - bodyH / 2 - 4, bodyW + 8, bodyH + 8, 12);
        } else if (n.status === 'stamped_prime') {
          vis.glowRing.lineStyle(3, 0x4eff9e, 0.88);
          vis.glowRing.strokeRoundedRect(-bodyW / 2 - 4, bodyOffsetY - bodyH / 2 - 4, bodyW + 8, bodyH + 8, 12);
        }
      }

      if (n.childrenIds) {
        const [lId, rId] = n.childrenIds;
        const lw = leafWeight(lId);
        const rw = leafWeight(rId);
        const splitX = minX + ((maxX - minX) * lw) / (lw + rw);
        placeSubtree(lId, minX, splitX);
        placeSubtree(rId, splitX, maxX);
      }
    };

    placeSubtree(root.id, this.L.treeLeftX, this.L.treeRightX);

    // Draw crisp wooden branch lines
    this.branchGfx.clear();
    for (const n of this.nodes.values()) {
      if (!n.childrenIds) continue;
      for (const cid of n.childrenIds) {
        const child = this.nodes.get(cid);
        if (!child) continue;
        // Dark outline
        this.branchGfx.lineStyle(7, 0x1a0d05, 0.92);
        this.branchGfx.lineBetween(n.x, n.y + 10, child.x, child.y - 10);
        // Inner warm timber / emerald stroke
        const strokeColor = child.status === 'stamped_prime' ? 0x4ee697 : 0xd4964e;
        this.branchGfx.lineStyle(3.5, strokeColor, 0.95);
        this.branchGfx.lineBetween(n.x, n.y + 10, child.x, child.y - 10);
      }
    }
  }

  private updateHUD(): void {
    this.scoreText.setText(`SCORE ${this.score}`);
    this.comboText.setText(
      this.multiplier > 1 ? `${this.multiplier}x STREAK` : `x1`
    );
    this.comboText.setColor(
      this.multiplier >= 3 ? '#5effa8' : this.multiplier === 2 ? '#ffe066' : '#d6c3a5'
    );

    const total = this.shiftConfig.logs.length;
    const shownIdx = Math.min(this.logIndex + 1, total);
    this.shiftText.setText(
      this.L.compact
        ? `SHIFT ${this.shiftNumber} • LOG ${shownIdx}/${total}`
        : `SHIFT ${this.shiftNumber}: ${this.shiftConfig.title.toUpperCase()} • LOG ${shownIdx}/${total}`
    );

    // Progress bar under shift text
    this.shiftBarGfx.clear();
    const barW = Math.min(200, this.L.w * 0.24);
    const barH = 6;
    const bx = this.L.w * 0.5 - barW / 2;
    const by = this.L.hudH - (this.L.compact ? 11 : 13);
    this.shiftBarGfx.fillStyle(0x3b2213, 1);
    this.shiftBarGfx.fillRoundedRect(bx, by, barW, barH, 3);
    const pct = Math.min(1, this.logIndex / Math.max(1, total));
    if (pct > 0) {
      this.shiftBarGfx.fillStyle(0x4eff9e, 1);
      this.shiftBarGfx.fillRoundedRect(bx, by, Math.max(8, barW * pct), barH, 3);
    }

    // Blade lives
    for (let i = 0; i < this.lifeIcons.length; i++) {
      const alive = i < this.lives;
      this.lifeIcons[i].setAlpha(alive ? 1 : 0.22);
      if (alive) {
        this.lifeIcons[i].clearTint();
      } else {
        this.lifeIcons[i].setTint(0x663333);
      }
    }

    this.binCountText.setText(String(this.primesCollectedInShift));
  }

  private updateNextQueueLabel(): void {
    const nextVal = this.shiftConfig.logs[this.logIndex + 1];
    if (nextVal !== undefined) {
      this.nextQueueText.setText(`NEXT ON CONVEYOR`);
      const knot = isKnottyNumber(nextVal);
      this.nextLogPreviewImg.setTexture(knot ? 'log_knotty' : 'log_composite');
      this.nextLogPreviewTxt.setText(String(nextVal));
      this.nextLogPreviewTxt.setPosition(knot ? 0 : -6, knot ? 0 : 5);
      this.nextLogPreview.setVisible(true);
    } else {
      this.nextQueueText.setText('FINAL LOG OF SHIFT');
      this.nextLogPreview.setVisible(false);
    }
  }

  private updateGuidanceText(): void {
    const verb = this.isCoarsePointer ? 'Drag or tap' : 'Drag or click';
    if (this.jammed) {
      this.footerText.setText('SAW JAMMED! Pull the red Steam Lever to vent steam and reset the blades.');
      this.footerText.setColor('#ff9b9b');
      return;
    }
    this.footerText.setColor('#f7e6cc');
    if (this.selectorVisible && this.activeGantryNodeId !== null) {
      const n = this.nodes.get(this.activeGantryNodeId);
      this.footerText.setText(
        `Choose a valid factor pair that multiplies to ${n?.value ?? ''} — wrong pairs jam the saw!`
      );
      return;
    }

    // Find next ready node for helpful contextual prompt
    const ready = Array.from(this.nodes.values()).find((n) => n.status === 'ready');
    if (ready) {
      this.footerText.setText(
        `${verb} log ${ready.value} into the Twin-Blade Saw (or drop primes right in the Emerald Bin).`
      );
    } else {
      this.footerText.setText('All branches end in glowing emerald primes!');
    }
  }

  private showQuickToast(title: string, sub: string, color: number, durationMs = 1300): void {
    this.tweens.killTweensOf(this.bannerContainer);
    this.bannerTitle.setText(title);
    this.bannerSub.setText(sub);

    const bw = Math.max(this.bannerTitle.width, this.bannerSub.width) + 48;
    const bh = 68;
    this.bannerBg.clear();
    this.bannerBg.fillStyle(color, 0.96);
    this.bannerBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
    this.bannerBg.lineStyle(3, 0xffe4a1, 0.95);
    this.bannerBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);

    this.bannerContainer.setVisible(true).setAlpha(1).setScale(0.9);
    this.tweens.add({
      targets: this.bannerContainer,
      scaleX: 1,
      scaleY: 1,
      duration: 160,
      ease: 'Back.easeOut',
    });
    this.tweens.add({
      targets: this.bannerContainer,
      alpha: 0,
      delay: durationMs,
      duration: 280,
      onComplete: () => {
        this.bannerContainer.setVisible(false);
      },
    });
  }

  private spawnFloatingScore(x: number, y: number, text: string, color: string): void {
    const t = this.add
      .text(x, y, text, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '24px',
        color,
        stroke: '#1e1008',
        strokeThickness: 5,
      })
      .setOrigin(0.5)
      .setDepth(45);

    this.tweens.add({
      targets: t,
      y: y - 48,
      alpha: 0,
      duration: 850,
      ease: 'Cubic.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);

    // Sawblade rotation (stops when jammed, speeds up when splitting)
    if (!this.jammed && !this.gameOver) {
      const spin = this.selectorVisible ? 11.5 : 4.2 * this.conveyorSpeed;
      this.bladeL.rotation += dt * spin;
      this.bladeR.rotation -= dt * spin;
    }

    // Conveyor roller animation
    if (!this.gameOver) {
      this.conveyorOffset += dt * 36 * this.conveyorSpeed;
      this.drawConveyor();
    }

    // Periodic dark/white steam puffs while jammed
    if (this.jammed && !this.gameOver) {
      this.jamSteamTimer += dt;
      if (this.jamSteamTimer >= 0.42) {
        this.jamSteamTimer = 0;
        this.steamEmitter.explode(4, this.L.gantryX, this.L.gantryY - 16 * this.L.gantryScale);
      }
    }

    // Poll hardware gamepad
    this.pollGamepad();
  }

  private pollGamepad(): void {
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads && pads[0];
    if (!pad) return;

    const pressed = (idx: number): boolean => {
      const cur = Boolean(pad.buttons[idx]?.pressed);
      const prev = Boolean(this.prevPadButtons[idx]);
      this.prevPadButtons[idx] = cur;
      return cur && !prev;
    };

    if (this.jammed && (pressed(0) || pressed(1) || pressed(2) || pressed(3))) {
      this.pullResetLever();
      return;
    }

    if (this.selectorVisible) {
      if (pressed(0)) this.chooseFactorOption(0);
      else if (pressed(1)) this.chooseFactorOption(1);
      else if (pressed(2)) this.chooseFactorOption(2);
      else if (pressed(3)) this.chooseFactorOption(3);
    } else if (pressed(0)) {
      this.loadNextReadyLog();
    }
  }

  public loadNextReadyLog(): boolean {
    const ready = Array.from(this.nodes.values()).find((n) => n.status === 'ready');
    if (!ready) return false;
    return this.loadLogIntoGantry(ready.id);
  }

  private registerGameHandle(): void {
    this.syncHandleState();
    if (window.game) {
      window.game.loadNextReadyLog = () => this.loadNextReadyLog();
      window.game.selectOption = (idx: number) => this.chooseFactorOption(idx);
      window.game.pullLever = () => this.pullResetLever();
    }
  }

  private syncHandleState(): void {
    if (!window.game) return;
    const root = this.rootNodeId !== null ? this.nodes.get(this.rootNodeId) : null;
    window.game.state = {
      screen: this.gameOver ? 'gameover' : 'playing',
      score: this.score,
      bestScore: Math.max(this.score, getSaveData().bestScore),
      lives: this.lives,
      maxLives: this.maxLives,
      combo: this.combo,
      multiplier: this.multiplier,
      shiftNumber: this.shiftNumber,
      logIndex: this.logIndex,
      logsInShift: this.shiftConfig.logs.length,
      currentRootValue: root ? root.value : 0,
      jammed: this.jammed,
      activeGantryNodeId: this.activeGantryNodeId,
      activeOptions: [...this.activeOptions],
      primesCollectedInShift: this.primesCollectedInShift,
      treesCompleted: this.treesCompleted,
      conveyorSpeed: this.conveyorSpeed,
      player: {
        x: Math.round(this.L ? this.L.gantryX : 0),
        y: Math.round(this.L ? this.L.gantryY : 0),
        state: this.jammed ? 'jammed' : this.selectorVisible ? 'splitting' : 'ready',
      },
    };
  }
}
