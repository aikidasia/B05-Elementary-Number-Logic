import Phaser from 'phaser';
import { AudioManager } from '../audio';
import { CAR_COLORS, getLevelConfig } from '../levels';
import {
  DEFAULT_SAVE,
  hidePlatformGamepad,
  isCoarsePointer,
  loadSaveData,
  persistSaveData,
  registerAutoSave,
  triggerHaptic,
} from '../platform';
import { getDecomposition, getPatternTextureKey } from '../subitizePatterns';
import {
  GameScreen,
  GameStateSnapshot,
  LevelConfig,
  PlaySubState,
  SaveData,
  SubitizePatternType,
} from '../types';

interface ConveyorCrate {
  id: number;
  value: number;
  pattern: SubitizePatternType;
  rainbow: boolean;
  progress: number; // 0 (left chute) to 1 (right bumper)
  spawnTime: number;
  routing: boolean;
  container: Phaser.GameObjects.Container;
  frameImg: Phaser.GameObjects.Image;
  patternImg: Phaser.GameObjects.Image;
  glowRect: Phaser.GameObjects.Graphics;
}

interface TrainCarSlot {
  carNumber: number;
  row: number;
  col: number;
  baseX: number;
  baseY: number;
  width: number;
  height: number;
  loadedCount: number;
  container: Phaser.GameObjects.Container;
  carSprite: Phaser.GameObjects.Image;
  bannerGfx: Phaser.GameObjects.Graphics;
  numText: Phaser.GameObjects.Text;
  switchGfx: Phaser.GameObjects.Graphics;
  switchAngle: number;
  selectRing: Phaser.GameObjects.Graphics;
  cargoGroup: Phaser.GameObjects.Container;
  hitZone: Phaser.GameObjects.Zone;
}

interface LayoutMetrics {
  W: number;
  H: number;
  isCompact: boolean;
  hudH: number;
  beltLeft: number;
  beltRight: number;
  beltY: number;
  beltH: number;
  crateSize: number;
  stationmasterX: number;
  stationmasterY: number;
  stationmasterScale: number;
  tracksTop: number;
  tracksBottom: number;
}

export class StationScene extends Phaser.Scene {
  // Core state
  private screen: GameScreen = 'title';
  private subState: PlaySubState = 'running';
  private paused = false;
  private saveData: SaveData = { ...DEFAULT_SAVE };
  private audio!: AudioManager;
  private unsubscribeAutoSave: () => void = () => {};

  // Run stats
  private level = 1;
  private levelConfig: LevelConfig = getLevelConfig(1);
  private score = 0;
  private lives = 5;
  private readonly maxLives = 5;
  private streak = 0;
  private maxStreak = 0;
  private attempts = 0;
  private correctCount = 0;
  private cratesLoaded = 0;

  // Conveyor & simulation state
  private crates: ConveyorCrate[] = [];
  private nextCrateId = 1;
  private spawnTimer = 0;
  private elapsedTime = 0;
  private beltScroll = 0;
  private lastSpawnValue = -1;
  private selectedCar = 1;
  private replayTimer = 0;
  private departTimer = 0;
  private steamTimer = 0;
  private stationmasterPose = 0;
  private stationmasterPoseTimer = 0;
  private gamepadCooldown = 0;
  private trainOffsetX = 0;

  // Layout
  private layout!: LayoutMetrics;
  private resizeHandler!: (gameSize: Phaser.Structs.Size) => void;

  // Display groups & objects
  private bgImage!: Phaser.GameObjects.Image;
  private conveyorGfx!: Phaser.GameObjects.Graphics;
  private tracksGfx!: Phaser.GameObjects.Graphics;
  private activePointerGfx!: Phaser.GameObjects.Graphics;
  private trainRoot!: Phaser.GameObjects.Container;
  private locomotiveSprite!: Phaser.GameObjects.Image;
  private carSlots: TrainCarSlot[] = [];
  private stationmaster!: Phaser.GameObjects.Sprite;
  private fxLayer!: Phaser.GameObjects.Container;

  // HUD objects
  private hudContainer!: Phaser.GameObjects.Container;
  private hudBgGfx!: Phaser.GameObjects.Graphics;
  private hudLevelText!: Phaser.GameObjects.Text;
  private hudProgBarBg!: Phaser.GameObjects.Rectangle;
  private hudProgBarFill!: Phaser.GameObjects.Rectangle;
  private hudProgText!: Phaser.GameObjects.Text;
  private hudScoreText!: Phaser.GameObjects.Text;
  private hudStreakText!: Phaser.GameObjects.Text;
  private hudTicketsGfx!: Phaser.GameObjects.Graphics;
  private muteBtnContainer!: Phaser.GameObjects.Container;
  private muteBtnText!: Phaser.GameObjects.Text;

  // Overlays
  private titleOverlay!: Phaser.GameObjects.Container;
  private replayOverlay!: Phaser.GameObjects.Container;
  private levelBanner!: Phaser.GameObjects.Container;
  private gameOverOverlay!: Phaser.GameObjects.Container;

  // Keyboard
  private keyHandler!: (ev: KeyboardEvent) => void;

  constructor() {
    super({ key: 'StationScene' });
  }

  init(): void {
    this.screen = 'title';
    this.subState = 'running';
    this.paused = false;
    this.level = 1;
    this.levelConfig = getLevelConfig(1);
    this.score = 0;
    this.lives = this.maxLives;
    this.streak = 0;
    this.maxStreak = 0;
    this.attempts = 0;
    this.correctCount = 0;
    this.cratesLoaded = 0;
    this.crates = [];
    this.carSlots = [];
    this.nextCrateId = 1;
    this.spawnTimer = 0;
    this.elapsedTime = 0;
    this.beltScroll = 0;
    this.lastSpawnValue = -1;
    this.selectedCar = 1;
    this.replayTimer = 0;
    this.departTimer = 0;
    this.steamTimer = 0;
    this.stationmasterPose = 0;
    this.stationmasterPoseTimer = 0;
    this.trainOffsetX = 0;
  }

  create(): void {
    hidePlatformGamepad();

    this.audio = new AudioManager(this, this.saveData.muted);
    this.computeLayout(this.scale.width, this.scale.height);

    // Background
    this.bgImage = this.add.image(0, 0, 'station_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Conveyor graphics & tracks graphics
    this.conveyorGfx = this.add.graphics().setDepth(10);
    this.tracksGfx = this.add.graphics().setDepth(12);
    this.activePointerGfx = this.add.graphics().setDepth(35);

    // Train root container (shifts right during departure)
    this.trainRoot = this.add.container(0, 0).setDepth(20);
    this.locomotiveSprite = this.add.image(0, 0, 'locomotive').setOrigin(0.5, 0.88);
    this.trainRoot.add(this.locomotiveSprite);

    // Stationmaster standing on platform right side
    this.stationmaster = this.add
      .sprite(0, 0, 'stationmaster', 0)
      .setOrigin(0.5, 0.94)
      .setDepth(28);

    // Effects layer for floating scores, stars, steam puffs, tumbling crates
    this.fxLayer = this.add.container(0, 0).setDepth(45);

    // Build HUD & overlays
    this.createHud();
    this.createTitleOverlay();
    this.createReplayOverlay();
    this.createLevelBanner();
    this.createGameOverOverlay();

    // Build initial train cars for Level 1 preview on title screen
    this.rebuildTrainCars();
    this.applyLayout();
    this.refreshHud();

    // Show title screen over live animated station
    this.setScreen('title');

    // Hydrate saved high score & mute asynchronously without blocking boot
    loadSaveData().then((loaded) => {
      if (!this.scene || !this.scene.isActive()) return;
      this.saveData = loaded;
      this.audio.setMuted(loaded.muted);
      this.updateMuteVisual();
      this.refreshHud();
    });

    this.unsubscribeAutoSave = registerAutoSave(() => ({
      ...this.saveData,
      highScore: Math.max(this.saveData.highScore, this.score),
      bestLevel: Math.max(this.saveData.bestLevel, this.level),
      bestStreak: Math.max(this.saveData.bestStreak, this.maxStreak),
      muted: this.audio.isMuted(),
    }));

    // Bind input
    this.keyHandler = (ev: KeyboardEvent) => this.handleKeyDown(ev);
    window.addEventListener('keydown', this.keyHandler);

    // Resize listener
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.computeLayout(gameSize.width, gameSize.height);
      this.applyLayout();
      this.rebuildOverlaysForResize();
    };
    this.scale.on('resize', this.resizeHandler);

    // Register deterministic window.game handle
    this.registerGameHandle();

    // Clean teardown on shutdown
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.resizeHandler);
      window.removeEventListener('keydown', this.keyHandler);
      this.unsubscribeAutoSave();
      this.audio.destroy();
    });
  }

  private computeLayout(width: number, height: number): void {
    const W = Math.max(320, width);
    const H = Math.max(280, height);
    const isCompact = H < 500 || W < 900;
    const hudH = Phaser.Math.Clamp(H * 0.135, 50, 72);

    const beltLeft = Math.max(24, W * 0.045);
    const beltRight = W * 0.78;
    const crateSize = Phaser.Math.Clamp(Math.min(H * 0.165, (beltRight - beltLeft) * 0.16), 54, 108);
    const beltY = hudH + crateSize * 1.12 + (isCompact ? 10 : 18);
    const beltH = Math.max(18, crateSize * 0.26);

    const stationmasterX = W * 0.895;
    const stationmasterScale = Phaser.Math.Clamp((H * 0.27) / 315, 0.24, 0.5);
    // Position boots on a conductor platform aligned just below the conveyor so hat stays clear of HUD
    const stationmasterY = Math.max(hudH + 315 * stationmasterScale + 12, beltY + beltH * 0.5 + 32);

    const tracksTop = Math.max(beltY + beltH * 0.65 + (isCompact ? 12 : 22), H * 0.52);
    const tracksBottom = H - (isCompact ? 10 : 18);

    this.layout = {
      W,
      H,
      isCompact,
      hudH,
      beltLeft,
      beltRight,
      beltY,
      beltH,
      crateSize,
      stationmasterX,
      stationmasterY,
      stationmasterScale,
      tracksTop,
      tracksBottom,
    };
  }

  private applyLayout(): void {
    const { W, H, stationmasterX, stationmasterY, stationmasterScale } = this.layout;

    // Cover-scale background
    const bgScale = Math.max(W / 2048, H / 1024);
    this.bgImage.setPosition(W / 2, H / 2).setScale(bgScale);

    // Position stationmaster
    this.stationmaster.setPosition(stationmasterX, stationmasterY).setScale(stationmasterScale);

    // Layout train cars & locomotive
    this.layoutTrainCars();

    // Redraw static tracks & conveyor
    this.drawTracks();
    this.drawConveyor();

    // Reposition active crates
    this.updateCratePositions();

    // Layout HUD
    this.layoutHud();
  }

  private createHud(): void {
    this.hudContainer = this.add.container(0, 0).setDepth(60);
    this.hudBgGfx = this.add.graphics();
    this.hudContainer.add(this.hudBgGfx);

    this.hudLevelText = this.add
      .text(0, 0, 'LVL 1 · Morning Local', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#5a3114',
      })
      .setOrigin(0, 0.5);

    this.hudProgBarBg = this.add.rectangle(0, 0, 140, 14, 0xd4ae78).setOrigin(0, 0.5);
    this.hudProgBarBg.setStrokeStyle(2, 0x5a3114);
    this.hudProgBarFill = this.add.rectangle(0, 0, 4, 10, 0x4ea358).setOrigin(0, 0.5);

    this.hudProgText = this.add
      .text(0, 0, '0 / 8', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#5a3114',
        fontStyle: 'bold',
      })
      .setOrigin(0, 0.5);

    this.hudScoreText = this.add
      .text(0, 0, 'SCORE 0', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '24px',
        color: '#5a3114',
      })
      .setOrigin(0.5, 0.5);

    this.hudStreakText = this.add
      .text(0, 0, 'STREAK 0 · 100%', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: '#8f4717',
        fontStyle: 'bold',
      })
      .setOrigin(0.5, 0.5);

    this.hudTicketsGfx = this.add.graphics();

    // Mute button
    this.muteBtnContainer = this.add.container(0, 0);
    const muteBg = this.add.graphics();
    muteBg.fillStyle(0xf8e6c1, 1);
    muteBg.fillRoundedRect(-22, -22, 44, 44, 10);
    muteBg.lineStyle(3, 0x5a3114, 1);
    muteBg.strokeRoundedRect(-22, -22, 44, 44, 10);
    this.muteBtnText = this.add
      .text(0, 0, 'SFX', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '15px',
        color: '#5a3114',
      })
      .setOrigin(0.5);
    const muteZone = this.add
      .zone(0, 0, 46, 46)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        const muted = this.audio.toggleMute();
        this.saveData.muted = muted;
        persistSaveData(this.saveData);
        this.updateMuteVisual();
      });
    this.muteBtnContainer.add([muteBg, this.muteBtnText, muteZone]);

    this.hudContainer.add([
      this.hudLevelText,
      this.hudProgBarBg,
      this.hudProgBarFill,
      this.hudProgText,
      this.hudScoreText,
      this.hudStreakText,
      this.hudTicketsGfx,
      this.muteBtnContainer,
    ]);
    this.hudContainer.setScrollFactor(0, 0, true);
  }

  private layoutHud(): void {
    const { W, hudH, isCompact } = this.layout;
    const padX = isCompact ? 12 : 18;
    // Leave top-left host menu breathing room on narrow/touch viewports
    const leftSafe = W < 920 ? 54 : padX;
    const barY = 8;
    const plateH = hudH - 14;
    const midY = barY + plateH / 2;

    this.hudBgGfx.clear();

    // Left plate: Level & Departure Progress
    const leftW = Math.min(isCompact ? 220 : 290, W * 0.34);
    this.drawWoodPlate(this.hudBgGfx, leftSafe, barY, leftW, plateH, 12);

    this.hudLevelText
      .setFontSize(isCompact ? '15px' : '19px')
      .setPosition(leftSafe + 12, barY + plateH * 0.32);

    const progW = Math.max(70, leftW - 76);
    this.hudProgBarBg.setPosition(leftSafe + 12, barY + plateH * 0.72);
    this.hudProgBarBg.setSize(progW, isCompact ? 10 : 12);
    this.hudProgBarFill.setPosition(leftSafe + 14, barY + plateH * 0.72);
    this.hudProgBarFill.height = isCompact ? 6 : 8;
    this.hudProgText
      .setFontSize(isCompact ? '12px' : '14px')
      .setPosition(leftSafe + 18 + progW, barY + plateH * 0.72);

    // Center plate: Score & Streak
    const centerW = Math.min(isCompact ? 175 : 230, W * 0.28);
    const centerX = W / 2 - centerW / 2;
    if (centerX > leftSafe + leftW + 8) {
      this.drawWoodPlate(this.hudBgGfx, centerX, barY, centerW, plateH, 12);
      this.hudScoreText
        .setFontSize(isCompact ? '18px' : '23px')
        .setPosition(W / 2, barY + plateH * 0.34);
      this.hudStreakText
        .setFontSize(isCompact ? '11px' : '13px')
        .setPosition(W / 2, barY + plateH * 0.73);
    } else {
      const shiftedX = leftSafe + leftW + 8;
      this.drawWoodPlate(this.hudBgGfx, shiftedX, barY, centerW, plateH, 12);
      this.hudScoreText
        .setFontSize(isCompact ? '17px' : '21px')
        .setPosition(shiftedX + centerW / 2, barY + plateH * 0.34);
      this.hudStreakText
        .setFontSize(isCompact ? '11px' : '13px')
        .setPosition(shiftedX + centerW / 2, barY + plateH * 0.73);
    }

    // Right: Tickets plate + Mute button
    const muteX = W - padX - 22;
    this.muteBtnContainer.setPosition(muteX, midY);

    const ticketPlateW = isCompact ? 124 : 158;
    const ticketPlateX = muteX - 28 - ticketPlateW;
    this.drawWoodPlate(this.hudBgGfx, ticketPlateX, barY, ticketPlateW, plateH, 12);

    this.drawTickets(ticketPlateX, barY, ticketPlateW, plateH);
    this.refreshHud();
  }

  private drawWoodPlate(
    g: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    w: number,
    h: number,
    r: number
  ): void {
    g.fillStyle(0x4a2b14, 0.22);
    g.fillRoundedRect(x, y + 3, w, h, r);
    g.fillStyle(0xfdf2d6, 0.96);
    g.fillRoundedRect(x, y, w, h, r);
    g.lineStyle(3, 0x6b3e1b, 1);
    g.strokeRoundedRect(x, y, w, h, r);
  }

  private drawTickets(x: number, y: number, w: number, h: number): void {
    this.hudTicketsGfx.clear();
    const count = this.maxLives;
    const gap = w / (count + 0.8);
    const tw = Math.min(20, gap * 0.72);
    const th = Math.min(26, h * 0.56);
    const startX = x + (w - (count - 1) * gap) / 2;
    const cy = y + h / 2;

    for (let i = 0; i < count; i++) {
      const tx = startX + i * gap;
      const active = i < this.lives;
      this.hudTicketsGfx.fillStyle(active ? 0xf2b729 : 0xcbb38b, active ? 1 : 0.55);
      this.hudTicketsGfx.fillRoundedRect(tx - tw / 2, cy - th / 2, tw, th, 4);
      this.hudTicketsGfx.lineStyle(2, active ? 0x5a3114 : 0x8f7450, 1);
      this.hudTicketsGfx.strokeRoundedRect(tx - tw / 2, cy - th / 2, tw, th, 4);
      if (active) {
        this.hudTicketsGfx.fillStyle(0xfff4c2, 1);
        this.hudTicketsGfx.fillCircle(tx, cy, Math.max(2.5, tw * 0.2));
      }
    }
  }

  private updateMuteVisual(): void {
    const muted = this.audio.isMuted();
    this.muteBtnText.setText(muted ? 'OFF' : 'SFX');
    this.muteBtnText.setColor(muted ? '#9b5a3c' : '#2d7a3e');
  }

  private refreshHud(): void {
    const { isCompact } = this.layout;
    const levelLabel = isCompact
      ? `LVL ${this.level}`
      : `LVL ${this.level} · ${this.levelConfig.name}`;
    this.hudLevelText.setText(levelLabel);

    const ratio = Phaser.Math.Clamp(this.cratesLoaded / Math.max(1, this.levelConfig.targetCrates), 0, 1);
    this.hudProgBarFill.width = Math.max(4, (this.hudProgBarBg.width - 4) * ratio);
    this.hudProgText.setText(`${this.cratesLoaded}/${this.levelConfig.targetCrates}`);

    this.hudScoreText.setText(`SCORE ${this.score}`);
    const acc = this.getAccuracy();
    this.hudStreakText.setText(`STREAK ${this.streak} · ${acc}%`);

    // Redraw tickets
    const { W, hudH } = this.layout;
    const padX = isCompact ? 12 : 18;
    const muteX = W - padX - 22;
    const ticketPlateW = isCompact ? 124 : 158;
    const ticketPlateX = muteX - 28 - ticketPlateW;
    this.drawTickets(ticketPlateX, 8, ticketPlateW, hudH - 14);
  }

  private getAccuracy(): number {
    if (this.attempts === 0) return 100;
    return Math.round((this.correctCount / this.attempts) * 100);
  }

  private rebuildTrainCars(): void {
    for (const slot of this.carSlots) {
      slot.container.destroy(true);
    }
    this.carSlots = [];

    const maxNum = this.levelConfig.maxNum;
    for (let num = 1; num <= maxNum; num++) {
      const container = this.add.container(0, 0);
      const carSprite = this.add.image(0, 0, 'train_car').setOrigin(0.5, 0.85);
      const bannerGfx = this.add.graphics();
      const switchGfx = this.add.graphics();
      const selectRing = this.add.graphics();
      const cargoGroup = this.add.container(0, 0);

      const numText = this.add
        .text(0, 0, `${num}`, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '36px',
          color: '#ffffff',
          stroke: '#4a2b14',
          strokeThickness: 6,
        })
        .setOrigin(0.5, 0.5);

      const hitZone = this.add
        .zone(0, 0, 100, 100)
        .setInteractive({ useHandCursor: true })
        .on('pointerdown', () => {
          this.audio.unlockAndStartBgm();
          if (this.screen === 'playing' && this.subState === 'running') {
            this.selectedCar = num;
            this.routeActiveCrateToCar(num);
          }
        })
        .on('pointerover', () => {
          if (this.screen === 'playing' && this.subState === 'running') {
            this.selectedCar = num;
            this.drawCarSelectionRings();
          }
        });

      container.add([cargoGroup, carSprite, bannerGfx, numText, switchGfx, selectRing, hitZone]);
      this.trainRoot.add(container);

      this.carSlots.push({
        carNumber: num,
        row: 0,
        col: num - 1,
        baseX: 0,
        baseY: 0,
        width: 100,
        height: 80,
        loadedCount: 0,
        container,
        carSprite,
        bannerGfx,
        numText,
        switchGfx,
        switchAngle: -0.35,
        selectRing,
        cargoGroup,
        hitZone,
      });
    }

    this.selectedCar = Phaser.Math.Clamp(this.selectedCar, 1, maxNum);
    this.layoutTrainCars();
  }

  private layoutTrainCars(): void {
    const { W, tracksTop, tracksBottom, isCompact } = this.layout;
    const count = this.carSlots.length;
    if (count === 0) return;

    const useTwoRows = count > 5;
    const row0Count = useTwoRows ? 5 : count;
    const row1Count = useTwoRows ? count - 5 : 0;

    const availH = Math.max(120, tracksBottom - tracksTop);
    const padX = Math.max(18, W * 0.035);

    // Reserve right space on row 0 for the locomotive
    const locoSlotFactor = 1.18;
    const maxColsRow0 = row0Count + locoSlotFactor;
    const usableW = W - padX * 2;
    const carSlotW = Math.min(usableW / maxColsRow0, isCompact ? 132 : 178);
    const rowH = useTwoRows ? availH * 0.48 : availH * 0.82;
    const carScale = Math.min((carSlotW * 1.18) / 305, (rowH * 0.85) / 170);

    const row0Y = useTwoRows ? tracksTop + availH * 0.44 : tracksTop + availH * 0.72;
    const row1Y = tracksTop + availH * 0.92;

    const row0TotalW = row0Count * carSlotW + carSlotW * locoSlotFactor;
    const row0StartX = (W - row0TotalW) / 2 + carSlotW * 0.5;

    const row1TotalW = row1Count * carSlotW;
    const row1StartX = (W - row1TotalW) / 2 + carSlotW * 0.5;

    for (const slot of this.carSlots) {
      const isRow1 = useTwoRows && slot.carNumber > 5;
      slot.row = isRow1 ? 1 : 0;
      slot.col = isRow1 ? slot.carNumber - 6 : slot.carNumber - 1;
      slot.baseX = isRow1 ? row1StartX + slot.col * carSlotW : row0StartX + slot.col * carSlotW;
      slot.baseY = isRow1 ? row1Y : row0Y;
      slot.width = carSlotW * 0.92;
      slot.height = rowH * 0.82;

      slot.container.setPosition(slot.baseX, slot.baseY);
      slot.carSprite.setScale(carScale);

      // Colored ribbon & bold numeral centered on the cream side panel
      const panelW = 225 * carScale;
      const panelH = 82 * carScale;
      const panelY = -88 * carScale;
      const color = CAR_COLORS[(slot.carNumber - 1) % CAR_COLORS.length];

      slot.bannerGfx.clear();
      slot.bannerGfx.fillStyle(color, 1);
      slot.bannerGfx.fillRoundedRect(-panelW * 0.44, panelY - panelH * 0.42, panelW * 0.88, panelH * 0.84, 10);
      slot.bannerGfx.lineStyle(2.5, 0x4a2b14, 0.9);
      slot.bannerGfx.strokeRoundedRect(-panelW * 0.44, panelY - panelH * 0.42, panelW * 0.88, panelH * 0.84, 10);

      const fontSize = Math.round(Phaser.Math.Clamp(panelH * 0.72, 22, 46));
      slot.numText.setFontSize(`${fontSize}px`).setPosition(0, panelY + 1);

      // Brass switch lever above the car
      this.drawSwitchLever(slot, carScale);

      // Generous tap/click zone (>= 48x48)
      const hitW = Math.max(54, carSlotW * 0.94);
      const hitH = Math.max(58, rowH * 0.92);
      slot.hitZone.setPosition(0, -hitH * 0.42).setSize(hitW, hitH);
    }

    // Position locomotive at the front (right) of row 0
    const locoX = row0StartX + row0Count * carSlotW + carSlotW * 0.14;
    this.locomotiveSprite.setPosition(locoX, row0Y + 4).setScale(carScale * 1.08);

    this.trainRoot.setPosition(this.trainOffsetX, 0);
    this.drawCarSelectionRings();
  }

  private drawSwitchLever(slot: TrainCarSlot, carScale: number): void {
    const g = slot.switchGfx;
    g.clear();
    const baseY = -150 * carScale;
    const len = Math.max(18, 28 * carScale);
    const tipX = Math.sin(slot.switchAngle) * len;
    const tipY = baseY - Math.cos(slot.switchAngle) * len;

    // Brass base mount
    g.fillStyle(0xc88d32, 1);
    g.fillRoundedRect(-12, baseY - 5, 24, 10, 4);
    g.lineStyle(2, 0x4a2b14, 1);
    g.strokeRoundedRect(-12, baseY - 5, 24, 10, 4);

    // Lever arm
    g.lineStyle(4, 0x5a3114, 1);
    g.beginPath();
    g.moveTo(0, baseY);
    g.lineTo(tipX, tipY);
    g.strokePath();

    // Red wooden knob
    g.fillStyle(0xd9483b, 1);
    g.fillCircle(tipX, tipY, Math.max(5, 7 * carScale));
    g.lineStyle(2, 0x4a2b14, 1);
    g.strokeCircle(tipX, tipY, Math.max(5, 7 * carScale));
  }

  private drawCarSelectionRings(): void {
    for (const slot of this.carSlots) {
      slot.selectRing.clear();
      if (this.screen === 'playing' && this.subState === 'running' && slot.carNumber === this.selectedCar) {
        const s = slot.carSprite.scaleX;
        const w = 312 * s;
        const h = 176 * s;
        slot.selectRing.lineStyle(4, 0xffd147, 0.95);
        slot.selectRing.strokeRoundedRect(-w / 2, -h * 0.92, w, h, 14);
      }
    }
  }

  private drawTracks(): void {
    const g = this.tracksGfx;
    g.clear();
    if (this.carSlots.length === 0) return;

    const { W } = this.layout;
    const rows = new Set(this.carSlots.map((s) => s.baseY));

    rows.forEach((railY) => {
      // Wooden sleepers (ties)
      g.fillStyle(0x8a562a, 1);
      g.lineStyle(1.5, 0x4a2b14, 0.8);
      for (let x = 8; x < W; x += 34) {
        g.fillRoundedRect(x, railY - 4, 18, 12, 3);
        g.strokeRoundedRect(x, railY - 4, 18, 12, 3);
      }
      // Twin warm-steel rails
      g.fillStyle(0x6e6a65, 1);
      g.fillRect(0, railY - 6, W, 5);
      g.fillStyle(0xc8c0b4, 1);
      g.fillRect(0, railY - 6, W, 2);
      g.fillStyle(0x4a2b14, 0.35);
      g.fillRect(0, railY + 7, W, 4);
    });
  }

  private drawConveyor(): void {
    const g = this.conveyorGfx;
    const { beltLeft, beltRight, beltY, beltH, crateSize, stationmasterX, stationmasterY } = this.layout;
    const beltW = beltRight - beltLeft;
    g.clear();

    // Wooden conductor platform/podium under the stationmaster so boots are grounded
    const podW = 104;
    const podH = 18;
    const podY = stationmasterY - 10;
    g.fillStyle(0x6b3e1b, 1);
    g.lineStyle(2.5, 0x4a2b14, 1);
    g.fillRect(stationmasterX - 34, podY + podH - 2, 12, 26);
    g.strokeRect(stationmasterX - 34, podY + podH - 2, 12, 26);
    g.fillRect(stationmasterX + 22, podY + podH - 2, 12, 26);
    g.strokeRect(stationmasterX + 22, podY + podH - 2, 12, 26);
    g.fillStyle(0xc98c44, 1);
    g.fillRoundedRect(stationmasterX - podW / 2, podY, podW, podH, 6);
    g.strokeRoundedRect(stationmasterX - podW / 2, podY, podW, podH, 6);

    // Wooden support legs under conveyor
    g.fillStyle(0x8e5628, 1);
    g.lineStyle(2.5, 0x4a2b14, 1);
    const legPositions = [beltLeft + 26, beltLeft + beltW * 0.5, beltRight - 26];
    for (const lx of legPositions) {
      g.fillRect(lx - 7, beltY + beltH * 0.4, 14, 24);
      g.strokeRect(lx - 7, beltY + beltH * 0.4, 14, 24);
    }

    // Conveyor frame body
    g.fillStyle(0x7c4a21, 1);
    g.fillRoundedRect(beltLeft - 10, beltY - beltH / 2, beltW + 20, beltH, beltH / 2);
    g.lineStyle(3, 0x4a2b14, 1);
    g.strokeRoundedRect(beltLeft - 10, beltY - beltH / 2, beltW + 20, beltH, beltH / 2);

    // Moving wooden slats along the top surface
    const slatSpacing = 32;
    const offset = ((this.beltScroll * 180) % slatSpacing + slatSpacing) % slatSpacing;
    g.fillStyle(0xd49a52, 1);
    for (let x = beltLeft + offset; x < beltRight - 8; x += slatSpacing) {
      g.fillRoundedRect(x - 6, beltY - beltH / 2 + 2, 12, beltH * 0.42, 3);
    }

    // Brass rollers inside belt
    const rollerCount = Math.max(5, Math.floor(beltW / 86));
    for (let i = 0; i <= rollerCount; i++) {
      const rx = beltLeft + (beltW * i) / rollerCount;
      const r = beltH * 0.34;
      g.fillStyle(0xe8b648, 1);
      g.fillCircle(rx, beltY + 1, r);
      g.lineStyle(2, 0x5a3114, 1);
      g.strokeCircle(rx, beltY + 1, r);
      // Rotating spoke
      const ang = this.beltScroll * 6.5 + i;
      g.lineStyle(2, 0x5a3114, 1);
      g.beginPath();
      g.moveTo(rx - Math.cos(ang) * (r * 0.65), beltY + 1 - Math.sin(ang) * (r * 0.65));
      g.lineTo(rx + Math.cos(ang) * (r * 0.65), beltY + 1 + Math.sin(ang) * (r * 0.65));
      g.strokePath();
    }

    // Left crate delivery arch/chute
    g.fillStyle(0xb54434, 1);
    g.fillRoundedRect(beltLeft - 22, beltY - crateSize * 0.85, 28, crateSize * 0.9, 8);
    g.lineStyle(3, 0x4a2b14, 1);
    g.strokeRoundedRect(beltLeft - 22, beltY - crateSize * 0.85, 28, crateSize * 0.9, 8);

    // Right brass bumper / departure stop gate
    g.fillStyle(0xe5ae38, 1);
    g.fillRoundedRect(beltRight + 4, beltY - crateSize * 0.62, 18, crateSize * 0.72, 6);
    g.lineStyle(3, 0x4a2b14, 1);
    g.strokeRoundedRect(beltRight + 4, beltY - crateSize * 0.62, 18, crateSize * 0.72, 6);
    // Caution red-cream stripe on bumper
    g.fillStyle(0xd9483b, 1);
    g.fillCircle(beltRight + 13, beltY - crateSize * 0.42, 5);
  }

  private createTitleOverlay(): void {
    this.titleOverlay = this.add.container(0, 0).setDepth(80);
    this.buildTitleOverlayContents();
  }

  private buildTitleOverlayContents(): void {
    this.titleOverlay.removeAll(true);
    const { W, H, isCompact } = this.layout;
    const cx = W / 2;
    const cy = H * 0.39;

    const cardW = Math.min(540, W - 36);
    const cardH = Math.min(isCompact ? 235 : 282, H - 36);

    const panel = this.add.graphics();
    // Subtle warm sunbeam scrim behind title card so live station remains visible
    panel.fillStyle(0x3a200c, 0.28);
    panel.fillRect(0, 0, W, H);

    // Carved honey-wood title plaque
    panel.fillStyle(0x4a2b14, 0.35);
    panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2 + 7, cardW, cardH, 24);
    panel.fillStyle(0xfdf1d2, 1);
    panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 24);
    panel.lineStyle(6, 0x6b3e1b, 1);
    panel.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 24);
    panel.lineStyle(3, 0xe8b648, 1);
    panel.strokeRoundedRect(cx - cardW / 2 + 8, cy - cardH / 2 + 8, cardW - 16, cardH - 16, 18);

    const titleText = this.add
      .text(cx, cy - cardH * 0.27, 'SUBITIZE EXPRESS', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: isCompact ? '36px' : '48px',
        color: '#c93e2e',
        stroke: '#fff7e0',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    const subText = this.add
      .text(cx, cy - cardH * 0.04, 'Sort wooden crates into the matching numbered train car!', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: isCompact ? '15px' : '18px',
        color: '#5a3114',
        align: 'center',
        wordWrap: { width: cardW - 56 },
      })
      .setOrigin(0.5);

    const hintCopy = isCoarsePointer()
      ? 'Tap the matching train car before the whistle blows!'
      : 'Click a train car or press keys 1–9, 0 to flick the switch!';
    const hintText = this.add
      .text(cx, cy + cardH * 0.11, hintCopy, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: isCompact ? '13px' : '15px',
        color: '#8a5226',
        align: 'center',
        wordWrap: { width: cardW - 56 },
      })
      .setOrigin(0.5);

    // Big tactile Start CTA button
    const btnW = Math.min(250, cardW - 60);
    const btnH = isCompact ? 50 : 58;
    const btnY = cy + cardH * 0.31;
    const btnContainer = this.add.container(cx, btnY);

    const btnGfx = this.add.graphics();
    const drawBtn = (pressed: boolean) => {
      btnGfx.clear();
      btnGfx.fillStyle(0x285e2e, 1);
      btnGfx.fillRoundedRect(-btnW / 2, -btnH / 2 + 5, btnW, btnH, 16);
      btnGfx.fillStyle(pressed ? 0x3d8b46 : 0x4ea358, 1);
      btnGfx.fillRoundedRect(-btnW / 2, -btnH / 2 + (pressed ? 3 : 0), btnW, btnH, 16);
      btnGfx.lineStyle(4, 0x285e2e, 1);
      btnGfx.strokeRoundedRect(-btnW / 2, -btnH / 2 + (pressed ? 3 : 0), btnW, btnH, 16);
    };
    drawBtn(false);

    const btnLabel = this.add
      .text(0, 0, 'ALL ABOARD!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: isCompact ? '24px' : '28px',
        color: '#ffffff',
        stroke: '#245229',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    const btnZone = this.add
      .zone(0, 0, btnW + 24, btnH + 20)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => {
        drawBtn(true);
        this.startNewRun();
      })
      .on('pointerup', () => drawBtn(false))
      .on('pointerout', () => drawBtn(false));

    btnContainer.add([btnGfx, btnLabel, btnZone]);

    this.titleOverlay.add([panel, titleText, subText, hintText, btnContainer]);
  }

  private createReplayOverlay(): void {
    this.replayOverlay = this.add.container(0, 0).setDepth(85).setVisible(false);
  }

  private showTenFrameReplay(value: number, pattern: SubitizePatternType): void {
    this.subState = 'replay';
    this.replayTimer = 2.75;
    this.activePointerGfx.clear();
    this.drawCarSelectionRings();
    this.replayOverlay.removeAll(true);
    this.replayOverlay.setVisible(true);

    const { W, H, isCompact } = this.layout;
    const cx = W / 2;
    const cy = H * 0.5;
    const cardW = Math.min(580, W - 32);
    const cardH = Math.min(isCompact ? 265 : 320, H - 32);

    const decomp = getDecomposition(value);

    const scrim = this.add
      .rectangle(W / 2, H / 2, W, H, 0x3a200c, 0.42)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.dismissReplay());

    const card = this.add.graphics();
    card.fillStyle(0x4a2b14, 0.35);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2 + 6, cardW, cardH, 22);
    card.fillStyle(0xfff7e2, 1);
    card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 22);
    card.lineStyle(5, 0x6b3e1b, 1);
    card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 22);

    const heading = this.add
      .text(cx, cy - cardH * 0.36, "LET'S SEE IT IN A TEN-FRAME!", {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: isCompact ? '20px' : '25px',
        color: '#b8432b',
      })
      .setOrigin(0.5);

    // Left: original crate pattern
    const leftX = cx - cardW * 0.34;
    const midY = cy - cardH * 0.04;
    const miniCrateSize = Math.min(isCompact ? 74 : 96, cardW * 0.19);
    const origCrate = this.add.image(leftX, midY, 'crate_wood').setDisplaySize(miniCrateSize, miniCrateSize);
    const origPattern = this.add
      .image(leftX, midY, getPatternTextureKey(value, pattern))
      .setDisplaySize(miniCrateSize * 0.72, miniCrateSize * 0.72);

    // Center: animated 2x5 Ten-Frame
    const cell = Math.min(isCompact ? 34 : 44, (cardW * 0.44) / 5);
    const tfW = cell * 5;
    const tfH = cell * 2;
    const tfX = cx - tfW / 2 + 6;
    const tfY = midY - tfH / 2;

    const tfGfx = this.add.graphics();
    tfGfx.fillStyle(0xffffff, 1);
    tfGfx.fillRoundedRect(tfX - 5, tfY - 5, tfW + 10, tfH + 10, 8);
    tfGfx.lineStyle(3.5, 0x5a3114, 1);
    tfGfx.strokeRoundedRect(tfX - 5, tfY - 5, tfW + 10, tfH + 10, 8);
    tfGfx.lineStyle(2.5, 0x7c4e28, 1);
    for (let r = 0; r < 2; r++) {
      for (let c = 0; c < 5; c++) {
        tfGfx.strokeRect(tfX + c * cell, tfY + r * cell, cell, cell);
      }
    }

    // Right: Matching car number badge
    const rightX = cx + cardW * 0.37;
    const badgeR = isCompact ? 30 : 38;
    const carColor = CAR_COLORS[(value - 1) % CAR_COLORS.length];
    const badgeGfx = this.add.graphics();
    badgeGfx.fillStyle(carColor, 1);
    badgeGfx.fillCircle(rightX, midY, badgeR);
    badgeGfx.lineStyle(4, 0x4a2b14, 1);
    badgeGfx.strokeCircle(rightX, midY, badgeR);

    const badgeNum = this.add
      .text(rightX, midY, `${value}`, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: isCompact ? '32px' : '40px',
        color: '#ffffff',
        stroke: '#4a2b14',
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    // Decomposition equation
    const eqText = this.add
      .text(cx, cy + cardH * 0.21, decomp.equationText, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: isCompact ? '22px' : '28px',
        color: '#4a2b14',
      })
      .setOrigin(0.5);

    // Got It button
    const btnY = cy + cardH * 0.37;
    const btnBg = this.add
      .rectangle(cx, btnY, 150, 38, 0x4ea358)
      .setStrokeStyle(3, 0x285e2e)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.dismissReplay());
    const btnText = this.add
      .text(cx, btnY, 'GOT IT!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.replayOverlay.add([
      scrim,
      card,
      heading,
      origCrate,
      origPattern,
      tfGfx,
      badgeGfx,
      badgeNum,
      eqText,
      btnBg,
      btnText,
    ]);

    // Pop in animated ten-frame dots (top row red 1..5, bottom row blue 6..10)
    for (let i = 0; i < value; i++) {
      const r = Math.floor(i / 5);
      const c = i % 5;
      const dx = tfX + c * cell + cell / 2;
      const dy = tfY + r * cell + cell / 2;
      const dot = this.add
        .circle(dx, dy, cell * 0.34, r === 0 ? 0xd64538 : 0x2f82c4)
        .setStrokeStyle(2.5, 0x4a2b14)
        .setScale(0.01);
      this.replayOverlay.add(dot);

      this.tweens.add({
        targets: dot,
        scale: 1,
        duration: 180,
        delay: 70 + i * 75,
        ease: 'Back.easeOut',
      });
    }
  }

  private dismissReplay(): void {
    if (this.subState !== 'replay') return;
    this.audio.playUiTap();
    this.replayOverlay.setVisible(false);
    this.replayOverlay.removeAll(true);
    this.subState = 'running';
    this.drawCarSelectionRings();
    if (this.crates.length === 0) {
      this.spawnTimer = 0.2;
    }
  }

  private createLevelBanner(): void {
    this.levelBanner = this.add.container(0, 0).setDepth(82).setVisible(false);
  }

  private showLevelBanner(title: string, subtitle: string): void {
    this.levelBanner.removeAll(true);
    const { W, H, isCompact } = this.layout;
    const cx = W / 2;
    const cy = H * 0.34;
    const bw = Math.min(460, W - 40);
    const bh = isCompact ? 86 : 104;

    const g = this.add.graphics();
    g.fillStyle(0x4a2b14, 0.3);
    g.fillRoundedRect(cx - bw / 2, cy - bh / 2 + 5, bw, bh, 18);
    g.fillStyle(0xfff4d4, 0.98);
    g.fillRoundedRect(cx - bw / 2, cy - bh / 2, bw, bh, 18);
    g.lineStyle(5, 0xc88d32, 1);
    g.strokeRoundedRect(cx - bw / 2, cy - bh / 2, bw, bh, 18);

    const t1 = this.add
      .text(cx, cy - 15, title, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: isCompact ? '26px' : '34px',
        color: '#c93e2e',
      })
      .setOrigin(0.5);

    const t2 = this.add
      .text(cx, cy + 20, subtitle, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: isCompact ? '15px' : '18px',
        color: '#5a3114',
        fontStyle: 'bold',
      })
      .setOrigin(0.5);

    this.levelBanner.add([g, t1, t2]);
    this.levelBanner.setVisible(true).setAlpha(0).setScale(0.88);
    this.tweens.add({
      targets: this.levelBanner,
      alpha: 1,
      scale: 1,
      duration: 240,
      ease: 'Back.easeOut',
    });
  }

  private createGameOverOverlay(): void {
    this.gameOverOverlay = this.add.container(0, 0).setDepth(90).setVisible(false);
  }

  private showGameOverOverlay(): void {
    this.gameOverOverlay.removeAll(true);
    this.gameOverOverlay.setVisible(true);

    const { W, H, isCompact } = this.layout;
    const cx = W / 2;
    const cy = H * 0.5;
    const cardW = Math.min(480, W - 36);
    const cardH = Math.min(isCompact ? 275 : 330, H - 36);

    const scrim = this.add.rectangle(W / 2, H / 2, W, H, 0x3a200c, 0.45).setInteractive();

    const g = this.add.graphics();
    g.fillStyle(0x4a2b14, 0.35);
    g.fillRoundedRect(cx - cardW / 2, cy - cardH / 2 + 6, cardW, cardH, 22);
    g.fillStyle(0xfdf1d2, 1);
    g.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 22);
    g.lineStyle(6, 0x6b3e1b, 1);
    g.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 22);

    const heading = this.add
      .text(cx, cy - cardH * 0.33, 'GREAT SHIFT!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: isCompact ? '34px' : '42px',
        color: '#c93e2e',
      })
      .setOrigin(0.5);

    const stats = this.add
      .text(
        cx,
        cy - cardH * 0.02,
        `Score: ${this.score}   ·   Best: ${this.saveData.highScore}\nLevel Reached: ${this.level}   ·   Accuracy: ${this.getAccuracy()}%\nBest Streak: ${this.maxStreak}`,
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: isCompact ? '16px' : '19px',
          color: '#5a3114',
          align: 'center',
          lineSpacing: 8,
          fontStyle: 'bold',
        }
      )
      .setOrigin(0.5);

    const btnW = 220;
    const btnH = isCompact ? 48 : 54;
    const btnY = cy + cardH * 0.31;
    const btnBg = this.add
      .rectangle(cx, btnY, btnW, btnH, 0x4ea358)
      .setStrokeStyle(4, 0x285e2e)
      .setInteractive({ useHandCursor: true })
      .on('pointerdown', () => this.startNewRun());
    const btnText = this.add
      .text(cx, btnY, 'PLAY AGAIN', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: isCompact ? '22px' : '26px',
        color: '#ffffff',
      })
      .setOrigin(0.5);

    this.gameOverOverlay.add([scrim, g, heading, stats, btnBg, btnText]);
  }

  private rebuildOverlaysForResize(): void {
    this.buildTitleOverlayContents();
    if (this.screen === 'gameover') {
      this.showGameOverOverlay();
    }
  }

  private setScreen(next: GameScreen): void {
    this.screen = next;
    this.titleOverlay.setVisible(next === 'title');
    this.hudContainer.setVisible(next !== 'title');
    this.gameOverOverlay.setVisible(next === 'gameover');
    if (next !== 'playing') {
      this.replayOverlay.setVisible(false);
      this.levelBanner.setVisible(false);
      this.activePointerGfx.clear();
    }
    this.drawCarSelectionRings();
  }

  public startNewRun(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playWhistle();
    triggerHaptic(18);

    this.clearAllCrates();
    this.level = 1;
    this.levelConfig = getLevelConfig(1);
    this.score = 0;
    this.lives = this.maxLives;
    this.streak = 0;
    this.maxStreak = 0;
    this.attempts = 0;
    this.correctCount = 0;
    this.cratesLoaded = 0;
    this.subState = 'running';
    this.trainOffsetX = 0;
    this.lastSpawnValue = -1;
    this.selectedCar = 1;

    this.rebuildTrainCars();
    this.drawTracks();
    this.setScreen('playing');
    this.refreshHud();

    this.setStationmasterPose(1, 0.9);
    this.spawnCrate();
    this.spawnTimer = this.levelConfig.spawnInterval * 0.75;
  }

  private clearAllCrates(): void {
    for (const c of this.crates) {
      c.container.destroy(true);
    }
    this.crates = [];
    this.activePointerGfx.clear();
  }

  private setStationmasterPose(pose: number, durationSec: number): void {
    this.stationmasterPose = pose;
    this.stationmasterPoseTimer = durationSec;
    this.stationmaster.setFrame(pose);
    this.tweens.add({
      targets: this.stationmaster,
      scaleY: this.layout.stationmasterScale * 1.07,
      duration: 110,
      yoyo: true,
      ease: 'Quad.easeOut',
    });
  }

  private spawnCrate(): void {
    const cfg = this.levelConfig;
    // Choose a value in [minNum..maxNum], avoiding immediate repeats when possible
    let value = Phaser.Math.Between(cfg.minNum, cfg.maxNum);
    if (value === this.lastSpawnValue && cfg.maxNum > cfg.minNum) {
      value = ((value - cfg.minNum + Phaser.Math.Between(1, cfg.maxNum - cfg.minNum)) % (cfg.maxNum - cfg.minNum + 1)) + cfg.minNum;
    }
    this.lastSpawnValue = value;

    const pattern = cfg.patterns[Phaser.Math.Between(0, cfg.patterns.length - 1)];
    const rainbow = Math.random() < cfg.rainbowChance;

    const container = this.add.container(0, 0).setDepth(30);
    const glowRect = this.add.graphics();
    const frameImg = this.add.image(0, 0, rainbow ? 'crate_rainbow' : 'crate_wood').setOrigin(0.5);
    const patternImg = this.add.image(0, 0, getPatternTextureKey(value, pattern)).setOrigin(0.5);

    container.add([glowRect, frameImg, patternImg]);

    const crate: ConveyorCrate = {
      id: this.nextCrateId++,
      value,
      pattern,
      rainbow,
      progress: 0.02,
      spawnTime: this.elapsedTime,
      routing: false,
      container,
      frameImg,
      patternImg,
      glowRect,
    };

    this.crates.push(crate);
    this.updateCratePositions();

    // Pop-in animation from chute
    container.setScale(0.4);
    this.tweens.add({
      targets: container,
      scale: 1,
      duration: 180,
      ease: 'Back.easeOut',
    });
  }

  private getActiveCrate(): ConveyorCrate | null {
    let front: ConveyorCrate | null = null;
    for (const c of this.crates) {
      if (c.routing) continue;
      if (!front || c.progress > front.progress) {
        front = c;
      }
    }
    return front;
  }

  private updateCratePositions(): void {
    const { beltLeft, beltRight, beltY, beltH, crateSize } = this.layout;
    const span = beltRight - beltLeft - crateSize * 0.5;
    const active = this.getActiveCrate();

    this.activePointerGfx.clear();

    for (const crate of this.crates) {
      if (crate.routing) continue;
      const x = beltLeft + crateSize * 0.35 + crate.progress * span;
      const bob = Math.sin(this.elapsedTime * 7 + crate.id) * 1.8;
      const y = beltY - beltH * 0.5 - crateSize * 0.48 + bob;

      crate.container.setPosition(x, y);
      crate.frameImg.setDisplaySize(crateSize, crateSize);
      crate.patternImg.setDisplaySize(crateSize * 0.68, crateSize * 0.68);

      crate.glowRect.clear();
      if (crate === active && this.screen === 'playing') {
        const pulse = 0.72 + 0.28 * Math.sin(this.elapsedTime * 8);
        crate.glowRect.lineStyle(5, crate.rainbow ? 0xff7bd5 : 0xffd147, pulse);
        crate.glowRect.strokeRoundedRect(-crateSize * 0.54, -crateSize * 0.54, crateSize * 1.08, crateSize * 1.08, 12);

        // Little golden pointer triangle above active crate
        const py = y - crateSize * 0.62 + Math.sin(this.elapsedTime * 9) * 3;
        this.activePointerGfx.fillStyle(0xffd147, 1);
        this.activePointerGfx.lineStyle(2.5, 0x5a3114, 1);
        this.activePointerGfx.fillTriangle(x - 10, py - 10, x + 10, py - 10, x, py + 3);
        this.activePointerGfx.strokeTriangle(x - 10, py - 10, x + 10, py - 10, x, py + 3);
      }
    }
  }

  public routeActiveCrateToCar(carNumber: number): void {
    if (this.screen !== 'playing' || this.subState !== 'running') return;
    if (carNumber < 1 || carNumber > this.levelConfig.maxNum) return;

    const crate = this.getActiveCrate();
    if (!crate) return;

    const slot = this.carSlots.find((s) => s.carNumber === carNumber);
    if (!slot) return;

    // Flick switch lever visually + clack
    this.audio.playClack();
    slot.switchAngle = slot.switchAngle > 0 ? -0.38 : 0.38;
    const carScale = slot.carSprite.scaleX;
    this.drawSwitchLever(slot, carScale);

    crate.routing = true;
    crate.glowRect.clear();
    this.attempts++;

    const isMatch = crate.value === carNumber;

    if (isMatch) {
      this.handleCorrectRoute(crate, slot);
    } else {
      this.handleMismatchRoute(crate, slot);
    }
  }

  private handleCorrectRoute(crate: ConveyorCrate, slot: TrainCarSlot): void {
    this.correctCount++;
    this.streak++;
    if (this.streak > this.maxStreak) this.maxStreak = this.streak;

    // Accuracy + speed + streak + rainbow scoring
    const timeOnBelt = Math.max(0.1, this.elapsedTime - crate.spawnTime);
    const speedBonus = Math.round(Phaser.Math.Clamp((4.0 - timeOnBelt) * 15, 0, 50));
    const streakBonus = Math.min(this.streak - 1, 6) * 20;
    const rainbowBonus = crate.rainbow ? 200 : 0;
    const points = 100 + speedBonus + streakBonus + rainbowBonus;
    this.score += points;

    const progressGain = crate.rainbow ? 2 : 1;
    this.cratesLoaded = Math.min(this.levelConfig.targetCrates, this.cratesLoaded + progressGain);

    if (this.score > this.saveData.highScore) {
      this.saveData.highScore = this.score;
      this.saveData.bestStreak = Math.max(this.saveData.bestStreak, this.maxStreak);
      persistSaveData(this.saveData);
    }

    triggerHaptic(crate.rainbow ? 24 : 12);
    if (crate.rainbow) {
      this.audio.playRainbow();
      this.setStationmasterPose(2, 1.0);
    } else {
      this.audio.playChime(this.streak);
      if (this.streak >= 3) {
        this.setStationmasterPose(2, 0.75);
      }
    }

    // Remove from active conveyor list immediately so next crate is ready
    this.crates = this.crates.filter((c) => c.id !== crate.id);
    if (this.crates.length === 0 && this.cratesLoaded < this.levelConfig.targetCrates) {
      this.spawnTimer = Math.min(this.spawnTimer, 0.35);
    }

    // Smooth curved flight into the target train car
    const targetX = slot.baseX + this.trainOffsetX;
    const targetY = slot.baseY - slot.height * 0.62;
    this.tweens.add({
      targets: crate.container,
      x: targetX,
      y: targetY,
      scale: 0.44,
      duration: 240,
      ease: 'Quad.easeInOut',
      onComplete: () => {
        crate.container.destroy(true);
        this.addCargoVisualToCar(slot, crate.rainbow);
        this.spawnCelebrationBurst(targetX, targetY, crate.rainbow);
        this.spawnFloatingText(
          targetX,
          targetY - 20,
          crate.rainbow ? `+${points} RAINBOW!` : `+${points}`,
          crate.rainbow ? '#d948a8' : '#2d7a3e'
        );
        // Gentle bounce on loaded car
        this.tweens.add({
          targets: slot.container,
          y: slot.baseY + 5,
          duration: 85,
          yoyo: true,
          ease: 'Quad.easeOut',
        });
      },
    });

    this.refreshHud();

    // Check if train is full and ready to depart!
    if (this.cratesLoaded >= this.levelConfig.targetCrates) {
      this.startTrainDeparture();
    }
  }

  private addCargoVisualToCar(slot: TrainCarSlot, rainbow: boolean): void {
    slot.loadedCount++;
    const idx = (slot.loadedCount - 1) % 4;
    const scale = slot.carSprite.scaleX;
    const miniSize = 54 * scale;
    const cx = (-42 + idx * 28) * scale;
    const cy = (-132 - Math.floor((slot.loadedCount - 1) / 4) * 14) * scale;
    const mini = this.add
      .image(cx, cy, rainbow ? 'crate_rainbow' : 'crate_wood')
      .setDisplaySize(miniSize, miniSize);
    slot.cargoGroup.add(mini);
  }

  private handleMismatchRoute(crate: ConveyorCrate, slot: TrainCarSlot): void {
    this.streak = 0;
    this.lives = Math.max(0, this.lives - 1);
    this.audio.playDerail();
    triggerHaptic(30);

    // Remove from active conveyor list
    this.crates = this.crates.filter((c) => c.id !== crate.id);

    // Playful wooden tumble toward the mismatched car, then bounce off
    const targetX = (crate.container.x + slot.baseX) * 0.5;
    const targetY = crate.container.y + 70;
    this.tweens.add({
      targets: crate.container,
      x: targetX,
      y: targetY,
      angle: 26,
      alpha: 0.2,
      duration: 300,
      ease: 'Bounce.easeOut',
      onComplete: () => {
        crate.container.destroy(true);
      },
    });

    this.refreshHud();

    if (this.lives <= 0) {
      this.triggerGameOver();
    } else {
      this.showTenFrameReplay(crate.value, crate.pattern);
    }
  }

  private handleMissedCrate(crate: ConveyorCrate): void {
    this.attempts++;
    this.streak = 0;
    this.lives = Math.max(0, this.lives - 1);
    this.audio.playDerail();
    triggerHaptic(30);

    this.crates = this.crates.filter((c) => c.id !== crate.id);

    // Gentle tumble off the right bumper
    this.tweens.add({
      targets: crate.container,
      x: crate.container.x + 36,
      y: crate.container.y + 68,
      angle: 38,
      alpha: 0.15,
      duration: 320,
      ease: 'Bounce.easeOut',
      onComplete: () => crate.container.destroy(true),
    });

    this.refreshHud();

    if (this.lives <= 0) {
      this.triggerGameOver();
    } else {
      this.showTenFrameReplay(crate.value, crate.pattern);
    }
  }

  private startTrainDeparture(): void {
    this.subState = 'departing';
    this.departTimer = 2.4;
    this.clearAllCrates();

    this.audio.playWhistle();
    this.audio.playChug();
    this.audio.playLevelUp();

    this.setStationmasterPose(1, 0.7);
    this.time.delayedCall(700, () => {
      if (this.subState === 'departing') {
        this.setStationmasterPose(3, 1.6);
      }
    });

    const nextCfg = getLevelConfig(this.level + 1);
    this.showLevelBanner(
      `TRAIN ${this.level} DEPARTING!`,
      `Next Stop: Level ${nextCfg.level} · ${nextCfg.name} (1–${nextCfg.maxNum})`
    );
  }

  private advanceToNextLevel(): void {
    this.level++;
    this.levelConfig = getLevelConfig(this.level);
    this.cratesLoaded = 0;
    this.lastSpawnValue = -1;
    this.saveData.bestLevel = Math.max(this.saveData.bestLevel, this.level);
    this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
    persistSaveData(this.saveData);

    this.levelBanner.setVisible(false);
    this.trainOffsetX = -this.layout.W * 0.9;
    this.rebuildTrainCars();
    this.drawTracks();
    this.refreshHud();

    // Roll the new train smoothly into the station
    this.tweens.add({
      targets: this,
      trainOffsetX: 0,
      duration: 650,
      ease: 'Cubic.easeOut',
      onUpdate: () => {
        this.trainRoot.x = this.trainOffsetX;
      },
      onComplete: () => {
        this.trainOffsetX = 0;
        this.trainRoot.x = 0;
        this.subState = 'running';
        this.setStationmasterPose(0, 0);
        this.spawnCrate();
        this.spawnTimer = this.levelConfig.spawnInterval * 0.8;
      },
    });
  }

  private triggerGameOver(): void {
    this.clearAllCrates();
    this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
    this.saveData.bestLevel = Math.max(this.saveData.bestLevel, this.level);
    this.saveData.bestStreak = Math.max(this.saveData.bestStreak, this.maxStreak);
    persistSaveData(this.saveData);

    this.setScreen('gameover');
    this.showGameOverOverlay();
  }

  private spawnCelebrationBurst(x: number, y: number, rainbow: boolean): void {
    const count = rainbow ? 12 : 6;
    const colors = rainbow
      ? [0xff595e, 0xffca3a, 0x8ac926, 0x1982c4, 0x9b5de5]
      : [0xffd147, 0xfff5b8, 0xff9f43];

    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.2, 0.2);
      const dist = Phaser.Math.Between(28, rainbow ? 74 : 48);
      const star = this.add
        .image(x, y, 'fx_star')
        .setScale(Phaser.Math.FloatBetween(0.32, 0.56))
        .setTint(colors[i % colors.length]);
      this.fxLayer.add(star);

      this.tweens.add({
        targets: star,
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist - 14,
        alpha: 0,
        angle: Phaser.Math.Between(-120, 120),
        scale: 0.1,
        duration: 460,
        ease: 'Quad.easeOut',
        onComplete: () => star.destroy(),
      });
    }
  }

  private spawnSteamPuff(): void {
    if (!this.locomotiveSprite) return;
    const scale = this.locomotiveSprite.scaleX;
    const sx = this.trainRoot.x + this.locomotiveSprite.x + 82 * scale;
    const sy = this.locomotiveSprite.y - 178 * scale;

    const puff = this.add
      .image(sx, sy, 'fx_puff')
      .setScale(0.3 * scale)
      .setAlpha(0.85);
    this.fxLayer.add(puff);

    this.tweens.add({
      targets: puff,
      x: sx - Phaser.Math.Between(16, 44),
      y: sy - Phaser.Math.Between(46, 82),
      scale: 1.05 * scale,
      alpha: 0,
      duration: 950,
      ease: 'Quad.easeOut',
      onComplete: () => puff.destroy(),
    });
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const t = this.add
      .text(x, y, text, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '24px',
        color,
        stroke: '#fff9e8',
        strokeThickness: 5,
      })
      .setOrigin(0.5);
    this.fxLayer.add(t);

    this.tweens.add({
      targets: t,
      y: y - 42,
      alpha: 0,
      duration: 750,
      ease: 'Quad.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  private handleKeyDown(ev: KeyboardEvent): void {
    const key = ev.key;

    if (this.screen === 'title') {
      if (key === 'Enter' || key === ' ') {
        ev.preventDefault();
        this.startNewRun();
      }
      return;
    }

    if (this.screen === 'gameover') {
      if (key === 'Enter' || key === ' ') {
        ev.preventDefault();
        this.startNewRun();
      }
      return;
    }

    if (this.screen === 'playing') {
      if (this.subState === 'replay') {
        if (key === 'Enter' || key === ' ' || key === 'Escape') {
          ev.preventDefault();
          this.dismissReplay();
        }
        return;
      }

      if (this.subState !== 'running') return;

      // Direct number routing 1..9 and 0 -> 10
      if (key >= '1' && key <= '9') {
        const num = parseInt(key, 10);
        if (num <= this.levelConfig.maxNum) {
          this.selectedCar = num;
          this.drawCarSelectionRings();
          this.routeActiveCrateToCar(num);
        }
        return;
      }
      if (key === '0' && this.levelConfig.maxNum >= 10) {
        this.selectedCar = 10;
        this.drawCarSelectionRings();
        this.routeActiveCrateToCar(10);
        return;
      }

      // Arrow / AD track-switch selection + Space/Enter flick
      if (key === 'ArrowLeft' || key === 'a' || key === 'A') {
        ev.preventDefault();
        this.selectedCar = this.selectedCar <= 1 ? this.levelConfig.maxNum : this.selectedCar - 1;
        this.audio.playUiTap();
        this.drawCarSelectionRings();
      } else if (key === 'ArrowRight' || key === 'd' || key === 'D') {
        ev.preventDefault();
        this.selectedCar = this.selectedCar >= this.levelConfig.maxNum ? 1 : this.selectedCar + 1;
        this.audio.playUiTap();
        this.drawCarSelectionRings();
      } else if (key === ' ' || key === 'Enter') {
        ev.preventDefault();
        this.routeActiveCrateToCar(this.selectedCar);
      } else if (key === 'm' || key === 'M') {
        const muted = this.audio.toggleMute();
        this.saveData.muted = muted;
        persistSaveData(this.saveData);
        this.updateMuteVisual();
      }
    }
  }

  private pollHardwareGamepad(dt: number): void {
    if (this.gamepadCooldown > 0) {
      this.gamepadCooldown -= dt;
      return;
    }
    if (typeof navigator === 'undefined' || !navigator.getGamepads) return;
    const pads = navigator.getGamepads();
    const pad = pads && pads[0];
    if (!pad) return;

    const left = pad.axes[0] < -0.5 || pad.buttons[14]?.pressed;
    const right = pad.axes[0] > 0.5 || pad.buttons[15]?.pressed;
    const confirm = pad.buttons[0]?.pressed || pad.buttons[9]?.pressed;

    if (this.screen === 'title' || this.screen === 'gameover') {
      if (confirm) {
        this.gamepadCooldown = 0.35;
        this.startNewRun();
      }
      return;
    }

    if (this.subState === 'replay' && confirm) {
      this.gamepadCooldown = 0.3;
      this.dismissReplay();
      return;
    }

    if (this.subState === 'running') {
      if (left) {
        this.gamepadCooldown = 0.16;
        this.selectedCar = this.selectedCar <= 1 ? this.levelConfig.maxNum : this.selectedCar - 1;
        this.audio.playUiTap();
        this.drawCarSelectionRings();
      } else if (right) {
        this.gamepadCooldown = 0.16;
        this.selectedCar = this.selectedCar >= this.levelConfig.maxNum ? 1 : this.selectedCar + 1;
        this.audio.playUiTap();
        this.drawCarSelectionRings();
      } else if (confirm) {
        this.gamepadCooldown = 0.22;
        this.routeActiveCrateToCar(this.selectedCar);
      }
    }
  }

  update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  private stepSimulation(dt: number): void {
    this.elapsedTime += dt;
    this.pollHardwareGamepad(dt);

    // Periodic cozy steam puffs from locomotive
    this.steamTimer -= dt;
    if (this.steamTimer <= 0) {
      this.steamTimer = this.subState === 'departing' ? 0.18 : 1.15;
      this.spawnSteamPuff();
    }

    // Stationmaster pose timer return to idle
    if (this.stationmasterPoseTimer > 0) {
      this.stationmasterPoseTimer -= dt;
      if (this.stationmasterPoseTimer <= 0 && this.subState !== 'departing') {
        this.stationmasterPose = 0;
        this.stationmaster.setFrame(0);
      }
    }

    if (this.screen !== 'playing') {
      // Gentle idle belt motion on title screen
      this.beltScroll += dt * 0.25;
      this.drawConveyor();
      return;
    }

    if (this.subState === 'replay') {
      this.replayTimer -= dt;
      if (this.replayTimer <= 0) {
        this.dismissReplay();
      }
      return;
    }

    if (this.subState === 'departing') {
      this.departTimer -= dt;
      this.trainOffsetX += dt * this.layout.W * 0.62;
      this.trainRoot.x = this.trainOffsetX;
      if (this.departTimer <= 0) {
        this.advanceToNextLevel();
      }
      return;
    }

    // Running gameplay: scroll conveyor & advance crates
    const speed = this.levelConfig.beltSpeed;
    this.beltScroll += dt * speed * 4.5;
    this.drawConveyor();

    // Advance crates & check for missed crate reaching right bumper
    let missed: ConveyorCrate | null = null;
    for (const crate of this.crates) {
      if (crate.routing) continue;
      crate.progress += dt * speed;
      if (crate.progress >= 1.0 && !missed) {
        missed = crate;
      }
    }

    if (missed) {
      this.handleMissedCrate(missed);
      return;
    }

    // Spawn new crates at rhythm intervals
    this.spawnTimer -= dt;
    const activeCount = this.crates.filter((c) => !c.routing).length;
    const leftmost = this.crates.reduce((min, c) => (c.routing ? min : Math.min(min, c.progress)), 1);
    if (
      this.spawnTimer <= 0 &&
      activeCount < this.levelConfig.maxOnBelt &&
      leftmost > 0.24 &&
      this.cratesLoaded + activeCount < this.levelConfig.targetCrates + 2
    ) {
      this.spawnCrate();
      this.spawnTimer = this.levelConfig.spawnInterval;
    }

    this.updateCratePositions();
  }

  private getStateSnapshot(): GameStateSnapshot {
    const active = this.getActiveCrate();
    return {
      screen: this.screen,
      subState: this.subState,
      score: this.score,
      highScore: this.saveData.highScore,
      level: this.level,
      levelName: this.levelConfig.name,
      lives: this.lives,
      maxLives: this.maxLives,
      streak: this.streak,
      maxStreak: this.maxStreak,
      accuracy: this.getAccuracy(),
      cratesLoaded: this.cratesLoaded,
      cratesTarget: this.levelConfig.targetCrates,
      activeCrateValue: active ? active.value : null,
      activeCratePattern: active ? active.pattern : null,
      activeCrateRainbow: active ? active.rainbow : false,
      muted: this.audio.isMuted(),
      player: {
        x: Math.round(this.stationmaster?.x ?? 0),
        y: Math.round(this.stationmaster?.y ?? 0),
        pose: this.stationmasterPose,
      },
    };
  }

  private registerGameHandle(): void {
    const sceneRef = this;
    window.game = {
      get state() {
        return sceneRef.getStateSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds / 0.016));
        const stepDt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          sceneRef.stepSimulation(stepDt);
        }
      },
      pause() {
        sceneRef.paused = true;
      },
      resume() {
        sceneRef.paused = false;
      },
      startGame() {
        sceneRef.startNewRun();
      },
      routeToCar(carNumber: number) {
        sceneRef.routeActiveCrateToCar(carNumber);
      },
    };
  }
}
