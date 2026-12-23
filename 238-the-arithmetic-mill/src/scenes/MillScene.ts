import Phaser from 'phaser';
import { STAGES, evaluateRule, formatRuleSteps } from '../levels';
import type { GearOp, LedgerEntry, SaveData, StageConfig, UpgradeId } from '../types';
import {
  playClick,
  playDrop,
  playGateOpen,
  playGearSnap,
  playGearTick,
  playSmoke,
  playStamp,
  toggleMute,
  isMuted,
  unlockAndStartBgm,
} from '../audio';

export interface MillSceneCallbacks {
  onReady: () => void;
  onStateChanged: () => void;
  onOpenWorkshop: () => void;
  onStageCleared: (stage: StageConfig, grainEarned: number, isFinal: boolean) => void;
}

interface AcornButton {
  value: number;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  testedBadge: Phaser.GameObjects.Arc;
}

interface GearTrayButton {
  gear: GearOp;
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Image;
  label: Phaser.GameObjects.Text;
  homeX: number;
  homeY: number;
}

interface GearSlotView {
  index: number;
  container: Phaser.GameObjects.Container;
  ring: Phaser.GameObjects.Graphics;
  gearSprite: Phaser.GameObjects.Image;
  gearLabel: Phaser.GameObjects.Text;
  emptyLabel: Phaser.GameObjects.Text;
  worldX: number;
  worldY: number;
  radius: number;
}

interface DustMote {
  gfx: Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  phase: number;
}

export class MillScene extends Phaser.Scene {
  private callbacks!: MillSceneCallbacks;
  private saveData!: SaveData;

  public stageIndex = 0;
  public gateOpen = false;
  public ledger: LedgerEntry[] = [];
  public slottedGears: Array<GearOp | null> = [null];
  private isTesting = false;
  private isDropping = false;
  private hintUsedThisStage = false;
  private attemptsThisStage = 0;

  // World & animated display objects
  private bgImage!: Phaser.GameObjects.Image;
  private waterwheel!: Phaser.GameObjects.Image;
  private apprentice!: Phaser.GameObjects.Image;
  private mysteryMill!: Phaser.GameObjects.Image;
  private duplicateMill!: Phaser.GameObjects.Image;
  private millGate!: Phaser.GameObjects.Sprite;
  private dustMotes: DustMote[] = [];

  // Layout containers & labels
  private topBarContainer!: Phaser.GameObjects.Container;
  private topBarBg!: Phaser.GameObjects.Graphics;
  private stageTitleText!: Phaser.GameObjects.Text;
  private prevStageBtn!: Phaser.GameObjects.Container;
  private nextStageBtn!: Phaser.GameObjects.Container;
  private grainBadgeText!: Phaser.GameObjects.Text;
  private grainBadgeIcon!: Phaser.GameObjects.Image;
  private workshopBtn!: Phaser.GameObjects.Container;
  private hintBtn!: Phaser.GameObjects.Container;
  private muteBtn!: Phaser.GameObjects.Container;
  private muteBtnText!: Phaser.GameObjects.Text;

  // Machine plaques & banners
  private mysteryPlaque!: Phaser.GameObjects.Container;
  private duplicatePlaque!: Phaser.GameObjects.Container;
  private statusBanner!: Phaser.GameObjects.Container;
  private statusBannerBg!: Phaser.GameObjects.Graphics;
  private statusBannerText!: Phaser.GameObjects.Text;

  // Ledger board
  private ledgerContainer!: Phaser.GameObjects.Container;
  private ledgerBg!: Phaser.GameObjects.Graphics;
  private ledgerHeaderText!: Phaser.GameObjects.Text;
  private ledgerCountText!: Phaser.GameObjects.Text;
  private ledgerRowsContainer!: Phaser.GameObjects.Container;

  // Interactive trays & slots
  private acornTrayBg!: Phaser.GameObjects.Graphics;
  private gearTrayBg!: Phaser.GameObjects.Graphics;
  private acornButtons: AcornButton[] = [];
  private gearTrayButtons: GearTrayButton[] = [];
  private gearSlots: GearSlotView[] = [];
  private slotArrowText!: Phaser.GameObjects.Text;

  // Action buttons
  private testBtn!: Phaser.GameObjects.Container;
  private testBtnBg!: Phaser.GameObjects.Graphics;
  private testBtnText!: Phaser.GameObjects.Text;
  private dropThreeBtn!: Phaser.GameObjects.Container;

  // Layout metrics
  private wheelSpinBoost = 0;
  private elapsedTime = 0;
  private mysteryHopperPos = { x: 0, y: 0 };
  private mysteryChutePos = { x: 0, y: 0 };
  private dupHopperPos = { x: 0, y: 0 };
  private dupChimneyPos = { x: 0, y: 0 };
  private ledgerCenterPos = { x: 0, y: 0 };
  private apprenticeBaseY = 0;

  constructor() {
    super({ key: 'MillScene' });
  }

  public configure(saveData: SaveData, callbacks: MillSceneCallbacks): void {
    this.saveData = saveData;
    this.callbacks = callbacks;
    this.stageIndex = Math.max(0, Math.min(STAGES.length - 1, saveData.currentStageIndex));
  }

  public get currentStage(): StageConfig {
    return STAGES[this.stageIndex];
  }

  public getApprenticePosition(): { x: number; y: number } {
    return {
      x: Math.round(this.apprentice?.x ?? 0),
      y: Math.round(this.apprentice?.y ?? 0),
    };
  }

  public preload(): void {
    this.load.image('mill_bg', 'assets/backgrounds/mill_bg.png');
    this.load.image('apprentice', 'assets/sprites/apprentice.png');
    this.load.image('waterwheel', 'assets/sprites/waterwheel.png');
    this.load.image('mystery_mill', 'assets/sprites/mystery_mill.png');
    this.load.image('duplicate_mill', 'assets/sprites/duplicate_mill.png');
    this.load.image('acorn_token', 'assets/sprites/acorn_token.png');
    this.load.image('finished_token', 'assets/sprites/finished_token.png');
    this.load.image('brass_gear', 'assets/sprites/brass_gear.png');
    this.load.image('grain_icon', 'assets/sprites/grain_icon.png');
    this.load.spritesheet('mill_gate', 'assets/sprites/mill_gate_states_2x1.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  public create(): void {
    // Reset per-run flags
    this.isTesting = false;
    this.isDropping = false;
    this.gateOpen = false;
    this.dustMotes = [];
    this.acornButtons = [];
    this.gearTrayButtons = [];
    this.gearSlots = [];

    // 1. Background
    this.bgImage = this.add.image(0, 0, 'mill_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Subtle sunlit dust motes
    for (let i = 0; i < 20; i++) {
      const arc = this.add
        .circle(
          Phaser.Math.Between(0, this.scale.width),
          Phaser.Math.Between(0, this.scale.height),
          Phaser.Math.FloatBetween(1.8, 3.8),
          0xfff1c1,
          Phaser.Math.FloatBetween(0.25, 0.55),
        )
        .setDepth(2);
      this.dustMotes.push({
        gfx: arc,
        vx: Phaser.Math.FloatBetween(6, 16),
        vy: Phaser.Math.FloatBetween(-8, 6),
        phase: Phaser.Math.FloatBetween(0, Math.PI * 2),
      });
    }

    // 2. Mill Gate in the sunlit clearing arch (upper center)
    this.millGate = this.add.sprite(0, 0, 'mill_gate', 0).setOrigin(0.5, 1).setDepth(4);

    // 3. Waterwheel, Apprentice, Mystery Mill, Duplicate Mill
    this.waterwheel = this.add.image(0, 0, 'waterwheel').setOrigin(0.5, 0.5).setDepth(5);
    this.mysteryMill = this.add.image(0, 0, 'mystery_mill').setOrigin(0.5, 1).setDepth(7);
    this.apprentice = this.add.image(0, 0, 'apprentice').setOrigin(0.5, 1).setDepth(8);
    this.duplicateMill = this.add.image(0, 0, 'duplicate_mill').setOrigin(0.5, 1).setDepth(7);

    // Machine brass plaques
    this.mysteryPlaque = this.createPlaque('MYSTERY MILL', 0x4b2b12, 0xf8dc8d).setDepth(12);
    this.duplicatePlaque = this.createPlaque('DUPLICATE MILL', 0x3b2a14, 0xf8dc8d).setDepth(12);

    // 4. Ledger Board
    this.createLedgerBoard();

    // 5. Status Banner
    this.createStatusBanner();

    // 6. Action Buttons (Test Mill & Drop 3) and bottom tray shelves
    this.acornTrayBg = this.add.graphics().setDepth(16);
    this.gearTrayBg = this.add.graphics().setDepth(16);
    this.createActionButtons();

    // 7. Top HUD Bar
    this.createTopBar();

    // 8. Arrow between 2-step slots
    this.slotArrowText = this.add
      .text(0, 0, '→', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#ffe082',
        stroke: '#2c1708',
        strokeThickness: 4,
      })
      .setOrigin(0.5)
      .setDepth(14)
      .setVisible(false);

    // Keyboard shortcuts (1-6 drop acorns, Space/Enter tests mill)
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (this.isOverlayBlocking()) return;
      const idx = parseInt(ev.key, 10) - 1;
      if (idx >= 0 && idx < this.currentStage.acornInputs.length) {
        this.dropAcorn(this.currentStage.acornInputs[idx]);
      } else if (ev.code === 'Space' || ev.code === 'Enter') {
        ev.preventDefault();
        this.testMill();
      }
    });

    // Load current stage & lay out everything
    this.loadStage(this.stageIndex, false);
    this.layoutScene(this.scale.width, this.scale.height);

    // Responsive resize listener with cleanup
    const onResize = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', onResize);
    this.events.once('shutdown', () => {
      this.scale.off('resize', onResize);
    });

    this.callbacks?.onReady();
  }

  private isOverlayBlocking(): boolean {
    const title = document.getElementById('title-overlay');
    const workshop = document.getElementById('workshop-modal');
    const stageModal = document.getElementById('stage-modal');
    const visible = (el: HTMLElement | null) => el !== null && !el.classList.contains('hidden');
    return visible(title) || visible(workshop) || visible(stageModal);
  }

  private createPlaque(text: string, bgColor: number, textColor: number): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const bg = this.add.graphics();
    bg.fillStyle(bgColor, 0.92);
    bg.fillRoundedRect(-86, -15, 172, 30, 8);
    bg.lineStyle(2, 0xc89b4b, 1);
    bg.strokeRoundedRect(-86, -15, 172, 30, 8);
    const label = this.add
      .text(0, 0, text, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: `#${textColor.toString(16).padStart(6, '0')}`,
      })
      .setOrigin(0.5);
    c.add([bg, label]);
    return c;
  }

  private createTopBar(): void {
    this.topBarContainer = this.add.container(0, 0).setDepth(30);
    this.topBarBg = this.add.graphics();

    this.prevStageBtn = this.createSmallWoodButton('◀', 36, 34, () => {
      unlockAndStartBgm();
      if (this.stageIndex > 0) {
        playClick();
        this.loadStage(this.stageIndex - 1, true);
      }
    });

    this.nextStageBtn = this.createSmallWoodButton('▶', 36, 34, () => {
      unlockAndStartBgm();
      if (this.stageIndex < this.saveData.unlockedStageIndex && this.stageIndex < STAGES.length - 1) {
        playClick();
        this.loadStage(this.stageIndex + 1, true);
      }
    });

    this.stageTitleText = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#fce5a8',
        stroke: '#2a1608',
        strokeThickness: 3,
      })
      .setOrigin(0, 0.5);

    this.grainBadgeIcon = this.add.image(0, 0, 'grain_icon').setOrigin(0.5);
    this.grainBadgeText = this.add
      .text(0, 0, '0', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '20px',
        fontStyle: 'bold',
        color: '#ffe27a',
        stroke: '#2b1608',
        strokeThickness: 3,
      })
      .setOrigin(0, 0.5);

    this.workshopBtn = this.createSmallWoodButton('Workshop', 102, 34, () => {
      unlockAndStartBgm();
      playClick();
      this.callbacks?.onOpenWorkshop();
    });

    this.hintBtn = this.createSmallWoodButton('Hint', 72, 34, () => {
      unlockAndStartBgm();
      this.useHint();
    });

    this.muteBtn = this.createSmallWoodButton('Sound', 74, 34, () => {
      const muted = toggleMute();
      this.saveData.muted = muted;
      this.updateMuteLabel();
      this.callbacks?.onStateChanged();
    });
    this.muteBtnText = this.muteBtn.getData('label') as Phaser.GameObjects.Text;
    this.updateMuteLabel();

    this.topBarContainer.add([
      this.topBarBg,
      this.prevStageBtn,
      this.nextStageBtn,
      this.stageTitleText,
      this.grainBadgeIcon,
      this.grainBadgeText,
      this.workshopBtn,
      this.hintBtn,
      this.muteBtn,
    ]);
  }

  private createSmallWoodButton(
    labelText: string,
    w: number,
    h: number,
    onClick: () => void,
  ): Phaser.GameObjects.Container {
    const c = this.add.container(0, 0);
    const bg = this.add.graphics();
    const drawBg = (hover: boolean) => {
      bg.clear();
      bg.fillStyle(hover ? 0x7c4f28 : 0x563418, 0.96);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      bg.lineStyle(2, 0xc99a44, 1);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
    };
    drawBg(false);
    const label = this.add
      .text(0, 0, labelText, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#fdf3dc',
      })
      .setOrigin(0.5);
    c.add([bg, label]);
    c.setData('label', label);
    c.setSize(w, h);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerover', () => drawBg(true));
    c.on('pointerout', () => drawBg(false));
    c.on('pointerdown', () => {
      c.setScale(0.95);
      onClick();
    });
    c.on('pointerup', () => c.setScale(1));
    return c;
  }

  private createLedgerBoard(): void {
    this.ledgerContainer = this.add.container(0, 0).setDepth(15);
    this.ledgerBg = this.add.graphics();
    this.ledgerHeaderText = this.add
      .text(0, 0, 'RULE LEDGER', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#3f220d',
      })
      .setOrigin(0.5, 0.5);
    this.ledgerCountText = this.add
      .text(0, 0, 'Tests: 0/3', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#6b4322',
      })
      .setOrigin(0.5, 0.5);
    this.ledgerRowsContainer = this.add.container(0, 0);
    this.ledgerContainer.add([
      this.ledgerBg,
      this.ledgerHeaderText,
      this.ledgerCountText,
      this.ledgerRowsContainer,
    ]);
  }

  private createStatusBanner(): void {
    this.statusBanner = this.add.container(0, 0).setDepth(22);
    this.statusBannerBg = this.add.graphics();
    this.statusBannerText = this.add
      .text(0, 0, '', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#fdf3db',
        align: 'center',
      })
      .setOrigin(0.5);
    this.statusBanner.add([this.statusBannerBg, this.statusBannerText]);
  }

  private setStatusMessage(msg: string, tone: 'neutral' | 'warn' | 'success' = 'neutral'): void {
    this.statusBannerText.setText(msg);
    const padX = 20;
    const w = Math.max(240, Math.min(this.scale.width - 32, this.statusBannerText.width + padX * 2));
    const h = 32;
    const fill = tone === 'success' ? 0x2c5e34 : tone === 'warn' ? 0x7d3a1c : 0x3f2411;
    const border = tone === 'success' ? 0x8be28b : tone === 'warn' ? 0xf5b963 : 0xc89b4b;
    this.statusBannerBg.clear();
    this.statusBannerBg.fillStyle(fill, 0.92);
    this.statusBannerBg.fillRoundedRect(-w / 2, -h / 2, w, h, 10);
    this.statusBannerBg.lineStyle(2, border, 1);
    this.statusBannerBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 10);
  }

  private createActionButtons(): void {
    this.testBtn = this.add.container(0, 0).setDepth(20);
    this.testBtnBg = this.add.graphics();
    this.testBtnText = this.add
      .text(0, 0, 'TEST MILL', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#2b1606',
      })
      .setOrigin(0.5);
    this.testBtn.add([this.testBtnBg, this.testBtnText]);
    this.drawTestButton(false);
    this.testBtn.setSize(164, 46);
    this.testBtn.setInteractive({ useHandCursor: true });
    this.testBtn.on('pointerover', () => this.drawTestButton(true));
    this.testBtn.on('pointerout', () => this.drawTestButton(false));
    this.testBtn.on('pointerdown', () => {
      unlockAndStartBgm();
      this.testBtn.setScale(0.95);
      this.testMill();
    });
    this.testBtn.on('pointerup', () => this.testBtn.setScale(1));

    this.dropThreeBtn = this.createSmallWoodButton('Drop 3', 84, 38, () => {
      unlockAndStartBgm();
      this.dropThreeAcorns();
    }).setDepth(20);
  }

  private drawTestButton(hover: boolean): void {
    this.testBtnBg.clear();
    this.testBtnBg.fillStyle(hover ? 0xfbe08a : 0xe6b249, 1);
    this.testBtnBg.fillRoundedRect(-82, -23, 164, 46, 12);
    this.testBtnBg.lineStyle(3, 0x54300e, 1);
    this.testBtnBg.strokeRoundedRect(-82, -23, 164, 46, 12);
  }

  public hasUpgrade(id: UpgradeId): boolean {
    return this.saveData.upgrades.includes(id);
  }

  public refreshUpgradesUI(): void {
    this.grainBadgeText.setText(`${this.saveData.goldenGrain}`);
    this.dropThreeBtn.setVisible(this.hasUpgrade('auto_feeder'));
    this.hintBtn.setVisible(this.hasUpgrade('hint_glass'));
    this.layoutScene(this.scale.width, this.scale.height);
  }

  public updateMuteLabel(): void {
    if (this.muteBtnText) {
      this.muteBtnText.setText(isMuted() ? 'Muted' : 'Sound');
    }
  }

  public loadStage(index: number, persist: boolean): void {
    this.stageIndex = Math.max(0, Math.min(STAGES.length - 1, index));
    this.saveData.currentStageIndex = this.stageIndex;
    this.gateOpen = false;
    this.isTesting = false;
    this.isDropping = false;
    this.hintUsedThisStage = false;
    this.attemptsThisStage = 0;
    this.ledger = [];
    this.slottedGears = new Array(this.currentStage.slots).fill(null);

    this.millGate.setFrame(0);
    this.stageTitleText.setText(
      `Stage ${this.stageIndex + 1}/${STAGES.length}: ${this.currentStage.name}`,
    );
    this.grainBadgeText.setText(`${this.saveData.goldenGrain}`);

    this.prevStageBtn.setAlpha(this.stageIndex > 0 ? 1 : 0.4);
    this.nextStageBtn.setAlpha(
      this.stageIndex < this.saveData.unlockedStageIndex && this.stageIndex < STAGES.length - 1
        ? 1
        : 0.4,
    );

    this.rebuildAcornTray();
    this.rebuildGearSlots();
    this.rebuildGearTray();
    this.renderLedgerRows();
    this.refreshUpgradesUI();

    this.setStatusMessage(
      `Drop acorns into the Mystery Mill, then snap ${this.currentStage.slots === 1 ? '1 gear' : '2 gears'} into your Duplicate Mill!`,
      'neutral',
    );

    this.layoutScene(this.scale.width, this.scale.height);

    if (persist) {
      this.callbacks?.onStateChanged();
    }
  }

  private rebuildAcornTray(): void {
    for (const btn of this.acornButtons) {
      btn.container.destroy();
    }
    this.acornButtons = [];

    for (const val of this.currentStage.acornInputs) {
      const c = this.add.container(0, 0).setDepth(18);
      const sprite = this.add.image(0, 0, 'acorn_token').setOrigin(0.5);
      const label = this.add
        .text(0, 8, `${val}`, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '24px',
          fontStyle: 'bold',
          color: '#341c09',
        })
        .setOrigin(0.5);
      const testedBadge = this.add
        .circle(18, -18, 7, 0x3b8c47, 1)
        .setStrokeStyle(2, 0xf8f0d8)
        .setVisible(false);

      c.add([sprite, label, testedBadge]);
      c.setSize(62, 62);
      c.setInteractive({ useHandCursor: true });

      c.on('pointerover', () => {
        if (!this.isTesting) c.setScale(1.08);
      });
      c.on('pointerout', () => c.setScale(1));
      c.on('pointerdown', () => {
        unlockAndStartBgm();
        this.dropAcorn(val);
      });

      this.acornButtons.push({ value: val, container: c, sprite, label, testedBadge });
    }
  }

  private rebuildGearSlots(): void {
    for (const s of this.gearSlots) {
      s.container.destroy();
    }
    this.gearSlots = [];

    const count = this.currentStage.slots;
    for (let i = 0; i < count; i++) {
      const c = this.add.container(0, 0).setDepth(14);
      const ring = this.add.graphics();
      const gearSprite = this.add.image(0, 0, 'brass_gear').setOrigin(0.5).setVisible(false);
      const gearLabel = this.add
        .text(0, 0, '', {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '20px',
          fontStyle: 'bold',
          color: '#fff2c2',
          stroke: '#241205',
          strokeThickness: 4,
        })
        .setOrigin(0.5)
        .setVisible(false);
      const emptyLabel = this.add
        .text(0, 0, count === 1 ? 'GEAR\nSLOT' : `STEP ${i + 1}`, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#f7df9d',
          align: 'center',
        })
        .setOrigin(0.5);

      c.add([ring, gearSprite, gearLabel, emptyLabel]);
      c.setSize(74, 74);
      c.setInteractive({ useHandCursor: true });
      c.on('pointerdown', () => {
        unlockAndStartBgm();
        if (this.isTesting || this.gateOpen) return;
        if (this.slottedGears[i]) {
          playClick();
          this.slottedGears[i] = null;
          this.syncGearSlotVisuals();
          this.resetLedgerStatuses();
          this.callbacks?.onStateChanged();
        }
      });

      this.gearSlots.push({
        index: i,
        container: c,
        ring,
        gearSprite,
        gearLabel,
        emptyLabel,
        worldX: 0,
        worldY: 0,
        radius: 36,
      });
    }
    this.syncGearSlotVisuals();
  }

  private rebuildGearTray(): void {
    for (const btn of this.gearTrayButtons) {
      btn.container.destroy();
    }
    this.gearTrayButtons = [];

    for (const gear of this.currentStage.gearTray) {
      const c = this.add.container(0, 0).setDepth(19);
      const sprite = this.add.image(0, 0, 'brass_gear').setOrigin(0.5);
      const label = this.add
        .text(0, 0, gear.label, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '20px',
          fontStyle: 'bold',
          color: '#fff2c6',
          stroke: '#241205',
          strokeThickness: 4,
        })
        .setOrigin(0.5);
      c.add([sprite, label]);
      c.setSize(64, 64);
      c.setInteractive({ useHandCursor: true, draggable: true });

      const entry: GearTrayButton = {
        gear,
        container: c,
        sprite,
        label,
        homeX: 0,
        homeY: 0,
      };

      let wasDragged = false;
      c.on('pointerover', () => {
        if (!this.isTesting) c.setScale(1.08);
      });
      c.on('pointerout', () => c.setScale(1));
      c.on('pointerdown', () => {
        unlockAndStartBgm();
        wasDragged = false;
      });
      c.on('dragstart', () => {
        if (this.isTesting || this.gateOpen) return;
        c.setDepth(28);
        c.setScale(1.12);
      });
      c.on('drag', (_ptr: Phaser.Input.Pointer, dragX: number, dragY: number) => {
        if (this.isTesting || this.gateOpen) return;
        if (Phaser.Math.Distance.Between(entry.homeX, entry.homeY, dragX, dragY) > 10) {
          wasDragged = true;
        }
        c.setPosition(dragX, dragY);
      });
      c.on('dragend', () => {
        c.setDepth(19);
        c.setScale(1);
        if (wasDragged) {
          // Check proximity to any gear slot
          let droppedSlot = -1;
          let bestDist = 72;
          for (const slot of this.gearSlots) {
            const d = Phaser.Math.Distance.Between(c.x, c.y, slot.worldX, slot.worldY);
            if (d < bestDist) {
              bestDist = d;
              droppedSlot = slot.index;
            }
          }
          if (droppedSlot >= 0) {
            this.assignGearToSlot(gear, droppedSlot);
          }
        } else {
          // Simple click/tap snaps into next empty slot (or last slot if full)
          this.selectGear(gear.id);
        }
        this.tweens.add({
          targets: c,
          x: entry.homeX,
          y: entry.homeY,
          duration: 140,
          ease: 'Back.easeOut',
        });
      });

      this.gearTrayButtons.push(entry);
    }
  }

  public selectGear(gearId: string, slotIndex?: number): void {
    if (this.isTesting || this.gateOpen) return;
    const gear = this.currentStage.gearTray.find((g) => g.id === gearId);
    if (!gear) return;

    let targetSlot = slotIndex;
    if (targetSlot === undefined) {
      const emptyIdx = this.slottedGears.findIndex((g) => g === null);
      targetSlot = emptyIdx >= 0 ? emptyIdx : this.slottedGears.length - 1;
    }
    if (targetSlot < 0 || targetSlot >= this.slottedGears.length) return;
    this.assignGearToSlot(gear, targetSlot);
  }

  private assignGearToSlot(gear: GearOp, slotIndex: number): void {
    this.slottedGears[slotIndex] = gear;
    playGearSnap();
    this.syncGearSlotVisuals();
    this.resetLedgerStatuses();

    const slot = this.gearSlots[slotIndex];
    if (slot) {
      this.tweens.add({
        targets: slot.gearSprite,
        angle: slot.gearSprite.angle + 36,
        scaleX: { from: slot.gearSprite.scaleX * 1.22, to: slot.gearSprite.scaleX },
        scaleY: { from: slot.gearSprite.scaleY * 1.22, to: slot.gearSprite.scaleY },
        duration: 220,
        ease: 'Back.easeOut',
      });
    }
    this.callbacks?.onStateChanged();
  }

  private syncGearSlotVisuals(): void {
    for (const slot of this.gearSlots) {
      const assigned = this.slottedGears[slot.index];
      const r = slot.radius;
      slot.ring.clear();
      if (assigned) {
        slot.ring.fillStyle(0x2d1a0b, 0.72);
        slot.ring.fillCircle(0, 0, r);
        slot.ring.lineStyle(3, 0xf2c45a, 0.95);
        slot.ring.strokeCircle(0, 0, r);
        slot.gearSprite.setVisible(true);
        if (this.hasUpgrade('polished_cogs')) {
          slot.gearSprite.setTint(0xfff0b0);
        } else {
          slot.gearSprite.clearTint();
        }
        slot.gearLabel.setText(assigned.label).setVisible(true);
        slot.emptyLabel.setVisible(false);
      } else {
        slot.ring.fillStyle(0x211308, 0.78);
        slot.ring.fillCircle(0, 0, r);
        slot.ring.lineStyle(2.5, 0xc99a44, 0.85);
        slot.ring.strokeCircle(0, 0, r);
        slot.gearSprite.setVisible(false);
        slot.gearLabel.setVisible(false);
        slot.emptyLabel.setVisible(true);
      }
    }
  }

  private resetLedgerStatuses(): void {
    for (const row of this.ledger) {
      row.duplicateOutput = null;
      row.status = 'pending';
    }
    this.renderLedgerRows();
  }

  public dropAcorn(value: number): void {
    if (this.isTesting || this.gateOpen) return;
    if (!this.currentStage.acornInputs.includes(value)) return;

    const btn = this.acornButtons.find((b) => b.value === value);
    const startX = btn ? btn.container.x : this.mysteryHopperPos.x - 60;
    const startY = btn ? btn.container.y : this.mysteryHopperPos.y + 80;

    playDrop();
    this.wheelSpinBoost = 2.6;
    this.isDropping = true;

    // Create flying acorn token
    const flyAcorn = this.add.container(startX, startY).setDepth(24);
    const sp = this.add.image(0, 0, 'acorn_token').setScale(0.22);
    const txt = this.add
      .text(0, 5, `${value}`, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#341c09',
      })
      .setOrigin(0.5);
    flyAcorn.add([sp, txt]);

    // Arc into the Mystery Mill hopper
    const midX = (startX + this.mysteryHopperPos.x) * 0.5;
    const midY = Math.min(startY, this.mysteryHopperPos.y) - 54;

    this.tweens.add({
      targets: flyAcorn,
      x: midX,
      y: midY,
      duration: 170,
      ease: 'Sine.easeOut',
      onComplete: () => {
        this.tweens.add({
          targets: flyAcorn,
          x: this.mysteryHopperPos.x,
          y: this.mysteryHopperPos.y,
          scaleX: 0.55,
          scaleY: 0.55,
          alpha: 0.3,
          duration: 150,
          ease: 'Sine.easeIn',
          onComplete: () => {
            flyAcorn.destroy();
            this.processMysteryMillOutput(value);
          },
        });
      },
    });
  }

  private dropThreeAcorns(): void {
    if (this.isTesting || this.gateOpen) return;
    const untested = this.currentStage.acornInputs.filter(
      (v) => !this.ledger.some((r) => r.input === v),
    );
    const batch = (untested.length >= 3 ? untested : this.currentStage.acornInputs).slice(0, 3);
    batch.forEach((v, idx) => {
      this.time.delayedCall(idx * 240, () => {
        if (!this.gateOpen && !this.isTesting) {
          this.dropAcorn(v);
        }
      });
    });
  }

  private processMysteryMillOutput(inputVal: number): void {
    const outVal = evaluateRule(inputVal, this.currentStage.hiddenRule) ?? inputVal;

    // Gentle mill rumble + gear tick
    playGearTick();
    this.tweens.add({
      targets: this.mysteryMill,
      scaleX: this.mysteryMill.scaleX * 1.03,
      scaleY: this.mysteryMill.scaleY * 0.97,
      yoyo: true,
      duration: 95,
      repeat: 1,
    });

    // Pop out finished token from chute -> fly to ledger
    const token = this.add.container(this.mysteryChutePos.x, this.mysteryChutePos.y).setDepth(24);
    const sp = this.add.image(0, 0, 'finished_token').setScale(0.22);
    const txt = this.add
      .text(0, 0, `${outVal}`, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#3c210b',
      })
      .setOrigin(0.5);
    token.add([sp, txt]);

    this.tweens.add({
      targets: token,
      x: this.ledgerCenterPos.x,
      y: this.ledgerCenterPos.y,
      scaleX: { from: 0.7, to: 1.05 },
      scaleY: { from: 0.7, to: 1.05 },
      duration: 260,
      ease: 'Cubic.easeOut',
      onComplete: () => {
        token.destroy();
        this.isDropping = false;
        this.stampLedgerEntry(inputVal, outVal);
      },
    });
  }

  private stampLedgerEntry(inputVal: number, expectedOutput: number): void {
    playStamp();
    const existing = this.ledger.find((e) => e.input === inputVal);
    if (!existing) {
      this.ledger.push({
        input: inputVal,
        expectedOutput,
        duplicateOutput: null,
        status: 'pending',
      });
      this.ledger.sort((a, b) => a.input - b.input);
    } else {
      existing.duplicateOutput = null;
      existing.status = 'pending';
    }

    const btn = this.acornButtons.find((b) => b.value === inputVal);
    if (btn) btn.testedBadge.setVisible(true);

    this.renderLedgerRows(inputVal);

    if (this.ledger.length >= this.currentStage.minTestsRequired) {
      this.setStatusMessage(
        'Great data! Snap gears into the Duplicate Mill and click TEST MILL.',
        'neutral',
      );
    } else {
      const rem = this.currentStage.minTestsRequired - this.ledger.length;
      this.setStatusMessage(
        `Stamped ${inputVal} → ${expectedOutput}. Drop ${rem} more acorn${rem > 1 ? 's' : ''} to unlock testing!`,
        'neutral',
      );
    }

    this.callbacks?.onStateChanged();
  }

  private renderLedgerRows(highlightInput?: number): void {
    this.ledgerRowsContainer.removeAll(true);

    const w = this.ledgerContainer.getData('boardW') || 220;
    const h = this.ledgerContainer.getData('boardH') || 240;
    const topOffset = -h / 2 + 54;
    const rowH = Math.min(28, (h - 68) / 6);

    const req = this.currentStage.minTestsRequired;
    this.ledgerCountText.setText(`Tests: ${this.ledger.length}/${req}`);
    this.ledgerCountText.setColor(this.ledger.length >= req ? '#2a6f37' : '#7a4a22');

    if (this.ledger.length === 0) {
      const empty = this.add
        .text(0, 12, 'Click an acorn\nto test the mill!', {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '14px',
          color: '#7c5a38',
          align: 'center',
        })
        .setOrigin(0.5);
      this.ledgerRowsContainer.add(empty);
      return;
    }

    this.ledger.forEach((entry, idx) => {
      const ry = topOffset + idx * rowH + rowH * 0.5;
      const rowBg = this.add.graphics();
      let fillColor = idx % 2 === 0 ? 0xe7d2a6 : 0xf2e3c2;
      if (entry.status === 'match') fillColor = 0xc9ebc6;
      if (entry.status === 'mismatch') fillColor = 0xf7c5b4;
      if (highlightInput === entry.input && entry.status === 'pending') fillColor = 0xfce7a6;

      rowBg.fillStyle(fillColor, 0.95);
      rowBg.fillRoundedRect(-w / 2 + 12, ry - rowH * 0.44, w - 24, rowH * 0.88, 6);

      const inTxt = this.add
        .text(-w * 0.31, ry, `${entry.input}`, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '16px',
          fontStyle: 'bold',
          color: '#3a200c',
        })
        .setOrigin(0.5);

      const arrowTxt = this.add
        .text(-w * 0.14, ry, '→', {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '15px',
          fontStyle: 'bold',
          color: '#7c4c24',
        })
        .setOrigin(0.5);

      const outTxt = this.add
        .text(w * 0.04, ry, `${entry.expectedOutput}`, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '16px',
          fontStyle: 'bold',
          color: '#2c1708',
        })
        .setOrigin(0.5);

      let resultStr = '•';
      let resultColor = '#8a6c4b';
      if (entry.status === 'match') {
        resultStr = '✓';
        resultColor = '#1f7a34';
      } else if (entry.status === 'mismatch') {
        resultStr = `✗ ${entry.duplicateOutput}`;
        resultColor = '#b32d18';
      }

      const resTxt = this.add
        .text(w * 0.31, ry, resultStr, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '14px',
          fontStyle: 'bold',
          color: resultColor,
        })
        .setOrigin(0.5);

      this.ledgerRowsContainer.add([rowBg, inTxt, arrowTxt, outTxt, resTxt]);
    });
  }

  public testMill(): void {
    if (this.isTesting || this.gateOpen) return;

    if (this.ledger.length < this.currentStage.minTestsRequired) {
      playClick();
      const rem = this.currentStage.minTestsRequired - this.ledger.length;
      this.setStatusMessage(
        `Drop ${rem} more acorn${rem > 1 ? 's' : ''} into the Mystery Mill before testing!`,
        'warn',
      );
      this.pulseAcornTray();
      return;
    }

    if (this.slottedGears.some((g) => g === null)) {
      playClick();
      this.setStatusMessage(
        `Snap a brass gear into ${this.currentStage.slots === 1 ? 'the gear slot' : 'both gear slots'} first!`,
        'warn',
      );
      this.pulseEmptySlots();
      return;
    }

    this.isTesting = true;
    this.attemptsThisStage++;
    this.setStatusMessage('Testing your Duplicate Mill gears...', 'neutral');

    // Spin the slotted gears smoothly
    const spinSpeed = this.hasUpgrade('polished_cogs') ? 540 : 360;
    for (const slot of this.gearSlots) {
      this.tweens.add({
        targets: slot.gearSprite,
        angle: slot.gearSprite.angle + (slot.index % 2 === 0 ? spinSpeed : -spinSpeed),
        duration: Math.max(450, this.ledger.length * 160 + 220),
        ease: 'Cubic.easeInOut',
      });
    }

    // Evaluate each ledger entry sequentially
    let allMatched = true;
    this.ledger.forEach((entry, idx) => {
      this.time.delayedCall(idx * 150 + 120, () => {
        playGearTick();
        const dupOut = evaluateRule(entry.input, this.slottedGears);
        entry.duplicateOutput = dupOut;
        const matched = dupOut !== null && Math.abs(dupOut - entry.expectedOutput) < 0.001;
        entry.status = matched ? 'match' : 'mismatch';
        if (!matched) allMatched = false;
        this.renderLedgerRows();
      });
    });

    const totalDelay = this.ledger.length * 150 + 300;
    this.time.delayedCall(totalDelay, () => {
      // Also verify mathematical equivalence against all stage inputs so a lucky subset can't slip through
      if (allMatched) {
        const equivalent = this.currentStage.acornInputs.every((x) => {
          const exp = evaluateRule(x, this.currentStage.hiddenRule);
          const got = evaluateRule(x, this.slottedGears);
          return exp !== null && got !== null && Math.abs(exp - got) < 0.001;
        });
        if (!equivalent) {
          allMatched = false;
        }
      }

      this.isTesting = false;
      if (allMatched) {
        this.handleStageSuccess();
      } else {
        this.handleStageMismatch();
      }
      this.callbacks?.onStateChanged();
    });
  }

  private handleStageMismatch(): void {
    playSmoke();
    this.setStatusMessage(
      'Puff! Not quite — check the red outputs in the ledger and try adjusting your gears.',
      'warn',
    );

    // Gentle comical wobble on Duplicate Mill
    const baseX = this.duplicateMill.x;
    this.tweens.add({
      targets: this.duplicateMill,
      x: { from: baseX - 5, to: baseX + 5 },
      duration: 65,
      yoyo: true,
      repeat: 2,
      onComplete: () => this.duplicateMill.setX(baseX),
    });

    // Harmless cartoon smoke puffs from copper chimney
    for (let i = 0; i < 8; i++) {
      this.time.delayedCall(i * 55, () => {
        const puff = this.add
          .circle(
            this.dupChimneyPos.x + Phaser.Math.Between(-10, 10),
            this.dupChimneyPos.y,
            Phaser.Math.Between(10, 18),
            0xf6f0e4,
            0.85,
          )
          .setDepth(25);
        this.tweens.add({
          targets: puff,
          x: puff.x + Phaser.Math.Between(-26, 26),
          y: puff.y - Phaser.Math.Between(55, 100),
          scaleX: 2.1,
          scaleY: 2.1,
          alpha: 0,
          duration: 680,
          ease: 'Sine.easeOut',
          onComplete: () => puff.destroy(),
        });
      });
    }
  }

  private handleStageSuccess(): void {
    this.gateOpen = true;
    playGateOpen();
    this.millGate.setFrame(1);
    this.wheelSpinBoost = 3.5;

    const alreadyCleared = this.saveData.completedStages.includes(this.stageIndex);
    const bonus = !alreadyCleared && this.attemptsThisStage === 1 && !this.hintUsedThisStage ? 5 : 0;
    const grainEarned = alreadyCleared ? 5 : this.currentStage.grainReward + bonus;

    this.saveData.goldenGrain += grainEarned;
    if (!alreadyCleared) {
      this.saveData.completedStages.push(this.stageIndex);
    }
    if (this.stageIndex + 1 > this.saveData.unlockedStageIndex && this.stageIndex + 1 < STAGES.length) {
      this.saveData.unlockedStageIndex = this.stageIndex + 1;
    }
    this.grainBadgeText.setText(`${this.saveData.goldenGrain}`);

    this.setStatusMessage(
      `Mill Gate Unlocked! Rule: ${formatRuleSteps(this.currentStage.hiddenRule)} (+${grainEarned} Grain)`,
      'success',
    );

    // Apprentice cheerful hop
    this.tweens.add({
      targets: this.apprentice,
      y: this.apprenticeBaseY - 22,
      duration: 200,
      yoyo: true,
      repeat: 2,
      ease: 'Sine.easeOut',
    });

    // Golden sparkles around Mill Gate
    for (let i = 0; i < 18; i++) {
      const spark = this.add
        .circle(
          this.millGate.x + Phaser.Math.Between(-50, 50),
          this.millGate.y - Phaser.Math.Between(20, 100),
          Phaser.Math.Between(3, 7),
          i % 2 === 0 ? 0xffe478 : 0xfff8d6,
          1,
        )
        .setDepth(26);
      this.tweens.add({
        targets: spark,
        x: spark.x + Phaser.Math.Between(-70, 70),
        y: spark.y - Phaser.Math.Between(40, 110),
        alpha: 0,
        scale: 0.2,
        duration: 850,
        ease: 'Cubic.easeOut',
        onComplete: () => spark.destroy(),
      });
    }

    const isFinal = this.stageIndex >= STAGES.length - 1;
    this.time.delayedCall(900, () => {
      this.callbacks?.onStageCleared(this.currentStage, grainEarned, isFinal);
    });
  }

  private useHint(): void {
    if (this.isTesting || this.gateOpen) return;
    playClick();
    this.hintUsedThisStage = true;
    const rule = this.currentStage.hiddenRule;
    // Reveal the first slot that doesn't match the hidden rule
    let revealIdx = 0;
    for (let i = 0; i < rule.length; i++) {
      const g = this.slottedGears[i];
      if (!g || g.op !== rule[i].op || g.value !== rule[i].value) {
        revealIdx = i;
        break;
      }
    }
    const targetStep = rule[revealIdx];
    const gear = this.currentStage.gearTray.find(
      (g) => g.op === targetStep.op && g.value === targetStep.value,
    );
    if (gear) {
      this.assignGearToSlot(gear, revealIdx);
      this.setStatusMessage(
        `Hint Glass: Step ${revealIdx + 1} uses the (${gear.label}) gear!`,
        'neutral',
      );
    }
  }

  private pulseAcornTray(): void {
    for (const b of this.acornButtons) {
      this.tweens.add({
        targets: b.container,
        scaleX: 1.12,
        scaleY: 1.12,
        yoyo: true,
        duration: 130,
      });
    }
  }

  private pulseEmptySlots(): void {
    for (const s of this.gearSlots) {
      if (!this.slottedGears[s.index]) {
        this.tweens.add({
          targets: s.container,
          scaleX: 1.14,
          scaleY: 1.14,
          yoyo: true,
          duration: 140,
        });
      }
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.elapsedTime += dt;

    // Spin waterwheel continuously, faster when acorns drop
    this.wheelSpinBoost = Math.max(0, this.wheelSpinBoost - dt * 1.4);
    const wheelSpeed = 24 + this.wheelSpinBoost * 55;
    if (this.waterwheel) {
      this.waterwheel.angle += wheelSpeed * dt;
    }

    // Subtle apprentice idle breathing when not hopping
    if (this.apprentice && !this.gateOpen) {
      const baseScale = this.apprentice.getData('baseScale') || 0.5;
      this.apprentice.setScale(baseScale, baseScale * (1 + Math.sin(this.elapsedTime * 2.4) * 0.014));
    }

    // Drift dust motes
    const w = this.scale.width;
    const h = this.scale.height;
    for (const m of this.dustMotes) {
      m.gfx.x += m.vx * dt;
      m.gfx.y += (m.vy + Math.sin(this.elapsedTime * 1.5 + m.phase) * 5) * dt;
      if (m.gfx.x > w + 10) m.gfx.x = -10;
      if (m.gfx.y < -10) m.gfx.y = h + 10;
      if (m.gfx.y > h + 10) m.gfx.y = -10;
    }
  }

  private layoutScene(w: number, h: number): void {
    if (!this.bgImage || w <= 0 || h <= 0) return;

    const compact = h < 480 || w < 880;
    const topBarH = compact ? 44 : 54;

    // 1. Cover background cleanly
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);

    // 2. Top HUD Bar
    this.topBarBg.clear();
    this.topBarBg.fillStyle(0x2f1b0d, 0.88);
    this.topBarBg.fillRect(0, 0, w, topBarH);
    this.topBarBg.lineStyle(2, 0xc89b4b, 0.9);
    this.topBarBg.lineBetween(0, topBarH, w, topBarH);

    const barY = topBarH * 0.5;
    const leftSafe = w < 600 ? 12 : 18;
    const btnScale = compact ? 0.85 : 1;

    this.prevStageBtn.setPosition(leftSafe + 18 * btnScale, barY).setScale(btnScale);
    this.nextStageBtn.setPosition(leftSafe + 58 * btnScale, barY).setScale(btnScale);
    this.stageTitleText
      .setPosition(leftSafe + 86 * btnScale, barY)
      .setFontSize(compact ? '15px' : '20px');

    // Right side HUD items packed cleanly right-to-left
    let cursorX = w - 14;
    this.muteBtn.setScale(btnScale);
    cursorX -= 37 * btnScale;
    this.muteBtn.setPosition(cursorX, barY);
    cursorX -= 44 * btnScale;

    if (this.hintBtn.visible) {
      this.hintBtn.setScale(btnScale);
      cursorX -= 36 * btnScale;
      this.hintBtn.setPosition(cursorX, barY);
      cursorX -= 44 * btnScale;
    }

    this.workshopBtn.setScale(btnScale);
    cursorX -= 51 * btnScale;
    this.workshopBtn.setPosition(cursorX, barY);
    cursorX -= 62 * btnScale;

    this.grainBadgeText.setFontSize(compact ? '16px' : '20px');
    const grainTextW = Math.max(26, this.grainBadgeText.width);
    cursorX -= grainTextW;
    this.grainBadgeText.setPosition(cursorX, barY);
    this.grainBadgeIcon
      .setPosition(cursorX - 18 * btnScale, barY)
      .setScale(compact ? 0.11 : 0.14);

    // 3. Status Banner directly below Top Bar
    const bannerY = topBarH + (compact ? 20 : 26);
    this.statusBanner.setPosition(w * 0.5, bannerY);
    this.statusBanner.setScale(compact ? 0.86 : 1);

    // 4. Three-Column Workshop Playfield
    const trayH = compact ? 68 : 88;
    const groundY = h - trayH - (compact ? 14 : 22);
    const usableH = Math.max(160, groundY - (bannerY + 22));

    const leftX = w * 0.22;
    const centerX = w * 0.50;
    const rightX = w * 0.78;

    // Mill scale sized cleanly to fit usable height & column width
    const millTargetH = Math.min(usableH * 0.86, w * 0.24, 340);
    const millScale = millTargetH / 415; // mystery_mill body is ~415px tall in 512 canvas

    // Mystery Mill (left)
    this.mysteryMill.setPosition(leftX, groundY).setScale(millScale);
    this.mysteryPlaque
      .setPosition(leftX, groundY - millTargetH - (compact ? 8 : 14))
      .setScale(compact ? 0.78 : 0.92);

    // Waterwheel tucked behind left edge of Mystery Mill
    const wheelScale = (millTargetH * 0.68) / 265;
    this.waterwheel
      .setPosition(leftX - millTargetH * 0.34, groundY - millTargetH * 0.34)
      .setScale(wheelScale);

    // Apprentice standing to the far left of the Mystery Mill
    const appScale = (millTargetH * 0.68) / 360;
    this.apprenticeBaseY = groundY + 4;
    this.apprentice
      .setPosition(Math.max(44, leftX - millTargetH * 0.56), this.apprenticeBaseY)
      .setScale(appScale)
      .setData('baseScale', appScale);

    // Mystery Mill hopper & chute world coordinates
    this.mysteryHopperPos = {
      x: leftX,
      y: groundY - millTargetH * 0.86,
    };
    this.mysteryChutePos = {
      x: leftX + millTargetH * 0.32,
      y: groundY - millTargetH * 0.35,
    };

    // Duplicate Mill (right)
    const dupScale = millTargetH / 385; // duplicate_mill body is ~385px tall in 512 canvas
    this.duplicateMill.setPosition(rightX, groundY).setScale(dupScale);
    this.duplicatePlaque
      .setPosition(rightX, groundY - millTargetH - (compact ? 8 : 14))
      .setScale(compact ? 0.78 : 0.92);

    this.dupHopperPos = {
      x: rightX,
      y: groundY - millTargetH * 0.86,
    };
    this.dupChimneyPos = {
      x: rightX + millTargetH * 0.22,
      y: groundY - millTargetH * 0.96,
    };

    // Position Gear Slots centered inside Duplicate Mill's recessed gearbox cavity
    // (In duplicate_mill.png 512x512, gearbox is x0:149..310 -> center X = 229.5 vs 256 = -26.5px)
    const cavityCenterX = rightX - 26.5 * dupScale;
    const cavityCenterY = groundY - millTargetH * 0.49;
    const slotRadius = Math.max(23, Math.min(35, millTargetH * 0.135));
    const gearSpriteScale = (slotRadius * 2.12) / 247;

    if (this.gearSlots.length === 1) {
      const s = this.gearSlots[0];
      s.worldX = cavityCenterX;
      s.worldY = cavityCenterY;
      s.radius = slotRadius;
      s.container.setPosition(s.worldX, s.worldY);
      s.gearSprite.setScale(gearSpriteScale);
      s.gearLabel.setFontSize(compact ? '15px' : '20px');
      this.slotArrowText.setVisible(false);
    } else if (this.gearSlots.length === 2) {
      const offset = slotRadius * 1.12;
      this.gearSlots.forEach((s, idx) => {
        s.worldX = cavityCenterX + (idx === 0 ? -offset : offset);
        s.worldY = cavityCenterY;
        s.radius = slotRadius * 0.88;
        s.container.setPosition(s.worldX, s.worldY);
        s.gearSprite.setScale(gearSpriteScale * 0.88);
        s.gearLabel.setFontSize(compact ? '14px' : '18px');
      });
      this.slotArrowText.setPosition(cavityCenterX, cavityCenterY - slotRadius * 1.15).setVisible(true);
    }
    this.syncGearSlotVisuals();

    // Mill Gate (upper center) + Ledger Board (center)
    const gateScale = Math.min((usableH * 0.42) / 241, (w * 0.22) / 280);
    const gateBottomY = bannerY + 26 + gateScale * 241;
    this.millGate.setPosition(centerX, gateBottomY).setScale(gateScale);

    const ledgerW = Math.max(185, Math.min(256, w * 0.24));
    const ledgerTop = gateBottomY + 6;
    const ledgerH = Math.max(145, Math.min(238, groundY - ledgerTop + 12));
    const ledgerY = ledgerTop + ledgerH * 0.5;
    this.ledgerCenterPos = { x: centerX, y: ledgerY };

    this.ledgerContainer.setPosition(centerX, ledgerY);
    this.ledgerContainer.setData('boardW', ledgerW);
    this.ledgerContainer.setData('boardH', ledgerH);

    this.ledgerBg.clear();
    this.ledgerBg.fillStyle(0xf6e8c8, 0.96);
    this.ledgerBg.fillRoundedRect(-ledgerW / 2, -ledgerH / 2, ledgerW, ledgerH, 12);
    this.ledgerBg.lineStyle(4, 0x6b4322, 1);
    this.ledgerBg.strokeRoundedRect(-ledgerW / 2, -ledgerH / 2, ledgerW, ledgerH, 12);
    this.ledgerBg.lineStyle(2, 0xc89b4b, 0.9);
    this.ledgerBg.strokeRoundedRect(-ledgerW / 2 + 5, -ledgerH / 2 + 5, ledgerW - 10, ledgerH - 10, 8);

    this.ledgerHeaderText.setPosition(0, -ledgerH / 2 + 20).setFontSize(compact ? '15px' : '18px');
    this.ledgerCountText.setPosition(0, -ledgerH / 2 + 39).setFontSize(compact ? '11px' : '13px');
    this.renderLedgerRows();

    // 5. Bottom Trays & Action Buttons
    const trayY = h - trayH * 0.5 - 4;
    const trayBoxH = compact ? 54 : 70;
    const acornCount = this.acornButtons.length;
    const acornSpan = Math.min(w * 0.36, acornCount * (compact ? 48 : 64));
    const acornStartX = leftX - acornSpan * 0.5 + acornSpan / (acornCount * 2);
    const acornScale = compact ? 0.19 : 0.25;

    this.acornTrayBg.clear();
    this.acornTrayBg.fillStyle(0x2e1a0c, 0.82);
    this.acornTrayBg.fillRoundedRect(leftX - acornSpan * 0.5 - 12, trayY - trayBoxH / 2, acornSpan + 24, trayBoxH, 14);
    this.acornTrayBg.lineStyle(2, 0xc89b4b, 0.85);
    this.acornTrayBg.strokeRoundedRect(leftX - acornSpan * 0.5 - 12, trayY - trayBoxH / 2, acornSpan + 24, trayBoxH, 14);

    this.acornButtons.forEach((b, i) => {
      const bx = acornStartX + i * (acornSpan / acornCount);
      b.container.setPosition(bx, trayY);
      b.sprite.setScale(acornScale);
      b.label.setFontSize(compact ? '18px' : '23px');
      b.label.setY(compact ? 5 : 7);
    });

    const gearCount = this.gearTrayButtons.length;
    const gearSpan = Math.min(w * 0.36, gearCount * (compact ? 50 : 66));
    const gearStartX = rightX - gearSpan * 0.5 + gearSpan / (gearCount * 2);
    const gearTrayScale = compact ? 0.20 : 0.26;

    this.gearTrayBg.clear();
    this.gearTrayBg.fillStyle(0x2e1a0c, 0.82);
    this.gearTrayBg.fillRoundedRect(rightX - gearSpan * 0.5 - 12, trayY - trayBoxH / 2, gearSpan + 24, trayBoxH, 14);
    this.gearTrayBg.lineStyle(2, 0xc89b4b, 0.85);
    this.gearTrayBg.strokeRoundedRect(rightX - gearSpan * 0.5 - 12, trayY - trayBoxH / 2, gearSpan + 24, trayBoxH, 14);

    this.gearTrayButtons.forEach((b, i) => {
      const gx = gearStartX + i * (gearSpan / gearCount);
      b.homeX = gx;
      b.homeY = trayY;
      b.container.setPosition(gx, trayY);
      b.sprite.setScale(gearTrayScale);
      b.label.setFontSize(compact ? '14px' : '18px');
    });

    // Test Mill button centered in bottom strip
    this.testBtn.setPosition(centerX, trayY).setScale(compact ? 0.84 : 1);
    this.dropThreeBtn
      .setPosition(leftX, groundY + (compact ? 6 : 10))
      .setScale(compact ? 0.78 : 0.9);
  }
}
