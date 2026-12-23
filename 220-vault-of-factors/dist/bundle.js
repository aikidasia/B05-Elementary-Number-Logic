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

  // ../tmp/pf-build-phaser-shim-Ayk5MZ/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Ayk5MZ/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var SFX_PATHS = {
    ratchet: "assets/audio/sfx_ratchet.wav",
    tick: "assets/audio/sfx_tick.wav",
    unlock: "assets/audio/sfx_unlock.wav",
    buzz: "assets/audio/sfx_buzz.wav",
    relic: "assets/audio/sfx_relic.wav",
    mystery: "assets/audio/sfx_mystery.wav"
  };
  var VaultAudio = class {
    ctx = null;
    buffers = /* @__PURE__ */ new Map();
    bgm = null;
    muted = false;
    unlocked = false;
    loadingStarted = false;
    setMuted(muted) {
      this.muted = muted;
      if (this.bgm) {
        this.bgm.muted = muted;
        if (!muted && this.unlocked && this.bgm.paused) {
          this.bgm.play().catch(() => {
          });
        }
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      return this.muted;
    }
    unlock() {
      if (!this.ctx) {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (AudioCtx) {
          try {
            this.ctx = new AudioCtx();
          } catch {
            this.ctx = null;
          }
        }
      }
      if (this.ctx && this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      if (!this.loadingStarted) {
        this.loadingStarted = true;
        this.preloadSfx();
      }
      if (!this.bgm) {
        this.bgm = new Audio("assets/audio/vault_theme.mp3");
        this.bgm.loop = true;
        this.bgm.volume = 0.28;
        this.bgm.muted = this.muted;
      }
      this.unlocked = true;
      if (!this.muted && this.bgm.paused) {
        this.bgm.play().catch(() => {
        });
      }
    }
    preloadSfx() {
      if (!this.ctx) return;
      const ctx = this.ctx;
      Object.keys(SFX_PATHS).forEach((key) => {
        fetch(SFX_PATHS[key]).then((res) => res.ok ? res.arrayBuffer() : null).then((ab) => ab ? ctx.decodeAudioData(ab) : null).then((buf) => {
          if (buf) this.buffers.set(key, buf);
        }).catch(() => {
        });
      });
    }
    play(key, rate = 1, volume = 0.7) {
      if (this.muted || !this.unlocked || !this.ctx) return;
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {
        });
      }
      const buf = this.buffers.get(key);
      if (!buf) return;
      try {
        const src = this.ctx.createBufferSource();
        const gain = this.ctx.createGain();
        src.buffer = buf;
        src.playbackRate.value = rate;
        gain.gain.value = volume;
        src.connect(gain);
        gain.connect(this.ctx.destination);
        src.start(0);
      } catch {
      }
    }
    destroy() {
      if (this.bgm) {
        this.bgm.pause();
        this.bgm = null;
      }
    }
  };

  // src/platform.ts
  var STORAGE_KEY = "vault_of_factors_save_v1";
  var memoryFallback = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    bestScore: 0,
    bestStreak: 0,
    totalUnlocked: 0,
    relicCounts: {},
    muted: false
  };
  function safeLocalGet(key) {
    try {
      const raw = window.localStorage.getItem(key);
      return raw ? JSON.parse(raw) : null;
    } catch {
      const mem = memoryFallback.get(key);
      return mem ? JSON.parse(mem) : null;
    }
  }
  function safeLocalSet(key, value) {
    const encoded = JSON.stringify(value);
    try {
      window.localStorage.setItem(key, encoded);
    } catch {
      memoryFallback.set(key, encoded);
    }
  }
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, relicCounts: {} };
    }
    const obj = raw;
    const counts = {};
    if (obj.relicCounts && typeof obj.relicCounts === "object") {
      for (const [k, v] of Object.entries(obj.relicCounts)) {
        if (typeof v === "number" && Number.isFinite(v) && v >= 0) {
          counts[k] = Math.floor(v);
        }
      }
    }
    return {
      schemaVersion: 1,
      bestScore: typeof obj.bestScore === "number" && Number.isFinite(obj.bestScore) ? Math.max(0, Math.floor(obj.bestScore)) : 0,
      bestStreak: typeof obj.bestStreak === "number" && Number.isFinite(obj.bestStreak) ? Math.max(0, Math.floor(obj.bestStreak)) : 0,
      totalUnlocked: typeof obj.totalUnlocked === "number" && Number.isFinite(obj.totalUnlocked) ? Math.max(0, Math.floor(obj.totalUnlocked)) : 0,
      relicCounts: counts,
      muted: Boolean(obj.muted)
    };
  }
  async function loadLifetimeSave() {
    const pf = window.pillowfort?.storage;
    if (pf) {
      try {
        const result = await Promise.race([
          pf.get(STORAGE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        return sanitizeSave(result);
      } catch {
        return { ...DEFAULT_SAVE, relicCounts: {} };
      }
    }
    return sanitizeSave(safeLocalGet(STORAGE_KEY));
  }
  function saveLifetimeSave(data) {
    const clean = sanitizeSave(data);
    const pf = window.pillowfort?.storage;
    if (pf) {
      pf.set(STORAGE_KEY, clean).catch(() => {
      });
    } else {
      safeLocalSet(STORAGE_KEY, clean);
    }
  }
  function registerAutoSave(getState) {
    const pf = window.pillowfort?.storage;
    if (pf?.onAutoSave) {
      return pf.onAutoSave(() => ({ [STORAGE_KEY]: sanitizeSave(getState()) }), {
        intervalMs: 12e3
      });
    }
    return () => {
    };
  }

  // src/puzzles.ts
  var RELICS = [
    {
      id: "crown",
      name: "Sun Diadem Crown",
      era: "Solar Dynasty \u2022 1340 BCE",
      textureKey: "relic_crown",
      imagePath: "assets/sprites/relic_crown.png"
    },
    {
      id: "astrolabe",
      name: "Celestial Astrolabe",
      era: "Astronomer Guild \u2022 1185 CE",
      textureKey: "relic_astrolabe",
      imagePath: "assets/sprites/relic_astrolabe.png"
    },
    {
      id: "chalice",
      name: "Emerald Royal Chalice",
      era: "Sovereign Vault \u2022 1420 CE",
      textureKey: "relic_chalice",
      imagePath: "assets/sprites/relic_chalice.png"
    },
    {
      id: "scarab",
      name: "Winged Lapis Scarab",
      era: "Sapphire Tomb \u2022 1510 BCE",
      textureKey: "relic_scarab",
      imagePath: "assets/sprites/relic_scarab.png"
    },
    {
      id: "compass",
      name: "Mariner's Pocket Compass",
      era: "Great Voyages \u2022 1648 CE",
      textureKey: "relic_compass",
      imagePath: "assets/sprites/relic_compass.png"
    },
    {
      id: "harp",
      name: "Gilded Swan Lyre",
      era: "Grand Conservatory \u2022 920 BCE",
      textureKey: "relic_harp",
      imagePath: "assets/sprites/relic_harp.png"
    }
  ];
  var VELVET_THEMES = [
    { id: "burgundy", name: "Royal Burgundy", velvetDark: 4525338, velvetLight: 7281197, trimTint: 14857044 },
    { id: "emerald", name: "Deep Emerald", velvetDark: 930598, velvetLight: 1726016, trimTint: 14464092 },
    { id: "navy", name: "Midnight Navy", velvetDark: 1122108, velvetLight: 1979746, trimTint: 15122024 },
    { id: "plum", name: "Imperial Plum", velvetDark: 3084859, velvetLight: 5120097, trimTint: 15187296 }
  ];
  var MYSTERY_VELVET = {
    id: "mystery_gold",
    name: "Gilded Sanctuary",
    velvetDark: 3876360,
    velvetLight: 6833426,
    trimTint: 16769149
  };
  var FORMATS = [
    "unknown_first",
    "unknown_second",
    "unknown_divisor",
    "unknown_quotient"
  ];
  function pickRandom(arr) {
    return arr[Math.floor(Math.random() * arr.length)];
  }
  function formatEquation(puzzle, slotValue = "?") {
    const s = slotValue === "?" ? "?" : `[ ${slotValue} ]`;
    const k = puzzle.knownFactor;
    const t = puzzle.targetTotal;
    switch (puzzle.format) {
      case "unknown_first":
        return `${s} \xD7 ${k} = ${t}`;
      case "unknown_second":
        return `${k} \xD7 ${s} = ${t}`;
      case "unknown_divisor":
        return `${t} \xF7 ${s} = ${k}`;
      case "unknown_quotient":
        return `${t} \xF7 ${k} = ${s}`;
    }
  }
  function generatePuzzle(caseNumber, isMystery, lastPairKey) {
    let answerPool;
    let knownPool;
    if (isMystery) {
      answerPool = [6, 7, 8, 9, 11, 12];
      knownPool = [4, 6, 7, 8, 9, 12];
    } else if (caseNumber <= 2) {
      answerPool = [2, 3, 4, 5, 6];
      knownPool = [2, 3, 4, 5, 6];
    } else if (caseNumber <= 5) {
      answerPool = [3, 4, 5, 6, 7, 8, 9];
      knownPool = [3, 4, 5, 6, 7, 8];
    } else if (caseNumber <= 9) {
      answerPool = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
      knownPool = [3, 4, 5, 6, 7, 8, 9, 10];
    } else {
      answerPool = [2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
      knownPool = [3, 4, 5, 6, 7, 8, 9, 10, 11, 12];
    }
    let unknownAnswer = 7;
    let knownFactor = 6;
    for (let attempt = 0; attempt < 15; attempt++) {
      unknownAnswer = pickRandom(answerPool);
      knownFactor = pickRandom(knownPool);
      const key = `${unknownAnswer}x${knownFactor}`;
      if (key !== lastPairKey) break;
    }
    let format;
    if (caseNumber === 1) {
      format = "unknown_first";
    } else if (caseNumber === 2) {
      format = "unknown_second";
    } else if (caseNumber === 3) {
      format = "unknown_divisor";
    } else {
      format = pickRandom(FORMATS);
    }
    const relic = RELICS[(caseNumber - 1) % RELICS.length];
    const velvet = isMystery ? MYSTERY_VELVET : VELVET_THEMES[(caseNumber - 1) % VELVET_THEMES.length];
    return {
      caseNumber,
      format,
      unknownAnswer,
      knownFactor,
      targetTotal: unknownAnswer * knownFactor,
      relic,
      velvet,
      isMystery
    };
  }

  // src/scenes/VaultScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var VaultScene = class extends import_phaser.default.Scene {
    audio;
    save;
    callbacks;
    // Run state
    screenMode = "title";
    score = 0;
    streak = 0;
    caseNumber = 1;
    casesSolved = 0;
    dialValue = 1;
    displayedRows = 1;
    rowAnimTimer = 0;
    lockoutRemaining = 0;
    isAnimatingUnlock = false;
    isMysteryTransition = false;
    lastPairKey = "";
    currentPuzzle;
    elapsedTime = 0;
    // Dial drag & gamepad state
    isDraggingDial = false;
    dialCenterX = 0;
    dialCenterY = 0;
    dialRadius = 110;
    dialCurrentAngle = 0;
    dialTargetAngle = 0;
    lastDragAngle = 0;
    dragAccumAngle = 0;
    gpCooldown = 0;
    gpSubmitHeld = false;
    // Display objects — Background & Atmosphere
    bgImage;
    bgVignette;
    dustMotes = [];
    // Conservator
    conservator;
    conservatorBaseX = 0;
    conservatorBaseY = 0;
    conservatorReactTimer = 0;
    conservatorReactType = "none";
    // Display Case & Array
    caseContainer;
    caseGfx;
    caseWidth = 460;
    caseHeight = 420;
    arrayAreaX = 0;
    arrayAreaY = 0;
    arrayAreaW = 0;
    arrayAreaH = 0;
    equationTitleText;
    equationMainText;
    arrayColsHeaderText;
    arraySummaryText;
    warningLampGfx;
    warningFlashAlpha = 0;
    lockoutBannerBg;
    lockoutBannerText;
    // Steel bolts
    bolts = [];
    boltHomeX = [];
    // Visual array studs & labels
    arrayContainer;
    arrayStuds = [];
    rowIndexLabels = [];
    skipCountLabels = [];
    // Relic reveal & mystery door
    relicGlow;
    relicSprite;
    relicCaptionText;
    mysteryOverlayContainer;
    mysteryDoorSprite;
    mysteryBannerText;
    mysterySubText;
    // Dial & Controls
    dialContainer;
    dialBezelGfx;
    dialGearSprite;
    dialPointerGfx;
    dialCenterBadgeBg;
    dialCenterNumText;
    dialNumberButtons = [];
    dialHitZone;
    minusBtnContainer;
    minusBtnBg;
    plusBtnContainer;
    plusBtnBg;
    dialValueLabel;
    unlockBtnContainer;
    unlockBtnBg;
    unlockBtnText;
    unlockBtnHit;
    // Floating feedback toast
    feedbackText;
    // Top HUD
    hudContainer;
    hudBgGfx;
    hudCaseText;
    hudScoreText;
    hudStreakText;
    hudRelicText;
    galleryBtnContainer;
    galleryBtnBg;
    galleryBtnText;
    muteBtnContainer;
    muteBtnBg;
    muteBtnText;
    // Bound listeners for cleanup
    resizeHandler;
    keydownHandler;
    constructor() {
      super({ key: "VaultScene" });
    }
    configure(audio2, save, callbacks) {
      this.audio = audio2;
      this.save = save;
      this.callbacks = callbacks;
    }
    init() {
      this.screenMode = "title";
      this.score = 0;
      this.streak = 0;
      this.caseNumber = 1;
      this.casesSolved = 0;
      this.dialValue = 1;
      this.displayedRows = 1;
      this.rowAnimTimer = 0;
      this.lockoutRemaining = 0;
      this.isAnimatingUnlock = false;
      this.isMysteryTransition = false;
      this.isDraggingDial = false;
      this.warningFlashAlpha = 0;
      this.conservatorReactTimer = 0;
      this.conservatorReactType = "none";
      this.lastPairKey = "";
      this.dustMotes = [];
      this.arrayStuds = [];
      this.rowIndexLabels = [];
      this.skipCountLabels = [];
      this.dialNumberButtons = [];
      this.bolts = [];
      this.boltHomeX = [];
    }
    preload() {
      this.load.image("vault_bg", "assets/backgrounds/vault_bg.png");
      this.load.image("conservator", "assets/sprites/conservator.png");
      this.load.image("brass_gear", "assets/sprites/brass_gear.png");
      this.load.image("mystery_door", "assets/sprites/mystery_door.png");
      for (const relic of RELICS) {
        this.load.image(relic.textureKey, relic.imagePath);
      }
    }
    create() {
      this.createProceduralTextures();
      this.buildBackground();
      this.buildConservator();
      this.buildDisplayCase();
      this.buildDialAndControls();
      this.buildMysteryOverlay();
      this.buildHud();
      this.bindInputs();
      this.loadNextPuzzle(false);
      this.layout(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        if (this.keydownHandler) {
          this.input.keyboard?.off("keydown", this.keydownHandler);
          this.keydownHandler = void 0;
        }
      });
      this.callbacks?.onReady();
    }
    createProceduralTextures() {
      if (!this.textures.exists("gold_stud")) {
        const c = this.textures.createCanvas("gold_stud", 48, 48);
        if (c) {
          const ctx = c.getContext();
          const cx = 24;
          const cy = 24;
          ctx.save();
          ctx.translate(cx, cy);
          ctx.fillStyle = "#8a5a14";
          ctx.beginPath();
          for (let i = 0; i < 16; i++) {
            const r = i % 2 === 0 ? 21 : 16.5;
            const a = i * Math.PI / 8;
            if (i === 0) ctx.moveTo(Math.cos(a) * r, Math.sin(a) * r);
            else ctx.lineTo(Math.cos(a) * r, Math.sin(a) * r);
          }
          ctx.closePath();
          ctx.fill();
          const grad = ctx.createRadialGradient(-5, -6, 2, 0, 0, 17);
          grad.addColorStop(0, "#fff7cc");
          grad.addColorStop(0.45, "#f0be4d");
          grad.addColorStop(0.85, "#b6791b");
          grad.addColorStop(1, "#6f440c");
          ctx.fillStyle = grad;
          ctx.beginPath();
          ctx.arc(0, 0, 15.5, 0, Math.PI * 2);
          ctx.fill();
          ctx.strokeStyle = "#ffebb0";
          ctx.lineWidth = 1.5;
          ctx.beginPath();
          ctx.arc(0, 0, 10.5, 0, Math.PI * 2);
          ctx.stroke();
          ctx.fillStyle = "#472a08";
          ctx.beginPath();
          ctx.arc(0, 0, 4.2, 0, Math.PI * 2);
          ctx.fill();
          ctx.restore();
          c.refresh();
        }
      }
      if (!this.textures.exists("dust_mote")) {
        const c = this.textures.createCanvas("dust_mote", 24, 24);
        if (c) {
          const ctx = c.getContext();
          const grad = ctx.createRadialGradient(12, 12, 0, 12, 12, 12);
          grad.addColorStop(0, "rgba(255, 232, 160, 0.95)");
          grad.addColorStop(0.5, "rgba(235, 175, 70, 0.4)");
          grad.addColorStop(1, "rgba(235, 175, 70, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 24, 24);
          c.refresh();
        }
      }
      if (!this.textures.exists("relic_glow")) {
        const c = this.textures.createCanvas("relic_glow", 256, 256);
        if (c) {
          const ctx = c.getContext();
          const grad = ctx.createRadialGradient(128, 128, 10, 128, 128, 126);
          grad.addColorStop(0, "rgba(255, 244, 194, 0.95)");
          grad.addColorStop(0.35, "rgba(244, 189, 74, 0.55)");
          grad.addColorStop(0.7, "rgba(210, 136, 36, 0.16)");
          grad.addColorStop(1, "rgba(210, 136, 36, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 256, 256);
          c.refresh();
        }
      }
    }
    buildBackground() {
      this.bgImage = this.add.image(0, 0, "vault_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.bgVignette = this.add.graphics().setDepth(1);
      for (let i = 0; i < 20; i++) {
        const sp = this.add.image(
          import_phaser.default.Math.Between(40, 1240),
          import_phaser.default.Math.Between(60, 680),
          "dust_mote"
        );
        sp.setDepth(2);
        sp.setScale(import_phaser.default.Math.FloatBetween(0.35, 0.9));
        sp.setAlpha(import_phaser.default.Math.FloatBetween(0.18, 0.55));
        this.dustMotes.push({
          sprite: sp,
          vx: import_phaser.default.Math.FloatBetween(-8, 8),
          vy: import_phaser.default.Math.FloatBetween(-12, -3),
          phase: import_phaser.default.Math.FloatBetween(0, Math.PI * 2)
        });
      }
    }
    buildConservator() {
      this.conservator = this.add.image(0, 0, "conservator").setOrigin(0.5, 1).setDepth(6);
    }
    buildDisplayCase() {
      this.caseContainer = this.add.container(0, 0).setDepth(10);
      this.caseGfx = this.add.graphics();
      this.warningLampGfx = this.add.graphics();
      this.equationTitleText = this.add.text(0, 0, "ANCIENT NUMBER-LOCK", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#e6c278"
      }).setOrigin(0.5, 0.5);
      this.equationMainText = this.add.text(0, 0, "? \xD7 7 = 56", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "36px",
        fontStyle: "bold",
        color: "#fff4d4",
        stroke: "#241208",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5);
      this.arrayColsHeaderText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#f2d9a0"
      }).setOrigin(0.5, 0.5);
      this.arrayContainer = this.add.container(0, 0);
      this.arraySummaryText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#fae6b8"
      }).setOrigin(0.5, 0.5);
      for (let i = 0; i < 4; i++) {
        const bolt = this.add.graphics();
        this.bolts.push(bolt);
        this.boltHomeX.push(0);
      }
      this.relicGlow = this.add.image(0, 0, "relic_glow").setVisible(false).setAlpha(0);
      this.relicSprite = this.add.image(0, 0, RELICS[0].textureKey).setVisible(false).setAlpha(0);
      this.relicCaptionText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#fff2c4",
        stroke: "#221006",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setVisible(false);
      this.lockoutBannerBg = this.add.graphics().setVisible(false);
      this.lockoutBannerText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#ffe5e5",
        stroke: "#3c0808",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5).setVisible(false);
      this.caseContainer.add([
        this.caseGfx,
        ...this.bolts,
        this.warningLampGfx,
        this.equationTitleText,
        this.equationMainText,
        this.arrayColsHeaderText,
        this.arrayContainer,
        this.arraySummaryText,
        this.relicGlow,
        this.relicSprite,
        this.relicCaptionText,
        this.lockoutBannerBg,
        this.lockoutBannerText
      ]);
    }
    buildDialAndControls() {
      this.dialContainer = this.add.container(0, 0).setDepth(12);
      this.dialBezelGfx = this.add.graphics();
      this.dialGearSprite = this.add.image(0, 0, "brass_gear").setOrigin(0.5, 0.6426);
      this.dialPointerGfx = this.add.graphics();
      this.dialCenterBadgeBg = this.add.graphics();
      this.dialCenterNumText = this.add.text(0, 0, "1", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "34px",
        fontStyle: "bold",
        color: "#fff4cf",
        stroke: "#2b1608",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5);
      this.dialHitZone = this.add.zone(0, 0, 220, 220).setInteractive({ useHandCursor: true });
      this.dialHitZone.on("pointerdown", (pointer) => {
        this.audio.unlock();
        if (!this.canInteract()) return;
        this.isDraggingDial = true;
        this.lastDragAngle = Math.atan2(pointer.y - this.dialCenterY, pointer.x - this.dialCenterX);
        this.dragAccumAngle = 0;
      });
      this.dialContainer.add([
        this.dialBezelGfx,
        this.dialGearSprite,
        this.dialHitZone,
        this.dialCenterBadgeBg,
        this.dialCenterNumText,
        this.dialPointerGfx
      ]);
      for (let v = 1; v <= 12; v++) {
        const bg = this.add.circle(0, 0, 17, 2889485, 1).setStrokeStyle(2, 14198345).setInteractive({ useHandCursor: true });
        const label = this.add.text(0, 0, String(v), {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "15px",
          fontStyle: "bold",
          color: "#f8e6bd"
        }).setOrigin(0.5, 0.5);
        bg.on("pointerdown", () => {
          this.audio.unlock();
          if (!this.canInteract()) return;
          this.setDialValue(v, true);
        });
        this.dialNumberButtons.push({ value: v, bg, label });
        this.dialContainer.add([bg, label]);
      }
      this.minusBtnContainer = this.add.container(0, 0);
      this.minusBtnBg = this.add.graphics();
      const minusTxt = this.add.text(0, -1, "\u2212", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "28px",
        fontStyle: "bold",
        color: "#2a1608"
      }).setOrigin(0.5, 0.5);
      const minusHit = this.add.zone(0, 0, 50, 46).setInteractive({ useHandCursor: true });
      minusHit.on("pointerdown", () => {
        this.audio.unlock();
        if (!this.canInteract()) return;
        this.stepDial(-1);
      });
      this.minusBtnContainer.add([this.minusBtnBg, minusTxt, minusHit]);
      this.plusBtnContainer = this.add.container(0, 0);
      this.plusBtnBg = this.add.graphics();
      const plusTxt = this.add.text(0, -1, "+", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "28px",
        fontStyle: "bold",
        color: "#2a1608"
      }).setOrigin(0.5, 0.5);
      const plusHit = this.add.zone(0, 0, 50, 46).setInteractive({ useHandCursor: true });
      plusHit.on("pointerdown", () => {
        this.audio.unlock();
        if (!this.canInteract()) return;
        this.stepDial(1);
      });
      this.plusBtnContainer.add([this.plusBtnBg, plusTxt, plusHit]);
      this.dialValueLabel = this.add.text(0, 0, "DIAL: 1", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#f5dfae"
      }).setOrigin(0.5, 0.5);
      this.unlockBtnContainer = this.add.container(0, 0);
      this.unlockBtnBg = this.add.graphics();
      this.unlockBtnText = this.add.text(0, 0, "TURN KEY \u2022 UNLOCK", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#241307"
      }).setOrigin(0.5, 0.5);
      this.unlockBtnHit = this.add.zone(0, 0, 220, 52).setInteractive({ useHandCursor: true });
      this.unlockBtnHit.on("pointerdown", () => {
        this.audio.unlock();
        if (!this.canInteract()) return;
        this.submitGuess();
      });
      this.unlockBtnContainer.add([this.unlockBtnBg, this.unlockBtnText, this.unlockBtnHit]);
      this.dialContainer.add([
        this.minusBtnContainer,
        this.plusBtnContainer,
        this.dialValueLabel,
        this.unlockBtnContainer
      ]);
      this.feedbackText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "24px",
        fontStyle: "bold",
        color: "#ffe89c",
        stroke: "#241106",
        strokeThickness: 5
      }).setOrigin(0.5, 0.5).setDepth(30).setVisible(false);
    }
    buildMysteryOverlay() {
      this.mysteryOverlayContainer = this.add.container(0, 0).setDepth(25).setVisible(false);
      const dim = this.add.rectangle(0, 0, 4e3, 4e3, 722436, 0.72);
      this.mysteryDoorSprite = this.add.image(0, 0, "mystery_door").setOrigin(0.5, 0.5);
      this.mysteryBannerText = this.add.text(0, 0, "HIDDEN MYSTERY DOOR REVEALED!", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "28px",
        fontStyle: "bold",
        color: "#ffe699",
        stroke: "#2b1506",
        strokeThickness: 5
      }).setOrigin(0.5, 0.5);
      this.mysterySubText = this.add.text(0, 0, "2\xD7 Bonus Score & Rare Vault Relic Inside", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "17px",
        color: "#f2d9a8",
        stroke: "#221006",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      this.mysteryOverlayContainer.add([
        dim,
        this.mysteryDoorSprite,
        this.mysteryBannerText,
        this.mysterySubText
      ]);
    }
    buildHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(20);
      this.hudBgGfx = this.add.graphics();
      const style = {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#f8e6bd",
        stroke: "#1d0f08",
        strokeThickness: 2
      };
      this.hudCaseText = this.add.text(0, 0, "CASE 1 / 12", style).setOrigin(0, 0.5);
      this.hudScoreText = this.add.text(0, 0, "SCORE 0", style).setOrigin(0, 0.5);
      this.hudStreakText = this.add.text(0, 0, "STREAK 0", { ...style, color: "#ffd978" }).setOrigin(0, 0.5);
      this.hudRelicText = this.add.text(0, 0, "RELICS 0/6", { ...style, color: "#a8f0c6" }).setOrigin(0, 0.5);
      this.galleryBtnContainer = this.add.container(0, 0);
      this.galleryBtnBg = this.add.graphics();
      this.galleryBtnText = this.add.text(0, 0, "GALLERY", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#261408"
      }).setOrigin(0.5, 0.5);
      const galHit = this.add.zone(0, 0, 96, 36).setInteractive({ useHandCursor: true });
      galHit.on("pointerdown", () => {
        this.audio.unlock();
        this.callbacks?.onOpenGallery();
      });
      this.galleryBtnContainer.add([this.galleryBtnBg, this.galleryBtnText, galHit]);
      this.muteBtnContainer = this.add.container(0, 0);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, this.audio.isMuted() ? "MUTED" : "SOUND", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#f6e4bc"
      }).setOrigin(0.5, 0.5);
      const muteHit = this.add.zone(0, 0, 76, 36).setInteractive({ useHandCursor: true });
      muteHit.on("pointerdown", () => {
        this.audio.unlock();
        const muted = this.audio.toggleMute();
        this.save.muted = muted;
        this.callbacks?.onSaveChanged(this.save);
        this.muteBtnText.setText(muted ? "MUTED" : "SOUND");
      });
      this.muteBtnContainer.add([this.muteBtnBg, this.muteBtnText, muteHit]);
      this.hudContainer.add([
        this.hudBgGfx,
        this.hudCaseText,
        this.hudScoreText,
        this.hudStreakText,
        this.hudRelicText,
        this.galleryBtnContainer,
        this.muteBtnContainer
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
    }
    bindInputs() {
      this.input.on("pointermove", (pointer) => {
        if (!this.isDraggingDial || !pointer.isDown || !this.canInteract()) return;
        const angle = Math.atan2(pointer.y - this.dialCenterY, pointer.x - this.dialCenterX);
        let delta = angle - this.lastDragAngle;
        while (delta > Math.PI) delta -= Math.PI * 2;
        while (delta < -Math.PI) delta += Math.PI * 2;
        this.lastDragAngle = angle;
        this.dragAccumAngle += delta;
        const stepRad = Math.PI * 2 / 12;
        while (this.dragAccumAngle >= stepRad) {
          this.dragAccumAngle -= stepRad;
          this.stepDial(1);
        }
        while (this.dragAccumAngle <= -stepRad) {
          this.dragAccumAngle += stepRad;
          this.stepDial(-1);
        }
      });
      this.input.on("pointerup", () => {
        this.isDraggingDial = false;
      });
      this.keydownHandler = (ev) => {
        if (this.screenMode !== "playing") return;
        if (!this.canInteract()) return;
        this.audio.unlock();
        if (ev.key === "ArrowRight" || ev.key === "ArrowUp" || ev.key === "d" || ev.key === "D") {
          ev.preventDefault();
          this.stepDial(1);
        } else if (ev.key === "ArrowLeft" || ev.key === "ArrowDown" || ev.key === "a" || ev.key === "A") {
          ev.preventDefault();
          this.stepDial(-1);
        } else if (ev.key === "Enter" || ev.key === " ") {
          ev.preventDefault();
          this.submitGuess();
        } else if (ev.key >= "1" && ev.key <= "9") {
          this.setDialValue(Number(ev.key), true);
        } else if (ev.key === "0") {
          this.setDialValue(10, true);
        } else if (ev.key === "-") {
          this.setDialValue(11, true);
        } else if (ev.key === "=") {
          this.setDialValue(12, true);
        }
      };
      this.input.keyboard?.on("keydown", this.keydownHandler);
    }
    startNewRun() {
      this.audio.unlock();
      this.screenMode = "playing";
      this.score = 0;
      this.streak = 0;
      this.caseNumber = 1;
      this.casesSolved = 0;
      this.lockoutRemaining = 0;
      this.isAnimatingUnlock = false;
      this.isMysteryTransition = false;
      this.lastPairKey = "";
      this.loadNextPuzzle(false);
      this.updateHud();
    }
    continueExpedition() {
      this.audio.unlock();
      this.screenMode = "playing";
      this.caseNumber += 1;
      this.loadNextPuzzle(false);
      this.updateHud();
    }
    startPlayingFromTitle() {
      this.audio.unlock();
      this.screenMode = "playing";
      this.updateHud();
    }
    canInteract() {
      return this.screenMode === "playing" && this.lockoutRemaining <= 0 && !this.isAnimatingUnlock && !this.isMysteryTransition;
    }
    getMultiplier() {
      return Math.min(5, 1 + Math.floor(this.streak / 2));
    }
    loadNextPuzzle(isMystery) {
      this.currentPuzzle = generatePuzzle(this.caseNumber, isMystery, this.lastPairKey);
      this.lastPairKey = `${this.currentPuzzle.unknownAnswer}x${this.currentPuzzle.knownFactor}`;
      const startDial = this.currentPuzzle.unknownAnswer === 2 ? 3 : 2;
      this.dialValue = startDial;
      this.displayedRows = startDial;
      this.dialTargetAngle = -((this.dialValue - 1) * (Math.PI * 2 / 12));
      this.dialCurrentAngle = this.dialTargetAngle;
      this.lockoutRemaining = 0;
      this.isAnimatingUnlock = false;
      this.relicGlow.setVisible(false).setAlpha(0);
      this.relicSprite.setVisible(false).setAlpha(0);
      this.relicCaptionText.setVisible(false);
      this.lockoutBannerBg.setVisible(false);
      this.lockoutBannerText.setVisible(false);
      for (let i = 0; i < this.bolts.length; i++) {
        this.bolts[i].x = this.boltHomeX[i];
      }
      this.redrawCaseFrame();
      this.rebuildVisualArray();
      this.refreshDialVisuals();
      this.refreshEquationAndSummary();
      this.updateHud();
    }
    stepDial(delta) {
      let next = this.dialValue + delta;
      if (next > 12) next = 1;
      if (next < 1) next = 12;
      this.setDialValue(next, true);
    }
    setDialValue(value, withAudio) {
      const clamped = import_phaser.default.Math.Clamp(Math.round(value), 1, 12);
      if (clamped === this.dialValue) return;
      this.dialValue = clamped;
      this.dialTargetAngle = -((this.dialValue - 1) * (Math.PI * 2 / 12));
      if (withAudio) {
        this.audio.play("ratchet", 0.94 + this.dialValue * 0.014, 0.55);
      }
      this.conservatorReactType = "inspect";
      this.conservatorReactTimer = 0.35;
      if (this.displayedRows > this.dialValue) {
        this.displayedRows = this.dialValue;
        this.rebuildVisualArray();
      } else if (this.displayedRows === this.dialValue - 1) {
        this.displayedRows = this.dialValue;
        this.rebuildVisualArray(true);
      } else {
        this.rowAnimTimer = 0.01;
      }
      this.refreshDialVisuals();
      this.refreshEquationAndSummary();
    }
    submitGuess() {
      if (!this.canInteract()) return;
      if (this.displayedRows !== this.dialValue) {
        this.displayedRows = this.dialValue;
        this.rebuildVisualArray();
      }
      if (this.dialValue === this.currentPuzzle.unknownAnswer) {
        this.handleCorrectUnlock();
      } else {
        this.handleWrongGuess();
      }
    }
    handleCorrectUnlock() {
      this.isAnimatingUnlock = true;
      this.streak += 1;
      this.casesSolved += 1;
      const mult = this.getMultiplier();
      const basePoints = this.currentPuzzle.isMystery ? 250 : 100;
      const earned = basePoints * mult;
      this.score += earned;
      this.save.bestScore = Math.max(this.save.bestScore, this.score);
      this.save.bestStreak = Math.max(this.save.bestStreak, this.streak);
      this.save.totalUnlocked += 1;
      const rId = this.currentPuzzle.relic.id;
      this.save.relicCounts[rId] = (this.save.relicCounts[rId] || 0) + 1;
      this.callbacks?.onSaveChanged(this.save);
      this.audio.play("unlock", 1, 0.85);
      this.conservatorReactType = "celebrate";
      this.conservatorReactTimer = 1.2;
      for (let i = 0; i < this.bolts.length; i++) {
        const isLeft = i < 2;
        this.tweens.add({
          targets: this.bolts[i],
          x: this.boltHomeX[i] + (isLeft ? -34 : 34),
          duration: 260,
          ease: "Back.easeIn"
        });
      }
      this.showFeedback(
        this.currentPuzzle.isMystery ? `MYSTERY UNLOCKED! +${earned}` : `UNLOCKED! +${earned} (\xD7${mult})`,
        "#ffe88a"
      );
      this.time.delayedCall(260, () => {
        this.audio.play("relic", 1, 0.78);
        this.arrayContainer.setVisible(false);
        this.arrayColsHeaderText.setVisible(false);
        const relY = this.arrayAreaY + this.arrayAreaH * 0.45;
        this.relicGlow.setPosition(0, relY).setVisible(true).setScale(0.3).setAlpha(0);
        this.relicSprite.setTexture(this.currentPuzzle.relic.textureKey).setPosition(0, relY + 18).setVisible(true).setScale(0.25).setAlpha(0);
        const maxRelicDim = Math.min(this.arrayAreaW * 0.46, this.arrayAreaH * 0.68, 175);
        const targetScale = maxRelicDim / 256;
        this.relicCaptionText.setText(`${this.currentPuzzle.relic.name} Collected!`).setPosition(0, this.arrayAreaY + this.arrayAreaH * 0.88).setVisible(true).setAlpha(0);
        this.tweens.add({
          targets: this.relicGlow,
          scale: targetScale * 1.45,
          alpha: 0.9,
          duration: 420,
          ease: "Cubic.easeOut"
        });
        this.tweens.add({
          targets: this.relicSprite,
          y: relY - 6,
          scale: targetScale,
          alpha: 1,
          duration: 460,
          ease: "Back.easeOut"
        });
        this.tweens.add({
          targets: this.relicCaptionText,
          alpha: 1,
          duration: 320,
          delay: 140
        });
        this.updateHud();
      });
      this.time.delayedCall(1550, () => {
        this.arrayContainer.setVisible(true);
        this.arrayColsHeaderText.setVisible(true);
        if (this.caseNumber === 12 && !this.currentPuzzle.isMystery) {
          this.isAnimatingUnlock = false;
          this.screenMode = "gameover";
          this.callbacks?.onWingComplete({
            score: this.score,
            streak: this.save.bestStreak,
            casesSolved: this.casesSolved,
            uniqueRelics: Object.keys(this.save.relicCounts).length
          });
          return;
        }
        if (!this.currentPuzzle.isMystery && this.streak > 0 && this.streak % 3 === 0) {
          this.triggerMysteryDoorSequence();
        } else {
          this.caseNumber += 1;
          this.loadNextPuzzle(false);
        }
      });
    }
    triggerMysteryDoorSequence() {
      this.isMysteryTransition = true;
      this.isAnimatingUnlock = false;
      this.audio.play("mystery", 1, 0.85);
      this.mysteryOverlayContainer.setVisible(true).setAlpha(0);
      this.mysteryDoorSprite.setScale(0.45);
      this.tweens.add({
        targets: this.mysteryOverlayContainer,
        alpha: 1,
        duration: 260
      });
      this.tweens.add({
        targets: this.mysteryDoorSprite,
        scale: Math.min(this.scale.height * 0.56 / 512, 0.85),
        duration: 520,
        ease: "Back.easeOut"
      });
      this.time.delayedCall(1450, () => {
        this.tweens.add({
          targets: this.mysteryOverlayContainer,
          alpha: 0,
          duration: 240,
          onComplete: () => {
            this.mysteryOverlayContainer.setVisible(false);
            this.isMysteryTransition = false;
            this.caseNumber += 1;
            this.loadNextPuzzle(true);
          }
        });
      });
    }
    handleWrongGuess() {
      this.streak = 0;
      this.lockoutRemaining = 3;
      this.warningFlashAlpha = 1;
      this.audio.play("buzz", 1, 0.72);
      this.conservatorReactType = "startled";
      this.conservatorReactTimer = 0.65;
      const origX = this.caseContainer.x;
      this.tweens.add({
        targets: this.caseContainer,
        x: origX - 8,
        duration: 45,
        yoyo: true,
        repeat: 4,
        onComplete: () => {
          this.caseContainer.x = origX;
        }
      });
      const attemptedTotal = this.dialValue * this.currentPuzzle.knownFactor;
      const hint = attemptedTotal < this.currentPuzzle.targetTotal ? `${attemptedTotal} is too low \u2014 try a larger factor!` : `${attemptedTotal} is too high \u2014 try a smaller factor!`;
      this.showFeedback(hint, "#ff8e8e");
      this.updateLockoutVisuals();
      this.updateHud();
    }
    showFeedback(msg, color) {
      const isCompact = this.scale.width < 900 || this.scale.height < 480;
      this.feedbackText.setFontSize(isCompact ? "16px" : "21px").setBackgroundColor("rgba(24, 12, 8, 0.88)").setPadding(10, 4, 10, 4).setText(msg).setColor(color).setVisible(true).setAlpha(1);
      const minSafeY = (isCompact ? 46 : 54) + 20;
      const startY = Math.max(minSafeY, this.caseContainer.y - this.caseHeight / 2 - 26);
      this.feedbackText.setPosition(this.caseContainer.x, startY);
      this.tweens.killTweensOf(this.feedbackText);
      this.tweens.add({
        targets: this.feedbackText,
        y: Math.max(minSafeY - 4, startY - 10),
        alpha: 0,
        duration: 1350,
        delay: 420,
        ease: "Cubic.easeOut",
        onComplete: () => {
          this.feedbackText.setVisible(false);
        }
      });
    }
    rebuildVisualArray(animateNewestRow = false) {
      this.arrayContainer.removeAll(true);
      this.arrayStuds = [];
      this.rowIndexLabels = [];
      this.skipCountLabels = [];
      const rows = this.displayedRows;
      const cols = this.currentPuzzle.knownFactor;
      const padLeft = 28;
      const padRight = 40;
      const padTop = 10;
      const padBottom = 10;
      const usableW = Math.max(80, this.arrayAreaW - padLeft - padRight);
      const usableH = Math.max(70, this.arrayAreaH - padTop - padBottom);
      const maxCols = Math.max(cols, 1);
      const maxRows = Math.max(rows, Math.min(12, Math.max(this.currentPuzzle.unknownAnswer, rows)));
      const cellSize = Math.min(usableW / maxCols, usableH / maxRows, 34);
      const gridW = cellSize * cols;
      const gridH = cellSize * rows;
      const startX = -gridW / 2 + cellSize / 2 - (padRight - padLeft) * 0.35;
      const startY = this.arrayAreaY + padTop + cellSize / 2 + Math.max(0, (usableH - cellSize * maxRows) * 0.25);
      const studScale = Math.min(cellSize * 0.84 / 48, 0.72);
      const labelFontSize = Math.max(11, Math.min(14, Math.floor(cellSize * 0.56)));
      for (let r = 0; r < rows; r++) {
        const y = startY + r * cellSize;
        const isNewest = animateNewestRow && r === rows - 1;
        const rowNum = this.add.text(startX - cellSize * 0.65 - 10, y, `${r + 1}`, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: `${labelFontSize}px`,
          fontStyle: "bold",
          color: "#d8b46d"
        }).setOrigin(1, 0.5);
        this.rowIndexLabels.push(rowNum);
        this.arrayContainer.add(rowNum);
        for (let c = 0; c < cols; c++) {
          const x = startX + c * cellSize;
          const stud = this.add.image(x, y, "gold_stud").setScale(isNewest ? studScale * 0.2 : studScale);
          this.arrayStuds.push({ row: r, col: c, sprite: stud });
          this.arrayContainer.add(stud);
          if (isNewest) {
            this.tweens.add({
              targets: stud,
              scale: studScale,
              duration: 140,
              delay: c * 12,
              ease: "Back.easeOut"
            });
          }
        }
        const skipVal = (r + 1) * cols;
        const skipTxt = this.add.text(startX + (cols - 1) * cellSize + cellSize * 0.65 + 10, y, `${skipVal}`, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: `${labelFontSize}px`,
          fontStyle: "bold",
          color: r === rows - 1 ? "#fff1bf" : "#bfa069"
        }).setOrigin(0, 0.5);
        this.skipCountLabels.push(skipTxt);
        this.arrayContainer.add(skipTxt);
      }
      if (animateNewestRow) {
        this.audio.play("tick", 0.88 + rows * 0.032, 0.42);
      }
    }
    refreshEquationAndSummary() {
      const p = this.currentPuzzle;
      this.equationTitleText.setText(
        p.isMystery ? "\u2605 GOLDEN MYSTERY LOCK (2\xD7 BONUS) \u2605" : `VELVET DISPLAY CASE #${p.caseNumber}`
      );
      this.equationTitleText.setColor(p.isMystery ? "#ffe278" : "#e6c278");
      this.equationMainText.setText(formatEquation(p, this.dialValue));
      this.arrayColsHeaderText.setText(
        `${this.dialValue} ${this.dialValue === 1 ? "row" : "rows"} \xD7 ${p.knownFactor} gold studs per row`
      );
      const liveTotal = this.dialValue * p.knownFactor;
      this.arraySummaryText.setText(`Array Total: ${liveTotal}   \u2022   Target Lock: ${p.targetTotal}`);
      this.dialValueLabel.setText(`GEAR TEETH: ${this.dialValue}`);
      this.dialCenterNumText.setText(String(this.dialValue));
    }
    refreshDialVisuals() {
      for (const item of this.dialNumberButtons) {
        const selected = item.value === this.dialValue;
        item.bg.setFillStyle(selected ? 15185484 : 2889485, 1);
        item.bg.setStrokeStyle(selected ? 2.5 : 1.5, selected ? 16774603 : 11896376);
        item.label.setColor(selected ? "#231105" : "#f4dfb6");
        item.bg.setScale(selected ? 1.14 : 1);
      }
      this.dialPointerGfx.setRotation((this.dialValue - 1) * Math.PI * 2 / 12);
    }
    updateLockoutVisuals() {
      const locked = this.lockoutRemaining > 0;
      this.lockoutBannerBg.setVisible(locked);
      this.lockoutBannerText.setVisible(locked);
      if (locked) {
        this.lockoutBannerText.setText(`DIAL LOCKED \u2022 ${this.lockoutRemaining.toFixed(1)}s`);
        this.unlockBtnText.setText(`LOCKED (${this.lockoutRemaining.toFixed(1)}s)`);
        this.unlockBtnText.setColor("#ffd4d4");
      } else {
        this.unlockBtnText.setText("TURN KEY \u2022 UNLOCK");
        this.unlockBtnText.setColor("#241307");
      }
      this.drawUnlockButton(locked);
      this.drawWarningLamp();
    }
    updateHud() {
      const caseLabel = this.caseNumber <= 12 ? `CASE ${this.caseNumber} / 12` : `CASE ${this.caseNumber}`;
      this.hudCaseText.setText(caseLabel);
      this.hudScoreText.setText(`SCORE ${this.score}`);
      const mult = this.getMultiplier();
      this.hudStreakText.setText(
        this.streak > 0 ? `STREAK ${this.streak} \u2022 \xD7${mult}` : "STREAK 0"
      );
      const uniqueCount = Object.keys(this.save.relicCounts).length;
      this.hudRelicText.setText(`RELICS ${uniqueCount}/${RELICS.length}`);
    }
    redrawCaseFrame() {
      const g = this.caseGfx;
      const w = this.caseWidth;
      const h = this.caseHeight;
      const v = this.currentPuzzle.velvet;
      g.clear();
      g.fillStyle(591107, 0.65);
      g.fillRoundedRect(-w / 2 + 8, -h / 2 + 10, w, h, 16);
      g.fillStyle(3808275, 1);
      g.fillRoundedRect(-w / 2, -h / 2, w, h, 14);
      g.lineStyle(4, v.trimTint, 1);
      g.strokeRoundedRect(-w / 2, -h / 2, w, h, 14);
      g.lineStyle(2, 7293722, 0.9);
      g.strokeRoundedRect(-w / 2 + 7, -h / 2 + 7, w - 14, h - 14, 10);
      const eqH = Math.min(82, h * 0.22);
      g.fillStyle(2035466, 0.96);
      g.fillRoundedRect(-w / 2 + 16, -h / 2 + 14, w - 32, eqH, 8);
      g.lineStyle(2, v.trimTint, 0.85);
      g.strokeRoundedRect(-w / 2 + 16, -h / 2 + 14, w - 32, eqH, 8);
      const velTop = -h / 2 + 14 + eqH + 10;
      const velH = h - (eqH + 68);
      g.fillStyle(v.velvetDark, 1);
      g.fillRoundedRect(-w / 2 + 18, velTop, w - 36, velH, 10);
      g.fillStyle(v.velvetLight, 0.55);
      g.fillRoundedRect(-w / 2 + 26, velTop + 8, w - 52, velH - 16, 8);
      g.lineStyle(2, v.trimTint, 0.7);
      g.strokeRoundedRect(-w / 2 + 18, velTop, w - 36, velH, 10);
      g.fillStyle(16777215, 0.045);
      g.beginPath();
      g.moveTo(-w / 2 + 30, velTop + 4);
      g.lineTo(-w / 2 + 115, velTop + 4);
      g.lineTo(-w / 2 + 45, velTop + velH - 4);
      g.lineTo(-w / 2 + 22, velTop + velH - 4);
      g.closePath();
      g.fillPath();
      const sumY = velTop + velH + 8;
      const sumH = h / 2 - sumY - 10;
      g.fillStyle(2167051, 0.94);
      g.fillRoundedRect(-w / 2 + 18, sumY, w - 36, Math.max(28, sumH), 7);
      g.lineStyle(1.5, v.trimTint, 0.75);
      g.strokeRoundedRect(-w / 2 + 18, sumY, w - 36, Math.max(28, sumH), 7);
      const rivets = [
        [-w / 2 + 11, -h / 2 + 11],
        [w / 2 - 11, -h / 2 + 11],
        [-w / 2 + 11, h / 2 - 11],
        [w / 2 - 11, h / 2 - 11]
      ];
      g.fillStyle(15911792, 1);
      for (const [rx, ry] of rivets) {
        g.fillCircle(rx, ry, 3.5);
      }
      this.arrayAreaX = 0;
      this.arrayAreaY = velTop + 26;
      this.arrayAreaW = w - 52;
      this.arrayAreaH = Math.max(80, velH - 34);
      this.equationTitleText.setPosition(0, -h / 2 + 14 + eqH * 0.24);
      this.equationMainText.setPosition(0, -h / 2 + 14 + eqH * 0.66);
      this.arrayColsHeaderText.setPosition(0, velTop + 14);
      this.arraySummaryText.setPosition(0, sumY + Math.max(28, sumH) / 2);
      const boltY1 = velTop + velH * 0.28;
      const boltY2 = velTop + velH * 0.72;
      const boltCoords = [
        { x: -w / 2 - 6, y: boltY1, left: true },
        { x: -w / 2 - 6, y: boltY2, left: true },
        { x: w / 2 + 6, y: boltY1, left: false },
        { x: w / 2 + 6, y: boltY2, left: false }
      ];
      for (let i = 0; i < 4; i++) {
        const b = this.bolts[i];
        const info = boltCoords[i];
        b.clear();
        b.fillStyle(8161169, 1);
        b.fillRoundedRect(-14, -9, 28, 18, 4);
        b.fillStyle(12174799, 0.85);
        b.fillRect(-11, -6, 22, 5);
        b.lineStyle(2, 2962232, 1);
        b.strokeRoundedRect(-14, -9, 28, 18, 4);
        this.boltHomeX[i] = info.x;
        b.setPosition(info.x, info.y);
      }
      const lbW = Math.min(w - 60, 290);
      const lbH = 44;
      this.lockoutBannerBg.clear();
      this.lockoutBannerBg.fillStyle(7015700, 0.96);
      this.lockoutBannerBg.fillRoundedRect(-lbW / 2, velTop + velH / 2 - lbH / 2, lbW, lbH, 10);
      this.lockoutBannerBg.lineStyle(2.5, 16739179, 1);
      this.lockoutBannerBg.strokeRoundedRect(-lbW / 2, velTop + velH / 2 - lbH / 2, lbW, lbH, 10);
      this.lockoutBannerText.setPosition(0, velTop + velH / 2);
      this.drawWarningLamp();
    }
    drawWarningLamp() {
      const g = this.warningLampGfx;
      g.clear();
      const lampY = -this.caseHeight / 2 - 6;
      const active = this.lockoutRemaining > 0 || this.warningFlashAlpha > 0.05;
      const pulse = active ? 0.65 + 0.35 * Math.sin(this.elapsedTime * 14) : 0;
      g.fillStyle(9331232, 1);
      g.fillRoundedRect(-18, lampY - 5, 36, 12, 4);
      if (active) {
        g.fillStyle(16722731, 0.32 * pulse + 0.25 * this.warningFlashAlpha);
        g.fillCircle(0, lampY - 8, 28);
        g.fillStyle(16728642, 0.55 * pulse + 0.35 * this.warningFlashAlpha);
        g.fillCircle(0, lampY - 8, 16);
      }
      g.fillStyle(active ? 16726843 : 5380120, 1);
      g.fillCircle(0, lampY - 7, 10);
      g.lineStyle(2, 14198862, 1);
      g.strokeCircle(0, lampY - 7, 10);
      g.fillStyle(16777215, active ? 0.85 : 0.3);
      g.fillCircle(-3, lampY - 10, 3);
    }
    drawUnlockButton(locked) {
      const g = this.unlockBtnBg;
      const bw = 224;
      const bh = 50;
      g.clear();
      if (locked) {
        g.fillStyle(6101275, 1);
        g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
        g.lineStyle(2, 15231851, 1);
        g.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      } else {
        g.fillStyle(14459964, 1);
        g.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
        g.fillStyle(16309134, 0.5);
        g.fillRoundedRect(-bw / 2 + 3, -bh / 2 + 3, bw - 6, bh * 0.44, 8);
        g.lineStyle(2.5, 16773566, 1);
        g.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      }
    }
    layout(w, h) {
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
      this.bgVignette.clear();
      this.bgVignette.fillStyle(788229, 0.32);
      this.bgVignette.fillRect(0, 0, w, h);
      const isCompact = w < 900 || h < 480;
      const hudH = isCompact ? 46 : 54;
      const hudLeftSafe = isCompact ? 56 : 18;
      const hudRightSafe = 16;
      this.hudBgGfx.clear();
      this.hudBgGfx.fillStyle(1773065, 0.9);
      this.hudBgGfx.fillRect(0, 0, w, hudH);
      this.hudBgGfx.lineStyle(2, 13080126, 0.85);
      this.hudBgGfx.lineBetween(0, hudH, w, hudH);
      const hudY = hudH / 2;
      const hudFont = isCompact ? "13px" : "16px";
      this.hudCaseText.setFontSize(hudFont);
      this.hudScoreText.setFontSize(hudFont);
      this.hudStreakText.setFontSize(hudFont);
      this.hudRelicText.setFontSize(hudFont);
      const muteW = isCompact ? 68 : 78;
      const galW = isCompact ? 84 : 98;
      const btnH = isCompact ? 32 : 36;
      const muteX = w - hudRightSafe - muteW / 2;
      const galX = muteX - muteW / 2 - 10 - galW / 2;
      this.muteBtnContainer.setPosition(muteX, hudY);
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(3809302, 1);
      this.muteBtnBg.fillRoundedRect(-muteW / 2, -btnH / 2, muteW, btnH, 7);
      this.muteBtnBg.lineStyle(1.5, 13080126, 0.9);
      this.muteBtnBg.strokeRoundedRect(-muteW / 2, -btnH / 2, muteW, btnH, 7);
      this.galleryBtnContainer.setPosition(galX, hudY);
      this.galleryBtnBg.clear();
      this.galleryBtnBg.fillStyle(14855494, 1);
      this.galleryBtnBg.fillRoundedRect(-galW / 2, -btnH / 2, galW, btnH, 7);
      this.galleryBtnBg.lineStyle(1.5, 16773310, 1);
      this.galleryBtnBg.strokeRoundedRect(-galW / 2, -btnH / 2, galW, btnH, 7);
      const statsRight = galX - galW / 2 - 14;
      const statsSpan = Math.max(240, statsRight - hudLeftSafe);
      this.hudCaseText.setPosition(hudLeftSafe, hudY);
      this.hudScoreText.setPosition(hudLeftSafe + statsSpan * 0.26, hudY);
      this.hudStreakText.setPosition(hudLeftSafe + statsSpan * 0.51, hudY);
      this.hudRelicText.setPosition(hudLeftSafe + statsSpan * 0.78, hudY);
      const stageTop = hudH + 14;
      const stageH = h - stageTop - 12;
      const isPortrait = h > w * 1.05;
      if (!isPortrait) {
        const showConservator = w >= 660;
        const leftMargin = showConservator ? Math.min(w * 0.17, 195) : 14;
        const rightPanelW = Math.min(Math.max(w * 0.3, 245), 340);
        const centerW = Math.min(Math.max(w - leftMargin - rightPanelW - 36, 280), 560);
        this.caseWidth = centerW;
        this.caseHeight = Math.min(stageH - 12, 495);
        const caseX = leftMargin + centerW / 2 + 8;
        const caseY = stageTop + stageH / 2 + 4;
        this.caseContainer.setPosition(caseX, caseY);
        this.conservator.setVisible(showConservator);
        if (showConservator) {
          const consH = Math.min(stageH * 0.78, 360);
          this.conservator.setScale(consH / 512);
          this.conservatorBaseX = leftMargin * 0.52;
          this.conservatorBaseY = h - 14;
          this.conservator.setPosition(this.conservatorBaseX, this.conservatorBaseY);
        }
        const dialX = Math.min(w - rightPanelW / 2 - 12, caseX + centerW / 2 + rightPanelW / 2 + 18);
        const dialR = Math.min(rightPanelW * 0.35, stageH * (isCompact ? 0.255 : 0.28), 118);
        this.dialRadius = Math.max(62, dialR);
        const dialY = isCompact ? stageTop + this.dialRadius + 24 : stageTop + stageH * 0.39;
        this.dialCenterX = dialX;
        this.dialCenterY = dialY;
        this.dialContainer.setPosition(dialX, dialY);
      } else {
        this.conservator.setVisible(false);
        this.caseWidth = Math.min(w - 28, 440);
        this.caseHeight = Math.min(stageH * 0.52, 390);
        this.caseContainer.setPosition(w / 2, stageTop + this.caseHeight / 2 + 8);
        const lowerTop = stageTop + this.caseHeight + 20;
        const lowerH = h - lowerTop - 12;
        this.dialRadius = Math.max(62, Math.min(w * 0.26, lowerH * 0.28, 100));
        this.dialCenterX = w / 2;
        this.dialCenterY = lowerTop + this.dialRadius + 16;
        this.dialContainer.setPosition(this.dialCenterX, this.dialCenterY);
      }
      const gearDisplayDiameter = this.dialRadius * 1.92;
      this.dialGearSprite.setScale(gearDisplayDiameter / 360);
      this.dialHitZone.setSize(this.dialRadius * 2.3, this.dialRadius * 2.3);
      this.dialBezelGfx.clear();
      this.dialBezelGfx.fillStyle(1444872, 0.85);
      this.dialBezelGfx.fillCircle(0, 0, this.dialRadius + 24);
      this.dialBezelGfx.lineStyle(3, 13934918, 0.95);
      this.dialBezelGfx.strokeCircle(0, 0, this.dialRadius + 24);
      this.dialBezelGfx.lineStyle(1.5, 7293465, 0.9);
      this.dialBezelGfx.strokeCircle(0, 0, this.dialRadius + 18);
      const badgeR = Math.max(24, this.dialRadius * 0.28);
      this.dialCenterBadgeBg.clear();
      this.dialCenterBadgeBg.fillStyle(2626571, 0.96);
      this.dialCenterBadgeBg.fillCircle(0, 0, badgeR);
      this.dialCenterBadgeBg.lineStyle(2.5, 15911020, 1);
      this.dialCenterBadgeBg.strokeCircle(0, 0, badgeR);
      this.dialCenterNumText.setFontSize(`${Math.round(badgeR * 1.15)}px`);
      this.dialPointerGfx.clear();
      const py = -(this.dialRadius + 22);
      this.dialPointerGfx.fillStyle(16769412, 1);
      this.dialPointerGfx.fillTriangle(0, py + 15, -9, py - 5, 9, py - 5);
      this.dialPointerGfx.lineStyle(2, 3874825, 1);
      this.dialPointerGfx.strokeTriangle(0, py + 15, -9, py - 5, 9, py - 5);
      const numRingR = this.dialRadius + 4;
      const medR = Math.max(12.5, Math.min(17, this.dialRadius * 0.155));
      for (let i = 0; i < this.dialNumberButtons.length; i++) {
        const angle = -Math.PI / 2 + i * Math.PI * 2 / 12;
        const nx = Math.cos(angle) * numRingR;
        const ny = Math.sin(angle) * numRingR;
        const item = this.dialNumberButtons[i];
        item.bg.setPosition(nx, ny).setRadius(medR);
        item.label.setPosition(nx, ny).setFontSize(`${Math.round(medR * 0.92)}px`);
      }
      const stepperY = this.dialRadius + (isCompact ? 46 : 52);
      const stepSpread = Math.max(82, this.dialRadius * 0.85);
      this.minusBtnContainer.setPosition(-stepSpread, stepperY);
      this.plusBtnContainer.setPosition(stepSpread, stepperY);
      this.dialValueLabel.setFontSize(isCompact ? "14px" : "16px").setPosition(0, stepperY);
      for (const bg of [this.minusBtnBg, this.plusBtnBg]) {
        bg.clear();
        bg.fillStyle(15053386, 1);
        bg.fillRoundedRect(-22, -20, 44, 40, 8);
        bg.lineStyle(2, 16773310, 1);
        bg.strokeRoundedRect(-22, -20, 44, 40, 8);
      }
      const maxUnlockLocalY = h - this.dialCenterY - 32;
      const unlockY = Math.min(stepperY + (isCompact ? 48 : 54), maxUnlockLocalY);
      this.unlockBtnContainer.setPosition(0, unlockY);
      this.drawUnlockButton(this.lockoutRemaining > 0);
      this.mysteryOverlayContainer.setPosition(w / 2, h / 2);
      this.mysteryDoorSprite.setPosition(0, -10);
      this.mysteryBannerText.setPosition(0, -Math.min(h * 0.34, 195));
      this.mysterySubText.setPosition(0, Math.min(h * 0.34, 195));
      const eqFontSize = Math.max(24, Math.min(38, Math.floor(this.caseWidth * 0.082)));
      this.equationMainText.setFontSize(`${eqFontSize}px`);
      if (this.currentPuzzle) {
        this.redrawCaseFrame();
        this.rebuildVisualArray();
        this.refreshDialVisuals();
        this.refreshEquationAndSummary();
      }
    }
    stepSimulation(dt) {
      this.elapsedTime += dt;
      const w = this.scale.width;
      const h = this.scale.height;
      for (const m of this.dustMotes) {
        m.sprite.x += m.vx * dt;
        m.sprite.y += m.vy * dt;
        m.sprite.alpha = 0.22 + 0.25 * (0.5 + 0.5 * Math.sin(this.elapsedTime * 1.6 + m.phase));
        if (m.sprite.y < 30) {
          m.sprite.y = h - 10;
          m.sprite.x = import_phaser.default.Math.Between(30, Math.max(60, w - 30));
        }
        if (m.sprite.x < 10) m.sprite.x = w - 10;
        if (m.sprite.x > w - 10) m.sprite.x = 10;
      }
      let angleDiff = this.dialTargetAngle - this.dialCurrentAngle;
      while (angleDiff > Math.PI) angleDiff -= Math.PI * 2;
      while (angleDiff < -Math.PI) angleDiff += Math.PI * 2;
      this.dialCurrentAngle += angleDiff * Math.min(1, dt * 16);
      this.dialGearSprite.setRotation(this.dialCurrentAngle);
      if (this.displayedRows < this.dialValue) {
        this.rowAnimTimer -= dt;
        if (this.rowAnimTimer <= 0) {
          this.displayedRows += 1;
          this.rowAnimTimer = 0.06;
          this.rebuildVisualArray(true);
        }
      }
      if (this.lockoutRemaining > 0) {
        this.lockoutRemaining = Math.max(0, this.lockoutRemaining - dt);
        this.updateLockoutVisuals();
      } else if (this.warningFlashAlpha > 0) {
        this.warningFlashAlpha = Math.max(0, this.warningFlashAlpha - dt * 2.5);
        this.drawWarningLamp();
      }
      if (this.conservator.visible) {
        let offsetY = Math.sin(this.elapsedTime * 2.2) * 3;
        let rot = 0;
        if (this.conservatorReactTimer > 0) {
          this.conservatorReactTimer = Math.max(0, this.conservatorReactTimer - dt);
          if (this.conservatorReactType === "celebrate") {
            offsetY = -Math.abs(Math.sin(this.elapsedTime * 11)) * 18;
            rot = Math.sin(this.elapsedTime * 14) * 0.05;
          } else if (this.conservatorReactType === "inspect") {
            rot = 0.045;
          } else if (this.conservatorReactType === "startled") {
            rot = -0.06 * Math.sin(this.elapsedTime * 28);
          }
        }
        this.conservator.setPosition(this.conservatorBaseX, this.conservatorBaseY + offsetY);
        this.conservator.setRotation(rot);
      }
      if (this.relicGlow.visible) {
        this.relicGlow.rotation += dt * 0.8;
      }
      this.pollGamepad(dt);
    }
    pollGamepad(dt) {
      if (!this.canInteract()) return;
      if (this.gpCooldown > 0) this.gpCooldown = Math.max(0, this.gpCooldown - dt);
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads && pads[0];
      if (!pad) return;
      const axisX = pad.axes[0] || 0;
      const dpadRight = pad.buttons[15]?.pressed;
      const dpadLeft = pad.buttons[14]?.pressed;
      const dpadUp = pad.buttons[12]?.pressed;
      const dpadDown = pad.buttons[13]?.pressed;
      if (this.gpCooldown <= 0) {
        if (axisX > 0.5 || dpadRight || dpadUp) {
          this.stepDial(1);
          this.gpCooldown = 0.18;
        } else if (axisX < -0.5 || dpadLeft || dpadDown) {
          this.stepDial(-1);
          this.gpCooldown = 0.18;
        }
      }
      const submitPressed = Boolean(pad.buttons[0]?.pressed);
      if (submitPressed && !this.gpSubmitHeld) {
        this.submitGuess();
      }
      this.gpSubmitHeld = submitPressed;
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    getStateSnapshot() {
      const uniqueRelics = Object.keys(this.save.relicCounts).length;
      const totalRelics = Object.values(this.save.relicCounts).reduce((a, b) => a + b, 0);
      return {
        screen: this.screenMode,
        score: this.score,
        bestScore: this.save.bestScore,
        lives: 3,
        caseNumber: this.caseNumber,
        streak: this.streak,
        multiplier: this.getMultiplier(),
        dialValue: this.dialValue,
        lockoutRemaining: Number(this.lockoutRemaining.toFixed(2)),
        isMystery: this.currentPuzzle ? this.currentPuzzle.isMystery : false,
        relicsCollected: totalRelics,
        uniqueRelics,
        equation: this.currentPuzzle ? formatEquation(this.currentPuzzle, "?") : "",
        targetAnswer: this.currentPuzzle ? this.currentPuzzle.unknownAnswer : 0,
        knownFactor: this.currentPuzzle ? this.currentPuzzle.knownFactor : 0,
        targetTotal: this.currentPuzzle ? this.currentPuzzle.targetTotal : 0,
        player: {
          x: Math.round(this.conservator?.x ?? 0),
          y: Math.round(this.conservator?.y ?? 0)
        }
      };
    }
  };

  // src/main.ts
  var titleOverlay = document.getElementById("title-overlay");
  var startBtn = document.getElementById("start-btn");
  var titleHint = document.getElementById("title-hint");
  var galleryOverlay = document.getElementById("gallery-overlay");
  var gallerySummary = document.getElementById("gallery-summary");
  var galleryGrid = document.getElementById("gallery-grid");
  var galleryCloseBtn = document.getElementById("gallery-close-btn");
  var completeOverlay = document.getElementById("complete-overlay");
  var completeStats = document.getElementById("complete-stats");
  var continueBtn = document.getElementById("continue-btn");
  var restartBtn = document.getElementById("restart-btn");
  if (window.matchMedia && window.matchMedia("(pointer: coarse)").matches) {
    titleHint.textContent = "Drag the brass dial, tap numbers 1\u201312, or tap \u2212 / + then Turn Key";
  }
  var audio = new VaultAudio();
  var lifetimeSave = {
    schemaVersion: 1,
    bestScore: 0,
    bestStreak: 0,
    totalUnlocked: 0,
    relicCounts: {},
    muted: false
  };
  var vaultScene = new VaultScene();
  var sceneReady = false;
  var gameInstance = null;
  function renderGallery() {
    const unique = Object.keys(lifetimeSave.relicCounts).length;
    const total = Object.values(lifetimeSave.relicCounts).reduce((a, b) => a + b, 0);
    gallerySummary.textContent = `${unique} of ${RELICS.length} Ancient Relics Discovered \u2022 ${total} Total Collected \u2022 Best Score: ${lifetimeSave.bestScore}`;
    galleryGrid.innerHTML = "";
    for (const relic of RELICS) {
      const count = lifetimeSave.relicCounts[relic.id] || 0;
      const slot = document.createElement("div");
      slot.className = count > 0 ? "relic-slot" : "relic-slot locked";
      const img = document.createElement("img");
      img.className = "relic-thumb";
      img.src = relic.imagePath;
      img.alt = count > 0 ? relic.name : "Undiscovered Relic";
      const info = document.createElement("div");
      info.className = "relic-info";
      const nameEl = document.createElement("p");
      nameEl.className = "relic-name";
      nameEl.textContent = count > 0 ? relic.name : "Locked Vault Relic";
      const metaEl = document.createElement("p");
      metaEl.className = "relic-meta";
      metaEl.textContent = count > 0 ? `${relic.era} \u2022 Collected \xD7${count}` : "Unlock more cases to discover";
      info.appendChild(nameEl);
      info.appendChild(metaEl);
      slot.appendChild(img);
      slot.appendChild(info);
      galleryGrid.appendChild(slot);
    }
  }
  function dismissTitleAndStart() {
    if (!sceneReady) return;
    audio.unlock();
    titleOverlay.classList.add("hidden");
    vaultScene.startPlayingFromTitle();
  }
  startBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    dismissTitleAndStart();
  });
  titleOverlay.addEventListener("click", () => {
    dismissTitleAndStart();
  });
  window.addEventListener("keydown", (e) => {
    if (!titleOverlay.classList.contains("hidden") && (e.key === "Enter" || e.key === " ")) {
      e.preventDefault();
      dismissTitleAndStart();
    } else if (!galleryOverlay.classList.contains("hidden") && e.key === "Escape") {
      galleryOverlay.classList.add("hidden");
    }
  });
  galleryCloseBtn.addEventListener("click", () => {
    galleryOverlay.classList.add("hidden");
  });
  continueBtn.addEventListener("click", () => {
    completeOverlay.classList.add("hidden");
    vaultScene.continueExpedition();
  });
  restartBtn.addEventListener("click", () => {
    completeOverlay.classList.add("hidden");
    vaultScene.startNewRun();
  });
  async function boot() {
    const [loadedSave] = await Promise.all([
      loadLifetimeSave(),
      document.fonts ? document.fonts.ready.catch(() => {
      }) : Promise.resolve()
    ]);
    lifetimeSave = loadedSave;
    audio.setMuted(lifetimeSave.muted);
    vaultScene.configure(audio, lifetimeSave, {
      onReady: () => {
        sceneReady = true;
        startBtn.disabled = false;
        startBtn.textContent = "ENTER THE VAULT";
      },
      onOpenGallery: () => {
        renderGallery();
        galleryOverlay.classList.remove("hidden");
      },
      onWingComplete: (stats) => {
        completeStats.textContent = `You unlocked ${stats.casesSolved} display cases, scored ${stats.score} points, reached a ${stats.streak} streak, and discovered ${stats.uniqueRelics} of ${RELICS.length} relics!`;
        completeOverlay.classList.remove("hidden");
      },
      onSaveChanged: (updated) => {
        lifetimeSave = updated;
        saveLifetimeSave(lifetimeSave);
      }
    });
    registerAutoSave(() => lifetimeSave);
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#140d0a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [vaultScene]
    };
    gameInstance = new import_phaser2.default.Game(config);
    gameInstance.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      get state() {
        return vaultScene.getStateSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          vaultScene.stepSimulation(dt);
        }
      },
      pause() {
        gameInstance?.loop.sleep();
      },
      resume() {
        gameInstance?.loop.wake();
      },
      setDial(value) {
        vaultScene.setDialValue(value, false);
      },
      submitGuess() {
        vaultScene.submitGuess();
      },
      startGame() {
        dismissTitleAndStart();
      }
    };
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUF5azVNWi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3B1enpsZXMudHMiLCAiLi4vc3JjL3NjZW5lcy9WYXVsdFNjZW5lLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFZhdWx0QXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IGxvYWRMaWZldGltZVNhdmUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVMaWZldGltZVNhdmUgfSBmcm9tICcuL3BsYXRmb3JtJztcbmltcG9ydCB7IFJFTElDUyB9IGZyb20gJy4vcHV6emxlcyc7XG5pbXBvcnQgeyBWYXVsdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvVmF1bHRTY2VuZSc7XG5pbXBvcnQgeyBMaWZldGltZVNhdmUgfSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSBhcyBIVE1MRWxlbWVudDtcbmNvbnN0IHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N0YXJ0LWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuY29uc3QgdGl0bGVIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWhpbnQnKSBhcyBIVE1MRWxlbWVudDtcblxuY29uc3QgZ2FsbGVyeU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ2FsbGVyeS1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCBnYWxsZXJ5U3VtbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYWxsZXJ5LXN1bW1hcnknKSBhcyBIVE1MRWxlbWVudDtcbmNvbnN0IGdhbGxlcnlHcmlkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbGxlcnktZ3JpZCcpIGFzIEhUTUxFbGVtZW50O1xuY29uc3QgZ2FsbGVyeUNsb3NlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbGxlcnktY2xvc2UtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbmNvbnN0IGNvbXBsZXRlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb21wbGV0ZS1vdmVybGF5JykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCBjb21wbGV0ZVN0YXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NvbXBsZXRlLXN0YXRzJykgYXMgSFRNTEVsZW1lbnQ7XG5jb25zdCBjb250aW51ZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250aW51ZS1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbmNvbnN0IHJlc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdGFydC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuLy8gRGV2aWNlLWF3YXJlIGNvbnRyb2wgcHJvbXB0XG5pZiAod2luZG93Lm1hdGNoTWVkaWEgJiYgd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcykge1xuICB0aXRsZUhpbnQudGV4dENvbnRlbnQgPSAnRHJhZyB0aGUgYnJhc3MgZGlhbCwgdGFwIG51bWJlcnMgMVx1MjAxMzEyLCBvciB0YXAgXHUyMjEyIC8gKyB0aGVuIFR1cm4gS2V5Jztcbn1cblxuY29uc3QgYXVkaW8gPSBuZXcgVmF1bHRBdWRpbygpO1xubGV0IGxpZmV0aW1lU2F2ZTogTGlmZXRpbWVTYXZlID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBiZXN0U2NvcmU6IDAsXG4gIGJlc3RTdHJlYWs6IDAsXG4gIHRvdGFsVW5sb2NrZWQ6IDAsXG4gIHJlbGljQ291bnRzOiB7fSxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuY29uc3QgdmF1bHRTY2VuZSA9IG5ldyBWYXVsdFNjZW5lKCk7XG5sZXQgc2NlbmVSZWFkeSA9IGZhbHNlO1xubGV0IGdhbWVJbnN0YW5jZTogUGhhc2VyLkdhbWUgfCBudWxsID0gbnVsbDtcblxuZnVuY3Rpb24gcmVuZGVyR2FsbGVyeSgpOiB2b2lkIHtcbiAgY29uc3QgdW5pcXVlID0gT2JqZWN0LmtleXMobGlmZXRpbWVTYXZlLnJlbGljQ291bnRzKS5sZW5ndGg7XG4gIGNvbnN0IHRvdGFsID0gT2JqZWN0LnZhbHVlcyhsaWZldGltZVNhdmUucmVsaWNDb3VudHMpLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApO1xuICBnYWxsZXJ5U3VtbWFyeS50ZXh0Q29udGVudCA9IGAke3VuaXF1ZX0gb2YgJHtSRUxJQ1MubGVuZ3RofSBBbmNpZW50IFJlbGljcyBEaXNjb3ZlcmVkIFx1MjAyMiAke3RvdGFsfSBUb3RhbCBDb2xsZWN0ZWQgXHUyMDIyIEJlc3QgU2NvcmU6ICR7bGlmZXRpbWVTYXZlLmJlc3RTY29yZX1gO1xuICBnYWxsZXJ5R3JpZC5pbm5lckhUTUwgPSAnJztcblxuICBmb3IgKGNvbnN0IHJlbGljIG9mIFJFTElDUykge1xuICAgIGNvbnN0IGNvdW50ID0gbGlmZXRpbWVTYXZlLnJlbGljQ291bnRzW3JlbGljLmlkXSB8fCAwO1xuICAgIGNvbnN0IHNsb3QgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICBzbG90LmNsYXNzTmFtZSA9IGNvdW50ID4gMCA/ICdyZWxpYy1zbG90JyA6ICdyZWxpYy1zbG90IGxvY2tlZCc7XG5cbiAgICBjb25zdCBpbWcgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdpbWcnKTtcbiAgICBpbWcuY2xhc3NOYW1lID0gJ3JlbGljLXRodW1iJztcbiAgICBpbWcuc3JjID0gcmVsaWMuaW1hZ2VQYXRoO1xuICAgIGltZy5hbHQgPSBjb3VudCA+IDAgPyByZWxpYy5uYW1lIDogJ1VuZGlzY292ZXJlZCBSZWxpYyc7XG5cbiAgICBjb25zdCBpbmZvID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgaW5mby5jbGFzc05hbWUgPSAncmVsaWMtaW5mbyc7XG5cbiAgICBjb25zdCBuYW1lRWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdwJyk7XG4gICAgbmFtZUVsLmNsYXNzTmFtZSA9ICdyZWxpYy1uYW1lJztcbiAgICBuYW1lRWwudGV4dENvbnRlbnQgPSBjb3VudCA+IDAgPyByZWxpYy5uYW1lIDogJ0xvY2tlZCBWYXVsdCBSZWxpYyc7XG5cbiAgICBjb25zdCBtZXRhRWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdwJyk7XG4gICAgbWV0YUVsLmNsYXNzTmFtZSA9ICdyZWxpYy1tZXRhJztcbiAgICBtZXRhRWwudGV4dENvbnRlbnQgPSBjb3VudCA+IDAgPyBgJHtyZWxpYy5lcmF9IFx1MjAyMiBDb2xsZWN0ZWQgXHUwMEQ3JHtjb3VudH1gIDogJ1VubG9jayBtb3JlIGNhc2VzIHRvIGRpc2NvdmVyJztcblxuICAgIGluZm8uYXBwZW5kQ2hpbGQobmFtZUVsKTtcbiAgICBpbmZvLmFwcGVuZENoaWxkKG1ldGFFbCk7XG4gICAgc2xvdC5hcHBlbmRDaGlsZChpbWcpO1xuICAgIHNsb3QuYXBwZW5kQ2hpbGQoaW5mbyk7XG4gICAgZ2FsbGVyeUdyaWQuYXBwZW5kQ2hpbGQoc2xvdCk7XG4gIH1cbn1cblxuZnVuY3Rpb24gZGlzbWlzc1RpdGxlQW5kU3RhcnQoKTogdm9pZCB7XG4gIGlmICghc2NlbmVSZWFkeSkgcmV0dXJuO1xuICBhdWRpby51bmxvY2soKTtcbiAgdGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB2YXVsdFNjZW5lLnN0YXJ0UGxheWluZ0Zyb21UaXRsZSgpO1xufVxuXG5zdGFydEJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gIGUuc3RvcFByb3BhZ2F0aW9uKCk7XG4gIGRpc21pc3NUaXRsZUFuZFN0YXJ0KCk7XG59KTtcblxuLy8gQWxsb3cgdGFwcGluZyBhbnl3aGVyZSBvbiB0aXRsZSBvdmVybGF5IHRvIHN0YXJ0IChtb2JpbGUtZnJpZW5kbHkpXG50aXRsZU92ZXJsYXkuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIGRpc21pc3NUaXRsZUFuZFN0YXJ0KCk7XG59KTtcblxud2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCAoZSkgPT4ge1xuICBpZiAoIXRpdGxlT3ZlcmxheS5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICBkaXNtaXNzVGl0bGVBbmRTdGFydCgpO1xuICB9IGVsc2UgaWYgKCFnYWxsZXJ5T3ZlcmxheS5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpICYmIGUua2V5ID09PSAnRXNjYXBlJykge1xuICAgIGdhbGxlcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB9XG59KTtcblxuZ2FsbGVyeUNsb3NlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICBnYWxsZXJ5T3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbn0pO1xuXG5jb250aW51ZUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgY29tcGxldGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICB2YXVsdFNjZW5lLmNvbnRpbnVlRXhwZWRpdGlvbigpO1xufSk7XG5cbnJlc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gIGNvbXBsZXRlT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgdmF1bHRTY2VuZS5zdGFydE5ld1J1bigpO1xufSk7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIEh5ZHJhdGUgbGlmZXRpbWUgc2F2ZSBhc3luY2hyb25vdXNseSB3aXRob3V0IGJsb2NraW5nIGZvbnQgcmVhZGluZXNzXG4gIGNvbnN0IFtsb2FkZWRTYXZlXSA9IGF3YWl0IFByb21pc2UuYWxsKFtcbiAgICBsb2FkTGlmZXRpbWVTYXZlKCksXG4gICAgZG9jdW1lbnQuZm9udHMgPyBkb2N1bWVudC5mb250cy5yZWFkeS5jYXRjaCgoKSA9PiB7fSkgOiBQcm9taXNlLnJlc29sdmUoKSxcbiAgXSk7XG4gIGxpZmV0aW1lU2F2ZSA9IGxvYWRlZFNhdmU7XG4gIGF1ZGlvLnNldE11dGVkKGxpZmV0aW1lU2F2ZS5tdXRlZCk7XG5cbiAgdmF1bHRTY2VuZS5jb25maWd1cmUoYXVkaW8sIGxpZmV0aW1lU2F2ZSwge1xuICAgIG9uUmVhZHk6ICgpID0+IHtcbiAgICAgIHNjZW5lUmVhZHkgPSB0cnVlO1xuICAgICAgc3RhcnRCdG4uZGlzYWJsZWQgPSBmYWxzZTtcbiAgICAgIHN0YXJ0QnRuLnRleHRDb250ZW50ID0gJ0VOVEVSIFRIRSBWQVVMVCc7XG4gICAgfSxcbiAgICBvbk9wZW5HYWxsZXJ5OiAoKSA9PiB7XG4gICAgICByZW5kZXJHYWxsZXJ5KCk7XG4gICAgICBnYWxsZXJ5T3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9LFxuICAgIG9uV2luZ0NvbXBsZXRlOiAoc3RhdHMpID0+IHtcbiAgICAgIGNvbXBsZXRlU3RhdHMudGV4dENvbnRlbnQgPSBgWW91IHVubG9ja2VkICR7c3RhdHMuY2FzZXNTb2x2ZWR9IGRpc3BsYXkgY2FzZXMsIHNjb3JlZCAke3N0YXRzLnNjb3JlfSBwb2ludHMsIHJlYWNoZWQgYSAke3N0YXRzLnN0cmVha30gc3RyZWFrLCBhbmQgZGlzY292ZXJlZCAke3N0YXRzLnVuaXF1ZVJlbGljc30gb2YgJHtSRUxJQ1MubGVuZ3RofSByZWxpY3MhYDtcbiAgICAgIGNvbXBsZXRlT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9LFxuICAgIG9uU2F2ZUNoYW5nZWQ6ICh1cGRhdGVkKSA9PiB7XG4gICAgICBsaWZldGltZVNhdmUgPSB1cGRhdGVkO1xuICAgICAgc2F2ZUxpZmV0aW1lU2F2ZShsaWZldGltZVNhdmUpO1xuICAgIH0sXG4gIH0pO1xuXG4gIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gbGlmZXRpbWVTYXZlKTtcblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMxNDBkMGEnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW3ZhdWx0U2NlbmVdLFxuICB9O1xuXG4gIGdhbWVJbnN0YW5jZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lSW5zdGFuY2UuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gIH0pO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmdcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHZhdWx0U2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgdmF1bHRTY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGdhbWVJbnN0YW5jZT8ubG9vcC5zbGVlcCgpO1xuICAgIH0sXG4gICAgcmVzdW1lKCkge1xuICAgICAgZ2FtZUluc3RhbmNlPy5sb29wLndha2UoKTtcbiAgICB9LFxuICAgIHNldERpYWwodmFsdWU6IG51bWJlcikge1xuICAgICAgdmF1bHRTY2VuZS5zZXREaWFsVmFsdWUodmFsdWUsIGZhbHNlKTtcbiAgICB9LFxuICAgIHN1Ym1pdEd1ZXNzKCkge1xuICAgICAgdmF1bHRTY2VuZS5zdWJtaXRHdWVzcygpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgZGlzbWlzc1RpdGxlQW5kU3RhcnQoKTtcbiAgICB9LFxuICB9O1xufVxuXG5ib290KCk7XG4iLCAiZXhwb3J0IHR5cGUgU2Z4S2V5ID1cbiAgfCAncmF0Y2hldCdcbiAgfCAndGljaydcbiAgfCAndW5sb2NrJ1xuICB8ICdidXp6J1xuICB8ICdyZWxpYydcbiAgfCAnbXlzdGVyeSc7XG5cbmNvbnN0IFNGWF9QQVRIUzogUmVjb3JkPFNmeEtleSwgc3RyaW5nPiA9IHtcbiAgcmF0Y2hldDogJ2Fzc2V0cy9hdWRpby9zZnhfcmF0Y2hldC53YXYnLFxuICB0aWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF90aWNrLndhdicsXG4gIHVubG9jazogJ2Fzc2V0cy9hdWRpby9zZnhfdW5sb2NrLndhdicsXG4gIGJ1eno6ICdhc3NldHMvYXVkaW8vc2Z4X2J1enoud2F2JyxcbiAgcmVsaWM6ICdhc3NldHMvYXVkaW8vc2Z4X3JlbGljLndhdicsXG4gIG15c3Rlcnk6ICdhc3NldHMvYXVkaW8vc2Z4X215c3Rlcnkud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBWYXVsdEF1ZGlvIHtcbiAgcHJpdmF0ZSBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJ1ZmZlcnMgPSBuZXcgTWFwPFNmeEtleSwgQXVkaW9CdWZmZXI+KCk7XG4gIHByaXZhdGUgYmdtOiBIVE1MQXVkaW9FbGVtZW50IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxvYWRpbmdTdGFydGVkID0gZmFsc2U7XG5cbiAgcHVibGljIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tdXRlZCA9IG11dGVkO1xuICAgIGlmICh0aGlzLmJnbSkge1xuICAgICAgdGhpcy5iZ20ubXV0ZWQgPSBtdXRlZDtcbiAgICAgIGlmICghbXV0ZWQgJiYgdGhpcy51bmxvY2tlZCAmJiB0aGlzLmJnbS5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuc2V0TXV0ZWQoIXRoaXMubXV0ZWQpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9jaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3R4KSB7XG4gICAgICBjb25zdCBBdWRpb0N0eCA9IHdpbmRvdy5BdWRpb0NvbnRleHQgfHwgKHdpbmRvdyBhcyB1bmtub3duIGFzIHsgd2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dCB9KS53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICBpZiAoQXVkaW9DdHgpIHtcbiAgICAgICAgdHJ5IHtcbiAgICAgICAgICB0aGlzLmN0eCA9IG5ldyBBdWRpb0N0eCgpO1xuICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICB0aGlzLmN0eCA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKHRoaXMuY3R4ICYmIHRoaXMuY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdGhpcy5jdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cblxuICAgIGlmICghdGhpcy5sb2FkaW5nU3RhcnRlZCkge1xuICAgICAgdGhpcy5sb2FkaW5nU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLnByZWxvYWRTZngoKTtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuYmdtKSB7XG4gICAgICB0aGlzLmJnbSA9IG5ldyBBdWRpbygnYXNzZXRzL2F1ZGlvL3ZhdWx0X3RoZW1lLm1wMycpO1xuICAgICAgdGhpcy5iZ20ubG9vcCA9IHRydWU7XG4gICAgICB0aGlzLmJnbS52b2x1bWUgPSAwLjI4O1xuICAgICAgdGhpcy5iZ20ubXV0ZWQgPSB0aGlzLm11dGVkO1xuICAgIH1cblxuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIGlmICghdGhpcy5tdXRlZCAmJiB0aGlzLmJnbS5wYXVzZWQpIHtcbiAgICAgIHRoaXMuYmdtLnBsYXkoKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwcmVsb2FkU2Z4KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdHgpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSB0aGlzLmN0eDtcbiAgICAoT2JqZWN0LmtleXMoU0ZYX1BBVEhTKSBhcyBTZnhLZXlbXSkuZm9yRWFjaCgoa2V5KSA9PiB7XG4gICAgICBmZXRjaChTRlhfUEFUSFNba2V5XSlcbiAgICAgICAgLnRoZW4oKHJlcykgPT4gKHJlcy5vayA/IHJlcy5hcnJheUJ1ZmZlcigpIDogbnVsbCkpXG4gICAgICAgIC50aGVuKChhYikgPT4gKGFiID8gY3R4LmRlY29kZUF1ZGlvRGF0YShhYikgOiBudWxsKSlcbiAgICAgICAgLnRoZW4oKGJ1ZikgPT4ge1xuICAgICAgICAgIGlmIChidWYpIHRoaXMuYnVmZmVycy5zZXQoa2V5LCBidWYpO1xuICAgICAgICB9KVxuICAgICAgICAuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXkoa2V5OiBTZnhLZXksIHJhdGUgPSAxLjAsIHZvbHVtZSA9IDAuNyk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkIHx8ICF0aGlzLmN0eCkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRoaXMuY3R4LnJlc3VtZSgpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9XG4gICAgY29uc3QgYnVmID0gdGhpcy5idWZmZXJzLmdldChrZXkpO1xuICAgIGlmICghYnVmKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHNyYyA9IHRoaXMuY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IHRoaXMuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNyYy5idWZmZXIgPSBidWY7XG4gICAgICBzcmMucGxheWJhY2tSYXRlLnZhbHVlID0gcmF0ZTtcbiAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHZvbHVtZTtcbiAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KHRoaXMuY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHNyYy5zdGFydCgwKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSB0cmFuc2llbnQgYXVkaW8gcGxheWJhY2sgZmFpbHVyZXNcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtLnBhdXNlKCk7XG4gICAgICB0aGlzLmJnbSA9IG51bGw7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgTGlmZXRpbWVTYXZlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ3ZhdWx0X29mX2ZhY3RvcnNfc2F2ZV92MSc7XG5jb25zdCBtZW1vcnlGYWxsYmFjayA9IG5ldyBNYXA8c3RyaW5nLCBzdHJpbmc+KCk7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IExpZmV0aW1lU2F2ZSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgYmVzdFNjb3JlOiAwLFxuICBiZXN0U3RyZWFrOiAwLFxuICB0b3RhbFVubG9ja2VkOiAwLFxuICByZWxpY0NvdW50czoge30sXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmZ1bmN0aW9uIHNhZmVMb2NhbEdldChrZXk6IHN0cmluZyk6IHVua25vd24ge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShrZXkpO1xuICAgIHJldHVybiByYXcgPyBKU09OLnBhcnNlKHJhdykgOiBudWxsO1xuICB9IGNhdGNoIHtcbiAgICBjb25zdCBtZW0gPSBtZW1vcnlGYWxsYmFjay5nZXQoa2V5KTtcbiAgICByZXR1cm4gbWVtID8gSlNPTi5wYXJzZShtZW0pIDogbnVsbDtcbiAgfVxufVxuXG5mdW5jdGlvbiBzYWZlTG9jYWxTZXQoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIGNvbnN0IGVuY29kZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKGtleSwgZW5jb2RlZCk7XG4gIH0gY2F0Y2gge1xuICAgIG1lbW9yeUZhbGxiYWNrLnNldChrZXksIGVuY29kZWQpO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzYW5pdGl6ZVNhdmUocmF3OiB1bmtub3duKTogTGlmZXRpbWVTYXZlIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUsIHJlbGljQ291bnRzOiB7fSB9O1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgY29uc3QgY291bnRzOiBSZWNvcmQ8c3RyaW5nLCBudW1iZXI+ID0ge307XG4gIGlmIChvYmoucmVsaWNDb3VudHMgJiYgdHlwZW9mIG9iai5yZWxpY0NvdW50cyA9PT0gJ29iamVjdCcpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhvYmoucmVsaWNDb3VudHMgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodHlwZW9mIHYgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZSh2KSAmJiB2ID49IDApIHtcbiAgICAgICAgY291bnRzW2tdID0gTWF0aC5mbG9vcih2KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGJlc3RTY29yZTogdHlwZW9mIG9iai5iZXN0U2NvcmUgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShvYmouYmVzdFNjb3JlKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3Iob2JqLmJlc3RTY29yZSkpIDogMCxcbiAgICBiZXN0U3RyZWFrOiB0eXBlb2Ygb2JqLmJlc3RTdHJlYWsgPT09ICdudW1iZXInICYmIE51bWJlci5pc0Zpbml0ZShvYmouYmVzdFN0cmVhaykgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKG9iai5iZXN0U3RyZWFrKSkgOiAwLFxuICAgIHRvdGFsVW5sb2NrZWQ6IHR5cGVvZiBvYmoudG90YWxVbmxvY2tlZCA9PT0gJ251bWJlcicgJiYgTnVtYmVyLmlzRmluaXRlKG9iai50b3RhbFVubG9ja2VkKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3Iob2JqLnRvdGFsVW5sb2NrZWQpKSA6IDAsXG4gICAgcmVsaWNDb3VudHM6IGNvdW50cyxcbiAgICBtdXRlZDogQm9vbGVhbihvYmoubXV0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZExpZmV0aW1lU2F2ZSgpOiBQcm9taXNlPExpZmV0aW1lU2F2ZT4ge1xuICBjb25zdCBwZiA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAocGYpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzdWx0ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgcGYuZ2V0PHVua25vd24+KFNUT1JBR0VfS0VZLCBudWxsKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIHJldHVybiBzYW5pdGl6ZVNhdmUocmVzdWx0KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSwgcmVsaWNDb3VudHM6IHt9IH07XG4gICAgfVxuICB9XG4gIHJldHVybiBzYW5pdGl6ZVNhdmUoc2FmZUxvY2FsR2V0KFNUT1JBR0VfS0VZKSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBzYXZlTGlmZXRpbWVTYXZlKGRhdGE6IExpZmV0aW1lU2F2ZSk6IHZvaWQge1xuICBjb25zdCBjbGVhbiA9IHNhbml0aXplU2F2ZShkYXRhKTtcbiAgY29uc3QgcGYgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHBmKSB7XG4gICAgcGYuc2V0KFNUT1JBR0VfS0VZLCBjbGVhbikuY2F0Y2goKCkgPT4ge30pO1xuICB9IGVsc2Uge1xuICAgIHNhZmVMb2NhbFNldChTVE9SQUdFX0tFWSwgY2xlYW4pO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKGdldFN0YXRlOiAoKSA9PiBMaWZldGltZVNhdmUpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3QgcGYgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHBmPy5vbkF1dG9TYXZlKSB7XG4gICAgcmV0dXJuIHBmLm9uQXV0b1NhdmUoKCkgPT4gKHsgW1NUT1JBR0VfS0VZXTogc2FuaXRpemVTYXZlKGdldFN0YXRlKCkpIH0pLCB7XG4gICAgICBpbnRlcnZhbE1zOiAxMjAwMCxcbiAgICB9KTtcbiAgfVxuICByZXR1cm4gKCkgPT4ge307XG59XG4iLCAiaW1wb3J0IHsgRXF1YXRpb25Gb3JtYXQsIFB1enpsZUNhc2UsIFJlbGljRGVmLCBWZWx2ZXRUaGVtZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgUkVMSUNTOiBSZWxpY0RlZltdID0gW1xuICB7XG4gICAgaWQ6ICdjcm93bicsXG4gICAgbmFtZTogJ1N1biBEaWFkZW0gQ3Jvd24nLFxuICAgIGVyYTogJ1NvbGFyIER5bmFzdHkgXHUyMDIyIDEzNDAgQkNFJyxcbiAgICB0ZXh0dXJlS2V5OiAncmVsaWNfY3Jvd24nLFxuICAgIGltYWdlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3JlbGljX2Nyb3duLnBuZycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2FzdHJvbGFiZScsXG4gICAgbmFtZTogJ0NlbGVzdGlhbCBBc3Ryb2xhYmUnLFxuICAgIGVyYTogJ0FzdHJvbm9tZXIgR3VpbGQgXHUyMDIyIDExODUgQ0UnLFxuICAgIHRleHR1cmVLZXk6ICdyZWxpY19hc3Ryb2xhYmUnLFxuICAgIGltYWdlUGF0aDogJ2Fzc2V0cy9zcHJpdGVzL3JlbGljX2FzdHJvbGFiZS5wbmcnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjaGFsaWNlJyxcbiAgICBuYW1lOiAnRW1lcmFsZCBSb3lhbCBDaGFsaWNlJyxcbiAgICBlcmE6ICdTb3ZlcmVpZ24gVmF1bHQgXHUyMDIyIDE0MjAgQ0UnLFxuICAgIHRleHR1cmVLZXk6ICdyZWxpY19jaGFsaWNlJyxcbiAgICBpbWFnZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9yZWxpY19jaGFsaWNlLnBuZycsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3NjYXJhYicsXG4gICAgbmFtZTogJ1dpbmdlZCBMYXBpcyBTY2FyYWInLFxuICAgIGVyYTogJ1NhcHBoaXJlIFRvbWIgXHUyMDIyIDE1MTAgQkNFJyxcbiAgICB0ZXh0dXJlS2V5OiAncmVsaWNfc2NhcmFiJyxcbiAgICBpbWFnZVBhdGg6ICdhc3NldHMvc3ByaXRlcy9yZWxpY19zY2FyYWIucG5nJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29tcGFzcycsXG4gICAgbmFtZTogXCJNYXJpbmVyJ3MgUG9ja2V0IENvbXBhc3NcIixcbiAgICBlcmE6ICdHcmVhdCBWb3lhZ2VzIFx1MjAyMiAxNjQ4IENFJyxcbiAgICB0ZXh0dXJlS2V5OiAncmVsaWNfY29tcGFzcycsXG4gICAgaW1hZ2VQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvcmVsaWNfY29tcGFzcy5wbmcnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdoYXJwJyxcbiAgICBuYW1lOiAnR2lsZGVkIFN3YW4gTHlyZScsXG4gICAgZXJhOiAnR3JhbmQgQ29uc2VydmF0b3J5IFx1MjAyMiA5MjAgQkNFJyxcbiAgICB0ZXh0dXJlS2V5OiAncmVsaWNfaGFycCcsXG4gICAgaW1hZ2VQYXRoOiAnYXNzZXRzL3Nwcml0ZXMvcmVsaWNfaGFycC5wbmcnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFZFTFZFVF9USEVNRVM6IFZlbHZldFRoZW1lW10gPSBbXG4gIHsgaWQ6ICdidXJndW5keScsIG5hbWU6ICdSb3lhbCBCdXJndW5keScsIHZlbHZldERhcms6IDB4NDUwZDFhLCB2ZWx2ZXRMaWdodDogMHg2ZjFhMmQsIHRyaW1UaW50OiAweGUyYjM1NCB9LFxuICB7IGlkOiAnZW1lcmFsZCcsIG5hbWU6ICdEZWVwIEVtZXJhbGQnLCB2ZWx2ZXREYXJrOiAweDBlMzMyNiwgdmVsdmV0TGlnaHQ6IDB4MWE1NjQwLCB0cmltVGludDogMHhkY2I0NWMgfSxcbiAgeyBpZDogJ25hdnknLCBuYW1lOiAnTWlkbmlnaHQgTmF2eScsIHZlbHZldERhcms6IDB4MTExZjNjLCB2ZWx2ZXRMaWdodDogMHgxZTM1NjIsIHRyaW1UaW50OiAweGU2YmU2OCB9LFxuICB7IGlkOiAncGx1bScsIG5hbWU6ICdJbXBlcmlhbCBQbHVtJywgdmVsdmV0RGFyazogMHgyZjEyM2IsIHZlbHZldExpZ2h0OiAweDRlMjA2MSwgdHJpbVRpbnQ6IDB4ZTdiZDYwIH0sXG5dO1xuXG5jb25zdCBNWVNURVJZX1ZFTFZFVDogVmVsdmV0VGhlbWUgPSB7XG4gIGlkOiAnbXlzdGVyeV9nb2xkJyxcbiAgbmFtZTogJ0dpbGRlZCBTYW5jdHVhcnknLFxuICB2ZWx2ZXREYXJrOiAweDNiMjYwOCxcbiAgdmVsdmV0TGlnaHQ6IDB4Njg0NTEyLFxuICB0cmltVGludDogMHhmZmUwN2QsXG59O1xuXG5jb25zdCBGT1JNQVRTOiBFcXVhdGlvbkZvcm1hdFtdID0gW1xuICAndW5rbm93bl9maXJzdCcsXG4gICd1bmtub3duX3NlY29uZCcsXG4gICd1bmtub3duX2Rpdmlzb3InLFxuICAndW5rbm93bl9xdW90aWVudCcsXG5dO1xuXG5mdW5jdGlvbiBwaWNrUmFuZG9tPFQ+KGFycjogcmVhZG9ubHkgVFtdKTogVCB7XG4gIHJldHVybiBhcnJbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogYXJyLmxlbmd0aCldO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0RXF1YXRpb24ocHV6emxlOiBQdXp6bGVDYXNlLCBzbG90VmFsdWU6IHN0cmluZyB8IG51bWJlciA9ICc/Jyk6IHN0cmluZyB7XG4gIGNvbnN0IHMgPSBzbG90VmFsdWUgPT09ICc/JyA/ICc/JyA6IGBbICR7c2xvdFZhbHVlfSBdYDtcbiAgY29uc3QgayA9IHB1enpsZS5rbm93bkZhY3RvcjtcbiAgY29uc3QgdCA9IHB1enpsZS50YXJnZXRUb3RhbDtcbiAgc3dpdGNoIChwdXp6bGUuZm9ybWF0KSB7XG4gICAgY2FzZSAndW5rbm93bl9maXJzdCc6XG4gICAgICByZXR1cm4gYCR7c30gXHUwMEQ3ICR7a30gPSAke3R9YDtcbiAgICBjYXNlICd1bmtub3duX3NlY29uZCc6XG4gICAgICByZXR1cm4gYCR7a30gXHUwMEQ3ICR7c30gPSAke3R9YDtcbiAgICBjYXNlICd1bmtub3duX2Rpdmlzb3InOlxuICAgICAgcmV0dXJuIGAke3R9IFx1MDBGNyAke3N9ID0gJHtrfWA7XG4gICAgY2FzZSAndW5rbm93bl9xdW90aWVudCc6XG4gICAgICByZXR1cm4gYCR7dH0gXHUwMEY3ICR7a30gPSAke3N9YDtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdGVQdXp6bGUoXG4gIGNhc2VOdW1iZXI6IG51bWJlcixcbiAgaXNNeXN0ZXJ5OiBib29sZWFuLFxuICBsYXN0UGFpcktleTogc3RyaW5nXG4pOiBQdXp6bGVDYXNlIHtcbiAgLy8gUHJvZ3Jlc3NpdmUgR3JhZGUgMyBmYWN0b3IgcG9vbHMgKGFsd2F5cyAxLi4xMilcbiAgbGV0IGFuc3dlclBvb2w6IG51bWJlcltdO1xuICBsZXQga25vd25Qb29sOiBudW1iZXJbXTtcblxuICBpZiAoaXNNeXN0ZXJ5KSB7XG4gICAgYW5zd2VyUG9vbCA9IFs2LCA3LCA4LCA5LCAxMSwgMTJdO1xuICAgIGtub3duUG9vbCA9IFs0LCA2LCA3LCA4LCA5LCAxMl07XG4gIH0gZWxzZSBpZiAoY2FzZU51bWJlciA8PSAyKSB7XG4gICAgYW5zd2VyUG9vbCA9IFsyLCAzLCA0LCA1LCA2XTtcbiAgICBrbm93blBvb2wgPSBbMiwgMywgNCwgNSwgNl07XG4gIH0gZWxzZSBpZiAoY2FzZU51bWJlciA8PSA1KSB7XG4gICAgYW5zd2VyUG9vbCA9IFszLCA0LCA1LCA2LCA3LCA4LCA5XTtcbiAgICBrbm93blBvb2wgPSBbMywgNCwgNSwgNiwgNywgOF07XG4gIH0gZWxzZSBpZiAoY2FzZU51bWJlciA8PSA5KSB7XG4gICAgYW5zd2VyUG9vbCA9IFszLCA0LCA1LCA2LCA3LCA4LCA5LCAxMCwgMTEsIDEyXTtcbiAgICBrbm93blBvb2wgPSBbMywgNCwgNSwgNiwgNywgOCwgOSwgMTBdO1xuICB9IGVsc2Uge1xuICAgIGFuc3dlclBvb2wgPSBbMiwgMywgNCwgNSwgNiwgNywgOCwgOSwgMTAsIDExLCAxMl07XG4gICAga25vd25Qb29sID0gWzMsIDQsIDUsIDYsIDcsIDgsIDksIDEwLCAxMSwgMTJdO1xuICB9XG5cbiAgbGV0IHVua25vd25BbnN3ZXIgPSA3O1xuICBsZXQga25vd25GYWN0b3IgPSA2O1xuICBmb3IgKGxldCBhdHRlbXB0ID0gMDsgYXR0ZW1wdCA8IDE1OyBhdHRlbXB0KyspIHtcbiAgICB1bmtub3duQW5zd2VyID0gcGlja1JhbmRvbShhbnN3ZXJQb29sKTtcbiAgICBrbm93bkZhY3RvciA9IHBpY2tSYW5kb20oa25vd25Qb29sKTtcbiAgICBjb25zdCBrZXkgPSBgJHt1bmtub3duQW5zd2VyfXgke2tub3duRmFjdG9yfWA7XG4gICAgaWYgKGtleSAhPT0gbGFzdFBhaXJLZXkpIGJyZWFrO1xuICB9XG5cbiAgLy8gRmlyc3QgY2FzZSBpcyBhbHdheXMgY2xlYW4gbXVsdGlwbGljYXRpb24gKD8gXHUwMEQ3IEIgPSBQKSB0byB0ZWFjaCB0aGUgYXJyYXkgaW1tZWRpYXRlbHlcbiAgbGV0IGZvcm1hdDogRXF1YXRpb25Gb3JtYXQ7XG4gIGlmIChjYXNlTnVtYmVyID09PSAxKSB7XG4gICAgZm9ybWF0ID0gJ3Vua25vd25fZmlyc3QnO1xuICB9IGVsc2UgaWYgKGNhc2VOdW1iZXIgPT09IDIpIHtcbiAgICBmb3JtYXQgPSAndW5rbm93bl9zZWNvbmQnO1xuICB9IGVsc2UgaWYgKGNhc2VOdW1iZXIgPT09IDMpIHtcbiAgICBmb3JtYXQgPSAndW5rbm93bl9kaXZpc29yJztcbiAgfSBlbHNlIHtcbiAgICBmb3JtYXQgPSBwaWNrUmFuZG9tKEZPUk1BVFMpO1xuICB9XG5cbiAgY29uc3QgcmVsaWMgPSBSRUxJQ1NbKGNhc2VOdW1iZXIgLSAxKSAlIFJFTElDUy5sZW5ndGhdO1xuICBjb25zdCB2ZWx2ZXQgPSBpc015c3RlcnlcbiAgICA/IE1ZU1RFUllfVkVMVkVUXG4gICAgOiBWRUxWRVRfVEhFTUVTWyhjYXNlTnVtYmVyIC0gMSkgJSBWRUxWRVRfVEhFTUVTLmxlbmd0aF07XG5cbiAgcmV0dXJuIHtcbiAgICBjYXNlTnVtYmVyLFxuICAgIGZvcm1hdCxcbiAgICB1bmtub3duQW5zd2VyLFxuICAgIGtub3duRmFjdG9yLFxuICAgIHRhcmdldFRvdGFsOiB1bmtub3duQW5zd2VyICoga25vd25GYWN0b3IsXG4gICAgcmVsaWMsXG4gICAgdmVsdmV0LFxuICAgIGlzTXlzdGVyeSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBWYXVsdEF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgZm9ybWF0RXF1YXRpb24sIGdlbmVyYXRlUHV6emxlLCBSRUxJQ1MgfSBmcm9tICcuLi9wdXp6bGVzJztcbmltcG9ydCB7IEdhbWVTdGF0ZVNuYXBzaG90LCBMaWZldGltZVNhdmUsIFB1enpsZUNhc2UsIFNjcmVlbk1vZGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVmF1bHRTY2VuZUNhbGxiYWNrcyB7XG4gIG9uUmVhZHk6ICgpID0+IHZvaWQ7XG4gIG9uT3BlbkdhbGxlcnk6ICgpID0+IHZvaWQ7XG4gIG9uV2luZ0NvbXBsZXRlOiAoc3RhdHM6IHsgc2NvcmU6IG51bWJlcjsgc3RyZWFrOiBudW1iZXI7IGNhc2VzU29sdmVkOiBudW1iZXI7IHVuaXF1ZVJlbGljczogbnVtYmVyIH0pID0+IHZvaWQ7XG4gIG9uU2F2ZUNoYW5nZWQ6IChzYXZlOiBMaWZldGltZVNhdmUpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBTdHVkQ2VsbCB7XG4gIHJvdzogbnVtYmVyO1xuICBjb2w6IG51bWJlcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG59XG5cbmV4cG9ydCBjbGFzcyBWYXVsdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBhdWRpbyE6IFZhdWx0QXVkaW87XG4gIHByaXZhdGUgc2F2ZSE6IExpZmV0aW1lU2F2ZTtcbiAgcHJpdmF0ZSBjYWxsYmFja3MhOiBWYXVsdFNjZW5lQ2FsbGJhY2tzO1xuXG4gIC8vIFJ1biBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbk1vZGU6IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGNhc2VOdW1iZXIgPSAxO1xuICBwcml2YXRlIGNhc2VzU29sdmVkID0gMDtcbiAgcHJpdmF0ZSBkaWFsVmFsdWUgPSAxO1xuICBwcml2YXRlIGRpc3BsYXllZFJvd3MgPSAxO1xuICBwcml2YXRlIHJvd0FuaW1UaW1lciA9IDA7XG4gIHByaXZhdGUgbG9ja291dFJlbWFpbmluZyA9IDA7XG4gIHByaXZhdGUgaXNBbmltYXRpbmdVbmxvY2sgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc015c3RlcnlUcmFuc2l0aW9uID0gZmFsc2U7XG4gIHByaXZhdGUgbGFzdFBhaXJLZXkgPSAnJztcbiAgcHJpdmF0ZSBjdXJyZW50UHV6emxlITogUHV6emxlQ2FzZTtcbiAgcHJpdmF0ZSBlbGFwc2VkVGltZSA9IDA7XG5cbiAgLy8gRGlhbCBkcmFnICYgZ2FtZXBhZCBzdGF0ZVxuICBwcml2YXRlIGlzRHJhZ2dpbmdEaWFsID0gZmFsc2U7XG4gIHByaXZhdGUgZGlhbENlbnRlclggPSAwO1xuICBwcml2YXRlIGRpYWxDZW50ZXJZID0gMDtcbiAgcHJpdmF0ZSBkaWFsUmFkaXVzID0gMTEwO1xuICBwcml2YXRlIGRpYWxDdXJyZW50QW5nbGUgPSAwO1xuICBwcml2YXRlIGRpYWxUYXJnZXRBbmdsZSA9IDA7XG4gIHByaXZhdGUgbGFzdERyYWdBbmdsZSA9IDA7XG4gIHByaXZhdGUgZHJhZ0FjY3VtQW5nbGUgPSAwO1xuICBwcml2YXRlIGdwQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIGdwU3VibWl0SGVsZCA9IGZhbHNlO1xuXG4gIC8vIERpc3BsYXkgb2JqZWN0cyBcdTIwMTQgQmFja2dyb3VuZCAmIEF0bW9zcGhlcmVcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJnVmlnbmV0dGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZHVzdE1vdGVzOiB7IHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlOyB2eDogbnVtYmVyOyB2eTogbnVtYmVyOyBwaGFzZTogbnVtYmVyIH1bXSA9IFtdO1xuXG4gIC8vIENvbnNlcnZhdG9yXG4gIHByaXZhdGUgY29uc2VydmF0b3IhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY29uc2VydmF0b3JCYXNlWCA9IDA7XG4gIHByaXZhdGUgY29uc2VydmF0b3JCYXNlWSA9IDA7XG4gIHByaXZhdGUgY29uc2VydmF0b3JSZWFjdFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBjb25zZXJ2YXRvclJlYWN0VHlwZTogJ25vbmUnIHwgJ2luc3BlY3QnIHwgJ2NlbGVicmF0ZScgfCAnc3RhcnRsZWQnID0gJ25vbmUnO1xuXG4gIC8vIERpc3BsYXkgQ2FzZSAmIEFycmF5XG4gIHByaXZhdGUgY2FzZUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY2FzZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjYXNlV2lkdGggPSA0NjA7XG4gIHByaXZhdGUgY2FzZUhlaWdodCA9IDQyMDtcbiAgcHJpdmF0ZSBhcnJheUFyZWFYID0gMDtcbiAgcHJpdmF0ZSBhcnJheUFyZWFZID0gMDtcbiAgcHJpdmF0ZSBhcnJheUFyZWFXID0gMDtcbiAgcHJpdmF0ZSBhcnJheUFyZWFIID0gMDtcbiAgcHJpdmF0ZSBlcXVhdGlvblRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGVxdWF0aW9uTWFpblRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBhcnJheUNvbHNIZWFkZXJUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYXJyYXlTdW1tYXJ5VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHdhcm5pbmdMYW1wR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHdhcm5pbmdGbGFzaEFscGhhID0gMDtcbiAgcHJpdmF0ZSBsb2Nrb3V0QmFubmVyQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbG9ja291dEJhbm5lclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBTdGVlbCBib2x0c1xuICBwcml2YXRlIGJvbHRzOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3NbXSA9IFtdO1xuICBwcml2YXRlIGJvbHRIb21lWDogbnVtYmVyW10gPSBbXTtcblxuICAvLyBWaXN1YWwgYXJyYXkgc3R1ZHMgJiBsYWJlbHNcbiAgcHJpdmF0ZSBhcnJheUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYXJyYXlTdHVkczogU3R1ZENlbGxbXSA9IFtdO1xuICBwcml2YXRlIHJvd0luZGV4TGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgc2tpcENvdW50TGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG5cbiAgLy8gUmVsaWMgcmV2ZWFsICYgbXlzdGVyeSBkb29yXG4gIHByaXZhdGUgcmVsaWNHbG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJlbGljU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJlbGljQ2FwdGlvblRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBteXN0ZXJ5T3ZlcmxheUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbXlzdGVyeURvb3JTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbXlzdGVyeUJhbm5lclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBteXN0ZXJ5U3ViVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIERpYWwgJiBDb250cm9sc1xuICBwcml2YXRlIGRpYWxDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGRpYWxCZXplbEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkaWFsR2VhclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBkaWFsUG9pbnRlckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkaWFsQ2VudGVyQmFkZ2VCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkaWFsQ2VudGVyTnVtVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGRpYWxOdW1iZXJCdXR0b25zOiB7IHZhbHVlOiBudW1iZXI7IGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjOyBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfVtdID0gW107XG4gIHByaXZhdGUgZGlhbEhpdFpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcblxuICBwcml2YXRlIG1pbnVzQnRuQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtaW51c0J0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBsdXNCdG5Db250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHBsdXNCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkaWFsVmFsdWVMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgdW5sb2NrQnRuQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB1bmxvY2tCdG5CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB1bmxvY2tCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdW5sb2NrQnRuSGl0ITogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG5cbiAgLy8gRmxvYXRpbmcgZmVlZGJhY2sgdG9hc3RcbiAgcHJpdmF0ZSBmZWVkYmFja1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBUb3AgSFVEXG4gIHByaXZhdGUgaHVkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBodWRCZ0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBodWRDYXNlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFN0cmVha1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRSZWxpY1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBnYWxsZXJ5QnRuQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBnYWxsZXJ5QnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ2FsbGVyeUJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbXV0ZUJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBCb3VuZCBsaXN0ZW5lcnMgZm9yIGNsZWFudXBcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIGtleWRvd25IYW5kbGVyPzogKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnVmF1bHRTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgY29uZmlndXJlKGF1ZGlvOiBWYXVsdEF1ZGlvLCBzYXZlOiBMaWZldGltZVNhdmUsIGNhbGxiYWNrczogVmF1bHRTY2VuZUNhbGxiYWNrcyk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLnNhdmUgPSBzYXZlO1xuICAgIHRoaXMuY2FsbGJhY2tzID0gY2FsbGJhY2tzO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5jYXNlTnVtYmVyID0gMTtcbiAgICB0aGlzLmNhc2VzU29sdmVkID0gMDtcbiAgICB0aGlzLmRpYWxWYWx1ZSA9IDE7XG4gICAgdGhpcy5kaXNwbGF5ZWRSb3dzID0gMTtcbiAgICB0aGlzLnJvd0FuaW1UaW1lciA9IDA7XG4gICAgdGhpcy5sb2Nrb3V0UmVtYWluaW5nID0gMDtcbiAgICB0aGlzLmlzQW5pbWF0aW5nVW5sb2NrID0gZmFsc2U7XG4gICAgdGhpcy5pc015c3RlcnlUcmFuc2l0aW9uID0gZmFsc2U7XG4gICAgdGhpcy5pc0RyYWdnaW5nRGlhbCA9IGZhbHNlO1xuICAgIHRoaXMud2FybmluZ0ZsYXNoQWxwaGEgPSAwO1xuICAgIHRoaXMuY29uc2VydmF0b3JSZWFjdFRpbWVyID0gMDtcbiAgICB0aGlzLmNvbnNlcnZhdG9yUmVhY3RUeXBlID0gJ25vbmUnO1xuICAgIHRoaXMubGFzdFBhaXJLZXkgPSAnJztcbiAgICB0aGlzLmR1c3RNb3RlcyA9IFtdO1xuICAgIHRoaXMuYXJyYXlTdHVkcyA9IFtdO1xuICAgIHRoaXMucm93SW5kZXhMYWJlbHMgPSBbXTtcbiAgICB0aGlzLnNraXBDb3VudExhYmVscyA9IFtdO1xuICAgIHRoaXMuZGlhbE51bWJlckJ1dHRvbnMgPSBbXTtcbiAgICB0aGlzLmJvbHRzID0gW107XG4gICAgdGhpcy5ib2x0SG9tZVggPSBbXTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgndmF1bHRfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3ZhdWx0X2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY29uc2VydmF0b3InLCAnYXNzZXRzL3Nwcml0ZXMvY29uc2VydmF0b3IucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdicmFzc19nZWFyJywgJ2Fzc2V0cy9zcHJpdGVzL2JyYXNzX2dlYXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdteXN0ZXJ5X2Rvb3InLCAnYXNzZXRzL3Nwcml0ZXMvbXlzdGVyeV9kb29yLnBuZycpO1xuICAgIGZvciAoY29uc3QgcmVsaWMgb2YgUkVMSUNTKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UocmVsaWMudGV4dHVyZUtleSwgcmVsaWMuaW1hZ2VQYXRoKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY3JlYXRlUHJvY2VkdXJhbFRleHR1cmVzKCk7XG4gICAgdGhpcy5idWlsZEJhY2tncm91bmQoKTtcbiAgICB0aGlzLmJ1aWxkQ29uc2VydmF0b3IoKTtcbiAgICB0aGlzLmJ1aWxkRGlzcGxheUNhc2UoKTtcbiAgICB0aGlzLmJ1aWxkRGlhbEFuZENvbnRyb2xzKCk7XG4gICAgdGhpcy5idWlsZE15c3RlcnlPdmVybGF5KCk7XG4gICAgdGhpcy5idWlsZEh1ZCgpO1xuICAgIHRoaXMuYmluZElucHV0cygpO1xuXG4gICAgdGhpcy5sb2FkTmV4dFB1enpsZShmYWxzZSk7XG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmtleWRvd25IYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9mZigna2V5ZG93bicsIHRoaXMua2V5ZG93bkhhbmRsZXIpO1xuICAgICAgICB0aGlzLmtleWRvd25IYW5kbGVyID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uUmVhZHkoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUHJvY2VkdXJhbFRleHR1cmVzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2dvbGRfc3R1ZCcpKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy50ZXh0dXJlcy5jcmVhdGVDYW52YXMoJ2dvbGRfc3R1ZCcsIDQ4LCA0OCk7XG4gICAgICBpZiAoYykge1xuICAgICAgICBjb25zdCBjdHggPSBjLmdldENvbnRleHQoKTtcbiAgICAgICAgY29uc3QgY3ggPSAyNDtcbiAgICAgICAgY29uc3QgY3kgPSAyNDtcbiAgICAgICAgLy8gU3VidGxlIDgtdG9vdGggbWluaSBnZWFyIHN0dWRcbiAgICAgICAgY3R4LnNhdmUoKTtcbiAgICAgICAgY3R4LnRyYW5zbGF0ZShjeCwgY3kpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gJyM4YTVhMTQnO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTY7IGkrKykge1xuICAgICAgICAgIGNvbnN0IHIgPSBpICUgMiA9PT0gMCA/IDIxIDogMTYuNTtcbiAgICAgICAgICBjb25zdCBhID0gKGkgKiBNYXRoLlBJKSAvIDg7XG4gICAgICAgICAgaWYgKGkgPT09IDApIGN0eC5tb3ZlVG8oTWF0aC5jb3MoYSkgKiByLCBNYXRoLnNpbihhKSAqIHIpO1xuICAgICAgICAgIGVsc2UgY3R4LmxpbmVUbyhNYXRoLmNvcyhhKSAqIHIsIE1hdGguc2luKGEpICogcik7XG4gICAgICAgIH1cbiAgICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoLTUsIC02LCAyLCAwLCAwLCAxNyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICcjZmZmN2NjJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNDUsICcjZjBiZTRkJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuODUsICcjYjY3OTFiJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICcjNmY0NDBjJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguYmVnaW5QYXRoKCk7XG4gICAgICAgIGN0eC5hcmMoMCwgMCwgMTUuNSwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgICBjdHguZmlsbCgpO1xuXG4gICAgICAgIGN0eC5zdHJva2VTdHlsZSA9ICcjZmZlYmIwJztcbiAgICAgICAgY3R4LmxpbmVXaWR0aCA9IDEuNTtcbiAgICAgICAgY3R4LmJlZ2luUGF0aCgpO1xuICAgICAgICBjdHguYXJjKDAsIDAsIDEwLjUsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LnN0cm9rZSgpO1xuXG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSAnIzQ3MmEwOCc7XG4gICAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgICAgY3R4LmFyYygwLCAwLCA0LjIsIDAsIE1hdGguUEkgKiAyKTtcbiAgICAgICAgY3R4LmZpbGwoKTtcbiAgICAgICAgY3R4LnJlc3RvcmUoKTtcbiAgICAgICAgYy5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnZHVzdF9tb3RlJykpIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnZHVzdF9tb3RlJywgMjQsIDI0KTtcbiAgICAgIGlmIChjKSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IGMuZ2V0Q29udGV4dCgpO1xuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDEyLCAxMiwgMCwgMTIsIDEyLCAxMik7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjMyLCAxNjAsIDAuOTUpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJ3JnYmEoMjM1LCAxNzUsIDcwLCAwLjQpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDIzNSwgMTc1LCA3MCwgMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCAyNCwgMjQpO1xuICAgICAgICBjLnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdyZWxpY19nbG93JykpIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygncmVsaWNfZ2xvdycsIDI1NiwgMjU2KTtcbiAgICAgIGlmIChjKSB7XG4gICAgICAgIGNvbnN0IGN0eCA9IGMuZ2V0Q29udGV4dCgpO1xuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDEyOCwgMTI4LCAxMCwgMTI4LCAxMjgsIDEyNik7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjQ0LCAxOTQsIDAuOTUpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuMzUsICdyZ2JhKDI0NCwgMTg5LCA3NCwgMC41NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC43LCAncmdiYSgyMTAsIDEzNiwgMzYsIDAuMTYpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDIxMCwgMTM2LCAzNiwgMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCAyNTYsIDI1Nik7XG4gICAgICAgIGMucmVmcmVzaCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRCYWNrZ3JvdW5kKCk6IHZvaWQge1xuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd2YXVsdF9iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5iZ1ZpZ25ldHRlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxKTtcblxuICAgIC8vIEZsb2F0aW5nIHdhcm0gZHVzdCBtb3Rlc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjA7IGkrKykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5pbWFnZShcbiAgICAgICAgUGhhc2VyLk1hdGguQmV0d2Vlbig0MCwgMTI0MCksXG4gICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oNjAsIDY4MCksXG4gICAgICAgICdkdXN0X21vdGUnXG4gICAgICApO1xuICAgICAgc3Auc2V0RGVwdGgoMik7XG4gICAgICBzcC5zZXRTY2FsZShQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4zNSwgMC45KSk7XG4gICAgICBzcC5zZXRBbHBoYShQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4xOCwgMC41NSkpO1xuICAgICAgdGhpcy5kdXN0TW90ZXMucHVzaCh7XG4gICAgICAgIHNwcml0ZTogc3AsXG4gICAgICAgIHZ4OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTgsIDgpLFxuICAgICAgICB2eTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0xMiwgLTMpLFxuICAgICAgICBwaGFzZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAsIE1hdGguUEkgKiAyKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRDb25zZXJ2YXRvcigpOiB2b2lkIHtcbiAgICB0aGlzLmNvbnNlcnZhdG9yID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NvbnNlcnZhdG9yJykuc2V0T3JpZ2luKDAuNSwgMS4wKS5zZXREZXB0aCg2KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGREaXNwbGF5Q2FzZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNhc2VDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMuY2FzZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy53YXJuaW5nTGFtcEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLmVxdWF0aW9uVGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdBTkNJRU5UIE5VTUJFUi1MT0NLJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2U2YzI3OCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmVxdWF0aW9uTWFpblRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJz8gXHUwMEQ3IDcgPSA1NicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmY0ZDQnLFxuICAgICAgICBzdHJva2U6ICcjMjQxMjA4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5hcnJheUNvbHNIZWFkZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjJkOWEwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuYXJyYXlDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG5cbiAgICB0aGlzLmFycmF5U3VtbWFyeVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmYWU2YjgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgLy8gNCBzdGVlbCBsb2NrIGJvbHRzICgyIGxlZnQsIDIgcmlnaHQpXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgIGNvbnN0IGJvbHQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgdGhpcy5ib2x0cy5wdXNoKGJvbHQpO1xuICAgICAgdGhpcy5ib2x0SG9tZVgucHVzaCgwKTtcbiAgICB9XG5cbiAgICAvLyBSZWxpYyByZXZlYWwgaW5zaWRlIGNhc2VcbiAgICB0aGlzLnJlbGljR2xvdyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdyZWxpY19nbG93Jykuc2V0VmlzaWJsZShmYWxzZSkuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5yZWxpY1Nwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIFJFTElDU1swXS50ZXh0dXJlS2V5KS5zZXRWaXNpYmxlKGZhbHNlKS5zZXRBbHBoYSgwKTtcbiAgICB0aGlzLnJlbGljQ2FwdGlvblRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmYyYzQnLFxuICAgICAgICBzdHJva2U6ICcjMjIxMDA2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBMb2Nrb3V0IGNvdW50ZG93biBiYW5uZXJcbiAgICB0aGlzLmxvY2tvdXRCYW5uZXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5sb2Nrb3V0QmFubmVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTVlNScsXG4gICAgICAgIHN0cm9rZTogJyMzYzA4MDgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIHRoaXMuY2FzZUNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5jYXNlR2Z4LFxuICAgICAgLi4udGhpcy5ib2x0cyxcbiAgICAgIHRoaXMud2FybmluZ0xhbXBHZngsXG4gICAgICB0aGlzLmVxdWF0aW9uVGl0bGVUZXh0LFxuICAgICAgdGhpcy5lcXVhdGlvbk1haW5UZXh0LFxuICAgICAgdGhpcy5hcnJheUNvbHNIZWFkZXJUZXh0LFxuICAgICAgdGhpcy5hcnJheUNvbnRhaW5lcixcbiAgICAgIHRoaXMuYXJyYXlTdW1tYXJ5VGV4dCxcbiAgICAgIHRoaXMucmVsaWNHbG93LFxuICAgICAgdGhpcy5yZWxpY1Nwcml0ZSxcbiAgICAgIHRoaXMucmVsaWNDYXB0aW9uVGV4dCxcbiAgICAgIHRoaXMubG9ja291dEJhbm5lckJnLFxuICAgICAgdGhpcy5sb2Nrb3V0QmFubmVyVGV4dCxcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGREaWFsQW5kQ29udHJvbHMoKTogdm9pZCB7XG4gICAgdGhpcy5kaWFsQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLmRpYWxCZXplbEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAvLyBCcmFzcyBnZWFyIHNwcml0ZSBcdTIwMTQgdHJ1ZSBnZW9tZXRyaWMgY2VudGVyIGlzICgwLjUsIDAuNjQyNikgaW5zaWRlIDUxMng1MTIgY2FudmFzXG4gICAgdGhpcy5kaWFsR2VhclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdicmFzc19nZWFyJykuc2V0T3JpZ2luKDAuNSwgMC42NDI2KTtcblxuICAgIHRoaXMuZGlhbFBvaW50ZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZGlhbENlbnRlckJhZGdlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZGlhbENlbnRlck51bVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzM0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmNGNmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzJiMTYwOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIC8vIEludGVyYWN0aXZlIGRyYWcgem9uZSBvdmVyIGRpYWxcbiAgICB0aGlzLmRpYWxIaXRab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCAyMjAsIDIyMCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuZGlhbEhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgaWYgKCF0aGlzLmNhbkludGVyYWN0KCkpIHJldHVybjtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZ0RpYWwgPSB0cnVlO1xuICAgICAgdGhpcy5sYXN0RHJhZ0FuZ2xlID0gTWF0aC5hdGFuMihwb2ludGVyLnkgLSB0aGlzLmRpYWxDZW50ZXJZLCBwb2ludGVyLnggLSB0aGlzLmRpYWxDZW50ZXJYKTtcbiAgICAgIHRoaXMuZHJhZ0FjY3VtQW5nbGUgPSAwO1xuICAgIH0pO1xuXG4gICAgdGhpcy5kaWFsQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLmRpYWxCZXplbEdmeCxcbiAgICAgIHRoaXMuZGlhbEdlYXJTcHJpdGUsXG4gICAgICB0aGlzLmRpYWxIaXRab25lLFxuICAgICAgdGhpcy5kaWFsQ2VudGVyQmFkZ2VCZyxcbiAgICAgIHRoaXMuZGlhbENlbnRlck51bVRleHQsXG4gICAgICB0aGlzLmRpYWxQb2ludGVyR2Z4LFxuICAgIF0pO1xuXG4gICAgLy8gMTIgY2xpY2thYmxlIG51bWJlciBtZWRhbGxpb25zIGFyb3VuZCB0aGUgZGlhbFxuICAgIGZvciAobGV0IHYgPSAxOyB2IDw9IDEyOyB2KyspIHtcbiAgICAgIGNvbnN0IGJnID0gdGhpcy5hZGRcbiAgICAgICAgLmNpcmNsZSgwLCAwLCAxNywgMHgyYzE3MGQsIDEpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweGQ4YTY0OSlcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgU3RyaW5nKHYpLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmOGU2YmQnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgICAgYmcub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgICBpZiAoIXRoaXMuY2FuSW50ZXJhY3QoKSkgcmV0dXJuO1xuICAgICAgICB0aGlzLnNldERpYWxWYWx1ZSh2LCB0cnVlKTtcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLmRpYWxOdW1iZXJCdXR0b25zLnB1c2goeyB2YWx1ZTogdiwgYmcsIGxhYmVsIH0pO1xuICAgICAgdGhpcy5kaWFsQ29udGFpbmVyLmFkZChbYmcsIGxhYmVsXSk7XG4gICAgfVxuXG4gICAgLy8gU3RlcHBlciBbLV0gWytdIGJ1dHRvbnMgJiByZWFkb3V0XG4gICAgdGhpcy5taW51c0J0bkNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLm1pbnVzQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IG1pbnVzVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xLCAnXHUyMjEyJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzJhMTYwOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgY29uc3QgbWludXNIaXQgPSB0aGlzLmFkZC56b25lKDAsIDAsIDUwLCA0Nikuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIG1pbnVzSGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICBpZiAoIXRoaXMuY2FuSW50ZXJhY3QoKSkgcmV0dXJuO1xuICAgICAgdGhpcy5zdGVwRGlhbCgtMSk7XG4gICAgfSk7XG4gICAgdGhpcy5taW51c0J0bkNvbnRhaW5lci5hZGQoW3RoaXMubWludXNCdG5CZywgbWludXNUeHQsIG1pbnVzSGl0XSk7XG5cbiAgICB0aGlzLnBsdXNCdG5Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5wbHVzQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IHBsdXNUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTEsICcrJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzJhMTYwOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgY29uc3QgcGx1c0hpdCA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgNTAsIDQ2KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgcGx1c0hpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgaWYgKCF0aGlzLmNhbkludGVyYWN0KCkpIHJldHVybjtcbiAgICAgIHRoaXMuc3RlcERpYWwoMSk7XG4gICAgfSk7XG4gICAgdGhpcy5wbHVzQnRuQ29udGFpbmVyLmFkZChbdGhpcy5wbHVzQnRuQmcsIHBsdXNUeHQsIHBsdXNIaXRdKTtcblxuICAgIHRoaXMuZGlhbFZhbHVlTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0RJQUw6IDEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjVkZmFlJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIC8vIEJpZyB0YWN0aWxlIFVOTE9DSyBidXR0b25cbiAgICB0aGlzLnVubG9ja0J0bkNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLnVubG9ja0J0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnVubG9ja0J0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1RVUk4gS0VZIFx1MjAyMiBVTkxPQ0snLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMjQxMzA3JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLnVubG9ja0J0bkhpdCA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMjIwLCA1Mikuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMudW5sb2NrQnRuSGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgICBpZiAoIXRoaXMuY2FuSW50ZXJhY3QoKSkgcmV0dXJuO1xuICAgICAgdGhpcy5zdWJtaXRHdWVzcygpO1xuICAgIH0pO1xuICAgIHRoaXMudW5sb2NrQnRuQ29udGFpbmVyLmFkZChbdGhpcy51bmxvY2tCdG5CZywgdGhpcy51bmxvY2tCdG5UZXh0LCB0aGlzLnVubG9ja0J0bkhpdF0pO1xuXG4gICAgdGhpcy5kaWFsQ29udGFpbmVyLmFkZChbXG4gICAgICB0aGlzLm1pbnVzQnRuQ29udGFpbmVyLFxuICAgICAgdGhpcy5wbHVzQnRuQ29udGFpbmVyLFxuICAgICAgdGhpcy5kaWFsVmFsdWVMYWJlbCxcbiAgICAgIHRoaXMudW5sb2NrQnRuQ29udGFpbmVyLFxuICAgIF0pO1xuXG4gICAgdGhpcy5mZWVkYmFja1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmU4OWMnLFxuICAgICAgICBzdHJva2U6ICcjMjQxMTA2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMzApXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkTXlzdGVyeU92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5teXN0ZXJ5T3ZlcmxheUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyNSkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgY29uc3QgZGltID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDQwMDAsIDQwMDAsIDB4MGIwNjA0LCAwLjcyKTtcbiAgICB0aGlzLm15c3RlcnlEb29yU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ215c3RlcnlfZG9vcicpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5teXN0ZXJ5QmFubmVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnSElEREVOIE1ZU1RFUlkgRE9PUiBSRVZFQUxFRCEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZlNjk5JyxcbiAgICAgICAgc3Ryb2tlOiAnIzJiMTUwNicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLm15c3RlcnlTdWJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcyXHUwMEQ3IEJvbnVzIFNjb3JlICYgUmFyZSBWYXVsdCBSZWxpYyBJbnNpZGUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgICBjb2xvcjogJyNmMmQ5YTgnLFxuICAgICAgICBzdHJva2U6ICcjMjIxMDA2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5teXN0ZXJ5T3ZlcmxheUNvbnRhaW5lci5hZGQoW1xuICAgICAgZGltLFxuICAgICAgdGhpcy5teXN0ZXJ5RG9vclNwcml0ZSxcbiAgICAgIHRoaXMubXlzdGVyeUJhbm5lclRleHQsXG4gICAgICB0aGlzLm15c3RlcnlTdWJUZXh0LFxuICAgIF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy5odWRCZ0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICBjb25zdCBzdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyNmOGU2YmQnLFxuICAgICAgc3Ryb2tlOiAnIzFkMGYwOCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDIsXG4gICAgfTtcblxuICAgIHRoaXMuaHVkQ2FzZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdDQVNFIDEgLyAxMicsIHN0eWxlKS5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1NDT1JFIDAnLCBzdHlsZSkuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5odWRTdHJlYWtUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTVFJFQUsgMCcsIHsgLi4uc3R5bGUsIGNvbG9yOiAnI2ZmZDk3OCcgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLmh1ZFJlbGljVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnUkVMSUNTIDAvNicsIHsgLi4uc3R5bGUsIGNvbG9yOiAnI2E4ZjBjNicgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIC8vIEdhbGxlcnkgQnV0dG9uXG4gICAgdGhpcy5nYWxsZXJ5QnRuQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuZ2FsbGVyeUJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmdhbGxlcnlCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdHQUxMRVJZJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzI2MTQwOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgY29uc3QgZ2FsSGl0ID0gdGhpcy5hZGQuem9uZSgwLCAwLCA5NiwgMzYpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBnYWxIaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICAgIHRoaXMuY2FsbGJhY2tzPy5vbk9wZW5HYWxsZXJ5KCk7XG4gICAgfSk7XG4gICAgdGhpcy5nYWxsZXJ5QnRuQ29udGFpbmVyLmFkZChbdGhpcy5nYWxsZXJ5QnRuQmcsIHRoaXMuZ2FsbGVyeUJ0blRleHQsIGdhbEhpdF0pO1xuXG4gICAgLy8gTXV0ZSBCdXR0b25cbiAgICB0aGlzLm11dGVCdG5Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5tdXRlQnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMubXV0ZUJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgdGhpcy5hdWRpby5pc011dGVkKCkgPyAnTVVURUQnIDogJ1NPVU5EJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y2ZTRiYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgY29uc3QgbXV0ZUhpdCA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgNzYsIDM2KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgbXV0ZUhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMuc2F2ZS5tdXRlZCA9IG11dGVkO1xuICAgICAgdGhpcy5jYWxsYmFja3M/Lm9uU2F2ZUNoYW5nZWQodGhpcy5zYXZlKTtcbiAgICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dChtdXRlZCA/ICdNVVRFRCcgOiAnU09VTkQnKTtcbiAgICB9KTtcbiAgICB0aGlzLm11dGVCdG5Db250YWluZXIuYWRkKFt0aGlzLm11dGVCdG5CZywgdGhpcy5tdXRlQnRuVGV4dCwgbXV0ZUhpdF0pO1xuXG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMuaHVkQmdHZngsXG4gICAgICB0aGlzLmh1ZENhc2VUZXh0LFxuICAgICAgdGhpcy5odWRTY29yZVRleHQsXG4gICAgICB0aGlzLmh1ZFN0cmVha1RleHQsXG4gICAgICB0aGlzLmh1ZFJlbGljVGV4dCxcbiAgICAgIHRoaXMuZ2FsbGVyeUJ0bkNvbnRhaW5lcixcbiAgICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lcixcbiAgICBdKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRJbnB1dHMoKTogdm9pZCB7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5pc0RyYWdnaW5nRGlhbCB8fCAhcG9pbnRlci5pc0Rvd24gfHwgIXRoaXMuY2FuSW50ZXJhY3QoKSkgcmV0dXJuO1xuICAgICAgY29uc3QgYW5nbGUgPSBNYXRoLmF0YW4yKHBvaW50ZXIueSAtIHRoaXMuZGlhbENlbnRlclksIHBvaW50ZXIueCAtIHRoaXMuZGlhbENlbnRlclgpO1xuICAgICAgbGV0IGRlbHRhID0gYW5nbGUgLSB0aGlzLmxhc3REcmFnQW5nbGU7XG4gICAgICB3aGlsZSAoZGVsdGEgPiBNYXRoLlBJKSBkZWx0YSAtPSBNYXRoLlBJICogMjtcbiAgICAgIHdoaWxlIChkZWx0YSA8IC1NYXRoLlBJKSBkZWx0YSArPSBNYXRoLlBJICogMjtcbiAgICAgIHRoaXMubGFzdERyYWdBbmdsZSA9IGFuZ2xlO1xuICAgICAgdGhpcy5kcmFnQWNjdW1BbmdsZSArPSBkZWx0YTtcblxuICAgICAgY29uc3Qgc3RlcFJhZCA9IChNYXRoLlBJICogMikgLyAxMjtcbiAgICAgIHdoaWxlICh0aGlzLmRyYWdBY2N1bUFuZ2xlID49IHN0ZXBSYWQpIHtcbiAgICAgICAgdGhpcy5kcmFnQWNjdW1BbmdsZSAtPSBzdGVwUmFkO1xuICAgICAgICB0aGlzLnN0ZXBEaWFsKDEpO1xuICAgICAgfVxuICAgICAgd2hpbGUgKHRoaXMuZHJhZ0FjY3VtQW5nbGUgPD0gLXN0ZXBSYWQpIHtcbiAgICAgICAgdGhpcy5kcmFnQWNjdW1BbmdsZSArPSBzdGVwUmFkO1xuICAgICAgICB0aGlzLnN0ZXBEaWFsKC0xKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZ0RpYWwgPSBmYWxzZTtcbiAgICB9KTtcblxuICAgIHRoaXMua2V5ZG93bkhhbmRsZXIgPSAoZXY6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgaWYgKCF0aGlzLmNhbkludGVyYWN0KCkpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG5cbiAgICAgIGlmIChldi5rZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBldi5rZXkgPT09ICdBcnJvd1VwJyB8fCBldi5rZXkgPT09ICdkJyB8fCBldi5rZXkgPT09ICdEJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN0ZXBEaWFsKDEpO1xuICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICdBcnJvd0xlZnQnIHx8IGV2LmtleSA9PT0gJ0Fycm93RG93bicgfHwgZXYua2V5ID09PSAnYScgfHwgZXYua2V5ID09PSAnQScpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGVwRGlhbCgtMSk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnN1Ym1pdEd1ZXNzKCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA+PSAnMScgJiYgZXYua2V5IDw9ICc5Jykge1xuICAgICAgICB0aGlzLnNldERpYWxWYWx1ZShOdW1iZXIoZXYua2V5KSwgdHJ1ZSk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJzAnKSB7XG4gICAgICAgIHRoaXMuc2V0RGlhbFZhbHVlKDEwLCB0cnVlKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYua2V5ID09PSAnLScpIHtcbiAgICAgICAgdGhpcy5zZXREaWFsVmFsdWUoMTEsIHRydWUpO1xuICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICc9Jykge1xuICAgICAgICB0aGlzLnNldERpYWxWYWx1ZSgxMiwgdHJ1ZSk7XG4gICAgICB9XG4gICAgfTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bicsIHRoaXMua2V5ZG93bkhhbmRsZXIpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0TmV3UnVuKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5zY3JlZW5Nb2RlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmNhc2VOdW1iZXIgPSAxO1xuICAgIHRoaXMuY2FzZXNTb2x2ZWQgPSAwO1xuICAgIHRoaXMubG9ja291dFJlbWFpbmluZyA9IDA7XG4gICAgdGhpcy5pc0FuaW1hdGluZ1VubG9jayA9IGZhbHNlO1xuICAgIHRoaXMuaXNNeXN0ZXJ5VHJhbnNpdGlvbiA9IGZhbHNlO1xuICAgIHRoaXMubGFzdFBhaXJLZXkgPSAnJztcbiAgICB0aGlzLmxvYWROZXh0UHV6emxlKGZhbHNlKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICB9XG5cbiAgcHVibGljIGNvbnRpbnVlRXhwZWRpdGlvbigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuc2NyZWVuTW9kZSA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmNhc2VOdW1iZXIgKz0gMTtcbiAgICB0aGlzLmxvYWROZXh0UHV6emxlKGZhbHNlKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0UGxheWluZ0Zyb21UaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIHRoaXMuc2NyZWVuTW9kZSA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjYW5JbnRlcmFjdCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gKFxuICAgICAgdGhpcy5zY3JlZW5Nb2RlID09PSAncGxheWluZycgJiZcbiAgICAgIHRoaXMubG9ja291dFJlbWFpbmluZyA8PSAwICYmXG4gICAgICAhdGhpcy5pc0FuaW1hdGluZ1VubG9jayAmJlxuICAgICAgIXRoaXMuaXNNeXN0ZXJ5VHJhbnNpdGlvblxuICAgICk7XG4gIH1cblxuICBwdWJsaWMgZ2V0TXVsdGlwbGllcigpOiBudW1iZXIge1xuICAgIHJldHVybiBNYXRoLm1pbig1LCAxICsgTWF0aC5mbG9vcih0aGlzLnN0cmVhayAvIDIpKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZE5leHRQdXp6bGUoaXNNeXN0ZXJ5OiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50UHV6emxlID0gZ2VuZXJhdGVQdXp6bGUodGhpcy5jYXNlTnVtYmVyLCBpc015c3RlcnksIHRoaXMubGFzdFBhaXJLZXkpO1xuICAgIHRoaXMubGFzdFBhaXJLZXkgPSBgJHt0aGlzLmN1cnJlbnRQdXp6bGUudW5rbm93bkFuc3dlcn14JHt0aGlzLmN1cnJlbnRQdXp6bGUua25vd25GYWN0b3J9YDtcblxuICAgIC8vIFN0YXJ0IGRpYWwgYXQgYSBuZXV0cmFsIHZhbHVlIGRpZmZlcmVudCBmcm9tIHRoZSBhbnN3ZXIgc28gdGhlIHBsYXllciBhY3RpdmVseSBzcGluc1xuICAgIGNvbnN0IHN0YXJ0RGlhbCA9IHRoaXMuY3VycmVudFB1enpsZS51bmtub3duQW5zd2VyID09PSAyID8gMyA6IDI7XG4gICAgdGhpcy5kaWFsVmFsdWUgPSBzdGFydERpYWw7XG4gICAgdGhpcy5kaXNwbGF5ZWRSb3dzID0gc3RhcnREaWFsO1xuICAgIHRoaXMuZGlhbFRhcmdldEFuZ2xlID0gLSgodGhpcy5kaWFsVmFsdWUgLSAxKSAqICgoTWF0aC5QSSAqIDIpIC8gMTIpKTtcbiAgICB0aGlzLmRpYWxDdXJyZW50QW5nbGUgPSB0aGlzLmRpYWxUYXJnZXRBbmdsZTtcbiAgICB0aGlzLmxvY2tvdXRSZW1haW5pbmcgPSAwO1xuICAgIHRoaXMuaXNBbmltYXRpbmdVbmxvY2sgPSBmYWxzZTtcblxuICAgIHRoaXMucmVsaWNHbG93LnNldFZpc2libGUoZmFsc2UpLnNldEFscGhhKDApO1xuICAgIHRoaXMucmVsaWNTcHJpdGUuc2V0VmlzaWJsZShmYWxzZSkuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5yZWxpY0NhcHRpb25UZXh0LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMubG9ja291dEJhbm5lckJnLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMubG9ja291dEJhbm5lclRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBSZXNldCBzdGVlbCBib2x0cyB0byBsb2NrZWQgcG9zaXRpb25cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuYm9sdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHRoaXMuYm9sdHNbaV0ueCA9IHRoaXMuYm9sdEhvbWVYW2ldO1xuICAgIH1cblxuICAgIHRoaXMucmVkcmF3Q2FzZUZyYW1lKCk7XG4gICAgdGhpcy5yZWJ1aWxkVmlzdWFsQXJyYXkoKTtcbiAgICB0aGlzLnJlZnJlc2hEaWFsVmlzdWFscygpO1xuICAgIHRoaXMucmVmcmVzaEVxdWF0aW9uQW5kU3VtbWFyeSgpO1xuICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcERpYWwoZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGxldCBuZXh0ID0gdGhpcy5kaWFsVmFsdWUgKyBkZWx0YTtcbiAgICBpZiAobmV4dCA+IDEyKSBuZXh0ID0gMTtcbiAgICBpZiAobmV4dCA8IDEpIG5leHQgPSAxMjtcbiAgICB0aGlzLnNldERpYWxWYWx1ZShuZXh0LCB0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXREaWFsVmFsdWUodmFsdWU6IG51bWJlciwgd2l0aEF1ZGlvOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZCA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgucm91bmQodmFsdWUpLCAxLCAxMik7XG4gICAgaWYgKGNsYW1wZWQgPT09IHRoaXMuZGlhbFZhbHVlKSByZXR1cm47XG4gICAgdGhpcy5kaWFsVmFsdWUgPSBjbGFtcGVkO1xuICAgIHRoaXMuZGlhbFRhcmdldEFuZ2xlID0gLSgodGhpcy5kaWFsVmFsdWUgLSAxKSAqICgoTWF0aC5QSSAqIDIpIC8gMTIpKTtcblxuICAgIGlmICh3aXRoQXVkaW8pIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgncmF0Y2hldCcsIDAuOTQgKyB0aGlzLmRpYWxWYWx1ZSAqIDAuMDE0LCAwLjU1KTtcbiAgICB9XG5cbiAgICB0aGlzLmNvbnNlcnZhdG9yUmVhY3RUeXBlID0gJ2luc3BlY3QnO1xuICAgIHRoaXMuY29uc2VydmF0b3JSZWFjdFRpbWVyID0gMC4zNTtcblxuICAgIC8vIElmIGRlY3JlYXNpbmcsIHNocmluayBpbW1lZGlhdGVseTsgaWYgaW5jcmVhc2luZywgZXhwYW5kIHJvdyBieSByb3cgc21vb3RobHlcbiAgICBpZiAodGhpcy5kaXNwbGF5ZWRSb3dzID4gdGhpcy5kaWFsVmFsdWUpIHtcbiAgICAgIHRoaXMuZGlzcGxheWVkUm93cyA9IHRoaXMuZGlhbFZhbHVlO1xuICAgICAgdGhpcy5yZWJ1aWxkVmlzdWFsQXJyYXkoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuZGlzcGxheWVkUm93cyA9PT0gdGhpcy5kaWFsVmFsdWUgLSAxKSB7XG4gICAgICB0aGlzLmRpc3BsYXllZFJvd3MgPSB0aGlzLmRpYWxWYWx1ZTtcbiAgICAgIHRoaXMucmVidWlsZFZpc3VhbEFycmF5KHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnJvd0FuaW1UaW1lciA9IDAuMDE7XG4gICAgfVxuXG4gICAgdGhpcy5yZWZyZXNoRGlhbFZpc3VhbHMoKTtcbiAgICB0aGlzLnJlZnJlc2hFcXVhdGlvbkFuZFN1bW1hcnkoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdWJtaXRHdWVzcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY2FuSW50ZXJhY3QoKSkgcmV0dXJuO1xuXG4gICAgLy8gRW5zdXJlIGZ1bGwgYXJyYXkgaXMgdmlzaWJsZSBmb3IgdGhlIHN1Ym1pdHRlZCB2YWx1ZVxuICAgIGlmICh0aGlzLmRpc3BsYXllZFJvd3MgIT09IHRoaXMuZGlhbFZhbHVlKSB7XG4gICAgICB0aGlzLmRpc3BsYXllZFJvd3MgPSB0aGlzLmRpYWxWYWx1ZTtcbiAgICAgIHRoaXMucmVidWlsZFZpc3VhbEFycmF5KCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuZGlhbFZhbHVlID09PSB0aGlzLmN1cnJlbnRQdXp6bGUudW5rbm93bkFuc3dlcikge1xuICAgICAgdGhpcy5oYW5kbGVDb3JyZWN0VW5sb2NrKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaGFuZGxlV3JvbmdHdWVzcygpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ29ycmVjdFVubG9jaygpOiB2b2lkIHtcbiAgICB0aGlzLmlzQW5pbWF0aW5nVW5sb2NrID0gdHJ1ZTtcbiAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgIHRoaXMuY2FzZXNTb2x2ZWQgKz0gMTtcblxuICAgIGNvbnN0IG11bHQgPSB0aGlzLmdldE11bHRpcGxpZXIoKTtcbiAgICBjb25zdCBiYXNlUG9pbnRzID0gdGhpcy5jdXJyZW50UHV6emxlLmlzTXlzdGVyeSA/IDI1MCA6IDEwMDtcbiAgICBjb25zdCBlYXJuZWQgPSBiYXNlUG9pbnRzICogbXVsdDtcbiAgICB0aGlzLnNjb3JlICs9IGVhcm5lZDtcblxuICAgIC8vIFVwZGF0ZSBsaWZldGltZSBzYXZlXG4gICAgdGhpcy5zYXZlLmJlc3RTY29yZSA9IE1hdGgubWF4KHRoaXMuc2F2ZS5iZXN0U2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuc2F2ZS5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5zYXZlLmJlc3RTdHJlYWssIHRoaXMuc3RyZWFrKTtcbiAgICB0aGlzLnNhdmUudG90YWxVbmxvY2tlZCArPSAxO1xuICAgIGNvbnN0IHJJZCA9IHRoaXMuY3VycmVudFB1enpsZS5yZWxpYy5pZDtcbiAgICB0aGlzLnNhdmUucmVsaWNDb3VudHNbcklkXSA9ICh0aGlzLnNhdmUucmVsaWNDb3VudHNbcklkXSB8fCAwKSArIDE7XG4gICAgdGhpcy5jYWxsYmFja3M/Lm9uU2F2ZUNoYW5nZWQodGhpcy5zYXZlKTtcblxuICAgIHRoaXMuYXVkaW8ucGxheSgndW5sb2NrJywgMS4wLCAwLjg1KTtcbiAgICB0aGlzLmNvbnNlcnZhdG9yUmVhY3RUeXBlID0gJ2NlbGVicmF0ZSc7XG4gICAgdGhpcy5jb25zZXJ2YXRvclJlYWN0VGltZXIgPSAxLjI7XG5cbiAgICAvLyBSZXRyYWN0IHN0ZWVsIGJvbHRzIG91dHdhcmQgd2l0aCBtZXRhbGxpYyBzcGFya3NcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuYm9sdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGlzTGVmdCA9IGkgPCAyO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5ib2x0c1tpXSxcbiAgICAgICAgeDogdGhpcy5ib2x0SG9tZVhbaV0gKyAoaXNMZWZ0ID8gLTM0IDogMzQpLFxuICAgICAgICBkdXJhdGlvbjogMjYwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlSW4nLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gU2hvdyBmbG9hdGluZyBzY29yZSBidXJzdFxuICAgIHRoaXMuc2hvd0ZlZWRiYWNrKFxuICAgICAgdGhpcy5jdXJyZW50UHV6emxlLmlzTXlzdGVyeSA/IGBNWVNURVJZIFVOTE9DS0VEISArJHtlYXJuZWR9YCA6IGBVTkxPQ0tFRCEgKyR7ZWFybmVkfSAoXHUwMEQ3JHttdWx0fSlgLFxuICAgICAgJyNmZmU4OGEnXG4gICAgKTtcblxuICAgIC8vIFJldmVhbCB0aGUgZ2xlYW1pbmcgaGlzdG9yaWNhbCByZWxpYyBpbnNpZGUgdGhlIHZlbHZldCBjYXNlXG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDI2MCwgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdyZWxpYycsIDEuMCwgMC43OCk7XG4gICAgICB0aGlzLmFycmF5Q29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5hcnJheUNvbHNIZWFkZXJUZXh0LnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgICBjb25zdCByZWxZID0gdGhpcy5hcnJheUFyZWFZICsgdGhpcy5hcnJheUFyZWFIICogMC40NTtcbiAgICAgIHRoaXMucmVsaWNHbG93LnNldFBvc2l0aW9uKDAsIHJlbFkpLnNldFZpc2libGUodHJ1ZSkuc2V0U2NhbGUoMC4zKS5zZXRBbHBoYSgwKTtcbiAgICAgIHRoaXMucmVsaWNTcHJpdGVcbiAgICAgICAgLnNldFRleHR1cmUodGhpcy5jdXJyZW50UHV6emxlLnJlbGljLnRleHR1cmVLZXkpXG4gICAgICAgIC5zZXRQb3NpdGlvbigwLCByZWxZICsgMTgpXG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpXG4gICAgICAgIC5zZXRTY2FsZSgwLjI1KVxuICAgICAgICAuc2V0QWxwaGEoMCk7XG5cbiAgICAgIGNvbnN0IG1heFJlbGljRGltID0gTWF0aC5taW4odGhpcy5hcnJheUFyZWFXICogMC40NiwgdGhpcy5hcnJheUFyZWFIICogMC42OCwgMTc1KTtcbiAgICAgIGNvbnN0IHRhcmdldFNjYWxlID0gbWF4UmVsaWNEaW0gLyAyNTY7XG5cbiAgICAgIHRoaXMucmVsaWNDYXB0aW9uVGV4dFxuICAgICAgICAuc2V0VGV4dChgJHt0aGlzLmN1cnJlbnRQdXp6bGUucmVsaWMubmFtZX0gQ29sbGVjdGVkIWApXG4gICAgICAgIC5zZXRQb3NpdGlvbigwLCB0aGlzLmFycmF5QXJlYVkgKyB0aGlzLmFycmF5QXJlYUggKiAwLjg4KVxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKVxuICAgICAgICAuc2V0QWxwaGEoMCk7XG5cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMucmVsaWNHbG93LFxuICAgICAgICBzY2FsZTogdGFyZ2V0U2NhbGUgKiAxLjQ1LFxuICAgICAgICBhbHBoYTogMC45LFxuICAgICAgICBkdXJhdGlvbjogNDIwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMucmVsaWNTcHJpdGUsXG4gICAgICAgIHk6IHJlbFkgLSA2LFxuICAgICAgICBzY2FsZTogdGFyZ2V0U2NhbGUsXG4gICAgICAgIGFscGhhOiAxLFxuICAgICAgICBkdXJhdGlvbjogNDYwLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5yZWxpY0NhcHRpb25UZXh0LFxuICAgICAgICBhbHBoYTogMSxcbiAgICAgICAgZHVyYXRpb246IDMyMCxcbiAgICAgICAgZGVsYXk6IDE0MCxcbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICAgIH0pO1xuXG4gICAgLy8gQWR2YW5jZSB0byBuZXh0IGNhc2UsIE15c3RlcnkgRG9vciwgb3IgV2luZyBDb21wbGV0ZVxuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgxNTUwLCAoKSA9PiB7XG4gICAgICB0aGlzLmFycmF5Q29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLmFycmF5Q29sc0hlYWRlclRleHQuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgICAgLy8gV2luZyBDb21wbGV0ZSBtaWxlc3RvbmUgYXQgY2FzZSAxMiAob25seSBvbmNlIGF0IDEyKVxuICAgICAgaWYgKHRoaXMuY2FzZU51bWJlciA9PT0gMTIgJiYgIXRoaXMuY3VycmVudFB1enpsZS5pc015c3RlcnkpIHtcbiAgICAgICAgdGhpcy5pc0FuaW1hdGluZ1VubG9jayA9IGZhbHNlO1xuICAgICAgICB0aGlzLnNjcmVlbk1vZGUgPSAnZ2FtZW92ZXInO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcz8ub25XaW5nQ29tcGxldGUoe1xuICAgICAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgICAgIHN0cmVhazogdGhpcy5zYXZlLmJlc3RTdHJlYWssXG4gICAgICAgICAgY2FzZXNTb2x2ZWQ6IHRoaXMuY2FzZXNTb2x2ZWQsXG4gICAgICAgICAgdW5pcXVlUmVsaWNzOiBPYmplY3Qua2V5cyh0aGlzLnNhdmUucmVsaWNDb3VudHMpLmxlbmd0aCxcbiAgICAgICAgfSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gRXZlcnkgM3JkIGNvbnNlY3V0aXZlIHNvbHZlIHVubG9ja3MgYSBIaWRkZW4gTXlzdGVyeSBEb29yIVxuICAgICAgaWYgKCF0aGlzLmN1cnJlbnRQdXp6bGUuaXNNeXN0ZXJ5ICYmIHRoaXMuc3RyZWFrID4gMCAmJiB0aGlzLnN0cmVhayAlIDMgPT09IDApIHtcbiAgICAgICAgdGhpcy50cmlnZ2VyTXlzdGVyeURvb3JTZXF1ZW5jZSgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5jYXNlTnVtYmVyICs9IDE7XG4gICAgICAgIHRoaXMubG9hZE5leHRQdXp6bGUoZmFsc2UpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyTXlzdGVyeURvb3JTZXF1ZW5jZSgpOiB2b2lkIHtcbiAgICB0aGlzLmlzTXlzdGVyeVRyYW5zaXRpb24gPSB0cnVlO1xuICAgIHRoaXMuaXNBbmltYXRpbmdVbmxvY2sgPSBmYWxzZTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ215c3RlcnknLCAxLjAsIDAuODUpO1xuXG4gICAgdGhpcy5teXN0ZXJ5T3ZlcmxheUNvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpLnNldEFscGhhKDApO1xuICAgIHRoaXMubXlzdGVyeURvb3JTcHJpdGUuc2V0U2NhbGUoMC40NSk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5teXN0ZXJ5T3ZlcmxheUNvbnRhaW5lcixcbiAgICAgIGFscGhhOiAxLFxuICAgICAgZHVyYXRpb246IDI2MCxcbiAgICB9KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5teXN0ZXJ5RG9vclNwcml0ZSxcbiAgICAgIHNjYWxlOiBNYXRoLm1pbih0aGlzLnNjYWxlLmhlaWdodCAqIDAuNTYgLyA1MTIsIDAuODUpLFxuICAgICAgZHVyYXRpb246IDUyMCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDE0NTAsICgpID0+IHtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMubXlzdGVyeU92ZXJsYXlDb250YWluZXIsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBkdXJhdGlvbjogMjQwLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5teXN0ZXJ5T3ZlcmxheUNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICB0aGlzLmlzTXlzdGVyeVRyYW5zaXRpb24gPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLmNhc2VOdW1iZXIgKz0gMTtcbiAgICAgICAgICB0aGlzLmxvYWROZXh0UHV6emxlKHRydWUpO1xuICAgICAgICB9LFxuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVdyb25nR3Vlc3MoKTogdm9pZCB7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMubG9ja291dFJlbWFpbmluZyA9IDMuMDtcbiAgICB0aGlzLndhcm5pbmdGbGFzaEFscGhhID0gMS4wO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnYnV6eicsIDEuMCwgMC43Mik7XG5cbiAgICB0aGlzLmNvbnNlcnZhdG9yUmVhY3RUeXBlID0gJ3N0YXJ0bGVkJztcbiAgICB0aGlzLmNvbnNlcnZhdG9yUmVhY3RUaW1lciA9IDAuNjU7XG5cbiAgICAvLyBHZW50bGUgY2FzZSBzaGFrZVxuICAgIGNvbnN0IG9yaWdYID0gdGhpcy5jYXNlQ29udGFpbmVyLng7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuY2FzZUNvbnRhaW5lcixcbiAgICAgIHg6IG9yaWdYIC0gOCxcbiAgICAgIGR1cmF0aW9uOiA0NSxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICByZXBlYXQ6IDQsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuY2FzZUNvbnRhaW5lci54ID0gb3JpZ1g7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgY29uc3QgYXR0ZW1wdGVkVG90YWwgPSB0aGlzLmRpYWxWYWx1ZSAqIHRoaXMuY3VycmVudFB1enpsZS5rbm93bkZhY3RvcjtcbiAgICBjb25zdCBoaW50ID1cbiAgICAgIGF0dGVtcHRlZFRvdGFsIDwgdGhpcy5jdXJyZW50UHV6emxlLnRhcmdldFRvdGFsXG4gICAgICAgID8gYCR7YXR0ZW1wdGVkVG90YWx9IGlzIHRvbyBsb3cgXHUyMDE0IHRyeSBhIGxhcmdlciBmYWN0b3IhYFxuICAgICAgICA6IGAke2F0dGVtcHRlZFRvdGFsfSBpcyB0b28gaGlnaCBcdTIwMTQgdHJ5IGEgc21hbGxlciBmYWN0b3IhYDtcblxuICAgIHRoaXMuc2hvd0ZlZWRiYWNrKGhpbnQsICcjZmY4ZThlJyk7XG4gICAgdGhpcy51cGRhdGVMb2Nrb3V0VmlzdWFscygpO1xuICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIHNob3dGZWVkYmFjayhtc2c6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGlzQ29tcGFjdCA9IHRoaXMuc2NhbGUud2lkdGggPCA5MDAgfHwgdGhpcy5zY2FsZS5oZWlnaHQgPCA0ODA7XG4gICAgdGhpcy5mZWVkYmFja1RleHRcbiAgICAgIC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTZweCcgOiAnMjFweCcpXG4gICAgICAuc2V0QmFja2dyb3VuZENvbG9yKCdyZ2JhKDI0LCAxMiwgOCwgMC44OCknKVxuICAgICAgLnNldFBhZGRpbmcoMTAsIDQsIDEwLCA0KVxuICAgICAgLnNldFRleHQobXNnKVxuICAgICAgLnNldENvbG9yKGNvbG9yKVxuICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgIC5zZXRBbHBoYSgxKTtcbiAgICBjb25zdCBtaW5TYWZlWSA9IChpc0NvbXBhY3QgPyA0NiA6IDU0KSArIDIwO1xuICAgIGNvbnN0IHN0YXJ0WSA9IE1hdGgubWF4KG1pblNhZmVZLCB0aGlzLmNhc2VDb250YWluZXIueSAtIHRoaXMuY2FzZUhlaWdodCAvIDIgLSAyNik7XG4gICAgdGhpcy5mZWVkYmFja1RleHQuc2V0UG9zaXRpb24odGhpcy5jYXNlQ29udGFpbmVyLngsIHN0YXJ0WSk7XG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuZmVlZGJhY2tUZXh0KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5mZWVkYmFja1RleHQsXG4gICAgICB5OiBNYXRoLm1heChtaW5TYWZlWSAtIDQsIHN0YXJ0WSAtIDEwKSxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDEzNTAsXG4gICAgICBkZWxheTogNDIwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmZlZWRiYWNrVGV4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRWaXN1YWxBcnJheShhbmltYXRlTmV3ZXN0Um93ID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLmFycmF5Q29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLmFycmF5U3R1ZHMgPSBbXTtcbiAgICB0aGlzLnJvd0luZGV4TGFiZWxzID0gW107XG4gICAgdGhpcy5za2lwQ291bnRMYWJlbHMgPSBbXTtcblxuICAgIGNvbnN0IHJvd3MgPSB0aGlzLmRpc3BsYXllZFJvd3M7XG4gICAgY29uc3QgY29scyA9IHRoaXMuY3VycmVudFB1enpsZS5rbm93bkZhY3RvcjtcblxuICAgIGNvbnN0IHBhZExlZnQgPSAyODtcbiAgICBjb25zdCBwYWRSaWdodCA9IDQwO1xuICAgIGNvbnN0IHBhZFRvcCA9IDEwO1xuICAgIGNvbnN0IHBhZEJvdHRvbSA9IDEwO1xuICAgIGNvbnN0IHVzYWJsZVcgPSBNYXRoLm1heCg4MCwgdGhpcy5hcnJheUFyZWFXIC0gcGFkTGVmdCAtIHBhZFJpZ2h0KTtcbiAgICBjb25zdCB1c2FibGVIID0gTWF0aC5tYXgoNzAsIHRoaXMuYXJyYXlBcmVhSCAtIHBhZFRvcCAtIHBhZEJvdHRvbSk7XG5cbiAgICAvLyBSZXNlcnZlIGdyaWQgcGl0Y2ggYmFzZWQgb24gbWF4KHJvd3MsIDYpIGFuZCBtYXgoY29scywgNikgc28gcm93cyBncm93IHN0ZWFkaWx5IHdpdGhvdXQgamFycmluZyBqdW1wc1xuICAgIGNvbnN0IG1heENvbHMgPSBNYXRoLm1heChjb2xzLCAxKTtcbiAgICBjb25zdCBtYXhSb3dzID0gTWF0aC5tYXgocm93cywgTWF0aC5taW4oMTIsIE1hdGgubWF4KHRoaXMuY3VycmVudFB1enpsZS51bmtub3duQW5zd2VyLCByb3dzKSkpO1xuICAgIGNvbnN0IGNlbGxTaXplID0gTWF0aC5taW4odXNhYmxlVyAvIG1heENvbHMsIHVzYWJsZUggLyBtYXhSb3dzLCAzNCk7XG4gICAgY29uc3QgZ3JpZFcgPSBjZWxsU2l6ZSAqIGNvbHM7XG4gICAgY29uc3QgZ3JpZEggPSBjZWxsU2l6ZSAqIHJvd3M7XG5cbiAgICBjb25zdCBzdGFydFggPSAtZ3JpZFcgLyAyICsgY2VsbFNpemUgLyAyIC0gKHBhZFJpZ2h0IC0gcGFkTGVmdCkgKiAwLjM1O1xuICAgIGNvbnN0IHN0YXJ0WSA9IHRoaXMuYXJyYXlBcmVhWSArIHBhZFRvcCArIGNlbGxTaXplIC8gMiArIE1hdGgubWF4KDAsICh1c2FibGVIIC0gY2VsbFNpemUgKiBtYXhSb3dzKSAqIDAuMjUpO1xuXG4gICAgY29uc3Qgc3R1ZFNjYWxlID0gTWF0aC5taW4oKGNlbGxTaXplICogMC44NCkgLyA0OCwgMC43Mik7XG4gICAgY29uc3QgbGFiZWxGb250U2l6ZSA9IE1hdGgubWF4KDExLCBNYXRoLm1pbigxNCwgTWF0aC5mbG9vcihjZWxsU2l6ZSAqIDAuNTYpKSk7XG5cbiAgICBmb3IgKGxldCByID0gMDsgciA8IHJvd3M7IHIrKykge1xuICAgICAgY29uc3QgeSA9IHN0YXJ0WSArIHIgKiBjZWxsU2l6ZTtcbiAgICAgIGNvbnN0IGlzTmV3ZXN0ID0gYW5pbWF0ZU5ld2VzdFJvdyAmJiByID09PSByb3dzIC0gMTtcblxuICAgICAgY29uc3Qgcm93TnVtID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoc3RhcnRYIC0gY2VsbFNpemUgKiAwLjY1IC0gMTAsIHksIGAke3IgKyAxfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogYCR7bGFiZWxGb250U2l6ZX1weGAsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZDhiNDZkJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuICAgICAgdGhpcy5yb3dJbmRleExhYmVscy5wdXNoKHJvd051bSk7XG4gICAgICB0aGlzLmFycmF5Q29udGFpbmVyLmFkZChyb3dOdW0pO1xuXG4gICAgICBmb3IgKGxldCBjID0gMDsgYyA8IGNvbHM7IGMrKykge1xuICAgICAgICBjb25zdCB4ID0gc3RhcnRYICsgYyAqIGNlbGxTaXplO1xuICAgICAgICBjb25zdCBzdHVkID0gdGhpcy5hZGQuaW1hZ2UoeCwgeSwgJ2dvbGRfc3R1ZCcpLnNldFNjYWxlKGlzTmV3ZXN0ID8gc3R1ZFNjYWxlICogMC4yIDogc3R1ZFNjYWxlKTtcbiAgICAgICAgdGhpcy5hcnJheVN0dWRzLnB1c2goeyByb3c6IHIsIGNvbDogYywgc3ByaXRlOiBzdHVkIH0pO1xuICAgICAgICB0aGlzLmFycmF5Q29udGFpbmVyLmFkZChzdHVkKTtcblxuICAgICAgICBpZiAoaXNOZXdlc3QpIHtcbiAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgdGFyZ2V0czogc3R1ZCxcbiAgICAgICAgICAgIHNjYWxlOiBzdHVkU2NhbGUsXG4gICAgICAgICAgICBkdXJhdGlvbjogMTQwLFxuICAgICAgICAgICAgZGVsYXk6IGMgKiAxMixcbiAgICAgICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IHNraXBWYWwgPSAociArIDEpICogY29scztcbiAgICAgIGNvbnN0IHNraXBUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChzdGFydFggKyAoY29scyAtIDEpICogY2VsbFNpemUgKyBjZWxsU2l6ZSAqIDAuNjUgKyAxMCwgeSwgYCR7c2tpcFZhbH1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGAke2xhYmVsRm9udFNpemV9cHhgLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiByID09PSByb3dzIC0gMSA/ICcjZmZmMWJmJyA6ICcjYmZhMDY5JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgICAgdGhpcy5za2lwQ291bnRMYWJlbHMucHVzaChza2lwVHh0KTtcbiAgICAgIHRoaXMuYXJyYXlDb250YWluZXIuYWRkKHNraXBUeHQpO1xuICAgIH1cblxuICAgIGlmIChhbmltYXRlTmV3ZXN0Um93KSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3RpY2snLCAwLjg4ICsgcm93cyAqIDAuMDMyLCAwLjQyKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hFcXVhdGlvbkFuZFN1bW1hcnkoKTogdm9pZCB7XG4gICAgY29uc3QgcCA9IHRoaXMuY3VycmVudFB1enpsZTtcbiAgICB0aGlzLmVxdWF0aW9uVGl0bGVUZXh0LnNldFRleHQoXG4gICAgICBwLmlzTXlzdGVyeSA/ICdcdTI2MDUgR09MREVOIE1ZU1RFUlkgTE9DSyAoMlx1MDBENyBCT05VUykgXHUyNjA1JyA6IGBWRUxWRVQgRElTUExBWSBDQVNFICMke3AuY2FzZU51bWJlcn1gXG4gICAgKTtcbiAgICB0aGlzLmVxdWF0aW9uVGl0bGVUZXh0LnNldENvbG9yKHAuaXNNeXN0ZXJ5ID8gJyNmZmUyNzgnIDogJyNlNmMyNzgnKTtcbiAgICB0aGlzLmVxdWF0aW9uTWFpblRleHQuc2V0VGV4dChmb3JtYXRFcXVhdGlvbihwLCB0aGlzLmRpYWxWYWx1ZSkpO1xuXG4gICAgdGhpcy5hcnJheUNvbHNIZWFkZXJUZXh0LnNldFRleHQoXG4gICAgICBgJHt0aGlzLmRpYWxWYWx1ZX0gJHt0aGlzLmRpYWxWYWx1ZSA9PT0gMSA/ICdyb3cnIDogJ3Jvd3MnfSBcdTAwRDcgJHtwLmtub3duRmFjdG9yfSBnb2xkIHN0dWRzIHBlciByb3dgXG4gICAgKTtcblxuICAgIGNvbnN0IGxpdmVUb3RhbCA9IHRoaXMuZGlhbFZhbHVlICogcC5rbm93bkZhY3RvcjtcbiAgICB0aGlzLmFycmF5U3VtbWFyeVRleHQuc2V0VGV4dChgQXJyYXkgVG90YWw6ICR7bGl2ZVRvdGFsfSAgIFx1MjAyMiAgIFRhcmdldCBMb2NrOiAke3AudGFyZ2V0VG90YWx9YCk7XG4gICAgdGhpcy5kaWFsVmFsdWVMYWJlbC5zZXRUZXh0KGBHRUFSIFRFRVRIOiAke3RoaXMuZGlhbFZhbHVlfWApO1xuICAgIHRoaXMuZGlhbENlbnRlck51bVRleHQuc2V0VGV4dChTdHJpbmcodGhpcy5kaWFsVmFsdWUpKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaERpYWxWaXN1YWxzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgaXRlbSBvZiB0aGlzLmRpYWxOdW1iZXJCdXR0b25zKSB7XG4gICAgICBjb25zdCBzZWxlY3RlZCA9IGl0ZW0udmFsdWUgPT09IHRoaXMuZGlhbFZhbHVlO1xuICAgICAgaXRlbS5iZy5zZXRGaWxsU3R5bGUoc2VsZWN0ZWQgPyAweGU3YjY0YyA6IDB4MmMxNzBkLCAxKTtcbiAgICAgIGl0ZW0uYmcuc2V0U3Ryb2tlU3R5bGUoc2VsZWN0ZWQgPyAyLjUgOiAxLjUsIHNlbGVjdGVkID8gMHhmZmY1Y2IgOiAweGI1ODYzOCk7XG4gICAgICBpdGVtLmxhYmVsLnNldENvbG9yKHNlbGVjdGVkID8gJyMyMzExMDUnIDogJyNmNGRmYjYnKTtcbiAgICAgIGl0ZW0uYmcuc2V0U2NhbGUoc2VsZWN0ZWQgPyAxLjE0IDogMS4wKTtcbiAgICB9XG4gICAgdGhpcy5kaWFsUG9pbnRlckdmeC5zZXRSb3RhdGlvbigoKHRoaXMuZGlhbFZhbHVlIC0gMSkgKiBNYXRoLlBJICogMikgLyAxMik7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUxvY2tvdXRWaXN1YWxzKCk6IHZvaWQge1xuICAgIGNvbnN0IGxvY2tlZCA9IHRoaXMubG9ja291dFJlbWFpbmluZyA+IDA7XG4gICAgdGhpcy5sb2Nrb3V0QmFubmVyQmcuc2V0VmlzaWJsZShsb2NrZWQpO1xuICAgIHRoaXMubG9ja291dEJhbm5lclRleHQuc2V0VmlzaWJsZShsb2NrZWQpO1xuXG4gICAgaWYgKGxvY2tlZCkge1xuICAgICAgdGhpcy5sb2Nrb3V0QmFubmVyVGV4dC5zZXRUZXh0KGBESUFMIExPQ0tFRCBcdTIwMjIgJHt0aGlzLmxvY2tvdXRSZW1haW5pbmcudG9GaXhlZCgxKX1zYCk7XG4gICAgICB0aGlzLnVubG9ja0J0blRleHQuc2V0VGV4dChgTE9DS0VEICgke3RoaXMubG9ja291dFJlbWFpbmluZy50b0ZpeGVkKDEpfXMpYCk7XG4gICAgICB0aGlzLnVubG9ja0J0blRleHQuc2V0Q29sb3IoJyNmZmQ0ZDQnKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy51bmxvY2tCdG5UZXh0LnNldFRleHQoJ1RVUk4gS0VZIFx1MjAyMiBVTkxPQ0snKTtcbiAgICAgIHRoaXMudW5sb2NrQnRuVGV4dC5zZXRDb2xvcignIzI0MTMwNycpO1xuICAgIH1cbiAgICB0aGlzLmRyYXdVbmxvY2tCdXR0b24obG9ja2VkKTtcbiAgICB0aGlzLmRyYXdXYXJuaW5nTGFtcCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgY2FzZUxhYmVsID1cbiAgICAgIHRoaXMuY2FzZU51bWJlciA8PSAxMiA/IGBDQVNFICR7dGhpcy5jYXNlTnVtYmVyfSAvIDEyYCA6IGBDQVNFICR7dGhpcy5jYXNlTnVtYmVyfWA7XG4gICAgdGhpcy5odWRDYXNlVGV4dC5zZXRUZXh0KGNhc2VMYWJlbCk7XG4gICAgdGhpcy5odWRTY29yZVRleHQuc2V0VGV4dChgU0NPUkUgJHt0aGlzLnNjb3JlfWApO1xuICAgIGNvbnN0IG11bHQgPSB0aGlzLmdldE11bHRpcGxpZXIoKTtcbiAgICB0aGlzLmh1ZFN0cmVha1RleHQuc2V0VGV4dChcbiAgICAgIHRoaXMuc3RyZWFrID4gMCA/IGBTVFJFQUsgJHt0aGlzLnN0cmVha30gXHUyMDIyIFx1MDBENyR7bXVsdH1gIDogJ1NUUkVBSyAwJ1xuICAgICk7XG4gICAgY29uc3QgdW5pcXVlQ291bnQgPSBPYmplY3Qua2V5cyh0aGlzLnNhdmUucmVsaWNDb3VudHMpLmxlbmd0aDtcbiAgICB0aGlzLmh1ZFJlbGljVGV4dC5zZXRUZXh0KGBSRUxJQ1MgJHt1bmlxdWVDb3VudH0vJHtSRUxJQ1MubGVuZ3RofWApO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdDYXNlRnJhbWUoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuY2FzZUdmeDtcbiAgICBjb25zdCB3ID0gdGhpcy5jYXNlV2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuY2FzZUhlaWdodDtcbiAgICBjb25zdCB2ID0gdGhpcy5jdXJyZW50UHV6emxlLnZlbHZldDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBEcm9wIHNoYWRvd1xuICAgIGcuZmlsbFN0eWxlKDB4MDkwNTAzLCAwLjY1KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIgKyA4LCAtaCAvIDIgKyAxMCwgdywgaCwgMTYpO1xuXG4gICAgLy8gTWFob2dhbnkgb3V0ZXIgY2FiaW5ldFxuICAgIGcuZmlsbFN0eWxlKDB4M2ExYzEzLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTQpO1xuICAgIGcubGluZVN0eWxlKDQsIHYudHJpbVRpbnQsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDE0KTtcblxuICAgIC8vIElubmVyIHJlY2Vzc2VkIGJyYXNzIGJldmVsXG4gICAgZy5saW5lU3R5bGUoMiwgMHg2ZjRiMWEsIDAuOSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIgKyA3LCAtaCAvIDIgKyA3LCB3IC0gMTQsIGggLSAxNCwgMTApO1xuXG4gICAgLy8gRXF1YXRpb24gcGxhcXVlIGF0IHRvcFxuICAgIGNvbnN0IGVxSCA9IE1hdGgubWluKDgyLCBoICogMC4yMik7XG4gICAgZy5maWxsU3R5bGUoMHgxZjBmMGEsIDAuOTYpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiArIDE2LCAtaCAvIDIgKyAxNCwgdyAtIDMyLCBlcUgsIDgpO1xuICAgIGcubGluZVN0eWxlKDIsIHYudHJpbVRpbnQsIDAuODUpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyICsgMTYsIC1oIC8gMiArIDE0LCB3IC0gMzIsIGVxSCwgOCk7XG5cbiAgICAvLyBWZWx2ZXQgaW50ZXJpb3IgZGlzcGxheSBjYXZpdHlcbiAgICBjb25zdCB2ZWxUb3AgPSAtaCAvIDIgKyAxNCArIGVxSCArIDEwO1xuICAgIGNvbnN0IHZlbEggPSBoIC0gKGVxSCArIDY4KTtcbiAgICBnLmZpbGxTdHlsZSh2LnZlbHZldERhcmssIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiArIDE4LCB2ZWxUb3AsIHcgLSAzNiwgdmVsSCwgMTApO1xuICAgIGcuZmlsbFN0eWxlKHYudmVsdmV0TGlnaHQsIDAuNTUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiArIDI2LCB2ZWxUb3AgKyA4LCB3IC0gNTIsIHZlbEggLSAxNiwgOCk7XG4gICAgZy5saW5lU3R5bGUoMiwgdi50cmltVGludCwgMC43KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiArIDE4LCB2ZWxUb3AsIHcgLSAzNiwgdmVsSCwgMTApO1xuXG4gICAgLy8gU3VidGxlIGdsYXNzIHNoZWVuIGRpYWdvbmFsIHN0cmlwZVxuICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjA0NSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbygtdyAvIDIgKyAzMCwgdmVsVG9wICsgNCk7XG4gICAgZy5saW5lVG8oLXcgLyAyICsgMTE1LCB2ZWxUb3AgKyA0KTtcbiAgICBnLmxpbmVUbygtdyAvIDIgKyA0NSwgdmVsVG9wICsgdmVsSCAtIDQpO1xuICAgIGcubGluZVRvKC13IC8gMiArIDIyLCB2ZWxUb3AgKyB2ZWxIIC0gNCk7XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICAvLyBCb3R0b20gYnJhc3Mgc3VtbWFyeSBiYXJcbiAgICBjb25zdCBzdW1ZID0gdmVsVG9wICsgdmVsSCArIDg7XG4gICAgY29uc3Qgc3VtSCA9IGggLyAyIC0gc3VtWSAtIDEwO1xuICAgIGcuZmlsbFN0eWxlKDB4MjExMTBiLCAwLjk0KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIgKyAxOCwgc3VtWSwgdyAtIDM2LCBNYXRoLm1heCgyOCwgc3VtSCksIDcpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgdi50cmltVGludCwgMC43NSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIgKyAxOCwgc3VtWSwgdyAtIDM2LCBNYXRoLm1heCgyOCwgc3VtSCksIDcpO1xuXG4gICAgLy8gQ29ybmVyIGJyYXNzIHJpdmV0c1xuICAgIGNvbnN0IHJpdmV0cyA9IFtcbiAgICAgIFstdyAvIDIgKyAxMSwgLWggLyAyICsgMTFdLFxuICAgICAgW3cgLyAyIC0gMTEsIC1oIC8gMiArIDExXSxcbiAgICAgIFstdyAvIDIgKyAxMSwgaCAvIDIgLSAxMV0sXG4gICAgICBbdyAvIDIgLSAxMSwgaCAvIDIgLSAxMV0sXG4gICAgXTtcbiAgICBnLmZpbGxTdHlsZSgweGYyY2I3MCwgMSk7XG4gICAgZm9yIChjb25zdCBbcngsIHJ5XSBvZiByaXZldHMpIHtcbiAgICAgIGcuZmlsbENpcmNsZShyeCwgcnksIDMuNSk7XG4gICAgfVxuXG4gICAgLy8gU3RvcmUgYXJyYXkgYXJlYSBib3VuZHMgKGluIGNhc2VDb250YWluZXIgbG9jYWwgY29vcmRpbmF0ZXMpXG4gICAgdGhpcy5hcnJheUFyZWFYID0gMDtcbiAgICB0aGlzLmFycmF5QXJlYVkgPSB2ZWxUb3AgKyAyNjtcbiAgICB0aGlzLmFycmF5QXJlYVcgPSB3IC0gNTI7XG4gICAgdGhpcy5hcnJheUFyZWFIID0gTWF0aC5tYXgoODAsIHZlbEggLSAzNCk7XG5cbiAgICAvLyBQb3NpdGlvbiB0ZXh0IGluc2lkZSBjYXNlXG4gICAgdGhpcy5lcXVhdGlvblRpdGxlVGV4dC5zZXRQb3NpdGlvbigwLCAtaCAvIDIgKyAxNCArIGVxSCAqIDAuMjQpO1xuICAgIHRoaXMuZXF1YXRpb25NYWluVGV4dC5zZXRQb3NpdGlvbigwLCAtaCAvIDIgKyAxNCArIGVxSCAqIDAuNjYpO1xuICAgIHRoaXMuYXJyYXlDb2xzSGVhZGVyVGV4dC5zZXRQb3NpdGlvbigwLCB2ZWxUb3AgKyAxNCk7XG4gICAgdGhpcy5hcnJheVN1bW1hcnlUZXh0LnNldFBvc2l0aW9uKDAsIHN1bVkgKyBNYXRoLm1heCgyOCwgc3VtSCkgLyAyKTtcblxuICAgIC8vIFJlZHJhdyA0IHN0ZWVsIGxvY2sgYm9sdHNcbiAgICBjb25zdCBib2x0WTEgPSB2ZWxUb3AgKyB2ZWxIICogMC4yODtcbiAgICBjb25zdCBib2x0WTIgPSB2ZWxUb3AgKyB2ZWxIICogMC43MjtcbiAgICBjb25zdCBib2x0Q29vcmRzID0gW1xuICAgICAgeyB4OiAtdyAvIDIgLSA2LCB5OiBib2x0WTEsIGxlZnQ6IHRydWUgfSxcbiAgICAgIHsgeDogLXcgLyAyIC0gNiwgeTogYm9sdFkyLCBsZWZ0OiB0cnVlIH0sXG4gICAgICB7IHg6IHcgLyAyICsgNiwgeTogYm9sdFkxLCBsZWZ0OiBmYWxzZSB9LFxuICAgICAgeyB4OiB3IC8gMiArIDYsIHk6IGJvbHRZMiwgbGVmdDogZmFsc2UgfSxcbiAgICBdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCBiID0gdGhpcy5ib2x0c1tpXTtcbiAgICAgIGNvbnN0IGluZm8gPSBib2x0Q29vcmRzW2ldO1xuICAgICAgYi5jbGVhcigpO1xuICAgICAgYi5maWxsU3R5bGUoMHg3Yzg3OTEsIDEpO1xuICAgICAgYi5maWxsUm91bmRlZFJlY3QoLTE0LCAtOSwgMjgsIDE4LCA0KTtcbiAgICAgIGIuZmlsbFN0eWxlKDB4YjljNWNmLCAwLjg1KTtcbiAgICAgIGIuZmlsbFJlY3QoLTExLCAtNiwgMjIsIDUpO1xuICAgICAgYi5saW5lU3R5bGUoMiwgMHgyZDMzMzgsIDEpO1xuICAgICAgYi5zdHJva2VSb3VuZGVkUmVjdCgtMTQsIC05LCAyOCwgMTgsIDQpO1xuICAgICAgdGhpcy5ib2x0SG9tZVhbaV0gPSBpbmZvLng7XG4gICAgICBiLnNldFBvc2l0aW9uKGluZm8ueCwgaW5mby55KTtcbiAgICB9XG5cbiAgICAvLyBMb2Nrb3V0IGJhbm5lciBiYWNrZ3JvdW5kXG4gICAgY29uc3QgbGJXID0gTWF0aC5taW4odyAtIDYwLCAyOTApO1xuICAgIGNvbnN0IGxiSCA9IDQ0O1xuICAgIHRoaXMubG9ja291dEJhbm5lckJnLmNsZWFyKCk7XG4gICAgdGhpcy5sb2Nrb3V0QmFubmVyQmcuZmlsbFN0eWxlKDB4NmIwZDE0LCAwLjk2KTtcbiAgICB0aGlzLmxvY2tvdXRCYW5uZXJCZy5maWxsUm91bmRlZFJlY3QoLWxiVyAvIDIsIHZlbFRvcCArIHZlbEggLyAyIC0gbGJIIC8gMiwgbGJXLCBsYkgsIDEwKTtcbiAgICB0aGlzLmxvY2tvdXRCYW5uZXJCZy5saW5lU3R5bGUoMi41LCAweGZmNmI2YiwgMSk7XG4gICAgdGhpcy5sb2Nrb3V0QmFubmVyQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWxiVyAvIDIsIHZlbFRvcCArIHZlbEggLyAyIC0gbGJIIC8gMiwgbGJXLCBsYkgsIDEwKTtcbiAgICB0aGlzLmxvY2tvdXRCYW5uZXJUZXh0LnNldFBvc2l0aW9uKDAsIHZlbFRvcCArIHZlbEggLyAyKTtcblxuICAgIHRoaXMuZHJhd1dhcm5pbmdMYW1wKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdXYXJuaW5nTGFtcCgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy53YXJuaW5nTGFtcEdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgY29uc3QgbGFtcFkgPSAtdGhpcy5jYXNlSGVpZ2h0IC8gMiAtIDY7XG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5sb2Nrb3V0UmVtYWluaW5nID4gMCB8fCB0aGlzLndhcm5pbmdGbGFzaEFscGhhID4gMC4wNTtcbiAgICBjb25zdCBwdWxzZSA9IGFjdGl2ZSA/IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDE0KSA6IDA7XG5cbiAgICAvLyBCcmFzcyBsYW1wIGhvdXNpbmdcbiAgICBnLmZpbGxTdHlsZSgweDhlNjIyMCwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoLTE4LCBsYW1wWSAtIDUsIDM2LCAxMiwgNCk7XG5cbiAgICAvLyBPdXRlciBjcmltc29uIGdsb3cgd2hlbiBmbGFzaGluZ1xuICAgIGlmIChhY3RpdmUpIHtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmYyYjJiLCAwLjMyICogcHVsc2UgKyAwLjI1ICogdGhpcy53YXJuaW5nRmxhc2hBbHBoYSk7XG4gICAgICBnLmZpbGxDaXJjbGUoMCwgbGFtcFkgLSA4LCAyOCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmNDI0MiwgMC41NSAqIHB1bHNlICsgMC4zNSAqIHRoaXMud2FybmluZ0ZsYXNoQWxwaGEpO1xuICAgICAgZy5maWxsQ2lyY2xlKDAsIGxhbXBZIC0gOCwgMTYpO1xuICAgIH1cblxuICAgIC8vIEdsYXNzIGRvbWVcbiAgICBnLmZpbGxTdHlsZShhY3RpdmUgPyAweGZmM2IzYiA6IDB4NTIxODE4LCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoMCwgbGFtcFkgLSA3LCAxMCk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHhkOGE4NGUsIDEpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKDAsIGxhbXBZIC0gNywgMTApO1xuXG4gICAgLy8gU3BlY3VsYXIgZG90XG4gICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIGFjdGl2ZSA/IDAuODUgOiAwLjMpO1xuICAgIGcuZmlsbENpcmNsZSgtMywgbGFtcFkgLSAxMCwgMyk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdVbmxvY2tCdXR0b24obG9ja2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMudW5sb2NrQnRuQmc7XG4gICAgY29uc3QgYncgPSAyMjQ7XG4gICAgY29uc3QgYmggPSA1MDtcbiAgICBnLmNsZWFyKCk7XG4gICAgaWYgKGxvY2tlZCkge1xuICAgICAgZy5maWxsU3R5bGUoMHg1ZDE5MWIsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCAxMCk7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweGU4NmI2YiwgMSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgMTApO1xuICAgIH0gZWxzZSB7XG4gICAgICBnLmZpbGxTdHlsZSgweGRjYTQzYywgMSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDEwKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZjhkYjhlLCAwLjUpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiArIDMsIC1iaCAvIDIgKyAzLCBidyAtIDYsIGJoICogMC40NCwgOCk7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4ZmZmMWJlLCAxKTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCAxMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyAxLiBCYWNrZ3JvdW5kIGNvdmVyXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICB0aGlzLmJnVmlnbmV0dGUuY2xlYXIoKTtcbiAgICB0aGlzLmJnVmlnbmV0dGUuZmlsbFN0eWxlKDB4MGMwNzA1LCAwLjMyKTtcbiAgICB0aGlzLmJnVmlnbmV0dGUuZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyAyLiBUb3AgSFVEIEJhciAoY2xlYXIgb2YgdG9wLWxlZnQgaG9zdCBQbGF5IG1lbnUgb24gY29tcGFjdC9tb2JpbGUgc2NyZWVucylcbiAgICBjb25zdCBpc0NvbXBhY3QgPSB3IDwgOTAwIHx8IGggPCA0ODA7XG4gICAgY29uc3QgaHVkSCA9IGlzQ29tcGFjdCA/IDQ2IDogNTQ7XG4gICAgY29uc3QgaHVkTGVmdFNhZmUgPSBpc0NvbXBhY3QgPyA1NiA6IDE4O1xuICAgIGNvbnN0IGh1ZFJpZ2h0U2FmZSA9IDE2O1xuXG4gICAgdGhpcy5odWRCZ0dmeC5jbGVhcigpO1xuICAgIHRoaXMuaHVkQmdHZnguZmlsbFN0eWxlKDB4MWIwZTA5LCAwLjkpO1xuICAgIHRoaXMuaHVkQmdHZnguZmlsbFJlY3QoMCwgMCwgdywgaHVkSCk7XG4gICAgdGhpcy5odWRCZ0dmeC5saW5lU3R5bGUoMiwgMHhjNzk2M2UsIDAuODUpO1xuICAgIHRoaXMuaHVkQmdHZngubGluZUJldHdlZW4oMCwgaHVkSCwgdywgaHVkSCk7XG5cbiAgICBjb25zdCBodWRZID0gaHVkSCAvIDI7XG4gICAgY29uc3QgaHVkRm9udCA9IGlzQ29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4JztcbiAgICB0aGlzLmh1ZENhc2VUZXh0LnNldEZvbnRTaXplKGh1ZEZvbnQpO1xuICAgIHRoaXMuaHVkU2NvcmVUZXh0LnNldEZvbnRTaXplKGh1ZEZvbnQpO1xuICAgIHRoaXMuaHVkU3RyZWFrVGV4dC5zZXRGb250U2l6ZShodWRGb250KTtcbiAgICB0aGlzLmh1ZFJlbGljVGV4dC5zZXRGb250U2l6ZShodWRGb250KTtcblxuICAgIGNvbnN0IG11dGVXID0gaXNDb21wYWN0ID8gNjggOiA3ODtcbiAgICBjb25zdCBnYWxXID0gaXNDb21wYWN0ID8gODQgOiA5ODtcbiAgICBjb25zdCBidG5IID0gaXNDb21wYWN0ID8gMzIgOiAzNjtcblxuICAgIGNvbnN0IG11dGVYID0gdyAtIGh1ZFJpZ2h0U2FmZSAtIG11dGVXIC8gMjtcbiAgICBjb25zdCBnYWxYID0gbXV0ZVggLSBtdXRlVyAvIDIgLSAxMCAtIGdhbFcgLyAyO1xuXG4gICAgdGhpcy5tdXRlQnRuQ29udGFpbmVyLnNldFBvc2l0aW9uKG11dGVYLCBodWRZKTtcbiAgICB0aGlzLm11dGVCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmZpbGxTdHlsZSgweDNhMjAxNiwgMSk7XG4gICAgdGhpcy5tdXRlQnRuQmcuZmlsbFJvdW5kZWRSZWN0KC1tdXRlVyAvIDIsIC1idG5IIC8gMiwgbXV0ZVcsIGJ0bkgsIDcpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmxpbmVTdHlsZSgxLjUsIDB4Yzc5NjNlLCAwLjkpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC1tdXRlVyAvIDIsIC1idG5IIC8gMiwgbXV0ZVcsIGJ0bkgsIDcpO1xuXG4gICAgdGhpcy5nYWxsZXJ5QnRuQ29udGFpbmVyLnNldFBvc2l0aW9uKGdhbFgsIGh1ZFkpO1xuICAgIHRoaXMuZ2FsbGVyeUJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5nYWxsZXJ5QnRuQmcuZmlsbFN0eWxlKDB4ZTJhZDQ2LCAxKTtcbiAgICB0aGlzLmdhbGxlcnlCdG5CZy5maWxsUm91bmRlZFJlY3QoLWdhbFcgLyAyLCAtYnRuSCAvIDIsIGdhbFcsIGJ0bkgsIDcpO1xuICAgIHRoaXMuZ2FsbGVyeUJ0bkJnLmxpbmVTdHlsZSgxLjUsIDB4ZmZmMGJlLCAxKTtcbiAgICB0aGlzLmdhbGxlcnlCdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtZ2FsVyAvIDIsIC1idG5IIC8gMiwgZ2FsVywgYnRuSCwgNyk7XG5cbiAgICAvLyBEaXN0cmlidXRlIGxlZnQvY2VudGVyIEhVRCBjb3VudGVycyBjbGVhbmx5IHdpdGhvdXQgY29sbGlkaW5nIHdpdGggYnV0dG9uc1xuICAgIGNvbnN0IHN0YXRzUmlnaHQgPSBnYWxYIC0gZ2FsVyAvIDIgLSAxNDtcbiAgICBjb25zdCBzdGF0c1NwYW4gPSBNYXRoLm1heCgyNDAsIHN0YXRzUmlnaHQgLSBodWRMZWZ0U2FmZSk7XG4gICAgdGhpcy5odWRDYXNlVGV4dC5zZXRQb3NpdGlvbihodWRMZWZ0U2FmZSwgaHVkWSk7XG4gICAgdGhpcy5odWRTY29yZVRleHQuc2V0UG9zaXRpb24oaHVkTGVmdFNhZmUgKyBzdGF0c1NwYW4gKiAwLjI2LCBodWRZKTtcbiAgICB0aGlzLmh1ZFN0cmVha1RleHQuc2V0UG9zaXRpb24oaHVkTGVmdFNhZmUgKyBzdGF0c1NwYW4gKiAwLjUxLCBodWRZKTtcbiAgICB0aGlzLmh1ZFJlbGljVGV4dC5zZXRQb3NpdGlvbihodWRMZWZ0U2FmZSArIHN0YXRzU3BhbiAqIDAuNzgsIGh1ZFkpO1xuXG4gICAgLy8gMy4gU3RhZ2UgZ2VvbWV0cnkgKExhbmRzY2FwZSB2cyBQb3J0cmFpdClcbiAgICBjb25zdCBzdGFnZVRvcCA9IGh1ZEggKyAxNDtcbiAgICBjb25zdCBzdGFnZUggPSBoIC0gc3RhZ2VUb3AgLSAxMjtcbiAgICBjb25zdCBpc1BvcnRyYWl0ID0gaCA+IHcgKiAxLjA1O1xuXG4gICAgaWYgKCFpc1BvcnRyYWl0KSB7XG4gICAgICAvLyBMYW5kc2NhcGUgMy1jb2x1bW4gbXVzZXVtIGxheW91dDogQ29uc2VydmF0b3IgfCBWZWx2ZXQgQ2FzZSB8IEJyYXNzIERpYWxcbiAgICAgIGNvbnN0IHNob3dDb25zZXJ2YXRvciA9IHcgPj0gNjYwO1xuICAgICAgY29uc3QgbGVmdE1hcmdpbiA9IHNob3dDb25zZXJ2YXRvciA/IE1hdGgubWluKHcgKiAwLjE3LCAxOTUpIDogMTQ7XG4gICAgICBjb25zdCByaWdodFBhbmVsVyA9IE1hdGgubWluKE1hdGgubWF4KHcgKiAwLjMsIDI0NSksIDM0MCk7XG4gICAgICBjb25zdCBjZW50ZXJXID0gTWF0aC5taW4oTWF0aC5tYXgodyAtIGxlZnRNYXJnaW4gLSByaWdodFBhbmVsVyAtIDM2LCAyODApLCA1NjApO1xuXG4gICAgICB0aGlzLmNhc2VXaWR0aCA9IGNlbnRlclc7XG4gICAgICB0aGlzLmNhc2VIZWlnaHQgPSBNYXRoLm1pbihzdGFnZUggLSAxMiwgNDk1KTtcblxuICAgICAgY29uc3QgY2FzZVggPSBsZWZ0TWFyZ2luICsgY2VudGVyVyAvIDIgKyA4O1xuICAgICAgY29uc3QgY2FzZVkgPSBzdGFnZVRvcCArIHN0YWdlSCAvIDIgKyA0O1xuICAgICAgdGhpcy5jYXNlQ29udGFpbmVyLnNldFBvc2l0aW9uKGNhc2VYLCBjYXNlWSk7XG5cbiAgICAgIC8vIENvbnNlcnZhdG9yIHN0YW5kaW5nIG9uIHRoZSBsZWZ0IGZhY2luZyB0aGUgZGlzcGxheSBjYXNlXG4gICAgICB0aGlzLmNvbnNlcnZhdG9yLnNldFZpc2libGUoc2hvd0NvbnNlcnZhdG9yKTtcbiAgICAgIGlmIChzaG93Q29uc2VydmF0b3IpIHtcbiAgICAgICAgY29uc3QgY29uc0ggPSBNYXRoLm1pbihzdGFnZUggKiAwLjc4LCAzNjApO1xuICAgICAgICB0aGlzLmNvbnNlcnZhdG9yLnNldFNjYWxlKGNvbnNIIC8gNTEyKTtcbiAgICAgICAgdGhpcy5jb25zZXJ2YXRvckJhc2VYID0gbGVmdE1hcmdpbiAqIDAuNTI7XG4gICAgICAgIHRoaXMuY29uc2VydmF0b3JCYXNlWSA9IGggLSAxNDtcbiAgICAgICAgdGhpcy5jb25zZXJ2YXRvci5zZXRQb3NpdGlvbih0aGlzLmNvbnNlcnZhdG9yQmFzZVgsIHRoaXMuY29uc2VydmF0b3JCYXNlWSk7XG4gICAgICB9XG5cbiAgICAgIC8vIERpYWwgJiBjb250cm9scyBvbiByaWdodFxuICAgICAgY29uc3QgZGlhbFggPSBNYXRoLm1pbih3IC0gcmlnaHRQYW5lbFcgLyAyIC0gMTIsIGNhc2VYICsgY2VudGVyVyAvIDIgKyByaWdodFBhbmVsVyAvIDIgKyAxOCk7XG4gICAgICBjb25zdCBkaWFsUiA9IE1hdGgubWluKHJpZ2h0UGFuZWxXICogMC4zNSwgc3RhZ2VIICogKGlzQ29tcGFjdCA/IDAuMjU1IDogMC4yOCksIDExOCk7XG4gICAgICB0aGlzLmRpYWxSYWRpdXMgPSBNYXRoLm1heCg2MiwgZGlhbFIpO1xuICAgICAgY29uc3QgZGlhbFkgPSBpc0NvbXBhY3RcbiAgICAgICAgPyBzdGFnZVRvcCArIHRoaXMuZGlhbFJhZGl1cyArIDI0XG4gICAgICAgIDogc3RhZ2VUb3AgKyBzdGFnZUggKiAwLjM5O1xuICAgICAgdGhpcy5kaWFsQ2VudGVyWCA9IGRpYWxYO1xuICAgICAgdGhpcy5kaWFsQ2VudGVyWSA9IGRpYWxZO1xuICAgICAgdGhpcy5kaWFsQ29udGFpbmVyLnNldFBvc2l0aW9uKGRpYWxYLCBkaWFsWSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFBvcnRyYWl0IHN0YWNrZWQgbGF5b3V0XG4gICAgICB0aGlzLmNvbnNlcnZhdG9yLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5jYXNlV2lkdGggPSBNYXRoLm1pbih3IC0gMjgsIDQ0MCk7XG4gICAgICB0aGlzLmNhc2VIZWlnaHQgPSBNYXRoLm1pbihzdGFnZUggKiAwLjUyLCAzOTApO1xuICAgICAgdGhpcy5jYXNlQ29udGFpbmVyLnNldFBvc2l0aW9uKHcgLyAyLCBzdGFnZVRvcCArIHRoaXMuY2FzZUhlaWdodCAvIDIgKyA4KTtcblxuICAgICAgY29uc3QgbG93ZXJUb3AgPSBzdGFnZVRvcCArIHRoaXMuY2FzZUhlaWdodCArIDIwO1xuICAgICAgY29uc3QgbG93ZXJIID0gaCAtIGxvd2VyVG9wIC0gMTI7XG4gICAgICB0aGlzLmRpYWxSYWRpdXMgPSBNYXRoLm1heCg2MiwgTWF0aC5taW4odyAqIDAuMjYsIGxvd2VySCAqIDAuMjgsIDEwMCkpO1xuICAgICAgdGhpcy5kaWFsQ2VudGVyWCA9IHcgLyAyO1xuICAgICAgdGhpcy5kaWFsQ2VudGVyWSA9IGxvd2VyVG9wICsgdGhpcy5kaWFsUmFkaXVzICsgMTY7XG4gICAgICB0aGlzLmRpYWxDb250YWluZXIuc2V0UG9zaXRpb24odGhpcy5kaWFsQ2VudGVyWCwgdGhpcy5kaWFsQ2VudGVyWSk7XG4gICAgfVxuXG4gICAgLy8gNC4gU2NhbGUgJiBkcmF3IERpYWwgY29tcG9uZW50c1xuICAgIGNvbnN0IGdlYXJEaXNwbGF5RGlhbWV0ZXIgPSB0aGlzLmRpYWxSYWRpdXMgKiAxLjkyO1xuICAgIHRoaXMuZGlhbEdlYXJTcHJpdGUuc2V0U2NhbGUoZ2VhckRpc3BsYXlEaWFtZXRlciAvIDM2MCk7XG4gICAgdGhpcy5kaWFsSGl0Wm9uZS5zZXRTaXplKHRoaXMuZGlhbFJhZGl1cyAqIDIuMywgdGhpcy5kaWFsUmFkaXVzICogMi4zKTtcblxuICAgIHRoaXMuZGlhbEJlemVsR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5kaWFsQmV6ZWxHZnguZmlsbFN0eWxlKDB4MTYwYzA4LCAwLjg1KTtcbiAgICB0aGlzLmRpYWxCZXplbEdmeC5maWxsQ2lyY2xlKDAsIDAsIHRoaXMuZGlhbFJhZGl1cyArIDI0KTtcbiAgICB0aGlzLmRpYWxCZXplbEdmeC5saW5lU3R5bGUoMywgMHhkNGExNDYsIDAuOTUpO1xuICAgIHRoaXMuZGlhbEJlemVsR2Z4LnN0cm9rZUNpcmNsZSgwLCAwLCB0aGlzLmRpYWxSYWRpdXMgKyAyNCk7XG4gICAgdGhpcy5kaWFsQmV6ZWxHZngubGluZVN0eWxlKDEuNSwgMHg2ZjRhMTksIDAuOSk7XG4gICAgdGhpcy5kaWFsQmV6ZWxHZnguc3Ryb2tlQ2lyY2xlKDAsIDAsIHRoaXMuZGlhbFJhZGl1cyArIDE4KTtcblxuICAgIC8vIENlbnRlciBiYWRnZVxuICAgIGNvbnN0IGJhZGdlUiA9IE1hdGgubWF4KDI0LCB0aGlzLmRpYWxSYWRpdXMgKiAwLjI4KTtcbiAgICB0aGlzLmRpYWxDZW50ZXJCYWRnZUJnLmNsZWFyKCk7XG4gICAgdGhpcy5kaWFsQ2VudGVyQmFkZ2VCZy5maWxsU3R5bGUoMHgyODE0MGIsIDAuOTYpO1xuICAgIHRoaXMuZGlhbENlbnRlckJhZGdlQmcuZmlsbENpcmNsZSgwLCAwLCBiYWRnZVIpO1xuICAgIHRoaXMuZGlhbENlbnRlckJhZGdlQmcubGluZVN0eWxlKDIuNSwgMHhmMmM4NmMsIDEpO1xuICAgIHRoaXMuZGlhbENlbnRlckJhZGdlQmcuc3Ryb2tlQ2lyY2xlKDAsIDAsIGJhZGdlUik7XG4gICAgdGhpcy5kaWFsQ2VudGVyTnVtVGV4dC5zZXRGb250U2l6ZShgJHtNYXRoLnJvdW5kKGJhZGdlUiAqIDEuMTUpfXB4YCk7XG5cbiAgICAvLyBUb3AgZ29sZGVuIGluZGljYXRvciBhcnJvd1xuICAgIHRoaXMuZGlhbFBvaW50ZXJHZnguY2xlYXIoKTtcbiAgICBjb25zdCBweSA9IC0odGhpcy5kaWFsUmFkaXVzICsgMjIpO1xuICAgIHRoaXMuZGlhbFBvaW50ZXJHZnguZmlsbFN0eWxlKDB4ZmZlMTg0LCAxKTtcbiAgICB0aGlzLmRpYWxQb2ludGVyR2Z4LmZpbGxUcmlhbmdsZSgwLCBweSArIDE1LCAtOSwgcHkgLSA1LCA5LCBweSAtIDUpO1xuICAgIHRoaXMuZGlhbFBvaW50ZXJHZngubGluZVN0eWxlKDIsIDB4M2IyMDA5LCAxKTtcbiAgICB0aGlzLmRpYWxQb2ludGVyR2Z4LnN0cm9rZVRyaWFuZ2xlKDAsIHB5ICsgMTUsIC05LCBweSAtIDUsIDksIHB5IC0gNSk7XG5cbiAgICAvLyBQb3NpdGlvbiAxMiBtZWRhbGxpb25zIGNsb2Nrd2lzZSBzdGFydGluZyBhdCAxMiBvJ2Nsb2NrXG4gICAgY29uc3QgbnVtUmluZ1IgPSB0aGlzLmRpYWxSYWRpdXMgKyA0O1xuICAgIGNvbnN0IG1lZFIgPSBNYXRoLm1heCgxMi41LCBNYXRoLm1pbigxNywgdGhpcy5kaWFsUmFkaXVzICogMC4xNTUpKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuZGlhbE51bWJlckJ1dHRvbnMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gLU1hdGguUEkgLyAyICsgKGkgKiBNYXRoLlBJICogMikgLyAxMjtcbiAgICAgIGNvbnN0IG54ID0gTWF0aC5jb3MoYW5nbGUpICogbnVtUmluZ1I7XG4gICAgICBjb25zdCBueSA9IE1hdGguc2luKGFuZ2xlKSAqIG51bVJpbmdSO1xuICAgICAgY29uc3QgaXRlbSA9IHRoaXMuZGlhbE51bWJlckJ1dHRvbnNbaV07XG4gICAgICBpdGVtLmJnLnNldFBvc2l0aW9uKG54LCBueSkuc2V0UmFkaXVzKG1lZFIpO1xuICAgICAgaXRlbS5sYWJlbC5zZXRQb3NpdGlvbihueCwgbnkpLnNldEZvbnRTaXplKGAke01hdGgucm91bmQobWVkUiAqIDAuOTIpfXB4YCk7XG4gICAgfVxuXG4gICAgLy8gU3RlcHBlciByb3cgYmVsb3cgZGlhbFxuICAgIGNvbnN0IHN0ZXBwZXJZID0gdGhpcy5kaWFsUmFkaXVzICsgKGlzQ29tcGFjdCA/IDQ2IDogNTIpO1xuICAgIGNvbnN0IHN0ZXBTcHJlYWQgPSBNYXRoLm1heCg4MiwgdGhpcy5kaWFsUmFkaXVzICogMC44NSk7XG4gICAgdGhpcy5taW51c0J0bkNvbnRhaW5lci5zZXRQb3NpdGlvbigtc3RlcFNwcmVhZCwgc3RlcHBlclkpO1xuICAgIHRoaXMucGx1c0J0bkNvbnRhaW5lci5zZXRQb3NpdGlvbihzdGVwU3ByZWFkLCBzdGVwcGVyWSk7XG4gICAgdGhpcy5kaWFsVmFsdWVMYWJlbC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTRweCcgOiAnMTZweCcpLnNldFBvc2l0aW9uKDAsIHN0ZXBwZXJZKTtcblxuICAgIGZvciAoY29uc3QgYmcgb2YgW3RoaXMubWludXNCdG5CZywgdGhpcy5wbHVzQnRuQmddKSB7XG4gICAgICBiZy5jbGVhcigpO1xuICAgICAgYmcuZmlsbFN0eWxlKDB4ZTViMjRhLCAxKTtcbiAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtMjIsIC0yMCwgNDQsIDQwLCA4KTtcbiAgICAgIGJnLmxpbmVTdHlsZSgyLCAweGZmZjBiZSwgMSk7XG4gICAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtMjIsIC0yMCwgNDQsIDQwLCA4KTtcbiAgICB9XG5cbiAgICAvLyBVbmxvY2sgYnV0dG9uIGJlbG93IHN0ZXBwZXIgKGNsYW1wZWQgc2FmZWx5IGluc2lkZSB2aWV3cG9ydClcbiAgICBjb25zdCBtYXhVbmxvY2tMb2NhbFkgPSBoIC0gdGhpcy5kaWFsQ2VudGVyWSAtIDMyO1xuICAgIGNvbnN0IHVubG9ja1kgPSBNYXRoLm1pbihzdGVwcGVyWSArIChpc0NvbXBhY3QgPyA0OCA6IDU0KSwgbWF4VW5sb2NrTG9jYWxZKTtcbiAgICB0aGlzLnVubG9ja0J0bkNvbnRhaW5lci5zZXRQb3NpdGlvbigwLCB1bmxvY2tZKTtcbiAgICB0aGlzLmRyYXdVbmxvY2tCdXR0b24odGhpcy5sb2Nrb3V0UmVtYWluaW5nID4gMCk7XG5cbiAgICAvLyBNeXN0ZXJ5IG92ZXJsYXkgY2VudGVyZWRcbiAgICB0aGlzLm15c3RlcnlPdmVybGF5Q29udGFpbmVyLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMik7XG4gICAgdGhpcy5teXN0ZXJ5RG9vclNwcml0ZS5zZXRQb3NpdGlvbigwLCAtMTApO1xuICAgIHRoaXMubXlzdGVyeUJhbm5lclRleHQuc2V0UG9zaXRpb24oMCwgLU1hdGgubWluKGggKiAwLjM0LCAxOTUpKTtcbiAgICB0aGlzLm15c3RlcnlTdWJUZXh0LnNldFBvc2l0aW9uKDAsIE1hdGgubWluKGggKiAwLjM0LCAxOTUpKTtcblxuICAgIC8vIEVxdWF0aW9uIGZvbnQgc2NhbGluZ1xuICAgIGNvbnN0IGVxRm9udFNpemUgPSBNYXRoLm1heCgyNCwgTWF0aC5taW4oMzgsIE1hdGguZmxvb3IodGhpcy5jYXNlV2lkdGggKiAwLjA4MikpKTtcbiAgICB0aGlzLmVxdWF0aW9uTWFpblRleHQuc2V0Rm9udFNpemUoYCR7ZXFGb250U2l6ZX1weGApO1xuXG4gICAgaWYgKHRoaXMuY3VycmVudFB1enpsZSkge1xuICAgICAgdGhpcy5yZWRyYXdDYXNlRnJhbWUoKTtcbiAgICAgIHRoaXMucmVidWlsZFZpc3VhbEFycmF5KCk7XG4gICAgICB0aGlzLnJlZnJlc2hEaWFsVmlzdWFscygpO1xuICAgICAgdGhpcy5yZWZyZXNoRXF1YXRpb25BbmRTdW1tYXJ5KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmVsYXBzZWRUaW1lICs9IGR0O1xuXG4gICAgLy8gMS4gRmxvYXQgZHVzdCBtb3Rlc1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBmb3IgKGNvbnN0IG0gb2YgdGhpcy5kdXN0TW90ZXMpIHtcbiAgICAgIG0uc3ByaXRlLnggKz0gbS52eCAqIGR0O1xuICAgICAgbS5zcHJpdGUueSArPSBtLnZ5ICogZHQ7XG4gICAgICBtLnNwcml0ZS5hbHBoYSA9IDAuMjIgKyAwLjI1ICogKDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAxLjYgKyBtLnBoYXNlKSk7XG4gICAgICBpZiAobS5zcHJpdGUueSA8IDMwKSB7XG4gICAgICAgIG0uc3ByaXRlLnkgPSBoIC0gMTA7XG4gICAgICAgIG0uc3ByaXRlLnggPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDMwLCBNYXRoLm1heCg2MCwgdyAtIDMwKSk7XG4gICAgICB9XG4gICAgICBpZiAobS5zcHJpdGUueCA8IDEwKSBtLnNwcml0ZS54ID0gdyAtIDEwO1xuICAgICAgaWYgKG0uc3ByaXRlLnggPiB3IC0gMTApIG0uc3ByaXRlLnggPSAxMDtcbiAgICB9XG5cbiAgICAvLyAyLiBTbW9vdGggZGlhbCByb3RhdGlvbiB0b3dhcmQgdGFyZ2V0IGFuZ2xlXG4gICAgbGV0IGFuZ2xlRGlmZiA9IHRoaXMuZGlhbFRhcmdldEFuZ2xlIC0gdGhpcy5kaWFsQ3VycmVudEFuZ2xlO1xuICAgIHdoaWxlIChhbmdsZURpZmYgPiBNYXRoLlBJKSBhbmdsZURpZmYgLT0gTWF0aC5QSSAqIDI7XG4gICAgd2hpbGUgKGFuZ2xlRGlmZiA8IC1NYXRoLlBJKSBhbmdsZURpZmYgKz0gTWF0aC5QSSAqIDI7XG4gICAgdGhpcy5kaWFsQ3VycmVudEFuZ2xlICs9IGFuZ2xlRGlmZiAqIE1hdGgubWluKDEsIGR0ICogMTYpO1xuICAgIHRoaXMuZGlhbEdlYXJTcHJpdGUuc2V0Um90YXRpb24odGhpcy5kaWFsQ3VycmVudEFuZ2xlKTtcblxuICAgIC8vIDMuIFJvdy1ieS1yb3cgbGl2ZSBhcnJheSBleHBhbnNpb24gd2hlbiBqdW1waW5nIG11bHRpcGxlIHJvd3NcbiAgICBpZiAodGhpcy5kaXNwbGF5ZWRSb3dzIDwgdGhpcy5kaWFsVmFsdWUpIHtcbiAgICAgIHRoaXMucm93QW5pbVRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMucm93QW5pbVRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5kaXNwbGF5ZWRSb3dzICs9IDE7XG4gICAgICAgIHRoaXMucm93QW5pbVRpbWVyID0gMC4wNjtcbiAgICAgICAgdGhpcy5yZWJ1aWxkVmlzdWFsQXJyYXkodHJ1ZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gNC4gMy1zZWNvbmQgbG9ja291dCB0aW1lciAmIHJlZCB3YXJuaW5nIGxpZ2h0IGRlY2F5XG4gICAgaWYgKHRoaXMubG9ja291dFJlbWFpbmluZyA+IDApIHtcbiAgICAgIHRoaXMubG9ja291dFJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHRoaXMubG9ja291dFJlbWFpbmluZyAtIGR0KTtcbiAgICAgIHRoaXMudXBkYXRlTG9ja291dFZpc3VhbHMoKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMud2FybmluZ0ZsYXNoQWxwaGEgPiAwKSB7XG4gICAgICB0aGlzLndhcm5pbmdGbGFzaEFscGhhID0gTWF0aC5tYXgoMCwgdGhpcy53YXJuaW5nRmxhc2hBbHBoYSAtIGR0ICogMi41KTtcbiAgICAgIHRoaXMuZHJhd1dhcm5pbmdMYW1wKCk7XG4gICAgfVxuXG4gICAgLy8gNS4gQ29uc2VydmF0b3IgZ2VudGxlIGlkbGUgJiByZWFjdGlvbiBhbmltYXRpb25cbiAgICBpZiAodGhpcy5jb25zZXJ2YXRvci52aXNpYmxlKSB7XG4gICAgICBsZXQgb2Zmc2V0WSA9IE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAyLjIpICogMztcbiAgICAgIGxldCByb3QgPSAwO1xuICAgICAgaWYgKHRoaXMuY29uc2VydmF0b3JSZWFjdFRpbWVyID4gMCkge1xuICAgICAgICB0aGlzLmNvbnNlcnZhdG9yUmVhY3RUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuY29uc2VydmF0b3JSZWFjdFRpbWVyIC0gZHQpO1xuICAgICAgICBpZiAodGhpcy5jb25zZXJ2YXRvclJlYWN0VHlwZSA9PT0gJ2NlbGVicmF0ZScpIHtcbiAgICAgICAgICBvZmZzZXRZID0gLU1hdGguYWJzKE1hdGguc2luKHRoaXMuZWxhcHNlZFRpbWUgKiAxMSkpICogMTg7XG4gICAgICAgICAgcm90ID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDE0KSAqIDAuMDU7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5jb25zZXJ2YXRvclJlYWN0VHlwZSA9PT0gJ2luc3BlY3QnKSB7XG4gICAgICAgICAgcm90ID0gMC4wNDU7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5jb25zZXJ2YXRvclJlYWN0VHlwZSA9PT0gJ3N0YXJ0bGVkJykge1xuICAgICAgICAgIHJvdCA9IC0wLjA2ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDI4KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgdGhpcy5jb25zZXJ2YXRvci5zZXRQb3NpdGlvbih0aGlzLmNvbnNlcnZhdG9yQmFzZVgsIHRoaXMuY29uc2VydmF0b3JCYXNlWSArIG9mZnNldFkpO1xuICAgICAgdGhpcy5jb25zZXJ2YXRvci5zZXRSb3RhdGlvbihyb3QpO1xuICAgIH1cblxuICAgIC8vIDYuIFJlbGljIGdsb3cgcm90YXRpb25cbiAgICBpZiAodGhpcy5yZWxpY0dsb3cudmlzaWJsZSkge1xuICAgICAgdGhpcy5yZWxpY0dsb3cucm90YXRpb24gKz0gZHQgKiAwLjg7XG4gICAgfVxuXG4gICAgLy8gNy4gSGFyZHdhcmUgZ2FtZXBhZCBwb2xsaW5nXG4gICAgdGhpcy5wb2xsR2FtZXBhZChkdCk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY2FuSW50ZXJhY3QoKSkgcmV0dXJuO1xuICAgIGlmICh0aGlzLmdwQ29vbGRvd24gPiAwKSB0aGlzLmdwQ29vbGRvd24gPSBNYXRoLm1heCgwLCB0aGlzLmdwQ29vbGRvd24gLSBkdCk7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgcGFkID0gcGFkcyAmJiBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBheGlzWCA9IHBhZC5heGVzWzBdIHx8IDA7XG4gICAgY29uc3QgZHBhZFJpZ2h0ID0gcGFkLmJ1dHRvbnNbMTVdPy5wcmVzc2VkO1xuICAgIGNvbnN0IGRwYWRMZWZ0ID0gcGFkLmJ1dHRvbnNbMTRdPy5wcmVzc2VkO1xuICAgIGNvbnN0IGRwYWRVcCA9IHBhZC5idXR0b25zWzEyXT8ucHJlc3NlZDtcbiAgICBjb25zdCBkcGFkRG93biA9IHBhZC5idXR0b25zWzEzXT8ucHJlc3NlZDtcblxuICAgIGlmICh0aGlzLmdwQ29vbGRvd24gPD0gMCkge1xuICAgICAgaWYgKGF4aXNYID4gMC41IHx8IGRwYWRSaWdodCB8fCBkcGFkVXApIHtcbiAgICAgICAgdGhpcy5zdGVwRGlhbCgxKTtcbiAgICAgICAgdGhpcy5ncENvb2xkb3duID0gMC4xODtcbiAgICAgIH0gZWxzZSBpZiAoYXhpc1ggPCAtMC41IHx8IGRwYWRMZWZ0IHx8IGRwYWREb3duKSB7XG4gICAgICAgIHRoaXMuc3RlcERpYWwoLTEpO1xuICAgICAgICB0aGlzLmdwQ29vbGRvd24gPSAwLjE4O1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHN1Ym1pdFByZXNzZWQgPSBCb29sZWFuKHBhZC5idXR0b25zWzBdPy5wcmVzc2VkKTtcbiAgICBpZiAoc3VibWl0UHJlc3NlZCAmJiAhdGhpcy5ncFN1Ym1pdEhlbGQpIHtcbiAgICAgIHRoaXMuc3VibWl0R3Vlc3MoKTtcbiAgICB9XG4gICAgdGhpcy5ncFN1Ym1pdEhlbGQgPSBzdWJtaXRQcmVzc2VkO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IHVuaXF1ZVJlbGljcyA9IE9iamVjdC5rZXlzKHRoaXMuc2F2ZS5yZWxpY0NvdW50cykubGVuZ3RoO1xuICAgIGNvbnN0IHRvdGFsUmVsaWNzID0gT2JqZWN0LnZhbHVlcyh0aGlzLnNhdmUucmVsaWNDb3VudHMpLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuTW9kZSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgYmVzdFNjb3JlOiB0aGlzLnNhdmUuYmVzdFNjb3JlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBjYXNlTnVtYmVyOiB0aGlzLmNhc2VOdW1iZXIsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgbXVsdGlwbGllcjogdGhpcy5nZXRNdWx0aXBsaWVyKCksXG4gICAgICBkaWFsVmFsdWU6IHRoaXMuZGlhbFZhbHVlLFxuICAgICAgbG9ja291dFJlbWFpbmluZzogTnVtYmVyKHRoaXMubG9ja291dFJlbWFpbmluZy50b0ZpeGVkKDIpKSxcbiAgICAgIGlzTXlzdGVyeTogdGhpcy5jdXJyZW50UHV6emxlID8gdGhpcy5jdXJyZW50UHV6emxlLmlzTXlzdGVyeSA6IGZhbHNlLFxuICAgICAgcmVsaWNzQ29sbGVjdGVkOiB0b3RhbFJlbGljcyxcbiAgICAgIHVuaXF1ZVJlbGljcyxcbiAgICAgIGVxdWF0aW9uOiB0aGlzLmN1cnJlbnRQdXp6bGUgPyBmb3JtYXRFcXVhdGlvbih0aGlzLmN1cnJlbnRQdXp6bGUsICc/JykgOiAnJyxcbiAgICAgIHRhcmdldEFuc3dlcjogdGhpcy5jdXJyZW50UHV6emxlID8gdGhpcy5jdXJyZW50UHV6emxlLnVua25vd25BbnN3ZXIgOiAwLFxuICAgICAga25vd25GYWN0b3I6IHRoaXMuY3VycmVudFB1enpsZSA/IHRoaXMuY3VycmVudFB1enpsZS5rbm93bkZhY3RvciA6IDAsXG4gICAgICB0YXJnZXRUb3RhbDogdGhpcy5jdXJyZW50UHV6emxlID8gdGhpcy5jdXJyZW50UHV6emxlLnRhcmdldFRvdGFsIDogMCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMuY29uc2VydmF0b3I/LnggPz8gMCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5jb25zZXJ2YXRvcj8ueSA/PyAwKSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNRbkIsTUFBTSxZQUFvQztBQUFBLElBQ3hDLFNBQVM7QUFBQSxJQUNULE1BQU07QUFBQSxJQUNOLFFBQVE7QUFBQSxJQUNSLE1BQU07QUFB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ZUFBZSxDQUFDLFlBQVk7QUFDMUIsdUJBQWU7QUFDZix5QkFBaUIsWUFBWTtBQUFBLE1BQy9CO0FBQUEsSUFDRixDQUFDO0FBRUQscUJBQWlCLE1BQU0sWUFBWTtBQUVuQyxVQUFNLFNBQXVDO0FBQUEsTUFDM0MsTUFBTSxlQUFBRSxRQUFPO0FBQUEsTUFDYixRQUFRO0FBQUEsTUFDUixpQkFBaUI7QUFBQSxNQUNqQixPQUFPO0FBQUEsUUFDTCxNQUFNLGVBQUFBLFFBQU8sTUFBTTtBQUFBLFFBQ25CLE9BQU8sT0FBTztBQUFBLFFBQ2QsUUFBUSxPQUFPO0FBQUEsUUFDZixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxRQUFRO0FBQUEsUUFDTixXQUFXO0FBQUEsUUFDWCxjQUFjO0FBQUEsTUFDaEI7QUFBQSxNQUNBLE9BQU8sQ0FBQyxVQUFVO0FBQUEsSUFDcEI7QUFFQSxtQkFBZSxJQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBR3JDLGlCQUFhLFFBQVEsaUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDL0QsUUFBRSxlQUFlO0FBQUEsSUFDbkIsQ0FBQztBQUdELFdBQU8sT0FBTztBQUFBLE1BQ1osSUFBSSxRQUFRO0FBQ1YsZUFBTyxXQUFXLGlCQUFpQjtBQUFBLE1BQ3JDO0FBQUEsTUFDQSxJQUFJLFNBQWlCO0FBQ25CLGNBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsY0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLHFCQUFXLGVBQWUsRUFBRTtBQUFBLFFBQzlCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLHNCQUFjLEtBQUssTUFBTTtBQUFBLE1BQzNCO0FBQUEsTUFDQSxTQUFTO0FBQ1Asc0JBQWMsS0FBSyxLQUFLO0FBQUEsTUFDMUI7QUFBQSxNQUNBLFFBQVEsT0FBZTtBQUNyQixtQkFBVyxhQUFhLE9BQU8sS0FBSztBQUFBLE1BQ3RDO0FBQUEsTUFDQSxjQUFjO0FBQ1osbUJBQVcsWUFBWTtBQUFBLE1BQ3pCO0FBQUEsTUFDQSxZQUFZO0FBQ1YsNkJBQXFCO0FBQUEsTUFDdkI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUs7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImF1ZGlvIiwgIlBoYXNlciJdCn0K
