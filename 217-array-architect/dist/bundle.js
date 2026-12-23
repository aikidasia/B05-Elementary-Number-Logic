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

  // ../tmp/pf-build-phaser-shim-kP28i0/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-kP28i0/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var STORAGE_KEY = "array_architect_progress_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_PROGRESS = {
    schemaVersion: 1,
    completed: {},
    totalScore: 0,
    muted: false
  };
  var cachedProgress = structuredClone(DEFAULT_PROGRESS);
  function sanitizeProgress(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_PROGRESS);
    }
    const obj = raw;
    const completed = {};
    if (obj.completed && typeof obj.completed === "object") {
      for (const [k, v] of Object.entries(obj.completed)) {
        const id = Number(k);
        if (!Number.isFinite(id) || !v || typeof v !== "object") continue;
        const entry = v;
        completed[id] = {
          stars: Number.isFinite(entry.stars) ? Math.max(1, Math.min(3, Number(entry.stars))) : 1,
          bestScore: Number.isFinite(entry.bestScore) ? Math.max(0, Number(entry.bestScore)) : 0,
          bestTimeSec: Number.isFinite(entry.bestTimeSec) ? Math.max(0, Number(entry.bestTimeSec)) : 0
        };
      }
    }
    return {
      schemaVersion: 1,
      completed,
      totalScore: Number.isFinite(obj.totalScore) ? Math.max(0, Number(obj.totalScore)) : 0,
      muted: Boolean(obj.muted)
    };
  }
  function getProgress() {
    return cachedProgress;
  }
  async function hydrateProgress() {
    try {
      const storage = window.pillowfort?.storage;
      if (storage) {
        const raw = await Promise.race([
          storage.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 800))
        ]);
        cachedProgress = sanitizeProgress(raw);
        return cachedProgress;
      }
      try {
        const text = window.localStorage?.getItem(STORAGE_KEY);
        if (text) {
          cachedProgress = sanitizeProgress(JSON.parse(text));
          return cachedProgress;
        }
      } catch {
        const mem = memoryFallback.get(STORAGE_KEY);
        if (mem) {
          cachedProgress = sanitizeProgress(mem);
        }
      }
    } catch {
    }
    return cachedProgress;
  }
  function saveProgress(next) {
    cachedProgress = sanitizeProgress(next);
    const storage = window.pillowfort?.storage;
    if (storage) {
      storage.set(STORAGE_KEY, cachedProgress).catch(() => {
      });
      return;
    }
    memoryFallback.set(STORAGE_KEY, structuredClone(cachedProgress));
    try {
      window.localStorage?.setItem(STORAGE_KEY, JSON.stringify(cachedProgress));
    } catch {
    }
  }
  function recordLevelCompletion(levelId, stars, score, timeSec) {
    const prev = cachedProgress.completed[levelId];
    const nextCompleted = {
      ...cachedProgress.completed,
      [levelId]: {
        stars: Math.max(prev?.stars ?? 0, stars),
        bestScore: Math.max(prev?.bestScore ?? 0, score),
        bestTimeSec: prev ? Math.min(prev.bestTimeSec, timeSec) : timeSec
      }
    };
    let totalScore = 0;
    for (const item of Object.values(nextCompleted)) {
      totalScore += item.bestScore;
    }
    const updated = {
      ...cachedProgress,
      completed: nextCompleted,
      totalScore
    };
    saveProgress(updated);
    return updated;
  }
  function registerAutoSave() {
    const storage = window.pillowfort?.storage;
    if (!storage?.onAutoSave) {
      return () => {
      };
    }
    return storage.onAutoSave(() => ({ [STORAGE_KEY]: cachedProgress }), {
      intervalMs: 12e3
    });
  }

  // src/audio.ts
  var AudioManager = class {
    bgm = null;
    unlocked = false;
    muted = false;
    initFromProgress() {
      this.muted = getProgress().muted;
    }
    isMuted() {
      return this.muted;
    }
    unlockAndStartBgm(scene) {
      this.unlocked = true;
      const soundMgr = scene.sound;
      if (soundMgr?.context && soundMgr.context.state === "suspended") {
        soundMgr.context.resume().catch(() => {
        });
      }
      if (!this.bgm && scene.cache.audio.exists("garden_theme")) {
        this.bgm = scene.sound.add("garden_theme", {
          loop: true,
          volume: this.muted ? 0 : 0.28
        });
      }
      if (this.bgm && !this.bgm.isPlaying && !this.muted) {
        try {
          this.bgm.play();
        } catch {
        }
      }
    }
    toggleMute(scene) {
      this.muted = !this.muted;
      const prog = getProgress();
      saveProgress({ ...prog, muted: this.muted });
      if (this.bgm) {
        if (this.muted) {
          this.bgm.pause();
        } else if (this.unlocked) {
          if (this.bgm.isPaused) {
            this.bgm.resume();
          } else {
            this.bgm.play();
          }
          this.bgm.setVolume?.(0.28);
        }
      } else if (!this.muted && this.unlocked) {
        this.unlockAndStartBgm(scene);
      }
      return this.muted;
    }
    playSfx(scene, key, volume = 0.65, detune = 0) {
      if (this.muted || !this.unlocked) return;
      if (!scene.cache.audio.exists(key)) return;
      try {
        scene.sound.play(key, { volume, detune });
      } catch {
      }
    }
  };
  var audioManager = new AudioManager();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    _booted = false;
    constructor() {
      super("BootScene");
    }
    init() {
      this._booted = false;
    }
    preload() {
      const { width, height } = this.scale;
      const bg = this.add.rectangle(width / 2, height / 2, width, height, 1781278);
      const barBg = this.add.rectangle(width / 2, height / 2 + 24, Math.min(320, width * 0.7), 16, 2968113).setStrokeStyle(2, 13940854);
      const barFill = this.add.rectangle(barBg.x - barBg.width / 2 + 4, barBg.y, 0, 8, 15906864).setOrigin(0, 0.5);
      const label = this.add.text(width / 2, height / 2 - 12, "Preparing the Royal Garden...", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "18px",
        color: "#f5ecd7"
      }).setOrigin(0.5);
      this.load.on("progress", (val) => {
        barFill.width = Math.max(4, (barBg.width - 8) * val);
      });
      this.load.on("complete", () => {
        bg.destroy();
        barBg.destroy();
        barFill.destroy();
        label.destroy();
      });
      this.load.image("title_garden", "assets/backgrounds/title_garden.png");
      this.load.image("estate_map", "assets/backgrounds/estate_map.png");
      this.load.image("courtyard_stone", "assets/backgrounds/courtyard_stone.png");
      this.load.image("gardener", "assets/sprites/gardener.png");
      this.load.image("soil_tile", "assets/sprites/soil_tile.png");
      this.load.spritesheet("fountain_states", "assets/sprites/fountain_states_2x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("flowers_sheet", "assets/sprites/flowers_sheet_4x2.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("obstacles_sheet", "assets/sprites/obstacles_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("wildlife_sheet", "assets/sprites/wildlife_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.audio("garden_theme", "assets/audio/garden_theme.mp3");
      this.load.audio("trowel_tick", "assets/audio/trowel_tick.wav");
      this.load.audio("bloom_pop", "assets/audio/bloom_pop.wav");
      this.load.audio("rotate_whoosh", "assets/audio/rotate_whoosh.wav");
      this.load.audio("uproot", "assets/audio/uproot.wav");
      this.load.audio("error_thud", "assets/audio/error_thud.wav");
      this.load.audio("fountain_rush", "assets/audio/fountain_rush.wav");
      this.load.audio("ui_click", "assets/audio/ui_click.wav");
    }
    create() {
      if (this._booted) return;
      this._booted = true;
      if (!this.textures.exists("petal_dot")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16777215, 1);
        g.fillCircle(8, 8, 7);
        g.generateTexture("petal_dot", 16, 16);
        g.destroy();
      }
      const fontsReady = typeof document !== "undefined" && document.fonts?.load ? Promise.race([
        Promise.all([
          document.fonts.load("700 28px Silkscreen"),
          document.fonts.load("400 16px VarelaRound"),
          document.fonts.ready
        ]),
        new Promise((r) => setTimeout(r, 900))
      ]) : Promise.resolve();
      Promise.all([hydrateProgress(), fontsReady]).finally(() => {
        audioManager.initFromProgress();
        registerAutoSave();
        if (this.scene.isActive("BootScene")) {
          this.scene.start("TitleScene");
        }
      });
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var COURTYARD_LEVELS = [
    {
      id: 1,
      name: "Sunlit Terrace",
      subtitle: "Rectangular Arrays",
      parSeconds: 45,
      mapX: 0.19,
      mapY: 0.27,
      externalFountain: true,
      grid: [
        "......",
        "......",
        "......",
        "......"
      ],
      packets: [
        { id: "p1", seeds: 12, flower: 0, hint: "3 \xD7 4" },
        { id: "p2", seeds: 12, flower: 1, hint: "3 \xD7 4" }
      ],
      tip: "Drag a rectangle of rows \xD7 columns to match the seed packet!"
    },
    {
      id: 2,
      name: "The Narrow Walk",
      subtitle: "Flip 90\xB0 to Fit",
      parSeconds: 55,
      mapX: 0.48,
      mapY: 0.25,
      grid: [
        "..H....",
        "..H....",
        "..H....",
        "..H....",
        "..F...."
      ],
      packets: [
        { id: "p1", seeds: 10, flower: 2, hint: "5 \xD7 2" },
        { id: "p2", seeds: 12, flower: 4, hint: "3 \xD7 4" },
        { id: "p3", seeds: 8, flower: 5, hint: "2 \xD7 4" }
      ],
      tip: "Narrow hedge alley! Press R or Space to rotate 2 \xD7 5 into 5 \xD7 2."
    },
    {
      id: 3,
      name: "Twin Pillars",
      subtitle: "3 \xD7 6 = 6 \xD7 3",
      parSeconds: 65,
      mapX: 0.35,
      mapY: 0.56,
      grid: [
        ".........",
        ".........",
        ".........",
        "PFP......",
        "PUP......",
        "PUP......"
      ],
      packets: [
        { id: "p1", seeds: 18, flower: 0, hint: "3 \xD7 6" },
        { id: "p2", seeds: 18, flower: 3, hint: "6 \xD7 3" },
        { id: "p3", seeds: 9, flower: 1, hint: "3 \xD7 3" }
      ],
      tip: "Both 3 \xD7 6 and 6 \xD7 3 hold 18 seeds! Rotate to fit the right wing."
    },
    {
      id: 4,
      name: "Boxwood Maze",
      subtitle: "2 \xD7 6 & 6 \xD7 2",
      parSeconds: 75,
      mapX: 0.16,
      mapY: 0.74,
      grid: [
        ".....H..",
        ".....H..",
        ".....H..",
        "HHFHHH..",
        "........",
        "........"
      ],
      packets: [
        { id: "p1", seeds: 15, flower: 2, hint: "3 \xD7 5" },
        { id: "p2", seeds: 12, flower: 4 },
        { id: "p3", seeds: 12, flower: 1 }
      ],
      tip: "Notice how 2 \xD7 6 and 6 \xD7 2 tile the bottom and right corridors!"
    },
    {
      id: 5,
      name: "Rosewood Cloister",
      subtitle: "Four-Bed Courtyard",
      parSeconds: 85,
      mapX: 0.49,
      mapY: 0.79,
      grid: [
        "....H....",
        "....H....",
        "....H....",
        "....F....",
        "HHHHP....",
        ".........",
        "........."
      ],
      packets: [
        { id: "p1", seeds: 16, flower: 0 },
        { id: "p2", seeds: 20, flower: 3 },
        { id: "p3", seeds: 12, flower: 5 },
        { id: "p4", seeds: 6, flower: 1 }
      ],
      tip: "Fill every corner with zero unplanted gaps to wake the fountain."
    },
    {
      id: 6,
      name: "Sundial Court",
      subtitle: "Commutative Wings",
      parSeconds: 95,
      mapX: 0.84,
      mapY: 0.76,
      grid: [
        ".....P...",
        ".....P...",
        ".....P...",
        "HHFHHP...",
        ".....P...",
        ".....U...",
        ".....U..."
      ],
      packets: [
        { id: "p1", seeds: 15, flower: 4 },
        { id: "p2", seeds: 21, flower: 2 },
        { id: "p3", seeds: 9, flower: 1 },
        { id: "p4", seeds: 6, flower: 3 }
      ],
      tip: "Count the tall right garden (7 \xD7 3 = 21) and split the lower plot!"
    },
    {
      id: 7,
      name: "Grand Conservatory",
      subtitle: "Master Architect",
      parSeconds: 115,
      mapX: 0.8,
      mapY: 0.29,
      grid: [
        "......H...",
        "......H...",
        "......H...",
        "......H...",
        "PPFPPPH...",
        "......H...",
        "..........",
        ".........."
      ],
      packets: [
        { id: "p1", seeds: 24, flower: 0 },
        { id: "p2", seeds: 18, flower: 3 },
        { id: "p3", seeds: 12, flower: 1 },
        { id: "p4", seeds: 8, flower: 2 },
        { id: "p5", seeds: 6, flower: 5 }
      ],
      tip: "Five royal seed packets! Use 4\xD76, 6\xD73, 2\xD76, 2\xD74, and 1\xD76."
    }
  ];
  function countSoilTiles(level) {
    let count = 0;
    for (const row of level.grid) {
      for (const ch of row) {
        if (ch === ".") count++;
      }
    }
    return count;
  }
  function getLevelById(id) {
    return COURTYARD_LEVELS.find((l) => l.id === id) ?? COURTYARD_LEVELS[0];
  }
  function getFactorPairs(product) {
    const pairs = [];
    for (let r = 1; r <= product; r++) {
      if (product % r === 0) {
        pairs.push([r, product / r]);
      }
    }
    return pairs;
  }

  // src/stateBridge.ts
  var gameState = {
    screen: "title",
    score: 0,
    lives: 3,
    levelId: 1,
    levelName: "Sunlit Terrace",
    placedBeds: 0,
    totalPackets: 2,
    filledTiles: 0,
    totalSoilTiles: 24,
    fountainActive: false,
    selectedPacketId: null,
    lastEquation: "",
    player: { x: 0, y: 0 }
  };
  function syncGameState(partial) {
    Object.assign(gameState, partial);
  }

  // src/scenes/TitleScene.ts
  var TitleScene = class extends import_phaser2.default.Scene {
    _starting = false;
    bg;
    vignette;
    uiContainer;
    visitors = [];
    elapsed = 0;
    constructor() {
      super("TitleScene");
    }
    init() {
      this._starting = false;
      this.visitors = [];
      this.elapsed = 0;
    }
    create() {
      syncGameState({
        screen: "title",
        score: getProgress().totalScore,
        levelId: 1,
        levelName: COURTYARD_LEVELS[0].name,
        placedBeds: 0,
        totalPackets: COURTYARD_LEVELS[0].packets.length,
        filledTiles: 0,
        totalSoilTiles: 24,
        fountainActive: false,
        selectedPacketId: null,
        lastEquation: ""
      });
      this.bg = this.add.image(0, 0, "title_garden").setOrigin(0.5);
      this.vignette = this.add.rectangle(0, 0, 10, 10, 1056788, 0.34).setOrigin(0.5);
      const specs = [
        { frame: 0, rx: 0.22, ry: 0.32, ax: 48, ay: 22, speed: 1.3 },
        { frame: 0, rx: 0.78, ry: 0.28, ax: 55, ay: 26, speed: 1.15 },
        { frame: 1, rx: 0.72, ry: 0.72, ax: 62, ay: 24, speed: 0.95 },
        { frame: 0, rx: 0.28, ry: 0.74, ax: 44, ay: 18, speed: 1.45 }
      ];
      for (let i = 0; i < specs.length; i++) {
        const s = specs[i];
        const sp = this.add.sprite(0, 0, "wildlife_sheet", s.frame).setScale(0.18).setDepth(3);
        this.visitors.push({
          sprite: sp,
          baseX: s.rx,
          baseY: s.ry,
          ampX: s.ax,
          ampY: s.ay,
          speed: s.speed,
          phase: i * 1.7
        });
      }
      this.uiContainer = this.add.container(0, 0).setDepth(10);
      this.buildTitleUI();
      this.layout(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      const onKey = (ev) => {
        if (ev.code === "Enter" || ev.code === "Space") {
          this.startNextCourtyard();
        }
      };
      this.input.keyboard?.on("keydown", onKey);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
        this.input.keyboard?.off("keydown", onKey);
      });
    }
    buildTitleUI() {
      this.uiContainer.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = w < 640 || h < 460;
      const panelW = Math.min(compact ? w - 32 : 560, w - 28);
      const panelH = compact ? 250 : 300;
      const shadow = this.add.graphics();
      shadow.fillStyle(792591, 0.55);
      shadow.fillRoundedRect(-panelW / 2 + 6, -panelH / 2 + 8, panelW, panelH, 20);
      this.uiContainer.add(shadow);
      const frame = this.add.graphics();
      frame.fillStyle(2177575, 0.92);
      frame.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 20);
      frame.lineStyle(4, 14268524, 1);
      frame.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 20);
      frame.lineStyle(1.5, 9287814, 0.65);
      frame.strokeRoundedRect(-panelW / 2 + 8, -panelH / 2 + 8, panelW - 16, panelH - 16, 14);
      this.uiContainer.add(frame);
      const emblem = this.add.image(0, -panelH / 2 + (compact ? 42 : 52), "gardener").setScale(compact ? 0.22 : 0.27);
      this.uiContainer.add(emblem);
      const titleText = this.add.text(0, compact ? -32 : -36, "ARRAY ARCHITECT", {
        fontFamily: "Silkscreen, monospace",
        fontSize: compact ? "26px" : "38px",
        color: "#fdf6e3",
        stroke: "#142618",
        strokeThickness: 6,
        align: "center"
      }).setOrigin(0.5);
      this.uiContainer.add(titleText);
      const subtitle = this.add.text(0, compact ? 4 : 10, "Royal Botanical Garden  \u2022  Rows \xD7 Columns", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "14px" : "17px",
        color: "#e5d4a1",
        align: "center"
      }).setOrigin(0.5);
      this.uiContainer.add(subtitle);
      const playBtnY = compact ? 54 : 68;
      const playBtnW = compact ? 200 : 230;
      const playBtnH = compact ? 48 : 54;
      const playBtn = this.createDiegeticButton(0, playBtnY, playBtnW, playBtnH, "PLAY GARDEN", 3902540, 15911275, () => {
        this.startNextCourtyard();
      });
      this.uiContainer.add(playBtn);
      const mapBtnY = compact ? 102 : 124;
      const mapBtnW = compact ? 170 : 190;
      const mapBtnH = 38;
      const mapBtn = this.createDiegeticButton(0, mapBtnY, mapBtnW, mapBtnH, "ESTATE MAP", 2969144, 12113074, () => {
        this.openEstateMap();
      }, compact ? "14px" : "15px");
      this.uiContainer.add(mapBtn);
    }
    createDiegeticButton(x, y, w, h, label, fillColor, borderColor, onClick, fontSize = "18px") {
      const c = this.add.container(x, y);
      const bg = this.add.graphics();
      const draw = (hovered) => {
        bg.clear();
        bg.fillStyle(726541, 0.45);
        bg.fillRoundedRect(-w / 2, -h / 2 + 4, w, h, 12);
        bg.fillStyle(hovered ? import_phaser2.default.Display.Color.IntegerToColor(fillColor).brighten(16).color : fillColor, 1);
        bg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
        bg.lineStyle(2.5, borderColor, 1);
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
      };
      draw(false);
      const txt = this.add.text(0, 0, label, {
        fontFamily: "Silkscreen, monospace",
        fontSize,
        color: "#fffdf5",
        stroke: "#15291a",
        strokeThickness: 3
      }).setOrigin(0.5);
      const hit = this.add.rectangle(0, 0, w, h, 0, 0).setInteractive({ useHandCursor: true });
      hit.on("pointerover", () => {
        draw(true);
        c.setScale(1.03);
      });
      hit.on("pointerout", () => {
        draw(false);
        c.setScale(1);
      });
      hit.on("pointerdown", () => {
        c.setScale(0.97);
        onClick();
      });
      c.add([bg, txt, hit]);
      return c;
    }
    startNextCourtyard() {
      if (this._starting) return;
      this._starting = true;
      audioManager.unlockAndStartBgm(this);
      audioManager.playSfx(this, "ui_click", 0.65);
      const prog = getProgress();
      const nextLevel = COURTYARD_LEVELS.find((l) => !prog.completed[l.id]) ?? COURTYARD_LEVELS[0];
      this.scene.start("CourtyardScene", { levelId: nextLevel.id });
    }
    openEstateMap() {
      if (this._starting) return;
      this._starting = true;
      audioManager.unlockAndStartBgm(this);
      audioManager.playSfx(this, "ui_click", 0.65);
      this.scene.start("EstateMapScene");
    }
    handleResize(gameSize) {
      if (!this.scene.isActive("TitleScene")) return;
      this.buildTitleUI();
      this.layout(gameSize.width, gameSize.height);
    }
    layout(w, h) {
      const scale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(scale);
      this.vignette.setPosition(w / 2, h / 2).setSize(w, h);
      this.uiContainer.setPosition(w / 2, h / 2);
    }
    update(_time, delta) {
      this.elapsed += delta / 1e3;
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
  };

  // src/scenes/EstateMapScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var EstateMapScene = class extends import_phaser3.default.Scene {
    _launching = false;
    bg;
    pathGfx;
    nodesContainer;
    hudContainer;
    constructor() {
      super("EstateMapScene");
    }
    init() {
      this._launching = false;
    }
    create() {
      const prog = getProgress();
      syncGameState({
        screen: "map",
        score: prog.totalScore,
        fountainActive: false,
        lastEquation: ""
      });
      this.bg = this.add.image(0, 0, "estate_map").setOrigin(0.5);
      this.pathGfx = this.add.graphics().setDepth(2);
      this.nodesContainer = this.add.container(0, 0).setDepth(5);
      this.hudContainer = this.add.container(0, 0).setDepth(10);
      this.layout(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
      });
    }
    handleResize(gameSize) {
      if (!this.scene.isActive("EstateMapScene")) return;
      this.layout(gameSize.width, gameSize.height);
    }
    layout(w, h) {
      const compact = w < 700 || h < 460;
      const mapScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(mapScale);
      const marginX = compact ? 54 : 76;
      const topSafe = compact ? 64 : 80;
      const bottomSafe = compact ? 42 : 52;
      const usableW = Math.max(240, w - marginX * 2);
      const usableH = Math.max(180, h - topSafe - bottomSafe);
      const nodePositions = COURTYARD_LEVELS.map((lvl) => ({
        lvl,
        x: marginX + lvl.mapX * usableW,
        y: topSafe + lvl.mapY * usableH
      }));
      this.pathGfx.clear();
      const prog = getProgress();
      for (let i = 0; i < nodePositions.length - 1; i++) {
        const a = nodePositions[i];
        const b = nodePositions[i + 1];
        const lit = Boolean(prog.completed[a.lvl.id]);
        this.pathGfx.lineStyle(compact ? 3 : 4, lit ? 16109678 : 2505512, lit ? 0.9 : 0.65);
        const steps = 14;
        for (let s = 0; s < steps; s += 2) {
          const t0 = s / steps;
          const t1 = Math.min(1, (s + 1) / steps);
          this.pathGfx.beginPath();
          this.pathGfx.moveTo(import_phaser3.default.Math.Linear(a.x, b.x, t0), import_phaser3.default.Math.Linear(a.y, b.y, t0));
          this.pathGfx.lineTo(import_phaser3.default.Math.Linear(a.x, b.x, t1), import_phaser3.default.Math.Linear(a.y, b.y, t1));
          this.pathGfx.strokePath();
        }
      }
      this.nodesContainer.removeAll(true);
      const nextUnfinished = COURTYARD_LEVELS.find((l) => !prog.completed[l.id])?.id ?? 1;
      for (const { lvl, x, y } of nodePositions) {
        const done = prog.completed[lvl.id];
        const isNext = lvl.id === nextUnfinished;
        const node = this.add.container(x, y);
        const radius = compact ? 24 : 30;
        const ring = this.add.graphics();
        ring.fillStyle(1056788, 0.55);
        ring.fillCircle(0, 4, radius + 3);
        ring.fillStyle(done ? 2846276 : isNext ? 3894844 : 2504747, 0.96);
        ring.fillCircle(0, 0, radius);
        ring.lineStyle(3, done ? 16108380 : isNext ? 10741381 : 13087365, 1);
        ring.strokeCircle(0, 0, radius);
        node.add(ring);
        const fIcon = this.add.sprite(0, 0, "fountain_states", done ? 1 : 0).setScale(radius * 1.48 / 256);
        node.add(fIcon);
        const numBg = this.add.circle(radius * 0.72, -radius * 0.72, compact ? 10 : 12, 1847072).setStrokeStyle(2, 15255930);
        const numTxt = this.add.text(radius * 0.72, -radius * 0.72, String(lvl.id), {
          fontFamily: "Silkscreen, monospace",
          fontSize: compact ? "10px" : "12px",
          color: "#fff9e6"
        }).setOrigin(0.5);
        node.add([numBg, numTxt]);
        const plaqueW = compact ? 116 : 148;
        const plaqueH = done ? compact ? 34 : 40 : compact ? 24 : 28;
        const plaqueY = radius + plaqueH / 2 + 5;
        const plaque = this.add.graphics();
        plaque.fillStyle(1781793, 0.92);
        plaque.fillRoundedRect(-plaqueW / 2, plaqueY - plaqueH / 2, plaqueW, plaqueH, 8);
        plaque.lineStyle(1.5, done ? 15911275 : 11124646, 0.9);
        plaque.strokeRoundedRect(-plaqueW / 2, plaqueY - plaqueH / 2, plaqueW, plaqueH, 8);
        node.add(plaque);
        const nameTxt = this.add.text(0, done ? plaqueY - 7 : plaqueY, lvl.name, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "11px" : "13px",
          color: "#faf4e1",
          align: "center"
        }).setOrigin(0.5);
        node.add(nameTxt);
        if (done) {
          const starStr = "\u2605".repeat(done.stars) + "\u2606".repeat(3 - done.stars);
          const starsTxt = this.add.text(0, plaqueY + 9, starStr, {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: compact ? "12px" : "14px",
            color: "#f5cb5c"
          }).setOrigin(0.5);
          node.add(starsTxt);
        }
        if (isNext) {
          this.tweens.add({
            targets: node,
            scale: 1.06,
            duration: 850,
            yoyo: true,
            repeat: -1,
            ease: "Sine.easeInOut"
          });
        }
        const hit = this.add.rectangle(0, 12, Math.max(plaqueW, radius * 2.2), radius * 2 + plaqueH + 14, 0, 0).setInteractive({ useHandCursor: true });
        hit.on("pointerover", () => node.setScale(1.08));
        hit.on("pointerout", () => node.setScale(1));
        hit.on("pointerdown", () => {
          if (this._launching) return;
          this._launching = true;
          audioManager.unlockAndStartBgm(this);
          audioManager.playSfx(this, "ui_click", 0.65);
          this.scene.start("CourtyardScene", { levelId: lvl.id });
        });
        node.add(hit);
        this.nodesContainer.add(node);
      }
      this.hudContainer.removeAll(true);
      const completedCount = Object.keys(prog.completed).length;
      const barH = compact ? 48 : 56;
      const barBg = this.add.rectangle(w / 2, barH / 2, w, barH, 1452315, 0.9);
      const barLine = this.add.rectangle(w / 2, barH, w, 2, 14268524, 0.85);
      this.hudContainer.add([barBg, barLine]);
      const titleX = w / 2;
      const header = this.add.text(titleX, barH / 2, "ROYAL ESTATE MAP", {
        fontFamily: "Silkscreen, monospace",
        fontSize: compact ? "15px" : "22px",
        color: "#fdf6e3",
        stroke: "#0f1e12",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.hudContainer.add(header);
      const backX = compact ? 76 : 64;
      const backBtn = this.makeMiniButton(backX, barH / 2, compact ? 74 : 88, 34, "TITLE", () => {
        audioManager.playSfx(this, "ui_click");
        this.scene.start("TitleScene");
      });
      this.hudContainer.add(backBtn);
      const litTxt = this.add.text(
        w - (compact ? 16 : 24),
        barH / 2,
        `Fountains: ${completedCount}/${COURTYARD_LEVELS.length}`,
        {
          fontFamily: "Silkscreen, monospace",
          fontSize: compact ? "11px" : "14px",
          color: "#f5cb5c"
        }
      ).setOrigin(1, 0.5);
      this.hudContainer.add(litTxt);
    }
    makeMiniButton(x, y, w, h, label, onClick) {
      const c = this.add.container(x, y);
      const g = this.add.graphics();
      g.fillStyle(2903862, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      g.lineStyle(2, 14268524, 0.95);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
      const t = this.add.text(0, 0, label, {
        fontFamily: "Silkscreen, monospace",
        fontSize: "12px",
        color: "#fff9e6"
      }).setOrigin(0.5);
      const hit = this.add.rectangle(0, 0, Math.max(w, 44), Math.max(h, 44), 0, 0).setInteractive({ useHandCursor: true });
      hit.on("pointerdown", onClick);
      c.add([g, t, hit]);
      return c;
    }
  };

  // src/scenes/CourtyardScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/types.ts
  var FLOWER_STYLES = [
    { kind: 0, name: "Red Roses", frame: 0, hex: "#e04856", color: 14698582, darkColor: 9380400 },
    { kind: 1, name: "Sunflowers", frame: 1, hex: "#f2b830", color: 15906864, darkColor: 10054160 },
    { kind: 2, name: "Royal Irises", frame: 2, hex: "#9461e0", color: 9724384, darkColor: 5385868 },
    { kind: 3, name: "Hydrangeas", frame: 4, hex: "#48a4e8", color: 4760808, darkColor: 2121103 },
    { kind: 4, name: "Coral Tulips", frame: 5, hex: "#f27474", color: 15889524, darkColor: 10238265 },
    { kind: 5, name: "White Jasmine", frame: 6, hex: "#f5f0dc", color: 16117980, darkColor: 10392952 }
  ];

  // src/scenes/CourtyardScene.ts
  var CourtyardScene = class extends import_phaser4.default.Scene {
    level;
    gridRows = 0;
    gridCols = 0;
    totalSoilTiles = 0;
    tileSize = 48;
    gridOriginX = 0;
    gridOriginY = 0;
    placedBeds = [];
    selectedPacketId = null;
    preferVertical = false;
    rotationsUsed = 0;
    elapsedSec = 0;
    solved = false;
    fountainActive = false;
    lastEquation = "";
    // Dragging state
    isDragging = false;
    dragStartBed = null;
    dragSel = null;
    lastTickCellKey = "";
    // Display objects
    bgTile;
    boardContainer;
    flowersContainer;
    dragGfx;
    dragPill;
    dragPillBg;
    dragPillTxt;
    gardener;
    fountainSprite;
    fountainWorldPos = { x: 0, y: 0 };
    topHud;
    trayHud;
    toastContainer;
    toastBg;
    toastTxt;
    toastTimer = 0;
    commuteBadge;
    commuteBg;
    commuteTxt;
    commuteTimer = 0;
    victoryContainer = null;
    wildlife = [];
    timerTextRef = null;
    soilTextRef = null;
    gardenerTarget = { x: 0, y: 0 };
    flowerSpritesByBed = /* @__PURE__ */ new Map();
    constructor() {
      super("CourtyardScene");
    }
    init(data) {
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
      this.lastEquation = "";
      this.isDragging = false;
      this.dragStartBed = null;
      this.dragSel = null;
      this.lastTickCellKey = "";
      this.toastTimer = 0;
      this.commuteTimer = 0;
      this.victoryContainer = null;
      this.wildlife = [];
      this.timerTextRef = null;
      this.soilTextRef = null;
      this.flowerSpritesByBed.clear();
    }
    create() {
      const { width, height } = this.scale;
      this.bgTile = this.add.tileSprite(width / 2, height / 2, width, height, "courtyard_stone").setTileScale(0.35, 0.35).setDepth(0);
      this.boardContainer = this.add.container(0, 0).setDepth(2);
      this.flowersContainer = this.add.container(0, 0).setDepth(5);
      this.dragGfx = this.add.graphics().setDepth(12);
      this.gardener = this.add.image(0, 0, "gardener").setDepth(11);
      this.dragPill = this.add.container(0, 0).setDepth(16).setVisible(false);
      this.dragPillBg = this.add.graphics();
      this.dragPillTxt = this.add.text(0, 0, "", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "15px",
        color: "#fffef5",
        stroke: "#112114",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.dragPill.add([this.dragPillBg, this.dragPillTxt]);
      this.commuteBadge = this.add.container(0, 0).setDepth(22).setVisible(false);
      this.commuteBg = this.add.graphics();
      this.commuteTxt = this.add.text(0, 0, "", {
        fontFamily: "Silkscreen, monospace",
        fontSize: "15px",
        color: "#fff8d6",
        stroke: "#332208",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.commuteBadge.add([this.commuteBg, this.commuteTxt]);
      this.toastContainer = this.add.container(0, 0).setDepth(21).setVisible(false);
      this.toastBg = this.add.graphics();
      this.toastTxt = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#fff9e6",
        align: "center"
      }).setOrigin(0.5);
      this.toastContainer.add([this.toastBg, this.toastTxt]);
      this.topHud = this.add.container(0, 0).setDepth(18);
      this.trayHud = this.add.container(0, 0).setDepth(18);
      this.input.mouse?.disableContextMenu();
      this.input.on("pointerdown", this.onPointerDown, this);
      this.input.on("pointermove", this.onPointerMove, this);
      this.input.on("pointerup", this.onPointerUp, this);
      const onKeyDown = (ev) => {
        if (this.solved) {
          if (ev.code === "Enter" || ev.code === "Space") {
            this.goToNextLevel();
          }
          return;
        }
        if (ev.code === "KeyR" || ev.code === "Space") {
          ev.preventDefault();
          this.handleRotateAction();
        } else if (ev.code === "KeyZ") {
          this.undoLastBed();
        } else if (ev.code === "Escape") {
          this.scene.start("EstateMapScene");
        } else if (ev.key >= "1" && ev.key <= "6") {
          const idx = Number(ev.key) - 1;
          const pkt = this.level.packets[idx];
          if (pkt && !this.isPacketPlaced(pkt.id)) {
            this.selectedPacketId = pkt.id;
            audioManager.playSfx(this, "ui_click", 0.5);
            this.rebuildTrayHud();
            this.syncState();
          }
        }
      };
      this.input.keyboard?.on("keydown", onKeyDown);
      this.layout(width, height);
      this.scale.on("resize", this.handleResize, this);
      this.showToast(this.level.tip, 4.8);
      this.syncState();
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
        this.input.off("pointerdown", this.onPointerDown, this);
        this.input.off("pointermove", this.onPointerMove, this);
        this.input.off("pointerup", this.onPointerUp, this);
        this.input.keyboard?.off("keydown", onKeyDown);
      });
    }
    handleResize(gameSize) {
      if (!this.scene.isActive("CourtyardScene")) return;
      this.layout(gameSize.width, gameSize.height);
    }
    layout(w, h) {
      const compact = w < 720 || h < 480;
      const topBarH = compact ? 46 : 56;
      const trayH = compact ? 82 : 96;
      this.bgTile.setPosition(w / 2, h / 2).setSize(w, h);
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
      const gScale = this.tileSize * 0.96 / 256;
      this.gardener.setScale(gScale);
      if (this.gardenerTarget.x === 0 && this.gardenerTarget.y === 0) {
        this.gardenerTarget.x = Math.max(28, this.gridOriginX - this.tileSize * 0.55);
        this.gardenerTarget.y = this.gridOriginY + gridH - this.tileSize * 0.4;
        this.gardener.setPosition(this.gardenerTarget.x, this.gardenerTarget.y);
      }
      this.toastContainer.setPosition(w / 2, topBarH + (compact ? 20 : 24));
      this.commuteBadge.setPosition(w / 2, topBarH + (compact ? 24 : 30));
      if (this.victoryContainer) {
        this.victoryContainer.setPosition(w / 2, h / 2);
      }
      this.syncState();
    }
    rebuildBoard() {
      this.boardContainer.removeAll(true);
      const ts = this.tileSize;
      const gridW = this.gridCols * ts;
      const gridH = this.gridRows * ts;
      const pad = Math.max(10, Math.round(ts * 0.28));
      const topWallExtra = this.level.externalFountain ? Math.round(ts * 1.05) : 0;
      const wallGfx = this.add.graphics();
      wallGfx.fillStyle(858640, 0.42);
      wallGfx.fillRoundedRect(
        this.gridOriginX - pad + 5,
        this.gridOriginY - pad - topWallExtra + 6,
        gridW + pad * 2,
        gridH + pad * 2 + topWallExtra,
        14
      );
      wallGfx.fillStyle(5401416, 0.96);
      wallGfx.fillRoundedRect(
        this.gridOriginX - pad,
        this.gridOriginY - pad - topWallExtra,
        gridW + pad * 2,
        gridH + pad * 2 + topWallExtra,
        14
      );
      wallGfx.lineStyle(3, 14205848, 0.95);
      wallGfx.strokeRoundedRect(
        this.gridOriginX - pad,
        this.gridOriginY - pad - topWallExtra,
        gridW + pad * 2,
        gridH + pad * 2 + topWallExtra,
        14
      );
      wallGfx.fillStyle(3811869, 1);
      wallGfx.fillRect(this.gridOriginX - 3, this.gridOriginY - 3, gridW + 6, gridH + 6);
      this.boardContainer.add(wallGfx);
      const rulerFontSize = ts < 34 ? "10px" : "12px";
      for (let c = 0; c < this.gridCols; c++) {
        const cx = this.gridOriginX + c * ts + ts / 2;
        const cy = this.gridOriginY - Math.max(9, pad * 0.55);
        const lbl = this.add.text(cx, cy, String(c + 1), {
          fontFamily: "Silkscreen, monospace",
          fontSize: rulerFontSize,
          color: "#f2e8cc",
          stroke: "#1e2e1d",
          strokeThickness: 2
        }).setOrigin(0.5);
        this.boardContainer.add(lbl);
      }
      for (let r = 0; r < this.gridRows; r++) {
        const rx = this.gridOriginX - Math.max(9, pad * 0.55);
        const ry = this.gridOriginY + r * ts + ts / 2;
        const lbl = this.add.text(rx, ry, String(r + 1), {
          fontFamily: "Silkscreen, monospace",
          fontSize: rulerFontSize,
          color: "#f2e8cc",
          stroke: "#1e2e1d",
          strokeThickness: 2
        }).setOrigin(0.5);
        this.boardContainer.add(lbl);
      }
      const soilScale = ts / 246;
      const obsScale = ts / 252;
      let foundInternalFountain = false;
      for (let r = 0; r < this.gridRows; r++) {
        for (let c = 0; c < this.gridCols; c++) {
          const ch = this.level.grid[r][c];
          const cx = this.gridOriginX + c * ts + ts / 2;
          const cy = this.gridOriginY + r * ts + ts / 2;
          if (ch === ".") {
            const soil = this.add.image(cx, cy, "soil_tile").setScale(soilScale);
            this.boardContainer.add(soil);
          } else {
            const stoneBack = this.add.rectangle(cx, cy, ts - 1, ts - 1, 14207141, 1).setStrokeStyle(1, 10259304, 0.85);
            this.boardContainer.add(stoneBack);
            if (ch === "H") {
              const hedge = this.add.sprite(cx, cy, "obstacles_sheet", 1).setScale(obsScale);
              this.boardContainer.add(hedge);
            } else if (ch === "P") {
              const pillar = this.add.sprite(cx, cy, "obstacles_sheet", 0).setScale(obsScale * 0.96);
              this.boardContainer.add(pillar);
            } else if (ch === "U") {
              const urn = this.add.sprite(cx, cy, "obstacles_sheet", 2).setScale(obsScale * 0.96);
              this.boardContainer.add(urn);
            } else if (ch === "F") {
              foundInternalFountain = true;
              this.fountainWorldPos = { x: cx, y: cy };
              this.fountainSprite = this.add.sprite(cx, cy, "fountain_states", this.fountainActive ? 1 : 0).setScale(ts * 1.12 / 248);
              this.boardContainer.add(this.fountainSprite);
            }
          }
        }
      }
      if (!foundInternalFountain) {
        const fx = this.gridOriginX + gridW / 2;
        const fy = this.gridOriginY - topWallExtra * 0.56 - 2;
        this.fountainWorldPos = { x: fx, y: fy };
        this.fountainSprite = this.add.sprite(fx, fy, "fountain_states", this.fountainActive ? 1 : 0).setScale(ts * 1.05 / 248);
        this.boardContainer.add(this.fountainSprite);
      }
    }
    rebuildFlowers() {
      this.flowersContainer.removeAll(true);
      this.flowerSpritesByBed.clear();
      const ts = this.tileSize;
      const flowerScale = ts * 0.98 / 241;
      for (const bed of this.placedBeds) {
        const style = FLOWER_STYLES[bed.flower];
        const sprites = [];
        const bx = this.gridOriginX + bed.col * ts;
        const by = this.gridOriginY + bed.row * ts;
        const bw = bed.cols * ts;
        const bh = bed.rows * ts;
        for (let dr = 0; dr < bed.rows; dr++) {
          for (let dc = 0; dc < bed.cols; dc++) {
            const cx = bx + dc * ts + ts / 2;
            const cy = by + dr * ts + ts / 2;
            const sp = this.add.sprite(cx, cy, "flowers_sheet", style.frame).setScale(flowerScale);
            this.flowersContainer.add(sp);
            sprites.push(sp);
          }
        }
        const outline = this.add.graphics();
        outline.lineStyle(2.5, style.color, 0.95);
        outline.strokeRoundedRect(bx + 2, by + 2, bw - 4, bh - 4, 5);
        this.flowersContainer.add(outline);
        const badgeW = Math.min(bw - 6, ts < 34 ? 46 : 64);
        const badgeH = ts < 34 ? 18 : 22;
        const pill = this.add.graphics();
        pill.fillStyle(1451545, 0.84);
        pill.fillRoundedRect(bx + bw / 2 - badgeW / 2, by + bh / 2 - badgeH / 2, badgeW, badgeH, 6);
        pill.lineStyle(1.5, style.color, 0.95);
        pill.strokeRoundedRect(bx + bw / 2 - badgeW / 2, by + bh / 2 - badgeH / 2, badgeW, badgeH, 6);
        const eq = this.add.text(bx + bw / 2, by + bh / 2, `${bed.rows}\xD7${bed.cols}`, {
          fontFamily: "Silkscreen, monospace",
          fontSize: ts < 34 ? "10px" : "12px",
          color: "#fffef5"
        }).setOrigin(0.5);
        this.flowersContainer.add([pill, eq]);
        this.flowerSpritesByBed.set(bed.packetId, sprites);
      }
    }
    rebuildTopHud(w, barH, compact) {
      this.topHud.removeAll(true);
      const barBg = this.add.rectangle(w / 2, barH / 2, w, barH, 1452315, 0.93);
      const barLine = this.add.rectangle(w / 2, barH, w, 2, 14268524, 0.85);
      this.topHud.add([barBg, barLine]);
      const mapBtnX = compact ? 74 : 58;
      const mapBtn = this.makeHudButton(mapBtnX, barH / 2, compact ? 64 : 82, 34, "MAP", 2903862, () => {
        audioManager.playSfx(this, "ui_click");
        this.scene.start("EstateMapScene");
      });
      this.topHud.add(mapBtn);
      const titleX = compact ? w * 0.44 : w / 2;
      const titleStr = compact ? `${this.level.id}. ${this.level.name}` : `Courtyard ${this.level.id}: ${this.level.name}`;
      const titleTxt = this.add.text(titleX, barH / 2, titleStr, {
        fontFamily: "Silkscreen, monospace",
        fontSize: compact ? "13px" : "18px",
        color: "#fdf6e3",
        stroke: "#0d1c10",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.topHud.add(titleTxt);
      const muteBtn = this.makeHudButton(
        w - (compact ? 26 : 34),
        barH / 2,
        36,
        34,
        audioManager.isMuted() ? "\u2715" : "\u266A",
        2903862,
        () => {
          audioManager.toggleMute(this);
          this.rebuildTopHud(this.scale.width, barH, compact);
        }
      );
      this.topHud.add(muteBtn);
      const filled = this.getFilledTileCount();
      this.soilTextRef = this.add.text(w - (compact ? 54 : 66), barH / 2 - (compact ? 8 : 0), `Soil ${filled}/${this.totalSoilTiles}`, {
        fontFamily: "Silkscreen, monospace",
        fontSize: compact ? "10px" : "13px",
        color: filled === this.totalSoilTiles ? "#8bf28b" : "#f5cb5c"
      }).setOrigin(1, 0.5);
      this.topHud.add(this.soilTextRef);
      const rem = Math.max(0, Math.ceil(this.level.parSeconds - this.elapsedSec));
      this.timerTextRef = this.add.text(
        w - (compact ? 54 : 185),
        barH / 2 + (compact ? 9 : 0),
        `Bonus ${rem}s`,
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "11px" : "14px",
          color: "#cde3c8"
        }
      ).setOrigin(1, 0.5);
      this.topHud.add(this.timerTextRef);
    }
    rebuildTrayHud() {
      this.trayHud.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = w < 720 || h < 480;
      const trayH = compact ? 82 : 96;
      const trayY = h - trayH / 2;
      const bg = this.add.rectangle(w / 2, trayY, w, trayH, 1452315, 0.94);
      const line = this.add.rectangle(w / 2, h - trayH, w, 2, 14268524, 0.85);
      this.trayHud.add([bg, line]);
      const btnW = compact ? 64 : 84;
      const btnH = compact ? 44 : 48;
      const btnGap = compact ? 6 : 10;
      const rightMargin = compact ? 12 : 20;
      const actionsTotalW = btnW * 3 + btnGap * 2 + rightMargin;
      const resetX = w - rightMargin - btnW / 2;
      const undoX = resetX - btnW - btnGap;
      const rotX = undoX - btnW - btnGap;
      const rotBtn = this.makeHudButton(rotX, trayY, btnW, btnH, compact ? "ROT 90\xB0" : "ROTATE", 3894924, () => {
        this.handleRotateAction();
      });
      const undoBtn = this.makeHudButton(undoX, trayY, btnW, btnH, "UNDO", 7230002, () => {
        this.undoLastBed();
      });
      const resetBtn = this.makeHudButton(resetX, trayY, btnW, btnH, "RESET", 7221810, () => {
        this.resetCourtyard();
      });
      this.trayHud.add([rotBtn, undoBtn, resetBtn]);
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
        cardGfx.fillStyle(placed ? 1977377 : selected ? 3497020 : 2440747, placed ? 0.65 : 0.98);
        cardGfx.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
        cardGfx.lineStyle(selected ? 3 : 1.5, placed ? 6058847 : selected ? 16241e3 : style.color, 1);
        cardGfx.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 10);
        card.add(cardGfx);
        const iconScale = (compact ? 26 : 32) / 241;
        const icon = this.add.sprite(-cardW / 2 + (compact ? 18 : 24), 0, "flowers_sheet", style.frame).setScale(iconScale).setAlpha(placed ? 0.35 : 1);
        card.add(icon);
        const txtX = compact ? 10 : 14;
        const seedLbl = this.add.text(txtX, placed ? -8 : pkt.hint ? -10 : -4, `${pkt.seeds}`, {
          fontFamily: "Silkscreen, monospace",
          fontSize: compact ? "15px" : "18px",
          color: placed ? "#7f9982" : "#fffdf5"
        }).setOrigin(0.5);
        card.add(seedLbl);
        const subStr = placed ? "DONE \u2713" : pkt.hint ? pkt.hint : "SEEDS";
        const subLbl = this.add.text(txtX, placed ? 12 : pkt.hint ? 12 : 14, subStr, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "10px" : "12px",
          color: placed ? "#86c48a" : "#e5d4a1"
        }).setOrigin(0.5);
        card.add(subLbl);
        const hit = this.add.rectangle(0, 0, Math.max(cardW, 44), Math.max(cardH, 44), 0, 0).setInteractive({ useHandCursor: true });
        hit.on("pointerdown", () => {
          audioManager.unlockAndStartBgm(this);
          if (this.solved) return;
          if (placed) {
            this.uprootBedByPacketId(pkt.id);
          } else {
            this.selectedPacketId = pkt.id;
            audioManager.playSfx(this, "ui_click", 0.55);
            this.rebuildTrayHud();
            this.syncState();
          }
        });
        card.add(hit);
        this.trayHud.add(card);
      }
    }
    makeHudButton(x, y, w, h, label, fillColor, onClick) {
      const c = this.add.container(x, y);
      const g = this.add.graphics();
      const draw = (over) => {
        g.clear();
        g.fillStyle(over ? import_phaser4.default.Display.Color.IntegerToColor(fillColor).brighten(16).color : fillColor, 1);
        g.fillRoundedRect(-w / 2, -h / 2, w, h, 9);
        g.lineStyle(2, 14268524, 0.95);
        g.strokeRoundedRect(-w / 2, -h / 2, w, h, 9);
      };
      draw(false);
      const t = this.add.text(0, 0, label, {
        fontFamily: "Silkscreen, monospace",
        fontSize: w < 70 ? "10px" : "12px",
        color: "#fffef5"
      }).setOrigin(0.5);
      const hit = this.add.rectangle(0, 0, Math.max(w, 44), Math.max(h, 44), 0, 0).setInteractive({ useHandCursor: true });
      hit.on("pointerover", () => draw(true));
      hit.on("pointerout", () => draw(false));
      hit.on("pointerdown", () => {
        audioManager.unlockAndStartBgm(this);
        onClick();
      });
      c.add([g, t, hit]);
      return c;
    }
    worldToGrid(x, y) {
      const col = Math.floor((x - this.gridOriginX) / this.tileSize);
      const row = Math.floor((y - this.gridOriginY) / this.tileSize);
      if (row < 0 || row >= this.gridRows || col < 0 || col >= this.gridCols) {
        return null;
      }
      return { row, col };
    }
    worldToClampedGrid(x, y) {
      const col = import_phaser4.default.Math.Clamp(Math.floor((x - this.gridOriginX) / this.tileSize), 0, this.gridCols - 1);
      const row = import_phaser4.default.Math.Clamp(Math.floor((y - this.gridOriginY) / this.tileSize), 0, this.gridRows - 1);
      return { row, col };
    }
    getBedAt(row, col) {
      for (const b of this.placedBeds) {
        if (row >= b.row && row < b.row + b.rows && col >= b.col && col < b.col + b.cols) {
          return b;
        }
      }
      return null;
    }
    isPacketPlaced(packetId) {
      return this.placedBeds.some((b) => b.packetId === packetId);
    }
    getSelectedPacket() {
      if (!this.selectedPacketId) return null;
      const pkt = this.level.packets.find((p) => p.id === this.selectedPacketId);
      if (!pkt || this.isPacketPlaced(pkt.id)) return null;
      return pkt;
    }
    autoSelectNextPacket() {
      const next = this.level.packets.find((p) => !this.isPacketPlaced(p.id));
      this.selectedPacketId = next ? next.id : null;
    }
    getFilledTileCount() {
      let sum = 0;
      for (const b of this.placedBeds) sum += b.seeds;
      return sum;
    }
    onPointerDown(pointer) {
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
        this.dragStartBed = existing;
        return;
      }
      if (this.level.grid[cell.row][cell.col] !== ".") {
        audioManager.playSfx(this, "error_thud", 0.4);
        this.showToast("Stone obstacle! Plant only on open brown soil.", 2.2);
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
      audioManager.playSfx(this, "trowel_tick", 0.5);
    }
    onPointerMove(pointer) {
      if (!this.isDragging || !this.dragSel || this.solved) return;
      const cell = this.worldToClampedGrid(pointer.x, pointer.y);
      const key = `${cell.row},${cell.col}`;
      if (key !== this.lastTickCellKey) {
        this.lastTickCellKey = key;
        this.updateDragSelection(this.dragSel.anchorRow, this.dragSel.anchorCol, cell.row, cell.col);
        audioManager.playSfx(this, "trowel_tick", 0.35, import_phaser4.default.Math.Between(-80, 120));
      }
    }
    onPointerUp(pointer) {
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
        audioManager.playSfx(this, "error_thud", 0.55);
        this.showToast("Blocked by obstacle or another bed! Try rotating (R).", 2.6);
        return;
      }
      if (!sel.exactMatch) {
        audioManager.playSfx(this, "error_thud", 0.5);
        this.showToast(`${sel.rows} \xD7 ${sel.cols} = ${sel.area}, but this packet has ${pkt.seeds} seeds!`, 2.8);
        return;
      }
      this.plantBed({
        packetId: pkt.id,
        flower: pkt.flower,
        row: sel.r0,
        col: sel.c0,
        rows: sel.rows,
        cols: sel.cols,
        seeds: pkt.seeds
      });
    }
    updateDragSelection(anchorRow, anchorCol, endRow, endCol) {
      const r0 = Math.min(anchorRow, endRow);
      const c0 = Math.min(anchorCol, endCol);
      const rows = Math.abs(endRow - anchorRow) + 1;
      const cols = Math.abs(endCol - anchorCol) + 1;
      const area = rows * cols;
      const pkt = this.getSelectedPacket();
      const blocked = !this.isRectClear(r0, c0, rows, cols);
      const exactMatch = Boolean(pkt && !blocked && area === pkt.seeds);
      this.dragSel = { anchorRow, anchorCol, endRow, endCol, r0, c0, rows, cols, area, blocked, exactMatch };
      this.lastEquation = `${rows} \xD7 ${cols} = ${area}`;
      this.gardenerTarget.x = this.gridOriginX + (c0 + cols) * this.tileSize + this.tileSize * 0.25;
      this.gardenerTarget.y = this.gridOriginY + (r0 + rows / 2) * this.tileSize;
      this.renderDragOverlay();
      this.syncState();
    }
    isRectClear(r0, c0, rows, cols, ignorePacketId) {
      if (r0 < 0 || c0 < 0 || r0 + rows > this.gridRows || c0 + cols > this.gridCols) {
        return false;
      }
      for (let r = r0; r < r0 + rows; r++) {
        for (let c = c0; c < c0 + cols; c++) {
          if (this.level.grid[r][c] !== ".") return false;
          const b = this.getBedAt(r, c);
          if (b && b.packetId !== ignorePacketId) return false;
        }
      }
      return true;
    }
    renderDragOverlay() {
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
      const fillColor = sel.blocked ? 14701138 : sel.exactMatch ? 5036388 : pkt ? FLOWER_STYLES[pkt.flower].color : 16109678;
      this.dragGfx.fillStyle(fillColor, sel.exactMatch ? 0.42 : 0.28);
      this.dragGfx.fillRect(x + 2, y + 2, w - 4, h - 4);
      const lineColor = sel.blocked ? 16752286 : sel.exactMatch ? 13959130 : 16776690;
      this.dragGfx.lineStyle(3, lineColor, 0.96);
      this.drawDashedRect(this.dragGfx, x + 2, y + 2, w - 4, h - 4, 8, 5);
      this.dragGfx.fillStyle(16775132, 1);
      const corners = [
        [x + 2, y + 2],
        [x + w - 2, y + 2],
        [x + 2, y + h - 2],
        [x + w - 2, y + h - 2]
      ];
      for (const [cx, cy] of corners) {
        this.dragGfx.fillCircle(cx, cy, 4);
      }
      let label = `${sel.rows} \xD7 ${sel.cols} = ${sel.area}`;
      if (sel.blocked) {
        label = `${sel.rows} \xD7 ${sel.cols}  BLOCKED`;
      } else if (sel.exactMatch) {
        label = `${sel.rows} \xD7 ${sel.cols} = ${sel.area} \u2713`;
      } else if (pkt) {
        label = `${sel.rows} \xD7 ${sel.cols} = ${sel.area} / ${pkt.seeds}`;
      }
      this.dragPillTxt.setText(label);
      const pillW = this.dragPillTxt.width + 24;
      const pillH = 30;
      this.dragPillBg.clear();
      this.dragPillBg.fillStyle(sel.blocked ? 6037279 : sel.exactMatch ? 1989678 : 1781279, 0.94);
      this.dragPillBg.fillRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, 9);
      this.dragPillBg.lineStyle(2, sel.blocked ? 16745861 : sel.exactMatch ? 9171595 : 15911275, 1);
      this.dragPillBg.strokeRoundedRect(-pillW / 2, -pillH / 2, pillW, pillH, 9);
      const pillX = import_phaser4.default.Math.Clamp(x + w / 2, pillW / 2 + 10, this.scale.width - pillW / 2 - 10);
      const pillY = Math.max(66, y - 22);
      this.dragPill.setPosition(pillX, pillY).setVisible(true);
    }
    drawDashedRect(gfx, x, y, w, h, dash, gap) {
      const drawEdge = (x0, y0, x1, y1) => {
        const dist = import_phaser4.default.Math.Distance.Between(x0, y0, x1, y1);
        const step = dash + gap;
        for (let d = 0; d < dist; d += step) {
          const t0 = d / dist;
          const t1 = Math.min(1, (d + dash) / dist);
          gfx.beginPath();
          gfx.moveTo(import_phaser4.default.Math.Linear(x0, x1, t0), import_phaser4.default.Math.Linear(y0, y1, t0));
          gfx.lineTo(import_phaser4.default.Math.Linear(x0, x1, t1), import_phaser4.default.Math.Linear(y0, y1, t1));
          gfx.strokePath();
        }
      };
      drawEdge(x, y, x + w, y);
      drawEdge(x + w, y, x + w, y + h);
      drawEdge(x + w, y + h, x, y + h);
      drawEdge(x, y + h, x, y);
    }
    handleRotateAction() {
      if (this.solved) return;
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
        newEndRow = import_phaser4.default.Math.Clamp(newEndRow, 0, this.gridRows - 1);
        newEndCol = import_phaser4.default.Math.Clamp(newEndCol, 0, this.gridCols - 1);
        this.rotationsUsed++;
        audioManager.playSfx(this, "rotate_whoosh", 0.65);
        this.updateDragSelection(sel.anchorRow, sel.anchorCol, newEndRow, newEndCol);
        this.showCommutativityBadge(`${oldRows} \xD7 ${oldCols} = ${oldCols} \xD7 ${oldRows} = ${oldRows * oldCols}!`);
        return;
      }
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
          audioManager.playSfx(this, "rotate_whoosh", 0.65);
          this.rebuildFlowers();
          this.showCommutativityBadge(`${oldR} \xD7 ${oldC} = ${newRows} \xD7 ${newCols} = ${lastBed.seeds}!`);
          this.syncState();
          return;
        }
      }
      this.preferVertical = !this.preferVertical;
      const pkt = this.getSelectedPacket();
      if (pkt) {
        const pairs = getFactorPairs(pkt.seeds).filter(([r, c]) => r <= this.gridRows && c <= this.gridCols && r !== c);
        const pair = pairs[Math.floor(pairs.length / 2)] ?? getFactorPairs(pkt.seeds)[0];
        if (pair) {
          const [a, b] = this.preferVertical ? [Math.max(pair[0], pair[1]), Math.min(pair[0], pair[1])] : [Math.min(pair[0], pair[1]), Math.max(pair[0], pair[1])];
          audioManager.playSfx(this, "rotate_whoosh", 0.55);
          this.showCommutativityBadge(`${a} \xD7 ${b} = ${b} \xD7 ${a} = ${pkt.seeds}!`);
          return;
        }
      }
      audioManager.playSfx(this, "rotate_whoosh", 0.45);
      this.showToast("Hold drag & press R / Space to flip rows \xD7 columns 90\xB0!", 2.6);
    }
    plantBed(bed) {
      this.placedBeds.push(bed);
      this.lastEquation = `${bed.rows} \xD7 ${bed.cols} = ${bed.seeds}`;
      audioManager.playSfx(this, "bloom_pop", 0.65);
      this.rebuildFlowers();
      const sprites = this.flowerSpritesByBed.get(bed.packetId) ?? [];
      const targetScale = this.tileSize * 0.98 / 241;
      sprites.forEach((sp, idx) => {
        sp.setScale(0.05);
        this.tweens.add({
          targets: sp,
          scale: targetScale,
          duration: 240,
          delay: idx * 18,
          ease: "Back.easeOut"
        });
      });
      const style = FLOWER_STYLES[bed.flower];
      const cx = this.gridOriginX + (bed.col + bed.cols / 2) * this.tileSize;
      const cy = this.gridOriginY + (bed.row + bed.rows / 2) * this.tileSize;
      this.spawnPetalBurst(cx, cy, style.color, 10);
      this.tweens.add({
        targets: this.gardener,
        y: this.gardener.y - 10,
        duration: 120,
        yoyo: true,
        ease: "Quad.easeOut"
      });
      this.autoSelectNextPacket();
      this.rebuildTrayHud();
      this.updateTopCounters();
      this.syncState();
      if (this.getFilledTileCount() === this.totalSoilTiles && this.placedBeds.length === this.level.packets.length) {
        this.triggerFountainVictory();
      } else {
        this.checkForBlockedRemainingPackets();
      }
    }
    uprootBedByPacketId(packetId) {
      const idx = this.placedBeds.findIndex((b) => b.packetId === packetId);
      if (idx === -1) return;
      const [removed] = this.placedBeds.splice(idx, 1);
      this.selectedPacketId = removed.packetId;
      audioManager.playSfx(this, "uproot", 0.6);
      const cx = this.gridOriginX + (removed.col + removed.cols / 2) * this.tileSize;
      const cy = this.gridOriginY + (removed.row + removed.rows / 2) * this.tileSize;
      this.spawnPetalBurst(cx, cy, 9399111, 7);
      this.rebuildFlowers();
      this.rebuildTrayHud();
      this.updateTopCounters();
      this.syncState();
    }
    undoLastBed() {
      if (this.solved || this.placedBeds.length === 0) return;
      const last = this.placedBeds[this.placedBeds.length - 1];
      this.uprootBedByPacketId(last.packetId);
    }
    resetCourtyard() {
      if (this.solved) return;
      if (this.placedBeds.length === 0) return;
      this.placedBeds = [];
      this.selectedPacketId = this.level.packets[0]?.id ?? null;
      audioManager.playSfx(this, "uproot", 0.6);
      this.rebuildFlowers();
      this.rebuildTrayHud();
      this.updateTopCounters();
      this.showToast("Courtyard cleared! Ready for a fresh plan.", 2.2);
      this.syncState();
    }
    checkForBlockedRemainingPackets() {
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
    triggerFountainVictory() {
      this.solved = true;
      this.fountainActive = true;
      this.dragGfx.clear();
      this.dragPill.setVisible(false);
      this.toastContainer.setVisible(false);
      this.toastTimer = 0;
      this.commuteBadge.setVisible(false);
      this.commuteTimer = 0;
      this.fountainSprite.setFrame(1);
      audioManager.playSfx(this, "fountain_rush", 0.78);
      this.tweens.add({
        targets: this.fountainSprite,
        scale: this.fountainSprite.scale * 1.15,
        duration: 240,
        yoyo: true,
        ease: "Back.easeOut"
      });
      this.spawnPetalBurst(this.fountainWorldPos.x, this.fountainWorldPos.y, 6218751, 22);
      this.spawnPetalBurst(this.fountainWorldPos.x, this.fountainWorldPos.y, 16777215, 14);
      const allFlowers = [];
      for (const bed of this.placedBeds) {
        const list = this.flowerSpritesByBed.get(bed.packetId) ?? [];
        const col = FLOWER_STYLES[bed.flower].color;
        for (const sp of list) {
          const dist = import_phaser4.default.Math.Distance.Between(this.fountainWorldPos.x, this.fountainWorldPos.y, sp.x, sp.y);
          allFlowers.push({ sp, dist, color: col });
        }
      }
      allFlowers.sort((a, b) => a.dist - b.dist);
      const maxDist = Math.max(1, allFlowers[allFlowers.length - 1]?.dist ?? 1);
      allFlowers.forEach(({ sp, dist, color }, idx) => {
        const delay = Math.round(dist / maxDist * 520);
        this.tweens.add({
          targets: sp,
          scale: sp.scale * 1.16,
          duration: 200,
          delay,
          yoyo: true,
          ease: "Sine.easeInOut"
        });
        if (idx % 4 === 0) {
          this.time.delayedCall(delay + 80, () => {
            if (this.scene.isActive("CourtyardScene")) {
              this.spawnPetalBurst(sp.x, sp.y, color, 4);
            }
          });
        }
      });
      this.spawnWildlifeVisitors();
      const bonusSec = Math.max(0, Math.ceil(this.level.parSeconds - this.elapsedSec));
      const baseScore = this.totalSoilTiles * 10;
      const timeBonus = bonusSec * 15;
      const commuteBonus = Math.min(3, this.rotationsUsed) * 50;
      const levelScore = baseScore + timeBonus + commuteBonus;
      const stars = bonusSec >= Math.floor(this.level.parSeconds * 0.35) ? 3 : bonusSec > 0 ? 2 : 1;
      recordLevelCompletion(this.level.id, stars, levelScore, Math.round(this.elapsedSec));
      this.syncState();
      this.time.delayedCall(850, () => {
        if (this.scene.isActive("CourtyardScene")) {
          this.showVictoryPanel(stars, levelScore, bonusSec);
        }
      });
    }
    spawnWildlifeVisitors() {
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
        const startY = import_phaser4.default.Math.Between(Math.round(h * 0.15), Math.round(h * 0.8));
        const sp = this.add.sprite(startX, startY, "wildlife_sheet", frame).setScale(this.tileSize * 0.72 / 220).setDepth(17);
        const visitor = {
          sprite: sp,
          targetX: tx,
          targetY: ty,
          orbitR: frame === 2 ? 8 : 26 + i % 3 * 10,
          angle: i * 1.1,
          speed: frame === 2 ? 0.6 : 1.5 + i % 2 * 0.4,
          isLadybug: frame === 2
        };
        this.wildlife.push(visitor);
      }
    }
    showVictoryPanel(stars, levelScore, bonusSec) {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = w < 640 || h < 460;
      const panelW = Math.min(compact ? w - 36 : 460, w - 28);
      const panelH = compact ? 250 : 284;
      const c = this.add.container(w / 2, h / 2).setDepth(30).setScale(0.86);
      const g = this.add.graphics();
      g.fillStyle(792847, 0.6);
      g.fillRoundedRect(-panelW / 2 + 6, -panelH / 2 + 8, panelW, panelH, 18);
      g.fillStyle(2046502, 0.96);
      g.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 18);
      g.lineStyle(4, 15911275, 1);
      g.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 18);
      c.add(g);
      const header = this.add.text(0, -panelH / 2 + 34, "FOUNTAIN AWAKENED!", {
        fontFamily: "Silkscreen, monospace",
        fontSize: compact ? "18px" : "24px",
        color: "#fdf6e3",
        stroke: "#102114",
        strokeThickness: 4
      }).setOrigin(0.5);
      c.add(header);
      const starStr = "\u2605".repeat(stars) + "\u2606".repeat(3 - stars);
      const starTxt = this.add.text(0, -panelH / 2 + 72, starStr, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "28px" : "34px",
        color: "#f5cb5c"
      }).setOrigin(0.5);
      c.add(starTxt);
      const details = this.add.text(
        0,
        -8,
        `${this.level.name} Complete!
Score: ${levelScore}   \u2022   Bonus Time: +${bonusSec}s
Rare wildlife visitors arrived!`,
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "14px" : "16px",
          color: "#e6f2de",
          align: "center",
          lineSpacing: 6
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
        hasNext ? "NEXT COURT" : "ESTATE MAP",
        3902540,
        () => {
          audioManager.playSfx(this, "ui_click");
          if (hasNext) {
            this.goToNextLevel();
          } else {
            this.scene.start("EstateMapScene");
          }
        }
      );
      c.add(nextBtn);
      if (hasNext) {
        const mapBtn = this.makeHudButton(84, btnY, 132, 44, "ESTATE MAP", 2903862, () => {
          audioManager.playSfx(this, "ui_click");
          this.scene.start("EstateMapScene");
        });
        c.add(mapBtn);
      }
      this.tweens.add({
        targets: c,
        scale: 1,
        duration: 260,
        ease: "Back.easeOut"
      });
      this.victoryContainer = c;
    }
    goToNextLevel() {
      const nextId = this.level.id < COURTYARD_LEVELS.length ? this.level.id + 1 : 1;
      this.scene.start("CourtyardScene", { levelId: nextId });
    }
    spawnPetalBurst(x, y, tint, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + import_phaser4.default.Math.FloatBetween(-0.25, 0.25);
        const speed = import_phaser4.default.Math.FloatBetween(24, 68);
        const p = this.add.image(x, y, "petal_dot").setTint(tint).setScale(import_phaser4.default.Math.FloatBetween(0.35, 0.65)).setDepth(19);
        this.tweens.add({
          targets: p,
          x: x + Math.cos(angle) * speed,
          y: y + Math.sin(angle) * speed,
          alpha: 0,
          scale: 0.1,
          duration: import_phaser4.default.Math.Between(360, 620),
          ease: "Quad.easeOut",
          onComplete: () => p.destroy()
        });
      }
    }
    showToast(message, durationSec) {
      this.toastTxt.setText(message);
      const maxW = Math.min(this.scale.width - 32, 540);
      this.toastTxt.setWordWrapWidth(maxW - 28);
      const bw = Math.min(maxW, this.toastTxt.width + 28);
      const bh = this.toastTxt.height + 14;
      this.toastBg.clear();
      this.toastBg.fillStyle(1583901, 0.92);
      this.toastBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      this.toastBg.lineStyle(1.5, 14268524, 0.9);
      this.toastBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      this.toastContainer.setVisible(true).setAlpha(1);
      this.toastTimer = durationSec;
    }
    showCommutativityBadge(text) {
      this.commuteTxt.setText(text);
      const bw = this.commuteTxt.width + 28;
      const bh = 34;
      this.commuteBg.clear();
      this.commuteBg.fillStyle(5389074, 0.96);
      this.commuteBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      this.commuteBg.lineStyle(2.5, 16241e3, 1);
      this.commuteBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      this.commuteBadge.setVisible(true).setAlpha(1).setScale(0.85);
      this.tweens.add({
        targets: this.commuteBadge,
        scale: 1,
        duration: 180,
        ease: "Back.easeOut"
      });
      this.commuteTimer = 2.8;
      this.toastContainer.setVisible(false);
      this.toastTimer = 0;
    }
    updateTopCounters() {
      if (this.soilTextRef) {
        const filled = this.getFilledTileCount();
        this.soilTextRef.setText(`Soil ${filled}/${this.totalSoilTiles}`);
        this.soilTextRef.setColor(filled === this.totalSoilTiles ? "#8bf28b" : "#f5cb5c");
      }
      if (this.timerTextRef) {
        const rem = Math.max(0, Math.ceil(this.level.parSeconds - this.elapsedSec));
        this.timerTextRef.setText(`Bonus ${rem}s`);
      }
    }
    syncState() {
      syncGameState({
        screen: this.solved ? "victory" : "playing",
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
          y: Math.round(this.gardener?.y ?? 0)
        }
      });
    }
    /** Deterministic exact-cover helper used by window.game.solveCurrentLevel() for testing */
    debugSolveLevel() {
      if (this.solved) return;
      this.placedBeds = [];
      const occupied = Array.from(
        { length: this.gridRows },
        (_, r) => Array.from({ length: this.gridCols }, (_2, c) => this.level.grid[r][c] !== ".")
      );
      const packets = [...this.level.packets];
      const solution = [];
      const backtrack = (idx) => {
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
                seeds: pkt.seeds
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
    update(_time, delta) {
      const dt = delta / 1e3;
      if (!this.solved) {
        this.elapsedSec += dt;
        this.updateTopCounters();
      }
      const gx = import_phaser4.default.Math.Linear(this.gardener.x, this.gardenerTarget.x, Math.min(1, dt * 7));
      const gy = import_phaser4.default.Math.Linear(this.gardener.y, this.gardenerTarget.y, Math.min(1, dt * 7));
      this.gardener.setPosition(gx, gy);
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
      for (const v of this.wildlife) {
        v.angle += dt * v.speed;
        const destX = v.targetX + Math.cos(v.angle) * v.orbitR;
        const destY = v.targetY + Math.sin(v.angle * 1.3) * (v.orbitR * 0.65);
        const nx = import_phaser4.default.Math.Linear(v.sprite.x, destX, Math.min(1, dt * 2.4));
        const ny = import_phaser4.default.Math.Linear(v.sprite.y, destY, Math.min(1, dt * 2.4));
        const dx = nx - v.sprite.x;
        const dy = ny - v.sprite.y;
        v.sprite.setPosition(nx, ny);
        if (Math.hypot(dx, dy) > 0.25) {
          v.sprite.setRotation(Math.atan2(dy, dx) + Math.PI / 2);
        }
        if (!v.isLadybug) {
          const baseS = this.tileSize * 0.72 / 220;
          const flap = baseS * (0.82 + Math.abs(Math.sin(v.angle * 7)) * 0.25);
          v.sprite.setScale(flap, baseS);
        }
      }
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser5.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser5.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      submitter._renderOptions.wrapFrame = !hwRepeat;
      if (hwRepeat) {
        const q = this.uvMatrix.quad;
        q[1] = 1 - q[1];
        q[3] = 1 - q[3];
        q[5] = 1 - q[5];
        q[7] = 1 - q[7];
      }
    };
  }
  var config = {
    type: import_phaser5.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#1b2e1e",
    scale: {
      mode: import_phaser5.default.Scale.RESIZE,
      autoCenter: import_phaser5.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: true
    },
    callbacks: {
      postBoot: (game) => {
        enableTileSpriteHardwareRepeat(game);
        const canvas = game.canvas;
        if (canvas) {
          canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      }
    },
    scene: [BootScene, TitleScene, EstateMapScene, CourtyardScene]
  };
  var phaserGame = new import_phaser5.default.Game(config);
  window.game = {
    state: gameState,
    sim(seconds) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds * 1e3 / steps;
      let now = performance.now();
      for (let i = 0; i < steps; i++) {
        now += dt;
        phaserGame.step(now, dt);
      }
    },
    pause() {
      phaserGame.scene.scenes.forEach((s) => {
        if (s.scene.isActive()) s.scene.pause();
      });
    },
    resume() {
      phaserGame.scene.scenes.forEach((s) => {
        if (s.scene.isPaused()) s.scene.resume();
      });
    },
    startLevel(levelId) {
      phaserGame.scene.scenes.forEach((s) => {
        if (s.scene.isActive() && s.scene.key !== "CourtyardScene") {
          s.scene.stop();
        }
      });
      phaserGame.scene.start("CourtyardScene", { levelId });
    },
    openMap() {
      phaserGame.scene.scenes.forEach((s) => {
        if (s.scene.isActive() && s.scene.key !== "EstateMapScene") {
          s.scene.stop();
        }
      });
      phaserGame.scene.start("EstateMapScene");
    },
    solveCurrentLevel() {
      const cs = phaserGame.scene.getScene("CourtyardScene");
      if (cs && cs.scene.isActive()) {
        cs.debugSolveLevel();
      }
    }
  };
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWtQMjhpMC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9UaXRsZVNjZW5lLnRzIiwgIi4uL3NyYy9sZXZlbHMudHMiLCAiLi4vc3JjL3N0YXRlQnJpZGdlLnRzIiwgIi4uL3NyYy9zY2VuZXMvRXN0YXRlTWFwU2NlbmUudHMiLCAiLi4vc3JjL3NjZW5lcy9Db3VydHlhcmRTY2VuZS50cyIsICIuLi9zcmMvdHlwZXMudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IEVzdGF0ZU1hcFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvRXN0YXRlTWFwU2NlbmUnO1xuaW1wb3J0IHsgQ291cnR5YXJkU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Db3VydHlhcmRTY2VuZSc7XG5pbXBvcnQgeyBnYW1lU3RhdGUgfSBmcm9tICcuL3N0YXRlQnJpZGdlJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgYW55KT8ucmVuZGVyTm9kZXM7XG4gIGNvbnN0IHN1Ym1pdHRlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1N1Ym1pdHRlclRpbGVTcHJpdGUnKTtcbiAgY29uc3QgdGV4dHVyZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdUZXh0dXJlclRpbGVTcHJpdGUnKTtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQpIHJldHVybjtcbiAgdGV4dHVyZXIuX2h3UmVwZWF0UGF0Y2hlZCA9IHRydWU7XG4gIGNvbnN0IG9yaWdSdW4gPSB0ZXh0dXJlci5ydW47XG4gIHRleHR1cmVyLnJ1biA9IGZ1bmN0aW9uICh0aGlzOiBhbnksIGN0eDogYW55LCBnbzogYW55LCBlbDogYW55KSB7XG4gICAgb3JpZ1J1bi5jYWxsKHRoaXMsIGN0eCwgZ28sIGVsKTtcbiAgICBjb25zdCBmID0gdGhpcy5mcmFtZTtcbiAgICBjb25zdCBnbFRleCA9IGY/LnNvdXJjZT8uZ2xUZXh0dXJlO1xuICAgIGNvbnN0IGh3UmVwZWF0ID1cbiAgICAgICFnby5pc0Nyb3BwZWQgJiZcbiAgICAgIGdsVGV4Py53cmFwUyA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZ2xUZXg/LndyYXBUID09PSBQaGFzZXIuVGV4dHVyZXMuV3JhcE1vZGUuUkVQRUFUICYmXG4gICAgICBmLnUwID09PSAwICYmXG4gICAgICBmLnYwID09PSAxICYmXG4gICAgICBmLnUxID09PSAxICYmXG4gICAgICBmLnYxID09PSAwO1xuICAgIHN1Ym1pdHRlci5fcmVuZGVyT3B0aW9ucy53cmFwRnJhbWUgPSAhaHdSZXBlYXQ7XG4gICAgaWYgKGh3UmVwZWF0KSB7XG4gICAgICBjb25zdCBxID0gdGhpcy51dk1hdHJpeC5xdWFkO1xuICAgICAgcVsxXSA9IDEgLSBxWzFdO1xuICAgICAgcVszXSA9IDEgLSBxWzNdO1xuICAgICAgcVs1XSA9IDEgLSBxWzVdO1xuICAgICAgcVs3XSA9IDEgLSBxWzddO1xuICAgIH1cbiAgfTtcbn1cblxuY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWIyZTFlJyxcbiAgc2NhbGU6IHtcbiAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gIH0sXG4gIHJlbmRlcjoge1xuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgcm91bmRQaXhlbHM6IHRydWUsXG4gIH0sXG4gIGNhbGxiYWNrczoge1xuICAgIHBvc3RCb290OiAoZ2FtZTogUGhhc2VyLkdhbWUpID0+IHtcbiAgICAgIGVuYWJsZVRpbGVTcHJpdGVIYXJkd2FyZVJlcGVhdChnYW1lKTtcbiAgICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgICAgaWYgKGNhbnZhcykge1xuICAgICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9LFxuICB9LFxuICBzY2VuZTogW0Jvb3RTY2VuZSwgVGl0bGVTY2VuZSwgRXN0YXRlTWFwU2NlbmUsIENvdXJ0eWFyZFNjZW5lXSxcbn07XG5cbmNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxud2luZG93LmdhbWUgPSB7XG4gIHN0YXRlOiBnYW1lU3RhdGUsXG4gIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgY29uc3QgZHQgPSAoc2Vjb25kcyAqIDEwMDApIC8gc3RlcHM7XG4gICAgbGV0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgbm93ICs9IGR0O1xuICAgICAgcGhhc2VyR2FtZS5zdGVwKG5vdywgZHQpO1xuICAgIH1cbiAgfSxcbiAgcGF1c2UoKSB7XG4gICAgcGhhc2VyR2FtZS5zY2VuZS5zY2VuZXMuZm9yRWFjaCgocykgPT4ge1xuICAgICAgaWYgKHMuc2NlbmUuaXNBY3RpdmUoKSkgcy5zY2VuZS5wYXVzZSgpO1xuICAgIH0pO1xuICB9LFxuICByZXN1bWUoKSB7XG4gICAgcGhhc2VyR2FtZS5zY2VuZS5zY2VuZXMuZm9yRWFjaCgocykgPT4ge1xuICAgICAgaWYgKHMuc2NlbmUuaXNQYXVzZWQoKSkgcy5zY2VuZS5yZXN1bWUoKTtcbiAgICB9KTtcbiAgfSxcbiAgc3RhcnRMZXZlbChsZXZlbElkOiBudW1iZXIpIHtcbiAgICBwaGFzZXJHYW1lLnNjZW5lLnNjZW5lcy5mb3JFYWNoKChzKSA9PiB7XG4gICAgICBpZiAocy5zY2VuZS5pc0FjdGl2ZSgpICYmIHMuc2NlbmUua2V5ICE9PSAnQ291cnR5YXJkU2NlbmUnKSB7XG4gICAgICAgIHMuc2NlbmUuc3RvcCgpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIHBoYXNlckdhbWUuc2NlbmUuc3RhcnQoJ0NvdXJ0eWFyZFNjZW5lJywgeyBsZXZlbElkIH0pO1xuICB9LFxuICBvcGVuTWFwKCkge1xuICAgIHBoYXNlckdhbWUuc2NlbmUuc2NlbmVzLmZvckVhY2goKHMpID0+IHtcbiAgICAgIGlmIChzLnNjZW5lLmlzQWN0aXZlKCkgJiYgcy5zY2VuZS5rZXkgIT09ICdFc3RhdGVNYXBTY2VuZScpIHtcbiAgICAgICAgcy5zY2VuZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSk7XG4gICAgcGhhc2VyR2FtZS5zY2VuZS5zdGFydCgnRXN0YXRlTWFwU2NlbmUnKTtcbiAgfSxcbiAgc29sdmVDdXJyZW50TGV2ZWwoKSB7XG4gICAgY29uc3QgY3MgPSBwaGFzZXJHYW1lLnNjZW5lLmdldFNjZW5lKCdDb3VydHlhcmRTY2VuZScpIGFzIENvdXJ0eWFyZFNjZW5lIHwgdW5kZWZpbmVkO1xuICAgIGlmIChjcyAmJiBjcy5zY2VuZS5pc0FjdGl2ZSgpKSB7XG4gICAgICBjcy5kZWJ1Z1NvbHZlTGV2ZWwoKTtcbiAgICB9XG4gIH0sXG59O1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IGh5ZHJhdGVQcm9ncmVzcywgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJy4uL3BsYXRmb3JtJztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgX2Jvb3RlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdCb290U2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuX2Jvb3RlZCA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiwgd2lkdGgsIGhlaWdodCwgMHgxYjJlMWUpO1xuICAgIGNvbnN0IGJhckJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiArIDI0LCBNYXRoLm1pbigzMjAsIHdpZHRoICogMC43KSwgMTYsIDB4MmQ0YTMxKS5zZXRTdHJva2VTdHlsZSgyLCAweGQ0Yjg3Nik7XG4gICAgY29uc3QgYmFyRmlsbCA9IHRoaXMuYWRkLnJlY3RhbmdsZShiYXJCZy54IC0gYmFyQmcud2lkdGggLyAyICsgNCwgYmFyQmcueSwgMCwgOCwgMHhmMmI4MzApLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGQudGV4dCh3aWR0aCAvIDIsIGhlaWdodCAvIDIgLSAxMiwgJ1ByZXBhcmluZyB0aGUgUm95YWwgR2FyZGVuLi4uJywge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICBjb2xvcjogJyNmNWVjZDcnLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdwcm9ncmVzcycsICh2YWw6IG51bWJlcikgPT4ge1xuICAgICAgYmFyRmlsbC53aWR0aCA9IE1hdGgubWF4KDQsIChiYXJCZy53aWR0aCAtIDgpICogdmFsKTtcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQub24oJ2NvbXBsZXRlJywgKCkgPT4ge1xuICAgICAgYmcuZGVzdHJveSgpO1xuICAgICAgYmFyQmcuZGVzdHJveSgpO1xuICAgICAgYmFyRmlsbC5kZXN0cm95KCk7XG4gICAgICBsYWJlbC5kZXN0cm95KCk7XG4gICAgfSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kc1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGl0bGVfZ2FyZGVuJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy90aXRsZV9nYXJkZW4ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdlc3RhdGVfbWFwJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9lc3RhdGVfbWFwLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY291cnR5YXJkX3N0b25lJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jb3VydHlhcmRfc3RvbmUucG5nJyk7XG5cbiAgICAvLyBTcHJpdGVzICYgU2hlZXRzXG4gICAgdGhpcy5sb2FkLmltYWdlKCdnYXJkZW5lcicsICdhc3NldHMvc3ByaXRlcy9nYXJkZW5lci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NvaWxfdGlsZScsICdhc3NldHMvc3ByaXRlcy9zb2lsX3RpbGUucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2ZvdW50YWluX3N0YXRlcycsICdhc3NldHMvc3ByaXRlcy9mb3VudGFpbl9zdGF0ZXNfMngxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdmbG93ZXJzX3NoZWV0JywgJ2Fzc2V0cy9zcHJpdGVzL2Zsb3dlcnNfc2hlZXRfNHgyLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdvYnN0YWNsZXNfc2hlZXQnLCAnYXNzZXRzL3Nwcml0ZXMvb2JzdGFjbGVzX3NoZWV0XzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnd2lsZGxpZmVfc2hlZXQnLCAnYXNzZXRzL3Nwcml0ZXMvd2lsZGxpZmVfc2hlZXRfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG5cbiAgICAvLyBBdWRpb1xuICAgIHRoaXMubG9hZC5hdWRpbygnZ2FyZGVuX3RoZW1lJywgJ2Fzc2V0cy9hdWRpby9nYXJkZW5fdGhlbWUubXAzJyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCd0cm93ZWxfdGljaycsICdhc3NldHMvYXVkaW8vdHJvd2VsX3RpY2sud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdibG9vbV9wb3AnLCAnYXNzZXRzL2F1ZGlvL2Jsb29tX3BvcC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3JvdGF0ZV93aG9vc2gnLCAnYXNzZXRzL2F1ZGlvL3JvdGF0ZV93aG9vc2gud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCd1cHJvb3QnLCAnYXNzZXRzL2F1ZGlvL3Vwcm9vdC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2Vycm9yX3RodWQnLCAnYXNzZXRzL2F1ZGlvL2Vycm9yX3RodWQud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdmb3VudGFpbl9ydXNoJywgJ2Fzc2V0cy9hdWRpby9mb3VudGFpbl9ydXNoLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygndWlfY2xpY2snLCAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5fYm9vdGVkKSByZXR1cm47XG4gICAgdGhpcy5fYm9vdGVkID0gdHJ1ZTtcblxuICAgIC8vIENyZWF0ZSBzaW1wbGUgc29mdCBwYXJ0aWNsZSB0ZXh0dXJlIG9uY2VcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdwZXRhbF9kb3QnKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMubWFrZS5ncmFwaGljcyh7IHg6IDAsIHk6IDAgfSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUoOCwgOCwgNyk7XG4gICAgICBnLmdlbmVyYXRlVGV4dHVyZSgncGV0YWxfZG90JywgMTYsIDE2KTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cblxuICAgIGNvbnN0IGZvbnRzUmVhZHkgPVxuICAgICAgdHlwZW9mIGRvY3VtZW50ICE9PSAndW5kZWZpbmVkJyAmJiBkb2N1bWVudC5mb250cz8ubG9hZFxuICAgICAgICA/IFByb21pc2UucmFjZShbXG4gICAgICAgICAgICBQcm9taXNlLmFsbChbXG4gICAgICAgICAgICAgIGRvY3VtZW50LmZvbnRzLmxvYWQoJzcwMCAyOHB4IFNpbGtzY3JlZW4nKSxcbiAgICAgICAgICAgICAgZG9jdW1lbnQuZm9udHMubG9hZCgnNDAwIDE2cHggVmFyZWxhUm91bmQnKSxcbiAgICAgICAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgICAgICBdKSxcbiAgICAgICAgICAgIG5ldyBQcm9taXNlKChyKSA9PiBzZXRUaW1lb3V0KHIsIDkwMCkpLFxuICAgICAgICAgIF0pXG4gICAgICAgIDogUHJvbWlzZS5yZXNvbHZlKCk7XG5cbiAgICBQcm9taXNlLmFsbChbaHlkcmF0ZVByb2dyZXNzKCksIGZvbnRzUmVhZHldKS5maW5hbGx5KCgpID0+IHtcbiAgICAgIGF1ZGlvTWFuYWdlci5pbml0RnJvbVByb2dyZXNzKCk7XG4gICAgICByZWdpc3RlckF1dG9TYXZlKCk7XG4gICAgICBpZiAodGhpcy5zY2VuZS5pc0FjdGl2ZSgnQm9vdFNjZW5lJykpIHtcbiAgICAgICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBTYXZlUHJvZ3Jlc3MgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnYXJyYXlfYXJjaGl0ZWN0X3Byb2dyZXNzX3YxJztcbmNvbnN0IG1lbW9yeUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHVua25vd24+KCk7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1BST0dSRVNTOiBTYXZlUHJvZ3Jlc3MgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGNvbXBsZXRlZDoge30sXG4gIHRvdGFsU2NvcmU6IDAsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmxldCBjYWNoZWRQcm9ncmVzczogU2F2ZVByb2dyZXNzID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfUFJPR1JFU1MpO1xuXG5mdW5jdGlvbiBzYW5pdGl6ZVByb2dyZXNzKHJhdzogdW5rbm93bik6IFNhdmVQcm9ncmVzcyB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1BST0dSRVNTKTtcbiAgfVxuICBjb25zdCBvYmogPSByYXcgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj47XG4gIGNvbnN0IGNvbXBsZXRlZDogU2F2ZVByb2dyZXNzWydjb21wbGV0ZWQnXSA9IHt9O1xuICBpZiAob2JqLmNvbXBsZXRlZCAmJiB0eXBlb2Ygb2JqLmNvbXBsZXRlZCA9PT0gJ29iamVjdCcpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhvYmouY29tcGxldGVkIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgY29uc3QgaWQgPSBOdW1iZXIoayk7XG4gICAgICBpZiAoIU51bWJlci5pc0Zpbml0ZShpZCkgfHwgIXYgfHwgdHlwZW9mIHYgIT09ICdvYmplY3QnKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGVudHJ5ID0gdiBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgICAgIGNvbXBsZXRlZFtpZF0gPSB7XG4gICAgICAgIHN0YXJzOiBOdW1iZXIuaXNGaW5pdGUoZW50cnkuc3RhcnMpID8gTWF0aC5tYXgoMSwgTWF0aC5taW4oMywgTnVtYmVyKGVudHJ5LnN0YXJzKSkpIDogMSxcbiAgICAgICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUoZW50cnkuYmVzdFNjb3JlKSA/IE1hdGgubWF4KDAsIE51bWJlcihlbnRyeS5iZXN0U2NvcmUpKSA6IDAsXG4gICAgICAgIGJlc3RUaW1lU2VjOiBOdW1iZXIuaXNGaW5pdGUoZW50cnkuYmVzdFRpbWVTZWMpID8gTWF0aC5tYXgoMCwgTnVtYmVyKGVudHJ5LmJlc3RUaW1lU2VjKSkgOiAwLFxuICAgICAgfTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGNvbXBsZXRlZCxcbiAgICB0b3RhbFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUob2JqLnRvdGFsU2NvcmUpID8gTWF0aC5tYXgoMCwgTnVtYmVyKG9iai50b3RhbFNjb3JlKSkgOiAwLFxuICAgIG11dGVkOiBCb29sZWFuKG9iai5tdXRlZCksXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRQcm9ncmVzcygpOiBTYXZlUHJvZ3Jlc3Mge1xuICByZXR1cm4gY2FjaGVkUHJvZ3Jlc3M7XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBoeWRyYXRlUHJvZ3Jlc3MoKTogUHJvbWlzZTxTYXZlUHJvZ3Jlc3M+IHtcbiAgdHJ5IHtcbiAgICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgaWYgKHN0b3JhZ2UpIHtcbiAgICAgIGNvbnN0IHJhdyA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHN0b3JhZ2UuZ2V0KFNUT1JBR0VfS0VZLCBudWxsKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgODAwKSksXG4gICAgICBdKTtcbiAgICAgIGNhY2hlZFByb2dyZXNzID0gc2FuaXRpemVQcm9ncmVzcyhyYXcpO1xuICAgICAgcmV0dXJuIGNhY2hlZFByb2dyZXNzO1xuICAgIH1cbiAgICB0cnkge1xuICAgICAgY29uc3QgdGV4dCA9IHdpbmRvdy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oU1RPUkFHRV9LRVkpO1xuICAgICAgaWYgKHRleHQpIHtcbiAgICAgICAgY2FjaGVkUHJvZ3Jlc3MgPSBzYW5pdGl6ZVByb2dyZXNzKEpTT04ucGFyc2UodGV4dCkpO1xuICAgICAgICByZXR1cm4gY2FjaGVkUHJvZ3Jlc3M7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICBjb25zdCBtZW0gPSBtZW1vcnlGYWxsYmFjay5nZXQoU1RPUkFHRV9LRVkpO1xuICAgICAgaWYgKG1lbSkge1xuICAgICAgICBjYWNoZWRQcm9ncmVzcyA9IHNhbml0aXplUHJvZ3Jlc3MobWVtKTtcbiAgICAgIH1cbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIEtlZXAgZGVmYXVsdCBwcm9ncmVzcyBvbiBlcnJvclxuICB9XG4gIHJldHVybiBjYWNoZWRQcm9ncmVzcztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHNhdmVQcm9ncmVzcyhuZXh0OiBTYXZlUHJvZ3Jlc3MpOiB2b2lkIHtcbiAgY2FjaGVkUHJvZ3Jlc3MgPSBzYW5pdGl6ZVByb2dyZXNzKG5leHQpO1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgc3RvcmFnZS5zZXQoU1RPUkFHRV9LRVksIGNhY2hlZFByb2dyZXNzKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgcmV0dXJuO1xuICB9XG4gIG1lbW9yeUZhbGxiYWNrLnNldChTVE9SQUdFX0tFWSwgc3RydWN0dXJlZENsb25lKGNhY2hlZFByb2dyZXNzKSk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZT8uc2V0SXRlbShTVE9SQUdFX0tFWSwgSlNPTi5zdHJpbmdpZnkoY2FjaGVkUHJvZ3Jlc3MpKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gU2FuZGJveGVkIGlmcmFtZSB3aXRob3V0IHBpbGxvd2ZvcnQgc3RvcmFnZVxuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWNvcmRMZXZlbENvbXBsZXRpb24oXG4gIGxldmVsSWQ6IG51bWJlcixcbiAgc3RhcnM6IG51bWJlcixcbiAgc2NvcmU6IG51bWJlcixcbiAgdGltZVNlYzogbnVtYmVyXG4pOiBTYXZlUHJvZ3Jlc3Mge1xuICBjb25zdCBwcmV2ID0gY2FjaGVkUHJvZ3Jlc3MuY29tcGxldGVkW2xldmVsSWRdO1xuICBjb25zdCBuZXh0Q29tcGxldGVkID0ge1xuICAgIC4uLmNhY2hlZFByb2dyZXNzLmNvbXBsZXRlZCxcbiAgICBbbGV2ZWxJZF06IHtcbiAgICAgIHN0YXJzOiBNYXRoLm1heChwcmV2Py5zdGFycyA/PyAwLCBzdGFycyksXG4gICAgICBiZXN0U2NvcmU6IE1hdGgubWF4KHByZXY/LmJlc3RTY29yZSA/PyAwLCBzY29yZSksXG4gICAgICBiZXN0VGltZVNlYzogcHJldiA/IE1hdGgubWluKHByZXYuYmVzdFRpbWVTZWMsIHRpbWVTZWMpIDogdGltZVNlYyxcbiAgICB9LFxuICB9O1xuICBsZXQgdG90YWxTY29yZSA9IDA7XG4gIGZvciAoY29uc3QgaXRlbSBvZiBPYmplY3QudmFsdWVzKG5leHRDb21wbGV0ZWQpKSB7XG4gICAgdG90YWxTY29yZSArPSBpdGVtLmJlc3RTY29yZTtcbiAgfVxuICBjb25zdCB1cGRhdGVkOiBTYXZlUHJvZ3Jlc3MgPSB7XG4gICAgLi4uY2FjaGVkUHJvZ3Jlc3MsXG4gICAgY29tcGxldGVkOiBuZXh0Q29tcGxldGVkLFxuICAgIHRvdGFsU2NvcmUsXG4gIH07XG4gIHNhdmVQcm9ncmVzcyh1cGRhdGVkKTtcbiAgcmV0dXJuIHVwZGF0ZWQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKCk6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmICghc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHJldHVybiAoKSA9PiB7fTtcbiAgfVxuICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKCgpID0+ICh7IFtTVE9SQUdFX0tFWV06IGNhY2hlZFByb2dyZXNzIH0pLCB7XG4gICAgaW50ZXJ2YWxNczogMTIwMDAsXG4gIH0pO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGdldFByb2dyZXNzLCBzYXZlUHJvZ3Jlc3MgfSBmcm9tICcuL3BsYXRmb3JtJztcblxuZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAndHJvd2VsX3RpY2snXG4gIHwgJ2Jsb29tX3BvcCdcbiAgfCAncm90YXRlX3dob29zaCdcbiAgfCAndXByb290J1xuICB8ICdlcnJvcl90aHVkJ1xuICB8ICdmb3VudGFpbl9ydXNoJ1xuICB8ICd1aV9jbGljayc7XG5cbmNsYXNzIEF1ZGlvTWFuYWdlciB7XG4gIHByaXZhdGUgYmdtOiBQaGFzZXIuU291bmQuQmFzZVNvdW5kIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdW5sb2NrZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuXG4gIHB1YmxpYyBpbml0RnJvbVByb2dyZXNzKCk6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBnZXRQcm9ncmVzcygpLm11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oc2NlbmU6IFBoYXNlci5TY2VuZSk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIGNvbnN0IHNvdW5kTWdyID0gc2NlbmUuc291bmQgYXMgUGhhc2VyLlNvdW5kLldlYkF1ZGlvU291bmRNYW5hZ2VyO1xuICAgIGlmIChzb3VuZE1ncj8uY29udGV4dCAmJiBzb3VuZE1nci5jb250ZXh0LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgc291bmRNZ3IuY29udGV4dC5yZXN1bWUoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5iZ20gJiYgc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKCdnYXJkZW5fdGhlbWUnKSkge1xuICAgICAgdGhpcy5iZ20gPSBzY2VuZS5zb3VuZC5hZGQoJ2dhcmRlbl90aGVtZScsIHtcbiAgICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgICAgdm9sdW1lOiB0aGlzLm11dGVkID8gMCA6IDAuMjgsXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuYmdtICYmICF0aGlzLmJnbS5pc1BsYXlpbmcgJiYgIXRoaXMubXV0ZWQpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBJZ25vcmUgYXV0b3BsYXkgcmVzdHJpY3Rpb25zIGJlZm9yZSBnZXN0dXJlXG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoc2NlbmU6IFBoYXNlci5TY2VuZSk6IGJvb2xlYW4ge1xuICAgIHRoaXMubXV0ZWQgPSAhdGhpcy5tdXRlZDtcbiAgICBjb25zdCBwcm9nID0gZ2V0UHJvZ3Jlc3MoKTtcbiAgICBzYXZlUHJvZ3Jlc3MoeyAuLi5wcm9nLCBtdXRlZDogdGhpcy5tdXRlZCB9KTtcbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIGlmICh0aGlzLm11dGVkKSB7XG4gICAgICAgIHRoaXMuYmdtLnBhdXNlKCk7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMudW5sb2NrZWQpIHtcbiAgICAgICAgaWYgKHRoaXMuYmdtLmlzUGF1c2VkKSB7XG4gICAgICAgICAgdGhpcy5iZ20ucmVzdW1lKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgICB9XG4gICAgICAgICh0aGlzLmJnbSBhcyBQaGFzZXIuU291bmQuV2ViQXVkaW9Tb3VuZCkuc2V0Vm9sdW1lPy4oMC4yOCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICghdGhpcy5tdXRlZCAmJiB0aGlzLnVubG9ja2VkKSB7XG4gICAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKHNjZW5lKTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChzY2VuZTogUGhhc2VyLlNjZW5lLCBrZXk6IFNmeEtleSwgdm9sdW1lID0gMC42NSwgZGV0dW5lID0gMCk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgaWYgKCFzY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoa2V5KSkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBzY2VuZS5zb3VuZC5wbGF5KGtleSwgeyB2b2x1bWUsIGRldHVuZSB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNhZmUgbm8tb3AgaWYgYXVkaW8gY29udGV4dCBpcyB1bmF2YWlsYWJsZVxuICAgIH1cbiAgfVxufVxuXG5leHBvcnQgY29uc3QgYXVkaW9NYW5hZ2VyID0gbmV3IEF1ZGlvTWFuYWdlcigpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IENPVVJUWUFSRF9MRVZFTFMgfSBmcm9tICcuLi9sZXZlbHMnO1xuaW1wb3J0IHsgZ2V0UHJvZ3Jlc3MgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBzeW5jR2FtZVN0YXRlIH0gZnJvbSAnLi4vc3RhdGVCcmlkZ2UnO1xuXG5pbnRlcmZhY2UgQW1iaWVudFZpc2l0b3Ige1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIGJhc2VYOiBudW1iZXI7XG4gIGJhc2VZOiBudW1iZXI7XG4gIGFtcFg6IG51bWJlcjtcbiAgYW1wWTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgVGl0bGVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgX3N0YXJ0aW5nID0gZmFsc2U7XG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdmlnbmV0dGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIHVpQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB2aXNpdG9yczogQW1iaWVudFZpc2l0b3JbXSA9IFtdO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdUaXRsZVNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLl9zdGFydGluZyA9IGZhbHNlO1xuICAgIHRoaXMudmlzaXRvcnMgPSBbXTtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBzeW5jR2FtZVN0YXRlKHtcbiAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgIHNjb3JlOiBnZXRQcm9ncmVzcygpLnRvdGFsU2NvcmUsXG4gICAgICBsZXZlbElkOiAxLFxuICAgICAgbGV2ZWxOYW1lOiBDT1VSVFlBUkRfTEVWRUxTWzBdLm5hbWUsXG4gICAgICBwbGFjZWRCZWRzOiAwLFxuICAgICAgdG90YWxQYWNrZXRzOiBDT1VSVFlBUkRfTEVWRUxTWzBdLnBhY2tldHMubGVuZ3RoLFxuICAgICAgZmlsbGVkVGlsZXM6IDAsXG4gICAgICB0b3RhbFNvaWxUaWxlczogMjQsXG4gICAgICBmb3VudGFpbkFjdGl2ZTogZmFsc2UsXG4gICAgICBzZWxlY3RlZFBhY2tldElkOiBudWxsLFxuICAgICAgbGFzdEVxdWF0aW9uOiAnJyxcbiAgICB9KTtcblxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndGl0bGVfZ2FyZGVuJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy52aWduZXR0ZSA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMCwgMTAsIDB4MTAyMDE0LCAwLjM0KS5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIEFtYmllbnQgZmx1dHRlcmluZyBidXR0ZXJmbGllcyAmIHNvbmdiaXJkIG92ZXIgdGhlIHN1bmxpdCBnYXJkZW5cbiAgICBjb25zdCBzcGVjcyA9IFtcbiAgICAgIHsgZnJhbWU6IDAsIHJ4OiAwLjIyLCByeTogMC4zMiwgYXg6IDQ4LCBheTogMjIsIHNwZWVkOiAxLjMgfSxcbiAgICAgIHsgZnJhbWU6IDAsIHJ4OiAwLjc4LCByeTogMC4yOCwgYXg6IDU1LCBheTogMjYsIHNwZWVkOiAxLjE1IH0sXG4gICAgICB7IGZyYW1lOiAxLCByeDogMC43Miwgcnk6IDAuNzIsIGF4OiA2MiwgYXk6IDI0LCBzcGVlZDogMC45NSB9LFxuICAgICAgeyBmcmFtZTogMCwgcng6IDAuMjgsIHJ5OiAwLjc0LCBheDogNDQsIGF5OiAxOCwgc3BlZWQ6IDEuNDUgfSxcbiAgICBdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3BlY3MubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHMgPSBzcGVjc1tpXTtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGQuc3ByaXRlKDAsIDAsICd3aWxkbGlmZV9zaGVldCcsIHMuZnJhbWUpLnNldFNjYWxlKDAuMTgpLnNldERlcHRoKDMpO1xuICAgICAgdGhpcy52aXNpdG9ycy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBzcCxcbiAgICAgICAgYmFzZVg6IHMucngsXG4gICAgICAgIGJhc2VZOiBzLnJ5LFxuICAgICAgICBhbXBYOiBzLmF4LFxuICAgICAgICBhbXBZOiBzLmF5LFxuICAgICAgICBzcGVlZDogcy5zcGVlZCxcbiAgICAgICAgcGhhc2U6IGkgKiAxLjcsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICB0aGlzLnVpQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLmJ1aWxkVGl0bGVVSSgpO1xuXG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcblxuICAgIC8vIEtleWJvYXJkIHF1aWNrLXN0YXJ0XG4gICAgY29uc3Qgb25LZXkgPSAoZXY6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGlmIChldi5jb2RlID09PSAnRW50ZXInIHx8IGV2LmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgdGhpcy5zdGFydE5leHRDb3VydHlhcmQoKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgb25LZXkpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub2ZmKCdrZXlkb3duJywgb25LZXkpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRpdGxlVUkoKTogdm9pZCB7XG4gICAgdGhpcy51aUNvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSB3IDwgNjQwIHx8IGggPCA0NjA7XG5cbiAgICAvLyBXYXJtIGJvdGFuaWNhbCBwYXJjaG1lbnQgY3Jlc3QgYmFja2luZ1xuICAgIGNvbnN0IHBhbmVsVyA9IE1hdGgubWluKGNvbXBhY3QgPyB3IC0gMzIgOiA1NjAsIHcgLSAyOCk7XG4gICAgY29uc3QgcGFuZWxIID0gY29tcGFjdCA/IDI1MCA6IDMwMDtcblxuICAgIGNvbnN0IHNoYWRvdyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgc2hhZG93LmZpbGxTdHlsZSgweDBjMTgwZiwgMC41NSk7XG4gICAgc2hhZG93LmZpbGxSb3VuZGVkUmVjdCgtcGFuZWxXIC8gMiArIDYsIC1wYW5lbEggLyAyICsgOCwgcGFuZWxXLCBwYW5lbEgsIDIwKTtcbiAgICB0aGlzLnVpQ29udGFpbmVyLmFkZChzaGFkb3cpO1xuXG4gICAgY29uc3QgZnJhbWUgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGZyYW1lLmZpbGxTdHlsZSgweDIxM2EyNywgMC45Mik7XG4gICAgZnJhbWUuZmlsbFJvdW5kZWRSZWN0KC1wYW5lbFcgLyAyLCAtcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDIwKTtcbiAgICBmcmFtZS5saW5lU3R5bGUoNCwgMHhkOWI4NmMsIDEpO1xuICAgIGZyYW1lLnN0cm9rZVJvdW5kZWRSZWN0KC1wYW5lbFcgLyAyLCAtcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDIwKTtcbiAgICBmcmFtZS5saW5lU3R5bGUoMS41LCAweDhkYjg4NiwgMC42NSk7XG4gICAgZnJhbWUuc3Ryb2tlUm91bmRlZFJlY3QoLXBhbmVsVyAvIDIgKyA4LCAtcGFuZWxIIC8gMiArIDgsIHBhbmVsVyAtIDE2LCBwYW5lbEggLSAxNiwgMTQpO1xuICAgIHRoaXMudWlDb250YWluZXIuYWRkKGZyYW1lKTtcblxuICAgIC8vIEdhcmRlbmVyIGVtYmxlbSBiZXNpZGUgdGhlIHRpdGxlXG4gICAgY29uc3QgZW1ibGVtID0gdGhpcy5hZGQuaW1hZ2UoMCwgLXBhbmVsSCAvIDIgKyAoY29tcGFjdCA/IDQyIDogNTIpLCAnZ2FyZGVuZXInKVxuICAgICAgLnNldFNjYWxlKGNvbXBhY3QgPyAwLjIyIDogMC4yNyk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQoZW1ibGVtKTtcblxuICAgIGNvbnN0IHRpdGxlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgY29tcGFjdCA/IC0zMiA6IC0zNiwgJ0FSUkFZIEFSQ0hJVEVDVCcsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjZweCcgOiAnMzhweCcsXG4gICAgICBjb2xvcjogJyNmZGY2ZTMnLFxuICAgICAgc3Ryb2tlOiAnIzE0MjYxOCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQodGl0bGVUZXh0KTtcblxuICAgIGNvbnN0IHN1YnRpdGxlID0gdGhpcy5hZGQudGV4dCgwLCBjb21wYWN0ID8gNCA6IDEwLCAnUm95YWwgQm90YW5pY2FsIEdhcmRlbiAgXHUyMDIyICBSb3dzIFx1MDBENyBDb2x1bW5zJywge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE0cHgnIDogJzE3cHgnLFxuICAgICAgY29sb3I6ICcjZTVkNGExJyxcbiAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnVpQ29udGFpbmVyLmFkZChzdWJ0aXRsZSk7XG5cbiAgICAvLyBQcmltYXJ5IFBMQVkgYnV0dG9uIChlbnRlcnMgbmV4dCB1bmNvbXBsZXRlZCBjb3VydHlhcmQgaW1tZWRpYXRlbHkpXG4gICAgY29uc3QgcGxheUJ0blkgPSBjb21wYWN0ID8gNTQgOiA2ODtcbiAgICBjb25zdCBwbGF5QnRuVyA9IGNvbXBhY3QgPyAyMDAgOiAyMzA7XG4gICAgY29uc3QgcGxheUJ0bkggPSBjb21wYWN0ID8gNDggOiA1NDtcbiAgICBjb25zdCBwbGF5QnRuID0gdGhpcy5jcmVhdGVEaWVnZXRpY0J1dHRvbigwLCBwbGF5QnRuWSwgcGxheUJ0blcsIHBsYXlCdG5ILCAnUExBWSBHQVJERU4nLCAweDNiOGM0YywgMHhmMmM5NmIsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnROZXh0Q291cnR5YXJkKCk7XG4gICAgfSk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQocGxheUJ0bik7XG5cbiAgICAvLyBTZWNvbmRhcnkgRVNUQVRFIE1BUCBidXR0b25cbiAgICBjb25zdCBtYXBCdG5ZID0gY29tcGFjdCA/IDEwMiA6IDEyNDtcbiAgICBjb25zdCBtYXBCdG5XID0gY29tcGFjdCA/IDE3MCA6IDE5MDtcbiAgICBjb25zdCBtYXBCdG5IID0gMzg7XG4gICAgY29uc3QgbWFwQnRuID0gdGhpcy5jcmVhdGVEaWVnZXRpY0J1dHRvbigwLCBtYXBCdG5ZLCBtYXBCdG5XLCBtYXBCdG5ILCAnRVNUQVRFIE1BUCcsIDB4MmQ0ZTM4LCAweGI4ZDRiMiwgKCkgPT4ge1xuICAgICAgdGhpcy5vcGVuRXN0YXRlTWFwKCk7XG4gICAgfSwgY29tcGFjdCA/ICcxNHB4JyA6ICcxNXB4Jyk7XG4gICAgdGhpcy51aUNvbnRhaW5lci5hZGQobWFwQnRuKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRGllZ2V0aWNCdXR0b24oXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgZmlsbENvbG9yOiBudW1iZXIsXG4gICAgYm9yZGVyQ29sb3I6IG51bWJlcixcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkLFxuICAgIGZvbnRTaXplID0gJzE4cHgnXG4gICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGRyYXcgPSAoaG92ZXJlZDogYm9vbGVhbikgPT4ge1xuICAgICAgYmcuY2xlYXIoKTtcbiAgICAgIGJnLmZpbGxTdHlsZSgweDBiMTYwZCwgMC40NSk7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIgKyA0LCB3LCBoLCAxMik7XG4gICAgICBiZy5maWxsU3R5bGUoaG92ZXJlZCA/IFBoYXNlci5EaXNwbGF5LkNvbG9yLkludGVnZXJUb0NvbG9yKGZpbGxDb2xvcikuYnJpZ2h0ZW4oMTYpLmNvbG9yIDogZmlsbENvbG9yLCAxKTtcbiAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTIpO1xuICAgICAgYmcubGluZVN0eWxlKDIuNSwgYm9yZGVyQ29sb3IsIDEpO1xuICAgICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEyKTtcbiAgICB9O1xuICAgIGRyYXcoZmFsc2UpO1xuXG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZSxcbiAgICAgIGNvbG9yOiAnI2ZmZmRmNScsXG4gICAgICBzdHJva2U6ICcjMTUyOTFhJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGhpdCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCB3LCBoLCAweDAwMDAwMCwgMCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGhpdC5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICBkcmF3KHRydWUpO1xuICAgICAgYy5zZXRTY2FsZSgxLjAzKTtcbiAgICB9KTtcbiAgICBoaXQub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICBkcmF3KGZhbHNlKTtcbiAgICAgIGMuc2V0U2NhbGUoMS4wKTtcbiAgICB9KTtcbiAgICBoaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgYy5zZXRTY2FsZSgwLjk3KTtcbiAgICAgIG9uQ2xpY2soKTtcbiAgICB9KTtcblxuICAgIGMuYWRkKFtiZywgdHh0LCBoaXRdKTtcbiAgICByZXR1cm4gYztcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnROZXh0Q291cnR5YXJkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLl9zdGFydGluZykgcmV0dXJuO1xuICAgIHRoaXMuX3N0YXJ0aW5nID0gdHJ1ZTtcbiAgICBhdWRpb01hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3VpX2NsaWNrJywgMC42NSk7XG5cbiAgICBjb25zdCBwcm9nID0gZ2V0UHJvZ3Jlc3MoKTtcbiAgICBjb25zdCBuZXh0TGV2ZWwgPSBDT1VSVFlBUkRfTEVWRUxTLmZpbmQoKGwpID0+ICFwcm9nLmNvbXBsZXRlZFtsLmlkXSkgPz8gQ09VUlRZQVJEX0xFVkVMU1swXTtcbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdDb3VydHlhcmRTY2VuZScsIHsgbGV2ZWxJZDogbmV4dExldmVsLmlkIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvcGVuRXN0YXRlTWFwKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLl9zdGFydGluZykgcmV0dXJuO1xuICAgIHRoaXMuX3N0YXJ0aW5nID0gdHJ1ZTtcbiAgICBhdWRpb01hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3VpX2NsaWNrJywgMC42NSk7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnRXN0YXRlTWFwU2NlbmUnKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNjZW5lLmlzQWN0aXZlKCdUaXRsZVNjZW5lJykpIHJldHVybjtcbiAgICB0aGlzLmJ1aWxkVGl0bGVVSSgpO1xuICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZy5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKHNjYWxlKTtcbiAgICB0aGlzLnZpZ25ldHRlLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2l6ZSh3LCBoKTtcbiAgICB0aGlzLnVpQ29udGFpbmVyLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMik7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZGVsdGEgLyAxMDAwO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBmb3IgKGNvbnN0IHYgb2YgdGhpcy52aXNpdG9ycykge1xuICAgICAgY29uc3QgdCA9IHRoaXMuZWxhcHNlZCAqIHYuc3BlZWQgKyB2LnBoYXNlO1xuICAgICAgY29uc3QgbnggPSB3ICogdi5iYXNlWCArIE1hdGguY29zKHQpICogdi5hbXBYO1xuICAgICAgY29uc3QgbnkgPSBoICogdi5iYXNlWSArIE1hdGguc2luKHQgKiAxLjQpICogdi5hbXBZO1xuICAgICAgY29uc3QgZHggPSAtTWF0aC5zaW4odCkgKiB2LmFtcFggKiB2LnNwZWVkO1xuICAgICAgY29uc3QgZHkgPSBNYXRoLmNvcyh0ICogMS40KSAqIHYuYW1wWSAqIHYuc3BlZWQgKiAxLjQ7XG4gICAgICB2LnNwcml0ZS5zZXRQb3NpdGlvbihueCwgbnkpO1xuICAgICAgdi5zcHJpdGUuc2V0Um90YXRpb24oTWF0aC5hdGFuMihkeSwgZHgpICsgTWF0aC5QSSAvIDIpO1xuICAgICAgY29uc3Qgd2luZ0ZsdXR0ZXIgPSAwLjE2ICsgTWF0aC5hYnMoTWF0aC5zaW4odGhpcy5lbGFwc2VkICogOSArIHYucGhhc2UpKSAqIDAuMDQ7XG4gICAgICB2LnNwcml0ZS5zZXRTY2FsZSh3aW5nRmx1dHRlciwgMC4xOCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBDb3VydHlhcmRMZXZlbCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ09VUlRZQVJEX0xFVkVMUzogcmVhZG9ubHkgQ291cnR5YXJkTGV2ZWxbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIG5hbWU6ICdTdW5saXQgVGVycmFjZScsXG4gICAgc3VidGl0bGU6ICdSZWN0YW5ndWxhciBBcnJheXMnLFxuICAgIHBhclNlY29uZHM6IDQ1LFxuICAgIG1hcFg6IDAuMTksXG4gICAgbWFwWTogMC4yNyxcbiAgICBleHRlcm5hbEZvdW50YWluOiB0cnVlLFxuICAgIGdyaWQ6IFtcbiAgICAgICcuLi4uLi4nLFxuICAgICAgJy4uLi4uLicsXG4gICAgICAnLi4uLi4uJyxcbiAgICAgICcuLi4uLi4nLFxuICAgIF0sXG4gICAgcGFja2V0czogW1xuICAgICAgeyBpZDogJ3AxJywgc2VlZHM6IDEyLCBmbG93ZXI6IDAsIGhpbnQ6ICczIFx1MDBENyA0JyB9LFxuICAgICAgeyBpZDogJ3AyJywgc2VlZHM6IDEyLCBmbG93ZXI6IDEsIGhpbnQ6ICczIFx1MDBENyA0JyB9LFxuICAgIF0sXG4gICAgdGlwOiAnRHJhZyBhIHJlY3RhbmdsZSBvZiByb3dzIFx1MDBENyBjb2x1bW5zIHRvIG1hdGNoIHRoZSBzZWVkIHBhY2tldCEnLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgbmFtZTogJ1RoZSBOYXJyb3cgV2FsaycsXG4gICAgc3VidGl0bGU6ICdGbGlwIDkwXHUwMEIwIHRvIEZpdCcsXG4gICAgcGFyU2Vjb25kczogNTUsXG4gICAgbWFwWDogMC40OCxcbiAgICBtYXBZOiAwLjI1LFxuICAgIGdyaWQ6IFtcbiAgICAgICcuLkguLi4uJyxcbiAgICAgICcuLkguLi4uJyxcbiAgICAgICcuLkguLi4uJyxcbiAgICAgICcuLkguLi4uJyxcbiAgICAgICcuLkYuLi4uJyxcbiAgICBdLFxuICAgIHBhY2tldHM6IFtcbiAgICAgIHsgaWQ6ICdwMScsIHNlZWRzOiAxMCwgZmxvd2VyOiAyLCBoaW50OiAnNSBcdTAwRDcgMicgfSxcbiAgICAgIHsgaWQ6ICdwMicsIHNlZWRzOiAxMiwgZmxvd2VyOiA0LCBoaW50OiAnMyBcdTAwRDcgNCcgfSxcbiAgICAgIHsgaWQ6ICdwMycsIHNlZWRzOiA4LCBmbG93ZXI6IDUsIGhpbnQ6ICcyIFx1MDBENyA0JyB9LFxuICAgIF0sXG4gICAgdGlwOiAnTmFycm93IGhlZGdlIGFsbGV5ISBQcmVzcyBSIG9yIFNwYWNlIHRvIHJvdGF0ZSAyIFx1MDBENyA1IGludG8gNSBcdTAwRDcgMi4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgbmFtZTogJ1R3aW4gUGlsbGFycycsXG4gICAgc3VidGl0bGU6ICczIFx1MDBENyA2ID0gNiBcdTAwRDcgMycsXG4gICAgcGFyU2Vjb25kczogNjUsXG4gICAgbWFwWDogMC4zNSxcbiAgICBtYXBZOiAwLjU2LFxuICAgIGdyaWQ6IFtcbiAgICAgICcuLi4uLi4uLi4nLFxuICAgICAgJy4uLi4uLi4uLicsXG4gICAgICAnLi4uLi4uLi4uJyxcbiAgICAgICdQRlAuLi4uLi4nLFxuICAgICAgJ1BVUC4uLi4uLicsXG4gICAgICAnUFVQLi4uLi4uJyxcbiAgICBdLFxuICAgIHBhY2tldHM6IFtcbiAgICAgIHsgaWQ6ICdwMScsIHNlZWRzOiAxOCwgZmxvd2VyOiAwLCBoaW50OiAnMyBcdTAwRDcgNicgfSxcbiAgICAgIHsgaWQ6ICdwMicsIHNlZWRzOiAxOCwgZmxvd2VyOiAzLCBoaW50OiAnNiBcdTAwRDcgMycgfSxcbiAgICAgIHsgaWQ6ICdwMycsIHNlZWRzOiA5LCBmbG93ZXI6IDEsIGhpbnQ6ICczIFx1MDBENyAzJyB9LFxuICAgIF0sXG4gICAgdGlwOiAnQm90aCAzIFx1MDBENyA2IGFuZCA2IFx1MDBENyAzIGhvbGQgMTggc2VlZHMhIFJvdGF0ZSB0byBmaXQgdGhlIHJpZ2h0IHdpbmcuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIG5hbWU6ICdCb3h3b29kIE1hemUnLFxuICAgIHN1YnRpdGxlOiAnMiBcdTAwRDcgNiAmIDYgXHUwMEQ3IDInLFxuICAgIHBhclNlY29uZHM6IDc1LFxuICAgIG1hcFg6IDAuMTYsXG4gICAgbWFwWTogMC43NCxcbiAgICBncmlkOiBbXG4gICAgICAnLi4uLi5ILi4nLFxuICAgICAgJy4uLi4uSC4uJyxcbiAgICAgICcuLi4uLkguLicsXG4gICAgICAnSEhGSEhILi4nLFxuICAgICAgJy4uLi4uLi4uJyxcbiAgICAgICcuLi4uLi4uLicsXG4gICAgXSxcbiAgICBwYWNrZXRzOiBbXG4gICAgICB7IGlkOiAncDEnLCBzZWVkczogMTUsIGZsb3dlcjogMiwgaGludDogJzMgXHUwMEQ3IDUnIH0sXG4gICAgICB7IGlkOiAncDInLCBzZWVkczogMTIsIGZsb3dlcjogNCB9LFxuICAgICAgeyBpZDogJ3AzJywgc2VlZHM6IDEyLCBmbG93ZXI6IDEgfSxcbiAgICBdLFxuICAgIHRpcDogJ05vdGljZSBob3cgMiBcdTAwRDcgNiBhbmQgNiBcdTAwRDcgMiB0aWxlIHRoZSBib3R0b20gYW5kIHJpZ2h0IGNvcnJpZG9ycyEnLFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgbmFtZTogJ1Jvc2V3b29kIENsb2lzdGVyJyxcbiAgICBzdWJ0aXRsZTogJ0ZvdXItQmVkIENvdXJ0eWFyZCcsXG4gICAgcGFyU2Vjb25kczogODUsXG4gICAgbWFwWDogMC40OSxcbiAgICBtYXBZOiAwLjc5LFxuICAgIGdyaWQ6IFtcbiAgICAgICcuLi4uSC4uLi4nLFxuICAgICAgJy4uLi5ILi4uLicsXG4gICAgICAnLi4uLkguLi4uJyxcbiAgICAgICcuLi4uRi4uLi4nLFxuICAgICAgJ0hISEhQLi4uLicsXG4gICAgICAnLi4uLi4uLi4uJyxcbiAgICAgICcuLi4uLi4uLi4nLFxuICAgIF0sXG4gICAgcGFja2V0czogW1xuICAgICAgeyBpZDogJ3AxJywgc2VlZHM6IDE2LCBmbG93ZXI6IDAgfSxcbiAgICAgIHsgaWQ6ICdwMicsIHNlZWRzOiAyMCwgZmxvd2VyOiAzIH0sXG4gICAgICB7IGlkOiAncDMnLCBzZWVkczogMTIsIGZsb3dlcjogNSB9LFxuICAgICAgeyBpZDogJ3A0Jywgc2VlZHM6IDYsIGZsb3dlcjogMSB9LFxuICAgIF0sXG4gICAgdGlwOiAnRmlsbCBldmVyeSBjb3JuZXIgd2l0aCB6ZXJvIHVucGxhbnRlZCBnYXBzIHRvIHdha2UgdGhlIGZvdW50YWluLicsXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICBuYW1lOiAnU3VuZGlhbCBDb3VydCcsXG4gICAgc3VidGl0bGU6ICdDb21tdXRhdGl2ZSBXaW5ncycsXG4gICAgcGFyU2Vjb25kczogOTUsXG4gICAgbWFwWDogMC44NCxcbiAgICBtYXBZOiAwLjc2LFxuICAgIGdyaWQ6IFtcbiAgICAgICcuLi4uLlAuLi4nLFxuICAgICAgJy4uLi4uUC4uLicsXG4gICAgICAnLi4uLi5QLi4uJyxcbiAgICAgICdISEZISFAuLi4nLFxuICAgICAgJy4uLi4uUC4uLicsXG4gICAgICAnLi4uLi5VLi4uJyxcbiAgICAgICcuLi4uLlUuLi4nLFxuICAgIF0sXG4gICAgcGFja2V0czogW1xuICAgICAgeyBpZDogJ3AxJywgc2VlZHM6IDE1LCBmbG93ZXI6IDQgfSxcbiAgICAgIHsgaWQ6ICdwMicsIHNlZWRzOiAyMSwgZmxvd2VyOiAyIH0sXG4gICAgICB7IGlkOiAncDMnLCBzZWVkczogOSwgZmxvd2VyOiAxIH0sXG4gICAgICB7IGlkOiAncDQnLCBzZWVkczogNiwgZmxvd2VyOiAzIH0sXG4gICAgXSxcbiAgICB0aXA6ICdDb3VudCB0aGUgdGFsbCByaWdodCBnYXJkZW4gKDcgXHUwMEQ3IDMgPSAyMSkgYW5kIHNwbGl0IHRoZSBsb3dlciBwbG90IScsXG4gIH0sXG4gIHtcbiAgICBpZDogNyxcbiAgICBuYW1lOiAnR3JhbmQgQ29uc2VydmF0b3J5JyxcbiAgICBzdWJ0aXRsZTogJ01hc3RlciBBcmNoaXRlY3QnLFxuICAgIHBhclNlY29uZHM6IDExNSxcbiAgICBtYXBYOiAwLjgwLFxuICAgIG1hcFk6IDAuMjksXG4gICAgZ3JpZDogW1xuICAgICAgJy4uLi4uLkguLi4nLFxuICAgICAgJy4uLi4uLkguLi4nLFxuICAgICAgJy4uLi4uLkguLi4nLFxuICAgICAgJy4uLi4uLkguLi4nLFxuICAgICAgJ1BQRlBQUEguLi4nLFxuICAgICAgJy4uLi4uLkguLi4nLFxuICAgICAgJy4uLi4uLi4uLi4nLFxuICAgICAgJy4uLi4uLi4uLi4nLFxuICAgIF0sXG4gICAgcGFja2V0czogW1xuICAgICAgeyBpZDogJ3AxJywgc2VlZHM6IDI0LCBmbG93ZXI6IDAgfSxcbiAgICAgIHsgaWQ6ICdwMicsIHNlZWRzOiAxOCwgZmxvd2VyOiAzIH0sXG4gICAgICB7IGlkOiAncDMnLCBzZWVkczogMTIsIGZsb3dlcjogMSB9LFxuICAgICAgeyBpZDogJ3A0Jywgc2VlZHM6IDgsIGZsb3dlcjogMiB9LFxuICAgICAgeyBpZDogJ3A1Jywgc2VlZHM6IDYsIGZsb3dlcjogNSB9LFxuICAgIF0sXG4gICAgdGlwOiAnRml2ZSByb3lhbCBzZWVkIHBhY2tldHMhIFVzZSA0XHUwMEQ3NiwgNlx1MDBENzMsIDJcdTAwRDc2LCAyXHUwMEQ3NCwgYW5kIDFcdTAwRDc2LicsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gY291bnRTb2lsVGlsZXMobGV2ZWw6IENvdXJ0eWFyZExldmVsKTogbnVtYmVyIHtcbiAgbGV0IGNvdW50ID0gMDtcbiAgZm9yIChjb25zdCByb3cgb2YgbGV2ZWwuZ3JpZCkge1xuICAgIGZvciAoY29uc3QgY2ggb2Ygcm93KSB7XG4gICAgICBpZiAoY2ggPT09ICcuJykgY291bnQrKztcbiAgICB9XG4gIH1cbiAgcmV0dXJuIGNvdW50O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0TGV2ZWxCeUlkKGlkOiBudW1iZXIpOiBDb3VydHlhcmRMZXZlbCB7XG4gIHJldHVybiBDT1VSVFlBUkRfTEVWRUxTLmZpbmQoKGwpID0+IGwuaWQgPT09IGlkKSA/PyBDT1VSVFlBUkRfTEVWRUxTWzBdO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0RmFjdG9yUGFpcnMocHJvZHVjdDogbnVtYmVyKTogQXJyYXk8W251bWJlciwgbnVtYmVyXT4ge1xuICBjb25zdCBwYWlyczogQXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbXTtcbiAgZm9yIChsZXQgciA9IDE7IHIgPD0gcHJvZHVjdDsgcisrKSB7XG4gICAgaWYgKHByb2R1Y3QgJSByID09PSAwKSB7XG4gICAgICBwYWlycy5wdXNoKFtyLCBwcm9kdWN0IC8gcl0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4gcGFpcnM7XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBHYW1lU3RhdGVTbmFwc2hvdCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgZ2FtZVN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCA9IHtcbiAgc2NyZWVuOiAndGl0bGUnLFxuICBzY29yZTogMCxcbiAgbGl2ZXM6IDMsXG4gIGxldmVsSWQ6IDEsXG4gIGxldmVsTmFtZTogJ1N1bmxpdCBUZXJyYWNlJyxcbiAgcGxhY2VkQmVkczogMCxcbiAgdG90YWxQYWNrZXRzOiAyLFxuICBmaWxsZWRUaWxlczogMCxcbiAgdG90YWxTb2lsVGlsZXM6IDI0LFxuICBmb3VudGFpbkFjdGl2ZTogZmFsc2UsXG4gIHNlbGVjdGVkUGFja2V0SWQ6IG51bGwsXG4gIGxhc3RFcXVhdGlvbjogJycsXG4gIHBsYXllcjogeyB4OiAwLCB5OiAwIH0sXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gc3luY0dhbWVTdGF0ZShwYXJ0aWFsOiBQYXJ0aWFsPEdhbWVTdGF0ZVNuYXBzaG90Pik6IHZvaWQge1xuICBPYmplY3QuYXNzaWduKGdhbWVTdGF0ZSwgcGFydGlhbCk7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgYXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgQ09VUlRZQVJEX0xFVkVMUyB9IGZyb20gJy4uL2xldmVscyc7XG5pbXBvcnQgeyBnZXRQcm9ncmVzcyB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IHN5bmNHYW1lU3RhdGUgfSBmcm9tICcuLi9zdGF0ZUJyaWRnZSc7XG5cbmV4cG9ydCBjbGFzcyBFc3RhdGVNYXBTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgX2xhdW5jaGluZyA9IGZhbHNlO1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBhdGhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbm9kZXNDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGh1ZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0VzdGF0ZU1hcFNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLl9sYXVuY2hpbmcgPSBmYWxzZTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgcHJvZyA9IGdldFByb2dyZXNzKCk7XG4gICAgc3luY0dhbWVTdGF0ZSh7XG4gICAgICBzY3JlZW46ICdtYXAnLFxuICAgICAgc2NvcmU6IHByb2cudG90YWxTY29yZSxcbiAgICAgIGZvdW50YWluQWN0aXZlOiBmYWxzZSxcbiAgICAgIGxhc3RFcXVhdGlvbjogJycsXG4gICAgfSk7XG5cbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2VzdGF0ZV9tYXAnKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnBhdGhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDIpO1xuICAgIHRoaXMubm9kZXNDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5odWRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTApO1xuXG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNjZW5lLmlzQWN0aXZlKCdFc3RhdGVNYXBTY2VuZScpKSByZXR1cm47XG4gICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSB3IDwgNzAwIHx8IGggPCA0NjA7XG4gICAgY29uc3QgbWFwU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShtYXBTY2FsZSk7XG5cbiAgICAvLyBDb21wdXRlIHZpc2libGUgbWFwIHJlY3Qgc28gbm9kZXMgc3RheSBzYWZlbHkgaW5zaWRlIHZpZXdwb3J0IG1hcmdpbnNcbiAgICBjb25zdCBtYXJnaW5YID0gY29tcGFjdCA/IDU0IDogNzY7XG4gICAgY29uc3QgdG9wU2FmZSA9IGNvbXBhY3QgPyA2NCA6IDgwO1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSBjb21wYWN0ID8gNDIgOiA1MjtcbiAgICBjb25zdCB1c2FibGVXID0gTWF0aC5tYXgoMjQwLCB3IC0gbWFyZ2luWCAqIDIpO1xuICAgIGNvbnN0IHVzYWJsZUggPSBNYXRoLm1heCgxODAsIGggLSB0b3BTYWZlIC0gYm90dG9tU2FmZSk7XG5cbiAgICBjb25zdCBub2RlUG9zaXRpb25zID0gQ09VUlRZQVJEX0xFVkVMUy5tYXAoKGx2bCkgPT4gKHtcbiAgICAgIGx2bCxcbiAgICAgIHg6IG1hcmdpblggKyBsdmwubWFwWCAqIHVzYWJsZVcsXG4gICAgICB5OiB0b3BTYWZlICsgbHZsLm1hcFkgKiB1c2FibGVILFxuICAgIH0pKTtcblxuICAgIC8vIERyYXcgZ29sZGVuIGRvdHRlZCBlc3RhdGUgdHJhaWwgYmV0d2VlbiBjb3VydHlhcmRzXG4gICAgdGhpcy5wYXRoR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgcHJvZyA9IGdldFByb2dyZXNzKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBub2RlUG9zaXRpb25zLmxlbmd0aCAtIDE7IGkrKykge1xuICAgICAgY29uc3QgYSA9IG5vZGVQb3NpdGlvbnNbaV07XG4gICAgICBjb25zdCBiID0gbm9kZVBvc2l0aW9uc1tpICsgMV07XG4gICAgICBjb25zdCBsaXQgPSBCb29sZWFuKHByb2cuY29tcGxldGVkW2EubHZsLmlkXSk7XG4gICAgICB0aGlzLnBhdGhHZngubGluZVN0eWxlKGNvbXBhY3QgPyAzIDogNCwgbGl0ID8gMHhmNWQwNmUgOiAweDI2M2IyOCwgbGl0ID8gMC45IDogMC42NSk7XG4gICAgICBjb25zdCBzdGVwcyA9IDE0O1xuICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPCBzdGVwczsgcyArPSAyKSB7XG4gICAgICAgIGNvbnN0IHQwID0gcyAvIHN0ZXBzO1xuICAgICAgICBjb25zdCB0MSA9IE1hdGgubWluKDEsIChzICsgMSkgLyBzdGVwcyk7XG4gICAgICAgIHRoaXMucGF0aEdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgdGhpcy5wYXRoR2Z4Lm1vdmVUbyhQaGFzZXIuTWF0aC5MaW5lYXIoYS54LCBiLngsIHQwKSwgUGhhc2VyLk1hdGguTGluZWFyKGEueSwgYi55LCB0MCkpO1xuICAgICAgICB0aGlzLnBhdGhHZngubGluZVRvKFBoYXNlci5NYXRoLkxpbmVhcihhLngsIGIueCwgdDEpLCBQaGFzZXIuTWF0aC5MaW5lYXIoYS55LCBiLnksIHQxKSk7XG4gICAgICAgIHRoaXMucGF0aEdmeC5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVidWlsZCBjb3VydHlhcmQgbWVkYWxsaW9uIG5vZGVzXG4gICAgdGhpcy5ub2Rlc0NvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgbmV4dFVuZmluaXNoZWQgPSBDT1VSVFlBUkRfTEVWRUxTLmZpbmQoKGwpID0+ICFwcm9nLmNvbXBsZXRlZFtsLmlkXSk/LmlkID8/IDE7XG5cbiAgICBmb3IgKGNvbnN0IHsgbHZsLCB4LCB5IH0gb2Ygbm9kZVBvc2l0aW9ucykge1xuICAgICAgY29uc3QgZG9uZSA9IHByb2cuY29tcGxldGVkW2x2bC5pZF07XG4gICAgICBjb25zdCBpc05leHQgPSBsdmwuaWQgPT09IG5leHRVbmZpbmlzaGVkO1xuICAgICAgY29uc3Qgbm9kZSA9IHRoaXMuYWRkLmNvbnRhaW5lcih4LCB5KTtcblxuICAgICAgY29uc3QgcmFkaXVzID0gY29tcGFjdCA/IDI0IDogMzA7XG4gICAgICBjb25zdCByaW5nID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIHJpbmcuZmlsbFN0eWxlKDB4MTAyMDE0LCAwLjU1KTtcbiAgICAgIHJpbmcuZmlsbENpcmNsZSgwLCA0LCByYWRpdXMgKyAzKTtcbiAgICAgIHJpbmcuZmlsbFN0eWxlKGRvbmUgPyAweDJiNmU0NCA6IGlzTmV4dCA/IDB4M2I2ZTNjIDogMHgyNjM4MmIsIDAuOTYpO1xuICAgICAgcmluZy5maWxsQ2lyY2xlKDAsIDAsIHJhZGl1cyk7XG4gICAgICByaW5nLmxpbmVTdHlsZSgzLCBkb25lID8gMHhmNWNiNWMgOiBpc05leHQgPyAweGEzZTY4NSA6IDB4YzdiMjg1LCAxKTtcbiAgICAgIHJpbmcuc3Ryb2tlQ2lyY2xlKDAsIDAsIHJhZGl1cyk7XG4gICAgICBub2RlLmFkZChyaW5nKTtcblxuICAgICAgLy8gRm91bnRhaW4gaWNvbiBpbnNpZGUgbWVkYWxsaW9uIChmcmFtZSAxID0gbGl0IHdhdGVyIHdoZW4gc29sdmVkLCBmcmFtZSAwID0gZHJ5IHN0b25lKVxuICAgICAgY29uc3QgZkljb24gPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgJ2ZvdW50YWluX3N0YXRlcycsIGRvbmUgPyAxIDogMClcbiAgICAgICAgLnNldFNjYWxlKChyYWRpdXMgKiAxLjQ4KSAvIDI1Nik7XG4gICAgICBub2RlLmFkZChmSWNvbik7XG5cbiAgICAgIC8vIExldmVsIG51bWJlciBiYWRnZSBpbiB0b3AtcmlnaHQgb2YgbWVkYWxsaW9uXG4gICAgICBjb25zdCBudW1CZyA9IHRoaXMuYWRkLmNpcmNsZShyYWRpdXMgKiAwLjcyLCAtcmFkaXVzICogMC43MiwgY29tcGFjdCA/IDEwIDogMTIsIDB4MWMyZjIwKVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHhlOGM5N2EpO1xuICAgICAgY29uc3QgbnVtVHh0ID0gdGhpcy5hZGQudGV4dChyYWRpdXMgKiAwLjcyLCAtcmFkaXVzICogMC43MiwgU3RyaW5nKGx2bC5pZCksIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY5ZTYnLFxuICAgICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgICBub2RlLmFkZChbbnVtQmcsIG51bVR4dF0pO1xuXG4gICAgICAvLyBDb3VydHlhcmQgbmFtZSBwbGFxdWUgYmVsb3cgbWVkYWxsaW9uXG4gICAgICBjb25zdCBwbGFxdWVXID0gY29tcGFjdCA/IDExNiA6IDE0ODtcbiAgICAgIGNvbnN0IHBsYXF1ZUggPSBkb25lID8gKGNvbXBhY3QgPyAzNCA6IDQwKSA6IChjb21wYWN0ID8gMjQgOiAyOCk7XG4gICAgICBjb25zdCBwbGFxdWVZID0gcmFkaXVzICsgcGxhcXVlSCAvIDIgKyA1O1xuICAgICAgY29uc3QgcGxhcXVlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIHBsYXF1ZS5maWxsU3R5bGUoMHgxYjMwMjEsIDAuOTIpO1xuICAgICAgcGxhcXVlLmZpbGxSb3VuZGVkUmVjdCgtcGxhcXVlVyAvIDIsIHBsYXF1ZVkgLSBwbGFxdWVIIC8gMiwgcGxhcXVlVywgcGxhcXVlSCwgOCk7XG4gICAgICBwbGFxdWUubGluZVN0eWxlKDEuNSwgZG9uZSA/IDB4ZjJjOTZiIDogMHhhOWJmYTYsIDAuOSk7XG4gICAgICBwbGFxdWUuc3Ryb2tlUm91bmRlZFJlY3QoLXBsYXF1ZVcgLyAyLCBwbGFxdWVZIC0gcGxhcXVlSCAvIDIsIHBsYXF1ZVcsIHBsYXF1ZUgsIDgpO1xuICAgICAgbm9kZS5hZGQocGxhcXVlKTtcblxuICAgICAgY29uc3QgbmFtZVR4dCA9IHRoaXMuYWRkLnRleHQoMCwgZG9uZSA/IHBsYXF1ZVkgLSA3IDogcGxhcXVlWSwgbHZsLm5hbWUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZhZjRlMScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgICAgbm9kZS5hZGQobmFtZVR4dCk7XG5cbiAgICAgIGlmIChkb25lKSB7XG4gICAgICAgIGNvbnN0IHN0YXJTdHIgPSAnXHUyNjA1Jy5yZXBlYXQoZG9uZS5zdGFycykgKyAnXHUyNjA2Jy5yZXBlYXQoMyAtIGRvbmUuc3RhcnMpO1xuICAgICAgICBjb25zdCBzdGFyc1R4dCA9IHRoaXMuYWRkLnRleHQoMCwgcGxhcXVlWSArIDksIHN0YXJTdHIsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2Y1Y2I1YycsXG4gICAgICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgICAgICBub2RlLmFkZChzdGFyc1R4dCk7XG4gICAgICB9XG5cbiAgICAgIC8vIFB1bHNlIHRoZSBuZXh0IHJlY29tbWVuZGVkIGNvdXJ0eWFyZCBnZW50bHlcbiAgICAgIGlmIChpc05leHQpIHtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBub2RlLFxuICAgICAgICAgIHNjYWxlOiAxLjA2LFxuICAgICAgICAgIGR1cmF0aW9uOiA4NTAsXG4gICAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgICAgIGVhc2U6ICdTaW5lLmVhc2VJbk91dCcsXG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBoaXQgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMTIsIE1hdGgubWF4KHBsYXF1ZVcsIHJhZGl1cyAqIDIuMiksIHJhZGl1cyAqIDIgKyBwbGFxdWVIICsgMTQsIDAsIDApXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICBoaXQub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gbm9kZS5zZXRTY2FsZSgxLjA4KSk7XG4gICAgICBoaXQub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBub2RlLnNldFNjYWxlKDEuMCkpO1xuICAgICAgaGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuX2xhdW5jaGluZykgcmV0dXJuO1xuICAgICAgICB0aGlzLl9sYXVuY2hpbmcgPSB0cnVlO1xuICAgICAgICBhdWRpb01hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICd1aV9jbGljaycsIDAuNjUpO1xuICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdDb3VydHlhcmRTY2VuZScsIHsgbGV2ZWxJZDogbHZsLmlkIH0pO1xuICAgICAgfSk7XG4gICAgICBub2RlLmFkZChoaXQpO1xuXG4gICAgICB0aGlzLm5vZGVzQ29udGFpbmVyLmFkZChub2RlKTtcbiAgICB9XG5cbiAgICAvLyBUb3AgSFVEIGJhciAoY2xlYXIgb2YgdG9wLWxlZnQgaG9zdCBQbGF5IG1lbnUgb24gcGhvbmVzKVxuICAgIHRoaXMuaHVkQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCBjb21wbGV0ZWRDb3VudCA9IE9iamVjdC5rZXlzKHByb2cuY29tcGxldGVkKS5sZW5ndGg7XG4gICAgY29uc3QgYmFySCA9IGNvbXBhY3QgPyA0OCA6IDU2O1xuICAgIGNvbnN0IGJhckJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKHcgLyAyLCBiYXJIIC8gMiwgdywgYmFySCwgMHgxNjI5MWIsIDAuOSk7XG4gICAgY29uc3QgYmFyTGluZSA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3IC8gMiwgYmFySCwgdywgMiwgMHhkOWI4NmMsIDAuODUpO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChbYmFyQmcsIGJhckxpbmVdKTtcblxuICAgIGNvbnN0IHRpdGxlWCA9IHcgLyAyO1xuICAgIGNvbnN0IGhlYWRlciA9IHRoaXMuYWRkLnRleHQodGl0bGVYLCBiYXJIIC8gMiwgJ1JPWUFMIEVTVEFURSBNQVAnLCB7XG4gICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE1cHgnIDogJzIycHgnLFxuICAgICAgY29sb3I6ICcjZmRmNmUzJyxcbiAgICAgIHN0cm9rZTogJyMwZjFlMTInLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChoZWFkZXIpO1xuXG4gICAgLy8gQmFjayB0byBUaXRsZSBidXR0b24gb24gcmlnaHQtaXNoIG9yIGxlZnQgKGtlZXAgPj0gNTZweCBtYXJnaW4gb24gcGhvbmUgdG9wLWxlZnQpXG4gICAgY29uc3QgYmFja1ggPSBjb21wYWN0ID8gNzYgOiA2NDtcbiAgICBjb25zdCBiYWNrQnRuID0gdGhpcy5tYWtlTWluaUJ1dHRvbihiYWNrWCwgYmFySCAvIDIsIGNvbXBhY3QgPyA3NCA6IDg4LCAzNCwgJ1RJVExFJywgKCkgPT4ge1xuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3VpX2NsaWNrJyk7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJyk7XG4gICAgfSk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKGJhY2tCdG4pO1xuXG4gICAgLy8gRm91bnRhaW5zIExpdCBjb3VudGVyIG9uIHRvcC1yaWdodFxuICAgIGNvbnN0IGxpdFR4dCA9IHRoaXMuYWRkLnRleHQoXG4gICAgICB3IC0gKGNvbXBhY3QgPyAxNiA6IDI0KSxcbiAgICAgIGJhckggLyAyLFxuICAgICAgYEZvdW50YWluczogJHtjb21wbGV0ZWRDb3VudH0vJHtDT1VSVFlBUkRfTEVWRUxTLmxlbmd0aH1gLFxuICAgICAge1xuICAgICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTFweCcgOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y1Y2I1YycsXG4gICAgICB9XG4gICAgKS5zZXRPcmlnaW4oMSwgMC41KTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQobGl0VHh0KTtcbiAgfVxuXG4gIHByaXZhdGUgbWFrZU1pbmlCdXR0b24oXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgb25DbGljazogKCkgPT4gdm9pZFxuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIHkpO1xuICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGcuZmlsbFN0eWxlKDB4MmM0ZjM2LCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOCk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHhkOWI4NmMsIDAuOTUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDgpO1xuICAgIGNvbnN0IHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsIGxhYmVsLCB7XG4gICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICBjb2xvcjogJyNmZmY5ZTYnLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IGhpdCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCBNYXRoLm1heCh3LCA0NCksIE1hdGgubWF4KGgsIDQ0KSwgMCwgMClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgaGl0Lm9uKCdwb2ludGVyZG93bicsIG9uQ2xpY2spO1xuICAgIGMuYWRkKFtnLCB0LCBoaXRdKTtcbiAgICByZXR1cm4gYztcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IENPVVJUWUFSRF9MRVZFTFMsIGNvdW50U29pbFRpbGVzLCBnZXRGYWN0b3JQYWlycywgZ2V0TGV2ZWxCeUlkIH0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7IGdldFByb2dyZXNzLCByZWNvcmRMZXZlbENvbXBsZXRpb24gfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBzeW5jR2FtZVN0YXRlIH0gZnJvbSAnLi4vc3RhdGVCcmlkZ2UnO1xuaW1wb3J0IHsgRkxPV0VSX1NUWUxFUywgdHlwZSBDb3VydHlhcmRMZXZlbCwgdHlwZSBQbGFjZWRCZWQsIHR5cGUgU2VlZFBhY2tldERlZiB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIERyYWdTZWxlY3Rpb24ge1xuICBhbmNob3JSb3c6IG51bWJlcjtcbiAgYW5jaG9yQ29sOiBudW1iZXI7XG4gIGVuZFJvdzogbnVtYmVyO1xuICBlbmRDb2w6IG51bWJlcjtcbiAgcjA6IG51bWJlcjtcbiAgYzA6IG51bWJlcjtcbiAgcm93czogbnVtYmVyO1xuICBjb2xzOiBudW1iZXI7XG4gIGFyZWE6IG51bWJlcjtcbiAgYmxvY2tlZDogYm9vbGVhbjtcbiAgZXhhY3RNYXRjaDogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIFdpbGRsaWZlVmlzaXRvciB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgdGFyZ2V0WDogbnVtYmVyO1xuICB0YXJnZXRZOiBudW1iZXI7XG4gIG9yYml0UjogbnVtYmVyO1xuICBhbmdsZTogbnVtYmVyO1xuICBzcGVlZDogbnVtYmVyO1xuICBpc0xhZHlidWc6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBjbGFzcyBDb3VydHlhcmRTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgbGV2ZWwhOiBDb3VydHlhcmRMZXZlbDtcbiAgcHJpdmF0ZSBncmlkUm93cyA9IDA7XG4gIHByaXZhdGUgZ3JpZENvbHMgPSAwO1xuICBwcml2YXRlIHRvdGFsU29pbFRpbGVzID0gMDtcblxuICBwcml2YXRlIHRpbGVTaXplID0gNDg7XG4gIHByaXZhdGUgZ3JpZE9yaWdpblggPSAwO1xuICBwcml2YXRlIGdyaWRPcmlnaW5ZID0gMDtcblxuICBwcml2YXRlIHBsYWNlZEJlZHM6IFBsYWNlZEJlZFtdID0gW107XG4gIHByaXZhdGUgc2VsZWN0ZWRQYWNrZXRJZDogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcHJlZmVyVmVydGljYWwgPSBmYWxzZTtcbiAgcHJpdmF0ZSByb3RhdGlvbnNVc2VkID0gMDtcbiAgcHJpdmF0ZSBlbGFwc2VkU2VjID0gMDtcbiAgcHJpdmF0ZSBzb2x2ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBmb3VudGFpbkFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RFcXVhdGlvbiA9ICcnO1xuXG4gIC8vIERyYWdnaW5nIHN0YXRlXG4gIHByaXZhdGUgaXNEcmFnZ2luZyA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdTdGFydEJlZDogUGxhY2VkQmVkIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1NlbDogRHJhZ1NlbGVjdGlvbiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGxhc3RUaWNrQ2VsbEtleSA9ICcnO1xuXG4gIC8vIERpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnVGlsZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGJvYXJkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBmbG93ZXJzQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBkcmFnR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRyYWdQaWxsITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBkcmFnUGlsbEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGRyYWdQaWxsVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZ2FyZGVuZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZm91bnRhaW5TcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIGZvdW50YWluV29ybGRQb3MgPSB7IHg6IDAsIHk6IDAgfTtcblxuICBwcml2YXRlIHRvcEh1ZCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdHJheUh1ZCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdG9hc3RDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRvYXN0QmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdG9hc3RUeHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyID0gMDtcblxuICBwcml2YXRlIGNvbW11dGVCYWRnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY29tbXV0ZUJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNvbW11dGVUeHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjb21tdXRlVGltZXIgPSAwO1xuXG4gIHByaXZhdGUgdmljdG9yeUNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHdpbGRsaWZlOiBXaWxkbGlmZVZpc2l0b3JbXSA9IFtdO1xuICBwcml2YXRlIHRpbWVyVGV4dFJlZjogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzb2lsVGV4dFJlZjogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBnYXJkZW5lclRhcmdldCA9IHsgeDogMCwgeTogMCB9O1xuICBwcml2YXRlIGZsb3dlclNwcml0ZXNCeUJlZCA9IG5ldyBNYXA8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlW10+KCk7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0NvdXJ0eWFyZFNjZW5lJyk7XG4gIH1cblxuICBwdWJsaWMgaW5pdChkYXRhPzogeyBsZXZlbElkPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICBjb25zdCBpZCA9IGRhdGE/LmxldmVsSWQgPz8gMTtcbiAgICB0aGlzLmxldmVsID0gZ2V0TGV2ZWxCeUlkKGlkKTtcbiAgICB0aGlzLmdyaWRSb3dzID0gdGhpcy5sZXZlbC5ncmlkLmxlbmd0aDtcbiAgICB0aGlzLmdyaWRDb2xzID0gdGhpcy5sZXZlbC5ncmlkWzBdLmxlbmd0aDtcbiAgICB0aGlzLnRvdGFsU29pbFRpbGVzID0gY291bnRTb2lsVGlsZXModGhpcy5sZXZlbCk7XG5cbiAgICB0aGlzLnBsYWNlZEJlZHMgPSBbXTtcbiAgICB0aGlzLnNlbGVjdGVkUGFja2V0SWQgPSB0aGlzLmxldmVsLnBhY2tldHNbMF0/LmlkID8/IG51bGw7XG4gICAgdGhpcy5wcmVmZXJWZXJ0aWNhbCA9IGZhbHNlO1xuICAgIHRoaXMucm90YXRpb25zVXNlZCA9IDA7XG4gICAgdGhpcy5lbGFwc2VkU2VjID0gMDtcbiAgICB0aGlzLnNvbHZlZCA9IGZhbHNlO1xuICAgIHRoaXMuZm91bnRhaW5BY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmxhc3RFcXVhdGlvbiA9ICcnO1xuICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ1N0YXJ0QmVkID0gbnVsbDtcbiAgICB0aGlzLmRyYWdTZWwgPSBudWxsO1xuICAgIHRoaXMubGFzdFRpY2tDZWxsS2V5ID0gJyc7XG4gICAgdGhpcy50b2FzdFRpbWVyID0gMDtcbiAgICB0aGlzLmNvbW11dGVUaW1lciA9IDA7XG4gICAgdGhpcy52aWN0b3J5Q29udGFpbmVyID0gbnVsbDtcbiAgICB0aGlzLndpbGRsaWZlID0gW107XG4gICAgdGhpcy50aW1lclRleHRSZWYgPSBudWxsO1xuICAgIHRoaXMuc29pbFRleHRSZWYgPSBudWxsO1xuICAgIHRoaXMuZmxvd2VyU3ByaXRlc0J5QmVkLmNsZWFyKCk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcblxuICAgIC8vIFNlYW1sZXNzIGNvYmJsZXN0b25lIGJhY2tncm91bmRcbiAgICB0aGlzLmJnVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUod2lkdGggLyAyLCBoZWlnaHQgLyAyLCB3aWR0aCwgaGVpZ2h0LCAnY291cnR5YXJkX3N0b25lJylcbiAgICAgIC5zZXRUaWxlU2NhbGUoMC4zNSwgMC4zNSlcbiAgICAgIC5zZXREZXB0aCgwKTtcblxuICAgIC8vIFN1YnRsZSB3YXJtIHN1bmxpdCB3YXNoIG92ZXIgc3RvbmUgc28gdGhlIGNvdXJ0eWFyZCBncmlkIHBvcHMgY2xlYW5seVxuICAgIHRoaXMuYm9hcmRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5mbG93ZXJzQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDUpO1xuICAgIHRoaXMuZHJhZ0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuXG4gICAgLy8gR2FyZGVuZXIgY2hhcmFjdGVyXG4gICAgdGhpcy5nYXJkZW5lciA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdnYXJkZW5lcicpLnNldERlcHRoKDExKTtcblxuICAgIC8vIEZsb2F0aW5nIGxpdmUgZXF1YXRpb24gcGlsbCBkdXJpbmcgZHJhZ1xuICAgIHRoaXMuZHJhZ1BpbGwgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTYpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZHJhZ1BpbGxCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5kcmFnUGlsbFR4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgIGNvbG9yOiAnI2ZmZmVmNScsXG4gICAgICBzdHJva2U6ICcjMTEyMTE0JyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmRyYWdQaWxsLmFkZChbdGhpcy5kcmFnUGlsbEJnLCB0aGlzLmRyYWdQaWxsVHh0XSk7XG5cbiAgICAvLyBDb21tdXRhdGl2aXR5IHBvcC11cCBiYWRnZVxuICAgIHRoaXMuY29tbXV0ZUJhZGdlID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDIyKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmNvbW11dGVCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5jb21tdXRlVHh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogJ1NpbGtzY3JlZW4sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgY29sb3I6ICcjZmZmOGQ2JyxcbiAgICAgIHN0cm9rZTogJyMzMzIyMDgnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuY29tbXV0ZUJhZGdlLmFkZChbdGhpcy5jb21tdXRlQmcsIHRoaXMuY29tbXV0ZVR4dF0pO1xuXG4gICAgLy8gR2VudGxlIGhpbnQgLyBmZWVkYmFjayB0b2FzdFxuICAgIHRoaXMudG9hc3RDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjEpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMudG9hc3RCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy50b2FzdFR4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgY29sb3I6ICcjZmZmOWU2JyxcbiAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnRvYXN0Q29udGFpbmVyLmFkZChbdGhpcy50b2FzdEJnLCB0aGlzLnRvYXN0VHh0XSk7XG5cbiAgICB0aGlzLnRvcEh1ZCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxOCk7XG4gICAgdGhpcy50cmF5SHVkID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE4KTtcblxuICAgIC8vIERpc2FibGUgYnJvd3NlciByaWdodC1jbGljayBtZW51IG9uIGNhbnZhcyBzbyByaWdodC1jbGljayB1cHJvb3RzIHNtb290aGx5XG4gICAgdGhpcy5pbnB1dC5tb3VzZT8uZGlzYWJsZUNvbnRleHRNZW51KCk7XG5cbiAgICAvLyBQb2ludGVyIGxpc3RlbmVycyBmb3IgZ3JpZCBkcmFnLWFuZC1wbGFudFxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgdGhpcy5vblBvaW50ZXJEb3duLCB0aGlzKTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVybW92ZScsIHRoaXMub25Qb2ludGVyTW92ZSwgdGhpcyk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwJywgdGhpcy5vblBvaW50ZXJVcCwgdGhpcyk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHM6IFIgLyBTcGFjZSA9IFJvdGF0ZSA5MFx1MDBCMCwgWiA9IFVuZG8sIEVzY2FwZSA9IEVzdGF0ZSBNYXBcbiAgICBjb25zdCBvbktleURvd24gPSAoZXY6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGlmICh0aGlzLnNvbHZlZCkge1xuICAgICAgICBpZiAoZXYuY29kZSA9PT0gJ0VudGVyJyB8fCBldi5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICAgICAgdGhpcy5nb1RvTmV4dExldmVsKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGV2LmNvZGUgPT09ICdLZXlSJyB8fCBldi5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuaGFuZGxlUm90YXRlQWN0aW9uKCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdLZXlaJykge1xuICAgICAgICB0aGlzLnVuZG9MYXN0QmVkKCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0VzdGF0ZU1hcFNjZW5lJyk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA+PSAnMScgJiYgZXYua2V5IDw9ICc2Jykge1xuICAgICAgICBjb25zdCBpZHggPSBOdW1iZXIoZXYua2V5KSAtIDE7XG4gICAgICAgIGNvbnN0IHBrdCA9IHRoaXMubGV2ZWwucGFja2V0c1tpZHhdO1xuICAgICAgICBpZiAocGt0ICYmICF0aGlzLmlzUGFja2V0UGxhY2VkKHBrdC5pZCkpIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkUGFja2V0SWQgPSBwa3QuaWQ7XG4gICAgICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3VpX2NsaWNrJywgMC41KTtcbiAgICAgICAgICB0aGlzLnJlYnVpbGRUcmF5SHVkKCk7XG4gICAgICAgICAgdGhpcy5zeW5jU3RhdGUoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH07XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24nLCBvbktleURvd24pO1xuXG4gICAgdGhpcy5sYXlvdXQod2lkdGgsIGhlaWdodCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuXG4gICAgdGhpcy5zaG93VG9hc3QodGhpcy5sZXZlbC50aXAsIDQuOCk7XG4gICAgdGhpcy5zeW5jU3RhdGUoKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcbiAgICAgIHRoaXMuaW5wdXQub2ZmKCdwb2ludGVyZG93bicsIHRoaXMub25Qb2ludGVyRG93biwgdGhpcyk7XG4gICAgICB0aGlzLmlucHV0Lm9mZigncG9pbnRlcm1vdmUnLCB0aGlzLm9uUG9pbnRlck1vdmUsIHRoaXMpO1xuICAgICAgdGhpcy5pbnB1dC5vZmYoJ3BvaW50ZXJ1cCcsIHRoaXMub25Qb2ludGVyVXAsIHRoaXMpO1xuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub2ZmKCdrZXlkb3duJywgb25LZXlEb3duKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUmVzaXplKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnNjZW5lLmlzQWN0aXZlKCdDb3VydHlhcmRTY2VuZScpKSByZXR1cm47XG4gICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSB3IDwgNzIwIHx8IGggPCA0ODA7XG4gICAgY29uc3QgdG9wQmFySCA9IGNvbXBhY3QgPyA0NiA6IDU2O1xuICAgIGNvbnN0IHRyYXlIID0gY29tcGFjdCA/IDgyIDogOTY7XG5cbiAgICB0aGlzLmJnVGlsZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNpemUodywgaCk7XG5cbiAgICAvLyBDb21wdXRlIG9wdGltYWwgc3F1YXJlIHRpbGVTaXplIHdpdGggY29tZm9ydGFibGUgYnJlYXRoaW5nIHJvb21cbiAgICBjb25zdCBleHRyYVRvcFJvd3MgPSB0aGlzLmxldmVsLmV4dGVybmFsRm91bnRhaW4gPyAxLjM1IDogMC40NTtcbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgxODAsIHcgLSAoY29tcGFjdCA/IDQyIDogOTYpKTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxNTAsIGggLSB0b3BCYXJIIC0gdHJheUggLSAoY29tcGFjdCA/IDM4IDogNjApKTtcblxuICAgIGNvbnN0IG1heFRpbGVXID0gYXZhaWxXIC8gKHRoaXMuZ3JpZENvbHMgKyAwLjgpO1xuICAgIGNvbnN0IG1heFRpbGVIID0gYXZhaWxIIC8gKHRoaXMuZ3JpZFJvd3MgKyBleHRyYVRvcFJvd3MgKyAwLjQ1KTtcbiAgICB0aGlzLnRpbGVTaXplID0gTWF0aC5tYXgoMjIsIE1hdGgubWluKGNvbXBhY3QgPyA1NiA6IDcwLCBNYXRoLmZsb29yKE1hdGgubWluKG1heFRpbGVXLCBtYXhUaWxlSCkpKSk7XG5cbiAgICBjb25zdCBncmlkVyA9IHRoaXMuZ3JpZENvbHMgKiB0aGlzLnRpbGVTaXplO1xuICAgIGNvbnN0IGdyaWRIID0gdGhpcy5ncmlkUm93cyAqIHRoaXMudGlsZVNpemU7XG4gICAgY29uc3QgZXh0cmFUb3BQeCA9IHRoaXMubGV2ZWwuZXh0ZXJuYWxGb3VudGFpbiA/IHRoaXMudGlsZVNpemUgKiAwLjk1IDogMDtcblxuICAgIHRoaXMuZ3JpZE9yaWdpblggPSBNYXRoLnJvdW5kKCh3IC0gZ3JpZFcpIC8gMik7XG4gICAgdGhpcy5ncmlkT3JpZ2luWSA9IE1hdGgucm91bmQodG9wQmFySCArIChoIC0gdG9wQmFySCAtIHRyYXlIIC0gZ3JpZEggKyBleHRyYVRvcFB4KSAvIDIpO1xuXG4gICAgdGhpcy5yZWJ1aWxkQm9hcmQoKTtcbiAgICB0aGlzLnJlYnVpbGRGbG93ZXJzKCk7XG4gICAgdGhpcy5yZWJ1aWxkVG9wSHVkKHcsIHRvcEJhckgsIGNvbXBhY3QpO1xuICAgIHRoaXMucmVidWlsZFRyYXlIdWQoKTtcblxuICAgIC8vIFBsYWNlIGdhcmRlbmVyIG5lYXRseSBhdCBib3R0b20tbGVmdCBvZiBjb3VydHlhcmQgcGVyaW1ldGVyXG4gICAgY29uc3QgZ1NjYWxlID0gKHRoaXMudGlsZVNpemUgKiAwLjk2KSAvIDI1NjtcbiAgICB0aGlzLmdhcmRlbmVyLnNldFNjYWxlKGdTY2FsZSk7XG4gICAgaWYgKHRoaXMuZ2FyZGVuZXJUYXJnZXQueCA9PT0gMCAmJiB0aGlzLmdhcmRlbmVyVGFyZ2V0LnkgPT09IDApIHtcbiAgICAgIHRoaXMuZ2FyZGVuZXJUYXJnZXQueCA9IE1hdGgubWF4KDI4LCB0aGlzLmdyaWRPcmlnaW5YIC0gdGhpcy50aWxlU2l6ZSAqIDAuNTUpO1xuICAgICAgdGhpcy5nYXJkZW5lclRhcmdldC55ID0gdGhpcy5ncmlkT3JpZ2luWSArIGdyaWRIIC0gdGhpcy50aWxlU2l6ZSAqIDAuNDtcbiAgICAgIHRoaXMuZ2FyZGVuZXIuc2V0UG9zaXRpb24odGhpcy5nYXJkZW5lclRhcmdldC54LCB0aGlzLmdhcmRlbmVyVGFyZ2V0LnkpO1xuICAgIH1cblxuICAgIC8vIFBvc2l0aW9uIHRvYXN0ICYgY29tbXV0YXRpdml0eSBiYWRnZSBjbGVhbmx5IHVuZGVyIHRvcCBiYXJcbiAgICB0aGlzLnRvYXN0Q29udGFpbmVyLnNldFBvc2l0aW9uKHcgLyAyLCB0b3BCYXJIICsgKGNvbXBhY3QgPyAyMCA6IDI0KSk7XG4gICAgdGhpcy5jb21tdXRlQmFkZ2Uuc2V0UG9zaXRpb24odyAvIDIsIHRvcEJhckggKyAoY29tcGFjdCA/IDI0IDogMzApKTtcblxuICAgIGlmICh0aGlzLnZpY3RvcnlDb250YWluZXIpIHtcbiAgICAgIHRoaXMudmljdG9yeUNvbnRhaW5lci5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkQm9hcmQoKTogdm9pZCB7XG4gICAgdGhpcy5ib2FyZENvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgdHMgPSB0aGlzLnRpbGVTaXplO1xuICAgIGNvbnN0IGdyaWRXID0gdGhpcy5ncmlkQ29scyAqIHRzO1xuICAgIGNvbnN0IGdyaWRIID0gdGhpcy5ncmlkUm93cyAqIHRzO1xuICAgIGNvbnN0IHBhZCA9IE1hdGgubWF4KDEwLCBNYXRoLnJvdW5kKHRzICogMC4yOCkpO1xuICAgIGNvbnN0IHRvcFdhbGxFeHRyYSA9IHRoaXMubGV2ZWwuZXh0ZXJuYWxGb3VudGFpbiA/IE1hdGgucm91bmQodHMgKiAxLjA1KSA6IDA7XG5cbiAgICAvLyBDb3VydHlhcmQgc3RvbmUgb3V0ZXIgc2hhZG93ICYgbW9zc3kgbGltZXN0b25lIHdhbGwgYm9yZGVyXG4gICAgY29uc3Qgd2FsbEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgd2FsbEdmeC5maWxsU3R5bGUoMHgwZDFhMTAsIDAuNDIpO1xuICAgIHdhbGxHZnguZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgdGhpcy5ncmlkT3JpZ2luWCAtIHBhZCArIDUsXG4gICAgICB0aGlzLmdyaWRPcmlnaW5ZIC0gcGFkIC0gdG9wV2FsbEV4dHJhICsgNixcbiAgICAgIGdyaWRXICsgcGFkICogMixcbiAgICAgIGdyaWRIICsgcGFkICogMiArIHRvcFdhbGxFeHRyYSxcbiAgICAgIDE0XG4gICAgKTtcbiAgICB3YWxsR2Z4LmZpbGxTdHlsZSgweDUyNmI0OCwgMC45Nik7XG4gICAgd2FsbEdmeC5maWxsUm91bmRlZFJlY3QoXG4gICAgICB0aGlzLmdyaWRPcmlnaW5YIC0gcGFkLFxuICAgICAgdGhpcy5ncmlkT3JpZ2luWSAtIHBhZCAtIHRvcFdhbGxFeHRyYSxcbiAgICAgIGdyaWRXICsgcGFkICogMixcbiAgICAgIGdyaWRIICsgcGFkICogMiArIHRvcFdhbGxFeHRyYSxcbiAgICAgIDE0XG4gICAgKTtcbiAgICB3YWxsR2Z4LmxpbmVTdHlsZSgzLCAweGQ4YzM5OCwgMC45NSk7XG4gICAgd2FsbEdmeC5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgIHRoaXMuZ3JpZE9yaWdpblggLSBwYWQsXG4gICAgICB0aGlzLmdyaWRPcmlnaW5ZIC0gcGFkIC0gdG9wV2FsbEV4dHJhLFxuICAgICAgZ3JpZFcgKyBwYWQgKiAyLFxuICAgICAgZ3JpZEggKyBwYWQgKiAyICsgdG9wV2FsbEV4dHJhLFxuICAgICAgMTRcbiAgICApO1xuICAgIC8vIFJlY2Vzc2VkIGlubmVyIHNvaWwgYmFzaW4gZnJhbWVcbiAgICB3YWxsR2Z4LmZpbGxTdHlsZSgweDNhMmExZCwgMSk7XG4gICAgd2FsbEdmeC5maWxsUmVjdCh0aGlzLmdyaWRPcmlnaW5YIC0gMywgdGhpcy5ncmlkT3JpZ2luWSAtIDMsIGdyaWRXICsgNiwgZ3JpZEggKyA2KTtcbiAgICB0aGlzLmJvYXJkQ29udGFpbmVyLmFkZCh3YWxsR2Z4KTtcblxuICAgIC8vIFN1YnRsZSBjb2x1bW4gJiByb3cgcnVsZXIgbnVtYmVycyBzbyBzdHVkZW50cyBjYW4gY291bnQgcm93cyBcdTAwRDcgY29sdW1ucyBlZmZvcnRsZXNzbHlcbiAgICBjb25zdCBydWxlckZvbnRTaXplID0gdHMgPCAzNCA/ICcxMHB4JyA6ICcxMnB4JztcbiAgICBmb3IgKGxldCBjID0gMDsgYyA8IHRoaXMuZ3JpZENvbHM7IGMrKykge1xuICAgICAgY29uc3QgY3ggPSB0aGlzLmdyaWRPcmlnaW5YICsgYyAqIHRzICsgdHMgLyAyO1xuICAgICAgY29uc3QgY3kgPSB0aGlzLmdyaWRPcmlnaW5ZIC0gTWF0aC5tYXgoOSwgcGFkICogMC41NSk7XG4gICAgICBjb25zdCBsYmwgPSB0aGlzLmFkZC50ZXh0KGN4LCBjeSwgU3RyaW5nKGMgKyAxKSwge1xuICAgICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IHJ1bGVyRm9udFNpemUsXG4gICAgICAgIGNvbG9yOiAnI2YyZThjYycsXG4gICAgICAgIHN0cm9rZTogJyMxZTJlMWQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDIsXG4gICAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHRoaXMuYm9hcmRDb250YWluZXIuYWRkKGxibCk7XG4gICAgfVxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgdGhpcy5ncmlkUm93czsgcisrKSB7XG4gICAgICBjb25zdCByeCA9IHRoaXMuZ3JpZE9yaWdpblggLSBNYXRoLm1heCg5LCBwYWQgKiAwLjU1KTtcbiAgICAgIGNvbnN0IHJ5ID0gdGhpcy5ncmlkT3JpZ2luWSArIHIgKiB0cyArIHRzIC8gMjtcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuYWRkLnRleHQocngsIHJ5LCBTdHJpbmcociArIDEpLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogcnVsZXJGb250U2l6ZSxcbiAgICAgICAgY29sb3I6ICcjZjJlOGNjJyxcbiAgICAgICAgc3Ryb2tlOiAnIzFlMmUxZCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMixcbiAgICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy5ib2FyZENvbnRhaW5lci5hZGQobGJsKTtcbiAgICB9XG5cbiAgICAvLyBEcmF3IGdyaWQgY2VsbHNcbiAgICBjb25zdCBzb2lsU2NhbGUgPSB0cyAvIDI0NjtcbiAgICBjb25zdCBvYnNTY2FsZSA9IHRzIC8gMjUyO1xuICAgIGxldCBmb3VuZEludGVybmFsRm91bnRhaW4gPSBmYWxzZTtcblxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgdGhpcy5ncmlkUm93czsgcisrKSB7XG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IHRoaXMuZ3JpZENvbHM7IGMrKykge1xuICAgICAgICBjb25zdCBjaCA9IHRoaXMubGV2ZWwuZ3JpZFtyXVtjXTtcbiAgICAgICAgY29uc3QgY3ggPSB0aGlzLmdyaWRPcmlnaW5YICsgYyAqIHRzICsgdHMgLyAyO1xuICAgICAgICBjb25zdCBjeSA9IHRoaXMuZ3JpZE9yaWdpblkgKyByICogdHMgKyB0cyAvIDI7XG5cbiAgICAgICAgaWYgKGNoID09PSAnLicpIHtcbiAgICAgICAgICBjb25zdCBzb2lsID0gdGhpcy5hZGQuaW1hZ2UoY3gsIGN5LCAnc29pbF90aWxlJykuc2V0U2NhbGUoc29pbFNjYWxlKTtcbiAgICAgICAgICB0aGlzLmJvYXJkQ29udGFpbmVyLmFkZChzb2lsKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICAvLyBTdG9uZSBwbGF6YSBiYWNraW5nIHRpbGUgdW5kZXIgb2JzdGFjbGVzL2ZvdW50YWluXG4gICAgICAgICAgY29uc3Qgc3RvbmVCYWNrID0gdGhpcy5hZGQucmVjdGFuZ2xlKGN4LCBjeSwgdHMgLSAxLCB0cyAtIDEsIDB4ZDhjOGE1LCAxKVxuICAgICAgICAgICAgLnNldFN0cm9rZVN0eWxlKDEsIDB4OWM4YjY4LCAwLjg1KTtcbiAgICAgICAgICB0aGlzLmJvYXJkQ29udGFpbmVyLmFkZChzdG9uZUJhY2spO1xuXG4gICAgICAgICAgaWYgKGNoID09PSAnSCcpIHtcbiAgICAgICAgICAgIGNvbnN0IGhlZGdlID0gdGhpcy5hZGQuc3ByaXRlKGN4LCBjeSwgJ29ic3RhY2xlc19zaGVldCcsIDEpLnNldFNjYWxlKG9ic1NjYWxlKTtcbiAgICAgICAgICAgIHRoaXMuYm9hcmRDb250YWluZXIuYWRkKGhlZGdlKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKGNoID09PSAnUCcpIHtcbiAgICAgICAgICAgIGNvbnN0IHBpbGxhciA9IHRoaXMuYWRkLnNwcml0ZShjeCwgY3ksICdvYnN0YWNsZXNfc2hlZXQnLCAwKS5zZXRTY2FsZShvYnNTY2FsZSAqIDAuOTYpO1xuICAgICAgICAgICAgdGhpcy5ib2FyZENvbnRhaW5lci5hZGQocGlsbGFyKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKGNoID09PSAnVScpIHtcbiAgICAgICAgICAgIGNvbnN0IHVybiA9IHRoaXMuYWRkLnNwcml0ZShjeCwgY3ksICdvYnN0YWNsZXNfc2hlZXQnLCAyKS5zZXRTY2FsZShvYnNTY2FsZSAqIDAuOTYpO1xuICAgICAgICAgICAgdGhpcy5ib2FyZENvbnRhaW5lci5hZGQodXJuKTtcbiAgICAgICAgICB9IGVsc2UgaWYgKGNoID09PSAnRicpIHtcbiAgICAgICAgICAgIGZvdW5kSW50ZXJuYWxGb3VudGFpbiA9IHRydWU7XG4gICAgICAgICAgICB0aGlzLmZvdW50YWluV29ybGRQb3MgPSB7IHg6IGN4LCB5OiBjeSB9O1xuICAgICAgICAgICAgdGhpcy5mb3VudGFpblNwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZShjeCwgY3ksICdmb3VudGFpbl9zdGF0ZXMnLCB0aGlzLmZvdW50YWluQWN0aXZlID8gMSA6IDApXG4gICAgICAgICAgICAgIC5zZXRTY2FsZSgodHMgKiAxLjEyKSAvIDI0OCk7XG4gICAgICAgICAgICB0aGlzLmJvYXJkQ29udGFpbmVyLmFkZCh0aGlzLmZvdW50YWluU3ByaXRlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoIWZvdW5kSW50ZXJuYWxGb3VudGFpbikge1xuICAgICAgY29uc3QgZnggPSB0aGlzLmdyaWRPcmlnaW5YICsgZ3JpZFcgLyAyO1xuICAgICAgY29uc3QgZnkgPSB0aGlzLmdyaWRPcmlnaW5ZIC0gdG9wV2FsbEV4dHJhICogMC41NiAtIDI7XG4gICAgICB0aGlzLmZvdW50YWluV29ybGRQb3MgPSB7IHg6IGZ4LCB5OiBmeSB9O1xuICAgICAgdGhpcy5mb3VudGFpblNwcml0ZSA9IHRoaXMuYWRkLnNwcml0ZShmeCwgZnksICdmb3VudGFpbl9zdGF0ZXMnLCB0aGlzLmZvdW50YWluQWN0aXZlID8gMSA6IDApXG4gICAgICAgIC5zZXRTY2FsZSgodHMgKiAxLjA1KSAvIDI0OCk7XG4gICAgICB0aGlzLmJvYXJkQ29udGFpbmVyLmFkZCh0aGlzLmZvdW50YWluU3ByaXRlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRGbG93ZXJzKCk6IHZvaWQge1xuICAgIHRoaXMuZmxvd2Vyc0NvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5mbG93ZXJTcHJpdGVzQnlCZWQuY2xlYXIoKTtcbiAgICBjb25zdCB0cyA9IHRoaXMudGlsZVNpemU7XG4gICAgY29uc3QgZmxvd2VyU2NhbGUgPSAodHMgKiAwLjk4KSAvIDI0MTtcblxuICAgIGZvciAoY29uc3QgYmVkIG9mIHRoaXMucGxhY2VkQmVkcykge1xuICAgICAgY29uc3Qgc3R5bGUgPSBGTE9XRVJfU1RZTEVTW2JlZC5mbG93ZXJdO1xuICAgICAgY29uc3Qgc3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZVtdID0gW107XG5cbiAgICAgIC8vIENyaXNwIGdhcmRlbiBib3JkZXIgYXJvdW5kIHRoZSByZWN0YW5ndWxhciBhcnJheVxuICAgICAgY29uc3QgYnggPSB0aGlzLmdyaWRPcmlnaW5YICsgYmVkLmNvbCAqIHRzO1xuICAgICAgY29uc3QgYnkgPSB0aGlzLmdyaWRPcmlnaW5ZICsgYmVkLnJvdyAqIHRzO1xuICAgICAgY29uc3QgYncgPSBiZWQuY29scyAqIHRzO1xuICAgICAgY29uc3QgYmggPSBiZWQucm93cyAqIHRzO1xuXG4gICAgICBmb3IgKGxldCBkciA9IDA7IGRyIDwgYmVkLnJvd3M7IGRyKyspIHtcbiAgICAgICAgZm9yIChsZXQgZGMgPSAwOyBkYyA8IGJlZC5jb2xzOyBkYysrKSB7XG4gICAgICAgICAgY29uc3QgY3ggPSBieCArIGRjICogdHMgKyB0cyAvIDI7XG4gICAgICAgICAgY29uc3QgY3kgPSBieSArIGRyICogdHMgKyB0cyAvIDI7XG4gICAgICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5zcHJpdGUoY3gsIGN5LCAnZmxvd2Vyc19zaGVldCcsIHN0eWxlLmZyYW1lKS5zZXRTY2FsZShmbG93ZXJTY2FsZSk7XG4gICAgICAgICAgdGhpcy5mbG93ZXJzQ29udGFpbmVyLmFkZChzcCk7XG4gICAgICAgICAgc3ByaXRlcy5wdXNoKHNwKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBDbGVhbiBwZXJpbWV0ZXIgb3V0bGluZSArIHN1YnRsZSBSIFx1MDBENyBDIGFycmF5IHRhZyBpbiBjZW50ZXIgb2YgYmVkXG4gICAgICBjb25zdCBvdXRsaW5lID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIG91dGxpbmUubGluZVN0eWxlKDIuNSwgc3R5bGUuY29sb3IsIDAuOTUpO1xuICAgICAgb3V0bGluZS5zdHJva2VSb3VuZGVkUmVjdChieCArIDIsIGJ5ICsgMiwgYncgLSA0LCBiaCAtIDQsIDUpO1xuICAgICAgdGhpcy5mbG93ZXJzQ29udGFpbmVyLmFkZChvdXRsaW5lKTtcblxuICAgICAgY29uc3QgYmFkZ2VXID0gTWF0aC5taW4oYncgLSA2LCB0cyA8IDM0ID8gNDYgOiA2NCk7XG4gICAgICBjb25zdCBiYWRnZUggPSB0cyA8IDM0ID8gMTggOiAyMjtcbiAgICAgIGNvbnN0IHBpbGwgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgcGlsbC5maWxsU3R5bGUoMHgxNjI2MTksIDAuODQpO1xuICAgICAgcGlsbC5maWxsUm91bmRlZFJlY3QoYnggKyBidyAvIDIgLSBiYWRnZVcgLyAyLCBieSArIGJoIC8gMiAtIGJhZGdlSCAvIDIsIGJhZGdlVywgYmFkZ2VILCA2KTtcbiAgICAgIHBpbGwubGluZVN0eWxlKDEuNSwgc3R5bGUuY29sb3IsIDAuOTUpO1xuICAgICAgcGlsbC5zdHJva2VSb3VuZGVkUmVjdChieCArIGJ3IC8gMiAtIGJhZGdlVyAvIDIsIGJ5ICsgYmggLyAyIC0gYmFkZ2VIIC8gMiwgYmFkZ2VXLCBiYWRnZUgsIDYpO1xuICAgICAgY29uc3QgZXEgPSB0aGlzLmFkZC50ZXh0KGJ4ICsgYncgLyAyLCBieSArIGJoIC8gMiwgYCR7YmVkLnJvd3N9XHUwMEQ3JHtiZWQuY29sc31gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogdHMgPCAzNCA/ICcxMHB4JyA6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZWY1JyxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy5mbG93ZXJzQ29udGFpbmVyLmFkZChbcGlsbCwgZXFdKTtcblxuICAgICAgdGhpcy5mbG93ZXJTcHJpdGVzQnlCZWQuc2V0KGJlZC5wYWNrZXRJZCwgc3ByaXRlcyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkVG9wSHVkKHc6IG51bWJlciwgYmFySDogbnVtYmVyLCBjb21wYWN0OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy50b3BIdWQucmVtb3ZlQWxsKHRydWUpO1xuXG4gICAgY29uc3QgYmFyQmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUodyAvIDIsIGJhckggLyAyLCB3LCBiYXJILCAweDE2MjkxYiwgMC45Myk7XG4gICAgY29uc3QgYmFyTGluZSA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3IC8gMiwgYmFySCwgdywgMiwgMHhkOWI4NmMsIDAuODUpO1xuICAgIHRoaXMudG9wSHVkLmFkZChbYmFyQmcsIGJhckxpbmVdKTtcblxuICAgIC8vIEtlZXAgbGVmdCBlZGdlIGNsZWFyIG9mIHBob25lIGhvc3QgbWVudSAoNTRweCBvbiBjb21wYWN0KVxuICAgIGNvbnN0IG1hcEJ0blggPSBjb21wYWN0ID8gNzQgOiA1ODtcbiAgICBjb25zdCBtYXBCdG4gPSB0aGlzLm1ha2VIdWRCdXR0b24obWFwQnRuWCwgYmFySCAvIDIsIGNvbXBhY3QgPyA2NCA6IDgyLCAzNCwgJ01BUCcsIDB4MmM0ZjM2LCAoKSA9PiB7XG4gICAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAndWlfY2xpY2snKTtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0VzdGF0ZU1hcFNjZW5lJyk7XG4gICAgfSk7XG4gICAgdGhpcy50b3BIdWQuYWRkKG1hcEJ0bik7XG5cbiAgICAvLyBDb3VydHlhcmQgdGl0bGVcbiAgICBjb25zdCB0aXRsZVggPSBjb21wYWN0ID8gdyAqIDAuNDQgOiB3IC8gMjtcbiAgICBjb25zdCB0aXRsZVN0ciA9IGNvbXBhY3QgPyBgJHt0aGlzLmxldmVsLmlkfS4gJHt0aGlzLmxldmVsLm5hbWV9YCA6IGBDb3VydHlhcmQgJHt0aGlzLmxldmVsLmlkfTogJHt0aGlzLmxldmVsLm5hbWV9YDtcbiAgICBjb25zdCB0aXRsZVR4dCA9IHRoaXMuYWRkLnRleHQodGl0bGVYLCBiYXJIIC8gMiwgdGl0bGVTdHIsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMThweCcsXG4gICAgICBjb2xvcjogJyNmZGY2ZTMnLFxuICAgICAgc3Ryb2tlOiAnIzBkMWMxMCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy50b3BIdWQuYWRkKHRpdGxlVHh0KTtcblxuICAgIC8vIFJpZ2h0IHN0YXRzOiBTb2lsIGZpbGxlZCArIFRpbWVyICsgTXV0ZVxuICAgIGNvbnN0IG11dGVCdG4gPSB0aGlzLm1ha2VIdWRCdXR0b24oXG4gICAgICB3IC0gKGNvbXBhY3QgPyAyNiA6IDM0KSxcbiAgICAgIGJhckggLyAyLFxuICAgICAgMzYsXG4gICAgICAzNCxcbiAgICAgIGF1ZGlvTWFuYWdlci5pc011dGVkKCkgPyAnXHUyNzE1JyA6ICdcdTI2NkEnLFxuICAgICAgMHgyYzRmMzYsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIGF1ZGlvTWFuYWdlci50b2dnbGVNdXRlKHRoaXMpO1xuICAgICAgICB0aGlzLnJlYnVpbGRUb3BIdWQodGhpcy5zY2FsZS53aWR0aCwgYmFySCwgY29tcGFjdCk7XG4gICAgICB9XG4gICAgKTtcbiAgICB0aGlzLnRvcEh1ZC5hZGQobXV0ZUJ0bik7XG5cbiAgICBjb25zdCBmaWxsZWQgPSB0aGlzLmdldEZpbGxlZFRpbGVDb3VudCgpO1xuICAgIHRoaXMuc29pbFRleHRSZWYgPSB0aGlzLmFkZC50ZXh0KHcgLSAoY29tcGFjdCA/IDU0IDogNjYpLCBiYXJIIC8gMiAtIChjb21wYWN0ID8gOCA6IDApLCBgU29pbCAke2ZpbGxlZH0vJHt0aGlzLnRvdGFsU29pbFRpbGVzfWAsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTBweCcgOiAnMTNweCcsXG4gICAgICBjb2xvcjogZmlsbGVkID09PSB0aGlzLnRvdGFsU29pbFRpbGVzID8gJyM4YmYyOGInIDogJyNmNWNiNWMnLFxuICAgIH0pLnNldE9yaWdpbigxLCAwLjUpO1xuICAgIHRoaXMudG9wSHVkLmFkZCh0aGlzLnNvaWxUZXh0UmVmKTtcblxuICAgIGNvbnN0IHJlbSA9IE1hdGgubWF4KDAsIE1hdGguY2VpbCh0aGlzLmxldmVsLnBhclNlY29uZHMgLSB0aGlzLmVsYXBzZWRTZWMpKTtcbiAgICB0aGlzLnRpbWVyVGV4dFJlZiA9IHRoaXMuYWRkLnRleHQoXG4gICAgICB3IC0gKGNvbXBhY3QgPyA1NCA6IDE4NSksXG4gICAgICBiYXJIIC8gMiArIChjb21wYWN0ID8gOSA6IDApLFxuICAgICAgYEJvbnVzICR7cmVtfXNgLFxuICAgICAge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMXB4JyA6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjY2RlM2M4JyxcbiAgICAgIH1cbiAgICApLnNldE9yaWdpbigxLCAwLjUpO1xuICAgIHRoaXMudG9wSHVkLmFkZCh0aGlzLnRpbWVyVGV4dFJlZik7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRUcmF5SHVkKCk6IHZvaWQge1xuICAgIHRoaXMudHJheUh1ZC5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSB3IDwgNzIwIHx8IGggPCA0ODA7XG4gICAgY29uc3QgdHJheUggPSBjb21wYWN0ID8gODIgOiA5NjtcbiAgICBjb25zdCB0cmF5WSA9IGggLSB0cmF5SCAvIDI7XG5cbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3IC8gMiwgdHJheVksIHcsIHRyYXlILCAweDE2MjkxYiwgMC45NCk7XG4gICAgY29uc3QgbGluZSA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3IC8gMiwgaCAtIHRyYXlILCB3LCAyLCAweGQ5Yjg2YywgMC44NSk7XG4gICAgdGhpcy50cmF5SHVkLmFkZChbYmcsIGxpbmVdKTtcblxuICAgIC8vIFJpZ2h0LXNpZGUgYWN0aW9uIGJ1dHRvbnM6IFJPVEFURSAoOTBcdTAwQjApLCBVTkRPLCBSRVNFVFxuICAgIGNvbnN0IGJ0blcgPSBjb21wYWN0ID8gNjQgOiA4NDtcbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDQ0IDogNDg7XG4gICAgY29uc3QgYnRuR2FwID0gY29tcGFjdCA/IDYgOiAxMDtcbiAgICBjb25zdCByaWdodE1hcmdpbiA9IGNvbXBhY3QgPyAxMiA6IDIwO1xuICAgIGNvbnN0IGFjdGlvbnNUb3RhbFcgPSBidG5XICogMyArIGJ0bkdhcCAqIDIgKyByaWdodE1hcmdpbjtcblxuICAgIGNvbnN0IHJlc2V0WCA9IHcgLSByaWdodE1hcmdpbiAtIGJ0blcgLyAyO1xuICAgIGNvbnN0IHVuZG9YID0gcmVzZXRYIC0gYnRuVyAtIGJ0bkdhcDtcbiAgICBjb25zdCByb3RYID0gdW5kb1ggLSBidG5XIC0gYnRuR2FwO1xuXG4gICAgY29uc3Qgcm90QnRuID0gdGhpcy5tYWtlSHVkQnV0dG9uKHJvdFgsIHRyYXlZLCBidG5XLCBidG5ILCBjb21wYWN0ID8gJ1JPVCA5MFx1MDBCMCcgOiAnUk9UQVRFJywgMHgzYjZlOGMsICgpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlUm90YXRlQWN0aW9uKCk7XG4gICAgfSk7XG4gICAgY29uc3QgdW5kb0J0biA9IHRoaXMubWFrZUh1ZEJ1dHRvbih1bmRvWCwgdHJheVksIGJ0blcsIGJ0bkgsICdVTkRPJywgMHg2ZTUyMzIsICgpID0+IHtcbiAgICAgIHRoaXMudW5kb0xhc3RCZWQoKTtcbiAgICB9KTtcbiAgICBjb25zdCByZXNldEJ0biA9IHRoaXMubWFrZUh1ZEJ1dHRvbihyZXNldFgsIHRyYXlZLCBidG5XLCBidG5ILCAnUkVTRVQnLCAweDZlMzIzMiwgKCkgPT4ge1xuICAgICAgdGhpcy5yZXNldENvdXJ0eWFyZCgpO1xuICAgIH0pO1xuICAgIHRoaXMudHJheUh1ZC5hZGQoW3JvdEJ0biwgdW5kb0J0biwgcmVzZXRCdG5dKTtcblxuICAgIC8vIExlZnQvY2VudGVyIFNlZWQgUGFja2V0IHRyYXlcbiAgICBjb25zdCBwYWNrZXRzID0gdGhpcy5sZXZlbC5wYWNrZXRzO1xuICAgIGNvbnN0IGxlZnRNYXJnaW4gPSBjb21wYWN0ID8gMTAgOiAyMDtcbiAgICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgxODAsIHcgLSBhY3Rpb25zVG90YWxXIC0gbGVmdE1hcmdpbiAtIDEyKTtcbiAgICBjb25zdCBjYXJkR2FwID0gY29tcGFjdCA/IDYgOiAxMDtcbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKGNvbXBhY3QgPyA5OCA6IDEyNCwgTWF0aC5mbG9vcigoYXZhaWxXIC0gY2FyZEdhcCAqIChwYWNrZXRzLmxlbmd0aCAtIDEpKSAvIHBhY2tldHMubGVuZ3RoKSk7XG4gICAgY29uc3QgY2FyZEggPSBjb21wYWN0ID8gNjQgOiA3NDtcbiAgICBjb25zdCB0b3RhbENhcmRzVyA9IGNhcmRXICogcGFja2V0cy5sZW5ndGggKyBjYXJkR2FwICogKHBhY2tldHMubGVuZ3RoIC0gMSk7XG4gICAgY29uc3Qgc3RhcnRYID0gbGVmdE1hcmdpbiArIE1hdGgubWF4KDAsIChhdmFpbFcgLSB0b3RhbENhcmRzVykgLyAyKSArIGNhcmRXIC8gMjtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcGFja2V0cy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgcGt0ID0gcGFja2V0c1tpXTtcbiAgICAgIGNvbnN0IHBsYWNlZCA9IHRoaXMuaXNQYWNrZXRQbGFjZWQocGt0LmlkKTtcbiAgICAgIGNvbnN0IHNlbGVjdGVkID0gIXBsYWNlZCAmJiB0aGlzLnNlbGVjdGVkUGFja2V0SWQgPT09IHBrdC5pZDtcbiAgICAgIGNvbnN0IHN0eWxlID0gRkxPV0VSX1NUWUxFU1twa3QuZmxvd2VyXTtcbiAgICAgIGNvbnN0IGN4ID0gc3RhcnRYICsgaSAqIChjYXJkVyArIGNhcmRHYXApO1xuICAgICAgY29uc3QgY3kgPSB0cmF5WSArIChzZWxlY3RlZCA/IC00IDogMCk7XG5cbiAgICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5jb250YWluZXIoY3gsIGN5KTtcbiAgICAgIGNvbnN0IGNhcmRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY2FyZEdmeC5maWxsU3R5bGUocGxhY2VkID8gMHgxZTJjMjEgOiBzZWxlY3RlZCA/IDB4MzU1YzNjIDogMHgyNTNlMmIsIHBsYWNlZCA/IDAuNjUgOiAwLjk4KTtcbiAgICAgIGNhcmRHZnguZmlsbFJvdW5kZWRSZWN0KC1jYXJkVyAvIDIsIC1jYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTApO1xuICAgICAgY2FyZEdmeC5saW5lU3R5bGUoc2VsZWN0ZWQgPyAzIDogMS41LCBwbGFjZWQgPyAweDVjNzM1ZiA6IHNlbGVjdGVkID8gMHhmN2QxNjggOiBzdHlsZS5jb2xvciwgMSk7XG4gICAgICBjYXJkR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC1jYXJkVyAvIDIsIC1jYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTApO1xuICAgICAgY2FyZC5hZGQoY2FyZEdmeCk7XG5cbiAgICAgIC8vIEZsb3dlciBzcHJpdGUgaWNvblxuICAgICAgY29uc3QgaWNvblNjYWxlID0gKGNvbXBhY3QgPyAyNiA6IDMyKSAvIDI0MTtcbiAgICAgIGNvbnN0IGljb24gPSB0aGlzLmFkZC5zcHJpdGUoLWNhcmRXIC8gMiArIChjb21wYWN0ID8gMTggOiAyNCksIDAsICdmbG93ZXJzX3NoZWV0Jywgc3R5bGUuZnJhbWUpXG4gICAgICAgIC5zZXRTY2FsZShpY29uU2NhbGUpXG4gICAgICAgIC5zZXRBbHBoYShwbGFjZWQgPyAwLjM1IDogMSk7XG4gICAgICBjYXJkLmFkZChpY29uKTtcblxuICAgICAgLy8gU2VlZCBjb3VudFxuICAgICAgY29uc3QgdHh0WCA9IGNvbXBhY3QgPyAxMCA6IDE0O1xuICAgICAgY29uc3Qgc2VlZExibCA9IHRoaXMuYWRkLnRleHQodHh0WCwgcGxhY2VkID8gLTggOiBwa3QuaGludCA/IC0xMCA6IC00LCBgJHtwa3Quc2VlZHN9YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTVweCcgOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiBwbGFjZWQgPyAnIzdmOTk4MicgOiAnI2ZmZmRmNScsXG4gICAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNhcmQuYWRkKHNlZWRMYmwpO1xuXG4gICAgICBjb25zdCBzdWJTdHIgPSBwbGFjZWQgPyAnRE9ORSBcdTI3MTMnIDogcGt0LmhpbnQgPyBwa3QuaGludCA6ICdTRUVEUyc7XG4gICAgICBjb25zdCBzdWJMYmwgPSB0aGlzLmFkZC50ZXh0KHR4dFgsIHBsYWNlZCA/IDEyIDogcGt0LmhpbnQgPyAxMiA6IDE0LCBzdWJTdHIsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiBwbGFjZWQgPyAnIzg2YzQ4YScgOiAnI2U1ZDRhMScsXG4gICAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNhcmQuYWRkKHN1YkxibCk7XG5cbiAgICAgIGNvbnN0IGhpdCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCBNYXRoLm1heChjYXJkVywgNDQpLCBNYXRoLm1heChjYXJkSCwgNDQpLCAwLCAwKVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgaGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgYXVkaW9NYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgICAgICBpZiAodGhpcy5zb2x2ZWQpIHJldHVybjtcbiAgICAgICAgaWYgKHBsYWNlZCkge1xuICAgICAgICAgIC8vIFRhcHBpbmcgYW4gYWxyZWFkeS1wbGFjZWQgcGFja2V0IHVwcm9vdHMgaXQgc28gaXQgY2FuIGJlIHJlLXBsYW50ZWQhXG4gICAgICAgICAgdGhpcy51cHJvb3RCZWRCeVBhY2tldElkKHBrdC5pZCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZFBhY2tldElkID0gcGt0LmlkO1xuICAgICAgICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICd1aV9jbGljaycsIDAuNTUpO1xuICAgICAgICAgIHRoaXMucmVidWlsZFRyYXlIdWQoKTtcbiAgICAgICAgICB0aGlzLnN5bmNTdGF0ZSgpO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICAgIGNhcmQuYWRkKGhpdCk7XG4gICAgICB0aGlzLnRyYXlIdWQuYWRkKGNhcmQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbWFrZUh1ZEJ1dHRvbihcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBmaWxsQ29sb3I6IG51bWJlcixcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkXG4gICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSk7XG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgZHJhdyA9IChvdmVyOiBib29sZWFuKSA9PiB7XG4gICAgICBnLmNsZWFyKCk7XG4gICAgICBnLmZpbGxTdHlsZShvdmVyID8gUGhhc2VyLkRpc3BsYXkuQ29sb3IuSW50ZWdlclRvQ29sb3IoZmlsbENvbG9yKS5icmlnaHRlbigxNikuY29sb3IgOiBmaWxsQ29sb3IsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDkpO1xuICAgICAgZy5saW5lU3R5bGUoMiwgMHhkOWI4NmMsIDAuOTUpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOSk7XG4gICAgfTtcbiAgICBkcmF3KGZhbHNlKTtcblxuICAgIGNvbnN0IHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsIGxhYmVsLCB7XG4gICAgICBmb250RmFtaWx5OiAnU2lsa3NjcmVlbiwgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiB3IDwgNzAgPyAnMTBweCcgOiAnMTJweCcsXG4gICAgICBjb2xvcjogJyNmZmZlZjUnLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgaGl0ID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIE1hdGgubWF4KHcsIDQ0KSwgTWF0aC5tYXgoaCwgNDQpLCAwLCAwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBoaXQub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gZHJhdyh0cnVlKSk7XG4gICAgaGl0Lm9uKCdwb2ludGVyb3V0JywgKCkgPT4gZHJhdyhmYWxzZSkpO1xuICAgIGhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBhdWRpb01hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgICBvbkNsaWNrKCk7XG4gICAgfSk7XG4gICAgYy5hZGQoW2csIHQsIGhpdF0pO1xuICAgIHJldHVybiBjO1xuICB9XG5cbiAgcHJpdmF0ZSB3b3JsZFRvR3JpZCh4OiBudW1iZXIsIHk6IG51bWJlcik6IHsgcm93OiBudW1iZXI7IGNvbDogbnVtYmVyIH0gfCBudWxsIHtcbiAgICBjb25zdCBjb2wgPSBNYXRoLmZsb29yKCh4IC0gdGhpcy5ncmlkT3JpZ2luWCkgLyB0aGlzLnRpbGVTaXplKTtcbiAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKCh5IC0gdGhpcy5ncmlkT3JpZ2luWSkgLyB0aGlzLnRpbGVTaXplKTtcbiAgICBpZiAocm93IDwgMCB8fCByb3cgPj0gdGhpcy5ncmlkUm93cyB8fCBjb2wgPCAwIHx8IGNvbCA+PSB0aGlzLmdyaWRDb2xzKSB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gICAgcmV0dXJuIHsgcm93LCBjb2wgfTtcbiAgfVxuXG4gIHByaXZhdGUgd29ybGRUb0NsYW1wZWRHcmlkKHg6IG51bWJlciwgeTogbnVtYmVyKTogeyByb3c6IG51bWJlcjsgY29sOiBudW1iZXIgfSB7XG4gICAgY29uc3QgY29sID0gUGhhc2VyLk1hdGguQ2xhbXAoTWF0aC5mbG9vcigoeCAtIHRoaXMuZ3JpZE9yaWdpblgpIC8gdGhpcy50aWxlU2l6ZSksIDAsIHRoaXMuZ3JpZENvbHMgLSAxKTtcbiAgICBjb25zdCByb3cgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLmZsb29yKCh5IC0gdGhpcy5ncmlkT3JpZ2luWSkgLyB0aGlzLnRpbGVTaXplKSwgMCwgdGhpcy5ncmlkUm93cyAtIDEpO1xuICAgIHJldHVybiB7IHJvdywgY29sIH07XG4gIH1cblxuICBwcml2YXRlIGdldEJlZEF0KHJvdzogbnVtYmVyLCBjb2w6IG51bWJlcik6IFBsYWNlZEJlZCB8IG51bGwge1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLnBsYWNlZEJlZHMpIHtcbiAgICAgIGlmIChyb3cgPj0gYi5yb3cgJiYgcm93IDwgYi5yb3cgKyBiLnJvd3MgJiYgY29sID49IGIuY29sICYmIGNvbCA8IGIuY29sICsgYi5jb2xzKSB7XG4gICAgICAgIHJldHVybiBiO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gbnVsbDtcbiAgfVxuXG4gIHByaXZhdGUgaXNQYWNrZXRQbGFjZWQocGFja2V0SWQ6IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLnBsYWNlZEJlZHMuc29tZSgoYikgPT4gYi5wYWNrZXRJZCA9PT0gcGFja2V0SWQpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTZWxlY3RlZFBhY2tldCgpOiBTZWVkUGFja2V0RGVmIHwgbnVsbCB7XG4gICAgaWYgKCF0aGlzLnNlbGVjdGVkUGFja2V0SWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IHBrdCA9IHRoaXMubGV2ZWwucGFja2V0cy5maW5kKChwKSA9PiBwLmlkID09PSB0aGlzLnNlbGVjdGVkUGFja2V0SWQpO1xuICAgIGlmICghcGt0IHx8IHRoaXMuaXNQYWNrZXRQbGFjZWQocGt0LmlkKSkgcmV0dXJuIG51bGw7XG4gICAgcmV0dXJuIHBrdDtcbiAgfVxuXG4gIHByaXZhdGUgYXV0b1NlbGVjdE5leHRQYWNrZXQoKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMubGV2ZWwucGFja2V0cy5maW5kKChwKSA9PiAhdGhpcy5pc1BhY2tldFBsYWNlZChwLmlkKSk7XG4gICAgdGhpcy5zZWxlY3RlZFBhY2tldElkID0gbmV4dCA/IG5leHQuaWQgOiBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRGaWxsZWRUaWxlQ291bnQoKTogbnVtYmVyIHtcbiAgICBsZXQgc3VtID0gMDtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5wbGFjZWRCZWRzKSBzdW0gKz0gYi5zZWVkcztcbiAgICByZXR1cm4gc3VtO1xuICB9XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJEb3duKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgYXVkaW9NYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgIGlmICh0aGlzLnNvbHZlZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgY2VsbCA9IHRoaXMud29ybGRUb0dyaWQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIGlmICghY2VsbCkgcmV0dXJuO1xuXG4gICAgY29uc3QgZXhpc3RpbmcgPSB0aGlzLmdldEJlZEF0KGNlbGwucm93LCBjZWxsLmNvbCk7XG4gICAgaWYgKGV4aXN0aW5nKSB7XG4gICAgICBpZiAocG9pbnRlci5yaWdodEJ1dHRvbkRvd24oKSkge1xuICAgICAgICB0aGlzLnVwcm9vdEJlZEJ5UGFja2V0SWQoZXhpc3RpbmcucGFja2V0SWQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICAvLyBSZW1lbWJlciBiZWQgc28gYSBxdWljayBjbGljayB1cHJvb3RzIGl0IGNsZWFubHlcbiAgICAgIHRoaXMuZHJhZ1N0YXJ0QmVkID0gZXhpc3Rpbmc7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMubGV2ZWwuZ3JpZFtjZWxsLnJvd11bY2VsbC5jb2xdICE9PSAnLicpIHtcbiAgICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdlcnJvcl90aHVkJywgMC40KTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KCdTdG9uZSBvYnN0YWNsZSEgUGxhbnQgb25seSBvbiBvcGVuIGJyb3duIHNvaWwuJywgMi4yKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuZ2V0U2VsZWN0ZWRQYWNrZXQoKSkge1xuICAgICAgdGhpcy5hdXRvU2VsZWN0TmV4dFBhY2tldCgpO1xuICAgICAgaWYgKCF0aGlzLmdldFNlbGVjdGVkUGFja2V0KCkpIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgIHRoaXMuZHJhZ1N0YXJ0QmVkID0gbnVsbDtcbiAgICB0aGlzLmxhc3RUaWNrQ2VsbEtleSA9IGAke2NlbGwucm93fSwke2NlbGwuY29sfWA7XG4gICAgdGhpcy51cGRhdGVEcmFnU2VsZWN0aW9uKGNlbGwucm93LCBjZWxsLmNvbCwgY2VsbC5yb3csIGNlbGwuY29sKTtcbiAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAndHJvd2VsX3RpY2snLCAwLjUpO1xuICB9XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJNb3ZlKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmcgfHwgIXRoaXMuZHJhZ1NlbCB8fCB0aGlzLnNvbHZlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGNlbGwgPSB0aGlzLndvcmxkVG9DbGFtcGVkR3JpZChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgY29uc3Qga2V5ID0gYCR7Y2VsbC5yb3d9LCR7Y2VsbC5jb2x9YDtcbiAgICBpZiAoa2V5ICE9PSB0aGlzLmxhc3RUaWNrQ2VsbEtleSkge1xuICAgICAgdGhpcy5sYXN0VGlja0NlbGxLZXkgPSBrZXk7XG4gICAgICB0aGlzLnVwZGF0ZURyYWdTZWxlY3Rpb24odGhpcy5kcmFnU2VsLmFuY2hvclJvdywgdGhpcy5kcmFnU2VsLmFuY2hvckNvbCwgY2VsbC5yb3csIGNlbGwuY29sKTtcbiAgICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICd0cm93ZWxfdGljaycsIDAuMzUsIFBoYXNlci5NYXRoLkJldHdlZW4oLTgwLCAxMjApKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uUG9pbnRlclVwKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc29sdmVkKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5kcmFnU3RhcnRCZWQpIHtcbiAgICAgIGNvbnN0IGNlbGwgPSB0aGlzLndvcmxkVG9HcmlkKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGlmIChjZWxsICYmIHRoaXMuZ2V0QmVkQXQoY2VsbC5yb3csIGNlbGwuY29sKT8ucGFja2V0SWQgPT09IHRoaXMuZHJhZ1N0YXJ0QmVkLnBhY2tldElkKSB7XG4gICAgICAgIHRoaXMudXByb290QmVkQnlQYWNrZXRJZCh0aGlzLmRyYWdTdGFydEJlZC5wYWNrZXRJZCk7XG4gICAgICB9XG4gICAgICB0aGlzLmRyYWdTdGFydEJlZCA9IG51bGw7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLmlzRHJhZ2dpbmcgfHwgIXRoaXMuZHJhZ1NlbCkgcmV0dXJuO1xuICAgIGNvbnN0IHNlbCA9IHRoaXMuZHJhZ1NlbDtcbiAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmRyYWdTZWwgPSBudWxsO1xuICAgIHRoaXMuZHJhZ0dmeC5jbGVhcigpO1xuICAgIHRoaXMuZHJhZ1BpbGwuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICBjb25zdCBwa3QgPSB0aGlzLmdldFNlbGVjdGVkUGFja2V0KCk7XG4gICAgaWYgKCFwa3QpIHJldHVybjtcblxuICAgIGlmIChzZWwuYmxvY2tlZCkge1xuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ2Vycm9yX3RodWQnLCAwLjU1KTtcbiAgICAgIHRoaXMuc2hvd1RvYXN0KCdCbG9ja2VkIGJ5IG9ic3RhY2xlIG9yIGFub3RoZXIgYmVkISBUcnkgcm90YXRpbmcgKFIpLicsIDIuNik7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKCFzZWwuZXhhY3RNYXRjaCkge1xuICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ2Vycm9yX3RodWQnLCAwLjUpO1xuICAgICAgdGhpcy5zaG93VG9hc3QoYCR7c2VsLnJvd3N9IFx1MDBENyAke3NlbC5jb2xzfSA9ICR7c2VsLmFyZWF9LCBidXQgdGhpcyBwYWNrZXQgaGFzICR7cGt0LnNlZWRzfSBzZWVkcyFgLCAyLjgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFZhbGlkIGV4YWN0IHJlY3Rhbmd1bGFyIGFycmF5IFx1MjAxNCBwbGFudCBpdCFcbiAgICB0aGlzLnBsYW50QmVkKHtcbiAgICAgIHBhY2tldElkOiBwa3QuaWQsXG4gICAgICBmbG93ZXI6IHBrdC5mbG93ZXIsXG4gICAgICByb3c6IHNlbC5yMCxcbiAgICAgIGNvbDogc2VsLmMwLFxuICAgICAgcm93czogc2VsLnJvd3MsXG4gICAgICBjb2xzOiBzZWwuY29scyxcbiAgICAgIHNlZWRzOiBwa3Quc2VlZHMsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZURyYWdTZWxlY3Rpb24oYW5jaG9yUm93OiBudW1iZXIsIGFuY2hvckNvbDogbnVtYmVyLCBlbmRSb3c6IG51bWJlciwgZW5kQ29sOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByMCA9IE1hdGgubWluKGFuY2hvclJvdywgZW5kUm93KTtcbiAgICBjb25zdCBjMCA9IE1hdGgubWluKGFuY2hvckNvbCwgZW5kQ29sKTtcbiAgICBjb25zdCByb3dzID0gTWF0aC5hYnMoZW5kUm93IC0gYW5jaG9yUm93KSArIDE7XG4gICAgY29uc3QgY29scyA9IE1hdGguYWJzKGVuZENvbCAtIGFuY2hvckNvbCkgKyAxO1xuICAgIGNvbnN0IGFyZWEgPSByb3dzICogY29scztcblxuICAgIGNvbnN0IHBrdCA9IHRoaXMuZ2V0U2VsZWN0ZWRQYWNrZXQoKTtcbiAgICBjb25zdCBibG9ja2VkID0gIXRoaXMuaXNSZWN0Q2xlYXIocjAsIGMwLCByb3dzLCBjb2xzKTtcbiAgICBjb25zdCBleGFjdE1hdGNoID0gQm9vbGVhbihwa3QgJiYgIWJsb2NrZWQgJiYgYXJlYSA9PT0gcGt0LnNlZWRzKTtcblxuICAgIHRoaXMuZHJhZ1NlbCA9IHsgYW5jaG9yUm93LCBhbmNob3JDb2wsIGVuZFJvdywgZW5kQ29sLCByMCwgYzAsIHJvd3MsIGNvbHMsIGFyZWEsIGJsb2NrZWQsIGV4YWN0TWF0Y2ggfTtcbiAgICB0aGlzLmxhc3RFcXVhdGlvbiA9IGAke3Jvd3N9IFx1MDBENyAke2NvbHN9ID0gJHthcmVhfWA7XG5cbiAgICAvLyBNb3ZlIGdhcmRlbmVyIHRvd2FyZCBhY3RpdmUgY2hhbGsgY29ybmVyXG4gICAgdGhpcy5nYXJkZW5lclRhcmdldC54ID0gdGhpcy5ncmlkT3JpZ2luWCArIChjMCArIGNvbHMpICogdGhpcy50aWxlU2l6ZSArIHRoaXMudGlsZVNpemUgKiAwLjI1O1xuICAgIHRoaXMuZ2FyZGVuZXJUYXJnZXQueSA9IHRoaXMuZ3JpZE9yaWdpblkgKyAocjAgKyByb3dzIC8gMikgKiB0aGlzLnRpbGVTaXplO1xuXG4gICAgdGhpcy5yZW5kZXJEcmFnT3ZlcmxheSgpO1xuICAgIHRoaXMuc3luY1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGlzUmVjdENsZWFyKHIwOiBudW1iZXIsIGMwOiBudW1iZXIsIHJvd3M6IG51bWJlciwgY29sczogbnVtYmVyLCBpZ25vcmVQYWNrZXRJZD86IHN0cmluZyk6IGJvb2xlYW4ge1xuICAgIGlmIChyMCA8IDAgfHwgYzAgPCAwIHx8IHIwICsgcm93cyA+IHRoaXMuZ3JpZFJvd3MgfHwgYzAgKyBjb2xzID4gdGhpcy5ncmlkQ29scykge1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBmb3IgKGxldCByID0gcjA7IHIgPCByMCArIHJvd3M7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IGMwOyBjIDwgYzAgKyBjb2xzOyBjKyspIHtcbiAgICAgICAgaWYgKHRoaXMubGV2ZWwuZ3JpZFtyXVtjXSAhPT0gJy4nKSByZXR1cm4gZmFsc2U7XG4gICAgICAgIGNvbnN0IGIgPSB0aGlzLmdldEJlZEF0KHIsIGMpO1xuICAgICAgICBpZiAoYiAmJiBiLnBhY2tldElkICE9PSBpZ25vcmVQYWNrZXRJZCkgcmV0dXJuIGZhbHNlO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRHJhZ092ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5kcmFnR2Z4LmNsZWFyKCk7XG4gICAgaWYgKCF0aGlzLmRyYWdTZWwpIHtcbiAgICAgIHRoaXMuZHJhZ1BpbGwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3Qgc2VsID0gdGhpcy5kcmFnU2VsO1xuICAgIGNvbnN0IHBrdCA9IHRoaXMuZ2V0U2VsZWN0ZWRQYWNrZXQoKTtcbiAgICBjb25zdCB0cyA9IHRoaXMudGlsZVNpemU7XG4gICAgY29uc3QgeCA9IHRoaXMuZ3JpZE9yaWdpblggKyBzZWwuYzAgKiB0cztcbiAgICBjb25zdCB5ID0gdGhpcy5ncmlkT3JpZ2luWSArIHNlbC5yMCAqIHRzO1xuICAgIGNvbnN0IHcgPSBzZWwuY29scyAqIHRzO1xuICAgIGNvbnN0IGggPSBzZWwucm93cyAqIHRzO1xuXG4gICAgY29uc3QgZmlsbENvbG9yID0gc2VsLmJsb2NrZWRcbiAgICAgID8gMHhlMDUyNTJcbiAgICAgIDogc2VsLmV4YWN0TWF0Y2hcbiAgICAgICAgPyAweDRjZDk2NFxuICAgICAgICA6IHBrdFxuICAgICAgICAgID8gRkxPV0VSX1NUWUxFU1twa3QuZmxvd2VyXS5jb2xvclxuICAgICAgICAgIDogMHhmNWQwNmU7XG5cbiAgICB0aGlzLmRyYWdHZnguZmlsbFN0eWxlKGZpbGxDb2xvciwgc2VsLmV4YWN0TWF0Y2ggPyAwLjQyIDogMC4yOCk7XG4gICAgdGhpcy5kcmFnR2Z4LmZpbGxSZWN0KHggKyAyLCB5ICsgMiwgdyAtIDQsIGggLSA0KTtcblxuICAgIC8vIENyaXNwIGRhc2hlZCBjaGFsayBsaW5lIGJvcmRlclxuICAgIGNvbnN0IGxpbmVDb2xvciA9IHNlbC5ibG9ja2VkID8gMHhmZjllOWUgOiBzZWwuZXhhY3RNYXRjaCA/IDB4ZDRmZmRhIDogMHhmZmZkZjI7XG4gICAgdGhpcy5kcmFnR2Z4LmxpbmVTdHlsZSgzLCBsaW5lQ29sb3IsIDAuOTYpO1xuICAgIHRoaXMuZHJhd0Rhc2hlZFJlY3QodGhpcy5kcmFnR2Z4LCB4ICsgMiwgeSArIDIsIHcgLSA0LCBoIC0gNCwgOCwgNSk7XG5cbiAgICAvLyBXb29kZW4gY2hhbGsgc3Rha2VzIGF0IGFsbCA0IGNvcm5lcnNcbiAgICB0aGlzLmRyYWdHZnguZmlsbFN0eWxlKDB4ZmZmN2RjLCAxKTtcbiAgICBjb25zdCBjb3JuZXJzID0gW1xuICAgICAgW3ggKyAyLCB5ICsgMl0sXG4gICAgICBbeCArIHcgLSAyLCB5ICsgMl0sXG4gICAgICBbeCArIDIsIHkgKyBoIC0gMl0sXG4gICAgICBbeCArIHcgLSAyLCB5ICsgaCAtIDJdLFxuICAgIF07XG4gICAgZm9yIChjb25zdCBbY3gsIGN5XSBvZiBjb3JuZXJzKSB7XG4gICAgICB0aGlzLmRyYWdHZnguZmlsbENpcmNsZShjeCwgY3ksIDQpO1xuICAgIH1cblxuICAgIC8vIEZsb2F0aW5nIGxpdmUgZXF1YXRpb24gcGlsbCBhYm92ZSB0aGUgZHJhZ2dlZCByZWN0YW5nbGVcbiAgICBsZXQgbGFiZWwgPSBgJHtzZWwucm93c30gXHUwMEQ3ICR7c2VsLmNvbHN9ID0gJHtzZWwuYXJlYX1gO1xuICAgIGlmIChzZWwuYmxvY2tlZCkge1xuICAgICAgbGFiZWwgPSBgJHtzZWwucm93c30gXHUwMEQ3ICR7c2VsLmNvbHN9ICBCTE9DS0VEYDtcbiAgICB9IGVsc2UgaWYgKHNlbC5leGFjdE1hdGNoKSB7XG4gICAgICBsYWJlbCA9IGAke3NlbC5yb3dzfSBcdTAwRDcgJHtzZWwuY29sc30gPSAke3NlbC5hcmVhfSBcdTI3MTNgO1xuICAgIH0gZWxzZSBpZiAocGt0KSB7XG4gICAgICBsYWJlbCA9IGAke3NlbC5yb3dzfSBcdTAwRDcgJHtzZWwuY29sc30gPSAke3NlbC5hcmVhfSAvICR7cGt0LnNlZWRzfWA7XG4gICAgfVxuXG4gICAgdGhpcy5kcmFnUGlsbFR4dC5zZXRUZXh0KGxhYmVsKTtcbiAgICBjb25zdCBwaWxsVyA9IHRoaXMuZHJhZ1BpbGxUeHQud2lkdGggKyAyNDtcbiAgICBjb25zdCBwaWxsSCA9IDMwO1xuICAgIHRoaXMuZHJhZ1BpbGxCZy5jbGVhcigpO1xuICAgIHRoaXMuZHJhZ1BpbGxCZy5maWxsU3R5bGUoc2VsLmJsb2NrZWQgPyAweDVjMWYxZiA6IHNlbC5leGFjdE1hdGNoID8gMHgxZTVjMmUgOiAweDFiMmUxZiwgMC45NCk7XG4gICAgdGhpcy5kcmFnUGlsbEJnLmZpbGxSb3VuZGVkUmVjdCgtcGlsbFcgLyAyLCAtcGlsbEggLyAyLCBwaWxsVywgcGlsbEgsIDkpO1xuICAgIHRoaXMuZHJhZ1BpbGxCZy5saW5lU3R5bGUoMiwgc2VsLmJsb2NrZWQgPyAweGZmODU4NSA6IHNlbC5leGFjdE1hdGNoID8gMHg4YmYyOGIgOiAweGYyYzk2YiwgMSk7XG4gICAgdGhpcy5kcmFnUGlsbEJnLnN0cm9rZVJvdW5kZWRSZWN0KC1waWxsVyAvIDIsIC1waWxsSCAvIDIsIHBpbGxXLCBwaWxsSCwgOSk7XG5cbiAgICBjb25zdCBwaWxsWCA9IFBoYXNlci5NYXRoLkNsYW1wKHggKyB3IC8gMiwgcGlsbFcgLyAyICsgMTAsIHRoaXMuc2NhbGUud2lkdGggLSBwaWxsVyAvIDIgLSAxMCk7XG4gICAgY29uc3QgcGlsbFkgPSBNYXRoLm1heCg2NiwgeSAtIDIyKTtcbiAgICB0aGlzLmRyYWdQaWxsLnNldFBvc2l0aW9uKHBpbGxYLCBwaWxsWSkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Rhc2hlZFJlY3QoXG4gICAgZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGRhc2g6IG51bWJlcixcbiAgICBnYXA6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBkcmF3RWRnZSA9ICh4MDogbnVtYmVyLCB5MDogbnVtYmVyLCB4MTogbnVtYmVyLCB5MTogbnVtYmVyKSA9PiB7XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih4MCwgeTAsIHgxLCB5MSk7XG4gICAgICBjb25zdCBzdGVwID0gZGFzaCArIGdhcDtcbiAgICAgIGZvciAobGV0IGQgPSAwOyBkIDwgZGlzdDsgZCArPSBzdGVwKSB7XG4gICAgICAgIGNvbnN0IHQwID0gZCAvIGRpc3Q7XG4gICAgICAgIGNvbnN0IHQxID0gTWF0aC5taW4oMSwgKGQgKyBkYXNoKSAvIGRpc3QpO1xuICAgICAgICBnZnguYmVnaW5QYXRoKCk7XG4gICAgICAgIGdmeC5tb3ZlVG8oUGhhc2VyLk1hdGguTGluZWFyKHgwLCB4MSwgdDApLCBQaGFzZXIuTWF0aC5MaW5lYXIoeTAsIHkxLCB0MCkpO1xuICAgICAgICBnZngubGluZVRvKFBoYXNlci5NYXRoLkxpbmVhcih4MCwgeDEsIHQxKSwgUGhhc2VyLk1hdGguTGluZWFyKHkwLCB5MSwgdDEpKTtcbiAgICAgICAgZ2Z4LnN0cm9rZVBhdGgoKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIGRyYXdFZGdlKHgsIHksIHggKyB3LCB5KTtcbiAgICBkcmF3RWRnZSh4ICsgdywgeSwgeCArIHcsIHkgKyBoKTtcbiAgICBkcmF3RWRnZSh4ICsgdywgeSArIGgsIHgsIHkgKyBoKTtcbiAgICBkcmF3RWRnZSh4LCB5ICsgaCwgeCwgeSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJvdGF0ZUFjdGlvbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zb2x2ZWQpIHJldHVybjtcblxuICAgIC8vIENhc2UgMTogQWN0aXZlbHkgZHJhZ2dpbmcgXHUyMDE0IGZsaXAgUiBcdTAwRDcgQyBpbnRvIEMgXHUwMEQ3IFIgYXJvdW5kIGFuY2hvciFcbiAgICBpZiAodGhpcy5pc0RyYWdnaW5nICYmIHRoaXMuZHJhZ1NlbCkge1xuICAgICAgY29uc3Qgc2VsID0gdGhpcy5kcmFnU2VsO1xuICAgICAgY29uc3Qgb2xkUm93cyA9IHNlbC5yb3dzO1xuICAgICAgY29uc3Qgb2xkQ29scyA9IHNlbC5jb2xzO1xuICAgICAgY29uc3QgbmV3Um93cyA9IG9sZENvbHM7XG4gICAgICBjb25zdCBuZXdDb2xzID0gb2xkUm93cztcbiAgICAgIGNvbnN0IGRpclIgPSBzZWwuZW5kUm93ID49IHNlbC5hbmNob3JSb3cgPyAxIDogLTE7XG4gICAgICBjb25zdCBkaXJDID0gc2VsLmVuZENvbCA+PSBzZWwuYW5jaG9yQ29sID8gMSA6IC0xO1xuICAgICAgbGV0IG5ld0VuZFJvdyA9IHNlbC5hbmNob3JSb3cgKyBkaXJSICogKG5ld1Jvd3MgLSAxKTtcbiAgICAgIGxldCBuZXdFbmRDb2wgPSBzZWwuYW5jaG9yQ29sICsgZGlyQyAqIChuZXdDb2xzIC0gMSk7XG4gICAgICBuZXdFbmRSb3cgPSBQaGFzZXIuTWF0aC5DbGFtcChuZXdFbmRSb3csIDAsIHRoaXMuZ3JpZFJvd3MgLSAxKTtcbiAgICAgIG5ld0VuZENvbCA9IFBoYXNlci5NYXRoLkNsYW1wKG5ld0VuZENvbCwgMCwgdGhpcy5ncmlkQ29scyAtIDEpO1xuXG4gICAgICB0aGlzLnJvdGF0aW9uc1VzZWQrKztcbiAgICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdyb3RhdGVfd2hvb3NoJywgMC42NSk7XG4gICAgICB0aGlzLnVwZGF0ZURyYWdTZWxlY3Rpb24oc2VsLmFuY2hvclJvdywgc2VsLmFuY2hvckNvbCwgbmV3RW5kUm93LCBuZXdFbmRDb2wpO1xuICAgICAgdGhpcy5zaG93Q29tbXV0YXRpdml0eUJhZGdlKGAke29sZFJvd3N9IFx1MDBENyAke29sZENvbHN9ID0gJHtvbGRDb2xzfSBcdTAwRDcgJHtvbGRSb3dzfSA9ICR7b2xkUm93cyAqIG9sZENvbHN9IWApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENhc2UgMjogTm90IGRyYWdnaW5nIFx1MjAxNCB0cnkgcm90YXRpbmcgdGhlIG1vc3QgcmVjZW50bHkgcGxhY2VkIGJlZCBpbiBwbGFjZSBpZiBpdCBmaXRzXG4gICAgY29uc3QgbGFzdEJlZCA9IHRoaXMucGxhY2VkQmVkc1t0aGlzLnBsYWNlZEJlZHMubGVuZ3RoIC0gMV07XG4gICAgaWYgKGxhc3RCZWQgJiYgbGFzdEJlZC5yb3dzICE9PSBsYXN0QmVkLmNvbHMpIHtcbiAgICAgIGNvbnN0IG5ld1Jvd3MgPSBsYXN0QmVkLmNvbHM7XG4gICAgICBjb25zdCBuZXdDb2xzID0gbGFzdEJlZC5yb3dzO1xuICAgICAgaWYgKHRoaXMuaXNSZWN0Q2xlYXIobGFzdEJlZC5yb3csIGxhc3RCZWQuY29sLCBuZXdSb3dzLCBuZXdDb2xzLCBsYXN0QmVkLnBhY2tldElkKSkge1xuICAgICAgICBjb25zdCBvbGRSID0gbGFzdEJlZC5yb3dzO1xuICAgICAgICBjb25zdCBvbGRDID0gbGFzdEJlZC5jb2xzO1xuICAgICAgICBsYXN0QmVkLnJvd3MgPSBuZXdSb3dzO1xuICAgICAgICBsYXN0QmVkLmNvbHMgPSBuZXdDb2xzO1xuICAgICAgICB0aGlzLnJvdGF0aW9uc1VzZWQrKztcbiAgICAgICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ3JvdGF0ZV93aG9vc2gnLCAwLjY1KTtcbiAgICAgICAgdGhpcy5yZWJ1aWxkRmxvd2VycygpO1xuICAgICAgICB0aGlzLnNob3dDb21tdXRhdGl2aXR5QmFkZ2UoYCR7b2xkUn0gXHUwMEQ3ICR7b2xkQ30gPSAke25ld1Jvd3N9IFx1MDBENyAke25ld0NvbHN9ID0gJHtsYXN0QmVkLnNlZWRzfSFgKTtcbiAgICAgICAgdGhpcy5zeW5jU3RhdGUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENhc2UgMzogU2hvdyBjb21tdXRhdGl2ZSBmYWN0b3IgcGFpciBwcmV2aWV3IGZvciB0aGUgY3VycmVudGx5IHNlbGVjdGVkIHNlZWQgcGFja2V0XG4gICAgdGhpcy5wcmVmZXJWZXJ0aWNhbCA9ICF0aGlzLnByZWZlclZlcnRpY2FsO1xuICAgIGNvbnN0IHBrdCA9IHRoaXMuZ2V0U2VsZWN0ZWRQYWNrZXQoKTtcbiAgICBpZiAocGt0KSB7XG4gICAgICBjb25zdCBwYWlycyA9IGdldEZhY3RvclBhaXJzKHBrdC5zZWVkcykuZmlsdGVyKChbciwgY10pID0+IHIgPD0gdGhpcy5ncmlkUm93cyAmJiBjIDw9IHRoaXMuZ3JpZENvbHMgJiYgciAhPT0gYyk7XG4gICAgICBjb25zdCBwYWlyID0gcGFpcnNbTWF0aC5mbG9vcihwYWlycy5sZW5ndGggLyAyKV0gPz8gZ2V0RmFjdG9yUGFpcnMocGt0LnNlZWRzKVswXTtcbiAgICAgIGlmIChwYWlyKSB7XG4gICAgICAgIGNvbnN0IFthLCBiXSA9IHRoaXMucHJlZmVyVmVydGljYWwgPyBbTWF0aC5tYXgocGFpclswXSwgcGFpclsxXSksIE1hdGgubWluKHBhaXJbMF0sIHBhaXJbMV0pXSA6IFtNYXRoLm1pbihwYWlyWzBdLCBwYWlyWzFdKSwgTWF0aC5tYXgocGFpclswXSwgcGFpclsxXSldO1xuICAgICAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAncm90YXRlX3dob29zaCcsIDAuNTUpO1xuICAgICAgICB0aGlzLnNob3dDb21tdXRhdGl2aXR5QmFkZ2UoYCR7YX0gXHUwMEQ3ICR7Yn0gPSAke2J9IFx1MDBENyAke2F9ID0gJHtwa3Quc2VlZHN9IWApO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdyb3RhdGVfd2hvb3NoJywgMC40NSk7XG4gICAgdGhpcy5zaG93VG9hc3QoJ0hvbGQgZHJhZyAmIHByZXNzIFIgLyBTcGFjZSB0byBmbGlwIHJvd3MgXHUwMEQ3IGNvbHVtbnMgOTBcdTAwQjAhJywgMi42KTtcbiAgfVxuXG4gIHByaXZhdGUgcGxhbnRCZWQoYmVkOiBQbGFjZWRCZWQpOiB2b2lkIHtcbiAgICB0aGlzLnBsYWNlZEJlZHMucHVzaChiZWQpO1xuICAgIHRoaXMubGFzdEVxdWF0aW9uID0gYCR7YmVkLnJvd3N9IFx1MDBENyAke2JlZC5jb2xzfSA9ICR7YmVkLnNlZWRzfWA7XG4gICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ2Jsb29tX3BvcCcsIDAuNjUpO1xuXG4gICAgdGhpcy5yZWJ1aWxkRmxvd2VycygpO1xuXG4gICAgLy8gU3RhZ2dlcmVkIGJsb29taW5nIHBvcCBhbmltYXRpb24gYWNyb3NzIHRoZSBuZXdseSBwbGFudGVkIHJlY3RhbmdsZVxuICAgIGNvbnN0IHNwcml0ZXMgPSB0aGlzLmZsb3dlclNwcml0ZXNCeUJlZC5nZXQoYmVkLnBhY2tldElkKSA/PyBbXTtcbiAgICBjb25zdCB0YXJnZXRTY2FsZSA9ICh0aGlzLnRpbGVTaXplICogMC45OCkgLyAyNDE7XG4gICAgc3ByaXRlcy5mb3JFYWNoKChzcCwgaWR4KSA9PiB7XG4gICAgICBzcC5zZXRTY2FsZSgwLjA1KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHNwLFxuICAgICAgICBzY2FsZTogdGFyZ2V0U2NhbGUsXG4gICAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICAgIGRlbGF5OiBpZHggKiAxOCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIC8vIFN1YnRsZSBwZXRhbCBwdWZmIHBhcnRpY2xlc1xuICAgIGNvbnN0IHN0eWxlID0gRkxPV0VSX1NUWUxFU1tiZWQuZmxvd2VyXTtcbiAgICBjb25zdCBjeCA9IHRoaXMuZ3JpZE9yaWdpblggKyAoYmVkLmNvbCArIGJlZC5jb2xzIC8gMikgKiB0aGlzLnRpbGVTaXplO1xuICAgIGNvbnN0IGN5ID0gdGhpcy5ncmlkT3JpZ2luWSArIChiZWQucm93ICsgYmVkLnJvd3MgLyAyKSAqIHRoaXMudGlsZVNpemU7XG4gICAgdGhpcy5zcGF3blBldGFsQnVyc3QoY3gsIGN5LCBzdHlsZS5jb2xvciwgMTApO1xuXG4gICAgLy8gR2FyZGVuZXIgY2VsZWJyYXRvcnkgaG9wXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuZ2FyZGVuZXIsXG4gICAgICB5OiB0aGlzLmdhcmRlbmVyLnkgLSAxMCxcbiAgICAgIGR1cmF0aW9uOiAxMjAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICB0aGlzLmF1dG9TZWxlY3ROZXh0UGFja2V0KCk7XG4gICAgdGhpcy5yZWJ1aWxkVHJheUh1ZCgpO1xuICAgIHRoaXMudXBkYXRlVG9wQ291bnRlcnMoKTtcbiAgICB0aGlzLnN5bmNTdGF0ZSgpO1xuXG4gICAgLy8gQ2hlY2sgd2luIG9yIG5vbi1zb2Z0bG9ja2luZyBnYXAgaGludFxuICAgIGlmICh0aGlzLmdldEZpbGxlZFRpbGVDb3VudCgpID09PSB0aGlzLnRvdGFsU29pbFRpbGVzICYmIHRoaXMucGxhY2VkQmVkcy5sZW5ndGggPT09IHRoaXMubGV2ZWwucGFja2V0cy5sZW5ndGgpIHtcbiAgICAgIHRoaXMudHJpZ2dlckZvdW50YWluVmljdG9yeSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNoZWNrRm9yQmxvY2tlZFJlbWFpbmluZ1BhY2tldHMoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwcm9vdEJlZEJ5UGFja2V0SWQocGFja2V0SWQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGlkeCA9IHRoaXMucGxhY2VkQmVkcy5maW5kSW5kZXgoKGIpID0+IGIucGFja2V0SWQgPT09IHBhY2tldElkKTtcbiAgICBpZiAoaWR4ID09PSAtMSkgcmV0dXJuO1xuICAgIGNvbnN0IFtyZW1vdmVkXSA9IHRoaXMucGxhY2VkQmVkcy5zcGxpY2UoaWR4LCAxKTtcbiAgICB0aGlzLnNlbGVjdGVkUGFja2V0SWQgPSByZW1vdmVkLnBhY2tldElkO1xuICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICd1cHJvb3QnLCAwLjYpO1xuXG4gICAgY29uc3QgY3ggPSB0aGlzLmdyaWRPcmlnaW5YICsgKHJlbW92ZWQuY29sICsgcmVtb3ZlZC5jb2xzIC8gMikgKiB0aGlzLnRpbGVTaXplO1xuICAgIGNvbnN0IGN5ID0gdGhpcy5ncmlkT3JpZ2luWSArIChyZW1vdmVkLnJvdyArIHJlbW92ZWQucm93cyAvIDIpICogdGhpcy50aWxlU2l6ZTtcbiAgICB0aGlzLnNwYXduUGV0YWxCdXJzdChjeCwgY3ksIDB4OGY2YjQ3LCA3KTtcblxuICAgIHRoaXMucmVidWlsZEZsb3dlcnMoKTtcbiAgICB0aGlzLnJlYnVpbGRUcmF5SHVkKCk7XG4gICAgdGhpcy51cGRhdGVUb3BDb3VudGVycygpO1xuICAgIHRoaXMuc3luY1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHVuZG9MYXN0QmVkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNvbHZlZCB8fCB0aGlzLnBsYWNlZEJlZHMubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgY29uc3QgbGFzdCA9IHRoaXMucGxhY2VkQmVkc1t0aGlzLnBsYWNlZEJlZHMubGVuZ3RoIC0gMV07XG4gICAgdGhpcy51cHJvb3RCZWRCeVBhY2tldElkKGxhc3QucGFja2V0SWQpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXNldENvdXJ0eWFyZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zb2x2ZWQpIHJldHVybjtcbiAgICBpZiAodGhpcy5wbGFjZWRCZWRzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIHRoaXMucGxhY2VkQmVkcyA9IFtdO1xuICAgIHRoaXMuc2VsZWN0ZWRQYWNrZXRJZCA9IHRoaXMubGV2ZWwucGFja2V0c1swXT8uaWQgPz8gbnVsbDtcbiAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAndXByb290JywgMC42KTtcbiAgICB0aGlzLnJlYnVpbGRGbG93ZXJzKCk7XG4gICAgdGhpcy5yZWJ1aWxkVHJheUh1ZCgpO1xuICAgIHRoaXMudXBkYXRlVG9wQ291bnRlcnMoKTtcbiAgICB0aGlzLnNob3dUb2FzdCgnQ291cnR5YXJkIGNsZWFyZWQhIFJlYWR5IGZvciBhIGZyZXNoIHBsYW4uJywgMi4yKTtcbiAgICB0aGlzLnN5bmNTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja0ZvckJsb2NrZWRSZW1haW5pbmdQYWNrZXRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHJlbWFpbmluZyA9IHRoaXMubGV2ZWwucGFja2V0cy5maWx0ZXIoKHApID0+ICF0aGlzLmlzUGFja2V0UGxhY2VkKHAuaWQpKTtcbiAgICBmb3IgKGNvbnN0IHBrdCBvZiByZW1haW5pbmcpIHtcbiAgICAgIGNvbnN0IHBhaXJzID0gZ2V0RmFjdG9yUGFpcnMocGt0LnNlZWRzKTtcbiAgICAgIGxldCBjYW5GaXQgPSBmYWxzZTtcbiAgICAgIGZvciAoY29uc3QgW3Jvd3MsIGNvbHNdIG9mIHBhaXJzKSB7XG4gICAgICAgIGlmIChyb3dzID4gdGhpcy5ncmlkUm93cyB8fCBjb2xzID4gdGhpcy5ncmlkQ29scykgY29udGludWU7XG4gICAgICAgIGZvciAobGV0IHIgPSAwOyByIDw9IHRoaXMuZ3JpZFJvd3MgLSByb3dzICYmICFjYW5GaXQ7IHIrKykge1xuICAgICAgICAgIGZvciAobGV0IGMgPSAwOyBjIDw9IHRoaXMuZ3JpZENvbHMgLSBjb2xzICYmICFjYW5GaXQ7IGMrKykge1xuICAgICAgICAgICAgaWYgKHRoaXMuaXNSZWN0Q2xlYXIociwgYywgcm93cywgY29scykpIHtcbiAgICAgICAgICAgICAgY2FuRml0ID0gdHJ1ZTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGNhbkZpdCkgYnJlYWs7XG4gICAgICB9XG4gICAgICBpZiAoIWNhbkZpdCkge1xuICAgICAgICB0aGlzLnNob3dUb2FzdChgTGVmdG92ZXIgJHtwa3Quc2VlZHN9LXNlZWQgcGFja2V0IHdvbid0IGZpdCEgVGFwIGEgYmVkIG9yIFVuZG8gdG8gcmVhcnJhbmdlLmAsIDQuMik7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJGb3VudGFpblZpY3RvcnkoKTogdm9pZCB7XG4gICAgdGhpcy5zb2x2ZWQgPSB0cnVlO1xuICAgIHRoaXMuZm91bnRhaW5BY3RpdmUgPSB0cnVlO1xuICAgIHRoaXMuZHJhZ0dmeC5jbGVhcigpO1xuICAgIHRoaXMuZHJhZ1BpbGwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy50b2FzdENvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSAwO1xuICAgIHRoaXMuY29tbXV0ZUJhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuY29tbXV0ZVRpbWVyID0gMDtcblxuICAgIC8vIDEuIEFjdGl2YXRlIFN0b25lIEZvdW50YWluIVxuICAgIHRoaXMuZm91bnRhaW5TcHJpdGUuc2V0RnJhbWUoMSk7XG4gICAgYXVkaW9NYW5hZ2VyLnBsYXlTZngodGhpcywgJ2ZvdW50YWluX3J1c2gnLCAwLjc4KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5mb3VudGFpblNwcml0ZSxcbiAgICAgIHNjYWxlOiB0aGlzLmZvdW50YWluU3ByaXRlLnNjYWxlICogMS4xNSxcbiAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICAvLyBTcGFya2xpbmcgdHVycXVvaXNlIHdhdGVyIGJ1cnN0IGZyb20gZm91bnRhaW5cbiAgICB0aGlzLnNwYXduUGV0YWxCdXJzdCh0aGlzLmZvdW50YWluV29ybGRQb3MueCwgdGhpcy5mb3VudGFpbldvcmxkUG9zLnksIDB4NWVlM2ZmLCAyMik7XG4gICAgdGhpcy5zcGF3blBldGFsQnVyc3QodGhpcy5mb3VudGFpbldvcmxkUG9zLngsIHRoaXMuZm91bnRhaW5Xb3JsZFBvcy55LCAweGZmZmZmZiwgMTQpO1xuXG4gICAgLy8gMi4gRmxvd2VyIGNhc2NhZGUgcmlwcGxpbmcgb3V0d2FyZCBmcm9tIHRoZSBmb3VudGFpbiFcbiAgICBjb25zdCBhbGxGbG93ZXJzOiBBcnJheTx7IHNwOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlOyBkaXN0OiBudW1iZXI7IGNvbG9yOiBudW1iZXIgfT4gPSBbXTtcbiAgICBmb3IgKGNvbnN0IGJlZCBvZiB0aGlzLnBsYWNlZEJlZHMpIHtcbiAgICAgIGNvbnN0IGxpc3QgPSB0aGlzLmZsb3dlclNwcml0ZXNCeUJlZC5nZXQoYmVkLnBhY2tldElkKSA/PyBbXTtcbiAgICAgIGNvbnN0IGNvbCA9IEZMT1dFUl9TVFlMRVNbYmVkLmZsb3dlcl0uY29sb3I7XG4gICAgICBmb3IgKGNvbnN0IHNwIG9mIGxpc3QpIHtcbiAgICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5mb3VudGFpbldvcmxkUG9zLngsIHRoaXMuZm91bnRhaW5Xb3JsZFBvcy55LCBzcC54LCBzcC55KTtcbiAgICAgICAgYWxsRmxvd2Vycy5wdXNoKHsgc3AsIGRpc3QsIGNvbG9yOiBjb2wgfSk7XG4gICAgICB9XG4gICAgfVxuICAgIGFsbEZsb3dlcnMuc29ydCgoYSwgYikgPT4gYS5kaXN0IC0gYi5kaXN0KTtcbiAgICBjb25zdCBtYXhEaXN0ID0gTWF0aC5tYXgoMSwgYWxsRmxvd2Vyc1thbGxGbG93ZXJzLmxlbmd0aCAtIDFdPy5kaXN0ID8/IDEpO1xuICAgIGFsbEZsb3dlcnMuZm9yRWFjaCgoeyBzcCwgZGlzdCwgY29sb3IgfSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBkZWxheSA9IE1hdGgucm91bmQoKGRpc3QgLyBtYXhEaXN0KSAqIDUyMCk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzcCxcbiAgICAgICAgc2NhbGU6IHNwLnNjYWxlICogMS4xNixcbiAgICAgICAgZHVyYXRpb246IDIwMCxcbiAgICAgICAgZGVsYXksXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICAgIGVhc2U6ICdTaW5lLmVhc2VJbk91dCcsXG4gICAgICB9KTtcbiAgICAgIGlmIChpZHggJSA0ID09PSAwKSB7XG4gICAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbChkZWxheSArIDgwLCAoKSA9PiB7XG4gICAgICAgICAgaWYgKHRoaXMuc2NlbmUuaXNBY3RpdmUoJ0NvdXJ0eWFyZFNjZW5lJykpIHtcbiAgICAgICAgICAgIHRoaXMuc3Bhd25QZXRhbEJ1cnN0KHNwLngsIHNwLnksIGNvbG9yLCA0KTtcbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gMy4gUmFyZSBXaWxkbGlmZSBWaXNpdG9ycyBmbHV0dGVyIGluIVxuICAgIHRoaXMuc3Bhd25XaWxkbGlmZVZpc2l0b3JzKCk7XG5cbiAgICAvLyA0LiBTY29yZSwgQm9udXMgUGxhbnRpbmcgVGltZSAmIFN0YXJzXG4gICAgY29uc3QgYm9udXNTZWMgPSBNYXRoLm1heCgwLCBNYXRoLmNlaWwodGhpcy5sZXZlbC5wYXJTZWNvbmRzIC0gdGhpcy5lbGFwc2VkU2VjKSk7XG4gICAgY29uc3QgYmFzZVNjb3JlID0gdGhpcy50b3RhbFNvaWxUaWxlcyAqIDEwO1xuICAgIGNvbnN0IHRpbWVCb251cyA9IGJvbnVzU2VjICogMTU7XG4gICAgY29uc3QgY29tbXV0ZUJvbnVzID0gTWF0aC5taW4oMywgdGhpcy5yb3RhdGlvbnNVc2VkKSAqIDUwO1xuICAgIGNvbnN0IGxldmVsU2NvcmUgPSBiYXNlU2NvcmUgKyB0aW1lQm9udXMgKyBjb21tdXRlQm9udXM7XG4gICAgY29uc3Qgc3RhcnMgPSBib251c1NlYyA+PSBNYXRoLmZsb29yKHRoaXMubGV2ZWwucGFyU2Vjb25kcyAqIDAuMzUpID8gMyA6IGJvbnVzU2VjID4gMCA/IDIgOiAxO1xuXG4gICAgcmVjb3JkTGV2ZWxDb21wbGV0aW9uKHRoaXMubGV2ZWwuaWQsIHN0YXJzLCBsZXZlbFNjb3JlLCBNYXRoLnJvdW5kKHRoaXMuZWxhcHNlZFNlYykpO1xuICAgIHRoaXMuc3luY1N0YXRlKCk7XG5cbiAgICAvLyA1LiBTaG93IFZpY3RvcnkgUGFuZWwgYWZ0ZXIgYSBicmllZiBiZWF0IHRvIGVuam95IHRoZSBmb3VudGFpbiBjYXNjYWRlXG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDg1MCwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NlbmUuaXNBY3RpdmUoJ0NvdXJ0eWFyZFNjZW5lJykpIHtcbiAgICAgICAgdGhpcy5zaG93VmljdG9yeVBhbmVsKHN0YXJzLCBsZXZlbFNjb3JlLCBib251c1NlYyk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduV2lsZGxpZmVWaXNpdG9ycygpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgYWxsQmVkcyA9IHRoaXMucGxhY2VkQmVkcztcbiAgICBjb25zdCB2aXNpdG9yRnJhbWVzID0gWzAsIDEsIDAsIDIsIDEsIDBdO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB2aXNpdG9yRnJhbWVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBmcmFtZSA9IHZpc2l0b3JGcmFtZXNbaV07XG4gICAgICBjb25zdCBiZWQgPSBhbGxCZWRzW2kgJSBhbGxCZWRzLmxlbmd0aF07XG4gICAgICBjb25zdCB0eCA9IHRoaXMuZ3JpZE9yaWdpblggKyAoYmVkLmNvbCArIGJlZC5jb2xzIC8gMikgKiB0aGlzLnRpbGVTaXplO1xuICAgICAgY29uc3QgdHkgPSB0aGlzLmdyaWRPcmlnaW5ZICsgKGJlZC5yb3cgKyBiZWQucm93cyAvIDIpICogdGhpcy50aWxlU2l6ZTtcbiAgICAgIGNvbnN0IHN0YXJ0WCA9IGkgJSAyID09PSAwID8gLTQwIDogdyArIDQwO1xuICAgICAgY29uc3Qgc3RhcnRZID0gUGhhc2VyLk1hdGguQmV0d2VlbihNYXRoLnJvdW5kKGggKiAwLjE1KSwgTWF0aC5yb3VuZChoICogMC44KSk7XG5cbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGQuc3ByaXRlKHN0YXJ0WCwgc3RhcnRZLCAnd2lsZGxpZmVfc2hlZXQnLCBmcmFtZSlcbiAgICAgICAgLnNldFNjYWxlKCh0aGlzLnRpbGVTaXplICogMC43MikgLyAyMjApXG4gICAgICAgIC5zZXREZXB0aCgxNyk7XG5cbiAgICAgIGNvbnN0IHZpc2l0b3I6IFdpbGRsaWZlVmlzaXRvciA9IHtcbiAgICAgICAgc3ByaXRlOiBzcCxcbiAgICAgICAgdGFyZ2V0WDogdHgsXG4gICAgICAgIHRhcmdldFk6IHR5LFxuICAgICAgICBvcmJpdFI6IGZyYW1lID09PSAyID8gOCA6IDI2ICsgKGkgJSAzKSAqIDEwLFxuICAgICAgICBhbmdsZTogaSAqIDEuMSxcbiAgICAgICAgc3BlZWQ6IGZyYW1lID09PSAyID8gMC42IDogMS41ICsgKGkgJSAyKSAqIDAuNCxcbiAgICAgICAgaXNMYWR5YnVnOiBmcmFtZSA9PT0gMixcbiAgICAgIH07XG4gICAgICB0aGlzLndpbGRsaWZlLnB1c2godmlzaXRvcik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93VmljdG9yeVBhbmVsKHN0YXJzOiBudW1iZXIsIGxldmVsU2NvcmU6IG51bWJlciwgYm9udXNTZWM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb21wYWN0ID0gdyA8IDY0MCB8fCBoIDwgNDYwO1xuXG4gICAgY29uc3QgcGFuZWxXID0gTWF0aC5taW4oY29tcGFjdCA/IHcgLSAzNiA6IDQ2MCwgdyAtIDI4KTtcbiAgICBjb25zdCBwYW5lbEggPSBjb21wYWN0ID8gMjUwIDogMjg0O1xuXG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcih3IC8gMiwgaCAvIDIpLnNldERlcHRoKDMwKS5zZXRTY2FsZSgwLjg2KTtcbiAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBnLmZpbGxTdHlsZSgweDBjMTkwZiwgMC42KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtcGFuZWxXIC8gMiArIDYsIC1wYW5lbEggLyAyICsgOCwgcGFuZWxXLCBwYW5lbEgsIDE4KTtcbiAgICBnLmZpbGxTdHlsZSgweDFmM2EyNiwgMC45Nik7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLXBhbmVsVyAvIDIsIC1wYW5lbEggLyAyLCBwYW5lbFcsIHBhbmVsSCwgMTgpO1xuICAgIGcubGluZVN0eWxlKDQsIDB4ZjJjOTZiLCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC1wYW5lbFcgLyAyLCAtcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDE4KTtcbiAgICBjLmFkZChnKTtcblxuICAgIGNvbnN0IGhlYWRlciA9IHRoaXMuYWRkLnRleHQoMCwgLXBhbmVsSCAvIDIgKyAzNCwgJ0ZPVU5UQUlOIEFXQUtFTkVEIScsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTaWxrc2NyZWVuLCBtb25vc3BhY2UnLFxuICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMThweCcgOiAnMjRweCcsXG4gICAgICBjb2xvcjogJyNmZGY2ZTMnLFxuICAgICAgc3Ryb2tlOiAnIzEwMjExNCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgYy5hZGQoaGVhZGVyKTtcblxuICAgIGNvbnN0IHN0YXJTdHIgPSAnXHUyNjA1Jy5yZXBlYXQoc3RhcnMpICsgJ1x1MjYwNicucmVwZWF0KDMgLSBzdGFycyk7XG4gICAgY29uc3Qgc3RhclR4dCA9IHRoaXMuYWRkLnRleHQoMCwgLXBhbmVsSCAvIDIgKyA3Miwgc3RhclN0ciwge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzI4cHgnIDogJzM0cHgnLFxuICAgICAgY29sb3I6ICcjZjVjYjVjJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICBjLmFkZChzdGFyVHh0KTtcblxuICAgIGNvbnN0IGRldGFpbHMgPSB0aGlzLmFkZC50ZXh0KFxuICAgICAgMCxcbiAgICAgIC04LFxuICAgICAgYCR7dGhpcy5sZXZlbC5uYW1lfSBDb21wbGV0ZSFcXG5TY29yZTogJHtsZXZlbFNjb3JlfSAgIFx1MjAyMiAgIEJvbnVzIFRpbWU6ICske2JvbnVzU2VjfXNcXG5SYXJlIHdpbGRsaWZlIHZpc2l0b3JzIGFycml2ZWQhYCxcbiAgICAgIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTRweCcgOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnI2U2ZjJkZScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgbGluZVNwYWNpbmc6IDYsXG4gICAgICB9XG4gICAgKS5zZXRPcmlnaW4oMC41KTtcbiAgICBjLmFkZChkZXRhaWxzKTtcblxuICAgIGNvbnN0IGhhc05leHQgPSB0aGlzLmxldmVsLmlkIDwgQ09VUlRZQVJEX0xFVkVMUy5sZW5ndGg7XG4gICAgY29uc3QgYnRuWSA9IHBhbmVsSCAvIDIgLSA0NDtcblxuICAgIGNvbnN0IG5leHRCdG4gPSB0aGlzLm1ha2VIdWRCdXR0b24oXG4gICAgICBoYXNOZXh0ID8gLTc4IDogMCxcbiAgICAgIGJ0blksXG4gICAgICBoYXNOZXh0ID8gMTQ4IDogMTgwLFxuICAgICAgNDQsXG4gICAgICBoYXNOZXh0ID8gJ05FWFQgQ09VUlQnIDogJ0VTVEFURSBNQVAnLFxuICAgICAgMHgzYjhjNGMsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIGF1ZGlvTWFuYWdlci5wbGF5U2Z4KHRoaXMsICd1aV9jbGljaycpO1xuICAgICAgICBpZiAoaGFzTmV4dCkge1xuICAgICAgICAgIHRoaXMuZ29Ub05leHRMZXZlbCgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0VzdGF0ZU1hcFNjZW5lJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICApO1xuICAgIGMuYWRkKG5leHRCdG4pO1xuXG4gICAgaWYgKGhhc05leHQpIHtcbiAgICAgIGNvbnN0IG1hcEJ0biA9IHRoaXMubWFrZUh1ZEJ1dHRvbig4NCwgYnRuWSwgMTMyLCA0NCwgJ0VTVEFURSBNQVAnLCAweDJjNGYzNiwgKCkgPT4ge1xuICAgICAgICBhdWRpb01hbmFnZXIucGxheVNmeCh0aGlzLCAndWlfY2xpY2snKTtcbiAgICAgICAgdGhpcy5zY2VuZS5zdGFydCgnRXN0YXRlTWFwU2NlbmUnKTtcbiAgICAgIH0pO1xuICAgICAgYy5hZGQobWFwQnRuKTtcbiAgICB9XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogYyxcbiAgICAgIHNjYWxlOiAxLFxuICAgICAgZHVyYXRpb246IDI2MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuICAgIHRoaXMudmljdG9yeUNvbnRhaW5lciA9IGM7XG4gIH1cblxuICBwcml2YXRlIGdvVG9OZXh0TGV2ZWwoKTogdm9pZCB7XG4gICAgY29uc3QgbmV4dElkID0gdGhpcy5sZXZlbC5pZCA8IENPVVJUWUFSRF9MRVZFTFMubGVuZ3RoID8gdGhpcy5sZXZlbC5pZCArIDEgOiAxO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0NvdXJ0eWFyZFNjZW5lJywgeyBsZXZlbElkOiBuZXh0SWQgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduUGV0YWxCdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgdGludDogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTAuMjUsIDAuMjUpO1xuICAgICAgY29uc3Qgc3BlZWQgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMjQsIDY4KTtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmFkZC5pbWFnZSh4LCB5LCAncGV0YWxfZG90JylcbiAgICAgICAgLnNldFRpbnQodGludClcbiAgICAgICAgLnNldFNjYWxlKFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjM1LCAwLjY1KSlcbiAgICAgICAgLnNldERlcHRoKDE5KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHAsXG4gICAgICAgIHg6IHggKyBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgeTogeSArIE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGU6IDAuMSxcbiAgICAgICAgZHVyYXRpb246IFBoYXNlci5NYXRoLkJldHdlZW4oMzYwLCA2MjApLFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gcC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dUb2FzdChtZXNzYWdlOiBzdHJpbmcsIGR1cmF0aW9uU2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0VHh0LnNldFRleHQobWVzc2FnZSk7XG4gICAgY29uc3QgbWF4VyA9IE1hdGgubWluKHRoaXMuc2NhbGUud2lkdGggLSAzMiwgNTQwKTtcbiAgICB0aGlzLnRvYXN0VHh0LnNldFdvcmRXcmFwV2lkdGgobWF4VyAtIDI4KTtcbiAgICBjb25zdCBidyA9IE1hdGgubWluKG1heFcsIHRoaXMudG9hc3RUeHQud2lkdGggKyAyOCk7XG4gICAgY29uc3QgYmggPSB0aGlzLnRvYXN0VHh0LmhlaWdodCArIDE0O1xuICAgIHRoaXMudG9hc3RCZy5jbGVhcigpO1xuICAgIHRoaXMudG9hc3RCZy5maWxsU3R5bGUoMHgxODJiMWQsIDAuOTIpO1xuICAgIHRoaXMudG9hc3RCZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCAxMCk7XG4gICAgdGhpcy50b2FzdEJnLmxpbmVTdHlsZSgxLjUsIDB4ZDliODZjLCAwLjkpO1xuICAgIHRoaXMudG9hc3RCZy5zdHJva2VSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDEwKTtcbiAgICB0aGlzLnRvYXN0Q29udGFpbmVyLnNldFZpc2libGUodHJ1ZSkuc2V0QWxwaGEoMSk7XG4gICAgdGhpcy50b2FzdFRpbWVyID0gZHVyYXRpb25TZWM7XG4gIH1cblxuICBwcml2YXRlIHNob3dDb21tdXRhdGl2aXR5QmFkZ2UodGV4dDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5jb21tdXRlVHh0LnNldFRleHQodGV4dCk7XG4gICAgY29uc3QgYncgPSB0aGlzLmNvbW11dGVUeHQud2lkdGggKyAyODtcbiAgICBjb25zdCBiaCA9IDM0O1xuICAgIHRoaXMuY29tbXV0ZUJnLmNsZWFyKCk7XG4gICAgdGhpcy5jb21tdXRlQmcuZmlsbFN0eWxlKDB4NTIzYjEyLCAwLjk2KTtcbiAgICB0aGlzLmNvbW11dGVCZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCAxMCk7XG4gICAgdGhpcy5jb21tdXRlQmcubGluZVN0eWxlKDIuNSwgMHhmN2QxNjgsIDEpO1xuICAgIHRoaXMuY29tbXV0ZUJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgMTApO1xuICAgIHRoaXMuY29tbXV0ZUJhZGdlLnNldFZpc2libGUodHJ1ZSkuc2V0QWxwaGEoMSkuc2V0U2NhbGUoMC44NSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuY29tbXV0ZUJhZGdlLFxuICAgICAgc2NhbGU6IDEsXG4gICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG4gICAgdGhpcy5jb21tdXRlVGltZXIgPSAyLjg7XG4gICAgLy8gSGlkZSBub3JtYWwgdG9hc3QgYnJpZWZseSBzbyB0aGV5IG5ldmVyIG92ZXJsYXBcbiAgICB0aGlzLnRvYXN0Q29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMudG9hc3RUaW1lciA9IDA7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRvcENvdW50ZXJzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNvaWxUZXh0UmVmKSB7XG4gICAgICBjb25zdCBmaWxsZWQgPSB0aGlzLmdldEZpbGxlZFRpbGVDb3VudCgpO1xuICAgICAgdGhpcy5zb2lsVGV4dFJlZi5zZXRUZXh0KGBTb2lsICR7ZmlsbGVkfS8ke3RoaXMudG90YWxTb2lsVGlsZXN9YCk7XG4gICAgICB0aGlzLnNvaWxUZXh0UmVmLnNldENvbG9yKGZpbGxlZCA9PT0gdGhpcy50b3RhbFNvaWxUaWxlcyA/ICcjOGJmMjhiJyA6ICcjZjVjYjVjJyk7XG4gICAgfVxuICAgIGlmICh0aGlzLnRpbWVyVGV4dFJlZikge1xuICAgICAgY29uc3QgcmVtID0gTWF0aC5tYXgoMCwgTWF0aC5jZWlsKHRoaXMubGV2ZWwucGFyU2Vjb25kcyAtIHRoaXMuZWxhcHNlZFNlYykpO1xuICAgICAgdGhpcy50aW1lclRleHRSZWYuc2V0VGV4dChgQm9udXMgJHtyZW19c2ApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3luY1N0YXRlKCk6IHZvaWQge1xuICAgIHN5bmNHYW1lU3RhdGUoe1xuICAgICAgc2NyZWVuOiB0aGlzLnNvbHZlZCA/ICd2aWN0b3J5JyA6ICdwbGF5aW5nJyxcbiAgICAgIHNjb3JlOiBnZXRQcm9ncmVzcygpLnRvdGFsU2NvcmUsXG4gICAgICBsZXZlbElkOiB0aGlzLmxldmVsLmlkLFxuICAgICAgbGV2ZWxOYW1lOiB0aGlzLmxldmVsLm5hbWUsXG4gICAgICBwbGFjZWRCZWRzOiB0aGlzLnBsYWNlZEJlZHMubGVuZ3RoLFxuICAgICAgdG90YWxQYWNrZXRzOiB0aGlzLmxldmVsLnBhY2tldHMubGVuZ3RoLFxuICAgICAgZmlsbGVkVGlsZXM6IHRoaXMuZ2V0RmlsbGVkVGlsZUNvdW50KCksXG4gICAgICB0b3RhbFNvaWxUaWxlczogdGhpcy50b3RhbFNvaWxUaWxlcyxcbiAgICAgIGZvdW50YWluQWN0aXZlOiB0aGlzLmZvdW50YWluQWN0aXZlLFxuICAgICAgc2VsZWN0ZWRQYWNrZXRJZDogdGhpcy5zZWxlY3RlZFBhY2tldElkLFxuICAgICAgbGFzdEVxdWF0aW9uOiB0aGlzLmxhc3RFcXVhdGlvbixcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMuZ2FyZGVuZXI/LnggPz8gMCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5nYXJkZW5lcj8ueSA/PyAwKSxcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICAvKiogRGV0ZXJtaW5pc3RpYyBleGFjdC1jb3ZlciBoZWxwZXIgdXNlZCBieSB3aW5kb3cuZ2FtZS5zb2x2ZUN1cnJlbnRMZXZlbCgpIGZvciB0ZXN0aW5nICovXG4gIHB1YmxpYyBkZWJ1Z1NvbHZlTGV2ZWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc29sdmVkKSByZXR1cm47XG4gICAgdGhpcy5wbGFjZWRCZWRzID0gW107XG4gICAgY29uc3Qgb2NjdXBpZWQgPSBBcnJheS5mcm9tKHsgbGVuZ3RoOiB0aGlzLmdyaWRSb3dzIH0sIChfLCByKSA9PlxuICAgICAgQXJyYXkuZnJvbSh7IGxlbmd0aDogdGhpcy5ncmlkQ29scyB9LCAoXywgYykgPT4gdGhpcy5sZXZlbC5ncmlkW3JdW2NdICE9PSAnLicpXG4gICAgKTtcbiAgICBjb25zdCBwYWNrZXRzID0gWy4uLnRoaXMubGV2ZWwucGFja2V0c107XG4gICAgY29uc3Qgc29sdXRpb246IFBsYWNlZEJlZFtdID0gW107XG5cbiAgICBjb25zdCBiYWNrdHJhY2sgPSAoaWR4OiBudW1iZXIpOiBib29sZWFuID0+IHtcbiAgICAgIGlmIChpZHggPT09IHBhY2tldHMubGVuZ3RoKSByZXR1cm4gdHJ1ZTtcbiAgICAgIGNvbnN0IHBrdCA9IHBhY2tldHNbaWR4XTtcbiAgICAgIGNvbnN0IHBhaXJzID0gZ2V0RmFjdG9yUGFpcnMocGt0LnNlZWRzKTtcbiAgICAgIGZvciAoY29uc3QgW3Jvd3MsIGNvbHNdIG9mIHBhaXJzKSB7XG4gICAgICAgIGlmIChyb3dzID4gdGhpcy5ncmlkUm93cyB8fCBjb2xzID4gdGhpcy5ncmlkQ29scykgY29udGludWU7XG4gICAgICAgIGZvciAobGV0IHIgPSAwOyByIDw9IHRoaXMuZ3JpZFJvd3MgLSByb3dzOyByKyspIHtcbiAgICAgICAgICBmb3IgKGxldCBjID0gMDsgYyA8PSB0aGlzLmdyaWRDb2xzIC0gY29sczsgYysrKSB7XG4gICAgICAgICAgICBsZXQgb2sgPSB0cnVlO1xuICAgICAgICAgICAgZm9yIChsZXQgZHIgPSAwOyBkciA8IHJvd3MgJiYgb2s7IGRyKyspIHtcbiAgICAgICAgICAgICAgZm9yIChsZXQgZGMgPSAwOyBkYyA8IGNvbHMgJiYgb2s7IGRjKyspIHtcbiAgICAgICAgICAgICAgICBpZiAob2NjdXBpZWRbciArIGRyXVtjICsgZGNdKSBvayA9IGZhbHNlO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoIW9rKSBjb250aW51ZTtcbiAgICAgICAgICAgIGZvciAobGV0IGRyID0gMDsgZHIgPCByb3dzOyBkcisrKSB7XG4gICAgICAgICAgICAgIGZvciAobGV0IGRjID0gMDsgZGMgPCBjb2xzOyBkYysrKSB7XG4gICAgICAgICAgICAgICAgb2NjdXBpZWRbciArIGRyXVtjICsgZGNdID0gdHJ1ZTtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgc29sdXRpb24ucHVzaCh7XG4gICAgICAgICAgICAgIHBhY2tldElkOiBwa3QuaWQsXG4gICAgICAgICAgICAgIGZsb3dlcjogcGt0LmZsb3dlcixcbiAgICAgICAgICAgICAgcm93OiByLFxuICAgICAgICAgICAgICBjb2w6IGMsXG4gICAgICAgICAgICAgIHJvd3MsXG4gICAgICAgICAgICAgIGNvbHMsXG4gICAgICAgICAgICAgIHNlZWRzOiBwa3Quc2VlZHMsXG4gICAgICAgICAgICB9KTtcbiAgICAgICAgICAgIGlmIChiYWNrdHJhY2soaWR4ICsgMSkpIHJldHVybiB0cnVlO1xuICAgICAgICAgICAgc29sdXRpb24ucG9wKCk7XG4gICAgICAgICAgICBmb3IgKGxldCBkciA9IDA7IGRyIDwgcm93czsgZHIrKykge1xuICAgICAgICAgICAgICBmb3IgKGxldCBkYyA9IDA7IGRjIDwgY29sczsgZGMrKykge1xuICAgICAgICAgICAgICAgIG9jY3VwaWVkW3IgKyBkcl1bYyArIGRjXSA9IGZhbHNlO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfTtcblxuICAgIGlmIChiYWNrdHJhY2soMCkpIHtcbiAgICAgIHRoaXMucGxhY2VkQmVkcyA9IHNvbHV0aW9uO1xuICAgICAgdGhpcy5yZWJ1aWxkRmxvd2VycygpO1xuICAgICAgdGhpcy5yZWJ1aWxkVHJheUh1ZCgpO1xuICAgICAgdGhpcy51cGRhdGVUb3BDb3VudGVycygpO1xuICAgICAgdGhpcy50cmlnZ2VyRm91bnRhaW5WaWN0b3J5KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBkZWx0YSAvIDEwMDA7XG5cbiAgICBpZiAoIXRoaXMuc29sdmVkKSB7XG4gICAgICB0aGlzLmVsYXBzZWRTZWMgKz0gZHQ7XG4gICAgICB0aGlzLnVwZGF0ZVRvcENvdW50ZXJzKCk7XG4gICAgfVxuXG4gICAgLy8gU21vb3RobHkgZ2xpZGUgZ2FyZGVuZXIgdG93YXJkIHRhcmdldCBwb3NpdGlvblxuICAgIGNvbnN0IGd4ID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuZ2FyZGVuZXIueCwgdGhpcy5nYXJkZW5lclRhcmdldC54LCBNYXRoLm1pbigxLCBkdCAqIDcpKTtcbiAgICBjb25zdCBneSA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLmdhcmRlbmVyLnksIHRoaXMuZ2FyZGVuZXJUYXJnZXQueSwgTWF0aC5taW4oMSwgZHQgKiA3KSk7XG4gICAgdGhpcy5nYXJkZW5lci5zZXRQb3NpdGlvbihneCwgZ3kpO1xuXG4gICAgLy8gRmFkZSB0b2FzdCAvIGNvbW11dGF0aXZpdHkgYmFkZ2VcbiAgICBpZiAodGhpcy50b2FzdFRpbWVyID4gMCkge1xuICAgICAgdGhpcy50b2FzdFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMudG9hc3RUaW1lciA8PSAwLjQpIHtcbiAgICAgICAgdGhpcy50b2FzdENvbnRhaW5lci5zZXRBbHBoYShNYXRoLm1heCgwLCB0aGlzLnRvYXN0VGltZXIgLyAwLjQpKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnRvYXN0VGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnRvYXN0Q29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5jb21tdXRlVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmNvbW11dGVUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmNvbW11dGVUaW1lciA8PSAwLjQpIHtcbiAgICAgICAgdGhpcy5jb21tdXRlQmFkZ2Uuc2V0QWxwaGEoTWF0aC5tYXgoMCwgdGhpcy5jb21tdXRlVGltZXIgLyAwLjQpKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmNvbW11dGVUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuY29tbXV0ZUJhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFuaW1hdGUgd2lsZGxpZmUgdmlzaXRvcnMgZmx1dHRlcmluZyBvbnRvIGJsb29tcyBhZnRlciBmb3VudGFpbiBhY3RpdmF0aW9uXG4gICAgZm9yIChjb25zdCB2IG9mIHRoaXMud2lsZGxpZmUpIHtcbiAgICAgIHYuYW5nbGUgKz0gZHQgKiB2LnNwZWVkO1xuICAgICAgY29uc3QgZGVzdFggPSB2LnRhcmdldFggKyBNYXRoLmNvcyh2LmFuZ2xlKSAqIHYub3JiaXRSO1xuICAgICAgY29uc3QgZGVzdFkgPSB2LnRhcmdldFkgKyBNYXRoLnNpbih2LmFuZ2xlICogMS4zKSAqICh2Lm9yYml0UiAqIDAuNjUpO1xuICAgICAgY29uc3QgbnggPSBQaGFzZXIuTWF0aC5MaW5lYXIodi5zcHJpdGUueCwgZGVzdFgsIE1hdGgubWluKDEsIGR0ICogMi40KSk7XG4gICAgICBjb25zdCBueSA9IFBoYXNlci5NYXRoLkxpbmVhcih2LnNwcml0ZS55LCBkZXN0WSwgTWF0aC5taW4oMSwgZHQgKiAyLjQpKTtcbiAgICAgIGNvbnN0IGR4ID0gbnggLSB2LnNwcml0ZS54O1xuICAgICAgY29uc3QgZHkgPSBueSAtIHYuc3ByaXRlLnk7XG4gICAgICB2LnNwcml0ZS5zZXRQb3NpdGlvbihueCwgbnkpO1xuICAgICAgaWYgKE1hdGguaHlwb3QoZHgsIGR5KSA+IDAuMjUpIHtcbiAgICAgICAgdi5zcHJpdGUuc2V0Um90YXRpb24oTWF0aC5hdGFuMihkeSwgZHgpICsgTWF0aC5QSSAvIDIpO1xuICAgICAgfVxuICAgICAgaWYgKCF2LmlzTGFkeWJ1Zykge1xuICAgICAgICBjb25zdCBiYXNlUyA9ICh0aGlzLnRpbGVTaXplICogMC43MikgLyAyMjA7XG4gICAgICAgIGNvbnN0IGZsYXAgPSBiYXNlUyAqICgwLjgyICsgTWF0aC5hYnMoTWF0aC5zaW4odi5hbmdsZSAqIDcpKSAqIDAuMjUpO1xuICAgICAgICB2LnNwcml0ZS5zZXRTY2FsZShmbGFwLCBiYXNlUyk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiZXhwb3J0IHR5cGUgRmxvd2VyS2luZCA9IDAgfCAxIHwgMiB8IDMgfCA0IHwgNTtcblxuZXhwb3J0IGludGVyZmFjZSBGbG93ZXJTdHlsZSB7XG4gIGtpbmQ6IEZsb3dlcktpbmQ7XG4gIG5hbWU6IHN0cmluZztcbiAgZnJhbWU6IG51bWJlcjtcbiAgaGV4OiBzdHJpbmc7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGRhcmtDb2xvcjogbnVtYmVyO1xufVxuXG5leHBvcnQgY29uc3QgRkxPV0VSX1NUWUxFUzogcmVhZG9ubHkgRmxvd2VyU3R5bGVbXSA9IFtcbiAgeyBraW5kOiAwLCBuYW1lOiAnUmVkIFJvc2VzJywgZnJhbWU6IDAsIGhleDogJyNlMDQ4NTYnLCBjb2xvcjogMHhlMDQ4NTYsIGRhcmtDb2xvcjogMHg4ZjIyMzAgfSxcbiAgeyBraW5kOiAxLCBuYW1lOiAnU3VuZmxvd2VycycsIGZyYW1lOiAxLCBoZXg6ICcjZjJiODMwJywgY29sb3I6IDB4ZjJiODMwLCBkYXJrQ29sb3I6IDB4OTk2YTEwIH0sXG4gIHsga2luZDogMiwgbmFtZTogJ1JveWFsIElyaXNlcycsIGZyYW1lOiAyLCBoZXg6ICcjOTQ2MWUwJywgY29sb3I6IDB4OTQ2MWUwLCBkYXJrQ29sb3I6IDB4NTIyZThjIH0sXG4gIHsga2luZDogMywgbmFtZTogJ0h5ZHJhbmdlYXMnLCBmcmFtZTogNCwgaGV4OiAnIzQ4YTRlOCcsIGNvbG9yOiAweDQ4YTRlOCwgZGFya0NvbG9yOiAweDIwNWQ4ZiB9LFxuICB7IGtpbmQ6IDQsIG5hbWU6ICdDb3JhbCBUdWxpcHMnLCBmcmFtZTogNSwgaGV4OiAnI2YyNzQ3NCcsIGNvbG9yOiAweGYyNzQ3NCwgZGFya0NvbG9yOiAweDljMzkzOSB9LFxuICB7IGtpbmQ6IDUsIG5hbWU6ICdXaGl0ZSBKYXNtaW5lJywgZnJhbWU6IDYsIGhleDogJyNmNWYwZGMnLCBjb2xvcjogMHhmNWYwZGMsIGRhcmtDb2xvcjogMHg5ZTk1NzggfSxcbl07XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2VlZFBhY2tldERlZiB7XG4gIGlkOiBzdHJpbmc7XG4gIHNlZWRzOiBudW1iZXI7XG4gIGZsb3dlcjogRmxvd2VyS2luZDtcbiAgaGludD86IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBDb3VydHlhcmRMZXZlbCB7XG4gIGlkOiBudW1iZXI7XG4gIG5hbWU6IHN0cmluZztcbiAgc3VidGl0bGU6IHN0cmluZztcbiAgcGFyU2Vjb25kczogbnVtYmVyO1xuICAvKiogTm9ybWFsaXplZCAwLi4xIGNvb3JkaW5hdGVzIG9uIGVzdGF0ZV9tYXAucG5nICovXG4gIG1hcFg6IG51bWJlcjtcbiAgbWFwWTogbnVtYmVyO1xuICAvKiogQVNDSUkgcm93czogJy4nIHNvaWwsICdIJyBoZWRnZSwgJ1AnIHBpbGxhciwgJ1UnIHVybiwgJ0YnIGZvdW50YWluLCAnIycgc3RvbmUgKi9cbiAgZ3JpZDogc3RyaW5nW107XG4gIC8qKiBPcHRpb25hbCBleHRlcm5hbCBmb3VudGFpbiBhYm92ZSB0b3AgZWRnZSBpZiBubyAnRicgdGlsZSBpbnNpZGUgZ3JpZCAqL1xuICBleHRlcm5hbEZvdW50YWluPzogYm9vbGVhbjtcbiAgcGFja2V0czogU2VlZFBhY2tldERlZltdO1xuICB0aXA6IHN0cmluZztcbn1cblxuZXhwb3J0IGludGVyZmFjZSBQbGFjZWRCZWQge1xuICBwYWNrZXRJZDogc3RyaW5nO1xuICBmbG93ZXI6IEZsb3dlcktpbmQ7XG4gIHJvdzogbnVtYmVyO1xuICBjb2w6IG51bWJlcjtcbiAgcm93czogbnVtYmVyO1xuICBjb2xzOiBudW1iZXI7XG4gIHNlZWRzOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgU2F2ZVByb2dyZXNzIHtcbiAgc2NoZW1hVmVyc2lvbjogbnVtYmVyO1xuICBjb21wbGV0ZWQ6IFJlY29yZDxudW1iZXIsIHsgc3RhcnM6IG51bWJlcjsgYmVzdFNjb3JlOiBudW1iZXI7IGJlc3RUaW1lU2VjOiBudW1iZXIgfT47XG4gIHRvdGFsU2NvcmU6IG51bWJlcjtcbiAgbXV0ZWQ6IGJvb2xlYW47XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZVN0YXRlU25hcHNob3Qge1xuICBzY3JlZW46ICd0aXRsZScgfCAnbWFwJyB8ICdwbGF5aW5nJyB8ICd2aWN0b3J5JyB8ICdnYW1lb3Zlcic7XG4gIHNjb3JlOiBudW1iZXI7XG4gIGxpdmVzOiBudW1iZXI7XG4gIGxldmVsSWQ6IG51bWJlcjtcbiAgbGV2ZWxOYW1lOiBzdHJpbmc7XG4gIHBsYWNlZEJlZHM6IG51bWJlcjtcbiAgdG90YWxQYWNrZXRzOiBudW1iZXI7XG4gIGZpbGxlZFRpbGVzOiBudW1iZXI7XG4gIHRvdGFsU29pbFRpbGVzOiBudW1iZXI7XG4gIGZvdW50YWluQWN0aXZlOiBib29sZWFuO1xuICBzZWxlY3RlZFBhY2tldElkOiBzdHJpbmcgfCBudWxsO1xuICBsYXN0RXF1YXRpb246IHN0cmluZztcbiAgcGxheWVyOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH07XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZUhhbmRsZSB7XG4gIHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdDtcbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQ7XG4gIHBhdXNlKCk6IHZvaWQ7XG4gIHJlc3VtZSgpOiB2b2lkO1xuICBzdGFydExldmVsPyhsZXZlbElkOiBudW1iZXIpOiB2b2lkO1xuICBvcGVuTWFwPygpOiB2b2lkO1xuICBzb2x2ZUN1cnJlbnRMZXZlbD8oKTogdm9pZDtcbn1cblxuZGVjbGFyZSBnbG9iYWwge1xuICBpbnRlcmZhY2UgV2luZG93IHtcbiAgICBnYW1lPzogR2FtZUhhbmRsZTtcbiAgICBwaWxsb3dmb3J0Pzoge1xuICAgICAgc3RvcmFnZT86IHtcbiAgICAgICAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICAgICAgICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgICAgICAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgICAgICAgb25BdXRvU2F2ZT8oXG4gICAgICAgICAgY2I6IChyZWFzb246IHN0cmluZykgPT4gUmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB2b2lkLFxuICAgICAgICAgIG9wdGlvbnM/OiB7IGludGVydmFsTXM/OiBudW1iZXI7IGtleT86IHN0cmluZyB9XG4gICAgICAgICk6ICgpID0+IHZvaWQ7XG4gICAgICB9O1xuICAgICAgZ2FtZXBhZD86IHtcbiAgICAgICAgc2V0Q29udHJvbHM/KGNvbnRyb2xzOiB1bmtub3duKTogdm9pZDtcbiAgICAgIH07XG4gICAgfTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1COzs7QUNFbkIsTUFBTSxjQUFjO0FBQ3BCLE1BQU0saUJBQWlCLG9CQUFJLElBQXFCO0FBRXpDLE1BQU0sbUJBQWlDO0FBQUEsSUFDNUMsZUFBZTtBQUFBLElBQ2YsV0FBVyxDQUFDO0FBQUEsSUFDWixZQUFZO0FBQUEsSUFDWixPQUFPO0FBQUEsRUFDVDtBQUVBLE1BQUksaUJBQStCLGdCQUFnQixnQkFBZ0I7QUFFbkUsV0FBUyxpQkFBaUIsS0FBNEI7QUFDcEQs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QUEsRUFDL0Q7QUFFQSxNQUFNLGFBQWEsSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUV6QyxTQUFPLE9BQU87QUFBQSxJQUNaLE9BQU87QUFBQSxJQUNQLElBQUksU0FBaUI7QUFDbkIsWUFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxZQUFNLEtBQU0sVUFBVSxNQUFRO0FBQzlCLFVBQUksTUFBTSxZQUFZLElBQUk7QUFDMUIsZUFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsZUFBTztBQUNQLG1CQUFXLEtBQUssS0FBSyxFQUFFO0FBQUEsTUFDekI7QUFBQSxJQUNGO0FBQUEsSUFDQSxRQUFRO0FBQ04saUJBQVcsTUFBTSxPQUFPLFFBQVEsQ0FBQyxNQUFNO0FBQ3JDLFlBQUksRUFBRSxNQUFNLFNBQVMsRUFBRyxHQUFFLE1BQU0sTUFBTTtBQUFBLE1BQ3hDLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFDQSxTQUFTO0FBQ1AsaUJBQVcsTUFBTSxPQUFPLFFBQVEsQ0FBQyxNQUFNO0FBQ3JDLFlBQUksRUFBRSxNQUFNLFNBQVMsRUFBRyxHQUFFLE1BQU0sT0FBTztBQUFBLE1BQ3pDLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFDQSxXQUFXLFNBQWlCO0FBQzFCLGlCQUFXLE1BQU0sT0FBTyxRQUFRLENBQUMsTUFBTTtBQUNyQyxZQUFJLEVBQUUsTUFBTSxTQUFTLEtBQUssRUFBRSxNQUFNLFFBQVEsa0JBQWtCO0FBQzFELFlBQUUsTUFBTSxLQUFLO0FBQUEsUUFDZjtBQUFBLE1BQ0YsQ0FBQztBQUNELGlCQUFXLE1BQU0sTUFBTSxrQkFBa0IsRUFBRSxRQUFRLENBQUM7QUFBQSxJQUN0RDtBQUFBLElBQ0EsVUFBVTtBQUNSLGlCQUFXLE1BQU0sT0FBTyxRQUFRLENBQUMsTUFBTTtBQUNyQyxZQUFJLEVBQUUsTUFBTSxTQUFTLEtBQUssRUFBRSxNQUFNLFFBQVEsa0JBQWtCO0FBQzFELFlBQUUsTUFBTSxLQUFLO0FBQUEsUUFDZjtBQUFBLE1BQ0YsQ0FBQztBQUNELGlCQUFXLE1BQU0sTUFBTSxnQkFBZ0I7QUFBQSxJQUN6QztBQUFBLElBQ0Esb0JBQW9CO0FBQ2xCLFlBQU0sS0FBSyxXQUFXLE1BQU0sU0FBUyxnQkFBZ0I7QUFDckQsVUFBSSxNQUFNLEdBQUcsTUFBTSxTQUFTLEdBQUc7QUFDN0IsV0FBRyxnQkFBZ0I7QUFBQSxNQUNyQjtBQUFBLElBQ0Y7QUFBQSxFQUNGOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJfIiwgIlBoYXNlciJdCn0K
