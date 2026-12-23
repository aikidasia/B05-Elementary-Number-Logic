import Phaser from 'phaser';
import type { GridState, LevelDef, ValidationResult } from '../types';

export interface SceneCallbacks {
  onReady: () => void;
  onUserGridChange: (partial: Partial<GridState>, kind: 'herb' | 'water' | 'both') => void;
}

interface BedMetrics {
  x: number;
  y: number;
  size: number;
  headerThick: number;
  frameThick: number;
}

export class GreenhouseScene extends Phaser.Scene {
  private callbacks!: SceneCallbacks;
  private bgImage?: Phaser.GameObjects.Image;
  private ambientEmitter?: Phaser.GameObjects.Particles.ParticleEmitter;
  private waterEmitters: Phaser.GameObjects.Particles.ParticleEmitter[] = [];
  private sparkleEmitter?: Phaser.GameObjects.Particles.ParticleEmitter;

  private bedGfx?: Phaser.GameObjects.Graphics;
  private overlayGfx?: Phaser.GameObjects.Graphics;
  private highlightGfx?: Phaser.GameObjects.Graphics;

  private sproutSprites: Phaser.GameObjects.Sprite[] = [];
  private nozzleSprites: Phaser.GameObjects.Image[] = [];

  private colHeaderText?: Phaser.GameObjects.Text;
  private rowHeaderText?: Phaser.GameObjects.Text;
  private overlapBadgeText?: Phaser.GameObjects.Text;
  private cellLabels: Phaser.GameObjects.Text[] = [];

  private bed: BedMetrics = { x: 160, y: 120, size: 360, headerThick: 34, frameThick: 14 };

  private gridState: GridState = {
    vDen: 2,
    vNum: 1,
    hDen: 2,
    hNum: 1,
    predNum: 1,
    predDen: 4
  };
  private currentLevel?: LevelDef;
  private interactiveEnabled = false;
  private sprinklersActive = false;
  private dragMode: 'none' | 'col' | 'row' | 'cell' = 'none';
  private lastDragCol = -1;
  private lastDragRow = -1;

  private highlightTimer = 0;
  private highlightVertical = false;
  private highlightHorizontal = false;
  private simTime = 0;

  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  constructor() {
    super({ key: 'GreenhouseScene' });
  }

  init(data?: { callbacks?: SceneCallbacks }): void {
    if (data?.callbacks) {
      this.callbacks = data.callbacks;
    }
    this.interactiveEnabled = false;
    this.sprinklersActive = false;
    this.dragMode = 'none';
    this.lastDragCol = -1;
    this.lastDragRow = -1;
    this.highlightTimer = 0;
    this.highlightVertical = false;
    this.highlightHorizontal = false;
    this.sproutSprites = [];
    this.nozzleSprites = [];
    this.waterEmitters = [];
    this.cellLabels = [];
  }

  preload(): void {
    if (!this.textures.exists('greenhouse_bg')) {
      this.load.image('greenhouse_bg', 'assets/backgrounds/greenhouse_bg.png');
    }
    if (!this.textures.exists('sprinkler_nozzle')) {
      this.load.image('sprinkler_nozzle', 'assets/sprites/sprinkler_nozzle.png');
    }
    if (!this.textures.exists('herb_sprout')) {
      this.load.spritesheet('herb_sprout', 'assets/sprites/herb_sprout_4x1.png', {
        frameWidth: 1024,
        frameHeight: 1024
      });
    }
  }

  create(): void {
    this.ensureParticleTextures();

    // Sunlit greenhouse background
    this.bgImage = this.add.image(0, 0, 'greenhouse_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Subtle sunlit pollen motes floating through the greenhouse
    this.ambientEmitter = this.add.particles(0, 0, 'particle_soft', {
      x: { min: 0, max: Math.max(400, this.scale.width) },
      y: { min: 0, max: Math.max(300, this.scale.height) },
      lifespan: { min: 4500, max: 8000 },
      speedY: { min: -12, max: -4 },
      speedX: { min: -8, max: 12 },
      scale: { start: 0.35, end: 0.08 },
      alpha: { start: 0.45, end: 0 },
      tint: [0xfef08a, 0xffffff, 0xbbf7d0],
      frequency: 260,
      quantity: 1
    });
    this.ambientEmitter.setDepth(2);

    // Bed wood frame & grid graphics layers
    this.bedGfx = this.add.graphics().setDepth(5);
    this.overlayGfx = this.add.graphics().setDepth(15);
    this.highlightGfx = this.add.graphics().setDepth(25);

    // Three brushed-brass overhead sprinkler nozzles mounted on the top wooden rail
    for (let i = 0; i < 3; i++) {
      const nozzle = this.add
        .image(0, 0, 'sprinkler_nozzle')
        .setOrigin(0.5, 0.55)
        .setDepth(22);
      this.nozzleSprites.push(nozzle);

      const emitter = this.add.particles(0, 0, 'particle_drop', {
        speedX: { min: -95, max: 95 },
        speedY: { min: 70, max: 210 },
        gravityY: 140,
        lifespan: { min: 520, max: 950 },
        scale: { start: 0.55, end: 0.12 },
        alpha: { start: 0.9, end: 0 },
        tint: [0x38bdf8, 0x7dd3fc, 0xe0f2fe, 0xffffff],
        frequency: 24,
        quantity: 2,
        emitting: false
      });
      emitter.setDepth(24);
      this.waterEmitters.push(emitter);
    }

    // Success sparkle emitter
    this.sparkleEmitter = this.add.particles(0, 0, 'particle_soft', {
      speed: { min: 40, max: 140 },
      angle: { min: 0, max: 360 },
      lifespan: { min: 550, max: 1050 },
      scale: { start: 0.65, end: 0 },
      alpha: { start: 1, end: 0 },
      tint: [0xfde047, 0x34d399, 0x38bdf8, 0xffffff],
      emitting: false
    });
    this.sparkleEmitter.setDepth(30);

    // Header labels anchored above and left of the bed
    this.colHeaderText = this.add
      .text(0, 0, 'HERB COLUMNS: 1/2', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '18px',
        color: '#14532d',
        stroke: '#fbf7ec',
        strokeThickness: 5
      })
      .setOrigin(0.5, 1)
      .setDepth(26);

    this.rowHeaderText = this.add
      .text(0, 0, 'WATER\n1/2', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '17px',
        color: '#075985',
        stroke: '#fbf7ec',
        strokeThickness: 5,
        align: 'center'
      })
      .setOrigin(1, 0.5)
      .setDepth(26);

    this.overlapBadgeText = this.add
      .text(0, 0, '', {
        fontFamily: 'LilitaOne, sans-serif',
        fontSize: '26px',
        color: '#ffffff',
        stroke: '#0f766e',
        strokeThickness: 6,
        align: 'center'
      })
      .setOrigin(0.5, 0.5)
      .setDepth(32)
      .setVisible(false);

    // Pointer interaction on raised bed
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      if (!this.interactiveEnabled || this.sprinklersActive) return;
      this.handlePointerInput(pointer.x, pointer.y, true);
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (!this.interactiveEnabled || this.sprinklersActive || !pointer.isDown) return;
      if (this.dragMode !== 'none') {
        this.handlePointerInput(pointer.x, pointer.y, false);
      }
    });

    this.input.on('pointerup', () => {
      this.dragMode = 'none';
      this.lastDragCol = -1;
      this.lastDragRow = -1;
    });

    // Responsive layout
    this.resizeHandler = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.resizeHandler);
    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
    });

    this.layout(this.scale.width, this.scale.height);
    this.redrawBed();

    if (this.callbacks?.onReady) {
      this.callbacks.onReady();
    }
  }

  private ensureParticleTextures(): void {
    if (!this.textures.exists('particle_soft')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillCircle(12, 12, 11);
      g.generateTexture('particle_soft', 24, 24);
      g.destroy();
    }
    if (!this.textures.exists('particle_drop')) {
      const g = this.make.graphics({ x: 0, y: 0 });
      g.fillStyle(0xffffff, 1);
      g.fillEllipse(8, 12, 10, 16);
      g.generateTexture('particle_drop', 16, 22);
      g.destroy();
    }
  }

  public setInteractiveMode(enabled: boolean): void {
    this.interactiveEnabled = enabled;
    this.layout(this.scale.width, this.scale.height);
    this.redrawBed();
  }

  public syncState(level: LevelDef, grid: GridState, sprinklersActive: boolean): void {
    this.currentLevel = level;
    this.gridState = { ...grid };
    this.sprinklersActive = sprinklersActive;
    if (!sprinklersActive) {
      this.stopSprinklers();
      this.overlapBadgeText?.setVisible(false);
    }
    this.redrawBed();
  }

  public triggerValidationFeedback(res: ValidationResult): void {
    if (res.ok) {
      this.sprinklersActive = true;
      this.highlightTimer = 0;
      this.redrawBed();
      this.startSprinklers(res);
    } else {
      this.highlightVertical = !res.verticalOk;
      this.highlightHorizontal = !res.horizontalOk;
      this.highlightTimer = 1.6;
      // Gentle micro-shake on camera
      this.cameras.main.shake(160, 0.003);
    }
  }

  private startSprinklers(res: ValidationResult): void {
    for (const emitter of this.waterEmitters) {
      emitter.start();
    }

    // Burst sparkles across the overlap rectangle
    const cellW = this.bed.size / this.gridState.vDen;
    const cellH = this.bed.size / this.gridState.hDen;
    const ovW = cellW * this.gridState.vNum;
    const ovH = cellH * this.gridState.hNum;
    const cx = this.bed.x + ovW * 0.5;
    const cy = this.bed.y + ovH * 0.5;

    if (this.sparkleEmitter) {
      this.sparkleEmitter.explode(26, cx, cy);
    }

    // Bounce all overlap sprouts enthusiastically
    this.sproutSprites.forEach((sp, idx) => {
      const inOverlap = Boolean(sp.getData('inOverlap'));
      if (inOverlap) {
        const baseScale = Number(sp.getData('baseScale') || sp.scaleX);
        sp.setFrame(2);
        this.tweens.add({
          targets: sp,
          scaleX: baseScale * 1.22,
          scaleY: baseScale * 1.22,
          duration: 240,
          delay: (idx % 6) * 45,
          yoyo: true,
          ease: 'Back.easeOut',
          onComplete: () => {
            if (sp.active) {
              sp.setScale(baseScale * 1.08);
            }
          }
        });
      }
    });

    // Show celebratory equation badge right over the overlap area
    if (this.overlapBadgeText && this.currentLevel) {
      const simplifiedSuffix =
        res.reducedDen !== res.expectedDen ? ` = ${res.reducedNum}/${res.reducedDen}` : '';
      this.overlapBadgeText
        .setText(`${res.expectedNum}/${res.expectedDen}${simplifiedSuffix}`)
        .setPosition(cx, cy)
        .setScale(0.4)
        .setVisible(true);

      this.tweens.add({
        targets: this.overlapBadgeText,
        scale: 1,
        duration: 320,
        ease: 'Back.easeOut'
      });
    }
  }

  private stopSprinklers(): void {
    for (const emitter of this.waterEmitters) {
      emitter.stop();
    }
  }

  public layout(width: number, height: number): void {
    if (!this.bgImage) return;

    // Cover-scale greenhouse background cleanly
    const texW = 2048;
    const texH = 1024;
    const bgScale = Math.max(width / texW, height / texH);
    this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(bgScale);

    // Compute left playfield region (leaving right side clear for HUD console when playing)
    const isCompactHeight = height < 460;
    const topSafe = isCompactHeight ? 60 : 64;
    const bottomSafe = isCompactHeight ? 10 : 24;
    const leftSafe = isCompactHeight ? 72 : 96;
    const consoleWidth = this.interactiveEnabled
      ? width <= 900
        ? Math.min(365, width * 0.46) + 14
        : Math.min(370, width * 0.38) + 28
      : 0;

    const availW = Math.max(180, width - consoleWidth - leftSafe - 24);
    const availH = Math.max(150, height - topSafe - bottomSafe - (isCompactHeight ? 32 : 66));

    const maxBed = Math.min(430, availW, availH);
    const size = Math.max(150, Math.floor(maxBed));
    const headerThick = isCompactHeight ? 24 : 34;
    const frameThick = isCompactHeight ? 10 : 14;

    const regionCenterX = leftSafe + availW * 0.5;
    const regionCenterY = topSafe + headerThick + availH * 0.5;

    this.bed = {
      x: Math.round(regionCenterX - size * 0.5),
      y: Math.round(regionCenterY - size * 0.5),
      size,
      headerThick,
      frameThick
    };

    // Position sprinkler nozzles along the top wooden rail
    const nozzleScale = Math.max(0.14, (size / 420) * 0.25);
    this.nozzleSprites.forEach((nozzle, i) => {
      const frac = (i + 0.5) / 3;
      const nx = this.bed.x + this.bed.size * frac;
      const ny = this.bed.y - this.bed.frameThick * 0.45;
      nozzle.setPosition(nx, ny).setScale(nozzleScale);
      const emitter = this.waterEmitters[i];
      if (emitter) {
        emitter.setPosition(nx, ny + 8);
      }
    });

    // Position header labels
    const labelFontSize = isCompactHeight ? '13px' : '17px';
    this.colHeaderText
      ?.setFontSize(labelFontSize)
      .setPosition(this.bed.x + this.bed.size * 0.5, this.bed.y - this.bed.frameThick - headerThick - 4);

    this.rowHeaderText
      ?.setFontSize(labelFontSize)
      .setPosition(this.bed.x - this.bed.frameThick - headerThick - 6, this.bed.y + this.bed.size * 0.5);

    this.redrawBed();
  }

  private handlePointerInput(px: number, py: number, isDown: boolean): void {
    const { x, y, size, headerThick, frameThick } = this.bed;
    const topBarY0 = y - frameThick - headerThick - 4;
    const topBarY1 = y;
    const leftBarX0 = x - frameThick - headerThick - 4;
    const leftBarX1 = x;

    const inHorizBounds = px >= x && px <= x + size;
    const inVertBounds = py >= y && py <= y + size;

    if (isDown) {
      if (inHorizBounds && py >= topBarY0 && py <= topBarY1) {
        this.dragMode = 'col';
      } else if (inVertBounds && px >= leftBarX0 && px <= leftBarX1) {
        this.dragMode = 'row';
      } else if (inHorizBounds && inVertBounds) {
        this.dragMode = 'cell';
      } else {
        this.dragMode = 'none';
        return;
      }
    }

    const col = Phaser.Math.Clamp(
      Math.floor(((px - x) / size) * this.gridState.vDen) + 1,
      1,
      this.gridState.vDen
    );
    const row = Phaser.Math.Clamp(
      Math.floor(((py - y) / size) * this.gridState.hDen) + 1,
      1,
      this.gridState.hDen
    );

    if (this.dragMode === 'col') {
      if (col !== this.lastDragCol || isDown) {
        this.lastDragCol = col;
        if (col !== this.gridState.vNum) {
          this.callbacks.onUserGridChange({ vNum: col }, 'herb');
        }
      }
    } else if (this.dragMode === 'row') {
      if (row !== this.lastDragRow || isDown) {
        this.lastDragRow = row;
        if (row !== this.gridState.hNum) {
          this.callbacks.onUserGridChange({ hNum: row }, 'water');
        }
      }
    } else if (this.dragMode === 'cell') {
      if (col !== this.lastDragCol || row !== this.lastDragRow || isDown) {
        this.lastDragCol = col;
        this.lastDragRow = row;
        if (col !== this.gridState.vNum || row !== this.gridState.hNum) {
          this.callbacks.onUserGridChange({ vNum: col, hNum: row }, 'both');
        }
      }
    }
  }

  private redrawBed(): void {
    if (!this.bedGfx || !this.overlayGfx) return;

    const gfx = this.bedGfx;
    const ov = this.overlayGfx;
    gfx.clear();
    ov.clear();

    const { x, y, size, headerThick, frameThick } = this.bed;
    const { vDen, vNum, hDen, hNum } = this.gridState;
    const cellW = size / vDen;
    const cellH = size / hDen;

    // 1. Soft floor drop shadow under the 2.5D raised bed
    gfx.fillStyle(0x2d1f12, 0.28);
    gfx.fillRoundedRect(
      x - frameThick + 6,
      y - frameThick + 16,
      size + frameThick * 2,
      size + frameThick * 2 + 12,
      16
    );

    // 2. 2.5D Extruded cedar wood front wall
    gfx.fillStyle(0x5b351b, 1);
    gfx.fillRoundedRect(
      x - frameThick,
      y - frameThick + 10,
      size + frameThick * 2,
      size + frameThick * 2 + 8,
      14
    );

    // 3. Top wooden raised bed rim
    gfx.fillStyle(0x8c5732, 1);
    gfx.fillRoundedRect(
      x - frameThick,
      y - frameThick,
      size + frameThick * 2,
      size + frameThick * 2,
      12
    );
    gfx.lineStyle(2.5, 0x4f2e18, 1);
    gfx.strokeRoundedRect(
      x - frameThick,
      y - frameThick,
      size + frameThick * 2,
      size + frameThick * 2,
      12
    );

    // Brushed brass corner brackets
    const cornerR = 5;
    const corners = [
      [x - frameThick * 0.5, y - frameThick * 0.5],
      [x + size + frameThick * 0.5, y - frameThick * 0.5],
      [x - frameThick * 0.5, y + size + frameThick * 0.5],
      [x + size + frameThick * 0.5, y + size + frameThick * 0.5]
    ];
    gfx.fillStyle(0xd99b26, 1);
    for (const [cx, cy] of corners) {
      gfx.fillCircle(cx, cy, cornerR);
      gfx.lineStyle(1.5, 0x78490a, 1);
      gfx.strokeCircle(cx, cy, cornerR);
    }

    // 4. Inner hydroponic tray substrate (warm light cream-sage base so translucent overlaps pop!)
    gfx.fillStyle(0xf8f5eb, 1);
    gfx.fillRect(x, y, size, size);

    // Subtle hydroponic mat dot pattern
    gfx.fillStyle(0xd6cfc0, 0.45);
    const step = Math.max(16, Math.floor(size / 14));
    for (let gx = x + step * 0.5; gx < x + size; gx += step) {
      for (let gy = y + step * 0.5; gy < y + size; gy += step) {
        gfx.fillCircle(gx, gy, 1.5);
      }
    }

    // 5. Top Interactive Column Header Bar (Vertical Partition: Herb section)
    const topBarY = y - frameThick - headerThick - 2;
    for (let c = 0; c < vDen; c++) {
      const cx = x + c * cellW;
      const shaded = c < vNum;
      gfx.fillStyle(shaded ? 0x22c55e : 0xfbf7ec, shaded ? 0.92 : 0.92);
      gfx.fillRoundedRect(cx + 2, topBarY, cellW - 4, headerThick - 4, 6);
      gfx.lineStyle(2, shaded ? 0x15803d : 0x9ca3af, 1);
      gfx.strokeRoundedRect(cx + 2, topBarY, cellW - 4, headerThick - 4, 6);
    }

    // 6. Left Interactive Row Header Bar (Horizontal Partition: Watered portion)
    const leftBarX = x - frameThick - headerThick - 2;
    for (let r = 0; r < hDen; r++) {
      const ry = y + r * cellH;
      const shaded = r < hNum;
      gfx.fillStyle(shaded ? 0x0ea5e9 : 0xfbf7ec, shaded ? 0.92 : 0.92);
      gfx.fillRoundedRect(leftBarX, ry + 2, headerThick - 4, cellH - 4, 6);
      gfx.lineStyle(2, shaded ? 0x0369a1 : 0x9ca3af, 1);
      gfx.strokeRoundedRect(leftBarX, ry + 2, headerThick - 4, cellH - 4, 6);
    }

    // 7. Vertical Herb Shading (translucent lush green)
    if (vNum > 0) {
      gfx.fillStyle(0x22c55e, 0.3);
      gfx.fillRect(x, y, cellW * vNum, size);
    }

    // 8. Horizontal Water Shading (translucent crisp cyan-blue)
    if (hNum > 0) {
      gfx.fillStyle(0x0ea5e9, 0.32);
      gfx.fillRect(x, y, size, cellH * hNum);
    }

    // 9. Dynamic Cross-Hatch Overlap Rectangle (vibrant emerald-teal + crisp diagonal hatch!)
    if (vNum > 0 && hNum > 0) {
      const ovW = cellW * vNum;
      const ovH = cellH * hNum;

      ov.fillStyle(0x0d9488, this.sprinklersActive ? 0.42 : 0.34);
      ov.fillRect(x, y, ovW, ovH);

      // Crisp 45-degree cross-hatch lines inside the overlap rectangle
      ov.lineStyle(1.75, 0xffffff, 0.36);
      const hatchGap = 14;
      for (let d = -ovH; d < ovW + ovH; d += hatchGap) {
        const x1 = x + Math.max(0, d);
        const y1 = y + Math.max(0, -d);
        const x2 = x + Math.min(ovW, d + ovH);
        const y2 = y + Math.min(ovH, ovW - d);
        if (x1 <= x2 && y1 <= y2) {
          ov.beginPath();
          ov.moveTo(x1, y1);
          ov.lineTo(x2, y2);
          ov.strokePath();
        }
      }
      // Second crisp counter-diagonal hatch for authentic cross-hatch plotter look
      ov.lineStyle(1.25, 0x99f6e4, 0.28);
      for (let d = 0; d < ovW + ovH; d += hatchGap * 2) {
        const x1 = x + Math.min(ovW, d);
        const y1 = y + Math.max(0, d - ovW);
        const x2 = x + Math.max(0, d - ovH);
        const y2 = y + Math.min(ovH, d);
        if (x1 >= x2 && y1 <= y2) {
          ov.beginPath();
          ov.moveTo(x1, y1);
          ov.lineTo(x2, y2);
          ov.strokePath();
        }
      }

      // Glowing crisp border around the double-shaded overlap rectangle
      ov.lineStyle(4, this.sprinklersActive ? 0xfde047 : 0x0f766e, 1);
      ov.strokeRect(x + 2, y + 2, ovW - 4, ovH - 4);
      ov.lineStyle(1.5, 0xffffff, 0.85);
      ov.strokeRect(x + 5, y + 5, Math.max(2, ovW - 10), Math.max(2, ovH - 10));
    }

    // 10. Crisp Grid Partition Lines
    ov.lineStyle(2, 0x3f4f42, 0.65);
    for (let c = 1; c < vDen; c++) {
      const lx = x + c * cellW;
      ov.beginPath();
      ov.moveTo(lx, y);
      ov.lineTo(lx, y + size);
      ov.strokePath();
    }
    for (let r = 1; r < hDen; r++) {
      const ly = y + r * cellH;
      ov.beginPath();
      ov.moveTo(x, ly);
      ov.lineTo(x + size, ly);
      ov.strokePath();
    }

    // Outer inner-bed border
    ov.lineStyle(2.5, 0x4f2e18, 0.9);
    ov.strokeRect(x, y, size, size);

    // 11. Rebuild Herb Sprout Sprites in planted vertical columns
    for (const sp of this.sproutSprites) {
      sp.destroy();
    }
    this.sproutSprites = [];

    for (const lbl of this.cellLabels) {
      lbl.destroy();
    }
    this.cellLabels = [];

    const minCell = Math.min(cellW, cellH);
    const sproutTargetPx = Math.max(22, Math.min(68, minCell * 0.72));
    // Source frame is 1024x1024 (with bottom-centered sprout occupying ~55% of cell)
    const baseScale = (sproutTargetPx / 1024) * 1.48;

    let overlapIdx = 0;
    for (let r = 0; r < hDen; r++) {
      for (let c = 0; c < vDen; c++) {
        const cx = x + (c + 0.5) * cellW;
        const cy = y + (r + 0.5) * cellH;
        const inHerb = c < vNum;
        const inWater = r < hNum;
        const inOverlap = inHerb && inWater;

        if (inHerb) {
          const frame = this.sprinklersActive && inOverlap ? 2 : inOverlap ? 1 : 0;
          const sp = this.add
            .sprite(cx, cy + minCell * 0.24, 'herb_sprout', frame)
            .setOrigin(0.5, 0.92)
            .setScale(baseScale)
            .setDepth(18);
          sp.setData('inOverlap', inOverlap);
          sp.setData('baseScale', baseScale);
          sp.setData('phase', (c * 0.7 + r * 1.1) % (Math.PI * 2));
          this.sproutSprites.push(sp);
        }

        // Show subtle cell numbering on overlap cells once sprinklers activate to reinforce counting
        if (inOverlap && this.sprinklersActive) {
          overlapIdx++;
          const numText = this.add
            .text(x + c * cellW + 6, y + r * cellH + 4, String(overlapIdx), {
              fontFamily: 'LilitaOne, sans-serif',
              fontSize: minCell < 48 ? '11px' : '14px',
              color: '#fef08a',
              stroke: '#0f766e',
              strokeThickness: 3
            })
            .setOrigin(0, 0)
            .setDepth(21);
          this.cellLabels.push(numText);
        }
      }
    }

    // 12. Update header label text
    this.colHeaderText?.setText(`HERB: ${vNum}/${vDen}`);
    this.rowHeaderText?.setText(`WATER\n${hNum}/${hDen}`);
  }

  override update(_time: number, delta: number): void {
    this.advanceSim(delta / 1000);
  }

  public advanceSim(dt: number): void {
    this.simTime += dt;

    // Gentle living breeze sway on herb sprouts
    for (const sp of this.sproutSprites) {
      if (!sp.active) continue;
      const phase = Number(sp.getData('phase') || 0);
      const inOverlap = Boolean(sp.getData('inOverlap'));
      const swayAmp = this.sprinklersActive && inOverlap ? 0.08 : 0.03;
      const speed = this.sprinklersActive && inOverlap ? 5.2 : 2.1;
      sp.setRotation(Math.sin(this.simTime * speed + phase) * swayAmp);
    }

    // Gentle pulse on amber error highlights if active
    if (this.highlightGfx) {
      this.highlightGfx.clear();
      if (this.highlightTimer > 0) {
        this.highlightTimer = Math.max(0, this.highlightTimer - dt);
        const pulse = 0.55 + 0.45 * Math.sin(this.simTime * 16);
        const { x, y, size, headerThick, frameThick } = this.bed;
        this.highlightGfx.lineStyle(4, 0xf59e0b, pulse);
        if (this.highlightVertical) {
          this.highlightGfx.strokeRoundedRect(
            x - 2,
            y - frameThick - headerThick - 5,
            size + 4,
            headerThick + 2,
            8
          );
        }
        if (this.highlightHorizontal) {
          this.highlightGfx.strokeRoundedRect(
            x - frameThick - headerThick - 5,
            y - 2,
            headerThick + 2,
            size + 4,
            8
          );
        }
      }
    }
  }
}
