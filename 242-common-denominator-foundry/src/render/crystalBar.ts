import Phaser from 'phaser';
import { denominatorName } from '../math/fractions';

export type CrystalTheme = 'amethyst' | 'sapphire';

export interface CellPoint {
  x: number;
  y: number;
  w: number;
  h: number;
}

export class CrystalBarView {
  public readonly container: Phaser.GameObjects.Container;
  private readonly theme: CrystalTheme;
  private readonly scene: Phaser.Scene;

  private readonly glowGfx: Phaser.GameObjects.Graphics;
  private readonly barGfx: Phaser.GameObjects.Graphics;
  private readonly previewGfx: Phaser.GameObjects.Graphics;
  private readonly hitZone: Phaser.GameObjects.Zone;

  private readonly headerBg: Phaser.GameObjects.Graphics;
  private readonly titleText: Phaser.GameObjects.Text;
  private readonly fracOriginalText: Phaser.GameObjects.Text;
  private readonly fracArrowText: Phaser.GameObjects.Text;
  private readonly fracEquivText: Phaser.GameObjects.Text;
  private readonly unitSubText: Phaser.GameObjects.Text;

  private baseNum = 1;
  private baseDen = 2;
  private multiplier = 1;
  private barW = 280;
  private barH = 140;
  private baseX = 0;
  private baseY = 0;
  private matched = false;
  private hovered = false;
  private sliceFlash = 0;
  private locked = false;

  public onSliceClick?: (delta: number) => void;

  constructor(scene: Phaser.Scene, theme: CrystalTheme) {
    this.scene = scene;
    this.theme = theme;

    this.container = scene.add.container(0, 0);
    this.glowGfx = scene.add.graphics();
    this.barGfx = scene.add.graphics();
    this.previewGfx = scene.add.graphics();
    this.headerBg = scene.add.graphics();

    const accentHex = theme === 'amethyst' ? '#e0aaff' : '#90e0ef';

    this.titleText = scene.add
      .text(0, 0, theme === 'amethyst' ? 'AMETHYST BAR' : 'SAPPHIRE BAR', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        color: accentHex,
        letterSpacing: 1.5,
      })
      .setOrigin(0.5, 0.5);

    this.fracOriginalText = scene.add
      .text(0, 0, '1/2', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '26px',
        color: '#f8f2e4',
      })
      .setOrigin(0.5, 0.5);

    this.fracArrowText = scene.add
      .text(0, 0, '→', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '22px',
        color: '#f4c56a',
      })
      .setOrigin(0.5, 0.5);

    this.fracEquivText = scene.add
      .text(0, 0, '2/4', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '28px',
        color: '#ffd166',
      })
      .setOrigin(0.5, 0.5);

    this.unitSubText = scene.add
      .text(0, 0, 'halves', {
        fontFamily: 'Spectral, Georgia, serif',
        fontSize: '13px',
        color: '#c9c2b2',
      })
      .setOrigin(0.5, 0.5);

    this.hitZone = scene.add.zone(0, 0, this.barW, this.barH).setInteractive({ useHandCursor: true });

    this.hitZone.on('pointerover', () => {
      if (this.locked) return;
      this.hovered = true;
      this.drawPreview();
    });
    this.hitZone.on('pointerout', () => {
      this.hovered = false;
      this.previewGfx.clear();
    });
    this.hitZone.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (this.locked) return;
      if (pointer.rightButtonDown()) {
        this.onSliceClick?.(-1);
      } else {
        this.onSliceClick?.(1);
      }
    });

    this.container.add([
      this.glowGfx,
      this.barGfx,
      this.previewGfx,
      this.headerBg,
      this.titleText,
      this.fracOriginalText,
      this.fracArrowText,
      this.fracEquivText,
      this.unitSubText,
      this.hitZone,
    ]);
  }

  public setFraction(baseNum: number, baseDen: number, multiplier: number): void {
    this.baseNum = baseNum;
    this.baseDen = baseDen;
    this.multiplier = multiplier;
    this.redraw();
  }

  public setMatched(matched: boolean): void {
    if (this.matched !== matched) {
      this.matched = matched;
      this.redraw();
    }
  }

  public setLocked(locked: boolean): void {
    this.locked = locked;
    if (locked) {
      this.hovered = false;
      this.previewGfx.clear();
    }
  }

  public triggerSliceFlash(): void {
    this.sliceFlash = 1;
    this.redraw();
  }

  public setLayout(x: number, y: number, w: number, h: number, compact = false): void {
    this.baseX = x;
    this.baseY = y;
    this.barW = Math.round(w);
    this.barH = Math.round(h);
    this.container.setPosition(x, y);

    this.hitZone.setSize(this.barW + 10, this.barH + 10);
    this.hitZone.setPosition(0, 0);

    const headerY = -this.barH / 2 - (compact ? 25 : 38);
    this.titleText.setVisible(!compact).setFontSize('12px');
    this.fracOriginalText.setFontSize(compact ? '21px' : '25px');
    this.fracArrowText.setFontSize(compact ? '18px' : '21px');
    this.fracEquivText.setFontSize(compact ? '23px' : '28px');
    this.unitSubText.setFontSize(compact ? '12px' : '13px');

    this.titleText.setPosition(0, headerY - 22);
    this.unitSubText.setPosition(0, this.barH / 2 + (compact ? 13 : 16));

    this.redraw();
  }

  public update(dt: number, timeSec: number): void {
    let needsRedraw = false;
    if (this.sliceFlash > 0) {
      this.sliceFlash = Math.max(0, this.sliceFlash - dt * 3.4);
      needsRedraw = true;
    }
    if (this.matched) {
      this.drawGlow(timeSec);
    } else if (needsRedraw) {
      this.drawGlow(timeSec);
    }
    if (needsRedraw) {
      this.drawBar();
    }
  }

  public playBounce(direction: -1 | 1): void {
    this.scene.tweens.killTweensOf(this.container);
    this.container.setPosition(this.baseX, this.baseY);
    this.scene.tweens.add({
      targets: this.container,
      x: this.baseX + direction * 26,
      duration: 95,
      ease: 'Quad.easeIn',
      onComplete: () => {
        this.scene.tweens.add({
          targets: this.container,
          x: this.baseX - direction * 18,
          duration: 120,
          ease: 'Back.easeOut',
          onComplete: () => {
            this.scene.tweens.add({
              targets: this.container,
              x: this.baseX,
              duration: 180,
              ease: 'Elastic.easeOut',
            });
          },
        });
      },
    });
  }

  public getShadedCellWorldPositions(): CellPoint[] {
    const pts: CellPoint[] = [];
    const left = this.container.x - this.barW / 2;
    const top = this.container.y - this.barH / 2;

    if (this.theme === 'amethyst') {
      // Base: vertical columns (baseDen), sliced horizontally (multiplier rows)
      const cols = this.baseDen;
      const rows = this.multiplier;
      const cw = this.barW / cols;
      const ch = this.barH / rows;
      for (let c = 0; c < this.baseNum; c++) {
        for (let r = 0; r < rows; r++) {
          pts.push({
            x: left + (c + 0.5) * cw,
            y: top + (r + 0.5) * ch,
            w: cw,
            h: ch,
          });
        }
      }
    } else {
      // Base: horizontal rows (baseDen), sliced vertically (multiplier cols)
      const rows = this.baseDen;
      const cols = this.multiplier;
      const cw = this.barW / cols;
      const ch = this.barH / rows;
      for (let r = 0; r < this.baseNum; r++) {
        for (let c = 0; c < cols; c++) {
          pts.push({
            x: left + (c + 0.5) * cw,
            y: top + (r + 0.5) * ch,
            w: cw,
            h: ch,
          });
        }
      }
    }
    return pts;
  }

  private redraw(): void {
    this.updateLabels();
    this.drawGlow(0);
    this.drawBar();
    this.drawPreview();
  }

  private updateLabels(): void {
    const num = this.baseNum * this.multiplier;
    const den = this.baseDen * this.multiplier;
    const compact = this.barH < 105;
    const labelY = -this.barH / 2 - (compact ? 25 : 32);

    this.fracOriginalText.setText(`${this.baseNum}/${this.baseDen}`);
    this.unitSubText.setText(
      this.multiplier > 1
        ? `${num} of ${den} ${denominatorName(den)}  (×${this.multiplier})`
        : `${this.baseNum} of ${this.baseDen} ${denominatorName(this.baseDen)}`
    );

    if (this.multiplier === 1) {
      this.fracOriginalText.setPosition(0, labelY).setColor('#f8f2e4');
      this.fracArrowText.setVisible(false);
      this.fracEquivText.setVisible(false);
    } else {
      this.fracOriginalText.setPosition(-54, labelY).setColor('#b8b2a6');
      this.fracArrowText.setVisible(true).setPosition(-12, labelY);
      this.fracEquivText
        .setVisible(true)
        .setText(`${num}/${den}`)
        .setPosition(44, labelY)
        .setColor(this.matched ? '#ffd166' : this.theme === 'amethyst' ? '#e5b8ff' : '#8ce9ff');
    }

    // Subtle dark-brass header plate behind fraction readout
    this.headerBg.clear();
    const plateW = Math.min(this.barW, 224);
    const plateH = compact ? 32 : 36;
    this.headerBg.fillStyle(0x131722, 0.86);
    this.headerBg.fillRoundedRect(-plateW / 2, labelY - plateH / 2, plateW, plateH, 8);
    this.headerBg.lineStyle(
      1.5,
      this.matched ? 0xffd166 : this.theme === 'amethyst' ? 0x9d4edd : 0x2ea8e6,
      this.matched ? 0.9 : 0.65
    );
    this.headerBg.strokeRoundedRect(-plateW / 2, labelY - plateH / 2, plateW, plateH, 8);
  }

  private drawGlow(timeSec: number): void {
    this.glowGfx.clear();
    const hw = this.barW / 2;
    const hh = this.barH / 2;

    if (this.matched) {
      const pulse = 0.22 + 0.14 * Math.sin(timeSec * 5.2);
      this.glowGfx.fillStyle(0xffd166, pulse);
      this.glowGfx.fillRoundedRect(-hw - 12, -hh - 12, this.barW + 24, this.barH + 24, 14);
      this.glowGfx.lineStyle(2.5, 0xffdf85, 0.85);
      this.glowGfx.strokeRoundedRect(-hw - 7, -hh - 7, this.barW + 14, this.barH + 14, 10);
    } else {
      const glowColor = this.theme === 'amethyst' ? 0x9d4edd : 0x1e96fc;
      this.glowGfx.fillStyle(glowColor, 0.12);
      this.glowGfx.fillRoundedRect(-hw - 8, -hh - 8, this.barW + 16, this.barH + 16, 11);
    }
  }

  private drawBar(): void {
    const g = this.barGfx;
    g.clear();

    const w = this.barW;
    const h = this.barH;
    const x0 = -w / 2;
    const y0 = -h / 2;

    // Outer drop shadow + hammered brass housing
    g.fillStyle(0x090b10, 0.88);
    g.fillRoundedRect(x0 - 6, y0 - 4, w + 12, h + 12, 9);

    g.fillStyle(0x523722, 1);
    g.fillRoundedRect(x0 - 5, y0 - 5, w + 10, h + 10, 8);
    g.lineStyle(2, 0xc89050, 0.95);
    g.strokeRoundedRect(x0 - 5, y0 - 5, w + 10, h + 10, 8);

    // Smoked glass base
    g.fillStyle(0x161b26, 0.96);
    g.fillRect(x0, y0, w, h);

    const cols = this.theme === 'amethyst' ? this.baseDen : this.multiplier;
    const rows = this.theme === 'amethyst' ? this.multiplier : this.baseDen;
    const cw = w / cols;
    const ch = h / rows;

    const baseFill = this.theme === 'amethyst' ? 0x7b2cbf : 0x0b66c3;
    const midFacet = this.theme === 'amethyst' ? 0xa64dff : 0x25a2f5;
    const brightEdge = this.theme === 'amethyst' ? 0xe9c4ff : 0xaef1ff;
    const deepCorner = this.theme === 'amethyst' ? 0x4b187a : 0x073b78;

    for (let c = 0; c < cols; c++) {
      for (let r = 0; r < rows; r++) {
        const cx = x0 + c * cw;
        const cy = y0 + r * ch;
        const isShaded = this.theme === 'amethyst' ? c < this.baseNum : r < this.baseNum;

        if (isShaded) {
          // Luminous stained-glass faceted fill
          g.fillStyle(baseFill, 0.92);
          g.fillRect(cx + 1, cy + 1, cw - 2, ch - 2);

          // Upper-left luminous facet triangle
          g.fillStyle(midFacet, 0.62);
          g.fillTriangle(cx + 2, cy + 2, cx + cw - 2, cy + 2, cx + 2, cy + ch - 2);

          // Deep lower-right refraction
          g.fillStyle(deepCorner, 0.35);
          g.fillTriangle(cx + cw - 2, cy + 2, cx + cw - 2, cy + ch - 2, cx + 2, cy + ch - 2);

          // Crisp glass specular highlight along top & left
          g.fillStyle(brightEdge, 0.42);
          g.fillRect(cx + 2, cy + 2, Math.max(2, cw - 4), Math.max(2, Math.min(5, ch * 0.16)));
          g.fillStyle(brightEdge, 0.22);
          g.fillRect(cx + 2, cy + 2, Math.max(2, Math.min(4, cw * 0.14)), Math.max(2, ch - 4));
        } else {
          // Unshaded smoked stained glass
          g.fillStyle(0x1d2332, 0.92);
          g.fillRect(cx + 1, cy + 1, cw - 2, ch - 2);
          g.fillStyle(0x2a3347, 0.35);
          g.fillRect(cx + 2, cy + 2, Math.max(2, cw - 4), Math.max(1, Math.min(3, ch * 0.12)));
        }
      }
    }

    // Draw original base leadwork lines (bold dark lead + subtle brass edge)
    g.lineStyle(3.5, 0x0f121a, 0.95);
    if (this.theme === 'amethyst') {
      for (let c = 1; c < this.baseDen; c++) {
        const lx = x0 + c * (w / this.baseDen);
        g.lineBetween(lx, y0, lx, y0 + h);
      }
    } else {
      for (let r = 1; r < this.baseDen; r++) {
        const ly = y0 + r * (h / this.baseDen);
        g.lineBetween(x0, ly, x0 + w, ly);
      }
    }

    // Draw precision grid-cutter overlay lines (luminous gold/amber)
    if (this.multiplier > 1) {
      const flashAlpha = 0.72 + this.sliceFlash * 0.28;
      const glowW = 4.5 + this.sliceFlash * 4.5;
      const lineColor = this.sliceFlash > 0.25 ? 0xfff3b0 : 0xffc857;

      if (this.theme === 'amethyst') {
        // Horizontal cuts
        for (let r = 1; r < this.multiplier; r++) {
          const ly = y0 + r * (h / this.multiplier);
          g.lineStyle(glowW, lineColor, 0.28 + this.sliceFlash * 0.45);
          g.lineBetween(x0, ly, x0 + w, ly);
          g.lineStyle(2, lineColor, flashAlpha);
          g.lineBetween(x0, ly, x0 + w, ly);
        }
      } else {
        // Vertical cuts
        for (let c = 1; c < this.multiplier; c++) {
          const lx = x0 + c * (w / this.multiplier);
          g.lineStyle(glowW, lineColor, 0.28 + this.sliceFlash * 0.45);
          g.lineBetween(lx, y0, lx, y0 + h);
          g.lineStyle(2, lineColor, flashAlpha);
          g.lineBetween(lx, y0, lx, y0 + h);
        }
      }
    }

    // Crisp inner leadwork border
    g.lineStyle(2.5, 0x10131c, 1);
    g.strokeRect(x0, y0, w, h);

    // Corner brass rivets
    const rivetOffsets = [
      [x0 - 2, y0 - 2],
      [x0 + w + 2, y0 - 2],
      [x0 - 2, y0 + h + 2],
      [x0 + w + 2, y0 + h + 2],
    ];
    for (const [rx, ry] of rivetOffsets) {
      g.fillStyle(0xf0c27b, 1);
      g.fillCircle(rx, ry, 2.5);
    }
  }

  private drawPreview(): void {
    this.previewGfx.clear();
    if (!this.hovered || this.locked) return;

    const nextMult = this.multiplier + 1;
    if (this.baseDen * nextMult > 48) return;

    const w = this.barW;
    const h = this.barH;
    const x0 = -w / 2;
    const y0 = -h / 2;

    this.previewGfx.lineStyle(1.5, 0xffe29a, 0.48);
    if (this.theme === 'amethyst') {
      for (let r = 1; r < nextMult; r++) {
        const ly = y0 + r * (h / nextMult);
        this.drawDashedLine(this.previewGfx, x0 + 4, ly, x0 + w - 4, ly, 8, 6);
      }
    } else {
      for (let c = 1; c < nextMult; c++) {
        const lx = x0 + c * (w / nextMult);
        this.drawDashedLine(this.previewGfx, lx, y0 + 4, lx, y0 + h - 4, 8, 6);
      }
    }
  }

  private drawDashedLine(
    g: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number,
    dash: number,
    gap: number
  ): void {
    const dx = x2 - x1;
    const dy = y2 - y1;
    const dist = Math.hypot(dx, dy);
    if (dist <= 0) return;
    const ux = dx / dist;
    const uy = dy / dist;
    let pos = 0;
    while (pos < dist) {
      const end = Math.min(dist, pos + dash);
      g.lineBetween(x1 + ux * pos, y1 + uy * pos, x1 + ux * end, y1 + uy * end);
      pos += dash + gap;
    }
  }
}
