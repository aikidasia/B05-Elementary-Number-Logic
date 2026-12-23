import Phaser from 'phaser';
import type { Operation } from '../types';
import type { CellPoint } from './crystalBar';
import { denominatorName, formatFractionResult } from '../math/fractions';

export interface ForgeAnimationParams {
  numA: number;
  numB: number;
  den: number;
  op: Operation;
  fromA: CellPoint[];
  fromB: CellPoint[];
  onUnitLand?: () => void;
  onComplete?: () => void;
}

export class AlloyMoldView {
  public readonly container: Phaser.GameObjects.Container;
  private readonly scene: Phaser.Scene;
  private readonly frameGfx: Phaser.GameObjects.Graphics;
  private readonly cellsGfx: Phaser.GameObjects.Graphics;
  private readonly flyingLayer: Phaser.GameObjects.Container;
  private readonly statusText: Phaser.GameObjects.Text;
  private readonly equationText: Phaser.GameObjects.Text;
  private readonly wholeBadgeA: Phaser.GameObjects.Text;
  private readonly wholeBadgeB: Phaser.GameObjects.Text;

  private moldW = 520;
  private moldH = 74;
  private matchedDen: number | null = null;
  private forgedState: {
    numA: number;
    numB: number;
    den: number;
    op: Operation;
    filledAmethyst: number;
    filledSapphire: number;
    cancelledCount: number;
  } | null = null;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;
    this.container = scene.add.container(0, 0);
    this.frameGfx = scene.add.graphics();
    this.cellsGfx = scene.add.graphics();
    this.flyingLayer = scene.add.container(0, 0);

    this.statusText = scene.add
      .text(0, 0, 'ALLOY MOLD — SUBDIVIDE BOTH BARS TO MATCHING UNITS', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '13px',
        color: '#b8b0a0',
        letterSpacing: 1,
      })
      .setOrigin(0.5, 0.5);

    this.equationText = scene.add
      .text(0, 0, '', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '22px',
        color: '#ffe599',
        stroke: '#10131c',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setVisible(false);

    this.wholeBadgeA = scene.add
      .text(0, 0, '1 WHOLE', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '11px',
        color: '#ffd166',
      })
      .setOrigin(0.5, 0.5)
      .setVisible(false);

    this.wholeBadgeB = scene.add
      .text(0, 0, 'OVERFLOW', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '11px',
        color: '#90e0ef',
      })
      .setOrigin(0.5, 0.5)
      .setVisible(false);

    this.container.add([
      this.frameGfx,
      this.cellsGfx,
      this.statusText,
      this.equationText,
      this.wholeBadgeA,
      this.wholeBadgeB,
      this.flyingLayer,
    ]);
  }

  public setLayout(x: number, y: number, w: number, h: number, compact = false): void {
    this.container.setPosition(x, y);
    this.moldW = Math.round(w);
    this.moldH = Math.round(h);

    this.statusText.setFontSize(compact ? '11px' : '13px');
    this.equationText.setFontSize(compact ? '17px' : '22px');
    this.equationText.setPosition(0, -this.moldH / 2 - (compact ? 18 : 22));
    this.statusText.setPosition(0, 0);

    this.redraw();
  }

  public reset(matchedDen: number | null): void {
    this.matchedDen = matchedDen;
    this.forgedState = null;
    this.flyingLayer.removeAll(true);
    this.equationText.setVisible(false);
    this.wholeBadgeA.setVisible(false);
    this.wholeBadgeB.setVisible(false);
    this.statusText.setVisible(true);
    this.updateStatusCopy();
    this.redraw();
  }

  public setMatchedDenominator(den: number | null): void {
    if (this.forgedState) return;
    this.matchedDen = den;
    this.updateStatusCopy();
    this.redraw();
  }

  private updateStatusCopy(): void {
    if (this.matchedDen) {
      this.statusText
        .setText(`RESONANCE LOCKED (${denominatorName(this.matchedDen).toUpperCase()}) — READY TO FORGE`)
        .setColor('#ffd166');
    } else {
      this.statusText
        .setText('ALLOY MOLD — MATCH UNIT SIZES TO FORGE')
        .setColor('#a7a096');
    }
  }

  public playForgeAnimation(params: ForgeAnimationParams): void {
    const { numA, numB, den, op, fromA, fromB, onUnitLand, onComplete } = params;
    this.flyingLayer.removeAll(true);
    this.statusText.setVisible(false);

    this.forgedState = {
      numA,
      numB,
      den,
      op,
      filledAmethyst: 0,
      filledSapphire: 0,
      cancelledCount: 0,
    };

    const resultNum = op === '+' ? numA + numB : numA - numB;
    const isOverflow = op === '+' && resultNum > den;
    const opSymbol = op === '+' ? '+' : '−';
    const fmt = formatFractionResult(resultNum, den);
    let eq = `${numA}/${den} ${opSymbol} ${numB}/${den} = ${fmt.raw}`;
    if (fmt.simplified && fmt.simplified !== fmt.raw) {
      eq += ` = ${fmt.simplified}`;
    }
    if (fmt.mixed) {
      eq += ` = ${fmt.mixed}`;
    }

    this.equationText.setText(eq).setVisible(true).setAlpha(0);
    this.scene.tweens.add({
      targets: this.equationText,
      alpha: 1,
      duration: 380,
      ease: 'Quad.easeOut',
    });

    this.redraw();

    const maxTiles = Math.max(numA + numB, 1);
    const staggerMs = Math.max(24, Math.min(60, Math.round(480 / maxTiles)));
    const travelMs = 280;

    // Step 1: Fly Amethyst cells into slots 0 .. numA - 1
    for (let i = 0; i < numA; i++) {
      const src = fromA[i % fromA.length];
      const dst = this.getSlotLocalRect(i, den, isOverflow);
      this.spawnFlyingTile(
        src.x - this.container.x,
        src.y - this.container.y,
        dst.x + dst.w / 2,
        dst.y + dst.h / 2,
        dst.w,
        dst.h,
        0x9d4edd,
        0xe5b8ff,
        i * staggerMs,
        travelMs,
        () => {
          if (!this.forgedState) return;
          this.forgedState.filledAmethyst = Math.min(numA, this.forgedState.filledAmethyst + 1);
          this.redraw();
          if (i % 2 === 0 || numA <= 6) onUnitLand?.();
        }
      );
    }

    const phase2Start = numA * staggerMs + 140;

    // Step 2: Fly Sapphire cells
    for (let j = 0; j < numB; j++) {
      const src = fromB[j % fromB.length];
      const targetIndex = op === '+' ? numA + j : numA - 1 - j;
      const dst = this.getSlotLocalRect(Math.max(0, targetIndex), den, isOverflow);

      this.spawnFlyingTile(
        src.x - this.container.x,
        src.y - this.container.y,
        dst.x + dst.w / 2,
        dst.y + dst.h / 2,
        dst.w,
        dst.h,
        0x2196f3,
        0x90e0ef,
        phase2Start + j * staggerMs,
        travelMs,
        () => {
          if (!this.forgedState) return;
          if (op === '+') {
            this.forgedState.filledSapphire = Math.min(numB, this.forgedState.filledSapphire + 1);
          } else {
            this.forgedState.cancelledCount = Math.min(numB, this.forgedState.cancelledCount + 1);
            this.spawnCancelBurst(dst.x + dst.w / 2, dst.y + dst.h / 2);
          }
          this.redraw();
          if (j % 2 === 0 || numB <= 6) onUnitLand?.();
        }
      );
    }

    const totalMs = phase2Start + numB * staggerMs + travelMs + 120;
    this.scene.time.delayedCall(totalMs, () => {
      onComplete?.();
    });
  }

  private spawnFlyingTile(
    sx: number,
    sy: number,
    tx: number,
    ty: number,
    w: number,
    h: number,
    fillColor: number,
    borderColor: number,
    delayMs: number,
    durationMs: number,
    onArrive: () => void
  ): void {
    const tile = this.scene.add.rectangle(
      sx,
      sy,
      Math.max(8, w - 2),
      Math.max(12, h - 4),
      fillColor,
      0.92
    );
    tile.setStrokeStyle(1.5, borderColor, 0.9);
    tile.setAlpha(0);
    this.flyingLayer.add(tile);

    this.scene.tweens.add({
      targets: tile,
      x: tx,
      y: ty,
      alpha: 1,
      delay: delayMs,
      duration: durationMs,
      ease: 'Cubic.easeInOut',
      onStart: () => {
        tile.setAlpha(0.95);
      },
      onComplete: () => {
        tile.destroy();
        onArrive();
      },
    });
  }

  private spawnCancelBurst(lx: number, ly: number): void {
    const ring = this.scene.add.circle(lx, ly, 8, 0xc8f4ff, 0.7);
    this.flyingLayer.add(ring);
    this.scene.tweens.add({
      targets: ring,
      scale: 2.3,
      alpha: 0,
      duration: 240,
      ease: 'Quad.easeOut',
      onComplete: () => ring.destroy(),
    });
  }

  private getSlotLocalRect(
    slotIndex: number,
    den: number,
    isOverflow: boolean
  ): { x: number; y: number; w: number; h: number } {
    const padX = 10;
    const padY = 9;
    const innerH = this.moldH - padY * 2;
    const y = -innerH / 2;

    if (!isOverflow) {
      const innerW = this.moldW - padX * 2;
      const sw = innerW / den;
      return {
        x: -innerW / 2 + slotIndex * sw,
        y,
        w: sw,
        h: innerH,
      };
    }

    // Two side-by-side whole bars separated by a brass divider gap
    const gap = 18;
    const singleBarW = (this.moldW - padX * 2 - gap) / 2;
    const sw = singleBarW / den;
    if (slotIndex < den) {
      return {
        x: -this.moldW / 2 + padX + slotIndex * sw,
        y,
        w: sw,
        h: innerH,
      };
    }
    const remIdx = slotIndex - den;
    return {
      x: gap / 2 + remIdx * sw,
      y,
      w: sw,
      h: innerH,
    };
  }

  private redraw(): void {
    const fg = this.frameGfx;
    const cg = this.cellsGfx;
    fg.clear();
    cg.clear();

    const w = this.moldW;
    const h = this.moldH;
    const x0 = -w / 2;
    const y0 = -h / 2;

    // Recessed anvil alloy mold housing
    fg.fillStyle(0x0b0e15, 0.92);
    fg.fillRoundedRect(x0 - 6, y0 - 6, w + 12, h + 12, 10);

    const borderColor = this.forgedState
      ? 0xffd166
      : this.matchedDen
      ? 0xf4c56a
      : 0x8a643b;
    fg.lineStyle(2.2, borderColor, this.forgedState || this.matchedDen ? 0.95 : 0.72);
    fg.strokeRoundedRect(x0 - 4, y0 - 4, w + 8, h + 8, 9);

    fg.fillStyle(0x141924, 0.94);
    fg.fillRoundedRect(x0, y0, w, h, 6);

    if (!this.forgedState) {
      // If denominators match, show faint golden unit guidelines inside the mold!
      if (this.matchedDen && this.matchedDen <= 48) {
        const innerW = w - 20;
        const sw = innerW / this.matchedDen;
        cg.lineStyle(1, 0xffd166, 0.22);
        for (let i = 1; i < this.matchedDen; i++) {
          const lx = -innerW / 2 + i * sw;
          cg.lineBetween(lx, y0 + 8, lx, y0 + h - 8);
        }
      }
      return;
    }

    const { numA, numB, den, op, filledAmethyst, filledSapphire, cancelledCount } = this.forgedState;
    const resultNum = op === '+' ? numA + numB : numA - numB;
    const isOverflow = op === '+' && resultNum > den;
    const totalSlots = isOverflow ? den * 2 : den;

    this.wholeBadgeA.setVisible(isOverflow);
    this.wholeBadgeB.setVisible(isOverflow);
    if (isOverflow) {
      const gap = 18;
      const singleBarW = (w - 20 - gap) / 2;
      this.wholeBadgeA.setPosition(-gap / 2 - singleBarW / 2, h / 2 + 12);
      this.wholeBadgeB.setPosition(gap / 2 + singleBarW / 2, h / 2 + 12);
    }

    // Draw all empty mold slots
    for (let i = 0; i < totalSlots; i++) {
      const r = this.getSlotLocalRect(i, den, isOverflow);
      cg.fillStyle(0x1c2231, 0.9);
      cg.fillRect(r.x + 1, r.y + 1, Math.max(1, r.w - 2), r.h - 2);
      cg.lineStyle(1.2, 0x0e1118, 0.95);
      cg.strokeRect(r.x, r.y, r.w, r.h);
    }

    if (op === '+') {
      // Filled amethyst units
      for (let i = 0; i < filledAmethyst; i++) {
        const r = this.getSlotLocalRect(i, den, isOverflow);
        this.drawFilledCell(cg, r, 0x8d3fd6, 0xe0aaff);
      }
      // Filled sapphire units
      for (let j = 0; j < filledSapphire; j++) {
        const r = this.getSlotLocalRect(numA + j, den, isOverflow);
        this.drawFilledCell(cg, r, 0x1e88e5, 0x90e0ef);
      }
    } else {
      // Subtraction: remaining amethyst units are 0 .. filledAmethyst - cancelledCount - 1
      const remaining = Math.max(0, filledAmethyst - cancelledCount);
      for (let i = 0; i < remaining; i++) {
        const r = this.getSlotLocalRect(i, den, isOverflow);
        this.drawFilledCell(cg, r, 0x8d3fd6, 0xe0aaff);
      }
      // Faint ghost outlines for cancelled units so student visually sees subtraction!
      for (let k = remaining; k < filledAmethyst; k++) {
        const r = this.getSlotLocalRect(k, den, isOverflow);
        cg.lineStyle(1.5, 0x90e0ef, 0.45);
        cg.strokeRect(r.x + 2, r.y + 2, Math.max(1, r.w - 4), r.h - 4);
        cg.lineBetween(r.x + 3, r.y + 3, r.x + r.w - 3, r.y + r.h - 3);
      }
    }

    // Highlight outer border of each whole bar
    if (isOverflow) {
      const gap = 18;
      const singleBarW = (w - 20 - gap) / 2;
      cg.lineStyle(2, 0xffd166, 0.9);
      cg.strokeRect(-w / 2 + 10, -(h - 18) / 2, singleBarW, h - 18);
      cg.lineStyle(1.8, 0x90e0ef, 0.7);
      cg.strokeRect(gap / 2, -(h - 18) / 2, singleBarW, h - 18);
    } else {
      cg.lineStyle(2, 0xffd166, 0.85);
      cg.strokeRect(-w / 2 + 10, -(h - 18) / 2, w - 20, h - 18);
    }
  }

  private drawFilledCell(
    g: Phaser.GameObjects.Graphics,
    r: { x: number; y: number; w: number; h: number },
    fill: number,
    highlight: number
  ): void {
    const pad = r.w > 12 ? 1.5 : 0.75;
    g.fillStyle(fill, 0.95);
    g.fillRect(r.x + pad, r.y + pad, Math.max(1, r.w - pad * 2), r.h - pad * 2);
    g.fillStyle(highlight, 0.36);
    g.fillRect(r.x + pad, r.y + pad, Math.max(1, r.w - pad * 2), Math.max(2, r.h * 0.2));
    g.lineStyle(1, 0x10131c, 0.9);
    g.strokeRect(r.x, r.y, r.w, r.h);
  }
}
