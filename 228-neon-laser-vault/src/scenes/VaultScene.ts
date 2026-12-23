import Phaser from 'phaser';
import { VAULT_LEVELS } from '../levels';
import { HudController } from '../hud';
import { vaultAudio } from '../sfx';
import { bindVaultAutoSave, loadVaultRecords, persistVaultRecords } from '../storage';
import {
  EMITTER_META,
  type Frequency,
  type GameScreen,
  type LevelConfig,
} from '../types';

interface GridTile {
  col: number;
  row: number;
  num: number;
  isGap: boolean;
  isBridged: boolean;
  isStart: boolean;
  isExit: boolean;
  hasJewel: boolean;
  jewelCollected: boolean;
  alarmFlash: number;
  goodFlash: number;
  swapFlash: number;
  label: Phaser.GameObjects.Text;
  jewelSprite?: Phaser.GameObjects.Image;
  bridgeSprite?: Phaser.GameObjects.Image;
}

interface SecurityDrone {
  col: number;
  row: number;
  x: number;
  y: number;
  targetCol: number;
  targetRow: number;
  moveProgress: number;
  moveDuration: number;
  sprite: Phaser.GameObjects.Image;
  buzzTimer: number;
}

const GRID_SIZE = 10;
const SHIFT_INTERVAL = 60;
const MAX_ACTIVE_EMITTERS = 2;
const MAX_LIVES = 3;

export class VaultScene extends Phaser.Scene {
  private hud!: HudController;
  private bgImage!: Phaser.GameObjects.Image;
  private gridGraphics!: Phaser.GameObjects.Graphics;
  private laserGraphics!: Phaser.GameObjects.Graphics;
  private fxGraphics!: Phaser.GameObjects.Graphics;

  private tiles: GridTile[] = [];
  private exitSprite!: Phaser.GameObjects.Image;
  private playerSprite!: Phaser.GameObjects.Image;
  private drones: SecurityDrone[] = [];

  // Board layout geometry (recomputed on resize)
  private boardX = 0;
  private boardY = 0;
  private boardSize = 500;
  private tileSize = 50;

  // Game state
  private screen: GameScreen = 'title';
  private levelIndex = 0;
  private score = 0;
  private highScore = 0;
  private highestVaultCleared = 0;
  private lives = MAX_LIVES;
  private validSteps = 0;
  private totalSteps = 0;

  private activeEmitters: Frequency[] = [];
  private shiftTimer = SHIFT_INTERVAL;
  private jammerTimer = 0;
  private scannerTimer = 0;
  private shiftShieldTimer = 0;
  private invulnTimer = 0;
  private simTime = 0;

  private gadgets = { jammer: 2, prism: 2, scanner: 2 };

  // Player grid & smooth interpolation state
  private playerCol = 0;
  private playerRow = 0;
  private playerFromCol = 0;
  private playerFromRow = 0;
  private playerMoveT = 1;
  private playerHeading = { dc: 1, dr: 0 };
  private playerTargetRot = -Math.PI / 2;
  private inputCooldown = 0;
  private gamepadCooldown = 0;

  private paused = false;
  private unsubscribeAutoSave?: () => void;
  private resizeHandler?: (gameSize: Phaser.Structs.Size) => void;

  // Keyboard references
  private cursors?: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd?: {
    W: Phaser.Input.Keyboard.Key;
    A: Phaser.Input.Keyboard.Key;
    S: Phaser.Input.Keyboard.Key;
    D: Phaser.Input.Keyboard.Key;
  };

  constructor() {
    super({ key: 'VaultScene' });
  }

  public create(): void {
    this.resetRuntimeRefs();

    // Background image (cover-scaled in layoutBoard)
    this.bgImage = this.add.image(0, 0, 'vault_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Layered graphics for crisp cyber-heist blueprint rendering
    this.gridGraphics = this.add.graphics().setDepth(2);
    this.laserGraphics = this.add.graphics().setDepth(4);
    this.fxGraphics = this.add.graphics().setDepth(9);

    // Exit portal sprite
    this.exitSprite = this.add.image(0, 0, 'exit_portal').setDepth(5).setOrigin(0.5, 0.5);

    // Player tester sprite
    this.playerSprite = this.add.image(0, 0, 'tester').setDepth(8).setOrigin(0.5, 0.5);

    // HUD controller
    this.hud = new HudController({
      onStart: () => this.startNewHeist(),
      onRestart: () => this.loadLevel(this.levelIndex, false),
      onNextLevel: () => this.advanceLevel(),
      onToggleEmitter: (freq) => this.toggleEmitter(freq),
      onUseGadget: (gadget) => this.useGadget(gadget),
      onToggleMute: () => {
        vaultAudio.unlockAndStartBgm();
        return vaultAudio.toggleMute();
      },
    });

    // Load persistent records
    void loadVaultRecords().then((rec) => {
      this.highScore = Math.max(this.highScore, rec.highScore);
      this.highestVaultCleared = Math.max(this.highestVaultCleared, rec.highestVaultCleared);
      this.syncHud();
    });

    this.unsubscribeAutoSave = bindVaultAutoSave(() => ({
      schemaVersion: 1,
      highScore: Math.max(this.highScore, this.score),
      highestVaultCleared: this.highestVaultCleared,
    }));

    // Bind keyboard & pointer
    this.bindInputs();

    // Responsive layout
    this.layoutBoard();
    this.resizeHandler = () => {
      this.layoutBoard();
      this.repositionAllEntities();
    };
    this.scale.on('resize', this.resizeHandler);

    this.events.once('shutdown', () => {
      if (this.resizeHandler) {
        this.scale.off('resize', this.resizeHandler);
      }
      if (this.unsubscribeAutoSave) {
        this.unsubscribeAutoSave();
      }
    });

    // Build initial vault in live background behind title overlay
    this.screen = 'title';
    this.loadLevel(0, true);
    this.registerWindowHandle();
  }

  private resetRuntimeRefs(): void {
    this.tiles = [];
    this.drones = [];
    this.screen = 'title';
    this.levelIndex = 0;
    this.score = 0;
    this.lives = MAX_LIVES;
    this.validSteps = 0;
    this.totalSteps = 0;
    this.shiftTimer = SHIFT_INTERVAL;
    this.jammerTimer = 0;
    this.scannerTimer = 0;
    this.shiftShieldTimer = 0;
    this.invulnTimer = 0;
    this.paused = false;
  }

  private bindInputs(): void {
    const kb = this.input.keyboard;
    if (kb) {
      this.cursors = kb.createCursorKeys();
      this.wasd = {
        W: kb.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        A: kb.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        S: kb.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        D: kb.addKey(Phaser.Input.Keyboard.KeyCodes.D),
      };

      kb.on('keydown', (ev: KeyboardEvent) => {
        if (this.screen === 'title' && (ev.code === 'Enter' || ev.code === 'Space')) {
          this.startNewHeist();
          return;
        }
        if (this.screen !== 'playing') return;

        // Number keys 1..7 toggle available emitters
        if (ev.key >= '1' && ev.key <= '7') {
          const idx = Number(ev.key) - 1;
          const level = this.currentLevel();
          if (idx < level.availableEmitters.length) {
            this.toggleEmitter(level.availableEmitters[idx]);
          }
          return;
        }

        if (ev.code === 'KeyQ') this.useGadget('jammer');
        else if (ev.code === 'KeyE') this.useGadget('prism');
        else if (ev.code === 'KeyR') this.useGadget('scanner');
      });
    }

    // Direct tap/click on grid tiles
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      vaultAudio.unlockAndStartBgm();
      if (this.screen !== 'playing') return;

      const col = Math.floor((pointer.x - this.boardX) / this.tileSize);
      const row = Math.floor((pointer.y - this.boardY) / this.tileSize);
      if (col < 0 || col >= GRID_SIZE || row < 0 || row >= GRID_SIZE) return;

      const dc = col - this.playerCol;
      const dr = row - this.playerRow;
      if (dc === 0 && dr === 0) return;

      // Adjacent orthogonal click
      if (Math.abs(dc) + Math.abs(dr) === 1) {
        const targetTile = this.getTile(col, row);
        if (targetTile && targetTile.isGap && !targetTile.isBridged && this.gadgets.prism > 0) {
          this.bridgeTile(targetTile);
          return;
        }
        this.stepDirection(dc, dr);
        return;
      }

      // Click further away: step one tile along dominant axis toward tap
      if (Math.abs(dc) >= Math.abs(dr)) {
        this.stepDirection(Math.sign(dc), 0);
      } else {
        this.stepDirection(0, Math.sign(dr));
      }
    });
  }

  private currentLevel(): LevelConfig {
    return VAULT_LEVELS[this.levelIndex] ?? VAULT_LEVELS[0];
  }

  public startNewHeist(): void {
    vaultAudio.unlockAndStartBgm();
    this.score = 0;
    this.lives = MAX_LIVES;
    this.validSteps = 0;
    this.totalSteps = 0;
    this.levelIndex = 0;
    this.screen = 'playing';
    this.loadLevel(0, false);
    this.syncHud();
  }

  private advanceLevel(): void {
    vaultAudio.unlockAndStartBgm();
    if (this.levelIndex + 1 < VAULT_LEVELS.length) {
      this.levelIndex += 1;
      this.lives = Math.min(MAX_LIVES, this.lives + 1);
      this.screen = 'playing';
      this.loadLevel(this.levelIndex, false);
      this.syncHud();
    } else {
      this.startNewHeist();
    }
  }

  public loadLevel(index: number, keepTitleScreen: boolean): void {
    this.levelIndex = Phaser.Math.Clamp(index, 0, VAULT_LEVELS.length - 1);
    const level = this.currentLevel();

    // Clean previous tile labels/sprites and drones
    this.tiles.forEach((t) => {
      t.label.destroy();
      t.jewelSprite?.destroy();
      t.bridgeSprite?.destroy();
    });
    this.tiles = [];

    this.drones.forEach((d) => d.sprite.destroy());
    this.drones = [];

    if (!keepTitleScreen) {
      this.screen = 'playing';
    }

    this.activeEmitters = [...level.initialEmitters];
    this.shiftTimer = SHIFT_INTERVAL;
    this.jammerTimer = 0;
    this.scannerTimer = 0;
    this.shiftShieldTimer = 0;
    this.invulnTimer = 0;
    this.gadgets = { ...level.gadgets };

    const gapSet = new Set(level.gapNumbers);
    const jewelSet = new Set(level.jewelNumbers);

    // Build 10x10 grid (1..100)
    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const num = r * GRID_SIZE + c + 1;
        const isStart = num === level.startNumber;
        const isExit = num === level.exitNumber;
        const hasJewel = jewelSet.has(num);
        const isGap = gapSet.has(num) && !isStart && !isExit && !hasJewel;

        const label = this.add
          .text(0, 0, String(num), {
            fontFamily: 'SpaceMono, monospace',
            fontSize: '15px',
            fontStyle: 'bold',
            color: '#c8def6',
          })
          .setOrigin(0.5, 0.5)
          .setDepth(6);

        let jewelSprite: Phaser.GameObjects.Image | undefined;
        if (hasJewel) {
          jewelSprite = this.add.image(0, 0, 'jewel').setDepth(7).setOrigin(0.5, 0.5);
        }

        if (isStart) {
          this.playerCol = c;
          this.playerRow = r;
          this.playerFromCol = c;
          this.playerFromRow = r;
          this.playerMoveT = 1;
        }

        this.tiles.push({
          col: c,
          row: r,
          num,
          isGap,
          isBridged: false,
          isStart,
          isExit,
          hasJewel,
          jewelCollected: false,
          alarmFlash: 0,
          goodFlash: 0,
          swapFlash: 0,
          label,
          jewelSprite,
        });
      }
    }

    // Spawn initial patrol drones for higher vaults
    for (let i = 0; i < level.initialDrones; i++) {
      const spawnCol = i % 2 === 0 ? GRID_SIZE - 1 : 0;
      const spawnRow = i % 2 === 0 ? GRID_SIZE - 1 : GRID_SIZE - 1;
      this.spawnDrone(spawnCol, spawnRow);
    }

    this.layoutBoard();
    this.repositionAllEntities();
    this.syncHud();
  }

  private layoutBoard(): void {
    const w = this.scale.width;
    const h = this.scale.height;

    // Cover-scale background
    if (this.bgImage) {
      this.bgImage.setPosition(w / 2, h / 2);
      const texW = this.bgImage.width || 2048;
      const texH = this.bgImage.height || 1024;
      const bgScale = Math.max(w / texW, h / texH);
      this.bgImage.setScale(bgScale);
    }

    const compact = h <= 480 || w <= 900;
    const topSafe = compact ? 52 : 68;
    const bottomSafe = compact ? 38 : 54;
    const rightSafe = compact ? 200 : 238;
    const leftSafe = compact ? 16 : 28;
    const emitterRim = compact ? 22 : 30;

    const availW = Math.max(180, w - leftSafe - rightSafe - emitterRim);
    const availH = Math.max(180, h - topSafe - bottomSafe - emitterRim);

    this.boardSize = Math.floor(Math.min(availW, availH));
    this.tileSize = this.boardSize / GRID_SIZE;

    const centerAreaW = w - leftSafe - rightSafe;
    this.boardX = Math.floor(leftSafe + (centerAreaW - this.boardSize) / 2 + emitterRim * 0.35);
    this.boardY = Math.floor(topSafe + (h - topSafe - bottomSafe - this.boardSize) / 2 + emitterRim * 0.25);
  }

  private tileCenter(col: number, row: number): { x: number; y: number } {
    return {
      x: this.boardX + (col + 0.5) * this.tileSize,
      y: this.boardY + (row + 0.5) * this.tileSize,
    };
  }

  private repositionAllEntities(): void {
    const fontPx = Math.max(10, Math.floor(this.tileSize * 0.34));
    const spriteFit = (this.tileSize * 0.78) / 256;

    for (const tile of this.tiles) {
      const pos = this.tileCenter(tile.col, tile.row);
      const hasCenterIcon = (tile.hasJewel && !tile.jewelCollected) || tile.isExit;
      tile.label.setFontSize(`${hasCenterIcon ? Math.max(9, Math.floor(fontPx * 0.78)) : fontPx}px`);
      tile.label.setStroke('#060c18', hasCenterIcon ? 4 : 0);
      tile.label.setDepth(hasCenterIcon ? 8 : 6);
      if (hasCenterIcon) {
        tile.label.setOrigin(0, 0);
        tile.label.setPosition(
          this.boardX + tile.col * this.tileSize + Math.max(3, this.tileSize * 0.09),
          this.boardY + tile.row * this.tileSize + Math.max(2, this.tileSize * 0.06),
        );
      } else {
        tile.label.setOrigin(0.5, 0.5);
        tile.label.setPosition(pos.x, pos.y);
      }
      tile.label.setVisible(!tile.isGap || tile.isBridged);

      if (tile.jewelSprite) {
        tile.jewelSprite.setPosition(pos.x, pos.y);
        tile.jewelSprite.setScale(spriteFit * 0.84);
        tile.jewelSprite.setVisible(tile.hasJewel && !tile.jewelCollected);
      }

      if (tile.bridgeSprite) {
        tile.bridgeSprite.setPosition(pos.x, pos.y);
        tile.bridgeSprite.setScale((this.tileSize * 0.92) / 256);
      }

      if (tile.isExit) {
        this.exitSprite.setPosition(pos.x, pos.y);
        this.exitSprite.setScale(spriteFit * 0.96);
      }
    }

    // Player scale & position
    const pPos = this.getInterpolatedPlayerPos();
    this.playerSprite.setPosition(pPos.x, pPos.y);
    this.playerSprite.setScale(spriteFit * 0.95);

    // Drones
    for (const d of this.drones) {
      const from = this.tileCenter(d.col, d.row);
      const to = this.tileCenter(d.targetCol, d.targetRow);
      d.x = Phaser.Math.Linear(from.x, to.x, d.moveProgress);
      d.y = Phaser.Math.Linear(from.y, to.y, d.moveProgress);
      d.sprite.setPosition(d.x, d.y);
      d.sprite.setScale(spriteFit * 0.9);
    }
  }

  private getInterpolatedPlayerPos(): { x: number; y: number } {
    const from = this.tileCenter(this.playerFromCol, this.playerFromRow);
    const to = this.tileCenter(this.playerCol, this.playerRow);
    const t = Phaser.Math.Easing.Cubic.Out(Phaser.Math.Clamp(this.playerMoveT, 0, 1));
    return {
      x: Phaser.Math.Linear(from.x, to.x, t),
      y: Phaser.Math.Linear(from.y, to.y, t),
    };
  }

  private getTile(col: number, row: number): GridTile | undefined {
    if (col < 0 || col >= GRID_SIZE || row < 0 || row >= GRID_SIZE) return undefined;
    return this.tiles[row * GRID_SIZE + col];
  }

  private getMatchingEmitters(num: number): Frequency[] {
    return this.activeEmitters.filter((f) => num % f === 0);
  }

  private isExitUnlocked(): boolean {
    return this.tiles.every((t) => !t.hasJewel || t.jewelCollected);
  }

  public toggleEmitter(freq: Frequency): void {
    vaultAudio.unlockAndStartBgm();
    const level = this.currentLevel();
    if (!level.availableEmitters.includes(freq)) return;

    const idx = this.activeEmitters.indexOf(freq);
    if (idx >= 0) {
      this.activeEmitters.splice(idx, 1);
      vaultAudio.playEmitterToggle(false, freq);
    } else {
      if (this.activeEmitters.length >= MAX_ACTIVE_EMITTERS) {
        this.activeEmitters.shift();
      }
      this.activeEmitters.push(freq);
      vaultAudio.playEmitterToggle(true, freq);
    }

    // Check if player is currently standing on an uncollected jewel that just became unlocked!
    if (this.screen === 'playing') {
      const currentTile = this.getTile(this.playerCol, this.playerRow);
      if (currentTile && currentTile.hasJewel && !currentTile.jewelCollected) {
        if (this.getMatchingEmitters(currentTile.num).length >= 2) {
          this.collectJewel(currentTile);
        }
      }
    }

    this.syncHud();
  }

  public useGadget(gadget: 'jammer' | 'prism' | 'scanner'): boolean {
    vaultAudio.unlockAndStartBgm();
    if (this.screen !== 'playing') return false;

    if (gadget === 'jammer') {
      if (this.gadgets.jammer <= 0) return false;
      this.gadgets.jammer -= 1;
      this.jammerTimer = 6.0;
      vaultAudio.playGadget('jammer');
      this.spawnFloatText(this.playerSprite.x, this.playerSprite.y - 18, 'JAMMER ACTIVE (6s)', '#38e8ff');
      this.syncHud();
      return true;
    }

    if (gadget === 'scanner') {
      if (this.gadgets.scanner <= 0) return false;
      this.gadgets.scanner -= 1;
      this.scannerTimer = 6.5;
      vaultAudio.playGadget('scanner');
      this.spawnFloatText(this.playerSprite.x, this.playerSprite.y - 18, 'COMMON MULTIPLES SCANNED', '#ffd166');
      this.syncHud();
      return true;
    }

    if (gadget === 'prism') {
      if (this.gadgets.prism <= 0) return false;
      // Prioritize gap in facing direction, then any orthogonal neighbor gap
      const candidates: Array<{ dc: number; dr: number }> = [
        this.playerHeading,
        { dc: 1, dr: 0 },
        { dc: -1, dr: 0 },
        { dc: 0, dr: 1 },
        { dc: 0, dr: -1 },
      ];
      for (const dir of candidates) {
        const adj = this.getTile(this.playerCol + dir.dc, this.playerRow + dir.dr);
        if (adj && adj.isGap && !adj.isBridged) {
          return this.bridgeTile(adj);
        }
      }
      this.spawnFloatText(this.playerSprite.x, this.playerSprite.y - 18, 'NO ADJACENT GAP', '#ff8a3d');
      return false;
    }

    return false;
  }

  private bridgeTile(tile: GridTile): boolean {
    if (this.gadgets.prism <= 0 || !tile.isGap || tile.isBridged) return false;
    this.gadgets.prism -= 1;
    tile.isBridged = true;
    tile.goodFlash = 1.0;
    const pos = this.tileCenter(tile.col, tile.row);
    tile.bridgeSprite = this.add
      .image(pos.x, pos.y, 'prism_bridge')
      .setDepth(3)
      .setOrigin(0.5, 0.5)
      .setScale((this.tileSize * 0.92) / 256);
    tile.label.setVisible(true);
    vaultAudio.playGadget('prism');
    this.spawnFloatText(pos.x, pos.y - 16, 'PRISM BRIDGE DEPLOYED', '#38e8ff');
    this.syncHud();
    return true;
  }

  public stepDirection(dc: number, dr: number): boolean {
    if (this.screen !== 'playing') return false;
    const nextCol = this.playerCol + dc;
    const nextRow = this.playerRow + dr;
    const tile = this.getTile(nextCol, nextRow);
    if (!tile) return false;

    this.playerHeading = { dc, dr };
    this.playerTargetRot = Math.atan2(dr, dc) - Math.PI / 2;

    if (tile.isGap && !tile.isBridged) {
      const pos = this.tileCenter(tile.col, tile.row);
      this.spawnFloatText(pos.x, pos.y - 14, 'GAP! USE PRISM [E]', '#ff4769');
      vaultAudio.playStep();
      return false;
    }

    this.playerFromCol = this.playerCol;
    this.playerFromRow = this.playerRow;
    this.playerCol = nextCol;
    this.playerRow = nextRow;
    this.playerMoveT = 0;

    vaultAudio.playStep();
    this.evaluateTileStep(tile);
    this.syncHud();
    return true;
  }

  private evaluateTileStep(tile: GridTile): void {
    const pos = this.tileCenter(tile.col, tile.row);
    const matches = this.getMatchingEmitters(tile.num);
    const isSafeOverride = tile.isStart || tile.isBridged || this.jammerTimer > 0 || this.shiftShieldTimer > 0;

    this.totalSteps += 1;

    if (matches.length >= 1 || isSafeOverride) {
      this.validSteps += 1;
      const isCommon = matches.length >= 2;

      if (matches.length >= 1) {
        tile.goodFlash = 1.0;
        const pts = isCommon ? 40 : 15;
        this.addScore(pts);
        vaultAudio.playValidMultiple(isCommon);
      }

      // Check Jewel unlock & collection
      if (tile.hasJewel && !tile.jewelCollected) {
        if (matches.length >= 2) {
          this.collectJewel(tile);
        } else {
          this.spawnFloatText(pos.x, pos.y - 20, 'CROSS 2 BEAMS TO UNLOCK!', '#ffd166');
        }
      }

      // Check Exit Portal
      if (tile.isExit && this.isExitUnlocked()) {
        this.completeLevel();
      }
      return;
    }

    // Non-multiple step -> Trigger Alarm Barrier!
    this.triggerAlarm(tile);
  }

  private collectJewel(tile: GridTile): void {
    tile.jewelCollected = true;
    tile.jewelSprite?.setVisible(false);
    tile.goodFlash = 1.4;
    this.addScore(250);
    vaultAudio.playJewelCollect();
    const pos = this.tileCenter(tile.col, tile.row);
    const unlockedAll = this.isExitUnlocked();
    this.spawnFloatText(
      pos.x,
      pos.y - 22,
      unlockedAll ? 'JEWEL SECURED • EXIT OPEN!' : 'COMMON MULTIPLE JEWEL +250',
      '#ffd166',
    );
    this.repositionAllEntities();
    this.syncHud();
  }

  private triggerAlarm(tile: GridTile): void {
    tile.alarmFlash = 1.0;
    vaultAudio.playAlarm();
    this.cameras.main.shake(200, 0.008);

    const pos = this.tileCenter(tile.col, tile.row);
    this.spawnFloatText(pos.x, pos.y - 22, `ALARM! ${tile.num} NOT A MULTIPLE`, '#ff4769');

    // Swap 2 pairs of nearby non-special tiles
    this.swapNearbyTiles(tile.col, tile.row);

    // Spawn a floating security drone (up to 4 max)
    if (this.drones.length < 4) {
      const spawnCol = this.playerCol < GRID_SIZE / 2 ? GRID_SIZE - 1 : 0;
      const spawnRow = this.playerRow < GRID_SIZE / 2 ? GRID_SIZE - 1 : 0;
      this.spawnDrone(spawnCol, spawnRow);
    }

    this.damagePlayer();
  }

  private swapNearbyTiles(centerCol: number, centerRow: number): void {
    const swappable = this.tiles.filter(
      (t) =>
        !t.isStart &&
        !t.isExit &&
        !t.hasJewel &&
        !t.isGap &&
        !(t.col === this.playerCol && t.row === this.playerRow) &&
        Math.abs(t.col - centerCol) <= 2 &&
        Math.abs(t.row - centerRow) <= 2,
    );

    for (let i = 0; i + 1 < swappable.length && i < 4; i += 2) {
      const a = swappable[i];
      const b = swappable[i + 1];
      const tmp = a.num;
      a.num = b.num;
      b.num = tmp;
      a.label.setText(String(a.num));
      b.label.setText(String(b.num));
      a.swapFlash = 1.0;
      b.swapFlash = 1.0;
    }
  }

  private spawnDrone(col: number, row: number): void {
    const pos = this.tileCenter(col, row);
    const spriteFit = (this.tileSize * 0.78) / 256;
    const sprite = this.add
      .image(pos.x, pos.y, 'drone')
      .setDepth(8)
      .setOrigin(0.5, 0.5)
      .setScale(spriteFit * 0.9);

    this.drones.push({
      col,
      row,
      x: pos.x,
      y: pos.y,
      targetCol: col,
      targetRow: row,
      moveProgress: 1,
      moveDuration: 1 / this.currentLevel().droneSpeed,
      sprite,
      buzzTimer: 1.5,
    });
  }

  private damagePlayer(): void {
    if (this.invulnTimer > 0) return;
    this.lives = Math.max(0, this.lives - 1);
    this.invulnTimer = 1.5;

    if (this.lives <= 0) {
      this.screen = 'gameover';
      this.saveRecordsNow();
    }
    this.syncHud();
  }

  private completeLevel(): void {
    this.addScore(500 + this.lives * 100);
    vaultAudio.playVaultClear();
    this.highestVaultCleared = Math.max(this.highestVaultCleared, this.levelIndex + 1);
    this.screen = this.levelIndex + 1 >= VAULT_LEVELS.length ? 'victory' : 'levelclear';
    this.saveRecordsNow();
    this.syncHud();
  }

  private addScore(points: number): void {
    this.score += points;
    if (this.score > this.highScore) {
      this.highScore = this.score;
    }
  }

  private saveRecordsNow(): void {
    void persistVaultRecords({
      schemaVersion: 1,
      highScore: Math.max(this.highScore, this.score),
      highestVaultCleared: this.highestVaultCleared,
    });
  }

  private rotateFloorNumbers(): void {
    // Rotate 10x10 tile numbers & special markers 90 degrees clockwise: (c, r) -> (9 - r, c)
    // This preserves all number adjacencies & full solvability while refreshing the spatial board!
    const snapshot = this.tiles.map((t) => ({
      num: t.num,
      isGap: t.isGap,
      isBridged: t.isBridged,
      isStart: t.isStart,
      isExit: t.isExit,
      hasJewel: t.hasJewel,
      jewelCollected: t.jewelCollected,
    }));

    for (let r = 0; r < GRID_SIZE; r++) {
      for (let c = 0; c < GRID_SIZE; c++) {
        const src = snapshot[r * GRID_SIZE + c];
        const destCol = GRID_SIZE - 1 - r;
        const destRow = c;
        const dest = this.tiles[destRow * GRID_SIZE + destCol];

        dest.num = src.num;
        dest.isGap = src.isGap;
        dest.isBridged = src.isBridged;
        dest.isStart = src.isStart;
        dest.isExit = src.isExit;
        dest.hasJewel = src.hasJewel;
        dest.jewelCollected = src.jewelCollected;
        dest.swapFlash = 1.0;

        dest.label.setText(String(dest.num));

        // Rebuild jewel & bridge sprites cleanly on rotated destination
        dest.jewelSprite?.destroy();
        dest.jewelSprite = undefined;
        if (dest.hasJewel && !dest.jewelCollected) {
          dest.jewelSprite = this.add.image(0, 0, 'jewel').setDepth(7).setOrigin(0.5, 0.5);
        }

        dest.bridgeSprite?.destroy();
        dest.bridgeSprite = undefined;
        if (dest.isBridged) {
          dest.bridgeSprite = this.add.image(0, 0, 'prism_bridge').setDepth(3).setOrigin(0.5, 0.5);
        }
      }
    }

    // Rotate player along with the floor so they stay on the exact same safe tile!
    const newPCol = GRID_SIZE - 1 - this.playerRow;
    const newPRow = this.playerCol;
    this.playerCol = newPCol;
    this.playerRow = newPRow;
    this.playerFromCol = newPCol;
    this.playerFromRow = newPRow;
    this.playerMoveT = 1;
    this.shiftShieldTimer = 2.0;

    vaultAudio.playFloorShift();
    this.cameras.main.shake(180, 0.005);
    this.repositionAllEntities();
    this.spawnFloatText(
      this.boardX + this.boardSize / 2,
      this.boardY + this.boardSize / 2,
      'FLOOR ROTATED 90°!',
      '#ffd166',
    );
  }

  private spawnFloatText(x: number, y: number, text: string, color: string): void {
    const label = this.add
      .text(x, y, text, {
        fontFamily: 'ChakraPetch, sans-serif',
        fontSize: '15px',
        fontStyle: 'bold',
        color,
        stroke: '#060c18',
        strokeThickness: 4,
      })
      .setOrigin(0.5, 0.5)
      .setDepth(12);

    this.tweens.add({
      targets: label,
      y: y - 34,
      alpha: 0,
      duration: 950,
      ease: 'Cubic.Out',
      onComplete: () => label.destroy(),
    });
  }

  public update(_time: number, delta: number): void {
    const dt = Math.min(delta / 1000, 0.05);
    if (!this.paused) {
      this.stepSimulation(dt);
    }
    this.renderBoard();
  }

  private stepSimulation(dt: number): void {
    this.simTime += dt;

    // Animate player interpolation
    if (this.playerMoveT < 1) {
      this.playerMoveT = Math.min(1, this.playerMoveT + dt / 0.13);
    }
    const pPos = this.getInterpolatedPlayerPos();
    this.playerSprite.setPosition(pPos.x, pPos.y);
    this.playerSprite.rotation = Phaser.Math.Angle.RotateTo(
      this.playerSprite.rotation,
      this.playerTargetRot,
      dt * 14,
    );

    // Invulnerability blink
    if (this.invulnTimer > 0) {
      this.invulnTimer = Math.max(0, this.invulnTimer - dt);
      this.playerSprite.setAlpha(Math.sin(this.simTime * 28) > 0 ? 1 : 0.35);
    } else {
      this.playerSprite.setAlpha(1);
    }

    // Tile flash decay
    for (const tile of this.tiles) {
      if (tile.alarmFlash > 0) tile.alarmFlash = Math.max(0, tile.alarmFlash - dt * 2.2);
      if (tile.goodFlash > 0) tile.goodFlash = Math.max(0, tile.goodFlash - dt * 2.5);
      if (tile.swapFlash > 0) tile.swapFlash = Math.max(0, tile.swapFlash - dt * 2.0);
    }

    // Subtle rotation on unlocked exit portal
    if (this.isExitUnlocked()) {
      this.exitSprite.rotation += dt * 0.9;
      this.exitSprite.setAlpha(1);
    } else {
      this.exitSprite.setAlpha(0.45);
    }

    if (this.screen !== 'playing') return;

    // Input polling (keyboard + hardware gamepad)
    this.pollMovementInput(dt);

    // Gadget & shield timers
    const prevJammer = this.jammerTimer > 0;
    const prevScanner = this.scannerTimer > 0;
    if (this.jammerTimer > 0) this.jammerTimer = Math.max(0, this.jammerTimer - dt);
    if (this.scannerTimer > 0) this.scannerTimer = Math.max(0, this.scannerTimer - dt);
    if (this.shiftShieldTimer > 0) this.shiftShieldTimer = Math.max(0, this.shiftShieldTimer - dt);

    // Dynamic 60-second floor shift countdown
    const prevSec = Math.ceil(this.shiftTimer);
    this.shiftTimer -= dt;
    if (this.shiftTimer <= 0) {
      this.shiftTimer = SHIFT_INTERVAL;
      this.rotateFloorNumbers();
    }

    // Drones patrol & chase
    this.updateDrones(dt);

    if (
      Math.ceil(this.shiftTimer) !== prevSec ||
      prevJammer !== (this.jammerTimer > 0) ||
      prevScanner !== (this.scannerTimer > 0)
    ) {
      this.syncHud();
    }
  }

  private pollMovementInput(dt: number): void {
    this.inputCooldown = Math.max(0, this.inputCooldown - dt);
    this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);

    if (this.inputCooldown <= 0) {
      let dc = 0;
      let dr = 0;
      if (this.cursors?.left.isDown || this.wasd?.A.isDown) dc = -1;
      else if (this.cursors?.right.isDown || this.wasd?.D.isDown) dc = 1;
      else if (this.cursors?.up.isDown || this.wasd?.W.isDown) dr = -1;
      else if (this.cursors?.down.isDown || this.wasd?.S.isDown) dr = 1;

      if (dc !== 0 || dr !== 0) {
        this.stepDirection(dc, dr);
        this.inputCooldown = 0.16;
      }
    }

    // Hardware gamepad support
    if (this.gamepadCooldown <= 0 && navigator.getGamepads) {
      const pads = navigator.getGamepads();
      const pad = pads?.[0];
      if (pad) {
        const axX = pad.axes[0] ?? 0;
        const axY = pad.axes[1] ?? 0;
        let dc = 0;
        let dr = 0;
        if (axX < -0.5 || pad.buttons[14]?.pressed) dc = -1;
        else if (axX > 0.5 || pad.buttons[15]?.pressed) dc = 1;
        else if (axY < -0.5 || pad.buttons[12]?.pressed) dr = -1;
        else if (axY > 0.5 || pad.buttons[13]?.pressed) dr = 1;

        if (dc !== 0 || dr !== 0) {
          this.stepDirection(dc, dr);
          this.gamepadCooldown = 0.18;
        }
      }
    }
  }

  private updateDrones(dt: number): void {
    const frozen = this.jammerTimer > 0;
    for (const d of this.drones) {
      if (frozen) {
        d.sprite.setTint(0x38e8ff);
        continue;
      }
      d.sprite.clearTint();
      d.sprite.rotation += dt * 2.2;

      d.buzzTimer -= dt;
      if (d.buzzTimer <= 0) {
        d.buzzTimer = 2.4;
        const distTiles = Math.hypot(d.col - this.playerCol, d.row - this.playerRow);
        if (distTiles <= 3.5) {
          vaultAudio.playDroneBuzz();
        }
      }

      d.moveProgress += dt / d.moveDuration;
      if (d.moveProgress >= 1) {
        d.col = d.targetCol;
        d.row = d.targetRow;
        d.moveProgress = 0;

        // Choose next orthogonal step toward player (avoiding gaps)
        const dirs = [
          { dc: 1, dr: 0 },
          { dc: -1, dr: 0 },
          { dc: 0, dr: 1 },
          { dc: 0, dr: -1 },
        ];
        let best = { col: d.col, row: d.row, dist: Infinity };
        for (const dir of dirs) {
          const nc = d.col + dir.dc;
          const nr = d.row + dir.dr;
          const t = this.getTile(nc, nr);
          if (!t || (t.isGap && !t.isBridged)) continue;
          const dist = Math.abs(nc - this.playerCol) + Math.abs(nr - this.playerRow);
          if (dist < best.dist) {
            best = { col: nc, row: nr, dist };
          }
        }
        d.targetCol = best.col;
        d.targetRow = best.row;
      }

      const from = this.tileCenter(d.col, d.row);
      const to = this.tileCenter(d.targetCol, d.targetRow);
      d.x = Phaser.Math.Linear(from.x, to.x, d.moveProgress);
      d.y = Phaser.Math.Linear(from.y, to.y, d.moveProgress);
      d.sprite.setPosition(d.x, d.y);

      // Collision with player
      const distPx = Math.hypot(d.x - this.playerSprite.x, d.y - this.playerSprite.y);
      if (distPx < this.tileSize * 0.45 && this.invulnTimer <= 0) {
        vaultAudio.playAlarm();
        this.cameras.main.shake(180, 0.008);
        this.spawnFloatText(this.playerSprite.x, this.playerSprite.y - 20, 'DRONE HIT!', '#ff4769');
        this.damagePlayer();
      }
    }
  }

  private renderBoard(): void {
    this.gridGraphics.clear();
    this.laserGraphics.clear();
    this.fxGraphics.clear();

    const bx = this.boardX;
    const by = this.boardY;
    const bs = this.boardSize;
    const ts = this.tileSize;
    const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 5.2);

    // Outer blueprint vault chassis frame
    this.gridGraphics.fillStyle(0x070d1a, 0.92);
    this.gridGraphics.fillRoundedRect(bx - 12, by - 12, bs + 24, bs + 24, 12);
    this.gridGraphics.lineStyle(2, 0x38e8ff, 0.45);
    this.gridGraphics.strokeRoundedRect(bx - 12, by - 12, bs + 24, bs + 24, 12);

    // Draw perimeter emitter indicators along top & left frame
    const level = this.currentLevel();
    level.availableEmitters.forEach((freq, idx) => {
      const meta = EMITTER_META[freq];
      const active = this.activeEmitters.includes(freq);
      const ex = bx + ((idx + 0.5) / level.availableEmitters.length) * bs;
      const ey = by - 12;
      this.laserGraphics.fillStyle(active ? meta.colorNum : 0x1e2c45, active ? 1 : 0.7);
      this.laserGraphics.fillCircle(ex, ey, active ? 6 : 4);
      if (active) {
        this.laserGraphics.lineStyle(2, meta.colorNum, 0.35 + pulse * 0.35);
        this.laserGraphics.strokeCircle(ex, ey, 10 + pulse * 2);
      }
    });

    // Draw 10x10 tiles
    for (const tile of this.tiles) {
      const tx = bx + tile.col * ts;
      const ty = by + tile.row * ts;
      const pad = Math.max(1.5, ts * 0.055);
      const inner = ts - pad * 2;

      if (tile.isGap && !tile.isBridged) {
        // Recessed void gap tile
        this.gridGraphics.fillStyle(0x04070f, 0.95);
        this.gridGraphics.fillRoundedRect(tx + pad, ty + pad, inner, inner, 4);
        this.gridGraphics.lineStyle(1.5, 0xff4769, 0.45);
        this.gridGraphics.strokeRoundedRect(tx + pad, ty + pad, inner, inner, 4);
        // Diagonal caution lines
        this.gridGraphics.lineStyle(1, 0xff4769, 0.25);
        this.gridGraphics.lineBetween(tx + pad + 4, ty + pad + 4, tx + ts - pad - 4, ty + ts - pad - 4);
        this.gridGraphics.lineBetween(tx + ts - pad - 4, ty + pad + 4, tx + pad + 4, ty + ts - pad - 4);
        continue;
      }

      const matches = this.getMatchingEmitters(tile.num);
      const isCommon = matches.length >= 2;
      const isLit = matches.length >= 1;

      // Base dark slate tile
      let fillCol = (tile.col + tile.row) % 2 === 0 ? 0x0f1a2f : 0x122038;
      let fillAlpha = 0.92;
      let borderCol = 0x263c60;
      let borderAlpha = 0.65;
      let borderWidth = 1;

      if (tile.isStart) {
        fillCol = 0x10283d;
        borderCol = 0x38e8ff;
        borderAlpha = 0.85;
        borderWidth = 1.5;
      }

      if (isLit) {
        const primary = EMITTER_META[matches[0]].colorNum;
        fillCol = primary;
        fillAlpha = isCommon ? 0.26 + pulse * 0.08 : 0.15;
        borderCol = isCommon ? 0xffd166 : primary;
        borderAlpha = isCommon ? 0.95 : 0.78;
        borderWidth = isCommon ? 2.2 : 1.5;
      }

      if (tile.alarmFlash > 0) {
        fillCol = 0xff4769;
        fillAlpha = 0.45 * tile.alarmFlash;
        borderCol = 0xff4769;
        borderAlpha = 1;
        borderWidth = 2.5;
      } else if (tile.swapFlash > 0) {
        borderCol = 0xff8a3d;
        borderAlpha = 0.9;
        borderWidth = 2;
      }

      this.gridGraphics.fillStyle(0x0c1528, 0.94);
      this.gridGraphics.fillRoundedRect(tx + pad, ty + pad, inner, inner, 4);
      if (isLit || tile.alarmFlash > 0 || tile.isStart) {
        this.gridGraphics.fillStyle(fillCol, fillAlpha);
        this.gridGraphics.fillRoundedRect(tx + pad, ty + pad, inner, inner, 4);
      }

      this.gridGraphics.lineStyle(borderWidth, borderCol, borderAlpha);
      this.gridGraphics.strokeRoundedRect(tx + pad, ty + pad, inner, inner, 4);

      // Common multiple intersection reticle
      if (isCommon) {
        const c1 = EMITTER_META[matches[0]].colorNum;
        const c2 = EMITTER_META[matches[1]].colorNum;
        const cx = tx + ts / 2;
        const cy = ty + ts / 2;
        this.laserGraphics.lineStyle(1.5, c1, 0.55);
        this.laserGraphics.lineBetween(tx + pad, cy, tx + ts - pad, cy);
        this.laserGraphics.lineStyle(1.5, c2, 0.55);
        this.laserGraphics.lineBetween(cx, ty + pad, cx, ty + ts - pad);

        // Scanner extra highlight
        if (this.scannerTimer > 0) {
          this.fxGraphics.lineStyle(2.5, 0xffd166, 0.65 + pulse * 0.35);
          this.fxGraphics.strokeRoundedRect(tx + 2, ty + 2, ts - 4, ts - 4, 6);
        }
      }

      // Jewel lock / unlock holographic ring
      if (tile.hasJewel && !tile.jewelCollected) {
        const cx = tx + ts / 2;
        const cy = ty + ts / 2;
        const ringColor = isCommon ? 0xffd166 : 0xff3cac;
        this.fxGraphics.lineStyle(isCommon ? 2.5 : 1.8, ringColor, isCommon ? 0.95 : 0.65);
        this.fxGraphics.strokeCircle(cx, cy, ts * (isCommon ? 0.43 + pulse * 0.04 : 0.41));
      }

      // Number color & contrast
      if (isCommon) {
        tile.label.setColor('#ffe599');
      } else if (isLit) {
        tile.label.setColor('#ffffff');
      } else {
        tile.label.setColor('#7b95b5');
      }
    }

    // Draw connecting laser beams for active emitters along rows/cols of their multiples
    this.activeEmitters.forEach((freq, idx) => {
      const meta = EMITTER_META[freq];
      const offset = idx === 0 ? -2 : 2;
      this.laserGraphics.lineStyle(1.2, meta.colorNum, 0.22);
      for (const tile of this.tiles) {
        if (tile.isGap && !tile.isBridged) continue;
        if (tile.num % freq !== 0) continue;
        const cx = bx + (tile.col + 0.5) * ts;
        const cy = by + (tile.row + 0.5) * ts;
        // Connect to right or down neighbor if also a multiple of same freq
        const right = this.getTile(tile.col + 1, tile.row);
        if (right && right.num % freq === 0 && (!right.isGap || right.isBridged)) {
          this.laserGraphics.lineBetween(cx, cy + offset, cx + ts, cy + offset);
        }
        const down = this.getTile(tile.col, tile.row + 1);
        if (down && down.num % freq === 0 && (!down.isGap || down.isBridged)) {
          this.laserGraphics.lineBetween(cx + offset, cy, cx + offset, cy + ts);
        }
      }
    });

    // Jammer EMP ring around player
    if (this.jammerTimer > 0) {
      this.fxGraphics.lineStyle(2.5, 0x38e8ff, 0.5 + pulse * 0.4);
      this.fxGraphics.strokeCircle(this.playerSprite.x, this.playerSprite.y, ts * (0.62 + pulse * 0.1));
    }
  }

  private syncHud(): void {
    const level = this.currentLevel();
    const jewelsTotal = level.jewelNumbers.length;
    const jewelsCollected = this.tiles.filter((t) => t.hasJewel && t.jewelCollected).length;
    const accuracy = this.totalSteps > 0 ? (this.validSteps / this.totalSteps) * 100 : 100;

    this.hud.sync({
      screen: this.screen,
      level,
      levelIndex: this.levelIndex,
      totalLevels: VAULT_LEVELS.length,
      jewelsCollected,
      jewelsTotal,
      lives: this.lives,
      maxLives: MAX_LIVES,
      score: this.score,
      highScore: Math.max(this.highScore, this.score),
      accuracy,
      shiftTimer: this.shiftTimer,
      activeEmitters: [...this.activeEmitters],
      gadgets: { ...this.gadgets },
      jammerActive: this.jammerTimer > 0,
      scannerActive: this.scannerTimer > 0,
      exitUnlocked: this.isExitUnlocked(),
      muted: vaultAudio.isMuted(),
    });
  }

  private registerWindowHandle(): void {
    const scene = this;
    window.game = {
      get state() {
        const level = scene.currentLevel();
        const tile = scene.getTile(scene.playerCol, scene.playerRow);
        const jewelsCollected = scene.tiles.filter((t) => t.hasJewel && t.jewelCollected).length;
        return {
          screen: scene.screen,
          score: scene.score,
          highScore: Math.max(scene.highScore, scene.score),
          lives: scene.lives,
          level: scene.levelIndex + 1,
          totalLevels: VAULT_LEVELS.length,
          jewelsCollected,
          jewelsTotal: level.jewelNumbers.length,
          activeEmitters: [...scene.activeEmitters],
          shiftTimer: Math.round(scene.shiftTimer * 100) / 100,
          droneCount: scene.drones.length,
          jammerRemaining: Math.round(scene.jammerTimer * 100) / 100,
          scannerRemaining: Math.round(scene.scannerTimer * 100) / 100,
          player: {
            col: scene.playerCol,
            row: scene.playerRow,
            tileNumber: tile?.num ?? 1,
            x: Math.round(scene.playerSprite.x),
            y: Math.round(scene.playerSprite.y),
          },
        };
      },
      sim(seconds: number) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
        scene.renderBoard();
      },
      pause() {
        scene.paused = true;
      },
      resume() {
        scene.paused = false;
      },
      startGame() {
        scene.startNewHeist();
      },
      restartLevel() {
        scene.loadLevel(scene.levelIndex, false);
      },
      toggleEmitter(freq: Frequency) {
        scene.toggleEmitter(freq);
      },
      useGadget(gadget: 'jammer' | 'prism' | 'scanner') {
        return scene.useGadget(gadget);
      },
      stepDirection(dc: number, dr: number) {
        return scene.stepDirection(dc, dr);
      },
    };
  }
}
