import Phaser from 'phaser';
import { AudioManager } from '../audio';
import { LEVELS } from '../levels';
import { DEFAULT_SAVE, loadSave, persistSave, registerAutoSave } from '../platform';
import {
  GameSnapshot,
  GoatStop,
  JumpArcRecord,
  LevelConfig,
  SaveData,
  ScreenState,
} from '../types';
import { HudController } from '../ui/HudController';

interface ActiveJump {
  from: number;
  to: number;
  fromX: number;
  toX: number;
  peakHeight: number;
  duration: number;
  elapsed: number;
  color: number;
  label: string;
  kind: JumpArcRecord['kind'];
  windApplied: number;
}

interface WorldProps {
  anchors: Map<number, Phaser.GameObjects.Sprite>;
  portals: { at: number; sprite: Phaser.GameObjects.Image }[];
  goats: Map<number, Phaser.GameObjects.Sprite>;
  summitFlag?: Phaser.GameObjects.Sprite;
  windParticles: Phaser.GameObjects.Graphics[];
}

export class GameScene extends Phaser.Scene {
  private audio!: AudioManager;
  private hud!: HudController;
  private save: SaveData = structuredClone(DEFAULT_SAVE);
  private unsubscribeAutoSave: () => void = () => {};

  private screen: ScreenState = 'title';
  private levelIndex = 0;
  private level: LevelConfig = LEVELS[0];
  private elevation = 14;
  private anchorElevation = 14;
  private moves = 0;
  private score = 0;
  private capturedAnchors = new Set<number>();
  private completedGoats = new Set<number>();
  private windCounters = new Map<number, number>();
  private arcs: JumpArcRecord[] = [];
  private activeJump: ActiveJump | null = null;
  private pendingGoat: GoatStop | null = null;

  // Layout metrics
  private groundY = 440;
  private pxPerUnit = 38;
  private worldOriginX = 200;

  // Parallax layers (screen-fixed TileSprites)
  private skyTile!: Phaser.GameObjects.TileSprite;
  private ridgesTile!: Phaser.GameObjects.TileSprite;
  private cliffTile!: Phaser.GameObjects.TileSprite;

  // World layers
  private worldContainer!: Phaser.GameObjects.Container;
  private lineGraphics!: Phaser.GameObjects.Graphics;
  private arcGraphics!: Phaser.GameObjects.Graphics;
  private ropeGraphics!: Phaser.GameObjects.Graphics;
  private arcLabelsContainer!: Phaser.GameObjects.Container;
  private worldLabelsContainer!: Phaser.GameObjects.Container;
  private props: WorldProps = {
    anchors: new Map(),
    portals: [],
    goats: new Map(),
    windParticles: [],
  };

  private climber!: Phaser.GameObjects.Sprite;
  private climberTag!: Phaser.GameObjects.Container;
  private climberTagText!: Phaser.GameObjects.Text;
  private cameraTargetX = 0;
  private cameraX = 0;
  private windAnimTime = 0;
  private lastGamepadButtons: boolean[] = [];

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'GameScene' });
  }

  init(): void {
    this.screen = 'title';
    this.activeJump = null;
    this.pendingGoat = null;
    this.arcs = [];
    this.capturedAnchors.clear();
    this.completedGoats.clear();
    this.windCounters.clear();
    this.lastGamepadButtons = [];
  }

  create(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    this.audio = new AudioManager(this, this.save.muted);

    // Unlock audio on first pointer or key gesture
    const unlockOnce = () => {
      this.audio.unlockAndStartBgm();
    };
    this.input.once('pointerdown', unlockOnce);
    window.addEventListener('pointerdown', unlockOnce, { once: true });
    window.addEventListener('keydown', unlockOnce, { once: true });

    // Background parallax TileSprites (scrollFactor 0 so they fill viewport cleanly)
    this.skyTile = this.add.tileSprite(0, 0, w, h, 'alpine_sky')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(0);

    this.ridgesTile = this.add.tileSprite(0, 0, w, h, 'mid_ridges')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(1);

    this.cliffTile = this.add.tileSprite(0, 0, w, h, 'cliff_ledge')
      .setOrigin(0, 0)
      .setScrollFactor(0)
      .setDepth(2);

    // World container shifted horizontally by -cameraX
    this.worldContainer = this.add.container(0, 0).setDepth(5);
    this.lineGraphics = this.add.graphics();
    this.arcGraphics = this.add.graphics();
    this.ropeGraphics = this.add.graphics();
    this.worldLabelsContainer = this.add.container(0, 0);
    this.arcLabelsContainer = this.add.container(0, 0);

    this.worldContainer.add([
      this.lineGraphics,
      this.worldLabelsContainer,
      this.arcGraphics,
      this.arcLabelsContainer,
      this.ropeGraphics,
    ]);

    // Create climber sprite
    const hasClimberIdle = this.anims.exists('climber_idle');
    this.climber = this.add.sprite(
      0,
      0,
      hasClimberIdle ? 'climber_idle__f000' : 'climber_idle_static'
    );
    this.worldContainer.add(this.climber);
    this.playClimberAnim('climber_idle');

    // Floating elevation tag above climber
    const tagBg = this.add.graphics();
    tagBg.fillStyle(0x2b211a, 0.9);
    tagBg.fillRoundedRect(-26, -15, 52, 26, 10);
    tagBg.lineStyle(2, 0xffd43b, 1);
    tagBg.strokeRoundedRect(-26, -15, 52, 26, 10);
    this.climberTagText = this.add.text(0, -2, '14', {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '18px',
      color: '#ffffff',
    }).setOrigin(0.5);
    this.climberTag = this.add.container(0, 0, [tagBg, this.climberTagText]);
    this.worldContainer.add(this.climberTag);

    // HUD controller
    this.hud = new HudController({
      onStartPeak: (idx) => {
        this.audio.unlockAndStartBgm();
        this.audio.playSfx('sfx_click', 0.55);
        this.startLevel(idx, true);
      },
      onJump: (delta, isBenchTen) => {
        this.audio.unlockAndStartBgm();
        this.performJump(delta, isBenchTen ? 'ten' : 'jump');
      },
      onUndo: () => {
        this.audio.unlockAndStartBgm();
        this.undoLastJump();
      },
      onResetAnchor: () => {
        this.audio.unlockAndStartBgm();
        this.resetToAnchor();
      },
      onToggleMute: () => {
        this.audio.unlockAndStartBgm();
        const nextMuted = !this.audio.isMuted();
        this.audio.setMuted(nextMuted);
        this.save.muted = nextMuted;
        this.hud.setMuted(nextMuted);
        persistSave(this.save);
      },
      onOpenTitle: () => {
        this.audio.playSfx('sfx_click', 0.5);
        this.screen = 'title';
        this.hud.setScreen('title', this.save);
      },
      onQuizAnswer: (correct) => this.resolveGoatQuiz(correct),
      onReplay: () => {
        this.audio.playSfx('sfx_click', 0.55);
        this.startLevel(this.levelIndex, true);
      },
      onNextPeak: () => {
        this.audio.playSfx('sfx_click', 0.55);
        const nextIdx = this.levelIndex + 1 < LEVELS.length ? this.levelIndex + 1 : 0;
        this.startLevel(nextIdx, true);
      },
    });

    // Layout & initial world preview behind title screen
    this.applyLayout(w, h);
    this.loadLevelWorld(0);
    this.hud.setReady(this.save, 0);
    this.hud.setScreen('title', this.save);

    // Hydrate save asynchronously without blocking boot
    loadSave().then((loaded) => {
      this.save = loaded;
      this.audio.setMuted(this.save.muted);
      this.hud.setMuted(this.save.muted);
      this.hud.renderPeakPills(this.save);
      this.recomputeScore();
    });
    this.unsubscribeAutoSave = registerAutoSave(() => this.save);

    // Responsive resize
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      this.unsubscribeAutoSave();
      this.hud.destroy();
      this.audio.destroy();
    });

    // Expose deterministic window.game handle
    this.exposeGameHandle();
  }

  private applyLayout(w: number, h: number): void {
    this.groundY = Math.round(h * 0.62);

    // Scale alpine sky to cover viewport height cleanly
    const skyScale = Math.max(w / 2048, h / 1024);
    this.skyTile.setPosition(0, 0).setSize(w, h).setTileScale(skyScale, skyScale);

    // Midground pine ridges anchored slightly above groundY
    const ridgeScale = Math.max(0.45, (h * 0.62) / 1024);
    const ridgeH = Math.round(1024 * ridgeScale);
    this.ridgesTile
      .setPosition(0, Math.round(this.groundY - ridgeH * 0.72))
      .setSize(w, ridgeH)
      .setTileScale(ridgeScale, ridgeScale);

    // Sandstone cliff ledge: its top rim in cliff_ledge.png is at ~25% of image height
    const cliffScale = Math.max(0.45, (h - this.groundY + 120) / (1024 * 0.75));
    const cliffH = Math.round(1024 * cliffScale);
    const rimOffsetPx = Math.round(1024 * 0.25 * cliffScale);
    this.cliffTile
      .setPosition(0, this.groundY - rimOffsetPx)
      .setSize(w, cliffH)
      .setTileScale(cliffScale, cliffScale);

    // Reposition world vertically and redraw number line & arcs
    if (this.level) {
      this.redrawNumberLine();
      this.repositionWorldProps();
      this.redrawArcs();
      this.syncClimberPosition();
    }
  }

  private unitToX(u: number): number {
    return this.worldOriginX + (u - this.level.minLine) * this.pxPerUnit;
  }

  private getAnimOrigin(animKey: string): [number, number] {
    const data = this.cache.json.get(`${animKey}__anims`) as
      | { origin?: [number, number] }
      | undefined;
    if (data?.origin && data.origin.length === 2) {
      return data.origin;
    }
    return [0.5, 1.0];
  }

  private playClimberAnim(animKey: string): void {
    if (this.anims.exists(animKey)) {
      const [ox, oy] = this.getAnimOrigin(animKey);
      this.climber.setOrigin(ox, oy);
      this.climber.setScale(1);
      if (this.climber.anims.currentAnim?.key !== animKey || animKey !== 'climber_idle') {
        this.climber.play(animKey);
      }
    } else {
      this.climber.setTexture('climber_idle_static');
      this.climber.setOrigin(0.5, 1.0);
      this.climber.setScale(1);
    }
  }

  private startLevel(idx: number, enterPlay: boolean): void {
    this.loadLevelWorld(idx);
    if (enterPlay) {
      this.screen = 'playing';
      this.hud.setScreen('playing');
      this.updateHud();
    }
  }

  private loadLevelWorld(idx: number): void {
    this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, idx));
    this.level = LEVELS[this.levelIndex];
    this.pxPerUnit = this.level.allowHundreds ? 15 : 36;
    this.worldOriginX = 240;

    this.elevation = this.level.start;
    this.anchorElevation = this.level.start;
    this.moves = 0;
    this.arcs = [];
    this.activeJump = null;
    this.pendingGoat = null;
    this.capturedAnchors.clear();
    this.completedGoats.clear();
    this.windCounters.clear();

    // Clear old world props
    for (const s of this.props.anchors.values()) s.destroy();
    for (const p of this.props.portals) p.sprite.destroy();
    for (const g of this.props.goats.values()) g.destroy();
    this.props.summitFlag?.destroy();
    this.props.anchors.clear();
    this.props.portals = [];
    this.props.goats.clear();
    this.props.summitFlag = undefined;

    // Create anchor flags
    for (const a of this.level.anchors) {
      const flag = this.add.sprite(0, 0, 'flags_sheet', 0)
        .setOrigin(0.48, 0.92)
        .setScale(0.46);
      this.worldContainer.add(flag);
      this.props.anchors.set(a, flag);
    }

    // Create mystery portals
    for (const p of this.level.portals) {
      const sp = this.add.image(0, 0, 'portal')
        .setOrigin(0.5, 0.94)
        .setScale(0.44);
      this.worldContainer.add(sp);
      this.props.portals.push({ at: p.at, sprite: sp });
    }

    // Create mountain goat rest stops
    const hasGoatAnim = this.anims.exists('goat_idle');
    for (const g of this.level.goatStops) {
      const sp = this.add.sprite(
        0,
        0,
        hasGoatAnim ? 'goat_idle__f000' : 'goat_idle_static'
      );
      if (hasGoatAnim) {
        const [ox, oy] = this.getAnimOrigin('goat_idle');
        sp.setOrigin(ox, oy).setScale(1).play('goat_idle');
      } else {
        sp.setOrigin(0.5, 1.0).setScale(1);
      }
      this.worldContainer.add(sp);
      this.props.goats.set(g.at, sp);
    }

    // Summit victory flag
    this.props.summitFlag = this.add.sprite(0, 0, 'flags_sheet', 2)
      .setOrigin(0.45, 0.92)
      .setScale(0.58);
    this.worldContainer.add(this.props.summitFlag);

    // Ensure climber & tag render above props
    this.worldContainer.bringToTop(this.arcGraphics);
    this.worldContainer.bringToTop(this.arcLabelsContainer);
    this.worldContainer.bringToTop(this.ropeGraphics);
    this.worldContainer.bringToTop(this.climber);
    this.worldContainer.bringToTop(this.climberTag);

    this.climber.setFlipX(this.level.target < this.level.start);
    this.playClimberAnim('climber_idle');

    this.redrawNumberLine();
    this.repositionWorldProps();
    this.redrawArcs();
    this.syncClimberPosition();

    // Snap camera immediately to climber on level load
    this.cameraX = this.computeDesiredCameraX();
    this.cameraTargetX = this.cameraX;
    this.applyCameraX();

    this.hud.configureLevel(this.level);
    this.updateHud();
  }

  private repositionWorldProps(): void {
    for (const [at, flag] of this.props.anchors.entries()) {
      flag.setPosition(this.unitToX(at), this.groundY + 2);
      flag.setFrame(this.capturedAnchors.has(at) ? 1 : 0);
    }
    for (const p of this.props.portals) {
      p.sprite.setPosition(this.unitToX(p.at), this.groundY + 4);
    }
    for (const [at, goat] of this.props.goats.entries()) {
      goat.setPosition(this.unitToX(at) + 34, this.groundY + 2);
    }
    if (this.props.summitFlag) {
      this.props.summitFlag.setPosition(this.unitToX(this.level.target), this.groundY + 2);
    }
  }

  private redrawNumberLine(): void {
    const g = this.lineGraphics;
    g.clear();
    this.worldLabelsContainer.removeAll(true);

    const minX = this.unitToX(this.level.minLine);
    const maxX = this.unitToX(this.level.maxLine);
    const y = this.groundY;

    // 1. Wind Gust Zones (soft translucent sky bands above ledge)
    for (const wz of this.level.windZones) {
      const x1 = this.unitToX(wz.from);
      const x2 = this.unitToX(wz.to);
      g.fillStyle(0x4fc3f7, 0.16);
      g.fillRoundedRect(x1, y - 210, x2 - x1, 210, 14);
      g.lineStyle(2.5, 0x29b6f6, 0.65);
      g.strokeRoundedRect(x1, y - 210, x2 - x1, 210, 14);

      const badge = this.createWorldBadge(
        (x1 + x2) / 2,
        y - 190,
        'WIND ZONE',
        0x1d7ab8,
        '#ffffff'
      );
      this.worldLabelsContainer.add(badge);
    }

    // 2. Main continuous number line rail along top of cliff ledge
    g.fillStyle(0x2b211a, 0.9);
    g.fillRoundedRect(minX - 20, y - 3, maxX - minX + 40, 8, 4);
    g.fillStyle(0xfff4d6, 1);
    g.fillRoundedRect(minX - 18, y - 1, maxX - minX + 36, 4, 2);

    // 3. Slippery Icy Patches
    for (const ice of this.level.icePatches) {
      const x1 = this.unitToX(ice.from);
      const x2 = this.unitToX(ice.to);
      g.fillStyle(0x9be7ff, 0.95);
      g.fillRoundedRect(x1, y - 7, x2 - x1, 14, 6);
      g.lineStyle(2.5, 0x1e88e5, 1);
      g.strokeRoundedRect(x1, y - 7, x2 - x1, 14, 6);

      const sign = ice.slideDelta > 0 ? '+' : '';
      const badge = this.createWorldBadge(
        (x1 + x2) / 2,
        y + 52,
        `ICE ${sign}${ice.slideDelta}`,
        0x29b6f6,
        '#0c2c47'
      );
      this.worldLabelsContainer.add(badge);
    }

    // 4. Fragile Rope Bridges
    for (const br of this.level.ropeBridges) {
      const x1 = this.unitToX(br.from);
      const x2 = this.unitToX(br.to);
      g.fillStyle(0x8d5524, 1);
      g.fillRoundedRect(x1, y - 6, x2 - x1, 13, 4);
      g.lineStyle(2.5, 0x3e2723, 1);
      g.strokeRoundedRect(x1, y - 6, x2 - x1, 13, 4);
      // Plank dividers
      for (let px = x1 + 10; px < x2 - 6; px += 14) {
        g.lineStyle(2, 0x4e342e, 0.9);
        g.lineBetween(px, y - 5, px, y + 6);
      }
      const badge = this.createWorldBadge(
        (x1 + x2) / 2,
        y + 52,
        `BRIDGE ${br.slideBack}`,
        0xb3541e,
        '#fff8eb'
      );
      this.worldLabelsContainer.add(badge);
    }

    // 5. Tick marks & milestone numbers
    const majorStep = this.level.allowHundreds ? 20 : 10;
    const medStep = this.level.allowHundreds ? 10 : 5;
    const minorStep = this.level.allowHundreds ? 5 : 1;

    for (let u = this.level.minLine; u <= this.level.maxLine; u += minorStep) {
      const x = this.unitToX(u);
      const isMajor = u % majorStep === 0 || u === this.level.target || u === this.level.start;
      const isMed = u % medStep === 0;

      if (isMajor) {
        g.lineStyle(3.5, 0x2b211a, 1);
        g.lineBetween(x, y - 10, x, y + 14);
        const isTarget = u === this.level.target;
        const txt = this.add.text(x, y + 26, String(u), {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: isTarget ? '22px' : '17px',
          color: isTarget ? '#ffd43b' : '#fff8eb',
          stroke: '#2b211a',
          strokeThickness: 4,
        }).setOrigin(0.5);
        this.worldLabelsContainer.add(txt);
      } else if (isMed) {
        g.lineStyle(2.5, 0x2b211a, 0.85);
        g.lineBetween(x, y - 6, x, y + 10);
      } else {
        g.lineStyle(1.5, 0x2b211a, 0.55);
        g.lineBetween(x, y - 3, x, y + 6);
      }
    }

    // 6. Labels for portals, anchors, goats, and target summit
    for (const p of this.level.portals) {
      const badge = this.createWorldBadge(
        this.unitToX(p.at),
        y - 126,
        `WARP ${p.label}`,
        0x6c3ec7,
        '#ffffff'
      );
      this.worldLabelsContainer.add(badge);
    }

    for (const a of this.level.anchors) {
      const badge = this.createWorldBadge(
        this.unitToX(a),
        y - 122,
        `ANCHOR ${a}`,
        0x1d8a56,
        '#ffffff'
      );
      this.worldLabelsContainer.add(badge);
    }

    for (const goat of this.level.goatStops) {
      if (!this.completedGoats.has(goat.at)) {
        const badge = this.createWorldBadge(
          this.unitToX(goat.at) + 34,
          y - 106,
          `QUIZ (${goat.at})`,
          0xf5a623,
          '#2b211a'
        );
        this.worldLabelsContainer.add(badge);
      }
    }

    const summitBadge = this.createWorldBadge(
      this.unitToX(this.level.target),
      y - 154,
      `★ SUMMIT ${this.level.target}`,
      0xef5b43,
      '#ffffff'
    );
    this.worldLabelsContainer.add(summitBadge);
  }

  private createWorldBadge(
    x: number,
    y: number,
    text: string,
    bgColor: number,
    textColor: string
  ): Phaser.GameObjects.Container {
    const label = this.add.text(0, 0, text, {
      fontFamily: 'LilitaOne, sans-serif',
      fontSize: '14px',
      color: textColor,
    }).setOrigin(0.5);
    const padX = 10;
    const w = label.width + padX * 2;
    const h = 24;
    const bg = this.add.graphics();
    bg.fillStyle(bgColor, 0.96);
    bg.fillRoundedRect(-w / 2, -h / 2, w, h, 9);
    bg.lineStyle(2.5, 0x2b211a, 1);
    bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 9);
    return this.add.container(x, y, [bg, label]);
  }

  private getArcColor(delta: number, kind: JumpArcRecord['kind']): number {
    if (kind === 'ice') return 0x29b6f6;
    if (kind === 'portal') return 0x8e44ad;
    if (kind === 'bridge') return 0xd35400;
    if (kind === 'ten') return 0x1abc9c;
    if (delta < 0) return 0x7c52c9;
    if (Math.abs(delta) >= 100) return 0xef5b43;
    if (Math.abs(delta) >= 10) return 0xf5a623;
    if (Math.abs(delta) >= 5) return 0x26a96c;
    return 0x2c92d5;
  }

  private getCurrentWindMagnitude(): number | null {
    for (let i = 0; i < this.level.windZones.length; i++) {
      const wz = this.level.windZones[i];
      if (this.elevation >= wz.from && this.elevation <= wz.to) {
        const count = this.windCounters.get(i) ?? 0;
        return wz.magnitudes[count % wz.magnitudes.length];
      }
    }
    return null;
  }

  private consumeCurrentWindMagnitude(): number {
    for (let i = 0; i < this.level.windZones.length; i++) {
      const wz = this.level.windZones[i];
      if (this.elevation >= wz.from && this.elevation <= wz.to) {
        const count = this.windCounters.get(i) ?? 0;
        this.windCounters.set(i, count + 1);
        return wz.magnitudes[count % wz.magnitudes.length];
      }
    }
    return 0;
  }

  public performJump(rawDelta: number, kind: JumpArcRecord['kind'] = 'jump'): void {
    if (this.screen !== 'playing' || this.activeJump) return;
    if (rawDelta === 0) return;

    const windBoost = kind === 'jump' || kind === 'ten' ? this.consumeCurrentWindMagnitude() : 0;
    const totalDelta = rawDelta + windBoost;
    let nextElev = this.elevation + totalDelta;

    // Clamp cleanly to line bounds so climber stays on the cliff
    if (nextElev < this.level.minLine) {
      nextElev = this.level.minLine;
    } else if (nextElev > this.level.maxLine) {
      nextElev = this.level.maxLine;
    }
    const actualDelta = nextElev - this.elevation;
    if (actualDelta === 0) {
      this.audio.playSfx('sfx_wrong', 0.45);
      this.hud.showToast('Cliff edge! Try jumping the other way.');
      return;
    }

    if (kind === 'jump' || kind === 'ten') {
      this.moves += 1;
    }

    const fromX = this.unitToX(this.elevation);
    const toX = this.unitToX(nextElev);
    const distPx = Math.abs(toX - fromX);
    const peakHeight = Math.min(200, Math.max(58, distPx * 0.34));
    const duration = Math.min(0.62, Math.max(0.32, 0.32 + distPx / 1400));

    const sign = actualDelta > 0 ? '+' : '';
    let label = `${sign}${actualDelta}`;
    if (windBoost !== 0) {
      const rSign = rawDelta > 0 ? '+' : '';
      const wSign = windBoost > 0 ? '+' : '';
      label = `${rSign}${rawDelta} (${wSign}${windBoost} 💨)`;
    }

    const color = this.getArcColor(actualDelta, kind);

    this.activeJump = {
      from: this.elevation,
      to: nextElev,
      fromX,
      toX,
      peakHeight,
      duration,
      elapsed: 0,
      color,
      label,
      kind,
      windApplied: windBoost,
    };

    // Face jump direction
    this.climber.setFlipX(actualDelta < 0);
    this.playClimberAnim('climber_jump');
    this.spawnChalkPuff(fromX, this.groundY - 4);

    if (kind === 'ice') {
      this.audio.playSfx('sfx_ice', 0.65);
    } else if (kind === 'portal') {
      this.audio.playSfx('sfx_portal', 0.7);
    } else if (kind === 'bridge') {
      this.audio.playSfx('sfx_bridge', 0.65);
    } else {
      this.audio.playSfx(actualDelta > 0 ? 'sfx_jump' : 'sfx_jump_back', 0.65);
      if (windBoost !== 0) {
        this.audio.playSfx('sfx_wind', 0.55);
      }
    }

    this.updateHud();
  }

  private finishActiveJump(): void {
    const j = this.activeJump;
    if (!j) return;
    this.activeJump = null;

    const prevElev = this.elevation;
    this.elevation = j.to;

    this.arcs.push({
      from: j.from,
      to: j.to,
      delta: j.to - j.from,
      kind: j.kind,
      label: j.label,
      color: j.color,
    });

    this.ropeGraphics.clear();
    this.redrawArcs();
    this.syncClimberPosition();
    this.spawnChalkPuff(this.unitToX(this.elevation), this.groundY - 4);
    this.audio.playSfx('sfx_land', 0.55);

    // Check Anchor Flags passed or landed on
    for (const a of this.level.anchors) {
      if (this.capturedAnchors.has(a)) continue;
      const crossed =
        (prevElev <= a && this.elevation >= a) ||
        (prevElev >= a && this.elevation <= a);
      if (crossed) {
        this.capturedAnchors.add(a);
        this.anchorElevation = a;
        const flag = this.props.anchors.get(a);
        if (flag) flag.setFrame(1);
        this.audio.playSfx('sfx_flag', 0.7);
        this.hud.showToast(`⚓ Anchor Saved at ${a}!`);
      }
    }

    // Check Summit Victory!
    if (this.elevation === this.level.target) {
      this.handleVictory();
      return;
    }

    // Check Mountain Goat Rest Stop (exact landing)
    for (const stop of this.level.goatStops) {
      if (!this.completedGoats.has(stop.at) && this.elevation === stop.at) {
        this.playClimberAnim('climber_idle');
        this.pendingGoat = stop;
        this.screen = 'quiz';
        this.audio.playSfx('sfx_goat', 0.7);
        this.hud.showQuiz(stop);
        this.updateHud();
        return;
      }
    }

    // Check Mystery Portal (exact landing, don't chain infinitely)
    if (j.kind !== 'portal') {
      for (const p of this.level.portals) {
        if (this.elevation === p.at) {
          this.hud.showToast(`🌀 Mystery Portal! Warp ${p.label}!`);
          this.performJump(p.delta, 'portal');
          return;
        }
      }
    }

    // Check Slippery Ice Patch
    if (j.kind !== 'ice') {
      for (const ice of this.level.icePatches) {
        if (this.elevation >= ice.from && this.elevation <= ice.to) {
          const sign = ice.slideDelta > 0 ? '+' : '';
          this.hud.showToast(`❄ Slippery Ice! Slid ${sign}${ice.slideDelta}!`);
          this.performJump(ice.slideDelta, 'ice');
          return;
        }
      }
    }

    // Check Fragile Rope Bridge
    if (j.kind !== 'bridge') {
      for (const br of this.level.ropeBridges) {
        if (this.elevation >= br.from && this.elevation <= br.to) {
          this.hud.showToast(`🌉 Rope Bridge gave way! Slide ${br.slideBack}!`);
          this.performJump(br.slideBack, 'bridge');
          return;
        }
      }
    }

    this.playClimberAnim('climber_idle');
    this.updateHud();
  }

  private resolveGoatQuiz(correct: boolean): void {
    const stop = this.pendingGoat;
    this.pendingGoat = null;
    if (stop) {
      this.completedGoats.add(stop.at);
      this.redrawNumberLine();
    }
    if (correct) {
      this.moves = Math.max(0, this.moves - 1);
      this.audio.playSfx('sfx_flag', 0.75);
      this.hud.showToast('🐐 Correct! -1 Move Trail Boost!', 2400);
    } else {
      this.audio.playSfx('sfx_wrong', 0.6);
      this.hud.showToast('🐐 Nice try! Keep climbing!', 2000);
    }
    this.screen = 'playing';
    this.hud.setScreen('playing');
    this.updateHud();
  }

  private handleVictory(): void {
    this.screen = 'victory';
    this.playClimberAnim('climber_celebrate');
    this.audio.playSfx('sfx_summit', 0.8);

    const stars =
      this.moves <= this.level.par ? 3 : this.moves <= this.level.par + 2 ? 2 : 1;

    // Update persistent save
    const prevStars = this.save.bestStars[this.level.id] ?? 0;
    this.save.bestStars[this.level.id] = Math.max(prevStars, stars);
    const prevBestMoves = this.save.bestMoves[this.level.id];
    if (!prevBestMoves || this.moves < prevBestMoves) {
      this.save.bestMoves[this.level.id] = this.moves;
    }
    this.save.unlockedPeak = Math.max(
      this.save.unlockedPeak,
      Math.min(LEVELS.length - 1, this.levelIndex + 1)
    );
    this.save.totalSummits += 1;
    this.recomputeScore();
    persistSave(this.save);

    this.spawnSummitConfetti(this.unitToX(this.elevation), this.groundY - 70);

    const hasNext = this.levelIndex + 1 < LEVELS.length;
    this.hud.showVictory(this.level, this.moves, stars, this.arcs, hasNext);
  }

  private recomputeScore(): void {
    let totalStars = 0;
    for (const s of Object.values(this.save.bestStars)) {
      totalStars += s;
    }
    this.score = totalStars * 100 + this.save.totalSummits * 25;
  }

  private undoLastJump(): void {
    if (this.screen !== 'playing' || this.activeJump || this.arcs.length === 0) return;
    this.audio.playSfx('sfx_click', 0.55);
    // Pop last player move (and any chained hazard arcs triggered by it)
    while (this.arcs.length > 0) {
      const popped = this.arcs.pop()!;
      this.elevation = popped.from;
      if (popped.kind === 'jump' || popped.kind === 'ten') {
        this.moves = Math.max(0, this.moves - 1);
        break;
      }
    }
    this.redrawArcs();
    this.syncClimberPosition();
    this.updateHud();
  }

  private resetToAnchor(): void {
    if (this.screen !== 'playing' || this.activeJump) return;
    this.audio.playSfx('sfx_click', 0.55);
    this.elevation = this.anchorElevation;
    // Trim arcs back to anchor elevation
    while (this.arcs.length > 0 && this.arcs[this.arcs.length - 1].to !== this.anchorElevation) {
      this.arcs.pop();
    }
    this.redrawArcs();
    this.syncClimberPosition();
    this.hud.showToast(`⚓ Returned to Anchor ${this.anchorElevation}`);
    this.updateHud();
  }

  private redrawArcs(): void {
    const g = this.arcGraphics;
    g.clear();
    this.arcLabelsContainer.removeAll(true);

    // Draw up to the last 14 arcs cleanly so the cliff never gets cluttered
    const visibleArcs = this.arcs.slice(-14);
    for (const arc of visibleArcs) {
      const x1 = this.unitToX(arc.from);
      const x2 = this.unitToX(arc.to);
      const midX = (x1 + x2) / 2;
      const dist = Math.abs(x2 - x1);
      const peakH = Math.min(185, Math.max(48, dist * 0.32));
      const ctrlY = this.groundY - peakH * 1.45;

      // Dark outline for crisp contrast against bright alpine sky
      this.strokeQuadBezier(g, x1, this.groundY - 4, midX, ctrlY, x2, this.groundY - 4, 8, 0x2b211a, 0.8);
      this.strokeQuadBezier(g, x1, this.groundY - 4, midX, ctrlY, x2, this.groundY - 4, 4.5, arc.color, 1);

      // Apex label pill
      const apexY = this.groundY - peakH * 0.72 - 14;
      const pill = this.createWorldBadge(midX, apexY, arc.label, arc.color, '#ffffff');
      this.arcLabelsContainer.add(pill);
    }
  }

  private strokeQuadBezier(
    g: Phaser.GameObjects.Graphics,
    x0: number,
    y0: number,
    cx: number,
    cy: number,
    x1: number,
    y1: number,
    lineWidth: number,
    color: number,
    alpha: number,
    maxT = 1
  ): void {
    const steps = 22;
    g.lineStyle(lineWidth, color, alpha);
    g.beginPath();
    g.moveTo(x0, y0);
    for (let i = 1; i <= steps; i++) {
      const t = (i / steps) * maxT;
      const inv = 1 - t;
      const px = inv * inv * x0 + 2 * inv * t * cx + t * t * x1;
      const py = inv * inv * y0 + 2 * inv * t * cy + t * t * y1;
      g.lineTo(px, py);
    }
    g.strokePath();
  }

  private spawnChalkPuff(worldX: number, worldY: number): void {
    for (let i = 0; i < 6; i++) {
      const puff = this.add.circle(
        worldX + Phaser.Math.Between(-10, 10),
        worldY + Phaser.Math.Between(-6, 2),
        Phaser.Math.Between(3, 7),
        0xffffff,
        0.9
      );
      this.worldContainer.add(puff);
      this.tweens.add({
        targets: puff,
        x: puff.x + Phaser.Math.Between(-24, 24),
        y: puff.y - Phaser.Math.Between(12, 34),
        alpha: 0,
        scale: 1.7,
        duration: 380,
        ease: 'Quad.easeOut',
        onComplete: () => puff.destroy(),
      });
    }
  }

  private spawnSummitConfetti(worldX: number, worldY: number): void {
    const colors = [0xffd43b, 0xef5b43, 0x26a96c, 0x2c92d5, 0xffffff];
    for (let i = 0; i < 24; i++) {
      const c = this.add.rectangle(
        worldX,
        worldY,
        Phaser.Math.Between(6, 11),
        Phaser.Math.Between(6, 11),
        colors[i % colors.length]
      );
      this.worldContainer.add(c);
      this.tweens.add({
        targets: c,
        x: worldX + Phaser.Math.Between(-150, 150),
        y: worldY + Phaser.Math.Between(-130, 80),
        angle: Phaser.Math.Between(-240, 240),
        alpha: 0,
        duration: Phaser.Math.Between(650, 1150),
        ease: 'Cubic.easeOut',
        onComplete: () => c.destroy(),
      });
    }
  }

  private syncClimberPosition(): void {
    const x = this.unitToX(this.elevation);
    this.climber.setPosition(x, this.groundY + 2);
    this.climberTag.setPosition(x, this.groundY - 122);
    this.climberTagText.setText(String(this.elevation));
  }

  private computeDesiredCameraX(): number {
    const w = this.scale.width;
    const climberX = this.activeJump
      ? Phaser.Math.Linear(
          this.activeJump.fromX,
          this.activeJump.toX,
          Math.min(1, this.activeJump.elapsed / this.activeJump.duration)
        )
      : this.unitToX(this.elevation);

    // Subtle lookahead toward target summit so kids see upcoming flags & hazards
    const lookDir = Math.sign(this.level.target - this.elevation);
    const lookAhead = lookDir * Math.min(140, w * 0.14);
    const minCam = this.unitToX(this.level.minLine) - w * 0.25;
    const maxCam = this.unitToX(this.level.maxLine) - w * 0.75;
    const desired = climberX + lookAhead - w * 0.5;
    if (maxCam <= minCam) return desired;
    return Phaser.Math.Clamp(desired, minCam, maxCam);
  }

  private applyCameraX(): void {
    this.worldContainer.x = -Math.round(this.cameraX);
    this.skyTile.tilePositionX = this.cameraX * 0.08;
    this.ridgesTile.tilePositionX = this.cameraX * 0.28;
    this.cliffTile.tilePositionX = this.cameraX;
  }

  private updateHud(): void {
    const wind = this.getCurrentWindMagnitude();
    this.hud.updateHud(
      this.level,
      this.elevation,
      this.moves,
      Boolean(this.activeJump),
      wind
    );
  }

  private stepSimulation(dtSec: number): void {
    this.windAnimTime += dtSec;

    // Gentle portal sway
    for (const p of this.props.portals) {
      p.sprite.y = this.groundY + 4 + Math.sin(this.windAnimTime * 3.2) * 3;
    }

    // Active jump parabolic animation
    if (this.activeJump) {
      const j = this.activeJump;
      j.elapsed += dtSec;
      const t = Math.min(1, j.elapsed / j.duration);
      const easeT = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
      const curX = Phaser.Math.Linear(j.fromX, j.toX, easeT);
      const arcY = Math.sin(t * Math.PI) * j.peakHeight;
      const curY = this.groundY + 2 - arcY;

      this.climber.setPosition(curX, curY);
      this.climberTag.setPosition(curX, curY - 122);
      const approxElev = Math.round(Phaser.Math.Linear(j.from, j.to, easeT));
      this.climberTagText.setText(String(approxElev));

      // Draw live growing jump arc trail & springy rope
      this.ropeGraphics.clear();
      const midX = (j.fromX + j.toX) / 2;
      const ctrlY = this.groundY - j.peakHeight * 1.45;
      this.strokeQuadBezier(
        this.ropeGraphics,
        j.fromX,
        this.groundY - 4,
        midX,
        ctrlY,
        j.toX,
        this.groundY - 4,
        7,
        0x2b211a,
        0.75,
        easeT
      );
      this.strokeQuadBezier(
        this.ropeGraphics,
        j.fromX,
        this.groundY - 4,
        midX,
        ctrlY,
        j.toX,
        this.groundY - 4,
        4,
        j.color,
        1,
        easeT
      );

      if (t >= 1) {
        this.finishActiveJump();
      }
    }

    // Smooth camera follow
    this.cameraTargetX = this.computeDesiredCameraX();
    const lerpAlpha = 1 - Math.exp(-7 * dtSec);
    this.cameraX = Phaser.Math.Linear(this.cameraX, this.cameraTargetX, lerpAlpha);
    this.applyCameraX();

    // Hardware gamepad support
    this.pollGamepad();
  }

  private pollGamepad(): void {
    if (this.screen !== 'playing' || this.activeJump) return;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads[0];
    if (!pad) return;
    const pressed = pad.buttons.map((b) => b.pressed);
    const justPressed = (idx: number) => pressed[idx] && !this.lastGamepadButtons[idx];

    if (justPressed(0)) this.performJump(1, 'jump'); // A -> +1
    else if (justPressed(2)) this.performJump(5, 'jump'); // X -> +5
    else if (justPressed(3)) this.performJump(10, 'jump'); // Y -> +10
    else if (justPressed(1)) this.undoLastJump(); // B -> Undo
    else if (justPressed(15)) this.performJump(10, 'jump'); // D-pad Right
    else if (justPressed(14)) this.performJump(-10, 'jump'); // D-pad Left
    else if (justPressed(12)) this.performJump(1, 'jump'); // D-pad Up
    else if (justPressed(13)) this.performJump(-1, 'jump'); // D-pad Down

    this.lastGamepadButtons = pressed;
  }

  update(_time: number, delta: number): void {
    const dtSec = Math.min(0.05, delta / 1000);
    this.stepSimulation(dtSec);
  }

  private getSnapshot(): GameSnapshot {
    return {
      screen: this.screen,
      score: this.score,
      lives: 3,
      levelIndex: this.levelIndex,
      levelName: this.level.name,
      elevation: this.elevation,
      target: this.level.target,
      moves: this.moves,
      par: this.level.par,
      anchor: this.anchorElevation,
      isJumping: Boolean(this.activeJump),
      player: {
        x: Math.round(this.climber.x),
        y: Math.round(this.climber.y),
        elevation: this.elevation,
      },
    };
  }

  private exposeGameHandle(): void {
    const scene = this;
    window.game = {
      get state(): GameSnapshot {
        return scene.getSnapshot();
      },
      sim(seconds: number): void {
        const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause(): void {
        scene.scene.pause();
      },
      resume(): void {
        scene.scene.resume();
      },
      startGame(levelIndex = 0): void {
        scene.startLevel(levelIndex, true);
      },
      jump(delta: number): void {
        scene.performJump(delta, 'jump');
      },
      selectLevel(levelIndex: number): void {
        scene.startLevel(levelIndex, true);
      },
    };
  }
}
