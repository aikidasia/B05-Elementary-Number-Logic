import Phaser from 'phaser';
import { formatTime, wrapMinutes } from './schedules';
import { soundManager } from '../audio/SoundManager';
import { pulseHaptic } from '../platform';

export interface AnalogClockOptions {
  stationName: string;
  promptLabel: string;
  initialMinutes: number;
  peekEnabled: boolean;
  onChange?: (totalMinutes: number) => void;
}

interface QuickButton {
  delta: number;
  label: string;
  bg: Phaser.GameObjects.Graphics;
  text: Phaser.GameObjects.Text;
  zone: Phaser.GameObjects.Zone;
}

export class AnalogClock extends Phaser.GameObjects.Container {
  private totalMinutes: number;
  private rawMinutes: number;
  private peekEnabled: boolean;
  private onChange?: (totalMinutes: number) => void;

  private bezelSprite: Phaser.GameObjects.Image;
  private dialGraphics: Phaser.GameObjects.Graphics;
  private feedbackRing: Phaser.GameObjects.Graphics;
  private hourHandContainer: Phaser.GameObjects.Container;
  private hourHandGfx: Phaser.GameObjects.Graphics;
  private minuteHandContainer: Phaser.GameObjects.Container;
  private minuteHandGfx: Phaser.GameObjects.Graphics;
  private centerCap: Phaser.GameObjects.Graphics;

  private numerals: Phaser.GameObjects.Text[] = [];
  private minuteHelpers: Phaser.GameObjects.Text[] = [];

  private stationPlaqueGfx: Phaser.GameObjects.Graphics;
  private stationTitleText: Phaser.GameObjects.Text;
  private promptText: Phaser.GameObjects.Text;

  private peekBadgeGfx: Phaser.GameObjects.Graphics;
  private peekBadgeText: Phaser.GameObjects.Text;

  private hitZone: Phaser.GameObjects.Zone;
  private quickButtons: QuickButton[] = [];

  private diameter = 240;
  private faceRadius = 68;
  private dragging = false;
  private lastPointerAngle = 0;
  private locked = false;

  private boundPointerMove: (pointer: Phaser.Input.Pointer) => void;
  private boundPointerUp: () => void;

  constructor(scene: Phaser.Scene, x: number, y: number, opts: AnalogClockOptions) {
    super(scene, x, y);

    this.totalMinutes = wrapMinutes(opts.initialMinutes);
    this.rawMinutes = this.totalMinutes;
    this.peekEnabled = opts.peekEnabled;
    this.onChange = opts.onChange;

    // Station header plaque above clock
    this.stationPlaqueGfx = scene.add.graphics();
    this.stationTitleText = scene.add
      .text(0, 0, opts.stationName.toUpperCase(), {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#f7e6c4',
      })
      .setOrigin(0.5);
    this.promptText = scene.add
      .text(0, 0, opts.promptLabel, {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#ffd97d',
      })
      .setOrigin(0.5);

    // Ornate brass clock bezel sprite (512x512, enamel face centered at y=292.5, r=146)
    this.bezelSprite = scene.add.image(0, 0, 'clock_bezel').setOrigin(0.5);

    // Dial ticks + inner ring
    this.dialGraphics = scene.add.graphics();
    this.feedbackRing = scene.add.graphics();

    // Hour numerals 1..12
    for (let h = 1; h <= 12; h++) {
      const txt = scene.add
        .text(0, 0, String(h), {
          fontFamily: 'Spectral, Georgia, serif',
          fontSize: '20px',
          fontStyle: 'bold',
          color: '#2b1d14',
        })
        .setOrigin(0.5);
      this.numerals.push(txt);
    }

    // Optional 5-minute helper numerals shown when Peek is active
    for (let i = 0; i < 12; i++) {
      const val = (i * 5).toString().padStart(2, '0');
      const txt = scene.add
        .text(0, 0, val, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '10px',
          fontStyle: 'bold',
          color: '#7c5333',
        })
        .setOrigin(0.5)
        .setVisible(this.peekEnabled);
      this.minuteHelpers.push(txt);
    }

    // Proportional hour & minute hands
    this.hourHandContainer = scene.add.container(0, 0);
    this.hourHandGfx = scene.add.graphics();
    this.hourHandContainer.add(this.hourHandGfx);

    this.minuteHandContainer = scene.add.container(0, 0);
    this.minuteHandGfx = scene.add.graphics();
    this.minuteHandContainer.add(this.minuteHandGfx);

    this.centerCap = scene.add.graphics();

    // Digital peek readout badge
    this.peekBadgeGfx = scene.add.graphics();
    this.peekBadgeText = scene.add
      .text(0, 0, formatTime(this.totalMinutes), {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '15px',
        fontStyle: 'bold',
        color: '#fff4d6',
      })
      .setOrigin(0.5);

    // Interactive circular dial hit zone
    this.hitZone = scene.add.zone(0, 0, 200, 200).setInteractive({ useHandCursor: true });

    this.add([
      this.stationPlaqueGfx,
      this.stationTitleText,
      this.promptText,
      this.bezelSprite,
      this.feedbackRing,
      this.dialGraphics,
      ...this.numerals,
      ...this.minuteHelpers,
      this.hourHandContainer,
      this.minuteHandContainer,
      this.centerCap,
      this.peekBadgeGfx,
      this.peekBadgeText,
      this.hitZone,
    ]);

    // Quick-wind brass buttons (-1h, -5m, -1m, +1m, +5m, +1h)
    const defs = [
      { delta: -60, label: '-1h' },
      { delta: -5, label: '-5m' },
      { delta: -1, label: '-1m' },
      { delta: 1, label: '+1m' },
      { delta: 5, label: '+5m' },
      { delta: 60, label: '+1h' },
    ];
    for (const d of defs) {
      const bg = scene.add.graphics();
      const text = scene.add
        .text(0, 0, d.label, {
          fontFamily: 'SpaceMono, monospace',
          fontSize: '12px',
          fontStyle: 'bold',
          color: '#fff4dc',
        })
        .setOrigin(0.5);
      const zone = scene.add.zone(0, 0, 44, 34).setInteractive({ useHandCursor: true });
      const btn: QuickButton = { delta: d.delta, label: d.label, bg, text, zone };
      zone.on('pointerdown', () => {
        if (this.locked) return;
        soundManager.unlockAndStartBgm(this.scene);
        this.nudgeMinutes(d.delta);
        pulseHaptic(8);
        this.drawQuickButton(btn, true);
      });
      zone.on('pointerup', () => this.drawQuickButton(btn, false));
      zone.on('pointerout', () => this.drawQuickButton(btn, false));
      this.quickButtons.push(btn);
      this.add([bg, text, zone]);
    }

    // Direct dial dragging
    this.hitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.locked) return;
      soundManager.unlockAndStartBgm(this.scene);
      const localX = pointer.worldX - this.x;
      const localY = pointer.worldY - this.y;
      if (Math.hypot(localX, localY) > this.faceRadius * 1.28) return;
      this.dragging = true;
      this.lastPointerAngle = Math.atan2(localY, localX);
      this.rawMinutes = this.totalMinutes;
    });

    this.hitZone.on(
      'wheel',
      (_pointer: Phaser.Input.Pointer, _dx: number, dy: number) => {
        if (this.locked) return;
        soundManager.unlockAndStartBgm(this.scene);
        const step = dy < 0 ? 1 : -1;
        this.nudgeMinutes(step);
      }
    );

    this.boundPointerMove = (pointer: Phaser.Input.Pointer) => {
      if (!this.dragging || this.locked) return;
      if (!pointer.isDown) {
        this.dragging = false;
        return;
      }
      const localX = pointer.worldX - this.x;
      const localY = pointer.worldY - this.y;
      if (Math.hypot(localX, localY) < 10) return;

      const angle = Math.atan2(localY, localX);
      let dAngle = angle - this.lastPointerAngle;
      while (dAngle > Math.PI) dAngle -= Math.PI * 2;
      while (dAngle < -Math.PI) dAngle += Math.PI * 2;
      this.lastPointerAngle = angle;

      // 360 deg = 60 minutes -> 6 deg (PI/30 rad) per minute
      const dMinutes = (dAngle * 30) / Math.PI;
      this.rawMinutes += dMinutes;

      const nextMinute = wrapMinutes(Math.round(this.rawMinutes));
      if (nextMinute !== this.totalMinutes) {
        this.applyMinutes(nextMinute, true);
      }
    };

    this.boundPointerUp = () => {
      this.dragging = false;
    };

    scene.input.on('pointermove', this.boundPointerMove);
    scene.input.on('pointerup', this.boundPointerUp);

    this.resizeDial(240);
    this.updateHands();
    this.updatePeekVisibility();
  }

  public getMinutes(): number {
    return this.totalMinutes;
  }

  public setLocked(locked: boolean): void {
    this.locked = locked;
    if (locked) this.dragging = false;
  }

  public setPeekEnabled(enabled: boolean): void {
    this.peekEnabled = enabled;
    this.updatePeekVisibility();
  }

  public setTime(totalMinutes: number, playAudio = false): void {
    const wrapped = wrapMinutes(totalMinutes);
    this.rawMinutes = wrapped;
    this.applyMinutes(wrapped, playAudio);
  }

  public nudgeMinutes(delta: number): void {
    const next = wrapMinutes(this.totalMinutes + delta);
    this.rawMinutes = next;
    this.applyMinutes(next, true);
  }

  public setTaskMeta(stationName: string, promptLabel: string, initialMinutes: number): void {
    this.stationTitleText.setText(stationName.toUpperCase());
    this.promptText.setText(promptLabel);
    this.setTime(initialMinutes, false);
    this.clearFeedbackRing();
  }

  public showFeedbackRing(ok: boolean): void {
    this.feedbackRing.clear();
    const color = ok ? 0x2ecc71 : 0xe74c3c;
    this.feedbackRing.lineStyle(Math.max(4, this.faceRadius * 0.08), color, 0.9);
    this.feedbackRing.strokeCircle(0, 0, this.faceRadius * 1.15);
  }

  public clearFeedbackRing(): void {
    this.feedbackRing.clear();
  }

  public resizeDial(diameter: number): void {
    this.diameter = Math.max(145, Math.min(340, diameter));
    const scale = this.diameter / 512;
    this.faceRadius = 144 * scale;

    // Align enamel face center (256, 292.5) to (0, 0)
    const offsetY = (292.5 - 256) * scale;
    this.bezelSprite.setScale(scale).setPosition(0, -offsetY);

    // Hit zone over the dial face
    const hitSize = this.faceRadius * 2.4;
    this.hitZone.setSize(hitSize, hitSize);

    // Station plaque above top crown
    const plaqueY = -this.diameter * 0.56 - 24;
    const plaqueW = Math.max(180, Math.min(270, this.diameter * 1.05));
    const plaqueH = 44;
    this.stationPlaqueGfx.clear();
    this.stationPlaqueGfx.fillStyle(0x281c18, 0.94);
    this.stationPlaqueGfx.fillRoundedRect(-plaqueW / 2, plaqueY - plaqueH / 2, plaqueW, plaqueH, 9);
    this.stationPlaqueGfx.lineStyle(2, 0xc89b4b, 0.95);
    this.stationPlaqueGfx.strokeRoundedRect(-plaqueW / 2, plaqueY - plaqueH / 2, plaqueW, plaqueH, 9);

    this.stationTitleText
      .setFontSize(this.diameter < 190 ? 12 : 14)
      .setPosition(0, plaqueY - 9);
    this.promptText
      .setFontSize(this.diameter < 190 ? 11 : 13)
      .setPosition(0, plaqueY + 10);

    // Draw crisp 60 minute ticks and inner enamel ring
    this.dialGraphics.clear();
    const r = this.faceRadius;
    this.dialGraphics.lineStyle(1.5, 0x8e6b3e, 0.5);
    this.dialGraphics.strokeCircle(0, 0, r * 0.96);

    for (let i = 0; i < 60; i++) {
      const rad = ((i * 6 - 90) * Math.PI) / 180;
      const isFive = i % 5 === 0;
      const outer = r * 0.94;
      const inner = isFive ? r * 0.80 : r * 0.87;
      this.dialGraphics.lineStyle(isFive ? Math.max(2.2, r * 0.036) : Math.max(1.1, r * 0.015), isFive ? 0x3b1e16 : 0x5d4a3a, isFive ? 0.95 : 0.72);
      this.dialGraphics.beginPath();
      this.dialGraphics.moveTo(Math.cos(rad) * inner, Math.sin(rad) * inner);
      this.dialGraphics.lineTo(Math.cos(rad) * outer, Math.sin(rad) * outer);
      this.dialGraphics.strokePath();
    }

    // Position 1..12 numerals
    const numFontSize = Math.max(12, Math.round(r * 0.24));
    const numRadius = r * 0.64;
    for (let h = 1; h <= 12; h++) {
      const rad = ((h * 30 - 90) * Math.PI) / 180;
      this.numerals[h - 1]
        .setFontSize(numFontSize)
        .setPosition(Math.cos(rad) * numRadius, Math.sin(rad) * numRadius);
    }

    // Position optional 5-minute helper numerals
    const helperRadius = r * 0.43;
    const helperFontSize = Math.max(9, Math.round(r * 0.125));
    for (let i = 0; i < 12; i++) {
      const rad = ((i * 30 - 90) * Math.PI) / 180;
      this.minuteHelpers[i]
        .setFontSize(helperFontSize)
        .setPosition(Math.cos(rad) * helperRadius, Math.sin(rad) * helperRadius);
    }

    // Redraw proportional ornate brass hands
    this.redrawHandsGeometry();

    // Peek digital readout pill tucked at bottom of bezel
    const peekY = r * 1.18;
    const peekW = 74;
    const peekH = 24;
    this.peekBadgeGfx.clear();
    this.peekBadgeGfx.fillStyle(0x231712, 0.95);
    this.peekBadgeGfx.fillRoundedRect(-peekW / 2, peekY - peekH / 2, peekW, peekH, 6);
    this.peekBadgeGfx.lineStyle(1.8, 0xd4a44c, 1);
    this.peekBadgeGfx.strokeRoundedRect(-peekW / 2, peekY - peekH / 2, peekW, peekH, 6);
    this.peekBadgeText.setPosition(0, peekY);

    // Quick-wind brass buttons row below the clock
    const btnY = this.diameter * 0.46 + 26;
    const compact = this.diameter < 195;
    const btnW = compact ? 36 : 44;
    const btnH = compact ? 30 : 34;
    const gap = compact ? 4 : 6;
    const totalW = this.quickButtons.length * btnW + (this.quickButtons.length - 1) * gap;
    const startX = -totalW / 2 + btnW / 2;

    this.quickButtons.forEach((btn, idx) => {
      const bx = startX + idx * (btnW + gap);
      btn.text
        .setFontSize(compact ? 11 : 12)
        .setPosition(bx, btnY);
      btn.zone.setPosition(bx, btnY).setSize(btnW, btnH);
      btn.zone.setData('bw', btnW);
      btn.zone.setData('bh', btnH);
      btn.zone.setData('bx', bx);
      btn.zone.setData('by', btnY);
      this.drawQuickButton(btn, false);
    });
  }

  private drawQuickButton(btn: QuickButton, pressed: boolean): void {
    const bx = (btn.zone.getData('bx') as number) ?? 0;
    const by = (btn.zone.getData('by') as number) ?? 0;
    const bw = (btn.zone.getData('bw') as number) ?? 42;
    const bh = (btn.zone.getData('bh') as number) ?? 32;
    const isPlus = btn.delta > 0;

    btn.bg.clear();
    const fill = pressed
      ? 0xb58234
      : isPlus
        ? 0x4b2323
        : 0x2a333d;
    btn.bg.fillStyle(fill, 0.96);
    btn.bg.fillRoundedRect(bx - bw / 2, by - bh / 2, bw, bh, 6);
    btn.bg.lineStyle(1.6, 0xd4a550, 0.95);
    btn.bg.strokeRoundedRect(bx - bw / 2, by - bh / 2, bw, bh, 6);
  }

  private redrawHandsGeometry(): void {
    const r = this.faceRadius;

    // Hour hand (pointing UP at angle 0): sturdy dark burgundy-brass lance
    this.hourHandGfx.clear();
    const hLen = r * 0.52;
    const hTail = r * 0.14;
    const hW = Math.max(4, r * 0.07);
    this.hourHandGfx.fillStyle(0x2d1812, 1);
    this.hourHandGfx.lineStyle(1.5, 0xd9a84e, 1);
    this.hourHandGfx.beginPath();
    this.hourHandGfx.moveTo(0, -hLen);
    this.hourHandGfx.lineTo(hW, -hLen * 0.25);
    this.hourHandGfx.lineTo(hW * 0.7, hTail);
    this.hourHandGfx.lineTo(-hW * 0.7, hTail);
    this.hourHandGfx.lineTo(-hW, -hLen * 0.25);
    this.hourHandGfx.closePath();
    this.hourHandGfx.fillPath();
    this.hourHandGfx.strokePath();

    // Minute hand (pointing UP at angle 0): sleek polished brass with crimson tip & drag loop
    this.minuteHandGfx.clear();
    const mLen = r * 0.82;
    const mTail = r * 0.18;
    const mW = Math.max(3, r * 0.048);
    this.minuteHandGfx.fillStyle(0x9c2c2c, 1);
    this.minuteHandGfx.lineStyle(1.6, 0xf2c66d, 1);
    this.minuteHandGfx.beginPath();
    this.minuteHandGfx.moveTo(0, -mLen);
    this.minuteHandGfx.lineTo(mW, -mLen * 0.18);
    this.minuteHandGfx.lineTo(mW * 0.65, mTail);
    this.minuteHandGfx.lineTo(-mW * 0.65, mTail);
    this.minuteHandGfx.lineTo(-mW, -mLen * 0.18);
    this.minuteHandGfx.closePath();
    this.minuteHandGfx.fillPath();
    this.minuteHandGfx.strokePath();

    // Decorative tactile brass ring knob near minute tip
    this.minuteHandGfx.lineStyle(2, 0xf4c96b, 1);
    this.minuteHandGfx.fillStyle(0x9c2c2c, 1);
    this.minuteHandGfx.fillCircle(0, -mLen * 0.72, Math.max(4, r * 0.065));
    this.minuteHandGfx.strokeCircle(0, -mLen * 0.72, Math.max(4, r * 0.065));

    // Center brass rivet cap
    this.centerCap.clear();
    this.centerCap.fillStyle(0xd9a84e, 1);
    this.centerCap.fillCircle(0, 0, Math.max(5, r * 0.085));
    this.centerCap.lineStyle(1.5, 0x2b1810, 1);
    this.centerCap.strokeCircle(0, 0, Math.max(5, r * 0.085));
    this.centerCap.fillStyle(0xfff1c9, 1);
    this.centerCap.fillCircle(-1.5, -1.5, Math.max(1.5, r * 0.025));
  }

  private applyMinutes(nextMinute: number, playAudio: boolean): void {
    const prevHour = Math.floor(this.totalMinutes / 60);
    const nextHour = Math.floor(nextMinute / 60);
    this.totalMinutes = nextMinute;
    this.updateHands();
    this.peekBadgeText.setText(formatTime(this.totalMinutes));
    if (playAudio) {
      soundManager.playTick(this.scene);
      if (prevHour !== nextHour) {
        soundManager.playHourChime(this.scene);
      }
    }
    this.onChange?.(this.totalMinutes);
  }

  private updateHands(): void {
    const mins = this.totalMinutes % 60;
    const minRad = (mins * 6 * Math.PI) / 180;
    // Continuous proportional hour hand: 30 deg per hour (0.5 deg per minute)
    const hourRad = (this.totalMinutes * 0.5 * Math.PI) / 180;

    this.minuteHandContainer.setRotation(minRad);
    this.hourHandContainer.setRotation(hourRad);
  }

  private updatePeekVisibility(): void {
    this.peekBadgeGfx.setVisible(this.peekEnabled);
    this.peekBadgeText.setVisible(this.peekEnabled);
    for (const helper of this.minuteHelpers) {
      helper.setVisible(this.peekEnabled);
    }
  }

  public override destroy(fromScene?: boolean): void {
    if (this.scene?.input) {
      this.scene.input.off('pointermove', this.boundPointerMove);
      this.scene.input.off('pointerup', this.boundPointerUp);
    }
    super.destroy(fromScene);
  }
}
