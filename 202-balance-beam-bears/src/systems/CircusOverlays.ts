import Phaser from 'phaser';
import { COLORS, HATS, HEX } from '../data/gameData';
import { ComparisonSymbol, DoveQuestion } from '../types';
import { circusAudio } from './audio';
import { getSaveData, persistSaveData } from './storage';

export interface OverlayCallbacks {
  onStartGame: () => void;
  onRestartGame: () => void;
  onHatChanged: (hatId: string) => void;
  onToggleMute: () => boolean;
  onDoveAnswered: (correct: boolean, reward: number) => void;
  onModalStateChanged: (isOpen: boolean) => void;
}

export class CircusOverlays {
  private scene: Phaser.Scene;
  private cb: OverlayCallbacks;

  // Title overlay
  private titleGroup: Phaser.GameObjects.Container;
  private titleBgBanner: Phaser.GameObjects.Graphics;
  private titleText: Phaser.GameObjects.Text;
  private subtitleText: Phaser.GameObjects.Text;
  private playBtn: Phaser.GameObjects.Container;
  private titleHatBtn: Phaser.GameObjects.Container;

  // Gameplay HUD
  private hudGroup: Phaser.GameObjects.Container;
  private scorePill: Phaser.GameObjects.Container;
  private scoreText: Phaser.GameObjects.Text;
  private livesText: Phaser.GameObjects.Text;
  private ticketPill: Phaser.GameObjects.Container;
  private ticketText: Phaser.GameObjects.Text;
  private roundBanner: Phaser.GameObjects.Container;
  private roundBannerBg: Phaser.GameObjects.Graphics;
  private roundBannerText: Phaser.GameObjects.Text;
  private timerBarBg: Phaser.GameObjects.Graphics;
  private timerBarFill: Phaser.GameObjects.Graphics;
  private timerLabel: Phaser.GameObjects.Text;
  private hudHatBtn: Phaser.GameObjects.Container;
  private muteBtn: Phaser.GameObjects.Container;
  private muteText: Phaser.GameObjects.Text;

  // Toast feedback banner
  private toastContainer: Phaser.GameObjects.Container;
  private toastBg: Phaser.GameObjects.Graphics;
  private toastText: Phaser.GameObjects.Text;

  // Modals
  private hatModal: Phaser.GameObjects.Container | null = null;
  private doveModal: Phaser.GameObjects.Container | null = null;
  private gameOverGroup: Phaser.GameObjects.Container | null = null;

  public hatShopOpen = false;
  public doveModalOpen = false;

  private lastW = 1280;
  private lastH = 720;

  constructor(scene: Phaser.Scene, callbacks: OverlayCallbacks) {
    this.scene = scene;
    this.cb = callbacks;

    // 1. Title Overlay (rendered over live animated stage)
    this.titleGroup = scene.add.container(0, 0).setDepth(60);
    this.titleBgBanner = scene.add.graphics();
    this.titleText = scene.add
      .text(0, 0, 'BALANCE BEAM BEARS', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '52px',
        color: HEX.goldBright,
        stroke: HEX.ink,
        strokeThickness: 8,
        shadow: { offsetX: 0, offsetY: 5, color: '#2b1810', blur: 6, fill: true },
      })
      .setOrigin(0.5);

    this.subtitleText = scene.add
      .text(0, 0, 'Lock the seesaw with <  >  =  before the acrobats jump!', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '19px',
        color: HEX.ivory,
        stroke: HEX.ink,
        strokeThickness: 5,
      })
      .setOrigin(0.5);

    this.playBtn = this.makePillButton('PLAY SHOW', 220, 62, COLORS.crimson, HEX.ivory, 28, () => {
      circusAudio.unlockAndStartBgm();
      circusAudio.playSfx('click');
      this.cb.onStartGame();
    });

    this.titleHatBtn = this.makePillButton('HAT SHOP', 160, 48, COLORS.gold, HEX.ink, 20, () => {
      circusAudio.unlockAndStartBgm();
      circusAudio.playSfx('click');
      this.openHatShop();
    });

    this.titleGroup.add([this.titleBgBanner, this.titleText, this.subtitleText, this.playBtn, this.titleHatBtn]);

    // 2. Gameplay HUD
    this.hudGroup = scene.add.container(0, 0).setDepth(50).setVisible(false);

    // Score & Hearts Pill (top-left, clear of host Play menu)
    this.scorePill = scene.add.container(0, 0);
    const spBg = scene.add.graphics();
    spBg.fillStyle(COLORS.ink, 0.85);
    spBg.fillRoundedRect(0, 0, 210, 48, 16);
    spBg.lineStyle(3, COLORS.gold, 1);
    spBg.strokeRoundedRect(0, 0, 210, 48, 16);
    this.scoreText = scene.add
      .text(14, 24, 'SCORE 0', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: HEX.goldBright,
      })
      .setOrigin(0, 0.5);
    this.livesText = scene.add
      .text(196, 24, '★★★', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '20px',
        color: '#ff6b6b',
      })
      .setOrigin(1, 0.5);
    this.scorePill.add([spBg, this.scoreText, this.livesText]);

    // Round / Objective + Timer Banner (top-center)
    this.roundBanner = scene.add.container(0, 0);
    this.roundBannerBg = scene.add.graphics();
    this.roundBannerText = scene.add
      .text(0, -10, 'ROUND 1 • COMPARE', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '19px',
        color: HEX.ivory,
      })
      .setOrigin(0.5);
    this.timerBarBg = scene.add.graphics();
    this.timerBarFill = scene.add.graphics();
    this.timerLabel = scene.add
      .text(0, 14, '18s', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '12px',
        color: HEX.cream,
      })
      .setOrigin(0.5);
    this.roundBanner.add([this.roundBannerBg, this.roundBannerText, this.timerBarBg, this.timerBarFill, this.timerLabel]);

    // Ticket Pill + Hat Shop + Mute (top-right)
    this.ticketPill = scene.add.container(0, 0);
    const tpBg = scene.add.graphics();
    tpBg.fillStyle(COLORS.ink, 0.85);
    tpBg.fillRoundedRect(0, 0, 108, 48, 16);
    tpBg.lineStyle(3, COLORS.gold, 1);
    tpBg.strokeRoundedRect(0, 0, 108, 48, 16);
    const tIcon = scene.add.image(28, 24, 'ticket_icon').setScale(0.15);
    this.ticketText = scene.add
      .text(50, 24, String(getSaveData().tickets), {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '22px',
        color: HEX.goldBright,
      })
      .setOrigin(0, 0.5);
    this.ticketPill.add([tpBg, tIcon, this.ticketText]);

    this.hudHatBtn = this.makePillButton('HATS', 84, 46, COLORS.gold, HEX.ink, 18, () => {
      circusAudio.unlockAndStartBgm();
      circusAudio.playSfx('click');
      this.openHatShop();
    });

    this.muteBtn = this.makePillButton('SFX', 68, 46, COLORS.cream, HEX.ink, 16, () => {
      circusAudio.unlockAndStartBgm();
      const muted = this.cb.onToggleMute();
      this.muteText.setText(muted ? 'MUTE' : 'SFX');
    });
    this.muteText = this.muteBtn.getAt(1) as Phaser.GameObjects.Text;

    this.hudGroup.add([this.scorePill, this.roundBanner, this.ticketPill, this.hudHatBtn, this.muteBtn]);

    // 3. Feedback Toast Banner
    this.toastContainer = scene.add.container(0, 0).setDepth(58).setAlpha(0);
    this.toastBg = scene.add.graphics();
    this.toastText = scene.add
      .text(0, 0, '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '24px',
        color: HEX.ivory,
        stroke: HEX.ink,
        strokeThickness: 4,
      })
      .setOrigin(0.5);
    this.toastContainer.add([this.toastBg, this.toastText]);
  }

  private makePillButton(
    label: string,
    w: number,
    h: number,
    fillColor: number,
    textColor: string,
    fontSize: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.scene.add.container(0, 0);
    const bg = this.scene.add.graphics();
    const draw = (hover: boolean) => {
      bg.clear();
      bg.fillStyle(COLORS.ink, 0.35);
      bg.fillRoundedRect(-w / 2, -h / 2 + 4, w, h, h / 2);
      bg.fillStyle(fillColor, 1);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      bg.lineStyle(3, hover ? COLORS.goldBright : COLORS.ink, 1);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
    };
    draw(false);

    const txt = this.scene.add
      .text(0, 0, label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: `${fontSize}px`,
        color: textColor,
      })
      .setOrigin(0.5);

    c.add([bg, txt]);
    c.setSize(w, h);
    c.setInteractive({ useHandCursor: true });
    c.on('pointerover', () => draw(true));
    c.on('pointerout', () => draw(false));
    c.on('pointerdown', () => {
      this.scene.tweens.add({
        targets: c,
        scaleX: c.scaleX * 0.93,
        scaleY: c.scaleY * 0.93,
        duration: 70,
        yoyo: true,
      });
      onClick();
    });
    return c;
  }

  public layout(w: number, h: number): void {
    this.lastW = w;
    this.lastH = h;
    const compact = w < 900 || h < 450;
    const hudScale = compact ? Math.min(0.84, w / 960) : 1;
    const safeTop = compact ? 10 : 16;
    const safeLeft = compact ? 54 : 20; // leave room for host Play menu on phones
    const safeRight = compact ? 14 : 20;

    // Title layout
    const titleY = compact ? h * 0.24 : h * 0.23;
    this.titleText.setPosition(w / 2, titleY);
    this.titleText.setFontSize(compact ? '36px' : '56px');

    this.subtitleText.setPosition(w / 2, titleY + (compact ? 36 : 52));
    this.subtitleText.setFontSize(compact ? '15px' : '20px');

    this.titleBgBanner.clear();
    const bannerW = Math.min(w - 28, compact ? 520 : 710);
    const bannerH = compact ? 96 : 126;
    this.titleBgBanner.fillStyle(COLORS.crimsonDark, 0.92);
    this.titleBgBanner.fillRoundedRect(w / 2 - bannerW / 2, titleY - bannerH * 0.42, bannerW, bannerH, 24);
    this.titleBgBanner.lineStyle(4, COLORS.gold, 1);
    this.titleBgBanner.strokeRoundedRect(w / 2 - bannerW / 2, titleY - bannerH * 0.42, bannerW, bannerH, 24);

    this.playBtn.setPosition(w / 2, compact ? h * 0.78 : h * 0.79);
    this.playBtn.setScale(compact ? 0.88 : 1);

    this.titleHatBtn.setPosition(w / 2 + (compact ? 190 : 230), compact ? h * 0.78 : h * 0.79);
    this.titleHatBtn.setScale(compact ? 0.84 : 1);

    // HUD layout
    this.scorePill.setPosition(safeLeft, safeTop).setScale(hudScale);
    this.roundBanner.setPosition(w / 2, safeTop + 26 * hudScale).setScale(hudScale);

    this.muteBtn.setPosition(w - safeRight - 34 * hudScale, safeTop + 24 * hudScale).setScale(hudScale);
    this.hudHatBtn.setPosition(w - safeRight - 118 * hudScale, safeTop + 24 * hudScale).setScale(hudScale);
    this.ticketPill.setPosition(w - safeRight - 278 * hudScale, safeTop).setScale(hudScale);

    // Toast
    this.toastContainer.setPosition(w / 2, compact ? h * 0.25 : h * 0.22).setScale(compact ? 0.85 : 1);

    // Reflow open modals if viewport changed
    if (this.hatModal) {
      this.closeHatShop();
      this.openHatShop();
    }
    if (this.gameOverGroup) {
      this.gameOverGroup.setPosition(w / 2, h / 2).setScale(compact ? 0.84 : 1);
    }
  }

  public showTitle(): void {
    this.closeAllModals();
    this.hideGameOver();
    this.titleGroup.setVisible(true);
    this.hudGroup.setVisible(false);
  }

  public showPlaying(): void {
    this.closeAllModals();
    this.hideGameOver();
    this.titleGroup.setVisible(false);
    this.hudGroup.setVisible(true);
    this.muteText.setText(circusAudio.isMuted() ? 'MUTE' : 'SFX');
  }

  public updateHud(
    score: number,
    lives: number,
    tickets: number,
    round: number,
    mode: 'compare' | 'equalize',
    timeLeft: number,
    timeLimit: number
  ): void {
    this.scoreText.setText(`SCORE ${score}`);
    this.livesText.setText('★'.repeat(Math.max(0, lives)) + '☆'.repeat(Math.max(0, 3 - lives)));
    this.ticketText.setText(String(tickets));

    const label = mode === 'equalize' ? `ROUND ${round} • MAKE EQUAL (=)` : `ROUND ${round} • COMPARE (< > =)`;
    this.roundBannerText.setText(label);

    const bw = 270;
    const bh = 52;
    this.roundBannerBg.clear();
    this.roundBannerBg.fillStyle(COLORS.ink, 0.85);
    this.roundBannerBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 16);
    this.roundBannerBg.lineStyle(3, mode === 'equalize' ? COLORS.mint : COLORS.gold, 1);
    this.roundBannerBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 16);

    const barW = 210;
    const barH = 10;
    const ratio = Phaser.Math.Clamp(timeLeft / Math.max(1, timeLimit), 0, 1);
    this.timerBarBg.clear();
    this.timerBarBg.fillStyle(0x2b1810, 1);
    this.timerBarBg.fillRoundedRect(-barW / 2, 8, barW, barH, 5);

    this.timerBarFill.clear();
    const fillColor = ratio > 0.35 ? COLORS.mint : ratio > 0.18 ? COLORS.goldBright : COLORS.crimson;
    this.timerBarFill.fillStyle(fillColor, 1);
    this.timerBarFill.fillRoundedRect(-barW / 2, 8, Math.max(6, barW * ratio), barH, 5);
    this.timerLabel.setText(`${Math.ceil(timeLeft)}s`);
  }

  public showToast(message: string, color: number = COLORS.crimson): void {
    this.toastText.setText(message);
    const padX = 28;
    const w = Math.max(220, this.toastText.width + padX * 2);
    const h = 48;
    this.toastBg.clear();
    this.toastBg.fillStyle(color, 0.96);
    this.toastBg.fillRoundedRect(-w / 2, -h / 2, w, h, 24);
    this.toastBg.lineStyle(3, COLORS.goldBright, 1);
    this.toastBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 24);

    this.scene.tweens.killTweensOf(this.toastContainer);
    this.toastContainer.setAlpha(0);
    this.scene.tweens.add({
      targets: this.toastContainer,
      alpha: 1,
      duration: 180,
      hold: 1550,
      yoyo: true,
    });
  }

  public openHatShop(): void {
    if (this.hatModal) return;
    this.closeDoveModal();
    this.hatShopOpen = true;
    this.cb.onModalStateChanged(true);

    const w = this.lastW;
    const h = this.lastH;
    const compact = w < 900 || h < 450;
    const panelW = Math.min(w - 32, 680);
    const panelH = Math.min(h - 32, 360);

    const modal = this.scene.add.container(w / 2, h / 2).setDepth(80);
    const dim = this.scene.add.rectangle(0, 0, w * 2, h * 2, 0x1a0d08, 0.65).setInteractive();
    const panel = this.scene.add.graphics();
    panel.fillStyle(COLORS.ivory, 1);
    panel.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 24);
    panel.lineStyle(5, COLORS.crimson, 1);
    panel.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 24);

    const save = getSaveData();
    const header = this.scene.add
      .text(-panelW / 2 + 24, -panelH / 2 + 26, 'CIRCUS HAT BOUTIQUE', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '24px' : '30px',
        color: HEX.crimsonDark,
      })
      .setOrigin(0, 0.5);

    const tCount = this.scene.add
      .text(panelW / 2 - 96, -panelH / 2 + 26, `Tickets: ${save.tickets}`, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '18px' : '22px',
        color: HEX.woodDark,
      })
      .setOrigin(1, 0.5);

    const closeBtn = this.makePillButton('CLOSE', 78, 38, COLORS.crimson, HEX.ivory, 16, () => {
      circusAudio.playSfx('click');
      this.closeHatShop();
    });
    closeBtn.setPosition(panelW / 2 - 50, -panelH / 2 + 26);

    modal.add([dim, panel, header, tCount, closeBtn]);

    // 5 hat cards in a clean horizontal row
    const cardCount = HATS.length;
    const gap = 10;
    const cardW = Math.floor((panelW - 44 - gap * (cardCount - 1)) / cardCount);
    const cardH = panelH - 102;
    const startX = -((cardW * cardCount + gap * (cardCount - 1)) / 2) + cardW / 2;

    HATS.forEach((hat, idx) => {
      const cx = startX + idx * (cardW + gap);
      const cy = 20;
      const unlocked = save.unlockedHats.includes(hat.id);
      const equipped = save.equippedHat === hat.id;

      const card = this.scene.add.container(cx, cy);
      const cg = this.scene.add.graphics();
      cg.fillStyle(equipped ? COLORS.goldBright : COLORS.cream, 1);
      cg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);
      cg.lineStyle(3, equipped ? COLORS.crimson : COLORS.woodDark, 1);
      cg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);
      card.add(cg);

      if (hat.frame >= 0) {
        const icon = this.scene.add.image(0, -cardH * 0.16, 'circus_hats', hat.frame).setScale(compact ? 0.15 : 0.19);
        card.add(icon);
      } else {
        const bearIcon = this.scene.add.image(0, -cardH * 0.16, 'circus_bear').setScale(compact ? 0.12 : 0.15);
        card.add(bearIcon);
      }

      const nameTxt = this.scene.add
        .text(0, cardH * 0.14, hat.name, {
          fontFamily: 'LilitaOne, sans-serif',
          fontSize: compact ? '14px' : '16px',
          color: HEX.ink,
          align: 'center',
          wordWrap: { width: cardW - 10 },
        })
        .setOrigin(0.5);
      card.add(nameTxt);

      const actionLabel = equipped ? 'WORN' : unlocked ? 'WEAR' : `${hat.cost} TIX`;
      const actionColor = equipped ? COLORS.mint : unlocked ? COLORS.gold : save.tickets >= hat.cost ? COLORS.crimson : 0x9e9589;
      const actionTextColor = equipped || unlocked ? HEX.ink : HEX.ivory;

      const btn = this.makePillButton(actionLabel, Math.max(76, cardW - 18), 36, actionColor, actionTextColor, 14, () => {
        const cur = getSaveData();
        if (cur.unlockedHats.includes(hat.id)) {
          circusAudio.playSfx('click');
          persistSaveData({ equippedHat: hat.id });
          this.cb.onHatChanged(hat.id);
          this.closeHatShop();
          this.openHatShop();
        } else if (cur.tickets >= hat.cost) {
          circusAudio.playSfx('fanfare', 0.7);
          const nextUnlocked = [...cur.unlockedHats, hat.id];
          persistSaveData({
            tickets: cur.tickets - hat.cost,
            unlockedHats: nextUnlocked,
            equippedHat: hat.id,
          });
          this.cb.onHatChanged(hat.id);
          this.ticketText.setText(String(getSaveData().tickets));
          this.closeHatShop();
          this.openHatShop();
        } else {
          circusAudio.playSfx('boing', 0.6);
          this.showToast(`Need ${hat.cost - cur.tickets} more tickets!`, COLORS.crimsonDark);
        }
      });
      btn.setPosition(0, cardH * 0.36);
      card.add(btn);

      modal.add(card);
    });

    this.hatModal = modal;
  }

  public closeHatShop(): void {
    if (this.hatModal) {
      this.hatModal.destroy();
      this.hatModal = null;
    }
    this.hatShopOpen = false;
    this.cb.onModalStateChanged(this.doveModalOpen);
  }

  public openDoveModal(question: DoveQuestion): void {
    if (this.doveModal) return;
    this.closeHatShop();
    this.doveModalOpen = true;
    this.cb.onModalStateChanged(true);

    const w = this.lastW;
    const h = this.lastH;
    const compact = w < 900 || h < 450;
    const panelW = Math.min(w - 40, 480);
    const panelH = Math.min(h - 40, 300);

    const modal = this.scene.add.container(w / 2, h / 2).setDepth(85);
    const dim = this.scene.add.rectangle(0, 0, w * 2, h * 2, 0x1a0d08, 0.65).setInteractive();
    const panel = this.scene.add.graphics();
    panel.fillStyle(COLORS.ivory, 1);
    panel.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 24);
    panel.lineStyle(5, COLORS.gold, 1);
    panel.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 24);

    const doveIcon = this.scene.add.image(-panelW / 2 + 54, -panelH / 2 + 44, 'circus_dove').setScale(0.18);
    const title = this.scene.add
      .text(14, -panelH / 2 + 38, `MYSTERY BONUS (+${question.reward} TIX!)`, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '20px' : '24px',
        color: HEX.crimson,
      })
      .setOrigin(0.5);

    const promptTxt = this.scene.add
      .text(0, -14, `${question.left}   ?   ${question.right}`, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: compact ? '48px' : '62px',
        color: HEX.ink,
      })
      .setOrigin(0.5);

    const subTxt = this.scene.add
      .text(0, 36, 'Pick the true comparison symbol!', {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: '16px',
        color: HEX.woodDark,
      })
      .setOrigin(0.5);

    modal.add([dim, panel, doveIcon, title, promptTxt, subTxt]);

    const symbols: ComparisonSymbol[] = ['<', '=', '>'];
    symbols.forEach((sym, i) => {
      const bx = (i - 1) * 116;
      const btn = this.makePillButton(sym, 86, 56, COLORS.goldBright, HEX.ink, 34, () => {
        const isCorrect = sym === question.answer;
        this.closeDoveModal();
        this.cb.onDoveAnswered(isCorrect, question.reward);
      });
      btn.setPosition(bx, panelH / 2 - 48);
      modal.add(btn);
    });

    this.doveModal = modal;
  }

  public closeDoveModal(): void {
    if (this.doveModal) {
      this.doveModal.destroy();
      this.doveModal = null;
    }
    this.doveModalOpen = false;
    this.cb.onModalStateChanged(this.hatShopOpen);
  }

  public showGameOver(score: number, highScore: number, ticketsEarned: number): void {
    this.closeAllModals();
    this.hideGameOver();
    this.hudGroup.setVisible(false);

    const w = this.lastW;
    const h = this.lastH;
    const compact = w < 900 || h < 450;
    const panelW = 460;
    const panelH = 310;

    const g = this.scene.add.container(w / 2, h / 2).setDepth(75).setScale(compact ? 0.84 : 1);
    const dim = this.scene.add.rectangle(0, 0, w * 2.5, h * 2.5, 0x1a0d08, 0.6).setInteractive();
    const card = this.scene.add.graphics();
    card.fillStyle(COLORS.ivory, 1);
    card.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 26);
    card.lineStyle(5, COLORS.crimson, 1);
    card.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 26);

    const heading = this.scene.add
      .text(0, -104, 'WHAT A CIRCUS SHOW!', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '34px',
        color: HEX.crimson,
      })
      .setOrigin(0.5);

    const stats = this.scene.add
      .text(
        0,
        -22,
        `Score: ${score}\nBest Score: ${highScore}\nTickets Won: +${ticketsEarned}`,
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '21px',
          color: HEX.ink,
          align: 'center',
          lineSpacing: 8,
        }
      )
      .setOrigin(0.5);

    const replayBtn = this.makePillButton('PLAY AGAIN', 190, 56, COLORS.crimson, HEX.ivory, 24, () => {
      circusAudio.playSfx('click');
      this.cb.onRestartGame();
    });
    replayBtn.setPosition(-96, 94);

    const shopBtn = this.makePillButton('HAT SHOP', 156, 56, COLORS.gold, HEX.ink, 22, () => {
      circusAudio.playSfx('click');
      this.openHatShop();
    });
    shopBtn.setPosition(98, 94);

    g.add([dim, card, heading, stats, replayBtn, shopBtn]);
    this.gameOverGroup = g;
  }

  public hideGameOver(): void {
    if (this.gameOverGroup) {
      this.gameOverGroup.destroy();
      this.gameOverGroup = null;
    }
  }

  public closeAllModals(): void {
    this.closeHatShop();
    this.closeDoveModal();
  }
}
