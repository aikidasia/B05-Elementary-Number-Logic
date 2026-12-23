import Phaser from 'phaser';
import type EventEmitter from 'eventemitter3';

interface StarDot {
  x: number;
  y: number;
  r: number;
  speed: number;
  phase: number;
  color: number;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
  size: number;
  color: number;
}

export class StarportScene extends Phaser.Scene {
  private bus!: EventEmitter;
  private bg!: Phaser.GameObjects.Image;
  private starGfx!: Phaser.GameObjects.Graphics;
  private railGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private dockBay!: Phaser.GameObjects.Image;
  private ship!: Phaser.GameObjects.Image;
  private cargoPod!: Phaser.GameObjects.Image;
  private bayLabel!: Phaser.GameObjects.Text;
  private shipLabel!: Phaser.GameObjects.Text;

  private stars: StarDot[] = [];
  private particles: Particle[] = [];

  // Layout metrics
  private viewW = 1280;
  private viewH = 720;
  private trackY = 230;
  private trackLeft = 140;
  private trackRight = 1140;
  private bayX = 640;
  private stepPx = 75;

  // Dynamic motion state
  private shiftDelta = 0; // target.leadPower - current.leadPower
  private shipVisualOffset = 0; // smoothed offset in powers-of-10 units (-6..+6)
  private shipTargetOffset = 0;
  private shipX = 480;
  private shipY = 230;
  private bobTime = 0;
  private sectorColor = 0x38bdf8;
  private isDocked = false;
  private isOvershot = false;
  private overshootTimer = 0;
  private dockPulse = 0;
  private cargoTimer = 0;
  private cargoText = '';
  private simPaused = false;

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'StarportScene' });
  }

  init(data: { bus?: EventEmitter }): void {
    if (data?.bus) {
      this.bus = data.bus;
    }
    this.shiftDelta = 0;
    this.shipVisualOffset = 0;
    this.shipTargetOffset = 0;
    this.isDocked = false;
    this.isOvershot = false;
    this.overshootTimer = 0;
    this.dockPulse = 0;
    this.cargoTimer = 0;
    this.particles = [];
  }

  preload(): void {
    if (!this.textures.exists('starport_bg')) {
      this.load.image('starport_bg', 'assets/backgrounds/starport_bg.png');
    }
    if (!this.textures.exists('spacecraft')) {
      this.load.image('spacecraft', 'assets/sprites/spacecraft.png');
    }
    if (!this.textures.exists('dock_bay')) {
      this.load.image('dock_bay', 'assets/sprites/dock_bay.png');
    }
    if (!this.textures.exists('cargo_pod')) {
      this.load.image('cargo_pod', 'assets/sprites/cargo_pod.png');
    }
  }

  create(): void {
    this.viewW = this.scale.width || 1280;
    this.viewH = this.scale.height || 720;

    // 1. Background image
    this.bg = this.add.image(this.viewW / 2, this.viewH / 2, 'starport_bg');
    this.bg.setDepth(0);

    // 2. Parallax Starfield Graphics
    this.starGfx = this.add.graphics().setDepth(1);
    this.initStars();

    // 3. Scale-Elevator Rail & Alignment Guides
    this.railGfx = this.add.graphics().setDepth(2);

    // 4. Docking Bay Ring (opaque ring center is at y = 348/512 = 0.68)
    this.dockBay = this.add.image(this.viewW / 2, this.trackY, 'dock_bay');
    this.dockBay.setOrigin(0.5, 0.68);
    this.dockBay.setDepth(3);

    // 5. Particle FX layer (thrusters, docking beams, cargo sparkles)
    this.fxGfx = this.add.graphics().setDepth(4);

    // 6. Spacecraft Sprite
    this.ship = this.add.image(this.viewW / 2 - 180, this.trackY, 'spacecraft');
    this.ship.setOrigin(0.5, 0.5);
    this.ship.setDepth(5);

    // 7. Exotic Cargo Pod (hidden until docking reward)
    this.cargoPod = this.add.image(this.viewW / 2, this.trackY, 'cargo_pod');
    this.cargoPod.setOrigin(0.5, 0.5);
    this.cargoPod.setDepth(6);
    this.cargoPod.setVisible(false);

    // 8. Minimal diegetic labels in-world
    this.bayLabel = this.add
      .text(this.viewW / 2, this.trackY - 76, 'DOCKING BAY', {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#F5C542',
        stroke: '#0B0E24',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 1)
      .setDepth(7);

    this.shipLabel = this.add
      .text(this.ship.x, this.trackY + 46, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '12px',
        fontStyle: 'bold',
        color: '#7DD3FC',
        stroke: '#0B0E24',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0)
      .setDepth(7);

    this.applyLayout(this.viewW, this.viewH);

    // Bind responsive resize safely and clean up on shutdown
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.applyLayout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);

    // Subscribe to game events
    if (this.bus) {
      const onMissionStart = (payload: {
        shiftDelta: number;
        sectorColor: number;
        shipName: string;
      }) => {
        this.sectorColor = payload.sectorColor;
        this.shiftDelta = payload.shiftDelta;
        // Ship sits left of bay when shiftDelta > 0 (needs ×10^n), right when shiftDelta < 0 (needs ÷10^n)
        this.shipTargetOffset = -Math.max(-6, Math.min(6, payload.shiftDelta));
        this.shipVisualOffset = this.shipTargetOffset;
        this.isDocked = false;
        this.isOvershot = false;
        this.overshootTimer = 0;
        this.dockPulse = 0;
        this.cargoTimer = 0;
        this.cargoPod.setVisible(false);
        this.ship.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
        this.shipLabel.setText(payload.shipName.toUpperCase());
        this.updateShipPositionImmediate();
      };

      const onThrusterFired = (payload: {
        deltaPower: number;
        newShiftDelta: number;
        overshot: boolean;
      }) => {
        this.shiftDelta = payload.newShiftDelta;
        this.shipTargetOffset = -Math.max(-6, Math.min(6, payload.newShiftDelta));
        this.isOvershot = payload.overshot;
        if (payload.overshot) {
          this.overshootTimer = 1.1;
          this.spawnThrusterBurst(payload.deltaPower > 0 ? 'forward' : 'reverse', 28, 0xfb923c);
        } else {
          this.spawnThrusterBurst(
            payload.deltaPower > 0 ? 'forward' : 'reverse',
            22,
            payload.deltaPower > 0 ? 0x38bdf8 : 0xf5c542
          );
        }
      };

      const onDocked = (payload: { cargoName: string }) => {
        this.isDocked = true;
        this.isOvershot = false;
        this.shiftDelta = 0;
        this.shipTargetOffset = 0;
        this.dockPulse = 1.0;
        this.cargoTimer = 1.65;
        this.cargoText = payload.cargoName;
        this.cargoPod.setPosition(this.bayX, this.trackY);
        this.cargoPod.setScale(0.05);
        this.cargoPod.setAlpha(1);
        this.cargoPod.setVisible(true);
        this.spawnCelebrationBurst(this.bayX, this.trackY);
      };

      const onOutOfRange = () => {
        this.overshootTimer = 0.5;
      };

      this.bus.on('mission:start', onMissionStart);
      this.bus.on('thruster:fired', onThrusterFired);
      this.bus.on('mission:docked', onDocked);
      this.bus.on('thruster:blocked', onOutOfRange);

      this.events.once('shutdown', () => {
        if (this.resizeHandler) {
          this.scale.off('resize', this.resizeHandler);
        }
        this.bus.off('mission:start', onMissionStart);
        this.bus.off('thruster:fired', onThrusterFired);
        this.bus.off('mission:docked', onDocked);
        this.bus.off('thruster:blocked', onOutOfRange);
      });
    }

    // Signal ready
    this.bus?.emit('scene:ready');
  }

  private initStars(): void {
    this.stars = [];
    const palette = [0xffffff, 0x7dd3fc, 0xfde68a, 0xc4b5fd];
    for (let i = 0; i < 65; i++) {
      this.stars.push({
        x: Math.random(),
        y: Math.random() * 0.65,
        r: 0.8 + Math.random() * 1.8,
        speed: 0.004 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        color: palette[i % palette.length],
      });
    }
  }

  private applyLayout(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(240, h);

    // Cover background cleanly
    if (this.bg) {
      const scaleX = this.viewW / 2048;
      const scaleY = this.viewH / 1024;
      const bgScale = Math.max(scaleX, scaleY) * 1.04;
      this.bg.setPosition(this.viewW / 2, this.viewH / 2);
      this.bg.setScale(bgScale);
    }

    // Position the Scale-Elevator track cleanly between top HUD bar and bottom Place-Value Console
    const isCompact = this.viewH <= 500;
    const topReserve = isCompact ? 76 : 112;
    const bottomReserve = isCompact ? 176 : 256;
    const usableH = Math.max(80, this.viewH - topReserve - bottomReserve);
    this.trackY = topReserve + usableH * 0.54;

    const sideMargin = Math.max(48, this.viewW * 0.09);
    this.trackLeft = sideMargin;
    this.trackRight = this.viewW - sideMargin;
    this.bayX = this.viewW / 2;
    this.stepPx = Math.min(76, (this.trackRight - this.trackLeft) / 13);

    // Responsive sprite scales
    const bayScale = isCompact ? 0.25 : Math.min(0.42, (usableH * 0.68) / 320);
    const shipScale = isCompact ? 0.24 : Math.min(0.36, (usableH * 0.34) / 103);

    this.dockBay?.setPosition(this.bayX, this.trackY).setScale(bayScale);
    this.ship?.setScale(shipScale);

    const bayOffsetLabel = Math.max(38, bayScale * 170);
    this.bayLabel?.setPosition(this.bayX, this.trackY - bayOffsetLabel);
    this.bayLabel?.setVisible(!isCompact || usableH >= 96);

    this.updateShipPositionImmediate();
  }

  private updateShipPositionImmediate(): void {
    this.shipX = this.bayX + this.shipVisualOffset * this.stepPx;
    this.shipY = this.trackY;
    if (this.ship) {
      this.ship.setPosition(this.shipX, this.shipY);
    }
    if (this.shipLabel) {
      this.shipLabel.setPosition(this.shipX, this.shipY + (this.viewH <= 500 ? 24 : 34));
    }
  }

  private spawnThrusterBurst(dir: 'forward' | 'reverse', count: number, color: number): void {
    const nozzleX = dir === 'forward' ? this.shipX - 34 : this.shipX + 34;
    const baseVx = dir === 'forward' ? -180 : 180;
    for (let i = 0; i < count; i++) {
      const spread = (Math.random() - 0.5) * 90;
      this.particles.push({
        x: nozzleX + (Math.random() - 0.5) * 8,
        y: this.shipY + (Math.random() - 0.5) * 14,
        vx: baseVx * (0.6 + Math.random() * 0.9),
        vy: spread,
        life: 0.3 + Math.random() * 0.28,
        maxLife: 0.58,
        size: 2.5 + Math.random() * 4,
        color: i % 3 === 0 ? 0xffffff : color,
      });
    }
  }

  private spawnCelebrationBurst(cx: number, cy: number): void {
    const colors = [0xf5c542, 0x38bdf8, 0x34d399, 0xffffff];
    for (let i = 0; i < 42; i++) {
      const angle = (Math.PI * 2 * i) / 42 + (Math.random() - 0.5) * 0.2;
      const speed = 70 + Math.random() * 170;
      this.particles.push({
        x: cx,
        y: cy,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0.55 + Math.random() * 0.5,
        maxLife: 1.05,
        size: 2.5 + Math.random() * 4.5,
        color: colors[i % colors.length],
      });
    }
  }

  public getShipTelemetry(): { x: number; y: number; aligned: boolean } {
    return {
      x: Math.round(this.shipX),
      y: Math.round(this.shipY),
      aligned: this.shiftDelta === 0,
    };
  }

  public setPaused(paused: boolean): void {
    this.simPaused = paused;
  }

  public stepSim(dt: number): void {
    this.bobTime += dt;

    // Smoothly interpolate spacecraft position toward target power-of-10 offset
    const lerpRate = this.isDocked ? 8.5 : 6.8;
    const diff = this.shipTargetOffset - this.shipVisualOffset;
    this.shipVisualOffset += diff * Math.min(1, dt * lerpRate);
    if (Math.abs(diff) < 0.005) {
      this.shipVisualOffset = this.shipTargetOffset;
    }

    // Gentle hover bob + overshoot bounce wobble
    let wobbleX = 0;
    if (this.overshootTimer > 0) {
      this.overshootTimer = Math.max(0, this.overshootTimer - dt);
      wobbleX = Math.sin(this.overshootTimer * 28) * 10 * this.overshootTimer;
      // Brief amber tint pulse on ship during overshoot
      if (this.overshootTimer > 0.35) {
        this.ship.setTint(0xfb923c).setTintMode(Phaser.TintModes.MULTIPLY);
      } else {
        this.ship.clearTint().setTintMode(Phaser.TintModes.MULTIPLY);
      }
    }

    const hoverY = this.isDocked ? 0 : Math.sin(this.bobTime * 2.8) * 4.5;
    this.shipX = this.bayX + this.shipVisualOffset * this.stepPx + wobbleX;
    this.shipY = this.trackY + hoverY;
    this.ship.setPosition(this.shipX, this.shipY);

    // Subtle pitch tilt when moving
    const velTilt = Phaser.Math.Clamp(diff * 0.04, -0.14, 0.14);
    this.ship.setRotation(velTilt);

    // Rotate docking bay ring gently
    this.dockBay.rotation += dt * (this.isDocked ? 0.9 : 0.18);

    // Update label under spacecraft
    if (this.shipLabel) {
      this.shipLabel.setPosition(this.shipX, this.shipY + (this.viewH <= 500 ? 24 : 34));
      this.shipLabel.setVisible(!this.isDocked && this.viewH > 460);
    }

    // Idle rear thruster sparkle
    if (!this.isDocked && Math.random() < dt * 16) {
      this.particles.push({
        x: this.shipX - 30,
        y: this.shipY + (Math.random() - 0.5) * 8,
        vx: -45 - Math.random() * 35,
        vy: (Math.random() - 0.5) * 16,
        life: 0.22,
        maxLife: 0.22,
        size: 2.2,
        color: this.sectorColor,
      });
    }

    // Cargo pod emergence animation
    if (this.cargoTimer > 0) {
      this.cargoTimer = Math.max(0, this.cargoTimer - dt);
      const t = 1 - this.cargoTimer / 1.65;
      const targetScale = this.viewH <= 500 ? 0.22 : 0.34;
      const popScale = t < 0.25 ? (t / 0.25) * targetScale * 1.15 : targetScale;
      this.cargoPod.setScale(popScale);
      this.cargoPod.setPosition(this.bayX, this.trackY - t * (this.viewH <= 500 ? 28 : 48));
      this.cargoPod.rotation += dt * 1.4;
      if (t > 0.75) {
        this.cargoPod.setAlpha(Math.max(0, (1 - t) / 0.25));
      }
      if (this.cargoTimer <= 0) {
        this.cargoPod.setVisible(false);
      }
    }

    if (this.dockPulse > 0) {
      this.dockPulse = Math.max(0, this.dockPulse - dt * 1.1);
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        this.particles.splice(i, 1);
      } else {
        p.x += p.vx * dt;
        p.y += p.vy * dt;
      }
    }

    // Render stars, scale-elevator rail, and particle FX
    this.renderStars(dt);
    this.renderRail();
    this.renderParticles();
  }

  private renderStars(dt: number): void {
    this.starGfx.clear();
    for (const s of this.stars) {
      s.x -= s.speed * dt;
      if (s.x < 0) s.x += 1;
      const alpha = 0.35 + 0.45 * Math.sin(this.bobTime * 2.2 + s.phase);
      this.starGfx.fillStyle(s.color, alpha);
      this.starGfx.fillCircle(s.x * this.viewW, s.y * this.viewH, s.r);
    }
  }

  private renderRail(): void {
    this.railGfx.clear();

    // Main horizontal scale-elevator guide beam
    this.railGfx.lineStyle(2, this.sectorColor, 0.28);
    this.railGfx.beginPath();
    this.railGfx.moveTo(this.trackLeft, this.trackY);
    this.railGfx.lineTo(this.trackRight, this.trackY);
    this.railGfx.strokePath();

    // Power-of-10 tick marks (-6 to +6 around Docking Bay)
    for (let i = -6; i <= 6; i++) {
      const tx = this.bayX + i * this.stepPx;
      if (tx < this.trackLeft || tx > this.trackRight) continue;
      const isCenter = i === 0;
      const tickH = isCenter ? 18 : 8;
      this.railGfx.lineStyle(isCenter ? 2.5 : 1.5, isCenter ? 0xf5c542 : 0x7dd3fc, isCenter ? 0.9 : 0.35);
      this.railGfx.beginPath();
      this.railGfx.moveTo(tx, this.trackY - tickH);
      this.railGfx.lineTo(tx, this.trackY + tickH);
      this.railGfx.strokePath();
    }

    // Active alignment tether beam between spacecraft and docking bay
    if (!this.isDocked && Math.abs(this.shipX - this.bayX) > 8) {
      const beamColor = this.isOvershot ? 0xfb923c : 0x38bdf8;
      this.railGfx.lineStyle(3, beamColor, 0.55);
      this.railGfx.beginPath();
      this.railGfx.moveTo(this.shipX, this.trackY);
      this.railGfx.lineTo(this.bayX, this.trackY);
      this.railGfx.strokePath();
    }

    // Golden docking lock halo pulse
    if (this.dockPulse > 0) {
      const radius = 48 + (1 - this.dockPulse) * 90;
      this.railGfx.lineStyle(4, 0xf5c542, this.dockPulse * 0.9);
      this.railGfx.strokeCircle(this.bayX, this.trackY, radius);
    }
  }

  private renderParticles(): void {
    this.fxGfx.clear();
    for (const p of this.particles) {
      const alpha = Math.max(0, p.life / p.maxLife);
      this.fxGfx.fillStyle(p.color, alpha);
      this.fxGfx.fillCircle(p.x, p.y, p.size * (0.4 + 0.6 * alpha));
    }
  }

  update(_time: number, delta: number): void {
    if (this.simPaused) return;
    const dt = Math.min(0.05, delta / 1000);
    this.stepSim(dt);
  }
}
