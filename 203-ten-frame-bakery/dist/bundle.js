(() => {
  var __create = Object.create;
  var __defProp = Object.defineProperty;
  var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
  var __getOwnPropNames = Object.getOwnPropertyNames;
  var __getProtoOf = Object.getPrototypeOf;
  var __hasOwnProp = Object.prototype.hasOwnProperty;
  var __commonJS = (cb, mod) => function __require() {
    try {
      return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
    } catch (e) {
      throw mod = 0, e;
    }
  };
  var __copyProps = (to, from, except, desc) => {
    if (from && typeof from === "object" || typeof from === "function") {
      for (let key of __getOwnPropNames(from))
        if (!__hasOwnProp.call(to, key) && key !== except)
          __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
    }
    return to;
  };
  var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
    // If the importer is in node compatibility mode or this is not an ESM
    // file that has been converted to a CommonJS file using a Babel-
    // compatible transform (i.e. "__esModule" has not been set), then set
    // "default" to the CommonJS "module.exports" for node compatibility.
    isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
    mod
  ));

  // ../tmp/pf-build-phaser-shim-kKYt30/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-kKYt30/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      const bg = this.add.rectangle(width / 2, height / 2, width, height, 4072469);
      bg.setOrigin(0.5);
      const loadingText = this.add.text(width / 2, height / 2 - 20, "Warming up the Bakery Oven...", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "24px",
        color: "#fff4df"
      }).setOrigin(0.5);
      const barBg = this.add.rectangle(width / 2, height / 2 + 24, 280, 14, 7028515);
      const barFill = this.add.rectangle(width / 2 - 138, height / 2 + 24, 4, 10, 16237906).setOrigin(0, 0.5);
      this.load.on("progress", (val) => {
        barFill.width = Math.max(4, 276 * val);
      });
      this.load.on("complete", () => {
        loadingText.setText("Ready to Bake!");
      });
      this.load.image("bakery_counter", "assets/backgrounds/bakery_counter.png");
      this.load.image("muffin_tray", "assets/sprites/muffin_tray.png");
      this.load.image("star_tip", "assets/sprites/star_tip.png");
      this.load.image("doily_plate", "assets/sprites/doily_plate.png");
      this.load.spritesheet("muffins", "assets/sprites/muffins_sheet_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("oven", "assets/sprites/oven_sheet_2x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("baker", "assets/sprites/baker_sheet_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("customers", "assets/sprites/customers_sheet_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.audio("bakery_bgm", "assets/audio/bakery_bgm.mp3");
      this.load.audio("sfx_pickup", "assets/audio/sfx_pickup.wav");
      this.load.audio("sfx_place", "assets/audio/sfx_place.wav");
      this.load.audio("sfx_exact10", "assets/audio/sfx_exact10.wav");
      this.load.audio("sfx_oven_ding", "assets/audio/sfx_oven_ding.wav");
      this.load.audio("sfx_overfill", "assets/audio/sfx_overfill.wav");
      this.load.audio("sfx_underfill", "assets/audio/sfx_underfill.wav");
      this.load.audio("sfx_star", "assets/audio/sfx_star.wav");
      this.load.audio("sfx_breathe", "assets/audio/sfx_breathe.wav");
      this.load.audio("sfx_click", "assets/audio/sfx_click.wav");
    }
    create() {
      const startBakery = () => {
        this.scene.start("BakeryScene");
      };
      if (document.fonts && document.fonts.load) {
        Promise.race([
          Promise.all([
            document.fonts.load('400 36px "Lilita One"'),
            document.fonts.load('400 18px "Varela Round"'),
            document.fonts.ready
          ]),
          new Promise((resolve) => setTimeout(resolve, 900))
        ]).then(startBakery, startBakery);
      } else {
        startBakery();
      }
    }
  };

  // src/scenes/BakeryScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var BakeryAudio = class {
    scene;
    bgm;
    muted = false;
    unlocked = false;
    constructor(scene, initialMuted = false) {
      this.scene = scene;
      this.muted = initialMuted;
      this.scene.sound.mute = initialMuted;
    }
    unlockAndStartBgm() {
      if (this.unlocked) {
        if (this.bgm && !this.bgm.isPlaying && !this.muted) {
          this.bgm.play();
        }
        return;
      }
      this.unlocked = true;
      const soundMgr = this.scene.sound;
      if (soundMgr?.context && soundMgr.context.state === "suspended") {
        void soundMgr.context.resume().catch(() => {
        });
      }
      if (this.scene.cache.audio.exists("bakery_bgm")) {
        if (!this.bgm) {
          this.bgm = this.scene.sound.add("bakery_bgm", {
            loop: true,
            volume: 0.28
          });
        }
        if (!this.bgm.isPlaying) {
          this.bgm.play();
        }
      }
    }
    playSfx(key, volume = 0.65) {
      if (this.muted) return;
      if (!this.scene.cache.audio.exists(key)) return;
      try {
        this.scene.sound.play(key, { volume });
      } catch {
      }
    }
    isMuted() {
      return this.muted;
    }
    setMuted(muted) {
      this.muted = muted;
      this.scene.sound.mute = muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    destroy() {
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = void 0;
      }
    }
  };

  // src/orders.ts
  var CUSTOMER_NAMES = ["Grandma Rose", "Leo", "Mr. Barnaby", "Clara"];
  var FRIENDLY_START_COUNTS = [7, 8, 6, 5, 9];
  function createCustomerOrder(orderIndex, prevFilled) {
    const customerFrame = orderIndex % CUSTOMER_NAMES.length;
    const customerName = CUSTOMER_NAMES[customerFrame];
    let filled;
    if (orderIndex < 3) {
      const pool = FRIENDLY_START_COUNTS.filter((n) => n !== prevFilled);
      filled = pool[Math.floor(Math.random() * pool.length)];
    } else {
      const pool = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter((n) => n !== prevFilled);
      filled = pool[Math.floor(Math.random() * pool.length)];
    }
    const baseFlavor = Math.floor(Math.random() * 4);
    const muffinFlavors = [];
    for (let i = 0; i < 10; i++) {
      muffinFlavors.push(i < filled ? baseFlavor : -1);
    }
    const drainRate = Math.min(4.8, 2.2 + orderIndex * 0.16);
    return {
      customerFrame,
      customerName,
      initialFilled: filled,
      currentFilled: filled,
      muffinFlavors,
      patience: 100,
      maxPatience: 100,
      patienceDrainPerSec: drainRate,
      breathsTaken: 0
    };
  }
  function generateClusterChoices(needed, baseFlavor) {
    const counts = /* @__PURE__ */ new Set();
    counts.add(needed);
    if (needed < 9) {
      const overChoices = [needed + 1, needed + 2].filter((n) => n <= 9);
      counts.add(overChoices[Math.floor(Math.random() * overChoices.length)]);
    }
    if (needed > 1) {
      const underChoices = [];
      for (let c = 1; c < needed; c++) underChoices.push(c);
      counts.add(underChoices[Math.floor(Math.random() * underChoices.length)]);
    }
    const allCandidates = [1, 2, 3, 4, 5, 6, 7, 8, 9];
    while (counts.size < 4) {
      const pick = allCandidates[Math.floor(Math.random() * allCandidates.length)];
      counts.add(pick);
    }
    const arr = Array.from(counts);
    for (let i = arr.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [arr[i], arr[j]] = [arr[j], arr[i]];
    }
    return arr.map((count, idx) => ({
      id: idx,
      count,
      flavor: (baseFlavor + idx + 1) % 4,
      used: false
    }));
  }
  function getClusterOffsets(count) {
    switch (count) {
      case 1:
        return [{ x: 0, y: 0 }];
      case 2:
        return [
          { x: -0.34, y: 0 },
          { x: 0.34, y: 0 }
        ];
      case 3:
        return [
          { x: 0, y: -0.34 },
          { x: -0.36, y: 0.28 },
          { x: 0.36, y: 0.28 }
        ];
      case 4:
        return [
          { x: -0.33, y: -0.33 },
          { x: 0.33, y: -0.33 },
          { x: -0.33, y: 0.33 },
          { x: 0.33, y: 0.33 }
        ];
      case 5:
        return [
          { x: -0.44, y: -0.4 },
          { x: 0.44, y: -0.4 },
          { x: 0, y: 0 },
          { x: -0.44, y: 0.4 },
          { x: 0.44, y: 0.4 }
        ];
      case 6:
        return [
          { x: -0.5, y: -0.32 },
          { x: 0, y: -0.32 },
          { x: 0.5, y: -0.32 },
          { x: -0.5, y: 0.32 },
          { x: 0, y: 0.32 },
          { x: 0.5, y: 0.32 }
        ];
      case 7:
        return [
          { x: -0.46, y: -0.48 },
          { x: 0, y: -0.48 },
          { x: 0.46, y: -0.48 },
          { x: -0.5, y: 0.04 },
          { x: 0, y: 0.04 },
          { x: 0.5, y: 0.04 },
          { x: 0, y: 0.52 }
        ];
      case 8:
        return [
          { x: -0.56, y: -0.3 },
          { x: -0.19, y: -0.3 },
          { x: 0.19, y: -0.3 },
          { x: 0.56, y: -0.3 },
          { x: -0.56, y: 0.3 },
          { x: -0.19, y: 0.3 },
          { x: 0.19, y: 0.3 },
          { x: 0.56, y: 0.3 }
        ];
      default:
        return [
          { x: -0.48, y: -0.48 },
          { x: 0, y: -0.48 },
          { x: 0.48, y: -0.48 },
          { x: -0.48, y: 0 },
          { x: 0, y: 0 },
          { x: 0.48, y: 0 },
          { x: -0.48, y: 0.48 },
          { x: 0, y: 0.48 },
          { x: 0.48, y: 0.48 }
        ];
    }
  }

  // src/platform.ts
  var STORAGE_KEY = "ten_frame_bakery_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    bestOrders: 0,
    muted: false
  };
  var memoryFallback = /* @__PURE__ */ new Map();
  function localGet(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      const mem = memoryFallback.get(key);
      return mem ? JSON.parse(mem) : null;
    }
  }
  function localSet(key, value) {
    const serialized = JSON.stringify(value);
    try {
      window.localStorage.setItem(key, serialized);
    } catch {
      memoryFallback.set(key, serialized);
    }
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    let raw = null;
    try {
      if (storage) {
        raw = await Promise.race([
          storage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
      } else {
        raw = localGet(STORAGE_KEY);
      }
    } catch {
      raw = null;
    }
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE };
    }
    const obj = raw;
    return {
      schemaVersion: 1,
      bestScore: Number.isFinite(obj.bestScore) ? Math.max(0, Number(obj.bestScore)) : 0,
      bestOrders: Number.isFinite(obj.bestOrders) ? Math.max(0, Number(obj.bestOrders)) : 0,
      muted: Boolean(obj.muted)
    };
  }
  function persistSaveData(data) {
    const clean = {
      schemaVersion: 1,
      bestScore: Number.isFinite(data.bestScore) ? Math.max(0, Math.floor(data.bestScore)) : 0,
      bestOrders: Number.isFinite(data.bestOrders) ? Math.max(0, Math.floor(data.bestOrders)) : 0,
      muted: Boolean(data.muted)
    };
    const storage = window.pillowfort?.storage;
    if (storage) {
      void storage.set(STORAGE_KEY, clean).catch(() => {
      });
    } else {
      localSet(STORAGE_KEY, clean);
    }
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({
          [STORAGE_KEY]: getSnapshot()
        }),
        { intervalMs: 1e4 }
      );
    }
    return () => {
    };
  }

  // src/scenes/BakeryScene.ts
  var COL_NORM = [0.155, 0.327, 0.5, 0.673, 0.845];
  var ROW_NORM = [0.328, 0.672];
  var MAX_LIVES = 3;
  var BREATH_PENALTY = 2;
  var BakeryScene = class extends import_phaser2.default.Scene {
    // Core state
    screen = "title";
    score = 0;
    ordersCompleted = 0;
    lives = MAX_LIVES;
    streak = 0;
    prevFilled = -1;
    saveData = { ...DEFAULT_SAVE };
    isPaused = false;
    busyAnimating = false;
    // Active order & choices
    order;
    choices = [];
    selectedClusterIdx = -1;
    draggingCluster = null;
    dragOffsetX = 0;
    dragOffsetY = 0;
    bakerPose = "idle";
    bakerPoseTimer = 0;
    steamTimer = 0;
    elapsedTime = 0;
    lastGamepadButtons = [];
    lastGamepadAxisX = 0;
    // Systems
    audio;
    unsubAutoSave;
    // Layout geometry
    layoutW = 1280;
    layoutH = 720;
    uiScale = 1;
    trayX = 640;
    trayY = 340;
    trayW = 460;
    trayH = 230;
    ovenX = 1080;
    ovenY = 340;
    bakerX = 180;
    bakerY = 350;
    custX = 430;
    custY = 125;
    // Display objects
    bgImage;
    trayDropGlow;
    traySprite;
    traySlotRings = [];
    trayMuffinSprites = [];
    trayZone;
    bondPlate;
    bondText;
    ovenSprite;
    ovenGlow;
    ovenTagBg;
    ovenTagText;
    bakerSprite;
    customerFrameBg;
    customerSprite;
    customerHitZone;
    speechBg;
    customerNameText;
    customerMsgText;
    patienceBg;
    patienceFill;
    patienceLabel;
    breathBtn;
    breathBtnBg;
    breathBtnText;
    // Top HUD
    hudLeftBg;
    hudStarIcon;
    hudScoreText;
    hudOrdersText;
    hudLivesText;
    hudStreakText;
    hudRightBg;
    hudBestText;
    muteBtn;
    muteBtnBg;
    muteBtnText;
    clusterVisuals = [];
    feedbackText;
    // Overlays (in-canvas, game-cohesive)
    titleOverlay;
    gameoverOverlay;
    constructor() {
      super({ key: "BakeryScene" });
    }
    init() {
      this.screen = "title";
      this.score = 0;
      this.ordersCompleted = 0;
      this.lives = MAX_LIVES;
      this.streak = 0;
      this.prevFilled = -1;
      this.isPaused = false;
      this.busyAnimating = false;
      this.selectedClusterIdx = -1;
      this.draggingCluster = null;
      this.bakerPose = "idle";
      this.bakerPoseTimer = 0;
      this.steamTimer = 0;
      this.elapsedTime = 0;
      this.clusterVisuals = [];
      this.trayMuffinSprites = new Array(10).fill(null);
      this.traySlotRings = [];
    }
    create() {
      this.audio = new BakeryAudio(this, this.saveData.muted);
      void loadSaveData().then((loaded) => {
        this.saveData = loaded;
        this.audio.setMuted(loaded.muted);
        this.updateHudText();
        this.updateMuteLabel();
      });
      this.unsubAutoSave = registerAutoSave(() => ({
        ...this.saveData,
        bestScore: Math.max(this.saveData.bestScore, this.score),
        bestOrders: Math.max(this.saveData.bestOrders, this.ordersCompleted),
        muted: this.audio.isMuted()
      }));
      this.buildWorld();
      this.buildHud();
      this.buildTitleOverlay();
      this.buildGameOverOverlay();
      this.order = createCustomerOrder(0, -1);
      this.prevFilled = this.order.initialFilled;
      this.choices = generateClusterChoices(10 - this.order.currentFilled, this.order.muffinFlavors[0] ?? 0);
      this.setupInputs();
      this.applyLayout(this.scale.width, this.scale.height);
      this.renderTrayMuffins();
      this.rebuildClusters();
      this.updateHudText();
      this.updateCustomerUi();
      this.updateOvenUi(false);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", this.handleShutdown, this);
      this.registerGameHandle();
    }
    handleResize = (gameSize) => {
      if (!this.scene.isActive()) return;
      this.applyLayout(gameSize.width, gameSize.height);
    };
    handleShutdown() {
      this.scale.off("resize", this.handleResize, this);
      this.unsubAutoSave?.();
      this.unsubAutoSave = void 0;
      this.audio?.destroy();
    }
    buildWorld() {
      this.bgImage = this.add.image(0, 0, "bakery_counter").setOrigin(0.5).setDepth(0);
      this.customerFrameBg = this.add.graphics().setDepth(10);
      this.customerSprite = this.add.image(0, 0, "customers", 0).setOrigin(0.5, 0.5).setDepth(11);
      this.customerHitZone = this.add.zone(0, 0, 120, 120).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(15);
      this.customerHitZone.on("pointerdown", () => {
        if (this.screen === "playing" && !this.busyAnimating) {
          this.triggerDeepBreath();
        }
      });
      this.speechBg = this.add.graphics().setDepth(10);
      this.customerNameText = this.add.text(0, 0, "Grandma Rose", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "20px",
        color: "#6b3a1e"
      }).setOrigin(0, 0.5).setDepth(12);
      this.customerMsgText = this.add.text(0, 0, "Make 10 muffins, please!", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "16px",
        color: "#4c2c17"
      }).setOrigin(0, 0.5).setDepth(12);
      this.patienceBg = this.add.graphics().setDepth(11);
      this.patienceFill = this.add.graphics().setDepth(12);
      this.patienceLabel = this.add.text(0, 0, "Patience", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "13px",
        color: "#7a4a2b"
      }).setOrigin(0, 0.5).setDepth(12);
      this.breathBtnBg = this.add.graphics();
      this.breathBtnText = this.add.text(0, 0, "Deep Breath\n(-2 \u2605)", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "16px",
        color: "#1e5045",
        align: "center"
      }).setOrigin(0.5);
      this.breathBtn = this.add.container(0, 0, [this.breathBtnBg, this.breathBtnText]).setDepth(16);
      this.breathBtn.setSize(136, 52);
      this.breathBtn.setInteractive({ useHandCursor: true });
      this.breathBtn.on("pointerdown", () => {
        if (this.screen === "playing" && !this.busyAnimating) {
          this.triggerDeepBreath();
        }
      });
      this.breathBtn.on("pointerover", () => this.breathBtn.setScale(1.05));
      this.breathBtn.on("pointerout", () => this.breathBtn.setScale(1));
      this.bakerSprite = this.add.image(0, 0, "baker", 0).setOrigin(0.5, 0.55).setDepth(14);
      this.trayDropGlow = this.add.graphics().setDepth(11);
      this.traySprite = this.add.image(0, 0, "muffin_tray").setOrigin(0.5).setDepth(12);
      this.trayZone = this.add.zone(0, 0, 480, 250).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(13);
      this.trayZone.on("pointerdown", () => {
        if (this.screen === "playing" && !this.busyAnimating && this.selectedClusterIdx >= 0) {
          const idx = this.selectedClusterIdx;
          this.selectedClusterIdx = -1;
          this.highlightSelectedCluster();
          this.attemptPlaceCluster(idx);
        }
      });
      for (let i = 0; i < 10; i++) {
        const ring = this.add.graphics().setDepth(13);
        this.traySlotRings.push(ring);
      }
      this.bondPlate = this.add.graphics().setDepth(15);
      this.bondText = this.add.text(0, 0, "7 + ? = 10", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "26px",
        color: "#5a2d12"
      }).setOrigin(0.5).setDepth(16);
      this.ovenGlow = this.add.graphics().setDepth(11);
      this.ovenSprite = this.add.image(0, 0, "oven", 0).setOrigin(0.5).setDepth(12);
      this.ovenTagBg = this.add.graphics().setDepth(15);
      this.ovenTagText = this.add.text(0, 0, "LOCKED", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "16px",
        color: "#fff6e5"
      }).setOrigin(0.5).setDepth(16);
      this.feedbackText = this.add.text(0, 0, "", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "28px",
        color: "#fff9eb",
        stroke: "#5b2b12",
        strokeThickness: 6,
        align: "center"
      }).setOrigin(0.5).setDepth(50).setAlpha(0);
    }
    buildHud() {
      this.hudLeftBg = this.add.graphics().setDepth(30);
      this.hudStarIcon = this.add.image(0, 0, "star_tip").setOrigin(0.5).setDepth(31);
      this.hudScoreText = this.add.text(0, 0, "0", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "24px",
        color: "#6b3610"
      }).setOrigin(0, 0.5).setDepth(31);
      this.hudOrdersText = this.add.text(0, 0, "Orders: 0", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "16px",
        color: "#5c341b"
      }).setOrigin(0, 0.5).setDepth(31);
      this.hudLivesText = this.add.text(0, 0, "\u2665\u2665\u2665", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "22px",
        color: "#d94d5c"
      }).setOrigin(0, 0.5).setDepth(31);
      this.hudStreakText = this.add.text(0, 0, "", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "16px",
        color: "#c96f00"
      }).setOrigin(0, 0.5).setDepth(31);
      this.hudRightBg = this.add.graphics().setDepth(30);
      this.hudBestText = this.add.text(0, 0, "Best: 0 \u2605", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "16px",
        color: "#5c341b"
      }).setOrigin(1, 0.5).setDepth(31);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, "SFX", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: "15px",
        color: "#5c341b"
      }).setOrigin(0.5);
      this.muteBtn = this.add.container(0, 0, [this.muteBtnBg, this.muteBtnText]).setDepth(32);
      this.muteBtn.setSize(48, 44);
      this.muteBtn.setInteractive({ useHandCursor: true });
      this.muteBtn.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.saveData.muted = muted;
        persistSaveData(this.saveData);
        this.updateMuteLabel();
        if (!muted) this.audio.playSfx("sfx_click", 0.5);
      });
    }
    buildTitleOverlay() {
      this.titleOverlay = this.add.container(0, 0).setDepth(80);
      this.refreshTitleOverlay();
    }
    refreshTitleOverlay() {
      this.titleOverlay.removeAll(true);
      const w = this.layoutW;
      const h = this.layoutH;
      const u = this.uiScale;
      const dim = this.add.rectangle(w / 2, h / 2, w, h, 2823432, 0.45).setInteractive();
      const cardW = Math.min(w * 0.86, 580 * Math.max(0.82, u));
      const cardH = Math.min(h * 0.82, 370 * Math.max(0.82, u));
      const cx = w / 2;
      const cy = h / 2;
      const card = this.add.graphics();
      card.fillStyle(7027230, 1);
      card.fillRoundedRect(cx - cardW / 2 - 6, cy - cardH / 2 - 6, cardW + 12, cardH + 12, 26);
      card.fillStyle(16774883, 1);
      card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 22);
      card.lineStyle(4, 14195786, 1);
      card.strokeRoundedRect(cx - cardW / 2 + 8, cy - cardH / 2 + 8, cardW - 16, cardH - 16, 16);
      const bakerIcon = this.add.image(cx - cardW * 0.4, cy - cardH * 0.04, "baker", 1).setScale(0.34 * Math.max(0.75, u));
      const muffinDeco = this.add.image(cx + cardW * 0.4, cy - cardH * 0.04, "muffins", 0).setScale(0.27 * Math.max(0.75, u));
      const titleFontSize = Math.round(Math.max(28, Math.min(46, 42 * u)));
      const title = this.add.text(cx, cy - cardH * 0.31, "TEN FRAME BAKERY", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: `${titleFontSize}px`,
        color: "#7a3512",
        stroke: "#ffd984",
        strokeThickness: 6
      }).setOrigin(0.5);
      const subSize = Math.round(Math.max(15, Math.min(19, 18 * u)));
      const subtitle = this.add.text(cx, cy - cardH * 0.07, "Fill each 2x5 tray to make 10!\nUnlock the oven & earn star tips.", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: `${subSize}px`,
        color: "#5a321a",
        align: "center",
        lineSpacing: 5,
        wordWrap: { width: cardW * 0.54 }
      }).setOrigin(0.5);
      const isTouch = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
      const hintCopy = isTouch ? "Drag pastry plates onto the tray \u2022 Tap Deep Breath to calm customers" : "Drag pastry plates (or press 1-4) to make 10 \u2022 Deep Breath calms customers";
      const hintSize = Math.round(Math.max(13, Math.min(15, 14 * u)));
      const hint = this.add.text(cx, cy + cardH * 0.12, hintCopy, {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: `${hintSize}px`,
        color: "#8a5632",
        align: "center",
        wordWrap: { width: cardW - 44 }
      }).setOrigin(0.5);
      const btnW = Math.max(190, Math.round(220 * u));
      const btnH = Math.max(52, Math.round(60 * u));
      const btnY = cy + cardH * 0.31;
      const btnBg = this.add.graphics();
      btnBg.fillStyle(11951384, 1);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2 + 4, btnW, btnH, 18);
      btnBg.fillStyle(16101688, 1);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 18);
      btnBg.lineStyle(3, 16774614, 1);
      btnBg.strokeRoundedRect(-btnW / 2 + 3, -btnH / 2 + 3, btnW - 6, btnH - 6, 15);
      const btnLabel = this.add.text(0, -1, "START BAKING", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: `${Math.round(Math.max(20, 25 * u))}px`,
        color: "#512308"
      }).setOrigin(0.5);
      const playBtn = this.add.container(cx, btnY, [btnBg, btnLabel]);
      playBtn.setSize(btnW, btnH);
      playBtn.setInteractive({ useHandCursor: true });
      playBtn.on("pointerover", () => playBtn.setScale(1.05));
      playBtn.on("pointerout", () => playBtn.setScale(1));
      playBtn.on("pointerdown", () => this.startGame());
      dim.on("pointerdown", () => this.startGame());
      this.titleOverlay.add([dim, card, bakerIcon, muffinDeco, title, subtitle, hint, playBtn]);
      this.titleOverlay.setVisible(this.screen === "title");
    }
    buildGameOverOverlay() {
      this.gameoverOverlay = this.add.container(0, 0).setDepth(85);
      this.gameoverOverlay.setVisible(false);
    }
    refreshGameOverOverlay() {
      this.gameoverOverlay.removeAll(true);
      const w = this.layoutW;
      const h = this.layoutH;
      const u = this.uiScale;
      const dim = this.add.rectangle(w / 2, h / 2, w, h, 2823432, 0.58).setInteractive();
      const cardW = Math.min(w * 0.84, 480 * Math.max(0.82, u));
      const cardH = Math.min(h * 0.78, 330 * Math.max(0.82, u));
      const cx = w / 2;
      const cy = h / 2;
      const card = this.add.graphics();
      card.fillStyle(7027230, 1);
      card.fillRoundedRect(cx - cardW / 2 - 6, cy - cardH / 2 - 6, cardW + 12, cardH + 12, 26);
      card.fillStyle(16774883, 1);
      card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 22);
      card.lineStyle(4, 14195786, 1);
      card.strokeRoundedRect(cx - cardW / 2 + 8, cy - cardH / 2 + 8, cardW - 16, cardH - 16, 16);
      const heading = this.add.text(cx, cy - cardH * 0.3, "SHIFT COMPLETE!", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: `${Math.round(Math.max(26, 38 * u))}px`,
        color: "#7a3512"
      }).setOrigin(0.5);
      const stats = this.add.text(
        cx,
        cy - cardH * 0.02,
        `Golden Star Tips: \u2605 ${this.score}
Orders Baked: ${this.ordersCompleted}
Best Tips: \u2605 ${this.saveData.bestScore}`,
        {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: `${Math.round(Math.max(16, 21 * u))}px`,
          color: "#542e16",
          align: "center",
          lineSpacing: 8
        }
      ).setOrigin(0.5);
      const btnW = Math.max(190, Math.round(215 * u));
      const btnH = Math.max(50, Math.round(56 * u));
      const btnY = cy + cardH * 0.31;
      const btnBg = this.add.graphics();
      btnBg.fillStyle(11951384, 1);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2 + 4, btnW, btnH, 18);
      btnBg.fillStyle(16101688, 1);
      btnBg.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 18);
      const btnLabel = this.add.text(0, -1, "BAKE AGAIN", {
        fontFamily: '"Lilita One", sans-serif',
        fontSize: `${Math.round(Math.max(19, 24 * u))}px`,
        color: "#512308"
      }).setOrigin(0.5);
      const againBtn = this.add.container(cx, btnY, [btnBg, btnLabel]);
      againBtn.setSize(btnW, btnH);
      againBtn.setInteractive({ useHandCursor: true });
      againBtn.on("pointerover", () => againBtn.setScale(1.05));
      againBtn.on("pointerout", () => againBtn.setScale(1));
      againBtn.on("pointerdown", () => this.startGame());
      this.gameoverOverlay.add([dim, card, heading, stats, againBtn]);
      this.gameoverOverlay.setVisible(this.screen === "gameover");
    }
    setupInputs() {
      this.input.on("pointermove", (pointer) => {
        if (!this.draggingCluster) return;
        this.draggingCluster.container.setPosition(
          pointer.x + this.dragOffsetX,
          pointer.y + this.dragOffsetY
        );
        this.updateTrayHoverPreview(pointer.x, pointer.y);
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.draggingCluster) return;
        const dragged = this.draggingCluster;
        this.draggingCluster = null;
        this.trayDropGlow.clear();
        const dx = dragged.container.x - dragged.homeX;
        const dy = dragged.container.y - dragged.homeY;
        const movedDist = Math.hypot(dx, dy);
        if (this.isPointOverTray(dragged.container.x, dragged.container.y) || this.isPointOverTray(pointer.x, pointer.y)) {
          const idx = this.clusterVisuals.indexOf(dragged);
          this.attemptPlaceCluster(idx);
        } else if (movedDist < 14) {
          const idx = this.clusterVisuals.indexOf(dragged);
          this.selectedClusterIdx = this.selectedClusterIdx === idx ? -1 : idx;
          this.returnClusterHome(dragged);
          this.highlightSelectedCluster();
          if (this.selectedClusterIdx >= 0) {
            this.showFeedback("Drag or tap the tray!", "#fff6dc");
          }
        } else {
          this.returnClusterHome(dragged);
        }
        this.updateBondReadout();
      });
      const kb = this.input.keyboard;
      if (kb) {
        kb.on("keydown-SPACE", () => {
          if (this.screen === "title" || this.screen === "gameover") this.startGame();
        });
        kb.on("keydown-ENTER", () => {
          if (this.screen === "title" || this.screen === "gameover") this.startGame();
        });
        kb.on("keydown-ONE", () => this.tryKeyboardPlace(0));
        kb.on("keydown-TWO", () => this.tryKeyboardPlace(1));
        kb.on("keydown-THREE", () => this.tryKeyboardPlace(2));
        kb.on("keydown-FOUR", () => this.tryKeyboardPlace(3));
        kb.on("keydown-B", () => {
          if (this.screen === "playing" && !this.busyAnimating) this.triggerDeepBreath();
        });
        kb.on("keydown-M", () => {
          const muted = this.audio.toggleMute();
          this.saveData.muted = muted;
          persistSaveData(this.saveData);
          this.updateMuteLabel();
        });
      }
    }
    tryKeyboardPlace(idx) {
      if (this.screen !== "playing" || this.busyAnimating) return;
      if (idx < 0 || idx >= this.choices.length || this.choices[idx].used) return;
      this.audio.unlockAndStartBgm();
      this.attemptPlaceCluster(idx);
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("sfx_click", 0.6);
      this.screen = "playing";
      this.score = 0;
      this.ordersCompleted = 0;
      this.lives = MAX_LIVES;
      this.streak = 0;
      this.busyAnimating = false;
      this.selectedClusterIdx = -1;
      this.draggingCluster = null;
      this.setBakerPose("idle", 0);
      this.titleOverlay.setVisible(false);
      this.gameoverOverlay.setVisible(false);
      this.startNextOrder(false);
      this.updateHudText();
    }
    startNextOrder(animateEntrance) {
      this.busyAnimating = false;
      this.selectedClusterIdx = -1;
      this.order = createCustomerOrder(this.ordersCompleted, this.prevFilled);
      this.prevFilled = this.order.initialFilled;
      this.choices = generateClusterChoices(
        10 - this.order.currentFilled,
        this.order.muffinFlavors[0] ?? 0
      );
      this.renderTrayMuffins();
      this.rebuildClusters();
      this.updateCustomerUi();
      this.updateOvenUi(false);
      this.updateBondReadout();
      if (animateEntrance) {
        this.customerSprite.setScale(0.1);
        this.tweens.add({
          targets: this.customerSprite,
          scale: this.getCustomerBaseScale(),
          duration: 320,
          ease: "Back.easeOut"
        });
        this.traySprite.setScale(this.trayW / 512 * 0.85, this.trayH / 256 * 0.85);
        this.tweens.add({
          targets: this.traySprite,
          scaleX: this.trayW / 512,
          scaleY: this.trayH / 256,
          duration: 280,
          ease: "Back.easeOut"
        });
      }
    }
    applyLayout(w, h) {
      this.layoutW = w;
      this.layoutH = h;
      const u = Math.min(w / 1280, h / 720);
      this.uiScale = Math.max(0.54, Math.min(1.25, u));
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
      const isNarrow = w < 900;
      const padX = Math.max(16, w * 0.018);
      const topY = Math.max(12, h * 0.02);
      const hudH = Math.max(40, Math.round(46 * this.uiScale));
      const leftW = Math.min(w * 0.42, Math.round(350 * Math.max(0.75, this.uiScale)));
      this.hudLeftBg.clear();
      this.hudLeftBg.fillStyle(16774885, 0.94);
      this.hudLeftBg.fillRoundedRect(padX, topY, leftW, hudH, 16);
      this.hudLeftBg.lineStyle(3, 9393710, 1);
      this.hudLeftBg.strokeRoundedRect(padX, topY, leftW, hudH, 16);
      const cyHud = topY + hudH / 2;
      this.hudStarIcon.setPosition(padX + 24 * Math.max(0.75, this.uiScale), cyHud);
      this.hudStarIcon.setScale(0.13 * Math.max(0.75, this.uiScale));
      this.hudScoreText.setPosition(padX + 42 * Math.max(0.75, this.uiScale), cyHud).setFontSize(`${Math.round(Math.max(17, 23 * this.uiScale))}px`);
      this.hudOrdersText.setPosition(padX + leftW * 0.34, cyHud).setFontSize(`${Math.round(Math.max(13, 16 * this.uiScale))}px`);
      this.hudLivesText.setPosition(padX + leftW * 0.68, cyHud).setFontSize(`${Math.round(Math.max(16, 21 * this.uiScale))}px`);
      this.hudStreakText.setPosition(padX + 10, topY + hudH + 14).setFontSize(`${Math.round(Math.max(13, 16 * this.uiScale))}px`);
      const muteSize = Math.max(44, Math.round(46 * this.uiScale));
      const rightBtnX = w - padX - muteSize / 2;
      this.muteBtn.setPosition(rightBtnX, cyHud);
      this.muteBtn.setSize(muteSize, Math.max(44, hudH));
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(16774885, 0.94);
      this.muteBtnBg.fillRoundedRect(-muteSize / 2, -hudH / 2, muteSize, hudH, 14);
      this.muteBtnBg.lineStyle(3, 9393710, 1);
      this.muteBtnBg.strokeRoundedRect(-muteSize / 2, -hudH / 2, muteSize, hudH, 14);
      this.muteBtnText.setFontSize(`${Math.round(Math.max(13, 15 * this.uiScale))}px`);
      const bestPlateW = Math.round(Math.max(105, 138 * this.uiScale));
      const bestPlateX = rightBtnX - muteSize / 2 - 10 - bestPlateW;
      this.hudRightBg.clear();
      this.hudRightBg.fillStyle(16774885, 0.94);
      this.hudRightBg.fillRoundedRect(bestPlateX, topY, bestPlateW, hudH, 16);
      this.hudRightBg.lineStyle(3, 9393710, 1);
      this.hudRightBg.strokeRoundedRect(bestPlateX, topY, bestPlateW, hudH, 16);
      this.hudBestText.setPosition(bestPlateX + bestPlateW - 12, cyHud).setFontSize(`${Math.round(Math.max(13, 16 * this.uiScale))}px`);
      const custBandY = topY + hudH + Math.max(46, h * 0.088);
      this.custX = isNarrow ? w * 0.25 : w * 0.3;
      this.custY = custBandY;
      const custScale = this.getCustomerBaseScale();
      const frameR = Math.max(38, Math.round(52 * this.uiScale));
      this.customerFrameBg.clear();
      this.customerFrameBg.fillStyle(16774367, 0.95);
      this.customerFrameBg.fillCircle(this.custX, this.custY, frameR + 4);
      this.customerFrameBg.lineStyle(4, 10182710, 1);
      this.customerFrameBg.strokeCircle(this.custX, this.custY, frameR + 4);
      this.customerSprite.setPosition(this.custX, this.custY).setScale(custScale);
      this.customerHitZone.setPosition(this.custX, this.custY).setSize(frameR * 2.2, frameR * 2.2);
      const speechX = this.custX + frameR + 14;
      const speechW = Math.min(w * 0.34, Math.round(350 * Math.max(0.75, this.uiScale)));
      const speechH = Math.max(70, Math.round(86 * this.uiScale));
      const speechY = this.custY - speechH / 2;
      this.speechBg.clear();
      this.speechBg.fillStyle(16775660, 0.96);
      this.speechBg.fillRoundedRect(speechX, speechY, speechW, speechH, 16);
      this.speechBg.lineStyle(3, 12090182, 1);
      this.speechBg.strokeRoundedRect(speechX, speechY, speechW, speechH, 16);
      this.customerNameText.setPosition(speechX + 14, speechY + speechH * 0.23).setFontSize(`${Math.round(Math.max(15, 20 * this.uiScale))}px`);
      this.customerMsgText.setPosition(speechX + 14, speechY + speechH * 0.5).setFontSize(`${Math.round(Math.max(13, 15 * this.uiScale))}px`);
      this.patienceLabel.setPosition(speechX + 14, speechY + speechH * 0.78).setFontSize(`${Math.round(Math.max(11, 13 * this.uiScale))}px`);
      const breathW = Math.max(106, Math.round(134 * this.uiScale));
      const breathH = Math.max(46, Math.round(54 * this.uiScale));
      const breathX = Math.min(w - padX - breathW / 2, speechX + speechW + 14 + breathW / 2);
      this.breathBtn.setPosition(breathX, this.custY).setSize(breathW, breathH);
      this.breathBtnBg.clear();
      this.breathBtnBg.fillStyle(4955786, 1);
      this.breathBtnBg.fillRoundedRect(-breathW / 2, -breathH / 2 + 3, breathW, breathH, 16);
      this.breathBtnBg.fillStyle(12054751, 1);
      this.breathBtnBg.fillRoundedRect(-breathW / 2, -breathH / 2, breathW, breathH, 16);
      this.breathBtnBg.lineStyle(3, 3900787, 1);
      this.breathBtnBg.strokeRoundedRect(-breathW / 2, -breathH / 2, breathW, breathH, 16);
      this.breathBtnText.setFontSize(`${Math.round(Math.max(13, 16 * this.uiScale))}px`);
      const midY = h * 0.505;
      this.trayW = Math.min(w * 0.42, h * 0.29 * 2, 500);
      this.trayH = this.trayW * 0.5;
      this.trayX = w * 0.49;
      this.trayY = midY;
      this.traySprite.setPosition(this.trayX, this.trayY).setScale(this.trayW / 512, this.trayH / 256);
      this.trayZone.setPosition(this.trayX, this.trayY).setSize(this.trayW + 40, this.trayH + 40);
      const bondY = this.trayY + this.trayH / 2 + Math.max(22, 26 * this.uiScale);
      this.bondText.setPosition(this.trayX, bondY).setFontSize(`${Math.round(Math.max(17, 25 * this.uiScale))}px`);
      this.drawBondPlate();
      this.bakerX = Math.max(w * 0.13, this.trayX - this.trayW / 2 - Math.max(76, 108 * this.uiScale));
      this.bakerY = midY + 4;
      const bakerScale = Math.min(0.68, Math.max(0.38, 0.62 * this.uiScale));
      this.bakerSprite.setPosition(this.bakerX, this.bakerY).setScale(bakerScale);
      this.ovenX = Math.min(w * 0.87, this.trayX + this.trayW / 2 + Math.max(82, 118 * this.uiScale));
      this.ovenY = midY - 6;
      const ovenScale = Math.min(0.68, Math.max(0.38, 0.62 * this.uiScale));
      this.ovenSprite.setPosition(this.ovenX, this.ovenY).setScale(ovenScale);
      const ovenTagY = this.ovenY + 128 * ovenScale + Math.max(14, 18 * this.uiScale);
      this.ovenTagText.setPosition(this.ovenX, ovenTagY).setFontSize(`${Math.round(Math.max(13, 15 * this.uiScale))}px`);
      this.feedbackText.setPosition(this.trayX, this.trayY - this.trayH / 2 - Math.max(18, 24 * this.uiScale)).setFontSize(`${Math.round(Math.max(18, 28 * this.uiScale))}px`);
      this.renderTrayMuffins();
      this.layoutClusters();
      this.updatePatienceBar();
      this.updateOvenUi(this.order?.currentFilled === 10);
      this.refreshTitleOverlay();
      if (this.screen === "gameover") {
        this.refreshGameOverOverlay();
      }
    }
    getCustomerBaseScale() {
      return Math.min(0.42, Math.max(0.26, 0.38 * this.uiScale));
    }
    getSlotWorldPos(slotIndex) {
      const row = Math.floor(slotIndex / 5);
      const col = slotIndex % 5;
      const left = this.trayX - this.trayW / 2;
      const top = this.trayY - this.trayH / 2;
      return {
        x: left + COL_NORM[col] * this.trayW,
        y: top + ROW_NORM[row] * this.trayH
      };
    }
    renderTrayMuffins() {
      for (let i = 0; i < 10; i++) {
        if (this.trayMuffinSprites[i]) {
          this.trayMuffinSprites[i].destroy();
          this.trayMuffinSprites[i] = null;
        }
        this.traySlotRings[i]?.clear();
      }
      if (!this.order) return;
      const cupDiameter = this.trayW * 0.148;
      const muffinScale = cupDiameter * 0.96 / 256;
      for (let i = 0; i < 10; i++) {
        const pos = this.getSlotWorldPos(i);
        const flavor = this.order.muffinFlavors[i];
        if (flavor >= 0) {
          const spr = this.add.image(pos.x, pos.y, "muffins", flavor).setOrigin(0.5).setScale(muffinScale).setDepth(14);
          this.trayMuffinSprites[i] = spr;
        } else {
          const g = this.traySlotRings[i];
          g.lineStyle(2.5, 16771518, 0.65);
          g.strokeCircle(pos.x, pos.y, cupDiameter * 0.36);
        }
      }
    }
    rebuildClusters() {
      for (const cv of this.clusterVisuals) {
        cv.container.destroy(true);
        cv.hitZone.destroy();
      }
      this.clusterVisuals = [];
      for (let i = 0; i < this.choices.length; i++) {
        const choice = this.choices[i];
        const plate = this.add.image(0, 0, "doily_plate").setOrigin(0.5);
        const muffins = [];
        const offsets = getClusterOffsets(choice.count);
        for (const off of offsets) {
          const m = this.add.image(off.x, off.y, "muffins", choice.flavor).setOrigin(0.5);
          muffins.push(m);
        }
        const badgeBg = this.add.graphics();
        const badgeText = this.add.text(0, 0, `+${choice.count}`, {
          fontFamily: '"Lilita One", sans-serif',
          fontSize: "20px",
          color: "#5a2d12"
        }).setOrigin(0.5);
        const container = this.add.container(0, 0, [plate, ...muffins, badgeBg, badgeText]).setDepth(22);
        const hitZone = this.add.zone(0, 0, 140, 140).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(25);
        const cv = {
          choice,
          container,
          plate,
          muffins,
          badgeBg,
          badgeText,
          homeX: 0,
          homeY: 0,
          baseScale: 1,
          hitZone
        };
        hitZone.on("pointerdown", (pointer) => {
          if (this.screen !== "playing" || this.busyAnimating || choice.used) return;
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("sfx_pickup", 0.55);
          this.draggingCluster = cv;
          this.dragOffsetX = cv.container.x - pointer.x;
          this.dragOffsetY = cv.container.y - pointer.y;
          cv.container.setDepth(60);
          this.tweens.add({
            targets: cv.container,
            scale: cv.baseScale * 1.12,
            duration: 90,
            ease: "Quad.easeOut"
          });
        });
        this.clusterVisuals.push(cv);
      }
      this.layoutClusters();
    }
    layoutClusters() {
      const w = this.layoutW;
      const h = this.layoutH;
      const u = this.uiScale;
      const counterY = h * 0.825;
      const count = this.clusterVisuals.length;
      if (count === 0) return;
      const plateDiameter = Math.min(w * 0.17, h * 0.22, 134 * Math.max(0.75, u));
      const plateScale = plateDiameter / 256;
      const spanW = Math.min(w * 0.78, plateDiameter * 5.2);
      const startX = w / 2 - spanW / 2 + spanW / (count * 2);
      const stepX = spanW / count;
      for (let i = 0; i < count; i++) {
        const cv = this.clusterVisuals[i];
        cv.homeX = startX + i * stepX;
        cv.homeY = counterY;
        cv.baseScale = 1;
        cv.plate.setScale(plateScale);
        const offsets = getClusterOffsets(cv.choice.count);
        const muffinRadius = plateDiameter * (cv.choice.count <= 3 ? 0.34 : cv.choice.count <= 6 ? 0.27 : 0.22);
        const muffinScale = muffinRadius / 256;
        const spread = plateDiameter * 0.33;
        for (let j = 0; j < cv.muffins.length; j++) {
          const off = offsets[j] ?? { x: 0, y: 0 };
          cv.muffins[j].setPosition(off.x * spread, off.y * spread - 4).setScale(muffinScale);
        }
        const badgeY = plateDiameter * 0.44;
        const badgeW = Math.max(46, Math.round(52 * u));
        const badgeH = Math.max(26, Math.round(28 * u));
        cv.badgeBg.clear();
        cv.badgeBg.fillStyle(16773065, 1);
        cv.badgeBg.fillRoundedRect(-badgeW / 2, badgeY - badgeH / 2, badgeW, badgeH, 12);
        cv.badgeBg.lineStyle(2.5, 9393710, 1);
        cv.badgeBg.strokeRoundedRect(-badgeW / 2, badgeY - badgeH / 2, badgeW, badgeH, 12);
        cv.badgeText.setPosition(0, badgeY).setFontSize(`${Math.round(Math.max(15, 19 * u))}px`);
        if (this.draggingCluster !== cv) {
          cv.container.setPosition(cv.homeX, cv.homeY).setScale(cv.baseScale);
        }
        cv.hitZone.setPosition(cv.homeX, cv.homeY).setSize(plateDiameter * 1.12, plateDiameter * 1.18);
        cv.container.setVisible(!cv.choice.used);
        cv.hitZone.setVisible(!cv.choice.used);
      }
      this.highlightSelectedCluster();
    }
    highlightSelectedCluster() {
      for (let i = 0; i < this.clusterVisuals.length; i++) {
        const cv = this.clusterVisuals[i];
        if (i === this.selectedClusterIdx && !cv.choice.used) {
          cv.plate.setTint(16770716);
          cv.container.setScale(1.08);
        } else {
          cv.plate.clearTint();
          if (this.draggingCluster !== cv) {
            cv.container.setScale(1);
          }
        }
      }
    }
    isPointOverTray(x, y) {
      const pad = 42;
      return x >= this.trayX - this.trayW / 2 - pad && x <= this.trayX + this.trayW / 2 + pad && y >= this.trayY - this.trayH / 2 - pad && y <= this.trayY + this.trayH / 2 + pad;
    }
    updateTrayHoverPreview(px, py) {
      this.trayDropGlow.clear();
      if (!this.draggingCluster) return;
      const over = this.isPointOverTray(this.draggingCluster.container.x, this.draggingCluster.container.y) || this.isPointOverTray(px, py);
      if (!over) {
        this.updateBondReadout();
        return;
      }
      const total = this.order.currentFilled + this.draggingCluster.choice.count;
      const glowColor = total === 10 ? 16765516 : total > 10 ? 15887707 : 9099456;
      this.trayDropGlow.lineStyle(6, glowColor, 0.9);
      this.trayDropGlow.strokeRoundedRect(
        this.trayX - this.trayW / 2 - 6,
        this.trayY - this.trayH / 2 - 6,
        this.trayW + 12,
        this.trayH + 12,
        20
      );
      const status = total === 10 ? `${this.order.currentFilled} + ${this.draggingCluster.choice.count} = 10!` : total > 10 ? `${this.order.currentFilled} + ${this.draggingCluster.choice.count} = ${total} (Too many!)` : `${this.order.currentFilled} + ${this.draggingCluster.choice.count} = ${total} (Need ${10 - total} more)`;
      this.bondText.setText(status);
      this.drawBondPlate();
    }
    returnClusterHome(cv) {
      cv.container.setDepth(22);
      this.tweens.add({
        targets: cv.container,
        x: cv.homeX,
        y: cv.homeY,
        scale: cv.baseScale,
        duration: 180,
        ease: "Back.easeOut"
      });
    }
    attemptPlaceCluster(clusterIdx) {
      if (this.screen !== "playing" || this.busyAnimating) return;
      const cv = this.clusterVisuals[clusterIdx];
      if (!cv || cv.choice.used) return;
      const addCount = cv.choice.count;
      const newTotal = this.order.currentFilled + addCount;
      if (newTotal === 10) {
        this.handleExactTen(cv);
      } else if (newTotal > 10) {
        this.handleOverfill(cv, newTotal);
      } else {
        this.handleUnderfill(cv, newTotal);
      }
    }
    handleExactTen(cv) {
      this.busyAnimating = true;
      cv.choice.used = true;
      cv.container.setVisible(false);
      cv.hitZone.setVisible(false);
      const prevCount = this.order.currentFilled;
      for (let i = prevCount; i < 10; i++) {
        this.order.muffinFlavors[i] = cv.choice.flavor;
      }
      this.order.currentFilled = 10;
      this.renderTrayMuffins();
      for (let i = prevCount; i < 10; i++) {
        const spr = this.trayMuffinSprites[i];
        if (spr) {
          const targetS = spr.scale;
          spr.setScale(targetS * 0.2);
          this.tweens.add({
            targets: spr,
            scale: targetS,
            duration: 240,
            delay: (i - prevCount) * 35,
            ease: "Back.easeOut"
          });
        }
      }
      this.audio.playSfx("sfx_exact10", 0.72);
      this.setBakerPose("cheer", 1.4);
      this.updateOvenUi(true);
      this.bondText.setText(`${prevCount} + ${cv.choice.count} = 10! Perfect!`);
      this.drawBondPlate();
      this.customerMsgText.setText("Mmm! Perfect 10! Thank you!");
      this.showFeedback("EXACT 10! OVEN UNLOCKED!", "#ffe875");
      this.ordersCompleted += 1;
      this.streak += 1;
      const patienceBonus = Math.round(this.order.patience / 100 * 5);
      const streakBonus = Math.min(5, Math.max(0, this.streak - 1));
      const earned = 10 + patienceBonus + streakBonus;
      this.score += earned;
      if (this.score > this.saveData.bestScore) {
        this.saveData.bestScore = this.score;
      }
      if (this.ordersCompleted > this.saveData.bestOrders) {
        this.saveData.bestOrders = this.ordersCompleted;
      }
      persistSaveData(this.saveData);
      this.time.delayedCall(380, () => {
        if (!this.scene.isActive() || this.screen !== "playing") return;
        this.audio.playSfx("sfx_oven_ding", 0.7);
        this.spawnStarTips(Math.min(5, 2 + Math.floor(earned / 5)));
        this.updateHudText();
      });
      this.time.delayedCall(1250, () => {
        if (!this.scene.isActive() || this.screen !== "playing") return;
        this.startNextOrder(true);
      });
    }
    handleOverfill(cv, attemptedTotal) {
      this.audio.playSfx("sfx_overfill", 0.7);
      this.setBakerPose("surprised", 1.1);
      this.streak = 0;
      this.updateHudText();
      const overflow = attemptedTotal - 10;
      this.customerMsgText.setText(`Whoa! ${attemptedTotal} is too many!`);
      this.showFeedback(`OVERFILL! (${this.order.currentFilled} + ${cv.choice.count} = ${attemptedTotal})`, "#ff9c8a");
      const baseX = this.trayX;
      this.tweens.add({
        targets: this.traySprite,
        x: baseX + 8,
        duration: 55,
        yoyo: true,
        repeat: 3,
        onComplete: () => this.traySprite.setX(baseX)
      });
      for (let i = 0; i < Math.min(6, overflow + 1); i++) {
        const m = this.add.image(this.trayX + import_phaser2.default.Math.Between(-40, 40), this.trayY, "muffins", cv.choice.flavor).setScale(0.24 * this.uiScale).setDepth(55);
        const vx = import_phaser2.default.Math.Between(-150, 150);
        const peakY = this.trayY - import_phaser2.default.Math.Between(70, 130);
        this.tweens.add({
          targets: m,
          x: m.x + vx,
          y: peakY,
          angle: import_phaser2.default.Math.Between(-180, 180),
          duration: 280,
          ease: "Quad.easeOut",
          onComplete: () => {
            this.tweens.add({
              targets: m,
              y: peakY + 140,
              alpha: 0,
              duration: 300,
              ease: "Quad.easeIn",
              onComplete: () => m.destroy()
            });
          }
        });
      }
      this.returnClusterHome(cv);
      this.updateBondReadout();
    }
    handleUnderfill(cv, newTotal) {
      this.audio.playSfx("sfx_place", 0.6);
      this.time.delayedCall(120, () => {
        if (this.scene.isActive()) this.audio.playSfx("sfx_underfill", 0.55);
      });
      const prevCount = this.order.currentFilled;
      for (let i = prevCount; i < newTotal; i++) {
        this.order.muffinFlavors[i] = cv.choice.flavor;
      }
      this.order.currentFilled = newTotal;
      this.renderTrayMuffins();
      const remaining = 10 - newTotal;
      this.customerMsgText.setText(`Almost! Need ${remaining} more to make 10.`);
      this.showFeedback(`OVEN LOCKED \u2022 Need ${remaining} more!`, "#ffe5b4");
      const ox = this.ovenX;
      this.tweens.add({
        targets: this.ovenSprite,
        x: ox + 5,
        duration: 50,
        yoyo: true,
        repeat: 2,
        onComplete: () => this.ovenSprite.setX(ox)
      });
      this.choices = generateClusterChoices(remaining, cv.choice.flavor);
      this.rebuildClusters();
      this.updateOvenUi(false);
      this.updateBondReadout();
    }
    triggerDeepBreath() {
      if (this.screen !== "playing" || this.busyAnimating) return;
      this.audio.unlockAndStartBgm();
      this.audio.playSfx("sfx_breathe", 0.72);
      this.order.patience = this.order.maxPatience;
      this.order.breathsTaken += 1;
      this.score = Math.max(0, this.score - BREATH_PENALTY);
      this.setBakerPose("breathe", 1.3);
      this.customerMsgText.setText("Aah, deep breath... take your time!");
      this.showFeedback(`Deep Breath! Patience Reset (-${BREATH_PENALTY} \u2605)`, "#b7f5e1");
      this.updateHudText();
      this.updatePatienceBar();
      for (let i = 0; i < 2; i++) {
        const ring = this.add.circle(this.custX, this.custY, 32, 12054751, 0).setDepth(40);
        ring.setStrokeStyle(4, 9298120, 0.85);
        this.tweens.add({
          targets: ring,
          scale: 2.6,
          alpha: 0,
          duration: 680,
          delay: i * 160,
          ease: "Sine.easeOut",
          onComplete: () => ring.destroy()
        });
      }
    }
    spawnStarTips(count) {
      this.audio.playSfx("sfx_star", 0.65);
      const targetX = this.hudStarIcon.x;
      const targetY = this.hudStarIcon.y;
      for (let i = 0; i < count; i++) {
        const star = this.add.image(this.custX + import_phaser2.default.Math.Between(-24, 24), this.custY, "star_tip").setScale(0.18 * this.uiScale).setDepth(65);
        this.tweens.add({
          targets: star,
          x: targetX,
          y: targetY,
          scale: 0.12 * this.uiScale,
          angle: 360,
          duration: 540,
          delay: i * 75,
          ease: "Cubic.easeInOut",
          onComplete: () => {
            star.destroy();
            this.tweens.add({
              targets: this.hudStarIcon,
              scale: 0.17 * Math.max(0.75, this.uiScale),
              duration: 90,
              yoyo: true
            });
          }
        });
      }
    }
    setBakerPose(pose, durationSec) {
      this.bakerPose = pose;
      this.bakerPoseTimer = durationSec;
      const frameMap = {
        idle: 0,
        cheer: 1,
        surprised: 2,
        breathe: 3
      };
      this.bakerSprite.setFrame(frameMap[pose]);
      if (pose === "cheer") {
        this.tweens.add({
          targets: this.bakerSprite,
          y: this.bakerY - 14,
          duration: 160,
          yoyo: true,
          repeat: 1,
          ease: "Sine.easeOut"
        });
      }
    }
    showFeedback(msg, color) {
      this.tweens.killTweensOf(this.feedbackText);
      this.feedbackText.setText(msg).setColor(color).setAlpha(1).setScale(0.85);
      this.tweens.add({
        targets: this.feedbackText,
        scale: 1,
        duration: 140,
        ease: "Back.easeOut",
        onComplete: () => {
          this.tweens.add({
            targets: this.feedbackText,
            alpha: 0,
            duration: 380,
            delay: 900
          });
        }
      });
    }
    updateHudText() {
      this.hudScoreText.setText(`${this.score}`);
      this.hudOrdersText.setText(`Orders: ${this.ordersCompleted}`);
      const hearts = "\u2665".repeat(Math.max(0, this.lives)) + "\u2661".repeat(Math.max(0, MAX_LIVES - this.lives));
      this.hudLivesText.setText(hearts);
      this.hudStreakText.setText(this.streak >= 2 ? `Warm Streak x${this.streak}!` : "");
      this.hudBestText.setText(`Best: ${Math.max(this.saveData.bestScore, this.score)} \u2605`);
    }
    updateMuteLabel() {
      this.muteBtnText.setText(this.audio.isMuted() ? "OFF" : "SFX");
    }
    updateCustomerUi() {
      if (!this.order) return;
      this.customerSprite.setFrame(this.order.customerFrame);
      this.customerNameText.setText(this.order.customerName);
      this.customerMsgText.setText(`I have ${this.order.currentFilled}. Let's make 10!`);
      this.updatePatienceBar();
    }
    updatePatienceBar() {
      if (!this.order) return;
      const isNarrow = this.layoutW < 900;
      const frameR = Math.max(38, Math.round(52 * this.uiScale));
      const speechX = this.custX + frameR + 14;
      const speechW = Math.min(this.layoutW * 0.34, Math.round(350 * Math.max(0.75, this.uiScale)));
      const speechH = Math.max(70, Math.round(86 * this.uiScale));
      const speechY = this.custY - speechH / 2;
      const barX = speechX + (isNarrow ? 68 : 76);
      const barW = Math.max(70, speechW - (isNarrow ? 82 : 92));
      const barH = Math.max(12, Math.round(14 * this.uiScale));
      const barY = speechY + speechH * 0.78 - barH / 2;
      const pct = import_phaser2.default.Math.Clamp(this.order.patience / this.order.maxPatience, 0, 1);
      const fillColor = pct > 0.55 ? 6145180 : pct > 0.28 ? 15906116 : 15031637;
      this.patienceBg.clear();
      this.patienceBg.fillStyle(15259068, 1);
      this.patienceBg.fillRoundedRect(barX, barY, barW, barH, 7);
      this.patienceFill.clear();
      if (pct > 0.01) {
        this.patienceFill.fillStyle(fillColor, 1);
        this.patienceFill.fillRoundedRect(barX, barY, Math.max(10, barW * pct), barH, 7);
      }
    }
    updateOvenUi(unlocked) {
      this.ovenSprite.setFrame(unlocked ? 1 : 0);
      this.ovenGlow.clear();
      const need = this.order ? Math.max(0, 10 - this.order.currentFilled) : 0;
      if (unlocked) {
        this.ovenGlow.fillStyle(16764758, 0.38);
        this.ovenGlow.fillCircle(this.ovenX, this.ovenY, 96 * this.uiScale);
        this.ovenTagText.setText("BAKING! 10/10");
      } else {
        this.ovenTagText.setText(`LOCKED \u2022 Need ${need}`);
      }
      const tagW = Math.max(112, this.ovenTagText.width + 22);
      const tagH = Math.max(26, Math.round(28 * this.uiScale));
      this.ovenTagBg.clear();
      this.ovenTagBg.fillStyle(unlocked ? 14254616 : 7028258, 0.95);
      this.ovenTagBg.fillRoundedRect(
        this.ovenTagText.x - tagW / 2,
        this.ovenTagText.y - tagH / 2,
        tagW,
        tagH,
        12
      );
    }
    updateBondReadout() {
      if (!this.order) return;
      if (this.order.currentFilled === 10) {
        this.bondText.setText("10 / 10 \u2014 READY TO BAKE!");
      } else {
        this.bondText.setText(`${this.order.currentFilled} + ? = 10`);
      }
      this.drawBondPlate();
    }
    drawBondPlate() {
      const padX = 24;
      const plateW = Math.max(180, this.bondText.width + padX * 2);
      const plateH = Math.max(34, Math.round(40 * this.uiScale));
      this.bondPlate.clear();
      this.bondPlate.fillStyle(16774885, 0.96);
      this.bondPlate.fillRoundedRect(
        this.bondText.x - plateW / 2,
        this.bondText.y - plateH / 2,
        plateW,
        plateH,
        16
      );
      this.bondPlate.lineStyle(3, 13076795, 1);
      this.bondPlate.strokeRoundedRect(
        this.bondText.x - plateW / 2,
        this.bondText.y - plateH / 2,
        plateW,
        plateH,
        16
      );
    }
    stepSimulation(dtSec) {
      if (this.isPaused) return;
      this.elapsedTime += dtSec;
      if (this.bakerPose === "idle") {
        this.bakerSprite.y = this.bakerY + Math.sin(this.elapsedTime * 2.4) * 3;
      }
      this.customerSprite.y = this.custY + Math.sin(this.elapsedTime * 2.1 + 1.2) * 2.5;
      if (this.bakerPoseTimer > 0) {
        this.bakerPoseTimer -= dtSec;
        if (this.bakerPoseTimer <= 0) {
          this.setBakerPose("idle", 0);
        }
      }
      if (this.screen !== "playing" || this.busyAnimating) return;
      this.order.patience = Math.max(0, this.order.patience - this.order.patienceDrainPerSec * dtSec);
      this.updatePatienceBar();
      if (this.order.patience < 68) {
        this.steamTimer += dtSec;
        const interval = this.order.patience < 30 ? 0.35 : 0.65;
        if (this.steamTimer >= interval) {
          this.steamTimer = 0;
          this.spawnSteamPuff();
        }
      }
      if (this.order.patience <= 0) {
        this.handlePatienceExpired();
      }
    }
    spawnSteamPuff() {
      const puff = this.add.circle(
        this.custX + import_phaser2.default.Math.Between(-22, 22),
        this.custY - 36 * this.uiScale,
        import_phaser2.default.Math.Between(6, 10) * this.uiScale,
        16777215,
        0.55
      ).setDepth(28);
      this.tweens.add({
        targets: puff,
        y: puff.y - 38 * this.uiScale,
        x: puff.x + import_phaser2.default.Math.Between(-12, 12),
        scale: 1.8,
        alpha: 0,
        duration: 750,
        ease: "Sine.easeOut",
        onComplete: () => puff.destroy()
      });
    }
    handlePatienceExpired() {
      this.busyAnimating = true;
      this.audio.playSfx("sfx_underfill", 0.65);
      this.setBakerPose("surprised", 1);
      this.lives = Math.max(0, this.lives - 1);
      this.streak = 0;
      this.updateHudText();
      if (this.lives <= 0) {
        this.screen = "gameover";
        if (this.score > this.saveData.bestScore) {
          this.saveData.bestScore = this.score;
        }
        if (this.ordersCompleted > this.saveData.bestOrders) {
          this.saveData.bestOrders = this.ordersCompleted;
        }
        persistSaveData(this.saveData);
        this.refreshGameOverOverlay();
        this.gameoverOverlay.setVisible(true);
        return;
      }
      this.showFeedback("Customer had to head out! Next order...", "#ffd0a6");
      this.time.delayedCall(950, () => {
        if (!this.scene.isActive() || this.screen !== "playing") return;
        this.startNextOrder(true);
      });
    }
    pollHardwareGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      let pad = null;
      for (let i = 0; i < pads.length; i++) {
        if (pads[i]?.connected) {
          pad = pads[i];
          break;
        }
      }
      if (!pad) return;
      const pressed = (idx) => {
        const cur = Boolean(pad.buttons[idx]?.pressed);
        const prev = Boolean(this.lastGamepadButtons[idx]);
        return cur && !prev;
      };
      const axisX = pad.axes[0] ?? 0;
      if (this.screen === "title" || this.screen === "gameover") {
        if (pressed(0) || pressed(9)) this.startGame();
      } else if (this.screen === "playing" && !this.busyAnimating) {
        if (pressed(14) || axisX < -0.55 && this.lastGamepadAxisX >= -0.55) {
          this.selectedClusterIdx = this.selectedClusterIdx <= 0 ? this.choices.length - 1 : this.selectedClusterIdx - 1;
          this.highlightSelectedCluster();
        } else if (pressed(15) || axisX > 0.55 && this.lastGamepadAxisX <= 0.55) {
          this.selectedClusterIdx = (this.selectedClusterIdx + 1) % this.choices.length;
          this.highlightSelectedCluster();
        } else if (pressed(0) && this.selectedClusterIdx >= 0) {
          const idx = this.selectedClusterIdx;
          this.selectedClusterIdx = -1;
          this.highlightSelectedCluster();
          this.attemptPlaceCluster(idx);
        } else if (pressed(1) || pressed(3)) {
          this.triggerDeepBreath();
        }
      }
      this.lastGamepadAxisX = axisX;
      this.lastGamepadButtons = pad.buttons.map((b) => b.pressed);
    }
    update(_time, delta) {
      const dtSec = Math.min(0.1, delta / 1e3);
      this.pollHardwareGamepad();
      this.stepSimulation(dtSec);
    }
    getStateSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        bestScore: Math.max(this.saveData.bestScore, this.score),
        ordersCompleted: this.ordersCompleted,
        lives: this.lives,
        maxLives: MAX_LIVES,
        streak: this.streak,
        trayFilled: this.order ? this.order.currentFilled : 0,
        trayNeeded: this.order ? Math.max(0, 10 - this.order.currentFilled) : 10,
        patience: this.order ? Math.round(this.order.patience) : 100,
        ovenUnlocked: this.order ? this.order.currentFilled === 10 : false,
        clusters: this.choices.map((c) => c.used ? 0 : c.count),
        player: {
          x: Math.round(this.bakerX),
          y: Math.round(this.bakerY),
          pose: this.bakerPose
        }
      };
    }
    registerGameHandle() {
      const sceneRef = this;
      window.game = {
        get state() {
          return sceneRef.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / 0.05));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            sceneRef.stepSimulation(dt);
          }
        },
        pause() {
          sceneRef.isPaused = true;
        },
        resume() {
          sceneRef.isPaused = false;
        },
        startGame() {
          sceneRef.startGame();
        },
        placeClusterIndex(index) {
          sceneRef.attemptPlaceCluster(index);
        },
        triggerDeepBreath() {
          sceneRef.triggerDeepBreath();
        }
      };
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser3.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#3e2415",
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      autoCenter: import_phaser3.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR"
    },
    scene: [BootScene, BakeryScene]
  };
  var game = new import_phaser3.default.Game(config);
  game.events.once("ready", () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWtLWXQzMC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvQmFrZXJ5U2NlbmUudHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9vcmRlcnMudHMiLCAiLi4vc3JjL3BsYXRmb3JtLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJvb3RTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jvb3RTY2VuZSc7XG5pbXBvcnQgeyBCYWtlcnlTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jha2VyeVNjZW5lJztcblxuY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICBiYWNrZ3JvdW5kQ29sb3I6ICcjM2UyNDE1JyxcbiAgc2NhbGU6IHtcbiAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gIH0sXG4gIHJlbmRlcjoge1xuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gIH0sXG4gIHNjZW5lOiBbQm9vdFNjZW5lLCBCYWtlcnlTY2VuZV0sXG59O1xuXG5jb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbi8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICBpZiAoY2FudmFzKSB7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuICB9XG59KTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcblxuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiwgd2lkdGgsIGhlaWdodCwgMHgzZTI0MTUpO1xuICAgIGJnLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgbG9hZGluZ1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQod2lkdGggLyAyLCBoZWlnaHQgLyAyIC0gMjAsICdXYXJtaW5nIHVwIHRoZSBCYWtlcnkgT3Zlbi4uLicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY0ZGYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJhckJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiArIDI0LCAyODAsIDE0LCAweDZiM2YyMyk7XG4gICAgY29uc3QgYmFyRmlsbCA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3aWR0aCAvIDIgLSAxMzgsIGhlaWdodCAvIDIgKyAyNCwgNCwgMTAsIDB4ZjdjNTUyKS5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMubG9hZC5vbigncHJvZ3Jlc3MnLCAodmFsOiBudW1iZXIpID0+IHtcbiAgICAgIGJhckZpbGwud2lkdGggPSBNYXRoLm1heCg0LCAyNzYgKiB2YWwpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdjb21wbGV0ZScsICgpID0+IHtcbiAgICAgIGxvYWRpbmdUZXh0LnNldFRleHQoJ1JlYWR5IHRvIEJha2UhJyk7XG4gICAgfSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kcyAmIHNpbmdsZSBzcHJpdGVzXG4gICAgdGhpcy5sb2FkLmltYWdlKCdiYWtlcnlfY291bnRlcicsICdhc3NldHMvYmFja2dyb3VuZHMvYmFrZXJ5X2NvdW50ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtdWZmaW5fdHJheScsICdhc3NldHMvc3ByaXRlcy9tdWZmaW5fdHJheS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3N0YXJfdGlwJywgJ2Fzc2V0cy9zcHJpdGVzL3N0YXJfdGlwLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZG9pbHlfcGxhdGUnLCAnYXNzZXRzL3Nwcml0ZXMvZG9pbHlfcGxhdGUucG5nJyk7XG5cbiAgICAvLyBTcHJpdGVzaGVldHMgKHBvd2VyLW9mLXR3byBkaW1lbnNpb25zIGZyb20gYXNzZXRfYWRkX2Fzc2V0KVxuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnbXVmZmlucycsICdhc3NldHMvc3ByaXRlcy9tdWZmaW5zX3NoZWV0XzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnb3ZlbicsICdhc3NldHMvc3ByaXRlcy9vdmVuX3NoZWV0XzJ4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnYmFrZXInLCAnYXNzZXRzL3Nwcml0ZXMvYmFrZXJfc2hlZXRfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdjdXN0b21lcnMnLCAnYXNzZXRzL3Nwcml0ZXMvY3VzdG9tZXJzX3NoZWV0XzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuXG4gICAgLy8gQXVkaW9cbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2Jha2VyeV9iZ20nLCAnYXNzZXRzL2F1ZGlvL2Jha2VyeV9iZ20ubXAzJyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfcGlja3VwJywgJ2Fzc2V0cy9hdWRpby9zZnhfcGlja3VwLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3BsYWNlJywgJ2Fzc2V0cy9hdWRpby9zZnhfcGxhY2Uud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfZXhhY3QxMCcsICdhc3NldHMvYXVkaW8vc2Z4X2V4YWN0MTAud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfb3Zlbl9kaW5nJywgJ2Fzc2V0cy9hdWRpby9zZnhfb3Zlbl9kaW5nLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X292ZXJmaWxsJywgJ2Fzc2V0cy9hdWRpby9zZnhfb3ZlcmZpbGwud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfdW5kZXJmaWxsJywgJ2Fzc2V0cy9hdWRpby9zZnhfdW5kZXJmaWxsLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3N0YXInLCAnYXNzZXRzL2F1ZGlvL3NmeF9zdGFyLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2JyZWF0aGUnLCAnYXNzZXRzL2F1ZGlvL3NmeF9icmVhdGhlLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2NsaWNrJywgJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2Jyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc3RhcnRCYWtlcnkgPSAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdCYWtlcnlTY2VuZScpO1xuICAgIH07XG5cbiAgICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMubG9hZCkge1xuICAgICAgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgUHJvbWlzZS5hbGwoW1xuICAgICAgICAgIGRvY3VtZW50LmZvbnRzLmxvYWQoJzQwMCAzNnB4IFwiTGlsaXRhIE9uZVwiJyksXG4gICAgICAgICAgZG9jdW1lbnQuZm9udHMubG9hZCgnNDAwIDE4cHggXCJWYXJlbGEgUm91bmRcIicpLFxuICAgICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBdKSxcbiAgICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgOTAwKSksXG4gICAgICBdKS50aGVuKHN0YXJ0QmFrZXJ5LCBzdGFydEJha2VyeSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHN0YXJ0QmFrZXJ5KCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQmFrZXJ5QXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBjcmVhdGVDdXN0b21lck9yZGVyLCBnZW5lcmF0ZUNsdXN0ZXJDaG9pY2VzLCBnZXRDbHVzdGVyT2Zmc2V0cyB9IGZyb20gJy4uL29yZGVycyc7XG5pbXBvcnQgeyBERUZBVUxUX1NBVkUsIGxvYWRTYXZlRGF0YSwgcGVyc2lzdFNhdmVEYXRhLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHtcbiAgQmFrZXJQb3NlLFxuICBDbHVzdGVyQ2hvaWNlLFxuICBDdXN0b21lck9yZGVyLFxuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgU2F2ZURhdGEsXG59IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIENsdXN0ZXJWaXN1YWwge1xuICBjaG9pY2U6IENsdXN0ZXJDaG9pY2U7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcGxhdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbXVmZmluczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW107XG4gIGJhZGdlQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgYmFkZ2VUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgaG9tZVg6IG51bWJlcjtcbiAgaG9tZVk6IG51bWJlcjtcbiAgYmFzZVNjYWxlOiBudW1iZXI7XG4gIGhpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xufVxuXG5jb25zdCBDT0xfTk9STSA9IFswLjE1NSwgMC4zMjcsIDAuNSwgMC42NzMsIDAuODQ1XTtcbmNvbnN0IFJPV19OT1JNID0gWzAuMzI4LCAwLjY3Ml07XG5jb25zdCBNQVhfTElWRVMgPSAzO1xuY29uc3QgQlJFQVRIX1BFTkFMVFkgPSAyO1xuXG5leHBvcnQgY2xhc3MgQmFrZXJ5U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICAvLyBDb3JlIHN0YXRlXG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgb3JkZXJzQ29tcGxldGVkID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IE1BWF9MSVZFUztcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIHByZXZGaWxsZWQgPSAtMTtcbiAgcHJpdmF0ZSBzYXZlRGF0YTogU2F2ZURhdGEgPSB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICBwcml2YXRlIGlzUGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgYnVzeUFuaW1hdGluZyA9IGZhbHNlO1xuXG4gIC8vIEFjdGl2ZSBvcmRlciAmIGNob2ljZXNcbiAgcHJpdmF0ZSBvcmRlciE6IEN1c3RvbWVyT3JkZXI7XG4gIHByaXZhdGUgY2hvaWNlczogQ2x1c3RlckNob2ljZVtdID0gW107XG4gIHByaXZhdGUgc2VsZWN0ZWRDbHVzdGVySWR4ID0gLTE7XG4gIHByaXZhdGUgZHJhZ2dpbmdDbHVzdGVyOiBDbHVzdGVyVmlzdWFsIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ09mZnNldFggPSAwO1xuICBwcml2YXRlIGRyYWdPZmZzZXRZID0gMDtcbiAgcHJpdmF0ZSBiYWtlclBvc2U6IEJha2VyUG9zZSA9ICdpZGxlJztcbiAgcHJpdmF0ZSBiYWtlclBvc2VUaW1lciA9IDA7XG4gIHByaXZhdGUgc3RlYW1UaW1lciA9IDA7XG4gIHByaXZhdGUgZWxhcHNlZFRpbWUgPSAwO1xuICBwcml2YXRlIGxhc3RHYW1lcGFkQnV0dG9uczogYm9vbGVhbltdID0gW107XG4gIHByaXZhdGUgbGFzdEdhbWVwYWRBeGlzWCA9IDA7XG5cbiAgLy8gU3lzdGVtc1xuICBwcml2YXRlIGF1ZGlvITogQmFrZXJ5QXVkaW87XG4gIHByaXZhdGUgdW5zdWJBdXRvU2F2ZT86ICgpID0+IHZvaWQ7XG5cbiAgLy8gTGF5b3V0IGdlb21ldHJ5XG4gIHByaXZhdGUgbGF5b3V0VyA9IDEyODA7XG4gIHByaXZhdGUgbGF5b3V0SCA9IDcyMDtcbiAgcHJpdmF0ZSB1aVNjYWxlID0gMTtcbiAgcHJpdmF0ZSB0cmF5WCA9IDY0MDtcbiAgcHJpdmF0ZSB0cmF5WSA9IDM0MDtcbiAgcHJpdmF0ZSB0cmF5VyA9IDQ2MDtcbiAgcHJpdmF0ZSB0cmF5SCA9IDIzMDtcbiAgcHJpdmF0ZSBvdmVuWCA9IDEwODA7XG4gIHByaXZhdGUgb3ZlblkgPSAzNDA7XG4gIHByaXZhdGUgYmFrZXJYID0gMTgwO1xuICBwcml2YXRlIGJha2VyWSA9IDM1MDtcbiAgcHJpdmF0ZSBjdXN0WCA9IDQzMDtcbiAgcHJpdmF0ZSBjdXN0WSA9IDEyNTtcblxuICAvLyBEaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRyYXlEcm9wR2xvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0cmF5U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRyYXlTbG90UmluZ3M6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljc1tdID0gW107XG4gIHByaXZhdGUgdHJheU11ZmZpblNwcml0ZXM6IEFycmF5PFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSB8IG51bGw+ID0gW107XG4gIHByaXZhdGUgdHJheVpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgcHJpdmF0ZSBib25kUGxhdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYm9uZFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIG92ZW5TcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgb3Zlbkdsb3chOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgb3ZlblRhZ0JnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG92ZW5UYWdUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBiYWtlclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjdXN0b21lckZyYW1lQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY3VzdG9tZXJTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY3VzdG9tZXJIaXRab25lITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG5cbiAgcHJpdmF0ZSBzcGVlY2hCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjdXN0b21lck5hbWVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgY3VzdG9tZXJNc2dUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcGF0aWVuY2VCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwYXRpZW5jZUZpbGwhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGF0aWVuY2VMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgYnJlYXRoQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBicmVhdGhCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBicmVhdGhCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gVG9wIEhVRFxuICBwcml2YXRlIGh1ZExlZnRCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBodWRTdGFySWNvbiE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBodWRTY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRPcmRlcnNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkTGl2ZXNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkU3RyZWFrVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgaHVkUmlnaHRCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBodWRCZXN0VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG11dGVCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtdXRlQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgY2x1c3RlclZpc3VhbHM6IENsdXN0ZXJWaXN1YWxbXSA9IFtdO1xuICBwcml2YXRlIGZlZWRiYWNrVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIE92ZXJsYXlzIChpbi1jYW52YXMsIGdhbWUtY29oZXNpdmUpXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBnYW1lb3Zlck92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQmFrZXJ5U2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5vcmRlcnNDb21wbGV0ZWQgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSBNQVhfTElWRVM7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMucHJldkZpbGxlZCA9IC0xO1xuICAgIHRoaXMuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmJ1c3lBbmltYXRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnNlbGVjdGVkQ2x1c3RlcklkeCA9IC0xO1xuICAgIHRoaXMuZHJhZ2dpbmdDbHVzdGVyID0gbnVsbDtcbiAgICB0aGlzLmJha2VyUG9zZSA9ICdpZGxlJztcbiAgICB0aGlzLmJha2VyUG9zZVRpbWVyID0gMDtcbiAgICB0aGlzLnN0ZWFtVGltZXIgPSAwO1xuICAgIHRoaXMuZWxhcHNlZFRpbWUgPSAwO1xuICAgIHRoaXMuY2x1c3RlclZpc3VhbHMgPSBbXTtcbiAgICB0aGlzLnRyYXlNdWZmaW5TcHJpdGVzID0gbmV3IEFycmF5KDEwKS5maWxsKG51bGwpO1xuICAgIHRoaXMudHJheVNsb3RSaW5ncyA9IFtdO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBuZXcgQmFrZXJ5QXVkaW8odGhpcywgdGhpcy5zYXZlRGF0YS5tdXRlZCk7XG5cbiAgICAvLyBIeWRyYXRlIHNhdmVkIGhpZ2ggc2NvcmUgYXN5bmNocm9ub3VzbHkgd2l0aG91dCBibG9ja2luZyBib290XG4gICAgdm9pZCBsb2FkU2F2ZURhdGEoKS50aGVuKChsb2FkZWQpID0+IHtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSBsb2FkZWQ7XG4gICAgICB0aGlzLmF1ZGlvLnNldE11dGVkKGxvYWRlZC5tdXRlZCk7XG4gICAgICB0aGlzLnVwZGF0ZUh1ZFRleHQoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVuc3ViQXV0b1NhdmUgPSByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7XG4gICAgICAuLi50aGlzLnNhdmVEYXRhLFxuICAgICAgYmVzdFNjb3JlOiBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RTY29yZSwgdGhpcy5zY29yZSksXG4gICAgICBiZXN0T3JkZXJzOiBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RPcmRlcnMsIHRoaXMub3JkZXJzQ29tcGxldGVkKSxcbiAgICAgIG11dGVkOiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSxcbiAgICB9KSk7XG5cbiAgICAvLyBCdWlsZCBzY2VuZSBsYXllcnNcbiAgICB0aGlzLmJ1aWxkV29ybGQoKTtcbiAgICB0aGlzLmJ1aWxkSHVkKCk7XG4gICAgdGhpcy5idWlsZFRpdGxlT3ZlcmxheSgpO1xuICAgIHRoaXMuYnVpbGRHYW1lT3Zlck92ZXJsYXkoKTtcblxuICAgIC8vIEdlbmVyYXRlIGluaXRpYWwgcHJldmlldyBvcmRlciBzbyBsaXZlIGJha2VyeSBiZWhpbmQgdGl0bGUgbG9va3Mgd2FybSAmIGZ1bGxcbiAgICB0aGlzLm9yZGVyID0gY3JlYXRlQ3VzdG9tZXJPcmRlcigwLCAtMSk7XG4gICAgdGhpcy5wcmV2RmlsbGVkID0gdGhpcy5vcmRlci5pbml0aWFsRmlsbGVkO1xuICAgIHRoaXMuY2hvaWNlcyA9IGdlbmVyYXRlQ2x1c3RlckNob2ljZXMoMTAgLSB0aGlzLm9yZGVyLmN1cnJlbnRGaWxsZWQsIHRoaXMub3JkZXIubXVmZmluRmxhdm9yc1swXSA/PyAwKTtcblxuICAgIC8vIElucHV0IHNldHVwXG4gICAgdGhpcy5zZXR1cElucHV0cygpO1xuXG4gICAgLy8gSW5pdGlhbCByZXNwb25zaXZlIGxheW91dFxuICAgIHRoaXMuYXBwbHlMYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMucmVuZGVyVHJheU11ZmZpbnMoKTtcbiAgICB0aGlzLnJlYnVpbGRDbHVzdGVycygpO1xuICAgIHRoaXMudXBkYXRlSHVkVGV4dCgpO1xuICAgIHRoaXMudXBkYXRlQ3VzdG9tZXJVaSgpO1xuICAgIHRoaXMudXBkYXRlT3ZlblVpKGZhbHNlKTtcblxuICAgIC8vIFJlc2l6ZSBsaXN0ZW5lciB3aXRoIGNsZWFuIHRlYXJkb3duXG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgdGhpcy5oYW5kbGVTaHV0ZG93biwgdGhpcyk7XG5cbiAgICAvLyBSZWdpc3RlciBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZVxuICAgIHRoaXMucmVnaXN0ZXJHYW1lSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQgPT4ge1xuICAgIGlmICghdGhpcy5zY2VuZS5pc0FjdGl2ZSgpKSByZXR1cm47XG4gICAgdGhpcy5hcHBseUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgfTtcblxuICBwcml2YXRlIGhhbmRsZVNodXRkb3duKCk6IHZvaWQge1xuICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgdGhpcy51bnN1YkF1dG9TYXZlPy4oKTtcbiAgICB0aGlzLnVuc3ViQXV0b1NhdmUgPSB1bmRlZmluZWQ7XG4gICAgdGhpcy5hdWRpbz8uZGVzdHJveSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFdvcmxkKCk6IHZvaWQge1xuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiYWtlcnlfY291bnRlcicpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDApO1xuXG4gICAgLy8gQ3VzdG9tZXIgcG9ydHJhaXQgc3RhdGlvbiAodG9wIGNlbnRlci1sZWZ0KVxuICAgIHRoaXMuY3VzdG9tZXJGcmFtZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMCk7XG4gICAgdGhpcy5jdXN0b21lclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjdXN0b21lcnMnLCAwKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDExKTtcbiAgICB0aGlzLmN1c3RvbWVySGl0Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAwLCAxMjAsIDEyMClcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgLnNldERlcHRoKDE1KTtcbiAgICB0aGlzLmN1c3RvbWVySGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5idXN5QW5pbWF0aW5nKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckRlZXBCcmVhdGgoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIEN1c3RvbWVyIHNwZWVjaCBidWJibGUgJiBzdGVhbWluZyBwYXRpZW5jZSBtZXRlclxuICAgIHRoaXMuc3BlZWNoQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLmN1c3RvbWVyTmFtZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0dyYW5kbWEgUm9zZScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjNmIzYTFlJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5jdXN0b21lck1zZ1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ01ha2UgMTAgbXVmZmlucywgcGxlYXNlIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyM0YzJjMTcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMucGF0aWVuY2VCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTEpO1xuICAgIHRoaXMucGF0aWVuY2VGaWxsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5wYXRpZW5jZUxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdQYXRpZW5jZScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyM3YTRhMmInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIC8vIERlZXAgQnJlYXRoIGNhbG0gYnV0dG9uXG4gICAgdGhpcy5icmVhdGhCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5icmVhdGhCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdEZWVwIEJyZWF0aFxcbigtMiBcdTI2MDUpJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyMxZTUwNDUnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuYnJlYXRoQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDAsIFt0aGlzLmJyZWF0aEJ0bkJnLCB0aGlzLmJyZWF0aEJ0blRleHRdKS5zZXREZXB0aCgxNik7XG4gICAgdGhpcy5icmVhdGhCdG4uc2V0U2l6ZSgxMzYsIDUyKTtcbiAgICB0aGlzLmJyZWF0aEJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5icmVhdGhCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuYnVzeUFuaW1hdGluZykge1xuICAgICAgICB0aGlzLnRyaWdnZXJEZWVwQnJlYXRoKCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgdGhpcy5icmVhdGhCdG4ub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gdGhpcy5icmVhdGhCdG4uc2V0U2NhbGUoMS4wNSkpO1xuICAgIHRoaXMuYnJlYXRoQnRuLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gdGhpcy5icmVhdGhCdG4uc2V0U2NhbGUoMSkpO1xuXG4gICAgLy8gQXBwcmVudGljZSBCYWtlciAobWlkZGxlIGxlZnQpXG4gICAgdGhpcy5iYWtlclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiYWtlcicsIDApLnNldE9yaWdpbigwLjUsIDAuNTUpLnNldERlcHRoKDE0KTtcblxuICAgIC8vIDJ4NSBDb3BwZXIgTXVmZmluIFRyYXkgKGNlbnRlcilcbiAgICB0aGlzLnRyYXlEcm9wR2xvdyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTEpO1xuICAgIHRoaXMudHJheVNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdtdWZmaW5fdHJheScpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLnRyYXlab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKDAsIDAsIDQ4MCwgMjUwKVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAuc2V0RGVwdGgoMTMpO1xuICAgIHRoaXMudHJheVpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgJiYgIXRoaXMuYnVzeUFuaW1hdGluZyAmJiB0aGlzLnNlbGVjdGVkQ2x1c3RlcklkeCA+PSAwKSB7XG4gICAgICAgIGNvbnN0IGlkeCA9IHRoaXMuc2VsZWN0ZWRDbHVzdGVySWR4O1xuICAgICAgICB0aGlzLnNlbGVjdGVkQ2x1c3RlcklkeCA9IC0xO1xuICAgICAgICB0aGlzLmhpZ2hsaWdodFNlbGVjdGVkQ2x1c3RlcigpO1xuICAgICAgICB0aGlzLmF0dGVtcHRQbGFjZUNsdXN0ZXIoaWR4KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTA7IGkrKykge1xuICAgICAgY29uc3QgcmluZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTMpO1xuICAgICAgdGhpcy50cmF5U2xvdFJpbmdzLnB1c2gocmluZyk7XG4gICAgfVxuXG4gICAgLy8gTnVtYmVyIEJvbmQgUGlsbCBiZWxvdyB0cmF5XG4gICAgdGhpcy5ib25kUGxhdGUgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE1KTtcbiAgICB0aGlzLmJvbmRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICc3ICsgPyA9IDEwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgICBjb2xvcjogJyM1YTJkMTInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDE2KTtcblxuICAgIC8vIENvdW50ZXJ0b3AgT3ZlbiAobWlkZGxlIHJpZ2h0KVxuICAgIHRoaXMub3Zlbkdsb3cgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDExKTtcbiAgICB0aGlzLm92ZW5TcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnb3ZlbicsIDApLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLm92ZW5UYWdCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTUpO1xuICAgIHRoaXMub3ZlblRhZ1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0xPQ0tFRCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmNmU1JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgxNik7XG5cbiAgICAvLyBGbG9hdGluZyBmZWVkYmFjayBiYW5uZXIgYWJvdmUgdHJheVxuICAgIHRoaXMuZmVlZGJhY2tUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjhweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjllYicsXG4gICAgICAgIHN0cm9rZTogJyM1YjJiMTInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCg1MClcbiAgICAgIC5zZXRBbHBoYSgwKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRMZWZ0QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMwKTtcbiAgICB0aGlzLmh1ZFN0YXJJY29uID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N0YXJfdGlwJykuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMzEpO1xuICAgIHRoaXMuaHVkU2NvcmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgICBjb2xvcjogJyM2YjM2MTAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDMxKTtcbiAgICB0aGlzLmh1ZE9yZGVyc1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ09yZGVyczogMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyM1YzM0MWInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDMxKTtcbiAgICB0aGlzLmh1ZExpdmVzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnXHUyNjY1XHUyNjY1XHUyNjY1Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBjb2xvcjogJyNkOTRkNWMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldERlcHRoKDMxKTtcbiAgICB0aGlzLmh1ZFN0cmVha1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjYzk2ZjAwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgzMSk7XG5cbiAgICB0aGlzLmh1ZFJpZ2h0QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMwKTtcbiAgICB0aGlzLmh1ZEJlc3RUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdCZXN0OiAwIFx1MjYwNScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyM1YzM0MWInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KVxuICAgICAgLnNldERlcHRoKDMxKTtcblxuICAgIHRoaXMubXV0ZUJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm11dGVCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTRlgnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnIzVjMzQxYicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwLCBbdGhpcy5tdXRlQnRuQmcsIHRoaXMubXV0ZUJ0blRleHRdKS5zZXREZXB0aCgzMik7XG4gICAgdGhpcy5tdXRlQnRuLnNldFNpemUoNDgsIDQ0KTtcbiAgICB0aGlzLm11dGVCdG4uc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubXV0ZUJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zYXZlRGF0YS5tdXRlZCA9IG11dGVkO1xuICAgICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuICAgICAgdGhpcy51cGRhdGVNdXRlTGFiZWwoKTtcbiAgICAgIGlmICghbXV0ZWQpIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2NsaWNrJywgMC41KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRUaXRsZU92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoODApO1xuICAgIHRoaXMucmVmcmVzaFRpdGxlT3ZlcmxheSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoVGl0bGVPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCB3ID0gdGhpcy5sYXlvdXRXO1xuICAgIGNvbnN0IGggPSB0aGlzLmxheW91dEg7XG4gICAgY29uc3QgdSA9IHRoaXMudWlTY2FsZTtcblxuICAgIGNvbnN0IGRpbSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHcgLyAyLCBoIC8gMiwgdywgaCwgMHgyYjE1MDgsIDAuNDUpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoKTtcblxuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4odyAqIDAuODYsIDU4MCAqIE1hdGgubWF4KDAuODIsIHUpKTtcbiAgICBjb25zdCBjYXJkSCA9IE1hdGgubWluKGggKiAwLjgyLCAzNzAgKiBNYXRoLm1heCgwLjgyLCB1KSk7XG4gICAgY29uc3QgY3ggPSB3IC8gMjtcbiAgICBjb25zdCBjeSA9IGggLyAyO1xuXG4gICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgLy8gV2FybSBjb3p5IHdvb2RlbiBiYWtlcnkgc2lnbmJvYXJkXG4gICAgY2FyZC5maWxsU3R5bGUoMHg2YjNhMWUsIDEpO1xuICAgIGNhcmQuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyIC0gNiwgY3kgLSBjYXJkSCAvIDIgLSA2LCBjYXJkVyArIDEyLCBjYXJkSCArIDEyLCAyNik7XG4gICAgY2FyZC5maWxsU3R5bGUoMHhmZmY2ZTMsIDEpO1xuICAgIGNhcmQuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAyMik7XG4gICAgY2FyZC5saW5lU3R5bGUoNCwgMHhkODljNGEsIDEpO1xuICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIgKyA4LCBjeSAtIGNhcmRIIC8gMiArIDgsIGNhcmRXIC0gMTYsIGNhcmRIIC0gMTYsIDE2KTtcblxuICAgIGNvbnN0IGJha2VySWNvbiA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoY3ggLSBjYXJkVyAqIDAuNCwgY3kgLSBjYXJkSCAqIDAuMDQsICdiYWtlcicsIDEpXG4gICAgICAuc2V0U2NhbGUoMC4zNCAqIE1hdGgubWF4KDAuNzUsIHUpKTtcbiAgICBjb25zdCBtdWZmaW5EZWNvID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShjeCArIGNhcmRXICogMC40LCBjeSAtIGNhcmRIICogMC4wNCwgJ211ZmZpbnMnLCAwKVxuICAgICAgLnNldFNjYWxlKDAuMjcgKiBNYXRoLm1heCgwLjc1LCB1KSk7XG5cbiAgICBjb25zdCB0aXRsZUZvbnRTaXplID0gTWF0aC5yb3VuZChNYXRoLm1heCgyOCwgTWF0aC5taW4oNDYsIDQyICogdSkpKTtcbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSBjYXJkSCAqIDAuMzEsICdURU4gRlJBTUUgQkFLRVJZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogYCR7dGl0bGVGb250U2l6ZX1weGAsXG4gICAgICAgIGNvbG9yOiAnIzdhMzUxMicsXG4gICAgICAgIHN0cm9rZTogJyNmZmQ5ODQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3ViU2l6ZSA9IE1hdGgucm91bmQoTWF0aC5tYXgoMTUsIE1hdGgubWluKDE5LCAxOCAqIHUpKSk7XG4gICAgY29uc3Qgc3VidGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGN5IC0gY2FyZEggKiAwLjA3LCAnRmlsbCBlYWNoIDJ4NSB0cmF5IHRvIG1ha2UgMTAhXFxuVW5sb2NrIHRoZSBvdmVuICYgZWFybiBzdGFyIHRpcHMuJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBgJHtzdWJTaXplfXB4YCxcbiAgICAgICAgY29sb3I6ICcjNWEzMjFhJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBsaW5lU3BhY2luZzogNSxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGNhcmRXICogMC41NCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGlzVG91Y2ggPSB0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgY29uc3QgaGludENvcHkgPSBpc1RvdWNoXG4gICAgICA/ICdEcmFnIHBhc3RyeSBwbGF0ZXMgb250byB0aGUgdHJheSBcdTIwMjIgVGFwIERlZXAgQnJlYXRoIHRvIGNhbG0gY3VzdG9tZXJzJ1xuICAgICAgOiAnRHJhZyBwYXN0cnkgcGxhdGVzIChvciBwcmVzcyAxLTQpIHRvIG1ha2UgMTAgXHUyMDIyIERlZXAgQnJlYXRoIGNhbG1zIGN1c3RvbWVycyc7XG4gICAgY29uc3QgaGludFNpemUgPSBNYXRoLnJvdW5kKE1hdGgubWF4KDEzLCBNYXRoLm1pbigxNSwgMTQgKiB1KSkpO1xuICAgIGNvbnN0IGhpbnQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGN5ICsgY2FyZEggKiAwLjEyLCBoaW50Q29weSwge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBgJHtoaW50U2l6ZX1weGAsXG4gICAgICAgIGNvbG9yOiAnIzhhNTYzMicsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGNhcmRXIC0gNDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBidG5XID0gTWF0aC5tYXgoMTkwLCBNYXRoLnJvdW5kKDIyMCAqIHUpKTtcbiAgICBjb25zdCBidG5IID0gTWF0aC5tYXgoNTIsIE1hdGgucm91bmQoNjAgKiB1KSk7XG4gICAgY29uc3QgYnRuWSA9IGN5ICsgY2FyZEggKiAwLjMxO1xuXG4gICAgY29uc3QgYnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJ0bkJnLmZpbGxTdHlsZSgweGI2NWQxOCwgMSk7XG4gICAgYnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyICsgNCwgYnRuVywgYnRuSCwgMTgpO1xuICAgIGJ0bkJnLmZpbGxTdHlsZSgweGY1YjEzOCwgMSk7XG4gICAgYnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyLCBidG5XLCBidG5ILCAxOCk7XG4gICAgYnRuQmcubGluZVN0eWxlKDMsIDB4ZmZmNWQ2LCAxKTtcbiAgICBidG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtYnRuVyAvIDIgKyAzLCAtYnRuSCAvIDIgKyAzLCBidG5XIC0gNiwgYnRuSCAtIDYsIDE1KTtcblxuICAgIGNvbnN0IGJ0bkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xLCAnU1RBUlQgQkFLSU5HJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJMaWxpdGEgT25lXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogYCR7TWF0aC5yb3VuZChNYXRoLm1heCgyMCwgMjUgKiB1KSl9cHhgLFxuICAgICAgICBjb2xvcjogJyM1MTIzMDgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHBsYXlCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoY3gsIGJ0blksIFtidG5CZywgYnRuTGFiZWxdKTtcbiAgICBwbGF5QnRuLnNldFNpemUoYnRuVywgYnRuSCk7XG4gICAgcGxheUJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgcGxheUJ0bi5vbigncG9pbnRlcm92ZXInLCAoKSA9PiBwbGF5QnRuLnNldFNjYWxlKDEuMDUpKTtcbiAgICBwbGF5QnRuLm9uKCdwb2ludGVyb3V0JywgKCkgPT4gcGxheUJ0bi5zZXRTY2FsZSgxKSk7XG4gICAgcGxheUJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcblxuICAgIC8vIEFsc28gYWxsb3cgdGFwcGluZyBkaW0gYmFja2Ryb3AgdG8gc3RhcnQgY29tZm9ydGFibHkgb24gdG91Y2ggc2NyZWVuc1xuICAgIGRpbS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmFkZChbZGltLCBjYXJkLCBiYWtlckljb24sIG11ZmZpbkRlY28sIHRpdGxlLCBzdWJ0aXRsZSwgaGludCwgcGxheUJ0bl0pO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFZpc2libGUodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEdhbWVPdmVyT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg4NSk7XG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkuc2V0VmlzaWJsZShmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hHYW1lT3Zlck92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IHcgPSB0aGlzLmxheW91dFc7XG4gICAgY29uc3QgaCA9IHRoaXMubGF5b3V0SDtcbiAgICBjb25zdCB1ID0gdGhpcy51aVNjYWxlO1xuXG4gICAgY29uc3QgZGltID0gdGhpcy5hZGQucmVjdGFuZ2xlKHcgLyAyLCBoIC8gMiwgdywgaCwgMHgyYjE1MDgsIDAuNTgpLnNldEludGVyYWN0aXZlKCk7XG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbih3ICogMC44NCwgNDgwICogTWF0aC5tYXgoMC44MiwgdSkpO1xuICAgIGNvbnN0IGNhcmRIID0gTWF0aC5taW4oaCAqIDAuNzgsIDMzMCAqIE1hdGgubWF4KDAuODIsIHUpKTtcbiAgICBjb25zdCBjeCA9IHcgLyAyO1xuICAgIGNvbnN0IGN5ID0gaCAvIDI7XG5cbiAgICBjb25zdCBjYXJkID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjYXJkLmZpbGxTdHlsZSgweDZiM2ExZSwgMSk7XG4gICAgY2FyZC5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIgLSA2LCBjeSAtIGNhcmRIIC8gMiAtIDYsIGNhcmRXICsgMTIsIGNhcmRIICsgMTIsIDI2KTtcbiAgICBjYXJkLmZpbGxTdHlsZSgweGZmZjZlMywgMSk7XG4gICAgY2FyZC5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDIyKTtcbiAgICBjYXJkLmxpbmVTdHlsZSg0LCAweGQ4OWM0YSwgMSk7XG4gICAgY2FyZC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiArIDgsIGN5IC0gY2FyZEggLyAyICsgOCwgY2FyZFcgLSAxNiwgY2FyZEggLSAxNiwgMTYpO1xuXG4gICAgY29uc3QgaGVhZGluZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSBjYXJkSCAqIDAuMywgJ1NISUZUIENPTVBMRVRFIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGAke01hdGgucm91bmQoTWF0aC5tYXgoMjYsIDM4ICogdSkpfXB4YCxcbiAgICAgICAgY29sb3I6ICcjN2EzNTEyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdGF0cyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgY3gsXG4gICAgICAgIGN5IC0gY2FyZEggKiAwLjAyLFxuICAgICAgICBgR29sZGVuIFN0YXIgVGlwczogXHUyNjA1ICR7dGhpcy5zY29yZX1cXG5PcmRlcnMgQmFrZWQ6ICR7dGhpcy5vcmRlcnNDb21wbGV0ZWR9XFxuQmVzdCBUaXBzOiBcdTI2MDUgJHt0aGlzLnNhdmVEYXRhLmJlc3RTY29yZX1gLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBgJHtNYXRoLnJvdW5kKE1hdGgubWF4KDE2LCAyMSAqIHUpKX1weGAsXG4gICAgICAgICAgY29sb3I6ICcjNTQyZTE2JyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDgsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJ0blcgPSBNYXRoLm1heCgxOTAsIE1hdGgucm91bmQoMjE1ICogdSkpO1xuICAgIGNvbnN0IGJ0bkggPSBNYXRoLm1heCg1MCwgTWF0aC5yb3VuZCg1NiAqIHUpKTtcbiAgICBjb25zdCBidG5ZID0gY3kgKyBjYXJkSCAqIDAuMzE7XG5cbiAgICBjb25zdCBidG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYnRuQmcuZmlsbFN0eWxlKDB4YjY1ZDE4LCAxKTtcbiAgICBidG5CZy5maWxsUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIgKyA0LCBidG5XLCBidG5ILCAxOCk7XG4gICAgYnRuQmcuZmlsbFN0eWxlKDB4ZjViMTM4LCAxKTtcbiAgICBidG5CZy5maWxsUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDE4KTtcblxuICAgIGNvbnN0IGJ0bkxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xLCAnQkFLRSBBR0FJTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiTGlsaXRhIE9uZVwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGAke01hdGgucm91bmQoTWF0aC5tYXgoMTksIDI0ICogdSkpfXB4YCxcbiAgICAgICAgY29sb3I6ICcjNTEyMzA4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBhZ2FpbkJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcihjeCwgYnRuWSwgW2J0bkJnLCBidG5MYWJlbF0pO1xuICAgIGFnYWluQnRuLnNldFNpemUoYnRuVywgYnRuSCk7XG4gICAgYWdhaW5CdG4uc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGFnYWluQnRuLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGFnYWluQnRuLnNldFNjYWxlKDEuMDUpKTtcbiAgICBhZ2FpbkJ0bi5vbigncG9pbnRlcm91dCcsICgpID0+IGFnYWluQnRuLnNldFNjYWxlKDEpKTtcbiAgICBhZ2FpbkJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpKTtcblxuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LmFkZChbZGltLCBjYXJkLCBoZWFkaW5nLCBzdGF0cywgYWdhaW5CdG5dKTtcbiAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheS5zZXRWaXNpYmxlKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBJbnB1dHMoKTogdm9pZCB7XG4gICAgLy8gR2xvYmFsIHBvaW50ZXIgbW92ZSAmIHVwIGZvciBzdXBlci1zbW9vdGggZHJhZy1hbmQtZHJvcFxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ2dpbmdDbHVzdGVyKSByZXR1cm47XG4gICAgICB0aGlzLmRyYWdnaW5nQ2x1c3Rlci5jb250YWluZXIuc2V0UG9zaXRpb24oXG4gICAgICAgIHBvaW50ZXIueCArIHRoaXMuZHJhZ09mZnNldFgsXG4gICAgICAgIHBvaW50ZXIueSArIHRoaXMuZHJhZ09mZnNldFlcbiAgICAgICk7XG4gICAgICB0aGlzLnVwZGF0ZVRyYXlIb3ZlclByZXZpZXcocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ2dpbmdDbHVzdGVyKSByZXR1cm47XG4gICAgICBjb25zdCBkcmFnZ2VkID0gdGhpcy5kcmFnZ2luZ0NsdXN0ZXI7XG4gICAgICB0aGlzLmRyYWdnaW5nQ2x1c3RlciA9IG51bGw7XG4gICAgICB0aGlzLnRyYXlEcm9wR2xvdy5jbGVhcigpO1xuXG4gICAgICBjb25zdCBkeCA9IGRyYWdnZWQuY29udGFpbmVyLnggLSBkcmFnZ2VkLmhvbWVYO1xuICAgICAgY29uc3QgZHkgPSBkcmFnZ2VkLmNvbnRhaW5lci55IC0gZHJhZ2dlZC5ob21lWTtcbiAgICAgIGNvbnN0IG1vdmVkRGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcblxuICAgICAgaWYgKHRoaXMuaXNQb2ludE92ZXJUcmF5KGRyYWdnZWQuY29udGFpbmVyLngsIGRyYWdnZWQuY29udGFpbmVyLnkpIHx8IHRoaXMuaXNQb2ludE92ZXJUcmF5KHBvaW50ZXIueCwgcG9pbnRlci55KSkge1xuICAgICAgICBjb25zdCBpZHggPSB0aGlzLmNsdXN0ZXJWaXN1YWxzLmluZGV4T2YoZHJhZ2dlZCk7XG4gICAgICAgIHRoaXMuYXR0ZW1wdFBsYWNlQ2x1c3RlcihpZHgpO1xuICAgICAgfSBlbHNlIGlmIChtb3ZlZERpc3QgPCAxNCkge1xuICAgICAgICAvLyBRdWljayB0YXAgc2VsZWN0cyBjbHVzdGVyICh0YXAgdHJheSB0byBwbGFjZSwgb3IgdGFwIGFnYWluIHRvIGRlc2VsZWN0KVxuICAgICAgICBjb25zdCBpZHggPSB0aGlzLmNsdXN0ZXJWaXN1YWxzLmluZGV4T2YoZHJhZ2dlZCk7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRDbHVzdGVySWR4ID0gdGhpcy5zZWxlY3RlZENsdXN0ZXJJZHggPT09IGlkeCA/IC0xIDogaWR4O1xuICAgICAgICB0aGlzLnJldHVybkNsdXN0ZXJIb21lKGRyYWdnZWQpO1xuICAgICAgICB0aGlzLmhpZ2hsaWdodFNlbGVjdGVkQ2x1c3RlcigpO1xuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZENsdXN0ZXJJZHggPj0gMCkge1xuICAgICAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKCdEcmFnIG9yIHRhcCB0aGUgdHJheSEnLCAnI2ZmZjZkYycpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnJldHVybkNsdXN0ZXJIb21lKGRyYWdnZWQpO1xuICAgICAgfVxuICAgICAgdGhpcy51cGRhdGVCb25kUmVhZG91dCgpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgY29uc3Qga2IgPSB0aGlzLmlucHV0LmtleWJvYXJkO1xuICAgIGlmIChrYikge1xuICAgICAga2Iub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgIH0pO1xuICAgICAga2Iub24oJ2tleWRvd24tRU5URVInLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCB0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgIH0pO1xuICAgICAga2Iub24oJ2tleWRvd24tT05FJywgKCkgPT4gdGhpcy50cnlLZXlib2FyZFBsYWNlKDApKTtcbiAgICAgIGtiLm9uKCdrZXlkb3duLVRXTycsICgpID0+IHRoaXMudHJ5S2V5Ym9hcmRQbGFjZSgxKSk7XG4gICAgICBrYi5vbigna2V5ZG93bi1USFJFRScsICgpID0+IHRoaXMudHJ5S2V5Ym9hcmRQbGFjZSgyKSk7XG4gICAgICBrYi5vbigna2V5ZG93bi1GT1VSJywgKCkgPT4gdGhpcy50cnlLZXlib2FyZFBsYWNlKDMpKTtcbiAgICAgIGtiLm9uKCdrZXlkb3duLUInLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmJ1c3lBbmltYXRpbmcpIHRoaXMudHJpZ2dlckRlZXBCcmVhdGgoKTtcbiAgICAgIH0pO1xuICAgICAga2Iub24oJ2tleWRvd24tTScsICgpID0+IHtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5tdXRlZCA9IG11dGVkO1xuICAgICAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlRGF0YSk7XG4gICAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyeUtleWJvYXJkUGxhY2UoaWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmJ1c3lBbmltYXRpbmcpIHJldHVybjtcbiAgICBpZiAoaWR4IDwgMCB8fCBpZHggPj0gdGhpcy5jaG9pY2VzLmxlbmd0aCB8fCB0aGlzLmNob2ljZXNbaWR4XS51c2VkKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXR0ZW1wdFBsYWNlQ2x1c3RlcihpZHgpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfY2xpY2snLCAwLjYpO1xuXG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5vcmRlcnNDb21wbGV0ZWQgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSBNQVhfTElWRVM7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuYnVzeUFuaW1hdGluZyA9IGZhbHNlO1xuICAgIHRoaXMuc2VsZWN0ZWRDbHVzdGVySWR4ID0gLTE7XG4gICAgdGhpcy5kcmFnZ2luZ0NsdXN0ZXIgPSBudWxsO1xuICAgIHRoaXMuc2V0QmFrZXJQb3NlKCdpZGxlJywgMCk7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMuc3RhcnROZXh0T3JkZXIoZmFsc2UpO1xuICAgIHRoaXMudXBkYXRlSHVkVGV4dCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydE5leHRPcmRlcihhbmltYXRlRW50cmFuY2U6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ1c3lBbmltYXRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnNlbGVjdGVkQ2x1c3RlcklkeCA9IC0xO1xuICAgIHRoaXMub3JkZXIgPSBjcmVhdGVDdXN0b21lck9yZGVyKHRoaXMub3JkZXJzQ29tcGxldGVkLCB0aGlzLnByZXZGaWxsZWQpO1xuICAgIHRoaXMucHJldkZpbGxlZCA9IHRoaXMub3JkZXIuaW5pdGlhbEZpbGxlZDtcbiAgICB0aGlzLmNob2ljZXMgPSBnZW5lcmF0ZUNsdXN0ZXJDaG9pY2VzKFxuICAgICAgMTAgLSB0aGlzLm9yZGVyLmN1cnJlbnRGaWxsZWQsXG4gICAgICB0aGlzLm9yZGVyLm11ZmZpbkZsYXZvcnNbMF0gPz8gMFxuICAgICk7XG5cbiAgICB0aGlzLnJlbmRlclRyYXlNdWZmaW5zKCk7XG4gICAgdGhpcy5yZWJ1aWxkQ2x1c3RlcnMoKTtcbiAgICB0aGlzLnVwZGF0ZUN1c3RvbWVyVWkoKTtcbiAgICB0aGlzLnVwZGF0ZU92ZW5VaShmYWxzZSk7XG4gICAgdGhpcy51cGRhdGVCb25kUmVhZG91dCgpO1xuXG4gICAgaWYgKGFuaW1hdGVFbnRyYW5jZSkge1xuICAgICAgdGhpcy5jdXN0b21lclNwcml0ZS5zZXRTY2FsZSgwLjEpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5jdXN0b21lclNwcml0ZSxcbiAgICAgICAgc2NhbGU6IHRoaXMuZ2V0Q3VzdG9tZXJCYXNlU2NhbGUoKSxcbiAgICAgICAgZHVyYXRpb246IDMyMCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICAgIHRoaXMudHJheVNwcml0ZS5zZXRTY2FsZSh0aGlzLnRyYXlXIC8gNTEyICogMC44NSwgdGhpcy50cmF5SCAvIDI1NiAqIDAuODUpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy50cmF5U3ByaXRlLFxuICAgICAgICBzY2FsZVg6IHRoaXMudHJheVcgLyA1MTIsXG4gICAgICAgIHNjYWxlWTogdGhpcy50cmF5SCAvIDI1NixcbiAgICAgICAgZHVyYXRpb246IDI4MCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5sYXlvdXRXID0gdztcbiAgICB0aGlzLmxheW91dEggPSBoO1xuICAgIGNvbnN0IHUgPSBNYXRoLm1pbih3IC8gMTI4MCwgaCAvIDcyMCk7XG4gICAgdGhpcy51aVNjYWxlID0gTWF0aC5tYXgoMC41NCwgTWF0aC5taW4oMS4yNSwgdSkpO1xuXG4gICAgLy8gQmFja2dyb3VuZCBjb3ZlclxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gVG9wIEhVRCBzYWZlIG1hcmdpbnMgKGtlZXAgdG9wLWxlZnQgYnJlYXRoaW5nIHJvb20gb24gcGhvbmVzKVxuICAgIGNvbnN0IGlzTmFycm93ID0gdyA8IDkwMDtcbiAgICBjb25zdCBwYWRYID0gTWF0aC5tYXgoMTYsIHcgKiAwLjAxOCk7XG4gICAgY29uc3QgdG9wWSA9IE1hdGgubWF4KDEyLCBoICogMC4wMik7XG4gICAgY29uc3QgaHVkSCA9IE1hdGgubWF4KDQwLCBNYXRoLnJvdW5kKDQ2ICogdGhpcy51aVNjYWxlKSk7XG5cbiAgICAvLyBMZWZ0IEhVRCBwbGF0ZVxuICAgIGNvbnN0IGxlZnRXID0gTWF0aC5taW4odyAqIDAuNDIsIE1hdGgucm91bmQoMzUwICogTWF0aC5tYXgoMC43NSwgdGhpcy51aVNjYWxlKSkpO1xuICAgIHRoaXMuaHVkTGVmdEJnLmNsZWFyKCk7XG4gICAgdGhpcy5odWRMZWZ0QmcuZmlsbFN0eWxlKDB4ZmZmNmU1LCAwLjk0KTtcbiAgICB0aGlzLmh1ZExlZnRCZy5maWxsUm91bmRlZFJlY3QocGFkWCwgdG9wWSwgbGVmdFcsIGh1ZEgsIDE2KTtcbiAgICB0aGlzLmh1ZExlZnRCZy5saW5lU3R5bGUoMywgMHg4ZjU2MmUsIDEpO1xuICAgIHRoaXMuaHVkTGVmdEJnLnN0cm9rZVJvdW5kZWRSZWN0KHBhZFgsIHRvcFksIGxlZnRXLCBodWRILCAxNik7XG5cbiAgICBjb25zdCBjeUh1ZCA9IHRvcFkgKyBodWRIIC8gMjtcbiAgICB0aGlzLmh1ZFN0YXJJY29uLnNldFBvc2l0aW9uKHBhZFggKyAyNCAqIE1hdGgubWF4KDAuNzUsIHRoaXMudWlTY2FsZSksIGN5SHVkKTtcbiAgICB0aGlzLmh1ZFN0YXJJY29uLnNldFNjYWxlKDAuMTMgKiBNYXRoLm1heCgwLjc1LCB0aGlzLnVpU2NhbGUpKTtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHBhZFggKyA0MiAqIE1hdGgubWF4KDAuNzUsIHRoaXMudWlTY2FsZSksIGN5SHVkKVxuICAgICAgLnNldEZvbnRTaXplKGAke01hdGgucm91bmQoTWF0aC5tYXgoMTcsIDIzICogdGhpcy51aVNjYWxlKSl9cHhgKTtcbiAgICB0aGlzLmh1ZE9yZGVyc1RleHRcbiAgICAgIC5zZXRQb3NpdGlvbihwYWRYICsgbGVmdFcgKiAwLjM0LCBjeUh1ZClcbiAgICAgIC5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKE1hdGgubWF4KDEzLCAxNiAqIHRoaXMudWlTY2FsZSkpfXB4YCk7XG4gICAgdGhpcy5odWRMaXZlc1RleHRcbiAgICAgIC5zZXRQb3NpdGlvbihwYWRYICsgbGVmdFcgKiAwLjY4LCBjeUh1ZClcbiAgICAgIC5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKE1hdGgubWF4KDE2LCAyMSAqIHRoaXMudWlTY2FsZSkpfXB4YCk7XG4gICAgdGhpcy5odWRTdHJlYWtUZXh0XG4gICAgICAuc2V0UG9zaXRpb24ocGFkWCArIDEwLCB0b3BZICsgaHVkSCArIDE0KVxuICAgICAgLnNldEZvbnRTaXplKGAke01hdGgucm91bmQoTWF0aC5tYXgoMTMsIDE2ICogdGhpcy51aVNjYWxlKSl9cHhgKTtcblxuICAgIC8vIFJpZ2h0IEhVRCBwbGF0ZSArIE11dGUgYnV0dG9uXG4gICAgY29uc3QgbXV0ZVNpemUgPSBNYXRoLm1heCg0NCwgTWF0aC5yb3VuZCg0NiAqIHRoaXMudWlTY2FsZSkpO1xuICAgIGNvbnN0IHJpZ2h0QnRuWCA9IHcgLSBwYWRYIC0gbXV0ZVNpemUgLyAyO1xuICAgIHRoaXMubXV0ZUJ0bi5zZXRQb3NpdGlvbihyaWdodEJ0blgsIGN5SHVkKTtcbiAgICB0aGlzLm11dGVCdG4uc2V0U2l6ZShtdXRlU2l6ZSwgTWF0aC5tYXgoNDQsIGh1ZEgpKTtcbiAgICB0aGlzLm11dGVCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmZpbGxTdHlsZSgweGZmZjZlNSwgMC45NCk7XG4gICAgdGhpcy5tdXRlQnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1tdXRlU2l6ZSAvIDIsIC1odWRIIC8gMiwgbXV0ZVNpemUsIGh1ZEgsIDE0KTtcbiAgICB0aGlzLm11dGVCdG5CZy5saW5lU3R5bGUoMywgMHg4ZjU2MmUsIDEpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC1tdXRlU2l6ZSAvIDIsIC1odWRIIC8gMiwgbXV0ZVNpemUsIGh1ZEgsIDE0KTtcbiAgICB0aGlzLm11dGVCdG5UZXh0LnNldEZvbnRTaXplKGAke01hdGgucm91bmQoTWF0aC5tYXgoMTMsIDE1ICogdGhpcy51aVNjYWxlKSl9cHhgKTtcblxuICAgIGNvbnN0IGJlc3RQbGF0ZVcgPSBNYXRoLnJvdW5kKE1hdGgubWF4KDEwNSwgMTM4ICogdGhpcy51aVNjYWxlKSk7XG4gICAgY29uc3QgYmVzdFBsYXRlWCA9IHJpZ2h0QnRuWCAtIG11dGVTaXplIC8gMiAtIDEwIC0gYmVzdFBsYXRlVztcbiAgICB0aGlzLmh1ZFJpZ2h0QmcuY2xlYXIoKTtcbiAgICB0aGlzLmh1ZFJpZ2h0QmcuZmlsbFN0eWxlKDB4ZmZmNmU1LCAwLjk0KTtcbiAgICB0aGlzLmh1ZFJpZ2h0QmcuZmlsbFJvdW5kZWRSZWN0KGJlc3RQbGF0ZVgsIHRvcFksIGJlc3RQbGF0ZVcsIGh1ZEgsIDE2KTtcbiAgICB0aGlzLmh1ZFJpZ2h0QmcubGluZVN0eWxlKDMsIDB4OGY1NjJlLCAxKTtcbiAgICB0aGlzLmh1ZFJpZ2h0Qmcuc3Ryb2tlUm91bmRlZFJlY3QoYmVzdFBsYXRlWCwgdG9wWSwgYmVzdFBsYXRlVywgaHVkSCwgMTYpO1xuICAgIHRoaXMuaHVkQmVzdFRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihiZXN0UGxhdGVYICsgYmVzdFBsYXRlVyAtIDEyLCBjeUh1ZClcbiAgICAgIC5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKE1hdGgubWF4KDEzLCAxNiAqIHRoaXMudWlTY2FsZSkpfXB4YCk7XG5cbiAgICAvLyBDdXN0b21lciBTdGF0aW9uIChVcHBlciBCYW5kKVxuICAgIGNvbnN0IGN1c3RCYW5kWSA9IHRvcFkgKyBodWRIICsgTWF0aC5tYXgoNDYsIGggKiAwLjA4OCk7XG4gICAgdGhpcy5jdXN0WCA9IGlzTmFycm93ID8gdyAqIDAuMjUgOiB3ICogMC4zMDtcbiAgICB0aGlzLmN1c3RZID0gY3VzdEJhbmRZO1xuXG4gICAgY29uc3QgY3VzdFNjYWxlID0gdGhpcy5nZXRDdXN0b21lckJhc2VTY2FsZSgpO1xuICAgIGNvbnN0IGZyYW1lUiA9IE1hdGgubWF4KDM4LCBNYXRoLnJvdW5kKDUyICogdGhpcy51aVNjYWxlKSk7XG4gICAgdGhpcy5jdXN0b21lckZyYW1lQmcuY2xlYXIoKTtcbiAgICB0aGlzLmN1c3RvbWVyRnJhbWVCZy5maWxsU3R5bGUoMHhmZmY0ZGYsIDAuOTUpO1xuICAgIHRoaXMuY3VzdG9tZXJGcmFtZUJnLmZpbGxDaXJjbGUodGhpcy5jdXN0WCwgdGhpcy5jdXN0WSwgZnJhbWVSICsgNCk7XG4gICAgdGhpcy5jdXN0b21lckZyYW1lQmcubGluZVN0eWxlKDQsIDB4OWI2MDM2LCAxKTtcbiAgICB0aGlzLmN1c3RvbWVyRnJhbWVCZy5zdHJva2VDaXJjbGUodGhpcy5jdXN0WCwgdGhpcy5jdXN0WSwgZnJhbWVSICsgNCk7XG5cbiAgICB0aGlzLmN1c3RvbWVyU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMuY3VzdFgsIHRoaXMuY3VzdFkpLnNldFNjYWxlKGN1c3RTY2FsZSk7XG4gICAgdGhpcy5jdXN0b21lckhpdFpvbmUuc2V0UG9zaXRpb24odGhpcy5jdXN0WCwgdGhpcy5jdXN0WSkuc2V0U2l6ZShmcmFtZVIgKiAyLjIsIGZyYW1lUiAqIDIuMik7XG5cbiAgICAvLyBTcGVlY2ggYnViYmxlICsgcGF0aWVuY2UgbWV0ZXIgbmV4dCB0byBjdXN0b21lclxuICAgIGNvbnN0IHNwZWVjaFggPSB0aGlzLmN1c3RYICsgZnJhbWVSICsgMTQ7XG4gICAgY29uc3Qgc3BlZWNoVyA9IE1hdGgubWluKHcgKiAwLjM0LCBNYXRoLnJvdW5kKDM1MCAqIE1hdGgubWF4KDAuNzUsIHRoaXMudWlTY2FsZSkpKTtcbiAgICBjb25zdCBzcGVlY2hIID0gTWF0aC5tYXgoNzAsIE1hdGgucm91bmQoODYgKiB0aGlzLnVpU2NhbGUpKTtcbiAgICBjb25zdCBzcGVlY2hZID0gdGhpcy5jdXN0WSAtIHNwZWVjaEggLyAyO1xuXG4gICAgdGhpcy5zcGVlY2hCZy5jbGVhcigpO1xuICAgIHRoaXMuc3BlZWNoQmcuZmlsbFN0eWxlKDB4ZmZmOWVjLCAwLjk2KTtcbiAgICB0aGlzLnNwZWVjaEJnLmZpbGxSb3VuZGVkUmVjdChzcGVlY2hYLCBzcGVlY2hZLCBzcGVlY2hXLCBzcGVlY2hILCAxNik7XG4gICAgdGhpcy5zcGVlY2hCZy5saW5lU3R5bGUoMywgMHhiODdiNDYsIDEpO1xuICAgIHRoaXMuc3BlZWNoQmcuc3Ryb2tlUm91bmRlZFJlY3Qoc3BlZWNoWCwgc3BlZWNoWSwgc3BlZWNoVywgc3BlZWNoSCwgMTYpO1xuXG4gICAgdGhpcy5jdXN0b21lck5hbWVUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oc3BlZWNoWCArIDE0LCBzcGVlY2hZICsgc3BlZWNoSCAqIDAuMjMpXG4gICAgICAuc2V0Rm9udFNpemUoYCR7TWF0aC5yb3VuZChNYXRoLm1heCgxNSwgMjAgKiB0aGlzLnVpU2NhbGUpKX1weGApO1xuICAgIHRoaXMuY3VzdG9tZXJNc2dUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oc3BlZWNoWCArIDE0LCBzcGVlY2hZICsgc3BlZWNoSCAqIDAuNTApXG4gICAgICAuc2V0Rm9udFNpemUoYCR7TWF0aC5yb3VuZChNYXRoLm1heCgxMywgMTUgKiB0aGlzLnVpU2NhbGUpKX1weGApO1xuICAgIHRoaXMucGF0aWVuY2VMYWJlbFxuICAgICAgLnNldFBvc2l0aW9uKHNwZWVjaFggKyAxNCwgc3BlZWNoWSArIHNwZWVjaEggKiAwLjc4KVxuICAgICAgLnNldEZvbnRTaXplKGAke01hdGgucm91bmQoTWF0aC5tYXgoMTEsIDEzICogdGhpcy51aVNjYWxlKSl9cHhgKTtcblxuICAgIC8vIERlZXAgQnJlYXRoIGJ1dHRvbiB0byByaWdodCBvZiBzcGVlY2ggYnViYmxlXG4gICAgY29uc3QgYnJlYXRoVyA9IE1hdGgubWF4KDEwNiwgTWF0aC5yb3VuZCgxMzQgKiB0aGlzLnVpU2NhbGUpKTtcbiAgICBjb25zdCBicmVhdGhIID0gTWF0aC5tYXgoNDYsIE1hdGgucm91bmQoNTQgKiB0aGlzLnVpU2NhbGUpKTtcbiAgICBjb25zdCBicmVhdGhYID0gTWF0aC5taW4odyAtIHBhZFggLSBicmVhdGhXIC8gMiwgc3BlZWNoWCArIHNwZWVjaFcgKyAxNCArIGJyZWF0aFcgLyAyKTtcbiAgICB0aGlzLmJyZWF0aEJ0bi5zZXRQb3NpdGlvbihicmVhdGhYLCB0aGlzLmN1c3RZKS5zZXRTaXplKGJyZWF0aFcsIGJyZWF0aEgpO1xuICAgIHRoaXMuYnJlYXRoQnRuQmcuY2xlYXIoKTtcbiAgICB0aGlzLmJyZWF0aEJ0bkJnLmZpbGxTdHlsZSgweDRiOWU4YSwgMSk7XG4gICAgdGhpcy5icmVhdGhCdG5CZy5maWxsUm91bmRlZFJlY3QoLWJyZWF0aFcgLyAyLCAtYnJlYXRoSCAvIDIgKyAzLCBicmVhdGhXLCBicmVhdGhILCAxNik7XG4gICAgdGhpcy5icmVhdGhCdG5CZy5maWxsU3R5bGUoMHhiN2YwZGYsIDEpO1xuICAgIHRoaXMuYnJlYXRoQnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1icmVhdGhXIC8gMiwgLWJyZWF0aEggLyAyLCBicmVhdGhXLCBicmVhdGhILCAxNik7XG4gICAgdGhpcy5icmVhdGhCdG5CZy5saW5lU3R5bGUoMywgMHgzYjg1NzMsIDEpO1xuICAgIHRoaXMuYnJlYXRoQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJyZWF0aFcgLyAyLCAtYnJlYXRoSCAvIDIsIGJyZWF0aFcsIGJyZWF0aEgsIDE2KTtcbiAgICB0aGlzLmJyZWF0aEJ0blRleHQuc2V0Rm9udFNpemUoYCR7TWF0aC5yb3VuZChNYXRoLm1heCgxMywgMTYgKiB0aGlzLnVpU2NhbGUpKX1weGApO1xuXG4gICAgLy8gTWlkZGxlIFByZXAgQ291bnRlcjogQmFrZXIgKyAyeDUgVHJheSArIE92ZW5cbiAgICBjb25zdCBtaWRZID0gaCAqIDAuNTA1O1xuICAgIHRoaXMudHJheVcgPSBNYXRoLm1pbih3ICogMC40MiwgaCAqIDAuMjkgKiAyLCA1MDApO1xuICAgIHRoaXMudHJheUggPSB0aGlzLnRyYXlXICogMC41O1xuICAgIHRoaXMudHJheVggPSB3ICogMC40OTtcbiAgICB0aGlzLnRyYXlZID0gbWlkWTtcblxuICAgIHRoaXMudHJheVNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnRyYXlYLCB0aGlzLnRyYXlZKS5zZXRTY2FsZSh0aGlzLnRyYXlXIC8gNTEyLCB0aGlzLnRyYXlIIC8gMjU2KTtcbiAgICB0aGlzLnRyYXlab25lLnNldFBvc2l0aW9uKHRoaXMudHJheVgsIHRoaXMudHJheVkpLnNldFNpemUodGhpcy50cmF5VyArIDQwLCB0aGlzLnRyYXlIICsgNDApO1xuXG4gICAgLy8gTnVtYmVyIGJvbmQgcGlsbCByaWdodCBiZWxvdyB0cmF5XG4gICAgY29uc3QgYm9uZFkgPSB0aGlzLnRyYXlZICsgdGhpcy50cmF5SCAvIDIgKyBNYXRoLm1heCgyMiwgMjYgKiB0aGlzLnVpU2NhbGUpO1xuICAgIHRoaXMuYm9uZFRleHRcbiAgICAgIC5zZXRQb3NpdGlvbih0aGlzLnRyYXlYLCBib25kWSlcbiAgICAgIC5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKE1hdGgubWF4KDE3LCAyNSAqIHRoaXMudWlTY2FsZSkpfXB4YCk7XG4gICAgdGhpcy5kcmF3Qm9uZFBsYXRlKCk7XG5cbiAgICAvLyBBcHByZW50aWNlIEJha2VyIG9uIGxlZnRcbiAgICB0aGlzLmJha2VyWCA9IE1hdGgubWF4KHcgKiAwLjEzLCB0aGlzLnRyYXlYIC0gdGhpcy50cmF5VyAvIDIgLSBNYXRoLm1heCg3NiwgMTA4ICogdGhpcy51aVNjYWxlKSk7XG4gICAgdGhpcy5iYWtlclkgPSBtaWRZICsgNDtcbiAgICBjb25zdCBiYWtlclNjYWxlID0gTWF0aC5taW4oMC42OCwgTWF0aC5tYXgoMC4zOCwgMC42MiAqIHRoaXMudWlTY2FsZSkpO1xuICAgIHRoaXMuYmFrZXJTcHJpdGUuc2V0UG9zaXRpb24odGhpcy5iYWtlclgsIHRoaXMuYmFrZXJZKS5zZXRTY2FsZShiYWtlclNjYWxlKTtcblxuICAgIC8vIEJha2VyeSBPdmVuIG9uIHJpZ2h0XG4gICAgdGhpcy5vdmVuWCA9IE1hdGgubWluKHcgKiAwLjg3LCB0aGlzLnRyYXlYICsgdGhpcy50cmF5VyAvIDIgKyBNYXRoLm1heCg4MiwgMTE4ICogdGhpcy51aVNjYWxlKSk7XG4gICAgdGhpcy5vdmVuWSA9IG1pZFkgLSA2O1xuICAgIGNvbnN0IG92ZW5TY2FsZSA9IE1hdGgubWluKDAuNjgsIE1hdGgubWF4KDAuMzgsIDAuNjIgKiB0aGlzLnVpU2NhbGUpKTtcbiAgICB0aGlzLm92ZW5TcHJpdGUuc2V0UG9zaXRpb24odGhpcy5vdmVuWCwgdGhpcy5vdmVuWSkuc2V0U2NhbGUob3ZlblNjYWxlKTtcblxuICAgIGNvbnN0IG92ZW5UYWdZID0gdGhpcy5vdmVuWSArIDEyOCAqIG92ZW5TY2FsZSArIE1hdGgubWF4KDE0LCAxOCAqIHRoaXMudWlTY2FsZSk7XG4gICAgdGhpcy5vdmVuVGFnVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMub3ZlblgsIG92ZW5UYWdZKVxuICAgICAgLnNldEZvbnRTaXplKGAke01hdGgucm91bmQoTWF0aC5tYXgoMTMsIDE1ICogdGhpcy51aVNjYWxlKSl9cHhgKTtcblxuICAgIHRoaXMuZmVlZGJhY2tUZXh0XG4gICAgICAuc2V0UG9zaXRpb24odGhpcy50cmF5WCwgdGhpcy50cmF5WSAtIHRoaXMudHJheUggLyAyIC0gTWF0aC5tYXgoMTgsIDI0ICogdGhpcy51aVNjYWxlKSlcbiAgICAgIC5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKE1hdGgubWF4KDE4LCAyOCAqIHRoaXMudWlTY2FsZSkpfXB4YCk7XG5cbiAgICAvLyBSZXBvc2l0aW9uIHRyYXkgc2xvdHMsIHBhdGllbmNlIGJhciwgb3ZlbiB0YWcsIGNsdXN0ZXJzLCBhbmQgb3ZlcmxheXNcbiAgICB0aGlzLnJlbmRlclRyYXlNdWZmaW5zKCk7XG4gICAgdGhpcy5sYXlvdXRDbHVzdGVycygpO1xuICAgIHRoaXMudXBkYXRlUGF0aWVuY2VCYXIoKTtcbiAgICB0aGlzLnVwZGF0ZU92ZW5VaSh0aGlzLm9yZGVyPy5jdXJyZW50RmlsbGVkID09PSAxMCk7XG4gICAgdGhpcy5yZWZyZXNoVGl0bGVPdmVybGF5KCk7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICB0aGlzLnJlZnJlc2hHYW1lT3Zlck92ZXJsYXkoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGdldEN1c3RvbWVyQmFzZVNjYWxlKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIE1hdGgubWluKDAuNDIsIE1hdGgubWF4KDAuMjYsIDAuMzggKiB0aGlzLnVpU2NhbGUpKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U2xvdFdvcmxkUG9zKHNsb3RJbmRleDogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKHNsb3RJbmRleCAvIDUpO1xuICAgIGNvbnN0IGNvbCA9IHNsb3RJbmRleCAlIDU7XG4gICAgY29uc3QgbGVmdCA9IHRoaXMudHJheVggLSB0aGlzLnRyYXlXIC8gMjtcbiAgICBjb25zdCB0b3AgPSB0aGlzLnRyYXlZIC0gdGhpcy50cmF5SCAvIDI7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IGxlZnQgKyBDT0xfTk9STVtjb2xdICogdGhpcy50cmF5VyxcbiAgICAgIHk6IHRvcCArIFJPV19OT1JNW3Jvd10gKiB0aGlzLnRyYXlILFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclRyYXlNdWZmaW5zKCk6IHZvaWQge1xuICAgIC8vIENsZWFyIGV4aXN0aW5nIG11ZmZpbiBzcHJpdGVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMDsgaSsrKSB7XG4gICAgICBpZiAodGhpcy50cmF5TXVmZmluU3ByaXRlc1tpXSkge1xuICAgICAgICB0aGlzLnRyYXlNdWZmaW5TcHJpdGVzW2ldIS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMudHJheU11ZmZpblNwcml0ZXNbaV0gPSBudWxsO1xuICAgICAgfVxuICAgICAgdGhpcy50cmF5U2xvdFJpbmdzW2ldPy5jbGVhcigpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMub3JkZXIpIHJldHVybjtcblxuICAgIGNvbnN0IGN1cERpYW1ldGVyID0gdGhpcy50cmF5VyAqIDAuMTQ4O1xuICAgIGNvbnN0IG11ZmZpblNjYWxlID0gKGN1cERpYW1ldGVyICogMC45NikgLyAyNTY7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEwOyBpKyspIHtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0U2xvdFdvcmxkUG9zKGkpO1xuICAgICAgY29uc3QgZmxhdm9yID0gdGhpcy5vcmRlci5tdWZmaW5GbGF2b3JzW2ldO1xuXG4gICAgICBpZiAoZmxhdm9yID49IDApIHtcbiAgICAgICAgY29uc3Qgc3ByID0gdGhpcy5hZGRcbiAgICAgICAgICAuaW1hZ2UocG9zLngsIHBvcy55LCAnbXVmZmlucycsIGZsYXZvcilcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgICAuc2V0U2NhbGUobXVmZmluU2NhbGUpXG4gICAgICAgICAgLnNldERlcHRoKDE0KTtcbiAgICAgICAgdGhpcy50cmF5TXVmZmluU3ByaXRlc1tpXSA9IHNwcjtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIFN1YnRsZSBjcmVhbSBkYXNoZWQtZmVlbCBpbm5lciBnbG93IHJpbmcgb24gZW1wdHkgc2xvdHMgc28gdGVuLWZyYW1lIGlzIGNyeXN0YWwgY2xlYXJcbiAgICAgICAgY29uc3QgZyA9IHRoaXMudHJheVNsb3RSaW5nc1tpXTtcbiAgICAgICAgZy5saW5lU3R5bGUoMi41LCAweGZmZTliZSwgMC42NSk7XG4gICAgICAgIGcuc3Ryb2tlQ2lyY2xlKHBvcy54LCBwb3MueSwgY3VwRGlhbWV0ZXIgKiAwLjM2KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRDbHVzdGVycygpOiB2b2lkIHtcbiAgICAvLyBEZXN0cm95IG9sZCBjbHVzdGVyc1xuICAgIGZvciAoY29uc3QgY3Ygb2YgdGhpcy5jbHVzdGVyVmlzdWFscykge1xuICAgICAgY3YuY29udGFpbmVyLmRlc3Ryb3kodHJ1ZSk7XG4gICAgICBjdi5oaXRab25lLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5jbHVzdGVyVmlzdWFscyA9IFtdO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmNob2ljZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGNob2ljZSA9IHRoaXMuY2hvaWNlc1tpXTtcbiAgICAgIGNvbnN0IHBsYXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2RvaWx5X3BsYXRlJykuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IG11ZmZpbnM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gICAgICBjb25zdCBvZmZzZXRzID0gZ2V0Q2x1c3Rlck9mZnNldHMoY2hvaWNlLmNvdW50KTtcbiAgICAgIGZvciAoY29uc3Qgb2ZmIG9mIG9mZnNldHMpIHtcbiAgICAgICAgY29uc3QgbSA9IHRoaXMuYWRkLmltYWdlKG9mZi54LCBvZmYueSwgJ211ZmZpbnMnLCBjaG9pY2UuZmxhdm9yKS5zZXRPcmlnaW4oMC41KTtcbiAgICAgICAgbXVmZmlucy5wdXNoKG0pO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBiYWRnZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGJhZGdlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGArJHtjaG9pY2UuY291bnR9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdcIkxpbGl0YSBPbmVcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgICBjb2xvcjogJyM1YTJkMTInLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkXG4gICAgICAgIC5jb250YWluZXIoMCwgMCwgW3BsYXRlLCAuLi5tdWZmaW5zLCBiYWRnZUJnLCBiYWRnZVRleHRdKVxuICAgICAgICAuc2V0RGVwdGgoMjIpO1xuXG4gICAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGRcbiAgICAgICAgLnpvbmUoMCwgMCwgMTQwLCAxNDApXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAgIC5zZXREZXB0aCgyNSk7XG5cbiAgICAgIGNvbnN0IGN2OiBDbHVzdGVyVmlzdWFsID0ge1xuICAgICAgICBjaG9pY2UsXG4gICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgcGxhdGUsXG4gICAgICAgIG11ZmZpbnMsXG4gICAgICAgIGJhZGdlQmcsXG4gICAgICAgIGJhZGdlVGV4dCxcbiAgICAgICAgaG9tZVg6IDAsXG4gICAgICAgIGhvbWVZOiAwLFxuICAgICAgICBiYXNlU2NhbGU6IDEsXG4gICAgICAgIGhpdFpvbmUsXG4gICAgICB9O1xuXG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmJ1c3lBbmltYXRpbmcgfHwgY2hvaWNlLnVzZWQpIHJldHVybjtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9waWNrdXAnLCAwLjU1KTtcblxuICAgICAgICB0aGlzLmRyYWdnaW5nQ2x1c3RlciA9IGN2O1xuICAgICAgICB0aGlzLmRyYWdPZmZzZXRYID0gY3YuY29udGFpbmVyLnggLSBwb2ludGVyLng7XG4gICAgICAgIHRoaXMuZHJhZ09mZnNldFkgPSBjdi5jb250YWluZXIueSAtIHBvaW50ZXIueTtcbiAgICAgICAgY3YuY29udGFpbmVyLnNldERlcHRoKDYwKTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBjdi5jb250YWluZXIsXG4gICAgICAgICAgc2NhbGU6IGN2LmJhc2VTY2FsZSAqIDEuMTIsXG4gICAgICAgICAgZHVyYXRpb246IDkwLFxuICAgICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICB9KTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmNsdXN0ZXJWaXN1YWxzLnB1c2goY3YpO1xuICAgIH1cblxuICAgIHRoaXMubGF5b3V0Q2x1c3RlcnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0Q2x1c3RlcnMoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMubGF5b3V0VztcbiAgICBjb25zdCBoID0gdGhpcy5sYXlvdXRIO1xuICAgIGNvbnN0IHUgPSB0aGlzLnVpU2NhbGU7XG4gICAgY29uc3QgY291bnRlclkgPSBoICogMC44MjU7XG4gICAgY29uc3QgY291bnQgPSB0aGlzLmNsdXN0ZXJWaXN1YWxzLmxlbmd0aDtcbiAgICBpZiAoY291bnQgPT09IDApIHJldHVybjtcblxuICAgIGNvbnN0IHBsYXRlRGlhbWV0ZXIgPSBNYXRoLm1pbih3ICogMC4xNywgaCAqIDAuMjIsIDEzNCAqIE1hdGgubWF4KDAuNzUsIHUpKTtcbiAgICBjb25zdCBwbGF0ZVNjYWxlID0gcGxhdGVEaWFtZXRlciAvIDI1NjtcbiAgICBjb25zdCBzcGFuVyA9IE1hdGgubWluKHcgKiAwLjc4LCBwbGF0ZURpYW1ldGVyICogNS4yKTtcbiAgICBjb25zdCBzdGFydFggPSB3IC8gMiAtIHNwYW5XIC8gMiArIHNwYW5XIC8gKGNvdW50ICogMik7XG4gICAgY29uc3Qgc3RlcFggPSBzcGFuVyAvIGNvdW50O1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBjdiA9IHRoaXMuY2x1c3RlclZpc3VhbHNbaV07XG4gICAgICBjdi5ob21lWCA9IHN0YXJ0WCArIGkgKiBzdGVwWDtcbiAgICAgIGN2LmhvbWVZID0gY291bnRlclk7XG4gICAgICBjdi5iYXNlU2NhbGUgPSAxO1xuXG4gICAgICBjdi5wbGF0ZS5zZXRTY2FsZShwbGF0ZVNjYWxlKTtcblxuICAgICAgY29uc3Qgb2Zmc2V0cyA9IGdldENsdXN0ZXJPZmZzZXRzKGN2LmNob2ljZS5jb3VudCk7XG4gICAgICBjb25zdCBtdWZmaW5SYWRpdXMgPSBwbGF0ZURpYW1ldGVyICogKGN2LmNob2ljZS5jb3VudCA8PSAzID8gMC4zNCA6IGN2LmNob2ljZS5jb3VudCA8PSA2ID8gMC4yNyA6IDAuMjIpO1xuICAgICAgY29uc3QgbXVmZmluU2NhbGUgPSBtdWZmaW5SYWRpdXMgLyAyNTY7XG4gICAgICBjb25zdCBzcHJlYWQgPSBwbGF0ZURpYW1ldGVyICogMC4zMztcblxuICAgICAgZm9yIChsZXQgaiA9IDA7IGogPCBjdi5tdWZmaW5zLmxlbmd0aDsgaisrKSB7XG4gICAgICAgIGNvbnN0IG9mZiA9IG9mZnNldHNbal0gPz8geyB4OiAwLCB5OiAwIH07XG4gICAgICAgIGN2Lm11ZmZpbnNbal0uc2V0UG9zaXRpb24ob2ZmLnggKiBzcHJlYWQsIG9mZi55ICogc3ByZWFkIC0gNCkuc2V0U2NhbGUobXVmZmluU2NhbGUpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBiYWRnZVkgPSBwbGF0ZURpYW1ldGVyICogMC40NDtcbiAgICAgIGNvbnN0IGJhZGdlVyA9IE1hdGgubWF4KDQ2LCBNYXRoLnJvdW5kKDUyICogdSkpO1xuICAgICAgY29uc3QgYmFkZ2VIID0gTWF0aC5tYXgoMjYsIE1hdGgucm91bmQoMjggKiB1KSk7XG4gICAgICBjdi5iYWRnZUJnLmNsZWFyKCk7XG4gICAgICBjdi5iYWRnZUJnLmZpbGxTdHlsZSgweGZmZWZjOSwgMSk7XG4gICAgICBjdi5iYWRnZUJnLmZpbGxSb3VuZGVkUmVjdCgtYmFkZ2VXIC8gMiwgYmFkZ2VZIC0gYmFkZ2VIIC8gMiwgYmFkZ2VXLCBiYWRnZUgsIDEyKTtcbiAgICAgIGN2LmJhZGdlQmcubGluZVN0eWxlKDIuNSwgMHg4ZjU2MmUsIDEpO1xuICAgICAgY3YuYmFkZ2VCZy5zdHJva2VSb3VuZGVkUmVjdCgtYmFkZ2VXIC8gMiwgYmFkZ2VZIC0gYmFkZ2VIIC8gMiwgYmFkZ2VXLCBiYWRnZUgsIDEyKTtcblxuICAgICAgY3YuYmFkZ2VUZXh0XG4gICAgICAgIC5zZXRQb3NpdGlvbigwLCBiYWRnZVkpXG4gICAgICAgIC5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKE1hdGgubWF4KDE1LCAxOSAqIHUpKX1weGApO1xuXG4gICAgICBpZiAodGhpcy5kcmFnZ2luZ0NsdXN0ZXIgIT09IGN2KSB7XG4gICAgICAgIGN2LmNvbnRhaW5lci5zZXRQb3NpdGlvbihjdi5ob21lWCwgY3YuaG9tZVkpLnNldFNjYWxlKGN2LmJhc2VTY2FsZSk7XG4gICAgICB9XG4gICAgICBjdi5oaXRab25lLnNldFBvc2l0aW9uKGN2LmhvbWVYLCBjdi5ob21lWSkuc2V0U2l6ZShwbGF0ZURpYW1ldGVyICogMS4xMiwgcGxhdGVEaWFtZXRlciAqIDEuMTgpO1xuICAgICAgY3YuY29udGFpbmVyLnNldFZpc2libGUoIWN2LmNob2ljZS51c2VkKTtcbiAgICAgIGN2LmhpdFpvbmUuc2V0VmlzaWJsZSghY3YuY2hvaWNlLnVzZWQpO1xuICAgIH1cblxuICAgIHRoaXMuaGlnaGxpZ2h0U2VsZWN0ZWRDbHVzdGVyKCk7XG4gIH1cblxuICBwcml2YXRlIGhpZ2hsaWdodFNlbGVjdGVkQ2x1c3RlcigpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuY2x1c3RlclZpc3VhbHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGN2ID0gdGhpcy5jbHVzdGVyVmlzdWFsc1tpXTtcbiAgICAgIGlmIChpID09PSB0aGlzLnNlbGVjdGVkQ2x1c3RlcklkeCAmJiAhY3YuY2hvaWNlLnVzZWQpIHtcbiAgICAgICAgY3YucGxhdGUuc2V0VGludCgweGZmZTY5Yyk7XG4gICAgICAgIGN2LmNvbnRhaW5lci5zZXRTY2FsZSgxLjA4KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGN2LnBsYXRlLmNsZWFyVGludCgpO1xuICAgICAgICBpZiAodGhpcy5kcmFnZ2luZ0NsdXN0ZXIgIT09IGN2KSB7XG4gICAgICAgICAgY3YuY29udGFpbmVyLnNldFNjYWxlKDEpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBpc1BvaW50T3ZlclRyYXkoeDogbnVtYmVyLCB5OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBjb25zdCBwYWQgPSA0MjtcbiAgICByZXR1cm4gKFxuICAgICAgeCA+PSB0aGlzLnRyYXlYIC0gdGhpcy50cmF5VyAvIDIgLSBwYWQgJiZcbiAgICAgIHggPD0gdGhpcy50cmF5WCArIHRoaXMudHJheVcgLyAyICsgcGFkICYmXG4gICAgICB5ID49IHRoaXMudHJheVkgLSB0aGlzLnRyYXlIIC8gMiAtIHBhZCAmJlxuICAgICAgeSA8PSB0aGlzLnRyYXlZICsgdGhpcy50cmF5SCAvIDIgKyBwYWRcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUcmF5SG92ZXJQcmV2aWV3KHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRyYXlEcm9wR2xvdy5jbGVhcigpO1xuICAgIGlmICghdGhpcy5kcmFnZ2luZ0NsdXN0ZXIpIHJldHVybjtcblxuICAgIGNvbnN0IG92ZXIgPVxuICAgICAgdGhpcy5pc1BvaW50T3ZlclRyYXkodGhpcy5kcmFnZ2luZ0NsdXN0ZXIuY29udGFpbmVyLngsIHRoaXMuZHJhZ2dpbmdDbHVzdGVyLmNvbnRhaW5lci55KSB8fFxuICAgICAgdGhpcy5pc1BvaW50T3ZlclRyYXkocHgsIHB5KTtcblxuICAgIGlmICghb3Zlcikge1xuICAgICAgdGhpcy51cGRhdGVCb25kUmVhZG91dCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHRvdGFsID0gdGhpcy5vcmRlci5jdXJyZW50RmlsbGVkICsgdGhpcy5kcmFnZ2luZ0NsdXN0ZXIuY2hvaWNlLmNvdW50O1xuICAgIGNvbnN0IGdsb3dDb2xvciA9IHRvdGFsID09PSAxMCA/IDB4ZmZkMjRjIDogdG90YWwgPiAxMCA/IDB4ZjI2ZDViIDogMHg4YWQ4YzA7XG5cbiAgICB0aGlzLnRyYXlEcm9wR2xvdy5saW5lU3R5bGUoNiwgZ2xvd0NvbG9yLCAwLjkpO1xuICAgIHRoaXMudHJheURyb3BHbG93LnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgdGhpcy50cmF5WCAtIHRoaXMudHJheVcgLyAyIC0gNixcbiAgICAgIHRoaXMudHJheVkgLSB0aGlzLnRyYXlIIC8gMiAtIDYsXG4gICAgICB0aGlzLnRyYXlXICsgMTIsXG4gICAgICB0aGlzLnRyYXlIICsgMTIsXG4gICAgICAyMFxuICAgICk7XG5cbiAgICBjb25zdCBzdGF0dXMgPVxuICAgICAgdG90YWwgPT09IDEwXG4gICAgICAgID8gYCR7dGhpcy5vcmRlci5jdXJyZW50RmlsbGVkfSArICR7dGhpcy5kcmFnZ2luZ0NsdXN0ZXIuY2hvaWNlLmNvdW50fSA9IDEwIWBcbiAgICAgICAgOiB0b3RhbCA+IDEwXG4gICAgICAgICAgPyBgJHt0aGlzLm9yZGVyLmN1cnJlbnRGaWxsZWR9ICsgJHt0aGlzLmRyYWdnaW5nQ2x1c3Rlci5jaG9pY2UuY291bnR9ID0gJHt0b3RhbH0gKFRvbyBtYW55ISlgXG4gICAgICAgICAgOiBgJHt0aGlzLm9yZGVyLmN1cnJlbnRGaWxsZWR9ICsgJHt0aGlzLmRyYWdnaW5nQ2x1c3Rlci5jaG9pY2UuY291bnR9ID0gJHt0b3RhbH0gKE5lZWQgJHsxMCAtIHRvdGFsfSBtb3JlKWA7XG4gICAgdGhpcy5ib25kVGV4dC5zZXRUZXh0KHN0YXR1cyk7XG4gICAgdGhpcy5kcmF3Qm9uZFBsYXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHJldHVybkNsdXN0ZXJIb21lKGN2OiBDbHVzdGVyVmlzdWFsKTogdm9pZCB7XG4gICAgY3YuY29udGFpbmVyLnNldERlcHRoKDIyKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogY3YuY29udGFpbmVyLFxuICAgICAgeDogY3YuaG9tZVgsXG4gICAgICB5OiBjdi5ob21lWSxcbiAgICAgIHNjYWxlOiBjdi5iYXNlU2NhbGUsXG4gICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXR0ZW1wdFBsYWNlQ2x1c3RlcihjbHVzdGVySWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmJ1c3lBbmltYXRpbmcpIHJldHVybjtcbiAgICBjb25zdCBjdiA9IHRoaXMuY2x1c3RlclZpc3VhbHNbY2x1c3RlcklkeF07XG4gICAgaWYgKCFjdiB8fCBjdi5jaG9pY2UudXNlZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgYWRkQ291bnQgPSBjdi5jaG9pY2UuY291bnQ7XG4gICAgY29uc3QgbmV3VG90YWwgPSB0aGlzLm9yZGVyLmN1cnJlbnRGaWxsZWQgKyBhZGRDb3VudDtcblxuICAgIGlmIChuZXdUb3RhbCA9PT0gMTApIHtcbiAgICAgIHRoaXMuaGFuZGxlRXhhY3RUZW4oY3YpO1xuICAgIH0gZWxzZSBpZiAobmV3VG90YWwgPiAxMCkge1xuICAgICAgdGhpcy5oYW5kbGVPdmVyZmlsbChjdiwgbmV3VG90YWwpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmhhbmRsZVVuZGVyZmlsbChjdiwgbmV3VG90YWwpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlRXhhY3RUZW4oY3Y6IENsdXN0ZXJWaXN1YWwpOiB2b2lkIHtcbiAgICB0aGlzLmJ1c3lBbmltYXRpbmcgPSB0cnVlO1xuICAgIGN2LmNob2ljZS51c2VkID0gdHJ1ZTtcbiAgICBjdi5jb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgY3YuaGl0Wm9uZS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIGNvbnN0IHByZXZDb3VudCA9IHRoaXMub3JkZXIuY3VycmVudEZpbGxlZDtcbiAgICBmb3IgKGxldCBpID0gcHJldkNvdW50OyBpIDwgMTA7IGkrKykge1xuICAgICAgdGhpcy5vcmRlci5tdWZmaW5GbGF2b3JzW2ldID0gY3YuY2hvaWNlLmZsYXZvcjtcbiAgICB9XG4gICAgdGhpcy5vcmRlci5jdXJyZW50RmlsbGVkID0gMTA7XG4gICAgdGhpcy5yZW5kZXJUcmF5TXVmZmlucygpO1xuXG4gICAgLy8gUG9wLWluIGJvdW5jZSBvbiBuZXdseSBhZGRlZCBtdWZmaW5zXG4gICAgZm9yIChsZXQgaSA9IHByZXZDb3VudDsgaSA8IDEwOyBpKyspIHtcbiAgICAgIGNvbnN0IHNwciA9IHRoaXMudHJheU11ZmZpblNwcml0ZXNbaV07XG4gICAgICBpZiAoc3ByKSB7XG4gICAgICAgIGNvbnN0IHRhcmdldFMgPSBzcHIuc2NhbGU7XG4gICAgICAgIHNwci5zZXRTY2FsZSh0YXJnZXRTICogMC4yKTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBzcHIsXG4gICAgICAgICAgc2NhbGU6IHRhcmdldFMsXG4gICAgICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgICAgICBkZWxheTogKGkgLSBwcmV2Q291bnQpICogMzUsXG4gICAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVubG9jayBvdmVuICsgY2hlZXIgYmFrZXIhXG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfZXhhY3QxMCcsIDAuNzIpO1xuICAgIHRoaXMuc2V0QmFrZXJQb3NlKCdjaGVlcicsIDEuNCk7XG4gICAgdGhpcy51cGRhdGVPdmVuVWkodHJ1ZSk7XG4gICAgdGhpcy5ib25kVGV4dC5zZXRUZXh0KGAke3ByZXZDb3VudH0gKyAke2N2LmNob2ljZS5jb3VudH0gPSAxMCEgUGVyZmVjdCFgKTtcbiAgICB0aGlzLmRyYXdCb25kUGxhdGUoKTtcbiAgICB0aGlzLmN1c3RvbWVyTXNnVGV4dC5zZXRUZXh0KCdNbW0hIFBlcmZlY3QgMTAhIFRoYW5rIHlvdSEnKTtcbiAgICB0aGlzLnNob3dGZWVkYmFjaygnRVhBQ1QgMTAhIE9WRU4gVU5MT0NLRUQhJywgJyNmZmU4NzUnKTtcblxuICAgIC8vIENhbGN1bGF0ZSBzdGFyIHRpcHNcbiAgICB0aGlzLm9yZGVyc0NvbXBsZXRlZCArPSAxO1xuICAgIHRoaXMuc3RyZWFrICs9IDE7XG4gICAgY29uc3QgcGF0aWVuY2VCb251cyA9IE1hdGgucm91bmQoKHRoaXMub3JkZXIucGF0aWVuY2UgLyAxMDApICogNSk7XG4gICAgY29uc3Qgc3RyZWFrQm9udXMgPSBNYXRoLm1pbig1LCBNYXRoLm1heCgwLCB0aGlzLnN0cmVhayAtIDEpKTtcbiAgICBjb25zdCBlYXJuZWQgPSAxMCArIHBhdGllbmNlQm9udXMgKyBzdHJlYWtCb251cztcbiAgICB0aGlzLnNjb3JlICs9IGVhcm5lZDtcblxuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuYmVzdFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICB9XG4gICAgaWYgKHRoaXMub3JkZXJzQ29tcGxldGVkID4gdGhpcy5zYXZlRGF0YS5iZXN0T3JkZXJzKSB7XG4gICAgICB0aGlzLnNhdmVEYXRhLmJlc3RPcmRlcnMgPSB0aGlzLm9yZGVyc0NvbXBsZXRlZDtcbiAgICB9XG4gICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuXG4gICAgLy8gT3ZlbiBkaW5nICsgZmx5aW5nIGdvbGRlbiBzdGFycyArIG5leHQgb3JkZXJcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMzgwLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9vdmVuX2RpbmcnLCAwLjcpO1xuICAgICAgdGhpcy5zcGF3blN0YXJUaXBzKE1hdGgubWluKDUsIDIgKyBNYXRoLmZsb29yKGVhcm5lZCAvIDUpKSk7XG4gICAgICB0aGlzLnVwZGF0ZUh1ZFRleHQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgxMjUwLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSB8fCB0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLnN0YXJ0TmV4dE9yZGVyKHRydWUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVPdmVyZmlsbChjdjogQ2x1c3RlclZpc3VhbCwgYXR0ZW1wdGVkVG90YWw6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X292ZXJmaWxsJywgMC43KTtcbiAgICB0aGlzLnNldEJha2VyUG9zZSgnc3VycHJpc2VkJywgMS4xKTtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy51cGRhdGVIdWRUZXh0KCk7XG5cbiAgICBjb25zdCBvdmVyZmxvdyA9IGF0dGVtcHRlZFRvdGFsIC0gMTA7XG4gICAgdGhpcy5jdXN0b21lck1zZ1RleHQuc2V0VGV4dChgV2hvYSEgJHthdHRlbXB0ZWRUb3RhbH0gaXMgdG9vIG1hbnkhYCk7XG4gICAgdGhpcy5zaG93RmVlZGJhY2soYE9WRVJGSUxMISAoJHt0aGlzLm9yZGVyLmN1cnJlbnRGaWxsZWR9ICsgJHtjdi5jaG9pY2UuY291bnR9ID0gJHthdHRlbXB0ZWRUb3RhbH0pYCwgJyNmZjljOGEnKTtcblxuICAgIC8vIFNoYWtlIHRyYXkgcGxheWZ1bGx5XG4gICAgY29uc3QgYmFzZVggPSB0aGlzLnRyYXlYO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnRyYXlTcHJpdGUsXG4gICAgICB4OiBiYXNlWCArIDgsXG4gICAgICBkdXJhdGlvbjogNTUsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgcmVwZWF0OiAzLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdGhpcy50cmF5U3ByaXRlLnNldFgoYmFzZVgpLFxuICAgIH0pO1xuXG4gICAgLy8gU3Bhd24gYm91bmNpbmcgb3ZlcmZsb3cgbXVmZmlucyB0aGF0IHBvcCBvZmYgdGhlIHRyYXkhXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBNYXRoLm1pbig2LCBvdmVyZmxvdyArIDEpOyBpKyspIHtcbiAgICAgIGNvbnN0IG0gPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UodGhpcy50cmF5WCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTQwLCA0MCksIHRoaXMudHJheVksICdtdWZmaW5zJywgY3YuY2hvaWNlLmZsYXZvcilcbiAgICAgICAgLnNldFNjYWxlKDAuMjQgKiB0aGlzLnVpU2NhbGUpXG4gICAgICAgIC5zZXREZXB0aCg1NSk7XG4gICAgICBjb25zdCB2eCA9IFBoYXNlci5NYXRoLkJldHdlZW4oLTE1MCwgMTUwKTtcbiAgICAgIGNvbnN0IHBlYWtZID0gdGhpcy50cmF5WSAtIFBoYXNlci5NYXRoLkJldHdlZW4oNzAsIDEzMCk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBtLFxuICAgICAgICB4OiBtLnggKyB2eCxcbiAgICAgICAgeTogcGVha1ksXG4gICAgICAgIGFuZ2xlOiBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xODAsIDE4MCksXG4gICAgICAgIGR1cmF0aW9uOiAyODAsXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgIHRhcmdldHM6IG0sXG4gICAgICAgICAgICB5OiBwZWFrWSArIDE0MCxcbiAgICAgICAgICAgIGFscGhhOiAwLFxuICAgICAgICAgICAgZHVyYXRpb246IDMwMCxcbiAgICAgICAgICAgIGVhc2U6ICdRdWFkLmVhc2VJbicsXG4gICAgICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBtLmRlc3Ryb3koKSxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMucmV0dXJuQ2x1c3RlckhvbWUoY3YpO1xuICAgIHRoaXMudXBkYXRlQm9uZFJlYWRvdXQoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlVW5kZXJmaWxsKGN2OiBDbHVzdGVyVmlzdWFsLCBuZXdUb3RhbDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfcGxhY2UnLCAwLjYpO1xuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgxMjAsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjZW5lLmlzQWN0aXZlKCkpIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X3VuZGVyZmlsbCcsIDAuNTUpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgcHJldkNvdW50ID0gdGhpcy5vcmRlci5jdXJyZW50RmlsbGVkO1xuICAgIGZvciAobGV0IGkgPSBwcmV2Q291bnQ7IGkgPCBuZXdUb3RhbDsgaSsrKSB7XG4gICAgICB0aGlzLm9yZGVyLm11ZmZpbkZsYXZvcnNbaV0gPSBjdi5jaG9pY2UuZmxhdm9yO1xuICAgIH1cbiAgICB0aGlzLm9yZGVyLmN1cnJlbnRGaWxsZWQgPSBuZXdUb3RhbDtcbiAgICB0aGlzLnJlbmRlclRyYXlNdWZmaW5zKCk7XG5cbiAgICBjb25zdCByZW1haW5pbmcgPSAxMCAtIG5ld1RvdGFsO1xuICAgIHRoaXMuY3VzdG9tZXJNc2dUZXh0LnNldFRleHQoYEFsbW9zdCEgTmVlZCAke3JlbWFpbmluZ30gbW9yZSB0byBtYWtlIDEwLmApO1xuICAgIHRoaXMuc2hvd0ZlZWRiYWNrKGBPVkVOIExPQ0tFRCBcdTIwMjIgTmVlZCAke3JlbWFpbmluZ30gbW9yZSFgLCAnI2ZmZTViNCcpO1xuXG4gICAgLy8gU3VidGxlIG92ZW4gbG9jayByYXR0bGVcbiAgICBjb25zdCBveCA9IHRoaXMub3Zlblg7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMub3ZlblNwcml0ZSxcbiAgICAgIHg6IG94ICsgNSxcbiAgICAgIGR1cmF0aW9uOiA1MCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICByZXBlYXQ6IDIsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB0aGlzLm92ZW5TcHJpdGUuc2V0WChveCksXG4gICAgfSk7XG5cbiAgICAvLyBSZWZyZXNoIHBhc3RyeSBjb3VudGVyIGNsdXN0ZXJzIHNvIHRoZSBleGFjdCByZW1haW5pbmcgY29tcGxlbWVudCBpcyBhbHdheXMgYXZhaWxhYmxlIVxuICAgIHRoaXMuY2hvaWNlcyA9IGdlbmVyYXRlQ2x1c3RlckNob2ljZXMocmVtYWluaW5nLCBjdi5jaG9pY2UuZmxhdm9yKTtcbiAgICB0aGlzLnJlYnVpbGRDbHVzdGVycygpO1xuICAgIHRoaXMudXBkYXRlT3ZlblVpKGZhbHNlKTtcbiAgICB0aGlzLnVwZGF0ZUJvbmRSZWFkb3V0KCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlckRlZXBCcmVhdGgoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5idXN5QW5pbWF0aW5nKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2JyZWF0aGUnLCAwLjcyKTtcblxuICAgIHRoaXMub3JkZXIucGF0aWVuY2UgPSB0aGlzLm9yZGVyLm1heFBhdGllbmNlO1xuICAgIHRoaXMub3JkZXIuYnJlYXRoc1Rha2VuICs9IDE7XG4gICAgdGhpcy5zY29yZSA9IE1hdGgubWF4KDAsIHRoaXMuc2NvcmUgLSBCUkVBVEhfUEVOQUxUWSk7XG5cbiAgICB0aGlzLnNldEJha2VyUG9zZSgnYnJlYXRoZScsIDEuMyk7XG4gICAgdGhpcy5jdXN0b21lck1zZ1RleHQuc2V0VGV4dCgnQWFoLCBkZWVwIGJyZWF0aC4uLiB0YWtlIHlvdXIgdGltZSEnKTtcbiAgICB0aGlzLnNob3dGZWVkYmFjayhgRGVlcCBCcmVhdGghIFBhdGllbmNlIFJlc2V0ICgtJHtCUkVBVEhfUEVOQUxUWX0gXHUyNjA1KWAsICcjYjdmNWUxJyk7XG4gICAgdGhpcy51cGRhdGVIdWRUZXh0KCk7XG4gICAgdGhpcy51cGRhdGVQYXRpZW5jZUJhcigpO1xuXG4gICAgLy8gRXhwYW5kaW5nIGNhbG0gbWludCBhdXJhIHJpbmdzIGFyb3VuZCBjdXN0b21lclxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjsgaSsrKSB7XG4gICAgICBjb25zdCByaW5nID0gdGhpcy5hZGQuY2lyY2xlKHRoaXMuY3VzdFgsIHRoaXMuY3VzdFksIDMyLCAweGI3ZjBkZiwgMCkuc2V0RGVwdGgoNDApO1xuICAgICAgcmluZy5zZXRTdHJva2VTdHlsZSg0LCAweDhkZTBjOCwgMC44NSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiByaW5nLFxuICAgICAgICBzY2FsZTogMi42LFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgZHVyYXRpb246IDY4MCxcbiAgICAgICAgZGVsYXk6IGkgKiAxNjAsXG4gICAgICAgIGVhc2U6ICdTaW5lLmVhc2VPdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiByaW5nLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TdGFyVGlwcyhjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfc3RhcicsIDAuNjUpO1xuICAgIGNvbnN0IHRhcmdldFggPSB0aGlzLmh1ZFN0YXJJY29uLng7XG4gICAgY29uc3QgdGFyZ2V0WSA9IHRoaXMuaHVkU3Rhckljb24ueTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgc3RhciA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSh0aGlzLmN1c3RYICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMjQsIDI0KSwgdGhpcy5jdXN0WSwgJ3N0YXJfdGlwJylcbiAgICAgICAgLnNldFNjYWxlKDAuMTggKiB0aGlzLnVpU2NhbGUpXG4gICAgICAgIC5zZXREZXB0aCg2NSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzdGFyLFxuICAgICAgICB4OiB0YXJnZXRYLFxuICAgICAgICB5OiB0YXJnZXRZLFxuICAgICAgICBzY2FsZTogMC4xMiAqIHRoaXMudWlTY2FsZSxcbiAgICAgICAgYW5nbGU6IDM2MCxcbiAgICAgICAgZHVyYXRpb246IDU0MCxcbiAgICAgICAgZGVsYXk6IGkgKiA3NSxcbiAgICAgICAgZWFzZTogJ0N1YmljLmVhc2VJbk91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgICBzdGFyLmRlc3Ryb3koKTtcbiAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgdGFyZ2V0czogdGhpcy5odWRTdGFySWNvbixcbiAgICAgICAgICAgIHNjYWxlOiAwLjE3ICogTWF0aC5tYXgoMC43NSwgdGhpcy51aVNjYWxlKSxcbiAgICAgICAgICAgIGR1cmF0aW9uOiA5MCxcbiAgICAgICAgICAgIHlveW86IHRydWUsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH0sXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNldEJha2VyUG9zZShwb3NlOiBCYWtlclBvc2UsIGR1cmF0aW9uU2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmJha2VyUG9zZSA9IHBvc2U7XG4gICAgdGhpcy5iYWtlclBvc2VUaW1lciA9IGR1cmF0aW9uU2VjO1xuICAgIGNvbnN0IGZyYW1lTWFwOiBSZWNvcmQ8QmFrZXJQb3NlLCBudW1iZXI+ID0ge1xuICAgICAgaWRsZTogMCxcbiAgICAgIGNoZWVyOiAxLFxuICAgICAgc3VycHJpc2VkOiAyLFxuICAgICAgYnJlYXRoZTogMyxcbiAgICB9O1xuICAgIHRoaXMuYmFrZXJTcHJpdGUuc2V0RnJhbWUoZnJhbWVNYXBbcG9zZV0pO1xuXG4gICAgaWYgKHBvc2UgPT09ICdjaGVlcicpIHtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMuYmFrZXJTcHJpdGUsXG4gICAgICAgIHk6IHRoaXMuYmFrZXJZIC0gMTQsXG4gICAgICAgIGR1cmF0aW9uOiAxNjAsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICAgIHJlcGVhdDogMSxcbiAgICAgICAgZWFzZTogJ1NpbmUuZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dGZWVkYmFjayhtc2c6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLmZlZWRiYWNrVGV4dCk7XG4gICAgdGhpcy5mZWVkYmFja1RleHQuc2V0VGV4dChtc2cpLnNldENvbG9yKGNvbG9yKS5zZXRBbHBoYSgxKS5zZXRTY2FsZSgwLjg1KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5mZWVkYmFja1RleHQsXG4gICAgICBzY2FsZTogMSxcbiAgICAgIGR1cmF0aW9uOiAxNDAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiB0aGlzLmZlZWRiYWNrVGV4dCxcbiAgICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgICBkdXJhdGlvbjogMzgwLFxuICAgICAgICAgIGRlbGF5OiA5MDAsXG4gICAgICAgIH0pO1xuICAgICAgfSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlSHVkVGV4dCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dC5zZXRUZXh0KGAke3RoaXMuc2NvcmV9YCk7XG4gICAgdGhpcy5odWRPcmRlcnNUZXh0LnNldFRleHQoYE9yZGVyczogJHt0aGlzLm9yZGVyc0NvbXBsZXRlZH1gKTtcbiAgICBjb25zdCBoZWFydHMgPSAnXHUyNjY1Jy5yZXBlYXQoTWF0aC5tYXgoMCwgdGhpcy5saXZlcykpICsgJ1x1MjY2MScucmVwZWF0KE1hdGgubWF4KDAsIE1BWF9MSVZFUyAtIHRoaXMubGl2ZXMpKTtcbiAgICB0aGlzLmh1ZExpdmVzVGV4dC5zZXRUZXh0KGhlYXJ0cyk7XG4gICAgdGhpcy5odWRTdHJlYWtUZXh0LnNldFRleHQodGhpcy5zdHJlYWsgPj0gMiA/IGBXYXJtIFN0cmVhayB4JHt0aGlzLnN0cmVha30hYCA6ICcnKTtcbiAgICB0aGlzLmh1ZEJlc3RUZXh0LnNldFRleHQoYEJlc3Q6ICR7TWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpfSBcdTI2MDVgKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUxhYmVsKCk6IHZvaWQge1xuICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dCh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSA/ICdPRkYnIDogJ1NGWCcpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDdXN0b21lclVpKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5vcmRlcikgcmV0dXJuO1xuICAgIHRoaXMuY3VzdG9tZXJTcHJpdGUuc2V0RnJhbWUodGhpcy5vcmRlci5jdXN0b21lckZyYW1lKTtcbiAgICB0aGlzLmN1c3RvbWVyTmFtZVRleHQuc2V0VGV4dCh0aGlzLm9yZGVyLmN1c3RvbWVyTmFtZSk7XG4gICAgdGhpcy5jdXN0b21lck1zZ1RleHQuc2V0VGV4dChgSSBoYXZlICR7dGhpcy5vcmRlci5jdXJyZW50RmlsbGVkfS4gTGV0J3MgbWFrZSAxMCFgKTtcbiAgICB0aGlzLnVwZGF0ZVBhdGllbmNlQmFyKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhdGllbmNlQmFyKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5vcmRlcikgcmV0dXJuO1xuICAgIGNvbnN0IGlzTmFycm93ID0gdGhpcy5sYXlvdXRXIDwgOTAwO1xuICAgIGNvbnN0IGZyYW1lUiA9IE1hdGgubWF4KDM4LCBNYXRoLnJvdW5kKDUyICogdGhpcy51aVNjYWxlKSk7XG4gICAgY29uc3Qgc3BlZWNoWCA9IHRoaXMuY3VzdFggKyBmcmFtZVIgKyAxNDtcbiAgICBjb25zdCBzcGVlY2hXID0gTWF0aC5taW4odGhpcy5sYXlvdXRXICogMC4zNCwgTWF0aC5yb3VuZCgzNTAgKiBNYXRoLm1heCgwLjc1LCB0aGlzLnVpU2NhbGUpKSk7XG4gICAgY29uc3Qgc3BlZWNoSCA9IE1hdGgubWF4KDcwLCBNYXRoLnJvdW5kKDg2ICogdGhpcy51aVNjYWxlKSk7XG4gICAgY29uc3Qgc3BlZWNoWSA9IHRoaXMuY3VzdFkgLSBzcGVlY2hIIC8gMjtcblxuICAgIGNvbnN0IGJhclggPSBzcGVlY2hYICsgKGlzTmFycm93ID8gNjggOiA3Nik7XG4gICAgY29uc3QgYmFyVyA9IE1hdGgubWF4KDcwLCBzcGVlY2hXIC0gKGlzTmFycm93ID8gODIgOiA5MikpO1xuICAgIGNvbnN0IGJhckggPSBNYXRoLm1heCgxMiwgTWF0aC5yb3VuZCgxNCAqIHRoaXMudWlTY2FsZSkpO1xuICAgIGNvbnN0IGJhclkgPSBzcGVlY2hZICsgc3BlZWNoSCAqIDAuNzggLSBiYXJIIC8gMjtcblxuICAgIGNvbnN0IHBjdCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMub3JkZXIucGF0aWVuY2UgLyB0aGlzLm9yZGVyLm1heFBhdGllbmNlLCAwLCAxKTtcbiAgICBjb25zdCBmaWxsQ29sb3IgPSBwY3QgPiAwLjU1ID8gMHg1ZGM0OWMgOiBwY3QgPiAwLjI4ID8gMHhmMmI1NDQgOiAweGU1NWQ1NTtcblxuICAgIHRoaXMucGF0aWVuY2VCZy5jbGVhcigpO1xuICAgIHRoaXMucGF0aWVuY2VCZy5maWxsU3R5bGUoMHhlOGQ1YmMsIDEpO1xuICAgIHRoaXMucGF0aWVuY2VCZy5maWxsUm91bmRlZFJlY3QoYmFyWCwgYmFyWSwgYmFyVywgYmFySCwgNyk7XG5cbiAgICB0aGlzLnBhdGllbmNlRmlsbC5jbGVhcigpO1xuICAgIGlmIChwY3QgPiAwLjAxKSB7XG4gICAgICB0aGlzLnBhdGllbmNlRmlsbC5maWxsU3R5bGUoZmlsbENvbG9yLCAxKTtcbiAgICAgIHRoaXMucGF0aWVuY2VGaWxsLmZpbGxSb3VuZGVkUmVjdChiYXJYLCBiYXJZLCBNYXRoLm1heCgxMCwgYmFyVyAqIHBjdCksIGJhckgsIDcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlT3ZlblVpKHVubG9ja2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5vdmVuU3ByaXRlLnNldEZyYW1lKHVubG9ja2VkID8gMSA6IDApO1xuICAgIHRoaXMub3Zlbkdsb3cuY2xlYXIoKTtcblxuICAgIGNvbnN0IG5lZWQgPSB0aGlzLm9yZGVyID8gTWF0aC5tYXgoMCwgMTAgLSB0aGlzLm9yZGVyLmN1cnJlbnRGaWxsZWQpIDogMDtcbiAgICBpZiAodW5sb2NrZWQpIHtcbiAgICAgIHRoaXMub3Zlbkdsb3cuZmlsbFN0eWxlKDB4ZmZjZjU2LCAwLjM4KTtcbiAgICAgIHRoaXMub3Zlbkdsb3cuZmlsbENpcmNsZSh0aGlzLm92ZW5YLCB0aGlzLm92ZW5ZLCA5NiAqIHRoaXMudWlTY2FsZSk7XG4gICAgICB0aGlzLm92ZW5UYWdUZXh0LnNldFRleHQoJ0JBS0lORyEgMTAvMTAnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5vdmVuVGFnVGV4dC5zZXRUZXh0KGBMT0NLRUQgXHUyMDIyIE5lZWQgJHtuZWVkfWApO1xuICAgIH1cblxuICAgIGNvbnN0IHRhZ1cgPSBNYXRoLm1heCgxMTIsIHRoaXMub3ZlblRhZ1RleHQud2lkdGggKyAyMik7XG4gICAgY29uc3QgdGFnSCA9IE1hdGgubWF4KDI2LCBNYXRoLnJvdW5kKDI4ICogdGhpcy51aVNjYWxlKSk7XG4gICAgdGhpcy5vdmVuVGFnQmcuY2xlYXIoKTtcbiAgICB0aGlzLm92ZW5UYWdCZy5maWxsU3R5bGUodW5sb2NrZWQgPyAweGQ5ODIxOCA6IDB4NmIzZTIyLCAwLjk1KTtcbiAgICB0aGlzLm92ZW5UYWdCZy5maWxsUm91bmRlZFJlY3QoXG4gICAgICB0aGlzLm92ZW5UYWdUZXh0LnggLSB0YWdXIC8gMixcbiAgICAgIHRoaXMub3ZlblRhZ1RleHQueSAtIHRhZ0ggLyAyLFxuICAgICAgdGFnVyxcbiAgICAgIHRhZ0gsXG4gICAgICAxMlxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUJvbmRSZWFkb3V0KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5vcmRlcikgcmV0dXJuO1xuICAgIGlmICh0aGlzLm9yZGVyLmN1cnJlbnRGaWxsZWQgPT09IDEwKSB7XG4gICAgICB0aGlzLmJvbmRUZXh0LnNldFRleHQoJzEwIC8gMTAgXHUyMDE0IFJFQURZIFRPIEJBS0UhJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYm9uZFRleHQuc2V0VGV4dChgJHt0aGlzLm9yZGVyLmN1cnJlbnRGaWxsZWR9ICsgPyA9IDEwYCk7XG4gICAgfVxuICAgIHRoaXMuZHJhd0JvbmRQbGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Qm9uZFBsYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhZFggPSAyNDtcbiAgICBjb25zdCBwbGF0ZVcgPSBNYXRoLm1heCgxODAsIHRoaXMuYm9uZFRleHQud2lkdGggKyBwYWRYICogMik7XG4gICAgY29uc3QgcGxhdGVIID0gTWF0aC5tYXgoMzQsIE1hdGgucm91bmQoNDAgKiB0aGlzLnVpU2NhbGUpKTtcbiAgICB0aGlzLmJvbmRQbGF0ZS5jbGVhcigpO1xuICAgIHRoaXMuYm9uZFBsYXRlLmZpbGxTdHlsZSgweGZmZjZlNSwgMC45Nik7XG4gICAgdGhpcy5ib25kUGxhdGUuZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgdGhpcy5ib25kVGV4dC54IC0gcGxhdGVXIC8gMixcbiAgICAgIHRoaXMuYm9uZFRleHQueSAtIHBsYXRlSCAvIDIsXG4gICAgICBwbGF0ZVcsXG4gICAgICBwbGF0ZUgsXG4gICAgICAxNlxuICAgICk7XG4gICAgdGhpcy5ib25kUGxhdGUubGluZVN0eWxlKDMsIDB4Yzc4OTNiLCAxKTtcbiAgICB0aGlzLmJvbmRQbGF0ZS5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgIHRoaXMuYm9uZFRleHQueCAtIHBsYXRlVyAvIDIsXG4gICAgICB0aGlzLmJvbmRUZXh0LnkgLSBwbGF0ZUggLyAyLFxuICAgICAgcGxhdGVXLFxuICAgICAgcGxhdGVILFxuICAgICAgMTZcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdFNlYzogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNQYXVzZWQpIHJldHVybjtcbiAgICB0aGlzLmVsYXBzZWRUaW1lICs9IGR0U2VjO1xuXG4gICAgLy8gU3VidGxlIGNvenkgaWRsZSBib2IgZm9yIGJha2VyICYgY3VzdG9tZXJcbiAgICBpZiAodGhpcy5iYWtlclBvc2UgPT09ICdpZGxlJykge1xuICAgICAgdGhpcy5iYWtlclNwcml0ZS55ID0gdGhpcy5iYWtlclkgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMi40KSAqIDM7XG4gICAgfVxuICAgIHRoaXMuY3VzdG9tZXJTcHJpdGUueSA9IHRoaXMuY3VzdFkgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogMi4xICsgMS4yKSAqIDIuNTtcblxuICAgIC8vIFJlc2V0IHRlbXBvcmFyeSBiYWtlciBwb3NlIGJhY2sgdG8gaWRsZVxuICAgIGlmICh0aGlzLmJha2VyUG9zZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5iYWtlclBvc2VUaW1lciAtPSBkdFNlYztcbiAgICAgIGlmICh0aGlzLmJha2VyUG9zZVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5zZXRCYWtlclBvc2UoJ2lkbGUnLCAwKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmJ1c3lBbmltYXRpbmcpIHJldHVybjtcblxuICAgIC8vIERyYWluIGN1c3RvbWVyIHBhdGllbmNlIHNtb290aGx5XG4gICAgdGhpcy5vcmRlci5wYXRpZW5jZSA9IE1hdGgubWF4KDAsIHRoaXMub3JkZXIucGF0aWVuY2UgLSB0aGlzLm9yZGVyLnBhdGllbmNlRHJhaW5QZXJTZWMgKiBkdFNlYyk7XG4gICAgdGhpcy51cGRhdGVQYXRpZW5jZUJhcigpO1xuXG4gICAgLy8gRW1pdCBnZW50bGUgc3RlYW0gcHVmZnMgd2hlbiBjdXN0b21lciBwYXRpZW5jZSBnZXRzIHdhcm0vbG93XG4gICAgaWYgKHRoaXMub3JkZXIucGF0aWVuY2UgPCA2OCkge1xuICAgICAgdGhpcy5zdGVhbVRpbWVyICs9IGR0U2VjO1xuICAgICAgY29uc3QgaW50ZXJ2YWwgPSB0aGlzLm9yZGVyLnBhdGllbmNlIDwgMzAgPyAwLjM1IDogMC42NTtcbiAgICAgIGlmICh0aGlzLnN0ZWFtVGltZXIgPj0gaW50ZXJ2YWwpIHtcbiAgICAgICAgdGhpcy5zdGVhbVRpbWVyID0gMDtcbiAgICAgICAgdGhpcy5zcGF3blN0ZWFtUHVmZigpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBhdGllbmNlIHJhbiBvdXQhXG4gICAgaWYgKHRoaXMub3JkZXIucGF0aWVuY2UgPD0gMCkge1xuICAgICAgdGhpcy5oYW5kbGVQYXRpZW5jZUV4cGlyZWQoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3RlYW1QdWZmKCk6IHZvaWQge1xuICAgIGNvbnN0IHB1ZmYgPSB0aGlzLmFkZFxuICAgICAgLmNpcmNsZShcbiAgICAgICAgdGhpcy5jdXN0WCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTIyLCAyMiksXG4gICAgICAgIHRoaXMuY3VzdFkgLSAzNiAqIHRoaXMudWlTY2FsZSxcbiAgICAgICAgUGhhc2VyLk1hdGguQmV0d2Vlbig2LCAxMCkgKiB0aGlzLnVpU2NhbGUsXG4gICAgICAgIDB4ZmZmZmZmLFxuICAgICAgICAwLjU1XG4gICAgICApXG4gICAgICAuc2V0RGVwdGgoMjgpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBwdWZmLFxuICAgICAgeTogcHVmZi55IC0gMzggKiB0aGlzLnVpU2NhbGUsXG4gICAgICB4OiBwdWZmLnggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xMiwgMTIpLFxuICAgICAgc2NhbGU6IDEuOCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDc1MCxcbiAgICAgIGVhc2U6ICdTaW5lLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gcHVmZi5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBhdGllbmNlRXhwaXJlZCgpOiB2b2lkIHtcbiAgICB0aGlzLmJ1c3lBbmltYXRpbmcgPSB0cnVlO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X3VuZGVyZmlsbCcsIDAuNjUpO1xuICAgIHRoaXMuc2V0QmFrZXJQb3NlKCdzdXJwcmlzZWQnLCAxLjApO1xuICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMudXBkYXRlSHVkVGV4dCgpO1xuXG4gICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLnNhdmVEYXRhLmJlc3RTY29yZSkge1xuICAgICAgICB0aGlzLnNhdmVEYXRhLmJlc3RTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5vcmRlcnNDb21wbGV0ZWQgPiB0aGlzLnNhdmVEYXRhLmJlc3RPcmRlcnMpIHtcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5iZXN0T3JkZXJzID0gdGhpcy5vcmRlcnNDb21wbGV0ZWQ7XG4gICAgICB9XG4gICAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlRGF0YSk7XG4gICAgICB0aGlzLnJlZnJlc2hHYW1lT3Zlck92ZXJsYXkoKTtcbiAgICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LnNldFZpc2libGUodHJ1ZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zaG93RmVlZGJhY2soJ0N1c3RvbWVyIGhhZCB0byBoZWFkIG91dCEgTmV4dCBvcmRlci4uLicsICcjZmZkMGE2Jyk7XG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDk1MCwgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNjZW5lLmlzQWN0aXZlKCkgfHwgdGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgdGhpcy5zdGFydE5leHRPcmRlcih0cnVlKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEhhcmR3YXJlR2FtZXBhZCgpOiB2b2lkIHtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzPy4oKTtcbiAgICBpZiAoIXBhZHMpIHJldHVybjtcbiAgICBsZXQgcGFkOiBHYW1lcGFkIHwgbnVsbCA9IG51bGw7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBwYWRzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAocGFkc1tpXT8uY29ubmVjdGVkKSB7XG4gICAgICAgIHBhZCA9IHBhZHNbaV07XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcHJlc3NlZCA9IChpZHg6IG51bWJlcik6IGJvb2xlYW4gPT4ge1xuICAgICAgY29uc3QgY3VyID0gQm9vbGVhbihwYWQhLmJ1dHRvbnNbaWR4XT8ucHJlc3NlZCk7XG4gICAgICBjb25zdCBwcmV2ID0gQm9vbGVhbih0aGlzLmxhc3RHYW1lcGFkQnV0dG9uc1tpZHhdKTtcbiAgICAgIHJldHVybiBjdXIgJiYgIXByZXY7XG4gICAgfTtcblxuICAgIGNvbnN0IGF4aXNYID0gcGFkLmF4ZXNbMF0gPz8gMDtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIGlmIChwcmVzc2VkKDApIHx8IHByZXNzZWQoOSkpIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLmJ1c3lBbmltYXRpbmcpIHtcbiAgICAgIGlmIChwcmVzc2VkKDE0KSB8fCAoYXhpc1ggPCAtMC41NSAmJiB0aGlzLmxhc3RHYW1lcGFkQXhpc1ggPj0gLTAuNTUpKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRDbHVzdGVySWR4ID0gKHRoaXMuc2VsZWN0ZWRDbHVzdGVySWR4IDw9IDAgPyB0aGlzLmNob2ljZXMubGVuZ3RoIC0gMSA6IHRoaXMuc2VsZWN0ZWRDbHVzdGVySWR4IC0gMSk7XG4gICAgICAgIHRoaXMuaGlnaGxpZ2h0U2VsZWN0ZWRDbHVzdGVyKCk7XG4gICAgICB9IGVsc2UgaWYgKHByZXNzZWQoMTUpIHx8IChheGlzWCA+IDAuNTUgJiYgdGhpcy5sYXN0R2FtZXBhZEF4aXNYIDw9IDAuNTUpKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRDbHVzdGVySWR4ID0gKHRoaXMuc2VsZWN0ZWRDbHVzdGVySWR4ICsgMSkgJSB0aGlzLmNob2ljZXMubGVuZ3RoO1xuICAgICAgICB0aGlzLmhpZ2hsaWdodFNlbGVjdGVkQ2x1c3RlcigpO1xuICAgICAgfSBlbHNlIGlmIChwcmVzc2VkKDApICYmIHRoaXMuc2VsZWN0ZWRDbHVzdGVySWR4ID49IDApIHtcbiAgICAgICAgY29uc3QgaWR4ID0gdGhpcy5zZWxlY3RlZENsdXN0ZXJJZHg7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRDbHVzdGVySWR4ID0gLTE7XG4gICAgICAgIHRoaXMuaGlnaGxpZ2h0U2VsZWN0ZWRDbHVzdGVyKCk7XG4gICAgICAgIHRoaXMuYXR0ZW1wdFBsYWNlQ2x1c3RlcihpZHgpO1xuICAgICAgfSBlbHNlIGlmIChwcmVzc2VkKDEpIHx8IHByZXNzZWQoMykpIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyRGVlcEJyZWF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMubGFzdEdhbWVwYWRBeGlzWCA9IGF4aXNYO1xuICAgIHRoaXMubGFzdEdhbWVwYWRCdXR0b25zID0gcGFkLmJ1dHRvbnMubWFwKChiKSA9PiBiLnByZXNzZWQpO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdFNlYyA9IE1hdGgubWluKDAuMSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnBvbGxIYXJkd2FyZUdhbWVwYWQoKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0U2VjKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgb3JkZXJzQ29tcGxldGVkOiB0aGlzLm9yZGVyc0NvbXBsZXRlZCxcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgbWF4TGl2ZXM6IE1BWF9MSVZFUyxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICB0cmF5RmlsbGVkOiB0aGlzLm9yZGVyID8gdGhpcy5vcmRlci5jdXJyZW50RmlsbGVkIDogMCxcbiAgICAgIHRyYXlOZWVkZWQ6IHRoaXMub3JkZXIgPyBNYXRoLm1heCgwLCAxMCAtIHRoaXMub3JkZXIuY3VycmVudEZpbGxlZCkgOiAxMCxcbiAgICAgIHBhdGllbmNlOiB0aGlzLm9yZGVyID8gTWF0aC5yb3VuZCh0aGlzLm9yZGVyLnBhdGllbmNlKSA6IDEwMCxcbiAgICAgIG92ZW5VbmxvY2tlZDogdGhpcy5vcmRlciA/IHRoaXMub3JkZXIuY3VycmVudEZpbGxlZCA9PT0gMTAgOiBmYWxzZSxcbiAgICAgIGNsdXN0ZXJzOiB0aGlzLmNob2ljZXMubWFwKChjKSA9PiAoYy51c2VkID8gMCA6IGMuY291bnQpKSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMuYmFrZXJYKSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmJha2VyWSksXG4gICAgICAgIHBvc2U6IHRoaXMuYmFrZXJQb3NlLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlckdhbWVIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2NlbmVSZWYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgICAgcmV0dXJuIHNjZW5lUmVmLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAwLjA1KSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzY2VuZVJlZi5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpOiB2b2lkIHtcbiAgICAgICAgc2NlbmVSZWYuaXNQYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgICAgc2NlbmVSZWYuaXNQYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgICAgIHNjZW5lUmVmLnN0YXJ0R2FtZSgpO1xuICAgICAgfSxcbiAgICAgIHBsYWNlQ2x1c3RlckluZGV4KGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgc2NlbmVSZWYuYXR0ZW1wdFBsYWNlQ2x1c3RlcihpbmRleCk7XG4gICAgICB9LFxuICAgICAgdHJpZ2dlckRlZXBCcmVhdGgoKTogdm9pZCB7XG4gICAgICAgIHNjZW5lUmVmLnRyaWdnZXJEZWVwQnJlYXRoKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3NmeF9waWNrdXAnXG4gIHwgJ3NmeF9wbGFjZSdcbiAgfCAnc2Z4X2V4YWN0MTAnXG4gIHwgJ3NmeF9vdmVuX2RpbmcnXG4gIHwgJ3NmeF9vdmVyZmlsbCdcbiAgfCAnc2Z4X3VuZGVyZmlsbCdcbiAgfCAnc2Z4X3N0YXInXG4gIHwgJ3NmeF9icmVhdGhlJ1xuICB8ICdzZnhfY2xpY2snO1xuXG5leHBvcnQgY2xhc3MgQmFrZXJ5QXVkaW8ge1xuICBwcml2YXRlIHNjZW5lOiBQaGFzZXIuU2NlbmU7XG4gIHByaXZhdGUgYmdtPzogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IFBoYXNlci5TY2VuZSwgaW5pdGlhbE11dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5tdXRlZCA9IGluaXRpYWxNdXRlZDtcbiAgICB0aGlzLnNjZW5lLnNvdW5kLm11dGUgPSBpbml0aWFsTXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5iZ20uaXNQbGF5aW5nICYmICF0aGlzLm11dGVkKSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG5cbiAgICBjb25zdCBzb3VuZE1nciA9IHRoaXMuc2NlbmUuc291bmQgYXMgUGhhc2VyLlNvdW5kLldlYkF1ZGlvU291bmRNYW5hZ2VyO1xuICAgIGlmIChzb3VuZE1ncj8uY29udGV4dCAmJiBzb3VuZE1nci5jb250ZXh0LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdm9pZCBzb3VuZE1nci5jb250ZXh0LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoJ2Jha2VyeV9iZ20nKSkge1xuICAgICAgaWYgKCF0aGlzLmJnbSkge1xuICAgICAgICB0aGlzLmJnbSA9IHRoaXMuc2NlbmUuc291bmQuYWRkKCdiYWtlcnlfYmdtJywge1xuICAgICAgICAgIGxvb3A6IHRydWUsXG4gICAgICAgICAgdm9sdW1lOiAwLjI4LFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIGlmICghdGhpcy5iZ20uaXNQbGF5aW5nKSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChrZXk6IFNmeEtleSwgdm9sdW1lID0gMC42NSk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLnNjZW5lLmNhY2hlLmF1ZGlvLmV4aXN0cyhrZXkpKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIHRoaXMuc2NlbmUuc291bmQucGxheShrZXksIHsgdm9sdW1lIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gSWdub3JlIGlmIGF1ZGlvIGNvbnRleHQgbm90IHlldCB1bmxvY2tlZFxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIHRoaXMuc2NlbmUuc291bmQubXV0ZSA9IG11dGVkO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtLnN0b3AoKTtcbiAgICAgIHRoaXMuYmdtLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuYmdtID0gdW5kZWZpbmVkO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IENsdXN0ZXJDaG9pY2UsIEN1c3RvbWVyT3JkZXIgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IENVU1RPTUVSX05BTUVTID0gWydHcmFuZG1hIFJvc2UnLCAnTGVvJywgJ01yLiBCYXJuYWJ5JywgJ0NsYXJhJ107XG5cbmNvbnN0IEZSSUVORExZX1NUQVJUX0NPVU5UUyA9IFs3LCA4LCA2LCA1LCA5XTtcblxuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUN1c3RvbWVyT3JkZXIob3JkZXJJbmRleDogbnVtYmVyLCBwcmV2RmlsbGVkOiBudW1iZXIpOiBDdXN0b21lck9yZGVyIHtcbiAgY29uc3QgY3VzdG9tZXJGcmFtZSA9IG9yZGVySW5kZXggJSBDVVNUT01FUl9OQU1FUy5sZW5ndGg7XG4gIGNvbnN0IGN1c3RvbWVyTmFtZSA9IENVU1RPTUVSX05BTUVTW2N1c3RvbWVyRnJhbWVdO1xuXG4gIGxldCBmaWxsZWQ6IG51bWJlcjtcbiAgaWYgKG9yZGVySW5kZXggPCAzKSB7XG4gICAgY29uc3QgcG9vbCA9IEZSSUVORExZX1NUQVJUX0NPVU5UUy5maWx0ZXIoKG4pID0+IG4gIT09IHByZXZGaWxsZWQpO1xuICAgIGZpbGxlZCA9IHBvb2xbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogcG9vbC5sZW5ndGgpXTtcbiAgfSBlbHNlIHtcbiAgICBjb25zdCBwb29sID0gWzEsIDIsIDMsIDQsIDUsIDYsIDcsIDgsIDldLmZpbHRlcigobikgPT4gbiAhPT0gcHJldkZpbGxlZCk7XG4gICAgZmlsbGVkID0gcG9vbFtNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBwb29sLmxlbmd0aCldO1xuICB9XG5cbiAgY29uc3QgYmFzZUZsYXZvciA9IE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDQpO1xuICBjb25zdCBtdWZmaW5GbGF2b3JzOiBudW1iZXJbXSA9IFtdO1xuICBmb3IgKGxldCBpID0gMDsgaSA8IDEwOyBpKyspIHtcbiAgICBtdWZmaW5GbGF2b3JzLnB1c2goaSA8IGZpbGxlZCA/IGJhc2VGbGF2b3IgOiAtMSk7XG4gIH1cblxuICAvLyBHZW50bGUgZGlmZmljdWx0eSByYW1wIHRoYXQgc3RheXMgY296eSBhbmQga2lkLWZyaWVuZGx5XG4gIGNvbnN0IGRyYWluUmF0ZSA9IE1hdGgubWluKDQuOCwgMi4yICsgb3JkZXJJbmRleCAqIDAuMTYpO1xuXG4gIHJldHVybiB7XG4gICAgY3VzdG9tZXJGcmFtZSxcbiAgICBjdXN0b21lck5hbWUsXG4gICAgaW5pdGlhbEZpbGxlZDogZmlsbGVkLFxuICAgIGN1cnJlbnRGaWxsZWQ6IGZpbGxlZCxcbiAgICBtdWZmaW5GbGF2b3JzLFxuICAgIHBhdGllbmNlOiAxMDAsXG4gICAgbWF4UGF0aWVuY2U6IDEwMCxcbiAgICBwYXRpZW5jZURyYWluUGVyU2VjOiBkcmFpblJhdGUsXG4gICAgYnJlYXRoc1Rha2VuOiAwLFxuICB9O1xufVxuXG4vKipcbiAqIEdlbmVyYXRlcyA0IGRyYWdnYWJsZSBwYXN0cnkgY2x1c3RlciBjaG9pY2VzIGZvciBhIGdpdmVuIG5lZWRlZCBjb3VudCAoMS4uOSkuXG4gKiBBbHdheXMgaW5jbHVkZXMgdGhlIGV4YWN0IGNvbXBsZW1lbnQgKGBuZWVkZWRgKSwgYXQgbGVhc3Qgb25lIG92ZXJmaWxsIGRpc3RyYWN0b3JcbiAqICh3aGVuIHBvc3NpYmxlKSwgYW5kIHNtYWxsZXIvdmFyaWVkIGJ1aWxkaW5nIGJsb2NrcyBzbyBwbGF5ZXJzIGNhbiBlaXRoZXIgY29tcGxldGVcbiAqIHRoZSBib25kIGluIG9uZSBkcmFnIG9yIGNvbWJpbmUgdHdvIHNtYWxsZXIgY2x1c3RlcnMuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZUNsdXN0ZXJDaG9pY2VzKG5lZWRlZDogbnVtYmVyLCBiYXNlRmxhdm9yOiBudW1iZXIpOiBDbHVzdGVyQ2hvaWNlW10ge1xuICBjb25zdCBjb3VudHMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgY291bnRzLmFkZChuZWVkZWQpO1xuXG4gIC8vIEFkZCBhbiBvdmVyZmlsbCBkaXN0cmFjdG9yIGlmIG5lZWRlZCA8IDlcbiAgaWYgKG5lZWRlZCA8IDkpIHtcbiAgICBjb25zdCBvdmVyQ2hvaWNlcyA9IFtuZWVkZWQgKyAxLCBuZWVkZWQgKyAyXS5maWx0ZXIoKG4pID0+IG4gPD0gOSk7XG4gICAgY291bnRzLmFkZChvdmVyQ2hvaWNlc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBvdmVyQ2hvaWNlcy5sZW5ndGgpXSk7XG4gIH1cblxuICAvLyBBZGQgYSBzbWFsbGVyIGNsdXN0ZXIgaWYgbmVlZGVkID4gMSAoYWxsb3dzIHVuZGVyZmlsbCArIGNvbWJpbmUpXG4gIGlmIChuZWVkZWQgPiAxKSB7XG4gICAgY29uc3QgdW5kZXJDaG9pY2VzOiBudW1iZXJbXSA9IFtdO1xuICAgIGZvciAobGV0IGMgPSAxOyBjIDwgbmVlZGVkOyBjKyspIHVuZGVyQ2hvaWNlcy5wdXNoKGMpO1xuICAgIGNvdW50cy5hZGQodW5kZXJDaG9pY2VzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHVuZGVyQ2hvaWNlcy5sZW5ndGgpXSk7XG4gIH1cblxuICAvLyBGaWxsIHJlbWFpbmluZyBzbG90cyB1cCB0byA0IHVuaXF1ZSBjb3VudHMgaW4gMS4uOVxuICBjb25zdCBhbGxDYW5kaWRhdGVzID0gWzEsIDIsIDMsIDQsIDUsIDYsIDcsIDgsIDldO1xuICB3aGlsZSAoY291bnRzLnNpemUgPCA0KSB7XG4gICAgY29uc3QgcGljayA9IGFsbENhbmRpZGF0ZXNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogYWxsQ2FuZGlkYXRlcy5sZW5ndGgpXTtcbiAgICBjb3VudHMuYWRkKHBpY2spO1xuICB9XG5cbiAgY29uc3QgYXJyID0gQXJyYXkuZnJvbShjb3VudHMpO1xuICAvLyBTaHVmZmxlIGRldGVybWluaXN0aWNhbGx5LWZyaWVuZGx5IHdpdGggRmlzaGVyLVlhdGVzXG4gIGZvciAobGV0IGkgPSBhcnIubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgIGNvbnN0IGogPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAoaSArIDEpKTtcbiAgICBbYXJyW2ldLCBhcnJbal1dID0gW2FycltqXSwgYXJyW2ldXTtcbiAgfVxuXG4gIHJldHVybiBhcnIubWFwKChjb3VudCwgaWR4KSA9PiAoe1xuICAgIGlkOiBpZHgsXG4gICAgY291bnQsXG4gICAgZmxhdm9yOiAoYmFzZUZsYXZvciArIGlkeCArIDEpICUgNCxcbiAgICB1c2VkOiBmYWxzZSxcbiAgfSkpO1xufVxuXG4vKipcbiAqIFJldHVybnMgbG9jYWwgKGR4LCBkeSkgb2Zmc2V0cyBpbiBbLTEsIDFdIGZvciByZW5kZXJpbmcgYGNvdW50YCAoMS4uOSkgbXVmZmluc1xuICogbmVhdGx5IG9uIGEgY2lyY3VsYXIgZG9pbHkgcGxhdGUgc28ga2lkcyBjYW4gZWFzaWx5IGNvdW50IC8gc3ViaXRpemUgdGhlbS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldENsdXN0ZXJPZmZzZXRzKGNvdW50OiBudW1iZXIpOiBBcnJheTx7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+IHtcbiAgc3dpdGNoIChjb3VudCkge1xuICAgIGNhc2UgMTpcbiAgICAgIHJldHVybiBbeyB4OiAwLCB5OiAwIH1dO1xuICAgIGNhc2UgMjpcbiAgICAgIHJldHVybiBbXG4gICAgICAgIHsgeDogLTAuMzQsIHk6IDAgfSxcbiAgICAgICAgeyB4OiAwLjM0LCB5OiAwIH0sXG4gICAgICBdO1xuICAgIGNhc2UgMzpcbiAgICAgIHJldHVybiBbXG4gICAgICAgIHsgeDogMCwgeTogLTAuMzQgfSxcbiAgICAgICAgeyB4OiAtMC4zNiwgeTogMC4yOCB9LFxuICAgICAgICB7IHg6IDAuMzYsIHk6IDAuMjggfSxcbiAgICAgIF07XG4gICAgY2FzZSA0OlxuICAgICAgcmV0dXJuIFtcbiAgICAgICAgeyB4OiAtMC4zMywgeTogLTAuMzMgfSxcbiAgICAgICAgeyB4OiAwLjMzLCB5OiAtMC4zMyB9LFxuICAgICAgICB7IHg6IC0wLjMzLCB5OiAwLjMzIH0sXG4gICAgICAgIHsgeDogMC4zMywgeTogMC4zMyB9LFxuICAgICAgXTtcbiAgICBjYXNlIDU6XG4gICAgICByZXR1cm4gW1xuICAgICAgICB7IHg6IC0wLjQ0LCB5OiAtMC40IH0sXG4gICAgICAgIHsgeDogMC40NCwgeTogLTAuNCB9LFxuICAgICAgICB7IHg6IDAsIHk6IDAgfSxcbiAgICAgICAgeyB4OiAtMC40NCwgeTogMC40IH0sXG4gICAgICAgIHsgeDogMC40NCwgeTogMC40IH0sXG4gICAgICBdO1xuICAgIGNhc2UgNjpcbiAgICAgIHJldHVybiBbXG4gICAgICAgIHsgeDogLTAuNSwgeTogLTAuMzIgfSxcbiAgICAgICAgeyB4OiAwLCB5OiAtMC4zMiB9LFxuICAgICAgICB7IHg6IDAuNSwgeTogLTAuMzIgfSxcbiAgICAgICAgeyB4OiAtMC41LCB5OiAwLjMyIH0sXG4gICAgICAgIHsgeDogMCwgeTogMC4zMiB9LFxuICAgICAgICB7IHg6IDAuNSwgeTogMC4zMiB9LFxuICAgICAgXTtcbiAgICBjYXNlIDc6XG4gICAgICByZXR1cm4gW1xuICAgICAgICB7IHg6IC0wLjQ2LCB5OiAtMC40OCB9LFxuICAgICAgICB7IHg6IDAsIHk6IC0wLjQ4IH0sXG4gICAgICAgIHsgeDogMC40NiwgeTogLTAuNDggfSxcbiAgICAgICAgeyB4OiAtMC41LCB5OiAwLjA0IH0sXG4gICAgICAgIHsgeDogMCwgeTogMC4wNCB9LFxuICAgICAgICB7IHg6IDAuNSwgeTogMC4wNCB9LFxuICAgICAgICB7IHg6IDAsIHk6IDAuNTIgfSxcbiAgICAgIF07XG4gICAgY2FzZSA4OlxuICAgICAgcmV0dXJuIFtcbiAgICAgICAgeyB4OiAtMC41NiwgeTogLTAuMyB9LFxuICAgICAgICB7IHg6IC0wLjE5LCB5OiAtMC4zIH0sXG4gICAgICAgIHsgeDogMC4xOSwgeTogLTAuMyB9LFxuICAgICAgICB7IHg6IDAuNTYsIHk6IC0wLjMgfSxcbiAgICAgICAgeyB4OiAtMC41NiwgeTogMC4zIH0sXG4gICAgICAgIHsgeDogLTAuMTksIHk6IDAuMyB9LFxuICAgICAgICB7IHg6IDAuMTksIHk6IDAuMyB9LFxuICAgICAgICB7IHg6IDAuNTYsIHk6IDAuMyB9LFxuICAgICAgXTtcbiAgICBkZWZhdWx0OiAvLyA5XG4gICAgICByZXR1cm4gW1xuICAgICAgICB7IHg6IC0wLjQ4LCB5OiAtMC40OCB9LFxuICAgICAgICB7IHg6IDAsIHk6IC0wLjQ4IH0sXG4gICAgICAgIHsgeDogMC40OCwgeTogLTAuNDggfSxcbiAgICAgICAgeyB4OiAtMC40OCwgeTogMCB9LFxuICAgICAgICB7IHg6IDAsIHk6IDAgfSxcbiAgICAgICAgeyB4OiAwLjQ4LCB5OiAwIH0sXG4gICAgICAgIHsgeDogLTAuNDgsIHk6IDAuNDggfSxcbiAgICAgICAgeyB4OiAwLCB5OiAwLjQ4IH0sXG4gICAgICAgIHsgeDogMC40OCwgeTogMC40OCB9LFxuICAgICAgXTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ3Rlbl9mcmFtZV9iYWtlcnlfc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBiZXN0U2NvcmU6IDAsXG4gIGJlc3RPcmRlcnM6IDAsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmNvbnN0IG1lbW9yeUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuZnVuY3Rpb24gbG9jYWxHZXQoa2V5OiBzdHJpbmcpOiB1bmtub3duIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgICByZXR1cm4gcmF3ID8gSlNPTi5wYXJzZShyYXcpIDogbnVsbDtcbiAgfSBjYXRjaCB7XG4gICAgY29uc3QgbWVtID0gbWVtb3J5RmFsbGJhY2suZ2V0KGtleSk7XG4gICAgcmV0dXJuIG1lbSA/IEpTT04ucGFyc2UobWVtKSA6IG51bGw7XG4gIH1cbn1cblxuZnVuY3Rpb24gbG9jYWxTZXQoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gIH0gY2F0Y2gge1xuICAgIG1lbW9yeUZhbGxiYWNrLnNldChrZXksIHNlcmlhbGl6ZWQpO1xuICB9XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGxldCByYXc6IHVua25vd24gPSBudWxsO1xuICB0cnkge1xuICAgIGlmIChzdG9yYWdlKSB7XG4gICAgICByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBzdG9yYWdlLmdldChTVE9SQUdFX0tFWSwgbnVsbCksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJhdyA9IGxvY2FsR2V0KFNUT1JBR0VfS0VZKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIHJhdyA9IG51bGw7XG4gIH1cblxuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICB9XG5cbiAgY29uc3Qgb2JqID0gcmF3IGFzIFBhcnRpYWw8U2F2ZURhdGE+O1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUob2JqLmJlc3RTY29yZSkgPyBNYXRoLm1heCgwLCBOdW1iZXIob2JqLmJlc3RTY29yZSkpIDogMCxcbiAgICBiZXN0T3JkZXJzOiBOdW1iZXIuaXNGaW5pdGUob2JqLmJlc3RPcmRlcnMpID8gTWF0aC5tYXgoMCwgTnVtYmVyKG9iai5iZXN0T3JkZXJzKSkgOiAwLFxuICAgIG11dGVkOiBCb29sZWFuKG9iai5tdXRlZCksXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwZXJzaXN0U2F2ZURhdGEoZGF0YTogU2F2ZURhdGEpOiB2b2lkIHtcbiAgY29uc3QgY2xlYW46IFNhdmVEYXRhID0ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUoZGF0YS5iZXN0U2NvcmUpID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihkYXRhLmJlc3RTY29yZSkpIDogMCxcbiAgICBiZXN0T3JkZXJzOiBOdW1iZXIuaXNGaW5pdGUoZGF0YS5iZXN0T3JkZXJzKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3IoZGF0YS5iZXN0T3JkZXJzKSkgOiAwLFxuICAgIG11dGVkOiBCb29sZWFuKGRhdGEubXV0ZWQpLFxuICB9O1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgdm9pZCBzdG9yYWdlLnNldChTVE9SQUdFX0tFWSwgY2xlYW4pLmNhdGNoKCgpID0+IHtcbiAgICAgIC8vIElnbm9yZSB0cmFuc2llbnQgc3RvcmFnZSBlcnJvcnNcbiAgICB9KTtcbiAgfSBlbHNlIHtcbiAgICBsb2NhbFNldChTVE9SQUdFX0tFWSwgY2xlYW4pO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKGdldFNuYXBzaG90OiAoKSA9PiBTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShcbiAgICAgICgpID0+ICh7XG4gICAgICAgIFtTVE9SQUdFX0tFWV06IGdldFNuYXBzaG90KCksXG4gICAgICB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTAwMDAgfVxuICAgICk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1CO0FBRVosTUFBTSxZQUFOLGNBQXdCLGNBQUFDLFFBQU8sTUFBTTtBQUFBLElBQzFDLGNBQWM7QUFDWixZQUFNLEVBQUUsS0FBSyxZQUFZLENBQUM7QUFBQSxJQUM1QjtBQUFBLElBRUEsVUFBZ0I7QUFDZCxZQUFNLEVBQUUsT0FBTyxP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QUEsUUFDeEQsUUFBUTtBQUFBLFVBQ04sR0FBRyxLQUFLLE1BQU0sS0FBSyxNQUFNO0FBQUEsVUFDekIsR0FBRyxLQUFLLE1BQU0sS0FBSyxNQUFNO0FBQUEsVUFDekIsTUFBTSxLQUFLO0FBQUEsUUFDYjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxxQkFBMkI7QUFDakMsWUFBTSxXQUFXO0FBQ2pCLGFBQU8sT0FBTztBQUFBLFFBQ1osSUFBSSxRQUEyQjtBQUM3QixpQkFBTyxTQUFTLGlCQUFpQjtBQUFBLFFBQ25DO0FBQUEsUUFDQSxJQUFJLFNBQXVCO0FBQ3pCLGdCQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsS0FBSyxLQUFLLFVBQVUsSUFBSSxDQUFDO0FBQ25ELGdCQUFNLEtBQUssVUFBVTtBQUNyQixtQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIscUJBQVMsZUFBZSxFQUFFO0FBQUEsVUFDNUI7QUFBQSxRQUNGO0FBQUEsUUFDQSxRQUFjO0FBQ1osbUJBQVMsV0FBVztBQUFBLFFBQ3RCO0FBQUEsUUFDQSxTQUFlO0FBQ2IsbUJBQVMsV0FBVztBQUFBLFFBQ3RCO0FBQUEsUUFDQSxZQUFrQjtBQUNoQixtQkFBUyxVQUFVO0FBQUEsUUFDckI7QUFBQSxRQUNBLGtCQUFrQixPQUFxQjtBQUNyQyxtQkFBUyxvQkFBb0IsS0FBSztBQUFBLFFBQ3BDO0FBQUEsUUFDQSxvQkFBMEI7QUFDeEIsbUJBQVMsa0JBQWtCO0FBQUEsUUFDN0I7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBRi9xREEsTUFBTSxTQUF1QztBQUFBLElBQzNDLE1BQU0sZUFBQUMsUUFBTztBQUFBLElBQ2IsUUFBUTtBQUFBLElBQ1IsT0FBTyxPQUFPO0FBQUEsSUFDZCxRQUFRLE9BQU87QUFBQSxJQUNmLGlCQUFpQjtBQUFBLElBQ2pCLE9BQU87QUFBQSxNQUNMLE1BQU0sZUFBQUEsUUFBTyxNQUFNO0FBQUEsTUFDbkIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxJQUMzQjtBQUFBLElBQ0EsUUFBUTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsY0FBYztBQUFBLElBQ2hCO0FBQUEsSUFDQSxPQUFPLENBQUMsV0FBVyxXQUFXO0FBQUEsRUFDaEM7QUFFQSxNQUFNLE9BQU8sSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUduQyxPQUFLLE9BQU8sS0FBSyxTQUFTLE1BQU07QUFDOUIsVUFBTSxTQUFTLEtBQUs7QUFDcEIsUUFBSSxRQUFRO0FBQ1YsYUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxVQUFFLGVBQWU7QUFBQSxNQUNuQixDQUFDO0FBQUEsSUFDSDtBQUFBLEVBQ0YsQ0FBQzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
