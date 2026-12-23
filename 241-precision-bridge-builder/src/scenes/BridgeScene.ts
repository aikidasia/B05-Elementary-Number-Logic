import Phaser from 'phaser';
import type { HazardType, TestOutcome } from '../types';

interface ScrapParticle {
  gfx: Phaser.GameObjects.Rectangle;
  vx: number;
  vy: number;
  rotSpeed: number;
}

interface SparkParticle {
  gfx: Phaser.GameObjects.Rectangle;
  vx: number;
  vy: number;
  life: number;
  maxLife: number;
}

export interface BridgeSceneCallbacks {
  onFreightShock?: () => void;
  onAudioEvent?: (ev: 'laser' | 'rumble' | 'success' | 'buckle') => void;
}

export class BridgeScene extends Phaser.Scene {
  private bg!: Phaser.GameObjects.Image;
  private gridGfx!: Phaser.GameObjects.Graphics;
  private trussGfx!: Phaser.GameObjects.Graphics;
  private fxGfx!: Phaser.GameObjects.Graphics;
  private thermalOverlay!: Phaser.GameObjects.Graphics;
  private surgeMaskGfx!: Phaser.GameObjects.Graphics;

  private workbenchSprite!: Phaser.GameObjects.Image;
  private fabricatorSprite!: Phaser.GameObjects.Image;
  private testTruck!: Phaser.GameObjects.Image;
  private freightTruck!: Phaser.GameObjects.Image;

  private calloutText!: Phaser.GameObjects.Text;
  private spanLabelText!: Phaser.GameObjects.Text;

  private scraps: ScrapParticle[] = [];
  private sparks: SparkParticle[] = [];

  private callbacks: BridgeSceneCallbacks = {};
  private completedSpans = 0; // 0..3 in current shift
  private activeSpanIdx = 0;
  private activeHazards: Set<HazardType> = new Set();

  // Geometry metrics updated on resize
  private bridgeStartX = 480;
  private bridgeEndX = 1220;
  private deckY = 340;
  private trussHeight = 105;
  private lowerDeckY = 560;
  private wbX = 240;
  private wbY = 390;

  // Dynamic animation state
  private elapsed = 0;
  private surgeActive = false;
  private surgeAlpha = 0;
  private surgeTimer = 0;
  private thermalGlowColor: number | null = null;
  private thermalGlowAlpha = 0;

  private freightTimer = 5.5;
  private freightActive = false;
  private freightShockSent = false;
  private vibrationDamping = 0;

  private laserTimer = 0;
  private pointerX = 640;
  private pointerY = 360;

  // Installed strut visualization state for current test
  private installedState: 'pending' | 'flush' | 'gap' | 'buckle' = 'pending';
  private installedDiffMeters = 0;
  private testPhase: 'idle' | 'laser' | 'truck' | 'done' = 'idle';
  private testTimer = 0;
  private currentOutcome: TestOutcome | null = null;
  private onTestCompleteCb: (() => void) | null = null;
  private truckFailTriggered = false;

  private handleResizeBound = () => this.layoutScene();

  constructor() {
    super('BridgeScene');
  }

  public setCallbacks(cb: BridgeSceneCallbacks): void {
    this.callbacks = cb;
  }

  public preload(): void {
    this.load.image('bg_drafting', 'assets/backgrounds/drafting_bridge_bg.png');
    this.load.image('fabricator', 'assets/sprites/fabricator.png');
    this.load.image('workbench', 'assets/sprites/workbench_station.png');
    this.load.image('test_truck', 'assets/sprites/test_truck.png');
    this.load.image('freight_truck', 'assets/sprites/freight_truck.png');
  }

  public create(): void {
    // Reset per-run state cleanly
    this.elapsed = 0;
    this.scraps = [];
    this.sparks = [];
    this.installedState = 'pending';
    this.testPhase = 'idle';
    this.surgeActive = false;
    this.surgeAlpha = 0;
    this.freightActive = false;
    this.freightTimer = 5.5;

    this.bg = this.add.image(0, 0, 'bg_drafting').setOrigin(0.5, 0.5).setDepth(0);
    this.gridGfx = this.add.graphics().setDepth(1);
    this.trussGfx = this.add.graphics().setDepth(4);

    // Lower service viaduct freight truck
    this.freightTruck = this.add.image(1600, 560, 'freight_truck').setOrigin(0.5, 1).setDepth(3).setVisible(false);

    // Workshop station + fabricator
    this.workbenchSprite = this.add.image(240, 390, 'workbench').setOrigin(0.5, 1).setDepth(5);
    this.fabricatorSprite = this.add.image(140, 390, 'fabricator').setOrigin(0.5, 1).setDepth(6);

    // Bridge load-test truck
    this.testTruck = this.add.image(420, 340, 'test_truck').setOrigin(0.5, 1).setDepth(7).setVisible(false);

    // Laser beam & effects layer
    this.fxGfx = this.add.graphics().setDepth(9);

    // Blueprint callout labels
    this.spanLabelText = this.add
      .text(640, 200, 'SPAN 1 · TARGET STRUT', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '13px',
        fontStyle: 'bold',
        color: '#FFD100',
        backgroundColor: 'rgba(11, 29, 58, 0.82)',
        padding: { x: 7, y: 3 },
      })
      .setOrigin(0.5, 1)
      .setDepth(10);

    this.calloutText = this.add
      .text(640, 260, '', {
        fontFamily: 'SpaceMono, monospace',
        fontSize: '14px',
        fontStyle: 'bold',
        color: '#FFD100',
        backgroundColor: 'rgba(11, 29, 58, 0.90)',
        padding: { x: 8, y: 4 },
      })
      .setOrigin(0.5, 0.5)
      .setDepth(11)
      .setVisible(false);

    // Thermal & Power Surge overlays
    this.thermalOverlay = this.add.graphics().setDepth(12);
    this.surgeMaskGfx = this.add.graphics().setDepth(13);

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      this.pointerX = pointer.x;
      this.pointerY = pointer.y;
    });

    this.layoutScene();
    this.scale.on('resize', this.handleResizeBound, this);
    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResizeBound, this);
    });
  }

  public configureShift(completedSpans: number, hazards: HazardType[], vibrationDamping: number): void {
    this.completedSpans = completedSpans;
    this.activeSpanIdx = Math.min(2, completedSpans);
    this.activeHazards = new Set(hazards);
    this.vibrationDamping = vibrationDamping;
    this.installedState = 'pending';
    this.installedDiffMeters = 0;
    this.testPhase = 'idle';
    this.calloutText.setVisible(false);
    this.testTruck.setVisible(false);
    this.thermalGlowColor = null;
    this.thermalGlowAlpha = 0;
    this.surgeTimer = 3.5;
    this.freightTimer = 4.5;
    this.syncWindScraps();
    this.redrawBridge();
  }

  public triggerThermalVisual(deltaHundredths: number): void {
    this.thermalGlowColor = deltaHundredths >= 0 ? 0xff9f2e : 0x52d1ff;
    this.thermalGlowAlpha = 0.32;
  }

  public playFabricationAndTest(outcome: TestOutcome, onComplete: () => void): void {
    this.currentOutcome = outcome;
    this.onTestCompleteCb = onComplete;
    this.testPhase = 'laser';
    this.testTimer = 0;
    this.laserTimer = 0.75;
    this.truckFailTriggered = false;
    this.callbacks.onAudioEvent?.('laser');
  }

  public getPlayerPosition(): { x: number; y: number } {
    return {
      x: Math.round(this.fabricatorSprite?.x ?? 0),
      y: Math.round(this.fabricatorSprite?.y ?? 0),
    };
  }

  public stepSimulation(dtSeconds: number): void {
    const dt = Math.min(0.05, Math.max(0, dtSeconds));
    this.elapsed += dt;

    // Subtle fabricator breathing bob
    if (this.fabricatorSprite) {
      const bob = Math.sin(this.elapsed * 2.6) * 2.2;
      this.fabricatorSprite.y = this.wbY + bob;
    }

    this.updateSparks(dt);
    this.updateWindScraps(dt);
    this.updateFreightHazard(dt);
    this.updateSurgeHazard(dt);
    this.updateThermalGlow(dt);
    this.updateTestSequence(dt);
    this.drawFxLayer();
  }

  public update(_time: number, delta: number): void {
    this.stepSimulation(delta / 1000);
  }

  private layoutScene(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // Cover-scale background
    if (this.bg) {
      const scale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w * 0.5, h * 0.5).setScale(scale);
    }

    const compact = w < 860 || h < 460;
    this.deckY = Math.round(h * (compact ? 0.52 : 0.46));
    this.trussHeight = Math.round(Math.min(118, Math.max(66, h * 0.17)));
    this.lowerDeckY = Math.round(h * 0.86);

    // Position bridge truss on the right side so it stays crystal-clear beside the workbench UI
    this.bridgeStartX = Math.round(w * (compact ? 0.44 : 0.40));
    this.bridgeEndX = Math.round(w * 0.96);

    // Position workshop platform on the upper-left / mid-left above the workbench console
    this.wbX = Math.round(w * (compact ? 0.28 : 0.25));
    this.wbY = Math.round(this.deckY + (compact ? 4 : 12));

    const wbScale = Math.min(0.56, Math.max(0.32, (w / 1280) * 0.48));
    if (this.workbenchSprite) {
      this.workbenchSprite.setPosition(this.wbX, this.wbY).setScale(wbScale);
    }
    if (this.fabricatorSprite) {
      const fabScale = wbScale * 0.72;
      this.fabricatorSprite.setPosition(this.wbX - 115 * wbScale * 1.8, this.wbY).setScale(fabScale);
    }
    if (this.testTruck) {
      const truckScale = Math.min(0.36, Math.max(0.22, (w / 1280) * 0.30));
      this.testTruck.setScale(truckScale);
      if (!this.testTruck.visible) {
        this.testTruck.setPosition(this.bridgeStartX - 30, this.deckY - 6);
      }
    }
    if (this.freightTruck) {
      const fScale = Math.min(0.42, Math.max(0.24, (w / 1280) * 0.36));
      this.freightTruck.setScale(fScale);
      this.freightTruck.y = this.lowerDeckY;
    }

    this.drawDraftingGrid();
    this.redrawBridge();
  }

  private drawDraftingGrid(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    this.gridGfx.clear();
    this.gridGfx.lineStyle(1, 0x76c7ff, 0.1);
    const step = 48;
    for (let x = 0; x < w; x += step) {
      this.gridGfx.lineBetween(x, 0, x, h);
    }
    for (let y = 0; y < h; y += step) {
      this.gridGfx.lineBetween(0, y, w, y);
    }

    // Technical elevation ruler ticks along right margin
    this.gridGfx.lineStyle(1.5, 0xffd100, 0.32);
    this.gridGfx.lineBetween(w - 18, 64, w - 18, h - 32);
    for (let y = 72; y < h - 36; y += 24) {
      const tick = (y % 72 === 0) ? 10 : 5;
      this.gridGfx.lineBetween(w - 18 - tick, y, w - 18, y);
    }
  }

  private redrawBridge(): void {
    const g = this.trussGfx;
    g.clear();

    const startX = this.bridgeStartX;
    const endX = this.bridgeEndX;
    const spanW = endX - startX;
    const bays = 3;
    const bayW = spanW / bays;
    const deckY = this.deckY;
    const topY = deckY - this.trussHeight;

    // Workshop concrete/steel platform on left
    g.fillStyle(0x1b3358, 0.92);
    g.fillRect(0, deckY - 4, startX + 8, 16);
    g.lineStyle(2, 0x9fb1c8, 0.85);
    g.strokeRect(0, deckY - 4, startX + 8, 16);

    // Concrete bridge piers (left & right abutments)
    g.fillStyle(0x283e5e, 0.95);
    g.fillRect(startX - 18, deckY + 8, 34, this.scale.height - deckY);
    g.fillRect(endX - 16, deckY + 8, 36, this.scale.height - deckY);
    g.lineStyle(2, 0x6b7c93, 0.9);
    g.strokeRect(startX - 18, deckY + 8, 34, this.scale.height - deckY);
    g.strokeRect(endX - 16, deckY + 8, 36, this.scale.height - deckY);

    // Lower service viaduct rail (for freight trucks)
    g.fillStyle(0x102342, 0.88);
    g.fillRect(0, this.lowerDeckY - 2, this.scale.width, 12);
    g.lineStyle(1.5, 0x6b7c93, 0.65);
    g.lineBetween(0, this.lowerDeckY - 2, this.scale.width, this.lowerDeckY - 2);

    // Roadway deck beam
    g.fillStyle(0x3a4d68, 1);
    g.fillRect(startX - 12, deckY - 6, spanW + 24, 14);
    g.lineStyle(2, 0x9fb1c8, 1);
    g.strokeRect(startX - 12, deckY - 6, spanW + 24, 14);

    // Draw each truss bay
    for (let i = 0; i < bays; i++) {
      const bx0 = startX + i * bayW;
      const bx1 = bx0 + bayW;
      const midX = (bx0 + bx1) * 0.5;

      // Vertical posts
      g.lineStyle(6, 0x6b7c93, 1);
      g.lineBetween(bx0, deckY - 6, bx0, topY);
      if (i === bays - 1) {
        g.lineBetween(bx1, deckY - 6, bx1, topY);
      }

      // Secondary support diagonal (always present)
      g.lineStyle(4, 0x4b5f7a, 0.85);
      g.lineBetween(bx0, topY, bx1, deckY - 6);

      // Top chord & primary diagonal strut per bay state
      if (i < this.completedSpans) {
        // Completed bay — solid steel + green-gold weld nodes
        g.lineStyle(7, 0x9fb1c8, 1);
        g.lineBetween(bx0, topY, bx1, topY);
        g.lineStyle(6, 0x9fb1c8, 1);
        g.lineBetween(bx0, deckY - 6, bx1, topY);
        this.drawRivetedNode(g, bx0, topY, 0x38e58c);
        this.drawRivetedNode(g, bx1, topY, 0x38e58c);
      } else if (i === this.activeSpanIdx) {
        // Active target bay!
        if (this.installedState === 'pending') {
          // Dashed yellow blueprint target strut
          this.drawDashedLine(g, bx0, topY, bx1, topY, 0xffd100, 4);
          this.drawDashedLine(g, bx0, deckY - 6, bx1, topY, 0xffd100, 3);
        } else if (this.installedState === 'flush') {
          g.lineStyle(8, 0x38e58c, 1);
          g.lineBetween(bx0, topY, bx1, topY);
          g.lineStyle(7, 0xd6e4f5, 1);
          g.lineBetween(bx0, deckY - 6, bx1, topY);
          this.drawRivetedNode(g, bx0, topY, 0xffd100);
          this.drawRivetedNode(g, bx1, topY, 0xffd100);
        } else if (this.installedState === 'gap') {
          // Visibly SHORT strut leaving an unmistakable red gap!
          const shortEnd = bx0 + bayW * 0.68;
          g.lineStyle(7, 0x9fb1c8, 1);
          g.lineBetween(bx0, topY, shortEnd, topY);
          // Red gap warning zone
          this.drawDashedLine(g, shortEnd + 4, topY, bx1 - 4, topY, 0xff5757, 4);
          g.lineStyle(2, 0xff5757, 0.9);
          g.strokeRect(shortEnd + 2, topY - 12, bx1 - shortEnd - 4, 24);
          // Deck sag indicator
          g.lineStyle(3, 0xff5757, 0.85);
          g.lineBetween(bx0, deckY, midX, deckY + 11);
          g.lineBetween(midX, deckY + 11, bx1, deckY);
        } else if (this.installedState === 'buckle') {
          // Visibly LONG buckled/bowed strut bending upward!
          const bowPeakY = topY - 34;
          g.lineStyle(8, 0xff5757, 1);
          g.lineBetween(bx0, topY, midX, bowPeakY);
          g.lineBetween(midX, bowPeakY, bx1, topY);
          // Buckled deck bump
          g.lineStyle(4, 0xff9f2e, 0.95);
          g.lineBetween(bx0, deckY - 4, midX, deckY - 16);
          g.lineBetween(midX, deckY - 16, bx1, deckY - 4);
        }

        // Update floating blueprint span label above active bay
        this.spanLabelText.setPosition(midX, topY - 16);
        this.spanLabelText.setText(`BAY ${i + 1} · ACTIVE STRUT`);

        if (this.installedState !== 'pending') {
          this.calloutText.setPosition(midX, topY - 46);
          if (this.installedState === 'flush') {
            this.calloutText.setText('FLUSH WELD ✓').setColor('#38E58C').setVisible(true);
          } else if (this.installedState === 'gap') {
            const diff = Math.abs(this.installedDiffMeters).toFixed(2);
            this.calloutText.setText(`GAP: -${diff} m`).setColor('#FF5757').setVisible(true);
          } else {
            const diff = Math.abs(this.installedDiffMeters).toFixed(2);
            this.calloutText.setText(`BUCKLE: +${diff} m`).setColor('#FF5757').setVisible(true);
          }
        }
      } else {
        // Upcoming bay — faint blueprint ghost lines
        this.drawDashedLine(g, bx0, topY, bx1, topY, 0x6b7c93, 2);
      }

      // Gusset rivets at deck joints
      this.drawRivetedNode(g, bx0, deckY - 6, 0x9fb1c8);
      if (i === bays - 1) {
        this.drawRivetedNode(g, bx1, deckY - 6, 0x9fb1c8);
      }
    }
  }

  private drawRivetedNode(g: Phaser.GameObjects.Graphics, x: number, y: number, color: number): void {
    g.fillStyle(0x132c54, 1);
    g.fillCircle(x, y, 7);
    g.lineStyle(2, color, 1);
    g.strokeCircle(x, y, 7);
  }

  private drawDashedLine(
    g: Phaser.GameObjects.Graphics,
    x0: number,
    y0: number,
    x1: number,
    y1: number,
    color: number,
    width: number,
  ): void {
    const dist = Phaser.Math.Distance.Between(x0, y0, x1, y1);
    const dash = 10;
    const gap = 7;
    const steps = Math.max(1, Math.floor(dist / (dash + gap)));
    g.lineStyle(width, color, 0.92);
    for (let s = 0; s < steps; s++) {
      const t0 = (s * (dash + gap)) / dist;
      const t1 = Math.min(1, (s * (dash + gap) + dash) / dist);
      g.lineBetween(
        Phaser.Math.Linear(x0, x1, t0),
        Phaser.Math.Linear(y0, y1, t0),
        Phaser.Math.Linear(x0, x1, t1),
        Phaser.Math.Linear(y0, y1, t1),
      );
    }
  }

  private spawnSparks(x: number, y: number, count: number, color = 0xffd100): void {
    for (let i = 0; i < count; i++) {
      const size = Phaser.Math.Between(3, 6);
      const rect = this.add.rectangle(x, y, size, size * 0.5, color).setDepth(10);
      const angle = Phaser.Math.FloatBetween(-Math.PI * 0.9, -Math.PI * 0.1);
      const speed = Phaser.Math.FloatBetween(90, 260);
      this.sparks.push({
        gfx: rect,
        vx: Math.cos(angle) * speed,
        vy: Math.sin(angle) * speed,
        life: 0,
        maxLife: Phaser.Math.FloatBetween(0.25, 0.55),
      });
    }
  }

  private updateSparks(dt: number): void {
    for (let i = this.sparks.length - 1; i >= 0; i--) {
      const p = this.sparks[i];
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.gfx.destroy();
        this.sparks.splice(i, 1);
        continue;
      }
      p.vy += 420 * dt;
      p.gfx.x += p.vx * dt;
      p.gfx.y += p.vy * dt;
      p.gfx.alpha = 1 - p.life / p.maxLife;
    }
  }

  private syncWindScraps(): void {
    for (const s of this.scraps) s.gfx.destroy();
    this.scraps = [];
    if (!this.activeHazards.has('wind')) return;

    const w = this.scale.width;
    const h = this.scale.height;
    for (let i = 0; i < 12; i++) {
      const rect = this.add
        .rectangle(
          Phaser.Math.Between(0, w),
          Phaser.Math.Between(40, h - 80),
          Phaser.Math.Between(16, 28),
          Phaser.Math.Between(10, 16),
          0xd6e4f5,
          0.52,
        )
        .setStrokeStyle(1, 0x76c7ff, 0.8)
        .setDepth(8);
      this.scraps.push({
        gfx: rect,
        vx: Phaser.Math.FloatBetween(130, 250),
        vy: Phaser.Math.FloatBetween(-25, 35),
        rotSpeed: Phaser.Math.FloatBetween(-3.2, 3.2),
      });
    }
  }

  private updateWindScraps(dt: number): void {
    if (this.scraps.length === 0) return;
    const w = this.scale.width;
    const h = this.scale.height;
    for (const s of this.scraps) {
      s.gfx.x += s.vx * dt;
      s.gfx.y += (s.vy + Math.sin(this.elapsed * 3 + s.gfx.x * 0.01) * 28) * dt;
      s.gfx.rotation += s.rotSpeed * dt;
      if (s.gfx.x > w + 40) {
        s.gfx.x = -30;
        s.gfx.y = Phaser.Math.Between(50, h - 90);
      }
    }
  }

  private updateFreightHazard(dt: number): void {
    if (!this.activeHazards.has('vibration')) {
      this.freightTruck.setVisible(false);
      return;
    }
    if (!this.freightActive) {
      this.freightTimer -= dt;
      if (this.freightTimer <= 0) {
        this.freightActive = true;
        this.freightShockSent = false;
        this.freightTruck.setPosition(this.scale.width + 160, this.lowerDeckY).setVisible(true);
        this.callbacks.onAudioEvent?.('rumble');
      }
    } else {
      this.freightTruck.x -= 310 * dt;
      if (!this.freightShockSent && this.freightTruck.x < this.scale.width * 0.65) {
        this.freightShockSent = true;
        const shakeStrength = 0.006 * (1 - this.vibrationDamping);
        if (shakeStrength > 0.0008) {
          this.cameras.main.shake(650, shakeStrength);
        }
        this.callbacks.onFreightShock?.();
      }
      if (this.freightTruck.x < -220) {
        this.freightActive = false;
        this.freightTruck.setVisible(false);
        this.freightTimer = Phaser.Math.FloatBetween(7.5, 11.5);
      }
    }
  }

  private updateSurgeHazard(dt: number): void {
    this.surgeMaskGfx.clear();
    if (!this.activeHazards.has('surge')) {
      this.surgeActive = false;
      this.surgeAlpha = 0;
      return;
    }

    this.surgeTimer -= dt;
    if (this.surgeTimer <= 0) {
      this.surgeActive = !this.surgeActive;
      this.surgeTimer = this.surgeActive ? 6.0 : 5.5;
    }

    const targetAlpha = this.surgeActive ? 0.62 : 0;
    this.surgeAlpha = Phaser.Math.Linear(this.surgeAlpha, targetAlpha, Math.min(1, dt * 4));

    if (this.surgeAlpha > 0.02) {
      const w = this.scale.width;
      const h = this.scale.height;
      // Darken room with subtle radial arc-welder torch glow near pointer/fabricator
      this.surgeMaskGfx.fillStyle(0x040b19, this.surgeAlpha);
      this.surgeMaskGfx.fillRect(0, 0, w, h);

      const torchX = this.pointerX || this.wbX + 60;
      const torchY = this.pointerY || this.wbY - 40;
      const flicker = 0.92 + Math.sin(this.elapsed * 26) * 0.08;
      this.surgeMaskGfx.fillStyle(0xffd100, 0.14 * flicker);
      this.surgeMaskGfx.fillCircle(torchX, torchY, 180);
      this.surgeMaskGfx.fillStyle(0x88dcff, 0.12 * flicker);
      this.surgeMaskGfx.fillCircle(torchX, torchY, 95);
    }
  }

  private updateThermalGlow(dt: number): void {
    this.thermalOverlay.clear();
    if (this.thermalGlowColor === null || this.thermalGlowAlpha <= 0.01) return;
    this.thermalGlowAlpha = Math.max(0, this.thermalGlowAlpha - dt * 0.12);
    const w = this.scale.width;
    const h = this.scale.height;
    this.thermalOverlay.lineStyle(12, this.thermalGlowColor, this.thermalGlowAlpha);
    this.thermalOverlay.strokeRect(6, 6, w - 12, h - 12);
  }

  private updateTestSequence(dt: number): void {
    if (this.testPhase === 'idle' || this.testPhase === 'done' || !this.currentOutcome) return;
    this.testTimer += dt;

    if (this.testPhase === 'laser') {
      this.laserTimer = Math.max(0, this.laserTimer - dt);
      if (Math.random() < 0.55) {
        this.spawnSparks(this.wbX + 12, this.wbY - 44, 2, 0xffd100);
      }
      if (this.testTimer >= 0.72) {
        this.laserTimer = 0;
        // Install strut onto bridge bay!
        if (this.currentOutcome.passed) {
          this.installedState = 'flush';
        } else if (this.currentOutcome.diffMeters < 0) {
          this.installedState = 'gap';
        } else {
          this.installedState = 'buckle';
        }
        this.installedDiffMeters = this.currentOutcome.diffMeters;
        this.redrawBridge();

        // Launch test truck!
        this.testPhase = 'truck';
        this.testTimer = 0;
        this.testTruck.setPosition(this.bridgeStartX - 24, this.deckY - 6).setRotation(0).setVisible(true);
        this.callbacks.onAudioEvent?.('rumble');
      }
      return;
    }

    if (this.testPhase === 'truck') {
      const bays = 3;
      const bayW = (this.bridgeEndX - this.bridgeStartX) / bays;
      const activeBayMidX = this.bridgeStartX + (this.activeSpanIdx + 0.5) * bayW;

      if (this.currentOutcome.passed) {
        const progress = Math.min(1, this.testTimer / 1.55);
        this.testTruck.x = Phaser.Math.Linear(this.bridgeStartX - 20, this.bridgeEndX + 20, progress);
        this.testTruck.y = this.deckY - 6 + Math.sin(this.elapsed * 22) * 1.2;
        if (progress >= 1) {
          this.testPhase = 'done';
          this.callbacks.onAudioEvent?.('success');
          this.onTestCompleteCb?.();
        }
      } else {
        // Drive to the defective bay, wobble/jolt, spark, and fail
        const stopX = activeBayMidX - 10;
        if (this.testTruck.x < stopX && !this.truckFailTriggered) {
          this.testTruck.x += 270 * dt;
          this.testTruck.y = this.deckY - 6;
        } else {
          if (!this.truckFailTriggered) {
            this.truckFailTriggered = true;
            this.testTimer = 0;
            this.cameras.main.shake(450, 0.01);
            this.spawnSparks(activeBayMidX, this.deckY - 10, 18, 0xff5757);
            this.callbacks.onAudioEvent?.('buckle');
          }
          const tilt = this.installedState === 'gap' ? 0.16 : -0.15;
          this.testTruck.rotation = tilt * Math.sin(Math.min(1, this.testTimer * 4) * Math.PI * 0.5);
          this.testTruck.y = this.deckY - 6 + (this.installedState === 'gap' ? 10 : -11);
          if (this.testTimer >= 0.95) {
            this.testPhase = 'done';
            this.onTestCompleteCb?.();
          }
        }
      }
    }
  }

  private drawFxLayer(): void {
    this.fxGfx.clear();
    if (this.laserTimer > 0 && this.workbenchSprite) {
      const startX = this.wbX - 24;
      const startY = this.wbY - 82;
      const targetX = this.wbX + 12 + Math.sin(this.elapsed * 40) * 18;
      const targetY = this.wbY - 42;
      this.fxGfx.lineStyle(5, 0x52d1ff, 0.7);
      this.fxGfx.lineBetween(startX, startY, targetX, targetY);
      this.fxGfx.lineStyle(2, 0xffd100, 1);
      this.fxGfx.lineBetween(startX, startY, targetX, targetY);
      this.fxGfx.fillStyle(0xffffff, 0.95);
      this.fxGfx.fillCircle(targetX, targetY, 6);
    }
  }
}
