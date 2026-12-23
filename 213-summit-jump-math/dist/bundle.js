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

  // ../tmp/pf-build-phaser-shim-ZVnLzt/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ZVnLzt/phaser-global-shim.cjs"(exports, module) {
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
      const w = this.scale.width;
      const h = this.scale.height;
      const bg = this.add.rectangle(w / 2, h / 2, w, h, 3116502);
      const barBg = this.add.rectangle(w / 2, h / 2, Math.min(340, w * 0.7), 22, 1789304).setStrokeStyle(3, 2826522);
      const barFill = this.add.rectangle(
        w / 2 - barBg.width / 2 + 4,
        h / 2,
        0,
        14,
        16766011
      ).setOrigin(0, 0.5);
      this.load.on("progress", (val) => {
        barFill.width = Math.max(0, (barBg.width - 8) * val);
      });
      this.load.image("alpine_sky", "assets/backgrounds/alpine_sky.png");
      this.load.image("mid_ridges", "assets/backgrounds/mid_ridges.png");
      this.load.image("cliff_ledge", "assets/backgrounds/cliff_ledge.png");
      this.load.spritesheet("flags_sheet", "assets/sprites/flags_sheet_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.image("portal", "assets/sprites/portal.png");
      this.load.image("climber_idle_static", "assets/climber_idle.png");
      this.load.image("goat_idle_static", "assets/goat_idle.png");
      this.load.pack("climber_idle_pack", "assets/climber_idle/pack.json");
      this.load.pack("climber_jump_pack", "assets/climber_jump/pack.json");
      this.load.pack("climber_celebrate_pack", "assets/climber_celebrate/pack.json");
      this.load.pack("goat_idle_pack", "assets/goat_idle/pack.json");
      this.load.audio("bgm_adventure", "assets/audio/bgm_adventure.mp3");
      this.load.audio("sfx_jump", "assets/audio/sfx_jump.wav");
      this.load.audio("sfx_jump_back", "assets/audio/sfx_jump_back.wav");
      this.load.audio("sfx_land", "assets/audio/sfx_land.wav");
      this.load.audio("sfx_flag", "assets/audio/sfx_flag.wav");
      this.load.audio("sfx_ice", "assets/audio/sfx_ice.wav");
      this.load.audio("sfx_wind", "assets/audio/sfx_wind.wav");
      this.load.audio("sfx_portal", "assets/audio/sfx_portal.wav");
      this.load.audio("sfx_bridge", "assets/audio/sfx_bridge.wav");
      this.load.audio("sfx_goat", "assets/audio/sfx_goat.wav");
      this.load.audio("sfx_summit", "assets/audio/sfx_summit.wav");
      this.load.audio("sfx_click", "assets/audio/sfx_click.wav");
      this.load.audio("sfx_wrong", "assets/audio/sfx_wrong.wav");
      this.load.once("complete", () => {
        bg.destroy();
        barBg.destroy();
        barFill.destroy();
      });
    }
    create() {
      const startNext = () => {
        this.scene.start("GameScene");
      };
      if (document.fonts && document.fonts.ready) {
        Promise.race([
          document.fonts.ready,
          new Promise((r) => setTimeout(r, 400))
        ]).then(startNext);
      } else {
        startNext();
      }
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var AudioManager = class {
    sound;
    bgm;
    muted = false;
    unlocked = false;
    constructor(scene, initialMuted) {
      this.sound = scene.sound;
      this.muted = initialMuted;
      this.sound.mute = initialMuted;
    }
    unlockAndStartBgm() {
      this.unlocked = true;
      const mgr = this.sound;
      if (mgr.context && mgr.context.state === "suspended") {
        void mgr.context.resume().catch(() => {
        });
      }
      if (!this.bgm && this.sound.game.cache.audio.exists("bgm_adventure")) {
        this.bgm = this.sound.add("bgm_adventure", {
          loop: true,
          volume: 0.28
        });
      }
      if (this.bgm && !this.bgm.isPlaying && !this.muted) {
        try {
          this.bgm.play();
        } catch {
        }
      }
    }
    playSfx(key, volume = 0.65) {
      if (this.muted || !this.unlocked) return;
      if (!this.sound.game.cache.audio.exists(key)) return;
      try {
        this.sound.play(key, { volume });
      } catch {
      }
    }
    setMuted(mute) {
      this.muted = mute;
      this.sound.mute = mute;
      if (!mute && this.unlocked && this.bgm && !this.bgm.isPlaying) {
        try {
          this.bgm.play();
        } catch {
        }
      }
    }
    isMuted() {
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

  // src/levels.ts
  var LEVELS = [
    {
      id: 0,
      name: "Peak 1: Pine Trail",
      gradeLabel: "Grade 1 \u2022 Making Tens",
      start: 14,
      target: 47,
      minLine: 0,
      maxLine: 60,
      par: 6,
      allowHundreds: false,
      anchors: [30],
      icePatches: [],
      windZones: [],
      portals: [],
      ropeBridges: [],
      goatStops: [
        {
          at: 20,
          question: "20 + 15 = ?",
          answer: 35,
          choices: [30, 35, 45]
        }
      ]
    },
    {
      id: 1,
      name: "Peak 2: Frosty Ridge",
      gradeLabel: "Grade 1/2 \u2022 Icy Ledges",
      start: 23,
      target: 68,
      minLine: 10,
      maxLine: 85,
      par: 6,
      allowHundreds: false,
      anchors: [50],
      icePatches: [
        { from: 36, to: 41, slideDelta: 2 }
      ],
      windZones: [],
      portals: [],
      ropeBridges: [],
      goatStops: [
        {
          at: 50,
          question: "50 + 18 = ?",
          answer: 68,
          choices: [58, 68, 78]
        }
      ]
    },
    {
      id: 2,
      name: "Peak 3: Breezy Bluff",
      gradeLabel: "Grade 2 \u2022 Wind & Bridges",
      start: 18,
      target: 94,
      minLine: 10,
      maxLine: 110,
      par: 9,
      allowHundreds: false,
      anchors: [50],
      icePatches: [],
      windZones: [
        { from: 40, to: 65, magnitudes: [2, -2] }
      ],
      portals: [],
      ropeBridges: [
        { from: 72, to: 76, slideBack: -10 }
      ],
      goatStops: [
        {
          at: 50,
          question: "94 - 10 = ?",
          answer: 84,
          choices: [74, 84, 93]
        }
      ]
    },
    {
      id: 3,
      name: "Peak 4: Canyon Descent",
      gradeLabel: "Grade 2 \u2022 Subtraction Trail",
      start: 86,
      target: 29,
      minLine: 10,
      maxLine: 100,
      par: 7,
      allowHundreds: false,
      anchors: [50],
      icePatches: [
        { from: 61, to: 65, slideDelta: -2 }
      ],
      windZones: [],
      portals: [
        { at: 70, delta: -20, label: "-20" }
      ],
      ropeBridges: [],
      goatStops: [
        {
          at: 50,
          question: "50 - 21 = ?",
          answer: 29,
          choices: [21, 29, 31]
        }
      ]
    },
    {
      id: 4,
      name: "Peak 5: Skyward Spire",
      gradeLabel: "Grade 2 \u2022 Jump by 100s",
      start: 35,
      target: 268,
      minLine: 0,
      maxLine: 300,
      par: 8,
      allowHundreds: true,
      anchors: [140, 240],
      icePatches: [
        { from: 105, to: 112, slideDelta: 3 }
      ],
      windZones: [
        { from: 170, to: 220, magnitudes: [2, -1] }
      ],
      portals: [
        { at: 140, delta: 20, label: "+20" }
      ],
      ropeBridges: [],
      goatStops: [
        {
          at: 240,
          question: "240 + 28 = ?",
          answer: 268,
          choices: [258, 268, 278]
        }
      ]
    },
    {
      id: 5,
      name: "Peak 6: Summit of Champions",
      gradeLabel: "Grade 2 \u2022 Master Climb",
      start: 125,
      target: 384,
      minLine: 100,
      maxLine: 450,
      par: 8,
      allowHundreds: true,
      anchors: [225, 325],
      icePatches: [
        { from: 358, to: 365, slideDelta: 2 }
      ],
      windZones: [
        { from: 275, to: 320, magnitudes: [3, -2] }
      ],
      portals: [
        { at: 225, delta: 50, label: "+50" }
      ],
      ropeBridges: [
        { from: 340, to: 348, slideBack: -15 }
      ],
      goatStops: [
        {
          at: 325,
          question: "425 - 41 = ?",
          answer: 384,
          choices: [374, 384, 394]
        }
      ]
    }
  ];

  // src/platform.ts
  var SAVE_KEY = "summit_jump_math_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    unlockedPeak: 0,
    bestStars: {},
    bestMoves: {},
    muted: false,
    totalSummits: 0
  };
  var memFallback = /* @__PURE__ */ new Map();
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const obj = raw;
    const bestStars = {};
    if (obj.bestStars && typeof obj.bestStars === "object") {
      for (const [k, v] of Object.entries(obj.bestStars)) {
        const id = Number(k);
        const val = Number(v);
        if (Number.isFinite(id) && Number.isFinite(val)) {
          bestStars[id] = Math.max(0, Math.min(3, Math.round(val)));
        }
      }
    }
    const bestMoves = {};
    if (obj.bestMoves && typeof obj.bestMoves === "object") {
      for (const [k, v] of Object.entries(obj.bestMoves)) {
        const id = Number(k);
        const val = Number(v);
        if (Number.isFinite(id) && Number.isFinite(val) && val > 0) {
          bestMoves[id] = Math.round(val);
        }
      }
    }
    return {
      schemaVersion: 1,
      unlockedPeak: Number.isFinite(obj.unlockedPeak) ? Math.max(0, Math.min(5, Math.floor(obj.unlockedPeak))) : 0,
      bestStars,
      bestMoves,
      muted: Boolean(obj.muted),
      totalSummits: Number.isFinite(obj.totalSummits) ? Math.max(0, Math.floor(obj.totalSummits)) : 0
    };
  }
  async function loadSave() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const raw = await Promise.race([
          storage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        return sanitizeSave(raw);
      } catch {
        return structuredClone(DEFAULT_SAVE);
      }
    }
    try {
      const rawStr = window.localStorage?.getItem(SAVE_KEY);
      if (rawStr) return sanitizeSave(JSON.parse(rawStr));
    } catch {
      const mem = memFallback.get(SAVE_KEY);
      if (mem) return sanitizeSave(mem);
    }
    return structuredClone(DEFAULT_SAVE);
  }
  function persistSave(data) {
    const clean = sanitizeSave(data);
    const storage = window.pillowfort?.storage;
    if (storage) {
      void storage.set(SAVE_KEY, clean).catch(() => {
      });
      return;
    }
    memFallback.set(SAVE_KEY, clean);
    try {
      window.localStorage?.setItem(SAVE_KEY, JSON.stringify(clean));
    } catch {
    }
  }
  function registerAutoSave(getState) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(
        () => ({
          [SAVE_KEY]: sanitizeSave(getState())
        }),
        { intervalMs: 12e3 }
      );
    }
    return () => {
    };
  }

  // src/ui/HudController.ts
  var HudController = class {
    cb;
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start");
    titlePeakPills = document.getElementById("title-peak-pills");
    hudTop = document.getElementById("hud-top");
    jumpDock = document.getElementById("jump-dock");
    btnPeakSelect = document.getElementById("btn-peak-select");
    hudCurrent = document.getElementById("hud-current");
    hudTarget = document.getElementById("hud-target");
    hudMoves = document.getElementById("hud-moves");
    btnUndo = document.getElementById("btn-undo");
    btnAnchor = document.getElementById("btn-anchor");
    btnMute = document.getElementById("btn-mute");
    miniMin = document.getElementById("mini-min");
    miniMax = document.getElementById("mini-max");
    miniFill = document.getElementById("mini-fill");
    miniMarkers = document.getElementById("mini-markers");
    miniTarget = document.getElementById("mini-target");
    miniPlayer = document.getElementById("mini-player");
    windBanner = document.getElementById("wind-banner");
    eventToast = document.getElementById("event-toast");
    btnNeg100 = document.getElementById("btn-neg-100");
    btnPos100 = document.getElementById("btn-pos-100");
    btnBenchTen = document.getElementById("btn-bench-ten");
    tenLabel = document.getElementById("ten-label");
    tenSub = document.getElementById("ten-sub");
    jumpButtons = [];
    quizModal = document.getElementById("quiz-modal");
    quizQuestion = document.getElementById("quiz-question");
    quizChoices = document.getElementById("quiz-choices");
    victoryModal = document.getElementById("victory-modal");
    victoryTitle = document.getElementById("victory-title");
    victoryStars = document.getElementById("victory-stars");
    victoryStats = document.getElementById("victory-stats");
    victoryDecomp = document.getElementById("victory-decomp");
    btnReplay = document.getElementById("btn-replay");
    btnNextPeak = document.getElementById("btn-next-peak");
    selectedTitlePeak = 0;
    currentBenchDelta = 0;
    toastTimer;
    screen = "title";
    keyListener;
    constructor(callbacks) {
      this.cb = callbacks;
      this.jumpButtons = Array.from(document.querySelectorAll("#jump-dock .jump-btn"));
      this.btnStart.addEventListener("click", () => {
        if (this.btnStart.disabled) return;
        this.cb.onStartPeak(this.selectedTitlePeak);
      });
      this.btnPeakSelect.addEventListener("click", () => this.cb.onOpenTitle());
      this.btnUndo.addEventListener("click", () => this.cb.onUndo());
      this.btnAnchor.addEventListener("click", () => this.cb.onResetAnchor());
      this.btnMute.addEventListener("click", () => this.cb.onToggleMute());
      this.btnReplay.addEventListener("click", () => this.cb.onReplay());
      this.btnNextPeak.addEventListener("click", () => this.cb.onNextPeak());
      for (const btn of this.jumpButtons) {
        const deltaAttr = btn.getAttribute("data-delta");
        if (deltaAttr !== null) {
          const delta = Number(deltaAttr);
          btn.addEventListener("click", () => this.cb.onJump(delta, false));
        }
      }
      this.btnBenchTen.addEventListener("click", () => {
        if (this.currentBenchDelta !== 0) {
          this.cb.onJump(this.currentBenchDelta, true);
        }
      });
      this.keyListener = (e) => this.handleKeyDown(e);
      window.addEventListener("keydown", this.keyListener);
    }
    setReady(save, activePeak) {
      this.selectedTitlePeak = activePeak;
      this.btnStart.disabled = false;
      this.btnStart.textContent = "START CLIMB";
      this.renderPeakPills(save);
      this.setMuted(save.muted);
    }
    renderPeakPills(save) {
      this.titlePeakPills.innerHTML = "";
      LEVELS.forEach((lvl, idx) => {
        const pill = document.createElement("button");
        pill.className = "peak-pill" + (idx === this.selectedTitlePeak ? " active" : "");
        const stars = save.bestStars[lvl.id] ?? 0;
        const starStr = stars > 0 ? "\u2605".repeat(stars) + "\u2606".repeat(3 - stars) : "";
        pill.innerHTML = `<span>Peak ${idx + 1}</span>${starStr ? `<span class="stars">${starStr}</span>` : ""}`;
        pill.addEventListener("click", () => {
          this.selectedTitlePeak = idx;
          this.renderPeakPills(save);
        });
        this.titlePeakPills.appendChild(pill);
      });
    }
    setScreen(screen, save) {
      this.screen = screen;
      this.titleOverlay.classList.toggle("hidden", screen !== "title");
      this.hudTop.classList.toggle("hidden", screen === "title");
      this.jumpDock.classList.toggle("hidden", screen !== "playing");
      this.quizModal.classList.toggle("hidden", screen !== "quiz");
      this.victoryModal.classList.toggle("hidden", screen !== "victory");
      if (screen === "title" && save) {
        this.renderPeakPills(save);
      }
    }
    configureLevel(level) {
      this.btnPeakSelect.textContent = level.name;
      this.hudTarget.textContent = String(level.target);
      this.btnNeg100.classList.toggle("hidden", !level.allowHundreds);
      this.btnPos100.classList.toggle("hidden", !level.allowHundreds);
      this.miniMin.textContent = String(level.minLine);
      this.miniMax.textContent = String(level.maxLine);
      const span = Math.max(1, level.maxLine - level.minLine);
      const targetPct = Math.max(0, Math.min(100, (level.target - level.minLine) / span * 100));
      this.miniTarget.style.left = `${targetPct}%`;
      this.miniMarkers.innerHTML = "";
      for (const a of level.anchors) {
        const pct = Math.max(0, Math.min(100, (a - level.minLine) / span * 100));
        const dot = document.createElement("div");
        dot.className = "mini-marker anchor";
        dot.style.left = `${pct}%`;
        dot.title = `Anchor at ${a}`;
        this.miniMarkers.appendChild(dot);
      }
    }
    updateHud(level, elevation, moves, isJumping, windMagnitude) {
      this.hudCurrent.textContent = String(elevation);
      this.hudMoves.textContent = `${moves} / ${level.par}`;
      const span = Math.max(1, level.maxLine - level.minLine);
      const curPct = Math.max(0, Math.min(100, (elevation - level.minLine) / span * 100));
      const startPct = Math.max(0, Math.min(100, (level.start - level.minLine) / span * 100));
      this.miniPlayer.style.left = `${curPct}%`;
      this.miniFill.style.left = `${Math.min(startPct, curPct)}%`;
      this.miniFill.style.width = `${Math.abs(curPct - startPct)}%`;
      const towardRight = level.target >= elevation;
      let benchTarget;
      if (towardRight) {
        benchTarget = elevation % 10 === 0 ? elevation + 10 : Math.ceil(elevation / 10) * 10;
      } else {
        benchTarget = elevation % 10 === 0 ? elevation - 10 : Math.floor(elevation / 10) * 10;
      }
      const delta = benchTarget - elevation;
      this.currentBenchDelta = delta;
      this.tenLabel.textContent = towardRight ? "Next 10" : "Prev 10";
      this.tenSub.textContent = `${delta > 0 ? "+" : ""}${delta} \u2192 ${benchTarget}`;
      for (const btn of this.jumpButtons) {
        btn.disabled = isJumping;
      }
      this.btnUndo.disabled = isJumping;
      this.btnAnchor.disabled = isJumping;
      if (windMagnitude !== null && windMagnitude !== 0) {
        const sign = windMagnitude > 0 ? "+" : "";
        this.windBanner.textContent = `WIND GUST: ${sign}${windMagnitude} on next jump!`;
        this.windBanner.classList.remove("hidden");
      } else {
        this.windBanner.classList.add("hidden");
      }
    }
    showToast(message, durationMs = 2e3) {
      this.eventToast.textContent = message;
      this.eventToast.classList.remove("hidden");
      if (this.toastTimer !== void 0) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.eventToast.classList.add("hidden");
      }, durationMs);
    }
    setMuted(muted) {
      this.btnMute.textContent = muted ? "MUTE" : "SFX ON";
    }
    showQuiz(stop) {
      this.quizQuestion.textContent = stop.question;
      this.quizChoices.innerHTML = "";
      for (const choice of stop.choices) {
        const btn = document.createElement("button");
        btn.className = "quiz-choice-btn";
        btn.textContent = String(choice);
        btn.addEventListener("click", () => {
          this.cb.onQuizAnswer(choice === stop.answer);
        });
        this.quizChoices.appendChild(btn);
      }
      this.setScreen("quiz");
    }
    showVictory(level, moves, stars, arcs, hasNextPeak) {
      this.victoryTitle.textContent = `${level.name} Cleared!`;
      this.victoryStars.textContent = "\u2605".repeat(stars) + "\u2606".repeat(3 - stars);
      this.victoryStats.textContent = `Landed on ${level.target} in ${moves} moves (Par ${level.par})`;
      const parts = [String(level.start)];
      for (const a of arcs) {
        if (a.delta >= 0) {
          parts.push(`+ ${a.delta}`);
        } else {
          parts.push(`- ${Math.abs(a.delta)}`);
        }
      }
      parts.push(`= ${level.target}`);
      this.victoryDecomp.textContent = parts.join(" ");
      this.btnNextPeak.textContent = hasNextPeak ? "Next Peak \u2192" : "Play Again \u21BA";
      this.setScreen("victory");
    }
    handleKeyDown(e) {
      if (this.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        if (!this.btnStart.disabled) {
          this.cb.onStartPeak(this.selectedTitlePeak);
        }
        return;
      }
      if (this.screen !== "playing") return;
      const neg = e.shiftKey;
      if (e.key === "1" || e.key === "!") {
        this.cb.onJump(neg ? -1 : 1, false);
      } else if (e.key === "2" || e.key === "@") {
        this.cb.onJump(neg ? -5 : 5, false);
      } else if (e.key === "3" || e.key === "#") {
        this.cb.onJump(neg ? -10 : 10, false);
      } else if ((e.key === "4" || e.key === "$") && !this.btnPos100.classList.contains("hidden")) {
        this.cb.onJump(neg ? -100 : 100, false);
      } else if (e.key === "ArrowRight") {
        e.preventDefault();
        this.cb.onJump(10, false);
      } else if (e.key === "ArrowLeft") {
        e.preventDefault();
        this.cb.onJump(-10, false);
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        this.cb.onJump(1, false);
      } else if (e.key === "ArrowDown") {
        e.preventDefault();
        this.cb.onJump(-1, false);
      } else if (e.key === " " || e.key === "Tab") {
        e.preventDefault();
        if (this.currentBenchDelta !== 0) {
          this.cb.onJump(this.currentBenchDelta, true);
        }
      } else if (e.key === "z" || e.key === "Z" || e.key === "Backspace") {
        e.preventDefault();
        this.cb.onUndo();
      } else if (e.key === "r" || e.key === "R") {
        e.preventDefault();
        this.cb.onResetAnchor();
      }
    }
    destroy() {
      window.removeEventListener("keydown", this.keyListener);
      if (this.toastTimer !== void 0) {
        window.clearTimeout(this.toastTimer);
      }
    }
  };

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser2.default.Scene {
    audio;
    hud;
    save = structuredClone(DEFAULT_SAVE);
    unsubscribeAutoSave = () => {
    };
    screen = "title";
    levelIndex = 0;
    level = LEVELS[0];
    elevation = 14;
    anchorElevation = 14;
    moves = 0;
    score = 0;
    capturedAnchors = /* @__PURE__ */ new Set();
    completedGoats = /* @__PURE__ */ new Set();
    windCounters = /* @__PURE__ */ new Map();
    arcs = [];
    activeJump = null;
    pendingGoat = null;
    // Layout metrics
    groundY = 440;
    pxPerUnit = 38;
    worldOriginX = 200;
    // Parallax layers (screen-fixed TileSprites)
    skyTile;
    ridgesTile;
    cliffTile;
    // World layers
    worldContainer;
    lineGraphics;
    arcGraphics;
    ropeGraphics;
    arcLabelsContainer;
    worldLabelsContainer;
    props = {
      anchors: /* @__PURE__ */ new Map(),
      portals: [],
      goats: /* @__PURE__ */ new Map(),
      windParticles: []
    };
    climber;
    climberTag;
    climberTagText;
    cameraTargetX = 0;
    cameraX = 0;
    windAnimTime = 0;
    lastGamepadButtons = [];
    resizeHandler;
    constructor() {
      super({ key: "GameScene" });
    }
    init() {
      this.screen = "title";
      this.activeJump = null;
      this.pendingGoat = null;
      this.arcs = [];
      this.capturedAnchors.clear();
      this.completedGoats.clear();
      this.windCounters.clear();
      this.lastGamepadButtons = [];
    }
    create() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.audio = new AudioManager(this, this.save.muted);
      const unlockOnce = () => {
        this.audio.unlockAndStartBgm();
      };
      this.input.once("pointerdown", unlockOnce);
      window.addEventListener("pointerdown", unlockOnce, { once: true });
      window.addEventListener("keydown", unlockOnce, { once: true });
      this.skyTile = this.add.tileSprite(0, 0, w, h, "alpine_sky").setOrigin(0, 0).setScrollFactor(0).setDepth(0);
      this.ridgesTile = this.add.tileSprite(0, 0, w, h, "mid_ridges").setOrigin(0, 0).setScrollFactor(0).setDepth(1);
      this.cliffTile = this.add.tileSprite(0, 0, w, h, "cliff_ledge").setOrigin(0, 0).setScrollFactor(0).setDepth(2);
      this.worldContainer = this.add.container(0, 0).setDepth(5);
      this.lineGraphics = this.add.graphics();
      this.arcGraphics = this.add.graphics();
      this.ropeGraphics = this.add.graphics();
      this.worldLabelsContainer = this.add.container(0, 0);
      this.arcLabelsContainer = this.add.container(0, 0);
      this.worldContainer.add([
        this.lineGraphics,
        this.worldLabelsContainer,
        this.arcGraphics,
        this.arcLabelsContainer,
        this.ropeGraphics
      ]);
      const hasClimberIdle = this.anims.exists("climber_idle");
      this.climber = this.add.sprite(
        0,
        0,
        hasClimberIdle ? "climber_idle__f000" : "climber_idle_static"
      );
      this.worldContainer.add(this.climber);
      this.playClimberAnim("climber_idle");
      const tagBg = this.add.graphics();
      tagBg.fillStyle(2826522, 0.9);
      tagBg.fillRoundedRect(-26, -15, 52, 26, 10);
      tagBg.lineStyle(2, 16766011, 1);
      tagBg.strokeRoundedRect(-26, -15, 52, 26, 10);
      this.climberTagText = this.add.text(0, -2, "14", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#ffffff"
      }).setOrigin(0.5);
      this.climberTag = this.add.container(0, 0, [tagBg, this.climberTagText]);
      this.worldContainer.add(this.climberTag);
      this.hud = new HudController({
        onStartPeak: (idx) => {
          this.audio.unlockAndStartBgm();
          this.audio.playSfx("sfx_click", 0.55);
          this.startLevel(idx, true);
        },
        onJump: (delta, isBenchTen) => {
          this.audio.unlockAndStartBgm();
          this.performJump(delta, isBenchTen ? "ten" : "jump");
        },
        onUndo: () => {
          this.audio.unlockAndStartBgm();
          this.undoLastJump();
        },
        onResetAnchor: () => {
          this.audio.unlockAndStartBgm();
          this.resetToAnchor();
        },
        onToggleMute: () => {
          this.audio.unlockAndStartBgm();
          const nextMuted = !this.audio.isMuted();
          this.audio.setMuted(nextMuted);
          this.save.muted = nextMuted;
          this.hud.setMuted(nextMuted);
          persistSave(this.save);
        },
        onOpenTitle: () => {
          this.audio.playSfx("sfx_click", 0.5);
          this.screen = "title";
          this.hud.setScreen("title", this.save);
        },
        onQuizAnswer: (correct) => this.resolveGoatQuiz(correct),
        onReplay: () => {
          this.audio.playSfx("sfx_click", 0.55);
          this.startLevel(this.levelIndex, true);
        },
        onNextPeak: () => {
          this.audio.playSfx("sfx_click", 0.55);
          const nextIdx = this.levelIndex + 1 < LEVELS.length ? this.levelIndex + 1 : 0;
          this.startLevel(nextIdx, true);
        }
      });
      this.applyLayout(w, h);
      this.loadLevelWorld(0);
      this.hud.setReady(this.save, 0);
      this.hud.setScreen("title", this.save);
      loadSave().then((loaded) => {
        this.save = loaded;
        this.audio.setMuted(this.save.muted);
        this.hud.setMuted(this.save.muted);
        this.hud.renderPeakPills(this.save);
        this.recomputeScore();
      });
      this.unsubscribeAutoSave = registerAutoSave(() => this.save);
      this.resizeHandler = (gameSize) => {
        this.applyLayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        this.unsubscribeAutoSave();
        this.hud.destroy();
        this.audio.destroy();
      });
      this.exposeGameHandle();
    }
    applyLayout(w, h) {
      this.groundY = Math.round(h * 0.62);
      const skyScale = Math.max(w / 2048, h / 1024);
      this.skyTile.setPosition(0, 0).setSize(w, h).setTileScale(skyScale, skyScale);
      const ridgeScale = Math.max(0.45, h * 0.62 / 1024);
      const ridgeH = Math.round(1024 * ridgeScale);
      this.ridgesTile.setPosition(0, Math.round(this.groundY - ridgeH * 0.72)).setSize(w, ridgeH).setTileScale(ridgeScale, ridgeScale);
      const cliffScale = Math.max(0.45, (h - this.groundY + 120) / (1024 * 0.75));
      const cliffH = Math.round(1024 * cliffScale);
      const rimOffsetPx = Math.round(1024 * 0.25 * cliffScale);
      this.cliffTile.setPosition(0, this.groundY - rimOffsetPx).setSize(w, cliffH).setTileScale(cliffScale, cliffScale);
      if (this.level) {
        this.redrawNumberLine();
        this.repositionWorldProps();
        this.redrawArcs();
        this.syncClimberPosition();
      }
    }
    unitToX(u) {
      return this.worldOriginX + (u - this.level.minLine) * this.pxPerUnit;
    }
    getAnimOrigin(animKey) {
      const data = this.cache.json.get(`${animKey}__anims`);
      if (data?.origin && data.origin.length === 2) {
        return data.origin;
      }
      return [0.5, 1];
    }
    playClimberAnim(animKey) {
      if (this.anims.exists(animKey)) {
        const [ox, oy] = this.getAnimOrigin(animKey);
        this.climber.setOrigin(ox, oy);
        this.climber.setScale(1);
        if (this.climber.anims.currentAnim?.key !== animKey || animKey !== "climber_idle") {
          this.climber.play(animKey);
        }
      } else {
        this.climber.setTexture("climber_idle_static");
        this.climber.setOrigin(0.5, 1);
        this.climber.setScale(1);
      }
    }
    startLevel(idx, enterPlay) {
      this.loadLevelWorld(idx);
      if (enterPlay) {
        this.screen = "playing";
        this.hud.setScreen("playing");
        this.updateHud();
      }
    }
    loadLevelWorld(idx) {
      this.levelIndex = Math.max(0, Math.min(LEVELS.length - 1, idx));
      this.level = LEVELS[this.levelIndex];
      this.pxPerUnit = this.level.allowHundreds ? 15 : 36;
      this.worldOriginX = 240;
      this.elevation = this.level.start;
      this.anchorElevation = this.level.start;
      this.moves = 0;
      this.arcs = [];
      this.activeJump = null;
      this.pendingGoat = null;
      this.capturedAnchors.clear();
      this.completedGoats.clear();
      this.windCounters.clear();
      for (const s of this.props.anchors.values()) s.destroy();
      for (const p of this.props.portals) p.sprite.destroy();
      for (const g of this.props.goats.values()) g.destroy();
      this.props.summitFlag?.destroy();
      this.props.anchors.clear();
      this.props.portals = [];
      this.props.goats.clear();
      this.props.summitFlag = void 0;
      for (const a of this.level.anchors) {
        const flag = this.add.sprite(0, 0, "flags_sheet", 0).setOrigin(0.48, 0.92).setScale(0.46);
        this.worldContainer.add(flag);
        this.props.anchors.set(a, flag);
      }
      for (const p of this.level.portals) {
        const sp = this.add.image(0, 0, "portal").setOrigin(0.5, 0.94).setScale(0.44);
        this.worldContainer.add(sp);
        this.props.portals.push({ at: p.at, sprite: sp });
      }
      const hasGoatAnim = this.anims.exists("goat_idle");
      for (const g of this.level.goatStops) {
        const sp = this.add.sprite(
          0,
          0,
          hasGoatAnim ? "goat_idle__f000" : "goat_idle_static"
        );
        if (hasGoatAnim) {
          const [ox, oy] = this.getAnimOrigin("goat_idle");
          sp.setOrigin(ox, oy).setScale(1).play("goat_idle");
        } else {
          sp.setOrigin(0.5, 1).setScale(1);
        }
        this.worldContainer.add(sp);
        this.props.goats.set(g.at, sp);
      }
      this.props.summitFlag = this.add.sprite(0, 0, "flags_sheet", 2).setOrigin(0.45, 0.92).setScale(0.58);
      this.worldContainer.add(this.props.summitFlag);
      this.worldContainer.bringToTop(this.arcGraphics);
      this.worldContainer.bringToTop(this.arcLabelsContainer);
      this.worldContainer.bringToTop(this.ropeGraphics);
      this.worldContainer.bringToTop(this.climber);
      this.worldContainer.bringToTop(this.climberTag);
      this.climber.setFlipX(this.level.target < this.level.start);
      this.playClimberAnim("climber_idle");
      this.redrawNumberLine();
      this.repositionWorldProps();
      this.redrawArcs();
      this.syncClimberPosition();
      this.cameraX = this.computeDesiredCameraX();
      this.cameraTargetX = this.cameraX;
      this.applyCameraX();
      this.hud.configureLevel(this.level);
      this.updateHud();
    }
    repositionWorldProps() {
      for (const [at, flag] of this.props.anchors.entries()) {
        flag.setPosition(this.unitToX(at), this.groundY + 2);
        flag.setFrame(this.capturedAnchors.has(at) ? 1 : 0);
      }
      for (const p of this.props.portals) {
        p.sprite.setPosition(this.unitToX(p.at), this.groundY + 4);
      }
      for (const [at, goat] of this.props.goats.entries()) {
        goat.setPosition(this.unitToX(at) + 34, this.groundY + 2);
      }
      if (this.props.summitFlag) {
        this.props.summitFlag.setPosition(this.unitToX(this.level.target), this.groundY + 2);
      }
    }
    redrawNumberLine() {
      const g = this.lineGraphics;
      g.clear();
      this.worldLabelsContainer.removeAll(true);
      const minX = this.unitToX(this.level.minLine);
      const maxX = this.unitToX(this.level.maxLine);
      const y = this.groundY;
      for (const wz of this.level.windZones) {
        const x1 = this.unitToX(wz.from);
        const x2 = this.unitToX(wz.to);
        g.fillStyle(5227511, 0.16);
        g.fillRoundedRect(x1, y - 210, x2 - x1, 210, 14);
        g.lineStyle(2.5, 2733814, 0.65);
        g.strokeRoundedRect(x1, y - 210, x2 - x1, 210, 14);
        const badge = this.createWorldBadge(
          (x1 + x2) / 2,
          y - 190,
          "WIND ZONE",
          1931960,
          "#ffffff"
        );
        this.worldLabelsContainer.add(badge);
      }
      g.fillStyle(2826522, 0.9);
      g.fillRoundedRect(minX - 20, y - 3, maxX - minX + 40, 8, 4);
      g.fillStyle(16774358, 1);
      g.fillRoundedRect(minX - 18, y - 1, maxX - minX + 36, 4, 2);
      for (const ice of this.level.icePatches) {
        const x1 = this.unitToX(ice.from);
        const x2 = this.unitToX(ice.to);
        g.fillStyle(10217471, 0.95);
        g.fillRoundedRect(x1, y - 7, x2 - x1, 14, 6);
        g.lineStyle(2.5, 2001125, 1);
        g.strokeRoundedRect(x1, y - 7, x2 - x1, 14, 6);
        const sign = ice.slideDelta > 0 ? "+" : "";
        const badge = this.createWorldBadge(
          (x1 + x2) / 2,
          y + 52,
          `ICE ${sign}${ice.slideDelta}`,
          2733814,
          "#0c2c47"
        );
        this.worldLabelsContainer.add(badge);
      }
      for (const br of this.level.ropeBridges) {
        const x1 = this.unitToX(br.from);
        const x2 = this.unitToX(br.to);
        g.fillStyle(9262372, 1);
        g.fillRoundedRect(x1, y - 6, x2 - x1, 13, 4);
        g.lineStyle(2.5, 4073251, 1);
        g.strokeRoundedRect(x1, y - 6, x2 - x1, 13, 4);
        for (let px = x1 + 10; px < x2 - 6; px += 14) {
          g.lineStyle(2, 5125166, 0.9);
          g.lineBetween(px, y - 5, px, y + 6);
        }
        const badge = this.createWorldBadge(
          (x1 + x2) / 2,
          y + 52,
          `BRIDGE ${br.slideBack}`,
          11752478,
          "#fff8eb"
        );
        this.worldLabelsContainer.add(badge);
      }
      const majorStep = this.level.allowHundreds ? 20 : 10;
      const medStep = this.level.allowHundreds ? 10 : 5;
      const minorStep = this.level.allowHundreds ? 5 : 1;
      for (let u = this.level.minLine; u <= this.level.maxLine; u += minorStep) {
        const x = this.unitToX(u);
        const isMajor = u % majorStep === 0 || u === this.level.target || u === this.level.start;
        const isMed = u % medStep === 0;
        if (isMajor) {
          g.lineStyle(3.5, 2826522, 1);
          g.lineBetween(x, y - 10, x, y + 14);
          const isTarget = u === this.level.target;
          const txt = this.add.text(x, y + 26, String(u), {
            fontFamily: "LilitaOne, sans-serif",
            fontSize: isTarget ? "22px" : "17px",
            color: isTarget ? "#ffd43b" : "#fff8eb",
            stroke: "#2b211a",
            strokeThickness: 4
          }).setOrigin(0.5);
          this.worldLabelsContainer.add(txt);
        } else if (isMed) {
          g.lineStyle(2.5, 2826522, 0.85);
          g.lineBetween(x, y - 6, x, y + 10);
        } else {
          g.lineStyle(1.5, 2826522, 0.55);
          g.lineBetween(x, y - 3, x, y + 6);
        }
      }
      for (const p of this.level.portals) {
        const badge = this.createWorldBadge(
          this.unitToX(p.at),
          y - 126,
          `WARP ${p.label}`,
          7093959,
          "#ffffff"
        );
        this.worldLabelsContainer.add(badge);
      }
      for (const a of this.level.anchors) {
        const badge = this.createWorldBadge(
          this.unitToX(a),
          y - 122,
          `ANCHOR ${a}`,
          1935958,
          "#ffffff"
        );
        this.worldLabelsContainer.add(badge);
      }
      for (const goat of this.level.goatStops) {
        if (!this.completedGoats.has(goat.at)) {
          const badge = this.createWorldBadge(
            this.unitToX(goat.at) + 34,
            y - 106,
            `QUIZ (${goat.at})`,
            16098851,
            "#2b211a"
          );
          this.worldLabelsContainer.add(badge);
        }
      }
      const summitBadge = this.createWorldBadge(
        this.unitToX(this.level.target),
        y - 154,
        `\u2605 SUMMIT ${this.level.target}`,
        15686467,
        "#ffffff"
      );
      this.worldLabelsContainer.add(summitBadge);
    }
    createWorldBadge(x, y, text, bgColor, textColor) {
      const label = this.add.text(0, 0, text, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "14px",
        color: textColor
      }).setOrigin(0.5);
      const padX = 10;
      const w = label.width + padX * 2;
      const h = 24;
      const bg = this.add.graphics();
      bg.fillStyle(bgColor, 0.96);
      bg.fillRoundedRect(-w / 2, -h / 2, w, h, 9);
      bg.lineStyle(2.5, 2826522, 1);
      bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 9);
      return this.add.container(x, y, [bg, label]);
    }
    getArcColor(delta, kind) {
      if (kind === "ice") return 2733814;
      if (kind === "portal") return 9323693;
      if (kind === "bridge") return 13849600;
      if (kind === "ten") return 1752220;
      if (delta < 0) return 8147657;
      if (Math.abs(delta) >= 100) return 15686467;
      if (Math.abs(delta) >= 10) return 16098851;
      if (Math.abs(delta) >= 5) return 2533740;
      return 2921173;
    }
    getCurrentWindMagnitude() {
      for (let i = 0; i < this.level.windZones.length; i++) {
        const wz = this.level.windZones[i];
        if (this.elevation >= wz.from && this.elevation <= wz.to) {
          const count = this.windCounters.get(i) ?? 0;
          return wz.magnitudes[count % wz.magnitudes.length];
        }
      }
      return null;
    }
    consumeCurrentWindMagnitude() {
      for (let i = 0; i < this.level.windZones.length; i++) {
        const wz = this.level.windZones[i];
        if (this.elevation >= wz.from && this.elevation <= wz.to) {
          const count = this.windCounters.get(i) ?? 0;
          this.windCounters.set(i, count + 1);
          return wz.magnitudes[count % wz.magnitudes.length];
        }
      }
      return 0;
    }
    performJump(rawDelta, kind = "jump") {
      if (this.screen !== "playing" || this.activeJump) return;
      if (rawDelta === 0) return;
      const windBoost = kind === "jump" || kind === "ten" ? this.consumeCurrentWindMagnitude() : 0;
      const totalDelta = rawDelta + windBoost;
      let nextElev = this.elevation + totalDelta;
      if (nextElev < this.level.minLine) {
        nextElev = this.level.minLine;
      } else if (nextElev > this.level.maxLine) {
        nextElev = this.level.maxLine;
      }
      const actualDelta = nextElev - this.elevation;
      if (actualDelta === 0) {
        this.audio.playSfx("sfx_wrong", 0.45);
        this.hud.showToast("Cliff edge! Try jumping the other way.");
        return;
      }
      if (kind === "jump" || kind === "ten") {
        this.moves += 1;
      }
      const fromX = this.unitToX(this.elevation);
      const toX = this.unitToX(nextElev);
      const distPx = Math.abs(toX - fromX);
      const peakHeight = Math.min(200, Math.max(58, distPx * 0.34));
      const duration = Math.min(0.62, Math.max(0.32, 0.32 + distPx / 1400));
      const sign = actualDelta > 0 ? "+" : "";
      let label = `${sign}${actualDelta}`;
      if (windBoost !== 0) {
        const rSign = rawDelta > 0 ? "+" : "";
        const wSign = windBoost > 0 ? "+" : "";
        label = `${rSign}${rawDelta} (${wSign}${windBoost} \u{1F4A8})`;
      }
      const color = this.getArcColor(actualDelta, kind);
      this.activeJump = {
        from: this.elevation,
        to: nextElev,
        fromX,
        toX,
        peakHeight,
        duration,
        elapsed: 0,
        color,
        label,
        kind,
        windApplied: windBoost
      };
      this.climber.setFlipX(actualDelta < 0);
      this.playClimberAnim("climber_jump");
      this.spawnChalkPuff(fromX, this.groundY - 4);
      if (kind === "ice") {
        this.audio.playSfx("sfx_ice", 0.65);
      } else if (kind === "portal") {
        this.audio.playSfx("sfx_portal", 0.7);
      } else if (kind === "bridge") {
        this.audio.playSfx("sfx_bridge", 0.65);
      } else {
        this.audio.playSfx(actualDelta > 0 ? "sfx_jump" : "sfx_jump_back", 0.65);
        if (windBoost !== 0) {
          this.audio.playSfx("sfx_wind", 0.55);
        }
      }
      this.updateHud();
    }
    finishActiveJump() {
      const j = this.activeJump;
      if (!j) return;
      this.activeJump = null;
      const prevElev = this.elevation;
      this.elevation = j.to;
      this.arcs.push({
        from: j.from,
        to: j.to,
        delta: j.to - j.from,
        kind: j.kind,
        label: j.label,
        color: j.color
      });
      this.ropeGraphics.clear();
      this.redrawArcs();
      this.syncClimberPosition();
      this.spawnChalkPuff(this.unitToX(this.elevation), this.groundY - 4);
      this.audio.playSfx("sfx_land", 0.55);
      for (const a of this.level.anchors) {
        if (this.capturedAnchors.has(a)) continue;
        const crossed = prevElev <= a && this.elevation >= a || prevElev >= a && this.elevation <= a;
        if (crossed) {
          this.capturedAnchors.add(a);
          this.anchorElevation = a;
          const flag = this.props.anchors.get(a);
          if (flag) flag.setFrame(1);
          this.audio.playSfx("sfx_flag", 0.7);
          this.hud.showToast(`\u2693 Anchor Saved at ${a}!`);
        }
      }
      if (this.elevation === this.level.target) {
        this.handleVictory();
        return;
      }
      for (const stop of this.level.goatStops) {
        if (!this.completedGoats.has(stop.at) && this.elevation === stop.at) {
          this.playClimberAnim("climber_idle");
          this.pendingGoat = stop;
          this.screen = "quiz";
          this.audio.playSfx("sfx_goat", 0.7);
          this.hud.showQuiz(stop);
          this.updateHud();
          return;
        }
      }
      if (j.kind !== "portal") {
        for (const p of this.level.portals) {
          if (this.elevation === p.at) {
            this.hud.showToast(`\u{1F300} Mystery Portal! Warp ${p.label}!`);
            this.performJump(p.delta, "portal");
            return;
          }
        }
      }
      if (j.kind !== "ice") {
        for (const ice of this.level.icePatches) {
          if (this.elevation >= ice.from && this.elevation <= ice.to) {
            const sign = ice.slideDelta > 0 ? "+" : "";
            this.hud.showToast(`\u2744 Slippery Ice! Slid ${sign}${ice.slideDelta}!`);
            this.performJump(ice.slideDelta, "ice");
            return;
          }
        }
      }
      if (j.kind !== "bridge") {
        for (const br of this.level.ropeBridges) {
          if (this.elevation >= br.from && this.elevation <= br.to) {
            this.hud.showToast(`\u{1F309} Rope Bridge gave way! Slide ${br.slideBack}!`);
            this.performJump(br.slideBack, "bridge");
            return;
          }
        }
      }
      this.playClimberAnim("climber_idle");
      this.updateHud();
    }
    resolveGoatQuiz(correct) {
      const stop = this.pendingGoat;
      this.pendingGoat = null;
      if (stop) {
        this.completedGoats.add(stop.at);
        this.redrawNumberLine();
      }
      if (correct) {
        this.moves = Math.max(0, this.moves - 1);
        this.audio.playSfx("sfx_flag", 0.75);
        this.hud.showToast("\u{1F410} Correct! -1 Move Trail Boost!", 2400);
      } else {
        this.audio.playSfx("sfx_wrong", 0.6);
        this.hud.showToast("\u{1F410} Nice try! Keep climbing!", 2e3);
      }
      this.screen = "playing";
      this.hud.setScreen("playing");
      this.updateHud();
    }
    handleVictory() {
      this.screen = "victory";
      this.playClimberAnim("climber_celebrate");
      this.audio.playSfx("sfx_summit", 0.8);
      const stars = this.moves <= this.level.par ? 3 : this.moves <= this.level.par + 2 ? 2 : 1;
      const prevStars = this.save.bestStars[this.level.id] ?? 0;
      this.save.bestStars[this.level.id] = Math.max(prevStars, stars);
      const prevBestMoves = this.save.bestMoves[this.level.id];
      if (!prevBestMoves || this.moves < prevBestMoves) {
        this.save.bestMoves[this.level.id] = this.moves;
      }
      this.save.unlockedPeak = Math.max(
        this.save.unlockedPeak,
        Math.min(LEVELS.length - 1, this.levelIndex + 1)
      );
      this.save.totalSummits += 1;
      this.recomputeScore();
      persistSave(this.save);
      this.spawnSummitConfetti(this.unitToX(this.elevation), this.groundY - 70);
      const hasNext = this.levelIndex + 1 < LEVELS.length;
      this.hud.showVictory(this.level, this.moves, stars, this.arcs, hasNext);
    }
    recomputeScore() {
      let totalStars = 0;
      for (const s of Object.values(this.save.bestStars)) {
        totalStars += s;
      }
      this.score = totalStars * 100 + this.save.totalSummits * 25;
    }
    undoLastJump() {
      if (this.screen !== "playing" || this.activeJump || this.arcs.length === 0) return;
      this.audio.playSfx("sfx_click", 0.55);
      while (this.arcs.length > 0) {
        const popped = this.arcs.pop();
        this.elevation = popped.from;
        if (popped.kind === "jump" || popped.kind === "ten") {
          this.moves = Math.max(0, this.moves - 1);
          break;
        }
      }
      this.redrawArcs();
      this.syncClimberPosition();
      this.updateHud();
    }
    resetToAnchor() {
      if (this.screen !== "playing" || this.activeJump) return;
      this.audio.playSfx("sfx_click", 0.55);
      this.elevation = this.anchorElevation;
      while (this.arcs.length > 0 && this.arcs[this.arcs.length - 1].to !== this.anchorElevation) {
        this.arcs.pop();
      }
      this.redrawArcs();
      this.syncClimberPosition();
      this.hud.showToast(`\u2693 Returned to Anchor ${this.anchorElevation}`);
      this.updateHud();
    }
    redrawArcs() {
      const g = this.arcGraphics;
      g.clear();
      this.arcLabelsContainer.removeAll(true);
      const visibleArcs = this.arcs.slice(-14);
      for (const arc of visibleArcs) {
        const x1 = this.unitToX(arc.from);
        const x2 = this.unitToX(arc.to);
        const midX = (x1 + x2) / 2;
        const dist = Math.abs(x2 - x1);
        const peakH = Math.min(185, Math.max(48, dist * 0.32));
        const ctrlY = this.groundY - peakH * 1.45;
        this.strokeQuadBezier(g, x1, this.groundY - 4, midX, ctrlY, x2, this.groundY - 4, 8, 2826522, 0.8);
        this.strokeQuadBezier(g, x1, this.groundY - 4, midX, ctrlY, x2, this.groundY - 4, 4.5, arc.color, 1);
        const apexY = this.groundY - peakH * 0.72 - 14;
        const pill = this.createWorldBadge(midX, apexY, arc.label, arc.color, "#ffffff");
        this.arcLabelsContainer.add(pill);
      }
    }
    strokeQuadBezier(g, x0, y0, cx, cy, x1, y1, lineWidth, color, alpha, maxT = 1) {
      const steps = 22;
      g.lineStyle(lineWidth, color, alpha);
      g.beginPath();
      g.moveTo(x0, y0);
      for (let i = 1; i <= steps; i++) {
        const t = i / steps * maxT;
        const inv = 1 - t;
        const px = inv * inv * x0 + 2 * inv * t * cx + t * t * x1;
        const py = inv * inv * y0 + 2 * inv * t * cy + t * t * y1;
        g.lineTo(px, py);
      }
      g.strokePath();
    }
    spawnChalkPuff(worldX, worldY) {
      for (let i = 0; i < 6; i++) {
        const puff = this.add.circle(
          worldX + import_phaser2.default.Math.Between(-10, 10),
          worldY + import_phaser2.default.Math.Between(-6, 2),
          import_phaser2.default.Math.Between(3, 7),
          16777215,
          0.9
        );
        this.worldContainer.add(puff);
        this.tweens.add({
          targets: puff,
          x: puff.x + import_phaser2.default.Math.Between(-24, 24),
          y: puff.y - import_phaser2.default.Math.Between(12, 34),
          alpha: 0,
          scale: 1.7,
          duration: 380,
          ease: "Quad.easeOut",
          onComplete: () => puff.destroy()
        });
      }
    }
    spawnSummitConfetti(worldX, worldY) {
      const colors = [16766011, 15686467, 2533740, 2921173, 16777215];
      for (let i = 0; i < 24; i++) {
        const c = this.add.rectangle(
          worldX,
          worldY,
          import_phaser2.default.Math.Between(6, 11),
          import_phaser2.default.Math.Between(6, 11),
          colors[i % colors.length]
        );
        this.worldContainer.add(c);
        this.tweens.add({
          targets: c,
          x: worldX + import_phaser2.default.Math.Between(-150, 150),
          y: worldY + import_phaser2.default.Math.Between(-130, 80),
          angle: import_phaser2.default.Math.Between(-240, 240),
          alpha: 0,
          duration: import_phaser2.default.Math.Between(650, 1150),
          ease: "Cubic.easeOut",
          onComplete: () => c.destroy()
        });
      }
    }
    syncClimberPosition() {
      const x = this.unitToX(this.elevation);
      this.climber.setPosition(x, this.groundY + 2);
      this.climberTag.setPosition(x, this.groundY - 122);
      this.climberTagText.setText(String(this.elevation));
    }
    computeDesiredCameraX() {
      const w = this.scale.width;
      const climberX = this.activeJump ? import_phaser2.default.Math.Linear(
        this.activeJump.fromX,
        this.activeJump.toX,
        Math.min(1, this.activeJump.elapsed / this.activeJump.duration)
      ) : this.unitToX(this.elevation);
      const lookDir = Math.sign(this.level.target - this.elevation);
      const lookAhead = lookDir * Math.min(140, w * 0.14);
      const minCam = this.unitToX(this.level.minLine) - w * 0.25;
      const maxCam = this.unitToX(this.level.maxLine) - w * 0.75;
      const desired = climberX + lookAhead - w * 0.5;
      if (maxCam <= minCam) return desired;
      return import_phaser2.default.Math.Clamp(desired, minCam, maxCam);
    }
    applyCameraX() {
      this.worldContainer.x = -Math.round(this.cameraX);
      this.skyTile.tilePositionX = this.cameraX * 0.08;
      this.ridgesTile.tilePositionX = this.cameraX * 0.28;
      this.cliffTile.tilePositionX = this.cameraX;
    }
    updateHud() {
      const wind = this.getCurrentWindMagnitude();
      this.hud.updateHud(
        this.level,
        this.elevation,
        this.moves,
        Boolean(this.activeJump),
        wind
      );
    }
    stepSimulation(dtSec) {
      this.windAnimTime += dtSec;
      for (const p of this.props.portals) {
        p.sprite.y = this.groundY + 4 + Math.sin(this.windAnimTime * 3.2) * 3;
      }
      if (this.activeJump) {
        const j = this.activeJump;
        j.elapsed += dtSec;
        const t = Math.min(1, j.elapsed / j.duration);
        const easeT = t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
        const curX = import_phaser2.default.Math.Linear(j.fromX, j.toX, easeT);
        const arcY = Math.sin(t * Math.PI) * j.peakHeight;
        const curY = this.groundY + 2 - arcY;
        this.climber.setPosition(curX, curY);
        this.climberTag.setPosition(curX, curY - 122);
        const approxElev = Math.round(import_phaser2.default.Math.Linear(j.from, j.to, easeT));
        this.climberTagText.setText(String(approxElev));
        this.ropeGraphics.clear();
        const midX = (j.fromX + j.toX) / 2;
        const ctrlY = this.groundY - j.peakHeight * 1.45;
        this.strokeQuadBezier(
          this.ropeGraphics,
          j.fromX,
          this.groundY - 4,
          midX,
          ctrlY,
          j.toX,
          this.groundY - 4,
          7,
          2826522,
          0.75,
          easeT
        );
        this.strokeQuadBezier(
          this.ropeGraphics,
          j.fromX,
          this.groundY - 4,
          midX,
          ctrlY,
          j.toX,
          this.groundY - 4,
          4,
          j.color,
          1,
          easeT
        );
        if (t >= 1) {
          this.finishActiveJump();
        }
      }
      this.cameraTargetX = this.computeDesiredCameraX();
      const lerpAlpha = 1 - Math.exp(-7 * dtSec);
      this.cameraX = import_phaser2.default.Math.Linear(this.cameraX, this.cameraTargetX, lerpAlpha);
      this.applyCameraX();
      this.pollGamepad();
    }
    pollGamepad() {
      if (this.screen !== "playing" || this.activeJump) return;
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (!pad) return;
      const pressed = pad.buttons.map((b) => b.pressed);
      const justPressed = (idx) => pressed[idx] && !this.lastGamepadButtons[idx];
      if (justPressed(0)) this.performJump(1, "jump");
      else if (justPressed(2)) this.performJump(5, "jump");
      else if (justPressed(3)) this.performJump(10, "jump");
      else if (justPressed(1)) this.undoLastJump();
      else if (justPressed(15)) this.performJump(10, "jump");
      else if (justPressed(14)) this.performJump(-10, "jump");
      else if (justPressed(12)) this.performJump(1, "jump");
      else if (justPressed(13)) this.performJump(-1, "jump");
      this.lastGamepadButtons = pressed;
    }
    update(_time, delta) {
      const dtSec = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dtSec);
    }
    getSnapshot() {
      return {
        screen: this.screen,
        score: this.score,
        lives: 3,
        levelIndex: this.levelIndex,
        levelName: this.level.name,
        elevation: this.elevation,
        target: this.level.target,
        moves: this.moves,
        par: this.level.par,
        anchor: this.anchorElevation,
        isJumping: Boolean(this.activeJump),
        player: {
          x: Math.round(this.climber.x),
          y: Math.round(this.climber.y),
          elevation: this.elevation
        }
      };
    }
    exposeGameHandle() {
      const scene = this;
      window.game = {
        get state() {
          return scene.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            scene.stepSimulation(dt);
          }
        },
        pause() {
          scene.scene.pause();
        },
        resume() {
          scene.scene.resume();
        },
        startGame(levelIndex = 0) {
          scene.startLevel(levelIndex, true);
        },
        jump(delta) {
          scene.performJump(delta, "jump");
        },
        selectLevel(levelIndex) {
          scene.startLevel(levelIndex, true);
        }
      };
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser3.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser3.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
    type: import_phaser3.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#2f8dd6",
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      autoCenter: import_phaser3.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: false
    },
    callbacks: {
      postBoot: (game) => {
        enableTileSpriteHardwareRepeat(game);
        game.canvas?.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    },
    scene: [BootScene, GameScene]
  };
  new import_phaser3.default.Game(config);
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVpWbkx6dC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgR2FtZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR2FtZVNjZW5lJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7IHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKGs6IHN0cmluZykgPT4gYW55IH0gfSlcbiAgICA/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgdHlwZTogUGhhc2VyLkFVVE8sXG4gIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgYmFja2dyb3VuZENvbG9yOiAnIzJmOGRkNicsXG4gIHNjYWxlOiB7XG4gICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICB9LFxuICByZW5kZXI6IHtcbiAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIHJvdW5kUGl4ZWxzOiBmYWxzZSxcbiAgfSxcbiAgY2FsbGJhY2tzOiB7XG4gICAgcG9zdEJvb3Q6IChnYW1lKSA9PiB7XG4gICAgICBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZSk7XG4gICAgICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgICAgIGdhbWUuY2FudmFzPy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgfSxcbiAgc2NlbmU6IFtCb290U2NlbmUsIEdhbWVTY2VuZV0sXG59O1xuXG5uZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKHcgLyAyLCBoIC8gMiwgdywgaCwgMHgyZjhkZDYpO1xuICAgIGNvbnN0IGJhckJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKHcgLyAyLCBoIC8gMiwgTWF0aC5taW4oMzQwLCB3ICogMC43KSwgMjIsIDB4MWI0ZDc4KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIDB4MmIyMTFhKTtcbiAgICBjb25zdCBiYXJGaWxsID0gdGhpcy5hZGQucmVjdGFuZ2xlKFxuICAgICAgdyAvIDIgLSBiYXJCZy53aWR0aCAvIDIgKyA0LFxuICAgICAgaCAvIDIsXG4gICAgICAwLFxuICAgICAgMTQsXG4gICAgICAweGZmZDQzYlxuICAgICkuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLmxvYWQub24oJ3Byb2dyZXNzJywgKHZhbDogbnVtYmVyKSA9PiB7XG4gICAgICBiYXJGaWxsLndpZHRoID0gTWF0aC5tYXgoMCwgKGJhckJnLndpZHRoIC0gOCkgKiB2YWwpO1xuICAgIH0pO1xuXG4gICAgLy8gQmFja2dyb3VuZHNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FscGluZV9za3knLCAnYXNzZXRzL2JhY2tncm91bmRzL2FscGluZV9za3kucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdtaWRfcmlkZ2VzJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9taWRfcmlkZ2VzLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2xpZmZfbGVkZ2UnLCAnYXNzZXRzL2JhY2tncm91bmRzL2NsaWZmX2xlZGdlLnBuZycpO1xuXG4gICAgLy8gU3RhdGljIHByb3BzICYgc2hlZXRzXG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdmbGFnc19zaGVldCcsICdhc3NldHMvc3ByaXRlcy9mbGFnc19zaGVldF80eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogMjU2LFxuICAgICAgZnJhbWVIZWlnaHQ6IDI1NixcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BvcnRhbCcsICdhc3NldHMvc3ByaXRlcy9wb3J0YWwucG5nJyk7XG5cbiAgICAvLyBTdGF0aWMgZmFsbGJhY2tzIGZvciBjaGFyYWN0ZXJzXG4gICAgdGhpcy5sb2FkLmltYWdlKCdjbGltYmVyX2lkbGVfc3RhdGljJywgJ2Fzc2V0cy9jbGltYmVyX2lkbGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdnb2F0X2lkbGVfc3RhdGljJywgJ2Fzc2V0cy9nb2F0X2lkbGUucG5nJyk7XG5cbiAgICAvLyBWaWRlby1nZW5lcmF0ZWQgY2hhcmFjdGVyIGFuaW1hdGlvbiBwYWNrc1xuICAgIHRoaXMubG9hZC5wYWNrKCdjbGltYmVyX2lkbGVfcGFjaycsICdhc3NldHMvY2xpbWJlcl9pZGxlL3BhY2suanNvbicpO1xuICAgIHRoaXMubG9hZC5wYWNrKCdjbGltYmVyX2p1bXBfcGFjaycsICdhc3NldHMvY2xpbWJlcl9qdW1wL3BhY2suanNvbicpO1xuICAgIHRoaXMubG9hZC5wYWNrKCdjbGltYmVyX2NlbGVicmF0ZV9wYWNrJywgJ2Fzc2V0cy9jbGltYmVyX2NlbGVicmF0ZS9wYWNrLmpzb24nKTtcbiAgICB0aGlzLmxvYWQucGFjaygnZ29hdF9pZGxlX3BhY2snLCAnYXNzZXRzL2dvYXRfaWRsZS9wYWNrLmpzb24nKTtcblxuICAgIC8vIEF1ZGlvXG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdiZ21fYWR2ZW50dXJlJywgJ2Fzc2V0cy9hdWRpby9iZ21fYWR2ZW50dXJlLm1wMycpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2p1bXAnLCAnYXNzZXRzL2F1ZGlvL3NmeF9qdW1wLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2p1bXBfYmFjaycsICdhc3NldHMvYXVkaW8vc2Z4X2p1bXBfYmFjay53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9sYW5kJywgJ2Fzc2V0cy9hdWRpby9zZnhfbGFuZC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9mbGFnJywgJ2Fzc2V0cy9hdWRpby9zZnhfZmxhZy53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9pY2UnLCAnYXNzZXRzL2F1ZGlvL3NmeF9pY2Uud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfd2luZCcsICdhc3NldHMvYXVkaW8vc2Z4X3dpbmQud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfcG9ydGFsJywgJ2Fzc2V0cy9hdWRpby9zZnhfcG9ydGFsLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2JyaWRnZScsICdhc3NldHMvYXVkaW8vc2Z4X2JyaWRnZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9nb2F0JywgJ2Fzc2V0cy9hdWRpby9zZnhfZ29hdC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9zdW1taXQnLCAnYXNzZXRzL2F1ZGlvL3NmeF9zdW1taXQud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfY2xpY2snLCAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF93cm9uZycsICdhc3NldHMvYXVkaW8vc2Z4X3dyb25nLndhdicpO1xuXG4gICAgdGhpcy5sb2FkLm9uY2UoJ2NvbXBsZXRlJywgKCkgPT4ge1xuICAgICAgYmcuZGVzdHJveSgpO1xuICAgICAgYmFyQmcuZGVzdHJveSgpO1xuICAgICAgYmFyRmlsbC5kZXN0cm95KCk7XG4gICAgfSk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIEBmb250LWZhY2UgZm9udHMgc28gY2FudmFzIHRleHQgdXNlcyBMaWxpdGFPbmUvVmFyZWxhUm91bmRcbiAgICBjb25zdCBzdGFydE5leHQgPSAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdHYW1lU2NlbmUnKTtcbiAgICB9O1xuICAgIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgICAgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIG5ldyBQcm9taXNlKChyKSA9PiBzZXRUaW1lb3V0KHIsIDQwMCkpLFxuICAgICAgXSkudGhlbihzdGFydE5leHQpO1xuICAgIH0gZWxzZSB7XG4gICAgICBzdGFydE5leHQoKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBMRVZFTFMgfSBmcm9tICcuLi9sZXZlbHMnO1xuaW1wb3J0IHsgREVGQVVMVF9TQVZFLCBsb2FkU2F2ZSwgcGVyc2lzdFNhdmUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQge1xuICBHYW1lU25hcHNob3QsXG4gIEdvYXRTdG9wLFxuICBKdW1wQXJjUmVjb3JkLFxuICBMZXZlbENvbmZpZyxcbiAgU2F2ZURhdGEsXG4gIFNjcmVlblN0YXRlLFxufSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi4vdWkvSHVkQ29udHJvbGxlcic7XG5cbmludGVyZmFjZSBBY3RpdmVKdW1wIHtcbiAgZnJvbTogbnVtYmVyO1xuICB0bzogbnVtYmVyO1xuICBmcm9tWDogbnVtYmVyO1xuICB0b1g6IG51bWJlcjtcbiAgcGVha0hlaWdodDogbnVtYmVyO1xuICBkdXJhdGlvbjogbnVtYmVyO1xuICBlbGFwc2VkOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIGxhYmVsOiBzdHJpbmc7XG4gIGtpbmQ6IEp1bXBBcmNSZWNvcmRbJ2tpbmQnXTtcbiAgd2luZEFwcGxpZWQ6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFdvcmxkUHJvcHMge1xuICBhbmNob3JzOiBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlPjtcbiAgcG9ydGFsczogeyBhdDogbnVtYmVyOyBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSB9W107XG4gIGdvYXRzOiBNYXA8bnVtYmVyLCBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlPjtcbiAgc3VtbWl0RmxhZz86IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHdpbmRQYXJ0aWNsZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljc1tdO1xufVxuXG5leHBvcnQgY2xhc3MgR2FtZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBhdWRpbyE6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBodWQhOiBIdWRDb250cm9sbGVyO1xuICBwcml2YXRlIHNhdmU6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgdW5zdWJzY3JpYmVBdXRvU2F2ZTogKCkgPT4gdm9pZCA9ICgpID0+IHt9O1xuXG4gIHByaXZhdGUgc2NyZWVuOiBTY3JlZW5TdGF0ZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgbGV2ZWxJbmRleCA9IDA7XG4gIHByaXZhdGUgbGV2ZWw6IExldmVsQ29uZmlnID0gTEVWRUxTWzBdO1xuICBwcml2YXRlIGVsZXZhdGlvbiA9IDE0O1xuICBwcml2YXRlIGFuY2hvckVsZXZhdGlvbiA9IDE0O1xuICBwcml2YXRlIG1vdmVzID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgY2FwdHVyZWRBbmNob3JzID0gbmV3IFNldDxudW1iZXI+KCk7XG4gIHByaXZhdGUgY29tcGxldGVkR29hdHMgPSBuZXcgU2V0PG51bWJlcj4oKTtcbiAgcHJpdmF0ZSB3aW5kQ291bnRlcnMgPSBuZXcgTWFwPG51bWJlciwgbnVtYmVyPigpO1xuICBwcml2YXRlIGFyY3M6IEp1bXBBcmNSZWNvcmRbXSA9IFtdO1xuICBwcml2YXRlIGFjdGl2ZUp1bXA6IEFjdGl2ZUp1bXAgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwZW5kaW5nR29hdDogR29hdFN0b3AgfCBudWxsID0gbnVsbDtcblxuICAvLyBMYXlvdXQgbWV0cmljc1xuICBwcml2YXRlIGdyb3VuZFkgPSA0NDA7XG4gIHByaXZhdGUgcHhQZXJVbml0ID0gMzg7XG4gIHByaXZhdGUgd29ybGRPcmlnaW5YID0gMjAwO1xuXG4gIC8vIFBhcmFsbGF4IGxheWVycyAoc2NyZWVuLWZpeGVkIFRpbGVTcHJpdGVzKVxuICBwcml2YXRlIHNreVRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSByaWRnZXNUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgY2xpZmZUaWxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG5cbiAgLy8gV29ybGQgbGF5ZXJzXG4gIHByaXZhdGUgd29ybGRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGxpbmVHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBhcmNHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSByb3BlR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYXJjTGFiZWxzQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB3b3JsZExhYmVsc0NvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcHJvcHM6IFdvcmxkUHJvcHMgPSB7XG4gICAgYW5jaG9yczogbmV3IE1hcCgpLFxuICAgIHBvcnRhbHM6IFtdLFxuICAgIGdvYXRzOiBuZXcgTWFwKCksXG4gICAgd2luZFBhcnRpY2xlczogW10sXG4gIH07XG5cbiAgcHJpdmF0ZSBjbGltYmVyITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBjbGltYmVyVGFnITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBjbGltYmVyVGFnVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNhbWVyYVRhcmdldFggPSAwO1xuICBwcml2YXRlIGNhbWVyYVggPSAwO1xuICBwcml2YXRlIHdpbmRBbmltVGltZSA9IDA7XG4gIHByaXZhdGUgbGFzdEdhbWVwYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHYW1lU2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5hY3RpdmVKdW1wID0gbnVsbDtcbiAgICB0aGlzLnBlbmRpbmdHb2F0ID0gbnVsbDtcbiAgICB0aGlzLmFyY3MgPSBbXTtcbiAgICB0aGlzLmNhcHR1cmVkQW5jaG9ycy5jbGVhcigpO1xuICAgIHRoaXMuY29tcGxldGVkR29hdHMuY2xlYXIoKTtcbiAgICB0aGlzLndpbmRDb3VudGVycy5jbGVhcigpO1xuICAgIHRoaXMubGFzdEdhbWVwYWRCdXR0b25zID0gW107XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgdGhpcy5hdWRpbyA9IG5ldyBBdWRpb01hbmFnZXIodGhpcywgdGhpcy5zYXZlLm11dGVkKTtcblxuICAgIC8vIFVubG9jayBhdWRpbyBvbiBmaXJzdCBwb2ludGVyIG9yIGtleSBnZXN0dXJlXG4gICAgY29uc3QgdW5sb2NrT25jZSA9ICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB9O1xuICAgIHRoaXMuaW5wdXQub25jZSgncG9pbnRlcmRvd24nLCB1bmxvY2tPbmNlKTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCB1bmxvY2tPbmNlLCB7IG9uY2U6IHRydWUgfSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB1bmxvY2tPbmNlLCB7IG9uY2U6IHRydWUgfSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIHBhcmFsbGF4IFRpbGVTcHJpdGVzIChzY3JvbGxGYWN0b3IgMCBzbyB0aGV5IGZpbGwgdmlld3BvcnQgY2xlYW5seSlcbiAgICB0aGlzLnNreVRpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIHcsIGgsICdhbHBpbmVfc2t5JylcbiAgICAgIC5zZXRPcmlnaW4oMCwgMClcbiAgICAgIC5zZXRTY3JvbGxGYWN0b3IoMClcbiAgICAgIC5zZXREZXB0aCgwKTtcblxuICAgIHRoaXMucmlkZ2VzVGlsZSA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgdywgaCwgJ21pZF9yaWRnZXMnKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldFNjcm9sbEZhY3RvcigwKVxuICAgICAgLnNldERlcHRoKDEpO1xuXG4gICAgdGhpcy5jbGlmZlRpbGUgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIHcsIGgsICdjbGlmZl9sZWRnZScpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0U2Nyb2xsRmFjdG9yKDApXG4gICAgICAuc2V0RGVwdGgoMik7XG5cbiAgICAvLyBXb3JsZCBjb250YWluZXIgc2hpZnRlZCBob3Jpem9udGFsbHkgYnkgLWNhbWVyYVhcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDUpO1xuICAgIHRoaXMubGluZUdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmFyY0dyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnJvcGVHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy53b3JsZExhYmVsc0NvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmFyY0xhYmVsc0NvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcblxuICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMubGluZUdyYXBoaWNzLFxuICAgICAgdGhpcy53b3JsZExhYmVsc0NvbnRhaW5lcixcbiAgICAgIHRoaXMuYXJjR3JhcGhpY3MsXG4gICAgICB0aGlzLmFyY0xhYmVsc0NvbnRhaW5lcixcbiAgICAgIHRoaXMucm9wZUdyYXBoaWNzLFxuICAgIF0pO1xuXG4gICAgLy8gQ3JlYXRlIGNsaW1iZXIgc3ByaXRlXG4gICAgY29uc3QgaGFzQ2xpbWJlcklkbGUgPSB0aGlzLmFuaW1zLmV4aXN0cygnY2xpbWJlcl9pZGxlJyk7XG4gICAgdGhpcy5jbGltYmVyID0gdGhpcy5hZGQuc3ByaXRlKFxuICAgICAgMCxcbiAgICAgIDAsXG4gICAgICBoYXNDbGltYmVySWRsZSA/ICdjbGltYmVyX2lkbGVfX2YwMDAnIDogJ2NsaW1iZXJfaWRsZV9zdGF0aWMnXG4gICAgKTtcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZCh0aGlzLmNsaW1iZXIpO1xuICAgIHRoaXMucGxheUNsaW1iZXJBbmltKCdjbGltYmVyX2lkbGUnKTtcblxuICAgIC8vIEZsb2F0aW5nIGVsZXZhdGlvbiB0YWcgYWJvdmUgY2xpbWJlclxuICAgIGNvbnN0IHRhZ0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0YWdCZy5maWxsU3R5bGUoMHgyYjIxMWEsIDAuOSk7XG4gICAgdGFnQmcuZmlsbFJvdW5kZWRSZWN0KC0yNiwgLTE1LCA1MiwgMjYsIDEwKTtcbiAgICB0YWdCZy5saW5lU3R5bGUoMiwgMHhmZmQ0M2IsIDEpO1xuICAgIHRhZ0JnLnN0cm9rZVJvdW5kZWRSZWN0KC0yNiwgLTE1LCA1MiwgMjYsIDEwKTtcbiAgICB0aGlzLmNsaW1iZXJUYWdUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAtMiwgJzE0Jywge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmNsaW1iZXJUYWcgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCwgW3RhZ0JnLCB0aGlzLmNsaW1iZXJUYWdUZXh0XSk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5hZGQodGhpcy5jbGltYmVyVGFnKTtcblxuICAgIC8vIEhVRCBjb250cm9sbGVyXG4gICAgdGhpcy5odWQgPSBuZXcgSHVkQ29udHJvbGxlcih7XG4gICAgICBvblN0YXJ0UGVhazogKGlkeCkgPT4ge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2NsaWNrJywgMC41NSk7XG4gICAgICAgIHRoaXMuc3RhcnRMZXZlbChpZHgsIHRydWUpO1xuICAgICAgfSxcbiAgICAgIG9uSnVtcDogKGRlbHRhLCBpc0JlbmNoVGVuKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5wZXJmb3JtSnVtcChkZWx0YSwgaXNCZW5jaFRlbiA/ICd0ZW4nIDogJ2p1bXAnKTtcbiAgICAgIH0sXG4gICAgICBvblVuZG86ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnVuZG9MYXN0SnVtcCgpO1xuICAgICAgfSxcbiAgICAgIG9uUmVzZXRBbmNob3I6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnJlc2V0VG9BbmNob3IoKTtcbiAgICAgIH0sXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBjb25zdCBuZXh0TXV0ZWQgPSAhdGhpcy5hdWRpby5pc011dGVkKCk7XG4gICAgICAgIHRoaXMuYXVkaW8uc2V0TXV0ZWQobmV4dE11dGVkKTtcbiAgICAgICAgdGhpcy5zYXZlLm11dGVkID0gbmV4dE11dGVkO1xuICAgICAgICB0aGlzLmh1ZC5zZXRNdXRlZChuZXh0TXV0ZWQpO1xuICAgICAgICBwZXJzaXN0U2F2ZSh0aGlzLnNhdmUpO1xuICAgICAgfSxcbiAgICAgIG9uT3BlblRpdGxlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2NsaWNrJywgMC41KTtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgICAgICB0aGlzLmh1ZC5zZXRTY3JlZW4oJ3RpdGxlJywgdGhpcy5zYXZlKTtcbiAgICAgIH0sXG4gICAgICBvblF1aXpBbnN3ZXI6IChjb3JyZWN0KSA9PiB0aGlzLnJlc29sdmVHb2F0UXVpeihjb3JyZWN0KSxcbiAgICAgIG9uUmVwbGF5OiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2NsaWNrJywgMC41NSk7XG4gICAgICAgIHRoaXMuc3RhcnRMZXZlbCh0aGlzLmxldmVsSW5kZXgsIHRydWUpO1xuICAgICAgfSxcbiAgICAgIG9uTmV4dFBlYWs6ICgpID0+IHtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfY2xpY2snLCAwLjU1KTtcbiAgICAgICAgY29uc3QgbmV4dElkeCA9IHRoaXMubGV2ZWxJbmRleCArIDEgPCBMRVZFTFMubGVuZ3RoID8gdGhpcy5sZXZlbEluZGV4ICsgMSA6IDA7XG4gICAgICAgIHRoaXMuc3RhcnRMZXZlbChuZXh0SWR4LCB0cnVlKTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICAvLyBMYXlvdXQgJiBpbml0aWFsIHdvcmxkIHByZXZpZXcgYmVoaW5kIHRpdGxlIHNjcmVlblxuICAgIHRoaXMuYXBwbHlMYXlvdXQodywgaCk7XG4gICAgdGhpcy5sb2FkTGV2ZWxXb3JsZCgwKTtcbiAgICB0aGlzLmh1ZC5zZXRSZWFkeSh0aGlzLnNhdmUsIDApO1xuICAgIHRoaXMuaHVkLnNldFNjcmVlbigndGl0bGUnLCB0aGlzLnNhdmUpO1xuXG4gICAgLy8gSHlkcmF0ZSBzYXZlIGFzeW5jaHJvbm91c2x5IHdpdGhvdXQgYmxvY2tpbmcgYm9vdFxuICAgIGxvYWRTYXZlKCkudGhlbigobG9hZGVkKSA9PiB7XG4gICAgICB0aGlzLnNhdmUgPSBsb2FkZWQ7XG4gICAgICB0aGlzLmF1ZGlvLnNldE11dGVkKHRoaXMuc2F2ZS5tdXRlZCk7XG4gICAgICB0aGlzLmh1ZC5zZXRNdXRlZCh0aGlzLnNhdmUubXV0ZWQpO1xuICAgICAgdGhpcy5odWQucmVuZGVyUGVha1BpbGxzKHRoaXMuc2F2ZSk7XG4gICAgICB0aGlzLnJlY29tcHV0ZVNjb3JlKCk7XG4gICAgfSk7XG4gICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiB0aGlzLnNhdmUpO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSByZXNpemVcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgICB0aGlzLmh1ZC5kZXN0cm95KCk7XG4gICAgICB0aGlzLmF1ZGlvLmRlc3Ryb3koKTtcbiAgICB9KTtcblxuICAgIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZVxuICAgIHRoaXMuZXhwb3NlR2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZ3JvdW5kWSA9IE1hdGgucm91bmQoaCAqIDAuNjIpO1xuXG4gICAgLy8gU2NhbGUgYWxwaW5lIHNreSB0byBjb3ZlciB2aWV3cG9ydCBoZWlnaHQgY2xlYW5seVxuICAgIGNvbnN0IHNreVNjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLnNreVRpbGUuc2V0UG9zaXRpb24oMCwgMCkuc2V0U2l6ZSh3LCBoKS5zZXRUaWxlU2NhbGUoc2t5U2NhbGUsIHNreVNjYWxlKTtcblxuICAgIC8vIE1pZGdyb3VuZCBwaW5lIHJpZGdlcyBhbmNob3JlZCBzbGlnaHRseSBhYm92ZSBncm91bmRZXG4gICAgY29uc3QgcmlkZ2VTY2FsZSA9IE1hdGgubWF4KDAuNDUsIChoICogMC42MikgLyAxMDI0KTtcbiAgICBjb25zdCByaWRnZUggPSBNYXRoLnJvdW5kKDEwMjQgKiByaWRnZVNjYWxlKTtcbiAgICB0aGlzLnJpZGdlc1RpbGVcbiAgICAgIC5zZXRQb3NpdGlvbigwLCBNYXRoLnJvdW5kKHRoaXMuZ3JvdW5kWSAtIHJpZGdlSCAqIDAuNzIpKVxuICAgICAgLnNldFNpemUodywgcmlkZ2VIKVxuICAgICAgLnNldFRpbGVTY2FsZShyaWRnZVNjYWxlLCByaWRnZVNjYWxlKTtcblxuICAgIC8vIFNhbmRzdG9uZSBjbGlmZiBsZWRnZTogaXRzIHRvcCByaW0gaW4gY2xpZmZfbGVkZ2UucG5nIGlzIGF0IH4yNSUgb2YgaW1hZ2UgaGVpZ2h0XG4gICAgY29uc3QgY2xpZmZTY2FsZSA9IE1hdGgubWF4KDAuNDUsIChoIC0gdGhpcy5ncm91bmRZICsgMTIwKSAvICgxMDI0ICogMC43NSkpO1xuICAgIGNvbnN0IGNsaWZmSCA9IE1hdGgucm91bmQoMTAyNCAqIGNsaWZmU2NhbGUpO1xuICAgIGNvbnN0IHJpbU9mZnNldFB4ID0gTWF0aC5yb3VuZCgxMDI0ICogMC4yNSAqIGNsaWZmU2NhbGUpO1xuICAgIHRoaXMuY2xpZmZUaWxlXG4gICAgICAuc2V0UG9zaXRpb24oMCwgdGhpcy5ncm91bmRZIC0gcmltT2Zmc2V0UHgpXG4gICAgICAuc2V0U2l6ZSh3LCBjbGlmZkgpXG4gICAgICAuc2V0VGlsZVNjYWxlKGNsaWZmU2NhbGUsIGNsaWZmU2NhbGUpO1xuXG4gICAgLy8gUmVwb3NpdGlvbiB3b3JsZCB2ZXJ0aWNhbGx5IGFuZCByZWRyYXcgbnVtYmVyIGxpbmUgJiBhcmNzXG4gICAgaWYgKHRoaXMubGV2ZWwpIHtcbiAgICAgIHRoaXMucmVkcmF3TnVtYmVyTGluZSgpO1xuICAgICAgdGhpcy5yZXBvc2l0aW9uV29ybGRQcm9wcygpO1xuICAgICAgdGhpcy5yZWRyYXdBcmNzKCk7XG4gICAgICB0aGlzLnN5bmNDbGltYmVyUG9zaXRpb24oKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVuaXRUb1godTogbnVtYmVyKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy53b3JsZE9yaWdpblggKyAodSAtIHRoaXMubGV2ZWwubWluTGluZSkgKiB0aGlzLnB4UGVyVW5pdDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0QW5pbU9yaWdpbihhbmltS2V5OiBzdHJpbmcpOiBbbnVtYmVyLCBudW1iZXJdIHtcbiAgICBjb25zdCBkYXRhID0gdGhpcy5jYWNoZS5qc29uLmdldChgJHthbmltS2V5fV9fYW5pbXNgKSBhc1xuICAgICAgfCB7IG9yaWdpbj86IFtudW1iZXIsIG51bWJlcl0gfVxuICAgICAgfCB1bmRlZmluZWQ7XG4gICAgaWYgKGRhdGE/Lm9yaWdpbiAmJiBkYXRhLm9yaWdpbi5sZW5ndGggPT09IDIpIHtcbiAgICAgIHJldHVybiBkYXRhLm9yaWdpbjtcbiAgICB9XG4gICAgcmV0dXJuIFswLjUsIDEuMF07XG4gIH1cblxuICBwcml2YXRlIHBsYXlDbGltYmVyQW5pbShhbmltS2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5hbmltcy5leGlzdHMoYW5pbUtleSkpIHtcbiAgICAgIGNvbnN0IFtveCwgb3ldID0gdGhpcy5nZXRBbmltT3JpZ2luKGFuaW1LZXkpO1xuICAgICAgdGhpcy5jbGltYmVyLnNldE9yaWdpbihveCwgb3kpO1xuICAgICAgdGhpcy5jbGltYmVyLnNldFNjYWxlKDEpO1xuICAgICAgaWYgKHRoaXMuY2xpbWJlci5hbmltcy5jdXJyZW50QW5pbT8ua2V5ICE9PSBhbmltS2V5IHx8IGFuaW1LZXkgIT09ICdjbGltYmVyX2lkbGUnKSB7XG4gICAgICAgIHRoaXMuY2xpbWJlci5wbGF5KGFuaW1LZXkpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNsaW1iZXIuc2V0VGV4dHVyZSgnY2xpbWJlcl9pZGxlX3N0YXRpYycpO1xuICAgICAgdGhpcy5jbGltYmVyLnNldE9yaWdpbigwLjUsIDEuMCk7XG4gICAgICB0aGlzLmNsaW1iZXIuc2V0U2NhbGUoMSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzdGFydExldmVsKGlkeDogbnVtYmVyLCBlbnRlclBsYXk6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmxvYWRMZXZlbFdvcmxkKGlkeCk7XG4gICAgaWYgKGVudGVyUGxheSkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICB0aGlzLmh1ZC5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsb2FkTGV2ZWxXb3JsZChpZHg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBpZHgpKTtcbiAgICB0aGlzLmxldmVsID0gTEVWRUxTW3RoaXMubGV2ZWxJbmRleF07XG4gICAgdGhpcy5weFBlclVuaXQgPSB0aGlzLmxldmVsLmFsbG93SHVuZHJlZHMgPyAxNSA6IDM2O1xuICAgIHRoaXMud29ybGRPcmlnaW5YID0gMjQwO1xuXG4gICAgdGhpcy5lbGV2YXRpb24gPSB0aGlzLmxldmVsLnN0YXJ0O1xuICAgIHRoaXMuYW5jaG9yRWxldmF0aW9uID0gdGhpcy5sZXZlbC5zdGFydDtcbiAgICB0aGlzLm1vdmVzID0gMDtcbiAgICB0aGlzLmFyY3MgPSBbXTtcbiAgICB0aGlzLmFjdGl2ZUp1bXAgPSBudWxsO1xuICAgIHRoaXMucGVuZGluZ0dvYXQgPSBudWxsO1xuICAgIHRoaXMuY2FwdHVyZWRBbmNob3JzLmNsZWFyKCk7XG4gICAgdGhpcy5jb21wbGV0ZWRHb2F0cy5jbGVhcigpO1xuICAgIHRoaXMud2luZENvdW50ZXJzLmNsZWFyKCk7XG5cbiAgICAvLyBDbGVhciBvbGQgd29ybGQgcHJvcHNcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5wcm9wcy5hbmNob3JzLnZhbHVlcygpKSBzLmRlc3Ryb3koKTtcbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wcm9wcy5wb3J0YWxzKSBwLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgZm9yIChjb25zdCBnIG9mIHRoaXMucHJvcHMuZ29hdHMudmFsdWVzKCkpIGcuZGVzdHJveSgpO1xuICAgIHRoaXMucHJvcHMuc3VtbWl0RmxhZz8uZGVzdHJveSgpO1xuICAgIHRoaXMucHJvcHMuYW5jaG9ycy5jbGVhcigpO1xuICAgIHRoaXMucHJvcHMucG9ydGFscyA9IFtdO1xuICAgIHRoaXMucHJvcHMuZ29hdHMuY2xlYXIoKTtcbiAgICB0aGlzLnByb3BzLnN1bW1pdEZsYWcgPSB1bmRlZmluZWQ7XG5cbiAgICAvLyBDcmVhdGUgYW5jaG9yIGZsYWdzXG4gICAgZm9yIChjb25zdCBhIG9mIHRoaXMubGV2ZWwuYW5jaG9ycykge1xuICAgICAgY29uc3QgZmxhZyA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCAnZmxhZ3Nfc2hlZXQnLCAwKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNDgsIDAuOTIpXG4gICAgICAgIC5zZXRTY2FsZSgwLjQ2KTtcbiAgICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKGZsYWcpO1xuICAgICAgdGhpcy5wcm9wcy5hbmNob3JzLnNldChhLCBmbGFnKTtcbiAgICB9XG5cbiAgICAvLyBDcmVhdGUgbXlzdGVyeSBwb3J0YWxzXG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMubGV2ZWwucG9ydGFscykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncG9ydGFsJylcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuOTQpXG4gICAgICAgIC5zZXRTY2FsZSgwLjQ0KTtcbiAgICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKHNwKTtcbiAgICAgIHRoaXMucHJvcHMucG9ydGFscy5wdXNoKHsgYXQ6IHAuYXQsIHNwcml0ZTogc3AgfSk7XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIG1vdW50YWluIGdvYXQgcmVzdCBzdG9wc1xuICAgIGNvbnN0IGhhc0dvYXRBbmltID0gdGhpcy5hbmltcy5leGlzdHMoJ2dvYXRfaWRsZScpO1xuICAgIGZvciAoY29uc3QgZyBvZiB0aGlzLmxldmVsLmdvYXRTdG9wcykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5zcHJpdGUoXG4gICAgICAgIDAsXG4gICAgICAgIDAsXG4gICAgICAgIGhhc0dvYXRBbmltID8gJ2dvYXRfaWRsZV9fZjAwMCcgOiAnZ29hdF9pZGxlX3N0YXRpYydcbiAgICAgICk7XG4gICAgICBpZiAoaGFzR29hdEFuaW0pIHtcbiAgICAgICAgY29uc3QgW294LCBveV0gPSB0aGlzLmdldEFuaW1PcmlnaW4oJ2dvYXRfaWRsZScpO1xuICAgICAgICBzcC5zZXRPcmlnaW4ob3gsIG95KS5zZXRTY2FsZSgxKS5wbGF5KCdnb2F0X2lkbGUnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNwLnNldE9yaWdpbigwLjUsIDEuMCkuc2V0U2NhbGUoMSk7XG4gICAgICB9XG4gICAgICB0aGlzLndvcmxkQ29udGFpbmVyLmFkZChzcCk7XG4gICAgICB0aGlzLnByb3BzLmdvYXRzLnNldChnLmF0LCBzcCk7XG4gICAgfVxuXG4gICAgLy8gU3VtbWl0IHZpY3RvcnkgZmxhZ1xuICAgIHRoaXMucHJvcHMuc3VtbWl0RmxhZyA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCAnZmxhZ3Nfc2hlZXQnLCAyKVxuICAgICAgLnNldE9yaWdpbigwLjQ1LCAwLjkyKVxuICAgICAgLnNldFNjYWxlKDAuNTgpO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKHRoaXMucHJvcHMuc3VtbWl0RmxhZyk7XG5cbiAgICAvLyBFbnN1cmUgY2xpbWJlciAmIHRhZyByZW5kZXIgYWJvdmUgcHJvcHNcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmJyaW5nVG9Ub3AodGhpcy5hcmNHcmFwaGljcyk7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci5icmluZ1RvVG9wKHRoaXMuYXJjTGFiZWxzQ29udGFpbmVyKTtcbiAgICB0aGlzLndvcmxkQ29udGFpbmVyLmJyaW5nVG9Ub3AodGhpcy5yb3BlR3JhcGhpY3MpO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuYnJpbmdUb1RvcCh0aGlzLmNsaW1iZXIpO1xuICAgIHRoaXMud29ybGRDb250YWluZXIuYnJpbmdUb1RvcCh0aGlzLmNsaW1iZXJUYWcpO1xuXG4gICAgdGhpcy5jbGltYmVyLnNldEZsaXBYKHRoaXMubGV2ZWwudGFyZ2V0IDwgdGhpcy5sZXZlbC5zdGFydCk7XG4gICAgdGhpcy5wbGF5Q2xpbWJlckFuaW0oJ2NsaW1iZXJfaWRsZScpO1xuXG4gICAgdGhpcy5yZWRyYXdOdW1iZXJMaW5lKCk7XG4gICAgdGhpcy5yZXBvc2l0aW9uV29ybGRQcm9wcygpO1xuICAgIHRoaXMucmVkcmF3QXJjcygpO1xuICAgIHRoaXMuc3luY0NsaW1iZXJQb3NpdGlvbigpO1xuXG4gICAgLy8gU25hcCBjYW1lcmEgaW1tZWRpYXRlbHkgdG8gY2xpbWJlciBvbiBsZXZlbCBsb2FkXG4gICAgdGhpcy5jYW1lcmFYID0gdGhpcy5jb21wdXRlRGVzaXJlZENhbWVyYVgoKTtcbiAgICB0aGlzLmNhbWVyYVRhcmdldFggPSB0aGlzLmNhbWVyYVg7XG4gICAgdGhpcy5hcHBseUNhbWVyYVgoKTtcblxuICAgIHRoaXMuaHVkLmNvbmZpZ3VyZUxldmVsKHRoaXMubGV2ZWwpO1xuICAgIHRoaXMudXBkYXRlSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIHJlcG9zaXRpb25Xb3JsZFByb3BzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgW2F0LCBmbGFnXSBvZiB0aGlzLnByb3BzLmFuY2hvcnMuZW50cmllcygpKSB7XG4gICAgICBmbGFnLnNldFBvc2l0aW9uKHRoaXMudW5pdFRvWChhdCksIHRoaXMuZ3JvdW5kWSArIDIpO1xuICAgICAgZmxhZy5zZXRGcmFtZSh0aGlzLmNhcHR1cmVkQW5jaG9ycy5oYXMoYXQpID8gMSA6IDApO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wcm9wcy5wb3J0YWxzKSB7XG4gICAgICBwLnNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnVuaXRUb1gocC5hdCksIHRoaXMuZ3JvdW5kWSArIDQpO1xuICAgIH1cbiAgICBmb3IgKGNvbnN0IFthdCwgZ29hdF0gb2YgdGhpcy5wcm9wcy5nb2F0cy5lbnRyaWVzKCkpIHtcbiAgICAgIGdvYXQuc2V0UG9zaXRpb24odGhpcy51bml0VG9YKGF0KSArIDM0LCB0aGlzLmdyb3VuZFkgKyAyKTtcbiAgICB9XG4gICAgaWYgKHRoaXMucHJvcHMuc3VtbWl0RmxhZykge1xuICAgICAgdGhpcy5wcm9wcy5zdW1taXRGbGFnLnNldFBvc2l0aW9uKHRoaXMudW5pdFRvWCh0aGlzLmxldmVsLnRhcmdldCksIHRoaXMuZ3JvdW5kWSArIDIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3TnVtYmVyTGluZSgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5saW5lR3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuICAgIHRoaXMud29ybGRMYWJlbHNDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuXG4gICAgY29uc3QgbWluWCA9IHRoaXMudW5pdFRvWCh0aGlzLmxldmVsLm1pbkxpbmUpO1xuICAgIGNvbnN0IG1heFggPSB0aGlzLnVuaXRUb1godGhpcy5sZXZlbC5tYXhMaW5lKTtcbiAgICBjb25zdCB5ID0gdGhpcy5ncm91bmRZO1xuXG4gICAgLy8gMS4gV2luZCBHdXN0IFpvbmVzIChzb2Z0IHRyYW5zbHVjZW50IHNreSBiYW5kcyBhYm92ZSBsZWRnZSlcbiAgICBmb3IgKGNvbnN0IHd6IG9mIHRoaXMubGV2ZWwud2luZFpvbmVzKSB7XG4gICAgICBjb25zdCB4MSA9IHRoaXMudW5pdFRvWCh3ei5mcm9tKTtcbiAgICAgIGNvbnN0IHgyID0gdGhpcy51bml0VG9YKHd6LnRvKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4NGZjM2Y3LCAwLjE2KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHgxLCB5IC0gMjEwLCB4MiAtIHgxLCAyMTAsIDE0KTtcbiAgICAgIGcubGluZVN0eWxlKDIuNSwgMHgyOWI2ZjYsIDAuNjUpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdCh4MSwgeSAtIDIxMCwgeDIgLSB4MSwgMjEwLCAxNCk7XG5cbiAgICAgIGNvbnN0IGJhZGdlID0gdGhpcy5jcmVhdGVXb3JsZEJhZGdlKFxuICAgICAgICAoeDEgKyB4MikgLyAyLFxuICAgICAgICB5IC0gMTkwLFxuICAgICAgICAnV0lORCBaT05FJyxcbiAgICAgICAgMHgxZDdhYjgsXG4gICAgICAgICcjZmZmZmZmJ1xuICAgICAgKTtcbiAgICAgIHRoaXMud29ybGRMYWJlbHNDb250YWluZXIuYWRkKGJhZGdlKTtcbiAgICB9XG5cbiAgICAvLyAyLiBNYWluIGNvbnRpbnVvdXMgbnVtYmVyIGxpbmUgcmFpbCBhbG9uZyB0b3Agb2YgY2xpZmYgbGVkZ2VcbiAgICBnLmZpbGxTdHlsZSgweDJiMjExYSwgMC45KTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChtaW5YIC0gMjAsIHkgLSAzLCBtYXhYIC0gbWluWCArIDQwLCA4LCA0KTtcbiAgICBnLmZpbGxTdHlsZSgweGZmZjRkNiwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QobWluWCAtIDE4LCB5IC0gMSwgbWF4WCAtIG1pblggKyAzNiwgNCwgMik7XG5cbiAgICAvLyAzLiBTbGlwcGVyeSBJY3kgUGF0Y2hlc1xuICAgIGZvciAoY29uc3QgaWNlIG9mIHRoaXMubGV2ZWwuaWNlUGF0Y2hlcykge1xuICAgICAgY29uc3QgeDEgPSB0aGlzLnVuaXRUb1goaWNlLmZyb20pO1xuICAgICAgY29uc3QgeDIgPSB0aGlzLnVuaXRUb1goaWNlLnRvKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4OWJlN2ZmLCAwLjk1KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KHgxLCB5IC0gNywgeDIgLSB4MSwgMTQsIDYpO1xuICAgICAgZy5saW5lU3R5bGUoMi41LCAweDFlODhlNSwgMSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHgxLCB5IC0gNywgeDIgLSB4MSwgMTQsIDYpO1xuXG4gICAgICBjb25zdCBzaWduID0gaWNlLnNsaWRlRGVsdGEgPiAwID8gJysnIDogJyc7XG4gICAgICBjb25zdCBiYWRnZSA9IHRoaXMuY3JlYXRlV29ybGRCYWRnZShcbiAgICAgICAgKHgxICsgeDIpIC8gMixcbiAgICAgICAgeSArIDUyLFxuICAgICAgICBgSUNFICR7c2lnbn0ke2ljZS5zbGlkZURlbHRhfWAsXG4gICAgICAgIDB4MjliNmY2LFxuICAgICAgICAnIzBjMmM0NydcbiAgICAgICk7XG4gICAgICB0aGlzLndvcmxkTGFiZWxzQ29udGFpbmVyLmFkZChiYWRnZSk7XG4gICAgfVxuXG4gICAgLy8gNC4gRnJhZ2lsZSBSb3BlIEJyaWRnZXNcbiAgICBmb3IgKGNvbnN0IGJyIG9mIHRoaXMubGV2ZWwucm9wZUJyaWRnZXMpIHtcbiAgICAgIGNvbnN0IHgxID0gdGhpcy51bml0VG9YKGJyLmZyb20pO1xuICAgICAgY29uc3QgeDIgPSB0aGlzLnVuaXRUb1goYnIudG8pO1xuICAgICAgZy5maWxsU3R5bGUoMHg4ZDU1MjQsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoeDEsIHkgLSA2LCB4MiAtIHgxLCAxMywgNCk7XG4gICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4M2UyNzIzLCAxKTtcbiAgICAgIGcuc3Ryb2tlUm91bmRlZFJlY3QoeDEsIHkgLSA2LCB4MiAtIHgxLCAxMywgNCk7XG4gICAgICAvLyBQbGFuayBkaXZpZGVyc1xuICAgICAgZm9yIChsZXQgcHggPSB4MSArIDEwOyBweCA8IHgyIC0gNjsgcHggKz0gMTQpIHtcbiAgICAgICAgZy5saW5lU3R5bGUoMiwgMHg0ZTM0MmUsIDAuOSk7XG4gICAgICAgIGcubGluZUJldHdlZW4ocHgsIHkgLSA1LCBweCwgeSArIDYpO1xuICAgICAgfVxuICAgICAgY29uc3QgYmFkZ2UgPSB0aGlzLmNyZWF0ZVdvcmxkQmFkZ2UoXG4gICAgICAgICh4MSArIHgyKSAvIDIsXG4gICAgICAgIHkgKyA1MixcbiAgICAgICAgYEJSSURHRSAke2JyLnNsaWRlQmFja31gLFxuICAgICAgICAweGIzNTQxZSxcbiAgICAgICAgJyNmZmY4ZWInXG4gICAgICApO1xuICAgICAgdGhpcy53b3JsZExhYmVsc0NvbnRhaW5lci5hZGQoYmFkZ2UpO1xuICAgIH1cblxuICAgIC8vIDUuIFRpY2sgbWFya3MgJiBtaWxlc3RvbmUgbnVtYmVyc1xuICAgIGNvbnN0IG1ham9yU3RlcCA9IHRoaXMubGV2ZWwuYWxsb3dIdW5kcmVkcyA/IDIwIDogMTA7XG4gICAgY29uc3QgbWVkU3RlcCA9IHRoaXMubGV2ZWwuYWxsb3dIdW5kcmVkcyA/IDEwIDogNTtcbiAgICBjb25zdCBtaW5vclN0ZXAgPSB0aGlzLmxldmVsLmFsbG93SHVuZHJlZHMgPyA1IDogMTtcblxuICAgIGZvciAobGV0IHUgPSB0aGlzLmxldmVsLm1pbkxpbmU7IHUgPD0gdGhpcy5sZXZlbC5tYXhMaW5lOyB1ICs9IG1pbm9yU3RlcCkge1xuICAgICAgY29uc3QgeCA9IHRoaXMudW5pdFRvWCh1KTtcbiAgICAgIGNvbnN0IGlzTWFqb3IgPSB1ICUgbWFqb3JTdGVwID09PSAwIHx8IHUgPT09IHRoaXMubGV2ZWwudGFyZ2V0IHx8IHUgPT09IHRoaXMubGV2ZWwuc3RhcnQ7XG4gICAgICBjb25zdCBpc01lZCA9IHUgJSBtZWRTdGVwID09PSAwO1xuXG4gICAgICBpZiAoaXNNYWpvcikge1xuICAgICAgICBnLmxpbmVTdHlsZSgzLjUsIDB4MmIyMTFhLCAxKTtcbiAgICAgICAgZy5saW5lQmV0d2Vlbih4LCB5IC0gMTAsIHgsIHkgKyAxNCk7XG4gICAgICAgIGNvbnN0IGlzVGFyZ2V0ID0gdSA9PT0gdGhpcy5sZXZlbC50YXJnZXQ7XG4gICAgICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkLnRleHQoeCwgeSArIDI2LCBTdHJpbmcodSksIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogaXNUYXJnZXQgPyAnMjJweCcgOiAnMTdweCcsXG4gICAgICAgICAgY29sb3I6IGlzVGFyZ2V0ID8gJyNmZmQ0M2InIDogJyNmZmY4ZWInLFxuICAgICAgICAgIHN0cm9rZTogJyMyYjIxMWEnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgICAgIHRoaXMud29ybGRMYWJlbHNDb250YWluZXIuYWRkKHR4dCk7XG4gICAgICB9IGVsc2UgaWYgKGlzTWVkKSB7XG4gICAgICAgIGcubGluZVN0eWxlKDIuNSwgMHgyYjIxMWEsIDAuODUpO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKHgsIHkgLSA2LCB4LCB5ICsgMTApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZy5saW5lU3R5bGUoMS41LCAweDJiMjExYSwgMC41NSk7XG4gICAgICAgIGcubGluZUJldHdlZW4oeCwgeSAtIDMsIHgsIHkgKyA2KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA2LiBMYWJlbHMgZm9yIHBvcnRhbHMsIGFuY2hvcnMsIGdvYXRzLCBhbmQgdGFyZ2V0IHN1bW1pdFxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLmxldmVsLnBvcnRhbHMpIHtcbiAgICAgIGNvbnN0IGJhZGdlID0gdGhpcy5jcmVhdGVXb3JsZEJhZGdlKFxuICAgICAgICB0aGlzLnVuaXRUb1gocC5hdCksXG4gICAgICAgIHkgLSAxMjYsXG4gICAgICAgIGBXQVJQICR7cC5sYWJlbH1gLFxuICAgICAgICAweDZjM2VjNyxcbiAgICAgICAgJyNmZmZmZmYnXG4gICAgICApO1xuICAgICAgdGhpcy53b3JsZExhYmVsc0NvbnRhaW5lci5hZGQoYmFkZ2UpO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgYSBvZiB0aGlzLmxldmVsLmFuY2hvcnMpIHtcbiAgICAgIGNvbnN0IGJhZGdlID0gdGhpcy5jcmVhdGVXb3JsZEJhZGdlKFxuICAgICAgICB0aGlzLnVuaXRUb1goYSksXG4gICAgICAgIHkgLSAxMjIsXG4gICAgICAgIGBBTkNIT1IgJHthfWAsXG4gICAgICAgIDB4MWQ4YTU2LFxuICAgICAgICAnI2ZmZmZmZidcbiAgICAgICk7XG4gICAgICB0aGlzLndvcmxkTGFiZWxzQ29udGFpbmVyLmFkZChiYWRnZSk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBnb2F0IG9mIHRoaXMubGV2ZWwuZ29hdFN0b3BzKSB7XG4gICAgICBpZiAoIXRoaXMuY29tcGxldGVkR29hdHMuaGFzKGdvYXQuYXQpKSB7XG4gICAgICAgIGNvbnN0IGJhZGdlID0gdGhpcy5jcmVhdGVXb3JsZEJhZGdlKFxuICAgICAgICAgIHRoaXMudW5pdFRvWChnb2F0LmF0KSArIDM0LFxuICAgICAgICAgIHkgLSAxMDYsXG4gICAgICAgICAgYFFVSVogKCR7Z29hdC5hdH0pYCxcbiAgICAgICAgICAweGY1YTYyMyxcbiAgICAgICAgICAnIzJiMjExYSdcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy53b3JsZExhYmVsc0NvbnRhaW5lci5hZGQoYmFkZ2UpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGNvbnN0IHN1bW1pdEJhZGdlID0gdGhpcy5jcmVhdGVXb3JsZEJhZGdlKFxuICAgICAgdGhpcy51bml0VG9YKHRoaXMubGV2ZWwudGFyZ2V0KSxcbiAgICAgIHkgLSAxNTQsXG4gICAgICBgXHUyNjA1IFNVTU1JVCAke3RoaXMubGV2ZWwudGFyZ2V0fWAsXG4gICAgICAweGVmNWI0MyxcbiAgICAgICcjZmZmZmZmJ1xuICAgICk7XG4gICAgdGhpcy53b3JsZExhYmVsc0NvbnRhaW5lci5hZGQoc3VtbWl0QmFkZ2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVXb3JsZEJhZGdlKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdGV4dDogc3RyaW5nLFxuICAgIGJnQ29sb3I6IG51bWJlcixcbiAgICB0ZXh0Q29sb3I6IHN0cmluZ1xuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgdGV4dCwge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgY29sb3I6IHRleHRDb2xvcixcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBwYWRYID0gMTA7XG4gICAgY29uc3QgdyA9IGxhYmVsLndpZHRoICsgcGFkWCAqIDI7XG4gICAgY29uc3QgaCA9IDI0O1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUoYmdDb2xvciwgMC45Nik7XG4gICAgYmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCA5KTtcbiAgICBiZy5saW5lU3R5bGUoMi41LCAweDJiMjExYSwgMSk7XG4gICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDkpO1xuICAgIHJldHVybiB0aGlzLmFkZC5jb250YWluZXIoeCwgeSwgW2JnLCBsYWJlbF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRBcmNDb2xvcihkZWx0YTogbnVtYmVyLCBraW5kOiBKdW1wQXJjUmVjb3JkWydraW5kJ10pOiBudW1iZXIge1xuICAgIGlmIChraW5kID09PSAnaWNlJykgcmV0dXJuIDB4MjliNmY2O1xuICAgIGlmIChraW5kID09PSAncG9ydGFsJykgcmV0dXJuIDB4OGU0NGFkO1xuICAgIGlmIChraW5kID09PSAnYnJpZGdlJykgcmV0dXJuIDB4ZDM1NDAwO1xuICAgIGlmIChraW5kID09PSAndGVuJykgcmV0dXJuIDB4MWFiYzljO1xuICAgIGlmIChkZWx0YSA8IDApIHJldHVybiAweDdjNTJjOTtcbiAgICBpZiAoTWF0aC5hYnMoZGVsdGEpID49IDEwMCkgcmV0dXJuIDB4ZWY1YjQzO1xuICAgIGlmIChNYXRoLmFicyhkZWx0YSkgPj0gMTApIHJldHVybiAweGY1YTYyMztcbiAgICBpZiAoTWF0aC5hYnMoZGVsdGEpID49IDUpIHJldHVybiAweDI2YTk2YztcbiAgICByZXR1cm4gMHgyYzkyZDU7XG4gIH1cblxuICBwcml2YXRlIGdldEN1cnJlbnRXaW5kTWFnbml0dWRlKCk6IG51bWJlciB8IG51bGwge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5sZXZlbC53aW5kWm9uZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHd6ID0gdGhpcy5sZXZlbC53aW5kWm9uZXNbaV07XG4gICAgICBpZiAodGhpcy5lbGV2YXRpb24gPj0gd3ouZnJvbSAmJiB0aGlzLmVsZXZhdGlvbiA8PSB3ei50bykge1xuICAgICAgICBjb25zdCBjb3VudCA9IHRoaXMud2luZENvdW50ZXJzLmdldChpKSA/PyAwO1xuICAgICAgICByZXR1cm4gd3oubWFnbml0dWRlc1tjb3VudCAlIHd6Lm1hZ25pdHVkZXMubGVuZ3RoXTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIG51bGw7XG4gIH1cblxuICBwcml2YXRlIGNvbnN1bWVDdXJyZW50V2luZE1hZ25pdHVkZSgpOiBudW1iZXIge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5sZXZlbC53aW5kWm9uZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IHd6ID0gdGhpcy5sZXZlbC53aW5kWm9uZXNbaV07XG4gICAgICBpZiAodGhpcy5lbGV2YXRpb24gPj0gd3ouZnJvbSAmJiB0aGlzLmVsZXZhdGlvbiA8PSB3ei50bykge1xuICAgICAgICBjb25zdCBjb3VudCA9IHRoaXMud2luZENvdW50ZXJzLmdldChpKSA/PyAwO1xuICAgICAgICB0aGlzLndpbmRDb3VudGVycy5zZXQoaSwgY291bnQgKyAxKTtcbiAgICAgICAgcmV0dXJuIHd6Lm1hZ25pdHVkZXNbY291bnQgJSB3ei5tYWduaXR1ZGVzLmxlbmd0aF07XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiAwO1xuICB9XG5cbiAgcHVibGljIHBlcmZvcm1KdW1wKHJhd0RlbHRhOiBudW1iZXIsIGtpbmQ6IEp1bXBBcmNSZWNvcmRbJ2tpbmQnXSA9ICdqdW1wJyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuYWN0aXZlSnVtcCkgcmV0dXJuO1xuICAgIGlmIChyYXdEZWx0YSA9PT0gMCkgcmV0dXJuO1xuXG4gICAgY29uc3Qgd2luZEJvb3N0ID0ga2luZCA9PT0gJ2p1bXAnIHx8IGtpbmQgPT09ICd0ZW4nID8gdGhpcy5jb25zdW1lQ3VycmVudFdpbmRNYWduaXR1ZGUoKSA6IDA7XG4gICAgY29uc3QgdG90YWxEZWx0YSA9IHJhd0RlbHRhICsgd2luZEJvb3N0O1xuICAgIGxldCBuZXh0RWxldiA9IHRoaXMuZWxldmF0aW9uICsgdG90YWxEZWx0YTtcblxuICAgIC8vIENsYW1wIGNsZWFubHkgdG8gbGluZSBib3VuZHMgc28gY2xpbWJlciBzdGF5cyBvbiB0aGUgY2xpZmZcbiAgICBpZiAobmV4dEVsZXYgPCB0aGlzLmxldmVsLm1pbkxpbmUpIHtcbiAgICAgIG5leHRFbGV2ID0gdGhpcy5sZXZlbC5taW5MaW5lO1xuICAgIH0gZWxzZSBpZiAobmV4dEVsZXYgPiB0aGlzLmxldmVsLm1heExpbmUpIHtcbiAgICAgIG5leHRFbGV2ID0gdGhpcy5sZXZlbC5tYXhMaW5lO1xuICAgIH1cbiAgICBjb25zdCBhY3R1YWxEZWx0YSA9IG5leHRFbGV2IC0gdGhpcy5lbGV2YXRpb247XG4gICAgaWYgKGFjdHVhbERlbHRhID09PSAwKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF93cm9uZycsIDAuNDUpO1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KCdDbGlmZiBlZGdlISBUcnkganVtcGluZyB0aGUgb3RoZXIgd2F5LicpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmIChraW5kID09PSAnanVtcCcgfHwga2luZCA9PT0gJ3RlbicpIHtcbiAgICAgIHRoaXMubW92ZXMgKz0gMTtcbiAgICB9XG5cbiAgICBjb25zdCBmcm9tWCA9IHRoaXMudW5pdFRvWCh0aGlzLmVsZXZhdGlvbik7XG4gICAgY29uc3QgdG9YID0gdGhpcy51bml0VG9YKG5leHRFbGV2KTtcbiAgICBjb25zdCBkaXN0UHggPSBNYXRoLmFicyh0b1ggLSBmcm9tWCk7XG4gICAgY29uc3QgcGVha0hlaWdodCA9IE1hdGgubWluKDIwMCwgTWF0aC5tYXgoNTgsIGRpc3RQeCAqIDAuMzQpKTtcbiAgICBjb25zdCBkdXJhdGlvbiA9IE1hdGgubWluKDAuNjIsIE1hdGgubWF4KDAuMzIsIDAuMzIgKyBkaXN0UHggLyAxNDAwKSk7XG5cbiAgICBjb25zdCBzaWduID0gYWN0dWFsRGVsdGEgPiAwID8gJysnIDogJyc7XG4gICAgbGV0IGxhYmVsID0gYCR7c2lnbn0ke2FjdHVhbERlbHRhfWA7XG4gICAgaWYgKHdpbmRCb29zdCAhPT0gMCkge1xuICAgICAgY29uc3QgclNpZ24gPSByYXdEZWx0YSA+IDAgPyAnKycgOiAnJztcbiAgICAgIGNvbnN0IHdTaWduID0gd2luZEJvb3N0ID4gMCA/ICcrJyA6ICcnO1xuICAgICAgbGFiZWwgPSBgJHtyU2lnbn0ke3Jhd0RlbHRhfSAoJHt3U2lnbn0ke3dpbmRCb29zdH0gXHVEODNEXHVEQ0E4KWA7XG4gICAgfVxuXG4gICAgY29uc3QgY29sb3IgPSB0aGlzLmdldEFyY0NvbG9yKGFjdHVhbERlbHRhLCBraW5kKTtcblxuICAgIHRoaXMuYWN0aXZlSnVtcCA9IHtcbiAgICAgIGZyb206IHRoaXMuZWxldmF0aW9uLFxuICAgICAgdG86IG5leHRFbGV2LFxuICAgICAgZnJvbVgsXG4gICAgICB0b1gsXG4gICAgICBwZWFrSGVpZ2h0LFxuICAgICAgZHVyYXRpb24sXG4gICAgICBlbGFwc2VkOiAwLFxuICAgICAgY29sb3IsXG4gICAgICBsYWJlbCxcbiAgICAgIGtpbmQsXG4gICAgICB3aW5kQXBwbGllZDogd2luZEJvb3N0LFxuICAgIH07XG5cbiAgICAvLyBGYWNlIGp1bXAgZGlyZWN0aW9uXG4gICAgdGhpcy5jbGltYmVyLnNldEZsaXBYKGFjdHVhbERlbHRhIDwgMCk7XG4gICAgdGhpcy5wbGF5Q2xpbWJlckFuaW0oJ2NsaW1iZXJfanVtcCcpO1xuICAgIHRoaXMuc3Bhd25DaGFsa1B1ZmYoZnJvbVgsIHRoaXMuZ3JvdW5kWSAtIDQpO1xuXG4gICAgaWYgKGtpbmQgPT09ICdpY2UnKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9pY2UnLCAwLjY1KTtcbiAgICB9IGVsc2UgaWYgKGtpbmQgPT09ICdwb3J0YWwnKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9wb3J0YWwnLCAwLjcpO1xuICAgIH0gZWxzZSBpZiAoa2luZCA9PT0gJ2JyaWRnZScpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2JyaWRnZScsIDAuNjUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTZngoYWN0dWFsRGVsdGEgPiAwID8gJ3NmeF9qdW1wJyA6ICdzZnhfanVtcF9iYWNrJywgMC42NSk7XG4gICAgICBpZiAod2luZEJvb3N0ICE9PSAwKSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X3dpbmQnLCAwLjU1KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hBY3RpdmVKdW1wKCk6IHZvaWQge1xuICAgIGNvbnN0IGogPSB0aGlzLmFjdGl2ZUp1bXA7XG4gICAgaWYgKCFqKSByZXR1cm47XG4gICAgdGhpcy5hY3RpdmVKdW1wID0gbnVsbDtcblxuICAgIGNvbnN0IHByZXZFbGV2ID0gdGhpcy5lbGV2YXRpb247XG4gICAgdGhpcy5lbGV2YXRpb24gPSBqLnRvO1xuXG4gICAgdGhpcy5hcmNzLnB1c2goe1xuICAgICAgZnJvbTogai5mcm9tLFxuICAgICAgdG86IGoudG8sXG4gICAgICBkZWx0YTogai50byAtIGouZnJvbSxcbiAgICAgIGtpbmQ6IGoua2luZCxcbiAgICAgIGxhYmVsOiBqLmxhYmVsLFxuICAgICAgY29sb3I6IGouY29sb3IsXG4gICAgfSk7XG5cbiAgICB0aGlzLnJvcGVHcmFwaGljcy5jbGVhcigpO1xuICAgIHRoaXMucmVkcmF3QXJjcygpO1xuICAgIHRoaXMuc3luY0NsaW1iZXJQb3NpdGlvbigpO1xuICAgIHRoaXMuc3Bhd25DaGFsa1B1ZmYodGhpcy51bml0VG9YKHRoaXMuZWxldmF0aW9uKSwgdGhpcy5ncm91bmRZIC0gNCk7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzZnhfbGFuZCcsIDAuNTUpO1xuXG4gICAgLy8gQ2hlY2sgQW5jaG9yIEZsYWdzIHBhc3NlZCBvciBsYW5kZWQgb25cbiAgICBmb3IgKGNvbnN0IGEgb2YgdGhpcy5sZXZlbC5hbmNob3JzKSB7XG4gICAgICBpZiAodGhpcy5jYXB0dXJlZEFuY2hvcnMuaGFzKGEpKSBjb250aW51ZTtcbiAgICAgIGNvbnN0IGNyb3NzZWQgPVxuICAgICAgICAocHJldkVsZXYgPD0gYSAmJiB0aGlzLmVsZXZhdGlvbiA+PSBhKSB8fFxuICAgICAgICAocHJldkVsZXYgPj0gYSAmJiB0aGlzLmVsZXZhdGlvbiA8PSBhKTtcbiAgICAgIGlmIChjcm9zc2VkKSB7XG4gICAgICAgIHRoaXMuY2FwdHVyZWRBbmNob3JzLmFkZChhKTtcbiAgICAgICAgdGhpcy5hbmNob3JFbGV2YXRpb24gPSBhO1xuICAgICAgICBjb25zdCBmbGFnID0gdGhpcy5wcm9wcy5hbmNob3JzLmdldChhKTtcbiAgICAgICAgaWYgKGZsYWcpIGZsYWcuc2V0RnJhbWUoMSk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2ZsYWcnLCAwLjcpO1xuICAgICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoYFx1MjY5MyBBbmNob3IgU2F2ZWQgYXQgJHthfSFgKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDaGVjayBTdW1taXQgVmljdG9yeSFcbiAgICBpZiAodGhpcy5lbGV2YXRpb24gPT09IHRoaXMubGV2ZWwudGFyZ2V0KSB7XG4gICAgICB0aGlzLmhhbmRsZVZpY3RvcnkoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBNb3VudGFpbiBHb2F0IFJlc3QgU3RvcCAoZXhhY3QgbGFuZGluZylcbiAgICBmb3IgKGNvbnN0IHN0b3Agb2YgdGhpcy5sZXZlbC5nb2F0U3RvcHMpIHtcbiAgICAgIGlmICghdGhpcy5jb21wbGV0ZWRHb2F0cy5oYXMoc3RvcC5hdCkgJiYgdGhpcy5lbGV2YXRpb24gPT09IHN0b3AuYXQpIHtcbiAgICAgICAgdGhpcy5wbGF5Q2xpbWJlckFuaW0oJ2NsaW1iZXJfaWRsZScpO1xuICAgICAgICB0aGlzLnBlbmRpbmdHb2F0ID0gc3RvcDtcbiAgICAgICAgdGhpcy5zY3JlZW4gPSAncXVpeic7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2dvYXQnLCAwLjcpO1xuICAgICAgICB0aGlzLmh1ZC5zaG93UXVpeihzdG9wKTtcbiAgICAgICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIE15c3RlcnkgUG9ydGFsIChleGFjdCBsYW5kaW5nLCBkb24ndCBjaGFpbiBpbmZpbml0ZWx5KVxuICAgIGlmIChqLmtpbmQgIT09ICdwb3J0YWwnKSB7XG4gICAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5sZXZlbC5wb3J0YWxzKSB7XG4gICAgICAgIGlmICh0aGlzLmVsZXZhdGlvbiA9PT0gcC5hdCkge1xuICAgICAgICAgIHRoaXMuaHVkLnNob3dUb2FzdChgXHVEODNDXHVERjAwIE15c3RlcnkgUG9ydGFsISBXYXJwICR7cC5sYWJlbH0hYCk7XG4gICAgICAgICAgdGhpcy5wZXJmb3JtSnVtcChwLmRlbHRhLCAncG9ydGFsJyk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgU2xpcHBlcnkgSWNlIFBhdGNoXG4gICAgaWYgKGoua2luZCAhPT0gJ2ljZScpIHtcbiAgICAgIGZvciAoY29uc3QgaWNlIG9mIHRoaXMubGV2ZWwuaWNlUGF0Y2hlcykge1xuICAgICAgICBpZiAodGhpcy5lbGV2YXRpb24gPj0gaWNlLmZyb20gJiYgdGhpcy5lbGV2YXRpb24gPD0gaWNlLnRvKSB7XG4gICAgICAgICAgY29uc3Qgc2lnbiA9IGljZS5zbGlkZURlbHRhID4gMCA/ICcrJyA6ICcnO1xuICAgICAgICAgIHRoaXMuaHVkLnNob3dUb2FzdChgXHUyNzQ0IFNsaXBwZXJ5IEljZSEgU2xpZCAke3NpZ259JHtpY2Uuc2xpZGVEZWx0YX0hYCk7XG4gICAgICAgICAgdGhpcy5wZXJmb3JtSnVtcChpY2Uuc2xpZGVEZWx0YSwgJ2ljZScpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIENoZWNrIEZyYWdpbGUgUm9wZSBCcmlkZ2VcbiAgICBpZiAoai5raW5kICE9PSAnYnJpZGdlJykge1xuICAgICAgZm9yIChjb25zdCBiciBvZiB0aGlzLmxldmVsLnJvcGVCcmlkZ2VzKSB7XG4gICAgICAgIGlmICh0aGlzLmVsZXZhdGlvbiA+PSBici5mcm9tICYmIHRoaXMuZWxldmF0aW9uIDw9IGJyLnRvKSB7XG4gICAgICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KGBcdUQ4M0NcdURGMDkgUm9wZSBCcmlkZ2UgZ2F2ZSB3YXkhIFNsaWRlICR7YnIuc2xpZGVCYWNrfSFgKTtcbiAgICAgICAgICB0aGlzLnBlcmZvcm1KdW1wKGJyLnNsaWRlQmFjaywgJ2JyaWRnZScpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucGxheUNsaW1iZXJBbmltKCdjbGltYmVyX2lkbGUnKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXNvbHZlR29hdFF1aXooY29ycmVjdDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHN0b3AgPSB0aGlzLnBlbmRpbmdHb2F0O1xuICAgIHRoaXMucGVuZGluZ0dvYXQgPSBudWxsO1xuICAgIGlmIChzdG9wKSB7XG4gICAgICB0aGlzLmNvbXBsZXRlZEdvYXRzLmFkZChzdG9wLmF0KTtcbiAgICAgIHRoaXMucmVkcmF3TnVtYmVyTGluZSgpO1xuICAgIH1cbiAgICBpZiAoY29ycmVjdCkge1xuICAgICAgdGhpcy5tb3ZlcyA9IE1hdGgubWF4KDAsIHRoaXMubW92ZXMgLSAxKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2ZsYWcnLCAwLjc1KTtcbiAgICAgIHRoaXMuaHVkLnNob3dUb2FzdCgnXHVEODNEXHVEQzEwIENvcnJlY3QhIC0xIE1vdmUgVHJhaWwgQm9vc3QhJywgMjQwMCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X3dyb25nJywgMC42KTtcbiAgICAgIHRoaXMuaHVkLnNob3dUb2FzdCgnXHVEODNEXHVEQzEwIE5pY2UgdHJ5ISBLZWVwIGNsaW1iaW5nIScsIDIwMDApO1xuICAgIH1cbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmh1ZC5zZXRTY3JlZW4oJ3BsYXlpbmcnKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVWaWN0b3J5KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgIHRoaXMucGxheUNsaW1iZXJBbmltKCdjbGltYmVyX2NlbGVicmF0ZScpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X3N1bW1pdCcsIDAuOCk7XG5cbiAgICBjb25zdCBzdGFycyA9XG4gICAgICB0aGlzLm1vdmVzIDw9IHRoaXMubGV2ZWwucGFyID8gMyA6IHRoaXMubW92ZXMgPD0gdGhpcy5sZXZlbC5wYXIgKyAyID8gMiA6IDE7XG5cbiAgICAvLyBVcGRhdGUgcGVyc2lzdGVudCBzYXZlXG4gICAgY29uc3QgcHJldlN0YXJzID0gdGhpcy5zYXZlLmJlc3RTdGFyc1t0aGlzLmxldmVsLmlkXSA/PyAwO1xuICAgIHRoaXMuc2F2ZS5iZXN0U3RhcnNbdGhpcy5sZXZlbC5pZF0gPSBNYXRoLm1heChwcmV2U3RhcnMsIHN0YXJzKTtcbiAgICBjb25zdCBwcmV2QmVzdE1vdmVzID0gdGhpcy5zYXZlLmJlc3RNb3Zlc1t0aGlzLmxldmVsLmlkXTtcbiAgICBpZiAoIXByZXZCZXN0TW92ZXMgfHwgdGhpcy5tb3ZlcyA8IHByZXZCZXN0TW92ZXMpIHtcbiAgICAgIHRoaXMuc2F2ZS5iZXN0TW92ZXNbdGhpcy5sZXZlbC5pZF0gPSB0aGlzLm1vdmVzO1xuICAgIH1cbiAgICB0aGlzLnNhdmUudW5sb2NrZWRQZWFrID0gTWF0aC5tYXgoXG4gICAgICB0aGlzLnNhdmUudW5sb2NrZWRQZWFrLFxuICAgICAgTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIHRoaXMubGV2ZWxJbmRleCArIDEpXG4gICAgKTtcbiAgICB0aGlzLnNhdmUudG90YWxTdW1taXRzICs9IDE7XG4gICAgdGhpcy5yZWNvbXB1dGVTY29yZSgpO1xuICAgIHBlcnNpc3RTYXZlKHRoaXMuc2F2ZSk7XG5cbiAgICB0aGlzLnNwYXduU3VtbWl0Q29uZmV0dGkodGhpcy51bml0VG9YKHRoaXMuZWxldmF0aW9uKSwgdGhpcy5ncm91bmRZIC0gNzApO1xuXG4gICAgY29uc3QgaGFzTmV4dCA9IHRoaXMubGV2ZWxJbmRleCArIDEgPCBMRVZFTFMubGVuZ3RoO1xuICAgIHRoaXMuaHVkLnNob3dWaWN0b3J5KHRoaXMubGV2ZWwsIHRoaXMubW92ZXMsIHN0YXJzLCB0aGlzLmFyY3MsIGhhc05leHQpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvbXB1dGVTY29yZSgpOiB2b2lkIHtcbiAgICBsZXQgdG90YWxTdGFycyA9IDA7XG4gICAgZm9yIChjb25zdCBzIG9mIE9iamVjdC52YWx1ZXModGhpcy5zYXZlLmJlc3RTdGFycykpIHtcbiAgICAgIHRvdGFsU3RhcnMgKz0gcztcbiAgICB9XG4gICAgdGhpcy5zY29yZSA9IHRvdGFsU3RhcnMgKiAxMDAgKyB0aGlzLnNhdmUudG90YWxTdW1taXRzICogMjU7XG4gIH1cblxuICBwcml2YXRlIHVuZG9MYXN0SnVtcCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmFjdGl2ZUp1bXAgfHwgdGhpcy5hcmNzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc2Z4X2NsaWNrJywgMC41NSk7XG4gICAgLy8gUG9wIGxhc3QgcGxheWVyIG1vdmUgKGFuZCBhbnkgY2hhaW5lZCBoYXphcmQgYXJjcyB0cmlnZ2VyZWQgYnkgaXQpXG4gICAgd2hpbGUgKHRoaXMuYXJjcy5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBwb3BwZWQgPSB0aGlzLmFyY3MucG9wKCkhO1xuICAgICAgdGhpcy5lbGV2YXRpb24gPSBwb3BwZWQuZnJvbTtcbiAgICAgIGlmIChwb3BwZWQua2luZCA9PT0gJ2p1bXAnIHx8IHBvcHBlZC5raW5kID09PSAndGVuJykge1xuICAgICAgICB0aGlzLm1vdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5tb3ZlcyAtIDEpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG4gICAgdGhpcy5yZWRyYXdBcmNzKCk7XG4gICAgdGhpcy5zeW5jQ2xpbWJlclBvc2l0aW9uKCk7XG4gICAgdGhpcy51cGRhdGVIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRUb0FuY2hvcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmFjdGl2ZUp1bXApIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3NmeF9jbGljaycsIDAuNTUpO1xuICAgIHRoaXMuZWxldmF0aW9uID0gdGhpcy5hbmNob3JFbGV2YXRpb247XG4gICAgLy8gVHJpbSBhcmNzIGJhY2sgdG8gYW5jaG9yIGVsZXZhdGlvblxuICAgIHdoaWxlICh0aGlzLmFyY3MubGVuZ3RoID4gMCAmJiB0aGlzLmFyY3NbdGhpcy5hcmNzLmxlbmd0aCAtIDFdLnRvICE9PSB0aGlzLmFuY2hvckVsZXZhdGlvbikge1xuICAgICAgdGhpcy5hcmNzLnBvcCgpO1xuICAgIH1cbiAgICB0aGlzLnJlZHJhd0FyY3MoKTtcbiAgICB0aGlzLnN5bmNDbGltYmVyUG9zaXRpb24oKTtcbiAgICB0aGlzLmh1ZC5zaG93VG9hc3QoYFx1MjY5MyBSZXR1cm5lZCB0byBBbmNob3IgJHt0aGlzLmFuY2hvckVsZXZhdGlvbn1gKTtcbiAgICB0aGlzLnVwZGF0ZUh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdBcmNzKCk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmFyY0dyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcbiAgICB0aGlzLmFyY0xhYmVsc0NvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG5cbiAgICAvLyBEcmF3IHVwIHRvIHRoZSBsYXN0IDE0IGFyY3MgY2xlYW5seSBzbyB0aGUgY2xpZmYgbmV2ZXIgZ2V0cyBjbHV0dGVyZWRcbiAgICBjb25zdCB2aXNpYmxlQXJjcyA9IHRoaXMuYXJjcy5zbGljZSgtMTQpO1xuICAgIGZvciAoY29uc3QgYXJjIG9mIHZpc2libGVBcmNzKSB7XG4gICAgICBjb25zdCB4MSA9IHRoaXMudW5pdFRvWChhcmMuZnJvbSk7XG4gICAgICBjb25zdCB4MiA9IHRoaXMudW5pdFRvWChhcmMudG8pO1xuICAgICAgY29uc3QgbWlkWCA9ICh4MSArIHgyKSAvIDI7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5hYnMoeDIgLSB4MSk7XG4gICAgICBjb25zdCBwZWFrSCA9IE1hdGgubWluKDE4NSwgTWF0aC5tYXgoNDgsIGRpc3QgKiAwLjMyKSk7XG4gICAgICBjb25zdCBjdHJsWSA9IHRoaXMuZ3JvdW5kWSAtIHBlYWtIICogMS40NTtcblxuICAgICAgLy8gRGFyayBvdXRsaW5lIGZvciBjcmlzcCBjb250cmFzdCBhZ2FpbnN0IGJyaWdodCBhbHBpbmUgc2t5XG4gICAgICB0aGlzLnN0cm9rZVF1YWRCZXppZXIoZywgeDEsIHRoaXMuZ3JvdW5kWSAtIDQsIG1pZFgsIGN0cmxZLCB4MiwgdGhpcy5ncm91bmRZIC0gNCwgOCwgMHgyYjIxMWEsIDAuOCk7XG4gICAgICB0aGlzLnN0cm9rZVF1YWRCZXppZXIoZywgeDEsIHRoaXMuZ3JvdW5kWSAtIDQsIG1pZFgsIGN0cmxZLCB4MiwgdGhpcy5ncm91bmRZIC0gNCwgNC41LCBhcmMuY29sb3IsIDEpO1xuXG4gICAgICAvLyBBcGV4IGxhYmVsIHBpbGxcbiAgICAgIGNvbnN0IGFwZXhZID0gdGhpcy5ncm91bmRZIC0gcGVha0ggKiAwLjcyIC0gMTQ7XG4gICAgICBjb25zdCBwaWxsID0gdGhpcy5jcmVhdGVXb3JsZEJhZGdlKG1pZFgsIGFwZXhZLCBhcmMubGFiZWwsIGFyYy5jb2xvciwgJyNmZmZmZmYnKTtcbiAgICAgIHRoaXMuYXJjTGFiZWxzQ29udGFpbmVyLmFkZChwaWxsKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0cm9rZVF1YWRCZXppZXIoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHgwOiBudW1iZXIsXG4gICAgeTA6IG51bWJlcixcbiAgICBjeDogbnVtYmVyLFxuICAgIGN5OiBudW1iZXIsXG4gICAgeDE6IG51bWJlcixcbiAgICB5MTogbnVtYmVyLFxuICAgIGxpbmVXaWR0aDogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgYWxwaGE6IG51bWJlcixcbiAgICBtYXhUID0gMVxuICApOiB2b2lkIHtcbiAgICBjb25zdCBzdGVwcyA9IDIyO1xuICAgIGcubGluZVN0eWxlKGxpbmVXaWR0aCwgY29sb3IsIGFscGhhKTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHgwLCB5MCk7XG4gICAgZm9yIChsZXQgaSA9IDE7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgICAgY29uc3QgdCA9IChpIC8gc3RlcHMpICogbWF4VDtcbiAgICAgIGNvbnN0IGludiA9IDEgLSB0O1xuICAgICAgY29uc3QgcHggPSBpbnYgKiBpbnYgKiB4MCArIDIgKiBpbnYgKiB0ICogY3ggKyB0ICogdCAqIHgxO1xuICAgICAgY29uc3QgcHkgPSBpbnYgKiBpbnYgKiB5MCArIDIgKiBpbnYgKiB0ICogY3kgKyB0ICogdCAqIHkxO1xuICAgICAgZy5saW5lVG8ocHgsIHB5KTtcbiAgICB9XG4gICAgZy5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ2hhbGtQdWZmKHdvcmxkWDogbnVtYmVyLCB3b3JsZFk6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICBjb25zdCBwdWZmID0gdGhpcy5hZGQuY2lyY2xlKFxuICAgICAgICB3b3JsZFggKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xMCwgMTApLFxuICAgICAgICB3b3JsZFkgKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC02LCAyKSxcbiAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigzLCA3KSxcbiAgICAgICAgMHhmZmZmZmYsXG4gICAgICAgIDAuOVxuICAgICAgKTtcbiAgICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKHB1ZmYpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogcHVmZixcbiAgICAgICAgeDogcHVmZi54ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMjQsIDI0KSxcbiAgICAgICAgeTogcHVmZi55IC0gUGhhc2VyLk1hdGguQmV0d2VlbigxMiwgMzQpLFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGU6IDEuNyxcbiAgICAgICAgZHVyYXRpb246IDM4MCxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHB1ZmYuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blN1bW1pdENvbmZldHRpKHdvcmxkWDogbnVtYmVyLCB3b3JsZFk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9ycyA9IFsweGZmZDQzYiwgMHhlZjViNDMsIDB4MjZhOTZjLCAweDJjOTJkNSwgMHhmZmZmZmZdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgICAgY29uc3QgYyA9IHRoaXMuYWRkLnJlY3RhbmdsZShcbiAgICAgICAgd29ybGRYLFxuICAgICAgICB3b3JsZFksXG4gICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oNiwgMTEpLFxuICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDYsIDExKSxcbiAgICAgICAgY29sb3JzW2kgJSBjb2xvcnMubGVuZ3RoXVxuICAgICAgKTtcbiAgICAgIHRoaXMud29ybGRDb250YWluZXIuYWRkKGMpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogYyxcbiAgICAgICAgeDogd29ybGRYICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMTUwLCAxNTApLFxuICAgICAgICB5OiB3b3JsZFkgKyBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0xMzAsIDgwKSxcbiAgICAgICAgYW5nbGU6IFBoYXNlci5NYXRoLkJldHdlZW4oLTI0MCwgMjQwKSxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIGR1cmF0aW9uOiBQaGFzZXIuTWF0aC5CZXR3ZWVuKDY1MCwgMTE1MCksXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gYy5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNDbGltYmVyUG9zaXRpb24oKTogdm9pZCB7XG4gICAgY29uc3QgeCA9IHRoaXMudW5pdFRvWCh0aGlzLmVsZXZhdGlvbik7XG4gICAgdGhpcy5jbGltYmVyLnNldFBvc2l0aW9uKHgsIHRoaXMuZ3JvdW5kWSArIDIpO1xuICAgIHRoaXMuY2xpbWJlclRhZy5zZXRQb3NpdGlvbih4LCB0aGlzLmdyb3VuZFkgLSAxMjIpO1xuICAgIHRoaXMuY2xpbWJlclRhZ1RleHQuc2V0VGV4dChTdHJpbmcodGhpcy5lbGV2YXRpb24pKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZURlc2lyZWRDYW1lcmFYKCk6IG51bWJlciB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgY2xpbWJlclggPSB0aGlzLmFjdGl2ZUp1bXBcbiAgICAgID8gUGhhc2VyLk1hdGguTGluZWFyKFxuICAgICAgICAgIHRoaXMuYWN0aXZlSnVtcC5mcm9tWCxcbiAgICAgICAgICB0aGlzLmFjdGl2ZUp1bXAudG9YLFxuICAgICAgICAgIE1hdGgubWluKDEsIHRoaXMuYWN0aXZlSnVtcC5lbGFwc2VkIC8gdGhpcy5hY3RpdmVKdW1wLmR1cmF0aW9uKVxuICAgICAgICApXG4gICAgICA6IHRoaXMudW5pdFRvWCh0aGlzLmVsZXZhdGlvbik7XG5cbiAgICAvLyBTdWJ0bGUgbG9va2FoZWFkIHRvd2FyZCB0YXJnZXQgc3VtbWl0IHNvIGtpZHMgc2VlIHVwY29taW5nIGZsYWdzICYgaGF6YXJkc1xuICAgIGNvbnN0IGxvb2tEaXIgPSBNYXRoLnNpZ24odGhpcy5sZXZlbC50YXJnZXQgLSB0aGlzLmVsZXZhdGlvbik7XG4gICAgY29uc3QgbG9va0FoZWFkID0gbG9va0RpciAqIE1hdGgubWluKDE0MCwgdyAqIDAuMTQpO1xuICAgIGNvbnN0IG1pbkNhbSA9IHRoaXMudW5pdFRvWCh0aGlzLmxldmVsLm1pbkxpbmUpIC0gdyAqIDAuMjU7XG4gICAgY29uc3QgbWF4Q2FtID0gdGhpcy51bml0VG9YKHRoaXMubGV2ZWwubWF4TGluZSkgLSB3ICogMC43NTtcbiAgICBjb25zdCBkZXNpcmVkID0gY2xpbWJlclggKyBsb29rQWhlYWQgLSB3ICogMC41O1xuICAgIGlmIChtYXhDYW0gPD0gbWluQ2FtKSByZXR1cm4gZGVzaXJlZDtcbiAgICByZXR1cm4gUGhhc2VyLk1hdGguQ2xhbXAoZGVzaXJlZCwgbWluQ2FtLCBtYXhDYW0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUNhbWVyYVgoKTogdm9pZCB7XG4gICAgdGhpcy53b3JsZENvbnRhaW5lci54ID0gLU1hdGgucm91bmQodGhpcy5jYW1lcmFYKTtcbiAgICB0aGlzLnNreVRpbGUudGlsZVBvc2l0aW9uWCA9IHRoaXMuY2FtZXJhWCAqIDAuMDg7XG4gICAgdGhpcy5yaWRnZXNUaWxlLnRpbGVQb3NpdGlvblggPSB0aGlzLmNhbWVyYVggKiAwLjI4O1xuICAgIHRoaXMuY2xpZmZUaWxlLnRpbGVQb3NpdGlvblggPSB0aGlzLmNhbWVyYVg7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUh1ZCgpOiB2b2lkIHtcbiAgICBjb25zdCB3aW5kID0gdGhpcy5nZXRDdXJyZW50V2luZE1hZ25pdHVkZSgpO1xuICAgIHRoaXMuaHVkLnVwZGF0ZUh1ZChcbiAgICAgIHRoaXMubGV2ZWwsXG4gICAgICB0aGlzLmVsZXZhdGlvbixcbiAgICAgIHRoaXMubW92ZXMsXG4gICAgICBCb29sZWFuKHRoaXMuYWN0aXZlSnVtcCksXG4gICAgICB3aW5kXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RlcFNpbXVsYXRpb24oZHRTZWM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMud2luZEFuaW1UaW1lICs9IGR0U2VjO1xuXG4gICAgLy8gR2VudGxlIHBvcnRhbCBzd2F5XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMucHJvcHMucG9ydGFscykge1xuICAgICAgcC5zcHJpdGUueSA9IHRoaXMuZ3JvdW5kWSArIDQgKyBNYXRoLnNpbih0aGlzLndpbmRBbmltVGltZSAqIDMuMikgKiAzO1xuICAgIH1cblxuICAgIC8vIEFjdGl2ZSBqdW1wIHBhcmFib2xpYyBhbmltYXRpb25cbiAgICBpZiAodGhpcy5hY3RpdmVKdW1wKSB7XG4gICAgICBjb25zdCBqID0gdGhpcy5hY3RpdmVKdW1wO1xuICAgICAgai5lbGFwc2VkICs9IGR0U2VjO1xuICAgICAgY29uc3QgdCA9IE1hdGgubWluKDEsIGouZWxhcHNlZCAvIGouZHVyYXRpb24pO1xuICAgICAgY29uc3QgZWFzZVQgPSB0IDwgMC41ID8gMiAqIHQgKiB0IDogMSAtIE1hdGgucG93KC0yICogdCArIDIsIDIpIC8gMjtcbiAgICAgIGNvbnN0IGN1clggPSBQaGFzZXIuTWF0aC5MaW5lYXIoai5mcm9tWCwgai50b1gsIGVhc2VUKTtcbiAgICAgIGNvbnN0IGFyY1kgPSBNYXRoLnNpbih0ICogTWF0aC5QSSkgKiBqLnBlYWtIZWlnaHQ7XG4gICAgICBjb25zdCBjdXJZID0gdGhpcy5ncm91bmRZICsgMiAtIGFyY1k7XG5cbiAgICAgIHRoaXMuY2xpbWJlci5zZXRQb3NpdGlvbihjdXJYLCBjdXJZKTtcbiAgICAgIHRoaXMuY2xpbWJlclRhZy5zZXRQb3NpdGlvbihjdXJYLCBjdXJZIC0gMTIyKTtcbiAgICAgIGNvbnN0IGFwcHJveEVsZXYgPSBNYXRoLnJvdW5kKFBoYXNlci5NYXRoLkxpbmVhcihqLmZyb20sIGoudG8sIGVhc2VUKSk7XG4gICAgICB0aGlzLmNsaW1iZXJUYWdUZXh0LnNldFRleHQoU3RyaW5nKGFwcHJveEVsZXYpKTtcblxuICAgICAgLy8gRHJhdyBsaXZlIGdyb3dpbmcganVtcCBhcmMgdHJhaWwgJiBzcHJpbmd5IHJvcGVcbiAgICAgIHRoaXMucm9wZUdyYXBoaWNzLmNsZWFyKCk7XG4gICAgICBjb25zdCBtaWRYID0gKGouZnJvbVggKyBqLnRvWCkgLyAyO1xuICAgICAgY29uc3QgY3RybFkgPSB0aGlzLmdyb3VuZFkgLSBqLnBlYWtIZWlnaHQgKiAxLjQ1O1xuICAgICAgdGhpcy5zdHJva2VRdWFkQmV6aWVyKFxuICAgICAgICB0aGlzLnJvcGVHcmFwaGljcyxcbiAgICAgICAgai5mcm9tWCxcbiAgICAgICAgdGhpcy5ncm91bmRZIC0gNCxcbiAgICAgICAgbWlkWCxcbiAgICAgICAgY3RybFksXG4gICAgICAgIGoudG9YLFxuICAgICAgICB0aGlzLmdyb3VuZFkgLSA0LFxuICAgICAgICA3LFxuICAgICAgICAweDJiMjExYSxcbiAgICAgICAgMC43NSxcbiAgICAgICAgZWFzZVRcbiAgICAgICk7XG4gICAgICB0aGlzLnN0cm9rZVF1YWRCZXppZXIoXG4gICAgICAgIHRoaXMucm9wZUdyYXBoaWNzLFxuICAgICAgICBqLmZyb21YLFxuICAgICAgICB0aGlzLmdyb3VuZFkgLSA0LFxuICAgICAgICBtaWRYLFxuICAgICAgICBjdHJsWSxcbiAgICAgICAgai50b1gsXG4gICAgICAgIHRoaXMuZ3JvdW5kWSAtIDQsXG4gICAgICAgIDQsXG4gICAgICAgIGouY29sb3IsXG4gICAgICAgIDEsXG4gICAgICAgIGVhc2VUXG4gICAgICApO1xuXG4gICAgICBpZiAodCA+PSAxKSB7XG4gICAgICAgIHRoaXMuZmluaXNoQWN0aXZlSnVtcCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFNtb290aCBjYW1lcmEgZm9sbG93XG4gICAgdGhpcy5jYW1lcmFUYXJnZXRYID0gdGhpcy5jb21wdXRlRGVzaXJlZENhbWVyYVgoKTtcbiAgICBjb25zdCBsZXJwQWxwaGEgPSAxIC0gTWF0aC5leHAoLTcgKiBkdFNlYyk7XG4gICAgdGhpcy5jYW1lcmFYID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuY2FtZXJhWCwgdGhpcy5jYW1lcmFUYXJnZXRYLCBsZXJwQWxwaGEpO1xuICAgIHRoaXMuYXBwbHlDYW1lcmFYKCk7XG5cbiAgICAvLyBIYXJkd2FyZSBnYW1lcGFkIHN1cHBvcnRcbiAgICB0aGlzLnBvbGxHYW1lcGFkKCk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxHYW1lcGFkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuYWN0aXZlSnVtcCkgcmV0dXJuO1xuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGNvbnN0IHBhZCA9IHBhZHNbMF07XG4gICAgaWYgKCFwYWQpIHJldHVybjtcbiAgICBjb25zdCBwcmVzc2VkID0gcGFkLmJ1dHRvbnMubWFwKChiKSA9PiBiLnByZXNzZWQpO1xuICAgIGNvbnN0IGp1c3RQcmVzc2VkID0gKGlkeDogbnVtYmVyKSA9PiBwcmVzc2VkW2lkeF0gJiYgIXRoaXMubGFzdEdhbWVwYWRCdXR0b25zW2lkeF07XG5cbiAgICBpZiAoanVzdFByZXNzZWQoMCkpIHRoaXMucGVyZm9ybUp1bXAoMSwgJ2p1bXAnKTsgLy8gQSAtPiArMVxuICAgIGVsc2UgaWYgKGp1c3RQcmVzc2VkKDIpKSB0aGlzLnBlcmZvcm1KdW1wKDUsICdqdW1wJyk7IC8vIFggLT4gKzVcbiAgICBlbHNlIGlmIChqdXN0UHJlc3NlZCgzKSkgdGhpcy5wZXJmb3JtSnVtcCgxMCwgJ2p1bXAnKTsgLy8gWSAtPiArMTBcbiAgICBlbHNlIGlmIChqdXN0UHJlc3NlZCgxKSkgdGhpcy51bmRvTGFzdEp1bXAoKTsgLy8gQiAtPiBVbmRvXG4gICAgZWxzZSBpZiAoanVzdFByZXNzZWQoMTUpKSB0aGlzLnBlcmZvcm1KdW1wKDEwLCAnanVtcCcpOyAvLyBELXBhZCBSaWdodFxuICAgIGVsc2UgaWYgKGp1c3RQcmVzc2VkKDE0KSkgdGhpcy5wZXJmb3JtSnVtcCgtMTAsICdqdW1wJyk7IC8vIEQtcGFkIExlZnRcbiAgICBlbHNlIGlmIChqdXN0UHJlc3NlZCgxMikpIHRoaXMucGVyZm9ybUp1bXAoMSwgJ2p1bXAnKTsgLy8gRC1wYWQgVXBcbiAgICBlbHNlIGlmIChqdXN0UHJlc3NlZCgxMykpIHRoaXMucGVyZm9ybUp1bXAoLTEsICdqdW1wJyk7IC8vIEQtcGFkIERvd25cblxuICAgIHRoaXMubGFzdEdhbWVwYWRCdXR0b25zID0gcHJlc3NlZDtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHRTZWMgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHRTZWMpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRTbmFwc2hvdCgpOiBHYW1lU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIGxldmVsSW5kZXg6IHRoaXMubGV2ZWxJbmRleCxcbiAgICAgIGxldmVsTmFtZTogdGhpcy5sZXZlbC5uYW1lLFxuICAgICAgZWxldmF0aW9uOiB0aGlzLmVsZXZhdGlvbixcbiAgICAgIHRhcmdldDogdGhpcy5sZXZlbC50YXJnZXQsXG4gICAgICBtb3ZlczogdGhpcy5tb3ZlcyxcbiAgICAgIHBhcjogdGhpcy5sZXZlbC5wYXIsXG4gICAgICBhbmNob3I6IHRoaXMuYW5jaG9yRWxldmF0aW9uLFxuICAgICAgaXNKdW1waW5nOiBCb29sZWFuKHRoaXMuYWN0aXZlSnVtcCksXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTWF0aC5yb3VuZCh0aGlzLmNsaW1iZXIueCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5jbGltYmVyLnkpLFxuICAgICAgICBlbGV2YXRpb246IHRoaXMuZWxldmF0aW9uLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBleHBvc2VHYW1lSGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNjZW5lID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpOiBHYW1lU25hcHNob3Qge1xuICAgICAgICByZXR1cm4gc2NlbmUuZ2V0U25hcHNob3QoKTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5jZWlsKHNlY29uZHMgLyAoMSAvIDYwKSkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICAgIHNjZW5lLnNjZW5lLnBhdXNlKCk7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCk6IHZvaWQge1xuICAgICAgICBzY2VuZS5zY2VuZS5yZXN1bWUoKTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUobGV2ZWxJbmRleCA9IDApOiB2b2lkIHtcbiAgICAgICAgc2NlbmUuc3RhcnRMZXZlbChsZXZlbEluZGV4LCB0cnVlKTtcbiAgICAgIH0sXG4gICAgICBqdW1wKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgc2NlbmUucGVyZm9ybUp1bXAoZGVsdGEsICdqdW1wJyk7XG4gICAgICB9LFxuICAgICAgc2VsZWN0TGV2ZWwobGV2ZWxJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIHNjZW5lLnN0YXJ0TGV2ZWwobGV2ZWxJbmRleCwgdHJ1ZSk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3NmeF9qdW1wJ1xuICB8ICdzZnhfanVtcF9iYWNrJ1xuICB8ICdzZnhfbGFuZCdcbiAgfCAnc2Z4X2ZsYWcnXG4gIHwgJ3NmeF9pY2UnXG4gIHwgJ3NmeF93aW5kJ1xuICB8ICdzZnhfcG9ydGFsJ1xuICB8ICdzZnhfYnJpZGdlJ1xuICB8ICdzZnhfZ29hdCdcbiAgfCAnc2Z4X3N1bW1pdCdcbiAgfCAnc2Z4X2NsaWNrJ1xuICB8ICdzZnhfd3JvbmcnO1xuXG5leHBvcnQgY2xhc3MgQXVkaW9NYW5hZ2VyIHtcbiAgcHJpdmF0ZSBzb3VuZDogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZE1hbmFnZXI7XG4gIHByaXZhdGUgYmdtPzogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZDtcbiAgcHJpdmF0ZSBtdXRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVubG9ja2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IFBoYXNlci5TY2VuZSwgaW5pdGlhbE11dGVkOiBib29sZWFuKSB7XG4gICAgdGhpcy5zb3VuZCA9IHNjZW5lLnNvdW5kO1xuICAgIHRoaXMubXV0ZWQgPSBpbml0aWFsTXV0ZWQ7XG4gICAgdGhpcy5zb3VuZC5tdXRlID0gaW5pdGlhbE11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIGNvbnN0IG1nciA9IHRoaXMuc291bmQgYXMgUGhhc2VyLlNvdW5kLldlYkF1ZGlvU291bmRNYW5hZ2VyO1xuICAgIGlmIChtZ3IuY29udGV4dCAmJiBtZ3IuY29udGV4dC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHZvaWQgbWdyLmNvbnRleHQucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtICYmIHRoaXMuc291bmQuZ2FtZS5jYWNoZS5hdWRpby5leGlzdHMoJ2JnbV9hZHZlbnR1cmUnKSkge1xuICAgICAgdGhpcy5iZ20gPSB0aGlzLnNvdW5kLmFkZCgnYmdtX2FkdmVudHVyZScsIHtcbiAgICAgICAgbG9vcDogdHJ1ZSxcbiAgICAgICAgdm9sdW1lOiAwLjI4LFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICh0aGlzLmJnbSAmJiAhdGhpcy5iZ20uaXNQbGF5aW5nICYmICF0aGlzLm11dGVkKSB7XG4gICAgICB0cnkge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgLy8gQXV0b3BsYXkgbWF5IHN0aWxsIGJlIGdhdGVkIHVudGlsIG5leHQgcG9pbnRlciBldmVudFxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2Z4KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjY1KTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc291bmQuZ2FtZS5jYWNoZS5hdWRpby5leGlzdHMoa2V5KSkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICB0aGlzLnNvdW5kLnBsYXkoa2V5LCB7IHZvbHVtZSB9KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBXZWJBdWRpbyB0cmFuc2llbnQgZXJyb3JzXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZTtcbiAgICB0aGlzLnNvdW5kLm11dGUgPSBtdXRlO1xuICAgIGlmICghbXV0ZSAmJiB0aGlzLnVubG9ja2VkICYmIHRoaXMuYmdtICYmICF0aGlzLmJnbS5pc1BsYXlpbmcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBJZ25vcmVcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyBkZXN0cm95KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmJnbSkge1xuICAgICAgdGhpcy5iZ20uc3RvcCgpO1xuICAgICAgdGhpcy5iZ20uZGVzdHJveSgpO1xuICAgICAgdGhpcy5iZ20gPSB1bmRlZmluZWQ7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgTGV2ZWxDb25maWcgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IExFVkVMUzogTGV2ZWxDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAwLFxuICAgIG5hbWU6ICdQZWFrIDE6IFBpbmUgVHJhaWwnLFxuICAgIGdyYWRlTGFiZWw6ICdHcmFkZSAxIFx1MjAyMiBNYWtpbmcgVGVucycsXG4gICAgc3RhcnQ6IDE0LFxuICAgIHRhcmdldDogNDcsXG4gICAgbWluTGluZTogMCxcbiAgICBtYXhMaW5lOiA2MCxcbiAgICBwYXI6IDYsXG4gICAgYWxsb3dIdW5kcmVkczogZmFsc2UsXG4gICAgYW5jaG9yczogWzMwXSxcbiAgICBpY2VQYXRjaGVzOiBbXSxcbiAgICB3aW5kWm9uZXM6IFtdLFxuICAgIHBvcnRhbHM6IFtdLFxuICAgIHJvcGVCcmlkZ2VzOiBbXSxcbiAgICBnb2F0U3RvcHM6IFtcbiAgICAgIHtcbiAgICAgICAgYXQ6IDIwLFxuICAgICAgICBxdWVzdGlvbjogJzIwICsgMTUgPSA/JyxcbiAgICAgICAgYW5zd2VyOiAzNSxcbiAgICAgICAgY2hvaWNlczogWzMwLCAzNSwgNDVdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDEsXG4gICAgbmFtZTogJ1BlYWsgMjogRnJvc3R5IFJpZGdlJyxcbiAgICBncmFkZUxhYmVsOiAnR3JhZGUgMS8yIFx1MjAyMiBJY3kgTGVkZ2VzJyxcbiAgICBzdGFydDogMjMsXG4gICAgdGFyZ2V0OiA2OCxcbiAgICBtaW5MaW5lOiAxMCxcbiAgICBtYXhMaW5lOiA4NSxcbiAgICBwYXI6IDYsXG4gICAgYWxsb3dIdW5kcmVkczogZmFsc2UsXG4gICAgYW5jaG9yczogWzUwXSxcbiAgICBpY2VQYXRjaGVzOiBbXG4gICAgICB7IGZyb206IDM2LCB0bzogNDEsIHNsaWRlRGVsdGE6IDIgfSxcbiAgICBdLFxuICAgIHdpbmRab25lczogW10sXG4gICAgcG9ydGFsczogW10sXG4gICAgcm9wZUJyaWRnZXM6IFtdLFxuICAgIGdvYXRTdG9wczogW1xuICAgICAge1xuICAgICAgICBhdDogNTAsXG4gICAgICAgIHF1ZXN0aW9uOiAnNTAgKyAxOCA9ID8nLFxuICAgICAgICBhbnN3ZXI6IDY4LFxuICAgICAgICBjaG9pY2VzOiBbNTgsIDY4LCA3OF0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBuYW1lOiAnUGVhayAzOiBCcmVlenkgQmx1ZmYnLFxuICAgIGdyYWRlTGFiZWw6ICdHcmFkZSAyIFx1MjAyMiBXaW5kICYgQnJpZGdlcycsXG4gICAgc3RhcnQ6IDE4LFxuICAgIHRhcmdldDogOTQsXG4gICAgbWluTGluZTogMTAsXG4gICAgbWF4TGluZTogMTEwLFxuICAgIHBhcjogOSxcbiAgICBhbGxvd0h1bmRyZWRzOiBmYWxzZSxcbiAgICBhbmNob3JzOiBbNTBdLFxuICAgIGljZVBhdGNoZXM6IFtdLFxuICAgIHdpbmRab25lczogW1xuICAgICAgeyBmcm9tOiA0MCwgdG86IDY1LCBtYWduaXR1ZGVzOiBbMiwgLTJdIH0sXG4gICAgXSxcbiAgICBwb3J0YWxzOiBbXSxcbiAgICByb3BlQnJpZGdlczogW1xuICAgICAgeyBmcm9tOiA3MiwgdG86IDc2LCBzbGlkZUJhY2s6IC0xMCB9LFxuICAgIF0sXG4gICAgZ29hdFN0b3BzOiBbXG4gICAgICB7XG4gICAgICAgIGF0OiA1MCxcbiAgICAgICAgcXVlc3Rpb246ICc5NCAtIDEwID0gPycsXG4gICAgICAgIGFuc3dlcjogODQsXG4gICAgICAgIGNob2ljZXM6IFs3NCwgODQsIDkzXSxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIG5hbWU6ICdQZWFrIDQ6IENhbnlvbiBEZXNjZW50JyxcbiAgICBncmFkZUxhYmVsOiAnR3JhZGUgMiBcdTIwMjIgU3VidHJhY3Rpb24gVHJhaWwnLFxuICAgIHN0YXJ0OiA4NixcbiAgICB0YXJnZXQ6IDI5LFxuICAgIG1pbkxpbmU6IDEwLFxuICAgIG1heExpbmU6IDEwMCxcbiAgICBwYXI6IDcsXG4gICAgYWxsb3dIdW5kcmVkczogZmFsc2UsXG4gICAgYW5jaG9yczogWzUwXSxcbiAgICBpY2VQYXRjaGVzOiBbXG4gICAgICB7IGZyb206IDYxLCB0bzogNjUsIHNsaWRlRGVsdGE6IC0yIH0sXG4gICAgXSxcbiAgICB3aW5kWm9uZXM6IFtdLFxuICAgIHBvcnRhbHM6IFtcbiAgICAgIHsgYXQ6IDcwLCBkZWx0YTogLTIwLCBsYWJlbDogJy0yMCcgfSxcbiAgICBdLFxuICAgIHJvcGVCcmlkZ2VzOiBbXSxcbiAgICBnb2F0U3RvcHM6IFtcbiAgICAgIHtcbiAgICAgICAgYXQ6IDUwLFxuICAgICAgICBxdWVzdGlvbjogJzUwIC0gMjEgPSA/JyxcbiAgICAgICAgYW5zd2VyOiAyOSxcbiAgICAgICAgY2hvaWNlczogWzIxLCAyOSwgMzFdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgbmFtZTogJ1BlYWsgNTogU2t5d2FyZCBTcGlyZScsXG4gICAgZ3JhZGVMYWJlbDogJ0dyYWRlIDIgXHUyMDIyIEp1bXAgYnkgMTAwcycsXG4gICAgc3RhcnQ6IDM1LFxuICAgIHRhcmdldDogMjY4LFxuICAgIG1pbkxpbmU6IDAsXG4gICAgbWF4TGluZTogMzAwLFxuICAgIHBhcjogOCxcbiAgICBhbGxvd0h1bmRyZWRzOiB0cnVlLFxuICAgIGFuY2hvcnM6IFsxNDAsIDI0MF0sXG4gICAgaWNlUGF0Y2hlczogW1xuICAgICAgeyBmcm9tOiAxMDUsIHRvOiAxMTIsIHNsaWRlRGVsdGE6IDMgfSxcbiAgICBdLFxuICAgIHdpbmRab25lczogW1xuICAgICAgeyBmcm9tOiAxNzAsIHRvOiAyMjAsIG1hZ25pdHVkZXM6IFsyLCAtMV0gfSxcbiAgICBdLFxuICAgIHBvcnRhbHM6IFtcbiAgICAgIHsgYXQ6IDE0MCwgZGVsdGE6IDIwLCBsYWJlbDogJysyMCcgfSxcbiAgICBdLFxuICAgIHJvcGVCcmlkZ2VzOiBbXSxcbiAgICBnb2F0U3RvcHM6IFtcbiAgICAgIHtcbiAgICAgICAgYXQ6IDI0MCxcbiAgICAgICAgcXVlc3Rpb246ICcyNDAgKyAyOCA9ID8nLFxuICAgICAgICBhbnN3ZXI6IDI2OCxcbiAgICAgICAgY2hvaWNlczogWzI1OCwgMjY4LCAyNzhdLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDUsXG4gICAgbmFtZTogJ1BlYWsgNjogU3VtbWl0IG9mIENoYW1waW9ucycsXG4gICAgZ3JhZGVMYWJlbDogJ0dyYWRlIDIgXHUyMDIyIE1hc3RlciBDbGltYicsXG4gICAgc3RhcnQ6IDEyNSxcbiAgICB0YXJnZXQ6IDM4NCxcbiAgICBtaW5MaW5lOiAxMDAsXG4gICAgbWF4TGluZTogNDUwLFxuICAgIHBhcjogOCxcbiAgICBhbGxvd0h1bmRyZWRzOiB0cnVlLFxuICAgIGFuY2hvcnM6IFsyMjUsIDMyNV0sXG4gICAgaWNlUGF0Y2hlczogW1xuICAgICAgeyBmcm9tOiAzNTgsIHRvOiAzNjUsIHNsaWRlRGVsdGE6IDIgfSxcbiAgICBdLFxuICAgIHdpbmRab25lczogW1xuICAgICAgeyBmcm9tOiAyNzUsIHRvOiAzMjAsIG1hZ25pdHVkZXM6IFszLCAtMl0gfSxcbiAgICBdLFxuICAgIHBvcnRhbHM6IFtcbiAgICAgIHsgYXQ6IDIyNSwgZGVsdGE6IDUwLCBsYWJlbDogJys1MCcgfSxcbiAgICBdLFxuICAgIHJvcGVCcmlkZ2VzOiBbXG4gICAgICB7IGZyb206IDM0MCwgdG86IDM0OCwgc2xpZGVCYWNrOiAtMTUgfSxcbiAgICBdLFxuICAgIGdvYXRTdG9wczogW1xuICAgICAge1xuICAgICAgICBhdDogMzI1LFxuICAgICAgICBxdWVzdGlvbjogJzQyNSAtIDQxID0gPycsXG4gICAgICAgIGFuc3dlcjogMzg0LFxuICAgICAgICBjaG9pY2VzOiBbMzc0LCAzODQsIDM5NF0sXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG5dO1xuIiwgImltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3N1bW1pdF9qdW1wX21hdGhfdjEnO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgdW5sb2NrZWRQZWFrOiAwLFxuICBiZXN0U3RhcnM6IHt9LFxuICBiZXN0TW92ZXM6IHt9LFxuICBtdXRlZDogZmFsc2UsXG4gIHRvdGFsU3VtbWl0czogMCxcbn07XG5cbmNvbnN0IG1lbUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHVua25vd24+KCk7XG5cbmZ1bmN0aW9uIHNhbml0aXplU2F2ZShyYXc6IHVua25vd24pOiBTYXZlRGF0YSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICB9XG4gIGNvbnN0IG9iaiA9IHJhdyBhcyBQYXJ0aWFsPFNhdmVEYXRhPjtcbiAgY29uc3QgYmVzdFN0YXJzOiBSZWNvcmQ8bnVtYmVyLCBudW1iZXI+ID0ge307XG4gIGlmIChvYmouYmVzdFN0YXJzICYmIHR5cGVvZiBvYmouYmVzdFN0YXJzID09PSAnb2JqZWN0Jykge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKG9iai5iZXN0U3RhcnMpKSB7XG4gICAgICBjb25zdCBpZCA9IE51bWJlcihrKTtcbiAgICAgIGNvbnN0IHZhbCA9IE51bWJlcih2KTtcbiAgICAgIGlmIChOdW1iZXIuaXNGaW5pdGUoaWQpICYmIE51bWJlci5pc0Zpbml0ZSh2YWwpKSB7XG4gICAgICAgIGJlc3RTdGFyc1tpZF0gPSBNYXRoLm1heCgwLCBNYXRoLm1pbigzLCBNYXRoLnJvdW5kKHZhbCkpKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgY29uc3QgYmVzdE1vdmVzOiBSZWNvcmQ8bnVtYmVyLCBudW1iZXI+ID0ge307XG4gIGlmIChvYmouYmVzdE1vdmVzICYmIHR5cGVvZiBvYmouYmVzdE1vdmVzID09PSAnb2JqZWN0Jykge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKG9iai5iZXN0TW92ZXMpKSB7XG4gICAgICBjb25zdCBpZCA9IE51bWJlcihrKTtcbiAgICAgIGNvbnN0IHZhbCA9IE51bWJlcih2KTtcbiAgICAgIGlmIChOdW1iZXIuaXNGaW5pdGUoaWQpICYmIE51bWJlci5pc0Zpbml0ZSh2YWwpICYmIHZhbCA+IDApIHtcbiAgICAgICAgYmVzdE1vdmVzW2lkXSA9IE1hdGgucm91bmQodmFsKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIHVubG9ja2VkUGVhazogTnVtYmVyLmlzRmluaXRlKG9iai51bmxvY2tlZFBlYWspID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oNSwgTWF0aC5mbG9vcihvYmoudW5sb2NrZWRQZWFrISkpKSA6IDAsXG4gICAgYmVzdFN0YXJzLFxuICAgIGJlc3RNb3ZlcyxcbiAgICBtdXRlZDogQm9vbGVhbihvYmoubXV0ZWQpLFxuICAgIHRvdGFsU3VtbWl0czogTnVtYmVyLmlzRmluaXRlKG9iai50b3RhbFN1bW1pdHMpID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihvYmoudG90YWxTdW1taXRzISkpIDogMCxcbiAgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByYXcgPSBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgICBzdG9yYWdlLmdldChTQVZFX0tFWSwgbnVsbCksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgICByZXR1cm4gc2FuaXRpemVTYXZlKHJhdyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3U3RyID0gd2luZG93LmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShTQVZFX0tFWSk7XG4gICAgaWYgKHJhd1N0cikgcmV0dXJuIHNhbml0aXplU2F2ZShKU09OLnBhcnNlKHJhd1N0cikpO1xuICB9IGNhdGNoIHtcbiAgICBjb25zdCBtZW0gPSBtZW1GYWxsYmFjay5nZXQoU0FWRV9LRVkpO1xuICAgIGlmIChtZW0pIHJldHVybiBzYW5pdGl6ZVNhdmUobWVtKTtcbiAgfVxuICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBwZXJzaXN0U2F2ZShkYXRhOiBTYXZlRGF0YSk6IHZvaWQge1xuICBjb25zdCBjbGVhbiA9IHNhbml0aXplU2F2ZShkYXRhKTtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHZvaWQgc3RvcmFnZS5zZXQoU0FWRV9LRVksIGNsZWFuKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgcmV0dXJuO1xuICB9XG4gIG1lbUZhbGxiYWNrLnNldChTQVZFX0tFWSwgY2xlYW4pO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oU0FWRV9LRVksIEpTT04uc3RyaW5naWZ5KGNsZWFuKSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgZmFsbGJhY2sgYWxyZWFkeSBzYXZlZCBpbiBtZW1vcnlcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShnZXRTdGF0ZTogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoXG4gICAgICAoKSA9PiAoe1xuICAgICAgICBbU0FWRV9LRVldOiBzYW5pdGl6ZVNhdmUoZ2V0U3RhdGUoKSksXG4gICAgICB9KSxcbiAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICk7XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuIiwgImltcG9ydCB7IExFVkVMUyB9IGZyb20gJy4uL2xldmVscyc7XG5pbXBvcnQgeyBHb2F0U3RvcCwgSnVtcEFyY1JlY29yZCwgTGV2ZWxDb25maWcsIFNhdmVEYXRhLCBTY3JlZW5TdGF0ZSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBIdWRDYWxsYmFja3Mge1xuICBvblN0YXJ0UGVhazogKGxldmVsSW5kZXg6IG51bWJlcikgPT4gdm9pZDtcbiAgb25KdW1wOiAoZGVsdGE6IG51bWJlciwgaXNCZW5jaFRlbj86IGJvb2xlYW4pID0+IHZvaWQ7XG4gIG9uVW5kbzogKCkgPT4gdm9pZDtcbiAgb25SZXNldEFuY2hvcjogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvbk9wZW5UaXRsZTogKCkgPT4gdm9pZDtcbiAgb25RdWl6QW5zd2VyOiAoY29ycmVjdDogYm9vbGVhbikgPT4gdm9pZDtcbiAgb25SZXBsYXk6ICgpID0+IHZvaWQ7XG4gIG9uTmV4dFBlYWs6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBjYjogSHVkQ2FsbGJhY2tzO1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRpdGxlUGVha1BpbGxzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLXBlYWstcGlsbHMnKSE7XG5cbiAgcHJpdmF0ZSBodWRUb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXRvcCcpITtcbiAgcHJpdmF0ZSBqdW1wRG9jayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdqdW1wLWRvY2snKSE7XG4gIHByaXZhdGUgYnRuUGVha1NlbGVjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcGVhay1zZWxlY3QnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBodWRDdXJyZW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jdXJyZW50JykhO1xuICBwcml2YXRlIGh1ZFRhcmdldCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGFyZ2V0JykhO1xuICBwcml2YXRlIGh1ZE1vdmVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1tb3ZlcycpITtcbiAgcHJpdmF0ZSBidG5VbmRvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi11bmRvJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuQW5jaG9yID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1hbmNob3InKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBtaW5pTWluID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pbmktbWluJykhO1xuICBwcml2YXRlIG1pbmlNYXggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWluaS1tYXgnKSE7XG4gIHByaXZhdGUgbWluaUZpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWluaS1maWxsJykhO1xuICBwcml2YXRlIG1pbmlNYXJrZXJzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pbmktbWFya2VycycpITtcbiAgcHJpdmF0ZSBtaW5pVGFyZ2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21pbmktdGFyZ2V0JykhO1xuICBwcml2YXRlIG1pbmlQbGF5ZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbWluaS1wbGF5ZXInKSE7XG5cbiAgcHJpdmF0ZSB3aW5kQmFubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dpbmQtYmFubmVyJykhO1xuICBwcml2YXRlIGV2ZW50VG9hc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZXZlbnQtdG9hc3QnKSE7XG5cbiAgcHJpdmF0ZSBidG5OZWcxMDAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5lZy0xMDAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5Qb3MxMDAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBvcy0xMDAnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5CZW5jaFRlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYmVuY2gtdGVuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdGVuTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGVuLWxhYmVsJykhO1xuICBwcml2YXRlIHRlblN1YiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0ZW4tc3ViJykhO1xuICBwcml2YXRlIGp1bXBCdXR0b25zOiBIVE1MQnV0dG9uRWxlbWVudFtdID0gW107XG5cbiAgcHJpdmF0ZSBxdWl6TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncXVpei1tb2RhbCcpITtcbiAgcHJpdmF0ZSBxdWl6UXVlc3Rpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncXVpei1xdWVzdGlvbicpITtcbiAgcHJpdmF0ZSBxdWl6Q2hvaWNlcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdxdWl6LWNob2ljZXMnKSE7XG5cbiAgcHJpdmF0ZSB2aWN0b3J5TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1tb2RhbCcpITtcbiAgcHJpdmF0ZSB2aWN0b3J5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS10aXRsZScpITtcbiAgcHJpdmF0ZSB2aWN0b3J5U3RhcnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1zdGFycycpITtcbiAgcHJpdmF0ZSB2aWN0b3J5U3RhdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1zdGF0cycpITtcbiAgcHJpdmF0ZSB2aWN0b3J5RGVjb21wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpY3RvcnktZGVjb21wJykhO1xuICBwcml2YXRlIGJ0blJlcGxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTmV4dFBlYWsgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtcGVhaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgc2VsZWN0ZWRUaXRsZVBlYWsgPSAwO1xuICBwcml2YXRlIGN1cnJlbnRCZW5jaERlbHRhID0gMDtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVyPzogbnVtYmVyO1xuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIGtleUxpc3RlbmVyOiAoZTogS2V5Ym9hcmRFdmVudCkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcihjYWxsYmFja3M6IEh1ZENhbGxiYWNrcykge1xuICAgIHRoaXMuY2IgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5qdW1wQnV0dG9ucyA9IEFycmF5LmZyb20oZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJyNqdW1wLWRvY2sgLmp1bXAtYnRuJykpO1xuXG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmJ0blN0YXJ0LmRpc2FibGVkKSByZXR1cm47XG4gICAgICB0aGlzLmNiLm9uU3RhcnRQZWFrKHRoaXMuc2VsZWN0ZWRUaXRsZVBlYWspO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QZWFrU2VsZWN0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbk9wZW5UaXRsZSgpKTtcbiAgICB0aGlzLmJ0blVuZG8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uVW5kbygpKTtcbiAgICB0aGlzLmJ0bkFuY2hvci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25SZXNldEFuY2hvcigpKTtcbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNiLm9uVG9nZ2xlTXV0ZSgpKTtcbiAgICB0aGlzLmJ0blJlcGxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25SZXBsYXkoKSk7XG4gICAgdGhpcy5idG5OZXh0UGVhay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2Iub25OZXh0UGVhaygpKTtcblxuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMuanVtcEJ1dHRvbnMpIHtcbiAgICAgIGNvbnN0IGRlbHRhQXR0ciA9IGJ0bi5nZXRBdHRyaWJ1dGUoJ2RhdGEtZGVsdGEnKTtcbiAgICAgIGlmIChkZWx0YUF0dHIgIT09IG51bGwpIHtcbiAgICAgICAgY29uc3QgZGVsdGEgPSBOdW1iZXIoZGVsdGFBdHRyKTtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYi5vbkp1bXAoZGVsdGEsIGZhbHNlKSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5idG5CZW5jaFRlbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmN1cnJlbnRCZW5jaERlbHRhICE9PSAwKSB7XG4gICAgICAgIHRoaXMuY2Iub25KdW1wKHRoaXMuY3VycmVudEJlbmNoRGVsdGEsIHRydWUpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5rZXlMaXN0ZW5lciA9IChlOiBLZXlib2FyZEV2ZW50KSA9PiB0aGlzLmhhbmRsZUtleURvd24oZSk7XG4gICAgd2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLmtleUxpc3RlbmVyKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRSZWFkeShzYXZlOiBTYXZlRGF0YSwgYWN0aXZlUGVhazogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RlZFRpdGxlUGVhayA9IGFjdGl2ZVBlYWs7XG4gICAgdGhpcy5idG5TdGFydC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMuYnRuU3RhcnQudGV4dENvbnRlbnQgPSAnU1RBUlQgQ0xJTUInO1xuICAgIHRoaXMucmVuZGVyUGVha1BpbGxzKHNhdmUpO1xuICAgIHRoaXMuc2V0TXV0ZWQoc2F2ZS5tdXRlZCk7XG4gIH1cblxuICBwdWJsaWMgcmVuZGVyUGVha1BpbGxzKHNhdmU6IFNhdmVEYXRhKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZVBlYWtQaWxscy5pbm5lckhUTUwgPSAnJztcbiAgICBMRVZFTFMuZm9yRWFjaCgobHZsLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHBpbGwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIHBpbGwuY2xhc3NOYW1lID0gJ3BlYWstcGlsbCcgKyAoaWR4ID09PSB0aGlzLnNlbGVjdGVkVGl0bGVQZWFrID8gJyBhY3RpdmUnIDogJycpO1xuICAgICAgY29uc3Qgc3RhcnMgPSBzYXZlLmJlc3RTdGFyc1tsdmwuaWRdID8/IDA7XG4gICAgICBjb25zdCBzdGFyU3RyID0gc3RhcnMgPiAwID8gJ1x1MjYwNScucmVwZWF0KHN0YXJzKSArICdcdTI2MDYnLnJlcGVhdCgzIC0gc3RhcnMpIDogJyc7XG4gICAgICBwaWxsLmlubmVySFRNTCA9IGA8c3Bhbj5QZWFrICR7aWR4ICsgMX08L3NwYW4+JHtzdGFyU3RyID8gYDxzcGFuIGNsYXNzPVwic3RhcnNcIj4ke3N0YXJTdHJ9PC9zcGFuPmAgOiAnJ31gO1xuICAgICAgcGlsbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFRpdGxlUGVhayA9IGlkeDtcbiAgICAgICAgdGhpcy5yZW5kZXJQZWFrUGlsbHMoc2F2ZSk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMudGl0bGVQZWFrUGlsbHMuYXBwZW5kQ2hpbGQocGlsbCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc2V0U2NyZWVuKHNjcmVlbjogU2NyZWVuU3RhdGUsIHNhdmU/OiBTYXZlRGF0YSk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gc2NyZWVuO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5odWRUb3AuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuID09PSAndGl0bGUnKTtcbiAgICB0aGlzLmp1bXBEb2NrLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ3BsYXlpbmcnKTtcbiAgICB0aGlzLnF1aXpNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBzY3JlZW4gIT09ICdxdWl6Jyk7XG4gICAgdGhpcy52aWN0b3J5TW9kYWwuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAndmljdG9yeScpO1xuICAgIGlmIChzY3JlZW4gPT09ICd0aXRsZScgJiYgc2F2ZSkge1xuICAgICAgdGhpcy5yZW5kZXJQZWFrUGlsbHMoc2F2ZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNvbmZpZ3VyZUxldmVsKGxldmVsOiBMZXZlbENvbmZpZyk6IHZvaWQge1xuICAgIHRoaXMuYnRuUGVha1NlbGVjdC50ZXh0Q29udGVudCA9IGxldmVsLm5hbWU7XG4gICAgdGhpcy5odWRUYXJnZXQudGV4dENvbnRlbnQgPSBTdHJpbmcobGV2ZWwudGFyZ2V0KTtcbiAgICB0aGlzLmJ0bk5lZzEwMC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhbGV2ZWwuYWxsb3dIdW5kcmVkcyk7XG4gICAgdGhpcy5idG5Qb3MxMDAuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWxldmVsLmFsbG93SHVuZHJlZHMpO1xuXG4gICAgdGhpcy5taW5pTWluLnRleHRDb250ZW50ID0gU3RyaW5nKGxldmVsLm1pbkxpbmUpO1xuICAgIHRoaXMubWluaU1heC50ZXh0Q29udGVudCA9IFN0cmluZyhsZXZlbC5tYXhMaW5lKTtcblxuICAgIGNvbnN0IHNwYW4gPSBNYXRoLm1heCgxLCBsZXZlbC5tYXhMaW5lIC0gbGV2ZWwubWluTGluZSk7XG4gICAgY29uc3QgdGFyZ2V0UGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAoKGxldmVsLnRhcmdldCAtIGxldmVsLm1pbkxpbmUpIC8gc3BhbikgKiAxMDApKTtcbiAgICB0aGlzLm1pbmlUYXJnZXQuc3R5bGUubGVmdCA9IGAke3RhcmdldFBjdH0lYDtcblxuICAgIHRoaXMubWluaU1hcmtlcnMuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBhIG9mIGxldmVsLmFuY2hvcnMpIHtcbiAgICAgIGNvbnN0IHBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgKChhIC0gbGV2ZWwubWluTGluZSkgLyBzcGFuKSAqIDEwMCkpO1xuICAgICAgY29uc3QgZG90ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBkb3QuY2xhc3NOYW1lID0gJ21pbmktbWFya2VyIGFuY2hvcic7XG4gICAgICBkb3Quc3R5bGUubGVmdCA9IGAke3BjdH0lYDtcbiAgICAgIGRvdC50aXRsZSA9IGBBbmNob3IgYXQgJHthfWA7XG4gICAgICB0aGlzLm1pbmlNYXJrZXJzLmFwcGVuZENoaWxkKGRvdCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZUh1ZChcbiAgICBsZXZlbDogTGV2ZWxDb25maWcsXG4gICAgZWxldmF0aW9uOiBudW1iZXIsXG4gICAgbW92ZXM6IG51bWJlcixcbiAgICBpc0p1bXBpbmc6IGJvb2xlYW4sXG4gICAgd2luZE1hZ25pdHVkZTogbnVtYmVyIHwgbnVsbFxuICApOiB2b2lkIHtcbiAgICB0aGlzLmh1ZEN1cnJlbnQudGV4dENvbnRlbnQgPSBTdHJpbmcoZWxldmF0aW9uKTtcbiAgICB0aGlzLmh1ZE1vdmVzLnRleHRDb250ZW50ID0gYCR7bW92ZXN9IC8gJHtsZXZlbC5wYXJ9YDtcblxuICAgIGNvbnN0IHNwYW4gPSBNYXRoLm1heCgxLCBsZXZlbC5tYXhMaW5lIC0gbGV2ZWwubWluTGluZSk7XG4gICAgY29uc3QgY3VyUGN0ID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMTAwLCAoKGVsZXZhdGlvbiAtIGxldmVsLm1pbkxpbmUpIC8gc3BhbikgKiAxMDApKTtcbiAgICBjb25zdCBzdGFydFBjdCA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwMCwgKChsZXZlbC5zdGFydCAtIGxldmVsLm1pbkxpbmUpIC8gc3BhbikgKiAxMDApKTtcbiAgICB0aGlzLm1pbmlQbGF5ZXIuc3R5bGUubGVmdCA9IGAke2N1clBjdH0lYDtcbiAgICB0aGlzLm1pbmlGaWxsLnN0eWxlLmxlZnQgPSBgJHtNYXRoLm1pbihzdGFydFBjdCwgY3VyUGN0KX0lYDtcbiAgICB0aGlzLm1pbmlGaWxsLnN0eWxlLndpZHRoID0gYCR7TWF0aC5hYnMoY3VyUGN0IC0gc3RhcnRQY3QpfSVgO1xuXG4gICAgLy8gU21hcnQgQmVuY2htYXJrLVRlbiBoZWxwZXIgKGp1bXBzIHRvd2FyZCB0YXJnZXQncyBuZXh0L3ByZXZpb3VzIG11bHRpcGxlIG9mIDEwKVxuICAgIGNvbnN0IHRvd2FyZFJpZ2h0ID0gbGV2ZWwudGFyZ2V0ID49IGVsZXZhdGlvbjtcbiAgICBsZXQgYmVuY2hUYXJnZXQ6IG51bWJlcjtcbiAgICBpZiAodG93YXJkUmlnaHQpIHtcbiAgICAgIGJlbmNoVGFyZ2V0ID0gZWxldmF0aW9uICUgMTAgPT09IDAgPyBlbGV2YXRpb24gKyAxMCA6IE1hdGguY2VpbChlbGV2YXRpb24gLyAxMCkgKiAxMDtcbiAgICB9IGVsc2Uge1xuICAgICAgYmVuY2hUYXJnZXQgPSBlbGV2YXRpb24gJSAxMCA9PT0gMCA/IGVsZXZhdGlvbiAtIDEwIDogTWF0aC5mbG9vcihlbGV2YXRpb24gLyAxMCkgKiAxMDtcbiAgICB9XG4gICAgY29uc3QgZGVsdGEgPSBiZW5jaFRhcmdldCAtIGVsZXZhdGlvbjtcbiAgICB0aGlzLmN1cnJlbnRCZW5jaERlbHRhID0gZGVsdGE7XG4gICAgdGhpcy50ZW5MYWJlbC50ZXh0Q29udGVudCA9IHRvd2FyZFJpZ2h0ID8gJ05leHQgMTAnIDogJ1ByZXYgMTAnO1xuICAgIHRoaXMudGVuU3ViLnRleHRDb250ZW50ID0gYCR7ZGVsdGEgPiAwID8gJysnIDogJyd9JHtkZWx0YX0gXHUyMTkyICR7YmVuY2hUYXJnZXR9YDtcblxuICAgIGZvciAoY29uc3QgYnRuIG9mIHRoaXMuanVtcEJ1dHRvbnMpIHtcbiAgICAgIGJ0bi5kaXNhYmxlZCA9IGlzSnVtcGluZztcbiAgICB9XG4gICAgdGhpcy5idG5VbmRvLmRpc2FibGVkID0gaXNKdW1waW5nO1xuICAgIHRoaXMuYnRuQW5jaG9yLmRpc2FibGVkID0gaXNKdW1waW5nO1xuXG4gICAgaWYgKHdpbmRNYWduaXR1ZGUgIT09IG51bGwgJiYgd2luZE1hZ25pdHVkZSAhPT0gMCkge1xuICAgICAgY29uc3Qgc2lnbiA9IHdpbmRNYWduaXR1ZGUgPiAwID8gJysnIDogJyc7XG4gICAgICB0aGlzLndpbmRCYW5uZXIudGV4dENvbnRlbnQgPSBgV0lORCBHVVNUOiAke3NpZ259JHt3aW5kTWFnbml0dWRlfSBvbiBuZXh0IGp1bXAhYDtcbiAgICAgIHRoaXMud2luZEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy53aW5kQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nLCBkdXJhdGlvbk1zID0gMjAwMCk6IHZvaWQge1xuICAgIHRoaXMuZXZlbnRUb2FzdC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy5ldmVudFRvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IHVuZGVmaW5lZCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZXIpO1xuICAgIH1cbiAgICB0aGlzLnRvYXN0VGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmV2ZW50VG9hc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfSwgZHVyYXRpb25Ncyk7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNVVRFJyA6ICdTRlggT04nO1xuICB9XG5cbiAgcHVibGljIHNob3dRdWl6KHN0b3A6IEdvYXRTdG9wKTogdm9pZCB7XG4gICAgdGhpcy5xdWl6UXVlc3Rpb24udGV4dENvbnRlbnQgPSBzdG9wLnF1ZXN0aW9uO1xuICAgIHRoaXMucXVpekNob2ljZXMuaW5uZXJIVE1MID0gJyc7XG4gICAgZm9yIChjb25zdCBjaG9pY2Ugb2Ygc3RvcC5jaG9pY2VzKSB7XG4gICAgICBjb25zdCBidG4gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdidXR0b24nKTtcbiAgICAgIGJ0bi5jbGFzc05hbWUgPSAncXVpei1jaG9pY2UtYnRuJztcbiAgICAgIGJ0bi50ZXh0Q29udGVudCA9IFN0cmluZyhjaG9pY2UpO1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNiLm9uUXVpekFuc3dlcihjaG9pY2UgPT09IHN0b3AuYW5zd2VyKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5xdWl6Q2hvaWNlcy5hcHBlbmRDaGlsZChidG4pO1xuICAgIH1cbiAgICB0aGlzLnNldFNjcmVlbigncXVpeicpO1xuICB9XG5cbiAgcHVibGljIHNob3dWaWN0b3J5KFxuICAgIGxldmVsOiBMZXZlbENvbmZpZyxcbiAgICBtb3ZlczogbnVtYmVyLFxuICAgIHN0YXJzOiBudW1iZXIsXG4gICAgYXJjczogSnVtcEFyY1JlY29yZFtdLFxuICAgIGhhc05leHRQZWFrOiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIHRoaXMudmljdG9yeVRpdGxlLnRleHRDb250ZW50ID0gYCR7bGV2ZWwubmFtZX0gQ2xlYXJlZCFgO1xuICAgIHRoaXMudmljdG9yeVN0YXJzLnRleHRDb250ZW50ID0gJ1x1MjYwNScucmVwZWF0KHN0YXJzKSArICdcdTI2MDYnLnJlcGVhdCgzIC0gc3RhcnMpO1xuICAgIHRoaXMudmljdG9yeVN0YXRzLnRleHRDb250ZW50ID0gYExhbmRlZCBvbiAke2xldmVsLnRhcmdldH0gaW4gJHttb3Zlc30gbW92ZXMgKFBhciAke2xldmVsLnBhcn0pYDtcblxuICAgIC8vIEJ1aWxkIGRlY29tcG9zaXRpb24gZXF1YXRpb24gc3RyaW5nXG4gICAgY29uc3QgcGFydHM6IHN0cmluZ1tdID0gW1N0cmluZyhsZXZlbC5zdGFydCldO1xuICAgIGZvciAoY29uc3QgYSBvZiBhcmNzKSB7XG4gICAgICBpZiAoYS5kZWx0YSA+PSAwKSB7XG4gICAgICAgIHBhcnRzLnB1c2goYCsgJHthLmRlbHRhfWApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgcGFydHMucHVzaChgLSAke01hdGguYWJzKGEuZGVsdGEpfWApO1xuICAgICAgfVxuICAgIH1cbiAgICBwYXJ0cy5wdXNoKGA9ICR7bGV2ZWwudGFyZ2V0fWApO1xuICAgIHRoaXMudmljdG9yeURlY29tcC50ZXh0Q29udGVudCA9IHBhcnRzLmpvaW4oJyAnKTtcblxuICAgIHRoaXMuYnRuTmV4dFBlYWsudGV4dENvbnRlbnQgPSBoYXNOZXh0UGVhayA/ICdOZXh0IFBlYWsgXHUyMTkyJyA6ICdQbGF5IEFnYWluIFx1MjFCQSc7XG4gICAgdGhpcy5zZXRTY3JlZW4oJ3ZpY3RvcnknKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlS2V5RG93bihlOiBLZXlib2FyZEV2ZW50KTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgaWYgKCF0aGlzLmJ0blN0YXJ0LmRpc2FibGVkKSB7XG4gICAgICAgIHRoaXMuY2Iub25TdGFydFBlYWsodGhpcy5zZWxlY3RlZFRpdGxlUGVhayk7XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICBjb25zdCBuZWcgPSBlLnNoaWZ0S2V5O1xuICAgIGlmIChlLmtleSA9PT0gJzEnIHx8IGUua2V5ID09PSAnIScpIHtcbiAgICAgIHRoaXMuY2Iub25KdW1wKG5lZyA/IC0xIDogMSwgZmFsc2UpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICcyJyB8fCBlLmtleSA9PT0gJ0AnKSB7XG4gICAgICB0aGlzLmNiLm9uSnVtcChuZWcgPyAtNSA6IDUsIGZhbHNlKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnMycgfHwgZS5rZXkgPT09ICcjJykge1xuICAgICAgdGhpcy5jYi5vbkp1bXAobmVnID8gLTEwIDogMTAsIGZhbHNlKTtcbiAgICB9IGVsc2UgaWYgKChlLmtleSA9PT0gJzQnIHx8IGUua2V5ID09PSAnJCcpICYmICF0aGlzLmJ0blBvczEwMC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSB7XG4gICAgICB0aGlzLmNiLm9uSnVtcChuZWcgPyAtMTAwIDogMTAwLCBmYWxzZSk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93UmlnaHQnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLmNiLm9uSnVtcCgxMCwgZmFsc2UpO1xuICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd0xlZnQnKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB0aGlzLmNiLm9uSnVtcCgtMTAsIGZhbHNlKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dVcCcpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuY2Iub25KdW1wKDEsIGZhbHNlKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQXJyb3dEb3duJykge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgdGhpcy5jYi5vbkp1bXAoLTEsIGZhbHNlKTtcbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnICcgfHwgZS5rZXkgPT09ICdUYWInKSB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICBpZiAodGhpcy5jdXJyZW50QmVuY2hEZWx0YSAhPT0gMCkge1xuICAgICAgICB0aGlzLmNiLm9uSnVtcCh0aGlzLmN1cnJlbnRCZW5jaERlbHRhLCB0cnVlKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAneicgfHwgZS5rZXkgPT09ICdaJyB8fCBlLmtleSA9PT0gJ0JhY2tzcGFjZScpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuY2Iub25VbmRvKCk7XG4gICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ3InIHx8IGUua2V5ID09PSAnUicpIHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIHRoaXMuY2Iub25SZXNldEFuY2hvcigpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBkZXN0cm95KCk6IHZvaWQge1xuICAgIHdpbmRvdy5yZW1vdmVFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5rZXlMaXN0ZW5lcik7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lcik7XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7QUFFWixNQUFNLFlBQU4sY0FBd0IsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDMUMsY0FBYztBQUNaLFlBQU0sRUFBRSxLQUFLLFlBQVksQ0FBQztBQUFBLElBQzVCO0FBQUEsSUFFQSxVQUFnQjtBQUNkLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFDckIsWUFBTSxJQUFJLEtBQUssTUFBTTtBQUVyQixZQUFNLEtBQUssS0FBSyxJQUFJLFVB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O0FBQzVCLFVBQU0sVUFBVSxTQUFTO0FBQ3pCLGFBQVMsTUFBTSxTQUFxQixLQUFVLElBQVMsSUFBUztBQUM5RCxjQUFRLEtBQUssTUFBTSxLQUFLLElBQUksRUFBRTtBQUM5QixZQUFNLElBQUksS0FBSztBQUNmLFlBQU0sUUFBUSxHQUFHLFFBQVE7QUFDekIsWUFBTSxXQUNKLENBQUMsR0FBRyxhQUNKLE9BQU8sVUFBVSxlQUFBQyxRQUFPLFNBQVMsU0FBUyxVQUMxQyxPQUFPLFVBQVUsZUFBQUEsUUFBTyxTQUFTLFNBQVMsVUFDMUMsRUFBRSxPQUFPLEtBQ1QsRUFBRSxPQUFPLEtBQ1QsRUFBRSxPQUFPLEtBQ1QsRUFBRSxPQUFPO0FBQ1gsZ0JBQVUsZUFBZSxZQUFZLENBQUM7QUFDdEMsVUFBSSxVQUFVO0FBQ1osY0FBTSxJQUFJLEtBQUssU0FBUztBQUN4QixVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUFBLE1BQ2hCO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxNQUFNLFNBQXVDO0FBQUEsSUFDM0MsTUFBTSxlQUFBQSxRQUFPO0FBQUEsSUFDYixRQUFRO0FBQUEsSUFDUixPQUFPLE9BQU87QUFBQSxJQUNkLFFBQVEsT0FBTztBQUFBLElBQ2YsaUJBQWlCO0FBQUEsSUFDakIsT0FBTztBQUFBLE1BQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLElBQzNCO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxjQUFjO0FBQUEsTUFDZCxhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0EsV0FBVztBQUFBLE1BQ1QsVUFBVSxDQUFDLFNBQVM7QUFDbEIsdUNBQStCLElBQUk7QUFFbkMsYUFBSyxRQUFRLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ3ZELFlBQUUsZUFBZTtBQUFBLFFBQ25CLENBQUM7QUFBQSxNQUNIO0FBQUEsSUFDRjtBQUFBLElBQ0EsT0FBTyxDQUFDLFdBQVcsU0FBUztBQUFBLEVBQzlCO0FBRUEsTUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
