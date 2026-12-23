import Phaser from 'phaser';
import { ArchLevel, TankState } from '../types';
import { areEquivalent, isTankGoalMet } from '../levels';

interface WaterParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  alpha: number;
  life: number;
  maxLife: number;
  color: number;
}

interface TankRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface AqueductSceneCallbacks {
  onSluiceClick: () => void;
  onPendulumTick: () => void;
  onSceneReady: () => void;
}

export class AqueductScene extends Phaser.Scene {
  private callbacks?: AqueductSceneCallbacks;

  private bgImage?: Phaser.GameObjects.Image;
  private engineerSprite?: Phaser.GameObjects.Image;
  private sluiceSprite?: Phaser.GameObjects.Sprite;
  private pendulumSprite?: Phaser.GameObjects.Image;
  private worldGfx?: Phaser.GameObjects.Graphics;
  private waterGfx?: Phaser.GameObjects.Graphics;
  private overlayGfx?: Phaser.GameObjects.Graphics;

  private tankLabels: Phaser.GameObjects.Text[] = [];
  private tankBadges: Phaser.GameObjects.Text[] = [];

  private level?: ArchLevel;
  private tanks: TankState[] = [];
  private calipersActive = false;
  private pendulumActive = false;
  private sluiceOpen = false;
  private cascadeTimer = 0;
  private overflowTimer = 0;
  private overflowTankIndices: number[] = [];

  private elapsed = 0;
  private pendulumAngle = 0;
  private pendulumPhase = 0;
  private lastPendulumSign = 1;
  private engineerBounce = 0;

  private particles: WaterParticle[] = [];
  private bubbles: Array<{ tankIdx: number; u: number; v: number; speed: number; r: number }> = [];

  private reservoirRect: TankRect = { x: 200, y: 180, w: 120, h: 200 };
  private downstreamRects: TankRect[] = [];
  private bridgeY = 400;
  private spoutX = 900;
  private spoutY = 390;

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'AqueductScene' });
  }

  setCallbacks(callbacks: AqueductSceneCallbacks): void {
    this.callbacks = callbacks;
  }

  preload(): void {
    this.load.image('bg_gorge', 'assets/backgrounds/aqueduct_gorge.png');
    this.load.image('engineer', 'assets/sprites/engineer.png');
    this.load.image('pendulum', 'assets/sprites/tool_pendulum.png');
    this.load.spritesheet('sluice_lever', 'assets/sprites/sluice_lever_2x1.png', {
      frameWidth: 256,
      frameHeight: 256,
    });
  }

  create(): void {
    // Reset per-run state cleanly
    this.particles = [];
    this.tankLabels = [];
    this.tankBadges = [];
    this.elapsed = 0;
    this.cascadeTimer = 0;
    this.overflowTimer = 0;
    this.engineerBounce = 0;

    // Seed ambient water bubbles
    this.bubbles = [];
    for (let t = -1; t < 2; t++) {
      for (let i = 0; i < 6; i++) {
        this.bubbles.push({
          tankIdx: t,
          u: 0.14 + Math.random() * 0.72,
          v: Math.random(),
          speed: 0.14 + Math.random() * 0.18,
          r: 2 + Math.random() * 2.5,
        });
      }
    }

    // Background gorge
    this.bgImage = this.add.image(0, 0, 'bg_gorge').setOrigin(0.5, 0.5).setDepth(0);

    // Graphics layers
    this.worldGfx = this.add.graphics().setDepth(2);
    this.waterGfx = this.add.graphics().setDepth(4);
    this.overlayGfx = this.add.graphics().setDepth(8);

    // Hydraulic Engineer sprite
    this.engineerSprite = this.add
      .image(0, 0, 'engineer')
      .setOrigin(0.5, 1)
      .setDepth(5);

    // Main Bronze Sluice Lever sprite (interactive!)
    this.sluiceSprite = this.add
      .sprite(0, 0, 'sluice_lever', 0)
      .setOrigin(0.5, 1)
      .setDepth(6)
      .setInteractive({ useHandCursor: true });
    this.sluiceSprite.on('pointerdown', () => {
      this.callbacks?.onSluiceClick();
    });

    // Divining Pendulum sprite (visible when Pendulum tool is active)
    this.pendulumSprite = this.add
      .image(0, 0, 'pendulum')
      .setOrigin(0.5, 0.08)
      .setDepth(9)
      .setVisible(this.pendulumActive);

    this.layoutWorld(this.scale.width, this.scale.height);

    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layoutWorld(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
        this.resizeHandler = undefined;
      }
      this.clearTankTexts();
    });

    if (this.level) {
      this.rebuildTankTexts();
    }

    this.callbacks?.onSceneReady();
  }

  private clearTankTexts(): void {
    for (const t of this.tankLabels) t.destroy();
    for (const b of this.tankBadges) b.destroy();
    this.tankLabels = [];
    this.tankBadges = [];
  }

  private rebuildTankTexts(): void {
    this.clearTankTexts();
    if (!this.level || !this.worldGfx) return;

    const total = 1 + this.tanks.length;
    for (let i = 0; i < total; i++) {
      const label = this.add
        .text(0, 0, '', {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: '22px',
          fontStyle: 'bold',
          color: '#fff6df',
          stroke: '#2a1a0e',
          strokeThickness: 5,
          align: 'center',
        })
        .setOrigin(0.5, 0.5)
        .setDepth(10);
      this.tankLabels.push(label);

      const badge = this.add
        .text(0, 0, '', {
          fontFamily: 'SpectralBold, Georgia, serif',
          fontSize: '14px',
          color: '#ffe5b0',
          stroke: '#26170c',
          strokeThickness: 4,
          align: 'center',
        })
        .setOrigin(0.5, 0.5)
        .setDepth(10);
      this.tankBadges.push(badge);
    }

    this.layoutWorld(this.scale.width, this.scale.height);
  }

  syncState(
    level: ArchLevel,
    tanks: TankState[],
    tools: { calipers: boolean; pendulum: boolean },
    sluiceOpen: boolean
  ): void {
    const levelChanged = !this.level || this.level.id !== level.id || this.tanks.length !== tanks.length;
    this.level = level;
    this.tanks = tanks;
    this.calipersActive = tools.calipers;
    this.pendulumActive = tools.pendulum;
    this.sluiceOpen = sluiceOpen;

    if (this.sluiceSprite) {
      this.sluiceSprite.setFrame(sluiceOpen ? 1 : 0);
    }
    if (this.pendulumSprite) {
      this.pendulumSprite.setVisible(this.pendulumActive);
    }
    if (levelChanged && this.worldGfx) {
      this.rebuildTankTexts();
    }
  }

  triggerCascade(): void {
    this.sluiceOpen = true;
    this.cascadeTimer = 2.6;
    this.engineerBounce = 1.0;
    if (this.sluiceSprite) {
      this.sluiceSprite.setFrame(1);
    }
  }

  triggerOverflow(mismatchedIndices: number[]): void {
    this.overflowTimer = 1.25;
    this.overflowTankIndices = [...mismatchedIndices];
    if (this.cameras?.main) {
      this.cameras.main.shake(260, 0.005);
    }
    // Spawn splash bursts at each mismatched tank rim
    for (const idx of mismatchedIndices) {
      const rect = this.downstreamRects[idx];
      if (!rect) continue;
      for (let i = 0; i < 24; i++) {
        const angle = -Math.PI * (0.15 + Math.random() * 0.7);
        const speed = 130 + Math.random() * 190;
        this.particles.push({
          x: rect.x + rect.w * (0.15 + Math.random() * 0.7),
          y: rect.y + 8,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          radius: 3.5 + Math.random() * 4.5,
          alpha: 0.95,
          life: 0,
          maxLife: 0.65 + Math.random() * 0.45,
          color: Math.random() > 0.3 ? 0x35d6d6 : 0xbcfaf7,
        });
      }
    }
  }

  getEngineerPosition(): { x: number; y: number } {
    return {
      x: Math.round(this.engineerSprite?.x ?? 0),
      y: Math.round(this.engineerSprite?.y ?? 0),
    };
  }

  private layoutWorld(width: number, height: number): void {
    if (!width || !height) return;

    // Cover-scale background image
    if (this.bgImage) {
      const scale = Math.max(width / 2048, height / 1024);
      this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(scale);
    }

    const compact = height < 480 || width < 820;
    const topSafe = compact ? 52 : 74;
    const bottomSafe = compact ? 102 : 126;
    const playH = Math.max(180, height - topSafe - bottomSafe);

    this.bridgeY = topSafe + playH * 0.78;
    const tankH = Phaser.Math.Clamp(playH * 0.56, 118, 225);
    const tankW = Phaser.Math.Clamp(width * 0.125, 86, 136);
    const tankTop = this.bridgeY - tankH - 12;

    const count = Math.max(1, this.tanks.length);
    const spanLeft = width * 0.22;
    const spanRight = width * 0.74;

    this.reservoirRect = {
      x: spanLeft - tankW * 0.5,
      y: tankTop,
      w: tankW,
      h: tankH,
    };

    this.downstreamRects = [];
    if (count === 1) {
      const cx = (spanLeft + spanRight) * 0.54;
      this.downstreamRects.push({
        x: cx - tankW * 0.5,
        y: tankTop,
        w: tankW,
        h: tankH,
      });
    } else {
      const gap = (spanRight - spanLeft) / (count + 0.45);
      for (let i = 0; i < count; i++) {
        const cx = spanLeft + gap * (i + 1.08);
        this.downstreamRects.push({
          x: cx - tankW * 0.5,
          y: tankTop,
          w: tankW,
          h: tankH,
        });
      }
    }

    // Engineer standing left of reservoir on the aqueduct deck
    const engScale = Phaser.Math.Clamp(tankH / 255, 0.44, 0.84);
    if (this.engineerSprite) {
      const engX = Math.max(46, this.reservoirRect.x - tankW * 0.58);
      this.engineerSprite.setPosition(engX, this.bridgeY - 2).setScale(engScale);
    }

    // Bronze sluice lever on the right pier
    const leverScale = Phaser.Math.Clamp(tankH / 310, 0.38, 0.68);
    const leverX = Math.min(width - 68, spanRight + tankW * 0.95);
    if (this.sluiceSprite) {
      this.sluiceSprite.setPosition(leverX, this.bridgeY + 4).setScale(leverScale);
    }
    this.spoutX = leverX + 38 * leverScale;
    this.spoutY = this.bridgeY + 14;

    // Divining pendulum hanging above the gap between Reservoir and Tank 1
    if (this.pendulumSprite) {
      const pendScale = Phaser.Math.Clamp(tankH / 340, 0.36, 0.62);
      const firstDown = this.downstreamRects[0] ?? this.reservoirRect;
      const pendX = (this.reservoirRect.x + this.reservoirRect.w + firstDown.x) * 0.5;
      this.pendulumSprite.setPosition(pendX, topSafe + 4).setScale(pendScale);
    }

    // Position text labels above tanks
    const allRects = [this.reservoirRect, ...this.downstreamRects];
    for (let i = 0; i < this.tankLabels.length && i < allRects.length; i++) {
      const r = allRects[i];
      this.tankLabels[i].setPosition(r.x + r.w * 0.5, r.y - 20);
      this.tankLabels[i].setFontSize(compact ? '18px' : '22px');
      this.tankBadges[i].setPosition(r.x + r.w * 0.5, r.y - (compact ? 40 : 44));
      this.tankBadges[i].setFontSize(compact ? '12px' : '14px');
    }
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    this.stepSimulation(dt);
  }

  stepSimulation(dt: number): void {
    this.elapsed += dt;

    // Smoothly interpolate downstream tank water ratios
    for (const tank of this.tanks) {
      const targetRatio = tank.numerator / tank.denominator;
      const diff = targetRatio - tank.displayRatio;
      tank.displayRatio += diff * Math.min(1, dt * 10);
      if (Math.abs(diff) < 0.001) {
        tank.displayRatio = targetRatio;
      }
    }

    // Animate rising bubbles
    for (const b of this.bubbles) {
      b.v += b.speed * dt;
      if (b.v > 1) {
        b.v = 0.02;
        b.u = 0.14 + Math.random() * 0.72;
      }
    }

    // Engineer gentle idle bob / celebration hop
    if (this.engineerSprite) {
      if (this.engineerBounce > 0) {
        this.engineerBounce = Math.max(0, this.engineerBounce - dt * 1.6);
        const hop = Math.abs(Math.sin(this.engineerBounce * Math.PI * 3)) * 18;
        this.engineerSprite.y = this.bridgeY - 2 - hop;
      } else {
        this.engineerSprite.y = this.bridgeY - 2 + Math.sin(this.elapsed * 2.2) * 1.5;
      }
    }

    // Divining pendulum physics: faster & steadier harmonic swing when closer to balanced!
    if (this.level && this.tanks.length > 0) {
      const closeness = this.computeBalanceCloseness();
      const freq = 2.0 + closeness * 5.2; // 2 rad/s when far -> 7.2 rad/s when balanced
      const maxAngle = 0.42 - closeness * 0.14;
      this.pendulumPhase += dt * freq;
      this.pendulumAngle = Math.sin(this.pendulumPhase) * maxAngle;

      const sign = Math.sin(this.pendulumPhase) >= 0 ? 1 : -1;
      if (sign !== this.lastPendulumSign) {
        this.lastPendulumSign = sign;
        if (this.pendulumActive && closeness > 0.75) {
          this.callbacks?.onPendulumTick();
        }
      }

      if (this.pendulumSprite) {
        this.pendulumSprite.setRotation(this.pendulumAngle);
      }
    }

    // Cascade particles pouring to the oasis below
    if (this.cascadeTimer > 0) {
      this.cascadeTimer = Math.max(0, this.cascadeTimer - dt);
      for (let i = 0; i < 4; i++) {
        this.particles.push({
          x: this.spoutX + (Math.random() - 0.5) * 16,
          y: this.spoutY + (Math.random() - 0.5) * 6,
          vx: 55 + Math.random() * 65,
          vy: 40 + Math.random() * 60,
          radius: 4 + Math.random() * 4.5,
          alpha: 0.92,
          life: 0,
          maxLife: 1.1 + Math.random() * 0.5,
          color: Math.random() > 0.25 ? 0x2fd6d2 : 0xd0fffc,
        });
      }
    }

    if (this.overflowTimer > 0) {
      this.overflowTimer = Math.max(0, this.overflowTimer - dt);
    }

    // Update water particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        this.particles.splice(i, 1);
        continue;
      }
      p.vy += 460 * dt;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.alpha = 1 - p.life / p.maxLife;
    }

    this.renderWorld();
  }

  private computeBalanceCloseness(): number {
    if (!this.level || this.tanks.length === 0) return 0;
    const target = this.level.reservoirNumerator / this.level.reservoirDenominator;
    let totalErr = 0;
    for (const t of this.tanks) {
      const r = t.numerator / t.denominator;
      totalErr += Math.abs(r - target);
      if (areEquivalent(t.numerator, t.denominator, this.level.reservoirNumerator, this.level.reservoirDenominator)) {
        if (!isTankGoalMet(t, this.level.reservoirNumerator, this.level.reservoirDenominator)) {
          totalErr += 0.08;
        }
      }
    }
    const avgErr = totalErr / this.tanks.length;
    return Phaser.Math.Clamp(1 - avgErr * 2.4, 0, 1);
  }

  private renderWorld(): void {
    const wGfx = this.worldGfx;
    const waterGfx = this.waterGfx;
    const oGfx = this.overlayGfx;
    if (!wGfx || !waterGfx || !oGfx || !this.level) return;

    const width = this.scale.width;
    const height = this.scale.height;

    wGfx.clear();
    waterGfx.clear();
    oGfx.clear();

    // 1. Subtle golden sunbeams & oasis shimmer
    oGfx.fillStyle(0xffe9a6, 0.06);
    oGfx.fillTriangle(width * 0.12, 0, width * 0.36, 0, width * 0.56, height);
    oGfx.fillTriangle(width * 0.58, 0, width * 0.78, 0, width * 0.94, height);

    // 2. Carved Roman Travertine Stone Aqueduct Bridge
    const deckTop = this.bridgeY;
    const deckH = 26;

    // Arch piers descending into the gorge
    const archCount = 5;
    const archSpan = width / archCount;
    wGfx.fillStyle(0xc89862, 1);
    wGfx.fillRect(0, deckTop, width, deckH);
    wGfx.fillStyle(0xe8c38e, 1);
    wGfx.fillRect(0, deckTop, width, 6);
    wGfx.fillStyle(0x8c5e34, 1);
    wGfx.fillRect(0, deckTop + deckH - 5, width, 5);

    // Stone piers & semicircular Roman arches
    const pierW = Math.max(26, archSpan * 0.2);
    for (let i = 0; i <= archCount; i++) {
      const px = i * archSpan - pierW * 0.5;
      // Pier column
      wGfx.fillStyle(0xb58350, 1);
      wGfx.fillRect(px, deckTop + deckH, pierW, height - deckTop);
      // Warm sunlit left edge highlight
      wGfx.fillStyle(0xdcb078, 0.8);
      wGfx.fillRect(px, deckTop + deckH, 6, height - deckTop);
      // Deep canyon shadow on right side of pier
      wGfx.fillStyle(0x784d27, 0.7);
      wGfx.fillRect(px + pierW - 7, deckTop + deckH, 7, height - deckTop);
      // Pier capital molding
      wGfx.fillStyle(0xd9ae77, 1);
      wGfx.fillRect(px - 6, deckTop + deckH, pierW + 12, 10);
    }

    // Semicircular spandrel arches between piers
    for (let i = 0; i < archCount; i++) {
      const cx = (i + 0.5) * archSpan;
      const archR = (archSpan - pierW) * 0.5;
      const archCenterY = deckTop + deckH + archR * 0.85;
      wGfx.lineStyle(12, 0xc99a63, 1);
      wGfx.beginPath();
      wGfx.arc(cx, archCenterY, archR, Math.PI, 0, false);
      wGfx.strokePath();
      wGfx.lineStyle(3, 0x82552c, 0.9);
      wGfx.beginPath();
      wGfx.arc(cx, archCenterY, archR - 6, Math.PI, 0, false);
      wGfx.strokePath();
    }

    // 3. Bronze Conduit Pipes connecting Reservoir -> Downstream Tank(s) -> Sluice
    const allRects = [this.reservoirRect, ...this.downstreamRects];
    const pipeY = this.bridgeY - 26;
    for (let i = 0; i < allRects.length - 1; i++) {
      const a = allRects[i];
      const b = allRects[i + 1];
      this.drawBronzePipe(wGfx, a.x + a.w, pipeY, b.x, pipeY);
    }
    const lastRect = allRects[allRects.length - 1];
    this.drawBronzePipe(wGfx, lastRect.x + lastRect.w, pipeY, this.spoutX - 10, pipeY);

    // 4. Draw Reservoir Tank & Downstream Tanks
    const resRatio = this.level.reservoirNumerator / this.level.reservoirDenominator;
    this.drawGlassTank(
      wGfx,
      waterGfx,
      this.reservoirRect,
      resRatio,
      this.level.reservoirDenominator,
      true,
      false,
      -1
    );

    if (this.tankLabels[0]) {
      this.tankLabels[0].setText(`${this.level.reservoirNumerator}/${this.level.reservoirDenominator}`);
      this.tankBadges[0].setText('RESERVOIR');
    }

    for (let i = 0; i < this.tanks.length; i++) {
      const tank = this.tanks[i];
      const rect = this.downstreamRects[i];
      if (!rect) continue;
      const equiv = areEquivalent(
        tank.numerator,
        tank.denominator,
        this.level.reservoirNumerator,
        this.level.reservoirDenominator
      );
      const goalMet = isTankGoalMet(tank, this.level.reservoirNumerator, this.level.reservoirDenominator);
      const isOverflowing = this.overflowTimer > 0 && this.overflowTankIndices.includes(i);

      this.drawGlassTank(
        wGfx,
        waterGfx,
        rect,
        tank.displayRatio,
        tank.denominator,
        goalMet,
        isOverflowing,
        i
      );

      if (this.tankLabels[i + 1]) {
        this.tankLabels[i + 1].setText(`${tank.numerator}/${tank.denominator}`);
        this.tankLabels[i + 1].setColor(goalMet ? '#a8fff8' : equiv ? '#ffe99c' : '#fff6df');
      }
      if (this.tankBadges[i + 1]) {
        const goalLabel =
          tank.goalType === 'lowest_terms'
            ? 'LOWEST TERMS'
            : `${tank.targetDenominator} PARTS`;
        this.tankBadges[i + 1].setText(goalMet ? `${goalLabel} ✓` : goalLabel);
        this.tankBadges[i + 1].setColor(goalMet ? '#7ef2eb' : '#ffe5b0');
      }
    }

    // 5. Bronze Calipers Measurement Alignment Beam
    if (this.calipersActive) {
      const targetY = this.reservoirRect.y + this.reservoirRect.h * (1 - resRatio);
      const beamStartX = this.reservoirRect.x - 16;
      const beamEndX = lastRect.x + lastRect.w + 18;

      // Golden glowing caliper reference line
      oGfx.lineStyle(5, 0xffd56b, 0.28);
      oGfx.lineBetween(beamStartX, targetY, beamEndX, targetY);
      oGfx.lineStyle(2, 0xfff0b3, 0.95);
      for (let x = beamStartX; x < beamEndX; x += 14) {
        oGfx.lineBetween(x, targetY, Math.min(x + 8, beamEndX), targetY);
      }

      // Bronze caliper jaw markers at left & right of each downstream tank
      for (const rect of this.downstreamRects) {
        oGfx.fillStyle(0xeab867, 1);
        oGfx.fillTriangle(rect.x - 12, targetY - 6, rect.x - 12, targetY + 6, rect.x - 2, targetY);
        oGfx.fillTriangle(
          rect.x + rect.w + 12,
          targetY - 6,
          rect.x + rect.w + 12,
          targetY + 6,
          rect.x + rect.w + 2,
          targetY
        );
      }
    }

    // 6. Divining Pendulum Harmonic Glow Aura when active
    if (this.pendulumActive && this.pendulumSprite) {
      const closeness = this.computeBalanceCloseness();
      const px = this.pendulumSprite.x;
      const py = this.pendulumSprite.y + 44 * this.pendulumSprite.scaleY;
      const auraColor = closeness > 0.96 ? 0x5ff5ec : closeness > 0.65 ? 0xf5cb6c : 0xd97d48;
      oGfx.fillStyle(auraColor, 0.14 + closeness * 0.22);
      oGfx.fillCircle(px, py, 26 + Math.sin(this.elapsed * 6) * 4);
    }

    // 7. Cascade Stream Ribbon & Water Particles
    if (this.cascadeTimer > 0) {
      const streamAlpha = Math.min(0.88, this.cascadeTimer * 0.72);
      const pts: Array<{ x: number; y: number }> = [];
      for (let s = 0; s <= 12; s++) {
        const u = s / 12;
        const px = this.spoutX + u * 108;
        const py = this.spoutY + u * u * (height - this.spoutY + 24);
        pts.push({ x: px, y: py });
      }
      waterGfx.lineStyle(15, 0x22c2c6, streamAlpha);
      waterGfx.beginPath();
      waterGfx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) waterGfx.lineTo(pts[i].x, pts[i].y);
      waterGfx.strokePath();

      waterGfx.lineStyle(5, 0xc8fffc, streamAlpha * 0.92);
      waterGfx.beginPath();
      waterGfx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) waterGfx.lineTo(pts[i].x - 2, pts[i].y);
      waterGfx.strokePath();
    }

    for (const p of this.particles) {
      oGfx.fillStyle(p.color, p.alpha);
      oGfx.fillCircle(p.x, p.y, p.radius);
    }
  }

  private drawBronzePipe(
    gfx: Phaser.GameObjects.Graphics,
    x1: number,
    y1: number,
    x2: number,
    y2: number
  ): void {
    if (x2 <= x1) return;
    const h = 16;
    gfx.fillStyle(0x7c5324, 1);
    gfx.fillRect(x1, y1 - h * 0.5, x2 - x1, h);
    gfx.fillStyle(0xc99449, 1);
    gfx.fillRect(x1, y1 - h * 0.5 + 3, x2 - x1, 5);
    // Bronze pipe collars
    gfx.fillStyle(0x9e6c32, 1);
    gfx.fillRect(x1, y1 - h * 0.5 - 3, 8, h + 6);
    gfx.fillRect(x2 - 8, y2 - h * 0.5 - 3, 8, h + 6);
  }

  private drawGlassTank(
    bgGfx: Phaser.GameObjects.Graphics,
    waterGfx: Phaser.GameObjects.Graphics,
    rect: TankRect,
    ratio: number,
    denominator: number,
    highlighted: boolean,
    overflowing: boolean,
    tankIdx: number
  ): void {
    const { x, y, w, h } = rect;
    const clampedRatio = Phaser.Math.Clamp(ratio, 0, 1);

    // Stone pedestal base under tank
    bgGfx.fillStyle(0x8e6134, 1);
    bgGfx.fillRoundedRect(x - 8, y + h, w + 16, 14, 4);
    bgGfx.fillStyle(0xd9ae75, 1);
    bgGfx.fillRect(x - 6, y + h, w + 12, 4);

    // Clear glass vessel backdrop
    bgGfx.fillStyle(0x132c33, 0.42);
    bgGfx.fillRoundedRect(x, y, w, h, 8);

    // Turquoise water fill with animated wave crest
    const waterH = h * clampedRatio;
    const waterTop = y + h - waterH;

    if (waterH > 2) {
      // Deep turquoise body
      waterGfx.fillStyle(overflowing ? 0x1ea8b8 : 0x169aa6, 0.88);
      waterGfx.fillRect(x + 3, waterTop, w - 6, waterH - 2);

      // Sunlit upper turquoise glow
      const glowH = Math.min(waterH, 28);
      waterGfx.fillStyle(0x3ce0dc, 0.65);
      waterGfx.fillRect(x + 3, waterTop, w - 6, glowH);

      // Animated sinusoidal wave surface
      waterGfx.fillStyle(0xa8fff8, 0.9);
      waterGfx.beginPath();
      waterGfx.moveTo(x + 3, waterTop + 5);
      const steps = 10;
      for (let s = 0; s <= steps; s++) {
        const sx = x + 3 + ((w - 6) * s) / steps;
        const wave = Math.sin(this.elapsed * 3.8 + s * 0.8 + tankIdx * 1.3) * 2.4;
        waterGfx.lineTo(sx, waterTop + wave);
      }
      waterGfx.lineTo(x + w - 3, waterTop + 5);
      waterGfx.closePath();
      waterGfx.fillPath();

      // Rising micro-bubbles inside water
      waterGfx.fillStyle(0xd6fffd, 0.65);
      for (const b of this.bubbles) {
        if (b.tankIdx !== tankIdx) continue;
        const by = y + h - b.v * waterH;
        if (by > waterTop + 4 && by < y + h - 4) {
          waterGfx.fillCircle(x + 6 + b.u * (w - 12), by, b.r);
        }
      }
    }

    // Crisp etched horizontal partition lines (denominator chambers)
    for (let i = 1; i < denominator; i++) {
      const py = y + (h * i) / denominator;
      waterGfx.lineStyle(1.5, 0xfff3d4, 0.72);
      waterGfx.lineBetween(x + 4, py, x + w - 4, py);
      // Small bronze tick marks on glass walls
      waterGfx.lineStyle(2.5, 0xe8b566, 0.95);
      waterGfx.lineBetween(x, py, x + 8, py);
      waterGfx.lineBetween(x + w - 8, py, x + w, py);
    }

    // Glass specular highlight streak
    waterGfx.fillStyle(0xffffff, 0.22);
    waterGfx.fillRect(x + 8, y + 6, 8, h - 12);

    // Bronze tank frame & top/bottom collars
    const borderCol = overflowing ? 0xf2644e : highlighted ? 0x7ef2eb : 0xc99449;
    waterGfx.lineStyle(3.5, borderCol, 1);
    waterGfx.strokeRoundedRect(x, y, w, h, 8);

    // Top bronze rim collar
    waterGfx.fillStyle(0xb57f37, 1);
    waterGfx.fillRoundedRect(x - 5, y - 6, w + 10, 9, 4);
    waterGfx.fillStyle(0xf2cb7d, 0.85);
    waterGfx.fillRect(x - 3, y - 5, w + 6, 3);
  }
}
