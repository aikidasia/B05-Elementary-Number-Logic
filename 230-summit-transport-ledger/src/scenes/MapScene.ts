import Phaser from 'phaser';
import type { VehicleType } from '../types';

interface ConvoyUnit {
  sprite: Phaser.GameObjects.Image;
  shadow: Phaser.GameObjects.Ellipse;
  lag: number;
  wobblePhase: number;
}

interface CloudPuff {
  g: Phaser.GameObjects.Ellipse;
  baseX: number;
  yFrac: number;
  speed: number;
  baseAlpha: number;
}

interface ParticleDot {
  circle: Phaser.GameObjects.Arc;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

// Normalized switchback waypoints within the visible map viewport (0..1)
// Designed so bottom is Base Camp and top is Summit Outpost near the turquoise tarn/ridges
const PASS_ROUTES: Array<Array<[number, number]>> = [
  // Pass 1: Classic 3-hairpin switchback
  [[0.22, 0.79], [0.76, 0.72], [0.24, 0.58], [0.76, 0.44], [0.30, 0.31], [0.58, 0.17]],
  // Pass 2: Wide ridge climb
  [[0.26, 0.79], [0.78, 0.69], [0.20, 0.54], [0.72, 0.38], [0.42, 0.19]],
  // Pass 3: Aerial gondola straight-ish sweep
  [[0.22, 0.77], [0.44, 0.58], [0.68, 0.36], [0.54, 0.17]],
  // Pass 4: Tight timberline zig-zag
  [[0.72, 0.79], [0.22, 0.70], [0.76, 0.56], [0.22, 0.42], [0.70, 0.29], [0.48, 0.17]],
  // Pass 5: Tarn crossing gondola
  [[0.24, 0.78], [0.52, 0.58], [0.74, 0.37], [0.56, 0.18]],
  // Pass 6: Granite double-S
  [[0.22, 0.79], [0.74, 0.73], [0.28, 0.60], [0.78, 0.47], [0.24, 0.33], [0.62, 0.18]],
  // Pass 7: Cloudbreak ascent
  [[0.76, 0.79], [0.24, 0.68], [0.74, 0.53], [0.26, 0.37], [0.58, 0.17]],
  // Pass 8: Aurora Peak grand switchback
  [[0.22, 0.79], [0.78, 0.72], [0.20, 0.60], [0.78, 0.48], [0.22, 0.36], [0.72, 0.25], [0.52, 0.16]],
];

export class MapScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private routeGraphics!: Phaser.GameObjects.Graphics;
  private fogGraphics!: Phaser.GameObjects.Graphics;
  private outpostSprite!: Phaser.GameObjects.Image;
  private baseTentA!: Phaser.GameObjects.Image;
  private baseTentB!: Phaser.GameObjects.Image;
  private baseCrate!: Phaser.GameObjects.Image;

  private curve: Phaser.Curves.Spline | null = null;
  private convoyUnits: ConvoyUnit[] = [];
  private clouds: CloudPuff[] = [];
  private particles: ParticleDot[] = [];

  private currentPassIndex = 0;
  private currentVehicle: VehicleType = 'bus';
  private ledgerOpen = false;
  private fogProgress = 0;
  private mistActive = false;

  private isLaunching = false;
  private launchProgress = 0;
  private launchDurationSec = 2.6;
  private onLaunchComplete: (() => void) | null = null;
  private ambientProgress = 0.12;
  private pulseTimer = 0;
  private particleEmitAccum = 0;
  private simTime = 0;
  private isPaused = false;

  public leadPosition = { x: 0, y: 0 };

  private onReadyCallback: (() => void) | null = null;

  constructor() {
    super({ key: 'MapScene' });
  }

  public setOnReady(cb: () => void): void {
    this.onReadyCallback = cb;
    if (this.scene && this.scene.isActive() && this.bg) {
      cb();
    }
  }

  preload(): void {
    this.load.image('alpine_map', 'assets/backgrounds/alpine_map.png');
    this.load.image('bus', 'assets/sprites/bus.png');
    this.load.image('cable_car', 'assets/sprites/cable_car.png');
    this.load.image('tent', 'assets/sprites/tent.png');
    this.load.image('supply_crate', 'assets/sprites/supply_crate.png');
    this.load.image('outpost', 'assets/sprites/outpost.png');
  }

  create(): void {
    // Reset per-run state cleanly
    this.convoyUnits = [];
    this.clouds = [];
    this.particles = [];
    this.isLaunching = false;
    this.launchProgress = 0;
    this.onLaunchComplete = null;
    this.fogProgress = 0;
    this.mistActive = false;
    this.pulseTimer = 0;
    this.simTime = 0;

    // Background image
    this.bg = this.add.image(0, 0, 'alpine_map').setOrigin(0.5, 0.5).setDepth(0);

    // Switchback road & cableway graphics
    this.routeGraphics = this.add.graphics().setDepth(2);

    // Camp & Outpost props
    this.baseTentA = this.add.image(0, 0, 'tent').setDepth(4);
    this.baseTentB = this.add.image(0, 0, 'tent').setDepth(4);
    this.baseCrate = this.add.image(0, 0, 'supply_crate').setDepth(4);
    this.outpostSprite = this.add.image(0, 0, 'outpost').setDepth(5);

    // Create drifting clouds/fog banks
    for (let i = 0; i < 10; i++) {
      const rx = 90 + (i % 4) * 45;
      const ry = 38 + (i % 3) * 18;
      const ell = this.add
        .ellipse(0, 0, rx * 2, ry * 2, 0xf2f7f8, 0.16)
        .setDepth(15);
      this.clouds.push({
        g: ell,
        baseX: (i * 0.13) % 1.2 - 0.1,
        yFrac: 0.10 + (i * 0.085) % 0.80,
        speed: 0.012 + (i % 3) * 0.006,
        baseAlpha: 0.10 + (i % 3) * 0.04,
      });
    }

    // Fog overlay graphics (above clouds)
    this.fogGraphics = this.add.graphics().setDepth(16);

    // Spawn initial ambient convoy for the live title screen
    this.rebuildConvoy('bus');
    this.layoutScene();

    this.scale.on('resize', this.handleResize, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });

    if (this.onReadyCallback) {
      this.onReadyCallback();
    }
  }

  private handleResize(): void {
    if (!this.bg) return;
    this.layoutScene();
  }

  public setLedgerOpen(open: boolean): void {
    if (this.ledgerOpen === open) return;
    this.ledgerOpen = open;
    if (this.bg) {
      this.layoutScene();
    }
  }

  public configurePass(passIndex: number, vehicle: VehicleType): void {
    this.currentPassIndex = Math.max(0, Math.min(PASS_ROUTES.length - 1, passIndex));
    this.currentVehicle = vehicle;
    this.isLaunching = false;
    this.launchProgress = 0;
    this.onLaunchComplete = null;
    this.fogProgress = 0;
    this.mistActive = false;

    if (this.bg) {
      this.rebuildConvoy(vehicle);
      this.layoutScene();
    }
  }

  public setFogState(progress: number, mistActive: boolean): void {
    this.fogProgress = Phaser.Math.Clamp(progress, 0, 1);
    this.mistActive = mistActive;
  }

  public pulseChunkLoad(): void {
    this.pulseTimer = 0.28;
    // Emit a small burst of golden sparkles at the lead waiting vehicle
    if (this.convoyUnits.length > 0) {
      const lead = this.convoyUnits[0].sprite;
      this.spawnBurst(lead.x, lead.y, 6, 0xffd166);
    }
  }

  public launchConvoy(onComplete: () => void): void {
    this.isLaunching = true;
    this.launchProgress = 0;
    this.onLaunchComplete = onComplete;
    if (this.convoyUnits.length > 0) {
      const lead = this.convoyUnits[0].sprite;
      this.spawnBurst(lead.x, lead.y, 10, 0xfff3c4);
    }
  }

  public getConvoyProgress(): number {
    return this.isLaunching ? this.launchProgress : 0;
  }

  public setPaused(paused: boolean): void {
    this.isPaused = paused;
  }

  private getMapRect(): { x: number; y: number; w: number; h: number } {
    const vw = this.scale.width;
    const vh = this.scale.height;

    if (!this.ledgerOpen) {
      return {
        x: vw * 0.08,
        y: vh * 0.08,
        w: vw * 0.84,
        h: vh * 0.84,
      };
    }

    // Reserve space on the right for the ledger panel and top for HUD
    const isCompact = vw <= 900 || vh <= 460;
    const ledgerW = isCompact ? Math.min(410, vw * 0.53) + 16 : Math.min(440, vw * 0.46) + 24;
    const topPad = isCompact ? 46 : 64;
    const leftPad = 16;
    const mapW = Math.max(200, vw - ledgerW - leftPad);
    const mapH = Math.max(200, vh - topPad - 20);

    return {
      x: leftPad,
      y: topPad,
      w: mapW,
      h: mapH,
    };
  }

  private rebuildConvoy(vehicle: VehicleType): void {
    for (const u of this.convoyUnits) {
      u.sprite.destroy();
      u.shadow.destroy();
    }
    this.convoyUnits = [];

    const unitCount = vehicle === 'cable_car' ? 2 : 3;
    const texKey = vehicle === 'tent' ? 'bus' : vehicle === 'supply_crate' ? 'bus' : vehicle;

    for (let i = 0; i < unitCount; i++) {
      const shadow = this.add.ellipse(0, 0, 44, 20, 0x15221b, 0.32).setDepth(7);
      const sprite = this.add.image(0, 0, texKey).setOrigin(0.5, 0.5).setDepth(8 + (unitCount - i));
      this.convoyUnits.push({
        sprite,
        shadow,
        lag: i * 0.075,
        wobblePhase: i * 1.4,
      });
    }
  }

  private layoutScene(): void {
    const vw = this.scale.width;
    const vh = this.scale.height;

    // Cover full viewport with alpine_map background
    const bgScale = Math.max(vw / this.bg.width, vh / this.bg.height);
    this.bg.setPosition(vw / 2, vh / 2).setScale(bgScale);

    const rect = this.getMapRect();
    const normPts = PASS_ROUTES[this.currentPassIndex] ?? PASS_ROUTES[0];
    const worldPts = normPts.map(
      ([nx, ny]) => new Phaser.Math.Vector2(rect.x + nx * rect.w, rect.y + ny * rect.h)
    );

    this.curve = new Phaser.Curves.Spline(worldPts);

    // Draw crisp adventure-map switchback road or cableway
    this.routeGraphics.clear();
    const sampleCount = 90;
    const sampled = this.curve.getPoints(sampleCount);

    const isCable = this.currentVehicle === 'cable_car';
    const roadWidth = Math.max(14, Math.min(24, rect.w * 0.04));

    if (isCable) {
      // Draw subtle mountain footpath underneath + taut steel aerial cableway
      this.routeGraphics.lineStyle(roadWidth * 0.6, 0x7b6a52, 0.35);
      this.routeGraphics.beginPath();
      sampled.forEach((p, idx) => (idx === 0 ? this.routeGraphics.moveTo(p.x, p.y) : this.routeGraphics.lineTo(p.x, p.y)));
      this.routeGraphics.strokePath();

      // Shadow of cable
      this.routeGraphics.lineStyle(3, 0x1b2b24, 0.35);
      this.routeGraphics.beginPath();
      sampled.forEach((p, idx) => (idx === 0 ? this.routeGraphics.moveTo(p.x + 4, p.y + 8) : this.routeGraphics.lineTo(p.x + 4, p.y + 8)));
      this.routeGraphics.strokePath();

      // Main steel cable
      this.routeGraphics.lineStyle(3.5, 0x394b52, 0.95);
      this.routeGraphics.beginPath();
      sampled.forEach((p, idx) => (idx === 0 ? this.routeGraphics.moveTo(p.x, p.y) : this.routeGraphics.lineTo(p.x, p.y)));
      this.routeGraphics.strokePath();

      // Pylon towers at intermediate waypoints
      for (let i = 1; i < worldPts.length - 1; i++) {
        const pt = worldPts[i];
        this.routeGraphics.fillStyle(0x4a595e, 1);
        this.routeGraphics.fillCircle(pt.x, pt.y, 7);
        this.routeGraphics.lineStyle(2, 0x24302b, 1);
        this.routeGraphics.strokeCircle(pt.x, pt.y, 7);
      }
    } else {
      // Outer dark ink casing
      this.routeGraphics.lineStyle(roadWidth + 5, 0x4b3a29, 0.82);
      this.routeGraphics.beginPath();
      sampled.forEach((p, idx) => (idx === 0 ? this.routeGraphics.moveTo(p.x, p.y) : this.routeGraphics.lineTo(p.x, p.y)));
      this.routeGraphics.strokePath();

      // Warm parchment-sandstone road surface
      this.routeGraphics.lineStyle(roadWidth, 0xe6d4b1, 0.96);
      this.routeGraphics.beginPath();
      sampled.forEach((p, idx) => (idx === 0 ? this.routeGraphics.moveTo(p.x, p.y) : this.routeGraphics.lineTo(p.x, p.y)));
      this.routeGraphics.strokePath();

      // Dashed center trail line
      this.routeGraphics.lineStyle(2.2, 0x8f7352, 0.8);
      for (let i = 0; i < sampled.length - 2; i += 3) {
        const a = sampled[i];
        const b = sampled[i + 1];
        this.routeGraphics.beginPath();
        this.routeGraphics.moveTo(a.x, a.y);
        this.routeGraphics.lineTo(b.x, b.y);
        this.routeGraphics.strokePath();
      }

      // Hairpin turn wooden milepost dots
      for (let i = 1; i < worldPts.length - 1; i++) {
        const pt = worldPts[i];
        this.routeGraphics.fillStyle(0xc8523b, 1);
        this.routeGraphics.fillCircle(pt.x, pt.y, 5);
        this.routeGraphics.lineStyle(1.8, 0xfaf5e8, 1);
        this.routeGraphics.strokeCircle(pt.x, pt.y, 5);
      }
    }

    // Place Base Camp props near start of route
    const startPt = worldPts[0];
    const endPt = worldPts[worldPts.length - 1];
    const propScale = Math.max(0.14, Math.min(0.24, rect.w / 2400));

    this.baseTentA.setPosition(startPt.x - 36, startPt.y + 16).setScale(propScale);
    this.baseTentB.setPosition(startPt.x + 34, startPt.y + 22).setScale(propScale * 0.85);
    this.baseCrate.setPosition(startPt.x - 10, startPt.y + 30).setScale(propScale * 0.72);
    this.outpostSprite.setPosition(endPt.x, endPt.y - 12).setScale(propScale * 1.25);

    // Scale convoy sprites cleanly
    const vehicleScale = this.currentVehicle === 'cable_car'
      ? Math.max(0.14, Math.min(0.22, rect.w / 2400))
      : Math.max(0.16, Math.min(0.26, rect.w / 2200));

    for (const u of this.convoyUnits) {
      u.sprite.setScale(vehicleScale);
    }

    this.updateConvoyPositions();
    this.drawFogOverlay();
  }

  private updateConvoyPositions(): void {
    if (!this.curve || this.convoyUnits.length === 0) return;

    const baseT = this.isLaunching
      ? this.launchProgress
      : !this.ledgerOpen
        ? this.ambientProgress
        : 0.04;

    const isCable = this.currentVehicle === 'cable_car';
    const pulseBoost = this.pulseTimer > 0 ? 1 + Math.sin((this.pulseTimer / 0.28) * Math.PI) * 0.22 : 1;

    this.convoyUnits.forEach((u, idx) => {
      const t = Phaser.Math.Clamp(baseT - u.lag, 0.005, 0.995);
      const pos = this.curve!.getPoint(t);
      const tan = this.curve!.getTangent(t);

      const wobble = this.isLaunching || !this.ledgerOpen
        ? Math.sin(this.simTime * 10 + u.wobblePhase) * 1.4
        : 0;

      u.sprite.setPosition(pos.x, pos.y + wobble);
      u.shadow.setPosition(pos.x + 3, pos.y + (isCable ? 16 : 6));

      if (isCable) {
        u.sprite.setRotation(Math.sin(this.simTime * 4 + u.wobblePhase) * 0.06);
      } else {
        u.sprite.setRotation(Math.atan2(tan.y, tan.x));
      }

      if (idx === 0) {
        this.leadPosition.x = Math.round(pos.x);
        this.leadPosition.y = Math.round(pos.y);
      }

      // Apply temporary chunk-load pulse on waiting convoy
      if (!this.isLaunching && this.ledgerOpen) {
        const baseScale = this.currentVehicle === 'cable_car'
          ? Math.max(0.14, Math.min(0.22, this.getMapRect().w / 2400))
          : Math.max(0.16, Math.min(0.26, this.getMapRect().w / 2200));
        u.sprite.setScale(baseScale * (idx === 0 ? pulseBoost : 1));
      }
    });
  }

  private drawFogOverlay(): void {
    const vw = this.scale.width;
    const vh = this.scale.height;

    this.fogGraphics.clear();
    if (this.fogProgress <= 0.01 && !this.mistActive) return;

    const rect = this.getMapRect();
    const alpha = this.fogProgress * 0.42;
    const fogColor = this.mistActive ? 0xd9f1f7 : 0xe4ecee;

    // Rolling fog bank creeping down from the summit ridge
    const bankHeight = (rect.h + 120) * (0.18 + this.fogProgress * 0.85);
    this.fogGraphics.fillStyle(fogColor, alpha);
    this.fogGraphics.fillRect(0, 0, vw, bankHeight * 0.55);
    this.fogGraphics.fillStyle(fogColor, alpha * 0.55);
    this.fogGraphics.fillRect(0, bankHeight * 0.55, vw, bankHeight * 0.45);
  }

  private spawnBurst(x: number, y: number, count: number, color: number): void {
    for (let i = 0; i < count; i++) {
      const ang = (Math.PI * 2 * i) / count + Math.random() * 0.4;
      const spd = 28 + Math.random() * 48;
      const circle = this.add.circle(x, y, 3.5 + Math.random() * 2.5, color, 0.95).setDepth(12);
      this.particles.push({
        circle,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd,
        life: 0,
        maxLife: 0.45 + Math.random() * 0.25,
      });
    }
  }

  public advanceSim(dt: number): void {
    if (this.isPaused || !this.bg) return;

    this.simTime += dt;

    if (this.pulseTimer > 0) {
      this.pulseTimer = Math.max(0, this.pulseTimer - dt);
    }

    // Drift clouds gently across the valley
    const vw = this.scale.width;
    const vh = this.scale.height;
    const cloudFogBoost = this.fogProgress * 0.45;
    for (const c of this.clouds) {
      const speedMult = this.mistActive ? 0.45 : 1 + this.fogProgress * 0.6;
      c.baseX += c.speed * speedMult * dt;
      if (c.baseX > 1.2) c.baseX = -0.2;
      c.g.setPosition(c.baseX * vw, c.yFrac * vh);
      c.g.setAlpha(Math.min(0.68, c.baseAlpha + cloudFogBoost));
      c.g.setFillStyle(this.mistActive ? 0xd8f3f8 : 0xf2f7f8);
    }

    // Ambient convoy patrol on Title Screen
    if (!this.ledgerOpen && !this.isLaunching) {
      this.ambientProgress += dt * 0.085;
      if (this.ambientProgress > 1.05) {
        this.ambientProgress = 0.02;
      }
    }

    // Active mission launch animation along switchback
    if (this.isLaunching) {
      this.launchProgress += dt / this.launchDurationSec;
      this.particleEmitAccum += dt;
      if (this.particleEmitAccum >= 0.09 && this.convoyUnits.length > 0) {
        this.particleEmitAccum = 0;
        const lead = this.convoyUnits[0].sprite;
        this.spawnBurst(lead.x, lead.y, 2, 0xf7ecd0);
      }

      if (this.launchProgress >= 1.0) {
        this.launchProgress = 1.0;
        this.isLaunching = false;
        this.updateConvoyPositions();
        // Summit arrival burst
        if (this.outpostSprite) {
          this.spawnBurst(this.outpostSprite.x, this.outpostSprite.y, 16, 0xffd166);
          this.spawnBurst(this.outpostSprite.x, this.outpostSprite.y, 10, 0x7bd389);
        }
        const cb = this.onLaunchComplete;
        this.onLaunchComplete = null;
        if (cb) cb();
      }
    }

    // Update particles
    for (let i = this.particles.length - 1; i >= 0; i--) {
      const p = this.particles[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.circle.destroy();
        this.particles.splice(i, 1);
      } else {
        p.circle.x += p.vx * dt;
        p.circle.y += p.vy * dt;
        const t = 1 - p.life / p.maxLife;
        p.circle.setAlpha(t);
        p.circle.setScale(0.4 + t * 0.6);
      }
    }

    this.updateConvoyPositions();
    this.drawFogOverlay();
  }

  update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.1);
    this.advanceSim(dt);
  }
}
