import Phaser from 'phaser';
import { COLORS, generateDoveQuestion, generateRound, getTrueSymbol, HATS, HEX } from '../data/gameData';
import { ComparisonSymbol, RoundChallenge, ScreenMode } from '../types';
import { circusAudio } from '../systems/audio';
import { CircusOverlays } from '../systems/CircusOverlays';
import { SeesawRig } from '../systems/SeesawRig';
import { bindAutoSave, getSaveData, persistSaveData } from '../systems/storage';

interface WedgeButton {
  symbol: ComparisonSymbol;
  container: Phaser.GameObjects.Container;
  homeX: number;
  homeY: number;
  dragging: boolean;
}

interface ClownBall {
  sprite: Phaser.GameObjects.Image;
  vx: number;
  vy: number;
  bumpedSeesaw: boolean;
}

export class CircusScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private pennants!: Phaser.GameObjects.TileSprite;
  private ringmasterGroup!: Phaser.GameObjects.Container;
  private ringmasterSprite!: Phaser.GameObjects.Sprite;
  private ringmasterHat!: Phaser.GameObjects.Image;

  private seesaw!: SeesawRig;
  private overlays!: CircusOverlays;

  // Wedge tray (<, =, >)
  private trayGroup!: Phaser.GameObjects.Container;
  private trayBg!: Phaser.GameObjects.Graphics;
  private trayHintText!: Phaser.GameObjects.Text;
  private wedges: WedgeButton[] = [];

  // Dynamic circus stage extras
  private clownBalls: ClownBall[] = [];
  private ballTimer = 5.5;
  private doveSprite: Phaser.GameObjects.Sprite | null = null;
  private doveDir = 1;
  private doveTimer = 11;

  // Game state
  private screenMode: ScreenMode = 'title';
  private score = 0;
  private lives = 3;
  private streak = 0;
  private ticketsEarnedThisRun = 0;
  private currentRound: RoundChallenge = generateRound(1);
  private timeLeft = 18;
  private elapsed = 0;
  private roundResolving = false;
  private pausedForModal = false;
  private manualPaused = false;
  private pendingNextRoundTimer: Phaser.Time.TimerEvent | null = null;

  private floorY = 620;
  private unitScale = 1;
  private unsubscribeAutoSave: (() => void) | null = null;

  constructor() {
    super({ key: 'CircusScene' });
  }

  public init(): void {
    this.screenMode = 'title';
    this.score = 0;
    this.lives = 3;
    this.streak = 0;
    this.ticketsEarnedThisRun = 0;
    this.roundResolving = false;
    this.pausedForModal = false;
    this.manualPaused = false;
    this.clownBalls = [];
    this.doveSprite = null;
    this.wedges = [];
    this.elapsed = 0;
    this.ballTimer = 5.5;
    this.doveTimer = 10;
  }

  public create(): void {
    // 1. Background & swaying pastel pennant banners
    this.bg = this.add.image(0, 0, 'circus_tent').setOrigin(0.5, 0.5).setDepth(0);
    this.pennants = this.add.tileSprite(0, 0, 2048, 360, 'pennant_banners').setOrigin(0.5, 0).setDepth(6);

    // 2. Young Ringmaster on left stage
    this.ringmasterGroup = this.add.container(0, 0).setDepth(18);
    this.ringmasterSprite = this.add.sprite(0, 0, 'ringmaster').setOrigin(0.5, 0.92);
    this.ringmasterHat = this.add.image(0, 0, 'circus_hats', 0).setOrigin(0.5, 0.78);
    this.ringmasterGroup.add([this.ringmasterSprite, this.ringmasterHat]);

    // 3. Giant Wooden Seesaw Rig
    this.seesaw = new SeesawRig(this);
    this.seesaw.setOnAdjust((side, delta) => this.handleAdjustBears(side, delta));

    // 4. Draggable & Clickable Lock-Wedge Tray (<, =, >)
    this.createWedgeTray();

    // 5. Overlays (Title, HUD, Hat Shop, Dove Mystery, Encore)
    this.overlays = new CircusOverlays(this, {
      onStartGame: () => this.startGame(),
      onRestartGame: () => this.startGame(),
      onHatChanged: (hatId) => this.applyEquippedHat(hatId),
      onToggleMute: () => circusAudio.toggleMute(),
      onDoveAnswered: (correct, reward) => this.handleDoveResult(correct, reward),
      onModalStateChanged: (isOpen) => {
        this.pausedForModal = isOpen;
      },
    });

    // Apply saved hat
    this.applyEquippedHat(getSaveData().equippedHat);

    // Setup title live preview bears
    this.seesaw.setCounts(3, 2, false);
    this.seesaw.setCountBadgesVisible(false);
    this.seesaw.setAdjustControlsVisible(false);
    this.trayGroup.setVisible(false);
    this.overlays.showTitle();

    // Keyboard shortcuts
    this.setupKeyboard();

    // Responsive layout
    this.handleResize(this.scale.gameSize);
    this.scale.on('resize', this.handleResize, this);

    // Auto-save lifecycle
    this.unsubscribeAutoSave = bindAutoSave();

    // Global window.game handle for deterministic testing & debugging
    this.registerWindowHandle();

    // Clean shutdown
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
      this.unsubscribeAutoSave?.();
      this.unsubscribeAutoSave = null;
      this.pendingNextRoundTimer?.remove();
    });
  }

  private createWedgeTray(): void {
    this.trayGroup = this.add.container(0, 0).setDepth(38);
    this.trayBg = this.add.graphics();
    const isCoarse = typeof window !== 'undefined' && window.matchMedia?.('(pointer: coarse)').matches;
    const hintCopy = isCoarse
      ? 'Tap or drag  <  =  >  onto the fulcrum • Use + / − to balance bears!'
      : 'Click or drag  <  =  >  into the fulcrum (or press ← ↓ →) • Use + / − to adjust bears';
    this.trayHintText = this.add
      .text(0, 48, hintCopy, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '14px',
        color: HEX.cream,
        stroke: HEX.ink,
        strokeThickness: 3,
      })
      .setOrigin(0.5);

    this.trayGroup.add([this.trayBg, this.trayHintText]);

    const symbols: ComparisonSymbol[] = ['<', '=', '>'];
    const colors = [COLORS.goldBright, COLORS.mint, COLORS.goldBright];

    symbols.forEach((sym, i) => {
      const homeX = (i - 1) * 102;
      const homeY = -2;
      const c = this.add.container(homeX, homeY).setDepth(42);
      const bg = this.add.graphics();
      const drawWedge = (highlight: boolean) => {
        bg.clear();
        bg.fillStyle(COLORS.ink, 0.38);
        bg.fillRoundedRect(-36, -30, 72, 68, 16);
        bg.fillStyle(colors[i], 1);
        bg.fillRoundedRect(-36, -34, 72, 68, 16);
        bg.lineStyle(4, highlight ? COLORS.crimson : COLORS.ink, 1);
        bg.strokeRoundedRect(-36, -34, 72, 68, 16);
      };
      drawWedge(false);

      const txt = this.add
        .text(0, -1, sym, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: '42px',
          color: HEX.ink,
        })
        .setOrigin(0.5);

      c.add([bg, txt]);
      c.setSize(76, 72);
      c.setInteractive({ useHandCursor: true, draggable: true });

      const wb: WedgeButton = { symbol: sym, container: c, homeX, homeY, dragging: false };
      this.wedges.push(wb);
      this.trayGroup.add(c);

      let downX = 0;
      let downY = 0;

      c.on('pointerover', () => drawWedge(true));
      c.on('pointerout', () => {
        if (!wb.dragging) drawWedge(false);
      });

      c.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
        circusAudio.unlockAndStartBgm();
        downX = pointer.x;
        downY = pointer.y;
      });

      c.on('dragstart', () => {
        if (this.screenMode !== 'playing' || this.roundResolving || this.pausedForModal) return;
        wb.dragging = true;
        c.setDepth(48);
        drawWedge(true);
      });

      c.on('drag', (_pointer: Phaser.Input.Pointer, dragX: number, dragY: number) => {
        if (!wb.dragging) return;
        c.setPosition(dragX, dragY);
        const worldPos = this.trayGroup.getWorldTransformMatrix().transformPoint(dragX, dragY);
        const fulcrum = this.seesaw.getFulcrumPoint();
        const dist = Phaser.Math.Distance.Between(worldPos.x, worldPos.y, fulcrum.x, fulcrum.y);
        this.seesaw.setKeyholeHighlight(dist < 115 * this.unitScale);
      });

      c.on('dragend', (pointer: Phaser.Input.Pointer) => {
        const moved = Phaser.Math.Distance.Between(downX, downY, pointer.x, pointer.y);
        const worldPos = this.trayGroup.getWorldTransformMatrix().transformPoint(c.x, c.y);
        const fulcrum = this.seesaw.getFulcrumPoint();
        const dist = Phaser.Math.Distance.Between(worldPos.x, worldPos.y, fulcrum.x, fulcrum.y);

        wb.dragging = false;
        drawWedge(false);
        this.seesaw.setKeyholeHighlight(false);

        if (this.screenMode === 'playing' && !this.roundResolving && !this.pausedForModal) {
          // Either dropped near fulcrum OR tapped/clicked directly!
          if (dist < 130 * this.unitScale || moved < 18) {
            this.submitWedge(sym);
          }
        }

        // Return smoothly to home slot
        this.tweens.add({
          targets: c,
          x: wb.homeX,
          y: wb.homeY,
          duration: 180,
          ease: 'Back.easeOut',
        });
      });

      // Also support clean click if drag doesn't fire
      c.on('pointerup', (pointer: Phaser.Input.Pointer) => {
        const moved = Phaser.Math.Distance.Between(downX, downY, pointer.x, pointer.y);
        if (moved < 10 && !wb.dragging && this.screenMode === 'playing' && !this.roundResolving && !this.pausedForModal) {
          this.submitWedge(sym);
        }
      });
    });
  }

  private setupKeyboard(): void {
    this.input.keyboard?.on('keydown', (ev: KeyboardEvent) => {
      if (this.screenMode === 'title' && (ev.code === 'Space' || ev.code === 'Enter')) {
        circusAudio.unlockAndStartBgm();
        this.startGame();
        return;
      }
      if (this.screenMode !== 'playing' || this.roundResolving || this.pausedForModal) return;

      if (ev.code === 'ArrowLeft' || ev.key === '<' || ev.key === ',') {
        this.submitWedge('<');
      } else if (ev.code === 'ArrowDown' || ev.key === '=' || ev.code === 'Space') {
        this.submitWedge('=');
      } else if (ev.code === 'ArrowRight' || ev.key === '>' || ev.key === '.') {
        this.submitWedge('>');
      } else if (ev.key === 'q' || ev.key === 'Q') {
        this.handleAdjustBears('left', -1);
      } else if (ev.key === 'w' || ev.key === 'W') {
        this.handleAdjustBears('left', 1);
      } else if (ev.key === 'o' || ev.key === 'O') {
        this.handleAdjustBears('right', -1);
      } else if (ev.key === 'p' || ev.key === 'P') {
        this.handleAdjustBears('right', 1);
      }
    });
  }

  private applyEquippedHat(hatId: string): void {
    const hat = HATS.find((h) => h.id === hatId) ?? HATS[1];
    this.seesaw.setEquippedHat(hat.id);
    if (hat.frame < 0) {
      this.ringmasterHat.setVisible(false);
    } else {
      this.ringmasterHat.setVisible(true);
      this.ringmasterHat.setFrame(hat.frame);
      this.ringmasterHat.setScale(hat.scaleRingmaster * this.unitScale);
      this.ringmasterHat.setPosition(-2 * this.unitScale, hat.offsetYRingmaster * this.unitScale);
    }
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    const w = Math.max(320, gameSize.width);
    const h = Math.max(280, gameSize.height);
    const compact = w < 900 || h < 450;

    // Cover-fit background preserving aspect ratio
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);

    // Pennants along top edge
    const pennantScale = compact ? 0.32 : 0.42;
    this.pennants.setPosition(w / 2, -6).setSize(w / pennantScale + 64, 560).setScale(pennantScale);

    // Responsive scale factor for stage props
    this.unitScale = Phaser.Math.Clamp(Math.min(w / 1120, h / 660), 0.56, 1.15);
    this.floorY = h * 0.84;

    // Seesaw sits heroically in center
    const pivotX = w * 0.53;
    const pivotY = compact ? h * 0.51 : h * 0.54;
    this.seesaw.layout(pivotX, pivotY, this.unitScale);

    // Ringmaster stands proudly on left side of circus ring
    const rmX = Math.max(66 * this.unitScale, pivotX - 335 * this.unitScale);
    const rmY = compact ? h * 0.78 : h * 0.81;
    this.ringmasterGroup.setPosition(rmX, rmY);
    this.ringmasterSprite.setScale(0.38 * this.unitScale);
    this.applyEquippedHat(getSaveData().equippedHat);

    // Wedge tray anchored neatly at bottom center
    const trayY = h - (compact ? 64 : 78);
    this.trayGroup.setPosition(w * 0.53, trayY).setScale(compact ? 0.76 : 0.95);
    this.trayBg.clear();
    this.trayBg.fillStyle(COLORS.woodDark, 0.92);
    this.trayBg.fillRoundedRect(-170, -46, 340, 86, 22);
    this.trayBg.lineStyle(4, COLORS.gold, 1);
    this.trayBg.strokeRoundedRect(-170, -46, 340, 86, 22);

    this.overlays.layout(w, h);
  }

  public startGame(): void {
    this.pendingNextRoundTimer?.remove();
    this.screenMode = 'playing';
    this.score = 0;
    this.lives = 3;
    this.streak = 0;
    this.ticketsEarnedThisRun = 0;
    this.roundResolving = false;
    this.pausedForModal = false;
    this.ballTimer = 4.5;
    this.doveTimer = 9;

    this.overlays.showPlaying();
    this.seesaw.setCountBadgesVisible(true);
    this.seesaw.setAdjustControlsVisible(true);
    this.trayGroup.setVisible(true);

    this.startRound(1);
  }

  private startRound(roundNumber: number): void {
    this.roundResolving = false;
    this.currentRound = generateRound(roundNumber);
    this.timeLeft = this.currentRound.timeLimit;

    this.seesaw.setCounts(this.currentRound.leftCount, this.currentRound.rightCount, true);
    this.ringmasterSprite.stop();
    this.ringmasterSprite.setTexture('ringmaster');

    this.overlays.updateHud(
      this.score,
      this.lives,
      getSaveData().tickets,
      this.currentRound.roundNumber,
      this.currentRound.mode,
      this.timeLeft,
      this.currentRound.timeLimit
    );

    if (this.currentRound.mode === 'equalize') {
      this.overlays.showToast('EQUALIZE ROUND! Use + / − then lock =', COLORS.mintDark);
    }
  }

  public handleAdjustBears(side: 'left' | 'right', delta: 1 | -1): void {
    if (this.screenMode !== 'playing' || this.roundResolving || this.pausedForModal) return;
    const changed = this.seesaw.adjustSide(side, delta);
    if (changed) {
      circusAudio.playSfx('creak', 0.45);
    }
  }

  public submitWedge(symbol: ComparisonSymbol): void {
    if (this.screenMode !== 'playing' || this.roundResolving || this.pausedForModal) return;

    const left = this.seesaw.leftCount;
    const right = this.seesaw.rightCount;
    const trueSym = getTrueSymbol(left, right);

    // In Equalize spotlight rounds, gently guide players if they try < or > before equalizing,
    // OR accept true comparison if they equalized to =!
    if (this.currentRound.mode === 'equalize' && symbol !== '=') {
      if (symbol === trueSym) {
        this.overlays.showToast('Use + / − to make both sides EQUAL, then lock =', COLORS.woodDark);
        circusAudio.playSfx('boing', 0.65);
        return;
      }
    }

    this.roundResolving = true;

    if (symbol === trueSym) {
      // SUCCESS!
      circusAudio.playSfx('wedge_lock', 0.9);
      circusAudio.playSfx('fanfare', 0.85);
      this.seesaw.lockSuccess(symbol);
      this.ringmasterSprite.play('ringmaster_cheer', true);

      this.streak += 1;
      const bonus = 100 + Math.min(5, this.streak) * 25 + Math.ceil(this.timeLeft) * 5;
      this.score += bonus;
      const ticketsWon = this.currentRound.mode === 'equalize' ? 4 : 2 + (this.streak >= 3 ? 1 : 0);
      this.ticketsEarnedThisRun += ticketsWon;

      const save = getSaveData();
      persistSaveData({
        tickets: save.tickets + ticketsWon,
        highScore: Math.max(save.highScore, this.score),
        bestStreak: Math.max(save.bestStreak, this.streak),
        roundsSolved: save.roundsSolved + 1,
      });

      this.spawnStarConfetti();
      this.overlays.showToast(`${left} ${symbol} ${right}  BRAVO! +${ticketsWon} Tickets`, COLORS.mintDark);
      this.overlays.updateHud(
        this.score,
        this.lives,
        getSaveData().tickets,
        this.currentRound.roundNumber,
        this.currentRound.mode,
        this.timeLeft,
        this.currentRound.timeLimit
      );

      this.pendingNextRoundTimer = this.time.delayedCall(2100, () => {
        if (this.screenMode === 'playing') {
          this.startRound(this.currentRound.roundNumber + 1);
        }
      });
    } else {
      // WRONG SYMBOL — BEAM TIPS & BEARS TUMBLE!
      circusAudio.playSfx('tumble', 0.9);
      this.seesaw.triggerWrongSpill(symbol);
      this.streak = 0;
      this.lives -= 1;

      const hint =
        trueSym === '='
          ? `${left} = ${right} — Both sides are equal!`
          : trueSym === '>'
            ? `${left} > ${right} — Left side has more!`
            : `${left} < ${right} — Right side has more!`;

      this.overlays.showToast(`WHOA! ${hint}`, COLORS.crimson);
      this.overlays.updateHud(
        this.score,
        this.lives,
        getSaveData().tickets,
        this.currentRound.roundNumber,
        this.currentRound.mode,
        this.timeLeft,
        this.currentRound.timeLimit
      );

      this.pendingNextRoundTimer = this.time.delayedCall(2000, () => {
        if (this.screenMode !== 'playing') return;
        if (this.lives <= 0) {
          this.triggerGameOver();
        } else {
          this.startRound(this.currentRound.roundNumber);
        }
      });
    }
  }

  private triggerGameOver(): void {
    this.screenMode = 'gameover';
    this.trayGroup.setVisible(false);
    this.seesaw.setAdjustControlsVisible(false);

    const save = getSaveData();
    const high = Math.max(save.highScore, this.score);
    persistSaveData({ highScore: high });
    this.overlays.showGameOver(this.score, high, this.ticketsEarnedThisRun);
  }

  private spawnStarConfetti(): void {
    const colors = [COLORS.goldBright, COLORS.crimson, COLORS.mint, COLORS.sky, COLORS.rose];
    const pivot = this.seesaw.getFulcrumPoint();
    const emitters = [pivot.x - 160 * this.unitScale, pivot.x, pivot.x + 160 * this.unitScale];

    for (const ex of emitters) {
      const p1 = this.add.particles(ex, pivot.y - 40 * this.unitScale, 'star_particle', {
        speed: { min: 130, max: 320 },
        angle: { min: 215, max: 325 },
        scale: { start: 0.7 * this.unitScale, end: 0 },
        gravityY: 420,
        lifespan: 1150,
        tint: colors,
        rotate: { min: 0, max: 360 },
        emitting: false,
      });
      p1.setDepth(52);
      p1.explode(14);
      this.time.delayedCall(1300, () => p1.destroy());
    }
  }

  public spawnClownBall(): void {
    const fromLeft = Math.random() < 0.5;
    const startX = fromLeft ? -40 : this.scale.width + 40;
    const startY = this.floorY - 90 * this.unitScale;
    const sprite = this.add.image(startX, startY, 'clown_ball').setScale(0.24 * this.unitScale).setDepth(30);
    sprite.setInteractive({ useHandCursor: true });

    const ball: ClownBall = {
      sprite,
      vx: (fromLeft ? 1 : -1) * (165 + Math.random() * 55) * this.unitScale,
      vy: -220 * this.unitScale,
      bumpedSeesaw: false,
    };

    sprite.on('pointerdown', () => {
      circusAudio.playSfx('boing', 0.85);
      circusAudio.playSfx('ticket', 0.7);
      ball.vy = -340 * this.unitScale;
      ball.vx *= -1.1;
      const save = getSaveData();
      persistSaveData({ tickets: save.tickets + 1 });
      this.ticketsEarnedThisRun += 1;
      this.overlays.showToast('BOING! +1 Bonus Ticket!', COLORS.gold);
    });

    this.clownBalls.push(ball);
  }

  public spawnMysteryDove(): void {
    if (this.doveSprite) return;
    const fromLeft = Math.random() < 0.5;
    this.doveDir = fromLeft ? 1 : -1;
    const startX = fromLeft ? -60 : this.scale.width + 60;
    const y = this.scale.height * 0.21;

    const dove = this.add.sprite(startX, y, 'circus_dove_fly').setScale(0.24 * this.unitScale).setDepth(45);
    dove.setFlipX(!fromLeft);
    dove.play('dove_fly');
    dove.setInteractive({ useHandCursor: true });

    circusAudio.playSfx('dove_coo', 0.85);
    this.overlays.showToast('Tap the Flying Dove for +5 Bonus Tickets!', COLORS.sky);

    dove.on('pointerdown', () => {
      if (this.screenMode !== 'playing' || this.pausedForModal) return;
      circusAudio.playSfx('dove_coo', 0.9);
      this.doveSprite?.destroy();
      this.doveSprite = null;
      const q = generateDoveQuestion(this.currentRound.roundNumber);
      this.overlays.openDoveModal(q);
    });

    this.doveSprite = dove;
  }

  private handleDoveResult(correct: boolean, reward: number): void {
    if (correct) {
      circusAudio.playSfx('fanfare', 0.85);
      circusAudio.playSfx('ticket', 0.9);
      const save = getSaveData();
      persistSaveData({ tickets: save.tickets + reward });
      this.ticketsEarnedThisRun += reward;
      this.score += 150;
      this.spawnStarConfetti();
      this.overlays.showToast(`DOVE BONUS! +${reward} Tickets!`, COLORS.mintDark);
      this.overlays.updateHud(
        this.score,
        this.lives,
        getSaveData().tickets,
        this.currentRound.roundNumber,
        this.currentRound.mode,
        this.timeLeft,
        this.currentRound.timeLimit
      );
    } else {
      circusAudio.playSfx('boing', 0.75);
      this.overlays.showToast('Good try! Catch the next dove!', COLORS.woodDark);
    }
  }

  public stepSimulation(dt: number): void {
    if (this.manualPaused) return;
    const safeDt = Math.min(dt, 0.05);
    this.elapsed += safeDt;

    // Gentle sway on pastel pennant banners
    this.pennants.tilePositionX = Math.sin(this.elapsed * 0.65) * 18;

    // Always animate seesaw physics (including live title screen!)
    this.seesaw.update(safeDt, this.elapsed, this.floorY);

    if (this.screenMode !== 'playing' || this.pausedForModal) {
      return;
    }

    // Countdown timer while round is active
    if (!this.roundResolving) {
      this.timeLeft -= safeDt;
      if (this.timeLeft <= 0) {
        this.timeLeft = 0;
        // Acrobats jump early — gentle tumble!
        this.roundResolving = true;
        circusAudio.playSfx('tumble', 0.8);
        this.seesaw.triggerWrongSpill('=');
        this.streak = 0;
        this.lives -= 1;
        this.overlays.showToast("TIME'S UP! The acrobats jumped!", COLORS.crimson);
        this.pendingNextRoundTimer = this.time.delayedCall(1800, () => {
          if (this.screenMode !== 'playing') return;
          if (this.lives <= 0) this.triggerGameOver();
          else this.startRound(this.currentRound.roundNumber);
        });
      }

      this.overlays.updateHud(
        this.score,
        this.lives,
        getSaveData().tickets,
        this.currentRound.roundNumber,
        this.currentRound.mode,
        this.timeLeft,
        this.currentRound.timeLimit
      );
    }

    // Spawn bouncing clown balls occasionally
    this.ballTimer -= safeDt;
    if (this.ballTimer <= 0 && this.clownBalls.length < 1 && !this.roundResolving) {
      this.spawnClownBall();
      this.ballTimer = 8 + Math.random() * 5;
    }

    // Update clown balls
    const pivot = this.seesaw.getFulcrumPoint();
    for (let i = this.clownBalls.length - 1; i >= 0; i--) {
      const b = this.clownBalls[i];
      b.vy += 680 * this.unitScale * safeDt;
      b.sprite.x += b.vx * safeDt;
      b.sprite.y += b.vy * safeDt;
      b.sprite.rotation += (b.vx / (42 * this.unitScale)) * safeDt;

      if (b.sprite.y > this.floorY - 26 * this.unitScale) {
        b.sprite.y = this.floorY - 26 * this.unitScale;
        b.vy = -Math.max(210, Math.abs(b.vy) * 0.82) * this.unitScale;
        circusAudio.playSfx('boing', 0.38);
      }

      // Bump seesaw when rolling past under the ends
      const distX = Math.abs(b.sprite.x - pivot.x);
      if (!b.bumpedSeesaw && distX > 90 * this.unitScale && distX < 210 * this.unitScale && Math.abs(b.sprite.y - pivot.y) < 110 * this.unitScale) {
        b.bumpedSeesaw = true;
        this.seesaw.bumpFromBall(b.sprite.x, 0.55);
        circusAudio.playSfx('boing', 0.72);
        b.vy = -260 * this.unitScale;
      }

      if (b.sprite.x < -120 || b.sprite.x > this.scale.width + 120) {
        b.sprite.destroy();
        this.clownBalls.splice(i, 1);
      }
    }

    // Spawn flying mystery dove periodically
    this.doveTimer -= safeDt;
    if (this.doveTimer <= 0 && !this.doveSprite && !this.roundResolving) {
      this.spawnMysteryDove();
      this.doveTimer = 17 + Math.random() * 8;
    }

    // Update flying dove
    if (this.doveSprite) {
      this.doveSprite.x += this.doveDir * 125 * this.unitScale * safeDt;
      this.doveSprite.y = this.scale.height * 0.21 + Math.sin(this.elapsed * 3.2) * 16 * this.unitScale;
      if (this.doveSprite.x < -120 || this.doveSprite.x > this.scale.width + 120) {
        this.doveSprite.destroy();
        this.doveSprite = null;
      }
    }
  }

  public update(_time: number, delta: number): void {
    this.stepSimulation(delta / 1000);
  }

  private registerWindowHandle(): void {
    const scene = this;
    window.game = {
      get state() {
        return {
          screen: scene.screenMode,
          score: scene.score,
          lives: scene.lives,
          tickets: getSaveData().tickets,
          streak: scene.streak,
          round: scene.currentRound.roundNumber,
          leftCount: scene.seesaw.leftCount,
          rightCount: scene.seesaw.rightCount,
          roundMode: scene.currentRound.mode,
          beamAngleDeg: Math.round(Phaser.Math.RadToDeg(scene.seesaw.angle) * 10) / 10,
          locked: scene.seesaw.locked,
          equippedHat: getSaveData().equippedHat,
          hatShopOpen: scene.overlays.hatShopOpen,
          doveModalOpen: scene.overlays.doveModalOpen,
          player: {
            x: Math.round(scene.ringmasterGroup.x),
            y: Math.round(scene.ringmasterGroup.y),
          },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(1 / 60);
        }
      },
      pause() {
        scene.manualPaused = true;
      },
      resume() {
        scene.manualPaused = false;
      },
      startGame() {
        scene.startGame();
      },
      submitWedge(symbol: ComparisonSymbol) {
        scene.submitWedge(symbol);
      },
      adjustBears(side: 'left' | 'right', delta: 1 | -1) {
        scene.handleAdjustBears(side, delta);
      },
      spawnDoveNow() {
        scene.spawnMysteryDove();
      },
      spawnBallNow() {
        scene.spawnClownBall();
      },
    };
  }
}
