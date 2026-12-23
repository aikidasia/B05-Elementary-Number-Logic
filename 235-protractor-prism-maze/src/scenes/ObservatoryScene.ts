import Phaser from 'phaser';
import { createAudio, type AudioManager } from '@pillowfort/web-kit/audio';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { CHAMBERS, WORLD_H, WORLD_W } from '../levels';
import {
  classifyAngle,
  DEG2RAD,
  dirFromDeg,
  getMirrorNormalDeg,
  getMirrorOutgoingDeg,
  normDeg,
  RAD2DEG,
  traceSunbeams,
} from '../geometry';
import {
  BeamColor,
  ChamberConfig,
  GameStateSnapshot,
  RuntimeCloud,
  RuntimeGear,
  RuntimeMirror,
  TraceResult,
} from '../types';
import { ObservatoryUI } from '../ui';

const BEAM_HEX: Record<BeamColor, { outer: number; core: number; inner: number }> = {
  gold: { outer: 0xffb833, core: 0xffe47a, inner: 0xffffff },
  ruby: { outer: 0xff2a55, core: 0xff708d, inner: 0xffdce4 },
  sapphire: { outer: 0x1e88ff, core: 0x70c4ff, inner: 0xe3f4ff },
  emerald: { outer: 0x10b981, core: 0x6ee7b7, inner: 0xecfdf5 },
};

const RECEIVER_TINT: Record<BeamColor, number> = {
  gold: 0xffe08a,
  ruby: 0xff6b88,
  sapphire: 0x6ec5ff,
  emerald: 0x66f2b5,
};

interface SaveData {
  completedChambers: number[];
  lastChamber: number;
}

export class ObservatoryScene extends Phaser.Scene {
  private ui!: ObservatoryUI;
  private audio!: AudioManager;
  private audioLoaded = false;
  private bgmStarted = false;

  private screenMode: 'title' | 'playing' | 'gameover' = 'title';
  private chamberIndex = 0;
  private completedChambers = new Set<number>();
  private score = 0;

  private chamber!: ChamberConfig;
  private mirrors: RuntimeMirror[] = [];
  private clouds: RuntimeCloud[] = [];
  private gears: RuntimeGear[] = [];
  private selectedMirrorId: string | null = null;
  private draggingMirrorId: string | null = null;

  // Display objects recreated per chamber
  private floorTile!: Phaser.GameObjects.TileSprite;
  private worldGroup!: Phaser.GameObjects.Container;
  private clueGraphics!: Phaser.GameObjects.Graphics;
  private glassGraphics!: Phaser.GameObjects.Graphics;
  private beamGraphics!: Phaser.GameObjects.Graphics;
  private protractorGraphics!: Phaser.GameObjects.Graphics;
  private protractorLabels: Phaser.GameObjects.Text[] = [];
  private clueLabels: Phaser.GameObjects.Text[] = [];
  private sparklesGraphics!: Phaser.GameObjects.Graphics;

  private mirrorSprites = new Map<string, Phaser.GameObjects.Image>();
  private receiverSprites = new Map<string, Phaser.GameObjects.Image>();
  private receiverHalos = new Map<string, Phaser.GameObjects.Arc>();
  private cloudSprites = new Map<string, Phaser.GameObjects.Image>();
  private gearSprites = new Map<string, Phaser.GameObjects.Image>();
  private emitterGlow!: Phaser.GameObjects.Arc;

  // Beam animation state
  private activeTrace: TraceResult | null = null;
  private beamProgress = 0; // 0..1 extends smoothly when fired
  private beamFadeTimer = 0;
  private beamPersistent = false;
  private chamberCleared = false;
  private simTime = 0;

  // Sparkle particles
  private sparkles: Array<{
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    maxLife: number;
    color: number;
    size: number;
  }> = [];

  private resizeHandler?: () => void;

  constructor() {
    super('ObservatoryScene');
  }

  public preload(): void {
    this.load.image('floor', 'assets/backgrounds/observatory_floor.png');
    this.load.image('mirror_brass', 'assets/sprites/mirror_brass.png');
    this.load.image('prism_splitter', 'assets/sprites/prism_splitter.png');
    this.load.image('sun_emitter', 'assets/sprites/sun_emitter.png');
    this.load.image('crystal_receiver', 'assets/sprites/crystal_receiver.png');
    this.load.image('pillar_gear', 'assets/sprites/pillar_gear.png');
    this.load.image('cloud_bank', 'assets/sprites/cloud_bank.png');
    this.load.image('sandstone_block', 'assets/sprites/sandstone_block.png');
  }

  public create(): void {
    // Reset per-run flags cleanly
    this.screenMode = 'title';
    this.chamberCleared = false;
    this.activeTrace = null;
    this.draggingMirrorId = null;
    this.sparkles = [];

    this.audio = createAudio({
      bgmVolume: 0.34,
      sfxVolume: 0.65,
      muteStorageKey: 'protractor_prism_mute',
      defaultSfxMinGapMs: 35,
    });

    this.ui = new ObservatoryUI({
      onStart: () => this.startGame(),
      onStepAngle: (delta) => this.stepSelectedAngle(delta),
      onFire: () => this.fireBeam(),
      onReset: () => this.loadChamber(this.chamberIndex),
      onSelectChamber: (idx) => {
        this.unlockAndPlayBgm();
        this.screenMode = 'playing';
        this.ui.showGameplay();
        this.loadChamber(idx);
      },
      onNextChamber: () => {
        const nextIdx = (this.chamberIndex + 1) % CHAMBERS.length;
        this.loadChamber(nextIdx);
      },
      onReplayChamber: () => this.loadChamber(this.chamberIndex),
      onToggleMute: () => {
        this.unlockAndPlayBgm();
        const muted = this.audio.toggleMute();
        this.ui.updateMuteButton(muted);
      },
    });
    this.ui.updateMuteButton(this.audio.isMuted());

    // Tiled sandstone background covering camera extents
    this.floorTile = this.add
      .tileSprite(WORLD_W / 2, WORLD_H / 2, WORLD_W + 800, WORLD_H + 800, 'floor')
      .setTint(0xd9c29e)
      .setDepth(0);

    // Subtle dark vignette frame outside chamber
    const frameGfx = this.add.graphics().setDepth(1);
    frameGfx.fillStyle(0x140d07, 0.55);
    frameGfx.fillRect(-400, -400, WORLD_W + 800, 424);
    frameGfx.fillRect(-400, WORLD_H - 24, WORLD_W + 800, 424);
    frameGfx.fillRect(-400, 24, 424, WORLD_H - 48);
    frameGfx.fillRect(WORLD_W - 24, 24, 424, WORLD_H - 48);
    // Warm brass border line around chamber interior
    frameGfx.lineStyle(4, 0xd4a44a, 0.9);
    frameGfx.strokeRect(24, 24, WORLD_W - 48, WORLD_H - 48);
    frameGfx.lineStyle(1.5, 0xffe49e, 0.45);
    frameGfx.strokeRect(30, 30, WORLD_W - 60, WORLD_H - 60);

    this.worldGroup = this.add.container(0, 0).setDepth(5);
    this.clueGraphics = this.add.graphics().setDepth(6);
    this.glassGraphics = this.add.graphics().setDepth(14);
    this.beamGraphics = this.add.graphics().setDepth(22);
    this.protractorGraphics = this.add.graphics().setDepth(26);
    this.sparklesGraphics = this.add.graphics().setDepth(30);

    // Pre-create 7 reusable protractor degree labels (0°, 30°, 60°, 90°, 120°, 150°, 180°)
    this.protractorLabels = [];
    for (let i = 0; i <= 6; i++) {
      const deg = i * 30;
      const lbl = this.add
        .text(0, 0, `${deg}°`, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '13px',
          color: '#ffe9a8',
          stroke: '#1a1007',
          strokeThickness: 3,
        })
        .setOrigin(0.5)
        .setDepth(28)
        .setVisible(false);
      this.protractorLabels.push(lbl);
    }

    // Input handlers for selecting & dragging mirrors/protractor
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.screenMode !== 'playing' || this.chamberCleared) return;
      this.unlockAndPlayBgm();
      const wx = pointer.worldX;
      const wy = pointer.worldY;

      // 1. Check if clicking near any mirror vertex
      let clickedMirror: RuntimeMirror | null = null;
      let bestDist = 54;
      for (const m of this.mirrors) {
        const d = Phaser.Math.Distance.Between(wx, wy, m.x, m.y);
        if (d < bestDist) {
          bestDist = d;
          clickedMirror = m;
        }
      }

      if (clickedMirror) {
        this.selectMirror(clickedMirror.config.id);
        this.draggingMirrorId = clickedMirror.config.id;
        this.playSfxSafe('ui_click', 0.5);
        return;
      }

      // 2. Check if dragging on the selected mirror's protractor ring/handle
      const selected = this.getSelectedMirror();
      if (selected) {
        const d = Phaser.Math.Distance.Between(wx, wy, selected.x, selected.y);
        if (d >= 40 && d <= 145) {
          this.draggingMirrorId = selected.config.id;
          this.updateMirrorFromPointer(selected, wx, wy);
        }
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.draggingMirrorId || !pointer.isDown || this.screenMode !== 'playing') return;
      const m = this.mirrors.find((item) => item.config.id === this.draggingMirrorId);
      if (!m) return;
      this.updateMirrorFromPointer(m, pointer.worldX, pointer.worldY);
    });

    this.input.on('pointerup', () => {
      this.draggingMirrorId = null;
    });

    // Keyboard controls
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (this.screenMode === 'title') {
        if (ev.code === 'Space' || ev.code === 'Enter') {
          this.startGame();
        }
        return;
      }
      if (this.screenMode !== 'playing') return;
      if (ev.code === 'ArrowLeft' || ev.code === 'KeyA') {
        this.stepSelectedAngle(ev.shiftKey ? -5 : -1);
      } else if (ev.code === 'ArrowRight' || ev.code === 'KeyD') {
        this.stepSelectedAngle(ev.shiftKey ? 5 : 1);
      } else if (ev.code === 'Tab') {
        ev.preventDefault();
        this.cycleMirror();
      } else if (ev.code === 'Space' || ev.code === 'Enter') {
        ev.preventDefault();
        if (!this.chamberCleared) this.fireBeam();
      } else if (ev.code === 'KeyR') {
        this.loadChamber(this.chamberIndex);
      }
    });

    // Responsive camera framing
    this.resizeHandler = () => this.applyCameraLayout();
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) this.scale.off('resize', this.resizeHandler);
    });
    this.applyCameraLayout();

    // Load Chamber I immediately so the live observatory animates behind the title screen!
    this.loadChamber(0);
    // Fire a gentle preview beam on title screen for living atmosphere
    this.activeTrace = traceSunbeams(this.chamber, this.mirrors, this.clouds);
    this.beamProgress = 1;
    this.beamPersistent = true;

    this.ui.setReady();
    this.exposeWindowHandle();

    // Hydrate saved progress asynchronously
    loadState<SaveData>('observatory_progress', { completedChambers: [], lastChamber: 0 }).then((saved) => {
      if (saved && Array.isArray(saved.completedChambers)) {
        for (const idx of saved.completedChambers) {
          if (typeof idx === 'number' && idx >= 0 && idx < CHAMBERS.length) {
            this.completedChambers.add(idx);
          }
        }
        this.score = this.completedChambers.size * 100;
        this.ui.updateChamberInfo(this.chamber, this.completedChambers);
      }
    });
  }

  private applyCameraLayout(): void {
    const cam = this.cameras.main;
    if (!cam) return;
    const vw = this.scale.width || 1280;
    const vh = this.scale.height || 720;

    // Reserve comfortable vertical room for top HUD & bottom control dock
    const compact = vh < 480 || vw < 860;
    const topSafe = compact ? 58 : 78;
    const bottomSafe = compact ? 62 : 78;
    const sideSafe = compact ? 14 : 24;

    const availW = Math.max(300, vw - sideSafe * 2);
    const availH = Math.max(200, vh - topSafe - bottomSafe);

    const zoom = Math.min(availW / WORLD_W, availH / WORLD_H);
    cam.setZoom(zoom);

    // Shift camera center slightly so playfield sits vertically centered between topSafe and bottomSafe
    const verticalOffsetPx = (topSafe - bottomSafe) * 0.5;
    cam.centerOn(WORLD_W / 2, WORLD_H / 2 - verticalOffsetPx / zoom);
  }

  private async unlockAndPlayBgm(): Promise<void> {
    this.audio.unlock();
    if (!this.audioLoaded) {
      this.audioLoaded = true;
      await this.audio.load({
        bgm: 'assets/audio/observatory_bgm.mp3',
        brass_tick: 'assets/audio/brass_tick.wav',
        beam_fire: 'assets/audio/beam_fire.wav',
        beam_fizzle: 'assets/audio/beam_fizzle.wav',
        crystal_hit: 'assets/audio/crystal_hit.wav',
        chamber_win: 'assets/audio/chamber_win.wav',
        ui_click: 'assets/audio/ui_click.wav',
      });
    }
    if (!this.bgmStarted) {
      this.bgmStarted = true;
      this.audio.playBgm('bgm', { loop: true, volume: 0.34, fadeMs: 600 });
    }
  }

  private playSfxSafe(key: string, volume = 0.7, jitter = 0): void {
    if (!this.audioLoaded) return;
    this.audio.playSfx(key, { volume, jitter });
  }

  public startGame(): void {
    this.unlockAndPlayBgm();
    this.playSfxSafe('ui_click', 0.7);
    this.screenMode = 'playing';
    this.ui.showGameplay();
    this.loadChamber(this.chamberIndex);
  }

  public loadChamber(index: number): void {
    const safeIdx = Phaser.Math.Clamp(index, 0, CHAMBERS.length - 1);
    this.chamberIndex = safeIdx;
    this.chamber = CHAMBERS[safeIdx];
    this.chamberCleared = false;
    this.activeTrace = null;
    this.beamProgress = 0;
    this.beamFadeTimer = 0;
    this.beamPersistent = false;
    this.draggingMirrorId = null;
    this.ui.clearHint();
    this.ui.hideWinModal();

    // Clear previous chamber display objects
    this.worldGroup.removeAll(true);
    this.mirrorSprites.clear();
    this.receiverSprites.clear();
    this.receiverHalos.clear();
    this.cloudSprites.clear();
    this.gearSprites.clear();
    for (const lbl of this.clueLabels) lbl.destroy();
    this.clueLabels = [];

    // 1. Gears
    this.gears = (this.chamber.gears || []).map((g) => ({
      config: g,
      angleRad: g.centerAngleRad + Math.sin(g.phase) * g.swingRad,
    }));
    for (const g of this.gears) {
      // Alignment notch ring on floor showing where gear lines up
      const trackGfx = this.add.graphics();
      trackGfx.lineStyle(2, 0xf4c864, 0.35);
      trackGfx.strokeCircle(g.config.cx, g.config.cy, g.config.mountRadius);
      // Golden target notch at centerAngleRad
      const nx = g.config.cx + Math.cos(g.config.centerAngleRad) * g.config.mountRadius;
      const ny = g.config.cy + Math.sin(g.config.centerAngleRad) * g.config.mountRadius;
      trackGfx.fillStyle(0xffe47a, 0.85);
      trackGfx.fillCircle(nx, ny, 6);
      this.worldGroup.add(trackGfx);

      const spr = this.add
        .image(g.config.cx, g.config.cy, 'pillar_gear')
        .setDisplaySize(g.config.radius * 2, g.config.radius * 2);
      this.worldGroup.add(spr);
      this.gearSprites.set(g.config.id, spr);
    }

    // 2. Sandstone Walls
    for (const w of this.chamber.walls) {
      const shadow = this.add
        .rectangle(w.x + w.w / 2 + 5, w.y + w.h / 2 + 6, w.w, w.h, 0x0f0905, 0.45)
        .setOrigin(0.5);
      this.worldGroup.add(shadow);

      // Tile blocks cleanly across wall rect
      const blockSize = Math.min(84, Math.min(w.w, w.h));
      const cols = Math.max(1, Math.round(w.w / blockSize));
      const rows = Math.max(1, Math.round(w.h / blockSize));
      const cw = w.w / cols;
      const ch = w.h / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          const blk = this.add
            .image(w.x + (c + 0.5) * cw, w.y + (r + 0.5) * ch, 'sandstone_block')
            .setDisplaySize(cw + 1, ch + 1);
          this.worldGroup.add(blk);
        }
      }
    }

    // 3. Sun Emitter
    const em = this.chamber.emitter;
    const emShadow = this.add.circle(em.x + 3, em.y + 4, 34, 0x0f0804, 0.45);
    const emSprite = this.add
      .image(em.x, em.y, 'sun_emitter')
      .setDisplaySize(72, 72)
      .setRotation(em.dirDeg * DEG2RAD);
    const emDir = dirFromDeg(em.dirDeg);
    this.emitterGlow = this.add.circle(em.x + emDir.x * 26, em.y + emDir.y * 26, 9, 0xffe47a, 0.85);
    this.worldGroup.add([emShadow, emSprite, this.emitterGlow]);

    // 4. Crystal Receivers
    for (const rec of this.chamber.receivers) {
      const halo = this.add.circle(rec.x, rec.y, 34, RECEIVER_TINT[rec.requiredColor], 0.22);
      halo.setStrokeStyle(2.5, RECEIVER_TINT[rec.requiredColor], 0.85);
      const spr = this.add
        .image(rec.x, rec.y, 'crystal_receiver')
        .setDisplaySize(66, 66)
        .setTint(RECEIVER_TINT[rec.requiredColor]);
      this.worldGroup.add([halo, spr]);
      this.receiverHalos.set(rec.id, halo);
      this.receiverSprites.set(rec.id, spr);
    }

    // 5. Mirrors & Prism Splitters
    this.mirrors = this.chamber.mirrors.map((mc) => ({
      config: mc,
      x: mc.x,
      y: mc.y,
      angleDeg: mc.initialAngleDeg,
    }));

    for (const m of this.mirrors) {
      const key = m.config.isPrism ? 'prism_splitter' : 'mirror_brass';
      const spr = this.add.image(m.x, m.y, key).setDisplaySize(68, 68);
      this.worldGroup.add(spr);
      this.mirrorSprites.set(m.config.id, spr);
      this.syncMirrorSpriteTransform(m);
    }

    // 6. Clouds
    this.clouds = (this.chamber.clouds || []).map((c) => ({
      config: c,
      x: c.x1,
      y: c.y1,
    }));
    for (const c of this.clouds) {
      const spr = this.add
        .image(c.x, c.y, 'cloud_bank')
        .setDisplaySize(c.config.radiusX * 2.5, c.config.radiusY * 2.5)
        .setAlpha(0.88);
      this.worldGroup.add(spr);
      this.cloudSprites.set(c.config.id, spr);
    }

    // 7. Additive Angle Clue Labels
    this.createClueLabels();

    // Select first mirror by default
    this.selectedMirrorId = this.mirrors.length > 0 ? this.mirrors[0].config.id : null;
    this.ui.updateChamberInfo(this.chamber, this.completedChambers);
    const sel = this.getSelectedMirror();
    if (sel) this.ui.updateAngleReadout(sel.angleDeg);

    this.updateMovingElements(0);
    this.redrawStaticOverlays();
    this.redrawProtractor();
    this.redrawBeams();
  }

  private createClueLabels(): void {
    if (!this.chamber.clues) return;
    for (const clue of this.chamber.clues) {
      const m = this.mirrors.find((item) => item.config.id === clue.mirrorId);
      if (!m) continue;

      // Known sector label
      const knownMidDeg = normDeg(
        clue.startDeg + clue.arcSign * (clue.unknownDeg + clue.knownDeg * 0.5)
      );
      const kDir = dirFromDeg(knownMidDeg);
      const knownTxt = this.add
        .text(m.x + kDir.x * 116, m.y + kDir.y * 116, `${clue.knownDeg}°`, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '16px',
          color: '#7ee8fa',
          stroke: '#160e07',
          strokeThickness: 4,
        })
        .setOrigin(0.5)
        .setDepth(27);

      // Equation plaque below/above vertex
      const eqTxt = this.add
        .text(m.x, m.y + 114, clue.equationLabel, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '18px',
          color: '#ffe69a',
          backgroundColor: 'rgba(26, 16, 8, 0.85)',
          padding: { x: 10, y: 4 },
        })
        .setOrigin(0.5)
        .setDepth(27);

      this.clueLabels.push(knownTxt, eqTxt);
    }
  }

  private getSelectedMirror(): RuntimeMirror | null {
    if (!this.selectedMirrorId) return null;
    return this.mirrors.find((m) => m.config.id === this.selectedMirrorId) || null;
  }

  private selectMirror(id: string): void {
    this.selectedMirrorId = id;
    const m = this.getSelectedMirror();
    if (m) {
      this.ui.updateAngleReadout(m.angleDeg);
    }
    this.redrawProtractor();
  }

  private cycleMirror(): void {
    if (this.mirrors.length <= 1) return;
    const curIdx = this.mirrors.findIndex((m) => m.config.id === this.selectedMirrorId);
    const next = this.mirrors[(curIdx + 1) % this.mirrors.length];
    this.selectMirror(next.config.id);
    this.playSfxSafe('ui_click', 0.55);
  }

  public setMirrorAngle(mirrorId: string, angleDeg: number): void {
    const m = this.mirrors.find((item) => item.config.id === mirrorId);
    if (!m) return;
    const clamped = Phaser.Math.Clamp(Math.round(angleDeg), 10, 170);
    if (clamped !== m.angleDeg) {
      m.angleDeg = clamped;
      this.syncMirrorSpriteTransform(m);
      this.playSfxSafe('brass_tick', 0.45, 0.08);
      if (this.selectedMirrorId === m.config.id) {
        this.ui.updateAngleReadout(m.angleDeg);
      }
      // Clear stale fizzled beam when player adjusts mirror
      if (!this.chamberCleared) {
        this.activeTrace = null;
        this.beamPersistent = false;
      }
      this.redrawProtractor();
    }
  }

  private stepSelectedAngle(delta: number): void {
    if (this.screenMode !== 'playing' || this.chamberCleared) return;
    this.unlockAndPlayBgm();
    const m = this.getSelectedMirror();
    if (!m) return;
    this.setMirrorAngle(m.config.id, m.angleDeg + delta);
  }

  private updateMirrorFromPointer(mirror: RuntimeMirror, wx: number, wy: number): void {
    const dx = wx - mirror.x;
    const dy = wy - mirror.y;
    if (Math.hypot(dx, dy) < 12) return;
    const ptrDeg = normDeg(Math.atan2(dy, dx) * RAD2DEG);
    // Compute signed sweep from refBaseDeg in arcSign direction
    let diff = normDeg((ptrDeg - mirror.config.refBaseDeg) * mirror.config.arcSign);
    if (diff > 180) {
      // Snap cleanly to nearest endpoint (10° or 170°)
      diff = diff > 270 ? 10 : 170;
    }
    this.setMirrorAngle(mirror.config.id, diff);
  }

  private syncMirrorSpriteTransform(mirror: RuntimeMirror): void {
    const spr = this.mirrorSprites.get(mirror.config.id);
    if (!spr) return;
    spr.setPosition(mirror.x, mirror.y);
    const normalDeg = getMirrorNormalDeg(mirror);
    // Mirror sprite has its reflective glass edge facing UP (-90°), so add +90°
    spr.setRotation((normalDeg + 90) * DEG2RAD);
  }

  public fireBeam(): void {
    if (this.screenMode !== 'playing') return;
    this.unlockAndPlayBgm();
    this.playSfxSafe('beam_fire', 0.72);

    const trace = traceSunbeams(this.chamber, this.mirrors, this.clouds);
    this.activeTrace = trace;
    this.beamProgress = 0.05;
    this.beamFadeTimer = 2.4;

    const allHit = this.chamber.receivers.every((r) => trace.hitReceiverIds.includes(r.id));

    if (allHit) {
      this.beamPersistent = true;
      this.chamberCleared = true;
      this.completedChambers.add(this.chamberIndex);
      this.score = this.completedChambers.size * 100;
      saveState<SaveData>('observatory_progress', {
        completedChambers: Array.from(this.completedChambers),
        lastChamber: this.chamberIndex,
      });

      this.playSfxSafe('crystal_hit', 0.8);
      this.time.delayedCall(260, () => {
        this.playSfxSafe('chamber_win', 0.78);
      });

      for (const rec of this.chamber.receivers) {
        this.spawnSparkles(rec.x, rec.y, RECEIVER_TINT[rec.requiredColor], 26);
      }

      this.ui.updateChamberInfo(this.chamber, this.completedChambers);
      this.time.delayedCall(650, () => {
        if (this.chamberCleared && this.screenMode === 'playing') {
          this.ui.showWinModal(this.chamber, this.chamberIndex === CHAMBERS.length - 1);
        }
      });
    } else {
      this.beamPersistent = false;
      this.time.delayedCall(320, () => {
        if (!this.chamberCleared) {
          this.playSfxSafe('beam_fizzle', 0.6);
        }
      });

      // Spawn soft fizzle sparkles at non-receiver endpoints
      for (const seg of trace.segments) {
        if (seg.endReason === 'wall' || seg.endReason === 'bounds' || seg.endReason === 'cloud' || seg.endReason === 'backface') {
          this.spawnSparkles(seg.x2, seg.y2, BEAM_HEX[seg.color].core, 10);
        } else if (seg.endReason === 'receiver') {
          this.spawnSparkles(seg.x2, seg.y2, 0xffe47a, 14);
        }
      }

      // Friendly educational feedback
      if (trace.blockedByCloud) {
        this.ui.showHint('Blocked by a drifting cloud bank! Wait a moment for clear skies, then fire again.');
      } else if (trace.wrongColorHits.length > 0) {
        const w = trace.wrongColorHits[0];
        this.ui.showHint(`That crystal needs ${w.want} light! Route the beam through the ${w.want} stained glass first.`);
      } else if (trace.hitReceiverIds.length > 0) {
        this.ui.showHint('One crystal lit! Adjust the prism angle so both rainbow rays hit their receivers.');
      } else {
        this.ui.showHint(this.chamber.hintText);
      }
    }
  }

  private spawnSparkles(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const ang = Math.random() * Math.PI * 2;
      const spd = 35 + Math.random() * 120;
      const maxLife = 0.45 + Math.random() * 0.55;
      this.sparkles.push({
        x,
        y,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: maxLife,
        maxLife,
        color,
        size: 2.5 + Math.random() * 3.5,
      });
    }
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.simTime += dt;

    // Pulse emitter lens glow
    if (this.emitterGlow) {
      const s = 1 + Math.sin(this.simTime * 4) * 0.14;
      this.emitterGlow.setScale(s);
    }

    this.updateMovingElements(dt);

    // Animate beam extension and gentle fizzle fade
    if (this.activeTrace) {
      if (this.beamProgress < 1) {
        this.beamProgress = Math.min(1, this.beamProgress + dt * 3.6);
      }
      if (!this.beamPersistent) {
        this.beamFadeTimer -= dt;
        if (this.beamFadeTimer <= 0) {
          this.activeTrace = null;
        }
      }
    }

    // Update sparkles
    for (let i = this.sparkles.length - 1; i >= 0; i--) {
      const p = this.sparkles[i];
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vx *= 0.94;
      p.vy *= 0.94;
      p.life -= dt;
      if (p.life <= 0) {
        this.sparkles.splice(i, 1);
      }
    }

    this.redrawStaticOverlays();
    this.redrawProtractor();
    this.redrawBeams();
    this.redrawSparkles();
  }

  private updateMovingElements(dt: number): void {
    // 1. Update drifting clouds
    for (const c of this.clouds) {
      const t = 0.5 + 0.5 * Math.sin(this.simTime * c.config.speed * Math.PI * 2 + c.config.phase * Math.PI * 2);
      c.x = Phaser.Math.Linear(c.config.x1, c.config.x2, t);
      c.y = Phaser.Math.Linear(c.config.y1, c.config.y2, t);
      const spr = this.cloudSprites.get(c.config.id);
      if (spr) spr.setPosition(c.x, c.y);
    }

    // 2. Update rotating pillar gears (pause gently while player drags a mirror mounted on that gear)
    for (const g of this.gears) {
      const draggingMounted =
        this.draggingMirrorId !== null &&
        this.mirrors.some((m) => m.config.id === this.draggingMirrorId && m.config.gearId === g.config.id);

      if (!draggingMounted && !this.chamberCleared) {
        g.angleRad = g.config.centerAngleRad + Math.sin(this.simTime * g.config.speed + g.config.phase) * g.config.swingRad;
      }

      const spr = this.gearSprites.get(g.config.id);
      if (spr) spr.setRotation(g.angleRad);

      // Move any mirror mounted on this gear
      for (const m of this.mirrors) {
        if (m.config.gearId === g.config.id) {
          const ang = g.angleRad + (m.config.gearAngleOffset || 0);
          m.x = g.config.cx + Math.cos(ang) * g.config.mountRadius;
          m.y = g.config.cy + Math.sin(ang) * g.config.mountRadius;
          this.syncMirrorSpriteTransform(m);
        }
      }
    }

    // Receiver pulse when energized
    for (const rec of this.chamber.receivers) {
      const halo = this.receiverHalos.get(rec.id);
      const hit = this.activeTrace?.hitReceiverIds.includes(rec.id) ?? false;
      if (halo) {
        const pulse = hit ? 1.25 + Math.sin(this.simTime * 8) * 0.12 : 1 + Math.sin(this.simTime * 2.5) * 0.05;
        halo.setScale(pulse);
        halo.setFillStyle(RECEIVER_TINT[rec.requiredColor], hit ? 0.55 : 0.2);
      }
    }
    void dt;
  }

  private redrawStaticOverlays(): void {
    // 1. Additive Angle Clues carved into chamber floor
    this.clueGraphics.clear();
    if (this.chamber.clues) {
      for (const clue of this.chamber.clues) {
        const m = this.mirrors.find((item) => item.config.id === clue.mirrorId);
        if (!m) continue;

        const r = 132;
        const startRad = clue.startDeg * DEG2RAD;
        const splitRad = (clue.startDeg + clue.arcSign * clue.unknownDeg) * DEG2RAD;
        const endRad = (clue.startDeg + clue.arcSign * clue.totalDeg) * DEG2RAD;
        const anticlockwise = clue.arcSign < 0;

        // Draw known sector wedge (teal)
        this.clueGraphics.fillStyle(0x3ed6c2, 0.16);
        this.clueGraphics.beginPath();
        this.clueGraphics.moveTo(m.x, m.y);
        this.clueGraphics.arc(m.x, m.y, r, splitRad, endRad, anticlockwise);
        this.clueGraphics.closePath();
        this.clueGraphics.fillPath();

        // Outer reference boundary rays
        this.clueGraphics.lineStyle(2.5, 0xffe49e, 0.7);
        const sDir = dirFromDeg(clue.startDeg);
        const eDir = dirFromDeg(clue.startDeg + clue.arcSign * clue.totalDeg);
        const kDir = dirFromDeg(clue.startDeg + clue.arcSign * clue.unknownDeg);
        this.clueGraphics.lineBetween(m.x, m.y, m.x + sDir.x * (r + 16), m.y + sDir.y * (r + 16));
        this.clueGraphics.lineBetween(m.x, m.y, m.x + eDir.x * (r + 16), m.y + eDir.y * (r + 16));

        // Dashed divider ray for known sector
        this.clueGraphics.lineStyle(2, 0x7ee8fa, 0.85);
        this.clueGraphics.lineBetween(m.x, m.y, m.x + kDir.x * (r + 8), m.y + kDir.y * (r + 8));

        // 90° square-corner symbol or 180° arc rim
        if (clue.totalDeg === 90) {
          const sq = 24;
          const p1x = m.x + sDir.x * sq;
          const p1y = m.y + sDir.y * sq;
          const p2x = p1x + eDir.x * sq;
          const p2y = p1y + eDir.y * sq;
          const p3x = m.x + eDir.x * sq;
          const p3y = m.y + eDir.y * sq;
          this.clueGraphics.lineStyle(2.5, 0x38d39f, 0.9);
          this.clueGraphics.lineBetween(p1x, p1y, p2x, p2y);
          this.clueGraphics.lineBetween(p2x, p2y, p3x, p3y);
        } else {
          this.clueGraphics.lineStyle(2, 0xffe49e, 0.55);
          this.clueGraphics.beginPath();
          this.clueGraphics.arc(m.x, m.y, r + 6, startRad, endRad, anticlockwise);
          this.clueGraphics.strokePath();
        }
      }
    }

    // 2. Stained Glass Frequency Filter Panels
    this.glassGraphics.clear();
    if (this.chamber.stainedGlass) {
      for (const sg of this.chamber.stainedGlass) {
        const pal = BEAM_HEX[sg.color];
        // Outer glow
        this.glassGraphics.lineStyle(18, pal.outer, 0.28);
        this.glassGraphics.lineBetween(sg.x1, sg.y1, sg.x2, sg.y2);
        // Glass pane body
        this.glassGraphics.lineStyle(8, pal.core, 0.85);
        this.glassGraphics.lineBetween(sg.x1, sg.y1, sg.x2, sg.y2);
        // Inner specular highlight
        this.glassGraphics.lineStyle(2, pal.inner, 0.9);
        this.glassGraphics.lineBetween(sg.x1, sg.y1, sg.x2, sg.y2);
        // Brass end-posts
        this.glassGraphics.fillStyle(0xd8a344, 1);
        this.glassGraphics.fillCircle(sg.x1, sg.y1, 8);
        this.glassGraphics.fillCircle(sg.x2, sg.y2, 8);
        this.glassGraphics.lineStyle(2, 0xffe9a8, 0.9);
        this.glassGraphics.strokeCircle(sg.x1, sg.y1, 8);
        this.glassGraphics.strokeCircle(sg.x2, sg.y2, 8);
      }
    }
  }

  private redrawProtractor(): void {
    this.protractorGraphics.clear();

    const m = this.screenMode === 'playing' ? this.getSelectedMirror() : null;
    if (!m) {
      for (const lbl of this.protractorLabels) lbl.setVisible(false);
      return;
    }

    const cx = m.x;
    const cy = m.y;
    const R = 96;
    const baseDeg = m.config.refBaseDeg;
    const sign = m.config.arcSign;
    const angle = m.angleDeg;
    const cls = classifyAngle(angle);

    const arcColor =
      cls === 'right' ? 0x38d39f : cls === 'obtuse' ? 0xc084fc : 0xf5a623;

    // 1. Translucent circular glass disc
    this.protractorGraphics.fillStyle(0x160f09, 0.34);
    this.protractorGraphics.fillCircle(cx, cy, R);

    // 2. Shaded measured angle wedge from 0° baseline to outgoing ray
    const startRad = baseDeg * DEG2RAD;
    const endRad = (baseDeg + sign * angle) * DEG2RAD;
    this.protractorGraphics.fillStyle(arcColor, 0.28);
    this.protractorGraphics.beginPath();
    this.protractorGraphics.moveTo(cx, cy);
    this.protractorGraphics.arc(cx, cy, R - 4, startRad, endRad, sign < 0);
    this.protractorGraphics.closePath();
    this.protractorGraphics.fillPath();

    // 3. Outer & inner etched brass rings
    this.protractorGraphics.lineStyle(2.5, 0xf4c864, 0.88);
    this.protractorGraphics.strokeCircle(cx, cy, R);
    this.protractorGraphics.lineStyle(1, 0xffe49e, 0.38);
    this.protractorGraphics.strokeCircle(cx, cy, R - 18);

    // 4. Degree tick marks (0°..180° along active semicircle)
    for (let deg = 0; deg <= 180; deg += 5) {
      const worldDeg = baseDeg + sign * deg;
      const dir = dirFromDeg(worldDeg);
      const isMajor = deg % 30 === 0;
      const isMed = deg % 15 === 0;
      const innerR = isMajor ? R - 16 : isMed ? R - 11 : R - 6;
      this.protractorGraphics.lineStyle(isMajor ? 2 : 1, isMajor ? 0xffe9a8 : 0xe0be7a, isMajor ? 0.95 : 0.65);
      this.protractorGraphics.lineBetween(cx + dir.x * innerR, cy + dir.y * innerR, cx + dir.x * R, cy + dir.y * R);
    }

    // 5. Position numbered degree labels (0°, 30°, 60°, 90°, 120°, 150°, 180°)
    for (let i = 0; i <= 6; i++) {
      const deg = i * 30;
      const worldDeg = baseDeg + sign * deg;
      const dir = dirFromDeg(worldDeg);
      const lbl = this.protractorLabels[i];
      lbl.setPosition(cx + dir.x * (R - 27), cy + dir.y * (R - 27));
      lbl.setVisible(true);
    }

    // 6. Baseline ray (0° reference)
    const baseDir = dirFromDeg(baseDeg);
    this.protractorGraphics.lineStyle(2, 0xffe9a8, 0.7);
    this.protractorGraphics.lineBetween(cx, cy, cx + baseDir.x * R, cy + baseDir.y * R);

    // 7. Outgoing aim ray stub + draggable golden orb handle
    const outDeg = getMirrorOutgoingDeg(m);
    const outDir = dirFromDeg(outDeg);
    this.protractorGraphics.lineStyle(3, arcColor, 0.95);
    this.protractorGraphics.lineBetween(cx, cy, cx + outDir.x * (R + 18), cy + outDir.y * (R + 18));

    // Short dotted preview guide beyond protractor
    this.protractorGraphics.fillStyle(arcColor, 0.75);
    for (let d = R + 28; d <= R + 76; d += 12) {
      this.protractorGraphics.fillCircle(cx + outDir.x * d, cy + outDir.y * d, 2.2);
    }

    // Secondary prism split preview stub
    if (m.config.isPrism && m.config.splitOffsetDeg) {
      const splitDir = dirFromDeg(normDeg(outDeg + m.config.splitOffsetDeg));
      this.protractorGraphics.lineStyle(2.5, 0x6ee7ff, 0.85);
      this.protractorGraphics.lineBetween(cx, cy, cx + splitDir.x * (R + 10), cy + splitDir.y * (R + 10));
      this.protractorGraphics.fillStyle(0x6ee7ff, 0.7);
      for (let d = R + 20; d <= R + 60; d += 12) {
        this.protractorGraphics.fillCircle(cx + splitDir.x * d, cy + splitDir.y * d, 2);
      }
    }

    // Right-angle square marker when exactly 90°
    if (cls === 'right') {
      const sq = 18;
      const p1x = cx + baseDir.x * sq;
      const p1y = cy + baseDir.y * sq;
      const p2x = p1x + outDir.x * sq;
      const p2y = p1y + outDir.y * sq;
      const p3x = cx + outDir.x * sq;
      const p3y = cy + outDir.y * sq;
      this.protractorGraphics.lineStyle(2.5, 0x38d39f, 1);
      this.protractorGraphics.lineBetween(p1x, p1y, p2x, p2y);
      this.protractorGraphics.lineBetween(p2x, p2y, p3x, p3y);
    }

    // Draggable golden sun-orb handle on rim
    const hx = cx + outDir.x * R;
    const hy = cy + outDir.y * R;
    this.protractorGraphics.fillStyle(0x1f1309, 0.9);
    this.protractorGraphics.fillCircle(hx, hy, 12);
    this.protractorGraphics.fillStyle(0xffde70, 1);
    this.protractorGraphics.fillCircle(hx, hy, 8.5);
    this.protractorGraphics.lineStyle(2, 0xffffff, 0.95);
    this.protractorGraphics.strokeCircle(hx, hy, 11);
  }

  private redrawBeams(): void {
    this.beamGraphics.clear();
    if (!this.activeTrace || this.activeTrace.segments.length === 0) return;

    const fadeAlpha = this.beamPersistent ? 1 : Phaser.Math.Clamp(this.beamFadeTimer / 0.6, 0, 1);
    const segs = this.activeTrace.segments;
    const totalLen = segs.reduce((acc, s) => acc + Math.hypot(s.x2 - s.x1, s.y2 - s.y1), 0);
    let remaining = totalLen * this.beamProgress;

    for (let i = 0; i < segs.length; i++) {
      const seg = segs[i];
      const len = Math.hypot(seg.x2 - seg.x1, seg.y2 - seg.y1);
      if (remaining <= 0) break;

      const frac = Math.min(1, remaining / Math.max(1, len));
      remaining -= len;
      const ex = Phaser.Math.Linear(seg.x1, seg.x2, frac);
      const ey = Phaser.Math.Linear(seg.y1, seg.y2, frac);

      const pal = BEAM_HEX[seg.color];
      const shimmer = 0.88 + Math.sin(this.simTime * 14 + i) * 0.12;

      // Outer atmospheric glow
      this.beamGraphics.lineStyle(18, pal.outer, 0.24 * fadeAlpha * shimmer);
      this.beamGraphics.lineBetween(seg.x1, seg.y1, ex, ey);

      // Subtle prismatic rainbow aura on gold beams
      if (seg.color === 'gold') {
        this.beamGraphics.lineStyle(11, 0x3ed6c2, 0.15 * fadeAlpha);
        this.beamGraphics.lineBetween(seg.x1, seg.y1, ex, ey);
      }

      // Vivid colored core
      this.beamGraphics.lineStyle(7, pal.core, 0.9 * fadeAlpha);
      this.beamGraphics.lineBetween(seg.x1, seg.y1, ex, ey);

      // White-hot inner filament
      this.beamGraphics.lineStyle(2.5, pal.inner, 0.98 * fadeAlpha);
      this.beamGraphics.lineBetween(seg.x1, seg.y1, ex, ey);

      // Bright impact flare at reflection/receiver vertex
      if (frac >= 0.99) {
        this.beamGraphics.fillStyle(pal.core, 0.75 * fadeAlpha);
        this.beamGraphics.fillCircle(ex, ey, seg.endReason === 'receiver' ? 14 : 7);
        this.beamGraphics.fillStyle(0xffffff, 0.9 * fadeAlpha);
        this.beamGraphics.fillCircle(ex, ey, seg.endReason === 'receiver' ? 7 : 3.5);
      }
    }
  }

  private redrawSparkles(): void {
    this.sparklesGraphics.clear();
    for (const p of this.sparkles) {
      const alpha = Phaser.Math.Clamp(p.life / p.maxLife, 0, 1);
      this.sparklesGraphics.fillStyle(p.color, alpha);
      this.sparklesGraphics.fillCircle(p.x, p.y, p.size * alpha);
    }
  }

  private getSnapshot(): GameStateSnapshot {
    const sel = this.getSelectedMirror();
    return {
      screen: this.screenMode,
      score: this.score,
      lives: 3,
      chamberIndex: this.chamberIndex,
      chamberName: this.chamber?.name ?? '',
      selectedMirrorId: this.selectedMirrorId,
      selectedAngleDeg: sel ? sel.angleDeg : 0,
      selectedAngleClass: sel ? classifyAngle(sel.angleDeg) : 'acute',
      completedChambers: Array.from(this.completedChambers),
      beamFired: this.activeTrace !== null,
      player: sel ? { x: sel.x, y: sel.y } : { x: WORLD_W / 2, y: WORLD_H / 2 },
    };
  }

  private exposeWindowHandle(): void {
    const scene = this;
    window.game = {
      get state() {
        return scene.getSnapshot();
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause() {
        scene.scene.pause();
      },
      resume() {
        scene.scene.resume();
      },
      startGame() {
        scene.startGame();
      },
      loadChamber(index: number) {
        scene.loadChamber(index);
      },
      setMirrorAngle(mirrorId: string, angleDeg: number) {
        scene.setMirrorAngle(mirrorId, angleDeg);
      },
      fireBeam() {
        scene.fireBeam();
      },
    };
  }
}
