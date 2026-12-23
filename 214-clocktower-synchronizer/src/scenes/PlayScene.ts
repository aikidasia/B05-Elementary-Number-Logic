import Phaser from 'phaser';
import { GameScreen, SaveData, TrainChallenge } from '../types';
import {
  buildHintMessage,
  computeTimekeeperRank,
  generateChallenge,
  signedDialDiff,
} from '../game/schedules';
import { AnalogClock } from '../game/AnalogClock';
import { soundManager } from '../audio/SoundManager';
import { persistSaveData, pulseHaptic } from '../platform';

const SHIFT_GOAL_TRAINS = 10;
const MAX_PATIENCE = 5;
const START_TIME_SECONDS = 120;
const BONUS_SECONDS_ON_SYNC = 15;
const MAX_TIME_SECONDS = 150;

export class PlayScene extends Phaser.Scene {
  // Game state
  private screenState: GameScreen = 'playing';
  private score = 0;
  private patience = MAX_PATIENCE;
  private timeRemaining = START_TIME_SECONDS;
  private trainNumber = 1;
  private trainsCompleted = 0;
  private streak = 0;
  private attemptsOnCurrent = 0;
  private peekEnabled = false;
  private usedPeekThisTrain = false;
  private endlessMode = false;
  private resolving = false;
  private currentChallenge!: TrainChallenge;

  // Backdrop & Train Bay
  private bg!: Phaser.GameObjects.Image;
  private deckOverlay!: Phaser.GameObjects.Graphics;
  private trackGfx!: Phaser.GameObjects.Graphics;
  private signalGfx!: Phaser.GameObjects.Graphics;
  private signalState: 'amber' | 'green' | 'red' = 'amber';
  private expressTrain!: Phaser.GameObjects.Image;
  private commuterTrain!: Phaser.GameObjects.Image;
  private steamTimer = 0;

  // Top HUD
  private hudBarGfx!: Phaser.GameObjects.Graphics;
  private trainProgressText!: Phaser.GameObjects.Text;
  private scoreText!: Phaser.GameObjects.Text;
  private timerText!: Phaser.GameObjects.Text;
  private patienceLabel!: Phaser.GameObjects.Text;
  private patienceGfx!: Phaser.GameObjects.Graphics;

  private peekBtnBg!: Phaser.GameObjects.Graphics;
  private peekBtnIcon!: Phaser.GameObjects.Image;
  private peekBtnText!: Phaser.GameObjects.Text;
  private peekBtnZone!: Phaser.GameObjects.Zone;

  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;
  private muteBtnZone!: Phaser.GameObjects.Zone;

  // Master Timetable Board
  private boardGfx!: Phaser.GameObjects.Graphics;
  private badgeGfx!: Phaser.GameObjects.Graphics;
  private badgeText!: Phaser.GameObjects.Text;
  private trainNameText!: Phaser.GameObjects.Text;
  private routeText!: Phaser.GameObjects.Text;
  private headlineText!: Phaser.GameObjects.Text;
  private sublineText!: Phaser.GameObjects.Text;
  private hintBg!: Phaser.GameObjects.Graphics;
  private hintText!: Phaser.GameObjects.Text;

  // Inspector Stamp ("ON TIME!")
  private stampContainer!: Phaser.GameObjects.Container;
  private stampGfx!: Phaser.GameObjects.Graphics;
  private stampText!: Phaser.GameObjects.Text;

  // Dispatch Lever / Button
  private dispatchBg!: Phaser.GameObjects.Graphics;
  private dispatchText!: Phaser.GameObjects.Text;
  private dispatchZone!: Phaser.GameObjects.Zone;
  private dispatchRect = { x: 0, y: 0, w: 260, h: 54 };

  // Interactive Clocks
  private clocks: AnalogClock[] = [];

  // End-of-shift overlay
  private modalContainer?: Phaser.GameObjects.Container;

  // Cached layout regions
  private trackY = 140;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'PlayScene' });
  }

  public init(): void {
    this.screenState = 'playing';
    this.score = 0;
    this.patience = MAX_PATIENCE;
    this.timeRemaining = START_TIME_SECONDS;
    this.trainNumber = 1;
    this.trainsCompleted = 0;
    this.streak = 0;
    this.attemptsOnCurrent = 0;
    this.peekEnabled = false;
    this.usedPeekThisTrain = false;
    this.endlessMode = false;
    this.resolving = false;
    this.signalState = 'amber';
    this.steamTimer = 0;
    this.clocks = [];
    this.modalContainer = undefined;
  }

  public create(): void {
    soundManager.unlockAndStartBgm(this);

    // 1. Station backdrop & subtle dark console deck
    this.bg = this.add.image(0, 0, 'station_backdrop').setOrigin(0.5);
    this.deckOverlay = this.add.graphics();
    this.trackGfx = this.add.graphics();
    this.signalGfx = this.add.graphics();

    // 2. Trains in the upper station bay
    this.expressTrain = this.add.image(0, 0, 'train_express').setOrigin(0.5, 0.85);
    this.commuterTrain = this.add.image(0, 0, 'train_commuter').setOrigin(0.5, 0.85);

    // 3. Top HUD bar
    this.hudBarGfx = this.add.graphics();
    this.trainProgressText = this.add
      .text(0, 0, 'TRAIN 1/10', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#f7e6c4',
      })
      .setOrigin(0, 0.5);

    this.scoreText = this.add
      .text(0, 0, 'SCORE 0', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#ffd97d',
      })
      .setOrigin(0, 0.5);

    this.timerText = this.add
      .text(0, 0, '02:00', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '18px',
        fontStyle: 'bold',
        color: '#fff4da',
      })
      .setOrigin(0.5);

    this.patienceLabel = this.add
      .text(0, 0, 'PATIENCE', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '11px',
        fontStyle: 'bold',
        color: '#e5c89e',
      })
      .setOrigin(0.5);
    this.patienceGfx = this.add.graphics();

    // Chronometer Peek toggle button
    this.peekBtnBg = this.add.graphics();
    this.peekBtnIcon = this.add.image(0, 0, 'pocket_chronometer').setOrigin(0.5);
    this.peekBtnText = this.add
      .text(0, 0, 'PEEK', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f7e6c4',
      })
      .setOrigin(0, 0.5);
    this.peekBtnZone = this.add.zone(0, 0, 92, 36).setInteractive({ useHandCursor: true });
    this.peekBtnZone.on('pointerdown', () => {
      if (this.screenState !== 'playing') return;
      soundManager.unlockAndStartBgm(this);
      this.peekEnabled = !this.peekEnabled;
      if (this.peekEnabled) this.usedPeekThisTrain = true;
      for (const clk of this.clocks) {
        clk.setPeekEnabled(this.peekEnabled);
      }
      soundManager.playSfx(this, 'sfx_click', 0.45);
      this.drawHudControls(this.scale.width);
      this.syncWindowState();
    });

    // Mute button
    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add
      .text(0, 0, soundManager.isMuted() ? 'MUTE' : 'SFX', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f7e6c4',
      })
      .setOrigin(0.5);
    this.muteBtnZone = this.add.zone(0, 0, 62, 36).setInteractive({ useHandCursor: true });
    this.muteBtnZone.on('pointerdown', () => {
      soundManager.unlockAndStartBgm(this);
      const muted = soundManager.toggleMute(this);
      this.muteBtnText.setText(muted ? 'MUTE' : 'SFX');
      soundManager.playSfx(this, 'sfx_click', 0.4);
      const save = (this.registry.get('saveData') as SaveData | undefined) ?? {
        bestScore: 0,
        bestTrains: 0,
        muted: false,
      };
      save.muted = muted;
      this.registry.set('saveData', save);
      persistSaveData(save);
    });

    // 4. Master Timetable Board
    this.boardGfx = this.add.graphics();
    this.badgeGfx = this.add.graphics();
    this.badgeText = this.add
      .text(0, 0, 'MATCH SCHEDULE', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#25140c',
      })
      .setOrigin(0.5);

    this.trainNameText = this.add
      .text(0, 0, 'Alpine Express', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '24px',
        fontStyle: 'bold',
        color: '#fff4da',
      })
      .setOrigin(0.5);

    this.routeText = this.add
      .text(0, 0, 'Vienna -> Salzburg', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        color: '#d9b984',
      })
      .setOrigin(0.5);

    this.headlineText = this.add
      .text(0, 0, 'Depart at 3:15', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '26px',
        fontStyle: 'bold',
        color: '#ffd97d',
        align: 'center',
      })
      .setOrigin(0.5);

    this.sublineText = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        color: '#f2e4cc',
        align: 'center',
      })
      .setOrigin(0.5);

    this.hintBg = this.add.graphics();
    this.hintText = this.add
      .text(0, 0, '', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#fff4da',
        align: 'center',
      })
      .setOrigin(0.5);

    // 5. Dispatch Train Button
    this.dispatchBg = this.add.graphics();
    this.dispatchText = this.add
      .text(0, 0, 'DISPATCH TRAIN', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '21px',
        fontStyle: 'bold',
        color: '#fff6e0',
      })
      .setOrigin(0.5);
    this.dispatchZone = this.add.zone(0, 0, 260, 54).setInteractive({ useHandCursor: true });
    this.dispatchZone.on('pointerover', () => this.drawDispatchButton(true));
    this.dispatchZone.on('pointerout', () => this.drawDispatchButton(false));
    this.dispatchZone.on('pointerdown', () => this.handleDispatch());

    // 6. Inspector Stamp (hidden until sync success)
    this.stampContainer = this.add.container(0, 0).setVisible(false).setDepth(20);
    this.stampGfx = this.add.graphics();
    this.stampText = this.add
      .text(0, 0, 'ON TIME!\nAPPROVED', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '17px',
        fontStyle: 'bold',
        color: '#1f8a4c',
        align: 'center',
      })
      .setOrigin(0.5);
    this.stampGfx.fillStyle(0xf8f0dc, 0.94);
    this.stampGfx.fillRoundedRect(-74, -30, 148, 60, 8);
    this.stampGfx.lineStyle(4, 0x1f8a4c, 1);
    this.stampGfx.strokeRoundedRect(-74, -30, 148, 60, 8);
    this.stampGfx.lineStyle(1.5, 0x1f8a4c, 0.8);
    this.stampGfx.strokeRoundedRect(-68, -24, 136, 48, 5);
    this.stampContainer.add([this.stampGfx, this.stampText]).setRotation(-0.14);

    // Keyboard dispatch shortcut
    this.input.keyboard?.on('keydown-SPACE', () => this.handleDispatch());
    this.input.keyboard?.on('keydown-ENTER', () => this.handleDispatch());

    // Load first train challenge
    this.loadTrainChallenge(this.trainNumber);
    this.relayout(this.scale.width, this.scale.height);
    this.syncWindowState();

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.relayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      for (const c of this.clocks) c.destroy();
      this.clocks = [];
    });
  }

  public override update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;

    if (this.screenState === 'playing' && !this.resolving) {
      this.timeRemaining = Math.max(0, this.timeRemaining - dt);
      this.updateTimerDisplay();
      if (this.timeRemaining <= 0) {
        this.endShift(false, 'Shift time ran out!');
      }
    }

    // Gentle train steam puffs while waiting at the platform
    this.steamTimer += dt;
    if (this.steamTimer >= 0.55 && this.expressTrain.visible) {
      this.steamTimer = 0;
      const sx = this.expressTrain.x + this.expressTrain.displayWidth * 0.31;
      const sy = this.expressTrain.y - this.expressTrain.displayHeight * 0.72;
      this.spawnSteamPuff(sx, sy, 0xfff8eb, 0.5);
    }

    this.syncWindowState();
  }

  private loadTrainChallenge(num: number): void {
    this.currentChallenge = generateChallenge(num);
    this.attemptsOnCurrent = 0;
    this.usedPeekThisTrain = this.peekEnabled;
    this.resolving = false;
    this.signalState = 'amber';
    this.stampContainer.setVisible(false);

    // Rebuild clocks when count changes (1 vs 2)
    if (this.clocks.length !== this.currentChallenge.clocks.length) {
      for (const c of this.clocks) c.destroy();
      this.clocks = [];
      for (const task of this.currentChallenge.clocks) {
        const clk = new AnalogClock(this, 0, 0, {
          stationName: task.stationName,
          promptLabel: task.promptLabel,
          initialMinutes: task.initialMinutes,
          peekEnabled: this.peekEnabled,
          onChange: () => {
            this.syncWindowState();
          },
        });
        this.add.existing(clk);
        this.clocks.push(clk);
      }
    } else {
      this.currentChallenge.clocks.forEach((task, idx) => {
        this.clocks[idx].setLocked(false);
        this.clocks[idx].setTaskMeta(task.stationName, task.promptLabel, task.initialMinutes);
      });
    }

    // Update timetable copy
    this.badgeText.setText(this.currentChallenge.badgeText);
    this.trainNameText.setText(this.currentChallenge.trainName);
    this.routeText.setText(this.currentChallenge.routeLabel);
    this.headlineText.setText(this.currentChallenge.headline);
    this.sublineText.setText(this.currentChallenge.subline);
    this.setHintBanner('', false);

    // Update top HUD progress
    const goalText = this.endlessMode
      ? `TRAIN #${this.trainNumber}`
      : `TRAIN ${Math.min(this.trainNumber, SHIFT_GOAL_TRAINS)}/${SHIFT_GOAL_TRAINS}`;
    this.trainProgressText.setText(goalText);
    this.scoreText.setText(`SCORE ${this.score}`);

    // Roll the express train gently into the platform
    this.relayout(this.scale.width, this.scale.height);
    const w = this.scale.width;
    const restX = w * 0.25;
    this.expressTrain.setPosition(-200, this.trackY + 4).setVisible(true);
    this.tweens.add({
      targets: this.expressTrain,
      x: restX,
      duration: 620,
      ease: 'Cubic.easeOut',
    });

    // Position oncoming commuter train off to the right
    this.commuterTrain.setPosition(w * 0.80, this.trackY - 10).setVisible(this.currentChallenge.isDual);
    this.drawSignalPost();
    this.syncWindowState();
  }

  public handleDispatch(): void {
    if (this.screenState !== 'playing' || this.resolving) return;
    soundManager.unlockAndStartBgm(this);

    const actualTimes = this.clocks.map((c) => c.getMinutes());
    const targetTimes = this.currentChallenge.clocks.map((t) => t.targetMinutes);
    const stationNames = this.currentChallenge.clocks.map((t) => t.stationName);

    const allMatch = actualTimes.every((a, i) => signedDialDiff(a, targetTimes[i]) === 0);

    if (allMatch) {
      this.onSyncSuccess();
    } else {
      const hint = buildHintMessage(actualTimes, targetTimes, stationNames);
      this.onSyncMistake(actualTimes, targetTimes, hint);
    }
  }

  private onSyncSuccess(): void {
    this.resolving = true;
    this.signalState = 'green';
    this.drawSignalPost();
    for (const c of this.clocks) {
      c.setLocked(true);
      c.showFeedbackRing(true);
    }

    this.trainsCompleted += 1;
    this.streak += 1;
    const basePts = this.currentChallenge.isDual ? 180 : 100;
    const streakBonus = Math.min(100, (this.streak - 1) * 20);
    const firstTryBonus = this.attemptsOnCurrent === 0 ? 30 : 0;
    const noPeekBonus = !this.usedPeekThisTrain ? 25 : 0;
    const gained = basePts + streakBonus + firstTryBonus + noPeekBonus;
    this.score += gained;
    this.scoreText.setText(`SCORE ${this.score}`);

    // Bonus seconds ticked onto shift timer
    this.timeRemaining = Math.min(MAX_TIME_SECONDS, this.timeRemaining + BONUS_SECONDS_ON_SYNC);
    this.updateTimerDisplay();

    // Audio & haptics
    soundManager.playSfx(this, 'sfx_bell', 0.6);
    soundManager.playSfx(this, 'sfx_stamp', 0.65);
    this.time.delayedCall(220, () => soundManager.playSfx(this, 'sfx_whistle', 0.55));
    pulseHaptic(22);

    // Inspector stamp slams onto timetable board
    this.stampContainer.setVisible(true).setScale(2.1).setAlpha(0);
    this.tweens.add({
      targets: this.stampContainer,
      scale: 1,
      alpha: 1,
      duration: 210,
      ease: 'Back.easeOut',
    });

    this.setHintBanner(`+${gained} PTS  •  +${BONUS_SECONDS_ON_SYNC}s SHIFT BONUS!`, true);

    // Float +15s near timer
    const bonusFloat = this.add
      .text(this.timerText.x + 56, this.timerText.y + 4, `+${BONUS_SECONDS_ON_SYNC}s`, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#5cf09a',
        stroke: '#16281c',
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.tweens.add({
      targets: bonusFloat,
      y: bonusFloat.y - 26,
      alpha: 0,
      duration: 950,
      onComplete: () => bonusFloat.destroy(),
    });

    // Train departs safely across the viaduct with golden sparkles!
    const w = this.scale.width;
    this.tweens.add({
      targets: this.expressTrain,
      x: w + 260,
      duration: 1150,
      ease: 'Cubic.easeIn',
    });
    if (this.commuterTrain.visible) {
      this.tweens.add({
        targets: this.commuterTrain,
        x: -260,
        duration: 1150,
        ease: 'Cubic.easeIn',
      });
    }

    // Celebratory sparkles along the platform
    for (let i = 0; i < 14; i++) {
      const sp = this.add.circle(
        Phaser.Math.Between(Math.round(w * 0.15), Math.round(w * 0.85)),
        this.trackY - Phaser.Math.Between(6, 36),
        Phaser.Math.Between(3, 6),
        i % 2 === 0 ? 0xffd97d : 0x5cf09a,
        0.95
      );
      this.tweens.add({
        targets: sp,
        y: sp.y - Phaser.Math.Between(26, 62),
        alpha: 0,
        scale: 0.2,
        duration: Phaser.Math.Between(600, 1000),
        onComplete: () => sp.destroy(),
      });
    }

    this.saveBestIfHigher();

    this.time.delayedCall(1280, () => {
      if (this.screenState !== 'playing') return;
      if (!this.endlessMode && this.trainsCompleted >= SHIFT_GOAL_TRAINS) {
        this.endShift(true, 'All 10 scheduled trains departed safely!');
        return;
      }
      this.trainNumber += 1;
      this.loadTrainChallenge(this.trainNumber);
    });
  }

  private onSyncMistake(actualTimes: number[], targetTimes: number[], hint: string): void {
    this.resolving = true;
    this.attemptsOnCurrent += 1;
    this.streak = 0;
    this.patience = Math.max(0, this.patience - 1);
    this.signalState = 'red';
    this.drawSignalPost();
    this.drawPatiencePips();

    actualTimes.forEach((a, i) => {
      const ok = signedDialDiff(a, targetTimes[i]) === 0;
      this.clocks[i].showFeedbackRing(ok);
      this.clocks[i].setLocked(true);
    });

    this.setHintBanner(hint, false);
    soundManager.playSfx(this, 'sfx_rumble', 0.65);
    pulseHaptic(35);

    // Whimsical near-miss rumble animation: brief hold, then commuter & express rattle past each other!
    const w = this.scale.width;
    const origExpressX = this.expressTrain.x;
    this.commuterTrain.setVisible(true).setPosition(w + 180, this.trackY - 10);

    // Small camera rumble
    this.cameras.main.shake(460, 0.005);

    // Express lurches forward slightly then halts back
    this.tweens.add({
      targets: this.expressTrain,
      x: origExpressX + 44,
      duration: 240,
      yoyo: true,
      ease: 'Sine.easeInOut',
    });

    // Commuter train zips dramatically past on the shared track with comic steam clouds!
    this.tweens.add({
      targets: this.commuterTrain,
      x: -220,
      duration: 850,
      ease: 'Cubic.easeInOut',
      onUpdate: () => {
        if (Math.random() < 0.25) {
          this.spawnSteamPuff(
            this.commuterTrain.x - this.commuterTrain.displayWidth * 0.28,
            this.commuterTrain.y - this.commuterTrain.displayHeight * 0.72,
            0xe0d6cc,
            0.65
          );
        }
      },
      onComplete: () => {
        if (this.currentChallenge.isDual) {
          this.commuterTrain.setPosition(w * 0.80, this.trackY - 10).setVisible(true);
        } else {
          this.commuterTrain.setVisible(false);
        }
      },
    });

    this.time.delayedCall(920, () => {
      if (this.patience <= 0) {
        this.endShift(false, 'Station passengers ran out of patience!');
        return;
      }
      this.resolving = false;
      this.signalState = 'amber';
      this.drawSignalPost();
      for (const c of this.clocks) {
        c.setLocked(false);
      }
      this.syncWindowState();
    });
  }

  private endShift(victory: boolean, reason: string): void {
    this.screenState = 'gameover';
    this.resolving = true;
    for (const c of this.clocks) c.setLocked(true);

    if (victory) {
      soundManager.playSfx(this, 'sfx_bell', 0.65);
    } else {
      soundManager.playSfx(this, 'sfx_gameover', 0.6);
    }

    this.saveBestIfHigher();
    this.showEndModal(victory, reason);
    this.syncWindowState();
  }

  private saveBestIfHigher(): void {
    const save = (this.registry.get('saveData') as SaveData | undefined) ?? {
      bestScore: 0,
      bestTrains: 0,
      muted: soundManager.isMuted(),
    };
    let changed = false;
    if (this.score > save.bestScore) {
      save.bestScore = this.score;
      changed = true;
    }
    if (this.trainsCompleted > save.bestTrains) {
      save.bestTrains = this.trainsCompleted;
      changed = true;
    }
    if (changed) {
      this.registry.set('saveData', save);
      persistSaveData(save);
    }
  }

  private showEndModal(victory: boolean, reason: string): void {
    this.modalContainer?.destroy();

    const w = this.scale.width;
    const h = this.scale.height;
    const c = this.add.container(0, 0).setDepth(40);
    this.modalContainer = c;

    const scrim = this.add.graphics();
    scrim.fillStyle(0x120b08, 0.72).fillRect(0, 0, w, h);

    const panelW = Math.min(440, w - 32);
    const panelH = victory ? 330 : 300;
    const px = w / 2;
    const py = h / 2;

    const panel = this.add.graphics();
    panel.fillStyle(0x251814, 0.97);
    panel.fillRoundedRect(px - panelW / 2, py - panelH / 2, panelW, panelH, 16);
    panel.lineStyle(3, victory ? 0x5cf09a : 0xd4a44c, 1);
    panel.strokeRoundedRect(px - panelW / 2, py - panelH / 2, panelW, panelH, 16);

    const rank = computeTimekeeperRank(this.trainsCompleted, this.score);
    const save = this.registry.get('saveData') as SaveData | undefined;

    const heading = this.add
      .text(px, py - panelH / 2 + 42, victory ? 'SHIFT COMPLETE!' : 'SHIFT ENDED', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '32px',
        fontStyle: 'bold',
        color: victory ? '#7ff5b1' : '#ffd97d',
      })
      .setOrigin(0.5);

    const reasonText = this.add
      .text(px, py - panelH / 2 + 78, reason, {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '16px',
        color: '#f2e4cc',
        wordWrap: { width: panelW - 40 },
        align: 'center',
      })
      .setOrigin(0.5);

    const statsText = this.add
      .text(
        px,
        py - 4,
        `RANK: ${rank}\nTRAINS SYNCED: ${this.trainsCompleted}\nSCORE: ${this.score}   (BEST: ${save?.bestScore ?? this.score})`,
        {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '14px',
          fontStyle: 'bold',
          color: '#fff4da',
          align: 'center',
          lineSpacing: 8,
        }
      )
      .setOrigin(0.5);

    c.add([scrim, panel, heading, reasonText, statsText]);

    const makeBtn = (bx: number, by: number, bw: number, label: string, primary: boolean, onClick: () => void) => {
      const g = this.add.graphics();
      g.fillStyle(primary ? 0xdfa94c : 0x3b2a24, 1);
      g.fillRoundedRect(bx - bw / 2, by - 23, bw, 46, 9);
      g.lineStyle(2, primary ? 0xfff1c9 : 0xd4a44c, 1);
      g.strokeRoundedRect(bx - bw / 2, by - 23, bw, 46, 9);
      const t = this.add
        .text(bx, by, label, {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '19px',
          fontStyle: 'bold',
          color: primary ? '#24130b' : '#fff4da',
        })
        .setOrigin(0.5);
      const z = this.add.zone(bx, by, bw, 46).setInteractive({ useHandCursor: true });
      z.on('pointerdown', onClick);
      c.add([g, t, z]);
    };

    if (victory) {
      makeBtn(px - 96, py + panelH / 2 - 46, 174, 'ENDLESS SHIFT', true, () => {
        soundManager.playSfx(this, 'sfx_bell', 0.5);
        this.modalContainer?.destroy();
        this.modalContainer = undefined;
        this.endlessMode = true;
        this.screenState = 'playing';
        this.timeRemaining = Math.min(MAX_TIME_SECONDS, this.timeRemaining + 45);
        this.patience = Math.min(MAX_PATIENCE, this.patience + 2);
        this.drawPatiencePips();
        this.trainNumber += 1;
        this.loadTrainChallenge(this.trainNumber);
      });
      makeBtn(px + 96, py + panelH / 2 - 46, 174, 'NEW SHIFT', false, () => {
        soundManager.playSfx(this, 'sfx_click', 0.5);
        this.scene.restart();
      });
    } else {
      makeBtn(px, py + panelH / 2 - 46, 210, 'PLAY AGAIN', true, () => {
        soundManager.playSfx(this, 'sfx_click', 0.5);
        this.scene.restart();
      });
    }
  }

  private setHintBanner(message: string, positive: boolean): void {
    this.hintText.setText(message);
    const hasMsg = message.length > 0;
    this.hintText.setVisible(hasMsg);
    this.hintBg.setVisible(hasMsg);
    if (!hasMsg) return;

    const bx = this.hintText.x;
    const by = this.hintText.y;
    const bw = Math.max(200, Math.min(this.dispatchRect.w, this.hintText.width + 26));
    const bh = Math.max(30, this.hintText.height + 12);
    this.hintBg.clear();
    this.hintBg.fillStyle(positive ? 0x1b5e36 : 0x7d2323, 0.94);
    this.hintBg.fillRoundedRect(bx - bw / 2, by - bh / 2, bw, bh, 7);
    this.hintBg.lineStyle(1.5, positive ? 0x6ef0a4 : 0xffb38a, 0.95);
    this.hintBg.strokeRoundedRect(bx - bw / 2, by - bh / 2, bw, bh, 7);
  }

  private updateTimerDisplay(): void {
    const secs = Math.ceil(this.timeRemaining);
    const mm = Math.floor(secs / 60);
    const ss = secs % 60;
    this.timerText.setText(`${mm.toString().padStart(2, '0')}:${ss.toString().padStart(2, '0')}`);
    this.timerText.setColor(secs <= 20 ? '#ff7c7c' : '#fff4da');
  }

  private drawPatiencePips(): void {
    this.patienceGfx.clear();
    const cx = this.patienceLabel.x;
    const cy = this.patienceLabel.y + 16;
    const spacing = 16;
    const startX = cx - ((MAX_PATIENCE - 1) * spacing) / 2;

    for (let i = 0; i < MAX_PATIENCE; i++) {
      const filled = i < this.patience;
      const x = startX + i * spacing;
      this.patienceGfx.fillStyle(filled ? 0xe84c4c : 0x3b2a24, 1);
      this.patienceGfx.fillCircle(x, cy, 5.5);
      this.patienceGfx.lineStyle(1.5, filled ? 0xffd27d : 0x6f5547, 1);
      this.patienceGfx.strokeCircle(x, cy, 5.5);
    }
  }

  private drawSignalPost(): void {
    const w = this.scale.width;
    const sx = w * 0.50;
    const sy = this.trackY - 34;

    this.signalGfx.clear();
    // Brass signal pole
    this.signalGfx.fillStyle(0x2a201c, 1);
    this.signalGfx.fillRect(sx - 3, sy, 6, 36);
    this.signalGfx.fillStyle(0x1f1714, 1);
    this.signalGfx.fillRoundedRect(sx - 11, sy - 20, 22, 24, 5);
    this.signalGfx.lineStyle(1.8, 0xd4a44c, 1);
    this.signalGfx.strokeRoundedRect(sx - 11, sy - 20, 22, 24, 5);

    const lampColor =
      this.signalState === 'green'
        ? 0x3be87a
        : this.signalState === 'red'
          ? 0xff4c4c
          : 0xffc845;
    this.signalGfx.fillStyle(lampColor, 1);
    this.signalGfx.fillCircle(sx, sy - 8, 6.5);
  }

  private drawDispatchButton(hover: boolean): void {
    const { x, y, w, h } = this.dispatchRect;
    this.dispatchBg.clear();
    this.dispatchBg.fillStyle(hover ? 0xa93232 : 0x862323, 1);
    this.dispatchBg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 10);
    this.dispatchBg.lineStyle(2.8, hover ? 0xffe49c : 0xdba94f, 1);
    this.dispatchBg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 10);
  }

  private drawHudControls(w: number): void {
    const hudH = 54;
    const muteX = w - 42;
    const peekX = w - 126;

    this.peekBtnBg.clear();
    this.peekBtnBg.fillStyle(this.peekEnabled ? 0x3b5c3f : 0x2c201b, 0.96);
    this.peekBtnBg.fillRoundedRect(peekX - 46, hudH / 2 - 17, 92, 34, 8);
    this.peekBtnBg.lineStyle(1.8, this.peekEnabled ? 0x6ef0a4 : 0xd4a44c, 0.95);
    this.peekBtnBg.strokeRoundedRect(peekX - 46, hudH / 2 - 17, 92, 34, 8);
    this.peekBtnIcon.setScale(0.11).setPosition(peekX - 28, hudH / 2);
    this.peekBtnText.setPosition(peekX - 10, hudH / 2);
    this.peekBtnZone.setPosition(peekX, hudH / 2).setSize(92, 34);

    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(0x2c201b, 0.96);
    this.muteBtnBg.fillRoundedRect(muteX - 30, hudH / 2 - 17, 60, 34, 8);
    this.muteBtnBg.lineStyle(1.8, 0xd4a44c, 0.95);
    this.muteBtnBg.strokeRoundedRect(muteX - 30, hudH / 2 - 17, 60, 34, 8);
    this.muteBtnText.setPosition(muteX, hudH / 2);
    this.muteBtnZone.setPosition(muteX, hudH / 2).setSize(60, 34);
  }

  private spawnSteamPuff(x: number, y: number, color: number, alpha: number): void {
    const puff = this.add.circle(x, y, Phaser.Math.Between(5, 9), color, alpha);
    this.tweens.add({
      targets: puff,
      x: x - Phaser.Math.Between(16, 36),
      y: y - Phaser.Math.Between(22, 44),
      scale: 2.0,
      alpha: 0,
      duration: 800,
      ease: 'Sine.easeOut',
      onComplete: () => puff.destroy(),
    });
  }

  private relayout(w: number, h: number): void {
    const isPortrait = h > w;
    const isCompactH = h < 480;
    const hudH = 54;

    // 1. Cover-scale backdrop
    const bgScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);

    // 2. Top HUD Bar (with left safe inset on phone/narrow screens for host Play menu)
    const leftInset = w < 900 ? 54 : 18;
    this.hudBarGfx.clear();
    this.hudBarGfx.fillStyle(0x1f1511, 0.92);
    this.hudBarGfx.fillRect(0, 0, w, hudH);
    this.hudBarGfx.lineStyle(2, 0xc89847, 0.9);
    this.hudBarGfx.lineBetween(0, hudH, w, hudH);

    this.trainProgressText
      .setFontSize(w < 540 ? 12 : 14)
      .setPosition(leftInset, hudH / 2 - 9);
    this.scoreText
      .setFontSize(w < 540 ? 12 : 14)
      .setPosition(leftInset, hudH / 2 + 10);

    const centerHudX = w < 620 ? w * 0.48 : w * 0.46;
    this.timerText
      .setFontSize(w < 540 ? 16 : 19)
      .setPosition(centerHudX - (w < 540 ? 32 : 52), hudH / 2);

    this.patienceLabel.setPosition(centerHudX + (w < 540 ? 38 : 66), hudH / 2 - 8);
    this.drawPatiencePips();
    this.drawHudControls(w);

    // 3. Upper Train Bay
    const bayH = isCompactH ? 74 : isPortrait ? 105 : Math.min(138, h * 0.21);
    this.trackY = hudH + bayH - 14;

    this.trackGfx.clear();
    this.trackGfx.fillStyle(0x281c16, 0.85);
    this.trackGfx.fillRect(0, this.trackY - 6, w, 14);
    this.trackGfx.lineStyle(2, 0xc99c4e, 0.8);
    this.trackGfx.lineBetween(0, this.trackY - 4, w, this.trackY - 4);
    this.trackGfx.lineBetween(0, this.trackY + 4, w, this.trackY + 4);

    const trainScale = Math.min(0.46, Math.max(0.24, bayH / 250));
    this.expressTrain.setScale(trainScale).setY(this.trackY + 4);
    this.commuterTrain.setScale(trainScale * 0.88).setY(this.trackY - 10);
    this.drawSignalPost();

    // 4. Lower Synchronizer Deck backdrop tint for crisp readability
    const deckTop = hudH + bayH + 4;
    const deckH = h - deckTop;
    this.deckOverlay.clear();
    this.deckOverlay.fillStyle(0x19120f, 0.80);
    this.deckOverlay.fillRect(0, deckTop, w, deckH);
    this.deckOverlay.lineStyle(2, 0x8f6b3a, 0.7);
    this.deckOverlay.lineBetween(0, deckTop, w, deckTop);

    // 5. Arrange Timetable Board, Dispatch Button, and Clock(s)
    if (!isPortrait) {
      // LANDSCAPE LAYOUT: Left = Timetable + Dispatch, Right = 1 or 2 Master Clocks
      const pad = isCompactH ? 12 : 20;
      const leftColW = Math.min(390, Math.max(255, w * 0.36));
      const boardX = pad + leftColW / 2;
      const dispatchH = isCompactH ? 42 : 52;
      const boardH = Math.max(150, deckH - dispatchH - pad * 2.4);
      const boardY = deckTop + pad + boardH / 2;

      this.drawTimetableBoard(boardX, boardY, leftColW, boardH, isCompactH);

      const dispY = deckTop + deckH - pad - dispatchH / 2;
      this.dispatchRect = { x: boardX, y: dispY, w: leftColW, h: dispatchH };
      this.dispatchText.setFontSize(isCompactH ? 17 : 21).setPosition(boardX, dispY);
      this.dispatchZone.setPosition(boardX, dispY).setSize(leftColW, dispatchH);
      this.drawDispatchButton(false);

      // Right region for 1 or 2 Analog Clocks
      const rightLeft = pad + leftColW + pad;
      const rightW = w - rightLeft - pad;
      const clockCenterY = deckTop + deckH * 0.50 + 4;

      if (this.clocks.length === 1) {
        const maxDial = Math.min(rightW * 0.72, deckH - 122, 290);
        this.clocks[0].setPosition(rightLeft + rightW / 2, clockCenterY);
        this.clocks[0].resizeDial(maxDial);
      } else if (this.clocks.length === 2) {
        const slotW = rightW / 2;
        const maxDial = Math.min(slotW * 0.80, deckH - 122, 228);
        this.clocks[0].setPosition(rightLeft + slotW * 0.5, clockCenterY);
        this.clocks[0].resizeDial(maxDial);
        this.clocks[1].setPosition(rightLeft + slotW * 1.5, clockCenterY);
        this.clocks[1].resizeDial(maxDial);
      }
    } else {
      // PORTRAIT LAYOUT: Top = Timetable, Middle = Clock(s), Bottom = Dispatch
      const pad = 12;
      const boardW = w - pad * 2;
      const boardH = Math.min(148, deckH * 0.28);
      const boardY = deckTop + pad + boardH / 2;

      this.drawTimetableBoard(w / 2, boardY, boardW, boardH, true);

      const dispatchH = 50;
      const dispY = h - pad - dispatchH / 2;
      this.dispatchRect = { x: w / 2, y: dispY, w: Math.min(320, boardW), h: dispatchH };
      this.dispatchText.setFontSize(20).setPosition(w / 2, dispY);
      this.dispatchZone.setPosition(w / 2, dispY).setSize(this.dispatchRect.w, dispatchH);
      this.drawDispatchButton(false);

      const clocksTop = boardY + boardH / 2 + 12;
      const clocksBottom = dispY - dispatchH / 2 - 10;
      const clocksH = Math.max(180, clocksBottom - clocksTop);
      const clockCenterY = clocksTop + clocksH * 0.50;

      if (this.clocks.length === 1) {
        const maxDial = Math.min(w * 0.62, clocksH - 110, 235);
        this.clocks[0].setPosition(w / 2, clockCenterY);
        this.clocks[0].resizeDial(maxDial);
      } else if (this.clocks.length === 2) {
        const maxDial = Math.min(w * 0.42, clocksH - 110, 175);
        this.clocks[0].setPosition(w * 0.27, clockCenterY);
        this.clocks[0].resizeDial(maxDial);
        this.clocks[1].setPosition(w * 0.73, clockCenterY);
        this.clocks[1].resizeDial(maxDial);
      }
    }
  }

  private drawTimetableBoard(cx: number, cy: number, bw: number, bh: number, compact: boolean): void {
    this.boardGfx.clear();
    this.boardGfx.fillStyle(0x231915, 0.95);
    this.boardGfx.fillRoundedRect(cx - bw / 2, cy - bh / 2, bw, bh, 12);
    this.boardGfx.lineStyle(2.5, 0xc89847, 0.95);
    this.boardGfx.strokeRoundedRect(cx - bw / 2, cy - bh / 2, bw, bh, 12);

    // Decorative brass corner rivets
    const rx = bw / 2 - 10;
    const ry = bh / 2 - 10;
    this.boardGfx.fillStyle(0xd9a84e, 0.9);
    for (const [dx, dy] of [[-rx, -ry], [rx, -ry], [-rx, ry], [rx, ry]]) {
      this.boardGfx.fillCircle(cx + dx, cy + dy, 3);
    }

    // Decorative brass horizontal divider lines
    const divTopY = cy - bh / 2 + (compact ? 70 : 104);
    const divBotY = cy + bh / 2 - (compact ? 42 : 60);
    this.boardGfx.lineStyle(1.2, 0xc89847, 0.45);
    this.boardGfx.lineBetween(cx - bw / 2 + 18, divTopY, cx + bw / 2 - 18, divTopY);
    this.boardGfx.lineBetween(cx - bw / 2 + 18, divBotY, cx + bw / 2 - 18, divBotY);

    // Mode badge pill
    const badgeY = cy - bh / 2 + (compact ? 20 : 28);
    const badgeW = Math.min(bw - 36, 184);
    this.badgeGfx.clear();
    this.badgeGfx.fillStyle(0xe5b254, 1);
    this.badgeGfx.fillRoundedRect(cx - badgeW / 2, badgeY - 11, badgeW, 22, 6);
    this.badgeText.setFontSize(compact ? 10 : 12).setPosition(cx, badgeY);

    this.trainNameText
      .setFontSize(compact ? 18 : 25)
      .setPosition(cx, badgeY + (compact ? 22 : 34));

    this.routeText
      .setFontSize(compact ? 11 : 13)
      .setPosition(cx, badgeY + (compact ? 40 : 58));

    const midY = (divTopY + divBotY) / 2;
    this.headlineText
      .setFontSize(compact ? 18 : 27)
      .setWordWrapWidth(bw - 26)
      .setPosition(cx, midY - (compact ? 14 : 24));

    this.sublineText
      .setFontSize(compact ? 12 : 16)
      .setWordWrapWidth(bw - 32)
      .setPosition(cx, midY + (compact ? 14 : 24));

    this.hintText
      .setFontSize(compact ? 12 : 14)
      .setWordWrapWidth(bw - 34)
      .setPosition(cx, cy + bh / 2 - (compact ? 21 : 30));

    if (this.hintText.text.length > 0) {
      this.setHintBanner(this.hintText.text, this.signalState === 'green');
    }

    this.stampContainer.setPosition(cx + bw * 0.18, midY + (compact ? 14 : 46));
  }

  private syncWindowState(): void {
    const rank = computeTimekeeperRank(this.trainsCompleted, this.score);
    window.game = {
      state: {
        screen: this.screenState,
        score: this.score,
        lives: this.patience,
        patience: this.patience,
        maxPatience: MAX_PATIENCE,
        timeRemaining: Math.round(this.timeRemaining * 10) / 10,
        trainIndex: this.trainNumber,
        totalTrains: SHIFT_GOAL_TRAINS,
        streak: this.streak,
        peekEnabled: this.peekEnabled,
        clockTimes: this.clocks.map((c) => c.getMinutes()),
        targetTimes: this.currentChallenge?.clocks.map((t) => t.targetMinutes) ?? [],
        player: {
          x: Math.round(this.expressTrain?.x ?? 0),
          y: Math.round(this.expressTrain?.y ?? 0),
          rank,
        },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          this.update(0, 16.6667);
        }
      },
      pause: () => this.scene.pause(),
      resume: () => this.scene.resume(),
      setClockTime: (idx: number, totalMinutes: number) => {
        if (this.clocks[idx]) {
          this.clocks[idx].setTime(totalMinutes, false);
          this.syncWindowState();
        }
      },
      dispatch: () => this.handleDispatch(),
    };
  }
}
