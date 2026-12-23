import Phaser from 'phaser';
import { audio } from '../audio';
import { sharedState } from '../state';
import { DifficultyMode } from '../types';

export class TitleScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private decorLayer!: Phaser.GameObjects.Container;
  private uiLayer!: Phaser.GameObjects.Container;
  private snowParticles: Array<{ g: Phaser.GameObjects.Arc; vx: number; vy: number }> = [];
  private floatingCrates: Array<{ sprite: Phaser.GameObjects.Image; baseY: number; phase: number }> = [];
  private selectedMode: DifficultyMode = 'standard';
  private starting = false;
  private elapsed = 0;

  constructor() {
    super('TitleScene');
  }

  init(): void {
    this.starting = false;
    this.selectedMode = sharedState.selectedMode;
    this.snowParticles = [];
    this.floatingCrates = [];
    this.elapsed = 0;
  }

  create(): void {
    this.starting = false;
    audio.attach(this);
    sharedState.setScreen('title');

    this.bg = this.add.image(0, 0, 'depot_floor').setOrigin(0.5);
    this.decorLayer = this.add.container(0, 0);
    this.uiLayer = this.add.container(0, 0);

    // Subtle drifting Alpine snow/sawdust motes in background
    for (let i = 0; i < 24; i++) {
      const mote = this.add.circle(
        Phaser.Math.Between(0, this.scale.width),
        Phaser.Math.Between(0, this.scale.height),
        Phaser.Math.FloatBetween(1.5, 3.5),
        0xeaf4ff,
        Phaser.Math.FloatBetween(0.18, 0.45)
      );
      this.decorLayer.add(mote);
      this.snowParticles.push({
        g: mote,
        vx: Phaser.Math.FloatBetween(12, 30),
        vy: Phaser.Math.FloatBetween(8, 22),
      });
    }

    this.buildLayout();

    const onResize = () => {
      if (!this.scene.isActive('TitleScene')) return;
      this.buildLayout();
    };
    this.scale.on('resize', onResize);

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.code === 'Enter' || e.code === 'Space') {
        e.preventDefault();
        this.launchShift();
      }
    };
    this.input.keyboard?.on('keydown', onKeyDown);

    this.events.once('shutdown', () => {
      this.starting = false;
      this.scale.off('resize', onResize);
      this.input.keyboard?.off('keydown', onKeyDown);
    });
  }

  private buildLayout(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = h < 480 || w < 720;

    // Cover background proportionally
    const bgScale = Math.max(w / this.bg.width, h / this.bg.height);
    this.bg.setPosition(w / 2, h / 2).setScale(bgScale);

    // Clear previous UI
    this.uiLayer.removeAll(true);
    for (const fc of this.floatingCrates) {
      fc.sprite.destroy();
    }
    this.floatingCrates = [];

    // Subtle dark scrim so title card pops cleanly over workshop floor
    const scrim = this.add.rectangle(w / 2, h / 2, w, h, 0x0f1a26, 0.42);
    this.uiLayer.add(scrim);

    // Ambient workshop props flanking the card on wider screens
    if (w >= 760) {
      const leftPallet = this.add
        .image(w * 0.12, h * 0.62, 'hundred_pallet')
        .setScale(compact ? 0.34 : 0.46)
        .setAngle(-8)
        .setAlpha(0.88);
      const leftRod = this.add
        .image(w * 0.16, h * 0.36, 'ten_rod')
        .setScale(compact ? 0.3 : 0.4)
        .setAngle(14)
        .setAlpha(0.88);
      const rightPress = this.add
        .image(w * 0.88, h * 0.56, 'splitter_press')
        .setScale(compact ? 0.32 : 0.44)
        .setAngle(6)
        .setAlpha(0.9);
      const rightCrate = this.add
        .image(w * 0.84, h * 0.28, 'one_crate')
        .setScale(compact ? 0.26 : 0.34)
        .setAngle(0)
        .setAlpha(0.92);

      [leftPallet, leftRod, rightPress, rightCrate].forEach((sp, idx) => {
        this.uiLayer.add(sp);
        this.floatingCrates.push({ sprite: sp, baseY: sp.y, phase: idx * 1.4 });
      });
    }

    // Center riveted Alpine workshop plaque
    const cardW = Math.min(compact ? 560 : 660, w - 32);
    const cardH = Math.min(compact ? 336 : 490, h - 24);
    const cx = w / 2;
    const cy = h / 2;

    const cardBg = this.add.graphics();
    // Drop shadow
    cardBg.fillStyle(0x09111a, 0.55).fillRoundedRect(cx - cardW / 2 + 6, cy - cardH / 2 + 8, cardW, cardH, 18);
    // Steel outer frame
    cardBg.fillStyle(0x1f3a56, 0.96).fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
    cardBg.lineStyle(4, 0x5c94c8, 1).strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
    // Warm timber inner panel
    const pad = 10;
    cardBg
      .fillStyle(0x283f57, 0.96)
      .fillRoundedRect(cx - cardW / 2 + pad, cy - cardH / 2 + pad, cardW - pad * 2, cardH - pad * 2, 12);
    // Corner rivets
    const rx1 = cx - cardW / 2 + 18;
    const rx2 = cx + cardW / 2 - 18;
    const ry1 = cy - cardH / 2 + 18;
    const ry2 = cy + cardH / 2 - 18;
    cardBg.fillStyle(0xd9a84e, 1);
    for (const [rx, ry] of [
      [rx1, ry1],
      [rx2, ry1],
      [rx1, ry2],
      [rx2, ry2],
    ]) {
      cardBg.fillCircle(rx, ry, 5);
    }
    this.uiLayer.add(cardBg);

    // Quartermaster badge + Title header
    const topY = cy - cardH / 2 + (compact ? 42 : 66);
    const qmScale = compact ? 0.28 : 0.42;
    const qmX = cx - cardW / 2 + (compact ? 64 : 84);
    const qmRing = this.add.circle(qmX, topY + (compact ? 10 : 18), compact ? 36 : 52, 0x162a3e, 1);
    qmRing.setStrokeStyle(3, 0xe8a838);
    const qm = this.add.image(qmX, topY + (compact ? 10 : 18), 'quartermaster').setScale(qmScale);
    this.uiLayer.add([qmRing, qm]);

    const titleX = qmX + (compact ? 48 : 72);
    const titleMaxW = cardW - (titleX - (cx - cardW / 2)) - 24;

    const badge = this.add
      .text(titleX, topY - (compact ? 18 : 22), 'ALPINE SUPPLY DEPOT  •  GRADE 2–3 MATH', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '11px' : '13px',
        color: '#f5c45e',
        letterSpacing: 1,
      })
      .setOrigin(0, 0.5);

    const titleText = this.add
      .text(titleX, topY + (compact ? 10 : 14), 'BORROW-BRIDGE CANYON', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '25px' : '36px',
        color: '#ffffff',
        stroke: '#0d1b2a',
        strokeThickness: 6,
      })
      .setOrigin(0, 0.5);
    if (titleText.width > titleMaxW) {
      titleText.setScale(titleMaxW / titleText.width);
    }

    const subText = this.add
      .text(
        titleX,
        topY + (compact ? 36 : 48),
        'Unpack crates in the Splitter Press when a column runs short.\nSubtract right-to-left and weigh exact cargo on the Scale!',
        {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '12px' : '15px',
          color: '#d4e6f7',
          lineSpacing: 4,
          wordWrap: { width: titleMaxW },
        }
      )
      .setOrigin(0, 0);

    this.uiLayer.add([badge, titleText, subText]);

    // Mode Selector Row
    const modeY = cy + (compact ? 26 : 36);
    const modes: Array<{ key: DifficultyMode; label: string; desc: string }> = [
      { key: 'standard', label: 'STANDARD SHIFT', desc: '8 Orders • All Tiers' },
      { key: 'zeros', label: 'ACROSS ZEROS', desc: '8 Orders • 302 − 147' },
      { key: 'relaxed', label: 'RELAXED', desc: '6 Orders • No Gusts' },
    ];

    const modeGap = 10;
    const modeBtnW = Math.floor((cardW - 56 - modeGap * 2) / 3);
    const modeBtnH = compact ? 52 : 66;
    const modeStartX = cx - (modeBtnW * 3 + modeGap * 2) / 2 + modeBtnW / 2;

    modes.forEach((m, idx) => {
      const mx = modeStartX + idx * (modeBtnW + modeGap);
      const isSelected = this.selectedMode === m.key;
      const btn = this.add.container(mx, modeY);

      const bgG = this.add.graphics();
      bgG
        .fillStyle(isSelected ? 0x2f6ba3 : 0x182b3d, 1)
        .fillRoundedRect(-modeBtnW / 2, -modeBtnH / 2, modeBtnW, modeBtnH, 10);
      bgG
        .lineStyle(isSelected ? 3 : 2, isSelected ? 0xf5c45e : 0x486e91, 1)
        .strokeRoundedRect(-modeBtnW / 2, -modeBtnH / 2, modeBtnW, modeBtnH, 10);

      const lbl = this.add
        .text(0, -10, m.label, {
          fontFamily: 'ChakraPetch, sans-serif',
          fontSize: compact ? '12px' : '14px',
          color: isSelected ? '#fff3cf' : '#c3d9ee',
        })
        .setOrigin(0.5);

      const desc = this.add
        .text(0, 12, m.desc, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '10px' : '12px',
          color: isSelected ? '#ffffff' : '#8db0d0',
        })
        .setOrigin(0.5);

      const hit = this.add.zone(0, 0, modeBtnW, modeBtnH).setInteractive({ useHandCursor: true });
      hit.on('pointerdown', () => {
        audio.unlockAndStartBgm();
        audio.play('sfx_tick', 0.6);
        this.selectedMode = m.key;
        sharedState.selectedMode = m.key;
        this.buildLayout();
      });

      btn.add([bgG, lbl, desc, hit]);
      this.uiLayer.add(btn);
    });

    // Primary START SHIFT CTA button
    const playY = cy + cardH / 2 - (compact ? 54 : 78);
    const playW = Math.min(280, cardW - 80);
    const playH = compact ? 50 : 60;
    const playBtn = this.add.container(cx, playY);

    const playG = this.add.graphics();
    playG.fillStyle(0x8e4c10, 1).fillRoundedRect(-playW / 2, -playH / 2 + 5, playW, playH, 14);
    playG.fillStyle(0xe89b3c, 1).fillRoundedRect(-playW / 2, -playH / 2, playW, playH, 14);
    playG.lineStyle(3, 0xffe09e, 1).strokeRoundedRect(-playW / 2, -playH / 2, playW, playH, 14);

    const playLabel = this.add
      .text(0, 0, '▶  START SHIFT', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: compact ? '20px' : '25px',
        color: '#1b1207',
      })
      .setOrigin(0.5);

    const playHit = this.add.zone(0, 0, playW, playH).setInteractive({ useHandCursor: true });
    playHit.on('pointerover', () => playBtn.setScale(1.03));
    playHit.on('pointerout', () => playBtn.setScale(1.0));
    playHit.on('pointerdown', () => {
      playBtn.setScale(0.97);
      this.launchShift();
    });

    playBtn.add([playG, playLabel, playHit]);
    this.uiLayer.add(playBtn);

    // High score / mute footer inside card
    const footerY = cy + cardH / 2 - (compact ? 16 : 24);
    const hsText =
      sharedState.save.highScore > 0
        ? `BEST SHIFT SCORE: ${sharedState.save.highScore}  •  DISPATCHED: ${sharedState.save.totalOrdersDispatched}`
        : 'DRAG OR TAP CRATES  •  SUBTRACT RIGHT TO LEFT';
    const footer = this.add
      .text(cx, footerY, hsText, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: compact ? '11px' : '12px',
        color: '#9fc2e4',
      })
      .setOrigin(0.5);
    this.uiLayer.add(footer);

    // Mute button top-right
    const muteBtn = this.add.container(w - 36, 30);
    const mBg = this.add.circle(0, 0, 22, 0x182b3d, 0.92).setStrokeStyle(2, 0x5c94c8);
    const mIcon = this.add
      .text(0, 0, audio.isMuted() ? 'OFF' : 'SFX', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        color: audio.isMuted() ? '#f87171' : '#7ef5a5',
      })
      .setOrigin(0.5);
    const mHit = this.add.zone(0, 0, 48, 48).setInteractive({ useHandCursor: true });
    mHit.on('pointerdown', () => {
      audio.unlockAndStartBgm();
      const nowMuted = audio.toggleMute();
      void sharedState.setMuted(nowMuted);
      mIcon.setText(nowMuted ? 'OFF' : 'SFX');
      mIcon.setColor(nowMuted ? '#f87171' : '#7ef5a5');
    });
    muteBtn.add([mBg, mIcon, mHit]);
    this.uiLayer.add(muteBtn);
  }

  public launchShift(modeOverride?: DifficultyMode): void {
    if (this.starting) return;
    this.starting = true;
    if (modeOverride) {
      this.selectedMode = modeOverride;
      sharedState.selectedMode = modeOverride;
    }
    audio.unlockAndStartBgm();
    audio.play('sfx_col_lock', 0.7);
    this.scene.start('WorkshopScene', { mode: this.selectedMode });
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta, 50) / 1000;
    this.elapsed += dt;
    const w = this.scale.width;
    const h = this.scale.height;

    for (const p of this.snowParticles) {
      p.g.x += p.vx * dt;
      p.g.y += p.vy * dt;
      if (p.g.x > w + 10) p.g.x = -10;
      if (p.g.y > h + 10) p.g.y = -10;
    }

    for (const fc of this.floatingCrates) {
      fc.sprite.y = fc.baseY + Math.sin(this.elapsed * 1.8 + fc.phase) * 6;
    }
  }
}
