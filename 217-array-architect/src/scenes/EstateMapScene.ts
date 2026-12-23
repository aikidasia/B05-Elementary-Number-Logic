import Phaser from 'phaser';
import { audioManager } from '../audio';
import { COURTYARD_LEVELS } from '../levels';
import { getProgress } from '../platform';
import { syncGameState } from '../stateBridge';

export class EstateMapScene extends Phaser.Scene {
  private _launching = false;
  private bg!: Phaser.GameObjects.Image;
  private pathGfx!: Phaser.GameObjects.Graphics;
  private nodesContainer!: Phaser.GameObjects.Container;
  private hudContainer!: Phaser.GameObjects.Container;

  constructor() {
    super('EstateMapScene');
  }

  public init(): void {
    this._launching = false;
  }

  public create(): void {
    const prog = getProgress();
    syncGameState({
      screen: 'map',
      score: prog.totalScore,
      fountainActive: false,
      lastEquation: '',
    });

    this.bg = this.add.image(0, 0, 'estate_map').setOrigin(0.5);
    this.pathGfx = this.add.graphics().setDepth(2);
    this.nodesContainer = this.add.container(0, 0).setDepth(5);
    this.hudContainer = this.add.container(0, 0).setDepth(10);

    this.layout(this.scale.width, this.scale.height);
    this.scale.on('resize', this.handleResize, this);

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
    });
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    if (!this.scene.isActive('EstateMapScene')) return;
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(w: number, h: number): void {
    const compact = w < 700 || h < 460;
    const mapScale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(mapScale);

    // Compute visible map rect so nodes stay safely inside viewport margins
    const marginX = compact ? 54 : 76;
    const topSafe = compact ? 64 : 80;
    const bottomSafe = compact ? 42 : 52;
    const usableW = Math.max(240, w - marginX * 2);
    const usableH = Math.max(180, h - topSafe - bottomSafe);

    const nodePositions = COURTYARD_LEVELS.map((lvl) => ({
      lvl,
      x: marginX + lvl.mapX * usableW,
      y: topSafe + lvl.mapY * usableH,
    }));

    // Draw golden dotted estate trail between courtyards
    this.pathGfx.clear();
    const prog = getProgress();
    for (let i = 0; i < nodePositions.length - 1; i++) {
      const a = nodePositions[i];
      const b = nodePositions[i + 1];
      const lit = Boolean(prog.completed[a.lvl.id]);
      this.pathGfx.lineStyle(compact ? 3 : 4, lit ? 0xf5d06e : 0x263b28, lit ? 0.9 : 0.65);
      const steps = 14;
      for (let s = 0; s < steps; s += 2) {
        const t0 = s / steps;
        const t1 = Math.min(1, (s + 1) / steps);
        this.pathGfx.beginPath();
        this.pathGfx.moveTo(Phaser.Math.Linear(a.x, b.x, t0), Phaser.Math.Linear(a.y, b.y, t0));
        this.pathGfx.lineTo(Phaser.Math.Linear(a.x, b.x, t1), Phaser.Math.Linear(a.y, b.y, t1));
        this.pathGfx.strokePath();
      }
    }

    // Rebuild courtyard medallion nodes
    this.nodesContainer.removeAll(true);
    const nextUnfinished = COURTYARD_LEVELS.find((l) => !prog.completed[l.id])?.id ?? 1;

    for (const { lvl, x, y } of nodePositions) {
      const done = prog.completed[lvl.id];
      const isNext = lvl.id === nextUnfinished;
      const node = this.add.container(x, y);

      const radius = compact ? 24 : 30;
      const ring = this.add.graphics();
      ring.fillStyle(0x102014, 0.55);
      ring.fillCircle(0, 4, radius + 3);
      ring.fillStyle(done ? 0x2b6e44 : isNext ? 0x3b6e3c : 0x26382b, 0.96);
      ring.fillCircle(0, 0, radius);
      ring.lineStyle(3, done ? 0xf5cb5c : isNext ? 0xa3e685 : 0xc7b285, 1);
      ring.strokeCircle(0, 0, radius);
      node.add(ring);

      // Fountain icon inside medallion (frame 1 = lit water when solved, frame 0 = dry stone)
      const fIcon = this.add.sprite(0, 0, 'fountain_states', done ? 1 : 0)
        .setScale((radius * 1.48) / 256);
      node.add(fIcon);

      // Level number badge in top-right of medallion
      const numBg = this.add.circle(radius * 0.72, -radius * 0.72, compact ? 10 : 12, 0x1c2f20)
        .setStrokeStyle(2, 0xe8c97a);
      const numTxt = this.add.text(radius * 0.72, -radius * 0.72, String(lvl.id), {
        fontFamily: 'Silkscreen, monospace',
        fontSize: compact ? '10px' : '12px',
        color: '#fff9e6',
      }).setOrigin(0.5);
      node.add([numBg, numTxt]);

      // Courtyard name plaque below medallion
      const plaqueW = compact ? 116 : 148;
      const plaqueH = done ? (compact ? 34 : 40) : (compact ? 24 : 28);
      const plaqueY = radius + plaqueH / 2 + 5;
      const plaque = this.add.graphics();
      plaque.fillStyle(0x1b3021, 0.92);
      plaque.fillRoundedRect(-plaqueW / 2, plaqueY - plaqueH / 2, plaqueW, plaqueH, 8);
      plaque.lineStyle(1.5, done ? 0xf2c96b : 0xa9bfa6, 0.9);
      plaque.strokeRoundedRect(-plaqueW / 2, plaqueY - plaqueH / 2, plaqueW, plaqueH, 8);
      node.add(plaque);

      const nameTxt = this.add.text(0, done ? plaqueY - 7 : plaqueY, lvl.name, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '11px' : '13px',
        color: '#faf4e1',
        align: 'center',
      }).setOrigin(0.5);
      node.add(nameTxt);

      if (done) {
        const starStr = '★'.repeat(done.stars) + '☆'.repeat(3 - done.stars);
        const starsTxt = this.add.text(0, plaqueY + 9, starStr, {
          fontFamily: 'VarelaRound, sans-serif',
          fontSize: compact ? '12px' : '14px',
          color: '#f5cb5c',
        }).setOrigin(0.5);
        node.add(starsTxt);
      }

      // Pulse the next recommended courtyard gently
      if (isNext) {
        this.tweens.add({
          targets: node,
          scale: 1.06,
          duration: 850,
          yoyo: true,
          repeat: -1,
          ease: 'Sine.easeInOut',
        });
      }

      const hit = this.add.rectangle(0, 12, Math.max(plaqueW, radius * 2.2), radius * 2 + plaqueH + 14, 0, 0)
        .setInteractive({ useHandCursor: true });
      hit.on('pointerover', () => node.setScale(1.08));
      hit.on('pointerout', () => node.setScale(1.0));
      hit.on('pointerdown', () => {
        if (this._launching) return;
        this._launching = true;
        audioManager.unlockAndStartBgm(this);
        audioManager.playSfx(this, 'ui_click', 0.65);
        this.scene.start('CourtyardScene', { levelId: lvl.id });
      });
      node.add(hit);

      this.nodesContainer.add(node);
    }

    // Top HUD bar (clear of top-left host Play menu on phones)
    this.hudContainer.removeAll(true);
    const completedCount = Object.keys(prog.completed).length;
    const barH = compact ? 48 : 56;
    const barBg = this.add.rectangle(w / 2, barH / 2, w, barH, 0x16291b, 0.9);
    const barLine = this.add.rectangle(w / 2, barH, w, 2, 0xd9b86c, 0.85);
    this.hudContainer.add([barBg, barLine]);

    const titleX = w / 2;
    const header = this.add.text(titleX, barH / 2, 'ROYAL ESTATE MAP', {
      fontFamily: 'Silkscreen, monospace',
      fontSize: compact ? '15px' : '22px',
      color: '#fdf6e3',
      stroke: '#0f1e12',
      strokeThickness: 4,
    }).setOrigin(0.5);
    this.hudContainer.add(header);

    // Back to Title button on right-ish or left (keep >= 56px margin on phone top-left)
    const backX = compact ? 76 : 64;
    const backBtn = this.makeMiniButton(backX, barH / 2, compact ? 74 : 88, 34, 'TITLE', () => {
      audioManager.playSfx(this, 'ui_click');
      this.scene.start('TitleScene');
    });
    this.hudContainer.add(backBtn);

    // Fountains Lit counter on top-right
    const litTxt = this.add.text(
      w - (compact ? 16 : 24),
      barH / 2,
      `Fountains: ${completedCount}/${COURTYARD_LEVELS.length}`,
      {
        fontFamily: 'Silkscreen, monospace',
        fontSize: compact ? '11px' : '14px',
        color: '#f5cb5c',
      }
    ).setOrigin(1, 0.5);
    this.hudContainer.add(litTxt);
  }

  private makeMiniButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    g.fillStyle(0x2c4f36, 1);
    g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
    g.lineStyle(2, 0xd9b86c, 0.95);
    g.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
    const t = this.add.text(0, 0, label, {
      fontFamily: 'Silkscreen, monospace',
      fontSize: '12px',
      color: '#fff9e6',
    }).setOrigin(0.5);
    const hit = this.add.rectangle(0, 0, Math.max(w, 44), Math.max(h, 44), 0, 0)
      .setInteractive({ useHandCursor: true });
    hit.on('pointerdown', onClick);
    c.add([g, t, hit]);
    return c;
  }
}
