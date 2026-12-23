import Phaser from 'phaser';
import type { GameScreen, LevelDef, RoundPhase, SaveData } from '../types';
import { BALANCE_POLES, CAMPAIGN_LEVELS, getLevelDef, getPoleById } from '../data/levels';
import { GameAudio } from '../systems/audio';
import { bindAutoSave, DEFAULT_SAVE, loadProgress, saveProgress } from '../systems/storage';
import { HudController } from '../ui/HudController';

interface StarPoint {
  nx: number;
  ny: number;
  radius: number;
  phase: number;
  speed: number;
}

interface ConfettiPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: number;
  size: number;
  rot: number;
  vrot: number;
  life: number;
  maxLife: number;
}

interface SparkPiece {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: number;
  radius: number;
  life: number;
  maxLife: number;
}

export class TightropeScene extends Phaser.Scene {
  private audio!: GameAudio;
  private hud!: HudController;

  // Persistent save & run state
  private saveData: SaveData = { ...DEFAULT_SAVE, unlockedPoles: ['golden'] };
  private unsubAutoSave: (() => void) | null = null;
  private screen: GameScreen = 'title';
  private levelIndex = 0;
  private levelDef: LevelDef = getLevelDef(0);
  private score = 0;
  private streak = 0;
  private partitionsPerWhole = 1;
  private pegTick = 0;
  private phase: RoundPhase = 'setup';
  private phaseTimer = 0;
  private lastFeedback = '';
  private pendingUnlockPoleId: string | null = null;

  // Layout geometry (computed on resize)
  private viewW = 1280;
  private viewH = 720;
  private wireY = 410;
  private wireLeftX = 210;
  private wireRightX = 1070;
  private wireSpan = 860;
  private acrobatBaseScale = 0.42;

  // Rope physics & acrobat motion
  private elapsed = 0;
  private acrobatNormX = -0.06; // 0 = wireLeftX, 1 = wireRightX
  private acrobatYOffset = 0;
  private acrobatRot = 0;
  private sagAmount = 0;
  private sagTargetX = 0.5;
  private sagVelocity = 0;
  private bounceStartX = 0;
  private bounceStartY = 0;
  private spotlightAlpha = 0;
  private spotlightX = 640;
  private pegHammerDip = 0;
  private pegPassedSpotlight = false;
  private isDraggingPeg = false;

  // Display objects
  private bgImage!: Phaser.GameObjects.Image;
  private starGfx!: Phaser.GameObjects.Graphics;
  private spotlightGfx!: Phaser.GameObjects.Graphics;
  private leftTower!: Phaser.GameObjects.Image;
  private rightTower!: Phaser.GameObjects.Image;
  private wireGfx!: Phaser.GameObjects.Graphics;
  private poleAuraGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private postSprites: Phaser.GameObjects.Image[] = [];
  private postLabels: Phaser.GameObjects.Text[] = [];
  private tickLabels: Phaser.GameObjects.Text[] = [];
  private pegSprite!: Phaser.GameObjects.Image;
  private pegLabel!: Phaser.GameObjects.Text;
  private acrobat!: Phaser.GameObjects.Sprite;

  // Procedural ambient/VFX pools
  private stars: StarPoint[] = [];
  private confetti: ConfettiPiece[] = [];
  private sparks: SparkPiece[] = [];

  // Keyboard listener cleanup
  private keyHandler: ((e: KeyboardEvent) => void) | null = null;
  private resizeHandler: ((size: Phaser.Structs.Size) => void) | null = null;
  private isPaused = false;

  constructor() {
    super({ key: 'TightropeScene' });
  }

  public preload(): void {
    this.load.image('canyon_sky', 'assets/backgrounds/canyon_sky.png');
    this.load.image('platform_tower', 'assets/sprites/platform_tower.png');
    this.load.image('safety_peg', 'assets/sprites/safety_peg.png');
    this.load.image('number_post', 'assets/sprites/number_post.png');
    this.load.image('acrobat_idle', 'assets/sprites/acrobat.png');

    this.load.spritesheet('acrobat_walk', 'assets/sprites/acrobat_walk_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('acrobat_celebrate', 'assets/sprites/acrobat_celebrate_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
    this.load.spritesheet('acrobat_wobble', 'assets/sprites/acrobat_wobble_8x4.png', {
      frameWidth: 512,
      frameHeight: 512,
    });
  }

  public create(): void {
    // Reset per-run state cleanly
    this.screen = 'title';
    this.levelIndex = 0;
    this.levelDef = getLevelDef(0);
    this.score = 0;
    this.streak = 0;
    this.partitionsPerWhole = 1;
    this.pegTick = 0;
    this.phase = 'setup';
    this.phaseTimer = 0;
    this.pendingUnlockPoleId = null;
    this.confetti = [];
    this.sparks = [];
    this.isDraggingPeg = false;

    this.audio = new GameAudio();
    void this.audio.preload();

    this.createAnimations();
    this.createStars();
    this.createDisplayObjects();
    this.setupHud();
    this.setupInput();

    // Initial responsive layout
    this.layoutScene(this.scale.width, this.scale.height);

    // Subscribe to scale resize
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutScene(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    // Hydrate saved progress asynchronously
    void loadProgress().then((loaded) => {
      this.saveData = loaded;
      this.syncHud();
    });

    this.unsubAutoSave = bindAutoSave(() => this.saveData);

    // Register window.game debug/playtest handle
    this.registerGameHandle();

    // Cleanup on shutdown
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = null;
      }
      if (this.keyHandler) {
        window.removeEventListener('keydown', this.keyHandler);
        this.keyHandler = null;
      }
      if (this.unsubAutoSave) {
        this.unsubAutoSave();
        this.unsubAutoSave = null;
      }
    });

    this.hud.showTitle();
    this.syncHud();
  }

  private createAnimations(): void {
    if (!this.anims.exists('walk')) {
      this.anims.create({
        key: 'walk',
        frames: this.anims.generateFrameNumbers('acrobat_walk', { start: 6, end: 21 }),
        frameRate: 12,
        repeat: -1,
      });
    }
    if (!this.anims.exists('celebrate')) {
      this.anims.create({
        key: 'celebrate',
        frames: this.anims.generateFrameNumbers('acrobat_celebrate', { start: 1, end: 21 }),
        frameRate: 12,
        repeat: 0,
      });
    }
    if (!this.anims.exists('wobble')) {
      this.anims.create({
        key: 'wobble',
        frames: this.anims.generateFrameNumbers('acrobat_wobble', { start: 4, end: 17 }),
        frameRate: 13,
        repeat: -1,
      });
    }
  }

  private createStars(): void {
    this.stars = [];
    for (let i = 0; i < 42; i++) {
      this.stars.push({
        nx: ((i * 73 + 17) % 100) / 100,
        ny: ((i * 41 + 9) % 48) / 100,
        radius: 1.1 + (i % 3) * 0.7,
        phase: i * 0.9,
        speed: 1.2 + (i % 4) * 0.55,
      });
    }
  }

  private createDisplayObjects(): void {
    this.bgImage = this.add.image(0, 0, 'canyon_sky').setOrigin(0.5, 0.5).setDepth(0);
    this.starGfx = this.add.graphics().setDepth(1);
    this.spotlightGfx = this.add.graphics().setDepth(2);

    this.leftTower = this.add.image(0, 0, 'platform_tower').setOrigin(0.5, 0.36).setDepth(4);
    this.rightTower = this.add.image(0, 0, 'platform_tower').setOrigin(0.5, 0.36).setDepth(4);

    // Whole-number posts (0, 1, 2)
    this.postSprites = [];
    this.postLabels = [];
    for (let i = 0; i < 3; i++) {
      const post = this.add.image(0, 0, 'number_post').setOrigin(0.5, 0.32).setDepth(5);
      const label = this.add
        .text(0, 0, String(i), {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '26px',
          color: '#ffe89e',
          stroke: '#160b33',
          strokeThickness: 5,
        })
        .setOrigin(0.5, 0.5)
        .setDepth(6);
      this.postSprites.push(post);
      this.postLabels.push(label);
    }

    // Wire, ticks, and interval brackets
    this.wireGfx = this.add.graphics().setDepth(7);

    // Safety peg & floating fraction label
    this.pegSprite = this.add
      .image(0, 0, 'safety_peg')
      .setOrigin(0.5, 0.84)
      .setDepth(9)
      .setInteractive({ useHandCursor: true });

    this.pegLabel = this.add
      .text(0, 0, '0/1', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#fff8ea',
        backgroundColor: '#24124d',
        padding: { x: 8, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setDepth(10);

    // Pole glow aura behind/around acrobat's hands
    this.poleAuraGfx = this.add.graphics().setDepth(11);

    // Acrobat anchored at bottom-center (feet at y = 508/512)
    this.acrobat = this.add.sprite(0, 0, 'acrobat_idle').setOrigin(0.5, 0.99).setDepth(12);

    // Sparks and confetti overlay
    this.fxGfx = this.add.graphics().setDepth(15);

    // Reusable tick labels pool (up to 17 ticks for 0..16)
    this.tickLabels = [];
    for (let i = 0; i <= 16; i++) {
      const t = this.add
        .text(0, 0, '', {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '13px',
          color: '#d8cef7',
          stroke: '#140b2e',
          strokeThickness: 3,
        })
        .setOrigin(0.5, 0)
        .setDepth(8)
        .setVisible(false);
      this.tickLabels.push(t);
    }
  }

  private setupHud(): void {
    this.hud = new HudController({
      onStart: () => this.startGame(),
      onDecPart: () => this.adjustPartitions(-1),
      onIncPart: () => this.adjustPartitions(1),
      onDecPeg: () => this.adjustPeg(-1),
      onIncPeg: () => this.adjustPeg(1),
      onWalk: () => this.triggerWalk(),
      onCyclePole: () => this.cyclePole(),
      onToggleMute: () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.hud.updateMute(muted);
      },
      onModalContinue: () => this.handleModalContinue(),
    });
    this.hud.updateMute(this.audio.isMuted());
  }

  private setupInput(): void {
    // Pointer dragging & tapping on wire/peg
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      this.audio.unlockAndStartBgm();
      if (this.screen !== 'playing' || this.phase !== 'setup' || this.hud.isModalOpen()) return;

      const distY = Math.abs(pointer.y - this.wireY);
      const withinX = pointer.x >= this.wireLeftX - 36 && pointer.x <= this.wireRightX + 36;
      if (distY <= 95 && withinX) {
        this.isDraggingPeg = true;
        this.snapPegToScreenX(pointer.x);
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.isDraggingPeg || this.phase !== 'setup') return;
      this.snapPegToScreenX(pointer.x);
    });

    this.input.on('pointerup', () => {
      this.isDraggingPeg = false;
    });

    // Keyboard controls
    this.keyHandler = (e: KeyboardEvent) => {
      if (this.screen === 'title') {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.startGame();
        }
        return;
      }

      if (this.hud.isModalOpen()) {
        if (e.code === 'Space' || e.code === 'Enter') {
          e.preventDefault();
          this.handleModalContinue();
        }
        return;
      }

      if (e.code === 'KeyM') {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.hud.updateMute(muted);
        return;
      }

      if (this.phase !== 'setup') return;

      if (e.code === 'ArrowLeft' || e.code === 'KeyA') {
        e.preventDefault();
        this.adjustPeg(-1);
      } else if (e.code === 'ArrowRight' || e.code === 'KeyD') {
        e.preventDefault();
        this.adjustPeg(1);
      } else if (e.code === 'ArrowUp' || e.code === 'Equal' || e.code === 'KeyW') {
        e.preventDefault();
        this.adjustPartitions(1);
      } else if (e.code === 'ArrowDown' || e.code === 'Minus' || e.code === 'KeyS') {
        e.preventDefault();
        this.adjustPartitions(-1);
      } else if (e.code === 'Space' || e.code === 'Enter') {
        e.preventDefault();
        this.triggerWalk();
      } else if (e.code === 'KeyR') {
        e.preventDefault();
        this.setPegTick(0);
      }
    };
    window.addEventListener('keydown', this.keyHandler);
  }

  private snapPegToScreenX(screenX: number): void {
    const totalTicks = this.levelDef.maxWhole * this.partitionsPerWhole;
    const norm = Phaser.Math.Clamp((screenX - this.wireLeftX) / Math.max(1, this.wireSpan), 0, 1);
    const nearest = Math.round(norm * totalTicks);
    if (nearest !== this.pegTick) {
      this.setPegTick(nearest);
    }
  }

  public startGame(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    this.screen = 'playing';
    this.levelIndex = 0;
    this.score = 0;
    this.streak = 0;
    this.hud.showGameplay();
    this.loadLevel(0);
  }

  private loadLevel(idx: number): void {
    this.levelIndex = idx;
    this.levelDef = getLevelDef(idx);
    this.partitionsPerWhole = 1;
    this.pegTick = 0;
    this.phase = 'setup';
    this.phaseTimer = 0;
    this.sagAmount = 0;
    this.sagVelocity = 0;
    this.spotlightAlpha = 0;
    this.pegHammerDip = 0;
    this.pegPassedSpotlight = false;
    this.acrobatNormX = -0.055;
    this.acrobatYOffset = 0;
    this.acrobatRot = 0;
    this.acrobat.stop();
    this.acrobat.setTexture('acrobat_idle');
    this.lastFeedback = '';
    this.hud.hideToast();

    if (idx === 0) {
      this.hud.showToast(
        'Step 1: Set Parts per Whole to match the bottom number. Step 2: Slide the peg to the top number!',
        'info',
        5500,
      );
    } else if (this.levelDef.maxWhole === 2 && idx === 8) {
      this.hud.showToast(
        'Beyond 1! Now the wire runs from 0 to 2. Split EACH whole into equal parts!',
        'info',
        5500,
      );
    }

    this.layoutScene(this.viewW, this.viewH);
    this.syncHud();
  }

  public adjustPartitions(delta: number): void {
    if (this.screen !== 'playing' || this.phase !== 'setup') return;
    this.audio.unlockAndStartBgm();
    const next = Phaser.Math.Clamp(this.partitionsPerWhole + delta, 1, 8);
    if (next === this.partitionsPerWhole) return;
    this.setPartitions(next);
  }

  public setPartitions(n: number): void {
    const clamped = Phaser.Math.Clamp(Math.round(n), 1, 8);
    const oldTotal = this.levelDef.maxWhole * this.partitionsPerWhole;
    const oldNorm = oldTotal > 0 ? this.pegTick / oldTotal : 0;
    this.partitionsPerWhole = clamped;
    const newTotal = this.levelDef.maxWhole * this.partitionsPerWhole;
    this.pegTick = Phaser.Math.Clamp(Math.round(oldNorm * newTotal), 0, newTotal);
    this.audio.playTick(0.85 + clamped * 0.06);
    this.syncHud();
  }

  public adjustPeg(delta: number): void {
    if (this.screen !== 'playing' || this.phase !== 'setup') return;
    this.audio.unlockAndStartBgm();
    const maxTick = this.levelDef.maxWhole * this.partitionsPerWhole;
    const next = Phaser.Math.Clamp(this.pegTick + delta, 0, maxTick);
    if (next === this.pegTick) return;
    this.setPegTick(next);
  }

  public setPegTick(tick: number): void {
    const maxTick = this.levelDef.maxWhole * this.partitionsPerWhole;
    const clamped = Phaser.Math.Clamp(Math.round(tick), 0, maxTick);
    this.pegTick = clamped;
    this.audio.playPegSlide(0.9 + (clamped / Math.max(1, maxTick)) * 0.35);
    this.syncHud();
  }

  public triggerWalk(): void {
    if (this.screen !== 'playing' || this.phase !== 'setup' || this.hud.isModalOpen()) return;
    this.audio.unlockAndStartBgm();
    this.hud.hideToast();
    this.phase = 'hammering';
    this.phaseTimer = 0;
    this.pegHammerDip = 1;
    this.audio.playHammer();

    // Burst golden hammer sparks at peg
    const pegX = this.getPegScreenX();
    this.spawnSparks(pegX, this.wireY, 0xffd166, 18);
    this.cameras.main.shake(120, 0.004);
    this.syncHud();
  }

  private cyclePole(): void {
    this.audio.unlockAndStartBgm();
    this.audio.playClick();
    const unlocked = this.saveData.unlockedPoles;
    if (unlocked.length <= 1) {
      this.hud.showToast('Complete Round 3 to unlock your first Trick Balance Pole!', 'info', 3000);
      return;
    }
    const idx = unlocked.indexOf(this.saveData.equippedPoleId);
    const nextId = unlocked[(idx + 1) % unlocked.length];
    this.saveData.equippedPoleId = nextId;
    void saveProgress(this.saveData);
    const pole = getPoleById(nextId);
    this.hud.showToast(`Equipped ${pole.name}!`, 'info', 2200);
    this.syncHud();
  }

  private handleModalContinue(): void {
    this.audio.playClick();
    this.hud.hideModal();
    this.pendingUnlockPoleId = null;
    this.loadLevel(this.levelIndex + 1);
  }

  private evaluatePlacement(): { ok: boolean; feedback: string } {
    const { numerator: targetNum, denominator: targetDen } = this.levelDef;
    const parts = this.partitionsPerWhole;
    const peg = this.pegTick;

    if (parts === targetDen && peg === targetNum) {
      return {
        ok: true,
        feedback: `Bullseye! ${targetNum}/${targetDen} locked tight on the wire!`,
      };
    }

    // Check if geometrically equivalent but wrong denominator
    const isEquivalentSpot = peg * targetDen === targetNum * parts && parts !== targetDen;
    if (isEquivalentSpot) {
      return {
        ok: false,
        feedback: `Same spot as ${targetNum}/${targetDen}, but split each whole into ${targetDen} equal parts first!`,
      };
    }

    if (parts !== targetDen) {
      return {
        ok: false,
        feedback: `Each whole needs ${targetDen} equal parts (bottom number = ${targetDen}). You have ${parts}!`,
      };
    }

    return {
      ok: false,
      feedback: `Great ${targetDen} equal parts! Now slide the peg to tick ${targetNum} from 0 (yours is at ${peg}/${targetDen}).`,
    };
  }

  private getPegNormX(): number {
    const totalTicks = this.levelDef.maxWhole * this.partitionsPerWhole;
    return totalTicks > 0 ? this.pegTick / totalTicks : 0;
  }

  private getPegScreenX(): number {
    return this.wireLeftX + this.getPegNormX() * this.wireSpan;
  }

  private getWireYAtNorm(normX: number): number {
    if (this.sagAmount <= 0.001) return this.wireY;
    const clamped = Phaser.Math.Clamp(normX, 0, 1);
    // Smooth catenary-like dip peaking at sagTargetX and pinned to 0 at endpoints
    const peak = Phaser.Math.Clamp(this.sagTargetX, 0.08, 0.92);
    const t = clamped <= peak ? clamped / peak : (1 - clamped) / (1 - peak);
    const curve = Math.sin(t * Math.PI * 0.5);
    return this.wireY + this.sagAmount * curve * curve;
  }

  private layoutScene(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(240, h);

    // Background cover
    const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024);
    this.bgImage.setPosition(this.viewW * 0.5, this.viewH * 0.5).setScale(bgScale);

    const isShort = this.viewH < 460;
    this.wireY = this.viewH * (isShort ? 0.54 : 0.57);
    const sideMargin = Math.max(76, Math.min(180, this.viewW * 0.145));
    this.wireLeftX = sideMargin;
    this.wireRightX = this.viewW - sideMargin;
    this.wireSpan = Math.max(200, this.wireRightX - this.wireLeftX);

    // Platform towers flanking wire endpoints
    const towerScale = Phaser.Math.Clamp(this.viewH / 880, 0.38, 0.72);
    this.leftTower.setPosition(this.wireLeftX - 46 * towerScale, this.wireY + 6).setScale(towerScale);
    this.rightTower.setPosition(this.wireRightX + 46 * towerScale, this.wireY + 6).setScale(towerScale);

    // Whole-number posts (0, 1, and optionally 2)
    const postScale = Phaser.Math.Clamp(this.viewH / 1650, 0.2, 0.4);
    const maxW = this.levelDef.maxWhole;
    for (let i = 0; i < 3; i++) {
      const visible = i <= maxW;
      this.postSprites[i].setVisible(visible);
      this.postLabels[i].setVisible(visible);
      if (visible) {
        const px = this.wireLeftX + (i / maxW) * this.wireSpan;
        const py = this.wireY + 14;
        this.postSprites[i].setPosition(px, py).setScale(postScale);
        // Plaque center aligns cleanly inside the round medallion
        const labelY = py + 132 * postScale;
        this.postLabels[i]
          .setPosition(px, labelY)
          .setFontSize(Math.round(Math.max(16, 62 * postScale)));
      }
    }

    // Safety peg scale
    const pegScale = Phaser.Math.Clamp(this.viewH / 1800, 0.2, 0.36);
    this.pegSprite.setScale(pegScale);

    // Acrobat uniform scale (base body height is 366px inside 512x512 cell)
    const targetAcrobatHeight = Phaser.Math.Clamp(this.viewH * 0.24, 92, 168);
    this.acrobatBaseScale = targetAcrobatHeight / 366;
    this.acrobat.setScale(this.acrobatBaseScale);
  }

  public update(_time: number, delta: number): void {
    if (this.isPaused) return;
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    this.elapsed += dt;

    // Gentle idle breathing / title preview walk
    if (this.screen === 'title') {
      this.acrobatNormX = 0.5 + Math.sin(this.elapsed * 0.55) * 0.22;
      this.acrobat.setFlipX(Math.cos(this.elapsed * 0.55) < 0);
      if (this.acrobat.anims.currentAnim?.key !== 'walk') {
        this.acrobat.play('walk', true);
      }
    } else {
      this.acrobat.setFlipX(false);
      this.updateGameplayPhase(dt);
    }

    // Decay hammer dip & spotlight
    if (this.pegHammerDip > 0) {
      this.pegHammerDip = Math.max(0, this.pegHammerDip - dt * 4.5);
    }
    if (this.phase !== 'celebrating' && this.phase !== 'walking_success' && this.spotlightAlpha > 0) {
      this.spotlightAlpha = Math.max(0, this.spotlightAlpha - dt * 2.2);
    }

    this.updateParticles(dt);
    this.renderDynamicVisuals();
  }

  private updateGameplayPhase(dt: number): void {
    this.phaseTimer += dt;

    if (this.phase === 'setup') {
      this.acrobatNormX = -0.055;
      this.acrobatYOffset = 0;
      this.acrobatRot = 0;
      // Spring-damp any residual sag
      this.sagAmount = Phaser.Math.Linear(this.sagAmount, 0, Math.min(1, dt * 8));
      return;
    }

    if (this.phase === 'hammering') {
      if (this.phaseTimer >= 0.34) {
        const result = this.evaluatePlacement();
        this.lastFeedback = result.feedback;
        this.phaseTimer = 0;
        if (result.ok) {
          this.phase = 'walking_success';
          this.pegPassedSpotlight = false;
          this.acrobat.play('walk', true);
        } else {
          this.phase = 'walking_fail';
          this.acrobat.play('walk', true);
        }
        this.syncHud();
      }
      return;
    }

    if (this.phase === 'walking_success') {
      const speed = 0.42;
      this.acrobatNormX += speed * dt;
      const pegNorm = this.getPegNormX();

      if (!this.pegPassedSpotlight && this.acrobatNormX >= pegNorm) {
        this.pegPassedSpotlight = true;
        this.spotlightX = this.getPegScreenX();
        this.spotlightAlpha = 1;
        this.audio.playSpotlight();
        this.spawnSparks(this.spotlightX, this.wireY, 0x38d996, 26);
        this.hud.showToast(this.lastFeedback, 'success', 3200);
      }

      if (this.acrobatNormX >= 1.055) {
        this.acrobatNormX = 1.055;
        this.phase = 'celebrating';
        this.phaseTimer = 0;
        this.spotlightX = this.wireRightX + 20;
        this.spotlightAlpha = 1;
        this.acrobat.play('celebrate', true);
        this.audio.playCheer();
        this.spawnConfetti(this.wireRightX, this.wireY - 80, 48);

        // Award score & streak
        this.streak += 1;
        const points = 100 + Math.min(5, this.streak - 1) * 25 + (this.levelDef.maxWhole === 2 ? 50 : 0);
        this.score += points;

        // Update persistent progress & check unlocks
        this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
        this.saveData.bestStreak = Math.max(this.saveData.bestStreak, this.streak);
        this.saveData.highestLevel = Math.max(this.saveData.highestLevel, this.levelIndex + 1);

        if (
          this.levelDef.unlocksPoleId &&
          !this.saveData.unlockedPoles.includes(this.levelDef.unlocksPoleId)
        ) {
          this.saveData.unlockedPoles.push(this.levelDef.unlocksPoleId);
          this.saveData.equippedPoleId = this.levelDef.unlocksPoleId;
          this.pendingUnlockPoleId = this.levelDef.unlocksPoleId;
        }
        void saveProgress(this.saveData);
        this.syncHud();
      }
      return;
    }

    if (this.phase === 'celebrating') {
      if (this.phaseTimer >= 1.75) {
        if (this.pendingUnlockPoleId) {
          const pole = getPoleById(this.pendingUnlockPoleId);
          const isFinale = this.levelIndex === CAMPAIGN_LEVELS.length - 1;
          this.audio.playUnlock();
          this.hud.showPoleUnlockModal(pole, isFinale);
          this.pendingUnlockPoleId = null;
        } else if (!this.hud.isModalOpen()) {
          this.loadLevel(this.levelIndex + 1);
        }
      }
      return;
    }

    if (this.phase === 'walking_fail') {
      const targetFailNorm = Phaser.Math.Clamp(Math.max(0.24, this.getPegNormX()), 0.24, 0.85);
      this.acrobatNormX += 0.38 * dt;
      this.sagTargetX = Phaser.Math.Clamp(this.acrobatNormX, 0.1, 0.9);

      // Rope begins sagging noticeably as acrobat steps out
      const progress = Phaser.Math.Clamp(this.acrobatNormX / targetFailNorm, 0, 1);
      this.sagAmount = progress * 46;

      if (this.acrobatNormX >= targetFailNorm) {
        this.phase = 'bouncing';
        this.phaseTimer = 0;
        this.sagAmount = 96;
        this.sagVelocity = 0;
        this.bounceStartX = this.acrobatNormX;
        this.bounceStartY = this.getWireYAtNorm(this.acrobatNormX) - this.wireY;
        this.streak = 0;
        this.acrobat.play('wobble', true);
        this.audio.playSagBoing();
        this.cameras.main.shake(180, 0.006);
        this.hud.showToast(this.lastFeedback, 'error', 6200);
        this.syncHud();
      }
      return;
    }

    if (this.phase === 'bouncing') {
      const duration = 0.85;
      const t = Phaser.Math.Clamp(this.phaseTimer / duration, 0, 1);

      // Spring-oscillate rope back to taut
      const springForce = -this.sagAmount * 48 - this.sagVelocity * 5.2;
      this.sagVelocity += springForce * dt;
      this.sagAmount += this.sagVelocity * dt;

      // Parabolic bounce safely back to left platform
      this.acrobatNormX = Phaser.Math.Linear(this.bounceStartX, -0.055, t);
      const arcLift = Math.sin(t * Math.PI) * 110;
      const baseOffset = Phaser.Math.Linear(this.bounceStartY, 0, t);
      this.acrobatYOffset = baseOffset - arcLift;
      this.acrobatRot = Math.sin(t * Math.PI * 3) * 0.22 * (1 - t);

      if (t >= 1) {
        this.phase = 'setup';
        this.phaseTimer = 0;
        this.acrobatNormX = -0.055;
        this.acrobatYOffset = 0;
        this.acrobatRot = 0;
        this.sagAmount = 0;
        this.sagVelocity = 0;
        this.acrobat.stop();
        this.acrobat.setTexture('acrobat_idle');
        this.syncHud();
      }
    }
  }

  private spawnSparks(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + (Math.random() - 0.5) * 0.35;
      const speed = 75 + Math.random() * 170;
      this.sparks.push({
        x,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed - 40,
        color,
        radius: 2.5 + Math.random() * 3.5,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.35,
      });
    }
  }

  private spawnConfetti(x: number, y: number, count: number): void {
    const palette = [0xffd166, 0x5ce1e6, 0xff5d73, 0x38d996, 0xc77dff, 0xffffff];
    for (let i = 0; i < count; i++) {
      const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.9;
      const speed = 130 + Math.random() * 240;
      this.confetti.push({
        x: x + (Math.random() - 0.5) * 80,
        y,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        color: palette[i % palette.length],
        size: 5 + Math.random() * 5,
        rot: Math.random() * Math.PI * 2,
        vrot: (Math.random() - 0.5) * 9,
        life: 0,
        maxLife: 1.4 + Math.random() * 0.8,
      });
    }
  }

  private updateParticles(dt: number): void {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const s = this.sparks[i];
      s.life += dt;
      if (s.life >= s.maxLife) {
        this.sparks.splice(i, 1);
        continue;
      }
      s.x += s.vx * dt;
      s.y += s.vy * dt;
      s.vy += 260 * dt;
    }

    for (let i = this.confetti.length - 1; i >= 0; i--) {
      const c = this.confetti[i];
      c.life += dt;
      if (c.life >= c.maxLife) {
        this.confetti.splice(i, 1);
        continue;
      }
      c.x += c.vx * dt;
      c.y += c.vy * dt;
      c.vy += 290 * dt;
      c.vx *= 0.99;
      c.rot += c.vrot * dt;
    }
  }

  private renderDynamicVisuals(): void {
    // 1. Twinkling twilight stars
    this.starGfx.clear();
    for (const s of this.stars) {
      const alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.elapsed * s.speed + s.phase));
      this.starGfx.fillStyle(0xfff6d6, alpha);
      this.starGfx.fillCircle(s.nx * this.viewW, s.ny * this.viewH, s.radius);
    }

    // 2. Spotlight beam
    this.spotlightGfx.clear();
    if (this.spotlightAlpha > 0.01) {
      const topX = this.spotlightX - 40;
      const spread = 95;
      this.spotlightGfx.fillStyle(0xfff3b0, 0.22 * this.spotlightAlpha);
      this.spotlightGfx.fillTriangle(
        topX,
        0,
        this.spotlightX - spread,
        this.wireY + 60,
        this.spotlightX + spread,
        this.wireY + 60,
      );
      this.spotlightGfx.fillStyle(0xffffff, 0.14 * this.spotlightAlpha);
      this.spotlightGfx.fillTriangle(
        topX,
        0,
        this.spotlightX - spread * 0.45,
        this.wireY + 60,
        this.spotlightX + spread * 0.45,
        this.wireY + 60,
      );
    }

    // 3. Glowing tightrope, equal-interval arcs, and tick marks
    this.wireGfx.clear();
    const isPlaying = this.screen === 'playing';
    const totalTicks = this.levelDef.maxWhole * this.partitionsPerWhole;
    const pegNorm = this.getPegNormX();

    // Draw equal-interval hop arches below wire when playing
    if (isPlaying && this.partitionsPerWhole > 1) {
      for (let i = 0; i < totalTicks; i++) {
        const x1 = this.wireLeftX + (i / totalTicks) * this.wireSpan;
        const x2 = this.wireLeftX + ((i + 1) / totalTicks) * this.wireSpan;
        const midX = (x1 + x2) * 0.5;
        const isCounted = i < this.pegTick;
        const arcDepth = Math.min(28, (x2 - x1) * 0.28);

        this.wireGfx.lineStyle(
          isCounted ? 3.5 : 2,
          isCounted ? 0x5ce1e6 : 0x9b89d9,
          isCounted ? 0.92 : 0.42,
        );
        this.wireGfx.beginPath();
        const steps = 10;
        for (let s = 0; s <= steps; s++) {
          const u = s / steps;
          const ax = Phaser.Math.Linear(x1, x2, u);
          const ay = this.getWireYAtNorm((ax - this.wireLeftX) / this.wireSpan) + Math.sin(u * Math.PI) * arcDepth + 8;
          if (s === 0) this.wireGfx.moveTo(ax, ay);
          else this.wireGfx.lineTo(ax, ay);
        }
        this.wireGfx.strokePath();

        // Small dot at arch apex for counted hops
        if (isCounted) {
          this.wireGfx.fillStyle(0x5ce1e6, 0.95);
          this.wireGfx.fillCircle(midX, this.getWireYAtNorm((midX - this.wireLeftX) / this.wireSpan) + arcDepth + 8, 3);
        }
      }
    }

    // Draw outer glow & main glowing rope
    const segments = 48;
    const ropeGlowColor = this.phase === 'bouncing' || this.phase === 'walking_fail' ? 0xff5d73 : 0xffd166;
    this.wireGfx.lineStyle(12, ropeGlowColor, 0.22);
    this.strokeRope(segments);
    this.wireGfx.lineStyle(6, ropeGlowColor, 0.65);
    this.strokeRope(segments);
    this.wireGfx.lineStyle(2.5, 0xfff8dc, 1);
    this.strokeRope(segments);

    // Draw tick marks & optional subtle tick numerals
    for (let i = 0; i < this.tickLabels.length; i++) {
      this.tickLabels[i].setVisible(false);
    }

    if (isPlaying) {
      for (let k = 0; k <= totalTicks; k++) {
        const norm = k / totalTicks;
        const tx = this.wireLeftX + norm * this.wireSpan;
        const ty = this.getWireYAtNorm(norm);
        const isWhole = k % this.partitionsPerWhole === 0;
        const isPeg = k === this.pegTick;

        const tickHalfH = isWhole ? 16 : 11;
        this.wireGfx.lineStyle(
          isWhole ? 4 : isPeg ? 3.5 : 2.5,
          isPeg ? 0x5ce1e6 : isWhole ? 0xffd166 : 0xe9e2ff,
          1,
        );
        this.wireGfx.lineBetween(tx, ty - tickHalfH, tx, ty + tickHalfH);

        // Glowing node dot on tick
        this.wireGfx.fillStyle(isPeg ? 0x5ce1e6 : isWhole ? 0xfff3c4 : 0xc8bfe8, 1);
        this.wireGfx.fillCircle(tx, ty, isWhole ? 5 : isPeg ? 5.5 : 3.5);

        // Show subtle fraction tick labels if not too crowded
        if (!isWhole && k < this.tickLabels.length && totalTicks <= 12) {
          this.tickLabels[k]
            .setText(`${k}/${this.partitionsPerWhole}`)
            .setPosition(tx, ty + 20)
            .setVisible(true);
        }
      }
    }

    // 4. Safety peg position & label
    const pegVisible = isPlaying;
    this.pegSprite.setVisible(pegVisible);
    this.pegLabel.setVisible(pegVisible);
    if (pegVisible) {
      const pegX = this.wireLeftX + pegNorm * this.wireSpan;
      const pegY = this.getWireYAtNorm(pegNorm) + this.pegHammerDip * 8;
      this.pegSprite.setPosition(pegX, pegY + 6);
      this.pegLabel
        .setText(`${this.pegTick}/${this.partitionsPerWhole}`)
        .setPosition(pegX, pegY - this.pegSprite.displayHeight * 0.92);

      // Subtle emerald tint when locked successfully
      if (this.phase === 'walking_success' && this.pegPassedSpotlight) {
        this.pegSprite.setTint(0x80ffdb);
      } else if (this.phase === 'bouncing') {
        this.pegSprite.setTint(0xff8fa3);
      } else {
        this.pegSprite.clearTint();
      }
    }

    // 5. Acrobat position & equipped trick balance pole glow
    const acroX = this.wireLeftX + this.acrobatNormX * this.wireSpan;
    const acroBaseY =
      this.acrobatNormX < 0 || this.acrobatNormX > 1
        ? this.wireY
        : this.getWireYAtNorm(this.acrobatNormX);
    const acroY = acroBaseY + this.acrobatYOffset;
    this.acrobat.setPosition(acroX, acroY).setRotation(this.acrobatRot);

    // Draw equipped Trick Balance Pole magical aura (no duplicate bar over the sprite's drawn pole)
    const pole = getPoleById(this.saveData.equippedPoleId);
    this.poleAuraGfx.clear();
    const pulse = 0.7 + 0.3 * Math.sin(this.elapsed * 5.5);
    if (pole.id !== 'golden') {
      const auraY = acroY - this.acrobat.displayHeight * 0.45;
      this.poleAuraGfx.fillStyle(pole.glowColor, 0.14 * pulse);
      this.poleAuraGfx.fillCircle(acroX, auraY, this.acrobat.displayWidth * 0.36);
      this.poleAuraGfx.lineStyle(2, pole.primaryColor, 0.35 * pulse);
      this.poleAuraGfx.strokeCircle(acroX, auraY, this.acrobat.displayWidth * (0.28 + 0.04 * pulse));
    }

    // 6. Sparks & confetti
    this.fxGfx.clear();
    for (const s of this.sparks) {
      const a = 1 - s.life / s.maxLife;
      this.fxGfx.fillStyle(s.color, a);
      this.fxGfx.fillCircle(s.x, s.y, s.radius * a);
    }
    for (const c of this.confetti) {
      const a = Math.min(1, (1 - c.life / c.maxLife) * 1.5);
      this.fxGfx.fillStyle(c.color, a);
      this.fxGfx.fillRect(c.x - c.size * 0.5, c.y - c.size * 0.3, c.size, c.size * 0.6);
    }
  }

  private strokeRope(segments: number): void {
    this.wireGfx.beginPath();
    for (let i = 0; i <= segments; i++) {
      const u = i / segments;
      const x = this.wireLeftX + u * this.wireSpan;
      const y = this.getWireYAtNorm(u);
      if (i === 0) this.wireGfx.moveTo(x, y);
      else this.wireGfx.lineTo(x, y);
    }
    this.wireGfx.strokePath();
  }

  private syncHud(): void {
    this.hud.updateStats(
      this.levelIndex,
      this.levelDef,
      this.score,
      this.streak,
      this.partitionsPerWhole,
      this.pegTick,
      this.phase,
    );
    const pole = getPoleById(this.saveData.equippedPoleId);
    this.hud.updatePole(pole, this.saveData.unlockedPoles.length);
  }

  private registerGameHandle(): void {
    const self = this;
    window.game = {
      get state() {
        return {
          screen: self.screen,
          score: self.score,
          streak: self.streak,
          level: self.levelIndex + 1,
          maxWhole: self.levelDef.maxWhole,
          target: {
            numerator: self.levelDef.numerator,
            denominator: self.levelDef.denominator,
          },
          partitionsPerWhole: self.partitionsPerWhole,
          pegTick: self.pegTick,
          phase: self.phase,
          equippedPole: self.saveData.equippedPoleId,
          unlockedPoles: [...self.saveData.unlockedPoles],
          lives: 3,
          player: {
            x: Math.round(self.acrobat?.x ?? 0),
            y: Math.round(self.acrobat?.y ?? 0),
          },
          lastFeedback: self.lastFeedback,
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          self.stepSimulation(dt);
        }
      },
      pause() {
        self.isPaused = true;
      },
      resume() {
        self.isPaused = false;
      },
      setPartitions(n: number) {
        self.setPartitions(n);
      },
      setPegTick(tick: number) {
        self.setPegTick(tick);
      },
      triggerWalk() {
        self.triggerWalk();
      },
      startGame() {
        self.startGame();
      },
      nextLevel() {
        self.loadLevel(self.levelIndex + 1);
      },
    };
  }
}
