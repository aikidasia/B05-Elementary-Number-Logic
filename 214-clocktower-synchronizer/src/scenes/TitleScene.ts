import Phaser from 'phaser';
import { SaveData } from '../types';
import { soundManager } from '../audio/SoundManager';
import { isCoarsePointer, pulseHaptic } from '../platform';

export class TitleScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private vignette!: Phaser.GameObjects.Graphics;
  private trackLine!: Phaser.GameObjects.Graphics;
  private expressTrain!: Phaser.GameObjects.Image;
  private commuterTrain!: Phaser.GameObjects.Image;
  private timekeeper!: Phaser.GameObjects.Image;
  private chronometerIcon!: Phaser.GameObjects.Image;

  private crestGfx!: Phaser.GameObjects.Graphics;
  private titleText!: Phaser.GameObjects.Text;
  private subtitleText!: Phaser.GameObjects.Text;
  private descText!: Phaser.GameObjects.Text;
  private bestScoreText!: Phaser.GameObjects.Text;

  private startBtnBg!: Phaser.GameObjects.Graphics;
  private startBtnText!: Phaser.GameObjects.Text;
  private startBtnZone!: Phaser.GameObjects.Zone;
  private startBtnRect = { x: 0, y: 0, w: 220, h: 56 };

  private muteBtnBg!: Phaser.GameObjects.Graphics;
  private muteBtnText!: Phaser.GameObjects.Text;
  private muteBtnZone!: Phaser.GameObjects.Zone;

  private steamTimer = 0;
  private bobTimer = 0;
  private _starting = false;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'TitleScene' });
  }

  public init(): void {
    this._starting = false;
    this.steamTimer = 0;
    this.bobTimer = 0;
  }

  public create(): void {
    this._starting = false;

    this.bg = this.add.image(0, 0, 'station_backdrop').setOrigin(0.5);
    this.vignette = this.add.graphics();
    this.trackLine = this.add.graphics();

    this.expressTrain = this.add.image(0, 0, 'train_express').setOrigin(0.5, 0.85);
    this.commuterTrain = this.add.image(0, 0, 'train_commuter').setOrigin(0.5, 0.85);
    this.timekeeper = this.add.image(0, 0, 'timekeeper').setOrigin(0.5, 1);

    this.crestGfx = this.add.graphics();
    this.chronometerIcon = this.add.image(0, 0, 'pocket_chronometer').setOrigin(0.5);

    this.titleText = this.add
      .text(0, 0, 'CLOCKTOWER\nSYNCHRONIZER', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '44px',
        fontStyle: 'bold',
        color: '#fff4da',
        align: 'center',
        lineSpacing: -4,
        stroke: '#24140e',
        strokeThickness: 6,
      })
      .setOrigin(0.5);

    this.subtitleText = this.add
      .text(0, 0, 'EUROPEAN RAILWAY TIMEKEEPER', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#f2c66d',
        letterSpacing: 2,
      })
      .setOrigin(0.5);

    const hintVerb = isCoarsePointer() ? 'Drag the brass hands' : 'Spin the brass clock hands';
    this.descText = this.add
      .text(
        0,
        0,
        `${hintVerb} to match schedules\nand elapsed travel times so trains depart safely!`,
        {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '17px',
          color: '#f5e6cc',
          align: 'center',
          lineSpacing: 3,
        }
      )
      .setOrigin(0.5);

    const save = this.registry.get('saveData') as SaveData | undefined;
    const bestLabel =
      save && save.bestScore > 0
        ? `BEST SHIFT: ${save.bestScore} PTS (${save.bestTrains} TRAINS)`
        : 'GRADE 2 & 3 TELLING TIME PUZZLE';
    this.bestScoreText = this.add
      .text(0, 0, bestLabel, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#d9b578',
      })
      .setOrigin(0.5);

    // Ornate Start Shift button
    this.startBtnBg = this.add.graphics();
    this.startBtnText = this.add
      .text(0, 0, 'START SHIFT', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '23px',
        fontStyle: 'bold',
        color: '#25140c',
      })
      .setOrigin(0.5);
    this.startBtnZone = this.add.zone(0, 0, 220, 56).setInteractive({ useHandCursor: true });

    this.startBtnZone.on('pointerover', () => this.drawStartButton(true));
    this.startBtnZone.on('pointerout', () => this.drawStartButton(false));
    this.startBtnZone.on('pointerdown', () => this.beginShift());

    // Mute toggle button in top-right
    this.muteBtnBg = this.add.graphics();
    this.muteBtnText = this.add
      .text(0, 0, soundManager.isMuted() ? 'SOUND: OFF' : 'SOUND: ON', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#f7e6c4',
      })
      .setOrigin(0.5);
    this.muteBtnZone = this.add.zone(0, 0, 108, 38).setInteractive({ useHandCursor: true });
    this.muteBtnZone.on('pointerdown', () => {
      soundManager.unlockAndStartBgm(this);
      const muted = soundManager.toggleMute(this);
      this.muteBtnText.setText(muted ? 'SOUND: OFF' : 'SOUND: ON');
      soundManager.playSfx(this, 'sfx_click', 0.4);
    });

    // Keyboard shortcut to start
    this.input.keyboard?.on('keydown-ENTER', () => this.beginShift());
    this.input.keyboard?.on('keydown-SPACE', () => this.beginShift());

    // Register global state handle for title
    this.syncWindowState();

    this.relayout(this.scale.width, this.scale.height);
    this.expressTrain.x = -120;
    this.commuterTrain.x = this.scale.width + 160;

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.relayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
    });
  }

  public beginShift(): void {
    if (this._starting) return;
    this._starting = true;
    soundManager.unlockAndStartBgm(this);
    soundManager.playSfx(this, 'sfx_bell', 0.5);
    pulseHaptic(15);
    this.scene.start('PlayScene');
  }

  public override update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.bobTimer += dt;
    this.steamTimer += dt;

    const w = this.scale.width;
    this.expressTrain.x += 74 * dt;
    if (this.expressTrain.x > w + 260) {
      this.expressTrain.x = -260;
    }

    this.commuterTrain.x -= 58 * dt;
    if (this.commuterTrain.x < -260) {
      this.commuterTrain.x = w + 260;
    }

    // Gentle idle motion for timekeeper
    this.timekeeper.setRotation(Math.sin(this.bobTimer * 1.6) * 0.015);

    if (this.steamTimer >= 0.42) {
      this.steamTimer = 0;
      this.spawnSteamPuff(this.expressTrain.x + this.expressTrain.displayWidth * 0.31, this.expressTrain.y - this.expressTrain.displayHeight * 0.72);
    }
  }

  private spawnSteamPuff(x: number, y: number): void {
    const puff = this.add.circle(x, y, Phaser.Math.Between(6, 11), 0xfff8eb, 0.55);
    this.tweens.add({
      targets: puff,
      x: x - Phaser.Math.Between(22, 46),
      y: y - Phaser.Math.Between(28, 52),
      scale: 2.1,
      alpha: 0,
      duration: 950,
      ease: 'Sine.easeOut',
      onComplete: () => puff.destroy(),
    });
  }

  private relayout(w: number, h: number): void {
    const isPortrait = h > w;
    const isCompact = w < 640 || h < 450;

    // Cover-scale backdrop
    const scale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(scale);

    // Warm atmospheric vignette
    this.vignette.clear();
    this.vignette.fillStyle(0x160e0a, 0.44);
    this.vignette.fillRect(0, 0, w, h);

    // Subtle railway track band in lower third
    const trackY = isPortrait ? h * 0.86 : h * 0.84;
    this.trackLine.clear();
    this.trackLine.fillStyle(0x281c16, 0.8);
    this.trackLine.fillRect(0, trackY - 6, w, 14);
    this.trackLine.lineStyle(2, 0xc99c4e, 0.75);
    this.trackLine.lineBetween(0, trackY - 4, w, trackY - 4);
    this.trackLine.lineBetween(0, trackY + 4, w, trackY + 4);

    const trainScale = Math.min(0.62, Math.max(0.32, w / 1950));
    this.expressTrain.setScale(trainScale).setY(trackY + 4);
    this.commuterTrain.setScale(trainScale * 0.86).setY(trackY - 12);

    // Timekeeper character on right in landscape, or tucked lower-right in portrait
    const tkScale = isPortrait
      ? Math.min(0.46, (h * 0.25) / 512)
      : Math.min(0.76, (h * 0.56) / 512);
    this.timekeeper
      .setScale(tkScale)
      .setPosition(isPortrait ? w * 0.84 : w * 0.82, trackY + 6)
      .setVisible(w >= 460 || isPortrait);

    // Centerpiece ornate crest card
    const cardW = Math.min(isPortrait ? w - 32 : 520, w - 32);
    const cardH = isCompact ? Math.min(h * 0.84, 326) : Math.min(h * 0.68, 380);
    const cardX = isPortrait || w < 760 ? w / 2 : w * 0.42;
    const cardY = isCompact ? h * 0.49 : h * 0.45;

    this.crestGfx.clear();
    this.crestGfx.fillStyle(0x241713, 0.90);
    this.crestGfx.fillRoundedRect(cardX - cardW / 2, cardY - cardH / 2, cardW, cardH, 16);
    this.crestGfx.lineStyle(3, 0xd4a44c, 0.98);
    this.crestGfx.strokeRoundedRect(cardX - cardW / 2, cardY - cardH / 2, cardW, cardH, 16);
    this.crestGfx.lineStyle(1.5, 0x8b2e2e, 0.85);
    this.crestGfx.strokeRoundedRect(cardX - cardW / 2 + 7, cardY - cardH / 2 + 7, cardW - 14, cardH - 14, 12);

    // Pocket chronometer emblem at top of crest
    const iconScale = isCompact ? 0.18 : 0.27;
    this.chronometerIcon.setScale(iconScale).setPosition(cardX, cardY - cardH / 2 + (isCompact ? 30 : 44));

    this.titleText
      .setFontSize(isCompact ? 26 : 40)
      .setPosition(cardX, cardY - cardH * (isCompact ? 0.18 : 0.14));

    this.subtitleText
      .setFontSize(isCompact ? 10 : 12)
      .setPosition(cardX, cardY + cardH * (isCompact ? 0.01 : 0.06));

    this.descText
      .setFontSize(isCompact ? 12 : 16)
      .setWordWrapWidth(cardW - 44)
      .setPosition(cardX, cardY + cardH * (isCompact ? 0.13 : 0.19));

    // Start button
    const btnW = isCompact ? 196 : 230;
    const btnH = isCompact ? 44 : 54;
    const btnY = cardY + cardH * (isCompact ? 0.31 : 0.33);
    this.startBtnRect = { x: cardX, y: btnY, w: btnW, h: btnH };
    this.startBtnText.setFontSize(isCompact ? 18 : 23).setPosition(cardX, btnY);
    this.startBtnZone.setPosition(cardX, btnY).setSize(btnW, btnH);
    this.drawStartButton(false);

    // Push bestScoreText nicely below button
    this.bestScoreText
      .setFontSize(isCompact ? 10 : 12)
      .setPosition(cardX, btnY + btnH / 2 + (isCompact ? 14 : 16));

    // Mute button top-right with safe margin
    const mx = w - 70;
    const my = 32;
    this.muteBtnBg.clear();
    this.muteBtnBg.fillStyle(0x281c17, 0.9);
    this.muteBtnBg.fillRoundedRect(mx - 54, my - 18, 108, 36, 8);
    this.muteBtnBg.lineStyle(1.8, 0xd4a44c, 0.9);
    this.muteBtnBg.strokeRoundedRect(mx - 54, my - 18, 108, 36, 8);
    this.muteBtnText.setPosition(mx, my);
    this.muteBtnZone.setPosition(mx, my).setSize(108, 36);
  }

  private drawStartButton(hover: boolean): void {
    const { x, y, w, h } = this.startBtnRect;
    this.startBtnBg.clear();
    this.startBtnBg.fillStyle(hover ? 0xf6cf74 : 0xdfa94c, 1);
    this.startBtnBg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 10);
    this.startBtnBg.lineStyle(2.5, 0xfff1c9, 0.95);
    this.startBtnBg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 10);
  }

  private syncWindowState(): void {
    window.game = {
      state: {
        screen: 'title',
        score: 0,
        lives: 5,
        patience: 5,
        maxPatience: 5,
        timeRemaining: 120,
        trainIndex: 0,
        totalTrains: 10,
        streak: 0,
        peekEnabled: false,
        clockTimes: [],
        targetTimes: [],
        player: { x: 0, y: 0, rank: 'Apprentice Wind-Up' },
      },
      sim: (seconds: number) => {
        const steps = Math.max(1, Math.round(seconds * 60));
        for (let i = 0; i < steps; i++) {
          this.update(0, 16.6667);
        }
      },
      pause: () => this.scene.pause(),
      resume: () => this.scene.resume(),
      startGame: () => this.beginShift(),
    };
  }
}
