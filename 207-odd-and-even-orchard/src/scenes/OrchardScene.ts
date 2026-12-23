import Phaser from 'phaser';
import { loadState, saveState } from '@pillowfort/web-kit/platform';
import { ROUNDS, STORAGE_HIGH_SCORE_KEY, UPGRADES, VIPS } from '../config';
import { orchardAudio } from '../audio';
import { bus } from '../events';
import type {
  BasketData,
  GameStateSnapshot,
  JamState,
  Parity,
  ScreenState,
  UpgradeId,
  UpgradesOwned,
  VipId,
  VipOrder,
  WeatherType,
} from '../types';

interface BasketVisual {
  data: BasketData;
  container: Phaser.GameObjects.Container;
  badgeBg: Phaser.GameObjects.Graphics;
  badgeText: Phaser.GameObjects.Text;
  leafCover: Phaser.GameObjects.Image;
  frostOverlay: Phaser.GameObjects.Graphics;
  rainRing: Phaser.GameObjects.Graphics;
  vipHalo: Phaser.GameObjects.Graphics;
  selectRing: Phaser.GameObjects.Graphics;
}

interface SquirrelEntity {
  sprite: Phaser.GameObjects.Image;
  targetX: number;
  targetY: number;
  speed: number;
  alive: boolean;
}

interface WeatherParticle {
  sprite: Phaser.GameObjects.Image | Phaser.GameObjects.Rectangle;
  vx: number;
  vy: number;
  rotSpeed: number;
}

export class OrchardScene extends Phaser.Scene {
  // Layout metrics (normalized in viewport pixels)
  private viewW = 1280;
  private viewH = 720;
  private yardRect = new Phaser.Geom.Rectangle(160, 110, 960, 440);
  private beltY = 230;
  private evenChutePos = { x: 185, y: 360 };
  private oddChutePos = { x: 1095, y: 360 };

  // World visuals
  private bgImage!: Phaser.GameObjects.Image;
  private beltGraphics!: Phaser.GameObjects.Graphics;
  private beltOffset = 0;
  private evenChuteContainer!: Phaser.GameObjects.Container;
  private oddChuteContainer!: Phaser.GameObjects.Container;
  private gateArchGraphics!: Phaser.GameObjects.Graphics;
  private keeperSprite!: Phaser.GameObjects.Image;
  private keeperTarget: { x: number; y: number } | null = null;
  private carriedIcon!: Phaser.GameObjects.Container;
  private weatherTint!: Phaser.GameObjects.Rectangle;

  // Dynamic entities
  private baskets: BasketVisual[] = [];
  private squirrels: SquirrelEntity[] = [];
  private weatherParticles: WeatherParticle[] = [];
  private nextBasketId = 1;

  // Simulation state
  private screen: ScreenState = 'title';
  private round = 1;
  private score = 0;
  private highScore = 0;
  private coins = 0;
  private streak = 0;
  private lives = 3;
  private maxLives = 3;
  private sortedThisRound = 0;
  private goalThisRound = 6;
  private totalSorted = 0;
  private totalMistakes = 0;
  private victory = false;
  private weather: WeatherType = 'sunny';
  private weatherTimer = 0;
  private weatherIdx = 0;
  private activeBasketId: number | null = null;
  private carryingBasketId: number | null = null;
  private vipOrder: VipOrder | null = null;
  private vipSpawnedThisRound = false;
  private jam: JamState | null = null;
  private upgrades: UpgradesOwned = { turbo: false, horseshoe: false, braces: false };
  private spawnTimer = 0;
  private paused = false;

  // Input keys
  private cursors!: Phaser.Types.Input.Keyboard.CursorKeys;
  private wasd!: {
    w: Phaser.Input.Keyboard.Key;
    a: Phaser.Input.Keyboard.Key;
    s: Phaser.Input.Keyboard.Key;
    d: Phaser.Input.Keyboard.Key;
    e: Phaser.Input.Keyboard.Key;
    o: Phaser.Input.Keyboard.Key;
    one: Phaser.Input.Keyboard.Key;
    two: Phaser.Input.Keyboard.Key;
    space: Phaser.Input.Keyboard.Key;
    enter: Phaser.Input.Keyboard.Key;
  };
  private gamepadPrevSort = false;

  // Bound listener refs for clean teardown
  private onResizeBound?: (gameSize: Phaser.Structs.Size) => void;
  private busHandlers: Array<{ event: keyof typeof bus extends never ? string : any; fn: (...args: any[]) => void }> = [];

  constructor() {
    super({ key: 'OrchardScene' });
  }

  preload(): void {
    this.load.image('orchard_bg', 'assets/backgrounds/orchard_bg.png');
    this.load.image('keeper_cart', 'assets/sprites/keeper_cart.png');
    this.load.image('basket', 'assets/sprites/basket.png');
    this.load.image('apple_red', 'assets/sprites/apple_red.png');
    this.load.image('apple_gold', 'assets/sprites/apple_gold.png');
    this.load.image('squirrel', 'assets/sprites/squirrel.png');
    this.load.image('leaf_gold', 'assets/sprites/leaf_gold.png');
    this.load.image('twin_crate', 'assets/sprites/twin_crate.png');
    this.load.image('cider_press', 'assets/sprites/cider_press.png');
  }

  create(): void {
    // Reset per-run flags cleanly
    this.baskets = [];
    this.squirrels = [];
    this.weatherParticles = [];
    this.nextBasketId = 1;
    this.paused = false;
    this.screen = 'title';

    // Load saved high score asynchronously
    loadState<number>(STORAGE_HIGH_SCORE_KEY, 0).then((val) => {
      if (Number.isFinite(val) && val > this.highScore) {
        this.highScore = val;
        this.emitState();
      }
    });

    // Background
    this.bgImage = this.add.image(0, 0, 'orchard_bg').setOrigin(0.5, 0.5).setDepth(0);

    // Belt & Sorting Gate Graphics
    this.beltGraphics = this.add.graphics().setDepth(2);
    this.gateArchGraphics = this.add.graphics().setDepth(3);

    // EVEN & ODD Chute Stations
    this.evenChuteContainer = this.createChuteStation('even');
    this.oddChuteContainer = this.createChuteStation('odd');

    // Player Orchard Keeper & Cart
    this.keeperSprite = this.add
      .image(640, 420, 'keeper_cart')
      .setDepth(12)
      .setOrigin(0.5, 0.5);

    this.carriedIcon = this.add.container(0, 0).setDepth(13).setVisible(false);
    const carriedBasketImg = this.add.image(0, 0, 'basket').setDisplaySize(44, 44);
    const carriedAppleImg = this.add.image(0, -2, 'apple_red').setDisplaySize(22, 22);
    this.carriedIcon.add([carriedBasketImg, carriedAppleImg]);

    // Weather atmospheric tint
    this.weatherTint = this.add
      .rectangle(0, 0, 1280, 720, 0x000000, 0)
      .setOrigin(0, 0)
      .setDepth(18);

    // Ambient falling autumn leaves
    this.spawnInitialWeatherParticles();

    // Pointer input for steering cart & clicking world
    this.input.on('pointerdown', (pointer: Phaser.Input.Pointer) => {
      orchardAudio.unlockAndStartBgm();
      if (this.screen === 'playing' || this.screen === 'jammed') {
        // Check if clicking a squirrel first
        for (const sq of this.squirrels) {
          if (sq.alive && Phaser.Math.Distance.Between(pointer.x, pointer.y, sq.sprite.x, sq.sprite.y) < 46) {
            this.shooSquirrel(sq);
            return;
          }
        }
        // Check if clicking a basket
        if (this.screen === 'playing') {
          for (const b of this.baskets) {
            if (Phaser.Math.Distance.Between(pointer.x, pointer.y, b.data.x, b.data.y) < 48) {
              this.interactWithBasket(b);
              return;
            }
          }
          // Check if clicking EVEN or ODD chutes directly on canvas
          if (Phaser.Math.Distance.Between(pointer.x, pointer.y, this.evenChutePos.x, this.evenChutePos.y) < 74) {
            this.sortActiveBasket('even');
            return;
          }
          if (Phaser.Math.Distance.Between(pointer.x, pointer.y, this.oddChutePos.x, this.oddChutePos.y) < 74) {
            this.sortActiveBasket('odd');
            return;
          }
        }
        // Otherwise steer cart toward pointer inside yard
        this.keeperTarget = {
          x: Phaser.Math.Clamp(pointer.x, this.yardRect.left + 40, this.yardRect.right - 40),
          y: Phaser.Math.Clamp(pointer.y, this.yardRect.top + 36, this.yardRect.bottom - 36),
        };
      }
    });

    this.input.on('pointermove', (pointer: Phaser.Input.Pointer) => {
      if (pointer.isDown && (this.screen === 'playing' || this.screen === 'jammed')) {
        this.keeperTarget = {
          x: Phaser.Math.Clamp(pointer.x, this.yardRect.left + 40, this.yardRect.right - 40),
          y: Phaser.Math.Clamp(pointer.y, this.yardRect.top + 36, this.yardRect.bottom - 36),
        };
      }
    });

    // Keyboard bindings
    if (this.input.keyboard) {
      this.cursors = this.input.keyboard.createCursorKeys();
      this.wasd = {
        w: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.W),
        a: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.A),
        s: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.S),
        d: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.D),
        e: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.E),
        o: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.O),
        one: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ONE),
        two: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.TWO),
        space: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.SPACE),
        enter: this.input.keyboard.addKey(Phaser.Input.Keyboard.KeyCodes.ENTER),
      };

      this.wasd.e.on('down', () => {
        if (this.screen === 'playing') this.sortActiveBasket('even');
        else if (this.screen === 'jammed' && this.jam?.phase === 'puzzle') this.answerJamPuzzle('even');
      });
      this.wasd.one.on('down', () => {
        if (this.screen === 'playing') this.sortActiveBasket('even');
        else if (this.screen === 'jammed' && this.jam?.phase === 'puzzle') this.answerJamPuzzle('even');
      });
      this.wasd.o.on('down', () => {
        if (this.screen === 'playing') this.sortActiveBasket('odd');
        else if (this.screen === 'jammed' && this.jam?.phase === 'puzzle') this.answerJamPuzzle('odd');
      });
      this.wasd.two.on('down', () => {
        if (this.screen === 'playing') this.sortActiveBasket('odd');
        else if (this.screen === 'jammed' && this.jam?.phase === 'puzzle') this.answerJamPuzzle('odd');
      });
      this.wasd.space.on('down', () => {
        orchardAudio.unlockAndStartBgm();
        if (this.screen === 'title') this.startNewGame();
        else if (this.screen === 'jammed') this.handleUnjamTap();
        else if (this.screen === 'playing') this.pairTwoActive();
      });
      this.wasd.enter.on('down', () => {
        orchardAudio.unlockAndStartBgm();
        if (this.screen === 'title') this.startNewGame();
        else if (this.screen === 'upgrade') this.startNextRound();
        else if (this.screen === 'gameover') this.startNewGame();
      });
    }

    // Bind UI EventBus handlers
    this.bindBus('ui:start', () => this.startNewGame());
    this.bindBus('ui:sort', (choice: Parity) => this.sortActiveBasket(choice));
    this.bindBus('ui:pairTwo', () => this.pairTwoActive());
    this.bindBus('ui:pairAll', () => this.pairAllActive());
    this.bindBus('ui:unjamTap', () => this.handleUnjamTap());
    this.bindBus('ui:puzzleAnswer', (choice: Parity) => this.answerJamPuzzle(choice));
    this.bindBus('ui:buyUpgrade', (id: UpgradeId) => this.buyUpgrade(id));
    this.bindBus('ui:nextRound', () => this.startNextRound());
    this.bindBus('ui:restart', () => this.startNewGame());

    // Initial responsive layout + resize listener
    this.layout(this.scale.width, this.scale.height);
    this.onResizeBound = (gameSize: Phaser.Structs.Size) => {
      this.layout(gameSize.width, gameSize.height);
    };
    this.scale.on('resize', this.onResizeBound);

    this.events.once('shutdown', () => {
      if (this.onResizeBound) {
        this.scale.off('resize', this.onResizeBound);
      }
      for (const h of this.busHandlers) {
        bus.off(h.event, h.fn);
      }
      this.busHandlers = [];
    });

    this.emitState();
  }

  private bindBus<K extends keyof import('../events').OrchardEvents>(
    event: K,
    fn: (...args: any[]) => void,
  ): void {
    bus.on(event, fn as any);
    this.busHandlers.push({ event, fn });
  }

  private createChuteStation(parity: Parity): Phaser.GameObjects.Container {
    const container = this.add.container(0, 0).setDepth(5);
    const isEven = parity === 'even';
    const plate = this.add.graphics();
    const fillCol = isEven ? 0x3b7a2a : 0xa82a1e;
    const trimCol = isEven ? 0x73c959 : 0xe86c4f;

    plate.fillStyle(0x4e2b16, 1);
    plate.fillRoundedRect(-64, -56, 128, 112, 16);
    plate.fillStyle(fillCol, 1);
    plate.fillRoundedRect(-58, -50, 116, 100, 12);
    plate.lineStyle(3, trimCol, 1);
    plate.strokeRoundedRect(-56, -48, 112, 96, 11);

    const icon = this.add
      .image(0, -10, isEven ? 'twin_crate' : 'cider_press')
      .setDisplaySize(64, 64);

    const title = this.add
      .text(0, 32, isEven ? 'EVEN CHUTE' : 'ODD CHUTE', {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: '16px',
        color: '#fff8e7',
        stroke: '#3a1f0f',
        strokeThickness: 4,
      })
      .setOrigin(0.5);

    container.add([plate, icon, title]);
    return container;
  }

  private layout(w: number, h: number): void {
    this.viewW = Math.max(320, w);
    this.viewH = Math.max(240, h);

    // Cover background proportionally
    if (this.bgImage) {
      const scaleX = this.viewW / this.bgImage.width;
      const scaleY = this.viewH / this.bgImage.height;
      const scale = Math.max(scaleX, scaleY);
      this.bgImage.setPosition(this.viewW / 2, this.viewH / 2).setScale(scale);
    }

    // Reserve safe top HUD and bottom workbench area
    const topSafe = Math.max(66, this.viewH * 0.11);
    const bottomSafe = Math.max(118, this.viewH * 0.22);
    const sideMargin = Math.max(28, this.viewW * 0.08);
    const yardW = Math.max(260, this.viewW - sideMargin * 2);
    const yardH = Math.max(140, this.viewH - topSafe - bottomSafe);
    this.yardRect.setTo(sideMargin, topSafe, yardW, yardH);

    this.beltY = this.yardRect.top + this.yardRect.height * 0.34;
    const chuteInset = Math.min(82, yardW * 0.14);
    this.evenChutePos = {
      x: this.yardRect.left + chuteInset,
      y: this.yardRect.top + this.yardRect.height * 0.72,
    };
    this.oddChutePos = {
      x: this.yardRect.right - chuteInset,
      y: this.yardRect.top + this.yardRect.height * 0.72,
    };

    const chuteScale = Phaser.Math.Clamp(Math.min(this.viewW / 1100, this.viewH / 640), 0.68, 1.05);
    this.evenChuteContainer?.setPosition(this.evenChutePos.x, this.evenChutePos.y).setScale(chuteScale);
    this.oddChuteContainer?.setPosition(this.oddChutePos.x, this.oddChutePos.y).setScale(chuteScale);

    const keeperScale = Phaser.Math.Clamp(Math.min(this.viewW / 1280, this.viewH / 720) * 0.34, 0.22, 0.36);
    if (this.keeperSprite) {
      this.keeperSprite.setScale(keeperScale);
      this.keeperSprite.x = Phaser.Math.Clamp(this.keeperSprite.x, this.yardRect.left + 40, this.yardRect.right - 40);
      this.keeperSprite.y = Phaser.Math.Clamp(this.keeperSprite.y, this.yardRect.top + 40, this.yardRect.bottom - 30);
    }

    if (this.weatherTint) {
      this.weatherTint.setSize(this.viewW, this.viewH);
    }

    this.drawBeltAndGate();
  }

  private drawBeltAndGate(): void {
    if (!this.beltGraphics || !this.gateArchGraphics) return;

    const g = this.beltGraphics;
    g.clear();

    const bx = this.yardRect.left + 12;
    const bw = this.yardRect.width - 24;
    const bh = 68;
    const by = this.beltY - bh / 2;

    // Conveyor outer wooden frame
    g.fillStyle(0x4e2b16, 1);
    g.fillRoundedRect(bx - 4, by - 6, bw + 8, bh + 12, 14);
    g.fillStyle(this.weather === 'frosty' ? 0x6ea8cc : 0x7d4723, 1);
    g.fillRoundedRect(bx, by, bw, bh, 10);

    // Animated wooden conveyor slats
    const slatSpacing = 34;
    const slatColor = this.weather === 'frosty' ? 0x9fd1eb : 0xa36434;
    g.fillStyle(slatColor, 1);
    const offset = this.beltOffset % slatSpacing;
    for (let sx = bx + offset; sx < bx + bw - 10; sx += slatSpacing) {
      g.fillRoundedRect(sx, by + 6, 18, bh - 12, 4);
    }

    // Sorting Gate Arch in the center of the belt
    const gate = this.gateArchGraphics;
    gate.clear();
    const gx = this.yardRect.centerX;
    gate.fillStyle(0x4e2b16, 0.9);
    gate.fillRoundedRect(gx - 54, by - 16, 108, 16, 6);
    gate.fillStyle(0xe6a817, 1);
    gate.fillRoundedRect(gx - 48, by - 13, 96, 10, 4);
  }

  // --- Public Game Lifecycle ---

  public startNewGame(): void {
    this.round = 1;
    this.score = 0;
    this.coins = 20;
    this.streak = 0;
    this.maxLives = 3;
    this.lives = 3;
    this.totalSorted = 0;
    this.totalMistakes = 0;
    this.victory = false;
    this.upgrades = { turbo: false, horseshoe: false, braces: false };
    this.beginRound(1);
  }

  private beginRound(roundNum: number): void {
    this.clearBaskets();
    this.clearSquirrels();
    this.jam = null;
    this.carryingBasketId = null;
    this.activeBasketId = null;
    this.carriedIcon.setVisible(false);

    const cfg = ROUNDS[Math.min(roundNum - 1, ROUNDS.length - 1)];
    this.round = roundNum;
    this.sortedThisRound = 0;
    this.goalThisRound = cfg.goal;
    this.weatherIdx = 0;
    this.setWeather(cfg.weatherSchedule[0]);
    this.weatherTimer = 11;
    this.vipSpawnedThisRound = false;
    this.vipOrder = null;
    this.spawnTimer = 0.2;
    this.screen = 'playing';

    // Center keeper in lower yard
    this.keeperSprite.setPosition(this.yardRect.centerX, this.yardRect.top + this.yardRect.height * 0.74);
    this.keeperTarget = null;

    // Spawn first 2 baskets immediately so play starts briskly
    this.spawnBasket(0);
    this.spawnBasket(1);

    bus.emit('toast:show', `Round ${this.round}: ${cfg.title}!`, 'good');
    this.emitState();
  }

  private startNextRound(): void {
    if (this.round >= ROUNDS.length) {
      this.victory = true;
      this.screen = 'gameover';
      this.saveHighScoreIfNeeded();
      this.emitState();
      return;
    }
    this.beginRound(this.round + 1);
  }

  private setWeather(w: WeatherType): void {
    this.weather = w;
    if (w === 'frosty') {
      this.weatherTint.setFillStyle(0x7cc8f5, 0.14);
      bus.emit('toast:show', 'Frosty Conveyors! Tap icy baskets to thaw!', 'warn');
    } else if (w === 'leaf_gust') {
      this.weatherTint.setFillStyle(0xe89b3c, 0.1);
      bus.emit('toast:show', 'Golden Leaf Gusts! Count & pair the apples!', 'warn');
    } else if (w === 'rain') {
      this.weatherTint.setFillStyle(0x4679b5, 0.12);
      bus.emit('toast:show', 'Gentle Rain Showers! Clean apples worth 2x!', 'vip');
    } else {
      this.weatherTint.setFillStyle(0x000000, 0);
    }
    this.drawBeltAndGate();
    this.emitState();
  }

  private spawnBasket(initialSlot?: number): void {
    if (this.baskets.length >= 3) return;
    const cfg = ROUNDS[Math.min(this.round - 1, ROUNDS.length - 1)];

    // Decide if this basket is a VIP order (trigger around halfway through the round)
    let isVip = false;
    let vipId: VipId | null = null;
    if (!this.vipSpawnedThisRound && this.sortedThisRound >= Math.floor(cfg.goal / 2) - 1 && initialSlot === undefined) {
      this.vipSpawnedThisRound = true;
      isVip = true;
      vipId = cfg.vipId;
      const vipCfg = VIPS[vipId];
      this.vipOrder = {
        vipId,
        name: vipCfg.name,
        quote: vipCfg.quote,
        targetParity: vipCfg.targetParity,
        bonusPoints: vipCfg.bonusPoints,
        fulfilled: false,
      };
      orchardAudio.play('vip_bell');
      bus.emit('toast:show', `${vipCfg.name} arrived with a custom order!`, 'vip');
    }

    const isSumTest =
      (isVip && vipId === 'ranger') ||
      (cfg.sumChance > 0 && Math.random() < cfg.sumChance);

    let countA = Phaser.Math.Between(cfg.minCount, cfg.maxCount);
    let countB = 0;

    if (isSumTest) {
      countA = Phaser.Math.Between(2, Math.min(8, Math.ceil(cfg.maxCount / 2)));
      countB = Phaser.Math.Between(2, Math.min(8, Math.ceil(cfg.maxCount / 2)));
    }

    // Match VIP parity preference if Grandma (even) or Baron (odd)
    if (isVip && vipId === 'grandma' && (countA + countB) % 2 !== 0) {
      countA += 1;
    } else if (isVip && vipId === 'baron' && (countA + countB) % 2 === 0) {
      countA += 1;
    }

    const total = countA + countB;
    const parity: Parity = total % 2 === 0 ? 'even' : 'odd';

    const startX =
      initialSlot !== undefined
        ? this.yardRect.left + 120 + (1 - initialSlot) * 150
        : this.yardRect.left + 58;

    const data: BasketData = {
      id: this.nextBasketId++,
      countA,
      countB,
      isSumTest,
      total,
      parity,
      pairedCount: 0,
      frostHits: this.weather === 'frosty' ? 2 : 0,
      rainBonus: this.weather === 'rain',
      leafObscured: this.weather === 'leaf_gust',
      vipId,
      x: startX,
      y: this.beltY,
      slotIndex: this.baskets.length,
    };

    const visual = this.buildBasketVisual(data);
    this.baskets.push(visual);

    if (this.activeBasketId === null) {
      this.activeBasketId = data.id;
    }
    this.refreshBasketHighlights();
    this.emitState();
  }

  private buildBasketVisual(data: BasketData): BasketVisual {
    const container = this.add.container(data.x, data.y).setDepth(8);

    // Selection ring
    const selectRing = this.add.graphics();
    container.add(selectRing);

    // VIP Golden Halo
    const vipHalo = this.add.graphics();
    if (data.vipId) {
      vipHalo.lineStyle(4, 0xffd24c, 1);
      vipHalo.strokeCircle(0, 0, 40);
    }
    container.add(vipHalo);

    // Rain sparkle ring
    const rainRing = this.add.graphics();
    if (data.rainBonus) {
      rainRing.lineStyle(3, 0x67c7ff, 0.9);
      rainRing.strokeCircle(0, 0, 36);
    }
    container.add(rainRing);

    // Wicker Basket sprite
    const basketImg = this.add.image(0, 0, 'basket').setDisplaySize(68, 68);
    container.add(basketImg);

    // Render miniature apples inside the basket visually!
    const displayApples = Math.min(data.total, 12);
    for (let i = 0; i < displayApples; i++) {
      const ring = i < 4 ? 0 : 1;
      const angle = ring === 0 ? (i / Math.min(4, displayApples)) * Math.PI * 2 : ((i - 4) / Math.max(1, displayApples - 4)) * Math.PI * 2;
      const rad = ring === 0 ? (displayApples === 1 ? 0 : 9) : 18;
      const ax = Math.cos(angle) * rad;
      const ay = Math.sin(angle) * rad;
      const key = data.isSumTest && i >= Math.ceil((data.countA / data.total) * displayApples) ? 'apple_gold' : 'apple_red';
      const mini = this.add.image(ax, ay, key).setDisplaySize(16, 16);
      container.add(mini);
    }

    // Frost ice overlay
    const frostOverlay = this.add.graphics();
    if (data.frostHits > 0) {
      frostOverlay.fillStyle(0x9be2ff, 0.55);
      frostOverlay.fillCircle(0, 0, 32);
      frostOverlay.lineStyle(3, 0xe8f9ff, 0.9);
      frostOverlay.strokeCircle(0, 0, 32);
    }
    container.add(frostOverlay);

    // Wooden Number Badge
    const badgeBg = this.add.graphics();
    badgeBg.fillStyle(0x4e2b16, 1);
    badgeBg.fillRoundedRect(-26, -48, 52, 24, 8);
    badgeBg.fillStyle(data.isSumTest ? 0xf2be54 : 0xfff6e0, 1);
    badgeBg.fillRoundedRect(-23, -45, 46, 18, 6);
    container.add(badgeBg);

    const badgeLabel = data.isSumTest ? `${data.countA}+${data.countB}` : String(data.total);
    const badgeText = this.add
      .text(0, -36, badgeLabel, {
        fontFamily: 'Lilita One, sans-serif',
        fontSize: data.isSumTest ? '13px' : '15px',
        color: '#3a1f0f',
      })
      .setOrigin(0.5);
    container.add(badgeText);

    // Leaf Gust cover over badge
    const leafCover = this.add
      .image(0, -36, 'leaf_gold')
      .setDisplaySize(38, 38)
      .setAngle(Phaser.Math.Between(-25, 25))
      .setVisible(data.leafObscured);
    container.add(leafCover);

    return {
      data,
      container,
      badgeBg,
      badgeText,
      leafCover,
      frostOverlay,
      rainRing,
      vipHalo,
      selectRing,
    };
  }

  private refreshBasketHighlights(): void {
    for (const b of this.baskets) {
      b.selectRing.clear();
      if (b.data.id === this.activeBasketId) {
        b.selectRing.lineStyle(4, 0xfff08a, 1);
        b.selectRing.strokeCircle(0, 0, 38);
      }
      b.frostOverlay.setVisible(b.data.frostHits > 0);
      b.leafCover.setVisible(b.data.leafObscured);
    }
  }

  private interactWithBasket(b: BasketVisual): void {
    this.activeBasketId = b.data.id;
    if (b.data.frostHits > 0) {
      this.crackFrost(b);
      return;
    }
    this.carryingBasketId = b.data.id;
    this.carriedIcon.setVisible(true);
    orchardAudio.play('pop');
    this.refreshBasketHighlights();
    this.emitState();
  }

  private crackFrost(b: BasketVisual): void {
    b.data.frostHits = Math.max(0, b.data.frostHits - 1);
    orchardAudio.play('frost_crack');
    this.spawnBurst(b.data.x, b.data.y, 0xa8e6ff, 8);
    if (b.data.frostHits === 0) {
      bus.emit('toast:show', 'Frost cracked! Ready to sort!', 'good');
    }
    this.refreshBasketHighlights();
    this.emitState();
  }

  private getActiveBasket(): BasketVisual | null {
    if (this.baskets.length === 0) return null;
    if (this.activeBasketId !== null) {
      const found = this.baskets.find((b) => b.data.id === this.activeBasketId);
      if (found) return found;
    }
    // Default to the furthest-along basket on the conveyor
    let front = this.baskets[0];
    for (const b of this.baskets) {
      if (b.data.x > front.data.x) front = b;
    }
    this.activeBasketId = front.data.id;
    this.refreshBasketHighlights();
    return front;
  }

  private pairTwoActive(): void {
    const b = this.getActiveBasket();
    if (!b) return;
    if (b.data.frostHits > 0) {
      this.crackFrost(b);
      return;
    }
    if (b.data.pairedCount + 2 <= b.data.total) {
      b.data.pairedCount += 2;
      orchardAudio.play('pair', 0.95 + (b.data.pairedCount / Math.max(2, b.data.total)) * 0.25);
      this.spawnBurst(b.data.x, b.data.y, 0xffd24c, 5);
      this.emitState();
    } else {
      orchardAudio.play('pop', 1.15);
    }
  }

  private pairAllActive(): void {
    const b = this.getActiveBasket();
    if (!b) return;
    if (b.data.frostHits > 0) {
      this.crackFrost(b);
      return;
    }
    const maxPairs = Math.floor(b.data.total / 2) * 2;
    if (b.data.pairedCount < maxPairs) {
      b.data.pairedCount = maxPairs;
      orchardAudio.play('pair', 1.15);
      this.spawnBurst(b.data.x, b.data.y, 0xffe266, 10);
      this.emitState();
    }
  }

  public sortActiveBasket(choice: Parity): void {
    if (this.screen !== 'playing') return;
    const b = this.getActiveBasket();
    if (!b) return;

    if (b.data.frostHits > 0) {
      this.crackFrost(b);
      return;
    }

    const correct = b.data.parity === choice;
    const chutePos = choice === 'even' ? this.evenChutePos : this.oddChutePos;

    if (correct) {
      this.handleCorrectSort(b, chutePos);
    } else {
      this.handleWrongSortJam(b, choice, chutePos);
    }
  }

  private handleCorrectSort(b: BasketVisual, chutePos: { x: number; y: number }): void {
    orchardAudio.play('chute_good');
    this.streak += 1;
    this.sortedThisRound += 1;
    this.totalSorted += 1;

    const mult = this.upgrades.horseshoe
      ? Math.min(4, 1 + Math.floor(this.streak / 2))
      : Math.min(4, 1 + Math.floor(this.streak / 3));

    let pts = 100 * mult;
    if (b.data.isSumTest) pts += 50;
    if (b.data.rainBonus) pts *= 2;
    if (this.upgrades.turbo) pts = Math.round(pts * 1.2);

    let coinsEarned = 10 + (b.data.rainBonus ? 5 : 0);

    // VIP Bonus check
    if (b.data.vipId && this.vipOrder && !this.vipOrder.fulfilled) {
      this.vipOrder.fulfilled = true;
      pts += this.vipOrder.bonusPoints;
      coinsEarned += 20;
      orchardAudio.play('vip_bell');
      bus.emit('toast:show', `${this.vipOrder.name} thrilled! +${pts} pts!`, 'vip');
    } else {
      const ruleExplain = b.data.isSumTest
        ? `${b.data.countA}+${b.data.countB}=${b.data.total} is ${b.data.parity.toUpperCase()}! +${pts}`
        : `${b.data.total} is ${b.data.parity.toUpperCase()}! +${pts}`;
      bus.emit('toast:show', ruleExplain, 'good');
    }

    this.score += pts;
    this.coins += coinsEarned;
    this.saveHighScoreIfNeeded();

    // Celebratory animation & particles at chute
    this.spawnBurst(chutePos.x, chutePos.y, b.data.parity === 'even' ? 0x73e05a : 0xffaa33, 14);
    this.tweens.add({
      targets: b.data.parity === 'even' ? this.evenChuteContainer : this.oddChuteContainer,
      scaleX: '+=0.1',
      scaleY: '+=0.1',
      duration: 110,
      yoyo: true,
    });

    this.removeBasket(b.data.id);

    // Check round completion
    if (this.sortedThisRound >= this.goalThisRound) {
      this.completeRound();
    } else {
      if (this.baskets.length < 2) {
        this.spawnBasket();
      }
      this.emitState();
    }
  }

  private handleWrongSortJam(b: BasketVisual, chosen: Parity, chutePos: { x: number; y: number }): void {
    orchardAudio.play('jam_clang');
    this.cameras.main.shake(220, 0.008);
    this.streak = 0;
    this.totalMistakes += 1;
    this.lives = Math.max(0, this.lives - 1);

    this.spawnBurst(chutePos.x, chutePos.y, 0xff4433, 16);

    const pairs = Math.floor(b.data.total / 2);
    const reason =
      b.data.parity === 'odd'
        ? `${b.data.total} apples = ${pairs} pairs + 1 leftover → ODD! (Jammed the ${chosen.toUpperCase()} chute!)`
        : `${b.data.total} apples = ${pairs} full pairs (0 leftover) → EVEN! (Jammed the ${chosen.toUpperCase()} chute!)`;

    this.removeBasket(b.data.id);

    if (this.lives <= 0) {
      this.victory = false;
      this.screen = 'gameover';
      this.saveHighScoreIfNeeded();
      this.emitState();
      return;
    }

    const tapsNeeded = this.upgrades.braces ? 4 : 7;
    const pNum = Phaser.Math.Between(3, 13);
    this.jam = {
      active: true,
      reason,
      progress: 0,
      tapsNeeded,
      tapsDone: 0,
      phase: 'tapping',
      puzzle: {
        number: pNum,
        parity: pNum % 2 === 0 ? 'even' : 'odd',
        prompt: `Quick Gate Fix: Is ${pNum} EVEN or ODD?`,
      },
      squirrelsActive: 2,
    };

    this.screen = 'jammed';
    this.spawnSquirrels(2);
    this.emitState();
  }

  private spawnSquirrels(count: number): void {
    this.clearSquirrels();
    for (let i = 0; i < count; i++) {
      const fromLeft = i % 2 === 0;
      const sx = fromLeft ? this.yardRect.left + 20 : this.yardRect.right - 20;
      const sy = Phaser.Math.Between(Math.floor(this.yardRect.top + 40), Math.floor(this.yardRect.bottom - 40));
      const sprite = this.add
        .image(sx, sy, 'squirrel')
        .setDisplaySize(38, 76)
        .setDepth(14)
        .setInteractive({ useHandCursor: true });

      const sq: SquirrelEntity = {
        sprite,
        targetX: this.yardRect.centerX + Phaser.Math.Between(-90, 90),
        targetY: this.yardRect.centerY + Phaser.Math.Between(-40, 60),
        speed: Phaser.Math.Between(75, 110),
        alive: true,
      };
      this.squirrels.push(sq);
    }
  }

  private shooSquirrel(sq: SquirrelEntity): void {
    if (!sq.alive) return;
    sq.alive = false;
    orchardAudio.play('squirrel_squeak');
    this.spawnBurst(sq.sprite.x, sq.sprite.y, 0xffd24c, 10);
    const bonusCoins = this.upgrades.horseshoe ? 25 : 8;
    this.coins += bonusCoins;
    this.score += 35;
    bus.emit('toast:show', `Squirrel shooed! +${bonusCoins} Coins!`, 'good');

    this.tweens.add({
      targets: sq.sprite,
      alpha: 0,
      scale: 0.2,
      y: sq.sprite.y - 40,
      duration: 240,
      onComplete: () => sq.sprite.destroy(),
    });

    if (this.jam) {
      this.jam.squirrelsActive = this.squirrels.filter((s) => s.alive).length;
      this.emitState();
    }
  }

  private handleUnjamTap(): void {
    if (this.screen !== 'jammed' || !this.jam || this.jam.phase !== 'tapping') return;
    this.jam.tapsDone += 1;
    this.jam.progress = Math.min(100, (this.jam.tapsDone / this.jam.tapsNeeded) * 100);
    orchardAudio.play('tap_gear', 0.9 + (this.jam.progress / 100) * 0.4);
    this.cameras.main.shake(50, 0.003);

    if (this.jam.tapsDone >= this.jam.tapsNeeded) {
      this.jam.phase = 'puzzle';
      orchardAudio.play('pop');
    }
    this.emitState();
  }

  private answerJamPuzzle(choice: Parity): void {
    if (this.screen !== 'jammed' || !this.jam || this.jam.phase !== 'puzzle') return;
    if (choice === this.jam.puzzle.parity) {
      orchardAudio.play('upgrade_chime');
      bus.emit('toast:show', 'Gate fixed! Back to sorting!', 'good');
      this.clearSquirrels();
      this.jam = null;
      this.screen = 'playing';
      if (this.baskets.length < 2) this.spawnBasket();
      this.emitState();
    } else {
      orchardAudio.play('jam_clang', 1.2);
      bus.emit(
        'toast:show',
        `Try again! Count ${this.jam.puzzle.number} in pairs of 2!`,
        'warn',
      );
    }
  }

  private completeRound(): void {
    orchardAudio.play('upgrade_chime');
    this.clearBaskets();
    this.clearSquirrels();
    this.carryingBasketId = null;
    this.carriedIcon.setVisible(false);

    if (this.round >= ROUNDS.length) {
      this.victory = true;
      this.screen = 'gameover';
      this.saveHighScoreIfNeeded();
    } else {
      this.coins += 25; // round completion bonus coins
      this.screen = 'upgrade';
    }
    this.emitState();
  }

  private buyUpgrade(id: UpgradeId): void {
    if (this.upgrades[id]) return;
    const cfg = UPGRADES.find((u) => u.id === id);
    if (!cfg || this.coins < cfg.cost) return;

    this.coins -= cfg.cost;
    this.upgrades[id] = true;
    if (id === 'braces') {
      this.maxLives += 1;
      this.lives = Math.min(this.maxLives, this.lives + 1);
    }
    orchardAudio.play('upgrade_chime');
    bus.emit('toast:show', `Equipped ${cfg.name}!`, 'vip');
    this.emitState();
  }

  private removeBasket(id: number): void {
    const idx = this.baskets.findIndex((b) => b.data.id === id);
    if (idx >= 0) {
      this.baskets[idx].container.destroy();
      this.baskets.splice(idx, 1);
    }
    if (this.activeBasketId === id) {
      this.activeBasketId = this.baskets.length > 0 ? this.baskets[0].data.id : null;
    }
    if (this.carryingBasketId === id) {
      this.carryingBasketId = null;
      this.carriedIcon.setVisible(false);
    }
    this.refreshBasketHighlights();
  }

  private clearBaskets(): void {
    for (const b of this.baskets) b.container.destroy();
    this.baskets = [];
    this.activeBasketId = null;
  }

  private clearSquirrels(): void {
    for (const s of this.squirrels) {
      if (s.alive) s.sprite.destroy();
    }
    this.squirrels = [];
  }

  private spawnBurst(x: number, y: number, color: number, count: number): void {
    for (let i = 0; i < count; i++) {
      const p = this.add.circle(x, y, Phaser.Math.Between(3, 6), color).setDepth(16);
      const angle = Math.random() * Math.PI * 2;
      const dist = Phaser.Math.Between(28, 76);
      this.tweens.add({
        targets: p,
        x: x + Math.cos(angle) * dist,
        y: y + Math.sin(angle) * dist,
        alpha: 0,
        scale: 0.2,
        duration: Phaser.Math.Between(260, 460),
        onComplete: () => p.destroy(),
      });
    }
  }

  private spawnInitialWeatherParticles(): void {
    for (let i = 0; i < 18; i++) {
      const leaf = this.add
        .image(
          Phaser.Math.Between(0, 1280),
          Phaser.Math.Between(0, 720),
          'leaf_gold',
        )
        .setDisplaySize(24, 24)
        .setAlpha(0.75)
        .setDepth(19);
      this.weatherParticles.push({
        sprite: leaf,
        vx: Phaser.Math.Between(18, 42),
        vy: Phaser.Math.Between(22, 46),
        rotSpeed: Phaser.Math.FloatBetween(-1.5, 1.5),
      });
    }
  }

  private saveHighScoreIfNeeded(): void {
    if (this.score > this.highScore) {
      this.highScore = this.score;
      saveState(STORAGE_HIGH_SCORE_KEY, this.highScore).catch(() => {});
    }
  }

  // --- Frame Update & Deterministic Step ---

  update(_time: number, delta: number): void {
    if (this.paused) return;
    const dt = Math.min(0.05, delta / 1000);
    this.stepSimulation(dt);
  }

  public stepSimulation(dt: number): void {
    // Animate weather particles on all screens (including live title screen!)
    this.updateWeatherParticles(dt);

    // Belt animation
    const cfg = ROUNDS[Math.min(this.round - 1, ROUNDS.length - 1)];
    const speedMult = this.upgrades.turbo ? 1.25 : 1.0;
    const beltSpeed = this.screen === 'playing' ? cfg.conveyorSpeed * speedMult : 22;
    this.beltOffset += beltSpeed * dt;
    this.drawBeltAndGate();

    if (this.screen !== 'playing' && this.screen !== 'jammed') return;

    // Move Orchard Keeper Cart (Keyboard / Gamepad / Pointer Target)
    this.updateKeeperMovement(dt);

    if (this.screen === 'playing') {
      // Weather rotation timer
      this.weatherTimer -= dt;
      if (this.weatherTimer <= 0 && cfg.weatherSchedule.length > 1) {
        this.weatherIdx = (this.weatherIdx + 1) % cfg.weatherSchedule.length;
        this.setWeather(cfg.weatherSchedule[this.weatherIdx]);
        this.weatherTimer = 14;
      }

      // Conveyor basket movement & spawning
      this.spawnTimer -= dt;
      if (this.spawnTimer <= 0 && this.baskets.length < 3) {
        this.spawnBasket();
        this.spawnTimer = 4.2;
      }

      const maxBeltX = this.yardRect.right - 90;
      for (let i = 0; i < this.baskets.length; i++) {
        const b = this.baskets[i];
        const stopX = maxBeltX - i * 115;
        if (b.data.x < stopX) {
          b.data.x = Math.min(stopX, b.data.x + beltSpeed * dt);
        }
        b.data.y = this.beltY;
        b.container.setPosition(b.data.x, b.data.y);
      }

      // Auto-pickup when cart drives close to a basket
      for (const b of this.baskets) {
        const dist = Phaser.Math.Distance.Between(this.keeperSprite.x, this.keeperSprite.y, b.data.x, b.data.y);
        if (dist < 62 && this.carryingBasketId !== b.data.id) {
          if (b.data.frostHits === 0) {
            this.activeBasketId = b.data.id;
            this.carryingBasketId = b.data.id;
            this.carriedIcon.setVisible(true);
            orchardAudio.play('pop');
            this.refreshBasketHighlights();
            this.emitState();
          }
        }
      }

      // Deliver carried basket when cart steers into EVEN or ODD chute!
      if (this.carryingBasketId !== null) {
        this.carriedIcon.setPosition(this.keeperSprite.x, this.keeperSprite.y - 24);
        if (Phaser.Math.Distance.Between(this.keeperSprite.x, this.keeperSprite.y, this.evenChutePos.x, this.evenChutePos.y) < 76) {
          this.sortActiveBasket('even');
        } else if (Phaser.Math.Distance.Between(this.keeperSprite.x, this.keeperSprite.y, this.oddChutePos.x, this.oddChutePos.y) < 76) {
          this.sortActiveBasket('odd');
        }
      }
    }

    // Update scampering squirrels during Jam
    if (this.screen === 'jammed') {
      for (const sq of this.squirrels) {
        if (!sq.alive) continue;
        const dx = sq.targetX - sq.sprite.x;
        const dy = sq.targetY - sq.sprite.y;
        const d = Math.hypot(dx, dy);
        if (d > 6) {
          sq.sprite.x += (dx / d) * sq.speed * dt;
          sq.sprite.y += (dy / d) * sq.speed * dt;
          sq.sprite.rotation = Math.atan2(dy, dx) + Math.PI / 2;
        } else {
          // Pick a new playful spot in the yard
          sq.targetX = Phaser.Math.Between(Math.floor(this.yardRect.left + 60), Math.floor(this.yardRect.right - 60));
          sq.targetY = Phaser.Math.Between(Math.floor(this.yardRect.top + 50), Math.floor(this.yardRect.bottom - 50));
        }
        // Shoo squirrel if cart bumps it
        if (Phaser.Math.Distance.Between(this.keeperSprite.x, this.keeperSprite.y, sq.sprite.x, sq.sprite.y) < 56) {
          this.shooSquirrel(sq);
        }
      }
    }
  }

  private updateKeeperMovement(dt: number): void {
    let vx = 0;
    let vy = 0;
    if (this.cursors) {
      if (this.cursors.left.isDown || this.wasd.a.isDown) vx -= 1;
      if (this.cursors.right.isDown || this.wasd.d.isDown) vx += 1;
      if (this.cursors.up.isDown || this.wasd.w.isDown) vy -= 1;
      if (this.cursors.down.isDown || this.wasd.s.isDown) vy += 1;
    }

    // Hardware gamepad support
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    const pad = pads?.[0];
    if (pad) {
      if (Math.abs(pad.axes[0] ?? 0) > 0.25) vx += pad.axes[0];
      if (Math.abs(pad.axes[1] ?? 0) > 0.25) vy += pad.axes[1];
      const sortEvenBtn = pad.buttons[2]?.pressed; // X
      const sortOddBtn = pad.buttons[1]?.pressed; // B
      const actionBtn = pad.buttons[0]?.pressed; // A
      if ((sortEvenBtn || sortOddBtn || actionBtn) && !this.gamepadPrevSort) {
        if (sortEvenBtn) this.sortActiveBasket('even');
        else if (sortOddBtn) this.sortActiveBasket('odd');
        else if (actionBtn && this.screen === 'jammed') this.handleUnjamTap();
        else if (actionBtn && this.screen === 'playing') this.pairTwoActive();
      }
      this.gamepadPrevSort = Boolean(sortEvenBtn || sortOddBtn || actionBtn);
    }

    const moveSpeed = this.upgrades.turbo ? 320 : 255;

    if (Math.hypot(vx, vy) > 0.1) {
      this.keeperTarget = null;
      const len = Math.hypot(vx, vy);
      vx /= len;
      vy /= len;
      this.keeperSprite.x += vx * moveSpeed * dt;
      this.keeperSprite.y += vy * moveSpeed * dt;
      // Keeper sprite art faces downward (+Y), so subtract PI/2
      this.keeperSprite.rotation = Math.atan2(vy, vx) - Math.PI / 2;
    } else if (this.keeperTarget) {
      const dx = this.keeperTarget.x - this.keeperSprite.x;
      const dy = this.keeperTarget.y - this.keeperSprite.y;
      const dist = Math.hypot(dx, dy);
      if (dist > 6) {
        const step = Math.min(dist, moveSpeed * dt);
        this.keeperSprite.x += (dx / dist) * step;
        this.keeperSprite.y += (dy / dist) * step;
        this.keeperSprite.rotation = Math.atan2(dy, dx) - Math.PI / 2;
      } else {
        this.keeperTarget = null;
      }
    }

    this.keeperSprite.x = Phaser.Math.Clamp(this.keeperSprite.x, this.yardRect.left + 38, this.yardRect.right - 38);
    this.keeperSprite.y = Phaser.Math.Clamp(this.keeperSprite.y, this.yardRect.top + 38, this.yardRect.bottom - 34);
  }

  private updateWeatherParticles(dt: number): void {
    const gustMult = this.weather === 'leaf_gust' ? 3.8 : this.weather === 'rain' ? 2.4 : 1.0;
    for (const p of this.weatherParticles) {
      const spr = p.sprite as Phaser.GameObjects.Image;
      if (this.weather === 'rain') {
        spr.setTint(0x9be2ff).setScale(0.04, 0.14).setAngle(-18);
        spr.x -= 95 * dt;
        spr.y += 320 * dt;
      } else if (this.weather === 'frosty') {
        spr.setTint(0xe8f9ff).setScale(0.06, 0.06);
        spr.x += p.vx * 0.5 * dt;
        spr.y += p.vy * 0.9 * dt;
        spr.rotation += p.rotSpeed * dt;
      } else {
        spr.clearTint().setScale(0.095, 0.095);
        spr.x += p.vx * gustMult * dt;
        spr.y += p.vy * (this.weather === 'leaf_gust' ? 1.4 : 1.0) * dt;
        spr.rotation += p.rotSpeed * gustMult * dt;
      }

      if (spr.x > this.viewW + 30) spr.x = -20;
      if (spr.x < -30) spr.x = this.viewW + 20;
      if (spr.y > this.viewH + 30) {
        spr.y = -20;
        spr.x = Phaser.Math.Between(0, Math.floor(this.viewW));
      }
    }
  }

  public getSnapshot(): GameStateSnapshot {
    const active = this.baskets.find((b) => b.data.id === this.activeBasketId)?.data ?? null;
    return {
      screen: this.screen,
      round: this.round,
      maxRounds: ROUNDS.length,
      score: this.score,
      highScore: this.highScore,
      coins: this.coins,
      streak: this.streak,
      lives: this.lives,
      maxLives: this.maxLives,
      sortedThisRound: this.sortedThisRound,
      goalThisRound: this.goalThisRound,
      totalSorted: this.totalSorted,
      totalMistakes: this.totalMistakes,
      weather: this.weather,
      activeBasket: active ? { ...active } : null,
      vipOrder: this.vipOrder ? { ...this.vipOrder } : null,
      jam: this.jam ? { ...this.jam, puzzle: { ...this.jam.puzzle } } : null,
      upgrades: { ...this.upgrades },
      player: {
        x: Math.round(this.keeperSprite?.x ?? 0),
        y: Math.round(this.keeperSprite?.y ?? 0),
        carryingBasketId: this.carryingBasketId,
      },
      victory: this.victory,
    };
  }

  private emitState(): void {
    const snap = this.getSnapshot();
    if (window.game) {
      window.game.state = snap;
    }
    bus.emit('state:update', snap);
  }

  public setPaused(p: boolean): void {
    this.paused = p;
  }
}
