import Phaser from 'phaser';
import type { GameScreen, LevelPuzzle, RacerDef } from '../types';
import { getRacerById } from '../data/racers';
import { buildLevelPuzzle, formatOrdinal } from '../data/puzzles';
import { derbyAudio } from '../audio';
import { DerbyHud } from '../hud';
import { loadSaveData, persistSaveData, vibratePulse } from '../platform';

interface TrackSlot {
  ordinal: number;
  x: number;
  y: number;
  w: number;
  h: number;
  isAnchor: boolean;
  container: Phaser.GameObjects.Container;
  bgGfx: Phaser.GameObjects.Graphics;
  ordinalText: Phaser.GameObjects.Text;
  highlightGfx: Phaser.GameObjects.Graphics;
}

interface RacerEntity {
  def: RacerDef;
  isAnchor: boolean;
  targetOrdinal: number | null;
  currentOrdinal: number | null; // null => sitting in pit paddock
  verified: boolean;
  pitX: number;
  pitY: number;
  baseScale: number;
  container: Phaser.GameObjects.Container;
  carSprite: Phaser.GameObjects.Image;
  shadowEllipse: Phaser.GameObjects.Ellipse;
  selectionRing: Phaser.GameObjects.Graphics;
  badgeCircle: Phaser.GameObjects.Arc;
  badgeText: Phaser.GameObjects.Text;
  namePlate: Phaser.GameObjects.Text;
  checkMark: Phaser.GameObjects.Text;
}

export class DerbyScene extends Phaser.Scene {
  private hud!: DerbyHud;
  private screen: GameScreen = 'title';
  private levelIndex = 0;
  private puzzle!: LevelPuzzle;

  private score = 1000;
  private elapsedSec = 0;
  private mistakes = 0;
  private penaltySlowdownTimer = 0;
  private hintActive = false;
  private hintTargetOrdinal: number | null = null;
  private hintRacerId: number | null = null;
  private celebrating = false;
  private selectedRacerId: number | null = null;
  private draggingRacerId: number | null = null;
  private marshalWaving = false;
  private idleClock = 0;

  // Scene display objects
  private bgImage!: Phaser.GameObjects.Image;
  private marshalTower!: Phaser.GameObjects.Image;
  private trackBannerText!: Phaser.GameObjects.Text;
  private pitLabelText!: Phaser.GameObjects.Text;
  private slots: TrackSlot[] = [];
  private racers = new Map<number, RacerEntity>();
  private celebrationObjects: Phaser.GameObjects.GameObject[] = [];
  private flashRect!: Phaser.GameObjects.Rectangle;
  private hintBird!: Phaser.GameObjects.Image;
  private hintBubble!: Phaser.GameObjects.Container;
  private hintBubbleText!: Phaser.GameObjects.Text;
  private hintRing!: Phaser.GameObjects.Graphics;
  private trophySprite!: Phaser.GameObjects.Image;

  private saveData = { highestLevelUnlocked: 0, bestScores: {} as Record<number, number>, muted: false };
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;
  private errorClueIds = new Set<number>();

  constructor() {
    super({ key: 'DerbyScene' });
  }

  public preload(): void {
    this.load.image('derby_track', 'assets/backgrounds/derby_track.png');
    this.load.image('marshal_tower', 'assets/sprites/marshal_tower.png');
    this.load.image('car_bullet', 'assets/sprites/car_bullet.png');
    this.load.image('car_roadster', 'assets/sprites/car_roadster.png');
    this.load.image('car_rocket', 'assets/sprites/car_rocket.png');
    this.load.image('hint_bird', 'assets/sprites/hint_bird.png');
    this.load.image('victory_trophy', 'assets/sprites/victory_trophy.png');
    this.load.spritesheet('medals', 'assets/sprites/medals_sheet_4x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  public create(): void {
    // Reset per-run state cleanly
    this.screen = 'title';
    this.levelIndex = 0;
    this.score = 1000;
    this.elapsedSec = 0;
    this.mistakes = 0;
    this.penaltySlowdownTimer = 0;
    this.hintActive = false;
    this.hintTargetOrdinal = null;
    this.hintRacerId = null;
    this.celebrating = false;
    this.selectedRacerId = null;
    this.draggingRacerId = null;
    this.marshalWaving = false;
    this.idleClock = 0;
    this.slots = [];
    this.racers.clear();
    this.celebrationObjects = [];
    this.errorClueIds.clear();

    // Generate particle texture if needed (guard against global texture persistence across restarts)
    if (!this.textures.exists('confetti_dot')) {
      const gfx = this.add.graphics();
      gfx.fillStyle(0xffffff, 1);
      gfx.fillRoundedRect(0, 0, 14, 10, 3);
      gfx.generateTexture('confetti_dot', 14, 10);
      gfx.destroy();
    }

    // Background
    this.bgImage = this.add.image(0, 0, 'derby_track').setOrigin(0.5, 0.5).setDepth(0);

    // Elevated Wooden Marshal Tower
    this.marshalTower = this.add.image(0, 0, 'marshal_tower').setOrigin(0.5, 0.5).setDepth(6);

    // Subtle track & pit diegetic labels
    this.trackBannerText = this.add.text(0, 0, 'FINISH-LINE STANDINGS (1st → 5th)', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '18px',
      color: '#fff7e6',
      stroke: '#3b2110',
      strokeThickness: 5,
    }).setOrigin(0, 0.5).setDepth(5);

    this.pitLabelText = this.add.text(0, 0, 'PIT PADDOCK — Slide racers onto the track!', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '15px',
      color: '#fff7e6',
      stroke: '#4a2c17',
      strokeThickness: 4,
    }).setOrigin(0, 0.5).setDepth(5);

    // Hint Bird & Speech Bubble (hidden until 3 mistakes)
    this.hintRing = this.add.graphics().setDepth(18).setVisible(false);
    this.hintBird = this.add.image(-120, 120, 'hint_bird').setDepth(28).setVisible(false).setInteractive({ useHandCursor: true });
    this.hintBird.on('pointerdown', () => {
      if (this.hintActive && this.hintRacerId !== null && this.hintTargetOrdinal !== null) {
        this.placeRacerInSlot(this.hintRacerId, this.hintTargetOrdinal);
        this.dismissHintBird();
      }
    });

    this.hintBubble = this.add.container(0, 0).setDepth(29).setVisible(false);
    const bubbleBg = this.add.graphics();
    bubbleBg.fillStyle(0xfff7e6, 1);
    bubbleBg.lineStyle(3, 0x1c65a6, 1);
    bubbleBg.fillRoundedRect(-56, -18, 112, 34, 12);
    bubbleBg.strokeRoundedRect(-56, -18, 112, 34, 12);
    this.hintBubbleText = this.add.text(0, -1, 'Try 1st!', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '16px',
      color: '#164f82',
    }).setOrigin(0.5, 0.5);
    this.hintBubble.add([bubbleBg, this.hintBubbleText]);

    // Victory Trophy (slides in on win)
    this.trophySprite = this.add.image(-300, -300, 'victory_trophy').setDepth(32).setVisible(false);

    // Camera Flash Overlay
    this.flashRect = this.add.rectangle(0, 0, 100, 100, 0xffffff, 0).setOrigin(0, 0).setDepth(40);

    // Initialize Audio & HUD
    derbyAudio.init(false);
    this.hud = new DerbyHud({
      onStartGame: () => this.startGame(),
      onPhotoFinish: () => this.checkPhotoFinish(),
      onSelectClueRacer: (racerId) => this.selectRacer(racerId),
      onToggleMute: () => this.toggleMute(),
      onCycleHeat: () => this.cycleHeatLevel(),
      onReplayLevel: () => this.loadLevel(this.levelIndex),
      onNextLevel: () => this.loadLevel(this.levelIndex + 1),
    });

    // Hydrate saved progress asynchronously without blocking boot
    loadSaveData().then((saved) => {
      this.saveData = saved;
      derbyAudio.setMuted(saved.muted);
      this.hud.setMuted(saved.muted);
    });

    // Pointer drag handlers
    this.input.on('dragstart', (_pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject) => {
      if (this.screen !== 'playing' || this.celebrating) return;
      const racerId = gameObject.getData('racerId') as number | undefined;
      if (racerId === undefined) return;
      const ent = this.racers.get(racerId);
      if (!ent || ent.isAnchor || ent.verified) return;

      this.draggingRacerId = racerId;
      this.selectedRacerId = racerId;
      ent.container.setDepth(26);
      this.tweens.add({
        targets: ent.container,
        scaleX: 1.12,
        scaleY: 1.12,
        duration: 90,
        ease: 'Back.easeOut',
      });
      derbyAudio.play('pickup');
      vibratePulse(10);
      this.refreshVisualHighlights();
    });

    this.input.on('drag', (_pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject, dragX: number, dragY: number) => {
      if (this.draggingRacerId === null) return;
      const container = gameObject as Phaser.GameObjects.Container;
      container.x = dragX;
      container.y = dragY;
      this.highlightHoveredSlot(dragX, dragY);
    });

    this.input.on('dragend', (_pointer: Phaser.Input.Pointer, gameObject: Phaser.GameObjects.GameObject) => {
      const racerId = gameObject.getData('racerId') as number | undefined;
      if (racerId === undefined || this.draggingRacerId !== racerId) return;
      const ent = this.racers.get(racerId);
      this.draggingRacerId = null;
      if (!ent) return;

      this.tweens.add({
        targets: ent.container,
        scaleX: 1,
        scaleY: 1,
        duration: 100,
      });

      const dropSlot = this.findClosestOpenSlot(ent.container.x, ent.container.y);
      if (dropSlot) {
        this.placeRacerInSlot(racerId, dropSlot.ordinal);
      } else if (ent.container.y > this.scale.height * 0.72) {
        this.returnRacerToPit(racerId);
      } else {
        // Snap back to previous location (slot or pit)
        this.snapRacerToCurrentLocation(ent);
      }
      this.clearSlotHoverHighlights();
      this.refreshVisualHighlights();
    });

    // Keyboard shortcuts
    this.input.keyboard?.on('keydown-ENTER', () => {
      if (this.screen === 'title') this.startGame();
      else if (this.screen === 'playing' && !this.celebrating) this.checkPhotoFinish();
    });
    this.input.keyboard?.on('keydown-SPACE', () => {
      if (this.screen === 'title') this.startGame();
      else if (this.screen === 'playing' && !this.celebrating) this.checkPhotoFinish();
    });
    this.input.keyboard?.on('keydown-M', () => this.toggleMute());

    // Load Level 1 onto the live background so Title Screen shows the vibrant derby world!
    this.loadLevel(0, true);
    this.hud.showTitle();

    // Responsive layout listener with cleanup on shutdown
    this.resizeHandler = () => this.layoutScene();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });
  }

  public startGame(): void {
    if (this.screen === 'playing') return;
    derbyAudio.unlockAndStartMusic();
    derbyAudio.play('honk', 1.08);
    this.screen = 'playing';
    this.hud.showGameplay();
    this.loadLevel(this.levelIndex, false);
    this.layoutScene();
    requestAnimationFrame(() => {
      if (this.scene.isActive()) this.layoutScene();
    });
  }

  public loadLevel(idx: number, isTitlePreview = false): void {
    this.levelIndex = Math.max(0, idx);
    this.puzzle = buildLevelPuzzle(this.levelIndex);
    this.score = 1000 + this.levelIndex * 100;
    this.elapsedSec = 0;
    this.mistakes = 0;
    this.penaltySlowdownTimer = 0;
    this.hintActive = false;
    this.hintTargetOrdinal = null;
    this.hintRacerId = null;
    this.celebrating = false;
    this.selectedRacerId = null;
    this.draggingRacerId = null;
    this.marshalWaving = false;
    this.errorClueIds.clear();

    if (!isTitlePreview) {
      this.screen = 'playing';
      this.hud.showGameplay();
      this.hud.hideVictory();
    }

    this.clearLevelObjects();
    this.buildSlots();
    this.buildRacers();
    this.hud.renderLevel(this.puzzle);
    this.layoutScene();
    this.syncHud();
  }

  private cycleHeatLevel(): void {
    derbyAudio.play('click');
    const nextIdx = (this.levelIndex + 1) % 5;
    this.loadLevel(nextIdx);
    this.hud.showToast(`Switched to Heat ${this.puzzle.heatNumber}: ${this.puzzle.rangeLabel}!`, 'info', 1800);
  }

  private toggleMute(): void {
    const muted = derbyAudio.toggleMute();
    this.hud.setMuted(muted);
    this.saveData.muted = muted;
    persistSaveData(this.saveData);
  }

  private clearLevelObjects(): void {
    for (const s of this.slots) {
      s.container.destroy();
    }
    this.slots = [];

    this.racers.forEach((r) => r.container.destroy());
    this.racers.clear();

    for (const obj of this.celebrationObjects) {
      obj.destroy();
    }
    this.celebrationObjects = [];

    this.dismissHintBird();
    this.trophySprite.setVisible(false);
  }

  private buildSlots(): void {
    const anchorSet = new Set(this.puzzle.anchors.map((a) => a.ordinal));

    for (let ord = 1; ord <= this.puzzle.totalSlots; ord++) {
      const isAnchor = anchorSet.has(ord);
      const container = this.add.container(0, 0).setDepth(4);
      const bgGfx = this.add.graphics();
      const highlightGfx = this.add.graphics();
      const ordinalText = this.add.text(0, 0, formatOrdinal(ord), {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '16px',
        color: ord <= 3 ? '#fff3b0' : '#fff7e6',
        stroke: '#231811',
        strokeThickness: 4,
      }).setOrigin(0.5, 0.5);

      container.add([bgGfx, highlightGfx, ordinalText]);

      if (!isAnchor) {
        container.setInteractive(new Phaser.Geom.Rectangle(-40, -28, 80, 56), Phaser.Geom.Rectangle.Contains);
        container.on('pointerdown', () => {
          if (this.screen !== 'playing' || this.celebrating) return;
          if (this.selectedRacerId !== null) {
            this.placeRacerInSlot(this.selectedRacerId, ord);
          } else {
            // If there's an unverified racer in this slot, select it
            const occupant = this.getRacerInSlot(ord);
            if (occupant && !occupant.isAnchor && !occupant.verified) {
              this.selectRacer(occupant.def.id);
            }
          }
        });
      }

      this.slots.push({
        ordinal: ord,
        x: 0,
        y: 0,
        w: 80,
        h: 56,
        isAnchor,
        container,
        bgGfx,
        ordinalText,
        highlightGfx,
      });
    }
  }

  private buildRacers(): void {
    // 1. Anchor racers parked on the finish-line grid
    for (const anchor of this.puzzle.anchors) {
      const def = getRacerById(anchor.racerId);
      const ent = this.createRacerEntity(def, true, anchor.ordinal);
      ent.currentOrdinal = anchor.ordinal;
      this.racers.set(def.id, ent);
    }

    // 2. Active puzzle racers waiting in the pit paddock
    for (const clue of this.puzzle.clues) {
      const def = getRacerById(clue.racerId);
      const ent = this.createRacerEntity(def, false, clue.targetOrdinal);
      ent.currentOrdinal = null;
      this.racers.set(def.id, ent);
    }
  }

  private createRacerEntity(def: RacerDef, isAnchor: boolean, targetOrdinal: number | null): RacerEntity {
    const container = this.add.container(0, 0).setDepth(isAnchor ? 9 : 12);
    container.setData('racerId', def.id);

    const shadowEllipse = this.add.ellipse(0, 10, 74, 30, 0x000000, 0.28);
    const selectionRing = this.add.graphics();

    const carSprite = this.add.image(0, 0, def.chassis).setOrigin(0.5, 0.5);
    carSprite.setTint(def.colorNum).setTintMode(Phaser.TintModes.MULTIPLY);

    // Crisp retro racing number roundel on car hood
    const badgeCircle = this.add.circle(-12, 0, 11, 0xffffff, 1).setStrokeStyle(2.5, 0x231811);
    const badgeText = this.add.text(-12, 0, String(def.id), {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '12px',
      color: '#231811',
    }).setOrigin(0.5, 0.5);

    const namePlate = this.add.text(0, 26, isAnchor ? `#${def.id}` : def.shortName, {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '12px',
      color: '#fff7e6',
      stroke: '#231811',
      strokeThickness: 3.5,
      backgroundColor: isAnchor ? undefined : 'rgba(35,24,17,0.65)',
      padding: isAnchor ? undefined : { left: 5, right: 5, top: 1, bottom: 1 },
    }).setOrigin(0.5, 0.5);

    const checkMark = this.add.text(24, -18, '✓', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '20px',
      color: '#22c55e',
      stroke: '#ffffff',
      strokeThickness: 5,
    }).setOrigin(0.5, 0.5).setVisible(false);

    container.add([shadowEllipse, selectionRing, carSprite, badgeCircle, badgeText, namePlate, checkMark]);

    if (!isAnchor) {
      container.setSize(96, 62);
      container.setInteractive({ useHandCursor: true, draggable: true });
      this.input.setDraggable(container);
      container.on('pointerdown', () => {
        if (this.screen !== 'playing' || this.celebrating) return;
        const ent = this.racers.get(def.id);
        if (!ent || ent.verified) return;
        this.selectRacer(def.id);
      });
    }

    return {
      def,
      isAnchor,
      targetOrdinal,
      currentOrdinal: null,
      verified: false,
      pitX: 0,
      pitY: 0,
      baseScale: 0.34,
      container,
      carSprite,
      shadowEllipse,
      selectionRing,
      badgeCircle,
      badgeText,
      namePlate,
      checkMark,
    };
  }

  private layoutScene(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // 1. Scale background to cover viewport cleanly
    const bgTex = this.textures.get('derby_track').getSourceImage();
    const bgScale = Math.max(w / bgTex.width, h / bgTex.height);
    this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);

    // 2. Flash overlay covers full viewport
    this.flashRect.setSize(w, h);

    // 3. Playable left-hand race zone (clear of right-hand clue clipboard)
    const clipW = this.screen === 'playing' ? this.hud.getClipboardWidth() : 0;
    const playLeft = 18;
    const playRight = Math.max(playLeft + 300, w - clipW - 14);
    const playW = playRight - playLeft;

    const topBarH = h < 460 ? 44 : 58;
    const headerBandH = h < 460 ? 28 : 42;
    const pitH = Math.max(76, Math.min(118, h * 0.21));
    const trackTop = topBarH + headerBandH;
    const trackBottom = h - pitH - 10;
    const trackH = Math.max(130, trackBottom - trackTop);

    // Position wooden race-marshal tower overlooking top-right of the track (clear of clipboard)
    const towerScale = Math.min(0.42, Math.max(0.24, (h * 0.15) / 256));
    const towerHalfW = (256 * towerScale) / 2;
    this.marshalTower
      .setScale(towerScale)
      .setPosition(playRight - towerHalfW - 6, topBarH + Math.max(22, headerBandH * 0.52));

    // Track header label
    this.trackBannerText
      .setText(`FINISH-LINE STANDINGS  (${this.puzzle.rangeLabel})`)
      .setFontSize(h < 460 ? 14 : 18)
      .setPosition(playLeft + 4, topBarH + headerBandH * 0.48);

    // Pit label
    this.pitLabelText
      .setFontSize(h < 460 ? 12 : 15)
      .setPosition(playLeft + 4, trackBottom + 14);

    // 4. Compute grid columns & rows for ordinal slots (1st..N)
    const total = this.puzzle.totalSlots;
    let cols = 5;
    if (total === 20 && h < 460) {
      cols = 10; // Compact landscape mobile: 2 rows of 10 fits cleanly!
    } else if (total === 15 && h < 460) {
      cols = 5;
    } else if (total === 10 && playW > 650 && h < 480) {
      cols = 5;
    } else {
      cols = 5;
    }
    const rows = Math.ceil(total / cols);

    const gapX = Math.max(6, Math.min(14, playW * 0.014));
    const gapY = Math.max(6, Math.min(14, trackH * 0.035));
    const slotW = Math.min(150, (playW - gapX * (cols - 1)) / cols);
    const slotH = Math.min(96, (trackH - gapY * (rows - 1)) / rows);

    const gridTotalW = cols * slotW + (cols - 1) * gapX;
    const gridTotalH = rows * slotH + (rows - 1) * gapY;
    const startX = playLeft + (playW - gridTotalW) / 2 + slotW / 2;
    const startY = trackTop + (trackH - gridTotalH) / 2 + slotH / 2;

    for (let i = 0; i < this.slots.length; i++) {
      const slot = this.slots[i];
      const col = i % cols;
      const row = Math.floor(i / cols);
      slot.x = startX + col * (slotW + gapX);
      slot.y = startY + row * (slotH + gapY);
      slot.w = slotW;
      slot.h = slotH;

      slot.container.setPosition(slot.x, slot.y);
      this.drawSlotBase(slot);

      const badgeFontSize = Math.max(11, Math.min(17, Math.floor(slotH * 0.25)));
      slot.ordinalText
        .setFontSize(badgeFontSize)
        .setPosition(0, -slotH / 2 + badgeFontSize * 0.65);

      if (!slot.isAnchor && slot.container.input) {
        const hit = slot.container.input.hitArea as Phaser.Geom.Rectangle;
        hit.setTo(-slotW / 2, -slotH / 2, slotW, slotH);
      }
    }

    // 5. Position Pit Paddock racers cleanly along bottom gravel area
    const activeRacers = this.puzzle.clues.map((c) => this.racers.get(c.racerId)!).filter(Boolean);
    const pitCount = Math.max(1, activeRacers.length);
    const pitZoneY = trackBottom + 28 + (pitH - 28) * 0.48;
    const pitSpacing = Math.min(138, (playW - 24) / pitCount);
    const pitStartX = playLeft + (playW - pitSpacing * (pitCount - 1)) / 2;

    const carBaseScale = Math.min((slotW * 0.78) / 256, (slotH * 0.66) / 256, 0.44);

    activeRacers.forEach((ent, idx) => {
      ent.pitX = pitStartX + idx * pitSpacing;
      ent.pitY = pitZoneY;
      ent.baseScale = Math.max(0.2, carBaseScale);
      this.applyRacerScale(ent);
      if (this.draggingRacerId !== ent.def.id) {
        this.snapRacerToCurrentLocation(ent, false);
      }
    });

    // 6. Position Anchor racers in their fixed finish-line slots
    this.racers.forEach((ent) => {
      if (ent.isAnchor) {
        ent.baseScale = Math.max(0.2, carBaseScale);
        this.applyRacerScale(ent);
        this.snapRacerToCurrentLocation(ent, false);
      }
    });

    // Reposition hint bird if active
    if (this.hintActive && this.hintTargetOrdinal !== null) {
      const slot = this.slots[this.hintTargetOrdinal - 1];
      if (slot) {
        this.drawHintRing(slot);
        this.hintBird.setPosition(slot.x, slot.y - slot.h * 0.52);
        this.hintBubble.setPosition(slot.x, slot.y - slot.h * 0.52 - 38);
      }
    }

    this.refreshVisualHighlights();
  }

  private applyRacerScale(ent: RacerEntity): void {
    const s = ent.baseScale;
    ent.carSprite.setScale(s);
    ent.shadowEllipse.setSize(220 * s, 96 * s).setPosition(0, 22 * s);
    const badgeR = Math.max(8, Math.min(12, 34 * s));
    ent.badgeCircle.setRadius(badgeR).setPosition(-30 * s, 0);
    ent.badgeText.setFontSize(Math.max(10, Math.round(badgeR * 1.15))).setPosition(-30 * s, 0);
    ent.namePlate
      .setFontSize(Math.max(10, Math.min(13, Math.round(36 * s))))
      .setPosition(0, 74 * s);
    ent.checkMark.setPosition(62 * s, -42 * s);

    if (!ent.isAnchor && ent.container.input) {
      const hitW = Math.max(66, 250 * s);
      const hitH = Math.max(48, 170 * s);
      ent.container.setSize(hitW, hitH);
    }
  }

  private drawSlotBase(slot: TrackSlot): void {
    const g = slot.bgGfx;
    g.clear();
    const hw = slot.w / 2;
    const hh = slot.h / 2;
    const isPodium = slot.ordinal <= 3;

    if (slot.isAnchor) {
      g.fillStyle(0x283540, 0.55);
      g.fillRoundedRect(-hw, -hh, slot.w, slot.h, 10);
      g.lineStyle(2, isPodium ? 0xf5b82e : 0xcbd5e1, 0.7);
      g.strokeRoundedRect(-hw, -hh, slot.w, slot.h, 10);
    } else {
      g.fillStyle(0xfff7e6, 0.24);
      g.fillRoundedRect(-hw, -hh, slot.w, slot.h, 10);
      g.lineStyle(3, isPodium ? 0xffd166 : 0xffffff, 0.92);
      g.strokeRoundedRect(-hw, -hh, slot.w, slot.h, 10);
    }
  }

  private highlightHoveredSlot(x: number, y: number): void {
    this.clearSlotHoverHighlights();
    const slot = this.findClosestOpenSlot(x, y);
    if (!slot) return;
    slot.highlightGfx.clear();
    slot.highlightGfx.lineStyle(4, 0xffd166, 1);
    slot.highlightGfx.fillStyle(0xffd166, 0.28);
    slot.highlightGfx.fillRoundedRect(-slot.w / 2, -slot.h / 2, slot.w, slot.h, 10);
    slot.highlightGfx.strokeRoundedRect(-slot.w / 2, -slot.h / 2, slot.w, slot.h, 10);
  }

  private clearSlotHoverHighlights(): void {
    for (const s of this.slots) {
      s.highlightGfx.clear();
    }
  }

  private findClosestOpenSlot(x: number, y: number): TrackSlot | null {
    let best: TrackSlot | null = null;
    let bestDist = Infinity;
    for (const slot of this.slots) {
      if (slot.isAnchor) continue;
      // Don't drop onto an already verified car
      const occ = this.getRacerInSlot(slot.ordinal);
      if (occ && occ.verified) continue;

      const dx = x - slot.x;
      const dy = y - slot.y;
      const dist = Math.hypot(dx, dy);
      const maxRadius = Math.max(slot.w, slot.h) * 0.78;
      if (dist <= maxRadius && dist < bestDist) {
        bestDist = dist;
        best = slot;
      }
    }
    return best;
  }

  private getRacerInSlot(ordinal: number): RacerEntity | null {
    for (const ent of this.racers.values()) {
      if (ent.currentOrdinal === ordinal) return ent;
    }
    return null;
  }

  public selectRacer(racerId: number): void {
    if (this.screen !== 'playing' || this.celebrating) return;
    const ent = this.racers.get(racerId);
    if (!ent || ent.isAnchor || ent.verified) return;

    this.selectedRacerId = this.selectedRacerId === racerId ? null : racerId;
    derbyAudio.play('pickup', 1.05);
    vibratePulse(8);
    this.refreshVisualHighlights();
    this.syncHud();
  }

  private placeRacerInSlot(racerId: number, ordinal: number): void {
    const ent = this.racers.get(racerId);
    const slot = this.slots[ordinal - 1];
    if (!ent || !slot || slot.isAnchor || ent.verified) return;

    const existing = this.getRacerInSlot(ordinal);
    const previousOrdinal = ent.currentOrdinal;

    if (existing && existing.def.id !== racerId) {
      if (existing.verified) {
        this.snapRacerToCurrentLocation(ent);
        return;
      }
      // Swap existing racer back to previous slot or pit
      existing.currentOrdinal = previousOrdinal;
      this.snapRacerToCurrentLocation(existing, true);
    }

    ent.currentOrdinal = ordinal;
    this.selectedRacerId = null;
    this.errorClueIds.delete(racerId);
    this.snapRacerToCurrentLocation(ent, true);
    derbyAudio.play('snap');
    vibratePulse(14);

    if (this.hintActive && this.hintRacerId === racerId && this.hintTargetOrdinal === ordinal) {
      this.dismissHintBird();
    }

    this.refreshVisualHighlights();
    this.syncHud();
  }

  private returnRacerToPit(racerId: number): void {
    const ent = this.racers.get(racerId);
    if (!ent || ent.isAnchor || ent.verified) return;
    ent.currentOrdinal = null;
    this.snapRacerToCurrentLocation(ent, true);
    derbyAudio.play('click');
    this.syncHud();
  }

  private snapRacerToCurrentLocation(ent: RacerEntity, animate = true): void {
    let tx = ent.pitX;
    let ty = ent.pitY;
    let depth = ent.isAnchor ? 9 : 13;

    if (ent.currentOrdinal !== null) {
      const slot = this.slots[ent.currentOrdinal - 1];
      if (slot) {
        tx = slot.x;
        ty = slot.y + slot.h * 0.12;
        depth = ent.isAnchor ? 9 : 14;
      }
    }

    ent.container.setDepth(depth);
    if (animate) {
      this.tweens.add({
        targets: ent.container,
        x: tx,
        y: ty,
        duration: 180,
        ease: 'Back.easeOut',
      });
    } else {
      ent.container.setPosition(tx, ty);
    }
  }

  private refreshVisualHighlights(): void {
    this.racers.forEach((ent) => {
      ent.selectionRing.clear();
      if (this.selectedRacerId === ent.def.id) {
        const r = Math.max(28, 128 * ent.baseScale);
        ent.selectionRing.lineStyle(4, 0xffd166, 1);
        ent.selectionRing.strokeEllipse(0, 0, r * 1.9, r * 1.15);
      }
      ent.checkMark.setVisible(ent.verified);
    });
  }

  public checkPhotoFinish(): void {
    if (this.screen !== 'playing' || this.celebrating) return;

    const placedRacers = this.puzzle.clues
      .map((c) => this.racers.get(c.racerId)!)
      .filter((e) => e && e.currentOrdinal !== null);

    if (placedRacers.length === 0) {
      derbyAudio.play('error');
      this.hud.showToast('Slide at least one racer onto the finish-line track first!', 'info', 2000);
      return;
    }

    // Camera shutter + white photo-finish flash!
    derbyAudio.play('camera');
    this.flashRect.setAlpha(0.75);
    this.tweens.add({
      targets: this.flashRect,
      alpha: 0,
      duration: 280,
      ease: 'Quad.easeOut',
    });

    this.errorClueIds.clear();
    let wrongCount = 0;
    let newlyVerified = 0;

    for (const clue of this.puzzle.clues) {
      const ent = this.racers.get(clue.racerId);
      if (!ent || ent.verified || ent.currentOrdinal === null) continue;

      if (ent.currentOrdinal === clue.targetOrdinal) {
        ent.verified = true;
        newlyVerified++;
        ent.checkMark.setVisible(true);
        // Happy hop for verified car
        this.tweens.add({
          targets: ent.container,
          scaleX: 1.15,
          scaleY: 1.15,
          duration: 130,
          yoyo: true,
          ease: 'Quad.easeOut',
        });
      } else {
        wrongCount++;
        this.errorClueIds.add(ent.def.id);
        this.bounceWrongCar(ent);
      }
    }

    if (wrongCount > 0) {
      this.mistakes += wrongCount;
      this.score = Math.max(0, this.score - wrongCount * 25);
      this.penaltySlowdownTimer = 5.0; // slows bonus time for 5s as playful penalty
      derbyAudio.play('error');
      vibratePulse(35);

      this.hud.showToast(
        wrongCount === 1
          ? `Oops! 1 racer missed their clue (-25 pts). Try again!`
          : `Oops! ${wrongCount} racers missed their clues (-${wrongCount * 25} pts).`,
        'error',
        2400,
      );

      // Mystery Hint Bird arrives after 3 mistakes!
      if (this.mistakes >= 3 && !this.hintActive) {
        this.spawnHintBird();
      }
    } else if (newlyVerified > 0) {
      derbyAudio.play('honk', 1.12);
    }

    // Check if ALL clues are now verified!
    const allSolved = this.puzzle.clues.every((c) => this.racers.get(c.racerId)?.verified);
    this.refreshVisualHighlights();
    this.syncHud();

    if (allSolved) {
      this.triggerGrandCelebration();
    } else if (wrongCount === 0 && placedRacers.length < this.puzzle.clues.length) {
      this.hud.showToast('Great start! Place the remaining racers from the pit!', 'success', 2000);
    }
  }

  private bounceWrongCar(ent: RacerEntity): void {
    // Red glow fill flash (Phaser 4 TintModes.FILL)
    ent.carSprite.setTint(0xff3b30).setTintMode(Phaser.TintModes.FILL);

    const origX = ent.container.x;
    this.tweens.add({
      targets: ent.container,
      x: origX - 10,
      duration: 55,
      yoyo: true,
      repeat: 3,
      onComplete: () => {
        // Restore vibrant car tint cleanly
        ent.carSprite.clearTint().setTint(ent.def.colorNum).setTintMode(Phaser.TintModes.MULTIPLY);
        ent.currentOrdinal = null;
        this.snapRacerToCurrentLocation(ent, true);
        this.syncHud();
      },
    });
  }

  private spawnHintBird(): void {
    // Pick first unverified clue racer
    const targetClue = this.puzzle.clues.find((c) => !this.racers.get(c.racerId)?.verified);
    if (!targetClue) return;
    const slot = this.slots[targetClue.targetOrdinal - 1];
    const racer = getRacerById(targetClue.racerId);
    if (!slot) return;

    this.hintActive = true;
    this.hintRacerId = targetClue.racerId;
    this.hintTargetOrdinal = targetClue.targetOrdinal;
    this.selectedRacerId = targetClue.racerId;

    derbyAudio.play('bird');
    this.hud.showToast(
      `🐦 Mystery Bird Hint: Put ${racer.name} in ${formatOrdinal(targetClue.targetOrdinal)}!`,
      'hint',
      3400,
    );

    this.drawHintRing(slot);
    this.hintBird.setVisible(true).setScale(0.24).setPosition(-80, slot.y - 60);
    this.hintBubbleText.setText(`Try ${formatOrdinal(targetClue.targetOrdinal)}!`);
    this.hintBubble.setVisible(false);

    this.tweens.add({
      targets: this.hintBird,
      x: slot.x,
      y: slot.y - slot.h * 0.52,
      duration: 650,
      ease: 'Back.easeOut',
      onComplete: () => {
        if (!this.hintActive) return;
        this.hintBubble.setPosition(slot.x, slot.y - slot.h * 0.52 - 38).setVisible(true);
      },
    });
    this.syncHud();
  }

  private drawHintRing(slot: TrackSlot): void {
    this.hintRing.clear().setVisible(true);
    this.hintRing.lineStyle(5, 0x38bdf8, 1);
    this.hintRing.strokeRoundedRect(slot.x - slot.w / 2 - 3, slot.y - slot.h / 2 - 3, slot.w + 6, slot.h + 6, 12);
  }

  private dismissHintBird(): void {
    this.hintActive = false;
    this.hintRacerId = null;
    this.hintTargetOrdinal = null;
    this.hintRing.setVisible(false).clear();
    this.hintBird.setVisible(false);
    this.hintBubble.setVisible(false);
  }

  private triggerGrandCelebration(): void {
    this.celebrating = true;
    this.marshalWaving = true;
    this.dismissHintBird();
    derbyAudio.play('victory');

    // Save progress
    const prevBest = this.saveData.bestScores[this.levelIndex] ?? 0;
    this.saveData.bestScores[this.levelIndex] = Math.max(prevBest, Math.round(this.score));
    this.saveData.highestLevelUnlocked = Math.max(this.saveData.highestLevelUnlocked, this.levelIndex + 1);
    persistSaveData(this.saveData);

    // 1. All racers honk their horns and bounce in a staggered parade!
    let idx = 0;
    this.racers.forEach((ent) => {
      const delay = idx * 75;
      idx++;
      this.time.delayedCall(delay, () => {
        if (!this.celebrating) return;
        if (idx % 2 === 1) {
          derbyAudio.play('honk', 0.9 + (ent.def.id % 5) * 0.08);
        }
        this.tweens.add({
          targets: ent.container,
          y: ent.container.y - 12,
          duration: 160,
          yoyo: true,
          repeat: 2,
          ease: 'Sine.easeInOut',
        });
      });
    });

    // 2. Stamp big Gold, Silver, and Bronze medals onto 1st, 2nd, and 3rd place cars!
    [1, 2, 3].forEach((ord, medalFrame) => {
      const slot = this.slots[ord - 1];
      if (!slot) return;
      this.time.delayedCall(260 + medalFrame * 200, () => {
        if (!this.celebrating) return;
        const medal = this.add.image(slot.x + slot.w * 0.24, slot.y - slot.h * 0.14, 'medals', medalFrame)
          .setDepth(24)
          .setScale(0.65);
        this.celebrationObjects.push(medal);
        const targetScale = Math.min(0.24, (slot.h * 0.62) / 256);
        this.tweens.add({
          targets: medal,
          scale: targetScale,
          duration: 280,
          ease: 'Bounce.easeOut',
        });
        derbyAudio.play('snap', 1.25 - medalFrame * 0.1);
      });
    });

    // 3. Confetti Storm + Firework Bursts!
    const confettiColors = [0xff595e, 0xffca3a, 0x8ac926, 0x1982c4, 0x9b5de5, 0xffffff];
    const confetti = this.add.particles(0, -10, 'confetti_dot', {
      x: { min: 0, max: this.scale.width },
      lifespan: 2600,
      speedY: { min: 130, max: 280 },
      speedX: { min: -70, max: 70 },
      rotate: { min: 0, max: 360 },
      scale: { start: 1.0, end: 0.45 },
      tint: confettiColors,
      quantity: 3,
      frequency: 45,
    }).setDepth(30);
    this.celebrationObjects.push(confetti);

    // 3 Firework bursts
    for (let f = 0; f < 3; f++) {
      this.time.delayedCall(200 + f * 380, () => {
        if (!this.celebrating) return;
        const fx = this.scale.width * (0.2 + f * 0.25);
        const fy = this.scale.height * (0.22 + (f % 2) * 0.15);
        const burst = this.add.particles(fx, fy, 'confetti_dot', {
          speed: { min: 70, max: 210 },
          angle: { min: 0, max: 360 },
          scale: { start: 1.1, end: 0 },
          lifespan: 850,
          tint: confettiColors,
          gravityY: 120,
          emitting: false,
        }).setDepth(31);
        burst.explode(28);
        this.celebrationObjects.push(burst);
      });
    }

    // 4. Massive Championship Trophy slides into view cleanly inside the track zone!
    const clipW = this.hud.getClipboardWidth();
    const openRight = Math.max(360, this.scale.width - clipW - 18);
    const trophyScale = Math.min(0.82, (this.scale.height * 0.42) / 256);
    const trophyHalfW = (256 * trophyScale) / 2;
    this.trophySprite
      .setVisible(true)
      .setScale(trophyScale)
      .setPosition(openRight + 140, this.scale.height * 0.5);
    this.tweens.add({
      targets: this.trophySprite,
      x: openRight - trophyHalfW - 12,
      duration: 620,
      ease: 'Back.easeOut',
    });

    // 5. Show Victory Card
    const stars = this.mistakes === 0 ? 3 : this.mistakes <= 2 ? 2 : 1;
    this.time.delayedCall(900, () => {
      if (!this.celebrating) return;
      this.hud.showVictory({
        heatNumber: this.puzzle.heatNumber,
        title: this.puzzle.title,
        score: this.score,
        mistakes: this.mistakes,
        stars,
      });
    });
  }

  public autoSolveForTest(): void {
    if (this.screen === 'title') this.startGame();
    for (const clue of this.puzzle.clues) {
      this.placeRacerInSlot(clue.racerId, clue.targetOrdinal);
    }
    this.checkPhotoFinish();
  }

  public getHandleState() {
    const placedCount = this.puzzle
      ? this.puzzle.clues.filter((c) => this.racers.get(c.racerId)?.currentOrdinal !== null).length
      : 0;
    return {
      screen: this.screen,
      score: Math.round(this.score),
      lives: Math.max(0, 3 - (this.mistakes % 3)),
      level: this.levelIndex + 1,
      heatTitle: this.puzzle ? this.puzzle.title : '',
      totalSlots: this.puzzle ? this.puzzle.totalSlots : 5,
      mistakes: this.mistakes,
      placedCount,
      requiredCount: this.puzzle ? this.puzzle.clues.length : 0,
      hintActive: this.hintActive,
      muted: derbyAudio.isMuted(),
      player: {
        selectedRacerId: this.selectedRacerId,
        marshalWaving: this.marshalWaving,
      },
    };
  }

  public stepSim(seconds: number): void {
    this.advanceTime(seconds);
  }

  private syncHud(): void {
    if (!this.puzzle) return;
    const placements = new Map<number, number | null>();
    const verifiedIds = new Set<number>();
    let placedCount = 0;

    for (const clue of this.puzzle.clues) {
      const ent = this.racers.get(clue.racerId);
      const ord = ent?.currentOrdinal ?? null;
      placements.set(clue.racerId, ord);
      if (ord !== null) placedCount++;
      if (ent?.verified) verifiedIds.add(clue.racerId);
    }

    this.hud.updateStats({
      score: this.score,
      elapsedSec: this.elapsedSec,
      mistakes: this.mistakes,
      hintActive: this.hintActive,
      placedCount,
      requiredCount: this.puzzle.clues.length,
      penaltySlowdown: this.penaltySlowdownTimer > 0,
    });
    this.hud.updateClueStates(placements, verifiedIds, this.selectedRacerId, this.errorClueIds);
  }

  private advanceTime(dt: number): void {
    this.idleClock += dt;

    // Gentle lively marshal tower animation (waves faster during victory!)
    if (this.marshalTower) {
      const freq = this.marshalWaving ? 11 : 2.6;
      const amp = this.marshalWaving ? 0.08 : 0.025;
      this.marshalTower.setRotation(Math.sin(this.idleClock * freq) * amp);
    }

    // Gentle bird wing hover bob when Mystery Hint is active
    if (this.hintActive && this.hintBird.visible && this.hintTargetOrdinal !== null) {
      const slot = this.slots[this.hintTargetOrdinal - 1];
      if (slot) {
        this.hintBird.y = slot.y - slot.h * 0.52 + Math.sin(this.idleClock * 7) * 5;
        this.hintBubble.y = this.hintBird.y - 38;
      }
    }

    // Gentle engine-idle car micro-wobble on track & title screen
    this.racers.forEach((ent) => {
      if (this.draggingRacerId === ent.def.id) return;
      ent.carSprite.y = Math.sin(this.idleClock * 6 + ent.def.id) * 1.1;
    });

    if (this.screen === 'playing' && !this.celebrating) {
      // Score/time penalty slows bonus time ticking
      const timeRate = this.penaltySlowdownTimer > 0 ? 0.5 : 1.0;
      if (this.penaltySlowdownTimer > 0) {
        this.penaltySlowdownTimer = Math.max(0, this.penaltySlowdownTimer - dt);
      }
      this.elapsedSec += dt * timeRate;
      this.syncHud();
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(0.05, delta / 1000);
    this.advanceTime(dt);
  }
}
