import Phaser from 'phaser';
import type {
  GameStateSnapshot,
  PaintJobId,
  RoundConfig,
  RoundEvaluation,
  SaveData,
} from '../types';
import {
  generateRound,
  getPaintJob,
  getPierTier,
  PAINT_JOBS,
  PIER_TIERS,
  SEABIRD_TREAT_COST,
} from '../data/harborData';
import { evaluateDispatch } from '../logic/evaluator';
import type { HarborAudio } from '../systems/audio';
import type { HarborHud } from '../ui/hud';

interface LayoutMetrics {
  w: number;
  h: number;
  topSafe: number;
  bottomSafe: number;
  dockRect: Phaser.Geom.Rectangle;
  overflowRect: Phaser.Geom.Rectangle;
  basinRect: Phaser.Geom.Rectangle;
}

interface BoatEntity {
  index: number;
  baseX: number;
  baseY: number;
  bobPhase: number;
  container: Phaser.GameObjects.Container;
  wake: Phaser.GameObjects.Ellipse;
  hull: Phaser.GameObjects.Image;
  pennant: Phaser.GameObjects.Graphics;
  deckHighlight: Phaser.GameObjects.Graphics;
  barrelSprites: Phaser.GameObjects.Image[];
  badgeBg: Phaser.GameObjects.Graphics;
  badgeText: Phaser.GameObjects.Text;
  slipperyIcon: Phaser.GameObjects.Text;
  hitZone: Phaser.GameObjects.Zone;
  load: number;
  scale: number;
  deckCenterY: number;
  deckW: number;
  deckH: number;
}

interface SlipperyEventState {
  active: boolean;
  boatIndex: number;
  timer: number;
  maxTimer: number;
  barrelSprite: Phaser.GameObjects.Image | null;
  ringGraphic: Phaser.GameObjects.Graphics | null;
  hitZone: Phaser.GameObjects.Zone | null;
  startX: number;
  startY: number;
  endX: number;
  endY: number;
}

interface AmbientGull {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  bobPhase: number;
  temporary?: boolean;
}

export interface HarborSceneDeps {
  audio: HarborAudio;
  hud: HarborHud;
  initialSave: SaveData;
  onSaveChanged: (save: SaveData) => void;
}

export class HarborScene extends Phaser.Scene {
  private deps!: HarborSceneDeps;
  private save!: SaveData;

  private screen: 'title' | 'playing' | 'gameover' = 'title';
  private round!: RoundConfig;
  private dockBarrels = 0;
  private overflowBarrels = 0;
  private carriedCount = 0;
  private carryOrigin: 'dock' | 'overflow' | number = 'dock';
  private batchSize = 1;
  private isDragging = false;
  private animatingOutcome = false;
  private lastOutcome: 'none' | 'success' | 'capsize' = 'none';
  private elapsedTime = 0;
  private slipperyTriggeredThisRound = false;
  private slipperyDelayTimer = 0;

  private metrics!: LayoutMetrics;

  // World display objects
  private waterTile!: Phaser.GameObjects.TileSprite;
  private dockBg!: Phaser.GameObjects.TileSprite;
  private overflowBg!: Phaser.GameObjects.TileSprite;
  private dockShadowGfx!: Phaser.GameObjects.Graphics;
  private dockDecorGfx!: Phaser.GameObjects.Graphics;
  private dockHitZone!: Phaser.GameObjects.Zone;
  private overflowHitZone!: Phaser.GameObjects.Zone;
  private dockLabelBg!: Phaser.GameObjects.Graphics;
  private dockLabelText!: Phaser.GameObjects.Text;
  private overflowLabelBg!: Phaser.GameObjects.Graphics;
  private overflowLabelText!: Phaser.GameObjects.Text;

  private dockBarrelSprites: Phaser.GameObjects.Image[] = [];
  private overflowBarrelSprites: Phaser.GameObjects.Image[] = [];
  private boats: BoatEntity[] = [];

  // Ambient diorama props
  private palmSprites: Phaser.GameObjects.Image[] = [];
  private buoySprites: { sprite: Phaser.GameObjects.Image; baseX: number; baseY: number; phase: number }[] = [];
  private crateSprites: { sprite: Phaser.GameObjects.Image; baseX: number; baseY: number; phase: number }[] = [];
  private catSprite!: Phaser.GameObjects.Image;
  private catZzzText!: Phaser.GameObjects.Text;
  private cloudShadows: { ellipse: Phaser.GameObjects.Ellipse; speed: number }[] = [];
  private gulls: AmbientGull[] = [];

  // Overhead harbor crane
  private craneBeamGfx!: Phaser.GameObjects.Graphics;
  private craneTrolley!: Phaser.GameObjects.Image;
  private slingContainer!: Phaser.GameObjects.Container;
  private slingRopeGfx!: Phaser.GameObjects.Graphics;
  private slingBarrels: Phaser.GameObjects.Image[] = [];
  private slingCountBg!: Phaser.GameObjects.Graphics;
  private slingCountText!: Phaser.GameObjects.Text;
  private craneTargetX = 300;
  private craneTargetY = 240;
  private craneX = 300;
  private craneY = 240;

  // Slippery deck mini-event
  private slippery: SlipperyEventState = {
    active: false,
    boatIndex: -1,
    timer: 0,
    maxTimer: 5.5,
    barrelSprite: null,
    ringGraphic: null,
    hitZone: null,
    startX: 0,
    startY: 0,
    endX: 0,
    endY: 0,
  };

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'HarborScene' });
  }

  public configure(deps: HarborSceneDeps): void {
    this.deps = deps;
    this.save = {
      ...deps.initialSave,
      unlockedPaints: [...deps.initialSave.unlockedPaints],
    };
  }

  public preload(): void {
    this.load.image('water', 'assets/backgrounds/harbor_water.png');
    this.load.image('dock_planks', 'assets/backgrounds/dock_planks.png');
    this.load.image('tugboat', 'assets/sprites/tugboat.png');
    this.load.image('barrel', 'assets/sprites/barrel.png');
    this.load.image('crane_trolley', 'assets/sprites/crane_trolley.png');
    this.load.image('palm_tree', 'assets/sprites/palm_tree.png');
    this.load.image('seagull', 'assets/sprites/seagull.png');
    this.load.image('dolphin', 'assets/sprites/dolphin.png');
    this.load.image('buoy', 'assets/sprites/buoy.png');
    this.load.image('sleeping_cat', 'assets/sprites/sleeping_cat.png');
    this.load.image('dock_crate', 'assets/sprites/dock_crate.png');
    this.load.image('gold_coin', 'assets/sprites/gold_coin.png');
  }

  public create(): void {
    // Reset per-run flags cleanly on scene restart
    this.animatingOutcome = false;
    this.carriedCount = 0;
    this.isDragging = false;
    this.lastOutcome = 'none';
    this.elapsedTime = 0;
    this.dockBarrelSprites = [];
    this.overflowBarrelSprites = [];
    this.boats = [];
    this.palmSprites = [];
    this.buoySprites = [];
    this.crateSprites = [];
    this.cloudShadows = [];
    this.gulls = [];
    this.slingBarrels = [];

    const w = this.scale.width;
    const h = this.scale.height;

    // 1. Water background TileSprite
    this.waterTile = this.add.tileSprite(0, 0, w, h, 'water').setOrigin(0, 0).setDepth(0);
    this.waterTile.setTileScale(0.35, 0.35);

    // 2. Wooden Main Dock & Overflow Pier TileSprites
    this.dockBg = this.add.tileSprite(0, 0, 300, 300, 'dock_planks').setOrigin(0, 0).setDepth(5);
    this.dockBg.setTileScale(0.28, 0.28);

    this.overflowBg = this.add.tileSprite(0, 0, 300, 140, 'dock_planks').setOrigin(0, 0).setDepth(5);
    this.overflowBg.setTileScale(0.28, 0.28);

    this.dockShadowGfx = this.add.graphics().setDepth(4);
    this.dockDecorGfx = this.add.graphics().setDepth(6);

    // Labels for Main Dock and Overflow Pier
    this.dockLabelBg = this.add.graphics().setDepth(12);
    this.dockLabelText = this.add
      .text(0, 0, 'MAIN DOCK: 12', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#fff8e7',
        stroke: '#14324a',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(13);

    this.overflowLabelBg = this.add.graphics().setDepth(12);
    this.overflowLabelText = this.add
      .text(0, 0, 'OVERFLOW PIER: 0', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '17px',
        color: '#ffdf6b',
        stroke: '#14324a',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(13);

    // Interactive zones for dock & overflow pier
    this.dockHitZone = this.add.zone(0, 0, 100, 100).setOrigin(0, 0).setDepth(14).setInteractive({ useHandCursor: true });
    this.overflowHitZone = this.add.zone(0, 0, 100, 100).setOrigin(0, 0).setDepth(14).setInteractive({ useHandCursor: true });

    this.dockHitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.handleZonePointerDown('dock', pointer);
    });
    this.overflowHitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.handleZonePointerDown('overflow', pointer);
    });

    // 3. Ambient diorama props (crates, sleeping cat, palm trees, buoys, clouds, seagulls)
    this.createAmbientProps();

    // 4. Overhead Harbor Crane & Sling
    this.createCraneRig();

    // 5. Global pointer tracking for smooth crane & drag-and-drop
    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.craneTargetX = pointer.x;
      this.craneTargetY = pointer.y;
    });

    this.input.on('pointerup', (pointer: Phaser.Input.Pointer) => {
      if (this.isDragging && this.carriedCount > 0) {
        this.isDragging = false;
        this.handleDropAtPoint(pointer.x, pointer.y);
      }
    });

    // 6. Keyboard shortcuts for desktop accessibility
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (this.screen !== 'playing' || this.animatingOutcome || this.deps.hud.isShopOpen()) return;
      if (ev.key >= '1' && ev.key <= '5') {
        const idx = Number(ev.key) - 1;
        if (idx < this.boats.length) {
          if (this.carriedCount === 0 && this.dockBarrels > 0) {
            this.pickFrom('dock');
          }
          if (this.carriedCount > 0) {
            this.dropOnto(idx);
          }
        }
      } else if (ev.key === 'o' || ev.key === 'O') {
        if (this.carriedCount === 0 && this.dockBarrels > 0) {
          this.pickFrom('dock');
        }
        if (this.carriedCount > 0) {
          this.dropOnto('overflow');
        }
      } else if (ev.key === 'r' || ev.key === 'R') {
        this.resetCurrentRound();
      } else if (ev.key === 'Enter' || ev.key === ' ') {
        ev.preventDefault();
        this.triggerSetSail();
      }
    });

    // 7. Initial layout & first round (visible live behind the Title screen!)
    this.computeLayout(w, h);
    this.loadRound(this.save.roundsCompleted + 1);
    this.applyLayout();

    // Resize listener with clean shutdown unsubscribe
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.computeLayout(gameSize.width, gameSize.height);
      this.applyLayout();
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    // Notify HUD that scene is ready
    this.deps.hud.updateCoins(this.save.coins, this.save.luckyBoostActive);
    this.deps.hud.setMuteLabel(this.deps.audio.isMuted());
    this.deps.hud.setReady();
  }

  private createAmbientProps(): void {
    // Shifting decorative dock crates
    for (let i = 0; i < 2; i++) {
      const sp = this.add.image(0, 0, 'dock_crate').setDepth(9);
      this.crateSprites.push({ sprite: sp, baseX: 0, baseY: 0, phase: i * 1.9 });
    }

    // Sleepy harbor tabby cat napping near the crane tracks
    this.catSprite = this.add.image(0, 0, 'sleeping_cat').setDepth(10);
    this.catZzzText = this.add
      .text(0, 0, 'zZz', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '14px',
        color: '#fff8e7',
        stroke: '#14324a',
        strokeThickness: 3,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(11);

    // Swaying island palm trees
    for (let i = 0; i < 3; i++) {
      const palm = this.add.image(0, 0, 'palm_tree').setDepth(26);
      this.palmSprites.push(palm);
    }

    // Bobbing harbor channel buoys
    for (let i = 0; i < 2; i++) {
      const buoy = this.add.image(0, 0, 'buoy').setDepth(7);
      this.buoySprites.push({ sprite: buoy, baseX: 0, baseY: 0, phase: i * 2.4 });
    }

    // Drifting soft cloud shadows across harbor water
    for (let i = 0; i < 3; i++) {
      const cloud = this.add
        .ellipse(200 + i * 320, 120 + i * 170, 210, 88, 0xffffff, 0.14)
        .setDepth(24);
      this.cloudShadows.push({ ellipse: cloud, speed: 12 + i * 5 });
    }

    // Passing coastal seagulls
    for (let i = 0; i < 2; i++) {
      const g = this.add
        .image(150 + i * 420, 90 + i * 180, 'seagull')
        .setScale(0.24)
        .setDepth(38)
        .setAlpha(0.92);
      this.gulls.push({
        sprite: g,
        vx: 38 + i * 16,
        vy: (i % 2 === 0 ? 1 : -1) * 9,
        bobPhase: i * 2.1,
      });
    }
  }

  private createCraneRig(): void {
    this.craneBeamGfx = this.add.graphics().setDepth(32);
    this.craneTrolley = this.add.image(300, 100, 'crane_trolley').setDepth(34).setScale(0.26);

    this.slingContainer = this.add.container(300, 240).setDepth(36);
    this.slingRopeGfx = this.add.graphics().setDepth(33);
    this.slingCountBg = this.add.graphics();
    this.slingCountText = this.add
      .text(0, 24, '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#14324a',
        stroke: '#fff8e7',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5);

    for (let i = 0; i < 5; i++) {
      const b = this.add.image(0, 0, 'barrel').setVisible(false);
      this.slingBarrels.push(b);
      this.slingContainer.add(b);
    }
    this.slingContainer.add([this.slingCountBg, this.slingCountText]);
    this.slingContainer.setVisible(false);
  }

  private computeLayout(w: number, h: number): void {
    const topSafe = h < 480 ? 58 : 84;
    const bottomSafe = h < 480 ? 56 : 74;
    const usableH = Math.max(220, h - topSafe - bottomSafe);

    const dockW = Phaser.Math.Clamp(Math.round(w * 0.31), 210, 380);
    const mainDockH = Math.round(usableH * 0.62);
    const gapY = 12;
    const overflowH = Math.max(92, usableH - mainDockH - gapY);

    const dockRect = new Phaser.Geom.Rectangle(14, topSafe, dockW, mainDockH);
    const overflowRect = new Phaser.Geom.Rectangle(14, topSafe + mainDockH + gapY, dockW, overflowH);
    const basinX = dockRect.right + 22;
    const basinRect = new Phaser.Geom.Rectangle(
      basinX,
      topSafe,
      Math.max(260, w - basinX - 18),
      usableH
    );

    this.metrics = { w, h, topSafe, bottomSafe, dockRect, overflowRect, basinRect };
  }

  private applyLayout(): void {
    const { w, h, dockRect, overflowRect, basinRect } = this.metrics;

    // Resize water background
    this.waterTile.setSize(w, h);

    // Resize wooden docks
    this.dockBg.setPosition(dockRect.x, dockRect.y).setSize(dockRect.width, dockRect.height);
    this.overflowBg
      .setPosition(overflowRect.x, overflowRect.y)
      .setSize(overflowRect.width, overflowRect.height);

    // Draw dock timber framing, pilings, crane rails, and Overflow Pier dashed zone
    this.dockShadowGfx.clear();
    this.dockDecorGfx.clear();

    // Soft water drop-shadow beneath docks
    this.dockShadowGfx.fillStyle(0x0a3b4c, 0.38);
    this.dockShadowGfx.fillRoundedRect(dockRect.x + 6, dockRect.y + 8, dockRect.width, dockRect.height, 10);
    this.dockShadowGfx.fillRoundedRect(
      overflowRect.x + 6,
      overflowRect.y + 8,
      overflowRect.width,
      overflowRect.height,
      10
    );

    // Timber border outlines
    this.dockDecorGfx.lineStyle(5, 0x5c3312, 1);
    this.dockDecorGfx.strokeRoundedRect(dockRect.x, dockRect.y, dockRect.width, dockRect.height, 8);
    this.dockDecorGfx.lineStyle(5, 0x5c3312, 1);
    this.dockDecorGfx.strokeRoundedRect(
      overflowRect.x,
      overflowRect.y,
      overflowRect.width,
      overflowRect.height,
      8
    );

    // Steel crane rail tracks along top & right edge of main dock
    this.dockDecorGfx.lineStyle(3, 0x3b4d5e, 0.9);
    this.dockDecorGfx.lineBetween(dockRect.x + 8, dockRect.y + 10, dockRect.right - 8, dockRect.y + 10);
    this.dockDecorGfx.lineBetween(dockRect.x + 8, dockRect.y + 16, dockRect.right - 8, dockRect.y + 16);

    // Corner mooring pilings (wooden posts)
    const pilings = [
      [dockRect.x + 6, dockRect.y + 6],
      [dockRect.right - 6, dockRect.y + 6],
      [dockRect.right - 6, dockRect.bottom - 6],
      [dockRect.x + 6, dockRect.bottom - 6],
      [overflowRect.right - 6, overflowRect.y + 6],
      [overflowRect.right - 6, overflowRect.bottom - 6],
      [overflowRect.x + 6, overflowRect.bottom - 6],
    ];
    for (const [px, py] of pilings) {
      this.dockDecorGfx.fillStyle(0x6e3f19, 1);
      this.dockDecorGfx.fillCircle(px, py, 9);
      this.dockDecorGfx.lineStyle(2.5, 0x14324a, 1);
      this.dockDecorGfx.strokeCircle(px, py, 9);
      this.dockDecorGfx.fillStyle(0xb97c46, 1);
      this.dockDecorGfx.fillCircle(px, py, 4.5);
    }

    // Overflow Pier chalk-dashed inner bay
    this.dockDecorGfx.fillStyle(0x14324a, 0.22);
    this.dockDecorGfx.fillRoundedRect(
      overflowRect.x + 12,
      overflowRect.y + 30,
      overflowRect.width - 24,
      overflowRect.height - 40,
      10
    );
    this.dockDecorGfx.lineStyle(2.5, 0xffdf6b, 0.85);
    this.dockDecorGfx.strokeRoundedRect(
      overflowRect.x + 12,
      overflowRect.y + 30,
      overflowRect.width - 24,
      overflowRect.height - 40,
      10
    );

    // Hit zones
    this.dockHitZone.setPosition(dockRect.x, dockRect.y).setSize(dockRect.width, dockRect.height);
    this.overflowHitZone
      .setPosition(overflowRect.x, overflowRect.y)
      .setSize(overflowRect.width, overflowRect.height);

    // Dock & Overflow header pills
    this.updateZoneLabels();

    // Ambient prop placements
    const propScale = Phaser.Math.Clamp(w / 1280, 0.68, 1.0);

    // Decorative dock crates near bottom-left of main dock
    if (this.crateSprites.length >= 2) {
      this.crateSprites[0].baseX = dockRect.x + 28;
      this.crateSprites[0].baseY = dockRect.bottom - 26;
      this.crateSprites[0].sprite.setPosition(this.crateSprites[0].baseX, this.crateSprites[0].baseY).setScale(0.15 * propScale);

      this.crateSprites[1].baseX = dockRect.x + 62;
      this.crateSprites[1].baseY = dockRect.bottom - 24;
      this.crateSprites[1].sprite
        .setPosition(this.crateSprites[1].baseX, this.crateSprites[1].baseY)
        .setScale(0.13 * propScale)
        .setAngle(12);
    }

    // Sleepy harbor cat near top-right corner of main dock by the crane tracks
    this.catSprite
      .setPosition(dockRect.right - 28, dockRect.y + 32)
      .setScale(0.15 * propScale);
    this.catZzzText.setPosition(dockRect.right - 14, dockRect.y + 14);

    // Palm trees along far-left edge & bottom-left corner
    const palmPositions = [
      { x: 18, y: dockRect.y + 20, s: 0.34 * propScale },
      { x: 16, y: overflowRect.bottom - 12, s: 0.31 * propScale },
      { x: w - 24, y: h - 24, s: 0.36 * propScale },
    ];
    this.palmSprites.forEach((p, i) => {
      const pos = palmPositions[i];
      p.setPosition(pos.x, pos.y).setScale(pos.s);
    });

    // Channel buoys floating in upper-right and lower-right harbor water
    const buoyPositions = [
      { x: basinRect.right - 22, y: basinRect.y + 26 },
      { x: basinRect.right - 28, y: basinRect.bottom - 24 },
    ];
    this.buoySprites.forEach((b, i) => {
      b.baseX = buoyPositions[i].x;
      b.baseY = buoyPositions[i].y;
      b.sprite.setPosition(b.baseX, b.baseY).setScale(0.16 * propScale);
    });

    // Layout tugboats & barrels
    this.layoutBoats();
    this.layoutDockBarrels();
    this.layoutOverflowBarrels();
    this.updateCraneVisuals();
  }

  private updateZoneLabels(): void {
    const { dockRect, overflowRect } = this.metrics;

    this.dockLabelText.setText(`MAIN DOCK: ${this.dockBarrels}`);
    this.dockLabelText.setPosition(dockRect.centerX, dockRect.y + 22);
    this.dockLabelBg.clear();
    this.dockLabelBg.fillStyle(0x14324a, 0.88);
    this.dockLabelBg.fillRoundedRect(dockRect.centerX - 82, dockRect.y + 9, 164, 26, 10);

    const ovText =
      this.overflowBarrels > 0
        ? `OVERFLOW PIER: ${this.overflowBarrels}`
        : 'OVERFLOW PIER (R)';
    this.overflowLabelText.setText(ovText);
    this.overflowLabelText.setPosition(overflowRect.centerX, overflowRect.y + 16);
    this.overflowLabelBg.clear();
    this.overflowLabelBg.fillStyle(0x14324a, 0.88);
    this.overflowLabelBg.fillRoundedRect(overflowRect.centerX - 96, overflowRect.y + 4, 192, 24, 10);
  }

  public loadRound(roundNumber: number): void {
    this.clearSlipperyEvent();
    this.animatingOutcome = false;
    this.carriedCount = 0;
    this.isDragging = false;
    this.lastOutcome = 'none';
    this.slipperyTriggeredThisRound = false;
    this.slipperyDelayTimer = 3.2;

    this.round = generateRound(roundNumber, this.save.pierTier);
    this.dockBarrels = this.round.totalBarrels;
    this.overflowBarrels = 0;

    this.rebuildBoats(this.round.boatCount);
    this.layoutBoats();
    this.layoutDockBarrels();
    this.layoutOverflowBarrels();
    this.updateZoneLabels();
    this.updateSlingVisuals();

    this.deps.hud.updateMission(this.round);
    this.deps.hud.setControlsEnabled(true);
  }

  public resetCurrentRound(): void {
    if (this.animatingOutcome) return;
    this.deps.audio.playSfx('click');
    this.clearSlipperyEvent();
    this.carriedCount = 0;
    this.isDragging = false;
    this.dockBarrels = this.round.totalBarrels;
    this.overflowBarrels = 0;
    for (const b of this.boats) {
      b.load = 0;
      b.container.setAngle(0).setScale(1).setAlpha(1);
      b.container.setPosition(b.baseX, b.baseY);
    }
    this.layoutDockBarrels();
    this.layoutOverflowBarrels();
    this.refreshAllBoatDecks();
    this.updateZoneLabels();
    this.updateSlingVisuals();
  }

  private rebuildBoats(count: number): void {
    for (const b of this.boats) {
      b.hitZone.destroy();
      b.wake.destroy();
      b.container.destroy(true);
    }
    this.boats = [];

    const paint = getPaintJob(this.save.equippedPaint);

    for (let i = 0; i < count; i++) {
      const wake = this.add.ellipse(0, 0, 120, 210, 0xffffff, 0.28).setDepth(8);
      const container = this.add.container(0, 0).setDepth(15);

      const hull = this.add.image(0, 0, 'tugboat').setOrigin(0.5, 0.5).setTint(paint.tint);
      const pennant = this.add.graphics();
      const deckHighlight = this.add.graphics();
      const badgeBg = this.add.graphics();
      const badgeText = this.add
        .text(0, 0, '0', {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '20px',
          color: '#fff8e7',
          stroke: '#14324a',
          strokeThickness: 4,
        })
        .setOrigin(0.5, 0.5);

      const slipperyIcon = this.add
        .text(0, -10, 'SLIPPERY!', {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '14px',
          color: '#ffdf6b',
          stroke: '#14324a',
          strokeThickness: 4,
        })
        .setOrigin(0.5, 0.5)
        .setVisible(false);

      container.add([hull, pennant, deckHighlight, badgeBg, badgeText, slipperyIcon]);

      const hitZone = this.add
        .zone(0, 0, 120, 220)
        .setOrigin(0.5, 0.5)
        .setDepth(20)
        .setInteractive({ useHandCursor: true });

      const boatIdx = i;
      hitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        this.handleZonePointerDown(boatIdx, pointer);
      });

      this.boats.push({
        index: i,
        baseX: 0,
        baseY: 0,
        bobPhase: i * 1.35,
        container,
        wake,
        hull,
        pennant,
        deckHighlight,
        barrelSprites: [],
        badgeBg,
        badgeText,
        slipperyIcon,
        hitZone,
        load: 0,
        scale: 0.55,
        deckCenterY: 40,
        deckW: 80,
        deckH: 76,
      });
    }
  }

  private layoutBoats(): void {
    const { basinRect } = this.metrics;
    const count = this.boats.length;
    if (count === 0) return;

    // Arrange boats in 1 row for up to 4 boats (or 5 on wide desktop), or 2 neat rows if narrow
    const useTwoRows = count >= 4 && basinRect.width < 580;
    const topCount = useTwoRows ? Math.ceil(count / 2) : count;
    const botCount = useTwoRows ? count - topCount : 0;

    const maxCols = Math.max(topCount, botCount);
    const cellW = basinRect.width / maxCols;
    const cellH = useTwoRows ? basinRect.height / 2 : basinRect.height;

    // Tugboat texture is 256x512 (body height ~373, width ~170)
    const scaleByW = (cellW * 0.84) / 210;
    const scaleByH = (cellH * 0.78) / 410;
    const boatScale = Phaser.Math.Clamp(Math.min(scaleByW, scaleByH), 0.34, 0.74);

    const paint = getPaintJob(this.save.equippedPaint);

    this.boats.forEach((b, i) => {
      let row = 0;
      let col = i;
      let colsInRow = topCount;
      if (useTwoRows && i >= topCount) {
        row = 1;
        col = i - topCount;
        colsInRow = botCount;
      }

      const rowWidth = colsInRow * cellW;
      const startX = basinRect.centerX - rowWidth / 2 + cellW / 2;
      const bx = startX + col * cellW;
      const by = useTwoRows
        ? basinRect.y + (row + 0.5) * cellH - 4
        : basinRect.centerY - 6;

      b.baseX = bx;
      b.baseY = by;
      b.scale = boatScale;

      b.hull.setScale(boatScale).setTint(paint.tint);
      b.wake.setPosition(bx, by + 6).setSize(185 * boatScale, 390 * boatScale);
      b.container.setPosition(bx, by);

      // Painted bow pennant flag matching equipped paint job
      b.pennant.clear();
      const bowY = -168 * boatScale;
      b.pennant.fillStyle(paint.pennantHex, 1);
      b.pennant.fillTriangle(0, bowY, 26 * boatScale, bowY + 8 * boatScale, 0, bowY + 18 * boatScale);
      b.pennant.lineStyle(2, 0x14324a, 1);
      b.pennant.strokeTriangle(0, bowY, 26 * boatScale, bowY + 8 * boatScale, 0, bowY + 18 * boatScale);

      // Cargo deck geometry derived from tugboat.png parts.deck (x0=59..197, y0=265..388 on 256x512)
      b.deckCenterY = (326 - 256) * boatScale;
      b.deckW = 132 * boatScale;
      b.deckH = 122 * boatScale;

      b.deckHighlight.clear();
      b.deckHighlight.lineStyle(2, 0xfff8e7, 0.45);
      b.deckHighlight.strokeRoundedRect(
        -b.deckW / 2,
        b.deckCenterY - b.deckH / 2,
        b.deckW,
        b.deckH,
        8
      );

      // Count badge right below the stern
      const badgeY = 198 * boatScale;
      b.badgeText.setPosition(0, badgeY);
      b.slipperyIcon.setPosition(0, -195 * boatScale);

      b.hitZone
        .setPosition(bx, by)
        .setSize(Math.max(96, 195 * boatScale), Math.max(120, 390 * boatScale));

      this.refreshBoatDeck(b);
    });
  }

  private refreshAllBoatDecks(): void {
    for (const b of this.boats) {
      this.refreshBoatDeck(b);
    }
  }

  private refreshBoatDeck(b: BoatEntity): void {
    // Destroy old barrel sprites on this boat
    for (const sp of b.barrelSprites) {
      sp.destroy();
    }
    b.barrelSprites = [];

    const count = b.load;
    if (count > 0) {
      const cols = count <= 4 ? 2 : count <= 9 ? 3 : 4;
      const rows = Math.ceil(count / cols);
      const cellW = b.deckW / cols;
      const cellH = b.deckH / Math.max(rows, 2);
      const barrelDia = Math.min(cellW * 0.92, cellH * 0.92, 46 * b.scale + 10);
      const barrelScale = barrelDia / 256;

      const gridH = rows * cellH;
      const startY = b.deckCenterY - gridH / 2 + cellH / 2;

      for (let k = 0; k < count; k++) {
        const r = Math.floor(k / cols);
        const c = k % cols;
        const rowItems = r === rows - 1 ? count - r * cols : cols;
        const rowStartX = -((rowItems - 1) * cellW) / 2;
        const bx = rowStartX + c * cellW;
        const by = startY + r * cellH;

        const sp = this.add.image(bx, by, 'barrel').setScale(barrelScale);
        b.container.add(sp);
        b.barrelSprites.push(sp);
      }
      // Keep badge & slippery text above barrels
      b.container.bringToTop(b.badgeBg);
      b.container.bringToTop(b.badgeText);
      b.container.bringToTop(b.slipperyIcon);
    }

    // Update badge color and text
    const isCap = this.round.mode === 'capacity_fill';
    const label = isCap ? `${b.load} / ${this.round.boatCapacity}` : `${b.load}`;
    b.badgeText.setText(label);

    let bgColor = 0x14324a;
    if (isCap) {
      if (b.load === this.round.boatCapacity) bgColor = 0x1ea858;
      else if (b.load > this.round.boatCapacity) bgColor = 0xd93b34;
    } else if (b.load > 0) {
      bgColor = 0x1d5b82;
    }

    const badgeY = b.badgeText.y;
    const pillW = isCap ? 74 : 52;
    b.badgeBg.clear();
    b.badgeBg.fillStyle(bgColor, 0.95);
    b.badgeBg.fillRoundedRect(-pillW / 2, badgeY - 15, pillW, 30, 12);
    b.badgeBg.lineStyle(2.5, 0xfff8e7, 0.95);
    b.badgeBg.strokeRoundedRect(-pillW / 2, badgeY - 15, pillW, 30, 12);
  }

  private layoutDockBarrels(): void {
    for (const sp of this.dockBarrelSprites) sp.destroy();
    this.dockBarrelSprites = [];

    const count = this.dockBarrels;
    if (count <= 0) return;

    const { dockRect } = this.metrics;
    const padX = 22;
    const padTop = 44;
    const padBot = 46;
    const areaW = Math.max(120, dockRect.width - padX * 2);
    const areaH = Math.max(80, dockRect.height - padTop - padBot);

    const cols = count <= 12 ? 4 : count <= 25 ? 5 : count <= 36 ? 6 : 7;
    const rows = Math.ceil(count / cols);
    const cellW = areaW / cols;
    const cellH = areaH / Math.max(rows, 2);
    const dia = Math.min(cellW * 0.88, cellH * 0.88, 44);
    const scale = dia / 256;

    const startX = dockRect.x + padX + (areaW - cols * cellW) / 2 + cellW / 2;
    const startY = dockRect.y + padTop + (areaH - rows * cellH) / 2 + cellH / 2;

    for (let i = 0; i < count; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const sp = this.add
        .image(startX + c * cellW, startY + r * cellH, 'barrel')
        .setScale(scale)
        .setDepth(11);
      this.dockBarrelSprites.push(sp);
    }
  }

  private layoutOverflowBarrels(): void {
    for (const sp of this.overflowBarrelSprites) sp.destroy();
    this.overflowBarrelSprites = [];

    const count = this.overflowBarrels;
    if (count <= 0) return;

    const { overflowRect } = this.metrics;
    const padX = 22;
    const padTop = 36;
    const padBot = 14;
    const areaW = Math.max(120, overflowRect.width - padX * 2);
    const areaH = Math.max(40, overflowRect.height - padTop - padBot);

    const cols = Math.max(4, Math.min(8, count));
    const rows = Math.ceil(count / cols);
    const cellW = areaW / cols;
    const cellH = areaH / Math.max(rows, 1);
    const dia = Math.min(cellW * 0.86, cellH * 0.86, 40);
    const scale = dia / 256;

    const startX = overflowRect.x + padX + cellW / 2;
    const startY = overflowRect.y + padTop + cellH / 2;

    for (let i = 0; i < count; i++) {
      const r = Math.floor(i / cols);
      const c = i % cols;
      const sp = this.add
        .image(startX + c * cellW, startY + r * cellH, 'barrel')
        .setScale(scale)
        .setDepth(11);
      this.overflowBarrelSprites.push(sp);
    }
  }

  // --- Crane Sling Interaction ---

  private handleZonePointerDown(target: 'dock' | 'overflow' | number, pointer: Phaser.Input.Pointer): void {
    if (this.screen !== 'playing' || this.animatingOutcome || this.deps.hud.isShopOpen()) return;
    this.deps.audio.unlockAndStartBgm();

    this.craneTargetX = pointer.x;
    this.craneTargetY = pointer.y;

    if (this.carriedCount > 0) {
      // Drop currently carried barrels onto this clicked target
      this.dropOnto(target);
      this.isDragging = false;
      return;
    }

    // Otherwise pick up barrels from this target
    if (this.pickFrom(target)) {
      this.isDragging = true;
    }
  }

  private handleDropAtPoint(x: number, y: number): void {
    // Check if pointer released over a tugboat
    for (const b of this.boats) {
      const bounds = b.hitZone.getBounds();
      if (Phaser.Geom.Rectangle.Contains(bounds, x, y)) {
        if (this.carryOrigin !== b.index) {
          this.dropOnto(b.index);
          return;
        }
      }
    }

    // Check Overflow Pier
    if (Phaser.Geom.Rectangle.Contains(this.metrics.overflowRect, x, y)) {
      if (this.carryOrigin !== 'overflow') {
        this.dropOnto('overflow');
        return;
      }
    }

    // Check Main Dock
    if (Phaser.Geom.Rectangle.Contains(this.metrics.dockRect, x, y)) {
      if (this.carryOrigin !== 'dock') {
        this.dropOnto('dock');
        return;
      }
    }
    // If released on the same source (a quick click-to-pick), keep carrying so click-to-drop works!
  }

  private pickFrom(source: 'dock' | 'overflow' | number): boolean {
    let available = 0;
    if (source === 'dock') available = this.dockBarrels;
    else if (source === 'overflow') available = this.overflowBarrels;
    else available = this.boats[source]?.load ?? 0;

    if (available <= 0) return false;

    const take = Math.min(available, this.batchSize);
    if (source === 'dock') this.dockBarrels -= take;
    else if (source === 'overflow') this.overflowBarrels -= take;
    else this.boats[source].load -= take;

    this.carriedCount = take;
    this.carryOrigin = source;

    this.deps.audio.playSfx('winch', { jitter: 0.08 });
    this.layoutDockBarrels();
    this.layoutOverflowBarrels();
    this.refreshAllBoatDecks();
    this.updateZoneLabels();
    this.updateSlingVisuals();
    return true;
  }

  private dropOnto(target: 'dock' | 'overflow' | number): void {
    if (this.carriedCount <= 0) return;

    const amount = this.carriedCount;
    this.carriedCount = 0;

    if (target === 'dock') {
      this.dockBarrels += amount;
      this.craneTargetX = this.metrics.dockRect.centerX;
      this.craneTargetY = this.metrics.dockRect.centerY;
    } else if (target === 'overflow') {
      this.overflowBarrels += amount;
      this.craneTargetX = this.metrics.overflowRect.centerX;
      this.craneTargetY = this.metrics.overflowRect.centerY;
    } else {
      const boat = this.boats[target];
      if (boat) {
        boat.load += amount;
        this.craneTargetX = boat.baseX;
        this.craneTargetY = boat.baseY + boat.deckCenterY;

        // Playful bob dip when barrels land on the tugboat
        this.tweens.add({
          targets: boat.container,
          scaleY: 0.92,
          scaleX: 1.06,
          duration: 110,
          yoyo: true,
          ease: 'Quad.easeOut',
        });

        // Subtle warning bounce if overloaded in capacity_fill mode
        if (this.round.mode === 'capacity_fill' && boat.load > this.round.boatCapacity) {
          this.deps.audio.playSfx('slip');
          this.deps.hud.showToast(`Careful! Boat capacity is ${this.round.boatCapacity} barrels!`, 2000);
        }
      }
    }

    this.deps.audio.playSfx('thud', { jitter: 0.1 });
    if (typeof navigator !== 'undefined' && 'vibrate' in navigator) {
      navigator.vibrate?.(12);
    }

    this.layoutDockBarrels();
    this.layoutOverflowBarrels();
    this.refreshAllBoatDecks();
    this.updateZoneLabels();
    this.updateSlingVisuals();
  }

  private updateSlingVisuals(): void {
    if (this.carriedCount <= 0) {
      this.slingContainer.setVisible(false);
      return;
    }

    this.slingContainer.setVisible(true);
    const showN = Math.min(this.carriedCount, 5);
    for (let i = 0; i < this.slingBarrels.length; i++) {
      const sp = this.slingBarrels[i];
      if (i < showN) {
        const angle = (i / Math.max(1, showN)) * Math.PI * 2;
        const rad = showN === 1 ? 0 : 12;
        sp.setVisible(true)
          .setPosition(Math.cos(angle) * rad, Math.sin(angle) * rad * 0.7)
          .setScale(0.14);
      } else {
        sp.setVisible(false);
      }
    }

    this.slingCountText.setText(`×${this.carriedCount}`);
    this.slingCountBg.clear();
    this.slingCountBg.fillStyle(0xffca28, 1);
    this.slingCountBg.fillRoundedRect(-22, 12, 44, 24, 10);
    this.slingCountBg.lineStyle(2.5, 0x14324a, 1);
    this.slingCountBg.strokeRoundedRect(-22, 12, 44, 24, 10);
  }

  private updateCraneVisuals(): void {
    const { w, topSafe } = this.metrics;
    const beamY = Math.max(24, topSafe - 8);

    this.craneBeamGfx.clear();
    // Horizontal gantry girder across top of harbor
    this.craneBeamGfx.fillStyle(0x284359, 0.9);
    this.craneBeamGfx.fillRect(0, beamY - 6, w, 12);
    this.craneBeamGfx.lineStyle(2, 0x14324a, 1);
    this.craneBeamGfx.strokeRect(0, beamY - 6, w, 12);

    // Diagonal hazard stripe ticks along beam
    this.craneBeamGfx.lineStyle(3, 0xffca28, 0.7);
    for (let x = 16; x < w; x += 36) {
      this.craneBeamGfx.lineBetween(x, beamY - 5, x + 10, beamY + 5);
    }

    // Crane trolley rides horizontally along gantry beam
    const clampedX = Phaser.Math.Clamp(this.craneX, 40, w - 40);
    this.craneTrolley.setPosition(clampedX, beamY);

    // Rope cable from trolley down to sling position
    this.slingRopeGfx.clear();
    const slingY = Phaser.Math.Clamp(this.craneY, beamY + 24, this.metrics.h - 40);
    this.slingRopeGfx.lineStyle(3, 0x14324a, 0.75);
    this.slingRopeGfx.lineBetween(clampedX, beamY + 14, clampedX, slingY);
    this.slingRopeGfx.lineStyle(1.5, 0xe8c78a, 0.95);
    this.slingRopeGfx.lineBetween(clampedX, beamY + 14, clampedX, slingY);

    // Small crane hook circle when empty
    if (this.carriedCount <= 0) {
      this.slingRopeGfx.fillStyle(0xffca28, 1);
      this.slingRopeGfx.fillCircle(clampedX, slingY, 7);
      this.slingRopeGfx.lineStyle(2, 0x14324a, 1);
      this.slingRopeGfx.strokeCircle(clampedX, slingY, 7);
    }

    this.slingContainer.setPosition(clampedX, slingY);
  }

  // --- Slippery Deck Event ---

  private maybeTriggerSlipperyDeck(dt: number): void {
    if (
      !this.round.allowSlipperyDeck ||
      this.slipperyTriggeredThisRound ||
      this.slippery.active ||
      this.animatingOutcome ||
      this.screen !== 'playing'
    ) {
      return;
    }

    const loadedBoats = this.boats.filter((b) => b.load >= 2);
    if (loadedBoats.length === 0) return;

    this.slipperyDelayTimer -= dt;
    if (this.slipperyDelayTimer > 0) return;

    this.slipperyTriggeredThisRound = true;
    // ~45% chance on eligible rounds
    if (Math.random() > 0.45) return;

    const targetBoat = loadedBoats[Math.floor(Math.random() * loadedBoats.length)];
    targetBoat.load -= 1;
    this.refreshBoatDeck(targetBoat);

    targetBoat.slipperyIcon.setVisible(true);
    this.deps.audio.playSfx('slip');
    this.deps.hud.showToast('SLIPPERY DECK! Tap the rolling barrel to catch it (+5 Coins)!', 3000);

    const startX = targetBoat.baseX;
    const startY = targetBoat.baseY + targetBoat.deckCenterY;
    const dir = Math.random() < 0.5 ? -1 : 1;
    const endX = startX + dir * (targetBoat.deckW * 0.95);
    const endY = startY + 24;

    const barrelSprite = this.add.image(startX, startY, 'barrel').setScale(0.18).setDepth(28);
    const ringGraphic = this.add.graphics().setDepth(27);
    const hitZone = this.add
      .zone(startX, startY, 68, 68)
      .setDepth(29)
      .setInteractive({ useHandCursor: true });

    hitZone.on('pointerdown', () => {
      this.rescueSlipperyBarrel();
    });

    this.slippery = {
      active: true,
      boatIndex: targetBoat.index,
      timer: 0,
      maxTimer: 5.5,
      barrelSprite,
      ringGraphic,
      hitZone,
      startX,
      startY,
      endX,
      endY,
    };
  }

  private rescueSlipperyBarrel(): void {
    if (!this.slippery.active) return;
    const boat = this.boats[this.slippery.boatIndex];
    const rx = this.slippery.barrelSprite?.x ?? boat.baseX;
    const ry = this.slippery.barrelSprite?.y ?? boat.baseY;

    this.clearSlipperyEvent();

    if (boat) {
      boat.load += 1;
      this.refreshBoatDeck(boat);
    }

    this.save.coins += 5;
    this.deps.hud.updateCoins(this.save.coins, this.save.luckyBoostActive);
    this.deps.onSaveChanged(this.save);
    this.deps.audio.playSfx('coin');
    this.spawnFloatingText(rx, ry - 14, 'CAUGHT! +5', '#ffdf6b');
  }

  private updateSlipperyEvent(dt: number): void {
    if (!this.slippery.active) return;
    this.slippery.timer += dt;
    const t = Math.min(1, this.slippery.timer / this.slippery.maxTimer);

    const x = Phaser.Math.Linear(this.slippery.startX, this.slippery.endX, t);
    const y = Phaser.Math.Linear(this.slippery.startY, this.slippery.endY, t);

    this.slippery.barrelSprite?.setPosition(x, y).setAngle(t * 360);
    this.slippery.hitZone?.setPosition(x, y);

    if (this.slippery.ringGraphic) {
      this.slippery.ringGraphic.clear();
      const pulse = 26 + Math.sin(this.elapsedTime * 10) * 5;
      this.slippery.ringGraphic.lineStyle(4, 0xffca28, 0.95);
      this.slippery.ringGraphic.strokeCircle(x, y, pulse);
    }

    if (t >= 1) {
      // Barrel rolled off into water -> splash and return safely to Main Dock!
      this.spawnSplash(x, y, 12);
      this.deps.audio.playSfx('splash');
      this.clearSlipperyEvent();
      this.dockBarrels += 1;
      this.layoutDockBarrels();
      this.updateZoneLabels();
      this.deps.hud.showToast('Splash! Rolling barrel fished back to Main Dock.', 2200);
    }
  }

  private clearSlipperyEvent(): void {
    if (this.slippery.boatIndex >= 0 && this.boats[this.slippery.boatIndex]) {
      this.boats[this.slippery.boatIndex].slipperyIcon.setVisible(false);
    }
    this.slippery.barrelSprite?.destroy();
    this.slippery.ringGraphic?.destroy();
    this.slippery.hitZone?.destroy();
    this.slippery.active = false;
    this.slippery.boatIndex = -1;
    this.slippery.barrelSprite = null;
    this.slippery.ringGraphic = null;
    this.slippery.hitZone = null;
  }

  // --- Set Sail & Outcomes ---

  public triggerSetSail(): void {
    if (this.screen !== 'playing' || this.animatingOutcome) return;
    this.deps.audio.unlockAndStartBgm();

    // If still carrying barrels in sling, return them to origin first so count is exact
    if (this.carriedCount > 0) {
      this.dropOnto(this.carryOrigin);
    }
    // If a slippery barrel is rolling, auto-return it to boat before evaluating
    if (this.slippery.active) {
      const boat = this.boats[this.slippery.boatIndex];
      this.clearSlipperyEvent();
      if (boat) {
        boat.load += 1;
        this.refreshBoatDeck(boat);
      }
    }

    const boatLoads = this.boats.map((b) => b.load);
    const result = evaluateDispatch(
      this.round,
      this.dockBarrels,
      this.overflowBarrels,
      boatLoads,
      this.save.pierTier,
      this.save.streak,
      this.save.luckyBoostActive
    );

    this.animatingOutcome = true;
    this.deps.hud.setControlsEnabled(false);

    if (result.success) {
      this.lastOutcome = 'success';
      this.save.coins += result.coinsEarned;
      this.save.roundsCompleted += 1;
      this.save.streak += 1;
      this.save.luckyBoostActive = false;
      this.deps.onSaveChanged(this.save);
      this.deps.hud.updateCoins(this.save.coins, this.save.luckyBoostActive);

      this.playSuccessCelebration(result);
    } else {
      this.lastOutcome = 'capsize';
      this.save.streak = 0;
      this.deps.onSaveChanged(this.save);

      this.playCapsizeSequence(result);
    }
  }

  private playSuccessCelebration(result: RoundEvaluation): void {
    this.deps.audio.playSfx('horn');
    this.time.delayedCall(200, () => this.deps.audio.playSfx('fanfare'));

    // Boats sail out joyfully
    this.boats.forEach((b, i) => {
      if (b.load > 0 || this.round.mode === 'equal_groups') {
        this.tweens.add({
          targets: [b.container, b.wake],
          y: b.baseY - this.metrics.h * 0.55,
          duration: 1200,
          delay: i * 90,
          ease: 'Sine.easeIn',
        });
      }
    });

    // Leaping dolphins across the harbor!
    this.spawnDolphinLeaps();

    // Confetti burst!
    this.spawnConfettiBurst();

    // Shiny gold coin cascade toward top-right coin counter
    this.spawnCoinCascade(Math.min(14, Math.max(6, Math.floor(result.coinsEarned / 3))));

    this.time.delayedCall(1250, () => {
      this.deps.hud.showFeedback(result);
    });
  }

  private playCapsizeSequence(result: RoundEvaluation): void {
    this.deps.audio.playSfx('splash');

    const capsizeSet = new Set(result.capsizeIndices);
    this.boats.forEach((b, i) => {
      if (!capsizeSet.has(i)) return;

      this.spawnSplash(b.baseX, b.baseY, 18);

      // Dramatic tilt & capsize wobble
      this.tweens.add({
        targets: b.container,
        angle: i % 2 === 0 ? 78 : -78,
        scaleX: 0.76,
        alpha: 0.82,
        duration: 480,
        ease: 'Back.easeIn',
      });
    });

    this.time.delayedCall(900, () => {
      this.deps.hud.showFeedback(result);
    });
  }

  public handleFeedbackContinue(wasSuccess: boolean): void {
    this.deps.audio.playSfx('click');
    if (wasSuccess) {
      this.loadRound(this.round.roundNumber + 1);
    } else {
      // Restore upright boats so player can adjust or retry immediately
      this.animatingOutcome = false;
      this.deps.hud.setControlsEnabled(true);
      for (const b of this.boats) {
        this.tweens.killTweensOf(b.container);
        b.container.setAngle(0).setScale(1).setAlpha(1).setPosition(b.baseX, b.baseY);
        b.wake.setPosition(b.baseX, b.baseY + 6);
      }
    }
  }

  // --- Celebration VFX ---

  private spawnSplash(x: number, y: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.35;
      const dist = 26 + Math.random() * 48;
      const drop = this.add.circle(x, y, 4 + Math.random() * 6, 0xe8fbff, 0.92).setDepth(30);
      this.tweens.add({
        targets: drop,
        x: x + Math.cos(ang) * dist,
        y: y + Math.sin(ang) * dist,
        alpha: 0,
        scale: 0.3,
        duration: 520 + Math.random() * 220,
        ease: 'Quad.easeOut',
        onComplete: () => drop.destroy(),
      });
    }
  }

  private spawnDolphinLeaps(): void {
    const { basinRect } = this.metrics;
    for (let i = 0; i < 3; i++) {
      const startX = basinRect.x + 60 + i * (basinRect.width * 0.28);
      const startY = basinRect.bottom - 30;
      const d = this.add
        .image(startX, startY, 'dolphin')
        .setScale(0.28)
        .setDepth(27)
        .setAngle(-25)
        .setAlpha(0);

      this.tweens.add({
        targets: d,
        x: startX + 75,
        y: startY - 125,
        angle: 35,
        alpha: 1,
        scale: 0.36,
        duration: 520,
        delay: i * 180,
        ease: 'Sine.easeOut',
        yoyo: true,
        onStart: () => this.spawnSplash(startX, startY, 8),
        onComplete: () => {
          this.spawnSplash(startX + 75, startY, 8);
          d.destroy();
        },
      });
    }
  }

  private spawnConfettiBurst(): void {
    const { basinRect } = this.metrics;
    const colors = [0xffca28, 0xef5350, 0x2ecc71, 0x42a5f5, 0xff80ab, 0xfff8e7];
    for (let i = 0; i < 34; i++) {
      const cx = basinRect.centerX + (Math.random() - 0.5) * basinRect.width * 0.6;
      const cy = basinRect.centerY + (Math.random() - 0.5) * 80;
      const rect = this.add
        .rectangle(cx, cy, 9, 5, colors[i % colors.length], 1)
        .setDepth(42)
        .setAngle(Math.random() * 360);

      this.tweens.add({
        targets: rect,
        x: cx + (Math.random() - 0.5) * 220,
        y: cy - 90 + Math.random() * 210,
        angle: rect.angle + 240 + Math.random() * 240,
        alpha: 0,
        duration: 950 + Math.random() * 450,
        ease: 'Cubic.easeOut',
        onComplete: () => rect.destroy(),
      });
    }
  }

  private spawnCoinCascade(count: number): void {
    const { basinRect, w } = this.metrics;
    const targetX = w - 165;
    const targetY = 34;

    for (let i = 0; i < count; i++) {
      const sx = basinRect.centerX + (Math.random() - 0.5) * 220;
      const sy = basinRect.centerY + (Math.random() - 0.5) * 120;
      const coin = this.add.image(sx, sy, 'gold_coin').setScale(0.14).setDepth(44);

      this.tweens.add({
        targets: coin,
        x: targetX,
        y: targetY,
        scale: 0.1,
        duration: 620 + i * 45,
        delay: i * 55,
        ease: 'Back.easeIn',
        onStart: () => {
          if (i % 2 === 0) this.deps.audio.playSfx('coin', { rate: 0.95 + i * 0.03 });
        },
        onComplete: () => coin.destroy(),
      });
    }
  }

  private spawnFloatingText(x: number, y: number, text: string, color: string): void {
    const t = this.add
      .text(x, y, text, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '22px',
        color,
        stroke: '#14324a',
        strokeThickness: 5,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(45);

    this.tweens.add({
      targets: t,
      y: y - 54,
      alpha: 0,
      duration: 950,
      ease: 'Quad.easeOut',
      onComplete: () => t.destroy(),
    });
  }

  // --- Shop Actions ---

  public buyOrEquipPaint(id: PaintJobId): void {
    const def = PAINT_JOBS.find((p) => p.id === id);
    if (!def) return;

    if (!this.save.unlockedPaints.includes(id)) {
      if (this.save.coins < def.cost) return;
      this.save.coins -= def.cost;
      this.save.unlockedPaints.push(id);
      this.deps.audio.playSfx('coin');
    } else {
      this.deps.audio.playSfx('click');
    }

    this.save.equippedPaint = id;
    this.deps.onSaveChanged(this.save);
    this.deps.hud.updateCoins(this.save.coins, this.save.luckyBoostActive);
    this.deps.hud.renderShop(this.save);
    this.layoutBoats();
    this.deps.hud.showToast(`Painted fleet: ${def.name}!`, 2000);
  }

  public buyPierTier(tier: number): void {
    const def = PIER_TIERS.find((p) => p.tier === tier);
    if (!def || this.save.pierTier >= tier || this.save.coins < def.cost) return;

    this.save.coins -= def.cost;
    this.save.pierTier = tier;
    this.deps.onSaveChanged(this.save);
    this.deps.audio.playSfx('fanfare');
    this.deps.hud.updateCoins(this.save.coins, this.save.luckyBoostActive);
    this.deps.hud.renderShop(this.save);
    this.deps.hud.showToast(`Unlocked ${def.name}! Next shipments can use up to ${def.maxBoats} boats!`, 3000);
  }

  public feedSeabirds(): void {
    if (this.save.luckyBoostActive || this.save.coins < SEABIRD_TREAT_COST) return;

    this.save.coins -= SEABIRD_TREAT_COST;
    this.save.seabirdsFed += 1;
    this.save.luckyBoostActive = true;
    this.deps.onSaveChanged(this.save);
    this.deps.audio.playSfx('seagull');
    this.deps.hud.updateCoins(this.save.coins, this.save.luckyBoostActive);
    this.deps.hud.renderShop(this.save);
    this.deps.hud.closeShop();
    this.deps.hud.showToast('Happy Seagulls! +15 Bonus Coins on your next dispatch!', 2800);

    // Summon a cheerful swooping seagull flock!
    for (let i = 0; i < 5; i++) {
      const g = this.add
        .image(-40 - i * 48, 80 + Math.random() * (this.metrics.h - 160), 'seagull')
        .setScale(0.22 + Math.random() * 0.08)
        .setDepth(39);
      this.gulls.push({
        sprite: g,
        vx: 145 + Math.random() * 55,
        vy: (Math.random() - 0.5) * 35,
        bobPhase: i * 1.4,
        temporary: true,
      });
    }
  }

  // --- Public Controls & State ---

  public startGame(): void {
    if (this.screen === 'playing') return;
    this.screen = 'playing';
    this.deps.audio.unlockAndStartBgm();
    this.deps.audio.playSfx('horn');
    this.deps.hud.hideTitle();
  }

  public setBatchSize(size: number): void {
    this.batchSize = size;
    this.deps.audio.playSfx('click');
  }

  public getSaveSnapshot(): SaveData {
    return {
      ...this.save,
      unlockedPaints: [...this.save.unlockedPaints],
    };
  }

  public getStateSnapshot(): GameStateSnapshot {
    return {
      screen: this.screen,
      score: this.save.roundsCompleted * 100 + this.save.coins,
      lives: 3,
      coins: this.save.coins,
      round: this.round?.roundNumber ?? 1,
      mode: this.round?.mode ?? 'equal_groups',
      totalBarrels: this.round?.totalBarrels ?? 0,
      boatCount: this.round?.boatCount ?? 0,
      boatCapacity: this.round?.boatCapacity ?? 0,
      dockBarrels: this.dockBarrels,
      overflowBarrels: this.overflowBarrels,
      boatLoads: this.boats.map((b) => b.load),
      carriedCount: this.carriedCount,
      batchSize: this.batchSize,
      pierTier: this.save.pierTier,
      equippedPaint: this.save.equippedPaint,
      slipperyActive: this.slippery.active,
      lastOutcome: this.lastOutcome,
      player: { x: Math.round(this.craneX), y: Math.round(this.craneY) },
    };
  }

  // --- Simulation Update ---

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.elapsedTime += dt;

    // 1. Scroll teal harbor water gently
    this.waterTile.tilePositionX += dt * 14;
    this.waterTile.tilePositionY += dt * 7;

    // 2. Smoothly move overhead crane toward target
    const lerp = Math.min(1, dt * 14);
    this.craneX = Phaser.Math.Linear(this.craneX, this.craneTargetX, lerp);
    this.craneY = Phaser.Math.Linear(this.craneY, this.craneTargetY, lerp);
    this.updateCraneVisuals();

    // 3. Gentle wave bobbing + subtle balance tilt for moored tugboats
    if (!this.animatingOutcome) {
      const avgLoad =
        this.boats.length > 0
          ? this.boats.reduce((acc, b) => acc + b.load, 0) / this.boats.length
          : 0;

      for (const b of this.boats) {
        const bobY = Math.sin(this.elapsedTime * 2.2 + b.bobPhase) * 3.5;
        const waveAngle = Math.sin(this.elapsedTime * 1.7 + b.bobPhase) * 1.4;

        // Subtle visual lean cue if unequal in Equal-Groups mode
        let imbalanceLean = 0;
        if (this.round.mode === 'equal_groups' && avgLoad > 0) {
          const diff = b.load - avgLoad;
          imbalanceLean = Phaser.Math.Clamp(diff * 2.6, -7, 7);
        } else if (this.round.mode === 'capacity_fill' && b.load > this.round.boatCapacity) {
          imbalanceLean = Math.sin(this.elapsedTime * 9) * 5;
        }

        b.container.setPosition(b.baseX, b.baseY + bobY);
        b.container.setAngle(waveAngle + imbalanceLean);
        b.wake.setPosition(b.baseX, b.baseY + bobY + 6);
        b.wake.setAlpha(0.22 + Math.sin(this.elapsedTime * 2.2 + b.bobPhase) * 0.08);
      }
    }

    // 4. Swaying palm trees, bobbing buoys, shifting dock crates, sleepy harbor cat
    this.palmSprites.forEach((p, i) => {
      p.setAngle(Math.sin(this.elapsedTime * 1.4 + i * 1.8) * 5.5);
    });

    this.buoySprites.forEach((b) => {
      b.sprite.setPosition(
        b.baseX + Math.sin(this.elapsedTime * 1.3 + b.phase) * 2.5,
        b.baseY + Math.cos(this.elapsedTime * 2.0 + b.phase) * 3.5
      );
      b.sprite.setAngle(Math.sin(this.elapsedTime * 1.6 + b.phase) * 8);
    });

    this.crateSprites.forEach((c) => {
      c.sprite.setPosition(
        c.baseX + Math.sin(this.elapsedTime * 0.9 + c.phase) * 1.2,
        c.baseY
      );
    });

    // Breathing sleepy cat & floating Zzz
    if (this.catSprite) {
      const breath = 1 + Math.sin(this.elapsedTime * 2.1) * 0.04;
      this.catSprite.setScale(this.catSprite.scaleX, this.catSprite.scaleX * breath);
      this.catZzzText.setAlpha(0.55 + Math.sin(this.elapsedTime * 2.1) * 0.4);
      this.catZzzText.y = this.catSprite.y - 18 - Math.sin(this.elapsedTime * 2.1) * 4;
    }

    // 5. Drifting cloud shadows
    const w = this.metrics.w;
    for (const c of this.cloudShadows) {
      c.ellipse.x += c.speed * dt;
      if (c.ellipse.x > w + 160) {
        c.ellipse.x = -160;
      }
    }

    // 6. Gliding seagulls
    for (let i = this.gulls.length - 1; i >= 0; i--) {
      const g = this.gulls[i];
      g.sprite.x += g.vx * dt;
      g.sprite.y += (g.vy + Math.sin(this.elapsedTime * 3.2 + g.bobPhase) * 14) * dt;
      g.sprite.setAngle(Phaser.Math.RadToDeg(Math.atan2(g.vy, g.vx)) + 90);
      if (g.sprite.x > w + 90) {
        if (g.temporary) {
          g.sprite.destroy();
          this.gulls.splice(i, 1);
        } else {
          g.sprite.x = -80;
          g.sprite.y = 70 + Math.random() * (this.metrics.h - 140);
        }
      }
    }

    // 7. Slippery deck event update
    this.maybeTriggerSlipperyDeck(dt);
    this.updateSlipperyEvent(dt);
  }
}
