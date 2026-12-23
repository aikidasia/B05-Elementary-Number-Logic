import Phaser from 'phaser';
import { audioManager } from '../audio';
import { COURTYARD_LEVELS } from '../levels';
import { getProgress } from '../platform';
import { syncGameState } from '../stateBridge';

interface AmbientVisitor {
  sprite: Phaser.GameObjects.Sprite;
  baseX: number;
  baseY: number;
  ampX: number;
  ampY: number;
  speed: number;
  phase: number;
}

export class TitleScene extends Phaser.Scene {
  private _starting = false;
  private bg!: Phaser.GameObjects.Image;
  private vignette!: Phaser.GameObjects.Rectangle;
  private uiContainer!: Phaser.GameObjects.Container;
  private visitors: AmbientVisitor[] = [];
  private elapsed = 0;

  constructor() {
    super('TitleScene');
  }

  public init(): void {
    this._starting = false;
    this.visitors = [];
    this.elapsed = 0;
  }

  public create(): void {
    syncGameState({
      screen: 'title',
      score: getProgress().totalScore,
      levelId: 1,
      levelName: COURTYARD_LEVELS[0].name,
      placedBeds: 0,
      totalPackets: COURTYARD_LEVELS[0].packets.length,
      filledTiles: 0,
      totalSoilTiles: 24,
      fountainActive: false,
      selectedPacketId: null,
      lastEquation: '',
    });

    this.bg = this.add.image(0, 0, 'title_garden').setOrigin(0.5);
    this.vignette = this.add.rectangle(0, 0, 10, 10, 0x102014, 0.34).setOrigin(0.5);

    // Ambient fluttering butterflies & songbird over the sunlit garden
    const specs = [
      { frame: 0, rx: 0.22, ry: 0.32, ax: 48, ay: 22, speed: 1.3 },
      { frame: 0, rx: 0.78, ry: 0.28, ax: 55, ay: 26, speed: 1.15 },
      { frame: 1, rx: 0.72, ry: 0.72, ax: 62, ay: 24, speed: 0.95 },
      { frame: 0, rx: 0.28, ry: 0.74, ax: 44, ay: 18, speed: 1.45 },
    ];
    for (let i = 0; i < specs.length; i++) {
      const s = specs[i];
      const sp = this.add.sprite(0, 0, 'wildlife_sheet', s.frame).setScale(0.18).setDepth(3);
      this.visitors.push({
        sprite: sp,
        baseX: s.rx,
        baseY: s.ry,
        ampX: s.ax,
        ampY: s.ay,
        speed: s.speed,
        phase: i * 1.7,
      });
    }

    this.uiContainer = this.add.container(0, 0).setDepth(10);
    this.buildTitleUI();

    this.layout(this.scale.width, this.scale.height);
    this.scale.on('resize', this.handleResize, this);

    // Keyboard quick-start
    const onKey = (ev: KeyboardEvent) => {
      if (ev.code === 'Enter' || ev.code === 'Space') {
        this.startNextCourtyard();
      }
    };
    this.input.keyboard?.on('keydown', onKey);

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
      this.input.keyboard?.off('keydown', onKey);
    });
  }

  private buildTitleUI(): void {
    this.uiContainer.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = w < 640 || h < 460;

    // Warm botanical parchment crest backing
    const panelW = Math.min(compact ? w - 32 : 560, w - 28);
    const panelH = compact ? 250 : 300;

    const shadow = this.add.graphics();
    shadow.fillStyle(0x0c180f, 0.55);
    shadow.fillRoundedRect(-panelW / 2 + 6, -panelH / 2 + 8, panelW, panelH, 20);
    this.uiContainer.add(shadow);

    const frame = this.add.graphics();
    frame.fillStyle(0x213a27, 0.92);
    frame.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 20);
    frame.lineStyle(4, 0xd9b86c, 1);
    frame.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 20);
    frame.lineStyle(1.5, 0x8db886, 0.65);
    frame.strokeRoundedRect(-panelW / 2 + 8, -panelH / 2 + 8, panelW - 16, panelH - 16, 14);
    this.uiContainer.add(frame);

    // Gardener emblem beside the title
    const emblem = this.add.image(0, -panelH / 2 + (compact ? 42 : 52), 'gardener')
      .setScale(compact ? 0.22 : 0.27);
    this.uiContainer.add(emblem);

    const titleText = this.add.text(0, compact ? -32 : -36, 'ARRAY ARCHITECT', {
      fontFamily: 'Silkscreen, monospace',
      fontSize: compact ? '26px' : '38px',
      color: '#fdf6e3',
      stroke: '#142618',
      strokeThickness: 6,
      align: 'center',
    }).setOrigin(0.5);
    this.uiContainer.add(titleText);

    const subtitle = this.add.text(0, compact ? 4 : 10, 'Royal Botanical Garden  •  Rows × Columns', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: compact ? '14px' : '17px',
      color: '#e5d4a1',
      align: 'center',
    }).setOrigin(0.5);
    this.uiContainer.add(subtitle);

    // Primary PLAY button (enters next uncompleted courtyard immediately)
    const playBtnY = compact ? 54 : 68;
    const playBtnW = compact ? 200 : 230;
    const playBtnH = compact ? 48 : 54;
    const playBtn = this.createDiegeticButton(0, playBtnY, playBtnW, playBtnH, 'PLAY GARDEN', 0x3b8c4c, 0xf2c96b, () => {
      this.startNextCourtyard();
    });
    this.uiContainer.add(playBtn);

    // Secondary ESTATE MAP button
    const mapBtnY = compact ? 102 : 124;
    const mapBtnW = compact ? 170 : 190;
    const mapBtnH = 38;
    const mapBtn = this.createDiegeticButton(0, mapBtnY, mapBtnW, mapBtnH, 'ESTATE MAP', 0x2d4e38, 0xb8d4b2, () => {
      this.openEstateMap();
    }, compact ? '14px' : '15px');
    this.uiContainer.add(mapBtn);
  }

  private createDiegeticButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    fillColor: number,
    borderColor: number,
    onClick: () => void,
    fontSize = '18px'
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const bg = this.add.graphics();
    const draw = (hovered: boolean) => {
      bg.clear();
      bg.fillStyle(0x0b160d, 0.45);
      bg.fillRoundedRect(-w / 2, -h / 2 + 4, w, h, 12);
      bg.fillStyle(hovered ? Phaser.Display.Color.IntegerToColor(fillColor).brighten(16).color : fillColor, 1);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
      bg.lineStyle(2.5, borderColor, 1);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
    };
    draw(false);

    const txt = this.add.text(0, 0, label, {
      fontFamily: 'Silkscreen, monospace',
      fontSize,
      color: '#fffdf5',
      stroke: '#15291a',
      strokeThickness: 3,
    }).setOrigin(0.5);

    const hit = this.add.rectangle(0, 0, w, h, 0x000000, 0).setInteractive({ useHandCursor: true });
    hit.on('pointerover', () => {
      draw(true);
      c.setScale(1.03);
    });
    hit.on('pointerout', () => {
      draw(false);
      c.setScale(1.0);
    });
    hit.on('pointerdown', () => {
      c.setScale(0.97);
      onClick();
    });

    c.add([bg, txt, hit]);
    return c;
  }

  private startNextCourtyard(): void {
    if (this._starting) return;
    this._starting = true;
    audioManager.unlockAndStartBgm(this);
    audioManager.playSfx(this, 'ui_click', 0.65);

    const prog = getProgress();
    const nextLevel = COURTYARD_LEVELS.find((l) => !prog.completed[l.id]) ?? COURTYARD_LEVELS[0];
    this.scene.start('CourtyardScene', { levelId: nextLevel.id });
  }

  private openEstateMap(): void {
    if (this._starting) return;
    this._starting = true;
    audioManager.unlockAndStartBgm(this);
    audioManager.playSfx(this, 'ui_click', 0.65);
    this.scene.start('EstateMapScene');
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    if (!this.scene.isActive('TitleScene')) return;
    this.buildTitleUI();
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(w: number, h: number): void {
    const scale = Math.max(w / 2048, h / 1024);
    this.bg.setPosition(w / 2, h / 2).setScale(scale);
    this.vignette.setPosition(w / 2, h / 2).setSize(w, h);
    this.uiContainer.setPosition(w / 2, h / 2);
  }

  public update(_time: number, delta: number): void {
    this.elapsed += delta / 1000;
    const w = this.scale.width;
    const h = this.scale.height;
    for (const v of this.visitors) {
      const t = this.elapsed * v.speed + v.phase;
      const nx = w * v.baseX + Math.cos(t) * v.ampX;
      const ny = h * v.baseY + Math.sin(t * 1.4) * v.ampY;
      const dx = -Math.sin(t) * v.ampX * v.speed;
      const dy = Math.cos(t * 1.4) * v.ampY * v.speed * 1.4;
      v.sprite.setPosition(nx, ny);
      v.sprite.setRotation(Math.atan2(dy, dx) + Math.PI / 2);
      const wingFlutter = 0.16 + Math.abs(Math.sin(this.elapsed * 9 + v.phase)) * 0.04;
      v.sprite.setScale(wingFlutter, 0.18);
    }
  }
}
