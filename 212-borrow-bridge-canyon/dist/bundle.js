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

  // ../tmp/pf-build-phaser-shim-zk5Ty9/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-zk5Ty9/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var AudioController = class {
    soundMgr = null;
    bgm = null;
    muted = false;
    unlocked = false;
    attach(scene) {
      this.soundMgr = scene.sound;
      this.soundMgr.mute = this.muted;
    }
    setMuted(muted) {
      this.muted = muted;
      if (this.soundMgr) {
        this.soundMgr.mute = muted;
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute() {
      this.setMuted(!this.muted);
      if (!this.muted) {
        this.ensureBgm();
      }
      return this.muted;
    }
    unlockAndStartBgm() {
      this.unlocked = true;
      if (!this.soundMgr) return;
      const webAudio = this.soundMgr;
      if (webAudio.context && webAudio.context.state === "suspended") {
        webAudio.context.resume().catch(() => {
        });
      }
      this.ensureBgm();
    }
    ensureBgm() {
      if (!this.unlocked || !this.soundMgr || this.muted) return;
      if (this.bgm && this.bgm.isPlaying) return;
      try {
        if (!this.bgm) {
          this.bgm = this.soundMgr.add("bgm_workshop", {
            loop: true,
            volume: 0.24
          });
        }
        if (!this.bgm.isPlaying) {
          this.bgm.play();
        }
      } catch {
      }
    }
    play(key, volume = 0.65, rate = 1) {
      if (this.muted || !this.soundMgr) return;
      try {
        this.soundMgr.play(key, { volume, rate });
      } catch {
      }
    }
  };
  var audio = new AudioController();

  // src/platform.ts
  var SAVE_KEY = "borrow_bridge_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    totalOrdersDispatched: 0,
    bestStreak: 0,
    muted: false
  };
  var memoryFallback = /* @__PURE__ */ new Map();
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE };
    }
    const obj = raw;
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(obj.highScore) ? Math.max(0, Number(obj.highScore)) : 0,
      totalOrdersDispatched: Number.isFinite(obj.totalOrdersDispatched) ? Math.max(0, Number(obj.totalOrdersDispatched)) : 0,
      bestStreak: Number.isFinite(obj.bestStreak) ? Math.max(0, Number(obj.bestStreak)) : 0,
      muted: typeof obj.muted === "boolean" ? obj.muted : false
    };
  }
  async function loadSaveData() {
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        const result = await Promise.race([
          storage.get(SAVE_KEY, DEFAULT_SAVE),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        return sanitizeSave(result);
      } catch {
        return { ...DEFAULT_SAVE };
      }
    }
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (raw) {
        return sanitizeSave(JSON.parse(raw));
      }
    } catch {
      const mem = memoryFallback.get(SAVE_KEY);
      if (mem) return sanitizeSave(mem);
    }
    return { ...DEFAULT_SAVE };
  }
  async function persistSaveData(data) {
    const clean = sanitizeSave(data);
    const storage = window.pillowfort?.storage;
    if (storage) {
      try {
        await storage.set(SAVE_KEY, clean);
        return;
      } catch {
      }
    }
    memoryFallback.set(SAVE_KEY, clean);
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
    } catch {
    }
  }
  function registerAutoSave(getSnapshot) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      try {
        return storage.onAutoSave(
          () => ({ [SAVE_KEY]: sanitizeSave(getSnapshot()) }),
          { intervalMs: 12e3 }
        );
      } catch {
        return () => {
        };
      }
    }
    return () => {
    };
  }
  function isCoarsePointer() {
    try {
      return window.matchMedia?.("(pointer: coarse)").matches ?? false;
    } catch {
      return false;
    }
  }

  // src/state.ts
  var SharedState = class {
    save = { ...DEFAULT_SAVE };
    selectedMode = "standard";
    gameState = {
      screen: "title",
      score: 0,
      lives: 3,
      orderIndex: 0,
      totalOrders: 8,
      activeCol: 2,
      topDigits: [0, 0, 0],
      bottomDigits: [0, 0, 0],
      answerDigits: [null, null, null],
      lockedCols: [false, false, false],
      gustActive: false,
      streak: 0,
      magnetCharges: 2,
      chuteCharges: 2,
      mode: "standard",
      player: { x: 0, y: 0, score: 0, streak: 0 }
    };
    hydrated = false;
    async hydrate() {
      if (this.hydrated) return;
      this.hydrated = true;
      this.save = await loadSaveData();
      audio.setMuted(this.save.muted);
      registerAutoSave(() => this.save);
    }
    setScreen(screen) {
      this.gameState.screen = screen;
    }
    async recordShiftResult(score, ordersCompleted, bestStreak) {
      const isNewHigh = score > this.save.highScore;
      if (isNewHigh) {
        this.save.highScore = score;
      }
      this.save.totalOrdersDispatched += ordersCompleted;
      if (bestStreak > this.save.bestStreak) {
        this.save.bestStreak = bestStreak;
      }
      await persistSaveData(this.save);
      return isNewHigh;
    }
    async setMuted(muted) {
      this.save.muted = muted;
      audio.setMuted(muted);
      await persistSaveData(this.save);
    }
  };
  var sharedState = new SharedState();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super("BootScene");
    }
    preload() {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor("#162230");
      const barW = Math.min(340, width * 0.65);
      const barH = 18;
      const bx = (width - barW) / 2;
      const by = height / 2;
      const frame = this.add.graphics();
      frame.fillStyle(2242639, 1).fillRoundedRect(bx - 4, by - 4, barW + 8, barH + 8, 6);
      frame.lineStyle(2, 7054553, 1).strokeRoundedRect(bx - 4, by - 4, barW + 8, barH + 8, 6);
      const fill = this.add.graphics();
      this.load.on("progress", (p) => {
        fill.clear();
        fill.fillStyle(15244092, 1).fillRoundedRect(bx, by, Math.max(8, barW * p), barH, 4);
      });
      this.load.image("depot_floor", "assets/backgrounds/depot_floor.png");
      this.load.image("hundred_pallet", "assets/sprites/hundred_pallet.png");
      this.load.image("ten_rod", "assets/sprites/ten_rod.png");
      this.load.image("one_crate", "assets/sprites/one_crate.png");
      this.load.image("splitter_press", "assets/sprites/splitter_press.png");
      this.load.image("cargo_scale", "assets/sprites/cargo_scale.png");
      this.load.image("quartermaster", "assets/sprites/quartermaster.png");
      this.load.audio("bgm_workshop", "assets/audio/bgm_alpine_workshop.mp3");
      this.load.audio("sfx_crate_thud", "assets/audio/sfx_crate_thud.wav");
      this.load.audio("sfx_splitter_press", "assets/audio/sfx_splitter_press.wav");
      this.load.audio("sfx_scale_chime", "assets/audio/sfx_scale_chime.wav");
      this.load.audio("sfx_col_lock", "assets/audio/sfx_col_lock.wav");
      this.load.audio("sfx_nudge_buzz", "assets/audio/sfx_nudge_buzz.wav");
      this.load.audio("sfx_storm_gust", "assets/audio/sfx_storm_gust.wav");
      this.load.audio("sfx_tick", "assets/audio/sfx_tick.wav");
      this.load.audio("sfx_tool", "assets/audio/sfx_tool.wav");
    }
    create() {
      audio.attach(this);
      void sharedState.hydrate();
      const goTitle = () => {
        if (this.scene.isActive("BootScene")) {
          this.scene.start("TitleScene");
        }
      };
      if (document.fonts && document.fonts.ready) {
        Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]).then(goTitle);
      } else {
        goTitle();
      }
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var TitleScene = class extends import_phaser2.default.Scene {
    bg;
    decorLayer;
    uiLayer;
    snowParticles = [];
    floatingCrates = [];
    selectedMode = "standard";
    starting = false;
    elapsed = 0;
    constructor() {
      super("TitleScene");
    }
    init() {
      this.starting = false;
      this.selectedMode = sharedState.selectedMode;
      this.snowParticles = [];
      this.floatingCrates = [];
      this.elapsed = 0;
    }
    create() {
      this.starting = false;
      audio.attach(this);
      sharedState.setScreen("title");
      this.bg = this.add.image(0, 0, "depot_floor").setOrigin(0.5);
      this.decorLayer = this.add.container(0, 0);
      this.uiLayer = this.add.container(0, 0);
      for (let i = 0; i < 24; i++) {
        const mote = this.add.circle(
          import_phaser2.default.Math.Between(0, this.scale.width),
          import_phaser2.default.Math.Between(0, this.scale.height),
          import_phaser2.default.Math.FloatBetween(1.5, 3.5),
          15398143,
          import_phaser2.default.Math.FloatBetween(0.18, 0.45)
        );
        this.decorLayer.add(mote);
        this.snowParticles.push({
          g: mote,
          vx: import_phaser2.default.Math.FloatBetween(12, 30),
          vy: import_phaser2.default.Math.FloatBetween(8, 22)
        });
      }
      this.buildLayout();
      const onResize = () => {
        if (!this.scene.isActive("TitleScene")) return;
        this.buildLayout();
      };
      this.scale.on("resize", onResize);
      const onKeyDown = (e) => {
        if (e.code === "Enter" || e.code === "Space") {
          e.preventDefault();
          this.launchShift();
        }
      };
      this.input.keyboard?.on("keydown", onKeyDown);
      this.events.once("shutdown", () => {
        this.starting = false;
        this.scale.off("resize", onResize);
        this.input.keyboard?.off("keydown", onKeyDown);
      });
    }
    buildLayout() {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 480 || w < 720;
      const bgScale = Math.max(w / this.bg.width, h / this.bg.height);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      this.uiLayer.removeAll(true);
      for (const fc of this.floatingCrates) {
        fc.sprite.destroy();
      }
      this.floatingCrates = [];
      const scrim = this.add.rectangle(w / 2, h / 2, w, h, 989734, 0.42);
      this.uiLayer.add(scrim);
      if (w >= 760) {
        const leftPallet = this.add.image(w * 0.12, h * 0.62, "hundred_pallet").setScale(compact ? 0.34 : 0.46).setAngle(-8).setAlpha(0.88);
        const leftRod = this.add.image(w * 0.16, h * 0.36, "ten_rod").setScale(compact ? 0.3 : 0.4).setAngle(14).setAlpha(0.88);
        const rightPress = this.add.image(w * 0.88, h * 0.56, "splitter_press").setScale(compact ? 0.32 : 0.44).setAngle(6).setAlpha(0.9);
        const rightCrate = this.add.image(w * 0.84, h * 0.28, "one_crate").setScale(compact ? 0.26 : 0.34).setAngle(0).setAlpha(0.92);
        [leftPallet, leftRod, rightPress, rightCrate].forEach((sp, idx) => {
          this.uiLayer.add(sp);
          this.floatingCrates.push({ sprite: sp, baseY: sp.y, phase: idx * 1.4 });
        });
      }
      const cardW = Math.min(compact ? 560 : 660, w - 32);
      const cardH = Math.min(compact ? 336 : 490, h - 24);
      const cx = w / 2;
      const cy = h / 2;
      const cardBg = this.add.graphics();
      cardBg.fillStyle(594202, 0.55).fillRoundedRect(cx - cardW / 2 + 6, cy - cardH / 2 + 8, cardW, cardH, 18);
      cardBg.fillStyle(2046550, 0.96).fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      cardBg.lineStyle(4, 6067400, 1).strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      const pad = 10;
      cardBg.fillStyle(2637655, 0.96).fillRoundedRect(cx - cardW / 2 + pad, cy - cardH / 2 + pad, cardW - pad * 2, cardH - pad * 2, 12);
      const rx1 = cx - cardW / 2 + 18;
      const rx2 = cx + cardW / 2 - 18;
      const ry1 = cy - cardH / 2 + 18;
      const ry2 = cy + cardH / 2 - 18;
      cardBg.fillStyle(14264398, 1);
      for (const [rx, ry] of [
        [rx1, ry1],
        [rx2, ry1],
        [rx1, ry2],
        [rx2, ry2]
      ]) {
        cardBg.fillCircle(rx, ry, 5);
      }
      this.uiLayer.add(cardBg);
      const topY = cy - cardH / 2 + (compact ? 42 : 66);
      const qmScale = compact ? 0.28 : 0.42;
      const qmX = cx - cardW / 2 + (compact ? 64 : 84);
      const qmRing = this.add.circle(qmX, topY + (compact ? 10 : 18), compact ? 36 : 52, 1452606, 1);
      qmRing.setStrokeStyle(3, 15247416);
      const qm = this.add.image(qmX, topY + (compact ? 10 : 18), "quartermaster").setScale(qmScale);
      this.uiLayer.add([qmRing, qm]);
      const titleX = qmX + (compact ? 48 : 72);
      const titleMaxW = cardW - (titleX - (cx - cardW / 2)) - 24;
      const badge = this.add.text(titleX, topY - (compact ? 18 : 22), "ALPINE SUPPLY DEPOT  \u2022  GRADE 2\u20133 MATH", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "11px" : "13px",
        color: "#f5c45e",
        letterSpacing: 1
      }).setOrigin(0, 0.5);
      const titleText = this.add.text(titleX, topY + (compact ? 10 : 14), "BORROW-BRIDGE CANYON", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "25px" : "36px",
        color: "#ffffff",
        stroke: "#0d1b2a",
        strokeThickness: 6
      }).setOrigin(0, 0.5);
      if (titleText.width > titleMaxW) {
        titleText.setScale(titleMaxW / titleText.width);
      }
      const subText = this.add.text(
        titleX,
        topY + (compact ? 36 : 48),
        "Unpack crates in the Splitter Press when a column runs short.\nSubtract right-to-left and weigh exact cargo on the Scale!",
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "12px" : "15px",
          color: "#d4e6f7",
          lineSpacing: 4,
          wordWrap: { width: titleMaxW }
        }
      ).setOrigin(0, 0);
      this.uiLayer.add([badge, titleText, subText]);
      const modeY = cy + (compact ? 26 : 36);
      const modes = [
        { key: "standard", label: "STANDARD SHIFT", desc: "8 Orders \u2022 All Tiers" },
        { key: "zeros", label: "ACROSS ZEROS", desc: "8 Orders \u2022 302 \u2212 147" },
        { key: "relaxed", label: "RELAXED", desc: "6 Orders \u2022 No Gusts" }
      ];
      const modeGap = 10;
      const modeBtnW = Math.floor((cardW - 56 - modeGap * 2) / 3);
      const modeBtnH = compact ? 52 : 66;
      const modeStartX = cx - (modeBtnW * 3 + modeGap * 2) / 2 + modeBtnW / 2;
      modes.forEach((m, idx) => {
        const mx = modeStartX + idx * (modeBtnW + modeGap);
        const isSelected = this.selectedMode === m.key;
        const btn = this.add.container(mx, modeY);
        const bgG = this.add.graphics();
        bgG.fillStyle(isSelected ? 3107747 : 1583933, 1).fillRoundedRect(-modeBtnW / 2, -modeBtnH / 2, modeBtnW, modeBtnH, 10);
        bgG.lineStyle(isSelected ? 3 : 2, isSelected ? 16106590 : 4746897, 1).strokeRoundedRect(-modeBtnW / 2, -modeBtnH / 2, modeBtnW, modeBtnH, 10);
        const lbl = this.add.text(0, -10, m.label, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: compact ? "12px" : "14px",
          color: isSelected ? "#fff3cf" : "#c3d9ee"
        }).setOrigin(0.5);
        const desc = this.add.text(0, 12, m.desc, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "10px" : "12px",
          color: isSelected ? "#ffffff" : "#8db0d0"
        }).setOrigin(0.5);
        const hit = this.add.zone(0, 0, modeBtnW, modeBtnH).setInteractive({ useHandCursor: true });
        hit.on("pointerdown", () => {
          audio.unlockAndStartBgm();
          audio.play("sfx_tick", 0.6);
          this.selectedMode = m.key;
          sharedState.selectedMode = m.key;
          this.buildLayout();
        });
        btn.add([bgG, lbl, desc, hit]);
        this.uiLayer.add(btn);
      });
      const playY = cy + cardH / 2 - (compact ? 54 : 78);
      const playW = Math.min(280, cardW - 80);
      const playH = compact ? 50 : 60;
      const playBtn = this.add.container(cx, playY);
      const playG = this.add.graphics();
      playG.fillStyle(9325584, 1).fillRoundedRect(-playW / 2, -playH / 2 + 5, playW, playH, 14);
      playG.fillStyle(15244092, 1).fillRoundedRect(-playW / 2, -playH / 2, playW, playH, 14);
      playG.lineStyle(3, 16769182, 1).strokeRoundedRect(-playW / 2, -playH / 2, playW, playH, 14);
      const playLabel = this.add.text(0, 0, "\u25B6  START SHIFT", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "20px" : "25px",
        color: "#1b1207"
      }).setOrigin(0.5);
      const playHit = this.add.zone(0, 0, playW, playH).setInteractive({ useHandCursor: true });
      playHit.on("pointerover", () => playBtn.setScale(1.03));
      playHit.on("pointerout", () => playBtn.setScale(1));
      playHit.on("pointerdown", () => {
        playBtn.setScale(0.97);
        this.launchShift();
      });
      playBtn.add([playG, playLabel, playHit]);
      this.uiLayer.add(playBtn);
      const footerY = cy + cardH / 2 - (compact ? 16 : 24);
      const hsText = sharedState.save.highScore > 0 ? `BEST SHIFT SCORE: ${sharedState.save.highScore}  \u2022  DISPATCHED: ${sharedState.save.totalOrdersDispatched}` : "DRAG OR TAP CRATES  \u2022  SUBTRACT RIGHT TO LEFT";
      const footer = this.add.text(cx, footerY, hsText, {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "11px" : "12px",
        color: "#9fc2e4"
      }).setOrigin(0.5);
      this.uiLayer.add(footer);
      const muteBtn = this.add.container(w - 36, 30);
      const mBg = this.add.circle(0, 0, 22, 1583933, 0.92).setStrokeStyle(2, 6067400);
      const mIcon = this.add.text(0, 0, audio.isMuted() ? "OFF" : "SFX", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "12px",
        color: audio.isMuted() ? "#f87171" : "#7ef5a5"
      }).setOrigin(0.5);
      const mHit = this.add.zone(0, 0, 48, 48).setInteractive({ useHandCursor: true });
      mHit.on("pointerdown", () => {
        audio.unlockAndStartBgm();
        const nowMuted = audio.toggleMute();
        void sharedState.setMuted(nowMuted);
        mIcon.setText(nowMuted ? "OFF" : "SFX");
        mIcon.setColor(nowMuted ? "#f87171" : "#7ef5a5");
      });
      muteBtn.add([mBg, mIcon, mHit]);
      this.uiLayer.add(muteBtn);
    }
    launchShift(modeOverride) {
      if (this.starting) return;
      this.starting = true;
      if (modeOverride) {
        this.selectedMode = modeOverride;
        sharedState.selectedMode = modeOverride;
      }
      audio.unlockAndStartBgm();
      audio.play("sfx_col_lock", 0.7);
      this.scene.start("WorkshopScene", { mode: this.selectedMode });
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.elapsed += dt;
      const w = this.scale.width;
      const h = this.scale.height;
      for (const p of this.snowParticles) {
        p.g.x += p.vx * dt;
        p.g.y += p.vy * dt;
        if (p.g.x > w + 10) p.g.x = -10;
        if (p.g.y > h + 10) p.g.y = -10;
      }
      for (const fc of this.floatingCrates) {
        fc.sprite.y = fc.baseY + Math.sin(this.elapsed * 1.8 + fc.phase) * 6;
      }
    }
  };

  // src/scenes/WorkshopScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/orders.ts
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  function makeOrder(id, minuend, subtrahend, priority, label, tier) {
    return {
      id,
      minuend,
      subtrahend,
      difference: minuend - subtrahend,
      priority,
      label,
      tier
    };
  }
  function genTier1(id, priority) {
    if (id === 1) {
      const tTop2 = randInt(4, 8);
      const tBot2 = randInt(1, tTop2 - 2);
      const oTop2 = randInt(1, 5);
      const oBot2 = randInt(oTop2 + 2, 9);
      const minuend = tTop2 * 10 + oTop2;
      const subtrahend = tBot2 * 10 + oBot2;
      return makeOrder(id, minuend, subtrahend, priority, "Timber Pack", 1);
    }
    const hTop = randInt(2, 6);
    const hBot = randInt(1, hTop - 1);
    const tTop = randInt(3, 8);
    const tBot = randInt(1, tTop - 1);
    const oTop = randInt(1, 5);
    const oBot = randInt(oTop + 2, 9);
    return makeOrder(
      id,
      hTop * 100 + tTop * 10 + oTop,
      hBot * 100 + tBot * 10 + oBot,
      priority,
      "Bridge Bolts",
      1
    );
  }
  function genTier2(id, priority) {
    const hTop = randInt(4, 8);
    const hBot = randInt(1, hTop - 2);
    const tTop = randInt(1, 5);
    const tBot = randInt(tTop + 1, 8);
    const oTop = randInt(1, 5);
    const oBot = randInt(oTop + 2, 9);
    const labels = ["Cable Spools", "Lantern Oil", "Summit Rations", "Pulley Gears"];
    return makeOrder(
      id,
      hTop * 100 + tTop * 10 + oTop,
      hBot * 100 + tBot * 10 + oBot,
      priority,
      labels[id % labels.length],
      2
    );
  }
  function genTier3AcrossZero(id, priority) {
    const hTop = randInt(3, 8);
    const hBot = randInt(1, hTop - 2);
    const tTop = 0;
    const tBot = randInt(2, 8);
    const oTop = id % 2 === 0 ? 0 : randInt(1, 4);
    const oBot = randInt(oTop + 2, 9);
    const labels = ["Priority Steel", "Avalanche Kit", "Bridge Cables", "Alpine Express"];
    return makeOrder(
      id,
      hTop * 100 + tTop * 10 + oTop,
      hBot * 100 + tBot * 10 + oBot,
      priority,
      labels[id % labels.length],
      3
    );
  }
  function generateShiftOrders(mode) {
    const orders = [];
    if (mode === "zeros") {
      for (let i = 1; i <= 8; i++) {
        const priority = i === 2 || i === 5 || i === 8;
        orders.push(genTier3AcrossZero(i, priority));
      }
      return orders;
    }
    if (mode === "relaxed") {
      orders.push(genTier1(1, false));
      orders.push(genTier1(2, false));
      orders.push(genTier2(3, false));
      orders.push(genTier2(4, false));
      orders.push(genTier3AcrossZero(5, false));
      orders.push(genTier3AcrossZero(6, false));
      return orders;
    }
    orders.push(genTier1(1, false));
    orders.push(genTier1(2, false));
    orders.push(genTier2(3, true));
    orders.push(genTier2(4, false));
    orders.push(genTier2(5, false));
    orders.push(genTier3AcrossZero(6, true));
    orders.push(genTier3AcrossZero(7, false));
    orders.push(genTier3AcrossZero(8, true));
    return orders;
  }
  function splitDigits(n) {
    const h = Math.floor(n / 100) % 10;
    const t = Math.floor(n / 10) % 10;
    const o = n % 10;
    return [h, t, o];
  }

  // src/scenes/WorkshopScene.ts
  var COL_NAMES = ["HUNDREDS", "TENS", "ONES"];
  var COL_UNITS = ["100", "10", "1"];
  var BLOCK_KEYS = ["hundred_pallet", "ten_rod", "one_crate"];
  var ORDER_TIME_LIMIT = 45;
  var WorkshopScene = class extends import_phaser3.default.Scene {
    mode = "standard";
    orders = [];
    orderIndex = 0;
    // Math state for current order
    origTopDigits = [0, 0, 0];
    topDigits = [0, 0, 0];
    bottomDigits = [0, 0, 0];
    answerDigits = [0, 0, 0];
    answerTouched = [false, false, false];
    lockedCols = [false, false, false];
    activeCol = 2;
    // Progression & stats
    score = 0;
    streak = 0;
    bestStreak = 0;
    starsEarned = 0;
    borrowsPerformed = 0;
    mistakes = 0;
    magnetCharges = 2;
    chuteCharges = 2;
    orderTimer = ORDER_TIME_LIMIT;
    orderTransitioning = false;
    shiftFinishing = false;
    // Storm gust hazard state
    gustActive = false;
    gustTimeLeft = 0;
    gustCooldown = 12;
    gustPhase = 0;
    // Dragging state
    dragSourceCol = null;
    dragGhost = null;
    dragRope = null;
    splitterBounds = new import_phaser3.default.Geom.Rectangle(0, 0, 100, 100);
    colRects = [
      { x: 0, y: 0, w: 100, topY: 0, topH: 100, midY: 0, midH: 50, botY: 0, botH: 100 },
      { x: 0, y: 0, w: 100, topY: 0, topH: 100, midY: 0, midH: 50, botY: 0, botH: 100 },
      { x: 0, y: 0, w: 100, topY: 0, topH: 100, midY: 0, midH: 50, botY: 0, botH: 100 }
    ];
    // Display layers
    bg;
    boardLayer;
    hudLayer;
    fxLayer;
    windLayer;
    // Live animated references updated in update()
    surchargeBarFill = null;
    surchargeBarRect = { x: 0, y: 0, w: 100, h: 12 };
    surchargeStarsText = null;
    splitterSprite = null;
    splitterGlow = null;
    pressureLamps = [null, null, null];
    onesCrateSprites = [];
    statusBannerText = null;
    statusBannerBg = null;
    statusBannerRect = { x: 0, y: 0, w: 300, h: 36 };
    windStreaks = [];
    bannerMessage = "";
    bannerTone = "info";
    elapsed = 0;
    padCooldown = 0;
    constructor() {
      super("WorkshopScene");
    }
    init(data) {
      this.mode = data?.mode ?? sharedState.selectedMode ?? "standard";
      sharedState.selectedMode = this.mode;
      this.orders = generateShiftOrders(this.mode);
      this.orderIndex = 0;
      this.score = 0;
      this.streak = 0;
      this.bestStreak = 0;
      this.starsEarned = 0;
      this.borrowsPerformed = 0;
      this.mistakes = 0;
      this.magnetCharges = 2;
      this.chuteCharges = 2;
      this.orderTransitioning = false;
      this.shiftFinishing = false;
      this.gustActive = false;
      this.gustTimeLeft = 0;
      this.gustCooldown = 11;
      this.dragSourceCol = null;
      this.dragGhost = null;
      this.dragRope = null;
      this.surchargeBarFill = null;
      this.surchargeStarsText = null;
      this.splitterSprite = null;
      this.splitterGlow = null;
      this.pressureLamps = [null, null, null];
      this.onesCrateSprites = [];
      this.statusBannerText = null;
      this.statusBannerBg = null;
      this.windStreaks = [];
      this.elapsed = 0;
      this.padCooldown = 0;
    }
    create() {
      audio.attach(this);
      sharedState.setScreen("playing");
      this.bg = this.add.image(0, 0, "depot_floor").setOrigin(0.5);
      this.boardLayer = this.add.container(0, 0);
      this.hudLayer = this.add.container(0, 0);
      this.windLayer = this.add.container(0, 0);
      this.fxLayer = this.add.container(0, 0);
      this.loadOrder(0);
      const onPointerMove = (pointer) => {
        if (this.dragSourceCol === null || !this.dragGhost) return;
        this.dragGhost.setPosition(pointer.x, pointer.y);
        this.drawDragRope(pointer.x, pointer.y);
        this.updateSplitterHoverHighlight(pointer.x, pointer.y);
      };
      const onPointerUp = (pointer) => {
        if (this.dragSourceCol === null) return;
        const src = this.dragSourceCol;
        const inSplitter = import_phaser3.default.Geom.Rectangle.Contains(
          this.getExpandedSplitterBounds(),
          pointer.x,
          pointer.y
        );
        this.endDrag();
        if (inSplitter) {
          this.performUnpack(src);
        } else {
          audio.play("sfx_crate_thud", 0.35, 0.9);
        }
      };
      this.input.on("pointermove", onPointerMove);
      this.input.on("pointerup", onPointerUp);
      this.input.on("pointerupoutside", onPointerUp);
      const onKeyDown = (e) => {
        if (this.orderTransitioning || this.shiftFinishing) return;
        if (e.key >= "0" && e.key <= "9") {
          const val = parseInt(e.key, 10);
          this.setDigitValue(this.activeCol, val);
        } else if (e.code === "ArrowUp" || e.code === "Equal") {
          this.adjustActiveDigit(1);
        } else if (e.code === "ArrowDown" || e.code === "Minus") {
          this.adjustActiveDigit(-1);
        } else if (e.code === "Enter") {
          e.preventDefault();
          this.tryLockActiveColumn();
        } else if (e.code === "KeyB") {
          this.triggerSmartUnpack();
        } else if (e.code === "Space") {
          e.preventDefault();
          if (this.gustActive) {
            this.steadyStormGust();
          } else {
            this.tryLockActiveColumn();
          }
        }
      };
      this.input.keyboard?.on("keydown", onKeyDown);
      const onResize = () => {
        if (!this.scene.isActive("WorkshopScene")) return;
        this.rebuildUI();
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        this.input.off("pointermove", onPointerMove);
        this.input.off("pointerup", onPointerUp);
        this.input.off("pointerupoutside", onPointerUp);
        this.input.keyboard?.off("keydown", onKeyDown);
        this.endDrag();
      });
    }
    getCurrentOrder() {
      return this.orders[Math.min(this.orderIndex, this.orders.length - 1)];
    }
    loadOrder(idx) {
      this.orderIndex = idx;
      const order = this.getCurrentOrder();
      const top = splitDigits(order.minuend);
      const bot = splitDigits(order.subtrahend);
      this.origTopDigits = [top[0], top[1], top[2]];
      this.topDigits = [top[0], top[1], top[2]];
      this.bottomDigits = [bot[0], bot[1], bot[2]];
      this.answerDigits = [0, 0, 0];
      this.answerTouched = [false, false, false];
      this.lockedCols = [false, false, false];
      this.activeCol = 2;
      this.orderTimer = ORDER_TIME_LIMIT;
      this.orderTransitioning = false;
      this.gustActive = false;
      this.gustTimeLeft = 0;
      this.gustCooldown = this.mode === "relaxed" ? 9999 : idx >= 2 ? import_phaser3.default.Math.Between(9, 13) : 9999;
      this.clearWindVisuals();
      this.updateGuidanceBanner();
      this.syncSharedState();
      this.rebuildUI();
    }
    syncSharedState() {
      const gs = sharedState.gameState;
      gs.screen = "playing";
      gs.score = this.score;
      gs.lives = 3;
      gs.orderIndex = this.orderIndex;
      gs.totalOrders = this.orders.length;
      gs.activeCol = this.activeCol;
      gs.topDigits = [this.topDigits[0], this.topDigits[1], this.topDigits[2]];
      gs.bottomDigits = [this.bottomDigits[0], this.bottomDigits[1], this.bottomDigits[2]];
      gs.answerDigits = [
        this.answerTouched[0] || this.lockedCols[0] ? this.answerDigits[0] : null,
        this.answerTouched[1] || this.lockedCols[1] ? this.answerDigits[1] : null,
        this.answerTouched[2] || this.lockedCols[2] ? this.answerDigits[2] : null
      ];
      gs.lockedCols = [this.lockedCols[0], this.lockedCols[1], this.lockedCols[2]];
      gs.gustActive = this.gustActive;
      gs.streak = this.streak;
      gs.magnetCharges = this.magnetCharges;
      gs.chuteCharges = this.chuteCharges;
      gs.mode = this.mode;
      gs.player = {
        x: Math.round(this.colRects[this.activeCol].x),
        y: Math.round(this.colRects[this.activeCol].botY),
        score: this.score,
        streak: this.streak
      };
    }
    columnNeedsBorrow(col) {
      return !this.lockedCols[col] && this.topDigits[col] < this.bottomDigits[col];
    }
    updateGuidanceBanner(customMsg, tone) {
      if (customMsg) {
        this.bannerMessage = customMsg;
        this.bannerTone = tone ?? "info";
      } else if (this.gustActive) {
        this.bannerMessage = "STORM GUST! Tap rattling Ones crates to steady (+25)!";
        this.bannerTone = "gust";
      } else {
        const col = this.activeCol;
        const top = this.topDigits[col];
        const bot = this.bottomDigits[col];
        const colName = COL_NAMES[col];
        if (top < bot) {
          if (col === 2 && this.topDigits[1] === 0) {
            this.bannerMessage = `BORROW ACROSS 0! Tens is 0 \u2014 unpack a Hundred-Pallet first!`;
          } else {
            const donor = col === 2 ? "Ten-Rod" : "Hundred-Pallet";
            const verb = isCoarsePointer() ? "Drag or tap Unpack on a" : "Drag a";
            this.bannerMessage = `${colName}: ${top} < ${bot}! ${verb} ${donor} into the Splitter Press!`;
          }
          this.bannerTone = "warn";
        } else {
          const order = this.getCurrentOrder();
          const prefix = order.priority ? "PRIORITY! " : "";
          this.bannerMessage = `${prefix}${colName}: ${top} \u2212 ${bot} = ? Set the scale & tap LOCK!`;
          this.bannerTone = "info";
        }
      }
      this.refreshBannerVisual();
    }
    refreshBannerVisual() {
      if (!this.statusBannerText || !this.statusBannerText.scene || !this.statusBannerBg || !this.statusBannerBg.scene) {
        return;
      }
      this.statusBannerText.setText(this.bannerMessage);
      const { x, y, w, h } = this.statusBannerRect;
      this.statusBannerBg.clear();
      const fillMap = {
        info: 1518398,
        warn: 6040338,
        good: 1460781,
        gust: 1852774
      };
      const strokeMap = {
        info: 6067400,
        warn: 16096829,
        good: 6086797,
        gust: 8246268
      };
      this.statusBannerBg.fillStyle(fillMap[this.bannerTone], 0.96).fillRoundedRect(x, y, w, h, 10);
      this.statusBannerBg.lineStyle(2, strokeMap[this.bannerTone], 1).strokeRoundedRect(x, y, w, h, 10);
    }
    // =========================================================================
    // CORE MATH & WORKSHOP INTERACTIONS
    // =========================================================================
    /**
     * Unpacks 1 unit from sourceCol (0 = Hundreds, 1 = Tens) into +10 in sourceCol + 1.
     */
    performUnpack(sourceCol) {
      if (this.orderTransitioning || this.shiftFinishing) return false;
      if (this.lockedCols[sourceCol]) {
        audio.play("sfx_nudge_buzz", 0.5);
        this.updateGuidanceBanner("That column is already locked on the Cargo Scale!", "warn");
        return false;
      }
      if (this.topDigits[sourceCol] <= 0) {
        audio.play("sfx_nudge_buzz", 0.6);
        if (sourceCol === 1 && this.topDigits[0] > 0) {
          this.updateGuidanceBanner("Tens is empty (0)! Unpack a Hundred-Pallet first!", "warn");
          this.flashColumn(0, 16106590);
        } else {
          this.updateGuidanceBanner(`No ${COL_NAMES[sourceCol]} left to unpack!`, "warn");
        }
        return false;
      }
      const targetCol = sourceCol + 1;
      if (this.lockedCols[targetCol]) {
        audio.play("sfx_nudge_buzz", 0.5);
        this.updateGuidanceBanner(`${COL_NAMES[targetCol]} is already solved!`, "warn");
        return false;
      }
      this.topDigits[sourceCol] -= 1;
      this.topDigits[targetCol] += 10;
      this.borrowsPerformed += 1;
      audio.play("sfx_splitter_press", 0.75);
      this.animateSplitterUnpack(sourceCol, targetCol);
      this.syncSharedState();
      this.updateGuidanceBanner();
      this.rebuildUI();
      return true;
    }
    triggerSmartUnpack() {
      if (this.activeCol === 2) {
        if (this.topDigits[1] > 0) return this.performUnpack(1);
        if (this.topDigits[0] > 0) return this.performUnpack(0);
      } else if (this.activeCol === 1) {
        if (this.topDigits[0] > 0) return this.performUnpack(0);
      }
      audio.play("sfx_nudge_buzz", 0.5);
      return false;
    }
    setDigitValue(col, value) {
      if (this.orderTransitioning || this.shiftFinishing || this.lockedCols[col]) return;
      if (col !== this.activeCol) return;
      const clamped = (Math.round(value) % 10 + 10) % 10;
      this.answerDigits[col] = clamped;
      this.answerTouched[col] = true;
      audio.play("sfx_tick", 0.55);
      this.syncSharedState();
      this.rebuildUI();
    }
    adjustActiveDigit(delta) {
      if (this.orderTransitioning || this.shiftFinishing) return;
      const col = this.activeCol;
      const next = ((this.answerDigits[col] + delta) % 10 + 10) % 10;
      this.setDigitValue(col, next);
    }
    tryLockActiveColumn() {
      if (this.orderTransitioning || this.shiftFinishing) return false;
      const col = this.activeCol;
      const top = this.topDigits[col];
      const bot = this.bottomDigits[col];
      if (top < bot) {
        audio.play("sfx_nudge_buzz", 0.7);
        this.flashColumn(col, 15680580);
        this.cameras.main.shake(140, 4e-3);
        if (col === 2 && this.topDigits[1] === 0) {
          this.updateGuidanceBanner("BORROW ACROSS 0! Unpack a Hundred-Pallet first!", "warn");
          this.flashColumn(0, 16106590);
        } else {
          const donor = col === 2 ? "Ten-Rod" : "Hundred-Pallet";
          this.updateGuidanceBanner(`Not enough ${COL_NAMES[col]} (${top} < ${bot})! Unpack a ${donor}!`, "warn");
        }
        return false;
      }
      const expected = top - bot;
      const chosen = this.answerDigits[col];
      if (chosen !== expected) {
        this.mistakes += 1;
        this.streak = 0;
        audio.play("sfx_nudge_buzz", 0.65);
        this.flashColumn(col, 16347926);
        this.cameras.main.shake(120, 3e-3);
        this.updateGuidanceBanner(`Check ${COL_NAMES[col]}: ${top} \u2212 ${bot} = ? (not ${chosen})`, "warn");
        this.syncSharedState();
        return false;
      }
      this.lockedCols[col] = true;
      this.answerTouched[col] = true;
      audio.play("sfx_col_lock", 0.75);
      this.spawnFloatingText(
        this.colRects[col].x,
        this.colRects[col].botY - 12,
        `${COL_NAMES[col]} LOCKED!`,
        "#7ef5a5"
      );
      if (col === 2) {
        this.activeCol = 1;
        this.updateGuidanceBanner();
        this.syncSharedState();
        this.rebuildUI();
      } else if (col === 1) {
        if (this.topDigits[0] === 0 && this.bottomDigits[0] === 0) {
          this.answerDigits[0] = 0;
          this.lockedCols[0] = true;
          this.completeCurrentOrder();
        } else {
          this.activeCol = 0;
          this.updateGuidanceBanner();
          this.syncSharedState();
          this.rebuildUI();
        }
      } else {
        this.completeCurrentOrder();
      }
      return true;
    }
    triggerCraneMagnet() {
      if (this.orderTransitioning || this.shiftFinishing) return false;
      if (this.magnetCharges <= 0) {
        audio.play("sfx_nudge_buzz", 0.45);
        this.updateGuidanceBanner("Crane Magnet recharging! Complete 2 orders for +1 charge.", "warn");
        return false;
      }
      const col = this.activeCol;
      if (this.topDigits[col] < this.bottomDigits[col]) {
        audio.play("sfx_nudge_buzz", 0.6);
        this.updateGuidanceBanner("Unpack crates at the Splitter Press before using Crane Magnet!", "warn");
        return false;
      }
      this.magnetCharges -= 1;
      audio.play("sfx_tool", 0.75);
      const expected = this.topDigits[col] - this.bottomDigits[col];
      this.answerDigits[col] = expected;
      this.answerTouched[col] = true;
      this.spawnFloatingText(this.colRects[col].x, this.colRects[col].botY - 30, "MAGNET SNAP!", "#7dd3fc");
      return this.tryLockActiveColumn();
    }
    triggerRollerChute() {
      if (this.orderTransitioning || this.shiftFinishing) return false;
      if (this.chuteCharges <= 0) {
        audio.play("sfx_nudge_buzz", 0.45);
        this.updateGuidanceBanner("Roller Chute recharging! Complete 2 orders for +1 charge.", "warn");
        return false;
      }
      const col = this.activeCol;
      if (this.topDigits[col] >= this.bottomDigits[col]) {
        audio.play("sfx_nudge_buzz", 0.5);
        this.updateGuidanceBanner(`${COL_NAMES[col]} has enough crates \u2014 no borrowing needed!`, "info");
        return false;
      }
      let sourceCol = null;
      if (col === 2) {
        sourceCol = this.topDigits[1] > 0 ? 1 : this.topDigits[0] > 0 ? 0 : null;
      } else if (col === 1) {
        sourceCol = this.topDigits[0] > 0 ? 0 : null;
      }
      if (sourceCol === null) return false;
      this.chuteCharges -= 1;
      audio.play("sfx_tool", 0.7);
      return this.performUnpack(sourceCol);
    }
    steadyStormGust() {
      if (!this.gustActive) return false;
      this.gustActive = false;
      this.gustTimeLeft = 0;
      this.gustCooldown = import_phaser3.default.Math.Between(14, 20);
      this.clearWindVisuals();
      this.score += 25;
      audio.play("sfx_col_lock", 0.65, 1.15);
      this.spawnFloatingText(this.colRects[2].x, this.colRects[2].topY + 20, "STEADIED! +25", "#7dd3fc");
      this.updateGuidanceBanner();
      this.syncSharedState();
      this.rebuildUI();
      return true;
    }
    completeCurrentOrder() {
      this.orderTransitioning = true;
      this.gustActive = false;
      this.clearWindVisuals();
      const order = this.getCurrentOrder();
      const ratio = Math.max(0, this.orderTimer / ORDER_TIME_LIMIT);
      const stars = ratio >= 0.58 ? 3 : ratio >= 0.28 ? 2 : 1;
      const speedBonus = stars === 3 ? 100 : stars === 2 ? 60 : 30;
      const priorityBonus = order.priority ? 150 : 0;
      this.streak += 1;
      if (this.streak > this.bestStreak) this.bestStreak = this.streak;
      const streakBonus = Math.min(this.streak * 20, 120);
      const gained = 150 + speedBonus + priorityBonus + streakBonus;
      this.score += gained;
      this.starsEarned += stars;
      if ((this.orderIndex + 1) % 2 === 0) {
        this.magnetCharges = Math.min(3, this.magnetCharges + 1);
        this.chuteCharges = Math.min(3, this.chuteCharges + 1);
      }
      audio.play("sfx_scale_chime", 0.8);
      this.updateGuidanceBanner(
        `DISPATCHED! ${order.minuend} \u2212 ${order.subtrahend} = ${order.difference}  (+${gained} pts, ${"\u2605".repeat(stars)})`,
        "good"
      );
      this.syncSharedState();
      this.rebuildUI();
      this.spawnCelebrationBurst(this.scale.width * 0.38, this.colRects[1].botY);
      this.time.delayedCall(1250, () => {
        if (!this.scene.isActive("WorkshopScene")) return;
        if (this.orderIndex + 1 >= this.orders.length) {
          void this.finishShift();
        } else {
          this.loadOrder(this.orderIndex + 1);
        }
      });
    }
    async finishShift() {
      if (this.shiftFinishing) return;
      this.shiftFinishing = true;
      const isNewHigh = await sharedState.recordShiftResult(
        this.score,
        this.orders.length,
        this.bestStreak
      );
      const stats = {
        score: this.score,
        ordersCompleted: this.orders.length,
        totalOrders: this.orders.length,
        starsEarned: this.starsEarned,
        maxStars: this.orders.length * 3,
        bestStreak: this.bestStreak,
        borrowsPerformed: this.borrowsPerformed,
        mistakes: this.mistakes,
        mode: this.mode,
        isNewHighScore: isNewHigh
      };
      if (this.scene.isActive("WorkshopScene")) {
        this.scene.start("SummaryScene", stats);
      }
    }
    // =========================================================================
    // DRAG-AND-DROP HELPERS
    // =========================================================================
    startDrag(sourceCol, pointer) {
      if (this.orderTransitioning || this.shiftFinishing) return;
      if (this.lockedCols[sourceCol] || this.topDigits[sourceCol] <= 0) {
        if (sourceCol === 1 && this.topDigits[0] > 0) {
          audio.play("sfx_nudge_buzz", 0.6);
          this.updateGuidanceBanner("Tens is 0! Drag a Hundred-Pallet to the Splitter Press first!", "warn");
          this.flashColumn(0, 16106590);
        }
        return;
      }
      audio.unlockAndStartBgm();
      audio.play("sfx_crate_thud", 0.5, 1.1);
      this.dragSourceCol = sourceCol;
      const key = BLOCK_KEYS[sourceCol];
      const scale = sourceCol === 0 ? 0.32 : 0.3;
      this.dragGhost = this.add.image(pointer.x, pointer.y, key).setScale(scale).setAlpha(0.92).setDepth(50);
      this.fxLayer.add(this.dragGhost);
      this.dragRope = this.add.graphics().setDepth(49);
      this.fxLayer.add(this.dragRope);
      this.drawDragRope(pointer.x, pointer.y);
      this.updateSplitterHoverHighlight(pointer.x, pointer.y);
    }
    drawDragRope(px, py) {
      if (!this.dragRope || this.dragSourceCol === null) return;
      const src = this.colRects[this.dragSourceCol];
      this.dragRope.clear();
      this.dragRope.lineStyle(4, 16106590, 0.85);
      this.dragRope.beginPath();
      this.dragRope.moveTo(src.x, src.topY + src.topH * 0.5);
      this.dragRope.lineTo(px, py);
      this.dragRope.strokePath();
    }
    getExpandedSplitterBounds() {
      return new import_phaser3.default.Geom.Rectangle(
        this.splitterBounds.x - 26,
        this.splitterBounds.y - 26,
        this.splitterBounds.width + 52,
        this.splitterBounds.height + 52
      );
    }
    updateSplitterHoverHighlight(px, py) {
      if (!this.splitterGlow) return;
      const hovered = import_phaser3.default.Geom.Rectangle.Contains(this.getExpandedSplitterBounds(), px, py);
      this.splitterGlow.clear();
      if (this.dragSourceCol !== null) {
        this.splitterGlow.lineStyle(4, hovered ? 6086797 : 16106590, hovered ? 1 : 0.75);
        this.splitterGlow.strokeRoundedRect(
          this.splitterBounds.x - 6,
          this.splitterBounds.y - 6,
          this.splitterBounds.width + 12,
          this.splitterBounds.height + 12,
          14
        );
      }
    }
    endDrag() {
      this.dragSourceCol = null;
      if (this.dragGhost) {
        this.dragGhost.destroy();
        this.dragGhost = null;
      }
      if (this.dragRope) {
        this.dragRope.destroy();
        this.dragRope = null;
      }
      if (this.splitterGlow) {
        this.splitterGlow.clear();
      }
    }
    // =========================================================================
    // VISUAL FEEDBACK & ANIMATIONS
    // =========================================================================
    animateSplitterUnpack(sourceCol, targetCol) {
      const sx = this.splitterBounds.centerX;
      const sy = this.splitterBounds.centerY;
      const tx = this.colRects[targetCol].x;
      const ty = this.colRects[targetCol].topY + this.colRects[targetCol].topH * 0.5;
      if (this.splitterSprite) {
        this.tweens.add({
          targets: this.splitterSprite,
          scaleX: this.splitterSprite.scaleX * 0.88,
          scaleY: this.splitterSprite.scaleY * 1.12,
          duration: 95,
          yoyo: true,
          ease: "Back.easeOut"
        });
      }
      const blockKey = BLOCK_KEYS[targetCol];
      const blockScale = targetCol === 1 ? 0.14 : 0.12;
      for (let i = 0; i < 10; i++) {
        const sp = this.add.image(sx, sy, blockKey).setScale(blockScale).setAlpha(0.95);
        this.fxLayer.add(sp);
        this.tweens.add({
          targets: sp,
          x: tx + import_phaser3.default.Math.Between(-24, 24),
          y: ty + import_phaser3.default.Math.Between(-18, 18),
          angle: import_phaser3.default.Math.Between(-18, 18),
          duration: 340 + i * 28,
          ease: "Cubic.easeOut",
          onComplete: () => sp.destroy()
        });
      }
      this.spawnFloatingText(
        this.colRects[sourceCol].x,
        this.colRects[sourceCol].topY + 14,
        "\u22121",
        "#fca5a5"
      );
      this.spawnFloatingText(tx, this.colRects[targetCol].topY + 14, "+10", "#7ef5a5");
    }
    flashColumn(col, color) {
      const r = this.colRects[col];
      const overlay = this.add.rectangle(
        r.x,
        r.topY + (r.botY + r.botH - r.topY) / 2,
        r.w,
        r.botY + r.botH - r.topY,
        color,
        0.28
      );
      this.fxLayer.add(overlay);
      this.tweens.add({
        targets: overlay,
        alpha: 0,
        duration: 380,
        onComplete: () => overlay.destroy()
      });
    }
    spawnFloatingText(x, y, msg, color) {
      const txt = this.add.text(x, y, msg, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "20px",
        color,
        stroke: "#0d1a26",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.fxLayer.add(txt);
      this.tweens.add({
        targets: txt,
        y: y - 34,
        alpha: 0,
        duration: 820,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    spawnCelebrationBurst(cx, cy) {
      const colors = [16765545, 8320421, 8246268, 16096829];
      for (let i = 0; i < 18; i++) {
        const ang = Math.PI * 2 * i / 18 + import_phaser3.default.Math.FloatBetween(-0.15, 0.15);
        const dist = import_phaser3.default.Math.Between(45, 130);
        const dot = this.add.circle(cx, cy, import_phaser3.default.Math.Between(4, 7), colors[i % colors.length], 1);
        this.fxLayer.add(dot);
        this.tweens.add({
          targets: dot,
          x: cx + Math.cos(ang) * dist,
          y: cy + Math.sin(ang) * dist - 20,
          alpha: 0,
          scale: 0.3,
          duration: 680,
          ease: "Cubic.easeOut",
          onComplete: () => dot.destroy()
        });
      }
    }
    triggerStormGust() {
      if (this.gustActive || this.orderTransitioning || this.mode === "relaxed") return;
      this.gustActive = true;
      this.gustTimeLeft = 4.5;
      this.gustPhase = 0;
      audio.play("sfx_storm_gust", 0.65);
      this.updateGuidanceBanner();
      this.syncSharedState();
      this.clearWindVisuals();
      const w = this.scale.width;
      const h = this.scale.height;
      for (let i = 0; i < 12; i++) {
        const line = this.add.rectangle(
          import_phaser3.default.Math.Between(-200, w),
          import_phaser3.default.Math.Between(60, h - 40),
          import_phaser3.default.Math.Between(80, 180),
          3,
          14218239,
          import_phaser3.default.Math.FloatBetween(0.25, 0.55)
        );
        this.windLayer.add(line);
        this.windStreaks.push({ line, speed: import_phaser3.default.Math.Between(520, 860) });
      }
    }
    clearWindVisuals() {
      this.windLayer.removeAll(true);
      this.windStreaks = [];
    }
    // =========================================================================
    // RESPONSIVE LAYOUT & RENDERING
    // =========================================================================
    rebuildUI() {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 480 || w < 860;
      const tiny = h < 420;
      const bgScale = Math.max(w / this.bg.width, h / this.bg.height);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      this.boardLayer.removeAll(true);
      this.hudLayer.removeAll(true);
      this.onesCrateSprites = [];
      this.pressureLamps = [null, null, null];
      const order = this.getCurrentOrder();
      const padX = compact ? 10 : 18;
      const topHudH = tiny ? 46 : compact ? 52 : 60;
      const bannerH = tiny ? 30 : compact ? 34 : 38;
      const hudBg = this.add.graphics();
      hudBg.fillStyle(1254454, 0.94).fillRect(0, 0, w, topHudH);
      hudBg.lineStyle(2, 5013422, 1).lineBetween(0, topHudH, w, topHudH);
      this.hudLayer.add(hudBg);
      const orderTag = this.add.text(padX, topHudH * 0.34, `ORDER ${this.orderIndex + 1}/${this.orders.length}`, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: tiny ? "14px" : compact ? "16px" : "18px",
        color: "#ffffff"
      }).setOrigin(0, 0.5);
      const subLbl = order.priority ? `\u2605 PRIORITY: ${order.label.toUpperCase()} (+150)` : `${order.label.toUpperCase()}`;
      const orderSub = this.add.text(padX, topHudH * 0.74, subLbl, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: tiny ? "10px" : "12px",
        color: order.priority ? "#ffd269" : "#8db7de"
      }).setOrigin(0, 0.5);
      this.hudLayer.add([orderTag, orderSub]);
      const barW = Math.min(compact ? 170 : 250, Math.max(110, w * 0.24));
      const barX = Math.max(padX + (compact ? 148 : 195), w * 0.32 - barW / 2);
      const barY = topHudH * 0.54;
      this.surchargeBarRect = { x: barX, y: barY, w: barW, h: tiny ? 10 : 12 };
      const barLabel = this.add.text(barX, topHudH * 0.26, "CARGO SPEED BONUS", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: tiny ? "9px" : "11px",
        color: "#a3c8ea"
      }).setOrigin(0, 0.5);
      this.surchargeStarsText = this.add.text(barX + barW, topHudH * 0.26, "\u2605\u2605\u2605", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: tiny ? "11px" : "13px",
        color: "#ffd269"
      }).setOrigin(1, 0.5);
      const barFrame = this.add.graphics();
      barFrame.fillStyle(726562, 1).fillRoundedRect(barX, barY, barW, this.surchargeBarRect.h, 5);
      barFrame.lineStyle(1.5, 4945052, 1).strokeRoundedRect(barX, barY, barW, this.surchargeBarRect.h, 5);
      this.surchargeBarFill = this.add.graphics();
      this.hudLayer.add([barLabel, this.surchargeStarsText, barFrame, this.surchargeBarFill]);
      this.updateSurchargeBarVisual();
      const btnSize = tiny ? 36 : 42;
      const menuBtnX = w - padX - btnSize / 2;
      const muteBtnX = menuBtnX - btnSize - 8;
      const scoreRightX = muteBtnX - btnSize / 2 - 14;
      const scoreTxt = this.add.text(scoreRightX, topHudH * 0.34, `SCORE ${this.score}`, {
        fontFamily: "SpaceMono, monospace",
        fontSize: tiny ? "14px" : compact ? "16px" : "18px",
        color: "#ffd269"
      }).setOrigin(1, 0.5);
      const streakTxt = this.add.text(scoreRightX, topHudH * 0.74, `STREAK \xD7${this.streak}`, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: tiny ? "10px" : "12px",
        color: this.streak >= 2 ? "#7ef5a5" : "#9fc2e4"
      }).setOrigin(1, 0.5);
      this.hudLayer.add([scoreTxt, streakTxt]);
      this.addHudIconButton(
        muteBtnX,
        topHudH / 2,
        btnSize,
        audio.isMuted() ? "OFF" : "SFX",
        () => {
          audio.unlockAndStartBgm();
          const nowMuted = audio.toggleMute();
          void sharedState.setMuted(nowMuted);
          this.rebuildUI();
        },
        audio.isMuted() ? "#f87171" : "#7ef5a5",
        "11px"
      );
      this.addHudIconButton(menuBtnX, topHudH / 2, btnSize, "\u2630", () => {
        audio.play("sfx_tick", 0.5);
        this.scene.start("TitleScene");
      });
      const bannerY = topHudH + (tiny ? 5 : 8);
      const bannerW = w - padX * 2;
      this.statusBannerRect = { x: padX, y: bannerY, w: bannerW, h: bannerH };
      this.statusBannerBg = this.add.graphics();
      this.hudLayer.add(this.statusBannerBg);
      const qmMini = this.add.image(padX + (tiny ? 18 : 22), bannerY + bannerH / 2, "quartermaster").setScale(tiny ? 0.11 : 0.14);
      this.statusBannerText = this.add.text(padX + (tiny ? 38 : 46), bannerY + bannerH / 2, this.bannerMessage, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: tiny ? "12px" : compact ? "14px" : "15px",
        color: "#ffffff",
        wordWrap: { width: bannerW - 56 }
      }).setOrigin(0, 0.5);
      this.hudLayer.add([qmMini, this.statusBannerText]);
      this.refreshBannerVisual();
      const workTop = bannerY + bannerH + (tiny ? 6 : 10);
      const workBot = h - (tiny ? 8 : 14);
      const workH = Math.max(200, workBot - workTop);
      const gapMain = compact ? 10 : 16;
      const rightW = Math.min(compact ? 220 : 285, Math.max(175, Math.floor((w - padX * 2) * 0.28)));
      const minusGutter = tiny ? 22 : 30;
      const leftAreaX = padX + minusGutter;
      const leftAreaW = w - padX * 2 - rightW - gapMain - minusGutter;
      const colGap = compact ? 8 : 12;
      const colW = Math.floor((leftAreaW - colGap * 2) / 3);
      const headerH = tiny ? 24 : 30;
      const innerH = workH - headerH;
      const topRowH = Math.floor(innerH * 0.45);
      const midRowH = Math.floor(innerH * 0.18);
      const botRowH = innerH - topRowH - midRowH - 8;
      const topRowY = workTop + headerH;
      const midRowY = topRowY + topRowH + 4;
      const botRowY = midRowY + midRowH + 4;
      const minusTxt = this.add.text(padX + minusGutter * 0.45, midRowY + midRowH / 2, "\u2212", {
        fontFamily: "SpaceMono, monospace",
        fontSize: tiny ? "28px" : "38px",
        color: "#ffd269",
        stroke: "#0c1824",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.boardLayer.add(minusTxt);
      const subBar = this.add.graphics();
      subBar.lineStyle(4, 15247416, 0.95);
      subBar.lineBetween(leftAreaX - 6, midRowY + midRowH + 2, leftAreaX + colW * 3 + colGap * 2 + 6, midRowY + midRowH + 2);
      this.boardLayer.add(subBar);
      for (let c = 0; c < 3; c++) {
        const col = c;
        const cx = leftAreaX + col * (colW + colGap) + colW / 2;
        const rect = {
          x: cx,
          y: workTop,
          w: colW,
          topY: topRowY,
          topH: topRowH,
          midY: midRowY,
          midH: midRowH,
          botY: botRowY,
          botH: botRowH
        };
        this.colRects[col] = rect;
        this.drawColumn(col, rect, tiny, compact);
      }
      const rightX = leftAreaX + leftAreaW + gapMain;
      this.drawRightStation(rightX, workTop, rightW, workH, tiny, compact);
    }
    drawColumn(col, r, tiny, compact) {
      const isActive = this.activeCol === col && !this.orderTransitioning;
      const isLocked = this.lockedCols[col];
      const needsBorrow = this.columnNeedsBorrow(col);
      const isAcrossZeroDonor = col === 0 && this.activeCol === 2 && this.topDigits[2] < this.bottomDigits[2] && this.topDigits[1] === 0;
      const leftX = r.x - r.w / 2;
      const hdrH = r.topY - r.y - 2;
      const hdrG = this.add.graphics();
      hdrG.fillStyle(isLocked ? 1788722 : isActive ? 2513031 : 1517882, 0.96).fillRoundedRect(leftX, r.y, r.w, hdrH, { tl: 10, tr: 10, bl: 2, br: 2 });
      hdrG.lineStyle(2, isLocked ? 6086797 : isActive ? 16106590 : 4549518, 1).strokeRoundedRect(leftX, r.y, r.w, hdrH, { tl: 10, tr: 10, bl: 2, br: 2 });
      this.boardLayer.add(hdrG);
      const hdrLabel = this.add.text(leftX + 10, r.y + hdrH / 2, `${COL_NAMES[col]} (${COL_UNITS[col]})`, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: tiny ? "11px" : compact ? "12px" : "14px",
        color: isLocked ? "#9ef5be" : isActive ? "#ffe6a3" : "#bcd6ef"
      }).setOrigin(0, 0.5);
      this.boardLayer.add(hdrLabel);
      const lampColor = isLocked ? 4906624 : needsBorrow ? 15680580 : isAcrossZeroDonor ? 16096779 : 3900150;
      const lamp = this.add.circle(leftX + r.w - 14, r.y + hdrH / 2, tiny ? 5 : 6.5, lampColor, 1);
      lamp.setStrokeStyle(1.5, 16777215, 0.85);
      this.boardLayer.add(lamp);
      this.pressureLamps[col] = lamp;
      const topG = this.add.graphics();
      const topBorder = needsBorrow ? 15680580 : isAcrossZeroDonor ? 16106590 : isActive ? 8306933 : 4022402;
      topG.fillStyle(1847106, 0.88).fillRoundedRect(leftX, r.topY, r.w, r.topH, 8);
      topG.lineStyle(isActive || needsBorrow || isAcrossZeroDonor ? 3 : 2, topBorder, 1).strokeRoundedRect(leftX, r.topY, r.w, r.topH, 8);
      this.boardLayer.add(topG);
      const digitBadgeW = tiny ? 46 : 58;
      const digitBadgeH = tiny ? 32 : 40;
      const badgeX = leftX + r.w - digitBadgeW - 6;
      const badgeY = r.topY + 6;
      const badgeG = this.add.graphics();
      badgeG.fillStyle(858406, 0.96).fillRoundedRect(badgeX, badgeY, digitBadgeW, digitBadgeH, 7);
      badgeG.lineStyle(2, needsBorrow ? 15680580 : 15247416, 1).strokeRoundedRect(badgeX, badgeY, digitBadgeW, digitBadgeH, 7);
      this.boardLayer.add(badgeG);
      const topDigitTxt = this.add.text(badgeX + digitBadgeW / 2, badgeY + digitBadgeH / 2, `${this.topDigits[col]}`, {
        fontFamily: "SpaceMono, monospace",
        fontSize: tiny ? "20px" : "26px",
        color: needsBorrow ? "#ff8585" : "#ffffff"
      }).setOrigin(0.5);
      this.boardLayer.add(topDigitTxt);
      if (this.topDigits[col] !== this.origTopDigits[col]) {
        const origX = badgeX + digitBadgeW / 2;
        const origY = badgeY + digitBadgeH + (tiny ? 12 : 15);
        const origTxt = this.add.text(origX, origY, `${this.origTopDigits[col]}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: tiny ? "14px" : "16px",
          color: "#94a3b8"
        }).setOrigin(0.5);
        const slash = this.add.graphics();
        slash.lineStyle(2.5, 15680580, 0.95).lineBetween(origX - 10, origY + 8, origX + 10, origY - 8);
        this.boardLayer.add([origTxt, slash]);
      }
      const count = this.topDigits[col];
      const hasUnpackBtn = (col === 0 || col === 1) && !isLocked && count > 0;
      const unpackBtnH = hasUnpackBtn ? tiny ? 26 : 30 : 0;
      const blockAreaX = leftX + 8;
      const blockAreaY = r.topY + (tiny ? 8 : 10);
      const blockAreaW = r.w - digitBadgeW - 22;
      const blockAreaH = r.topH - unpackBtnH - (tiny ? 14 : 18);
      this.drawBlockVisuals(col, count, blockAreaX, blockAreaY, blockAreaW, blockAreaH, tiny);
      if (col === 0 || col === 1) {
        const dragZone = this.add.zone(leftX + r.w / 2, r.topY + (r.topH - unpackBtnH) / 2, r.w - 8, r.topH - unpackBtnH).setInteractive({ useHandCursor: count > 0 && !isLocked });
        dragZone.on("pointerdown", (pointer) => {
          this.startDrag(col, pointer);
        });
        this.boardLayer.add(dragZone);
        if (hasUnpackBtn) {
          const shouldHighlight = col === 1 && this.activeCol === 2 && this.topDigits[2] < this.bottomDigits[2] || col === 0 && (isAcrossZeroDonor || this.activeCol === 1 && this.topDigits[1] < this.bottomDigits[1]);
          const btnW = Math.min(r.w - 16, 152);
          const btnX = r.x;
          const btnY = r.topY + r.topH - unpackBtnH / 2 - 4;
          const uBtn = this.add.container(btnX, btnY);
          const uG = this.add.graphics();
          uG.fillStyle(shouldHighlight ? 14251782 : 2508649, 1).fillRoundedRect(-btnW / 2, -unpackBtnH / 2, btnW, unpackBtnH, 6);
          uG.lineStyle(2, shouldHighlight ? 16707722 : 7054553, 1).strokeRoundedRect(-btnW / 2, -unpackBtnH / 2, btnW, unpackBtnH, 6);
          const uLbl = this.add.text(0, 0, "UNPACK \u2192 +10", {
            fontFamily: "ChakraPetch, sans-serif",
            fontSize: tiny ? "11px" : "12px",
            color: shouldHighlight ? "#1b1105" : "#e2f0ff"
          }).setOrigin(0.5);
          const uHit = this.add.zone(0, 0, btnW, Math.max(36, unpackBtnH)).setInteractive({ useHandCursor: true });
          uHit.on("pointerdown", () => {
            audio.unlockAndStartBgm();
            this.performUnpack(col);
          });
          uBtn.add([uG, uLbl, uHit]);
          this.boardLayer.add(uBtn);
        }
      } else if (col === 2) {
        const steadyZone = this.add.zone(r.x, r.topY + r.topH / 2, r.w, r.topH).setInteractive({ useHandCursor: this.gustActive });
        steadyZone.on("pointerdown", () => {
          audio.unlockAndStartBgm();
          if (this.gustActive) {
            this.steadyStormGust();
          }
        });
        this.boardLayer.add(steadyZone);
      }
      const midG = this.add.graphics();
      midG.fillStyle(1319472, 0.94).fillRoundedRect(leftX, r.midY, r.w, r.midH, 8);
      midG.lineStyle(2, 4549261, 1).strokeRoundedRect(leftX, r.midY, r.w, r.midH, 8);
      this.boardLayer.add(midG);
      const dispatchTag = this.add.text(leftX + 10, r.midY + r.midH / 2, "DISPATCH", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: tiny ? "10px" : "11px",
        color: "#7da5c9"
      }).setOrigin(0, 0.5);
      const botDigitTxt = this.add.text(leftX + r.w - (tiny ? 28 : 35), r.midY + r.midH / 2, `${this.bottomDigits[col]}`, {
        fontFamily: "SpaceMono, monospace",
        fontSize: tiny ? "22px" : "28px",
        color: "#ffd269"
      }).setOrigin(0.5);
      this.boardLayer.add([dispatchTag, botDigitTxt]);
      const botG = this.add.graphics();
      botG.fillStyle(isLocked ? 1522217 : isActive ? 1981529 : 1385780, 0.94).fillRoundedRect(leftX, r.botY, r.w, r.botH, 8);
      botG.lineStyle(isActive ? 3 : 2, isLocked ? 6086797 : isActive ? 16106590 : 3890298, 1).strokeRoundedRect(leftX, r.botY, r.w, r.botH, 8);
      this.boardLayer.add(botG);
      const scalePlate = this.add.image(r.x, r.botY + r.botH * 0.5, "cargo_scale").setAlpha(isLocked ? 0.32 : 0.24);
      const spScale = Math.min((r.w - 16) / scalePlate.width, (r.botH - 10) / scalePlate.height) * 1.45;
      scalePlate.setScale(spScale);
      this.boardLayer.add(scalePlate);
      if (isLocked) {
        const valTxt = this.add.text(r.x, r.botY + r.botH * 0.42, `${this.answerDigits[col]}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: tiny ? "28px" : "38px",
          color: "#7ef5a5",
          stroke: "#0a1f14",
          strokeThickness: 5
        }).setOrigin(0.5);
        const okLbl = this.add.text(r.x, r.botY + r.botH * 0.8, "\u2713 WEIGHED", {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: tiny ? "11px" : "13px",
          color: "#9ef5be"
        }).setOrigin(0.5);
        this.boardLayer.add([valTxt, okLbl]);
      } else if (isActive) {
        const stepperY = r.botY + r.botH * 0.34;
        const stepBtnSize = tiny ? 36 : 44;
        const stepOffset = Math.min(r.w * 0.33, 56);
        this.addScaleStepButton(r.x - stepOffset, stepperY, stepBtnSize, "\u2212", () => this.adjustActiveDigit(-1));
        this.addScaleStepButton(r.x + stepOffset, stepperY, stepBtnSize, "+", () => this.adjustActiveDigit(1));
        const digitBoxW = tiny ? 42 : 52;
        const digitBoxH = tiny ? 38 : 46;
        const dBg = this.add.graphics();
        dBg.fillStyle(726562, 0.98).fillRoundedRect(r.x - digitBoxW / 2, stepperY - digitBoxH / 2, digitBoxW, digitBoxH, 8);
        dBg.lineStyle(2.5, 16106590, 1).strokeRoundedRect(r.x - digitBoxW / 2, stepperY - digitBoxH / 2, digitBoxW, digitBoxH, 8);
        const dTxt = this.add.text(r.x, stepperY, `${this.answerDigits[col]}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: tiny ? "24px" : "30px",
          color: "#ffffff"
        }).setOrigin(0.5);
        const dHit = this.add.zone(r.x, stepperY, digitBoxW, digitBoxH).setInteractive({ useHandCursor: true });
        dHit.on("pointerdown", () => {
          audio.unlockAndStartBgm();
          this.adjustActiveDigit(1);
        });
        this.boardLayer.add([dBg, dTxt, dHit]);
        const lockW = Math.min(r.w - 18, 150);
        const lockH = tiny ? 30 : 38;
        const lockY = r.botY + r.botH - lockH / 2 - (tiny ? 5 : 8);
        const isLastCol = col === 0 || col === 1 && this.topDigits[0] === 0 && this.bottomDigits[0] === 0;
        const lockLabel = isLastCol ? "WEIGH & SEND!" : "LOCK COLUMN";
        const lBtn = this.add.container(r.x, lockY);
        const lG = this.add.graphics();
        lG.fillStyle(needsBorrow ? 6042658 : 2271320, 1).fillRoundedRect(-lockW / 2, -lockH / 2, lockW, lockH, 8);
        lG.lineStyle(2, needsBorrow ? 16096829 : 10417598, 1).strokeRoundedRect(-lockW / 2, -lockH / 2, lockW, lockH, 8);
        const lTxt = this.add.text(0, 0, lockLabel, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: tiny ? "12px" : "14px",
          color: "#ffffff"
        }).setOrigin(0.5);
        const lHit = this.add.zone(0, 0, lockW, Math.max(40, lockH)).setInteractive({ useHandCursor: true });
        lHit.on("pointerdown", () => {
          audio.unlockAndStartBgm();
          this.tryLockActiveColumn();
        });
        lBtn.add([lG, lTxt, lHit]);
        this.boardLayer.add(lBtn);
      } else {
        const waitTxt = this.add.text(r.x, r.botY + r.botH / 2, "\u2190 NEXT", {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: tiny ? "12px" : "14px",
          color: "#6387ab"
        }).setOrigin(0.5);
        this.boardLayer.add(waitTxt);
      }
    }
    drawBlockVisuals(col, count, areaX, areaY, areaW, areaH, tiny) {
      if (count <= 0) {
        const emptyTxt = this.add.text(areaX + areaW / 2, areaY + areaH / 2, "EMPTY (0)", {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: tiny ? "11px" : "13px",
          color: "#6b8cad"
        }).setOrigin(0.5);
        this.boardLayer.add(emptyTxt);
        return;
      }
      const key = BLOCK_KEYS[col];
      const maxCols = col === 0 ? 3 : col === 1 ? 5 : 5;
      const rows = Math.ceil(count / maxCols);
      const cols = Math.min(count, maxCols);
      const cellW = areaW / Math.max(1, cols);
      const cellH = areaH / Math.max(1, rows);
      const srcW = col === 1 ? 128 : 256;
      const srcH = 256;
      const targetScale = Math.min(cellW * 0.86 / srcW, cellH * 0.86 / srcH, col === 0 ? 0.24 : col === 1 ? 0.25 : 0.16);
      for (let i = 0; i < count; i++) {
        const gc = i % maxCols;
        const gr = Math.floor(i / maxCols);
        const bx = areaX + (gc + 0.5) * (areaW / Math.min(maxCols, count - gr * maxCols > 0 ? Math.min(maxCols, count) : maxCols));
        const by = areaY + (gr + 0.5) * cellH;
        const sp = this.add.image(bx, by, key).setScale(targetScale);
        this.boardLayer.add(sp);
        if (col === 2) {
          this.onesCrateSprites.push({ sp, bx, by });
        }
      }
    }
    drawRightStation(x, y, w, h, tiny, compact) {
      const panelG = this.add.graphics();
      panelG.fillStyle(1451832, 0.92).fillRoundedRect(x, y, w, h, 12);
      panelG.lineStyle(2.5, 5211059, 1).strokeRoundedRect(x, y, w, h, 12);
      this.boardLayer.add(panelG);
      const cx = x + w / 2;
      const pressH = Math.floor(h * 0.52);
      const pressTitle = this.add.text(cx, y + (tiny ? 14 : 18), "SPLITTER PRESS", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: tiny ? "13px" : "16px",
        color: "#ffe08a"
      }).setOrigin(0.5);
      this.boardLayer.add(pressTitle);
      const spBoxX = x + 10;
      const spBoxY = y + (tiny ? 26 : 32);
      const spBoxW = w - 20;
      const spBoxH = pressH - (tiny ? 36 : 44);
      this.splitterBounds = new import_phaser3.default.Geom.Rectangle(spBoxX, spBoxY, spBoxW, spBoxH);
      const spBg = this.add.graphics();
      spBg.fillStyle(990249, 0.9).fillRoundedRect(spBoxX, spBoxY, spBoxW, spBoxH, 10);
      spBg.lineStyle(2, 15247416, 0.85).strokeRoundedRect(spBoxX, spBoxY, spBoxW, spBoxH, 10);
      this.boardLayer.add(spBg);
      this.splitterGlow = this.add.graphics();
      this.boardLayer.add(this.splitterGlow);
      const spImg = this.add.image(cx, spBoxY + spBoxH * 0.45, "splitter_press");
      const spScale = Math.min((spBoxW - 14) / 340, spBoxH * 0.72 / 245);
      spImg.setScale(spScale);
      this.splitterSprite = spImg;
      this.boardLayer.add(spImg);
      const spHint = this.add.text(cx, spBoxY + spBoxH - (tiny ? 11 : 14), "Drop 100 or 10 \u2192 Unpack \xD710", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: tiny ? "10px" : "12px",
        color: "#b8d7f5"
      }).setOrigin(0.5);
      this.boardLayer.add(spHint);
      const spHit = this.add.zone(cx, spBoxY + spBoxH / 2, spBoxW, spBoxH).setInteractive({ useHandCursor: true });
      spHit.on("pointerdown", () => {
        audio.unlockAndStartBgm();
        this.triggerSmartUnpack();
      });
      this.boardLayer.add(spHit);
      const toolsTop = y + pressH + (tiny ? 4 : 8);
      const toolsH = h - pressH - (tiny ? 12 : 16);
      const toolHdr = this.add.text(cx, toolsTop + (tiny ? 8 : 10), "WORKSHOP TOOLS", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: tiny ? "11px" : "13px",
        color: "#8db7de"
      }).setOrigin(0.5);
      this.boardLayer.add(toolHdr);
      const btnW = w - 20;
      const btnGap = tiny ? 6 : 8;
      const btnH = Math.max(36, Math.floor((toolsH - (tiny ? 24 : 30) - btnGap) / 2));
      const btn1Y = toolsTop + (tiny ? 22 : 26) + btnH / 2;
      const btn2Y = btn1Y + btnH + btnGap;
      this.addToolButton(
        cx,
        btn1Y,
        btnW,
        btnH,
        `ROLLER CHUTE  \xD7${this.chuteCharges}`,
        "Auto-unpack needed pack",
        this.chuteCharges > 0,
        2054789,
        tiny,
        compact,
        () => this.triggerRollerChute()
      );
      this.addToolButton(
        cx,
        btn2Y,
        btnW,
        btnH,
        `CRANE MAGNET  \xD7${this.magnetCharges}`,
        "Snap exact column crates",
        this.magnetCharges > 0,
        2909768,
        tiny,
        compact,
        () => this.triggerCraneMagnet()
      );
    }
    addToolButton(x, y, w, h, title, sub, enabled, fillColor, tiny, _compact, onClick) {
      const c = this.add.container(x, y);
      const g = this.add.graphics();
      g.fillStyle(enabled ? fillColor : 1845558, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 8);
      g.lineStyle(2, enabled ? 9028852 : 3886430, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, 8);
      const t = this.add.text(0, tiny ? -6 : -8, title, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: tiny ? "11px" : "13px",
        color: enabled ? "#ffffff" : "#6c8299"
      }).setOrigin(0.5);
      const s = this.add.text(0, tiny ? 7 : 9, sub, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: tiny ? "9px" : "11px",
        color: enabled ? "#c9e4ff" : "#53677a"
      }).setOrigin(0.5);
      const hit = this.add.zone(0, 0, w, Math.max(44, h)).setInteractive({ useHandCursor: enabled });
      hit.on("pointerdown", () => {
        audio.unlockAndStartBgm();
        onClick();
      });
      c.add([g, t, s, hit]);
      this.boardLayer.add(c);
    }
    addScaleStepButton(x, y, size, symbol, onClick) {
      const c = this.add.container(x, y);
      const g = this.add.graphics();
      g.fillStyle(2642554, 1).fillRoundedRect(-size / 2, -size / 2, size, size, 8);
      g.lineStyle(2, 9094391, 1).strokeRoundedRect(-size / 2, -size / 2, size, size, 8);
      const t = this.add.text(0, -1, symbol, {
        fontFamily: "SpaceMono, monospace",
        fontSize: size < 40 ? "20px" : "24px",
        color: "#ffffff"
      }).setOrigin(0.5);
      const hit = this.add.zone(0, 0, Math.max(44, size), Math.max(44, size)).setInteractive({ useHandCursor: true });
      hit.on("pointerdown", () => {
        audio.unlockAndStartBgm();
        onClick();
      });
      c.add([g, t, hit]);
      this.boardLayer.add(c);
    }
    addHudIconButton(x, y, size, icon, onClick, color = "#ffffff", fontSize) {
      const c = this.add.container(x, y);
      const bg = this.add.circle(0, 0, size / 2, 2046550, 1).setStrokeStyle(2, 6067400);
      const txt = this.add.text(0, 0, icon, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: fontSize ?? (size < 40 ? "15px" : "18px"),
        color
      }).setOrigin(0.5);
      const hit = this.add.zone(0, 0, Math.max(44, size), Math.max(44, size)).setInteractive({ useHandCursor: true });
      hit.on("pointerdown", onClick);
      c.add([bg, txt, hit]);
      this.hudLayer.add(c);
    }
    updateSurchargeBarVisual() {
      if (!this.surchargeBarFill) return;
      const { x, y, w, h } = this.surchargeBarRect;
      const ratio = import_phaser3.default.Math.Clamp(this.orderTimer / ORDER_TIME_LIMIT, 0, 1);
      const color = ratio >= 0.58 ? 4906624 : ratio >= 0.28 ? 16106590 : 16347926;
      this.surchargeBarFill.clear();
      if (ratio > 0) {
        this.surchargeBarFill.fillStyle(color, 1).fillRoundedRect(x + 1, y + 1, Math.max(4, (w - 2) * ratio), h - 2, 4);
      }
      if (this.surchargeStarsText) {
        const stars = ratio >= 0.58 ? "\u2605\u2605\u2605" : ratio >= 0.28 ? "\u2605\u2605\u2606" : "\u2605\u2606\u2606";
        this.surchargeStarsText.setText(stars);
      }
    }
    // =========================================================================
    // SIMULATION LOOP & HARDWARE GAMEPAD SUPPORT
    // =========================================================================
    stepSimulation(deltaMs) {
      const dt = Math.min(deltaMs, 100) / 1e3;
      this.elapsed += dt;
      if (!this.orderTransitioning && !this.shiftFinishing) {
        this.orderTimer = Math.max(0, this.orderTimer - dt);
        this.updateSurchargeBarVisual();
        if (this.gustActive) {
          this.gustTimeLeft -= dt;
          this.gustPhase += dt * 24;
          for (const item of this.onesCrateSprites) {
            item.sp.x = item.bx + Math.sin(this.gustPhase + item.by) * 5;
            item.sp.angle = Math.sin(this.gustPhase * 1.3 + item.bx) * 10;
          }
          for (const ws of this.windStreaks) {
            ws.line.x += ws.speed * dt;
            if (ws.line.x > this.scale.width + 120) {
              ws.line.x = -120;
              ws.line.y = import_phaser3.default.Math.Between(60, this.scale.height - 40);
            }
          }
          if (this.gustTimeLeft <= 0) {
            this.gustActive = false;
            this.gustCooldown = import_phaser3.default.Math.Between(14, 20);
            this.clearWindVisuals();
            for (const item of this.onesCrateSprites) {
              item.sp.x = item.bx;
              item.sp.angle = 0;
            }
            this.updateGuidanceBanner();
            this.syncSharedState();
          }
        } else if (this.mode !== "relaxed" && this.orderIndex >= 2) {
          this.gustCooldown -= dt;
          if (this.gustCooldown <= 0) {
            this.triggerStormGust();
          }
        }
      }
      const pulse = 0.55 + 0.45 * Math.sin(this.elapsed * 7.5);
      for (let c = 0; c < 3; c++) {
        const lamp = this.pressureLamps[c];
        if (!lamp) continue;
        if (this.columnNeedsBorrow(c)) {
          lamp.setScale(0.9 + pulse * 0.45);
          lamp.setAlpha(0.65 + pulse * 0.35);
        } else {
          lamp.setScale(1);
          lamp.setAlpha(1);
        }
      }
      this.pollHardwareGamepad(dt);
    }
    pollHardwareGamepad(dt) {
      if (this.padCooldown > 0) {
        this.padCooldown -= dt;
        return;
      }
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads[0];
      if (!pad) return;
      if (pad.buttons[12]?.pressed || pad.axes[1] < -0.6) {
        this.adjustActiveDigit(1);
        this.padCooldown = 0.2;
      } else if (pad.buttons[13]?.pressed || pad.axes[1] > 0.6) {
        this.adjustActiveDigit(-1);
        this.padCooldown = 0.2;
      } else if (pad.buttons[0]?.pressed) {
        this.tryLockActiveColumn();
        this.padCooldown = 0.28;
      } else if (pad.buttons[2]?.pressed) {
        this.triggerSmartUnpack();
        this.padCooldown = 0.28;
      } else if (pad.buttons[3]?.pressed) {
        if (this.gustActive) this.steadyStormGust();
        else this.triggerCraneMagnet();
        this.padCooldown = 0.3;
      }
    }
    update(_time, delta) {
      this.stepSimulation(delta);
    }
  };

  // src/scenes/SummaryScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());
  var SummaryScene = class extends import_phaser4.default.Scene {
    stats;
    bg;
    uiLayer;
    restarting = false;
    constructor() {
      super("SummaryScene");
    }
    init(data) {
      this.restarting = false;
      const d = data && typeof data === "object" ? data : {};
      this.stats = {
        score: Number.isFinite(d.score) ? Number(d.score) : 0,
        ordersCompleted: Number.isFinite(d.ordersCompleted) ? Number(d.ordersCompleted) : 8,
        totalOrders: Number.isFinite(d.totalOrders) ? Number(d.totalOrders) : 8,
        starsEarned: Number.isFinite(d.starsEarned) ? Number(d.starsEarned) : 20,
        maxStars: Number.isFinite(d.maxStars) ? Number(d.maxStars) : 24,
        bestStreak: Number.isFinite(d.bestStreak) ? Number(d.bestStreak) : 0,
        borrowsPerformed: Number.isFinite(d.borrowsPerformed) ? Number(d.borrowsPerformed) : 0,
        mistakes: Number.isFinite(d.mistakes) ? Number(d.mistakes) : 0,
        mode: d.mode ?? sharedState.selectedMode ?? "standard",
        isNewHighScore: Boolean(d.isNewHighScore)
      };
    }
    create() {
      this.restarting = false;
      audio.attach(this);
      sharedState.setScreen("gameover");
      audio.play("sfx_scale_chime", 0.75);
      this.bg = this.add.image(0, 0, "depot_floor").setOrigin(0.5);
      this.uiLayer = this.add.container(0, 0);
      this.buildLayout();
      const onResize = () => {
        if (!this.scene.isActive("SummaryScene")) return;
        this.buildLayout();
      };
      this.scale.on("resize", onResize);
      const onKeyDown = (e) => {
        if (e.code === "Enter" || e.code === "Space") {
          e.preventDefault();
          this.playAgain();
        }
      };
      this.input.keyboard?.on("keydown", onKeyDown);
      this.events.once("shutdown", () => {
        this.restarting = false;
        this.scale.off("resize", onResize);
        this.input.keyboard?.off("keydown", onKeyDown);
      });
    }
    buildLayout() {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 480 || w < 720;
      const bgScale = Math.max(w / this.bg.width, h / this.bg.height);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      this.uiLayer.removeAll(true);
      const scrim = this.add.rectangle(w / 2, h / 2, w, h, 726304, 0.56);
      this.uiLayer.add(scrim);
      const cardW = Math.min(compact ? 540 : 620, w - 32);
      const cardH = Math.min(compact ? 330 : 460, h - 24);
      const cx = w / 2;
      const cy = h / 2;
      const g = this.add.graphics();
      g.fillStyle(594202, 0.6).fillRoundedRect(cx - cardW / 2 + 6, cy - cardH / 2 + 8, cardW, cardH, 18);
      g.fillStyle(2046550, 0.97).fillRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      g.lineStyle(4, 16106590, 1).strokeRoundedRect(cx - cardW / 2, cy - cardH / 2, cardW, cardH, 16);
      g.fillStyle(2440274, 0.96).fillRoundedRect(cx - cardW / 2 + 10, cy - cardH / 2 + 10, cardW - 20, cardH - 20, 12);
      this.uiLayer.add(g);
      const topY = cy - cardH / 2 + (compact ? 44 : 62);
      const qm = this.add.image(cx - cardW / 2 + (compact ? 62 : 82), topY + 6, "quartermaster").setScale(compact ? 0.28 : 0.38);
      this.uiLayer.add(qm);
      const headerX = cx - cardW / 2 + (compact ? 110 : 150);
      const title = this.add.text(headerX, topY - (compact ? 10 : 14), "SHIFT COMPLETE!", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: compact ? "26px" : "36px",
        color: "#ffe08a",
        stroke: "#0e1b29",
        strokeThickness: 5
      }).setOrigin(0, 0.5);
      const subtitleText = this.stats.isNewHighScore ? "NEW DEPOT HIGH SCORE! Outstanding regrouping!" : "Every Alpine supply crate weighed and dispatched!";
      const subtitle = this.add.text(headerX, topY + (compact ? 18 : 24), subtitleText, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "13px" : "15px",
        color: "#d4e8fb"
      }).setOrigin(0, 0.5);
      this.uiLayer.add([title, subtitle]);
      const gridY = cy + (compact ? 4 : 6);
      const cells = [
        { label: "FINAL SCORE", value: `${this.stats.score}` },
        { label: "ORDERS SENT", value: `${this.stats.ordersCompleted} / ${this.stats.totalOrders}` },
        { label: "STARS EARNED", value: `\u2605 ${this.stats.starsEarned} / ${this.stats.maxStars}` },
        { label: "BEST STREAK", value: `${this.stats.bestStreak}` },
        { label: "BORROWS SPLIT", value: `${this.stats.borrowsPerformed}` },
        { label: "HIGH SCORE", value: `${sharedState.save.highScore}` }
      ];
      const colW = Math.floor((cardW - 60) / 3);
      const rowH = compact ? 54 : 72;
      const startX = cx - colW;
      const startY = gridY - rowH / 2 - 6;
      cells.forEach((cell, i) => {
        const col = i % 3;
        const row = Math.floor(i / 3);
        const bx = startX + col * colW;
        const by = startY + row * (rowH + 10);
        const box = this.add.graphics();
        box.fillStyle(1451832, 0.95).fillRoundedRect(bx - colW / 2 + 5, by - rowH / 2, colW - 10, rowH, 10);
        box.lineStyle(2, 4549518, 1).strokeRoundedRect(bx - colW / 2 + 5, by - rowH / 2, colW - 10, rowH, 10);
        const lTxt = this.add.text(bx, by - (compact ? 12 : 16), cell.label, {
          fontFamily: "ChakraPetch, sans-serif",
          fontSize: compact ? "10px" : "12px",
          color: "#8db7de"
        }).setOrigin(0.5);
        const vTxt = this.add.text(bx, by + (compact ? 10 : 12), cell.value, {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "17px" : "22px",
          color: i === 0 || i === 2 ? "#ffd269" : "#ffffff"
        }).setOrigin(0.5);
        this.uiLayer.add([box, lTxt, vTxt]);
      });
      const btnY = cy + cardH / 2 - (compact ? 42 : 56);
      const btnW = compact ? 180 : 210;
      const btnH = compact ? 46 : 54;
      const againBtn = this.makeButton(
        cx - btnW / 2 - 12,
        btnY,
        btnW,
        btnH,
        "\u25B6  PLAY AGAIN",
        15244092,
        16769182,
        "#1b1207",
        () => this.playAgain()
      );
      const titleBtn = this.makeButton(cx + btnW / 2 + 12, btnY, btnW, btnH, "TITLE MENU", 2771820, 7580123, "#ffffff", () => {
        if (this.restarting) return;
        this.restarting = true;
        audio.play("sfx_tick", 0.6);
        this.scene.start("TitleScene");
      });
      this.uiLayer.add([againBtn, titleBtn]);
    }
    makeButton(x, y, w, h, label, fill, stroke, textColor, onClick) {
      const c = this.add.container(x, y);
      const g = this.add.graphics();
      g.fillStyle(fill, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 12);
      g.lineStyle(3, stroke, 1).strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
      const t = this.add.text(0, 0, label, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "18px",
        color: textColor
      }).setOrigin(0.5);
      const hit = this.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
      hit.on("pointerover", () => c.setScale(1.03));
      hit.on("pointerout", () => c.setScale(1));
      hit.on("pointerdown", onClick);
      c.add([g, t, hit]);
      return c;
    }
    playAgain() {
      if (this.restarting) return;
      this.restarting = true;
      audio.play("sfx_col_lock", 0.7);
      this.scene.start("WorkshopScene", { mode: this.stats.mode });
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser5.default.AUTO,
    parent: "game-container",
    backgroundColor: "#162230",
    scale: {
      mode: import_phaser5.default.Scale.RESIZE,
      autoCenter: import_phaser5.default.Scale.NO_CENTER,
      width: window.innerWidth,
      height: window.innerHeight
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR"
    },
    fps: {
      target: 60,
      forceSetTimeOut: false
    },
    scene: [BootScene, TitleScene, WorkshopScene, SummaryScene]
  };
  var game = new import_phaser5.default.Game(config);
  game.events.once("ready", () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  });
  window.game = {
    get state() {
      return sharedState.gameState;
    },
    sim(seconds) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = 1e3 / 60;
      const workshop = game.scene.getScene("WorkshopScene");
      if (workshop && workshop.scene.isActive()) {
        for (let i = 0; i < steps; i++) {
          workshop.stepSimulation(dt);
        }
      }
    },
    pause() {
      game.scene.scenes.forEach((s) => {
        if (s.scene.isActive()) s.scene.pause();
      });
    },
    resume() {
      game.scene.scenes.forEach((s) => {
        if (s.scene.isPaused()) s.scene.resume();
      });
    },
    startShift(mode) {
      const title = game.scene.getScene("TitleScene");
      if (title && title.scene.isActive()) {
        title.launchShift(mode);
        return;
      }
      const active = game.scene.getScenes(true)[0];
      if (active) {
        active.scene.start("WorkshopScene", { mode: mode ?? sharedState.selectedMode });
      }
    },
    unpackColumn(sourceCol) {
      const ws = game.scene.getScene("WorkshopScene");
      return ws && ws.scene.isActive() ? ws.performUnpack(sourceCol) : false;
    },
    setAnswerDigit(col, value) {
      const ws = game.scene.getScene("WorkshopScene");
      if (ws && ws.scene.isActive()) {
        ws.setDigitValue(col, value);
      }
    },
    lockActiveColumn() {
      const ws = game.scene.getScene("WorkshopScene");
      return ws && ws.scene.isActive() ? ws.tryLockActiveColumn() : false;
    },
    useMagnet() {
      const ws = game.scene.getScene("WorkshopScene");
      return ws && ws.scene.isActive() ? ws.triggerCraneMagnet() : false;
    },
    useRollerChute() {
      const ws = game.scene.getScene("WorkshopScene");
      return ws && ws.scene.isActive() ? ws.triggerRollerChute() : false;
    },
    steadyGust() {
      const ws = game.scene.getScene("WorkshopScene");
      return ws && ws.scene.isActive() ? ws.steadyStormGust() : false;
    }
  };
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXprNVR5OS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9hdWRpby50cyIsICIuLi9zcmMvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3N0YXRlLnRzIiwgIi4uL3NyYy9zY2VuZXMvVGl0bGVTY2VuZS50cyIsICIuLi9zcmMvc2NlbmVzL1dvcmtzaG9wU2NlbmUudHMiLCAiLi4vc3JjL29yZGVycy50cyIsICIuLi9zcmMvc2NlbmVzL1N1bW1hcnlTY2VuZS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgVGl0bGVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1RpdGxlU2NlbmUnO1xuaW1wb3J0IHsgV29ya3Nob3BTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1dvcmtzaG9wU2NlbmUnO1xuaW1wb3J0IHsgU3VtbWFyeVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvU3VtbWFyeVNjZW5lJztcbmltcG9ydCB7IHNoYXJlZFN0YXRlIH0gZnJvbSAnLi9zdGF0ZSc7XG5pbXBvcnQgeyBEaWZmaWN1bHR5TW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIGJhY2tncm91bmRDb2xvcjogJyMxNjIyMzAnLFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gIH0sXG4gIHJlbmRlcjoge1xuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gIH0sXG4gIGZwczoge1xuICAgIHRhcmdldDogNjAsXG4gICAgZm9yY2VTZXRUaW1lT3V0OiBmYWxzZSxcbiAgfSxcbiAgc2NlbmU6IFtCb290U2NlbmUsIFRpdGxlU2NlbmUsIFdvcmtzaG9wU2NlbmUsIFN1bW1hcnlTY2VuZV0sXG59O1xuXG5jb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbi8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICBpZiAoY2FudmFzKSB7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuICB9XG59KTtcblxuLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwbGF5dGVzdGluZyBhbmQgaW5zcGVjdGlvblxud2luZG93LmdhbWUgPSB7XG4gIGdldCBzdGF0ZSgpIHtcbiAgICByZXR1cm4gc2hhcmVkU3RhdGUuZ2FtZVN0YXRlO1xuICB9LFxuICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgIGNvbnN0IGR0ID0gMTAwMCAvIDYwO1xuICAgIGNvbnN0IHdvcmtzaG9wID0gZ2FtZS5zY2VuZS5nZXRTY2VuZSgnV29ya3Nob3BTY2VuZScpIGFzIFdvcmtzaG9wU2NlbmUgfCB1bmRlZmluZWQ7XG4gICAgaWYgKHdvcmtzaG9wICYmIHdvcmtzaG9wLnNjZW5lLmlzQWN0aXZlKCkpIHtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICB3b3Jrc2hvcC5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgfVxuICB9LFxuICBwYXVzZSgpIHtcbiAgICBnYW1lLnNjZW5lLnNjZW5lcy5mb3JFYWNoKChzKSA9PiB7XG4gICAgICBpZiAocy5zY2VuZS5pc0FjdGl2ZSgpKSBzLnNjZW5lLnBhdXNlKCk7XG4gICAgfSk7XG4gIH0sXG4gIHJlc3VtZSgpIHtcbiAgICBnYW1lLnNjZW5lLnNjZW5lcy5mb3JFYWNoKChzKSA9PiB7XG4gICAgICBpZiAocy5zY2VuZS5pc1BhdXNlZCgpKSBzLnNjZW5lLnJlc3VtZSgpO1xuICAgIH0pO1xuICB9LFxuICBzdGFydFNoaWZ0KG1vZGU/OiBEaWZmaWN1bHR5TW9kZSkge1xuICAgIGNvbnN0IHRpdGxlID0gZ2FtZS5zY2VuZS5nZXRTY2VuZSgnVGl0bGVTY2VuZScpIGFzIFRpdGxlU2NlbmUgfCB1bmRlZmluZWQ7XG4gICAgaWYgKHRpdGxlICYmIHRpdGxlLnNjZW5lLmlzQWN0aXZlKCkpIHtcbiAgICAgIHRpdGxlLmxhdW5jaFNoaWZ0KG1vZGUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBhY3RpdmUgPSBnYW1lLnNjZW5lLmdldFNjZW5lcyh0cnVlKVswXTtcbiAgICBpZiAoYWN0aXZlKSB7XG4gICAgICBhY3RpdmUuc2NlbmUuc3RhcnQoJ1dvcmtzaG9wU2NlbmUnLCB7IG1vZGU6IG1vZGUgPz8gc2hhcmVkU3RhdGUuc2VsZWN0ZWRNb2RlIH0pO1xuICAgIH1cbiAgfSxcbiAgdW5wYWNrQ29sdW1uKHNvdXJjZUNvbDogMCB8IDEpIHtcbiAgICBjb25zdCB3cyA9IGdhbWUuc2NlbmUuZ2V0U2NlbmUoJ1dvcmtzaG9wU2NlbmUnKSBhcyBXb3Jrc2hvcFNjZW5lIHwgdW5kZWZpbmVkO1xuICAgIHJldHVybiB3cyAmJiB3cy5zY2VuZS5pc0FjdGl2ZSgpID8gd3MucGVyZm9ybVVucGFjayhzb3VyY2VDb2wpIDogZmFsc2U7XG4gIH0sXG4gIHNldEFuc3dlckRpZ2l0KGNvbDogMCB8IDEgfCAyLCB2YWx1ZTogbnVtYmVyKSB7XG4gICAgY29uc3Qgd3MgPSBnYW1lLnNjZW5lLmdldFNjZW5lKCdXb3Jrc2hvcFNjZW5lJykgYXMgV29ya3Nob3BTY2VuZSB8IHVuZGVmaW5lZDtcbiAgICBpZiAod3MgJiYgd3Muc2NlbmUuaXNBY3RpdmUoKSkge1xuICAgICAgd3Muc2V0RGlnaXRWYWx1ZShjb2wsIHZhbHVlKTtcbiAgICB9XG4gIH0sXG4gIGxvY2tBY3RpdmVDb2x1bW4oKSB7XG4gICAgY29uc3Qgd3MgPSBnYW1lLnNjZW5lLmdldFNjZW5lKCdXb3Jrc2hvcFNjZW5lJykgYXMgV29ya3Nob3BTY2VuZSB8IHVuZGVmaW5lZDtcbiAgICByZXR1cm4gd3MgJiYgd3Muc2NlbmUuaXNBY3RpdmUoKSA/IHdzLnRyeUxvY2tBY3RpdmVDb2x1bW4oKSA6IGZhbHNlO1xuICB9LFxuICB1c2VNYWduZXQoKSB7XG4gICAgY29uc3Qgd3MgPSBnYW1lLnNjZW5lLmdldFNjZW5lKCdXb3Jrc2hvcFNjZW5lJykgYXMgV29ya3Nob3BTY2VuZSB8IHVuZGVmaW5lZDtcbiAgICByZXR1cm4gd3MgJiYgd3Muc2NlbmUuaXNBY3RpdmUoKSA/IHdzLnRyaWdnZXJDcmFuZU1hZ25ldCgpIDogZmFsc2U7XG4gIH0sXG4gIHVzZVJvbGxlckNodXRlKCkge1xuICAgIGNvbnN0IHdzID0gZ2FtZS5zY2VuZS5nZXRTY2VuZSgnV29ya3Nob3BTY2VuZScpIGFzIFdvcmtzaG9wU2NlbmUgfCB1bmRlZmluZWQ7XG4gICAgcmV0dXJuIHdzICYmIHdzLnNjZW5lLmlzQWN0aXZlKCkgPyB3cy50cmlnZ2VyUm9sbGVyQ2h1dGUoKSA6IGZhbHNlO1xuICB9LFxuICBzdGVhZHlHdXN0KCkge1xuICAgIGNvbnN0IHdzID0gZ2FtZS5zY2VuZS5nZXRTY2VuZSgnV29ya3Nob3BTY2VuZScpIGFzIFdvcmtzaG9wU2NlbmUgfCB1bmRlZmluZWQ7XG4gICAgcmV0dXJuIHdzICYmIHdzLnNjZW5lLmlzQWN0aXZlKCkgPyB3cy5zdGVhZHlTdG9ybUd1c3QoKSA6IGZhbHNlO1xuICB9LFxufTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBhdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IHNoYXJlZFN0YXRlIH0gZnJvbSAnLi4vc3RhdGUnO1xuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0Jvb3RTY2VuZScpO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjMTYyMjMwJyk7XG5cbiAgICBjb25zdCBiYXJXID0gTWF0aC5taW4oMzQwLCB3aWR0aCAqIDAuNjUpO1xuICAgIGNvbnN0IGJhckggPSAxODtcbiAgICBjb25zdCBieCA9ICh3aWR0aCAtIGJhclcpIC8gMjtcbiAgICBjb25zdCBieSA9IGhlaWdodCAvIDI7XG5cbiAgICBjb25zdCBmcmFtZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgZnJhbWUuZmlsbFN0eWxlKDB4MjIzODRmLCAxKS5maWxsUm91bmRlZFJlY3QoYnggLSA0LCBieSAtIDQsIGJhclcgKyA4LCBiYXJIICsgOCwgNik7XG4gICAgZnJhbWUubGluZVN0eWxlKDIsIDB4NmJhNGQ5LCAxKS5zdHJva2VSb3VuZGVkUmVjdChieCAtIDQsIGJ5IC0gNCwgYmFyVyArIDgsIGJhckggKyA4LCA2KTtcblxuICAgIGNvbnN0IGZpbGwgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMubG9hZC5vbigncHJvZ3Jlc3MnLCAocDogbnVtYmVyKSA9PiB7XG4gICAgICBmaWxsLmNsZWFyKCk7XG4gICAgICBmaWxsLmZpbGxTdHlsZSgweGU4OWIzYywgMSkuZmlsbFJvdW5kZWRSZWN0KGJ4LCBieSwgTWF0aC5tYXgoOCwgYmFyVyAqIHApLCBiYXJILCA0KTtcbiAgICB9KTtcblxuICAgIC8vIFZpc3VhbCBhc3NldHNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2RlcG90X2Zsb29yJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9kZXBvdF9mbG9vci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2h1bmRyZWRfcGFsbGV0JywgJ2Fzc2V0cy9zcHJpdGVzL2h1bmRyZWRfcGFsbGV0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGVuX3JvZCcsICdhc3NldHMvc3ByaXRlcy90ZW5fcm9kLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnb25lX2NyYXRlJywgJ2Fzc2V0cy9zcHJpdGVzL29uZV9jcmF0ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NwbGl0dGVyX3ByZXNzJywgJ2Fzc2V0cy9zcHJpdGVzL3NwbGl0dGVyX3ByZXNzLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2FyZ29fc2NhbGUnLCAnYXNzZXRzL3Nwcml0ZXMvY2FyZ29fc2NhbGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdxdWFydGVybWFzdGVyJywgJ2Fzc2V0cy9zcHJpdGVzL3F1YXJ0ZXJtYXN0ZXIucG5nJyk7XG5cbiAgICAvLyBBdWRpbyBhc3NldHNcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2JnbV93b3Jrc2hvcCcsICdhc3NldHMvYXVkaW8vYmdtX2FscGluZV93b3Jrc2hvcC5tcDMnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9jcmF0ZV90aHVkJywgJ2Fzc2V0cy9hdWRpby9zZnhfY3JhdGVfdGh1ZC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9zcGxpdHRlcl9wcmVzcycsICdhc3NldHMvYXVkaW8vc2Z4X3NwbGl0dGVyX3ByZXNzLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3NjYWxlX2NoaW1lJywgJ2Fzc2V0cy9hdWRpby9zZnhfc2NhbGVfY2hpbWUud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfY29sX2xvY2snLCAnYXNzZXRzL2F1ZGlvL3NmeF9jb2xfbG9jay53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9udWRnZV9idXp6JywgJ2Fzc2V0cy9hdWRpby9zZnhfbnVkZ2VfYnV6ei53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9zdG9ybV9ndXN0JywgJ2Fzc2V0cy9hdWRpby9zZnhfc3Rvcm1fZ3VzdC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF90aWNrJywgJ2Fzc2V0cy9hdWRpby9zZnhfdGljay53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF90b29sJywgJ2Fzc2V0cy9hdWRpby9zZnhfdG9vbC53YXYnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBhdWRpby5hdHRhY2godGhpcyk7XG4gICAgLy8gU3RhcnQgaHlkcmF0aW5nIHNhdmUgZGF0YSBpbiB0aGUgYmFja2dyb3VuZCB3aXRob3V0IGJsb2NraW5nIGJvb3RcbiAgICB2b2lkIHNoYXJlZFN0YXRlLmh5ZHJhdGUoKTtcblxuICAgIGNvbnN0IGdvVGl0bGUgPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY2VuZS5pc0FjdGl2ZSgnQm9vdFNjZW5lJykpIHtcbiAgICAgICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICAgIFByb21pc2UucmFjZShbXG4gICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICAgIF0pLnRoZW4oZ29UaXRsZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGdvVGl0bGUoKTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3NmeF9jcmF0ZV90aHVkJ1xuICB8ICdzZnhfc3BsaXR0ZXJfcHJlc3MnXG4gIHwgJ3NmeF9zY2FsZV9jaGltZSdcbiAgfCAnc2Z4X2NvbF9sb2NrJ1xuICB8ICdzZnhfbnVkZ2VfYnV6eidcbiAgfCAnc2Z4X3N0b3JtX2d1c3QnXG4gIHwgJ3NmeF90aWNrJ1xuICB8ICdzZnhfdG9vbCc7XG5cbmNsYXNzIEF1ZGlvQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc291bmRNZ3I6IFBoYXNlci5Tb3VuZC5CYXNlU291bmRNYW5hZ2VyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmdtOiBQaGFzZXIuU291bmQuQmFzZVNvdW5kIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuXG4gIGF0dGFjaChzY2VuZTogUGhhc2VyLlNjZW5lKTogdm9pZCB7XG4gICAgdGhpcy5zb3VuZE1nciA9IHNjZW5lLnNvdW5kO1xuICAgIHRoaXMuc291bmRNZ3IubXV0ZSA9IHRoaXMubXV0ZWQ7XG4gIH1cblxuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgICBpZiAodGhpcy5zb3VuZE1ncikge1xuICAgICAgdGhpcy5zb3VuZE1nci5tdXRlID0gbXV0ZWQ7XG4gICAgfVxuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCk7XG4gICAgaWYgKCF0aGlzLm11dGVkKSB7XG4gICAgICB0aGlzLmVuc3VyZUJnbSgpO1xuICAgIH1cbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMudW5sb2NrZWQgPSB0cnVlO1xuICAgIGlmICghdGhpcy5zb3VuZE1ncikgcmV0dXJuO1xuICAgIGNvbnN0IHdlYkF1ZGlvID0gdGhpcy5zb3VuZE1nciBhcyBQaGFzZXIuU291bmQuV2ViQXVkaW9Tb3VuZE1hbmFnZXI7XG4gICAgaWYgKHdlYkF1ZGlvLmNvbnRleHQgJiYgd2ViQXVkaW8uY29udGV4dC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHdlYkF1ZGlvLmNvbnRleHQucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgICB0aGlzLmVuc3VyZUJnbSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbnN1cmVCZ20oKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnVubG9ja2VkIHx8ICF0aGlzLnNvdW5kTWdyIHx8IHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBpZiAodGhpcy5iZ20gJiYgdGhpcy5iZ20uaXNQbGF5aW5nKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGlmICghdGhpcy5iZ20pIHtcbiAgICAgICAgdGhpcy5iZ20gPSB0aGlzLnNvdW5kTWdyLmFkZCgnYmdtX3dvcmtzaG9wJywge1xuICAgICAgICAgIGxvb3A6IHRydWUsXG4gICAgICAgICAgdm9sdW1lOiAwLjI0LFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIGlmICghdGhpcy5iZ20uaXNQbGF5aW5nKSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBpZiBhdWRpbyBjb250ZXh0IG5vdCB5ZXQgdW5sb2NrZWRcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjY1LCByYXRlID0gMS4wKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMuc291bmRNZ3IpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgdGhpcy5zb3VuZE1nci5wbGF5KGtleSwgeyB2b2x1bWUsIHJhdGUgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgaWYgYXVkaW8gbm90IHJlYWR5XG4gICAgfVxuICB9XG59XG5cbmV4cG9ydCBjb25zdCBhdWRpbyA9IG5ldyBBdWRpb0NvbnRyb2xsZXIoKTtcbiIsICJpbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdib3Jyb3dfYnJpZGdlX3NhdmVfdjEnO1xuXG5leHBvcnQgY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICB0b3RhbE9yZGVyc0Rpc3BhdGNoZWQ6IDAsXG4gIGJlc3RTdHJlYWs6IDAsXG4gIG11dGVkOiBmYWxzZSxcbn07XG5cbmNvbnN0IG1lbW9yeUZhbGxiYWNrID0gbmV3IE1hcDxzdHJpbmcsIHVua25vd24+KCk7XG5cbmZ1bmN0aW9uIHNhbml0aXplU2F2ZShyYXc6IHVua25vd24pOiBTYXZlRGF0YSB7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIH1cbiAgY29uc3Qgb2JqID0gcmF3IGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUob2JqLmhpZ2hTY29yZSkgPyBNYXRoLm1heCgwLCBOdW1iZXIob2JqLmhpZ2hTY29yZSkpIDogMCxcbiAgICB0b3RhbE9yZGVyc0Rpc3BhdGNoZWQ6IE51bWJlci5pc0Zpbml0ZShvYmoudG90YWxPcmRlcnNEaXNwYXRjaGVkKVxuICAgICAgPyBNYXRoLm1heCgwLCBOdW1iZXIob2JqLnRvdGFsT3JkZXJzRGlzcGF0Y2hlZCkpXG4gICAgICA6IDAsXG4gICAgYmVzdFN0cmVhazogTnVtYmVyLmlzRmluaXRlKG9iai5iZXN0U3RyZWFrKSA/IE1hdGgubWF4KDAsIE51bWJlcihvYmouYmVzdFN0cmVhaykpIDogMCxcbiAgICBtdXRlZDogdHlwZW9mIG9iai5tdXRlZCA9PT0gJ2Jvb2xlYW4nID8gb2JqLm11dGVkIDogZmFsc2UsXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHJlc3VsdCA9IGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIHN0b3JhZ2UuZ2V0PFNhdmVEYXRhPihTQVZFX0tFWSwgREVGQVVMVF9TQVZFKSxcbiAgICAgICAgbmV3IFByb21pc2U8bnVsbD4oKHJlc29sdmUpID0+IHNldFRpbWVvdXQoKCkgPT4gcmVzb2x2ZShudWxsKSwgNjAwKSksXG4gICAgICBdKTtcbiAgICAgIHJldHVybiBzYW5pdGl6ZVNhdmUocmVzdWx0KTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSB9O1xuICAgIH1cbiAgfVxuXG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gd2luZG93LmxvY2FsU3RvcmFnZS5nZXRJdGVtKFNBVkVfS0VZKTtcbiAgICBpZiAocmF3KSB7XG4gICAgICByZXR1cm4gc2FuaXRpemVTYXZlKEpTT04ucGFyc2UocmF3KSk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICBjb25zdCBtZW0gPSBtZW1vcnlGYWxsYmFjay5nZXQoU0FWRV9LRVkpO1xuICAgIGlmIChtZW0pIHJldHVybiBzYW5pdGl6ZVNhdmUobWVtKTtcbiAgfVxuICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUgfTtcbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RTYXZlRGF0YShkYXRhOiBTYXZlRGF0YSk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBjbGVhbiA9IHNhbml0aXplU2F2ZShkYXRhKTtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBzdG9yYWdlLnNldChTQVZFX0tFWSwgY2xlYW4pO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGluLW1lbW9yeSBmYWxsYmFja1xuICAgIH1cbiAgfVxuXG4gIG1lbW9yeUZhbGxiYWNrLnNldChTQVZFX0tFWSwgY2xlYW4pO1xuICB0cnkge1xuICAgIHdpbmRvdy5sb2NhbFN0b3JhZ2Uuc2V0SXRlbShTQVZFX0tFWSwgSlNPTi5zdHJpbmdpZnkoY2xlYW4pKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIFNlY3VyaXR5RXJyb3IgaW4gc2FuZGJveGVkIGlmcmFtZXNcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShnZXRTbmFwc2hvdDogKCkgPT4gU2F2ZURhdGEpOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKFxuICAgICAgICAoKSA9PiAoeyBbU0FWRV9LRVldOiBzYW5pdGl6ZVNhdmUoZ2V0U25hcHNob3QoKSkgfSksXG4gICAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfVxuICAgICAgKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiAoKSA9PiB7fTtcbiAgICB9XG4gIH1cbiAgcmV0dXJuICgpID0+IHt9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNDb2Fyc2VQb2ludGVyKCk6IGJvb2xlYW4ge1xuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxufVxuIiwgImltcG9ydCB7IERFRkFVTFRfU0FWRSwgbG9hZFNhdmVEYXRhLCBwZXJzaXN0U2F2ZURhdGEsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICcuL3BsYXRmb3JtJztcbmltcG9ydCB7IERpZmZpY3VsdHlNb2RlLCBHYW1lSGFuZGxlU3RhdGUsIFNhdmVEYXRhLCBTY3JlZW5OYW1lIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBhdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgU2hhcmVkU3RhdGUge1xuICBzYXZlOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIHNlbGVjdGVkTW9kZTogRGlmZmljdWx0eU1vZGUgPSAnc3RhbmRhcmQnO1xuICBnYW1lU3RhdGU6IEdhbWVIYW5kbGVTdGF0ZSA9IHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgc2NvcmU6IDAsXG4gICAgbGl2ZXM6IDMsXG4gICAgb3JkZXJJbmRleDogMCxcbiAgICB0b3RhbE9yZGVyczogOCxcbiAgICBhY3RpdmVDb2w6IDIsXG4gICAgdG9wRGlnaXRzOiBbMCwgMCwgMF0sXG4gICAgYm90dG9tRGlnaXRzOiBbMCwgMCwgMF0sXG4gICAgYW5zd2VyRGlnaXRzOiBbbnVsbCwgbnVsbCwgbnVsbF0sXG4gICAgbG9ja2VkQ29sczogW2ZhbHNlLCBmYWxzZSwgZmFsc2VdLFxuICAgIGd1c3RBY3RpdmU6IGZhbHNlLFxuICAgIHN0cmVhazogMCxcbiAgICBtYWduZXRDaGFyZ2VzOiAyLFxuICAgIGNodXRlQ2hhcmdlczogMixcbiAgICBtb2RlOiAnc3RhbmRhcmQnLFxuICAgIHBsYXllcjogeyB4OiAwLCB5OiAwLCBzY29yZTogMCwgc3RyZWFrOiAwIH0sXG4gIH07XG5cbiAgcHJpdmF0ZSBoeWRyYXRlZCA9IGZhbHNlO1xuXG4gIGFzeW5jIGh5ZHJhdGUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMuaHlkcmF0ZWQpIHJldHVybjtcbiAgICB0aGlzLmh5ZHJhdGVkID0gdHJ1ZTtcbiAgICB0aGlzLnNhdmUgPSBhd2FpdCBsb2FkU2F2ZURhdGEoKTtcbiAgICBhdWRpby5zZXRNdXRlZCh0aGlzLnNhdmUubXV0ZWQpO1xuICAgIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5zYXZlKTtcbiAgfVxuXG4gIHNldFNjcmVlbihzY3JlZW46IFNjcmVlbk5hbWUpOiB2b2lkIHtcbiAgICB0aGlzLmdhbWVTdGF0ZS5zY3JlZW4gPSBzY3JlZW47XG4gIH1cblxuICBhc3luYyByZWNvcmRTaGlmdFJlc3VsdChzY29yZTogbnVtYmVyLCBvcmRlcnNDb21wbGV0ZWQ6IG51bWJlciwgYmVzdFN0cmVhazogbnVtYmVyKTogUHJvbWlzZTxib29sZWFuPiB7XG4gICAgY29uc3QgaXNOZXdIaWdoID0gc2NvcmUgPiB0aGlzLnNhdmUuaGlnaFNjb3JlO1xuICAgIGlmIChpc05ld0hpZ2gpIHtcbiAgICAgIHRoaXMuc2F2ZS5oaWdoU2NvcmUgPSBzY29yZTtcbiAgICB9XG4gICAgdGhpcy5zYXZlLnRvdGFsT3JkZXJzRGlzcGF0Y2hlZCArPSBvcmRlcnNDb21wbGV0ZWQ7XG4gICAgaWYgKGJlc3RTdHJlYWsgPiB0aGlzLnNhdmUuYmVzdFN0cmVhaykge1xuICAgICAgdGhpcy5zYXZlLmJlc3RTdHJlYWsgPSBiZXN0U3RyZWFrO1xuICAgIH1cbiAgICBhd2FpdCBwZXJzaXN0U2F2ZURhdGEodGhpcy5zYXZlKTtcbiAgICByZXR1cm4gaXNOZXdIaWdoO1xuICB9XG5cbiAgYXN5bmMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgICB0aGlzLnNhdmUubXV0ZWQgPSBtdXRlZDtcbiAgICBhdWRpby5zZXRNdXRlZChtdXRlZCk7XG4gICAgYXdhaXQgcGVyc2lzdFNhdmVEYXRhKHRoaXMuc2F2ZSk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IHNoYXJlZFN0YXRlID0gbmV3IFNoYXJlZFN0YXRlKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgYXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBzaGFyZWRTdGF0ZSB9IGZyb20gJy4uL3N0YXRlJztcbmltcG9ydCB7IERpZmZpY3VsdHlNb2RlIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgVGl0bGVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZGVjb3JMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdWlMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc25vd1BhcnRpY2xlczogQXJyYXk8eyBnOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjOyB2eDogbnVtYmVyOyB2eTogbnVtYmVyIH0+ID0gW107XG4gIHByaXZhdGUgZmxvYXRpbmdDcmF0ZXM6IEFycmF5PHsgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7IGJhc2VZOiBudW1iZXI7IHBoYXNlOiBudW1iZXIgfT4gPSBbXTtcbiAgcHJpdmF0ZSBzZWxlY3RlZE1vZGU6IERpZmZpY3VsdHlNb2RlID0gJ3N0YW5kYXJkJztcbiAgcHJpdmF0ZSBzdGFydGluZyA9IGZhbHNlO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdUaXRsZVNjZW5lJyk7XG4gIH1cblxuICBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnNlbGVjdGVkTW9kZSA9IHNoYXJlZFN0YXRlLnNlbGVjdGVkTW9kZTtcbiAgICB0aGlzLnNub3dQYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmZsb2F0aW5nQ3JhdGVzID0gW107XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0aW5nID0gZmFsc2U7XG4gICAgYXVkaW8uYXR0YWNoKHRoaXMpO1xuICAgIHNoYXJlZFN0YXRlLnNldFNjcmVlbigndGl0bGUnKTtcblxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZGVwb3RfZmxvb3InKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmRlY29yTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy51aUxheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgLy8gU3VidGxlIGRyaWZ0aW5nIEFscGluZSBzbm93L3Nhd2R1c3QgbW90ZXMgaW4gYmFja2dyb3VuZFxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgICAgY29uc3QgbW90ZSA9IHRoaXMuYWRkLmNpcmNsZShcbiAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigwLCB0aGlzLnNjYWxlLndpZHRoKSxcbiAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigwLCB0aGlzLnNjYWxlLmhlaWdodCksXG4gICAgICAgIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigxLjUsIDMuNSksXG4gICAgICAgIDB4ZWFmNGZmLFxuICAgICAgICBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oMC4xOCwgMC40NSlcbiAgICAgICk7XG4gICAgICB0aGlzLmRlY29yTGF5ZXIuYWRkKG1vdGUpO1xuICAgICAgdGhpcy5zbm93UGFydGljbGVzLnB1c2goe1xuICAgICAgICBnOiBtb3RlLFxuICAgICAgICB2eDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDEyLCAzMCksXG4gICAgICAgIHZ5OiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oOCwgMjIpLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5idWlsZExheW91dCgpO1xuXG4gICAgY29uc3Qgb25SZXNpemUgPSAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUuaXNBY3RpdmUoJ1RpdGxlU2NlbmUnKSkgcmV0dXJuO1xuICAgICAgdGhpcy5idWlsZExheW91dCgpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuXG4gICAgY29uc3Qgb25LZXlEb3duID0gKGU6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGlmIChlLmNvZGUgPT09ICdFbnRlcicgfHwgZS5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5sYXVuY2hTaGlmdCgpO1xuICAgICAgfVxuICAgIH07XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24nLCBvbktleURvd24pO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0aW5nID0gZmFsc2U7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub2ZmKCdrZXlkb3duJywgb25LZXlEb3duKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRMYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA3MjA7XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIHByb3BvcnRpb25hbGx5XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyB0aGlzLmJnLndpZHRoLCBoIC8gdGhpcy5iZy5oZWlnaHQpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIENsZWFyIHByZXZpb3VzIFVJXG4gICAgdGhpcy51aUxheWVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBmb3IgKGNvbnN0IGZjIG9mIHRoaXMuZmxvYXRpbmdDcmF0ZXMpIHtcbiAgICAgIGZjLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuZmxvYXRpbmdDcmF0ZXMgPSBbXTtcblxuICAgIC8vIFN1YnRsZSBkYXJrIHNjcmltIHNvIHRpdGxlIGNhcmQgcG9wcyBjbGVhbmx5IG92ZXIgd29ya3Nob3AgZmxvb3JcbiAgICBjb25zdCBzY3JpbSA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3IC8gMiwgaCAvIDIsIHcsIGgsIDB4MGYxYTI2LCAwLjQyKTtcbiAgICB0aGlzLnVpTGF5ZXIuYWRkKHNjcmltKTtcblxuICAgIC8vIEFtYmllbnQgd29ya3Nob3AgcHJvcHMgZmxhbmtpbmcgdGhlIGNhcmQgb24gd2lkZXIgc2NyZWVuc1xuICAgIGlmICh3ID49IDc2MCkge1xuICAgICAgY29uc3QgbGVmdFBhbGxldCA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSh3ICogMC4xMiwgaCAqIDAuNjIsICdodW5kcmVkX3BhbGxldCcpXG4gICAgICAgIC5zZXRTY2FsZShjb21wYWN0ID8gMC4zNCA6IDAuNDYpXG4gICAgICAgIC5zZXRBbmdsZSgtOClcbiAgICAgICAgLnNldEFscGhhKDAuODgpO1xuICAgICAgY29uc3QgbGVmdFJvZCA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSh3ICogMC4xNiwgaCAqIDAuMzYsICd0ZW5fcm9kJylcbiAgICAgICAgLnNldFNjYWxlKGNvbXBhY3QgPyAwLjMgOiAwLjQpXG4gICAgICAgIC5zZXRBbmdsZSgxNClcbiAgICAgICAgLnNldEFscGhhKDAuODgpO1xuICAgICAgY29uc3QgcmlnaHRQcmVzcyA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSh3ICogMC44OCwgaCAqIDAuNTYsICdzcGxpdHRlcl9wcmVzcycpXG4gICAgICAgIC5zZXRTY2FsZShjb21wYWN0ID8gMC4zMiA6IDAuNDQpXG4gICAgICAgIC5zZXRBbmdsZSg2KVxuICAgICAgICAuc2V0QWxwaGEoMC45KTtcbiAgICAgIGNvbnN0IHJpZ2h0Q3JhdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UodyAqIDAuODQsIGggKiAwLjI4LCAnb25lX2NyYXRlJylcbiAgICAgICAgLnNldFNjYWxlKGNvbXBhY3QgPyAwLjI2IDogMC4zNClcbiAgICAgICAgLnNldEFuZ2xlKDApXG4gICAgICAgIC5zZXRBbHBoYSgwLjkyKTtcblxuICAgICAgW2xlZnRQYWxsZXQsIGxlZnRSb2QsIHJpZ2h0UHJlc3MsIHJpZ2h0Q3JhdGVdLmZvckVhY2goKHNwLCBpZHgpID0+IHtcbiAgICAgICAgdGhpcy51aUxheWVyLmFkZChzcCk7XG4gICAgICAgIHRoaXMuZmxvYXRpbmdDcmF0ZXMucHVzaCh7IHNwcml0ZTogc3AsIGJhc2VZOiBzcC55LCBwaGFzZTogaWR4ICogMS40IH0pO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQ2VudGVyIHJpdmV0ZWQgQWxwaW5lIHdvcmtzaG9wIHBsYXF1ZVxuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4oY29tcGFjdCA/IDU2MCA6IDY2MCwgdyAtIDMyKTtcbiAgICBjb25zdCBjYXJkSCA9IE1hdGgubWluKGNvbXBhY3QgPyAzMzYgOiA0OTAsIGggLSAyNCk7XG4gICAgY29uc3QgY3ggPSB3IC8gMjtcbiAgICBjb25zdCBjeSA9IGggLyAyO1xuXG4gICAgY29uc3QgY2FyZEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAvLyBEcm9wIHNoYWRvd1xuICAgIGNhcmRCZy5maWxsU3R5bGUoMHgwOTExMWEsIDAuNTUpLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiArIDYsIGN5IC0gY2FyZEggLyAyICsgOCwgY2FyZFcsIGNhcmRILCAxOCk7XG4gICAgLy8gU3RlZWwgb3V0ZXIgZnJhbWVcbiAgICBjYXJkQmcuZmlsbFN0eWxlKDB4MWYzYTU2LCAwLjk2KS5maWxsUm91bmRlZFJlY3QoY3ggLSBjYXJkVyAvIDIsIGN5IC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE2KTtcbiAgICBjYXJkQmcubGluZVN0eWxlKDQsIDB4NWM5NGM4LCAxKS5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiwgY3kgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTYpO1xuICAgIC8vIFdhcm0gdGltYmVyIGlubmVyIHBhbmVsXG4gICAgY29uc3QgcGFkID0gMTA7XG4gICAgY2FyZEJnXG4gICAgICAuZmlsbFN0eWxlKDB4MjgzZjU3LCAwLjk2KVxuICAgICAgLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiArIHBhZCwgY3kgLSBjYXJkSCAvIDIgKyBwYWQsIGNhcmRXIC0gcGFkICogMiwgY2FyZEggLSBwYWQgKiAyLCAxMik7XG4gICAgLy8gQ29ybmVyIHJpdmV0c1xuICAgIGNvbnN0IHJ4MSA9IGN4IC0gY2FyZFcgLyAyICsgMTg7XG4gICAgY29uc3QgcngyID0gY3ggKyBjYXJkVyAvIDIgLSAxODtcbiAgICBjb25zdCByeTEgPSBjeSAtIGNhcmRIIC8gMiArIDE4O1xuICAgIGNvbnN0IHJ5MiA9IGN5ICsgY2FyZEggLyAyIC0gMTg7XG4gICAgY2FyZEJnLmZpbGxTdHlsZSgweGQ5YTg0ZSwgMSk7XG4gICAgZm9yIChjb25zdCBbcngsIHJ5XSBvZiBbXG4gICAgICBbcngxLCByeTFdLFxuICAgICAgW3J4MiwgcnkxXSxcbiAgICAgIFtyeDEsIHJ5Ml0sXG4gICAgICBbcngyLCByeTJdLFxuICAgIF0pIHtcbiAgICAgIGNhcmRCZy5maWxsQ2lyY2xlKHJ4LCByeSwgNSk7XG4gICAgfVxuICAgIHRoaXMudWlMYXllci5hZGQoY2FyZEJnKTtcblxuICAgIC8vIFF1YXJ0ZXJtYXN0ZXIgYmFkZ2UgKyBUaXRsZSBoZWFkZXJcbiAgICBjb25zdCB0b3BZID0gY3kgLSBjYXJkSCAvIDIgKyAoY29tcGFjdCA/IDQyIDogNjYpO1xuICAgIGNvbnN0IHFtU2NhbGUgPSBjb21wYWN0ID8gMC4yOCA6IDAuNDI7XG4gICAgY29uc3QgcW1YID0gY3ggLSBjYXJkVyAvIDIgKyAoY29tcGFjdCA/IDY0IDogODQpO1xuICAgIGNvbnN0IHFtUmluZyA9IHRoaXMuYWRkLmNpcmNsZShxbVgsIHRvcFkgKyAoY29tcGFjdCA/IDEwIDogMTgpLCBjb21wYWN0ID8gMzYgOiA1MiwgMHgxNjJhM2UsIDEpO1xuICAgIHFtUmluZy5zZXRTdHJva2VTdHlsZSgzLCAweGU4YTgzOCk7XG4gICAgY29uc3QgcW0gPSB0aGlzLmFkZC5pbWFnZShxbVgsIHRvcFkgKyAoY29tcGFjdCA/IDEwIDogMTgpLCAncXVhcnRlcm1hc3RlcicpLnNldFNjYWxlKHFtU2NhbGUpO1xuICAgIHRoaXMudWlMYXllci5hZGQoW3FtUmluZywgcW1dKTtcblxuICAgIGNvbnN0IHRpdGxlWCA9IHFtWCArIChjb21wYWN0ID8gNDggOiA3Mik7XG4gICAgY29uc3QgdGl0bGVNYXhXID0gY2FyZFcgLSAodGl0bGVYIC0gKGN4IC0gY2FyZFcgLyAyKSkgLSAyNDtcblxuICAgIGNvbnN0IGJhZGdlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHRpdGxlWCwgdG9wWSAtIChjb21wYWN0ID8gMTggOiAyMiksICdBTFBJTkUgU1VQUExZIERFUE9UICBcdTIwMjIgIEdSQURFIDJcdTIwMTMzIE1BVEgnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmNWM0NWUnLFxuICAgICAgICBsZXR0ZXJTcGFjaW5nOiAxLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIGNvbnN0IHRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh0aXRsZVgsIHRvcFkgKyAoY29tcGFjdCA/IDEwIDogMTQpLCAnQk9SUk9XLUJSSURHRSBDQU5ZT04nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzI1cHgnIDogJzM2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICBzdHJva2U6ICcjMGQxYjJhJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICBpZiAodGl0bGVUZXh0LndpZHRoID4gdGl0bGVNYXhXKSB7XG4gICAgICB0aXRsZVRleHQuc2V0U2NhbGUodGl0bGVNYXhXIC8gdGl0bGVUZXh0LndpZHRoKTtcbiAgICB9XG5cbiAgICBjb25zdCBzdWJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICB0aXRsZVgsXG4gICAgICAgIHRvcFkgKyAoY29tcGFjdCA/IDM2IDogNDgpLFxuICAgICAgICAnVW5wYWNrIGNyYXRlcyBpbiB0aGUgU3BsaXR0ZXIgUHJlc3Mgd2hlbiBhIGNvbHVtbiBydW5zIHNob3J0LlxcblN1YnRyYWN0IHJpZ2h0LXRvLWxlZnQgYW5kIHdlaWdoIGV4YWN0IGNhcmdvIG9uIHRoZSBTY2FsZSEnLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNXB4JyxcbiAgICAgICAgICBjb2xvcjogJyNkNGU2ZjcnLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA0LFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiB0aXRsZU1heFcgfSxcbiAgICAgICAgfVxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLCAwKTtcblxuICAgIHRoaXMudWlMYXllci5hZGQoW2JhZGdlLCB0aXRsZVRleHQsIHN1YlRleHRdKTtcblxuICAgIC8vIE1vZGUgU2VsZWN0b3IgUm93XG4gICAgY29uc3QgbW9kZVkgPSBjeSArIChjb21wYWN0ID8gMjYgOiAzNik7XG4gICAgY29uc3QgbW9kZXM6IEFycmF5PHsga2V5OiBEaWZmaWN1bHR5TW9kZTsgbGFiZWw6IHN0cmluZzsgZGVzYzogc3RyaW5nIH0+ID0gW1xuICAgICAgeyBrZXk6ICdzdGFuZGFyZCcsIGxhYmVsOiAnU1RBTkRBUkQgU0hJRlQnLCBkZXNjOiAnOCBPcmRlcnMgXHUyMDIyIEFsbCBUaWVycycgfSxcbiAgICAgIHsga2V5OiAnemVyb3MnLCBsYWJlbDogJ0FDUk9TUyBaRVJPUycsIGRlc2M6ICc4IE9yZGVycyBcdTIwMjIgMzAyIFx1MjIxMiAxNDcnIH0sXG4gICAgICB7IGtleTogJ3JlbGF4ZWQnLCBsYWJlbDogJ1JFTEFYRUQnLCBkZXNjOiAnNiBPcmRlcnMgXHUyMDIyIE5vIEd1c3RzJyB9LFxuICAgIF07XG5cbiAgICBjb25zdCBtb2RlR2FwID0gMTA7XG4gICAgY29uc3QgbW9kZUJ0blcgPSBNYXRoLmZsb29yKChjYXJkVyAtIDU2IC0gbW9kZUdhcCAqIDIpIC8gMyk7XG4gICAgY29uc3QgbW9kZUJ0bkggPSBjb21wYWN0ID8gNTIgOiA2NjtcbiAgICBjb25zdCBtb2RlU3RhcnRYID0gY3ggLSAobW9kZUJ0blcgKiAzICsgbW9kZUdhcCAqIDIpIC8gMiArIG1vZGVCdG5XIC8gMjtcblxuICAgIG1vZGVzLmZvckVhY2goKG0sIGlkeCkgPT4ge1xuICAgICAgY29uc3QgbXggPSBtb2RlU3RhcnRYICsgaWR4ICogKG1vZGVCdG5XICsgbW9kZUdhcCk7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gdGhpcy5zZWxlY3RlZE1vZGUgPT09IG0ua2V5O1xuICAgICAgY29uc3QgYnRuID0gdGhpcy5hZGQuY29udGFpbmVyKG14LCBtb2RlWSk7XG5cbiAgICAgIGNvbnN0IGJnRyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBiZ0dcbiAgICAgICAgLmZpbGxTdHlsZShpc1NlbGVjdGVkID8gMHgyZjZiYTMgOiAweDE4MmIzZCwgMSlcbiAgICAgICAgLmZpbGxSb3VuZGVkUmVjdCgtbW9kZUJ0blcgLyAyLCAtbW9kZUJ0bkggLyAyLCBtb2RlQnRuVywgbW9kZUJ0bkgsIDEwKTtcbiAgICAgIGJnR1xuICAgICAgICAubGluZVN0eWxlKGlzU2VsZWN0ZWQgPyAzIDogMiwgaXNTZWxlY3RlZCA/IDB4ZjVjNDVlIDogMHg0ODZlOTEsIDEpXG4gICAgICAgIC5zdHJva2VSb3VuZGVkUmVjdCgtbW9kZUJ0blcgLyAyLCAtbW9kZUJ0bkggLyAyLCBtb2RlQnRuVywgbW9kZUJ0bkgsIDEwKTtcblxuICAgICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgLTEwLCBtLmxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogaXNTZWxlY3RlZCA/ICcjZmZmM2NmJyA6ICcjYzNkOWVlJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBkZXNjID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMTIsIG0uZGVzYywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6IGlzU2VsZWN0ZWQgPyAnI2ZmZmZmZicgOiAnIzhkYjBkMCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgaGl0ID0gdGhpcy5hZGQuem9uZSgwLCAwLCBtb2RlQnRuVywgbW9kZUJ0bkgpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGF1ZGlvLnBsYXkoJ3NmeF90aWNrJywgMC42KTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZE1vZGUgPSBtLmtleTtcbiAgICAgICAgc2hhcmVkU3RhdGUuc2VsZWN0ZWRNb2RlID0gbS5rZXk7XG4gICAgICAgIHRoaXMuYnVpbGRMYXlvdXQoKTtcbiAgICAgIH0pO1xuXG4gICAgICBidG4uYWRkKFtiZ0csIGxibCwgZGVzYywgaGl0XSk7XG4gICAgICB0aGlzLnVpTGF5ZXIuYWRkKGJ0bik7XG4gICAgfSk7XG5cbiAgICAvLyBQcmltYXJ5IFNUQVJUIFNISUZUIENUQSBidXR0b25cbiAgICBjb25zdCBwbGF5WSA9IGN5ICsgY2FyZEggLyAyIC0gKGNvbXBhY3QgPyA1NCA6IDc4KTtcbiAgICBjb25zdCBwbGF5VyA9IE1hdGgubWluKDI4MCwgY2FyZFcgLSA4MCk7XG4gICAgY29uc3QgcGxheUggPSBjb21wYWN0ID8gNTAgOiA2MDtcbiAgICBjb25zdCBwbGF5QnRuID0gdGhpcy5hZGQuY29udGFpbmVyKGN4LCBwbGF5WSk7XG5cbiAgICBjb25zdCBwbGF5RyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgcGxheUcuZmlsbFN0eWxlKDB4OGU0YzEwLCAxKS5maWxsUm91bmRlZFJlY3QoLXBsYXlXIC8gMiwgLXBsYXlIIC8gMiArIDUsIHBsYXlXLCBwbGF5SCwgMTQpO1xuICAgIHBsYXlHLmZpbGxTdHlsZSgweGU4OWIzYywgMSkuZmlsbFJvdW5kZWRSZWN0KC1wbGF5VyAvIDIsIC1wbGF5SCAvIDIsIHBsYXlXLCBwbGF5SCwgMTQpO1xuICAgIHBsYXlHLmxpbmVTdHlsZSgzLCAweGZmZTA5ZSwgMSkuc3Ryb2tlUm91bmRlZFJlY3QoLXBsYXlXIC8gMiwgLXBsYXlIIC8gMiwgcGxheVcsIHBsYXlILCAxNCk7XG5cbiAgICBjb25zdCBwbGF5TGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1x1MjVCNiAgU1RBUlQgU0hJRlQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzIwcHgnIDogJzI1cHgnLFxuICAgICAgICBjb2xvcjogJyMxYjEyMDcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHBsYXlIaXQgPSB0aGlzLmFkZC56b25lKDAsIDAsIHBsYXlXLCBwbGF5SCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHBsYXlIaXQub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gcGxheUJ0bi5zZXRTY2FsZSgxLjAzKSk7XG4gICAgcGxheUhpdC5vbigncG9pbnRlcm91dCcsICgpID0+IHBsYXlCdG4uc2V0U2NhbGUoMS4wKSk7XG4gICAgcGxheUhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBwbGF5QnRuLnNldFNjYWxlKDAuOTcpO1xuICAgICAgdGhpcy5sYXVuY2hTaGlmdCgpO1xuICAgIH0pO1xuXG4gICAgcGxheUJ0bi5hZGQoW3BsYXlHLCBwbGF5TGFiZWwsIHBsYXlIaXRdKTtcbiAgICB0aGlzLnVpTGF5ZXIuYWRkKHBsYXlCdG4pO1xuXG4gICAgLy8gSGlnaCBzY29yZSAvIG11dGUgZm9vdGVyIGluc2lkZSBjYXJkXG4gICAgY29uc3QgZm9vdGVyWSA9IGN5ICsgY2FyZEggLyAyIC0gKGNvbXBhY3QgPyAxNiA6IDI0KTtcbiAgICBjb25zdCBoc1RleHQgPVxuICAgICAgc2hhcmVkU3RhdGUuc2F2ZS5oaWdoU2NvcmUgPiAwXG4gICAgICAgID8gYEJFU1QgU0hJRlQgU0NPUkU6ICR7c2hhcmVkU3RhdGUuc2F2ZS5oaWdoU2NvcmV9ICBcdTIwMjIgIERJU1BBVENIRUQ6ICR7c2hhcmVkU3RhdGUuc2F2ZS50b3RhbE9yZGVyc0Rpc3BhdGNoZWR9YFxuICAgICAgICA6ICdEUkFHIE9SIFRBUCBDUkFURVMgIFx1MjAyMiAgU1VCVFJBQ1QgUklHSFQgVE8gTEVGVCc7XG4gICAgY29uc3QgZm9vdGVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBmb290ZXJZLCBoc1RleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTFweCcgOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnIzlmYzJlNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudWlMYXllci5hZGQoZm9vdGVyKTtcblxuICAgIC8vIE11dGUgYnV0dG9uIHRvcC1yaWdodFxuICAgIGNvbnN0IG11dGVCdG4gPSB0aGlzLmFkZC5jb250YWluZXIodyAtIDM2LCAzMCk7XG4gICAgY29uc3QgbUJnID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIDIyLCAweDE4MmIzZCwgMC45Mikuc2V0U3Ryb2tlU3R5bGUoMiwgMHg1Yzk0YzgpO1xuICAgIGNvbnN0IG1JY29uID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGF1ZGlvLmlzTXV0ZWQoKSA/ICdPRkYnIDogJ1NGWCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6IGF1ZGlvLmlzTXV0ZWQoKSA/ICcjZjg3MTcxJyA6ICcjN2VmNWE1JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3QgbUhpdCA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgNDgsIDQ4KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgbUhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3Qgbm93TXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB2b2lkIHNoYXJlZFN0YXRlLnNldE11dGVkKG5vd011dGVkKTtcbiAgICAgIG1JY29uLnNldFRleHQobm93TXV0ZWQgPyAnT0ZGJyA6ICdTRlgnKTtcbiAgICAgIG1JY29uLnNldENvbG9yKG5vd011dGVkID8gJyNmODcxNzEnIDogJyM3ZWY1YTUnKTtcbiAgICB9KTtcbiAgICBtdXRlQnRuLmFkZChbbUJnLCBtSWNvbiwgbUhpdF0pO1xuICAgIHRoaXMudWlMYXllci5hZGQobXV0ZUJ0bik7XG4gIH1cblxuICBwdWJsaWMgbGF1bmNoU2hpZnQobW9kZU92ZXJyaWRlPzogRGlmZmljdWx0eU1vZGUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGFydGluZykgcmV0dXJuO1xuICAgIHRoaXMuc3RhcnRpbmcgPSB0cnVlO1xuICAgIGlmIChtb2RlT3ZlcnJpZGUpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRNb2RlID0gbW9kZU92ZXJyaWRlO1xuICAgICAgc2hhcmVkU3RhdGUuc2VsZWN0ZWRNb2RlID0gbW9kZU92ZXJyaWRlO1xuICAgIH1cbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGF1ZGlvLnBsYXkoJ3NmeF9jb2xfbG9jaycsIDAuNyk7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnV29ya3Nob3BTY2VuZScsIHsgbW9kZTogdGhpcy5zZWxlY3RlZE1vZGUgfSk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEsIDUwKSAvIDEwMDA7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnNub3dQYXJ0aWNsZXMpIHtcbiAgICAgIHAuZy54ICs9IHAudnggKiBkdDtcbiAgICAgIHAuZy55ICs9IHAudnkgKiBkdDtcbiAgICAgIGlmIChwLmcueCA+IHcgKyAxMCkgcC5nLnggPSAtMTA7XG4gICAgICBpZiAocC5nLnkgPiBoICsgMTApIHAuZy55ID0gLTEwO1xuICAgIH1cblxuICAgIGZvciAoY29uc3QgZmMgb2YgdGhpcy5mbG9hdGluZ0NyYXRlcykge1xuICAgICAgZmMuc3ByaXRlLnkgPSBmYy5iYXNlWSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuOCArIGZjLnBoYXNlKSAqIDY7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgYXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBnZW5lcmF0ZVNoaWZ0T3JkZXJzLCBzcGxpdERpZ2l0cyB9IGZyb20gJy4uL29yZGVycyc7XG5pbXBvcnQgeyBpc0NvYXJzZVBvaW50ZXIgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBzaGFyZWRTdGF0ZSB9IGZyb20gJy4uL3N0YXRlJztcbmltcG9ydCB7IERpZmZpY3VsdHlNb2RlLCBTaGlmdFN0YXRzLCBTdWJ0cmFjdGlvbk9yZGVyIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgQ29sUmVjdCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB3OiBudW1iZXI7XG4gIHRvcFk6IG51bWJlcjtcbiAgdG9wSDogbnVtYmVyO1xuICBtaWRZOiBudW1iZXI7XG4gIG1pZEg6IG51bWJlcjtcbiAgYm90WTogbnVtYmVyO1xuICBib3RIOiBudW1iZXI7XG59XG5cbmNvbnN0IENPTF9OQU1FUyA9IFsnSFVORFJFRFMnLCAnVEVOUycsICdPTkVTJ10gYXMgY29uc3Q7XG5jb25zdCBDT0xfVU5JVFMgPSBbJzEwMCcsICcxMCcsICcxJ10gYXMgY29uc3Q7XG5jb25zdCBCTE9DS19LRVlTID0gWydodW5kcmVkX3BhbGxldCcsICd0ZW5fcm9kJywgJ29uZV9jcmF0ZSddIGFzIGNvbnN0O1xuY29uc3QgT1JERVJfVElNRV9MSU1JVCA9IDQ1OyAvLyBzZWNvbmRzIGZvciBmdWxsIHNwZWVkIGJvbnVzIGJhclxuXG5leHBvcnQgY2xhc3MgV29ya3Nob3BTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgbW9kZTogRGlmZmljdWx0eU1vZGUgPSAnc3RhbmRhcmQnO1xuICBwcml2YXRlIG9yZGVyczogU3VidHJhY3Rpb25PcmRlcltdID0gW107XG4gIHByaXZhdGUgb3JkZXJJbmRleCA9IDA7XG5cbiAgLy8gTWF0aCBzdGF0ZSBmb3IgY3VycmVudCBvcmRlclxuICBwcml2YXRlIG9yaWdUb3BEaWdpdHM6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXSA9IFswLCAwLCAwXTtcbiAgcHJpdmF0ZSB0b3BEaWdpdHM6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXSA9IFswLCAwLCAwXTtcbiAgcHJpdmF0ZSBib3R0b21EaWdpdHM6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXSA9IFswLCAwLCAwXTtcbiAgcHJpdmF0ZSBhbnN3ZXJEaWdpdHM6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXSA9IFswLCAwLCAwXTtcbiAgcHJpdmF0ZSBhbnN3ZXJUb3VjaGVkOiBbYm9vbGVhbiwgYm9vbGVhbiwgYm9vbGVhbl0gPSBbZmFsc2UsIGZhbHNlLCBmYWxzZV07XG4gIHByaXZhdGUgbG9ja2VkQ29sczogW2Jvb2xlYW4sIGJvb2xlYW4sIGJvb2xlYW5dID0gW2ZhbHNlLCBmYWxzZSwgZmFsc2VdO1xuICBwcml2YXRlIGFjdGl2ZUNvbDogMCB8IDEgfCAyID0gMjtcblxuICAvLyBQcm9ncmVzc2lvbiAmIHN0YXRzXG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgYmVzdFN0cmVhayA9IDA7XG4gIHByaXZhdGUgc3RhcnNFYXJuZWQgPSAwO1xuICBwcml2YXRlIGJvcnJvd3NQZXJmb3JtZWQgPSAwO1xuICBwcml2YXRlIG1pc3Rha2VzID0gMDtcbiAgcHJpdmF0ZSBtYWduZXRDaGFyZ2VzID0gMjtcbiAgcHJpdmF0ZSBjaHV0ZUNoYXJnZXMgPSAyO1xuICBwcml2YXRlIG9yZGVyVGltZXIgPSBPUkRFUl9USU1FX0xJTUlUO1xuICBwcml2YXRlIG9yZGVyVHJhbnNpdGlvbmluZyA9IGZhbHNlO1xuICBwcml2YXRlIHNoaWZ0RmluaXNoaW5nID0gZmFsc2U7XG5cbiAgLy8gU3Rvcm0gZ3VzdCBoYXphcmQgc3RhdGVcbiAgcHJpdmF0ZSBndXN0QWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgZ3VzdFRpbWVMZWZ0ID0gMDtcbiAgcHJpdmF0ZSBndXN0Q29vbGRvd24gPSAxMjtcbiAgcHJpdmF0ZSBndXN0UGhhc2UgPSAwO1xuXG4gIC8vIERyYWdnaW5nIHN0YXRlXG4gIHByaXZhdGUgZHJhZ1NvdXJjZUNvbDogMCB8IDEgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnR2hvc3Q6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdSb3BlOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzcGxpdHRlckJvdW5kcyA9IG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoMCwgMCwgMTAwLCAxMDApO1xuICBwcml2YXRlIGNvbFJlY3RzOiBbQ29sUmVjdCwgQ29sUmVjdCwgQ29sUmVjdF0gPSBbXG4gICAgeyB4OiAwLCB5OiAwLCB3OiAxMDAsIHRvcFk6IDAsIHRvcEg6IDEwMCwgbWlkWTogMCwgbWlkSDogNTAsIGJvdFk6IDAsIGJvdEg6IDEwMCB9LFxuICAgIHsgeDogMCwgeTogMCwgdzogMTAwLCB0b3BZOiAwLCB0b3BIOiAxMDAsIG1pZFk6IDAsIG1pZEg6IDUwLCBib3RZOiAwLCBib3RIOiAxMDAgfSxcbiAgICB7IHg6IDAsIHk6IDAsIHc6IDEwMCwgdG9wWTogMCwgdG9wSDogMTAwLCBtaWRZOiAwLCBtaWRIOiA1MCwgYm90WTogMCwgYm90SDogMTAwIH0sXG4gIF07XG5cbiAgLy8gRGlzcGxheSBsYXllcnNcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBib2FyZExheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBodWRMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZnhMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgd2luZExheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBMaXZlIGFuaW1hdGVkIHJlZmVyZW5jZXMgdXBkYXRlZCBpbiB1cGRhdGUoKVxuICBwcml2YXRlIHN1cmNoYXJnZUJhckZpbGw6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHN1cmNoYXJnZUJhclJlY3QgPSB7IHg6IDAsIHk6IDAsIHc6IDEwMCwgaDogMTIgfTtcbiAgcHJpdmF0ZSBzdXJjaGFyZ2VTdGFyc1RleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc3BsaXR0ZXJTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHNwbGl0dGVyR2xvdzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcHJlc3N1cmVMYW1wczogQXJyYXk8UGhhc2VyLkdhbWVPYmplY3RzLkFyYyB8IG51bGw+ID0gW251bGwsIG51bGwsIG51bGxdO1xuICBwcml2YXRlIG9uZXNDcmF0ZVNwcml0ZXM6IEFycmF5PHsgc3A6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTsgYng6IG51bWJlcjsgYnk6IG51bWJlciB9PiA9IFtdO1xuICBwcml2YXRlIHN0YXR1c0Jhbm5lclRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc3RhdHVzQmFubmVyQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHN0YXR1c0Jhbm5lclJlY3QgPSB7IHg6IDAsIHk6IDAsIHc6IDMwMCwgaDogMzYgfTtcbiAgcHJpdmF0ZSB3aW5kU3RyZWFrczogQXJyYXk8eyBsaW5lOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlOyBzcGVlZDogbnVtYmVyIH0+ID0gW107XG5cbiAgcHJpdmF0ZSBiYW5uZXJNZXNzYWdlID0gJyc7XG4gIHByaXZhdGUgYmFubmVyVG9uZTogJ2luZm8nIHwgJ3dhcm4nIHwgJ2dvb2QnIHwgJ2d1c3QnID0gJ2luZm8nO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIHBhZENvb2xkb3duID0gMDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcignV29ya3Nob3BTY2VuZScpO1xuICB9XG5cbiAgaW5pdChkYXRhPzogeyBtb2RlPzogRGlmZmljdWx0eU1vZGUgfSk6IHZvaWQge1xuICAgIHRoaXMubW9kZSA9IGRhdGE/Lm1vZGUgPz8gc2hhcmVkU3RhdGUuc2VsZWN0ZWRNb2RlID8/ICdzdGFuZGFyZCc7XG4gICAgc2hhcmVkU3RhdGUuc2VsZWN0ZWRNb2RlID0gdGhpcy5tb2RlO1xuICAgIHRoaXMub3JkZXJzID0gZ2VuZXJhdGVTaGlmdE9yZGVycyh0aGlzLm1vZGUpO1xuICAgIHRoaXMub3JkZXJJbmRleCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuYmVzdFN0cmVhayA9IDA7XG4gICAgdGhpcy5zdGFyc0Vhcm5lZCA9IDA7XG4gICAgdGhpcy5ib3Jyb3dzUGVyZm9ybWVkID0gMDtcbiAgICB0aGlzLm1pc3Rha2VzID0gMDtcbiAgICB0aGlzLm1hZ25ldENoYXJnZXMgPSAyO1xuICAgIHRoaXMuY2h1dGVDaGFyZ2VzID0gMjtcbiAgICB0aGlzLm9yZGVyVHJhbnNpdGlvbmluZyA9IGZhbHNlO1xuICAgIHRoaXMuc2hpZnRGaW5pc2hpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmd1c3RBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmd1c3RUaW1lTGVmdCA9IDA7XG4gICAgdGhpcy5ndXN0Q29vbGRvd24gPSAxMTtcbiAgICB0aGlzLmRyYWdTb3VyY2VDb2wgPSBudWxsO1xuICAgIHRoaXMuZHJhZ0dob3N0ID0gbnVsbDtcbiAgICB0aGlzLmRyYWdSb3BlID0gbnVsbDtcbiAgICB0aGlzLnN1cmNoYXJnZUJhckZpbGwgPSBudWxsO1xuICAgIHRoaXMuc3VyY2hhcmdlU3RhcnNUZXh0ID0gbnVsbDtcbiAgICB0aGlzLnNwbGl0dGVyU3ByaXRlID0gbnVsbDtcbiAgICB0aGlzLnNwbGl0dGVyR2xvdyA9IG51bGw7XG4gICAgdGhpcy5wcmVzc3VyZUxhbXBzID0gW251bGwsIG51bGwsIG51bGxdO1xuICAgIHRoaXMub25lc0NyYXRlU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMuc3RhdHVzQmFubmVyVGV4dCA9IG51bGw7XG4gICAgdGhpcy5zdGF0dXNCYW5uZXJCZyA9IG51bGw7XG4gICAgdGhpcy53aW5kU3RyZWFrcyA9IFtdO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5wYWRDb29sZG93biA9IDA7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgYXVkaW8uYXR0YWNoKHRoaXMpO1xuICAgIHNoYXJlZFN0YXRlLnNldFNjcmVlbigncGxheWluZycpO1xuXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdkZXBvdF9mbG9vcicpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuYm9hcmRMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmh1ZExheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMud2luZExheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuZnhMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcblxuICAgIHRoaXMubG9hZE9yZGVyKDApO1xuXG4gICAgLy8gR2xvYmFsIHBvaW50ZXIgbW92ZSAmIHVwIGZvciBmb3JnaXZpbmcgZHJhZy1hbmQtZHJvcCB0byBTcGxpdHRlciBQcmVzc1xuICAgIGNvbnN0IG9uUG9pbnRlck1vdmUgPSAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLmRyYWdTb3VyY2VDb2wgPT09IG51bGwgfHwgIXRoaXMuZHJhZ0dob3N0KSByZXR1cm47XG4gICAgICB0aGlzLmRyYWdHaG9zdC5zZXRQb3NpdGlvbihwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB0aGlzLmRyYXdEcmFnUm9wZShwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB0aGlzLnVwZGF0ZVNwbGl0dGVySG92ZXJIaWdobGlnaHQocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIH07XG5cbiAgICBjb25zdCBvblBvaW50ZXJVcCA9IChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuZHJhZ1NvdXJjZUNvbCA9PT0gbnVsbCkgcmV0dXJuO1xuICAgICAgY29uc3Qgc3JjID0gdGhpcy5kcmFnU291cmNlQ29sO1xuICAgICAgY29uc3QgaW5TcGxpdHRlciA9IFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyhcbiAgICAgICAgdGhpcy5nZXRFeHBhbmRlZFNwbGl0dGVyQm91bmRzKCksXG4gICAgICAgIHBvaW50ZXIueCxcbiAgICAgICAgcG9pbnRlci55XG4gICAgICApO1xuICAgICAgdGhpcy5lbmREcmFnKCk7XG4gICAgICBpZiAoaW5TcGxpdHRlcikge1xuICAgICAgICB0aGlzLnBlcmZvcm1VbnBhY2soc3JjKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGF1ZGlvLnBsYXkoJ3NmeF9jcmF0ZV90aHVkJywgMC4zNSwgMC45KTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCBvblBvaW50ZXJNb3ZlKTtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCBvblBvaW50ZXJVcCk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcnVwb3V0c2lkZScsIG9uUG9pbnRlclVwKTtcblxuICAgIC8vIEtleWJvYXJkIGNvbnRyb2xzIGZvciBzbmFwcHkgZGVza3RvcCBwbGF5XG4gICAgY29uc3Qgb25LZXlEb3duID0gKGU6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGlmICh0aGlzLm9yZGVyVHJhbnNpdGlvbmluZyB8fCB0aGlzLnNoaWZ0RmluaXNoaW5nKSByZXR1cm47XG4gICAgICBpZiAoZS5rZXkgPj0gJzAnICYmIGUua2V5IDw9ICc5Jykge1xuICAgICAgICBjb25zdCB2YWwgPSBwYXJzZUludChlLmtleSwgMTApO1xuICAgICAgICB0aGlzLnNldERpZ2l0VmFsdWUodGhpcy5hY3RpdmVDb2wsIHZhbCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93VXAnIHx8IGUuY29kZSA9PT0gJ0VxdWFsJykge1xuICAgICAgICB0aGlzLmFkanVzdEFjdGl2ZURpZ2l0KDEpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd0Rvd24nIHx8IGUuY29kZSA9PT0gJ01pbnVzJykge1xuICAgICAgICB0aGlzLmFkanVzdEFjdGl2ZURpZ2l0KC0xKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy50cnlMb2NrQWN0aXZlQ29sdW1uKCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0tleUInKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlclNtYXJ0VW5wYWNrKCk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGlmICh0aGlzLmd1c3RBY3RpdmUpIHtcbiAgICAgICAgICB0aGlzLnN0ZWFkeVN0b3JtR3VzdCgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMudHJ5TG9ja0FjdGl2ZUNvbHVtbigpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bicsIG9uS2V5RG93bik7XG5cbiAgICBjb25zdCBvblJlc2l6ZSA9ICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5zY2VuZS5pc0FjdGl2ZSgnV29ya3Nob3BTY2VuZScpKSByZXR1cm47XG4gICAgICB0aGlzLnJlYnVpbGRVSSgpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgICAgdGhpcy5pbnB1dC5vZmYoJ3BvaW50ZXJtb3ZlJywgb25Qb2ludGVyTW92ZSk7XG4gICAgICB0aGlzLmlucHV0Lm9mZigncG9pbnRlcnVwJywgb25Qb2ludGVyVXApO1xuICAgICAgdGhpcy5pbnB1dC5vZmYoJ3BvaW50ZXJ1cG91dHNpZGUnLCBvblBvaW50ZXJVcCk7XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vZmYoJ2tleWRvd24nLCBvbktleURvd24pO1xuICAgICAgdGhpcy5lbmREcmFnKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGdldEN1cnJlbnRPcmRlcigpOiBTdWJ0cmFjdGlvbk9yZGVyIHtcbiAgICByZXR1cm4gdGhpcy5vcmRlcnNbTWF0aC5taW4odGhpcy5vcmRlckluZGV4LCB0aGlzLm9yZGVycy5sZW5ndGggLSAxKV07XG4gIH1cblxuICBwcml2YXRlIGxvYWRPcmRlcihpZHg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMub3JkZXJJbmRleCA9IGlkeDtcbiAgICBjb25zdCBvcmRlciA9IHRoaXMuZ2V0Q3VycmVudE9yZGVyKCk7XG4gICAgY29uc3QgdG9wID0gc3BsaXREaWdpdHMob3JkZXIubWludWVuZCk7XG4gICAgY29uc3QgYm90ID0gc3BsaXREaWdpdHMob3JkZXIuc3VidHJhaGVuZCk7XG5cbiAgICB0aGlzLm9yaWdUb3BEaWdpdHMgPSBbdG9wWzBdLCB0b3BbMV0sIHRvcFsyXV07XG4gICAgdGhpcy50b3BEaWdpdHMgPSBbdG9wWzBdLCB0b3BbMV0sIHRvcFsyXV07XG4gICAgdGhpcy5ib3R0b21EaWdpdHMgPSBbYm90WzBdLCBib3RbMV0sIGJvdFsyXV07XG4gICAgdGhpcy5hbnN3ZXJEaWdpdHMgPSBbMCwgMCwgMF07XG4gICAgdGhpcy5hbnN3ZXJUb3VjaGVkID0gW2ZhbHNlLCBmYWxzZSwgZmFsc2VdO1xuICAgIHRoaXMubG9ja2VkQ29scyA9IFtmYWxzZSwgZmFsc2UsIGZhbHNlXTtcbiAgICB0aGlzLmFjdGl2ZUNvbCA9IDI7IC8vIEFsd2F5cyBzdGFydCBhdCBPTkVTIChyaWdodC10by1sZWZ0KVxuICAgIHRoaXMub3JkZXJUaW1lciA9IE9SREVSX1RJTUVfTElNSVQ7XG4gICAgdGhpcy5vcmRlclRyYW5zaXRpb25pbmcgPSBmYWxzZTtcbiAgICB0aGlzLmd1c3RBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmd1c3RUaW1lTGVmdCA9IDA7XG4gICAgdGhpcy5ndXN0Q29vbGRvd24gPSB0aGlzLm1vZGUgPT09ICdyZWxheGVkJyA/IDk5OTkgOiBpZHggPj0gMiA/IFBoYXNlci5NYXRoLkJldHdlZW4oOSwgMTMpIDogOTk5OTtcbiAgICB0aGlzLmNsZWFyV2luZFZpc3VhbHMoKTtcblxuICAgIHRoaXMudXBkYXRlR3VpZGFuY2VCYW5uZXIoKTtcbiAgICB0aGlzLnN5bmNTaGFyZWRTdGF0ZSgpO1xuICAgIHRoaXMucmVidWlsZFVJKCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNTaGFyZWRTdGF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBncyA9IHNoYXJlZFN0YXRlLmdhbWVTdGF0ZTtcbiAgICBncy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgZ3Muc2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgIGdzLmxpdmVzID0gMztcbiAgICBncy5vcmRlckluZGV4ID0gdGhpcy5vcmRlckluZGV4O1xuICAgIGdzLnRvdGFsT3JkZXJzID0gdGhpcy5vcmRlcnMubGVuZ3RoO1xuICAgIGdzLmFjdGl2ZUNvbCA9IHRoaXMuYWN0aXZlQ29sO1xuICAgIGdzLnRvcERpZ2l0cyA9IFt0aGlzLnRvcERpZ2l0c1swXSwgdGhpcy50b3BEaWdpdHNbMV0sIHRoaXMudG9wRGlnaXRzWzJdXTtcbiAgICBncy5ib3R0b21EaWdpdHMgPSBbdGhpcy5ib3R0b21EaWdpdHNbMF0sIHRoaXMuYm90dG9tRGlnaXRzWzFdLCB0aGlzLmJvdHRvbURpZ2l0c1syXV07XG4gICAgZ3MuYW5zd2VyRGlnaXRzID0gW1xuICAgICAgdGhpcy5hbnN3ZXJUb3VjaGVkWzBdIHx8IHRoaXMubG9ja2VkQ29sc1swXSA/IHRoaXMuYW5zd2VyRGlnaXRzWzBdIDogbnVsbCxcbiAgICAgIHRoaXMuYW5zd2VyVG91Y2hlZFsxXSB8fCB0aGlzLmxvY2tlZENvbHNbMV0gPyB0aGlzLmFuc3dlckRpZ2l0c1sxXSA6IG51bGwsXG4gICAgICB0aGlzLmFuc3dlclRvdWNoZWRbMl0gfHwgdGhpcy5sb2NrZWRDb2xzWzJdID8gdGhpcy5hbnN3ZXJEaWdpdHNbMl0gOiBudWxsLFxuICAgIF07XG4gICAgZ3MubG9ja2VkQ29scyA9IFt0aGlzLmxvY2tlZENvbHNbMF0sIHRoaXMubG9ja2VkQ29sc1sxXSwgdGhpcy5sb2NrZWRDb2xzWzJdXTtcbiAgICBncy5ndXN0QWN0aXZlID0gdGhpcy5ndXN0QWN0aXZlO1xuICAgIGdzLnN0cmVhayA9IHRoaXMuc3RyZWFrO1xuICAgIGdzLm1hZ25ldENoYXJnZXMgPSB0aGlzLm1hZ25ldENoYXJnZXM7XG4gICAgZ3MuY2h1dGVDaGFyZ2VzID0gdGhpcy5jaHV0ZUNoYXJnZXM7XG4gICAgZ3MubW9kZSA9IHRoaXMubW9kZTtcbiAgICBncy5wbGF5ZXIgPSB7XG4gICAgICB4OiBNYXRoLnJvdW5kKHRoaXMuY29sUmVjdHNbdGhpcy5hY3RpdmVDb2xdLngpLFxuICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmNvbFJlY3RzW3RoaXMuYWN0aXZlQ29sXS5ib3RZKSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBjb2x1bW5OZWVkc0JvcnJvdyhjb2w6IDAgfCAxIHwgMik6IGJvb2xlYW4ge1xuICAgIHJldHVybiAhdGhpcy5sb2NrZWRDb2xzW2NvbF0gJiYgdGhpcy50b3BEaWdpdHNbY29sXSA8IHRoaXMuYm90dG9tRGlnaXRzW2NvbF07XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUd1aWRhbmNlQmFubmVyKGN1c3RvbU1zZz86IHN0cmluZywgdG9uZT86ICdpbmZvJyB8ICd3YXJuJyB8ICdnb29kJyB8ICdndXN0Jyk6IHZvaWQge1xuICAgIGlmIChjdXN0b21Nc2cpIHtcbiAgICAgIHRoaXMuYmFubmVyTWVzc2FnZSA9IGN1c3RvbU1zZztcbiAgICAgIHRoaXMuYmFubmVyVG9uZSA9IHRvbmUgPz8gJ2luZm8nO1xuICAgIH0gZWxzZSBpZiAodGhpcy5ndXN0QWN0aXZlKSB7XG4gICAgICB0aGlzLmJhbm5lck1lc3NhZ2UgPSAnU1RPUk0gR1VTVCEgVGFwIHJhdHRsaW5nIE9uZXMgY3JhdGVzIHRvIHN0ZWFkeSAoKzI1KSEnO1xuICAgICAgdGhpcy5iYW5uZXJUb25lID0gJ2d1c3QnO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBjb2wgPSB0aGlzLmFjdGl2ZUNvbDtcbiAgICAgIGNvbnN0IHRvcCA9IHRoaXMudG9wRGlnaXRzW2NvbF07XG4gICAgICBjb25zdCBib3QgPSB0aGlzLmJvdHRvbURpZ2l0c1tjb2xdO1xuICAgICAgY29uc3QgY29sTmFtZSA9IENPTF9OQU1FU1tjb2xdO1xuICAgICAgaWYgKHRvcCA8IGJvdCkge1xuICAgICAgICBpZiAoY29sID09PSAyICYmIHRoaXMudG9wRGlnaXRzWzFdID09PSAwKSB7XG4gICAgICAgICAgdGhpcy5iYW5uZXJNZXNzYWdlID0gYEJPUlJPVyBBQ1JPU1MgMCEgVGVucyBpcyAwIFx1MjAxNCB1bnBhY2sgYSBIdW5kcmVkLVBhbGxldCBmaXJzdCFgO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnN0IGRvbm9yID0gY29sID09PSAyID8gJ1Rlbi1Sb2QnIDogJ0h1bmRyZWQtUGFsbGV0JztcbiAgICAgICAgICBjb25zdCB2ZXJiID0gaXNDb2Fyc2VQb2ludGVyKCkgPyAnRHJhZyBvciB0YXAgVW5wYWNrIG9uIGEnIDogJ0RyYWcgYSc7XG4gICAgICAgICAgdGhpcy5iYW5uZXJNZXNzYWdlID0gYCR7Y29sTmFtZX06ICR7dG9wfSA8ICR7Ym90fSEgJHt2ZXJifSAke2Rvbm9yfSBpbnRvIHRoZSBTcGxpdHRlciBQcmVzcyFgO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuYmFubmVyVG9uZSA9ICd3YXJuJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IG9yZGVyID0gdGhpcy5nZXRDdXJyZW50T3JkZXIoKTtcbiAgICAgICAgY29uc3QgcHJlZml4ID0gb3JkZXIucHJpb3JpdHkgPyAnUFJJT1JJVFkhICcgOiAnJztcbiAgICAgICAgdGhpcy5iYW5uZXJNZXNzYWdlID0gYCR7cHJlZml4fSR7Y29sTmFtZX06ICR7dG9wfSBcdTIyMTIgJHtib3R9ID0gPyBTZXQgdGhlIHNjYWxlICYgdGFwIExPQ0shYDtcbiAgICAgICAgdGhpcy5iYW5uZXJUb25lID0gJ2luZm8nO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnJlZnJlc2hCYW5uZXJWaXN1YWwoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaEJhbm5lclZpc3VhbCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc3RhdHVzQmFubmVyVGV4dCB8fCAhdGhpcy5zdGF0dXNCYW5uZXJUZXh0LnNjZW5lIHx8ICF0aGlzLnN0YXR1c0Jhbm5lckJnIHx8ICF0aGlzLnN0YXR1c0Jhbm5lckJnLnNjZW5lKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuc3RhdHVzQmFubmVyVGV4dC5zZXRUZXh0KHRoaXMuYmFubmVyTWVzc2FnZSk7XG4gICAgY29uc3QgeyB4LCB5LCB3LCBoIH0gPSB0aGlzLnN0YXR1c0Jhbm5lclJlY3Q7XG4gICAgdGhpcy5zdGF0dXNCYW5uZXJCZy5jbGVhcigpO1xuICAgIGNvbnN0IGZpbGxNYXAgPSB7XG4gICAgICBpbmZvOiAweDE3MmIzZSxcbiAgICAgIHdhcm46IDB4NWMyYjEyLFxuICAgICAgZ29vZDogMHgxNjRhMmQsXG4gICAgICBndXN0OiAweDFjNDU2NixcbiAgICB9O1xuICAgIGNvbnN0IHN0cm9rZU1hcCA9IHtcbiAgICAgIGluZm86IDB4NWM5NGM4LFxuICAgICAgd2FybjogMHhmNTllM2QsXG4gICAgICBnb29kOiAweDVjZTA4ZCxcbiAgICAgIGd1c3Q6IDB4N2RkM2ZjLFxuICAgIH07XG4gICAgdGhpcy5zdGF0dXNCYW5uZXJCZy5maWxsU3R5bGUoZmlsbE1hcFt0aGlzLmJhbm5lclRvbmVdLCAwLjk2KS5maWxsUm91bmRlZFJlY3QoeCwgeSwgdywgaCwgMTApO1xuICAgIHRoaXMuc3RhdHVzQmFubmVyQmcubGluZVN0eWxlKDIsIHN0cm9rZU1hcFt0aGlzLmJhbm5lclRvbmVdLCAxKS5zdHJva2VSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCAxMCk7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIENPUkUgTUFUSCAmIFdPUktTSE9QIElOVEVSQUNUSU9OU1xuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbiAgLyoqXG4gICAqIFVucGFja3MgMSB1bml0IGZyb20gc291cmNlQ29sICgwID0gSHVuZHJlZHMsIDEgPSBUZW5zKSBpbnRvICsxMCBpbiBzb3VyY2VDb2wgKyAxLlxuICAgKi9cbiAgcHVibGljIHBlcmZvcm1VbnBhY2soc291cmNlQ29sOiAwIHwgMSk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLm9yZGVyVHJhbnNpdGlvbmluZyB8fCB0aGlzLnNoaWZ0RmluaXNoaW5nKSByZXR1cm4gZmFsc2U7XG5cbiAgICBpZiAodGhpcy5sb2NrZWRDb2xzW3NvdXJjZUNvbF0pIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ3NmeF9udWRnZV9idXp6JywgMC41KTtcbiAgICAgIHRoaXMudXBkYXRlR3VpZGFuY2VCYW5uZXIoJ1RoYXQgY29sdW1uIGlzIGFscmVhZHkgbG9ja2VkIG9uIHRoZSBDYXJnbyBTY2FsZSEnLCAnd2FybicpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnRvcERpZ2l0c1tzb3VyY2VDb2xdIDw9IDApIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ3NmeF9udWRnZV9idXp6JywgMC42KTtcbiAgICAgIGlmIChzb3VyY2VDb2wgPT09IDEgJiYgdGhpcy50b3BEaWdpdHNbMF0gPiAwKSB7XG4gICAgICAgIHRoaXMudXBkYXRlR3VpZGFuY2VCYW5uZXIoJ1RlbnMgaXMgZW1wdHkgKDApISBVbnBhY2sgYSBIdW5kcmVkLVBhbGxldCBmaXJzdCEnLCAnd2FybicpO1xuICAgICAgICB0aGlzLmZsYXNoQ29sdW1uKDAsIDB4ZjVjNDVlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMudXBkYXRlR3VpZGFuY2VCYW5uZXIoYE5vICR7Q09MX05BTUVTW3NvdXJjZUNvbF19IGxlZnQgdG8gdW5wYWNrIWAsICd3YXJuJyk7XG4gICAgICB9XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgY29uc3QgdGFyZ2V0Q29sID0gKHNvdXJjZUNvbCArIDEpIGFzIDEgfCAyO1xuICAgIGlmICh0aGlzLmxvY2tlZENvbHNbdGFyZ2V0Q29sXSkge1xuICAgICAgYXVkaW8ucGxheSgnc2Z4X251ZGdlX2J1enonLCAwLjUpO1xuICAgICAgdGhpcy51cGRhdGVHdWlkYW5jZUJhbm5lcihgJHtDT0xfTkFNRVNbdGFyZ2V0Q29sXX0gaXMgYWxyZWFkeSBzb2x2ZWQhYCwgJ3dhcm4nKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBQZXJmb3JtIHJlZ3JvdXBpbmdcbiAgICB0aGlzLnRvcERpZ2l0c1tzb3VyY2VDb2xdIC09IDE7XG4gICAgdGhpcy50b3BEaWdpdHNbdGFyZ2V0Q29sXSArPSAxMDtcbiAgICB0aGlzLmJvcnJvd3NQZXJmb3JtZWQgKz0gMTtcblxuICAgIGF1ZGlvLnBsYXkoJ3NmeF9zcGxpdHRlcl9wcmVzcycsIDAuNzUpO1xuICAgIHRoaXMuYW5pbWF0ZVNwbGl0dGVyVW5wYWNrKHNvdXJjZUNvbCwgdGFyZ2V0Q29sKTtcbiAgICB0aGlzLnN5bmNTaGFyZWRTdGF0ZSgpO1xuICAgIHRoaXMudXBkYXRlR3VpZGFuY2VCYW5uZXIoKTtcbiAgICB0aGlzLnJlYnVpbGRVSSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyU21hcnRVbnBhY2soKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuYWN0aXZlQ29sID09PSAyKSB7XG4gICAgICBpZiAodGhpcy50b3BEaWdpdHNbMV0gPiAwKSByZXR1cm4gdGhpcy5wZXJmb3JtVW5wYWNrKDEpO1xuICAgICAgaWYgKHRoaXMudG9wRGlnaXRzWzBdID4gMCkgcmV0dXJuIHRoaXMucGVyZm9ybVVucGFjaygwKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuYWN0aXZlQ29sID09PSAxKSB7XG4gICAgICBpZiAodGhpcy50b3BEaWdpdHNbMF0gPiAwKSByZXR1cm4gdGhpcy5wZXJmb3JtVW5wYWNrKDApO1xuICAgIH1cbiAgICBhdWRpby5wbGF5KCdzZnhfbnVkZ2VfYnV6eicsIDAuNSk7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHVibGljIHNldERpZ2l0VmFsdWUoY29sOiAwIHwgMSB8IDIsIHZhbHVlOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5vcmRlclRyYW5zaXRpb25pbmcgfHwgdGhpcy5zaGlmdEZpbmlzaGluZyB8fCB0aGlzLmxvY2tlZENvbHNbY29sXSkgcmV0dXJuO1xuICAgIGlmIChjb2wgIT09IHRoaXMuYWN0aXZlQ29sKSByZXR1cm47XG4gICAgY29uc3QgY2xhbXBlZCA9ICgoTWF0aC5yb3VuZCh2YWx1ZSkgJSAxMCkgKyAxMCkgJSAxMDtcbiAgICB0aGlzLmFuc3dlckRpZ2l0c1tjb2xdID0gY2xhbXBlZDtcbiAgICB0aGlzLmFuc3dlclRvdWNoZWRbY29sXSA9IHRydWU7XG4gICAgYXVkaW8ucGxheSgnc2Z4X3RpY2snLCAwLjU1KTtcbiAgICB0aGlzLnN5bmNTaGFyZWRTdGF0ZSgpO1xuICAgIHRoaXMucmVidWlsZFVJKCk7XG4gIH1cblxuICBwdWJsaWMgYWRqdXN0QWN0aXZlRGlnaXQoZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLm9yZGVyVHJhbnNpdGlvbmluZyB8fCB0aGlzLnNoaWZ0RmluaXNoaW5nKSByZXR1cm47XG4gICAgY29uc3QgY29sID0gdGhpcy5hY3RpdmVDb2w7XG4gICAgY29uc3QgbmV4dCA9ICgodGhpcy5hbnN3ZXJEaWdpdHNbY29sXSArIGRlbHRhKSAlIDEwICsgMTApICUgMTA7XG4gICAgdGhpcy5zZXREaWdpdFZhbHVlKGNvbCwgbmV4dCk7XG4gIH1cblxuICBwdWJsaWMgdHJ5TG9ja0FjdGl2ZUNvbHVtbigpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5vcmRlclRyYW5zaXRpb25pbmcgfHwgdGhpcy5zaGlmdEZpbmlzaGluZykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNvbCA9IHRoaXMuYWN0aXZlQ29sO1xuICAgIGNvbnN0IHRvcCA9IHRoaXMudG9wRGlnaXRzW2NvbF07XG4gICAgY29uc3QgYm90ID0gdGhpcy5ib3R0b21EaWdpdHNbY29sXTtcblxuICAgIC8vIENoZWNrIGlmIGJvcnJvd2luZyBpcyBuZWVkZWQgZmlyc3RcbiAgICBpZiAodG9wIDwgYm90KSB7XG4gICAgICBhdWRpby5wbGF5KCdzZnhfbnVkZ2VfYnV6eicsIDAuNyk7XG4gICAgICB0aGlzLmZsYXNoQ29sdW1uKGNvbCwgMHhlZjQ0NDQpO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTQwLCAwLjAwNCk7XG4gICAgICBpZiAoY29sID09PSAyICYmIHRoaXMudG9wRGlnaXRzWzFdID09PSAwKSB7XG4gICAgICAgIHRoaXMudXBkYXRlR3VpZGFuY2VCYW5uZXIoJ0JPUlJPVyBBQ1JPU1MgMCEgVW5wYWNrIGEgSHVuZHJlZC1QYWxsZXQgZmlyc3QhJywgJ3dhcm4nKTtcbiAgICAgICAgdGhpcy5mbGFzaENvbHVtbigwLCAweGY1YzQ1ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBjb25zdCBkb25vciA9IGNvbCA9PT0gMiA/ICdUZW4tUm9kJyA6ICdIdW5kcmVkLVBhbGxldCc7XG4gICAgICAgIHRoaXMudXBkYXRlR3VpZGFuY2VCYW5uZXIoYE5vdCBlbm91Z2ggJHtDT0xfTkFNRVNbY29sXX0gKCR7dG9wfSA8ICR7Ym90fSkhIFVucGFjayBhICR7ZG9ub3J9IWAsICd3YXJuJyk7XG4gICAgICB9XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgY29uc3QgZXhwZWN0ZWQgPSB0b3AgLSBib3Q7XG4gICAgY29uc3QgY2hvc2VuID0gdGhpcy5hbnN3ZXJEaWdpdHNbY29sXTtcblxuICAgIGlmIChjaG9zZW4gIT09IGV4cGVjdGVkKSB7XG4gICAgICB0aGlzLm1pc3Rha2VzICs9IDE7XG4gICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgICBhdWRpby5wbGF5KCdzZnhfbnVkZ2VfYnV6eicsIDAuNjUpO1xuICAgICAgdGhpcy5mbGFzaENvbHVtbihjb2wsIDB4Zjk3MzE2KTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDEyMCwgMC4wMDMpO1xuICAgICAgdGhpcy51cGRhdGVHdWlkYW5jZUJhbm5lcihgQ2hlY2sgJHtDT0xfTkFNRVNbY29sXX06ICR7dG9wfSBcdTIyMTIgJHtib3R9ID0gPyAobm90ICR7Y2hvc2VufSlgLCAnd2FybicpO1xuICAgICAgdGhpcy5zeW5jU2hhcmVkU3RhdGUoKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBFeGFjdCBtYXRjaCBmb3IgdGhpcyBjb2x1bW4hXG4gICAgdGhpcy5sb2NrZWRDb2xzW2NvbF0gPSB0cnVlO1xuICAgIHRoaXMuYW5zd2VyVG91Y2hlZFtjb2xdID0gdHJ1ZTtcbiAgICBhdWRpby5wbGF5KCdzZnhfY29sX2xvY2snLCAwLjc1KTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KFxuICAgICAgdGhpcy5jb2xSZWN0c1tjb2xdLngsXG4gICAgICB0aGlzLmNvbFJlY3RzW2NvbF0uYm90WSAtIDEyLFxuICAgICAgYCR7Q09MX05BTUVTW2NvbF19IExPQ0tFRCFgLFxuICAgICAgJyM3ZWY1YTUnXG4gICAgKTtcblxuICAgIC8vIEFkdmFuY2UgcmlnaHQtdG8tbGVmdDogMiAtPiAxIC0+IDBcbiAgICBpZiAoY29sID09PSAyKSB7XG4gICAgICB0aGlzLmFjdGl2ZUNvbCA9IDE7XG4gICAgICB0aGlzLnVwZGF0ZUd1aWRhbmNlQmFubmVyKCk7XG4gICAgICB0aGlzLnN5bmNTaGFyZWRTdGF0ZSgpO1xuICAgICAgdGhpcy5yZWJ1aWxkVUkoKTtcbiAgICB9IGVsc2UgaWYgKGNvbCA9PT0gMSkge1xuICAgICAgLy8gSWYgMi1kaWdpdCBwcm9ibGVtICh0b3BbMF09PT0wICYmIGJvdHRvbVswXT09PTApLCBhdXRvLWNvbXBsZXRlIEh1bmRyZWRzIVxuICAgICAgaWYgKHRoaXMudG9wRGlnaXRzWzBdID09PSAwICYmIHRoaXMuYm90dG9tRGlnaXRzWzBdID09PSAwKSB7XG4gICAgICAgIHRoaXMuYW5zd2VyRGlnaXRzWzBdID0gMDtcbiAgICAgICAgdGhpcy5sb2NrZWRDb2xzWzBdID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5jb21wbGV0ZUN1cnJlbnRPcmRlcigpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hY3RpdmVDb2wgPSAwO1xuICAgICAgICB0aGlzLnVwZGF0ZUd1aWRhbmNlQmFubmVyKCk7XG4gICAgICAgIHRoaXMuc3luY1NoYXJlZFN0YXRlKCk7XG4gICAgICAgIHRoaXMucmVidWlsZFVJKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEFsbCAzIGNvbHVtbnMgbG9ja2VkISBWYWxpZGF0ZSAmIGRpc3BhdGNoIG9uIENhcmdvIFNjYWxlXG4gICAgICB0aGlzLmNvbXBsZXRlQ3VycmVudE9yZGVyKCk7XG4gICAgfVxuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJDcmFuZU1hZ25ldCgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5vcmRlclRyYW5zaXRpb25pbmcgfHwgdGhpcy5zaGlmdEZpbmlzaGluZykgcmV0dXJuIGZhbHNlO1xuICAgIGlmICh0aGlzLm1hZ25ldENoYXJnZXMgPD0gMCkge1xuICAgICAgYXVkaW8ucGxheSgnc2Z4X251ZGdlX2J1enonLCAwLjQ1KTtcbiAgICAgIHRoaXMudXBkYXRlR3VpZGFuY2VCYW5uZXIoJ0NyYW5lIE1hZ25ldCByZWNoYXJnaW5nISBDb21wbGV0ZSAyIG9yZGVycyBmb3IgKzEgY2hhcmdlLicsICd3YXJuJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICAgIGNvbnN0IGNvbCA9IHRoaXMuYWN0aXZlQ29sO1xuICAgIGlmICh0aGlzLnRvcERpZ2l0c1tjb2xdIDwgdGhpcy5ib3R0b21EaWdpdHNbY29sXSkge1xuICAgICAgYXVkaW8ucGxheSgnc2Z4X251ZGdlX2J1enonLCAwLjYpO1xuICAgICAgdGhpcy51cGRhdGVHdWlkYW5jZUJhbm5lcignVW5wYWNrIGNyYXRlcyBhdCB0aGUgU3BsaXR0ZXIgUHJlc3MgYmVmb3JlIHVzaW5nIENyYW5lIE1hZ25ldCEnLCAnd2FybicpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICB0aGlzLm1hZ25ldENoYXJnZXMgLT0gMTtcbiAgICBhdWRpby5wbGF5KCdzZnhfdG9vbCcsIDAuNzUpO1xuICAgIGNvbnN0IGV4cGVjdGVkID0gdGhpcy50b3BEaWdpdHNbY29sXSAtIHRoaXMuYm90dG9tRGlnaXRzW2NvbF07XG4gICAgdGhpcy5hbnN3ZXJEaWdpdHNbY29sXSA9IGV4cGVjdGVkO1xuICAgIHRoaXMuYW5zd2VyVG91Y2hlZFtjb2xdID0gdHJ1ZTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMuY29sUmVjdHNbY29sXS54LCB0aGlzLmNvbFJlY3RzW2NvbF0uYm90WSAtIDMwLCAnTUFHTkVUIFNOQVAhJywgJyM3ZGQzZmMnKTtcbiAgICByZXR1cm4gdGhpcy50cnlMb2NrQWN0aXZlQ29sdW1uKCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlclJvbGxlckNodXRlKCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLm9yZGVyVHJhbnNpdGlvbmluZyB8fCB0aGlzLnNoaWZ0RmluaXNoaW5nKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHRoaXMuY2h1dGVDaGFyZ2VzIDw9IDApIHtcbiAgICAgIGF1ZGlvLnBsYXkoJ3NmeF9udWRnZV9idXp6JywgMC40NSk7XG4gICAgICB0aGlzLnVwZGF0ZUd1aWRhbmNlQmFubmVyKCdSb2xsZXIgQ2h1dGUgcmVjaGFyZ2luZyEgQ29tcGxldGUgMiBvcmRlcnMgZm9yICsxIGNoYXJnZS4nLCAnd2FybicpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICBjb25zdCBjb2wgPSB0aGlzLmFjdGl2ZUNvbDtcbiAgICBpZiAodGhpcy50b3BEaWdpdHNbY29sXSA+PSB0aGlzLmJvdHRvbURpZ2l0c1tjb2xdKSB7XG4gICAgICBhdWRpby5wbGF5KCdzZnhfbnVkZ2VfYnV6eicsIDAuNSk7XG4gICAgICB0aGlzLnVwZGF0ZUd1aWRhbmNlQmFubmVyKGAke0NPTF9OQU1FU1tjb2xdfSBoYXMgZW5vdWdoIGNyYXRlcyBcdTIwMTQgbm8gYm9ycm93aW5nIG5lZWRlZCFgLCAnaW5mbycpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICAvLyBEZXRlcm1pbmUgd2hpY2ggcGFjayBuZWVkcyB0byBiZSB1bnBhY2tlZCBuZXh0IChzdXBwb3J0cyBhY3Jvc3MtemVybyBhdXRvbWF0aWNhbGx5ISlcbiAgICBsZXQgc291cmNlQ29sOiAwIHwgMSB8IG51bGwgPSBudWxsO1xuICAgIGlmIChjb2wgPT09IDIpIHtcbiAgICAgIHNvdXJjZUNvbCA9IHRoaXMudG9wRGlnaXRzWzFdID4gMCA/IDEgOiB0aGlzLnRvcERpZ2l0c1swXSA+IDAgPyAwIDogbnVsbDtcbiAgICB9IGVsc2UgaWYgKGNvbCA9PT0gMSkge1xuICAgICAgc291cmNlQ29sID0gdGhpcy50b3BEaWdpdHNbMF0gPiAwID8gMCA6IG51bGw7XG4gICAgfVxuICAgIGlmIChzb3VyY2VDb2wgPT09IG51bGwpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuY2h1dGVDaGFyZ2VzIC09IDE7XG4gICAgYXVkaW8ucGxheSgnc2Z4X3Rvb2wnLCAwLjcpO1xuICAgIHJldHVybiB0aGlzLnBlcmZvcm1VbnBhY2soc291cmNlQ29sKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVhZHlTdG9ybUd1c3QoKTogYm9vbGVhbiB7XG4gICAgaWYgKCF0aGlzLmd1c3RBY3RpdmUpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLmd1c3RBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmd1c3RUaW1lTGVmdCA9IDA7XG4gICAgdGhpcy5ndXN0Q29vbGRvd24gPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDE0LCAyMCk7XG4gICAgdGhpcy5jbGVhcldpbmRWaXN1YWxzKCk7XG4gICAgdGhpcy5zY29yZSArPSAyNTtcbiAgICBhdWRpby5wbGF5KCdzZnhfY29sX2xvY2snLCAwLjY1LCAxLjE1KTtcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KHRoaXMuY29sUmVjdHNbMl0ueCwgdGhpcy5jb2xSZWN0c1syXS50b3BZICsgMjAsICdTVEVBRElFRCEgKzI1JywgJyM3ZGQzZmMnKTtcbiAgICB0aGlzLnVwZGF0ZUd1aWRhbmNlQmFubmVyKCk7XG4gICAgdGhpcy5zeW5jU2hhcmVkU3RhdGUoKTtcbiAgICB0aGlzLnJlYnVpbGRVSSgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZUN1cnJlbnRPcmRlcigpOiB2b2lkIHtcbiAgICB0aGlzLm9yZGVyVHJhbnNpdGlvbmluZyA9IHRydWU7XG4gICAgdGhpcy5ndXN0QWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5jbGVhcldpbmRWaXN1YWxzKCk7XG5cbiAgICBjb25zdCBvcmRlciA9IHRoaXMuZ2V0Q3VycmVudE9yZGVyKCk7XG4gICAgY29uc3QgcmF0aW8gPSBNYXRoLm1heCgwLCB0aGlzLm9yZGVyVGltZXIgLyBPUkRFUl9USU1FX0xJTUlUKTtcbiAgICBjb25zdCBzdGFycyA9IHJhdGlvID49IDAuNTggPyAzIDogcmF0aW8gPj0gMC4yOCA/IDIgOiAxO1xuICAgIGNvbnN0IHNwZWVkQm9udXMgPSBzdGFycyA9PT0gMyA/IDEwMCA6IHN0YXJzID09PSAyID8gNjAgOiAzMDtcbiAgICBjb25zdCBwcmlvcml0eUJvbnVzID0gb3JkZXIucHJpb3JpdHkgPyAxNTAgOiAwO1xuXG4gICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICBpZiAodGhpcy5zdHJlYWsgPiB0aGlzLmJlc3RTdHJlYWspIHRoaXMuYmVzdFN0cmVhayA9IHRoaXMuc3RyZWFrO1xuICAgIGNvbnN0IHN0cmVha0JvbnVzID0gTWF0aC5taW4odGhpcy5zdHJlYWsgKiAyMCwgMTIwKTtcbiAgICBjb25zdCBnYWluZWQgPSAxNTAgKyBzcGVlZEJvbnVzICsgcHJpb3JpdHlCb251cyArIHN0cmVha0JvbnVzO1xuXG4gICAgdGhpcy5zY29yZSArPSBnYWluZWQ7XG4gICAgdGhpcy5zdGFyc0Vhcm5lZCArPSBzdGFycztcblxuICAgIC8vIFJlY2hhcmdlIHdvcmtzaG9wIHRvb2xzIGV2ZXJ5IDIgY29tcGxldGVkIG9yZGVyc1xuICAgIGlmICgodGhpcy5vcmRlckluZGV4ICsgMSkgJSAyID09PSAwKSB7XG4gICAgICB0aGlzLm1hZ25ldENoYXJnZXMgPSBNYXRoLm1pbigzLCB0aGlzLm1hZ25ldENoYXJnZXMgKyAxKTtcbiAgICAgIHRoaXMuY2h1dGVDaGFyZ2VzID0gTWF0aC5taW4oMywgdGhpcy5jaHV0ZUNoYXJnZXMgKyAxKTtcbiAgICB9XG5cbiAgICBhdWRpby5wbGF5KCdzZnhfc2NhbGVfY2hpbWUnLCAwLjgpO1xuICAgIHRoaXMudXBkYXRlR3VpZGFuY2VCYW5uZXIoXG4gICAgICBgRElTUEFUQ0hFRCEgJHtvcmRlci5taW51ZW5kfSBcdTIyMTIgJHtvcmRlci5zdWJ0cmFoZW5kfSA9ICR7b3JkZXIuZGlmZmVyZW5jZX0gICgrJHtnYWluZWR9IHB0cywgJHsnXHUyNjA1Jy5yZXBlYXQoc3RhcnMpfSlgLFxuICAgICAgJ2dvb2QnXG4gICAgKTtcbiAgICB0aGlzLnN5bmNTaGFyZWRTdGF0ZSgpO1xuICAgIHRoaXMucmVidWlsZFVJKCk7XG5cbiAgICAvLyBDZWxlYnJhdG9yeSBwYXJ0aWNsZSBidXJzdCBmcm9tIENhcmdvIFNjYWxlXG4gICAgdGhpcy5zcGF3bkNlbGVicmF0aW9uQnVyc3QodGhpcy5zY2FsZS53aWR0aCAqIDAuMzgsIHRoaXMuY29sUmVjdHNbMV0uYm90WSk7XG5cbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMTI1MCwgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNjZW5lLmlzQWN0aXZlKCdXb3Jrc2hvcFNjZW5lJykpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLm9yZGVySW5kZXggKyAxID49IHRoaXMub3JkZXJzLmxlbmd0aCkge1xuICAgICAgICB2b2lkIHRoaXMuZmluaXNoU2hpZnQoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMubG9hZE9yZGVyKHRoaXMub3JkZXJJbmRleCArIDEpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhc3luYyBmaW5pc2hTaGlmdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5zaGlmdEZpbmlzaGluZykgcmV0dXJuO1xuICAgIHRoaXMuc2hpZnRGaW5pc2hpbmcgPSB0cnVlO1xuICAgIGNvbnN0IGlzTmV3SGlnaCA9IGF3YWl0IHNoYXJlZFN0YXRlLnJlY29yZFNoaWZ0UmVzdWx0KFxuICAgICAgdGhpcy5zY29yZSxcbiAgICAgIHRoaXMub3JkZXJzLmxlbmd0aCxcbiAgICAgIHRoaXMuYmVzdFN0cmVha1xuICAgICk7XG4gICAgY29uc3Qgc3RhdHM6IFNoaWZ0U3RhdHMgPSB7XG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIG9yZGVyc0NvbXBsZXRlZDogdGhpcy5vcmRlcnMubGVuZ3RoLFxuICAgICAgdG90YWxPcmRlcnM6IHRoaXMub3JkZXJzLmxlbmd0aCxcbiAgICAgIHN0YXJzRWFybmVkOiB0aGlzLnN0YXJzRWFybmVkLFxuICAgICAgbWF4U3RhcnM6IHRoaXMub3JkZXJzLmxlbmd0aCAqIDMsXG4gICAgICBiZXN0U3RyZWFrOiB0aGlzLmJlc3RTdHJlYWssXG4gICAgICBib3Jyb3dzUGVyZm9ybWVkOiB0aGlzLmJvcnJvd3NQZXJmb3JtZWQsXG4gICAgICBtaXN0YWtlczogdGhpcy5taXN0YWtlcyxcbiAgICAgIG1vZGU6IHRoaXMubW9kZSxcbiAgICAgIGlzTmV3SGlnaFNjb3JlOiBpc05ld0hpZ2gsXG4gICAgfTtcbiAgICBpZiAodGhpcy5zY2VuZS5pc0FjdGl2ZSgnV29ya3Nob3BTY2VuZScpKSB7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdTdW1tYXJ5U2NlbmUnLCBzdGF0cyk7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBEUkFHLUFORC1EUk9QIEhFTFBFUlNcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4gIHByaXZhdGUgc3RhcnREcmFnKHNvdXJjZUNvbDogMCB8IDEsIHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMub3JkZXJUcmFuc2l0aW9uaW5nIHx8IHRoaXMuc2hpZnRGaW5pc2hpbmcpIHJldHVybjtcbiAgICBpZiAodGhpcy5sb2NrZWRDb2xzW3NvdXJjZUNvbF0gfHwgdGhpcy50b3BEaWdpdHNbc291cmNlQ29sXSA8PSAwKSB7XG4gICAgICBpZiAoc291cmNlQ29sID09PSAxICYmIHRoaXMudG9wRGlnaXRzWzBdID4gMCkge1xuICAgICAgICBhdWRpby5wbGF5KCdzZnhfbnVkZ2VfYnV6eicsIDAuNik7XG4gICAgICAgIHRoaXMudXBkYXRlR3VpZGFuY2VCYW5uZXIoJ1RlbnMgaXMgMCEgRHJhZyBhIEh1bmRyZWQtUGFsbGV0IHRvIHRoZSBTcGxpdHRlciBQcmVzcyBmaXJzdCEnLCAnd2FybicpO1xuICAgICAgICB0aGlzLmZsYXNoQ29sdW1uKDAsIDB4ZjVjNDVlKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGF1ZGlvLnBsYXkoJ3NmeF9jcmF0ZV90aHVkJywgMC41LCAxLjEpO1xuICAgIHRoaXMuZHJhZ1NvdXJjZUNvbCA9IHNvdXJjZUNvbDtcblxuICAgIGNvbnN0IGtleSA9IEJMT0NLX0tFWVNbc291cmNlQ29sXTtcbiAgICBjb25zdCBzY2FsZSA9IHNvdXJjZUNvbCA9PT0gMCA/IDAuMzIgOiAwLjM7XG4gICAgdGhpcy5kcmFnR2hvc3QgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHBvaW50ZXIueCwgcG9pbnRlci55LCBrZXkpXG4gICAgICAuc2V0U2NhbGUoc2NhbGUpXG4gICAgICAuc2V0QWxwaGEoMC45MilcbiAgICAgIC5zZXREZXB0aCg1MCk7XG4gICAgdGhpcy5meExheWVyLmFkZCh0aGlzLmRyYWdHaG9zdCk7XG5cbiAgICB0aGlzLmRyYWdSb3BlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0OSk7XG4gICAgdGhpcy5meExheWVyLmFkZCh0aGlzLmRyYWdSb3BlKTtcbiAgICB0aGlzLmRyYXdEcmFnUm9wZShwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgdGhpcy51cGRhdGVTcGxpdHRlckhvdmVySGlnaGxpZ2h0KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0RyYWdSb3BlKHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuZHJhZ1JvcGUgfHwgdGhpcy5kcmFnU291cmNlQ29sID09PSBudWxsKSByZXR1cm47XG4gICAgY29uc3Qgc3JjID0gdGhpcy5jb2xSZWN0c1t0aGlzLmRyYWdTb3VyY2VDb2xdO1xuICAgIHRoaXMuZHJhZ1JvcGUuY2xlYXIoKTtcbiAgICB0aGlzLmRyYWdSb3BlLmxpbmVTdHlsZSg0LCAweGY1YzQ1ZSwgMC44NSk7XG4gICAgdGhpcy5kcmFnUm9wZS5iZWdpblBhdGgoKTtcbiAgICB0aGlzLmRyYWdSb3BlLm1vdmVUbyhzcmMueCwgc3JjLnRvcFkgKyBzcmMudG9wSCAqIDAuNSk7XG4gICAgdGhpcy5kcmFnUm9wZS5saW5lVG8ocHgsIHB5KTtcbiAgICB0aGlzLmRyYWdSb3BlLnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0RXhwYW5kZWRTcGxpdHRlckJvdW5kcygpOiBQaGFzZXIuR2VvbS5SZWN0YW5nbGUge1xuICAgIHJldHVybiBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKFxuICAgICAgdGhpcy5zcGxpdHRlckJvdW5kcy54IC0gMjYsXG4gICAgICB0aGlzLnNwbGl0dGVyQm91bmRzLnkgLSAyNixcbiAgICAgIHRoaXMuc3BsaXR0ZXJCb3VuZHMud2lkdGggKyA1MixcbiAgICAgIHRoaXMuc3BsaXR0ZXJCb3VuZHMuaGVpZ2h0ICsgNTJcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTcGxpdHRlckhvdmVySGlnaGxpZ2h0KHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuc3BsaXR0ZXJHbG93KSByZXR1cm47XG4gICAgY29uc3QgaG92ZXJlZCA9IFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyh0aGlzLmdldEV4cGFuZGVkU3BsaXR0ZXJCb3VuZHMoKSwgcHgsIHB5KTtcbiAgICB0aGlzLnNwbGl0dGVyR2xvdy5jbGVhcigpO1xuICAgIGlmICh0aGlzLmRyYWdTb3VyY2VDb2wgIT09IG51bGwpIHtcbiAgICAgIHRoaXMuc3BsaXR0ZXJHbG93LmxpbmVTdHlsZSg0LCBob3ZlcmVkID8gMHg1Y2UwOGQgOiAweGY1YzQ1ZSwgaG92ZXJlZCA/IDEgOiAwLjc1KTtcbiAgICAgIHRoaXMuc3BsaXR0ZXJHbG93LnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgICB0aGlzLnNwbGl0dGVyQm91bmRzLnggLSA2LFxuICAgICAgICB0aGlzLnNwbGl0dGVyQm91bmRzLnkgLSA2LFxuICAgICAgICB0aGlzLnNwbGl0dGVyQm91bmRzLndpZHRoICsgMTIsXG4gICAgICAgIHRoaXMuc3BsaXR0ZXJCb3VuZHMuaGVpZ2h0ICsgMTIsXG4gICAgICAgIDE0XG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZW5kRHJhZygpOiB2b2lkIHtcbiAgICB0aGlzLmRyYWdTb3VyY2VDb2wgPSBudWxsO1xuICAgIGlmICh0aGlzLmRyYWdHaG9zdCkge1xuICAgICAgdGhpcy5kcmFnR2hvc3QuZGVzdHJveSgpO1xuICAgICAgdGhpcy5kcmFnR2hvc3QgPSBudWxsO1xuICAgIH1cbiAgICBpZiAodGhpcy5kcmFnUm9wZSkge1xuICAgICAgdGhpcy5kcmFnUm9wZS5kZXN0cm95KCk7XG4gICAgICB0aGlzLmRyYWdSb3BlID0gbnVsbDtcbiAgICB9XG4gICAgaWYgKHRoaXMuc3BsaXR0ZXJHbG93KSB7XG4gICAgICB0aGlzLnNwbGl0dGVyR2xvdy5jbGVhcigpO1xuICAgIH1cbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gVklTVUFMIEZFRURCQUNLICYgQU5JTUFUSU9OU1xuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbiAgcHJpdmF0ZSBhbmltYXRlU3BsaXR0ZXJVbnBhY2soc291cmNlQ29sOiAwIHwgMSwgdGFyZ2V0Q29sOiAxIHwgMik6IHZvaWQge1xuICAgIGNvbnN0IHN4ID0gdGhpcy5zcGxpdHRlckJvdW5kcy5jZW50ZXJYO1xuICAgIGNvbnN0IHN5ID0gdGhpcy5zcGxpdHRlckJvdW5kcy5jZW50ZXJZO1xuICAgIGNvbnN0IHR4ID0gdGhpcy5jb2xSZWN0c1t0YXJnZXRDb2xdLng7XG4gICAgY29uc3QgdHkgPSB0aGlzLmNvbFJlY3RzW3RhcmdldENvbF0udG9wWSArIHRoaXMuY29sUmVjdHNbdGFyZ2V0Q29sXS50b3BIICogMC41O1xuXG4gICAgaWYgKHRoaXMuc3BsaXR0ZXJTcHJpdGUpIHtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMuc3BsaXR0ZXJTcHJpdGUsXG4gICAgICAgIHNjYWxlWDogdGhpcy5zcGxpdHRlclNwcml0ZS5zY2FsZVggKiAwLjg4LFxuICAgICAgICBzY2FsZVk6IHRoaXMuc3BsaXR0ZXJTcHJpdGUuc2NhbGVZICogMS4xMixcbiAgICAgICAgZHVyYXRpb246IDk1LFxuICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGNvbnN0IGJsb2NrS2V5ID0gQkxPQ0tfS0VZU1t0YXJnZXRDb2xdO1xuICAgIGNvbnN0IGJsb2NrU2NhbGUgPSB0YXJnZXRDb2wgPT09IDEgPyAwLjE0IDogMC4xMjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDEwOyBpKyspIHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGQuaW1hZ2Uoc3gsIHN5LCBibG9ja0tleSkuc2V0U2NhbGUoYmxvY2tTY2FsZSkuc2V0QWxwaGEoMC45NSk7XG4gICAgICB0aGlzLmZ4TGF5ZXIuYWRkKHNwKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHNwLFxuICAgICAgICB4OiB0eCArIFBoYXNlci5NYXRoLkJldHdlZW4oLTI0LCAyNCksXG4gICAgICAgIHk6IHR5ICsgUGhhc2VyLk1hdGguQmV0d2VlbigtMTgsIDE4KSxcbiAgICAgICAgYW5nbGU6IFBoYXNlci5NYXRoLkJldHdlZW4oLTE4LCAxOCksXG4gICAgICAgIGR1cmF0aW9uOiAzNDAgKyBpICogMjgsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gc3AuZGVzdHJveSgpLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgIHRoaXMuY29sUmVjdHNbc291cmNlQ29sXS54LFxuICAgICAgdGhpcy5jb2xSZWN0c1tzb3VyY2VDb2xdLnRvcFkgKyAxNCxcbiAgICAgICdcdTIyMTIxJyxcbiAgICAgICcjZmNhNWE1J1xuICAgICk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0eCwgdGhpcy5jb2xSZWN0c1t0YXJnZXRDb2xdLnRvcFkgKyAxNCwgJysxMCcsICcjN2VmNWE1Jyk7XG4gIH1cblxuICBwcml2YXRlIGZsYXNoQ29sdW1uKGNvbDogMCB8IDEgfCAyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgciA9IHRoaXMuY29sUmVjdHNbY29sXTtcbiAgICBjb25zdCBvdmVybGF5ID0gdGhpcy5hZGQucmVjdGFuZ2xlKFxuICAgICAgci54LFxuICAgICAgci50b3BZICsgKHIuYm90WSArIHIuYm90SCAtIHIudG9wWSkgLyAyLFxuICAgICAgci53LFxuICAgICAgci5ib3RZICsgci5ib3RIIC0gci50b3BZLFxuICAgICAgY29sb3IsXG4gICAgICAwLjI4XG4gICAgKTtcbiAgICB0aGlzLmZ4TGF5ZXIuYWRkKG92ZXJsYXkpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBvdmVybGF5LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogMzgwLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gb3ZlcmxheS5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCBtc2c6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCBtc2csIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHN0cm9rZTogJyMwZDFhMjYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZnhMYXllci5hZGQodHh0KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdHh0LFxuICAgICAgeTogeSAtIDM0LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogODIwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdHh0LmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25DZWxlYnJhdGlvbkJ1cnN0KGN4OiBudW1iZXIsIGN5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjb2xvcnMgPSBbMHhmZmQyNjksIDB4N2VmNWE1LCAweDdkZDNmYywgMHhmNTllM2RdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTg7IGkrKykge1xuICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyAxOCArIFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMC4xNSwgMC4xNSk7XG4gICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguQmV0d2Vlbig0NSwgMTMwKTtcbiAgICAgIGNvbnN0IGRvdCA9IHRoaXMuYWRkLmNpcmNsZShjeCwgY3ksIFBoYXNlci5NYXRoLkJldHdlZW4oNCwgNyksIGNvbG9yc1tpICUgY29sb3JzLmxlbmd0aF0sIDEpO1xuICAgICAgdGhpcy5meExheWVyLmFkZChkb3QpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogZG90LFxuICAgICAgICB4OiBjeCArIE1hdGguY29zKGFuZykgKiBkaXN0LFxuICAgICAgICB5OiBjeSArIE1hdGguc2luKGFuZykgKiBkaXN0IC0gMjAsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBzY2FsZTogMC4zLFxuICAgICAgICBkdXJhdGlvbjogNjgwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGRvdC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJTdG9ybUd1c3QoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZ3VzdEFjdGl2ZSB8fCB0aGlzLm9yZGVyVHJhbnNpdGlvbmluZyB8fCB0aGlzLm1vZGUgPT09ICdyZWxheGVkJykgcmV0dXJuO1xuICAgIHRoaXMuZ3VzdEFjdGl2ZSA9IHRydWU7XG4gICAgdGhpcy5ndXN0VGltZUxlZnQgPSA0LjU7XG4gICAgdGhpcy5ndXN0UGhhc2UgPSAwO1xuICAgIGF1ZGlvLnBsYXkoJ3NmeF9zdG9ybV9ndXN0JywgMC42NSk7XG4gICAgdGhpcy51cGRhdGVHdWlkYW5jZUJhbm5lcigpO1xuICAgIHRoaXMuc3luY1NoYXJlZFN0YXRlKCk7XG5cbiAgICB0aGlzLmNsZWFyV2luZFZpc3VhbHMoKTtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMjsgaSsrKSB7XG4gICAgICBjb25zdCBsaW5lID0gdGhpcy5hZGQucmVjdGFuZ2xlKFxuICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKC0yMDAsIHcpLFxuICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDYwLCBoIC0gNDApLFxuICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDgwLCAxODApLFxuICAgICAgICAzLFxuICAgICAgICAweGQ4ZjNmZixcbiAgICAgICAgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMjUsIDAuNTUpXG4gICAgICApO1xuICAgICAgdGhpcy53aW5kTGF5ZXIuYWRkKGxpbmUpO1xuICAgICAgdGhpcy53aW5kU3RyZWFrcy5wdXNoKHsgbGluZSwgc3BlZWQ6IFBoYXNlci5NYXRoLkJldHdlZW4oNTIwLCA4NjApIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJXaW5kVmlzdWFscygpOiB2b2lkIHtcbiAgICB0aGlzLndpbmRMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy53aW5kU3RyZWFrcyA9IFtdO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBSRVNQT05TSVZFIExBWU9VVCAmIFJFTkRFUklOR1xuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbiAgcHJpdmF0ZSByZWJ1aWxkVUkoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA4NjA7XG4gICAgY29uc3QgdGlueSA9IGggPCA0MjA7XG5cbiAgICAvLyBGaXQgYmFja2dyb3VuZCBjbGVhbmx5XG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyB0aGlzLmJnLndpZHRoLCBoIC8gdGhpcy5iZy5oZWlnaHQpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIHRoaXMuYm9hcmRMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5odWRMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5vbmVzQ3JhdGVTcHJpdGVzID0gW107XG4gICAgdGhpcy5wcmVzc3VyZUxhbXBzID0gW251bGwsIG51bGwsIG51bGxdO1xuXG4gICAgY29uc3Qgb3JkZXIgPSB0aGlzLmdldEN1cnJlbnRPcmRlcigpO1xuICAgIGNvbnN0IHBhZFggPSBjb21wYWN0ID8gMTAgOiAxODtcbiAgICBjb25zdCB0b3BIdWRIID0gdGlueSA/IDQ2IDogY29tcGFjdCA/IDUyIDogNjA7XG4gICAgY29uc3QgYmFubmVySCA9IHRpbnkgPyAzMCA6IGNvbXBhY3QgPyAzNCA6IDM4O1xuXG4gICAgLy8gLS0tLSAxLiBUT1AgSFVEIEJBUiAtLS0tXG4gICAgY29uc3QgaHVkQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGh1ZEJnLmZpbGxTdHlsZSgweDEzMjQzNiwgMC45NCkuZmlsbFJlY3QoMCwgMCwgdywgdG9wSHVkSCk7XG4gICAgaHVkQmcubGluZVN0eWxlKDIsIDB4NGM3ZmFlLCAxKS5saW5lQmV0d2VlbigwLCB0b3BIdWRILCB3LCB0b3BIdWRIKTtcbiAgICB0aGlzLmh1ZExheWVyLmFkZChodWRCZyk7XG5cbiAgICAvLyBPcmRlciBDb3VudGVyICsgUHJpb3JpdHkgQmFkZ2UgKGxlZnQpXG4gICAgY29uc3Qgb3JkZXJUYWcgPSB0aGlzLmFkZFxuICAgICAgLnRleHQocGFkWCwgdG9wSHVkSCAqIDAuMzQsIGBPUkRFUiAke3RoaXMub3JkZXJJbmRleCArIDF9LyR7dGhpcy5vcmRlcnMubGVuZ3RofWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IHRpbnkgPyAnMTRweCcgOiBjb21wYWN0ID8gJzE2cHgnIDogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIGNvbnN0IHN1YkxibCA9IG9yZGVyLnByaW9yaXR5XG4gICAgICA/IGBcdTI2MDUgUFJJT1JJVFk6ICR7b3JkZXIubGFiZWwudG9VcHBlckNhc2UoKX0gKCsxNTApYFxuICAgICAgOiBgJHtvcmRlci5sYWJlbC50b1VwcGVyQ2FzZSgpfWA7XG4gICAgY29uc3Qgb3JkZXJTdWIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQocGFkWCwgdG9wSHVkSCAqIDAuNzQsIHN1YkxibCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogdGlueSA/ICcxMHB4JyA6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6IG9yZGVyLnByaW9yaXR5ID8gJyNmZmQyNjknIDogJyM4ZGI3ZGUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLmh1ZExheWVyLmFkZChbb3JkZXJUYWcsIG9yZGVyU3ViXSk7XG5cbiAgICAvLyBSb2xsaW5nIENhcmdvIENhcnQgLyBXZWlnaHQgU3VyY2hhcmdlIE1ldGVyIChjZW50ZXItbGVmdClcbiAgICBjb25zdCBiYXJXID0gTWF0aC5taW4oY29tcGFjdCA/IDE3MCA6IDI1MCwgTWF0aC5tYXgoMTEwLCB3ICogMC4yNCkpO1xuICAgIGNvbnN0IGJhclggPSBNYXRoLm1heChwYWRYICsgKGNvbXBhY3QgPyAxNDggOiAxOTUpLCB3ICogMC4zMiAtIGJhclcgLyAyKTtcbiAgICBjb25zdCBiYXJZID0gdG9wSHVkSCAqIDAuNTQ7XG4gICAgdGhpcy5zdXJjaGFyZ2VCYXJSZWN0ID0geyB4OiBiYXJYLCB5OiBiYXJZLCB3OiBiYXJXLCBoOiB0aW55ID8gMTAgOiAxMiB9O1xuXG4gICAgY29uc3QgYmFyTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoYmFyWCwgdG9wSHVkSCAqIDAuMjYsICdDQVJHTyBTUEVFRCBCT05VUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IHRpbnkgPyAnOXB4JyA6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjYTNjOGVhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLnN1cmNoYXJnZVN0YXJzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChiYXJYICsgYmFyVywgdG9wSHVkSCAqIDAuMjYsICdcdTI2MDVcdTI2MDVcdTI2MDUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiB0aW55ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmQyNjknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMC41KTtcblxuICAgIGNvbnN0IGJhckZyYW1lID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiYXJGcmFtZVxuICAgICAgLmZpbGxTdHlsZSgweDBiMTYyMiwgMSlcbiAgICAgIC5maWxsUm91bmRlZFJlY3QoYmFyWCwgYmFyWSwgYmFyVywgdGhpcy5zdXJjaGFyZ2VCYXJSZWN0LmgsIDUpO1xuICAgIGJhckZyYW1lXG4gICAgICAubGluZVN0eWxlKDEuNSwgMHg0Yjc0OWMsIDEpXG4gICAgICAuc3Ryb2tlUm91bmRlZFJlY3QoYmFyWCwgYmFyWSwgYmFyVywgdGhpcy5zdXJjaGFyZ2VCYXJSZWN0LmgsIDUpO1xuICAgIHRoaXMuc3VyY2hhcmdlQmFyRmlsbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5odWRMYXllci5hZGQoW2JhckxhYmVsLCB0aGlzLnN1cmNoYXJnZVN0YXJzVGV4dCwgYmFyRnJhbWUsIHRoaXMuc3VyY2hhcmdlQmFyRmlsbF0pO1xuICAgIHRoaXMudXBkYXRlU3VyY2hhcmdlQmFyVmlzdWFsKCk7XG5cbiAgICAvLyBSaWdodCBIVUQ6IFNjb3JlLCBTdHJlYWssIE11dGUsIE1lbnVcbiAgICBjb25zdCBidG5TaXplID0gdGlueSA/IDM2IDogNDI7XG4gICAgY29uc3QgbWVudUJ0blggPSB3IC0gcGFkWCAtIGJ0blNpemUgLyAyO1xuICAgIGNvbnN0IG11dGVCdG5YID0gbWVudUJ0blggLSBidG5TaXplIC0gODtcblxuICAgIGNvbnN0IHNjb3JlUmlnaHRYID0gbXV0ZUJ0blggLSBidG5TaXplIC8gMiAtIDE0O1xuICAgIGNvbnN0IHNjb3JlVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHNjb3JlUmlnaHRYLCB0b3BIdWRIICogMC4zNCwgYFNDT1JFICR7dGhpcy5zY29yZX1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiB0aW55ID8gJzE0cHgnIDogY29tcGFjdCA/ICcxNnB4JyA6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZkMjY5JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSk7XG5cbiAgICBjb25zdCBzdHJlYWtUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoc2NvcmVSaWdodFgsIHRvcEh1ZEggKiAwLjc0LCBgU1RSRUFLIFx1MDBENyR7dGhpcy5zdHJlYWt9YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogdGlueSA/ICcxMHB4JyA6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6IHRoaXMuc3RyZWFrID49IDIgPyAnIzdlZjVhNScgOiAnIzlmYzJlNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuICAgIHRoaXMuaHVkTGF5ZXIuYWRkKFtzY29yZVR4dCwgc3RyZWFrVHh0XSk7XG5cbiAgICB0aGlzLmFkZEh1ZEljb25CdXR0b24oXG4gICAgICBtdXRlQnRuWCxcbiAgICAgIHRvcEh1ZEggLyAyLFxuICAgICAgYnRuU2l6ZSxcbiAgICAgIGF1ZGlvLmlzTXV0ZWQoKSA/ICdPRkYnIDogJ1NGWCcsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGNvbnN0IG5vd011dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgICB2b2lkIHNoYXJlZFN0YXRlLnNldE11dGVkKG5vd011dGVkKTtcbiAgICAgICAgdGhpcy5yZWJ1aWxkVUkoKTtcbiAgICAgIH0sXG4gICAgICBhdWRpby5pc011dGVkKCkgPyAnI2Y4NzE3MScgOiAnIzdlZjVhNScsXG4gICAgICAnMTFweCdcbiAgICApO1xuXG4gICAgdGhpcy5hZGRIdWRJY29uQnV0dG9uKG1lbnVCdG5YLCB0b3BIdWRIIC8gMiwgYnRuU2l6ZSwgJ1x1MjYzMCcsICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXkoJ3NmeF90aWNrJywgMC41KTtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1RpdGxlU2NlbmUnKTtcbiAgICB9KTtcblxuICAgIC8vIC0tLS0gMi4gUVVBUlRFUk1BU1RFUiBTVEFUVVMgQkFOTkVSIC0tLS1cbiAgICBjb25zdCBiYW5uZXJZID0gdG9wSHVkSCArICh0aW55ID8gNSA6IDgpO1xuICAgIGNvbnN0IGJhbm5lclcgPSB3IC0gcGFkWCAqIDI7XG4gICAgdGhpcy5zdGF0dXNCYW5uZXJSZWN0ID0geyB4OiBwYWRYLCB5OiBiYW5uZXJZLCB3OiBiYW5uZXJXLCBoOiBiYW5uZXJIIH07XG4gICAgdGhpcy5zdGF0dXNCYW5uZXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5odWRMYXllci5hZGQodGhpcy5zdGF0dXNCYW5uZXJCZyk7XG5cbiAgICBjb25zdCBxbU1pbmkgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHBhZFggKyAodGlueSA/IDE4IDogMjIpLCBiYW5uZXJZICsgYmFubmVySCAvIDIsICdxdWFydGVybWFzdGVyJylcbiAgICAgIC5zZXRTY2FsZSh0aW55ID8gMC4xMSA6IDAuMTQpO1xuICAgIHRoaXMuc3RhdHVzQmFubmVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChwYWRYICsgKHRpbnkgPyAzOCA6IDQ2KSwgYmFubmVyWSArIGJhbm5lckggLyAyLCB0aGlzLmJhbm5lck1lc3NhZ2UsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IHRpbnkgPyAnMTJweCcgOiBjb21wYWN0ID8gJzE0cHgnIDogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogYmFubmVyVyAtIDU2IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMuaHVkTGF5ZXIuYWRkKFtxbU1pbmksIHRoaXMuc3RhdHVzQmFubmVyVGV4dF0pO1xuICAgIHRoaXMucmVmcmVzaEJhbm5lclZpc3VhbCgpO1xuXG4gICAgLy8gLS0tLSAzLiBNQUlOIFdPUktTUEFDRSBHRU9NRVRSWSAtLS0tXG4gICAgY29uc3Qgd29ya1RvcCA9IGJhbm5lclkgKyBiYW5uZXJIICsgKHRpbnkgPyA2IDogMTApO1xuICAgIGNvbnN0IHdvcmtCb3QgPSBoIC0gKHRpbnkgPyA4IDogMTQpO1xuICAgIGNvbnN0IHdvcmtIID0gTWF0aC5tYXgoMjAwLCB3b3JrQm90IC0gd29ya1RvcCk7XG5cbiAgICAvLyBTcGxpdCB3b3Jrc3BhY2U6IExlZnQgfjY4JSA9IDMgUGxhY2UtVmFsdWUgQ29sdW1ucywgUmlnaHQgfjMwJSA9IFNwbGl0dGVyIFByZXNzICsgVG9vbHNcbiAgICBjb25zdCBnYXBNYWluID0gY29tcGFjdCA/IDEwIDogMTY7XG4gICAgY29uc3QgcmlnaHRXID0gTWF0aC5taW4oY29tcGFjdCA/IDIyMCA6IDI4NSwgTWF0aC5tYXgoMTc1LCBNYXRoLmZsb29yKCh3IC0gcGFkWCAqIDIpICogMC4yOCkpKTtcbiAgICBjb25zdCBtaW51c0d1dHRlciA9IHRpbnkgPyAyMiA6IDMwO1xuICAgIGNvbnN0IGxlZnRBcmVhWCA9IHBhZFggKyBtaW51c0d1dHRlcjtcbiAgICBjb25zdCBsZWZ0QXJlYVcgPSB3IC0gcGFkWCAqIDIgLSByaWdodFcgLSBnYXBNYWluIC0gbWludXNHdXR0ZXI7XG4gICAgY29uc3QgY29sR2FwID0gY29tcGFjdCA/IDggOiAxMjtcbiAgICBjb25zdCBjb2xXID0gTWF0aC5mbG9vcigobGVmdEFyZWFXIC0gY29sR2FwICogMikgLyAzKTtcblxuICAgIGNvbnN0IGhlYWRlckggPSB0aW55ID8gMjQgOiAzMDtcbiAgICBjb25zdCBpbm5lckggPSB3b3JrSCAtIGhlYWRlckg7XG4gICAgY29uc3QgdG9wUm93SCA9IE1hdGguZmxvb3IoaW5uZXJIICogMC40NSk7XG4gICAgY29uc3QgbWlkUm93SCA9IE1hdGguZmxvb3IoaW5uZXJIICogMC4xOCk7XG4gICAgY29uc3QgYm90Um93SCA9IGlubmVySCAtIHRvcFJvd0ggLSBtaWRSb3dIIC0gODtcblxuICAgIGNvbnN0IHRvcFJvd1kgPSB3b3JrVG9wICsgaGVhZGVySDtcbiAgICBjb25zdCBtaWRSb3dZID0gdG9wUm93WSArIHRvcFJvd0ggKyA0O1xuICAgIGNvbnN0IGJvdFJvd1kgPSBtaWRSb3dZICsgbWlkUm93SCArIDQ7XG5cbiAgICAvLyBNaW51cyBzaWduIG9uIHRoZSBsZWZ0IG9mIHRoZSBEaXNwYXRjaCBPcmRlciByb3dcbiAgICBjb25zdCBtaW51c1R4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChwYWRYICsgbWludXNHdXR0ZXIgKiAwLjQ1LCBtaWRSb3dZICsgbWlkUm93SCAvIDIsICdcdTIyMTInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiB0aW55ID8gJzI4cHgnIDogJzM4cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmQyNjknLFxuICAgICAgICBzdHJva2U6ICcjMGMxODI0JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmJvYXJkTGF5ZXIuYWRkKG1pbnVzVHh0KTtcblxuICAgIC8vIEhvcml6b250YWwgc3VidHJhY3Rpb24gYmFyIGxpbmUgYmV0d2VlbiBSb3cgMiBhbmQgUm93IDNcbiAgICBjb25zdCBzdWJCYXIgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHN1YkJhci5saW5lU3R5bGUoNCwgMHhlOGE4MzgsIDAuOTUpO1xuICAgIHN1YkJhci5saW5lQmV0d2VlbihsZWZ0QXJlYVggLSA2LCBtaWRSb3dZICsgbWlkUm93SCArIDIsIGxlZnRBcmVhWCArIGNvbFcgKiAzICsgY29sR2FwICogMiArIDYsIG1pZFJvd1kgKyBtaWRSb3dIICsgMik7XG4gICAgdGhpcy5ib2FyZExheWVyLmFkZChzdWJCYXIpO1xuXG4gICAgLy8gRHJhdyB0aGUgMyBQbGFjZS1WYWx1ZSBDb2x1bW5zXG4gICAgZm9yIChsZXQgYyA9IDA7IGMgPCAzOyBjKyspIHtcbiAgICAgIGNvbnN0IGNvbCA9IGMgYXMgMCB8IDEgfCAyO1xuICAgICAgY29uc3QgY3ggPSBsZWZ0QXJlYVggKyBjb2wgKiAoY29sVyArIGNvbEdhcCkgKyBjb2xXIC8gMjtcbiAgICAgIGNvbnN0IHJlY3Q6IENvbFJlY3QgPSB7XG4gICAgICAgIHg6IGN4LFxuICAgICAgICB5OiB3b3JrVG9wLFxuICAgICAgICB3OiBjb2xXLFxuICAgICAgICB0b3BZOiB0b3BSb3dZLFxuICAgICAgICB0b3BIOiB0b3BSb3dILFxuICAgICAgICBtaWRZOiBtaWRSb3dZLFxuICAgICAgICBtaWRIOiBtaWRSb3dILFxuICAgICAgICBib3RZOiBib3RSb3dZLFxuICAgICAgICBib3RIOiBib3RSb3dILFxuICAgICAgfTtcbiAgICAgIHRoaXMuY29sUmVjdHNbY29sXSA9IHJlY3Q7XG4gICAgICB0aGlzLmRyYXdDb2x1bW4oY29sLCByZWN0LCB0aW55LCBjb21wYWN0KTtcbiAgICB9XG5cbiAgICAvLyAtLS0tIDQuIFJJR0hUIFNUQVRJT04gUEFORUw6IFNQTElUVEVSIFBSRVNTICsgVE9PTFMgLS0tLVxuICAgIGNvbnN0IHJpZ2h0WCA9IGxlZnRBcmVhWCArIGxlZnRBcmVhVyArIGdhcE1haW47XG4gICAgdGhpcy5kcmF3UmlnaHRTdGF0aW9uKHJpZ2h0WCwgd29ya1RvcCwgcmlnaHRXLCB3b3JrSCwgdGlueSwgY29tcGFjdCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb2x1bW4oY29sOiAwIHwgMSB8IDIsIHI6IENvbFJlY3QsIHRpbnk6IGJvb2xlYW4sIGNvbXBhY3Q6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBpc0FjdGl2ZSA9IHRoaXMuYWN0aXZlQ29sID09PSBjb2wgJiYgIXRoaXMub3JkZXJUcmFuc2l0aW9uaW5nO1xuICAgIGNvbnN0IGlzTG9ja2VkID0gdGhpcy5sb2NrZWRDb2xzW2NvbF07XG4gICAgY29uc3QgbmVlZHNCb3Jyb3cgPSB0aGlzLmNvbHVtbk5lZWRzQm9ycm93KGNvbCk7XG4gICAgY29uc3QgaXNBY3Jvc3NaZXJvRG9ub3IgPSBjb2wgPT09IDAgJiYgdGhpcy5hY3RpdmVDb2wgPT09IDIgJiYgdGhpcy50b3BEaWdpdHNbMl0gPCB0aGlzLmJvdHRvbURpZ2l0c1syXSAmJiB0aGlzLnRvcERpZ2l0c1sxXSA9PT0gMDtcbiAgICBjb25zdCBsZWZ0WCA9IHIueCAtIHIudyAvIDI7XG5cbiAgICAvLyBDb2x1bW4gSGVhZGVyIFBsYXRlICsgUHJlc3N1cmUgR2F1Z2UgTGFtcFxuICAgIGNvbnN0IGhkckggPSByLnRvcFkgLSByLnkgLSAyO1xuICAgIGNvbnN0IGhkckcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGhkckdcbiAgICAgIC5maWxsU3R5bGUoaXNMb2NrZWQgPyAweDFiNGIzMiA6IGlzQWN0aXZlID8gMHgyNjU4ODcgOiAweDE3MjkzYSwgMC45NilcbiAgICAgIC5maWxsUm91bmRlZFJlY3QobGVmdFgsIHIueSwgci53LCBoZHJILCB7IHRsOiAxMCwgdHI6IDEwLCBibDogMiwgYnI6IDIgfSk7XG4gICAgaGRyR1xuICAgICAgLmxpbmVTdHlsZSgyLCBpc0xvY2tlZCA/IDB4NWNlMDhkIDogaXNBY3RpdmUgPyAweGY1YzQ1ZSA6IDB4NDU2YjhlLCAxKVxuICAgICAgLnN0cm9rZVJvdW5kZWRSZWN0KGxlZnRYLCByLnksIHIudywgaGRySCwgeyB0bDogMTAsIHRyOiAxMCwgYmw6IDIsIGJyOiAyIH0pO1xuICAgIHRoaXMuYm9hcmRMYXllci5hZGQoaGRyRyk7XG5cbiAgICBjb25zdCBoZHJMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChsZWZ0WCArIDEwLCByLnkgKyBoZHJIIC8gMiwgYCR7Q09MX05BTUVTW2NvbF19ICgke0NPTF9VTklUU1tjb2xdfSlgLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiB0aW55ID8gJzExcHgnIDogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6IGlzTG9ja2VkID8gJyM5ZWY1YmUnIDogaXNBY3RpdmUgPyAnI2ZmZTZhMycgOiAnI2JjZDZlZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMuYm9hcmRMYXllci5hZGQoaGRyTGFiZWwpO1xuXG4gICAgLy8gUHJlc3N1cmUgR2F1Z2UgTGFtcCBvbiByaWdodCBzaWRlIG9mIGNvbHVtbiBoZWFkZXJcbiAgICBjb25zdCBsYW1wQ29sb3IgPSBpc0xvY2tlZFxuICAgICAgPyAweDRhZGU4MFxuICAgICAgOiBuZWVkc0JvcnJvd1xuICAgICAgICA/IDB4ZWY0NDQ0XG4gICAgICAgIDogaXNBY3Jvc3NaZXJvRG9ub3JcbiAgICAgICAgICA/IDB4ZjU5ZTBiXG4gICAgICAgICAgOiAweDNiODJmNjtcbiAgICBjb25zdCBsYW1wID0gdGhpcy5hZGQuY2lyY2xlKGxlZnRYICsgci53IC0gMTQsIHIueSArIGhkckggLyAyLCB0aW55ID8gNSA6IDYuNSwgbGFtcENvbG9yLCAxKTtcbiAgICBsYW1wLnNldFN0cm9rZVN0eWxlKDEuNSwgMHhmZmZmZmYsIDAuODUpO1xuICAgIHRoaXMuYm9hcmRMYXllci5hZGQobGFtcCk7XG4gICAgdGhpcy5wcmVzc3VyZUxhbXBzW2NvbF0gPSBsYW1wO1xuXG4gICAgLy8gLS0tLSBST1cgMTogU1VQUExZIElOVkVOVE9SWSBCQVkgLS0tLVxuICAgIGNvbnN0IHRvcEcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IHRvcEJvcmRlciA9IG5lZWRzQm9ycm93XG4gICAgICA/IDB4ZWY0NDQ0XG4gICAgICA6IGlzQWNyb3NzWmVyb0Rvbm9yXG4gICAgICAgID8gMHhmNWM0NWVcbiAgICAgICAgOiBpc0FjdGl2ZVxuICAgICAgICAgID8gMHg3ZWMwZjVcbiAgICAgICAgICA6IDB4M2Q2MDgyO1xuICAgIHRvcEcuZmlsbFN0eWxlKDB4MWMyZjQyLCAwLjg4KS5maWxsUm91bmRlZFJlY3QobGVmdFgsIHIudG9wWSwgci53LCByLnRvcEgsIDgpO1xuICAgIHRvcEcubGluZVN0eWxlKGlzQWN0aXZlIHx8IG5lZWRzQm9ycm93IHx8IGlzQWNyb3NzWmVyb0Rvbm9yID8gMyA6IDIsIHRvcEJvcmRlciwgMSkuc3Ryb2tlUm91bmRlZFJlY3QobGVmdFgsIHIudG9wWSwgci53LCByLnRvcEgsIDgpO1xuICAgIHRoaXMuYm9hcmRMYXllci5hZGQodG9wRyk7XG5cbiAgICAvLyBIaWdoLWNvbnRyYXN0IHRvcCBkaWdpdCBjb3VudGVyICh0b3AtcmlnaHQgb2YgYmF5KSArIGNyb3NzZWQtb3V0IG9yaWdpbmFsIGlmIHJlZ3JvdXBlZFxuICAgIGNvbnN0IGRpZ2l0QmFkZ2VXID0gdGlueSA/IDQ2IDogNTg7XG4gICAgY29uc3QgZGlnaXRCYWRnZUggPSB0aW55ID8gMzIgOiA0MDtcbiAgICBjb25zdCBiYWRnZVggPSBsZWZ0WCArIHIudyAtIGRpZ2l0QmFkZ2VXIC0gNjtcbiAgICBjb25zdCBiYWRnZVkgPSByLnRvcFkgKyA2O1xuXG4gICAgY29uc3QgYmFkZ2VHID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiYWRnZUcuZmlsbFN0eWxlKDB4MGQxOTI2LCAwLjk2KS5maWxsUm91bmRlZFJlY3QoYmFkZ2VYLCBiYWRnZVksIGRpZ2l0QmFkZ2VXLCBkaWdpdEJhZGdlSCwgNyk7XG4gICAgYmFkZ2VHXG4gICAgICAubGluZVN0eWxlKDIsIG5lZWRzQm9ycm93ID8gMHhlZjQ0NDQgOiAweGU4YTgzOCwgMSlcbiAgICAgIC5zdHJva2VSb3VuZGVkUmVjdChiYWRnZVgsIGJhZGdlWSwgZGlnaXRCYWRnZVcsIGRpZ2l0QmFkZ2VILCA3KTtcbiAgICB0aGlzLmJvYXJkTGF5ZXIuYWRkKGJhZGdlRyk7XG5cbiAgICBjb25zdCB0b3BEaWdpdFR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChiYWRnZVggKyBkaWdpdEJhZGdlVyAvIDIsIGJhZGdlWSArIGRpZ2l0QmFkZ2VIIC8gMiwgYCR7dGhpcy50b3BEaWdpdHNbY29sXX1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiB0aW55ID8gJzIwcHgnIDogJzI2cHgnLFxuICAgICAgICBjb2xvcjogbmVlZHNCb3Jyb3cgPyAnI2ZmODU4NScgOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuYm9hcmRMYXllci5hZGQodG9wRGlnaXRUeHQpO1xuXG4gICAgLy8gU2hvdyBjcm9zc2VkLW91dCBvcmlnaW5hbCBkaWdpdCBkaXJlY3RseSBiZWxvdyB0aGUgZGlnaXQgYmFkZ2Ugc28gaXQgbmV2ZXIgb3ZlcmxhcHMgY3JhdGVzXG4gICAgaWYgKHRoaXMudG9wRGlnaXRzW2NvbF0gIT09IHRoaXMub3JpZ1RvcERpZ2l0c1tjb2xdKSB7XG4gICAgICBjb25zdCBvcmlnWCA9IGJhZGdlWCArIGRpZ2l0QmFkZ2VXIC8gMjtcbiAgICAgIGNvbnN0IG9yaWdZID0gYmFkZ2VZICsgZGlnaXRCYWRnZUggKyAodGlueSA/IDEyIDogMTUpO1xuICAgICAgY29uc3Qgb3JpZ1R4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KG9yaWdYLCBvcmlnWSwgYCR7dGhpcy5vcmlnVG9wRGlnaXRzW2NvbF19YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6IHRpbnkgPyAnMTRweCcgOiAnMTZweCcsXG4gICAgICAgICAgY29sb3I6ICcjOTRhM2I4JyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgY29uc3Qgc2xhc2ggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgc2xhc2gubGluZVN0eWxlKDIuNSwgMHhlZjQ0NDQsIDAuOTUpLmxpbmVCZXR3ZWVuKG9yaWdYIC0gMTAsIG9yaWdZICsgOCwgb3JpZ1ggKyAxMCwgb3JpZ1kgLSA4KTtcbiAgICAgIHRoaXMuYm9hcmRMYXllci5hZGQoW29yaWdUeHQsIHNsYXNoXSk7XG4gICAgfVxuXG4gICAgLy8gVmlzdWFsIGNyYXRlL2Jsb2NrIGdyaWQgaW5zaWRlIHRoZSBTdXBwbHkgQmF5XG4gICAgY29uc3QgY291bnQgPSB0aGlzLnRvcERpZ2l0c1tjb2xdO1xuICAgIGNvbnN0IGhhc1VucGFja0J0biA9IChjb2wgPT09IDAgfHwgY29sID09PSAxKSAmJiAhaXNMb2NrZWQgJiYgY291bnQgPiAwO1xuICAgIGNvbnN0IHVucGFja0J0bkggPSBoYXNVbnBhY2tCdG4gPyAodGlueSA/IDI2IDogMzApIDogMDtcbiAgICBjb25zdCBibG9ja0FyZWFYID0gbGVmdFggKyA4O1xuICAgIGNvbnN0IGJsb2NrQXJlYVkgPSByLnRvcFkgKyAodGlueSA/IDggOiAxMCk7XG4gICAgY29uc3QgYmxvY2tBcmVhVyA9IHIudyAtIGRpZ2l0QmFkZ2VXIC0gMjI7XG4gICAgY29uc3QgYmxvY2tBcmVhSCA9IHIudG9wSCAtIHVucGFja0J0bkggLSAodGlueSA/IDE0IDogMTgpO1xuXG4gICAgdGhpcy5kcmF3QmxvY2tWaXN1YWxzKGNvbCwgY291bnQsIGJsb2NrQXJlYVgsIGJsb2NrQXJlYVksIGJsb2NrQXJlYVcsIGJsb2NrQXJlYUgsIHRpbnkpO1xuXG4gICAgLy8gSW50ZXJhY3RpdmUgZHJhZyB6b25lIGZvciBIdW5kcmVkcyAoMCkgYW5kIFRlbnMgKDEpXG4gICAgaWYgKGNvbCA9PT0gMCB8fCBjb2wgPT09IDEpIHtcbiAgICAgIGNvbnN0IGRyYWdab25lID0gdGhpcy5hZGRcbiAgICAgICAgLnpvbmUobGVmdFggKyByLncgLyAyLCByLnRvcFkgKyAoci50b3BIIC0gdW5wYWNrQnRuSCkgLyAyLCByLncgLSA4LCByLnRvcEggLSB1bnBhY2tCdG5IKVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiBjb3VudCA+IDAgJiYgIWlzTG9ja2VkIH0pO1xuICAgICAgZHJhZ1pvbmUub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIHRoaXMuc3RhcnREcmFnKGNvbCwgcG9pbnRlcik7XG4gICAgICB9KTtcbiAgICAgIHRoaXMuYm9hcmRMYXllci5hZGQoZHJhZ1pvbmUpO1xuXG4gICAgICAvLyBGb3JnaXZpbmcgb25lLXRhcCBVTlBBQ0sgYnV0dG9uIHJpZ2h0IGF0IHRoZSBib3R0b20gb2YgdGhlIGJheVxuICAgICAgaWYgKGhhc1VucGFja0J0bikge1xuICAgICAgICBjb25zdCBzaG91bGRIaWdobGlnaHQgPVxuICAgICAgICAgIChjb2wgPT09IDEgJiYgdGhpcy5hY3RpdmVDb2wgPT09IDIgJiYgdGhpcy50b3BEaWdpdHNbMl0gPCB0aGlzLmJvdHRvbURpZ2l0c1syXSkgfHxcbiAgICAgICAgICAoY29sID09PSAwICYmIChpc0Fjcm9zc1plcm9Eb25vciB8fCAodGhpcy5hY3RpdmVDb2wgPT09IDEgJiYgdGhpcy50b3BEaWdpdHNbMV0gPCB0aGlzLmJvdHRvbURpZ2l0c1sxXSkpKTtcbiAgICAgICAgY29uc3QgYnRuVyA9IE1hdGgubWluKHIudyAtIDE2LCAxNTIpO1xuICAgICAgICBjb25zdCBidG5YID0gci54O1xuICAgICAgICBjb25zdCBidG5ZID0gci50b3BZICsgci50b3BIIC0gdW5wYWNrQnRuSCAvIDIgLSA0O1xuXG4gICAgICAgIGNvbnN0IHVCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoYnRuWCwgYnRuWSk7XG4gICAgICAgIGNvbnN0IHVHID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgICAgdUdcbiAgICAgICAgICAuZmlsbFN0eWxlKHNob3VsZEhpZ2hsaWdodCA/IDB4ZDk3NzA2IDogMHgyNjQ3NjksIDEpXG4gICAgICAgICAgLmZpbGxSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC11bnBhY2tCdG5IIC8gMiwgYnRuVywgdW5wYWNrQnRuSCwgNik7XG4gICAgICAgIHVHXG4gICAgICAgICAgLmxpbmVTdHlsZSgyLCBzaG91bGRIaWdobGlnaHQgPyAweGZlZjA4YSA6IDB4NmJhNGQ5LCAxKVxuICAgICAgICAgIC5zdHJva2VSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC11bnBhY2tCdG5IIC8gMiwgYnRuVywgdW5wYWNrQnRuSCwgNik7XG4gICAgICAgIGNvbnN0IHVMYmwgPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KDAsIDAsICdVTlBBQ0sgXHUyMTkyICsxMCcsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogdGlueSA/ICcxMXB4JyA6ICcxMnB4JyxcbiAgICAgICAgICAgIGNvbG9yOiBzaG91bGRIaWdobGlnaHQgPyAnIzFiMTEwNScgOiAnI2UyZjBmZicsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICAgIGNvbnN0IHVIaXQgPSB0aGlzLmFkZC56b25lKDAsIDAsIGJ0blcsIE1hdGgubWF4KDM2LCB1bnBhY2tCdG5IKSkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgICB1SGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIHRoaXMucGVyZm9ybVVucGFjayhjb2wpO1xuICAgICAgICB9KTtcbiAgICAgICAgdUJ0bi5hZGQoW3VHLCB1TGJsLCB1SGl0XSk7XG4gICAgICAgIHRoaXMuYm9hcmRMYXllci5hZGQodUJ0bik7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmIChjb2wgPT09IDIpIHtcbiAgICAgIC8vIENsaWNraW5nL3RhcHBpbmcgT25lcyBiYXkgc3RlYWRpZXMgYSBTdG9ybSBHdXN0IVxuICAgICAgY29uc3Qgc3RlYWR5Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAgIC56b25lKHIueCwgci50b3BZICsgci50b3BIIC8gMiwgci53LCByLnRvcEgpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRoaXMuZ3VzdEFjdGl2ZSB9KTtcbiAgICAgIHN0ZWFkeVpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBpZiAodGhpcy5ndXN0QWN0aXZlKSB7XG4gICAgICAgICAgdGhpcy5zdGVhZHlTdG9ybUd1c3QoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLmJvYXJkTGF5ZXIuYWRkKHN0ZWFkeVpvbmUpO1xuICAgIH1cblxuICAgIC8vIC0tLS0gUk9XIDI6IERJU1BBVENIIE9SREVSIChTdWJ0cmFoZW5kKSAtLS0tXG4gICAgY29uc3QgbWlkRyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgbWlkRy5maWxsU3R5bGUoMHgxNDIyMzAsIDAuOTQpLmZpbGxSb3VuZGVkUmVjdChsZWZ0WCwgci5taWRZLCByLncsIHIubWlkSCwgOCk7XG4gICAgbWlkRy5saW5lU3R5bGUoMiwgMHg0NTZhOGQsIDEpLnN0cm9rZVJvdW5kZWRSZWN0KGxlZnRYLCByLm1pZFksIHIudywgci5taWRILCA4KTtcbiAgICB0aGlzLmJvYXJkTGF5ZXIuYWRkKG1pZEcpO1xuXG4gICAgY29uc3QgZGlzcGF0Y2hUYWcgPSB0aGlzLmFkZFxuICAgICAgLnRleHQobGVmdFggKyAxMCwgci5taWRZICsgci5taWRIIC8gMiwgJ0RJU1BBVENIJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogdGlueSA/ICcxMHB4JyA6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6ICcjN2RhNWM5JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICBjb25zdCBib3REaWdpdFR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChsZWZ0WCArIHIudyAtICh0aW55ID8gMjggOiAzNSksIHIubWlkWSArIHIubWlkSCAvIDIsIGAke3RoaXMuYm90dG9tRGlnaXRzW2NvbF19YCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogdGlueSA/ICcyMnB4JyA6ICcyOHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZkMjY5JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5ib2FyZExheWVyLmFkZChbZGlzcGF0Y2hUYWcsIGJvdERpZ2l0VHh0XSk7XG5cbiAgICAvLyAtLS0tIFJPVyAzOiBDQVJHTyBTQ0FMRSAoRGlmZmVyZW5jZSBTbG90KSAtLS0tXG4gICAgY29uc3QgYm90RyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYm90R1xuICAgICAgLmZpbGxTdHlsZShpc0xvY2tlZCA/IDB4MTczYTI5IDogaXNBY3RpdmUgPyAweDFlM2M1OSA6IDB4MTUyNTM0LCAwLjk0KVxuICAgICAgLmZpbGxSb3VuZGVkUmVjdChsZWZ0WCwgci5ib3RZLCByLncsIHIuYm90SCwgOCk7XG4gICAgYm90R1xuICAgICAgLmxpbmVTdHlsZShpc0FjdGl2ZSA/IDMgOiAyLCBpc0xvY2tlZCA/IDB4NWNlMDhkIDogaXNBY3RpdmUgPyAweGY1YzQ1ZSA6IDB4M2I1YzdhLCAxKVxuICAgICAgLnN0cm9rZVJvdW5kZWRSZWN0KGxlZnRYLCByLmJvdFksIHIudywgci5ib3RILCA4KTtcbiAgICB0aGlzLmJvYXJkTGF5ZXIuYWRkKGJvdEcpO1xuXG4gICAgLy8gU3VidGxlIGNhcmdvX3NjYWxlIHNwcml0ZSBwbGF0ZSBiZWhpbmQgdGhlIHNjYWxlIHNsb3RcbiAgICBjb25zdCBzY2FsZVBsYXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShyLngsIHIuYm90WSArIHIuYm90SCAqIDAuNSwgJ2NhcmdvX3NjYWxlJylcbiAgICAgIC5zZXRBbHBoYShpc0xvY2tlZCA/IDAuMzIgOiAwLjI0KTtcbiAgICBjb25zdCBzcFNjYWxlID0gTWF0aC5taW4oKHIudyAtIDE2KSAvIHNjYWxlUGxhdGUud2lkdGgsIChyLmJvdEggLSAxMCkgLyBzY2FsZVBsYXRlLmhlaWdodCkgKiAxLjQ1O1xuICAgIHNjYWxlUGxhdGUuc2V0U2NhbGUoc3BTY2FsZSk7XG4gICAgdGhpcy5ib2FyZExheWVyLmFkZChzY2FsZVBsYXRlKTtcblxuICAgIGlmIChpc0xvY2tlZCkge1xuICAgICAgY29uc3QgdmFsVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoci54LCByLmJvdFkgKyByLmJvdEggKiAwLjQyLCBgJHt0aGlzLmFuc3dlckRpZ2l0c1tjb2xdfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiB0aW55ID8gJzI4cHgnIDogJzM4cHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzdlZjVhNScsXG4gICAgICAgICAgc3Ryb2tlOiAnIzBhMWYxNCcsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICBjb25zdCBva0xibCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHIueCwgci5ib3RZICsgci5ib3RIICogMC44LCAnXHUyNzEzIFdFSUdIRUQnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogdGlueSA/ICcxMXB4JyA6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogJyM5ZWY1YmUnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICB0aGlzLmJvYXJkTGF5ZXIuYWRkKFt2YWxUeHQsIG9rTGJsXSk7XG4gICAgfSBlbHNlIGlmIChpc0FjdGl2ZSkge1xuICAgICAgLy8gQWN0aXZlIGludGVyYWN0aXZlIENhcmdvIFNjYWxlIGNvbnRyb2xzOiBbIC0gXSAgWyBESUdJVCBdICBbICsgXSAgYW5kIFsgTE9DSyAvIFdFSUdIIF1cbiAgICAgIGNvbnN0IHN0ZXBwZXJZID0gci5ib3RZICsgci5ib3RIICogMC4zNDtcbiAgICAgIGNvbnN0IHN0ZXBCdG5TaXplID0gdGlueSA/IDM2IDogNDQ7XG4gICAgICBjb25zdCBzdGVwT2Zmc2V0ID0gTWF0aC5taW4oci53ICogMC4zMywgNTYpO1xuXG4gICAgICB0aGlzLmFkZFNjYWxlU3RlcEJ1dHRvbihyLnggLSBzdGVwT2Zmc2V0LCBzdGVwcGVyWSwgc3RlcEJ0blNpemUsICdcdTIyMTInLCAoKSA9PiB0aGlzLmFkanVzdEFjdGl2ZURpZ2l0KC0xKSk7XG4gICAgICB0aGlzLmFkZFNjYWxlU3RlcEJ1dHRvbihyLnggKyBzdGVwT2Zmc2V0LCBzdGVwcGVyWSwgc3RlcEJ0blNpemUsICcrJywgKCkgPT4gdGhpcy5hZGp1c3RBY3RpdmVEaWdpdCgxKSk7XG5cbiAgICAgIC8vIENlbnRlciBkaWdpdCBkaXNwbGF5ICh0YXBwaW5nIGluY3JlbWVudHMgdG9vISlcbiAgICAgIGNvbnN0IGRpZ2l0Qm94VyA9IHRpbnkgPyA0MiA6IDUyO1xuICAgICAgY29uc3QgZGlnaXRCb3hIID0gdGlueSA/IDM4IDogNDY7XG4gICAgICBjb25zdCBkQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgZEJnLmZpbGxTdHlsZSgweDBiMTYyMiwgMC45OCkuZmlsbFJvdW5kZWRSZWN0KHIueCAtIGRpZ2l0Qm94VyAvIDIsIHN0ZXBwZXJZIC0gZGlnaXRCb3hIIC8gMiwgZGlnaXRCb3hXLCBkaWdpdEJveEgsIDgpO1xuICAgICAgZEJnLmxpbmVTdHlsZSgyLjUsIDB4ZjVjNDVlLCAxKS5zdHJva2VSb3VuZGVkUmVjdChyLnggLSBkaWdpdEJveFcgLyAyLCBzdGVwcGVyWSAtIGRpZ2l0Qm94SCAvIDIsIGRpZ2l0Qm94VywgZGlnaXRCb3hILCA4KTtcbiAgICAgIGNvbnN0IGRUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChyLngsIHN0ZXBwZXJZLCBgJHt0aGlzLmFuc3dlckRpZ2l0c1tjb2xdfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiB0aW55ID8gJzI0cHgnIDogJzMwcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNvbnN0IGRIaXQgPSB0aGlzLmFkZC56b25lKHIueCwgc3RlcHBlclksIGRpZ2l0Qm94VywgZGlnaXRCb3hIKS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICBkSGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hZGp1c3RBY3RpdmVEaWdpdCgxKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy5ib2FyZExheWVyLmFkZChbZEJnLCBkVHh0LCBkSGl0XSk7XG5cbiAgICAgIC8vIExPQ0sgLyBXRUlHSCBidXR0b25cbiAgICAgIGNvbnN0IGxvY2tXID0gTWF0aC5taW4oci53IC0gMTgsIDE1MCk7XG4gICAgICBjb25zdCBsb2NrSCA9IHRpbnkgPyAzMCA6IDM4O1xuICAgICAgY29uc3QgbG9ja1kgPSByLmJvdFkgKyByLmJvdEggLSBsb2NrSCAvIDIgLSAodGlueSA/IDUgOiA4KTtcbiAgICAgIGNvbnN0IGlzTGFzdENvbCA9IGNvbCA9PT0gMCB8fCAoY29sID09PSAxICYmIHRoaXMudG9wRGlnaXRzWzBdID09PSAwICYmIHRoaXMuYm90dG9tRGlnaXRzWzBdID09PSAwKTtcbiAgICAgIGNvbnN0IGxvY2tMYWJlbCA9IGlzTGFzdENvbCA/ICdXRUlHSCAmIFNFTkQhJyA6ICdMT0NLIENPTFVNTic7XG5cbiAgICAgIGNvbnN0IGxCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoci54LCBsb2NrWSk7XG4gICAgICBjb25zdCBsRyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBsR1xuICAgICAgICAuZmlsbFN0eWxlKG5lZWRzQm9ycm93ID8gMHg1YzM0MjIgOiAweDIyYTg1OCwgMSlcbiAgICAgICAgLmZpbGxSb3VuZGVkUmVjdCgtbG9ja1cgLyAyLCAtbG9ja0ggLyAyLCBsb2NrVywgbG9ja0gsIDgpO1xuICAgICAgbEdcbiAgICAgICAgLmxpbmVTdHlsZSgyLCBuZWVkc0JvcnJvdyA/IDB4ZjU5ZTNkIDogMHg5ZWY1YmUsIDEpXG4gICAgICAgIC5zdHJva2VSb3VuZGVkUmVjdCgtbG9ja1cgLyAyLCAtbG9ja0ggLyAyLCBsb2NrVywgbG9ja0gsIDgpO1xuICAgICAgY29uc3QgbFR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGxvY2tMYWJlbCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IHRpbnkgPyAnMTJweCcgOiAnMTRweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgY29uc3QgbEhpdCA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgbG9ja1csIE1hdGgubWF4KDQwLCBsb2NrSCkpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGxIaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnRyeUxvY2tBY3RpdmVDb2x1bW4oKTtcbiAgICAgIH0pO1xuICAgICAgbEJ0bi5hZGQoW2xHLCBsVHh0LCBsSGl0XSk7XG4gICAgICB0aGlzLmJvYXJkTGF5ZXIuYWRkKGxCdG4pO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBXYWl0aW5nIGNvbHVtbiAodG8gdGhlIGxlZnQgb2YgYWN0aXZlIGNvbHVtbiBcdTIwMTQgc3VidHJhY3Rpb24gcHJvZ3Jlc3NlcyByaWdodCB0byBsZWZ0ISlcbiAgICAgIGNvbnN0IHdhaXRUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChyLngsIHIuYm90WSArIHIuYm90SCAvIDIsICdcdTIxOTAgTkVYVCcsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiB0aW55ID8gJzEycHgnIDogJzE0cHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzYzODdhYicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHRoaXMuYm9hcmRMYXllci5hZGQod2FpdFR4dCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QmxvY2tWaXN1YWxzKFxuICAgIGNvbDogMCB8IDEgfCAyLFxuICAgIGNvdW50OiBudW1iZXIsXG4gICAgYXJlYVg6IG51bWJlcixcbiAgICBhcmVhWTogbnVtYmVyLFxuICAgIGFyZWFXOiBudW1iZXIsXG4gICAgYXJlYUg6IG51bWJlcixcbiAgICB0aW55OiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIGlmIChjb3VudCA8PSAwKSB7XG4gICAgICBjb25zdCBlbXB0eVR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGFyZWFYICsgYXJlYVcgLyAyLCBhcmVhWSArIGFyZWFIIC8gMiwgJ0VNUFRZICgwKScsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiB0aW55ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzZiOGNhZCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHRoaXMuYm9hcmRMYXllci5hZGQoZW1wdHlUeHQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGtleSA9IEJMT0NLX0tFWVNbY29sXTtcbiAgICBjb25zdCBtYXhDb2xzID0gY29sID09PSAwID8gMyA6IGNvbCA9PT0gMSA/IDUgOiA1O1xuICAgIGNvbnN0IHJvd3MgPSBNYXRoLmNlaWwoY291bnQgLyBtYXhDb2xzKTtcbiAgICBjb25zdCBjb2xzID0gTWF0aC5taW4oY291bnQsIG1heENvbHMpO1xuXG4gICAgY29uc3QgY2VsbFcgPSBhcmVhVyAvIE1hdGgubWF4KDEsIGNvbHMpO1xuICAgIGNvbnN0IGNlbGxIID0gYXJlYUggLyBNYXRoLm1heCgxLCByb3dzKTtcbiAgICBjb25zdCBzcmNXID0gY29sID09PSAxID8gMTI4IDogMjU2O1xuICAgIGNvbnN0IHNyY0ggPSAyNTY7XG4gICAgY29uc3QgdGFyZ2V0U2NhbGUgPSBNYXRoLm1pbigoY2VsbFcgKiAwLjg2KSAvIHNyY1csIChjZWxsSCAqIDAuODYpIC8gc3JjSCwgY29sID09PSAwID8gMC4yNCA6IGNvbCA9PT0gMSA/IDAuMjUgOiAwLjE2KTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgZ2MgPSBpICUgbWF4Q29scztcbiAgICAgIGNvbnN0IGdyID0gTWF0aC5mbG9vcihpIC8gbWF4Q29scyk7XG4gICAgICBjb25zdCBieCA9IGFyZWFYICsgKGdjICsgMC41KSAqIChhcmVhVyAvIE1hdGgubWluKG1heENvbHMsIGNvdW50IC0gZ3IgKiBtYXhDb2xzID4gMCA/IE1hdGgubWluKG1heENvbHMsIGNvdW50KSA6IG1heENvbHMpKTtcbiAgICAgIGNvbnN0IGJ5ID0gYXJlYVkgKyAoZ3IgKyAwLjUpICogY2VsbEg7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuYWRkLmltYWdlKGJ4LCBieSwga2V5KS5zZXRTY2FsZSh0YXJnZXRTY2FsZSk7XG4gICAgICB0aGlzLmJvYXJkTGF5ZXIuYWRkKHNwKTtcbiAgICAgIGlmIChjb2wgPT09IDIpIHtcbiAgICAgICAgdGhpcy5vbmVzQ3JhdGVTcHJpdGVzLnB1c2goeyBzcCwgYngsIGJ5IH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1JpZ2h0U3RhdGlvbihcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgdGlueTogYm9vbGVhbixcbiAgICBjb21wYWN0OiBib29sZWFuXG4gICk6IHZvaWQge1xuICAgIC8vIE91dGVyIHN0YXRpb24gcGFuZWxcbiAgICBjb25zdCBwYW5lbEcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHBhbmVsRy5maWxsU3R5bGUoMHgxNjI3MzgsIDAuOTIpLmZpbGxSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCAxMik7XG4gICAgcGFuZWxHLmxpbmVTdHlsZSgyLjUsIDB4NGY4M2IzLCAxKS5zdHJva2VSb3VuZGVkUmVjdCh4LCB5LCB3LCBoLCAxMik7XG4gICAgdGhpcy5ib2FyZExheWVyLmFkZChwYW5lbEcpO1xuXG4gICAgY29uc3QgY3ggPSB4ICsgdyAvIDI7XG4gICAgY29uc3QgcHJlc3NIID0gTWF0aC5mbG9vcihoICogMC41Mik7XG5cbiAgICAvLyBTcGxpdHRlciBQcmVzcyB0aXRsZVxuICAgIGNvbnN0IHByZXNzVGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoY3gsIHkgKyAodGlueSA/IDE0IDogMTgpLCAnU1BMSVRURVIgUFJFU1MnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiB0aW55ID8gJzEzcHgnIDogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmUwOGEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmJvYXJkTGF5ZXIuYWRkKHByZXNzVGl0bGUpO1xuXG4gICAgLy8gRHJvcCB0YXJnZXQgYXJlYSBmb3IgU3BsaXR0ZXIgUHJlc3NcbiAgICBjb25zdCBzcEJveFggPSB4ICsgMTA7XG4gICAgY29uc3Qgc3BCb3hZID0geSArICh0aW55ID8gMjYgOiAzMik7XG4gICAgY29uc3Qgc3BCb3hXID0gdyAtIDIwO1xuICAgIGNvbnN0IHNwQm94SCA9IHByZXNzSCAtICh0aW55ID8gMzYgOiA0NCk7XG4gICAgdGhpcy5zcGxpdHRlckJvdW5kcyA9IG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoc3BCb3hYLCBzcEJveFksIHNwQm94Vywgc3BCb3hIKTtcblxuICAgIGNvbnN0IHNwQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHNwQmcuZmlsbFN0eWxlKDB4MGYxYzI5LCAwLjkpLmZpbGxSb3VuZGVkUmVjdChzcEJveFgsIHNwQm94WSwgc3BCb3hXLCBzcEJveEgsIDEwKTtcbiAgICBzcEJnLmxpbmVTdHlsZSgyLCAweGU4YTgzOCwgMC44NSkuc3Ryb2tlUm91bmRlZFJlY3Qoc3BCb3hYLCBzcEJveFksIHNwQm94Vywgc3BCb3hILCAxMCk7XG4gICAgdGhpcy5ib2FyZExheWVyLmFkZChzcEJnKTtcblxuICAgIHRoaXMuc3BsaXR0ZXJHbG93ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmJvYXJkTGF5ZXIuYWRkKHRoaXMuc3BsaXR0ZXJHbG93KTtcblxuICAgIGNvbnN0IHNwSW1nID0gdGhpcy5hZGQuaW1hZ2UoY3gsIHNwQm94WSArIHNwQm94SCAqIDAuNDUsICdzcGxpdHRlcl9wcmVzcycpO1xuICAgIGNvbnN0IHNwU2NhbGUgPSBNYXRoLm1pbigoc3BCb3hXIC0gMTQpIC8gMzQwLCAoc3BCb3hIICogMC43MikgLyAyNDUpO1xuICAgIHNwSW1nLnNldFNjYWxlKHNwU2NhbGUpO1xuICAgIHRoaXMuc3BsaXR0ZXJTcHJpdGUgPSBzcEltZztcbiAgICB0aGlzLmJvYXJkTGF5ZXIuYWRkKHNwSW1nKTtcblxuICAgIGNvbnN0IHNwSGludCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgc3BCb3hZICsgc3BCb3hIIC0gKHRpbnkgPyAxMSA6IDE0KSwgJ0Ryb3AgMTAwIG9yIDEwIFx1MjE5MiBVbnBhY2sgXHUwMEQ3MTAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiB0aW55ID8gJzEwcHgnIDogJzEycHgnLFxuICAgICAgICBjb2xvcjogJyNiOGQ3ZjUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmJvYXJkTGF5ZXIuYWRkKHNwSGludCk7XG5cbiAgICAvLyBUYXBwaW5nIFNwbGl0dGVyIFByZXNzIGRpcmVjdGx5IGFsc28gc21hcnQtdW5wYWNrcyFcbiAgICBjb25zdCBzcEhpdCA9IHRoaXMuYWRkXG4gICAgICAuem9uZShjeCwgc3BCb3hZICsgc3BCb3hIIC8gMiwgc3BCb3hXLCBzcEJveEgpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHNwSGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnRyaWdnZXJTbWFydFVucGFjaygpO1xuICAgIH0pO1xuICAgIHRoaXMuYm9hcmRMYXllci5hZGQoc3BIaXQpO1xuXG4gICAgLy8gLS0tLSBXT1JLU0hPUCBUT09MUyBET0NLIChCb3R0b20gaGFsZiBvZiByaWdodCBwYW5lbCkgLS0tLVxuICAgIGNvbnN0IHRvb2xzVG9wID0geSArIHByZXNzSCArICh0aW55ID8gNCA6IDgpO1xuICAgIGNvbnN0IHRvb2xzSCA9IGggLSBwcmVzc0ggLSAodGlueSA/IDEyIDogMTYpO1xuXG4gICAgY29uc3QgdG9vbEhkciA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgdG9vbHNUb3AgKyAodGlueSA/IDggOiAxMCksICdXT1JLU0hPUCBUT09MUycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IHRpbnkgPyAnMTFweCcgOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzhkYjdkZScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuYm9hcmRMYXllci5hZGQodG9vbEhkcik7XG5cbiAgICBjb25zdCBidG5XID0gdyAtIDIwO1xuICAgIGNvbnN0IGJ0bkdhcCA9IHRpbnkgPyA2IDogODtcbiAgICBjb25zdCBidG5IID0gTWF0aC5tYXgoMzYsIE1hdGguZmxvb3IoKHRvb2xzSCAtICh0aW55ID8gMjQgOiAzMCkgLSBidG5HYXApIC8gMikpO1xuICAgIGNvbnN0IGJ0bjFZID0gdG9vbHNUb3AgKyAodGlueSA/IDIyIDogMjYpICsgYnRuSCAvIDI7XG4gICAgY29uc3QgYnRuMlkgPSBidG4xWSArIGJ0bkggKyBidG5HYXA7XG5cbiAgICB0aGlzLmFkZFRvb2xCdXR0b24oXG4gICAgICBjeCxcbiAgICAgIGJ0bjFZLFxuICAgICAgYnRuVyxcbiAgICAgIGJ0bkgsXG4gICAgICBgUk9MTEVSIENIVVRFICBcdTAwRDcke3RoaXMuY2h1dGVDaGFyZ2VzfWAsXG4gICAgICAnQXV0by11bnBhY2sgbmVlZGVkIHBhY2snLFxuICAgICAgdGhpcy5jaHV0ZUNoYXJnZXMgPiAwLFxuICAgICAgMHgxZjVhODUsXG4gICAgICB0aW55LFxuICAgICAgY29tcGFjdCxcbiAgICAgICgpID0+IHRoaXMudHJpZ2dlclJvbGxlckNodXRlKClcbiAgICApO1xuXG4gICAgdGhpcy5hZGRUb29sQnV0dG9uKFxuICAgICAgY3gsXG4gICAgICBidG4yWSxcbiAgICAgIGJ0blcsXG4gICAgICBidG5ILFxuICAgICAgYENSQU5FIE1BR05FVCAgXHUwMEQ3JHt0aGlzLm1hZ25ldENoYXJnZXN9YCxcbiAgICAgICdTbmFwIGV4YWN0IGNvbHVtbiBjcmF0ZXMnLFxuICAgICAgdGhpcy5tYWduZXRDaGFyZ2VzID4gMCxcbiAgICAgIDB4MmM2NjQ4LFxuICAgICAgdGlueSxcbiAgICAgIGNvbXBhY3QsXG4gICAgICAoKSA9PiB0aGlzLnRyaWdnZXJDcmFuZU1hZ25ldCgpXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgYWRkVG9vbEJ1dHRvbihcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgdGl0bGU6IHN0cmluZyxcbiAgICBzdWI6IHN0cmluZyxcbiAgICBlbmFibGVkOiBib29sZWFuLFxuICAgIGZpbGxDb2xvcjogbnVtYmVyLFxuICAgIHRpbnk6IGJvb2xlYW4sXG4gICAgX2NvbXBhY3Q6IGJvb2xlYW4sXG4gICAgb25DbGljazogKCkgPT4gdm9pZFxuICApOiB2b2lkIHtcbiAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIHkpO1xuICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGcuZmlsbFN0eWxlKGVuYWJsZWQgPyBmaWxsQ29sb3IgOiAweDFjMjkzNiwgMSkuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCA4KTtcbiAgICBnLmxpbmVTdHlsZSgyLCBlbmFibGVkID8gMHg4OWM0ZjQgOiAweDNiNGQ1ZSwgMSkuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDgpO1xuXG4gICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCB0aW55ID8gLTYgOiAtOCwgdGl0bGUsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IHRpbnkgPyAnMTFweCcgOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiBlbmFibGVkID8gJyNmZmZmZmYnIDogJyM2YzgyOTknLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHMgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgdGlueSA/IDcgOiA5LCBzdWIsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IHRpbnkgPyAnOXB4JyA6ICcxMXB4JyxcbiAgICAgICAgY29sb3I6IGVuYWJsZWQgPyAnI2M5ZTRmZicgOiAnIzUzNjc3YScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgaGl0ID0gdGhpcy5hZGQuem9uZSgwLCAwLCB3LCBNYXRoLm1heCg0NCwgaCkpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogZW5hYmxlZCB9KTtcbiAgICBoaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIG9uQ2xpY2soKTtcbiAgICB9KTtcblxuICAgIGMuYWRkKFtnLCB0LCBzLCBoaXRdKTtcbiAgICB0aGlzLmJvYXJkTGF5ZXIuYWRkKGMpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZGRTY2FsZVN0ZXBCdXR0b24oeDogbnVtYmVyLCB5OiBudW1iZXIsIHNpemU6IG51bWJlciwgc3ltYm9sOiBzdHJpbmcsIG9uQ2xpY2s6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIHkpO1xuICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGcuZmlsbFN0eWxlKDB4Mjg1MjdhLCAxKS5maWxsUm91bmRlZFJlY3QoLXNpemUgLyAyLCAtc2l6ZSAvIDIsIHNpemUsIHNpemUsIDgpO1xuICAgIGcubGluZVN0eWxlKDIsIDB4OGFjNGY3LCAxKS5zdHJva2VSb3VuZGVkUmVjdCgtc2l6ZSAvIDIsIC1zaXplIC8gMiwgc2l6ZSwgc2l6ZSwgOCk7XG4gICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMSwgc3ltYm9sLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBzaXplIDwgNDAgPyAnMjBweCcgOiAnMjRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IGhpdCA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgTWF0aC5tYXgoNDQsIHNpemUpLCBNYXRoLm1heCg0NCwgc2l6ZSkpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBoaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIG9uQ2xpY2soKTtcbiAgICB9KTtcbiAgICBjLmFkZChbZywgdCwgaGl0XSk7XG4gICAgdGhpcy5ib2FyZExheWVyLmFkZChjKTtcbiAgfVxuXG4gIHByaXZhdGUgYWRkSHVkSWNvbkJ1dHRvbihcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHNpemU6IG51bWJlcixcbiAgICBpY29uOiBzdHJpbmcsXG4gICAgb25DbGljazogKCkgPT4gdm9pZCxcbiAgICBjb2xvciA9ICcjZmZmZmZmJyxcbiAgICBmb250U2l6ZT86IHN0cmluZ1xuICApOiB2b2lkIHtcbiAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIHkpO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuY2lyY2xlKDAsIDAsIHNpemUgLyAyLCAweDFmM2E1NiwgMSkuc2V0U3Ryb2tlU3R5bGUoMiwgMHg1Yzk0YzgpO1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBpY29uLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBmb250U2l6ZSA/PyAoc2l6ZSA8IDQwID8gJzE1cHgnIDogJzE4cHgnKSxcbiAgICAgICAgY29sb3IsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IGhpdCA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgTWF0aC5tYXgoNDQsIHNpemUpLCBNYXRoLm1heCg0NCwgc2l6ZSkpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBoaXQub24oJ3BvaW50ZXJkb3duJywgb25DbGljayk7XG4gICAgYy5hZGQoW2JnLCB0eHQsIGhpdF0pO1xuICAgIHRoaXMuaHVkTGF5ZXIuYWRkKGMpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTdXJjaGFyZ2VCYXJWaXN1YWwoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnN1cmNoYXJnZUJhckZpbGwpIHJldHVybjtcbiAgICBjb25zdCB7IHgsIHksIHcsIGggfSA9IHRoaXMuc3VyY2hhcmdlQmFyUmVjdDtcbiAgICBjb25zdCByYXRpbyA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMub3JkZXJUaW1lciAvIE9SREVSX1RJTUVfTElNSVQsIDAsIDEpO1xuICAgIGNvbnN0IGNvbG9yID0gcmF0aW8gPj0gMC41OCA/IDB4NGFkZTgwIDogcmF0aW8gPj0gMC4yOCA/IDB4ZjVjNDVlIDogMHhmOTczMTY7XG5cbiAgICB0aGlzLnN1cmNoYXJnZUJhckZpbGwuY2xlYXIoKTtcbiAgICBpZiAocmF0aW8gPiAwKSB7XG4gICAgICB0aGlzLnN1cmNoYXJnZUJhckZpbGwuZmlsbFN0eWxlKGNvbG9yLCAxKS5maWxsUm91bmRlZFJlY3QoeCArIDEsIHkgKyAxLCBNYXRoLm1heCg0LCAodyAtIDIpICogcmF0aW8pLCBoIC0gMiwgNCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc3VyY2hhcmdlU3RhcnNUZXh0KSB7XG4gICAgICBjb25zdCBzdGFycyA9IHJhdGlvID49IDAuNTggPyAnXHUyNjA1XHUyNjA1XHUyNjA1JyA6IHJhdGlvID49IDAuMjggPyAnXHUyNjA1XHUyNjA1XHUyNjA2JyA6ICdcdTI2MDVcdTI2MDZcdTI2MDYnO1xuICAgICAgdGhpcy5zdXJjaGFyZ2VTdGFyc1RleHQuc2V0VGV4dChzdGFycyk7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBTSU1VTEFUSU9OIExPT1AgJiBIQVJEV0FSRSBHQU1FUEFEIFNVUFBPUlRcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhTXMsIDEwMCkgLyAxMDAwO1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIGlmICghdGhpcy5vcmRlclRyYW5zaXRpb25pbmcgJiYgIXRoaXMuc2hpZnRGaW5pc2hpbmcpIHtcbiAgICAgIC8vIFdlaWdodCBTdXJjaGFyZ2UgZ2VudGxlIGNvdW50ZG93blxuICAgICAgdGhpcy5vcmRlclRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5vcmRlclRpbWVyIC0gZHQpO1xuICAgICAgdGhpcy51cGRhdGVTdXJjaGFyZ2VCYXJWaXN1YWwoKTtcblxuICAgICAgLy8gU3Rvcm0gR3VzdCBzY2hlZHVsZXIgKFN0YW5kYXJkICYgQWNyb3NzIFplcm9zIG1vZGVzIG9uIG9yZGVycyAzKylcbiAgICAgIGlmICh0aGlzLmd1c3RBY3RpdmUpIHtcbiAgICAgICAgdGhpcy5ndXN0VGltZUxlZnQgLT0gZHQ7XG4gICAgICAgIHRoaXMuZ3VzdFBoYXNlICs9IGR0ICogMjQ7XG4gICAgICAgIGZvciAoY29uc3QgaXRlbSBvZiB0aGlzLm9uZXNDcmF0ZVNwcml0ZXMpIHtcbiAgICAgICAgICBpdGVtLnNwLnggPSBpdGVtLmJ4ICsgTWF0aC5zaW4odGhpcy5ndXN0UGhhc2UgKyBpdGVtLmJ5KSAqIDU7XG4gICAgICAgICAgaXRlbS5zcC5hbmdsZSA9IE1hdGguc2luKHRoaXMuZ3VzdFBoYXNlICogMS4zICsgaXRlbS5ieCkgKiAxMDtcbiAgICAgICAgfVxuICAgICAgICBmb3IgKGNvbnN0IHdzIG9mIHRoaXMud2luZFN0cmVha3MpIHtcbiAgICAgICAgICB3cy5saW5lLnggKz0gd3Muc3BlZWQgKiBkdDtcbiAgICAgICAgICBpZiAod3MubGluZS54ID4gdGhpcy5zY2FsZS53aWR0aCArIDEyMCkge1xuICAgICAgICAgICAgd3MubGluZS54ID0gLTEyMDtcbiAgICAgICAgICAgIHdzLmxpbmUueSA9IFBoYXNlci5NYXRoLkJldHdlZW4oNjAsIHRoaXMuc2NhbGUuaGVpZ2h0IC0gNDApO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgICBpZiAodGhpcy5ndXN0VGltZUxlZnQgPD0gMCkge1xuICAgICAgICAgIHRoaXMuZ3VzdEFjdGl2ZSA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMuZ3VzdENvb2xkb3duID0gUGhhc2VyLk1hdGguQmV0d2VlbigxNCwgMjApO1xuICAgICAgICAgIHRoaXMuY2xlYXJXaW5kVmlzdWFscygpO1xuICAgICAgICAgIGZvciAoY29uc3QgaXRlbSBvZiB0aGlzLm9uZXNDcmF0ZVNwcml0ZXMpIHtcbiAgICAgICAgICAgIGl0ZW0uc3AueCA9IGl0ZW0uYng7XG4gICAgICAgICAgICBpdGVtLnNwLmFuZ2xlID0gMDtcbiAgICAgICAgICB9XG4gICAgICAgICAgdGhpcy51cGRhdGVHdWlkYW5jZUJhbm5lcigpO1xuICAgICAgICAgIHRoaXMuc3luY1NoYXJlZFN0YXRlKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAodGhpcy5tb2RlICE9PSAncmVsYXhlZCcgJiYgdGhpcy5vcmRlckluZGV4ID49IDIpIHtcbiAgICAgICAgdGhpcy5ndXN0Q29vbGRvd24gLT0gZHQ7XG4gICAgICAgIGlmICh0aGlzLmd1c3RDb29sZG93biA8PSAwKSB7XG4gICAgICAgICAgdGhpcy50cmlnZ2VyU3Rvcm1HdXN0KCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBQdWxzZSBQcmVzc3VyZSBHYXVnZSBsYW1wcyBvbiBjb2x1bW5zIG5lZWRpbmcgYm9ycm93aW5nXG4gICAgY29uc3QgcHVsc2UgPSAwLjU1ICsgMC40NSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDcuNSk7XG4gICAgZm9yIChsZXQgYyA9IDA7IGMgPCAzOyBjKyspIHtcbiAgICAgIGNvbnN0IGxhbXAgPSB0aGlzLnByZXNzdXJlTGFtcHNbY107XG4gICAgICBpZiAoIWxhbXApIGNvbnRpbnVlO1xuICAgICAgaWYgKHRoaXMuY29sdW1uTmVlZHNCb3Jyb3coYyBhcyAwIHwgMSB8IDIpKSB7XG4gICAgICAgIGxhbXAuc2V0U2NhbGUoMC45ICsgcHVsc2UgKiAwLjQ1KTtcbiAgICAgICAgbGFtcC5zZXRBbHBoYSgwLjY1ICsgcHVsc2UgKiAwLjM1KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGxhbXAuc2V0U2NhbGUoMSk7XG4gICAgICAgIGxhbXAuc2V0QWxwaGEoMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gUG9sbCBoYXJkd2FyZSBnYW1lcGFkIGlmIGNvbm5lY3RlZFxuICAgIHRoaXMucG9sbEhhcmR3YXJlR2FtZXBhZChkdCk7XG4gIH1cblxuICBwcml2YXRlIHBvbGxIYXJkd2FyZUdhbWVwYWQoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnBhZENvb2xkb3duID4gMCkge1xuICAgICAgdGhpcy5wYWRDb29sZG93biAtPSBkdDtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkID0gcGFkc1swXTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgaWYgKHBhZC5idXR0b25zWzEyXT8ucHJlc3NlZCB8fCBwYWQuYXhlc1sxXSA8IC0wLjYpIHtcbiAgICAgIHRoaXMuYWRqdXN0QWN0aXZlRGlnaXQoMSk7XG4gICAgICB0aGlzLnBhZENvb2xkb3duID0gMC4yO1xuICAgIH0gZWxzZSBpZiAocGFkLmJ1dHRvbnNbMTNdPy5wcmVzc2VkIHx8IHBhZC5heGVzWzFdID4gMC42KSB7XG4gICAgICB0aGlzLmFkanVzdEFjdGl2ZURpZ2l0KC0xKTtcbiAgICAgIHRoaXMucGFkQ29vbGRvd24gPSAwLjI7XG4gICAgfSBlbHNlIGlmIChwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCkge1xuICAgICAgdGhpcy50cnlMb2NrQWN0aXZlQ29sdW1uKCk7XG4gICAgICB0aGlzLnBhZENvb2xkb3duID0gMC4yODtcbiAgICB9IGVsc2UgaWYgKHBhZC5idXR0b25zWzJdPy5wcmVzc2VkKSB7XG4gICAgICB0aGlzLnRyaWdnZXJTbWFydFVucGFjaygpO1xuICAgICAgdGhpcy5wYWRDb29sZG93biA9IDAuMjg7XG4gICAgfSBlbHNlIGlmIChwYWQuYnV0dG9uc1szXT8ucHJlc3NlZCkge1xuICAgICAgaWYgKHRoaXMuZ3VzdEFjdGl2ZSkgdGhpcy5zdGVhZHlTdG9ybUd1c3QoKTtcbiAgICAgIGVsc2UgdGhpcy50cmlnZ2VyQ3JhbmVNYWduZXQoKTtcbiAgICAgIHRoaXMucGFkQ29vbGRvd24gPSAwLjM7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGRlbHRhKTtcbiAgfVxufVxuIiwgImltcG9ydCB7IERpZmZpY3VsdHlNb2RlLCBTdWJ0cmFjdGlvbk9yZGVyIH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIHJhbmRJbnQobWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChtYXggLSBtaW4gKyAxKSkgKyBtaW47XG59XG5cbmZ1bmN0aW9uIG1ha2VPcmRlcihcbiAgaWQ6IG51bWJlcixcbiAgbWludWVuZDogbnVtYmVyLFxuICBzdWJ0cmFoZW5kOiBudW1iZXIsXG4gIHByaW9yaXR5OiBib29sZWFuLFxuICBsYWJlbDogc3RyaW5nLFxuICB0aWVyOiAxIHwgMiB8IDNcbik6IFN1YnRyYWN0aW9uT3JkZXIge1xuICByZXR1cm4ge1xuICAgIGlkLFxuICAgIG1pbnVlbmQsXG4gICAgc3VidHJhaGVuZCxcbiAgICBkaWZmZXJlbmNlOiBtaW51ZW5kIC0gc3VidHJhaGVuZCxcbiAgICBwcmlvcml0eSxcbiAgICBsYWJlbCxcbiAgICB0aWVyLFxuICB9O1xufVxuXG4vKipcbiAqIEdlbmVyYXRlcyBhIDItZGlnaXQgb3IgMy1kaWdpdCBzdWJ0cmFjdGlvbiBwcm9ibGVtIHRoYXQgcmVxdWlyZXMgYm9ycm93aW5nIGluIE9uZXMuXG4gKi9cbmZ1bmN0aW9uIGdlblRpZXIxKGlkOiBudW1iZXIsIHByaW9yaXR5OiBib29sZWFuKTogU3VidHJhY3Rpb25PcmRlciB7XG4gIGlmIChpZCA9PT0gMSkge1xuICAgIC8vIENsZWFuIDItZGlnaXQgd2FybS11cCB3aXRoIDEgYm9ycm93IChlLmcuLCA1MiAtIDE3LCA3NCAtIDI4KVxuICAgIGNvbnN0IHRUb3AgPSByYW5kSW50KDQsIDgpO1xuICAgIGNvbnN0IHRCb3QgPSByYW5kSW50KDEsIHRUb3AgLSAyKTtcbiAgICBjb25zdCBvVG9wID0gcmFuZEludCgxLCA1KTtcbiAgICBjb25zdCBvQm90ID0gcmFuZEludChvVG9wICsgMiwgOSk7XG4gICAgY29uc3QgbWludWVuZCA9IHRUb3AgKiAxMCArIG9Ub3A7XG4gICAgY29uc3Qgc3VidHJhaGVuZCA9IHRCb3QgKiAxMCArIG9Cb3Q7XG4gICAgcmV0dXJuIG1ha2VPcmRlcihpZCwgbWludWVuZCwgc3VidHJhaGVuZCwgcHJpb3JpdHksICdUaW1iZXIgUGFjaycsIDEpO1xuICB9XG4gIC8vIDMtZGlnaXQgd2l0aCAxIGJvcnJvdyBpbiBPbmVzXG4gIGNvbnN0IGhUb3AgPSByYW5kSW50KDIsIDYpO1xuICBjb25zdCBoQm90ID0gcmFuZEludCgxLCBoVG9wIC0gMSk7XG4gIGNvbnN0IHRUb3AgPSByYW5kSW50KDMsIDgpO1xuICBjb25zdCB0Qm90ID0gcmFuZEludCgxLCB0VG9wIC0gMSk7XG4gIGNvbnN0IG9Ub3AgPSByYW5kSW50KDEsIDUpO1xuICBjb25zdCBvQm90ID0gcmFuZEludChvVG9wICsgMiwgOSk7XG4gIHJldHVybiBtYWtlT3JkZXIoXG4gICAgaWQsXG4gICAgaFRvcCAqIDEwMCArIHRUb3AgKiAxMCArIG9Ub3AsXG4gICAgaEJvdCAqIDEwMCArIHRCb3QgKiAxMCArIG9Cb3QsXG4gICAgcHJpb3JpdHksXG4gICAgJ0JyaWRnZSBCb2x0cycsXG4gICAgMVxuICApO1xufVxuXG4vKipcbiAqIEdlbmVyYXRlcyBhIDMtZGlnaXQgc3VidHJhY3Rpb24gcHJvYmxlbSByZXF1aXJpbmcgZG91YmxlIHJlZ3JvdXBpbmcgKE9uZXMgJiBUZW5zKS5cbiAqL1xuZnVuY3Rpb24gZ2VuVGllcjIoaWQ6IG51bWJlciwgcHJpb3JpdHk6IGJvb2xlYW4pOiBTdWJ0cmFjdGlvbk9yZGVyIHtcbiAgY29uc3QgaFRvcCA9IHJhbmRJbnQoNCwgOCk7XG4gIGNvbnN0IGhCb3QgPSByYW5kSW50KDEsIGhUb3AgLSAyKTtcbiAgY29uc3QgdFRvcCA9IHJhbmRJbnQoMSwgNSk7XG4gIGNvbnN0IHRCb3QgPSByYW5kSW50KHRUb3AgKyAxLCA4KTtcbiAgY29uc3Qgb1RvcCA9IHJhbmRJbnQoMSwgNSk7XG4gIGNvbnN0IG9Cb3QgPSByYW5kSW50KG9Ub3AgKyAyLCA5KTtcbiAgY29uc3QgbGFiZWxzID0gWydDYWJsZSBTcG9vbHMnLCAnTGFudGVybiBPaWwnLCAnU3VtbWl0IFJhdGlvbnMnLCAnUHVsbGV5IEdlYXJzJ107XG4gIHJldHVybiBtYWtlT3JkZXIoXG4gICAgaWQsXG4gICAgaFRvcCAqIDEwMCArIHRUb3AgKiAxMCArIG9Ub3AsXG4gICAgaEJvdCAqIDEwMCArIHRCb3QgKiAxMCArIG9Cb3QsXG4gICAgcHJpb3JpdHksXG4gICAgbGFiZWxzW2lkICUgbGFiZWxzLmxlbmd0aF0sXG4gICAgMlxuICApO1xufVxuXG4vKipcbiAqIEdlbmVyYXRlcyBhIDMtZGlnaXQgc3VidHJhY3Rpb24gcHJvYmxlbSByZXF1aXJpbmcgYm9ycm93aW5nIEFDUk9TUyBaRVJPIChlLmcuLCAzMDIgLSAxNDcgb3IgNTAwIC0gMjM2KS5cbiAqL1xuZnVuY3Rpb24gZ2VuVGllcjNBY3Jvc3NaZXJvKGlkOiBudW1iZXIsIHByaW9yaXR5OiBib29sZWFuKTogU3VidHJhY3Rpb25PcmRlciB7XG4gIGNvbnN0IGhUb3AgPSByYW5kSW50KDMsIDgpO1xuICBjb25zdCBoQm90ID0gcmFuZEludCgxLCBoVG9wIC0gMik7XG4gIGNvbnN0IHRUb3AgPSAwOyAvLyBaZXJvIGluIFRlbnMhXG4gIGNvbnN0IHRCb3QgPSByYW5kSW50KDIsIDgpO1xuICBjb25zdCBvVG9wID0gaWQgJSAyID09PSAwID8gMCA6IHJhbmRJbnQoMSwgNCk7XG4gIGNvbnN0IG9Cb3QgPSByYW5kSW50KG9Ub3AgKyAyLCA5KTtcbiAgY29uc3QgbGFiZWxzID0gWydQcmlvcml0eSBTdGVlbCcsICdBdmFsYW5jaGUgS2l0JywgJ0JyaWRnZSBDYWJsZXMnLCAnQWxwaW5lIEV4cHJlc3MnXTtcbiAgcmV0dXJuIG1ha2VPcmRlcihcbiAgICBpZCxcbiAgICBoVG9wICogMTAwICsgdFRvcCAqIDEwICsgb1RvcCxcbiAgICBoQm90ICogMTAwICsgdEJvdCAqIDEwICsgb0JvdCxcbiAgICBwcmlvcml0eSxcbiAgICBsYWJlbHNbaWQgJSBsYWJlbHMubGVuZ3RoXSxcbiAgICAzXG4gICk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZVNoaWZ0T3JkZXJzKG1vZGU6IERpZmZpY3VsdHlNb2RlKTogU3VidHJhY3Rpb25PcmRlcltdIHtcbiAgY29uc3Qgb3JkZXJzOiBTdWJ0cmFjdGlvbk9yZGVyW10gPSBbXTtcbiAgaWYgKG1vZGUgPT09ICd6ZXJvcycpIHtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8PSA4OyBpKyspIHtcbiAgICAgIGNvbnN0IHByaW9yaXR5ID0gaSA9PT0gMiB8fCBpID09PSA1IHx8IGkgPT09IDg7XG4gICAgICBvcmRlcnMucHVzaChnZW5UaWVyM0Fjcm9zc1plcm8oaSwgcHJpb3JpdHkpKTtcbiAgICB9XG4gICAgcmV0dXJuIG9yZGVycztcbiAgfVxuXG4gIGlmIChtb2RlID09PSAncmVsYXhlZCcpIHtcbiAgICBvcmRlcnMucHVzaChnZW5UaWVyMSgxLCBmYWxzZSkpO1xuICAgIG9yZGVycy5wdXNoKGdlblRpZXIxKDIsIGZhbHNlKSk7XG4gICAgb3JkZXJzLnB1c2goZ2VuVGllcjIoMywgZmFsc2UpKTtcbiAgICBvcmRlcnMucHVzaChnZW5UaWVyMig0LCBmYWxzZSkpO1xuICAgIG9yZGVycy5wdXNoKGdlblRpZXIzQWNyb3NzWmVybyg1LCBmYWxzZSkpO1xuICAgIG9yZGVycy5wdXNoKGdlblRpZXIzQWNyb3NzWmVybyg2LCBmYWxzZSkpO1xuICAgIHJldHVybiBvcmRlcnM7XG4gIH1cblxuICAvLyBTdGFuZGFyZCA4LW9yZGVyIHByb2dyZXNzaXZlIHNoaWZ0OlxuICAvLyAxLTI6IFNpbXBsZSBib3Jyb3dpbmcgKDItZGlnaXQgdGhlbiAzLWRpZ2l0KVxuICAvLyAzLTU6IERvdWJsZSByZWdyb3VwaW5nIChvcmRlciAzIGlzIFByaW9yaXR5ISlcbiAgLy8gNi04OiBCb3Jyb3dpbmcgYWNyb3NzIHplcm9zIChvcmRlcnMgNiBhbmQgOCBhcmUgUHJpb3JpdHkhKVxuICBvcmRlcnMucHVzaChnZW5UaWVyMSgxLCBmYWxzZSkpO1xuICBvcmRlcnMucHVzaChnZW5UaWVyMSgyLCBmYWxzZSkpO1xuICBvcmRlcnMucHVzaChnZW5UaWVyMigzLCB0cnVlKSk7XG4gIG9yZGVycy5wdXNoKGdlblRpZXIyKDQsIGZhbHNlKSk7XG4gIG9yZGVycy5wdXNoKGdlblRpZXIyKDUsIGZhbHNlKSk7XG4gIG9yZGVycy5wdXNoKGdlblRpZXIzQWNyb3NzWmVybyg2LCB0cnVlKSk7XG4gIG9yZGVycy5wdXNoKGdlblRpZXIzQWNyb3NzWmVybyg3LCBmYWxzZSkpO1xuICBvcmRlcnMucHVzaChnZW5UaWVyM0Fjcm9zc1plcm8oOCwgdHJ1ZSkpO1xuICByZXR1cm4gb3JkZXJzO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gc3BsaXREaWdpdHMobjogbnVtYmVyKTogW251bWJlciwgbnVtYmVyLCBudW1iZXJdIHtcbiAgY29uc3QgaCA9IE1hdGguZmxvb3IobiAvIDEwMCkgJSAxMDtcbiAgY29uc3QgdCA9IE1hdGguZmxvb3IobiAvIDEwKSAlIDEwO1xuICBjb25zdCBvID0gbiAlIDEwO1xuICByZXR1cm4gW2gsIHQsIG9dO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgc2hhcmVkU3RhdGUgfSBmcm9tICcuLi9zdGF0ZSc7XG5pbXBvcnQgeyBTaGlmdFN0YXRzIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgU3VtbWFyeVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzdGF0cyE6IFNoaWZ0U3RhdHM7XG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdWlMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcmVzdGFydGluZyA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdTdW1tYXJ5U2NlbmUnKTtcbiAgfVxuXG4gIGluaXQoZGF0YT86IFBhcnRpYWw8U2hpZnRTdGF0cz4pOiB2b2lkIHtcbiAgICB0aGlzLnJlc3RhcnRpbmcgPSBmYWxzZTtcbiAgICBjb25zdCBkID0gZGF0YSAmJiB0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgPyBkYXRhIDoge307XG4gICAgdGhpcy5zdGF0cyA9IHtcbiAgICAgIHNjb3JlOiBOdW1iZXIuaXNGaW5pdGUoZC5zY29yZSkgPyBOdW1iZXIoZC5zY29yZSkgOiAwLFxuICAgICAgb3JkZXJzQ29tcGxldGVkOiBOdW1iZXIuaXNGaW5pdGUoZC5vcmRlcnNDb21wbGV0ZWQpID8gTnVtYmVyKGQub3JkZXJzQ29tcGxldGVkKSA6IDgsXG4gICAgICB0b3RhbE9yZGVyczogTnVtYmVyLmlzRmluaXRlKGQudG90YWxPcmRlcnMpID8gTnVtYmVyKGQudG90YWxPcmRlcnMpIDogOCxcbiAgICAgIHN0YXJzRWFybmVkOiBOdW1iZXIuaXNGaW5pdGUoZC5zdGFyc0Vhcm5lZCkgPyBOdW1iZXIoZC5zdGFyc0Vhcm5lZCkgOiAyMCxcbiAgICAgIG1heFN0YXJzOiBOdW1iZXIuaXNGaW5pdGUoZC5tYXhTdGFycykgPyBOdW1iZXIoZC5tYXhTdGFycykgOiAyNCxcbiAgICAgIGJlc3RTdHJlYWs6IE51bWJlci5pc0Zpbml0ZShkLmJlc3RTdHJlYWspID8gTnVtYmVyKGQuYmVzdFN0cmVhaykgOiAwLFxuICAgICAgYm9ycm93c1BlcmZvcm1lZDogTnVtYmVyLmlzRmluaXRlKGQuYm9ycm93c1BlcmZvcm1lZCkgPyBOdW1iZXIoZC5ib3Jyb3dzUGVyZm9ybWVkKSA6IDAsXG4gICAgICBtaXN0YWtlczogTnVtYmVyLmlzRmluaXRlKGQubWlzdGFrZXMpID8gTnVtYmVyKGQubWlzdGFrZXMpIDogMCxcbiAgICAgIG1vZGU6IGQubW9kZSA/PyBzaGFyZWRTdGF0ZS5zZWxlY3RlZE1vZGUgPz8gJ3N0YW5kYXJkJyxcbiAgICAgIGlzTmV3SGlnaFNjb3JlOiBCb29sZWFuKGQuaXNOZXdIaWdoU2NvcmUpLFxuICAgIH07XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5yZXN0YXJ0aW5nID0gZmFsc2U7XG4gICAgYXVkaW8uYXR0YWNoKHRoaXMpO1xuICAgIHNoYXJlZFN0YXRlLnNldFNjcmVlbignZ2FtZW92ZXInKTtcbiAgICBhdWRpby5wbGF5KCdzZnhfc2NhbGVfY2hpbWUnLCAwLjc1KTtcblxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZGVwb3RfZmxvb3InKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnVpTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG5cbiAgICB0aGlzLmJ1aWxkTGF5b3V0KCk7XG5cbiAgICBjb25zdCBvblJlc2l6ZSA9ICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5zY2VuZS5pc0FjdGl2ZSgnU3VtbWFyeVNjZW5lJykpIHJldHVybjtcbiAgICAgIHRoaXMuYnVpbGRMYXlvdXQoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIG9uUmVzaXplKTtcblxuICAgIGNvbnN0IG9uS2V5RG93biA9IChlOiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAoZS5jb2RlID09PSAnRW50ZXInIHx8IGUuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMucGxheUFnYWluKCk7XG4gICAgICB9XG4gICAgfTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bicsIG9uS2V5RG93bik7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMucmVzdGFydGluZyA9IGZhbHNlO1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9mZigna2V5ZG93bicsIG9uS2V5RG93bik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkTGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgNzIwO1xuXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyB0aGlzLmJnLndpZHRoLCBoIC8gdGhpcy5iZy5oZWlnaHQpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIHRoaXMudWlMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG5cbiAgICBjb25zdCBzY3JpbSA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3IC8gMiwgaCAvIDIsIHcsIGgsIDB4MGIxNTIwLCAwLjU2KTtcbiAgICB0aGlzLnVpTGF5ZXIuYWRkKHNjcmltKTtcblxuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4oY29tcGFjdCA/IDU0MCA6IDYyMCwgdyAtIDMyKTtcbiAgICBjb25zdCBjYXJkSCA9IE1hdGgubWluKGNvbXBhY3QgPyAzMzAgOiA0NjAsIGggLSAyNCk7XG4gICAgY29uc3QgY3ggPSB3IC8gMjtcbiAgICBjb25zdCBjeSA9IGggLyAyO1xuXG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgZy5maWxsU3R5bGUoMHgwOTExMWEsIDAuNikuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyICsgNiwgY3kgLSBjYXJkSCAvIDIgKyA4LCBjYXJkVywgY2FyZEgsIDE4KTtcbiAgICBnLmZpbGxTdHlsZSgweDFmM2E1NiwgMC45NykuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxNik7XG4gICAgZy5saW5lU3R5bGUoNCwgMHhmNWM0NWUsIDEpLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gY2FyZFcgLyAyLCBjeSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxNik7XG4gICAgZy5maWxsU3R5bGUoMHgyNTNjNTIsIDAuOTYpLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNhcmRXIC8gMiArIDEwLCBjeSAtIGNhcmRIIC8gMiArIDEwLCBjYXJkVyAtIDIwLCBjYXJkSCAtIDIwLCAxMik7XG4gICAgdGhpcy51aUxheWVyLmFkZChnKTtcblxuICAgIGNvbnN0IHRvcFkgPSBjeSAtIGNhcmRIIC8gMiArIChjb21wYWN0ID8gNDQgOiA2Mik7XG4gICAgY29uc3QgcW0gPSB0aGlzLmFkZC5pbWFnZShjeCAtIGNhcmRXIC8gMiArIChjb21wYWN0ID8gNjIgOiA4MiksIHRvcFkgKyA2LCAncXVhcnRlcm1hc3RlcicpLnNldFNjYWxlKGNvbXBhY3QgPyAwLjI4IDogMC4zOCk7XG4gICAgdGhpcy51aUxheWVyLmFkZChxbSk7XG5cbiAgICBjb25zdCBoZWFkZXJYID0gY3ggLSBjYXJkVyAvIDIgKyAoY29tcGFjdCA/IDExMCA6IDE1MCk7XG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoaGVhZGVyWCwgdG9wWSAtIChjb21wYWN0ID8gMTAgOiAxNCksICdTSElGVCBDT01QTEVURSEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzI2cHgnIDogJzM2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmUwOGEnLFxuICAgICAgICBzdHJva2U6ICcjMGUxYjI5JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIGNvbnN0IHN1YnRpdGxlVGV4dCA9IHRoaXMuc3RhdHMuaXNOZXdIaWdoU2NvcmVcbiAgICAgID8gJ05FVyBERVBPVCBISUdIIFNDT1JFISBPdXRzdGFuZGluZyByZWdyb3VwaW5nISdcbiAgICAgIDogJ0V2ZXJ5IEFscGluZSBzdXBwbHkgY3JhdGUgd2VpZ2hlZCBhbmQgZGlzcGF0Y2hlZCEnO1xuICAgIGNvbnN0IHN1YnRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGhlYWRlclgsIHRvcFkgKyAoY29tcGFjdCA/IDE4IDogMjQpLCBzdWJ0aXRsZVRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2Q0ZThmYicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMudWlMYXllci5hZGQoW3RpdGxlLCBzdWJ0aXRsZV0pO1xuXG4gICAgLy8gU3RhdHMgZ3JpZCAoMiByb3dzIHggMyBjb2xzKVxuICAgIGNvbnN0IGdyaWRZID0gY3kgKyAoY29tcGFjdCA/IDQgOiA2KTtcbiAgICBjb25zdCBjZWxscyA9IFtcbiAgICAgIHsgbGFiZWw6ICdGSU5BTCBTQ09SRScsIHZhbHVlOiBgJHt0aGlzLnN0YXRzLnNjb3JlfWAgfSxcbiAgICAgIHsgbGFiZWw6ICdPUkRFUlMgU0VOVCcsIHZhbHVlOiBgJHt0aGlzLnN0YXRzLm9yZGVyc0NvbXBsZXRlZH0gLyAke3RoaXMuc3RhdHMudG90YWxPcmRlcnN9YCB9LFxuICAgICAgeyBsYWJlbDogJ1NUQVJTIEVBUk5FRCcsIHZhbHVlOiBgXHUyNjA1ICR7dGhpcy5zdGF0cy5zdGFyc0Vhcm5lZH0gLyAke3RoaXMuc3RhdHMubWF4U3RhcnN9YCB9LFxuICAgICAgeyBsYWJlbDogJ0JFU1QgU1RSRUFLJywgdmFsdWU6IGAke3RoaXMuc3RhdHMuYmVzdFN0cmVha31gIH0sXG4gICAgICB7IGxhYmVsOiAnQk9SUk9XUyBTUExJVCcsIHZhbHVlOiBgJHt0aGlzLnN0YXRzLmJvcnJvd3NQZXJmb3JtZWR9YCB9LFxuICAgICAgeyBsYWJlbDogJ0hJR0ggU0NPUkUnLCB2YWx1ZTogYCR7c2hhcmVkU3RhdGUuc2F2ZS5oaWdoU2NvcmV9YCB9LFxuICAgIF07XG5cbiAgICBjb25zdCBjb2xXID0gTWF0aC5mbG9vcigoY2FyZFcgLSA2MCkgLyAzKTtcbiAgICBjb25zdCByb3dIID0gY29tcGFjdCA/IDU0IDogNzI7XG4gICAgY29uc3Qgc3RhcnRYID0gY3ggLSBjb2xXO1xuICAgIGNvbnN0IHN0YXJ0WSA9IGdyaWRZIC0gcm93SCAvIDIgLSA2O1xuXG4gICAgY2VsbHMuZm9yRWFjaCgoY2VsbCwgaSkgPT4ge1xuICAgICAgY29uc3QgY29sID0gaSAlIDM7XG4gICAgICBjb25zdCByb3cgPSBNYXRoLmZsb29yKGkgLyAzKTtcbiAgICAgIGNvbnN0IGJ4ID0gc3RhcnRYICsgY29sICogY29sVztcbiAgICAgIGNvbnN0IGJ5ID0gc3RhcnRZICsgcm93ICogKHJvd0ggKyAxMCk7XG5cbiAgICAgIGNvbnN0IGJveCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBib3hcbiAgICAgICAgLmZpbGxTdHlsZSgweDE2MjczOCwgMC45NSlcbiAgICAgICAgLmZpbGxSb3VuZGVkUmVjdChieCAtIGNvbFcgLyAyICsgNSwgYnkgLSByb3dIIC8gMiwgY29sVyAtIDEwLCByb3dILCAxMCk7XG4gICAgICBib3hcbiAgICAgICAgLmxpbmVTdHlsZSgyLCAweDQ1NmI4ZSwgMSlcbiAgICAgICAgLnN0cm9rZVJvdW5kZWRSZWN0KGJ4IC0gY29sVyAvIDIgKyA1LCBieSAtIHJvd0ggLyAyLCBjb2xXIC0gMTAsIHJvd0gsIDEwKTtcblxuICAgICAgY29uc3QgbFR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGJ4LCBieSAtIChjb21wYWN0ID8gMTIgOiAxNiksIGNlbGwubGFiZWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzhkYjdkZScsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgY29uc3QgdlR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGJ4LCBieSArIChjb21wYWN0ID8gMTAgOiAxMiksIGNlbGwudmFsdWUsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE3cHgnIDogJzIycHgnLFxuICAgICAgICAgIGNvbG9yOiBpID09PSAwIHx8IGkgPT09IDIgPyAnI2ZmZDI2OScgOiAnI2ZmZmZmZicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgdGhpcy51aUxheWVyLmFkZChbYm94LCBsVHh0LCB2VHh0XSk7XG4gICAgfSk7XG5cbiAgICAvLyBCdXR0b25zOiBQTEFZIEFHQUlOICsgVElUTEVcbiAgICBjb25zdCBidG5ZID0gY3kgKyBjYXJkSCAvIDIgLSAoY29tcGFjdCA/IDQyIDogNTYpO1xuICAgIGNvbnN0IGJ0blcgPSBjb21wYWN0ID8gMTgwIDogMjEwO1xuICAgIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gNDYgOiA1NDtcblxuICAgIGNvbnN0IGFnYWluQnRuID0gdGhpcy5tYWtlQnV0dG9uKGN4IC0gYnRuVyAvIDIgLSAxMiwgYnRuWSwgYnRuVywgYnRuSCwgJ1x1MjVCNiAgUExBWSBBR0FJTicsIDB4ZTg5YjNjLCAweGZmZTA5ZSwgJyMxYjEyMDcnLCAoKSA9PlxuICAgICAgdGhpcy5wbGF5QWdhaW4oKVxuICAgICk7XG4gICAgY29uc3QgdGl0bGVCdG4gPSB0aGlzLm1ha2VCdXR0b24oY3ggKyBidG5XIC8gMiArIDEyLCBidG5ZLCBidG5XLCBidG5ILCAnVElUTEUgTUVOVScsIDB4MmE0YjZjLCAweDczYTlkYiwgJyNmZmZmZmYnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXN0YXJ0aW5nKSByZXR1cm47XG4gICAgICB0aGlzLnJlc3RhcnRpbmcgPSB0cnVlO1xuICAgICAgYXVkaW8ucGxheSgnc2Z4X3RpY2snLCAwLjYpO1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICAgIH0pO1xuICAgIHRoaXMudWlMYXllci5hZGQoW2FnYWluQnRuLCB0aXRsZUJ0bl0pO1xuICB9XG5cbiAgcHJpdmF0ZSBtYWtlQnV0dG9uKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBsYWJlbDogc3RyaW5nLFxuICAgIGZpbGw6IG51bWJlcixcbiAgICBzdHJva2U6IG51bWJlcixcbiAgICB0ZXh0Q29sb3I6IHN0cmluZyxcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkXG4gICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSk7XG4gICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgZy5maWxsU3R5bGUoZmlsbCwgMSkuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxMik7XG4gICAgZy5saW5lU3R5bGUoMywgc3Ryb2tlLCAxKS5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMTIpO1xuXG4gICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogdGV4dENvbG9yLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGhpdCA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgdywgaCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGhpdC5vbigncG9pbnRlcm92ZXInLCAoKSA9PiBjLnNldFNjYWxlKDEuMDMpKTtcbiAgICBoaXQub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBjLnNldFNjYWxlKDEuMCkpO1xuICAgIGhpdC5vbigncG9pbnRlcmRvd24nLCBvbkNsaWNrKTtcblxuICAgIGMuYWRkKFtnLCB0LCBoaXRdKTtcbiAgICByZXR1cm4gYztcbiAgfVxuXG4gIHByaXZhdGUgcGxheUFnYWluKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnJlc3RhcnRpbmcpIHJldHVybjtcbiAgICB0aGlzLnJlc3RhcnRpbmcgPSB0cnVlO1xuICAgIGF1ZGlvLnBsYXkoJ3NmeF9jb2xfbG9jaycsIDAuNyk7XG4gICAgdGhpcy5zY2VuZS5zdGFydCgnV29ya3Nob3BTY2VuZScsIHsgbW9kZTogdGhpcy5zdGF0cy5tb2RlIH0pO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ1luQixNQUFNLGtCQUFOLE1BQXNCO0FBQUEsSUFDWixXQUFpRDtBQUFBLElBQ2pELE1BQXFDO0FBQUEsSUFDckMsUUFBUTtBQUFBLElBQ1IsV0FBVztBQUFBLElBRW5CLE9BQU8sT0FBMkI7QUFDaEMsV0FBSyxXQUFXLE1BQU07QUFDdEIsV0FBSyxTQUFTLE9BQU8sS0FBSztBQUFBLElBQzVCO0FBQUEsSUFFQSxTQUFTLE9BQXNCO0FBQzdCLFdBQUssUUFBUTtBQUNiLFVBQUksS0FBSyxVQUFVO0FBQ2pCLGFBQUssU0FBUyxPQUFPO0FBQUEsTUFDdkI7QUFBQSxJQUNGO0FBQUEsSUFFQSxVQUFtQjtBQUNqQixhQUFPLEtBQUs7QUFBQSxJQUNkO0FBQUEsSUFFQSxhQUFzQjtBQUNwQixXQUFLLFNBQVMsQ0FBQyxLQUFLLEtBQUs7QUFDekIsVUFBSSxDQUFDLEtBQUssT0FBTztBQUNmLGFBQUssVUFBVTtBQUFBLE1BQ2pCO0FBQ0EsYUFBTyxLQUFLO0FBQUEsSUFDZDtBQUFBLElBRUEsb0JBQTBCO0FBQ3hCLFdBQUssV0FBVztBQUNoQixVQUFJLENBQUMsS0FBSyxTQUFVO0FBQ3BCLFlBQU0sV0FBVyxLQUFLO0FBQ3RCLFVBQUksU0FBUyxXQUFXLFNBQVMsUUFBUSxVQUFVLGFBQWE7QUFDOUQsaUJBQVMsUUFBUSxPQUFPLEVBQUUsTUFBTSxNQUFNO0FBQUEsUUFBQyxDQUFDO0FBQUEsTUFDMUM7QUFDQSxXQUFLLFVBQVU7QUFBQSxJQUNqQjtBQUFBLElBRVEsWUFBa0I7QUFDeEIsVUFBSSxDQUFDLEtBQUssWUFBWSxDQUFDLEtBQUssWUFBWSxLQUFLLE1BQU87QUFDcEQsVUFBSSxLQUFLLE9BQU8sS0FBSyxJQUFJLFVBQVc7QUFDcEMsVUFBSTtBQUNGLFlBQUksQ0FBQyxLQUFLLEtBQUs7QUFDYixlQUFLLE1BQU0sS0FBSyxTQUFTLElBQUksZ0JBQWdCO0FBQUEsWUFDM0MsTUFBTTtBQUFBLFlBQ04sUUFBUTtBQUFBLFVBQ1YsQ0FBQztBQUFBLFFBQ0g7QUFDQSxZQUFJLENBQUMsS0FBSyxJQUFJLFdBQVc7QUFDdkIsZUFBSyxJQUFJLEtBQUs7QUFBQSxRQUNoQjtBQUFBLE1BQ0YsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQUEsSUFFQSxLQUFLLEtBQWEsU0FBUyxNQUFNLE9BQU8sR0FBVztBQUNqRCxVQUFJLEtBQUssU0FBUyxDQUFDLEtBQUssU0FBVTtBQUNsQyxVQUFJO0FBQ0YsYUFBSyxTQUFTLEtBQUssS0FBSyxFQUFFLFFBQVEsS0FBSyxDQUFDO0FBQUEsTUFDMUMsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVPLE1BQU0sUUFBUSxJQUFJLGdCQUFnQjs7O0FDOUV6QyxNQUFNLFdBQVc7QUFFVixNQUFNLGVBQXlCO0FBQUEsSUFDcEMsZUFBZTtBQUFBLElBQ2YsV0FBVztBQUFBLElBQ1gsdUJBQXVCO0FBQUEsSUFDdkIsWUFBWTtBQUFBLElBQ1osT0FBTztBQUFBLEVBQ1Q7QUFFQSxNQUFNLGlCQUFpQixvQkFBSSxJQUFxQjtBQUVoRCxXQUFTLGFBQWEsS0FBd0I7QUFDNUMsUUFBSSxDQUFDLE9BQU8sT0FBTyxRQUFRLFVBQVU7QUFDbkMsYUFBTyxFQUFFLEdBQUcsYUFBYTtBQUFBLElBQzNCO0FBQ0EsVUFBTSxNQUFNO0FBQ1osV0FBTztBQUFBLE1BQ0wsZUFBZTtBQUFBLE1BQ2YsV0FBVyxPQUFPLFNBQVMsSUFBSSxTQUFTLElBQUksS0FBSyxJQUFJLEdBQUcsT0FBTyxJQUFJLFNBQVMsQ0FBQyxJQUFJO0FBQUEsTUFDakYsdUJBQXVCLE9BQU8sU0FBUyxJQUFJLHFCQUFxQixJQUM1RCxLQUFLLElBQUksR0FBRyxPQUFPLElBQUkscUJBQXFCLENBQUMsSUFDN0M7QUFBQSxNQUNKLFlBQVksT0FBTyxTQUFTLElBQUksVUFBVSxJQUFJLEtBQUssSUFBSSxHQUFHLE9BQU8sSUFBSSxVQUFVLENBQUMsSUFBSTtBQUFBLE1BQ3BGLE9BQU8sT0FBTyxJQUFJLFVBQVUsWUFBWSxJQUFJLFFBQVE7QUFBQSxJQUN0RDtBQUFBLEVBQ0Y7QUFFQSxpQkFBc0IsZUFBa0M7QUFDdEQsVUFBTSxVQUFVLE9BQU8sWUFBWTtBQUNuQyxRQUFJLFNBQVM7QUFDWCxVQUFJO0FBQ0YsY0FBTSxTQUFTLE1BQU0sUUFBUSxLQUFLO0FBQUEsVUFDaEMsUUFBUSxJQUFjLFVBQVUsWUFBWTtBQUFBLFVBQzVDLElBQUksUUFBYyxDQUFDLFlBQVksV0FBVyxNQUFNLFFBQVEsSUFBSSxHQUFHLEdBQUcsQ0FBQztBQUFBLFFBQ3JFLENBQUM7QUFDRCxlQUFPLGFBQWEsTUFBTTtBQUFBLE1BQzVCLFFBQVE7QUFDTixlQUFPLEVBQUUsR0FBRyxhQUFhO0FBQUEsTUFDM0I7QUFBQSxJQUNGO0FBRUEsUUFBSTtBQUNGLFlBQU0sTUFBTSxPQUFPLGFBQWEsUUFBUSxRQUFRO0FBQ2hELFVBQUksS0FBSztBQUNQLGVBQU8sYUFBYSxLQUFLLE1BQU0sR0FBRyxDQUFDO0FBQUEsTUFDckM7QUFBQSxJQUNGLFFBQVE7QUFDTixZQUFNLE1BQU0sZUFBZSxJQUFJLFFBQVE7QUFDdkMsVUFBSSxJQUFLLFFBQU8sYUFBYSxHQUFHO0FBQUEsSUFDbEM7QUFDQSxXQUFPLEVBQUUsR0FBRyxhQUFhO0FBQUEsRUFDM0I7QUFFQSxpQkFBc0IsZ0JBQWdCLE1BQStCO0FBQ25FLFVBQU0sUUFBUSxhQUFhLElBQUk7QUFDL0IsVUFBTSxVQUFVLE9BQU8sWUFBWTtBQUNuQyxRQUFJLFNBQVM7QUFDWCxVQUFJO0FBQ0YsY0FBTSxRQUFRLElBQUksVUFBVSxLQUFLO0FBQ2pDO0FBQUEsTUFDRixRQUFRO0FBQUEsTUFFUjtBQUFBLElBQ0Y7QUFFQSxtQkFBZSxJQUFJLFVBQVUsS0FBSztBQUNsQyxRQUFJO0FBQ0YsYUFBTyxhQUFhLFFBQVEsVUFBVSxLQUFLLFVBQVUsS0FBSyxDQUFDO0FBQUEsSUFDN0QsUUFBUTtBQUFBLElBRVI7QUFBQSxFQUNGO0FBRU8sV0FBUyxpQkFBaUIsYUFBeUM7QUFDeEUsVUFBTSxVQUFVLE9BQU8sWUFBWTtBQUNuQyxRQUFJLFNBQVMsWUFBWTtBQUN2QixVQUFJO0FBQ0YsZUFBTyxRQUFRO0FBQUEsVUFDYixPQUFPLEVBQUUsQ0FBQyxRQUFRLEdBQUcsYUFBYSxZQUFZLENBQUMsRUFBRTtBQUFBLFVBQ2pELEVBQUUsWUFBWSxLQUFNO0FBQUEsUUFDdEI7QUFBQSxNQUNGLFFBQVE7QUFDTixlQUFPLE1BQU07QUFBQSxRQUFDO0FBQUEsTUFDaEI7QUFBQSxJQUNGO0FBQ0EsV0FBTyxNQUFNO0FBQUEsSUFBQztBQUFBLEVBQ2hCO0FBRU8sV0FBUyxrQkFBMkI7QUFDekMsUUFBSTtBQUNGLGFBQU8sT0FBTyxhQUFhLG1CQUFtQixFQUFFLFdBQVc7QUFBQSxJQUM3RCxRQUFRO0FBQ04sYUFBTztBQUFBLElBQ1Q7QUFBQSxFQUNGOzs7QUM3Rk8sTUFBTSxjQUFOLE1BQWtCO0FBQUEsSUFDdkIsT0FBaUIsRUFBRSxHQUFHLGFBQWE7QUFBQSxJQUNuQyxlQUErQjtBQUFBLElBQy9CLFlBQTZCO0FBQUEsTUFDM0IsUUFBUTtBQUFBLE1BQ1IsT0FBTztBQUFBLE1BQ1AsT0FBTztBQUFBLE1BQ1AsWUFBWTtBQUFBLE1BQ1osYUFBYTtBQUFBLE1BQ2IsV0FBVztBQUFBLE1BQ1gsV0FBVyxDQUFDLEdBQUcsR0FBRyxDQUFDO0FBQUEsTUFDbkIsY0FBYyxDQUFDLEdBQUcsR0FBRyxDQUFDO0FBQUEsTUFDdEIsY0FBYyxDQUFDLE1BQU0sTUFBTSxJQUFJO0FBQUEsTUFDL0IsWUFBWSxDQUFDLE9BQU8sT0FBTyxLQUFLO0FBQUEsTUFDaEMsWUFBWTtBQUFBLE1BQ1osUUFBUTtBQUFBLE1BQ1IsZUFBZTtBQUFBLE1BQ2YsY0FBYztBQUFBLE1BQ2QsTUFBTTtBQUFBLE1BQ04sUUFBUSxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsT0FBTyxHQUFHLFFBQVEsRUFBRTtBQUFBLElBQzVDO0FBQUEsSUFFUSxXQUFXO0FBQUEsSUFFbkIsTUFBTSxVQUF5QjtBQUM3QixVQUFJLEtBQUssU0FBVTtBQUNuQixXQUFLLFdBQVc7QUFDaEIsV0FBSyxPQUFPLE1BQU0sYUFBYTtBQUMvQixZQUFNLFNBQVMsS0FBSyxLQUFLLEtBQUs7QUFDOUIsdUJBQWlCLE1BQU0sS0FBSyxJQUFJO0FBQUEsSUFDbEM7QUFBQSxJQUVBLFVBQVUsUUFBMEI7QUFDbEMsV0FBSyxVQUFVLFNBQVM7QUFBQSxJQUMxQjtBQUFBLElBRUEsTUFBTSxrQkFBa0IsT0FBZSxpQkFBeUIsWUFBc0M7QUFDcEcsWUFBTSxZQUFZLFFBQVEsS0FBSyxLQUFLO0FBQ3BDLFVBQUksV0FBVztBQUNiLGFBQUssS0FBSyxZQUFZO0FBQUEsTUFDeEI7QUFDQSxXQUFLLEtBQUsseUJBQXlCO0FBQ25DLFVBQUksYUFBYSxLQUFLLEtBQUssWUFBWTtBQUNyQyxhQUFLLEtBQUssYUFBYTtBQUFBLE1BQ3pCO0FBQ0EsWUFBTSxnQkFBZ0IsS0FBSyxJQUFJO0FBQy9CLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFQSxNQUFNLFNBQVMsT0FBK0I7QUFDNUMsV0FBSyxLQUFLLFFBQVE7QUFDbEIsWUFBTSxTQUFTLEtBQUs7QUFDcEIsWUFBTSxnQkFBZ0IsS0FBSyxJQUFJO0FBQUEsSUFDakM7QUFBQSxFQUNGO0FBRU8sTUFBTSxjQUFjLElBQUksWUFBWTs7O0FIeERwQyxNQUFNLFlBQU4sY0FBd0IsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDMUMsY0FBYztBQUNaLFlBQU0sV0FBVztBQUFBLElBQ25CO0FBQUEsSUFFQSxVQUFnQjtBQUNkLFlBQU0sRUFBRSxPQUFPLE9BQU8sSUFBSSxLQUFLO0FBQy9CLFdBQUssUUFBUSxLQUFLLG1CQUFtQixTQUFTO0FBRTlDLFlBQU0sT0FBTyxLQUFLLElBQUksS0FBSyxRQUFRLElBQUk7QUFDdkMsWUFBTSxPQUFPO0FBQ2IsWUFBTSxNQUFNLFFBQVEsUUFBUTtBQUM1QixZQUFNLEtBQUssU0FBUztBQUVwQixZQUFNLFFBQVEsS0FBSyxJQUFJLFNBQVM7QUFDaEMsWUFBTSxVQUFVLFNBQVUsQ0FBQyxFQUFFLGdCQUFnQixLQUFLLEdBQUcsS0FBSyxHQUFHLE9BQU8sR0FBRyxPQUFPLEdBQUcsQ0FBQztBQUNsRixZQUFNLFVBQVUsR0FBRyxTQUFVLENBQUMsRUFBRSxrQkFBa0IsS0FBSyxHQUFHLEtBQUssR0FBRyxPQUFPLEdBQUcsT0FBTyxHQUFHLENBQUM7QUFFdkYsWUFBTSxPQUFPLEtBQUssSUFBSSxTQUFTO0FBQy9CLFdBQUssS0FBSyxHQUFHLFlBQVksQ0FBQyxNQUFjO0FBQ3RDLGFBQUssTUFBTTtBQUNYLGFBQUssVUFBVSxVQUFVLENBQUMsRUFBRSxnQkFBZ0IsSUFBSSxJQUFJLEtBQUssSUFBSSxHQUFHLE9BQU8sQ0FBQyxHQUFHLE1BQU0sQ0FBQztBQUFBLE1BQ3BGLENBQUM7QUFHRCxXQUFLLEtBQUssTUFBTSxlQUFlLG9DQUFvQztBQUNuRSxXQUFLLEtBQUssTUFBTSxrQkFBa0IsbUNBQW1DO0FBQ3JFLFdBQUssS0FBSyxNQUFNLFdBQVcsNEJBQTRCO0FBQ3ZELFdBQUssS0FBSyxNQUFNLGFBQWEsOEJBQThCO0FBQzNELFdBQUssS0FBSyxNQUFNLGtCQUFrQixtQ0FBbUM7QUFDckUsV0FBSyxLQUFLLE1BQU0sZUFBZSxnQ0FBZ0M7QUFDL0QsV0FBSyxLQUFLLE1BQU0saUJBQWlCLGtDQUFrQztBQUduRSxXQUFLLEtBQUssTUFBTSxnQkFBZ0Isc0NBQXNDO0FBQ3RFLFdBQUssS0FBSyxNQUFNLGtCQUFrQixpQ0FBaUM7QUFDbkUsV0FBSyxLQUFLLE1BQU0sc0JBQXNCLHFDQUFxQztBQUMzRSxXQUFLLEtBQUssTUFBTSxtQkFBbUIsa0NBQWtDO0FBQ3JFLFdBQUssS0FBSyxNQUFNLGdCQUFnQiwrQkFBK0I7QUFDL0QsV0FBSyxLQUFLLE1BQU0sa0JBQWtCLGlDQUFpQztBQUNuRSxXQUFLLEtBQUssTUFBTSxrQkFBa0IsaUNBQWlDO0FBQ25FLFdBQUssS0FBSyxNQUFNLFlBQVksMkJBQTJCO0FBQ3ZELFdBQUssS0FBSyxNQUFNLFlBQVksMkJBQTJCO0FBQUEsSUFDekQ7QUFBQSxJQUVBLFNBQWU7QUFDYixZQUFNLE9BQU8sSUFBSTtBQUVqQixXQUFLLFlBQVksUUFBUTtBQUV6QixZQUFNLFVBQVUsTUFBTTtBQUNwQixZQUFJLEtBQUssTUFBTSxTQUFTLFdBQVcsR0FBRztBQUNwQyxlQUFLLE1BQU0sTUFBTSxZQUFZO0FBQUEsUUFDL0I7QUFBQSxNQUNGO0FBRUEsVUFBSSxTQUFTLFNBQVMsU0FBUyxNQUFNLE9BQU87QUFDMUMsZ0JBQVEsS0FBSztBQUFBLFVBQ1gsU0FBUyxNQUFNO0FBQUEsVUFDZixJQUFJLFFBQVEsQ0FBQyxZQUFZLFdBQVcsU0FBUyxHQUFHLENBQUM7QUFBQSxRQUNuRCxDQUFDLEVBQUUsS0FBSyxPQUFPO0FBQUEsTUFDakIsT0FBTztBQUNMLGdCQUFRO0FBQUEsTUFDVjtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUlyRUEsTUFBQUMsaUJBQW1CO0FBS1osTUFBTSxhQUFOLGNBQXlCLGVBQUFDLFFBQU8sTUFBTTtBQUFBLElBQ25DO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLGdCQUE4RSxDQUFDO0FBQUEsSUFDL0UsaUJBQTRGLENBQUM7QUFBQSxJQUM3RixlQUErQjtBQUFBLElBQy9CLFdBQVc7QUFBQSxJQUNYLFVBQVU7QUFBQSxJQUVsQixjQUFjO0FBQ1osWUFBTSxZQUFZO0FBQUEsSUFDcEI7QUFBQSxJQUVBLE9BQWE7QUFDWCxXQUFLLFdBQVc7QUFDaEIsV0FBSyxlQUFlLFlBQVk7QUFDaEMsV0FBSyxnQkFBZ0IsQ0FBQztBQUN0QixXQUFLLGlCQUFpQixDQUFDO0FBQ3ZCLFdBQUssVUFBVTtBQUFBLElBQ2pCO0FBQUEsSUFFQSxTQUFlO0FBQ2IsV0FBSyxXQUFXO0FBQ2hCLFlBQU0sT0FBTyxJQUFJO0FBQ2pCLGtCQUFZLFVBQVUsT0FBTztBQUU3QixXQUFLLEtBQUssS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLGFBQWEsRUFBRSxVQUFVLEdBQUc7QUFDM0QsV0FBSyxhQUFhLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQztBQUN6QyxXQUFLLFVBQVUsS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBR3RDLGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGNBQU0sT0FBTyxLQUFLLElBQUk7QUFBQSxVQUNwQixlQUFBQSxRQUFPLEtBQUssUUFBUSxHQUFHLEtBQUssTUFBTSxLQUFLO0FBQUEsVUFDdkMsZUFBQUEsUUFBTyxLQUFLLFFBQVEsR0FBRyxLQUFLLE1BQU0sTUFBTTtBQUFBLFVBQ3hDLGVBQUFBLFFBQU8sS0FBSyxhQUFhLEtBQUssR0FBRztBQUFBLFVBQ2pDO0FBQUEsVUFDQSxlQUFBQSxRQUFPLEtBQUssYUFBYSxNQUFNLElBQUk7QUFBQSxRQUNyQztBQUNBLGFBQUssV0FBVyxJQUFJLElBQUk7QUFDeEIsYUFBSyxjQUFjLEtBQUs7QUFBQSxVQUN0QixHQUFHO0FBQUEsVUFDSCxJQUFJLGVBQUFBLFFBQU8sS0FBSyxhQUFhLElBQUksRUFBRTtBQUFBLFVBQ25DLElBQUksZUFBQUEsUUFBTyxLQUFLLGFBQWEsR0FBRyxFQUFFO0FBQUEsUUFDcEMsQ0FBQztBQUFBLE1BQ0g7QUFFQSxXQUFLLFlBQVk7QUFFakIsWUFBTSxXQUFXLE1BQU07QUFDckIsWUFBSSxDQUFDLEtBQUssTUFBTSxTQUFTLFlBQVksRUFBRztBQUN4QyxhQUFLLFlBQVk7QUFBQSxNQUNuQjtBQUNBLFdBQUssTUFBTSxHQUFHLFVBQVUsUUFBUTtBQUVoQyxZQUFNLFlBQVksQ0FBQyxNQUFxQjtBQUN0QyxZQUFJLEVBQUUsU0FBUyxXQUFXLEVBQUUsU0FBUyxTQUFTO0FBQzVDLFlBQUUsZUFBZTtBQUNqQixlQUFLLFlBQVk7QUFBQSxRQUNuQjtBQUFBLE1BQ0Y7QUFDQSxXQUFLLE1BQU0sVUFBVSxHQUFHLFdBQVcsU0FBUztBQUU1QyxXQUFLLE9BQU8sS0FBSyxZQUFZLE1BQU07QUFDakMsYUFBSyxXQUFXO0FBQ2hCLGFBQUssTUFBTSxJQUFJLFVBQVUsUUFBUTtBQUNqQyxhQUFLLE1BQU0sVUFBVSxJQUFJLFdBQVcsU0FBUztBQUFBLE1BQy9DLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixZQUFNLElBQUksS0FBSyxNQUFNO0FBQ3JCLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFDckIsWUFBTSxVQUFVLElBQUksT0FBTyxJQUFJO0FBRy9CLFlBQU0sVUFBVSxLQUFLLElBQUksSUFBSSxLQUFLLEdBQUcsT0FBTyxJQUFJLEtBQUssR0FBRyxNQUFNO0FBQzlELFdBQUssR0FBRyxZQUFZLElBQUksR0FBRyxJQUFJLENBQUMsRUFBRSxTQUFTLE9BQU87QUFHbEQsV0FBSyxRQUFRLFVBQVUsSUFBSTtBQUMzQixpQkFBVyxNQUFNLEtBQUssZ0JBQWdCO0FBQ3BDLFdBQUcsT0FBTyxRQUFRO0FBQUEsTUFDcEI7QUFDQSxXQUFLLGlCQUFpQixDQUFDO0FBR3ZCLFlBQU0sUUFBUSxLQUFLLElBQUksVUFBVSxJQUFJLEdBQUcsSUFBSSxHQUFHLEdBQUcsR0FBRyxRQUFVLElBQUk7QUFDbkUsV0FBSyxRQUFRLElBQUksS0FBSztBQUd0QixVQUFJLEtBQUssS0FBSztBQUNaLGNBQU0sYUFBYSxLQUFLLElBQ3JCLE1BQU0sSUFBSSxNQUFNLElBQUksTUFBTSxnQkFBZ0IsRUFDMUMsU0FBUyxVQUFVLE9BQU8sSUFBSSxFQUM5QixTQUFTLEVBQUUsRUFDWCxTQUFTLElBQUk7QUFDaEIsY0FBTSxVQUFVLEtBQUssSUFDbEIsTUFBTSxJQUFJLE1BQU0sSUFBSSxNQUFNLFNBQVMsRUFDbkMsU0FBUyxVQUFVLE1BQU0sR0FBRyxFQUM1QixTQUFTLEVBQUUsRUFDWCxTQUFTLElBQUk7QUFDaEIsY0FBTSxhQUFhLEtBQUssSUFDckIsTUFBTSxJQUFJLE1BQU0sSUFBSSxNQUFNLGdCQUFnQixFQUMxQyxTQUFTLFVBQVUsT0FBTyxJQUFJLEVBQzlCLFNBQVMsQ0FBQyxFQUNWLFNBQVMsR0FBRztBQUNmLGNBQU0sYUFBYSxLQUFLLElBQ3JCLE1BQU0sSUFBSSxNQUFNLElBQUksTUFBTSxXQUFXLEVBQ3JDLFNBQVMsVUFBVSxPQUFPLElBQUksRUFDOUIsU0FBUyxDQUFDLEVBQ1YsU0FBUyxJQUFJO0FBRWhCLFNBQUMsWUFBWSxTQUFTLFlBQVksVUFBVSxFQUFFLFFBQVEsQ0FBQyxJQUFJLFFBQVE7QUFDakUsZUFBSyxRQUFRLElBQUksRUFBRTtBQUNuQixlQUFLLGVBQWUsS0FBSyxFQUFFLFFBQVEsSUFBSSxPQUFPLEdBQUcsR0FBRyxPQUFPLE1BQU0sSUFBSSxDQUFDO0FBQUEsUUFDeEUsQ0FBQztBQUFBLE1BQ0g7QUFHQSxZQUFNLFFBQVEsS0FBSyxJQUFJLFVBQVUsTUFBTSxLQUFLLElBQUksRUFBRTtBQUNsRCxZQUFNLFFBQVEsS0FBSyxJQUFJLFVBQVUsTUFBTSxLQUFLLElBQUksRUFBRTtBQUNsRCxZQUFNLEtBQUssSUFBSTtBQUNmLFlBQU0sS0FBSyxJQUFJO0FBRWYsWUFBTSxTQUFTLEtBQUssSUFBSSxTQUFTO0FBRWpDLGFBQU8sVUFBVSxRQUFVLElBQUksRUFBRSxnQkFBZ0IsS0FBSyxRQUFRLElBQUksR0FBRyxLQUFLLFFBQVEsSUFBSSxHQUFHLE9BQU8sT0FBTyxFQUFFO0FBRXpHLGFBQU8sVUFBVSxTQUFVLElBQUksRUFBRSxnQkFBZ0IsS0FBSyxRQUFRLEdBQUcsS0FBSyxRQUFRLEdBQUcsT0FBTyxPQUFPLEVBQUU7QUFDakcsYUFBTyxVQUFVLEdBQUcsU0FBVSxDQUFDLEVBQUUsa0JBQWtCLEtBQUssUUFBUSxHQUFHLEtBQUssUUFBUSxHQUFHLE9BQU8sT0FBTyxFQUFFO0FBRW5HLFlBQU0sTUFBTTtBQUNaLGFBQ0csVUFBVSxTQUFVLElBQUksRUFDeEIsZ0JBQWdCLEtBQUssUUFBUSxJQUFJLEtBQUssS0FBSyxRQUFRLElBQUksS0FBSyxRQUFRLE1BQU0sR0FBRyxRQUFRLE1BQU0sR0FBRyxFQUFFO0FBRW5HLFlBQU0sTUFBTSxLQUFLLFFBQVEsSUFBSTtBQUM3QixZQUFNLE1BQU0sS0FBSyxRQUFRLElBQUk7QUFDN0IsWUFBTSxNQUFNLEtBQUssUUFBUSxJQUFJO0FBQzdCLFlBQU0sTUFBTSxLQUFLLFFBQVEsSUFBSTtBQUM3QixhQUFPLFVBQVUsVUFBVSxDQUFDO0FBQzVCLGlCQUFXLENBQUMsSUFBSSxFQUFFLEtBQUs7QUFBQSxRQUNyQixDQUFDLEtBQUssR0FBRztBQUFBLFFBQ1QsQ0FBQyxLQUFLLEdBQUc7QUFBQSxRQUNULENBQUMsS0FBSyxHQUFHO0FBQUEsUUFDVCxDQUFDLEtBQUssR0FBRztBQUFBLE1BQ1gsR0FBRztBQUNELGVBQU8sV0FBVyxJQUFJLElBQUksQ0FBQztBQUFBLE1BQzdCO0FBQ0EsV0FBSyxRQUFRLElBQUksTUFBTTtBQUd2QixZQUFNLE9BQU8sS0FBSyxRQUFRLEtBQUssVUFBVSxLQUFLO0FBQzlDLFlBQU0sVUFBVSxVQUFVLE9BQU87QUFDakMsWUFBTSxNQUFNLEtBQUssUUFBUSxLQUFLLFVBQVUsS0FBSztBQUM3QyxZQUFNLFNBQVMsS0FBSyxJQUFJLE9BQU8sS0FBSyxRQUFRLFVBQVUsS0FBSyxLQUFLLFVBQVUsS0FBSyxJQUFJLFNBQVUsQ0FBQztBQUM5RixhQUFPLGVBQWUsR0FBRyxRQUFRO0FBQ2pDLFlBQU0sS0FBSyxLQUFLLElBQUksTUFBTSxLQUFLLFFBQVEsVUFBVSxLQUFLLEtBQUssZUFBZSxFQUFFLFNBQVMsT0FBTztBQUM1RixXQUFLLFFBQVEsSUFBSSxDQUFDLFFBQVEsRUFBRSxDQUFDO0FBRTdCLFlBQU0sU0FBUyxPQUFPLFVBQVUsS0FBSztBQUNyQyxZQUFNLFlBQVksU0FBUyxVQUFVLEtBQUssUUFBUSxNQUFNO0FBRXhELFlBQU0sUUFBUSxLQUFLLElBQ2hCLEtBQUssUUFBUSxRQUFRLFVBQVUsS0FBSyxLQUFLLG9EQUEwQztBQUFBLFFBQ2xGLFlBQVk7QUFBQSxRQUNaLFVBQVUsVUFBVSxTQUFTO0FBQUEsUUFDN0IsT0FBTztBQUFBLFFBQ1AsZUFBZTtBQUFBLE1BQ2pCLENBQUMsRUFDQSxVQUFVLEdBQUcsR0FBRztBQUVuQixZQUFNLFlBQVksS0FBSyxJQUNwQixLQUFLLFFBQVEsUUFBUSxVQUFVLEtBQUssS0FBSyx3QkFBd0I7QUFBQSxRQUNoRSxZQUFZO0FBQUEsUUFDWixVQUFVLFVBQVUsU0FBUztBQUFBLFFBQzdCLE9BQU87QUFBQSxRQUNQLFFBQVE7QUFBQSxRQUNSLGlCQUFpQjtBQUFBLE1BQ25CLENBQUMsRUFDQSxVQUFVLEdBQUcsR0FBRztBQUNuQixVQUFJLFVBQVUsUUFBUSxXQUFXO0FBQy9CLGtCQUFVLFNBQVMsWUFBWSxVQUFVLEtBQUs7QUFBQSxNQUNoRDtBQUVBLFlBQU0sVUFBVSxLQUFLLElBQ2xCO0FBQUEsUUFDQztBQUFBLFFBQ0EsUUFBUSxVQUFVLEtBQUs7QUFBQSxRQUN2QjtBQUFBLFFBQ0E7QUFBQSxVQUNFLFlBQVk7QUFBQSxVQUNaLFVBQVUsVUFBVSxTQUFTO0FBQUEsVUFDN0IsT0FBTztBQUFBLFVBQ1AsYUFBYTtBQUFBLFVBQ2IsVUFBVSxFQUFFLE9BQU8sVUFBVTtBQUFBLFFBQy9CO0FBQUEsTUFDRixFQUNDLFVBQVUsR0FBRyxDQUFDO0FBRWpCLFdBQUssUUFBUSxJQUFJLENBQUMsT0FBTyxXQUFXLE9BQU8sQ0FBQztBQUc1QyxZQUFNLFFBQVEsTUFBTSxVQUFVLEtBQUs7QUFDbkMsWUFBTSxRQUFxRTtBQUFBLFFBQ3pFLEVBQUUsS0FBSyxZQUFZLE9BQU8sa0JBQWtCLE1BQU0sNEJBQXVCO0FBQUEsUUFDekUsRUFBRSxLQUFLLFNBQVMsT0FBTyxnQkFBZ0IsTUFBTSxpQ0FBdUI7QUFBQSxRQUNwRSxFQUFFLEtBQUssV0FBVyxPQUFPLFdBQVcsTUFBTSwyQkFBc0I7QUFBQSxNQUNsRTtBQUVBLFlBQU0sVUFBVTtBQUNoQixZQUFNLFdBQVcsS0FBSyxPQUFPLFFBQVEsS0FBSyxVQUFVLEtBQUssQ0FBQztBQUMxRCxZQUFNLFdBQVcsVUFBVSxLQUFLO0FBQ2hDLFlBQU0sYUFBYSxNQUFNLFdBQVcsSUFBSSxVQUFVLEtBQUssSUFBSSxXQUFXO0FBRXRFLFlBQU0sUUFBUSxDQUFDLEdBQUcsUUFBUTtBQUN4QixjQUFNLEtBQUssYUFBYSxPQUFPLFdBQVc7QUFDMUMsY0FBTSxhQUFhLEtBQUssaUJBQWlCLEVBQUU7QUFDM0MsY0FBTSxNQUFNLEtBQUssSUFBSSxVQUFVLElBQUksS0FBSztBQUV4QyxjQUFNLE1BQU0sS0FBSyxJQUFJLFNBQVM7QUFDOUIsWUFDRyxVQUFVLGFBQWEsVUFBVyxTQUFVLENBQUMsRUFDN0MsZ0JBQWdCLENBQUMsV0FBVyxHQUFHLENBQUMsV0FBVyxHQUFHLFVBQVUsVUFBVSxFQUFFO0FBQ3ZFLFlBQ0csVUFBVSxhQUFhLElBQUksR0FBRyxhQUFhLFdBQVcsU0FBVSxDQUFDLEVBQ2pFLGtCQUFrQixDQUFDLFdBQVcsR0FBRyxDQUFDLFdBQVcsR0FBRyxVQUFVLFVBQVUsRUFBRTtBQUV6RSxjQUFNLE1BQU0sS0FBSyxJQUNkLEtBQUssR0FBRyxLQUFLLEVBQUUsT0FBTztBQUFBLFVBQ3JCLFlBQVk7QUFBQSxVQUNaLFVBQVUsVUFBVSxTQUFTO0FBQUEsVUFDN0IsT0FBTyxhQUFhLFlBQVk7QUFBQSxRQUNsQyxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLGNBQU0sT0FBTyxLQUFLLElBQ2YsS0FBSyxHQUFHLElBQUksRUFBRSxNQUFNO0FBQUEsVUFDbkIsWUFBWTtBQUFBLFVBQ1osVUFBVSxVQUFVLFNBQVM7QUFBQSxVQUM3QixPQUFPLGFBQWEsWUFBWTtBQUFBLFFBQ2xDLENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsY0FBTSxNQUFNLEtBQUssSUFBSSxLQUFLLEdBQUcsR0FBRyxVQUFVLFFBQVEsRUFBRSxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFDMUYsWUFBSSxHQUFHLGVBQWUsTUFBTTtBQUMxQixnQkFBTSxrQkFBa0I7QUFDeEIsZ0JBQU0sS0FBSyxZQUFZLEdBQUc7QUFDMUIsZUFBSyxlQUFlLEVBQUU7QUFDdEIsc0JBQVksZUFBZSxFQUFFO0FBQzdCLGVBQUssWUFBWTtBQUFBLFFBQ25CLENBQUM7QUFFRCxZQUFJLElBQUksQ0FBQyxLQUFLLEtBQUssTUFBTSxHQUFHLENBQUM7QUFDN0IsYUFBSyxRQUFRLElBQUksR0FBRztBQUFBLE1BQ3RCLENBQUM7QUFHRCxZQUFNLFFBQVEsS0FBSyxRQUFRLEtBQUssVUFBVSxLQUFLO0FBQy9DLFlBQU0sUUFBUSxLQUFLLElBQUksS0FBSyxRQUFRLEVBQUU7QUFDdEMsWUFBTSxRQUFRLFVBQVUsS0FBSztBQUM3QixZQUFNLFVBQVUsS0FBSyxJQUFJLFVBQVUsSUFBSSxLQUFLO0FBRTVDLFlBQU0sUUFBUSxLQUFLLElBQUksU0FBUztBQUNoQyxZQUFNLFVBQVUsU0FBVSxDQUFDLEVBQUUsZ0JBQWdCLENBQUMsUUFBUSxHQUFHLENBQUMsUUFBUSxJQUFJLEdBQUcsT0FBTyxPQUFPLEVBQUU7QUFDekYsWUFBTSxVQUFVLFVBQVUsQ0FBQyxFQUFFLGdCQUFnQixDQUFDLFFBQVEsR0FBRyxDQUFDLFFBQVEsR0FBRyxPQUFPLE9BQU8sRUFBRTtBQUNyRixZQUFNLFVBQVUsR0FBRyxVQUFVLENBQUMsRUFBRSxrQkFBa0IsQ0FBQyxRQUFRLEdBQUcsQ0FBQyxRQUFRLEdBQUcsT0FBTyxPQUFPLEVBQUU7QUFFMUYsWUFBTSxZQUFZLEtBQUssSUFDcEIsS0FBSyxHQUFHLEdBQUcsdUJBQWtCO0FBQUEsUUFDNUIsWUFBWTtBQUFBLFFBQ1osVUFBVSxVQUFVLFNBQVM7QUFBQSxRQUM3QixPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLFlBQU0sVUFBVSxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsT0FBTyxLQUFLLEVBQUUsZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBQ3hGLGNBQVEsR0FBRyxlQUFlLE1BQU0sUUFBUSxTQUFTLElBQUksQ0FBQztBQUN0RCxjQUFRLEdBQUcsY0FBYyxNQUFNLFFBQVEsU0FBUyxDQUFHLENBQUM7QUFDcEQsY0FBUSxHQUFHLGVBQWUsTUFBTTtBQUM5QixnQkFBUSxTQUFTLElBQUk7QUFDckIsYUFBSyxZQUFZO0FBQUEsTUFDbkIsQ0FBQztBQUVELGNBQVEsSUFBSSxDQUFDLE9BQU8sV0FBVyxPQUFPLENBQUM7QUFDdkMsV0FBSyxRQUFRLElBQUksT0FBTztBQUd4QixZQUFNLFVBQVUsS0FBSyxRQUFRLEtBQUssVUFBVSxLQUFLO0FBQ2pELFlBQU0sU0FDSixZQUFZLEtBQUssWUFBWSxJQUN6QixxQkFBcUIsWUFBWSxLQUFLLFNBQVMseUJBQW9CLFlBQVksS0FBSyxxQkFBcUIsS0FDekc7QUFDTixZQUFNLFNBQVMsS0FBSyxJQUNqQixLQUFLLElBQUksU0FBUyxRQUFRO0FBQUEsUUFDekIsWUFBWTtBQUFBLFFBQ1osVUFBVSxVQUFVLFNBQVM7QUFBQSxRQUM3QixPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLFdBQUssUUFBUSxJQUFJLE1BQU07QUFHdkIsWUFBTSxVQUFVLEtBQUssSUFBSSxVQUFVLElBQUksSUFBSSxFQUFFO0FBQzdDLFlBQU0sTUFBTSxLQUFLLElBQUksT0FBTyxHQUFHLEdBQUcsSUFBSSxTQUFVLElBQUksRUFBRSxlQUFlLEdBQUcsT0FBUTtBQUNoRixZQUFNLFFBQVEsS0FBSyxJQUNoQixLQUFLLEdBQUcsR0FBRyxNQUFNLFFBQVEsSUFBSSxRQUFRLE9BQU87QUFBQSxRQUMzQyxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPLE1BQU0sUUFBUSxJQUFJLFlBQVk7QUFBQSxNQUN2QyxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLFlBQU0sT0FBTyxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsSUFBSSxFQUFFLEVBQUUsZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBQy9FLFdBQUssR0FBRyxlQUFlLE1BQU07QUFDM0IsY0FBTSxrQkFBa0I7QUFDeEIsY0FBTSxXQUFXLE1BQU0sV0FBVztBQUNsQyxhQUFLLFlBQVksU0FBUyxRQUFRO0FBQ2xDLGNBQU0sUUFBUSxXQUFXLFFBQVEsS0FBSztBQUN0QyxjQUFNLFNBQVMsV0FBVyxZQUFZLFNBQVM7QUFBQSxNQUNqRCxDQUFDO0FBQ0QsY0FBUSxJQUFJLENBQUMsS0FBSyxPQUFPLElBQUksQ0FBQztBQUM5QixXQUFLLFFBQVEsSUFBSSxPQUFPO0FBQUEsSUFDMUI7QUFBQSxJQUVPLFlBQVksY0FBcUM7QUFDdEQsVUFBSSxLQUFLLFNBQVU7QUFDbkIsV0FBSyxXQUFXO0FBQ2hCLFVBQUksY0FBYztBQUNoQixhQUFLLGVBQWU7QUFDcEIsb0JBQVksZUFBZTtBQUFBLE1BQzdCO0FBQ0EsWUFBTSxrQkFBa0I7QUFDeEIsWUFBTSxLQUFLLGdCQUFnQixHQUFHO0FBQzlCLFdBQUssTUFBTSxNQUFNLGlCQUFpQixFQUFFLE1BQU0sS0FBSyxhQUFhLENBQUM7QUFBQSxJQUMvRDtBQUFBLElBRUEsT0FBTyxPQUFlLE9BQXFCO0FBQ3pDLFlBQU0sS0FBSyxLQUFLLElBQUksT0FBTyxFQUFFLElBQUk7QUFDakMsV0FBSyxXQUFXO0FBQ2hCLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFDckIsWUFBTSxJQUFJLEtBQUssTUFBTTtBQUVyQixpQkFBVyxLQUFLLEtBQUssZUFBZTtBQUNsQyxVQUFFLEVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDaEIsVUFBRSxFQUFFLEtBQUssRUFBRSxLQUFLO0FBQ2hCLFlBQUksRUFBRSxFQUFFLElBQUksSUFBSSxHQUFJLEdBQUUsRUFBRSxJQUFJO0FBQzVCLFlBQUksRUFBRSxFQUFFLElBQUksSUFBSSxHQUFJLEdBQUUsRUFBRSxJQUFJO0FBQUEsTUFDOUI7QUFFQSxpQkFBVyxNQUFNLEtBQUssZ0JBQWdCO0FBQ3BDLFdBQUcsT0FBTyxJQUFJLEdBQUcsUUFBUSxLQUFLLElBQUksS0FBSyxVQUFVLE1BQU0sR0FBRyxLQUFLLElBQUk7QUFBQSxNQUNyRTtBQUFBLElBQ0Y7QUFBQSxFQUNGOzs7QUN4V0EsTUFBQUMsaUJBQW1COzs7QUNFbkIsV0FBUyxRQUFRLEtBQWEsS0FBcUI7QUFDakQsV0FBTyxLQUFLLE1BQU0sS0FBSyxPQUFPLEtBQUssTUFBTSxNQUFNLEVBQUUsSUFBSTtBQUFBLEVBQ3ZEO0FBRUEsV0FBUyxVQUNQLElBQ0EsU0FDQSxZQUNBLFVBQ0EsT0FDQSxNQUNrQjtBQUNsQixXQUFPO0FBQUEsTUFDTDtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQSxZQUFZLFVBQVU7QUFBQSxNQUN0QjtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFLQSxXQUFTLFNBQVMsSUFBWSxVQUFxQztBQUNqRSxRQUFJLE9BQU8sR0FBRztBQUVaLFlBQU1DLFFBQU8sUUFBUSxHQUFHLENBQUM7QUFDekIsWUFBTUMsUUFBTyxRQUFRLEdBQUdELFFBQU8sQ0FBQztBQUNoQyxZQUFNRSxRQUFPLFFBQVEsR0FBRyxDQUFDO0FBQ3pCLFlBQU1DLFFBQU8sUUFBUUQsUUFBTyxHQUFHLENBQUM7QUFDaEMsWUFBTSxVQUFVRixRQUFPLEtBQUtFO0FBQzVCLFlBQU0sYUFBYUQsUUFBTyxLQUFLRTtBQUMvQixhQUFPLFVBQVUsSUFBSSxTQUFTLFlBQVksVUFBVSxlQUFlLENBQUM7QUFBQSxJQUN0RTtBQUVBLFVBQU0sT0FBTyxRQUFRLEdBQUcsQ0FBQztBQUN6QixVQUFNLE9BQU8sUUFBUSxHQUFHLE9BQU8sQ0FBQztBQUNoQyxVQUFNLE9BQU8sUUFBUSxHQUFHLENBQUM7QUFDekIsVUFBTSxPQUFPLFFBQVEsR0FBRyxPQUFPLENBQUM7QUFDaEMsVUFBTSxPQUFPLFFBQVEsR0FBRyxDQUFDO0FBQ3pCLFVBQU0sT0FBTyxRQUFRLE9BQU8sR0FBRyxDQUFDO0FBQ2hDLFdBQU87QUFBQSxNQUNMO0FBQUEsTUFDQSxPQUFPLE1BQU0sT0FBTyxLQUFLO0FBQUEsTUFDekIsT0FBTyxNQUFNLE9BQU8sS0FBSztBQUFBLE1BQ3pCO0FBQUEsTUFDQTtBQUFBLE1BQ0E7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUtBLFdBQVMsU0FBUyxJQUFZLFVBQXFDO0FBQ2pFLFVBQU0sT0FBTyxRQUFRLEdBQUcsQ0FBQztBQUN6QixVQUFNLE9BQU8sUUFBUSxHQUFHLE9BQU8sQ0FBQztBQUNoQyxVQUFNLE9BQU8sUUFBUSxHQUFHLENBQUM7QUFDekIsVUFBTSxPQUFPLFFBQVEsT0FBTyxHQUFHLENBQUM7QUFDaEMsVUFBTSxPQUFPLFFBQVEsR0FBRyxDQUFDO0FBQ3pCLFVBQU0sT0FBTyxRQUFRLE9BQU8sR0FBRyxDQUFDO0FBQ2hDLFVBQU0sU0FBUyxDQUFDLGdCQUFnQixlQUFlLGtCQUFrQixjQUFjO0FBQy9FLFdBQU87QUFBQSxNQUNMO0FBQUEsTUFDQSxPQUFPLE1BQU0sT0FBTyxLQUFLO0FBQUEsTUFDekIsT0FBTyxNQUFNLE9BQU8sS0FBSztBQUFBLE1BQ3pCO0FBQUEsTUFDQSxPQUFPLEtBQUssT0FBTyxNQUFNO0FBQUEsTUFDekI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUtBLFdBQVMsbUJBQW1CLElBQVksVUFBcUM7QUFDM0UsVUFBTSxPQUFPLFFBQVEsR0FBRyxDQUFDO0FBQ3pCLFVBQU0sT0FBTyxRQUFRLEdBQUcsT0FBTyxDQUFDO0FBQ2hDLFVBQU0sT0FBTztBQUNiLFVBQU0sT0FBTyxRQUFRLEdBQUcsQ0FBQztBQUN6QixVQUFNLE9BQU8sS0FBSyxNQUFNLElBQUksSUFBSSxRQUFRLEdBQUcsQ0FBQztBQUM1QyxVQUFNLE9BQU8sUUFBUSxPQUFPLEdBQUcsQ0FBQztBQUNoQyxVQUFNLFNBQVMsQ0FBQyxrQkFBa0IsaUJBQWlCLGlCQUFpQixnQkFBZ0I7QUFDcEYsV0FBTztBQUFBLE1BQ0w7QUFBQSxNQUNBLE9BQU8sTUFBTSxPQUFPLEtBQUs7QUFBQSxNQUN6QixPQUFPLE1BQU0sT0FBTyxLQUFLO0FBQUEsTUFDekI7QUFBQSxNQUNBLE9BQU8sS0FBSyxPQUFPLE1BQU07QUFBQSxNQUN6QjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRU8sV0FBUyxvQkFBb0IsTUFBMEM7QUFDNUUsVUFBTSxTQUE2QixDQUFDO0FBQ3BDLFFBQUksU0FBUyxTQUFTO0FBQ3BCLGVBQVMsSUFBSSxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQzNCLGNBQU0sV0FBVyxNQUFNLEtBQUssTUFBTSxLQUFLLE1BQU07QUFDN0MsZUFBTyxLQUFLLG1CQUFtQixHQUFHLFFBQVEsQ0FBQztBQUFBLE1BQzdDO0FBQ0EsYUFBTztBQUFBLElBQ1Q7QUFFQSxRQUFJLFNBQVMsV0FBVztBQUN0QixhQUFPLEtBQUssU0FBUyxHQUFHLEtBQUssQ0FBQztBQUM5QixhQUFPLEtBQUssU0FBUyxHQUFHLEtBQUssQ0FBQztBQUM5QixhQUFPLEtBQUssU0FBUyxHQUFHLEtBQUssQ0FBQztBQUM5QixhQUFPLEtBQUssU0FBUyxHQUFHLEtBQUssQ0FBQztBQUM5QixhQUFPLEtBQUssbUJBQW1CLEdBQUcsS0FBSyxDQUFDO0FBQ3hDLGFBQU8sS0FBSyxtQkFBbUIsR0FBRyxLQUFLLENBQUM7QUFDeEMsYUFBTztBQUFBLElBQ1Q7QUFNQSxXQUFPLEtBQUssU0FBUyxHQUFHLEtBQUssQ0FBQztBQUM5QixXQUFPLEtBQUssU0FBUyxHQUFHLEtBQUssQ0FBQztBQUM5QixXQUFPLEtBQUssU0FBUyxHQUFHLElBQUksQ0FBQztBQUM3QixXQUFPLEtBQUssU0FBUyxHQUFHLEtBQUssQ0FBQztBQUM5QixXQUFPLEtBQUssU0FBUyxHQUFHLEtBQUssQ0FBQztBQUM5QixXQUFPLEtBQUssbUJBQW1CLEdBQUcsSUFBSSxDQUFDO0FBQ3ZDLFdBQU8sS0FBSyxtQkFBbUIsR0FBRyxLQUFLLENBQUM7QUFDeEMsV0FBTyxLQUFLLG1CQUFtQixHQUFHLElBQUksQ0FBQztBQUN2QyxXQUFPO0FBQUEsRUFDVDtBQUVPLFdBQVMsWUFBWSxHQUFxQztBQUMvRCxVQUFNLElBQUksS0FBSyxNQUFNLElBQUksR0FBRyxJQUFJO0FBQ2hDLFVBQU0sSUFBSSxLQUFLLE1BQU0sSUFBSSxFQUFFLElBQUk7QUFDL0IsVUFBTSxJQUFJLElBQUk7QUFDZCxXQUFPLENBQUMsR0FBRyxHQUFHLENBQUM7QUFBQSxFQUNqQjs7O0FEdkhBLE1BQU0sWUFBWSxDQUFDLFlBQVksUUFBUSxNQUFNO0FBQzdDLE1BQU0sWUFBWSxDQUFDLE9BQU8sTUFBTSxHQUFHO0FBQ25DLE1BQU0sYUFBYSxDQUFDLGtCQUFrQixXQUFXLFdBQVc7QUFDNUQsTUFBTSxtQkFBbUI7QUFFbEIsTUFBTSxnQkFBTixjQUE0QixlQUFBQyxRQUFPLE1BQU07QUFBQSxJQUN0QyxPQUF1QjtBQUFBLElBQ3ZCLFNBQTZCLENBQUM7QUFBQSxJQUM5QixhQUFhO0FBQUE7QUFBQSxJQUdiLGdCQUEwQyxDQUFDLEdBQUcsR0FBRyxDQUFDO0FBQUEsSUFDbEQsWUFBc0MsQ0FBQyxHQUFHLEdBQUcsQ0FBQztBQUFBLElBQzlDLGVBQXlDLENBQUMsR0FBRyxHQUFHLENBQUM7QUFBQSxJQUNqRCxlQUF5QyxDQUFDLEdBQUcsR0FBRyxDQUFDO0FBQUEsSUFDakQsZ0JBQTZDLENBQUMsT0FBTyxPQUFPLEtBQUs7QUFBQSxJQUNqRSxhQUEwQyxDQUFDLE9BQU8sT0FBTyxLQUFLO0FBQUEsSUFDOUQsWUFBdUI7QUFBQTtBQUFBLElBR3ZCLFFBQVE7QUFBQSxJQUNSLFNBQVM7QUFBQSxJQUNULGFBQWE7QUFBQSxJQUNiLGNBQWM7QUFBQSxJQUNkLG1CQUFtQjtBQUFBLElBQ25CLFdBQVc7QUFBQSxJQUNYLGdCQUFnQjtBQUFBLElBQ2hCLGVBQWU7QUFBQSxJQUNmLGFBQWE7QUFBQSxJQUNiLHFCQUFxQjtBQUFBLElBQ3JCLGlCQUFpQjtBQUFBO0FBQUEsSUFHakIsYUFBYTtBQUFBLElBQ2IsZUFBZTtBQUFBLElBQ2YsZUFBZTtBQUFBLElBQ2YsWUFBWTtBQUFBO0FBQUEsSUFHWixnQkFBOEI7QUFBQSxJQUM5QixZQUE2QztBQUFBLElBQzdDLFdBQStDO0FBQUEsSUFDL0MsaUJBQWlCLElBQUksZUFBQUEsUUFBTyxLQUFLLFVBQVUsR0FBRyxHQUFHLEtBQUssR0FBRztBQUFBLElBQ3pELFdBQXdDO0FBQUEsTUFDOUMsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsS0FBSyxNQUFNLEdBQUcsTUFBTSxLQUFLLE1BQU0sR0FBRyxNQUFNLElBQUksTUFBTSxHQUFHLE1BQU0sSUFBSTtBQUFBLE1BQ2hGLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEtBQUssTUFBTSxHQUFHLE1BQU0sS0FBSyxNQUFNLEdBQUcsTUFBTSxJQUFJLE1BQU0sR0FBRyxNQUFNLElBQUk7QUFBQSxNQUNoRixFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxLQUFLLE1BQU0sR0FBRyxNQUFNLEtBQUssTUFBTSxHQUFHLE1BQU0sSUFBSSxNQUFNLEdBQUcsTUFBTSxJQUFJO0FBQUEsSUFDbEY7QUFBQTtBQUFBLElBR1E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQUdBLG1CQUF1RDtBQUFBLElBQ3ZELG1CQUFtQixFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxLQUFLLEdBQUcsR0FBRztBQUFBLElBQy9DLHFCQUFxRDtBQUFBLElBQ3JELGlCQUFrRDtBQUFBLElBQ2xELGVBQW1EO0FBQUEsSUFDbkQsZ0JBQXNELENBQUMsTUFBTSxNQUFNLElBQUk7QUFBQSxJQUN2RSxtQkFBb0YsQ0FBQztBQUFBLElBQ3JGLG1CQUFtRDtBQUFBLElBQ25ELGlCQUFxRDtBQUFBLElBQ3JELG1CQUFtQixFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxLQUFLLEdBQUcsR0FBRztBQUFBLElBQy9DLGNBQTRFLENBQUM7QUFBQSxJQUU3RSxnQkFBZ0I7QUFBQSxJQUNoQixhQUFnRDtBQUFBLElBQ2hELFVBQVU7QUFBQSxJQUNWLGNBQWM7QUFBQSxJQUV0QixjQUFjO0FBQ1osWUFBTSxlQUFlO0FBQUEsSUFDdkI7QUFBQSxJQUVBLEtBQUssTUFBd0M7QUFDM0MsV0FBSyxPQUFPLE1BQU0sUUFBUSxZQUFZLGdCQUFnQjtBQUN0RCxrQkFBWSxlQUFlLEtBQUs7QUFDaEMsV0FBSyxTQUFTLG9CQUFvQixLQUFLLElBQUk7QUFDM0MsV0FBSyxhQUFhO0FBQ2xCLFdBQUssUUFBUTtBQUNiLFdBQUssU0FBUztBQUNkLFdBQUssYUFBYTtBQUNsQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxXQUFXO0FBQ2hCLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssZUFBZTtBQUNwQixXQUFLLHFCQUFxQjtBQUMxQixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLGFBQWE7QUFDbEIsV0FBSyxlQUFlO0FBQ3BCLFdBQUssZUFBZTtBQUNwQixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLFlBQVk7QUFDakIsV0FBSyxXQUFXO0FBQ2hCLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUsscUJBQXFCO0FBQzFCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssZUFBZTtBQUNwQixXQUFLLGdCQUFnQixDQUFDLE1BQU0sTUFBTSxJQUFJO0FBQ3RDLFdBQUssbUJBQW1CLENBQUM7QUFDekIsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxjQUFjLENBQUM7QUFDcEIsV0FBSyxVQUFVO0FBQ2YsV0FBSyxjQUFjO0FBQUEsSUFDckI7QUFBQSxJQUVBLFNBQWU7QUFDYixZQUFNLE9BQU8sSUFBSTtBQUNqQixrQkFBWSxVQUFVLFNBQVM7QUFFL0IsV0FBSyxLQUFLLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxhQUFhLEVBQUUsVUFBVSxHQUFHO0FBQzNELFdBQUssYUFBYSxLQUFLLElBQUksVUFBVSxHQUFHLENBQUM7QUFDekMsV0FBSyxXQUFXLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQztBQUN2QyxXQUFLLFlBQVksS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBQ3hDLFdBQUssVUFBVSxLQUFLLElBQUksVUFBVSxHQUFHLENBQUM7QUFFdEMsV0FBSyxVQUFVLENBQUM7QUFHaEIsWUFBTSxnQkFBZ0IsQ0FBQyxZQUFrQztBQUN2RCxZQUFJLEtBQUssa0JBQWtCLFFBQVEsQ0FBQyxLQUFLLFVBQVc7QUFDcEQsYUFBSyxVQUFVLFlBQVksUUFBUSxHQUFHLFFBQVEsQ0FBQztBQUMvQyxhQUFLLGFBQWEsUUFBUSxHQUFHLFFBQVEsQ0FBQztBQUN0QyxhQUFLLDZCQUE2QixRQUFRLEdBQUcsUUFBUSxDQUFDO0FBQUEsTUFDeEQ7QUFFQSxZQUFNLGNBQWMsQ0FBQyxZQUFrQztBQUNyRCxZQUFJLEtBQUssa0JBQWtCLEtBQU07QUFDakMsY0FBTSxNQUFNLEtBQUs7QUFDakIsY0FBTSxhQUFhLGVBQUFBLFFBQU8sS0FBSyxVQUFVO0FBQUEsVUFDdkMsS0FBSywwQkFBMEI7QUFBQSxVQUMvQixRQUFRO0FBQUEsVUFDUixRQUFRO0FBQUEsUUFDVjtBQUNBLGFBQUssUUFBUTtBQUNiLFlBQUksWUFBWTtBQUNkLGVBQUssY0FBYyxHQUFHO0FBQUEsUUFDeEIsT0FBTztBQUNMLGdCQUFNLEtBQUssa0JBQWtCLE1BQU0sR0FBRztBQUFBLFFBQ3hDO0FBQUEsTUFDRjtBQUVBLFdBQUssTUFBTSxHQUFHLGVBQWUsYUFBYTtBQUMxQyxXQUFLLE1BQU0sR0FBRyxhQUFhLFdBQVc7QUFDdEMsV0FBSyxNQUFNLEdBQUcsb0JBQW9CLFdBQVc7QUFHN0MsWUFBTSxZQUFZLENBQUMsTUFBcUI7QUFDdEMsWUFBSSxLQUFLLHNCQUFzQixLQUFLLGVBQWdCO0FBQ3BELFlBQUksRUFBRSxPQUFPLE9BQU8sRUFBRSxPQUFPLEtBQUs7QUFDaEMsZ0JBQU0sTUFBTSxTQUFTLEVBQUUsS0FBSyxFQUFFO0FBQzlCLGVBQUssY0FBYyxLQUFLLFdBQVcsR0FBRztBQUFBLFFBQ3hDLFdBQVcsRUFBRSxTQUFTLGFBQWEsRUFBRSxTQUFTLFNBQVM7QUFDckQsZUFBSyxrQkFBa0IsQ0FBQztBQUFBLFFBQzFCLFdBQVcsRUFBRSxTQUFTLGVBQWUsRUFBRSxTQUFTLFNBQVM7QUFDdkQsZUFBSyxrQkFBa0IsRUFBRTtBQUFBLFFBQzNCLFdBQVcsRUFBRSxTQUFTLFNBQVM7QUFDN0IsWUFBRSxlQUFlO0FBQ2pCLGVBQUssb0JBQW9CO0FBQUEsUUFDM0IsV0FBVyxFQUFFLFNBQVMsUUFBUTtBQUM1QixlQUFLLG1CQUFtQjtBQUFBLFFBQzFCLFdBQVcsRUFBRSxTQUFTLFNBQVM7QUFDN0IsWUFBRSxlQUFlO0FBQ2pCLGNBQUksS0FBSyxZQUFZO0FBQ25CLGlCQUFLLGdCQUFnQjtBQUFBLFVBQ3ZCLE9BQU87QUFDTCxpQkFBSyxvQkFBb0I7QUFBQSxVQUMzQjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQ0EsV0FBSyxNQUFNLFVBQVUsR0FBRyxXQUFXLFNBQVM7QUFFNUMsWUFBTSxXQUFXLE1BQU07QUFDckIsWUFBSSxDQUFDLEtBQUssTUFBTSxTQUFTLGVBQWUsRUFBRztBQUMzQyxhQUFLLFVBQVU7QUFBQSxNQUNqQjtBQUNBLFdBQUssTUFBTSxHQUFHLFVBQVUsUUFBUTtBQUVoQyxXQUFLLE9BQU8sS0FBSyxZQUFZLE1BQU07QUFDakMsYUFBSyxNQUFNLElBQUksVUFBVSxRQUFRO0FBQ2pDLGFBQUssTUFBTSxJQUFJLGVBQWUsYUFBYTtBQUMzQyxhQUFLLE1BQU0sSUFBSSxhQUFhLFdBQVc7QUFDdkMsYUFBSyxNQUFNLElBQUksb0JBQW9CLFdBQVc7QUFDOUMsYUFBSyxNQUFNLFVBQVUsSUFBSSxXQUFXLFNBQVM7QUFDN0MsYUFBSyxRQUFRO0FBQUEsTUFDZixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsa0JBQW9DO0FBQzFDLGFBQU8sS0FBSyxPQUFPLEtBQUssSUFBSSxLQUFLLFlBQVksS0FBSyxPQUFPLFNBQVMsQ0FBQyxDQUFDO0FBQUEsSUFDdEU7QUFBQSxJQUVRLFVBQVUsS0FBbUI7QUFDbkMsV0FBSyxhQUFhO0FBQ2xCLFlBQU0sUUFBUSxLQUFLLGdCQUFnQjtBQUNuQyxZQUFNLE1BQU0sWUFBWSxNQUFNLE9BQU87QUFDckMsWUFBTSxNQUFNLFlBQVksTUFBTSxVQUFVO0FBRXhDLFdBQUssZ0JBQWdCLENBQUMsSUFBSSxDQUFDLEdBQUcsSUFBSSxDQUFDLEdBQUcsSUFBSSxDQUFDLENBQUM7QUFDNUMsV0FBSyxZQUFZLENBQUMsSUFBSSxDQUFDLEdBQUcsSUFBSSxDQUFDLEdBQUcsSUFBSSxDQUFDLENBQUM7QUFDeEMsV0FBSyxlQUFlLENBQUMsSUFBSSxDQUFDLEdBQUcsSUFBSSxDQUFDLEdBQUcsSUFBSSxDQUFDLENBQUM7QUFDM0MsV0FBSyxlQUFlLENBQUMsR0FBRyxHQUFHLENBQUM7QUFDNUIsV0FBSyxnQkFBZ0IsQ0FBQyxPQUFPLE9BQU8sS0FBSztBQUN6QyxXQUFLLGFBQWEsQ0FBQyxPQUFPLE9BQU8sS0FBSztBQUN0QyxXQUFLLFlBQVk7QUFDakIsV0FBSyxhQUFhO0FBQ2xCLFdBQUsscUJBQXFCO0FBQzFCLFdBQUssYUFBYTtBQUNsQixXQUFLLGVBQWU7QUFDcEIsV0FBSyxlQUFlLEtBQUssU0FBUyxZQUFZLE9BQU8sT0FBTyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxRQUFRLEdBQUcsRUFBRSxJQUFJO0FBQzdGLFdBQUssaUJBQWlCO0FBRXRCLFdBQUsscUJBQXFCO0FBQzFCLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssVUFBVTtBQUFBLElBQ2pCO0FBQUEsSUFFUSxrQkFBd0I7QUFDOUIsWUFBTSxLQUFLLFlBQVk7QUFDdkIsU0FBRyxTQUFTO0FBQ1osU0FBRyxRQUFRLEtBQUs7QUFDaEIsU0FBRyxRQUFRO0FBQ1gsU0FBRyxhQUFhLEtBQUs7QUFDckIsU0FBRyxjQUFjLEtBQUssT0FBTztBQUM3QixTQUFHLFlBQVksS0FBSztBQUNwQixTQUFHLFlBQVksQ0FBQyxLQUFLLFVBQVUsQ0FBQyxHQUFHLEtBQUssVUFBVSxDQUFDLEdBQUcsS0FBSyxVQUFVLENBQUMsQ0FBQztBQUN2RSxTQUFHLGVBQWUsQ0FBQyxLQUFLLGFBQWEsQ0FBQyxHQUFHLEtBQUssYUFBYSxDQUFDLEdBQUcsS0FBSyxhQUFhLENBQUMsQ0FBQztBQUNuRixTQUFHLGVBQWU7QUFBQSxRQUNoQixLQUFLLGNBQWMsQ0FBQyxLQUFLLEtBQUssV0FBVyxDQUFDLElBQUksS0FBSyxhQUFhLENBQUMsSUFBSTtBQUFBLFFBQ3JFLEtBQUssY0FBYyxDQUFDLEtBQUssS0FBSyxXQUFXLENBQUMsSUFBSSxLQUFLLGFBQWEsQ0FBQyxJQUFJO0FBQUEsUUFDckUsS0FBSyxjQUFjLENBQUMsS0FBSyxLQUFLLFdBQVcsQ0FBQyxJQUFJLEtBQUssYUFBYSxDQUFDLElBQUk7QUFBQSxNQUN2RTtBQUNBLFNBQUcsYUFBYSxDQUFDLEtBQUssV0FBVyxDQUFDLEdBQUcsS0FBSyxXQUFXLENBQUMsR0FBRyxLQUFLLFdBQVcsQ0FBQyxDQUFDO0FBQzNFLFNBQUcsYUFBYSxLQUFLO0FBQ3JCLFNBQUcsU0FBUyxLQUFLO0FBQ2pCLFNBQUcsZ0JBQWdCLEtBQUs7QUFDeEIsU0FBRyxlQUFlLEtBQUs7QUFDdkIsU0FBRyxPQUFPLEtBQUs7QUFDZixTQUFHLFNBQVM7QUFBQSxRQUNWLEdBQUcsS0FBSyxNQUFNLEtBQUssU0FBUyxLQUFLLFNBQVMsRUFBRSxDQUFDO0FBQUEsUUFDN0MsR0FBRyxLQUFLLE1BQU0sS0FBSyxTQUFTLEtBQUssU0FBUyxFQUFFLElBQUk7QUFBQSxRQUNoRCxPQUFPLEtBQUs7QUFBQSxRQUNaLFFBQVEsS0FBSztBQUFBLE1BQ2Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxrQkFBa0IsS0FBeUI7QUFDakQsYUFBTyxDQUFDLEtBQUssV0FBVyxHQUFHLEtBQUssS0FBSyxVQUFVLEdBQUcsSUFBSSxLQUFLLGFBQWEsR0FBRztBQUFBLElBQzdFO0FBQUEsSUFFUSxxQkFBcUIsV0FBb0IsTUFBZ0Q7QUFDL0YsVUFBSSxXQUFXO0FBQ2IsYUFBSyxnQkFBZ0I7QUFDckIsYUFBSyxhQUFhLFFBQVE7QUFBQSxNQUM1QixXQUFXLEtBQUssWUFBWTtBQUMxQixhQUFLLGdCQUFnQjtBQUNyQixhQUFLLGFBQWE7QUFBQSxNQUNwQixPQUFPO0FBQ0wsY0FBTSxNQUFNLEtBQUs7QUFDakIsY0FBTSxNQUFNLEtBQUssVUFBVSxHQUFHO0FBQzlCLGNBQU0sTUFBTSxLQUFLLGFBQWEsR0FBRztBQUNqQyxjQUFNLFVBQVUsVUFBVSxHQUFHO0FBQzdCLFlBQUksTUFBTSxLQUFLO0FBQ2IsY0FBSSxRQUFRLEtBQUssS0FBSyxVQUFVLENBQUMsTUFBTSxHQUFHO0FBQ3hDLGlCQUFLLGdCQUFnQjtBQUFBLFVBQ3ZCLE9BQU87QUFDTCxrQkFBTSxRQUFRLFFBQVEsSUFBSSxZQUFZO0FBQ3RDLGtCQUFNLE9BQU8sZ0JBQWdCLElBQUksNEJBQTRCO0FBQzdELGlCQUFLLGdCQUFnQixHQUFHLE9BQU8sS0FBSyxHQUFHLE1BQU0sR0FBRyxLQUFLLElBQUksSUFBSSxLQUFLO0FBQUEsVUFDcEU7QUFDQSxlQUFLLGFBQWE7QUFBQSxRQUNwQixPQUFPO0FBQ0wsZ0JBQU0sUUFBUSxLQUFLLGdCQUFnQjtBQUNuQyxnQkFBTSxTQUFTLE1BQU0sV0FBVyxlQUFlO0FBQy9DLGVBQUssZ0JBQWdCLEdBQUcsTUFBTSxHQUFHLE9BQU8sS0FBSyxHQUFHLFdBQU0sR0FBRztBQUN6RCxlQUFLLGFBQWE7QUFBQSxRQUNwQjtBQUFBLE1BQ0Y7QUFDQSxXQUFLLG9CQUFvQjtBQUFBLElBQzNCO0FBQUEsSUFFUSxzQkFBNEI7QUFDbEMsVUFBSSxDQUFDLEtBQUssb0JBQW9CLENBQUMsS0FBSyxpQkFBaUIsU0FBUyxDQUFDLEtBQUssa0JBQWtCLENBQUMsS0FBSyxlQUFlLE9BQU87QUFDaEg7QUFBQSxNQUNGO0FBQ0EsV0FBSyxpQkFBaUIsUUFBUSxLQUFLLGFBQWE7QUFDaEQsWUFBTSxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUUsSUFBSSxLQUFLO0FBQzVCLFdBQUssZUFBZSxNQUFNO0FBQzFCLFlBQU0sVUFBVTtBQUFBLFFBQ2QsTUFBTTtBQUFBLFFBQ04sTUFBTTtBQUFBLFFBQ04sTUFBTTtBQUFBLFFBQ04sTUFBTTtBQUFBLE1BQ1I7QUFDQSxZQUFNLFlBQVk7QUFBQSxRQUNoQixNQUFNO0FBQUEsUUFDTixNQUFNO0FBQUEsUUFDTixNQUFNO0FBQUEsUUFDTixNQUFNO0FBQUEsTUFDUjtBQUNBLFdBQUssZUFBZSxVQUFVLFFBQVEsS0FBSyxVQUFVLEdBQUcsSUFBSSxFQUFFLGdCQUFnQixHQUFHLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFDNUYsV0FBSyxlQUFlLFVBQVUsR0FBRyxVQUFVLEtBQUssVUFBVSxHQUFHLENBQUMsRUFBRSxrQkFBa0IsR0FBRyxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsSUFDbEc7QUFBQTtBQUFBO0FBQUE7QUFBQTtBQUFBO0FBQUE7QUFBQSxJQVNPLGNBQWMsV0FBMkI7QUFDOUMsVUFBSSxLQUFLLHNCQUFzQixLQUFLLGVBQWdCLFFBQU87QUFFM0QsVUFBSSxLQUFLLFdBQVcsU0FBUyxHQUFHO0FBQzlCLGNBQU0sS0FBSyxrQkFBa0IsR0FBRztBQUNoQyxhQUFLLHFCQUFxQixxREFBcUQsTUFBTTtBQUNyRixlQUFPO0FBQUEsTUFDVDtBQUVBLFVBQUksS0FBSyxVQUFVLFNBQVMsS0FBSyxHQUFHO0FBQ2xDLGNBQU0sS0FBSyxrQkFBa0IsR0FBRztBQUNoQyxZQUFJLGNBQWMsS0FBSyxLQUFLLFVBQVUsQ0FBQyxJQUFJLEdBQUc7QUFDNUMsZUFBSyxxQkFBcUIscURBQXFELE1BQU07QUFDckYsZUFBSyxZQUFZLEdBQUcsUUFBUTtBQUFBLFFBQzlCLE9BQU87QUFDTCxlQUFLLHFCQUFxQixNQUFNLFVBQVUsU0FBUyxDQUFDLG9CQUFvQixNQUFNO0FBQUEsUUFDaEY7QUFDQSxlQUFPO0FBQUEsTUFDVDtBQUVBLFlBQU0sWUFBYSxZQUFZO0FBQy9CLFVBQUksS0FBSyxXQUFXLFNBQVMsR0FBRztBQUM5QixjQUFNLEtBQUssa0JBQWtCLEdBQUc7QUFDaEMsYUFBSyxxQkFBcUIsR0FBRyxVQUFVLFNBQVMsQ0FBQyx1QkFBdUIsTUFBTTtBQUM5RSxlQUFPO0FBQUEsTUFDVDtBQUdBLFdBQUssVUFBVSxTQUFTLEtBQUs7QUFDN0IsV0FBSyxVQUFVLFNBQVMsS0FBSztBQUM3QixXQUFLLG9CQUFvQjtBQUV6QixZQUFNLEtBQUssc0JBQXNCLElBQUk7QUFDckMsV0FBSyxzQkFBc0IsV0FBVyxTQUFTO0FBQy9DLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUsscUJBQXFCO0FBQzFCLFdBQUssVUFBVTtBQUNmLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFUSxxQkFBOEI7QUFDcEMsVUFBSSxLQUFLLGNBQWMsR0FBRztBQUN4QixZQUFJLEtBQUssVUFBVSxDQUFDLElBQUksRUFBRyxRQUFPLEtBQUssY0FBYyxDQUFDO0FBQ3RELFlBQUksS0FBSyxVQUFVLENBQUMsSUFBSSxFQUFHLFFBQU8sS0FBSyxjQUFjLENBQUM7QUFBQSxNQUN4RCxXQUFXLEtBQUssY0FBYyxHQUFHO0FBQy9CLFlBQUksS0FBSyxVQUFVLENBQUMsSUFBSSxFQUFHLFFBQU8sS0FBSyxjQUFjLENBQUM7QUFBQSxNQUN4RDtBQUNBLFlBQU0sS0FBSyxrQkFBa0IsR0FBRztBQUNoQyxhQUFPO0FBQUEsSUFDVDtBQUFBLElBRU8sY0FBYyxLQUFnQixPQUFxQjtBQUN4RCxVQUFJLEtBQUssc0JBQXNCLEtBQUssa0JBQWtCLEtBQUssV0FBVyxHQUFHLEVBQUc7QUFDNUUsVUFBSSxRQUFRLEtBQUssVUFBVztBQUM1QixZQUFNLFdBQVksS0FBSyxNQUFNLEtBQUssSUFBSSxLQUFNLE1BQU07QUFDbEQsV0FBSyxhQUFhLEdBQUcsSUFBSTtBQUN6QixXQUFLLGNBQWMsR0FBRyxJQUFJO0FBQzFCLFlBQU0sS0FBSyxZQUFZLElBQUk7QUFDM0IsV0FBSyxnQkFBZ0I7QUFDckIsV0FBSyxVQUFVO0FBQUEsSUFDakI7QUFBQSxJQUVPLGtCQUFrQixPQUFxQjtBQUM1QyxVQUFJLEtBQUssc0JBQXNCLEtBQUssZUFBZ0I7QUFDcEQsWUFBTSxNQUFNLEtBQUs7QUFDakIsWUFBTSxTQUFTLEtBQUssYUFBYSxHQUFHLElBQUksU0FBUyxLQUFLLE1BQU07QUFDNUQsV0FBSyxjQUFjLEtBQUssSUFBSTtBQUFBLElBQzlCO0FBQUEsSUFFTyxzQkFBK0I7QUFDcEMsVUFBSSxLQUFLLHNCQUFzQixLQUFLLGVBQWdCLFFBQU87QUFDM0QsWUFBTSxNQUFNLEtBQUs7QUFDakIsWUFBTSxNQUFNLEtBQUssVUFBVSxHQUFHO0FBQzlCLFlBQU0sTUFBTSxLQUFLLGFBQWEsR0FBRztBQUdqQyxVQUFJLE1BQU0sS0FBSztBQUNiLGNBQU0sS0FBSyxrQkFBa0IsR0FBRztBQUNoQyxhQUFLLFlBQVksS0FBSyxRQUFRO0FBQzlCLGFBQUssUUFBUSxLQUFLLE1BQU0sS0FBSyxJQUFLO0FBQ2xDLFlBQUksUUFBUSxLQUFLLEtBQUssVUFBVSxDQUFDLE1BQU0sR0FBRztBQUN4QyxlQUFLLHFCQUFxQixtREFBbUQsTUFBTTtBQUNuRixlQUFLLFlBQVksR0FBRyxRQUFRO0FBQUEsUUFDOUIsT0FBTztBQUNMLGdCQUFNLFFBQVEsUUFBUSxJQUFJLFlBQVk7QUFDdEMsZUFBSyxxQkFBcUIsY0FBYyxVQUFVLEdBQUcsQ0FBQyxLQUFLLEdBQUcsTUFBTSxHQUFHLGVBQWUsS0FBSyxLQUFLLE1BQU07QUFBQSxRQUN4RztBQUNBLGVBQU87QUFBQSxNQUNUO0FBRUEsWUFBTSxXQUFXLE1BQU07QUFDdkIsWUFBTSxTQUFTLEtBQUssYUFBYSxHQUFHO0FBRXBDLFVBQUksV0FBVyxVQUFVO0FBQ3ZCLGFBQUssWUFBWTtBQUNqQixhQUFLLFNBQVM7QUFDZCxjQUFNLEtBQUssa0JBQWtCLElBQUk7QUFDakMsYUFBSyxZQUFZLEtBQUssUUFBUTtBQUM5QixhQUFLLFFBQVEsS0FBSyxNQUFNLEtBQUssSUFBSztBQUNsQyxhQUFLLHFCQUFxQixTQUFTLFVBQVUsR0FBRyxDQUFDLEtBQUssR0FBRyxXQUFNLEdBQUcsYUFBYSxNQUFNLEtBQUssTUFBTTtBQUNoRyxhQUFLLGdCQUFnQjtBQUNyQixlQUFPO0FBQUEsTUFDVDtBQUdBLFdBQUssV0FBVyxHQUFHLElBQUk7QUFDdkIsV0FBSyxjQUFjLEdBQUcsSUFBSTtBQUMxQixZQUFNLEtBQUssZ0JBQWdCLElBQUk7QUFDL0IsV0FBSztBQUFBLFFBQ0gsS0FBSyxTQUFTLEdBQUcsRUFBRTtBQUFBLFFBQ25CLEtBQUssU0FBUyxHQUFHLEVBQUUsT0FBTztBQUFBLFFBQzFCLEdBQUcsVUFBVSxHQUFHLENBQUM7QUFBQSxRQUNqQjtBQUFBLE1BQ0Y7QUFHQSxVQUFJLFFBQVEsR0FBRztBQUNiLGFBQUssWUFBWTtBQUNqQixhQUFLLHFCQUFxQjtBQUMxQixhQUFLLGdCQUFnQjtBQUNyQixhQUFLLFVBQVU7QUFBQSxNQUNqQixXQUFXLFFBQVEsR0FBRztBQUVwQixZQUFJLEtBQUssVUFBVSxDQUFDLE1BQU0sS0FBSyxLQUFLLGFBQWEsQ0FBQyxNQUFNLEdBQUc7QUFDekQsZUFBSyxhQUFhLENBQUMsSUFBSTtBQUN2QixlQUFLLFdBQVcsQ0FBQyxJQUFJO0FBQ3JCLGVBQUsscUJBQXFCO0FBQUEsUUFDNUIsT0FBTztBQUNMLGVBQUssWUFBWTtBQUNqQixlQUFLLHFCQUFxQjtBQUMxQixlQUFLLGdCQUFnQjtBQUNyQixlQUFLLFVBQVU7QUFBQSxRQUNqQjtBQUFBLE1BQ0YsT0FBTztBQUVMLGFBQUsscUJBQXFCO0FBQUEsTUFDNUI7QUFDQSxhQUFPO0FBQUEsSUFDVDtBQUFBLElBRU8scUJBQThCO0FBQ25DLFVBQUksS0FBSyxzQkFBc0IsS0FBSyxlQUFnQixRQUFPO0FBQzNELFVBQUksS0FBSyxpQkFBaUIsR0FBRztBQUMzQixjQUFNLEtBQUssa0JBQWtCLElBQUk7QUFDakMsYUFBSyxxQkFBcUIsNkRBQTZELE1BQU07QUFDN0YsZUFBTztBQUFBLE1BQ1Q7QUFDQSxZQUFNLE1BQU0sS0FBSztBQUNqQixVQUFJLEtBQUssVUFBVSxHQUFHLElBQUksS0FBSyxhQUFhLEdBQUcsR0FBRztBQUNoRCxjQUFNLEtBQUssa0JBQWtCLEdBQUc7QUFDaEMsYUFBSyxxQkFBcUIsa0VBQWtFLE1BQU07QUFDbEcsZUFBTztBQUFBLE1BQ1Q7QUFDQSxXQUFLLGlCQUFpQjtBQUN0QixZQUFNLEtBQUssWUFBWSxJQUFJO0FBQzNCLFlBQU0sV0FBVyxLQUFLLFVBQVUsR0FBRyxJQUFJLEtBQUssYUFBYSxHQUFHO0FBQzVELFdBQUssYUFBYSxHQUFHLElBQUk7QUFDekIsV0FBSyxjQUFjLEdBQUcsSUFBSTtBQUMxQixXQUFLLGtCQUFrQixLQUFLLFNBQVMsR0FBRyxFQUFFLEdBQUcsS0FBSyxTQUFTLEdBQUcsRUFBRSxPQUFPLElBQUksZ0JBQWdCLFNBQVM7QUFDcEcsYUFBTyxLQUFLLG9CQUFvQjtBQUFBLElBQ2xDO0FBQUEsSUFFTyxxQkFBOEI7QUFDbkMsVUFBSSxLQUFLLHNCQUFzQixLQUFLLGVBQWdCLFFBQU87QUFDM0QsVUFBSSxLQUFLLGdCQUFnQixHQUFHO0FBQzFCLGNBQU0sS0FBSyxrQkFBa0IsSUFBSTtBQUNqQyxhQUFLLHFCQUFxQiw2REFBNkQsTUFBTTtBQUM3RixlQUFPO0FBQUEsTUFDVDtBQUNBLFlBQU0sTUFBTSxLQUFLO0FBQ2pCLFVBQUksS0FBSyxVQUFVLEdBQUcsS0FBSyxLQUFLLGFBQWEsR0FBRyxHQUFHO0FBQ2pELGNBQU0sS0FBSyxrQkFBa0IsR0FBRztBQUNoQyxhQUFLLHFCQUFxQixHQUFHLFVBQVUsR0FBRyxDQUFDLGtEQUE2QyxNQUFNO0FBQzlGLGVBQU87QUFBQSxNQUNUO0FBRUEsVUFBSSxZQUEwQjtBQUM5QixVQUFJLFFBQVEsR0FBRztBQUNiLG9CQUFZLEtBQUssVUFBVSxDQUFDLElBQUksSUFBSSxJQUFJLEtBQUssVUFBVSxDQUFDLElBQUksSUFBSSxJQUFJO0FBQUEsTUFDdEUsV0FBVyxRQUFRLEdBQUc7QUFDcEIsb0JBQVksS0FBSyxVQUFVLENBQUMsSUFBSSxJQUFJLElBQUk7QUFBQSxNQUMxQztBQUNBLFVBQUksY0FBYyxLQUFNLFFBQU87QUFFL0IsV0FBSyxnQkFBZ0I7QUFDckIsWUFBTSxLQUFLLFlBQVksR0FBRztBQUMxQixhQUFPLEtBQUssY0FBYyxTQUFTO0FBQUEsSUFDckM7QUFBQSxJQUVPLGtCQUEyQjtBQUNoQyxVQUFJLENBQUMsS0FBSyxXQUFZLFFBQU87QUFDN0IsV0FBSyxhQUFhO0FBQ2xCLFdBQUssZUFBZTtBQUNwQixXQUFLLGVBQWUsZUFBQUEsUUFBTyxLQUFLLFFBQVEsSUFBSSxFQUFFO0FBQzlDLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssU0FBUztBQUNkLFlBQU0sS0FBSyxnQkFBZ0IsTUFBTSxJQUFJO0FBQ3JDLFdBQUssa0JBQWtCLEtBQUssU0FBUyxDQUFDLEVBQUUsR0FBRyxLQUFLLFNBQVMsQ0FBQyxFQUFFLE9BQU8sSUFBSSxpQkFBaUIsU0FBUztBQUNqRyxXQUFLLHFCQUFxQjtBQUMxQixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLFVBQVU7QUFDZixhQUFPO0FBQUEsSUFDVDtBQUFBLElBRVEsdUJBQTZCO0FBQ25DLFdBQUsscUJBQXFCO0FBQzFCLFdBQUssYUFBYTtBQUNsQixXQUFLLGlCQUFpQjtBQUV0QixZQUFNLFFBQVEsS0FBSyxnQkFBZ0I7QUFDbkMsWUFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssYUFBYSxnQkFBZ0I7QUFDNUQsWUFBTSxRQUFRLFNBQVMsT0FBTyxJQUFJLFNBQVMsT0FBTyxJQUFJO0FBQ3RELFlBQU0sYUFBYSxVQUFVLElBQUksTUFBTSxVQUFVLElBQUksS0FBSztBQUMxRCxZQUFNLGdCQUFnQixNQUFNLFdBQVcsTUFBTTtBQUU3QyxXQUFLLFVBQVU7QUFDZixVQUFJLEtBQUssU0FBUyxLQUFLLFdBQVksTUFBSyxhQUFhLEtBQUs7QUFDMUQsWUFBTSxjQUFjLEtBQUssSUFBSSxLQUFLLFNBQVMsSUFBSSxHQUFHO0FBQ2xELFlBQU0sU0FBUyxNQUFNLGFBQWEsZ0JBQWdCO0FBRWxELFdBQUssU0FBUztBQUNkLFdBQUssZUFBZTtBQUdwQixXQUFLLEtBQUssYUFBYSxLQUFLLE1BQU0sR0FBRztBQUNuQyxhQUFLLGdCQUFnQixLQUFLLElBQUksR0FBRyxLQUFLLGdCQUFnQixDQUFDO0FBQ3ZELGFBQUssZUFBZSxLQUFLLElBQUksR0FBRyxLQUFLLGVBQWUsQ0FBQztBQUFBLE1BQ3ZEO0FBRUEsWUFBTSxLQUFLLG1CQUFtQixHQUFHO0FBQ2pDLFdBQUs7QUFBQSxRQUNILGVBQWUsTUFBTSxPQUFPLFdBQU0sTUFBTSxVQUFVLE1BQU0sTUFBTSxVQUFVLE9BQU8sTUFBTSxTQUFTLFNBQUksT0FBTyxLQUFLLENBQUM7QUFBQSxRQUMvRztBQUFBLE1BQ0Y7QUFDQSxXQUFLLGdCQUFnQjtBQUNyQixXQUFLLFVBQVU7QUFHZixXQUFLLHNCQUFzQixLQUFLLE1BQU0sUUFBUSxNQUFNLEtBQUssU0FBUyxDQUFDLEVBQUUsSUFBSTtBQUV6RSxXQUFLLEtBQUssWUFBWSxNQUFNLE1BQU07QUFDaEMsWUFBSSxDQUFDLEtBQUssTUFBTSxTQUFTLGVBQWUsRUFBRztBQUMzQyxZQUFJLEtBQUssYUFBYSxLQUFLLEtBQUssT0FBTyxRQUFRO0FBQzdDLGVBQUssS0FBSyxZQUFZO0FBQUEsUUFDeEIsT0FBTztBQUNMLGVBQUssVUFBVSxLQUFLLGFBQWEsQ0FBQztBQUFBLFFBQ3BDO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUFBLElBRUEsTUFBYyxjQUE2QjtBQUN6QyxVQUFJLEtBQUssZUFBZ0I7QUFDekIsV0FBSyxpQkFBaUI7QUFDdEIsWUFBTSxZQUFZLE1BQU0sWUFBWTtBQUFBLFFBQ2xDLEtBQUs7QUFBQSxRQUNMLEtBQUssT0FBTztBQUFBLFFBQ1osS0FBSztBQUFBLE1BQ1A7QUFDQSxZQUFNLFFBQW9CO0FBQUEsUUFDeEIsT0FBTyxLQUFLO0FBQUEsUUFDWixpQkFBaUIsS0FBSyxPQUFPO0FBQUEsUUFDN0IsYUFBYSxLQUFLLE9BQU87QUFBQSxRQUN6QixhQUFhLEtBQUs7QUFBQSxRQUNsQixVQUFVLEtBQUssT0FBTyxTQUFTO0FBQUEsUUFDL0IsWUFBWSxLQUFLO0FBQUEsUUFDakIsa0JBQWtCLEtBQUs7QUFBQSxRQUN2QixVQUFVLEtBQUs7QUFBQSxRQUNmLE1BQU0sS0FBSztBQUFBLFFBQ1gsZ0JBQWdCO0FBQUEsTUFDbEI7QUFDQSxVQUFJLEtBQUssTUFBTSxTQUFTLGVBQWUsR0FBRztBQUN4QyxhQUFLLE1BQU0sTUFBTSxnQkFBZ0IsS0FBSztBQUFBLE1BQ3hDO0FBQUEsSUFDRjtBQUFBO0FBQUE7QUFBQTtBQUFBLElBTVEsVUFBVSxXQUFrQixTQUFxQztBQUN2RSxVQUFJLEtBQUssc0JBQXNCLEtBQUssZUFBZ0I7QUFDcEQsVUFBSSxLQUFLLFdBQVcsU0FBUyxLQUFLLEtBQUssVUFBVSxTQUFTLEtBQUssR0FBRztBQUNoRSxZQUFJLGNBQWMsS0FBSyxLQUFLLFVBQVUsQ0FBQyxJQUFJLEdBQUc7QUFDNUMsZ0JBQU0sS0FBSyxrQkFBa0IsR0FBRztBQUNoQyxlQUFLLHFCQUFxQixpRUFBaUUsTUFBTTtBQUNqRyxlQUFLLFlBQVksR0FBRyxRQUFRO0FBQUEsUUFDOUI7QUFDQTtBQUFBLE1BQ0Y7QUFFQSxZQUFNLGtCQUFrQjtBQUN4QixZQUFNLEtBQUssa0JBQWtCLEtBQUssR0FBRztBQUNyQyxXQUFLLGdCQUFnQjtBQUVyQixZQUFNLE1BQU0sV0FBVyxTQUFTO0FBQ2hDLFlBQU0sUUFBUSxjQUFjLElBQUksT0FBTztBQUN2QyxXQUFLLFlBQVksS0FBSyxJQUNuQixNQUFNLFFBQVEsR0FBRyxRQUFRLEdBQUcsR0FBRyxFQUMvQixTQUFTLEtBQUssRUFDZCxTQUFTLElBQUksRUFDYixTQUFTLEVBQUU7QUFDZCxXQUFLLFFBQVEsSUFBSSxLQUFLLFNBQVM7QUFFL0IsV0FBSyxXQUFXLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBQy9DLFdBQUssUUFBUSxJQUFJLEtBQUssUUFBUTtBQUM5QixXQUFLLGFBQWEsUUFBUSxHQUFHLFFBQVEsQ0FBQztBQUN0QyxXQUFLLDZCQUE2QixRQUFRLEdBQUcsUUFBUSxDQUFDO0FBQUEsSUFDeEQ7QUFBQSxJQUVRLGFBQWEsSUFBWSxJQUFrQjtBQUNqRCxVQUFJLENBQUMsS0FBSyxZQUFZLEtBQUssa0JBQWtCLEtBQU07QUFDbkQsWUFBTSxNQUFNLEtBQUssU0FBUyxLQUFLLGFBQWE7QUFDNUMsV0FBSyxTQUFTLE1BQU07QUFDcEIsV0FBSyxTQUFTLFVBQVUsR0FBRyxVQUFVLElBQUk7QUFDekMsV0FBSyxTQUFTLFVBQVU7QUFDeEIsV0FBSyxTQUFTLE9BQU8sSUFBSSxHQUFHLElBQUksT0FBTyxJQUFJLE9BQU8sR0FBRztBQUNyRCxXQUFLLFNBQVMsT0FBTyxJQUFJLEVBQUU7QUFDM0IsV0FBSyxTQUFTLFdBQVc7QUFBQSxJQUMzQjtBQUFBLElBRVEsNEJBQW1EO0FBQ3pELGFBQU8sSUFBSSxlQUFBQSxRQUFPLEtBQUs7QUFBQSxRQUNyQixLQUFLLGVBQWUsSUFBSTtBQUFBLFFBQ3hCLEtBQUssZUFBZSxJQUFJO0FBQUEsUUFDeEIsS0FBSyxlQUFlLFFBQVE7QUFBQSxRQUM1QixLQUFLLGVBQWUsU0FBUztBQUFBLE1BQy9CO0FBQUEsSUFDRjtBQUFBLElBRVEsNkJBQTZCLElBQVksSUFBa0I7QUFDakUsVUFBSSxDQUFDLEtBQUssYUFBYztBQUN4QixZQUFNLFVBQVUsZUFBQUEsUUFBTyxLQUFLLFVBQVUsU0FBUyxLQUFLLDBCQUEwQixHQUFHLElBQUksRUFBRTtBQUN2RixXQUFLLGFBQWEsTUFBTTtBQUN4QixVQUFJLEtBQUssa0JBQWtCLE1BQU07QUFDL0IsYUFBSyxhQUFhLFVBQVUsR0FBRyxVQUFVLFVBQVcsVUFBVSxVQUFVLElBQUksSUFBSTtBQUNoRixhQUFLLGFBQWE7QUFBQSxVQUNoQixLQUFLLGVBQWUsSUFBSTtBQUFBLFVBQ3hCLEtBQUssZUFBZSxJQUFJO0FBQUEsVUFDeEIsS0FBSyxlQUFlLFFBQVE7QUFBQSxVQUM1QixLQUFLLGVBQWUsU0FBUztBQUFBLFVBQzdCO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxVQUFnQjtBQUN0QixXQUFLLGdCQUFnQjtBQUNyQixVQUFJLEtBQUssV0FBVztBQUNsQixhQUFLLFVBQVUsUUFBUTtBQUN2QixhQUFLLFlBQVk7QUFBQSxNQUNuQjtBQUNBLFVBQUksS0FBSyxVQUFVO0FBQ2pCLGFBQUssU0FBUyxRQUFRO0FBQ3RCLGFBQUssV0FBVztBQUFBLE1BQ2xCO0FBQ0EsVUFBSSxLQUFLLGNBQWM7QUFDckIsYUFBSyxhQUFhLE1BQU07QUFBQSxNQUMxQjtBQUFBLElBQ0Y7QUFBQTtBQUFBO0FBQUE7QUFBQSxJQU1RLHNCQUFzQixXQUFrQixXQUF3QjtBQUN0RSxZQUFNLEtBQUssS0FBSyxlQUFlO0FBQy9CLFlBQU0sS0FBSyxLQUFLLGVBQWU7QUFDL0IsWUFBTSxLQUFLLEtBQUssU0FBUyxTQUFTLEVBQUU7QUFDcEMsWUFBTSxLQUFLLEtBQUssU0FBUyxTQUFTLEVBQUUsT0FBTyxLQUFLLFNBQVMsU0FBUyxFQUFFLE9BQU87QUFFM0UsVUFBSSxLQUFLLGdCQUFnQjtBQUN2QixhQUFLLE9BQU8sSUFBSTtBQUFBLFVBQ2QsU0FBUyxLQUFLO0FBQUEsVUFDZCxRQUFRLEtBQUssZUFBZSxTQUFTO0FBQUEsVUFDckMsUUFBUSxLQUFLLGVBQWUsU0FBUztBQUFBLFVBQ3JDLFVBQVU7QUFBQSxVQUNWLE1BQU07QUFBQSxVQUNOLE1BQU07QUFBQSxRQUNSLENBQUM7QUFBQSxNQUNIO0FBRUEsWUFBTSxXQUFXLFdBQVcsU0FBUztBQUNyQyxZQUFNLGFBQWEsY0FBYyxJQUFJLE9BQU87QUFDNUMsZUFBUyxJQUFJLEdBQUcsSUFBSSxJQUFJLEtBQUs7QUFDM0IsY0FBTSxLQUFLLEtBQUssSUFBSSxNQUFNLElBQUksSUFBSSxRQUFRLEVBQUUsU0FBUyxVQUFVLEVBQUUsU0FBUyxJQUFJO0FBQzlFLGFBQUssUUFBUSxJQUFJLEVBQUU7QUFDbkIsYUFBSyxPQUFPLElBQUk7QUFBQSxVQUNkLFNBQVM7QUFBQSxVQUNULEdBQUcsS0FBSyxlQUFBQSxRQUFPLEtBQUssUUFBUSxLQUFLLEVBQUU7QUFBQSxVQUNuQyxHQUFHLEtBQUssZUFBQUEsUUFBTyxLQUFLLFFBQVEsS0FBSyxFQUFFO0FBQUEsVUFDbkMsT0FBTyxlQUFBQSxRQUFPLEtBQUssUUFBUSxLQUFLLEVBQUU7QUFBQSxVQUNsQyxVQUFVLE1BQU0sSUFBSTtBQUFBLFVBQ3BCLE1BQU07QUFBQSxVQUNOLFlBQVksTUFBTSxHQUFHLFFBQVE7QUFBQSxRQUMvQixDQUFDO0FBQUEsTUFDSDtBQUVBLFdBQUs7QUFBQSxRQUNILEtBQUssU0FBUyxTQUFTLEVBQUU7QUFBQSxRQUN6QixLQUFLLFNBQVMsU0FBUyxFQUFFLE9BQU87QUFBQSxRQUNoQztBQUFBLFFBQ0E7QUFBQSxNQUNGO0FBQ0EsV0FBSyxrQkFBa0IsSUFBSSxLQUFLLFNBQVMsU0FBUyxFQUFFLE9BQU8sSUFBSSxPQUFPLFNBQVM7QUFBQSxJQUNqRjtBQUFBLElBRVEsWUFBWSxLQUFnQixPQUFxQjtBQUN2RCxZQUFNLElBQUksS0FBSyxTQUFTLEdBQUc7QUFDM0IsWUFBTSxVQUFVLEtBQUssSUFBSTtBQUFBLFFBQ3ZCLEVBQUU7QUFBQSxRQUNGLEVBQUUsUUFBUSxFQUFFLE9BQU8sRUFBRSxPQUFPLEVBQUUsUUFBUTtBQUFBLFFBQ3RDLEVBQUU7QUFBQSxRQUNGLEVBQUUsT0FBTyxFQUFFLE9BQU8sRUFBRTtBQUFBLFFBQ3BCO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFDQSxXQUFLLFFBQVEsSUFBSSxPQUFPO0FBQ3hCLFdBQUssT0FBTyxJQUFJO0FBQUEsUUFDZCxTQUFTO0FBQUEsUUFDVCxPQUFPO0FBQUEsUUFDUCxVQUFVO0FBQUEsUUFDVixZQUFZLE1BQU0sUUFBUSxRQUFRO0FBQUEsTUFDcEMsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLGtCQUFrQixHQUFXLEdBQVcsS0FBYSxPQUFxQjtBQUNoRixZQUFNLE1BQU0sS0FBSyxJQUNkLEtBQUssR0FBRyxHQUFHLEtBQUs7QUFBQSxRQUNmLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWO0FBQUEsUUFDQSxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLFdBQUssUUFBUSxJQUFJLEdBQUc7QUFDcEIsV0FBSyxPQUFPLElBQUk7QUFBQSxRQUNkLFNBQVM7QUFBQSxRQUNULEdBQUcsSUFBSTtBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsVUFBVTtBQUFBLFFBQ1YsTUFBTTtBQUFBLFFBQ04sWUFBWSxNQUFNLElBQUksUUFBUTtBQUFBLE1BQ2hDLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxzQkFBc0IsSUFBWSxJQUFrQjtBQUMxRCxZQUFNLFNBQVMsQ0FBQyxVQUFVLFNBQVUsU0FBVSxRQUFRO0FBQ3RELGVBQVMsSUFBSSxHQUFHLElBQUksSUFBSSxLQUFLO0FBQzNCLGNBQU0sTUFBTyxLQUFLLEtBQUssSUFBSSxJQUFLLEtBQUssZUFBQUEsUUFBTyxLQUFLLGFBQWEsT0FBTyxJQUFJO0FBQ3pFLGNBQU0sT0FBTyxlQUFBQSxRQUFPLEtBQUssUUFBUSxJQUFJLEdBQUc7QUFDeEMsY0FBTSxNQUFNLEtBQUssSUFBSSxPQUFPLElBQUksSUFBSSxlQUFBQSxRQUFPLEtBQUssUUFBUSxHQUFHLENBQUMsR0FBRyxPQUFPLElBQUksT0FBTyxNQUFNLEdBQUcsQ0FBQztBQUMzRixhQUFLLFFBQVEsSUFBSSxHQUFHO0FBQ3BCLGFBQUssT0FBTyxJQUFJO0FBQUEsVUFDZCxTQUFTO0FBQUEsVUFDVCxHQUFHLEtBQUssS0FBSyxJQUFJLEdBQUcsSUFBSTtBQUFBLFVBQ3hCLEdBQUcsS0FBSyxLQUFLLElBQUksR0FBRyxJQUFJLE9BQU87QUFBQSxVQUMvQixPQUFPO0FBQUEsVUFDUCxPQUFPO0FBQUEsVUFDUCxVQUFVO0FBQUEsVUFDVixNQUFNO0FBQUEsVUFDTixZQUFZLE1BQU0sSUFBSSxRQUFRO0FBQUEsUUFDaEMsQ0FBQztBQUFBLE1BQ0g7QUFBQSxJQUNGO0FBQUEsSUFFUSxtQkFBeUI7QUFDL0IsVUFBSSxLQUFLLGNBQWMsS0FBSyxzQkFBc0IsS0FBSyxTQUFTLFVBQVc7QUFDM0UsV0FBSyxhQUFhO0FBQ2xCLFdBQUssZUFBZTtBQUNwQixXQUFLLFlBQVk7QUFDakIsWUFBTSxLQUFLLGtCQUFrQixJQUFJO0FBQ2pDLFdBQUsscUJBQXFCO0FBQzFCLFdBQUssZ0JBQWdCO0FBRXJCLFdBQUssaUJBQWlCO0FBQ3RCLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFDckIsWUFBTSxJQUFJLEtBQUssTUFBTTtBQUNyQixlQUFTLElBQUksR0FBRyxJQUFJLElBQUksS0FBSztBQUMzQixjQUFNLE9BQU8sS0FBSyxJQUFJO0FBQUEsVUFDcEIsZUFBQUEsUUFBTyxLQUFLLFFBQVEsTUFBTSxDQUFDO0FBQUEsVUFDM0IsZUFBQUEsUUFBTyxLQUFLLFFBQVEsSUFBSSxJQUFJLEVBQUU7QUFBQSxVQUM5QixlQUFBQSxRQUFPLEtBQUssUUFBUSxJQUFJLEdBQUc7QUFBQSxVQUMzQjtBQUFBLFVBQ0E7QUFBQSxVQUNBLGVBQUFBLFFBQU8sS0FBSyxhQUFhLE1BQU0sSUFBSTtBQUFBLFFBQ3JDO0FBQ0EsYUFBSyxVQUFVLElBQUksSUFBSTtBQUN2QixhQUFLLFlBQVksS0FBSyxFQUFFLE1BQU0sT0FBTyxlQUFBQSxRQUFPLEtBQUssUUFBUSxLQUFLLEdBQUcsRUFBRSxDQUFDO0FBQUEsTUFDdEU7QUFBQSxJQUNGO0FBQUEsSUFFUSxtQkFBeUI7QUFDL0IsV0FBSyxVQUFVLFVBQVUsSUFBSTtBQUM3QixXQUFLLGNBQWMsQ0FBQztBQUFBLElBQ3RCO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUFNUSxZQUFrQjtBQUN4QixZQUFNLElBQUksS0FBSyxNQUFNO0FBQ3JCLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFDckIsWUFBTSxVQUFVLElBQUksT0FBTyxJQUFJO0FBQy9CLFlBQU0sT0FBTyxJQUFJO0FBR2pCLFlBQU0sVUFBVSxLQUFLLElBQUksSUFBSSxLQUFLLEdBQUcsT0FBTyxJQUFJLEtBQUssR0FBRyxNQUFNO0FBQzlELFdBQUssR0FBRyxZQUFZLElBQUksR0FBRyxJQUFJLENBQUMsRUFBRSxTQUFTLE9BQU87QUFFbEQsV0FBSyxXQUFXLFVBQVUsSUFBSTtBQUM5QixXQUFLLFNBQVMsVUFBVSxJQUFJO0FBQzVCLFdBQUssbUJBQW1CLENBQUM7QUFDekIsV0FBSyxnQkFBZ0IsQ0FBQyxNQUFNLE1BQU0sSUFBSTtBQUV0QyxZQUFNLFFBQVEsS0FBSyxnQkFBZ0I7QUFDbkMsWUFBTSxPQUFPLFVBQVUsS0FBSztBQUM1QixZQUFNLFVBQVUsT0FBTyxLQUFLLFVBQVUsS0FBSztBQUMzQyxZQUFNLFVBQVUsT0FBTyxLQUFLLFVBQVUsS0FBSztBQUczQyxZQUFNLFFBQVEsS0FBSyxJQUFJLFNBQVM7QUFDaEMsWUFBTSxVQUFVLFNBQVUsSUFBSSxFQUFFLFNBQVMsR0FBRyxHQUFHLEdBQUcsT0FBTztBQUN6RCxZQUFNLFVBQVUsR0FBRyxTQUFVLENBQUMsRUFBRSxZQUFZLEdBQUcsU0FBUyxHQUFHLE9BQU87QUFDbEUsV0FBSyxTQUFTLElBQUksS0FBSztBQUd2QixZQUFNLFdBQVcsS0FBSyxJQUNuQixLQUFLLE1BQU0sVUFBVSxNQUFNLFNBQVMsS0FBSyxhQUFhLENBQUMsSUFBSSxLQUFLLE9BQU8sTUFBTSxJQUFJO0FBQUEsUUFDaEYsWUFBWTtBQUFBLFFBQ1osVUFBVSxPQUFPLFNBQVMsVUFBVSxTQUFTO0FBQUEsUUFDN0MsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRyxHQUFHO0FBRW5CLFlBQU0sU0FBUyxNQUFNLFdBQ2pCLG9CQUFlLE1BQU0sTUFBTSxZQUFZLENBQUMsWUFDeEMsR0FBRyxNQUFNLE1BQU0sWUFBWSxDQUFDO0FBQ2hDLFlBQU0sV0FBVyxLQUFLLElBQ25CLEtBQUssTUFBTSxVQUFVLE1BQU0sUUFBUTtBQUFBLFFBQ2xDLFlBQVk7QUFBQSxRQUNaLFVBQVUsT0FBTyxTQUFTO0FBQUEsUUFDMUIsT0FBTyxNQUFNLFdBQVcsWUFBWTtBQUFBLE1BQ3RDLENBQUMsRUFDQSxVQUFVLEdBQUcsR0FBRztBQUNuQixXQUFLLFNBQVMsSUFBSSxDQUFDLFVBQVUsUUFBUSxDQUFDO0FBR3RDLFlBQU0sT0FBTyxLQUFLLElBQUksVUFBVSxNQUFNLEtBQUssS0FBSyxJQUFJLEtBQUssSUFBSSxJQUFJLENBQUM7QUFDbEUsWUFBTSxPQUFPLEtBQUssSUFBSSxRQUFRLFVBQVUsTUFBTSxNQUFNLElBQUksT0FBTyxPQUFPLENBQUM7QUFDdkUsWUFBTSxPQUFPLFVBQVU7QUFDdkIsV0FBSyxtQkFBbUIsRUFBRSxHQUFHLE1BQU0sR0FBRyxNQUFNLEdBQUcsTUFBTSxHQUFHLE9BQU8sS0FBSyxHQUFHO0FBRXZFLFlBQU0sV0FBVyxLQUFLLElBQ25CLEtBQUssTUFBTSxVQUFVLE1BQU0scUJBQXFCO0FBQUEsUUFDL0MsWUFBWTtBQUFBLFFBQ1osVUFBVSxPQUFPLFFBQVE7QUFBQSxRQUN6QixPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHLEdBQUc7QUFFbkIsV0FBSyxxQkFBcUIsS0FBSyxJQUM1QixLQUFLLE9BQU8sTUFBTSxVQUFVLE1BQU0sc0JBQU87QUFBQSxRQUN4QyxZQUFZO0FBQUEsUUFDWixVQUFVLE9BQU8sU0FBUztBQUFBLFFBQzFCLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUcsR0FBRztBQUVuQixZQUFNLFdBQVcsS0FBSyxJQUFJLFNBQVM7QUFDbkMsZUFDRyxVQUFVLFFBQVUsQ0FBQyxFQUNyQixnQkFBZ0IsTUFBTSxNQUFNLE1BQU0sS0FBSyxpQkFBaUIsR0FBRyxDQUFDO0FBQy9ELGVBQ0csVUFBVSxLQUFLLFNBQVUsQ0FBQyxFQUMxQixrQkFBa0IsTUFBTSxNQUFNLE1BQU0sS0FBSyxpQkFBaUIsR0FBRyxDQUFDO0FBQ2pFLFdBQUssbUJBQW1CLEtBQUssSUFBSSxTQUFTO0FBQzFDLFdBQUssU0FBUyxJQUFJLENBQUMsVUFBVSxLQUFLLG9CQUFvQixVQUFVLEtBQUssZ0JBQWdCLENBQUM7QUFDdEYsV0FBSyx5QkFBeUI7QUFHOUIsWUFBTSxVQUFVLE9BQU8sS0FBSztBQUM1QixZQUFNLFdBQVcsSUFBSSxPQUFPLFVBQVU7QUFDdEMsWUFBTSxXQUFXLFdBQVcsVUFBVTtBQUV0QyxZQUFNLGNBQWMsV0FBVyxVQUFVLElBQUk7QUFDN0MsWUFBTSxXQUFXLEtBQUssSUFDbkIsS0FBSyxhQUFhLFVBQVUsTUFBTSxTQUFTLEtBQUssS0FBSyxJQUFJO0FBQUEsUUFDeEQsWUFBWTtBQUFBLFFBQ1osVUFBVSxPQUFPLFNBQVMsVUFBVSxTQUFTO0FBQUEsUUFDN0MsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRyxHQUFHO0FBRW5CLFlBQU0sWUFBWSxLQUFLLElBQ3BCLEtBQUssYUFBYSxVQUFVLE1BQU0sY0FBVyxLQUFLLE1BQU0sSUFBSTtBQUFBLFFBQzNELFlBQVk7QUFBQSxRQUNaLFVBQVUsT0FBTyxTQUFTO0FBQUEsUUFDMUIsT0FBTyxLQUFLLFVBQVUsSUFBSSxZQUFZO0FBQUEsTUFDeEMsQ0FBQyxFQUNBLFVBQVUsR0FBRyxHQUFHO0FBQ25CLFdBQUssU0FBUyxJQUFJLENBQUMsVUFBVSxTQUFTLENBQUM7QUFFdkMsV0FBSztBQUFBLFFBQ0g7QUFBQSxRQUNBLFVBQVU7QUFBQSxRQUNWO0FBQUEsUUFDQSxNQUFNLFFBQVEsSUFBSSxRQUFRO0FBQUEsUUFDMUIsTUFBTTtBQUNKLGdCQUFNLGtCQUFrQjtBQUN4QixnQkFBTSxXQUFXLE1BQU0sV0FBVztBQUNsQyxlQUFLLFlBQVksU0FBUyxRQUFRO0FBQ2xDLGVBQUssVUFBVTtBQUFBLFFBQ2pCO0FBQUEsUUFDQSxNQUFNLFFBQVEsSUFBSSxZQUFZO0FBQUEsUUFDOUI7QUFBQSxNQUNGO0FBRUEsV0FBSyxpQkFBaUIsVUFBVSxVQUFVLEdBQUcsU0FBUyxVQUFLLE1BQU07QUFDL0QsY0FBTSxLQUFLLFlBQVksR0FBRztBQUMxQixhQUFLLE1BQU0sTUFBTSxZQUFZO0FBQUEsTUFDL0IsQ0FBQztBQUdELFlBQU0sVUFBVSxXQUFXLE9BQU8sSUFBSTtBQUN0QyxZQUFNLFVBQVUsSUFBSSxPQUFPO0FBQzNCLFdBQUssbUJBQW1CLEVBQUUsR0FBRyxNQUFNLEdBQUcsU0FBUyxHQUFHLFNBQVMsR0FBRyxRQUFRO0FBQ3RFLFdBQUssaUJBQWlCLEtBQUssSUFBSSxTQUFTO0FBQ3hDLFdBQUssU0FBUyxJQUFJLEtBQUssY0FBYztBQUVyQyxZQUFNLFNBQVMsS0FBSyxJQUNqQixNQUFNLFFBQVEsT0FBTyxLQUFLLEtBQUssVUFBVSxVQUFVLEdBQUcsZUFBZSxFQUNyRSxTQUFTLE9BQU8sT0FBTyxJQUFJO0FBQzlCLFdBQUssbUJBQW1CLEtBQUssSUFDMUIsS0FBSyxRQUFRLE9BQU8sS0FBSyxLQUFLLFVBQVUsVUFBVSxHQUFHLEtBQUssZUFBZTtBQUFBLFFBQ3hFLFlBQVk7QUFBQSxRQUNaLFVBQVUsT0FBTyxTQUFTLFVBQVUsU0FBUztBQUFBLFFBQzdDLE9BQU87QUFBQSxRQUNQLFVBQVUsRUFBRSxPQUFPLFVBQVUsR0FBRztBQUFBLE1BQ2xDLENBQUMsRUFDQSxVQUFVLEdBQUcsR0FBRztBQUNuQixXQUFLLFNBQVMsSUFBSSxDQUFDLFFBQVEsS0FBSyxnQkFBZ0IsQ0FBQztBQUNqRCxXQUFLLG9CQUFvQjtBQUd6QixZQUFNLFVBQVUsVUFBVSxXQUFXLE9BQU8sSUFBSTtBQUNoRCxZQUFNLFVBQVUsS0FBSyxPQUFPLElBQUk7QUFDaEMsWUFBTSxRQUFRLEtBQUssSUFBSSxLQUFLLFVBQVUsT0FBTztBQUc3QyxZQUFNLFVBQVUsVUFBVSxLQUFLO0FBQy9CLFlBQU0sU0FBUyxLQUFLLElBQUksVUFBVSxNQUFNLEtBQUssS0FBSyxJQUFJLEtBQUssS0FBSyxPQUFPLElBQUksT0FBTyxLQUFLLElBQUksQ0FBQyxDQUFDO0FBQzdGLFlBQU0sY0FBYyxPQUFPLEtBQUs7QUFDaEMsWUFBTSxZQUFZLE9BQU87QUFDekIsWUFBTSxZQUFZLElBQUksT0FBTyxJQUFJLFNBQVMsVUFBVTtBQUNwRCxZQUFNLFNBQVMsVUFBVSxJQUFJO0FBQzdCLFlBQU0sT0FBTyxLQUFLLE9BQU8sWUFBWSxTQUFTLEtBQUssQ0FBQztBQUVwRCxZQUFNLFVBQVUsT0FBTyxLQUFLO0FBQzVCLFlBQU0sU0FBUyxRQUFRO0FBQ3ZCLFlBQU0sVUFBVSxLQUFLLE1BQU0sU0FBUyxJQUFJO0FBQ3hDLFlBQU0sVUFBVSxLQUFLLE1BQU0sU0FBUyxJQUFJO0FBQ3hDLFlBQU0sVUFBVSxTQUFTLFVBQVUsVUFBVTtBQUU3QyxZQUFNLFVBQVUsVUFBVTtBQUMxQixZQUFNLFVBQVUsVUFBVSxVQUFVO0FBQ3BDLFlBQU0sVUFBVSxVQUFVLFVBQVU7QUFHcEMsWUFBTSxXQUFXLEtBQUssSUFDbkIsS0FBSyxPQUFPLGNBQWMsTUFBTSxVQUFVLFVBQVUsR0FBRyxVQUFLO0FBQUEsUUFDM0QsWUFBWTtBQUFBLFFBQ1osVUFBVSxPQUFPLFNBQVM7QUFBQSxRQUMxQixPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLFdBQUssV0FBVyxJQUFJLFFBQVE7QUFHNUIsWUFBTSxTQUFTLEtBQUssSUFBSSxTQUFTO0FBQ2pDLGFBQU8sVUFBVSxHQUFHLFVBQVUsSUFBSTtBQUNsQyxhQUFPLFlBQVksWUFBWSxHQUFHLFVBQVUsVUFBVSxHQUFHLFlBQVksT0FBTyxJQUFJLFNBQVMsSUFBSSxHQUFHLFVBQVUsVUFBVSxDQUFDO0FBQ3JILFdBQUssV0FBVyxJQUFJLE1BQU07QUFHMUIsZUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsY0FBTSxNQUFNO0FBQ1osY0FBTSxLQUFLLFlBQVksT0FBTyxPQUFPLFVBQVUsT0FBTztBQUN0RCxjQUFNLE9BQWdCO0FBQUEsVUFDcEIsR0FBRztBQUFBLFVBQ0gsR0FBRztBQUFBLFVBQ0gsR0FBRztBQUFBLFVBQ0gsTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFVBQ04sTUFBTTtBQUFBLFFBQ1I7QUFDQSxhQUFLLFNBQVMsR0FBRyxJQUFJO0FBQ3JCLGFBQUssV0FBVyxLQUFLLE1BQU0sTUFBTSxPQUFPO0FBQUEsTUFDMUM7QUFHQSxZQUFNLFNBQVMsWUFBWSxZQUFZO0FBQ3ZDLFdBQUssaUJBQWlCLFFBQVEsU0FBUyxRQUFRLE9BQU8sTUFBTSxPQUFPO0FBQUEsSUFDckU7QUFBQSxJQUVRLFdBQVcsS0FBZ0IsR0FBWSxNQUFlLFNBQXdCO0FBQ3BGLFlBQU0sV0FBVyxLQUFLLGNBQWMsT0FBTyxDQUFDLEtBQUs7QUFDakQsWUFBTSxXQUFXLEtBQUssV0FBVyxHQUFHO0FBQ3BDLFlBQU0sY0FBYyxLQUFLLGtCQUFrQixHQUFHO0FBQzlDLFlBQU0sb0JBQW9CLFFBQVEsS0FBSyxLQUFLLGNBQWMsS0FBSyxLQUFLLFVBQVUsQ0FBQyxJQUFJLEtBQUssYUFBYSxDQUFDLEtBQUssS0FBSyxVQUFVLENBQUMsTUFBTTtBQUNqSSxZQUFNLFFBQVEsRUFBRSxJQUFJLEVBQUUsSUFBSTtBQUcxQixZQUFNLE9BQU8sRUFBRSxPQUFPLEVBQUUsSUFBSTtBQUM1QixZQUFNLE9BQU8sS0FBSyxJQUFJLFNBQVM7QUFDL0IsV0FDRyxVQUFVLFdBQVcsVUFBVyxXQUFXLFVBQVcsU0FBVSxJQUFJLEVBQ3BFLGdCQUFnQixPQUFPLEVBQUUsR0FBRyxFQUFFLEdBQUcsTUFBTSxFQUFFLElBQUksSUFBSSxJQUFJLElBQUksSUFBSSxHQUFHLElBQUksRUFBRSxDQUFDO0FBQzFFLFdBQ0csVUFBVSxHQUFHLFdBQVcsVUFBVyxXQUFXLFdBQVcsU0FBVSxDQUFDLEVBQ3BFLGtCQUFrQixPQUFPLEVBQUUsR0FBRyxFQUFFLEdBQUcsTUFBTSxFQUFFLElBQUksSUFBSSxJQUFJLElBQUksSUFBSSxHQUFHLElBQUksRUFBRSxDQUFDO0FBQzVFLFdBQUssV0FBVyxJQUFJLElBQUk7QUFFeEIsWUFBTSxXQUFXLEtBQUssSUFDbkIsS0FBSyxRQUFRLElBQUksRUFBRSxJQUFJLE9BQU8sR0FBRyxHQUFHLFVBQVUsR0FBRyxDQUFDLEtBQUssVUFBVSxHQUFHLENBQUMsS0FBSztBQUFBLFFBQ3pFLFlBQVk7QUFBQSxRQUNaLFVBQVUsT0FBTyxTQUFTLFVBQVUsU0FBUztBQUFBLFFBQzdDLE9BQU8sV0FBVyxZQUFZLFdBQVcsWUFBWTtBQUFBLE1BQ3ZELENBQUMsRUFDQSxVQUFVLEdBQUcsR0FBRztBQUNuQixXQUFLLFdBQVcsSUFBSSxRQUFRO0FBRzVCLFlBQU0sWUFBWSxXQUNkLFVBQ0EsY0FDRSxXQUNBLG9CQUNFLFdBQ0E7QUFDUixZQUFNLE9BQU8sS0FBSyxJQUFJLE9BQU8sUUFBUSxFQUFFLElBQUksSUFBSSxFQUFFLElBQUksT0FBTyxHQUFHLE9BQU8sSUFBSSxLQUFLLFdBQVcsQ0FBQztBQUMzRixXQUFLLGVBQWUsS0FBSyxVQUFVLElBQUk7QUFDdkMsV0FBSyxXQUFXLElBQUksSUFBSTtBQUN4QixXQUFLLGNBQWMsR0FBRyxJQUFJO0FBRzFCLFlBQU0sT0FBTyxLQUFLLElBQUksU0FBUztBQUMvQixZQUFNLFlBQVksY0FDZCxXQUNBLG9CQUNFLFdBQ0EsV0FDRSxVQUNBO0FBQ1IsV0FBSyxVQUFVLFNBQVUsSUFBSSxFQUFFLGdCQUFnQixPQUFPLEVBQUUsTUFBTSxFQUFFLEdBQUcsRUFBRSxNQUFNLENBQUM7QUFDNUUsV0FBSyxVQUFVLFlBQVksZUFBZSxvQkFBb0IsSUFBSSxHQUFHLFdBQVcsQ0FBQyxFQUFFLGtCQUFrQixPQUFPLEVBQUUsTUFBTSxFQUFFLEdBQUcsRUFBRSxNQUFNLENBQUM7QUFDbEksV0FBSyxXQUFXLElBQUksSUFBSTtBQUd4QixZQUFNLGNBQWMsT0FBTyxLQUFLO0FBQ2hDLFlBQU0sY0FBYyxPQUFPLEtBQUs7QUFDaEMsWUFBTSxTQUFTLFFBQVEsRUFBRSxJQUFJLGNBQWM7QUFDM0MsWUFBTSxTQUFTLEVBQUUsT0FBTztBQUV4QixZQUFNLFNBQVMsS0FBSyxJQUFJLFNBQVM7QUFDakMsYUFBTyxVQUFVLFFBQVUsSUFBSSxFQUFFLGdCQUFnQixRQUFRLFFBQVEsYUFBYSxhQUFhLENBQUM7QUFDNUYsYUFDRyxVQUFVLEdBQUcsY0FBYyxXQUFXLFVBQVUsQ0FBQyxFQUNqRCxrQkFBa0IsUUFBUSxRQUFRLGFBQWEsYUFBYSxDQUFDO0FBQ2hFLFdBQUssV0FBVyxJQUFJLE1BQU07QUFFMUIsWUFBTSxjQUFjLEtBQUssSUFDdEIsS0FBSyxTQUFTLGNBQWMsR0FBRyxTQUFTLGNBQWMsR0FBRyxHQUFHLEtBQUssVUFBVSxHQUFHLENBQUMsSUFBSTtBQUFBLFFBQ2xGLFlBQVk7QUFBQSxRQUNaLFVBQVUsT0FBTyxTQUFTO0FBQUEsUUFDMUIsT0FBTyxjQUFjLFlBQVk7QUFBQSxNQUNuQyxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLFdBQUssV0FBVyxJQUFJLFdBQVc7QUFHL0IsVUFBSSxLQUFLLFVBQVUsR0FBRyxNQUFNLEtBQUssY0FBYyxHQUFHLEdBQUc7QUFDbkQsY0FBTSxRQUFRLFNBQVMsY0FBYztBQUNyQyxjQUFNLFFBQVEsU0FBUyxlQUFlLE9BQU8sS0FBSztBQUNsRCxjQUFNLFVBQVUsS0FBSyxJQUNsQixLQUFLLE9BQU8sT0FBTyxHQUFHLEtBQUssY0FBYyxHQUFHLENBQUMsSUFBSTtBQUFBLFVBQ2hELFlBQVk7QUFBQSxVQUNaLFVBQVUsT0FBTyxTQUFTO0FBQUEsVUFDMUIsT0FBTztBQUFBLFFBQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUNoQixjQUFNLFFBQVEsS0FBSyxJQUFJLFNBQVM7QUFDaEMsY0FBTSxVQUFVLEtBQUssVUFBVSxJQUFJLEVBQUUsWUFBWSxRQUFRLElBQUksUUFBUSxHQUFHLFFBQVEsSUFBSSxRQUFRLENBQUM7QUFDN0YsYUFBSyxXQUFXLElBQUksQ0FBQyxTQUFTLEtBQUssQ0FBQztBQUFBLE1BQ3RDO0FBR0EsWUFBTSxRQUFRLEtBQUssVUFBVSxHQUFHO0FBQ2hDLFlBQU0sZ0JBQWdCLFFBQVEsS0FBSyxRQUFRLE1BQU0sQ0FBQyxZQUFZLFFBQVE7QUFDdEUsWUFBTSxhQUFhLGVBQWdCLE9BQU8sS0FBSyxLQUFNO0FBQ3JELFlBQU0sYUFBYSxRQUFRO0FBQzNCLFlBQU0sYUFBYSxFQUFFLFFBQVEsT0FBTyxJQUFJO0FBQ3hDLFlBQU0sYUFBYSxFQUFFLElBQUksY0FBYztBQUN2QyxZQUFNLGFBQWEsRUFBRSxPQUFPLGNBQWMsT0FBTyxLQUFLO0FBRXRELFdBQUssaUJBQWlCLEtBQUssT0FBTyxZQUFZLFlBQVksWUFBWSxZQUFZLElBQUk7QUFHdEYsVUFBSSxRQUFRLEtBQUssUUFBUSxHQUFHO0FBQzFCLGNBQU0sV0FBVyxLQUFLLElBQ25CLEtBQUssUUFBUSxFQUFFLElBQUksR0FBRyxFQUFFLFFBQVEsRUFBRSxPQUFPLGNBQWMsR0FBRyxFQUFFLElBQUksR0FBRyxFQUFFLE9BQU8sVUFBVSxFQUN0RixlQUFlLEVBQUUsZUFBZSxRQUFRLEtBQUssQ0FBQyxTQUFTLENBQUM7QUFDM0QsaUJBQVMsR0FBRyxlQUFlLENBQUMsWUFBa0M7QUFDNUQsZUFBSyxVQUFVLEtBQUssT0FBTztBQUFBLFFBQzdCLENBQUM7QUFDRCxhQUFLLFdBQVcsSUFBSSxRQUFRO0FBRzVCLFlBQUksY0FBYztBQUNoQixnQkFBTSxrQkFDSCxRQUFRLEtBQUssS0FBSyxjQUFjLEtBQUssS0FBSyxVQUFVLENBQUMsSUFBSSxLQUFLLGFBQWEsQ0FBQyxLQUM1RSxRQUFRLE1BQU0scUJBQXNCLEtBQUssY0FBYyxLQUFLLEtBQUssVUFBVSxDQUFDLElBQUksS0FBSyxhQUFhLENBQUM7QUFDdEcsZ0JBQU0sT0FBTyxLQUFLLElBQUksRUFBRSxJQUFJLElBQUksR0FBRztBQUNuQyxnQkFBTSxPQUFPLEVBQUU7QUFDZixnQkFBTSxPQUFPLEVBQUUsT0FBTyxFQUFFLE9BQU8sYUFBYSxJQUFJO0FBRWhELGdCQUFNLE9BQU8sS0FBSyxJQUFJLFVBQVUsTUFBTSxJQUFJO0FBQzFDLGdCQUFNLEtBQUssS0FBSyxJQUFJLFNBQVM7QUFDN0IsYUFDRyxVQUFVLGtCQUFrQixXQUFXLFNBQVUsQ0FBQyxFQUNsRCxnQkFBZ0IsQ0FBQyxPQUFPLEdBQUcsQ0FBQyxhQUFhLEdBQUcsTUFBTSxZQUFZLENBQUM7QUFDbEUsYUFDRyxVQUFVLEdBQUcsa0JBQWtCLFdBQVcsU0FBVSxDQUFDLEVBQ3JELGtCQUFrQixDQUFDLE9BQU8sR0FBRyxDQUFDLGFBQWEsR0FBRyxNQUFNLFlBQVksQ0FBQztBQUNwRSxnQkFBTSxPQUFPLEtBQUssSUFDZixLQUFLLEdBQUcsR0FBRyxxQkFBZ0I7QUFBQSxZQUMxQixZQUFZO0FBQUEsWUFDWixVQUFVLE9BQU8sU0FBUztBQUFBLFlBQzFCLE9BQU8sa0JBQWtCLFlBQVk7QUFBQSxVQUN2QyxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLGdCQUFNLE9BQU8sS0FBSyxJQUFJLEtBQUssR0FBRyxHQUFHLE1BQU0sS0FBSyxJQUFJLElBQUksVUFBVSxDQUFDLEVBQUUsZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBQ3ZHLGVBQUssR0FBRyxlQUFlLE1BQU07QUFDM0Isa0JBQU0sa0JBQWtCO0FBQ3hCLGlCQUFLLGNBQWMsR0FBRztBQUFBLFVBQ3hCLENBQUM7QUFDRCxlQUFLLElBQUksQ0FBQyxJQUFJLE1BQU0sSUFBSSxDQUFDO0FBQ3pCLGVBQUssV0FBVyxJQUFJLElBQUk7QUFBQSxRQUMxQjtBQUFBLE1BQ0YsV0FBVyxRQUFRLEdBQUc7QUFFcEIsY0FBTSxhQUFhLEtBQUssSUFDckIsS0FBSyxFQUFFLEdBQUcsRUFBRSxPQUFPLEVBQUUsT0FBTyxHQUFHLEVBQUUsR0FBRyxFQUFFLElBQUksRUFDMUMsZUFBZSxFQUFFLGVBQWUsS0FBSyxXQUFXLENBQUM7QUFDcEQsbUJBQVcsR0FBRyxlQUFlLE1BQU07QUFDakMsZ0JBQU0sa0JBQWtCO0FBQ3hCLGNBQUksS0FBSyxZQUFZO0FBQ25CLGlCQUFLLGdCQUFnQjtBQUFBLFVBQ3ZCO0FBQUEsUUFDRixDQUFDO0FBQ0QsYUFBSyxXQUFXLElBQUksVUFBVTtBQUFBLE1BQ2hDO0FBR0EsWUFBTSxPQUFPLEtBQUssSUFBSSxTQUFTO0FBQy9CLFdBQUssVUFBVSxTQUFVLElBQUksRUFBRSxnQkFBZ0IsT0FBTyxFQUFFLE1BQU0sRUFBRSxHQUFHLEVBQUUsTUFBTSxDQUFDO0FBQzVFLFdBQUssVUFBVSxHQUFHLFNBQVUsQ0FBQyxFQUFFLGtCQUFrQixPQUFPLEVBQUUsTUFBTSxFQUFFLEdBQUcsRUFBRSxNQUFNLENBQUM7QUFDOUUsV0FBSyxXQUFXLElBQUksSUFBSTtBQUV4QixZQUFNLGNBQWMsS0FBSyxJQUN0QixLQUFLLFFBQVEsSUFBSSxFQUFFLE9BQU8sRUFBRSxPQUFPLEdBQUcsWUFBWTtBQUFBLFFBQ2pELFlBQVk7QUFBQSxRQUNaLFVBQVUsT0FBTyxTQUFTO0FBQUEsUUFDMUIsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRyxHQUFHO0FBRW5CLFlBQU0sY0FBYyxLQUFLLElBQ3RCLEtBQUssUUFBUSxFQUFFLEtBQUssT0FBTyxLQUFLLEtBQUssRUFBRSxPQUFPLEVBQUUsT0FBTyxHQUFHLEdBQUcsS0FBSyxhQUFhLEdBQUcsQ0FBQyxJQUFJO0FBQUEsUUFDdEYsWUFBWTtBQUFBLFFBQ1osVUFBVSxPQUFPLFNBQVM7QUFBQSxRQUMxQixPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLFdBQUssV0FBVyxJQUFJLENBQUMsYUFBYSxXQUFXLENBQUM7QUFHOUMsWUFBTSxPQUFPLEtBQUssSUFBSSxTQUFTO0FBQy9CLFdBQ0csVUFBVSxXQUFXLFVBQVcsV0FBVyxVQUFXLFNBQVUsSUFBSSxFQUNwRSxnQkFBZ0IsT0FBTyxFQUFFLE1BQU0sRUFBRSxHQUFHLEVBQUUsTUFBTSxDQUFDO0FBQ2hELFdBQ0csVUFBVSxXQUFXLElBQUksR0FBRyxXQUFXLFVBQVcsV0FBVyxXQUFXLFNBQVUsQ0FBQyxFQUNuRixrQkFBa0IsT0FBTyxFQUFFLE1BQU0sRUFBRSxHQUFHLEVBQUUsTUFBTSxDQUFDO0FBQ2xELFdBQUssV0FBVyxJQUFJLElBQUk7QUFHeEIsWUFBTSxhQUFhLEtBQUssSUFDckIsTUFBTSxFQUFFLEdBQUcsRUFBRSxPQUFPLEVBQUUsT0FBTyxLQUFLLGFBQWEsRUFDL0MsU0FBUyxXQUFXLE9BQU8sSUFBSTtBQUNsQyxZQUFNLFVBQVUsS0FBSyxLQUFLLEVBQUUsSUFBSSxNQUFNLFdBQVcsUUFBUSxFQUFFLE9BQU8sTUFBTSxXQUFXLE1BQU0sSUFBSTtBQUM3RixpQkFBVyxTQUFTLE9BQU87QUFDM0IsV0FBSyxXQUFXLElBQUksVUFBVTtBQUU5QixVQUFJLFVBQVU7QUFDWixjQUFNLFNBQVMsS0FBSyxJQUNqQixLQUFLLEVBQUUsR0FBRyxFQUFFLE9BQU8sRUFBRSxPQUFPLE1BQU0sR0FBRyxLQUFLLGFBQWEsR0FBRyxDQUFDLElBQUk7QUFBQSxVQUM5RCxZQUFZO0FBQUEsVUFDWixVQUFVLE9BQU8sU0FBUztBQUFBLFVBQzFCLE9BQU87QUFBQSxVQUNQLFFBQVE7QUFBQSxVQUNSLGlCQUFpQjtBQUFBLFFBQ25CLENBQUMsRUFDQSxVQUFVLEdBQUc7QUFDaEIsY0FBTSxRQUFRLEtBQUssSUFDaEIsS0FBSyxFQUFFLEdBQUcsRUFBRSxPQUFPLEVBQUUsT0FBTyxLQUFLLGtCQUFhO0FBQUEsVUFDN0MsWUFBWTtBQUFBLFVBQ1osVUFBVSxPQUFPLFNBQVM7QUFBQSxVQUMxQixPQUFPO0FBQUEsUUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLGFBQUssV0FBVyxJQUFJLENBQUMsUUFBUSxLQUFLLENBQUM7QUFBQSxNQUNyQyxXQUFXLFVBQVU7QUFFbkIsY0FBTSxXQUFXLEVBQUUsT0FBTyxFQUFFLE9BQU87QUFDbkMsY0FBTSxjQUFjLE9BQU8sS0FBSztBQUNoQyxjQUFNLGFBQWEsS0FBSyxJQUFJLEVBQUUsSUFBSSxNQUFNLEVBQUU7QUFFMUMsYUFBSyxtQkFBbUIsRUFBRSxJQUFJLFlBQVksVUFBVSxhQUFhLFVBQUssTUFBTSxLQUFLLGtCQUFrQixFQUFFLENBQUM7QUFDdEcsYUFBSyxtQkFBbUIsRUFBRSxJQUFJLFlBQVksVUFBVSxhQUFhLEtBQUssTUFBTSxLQUFLLGtCQUFrQixDQUFDLENBQUM7QUFHckcsY0FBTSxZQUFZLE9BQU8sS0FBSztBQUM5QixjQUFNLFlBQVksT0FBTyxLQUFLO0FBQzlCLGNBQU0sTUFBTSxLQUFLLElBQUksU0FBUztBQUM5QixZQUFJLFVBQVUsUUFBVSxJQUFJLEVBQUUsZ0JBQWdCLEVBQUUsSUFBSSxZQUFZLEdBQUcsV0FBVyxZQUFZLEdBQUcsV0FBVyxXQUFXLENBQUM7QUFDcEgsWUFBSSxVQUFVLEtBQUssVUFBVSxDQUFDLEVBQUUsa0JBQWtCLEVBQUUsSUFBSSxZQUFZLEdBQUcsV0FBVyxZQUFZLEdBQUcsV0FBVyxXQUFXLENBQUM7QUFDeEgsY0FBTSxPQUFPLEtBQUssSUFDZixLQUFLLEVBQUUsR0FBRyxVQUFVLEdBQUcsS0FBSyxhQUFhLEdBQUcsQ0FBQyxJQUFJO0FBQUEsVUFDaEQsWUFBWTtBQUFBLFVBQ1osVUFBVSxPQUFPLFNBQVM7QUFBQSxVQUMxQixPQUFPO0FBQUEsUUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLGNBQU0sT0FBTyxLQUFLLElBQUksS0FBSyxFQUFFLEdBQUcsVUFBVSxXQUFXLFNBQVMsRUFBRSxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFDdEcsYUFBSyxHQUFHLGVBQWUsTUFBTTtBQUMzQixnQkFBTSxrQkFBa0I7QUFDeEIsZUFBSyxrQkFBa0IsQ0FBQztBQUFBLFFBQzFCLENBQUM7QUFDRCxhQUFLLFdBQVcsSUFBSSxDQUFDLEtBQUssTUFBTSxJQUFJLENBQUM7QUFHckMsY0FBTSxRQUFRLEtBQUssSUFBSSxFQUFFLElBQUksSUFBSSxHQUFHO0FBQ3BDLGNBQU0sUUFBUSxPQUFPLEtBQUs7QUFDMUIsY0FBTSxRQUFRLEVBQUUsT0FBTyxFQUFFLE9BQU8sUUFBUSxLQUFLLE9BQU8sSUFBSTtBQUN4RCxjQUFNLFlBQVksUUFBUSxLQUFNLFFBQVEsS0FBSyxLQUFLLFVBQVUsQ0FBQyxNQUFNLEtBQUssS0FBSyxhQUFhLENBQUMsTUFBTTtBQUNqRyxjQUFNLFlBQVksWUFBWSxrQkFBa0I7QUFFaEQsY0FBTSxPQUFPLEtBQUssSUFBSSxVQUFVLEVBQUUsR0FBRyxLQUFLO0FBQzFDLGNBQU0sS0FBSyxLQUFLLElBQUksU0FBUztBQUM3QixXQUNHLFVBQVUsY0FBYyxVQUFXLFNBQVUsQ0FBQyxFQUM5QyxnQkFBZ0IsQ0FBQyxRQUFRLEdBQUcsQ0FBQyxRQUFRLEdBQUcsT0FBTyxPQUFPLENBQUM7QUFDMUQsV0FDRyxVQUFVLEdBQUcsY0FBYyxXQUFXLFVBQVUsQ0FBQyxFQUNqRCxrQkFBa0IsQ0FBQyxRQUFRLEdBQUcsQ0FBQyxRQUFRLEdBQUcsT0FBTyxPQUFPLENBQUM7QUFDNUQsY0FBTSxPQUFPLEtBQUssSUFDZixLQUFLLEdBQUcsR0FBRyxXQUFXO0FBQUEsVUFDckIsWUFBWTtBQUFBLFVBQ1osVUFBVSxPQUFPLFNBQVM7QUFBQSxVQUMxQixPQUFPO0FBQUEsUUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLGNBQU0sT0FBTyxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsT0FBTyxLQUFLLElBQUksSUFBSSxLQUFLLENBQUMsRUFBRSxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFDbkcsYUFBSyxHQUFHLGVBQWUsTUFBTTtBQUMzQixnQkFBTSxrQkFBa0I7QUFDeEIsZUFBSyxvQkFBb0I7QUFBQSxRQUMzQixDQUFDO0FBQ0QsYUFBSyxJQUFJLENBQUMsSUFBSSxNQUFNLElBQUksQ0FBQztBQUN6QixhQUFLLFdBQVcsSUFBSSxJQUFJO0FBQUEsTUFDMUIsT0FBTztBQUVMLGNBQU0sVUFBVSxLQUFLLElBQ2xCLEtBQUssRUFBRSxHQUFHLEVBQUUsT0FBTyxFQUFFLE9BQU8sR0FBRyxlQUFVO0FBQUEsVUFDeEMsWUFBWTtBQUFBLFVBQ1osVUFBVSxPQUFPLFNBQVM7QUFBQSxVQUMxQixPQUFPO0FBQUEsUUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLGFBQUssV0FBVyxJQUFJLE9BQU87QUFBQSxNQUM3QjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGlCQUNOLEtBQ0EsT0FDQSxPQUNBLE9BQ0EsT0FDQSxPQUNBLE1BQ007QUFDTixVQUFJLFNBQVMsR0FBRztBQUNkLGNBQU0sV0FBVyxLQUFLLElBQ25CLEtBQUssUUFBUSxRQUFRLEdBQUcsUUFBUSxRQUFRLEdBQUcsYUFBYTtBQUFBLFVBQ3ZELFlBQVk7QUFBQSxVQUNaLFVBQVUsT0FBTyxTQUFTO0FBQUEsVUFDMUIsT0FBTztBQUFBLFFBQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUNoQixhQUFLLFdBQVcsSUFBSSxRQUFRO0FBQzVCO0FBQUEsTUFDRjtBQUVBLFlBQU0sTUFBTSxXQUFXLEdBQUc7QUFDMUIsWUFBTSxVQUFVLFFBQVEsSUFBSSxJQUFJLFFBQVEsSUFBSSxJQUFJO0FBQ2hELFlBQU0sT0FBTyxLQUFLLEtBQUssUUFBUSxPQUFPO0FBQ3RDLFlBQU0sT0FBTyxLQUFLLElBQUksT0FBTyxPQUFPO0FBRXBDLFlBQU0sUUFBUSxRQUFRLEtBQUssSUFBSSxHQUFHLElBQUk7QUFDdEMsWUFBTSxRQUFRLFFBQVEsS0FBSyxJQUFJLEdBQUcsSUFBSTtBQUN0QyxZQUFNLE9BQU8sUUFBUSxJQUFJLE1BQU07QUFDL0IsWUFBTSxPQUFPO0FBQ2IsWUFBTSxjQUFjLEtBQUssSUFBSyxRQUFRLE9BQVEsTUFBTyxRQUFRLE9BQVEsTUFBTSxRQUFRLElBQUksT0FBTyxRQUFRLElBQUksT0FBTyxJQUFJO0FBRXJILGVBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGNBQU0sS0FBSyxJQUFJO0FBQ2YsY0FBTSxLQUFLLEtBQUssTUFBTSxJQUFJLE9BQU87QUFDakMsY0FBTSxLQUFLLFNBQVMsS0FBSyxRQUFRLFFBQVEsS0FBSyxJQUFJLFNBQVMsUUFBUSxLQUFLLFVBQVUsSUFBSSxLQUFLLElBQUksU0FBUyxLQUFLLElBQUksT0FBTztBQUN4SCxjQUFNLEtBQUssU0FBUyxLQUFLLE9BQU87QUFDaEMsY0FBTSxLQUFLLEtBQUssSUFBSSxNQUFNLElBQUksSUFBSSxHQUFHLEVBQUUsU0FBUyxXQUFXO0FBQzNELGFBQUssV0FBVyxJQUFJLEVBQUU7QUFDdEIsWUFBSSxRQUFRLEdBQUc7QUFDYixlQUFLLGlCQUFpQixLQUFLLEVBQUUsSUFBSSxJQUFJLEdBQUcsQ0FBQztBQUFBLFFBQzNDO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGlCQUNOLEdBQ0EsR0FDQSxHQUNBLEdBQ0EsTUFDQSxTQUNNO0FBRU4sWUFBTSxTQUFTLEtBQUssSUFBSSxTQUFTO0FBQ2pDLGFBQU8sVUFBVSxTQUFVLElBQUksRUFBRSxnQkFBZ0IsR0FBRyxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQy9ELGFBQU8sVUFBVSxLQUFLLFNBQVUsQ0FBQyxFQUFFLGtCQUFrQixHQUFHLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFDbkUsV0FBSyxXQUFXLElBQUksTUFBTTtBQUUxQixZQUFNLEtBQUssSUFBSSxJQUFJO0FBQ25CLFlBQU0sU0FBUyxLQUFLLE1BQU0sSUFBSSxJQUFJO0FBR2xDLFlBQU0sYUFBYSxLQUFLLElBQ3JCLEtBQUssSUFBSSxLQUFLLE9BQU8sS0FBSyxLQUFLLGtCQUFrQjtBQUFBLFFBQ2hELFlBQVk7QUFBQSxRQUNaLFVBQVUsT0FBTyxTQUFTO0FBQUEsUUFDMUIsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUNoQixXQUFLLFdBQVcsSUFBSSxVQUFVO0FBRzlCLFlBQU0sU0FBUyxJQUFJO0FBQ25CLFlBQU0sU0FBUyxLQUFLLE9BQU8sS0FBSztBQUNoQyxZQUFNLFNBQVMsSUFBSTtBQUNuQixZQUFNLFNBQVMsVUFBVSxPQUFPLEtBQUs7QUFDckMsV0FBSyxpQkFBaUIsSUFBSSxlQUFBQSxRQUFPLEtBQUssVUFBVSxRQUFRLFFBQVEsUUFBUSxNQUFNO0FBRTlFLFlBQU0sT0FBTyxLQUFLLElBQUksU0FBUztBQUMvQixXQUFLLFVBQVUsUUFBVSxHQUFHLEVBQUUsZ0JBQWdCLFFBQVEsUUFBUSxRQUFRLFFBQVEsRUFBRTtBQUNoRixXQUFLLFVBQVUsR0FBRyxVQUFVLElBQUksRUFBRSxrQkFBa0IsUUFBUSxRQUFRLFFBQVEsUUFBUSxFQUFFO0FBQ3RGLFdBQUssV0FBVyxJQUFJLElBQUk7QUFFeEIsV0FBSyxlQUFlLEtBQUssSUFBSSxTQUFTO0FBQ3RDLFdBQUssV0FBVyxJQUFJLEtBQUssWUFBWTtBQUVyQyxZQUFNLFFBQVEsS0FBSyxJQUFJLE1BQU0sSUFBSSxTQUFTLFNBQVMsTUFBTSxnQkFBZ0I7QUFDekUsWUFBTSxVQUFVLEtBQUssS0FBSyxTQUFTLE1BQU0sS0FBTSxTQUFTLE9BQVEsR0FBRztBQUNuRSxZQUFNLFNBQVMsT0FBTztBQUN0QixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLFdBQVcsSUFBSSxLQUFLO0FBRXpCLFlBQU0sU0FBUyxLQUFLLElBQ2pCLEtBQUssSUFBSSxTQUFTLFVBQVUsT0FBTyxLQUFLLEtBQUssdUNBQStCO0FBQUEsUUFDM0UsWUFBWTtBQUFBLFFBQ1osVUFBVSxPQUFPLFNBQVM7QUFBQSxRQUMxQixPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLFdBQUssV0FBVyxJQUFJLE1BQU07QUFHMUIsWUFBTSxRQUFRLEtBQUssSUFDaEIsS0FBSyxJQUFJLFNBQVMsU0FBUyxHQUFHLFFBQVEsTUFBTSxFQUM1QyxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFDekMsWUFBTSxHQUFHLGVBQWUsTUFBTTtBQUM1QixjQUFNLGtCQUFrQjtBQUN4QixhQUFLLG1CQUFtQjtBQUFBLE1BQzFCLENBQUM7QUFDRCxXQUFLLFdBQVcsSUFBSSxLQUFLO0FBR3pCLFlBQU0sV0FBVyxJQUFJLFVBQVUsT0FBTyxJQUFJO0FBQzFDLFlBQU0sU0FBUyxJQUFJLFVBQVUsT0FBTyxLQUFLO0FBRXpDLFlBQU0sVUFBVSxLQUFLLElBQ2xCLEtBQUssSUFBSSxZQUFZLE9BQU8sSUFBSSxLQUFLLGtCQUFrQjtBQUFBLFFBQ3RELFlBQVk7QUFBQSxRQUNaLFVBQVUsT0FBTyxTQUFTO0FBQUEsUUFDMUIsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUNoQixXQUFLLFdBQVcsSUFBSSxPQUFPO0FBRTNCLFlBQU0sT0FBTyxJQUFJO0FBQ2pCLFlBQU0sU0FBUyxPQUFPLElBQUk7QUFDMUIsWUFBTSxPQUFPLEtBQUssSUFBSSxJQUFJLEtBQUssT0FBTyxVQUFVLE9BQU8sS0FBSyxNQUFNLFVBQVUsQ0FBQyxDQUFDO0FBQzlFLFlBQU0sUUFBUSxZQUFZLE9BQU8sS0FBSyxNQUFNLE9BQU87QUFDbkQsWUFBTSxRQUFRLFFBQVEsT0FBTztBQUU3QixXQUFLO0FBQUEsUUFDSDtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0EscUJBQWtCLEtBQUssWUFBWTtBQUFBLFFBQ25DO0FBQUEsUUFDQSxLQUFLLGVBQWU7QUFBQSxRQUNwQjtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQSxNQUFNLEtBQUssbUJBQW1CO0FBQUEsTUFDaEM7QUFFQSxXQUFLO0FBQUEsUUFDSDtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0EscUJBQWtCLEtBQUssYUFBYTtBQUFBLFFBQ3BDO0FBQUEsUUFDQSxLQUFLLGdCQUFnQjtBQUFBLFFBQ3JCO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBLE1BQU0sS0FBSyxtQkFBbUI7QUFBQSxNQUNoQztBQUFBLElBQ0Y7QUFBQSxJQUVRLGNBQ04sR0FDQSxHQUNBLEdBQ0EsR0FDQSxPQUNBLEtBQ0EsU0FDQSxXQUNBLE1BQ0EsVUFDQSxTQUNNO0FBQ04sWUFBTSxJQUFJLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQztBQUNqQyxZQUFNLElBQUksS0FBSyxJQUFJLFNBQVM7QUFDNUIsUUFBRSxVQUFVLFVBQVUsWUFBWSxTQUFVLENBQUMsRUFBRSxnQkFBZ0IsQ0FBQyxJQUFJLEdBQUcsQ0FBQyxJQUFJLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFDdEYsUUFBRSxVQUFVLEdBQUcsVUFBVSxVQUFXLFNBQVUsQ0FBQyxFQUFFLGtCQUFrQixDQUFDLElBQUksR0FBRyxDQUFDLElBQUksR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUUxRixZQUFNLElBQUksS0FBSyxJQUNaLEtBQUssR0FBRyxPQUFPLEtBQUssSUFBSSxPQUFPO0FBQUEsUUFDOUIsWUFBWTtBQUFBLFFBQ1osVUFBVSxPQUFPLFNBQVM7QUFBQSxRQUMxQixPQUFPLFVBQVUsWUFBWTtBQUFBLE1BQy9CLENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsWUFBTSxJQUFJLEtBQUssSUFDWixLQUFLLEdBQUcsT0FBTyxJQUFJLEdBQUcsS0FBSztBQUFBLFFBQzFCLFlBQVk7QUFBQSxRQUNaLFVBQVUsT0FBTyxRQUFRO0FBQUEsUUFDekIsT0FBTyxVQUFVLFlBQVk7QUFBQSxNQUMvQixDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLFlBQU0sTUFBTSxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsR0FBRyxLQUFLLElBQUksSUFBSSxDQUFDLENBQUMsRUFBRSxlQUFlLEVBQUUsZUFBZSxRQUFRLENBQUM7QUFDN0YsVUFBSSxHQUFHLGVBQWUsTUFBTTtBQUMxQixjQUFNLGtCQUFrQjtBQUN4QixnQkFBUTtBQUFBLE1BQ1YsQ0FBQztBQUVELFFBQUUsSUFBSSxDQUFDLEdBQUcsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUNwQixXQUFLLFdBQVcsSUFBSSxDQUFDO0FBQUEsSUFDdkI7QUFBQSxJQUVRLG1CQUFtQixHQUFXLEdBQVcsTUFBYyxRQUFnQixTQUEyQjtBQUN4RyxZQUFNLElBQUksS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBQ2pDLFlBQU0sSUFBSSxLQUFLLElBQUksU0FBUztBQUM1QixRQUFFLFVBQVUsU0FBVSxDQUFDLEVBQUUsZ0JBQWdCLENBQUMsT0FBTyxHQUFHLENBQUMsT0FBTyxHQUFHLE1BQU0sTUFBTSxDQUFDO0FBQzVFLFFBQUUsVUFBVSxHQUFHLFNBQVUsQ0FBQyxFQUFFLGtCQUFrQixDQUFDLE9BQU8sR0FBRyxDQUFDLE9BQU8sR0FBRyxNQUFNLE1BQU0sQ0FBQztBQUNqRixZQUFNLElBQUksS0FBSyxJQUNaLEtBQUssR0FBRyxJQUFJLFFBQVE7QUFBQSxRQUNuQixZQUFZO0FBQUEsUUFDWixVQUFVLE9BQU8sS0FBSyxTQUFTO0FBQUEsUUFDL0IsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUNoQixZQUFNLE1BQU0sS0FBSyxJQUFJLEtBQUssR0FBRyxHQUFHLEtBQUssSUFBSSxJQUFJLElBQUksR0FBRyxLQUFLLElBQUksSUFBSSxJQUFJLENBQUMsRUFBRSxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFDOUcsVUFBSSxHQUFHLGVBQWUsTUFBTTtBQUMxQixjQUFNLGtCQUFrQjtBQUN4QixnQkFBUTtBQUFBLE1BQ1YsQ0FBQztBQUNELFFBQUUsSUFBSSxDQUFDLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFDakIsV0FBSyxXQUFXLElBQUksQ0FBQztBQUFBLElBQ3ZCO0FBQUEsSUFFUSxpQkFDTixHQUNBLEdBQ0EsTUFDQSxNQUNBLFNBQ0EsUUFBUSxXQUNSLFVBQ007QUFDTixZQUFNLElBQUksS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBQ2pDLFlBQU0sS0FBSyxLQUFLLElBQUksT0FBTyxHQUFHLEdBQUcsT0FBTyxHQUFHLFNBQVUsQ0FBQyxFQUFFLGVBQWUsR0FBRyxPQUFRO0FBQ2xGLFlBQU0sTUFBTSxLQUFLLElBQ2QsS0FBSyxHQUFHLEdBQUcsTUFBTTtBQUFBLFFBQ2hCLFlBQVk7QUFBQSxRQUNaLFVBQVUsYUFBYSxPQUFPLEtBQUssU0FBUztBQUFBLFFBQzVDO0FBQUEsTUFDRixDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLFlBQU0sTUFBTSxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsS0FBSyxJQUFJLElBQUksSUFBSSxHQUFHLEtBQUssSUFBSSxJQUFJLElBQUksQ0FBQyxFQUFFLGVBQWUsRUFBRSxlQUFlLEtBQUssQ0FBQztBQUM5RyxVQUFJLEdBQUcsZUFBZSxPQUFPO0FBQzdCLFFBQUUsSUFBSSxDQUFDLElBQUksS0FBSyxHQUFHLENBQUM7QUFDcEIsV0FBSyxTQUFTLElBQUksQ0FBQztBQUFBLElBQ3JCO0FBQUEsSUFFUSwyQkFBaUM7QUFDdkMsVUFBSSxDQUFDLEtBQUssaUJBQWtCO0FBQzVCLFlBQU0sRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFLElBQUksS0FBSztBQUM1QixZQUFNLFFBQVEsZUFBQUEsUUFBTyxLQUFLLE1BQU0sS0FBSyxhQUFhLGtCQUFrQixHQUFHLENBQUM7QUFDeEUsWUFBTSxRQUFRLFNBQVMsT0FBTyxVQUFXLFNBQVMsT0FBTyxXQUFXO0FBRXBFLFdBQUssaUJBQWlCLE1BQU07QUFDNUIsVUFBSSxRQUFRLEdBQUc7QUFDYixhQUFLLGlCQUFpQixVQUFVLE9BQU8sQ0FBQyxFQUFFLGdCQUFnQixJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUssSUFBSSxJQUFJLElBQUksS0FBSyxLQUFLLEdBQUcsSUFBSSxHQUFHLENBQUM7QUFBQSxNQUNoSDtBQUVBLFVBQUksS0FBSyxvQkFBb0I7QUFDM0IsY0FBTSxRQUFRLFNBQVMsT0FBTyx1QkFBUSxTQUFTLE9BQU8sdUJBQVE7QUFDOUQsYUFBSyxtQkFBbUIsUUFBUSxLQUFLO0FBQUEsTUFDdkM7QUFBQSxJQUNGO0FBQUE7QUFBQTtBQUFBO0FBQUEsSUFNTyxlQUFlLFNBQXVCO0FBQzNDLFlBQU0sS0FBSyxLQUFLLElBQUksU0FBUyxHQUFHLElBQUk7QUFDcEMsV0FBSyxXQUFXO0FBRWhCLFVBQUksQ0FBQyxLQUFLLHNCQUFzQixDQUFDLEtBQUssZ0JBQWdCO0FBRXBELGFBQUssYUFBYSxLQUFLLElBQUksR0FBRyxLQUFLLGFBQWEsRUFBRTtBQUNsRCxhQUFLLHlCQUF5QjtBQUc5QixZQUFJLEtBQUssWUFBWTtBQUNuQixlQUFLLGdCQUFnQjtBQUNyQixlQUFLLGFBQWEsS0FBSztBQUN2QixxQkFBVyxRQUFRLEtBQUssa0JBQWtCO0FBQ3hDLGlCQUFLLEdBQUcsSUFBSSxLQUFLLEtBQUssS0FBSyxJQUFJLEtBQUssWUFBWSxLQUFLLEVBQUUsSUFBSTtBQUMzRCxpQkFBSyxHQUFHLFFBQVEsS0FBSyxJQUFJLEtBQUssWUFBWSxNQUFNLEtBQUssRUFBRSxJQUFJO0FBQUEsVUFDN0Q7QUFDQSxxQkFBVyxNQUFNLEtBQUssYUFBYTtBQUNqQyxlQUFHLEtBQUssS0FBSyxHQUFHLFFBQVE7QUFDeEIsZ0JBQUksR0FBRyxLQUFLLElBQUksS0FBSyxNQUFNLFFBQVEsS0FBSztBQUN0QyxpQkFBRyxLQUFLLElBQUk7QUFDWixpQkFBRyxLQUFLLElBQUksZUFBQUEsUUFBTyxLQUFLLFFBQVEsSUFBSSxLQUFLLE1BQU0sU0FBUyxFQUFFO0FBQUEsWUFDNUQ7QUFBQSxVQUNGO0FBQ0EsY0FBSSxLQUFLLGdCQUFnQixHQUFHO0FBQzFCLGlCQUFLLGFBQWE7QUFDbEIsaUJBQUssZUFBZSxlQUFBQSxRQUFPLEtBQUssUUFBUSxJQUFJLEVBQUU7QUFDOUMsaUJBQUssaUJBQWlCO0FBQ3RCLHVCQUFXLFFBQVEsS0FBSyxrQkFBa0I7QUFDeEMsbUJBQUssR0FBRyxJQUFJLEtBQUs7QUFDakIsbUJBQUssR0FBRyxRQUFRO0FBQUEsWUFDbEI7QUFDQSxpQkFBSyxxQkFBcUI7QUFDMUIsaUJBQUssZ0JBQWdCO0FBQUEsVUFDdkI7QUFBQSxRQUNGLFdBQVcsS0FBSyxTQUFTLGFBQWEsS0FBSyxjQUFjLEdBQUc7QUFDMUQsZUFBSyxnQkFBZ0I7QUFDckIsY0FBSSxLQUFLLGdCQUFnQixHQUFHO0FBQzFCLGlCQUFLLGlCQUFpQjtBQUFBLFVBQ3hCO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFHQSxZQUFNLFFBQVEsT0FBTyxPQUFPLEtBQUssSUFBSSxLQUFLLFVBQVUsR0FBRztBQUN2RCxlQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixjQUFNLE9BQU8sS0FBSyxjQUFjLENBQUM7QUFDakMsWUFBSSxDQUFDLEtBQU07QUFDWCxZQUFJLEtBQUssa0JBQWtCLENBQWMsR0FBRztBQUMxQyxlQUFLLFNBQVMsTUFBTSxRQUFRLElBQUk7QUFDaEMsZUFBSyxTQUFTLE9BQU8sUUFBUSxJQUFJO0FBQUEsUUFDbkMsT0FBTztBQUNMLGVBQUssU0FBUyxDQUFDO0FBQ2YsZUFBSyxTQUFTLENBQUM7QUFBQSxRQUNqQjtBQUFBLE1BQ0Y7QUFHQSxXQUFLLG9CQUFvQixFQUFFO0FBQUEsSUFDN0I7QUFBQSxJQUVRLG9CQUFvQixJQUFrQjtBQUM1QyxVQUFJLEtBQUssY0FBYyxHQUFHO0FBQ3hCLGFBQUssZUFBZTtBQUNwQjtBQUFBLE1BQ0Y7QUFDQSxZQUFNLE9BQU8sVUFBVSxjQUFjO0FBQ3JDLFVBQUksQ0FBQyxLQUFNO0FBQ1gsWUFBTSxNQUFNLEtBQUssQ0FBQztBQUNsQixVQUFJLENBQUMsSUFBSztBQUVWLFVBQUksSUFBSSxRQUFRLEVBQUUsR0FBRyxXQUFXLElBQUksS0FBSyxDQUFDLElBQUksTUFBTTtBQUNsRCxhQUFLLGtCQUFrQixDQUFDO0FBQ3hCLGFBQUssY0FBYztBQUFBLE1BQ3JCLFdBQVcsSUFBSSxRQUFRLEVBQUUsR0FBRyxXQUFXLElBQUksS0FBSyxDQUFDLElBQUksS0FBSztBQUN4RCxhQUFLLGtCQUFrQixFQUFFO0FBQ3pCLGFBQUssY0FBYztBQUFBLE1BQ3JCLFdBQVcsSUFBSSxRQUFRLENBQUMsR0FBRyxTQUFTO0FBQ2xDLGFBQUssb0JBQW9CO0FBQ3pCLGFBQUssY0FBYztBQUFBLE1BQ3JCLFdBQVcsSUFBSSxRQUFRLENBQUMsR0FBRyxTQUFTO0FBQ2xDLGFBQUssbUJBQW1CO0FBQ3hCLGFBQUssY0FBYztBQUFBLE1BQ3JCLFdBQVcsSUFBSSxRQUFRLENBQUMsR0FBRyxTQUFTO0FBQ2xDLFlBQUksS0FBSyxXQUFZLE1BQUssZ0JBQWdCO0FBQUEsWUFDckMsTUFBSyxtQkFBbUI7QUFDN0IsYUFBSyxjQUFjO0FBQUEsTUFDckI7QUFBQSxJQUNGO0FBQUEsSUFFQSxPQUFPLE9BQWUsT0FBcUI7QUFDekMsV0FBSyxlQUFlLEtBQUs7QUFBQSxJQUMzQjtBQUFBLEVBQ0Y7OztBRWxxREEsTUFBQUMsaUJBQW1CO0FBS1osTUFBTSxlQUFOLGNBQTJCLGVBQUFDLFFBQU8sTUFBTTtBQUFBLElBQ3JDO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBLGFBQWE7QUFBQSxJQUVyQixjQUFjO0FBQ1osWUFBTSxjQUFjO0FBQUEsSUFDdEI7QUFBQSxJQUVBLEtBQUssTUFBa0M7QUFDckMsV0FBSyxhQUFhO0FBQ2xCLFlBQU0sSUFBSSxRQUFRLE9BQU8sU0FBUyxXQUFXLE9BQU8sQ0FBQztBQUNyRCxXQUFLLFFBQVE7QUFBQSxRQUNYLE9BQU8sT0FBTyxTQUFTLEVBQUUsS0FBSyxJQUFJLE9BQU8sRUFBRSxLQUFLLElBQUk7QUFBQSxRQUNwRCxpQkFBaUIsT0FBTyxTQUFTLEVBQUUsZUFBZSxJQUFJLE9BQU8sRUFBRSxlQUFlLElBQUk7QUFBQSxRQUNsRixhQUFhLE9BQU8sU0FBUyxFQUFFLFdBQVcsSUFBSSxPQUFPLEVBQUUsV0FBVyxJQUFJO0FBQUEsUUFDdEUsYUFBYSxPQUFPLFNBQVMsRUFBRSxXQUFXLElBQUksT0FBTyxFQUFFLFdBQVcsSUFBSTtBQUFBLFFBQ3RFLFVBQVUsT0FBTyxTQUFTLEVBQUUsUUFBUSxJQUFJLE9BQU8sRUFBRSxRQUFRLElBQUk7QUFBQSxRQUM3RCxZQUFZLE9BQU8sU0FBUyxFQUFFLFVBQVUsSUFBSSxPQUFPLEVBQUUsVUFBVSxJQUFJO0FBQUEsUUFDbkUsa0JBQWtCLE9BQU8sU0FBUyxFQUFFLGdCQUFnQixJQUFJLE9BQU8sRUFBRSxnQkFBZ0IsSUFBSTtBQUFBLFFBQ3JGLFVBQVUsT0FBTyxTQUFTLEVBQUUsUUFBUSxJQUFJLE9BQU8sRUFBRSxRQUFRLElBQUk7QUFBQSxRQUM3RCxNQUFNLEVBQUUsUUFBUSxZQUFZLGdCQUFnQjtBQUFBLFFBQzVDLGdCQUFnQixRQUFRLEVBQUUsY0FBYztBQUFBLE1BQzFDO0FBQUEsSUFDRjtBQUFBLElBRUEsU0FBZTtBQUNiLFdBQUssYUFBYTtBQUNsQixZQUFNLE9BQU8sSUFBSTtBQUNqQixrQkFBWSxVQUFVLFVBQVU7QUFDaEMsWUFBTSxLQUFLLG1CQUFtQixJQUFJO0FBRWxDLFdBQUssS0FBSyxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsYUFBYSxFQUFFLFVBQVUsR0FBRztBQUMzRCxXQUFLLFVBQVUsS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBRXRDLFdBQUssWUFBWTtBQUVqQixZQUFNLFdBQVcsTUFBTTtBQUNyQixZQUFJLENBQUMsS0FBSyxNQUFNLFNBQVMsY0FBYyxFQUFHO0FBQzFDLGFBQUssWUFBWTtBQUFBLE1BQ25CO0FBQ0EsV0FBSyxNQUFNLEdBQUcsVUFBVSxRQUFRO0FBRWhDLFlBQU0sWUFBWSxDQUFDLE1BQXFCO0FBQ3RDLFlBQUksRUFBRSxTQUFTLFdBQVcsRUFBRSxTQUFTLFNBQVM7QUFDNUMsWUFBRSxlQUFlO0FBQ2pCLGVBQUssVUFBVTtBQUFBLFFBQ2pCO0FBQUEsTUFDRjtBQUNBLFdBQUssTUFBTSxVQUFVLEdBQUcsV0FBVyxTQUFTO0FBRTVDLFdBQUssT0FBTyxLQUFLLFlBQVksTUFBTTtBQUNqQyxhQUFLLGFBQWE7QUFDbEIsYUFBSyxNQUFNLElBQUksVUFBVSxRQUFRO0FBQ2pDLGFBQUssTUFBTSxVQUFVLElBQUksV0FBVyxTQUFTO0FBQUEsTUFDL0MsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLGNBQW9CO0FBQzFCLFlBQU0sSUFBSSxLQUFLLE1BQU07QUFDckIsWUFBTSxJQUFJLEtBQUssTUFBTTtBQUNyQixZQUFNLFVBQVUsSUFBSSxPQUFPLElBQUk7QUFFL0IsWUFBTSxVQUFVLEtBQUssSUFBSSxJQUFJLEtBQUssR0FBRyxPQUFPLElBQUksS0FBSyxHQUFHLE1BQU07QUFDOUQsV0FBSyxHQUFHLFlBQVksSUFBSSxHQUFHLElBQUksQ0FBQyxFQUFFLFNBQVMsT0FBTztBQUVsRCxXQUFLLFFBQVEsVUFBVSxJQUFJO0FBRTNCLFlBQU0sUUFBUSxLQUFLLElBQUksVUFBVSxJQUFJLEdBQUcsSUFBSSxHQUFHLEdBQUcsR0FBRyxRQUFVLElBQUk7QUFDbkUsV0FBSyxRQUFRLElBQUksS0FBSztBQUV0QixZQUFNLFFBQVEsS0FBSyxJQUFJLFVBQVUsTUFBTSxLQUFLLElBQUksRUFBRTtBQUNsRCxZQUFNLFFBQVEsS0FBSyxJQUFJLFVBQVUsTUFBTSxLQUFLLElBQUksRUFBRTtBQUNsRCxZQUFNLEtBQUssSUFBSTtBQUNmLFlBQU0sS0FBSyxJQUFJO0FBRWYsWUFBTSxJQUFJLEtBQUssSUFBSSxTQUFTO0FBQzVCLFFBQUUsVUFBVSxRQUFVLEdBQUcsRUFBRSxnQkFBZ0IsS0FBSyxRQUFRLElBQUksR0FBRyxLQUFLLFFBQVEsSUFBSSxHQUFHLE9BQU8sT0FBTyxFQUFFO0FBQ25HLFFBQUUsVUFBVSxTQUFVLElBQUksRUFBRSxnQkFBZ0IsS0FBSyxRQUFRLEdBQUcsS0FBSyxRQUFRLEdBQUcsT0FBTyxPQUFPLEVBQUU7QUFDNUYsUUFBRSxVQUFVLEdBQUcsVUFBVSxDQUFDLEVBQUUsa0JBQWtCLEtBQUssUUFBUSxHQUFHLEtBQUssUUFBUSxHQUFHLE9BQU8sT0FBTyxFQUFFO0FBQzlGLFFBQUUsVUFBVSxTQUFVLElBQUksRUFBRSxnQkFBZ0IsS0FBSyxRQUFRLElBQUksSUFBSSxLQUFLLFFBQVEsSUFBSSxJQUFJLFFBQVEsSUFBSSxRQUFRLElBQUksRUFBRTtBQUNoSCxXQUFLLFFBQVEsSUFBSSxDQUFDO0FBRWxCLFlBQU0sT0FBTyxLQUFLLFFBQVEsS0FBSyxVQUFVLEtBQUs7QUFDOUMsWUFBTSxLQUFLLEtBQUssSUFBSSxNQUFNLEtBQUssUUFBUSxLQUFLLFVBQVUsS0FBSyxLQUFLLE9BQU8sR0FBRyxlQUFlLEVBQUUsU0FBUyxVQUFVLE9BQU8sSUFBSTtBQUN6SCxXQUFLLFFBQVEsSUFBSSxFQUFFO0FBRW5CLFlBQU0sVUFBVSxLQUFLLFFBQVEsS0FBSyxVQUFVLE1BQU07QUFDbEQsWUFBTSxRQUFRLEtBQUssSUFDaEIsS0FBSyxTQUFTLFFBQVEsVUFBVSxLQUFLLEtBQUssbUJBQW1CO0FBQUEsUUFDNUQsWUFBWTtBQUFBLFFBQ1osVUFBVSxVQUFVLFNBQVM7QUFBQSxRQUM3QixPQUFPO0FBQUEsUUFDUCxRQUFRO0FBQUEsUUFDUixpQkFBaUI7QUFBQSxNQUNuQixDQUFDLEVBQ0EsVUFBVSxHQUFHLEdBQUc7QUFFbkIsWUFBTSxlQUFlLEtBQUssTUFBTSxpQkFDNUIsa0RBQ0E7QUFDSixZQUFNLFdBQVcsS0FBSyxJQUNuQixLQUFLLFNBQVMsUUFBUSxVQUFVLEtBQUssS0FBSyxjQUFjO0FBQUEsUUFDdkQsWUFBWTtBQUFBLFFBQ1osVUFBVSxVQUFVLFNBQVM7QUFBQSxRQUM3QixPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHLEdBQUc7QUFDbkIsV0FBSyxRQUFRLElBQUksQ0FBQyxPQUFPLFFBQVEsQ0FBQztBQUdsQyxZQUFNLFFBQVEsTUFBTSxVQUFVLElBQUk7QUFDbEMsWUFBTSxRQUFRO0FBQUEsUUFDWixFQUFFLE9BQU8sZUFBZSxPQUFPLEdBQUcsS0FBSyxNQUFNLEtBQUssR0FBRztBQUFBLFFBQ3JELEVBQUUsT0FBTyxlQUFlLE9BQU8sR0FBRyxLQUFLLE1BQU0sZUFBZSxNQUFNLEtBQUssTUFBTSxXQUFXLEdBQUc7QUFBQSxRQUMzRixFQUFFLE9BQU8sZ0JBQWdCLE9BQU8sVUFBSyxLQUFLLE1BQU0sV0FBVyxNQUFNLEtBQUssTUFBTSxRQUFRLEdBQUc7QUFBQSxRQUN2RixFQUFFLE9BQU8sZUFBZSxPQUFPLEdBQUcsS0FBSyxNQUFNLFVBQVUsR0FBRztBQUFBLFFBQzFELEVBQUUsT0FBTyxpQkFBaUIsT0FBTyxHQUFHLEtBQUssTUFBTSxnQkFBZ0IsR0FBRztBQUFBLFFBQ2xFLEVBQUUsT0FBTyxjQUFjLE9BQU8sR0FBRyxZQUFZLEtBQUssU0FBUyxHQUFHO0FBQUEsTUFDaEU7QUFFQSxZQUFNLE9BQU8sS0FBSyxPQUFPLFFBQVEsTUFBTSxDQUFDO0FBQ3hDLFlBQU0sT0FBTyxVQUFVLEtBQUs7QUFDNUIsWUFBTSxTQUFTLEtBQUs7QUFDcEIsWUFBTSxTQUFTLFFBQVEsT0FBTyxJQUFJO0FBRWxDLFlBQU0sUUFBUSxDQUFDLE1BQU0sTUFBTTtBQUN6QixjQUFNLE1BQU0sSUFBSTtBQUNoQixjQUFNLE1BQU0sS0FBSyxNQUFNLElBQUksQ0FBQztBQUM1QixjQUFNLEtBQUssU0FBUyxNQUFNO0FBQzFCLGNBQU0sS0FBSyxTQUFTLE9BQU8sT0FBTztBQUVsQyxjQUFNLE1BQU0sS0FBSyxJQUFJLFNBQVM7QUFDOUIsWUFDRyxVQUFVLFNBQVUsSUFBSSxFQUN4QixnQkFBZ0IsS0FBSyxPQUFPLElBQUksR0FBRyxLQUFLLE9BQU8sR0FBRyxPQUFPLElBQUksTUFBTSxFQUFFO0FBQ3hFLFlBQ0csVUFBVSxHQUFHLFNBQVUsQ0FBQyxFQUN4QixrQkFBa0IsS0FBSyxPQUFPLElBQUksR0FBRyxLQUFLLE9BQU8sR0FBRyxPQUFPLElBQUksTUFBTSxFQUFFO0FBRTFFLGNBQU0sT0FBTyxLQUFLLElBQ2YsS0FBSyxJQUFJLE1BQU0sVUFBVSxLQUFLLEtBQUssS0FBSyxPQUFPO0FBQUEsVUFDOUMsWUFBWTtBQUFBLFVBQ1osVUFBVSxVQUFVLFNBQVM7QUFBQSxVQUM3QixPQUFPO0FBQUEsUUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLGNBQU0sT0FBTyxLQUFLLElBQ2YsS0FBSyxJQUFJLE1BQU0sVUFBVSxLQUFLLEtBQUssS0FBSyxPQUFPO0FBQUEsVUFDOUMsWUFBWTtBQUFBLFVBQ1osVUFBVSxVQUFVLFNBQVM7QUFBQSxVQUM3QixPQUFPLE1BQU0sS0FBSyxNQUFNLElBQUksWUFBWTtBQUFBLFFBQzFDLENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsYUFBSyxRQUFRLElBQUksQ0FBQyxLQUFLLE1BQU0sSUFBSSxDQUFDO0FBQUEsTUFDcEMsQ0FBQztBQUdELFlBQU0sT0FBTyxLQUFLLFFBQVEsS0FBSyxVQUFVLEtBQUs7QUFDOUMsWUFBTSxPQUFPLFVBQVUsTUFBTTtBQUM3QixZQUFNLE9BQU8sVUFBVSxLQUFLO0FBRTVCLFlBQU0sV0FBVyxLQUFLO0FBQUEsUUFBVyxLQUFLLE9BQU8sSUFBSTtBQUFBLFFBQUk7QUFBQSxRQUFNO0FBQUEsUUFBTTtBQUFBLFFBQU07QUFBQSxRQUFpQjtBQUFBLFFBQVU7QUFBQSxRQUFVO0FBQUEsUUFBVyxNQUNySCxLQUFLLFVBQVU7QUFBQSxNQUNqQjtBQUNBLFlBQU0sV0FBVyxLQUFLLFdBQVcsS0FBSyxPQUFPLElBQUksSUFBSSxNQUFNLE1BQU0sTUFBTSxjQUFjLFNBQVUsU0FBVSxXQUFXLE1BQU07QUFDeEgsWUFBSSxLQUFLLFdBQVk7QUFDckIsYUFBSyxhQUFhO0FBQ2xCLGNBQU0sS0FBSyxZQUFZLEdBQUc7QUFDMUIsYUFBSyxNQUFNLE1BQU0sWUFBWTtBQUFBLE1BQy9CLENBQUM7QUFDRCxXQUFLLFFBQVEsSUFBSSxDQUFDLFVBQVUsUUFBUSxDQUFDO0FBQUEsSUFDdkM7QUFBQSxJQUVRLFdBQ04sR0FDQSxHQUNBLEdBQ0EsR0FDQSxPQUNBLE1BQ0EsUUFDQSxXQUNBLFNBQzhCO0FBQzlCLFlBQU0sSUFBSSxLQUFLLElBQUksVUFBVSxHQUFHLENBQUM7QUFDakMsWUFBTSxJQUFJLEtBQUssSUFBSSxTQUFTO0FBQzVCLFFBQUUsVUFBVSxNQUFNLENBQUMsRUFBRSxnQkFBZ0IsQ0FBQyxJQUFJLEdBQUcsQ0FBQyxJQUFJLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFDN0QsUUFBRSxVQUFVLEdBQUcsUUFBUSxDQUFDLEVBQUUsa0JBQWtCLENBQUMsSUFBSSxHQUFHLENBQUMsSUFBSSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBRXBFLFlBQU0sSUFBSSxLQUFLLElBQ1osS0FBSyxHQUFHLEdBQUcsT0FBTztBQUFBLFFBQ2pCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsWUFBTSxNQUFNLEtBQUssSUFBSSxLQUFLLEdBQUcsR0FBRyxHQUFHLENBQUMsRUFBRSxlQUFlLEVBQUUsZUFBZSxLQUFLLENBQUM7QUFDNUUsVUFBSSxHQUFHLGVBQWUsTUFBTSxFQUFFLFNBQVMsSUFBSSxDQUFDO0FBQzVDLFVBQUksR0FBRyxjQUFjLE1BQU0sRUFBRSxTQUFTLENBQUcsQ0FBQztBQUMxQyxVQUFJLEdBQUcsZUFBZSxPQUFPO0FBRTdCLFFBQUUsSUFBSSxDQUFDLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFDakIsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVRLFlBQWtCO0FBQ3hCLFVBQUksS0FBSyxXQUFZO0FBQ3JCLFdBQUssYUFBYTtBQUNsQixZQUFNLEtBQUssZ0JBQWdCLEdBQUc7QUFDOUIsV0FBSyxNQUFNLE1BQU0saUJBQWlCLEVBQUUsTUFBTSxLQUFLLE1BQU0sS0FBSyxDQUFDO0FBQUEsSUFDN0Q7QUFBQSxFQUNGOzs7QVJyTkEsTUFBTSxTQUF1QztBQUFBLElBQzNDLE1BQU0sZUFBQUMsUUFBTztBQUFBLElBQ2IsUUFBUTtBQUFBLElBQ1IsaUJBQWlCO0FBQUEsSUFDakIsT0FBTztBQUFBLE1BQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQ3pCLE9BQU8sT0FBTztBQUFBLE1BQ2QsUUFBUSxPQUFPO0FBQUEsSUFDakI7QUFBQSxJQUNBLFFBQVE7QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLGNBQWM7QUFBQSxJQUNoQjtBQUFBLElBQ0EsS0FBSztBQUFBLE1BQ0gsUUFBUTtBQUFBLE1BQ1IsaUJBQWlCO0FBQUEsSUFDbkI7QUFBQSxJQUNBLE9BQU8sQ0FBQyxXQUFXLFlBQVksZUFBZSxZQUFZO0FBQUEsRUFDNUQ7QUFFQSxNQUFNLE9BQU8sSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUduQyxPQUFLLE9BQU8sS0FBSyxTQUFTLE1BQU07QUFDOUIsVUFBTSxTQUFTLEtBQUs7QUFDcEIsUUFBSSxRQUFRO0FBQ1YsYUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxVQUFFLGVBQWU7QUFBQSxNQUNuQixDQUFDO0FBQUEsSUFDSDtBQUFBLEVBQ0YsQ0FBQztBQUdELFNBQU8sT0FBTztBQUFBLElBQ1osSUFBSSxRQUFRO0FBQ1YsYUFBTyxZQUFZO0FBQUEsSUFDckI7QUFBQSxJQUNBLElBQUksU0FBaUI7QUFDbkIsWUFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxZQUFNLEtBQUssTUFBTztBQUNsQixZQUFNLFdBQVcsS0FBSyxNQUFNLFNBQVMsZUFBZTtBQUNwRCxVQUFJLFlBQVksU0FBUyxNQUFNLFNBQVMsR0FBRztBQUN6QyxpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsbUJBQVMsZUFBZSxFQUFFO0FBQUEsUUFDNUI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBQ0EsUUFBUTtBQUNOLFdBQUssTUFBTSxPQUFPLFFBQVEsQ0FBQyxNQUFNO0FBQy9CLFlBQUksRUFBRSxNQUFNLFNBQVMsRUFBRyxHQUFFLE1BQU0sTUFBTTtBQUFBLE1BQ3hDLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFDQSxTQUFTO0FBQ1AsV0FBSyxNQUFNLE9BQU8sUUFBUSxDQUFDLE1BQU07QUFDL0IsWUFBSSxFQUFFLE1BQU0sU0FBUyxFQUFHLEdBQUUsTUFBTSxPQUFPO0FBQUEsTUFDekMsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUNBLFdBQVcsTUFBdUI7QUFDaEMsWUFBTSxRQUFRLEtBQUssTUFBTSxTQUFTLFlBQVk7QUFDOUMsVUFBSSxTQUFTLE1BQU0sTUFBTSxTQUFTLEdBQUc7QUFDbkMsY0FBTSxZQUFZLElBQUk7QUFDdEI7QUFBQSxNQUNGO0FBQ0EsWUFBTSxTQUFTLEtBQUssTUFBTSxVQUFVLElBQUksRUFBRSxDQUFDO0FBQzNDLFVBQUksUUFBUTtBQUNWLGVBQU8sTUFBTSxNQUFNLGlCQUFpQixFQUFFLE1BQU0sUUFBUSxZQUFZLGFBQWEsQ0FBQztBQUFBLE1BQ2hGO0FBQUEsSUFDRjtBQUFBLElBQ0EsYUFBYSxXQUFrQjtBQUM3QixZQUFNLEtBQUssS0FBSyxNQUFNLFNBQVMsZUFBZTtBQUM5QyxhQUFPLE1BQU0sR0FBRyxNQUFNLFNBQVMsSUFBSSxHQUFHLGNBQWMsU0FBUyxJQUFJO0FBQUEsSUFDbkU7QUFBQSxJQUNBLGVBQWUsS0FBZ0IsT0FBZTtBQUM1QyxZQUFNLEtBQUssS0FBSyxNQUFNLFNBQVMsZUFBZTtBQUM5QyxVQUFJLE1BQU0sR0FBRyxNQUFNLFNBQVMsR0FBRztBQUM3QixXQUFHLGNBQWMsS0FBSyxLQUFLO0FBQUEsTUFDN0I7QUFBQSxJQUNGO0FBQUEsSUFDQSxtQkFBbUI7QUFDakIsWUFBTSxLQUFLLEtBQUssTUFBTSxTQUFTLGVBQWU7QUFDOUMsYUFBTyxNQUFNLEdBQUcsTUFBTSxTQUFTLElBQUksR0FBRyxvQkFBb0IsSUFBSTtBQUFBLElBQ2hFO0FBQUEsSUFDQSxZQUFZO0FBQ1YsWUFBTSxLQUFLLEtBQUssTUFBTSxTQUFTLGVBQWU7QUFDOUMsYUFBTyxNQUFNLEdBQUcsTUFBTSxTQUFTLElBQUksR0FBRyxtQkFBbUIsSUFBSTtBQUFBLElBQy9EO0FBQUEsSUFDQSxpQkFBaUI7QUFDZixZQUFNLEtBQUssS0FBSyxNQUFNLFNBQVMsZUFBZTtBQUM5QyxhQUFPLE1BQU0sR0FBRyxNQUFNLFNBQVMsSUFBSSxHQUFHLG1CQUFtQixJQUFJO0FBQUEsSUFDL0Q7QUFBQSxJQUNBLGFBQWE7QUFDWCxZQUFNLEtBQUssS0FBSyxNQUFNLFNBQVMsZUFBZTtBQUM5QyxhQUFPLE1BQU0sR0FBRyxNQUFNLFNBQVMsSUFBSSxHQUFHLGdCQUFnQixJQUFJO0FBQUEsSUFDNUQ7QUFBQSxFQUNGOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgInRUb3AiLCAidEJvdCIsICJvVG9wIiwgIm9Cb3QiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
