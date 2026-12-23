import Phaser from 'phaser';
import { audioManager } from '../audio';
import { COURTYARD_LEVELS, countSoilTiles, getFactorPairs, getLevelById } from '../levels';
import { getProgress, recordLevelCompletion } from '../platform';
import { syncGameState } from '../stateBridge';
import { FLOWER_STYLES, type CourtyardLevel, type PlacedBed, type SeedPacketDef } from '../types';

interface DragSelection {
  anchorRow: number;
  anchorCol: number;
  endRow: number;
  endCol: number;
  r0: number;
  c0: number;
  rows: number;
  cols: number;
  area: number;
  blocked: boolean;
  exactMatch: boolean;
}

interface WildlifeVisitor {
  sprite: Phaser.GameObjects.Sprite;
  targetX: number;
  targetY: number;
  orbitR: number;
  angle: number;
  speed: number;
  isLadybug: boolean;
}

export class CourtyardScene extends Phaser.Scene {
  private level!: CourtyardLevel;
  private gridRows = 0;
  private gridCols = 0;
  private totalSoilTiles = 0;

  private tileSize = 48;
  private gridOriginX = 0;
  private gridOriginY = 0;

  private placedBeds: PlacedBed[] = [];
  private selectedPacketId: string | null = null;
  private preferVertical = false;
  private rotationsUsed = 0;
  private elapsedSec = 0;
  private solved = false;
  private fountainActive = false;
  private lastEquation = '';

  // Dragging state
  private isDragging = false;
  private dragStartBed: PlacedBed | null = null;
  private dragSel: DragSelection | null = null;
  private lastTickCellKey = '';

  // Display objects
  private bgTile!: Phaser.GameObjects.TileSprite;
  private boardContainer!: Phaser.GameObjects.Container;
  private flowersContainer!: Phaser.GameObjects.Container;
  private dragGfx!: Phaser.GameObjects.Graphics;
  private dragPill!: Phaser.GameObjects.Container;
  private dragPillBg!: Phaser.GameObjects.Graphics;
  private dragPillTxt!: Phaser.GameObjects.Text;
  private gardener!: Phaser.GameObjects.Image;
  private fountainSprite!: Phaser.GameObjects.Sprite;
  private fountainWorldPos = { x: 0, y: 0 };

  private topHud!: Phaser.GameObjects.Container;
  private trayHud!: Phaser.GameObjects.Container;
  private toastContainer!: Phaser.GameObjects.Container;
  private toastBg!: Phaser.GameObjects.Graphics;
  private toastTxt!: Phaser.GameObjects.Text;
  private toastTimer = 0;

  private commuteBadge!: Phaser.GameObjects.Container;
  private commuteBg!: Phaser.GameObjects.Graphics;
  private commuteTxt!: Phaser.GameObjects.Text;
  private commuteTimer = 0;

  private victoryContainer: Phaser.GameObjects.Container | null = null;
  private wildlife: WildlifeVisitor[] = [];
  private timerTextRef: Phaser.GameObjects.Text | null = null;
  private soilTextRef: Phaser.GameObjects.Text | null = null;
  private gardenerTarget = { x: 0, y: 0 };
  private flowerSpritesByBed = new Map<string, Phaser.GameObjects.Sprite[]>();

  constructor() {
    super('CourtyardScene');
  }

  public init(data?: { levelId?: number }): void {
    const id = data?.levelId ?? 1;
    this.level = getLevelById(id);
    this.gridRows = this.level.grid.length;
    this.gridCols = this.level.grid[0].length;
    this.totalSoilTiles = countSoilTiles(this.level);

    this.placedBeds = [];
    this.selectedPacketId = this.level.packets[0]?.id ?? null;
    this.preferVertical = false;
    this.rotationsUsed = 0;
    this.elapsedSec = 0;
    this.solved = false;
    this.fountainActive = false;
    this.lastEquation = '';
    this.isDragging = false;
    this.dragStartBed = null;
    this.dragSel = null;
    this.lastTickCellKey = '';
    this.toastTimer = 0;
    this.commuteTimer = 0;
    this.victoryContainer = null;
    this.wildlife = [];
    this.timerTextRef = null;
    this.soilTextRef = null;
    this.flowerSpritesByBed.clear();
  }

  public create(): void {
    const { width, height } = this.scale;

    // Seamless cobblestone background
    this.bgTile = this.add.tileSprite(width / 2, height / 2, width, height, 'courtyard_stone')
      .setTileScale(0.35, 0.35)
      .setDepth(0);

    // Subtle warm sunlit wash over stone so the courtyard grid pops cleanly
    this.boardContainer = this.add.container(0, 0).setDepth(2);
    this.flowersContainer = this.add.container(0, 0).setDepth(5);
    this.dragGfx = this.add.graphics().setDepth(12);

    // Gardener character
    this.gardener = this.add.image(0, 0, 'gardener').setDepth(11);

    // Floating live equation pill during drag
    this.dragPill = this.add.container(0, 0).setDepth(16).setVisible(false);
    this.dragPillBg = this.add.graphics();
    this.dragPillTxt = this.add.text(0, 0, '', {
      fontFamily: 'Silkscreen, monospace',
      fontSize: '15px',
      color: '#fffef5',
      stroke: '#112114',
      strokeThickness: 3,
    }).setOrigin(0.5);
    this.dragPill.add([this.dragPillBg, this.dragPillTxt]);

    // Commutativity pop-up badge
    this.commuteBadge = this.add.container(0, 0).setDepth(22).setVisible(false);
    this.commuteBg = this.add.graphics();
    this.commuteTxt = this.add.text(0, 0, '', {
      fontFamily: 'Silkscreen, monospace',
      fontSize: '15px',
      color: '#fff8d6',
      stroke: '#332208',
      strokeThickness: 3,
    }).setOrigin(0.5);
    this.commuteBadge.add([this.commuteBg, this.commuteTxt]);

    // Gentle hint / feedback toast
    this.toastContainer = this.add.container(0, 0).setDepth(21).setVisible(false);
    this.toastBg = this.add.graphics();
    this.toastTxt = this.add.text(0, 0, '', {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: '14px',
      color: '#fff9e6',
      align: 'center',
    }).setOrigin(0.5);
    this.toastContainer.add([this.toastBg, this.toastTxt]);

    this.topHud = this.add.container(0, 0).setDepth(18);
    this.trayHud = this.add.container(0, 0).setDepth(18);

    // Disable browser right-click menu on canvas so right-click uproots smoothly
    this.input.mouse?.disableContextMenu();

    // Pointer listeners for grid drag-and-plant
    this.input.on('pointerdown', this.onPointerDown, this);
    this.input.on('pointermove', this.onPointerMove, this);
    this.input.on('pointerup', this.onPointerUp, this);

    // Keyboard shortcuts: R / Space = Rotate 90°, Z = Undo, Escape = Estate Map
    const onKeyDown = (ev: KeyboardEvent) => {
      if (this.solved) {
        if (ev.code === 'Enter' || ev.code === 'Space') {
          this.goToNextLevel();
        }
        return;
      }
      if (ev.code === 'KeyR' || ev.code === 'Space') {
        ev.preventDefault();
        this.handleRotateAction();
      } else if (ev.code === 'KeyZ') {
        this.undoLastBed();
      } else if (ev.code === 'Escape') {
        this.scene.start('EstateMapScene');
      } else if (ev.key >= '1' && ev.key <= '6') {
        const idx = Number(ev.key) - 1;
        const pkt = this.level.packets[idx];
        if (pkt && !this.isPacketPlaced(pkt.id)) {
          this.selectedPacketId = pkt.id;
          audioManager.playSfx(this, 'ui_click', 0.5);
          this.rebuildTrayHud();
          this.syncState();
        }
      }
    };
    this.input.keyboard?.on('keydown', onKeyDown);

    this.layout(width, height);
    this.scale.on('resize', this.handleResize, this);

    this.showToast(this.level.tip, 4.8);
    this.syncState();

    this.events.once('shutdown', () => {
      this.scale.off('resize', this.handleResize, this);
      this.input.off('pointerdown', this.onPointerDown, this);
      this.input.off('pointermove', this.onPointerMove, this);
      this.input.off('pointerup', this.onPointerUp, this);
      this.input.keyboard?.off('keydown', onKeyDown);
    });
  }

  private handleResize(gameSize: Phaser.Structs.Size): void {
    if (!this.scene.isActive('CourtyardScene')) return;
    this.layout(gameSize.width, gameSize.height);
  }

  private layout(w: number, h: number): void {
    const compact = w < 720 || h < 480;
    const topBarH = compact ? 46 : 56;
    const trayH = compact ? 82 : 96;

    this.bgTile.setPosition(w / 2, h / 2).setSize(w, h);

    // Compute optimal square tileSize with comfortable breathing room
    const extraTopRows = this.level.externalFountain ? 1.35 : 0.45;
    const availW = Math.max(180, w - (compact ? 42 : 96));
    const availH = Math.max(150, h - topBarH - trayH - (compact ? 38 : 60));

    const maxTileW = availW / (this.gridCols + 0.8);
    const maxTileH = availH / (this.gridRows + extraTopRows + 0.45);
    this.tileSize = Math.max(22, Math.min(compact ? 56 : 70, Math.floor(Math.min(maxTileW, maxTileH))));

    const gridW = this.gridCols * this.tileSize;
    const gridH = this.gridRows * this.tileSize;
    const extraTopPx = this.level.externalFountain ? this.tileSize * 0.95 : 0;

    this.gridOriginX = Math.round((w - gridW) / 2);
    this.gridOriginY = Math.round(topBarH + (h - topBarH - trayH - gridH + extraTopPx) / 2);

    this.rebuildBoard();
    this.rebuildFlowers();
    this.rebuildTopHud(w, topBarH, compact);
    this.rebuildTrayHud();

    // Place gardener neatly at bottom-left of courtyard perimeter
    const gScale = (this.tileSize * 0.96) / 256;
    this.gardener.setScale(gScale);
    if (this.gardenerTarget.x === 0 && this.gardenerTarget.y === 0) {
      this.gardenerTarget.x = Math.max(28, this.gridOriginX - this.tileSize * 0.55);
      this.gardenerTarget.y = this.gridOriginY + gridH - this.tileSize * 0.4;
      this.gardener.setPosition(this.gardenerTarget.x, this.gardenerTarget.y);
    }

    // Position toast & commutativity badge cleanly under top bar
    this.toastContainer.setPosition(w / 2, topBarH + (compact ? 20 : 24));
    this.commuteBadge.setPosition(w / 2, topBarH + (compact ? 24 : 30));

    if (this.victoryContainer) {
      this.victoryContainer.setPosition(w / 2, h / 2);
    }
    this.syncState();
  }

  private rebuildBoard(): void {
    this.boardContainer.removeAll(true);
    const ts = this.tileSize;
    const gridW = this.gridCols * ts;
    const gridH = this.gridRows * ts;
    const pad = Math.max(10, Math.round(ts * 0.28));
    const topWallExtra = this.level.externalFountain ? Math.round(ts * 1.05) : 0;

    // Courtyard stone outer shadow & mossy limestone wall border
    const wallGfx = this.add.graphics();
    wallGfx.fillStyle(0x0d1a10, 0.42);
    wallGfx.fillRoundedRect(
      this.gridOriginX - pad + 5,
      this.gridOriginY - pad - topWallExtra + 6,
      gridW + pad * 2,
      gridH + pad * 2 + topWallExtra,
      14
    );
    wallGfx.fillStyle(0x526b48, 0.96);
    wallGfx.fillRoundedRect(
      this.gridOriginX - pad,
      this.gridOriginY - pad - topWallExtra,
      gridW + pad * 2,
      gridH + pad * 2 + topWallExtra,
      14
    );
    wallGfx.lineStyle(3, 0xd8c398, 0.95);
    wallGfx.strokeRoundedRect(
      this.gridOriginX - pad,
      this.gridOriginY - pad - topWallExtra,
      gridW + pad * 2,
      gridH + pad * 2 + topWallExtra,
      14
    );
    // Recessed inner soil basin frame
    wallGfx.fillStyle(0x3a2a1d, 1);
    wallGfx.fillRect(this.gridOriginX - 3, this.gridOriginY - 3, gridW + 6, gridH + 6);
    this.boardContainer.add(wallGfx);

    // Subtle column & row ruler numbers so students can count rows × columns effortlessly
    const rulerFontSize = ts < 34 ? '10px' : '12px';
    for (let c = 0; c < this.gridCols; c++) {
      const cx = this.gridOriginX + c * ts + ts / 2;
      const cy = this.gridOriginY - Math.max(9, pad * 0.55);
      const lbl = this.add.text(cx, cy, String(c + 1), {
        fontFamily: 'Silkscreen, monospace',
        fontSize: rulerFontSize,
        color: '#f2e8cc',
        stroke: '#1e2e1d',
        strokeThickness: 2,
      }).setOrigin(0.5);
      this.boardContainer.add(lbl);
    }
    for (let r = 0; r < this.gridRows; r++) {
      const rx = this.gridOriginX - Math.max(9, pad * 0.55);
      const ry = this.gridOriginY + r * ts + ts / 2;
      const lbl = this.add.text(rx, ry, String(r + 1), {
        fontFamily: 'Silkscreen, monospace',
        fontSize: rulerFontSize,
        color: '#f2e8cc',
        stroke: '#1e2e1d',
        strokeThickness: 2,
      }).setOrigin(0.5);
      this.boardContainer.add(lbl);
    }

    // Draw grid cells
    const soilScale = ts / 246;
    const obsScale = ts / 252;
    let foundInternalFountain = false;

    for (let r = 0; r < this.gridRows; r++) {
      for (let c = 0; c < this.gridCols; c++) {
        const ch = this.level.grid[r][c];
        const cx = this.gridOriginX + c * ts + ts / 2;
        const cy = this.gridOriginY + r * ts + ts / 2;

        if (ch === '.') {
          const soil = this.add.image(cx, cy, 'soil_tile').setScale(soilScale);
          this.boardContainer.add(soil);
        } else {
          // Stone plaza backing tile under obstacles/fountain
          const stoneBack = this.add.rectangle(cx, cy, ts - 1, ts - 1, 0xd8c8a5, 1)
            .setStrokeStyle(1, 0x9c8b68, 0.85);
          this.boardContainer.add(stoneBack);

          if (ch === 'H') {
            const hedge = this.add.sprite(cx, cy, 'obstacles_sheet', 1).setScale(obsScale);
            this.boardContainer.add(hedge);
          } else if (ch === 'P') {
            const pillar = this.add.sprite(cx, cy, 'obstacles_sheet', 0).setScale(obsScale * 0.96);
            this.boardContainer.add(pillar);
          } else if (ch === 'U') {
            const urn = this.add.sprite(cx, cy, 'obstacles_sheet', 2).setScale(obsScale * 0.96);
            this.boardContainer.add(urn);
          } else if (ch === 'F') {
            foundInternalFountain = true;
            this.fountainWorldPos = { x: cx, y: cy };
            this.fountainSprite = this.add.sprite(cx, cy, 'fountain_states', this.fountainActive ? 1 : 0)
              .setScale((ts * 1.12) / 248);
            this.boardContainer.add(this.fountainSprite);
          }
        }
      }
    }

    if (!foundInternalFountain) {
      const fx = this.gridOriginX + gridW / 2;
      const fy = this.gridOriginY - topWallExtra * 0.56 - 2;
      this.fountainWorldPos = { x: fx, y: fy };
      this.fountainSprite = this.add.sprite(fx, fy, 'fountain_states', this.fountainActive ? 1 : 0)
        .setScale((ts * 1.05) / 248);
      this.boardContainer.add(this.fountainSprite);
    }
  }

  private rebuildFlowers(): void {
    this.flowersContainer.removeAll(true);
    this.flowerSpritesByBed.clear();
    const ts = this.tileSize;
    const flowerScale = (ts * 0.98) / 241;

    for (const bed of this.placedBeds) {
      const style = FLOWER_STYLES[bed.flower];
      const sprites: Phaser.GameObjects.Sprite[] = [];

      // Crisp garden border around the rectangular array
      const bx = this.gridOriginX + bed.col * ts;
      const by = this.gridOriginY + bed.row * ts;
      const bw = bed.cols * ts;
      const bh = bed.rows * ts;

      for (let dr = 0; dr < bed.rows; dr++) {
        for (let dc = 0; dc < bed.cols; dc++) {
          const cx = bx + dc * ts + ts / 2;
          const cy = by + dr * ts + ts / 2;
          const sp = this.add.sprite(cx, cy, 'flowers_sheet', style.frame).setScale(flowerScale);
          this.flowersContainer.add(sp);
          sprites.push(sp);
        }
      }

      // Clean perimeter outline + subtle R × C array tag in center of bed
      const outline = this.add.graphics();
      outline.lineStyle(2.5, style.color, 0.95);
      outline.strokeRoundedRect(bx + 2, by + 2, bw - 4, bh - 4, 5);
      this.flowersContainer.add(outline);

      const badgeW = Math.min(bw - 6, ts < 34 ? 46 : 64);
      const badgeH = ts < 34 ? 18 : 22;
      const pill = this.add.graphics();
      pill.fillStyle(0x162619, 0.84);
      pill.fillRoundedRect(bx + bw / 2 - badgeW / 2, by + bh / 2 - badgeH / 2, badgeW, badgeH, 6);
      pill.lineStyle(1.5, style.color, 0.95);
      pill.strokeRoundedRect(bx + bw / 2 - badgeW / 2, by + bh / 2 - badgeH / 2, badgeW, badgeH, 6);
      const eq = this.add.text(bx + bw / 2, by + bh / 2, `${bed.rows}×${bed.cols}`, {
        fontFamily: 'Silkscreen, monospace',
        fontSize: ts < 34 ? '10px' : '12px',
        color: '#fffef5',
      }).setOrigin(0.5);
      this.flowersContainer.add([pill, eq]);

      this.flowerSpritesByBed.set(bed.packetId, sprites);
    }
  }

  private rebuildTopHud(w: number, barH: number, compact: boolean): void {
    this.topHud.removeAll(true);

    const barBg = this.add.rectangle(w / 2, barH / 2, w, barH, 0x16291b, 0.93);
    const barLine = this.add.rectangle(w / 2, barH, w, 2, 0xd9b86c, 0.85);
    this.topHud.add([barBg, barLine]);

    // Keep left edge clear of phone host menu (54px on compact)
    const mapBtnX = compact ? 74 : 58;
    const mapBtn = this.makeHudButton(mapBtnX, barH / 2, compact ? 64 : 82, 34, 'MAP', 0x2c4f36, () => {
      audioManager.playSfx(this, 'ui_click');
      this.scene.start('EstateMapScene');
    });
    this.topHud.add(mapBtn);

    // Courtyard title
    const titleX = compact ? w * 0.44 : w / 2;
    const titleStr = compact ? `${this.level.id}. ${this.level.name}` : `Courtyard ${this.level.id}: ${this.level.name}`;
    const titleTxt = this.add.text(titleX, barH / 2, titleStr, {
      fontFamily: 'Silkscreen, monospace',
      fontSize: compact ? '13px' : '18px',
      color: '#fdf6e3',
      stroke: '#0d1c10',
      strokeThickness: 3,
    }).setOrigin(0.5);
    this.topHud.add(titleTxt);

    // Right stats: Soil filled + Timer + Mute
    const muteBtn = this.makeHudButton(
      w - (compact ? 26 : 34),
      barH / 2,
      36,
      34,
      audioManager.isMuted() ? '✕' : '♪',
      0x2c4f36,
      () => {
        audioManager.toggleMute(this);
        this.rebuildTopHud(this.scale.width, barH, compact);
      }
    );
    this.topHud.add(muteBtn);

    const filled = this.getFilledTileCount();
    this.soilTextRef = this.add.text(w - (compact ? 54 : 66), barH / 2 - (compact ? 8 : 0), `Soil ${filled}/${this.totalSoilTiles}`, {
      fontFamily: 'Silkscreen, monospace',
      fontSize: compact ? '10px' : '13px',
      color: filled === this.totalSoilTiles ? '#8bf28b' : '#f5cb5c',
    }).setOrigin(1, 0.5);
    this.topHud.add(this.soilTextRef);

    const rem = Math.max(0, Math.ceil(this.level.parSeconds - this.elapsedSec));
    this.timerTextRef = this.add.text(
      w - (compact ? 54 : 185),
      barH / 2 + (compact ? 9 : 0),
      `Bonus ${rem}s`,
      {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '11px' : '14px',
        color: '#cde3c8',
      }
    ).setOrigin(1, 0.5);
    this.topHud.add(this.timerTextRef);
  }

  private rebuildTrayHud(): void {
    this.trayHud.removeAll(true);
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = w < 720 || h < 480;
    const trayH = compact ? 82 : 96;
    const trayY = h - trayH / 2;

    const bg = this.add.rectangle(w / 2, trayY, w, trayH, 0x16291b, 0.94);
    const line = this.add.rectangle(w / 2, h - trayH, w, 2, 0xd9b86c, 0.85);
    this.trayHud.add([bg, line]);

    // Right-side action buttons: ROTATE (90°), UNDO, RESET
    const btnW = compact ? 64 : 84;
    const btnH = compact ? 44 : 48;
    const btnGap = compact ? 6 : 10;
    const rightMargin = compact ? 12 : 20;
    const actionsTotalW = btnW * 3 + btnGap * 2 + rightMargin;

    const resetX = w - rightMargin - btnW / 2;
    const undoX = resetX - btnW - btnGap;
    const rotX = undoX - btnW - btnGap;

    const rotBtn = this.makeHudButton(rotX, trayY, btnW, btnH, compact ? 'ROT 90°' : 'ROTATE', 0x3b6e8c, () => {
      this.handleRotateAction();
    });
    const undoBtn = this.makeHudButton(undoX, trayY, btnW, btnH, 'UNDO', 0x6e5232, () => {
      this.undoLastBed();
    });
    const resetBtn = this.makeHudButton(resetX, trayY, btnW, btnH, 'RESET', 0x6e3232, () => {
      this.resetCourtyard();
    });
    this.trayHud.add([rotBtn, undoBtn, resetBtn]);

    // Left/center Seed Packet tray
    const packets = this.level.packets;
    const leftMargin = compact ? 10 : 20;
    const availW = Math.max(180, w - actionsTotalW - leftMargin - 12);
    const cardGap = compact ? 6 : 10;
    const cardW = Math.min(compact ? 98 : 124, Math.floor((availW - cardGap * (packets.length - 1)) / packets.length));
    const cardH = compact ? 64 : 74;
    const totalCardsW = cardW * packets.length + cardGap * (packets.length - 1);
    const startX = leftMargin + Math.max(0, (availW - totalCardsW) / 2) + cardW / 2;

    for (let i = 0; i < packets.length; i++) {
      const pkt = packets[i];
      const placed = this.isPacketPlaced(pkt.id);
      const selected = !placed && this.selectedPacketId === pkt.id;
      const style = FLOWER_STYLES[pkt.flower];
      const cx = startX + i * (cardW + cardGap);
      const cy = trayY + (selected ? -4 : 0);

      const card = this.add.container(cx, cy);
      const cardGfx = this.add.graphics();
      cardGfx.fillStyle(placed ? 0x1e2c21 : selected ? 0x355c3c : 0x253e2b, placed ? 0.65 : 0.98);
      cardGfx.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
      cardGfx.lineStyle(selected ? 3 : 1.5, placed ? 0x5c735f : selected ? 0xf7d168 : style.color, 1);
      cardGfx.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
      card.add(cardGfx);

      // Flower sprite icon
      const iconScale = (compact ? 26 : 32) / 241;
      const icon = this.add.sprite(-cardW / 2 + (compact ? 18 : 24), 0, 'flowers_sheet', style.frame)
        .setScale(iconScale)
        .setAlpha(placed ? 0.35 : 1);
      card.add(icon);

      // Seed count
      const txtX = compact ? 10 : 14;
      const seedLbl = this.add.text(txtX, placed ? -8 : pkt.hint ? -10 : -4, `${pkt.seeds}`, {
        fontFamily: 'Silkscreen, monospace',
        fontSize: compact ? '15px' : '18px',
        color: placed ? '#7f9982' : '#fffdf5',
      }).setOrigin(0.5);
      card.add(seedLbl);

      const subStr = placed ? 'DONE ✓' : pkt.hint ? pkt.hint : 'SEEDS';
      const subLbl = this.add.text(txtX, placed ? 12 : pkt.hint ? 12 : 14, subStr, {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '10px' : '12px',
        color: placed ? '#86c48a' : '#e5d4a1',
      }).setOrigin(0.5);
      card.add(subLbl);

      const hit = this.add.rectangle(0, 0, Math.max(cardW, 44), Math.max(cardH, 44), 0, 0)
        .setInteractive({ useHandCursor: true });
      hit.on('pointerdown', () => {
        audioManager.unlockAndStartBgm(this);
        if (this.solved) return;
        if (placed) {
          // Tapping an already-placed packet uproots it so it can be re-planted!
          this.uprootBedByPacketId(pkt.id);
        } else {
          this.selectedPacketId = pkt.id;
          audioManager.playSfx(this, 'ui_click', 0.55);
          this.rebuildTrayHud();
          this.syncState();
        }
      });
      card.add(hit);
      this.trayHud.add(card);
    }
  }

  private makeHudButton(
    x: number,
    y: number,
    w: number,
    h: number,
    label: string,
    fillColor: number,
    onClick: () => void
  ): Phaser.GameObjects.Container {
    const c = this.add.container(x, y);
    const g = this.add.graphics();
    const draw = (over: boolean) => {
      g.clear();
      g.fillStyle(over ? Phaser.Display.Color.IntegerToColor(fillColor).brighten(16).color : fillColor, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 9);
      g.lineStyle(2, 0xd9b86c, 0.95);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 9);
    };
    draw(false);

    const t = this.add.text(0, 0, label, {
      fontFamily: 'Silkscreen, monospace',
      fontSize: w < 70 ? '10px' : '12px',
      color: '#fffef5',
    }).setOrigin(0.5);

    const hit = this.add.rectangle(0, 0, Math.max(w, 44), Math.max(h, 44), 0, 0)
      .setInteractive({ useHandCursor: true });
    hit.on('pointerover', () => draw(true));
    hit.on('pointerout', () => draw(false));
    hit.on('pointerdown', () => {
      audioManager.unlockAndStartBgm(this);
      onClick();
    });
    c.add([g, t, hit]);
    return c;
  }

  private worldToGrid(x: number, y: number): { row: number; col: number } | null {
    const col = Math.floor((x - this.gridOriginX) / this.tileSize);
    const row = Math.floor((y - this.gridOriginY) / this.tileSize);
    if (row < 0 || row >= this.gridRows || col < 0 || col >= this.gridCols) {
      return null;
    }
    return { row, col };
  }

  private worldToClampedGrid(x: number, y: number): { row: number; col: number } {
    const col = Phaser.Math.Clamp(Math.floor((x - this.gridOriginX) / this.tileSize), 0, this.gridCols - 1);
    const row = Phaser.Math.Clamp(Math.floor((y - this.gridOriginY) / this.tileSize), 0, this.gridRows - 1);
    return { row, col };
  }

  private getBedAt(row: number, col: number): PlacedBed | null {
    for (const b of this.placedBeds) {
      if (row >= b.row && row < b.row + b.rows && col >= b.col && col < b.col + b.cols) {
        return b;
      }
    }
    return null;
  }

  private isPacketPlaced(packetId: string): boolean {
    return this.placedBeds.some((b) => b.packetId === packetId);
  }

  private getSelectedPacket(): SeedPacketDef | null {
    if (!this.selectedPacketId) return null;
    const pkt = this.level.packets.find((p) => p.id === this.selectedPacketId);
    if (!pkt || this.isPacketPlaced(pkt.id)) return null;
    return pkt;
  }

  private autoSelectNextPacket(): void {
    const next = this.level.packets.find((p) => !this.isPacketPlaced(p.id));
    this.selectedPacketId = next ? next.id : null;
  }

  private getFilledTileCount(): number {
    let sum = 0;
    for (const b of this.placedBeds) sum += b.seeds;
    return sum;
  }

  private onPointerDown(pointer: Phaser.Input.Pointer): void {
    audioManager.unlockAndStartBgm(this);
    if (this.solved) return;

    const cell = this.worldToGrid(pointer.x, pointer.y);
    if (!cell) return;

    const existing = this.getBedAt(cell.row, cell.col);
    if (existing) {
      if (pointer.rightButtonDown()) {
        this.uprootBedByPacketId(existing.packetId);
        return;
      }
      // Remember bed so a quick click uproots it cleanly
      this.dragStartBed = existing;
      return;
    }

    if (this.level.grid[cell.row][cell.col] !== '.') {
      audioManager.playSfx(this, 'error_thud', 0.4);
      this.showToast('Stone obstacle! Plant only on open brown soil.', 2.2);
      return;
    }

    if (!this.getSelectedPacket()) {
      this.autoSelectNextPacket();
      if (!this.getSelectedPacket()) return;
    }

    this.isDragging = true;
    this.dragStartBed = null;
    this.lastTickCellKey = `${cell.row},${cell.col}`;
    this.updateDragSelection(cell.row, cell.col, cell.row, cell.col);
    audioManager.playSfx(this, 'trowel_tick', 0.5);
  }

  private onPointerMove(pointer: Phaser.Input.Pointer): void {
    if (!this.isDragging || !this.dragSel || this.solved) return;
    const cell = this.worldToClampedGrid(pointer.x, pointer.y);
    const key = `${cell.row},${cell.col}`;
    if (key !== this.lastTickCellKey) {
      this.lastTickCellKey = key;
      this.updateDragSelection(this.dragSel.anchorRow, this.dragSel.anchorCol, cell.row, cell.col);
      audioManager.playSfx(this, 'trowel_tick', 0.35, Phaser.Math.Between(-80, 120));
    }
  }

  private onPointerUp(pointer: Phaser.Input.Pointer): void {
    if (this.solved) return;

    if (this.dragStartBed) {
      const cell = this.worldToGrid(pointer.x, pointer.y);
      if (cell && this.getBedAt(cell.row, cell.col)?.packetId === this.dragStartBed.packetId) {
        this.uprootBedByPacketId(this.dragStartBed.packetId);
      }
      this.dragStartBed = null;
      return;
    }

    if (!this.isDragging || !this.dragSel) return;
    const sel = this.dragSel;
    this.isDragging = false;
    this.dragSel = null;
    this.dragGfx.clear();
    this.dragPill.setVisible(false);

    const pkt = this.getSelectedPacket();
    if (!pkt) return;

    if (sel.blocked) {
      audioManager.playSfx(this, 'error_thud', 0.55);
      this.showToast('Blocked by obstacle or another bed! Try rotating (R).', 2.6);
      return;
    }

    if (!sel.exactMatch) {
      audioManager.playSfx(this, 'error_thud', 0.5);
      this.showToast(`${sel.rows} × ${sel.cols} = ${sel.area}, but this packet has ${pkt.seeds} seeds!`, 2.8);
      return;
    }

    // Valid exact rectangular array — plant it!
    this.plantBed({
      packetId: pkt.id,
      flower: pkt.flower,
      row: sel.r0,
      col: sel.c0,
      rows: sel.rows,
      cols: sel.cols,
      seeds: pkt.seeds,
    });
  }

  private updateDragSelection(anchorRow: number, anchorCol: number, endRow: number, endCol: number): void {
    const r0 = Math.min(anchorRow, endRow);
    const c0 = Math.min(anchorCol, endCol);
    const rows = Math.abs(endRow - anchorRow) + 1;
    const cols = Math.abs(endCol - anchorCol) + 1;
    const area = rows * cols;

    const pkt = this.getSelectedPacket();
    const blocked = !this.isRectClear(r0, c0, rows, cols);
    const exactMatch = Boolean(pkt && !blocked && area === pkt.seeds);

    this.dragSel = { anchorRow, anchorCol, endRow, endCol, r0, c0, rows, cols, area, blocked, exactMatch };
    this.lastEquation = `${rows} × ${cols} = ${area}`;

    // Move gardener toward active chalk corner
    this.gardenerTarget.x = this.gridOriginX + (c0 + cols) * this.tileSize + this.tileSize * 0.25;
    this.gardenerTarget.y = this.gridOriginY + (r0 + rows / 2) * this.tileSize;

    this.renderDragOverlay();
    this.syncState();
  }

  private isRectClear(r0: number, c0: number, rows: number, cols: number, ignorePacketId?: string): boolean {
    if (r0 < 0 || c0 < 0 || r0 + rows > this.gridRows || c0 + cols > this.gridCols) {
      return false;
    }
    for (let r = r0; r < r0 + rows; r++) {
      for (let c = c0; c < c0 + cols; c++) {
        if (this.level.grid[r][c] !== '.') return false;
        const b = this.getBedAt(r, c);
        if (b && b.packetId !== ignorePacketId) return false;
      }
    }
    return true;
  }

  private renderDragOverlay(): void {
    this.dragGfx.clear();
    if (!this.dragSel) {
      this.dragPill.setVisible(false);
      return;
    }

    const sel = this.dragSel;
    const pkt = this.getSelectedPacket();
    const ts = this.tileSize;
    const x = this.gridOriginX + sel.c0 * ts;
    const y = this.gridOriginY + sel.r0 * ts;
    const w = sel.cols * ts;
    const h = sel.rows * ts;

    const fillColor = sel.blocked
      ? 0xe05252
      : sel.exactMatch
        ? 0x4cd964
        : pkt
          ? FLOWER_STYLES[pkt.flower].color
          : 0xf5d06e;

    this.dragGfx.fillStyle(fillColor, sel.exactMatch ? 0.42 : 0.28);
    this.dragGfx.fillRect(x + 2, y + 2, w - 4, h - 4);

    // Crisp dashed chalk line border
    const lineColor = sel.blocked ? 0xff9e9e : sel.exactMatch ? 0xd4ffda : 0xfffdf2;
    this.dragGfx.lineStyle(3, lineColor, 0.96);
    this.drawDashedRect(this.dragGfx, x + 2, y + 2, w - 4, h - 4, 8, 5);

    // Wooden chalk stakes at all 4 corners
    this.dragGfx.fillStyle(0xfff7dc, 1);
    const corners = [
      [x + 2, y + 2],
      [x + w - 2, y + 2],
      [x + 2, y + h - 2],
      [x + w - 2, y + h - 2],
    ];
    for (const [cx, cy] of corners) {
      this.dragGfx.fillCircle(cx, cy, 4);
    }

    // Floating live equation pill above the dragged rectangle
    let label = `${sel.rows} × ${sel.cols} = ${sel.area}`;
    if (sel.blocked) {
      label = `${sel.rows} × ${sel.cols}  BLOCKED`;
    } else if (sel.exactMatch) {
      label = `${sel.rows} × ${sel.cols} = ${sel.area} ✓`;
    } else if (pkt) {
      label = `${sel.rows} × ${sel.cols} = ${sel.area} / ${pkt.seeds}`;
    }

    this.dragPillTxt.setText(label);
    const pillW = this.dragPillTxt.width + 24;
    const pillH = 30;
    this.dragPillBg.clear();
    this.dragPillBg.fillStyle(sel.blocked ? 0x5c1f1f : sel.exactMatch ? 0x1e5c2e : 0x1b2e1f, 0.94);
    this.dragPillBg.fillRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, 9);
    this.dragPillBg.lineStyle(2, sel.blocked ? 0xff8585 : sel.exactMatch ? 0x8bf28b : 0xf2c96b, 1);
    this.dragPillBg.strokeRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, 9);

    const pillX = Phaser.Math.Clamp(x + w / 2, pillW / 2 + 10, this.scale.width - pillW / 2 - 10);
    const pillY = Math.max(66, y - 22);
    this.dragPill.setPosition(pillX, pillY).setVisible(true);
  }

  private drawDashedRect(
    gfx: Phaser.GameObjects.Graphics,
    x: number,
    y: number,
    w: number,
    h: number,
    dash: number,
    gap: number
  ): void {
    const drawEdge = (x0: number, y0: number, x1: number, y1: number) => {
      const dist = Phaser.Math.Distance.Between(x0, y0, x1, y1);
      const step = dash + gap;
      for (let d = 0; d < dist; d += step) {
        const t0 = d / dist;
        const t1 = Math.min(1, (d + dash) / dist);
        gfx.beginPath();
        gfx.moveTo(Phaser.Math.Linear(x0, x1, t0), Phaser.Math.Linear(y0, y1, t0));
        gfx.lineTo(Phaser.Math.Linear(x0, x1, t1), Phaser.Math.Linear(y0, y1, t1));
        gfx.strokePath();
      }
    };
    drawEdge(x, y, x + w, y);
    drawEdge(x + w, y, x + w, y + h);
    drawEdge(x + w, y + h, x, y + h);
    drawEdge(x, y + h, x, y);
  }

  private handleRotateAction(): void {
    if (this.solved) return;

    // Case 1: Actively dragging — flip R × C into C × R around anchor!
    if (this.isDragging && this.dragSel) {
      const sel = this.dragSel;
      const oldRows = sel.rows;
      const oldCols = sel.cols;
      const newRows = oldCols;
      const newCols = oldRows;
      const dirR = sel.endRow >= sel.anchorRow ? 1 : -1;
      const dirC = sel.endCol >= sel.anchorCol ? 1 : -1;
      let newEndRow = sel.anchorRow + dirR * (newRows - 1);
      let newEndCol = sel.anchorCol + dirC * (newCols - 1);
      newEndRow = Phaser.Math.Clamp(newEndRow, 0, this.gridRows - 1);
      newEndCol = Phaser.Math.Clamp(newEndCol, 0, this.gridCols - 1);

      this.rotationsUsed++;
      audioManager.playSfx(this, 'rotate_whoosh', 0.65);
      this.updateDragSelection(sel.anchorRow, sel.anchorCol, newEndRow, newEndCol);
      this.showCommutativityBadge(`${oldRows} × ${oldCols} = ${oldCols} × ${oldRows} = ${oldRows * oldCols}!`);
      return;
    }

    // Case 2: Not dragging — try rotating the most recently placed bed in place if it fits
    const lastBed = this.placedBeds[this.placedBeds.length - 1];
    if (lastBed && lastBed.rows !== lastBed.cols) {
      const newRows = lastBed.cols;
      const newCols = lastBed.rows;
      if (this.isRectClear(lastBed.row, lastBed.col, newRows, newCols, lastBed.packetId)) {
        const oldR = lastBed.rows;
        const oldC = lastBed.cols;
        lastBed.rows = newRows;
        lastBed.cols = newCols;
        this.rotationsUsed++;
        audioManager.playSfx(this, 'rotate_whoosh', 0.65);
        this.rebuildFlowers();
        this.showCommutativityBadge(`${oldR} × ${oldC} = ${newRows} × ${newCols} = ${lastBed.seeds}!`);
        this.syncState();
        return;
      }
    }

    // Case 3: Show commutative factor pair preview for the currently selected seed packet
    this.preferVertical = !this.preferVertical;
    const pkt = this.getSelectedPacket();
    if (pkt) {
      const pairs = getFactorPairs(pkt.seeds).filter(([r, c]) => r <= this.gridRows && c <= this.gridCols && r !== c);
      const pair = pairs[Math.floor(pairs.length / 2)] ?? getFactorPairs(pkt.seeds)[0];
      if (pair) {
        const [a, b] = this.preferVertical ? [Math.max(pair[0], pair[1]), Math.min(pair[0], pair[1])] : [Math.min(pair[0], pair[1]), Math.max(pair[0], pair[1])];
        audioManager.playSfx(this, 'rotate_whoosh', 0.55);
        this.showCommutativityBadge(`${a} × ${b} = ${b} × ${a} = ${pkt.seeds}!`);
        return;
      }
    }
    audioManager.playSfx(this, 'rotate_whoosh', 0.45);
    this.showToast('Hold drag & press R / Space to flip rows × columns 90°!', 2.6);
  }

  private plantBed(bed: PlacedBed): void {
    this.placedBeds.push(bed);
    this.lastEquation = `${bed.rows} × ${bed.cols} = ${bed.seeds}`;
    audioManager.playSfx(this, 'bloom_pop', 0.65);

    this.rebuildFlowers();

    // Staggered blooming pop animation across the newly planted rectangle
    const sprites = this.flowerSpritesByBed.get(bed.packetId) ?? [];
    const targetScale = (this.tileSize * 0.98) / 241;
    sprites.forEach((sp, idx) => {
      sp.setScale(0.05);
      this.tweens.add({
        targets: sp,
        scale: targetScale,
        duration: 240,
        delay: idx * 18,
        ease: 'Back.easeOut',
      });
    });

    // Subtle petal puff particles
    const style = FLOWER_STYLES[bed.flower];
    const cx = this.gridOriginX + (bed.col + bed.cols / 2) * this.tileSize;
    const cy = this.gridOriginY + (bed.row + bed.rows / 2) * this.tileSize;
    this.spawnPetalBurst(cx, cy, style.color, 10);

    // Gardener celebratory hop
    this.tweens.add({
      targets: this.gardener,
      y: this.gardener.y - 10,
      duration: 120,
      yoyo: true,
      ease: 'Quad.easeOut',
    });

    this.autoSelectNextPacket();
    this.rebuildTrayHud();
    this.updateTopCounters();
    this.syncState();

    // Check win or non-softlocking gap hint
    if (this.getFilledTileCount() === this.totalSoilTiles && this.placedBeds.length === this.level.packets.length) {
      this.triggerFountainVictory();
    } else {
      this.checkForBlockedRemainingPackets();
    }
  }

  private uprootBedByPacketId(packetId: string): void {
    const idx = this.placedBeds.findIndex((b) => b.packetId === packetId);
    if (idx === -1) return;
    const [removed] = this.placedBeds.splice(idx, 1);
    this.selectedPacketId = removed.packetId;
    audioManager.playSfx(this, 'uproot', 0.6);

    const cx = this.gridOriginX + (removed.col + removed.cols / 2) * this.tileSize;
    const cy = this.gridOriginY + (removed.row + removed.rows / 2) * this.tileSize;
    this.spawnPetalBurst(cx, cy, 0x8f6b47, 7);

    this.rebuildFlowers();
    this.rebuildTrayHud();
    this.updateTopCounters();
    this.syncState();
  }

  private undoLastBed(): void {
    if (this.solved || this.placedBeds.length === 0) return;
    const last = this.placedBeds[this.placedBeds.length - 1];
    this.uprootBedByPacketId(last.packetId);
  }

  private resetCourtyard(): void {
    if (this.solved) return;
    if (this.placedBeds.length === 0) return;
    this.placedBeds = [];
    this.selectedPacketId = this.level.packets[0]?.id ?? null;
    audioManager.playSfx(this, 'uproot', 0.6);
    this.rebuildFlowers();
    this.rebuildTrayHud();
    this.updateTopCounters();
    this.showToast('Courtyard cleared! Ready for a fresh plan.', 2.2);
    this.syncState();
  }

  private checkForBlockedRemainingPackets(): void {
    const remaining = this.level.packets.filter((p) => !this.isPacketPlaced(p.id));
    for (const pkt of remaining) {
      const pairs = getFactorPairs(pkt.seeds);
      let canFit = false;
      for (const [rows, cols] of pairs) {
        if (rows > this.gridRows || cols > this.gridCols) continue;
        for (let r = 0; r <= this.gridRows - rows && !canFit; r++) {
          for (let c = 0; c <= this.gridCols - cols && !canFit; c++) {
            if (this.isRectClear(r, c, rows, cols)) {
              canFit = true;
            }
          }
        }
        if (canFit) break;
      }
      if (!canFit) {
        this.showToast(`Leftover ${pkt.seeds}-seed packet won't fit! Tap a bed or Undo to rearrange.`, 4.2);
        return;
      }
    }
  }

  private triggerFountainVictory(): void {
    this.solved = true;
    this.fountainActive = true;
    this.dragGfx.clear();
    this.dragPill.setVisible(false);
    this.toastContainer.setVisible(false);
    this.toastTimer = 0;
    this.commuteBadge.setVisible(false);
    this.commuteTimer = 0;

    // 1. Activate Stone Fountain!
    this.fountainSprite.setFrame(1);
    audioManager.playSfx(this, 'fountain_rush', 0.78);
    this.tweens.add({
      targets: this.fountainSprite,
      scale: this.fountainSprite.scale * 1.15,
      duration: 240,
      yoyo: true,
      ease: 'Back.easeOut',
    });

    // Sparkling turquoise water burst from fountain
    this.spawnPetalBurst(this.fountainWorldPos.x, this.fountainWorldPos.y, 0x5ee3ff, 22);
    this.spawnPetalBurst(this.fountainWorldPos.x, this.fountainWorldPos.y, 0xffffff, 14);

    // 2. Flower cascade rippling outward from the fountain!
    const allFlowers: Array<{ sp: Phaser.GameObjects.Sprite; dist: number; color: number }> = [];
    for (const bed of this.placedBeds) {
      const list = this.flowerSpritesByBed.get(bed.packetId) ?? [];
      const col = FLOWER_STYLES[bed.flower].color;
      for (const sp of list) {
        const dist = Phaser.Math.Distance.Between(this.fountainWorldPos.x, this.fountainWorldPos.y, sp.x, sp.y);
        allFlowers.push({ sp, dist, color: col });
      }
    }
    allFlowers.sort((a, b) => a.dist - b.dist);
    const maxDist = Math.max(1, allFlowers[allFlowers.length - 1]?.dist ?? 1);
    allFlowers.forEach(({ sp, dist, color }, idx) => {
      const delay = Math.round((dist / maxDist) * 520);
      this.tweens.add({
        targets: sp,
        scale: sp.scale * 1.16,
        duration: 200,
        delay,
        yoyo: true,
        ease: 'Sine.easeInOut',
      });
      if (idx % 4 === 0) {
        this.time.delayedCall(delay + 80, () => {
          if (this.scene.isActive('CourtyardScene')) {
            this.spawnPetalBurst(sp.x, sp.y, color, 4);
          }
        });
      }
    });

    // 3. Rare Wildlife Visitors flutter in!
    this.spawnWildlifeVisitors();

    // 4. Score, Bonus Planting Time & Stars
    const bonusSec = Math.max(0, Math.ceil(this.level.parSeconds - this.elapsedSec));
    const baseScore = this.totalSoilTiles * 10;
    const timeBonus = bonusSec * 15;
    const commuteBonus = Math.min(3, this.rotationsUsed) * 50;
    const levelScore = baseScore + timeBonus + commuteBonus;
    const stars = bonusSec >= Math.floor(this.level.parSeconds * 0.35) ? 3 : bonusSec > 0 ? 2 : 1;

    recordLevelCompletion(this.level.id, stars, levelScore, Math.round(this.elapsedSec));
    this.syncState();

    // 5. Show Victory Panel after a brief beat to enjoy the fountain cascade
    this.time.delayedCall(850, () => {
      if (this.scene.isActive('CourtyardScene')) {
        this.showVictoryPanel(stars, levelScore, bonusSec);
      }
    });
  }

  private spawnWildlifeVisitors(): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const allBeds = this.placedBeds;
    const visitorFrames = [0, 1, 0, 2, 1, 0];

    for (let i = 0; i < visitorFrames.length; i++) {
      const frame = visitorFrames[i];
      const bed = allBeds[i % allBeds.length];
      const tx = this.gridOriginX + (bed.col + bed.cols / 2) * this.tileSize;
      const ty = this.gridOriginY + (bed.row + bed.rows / 2) * this.tileSize;
      const startX = i % 2 === 0 ? -40 : w + 40;
      const startY = Phaser.Math.Between(Math.round(h * 0.15), Math.round(h * 0.8));

      const sp = this.add.sprite(startX, startY, 'wildlife_sheet', frame)
        .setScale((this.tileSize * 0.72) / 220)
        .setDepth(17);

      const visitor: WildlifeVisitor = {
        sprite: sp,
        targetX: tx,
        targetY: ty,
        orbitR: frame === 2 ? 8 : 26 + (i % 3) * 10,
        angle: i * 1.1,
        speed: frame === 2 ? 0.6 : 1.5 + (i % 2) * 0.4,
        isLadybug: frame === 2,
      };
      this.wildlife.push(visitor);
    }
  }

  private showVictoryPanel(stars: number, levelScore: number, bonusSec: number): void {
    const w = this.scale.width;
    const h = this.scale.height;
    const compact = w < 640 || h < 460;

    const panelW = Math.min(compact ? w - 36 : 460, w - 28);
    const panelH = compact ? 250 : 284;

    const c = this.add.container(w / 2, h / 2).setDepth(30).setScale(0.86);
    const g = this.add.graphics();
    g.fillStyle(0x0c190f, 0.6);
    g.fillRoundedRect(-panelW / 2 + 6, -panelH / 2 + 8, panelW, panelH, 18);
    g.fillStyle(0x1f3a26, 0.96);
    g.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 18);
    g.lineStyle(4, 0xf2c96b, 1);
    g.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 18);
    c.add(g);

    const header = this.add.text(0, -panelH / 2 + 34, 'FOUNTAIN AWAKENED!', {
      fontFamily: 'Silkscreen, monospace',
      fontSize: compact ? '18px' : '24px',
      color: '#fdf6e3',
      stroke: '#102114',
      strokeThickness: 4,
    }).setOrigin(0.5);
    c.add(header);

    const starStr = '★'.repeat(stars) + '☆'.repeat(3 - stars);
    const starTxt = this.add.text(0, -panelH / 2 + 72, starStr, {
      fontFamily: 'VarelaRound, sans-serif',
      fontSize: compact ? '28px' : '34px',
      color: '#f5cb5c',
    }).setOrigin(0.5);
    c.add(starTxt);

    const details = this.add.text(
      0,
      -8,
      `${this.level.name} Complete!\nScore: ${levelScore}   •   Bonus Time: +${bonusSec}s\nRare wildlife visitors arrived!`,
      {
        fontFamily: 'VarelaRound, sans-serif',
        fontSize: compact ? '14px' : '16px',
        color: '#e6f2de',
        align: 'center',
        lineSpacing: 6,
      }
    ).setOrigin(0.5);
    c.add(details);

    const hasNext = this.level.id < COURTYARD_LEVELS.length;
    const btnY = panelH / 2 - 44;

    const nextBtn = this.makeHudButton(
      hasNext ? -78 : 0,
      btnY,
      hasNext ? 148 : 180,
      44,
      hasNext ? 'NEXT COURT' : 'ESTATE MAP',
      0x3b8c4c,
      () => {
        audioManager.playSfx(this, 'ui_click');
        if (hasNext) {
          this.goToNextLevel();
        } else {
          this.scene.start('EstateMapScene');
        }
      }
    );
    c.add(nextBtn);

    if (hasNext) {
      const mapBtn = this.makeHudButton(84, btnY, 132, 44, 'ESTATE MAP', 0x2c4f36, () => {
        audioManager.playSfx(this, 'ui_click');
        this.scene.start('EstateMapScene');
      });
      c.add(mapBtn);
    }

    this.tweens.add({
      targets: c,
      scale: 1,
      duration: 260,
      ease: 'Back.easeOut',
    });
    this.victoryContainer = c;
  }

  private goToNextLevel(): void {
    const nextId = this.level.id < COURTYARD_LEVELS.length ? this.level.id + 1 : 1;
    this.scene.start('CourtyardScene', { levelId: nextId });
  }

  private spawnPetalBurst(x: number, y: number, tint: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const angle = (Math.PI * 2 * i) / count + Phaser.Math.FloatBetween(-0.25, 0.25);
      const speed = Phaser.Math.FloatBetween(24, 68);
      const p = this.add.image(x, y, 'petal_dot')
        .setTint(tint)
        .setScale(Phaser.Math.FloatBetween(0.35, 0.65))
        .setDepth(19);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * speed,
        y: y + Math.sin(angle) * speed,
        alpha: 0,
        scale: 0.1,
        duration: Phaser.Math.Between(360, 620),
        ease: 'Quad.easeOut',
        onComplete: () => p.destroy(),
      });
    }
  }

  private showToast(message: string, durationSec: number): void {
    this.toastTxt.setText(message);
    const maxW = Math.min(this.scale.width - 32, 540);
    this.toastTxt.setWordWrapWidth(maxW - 28);
    const bw = Math.min(maxW, this.toastTxt.width + 28);
    const bh = this.toastTxt.height + 14;
    this.toastBg.clear();
    this.toastBg.fillStyle(0x182b1d, 0.92);
    this.toastBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
    this.toastBg.lineStyle(1.5, 0xd9b86c, 0.9);
    this.toastBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
    this.toastContainer.setVisible(true).setAlpha(1);
    this.toastTimer = durationSec;
  }

  private showCommutativityBadge(text: string): void {
    this.commuteTxt.setText(text);
    const bw = this.commuteTxt.width + 28;
    const bh = 34;
    this.commuteBg.clear();
    this.commuteBg.fillStyle(0x523b12, 0.96);
    this.commuteBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
    this.commuteBg.lineStyle(2.5, 0xf7d168, 1);
    this.commuteBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
    this.commuteBadge.setVisible(true).setAlpha(1).setScale(0.85);
    this.tweens.add({
      targets: this.commuteBadge,
      scale: 1,
      duration: 180,
      ease: 'Back.easeOut',
    });
    this.commuteTimer = 2.8;
    // Hide normal toast briefly so they never overlap
    this.toastContainer.setVisible(false);
    this.toastTimer = 0;
  }

  private updateTopCounters(): void {
    if (this.soilTextRef) {
      const filled = this.getFilledTileCount();
      this.soilTextRef.setText(`Soil ${filled}/${this.totalSoilTiles}`);
      this.soilTextRef.setColor(filled === this.totalSoilTiles ? '#8bf28b' : '#f5cb5c');
    }
    if (this.timerTextRef) {
      const rem = Math.max(0, Math.ceil(this.level.parSeconds - this.elapsedSec));
      this.timerTextRef.setText(`Bonus ${rem}s`);
    }
  }

  private syncState(): void {
    syncGameState({
      screen: this.solved ? 'victory' : 'playing',
      score: getProgress().totalScore,
      levelId: this.level.id,
      levelName: this.level.name,
      placedBeds: this.placedBeds.length,
      totalPackets: this.level.packets.length,
      filledTiles: this.getFilledTileCount(),
      totalSoilTiles: this.totalSoilTiles,
      fountainActive: this.fountainActive,
      selectedPacketId: this.selectedPacketId,
      lastEquation: this.lastEquation,
      player: {
        x: Math.round(this.gardener?.x ?? 0),
        y: Math.round(this.gardener?.y ?? 0),
      },
    });
  }

  /** Deterministic exact-cover helper used by window.game.solveCurrentLevel() for testing */
  public debugSolveLevel(): void {
    if (this.solved) return;
    this.placedBeds = [];
    const occupied = Array.from({ length: this.gridRows }, (_, r) =>
      Array.from({ length: this.gridCols }, (_, c) => this.level.grid[r][c] !== '.')
    );
    const packets = [...this.level.packets];
    const solution: PlacedBed[] = [];

    const backtrack = (idx: number): boolean => {
      if (idx === packets.length) return true;
      const pkt = packets[idx];
      const pairs = getFactorPairs(pkt.seeds);
      for (const [rows, cols] of pairs) {
        if (rows > this.gridRows || cols > this.gridCols) continue;
        for (let r = 0; r <= this.gridRows - rows; r++) {
          for (let c = 0; c <= this.gridCols - cols; c++) {
            let ok = true;
            for (let dr = 0; dr < rows && ok; dr++) {
              for (let dc = 0; dc < cols && ok; dc++) {
                if (occupied[r + dr][c + dc]) ok = false;
              }
            }
            if (!ok) continue;
            for (let dr = 0; dr < rows; dr++) {
              for (let dc = 0; dc < cols; dc++) {
                occupied[r + dr][c + dc] = true;
              }
            }
            solution.push({
              packetId: pkt.id,
              flower: pkt.flower,
              row: r,
              col: c,
              rows,
              cols,
              seeds: pkt.seeds,
            });
            if (backtrack(idx + 1)) return true;
            solution.pop();
            for (let dr = 0; dr < rows; dr++) {
              for (let dc = 0; dc < cols; dc++) {
                occupied[r + dr][c + dc] = false;
              }
            }
          }
        }
      }
      return false;
    };

    if (backtrack(0)) {
      this.placedBeds = solution;
      this.rebuildFlowers();
      this.rebuildTrayHud();
      this.updateTopCounters();
      this.triggerFountainVictory();
    }
  }

  public update(_time: number, delta: number): void {
    const dt = delta / 1000;

    if (!this.solved) {
      this.elapsedSec += dt;
      this.updateTopCounters();
    }

    // Smoothly glide gardener toward target position
    const gx = Phaser.Math.Linear(this.gardener.x, this.gardenerTarget.x, Math.min(1, dt * 7));
    const gy = Phaser.Math.Linear(this.gardener.y, this.gardenerTarget.y, Math.min(1, dt * 7));
    this.gardener.setPosition(gx, gy);

    // Fade toast / commutativity badge
    if (this.toastTimer > 0) {
      this.toastTimer -= dt;
      if (this.toastTimer <= 0.4) {
        this.toastContainer.setAlpha(Math.max(0, this.toastTimer / 0.4));
      }
      if (this.toastTimer <= 0) {
        this.toastContainer.setVisible(false);
      }
    }
    if (this.commuteTimer > 0) {
      this.commuteTimer -= dt;
      if (this.commuteTimer <= 0.4) {
        this.commuteBadge.setAlpha(Math.max(0, this.commuteTimer / 0.4));
      }
      if (this.commuteTimer <= 0) {
        this.commuteBadge.setVisible(false);
      }
    }

    // Animate wildlife visitors fluttering onto blooms after fountain activation
    for (const v of this.wildlife) {
      v.angle += dt * v.speed;
      const destX = v.targetX + Math.cos(v.angle) * v.orbitR;
      const destY = v.targetY + Math.sin(v.angle * 1.3) * (v.orbitR * 0.65);
      const nx = Phaser.Math.Linear(v.sprite.x, destX, Math.min(1, dt * 2.4));
      const ny = Phaser.Math.Linear(v.sprite.y, destY, Math.min(1, dt * 2.4));
      const dx = nx - v.sprite.x;
      const dy = ny - v.sprite.y;
      v.sprite.setPosition(nx, ny);
      if (Math.hypot(dx, dy) > 0.25) {
        v.sprite.setRotation(Math.atan2(dy, dx) + Math.PI / 2);
      }
      if (!v.isLadybug) {
        const baseS = (this.tileSize * 0.72) / 220;
        const flap = baseS * (0.82 + Math.abs(Math.sin(v.angle * 7)) * 0.25);
        v.sprite.setScale(flap, baseS);
      }
    }
  }
}
