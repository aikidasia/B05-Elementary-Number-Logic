import Phaser from 'phaser';
import { COLORS, HATS, HEX } from '../data/gameData';
import { ComparisonSymbol, HatDefinition } from '../types';
import { circusAudio } from './audio';

interface BearActor {
  container: Phaser.GameObjects.Container;
  sprite: Phaser.GameObjects.Sprite;
  hatSprite: Phaser.GameObjects.Image;
  side: 'left' | 'right';
  slotIndex: number;
  baseLocalX: number;
  baseLocalY: number;
  hopProgress: number;
  bouncePhase: number;
  // Tumbling physics state when wrong symbol tips the beam
  tumbling: boolean;
  vx: number;
  vy: number;
  vr: number;
  worldX: number;
  worldY: number;
  // Pyramid celebration target
  pyramidX: number;
  pyramidY: number;
}

export class SeesawRig {
  private scene: Phaser.Scene;
  public pivotX = 640;
  public pivotY = 430;
  public unitScale = 1;

  public leftCount = 0;
  public rightCount = 0;
  public angle = 0; // radians, positive tilts right side down
  public angularVel = 0;
  public locked = false;
  public lockedSymbol: ComparisonSymbol | null = null;
  public celebrating = false;
  public tumbling = false;

  private fulcrum: Phaser.GameObjects.Image;
  private beamContainer: Phaser.GameObjects.Container;
  private beamSprite: Phaser.GameObjects.Image;
  private keyholeGlow: Phaser.GameObjects.Image;
  private lockedBadgeContainer: Phaser.GameObjects.Container;
  private lockedBadgeBg: Phaser.GameObjects.Graphics;
  private lockedBadgeText: Phaser.GameObjects.Text;

  private leftCountBadge: Phaser.GameObjects.Container;
  private leftCountText: Phaser.GameObjects.Text;
  private rightCountBadge: Phaser.GameObjects.Container;
  private rightCountText: Phaser.GameObjects.Text;

  private leftPlusBtn: Phaser.GameObjects.Container;
  private leftMinusBtn: Phaser.GameObjects.Container;
  private rightPlusBtn: Phaser.GameObjects.Container;
  private rightMinusBtn: Phaser.GameObjects.Container;
  private adjustControlsVisible = false;

  private bears: BearActor[] = [];
  private equippedHat: HatDefinition = HATS[1];
  private onAdjustCallback: ((side: 'left' | 'right', delta: 1 | -1) => void) | null = null;

  constructor(scene: Phaser.Scene) {
    this.scene = scene;

    // Fulcrum stands behind the beam
    this.fulcrum = scene.add.image(0, 0, 'seesaw_fulcrum').setOrigin(0.5, 0.14).setDepth(12);

    // Beam container rotates around pivot
    this.beamContainer = scene.add.container(0, 0).setDepth(16);
    this.beamSprite = scene.add.image(0, 0, 'seesaw_beam').setOrigin(0.5, 0.5);
    this.keyholeGlow = scene.add.image(0, 0, 'soft_glow').setAlpha(0).setDepth(17);
    this.beamContainer.add([this.beamSprite, this.keyholeGlow]);

    // Locked badge sits in center of fulcrum when locked
    this.lockedBadgeContainer = scene.add.container(0, 0).setDepth(26).setVisible(false);
    this.lockedBadgeBg = scene.add.graphics();
    this.lockedBadgeText = scene.add
      .text(0, -1, '=', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '42px',
        color: HEX.ink,
      })
      .setOrigin(0.5);
    this.lockedBadgeContainer.add([this.lockedBadgeBg, this.lockedBadgeText]);

    // Count badges float neatly below/beside each pan
    const leftBadge = this.createCountBadge(COLORS.crimson);
    this.leftCountBadge = leftBadge.container;
    this.leftCountText = leftBadge.text;

    const rightBadge = this.createCountBadge(COLORS.mintDark);
    this.rightCountBadge = rightBadge.container;
    this.rightCountText = rightBadge.text;

    // Wooden +/- bear adjuster buttons
    this.leftPlusBtn = this.createAdjustButton('+', COLORS.mint, () => this.onAdjustCallback?.('left', 1));
    this.leftMinusBtn = this.createAdjustButton('−', COLORS.rose, () => this.onAdjustCallback?.('left', -1));
    this.rightPlusBtn = this.createAdjustButton('+', COLORS.mint, () => this.onAdjustCallback?.('right', 1));
    this.rightMinusBtn = this.createAdjustButton('−', COLORS.rose, () => this.onAdjustCallback?.('right', -1));
  }

  public setOnAdjust(cb: (side: 'left' | 'right', delta: 1 | -1) => void): void {
    this.onAdjustCallback = cb;
  }

  public setAdjustControlsVisible(visible: boolean): void {
    this.adjustControlsVisible = visible;
    this.leftPlusBtn.setVisible(visible);
    this.leftMinusBtn.setVisible(visible);
    this.rightPlusBtn.setVisible(visible);
    this.rightMinusBtn.setVisible(visible);
  }

  public setCountBadgesVisible(visible: boolean): void {
    this.leftCountBadge.setVisible(visible);
    this.rightCountBadge.setVisible(visible);
  }

  private createCountBadge(accentColor: number): {
    container: Phaser.GameObjects.Container;
    text: Phaser.GameObjects.Text;
  } {
    const container = this.scene.add.container(0, 0).setDepth(24);
    const g = this.scene.add.graphics();
    g.fillStyle(COLORS.ink, 0.25);
    g.fillCircle(0, 4, 30);
    g.fillStyle(COLORS.ivory, 1);
    g.fillCircle(0, 0, 28);
    g.lineStyle(4, accentColor, 1);
    g.strokeCircle(0, 0, 28);
    const text = this.scene.add
      .text(0, 1, '0', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '30px',
        color: HEX.ink,
      })
      .setOrigin(0.5);
    container.add([g, text]);
    return { container, text };
  }

  private createAdjustButton(
    label: string,
    fillColor: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const container = this.scene.add.container(0, 0).setDepth(28);
    const bg = this.scene.add.graphics();
    const draw = (pressed: boolean) => {
      bg.clear();
      bg.fillStyle(COLORS.ink, 0.35);
      bg.fillRoundedRect(-24, pressed ? -20 : -18, 48, 46, 13);
      bg.fillStyle(fillColor, 1);
      bg.fillRoundedRect(-24, pressed ? -21 : -24, 48, 46, 13);
      bg.lineStyle(3, COLORS.ink, 1);
      bg.strokeRoundedRect(-24, pressed ? -21 : -24, 48, 46, 13);
    };
    draw(false);

    const txt = this.scene.add
      .text(0, -2, label, {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '30px',
        color: HEX.ink,
      })
      .setOrigin(0.5);

    container.add([bg, txt]);
    container.setSize(52, 52);
    container.setInteractive({ useHandCursor: true });
    container.on('pointerdown', () => {
      draw(true);
      this.scene.tweens.add({
        targets: container,
        scaleX: this.unitScale * 0.92,
        scaleY: this.unitScale * 0.92,
        duration: 70,
        yoyo: true,
        onComplete: () => draw(false),
      });
      onClick();
    });
    container.on('pointerout', () => draw(false));
    return container;
  }

  public layout(pivotX: number, pivotY: number, unitScale: number): void {
    this.pivotX = pivotX;
    this.pivotY = pivotY;
    this.unitScale = unitScale;

    this.fulcrum.setPosition(pivotX, pivotY + 6 * unitScale);
    this.fulcrum.setScale(0.52 * unitScale);

    this.beamContainer.setPosition(pivotX, pivotY);
    this.beamSprite.setScale(0.68 * unitScale, 0.56 * unitScale);
    this.keyholeGlow.setScale(1.6 * unitScale);

    this.lockedBadgeContainer.setPosition(pivotX, pivotY);
    this.lockedBadgeContainer.setScale(unitScale);

    this.leftCountBadge.setScale(unitScale);
    this.rightCountBadge.setScale(unitScale);
    this.leftPlusBtn.setScale(unitScale);
    this.leftMinusBtn.setScale(unitScale);
    this.rightPlusBtn.setScale(unitScale);
    this.rightMinusBtn.setScale(unitScale);

    this.recomputeBearSlots();
    this.syncOverlayPositions();
  }

  public setEquippedHat(hatId: string): void {
    const found = HATS.find((h) => h.id === hatId) ?? HATS[1];
    this.equippedHat = found;
    for (const b of this.bears) {
      this.applyHatToBear(b);
    }
  }

  private applyHatToBear(b: BearActor): void {
    if (this.equippedHat.frame < 0) {
      b.hatSprite.setVisible(false);
    } else {
      b.hatSprite.setVisible(true);
      b.hatSprite.setFrame(this.equippedHat.frame);
      b.hatSprite.setScale(this.equippedHat.scaleBear * this.unitScale);
      b.hatSprite.setPosition(0, this.equippedHat.offsetYBear * this.unitScale);
    }
  }

  public setCounts(left: number, right: number, animateEntrance = true): void {
    this.clearBears();
    this.leftCount = Phaser.Math.Clamp(left, 0, 10);
    this.rightCount = Phaser.Math.Clamp(right, 0, 10);
    this.locked = false;
    this.lockedSymbol = null;
    this.celebrating = false;
    this.tumbling = false;
    this.lockedBadgeContainer.setVisible(false);
    this.keyholeGlow.setAlpha(0);

    for (let i = 0; i < this.leftCount; i++) {
      this.spawnBear('left', i, animateEntrance ? i * 0.06 : 0);
    }
    for (let i = 0; i < this.rightCount; i++) {
      this.spawnBear('right', i, animateEntrance ? i * 0.06 : 0);
    }

    this.recomputeBearSlots();
    this.updateCountText();

    // Give a lively initial weight impulse so the seesaw visibly reacts
    const diff = this.rightCount - this.leftCount;
    this.angularVel += diff * 0.12;
  }

  public adjustSide(side: 'left' | 'right', delta: 1 | -1): boolean {
    if (this.locked || this.celebrating || this.tumbling) return false;
    if (side === 'left') {
      const next = this.leftCount + delta;
      if (next < 1 || next > 10) return false;
      if (delta > 0) {
        this.leftCount = next;
        this.spawnBear('left', this.leftCount - 1, 0);
        this.angularVel -= 0.42;
        circusAudio.playSfx('bear_hop', 0.75);
      } else {
        this.removeLastBear('left');
        this.leftCount = next;
        this.angularVel += 0.3;
        circusAudio.playSfx('bear_remove', 0.7);
      }
    } else {
      const next = this.rightCount + delta;
      if (next < 1 || next > 10) return false;
      if (delta > 0) {
        this.rightCount = next;
        this.spawnBear('right', this.rightCount - 1, 0);
        this.angularVel += 0.42;
        circusAudio.playSfx('bear_hop', 0.75);
      } else {
        this.removeLastBear('right');
        this.rightCount = next;
        this.angularVel -= 0.3;
        circusAudio.playSfx('bear_remove', 0.7);
      }
    }
    this.recomputeBearSlots();
    this.updateCountText();
    return true;
  }

  private spawnBear(side: 'left' | 'right', slotIndex: number, delaySec: number): void {
    const container = this.scene.add.container(0, 0).setDepth(20);
    const sprite = this.scene.add.sprite(0, 0, 'circus_bear').setOrigin(0.5, 0.92);
    sprite.setScale(0.165 * this.unitScale);

    const hatSprite = this.scene.add.image(0, 0, 'circus_hats', Math.max(0, this.equippedHat.frame)).setOrigin(0.5, 0.94);
    container.add([sprite, hatSprite]);

    const actor: BearActor = {
      container,
      sprite,
      hatSprite,
      side,
      slotIndex,
      baseLocalX: 0,
      baseLocalY: 0,
      hopProgress: -delaySec,
      bouncePhase: Math.random() * Math.PI * 2,
      tumbling: false,
      vx: 0,
      vy: 0,
      vr: 0,
      worldX: this.pivotX,
      worldY: this.pivotY,
      pyramidX: 0,
      pyramidY: 0,
    };

    this.applyHatToBear(actor);
    this.bears.push(actor);
    this.beamContainer.add(container);
  }

  private removeLastBear(side: 'left' | 'right'): void {
    for (let i = this.bears.length - 1; i >= 0; i--) {
      if (this.bears[i].side === side) {
        this.bears[i].container.destroy();
        this.bears.splice(i, 1);
        return;
      }
    }
  }

  private clearBears(): void {
    for (const b of this.bears) {
      b.container.destroy();
    }
    this.bears = [];
  }

  private recomputeBearSlots(): void {
    const leftBears = this.bears.filter((b) => b.side === 'left');
    const rightBears = this.bears.filter((b) => b.side === 'right');

    const assignGroup = (group: BearActor[], dir: -1 | 1) => {
      const count = group.length;
      const centerDist = 165 * this.unitScale;
      const bearW = 43 * this.unitScale;
      const rowH = 58 * this.unitScale;
      const beamTopY = -43 * this.unitScale;

      // Arrange cleanly in 1 or 2 cozy rows (bottom row up to 5, second row stacked on top)
      const bottomRowMax = Math.min(5, count);
      const topRowCount = Math.max(0, count - bottomRowMax);

      for (let i = 0; i < count; i++) {
        const b = group[i];
        b.slotIndex = i;
        b.sprite.setScale(0.165 * this.unitScale);
        this.applyHatToBear(b);

        if (i < bottomRowMax) {
          const offset = (i - (bottomRowMax - 1) / 2) * bearW;
          b.baseLocalX = dir * centerDist + offset;
          b.baseLocalY = beamTopY;
        } else {
          const topIdx = i - bottomRowMax;
          const offset = (topIdx - (topRowCount - 1) / 2) * bearW;
          b.baseLocalX = dir * centerDist + offset;
          b.baseLocalY = beamTopY - rowH;
        }

        // Compute pyramid celebration stack positions (neat triangle pyramid!)
        // Row capacities from bottom: 4, 3, 2, 1 (handles up to 10 bears)
        const pyramidRows = [4, 3, 2, 1];
        let rem = i;
        let pRow = 0;
        while (pRow < pyramidRows.length - 1 && rem >= pyramidRows[pRow]) {
          rem -= pyramidRows[pRow];
          pRow++;
        }
        const rowLen = Math.min(pyramidRows[pRow], Math.max(1, count - pyramidRows.slice(0, pRow).reduce((a, c) => a + c, 0)));
        const pOffset = (rem - (rowLen - 1) / 2) * (38 * this.unitScale);
        b.pyramidX = dir * centerDist + pOffset;
        b.pyramidY = beamTopY - pRow * (48 * this.unitScale);
      }
    };

    assignGroup(leftBears, -1);
    assignGroup(rightBears, 1);
  }

  private updateCountText(): void {
    this.leftCountText.setText(String(this.leftCount));
    this.rightCountText.setText(String(this.rightCount));
  }

  public setKeyholeHighlight(active: boolean): void {
    this.keyholeGlow.setAlpha(active ? 0.95 : 0);
  }

  public getFulcrumPoint(): { x: number; y: number } {
    return { x: this.pivotX, y: this.pivotY };
  }

  public bumpFromBall(impactX: number, strength = 0.55): void {
    if (this.locked || this.celebrating || this.tumbling) return;
    const sideDir = impactX < this.pivotX ? -1 : 1;
    // Pushing upward from underneath lifts that side
    this.angularVel -= sideDir * strength;
    circusAudio.playSfx('creak', 0.45);
  }

  public lockSuccess(symbol: ComparisonSymbol): void {
    this.locked = true;
    this.lockedSymbol = symbol;
    this.celebrating = true;
    this.angularVel = 0;
    this.keyholeGlow.setAlpha(0.85);

    // Draw gleaming golden lock-wedge badge at fulcrum
    this.lockedBadgeBg.clear();
    this.lockedBadgeBg.fillStyle(COLORS.ink, 0.35);
    this.lockedBadgeBg.fillRoundedRect(-30, -26, 60, 60, 14);
    this.lockedBadgeBg.fillStyle(COLORS.goldBright, 1);
    this.lockedBadgeBg.fillRoundedRect(-30, -30, 60, 60, 14);
    this.lockedBadgeBg.lineStyle(4, COLORS.ink, 1);
    this.lockedBadgeBg.strokeRoundedRect(-30, -30, 60, 60, 14);
    this.lockedBadgeText.setText(symbol);
    this.lockedBadgeContainer.setVisible(true).setScale(this.unitScale * 0.4);
    this.scene.tweens.add({
      targets: this.lockedBadgeContainer,
      scaleX: this.unitScale * 1.12,
      scaleY: this.unitScale * 1.12,
      duration: 240,
      ease: 'Back.easeOut',
      onComplete: () => {
        this.scene.tweens.add({
          targets: this.lockedBadgeContainer,
          scaleX: this.unitScale,
          scaleY: this.unitScale,
          duration: 140,
        });
      },
    });

    // Play bear cheer animation & hop into pyramid stack
    for (const b of this.bears) {
      b.sprite.play('bear_cheer', true);
    }
  }

  public triggerWrongSpill(chosenSymbol: ComparisonSymbol): void {
    this.tumbling = true;
    this.locked = false;

    // Dramatic tip toward the heavier side (or chosen wrong direction if equal)
    let tipDir = this.rightCount >= this.leftCount ? 1 : -1;
    if (this.rightCount === this.leftCount) {
      tipDir = chosenSymbol === '<' ? 1 : -1;
    }
    this.angularVel = tipDir * 4.5;

    // Detach bears from beam into world space with comical tumble velocities
    const cos = Math.cos(this.angle);
    const sin = Math.sin(this.angle);
    for (const b of this.bears) {
      const wx = this.pivotX + b.container.x * cos - b.container.y * sin;
      const wy = this.pivotY + b.container.x * sin + b.container.y * cos;
      this.beamContainer.remove(b.container);
      this.scene.add.existing(b.container);
      b.container.setPosition(wx, wy).setDepth(25);
      b.tumbling = true;
      b.worldX = wx;
      b.worldY = wy;
      b.vx = (tipDir * (140 + Math.random() * 140) + (Math.random() - 0.5) * 90) * this.unitScale;
      b.vy = -(160 + Math.random() * 150) * this.unitScale;
      b.vr = (Math.random() < 0.5 ? -1 : 1) * (4 + Math.random() * 5);
    }
  }

  public update(dt: number, elapsed: number, floorY: number): void {
    const safeDt = Math.min(dt, 0.05);

    if (!this.locked) {
      // Exact count physics: target angle proportional to (rightCount - leftCount)
      const diff = this.rightCount - this.leftCount;
      const maxAngle = this.tumbling ? Phaser.Math.DegToRad(36) : Phaser.Math.DegToRad(21);
      const targetAngle = this.tumbling
        ? (this.angularVel >= 0 ? 1 : -1) * Phaser.Math.DegToRad(34)
        : Phaser.Math.Clamp(diff * Phaser.Math.DegToRad(4.4), -maxAngle, maxAngle);

      const stiffness = this.tumbling ? 18 : 26;
      const damping = this.tumbling ? 2.5 : 4.2;
      const accel = (targetAngle - this.angle) * stiffness;
      this.angularVel += accel * safeDt;
      this.angularVel *= Math.exp(-damping * safeDt);
      this.angle = Phaser.Math.Clamp(this.angle + this.angularVel * safeDt, -Phaser.Math.DegToRad(38), Phaser.Math.DegToRad(38));
    }

    this.beamContainer.setRotation(this.angle);

    // Update bears
    const gravity = 820 * this.unitScale;
    for (const b of this.bears) {
      if (b.tumbling) {
        b.vy += gravity * safeDt;
        b.worldX += b.vx * safeDt;
        b.worldY += b.vy * safeDt;
        if (b.worldY > floorY) {
          b.worldY = floorY;
          b.vy = -Math.abs(b.vy) * 0.45;
          b.vx *= 0.72;
          b.vr *= 0.6;
        }
        b.container.setPosition(b.worldX, b.worldY);
        b.container.rotation += b.vr * safeDt;
      } else if (this.celebrating) {
        // Smoothly hop into synchronized pyramid formation
        const lerpRate = 1 - Math.exp(-9 * safeDt);
        const hopBob = Math.abs(Math.sin(elapsed * 7 + b.slotIndex * 0.35)) * 10 * this.unitScale;
        b.container.x = Phaser.Math.Linear(b.container.x, b.pyramidX, lerpRate);
        b.container.y = Phaser.Math.Linear(b.container.y, b.pyramidY - hopBob, lerpRate);
        b.container.rotation = -this.angle; // Keep bears upright on pyramid!
      } else {
        b.hopProgress = Math.min(1, b.hopProgress + safeDt * 3.8);
        const t = Math.max(0, b.hopProgress);
        const hopArc = t < 1 ? Math.sin(t * Math.PI) * 34 * this.unitScale : 0;
        const idleBob = Math.sin(elapsed * 3.6 + b.bouncePhase) * 2.2 * this.unitScale;
        b.container.x = b.baseLocalX;
        b.container.y = b.baseLocalY - hopArc + idleBob;
        b.container.rotation = -this.angle * 0.65;
      }
    }

    this.syncOverlayPositions();
  }

  private syncOverlayPositions(): void {
    const cos = Math.cos(this.angle);
    const sin = Math.sin(this.angle);
    const armDist = 175 * this.unitScale;
    const badgeDrop = 52 * this.unitScale;

    const lx = this.pivotX - armDist * cos;
    const ly = this.pivotY - armDist * sin + badgeDrop;
    const rx = this.pivotX + armDist * cos;
    const ry = this.pivotY + armDist * sin + badgeDrop;

    this.leftCountBadge.setPosition(lx, ly);
    this.rightCountBadge.setPosition(rx, ry);

    if (this.adjustControlsVisible) {
      const btnSpread = 54 * this.unitScale;
      this.leftMinusBtn.setPosition(lx - btnSpread, ly);
      this.leftPlusBtn.setPosition(lx + btnSpread, ly);
      this.rightMinusBtn.setPosition(rx - btnSpread, ry);
      this.rightPlusBtn.setPosition(rx + btnSpread, ry);
    }
  }
}
