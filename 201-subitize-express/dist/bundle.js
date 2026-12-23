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

  // ../tmp/pf-build-phaser-shim-5h3pSa/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-5h3pSa/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/subitizePatterns.ts
  function getPatternTextureKey(value, type) {
    return `pattern_${type}_${value}`;
  }
  function getDecomposition(value) {
    const clamped = Math.max(1, Math.min(10, Math.round(value)));
    const topRow = Math.min(5, clamped);
    const bottomRow = Math.max(0, clamped - 5);
    let equationText;
    if (clamped === 1) {
      equationText = "1 dot!";
    } else if (clamped <= 5) {
      equationText = `${clamped} dots!`;
    } else {
      equationText = `5 and ${bottomRow} make ${clamped}!`;
    }
    return {
      value: clamped,
      topRow,
      bottomRow,
      equationText
    };
  }
  var DOT_LAYOUTS = {
    1: [[0.5, 0.5]],
    2: [
      [0.28, 0.28],
      [0.72, 0.72]
    ],
    3: [
      [0.25, 0.25],
      [0.5, 0.5],
      [0.75, 0.75]
    ],
    4: [
      [0.28, 0.28],
      [0.72, 0.28],
      [0.28, 0.72],
      [0.72, 0.72]
    ],
    5: [
      [0.25, 0.25],
      [0.75, 0.25],
      [0.5, 0.5],
      [0.25, 0.75],
      [0.75, 0.75]
    ],
    6: [
      [0.28, 0.22],
      [0.72, 0.22],
      [0.28, 0.5],
      [0.72, 0.5],
      [0.28, 0.78],
      [0.72, 0.78]
    ],
    // 7 = 5 (left/top cluster) + 2
    7: [
      [0.22, 0.22],
      [0.5, 0.22],
      [0.78, 0.22],
      [0.36, 0.5],
      [0.64, 0.5],
      [0.32, 0.78],
      [0.68, 0.78]
    ],
    // 8 = 4 + 4
    8: [
      [0.2, 0.28],
      [0.4, 0.28],
      [0.6, 0.28],
      [0.8, 0.28],
      [0.2, 0.72],
      [0.4, 0.72],
      [0.6, 0.72],
      [0.8, 0.72]
    ],
    // 9 = 3x3
    9: [
      [0.22, 0.22],
      [0.5, 0.22],
      [0.78, 0.22],
      [0.22, 0.5],
      [0.5, 0.5],
      [0.78, 0.5],
      [0.22, 0.78],
      [0.5, 0.78],
      [0.78, 0.78]
    ],
    // 10 = 5 + 5
    10: [
      [0.14, 0.3],
      [0.32, 0.3],
      [0.5, 0.3],
      [0.68, 0.3],
      [0.86, 0.3],
      [0.14, 0.7],
      [0.32, 0.7],
      [0.5, 0.7],
      [0.68, 0.7],
      [0.86, 0.7]
    ]
  };
  function drawWoodenToken(ctx, cx, cy, r, fillHex, highlightHex) {
    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy + 2.5, r, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(72, 42, 18, 0.22)";
    ctx.fill();
    ctx.beginPath();
    ctx.arc(cx, cy, r, 0, Math.PI * 2);
    ctx.fillStyle = fillHex;
    ctx.fill();
    ctx.lineWidth = Math.max(2.5, r * 0.16);
    ctx.strokeStyle = "#4a2b14";
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(cx - r * 0.28, cy - r * 0.28, r * 0.26, 0, Math.PI * 2);
    ctx.fillStyle = highlightHex;
    ctx.fill();
    ctx.restore();
  }
  function drawDotsPattern(ctx, size, value) {
    const coords = DOT_LAYOUTS[value] || DOT_LAYOUTS[1];
    const pad = size * 0.1;
    const inner = size - pad * 2;
    const radius = value <= 4 ? size * 0.125 : value <= 6 ? size * 0.105 : value <= 9 ? size * 0.088 : size * 0.074;
    coords.forEach(([nx, ny], idx) => {
      const cx = pad + nx * inner;
      const cy = pad + ny * inner;
      const isSecondGroup = value === 10 && idx >= 5 || value === 7 && idx >= 5;
      const fill = isSecondGroup ? "#2f82c4" : "#d64538";
      const hi = isSecondGroup ? "#88c6f7" : "#ff9c8f";
      drawWoodenToken(ctx, cx, cy, radius, fill, hi);
    });
  }
  function drawTenFramePattern(ctx, size, value) {
    const cols = 5;
    const rows = 2;
    const frameW = size * 0.88;
    const frameH = frameW * (rows / cols);
    const startX = (size - frameW) / 2;
    const startY = (size - frameH) / 2;
    const cellW = frameW / cols;
    const cellH = frameH / rows;
    ctx.save();
    ctx.fillStyle = "#fffaf0";
    ctx.strokeStyle = "#5a3519";
    ctx.lineWidth = 4.5;
    roundRect(ctx, startX - 4, startY - 4, frameW + 8, frameH + 8, 10);
    ctx.fill();
    ctx.stroke();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#7c4e28";
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const x = startX + c * cellW;
        const y = startY + r * cellH;
        ctx.strokeRect(x, y, cellW, cellH);
        const idx = r * cols + c;
        if (idx < value) {
          const isBottom = r === 1;
          drawWoodenToken(
            ctx,
            x + cellW / 2,
            y + cellH / 2,
            cellW * 0.34,
            isBottom ? "#2f82c4" : "#d64538",
            isBottom ? "#88c6f7" : "#ff9c8f"
          );
        }
      }
    }
    ctx.restore();
  }
  function drawSingleHand(ctx, cx, cy, scale, fingersUp, mirror) {
    ctx.save();
    ctx.translate(cx, cy);
    if (mirror) ctx.scale(-1, 1);
    ctx.scale(scale, scale);
    const skinFill = "#f7c58e";
    const skinShadow = "#e6a563";
    const outline = "#4a2b14";
    const up = {
      thumb: fingersUp >= 5,
      index: fingersUp >= 1,
      middle: fingersUp >= 2,
      ring: fingersUp >= 3,
      pinky: fingersUp >= 4
    };
    ctx.lineJoin = "round";
    ctx.lineCap = "round";
    const drawFinger = (x, y, w, h, angle, raised) => {
      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(angle);
      ctx.fillStyle = raised ? skinFill : skinShadow;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 4.5;
      if (raised) {
        roundRect(ctx, -w / 2, -h, w, h + 10, w / 2);
        ctx.fill();
        ctx.stroke();
        ctx.fillStyle = "#ffe5c4";
        ctx.beginPath();
        ctx.ellipse(0, -h + w * 0.45, w * 0.25, w * 0.2, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };
    drawFinger(-24, -14, 17, 54, -0.1, up.index);
    drawFinger(-6, -18, 17, 60, -0.02, up.middle);
    drawFinger(12, -16, 17, 54, 0.06, up.ring);
    drawFinger(28, -8, 15, 42, 0.16, up.pinky);
    if (up.thumb) {
      drawFinger(-38, 14, 17, 40, -0.78, true);
    }
    ctx.fillStyle = skinFill;
    ctx.strokeStyle = outline;
    ctx.lineWidth = 4.5;
    roundRect(ctx, -36, -18, 72, 62, 22);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = "#3888c4";
    roundRect(ctx, -26, 36, 52, 16, 6);
    ctx.fill();
    ctx.stroke();
    const drawCurled = (x, y, w) => {
      ctx.fillStyle = skinShadow;
      ctx.strokeStyle = outline;
      ctx.lineWidth = 4;
      roundRect(ctx, x - w / 2, y - 10, w, 24, w / 2);
      ctx.fill();
      ctx.stroke();
    };
    if (!up.index) drawCurled(-22, -6, 16);
    if (!up.middle) drawCurled(-5, -6, 16);
    if (!up.ring) drawCurled(12, -6, 16);
    if (!up.pinky) drawCurled(27, -2, 14);
    if (!up.thumb) {
      ctx.save();
      ctx.translate(-22, 16);
      ctx.rotate(0.5);
      drawCurled(0, 0, 16);
      ctx.restore();
    }
    ctx.restore();
  }
  function drawFingersPattern(ctx, size, value) {
    if (value <= 5) {
      drawSingleHand(ctx, size * 0.5, size * 0.58, size / 180 * 0.96, value, false);
    } else {
      const s = size / 180 * 0.62;
      drawSingleHand(ctx, size * 0.29, size * 0.58, s, 5, false);
      drawSingleHand(ctx, size * 0.71, size * 0.58, s, value - 5, true);
    }
  }
  function roundRect(ctx, x, y, w, h, r) {
    const rr = Math.min(r, w / 2, h / 2);
    ctx.beginPath();
    ctx.moveTo(x + rr, y);
    ctx.arcTo(x + w, y, x + w, y + h, rr);
    ctx.arcTo(x + w, y + h, x, y + h, rr);
    ctx.arcTo(x, y + h, x, y, rr);
    ctx.arcTo(x, y, x + w, y, rr);
    ctx.closePath();
  }
  function generateAllPatternTextures(scene) {
    const size = 192;
    const types = ["dots", "tenframe", "fingers"];
    for (const type of types) {
      for (let v = 1; v <= 10; v++) {
        const key = getPatternTextureKey(v, type);
        if (scene.textures.exists(key)) continue;
        const canvasTex = scene.textures.createCanvas(key, size, size);
        if (!canvasTex) continue;
        const ctx = canvasTex.getContext();
        ctx.clearRect(0, 0, size, size);
        if (type === "dots") {
          drawDotsPattern(ctx, size, v);
        } else if (type === "tenframe") {
          drawTenFramePattern(ctx, size, v);
        } else {
          drawFingersPattern(ctx, size, v);
        }
        canvasTex.refresh();
      }
    }
  }
  function generateParticleTextures(scene) {
    if (!scene.textures.exists("fx_star")) {
      const tex = scene.textures.createCanvas("fx_star", 48, 48);
      if (tex) {
        const ctx = tex.getContext();
        ctx.translate(24, 24);
        ctx.beginPath();
        for (let i = 0; i < 10; i++) {
          const rad = i % 2 === 0 ? 20 : 9;
          const ang = i * Math.PI / 5 - Math.PI / 2;
          const px = Math.cos(ang) * rad;
          const py = Math.sin(ang) * rad;
          if (i === 0) ctx.moveTo(px, py);
          else ctx.lineTo(px, py);
        }
        ctx.closePath();
        ctx.fillStyle = "#fff5b8";
        ctx.fill();
        ctx.lineWidth = 2.5;
        ctx.strokeStyle = "#c47b16";
        ctx.stroke();
        tex.refresh();
      }
    }
    if (!scene.textures.exists("fx_puff")) {
      const tex = scene.textures.createCanvas("fx_puff", 64, 64);
      if (tex) {
        const ctx = tex.getContext();
        const grad = ctx.createRadialGradient(32, 32, 4, 32, 32, 28);
        grad.addColorStop(0, "rgba(255, 252, 245, 0.95)");
        grad.addColorStop(0.65, "rgba(255, 248, 235, 0.6)");
        grad.addColorStop(1, "rgba(255, 248, 235, 0)");
        ctx.fillStyle = grad;
        ctx.beginPath();
        ctx.arc(32, 32, 28, 0, Math.PI * 2);
        ctx.fill();
        tex.refresh();
      }
    }
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      const cx = width / 2;
      const cy = height / 2;
      this.cameras.main.setBackgroundColor("#f3d7a3");
      const title = this.add.text(cx, cy - 28, "SUBITIZE EXPRESS", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "36px",
        color: "#5a3114"
      }).setOrigin(0.5);
      const barBg = this.add.rectangle(cx, cy + 20, 260, 18, 14201722).setStrokeStyle(3, 5910804);
      const barFill = this.add.rectangle(cx - 126, cy + 20, 4, 12, 14239803).setOrigin(0, 0.5);
      this.load.on("progress", (p) => {
        barFill.width = Math.max(4, 252 * p);
      });
      this.load.once("complete", () => {
        title.destroy();
        barBg.destroy();
        barFill.destroy();
      });
      this.load.image("station_bg", "assets/backgrounds/station_bg.png");
      this.load.spritesheet("stationmaster", "assets/sprites/stationmaster_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.image("locomotive", "assets/sprites/locomotive.png");
      this.load.image("train_car", "assets/sprites/train_car.png");
      this.load.image("crate_wood", "assets/sprites/crate_wood.png");
      this.load.image("crate_rainbow", "assets/sprites/crate_rainbow.png");
      this.load.audio("bgm_station", "assets/audio/station_bgm.mp3");
      this.load.audio("sfx_clack", "assets/audio/clack.wav");
      this.load.audio("sfx_whistle", "assets/audio/whistle.wav");
      this.load.audio("sfx_chime", "assets/audio/chime.wav");
      this.load.audio("sfx_rainbow", "assets/audio/rainbow.wav");
      this.load.audio("sfx_derail", "assets/audio/derail.wav");
      this.load.audio("sfx_chug", "assets/audio/chug.wav");
      this.load.audio("sfx_ui_tap", "assets/audio/ui_tap.wav");
      this.load.audio("sfx_level_up", "assets/audio/level_up.wav");
    }
    create() {
      generateAllPatternTextures(this);
      generateParticleTextures(this);
      const startStation = () => {
        this.scene.start("StationScene");
      };
      if (typeof document !== "undefined" && document.fonts?.ready) {
        Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]).then(startStation);
      } else {
        startStation();
      }
    }
  };

  // src/scenes/StationScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var AudioManager = class {
    scene;
    bgm = null;
    muted = false;
    unlocked = false;
    constructor(scene, initialMuted = false) {
      this.scene = scene;
      this.muted = initialMuted;
      this.scene.sound.mute = initialMuted;
    }
    unlockAndStartBgm() {
      this.unlocked = true;
      const soundMgr = this.scene.sound;
      if (soundMgr?.context && soundMgr.context.state === "suspended") {
        soundMgr.context.resume().catch(() => {
        });
      }
      this.ensureBgmPlaying();
    }
    ensureBgmPlaying() {
      if (!this.unlocked) return;
      if (!this.scene.cache.audio.exists("bgm_station")) return;
      if (!this.bgm) {
        this.bgm = this.scene.sound.add("bgm_station", {
          loop: true,
          volume: 0.34
        });
      }
      if (!this.bgm.isPlaying) {
        try {
          this.bgm.play();
        } catch {
        }
      }
    }
    setMuted(muted) {
      this.muted = muted;
      this.scene.sound.mute = muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      if (!this.muted) {
        this.unlockAndStartBgm();
        this.playUiTap();
      }
      return this.muted;
    }
    isMuted() {
      return this.muted;
    }
    playClack() {
      this.playSfx("sfx_clack", 0.65);
    }
    playWhistle() {
      this.playSfx("sfx_whistle", 0.52);
    }
    playChime(streak = 0) {
      const detune = Math.min(streak, 8) * 65;
      this.playSfx("sfx_chime", 0.6, detune);
    }
    playRainbow() {
      this.playSfx("sfx_rainbow", 0.68);
    }
    playDerail() {
      this.playSfx("sfx_derail", 0.55);
    }
    playChug() {
      this.playSfx("sfx_chug", 0.55);
    }
    playUiTap() {
      this.playSfx("sfx_ui_tap", 0.5);
    }
    playLevelUp() {
      this.playSfx("sfx_level_up", 0.62);
    }
    playSfx(key, volume, detune = 0) {
      if (this.muted || !this.unlocked) return;
      if (!this.scene.cache.audio.exists(key)) return;
      try {
        this.scene.sound.play(key, { volume, detune });
      } catch {
      }
    }
    destroy() {
      if (this.bgm) {
        this.bgm.stop();
        this.bgm.destroy();
        this.bgm = null;
      }
    }
  };

  // src/levels.ts
  var BASE_LEVELS = [
    {
      level: 1,
      name: "Morning Local",
      minNum: 1,
      maxNum: 4,
      targetCrates: 8,
      beltSpeed: 0.088,
      spawnInterval: 4.1,
      maxOnBelt: 2,
      patterns: ["dots", "tenframe"],
      rainbowChance: 0.16
    },
    {
      level: 2,
      name: "Sunny Branch",
      minNum: 1,
      maxNum: 5,
      targetCrates: 10,
      beltSpeed: 0.102,
      spawnInterval: 3.7,
      maxOnBelt: 3,
      patterns: ["dots", "tenframe", "fingers"],
      rainbowChance: 0.16
    },
    {
      level: 3,
      name: "Meadow Express",
      minNum: 1,
      maxNum: 6,
      targetCrates: 12,
      beltSpeed: 0.112,
      spawnInterval: 3.4,
      maxOnBelt: 3,
      patterns: ["dots", "tenframe", "fingers"],
      rainbowChance: 0.18
    },
    {
      level: 4,
      name: "Timber Flyer",
      minNum: 1,
      maxNum: 8,
      targetCrates: 14,
      beltSpeed: 0.122,
      spawnInterval: 3.15,
      maxOnBelt: 3,
      patterns: ["dots", "tenframe", "fingers"],
      rainbowChance: 0.18
    },
    {
      level: 5,
      name: "Subitize Express",
      minNum: 1,
      maxNum: 10,
      targetCrates: 16,
      beltSpeed: 0.132,
      spawnInterval: 2.95,
      maxOnBelt: 4,
      patterns: ["dots", "tenframe", "fingers"],
      rainbowChance: 0.2
    }
  ];
  function getLevelConfig(level) {
    const idx = Math.max(1, Math.floor(level));
    if (idx <= BASE_LEVELS.length) {
      return BASE_LEVELS[idx - 1];
    }
    const extra = idx - BASE_LEVELS.length;
    return {
      level: idx,
      name: `Golden Limited ${idx}`,
      minNum: 1,
      maxNum: 10,
      targetCrates: 16 + Math.min(extra * 2, 10),
      beltSpeed: Math.min(0.132 + extra * 0.012, 0.21),
      spawnInterval: Math.max(2.95 - extra * 0.18, 1.9),
      maxOnBelt: 4,
      patterns: ["dots", "tenframe", "fingers"],
      rainbowChance: 0.22
    };
  }
  var CAR_COLORS = [
    14239803,
    // 1: Barn Red
    15108654,
    // 2: Honey Orange
    14463274,
    // 3: Sunbeam Gold
    5153624,
    // 4: Leaf Green
    3705028,
    // 5: Sky Blue
    8084664,
    // 6: Storybook Plum
    13917062,
    // 7: Berry Rose
    2923666,
    // 8: Teal Pine
    13200187,
    // 9: Copper Rust
    4613032
    // 10: Conductor Navy
  ];

  // src/platform.ts
  var SAVE_KEY = "subitize_express_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestLevel: 1,
    bestStreak: 0,
    muted: false
  };
  var memoryFallback = /* @__PURE__ */ new Map();
  function readLocalFallback(key) {
    try {
      const raw = window.localStorage.getItem(key);
      if (raw != null) return JSON.parse(raw);
    } catch {
    }
    const mem = memoryFallback.get(key);
    if (mem != null) {
      try {
        return JSON.parse(mem);
      } catch {
        return null;
      }
    }
    return null;
  }
  function writeLocalFallback(key, value) {
    const serialized = JSON.stringify(value);
    memoryFallback.set(key, serialized);
    try {
      window.localStorage.setItem(key, serialized);
    } catch {
    }
  }
  function hydrateSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE };
    }
    const obj = raw;
    return {
      schemaVersion: DEFAULT_SAVE.schemaVersion,
      highScore: Number.isFinite(obj.highScore) ? Math.max(0, Number(obj.highScore)) : 0,
      bestLevel: Number.isFinite(obj.bestLevel) ? Math.max(1, Number(obj.bestLevel)) : 1,
      bestStreak: Number.isFinite(obj.bestStreak) ? Math.max(0, Number(obj.bestStreak)) : 0,
      muted: typeof obj.muted === "boolean" ? obj.muted : false
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage?.get) {
      try {
        const timeout = new Promise((resolve) => setTimeout(() => resolve(null), 600));
        const raw = await Promise.race([storage.get(SAVE_KEY, null), timeout]);
        return hydrateSave(raw);
      } catch {
        return { ...DEFAULT_SAVE };
      }
    }
    return hydrateSave(readLocalFallback(SAVE_KEY));
  }
  function persistSaveData(data) {
    const clean = hydrateSave(data);
    const storage = window.pillowfort?.storage;
    if (storage?.set) {
      storage.set(SAVE_KEY, clean).catch(() => {
      });
    } else {
      writeLocalFallback(SAVE_KEY, clean);
    }
  }
  function registerAutoSave(collector) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({ [SAVE_KEY]: hydrateSave(collector()) }),
        { intervalMs: 1e4 }
      );
    }
    return () => {
    };
  }
  function hidePlatformGamepad() {
    try {
      window.pillowfort?.gamepad?.hide?.();
    } catch {
    }
  }
  function triggerHaptic(ms = 12) {
    try {
      if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
        navigator.vibrate(ms);
      }
    } catch {
    }
  }
  function isCoarsePointer() {
    try {
      return window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
    } catch {
      return false;
    }
  }

  // src/scenes/StationScene.ts
  var StationScene = class extends import_phaser2.default.Scene {
    // Core state
    screen = "title";
    subState = "running";
    paused = false;
    saveData = { ...DEFAULT_SAVE };
    audio;
    unsubscribeAutoSave = () => {
    };
    // Run stats
    level = 1;
    levelConfig = getLevelConfig(1);
    score = 0;
    lives = 5;
    maxLives = 5;
    streak = 0;
    maxStreak = 0;
    attempts = 0;
    correctCount = 0;
    cratesLoaded = 0;
    // Conveyor & simulation state
    crates = [];
    nextCrateId = 1;
    spawnTimer = 0;
    elapsedTime = 0;
    beltScroll = 0;
    lastSpawnValue = -1;
    selectedCar = 1;
    replayTimer = 0;
    departTimer = 0;
    steamTimer = 0;
    stationmasterPose = 0;
    stationmasterPoseTimer = 0;
    gamepadCooldown = 0;
    trainOffsetX = 0;
    // Layout
    layout;
    resizeHandler;
    // Display groups & objects
    bgImage;
    conveyorGfx;
    tracksGfx;
    activePointerGfx;
    trainRoot;
    locomotiveSprite;
    carSlots = [];
    stationmaster;
    fxLayer;
    // HUD objects
    hudContainer;
    hudBgGfx;
    hudLevelText;
    hudProgBarBg;
    hudProgBarFill;
    hudProgText;
    hudScoreText;
    hudStreakText;
    hudTicketsGfx;
    muteBtnContainer;
    muteBtnText;
    // Overlays
    titleOverlay;
    replayOverlay;
    levelBanner;
    gameOverOverlay;
    // Keyboard
    keyHandler;
    constructor() {
      super({ key: "StationScene" });
    }
    init() {
      this.screen = "title";
      this.subState = "running";
      this.paused = false;
      this.level = 1;
      this.levelConfig = getLevelConfig(1);
      this.score = 0;
      this.lives = this.maxLives;
      this.streak = 0;
      this.maxStreak = 0;
      this.attempts = 0;
      this.correctCount = 0;
      this.cratesLoaded = 0;
      this.crates = [];
      this.carSlots = [];
      this.nextCrateId = 1;
      this.spawnTimer = 0;
      this.elapsedTime = 0;
      this.beltScroll = 0;
      this.lastSpawnValue = -1;
      this.selectedCar = 1;
      this.replayTimer = 0;
      this.departTimer = 0;
      this.steamTimer = 0;
      this.stationmasterPose = 0;
      this.stationmasterPoseTimer = 0;
      this.trainOffsetX = 0;
    }
    create() {
      hidePlatformGamepad();
      this.audio = new AudioManager(this, this.saveData.muted);
      this.computeLayout(this.scale.width, this.scale.height);
      this.bgImage = this.add.image(0, 0, "station_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.conveyorGfx = this.add.graphics().setDepth(10);
      this.tracksGfx = this.add.graphics().setDepth(12);
      this.activePointerGfx = this.add.graphics().setDepth(35);
      this.trainRoot = this.add.container(0, 0).setDepth(20);
      this.locomotiveSprite = this.add.image(0, 0, "locomotive").setOrigin(0.5, 0.88);
      this.trainRoot.add(this.locomotiveSprite);
      this.stationmaster = this.add.sprite(0, 0, "stationmaster", 0).setOrigin(0.5, 0.94).setDepth(28);
      this.fxLayer = this.add.container(0, 0).setDepth(45);
      this.createHud();
      this.createTitleOverlay();
      this.createReplayOverlay();
      this.createLevelBanner();
      this.createGameOverOverlay();
      this.rebuildTrainCars();
      this.applyLayout();
      this.refreshHud();
      this.setScreen("title");
      loadSaveData().then((loaded) => {
        if (!this.scene || !this.scene.isActive()) return;
        this.saveData = loaded;
        this.audio.setMuted(loaded.muted);
        this.updateMuteVisual();
        this.refreshHud();
      });
      this.unsubscribeAutoSave = registerAutoSave(() => ({
        ...this.saveData,
        highScore: Math.max(this.saveData.highScore, this.score),
        bestLevel: Math.max(this.saveData.bestLevel, this.level),
        bestStreak: Math.max(this.saveData.bestStreak, this.maxStreak),
        muted: this.audio.isMuted()
      }));
      this.keyHandler = (ev) => this.handleKeyDown(ev);
      window.addEventListener("keydown", this.keyHandler);
      this.resizeHandler = (gameSize) => {
        this.computeLayout(gameSize.width, gameSize.height);
        this.applyLayout();
        this.rebuildOverlaysForResize();
      };
      this.scale.on("resize", this.resizeHandler);
      this.registerGameHandle();
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.resizeHandler);
        window.removeEventListener("keydown", this.keyHandler);
        this.unsubscribeAutoSave();
        this.audio.destroy();
      });
    }
    computeLayout(width, height) {
      const W = Math.max(320, width);
      const H = Math.max(280, height);
      const isCompact = H < 500 || W < 900;
      const hudH = import_phaser2.default.Math.Clamp(H * 0.135, 50, 72);
      const beltLeft = Math.max(24, W * 0.045);
      const beltRight = W * 0.78;
      const crateSize = import_phaser2.default.Math.Clamp(Math.min(H * 0.165, (beltRight - beltLeft) * 0.16), 54, 108);
      const beltY = hudH + crateSize * 1.12 + (isCompact ? 10 : 18);
      const beltH = Math.max(18, crateSize * 0.26);
      const stationmasterX = W * 0.895;
      const stationmasterScale = import_phaser2.default.Math.Clamp(H * 0.27 / 315, 0.24, 0.5);
      const stationmasterY = Math.max(hudH + 315 * stationmasterScale + 12, beltY + beltH * 0.5 + 32);
      const tracksTop = Math.max(beltY + beltH * 0.65 + (isCompact ? 12 : 22), H * 0.52);
      const tracksBottom = H - (isCompact ? 10 : 18);
      this.layout = {
        W,
        H,
        isCompact,
        hudH,
        beltLeft,
        beltRight,
        beltY,
        beltH,
        crateSize,
        stationmasterX,
        stationmasterY,
        stationmasterScale,
        tracksTop,
        tracksBottom
      };
    }
    applyLayout() {
      const { W, H, stationmasterX, stationmasterY, stationmasterScale } = this.layout;
      const bgScale = Math.max(W / 2048, H / 1024);
      this.bgImage.setPosition(W / 2, H / 2).setScale(bgScale);
      this.stationmaster.setPosition(stationmasterX, stationmasterY).setScale(stationmasterScale);
      this.layoutTrainCars();
      this.drawTracks();
      this.drawConveyor();
      this.updateCratePositions();
      this.layoutHud();
    }
    createHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(60);
      this.hudBgGfx = this.add.graphics();
      this.hudContainer.add(this.hudBgGfx);
      this.hudLevelText = this.add.text(0, 0, "LVL 1 \xB7 Morning Local", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#5a3114"
      }).setOrigin(0, 0.5);
      this.hudProgBarBg = this.add.rectangle(0, 0, 140, 14, 13938296).setOrigin(0, 0.5);
      this.hudProgBarBg.setStrokeStyle(2, 5910804);
      this.hudProgBarFill = this.add.rectangle(0, 0, 4, 10, 5153624).setOrigin(0, 0.5);
      this.hudProgText = this.add.text(0, 0, "0 / 8", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#5a3114",
        fontStyle: "bold"
      }).setOrigin(0, 0.5);
      this.hudScoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "24px",
        color: "#5a3114"
      }).setOrigin(0.5, 0.5);
      this.hudStreakText = this.add.text(0, 0, "STREAK 0 \xB7 100%", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#8f4717",
        fontStyle: "bold"
      }).setOrigin(0.5, 0.5);
      this.hudTicketsGfx = this.add.graphics();
      this.muteBtnContainer = this.add.container(0, 0);
      const muteBg = this.add.graphics();
      muteBg.fillStyle(16312001, 1);
      muteBg.fillRoundedRect(-22, -22, 44, 44, 10);
      muteBg.lineStyle(3, 5910804, 1);
      muteBg.strokeRoundedRect(-22, -22, 44, 44, 10);
      this.muteBtnText = this.add.text(0, 0, "SFX", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "15px",
        color: "#5a3114"
      }).setOrigin(0.5);
      const muteZone = this.add.zone(0, 0, 46, 46).setInteractive({ useHandCursor: true }).on("pointerdown", () => {
        const muted = this.audio.toggleMute();
        this.saveData.muted = muted;
        persistSaveData(this.saveData);
        this.updateMuteVisual();
      });
      this.muteBtnContainer.add([muteBg, this.muteBtnText, muteZone]);
      this.hudContainer.add([
        this.hudLevelText,
        this.hudProgBarBg,
        this.hudProgBarFill,
        this.hudProgText,
        this.hudScoreText,
        this.hudStreakText,
        this.hudTicketsGfx,
        this.muteBtnContainer
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
    }
    layoutHud() {
      const { W, hudH, isCompact } = this.layout;
      const padX = isCompact ? 12 : 18;
      const leftSafe = W < 920 ? 54 : padX;
      const barY = 8;
      const plateH = hudH - 14;
      const midY = barY + plateH / 2;
      this.hudBgGfx.clear();
      const leftW = Math.min(isCompact ? 220 : 290, W * 0.34);
      this.drawWoodPlate(this.hudBgGfx, leftSafe, barY, leftW, plateH, 12);
      this.hudLevelText.setFontSize(isCompact ? "15px" : "19px").setPosition(leftSafe + 12, barY + plateH * 0.32);
      const progW = Math.max(70, leftW - 76);
      this.hudProgBarBg.setPosition(leftSafe + 12, barY + plateH * 0.72);
      this.hudProgBarBg.setSize(progW, isCompact ? 10 : 12);
      this.hudProgBarFill.setPosition(leftSafe + 14, barY + plateH * 0.72);
      this.hudProgBarFill.height = isCompact ? 6 : 8;
      this.hudProgText.setFontSize(isCompact ? "12px" : "14px").setPosition(leftSafe + 18 + progW, barY + plateH * 0.72);
      const centerW = Math.min(isCompact ? 175 : 230, W * 0.28);
      const centerX = W / 2 - centerW / 2;
      if (centerX > leftSafe + leftW + 8) {
        this.drawWoodPlate(this.hudBgGfx, centerX, barY, centerW, plateH, 12);
        this.hudScoreText.setFontSize(isCompact ? "18px" : "23px").setPosition(W / 2, barY + plateH * 0.34);
        this.hudStreakText.setFontSize(isCompact ? "11px" : "13px").setPosition(W / 2, barY + plateH * 0.73);
      } else {
        const shiftedX = leftSafe + leftW + 8;
        this.drawWoodPlate(this.hudBgGfx, shiftedX, barY, centerW, plateH, 12);
        this.hudScoreText.setFontSize(isCompact ? "17px" : "21px").setPosition(shiftedX + centerW / 2, barY + plateH * 0.34);
        this.hudStreakText.setFontSize(isCompact ? "11px" : "13px").setPosition(shiftedX + centerW / 2, barY + plateH * 0.73);
      }
      const muteX = W - padX - 22;
      this.muteBtnContainer.setPosition(muteX, midY);
      const ticketPlateW = isCompact ? 124 : 158;
      const ticketPlateX = muteX - 28 - ticketPlateW;
      this.drawWoodPlate(this.hudBgGfx, ticketPlateX, barY, ticketPlateW, plateH, 12);
      this.drawTickets(ticketPlateX, barY, ticketPlateW, plateH);
      this.refreshHud();
    }
    drawWoodPlate(g, x, y, w, h, r) {
      g.fillStyle(4860692, 0.22);
      g.fillRoundedRect(x, y + 3, w, h, r);
      g.fillStyle(16642774, 0.96);
      g.fillRoundedRect(x, y, w, h, r);
      g.lineStyle(3, 7028251, 1);
      g.strokeRoundedRect(x, y, w, h, r);
    }
    drawTickets(x, y, w, h) {
      this.hudTicketsGfx.clear();
      const count = this.maxLives;
      const gap = w / (count + 0.8);
      const tw = Math.min(20, gap * 0.72);
      const th = Math.min(26, h * 0.56);
      const startX = x + (w - (count - 1) * gap) / 2;
      const cy = y + h / 2;
      for (let i = 0; i < count; i++) {
        const tx = startX + i * gap;
        const active = i < this.lives;
        this.hudTicketsGfx.fillStyle(active ? 15906601 : 13349771, active ? 1 : 0.55);
        this.hudTicketsGfx.fillRoundedRect(tx - tw / 2, cy - th / 2, tw, th, 4);
        this.hudTicketsGfx.lineStyle(2, active ? 5910804 : 9401424, 1);
        this.hudTicketsGfx.strokeRoundedRect(tx - tw / 2, cy - th / 2, tw, th, 4);
        if (active) {
          this.hudTicketsGfx.fillStyle(16774338, 1);
          this.hudTicketsGfx.fillCircle(tx, cy, Math.max(2.5, tw * 0.2));
        }
      }
    }
    updateMuteVisual() {
      const muted = this.audio.isMuted();
      this.muteBtnText.setText(muted ? "OFF" : "SFX");
      this.muteBtnText.setColor(muted ? "#9b5a3c" : "#2d7a3e");
    }
    refreshHud() {
      const { isCompact } = this.layout;
      const levelLabel = isCompact ? `LVL ${this.level}` : `LVL ${this.level} \xB7 ${this.levelConfig.name}`;
      this.hudLevelText.setText(levelLabel);
      const ratio = import_phaser2.default.Math.Clamp(this.cratesLoaded / Math.max(1, this.levelConfig.targetCrates), 0, 1);
      this.hudProgBarFill.width = Math.max(4, (this.hudProgBarBg.width - 4) * ratio);
      this.hudProgText.setText(`${this.cratesLoaded}/${this.levelConfig.targetCrates}`);
      this.hudScoreText.setText(`SCORE ${this.score}`);
      const acc = this.getAccuracy();
      this.hudStreakText.setText(`STREAK ${this.streak} \xB7 ${acc}%`);
      const { W, hudH } = this.layout;
      const padX = isCompact ? 12 : 18;
      const muteX = W - padX - 22;
      const ticketPlateW = isCompact ? 124 : 158;
      const ticketPlateX = muteX - 28 - ticketPlateW;
      this.drawTickets(ticketPlateX, 8, ticketPlateW, hudH - 14);
    }
    getAccuracy() {
      if (this.attempts === 0) return 100;
      return Math.round(this.correctCount / this.attempts * 100);
    }
    rebuildTrainCars() {
      for (const slot of this.carSlots) {
        slot.container.destroy(true);
      }
      this.carSlots = [];
      const maxNum = this.levelConfig.maxNum;
      for (let num = 1; num <= maxNum; num++) {
        const container = this.add.container(0, 0);
        const carSprite = this.add.image(0, 0, "train_car").setOrigin(0.5, 0.85);
        const bannerGfx = this.add.graphics();
        const switchGfx = this.add.graphics();
        const selectRing = this.add.graphics();
        const cargoGroup = this.add.container(0, 0);
        const numText = this.add.text(0, 0, `${num}`, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "36px",
          color: "#ffffff",
          stroke: "#4a2b14",
          strokeThickness: 6
        }).setOrigin(0.5, 0.5);
        const hitZone = this.add.zone(0, 0, 100, 100).setInteractive({ useHandCursor: true }).on("pointerdown", () => {
          this.audio.unlockAndStartBgm();
          if (this.screen === "playing" && this.subState === "running") {
            this.selectedCar = num;
            this.routeActiveCrateToCar(num);
          }
        }).on("pointerover", () => {
          if (this.screen === "playing" && this.subState === "running") {
            this.selectedCar = num;
            this.drawCarSelectionRings();
          }
        });
        container.add([cargoGroup, carSprite, bannerGfx, numText, switchGfx, selectRing, hitZone]);
        this.trainRoot.add(container);
        this.carSlots.push({
          carNumber: num,
          row: 0,
          col: num - 1,
          baseX: 0,
          baseY: 0,
          width: 100,
          height: 80,
          loadedCount: 0,
          container,
          carSprite,
          bannerGfx,
          numText,
          switchGfx,
          switchAngle: -0.35,
          selectRing,
          cargoGroup,
          hitZone
        });
      }
      this.selectedCar = import_phaser2.default.Math.Clamp(this.selectedCar, 1, maxNum);
      this.layoutTrainCars();
    }
    layoutTrainCars() {
      const { W, tracksTop, tracksBottom, isCompact } = this.layout;
      const count = this.carSlots.length;
      if (count === 0) return;
      const useTwoRows = count > 5;
      const row0Count = useTwoRows ? 5 : count;
      const row1Count = useTwoRows ? count - 5 : 0;
      const availH = Math.max(120, tracksBottom - tracksTop);
      const padX = Math.max(18, W * 0.035);
      const locoSlotFactor = 1.18;
      const maxColsRow0 = row0Count + locoSlotFactor;
      const usableW = W - padX * 2;
      const carSlotW = Math.min(usableW / maxColsRow0, isCompact ? 132 : 178);
      const rowH = useTwoRows ? availH * 0.48 : availH * 0.82;
      const carScale = Math.min(carSlotW * 1.18 / 305, rowH * 0.85 / 170);
      const row0Y = useTwoRows ? tracksTop + availH * 0.44 : tracksTop + availH * 0.72;
      const row1Y = tracksTop + availH * 0.92;
      const row0TotalW = row0Count * carSlotW + carSlotW * locoSlotFactor;
      const row0StartX = (W - row0TotalW) / 2 + carSlotW * 0.5;
      const row1TotalW = row1Count * carSlotW;
      const row1StartX = (W - row1TotalW) / 2 + carSlotW * 0.5;
      for (const slot of this.carSlots) {
        const isRow1 = useTwoRows && slot.carNumber > 5;
        slot.row = isRow1 ? 1 : 0;
        slot.col = isRow1 ? slot.carNumber - 6 : slot.carNumber - 1;
        slot.baseX = isRow1 ? row1StartX + slot.col * carSlotW : row0StartX + slot.col * carSlotW;
        slot.baseY = isRow1 ? row1Y : row0Y;
        slot.width = carSlotW * 0.92;
        slot.height = rowH * 0.82;
        slot.container.setPosition(slot.baseX, slot.baseY);
        slot.carSprite.setScale(carScale);
        const panelW = 225 * carScale;
        const panelH = 82 * carScale;
        const panelY = -88 * carScale;
        const color = CAR_COLORS[(slot.carNumber - 1) % CAR_COLORS.length];
        slot.bannerGfx.clear();
        slot.bannerGfx.fillStyle(color, 1);
        slot.bannerGfx.fillRoundedRect(-panelW * 0.44, panelY - panelH * 0.42, panelW * 0.88, panelH * 0.84, 10);
        slot.bannerGfx.lineStyle(2.5, 4860692, 0.9);
        slot.bannerGfx.strokeRoundedRect(-panelW * 0.44, panelY - panelH * 0.42, panelW * 0.88, panelH * 0.84, 10);
        const fontSize = Math.round(import_phaser2.default.Math.Clamp(panelH * 0.72, 22, 46));
        slot.numText.setFontSize(`${fontSize}px`).setPosition(0, panelY + 1);
        this.drawSwitchLever(slot, carScale);
        const hitW = Math.max(54, carSlotW * 0.94);
        const hitH = Math.max(58, rowH * 0.92);
        slot.hitZone.setPosition(0, -hitH * 0.42).setSize(hitW, hitH);
      }
      const locoX = row0StartX + row0Count * carSlotW + carSlotW * 0.14;
      this.locomotiveSprite.setPosition(locoX, row0Y + 4).setScale(carScale * 1.08);
      this.trainRoot.setPosition(this.trainOffsetX, 0);
      this.drawCarSelectionRings();
    }
    drawSwitchLever(slot, carScale) {
      const g = slot.switchGfx;
      g.clear();
      const baseY = -150 * carScale;
      const len = Math.max(18, 28 * carScale);
      const tipX = Math.sin(slot.switchAngle) * len;
      const tipY = baseY - Math.cos(slot.switchAngle) * len;
      g.fillStyle(13143346, 1);
      g.fillRoundedRect(-12, baseY - 5, 24, 10, 4);
      g.lineStyle(2, 4860692, 1);
      g.strokeRoundedRect(-12, baseY - 5, 24, 10, 4);
      g.lineStyle(4, 5910804, 1);
      g.beginPath();
      g.moveTo(0, baseY);
      g.lineTo(tipX, tipY);
      g.strokePath();
      g.fillStyle(14239803, 1);
      g.fillCircle(tipX, tipY, Math.max(5, 7 * carScale));
      g.lineStyle(2, 4860692, 1);
      g.strokeCircle(tipX, tipY, Math.max(5, 7 * carScale));
    }
    drawCarSelectionRings() {
      for (const slot of this.carSlots) {
        slot.selectRing.clear();
        if (this.screen === "playing" && this.subState === "running" && slot.carNumber === this.selectedCar) {
          const s = slot.carSprite.scaleX;
          const w = 312 * s;
          const h = 176 * s;
          slot.selectRing.lineStyle(4, 16765255, 0.95);
          slot.selectRing.strokeRoundedRect(-w / 2, -h * 0.92, w, h, 14);
        }
      }
    }
    drawTracks() {
      const g = this.tracksGfx;
      g.clear();
      if (this.carSlots.length === 0) return;
      const { W } = this.layout;
      const rows = new Set(this.carSlots.map((s) => s.baseY));
      rows.forEach((railY) => {
        g.fillStyle(9066026, 1);
        g.lineStyle(1.5, 4860692, 0.8);
        for (let x = 8; x < W; x += 34) {
          g.fillRoundedRect(x, railY - 4, 18, 12, 3);
          g.strokeRoundedRect(x, railY - 4, 18, 12, 3);
        }
        g.fillStyle(7236197, 1);
        g.fillRect(0, railY - 6, W, 5);
        g.fillStyle(13156532, 1);
        g.fillRect(0, railY - 6, W, 2);
        g.fillStyle(4860692, 0.35);
        g.fillRect(0, railY + 7, W, 4);
      });
    }
    drawConveyor() {
      const g = this.conveyorGfx;
      const { beltLeft, beltRight, beltY, beltH, crateSize, stationmasterX, stationmasterY } = this.layout;
      const beltW = beltRight - beltLeft;
      g.clear();
      const podW = 104;
      const podH = 18;
      const podY = stationmasterY - 10;
      g.fillStyle(7028251, 1);
      g.lineStyle(2.5, 4860692, 1);
      g.fillRect(stationmasterX - 34, podY + podH - 2, 12, 26);
      g.strokeRect(stationmasterX - 34, podY + podH - 2, 12, 26);
      g.fillRect(stationmasterX + 22, podY + podH - 2, 12, 26);
      g.strokeRect(stationmasterX + 22, podY + podH - 2, 12, 26);
      g.fillStyle(13208644, 1);
      g.fillRoundedRect(stationmasterX - podW / 2, podY, podW, podH, 6);
      g.strokeRoundedRect(stationmasterX - podW / 2, podY, podW, podH, 6);
      g.fillStyle(9328168, 1);
      g.lineStyle(2.5, 4860692, 1);
      const legPositions = [beltLeft + 26, beltLeft + beltW * 0.5, beltRight - 26];
      for (const lx of legPositions) {
        g.fillRect(lx - 7, beltY + beltH * 0.4, 14, 24);
        g.strokeRect(lx - 7, beltY + beltH * 0.4, 14, 24);
      }
      g.fillStyle(8145441, 1);
      g.fillRoundedRect(beltLeft - 10, beltY - beltH / 2, beltW + 20, beltH, beltH / 2);
      g.lineStyle(3, 4860692, 1);
      g.strokeRoundedRect(beltLeft - 10, beltY - beltH / 2, beltW + 20, beltH, beltH / 2);
      const slatSpacing = 32;
      const offset = (this.beltScroll * 180 % slatSpacing + slatSpacing) % slatSpacing;
      g.fillStyle(13933138, 1);
      for (let x = beltLeft + offset; x < beltRight - 8; x += slatSpacing) {
        g.fillRoundedRect(x - 6, beltY - beltH / 2 + 2, 12, beltH * 0.42, 3);
      }
      const rollerCount = Math.max(5, Math.floor(beltW / 86));
      for (let i = 0; i <= rollerCount; i++) {
        const rx = beltLeft + beltW * i / rollerCount;
        const r = beltH * 0.34;
        g.fillStyle(15251016, 1);
        g.fillCircle(rx, beltY + 1, r);
        g.lineStyle(2, 5910804, 1);
        g.strokeCircle(rx, beltY + 1, r);
        const ang = this.beltScroll * 6.5 + i;
        g.lineStyle(2, 5910804, 1);
        g.beginPath();
        g.moveTo(rx - Math.cos(ang) * (r * 0.65), beltY + 1 - Math.sin(ang) * (r * 0.65));
        g.lineTo(rx + Math.cos(ang) * (r * 0.65), beltY + 1 + Math.sin(ang) * (r * 0.65));
        g.strokePath();
      }
      g.fillStyle(11879476, 1);
      g.fillRoundedRect(beltLeft - 22, beltY - crateSize * 0.85, 28, crateSize * 0.9, 8);
      g.lineStyle(3, 4860692, 1);
      g.strokeRoundedRect(beltLeft - 22, beltY - crateSize * 0.85, 28, crateSize * 0.9, 8);
      g.fillStyle(15052344, 1);
      g.fillRoundedRect(beltRight + 4, beltY - crateSize * 0.62, 18, crateSize * 0.72, 6);
      g.lineStyle(3, 4860692, 1);
      g.strokeRoundedRect(beltRight + 4, beltY - crateSize * 0.62, 18, crateSize * 0.72, 6);
      g.fillStyle(14239803, 1);
      g.fillCircle(beltRight + 13, beltY - crateSize * 0.42, 5);
    }
    createTitleOverlay() {
      this.titleOverlay = this.add.container(0, 0).setDepth(80);
      this.buildTitleOverlayContents();
    }
    buildTitleOverlayContents() {
      this.titleOverlay.removeAll(true);
      const { W, H, isCompact } = this.layout;
      const cx = W / 2;
      const cy = H * 0.39;
      const cardW = Math.min(540, W - 36);
      const cardH = Math.min(isCompact ? 235 : 282, H - 36);
      const panel = this.add.graphics();
      panel.fillStyle(3809292, 0.28);
      panel.fillRect(0, 0, W, H);
      panel.fillStyle(4860692, 0.35);
      panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2 + 7, cardW, cardH, 24);
      panel.fillStyle(16642514, 1);
      panel.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 24);
      panel.lineStyle(6, 7028251, 1);
      panel.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 24);
      panel.lineStyle(3, 15251016, 1);
      panel.strokeRoundedRect(cx - cardW / 2 + 8, cy - cardH / 2 + 8, cardW - 16, cardH - 16, 18);
      const titleText = this.add.text(cx, cy - cardH * 0.27, "SUBITIZE EXPRESS", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: isCompact ? "36px" : "48px",
        color: "#c93e2e",
        stroke: "#fff7e0",
        strokeThickness: 6
      }).setOrigin(0.5);
      const subText = this.add.text(cx, cy - cardH * 0.04, "Sort wooden crates into the matching numbered train car!", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: isCompact ? "15px" : "18px",
        color: "#5a3114",
        align: "center",
        wordWrap: { width: cardW - 56 }
      }).setOrigin(0.5);
      const hintCopy = isCoarsePointer() ? "Tap the matching train car before the whistle blows!" : "Click a train car or press keys 1\u20139, 0 to flick the switch!";
      const hintText = this.add.text(cx, cy + cardH * 0.11, hintCopy, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: isCompact ? "13px" : "15px",
        color: "#8a5226",
        align: "center",
        wordWrap: { width: cardW - 56 }
      }).setOrigin(0.5);
      const btnW = Math.min(250, cardW - 60);
      const btnH = isCompact ? 50 : 58;
      const btnY = cy + cardH * 0.31;
      const btnContainer = this.add.container(cx, btnY);
      const btnGfx = this.add.graphics();
      const drawBtn = (pressed) => {
        btnGfx.clear();
        btnGfx.fillStyle(2645550, 1);
        btnGfx.fillRoundedRect(-btnW / 2, -btnH / 2 + 5, btnW, btnH, 16);
        btnGfx.fillStyle(pressed ? 4033350 : 5153624, 1);
        btnGfx.fillRoundedRect(-btnW / 2, -btnH / 2 + (pressed ? 3 : 0), btnW, btnH, 16);
        btnGfx.lineStyle(4, 2645550, 1);
        btnGfx.strokeRoundedRect(-btnW / 2, -btnH / 2 + (pressed ? 3 : 0), btnW, btnH, 16);
      };
      drawBtn(false);
      const btnLabel = this.add.text(0, 0, "ALL ABOARD!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: isCompact ? "24px" : "28px",
        color: "#ffffff",
        stroke: "#245229",
        strokeThickness: 4
      }).setOrigin(0.5);
      const btnZone = this.add.zone(0, 0, btnW + 24, btnH + 20).setInteractive({ useHandCursor: true }).on("pointerdown", () => {
        drawBtn(true);
        this.startNewRun();
      }).on("pointerup", () => drawBtn(false)).on("pointerout", () => drawBtn(false));
      btnContainer.add([btnGfx, btnLabel, btnZone]);
      this.titleOverlay.add([panel, titleText, subText, hintText, btnContainer]);
    }
    createReplayOverlay() {
      this.replayOverlay = this.add.container(0, 0).setDepth(85).setVisible(false);
    }
    showTenFrameReplay(value, pattern) {
      this.subState = "replay";
      this.replayTimer = 2.75;
      this.activePointerGfx.clear();
      this.drawCarSelectionRings();
      this.replayOverlay.removeAll(true);
      this.replayOverlay.setVisible(true);
      const { W, H, isCompact } = this.layout;
      const cx = W / 2;
      const cy = H * 0.5;
      const cardW = Math.min(580, W - 32);
      const cardH = Math.min(isCompact ? 265 : 320, H - 32);
      const decomp = getDecomposition(value);
      const scrim = this.add.rectangle(W / 2, H / 2, W, H, 3809292, 0.42).setInteractive({ useHandCursor: true }).on("pointerdown", () => this.dismissReplay());
      const card = this.add.graphics();
      card.fillStyle(4860692, 0.35);
      card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2 + 6, cardW, cardH, 22);
      card.fillStyle(16775138, 1);
      card.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 22);
      card.lineStyle(5, 7028251, 1);
      card.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 22);
      const heading = this.add.text(cx, cy - cardH * 0.36, "LET'S SEE IT IN A TEN-FRAME!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: isCompact ? "20px" : "25px",
        color: "#b8432b"
      }).setOrigin(0.5);
      const leftX = cx - cardW * 0.34;
      const midY = cy - cardH * 0.04;
      const miniCrateSize = Math.min(isCompact ? 74 : 96, cardW * 0.19);
      const origCrate = this.add.image(leftX, midY, "crate_wood").setDisplaySize(miniCrateSize, miniCrateSize);
      const origPattern = this.add.image(leftX, midY, getPatternTextureKey(value, pattern)).setDisplaySize(miniCrateSize * 0.72, miniCrateSize * 0.72);
      const cell = Math.min(isCompact ? 34 : 44, cardW * 0.44 / 5);
      const tfW = cell * 5;
      const tfH = cell * 2;
      const tfX = cx - tfW / 2 + 6;
      const tfY = midY - tfH / 2;
      const tfGfx = this.add.graphics();
      tfGfx.fillStyle(16777215, 1);
      tfGfx.fillRoundedRect(tfX - 5, tfY - 5, tfW + 10, tfH + 10, 8);
      tfGfx.lineStyle(3.5, 5910804, 1);
      tfGfx.strokeRoundedRect(tfX - 5, tfY - 5, tfW + 10, tfH + 10, 8);
      tfGfx.lineStyle(2.5, 8146472, 1);
      for (let r = 0; r < 2; r++) {
        for (let c = 0; c < 5; c++) {
          tfGfx.strokeRect(tfX + c * cell, tfY + r * cell, cell, cell);
        }
      }
      const rightX = cx + cardW * 0.37;
      const badgeR = isCompact ? 30 : 38;
      const carColor = CAR_COLORS[(value - 1) % CAR_COLORS.length];
      const badgeGfx = this.add.graphics();
      badgeGfx.fillStyle(carColor, 1);
      badgeGfx.fillCircle(rightX, midY, badgeR);
      badgeGfx.lineStyle(4, 4860692, 1);
      badgeGfx.strokeCircle(rightX, midY, badgeR);
      const badgeNum = this.add.text(rightX, midY, `${value}`, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: isCompact ? "32px" : "40px",
        color: "#ffffff",
        stroke: "#4a2b14",
        strokeThickness: 5
      }).setOrigin(0.5);
      const eqText = this.add.text(cx, cy + cardH * 0.21, decomp.equationText, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: isCompact ? "22px" : "28px",
        color: "#4a2b14"
      }).setOrigin(0.5);
      const btnY = cy + cardH * 0.37;
      const btnBg = this.add.rectangle(cx, btnY, 150, 38, 5153624).setStrokeStyle(3, 2645550).setInteractive({ useHandCursor: true }).on("pointerdown", () => this.dismissReplay());
      const btnText = this.add.text(cx, btnY, "GOT IT!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.replayOverlay.add([
        scrim,
        card,
        heading,
        origCrate,
        origPattern,
        tfGfx,
        badgeGfx,
        badgeNum,
        eqText,
        btnBg,
        btnText
      ]);
      for (let i = 0; i < value; i++) {
        const r = Math.floor(i / 5);
        const c = i % 5;
        const dx = tfX + c * cell + cell / 2;
        const dy = tfY + r * cell + cell / 2;
        const dot = this.add.circle(dx, dy, cell * 0.34, r === 0 ? 14042424 : 3113668).setStrokeStyle(2.5, 4860692).setScale(0.01);
        this.replayOverlay.add(dot);
        this.tweens.add({
          targets: dot,
          scale: 1,
          duration: 180,
          delay: 70 + i * 75,
          ease: "Back.easeOut"
        });
      }
    }
    dismissReplay() {
      if (this.subState !== "replay") return;
      this.audio.playUiTap();
      this.replayOverlay.setVisible(false);
      this.replayOverlay.removeAll(true);
      this.subState = "running";
      this.drawCarSelectionRings();
      if (this.crates.length === 0) {
        this.spawnTimer = 0.2;
      }
    }
    createLevelBanner() {
      this.levelBanner = this.add.container(0, 0).setDepth(82).setVisible(false);
    }
    showLevelBanner(title, subtitle) {
      this.levelBanner.removeAll(true);
      const { W, H, isCompact } = this.layout;
      const cx = W / 2;
      const cy = H * 0.34;
      const bw = Math.min(460, W - 40);
      const bh = isCompact ? 86 : 104;
      const g = this.add.graphics();
      g.fillStyle(4860692, 0.3);
      g.fillRoundedRect(cx - bw / 2, cy - bh / 2 + 5, bw, bh, 18);
      g.fillStyle(16774356, 0.98);
      g.fillRoundedRect(cx - bw / 2, cy - bh / 2, bw, bh, 18);
      g.lineStyle(5, 13143346, 1);
      g.strokeRoundedRect(cx - bw / 2, cy - bh / 2, bw, bh, 18);
      const t1 = this.add.text(cx, cy - 15, title, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: isCompact ? "26px" : "34px",
        color: "#c93e2e"
      }).setOrigin(0.5);
      const t2 = this.add.text(cx, cy + 20, subtitle, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: isCompact ? "15px" : "18px",
        color: "#5a3114",
        fontStyle: "bold"
      }).setOrigin(0.5);
      this.levelBanner.add([g, t1, t2]);
      this.levelBanner.setVisible(true).setAlpha(0).setScale(0.88);
      this.tweens.add({
        targets: this.levelBanner,
        alpha: 1,
        scale: 1,
        duration: 240,
        ease: "Back.easeOut"
      });
    }
    createGameOverOverlay() {
      this.gameOverOverlay = this.add.container(0, 0).setDepth(90).setVisible(false);
    }
    showGameOverOverlay() {
      this.gameOverOverlay.removeAll(true);
      this.gameOverOverlay.setVisible(true);
      const { W, H, isCompact } = this.layout;
      const cx = W / 2;
      const cy = H * 0.5;
      const cardW = Math.min(480, W - 36);
      const cardH = Math.min(isCompact ? 275 : 330, H - 36);
      const scrim = this.add.rectangle(W / 2, H / 2, W, H, 3809292, 0.45).setInteractive();
      const g = this.add.graphics();
      g.fillStyle(4860692, 0.35);
      g.fillRoundedRect(cx - cardW / 2, cy - cardH / 2 + 6, cardW, cardH, 22);
      g.fillStyle(16642514, 1);
      g.fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 22);
      g.lineStyle(6, 7028251, 1);
      g.strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 22);
      const heading = this.add.text(cx, cy - cardH * 0.33, "GREAT SHIFT!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: isCompact ? "34px" : "42px",
        color: "#c93e2e"
      }).setOrigin(0.5);
      const stats = this.add.text(
        cx,
        cy - cardH * 0.02,
        `Score: ${this.score}   \xB7   Best: ${this.saveData.highScore}
Level Reached: ${this.level}   \xB7   Accuracy: ${this.getAccuracy()}%
Best Streak: ${this.maxStreak}`,
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: isCompact ? "16px" : "19px",
          color: "#5a3114",
          align: "center",
          lineSpacing: 8,
          fontStyle: "bold"
        }
      ).setOrigin(0.5);
      const btnW = 220;
      const btnH = isCompact ? 48 : 54;
      const btnY = cy + cardH * 0.31;
      const btnBg = this.add.rectangle(cx, btnY, btnW, btnH, 5153624).setStrokeStyle(4, 2645550).setInteractive({ useHandCursor: true }).on("pointerdown", () => this.startNewRun());
      const btnText = this.add.text(cx, btnY, "PLAY AGAIN", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: isCompact ? "22px" : "26px",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.gameOverOverlay.add([scrim, g, heading, stats, btnBg, btnText]);
    }
    rebuildOverlaysForResize() {
      this.buildTitleOverlayContents();
      if (this.screen === "gameover") {
        this.showGameOverOverlay();
      }
    }
    setScreen(next) {
      this.screen = next;
      this.titleOverlay.setVisible(next === "title");
      this.hudContainer.setVisible(next !== "title");
      this.gameOverOverlay.setVisible(next === "gameover");
      if (next !== "playing") {
        this.replayOverlay.setVisible(false);
        this.levelBanner.setVisible(false);
        this.activePointerGfx.clear();
      }
      this.drawCarSelectionRings();
    }
    startNewRun() {
      this.audio.unlockAndStartBgm();
      this.audio.playWhistle();
      triggerHaptic(18);
      this.clearAllCrates();
      this.level = 1;
      this.levelConfig = getLevelConfig(1);
      this.score = 0;
      this.lives = this.maxLives;
      this.streak = 0;
      this.maxStreak = 0;
      this.attempts = 0;
      this.correctCount = 0;
      this.cratesLoaded = 0;
      this.subState = "running";
      this.trainOffsetX = 0;
      this.lastSpawnValue = -1;
      this.selectedCar = 1;
      this.rebuildTrainCars();
      this.drawTracks();
      this.setScreen("playing");
      this.refreshHud();
      this.setStationmasterPose(1, 0.9);
      this.spawnCrate();
      this.spawnTimer = this.levelConfig.spawnInterval * 0.75;
    }
    clearAllCrates() {
      for (const c of this.crates) {
        c.container.destroy(true);
      }
      this.crates = [];
      this.activePointerGfx.clear();
    }
    setStationmasterPose(pose, durationSec) {
      this.stationmasterPose = pose;
      this.stationmasterPoseTimer = durationSec;
      this.stationmaster.setFrame(pose);
      this.tweens.add({
        targets: this.stationmaster,
        scaleY: this.layout.stationmasterScale * 1.07,
        duration: 110,
        yoyo: true,
        ease: "Quad.easeOut"
      });
    }
    spawnCrate() {
      const cfg = this.levelConfig;
      let value = import_phaser2.default.Math.Between(cfg.minNum, cfg.maxNum);
      if (value === this.lastSpawnValue && cfg.maxNum > cfg.minNum) {
        value = (value - cfg.minNum + import_phaser2.default.Math.Between(1, cfg.maxNum - cfg.minNum)) % (cfg.maxNum - cfg.minNum + 1) + cfg.minNum;
      }
      this.lastSpawnValue = value;
      const pattern = cfg.patterns[import_phaser2.default.Math.Between(0, cfg.patterns.length - 1)];
      const rainbow = Math.random() < cfg.rainbowChance;
      const container = this.add.container(0, 0).setDepth(30);
      const glowRect = this.add.graphics();
      const frameImg = this.add.image(0, 0, rainbow ? "crate_rainbow" : "crate_wood").setOrigin(0.5);
      const patternImg = this.add.image(0, 0, getPatternTextureKey(value, pattern)).setOrigin(0.5);
      container.add([glowRect, frameImg, patternImg]);
      const crate = {
        id: this.nextCrateId++,
        value,
        pattern,
        rainbow,
        progress: 0.02,
        spawnTime: this.elapsedTime,
        routing: false,
        container,
        frameImg,
        patternImg,
        glowRect
      };
      this.crates.push(crate);
      this.updateCratePositions();
      container.setScale(0.4);
      this.tweens.add({
        targets: container,
        scale: 1,
        duration: 180,
        ease: "Back.easeOut"
      });
    }
    getActiveCrate() {
      let front = null;
      for (const c of this.crates) {
        if (c.routing) continue;
        if (!front || c.progress > front.progress) {
          front = c;
        }
      }
      return front;
    }
    updateCratePositions() {
      const { beltLeft, beltRight, beltY, beltH, crateSize } = this.layout;
      const span = beltRight - beltLeft - crateSize * 0.5;
      const active = this.getActiveCrate();
      this.activePointerGfx.clear();
      for (const crate of this.crates) {
        if (crate.routing) continue;
        const x = beltLeft + crateSize * 0.35 + crate.progress * span;
        const bob = Math.sin(this.elapsedTime * 7 + crate.id) * 1.8;
        const y = beltY - beltH * 0.5 - crateSize * 0.48 + bob;
        crate.container.setPosition(x, y);
        crate.frameImg.setDisplaySize(crateSize, crateSize);
        crate.patternImg.setDisplaySize(crateSize * 0.68, crateSize * 0.68);
        crate.glowRect.clear();
        if (crate === active && this.screen === "playing") {
          const pulse = 0.72 + 0.28 * Math.sin(this.elapsedTime * 8);
          crate.glowRect.lineStyle(5, crate.rainbow ? 16743381 : 16765255, pulse);
          crate.glowRect.strokeRoundedRect(-crateSize * 0.54, -crateSize * 0.54, crateSize * 1.08, crateSize * 1.08, 12);
          const py = y - crateSize * 0.62 + Math.sin(this.elapsedTime * 9) * 3;
          this.activePointerGfx.fillStyle(16765255, 1);
          this.activePointerGfx.lineStyle(2.5, 5910804, 1);
          this.activePointerGfx.fillTriangle(x - 10, py - 10, x + 10, py - 10, x, py + 3);
          this.activePointerGfx.strokeTriangle(x - 10, py - 10, x + 10, py - 10, x, py + 3);
        }
      }
    }
    routeActiveCrateToCar(carNumber) {
      if (this.screen !== "playing" || this.subState !== "running") return;
      if (carNumber < 1 || carNumber > this.levelConfig.maxNum) return;
      const crate = this.getActiveCrate();
      if (!crate) return;
      const slot = this.carSlots.find((s) => s.carNumber === carNumber);
      if (!slot) return;
      this.audio.playClack();
      slot.switchAngle = slot.switchAngle > 0 ? -0.38 : 0.38;
      const carScale = slot.carSprite.scaleX;
      this.drawSwitchLever(slot, carScale);
      crate.routing = true;
      crate.glowRect.clear();
      this.attempts++;
      const isMatch = crate.value === carNumber;
      if (isMatch) {
        this.handleCorrectRoute(crate, slot);
      } else {
        this.handleMismatchRoute(crate, slot);
      }
    }
    handleCorrectRoute(crate, slot) {
      this.correctCount++;
      this.streak++;
      if (this.streak > this.maxStreak) this.maxStreak = this.streak;
      const timeOnBelt = Math.max(0.1, this.elapsedTime - crate.spawnTime);
      const speedBonus = Math.round(import_phaser2.default.Math.Clamp((4 - timeOnBelt) * 15, 0, 50));
      const streakBonus = Math.min(this.streak - 1, 6) * 20;
      const rainbowBonus = crate.rainbow ? 200 : 0;
      const points = 100 + speedBonus + streakBonus + rainbowBonus;
      this.score += points;
      const progressGain = crate.rainbow ? 2 : 1;
      this.cratesLoaded = Math.min(this.levelConfig.targetCrates, this.cratesLoaded + progressGain);
      if (this.score > this.saveData.highScore) {
        this.saveData.highScore = this.score;
        this.saveData.bestStreak = Math.max(this.saveData.bestStreak, this.maxStreak);
        persistSaveData(this.saveData);
      }
      triggerHaptic(crate.rainbow ? 24 : 12);
      if (crate.rainbow) {
        this.audio.playRainbow();
        this.setStationmasterPose(2, 1);
      } else {
        this.audio.playChime(this.streak);
        if (this.streak >= 3) {
          this.setStationmasterPose(2, 0.75);
        }
      }
      this.crates = this.crates.filter((c) => c.id !== crate.id);
      if (this.crates.length === 0 && this.cratesLoaded < this.levelConfig.targetCrates) {
        this.spawnTimer = Math.min(this.spawnTimer, 0.35);
      }
      const targetX = slot.baseX + this.trainOffsetX;
      const targetY = slot.baseY - slot.height * 0.62;
      this.tweens.add({
        targets: crate.container,
        x: targetX,
        y: targetY,
        scale: 0.44,
        duration: 240,
        ease: "Quad.easeInOut",
        onComplete: () => {
          crate.container.destroy(true);
          this.addCargoVisualToCar(slot, crate.rainbow);
          this.spawnCelebrationBurst(targetX, targetY, crate.rainbow);
          this.spawnFloatingText(
            targetX,
            targetY - 20,
            crate.rainbow ? `+${points} RAINBOW!` : `+${points}`,
            crate.rainbow ? "#d948a8" : "#2d7a3e"
          );
          this.tweens.add({
            targets: slot.container,
            y: slot.baseY + 5,
            duration: 85,
            yoyo: true,
            ease: "Quad.easeOut"
          });
        }
      });
      this.refreshHud();
      if (this.cratesLoaded >= this.levelConfig.targetCrates) {
        this.startTrainDeparture();
      }
    }
    addCargoVisualToCar(slot, rainbow) {
      slot.loadedCount++;
      const idx = (slot.loadedCount - 1) % 4;
      const scale = slot.carSprite.scaleX;
      const miniSize = 54 * scale;
      const cx = (-42 + idx * 28) * scale;
      const cy = (-132 - Math.floor((slot.loadedCount - 1) / 4) * 14) * scale;
      const mini = this.add.image(cx, cy, rainbow ? "crate_rainbow" : "crate_wood").setDisplaySize(miniSize, miniSize);
      slot.cargoGroup.add(mini);
    }
    handleMismatchRoute(crate, slot) {
      this.streak = 0;
      this.lives = Math.max(0, this.lives - 1);
      this.audio.playDerail();
      triggerHaptic(30);
      this.crates = this.crates.filter((c) => c.id !== crate.id);
      const targetX = (crate.container.x + slot.baseX) * 0.5;
      const targetY = crate.container.y + 70;
      this.tweens.add({
        targets: crate.container,
        x: targetX,
        y: targetY,
        angle: 26,
        alpha: 0.2,
        duration: 300,
        ease: "Bounce.easeOut",
        onComplete: () => {
          crate.container.destroy(true);
        }
      });
      this.refreshHud();
      if (this.lives <= 0) {
        this.triggerGameOver();
      } else {
        this.showTenFrameReplay(crate.value, crate.pattern);
      }
    }
    handleMissedCrate(crate) {
      this.attempts++;
      this.streak = 0;
      this.lives = Math.max(0, this.lives - 1);
      this.audio.playDerail();
      triggerHaptic(30);
      this.crates = this.crates.filter((c) => c.id !== crate.id);
      this.tweens.add({
        targets: crate.container,
        x: crate.container.x + 36,
        y: crate.container.y + 68,
        angle: 38,
        alpha: 0.15,
        duration: 320,
        ease: "Bounce.easeOut",
        onComplete: () => crate.container.destroy(true)
      });
      this.refreshHud();
      if (this.lives <= 0) {
        this.triggerGameOver();
      } else {
        this.showTenFrameReplay(crate.value, crate.pattern);
      }
    }
    startTrainDeparture() {
      this.subState = "departing";
      this.departTimer = 2.4;
      this.clearAllCrates();
      this.audio.playWhistle();
      this.audio.playChug();
      this.audio.playLevelUp();
      this.setStationmasterPose(1, 0.7);
      this.time.delayedCall(700, () => {
        if (this.subState === "departing") {
          this.setStationmasterPose(3, 1.6);
        }
      });
      const nextCfg = getLevelConfig(this.level + 1);
      this.showLevelBanner(
        `TRAIN ${this.level} DEPARTING!`,
        `Next Stop: Level ${nextCfg.level} \xB7 ${nextCfg.name} (1\u2013${nextCfg.maxNum})`
      );
    }
    advanceToNextLevel() {
      this.level++;
      this.levelConfig = getLevelConfig(this.level);
      this.cratesLoaded = 0;
      this.lastSpawnValue = -1;
      this.saveData.bestLevel = Math.max(this.saveData.bestLevel, this.level);
      this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
      persistSaveData(this.saveData);
      this.levelBanner.setVisible(false);
      this.trainOffsetX = -this.layout.W * 0.9;
      this.rebuildTrainCars();
      this.drawTracks();
      this.refreshHud();
      this.tweens.add({
        targets: this,
        trainOffsetX: 0,
        duration: 650,
        ease: "Cubic.easeOut",
        onUpdate: () => {
          this.trainRoot.x = this.trainOffsetX;
        },
        onComplete: () => {
          this.trainOffsetX = 0;
          this.trainRoot.x = 0;
          this.subState = "running";
          this.setStationmasterPose(0, 0);
          this.spawnCrate();
          this.spawnTimer = this.levelConfig.spawnInterval * 0.8;
        }
      });
    }
    triggerGameOver() {
      this.clearAllCrates();
      this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
      this.saveData.bestLevel = Math.max(this.saveData.bestLevel, this.level);
      this.saveData.bestStreak = Math.max(this.saveData.bestStreak, this.maxStreak);
      persistSaveData(this.saveData);
      this.setScreen("gameover");
      this.showGameOverOverlay();
    }
    spawnCelebrationBurst(x, y, rainbow) {
      const count = rainbow ? 12 : 6;
      const colors = rainbow ? [16734558, 16763450, 9095462, 1671876, 10182117] : [16765255, 16774584, 16752451];
      for (let i = 0; i < count; i++) {
        const ang = Math.PI * 2 * i / count + import_phaser2.default.Math.FloatBetween(-0.2, 0.2);
        const dist = import_phaser2.default.Math.Between(28, rainbow ? 74 : 48);
        const star = this.add.image(x, y, "fx_star").setScale(import_phaser2.default.Math.FloatBetween(0.32, 0.56)).setTint(colors[i % colors.length]);
        this.fxLayer.add(star);
        this.tweens.add({
          targets: star,
          x: x + Math.cos(ang) * dist,
          y: y + Math.sin(ang) * dist - 14,
          alpha: 0,
          angle: import_phaser2.default.Math.Between(-120, 120),
          scale: 0.1,
          duration: 460,
          ease: "Quad.easeOut",
          onComplete: () => star.destroy()
        });
      }
    }
    spawnSteamPuff() {
      if (!this.locomotiveSprite) return;
      const scale = this.locomotiveSprite.scaleX;
      const sx = this.trainRoot.x + this.locomotiveSprite.x + 82 * scale;
      const sy = this.locomotiveSprite.y - 178 * scale;
      const puff = this.add.image(sx, sy, "fx_puff").setScale(0.3 * scale).setAlpha(0.85);
      this.fxLayer.add(puff);
      this.tweens.add({
        targets: puff,
        x: sx - import_phaser2.default.Math.Between(16, 44),
        y: sy - import_phaser2.default.Math.Between(46, 82),
        scale: 1.05 * scale,
        alpha: 0,
        duration: 950,
        ease: "Quad.easeOut",
        onComplete: () => puff.destroy()
      });
    }
    spawnFloatingText(x, y, text, color) {
      const t = this.add.text(x, y, text, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "24px",
        color,
        stroke: "#fff9e8",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.fxLayer.add(t);
      this.tweens.add({
        targets: t,
        y: y - 42,
        alpha: 0,
        duration: 750,
        ease: "Quad.easeOut",
        onComplete: () => t.destroy()
      });
    }
    handleKeyDown(ev) {
      const key = ev.key;
      if (this.screen === "title") {
        if (key === "Enter" || key === " ") {
          ev.preventDefault();
          this.startNewRun();
        }
        return;
      }
      if (this.screen === "gameover") {
        if (key === "Enter" || key === " ") {
          ev.preventDefault();
          this.startNewRun();
        }
        return;
      }
      if (this.screen === "playing") {
        if (this.subState === "replay") {
          if (key === "Enter" || key === " " || key === "Escape") {
            ev.preventDefault();
            this.dismissReplay();
          }
          return;
        }
        if (this.subState !== "running") return;
        if (key >= "1" && key <= "9") {
          const num = parseInt(key, 10);
          if (num <= this.levelConfig.maxNum) {
            this.selectedCar = num;
            this.drawCarSelectionRings();
            this.routeActiveCrateToCar(num);
          }
          return;
        }
        if (key === "0" && this.levelConfig.maxNum >= 10) {
          this.selectedCar = 10;
          this.drawCarSelectionRings();
          this.routeActiveCrateToCar(10);
          return;
        }
        if (key === "ArrowLeft" || key === "a" || key === "A") {
          ev.preventDefault();
          this.selectedCar = this.selectedCar <= 1 ? this.levelConfig.maxNum : this.selectedCar - 1;
          this.audio.playUiTap();
          this.drawCarSelectionRings();
        } else if (key === "ArrowRight" || key === "d" || key === "D") {
          ev.preventDefault();
          this.selectedCar = this.selectedCar >= this.levelConfig.maxNum ? 1 : this.selectedCar + 1;
          this.audio.playUiTap();
          this.drawCarSelectionRings();
        } else if (key === " " || key === "Enter") {
          ev.preventDefault();
          this.routeActiveCrateToCar(this.selectedCar);
        } else if (key === "m" || key === "M") {
          const muted = this.audio.toggleMute();
          this.saveData.muted = muted;
          persistSaveData(this.saveData);
          this.updateMuteVisual();
        }
      }
    }
    pollHardwareGamepad(dt) {
      if (this.gamepadCooldown > 0) {
        this.gamepadCooldown -= dt;
        return;
      }
      if (typeof navigator === "undefined" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads && pads[0];
      if (!pad) return;
      const left = pad.axes[0] < -0.5 || pad.buttons[14]?.pressed;
      const right = pad.axes[0] > 0.5 || pad.buttons[15]?.pressed;
      const confirm = pad.buttons[0]?.pressed || pad.buttons[9]?.pressed;
      if (this.screen === "title" || this.screen === "gameover") {
        if (confirm) {
          this.gamepadCooldown = 0.35;
          this.startNewRun();
        }
        return;
      }
      if (this.subState === "replay" && confirm) {
        this.gamepadCooldown = 0.3;
        this.dismissReplay();
        return;
      }
      if (this.subState === "running") {
        if (left) {
          this.gamepadCooldown = 0.16;
          this.selectedCar = this.selectedCar <= 1 ? this.levelConfig.maxNum : this.selectedCar - 1;
          this.audio.playUiTap();
          this.drawCarSelectionRings();
        } else if (right) {
          this.gamepadCooldown = 0.16;
          this.selectedCar = this.selectedCar >= this.levelConfig.maxNum ? 1 : this.selectedCar + 1;
          this.audio.playUiTap();
          this.drawCarSelectionRings();
        } else if (confirm) {
          this.gamepadCooldown = 0.22;
          this.routeActiveCrateToCar(this.selectedCar);
        }
      }
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.elapsedTime += dt;
      this.pollHardwareGamepad(dt);
      this.steamTimer -= dt;
      if (this.steamTimer <= 0) {
        this.steamTimer = this.subState === "departing" ? 0.18 : 1.15;
        this.spawnSteamPuff();
      }
      if (this.stationmasterPoseTimer > 0) {
        this.stationmasterPoseTimer -= dt;
        if (this.stationmasterPoseTimer <= 0 && this.subState !== "departing") {
          this.stationmasterPose = 0;
          this.stationmaster.setFrame(0);
        }
      }
      if (this.screen !== "playing") {
        this.beltScroll += dt * 0.25;
        this.drawConveyor();
        return;
      }
      if (this.subState === "replay") {
        this.replayTimer -= dt;
        if (this.replayTimer <= 0) {
          this.dismissReplay();
        }
        return;
      }
      if (this.subState === "departing") {
        this.departTimer -= dt;
        this.trainOffsetX += dt * this.layout.W * 0.62;
        this.trainRoot.x = this.trainOffsetX;
        if (this.departTimer <= 0) {
          this.advanceToNextLevel();
        }
        return;
      }
      const speed = this.levelConfig.beltSpeed;
      this.beltScroll += dt * speed * 4.5;
      this.drawConveyor();
      let missed = null;
      for (const crate of this.crates) {
        if (crate.routing) continue;
        crate.progress += dt * speed;
        if (crate.progress >= 1 && !missed) {
          missed = crate;
        }
      }
      if (missed) {
        this.handleMissedCrate(missed);
        return;
      }
      this.spawnTimer -= dt;
      const activeCount = this.crates.filter((c) => !c.routing).length;
      const leftmost = this.crates.reduce((min, c) => c.routing ? min : Math.min(min, c.progress), 1);
      if (this.spawnTimer <= 0 && activeCount < this.levelConfig.maxOnBelt && leftmost > 0.24 && this.cratesLoaded + activeCount < this.levelConfig.targetCrates + 2) {
        this.spawnCrate();
        this.spawnTimer = this.levelConfig.spawnInterval;
      }
      this.updateCratePositions();
    }
    getStateSnapshot() {
      const active = this.getActiveCrate();
      return {
        screen: this.screen,
        subState: this.subState,
        score: this.score,
        highScore: this.saveData.highScore,
        level: this.level,
        levelName: this.levelConfig.name,
        lives: this.lives,
        maxLives: this.maxLives,
        streak: this.streak,
        maxStreak: this.maxStreak,
        accuracy: this.getAccuracy(),
        cratesLoaded: this.cratesLoaded,
        cratesTarget: this.levelConfig.targetCrates,
        activeCrateValue: active ? active.value : null,
        activeCratePattern: active ? active.pattern : null,
        activeCrateRainbow: active ? active.rainbow : false,
        muted: this.audio.isMuted(),
        player: {
          x: Math.round(this.stationmaster?.x ?? 0),
          y: Math.round(this.stationmaster?.y ?? 0),
          pose: this.stationmasterPose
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
          const steps = Math.max(1, Math.round(seconds / 0.016));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            sceneRef.stepSimulation(stepDt);
          }
        },
        pause() {
          sceneRef.paused = true;
        },
        resume() {
          sceneRef.paused = false;
        },
        startGame() {
          sceneRef.startNewRun();
        },
        routeToCar(carNumber) {
          sceneRef.routeActiveCrateToCar(carNumber);
        }
      };
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser3.default.AUTO,
    parent: "game-container",
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720,
    backgroundColor: "#f3d7a3",
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      autoCenter: import_phaser3.default.Scale.NO_CENTER,
      width: "100%",
      height: "100%"
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: false
    },
    input: {
      activePointers: 3
    },
    scene: [BootScene, StationScene]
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
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTVoM3BTYS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zdWJpdGl6ZVBhdHRlcm5zLnRzIiwgIi4uL3NyYy9zY2VuZXMvU3RhdGlvblNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgU3RhdGlvblNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvU3RhdGlvblNjZW5lJztcblxuY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICB3aWR0aDogd2luZG93LmlubmVyV2lkdGggfHwgMTI4MCxcbiAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwLFxuICBiYWNrZ3JvdW5kQ29sb3I6ICcjZjNkN2EzJyxcbiAgc2NhbGU6IHtcbiAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgd2lkdGg6ICcxMDAlJyxcbiAgICBoZWlnaHQ6ICcxMDAlJyxcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICByb3VuZFBpeGVsczogZmFsc2UsXG4gIH0sXG4gIGlucHV0OiB7XG4gICAgYWN0aXZlUG9pbnRlcnM6IDMsXG4gIH0sXG4gIHNjZW5lOiBbQm9vdFNjZW5lLCBTdGF0aW9uU2NlbmVdLFxufTtcblxuY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG5nYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gIGlmIChjYW52YXMpIHtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH1cbn0pO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGdlbmVyYXRlQWxsUGF0dGVyblRleHR1cmVzLCBnZW5lcmF0ZVBhcnRpY2xlVGV4dHVyZXMgfSBmcm9tICcuLi9zdWJpdGl6ZVBhdHRlcm5zJztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQm9vdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IGN4ID0gd2lkdGggLyAyO1xuICAgIGNvbnN0IGN5ID0gaGVpZ2h0IC8gMjtcblxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldEJhY2tncm91bmRDb2xvcignI2YzZDdhMycpO1xuXG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGN5IC0gMjgsICdTVUJJVElaRSBFWFBSRVNTJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczNnB4JyxcbiAgICAgICAgY29sb3I6ICcjNWEzMTE0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBiYXJCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZShjeCwgY3kgKyAyMCwgMjYwLCAxOCwgMHhkOGIzN2EpLnNldFN0cm9rZVN0eWxlKDMsIDB4NWEzMTE0KTtcbiAgICBjb25zdCBiYXJGaWxsID0gdGhpcy5hZGQucmVjdGFuZ2xlKGN4IC0gMTI2LCBjeSArIDIwLCA0LCAxMiwgMHhkOTQ4M2IpLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdwcm9ncmVzcycsIChwOiBudW1iZXIpID0+IHtcbiAgICAgIGJhckZpbGwud2lkdGggPSBNYXRoLm1heCg0LCAyNTIgKiBwKTtcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZC5vbmNlKCdjb21wbGV0ZScsICgpID0+IHtcbiAgICAgIHRpdGxlLmRlc3Ryb3koKTtcbiAgICAgIGJhckJnLmRlc3Ryb3koKTtcbiAgICAgIGJhckZpbGwuZGVzdHJveSgpO1xuICAgIH0pO1xuXG4gICAgLy8gVmlzdWFsIGFzc2V0c1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3RhdGlvbl9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvc3RhdGlvbl9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3N0YXRpb25tYXN0ZXInLCAnYXNzZXRzL3Nwcml0ZXMvc3RhdGlvbm1hc3Rlcl9zaGVldF80eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xvY29tb3RpdmUnLCAnYXNzZXRzL3Nwcml0ZXMvbG9jb21vdGl2ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RyYWluX2NhcicsICdhc3NldHMvc3ByaXRlcy90cmFpbl9jYXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjcmF0ZV93b29kJywgJ2Fzc2V0cy9zcHJpdGVzL2NyYXRlX3dvb2QucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjcmF0ZV9yYWluYm93JywgJ2Fzc2V0cy9zcHJpdGVzL2NyYXRlX3JhaW5ib3cucG5nJyk7XG5cbiAgICAvLyBBdWRpbyBhc3NldHNcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2JnbV9zdGF0aW9uJywgJ2Fzc2V0cy9hdWRpby9zdGF0aW9uX2JnbS5tcDMnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9jbGFjaycsICdhc3NldHMvYXVkaW8vY2xhY2sud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfd2hpc3RsZScsICdhc3NldHMvYXVkaW8vd2hpc3RsZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9jaGltZScsICdhc3NldHMvYXVkaW8vY2hpbWUud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfcmFpbmJvdycsICdhc3NldHMvYXVkaW8vcmFpbmJvdy53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9kZXJhaWwnLCAnYXNzZXRzL2F1ZGlvL2RlcmFpbC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9jaHVnJywgJ2Fzc2V0cy9hdWRpby9jaHVnLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3VpX3RhcCcsICdhc3NldHMvYXVkaW8vdWlfdGFwLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2xldmVsX3VwJywgJ2Fzc2V0cy9hdWRpby9sZXZlbF91cC53YXYnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBnZW5lcmF0ZUFsbFBhdHRlcm5UZXh0dXJlcyh0aGlzKTtcbiAgICBnZW5lcmF0ZVBhcnRpY2xlVGV4dHVyZXModGhpcyk7XG5cbiAgICBjb25zdCBzdGFydFN0YXRpb24gPSAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdTdGF0aW9uU2NlbmUnKTtcbiAgICB9O1xuXG4gICAgaWYgKHR5cGVvZiBkb2N1bWVudCAhPT0gJ3VuZGVmaW5lZCcgJiYgZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgICBQcm9taXNlLnJhY2UoW1xuICAgICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgICAgbmV3IFByb21pc2U8dm9pZD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gICAgICBdKS50aGVuKHN0YXJ0U3RhdGlvbik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHN0YXJ0U3RhdGlvbigpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IERlY29tcG9zaXRpb25JbmZvLCBTdWJpdGl6ZVBhdHRlcm5UeXBlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRQYXR0ZXJuVGV4dHVyZUtleSh2YWx1ZTogbnVtYmVyLCB0eXBlOiBTdWJpdGl6ZVBhdHRlcm5UeXBlKTogc3RyaW5nIHtcbiAgcmV0dXJuIGBwYXR0ZXJuXyR7dHlwZX1fJHt2YWx1ZX1gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0RGVjb21wb3NpdGlvbih2YWx1ZTogbnVtYmVyKTogRGVjb21wb3NpdGlvbkluZm8ge1xuICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMSwgTWF0aC5taW4oMTAsIE1hdGgucm91bmQodmFsdWUpKSk7XG4gIGNvbnN0IHRvcFJvdyA9IE1hdGgubWluKDUsIGNsYW1wZWQpO1xuICBjb25zdCBib3R0b21Sb3cgPSBNYXRoLm1heCgwLCBjbGFtcGVkIC0gNSk7XG4gIGxldCBlcXVhdGlvblRleHQ6IHN0cmluZztcbiAgaWYgKGNsYW1wZWQgPT09IDEpIHtcbiAgICBlcXVhdGlvblRleHQgPSAnMSBkb3QhJztcbiAgfSBlbHNlIGlmIChjbGFtcGVkIDw9IDUpIHtcbiAgICBlcXVhdGlvblRleHQgPSBgJHtjbGFtcGVkfSBkb3RzIWA7XG4gIH0gZWxzZSB7XG4gICAgZXF1YXRpb25UZXh0ID0gYDUgYW5kICR7Ym90dG9tUm93fSBtYWtlICR7Y2xhbXBlZH0hYDtcbiAgfVxuICByZXR1cm4ge1xuICAgIHZhbHVlOiBjbGFtcGVkLFxuICAgIHRvcFJvdyxcbiAgICBib3R0b21Sb3csXG4gICAgZXF1YXRpb25UZXh0LFxuICB9O1xufVxuXG4vLyBDYW5vbmljYWwgc3ViaXRpemluZyBkb3QgcG9zaXRpb25zIGluIG5vcm1hbGl6ZWQgWzAuLjFdIHNxdWFyZVxuY29uc3QgRE9UX0xBWU9VVFM6IFJlY29yZDxudW1iZXIsIEFycmF5PFtudW1iZXIsIG51bWJlcl0+PiA9IHtcbiAgMTogW1swLjUsIDAuNV1dLFxuICAyOiBbXG4gICAgWzAuMjgsIDAuMjhdLFxuICAgIFswLjcyLCAwLjcyXSxcbiAgXSxcbiAgMzogW1xuICAgIFswLjI1LCAwLjI1XSxcbiAgICBbMC41LCAwLjVdLFxuICAgIFswLjc1LCAwLjc1XSxcbiAgXSxcbiAgNDogW1xuICAgIFswLjI4LCAwLjI4XSxcbiAgICBbMC43MiwgMC4yOF0sXG4gICAgWzAuMjgsIDAuNzJdLFxuICAgIFswLjcyLCAwLjcyXSxcbiAgXSxcbiAgNTogW1xuICAgIFswLjI1LCAwLjI1XSxcbiAgICBbMC43NSwgMC4yNV0sXG4gICAgWzAuNSwgMC41XSxcbiAgICBbMC4yNSwgMC43NV0sXG4gICAgWzAuNzUsIDAuNzVdLFxuICBdLFxuICA2OiBbXG4gICAgWzAuMjgsIDAuMjJdLFxuICAgIFswLjcyLCAwLjIyXSxcbiAgICBbMC4yOCwgMC41XSxcbiAgICBbMC43MiwgMC41XSxcbiAgICBbMC4yOCwgMC43OF0sXG4gICAgWzAuNzIsIDAuNzhdLFxuICBdLFxuICAvLyA3ID0gNSAobGVmdC90b3AgY2x1c3RlcikgKyAyXG4gIDc6IFtcbiAgICBbMC4yMiwgMC4yMl0sXG4gICAgWzAuNSwgMC4yMl0sXG4gICAgWzAuNzgsIDAuMjJdLFxuICAgIFswLjM2LCAwLjVdLFxuICAgIFswLjY0LCAwLjVdLFxuICAgIFswLjMyLCAwLjc4XSxcbiAgICBbMC42OCwgMC43OF0sXG4gIF0sXG4gIC8vIDggPSA0ICsgNFxuICA4OiBbXG4gICAgWzAuMiwgMC4yOF0sXG4gICAgWzAuNCwgMC4yOF0sXG4gICAgWzAuNiwgMC4yOF0sXG4gICAgWzAuOCwgMC4yOF0sXG4gICAgWzAuMiwgMC43Ml0sXG4gICAgWzAuNCwgMC43Ml0sXG4gICAgWzAuNiwgMC43Ml0sXG4gICAgWzAuOCwgMC43Ml0sXG4gIF0sXG4gIC8vIDkgPSAzeDNcbiAgOTogW1xuICAgIFswLjIyLCAwLjIyXSxcbiAgICBbMC41LCAwLjIyXSxcbiAgICBbMC43OCwgMC4yMl0sXG4gICAgWzAuMjIsIDAuNV0sXG4gICAgWzAuNSwgMC41XSxcbiAgICBbMC43OCwgMC41XSxcbiAgICBbMC4yMiwgMC43OF0sXG4gICAgWzAuNSwgMC43OF0sXG4gICAgWzAuNzgsIDAuNzhdLFxuICBdLFxuICAvLyAxMCA9IDUgKyA1XG4gIDEwOiBbXG4gICAgWzAuMTQsIDAuM10sXG4gICAgWzAuMzIsIDAuM10sXG4gICAgWzAuNSwgMC4zXSxcbiAgICBbMC42OCwgMC4zXSxcbiAgICBbMC44NiwgMC4zXSxcbiAgICBbMC4xNCwgMC43XSxcbiAgICBbMC4zMiwgMC43XSxcbiAgICBbMC41LCAwLjddLFxuICAgIFswLjY4LCAwLjddLFxuICAgIFswLjg2LCAwLjddLFxuICBdLFxufTtcblxuZnVuY3Rpb24gZHJhd1dvb2RlblRva2VuKFxuICBjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCxcbiAgY3g6IG51bWJlcixcbiAgY3k6IG51bWJlcixcbiAgcjogbnVtYmVyLFxuICBmaWxsSGV4OiBzdHJpbmcsXG4gIGhpZ2hsaWdodEhleDogc3RyaW5nXG4pOiB2b2lkIHtcbiAgY3R4LnNhdmUoKTtcbiAgLy8gU29mdCBkcm9wIHNoYWRvd1xuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoY3gsIGN5ICsgMi41LCByLCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsU3R5bGUgPSAncmdiYSg3MiwgNDIsIDE4LCAwLjIyKSc7XG4gIGN0eC5maWxsKCk7XG5cbiAgLy8gTWFpbiBwYWludGVkIGNpcmNsZVxuICBjdHguYmVnaW5QYXRoKCk7XG4gIGN0eC5hcmMoY3gsIGN5LCByLCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsU3R5bGUgPSBmaWxsSGV4O1xuICBjdHguZmlsbCgpO1xuXG4gIC8vIERhcmsgd2FsbnV0IG91dGxpbmVcbiAgY3R4LmxpbmVXaWR0aCA9IE1hdGgubWF4KDIuNSwgciAqIDAuMTYpO1xuICBjdHguc3Ryb2tlU3R5bGUgPSAnIzRhMmIxNCc7XG4gIGN0eC5zdHJva2UoKTtcblxuICAvLyBTcGVjdWxhciB0b3ktcGFpbnQgc2hlZW5cbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHguYXJjKGN4IC0gciAqIDAuMjgsIGN5IC0gciAqIDAuMjgsIHIgKiAwLjI2LCAwLCBNYXRoLlBJICogMik7XG4gIGN0eC5maWxsU3R5bGUgPSBoaWdobGlnaHRIZXg7XG4gIGN0eC5maWxsKCk7XG4gIGN0eC5yZXN0b3JlKCk7XG59XG5cbmZ1bmN0aW9uIGRyYXdEb3RzUGF0dGVybihjdHg6IENhbnZhc1JlbmRlcmluZ0NvbnRleHQyRCwgc2l6ZTogbnVtYmVyLCB2YWx1ZTogbnVtYmVyKTogdm9pZCB7XG4gIGNvbnN0IGNvb3JkcyA9IERPVF9MQVlPVVRTW3ZhbHVlXSB8fCBET1RfTEFZT1VUU1sxXTtcbiAgY29uc3QgcGFkID0gc2l6ZSAqIDAuMTtcbiAgY29uc3QgaW5uZXIgPSBzaXplIC0gcGFkICogMjtcbiAgY29uc3QgcmFkaXVzID1cbiAgICB2YWx1ZSA8PSA0ID8gc2l6ZSAqIDAuMTI1IDogdmFsdWUgPD0gNiA/IHNpemUgKiAwLjEwNSA6IHZhbHVlIDw9IDkgPyBzaXplICogMC4wODggOiBzaXplICogMC4wNzQ7XG5cbiAgLy8gQ29sb3ItY29kZSAxLTUgdnMgNi0xMCBzdWJ0bHkgZm9yIHN1Yml0aXppbmcgZ3JvdXBpbmcgKDUgaW4gYmFybiByZWQsIGV4dHJhIGluIHNreSBibHVlIGZvciA3ICYgMTApXG4gIGNvb3Jkcy5mb3JFYWNoKChbbngsIG55XSwgaWR4KSA9PiB7XG4gICAgY29uc3QgY3ggPSBwYWQgKyBueCAqIGlubmVyO1xuICAgIGNvbnN0IGN5ID0gcGFkICsgbnkgKiBpbm5lcjtcbiAgICBjb25zdCBpc1NlY29uZEdyb3VwID0gKHZhbHVlID09PSAxMCAmJiBpZHggPj0gNSkgfHwgKHZhbHVlID09PSA3ICYmIGlkeCA+PSA1KTtcbiAgICBjb25zdCBmaWxsID0gaXNTZWNvbmRHcm91cCA/ICcjMmY4MmM0JyA6ICcjZDY0NTM4JztcbiAgICBjb25zdCBoaSA9IGlzU2Vjb25kR3JvdXAgPyAnIzg4YzZmNycgOiAnI2ZmOWM4Zic7XG4gICAgZHJhd1dvb2RlblRva2VuKGN0eCwgY3gsIGN5LCByYWRpdXMsIGZpbGwsIGhpKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIGRyYXdUZW5GcmFtZVBhdHRlcm4oY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpemU6IG51bWJlciwgdmFsdWU6IG51bWJlcik6IHZvaWQge1xuICBjb25zdCBjb2xzID0gNTtcbiAgY29uc3Qgcm93cyA9IDI7XG4gIGNvbnN0IGZyYW1lVyA9IHNpemUgKiAwLjg4O1xuICBjb25zdCBmcmFtZUggPSBmcmFtZVcgKiAocm93cyAvIGNvbHMpO1xuICBjb25zdCBzdGFydFggPSAoc2l6ZSAtIGZyYW1lVykgLyAyO1xuICBjb25zdCBzdGFydFkgPSAoc2l6ZSAtIGZyYW1lSCkgLyAyO1xuICBjb25zdCBjZWxsVyA9IGZyYW1lVyAvIGNvbHM7XG4gIGNvbnN0IGNlbGxIID0gZnJhbWVIIC8gcm93cztcblxuICBjdHguc2F2ZSgpO1xuICAvLyBXYXJtIHdvb2RlbiBiYWNraW5nIGJvYXJkXG4gIGN0eC5maWxsU3R5bGUgPSAnI2ZmZmFmMCc7XG4gIGN0eC5zdHJva2VTdHlsZSA9ICcjNWEzNTE5JztcbiAgY3R4LmxpbmVXaWR0aCA9IDQuNTtcbiAgcm91bmRSZWN0KGN0eCwgc3RhcnRYIC0gNCwgc3RhcnRZIC0gNCwgZnJhbWVXICsgOCwgZnJhbWVIICsgOCwgMTApO1xuICBjdHguZmlsbCgpO1xuICBjdHguc3Ryb2tlKCk7XG5cbiAgLy8gR3JpZCBjZWxsc1xuICBjdHgubGluZVdpZHRoID0gMztcbiAgY3R4LnN0cm9rZVN0eWxlID0gJyM3YzRlMjgnO1xuICBmb3IgKGxldCByID0gMDsgciA8IHJvd3M7IHIrKykge1xuICAgIGZvciAobGV0IGMgPSAwOyBjIDwgY29sczsgYysrKSB7XG4gICAgICBjb25zdCB4ID0gc3RhcnRYICsgYyAqIGNlbGxXO1xuICAgICAgY29uc3QgeSA9IHN0YXJ0WSArIHIgKiBjZWxsSDtcbiAgICAgIGN0eC5zdHJva2VSZWN0KHgsIHksIGNlbGxXLCBjZWxsSCk7XG5cbiAgICAgIGNvbnN0IGlkeCA9IHIgKiBjb2xzICsgYztcbiAgICAgIGlmIChpZHggPCB2YWx1ZSkge1xuICAgICAgICBjb25zdCBpc0JvdHRvbSA9IHIgPT09IDE7XG4gICAgICAgIGRyYXdXb29kZW5Ub2tlbihcbiAgICAgICAgICBjdHgsXG4gICAgICAgICAgeCArIGNlbGxXIC8gMixcbiAgICAgICAgICB5ICsgY2VsbEggLyAyLFxuICAgICAgICAgIGNlbGxXICogMC4zNCxcbiAgICAgICAgICBpc0JvdHRvbSA/ICcjMmY4MmM0JyA6ICcjZDY0NTM4JyxcbiAgICAgICAgICBpc0JvdHRvbSA/ICcjODhjNmY3JyA6ICcjZmY5YzhmJ1xuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3U2luZ2xlSGFuZChcbiAgY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsXG4gIGN4OiBudW1iZXIsXG4gIGN5OiBudW1iZXIsXG4gIHNjYWxlOiBudW1iZXIsXG4gIGZpbmdlcnNVcDogbnVtYmVyLFxuICBtaXJyb3I6IGJvb2xlYW5cbik6IHZvaWQge1xuICBjdHguc2F2ZSgpO1xuICBjdHgudHJhbnNsYXRlKGN4LCBjeSk7XG4gIGlmIChtaXJyb3IpIGN0eC5zY2FsZSgtMSwgMSk7XG4gIGN0eC5zY2FsZShzY2FsZSwgc2NhbGUpO1xuXG4gIGNvbnN0IHNraW5GaWxsID0gJyNmN2M1OGUnO1xuICBjb25zdCBza2luU2hhZG93ID0gJyNlNmE1NjMnO1xuICBjb25zdCBvdXRsaW5lID0gJyM0YTJiMTQnO1xuXG4gIC8vIFdoaWNoIGZpbmdlcnMgYXJlIHJhaXNlZCBmb3IgMS4uNTpcbiAgLy8gMTogaW5kZXhcbiAgLy8gMjogaW5kZXggKyBtaWRkbGVcbiAgLy8gMzogaW5kZXggKyBtaWRkbGUgKyByaW5nXG4gIC8vIDQ6IGluZGV4ICsgbWlkZGxlICsgcmluZyArIHBpbmt5XG4gIC8vIDU6IHRodW1iICsgaW5kZXggKyBtaWRkbGUgKyByaW5nICsgcGlua3lcbiAgY29uc3QgdXAgPSB7XG4gICAgdGh1bWI6IGZpbmdlcnNVcCA+PSA1LFxuICAgIGluZGV4OiBmaW5nZXJzVXAgPj0gMSxcbiAgICBtaWRkbGU6IGZpbmdlcnNVcCA+PSAyLFxuICAgIHJpbmc6IGZpbmdlcnNVcCA+PSAzLFxuICAgIHBpbmt5OiBmaW5nZXJzVXAgPj0gNCxcbiAgfTtcblxuICBjdHgubGluZUpvaW4gPSAncm91bmQnO1xuICBjdHgubGluZUNhcCA9ICdyb3VuZCc7XG5cbiAgLy8gRHJhdyByYWlzZWQgZmluZ2VycyBmaXJzdCAoYmVoaW5kIHBhbG0gb3ZlcmxhcClcbiAgY29uc3QgZHJhd0ZpbmdlciA9ICh4OiBudW1iZXIsIHk6IG51bWJlciwgdzogbnVtYmVyLCBoOiBudW1iZXIsIGFuZ2xlOiBudW1iZXIsIHJhaXNlZDogYm9vbGVhbikgPT4ge1xuICAgIGN0eC5zYXZlKCk7XG4gICAgY3R4LnRyYW5zbGF0ZSh4LCB5KTtcbiAgICBjdHgucm90YXRlKGFuZ2xlKTtcbiAgICBjdHguZmlsbFN0eWxlID0gcmFpc2VkID8gc2tpbkZpbGwgOiBza2luU2hhZG93O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IG91dGxpbmU7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDQuNTtcbiAgICBpZiAocmFpc2VkKSB7XG4gICAgICByb3VuZFJlY3QoY3R4LCAtdyAvIDIsIC1oLCB3LCBoICsgMTAsIHcgLyAyKTtcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHguc3Ryb2tlKCk7XG4gICAgICAvLyBGaW5nZXJuYWlsIC8gaGlnaGxpZ2h0IGRvdFxuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZlNWM0JztcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5lbGxpcHNlKDAsIC1oICsgdyAqIDAuNDUsIHcgKiAwLjI1LCB3ICogMC4yLCAwLCAwLCBNYXRoLlBJICogMik7XG4gICAgICBjdHguZmlsbCgpO1xuICAgIH1cbiAgICBjdHgucmVzdG9yZSgpO1xuICB9O1xuXG4gIC8vIFJhaXNlZCBmaW5nZXJzOiBpbmRleCwgbWlkZGxlLCByaW5nLCBwaW5reVxuICBkcmF3RmluZ2VyKC0yNCwgLTE0LCAxNywgNTQsIC0wLjEsIHVwLmluZGV4KTtcbiAgZHJhd0ZpbmdlcigtNiwgLTE4LCAxNywgNjAsIC0wLjAyLCB1cC5taWRkbGUpO1xuICBkcmF3RmluZ2VyKDEyLCAtMTYsIDE3LCA1NCwgMC4wNiwgdXAucmluZyk7XG4gIGRyYXdGaW5nZXIoMjgsIC04LCAxNSwgNDIsIDAuMTYsIHVwLnBpbmt5KTtcblxuICAvLyBUaHVtYlxuICBpZiAodXAudGh1bWIpIHtcbiAgICBkcmF3RmluZ2VyKC0zOCwgMTQsIDE3LCA0MCwgLTAuNzgsIHRydWUpO1xuICB9XG5cbiAgLy8gUGFsbVxuICBjdHguZmlsbFN0eWxlID0gc2tpbkZpbGw7XG4gIGN0eC5zdHJva2VTdHlsZSA9IG91dGxpbmU7XG4gIGN0eC5saW5lV2lkdGggPSA0LjU7XG4gIHJvdW5kUmVjdChjdHgsIC0zNiwgLTE4LCA3MiwgNjIsIDIyKTtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIFdhcm0gY3VmZiAvIHdyaXN0IGJhc2VcbiAgY3R4LmZpbGxTdHlsZSA9ICcjMzg4OGM0JztcbiAgcm91bmRSZWN0KGN0eCwgLTI2LCAzNiwgNTIsIDE2LCA2KTtcbiAgY3R4LmZpbGwoKTtcbiAgY3R4LnN0cm9rZSgpO1xuXG4gIC8vIEN1cmxlZCBmaW5nZXJzIGRyYXduIGNsZWFubHkgb24gdG9wIG9mIHBhbG0gc28gY291bnQgaXMgdW5taXN0YWthYmxlXG4gIGNvbnN0IGRyYXdDdXJsZWQgPSAoeDogbnVtYmVyLCB5OiBudW1iZXIsIHc6IG51bWJlcikgPT4ge1xuICAgIGN0eC5maWxsU3R5bGUgPSBza2luU2hhZG93O1xuICAgIGN0eC5zdHJva2VTdHlsZSA9IG91dGxpbmU7XG4gICAgY3R4LmxpbmVXaWR0aCA9IDQ7XG4gICAgcm91bmRSZWN0KGN0eCwgeCAtIHcgLyAyLCB5IC0gMTAsIHcsIDI0LCB3IC8gMik7XG4gICAgY3R4LmZpbGwoKTtcbiAgICBjdHguc3Ryb2tlKCk7XG4gIH07XG5cbiAgaWYgKCF1cC5pbmRleCkgZHJhd0N1cmxlZCgtMjIsIC02LCAxNik7XG4gIGlmICghdXAubWlkZGxlKSBkcmF3Q3VybGVkKC01LCAtNiwgMTYpO1xuICBpZiAoIXVwLnJpbmcpIGRyYXdDdXJsZWQoMTIsIC02LCAxNik7XG4gIGlmICghdXAucGlua3kpIGRyYXdDdXJsZWQoMjcsIC0yLCAxNCk7XG4gIGlmICghdXAudGh1bWIpIHtcbiAgICBjdHguc2F2ZSgpO1xuICAgIGN0eC50cmFuc2xhdGUoLTIyLCAxNik7XG4gICAgY3R4LnJvdGF0ZSgwLjUpO1xuICAgIGRyYXdDdXJsZWQoMCwgMCwgMTYpO1xuICAgIGN0eC5yZXN0b3JlKCk7XG4gIH1cblxuICBjdHgucmVzdG9yZSgpO1xufVxuXG5mdW5jdGlvbiBkcmF3RmluZ2Vyc1BhdHRlcm4oY3R4OiBDYW52YXNSZW5kZXJpbmdDb250ZXh0MkQsIHNpemU6IG51bWJlciwgdmFsdWU6IG51bWJlcik6IHZvaWQge1xuICBpZiAodmFsdWUgPD0gNSkge1xuICAgIGRyYXdTaW5nbGVIYW5kKGN0eCwgc2l6ZSAqIDAuNSwgc2l6ZSAqIDAuNTgsIChzaXplIC8gMTgwKSAqIDAuOTYsIHZhbHVlLCBmYWxzZSk7XG4gIH0gZWxzZSB7XG4gICAgLy8gTGVmdCBoYW5kID0gZnVsbCA1LCByaWdodCBoYW5kID0gdmFsdWUgLSA1XG4gICAgY29uc3QgcyA9IChzaXplIC8gMTgwKSAqIDAuNjI7XG4gICAgZHJhd1NpbmdsZUhhbmQoY3R4LCBzaXplICogMC4yOSwgc2l6ZSAqIDAuNTgsIHMsIDUsIGZhbHNlKTtcbiAgICBkcmF3U2luZ2xlSGFuZChjdHgsIHNpemUgKiAwLjcxLCBzaXplICogMC41OCwgcywgdmFsdWUgLSA1LCB0cnVlKTtcbiAgfVxufVxuXG5mdW5jdGlvbiByb3VuZFJlY3QoXG4gIGN0eDogQ2FudmFzUmVuZGVyaW5nQ29udGV4dDJELFxuICB4OiBudW1iZXIsXG4gIHk6IG51bWJlcixcbiAgdzogbnVtYmVyLFxuICBoOiBudW1iZXIsXG4gIHI6IG51bWJlclxuKTogdm9pZCB7XG4gIGNvbnN0IHJyID0gTWF0aC5taW4ociwgdyAvIDIsIGggLyAyKTtcbiAgY3R4LmJlZ2luUGF0aCgpO1xuICBjdHgubW92ZVRvKHggKyByciwgeSk7XG4gIGN0eC5hcmNUbyh4ICsgdywgeSwgeCArIHcsIHkgKyBoLCBycik7XG4gIGN0eC5hcmNUbyh4ICsgdywgeSArIGgsIHgsIHkgKyBoLCBycik7XG4gIGN0eC5hcmNUbyh4LCB5ICsgaCwgeCwgeSwgcnIpO1xuICBjdHguYXJjVG8oeCwgeSwgeCArIHcsIHksIHJyKTtcbiAgY3R4LmNsb3NlUGF0aCgpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdGVBbGxQYXR0ZXJuVGV4dHVyZXMoc2NlbmU6IFBoYXNlci5TY2VuZSk6IHZvaWQge1xuICBjb25zdCBzaXplID0gMTkyO1xuICBjb25zdCB0eXBlczogU3ViaXRpemVQYXR0ZXJuVHlwZVtdID0gWydkb3RzJywgJ3RlbmZyYW1lJywgJ2ZpbmdlcnMnXTtcblxuICBmb3IgKGNvbnN0IHR5cGUgb2YgdHlwZXMpIHtcbiAgICBmb3IgKGxldCB2ID0gMTsgdiA8PSAxMDsgdisrKSB7XG4gICAgICBjb25zdCBrZXkgPSBnZXRQYXR0ZXJuVGV4dHVyZUtleSh2LCB0eXBlKTtcbiAgICAgIGlmIChzY2VuZS50ZXh0dXJlcy5leGlzdHMoa2V5KSkgY29udGludWU7XG5cbiAgICAgIGNvbnN0IGNhbnZhc1RleCA9IHNjZW5lLnRleHR1cmVzLmNyZWF0ZUNhbnZhcyhrZXksIHNpemUsIHNpemUpO1xuICAgICAgaWYgKCFjYW52YXNUZXgpIGNvbnRpbnVlO1xuICAgICAgY29uc3QgY3R4ID0gY2FudmFzVGV4LmdldENvbnRleHQoKTtcbiAgICAgIGN0eC5jbGVhclJlY3QoMCwgMCwgc2l6ZSwgc2l6ZSk7XG5cbiAgICAgIGlmICh0eXBlID09PSAnZG90cycpIHtcbiAgICAgICAgZHJhd0RvdHNQYXR0ZXJuKGN0eCwgc2l6ZSwgdik7XG4gICAgICB9IGVsc2UgaWYgKHR5cGUgPT09ICd0ZW5mcmFtZScpIHtcbiAgICAgICAgZHJhd1RlbkZyYW1lUGF0dGVybihjdHgsIHNpemUsIHYpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZHJhd0ZpbmdlcnNQYXR0ZXJuKGN0eCwgc2l6ZSwgdik7XG4gICAgICB9XG4gICAgICBjYW52YXNUZXgucmVmcmVzaCgpO1xuICAgIH1cbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdGVQYXJ0aWNsZVRleHR1cmVzKHNjZW5lOiBQaGFzZXIuU2NlbmUpOiB2b2lkIHtcbiAgaWYgKCFzY2VuZS50ZXh0dXJlcy5leGlzdHMoJ2Z4X3N0YXInKSkge1xuICAgIGNvbnN0IHRleCA9IHNjZW5lLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnZnhfc3RhcicsIDQ4LCA0OCk7XG4gICAgaWYgKHRleCkge1xuICAgICAgY29uc3QgY3R4ID0gdGV4LmdldENvbnRleHQoKTtcbiAgICAgIGN0eC50cmFuc2xhdGUoMjQsIDI0KTtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTA7IGkrKykge1xuICAgICAgICBjb25zdCByYWQgPSBpICUgMiA9PT0gMCA/IDIwIDogOTtcbiAgICAgICAgY29uc3QgYW5nID0gKGkgKiBNYXRoLlBJKSAvIDUgLSBNYXRoLlBJIC8gMjtcbiAgICAgICAgY29uc3QgcHggPSBNYXRoLmNvcyhhbmcpICogcmFkO1xuICAgICAgICBjb25zdCBweSA9IE1hdGguc2luKGFuZykgKiByYWQ7XG4gICAgICAgIGlmIChpID09PSAwKSBjdHgubW92ZVRvKHB4LCBweSk7XG4gICAgICAgIGVsc2UgY3R4LmxpbmVUbyhweCwgcHkpO1xuICAgICAgfVxuICAgICAgY3R4LmNsb3NlUGF0aCgpO1xuICAgICAgY3R4LmZpbGxTdHlsZSA9ICcjZmZmNWI4JztcbiAgICAgIGN0eC5maWxsKCk7XG4gICAgICBjdHgubGluZVdpZHRoID0gMi41O1xuICAgICAgY3R4LnN0cm9rZVN0eWxlID0gJyNjNDdiMTYnO1xuICAgICAgY3R4LnN0cm9rZSgpO1xuICAgICAgdGV4LnJlZnJlc2goKTtcbiAgICB9XG4gIH1cblxuICBpZiAoIXNjZW5lLnRleHR1cmVzLmV4aXN0cygnZnhfcHVmZicpKSB7XG4gICAgY29uc3QgdGV4ID0gc2NlbmUudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdmeF9wdWZmJywgNjQsIDY0KTtcbiAgICBpZiAodGV4KSB7XG4gICAgICBjb25zdCBjdHggPSB0ZXguZ2V0Q29udGV4dCgpO1xuICAgICAgY29uc3QgZ3JhZCA9IGN0eC5jcmVhdGVSYWRpYWxHcmFkaWVudCgzMiwgMzIsIDQsIDMyLCAzMiwgMjgpO1xuICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyNTIsIDI0NSwgMC45NSknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNjUsICdyZ2JhKDI1NSwgMjQ4LCAyMzUsIDAuNiknKTtcbiAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDEsICdyZ2JhKDI1NSwgMjQ4LCAyMzUsIDApJyk7XG4gICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgIGN0eC5iZWdpblBhdGgoKTtcbiAgICAgIGN0eC5hcmMoMzIsIDMyLCAyOCwgMCwgTWF0aC5QSSAqIDIpO1xuICAgICAgY3R4LmZpbGwoKTtcbiAgICAgIHRleC5yZWZyZXNoKCk7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgQ0FSX0NPTE9SUywgZ2V0TGV2ZWxDb25maWcgfSBmcm9tICcuLi9sZXZlbHMnO1xuaW1wb3J0IHtcbiAgREVGQVVMVF9TQVZFLFxuICBoaWRlUGxhdGZvcm1HYW1lcGFkLFxuICBpc0NvYXJzZVBvaW50ZXIsXG4gIGxvYWRTYXZlRGF0YSxcbiAgcGVyc2lzdFNhdmVEYXRhLFxuICByZWdpc3RlckF1dG9TYXZlLFxuICB0cmlnZ2VySGFwdGljLFxufSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBnZXREZWNvbXBvc2l0aW9uLCBnZXRQYXR0ZXJuVGV4dHVyZUtleSB9IGZyb20gJy4uL3N1Yml0aXplUGF0dGVybnMnO1xuaW1wb3J0IHtcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIExldmVsQ29uZmlnLFxuICBQbGF5U3ViU3RhdGUsXG4gIFNhdmVEYXRhLFxuICBTdWJpdGl6ZVBhdHRlcm5UeXBlLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBDb252ZXlvckNyYXRlIHtcbiAgaWQ6IG51bWJlcjtcbiAgdmFsdWU6IG51bWJlcjtcbiAgcGF0dGVybjogU3ViaXRpemVQYXR0ZXJuVHlwZTtcbiAgcmFpbmJvdzogYm9vbGVhbjtcbiAgcHJvZ3Jlc3M6IG51bWJlcjsgLy8gMCAobGVmdCBjaHV0ZSkgdG8gMSAocmlnaHQgYnVtcGVyKVxuICBzcGF3blRpbWU6IG51bWJlcjtcbiAgcm91dGluZzogYm9vbGVhbjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBmcmFtZUltZzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwYXR0ZXJuSW1nOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGdsb3dSZWN0OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG59XG5cbmludGVyZmFjZSBUcmFpbkNhclNsb3Qge1xuICBjYXJOdW1iZXI6IG51bWJlcjtcbiAgcm93OiBudW1iZXI7XG4gIGNvbDogbnVtYmVyO1xuICBiYXNlWDogbnVtYmVyO1xuICBiYXNlWTogbnVtYmVyO1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgbG9hZGVkQ291bnQ6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBjYXJTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgYmFubmVyR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIG51bVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzd2l0Y2hHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgc3dpdGNoQW5nbGU6IG51bWJlcjtcbiAgc2VsZWN0UmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBjYXJnb0dyb3VwOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBoaXRab25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbn1cblxuaW50ZXJmYWNlIExheW91dE1ldHJpY3Mge1xuICBXOiBudW1iZXI7XG4gIEg6IG51bWJlcjtcbiAgaXNDb21wYWN0OiBib29sZWFuO1xuICBodWRIOiBudW1iZXI7XG4gIGJlbHRMZWZ0OiBudW1iZXI7XG4gIGJlbHRSaWdodDogbnVtYmVyO1xuICBiZWx0WTogbnVtYmVyO1xuICBiZWx0SDogbnVtYmVyO1xuICBjcmF0ZVNpemU6IG51bWJlcjtcbiAgc3RhdGlvbm1hc3Rlclg6IG51bWJlcjtcbiAgc3RhdGlvbm1hc3Rlclk6IG51bWJlcjtcbiAgc3RhdGlvbm1hc3RlclNjYWxlOiBudW1iZXI7XG4gIHRyYWNrc1RvcDogbnVtYmVyO1xuICB0cmFja3NCb3R0b206IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFN0YXRpb25TY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIC8vIENvcmUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHN1YlN0YXRlOiBQbGF5U3ViU3RhdGUgPSAncnVubmluZyc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgc2F2ZURhdGE6IFNhdmVEYXRhID0geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgcHJpdmF0ZSBhdWRpbyE6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlOiAoKSA9PiB2b2lkID0gKCkgPT4ge307XG5cbiAgLy8gUnVuIHN0YXRzXG4gIHByaXZhdGUgbGV2ZWwgPSAxO1xuICBwcml2YXRlIGxldmVsQ29uZmlnOiBMZXZlbENvbmZpZyA9IGdldExldmVsQ29uZmlnKDEpO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDU7XG4gIHByaXZhdGUgcmVhZG9ubHkgbWF4TGl2ZXMgPSA1O1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgbWF4U3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBhdHRlbXB0cyA9IDA7XG4gIHByaXZhdGUgY29ycmVjdENvdW50ID0gMDtcbiAgcHJpdmF0ZSBjcmF0ZXNMb2FkZWQgPSAwO1xuXG4gIC8vIENvbnZleW9yICYgc2ltdWxhdGlvbiBzdGF0ZVxuICBwcml2YXRlIGNyYXRlczogQ29udmV5b3JDcmF0ZVtdID0gW107XG4gIHByaXZhdGUgbmV4dENyYXRlSWQgPSAxO1xuICBwcml2YXRlIHNwYXduVGltZXIgPSAwO1xuICBwcml2YXRlIGVsYXBzZWRUaW1lID0gMDtcbiAgcHJpdmF0ZSBiZWx0U2Nyb2xsID0gMDtcbiAgcHJpdmF0ZSBsYXN0U3Bhd25WYWx1ZSA9IC0xO1xuICBwcml2YXRlIHNlbGVjdGVkQ2FyID0gMTtcbiAgcHJpdmF0ZSByZXBsYXlUaW1lciA9IDA7XG4gIHByaXZhdGUgZGVwYXJ0VGltZXIgPSAwO1xuICBwcml2YXRlIHN0ZWFtVGltZXIgPSAwO1xuICBwcml2YXRlIHN0YXRpb25tYXN0ZXJQb3NlID0gMDtcbiAgcHJpdmF0ZSBzdGF0aW9ubWFzdGVyUG9zZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBnYW1lcGFkQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIHRyYWluT2Zmc2V0WCA9IDA7XG5cbiAgLy8gTGF5b3V0XG4gIHByaXZhdGUgbGF5b3V0ITogTGF5b3V0TWV0cmljcztcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyITogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIC8vIERpc3BsYXkgZ3JvdXBzICYgb2JqZWN0c1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY29udmV5b3JHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdHJhY2tzR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGFjdGl2ZVBvaW50ZXJHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdHJhaW5Sb290ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBsb2NvbW90aXZlU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNhclNsb3RzOiBUcmFpbkNhclNsb3RbXSA9IFtdO1xuICBwcml2YXRlIHN0YXRpb25tYXN0ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIGZ4TGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIEhVRCBvYmplY3RzXG4gIHByaXZhdGUgaHVkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBodWRCZ0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBodWRMZXZlbFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRQcm9nQmFyQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGh1ZFByb2dCYXJGaWxsITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBodWRQcm9nVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZFN0cmVha1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRUaWNrZXRzR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG11dGVCdG5Db250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gT3ZlcmxheXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHJlcGxheU92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGxldmVsQmFubmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBnYW1lT3Zlck92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIEtleWJvYXJkXG4gIHByaXZhdGUga2V5SGFuZGxlciE6IChldjogS2V5Ym9hcmRFdmVudCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1N0YXRpb25TY2VuZScgfSk7XG4gIH1cblxuICBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnN1YlN0YXRlID0gJ3J1bm5pbmcnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5sZXZlbCA9IDE7XG4gICAgdGhpcy5sZXZlbENvbmZpZyA9IGdldExldmVsQ29uZmlnKDEpO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSB0aGlzLm1heExpdmVzO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLm1heFN0cmVhayA9IDA7XG4gICAgdGhpcy5hdHRlbXB0cyA9IDA7XG4gICAgdGhpcy5jb3JyZWN0Q291bnQgPSAwO1xuICAgIHRoaXMuY3JhdGVzTG9hZGVkID0gMDtcbiAgICB0aGlzLmNyYXRlcyA9IFtdO1xuICAgIHRoaXMuY2FyU2xvdHMgPSBbXTtcbiAgICB0aGlzLm5leHRDcmF0ZUlkID0gMTtcbiAgICB0aGlzLnNwYXduVGltZXIgPSAwO1xuICAgIHRoaXMuZWxhcHNlZFRpbWUgPSAwO1xuICAgIHRoaXMuYmVsdFNjcm9sbCA9IDA7XG4gICAgdGhpcy5sYXN0U3Bhd25WYWx1ZSA9IC0xO1xuICAgIHRoaXMuc2VsZWN0ZWRDYXIgPSAxO1xuICAgIHRoaXMucmVwbGF5VGltZXIgPSAwO1xuICAgIHRoaXMuZGVwYXJ0VGltZXIgPSAwO1xuICAgIHRoaXMuc3RlYW1UaW1lciA9IDA7XG4gICAgdGhpcy5zdGF0aW9ubWFzdGVyUG9zZSA9IDA7XG4gICAgdGhpcy5zdGF0aW9ubWFzdGVyUG9zZVRpbWVyID0gMDtcbiAgICB0aGlzLnRyYWluT2Zmc2V0WCA9IDA7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgaGlkZVBsYXRmb3JtR2FtZXBhZCgpO1xuXG4gICAgdGhpcy5hdWRpbyA9IG5ldyBBdWRpb01hbmFnZXIodGhpcywgdGhpcy5zYXZlRGF0YS5tdXRlZCk7XG4gICAgdGhpcy5jb21wdXRlTGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIC8vIEJhY2tncm91bmRcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3RhdGlvbl9iZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBDb252ZXlvciBncmFwaGljcyAmIHRyYWNrcyBncmFwaGljc1xuICAgIHRoaXMuY29udmV5b3JHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLnRyYWNrc0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMuYWN0aXZlUG9pbnRlckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMzUpO1xuXG4gICAgLy8gVHJhaW4gcm9vdCBjb250YWluZXIgKHNoaWZ0cyByaWdodCBkdXJpbmcgZGVwYXJ0dXJlKVxuICAgIHRoaXMudHJhaW5Sb290ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDIwKTtcbiAgICB0aGlzLmxvY29tb3RpdmVTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbG9jb21vdGl2ZScpLnNldE9yaWdpbigwLjUsIDAuODgpO1xuICAgIHRoaXMudHJhaW5Sb290LmFkZCh0aGlzLmxvY29tb3RpdmVTcHJpdGUpO1xuXG4gICAgLy8gU3RhdGlvbm1hc3RlciBzdGFuZGluZyBvbiBwbGF0Zm9ybSByaWdodCBzaWRlXG4gICAgdGhpcy5zdGF0aW9ubWFzdGVyID0gdGhpcy5hZGRcbiAgICAgIC5zcHJpdGUoMCwgMCwgJ3N0YXRpb25tYXN0ZXInLCAwKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuOTQpXG4gICAgICAuc2V0RGVwdGgoMjgpO1xuXG4gICAgLy8gRWZmZWN0cyBsYXllciBmb3IgZmxvYXRpbmcgc2NvcmVzLCBzdGFycywgc3RlYW0gcHVmZnMsIHR1bWJsaW5nIGNyYXRlc1xuICAgIHRoaXMuZnhMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg0NSk7XG5cbiAgICAvLyBCdWlsZCBIVUQgJiBvdmVybGF5c1xuICAgIHRoaXMuY3JlYXRlSHVkKCk7XG4gICAgdGhpcy5jcmVhdGVUaXRsZU92ZXJsYXkoKTtcbiAgICB0aGlzLmNyZWF0ZVJlcGxheU92ZXJsYXkoKTtcbiAgICB0aGlzLmNyZWF0ZUxldmVsQmFubmVyKCk7XG4gICAgdGhpcy5jcmVhdGVHYW1lT3Zlck92ZXJsYXkoKTtcblxuICAgIC8vIEJ1aWxkIGluaXRpYWwgdHJhaW4gY2FycyBmb3IgTGV2ZWwgMSBwcmV2aWV3IG9uIHRpdGxlIHNjcmVlblxuICAgIHRoaXMucmVidWlsZFRyYWluQ2FycygpO1xuICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcblxuICAgIC8vIFNob3cgdGl0bGUgc2NyZWVuIG92ZXIgbGl2ZSBhbmltYXRlZCBzdGF0aW9uXG4gICAgdGhpcy5zZXRTY3JlZW4oJ3RpdGxlJyk7XG5cbiAgICAvLyBIeWRyYXRlIHNhdmVkIGhpZ2ggc2NvcmUgJiBtdXRlIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgYm9vdFxuICAgIGxvYWRTYXZlRGF0YSgpLnRoZW4oKGxvYWRlZCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNjZW5lIHx8ICF0aGlzLnNjZW5lLmlzQWN0aXZlKCkpIHJldHVybjtcbiAgICAgIHRoaXMuc2F2ZURhdGEgPSBsb2FkZWQ7XG4gICAgICB0aGlzLmF1ZGlvLnNldE11dGVkKGxvYWRlZC5tdXRlZCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVWaXN1YWwoKTtcbiAgICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiAoe1xuICAgICAgLi4udGhpcy5zYXZlRGF0YSxcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgYmVzdExldmVsOiBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RMZXZlbCwgdGhpcy5sZXZlbCksXG4gICAgICBiZXN0U3RyZWFrOiBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RTdHJlYWssIHRoaXMubWF4U3RyZWFrKSxcbiAgICAgIG11dGVkOiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSxcbiAgICB9KSk7XG5cbiAgICAvLyBCaW5kIGlucHV0XG4gICAgdGhpcy5rZXlIYW5kbGVyID0gKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB0aGlzLmhhbmRsZUtleURvd24oZXYpO1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5rZXlIYW5kbGVyKTtcblxuICAgIC8vIFJlc2l6ZSBsaXN0ZW5lclxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5jb21wdXRlTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgICAgdGhpcy5hcHBseUxheW91dCgpO1xuICAgICAgdGhpcy5yZWJ1aWxkT3ZlcmxheXNGb3JSZXNpemUoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG5cbiAgICAvLyBSZWdpc3RlciBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZVxuICAgIHRoaXMucmVnaXN0ZXJHYW1lSGFuZGxlKCk7XG5cbiAgICAvLyBDbGVhbiB0ZWFyZG93biBvbiBzaHV0ZG93blxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICB3aW5kb3cucmVtb3ZlRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHRoaXMua2V5SGFuZGxlcik7XG4gICAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUoKTtcbiAgICAgIHRoaXMuYXVkaW8uZGVzdHJveSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTGF5b3V0KHdpZHRoOiBudW1iZXIsIGhlaWdodDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgVyA9IE1hdGgubWF4KDMyMCwgd2lkdGgpO1xuICAgIGNvbnN0IEggPSBNYXRoLm1heCgyODAsIGhlaWdodCk7XG4gICAgY29uc3QgaXNDb21wYWN0ID0gSCA8IDUwMCB8fCBXIDwgOTAwO1xuICAgIGNvbnN0IGh1ZEggPSBQaGFzZXIuTWF0aC5DbGFtcChIICogMC4xMzUsIDUwLCA3Mik7XG5cbiAgICBjb25zdCBiZWx0TGVmdCA9IE1hdGgubWF4KDI0LCBXICogMC4wNDUpO1xuICAgIGNvbnN0IGJlbHRSaWdodCA9IFcgKiAwLjc4O1xuICAgIGNvbnN0IGNyYXRlU2l6ZSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKEggKiAwLjE2NSwgKGJlbHRSaWdodCAtIGJlbHRMZWZ0KSAqIDAuMTYpLCA1NCwgMTA4KTtcbiAgICBjb25zdCBiZWx0WSA9IGh1ZEggKyBjcmF0ZVNpemUgKiAxLjEyICsgKGlzQ29tcGFjdCA/IDEwIDogMTgpO1xuICAgIGNvbnN0IGJlbHRIID0gTWF0aC5tYXgoMTgsIGNyYXRlU2l6ZSAqIDAuMjYpO1xuXG4gICAgY29uc3Qgc3RhdGlvbm1hc3RlclggPSBXICogMC44OTU7XG4gICAgY29uc3Qgc3RhdGlvbm1hc3RlclNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoKEggKiAwLjI3KSAvIDMxNSwgMC4yNCwgMC41KTtcbiAgICAvLyBQb3NpdGlvbiBib290cyBvbiBhIGNvbmR1Y3RvciBwbGF0Zm9ybSBhbGlnbmVkIGp1c3QgYmVsb3cgdGhlIGNvbnZleW9yIHNvIGhhdCBzdGF5cyBjbGVhciBvZiBIVURcbiAgICBjb25zdCBzdGF0aW9ubWFzdGVyWSA9IE1hdGgubWF4KGh1ZEggKyAzMTUgKiBzdGF0aW9ubWFzdGVyU2NhbGUgKyAxMiwgYmVsdFkgKyBiZWx0SCAqIDAuNSArIDMyKTtcblxuICAgIGNvbnN0IHRyYWNrc1RvcCA9IE1hdGgubWF4KGJlbHRZICsgYmVsdEggKiAwLjY1ICsgKGlzQ29tcGFjdCA/IDEyIDogMjIpLCBIICogMC41Mik7XG4gICAgY29uc3QgdHJhY2tzQm90dG9tID0gSCAtIChpc0NvbXBhY3QgPyAxMCA6IDE4KTtcblxuICAgIHRoaXMubGF5b3V0ID0ge1xuICAgICAgVyxcbiAgICAgIEgsXG4gICAgICBpc0NvbXBhY3QsXG4gICAgICBodWRILFxuICAgICAgYmVsdExlZnQsXG4gICAgICBiZWx0UmlnaHQsXG4gICAgICBiZWx0WSxcbiAgICAgIGJlbHRILFxuICAgICAgY3JhdGVTaXplLFxuICAgICAgc3RhdGlvbm1hc3RlclgsXG4gICAgICBzdGF0aW9ubWFzdGVyWSxcbiAgICAgIHN0YXRpb25tYXN0ZXJTY2FsZSxcbiAgICAgIHRyYWNrc1RvcCxcbiAgICAgIHRyYWNrc0JvdHRvbSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUxheW91dCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IFcsIEgsIHN0YXRpb25tYXN0ZXJYLCBzdGF0aW9ubWFzdGVyWSwgc3RhdGlvbm1hc3RlclNjYWxlIH0gPSB0aGlzLmxheW91dDtcblxuICAgIC8vIENvdmVyLXNjYWxlIGJhY2tncm91bmRcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgoVyAvIDIwNDgsIEggLyAxMDI0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24oVyAvIDIsIEggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIFBvc2l0aW9uIHN0YXRpb25tYXN0ZXJcbiAgICB0aGlzLnN0YXRpb25tYXN0ZXIuc2V0UG9zaXRpb24oc3RhdGlvbm1hc3RlclgsIHN0YXRpb25tYXN0ZXJZKS5zZXRTY2FsZShzdGF0aW9ubWFzdGVyU2NhbGUpO1xuXG4gICAgLy8gTGF5b3V0IHRyYWluIGNhcnMgJiBsb2NvbW90aXZlXG4gICAgdGhpcy5sYXlvdXRUcmFpbkNhcnMoKTtcblxuICAgIC8vIFJlZHJhdyBzdGF0aWMgdHJhY2tzICYgY29udmV5b3JcbiAgICB0aGlzLmRyYXdUcmFja3MoKTtcbiAgICB0aGlzLmRyYXdDb252ZXlvcigpO1xuXG4gICAgLy8gUmVwb3NpdGlvbiBhY3RpdmUgY3JhdGVzXG4gICAgdGhpcy51cGRhdGVDcmF0ZVBvc2l0aW9ucygpO1xuXG4gICAgLy8gTGF5b3V0IEhVRFxuICAgIHRoaXMubGF5b3V0SHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg2MCk7XG4gICAgdGhpcy5odWRCZ0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKHRoaXMuaHVkQmdHZngpO1xuXG4gICAgdGhpcy5odWRMZXZlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0xWTCAxIFx1MDBCNyBNb3JuaW5nIExvY2FsJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjNWEzMTE0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLmh1ZFByb2dCYXJCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAxNDAsIDE0LCAweGQ0YWU3OCkuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5odWRQcm9nQmFyQmcuc2V0U3Ryb2tlU3R5bGUoMiwgMHg1YTMxMTQpO1xuICAgIHRoaXMuaHVkUHJvZ0JhckZpbGwgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgNCwgMTAsIDB4NGVhMzU4KS5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMuaHVkUHJvZ1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzAgLyA4Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyM1YTMxMTQnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLmh1ZFNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0NPUkUgMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgIGNvbG9yOiAnIzVhMzExNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLmh1ZFN0cmVha1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NUUkVBSyAwIFx1MDBCNyAxMDAlJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyM4ZjQ3MTcnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuaHVkVGlja2V0c0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAvLyBNdXRlIGJ1dHRvblxuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICBjb25zdCBtdXRlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIG11dGVCZy5maWxsU3R5bGUoMHhmOGU2YzEsIDEpO1xuICAgIG11dGVCZy5maWxsUm91bmRlZFJlY3QoLTIyLCAtMjIsIDQ0LCA0NCwgMTApO1xuICAgIG11dGVCZy5saW5lU3R5bGUoMywgMHg1YTMxMTQsIDEpO1xuICAgIG11dGVCZy5zdHJva2VSb3VuZGVkUmVjdCgtMjIsIC0yMiwgNDQsIDQ0LCAxMCk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0ZYJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjNWEzMTE0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3QgbXV0ZVpvbmUgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUoMCwgMCwgNDYsIDQ2KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5tdXRlZCA9IG11dGVkO1xuICAgICAgICBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlRGF0YSk7XG4gICAgICAgIHRoaXMudXBkYXRlTXV0ZVZpc3VhbCgpO1xuICAgICAgfSk7XG4gICAgdGhpcy5tdXRlQnRuQ29udGFpbmVyLmFkZChbbXV0ZUJnLCB0aGlzLm11dGVCdG5UZXh0LCBtdXRlWm9uZV0pO1xuXG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMuaHVkTGV2ZWxUZXh0LFxuICAgICAgdGhpcy5odWRQcm9nQmFyQmcsXG4gICAgICB0aGlzLmh1ZFByb2dCYXJGaWxsLFxuICAgICAgdGhpcy5odWRQcm9nVGV4dCxcbiAgICAgIHRoaXMuaHVkU2NvcmVUZXh0LFxuICAgICAgdGhpcy5odWRTdHJlYWtUZXh0LFxuICAgICAgdGhpcy5odWRUaWNrZXRzR2Z4LFxuICAgICAgdGhpcy5tdXRlQnRuQ29udGFpbmVyLFxuICAgIF0pO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0SHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgVywgaHVkSCwgaXNDb21wYWN0IH0gPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBwYWRYID0gaXNDb21wYWN0ID8gMTIgOiAxODtcbiAgICAvLyBMZWF2ZSB0b3AtbGVmdCBob3N0IG1lbnUgYnJlYXRoaW5nIHJvb20gb24gbmFycm93L3RvdWNoIHZpZXdwb3J0c1xuICAgIGNvbnN0IGxlZnRTYWZlID0gVyA8IDkyMCA/IDU0IDogcGFkWDtcbiAgICBjb25zdCBiYXJZID0gODtcbiAgICBjb25zdCBwbGF0ZUggPSBodWRIIC0gMTQ7XG4gICAgY29uc3QgbWlkWSA9IGJhclkgKyBwbGF0ZUggLyAyO1xuXG4gICAgdGhpcy5odWRCZ0dmeC5jbGVhcigpO1xuXG4gICAgLy8gTGVmdCBwbGF0ZTogTGV2ZWwgJiBEZXBhcnR1cmUgUHJvZ3Jlc3NcbiAgICBjb25zdCBsZWZ0VyA9IE1hdGgubWluKGlzQ29tcGFjdCA/IDIyMCA6IDI5MCwgVyAqIDAuMzQpO1xuICAgIHRoaXMuZHJhd1dvb2RQbGF0ZSh0aGlzLmh1ZEJnR2Z4LCBsZWZ0U2FmZSwgYmFyWSwgbGVmdFcsIHBsYXRlSCwgMTIpO1xuXG4gICAgdGhpcy5odWRMZXZlbFRleHRcbiAgICAgIC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTVweCcgOiAnMTlweCcpXG4gICAgICAuc2V0UG9zaXRpb24obGVmdFNhZmUgKyAxMiwgYmFyWSArIHBsYXRlSCAqIDAuMzIpO1xuXG4gICAgY29uc3QgcHJvZ1cgPSBNYXRoLm1heCg3MCwgbGVmdFcgLSA3Nik7XG4gICAgdGhpcy5odWRQcm9nQmFyQmcuc2V0UG9zaXRpb24obGVmdFNhZmUgKyAxMiwgYmFyWSArIHBsYXRlSCAqIDAuNzIpO1xuICAgIHRoaXMuaHVkUHJvZ0JhckJnLnNldFNpemUocHJvZ1csIGlzQ29tcGFjdCA/IDEwIDogMTIpO1xuICAgIHRoaXMuaHVkUHJvZ0JhckZpbGwuc2V0UG9zaXRpb24obGVmdFNhZmUgKyAxNCwgYmFyWSArIHBsYXRlSCAqIDAuNzIpO1xuICAgIHRoaXMuaHVkUHJvZ0JhckZpbGwuaGVpZ2h0ID0gaXNDb21wYWN0ID8gNiA6IDg7XG4gICAgdGhpcy5odWRQcm9nVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihsZWZ0U2FmZSArIDE4ICsgcHJvZ1csIGJhclkgKyBwbGF0ZUggKiAwLjcyKTtcblxuICAgIC8vIENlbnRlciBwbGF0ZTogU2NvcmUgJiBTdHJlYWtcbiAgICBjb25zdCBjZW50ZXJXID0gTWF0aC5taW4oaXNDb21wYWN0ID8gMTc1IDogMjMwLCBXICogMC4yOCk7XG4gICAgY29uc3QgY2VudGVyWCA9IFcgLyAyIC0gY2VudGVyVyAvIDI7XG4gICAgaWYgKGNlbnRlclggPiBsZWZ0U2FmZSArIGxlZnRXICsgOCkge1xuICAgICAgdGhpcy5kcmF3V29vZFBsYXRlKHRoaXMuaHVkQmdHZngsIGNlbnRlclgsIGJhclksIGNlbnRlclcsIHBsYXRlSCwgMTIpO1xuICAgICAgdGhpcy5odWRTY29yZVRleHRcbiAgICAgICAgLnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICcxOHB4JyA6ICcyM3B4JylcbiAgICAgICAgLnNldFBvc2l0aW9uKFcgLyAyLCBiYXJZICsgcGxhdGVIICogMC4zNCk7XG4gICAgICB0aGlzLmh1ZFN0cmVha1RleHRcbiAgICAgICAgLnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4JylcbiAgICAgICAgLnNldFBvc2l0aW9uKFcgLyAyLCBiYXJZICsgcGxhdGVIICogMC43Myk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IHNoaWZ0ZWRYID0gbGVmdFNhZmUgKyBsZWZ0VyArIDg7XG4gICAgICB0aGlzLmRyYXdXb29kUGxhdGUodGhpcy5odWRCZ0dmeCwgc2hpZnRlZFgsIGJhclksIGNlbnRlclcsIHBsYXRlSCwgMTIpO1xuICAgICAgdGhpcy5odWRTY29yZVRleHRcbiAgICAgICAgLnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICcxN3B4JyA6ICcyMXB4JylcbiAgICAgICAgLnNldFBvc2l0aW9uKHNoaWZ0ZWRYICsgY2VudGVyVyAvIDIsIGJhclkgKyBwbGF0ZUggKiAwLjM0KTtcbiAgICAgIHRoaXMuaHVkU3RyZWFrVGV4dFxuICAgICAgICAuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKVxuICAgICAgICAuc2V0UG9zaXRpb24oc2hpZnRlZFggKyBjZW50ZXJXIC8gMiwgYmFyWSArIHBsYXRlSCAqIDAuNzMpO1xuICAgIH1cblxuICAgIC8vIFJpZ2h0OiBUaWNrZXRzIHBsYXRlICsgTXV0ZSBidXR0b25cbiAgICBjb25zdCBtdXRlWCA9IFcgLSBwYWRYIC0gMjI7XG4gICAgdGhpcy5tdXRlQnRuQ29udGFpbmVyLnNldFBvc2l0aW9uKG11dGVYLCBtaWRZKTtcblxuICAgIGNvbnN0IHRpY2tldFBsYXRlVyA9IGlzQ29tcGFjdCA/IDEyNCA6IDE1ODtcbiAgICBjb25zdCB0aWNrZXRQbGF0ZVggPSBtdXRlWCAtIDI4IC0gdGlja2V0UGxhdGVXO1xuICAgIHRoaXMuZHJhd1dvb2RQbGF0ZSh0aGlzLmh1ZEJnR2Z4LCB0aWNrZXRQbGF0ZVgsIGJhclksIHRpY2tldFBsYXRlVywgcGxhdGVILCAxMik7XG5cbiAgICB0aGlzLmRyYXdUaWNrZXRzKHRpY2tldFBsYXRlWCwgYmFyWSwgdGlja2V0UGxhdGVXLCBwbGF0ZUgpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3V29vZFBsYXRlKFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgcjogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGcuZmlsbFN0eWxlKDB4NGEyYjE0LCAwLjIyKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdCh4LCB5ICsgMywgdywgaCwgcik7XG4gICAgZy5maWxsU3R5bGUoMHhmZGYyZDYsIDAuOTYpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KHgsIHksIHcsIGgsIHIpO1xuICAgIGcubGluZVN0eWxlKDMsIDB4NmIzZTFiLCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHgsIHksIHcsIGgsIHIpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGlja2V0cyh4OiBudW1iZXIsIHk6IG51bWJlciwgdzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFRpY2tldHNHZnguY2xlYXIoKTtcbiAgICBjb25zdCBjb3VudCA9IHRoaXMubWF4TGl2ZXM7XG4gICAgY29uc3QgZ2FwID0gdyAvIChjb3VudCArIDAuOCk7XG4gICAgY29uc3QgdHcgPSBNYXRoLm1pbigyMCwgZ2FwICogMC43Mik7XG4gICAgY29uc3QgdGggPSBNYXRoLm1pbigyNiwgaCAqIDAuNTYpO1xuICAgIGNvbnN0IHN0YXJ0WCA9IHggKyAodyAtIChjb3VudCAtIDEpICogZ2FwKSAvIDI7XG4gICAgY29uc3QgY3kgPSB5ICsgaCAvIDI7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHR4ID0gc3RhcnRYICsgaSAqIGdhcDtcbiAgICAgIGNvbnN0IGFjdGl2ZSA9IGkgPCB0aGlzLmxpdmVzO1xuICAgICAgdGhpcy5odWRUaWNrZXRzR2Z4LmZpbGxTdHlsZShhY3RpdmUgPyAweGYyYjcyOSA6IDB4Y2JiMzhiLCBhY3RpdmUgPyAxIDogMC41NSk7XG4gICAgICB0aGlzLmh1ZFRpY2tldHNHZnguZmlsbFJvdW5kZWRSZWN0KHR4IC0gdHcgLyAyLCBjeSAtIHRoIC8gMiwgdHcsIHRoLCA0KTtcbiAgICAgIHRoaXMuaHVkVGlja2V0c0dmeC5saW5lU3R5bGUoMiwgYWN0aXZlID8gMHg1YTMxMTQgOiAweDhmNzQ1MCwgMSk7XG4gICAgICB0aGlzLmh1ZFRpY2tldHNHZnguc3Ryb2tlUm91bmRlZFJlY3QodHggLSB0dyAvIDIsIGN5IC0gdGggLyAyLCB0dywgdGgsIDQpO1xuICAgICAgaWYgKGFjdGl2ZSkge1xuICAgICAgICB0aGlzLmh1ZFRpY2tldHNHZnguZmlsbFN0eWxlKDB4ZmZmNGMyLCAxKTtcbiAgICAgICAgdGhpcy5odWRUaWNrZXRzR2Z4LmZpbGxDaXJjbGUodHgsIGN5LCBNYXRoLm1heCgyLjUsIHR3ICogMC4yKSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVNdXRlVmlzdWFsKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRUZXh0KG11dGVkID8gJ09GRicgOiAnU0ZYJyk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRDb2xvcihtdXRlZCA/ICcjOWI1YTNjJyA6ICcjMmQ3YTNlJyk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgeyBpc0NvbXBhY3QgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGxldmVsTGFiZWwgPSBpc0NvbXBhY3RcbiAgICAgID8gYExWTCAke3RoaXMubGV2ZWx9YFxuICAgICAgOiBgTFZMICR7dGhpcy5sZXZlbH0gXHUwMEI3ICR7dGhpcy5sZXZlbENvbmZpZy5uYW1lfWA7XG4gICAgdGhpcy5odWRMZXZlbFRleHQuc2V0VGV4dChsZXZlbExhYmVsKTtcblxuICAgIGNvbnN0IHJhdGlvID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5jcmF0ZXNMb2FkZWQgLyBNYXRoLm1heCgxLCB0aGlzLmxldmVsQ29uZmlnLnRhcmdldENyYXRlcyksIDAsIDEpO1xuICAgIHRoaXMuaHVkUHJvZ0JhckZpbGwud2lkdGggPSBNYXRoLm1heCg0LCAodGhpcy5odWRQcm9nQmFyQmcud2lkdGggLSA0KSAqIHJhdGlvKTtcbiAgICB0aGlzLmh1ZFByb2dUZXh0LnNldFRleHQoYCR7dGhpcy5jcmF0ZXNMb2FkZWR9LyR7dGhpcy5sZXZlbENvbmZpZy50YXJnZXRDcmF0ZXN9YCk7XG5cbiAgICB0aGlzLmh1ZFNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke3RoaXMuc2NvcmV9YCk7XG4gICAgY29uc3QgYWNjID0gdGhpcy5nZXRBY2N1cmFjeSgpO1xuICAgIHRoaXMuaHVkU3RyZWFrVGV4dC5zZXRUZXh0KGBTVFJFQUsgJHt0aGlzLnN0cmVha30gXHUwMEI3ICR7YWNjfSVgKTtcblxuICAgIC8vIFJlZHJhdyB0aWNrZXRzXG4gICAgY29uc3QgeyBXLCBodWRIIH0gPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBwYWRYID0gaXNDb21wYWN0ID8gMTIgOiAxODtcbiAgICBjb25zdCBtdXRlWCA9IFcgLSBwYWRYIC0gMjI7XG4gICAgY29uc3QgdGlja2V0UGxhdGVXID0gaXNDb21wYWN0ID8gMTI0IDogMTU4O1xuICAgIGNvbnN0IHRpY2tldFBsYXRlWCA9IG11dGVYIC0gMjggLSB0aWNrZXRQbGF0ZVc7XG4gICAgdGhpcy5kcmF3VGlja2V0cyh0aWNrZXRQbGF0ZVgsIDgsIHRpY2tldFBsYXRlVywgaHVkSCAtIDE0KTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0QWNjdXJhY3koKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy5hdHRlbXB0cyA9PT0gMCkgcmV0dXJuIDEwMDtcbiAgICByZXR1cm4gTWF0aC5yb3VuZCgodGhpcy5jb3JyZWN0Q291bnQgLyB0aGlzLmF0dGVtcHRzKSAqIDEwMCk7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRUcmFpbkNhcnMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzbG90IG9mIHRoaXMuY2FyU2xvdHMpIHtcbiAgICAgIHNsb3QuY29udGFpbmVyLmRlc3Ryb3kodHJ1ZSk7XG4gICAgfVxuICAgIHRoaXMuY2FyU2xvdHMgPSBbXTtcblxuICAgIGNvbnN0IG1heE51bSA9IHRoaXMubGV2ZWxDb25maWcubWF4TnVtO1xuICAgIGZvciAobGV0IG51bSA9IDE7IG51bSA8PSBtYXhOdW07IG51bSsrKSB7XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgICBjb25zdCBjYXJTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndHJhaW5fY2FyJykuc2V0T3JpZ2luKDAuNSwgMC44NSk7XG4gICAgICBjb25zdCBiYW5uZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3Qgc3dpdGNoR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IHNlbGVjdFJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgY2FyZ29Hcm91cCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcblxuICAgICAgY29uc3QgbnVtVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGAke251bX1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICczNnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICAgIHN0cm9rZTogJyM0YTJiMTQnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IGhpdFpvbmUgPSB0aGlzLmFkZFxuICAgICAgICAuem9uZSgwLCAwLCAxMDAsIDEwMClcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgICAub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnN1YlN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgICAgICAgIHRoaXMuc2VsZWN0ZWRDYXIgPSBudW07XG4gICAgICAgICAgICB0aGlzLnJvdXRlQWN0aXZlQ3JhdGVUb0NhcihudW0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfSlcbiAgICAgICAgLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHtcbiAgICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnN1YlN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgICAgICAgIHRoaXMuc2VsZWN0ZWRDYXIgPSBudW07XG4gICAgICAgICAgICB0aGlzLmRyYXdDYXJTZWxlY3Rpb25SaW5ncygpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG5cbiAgICAgIGNvbnRhaW5lci5hZGQoW2NhcmdvR3JvdXAsIGNhclNwcml0ZSwgYmFubmVyR2Z4LCBudW1UZXh0LCBzd2l0Y2hHZngsIHNlbGVjdFJpbmcsIGhpdFpvbmVdKTtcbiAgICAgIHRoaXMudHJhaW5Sb290LmFkZChjb250YWluZXIpO1xuXG4gICAgICB0aGlzLmNhclNsb3RzLnB1c2goe1xuICAgICAgICBjYXJOdW1iZXI6IG51bSxcbiAgICAgICAgcm93OiAwLFxuICAgICAgICBjb2w6IG51bSAtIDEsXG4gICAgICAgIGJhc2VYOiAwLFxuICAgICAgICBiYXNlWTogMCxcbiAgICAgICAgd2lkdGg6IDEwMCxcbiAgICAgICAgaGVpZ2h0OiA4MCxcbiAgICAgICAgbG9hZGVkQ291bnQ6IDAsXG4gICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgY2FyU3ByaXRlLFxuICAgICAgICBiYW5uZXJHZngsXG4gICAgICAgIG51bVRleHQsXG4gICAgICAgIHN3aXRjaEdmeCxcbiAgICAgICAgc3dpdGNoQW5nbGU6IC0wLjM1LFxuICAgICAgICBzZWxlY3RSaW5nLFxuICAgICAgICBjYXJnb0dyb3VwLFxuICAgICAgICBoaXRab25lLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5zZWxlY3RlZENhciA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuc2VsZWN0ZWRDYXIsIDEsIG1heE51bSk7XG4gICAgdGhpcy5sYXlvdXRUcmFpbkNhcnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0VHJhaW5DYXJzKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgVywgdHJhY2tzVG9wLCB0cmFja3NCb3R0b20sIGlzQ29tcGFjdCB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgY291bnQgPSB0aGlzLmNhclNsb3RzLmxlbmd0aDtcbiAgICBpZiAoY291bnQgPT09IDApIHJldHVybjtcblxuICAgIGNvbnN0IHVzZVR3b1Jvd3MgPSBjb3VudCA+IDU7XG4gICAgY29uc3Qgcm93MENvdW50ID0gdXNlVHdvUm93cyA/IDUgOiBjb3VudDtcbiAgICBjb25zdCByb3cxQ291bnQgPSB1c2VUd29Sb3dzID8gY291bnQgLSA1IDogMDtcblxuICAgIGNvbnN0IGF2YWlsSCA9IE1hdGgubWF4KDEyMCwgdHJhY2tzQm90dG9tIC0gdHJhY2tzVG9wKTtcbiAgICBjb25zdCBwYWRYID0gTWF0aC5tYXgoMTgsIFcgKiAwLjAzNSk7XG5cbiAgICAvLyBSZXNlcnZlIHJpZ2h0IHNwYWNlIG9uIHJvdyAwIGZvciB0aGUgbG9jb21vdGl2ZVxuICAgIGNvbnN0IGxvY29TbG90RmFjdG9yID0gMS4xODtcbiAgICBjb25zdCBtYXhDb2xzUm93MCA9IHJvdzBDb3VudCArIGxvY29TbG90RmFjdG9yO1xuICAgIGNvbnN0IHVzYWJsZVcgPSBXIC0gcGFkWCAqIDI7XG4gICAgY29uc3QgY2FyU2xvdFcgPSBNYXRoLm1pbih1c2FibGVXIC8gbWF4Q29sc1JvdzAsIGlzQ29tcGFjdCA/IDEzMiA6IDE3OCk7XG4gICAgY29uc3Qgcm93SCA9IHVzZVR3b1Jvd3MgPyBhdmFpbEggKiAwLjQ4IDogYXZhaWxIICogMC44MjtcbiAgICBjb25zdCBjYXJTY2FsZSA9IE1hdGgubWluKChjYXJTbG90VyAqIDEuMTgpIC8gMzA1LCAocm93SCAqIDAuODUpIC8gMTcwKTtcblxuICAgIGNvbnN0IHJvdzBZID0gdXNlVHdvUm93cyA/IHRyYWNrc1RvcCArIGF2YWlsSCAqIDAuNDQgOiB0cmFja3NUb3AgKyBhdmFpbEggKiAwLjcyO1xuICAgIGNvbnN0IHJvdzFZID0gdHJhY2tzVG9wICsgYXZhaWxIICogMC45MjtcblxuICAgIGNvbnN0IHJvdzBUb3RhbFcgPSByb3cwQ291bnQgKiBjYXJTbG90VyArIGNhclNsb3RXICogbG9jb1Nsb3RGYWN0b3I7XG4gICAgY29uc3Qgcm93MFN0YXJ0WCA9IChXIC0gcm93MFRvdGFsVykgLyAyICsgY2FyU2xvdFcgKiAwLjU7XG5cbiAgICBjb25zdCByb3cxVG90YWxXID0gcm93MUNvdW50ICogY2FyU2xvdFc7XG4gICAgY29uc3Qgcm93MVN0YXJ0WCA9IChXIC0gcm93MVRvdGFsVykgLyAyICsgY2FyU2xvdFcgKiAwLjU7XG5cbiAgICBmb3IgKGNvbnN0IHNsb3Qgb2YgdGhpcy5jYXJTbG90cykge1xuICAgICAgY29uc3QgaXNSb3cxID0gdXNlVHdvUm93cyAmJiBzbG90LmNhck51bWJlciA+IDU7XG4gICAgICBzbG90LnJvdyA9IGlzUm93MSA/IDEgOiAwO1xuICAgICAgc2xvdC5jb2wgPSBpc1JvdzEgPyBzbG90LmNhck51bWJlciAtIDYgOiBzbG90LmNhck51bWJlciAtIDE7XG4gICAgICBzbG90LmJhc2VYID0gaXNSb3cxID8gcm93MVN0YXJ0WCArIHNsb3QuY29sICogY2FyU2xvdFcgOiByb3cwU3RhcnRYICsgc2xvdC5jb2wgKiBjYXJTbG90VztcbiAgICAgIHNsb3QuYmFzZVkgPSBpc1JvdzEgPyByb3cxWSA6IHJvdzBZO1xuICAgICAgc2xvdC53aWR0aCA9IGNhclNsb3RXICogMC45MjtcbiAgICAgIHNsb3QuaGVpZ2h0ID0gcm93SCAqIDAuODI7XG5cbiAgICAgIHNsb3QuY29udGFpbmVyLnNldFBvc2l0aW9uKHNsb3QuYmFzZVgsIHNsb3QuYmFzZVkpO1xuICAgICAgc2xvdC5jYXJTcHJpdGUuc2V0U2NhbGUoY2FyU2NhbGUpO1xuXG4gICAgICAvLyBDb2xvcmVkIHJpYmJvbiAmIGJvbGQgbnVtZXJhbCBjZW50ZXJlZCBvbiB0aGUgY3JlYW0gc2lkZSBwYW5lbFxuICAgICAgY29uc3QgcGFuZWxXID0gMjI1ICogY2FyU2NhbGU7XG4gICAgICBjb25zdCBwYW5lbEggPSA4MiAqIGNhclNjYWxlO1xuICAgICAgY29uc3QgcGFuZWxZID0gLTg4ICogY2FyU2NhbGU7XG4gICAgICBjb25zdCBjb2xvciA9IENBUl9DT0xPUlNbKHNsb3QuY2FyTnVtYmVyIC0gMSkgJSBDQVJfQ09MT1JTLmxlbmd0aF07XG5cbiAgICAgIHNsb3QuYmFubmVyR2Z4LmNsZWFyKCk7XG4gICAgICBzbG90LmJhbm5lckdmeC5maWxsU3R5bGUoY29sb3IsIDEpO1xuICAgICAgc2xvdC5iYW5uZXJHZnguZmlsbFJvdW5kZWRSZWN0KC1wYW5lbFcgKiAwLjQ0LCBwYW5lbFkgLSBwYW5lbEggKiAwLjQyLCBwYW5lbFcgKiAwLjg4LCBwYW5lbEggKiAwLjg0LCAxMCk7XG4gICAgICBzbG90LmJhbm5lckdmeC5saW5lU3R5bGUoMi41LCAweDRhMmIxNCwgMC45KTtcbiAgICAgIHNsb3QuYmFubmVyR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC1wYW5lbFcgKiAwLjQ0LCBwYW5lbFkgLSBwYW5lbEggKiAwLjQyLCBwYW5lbFcgKiAwLjg4LCBwYW5lbEggKiAwLjg0LCAxMCk7XG5cbiAgICAgIGNvbnN0IGZvbnRTaXplID0gTWF0aC5yb3VuZChQaGFzZXIuTWF0aC5DbGFtcChwYW5lbEggKiAwLjcyLCAyMiwgNDYpKTtcbiAgICAgIHNsb3QubnVtVGV4dC5zZXRGb250U2l6ZShgJHtmb250U2l6ZX1weGApLnNldFBvc2l0aW9uKDAsIHBhbmVsWSArIDEpO1xuXG4gICAgICAvLyBCcmFzcyBzd2l0Y2ggbGV2ZXIgYWJvdmUgdGhlIGNhclxuICAgICAgdGhpcy5kcmF3U3dpdGNoTGV2ZXIoc2xvdCwgY2FyU2NhbGUpO1xuXG4gICAgICAvLyBHZW5lcm91cyB0YXAvY2xpY2sgem9uZSAoPj0gNDh4NDgpXG4gICAgICBjb25zdCBoaXRXID0gTWF0aC5tYXgoNTQsIGNhclNsb3RXICogMC45NCk7XG4gICAgICBjb25zdCBoaXRIID0gTWF0aC5tYXgoNTgsIHJvd0ggKiAwLjkyKTtcbiAgICAgIHNsb3QuaGl0Wm9uZS5zZXRQb3NpdGlvbigwLCAtaGl0SCAqIDAuNDIpLnNldFNpemUoaGl0VywgaGl0SCk7XG4gICAgfVxuXG4gICAgLy8gUG9zaXRpb24gbG9jb21vdGl2ZSBhdCB0aGUgZnJvbnQgKHJpZ2h0KSBvZiByb3cgMFxuICAgIGNvbnN0IGxvY29YID0gcm93MFN0YXJ0WCArIHJvdzBDb3VudCAqIGNhclNsb3RXICsgY2FyU2xvdFcgKiAwLjE0O1xuICAgIHRoaXMubG9jb21vdGl2ZVNwcml0ZS5zZXRQb3NpdGlvbihsb2NvWCwgcm93MFkgKyA0KS5zZXRTY2FsZShjYXJTY2FsZSAqIDEuMDgpO1xuXG4gICAgdGhpcy50cmFpblJvb3Quc2V0UG9zaXRpb24odGhpcy50cmFpbk9mZnNldFgsIDApO1xuICAgIHRoaXMuZHJhd0NhclNlbGVjdGlvblJpbmdzKCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTd2l0Y2hMZXZlcihzbG90OiBUcmFpbkNhclNsb3QsIGNhclNjYWxlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gc2xvdC5zd2l0Y2hHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IGJhc2VZID0gLTE1MCAqIGNhclNjYWxlO1xuICAgIGNvbnN0IGxlbiA9IE1hdGgubWF4KDE4LCAyOCAqIGNhclNjYWxlKTtcbiAgICBjb25zdCB0aXBYID0gTWF0aC5zaW4oc2xvdC5zd2l0Y2hBbmdsZSkgKiBsZW47XG4gICAgY29uc3QgdGlwWSA9IGJhc2VZIC0gTWF0aC5jb3Moc2xvdC5zd2l0Y2hBbmdsZSkgKiBsZW47XG5cbiAgICAvLyBCcmFzcyBiYXNlIG1vdW50XG4gICAgZy5maWxsU3R5bGUoMHhjODhkMzIsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC0xMiwgYmFzZVkgLSA1LCAyNCwgMTAsIDQpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4NGEyYjE0LCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KC0xMiwgYmFzZVkgLSA1LCAyNCwgMTAsIDQpO1xuXG4gICAgLy8gTGV2ZXIgYXJtXG4gICAgZy5saW5lU3R5bGUoNCwgMHg1YTMxMTQsIDEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oMCwgYmFzZVkpO1xuICAgIGcubGluZVRvKHRpcFgsIHRpcFkpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gUmVkIHdvb2RlbiBrbm9iXG4gICAgZy5maWxsU3R5bGUoMHhkOTQ4M2IsIDEpO1xuICAgIGcuZmlsbENpcmNsZSh0aXBYLCB0aXBZLCBNYXRoLm1heCg1LCA3ICogY2FyU2NhbGUpKTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweDRhMmIxNCwgMSk7XG4gICAgZy5zdHJva2VDaXJjbGUodGlwWCwgdGlwWSwgTWF0aC5tYXgoNSwgNyAqIGNhclNjYWxlKSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDYXJTZWxlY3Rpb25SaW5ncygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHNsb3Qgb2YgdGhpcy5jYXJTbG90cykge1xuICAgICAgc2xvdC5zZWxlY3RSaW5nLmNsZWFyKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiB0aGlzLnN1YlN0YXRlID09PSAncnVubmluZycgJiYgc2xvdC5jYXJOdW1iZXIgPT09IHRoaXMuc2VsZWN0ZWRDYXIpIHtcbiAgICAgICAgY29uc3QgcyA9IHNsb3QuY2FyU3ByaXRlLnNjYWxlWDtcbiAgICAgICAgY29uc3QgdyA9IDMxMiAqIHM7XG4gICAgICAgIGNvbnN0IGggPSAxNzYgKiBzO1xuICAgICAgICBzbG90LnNlbGVjdFJpbmcubGluZVN0eWxlKDQsIDB4ZmZkMTQ3LCAwLjk1KTtcbiAgICAgICAgc2xvdC5zZWxlY3RSaW5nLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggKiAwLjkyLCB3LCBoLCAxNCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VHJhY2tzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLnRyYWNrc0dmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuY2FyU2xvdHMubGVuZ3RoID09PSAwKSByZXR1cm47XG5cbiAgICBjb25zdCB7IFcgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IHJvd3MgPSBuZXcgU2V0KHRoaXMuY2FyU2xvdHMubWFwKChzKSA9PiBzLmJhc2VZKSk7XG5cbiAgICByb3dzLmZvckVhY2goKHJhaWxZKSA9PiB7XG4gICAgICAvLyBXb29kZW4gc2xlZXBlcnMgKHRpZXMpXG4gICAgICBnLmZpbGxTdHlsZSgweDhhNTYyYSwgMSk7XG4gICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4NGEyYjE0LCAwLjgpO1xuICAgICAgZm9yIChsZXQgeCA9IDg7IHggPCBXOyB4ICs9IDM0KSB7XG4gICAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHgsIHJhaWxZIC0gNCwgMTgsIDEyLCAzKTtcbiAgICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4LCByYWlsWSAtIDQsIDE4LCAxMiwgMyk7XG4gICAgICB9XG4gICAgICAvLyBUd2luIHdhcm0tc3RlZWwgcmFpbHNcbiAgICAgIGcuZmlsbFN0eWxlKDB4NmU2YTY1LCAxKTtcbiAgICAgIGcuZmlsbFJlY3QoMCwgcmFpbFkgLSA2LCBXLCA1KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4YzhjMGI0LCAxKTtcbiAgICAgIGcuZmlsbFJlY3QoMCwgcmFpbFkgLSA2LCBXLCAyKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4NGEyYjE0LCAwLjM1KTtcbiAgICAgIGcuZmlsbFJlY3QoMCwgcmFpbFkgKyA3LCBXLCA0KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0NvbnZleW9yKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmNvbnZleW9yR2Z4O1xuICAgIGNvbnN0IHsgYmVsdExlZnQsIGJlbHRSaWdodCwgYmVsdFksIGJlbHRILCBjcmF0ZVNpemUsIHN0YXRpb25tYXN0ZXJYLCBzdGF0aW9ubWFzdGVyWSB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgYmVsdFcgPSBiZWx0UmlnaHQgLSBiZWx0TGVmdDtcbiAgICBnLmNsZWFyKCk7XG5cbiAgICAvLyBXb29kZW4gY29uZHVjdG9yIHBsYXRmb3JtL3BvZGl1bSB1bmRlciB0aGUgc3RhdGlvbm1hc3RlciBzbyBib290cyBhcmUgZ3JvdW5kZWRcbiAgICBjb25zdCBwb2RXID0gMTA0O1xuICAgIGNvbnN0IHBvZEggPSAxODtcbiAgICBjb25zdCBwb2RZID0gc3RhdGlvbm1hc3RlclkgLSAxMDtcbiAgICBnLmZpbGxTdHlsZSgweDZiM2UxYiwgMSk7XG4gICAgZy5saW5lU3R5bGUoMi41LCAweDRhMmIxNCwgMSk7XG4gICAgZy5maWxsUmVjdChzdGF0aW9ubWFzdGVyWCAtIDM0LCBwb2RZICsgcG9kSCAtIDIsIDEyLCAyNik7XG4gICAgZy5zdHJva2VSZWN0KHN0YXRpb25tYXN0ZXJYIC0gMzQsIHBvZFkgKyBwb2RIIC0gMiwgMTIsIDI2KTtcbiAgICBnLmZpbGxSZWN0KHN0YXRpb25tYXN0ZXJYICsgMjIsIHBvZFkgKyBwb2RIIC0gMiwgMTIsIDI2KTtcbiAgICBnLnN0cm9rZVJlY3Qoc3RhdGlvbm1hc3RlclggKyAyMiwgcG9kWSArIHBvZEggLSAyLCAxMiwgMjYpO1xuICAgIGcuZmlsbFN0eWxlKDB4Yzk4YzQ0LCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChzdGF0aW9ubWFzdGVyWCAtIHBvZFcgLyAyLCBwb2RZLCBwb2RXLCBwb2RILCA2KTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHN0YXRpb25tYXN0ZXJYIC0gcG9kVyAvIDIsIHBvZFksIHBvZFcsIHBvZEgsIDYpO1xuXG4gICAgLy8gV29vZGVuIHN1cHBvcnQgbGVncyB1bmRlciBjb252ZXlvclxuICAgIGcuZmlsbFN0eWxlKDB4OGU1NjI4LCAxKTtcbiAgICBnLmxpbmVTdHlsZSgyLjUsIDB4NGEyYjE0LCAxKTtcbiAgICBjb25zdCBsZWdQb3NpdGlvbnMgPSBbYmVsdExlZnQgKyAyNiwgYmVsdExlZnQgKyBiZWx0VyAqIDAuNSwgYmVsdFJpZ2h0IC0gMjZdO1xuICAgIGZvciAoY29uc3QgbHggb2YgbGVnUG9zaXRpb25zKSB7XG4gICAgICBnLmZpbGxSZWN0KGx4IC0gNywgYmVsdFkgKyBiZWx0SCAqIDAuNCwgMTQsIDI0KTtcbiAgICAgIGcuc3Ryb2tlUmVjdChseCAtIDcsIGJlbHRZICsgYmVsdEggKiAwLjQsIDE0LCAyNCk7XG4gICAgfVxuXG4gICAgLy8gQ29udmV5b3IgZnJhbWUgYm9keVxuICAgIGcuZmlsbFN0eWxlKDB4N2M0YTIxLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChiZWx0TGVmdCAtIDEwLCBiZWx0WSAtIGJlbHRIIC8gMiwgYmVsdFcgKyAyMCwgYmVsdEgsIGJlbHRIIC8gMik7XG4gICAgZy5saW5lU3R5bGUoMywgMHg0YTJiMTQsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoYmVsdExlZnQgLSAxMCwgYmVsdFkgLSBiZWx0SCAvIDIsIGJlbHRXICsgMjAsIGJlbHRILCBiZWx0SCAvIDIpO1xuXG4gICAgLy8gTW92aW5nIHdvb2RlbiBzbGF0cyBhbG9uZyB0aGUgdG9wIHN1cmZhY2VcbiAgICBjb25zdCBzbGF0U3BhY2luZyA9IDMyO1xuICAgIGNvbnN0IG9mZnNldCA9ICgodGhpcy5iZWx0U2Nyb2xsICogMTgwKSAlIHNsYXRTcGFjaW5nICsgc2xhdFNwYWNpbmcpICUgc2xhdFNwYWNpbmc7XG4gICAgZy5maWxsU3R5bGUoMHhkNDlhNTIsIDEpO1xuICAgIGZvciAobGV0IHggPSBiZWx0TGVmdCArIG9mZnNldDsgeCA8IGJlbHRSaWdodCAtIDg7IHggKz0gc2xhdFNwYWNpbmcpIHtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHggLSA2LCBiZWx0WSAtIGJlbHRIIC8gMiArIDIsIDEyLCBiZWx0SCAqIDAuNDIsIDMpO1xuICAgIH1cblxuICAgIC8vIEJyYXNzIHJvbGxlcnMgaW5zaWRlIGJlbHRcbiAgICBjb25zdCByb2xsZXJDb3VudCA9IE1hdGgubWF4KDUsIE1hdGguZmxvb3IoYmVsdFcgLyA4NikpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHJvbGxlckNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHJ4ID0gYmVsdExlZnQgKyAoYmVsdFcgKiBpKSAvIHJvbGxlckNvdW50O1xuICAgICAgY29uc3QgciA9IGJlbHRIICogMC4zNDtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZThiNjQ4LCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZShyeCwgYmVsdFkgKyAxLCByKTtcbiAgICAgIGcubGluZVN0eWxlKDIsIDB4NWEzMTE0LCAxKTtcbiAgICAgIGcuc3Ryb2tlQ2lyY2xlKHJ4LCBiZWx0WSArIDEsIHIpO1xuICAgICAgLy8gUm90YXRpbmcgc3Bva2VcbiAgICAgIGNvbnN0IGFuZyA9IHRoaXMuYmVsdFNjcm9sbCAqIDYuNSArIGk7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweDVhMzExNCwgMSk7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZy5tb3ZlVG8ocnggLSBNYXRoLmNvcyhhbmcpICogKHIgKiAwLjY1KSwgYmVsdFkgKyAxIC0gTWF0aC5zaW4oYW5nKSAqIChyICogMC42NSkpO1xuICAgICAgZy5saW5lVG8ocnggKyBNYXRoLmNvcyhhbmcpICogKHIgKiAwLjY1KSwgYmVsdFkgKyAxICsgTWF0aC5zaW4oYW5nKSAqIChyICogMC42NSkpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gTGVmdCBjcmF0ZSBkZWxpdmVyeSBhcmNoL2NodXRlXG4gICAgZy5maWxsU3R5bGUoMHhiNTQ0MzQsIDEpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGJlbHRMZWZ0IC0gMjIsIGJlbHRZIC0gY3JhdGVTaXplICogMC44NSwgMjgsIGNyYXRlU2l6ZSAqIDAuOSwgOCk7XG4gICAgZy5saW5lU3R5bGUoMywgMHg0YTJiMTQsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoYmVsdExlZnQgLSAyMiwgYmVsdFkgLSBjcmF0ZVNpemUgKiAwLjg1LCAyOCwgY3JhdGVTaXplICogMC45LCA4KTtcblxuICAgIC8vIFJpZ2h0IGJyYXNzIGJ1bXBlciAvIGRlcGFydHVyZSBzdG9wIGdhdGVcbiAgICBnLmZpbGxTdHlsZSgweGU1YWUzOCwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoYmVsdFJpZ2h0ICsgNCwgYmVsdFkgLSBjcmF0ZVNpemUgKiAwLjYyLCAxOCwgY3JhdGVTaXplICogMC43MiwgNik7XG4gICAgZy5saW5lU3R5bGUoMywgMHg0YTJiMTQsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoYmVsdFJpZ2h0ICsgNCwgYmVsdFkgLSBjcmF0ZVNpemUgKiAwLjYyLCAxOCwgY3JhdGVTaXplICogMC43MiwgNik7XG4gICAgLy8gQ2F1dGlvbiByZWQtY3JlYW0gc3RyaXBlIG9uIGJ1bXBlclxuICAgIGcuZmlsbFN0eWxlKDB4ZDk0ODNiLCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoYmVsdFJpZ2h0ICsgMTMsIGJlbHRZIC0gY3JhdGVTaXplICogMC40MiwgNSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVRpdGxlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg4MCk7XG4gICAgdGhpcy5idWlsZFRpdGxlT3ZlcmxheUNvbnRlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVGl0bGVPdmVybGF5Q29udGVudHMoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkucmVtb3ZlQWxsKHRydWUpO1xuICAgIGNvbnN0IHsgVywgSCwgaXNDb21wYWN0IH0gPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBjeCA9IFcgLyAyO1xuICAgIGNvbnN0IGN5ID0gSCAqIDAuMzk7XG5cbiAgICBjb25zdCBjYXJkVyA9IE1hdGgubWluKDU0MCwgVyAtIDM2KTtcbiAgICBjb25zdCBjYXJkSCA9IE1hdGgubWluKGlzQ29tcGFjdCA/IDIzNSA6IDI4MiwgSCAtIDM2KTtcblxuICAgIGNvbnN0IHBhbmVsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAvLyBTdWJ0bGUgd2FybSBzdW5iZWFtIHNjcmltIGJlaGluZCB0aXRsZSBjYXJkIHNvIGxpdmUgc3RhdGlvbiByZW1haW5zIHZpc2libGVcbiAgICBwYW5lbC5maWxsU3R5bGUoMHgzYTIwMGMsIDAuMjgpO1xuICAgIHBhbmVsLmZpbGxSZWN0KDAsIDAsIFcsIEgpO1xuXG4gICAgLy8gQ2FydmVkIGhvbmV5LXdvb2QgdGl0bGUgcGxhcXVlXG4gICAgcGFuZWwuZmlsbFN0eWxlKDB4NGEyYjE0LCAwLjM1KTtcbiAgICBwYW5lbC5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyICsgNywgY2FyZFcsIGNhcmRILCAyNCk7XG4gICAgcGFuZWwuZmlsbFN0eWxlKDB4ZmRmMWQyLCAxKTtcbiAgICBwYW5lbC5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDI0KTtcbiAgICBwYW5lbC5saW5lU3R5bGUoNiwgMHg2YjNlMWIsIDEpO1xuICAgIHBhbmVsLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAyNCk7XG4gICAgcGFuZWwubGluZVN0eWxlKDMsIDB4ZThiNjQ4LCAxKTtcbiAgICBwYW5lbC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiArIDgsIGN5IC0gY2FyZEggLyAyICsgOCwgY2FyZFcgLSAxNiwgY2FyZEggLSAxNiwgMTgpO1xuXG4gICAgY29uc3QgdGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIGNhcmRIICogMC4yNywgJ1NVQklUSVpFIEVYUFJFU1MnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzM2cHgnIDogJzQ4cHgnLFxuICAgICAgICBjb2xvcjogJyNjOTNlMmUnLFxuICAgICAgICBzdHJva2U6ICcjZmZmN2UwJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHN1YlRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGN5IC0gY2FyZEggKiAwLjA0LCAnU29ydCB3b29kZW4gY3JhdGVzIGludG8gdGhlIG1hdGNoaW5nIG51bWJlcmVkIHRyYWluIGNhciEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMTVweCcgOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnIzVhMzExNCcsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IGNhcmRXIC0gNTYgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBoaW50Q29weSA9IGlzQ29hcnNlUG9pbnRlcigpXG4gICAgICA/ICdUYXAgdGhlIG1hdGNoaW5nIHRyYWluIGNhciBiZWZvcmUgdGhlIHdoaXN0bGUgYmxvd3MhJ1xuICAgICAgOiAnQ2xpY2sgYSB0cmFpbiBjYXIgb3IgcHJlc3Mga2V5cyAxXHUyMDEzOSwgMCB0byBmbGljayB0aGUgc3dpdGNoISc7XG4gICAgY29uc3QgaGludFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGN5ICsgY2FyZEggKiAwLjExLCBoaW50Q29weSwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyM4YTUyMjYnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBjYXJkVyAtIDU2IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gQmlnIHRhY3RpbGUgU3RhcnQgQ1RBIGJ1dHRvblxuICAgIGNvbnN0IGJ0blcgPSBNYXRoLm1pbigyNTAsIGNhcmRXIC0gNjApO1xuICAgIGNvbnN0IGJ0bkggPSBpc0NvbXBhY3QgPyA1MCA6IDU4O1xuICAgIGNvbnN0IGJ0blkgPSBjeSArIGNhcmRIICogMC4zMTtcbiAgICBjb25zdCBidG5Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoY3gsIGJ0blkpO1xuXG4gICAgY29uc3QgYnRuR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBkcmF3QnRuID0gKHByZXNzZWQ6IGJvb2xlYW4pID0+IHtcbiAgICAgIGJ0bkdmeC5jbGVhcigpO1xuICAgICAgYnRuR2Z4LmZpbGxTdHlsZSgweDI4NWUyZSwgMSk7XG4gICAgICBidG5HZnguZmlsbFJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyICsgNSwgYnRuVywgYnRuSCwgMTYpO1xuICAgICAgYnRuR2Z4LmZpbGxTdHlsZShwcmVzc2VkID8gMHgzZDhiNDYgOiAweDRlYTM1OCwgMSk7XG4gICAgICBidG5HZnguZmlsbFJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyICsgKHByZXNzZWQgPyAzIDogMCksIGJ0blcsIGJ0bkgsIDE2KTtcbiAgICAgIGJ0bkdmeC5saW5lU3R5bGUoNCwgMHgyODVlMmUsIDEpO1xuICAgICAgYnRuR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC1idG5XIC8gMiwgLWJ0bkggLyAyICsgKHByZXNzZWQgPyAzIDogMCksIGJ0blcsIGJ0bkgsIDE2KTtcbiAgICB9O1xuICAgIGRyYXdCdG4oZmFsc2UpO1xuXG4gICAgY29uc3QgYnRuTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0FMTCBBQk9BUkQhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcyNHB4JyA6ICcyOHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzI0NTIyOScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBidG5ab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKDAsIDAsIGJ0blcgKyAyNCwgYnRuSCArIDIwKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgZHJhd0J0bih0cnVlKTtcbiAgICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgICAgfSlcbiAgICAgIC5vbigncG9pbnRlcnVwJywgKCkgPT4gZHJhd0J0bihmYWxzZSkpXG4gICAgICAub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBkcmF3QnRuKGZhbHNlKSk7XG5cbiAgICBidG5Db250YWluZXIuYWRkKFtidG5HZngsIGJ0bkxhYmVsLCBidG5ab25lXSk7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGQoW3BhbmVsLCB0aXRsZVRleHQsIHN1YlRleHQsIGhpbnRUZXh0LCBidG5Db250YWluZXJdKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUmVwbGF5T3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnJlcGxheU92ZXJsYXkgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoODUpLnNldFZpc2libGUoZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93VGVuRnJhbWVSZXBsYXkodmFsdWU6IG51bWJlciwgcGF0dGVybjogU3ViaXRpemVQYXR0ZXJuVHlwZSk6IHZvaWQge1xuICAgIHRoaXMuc3ViU3RhdGUgPSAncmVwbGF5JztcbiAgICB0aGlzLnJlcGxheVRpbWVyID0gMi43NTtcbiAgICB0aGlzLmFjdGl2ZVBvaW50ZXJHZnguY2xlYXIoKTtcbiAgICB0aGlzLmRyYXdDYXJTZWxlY3Rpb25SaW5ncygpO1xuICAgIHRoaXMucmVwbGF5T3ZlcmxheS5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5yZXBsYXlPdmVybGF5LnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICBjb25zdCB7IFcsIEgsIGlzQ29tcGFjdCB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgY3ggPSBXIC8gMjtcbiAgICBjb25zdCBjeSA9IEggKiAwLjU7XG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbig1ODAsIFcgLSAzMik7XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbihpc0NvbXBhY3QgPyAyNjUgOiAzMjAsIEggLSAzMik7XG5cbiAgICBjb25zdCBkZWNvbXAgPSBnZXREZWNvbXBvc2l0aW9uKHZhbHVlKTtcblxuICAgIGNvbnN0IHNjcmltID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoVyAvIDIsIEggLyAyLCBXLCBILCAweDNhMjAwYywgMC40MilcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSlcbiAgICAgIC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLmRpc21pc3NSZXBsYXkoKSk7XG5cbiAgICBjb25zdCBjYXJkID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjYXJkLmZpbGxTdHlsZSgweDRhMmIxNCwgMC4zNSk7XG4gICAgY2FyZC5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyICsgNiwgY2FyZFcsIGNhcmRILCAyMik7XG4gICAgY2FyZC5maWxsU3R5bGUoMHhmZmY3ZTIsIDEpO1xuICAgIGNhcmQuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAyMik7XG4gICAgY2FyZC5saW5lU3R5bGUoNSwgMHg2YjNlMWIsIDEpO1xuICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDIyKTtcblxuICAgIGNvbnN0IGhlYWRpbmcgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGN5IC0gY2FyZEggKiAwLjM2LCBcIkxFVCdTIFNFRSBJVCBJTiBBIFRFTi1GUkFNRSFcIiwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcyMHB4JyA6ICcyNXB4JyxcbiAgICAgICAgY29sb3I6ICcjYjg0MzJiJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBMZWZ0OiBvcmlnaW5hbCBjcmF0ZSBwYXR0ZXJuXG4gICAgY29uc3QgbGVmdFggPSBjeCAtIGNhcmRXICogMC4zNDtcbiAgICBjb25zdCBtaWRZID0gY3kgLSBjYXJkSCAqIDAuMDQ7XG4gICAgY29uc3QgbWluaUNyYXRlU2l6ZSA9IE1hdGgubWluKGlzQ29tcGFjdCA/IDc0IDogOTYsIGNhcmRXICogMC4xOSk7XG4gICAgY29uc3Qgb3JpZ0NyYXRlID0gdGhpcy5hZGQuaW1hZ2UobGVmdFgsIG1pZFksICdjcmF0ZV93b29kJykuc2V0RGlzcGxheVNpemUobWluaUNyYXRlU2l6ZSwgbWluaUNyYXRlU2l6ZSk7XG4gICAgY29uc3Qgb3JpZ1BhdHRlcm4gPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKGxlZnRYLCBtaWRZLCBnZXRQYXR0ZXJuVGV4dHVyZUtleSh2YWx1ZSwgcGF0dGVybikpXG4gICAgICAuc2V0RGlzcGxheVNpemUobWluaUNyYXRlU2l6ZSAqIDAuNzIsIG1pbmlDcmF0ZVNpemUgKiAwLjcyKTtcblxuICAgIC8vIENlbnRlcjogYW5pbWF0ZWQgMng1IFRlbi1GcmFtZVxuICAgIGNvbnN0IGNlbGwgPSBNYXRoLm1pbihpc0NvbXBhY3QgPyAzNCA6IDQ0LCAoY2FyZFcgKiAwLjQ0KSAvIDUpO1xuICAgIGNvbnN0IHRmVyA9IGNlbGwgKiA1O1xuICAgIGNvbnN0IHRmSCA9IGNlbGwgKiAyO1xuICAgIGNvbnN0IHRmWCA9IGN4IC0gdGZXIC8gMiArIDY7XG4gICAgY29uc3QgdGZZID0gbWlkWSAtIHRmSCAvIDI7XG5cbiAgICBjb25zdCB0ZkdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGZHZnguZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICB0ZkdmeC5maWxsUm91bmRlZFJlY3QodGZYIC0gNSwgdGZZIC0gNSwgdGZXICsgMTAsIHRmSCArIDEwLCA4KTtcbiAgICB0ZkdmeC5saW5lU3R5bGUoMy41LCAweDVhMzExNCwgMSk7XG4gICAgdGZHZnguc3Ryb2tlUm91bmRlZFJlY3QodGZYIC0gNSwgdGZZIC0gNSwgdGZXICsgMTAsIHRmSCArIDEwLCA4KTtcbiAgICB0ZkdmeC5saW5lU3R5bGUoMi41LCAweDdjNGUyOCwgMSk7XG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCAyOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgNTsgYysrKSB7XG4gICAgICAgIHRmR2Z4LnN0cm9rZVJlY3QodGZYICsgYyAqIGNlbGwsIHRmWSArIHIgKiBjZWxsLCBjZWxsLCBjZWxsKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBSaWdodDogTWF0Y2hpbmcgY2FyIG51bWJlciBiYWRnZVxuICAgIGNvbnN0IHJpZ2h0WCA9IGN4ICsgY2FyZFcgKiAwLjM3O1xuICAgIGNvbnN0IGJhZGdlUiA9IGlzQ29tcGFjdCA/IDMwIDogMzg7XG4gICAgY29uc3QgY2FyQ29sb3IgPSBDQVJfQ09MT1JTWyh2YWx1ZSAtIDEpICUgQ0FSX0NPTE9SUy5sZW5ndGhdO1xuICAgIGNvbnN0IGJhZGdlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiYWRnZUdmeC5maWxsU3R5bGUoY2FyQ29sb3IsIDEpO1xuICAgIGJhZGdlR2Z4LmZpbGxDaXJjbGUocmlnaHRYLCBtaWRZLCBiYWRnZVIpO1xuICAgIGJhZGdlR2Z4LmxpbmVTdHlsZSg0LCAweDRhMmIxNCwgMSk7XG4gICAgYmFkZ2VHZnguc3Ryb2tlQ2lyY2xlKHJpZ2h0WCwgbWlkWSwgYmFkZ2VSKTtcblxuICAgIGNvbnN0IGJhZGdlTnVtID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHJpZ2h0WCwgbWlkWSwgYCR7dmFsdWV9YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICczMnB4JyA6ICc0MHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzRhMmIxNCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBEZWNvbXBvc2l0aW9uIGVxdWF0aW9uXG4gICAgY29uc3QgZXFUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSArIGNhcmRIICogMC4yMSwgZGVjb21wLmVxdWF0aW9uVGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcyMnB4JyA6ICcyOHB4JyxcbiAgICAgICAgY29sb3I6ICcjNGEyYjE0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBHb3QgSXQgYnV0dG9uXG4gICAgY29uc3QgYnRuWSA9IGN5ICsgY2FyZEggKiAwLjM3O1xuICAgIGNvbnN0IGJ0bkJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoY3gsIGJ0blksIDE1MCwgMzgsIDB4NGVhMzU4KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIDB4Mjg1ZTJlKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KVxuICAgICAgLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMuZGlzbWlzc1JlcGxheSgpKTtcbiAgICBjb25zdCBidG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBidG5ZLCAnR09UIElUIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5yZXBsYXlPdmVybGF5LmFkZChbXG4gICAgICBzY3JpbSxcbiAgICAgIGNhcmQsXG4gICAgICBoZWFkaW5nLFxuICAgICAgb3JpZ0NyYXRlLFxuICAgICAgb3JpZ1BhdHRlcm4sXG4gICAgICB0ZkdmeCxcbiAgICAgIGJhZGdlR2Z4LFxuICAgICAgYmFkZ2VOdW0sXG4gICAgICBlcVRleHQsXG4gICAgICBidG5CZyxcbiAgICAgIGJ0blRleHQsXG4gICAgXSk7XG5cbiAgICAvLyBQb3AgaW4gYW5pbWF0ZWQgdGVuLWZyYW1lIGRvdHMgKHRvcCByb3cgcmVkIDEuLjUsIGJvdHRvbSByb3cgYmx1ZSA2Li4xMClcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHZhbHVlOyBpKyspIHtcbiAgICAgIGNvbnN0IHIgPSBNYXRoLmZsb29yKGkgLyA1KTtcbiAgICAgIGNvbnN0IGMgPSBpICUgNTtcbiAgICAgIGNvbnN0IGR4ID0gdGZYICsgYyAqIGNlbGwgKyBjZWxsIC8gMjtcbiAgICAgIGNvbnN0IGR5ID0gdGZZICsgciAqIGNlbGwgKyBjZWxsIC8gMjtcbiAgICAgIGNvbnN0IGRvdCA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoZHgsIGR5LCBjZWxsICogMC4zNCwgciA9PT0gMCA/IDB4ZDY0NTM4IDogMHgyZjgyYzQpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgyLjUsIDB4NGEyYjE0KVxuICAgICAgICAuc2V0U2NhbGUoMC4wMSk7XG4gICAgICB0aGlzLnJlcGxheU92ZXJsYXkuYWRkKGRvdCk7XG5cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGRvdCxcbiAgICAgICAgc2NhbGU6IDEsXG4gICAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICAgIGRlbGF5OiA3MCArIGkgKiA3NSxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRpc21pc3NSZXBsYXkoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3ViU3RhdGUgIT09ICdyZXBsYXknKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5VWlUYXAoKTtcbiAgICB0aGlzLnJlcGxheU92ZXJsYXkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5yZXBsYXlPdmVybGF5LnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLnN1YlN0YXRlID0gJ3J1bm5pbmcnO1xuICAgIHRoaXMuZHJhd0NhclNlbGVjdGlvblJpbmdzKCk7XG4gICAgaWYgKHRoaXMuY3JhdGVzLmxlbmd0aCA9PT0gMCkge1xuICAgICAgdGhpcy5zcGF3blRpbWVyID0gMC4yO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlTGV2ZWxCYW5uZXIoKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbEJhbm5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg4Mikuc2V0VmlzaWJsZShmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dMZXZlbEJhbm5lcih0aXRsZTogc3RyaW5nLCBzdWJ0aXRsZTogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbEJhbm5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgeyBXLCBILCBpc0NvbXBhY3QgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGN4ID0gVyAvIDI7XG4gICAgY29uc3QgY3kgPSBIICogMC4zNDtcbiAgICBjb25zdCBidyA9IE1hdGgubWluKDQ2MCwgVyAtIDQwKTtcbiAgICBjb25zdCBiaCA9IGlzQ29tcGFjdCA/IDg2IDogMTA0O1xuXG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgZy5maWxsU3R5bGUoMHg0YTJiMTQsIDAuMyk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoY3ggLSBidyAvIDIsIGN5IC0gYmggLyAyICsgNSwgYncsIGJoLCAxOCk7XG4gICAgZy5maWxsU3R5bGUoMHhmZmY0ZDQsIDAuOTgpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGN4IC0gYncgLyAyLCBjeSAtIGJoIC8gMiwgYncsIGJoLCAxOCk7XG4gICAgZy5saW5lU3R5bGUoNSwgMHhjODhkMzIsIDEpO1xuICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBidyAvIDIsIGN5IC0gYmggLyAyLCBidywgYmgsIDE4KTtcblxuICAgIGNvbnN0IHQxID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIDE1LCB0aXRsZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcyNnB4JyA6ICczNHB4JyxcbiAgICAgICAgY29sb3I6ICcjYzkzZTJlJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCB0MiA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgKyAyMCwgc3VidGl0bGUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcxNXB4JyA6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjNWEzMTE0JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5sZXZlbEJhbm5lci5hZGQoW2csIHQxLCB0Ml0pO1xuICAgIHRoaXMubGV2ZWxCYW5uZXIuc2V0VmlzaWJsZSh0cnVlKS5zZXRBbHBoYSgwKS5zZXRTY2FsZSgwLjg4KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5sZXZlbEJhbm5lcixcbiAgICAgIGFscGhhOiAxLFxuICAgICAgc2NhbGU6IDEsXG4gICAgICBkdXJhdGlvbjogMjQwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUdhbWVPdmVyT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLmdhbWVPdmVyT3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg5MCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dHYW1lT3Zlck92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5nYW1lT3Zlck92ZXJsYXkucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMuZ2FtZU92ZXJPdmVybGF5LnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICBjb25zdCB7IFcsIEgsIGlzQ29tcGFjdCB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgY3ggPSBXIC8gMjtcbiAgICBjb25zdCBjeSA9IEggKiAwLjU7XG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbig0ODAsIFcgLSAzNik7XG4gICAgY29uc3QgY2FyZEggPSBNYXRoLm1pbihpc0NvbXBhY3QgPyAyNzUgOiAzMzAsIEggLSAzNik7XG5cbiAgICBjb25zdCBzY3JpbSA9IHRoaXMuYWRkLnJlY3RhbmdsZShXIC8gMiwgSCAvIDIsIFcsIEgsIDB4M2EyMDBjLCAwLjQ1KS5zZXRJbnRlcmFjdGl2ZSgpO1xuXG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgZy5maWxsU3R5bGUoMHg0YTJiMTQsIDAuMzUpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiArIDYsIGNhcmRXLCBjYXJkSCwgMjIpO1xuICAgIGcuZmlsbFN0eWxlKDB4ZmRmMWQyLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMjIpO1xuICAgIGcubGluZVN0eWxlKDYsIDB4NmIzZTFiLCAxKTtcbiAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAyMik7XG5cbiAgICBjb25zdCBoZWFkaW5nID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIGNhcmRIICogMC4zMywgJ0dSRUFUIFNISUZUIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBpc0NvbXBhY3QgPyAnMzRweCcgOiAnNDJweCcsXG4gICAgICAgIGNvbG9yOiAnI2M5M2UyZScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3RhdHMgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIGN4LFxuICAgICAgICBjeSAtIGNhcmRIICogMC4wMixcbiAgICAgICAgYFNjb3JlOiAke3RoaXMuc2NvcmV9ICAgXHUwMEI3ICAgQmVzdDogJHt0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZX1cXG5MZXZlbCBSZWFjaGVkOiAke3RoaXMubGV2ZWx9ICAgXHUwMEI3ICAgQWNjdXJhY3k6ICR7dGhpcy5nZXRBY2N1cmFjeSgpfSVcXG5CZXN0IFN0cmVhazogJHt0aGlzLm1heFN0cmVha31gLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogaXNDb21wYWN0ID8gJzE2cHgnIDogJzE5cHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzVhMzExNCcsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA4LFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBidG5XID0gMjIwO1xuICAgIGNvbnN0IGJ0bkggPSBpc0NvbXBhY3QgPyA0OCA6IDU0O1xuICAgIGNvbnN0IGJ0blkgPSBjeSArIGNhcmRIICogMC4zMTtcbiAgICBjb25zdCBidG5CZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKGN4LCBidG5ZLCBidG5XLCBidG5ILCAweDRlYTM1OClcbiAgICAgIC5zZXRTdHJva2VTdHlsZSg0LCAweDI4NWUyZSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSlcbiAgICAgIC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnN0YXJ0TmV3UnVuKCkpO1xuICAgIGNvbnN0IGJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIGJ0blksICdQTEFZIEFHQUlOJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGlzQ29tcGFjdCA/ICcyMnB4JyA6ICcyNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmdhbWVPdmVyT3ZlcmxheS5hZGQoW3NjcmltLCBnLCBoZWFkaW5nLCBzdGF0cywgYnRuQmcsIGJ0blRleHRdKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZE92ZXJsYXlzRm9yUmVzaXplKCk6IHZvaWQge1xuICAgIHRoaXMuYnVpbGRUaXRsZU92ZXJsYXlDb250ZW50cygpO1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgdGhpcy5zaG93R2FtZU92ZXJPdmVybGF5KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXRTY3JlZW4obmV4dDogR2FtZVNjcmVlbik6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gbmV4dDtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5zZXRWaXNpYmxlKG5leHQgPT09ICd0aXRsZScpO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFZpc2libGUobmV4dCAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5nYW1lT3Zlck92ZXJsYXkuc2V0VmlzaWJsZShuZXh0ID09PSAnZ2FtZW92ZXInKTtcbiAgICBpZiAobmV4dCAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLnJlcGxheU92ZXJsYXkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmxldmVsQmFubmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy5hY3RpdmVQb2ludGVyR2Z4LmNsZWFyKCk7XG4gICAgfVxuICAgIHRoaXMuZHJhd0NhclNlbGVjdGlvblJpbmdzKCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXdSdW4oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVdoaXN0bGUoKTtcbiAgICB0cmlnZ2VySGFwdGljKDE4KTtcblxuICAgIHRoaXMuY2xlYXJBbGxDcmF0ZXMoKTtcbiAgICB0aGlzLmxldmVsID0gMTtcbiAgICB0aGlzLmxldmVsQ29uZmlnID0gZ2V0TGV2ZWxDb25maWcoMSk7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IHRoaXMubWF4TGl2ZXM7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMubWF4U3RyZWFrID0gMDtcbiAgICB0aGlzLmF0dGVtcHRzID0gMDtcbiAgICB0aGlzLmNvcnJlY3RDb3VudCA9IDA7XG4gICAgdGhpcy5jcmF0ZXNMb2FkZWQgPSAwO1xuICAgIHRoaXMuc3ViU3RhdGUgPSAncnVubmluZyc7XG4gICAgdGhpcy50cmFpbk9mZnNldFggPSAwO1xuICAgIHRoaXMubGFzdFNwYXduVmFsdWUgPSAtMTtcbiAgICB0aGlzLnNlbGVjdGVkQ2FyID0gMTtcblxuICAgIHRoaXMucmVidWlsZFRyYWluQ2FycygpO1xuICAgIHRoaXMuZHJhd1RyYWNrcygpO1xuICAgIHRoaXMuc2V0U2NyZWVuKCdwbGF5aW5nJyk7XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG5cbiAgICB0aGlzLnNldFN0YXRpb25tYXN0ZXJQb3NlKDEsIDAuOSk7XG4gICAgdGhpcy5zcGF3bkNyYXRlKCk7XG4gICAgdGhpcy5zcGF3blRpbWVyID0gdGhpcy5sZXZlbENvbmZpZy5zcGF3bkludGVydmFsICogMC43NTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJBbGxDcmF0ZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY3JhdGVzKSB7XG4gICAgICBjLmNvbnRhaW5lci5kZXN0cm95KHRydWUpO1xuICAgIH1cbiAgICB0aGlzLmNyYXRlcyA9IFtdO1xuICAgIHRoaXMuYWN0aXZlUG9pbnRlckdmeC5jbGVhcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXRTdGF0aW9ubWFzdGVyUG9zZShwb3NlOiBudW1iZXIsIGR1cmF0aW9uU2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXRpb25tYXN0ZXJQb3NlID0gcG9zZTtcbiAgICB0aGlzLnN0YXRpb25tYXN0ZXJQb3NlVGltZXIgPSBkdXJhdGlvblNlYztcbiAgICB0aGlzLnN0YXRpb25tYXN0ZXIuc2V0RnJhbWUocG9zZSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuc3RhdGlvbm1hc3RlcixcbiAgICAgIHNjYWxlWTogdGhpcy5sYXlvdXQuc3RhdGlvbm1hc3RlclNjYWxlICogMS4wNyxcbiAgICAgIGR1cmF0aW9uOiAxMTAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ3JhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgY2ZnID0gdGhpcy5sZXZlbENvbmZpZztcbiAgICAvLyBDaG9vc2UgYSB2YWx1ZSBpbiBbbWluTnVtLi5tYXhOdW1dLCBhdm9pZGluZyBpbW1lZGlhdGUgcmVwZWF0cyB3aGVuIHBvc3NpYmxlXG4gICAgbGV0IHZhbHVlID0gUGhhc2VyLk1hdGguQmV0d2VlbihjZmcubWluTnVtLCBjZmcubWF4TnVtKTtcbiAgICBpZiAodmFsdWUgPT09IHRoaXMubGFzdFNwYXduVmFsdWUgJiYgY2ZnLm1heE51bSA+IGNmZy5taW5OdW0pIHtcbiAgICAgIHZhbHVlID0gKCh2YWx1ZSAtIGNmZy5taW5OdW0gKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKDEsIGNmZy5tYXhOdW0gLSBjZmcubWluTnVtKSkgJSAoY2ZnLm1heE51bSAtIGNmZy5taW5OdW0gKyAxKSkgKyBjZmcubWluTnVtO1xuICAgIH1cbiAgICB0aGlzLmxhc3RTcGF3blZhbHVlID0gdmFsdWU7XG5cbiAgICBjb25zdCBwYXR0ZXJuID0gY2ZnLnBhdHRlcm5zW1BoYXNlci5NYXRoLkJldHdlZW4oMCwgY2ZnLnBhdHRlcm5zLmxlbmd0aCAtIDEpXTtcbiAgICBjb25zdCByYWluYm93ID0gTWF0aC5yYW5kb20oKSA8IGNmZy5yYWluYm93Q2hhbmNlO1xuXG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDMwKTtcbiAgICBjb25zdCBnbG93UmVjdCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgZnJhbWVJbWcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCByYWluYm93ID8gJ2NyYXRlX3JhaW5ib3cnIDogJ2NyYXRlX3dvb2QnKS5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBwYXR0ZXJuSW1nID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgZ2V0UGF0dGVyblRleHR1cmVLZXkodmFsdWUsIHBhdHRlcm4pKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW2dsb3dSZWN0LCBmcmFtZUltZywgcGF0dGVybkltZ10pO1xuXG4gICAgY29uc3QgY3JhdGU6IENvbnZleW9yQ3JhdGUgPSB7XG4gICAgICBpZDogdGhpcy5uZXh0Q3JhdGVJZCsrLFxuICAgICAgdmFsdWUsXG4gICAgICBwYXR0ZXJuLFxuICAgICAgcmFpbmJvdyxcbiAgICAgIHByb2dyZXNzOiAwLjAyLFxuICAgICAgc3Bhd25UaW1lOiB0aGlzLmVsYXBzZWRUaW1lLFxuICAgICAgcm91dGluZzogZmFsc2UsXG4gICAgICBjb250YWluZXIsXG4gICAgICBmcmFtZUltZyxcbiAgICAgIHBhdHRlcm5JbWcsXG4gICAgICBnbG93UmVjdCxcbiAgICB9O1xuXG4gICAgdGhpcy5jcmF0ZXMucHVzaChjcmF0ZSk7XG4gICAgdGhpcy51cGRhdGVDcmF0ZVBvc2l0aW9ucygpO1xuXG4gICAgLy8gUG9wLWluIGFuaW1hdGlvbiBmcm9tIGNodXRlXG4gICAgY29udGFpbmVyLnNldFNjYWxlKDAuNCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGNvbnRhaW5lcixcbiAgICAgIHNjYWxlOiAxLFxuICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRBY3RpdmVDcmF0ZSgpOiBDb252ZXlvckNyYXRlIHwgbnVsbCB7XG4gICAgbGV0IGZyb250OiBDb252ZXlvckNyYXRlIHwgbnVsbCA9IG51bGw7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY3JhdGVzKSB7XG4gICAgICBpZiAoYy5yb3V0aW5nKSBjb250aW51ZTtcbiAgICAgIGlmICghZnJvbnQgfHwgYy5wcm9ncmVzcyA+IGZyb250LnByb2dyZXNzKSB7XG4gICAgICAgIGZyb250ID0gYztcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGZyb250O1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDcmF0ZVBvc2l0aW9ucygpOiB2b2lkIHtcbiAgICBjb25zdCB7IGJlbHRMZWZ0LCBiZWx0UmlnaHQsIGJlbHRZLCBiZWx0SCwgY3JhdGVTaXplIH0gPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBzcGFuID0gYmVsdFJpZ2h0IC0gYmVsdExlZnQgLSBjcmF0ZVNpemUgKiAwLjU7XG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5nZXRBY3RpdmVDcmF0ZSgpO1xuXG4gICAgdGhpcy5hY3RpdmVQb2ludGVyR2Z4LmNsZWFyKCk7XG5cbiAgICBmb3IgKGNvbnN0IGNyYXRlIG9mIHRoaXMuY3JhdGVzKSB7XG4gICAgICBpZiAoY3JhdGUucm91dGluZykgY29udGludWU7XG4gICAgICBjb25zdCB4ID0gYmVsdExlZnQgKyBjcmF0ZVNpemUgKiAwLjM1ICsgY3JhdGUucHJvZ3Jlc3MgKiBzcGFuO1xuICAgICAgY29uc3QgYm9iID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkVGltZSAqIDcgKyBjcmF0ZS5pZCkgKiAxLjg7XG4gICAgICBjb25zdCB5ID0gYmVsdFkgLSBiZWx0SCAqIDAuNSAtIGNyYXRlU2l6ZSAqIDAuNDggKyBib2I7XG5cbiAgICAgIGNyYXRlLmNvbnRhaW5lci5zZXRQb3NpdGlvbih4LCB5KTtcbiAgICAgIGNyYXRlLmZyYW1lSW1nLnNldERpc3BsYXlTaXplKGNyYXRlU2l6ZSwgY3JhdGVTaXplKTtcbiAgICAgIGNyYXRlLnBhdHRlcm5JbWcuc2V0RGlzcGxheVNpemUoY3JhdGVTaXplICogMC42OCwgY3JhdGVTaXplICogMC42OCk7XG5cbiAgICAgIGNyYXRlLmdsb3dSZWN0LmNsZWFyKCk7XG4gICAgICBpZiAoY3JhdGUgPT09IGFjdGl2ZSAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMC43MiArIDAuMjggKiBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogOCk7XG4gICAgICAgIGNyYXRlLmdsb3dSZWN0LmxpbmVTdHlsZSg1LCBjcmF0ZS5yYWluYm93ID8gMHhmZjdiZDUgOiAweGZmZDE0NywgcHVsc2UpO1xuICAgICAgICBjcmF0ZS5nbG93UmVjdC5zdHJva2VSb3VuZGVkUmVjdCgtY3JhdGVTaXplICogMC41NCwgLWNyYXRlU2l6ZSAqIDAuNTQsIGNyYXRlU2l6ZSAqIDEuMDgsIGNyYXRlU2l6ZSAqIDEuMDgsIDEyKTtcblxuICAgICAgICAvLyBMaXR0bGUgZ29sZGVuIHBvaW50ZXIgdHJpYW5nbGUgYWJvdmUgYWN0aXZlIGNyYXRlXG4gICAgICAgIGNvbnN0IHB5ID0geSAtIGNyYXRlU2l6ZSAqIDAuNjIgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRUaW1lICogOSkgKiAzO1xuICAgICAgICB0aGlzLmFjdGl2ZVBvaW50ZXJHZnguZmlsbFN0eWxlKDB4ZmZkMTQ3LCAxKTtcbiAgICAgICAgdGhpcy5hY3RpdmVQb2ludGVyR2Z4LmxpbmVTdHlsZSgyLjUsIDB4NWEzMTE0LCAxKTtcbiAgICAgICAgdGhpcy5hY3RpdmVQb2ludGVyR2Z4LmZpbGxUcmlhbmdsZSh4IC0gMTAsIHB5IC0gMTAsIHggKyAxMCwgcHkgLSAxMCwgeCwgcHkgKyAzKTtcbiAgICAgICAgdGhpcy5hY3RpdmVQb2ludGVyR2Z4LnN0cm9rZVRyaWFuZ2xlKHggLSAxMCwgcHkgLSAxMCwgeCArIDEwLCBweSAtIDEwLCB4LCBweSArIDMpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyByb3V0ZUFjdGl2ZUNyYXRlVG9DYXIoY2FyTnVtYmVyOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnN1YlN0YXRlICE9PSAncnVubmluZycpIHJldHVybjtcbiAgICBpZiAoY2FyTnVtYmVyIDwgMSB8fCBjYXJOdW1iZXIgPiB0aGlzLmxldmVsQ29uZmlnLm1heE51bSkgcmV0dXJuO1xuXG4gICAgY29uc3QgY3JhdGUgPSB0aGlzLmdldEFjdGl2ZUNyYXRlKCk7XG4gICAgaWYgKCFjcmF0ZSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuY2FyU2xvdHMuZmluZCgocykgPT4gcy5jYXJOdW1iZXIgPT09IGNhck51bWJlcik7XG4gICAgaWYgKCFzbG90KSByZXR1cm47XG5cbiAgICAvLyBGbGljayBzd2l0Y2ggbGV2ZXIgdmlzdWFsbHkgKyBjbGFja1xuICAgIHRoaXMuYXVkaW8ucGxheUNsYWNrKCk7XG4gICAgc2xvdC5zd2l0Y2hBbmdsZSA9IHNsb3Quc3dpdGNoQW5nbGUgPiAwID8gLTAuMzggOiAwLjM4O1xuICAgIGNvbnN0IGNhclNjYWxlID0gc2xvdC5jYXJTcHJpdGUuc2NhbGVYO1xuICAgIHRoaXMuZHJhd1N3aXRjaExldmVyKHNsb3QsIGNhclNjYWxlKTtcblxuICAgIGNyYXRlLnJvdXRpbmcgPSB0cnVlO1xuICAgIGNyYXRlLmdsb3dSZWN0LmNsZWFyKCk7XG4gICAgdGhpcy5hdHRlbXB0cysrO1xuXG4gICAgY29uc3QgaXNNYXRjaCA9IGNyYXRlLnZhbHVlID09PSBjYXJOdW1iZXI7XG5cbiAgICBpZiAoaXNNYXRjaCkge1xuICAgICAgdGhpcy5oYW5kbGVDb3JyZWN0Um91dGUoY3JhdGUsIHNsb3QpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmhhbmRsZU1pc21hdGNoUm91dGUoY3JhdGUsIHNsb3QpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlQ29ycmVjdFJvdXRlKGNyYXRlOiBDb252ZXlvckNyYXRlLCBzbG90OiBUcmFpbkNhclNsb3QpOiB2b2lkIHtcbiAgICB0aGlzLmNvcnJlY3RDb3VudCsrO1xuICAgIHRoaXMuc3RyZWFrKys7XG4gICAgaWYgKHRoaXMuc3RyZWFrID4gdGhpcy5tYXhTdHJlYWspIHRoaXMubWF4U3RyZWFrID0gdGhpcy5zdHJlYWs7XG5cbiAgICAvLyBBY2N1cmFjeSArIHNwZWVkICsgc3RyZWFrICsgcmFpbmJvdyBzY29yaW5nXG4gICAgY29uc3QgdGltZU9uQmVsdCA9IE1hdGgubWF4KDAuMSwgdGhpcy5lbGFwc2VkVGltZSAtIGNyYXRlLnNwYXduVGltZSk7XG4gICAgY29uc3Qgc3BlZWRCb251cyA9IE1hdGgucm91bmQoUGhhc2VyLk1hdGguQ2xhbXAoKDQuMCAtIHRpbWVPbkJlbHQpICogMTUsIDAsIDUwKSk7XG4gICAgY29uc3Qgc3RyZWFrQm9udXMgPSBNYXRoLm1pbih0aGlzLnN0cmVhayAtIDEsIDYpICogMjA7XG4gICAgY29uc3QgcmFpbmJvd0JvbnVzID0gY3JhdGUucmFpbmJvdyA/IDIwMCA6IDA7XG4gICAgY29uc3QgcG9pbnRzID0gMTAwICsgc3BlZWRCb251cyArIHN0cmVha0JvbnVzICsgcmFpbmJvd0JvbnVzO1xuICAgIHRoaXMuc2NvcmUgKz0gcG9pbnRzO1xuXG4gICAgY29uc3QgcHJvZ3Jlc3NHYWluID0gY3JhdGUucmFpbmJvdyA/IDIgOiAxO1xuICAgIHRoaXMuY3JhdGVzTG9hZGVkID0gTWF0aC5taW4odGhpcy5sZXZlbENvbmZpZy50YXJnZXRDcmF0ZXMsIHRoaXMuY3JhdGVzTG9hZGVkICsgcHJvZ3Jlc3NHYWluKTtcblxuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIHRoaXMuc2F2ZURhdGEuYmVzdFN0cmVhayA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuYmVzdFN0cmVhaywgdGhpcy5tYXhTdHJlYWspO1xuICAgICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuICAgIH1cblxuICAgIHRyaWdnZXJIYXB0aWMoY3JhdGUucmFpbmJvdyA/IDI0IDogMTIpO1xuICAgIGlmIChjcmF0ZS5yYWluYm93KSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlSYWluYm93KCk7XG4gICAgICB0aGlzLnNldFN0YXRpb25tYXN0ZXJQb3NlKDIsIDEuMCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNoaW1lKHRoaXMuc3RyZWFrKTtcbiAgICAgIGlmICh0aGlzLnN0cmVhayA+PSAzKSB7XG4gICAgICAgIHRoaXMuc2V0U3RhdGlvbm1hc3RlclBvc2UoMiwgMC43NSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUmVtb3ZlIGZyb20gYWN0aXZlIGNvbnZleW9yIGxpc3QgaW1tZWRpYXRlbHkgc28gbmV4dCBjcmF0ZSBpcyByZWFkeVxuICAgIHRoaXMuY3JhdGVzID0gdGhpcy5jcmF0ZXMuZmlsdGVyKChjKSA9PiBjLmlkICE9PSBjcmF0ZS5pZCk7XG4gICAgaWYgKHRoaXMuY3JhdGVzLmxlbmd0aCA9PT0gMCAmJiB0aGlzLmNyYXRlc0xvYWRlZCA8IHRoaXMubGV2ZWxDb25maWcudGFyZ2V0Q3JhdGVzKSB7XG4gICAgICB0aGlzLnNwYXduVGltZXIgPSBNYXRoLm1pbih0aGlzLnNwYXduVGltZXIsIDAuMzUpO1xuICAgIH1cblxuICAgIC8vIFNtb290aCBjdXJ2ZWQgZmxpZ2h0IGludG8gdGhlIHRhcmdldCB0cmFpbiBjYXJcbiAgICBjb25zdCB0YXJnZXRYID0gc2xvdC5iYXNlWCArIHRoaXMudHJhaW5PZmZzZXRYO1xuICAgIGNvbnN0IHRhcmdldFkgPSBzbG90LmJhc2VZIC0gc2xvdC5oZWlnaHQgKiAwLjYyO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBjcmF0ZS5jb250YWluZXIsXG4gICAgICB4OiB0YXJnZXRYLFxuICAgICAgeTogdGFyZ2V0WSxcbiAgICAgIHNjYWxlOiAwLjQ0LFxuICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgIGVhc2U6ICdRdWFkLmVhc2VJbk91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIGNyYXRlLmNvbnRhaW5lci5kZXN0cm95KHRydWUpO1xuICAgICAgICB0aGlzLmFkZENhcmdvVmlzdWFsVG9DYXIoc2xvdCwgY3JhdGUucmFpbmJvdyk7XG4gICAgICAgIHRoaXMuc3Bhd25DZWxlYnJhdGlvbkJ1cnN0KHRhcmdldFgsIHRhcmdldFksIGNyYXRlLnJhaW5ib3cpO1xuICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgICAgIHRhcmdldFgsXG4gICAgICAgICAgdGFyZ2V0WSAtIDIwLFxuICAgICAgICAgIGNyYXRlLnJhaW5ib3cgPyBgKyR7cG9pbnRzfSBSQUlOQk9XIWAgOiBgKyR7cG9pbnRzfWAsXG4gICAgICAgICAgY3JhdGUucmFpbmJvdyA/ICcjZDk0OGE4JyA6ICcjMmQ3YTNlJ1xuICAgICAgICApO1xuICAgICAgICAvLyBHZW50bGUgYm91bmNlIG9uIGxvYWRlZCBjYXJcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBzbG90LmNvbnRhaW5lcixcbiAgICAgICAgICB5OiBzbG90LmJhc2VZICsgNSxcbiAgICAgICAgICBkdXJhdGlvbjogODUsXG4gICAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG5cbiAgICAvLyBDaGVjayBpZiB0cmFpbiBpcyBmdWxsIGFuZCByZWFkeSB0byBkZXBhcnQhXG4gICAgaWYgKHRoaXMuY3JhdGVzTG9hZGVkID49IHRoaXMubGV2ZWxDb25maWcudGFyZ2V0Q3JhdGVzKSB7XG4gICAgICB0aGlzLnN0YXJ0VHJhaW5EZXBhcnR1cmUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFkZENhcmdvVmlzdWFsVG9DYXIoc2xvdDogVHJhaW5DYXJTbG90LCByYWluYm93OiBib29sZWFuKTogdm9pZCB7XG4gICAgc2xvdC5sb2FkZWRDb3VudCsrO1xuICAgIGNvbnN0IGlkeCA9IChzbG90LmxvYWRlZENvdW50IC0gMSkgJSA0O1xuICAgIGNvbnN0IHNjYWxlID0gc2xvdC5jYXJTcHJpdGUuc2NhbGVYO1xuICAgIGNvbnN0IG1pbmlTaXplID0gNTQgKiBzY2FsZTtcbiAgICBjb25zdCBjeCA9ICgtNDIgKyBpZHggKiAyOCkgKiBzY2FsZTtcbiAgICBjb25zdCBjeSA9ICgtMTMyIC0gTWF0aC5mbG9vcigoc2xvdC5sb2FkZWRDb3VudCAtIDEpIC8gNCkgKiAxNCkgKiBzY2FsZTtcbiAgICBjb25zdCBtaW5pID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShjeCwgY3ksIHJhaW5ib3cgPyAnY3JhdGVfcmFpbmJvdycgOiAnY3JhdGVfd29vZCcpXG4gICAgICAuc2V0RGlzcGxheVNpemUobWluaVNpemUsIG1pbmlTaXplKTtcbiAgICBzbG90LmNhcmdvR3JvdXAuYWRkKG1pbmkpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVNaXNtYXRjaFJvdXRlKGNyYXRlOiBDb252ZXlvckNyYXRlLCBzbG90OiBUcmFpbkNhclNsb3QpOiB2b2lkIHtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSAxKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlEZXJhaWwoKTtcbiAgICB0cmlnZ2VySGFwdGljKDMwKTtcblxuICAgIC8vIFJlbW92ZSBmcm9tIGFjdGl2ZSBjb252ZXlvciBsaXN0XG4gICAgdGhpcy5jcmF0ZXMgPSB0aGlzLmNyYXRlcy5maWx0ZXIoKGMpID0+IGMuaWQgIT09IGNyYXRlLmlkKTtcblxuICAgIC8vIFBsYXlmdWwgd29vZGVuIHR1bWJsZSB0b3dhcmQgdGhlIG1pc21hdGNoZWQgY2FyLCB0aGVuIGJvdW5jZSBvZmZcbiAgICBjb25zdCB0YXJnZXRYID0gKGNyYXRlLmNvbnRhaW5lci54ICsgc2xvdC5iYXNlWCkgKiAwLjU7XG4gICAgY29uc3QgdGFyZ2V0WSA9IGNyYXRlLmNvbnRhaW5lci55ICsgNzA7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGNyYXRlLmNvbnRhaW5lcixcbiAgICAgIHg6IHRhcmdldFgsXG4gICAgICB5OiB0YXJnZXRZLFxuICAgICAgYW5nbGU6IDI2LFxuICAgICAgYWxwaGE6IDAuMixcbiAgICAgIGR1cmF0aW9uOiAzMDAsXG4gICAgICBlYXNlOiAnQm91bmNlLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICBjcmF0ZS5jb250YWluZXIuZGVzdHJveSh0cnVlKTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcblxuICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2hvd1RlbkZyYW1lUmVwbGF5KGNyYXRlLnZhbHVlLCBjcmF0ZS5wYXR0ZXJuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZU1pc3NlZENyYXRlKGNyYXRlOiBDb252ZXlvckNyYXRlKTogdm9pZCB7XG4gICAgdGhpcy5hdHRlbXB0cysrO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgIHRoaXMuYXVkaW8ucGxheURlcmFpbCgpO1xuICAgIHRyaWdnZXJIYXB0aWMoMzApO1xuXG4gICAgdGhpcy5jcmF0ZXMgPSB0aGlzLmNyYXRlcy5maWx0ZXIoKGMpID0+IGMuaWQgIT09IGNyYXRlLmlkKTtcblxuICAgIC8vIEdlbnRsZSB0dW1ibGUgb2ZmIHRoZSByaWdodCBidW1wZXJcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogY3JhdGUuY29udGFpbmVyLFxuICAgICAgeDogY3JhdGUuY29udGFpbmVyLnggKyAzNixcbiAgICAgIHk6IGNyYXRlLmNvbnRhaW5lci55ICsgNjgsXG4gICAgICBhbmdsZTogMzgsXG4gICAgICBhbHBoYTogMC4xNSxcbiAgICAgIGR1cmF0aW9uOiAzMjAsXG4gICAgICBlYXNlOiAnQm91bmNlLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gY3JhdGUuY29udGFpbmVyLmRlc3Ryb3kodHJ1ZSksXG4gICAgfSk7XG5cbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcblxuICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2hvd1RlbkZyYW1lUmVwbGF5KGNyYXRlLnZhbHVlLCBjcmF0ZS5wYXR0ZXJuKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0VHJhaW5EZXBhcnR1cmUoKTogdm9pZCB7XG4gICAgdGhpcy5zdWJTdGF0ZSA9ICdkZXBhcnRpbmcnO1xuICAgIHRoaXMuZGVwYXJ0VGltZXIgPSAyLjQ7XG4gICAgdGhpcy5jbGVhckFsbENyYXRlcygpO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5V2hpc3RsZSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheUNodWcoKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlMZXZlbFVwKCk7XG5cbiAgICB0aGlzLnNldFN0YXRpb25tYXN0ZXJQb3NlKDEsIDAuNyk7XG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDcwMCwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc3ViU3RhdGUgPT09ICdkZXBhcnRpbmcnKSB7XG4gICAgICAgIHRoaXMuc2V0U3RhdGlvbm1hc3RlclBvc2UoMywgMS42KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIGNvbnN0IG5leHRDZmcgPSBnZXRMZXZlbENvbmZpZyh0aGlzLmxldmVsICsgMSk7XG4gICAgdGhpcy5zaG93TGV2ZWxCYW5uZXIoXG4gICAgICBgVFJBSU4gJHt0aGlzLmxldmVsfSBERVBBUlRJTkchYCxcbiAgICAgIGBOZXh0IFN0b3A6IExldmVsICR7bmV4dENmZy5sZXZlbH0gXHUwMEI3ICR7bmV4dENmZy5uYW1lfSAoMVx1MjAxMyR7bmV4dENmZy5tYXhOdW19KWBcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlVG9OZXh0TGV2ZWwoKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbCsrO1xuICAgIHRoaXMubGV2ZWxDb25maWcgPSBnZXRMZXZlbENvbmZpZyh0aGlzLmxldmVsKTtcbiAgICB0aGlzLmNyYXRlc0xvYWRlZCA9IDA7XG4gICAgdGhpcy5sYXN0U3Bhd25WYWx1ZSA9IC0xO1xuICAgIHRoaXMuc2F2ZURhdGEuYmVzdExldmVsID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0TGV2ZWwsIHRoaXMubGV2ZWwpO1xuICAgIHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcblxuICAgIHRoaXMubGV2ZWxCYW5uZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy50cmFpbk9mZnNldFggPSAtdGhpcy5sYXlvdXQuVyAqIDAuOTtcbiAgICB0aGlzLnJlYnVpbGRUcmFpbkNhcnMoKTtcbiAgICB0aGlzLmRyYXdUcmFja3MoKTtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcblxuICAgIC8vIFJvbGwgdGhlIG5ldyB0cmFpbiBzbW9vdGhseSBpbnRvIHRoZSBzdGF0aW9uXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMsXG4gICAgICB0cmFpbk9mZnNldFg6IDAsXG4gICAgICBkdXJhdGlvbjogNjUwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25VcGRhdGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy50cmFpblJvb3QueCA9IHRoaXMudHJhaW5PZmZzZXRYO1xuICAgICAgfSxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy50cmFpbk9mZnNldFggPSAwO1xuICAgICAgICB0aGlzLnRyYWluUm9vdC54ID0gMDtcbiAgICAgICAgdGhpcy5zdWJTdGF0ZSA9ICdydW5uaW5nJztcbiAgICAgICAgdGhpcy5zZXRTdGF0aW9ubWFzdGVyUG9zZSgwLCAwKTtcbiAgICAgICAgdGhpcy5zcGF3bkNyYXRlKCk7XG4gICAgICAgIHRoaXMuc3Bhd25UaW1lciA9IHRoaXMubGV2ZWxDb25maWcuc3Bhd25JbnRlcnZhbCAqIDAuODtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJHYW1lT3ZlcigpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyQWxsQ3JhdGVzKCk7XG4gICAgdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgdGhpcy5zYXZlRGF0YS5iZXN0TGV2ZWwgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RMZXZlbCwgdGhpcy5sZXZlbCk7XG4gICAgdGhpcy5zYXZlRGF0YS5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5iZXN0U3RyZWFrLCB0aGlzLm1heFN0cmVhayk7XG4gICAgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZURhdGEpO1xuXG4gICAgdGhpcy5zZXRTY3JlZW4oJ2dhbWVvdmVyJyk7XG4gICAgdGhpcy5zaG93R2FtZU92ZXJPdmVybGF5KCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ2VsZWJyYXRpb25CdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlciwgcmFpbmJvdzogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGNvdW50ID0gcmFpbmJvdyA/IDEyIDogNjtcbiAgICBjb25zdCBjb2xvcnMgPSByYWluYm93XG4gICAgICA/IFsweGZmNTk1ZSwgMHhmZmNhM2EsIDB4OGFjOTI2LCAweDE5ODJjNCwgMHg5YjVkZTVdXG4gICAgICA6IFsweGZmZDE0NywgMHhmZmY1YjgsIDB4ZmY5ZjQzXTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyBjb3VudCArIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMC4yLCAwLjIpO1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkJldHdlZW4oMjgsIHJhaW5ib3cgPyA3NCA6IDQ4KTtcbiAgICAgIGNvbnN0IHN0YXIgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoeCwgeSwgJ2Z4X3N0YXInKVxuICAgICAgICAuc2V0U2NhbGUoUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMzIsIDAuNTYpKVxuICAgICAgICAuc2V0VGludChjb2xvcnNbaSAlIGNvbG9ycy5sZW5ndGhdKTtcbiAgICAgIHRoaXMuZnhMYXllci5hZGQoc3Rhcik7XG5cbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHN0YXIsXG4gICAgICAgIHg6IHggKyBNYXRoLmNvcyhhbmcpICogZGlzdCxcbiAgICAgICAgeTogeSArIE1hdGguc2luKGFuZykgKiBkaXN0IC0gMTQsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBhbmdsZTogUGhhc2VyLk1hdGguQmV0d2VlbigtMTIwLCAxMjApLFxuICAgICAgICBzY2FsZTogMC4xLFxuICAgICAgICBkdXJhdGlvbjogNDYwLFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gc3Rhci5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3RlYW1QdWZmKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2NvbW90aXZlU3ByaXRlKSByZXR1cm47XG4gICAgY29uc3Qgc2NhbGUgPSB0aGlzLmxvY29tb3RpdmVTcHJpdGUuc2NhbGVYO1xuICAgIGNvbnN0IHN4ID0gdGhpcy50cmFpblJvb3QueCArIHRoaXMubG9jb21vdGl2ZVNwcml0ZS54ICsgODIgKiBzY2FsZTtcbiAgICBjb25zdCBzeSA9IHRoaXMubG9jb21vdGl2ZVNwcml0ZS55IC0gMTc4ICogc2NhbGU7XG5cbiAgICBjb25zdCBwdWZmID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShzeCwgc3ksICdmeF9wdWZmJylcbiAgICAgIC5zZXRTY2FsZSgwLjMgKiBzY2FsZSlcbiAgICAgIC5zZXRBbHBoYSgwLjg1KTtcbiAgICB0aGlzLmZ4TGF5ZXIuYWRkKHB1ZmYpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHB1ZmYsXG4gICAgICB4OiBzeCAtIFBoYXNlci5NYXRoLkJldHdlZW4oMTYsIDQ0KSxcbiAgICAgIHk6IHN5IC0gUGhhc2VyLk1hdGguQmV0d2Vlbig0NiwgODIpLFxuICAgICAgc2NhbGU6IDEuMDUgKiBzY2FsZSxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDk1MCxcbiAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gcHVmZi5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjZmZmOWU4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmZ4TGF5ZXIuYWRkKHQpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHQsXG4gICAgICB5OiB5IC0gNDIsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA3NTAsXG4gICAgICBlYXNlOiAnUXVhZC5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVLZXlEb3duKGV2OiBLZXlib2FyZEV2ZW50KTogdm9pZCB7XG4gICAgY29uc3Qga2V5ID0gZXYua2V5O1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICBpZiAoa2V5ID09PSAnRW50ZXInIHx8IGtleSA9PT0gJyAnKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc3RhcnROZXdSdW4oKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIGlmIChrZXkgPT09ICdFbnRlcicgfHwga2V5ID09PSAnICcpIHtcbiAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICBpZiAodGhpcy5zdWJTdGF0ZSA9PT0gJ3JlcGxheScpIHtcbiAgICAgICAgaWYgKGtleSA9PT0gJ0VudGVyJyB8fCBrZXkgPT09ICcgJyB8fCBrZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmRpc21pc3NSZXBsYXkoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnN1YlN0YXRlICE9PSAncnVubmluZycpIHJldHVybjtcblxuICAgICAgLy8gRGlyZWN0IG51bWJlciByb3V0aW5nIDEuLjkgYW5kIDAgLT4gMTBcbiAgICAgIGlmIChrZXkgPj0gJzEnICYmIGtleSA8PSAnOScpIHtcbiAgICAgICAgY29uc3QgbnVtID0gcGFyc2VJbnQoa2V5LCAxMCk7XG4gICAgICAgIGlmIChudW0gPD0gdGhpcy5sZXZlbENvbmZpZy5tYXhOdW0pIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkQ2FyID0gbnVtO1xuICAgICAgICAgIHRoaXMuZHJhd0NhclNlbGVjdGlvblJpbmdzKCk7XG4gICAgICAgICAgdGhpcy5yb3V0ZUFjdGl2ZUNyYXRlVG9DYXIobnVtKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoa2V5ID09PSAnMCcgJiYgdGhpcy5sZXZlbENvbmZpZy5tYXhOdW0gPj0gMTApIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZENhciA9IDEwO1xuICAgICAgICB0aGlzLmRyYXdDYXJTZWxlY3Rpb25SaW5ncygpO1xuICAgICAgICB0aGlzLnJvdXRlQWN0aXZlQ3JhdGVUb0NhcigxMCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQXJyb3cgLyBBRCB0cmFjay1zd2l0Y2ggc2VsZWN0aW9uICsgU3BhY2UvRW50ZXIgZmxpY2tcbiAgICAgIGlmIChrZXkgPT09ICdBcnJvd0xlZnQnIHx8IGtleSA9PT0gJ2EnIHx8IGtleSA9PT0gJ0EnKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRDYXIgPSB0aGlzLnNlbGVjdGVkQ2FyIDw9IDEgPyB0aGlzLmxldmVsQ29uZmlnLm1heE51bSA6IHRoaXMuc2VsZWN0ZWRDYXIgLSAxO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlVaVRhcCgpO1xuICAgICAgICB0aGlzLmRyYXdDYXJTZWxlY3Rpb25SaW5ncygpO1xuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdBcnJvd1JpZ2h0JyB8fCBrZXkgPT09ICdkJyB8fCBrZXkgPT09ICdEJykge1xuICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNlbGVjdGVkQ2FyID0gdGhpcy5zZWxlY3RlZENhciA+PSB0aGlzLmxldmVsQ29uZmlnLm1heE51bSA/IDEgOiB0aGlzLnNlbGVjdGVkQ2FyICsgMTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VWlUYXAoKTtcbiAgICAgICAgdGhpcy5kcmF3Q2FyU2VsZWN0aW9uUmluZ3MoKTtcbiAgICAgIH0gZWxzZSBpZiAoa2V5ID09PSAnICcgfHwga2V5ID09PSAnRW50ZXInKSB7XG4gICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMucm91dGVBY3RpdmVDcmF0ZVRvQ2FyKHRoaXMuc2VsZWN0ZWRDYXIpO1xuICAgICAgfSBlbHNlIGlmIChrZXkgPT09ICdtJyB8fCBrZXkgPT09ICdNJykge1xuICAgICAgICBjb25zdCBtdXRlZCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB0aGlzLnNhdmVEYXRhLm11dGVkID0gbXV0ZWQ7XG4gICAgICAgIHBlcnNpc3RTYXZlRGF0YSh0aGlzLnNhdmVEYXRhKTtcbiAgICAgICAgdGhpcy51cGRhdGVNdXRlVmlzdWFsKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsSGFyZHdhcmVHYW1lcGFkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5nYW1lcGFkQ29vbGRvd24gPiAwKSB7XG4gICAgICB0aGlzLmdhbWVwYWRDb29sZG93biAtPSBkdDtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgPT09ICd1bmRlZmluZWQnIHx8ICFuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgY29uc3QgcGFkID0gcGFkcyAmJiBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBsZWZ0ID0gcGFkLmF4ZXNbMF0gPCAtMC41IHx8IHBhZC5idXR0b25zWzE0XT8ucHJlc3NlZDtcbiAgICBjb25zdCByaWdodCA9IHBhZC5heGVzWzBdID4gMC41IHx8IHBhZC5idXR0b25zWzE1XT8ucHJlc3NlZDtcbiAgICBjb25zdCBjb25maXJtID0gcGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQgfHwgcGFkLmJ1dHRvbnNbOV0/LnByZXNzZWQ7XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgfHwgdGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIGlmIChjb25maXJtKSB7XG4gICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4zNTtcbiAgICAgICAgdGhpcy5zdGFydE5ld1J1bigpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnN1YlN0YXRlID09PSAncmVwbGF5JyAmJiBjb25maXJtKSB7XG4gICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMztcbiAgICAgIHRoaXMuZGlzbWlzc1JlcGxheSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnN1YlN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGlmIChsZWZ0KSB7XG4gICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4xNjtcbiAgICAgICAgdGhpcy5zZWxlY3RlZENhciA9IHRoaXMuc2VsZWN0ZWRDYXIgPD0gMSA/IHRoaXMubGV2ZWxDb25maWcubWF4TnVtIDogdGhpcy5zZWxlY3RlZENhciAtIDE7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVVpVGFwKCk7XG4gICAgICAgIHRoaXMuZHJhd0NhclNlbGVjdGlvblJpbmdzKCk7XG4gICAgICB9IGVsc2UgaWYgKHJpZ2h0KSB7XG4gICAgICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gMC4xNjtcbiAgICAgICAgdGhpcy5zZWxlY3RlZENhciA9IHRoaXMuc2VsZWN0ZWRDYXIgPj0gdGhpcy5sZXZlbENvbmZpZy5tYXhOdW0gPyAxIDogdGhpcy5zZWxlY3RlZENhciArIDE7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVVpVGFwKCk7XG4gICAgICAgIHRoaXMuZHJhd0NhclNlbGVjdGlvblJpbmdzKCk7XG4gICAgICB9IGVsc2UgaWYgKGNvbmZpcm0pIHtcbiAgICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjIyO1xuICAgICAgICB0aGlzLnJvdXRlQWN0aXZlQ3JhdGVUb0Nhcih0aGlzLnNlbGVjdGVkQ2FyKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZFRpbWUgKz0gZHQ7XG4gICAgdGhpcy5wb2xsSGFyZHdhcmVHYW1lcGFkKGR0KTtcblxuICAgIC8vIFBlcmlvZGljIGNvenkgc3RlYW0gcHVmZnMgZnJvbSBsb2NvbW90aXZlXG4gICAgdGhpcy5zdGVhbVRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLnN0ZWFtVGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5zdGVhbVRpbWVyID0gdGhpcy5zdWJTdGF0ZSA9PT0gJ2RlcGFydGluZycgPyAwLjE4IDogMS4xNTtcbiAgICAgIHRoaXMuc3Bhd25TdGVhbVB1ZmYoKTtcbiAgICB9XG5cbiAgICAvLyBTdGF0aW9ubWFzdGVyIHBvc2UgdGltZXIgcmV0dXJuIHRvIGlkbGVcbiAgICBpZiAodGhpcy5zdGF0aW9ubWFzdGVyUG9zZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zdGF0aW9ubWFzdGVyUG9zZVRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuc3RhdGlvbm1hc3RlclBvc2VUaW1lciA8PSAwICYmIHRoaXMuc3ViU3RhdGUgIT09ICdkZXBhcnRpbmcnKSB7XG4gICAgICAgIHRoaXMuc3RhdGlvbm1hc3RlclBvc2UgPSAwO1xuICAgICAgICB0aGlzLnN0YXRpb25tYXN0ZXIuc2V0RnJhbWUoMCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgIC8vIEdlbnRsZSBpZGxlIGJlbHQgbW90aW9uIG9uIHRpdGxlIHNjcmVlblxuICAgICAgdGhpcy5iZWx0U2Nyb2xsICs9IGR0ICogMC4yNTtcbiAgICAgIHRoaXMuZHJhd0NvbnZleW9yKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3ViU3RhdGUgPT09ICdyZXBsYXknKSB7XG4gICAgICB0aGlzLnJlcGxheVRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMucmVwbGF5VGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmRpc21pc3NSZXBsYXkoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zdWJTdGF0ZSA9PT0gJ2RlcGFydGluZycpIHtcbiAgICAgIHRoaXMuZGVwYXJ0VGltZXIgLT0gZHQ7XG4gICAgICB0aGlzLnRyYWluT2Zmc2V0WCArPSBkdCAqIHRoaXMubGF5b3V0LlcgKiAwLjYyO1xuICAgICAgdGhpcy50cmFpblJvb3QueCA9IHRoaXMudHJhaW5PZmZzZXRYO1xuICAgICAgaWYgKHRoaXMuZGVwYXJ0VGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmFkdmFuY2VUb05leHRMZXZlbCgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFJ1bm5pbmcgZ2FtZXBsYXk6IHNjcm9sbCBjb252ZXlvciAmIGFkdmFuY2UgY3JhdGVzXG4gICAgY29uc3Qgc3BlZWQgPSB0aGlzLmxldmVsQ29uZmlnLmJlbHRTcGVlZDtcbiAgICB0aGlzLmJlbHRTY3JvbGwgKz0gZHQgKiBzcGVlZCAqIDQuNTtcbiAgICB0aGlzLmRyYXdDb252ZXlvcigpO1xuXG4gICAgLy8gQWR2YW5jZSBjcmF0ZXMgJiBjaGVjayBmb3IgbWlzc2VkIGNyYXRlIHJlYWNoaW5nIHJpZ2h0IGJ1bXBlclxuICAgIGxldCBtaXNzZWQ6IENvbnZleW9yQ3JhdGUgfCBudWxsID0gbnVsbDtcbiAgICBmb3IgKGNvbnN0IGNyYXRlIG9mIHRoaXMuY3JhdGVzKSB7XG4gICAgICBpZiAoY3JhdGUucm91dGluZykgY29udGludWU7XG4gICAgICBjcmF0ZS5wcm9ncmVzcyArPSBkdCAqIHNwZWVkO1xuICAgICAgaWYgKGNyYXRlLnByb2dyZXNzID49IDEuMCAmJiAhbWlzc2VkKSB7XG4gICAgICAgIG1pc3NlZCA9IGNyYXRlO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChtaXNzZWQpIHtcbiAgICAgIHRoaXMuaGFuZGxlTWlzc2VkQ3JhdGUobWlzc2VkKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBTcGF3biBuZXcgY3JhdGVzIGF0IHJoeXRobSBpbnRlcnZhbHNcbiAgICB0aGlzLnNwYXduVGltZXIgLT0gZHQ7XG4gICAgY29uc3QgYWN0aXZlQ291bnQgPSB0aGlzLmNyYXRlcy5maWx0ZXIoKGMpID0+ICFjLnJvdXRpbmcpLmxlbmd0aDtcbiAgICBjb25zdCBsZWZ0bW9zdCA9IHRoaXMuY3JhdGVzLnJlZHVjZSgobWluLCBjKSA9PiAoYy5yb3V0aW5nID8gbWluIDogTWF0aC5taW4obWluLCBjLnByb2dyZXNzKSksIDEpO1xuICAgIGlmIChcbiAgICAgIHRoaXMuc3Bhd25UaW1lciA8PSAwICYmXG4gICAgICBhY3RpdmVDb3VudCA8IHRoaXMubGV2ZWxDb25maWcubWF4T25CZWx0ICYmXG4gICAgICBsZWZ0bW9zdCA+IDAuMjQgJiZcbiAgICAgIHRoaXMuY3JhdGVzTG9hZGVkICsgYWN0aXZlQ291bnQgPCB0aGlzLmxldmVsQ29uZmlnLnRhcmdldENyYXRlcyArIDJcbiAgICApIHtcbiAgICAgIHRoaXMuc3Bhd25DcmF0ZSgpO1xuICAgICAgdGhpcy5zcGF3blRpbWVyID0gdGhpcy5sZXZlbENvbmZpZy5zcGF3bkludGVydmFsO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlQ3JhdGVQb3NpdGlvbnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U3RhdGVTbmFwc2hvdCgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgY29uc3QgYWN0aXZlID0gdGhpcy5nZXRBY3RpdmVDcmF0ZSgpO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc3ViU3RhdGU6IHRoaXMuc3ViU3RhdGUsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsXG4gICAgICBsZXZlbDogdGhpcy5sZXZlbCxcbiAgICAgIGxldmVsTmFtZTogdGhpcy5sZXZlbENvbmZpZy5uYW1lLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBtYXhMaXZlczogdGhpcy5tYXhMaXZlcyxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBtYXhTdHJlYWs6IHRoaXMubWF4U3RyZWFrLFxuICAgICAgYWNjdXJhY3k6IHRoaXMuZ2V0QWNjdXJhY3koKSxcbiAgICAgIGNyYXRlc0xvYWRlZDogdGhpcy5jcmF0ZXNMb2FkZWQsXG4gICAgICBjcmF0ZXNUYXJnZXQ6IHRoaXMubGV2ZWxDb25maWcudGFyZ2V0Q3JhdGVzLFxuICAgICAgYWN0aXZlQ3JhdGVWYWx1ZTogYWN0aXZlID8gYWN0aXZlLnZhbHVlIDogbnVsbCxcbiAgICAgIGFjdGl2ZUNyYXRlUGF0dGVybjogYWN0aXZlID8gYWN0aXZlLnBhdHRlcm4gOiBudWxsLFxuICAgICAgYWN0aXZlQ3JhdGVSYWluYm93OiBhY3RpdmUgPyBhY3RpdmUucmFpbmJvdyA6IGZhbHNlLFxuICAgICAgbXV0ZWQ6IHRoaXMuYXVkaW8uaXNNdXRlZCgpLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5zdGF0aW9ubWFzdGVyPy54ID8/IDApLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMuc3RhdGlvbm1hc3Rlcj8ueSA/PyAwKSxcbiAgICAgICAgcG9zZTogdGhpcy5zdGF0aW9ubWFzdGVyUG9zZSxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJHYW1lSGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNjZW5lUmVmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHNjZW5lUmVmLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzIC8gMC4wMTYpKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzY2VuZVJlZi5zdGVwU2ltdWxhdGlvbihzdGVwRHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNjZW5lUmVmLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBzY2VuZVJlZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoKSB7XG4gICAgICAgIHNjZW5lUmVmLnN0YXJ0TmV3UnVuKCk7XG4gICAgICB9LFxuICAgICAgcm91dGVUb0NhcihjYXJOdW1iZXI6IG51bWJlcikge1xuICAgICAgICBzY2VuZVJlZi5yb3V0ZUFjdGl2ZUNyYXRlVG9DYXIoY2FyTnVtYmVyKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcblxuZXhwb3J0IGNsYXNzIEF1ZGlvTWFuYWdlciB7XG4gIHByaXZhdGUgc2NlbmU6IFBoYXNlci5TY2VuZTtcbiAgcHJpdmF0ZSBiZ206IFBoYXNlci5Tb3VuZC5CYXNlU291bmQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IFBoYXNlci5TY2VuZSwgaW5pdGlhbE11dGVkID0gZmFsc2UpIHtcbiAgICB0aGlzLnNjZW5lID0gc2NlbmU7XG4gICAgdGhpcy5tdXRlZCA9IGluaXRpYWxNdXRlZDtcbiAgICB0aGlzLnNjZW5lLnNvdW5kLm11dGUgPSBpbml0aWFsTXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy51bmxvY2tlZCA9IHRydWU7XG4gICAgY29uc3Qgc291bmRNZ3IgPSB0aGlzLnNjZW5lLnNvdW5kIGFzIFBoYXNlci5Tb3VuZC5XZWJBdWRpb1NvdW5kTWFuYWdlcjtcbiAgICBpZiAoc291bmRNZ3I/LmNvbnRleHQgJiYgc291bmRNZ3IuY29udGV4dC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHNvdW5kTWdyLmNvbnRleHQucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICB0aGlzLmVuc3VyZUJnbVBsYXlpbmcoKTtcbiAgfVxuXG4gIHByaXZhdGUgZW5zdXJlQmdtUGxheWluZygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKCdiZ21fc3RhdGlvbicpKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLmJnbSkge1xuICAgICAgdGhpcy5iZ20gPSB0aGlzLnNjZW5lLnNvdW5kLmFkZCgnYmdtX3N0YXRpb24nLCB7XG4gICAgICAgIGxvb3A6IHRydWUsXG4gICAgICAgIHZvbHVtZTogMC4zNCxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtLmlzUGxheWluZykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIEF1dG9wbGF5IGdhdGVkIHVudGlsIHVzZXIgZ2VzdHVyZVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgICB0aGlzLnNjZW5lLnNvdW5kLm11dGUgPSBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuc2V0TXV0ZWQoIXRoaXMubXV0ZWQpO1xuICAgIGlmICghdGhpcy5tdXRlZCkge1xuICAgICAgdGhpcy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgdGhpcy5wbGF5VWlUYXAoKTtcbiAgICB9XG4gICAgcmV0dXJuIHRoaXMubXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2xhY2soKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KCdzZnhfY2xhY2snLCAwLjY1KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5V2hpc3RsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlTZngoJ3NmeF93aGlzdGxlJywgMC41Mik7XG4gIH1cblxuICBwdWJsaWMgcGxheUNoaW1lKHN0cmVhayA9IDApOiB2b2lkIHtcbiAgICBjb25zdCBkZXR1bmUgPSBNYXRoLm1pbihzdHJlYWssIDgpICogNjU7XG4gICAgdGhpcy5wbGF5U2Z4KCdzZnhfY2hpbWUnLCAwLjYsIGRldHVuZSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVJhaW5ib3coKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KCdzZnhfcmFpbmJvdycsIDAuNjgpO1xuICB9XG5cbiAgcHVibGljIHBsYXlEZXJhaWwoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KCdzZnhfZGVyYWlsJywgMC41NSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNodWcoKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5U2Z4KCdzZnhfY2h1ZycsIDAuNTUpO1xuICB9XG5cbiAgcHVibGljIHBsYXlVaVRhcCgpOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlTZngoJ3NmeF91aV90YXAnLCAwLjUpO1xuICB9XG5cbiAgcHVibGljIHBsYXlMZXZlbFVwKCk6IHZvaWQge1xuICAgIHRoaXMucGxheVNmeCgnc2Z4X2xldmVsX3VwJywgMC42Mik7XG4gIH1cblxuICBwcml2YXRlIHBsYXlTZngoa2V5OiBzdHJpbmcsIHZvbHVtZTogbnVtYmVyLCBkZXR1bmUgPSAwKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKGtleSkpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgdGhpcy5zY2VuZS5zb3VuZC5wbGF5KGtleSwgeyB2b2x1bWUsIGRldHVuZSB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBpZiBhdWRpbyBjb250ZXh0IG5vdCB5ZXQgdW5sb2NrZWRcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZGVzdHJveSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIHRoaXMuYmdtLnN0b3AoKTtcbiAgICAgIHRoaXMuYmdtLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuYmdtID0gbnVsbDtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBMZXZlbENvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQkFTRV9MRVZFTFM6IExldmVsQ29uZmlnW10gPSBbXG4gIHtcbiAgICBsZXZlbDogMSxcbiAgICBuYW1lOiAnTW9ybmluZyBMb2NhbCcsXG4gICAgbWluTnVtOiAxLFxuICAgIG1heE51bTogNCxcbiAgICB0YXJnZXRDcmF0ZXM6IDgsXG4gICAgYmVsdFNwZWVkOiAwLjA4OCxcbiAgICBzcGF3bkludGVydmFsOiA0LjEsXG4gICAgbWF4T25CZWx0OiAyLFxuICAgIHBhdHRlcm5zOiBbJ2RvdHMnLCAndGVuZnJhbWUnXSxcbiAgICByYWluYm93Q2hhbmNlOiAwLjE2LFxuICB9LFxuICB7XG4gICAgbGV2ZWw6IDIsXG4gICAgbmFtZTogJ1N1bm55IEJyYW5jaCcsXG4gICAgbWluTnVtOiAxLFxuICAgIG1heE51bTogNSxcbiAgICB0YXJnZXRDcmF0ZXM6IDEwLFxuICAgIGJlbHRTcGVlZDogMC4xMDIsXG4gICAgc3Bhd25JbnRlcnZhbDogMy43LFxuICAgIG1heE9uQmVsdDogMyxcbiAgICBwYXR0ZXJuczogWydkb3RzJywgJ3RlbmZyYW1lJywgJ2ZpbmdlcnMnXSxcbiAgICByYWluYm93Q2hhbmNlOiAwLjE2LFxuICB9LFxuICB7XG4gICAgbGV2ZWw6IDMsXG4gICAgbmFtZTogJ01lYWRvdyBFeHByZXNzJyxcbiAgICBtaW5OdW06IDEsXG4gICAgbWF4TnVtOiA2LFxuICAgIHRhcmdldENyYXRlczogMTIsXG4gICAgYmVsdFNwZWVkOiAwLjExMixcbiAgICBzcGF3bkludGVydmFsOiAzLjQsXG4gICAgbWF4T25CZWx0OiAzLFxuICAgIHBhdHRlcm5zOiBbJ2RvdHMnLCAndGVuZnJhbWUnLCAnZmluZ2VycyddLFxuICAgIHJhaW5ib3dDaGFuY2U6IDAuMTgsXG4gIH0sXG4gIHtcbiAgICBsZXZlbDogNCxcbiAgICBuYW1lOiAnVGltYmVyIEZseWVyJyxcbiAgICBtaW5OdW06IDEsXG4gICAgbWF4TnVtOiA4LFxuICAgIHRhcmdldENyYXRlczogMTQsXG4gICAgYmVsdFNwZWVkOiAwLjEyMixcbiAgICBzcGF3bkludGVydmFsOiAzLjE1LFxuICAgIG1heE9uQmVsdDogMyxcbiAgICBwYXR0ZXJuczogWydkb3RzJywgJ3RlbmZyYW1lJywgJ2ZpbmdlcnMnXSxcbiAgICByYWluYm93Q2hhbmNlOiAwLjE4LFxuICB9LFxuICB7XG4gICAgbGV2ZWw6IDUsXG4gICAgbmFtZTogJ1N1Yml0aXplIEV4cHJlc3MnLFxuICAgIG1pbk51bTogMSxcbiAgICBtYXhOdW06IDEwLFxuICAgIHRhcmdldENyYXRlczogMTYsXG4gICAgYmVsdFNwZWVkOiAwLjEzMixcbiAgICBzcGF3bkludGVydmFsOiAyLjk1LFxuICAgIG1heE9uQmVsdDogNCxcbiAgICBwYXR0ZXJuczogWydkb3RzJywgJ3RlbmZyYW1lJywgJ2ZpbmdlcnMnXSxcbiAgICByYWluYm93Q2hhbmNlOiAwLjIsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0TGV2ZWxDb25maWcobGV2ZWw6IG51bWJlcik6IExldmVsQ29uZmlnIHtcbiAgY29uc3QgaWR4ID0gTWF0aC5tYXgoMSwgTWF0aC5mbG9vcihsZXZlbCkpO1xuICBpZiAoaWR4IDw9IEJBU0VfTEVWRUxTLmxlbmd0aCkge1xuICAgIHJldHVybiBCQVNFX0xFVkVMU1tpZHggLSAxXTtcbiAgfVxuICBjb25zdCBleHRyYSA9IGlkeCAtIEJBU0VfTEVWRUxTLmxlbmd0aDtcbiAgcmV0dXJuIHtcbiAgICBsZXZlbDogaWR4LFxuICAgIG5hbWU6IGBHb2xkZW4gTGltaXRlZCAke2lkeH1gLFxuICAgIG1pbk51bTogMSxcbiAgICBtYXhOdW06IDEwLFxuICAgIHRhcmdldENyYXRlczogMTYgKyBNYXRoLm1pbihleHRyYSAqIDIsIDEwKSxcbiAgICBiZWx0U3BlZWQ6IE1hdGgubWluKDAuMTMyICsgZXh0cmEgKiAwLjAxMiwgMC4yMSksXG4gICAgc3Bhd25JbnRlcnZhbDogTWF0aC5tYXgoMi45NSAtIGV4dHJhICogMC4xOCwgMS45KSxcbiAgICBtYXhPbkJlbHQ6IDQsXG4gICAgcGF0dGVybnM6IFsnZG90cycsICd0ZW5mcmFtZScsICdmaW5nZXJzJ10sXG4gICAgcmFpbmJvd0NoYW5jZTogMC4yMixcbiAgfTtcbn1cblxuZXhwb3J0IGNvbnN0IENBUl9DT0xPUlM6IG51bWJlcltdID0gW1xuICAweGQ5NDgzYiwgLy8gMTogQmFybiBSZWRcbiAgMHhlNjhhMmUsIC8vIDI6IEhvbmV5IE9yYW5nZVxuICAweGRjYjEyYSwgLy8gMzogU3VuYmVhbSBHb2xkXG4gIDB4NGVhMzU4LCAvLyA0OiBMZWFmIEdyZWVuXG4gIDB4Mzg4OGM0LCAvLyA1OiBTa3kgQmx1ZVxuICAweDdiNWNiOCwgLy8gNjogU3Rvcnlib29rIFBsdW1cbiAgMHhkNDViODYsIC8vIDc6IEJlcnJ5IFJvc2VcbiAgMHgyYzljOTIsIC8vIDg6IFRlYWwgUGluZVxuICAweGM5NmIzYiwgLy8gOTogQ29wcGVyIFJ1c3RcbiAgMHg0NjYzYTgsIC8vIDEwOiBDb25kdWN0b3IgTmF2eVxuXTtcbiIsICJpbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdzdWJpdGl6ZV9leHByZXNzX3NhdmVfdjEnO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0TGV2ZWw6IDEsXG4gIGJlc3RTdHJlYWs6IDAsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmNvbnN0IG1lbW9yeUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuZnVuY3Rpb24gcmVhZExvY2FsRmFsbGJhY2soa2V5OiBzdHJpbmcpOiB1bmtub3duIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ICE9IG51bGwpIHJldHVybiBKU09OLnBhcnNlKHJhdyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgXHUyMDE0IHVzZSBpbi1tZW1vcnkgTWFwXG4gIH1cbiAgY29uc3QgbWVtID0gbWVtb3J5RmFsbGJhY2suZ2V0KGtleSk7XG4gIGlmIChtZW0gIT0gbnVsbCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gSlNPTi5wYXJzZShtZW0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG4gIHJldHVybiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsRmFsbGJhY2soa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gIG1lbW9yeUZhbGxiYWNrLnNldChrZXksIHNlcmlhbGl6ZWQpO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIFx1MjAxNCBpbi1tZW1vcnkgZmFsbGJhY2sgYWxyZWFkeSB1cGRhdGVkXG4gIH1cbn1cblxuZnVuY3Rpb24gaHlkcmF0ZVNhdmUocmF3OiB1bmtub3duKTogU2F2ZURhdGEge1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPjtcbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiBERUZBVUxUX1NBVkUuc2NoZW1hVmVyc2lvbixcbiAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShvYmouaGlnaFNjb3JlKSA/IE1hdGgubWF4KDAsIE51bWJlcihvYmouaGlnaFNjb3JlKSkgOiAwLFxuICAgIGJlc3RMZXZlbDogTnVtYmVyLmlzRmluaXRlKG9iai5iZXN0TGV2ZWwpID8gTWF0aC5tYXgoMSwgTnVtYmVyKG9iai5iZXN0TGV2ZWwpKSA6IDEsXG4gICAgYmVzdFN0cmVhazogTnVtYmVyLmlzRmluaXRlKG9iai5iZXN0U3RyZWFrKSA/IE1hdGgubWF4KDAsIE51bWJlcihvYmouYmVzdFN0cmVhaykpIDogMCxcbiAgICBtdXRlZDogdHlwZW9mIG9iai5tdXRlZCA9PT0gJ2Jvb2xlYW4nID8gb2JqLm11dGVkIDogZmFsc2UsXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdGltZW91dCA9IG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpO1xuICAgICAgY29uc3QgcmF3ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtzdG9yYWdlLmdldChTQVZFX0tFWSwgbnVsbCksIHRpbWVvdXRdKTtcbiAgICAgIHJldHVybiBoeWRyYXRlU2F2ZShyYXcpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG4gICAgfVxuICB9XG4gIHJldHVybiBoeWRyYXRlU2F2ZShyZWFkTG9jYWxGYWxsYmFjayhTQVZFX0tFWSkpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogdm9pZCB7XG4gIGNvbnN0IGNsZWFuID0gaHlkcmF0ZVNhdmUoZGF0YSk7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHN0b3JhZ2Uuc2V0KFNBVkVfS0VZLCBjbGVhbikuY2F0Y2goKCkgPT4ge30pO1xuICB9IGVsc2Uge1xuICAgIHdyaXRlTG9jYWxGYWxsYmFjayhTQVZFX0tFWSwgY2xlYW4pO1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKGNvbGxlY3RvcjogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoeyBbU0FWRV9LRVldOiBoeWRyYXRlU2F2ZShjb2xsZWN0b3IoKSkgfSksXG4gICAgICB7IGludGVydmFsTXM6IDEwMDAwIH1cbiAgICApO1xuICB9XG4gIHJldHVybiAoKSA9PiB7fTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGhpZGVQbGF0Zm9ybUdhbWVwYWQoKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LmhpZGU/LigpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdW5hdmFpbGFibGVcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gdHJpZ2dlckhhcHRpYyhtcyA9IDEyKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgIT09ICd1bmRlZmluZWQnICYmIHR5cGVvZiBuYXZpZ2F0b3IudmlicmF0ZSA9PT0gJ2Z1bmN0aW9uJykge1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGUobXMpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIG9uIHVuc3VwcG9ydGVkIGRldmljZXNcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNDb2Fyc2VQb2ludGVyKCk6IGJvb2xlYW4ge1xuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpPy5tYXRjaGVzID8/IGZhbHNlO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDR1osV0FBUyxxQkFBcUIsT0FBZSxNQUFtQztBQUNyRixXQUFPLFdBQVcsSUFBSSxJQUFJLEtBQUs7QUFBQSxFQUNqQztBQUVPLFdBQVMsaUJBQWlCLE9BQWtDO0FBQ2pFLFVBQU0sVUFBVSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksSUFBSSxLQUFLLE1BQU0sS0FBSyxDQUFDLENBQUM7QUFDM0QsVUFBTSxTQUFTLEtBQUssSUFBSSxHQUFHLE9BQU87QUFDbEMsVUFBTSxZQUFZLEtBQUssSUFBSSxHQUFHLFVBQVUsQ0FBQztBQUN6QyxRQUFJO0FBQ0osUUFBSSxZQUFZLEdBQUc7QUFDakIscUJBQWU7QUFBQSxJQUNqQixXQUFXLFdBQVcsR0FBRztBQUN2QixxQkFBZSxHQUFHLE9BQU87QUFBQSxJQUMzQixPQUFPO0FBQ0wscUJBQWUsU0FBUyxTQUFTLFNBQVMsT0FBTztBQUFBLElBQ25EO0FBQ0EsV0FBTztBQUFBLE1BQ0wsT0FBTztBQUFBLE1BQ1A7QUFBQSxNQUNBO0FBQUEsTUFDQTtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBR0EsTUFBTSxjQUF1RDtBQUFBLElBQzNELEdBQUcsQ0FBQyxDQUFDLEtBQUssR0FBRyxDQUFDO0FBQUEsSUFDZCxHQUFHO0FBQUEsTUFDRCxDQUFDLE1BQU0sSUFBSTtBQUFBLE1BQ1gsQ0FBQyxNQUFNLElBQUk7QUFBQSxJQUNiO0FBQUEsSUFDQSxHQUFHO0FBQUEsTUFDRCxDQUFDLE1BQU0sSUFBSTtBQUFBLE1BQ1gsQ0FBQyxLQUFLLEdBQUc7QUFBQSxNQUNULENBQUMsTUFBTSxJQUFJO0FBQUEsSUFDYjtBQUFBLElBQ0EsR0FBRztBQUFBLE1BQ0QsQ0FBQyxNQUFNLElBQUk7QUFBQSxNQUNYLENBQUMsTUFBTSxJQUFJO0FBQUEsTUFDWCxDQUFDLE1BQU0sSUFBSTtBQUFBLE1BQ1gsQ0FBQyxNQUFNLElBQUk7QUFBQSxJQUNiO0FBQUEsSUFDQSxHQUFHO0FBQUEsTUFDRCxDQUFDLE1BQU0sSUFBSTtBQUFBLE1BQ1gsQ0FBQyxNQUFNLElBQUk7QUFBQSxNQUNYLENBQUMsS0FBSyxHQUFHO0FBQUEsTUFDVCxDQUFDLE1BQU0sSUFBSTtBQUFBLE1BQ1gsQ0FBQyxNQUFNLElBQUk7QUFBQSxJQUNiO0FBQUEsSUFDQSxHQUFHO0FBQUEsTUFDRCxDQUFDLE1BQU0sSUFBSTtBQUFBLE1BQ1gsQ0FBQyxNQUFNLElBQUk7QUFBQSxNQUNYLENBQUMsTUFBTSxHQUFHO0FBQUEsTUFDVixDQUFDLE1BQU0sR0FBRztBQUFBLE1BQ1YsQ0FBQyxNQUFNLElBQUk7QUFBQSxNQUNYLENBQUMsTUFBTSxJQUFJO0FBQUEsSUFDYjtBQUFBO0FBQUEsSUFFQSxHQUFHO0FBQUEsTUFDRCxDQUFDLE1BQU0sSUFBSTtBQUFBLE1BQ1gsQ0FBQyxLQUFLLElBQUk7QUFBQSxNQUNWLENBQUMsTUFBTSxJQUFJO0FBQUEsTUFDWCxDQUFDLE1BQU0sR0FBRztBQUFBLE1BQ1YsQ0FBQyxNQUFNLEdBQUc7QUFBQSxNQUNWLENBQUMsTUFBTSxJQUFJO0FBQUEsTUFDWCxDQUFDLE1BQU0sSUFBSTtBQUFBLElBQ2I7QUFBQTtBQUFBLElBRUEsR0FBRztBQUFBLE1BQ0QsQ0FBQyxLQUFLLElBQUk7QUFBQSxNQUNWLENBQUMsS0FBSyxJQUFJO0FBQUEsTUFDVixDQUFDLEtBQUssSUFBSTtBQUFBLE1BQ1YsQ0FBQyxLQUFLLElBQUk7QUFBQSxNQUNWLENBQUMsS0FBSyxJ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aUI7QUFDbkIsZ0JBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxLQUFLLENBQUM7QUFDckQsZ0JBQU0sU0FBUyxVQUFVO0FBQ3pCLG1CQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixxQkFBUyxlQUFlLE1BQU07QUFBQSxVQUNoQztBQUFBLFFBQ0Y7QUFBQSxRQUNBLFFBQVE7QUFDTixtQkFBUyxTQUFTO0FBQUEsUUFDcEI7QUFBQSxRQUNBLFNBQVM7QUFDUCxtQkFBUyxTQUFTO0FBQUEsUUFDcEI7QUFBQSxRQUNBLFlBQVk7QUFDVixtQkFBUyxZQUFZO0FBQUEsUUFDdkI7QUFBQSxRQUNBLFdBQVcsV0FBbUI7QUFDNUIsbUJBQVMsc0JBQXNCLFNBQVM7QUFBQSxRQUMxQztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FIcjZEQSxNQUFNLFNBQXVDO0FBQUEsSUFDM0MsTUFBTSxlQUFBQyxRQUFPO0FBQUEsSUFDYixRQUFRO0FBQUEsSUFDUixPQUFPLE9BQU8sY0FBYztBQUFBLElBQzVCLFFBQVEsT0FBTyxlQUFlO0FBQUEsSUFDOUIsaUJBQWlCO0FBQUEsSUFDakIsT0FBTztBQUFBLE1BQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQ3pCLE9BQU87QUFBQSxNQUNQLFFBQVE7QUFBQSxJQUNWO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxjQUFjO0FBQUEsTUFDZCxhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0EsT0FBTztBQUFBLE1BQ0wsZ0JBQWdCO0FBQUEsSUFDbEI7QUFBQSxJQUNBLE9BQU8sQ0FBQyxXQUFXLFlBQVk7QUFBQSxFQUNqQztBQUVBLE1BQU0sT0FBTyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBRW5DLE9BQUssT0FBTyxLQUFLLFNBQVMsTUFBTTtBQUM5QixVQUFNLFNBQVMsS0FBSztBQUNwQixRQUFJLFFBQVE7QUFDVixhQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELFVBQUUsZUFBZTtBQUFBLE1BQ25CLENBQUM7QUFBQSxJQUNIO0FBQUEsRUFDRixDQUFDOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
