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

  // ../tmp/pf-build-phaser-shim-nCiw7d/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-nCiw7d/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser6 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var STORAGE_KEY = "clocktower_synchronizer_save_v1";
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    bestScore: 0,
    bestTrains: 0,
    muted: false
  };
  function safeReadLocal(key) {
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        return window.localStorage.getItem(key);
      }
    } catch {
    }
    return memoryStore.get(key) ?? null;
  }
  function safeWriteLocal(key, value) {
    memoryStore.set(key, value);
    try {
      if (typeof window !== "undefined" && window.localStorage) {
        window.localStorage.setItem(key, value);
      }
    } catch {
    }
  }
  async function loadSaveData() {
    try {
      const pfStorage = window.pillowfort?.storage;
      let raw = null;
      if (pfStorage?.getItem) {
        raw = await Promise.race([
          Promise.resolve(pfStorage.getItem(STORAGE_KEY)),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
      } else {
        raw = safeReadLocal(STORAGE_KEY);
      }
      if (!raw) return { ...DEFAULT_SAVE };
      const parsed = JSON.parse(raw);
      return {
        bestScore: typeof parsed.bestScore === "number" ? parsed.bestScore : 0,
        bestTrains: typeof parsed.bestTrains === "number" ? parsed.bestTrains : 0,
        muted: typeof parsed.muted === "boolean" ? parsed.muted : false
      };
    } catch {
      return { ...DEFAULT_SAVE };
    }
  }
  function persistSaveData(data) {
    const payload = JSON.stringify(data);
    try {
      const pfStorage = window.pillowfort?.storage;
      if (pfStorage?.setItem) {
        void Promise.resolve(pfStorage.setItem(STORAGE_KEY, payload)).catch(() => {
        });
        return;
      }
    } catch {
    }
    safeWriteLocal(STORAGE_KEY, payload);
  }
  function isCoarsePointer() {
    try {
      return window.matchMedia?.("(pointer: coarse)").matches ?? false;
    } catch {
      return false;
    }
  }
  function pulseHaptic(ms = 12) {
    try {
      navigator.vibrate?.(ms);
    } catch {
    }
  }

  // src/audio/SoundManager.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var SoundManager = class {
    muted = false;
    bgm = null;
    unlocked = false;
    lastTickAt = 0;
    setMuted(muted, scene) {
      this.muted = muted;
      if (scene?.sound) {
        scene.sound.mute = muted;
      }
      if (this.bgm) {
        if (muted) {
          if (this.bgm.isPlaying) this.bgm.pause();
        } else if (this.unlocked) {
          if (this.bgm.isPaused) this.bgm.resume();
          else if (!this.bgm.isPlaying) this.bgm.play();
        }
      }
    }
    isMuted() {
      return this.muted;
    }
    toggleMute(scene) {
      this.setMuted(!this.muted, scene);
      return this.muted;
    }
    unlockAndStartBgm(scene) {
      this.unlocked = true;
      if (!scene?.sound) return;
      scene.sound.mute = this.muted;
      if (scene.sound.locked) {
        scene.sound.once("unlocked", () => {
          this.startBgmInternal(scene);
        });
        return;
      }
      this.startBgmInternal(scene);
    }
    startBgmInternal(scene) {
      if (!scene.cache.audio.exists("bgm_railway")) return;
      if (!this.bgm || !this.bgm.manager) {
        const existing = scene.sound.get("bgm_railway");
        this.bgm = existing ?? scene.sound.add("bgm_railway", {
          loop: true,
          volume: 0.28
        });
      }
      if (!this.muted) {
        if (this.bgm.isPaused) {
          this.bgm.resume();
        } else if (!this.bgm.isPlaying) {
          this.bgm.play();
        }
      }
    }
    playTick(scene) {
      if (this.muted || !this.unlocked) return;
      const now = performance.now();
      if (now - this.lastTickAt < 38) return;
      this.lastTickAt = now;
      if (scene.cache.audio.exists("sfx_tick")) {
        scene.sound.play("sfx_tick", {
          volume: 0.35,
          detune: import_phaser.default.Math.Between(-40, 40)
        });
      }
    }
    playHourChime(scene) {
      if (this.muted || !this.unlocked) return;
      if (scene.cache.audio.exists("sfx_hour_chime")) {
        scene.sound.play("sfx_hour_chime", { volume: 0.28 });
      }
    }
    playSfx(scene, key, volume = 0.55) {
      if (this.muted || !this.unlocked) return;
      if (scene.cache.audio.exists(key)) {
        scene.sound.play(key, { volume });
      }
    }
  };
  var soundManager = new SoundManager();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser2.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      const barW = Math.min(320, width * 0.6);
      const bg = this.add.graphics();
      bg.fillStyle(1840402, 1).fillRect(0, 0, width, height);
      const frame = this.add.graphics();
      frame.lineStyle(2, 13935692, 1).strokeRoundedRect(width / 2 - barW / 2, height / 2 - 12, barW, 24, 6);
      const fill = this.add.graphics();
      const label = this.add.text(width / 2, height / 2 - 34, "Winding Station Clocks...", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#f5e4c3"
      }).setOrigin(0.5);
      this.load.on("progress", (value) => {
        fill.clear();
        fill.fillStyle(13935692, 1);
        fill.fillRoundedRect(width / 2 - barW / 2 + 4, height / 2 - 8, (barW - 8) * value, 16, 4);
      });
      this.load.on("complete", () => {
        label.destroy();
        fill.destroy();
        frame.destroy();
        bg.destroy();
      });
      this.load.image("station_backdrop", "assets/backgrounds/station_backdrop.png");
      this.load.image("train_express", "assets/sprites/train_express.png");
      this.load.image("train_commuter", "assets/sprites/train_commuter.png");
      this.load.image("timekeeper", "assets/sprites/timekeeper.png");
      this.load.image("clock_bezel", "assets/sprites/clock_bezel.png");
      this.load.image("pocket_chronometer", "assets/sprites/pocket_chronometer.png");
      this.load.audio("bgm_railway", "assets/audio/bgm_railway.mp3");
      this.load.audio("sfx_tick", "assets/audio/sfx_tick.wav");
      this.load.audio("sfx_hour_chime", "assets/audio/sfx_hour_chime.wav");
      this.load.audio("sfx_bell", "assets/audio/sfx_bell.wav");
      this.load.audio("sfx_whistle", "assets/audio/sfx_whistle.wav");
      this.load.audio("sfx_stamp", "assets/audio/sfx_stamp.wav");
      this.load.audio("sfx_rumble", "assets/audio/sfx_rumble.wav");
      this.load.audio("sfx_click", "assets/audio/sfx_click.wav");
      this.load.audio("sfx_gameover", "assets/audio/sfx_gameover.wav");
    }
    create() {
      void loadSaveData().then((save) => {
        this.registry.set("saveData", save);
        soundManager.setMuted(save.muted, this);
      });
      this.scene.start("TitleScene");
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var TitleScene = class extends import_phaser3.default.Scene {
    bg;
    vignette;
    trackLine;
    expressTrain;
    commuterTrain;
    timekeeper;
    chronometerIcon;
    crestGfx;
    titleText;
    subtitleText;
    descText;
    bestScoreText;
    startBtnBg;
    startBtnText;
    startBtnZone;
    startBtnRect = { x: 0, y: 0, w: 220, h: 56 };
    muteBtnBg;
    muteBtnText;
    muteBtnZone;
    steamTimer = 0;
    bobTimer = 0;
    _starting = false;
    resizeHandler;
    constructor() {
      super({ key: "TitleScene" });
    }
    init() {
      this._starting = false;
      this.steamTimer = 0;
      this.bobTimer = 0;
    }
    create() {
      this._starting = false;
      this.bg = this.add.image(0, 0, "station_backdrop").setOrigin(0.5);
      this.vignette = this.add.graphics();
      this.trackLine = this.add.graphics();
      this.expressTrain = this.add.image(0, 0, "train_express").setOrigin(0.5, 0.85);
      this.commuterTrain = this.add.image(0, 0, "train_commuter").setOrigin(0.5, 0.85);
      this.timekeeper = this.add.image(0, 0, "timekeeper").setOrigin(0.5, 1);
      this.crestGfx = this.add.graphics();
      this.chronometerIcon = this.add.image(0, 0, "pocket_chronometer").setOrigin(0.5);
      this.titleText = this.add.text(0, 0, "CLOCKTOWER\nSYNCHRONIZER", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "44px",
        fontStyle: "bold",
        color: "#fff4da",
        align: "center",
        lineSpacing: -4,
        stroke: "#24140e",
        strokeThickness: 6
      }).setOrigin(0.5);
      this.subtitleText = this.add.text(0, 0, "EUROPEAN RAILWAY TIMEKEEPER", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#f2c66d",
        letterSpacing: 2
      }).setOrigin(0.5);
      const hintVerb = isCoarsePointer() ? "Drag the brass hands" : "Spin the brass clock hands";
      this.descText = this.add.text(
        0,
        0,
        `${hintVerb} to match schedules
and elapsed travel times so trains depart safely!`,
        {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "17px",
          color: "#f5e6cc",
          align: "center",
          lineSpacing: 3
        }
      ).setOrigin(0.5);
      const save = this.registry.get("saveData");
      const bestLabel = save && save.bestScore > 0 ? `BEST SHIFT: ${save.bestScore} PTS (${save.bestTrains} TRAINS)` : "GRADE 2 & 3 TELLING TIME PUZZLE";
      this.bestScoreText = this.add.text(0, 0, bestLabel, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#d9b578"
      }).setOrigin(0.5);
      this.startBtnBg = this.add.graphics();
      this.startBtnText = this.add.text(0, 0, "START SHIFT", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "23px",
        fontStyle: "bold",
        color: "#25140c"
      }).setOrigin(0.5);
      this.startBtnZone = this.add.zone(0, 0, 220, 56).setInteractive({ useHandCursor: true });
      this.startBtnZone.on("pointerover", () => this.drawStartButton(true));
      this.startBtnZone.on("pointerout", () => this.drawStartButton(false));
      this.startBtnZone.on("pointerdown", () => this.beginShift());
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, soundManager.isMuted() ? "SOUND: OFF" : "SOUND: ON", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#f7e6c4"
      }).setOrigin(0.5);
      this.muteBtnZone = this.add.zone(0, 0, 108, 38).setInteractive({ useHandCursor: true });
      this.muteBtnZone.on("pointerdown", () => {
        soundManager.unlockAndStartBgm(this);
        const muted = soundManager.toggleMute(this);
        this.muteBtnText.setText(muted ? "SOUND: OFF" : "SOUND: ON");
        soundManager.playSfx(this, "sfx_click", 0.4);
      });
      this.input.keyboard?.on("keydown-ENTER", () => this.beginShift());
      this.input.keyboard?.on("keydown-SPACE", () => this.beginShift());
      this.syncWindowState();
      this.relayout(this.scale.width, this.scale.height);
      this.expressTrain.x = -120;
      this.commuterTrain.x = this.scale.width + 160;
      this.resizeHandler = (gameSize) => {
        this.relayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
    }
    beginShift() {
      if (this._starting) return;
      this._starting = true;
      soundManager.unlockAndStartBgm(this);
      soundManager.playSfx(this, "sfx_bell", 0.5);
      pulseHaptic(15);
      this.scene.start("PlayScene");
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.bobTimer += dt;
      this.steamTimer += dt;
      const w = this.scale.width;
      this.expressTrain.x += 74 * dt;
      if (this.expressTrain.x > w + 260) {
        this.expressTrain.x = -260;
      }
      this.commuterTrain.x -= 58 * dt;
      if (this.commuterTrain.x < -260) {
        this.commuterTrain.x = w + 260;
      }
      this.timekeeper.setRotation(Math.sin(this.bobTimer * 1.6) * 0.015);
      if (this.steamTimer >= 0.42) {
        this.steamTimer = 0;
        this.spawnSteamPuff(this.expressTrain.x + this.expressTrain.displayWidth * 0.31, this.expressTrain.y - this.expressTrain.displayHeight * 0.72);
      }
    }
    spawnSteamPuff(x, y) {
      const puff = this.add.circle(x, y, import_phaser3.default.Math.Between(6, 11), 16775403, 0.55);
      this.tweens.add({
        targets: puff,
        x: x - import_phaser3.default.Math.Between(22, 46),
        y: y - import_phaser3.default.Math.Between(28, 52),
        scale: 2.1,
        alpha: 0,
        duration: 950,
        ease: "Sine.easeOut",
        onComplete: () => puff.destroy()
      });
    }
    relayout(w, h) {
      const isPortrait = h > w;
      const isCompact = w < 640 || h < 450;
      const scale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(scale);
      this.vignette.clear();
      this.vignette.fillStyle(1445386, 0.44);
      this.vignette.fillRect(0, 0, w, h);
      const trackY = isPortrait ? h * 0.86 : h * 0.84;
      this.trackLine.clear();
      this.trackLine.fillStyle(2628630, 0.8);
      this.trackLine.fillRect(0, trackY - 6, w, 14);
      this.trackLine.lineStyle(2, 13212750, 0.75);
      this.trackLine.lineBetween(0, trackY - 4, w, trackY - 4);
      this.trackLine.lineBetween(0, trackY + 4, w, trackY + 4);
      const trainScale = Math.min(0.62, Math.max(0.32, w / 1950));
      this.expressTrain.setScale(trainScale).setY(trackY + 4);
      this.commuterTrain.setScale(trainScale * 0.86).setY(trackY - 12);
      const tkScale = isPortrait ? Math.min(0.46, h * 0.25 / 512) : Math.min(0.76, h * 0.56 / 512);
      this.timekeeper.setScale(tkScale).setPosition(isPortrait ? w * 0.84 : w * 0.82, trackY + 6).setVisible(w >= 460 || isPortrait);
      const cardW = Math.min(isPortrait ? w - 32 : 520, w - 32);
      const cardH = isCompact ? Math.min(h * 0.84, 326) : Math.min(h * 0.68, 380);
      const cardX = isPortrait || w < 760 ? w / 2 : w * 0.42;
      const cardY = isCompact ? h * 0.49 : h * 0.45;
      this.crestGfx.clear();
      this.crestGfx.fillStyle(2365203, 0.9);
      this.crestGfx.fillRoundedRect(cardX - cardW / 2, cardY - cardH / 2, cardW, cardH, 16);
      this.crestGfx.lineStyle(3, 13935692, 0.98);
      this.crestGfx.strokeRoundedRect(cardX - cardW / 2, cardY - cardH / 2, cardW, cardH, 16);
      this.crestGfx.lineStyle(1.5, 9121326, 0.85);
      this.crestGfx.strokeRoundedRect(cardX - cardW / 2 + 7, cardY - cardH / 2 + 7, cardW - 14, cardH - 14, 12);
      const iconScale = isCompact ? 0.18 : 0.27;
      this.chronometerIcon.setScale(iconScale).setPosition(cardX, cardY - cardH / 2 + (isCompact ? 30 : 44));
      this.titleText.setFontSize(isCompact ? 26 : 40).setPosition(cardX, cardY - cardH * (isCompact ? 0.18 : 0.14));
      this.subtitleText.setFontSize(isCompact ? 10 : 12).setPosition(cardX, cardY + cardH * (isCompact ? 0.01 : 0.06));
      this.descText.setFontSize(isCompact ? 12 : 16).setWordWrapWidth(cardW - 44).setPosition(cardX, cardY + cardH * (isCompact ? 0.13 : 0.19));
      const btnW = isCompact ? 196 : 230;
      const btnH = isCompact ? 44 : 54;
      const btnY = cardY + cardH * (isCompact ? 0.31 : 0.33);
      this.startBtnRect = { x: cardX, y: btnY, w: btnW, h: btnH };
      this.startBtnText.setFontSize(isCompact ? 18 : 23).setPosition(cardX, btnY);
      this.startBtnZone.setPosition(cardX, btnY).setSize(btnW, btnH);
      this.drawStartButton(false);
      this.bestScoreText.setFontSize(isCompact ? 10 : 12).setPosition(cardX, btnY + btnH / 2 + (isCompact ? 14 : 16));
      const mx = w - 70;
      const my = 32;
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(2628631, 0.9);
      this.muteBtnBg.fillRoundedRect(mx - 54, my - 18, 108, 36, 8);
      this.muteBtnBg.lineStyle(1.8, 13935692, 0.9);
      this.muteBtnBg.strokeRoundedRect(mx - 54, my - 18, 108, 36, 8);
      this.muteBtnText.setPosition(mx, my);
      this.muteBtnZone.setPosition(mx, my).setSize(108, 36);
    }
    drawStartButton(hover) {
      const { x, y, w, h } = this.startBtnRect;
      this.startBtnBg.clear();
      this.startBtnBg.fillStyle(hover ? 16174964 : 14657868, 1);
      this.startBtnBg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 10);
      this.startBtnBg.lineStyle(2.5, 16773577, 0.95);
      this.startBtnBg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 10);
    }
    syncWindowState() {
      window.game = {
        state: {
          screen: "title",
          score: 0,
          lives: 5,
          patience: 5,
          maxPatience: 5,
          timeRemaining: 120,
          trainIndex: 0,
          totalTrains: 10,
          streak: 0,
          peekEnabled: false,
          clockTimes: [],
          targetTimes: [],
          player: { x: 0, y: 0, rank: "Apprentice Wind-Up" }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          for (let i = 0; i < steps; i++) {
            this.update(0, 16.6667);
          }
        },
        pause: () => this.scene.pause(),
        resume: () => this.scene.resume(),
        startGame: () => this.beginShift()
      };
    }
  };

  // src/scenes/PlayScene.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());

  // src/game/schedules.ts
  function wrapMinutes(m) {
    return (Math.round(m) % 720 + 720) % 720;
  }
  function formatTime(totalMinutes) {
    const m = wrapMinutes(totalMinutes);
    const hour24 = Math.floor(m / 60);
    const hour12 = hour24 === 0 ? 12 : hour24;
    const mins = m % 60;
    return `${hour12}:${mins.toString().padStart(2, "0")}`;
  }
  function formatDuration(deltaMinutes) {
    const abs = Math.abs(Math.round(deltaMinutes));
    const hrs = Math.floor(abs / 60);
    const mins = abs % 60;
    const sign = deltaMinutes >= 0 ? "+" : "-";
    if (hrs > 0 && mins > 0) return `${sign}${hrs} hr ${mins} min`;
    if (hrs > 0) return `${sign}${hrs} hr`;
    return `${sign}${mins} min`;
  }
  function signedDialDiff(actual, target) {
    let diff = wrapMinutes(actual) - wrapMinutes(target);
    if (diff > 360) diff -= 720;
    if (diff < -360) diff += 720;
    return diff;
  }
  function buildHintMessage(actualTimes, targetTimes, stationNames) {
    const diffs = actualTimes.map((a, i) => signedDialDiff(a, targetTimes[i]));
    const wrongIndices = diffs.map((d, i) => ({ d, i })).filter((x) => x.d !== 0);
    if (wrongIndices.length === 0) return "All clocks synchronized!";
    const formatSingleDiff = (diff) => {
      const abs = Math.abs(diff);
      const hrs = Math.floor(abs / 60);
      const mins = abs % 60;
      const dir = diff < 0 ? "early" : "late";
      const action = diff < 0 ? "Wind forward" : "Wind back";
      if (hrs > 0 && mins === 0) {
        return `Check the hour hand! ${hrs} hr too ${dir}.`;
      }
      if (hrs === 0) {
        return `${mins} min too ${dir}! ${action}.`;
      }
      return `${hrs} hr ${mins} min too ${dir}! ${action}.`;
    };
    if (actualTimes.length === 1) {
      return formatSingleDiff(diffs[0]);
    }
    if (wrongIndices.length === 1) {
      const { d, i } = wrongIndices[0];
      const other = i === 0 ? stationNames[1] : stationNames[0];
      return `${other} OK! ${stationNames[i]}: ${formatSingleDiff(d)}`;
    }
    return `${stationNames[0]} & ${stationNames[1]} both need adjustment!`;
  }
  var ROUTES = [
    { train: "Alpine Express", route: "Vienna -> Salzburg", a: "Vienna Stn", b: "Salzburg Stn" },
    { train: "Danube Limited", route: "Prague -> Munich", a: "Prague Stn", b: "Munich Stn" },
    { train: "Emerald Arrow", route: "Zurich -> Bern", a: "Zurich Stn", b: "Bern Stn" },
    { train: "Golden Orient", route: "Lyon -> Geneva", a: "Lyon Stn", b: "Geneva Stn" },
    { train: "Rhine Flyer", route: "Basel -> Milan", a: "Basel Stn", b: "Milan Stn" },
    { train: "Clockwork Local", route: "Bruges -> Ghent", a: "Bruges Stn", b: "Ghent Stn" },
    { train: "Starlight Coach", route: "Innsbruck -> Graz", a: "Innsbruck", b: "Graz Stn" },
    { train: "Royal Viaduct", route: "Dresden -> Linz", a: "Dresden", b: "Linz Stn" }
  ];
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  function pickDistinctStart(target, minOffset = 45) {
    let candidate = wrapMinutes(target + randInt(minOffset, 300) * (Math.random() < 0.5 ? 1 : -1));
    if (Math.abs(signedDialDiff(candidate, target)) < 25) {
      candidate = wrapMinutes(target + 95);
    }
    return candidate;
  }
  function generateChallenge(trainNumber) {
    const route = ROUTES[(trainNumber - 1) % ROUTES.length];
    if (trainNumber <= 2) {
      const hour = randInt(1, 11);
      const minute = randInt(1, 11) * 5;
      const target = wrapMinutes(hour * 60 + minute);
      const start = wrapMinutes(Math.floor(pickDistinctStart(target) / 5) * 5);
      return {
        id: trainNumber,
        trainName: route.train,
        routeLabel: route.route,
        kind: "match_5min",
        badgeText: "MATCH SCHEDULE",
        headline: `Depart at ${formatTime(target)}`,
        subline: "Wind the station clock to match the departure time.",
        isDual: false,
        clocks: [
          {
            stationName: route.a,
            initialMinutes: start,
            targetMinutes: target,
            promptLabel: `TARGET: ${formatTime(target)}`
          }
        ]
      };
    }
    if (trainNumber <= 4) {
      const hour = randInt(1, 12);
      let minute = randInt(1, 59);
      if (minute % 5 === 0) minute = (minute + 2) % 60;
      const target = wrapMinutes(hour * 60 + minute);
      const start = pickDistinctStart(target);
      return {
        id: trainNumber,
        trainName: route.train,
        routeLabel: route.route,
        kind: "match_exact",
        badgeText: "EXACT MINUTE",
        headline: `Depart at ${formatTime(target)}`,
        subline: "Match the exact minute tick on the enamel dial!",
        isDual: false,
        clocks: [
          {
            stationName: route.a,
            initialMinutes: start,
            targetMinutes: target,
            promptLabel: `TARGET: ${formatTime(target)}`
          }
        ]
      };
    }
    if (trainNumber <= 6) {
      const start = trainNumber === 5 ? wrapMinutes(2 * 60 + 40) : wrapMinutes(randInt(1, 10) * 60 + randInt(0, 11) * 5);
      const delta = trainNumber === 5 ? 95 : randInt(1, 2) * 60 + randInt(2, 11) * 5;
      const target = wrapMinutes(start + delta);
      return {
        id: trainNumber,
        trainName: route.train,
        routeLabel: route.route,
        kind: "elapsed_forward",
        badgeText: "ELAPSED TIME (+)",
        headline: `${formatTime(start)}  ${formatDuration(delta)}`,
        subline: `Clock starts at ${formatTime(start)}. Wind forward for arrival!`,
        isDual: false,
        clocks: [
          {
            stationName: route.b,
            initialMinutes: start,
            targetMinutes: target,
            promptLabel: `START ${formatTime(start)} (${formatDuration(delta)})`
          }
        ]
      };
    }
    if (trainNumber <= 8) {
      const arrival = wrapMinutes(randInt(2, 11) * 60 + randInt(1, 11) * 5);
      const delta = -(randInt(0, 1) * 60 + randInt(3, 10) * 5);
      const target = wrapMinutes(arrival + delta);
      return {
        id: trainNumber,
        trainName: route.train,
        routeLabel: route.route,
        kind: "elapsed_backward",
        badgeText: "REWIND TIME (-)",
        headline: `${formatTime(arrival)}  ${formatDuration(delta)}`,
        subline: `Arrives ${formatTime(arrival)}. Wind BACK to departure time!`,
        isDual: false,
        clocks: [
          {
            stationName: route.a,
            initialMinutes: arrival,
            targetMinutes: target,
            promptLabel: `ARRIVES ${formatTime(arrival)} (${formatDuration(delta)})`
          }
        ]
      };
    }
    const departTime = wrapMinutes(randInt(1, 10) * 60 + randInt(0, 11) * 5);
    const travelMinutes = randInt(0, 2) * 60 + randInt(3, 11) * 5;
    const arrivalTime = wrapMinutes(departTime + travelMinutes);
    const startA = pickDistinctStart(departTime, 35);
    const startB = departTime;
    return {
      id: trainNumber,
      trainName: route.train,
      routeLabel: route.route,
      kind: "dual_sync",
      badgeText: "DUAL STATION SYNC",
      headline: `Depart ${formatTime(departTime)} | Travel ${formatDuration(travelMinutes)}`,
      subline: `Sync ${route.a} to depart & ${route.b} to arrival!`,
      isDual: true,
      clocks: [
        {
          stationName: route.a,
          initialMinutes: startA,
          targetMinutes: departTime,
          promptLabel: `DEPART: ${formatTime(departTime)}`
        },
        {
          stationName: route.b,
          initialMinutes: startB,
          targetMinutes: arrivalTime,
          promptLabel: `ARRIVAL (${formatDuration(travelMinutes)})`
        }
      ]
    };
  }
  function computeTimekeeperRank(trainsCompleted, score) {
    if (trainsCompleted >= 10 && score >= 1400) return "Grand Horologist";
    if (trainsCompleted >= 8) return "Master Stationkeeper";
    if (trainsCompleted >= 5) return "Senior Timekeeper";
    if (trainsCompleted >= 2) return "Junior Conductor";
    return "Apprentice Wind-Up";
  }

  // src/game/AnalogClock.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());
  var AnalogClock = class extends import_phaser4.default.GameObjects.Container {
    totalMinutes;
    rawMinutes;
    peekEnabled;
    onChange;
    bezelSprite;
    dialGraphics;
    feedbackRing;
    hourHandContainer;
    hourHandGfx;
    minuteHandContainer;
    minuteHandGfx;
    centerCap;
    numerals = [];
    minuteHelpers = [];
    stationPlaqueGfx;
    stationTitleText;
    promptText;
    peekBadgeGfx;
    peekBadgeText;
    hitZone;
    quickButtons = [];
    diameter = 240;
    faceRadius = 68;
    dragging = false;
    lastPointerAngle = 0;
    locked = false;
    boundPointerMove;
    boundPointerUp;
    constructor(scene, x, y, opts) {
      super(scene, x, y);
      this.totalMinutes = wrapMinutes(opts.initialMinutes);
      this.rawMinutes = this.totalMinutes;
      this.peekEnabled = opts.peekEnabled;
      this.onChange = opts.onChange;
      this.stationPlaqueGfx = scene.add.graphics();
      this.stationTitleText = scene.add.text(0, 0, opts.stationName.toUpperCase(), {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#f7e6c4"
      }).setOrigin(0.5);
      this.promptText = scene.add.text(0, 0, opts.promptLabel, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ffd97d"
      }).setOrigin(0.5);
      this.bezelSprite = scene.add.image(0, 0, "clock_bezel").setOrigin(0.5);
      this.dialGraphics = scene.add.graphics();
      this.feedbackRing = scene.add.graphics();
      for (let h = 1; h <= 12; h++) {
        const txt = scene.add.text(0, 0, String(h), {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "20px",
          fontStyle: "bold",
          color: "#2b1d14"
        }).setOrigin(0.5);
        this.numerals.push(txt);
      }
      for (let i = 0; i < 12; i++) {
        const val = (i * 5).toString().padStart(2, "0");
        const txt = scene.add.text(0, 0, val, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "10px",
          fontStyle: "bold",
          color: "#7c5333"
        }).setOrigin(0.5).setVisible(this.peekEnabled);
        this.minuteHelpers.push(txt);
      }
      this.hourHandContainer = scene.add.container(0, 0);
      this.hourHandGfx = scene.add.graphics();
      this.hourHandContainer.add(this.hourHandGfx);
      this.minuteHandContainer = scene.add.container(0, 0);
      this.minuteHandGfx = scene.add.graphics();
      this.minuteHandContainer.add(this.minuteHandGfx);
      this.centerCap = scene.add.graphics();
      this.peekBadgeGfx = scene.add.graphics();
      this.peekBadgeText = scene.add.text(0, 0, formatTime(this.totalMinutes), {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#fff4d6"
      }).setOrigin(0.5);
      this.hitZone = scene.add.zone(0, 0, 200, 200).setInteractive({ useHandCursor: true });
      this.add([
        this.stationPlaqueGfx,
        this.stationTitleText,
        this.promptText,
        this.bezelSprite,
        this.feedbackRing,
        this.dialGraphics,
        ...this.numerals,
        ...this.minuteHelpers,
        this.hourHandContainer,
        this.minuteHandContainer,
        this.centerCap,
        this.peekBadgeGfx,
        this.peekBadgeText,
        this.hitZone
      ]);
      const defs = [
        { delta: -60, label: "-1h" },
        { delta: -5, label: "-5m" },
        { delta: -1, label: "-1m" },
        { delta: 1, label: "+1m" },
        { delta: 5, label: "+5m" },
        { delta: 60, label: "+1h" }
      ];
      for (const d of defs) {
        const bg = scene.add.graphics();
        const text = scene.add.text(0, 0, d.label, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "12px",
          fontStyle: "bold",
          color: "#fff4dc"
        }).setOrigin(0.5);
        const zone = scene.add.zone(0, 0, 44, 34).setInteractive({ useHandCursor: true });
        const btn = { delta: d.delta, label: d.label, bg, text, zone };
        zone.on("pointerdown", () => {
          if (this.locked) return;
          soundManager.unlockAndStartBgm(this.scene);
          this.nudgeMinutes(d.delta);
          pulseHaptic(8);
          this.drawQuickButton(btn, true);
        });
        zone.on("pointerup", () => this.drawQuickButton(btn, false));
        zone.on("pointerout", () => this.drawQuickButton(btn, false));
        this.quickButtons.push(btn);
        this.add([bg, text, zone]);
      }
      this.hitZone.on("pointerdown", (pointer) => {
        if (this.locked) return;
        soundManager.unlockAndStartBgm(this.scene);
        const localX = pointer.worldX - this.x;
        const localY = pointer.worldY - this.y;
        if (Math.hypot(localX, localY) > this.faceRadius * 1.28) return;
        this.dragging = true;
        this.lastPointerAngle = Math.atan2(localY, localX);
        this.rawMinutes = this.totalMinutes;
      });
      this.hitZone.on(
        "wheel",
        (_pointer, _dx, dy) => {
          if (this.locked) return;
          soundManager.unlockAndStartBgm(this.scene);
          const step = dy < 0 ? 1 : -1;
          this.nudgeMinutes(step);
        }
      );
      this.boundPointerMove = (pointer) => {
        if (!this.dragging || this.locked) return;
        if (!pointer.isDown) {
          this.dragging = false;
          return;
        }
        const localX = pointer.worldX - this.x;
        const localY = pointer.worldY - this.y;
        if (Math.hypot(localX, localY) < 10) return;
        const angle = Math.atan2(localY, localX);
        let dAngle = angle - this.lastPointerAngle;
        while (dAngle > Math.PI) dAngle -= Math.PI * 2;
        while (dAngle < -Math.PI) dAngle += Math.PI * 2;
        this.lastPointerAngle = angle;
        const dMinutes = dAngle * 30 / Math.PI;
        this.rawMinutes += dMinutes;
        const nextMinute = wrapMinutes(Math.round(this.rawMinutes));
        if (nextMinute !== this.totalMinutes) {
          this.applyMinutes(nextMinute, true);
        }
      };
      this.boundPointerUp = () => {
        this.dragging = false;
      };
      scene.input.on("pointermove", this.boundPointerMove);
      scene.input.on("pointerup", this.boundPointerUp);
      this.resizeDial(240);
      this.updateHands();
      this.updatePeekVisibility();
    }
    getMinutes() {
      return this.totalMinutes;
    }
    setLocked(locked) {
      this.locked = locked;
      if (locked) this.dragging = false;
    }
    setPeekEnabled(enabled) {
      this.peekEnabled = enabled;
      this.updatePeekVisibility();
    }
    setTime(totalMinutes, playAudio = false) {
      const wrapped = wrapMinutes(totalMinutes);
      this.rawMinutes = wrapped;
      this.applyMinutes(wrapped, playAudio);
    }
    nudgeMinutes(delta) {
      const next = wrapMinutes(this.totalMinutes + delta);
      this.rawMinutes = next;
      this.applyMinutes(next, true);
    }
    setTaskMeta(stationName, promptLabel, initialMinutes) {
      this.stationTitleText.setText(stationName.toUpperCase());
      this.promptText.setText(promptLabel);
      this.setTime(initialMinutes, false);
      this.clearFeedbackRing();
    }
    showFeedbackRing(ok) {
      this.feedbackRing.clear();
      const color = ok ? 3066993 : 15158332;
      this.feedbackRing.lineStyle(Math.max(4, this.faceRadius * 0.08), color, 0.9);
      this.feedbackRing.strokeCircle(0, 0, this.faceRadius * 1.15);
    }
    clearFeedbackRing() {
      this.feedbackRing.clear();
    }
    resizeDial(diameter) {
      this.diameter = Math.max(145, Math.min(340, diameter));
      const scale = this.diameter / 512;
      this.faceRadius = 144 * scale;
      const offsetY = (292.5 - 256) * scale;
      this.bezelSprite.setScale(scale).setPosition(0, -offsetY);
      const hitSize = this.faceRadius * 2.4;
      this.hitZone.setSize(hitSize, hitSize);
      const plaqueY = -this.diameter * 0.56 - 24;
      const plaqueW = Math.max(180, Math.min(270, this.diameter * 1.05));
      const plaqueH = 44;
      this.stationPlaqueGfx.clear();
      this.stationPlaqueGfx.fillStyle(2628632, 0.94);
      this.stationPlaqueGfx.fillRoundedRect(-plaqueW / 2, plaqueY - plaqueH / 2, plaqueW, plaqueH, 9);
      this.stationPlaqueGfx.lineStyle(2, 13146955, 0.95);
      this.stationPlaqueGfx.strokeRoundedRect(-plaqueW / 2, plaqueY - plaqueH / 2, plaqueW, plaqueH, 9);
      this.stationTitleText.setFontSize(this.diameter < 190 ? 12 : 14).setPosition(0, plaqueY - 9);
      this.promptText.setFontSize(this.diameter < 190 ? 11 : 13).setPosition(0, plaqueY + 10);
      this.dialGraphics.clear();
      const r = this.faceRadius;
      this.dialGraphics.lineStyle(1.5, 9333566, 0.5);
      this.dialGraphics.strokeCircle(0, 0, r * 0.96);
      for (let i = 0; i < 60; i++) {
        const rad = (i * 6 - 90) * Math.PI / 180;
        const isFive = i % 5 === 0;
        const outer = r * 0.94;
        const inner = isFive ? r * 0.8 : r * 0.87;
        this.dialGraphics.lineStyle(isFive ? Math.max(2.2, r * 0.036) : Math.max(1.1, r * 0.015), isFive ? 3874326 : 6113850, isFive ? 0.95 : 0.72);
        this.dialGraphics.beginPath();
        this.dialGraphics.moveTo(Math.cos(rad) * inner, Math.sin(rad) * inner);
        this.dialGraphics.lineTo(Math.cos(rad) * outer, Math.sin(rad) * outer);
        this.dialGraphics.strokePath();
      }
      const numFontSize = Math.max(12, Math.round(r * 0.24));
      const numRadius = r * 0.64;
      for (let h = 1; h <= 12; h++) {
        const rad = (h * 30 - 90) * Math.PI / 180;
        this.numerals[h - 1].setFontSize(numFontSize).setPosition(Math.cos(rad) * numRadius, Math.sin(rad) * numRadius);
      }
      const helperRadius = r * 0.43;
      const helperFontSize = Math.max(9, Math.round(r * 0.125));
      for (let i = 0; i < 12; i++) {
        const rad = (i * 30 - 90) * Math.PI / 180;
        this.minuteHelpers[i].setFontSize(helperFontSize).setPosition(Math.cos(rad) * helperRadius, Math.sin(rad) * helperRadius);
      }
      this.redrawHandsGeometry();
      const peekY = r * 1.18;
      const peekW = 74;
      const peekH = 24;
      this.peekBadgeGfx.clear();
      this.peekBadgeGfx.fillStyle(2299666, 0.95);
      this.peekBadgeGfx.fillRoundedRect(-peekW / 2, peekY - peekH / 2, peekW, peekH, 6);
      this.peekBadgeGfx.lineStyle(1.8, 13935692, 1);
      this.peekBadgeGfx.strokeRoundedRect(-peekW / 2, peekY - peekH / 2, peekW, peekH, 6);
      this.peekBadgeText.setPosition(0, peekY);
      const btnY = this.diameter * 0.46 + 26;
      const compact = this.diameter < 195;
      const btnW = compact ? 36 : 44;
      const btnH = compact ? 30 : 34;
      const gap = compact ? 4 : 6;
      const totalW = this.quickButtons.length * btnW + (this.quickButtons.length - 1) * gap;
      const startX = -totalW / 2 + btnW / 2;
      this.quickButtons.forEach((btn, idx) => {
        const bx = startX + idx * (btnW + gap);
        btn.text.setFontSize(compact ? 11 : 12).setPosition(bx, btnY);
        btn.zone.setPosition(bx, btnY).setSize(btnW, btnH);
        btn.zone.setData("bw", btnW);
        btn.zone.setData("bh", btnH);
        btn.zone.setData("bx", bx);
        btn.zone.setData("by", btnY);
        this.drawQuickButton(btn, false);
      });
    }
    drawQuickButton(btn, pressed) {
      const bx = btn.zone.getData("bx") ?? 0;
      const by = btn.zone.getData("by") ?? 0;
      const bw = btn.zone.getData("bw") ?? 42;
      const bh = btn.zone.getData("bh") ?? 32;
      const isPlus = btn.delta > 0;
      btn.bg.clear();
      const fill = pressed ? 11895348 : isPlus ? 4924195 : 2765629;
      btn.bg.fillStyle(fill, 0.96);
      btn.bg.fillRoundedRect(bx - bw / 2, by - bh / 2, bw, bh, 6);
      btn.bg.lineStyle(1.6, 13935952, 0.95);
      btn.bg.strokeRoundedRect(bx - bw / 2, by - bh / 2, bw, bh, 6);
    }
    redrawHandsGeometry() {
      const r = this.faceRadius;
      this.hourHandGfx.clear();
      const hLen = r * 0.52;
      const hTail = r * 0.14;
      const hW = Math.max(4, r * 0.07);
      this.hourHandGfx.fillStyle(2955282, 1);
      this.hourHandGfx.lineStyle(1.5, 14264398, 1);
      this.hourHandGfx.beginPath();
      this.hourHandGfx.moveTo(0, -hLen);
      this.hourHandGfx.lineTo(hW, -hLen * 0.25);
      this.hourHandGfx.lineTo(hW * 0.7, hTail);
      this.hourHandGfx.lineTo(-hW * 0.7, hTail);
      this.hourHandGfx.lineTo(-hW, -hLen * 0.25);
      this.hourHandGfx.closePath();
      this.hourHandGfx.fillPath();
      this.hourHandGfx.strokePath();
      this.minuteHandGfx.clear();
      const mLen = r * 0.82;
      const mTail = r * 0.18;
      const mW = Math.max(3, r * 0.048);
      this.minuteHandGfx.fillStyle(10234924, 1);
      this.minuteHandGfx.lineStyle(1.6, 15910509, 1);
      this.minuteHandGfx.beginPath();
      this.minuteHandGfx.moveTo(0, -mLen);
      this.minuteHandGfx.lineTo(mW, -mLen * 0.18);
      this.minuteHandGfx.lineTo(mW * 0.65, mTail);
      this.minuteHandGfx.lineTo(-mW * 0.65, mTail);
      this.minuteHandGfx.lineTo(-mW, -mLen * 0.18);
      this.minuteHandGfx.closePath();
      this.minuteHandGfx.fillPath();
      this.minuteHandGfx.strokePath();
      this.minuteHandGfx.lineStyle(2, 16042347, 1);
      this.minuteHandGfx.fillStyle(10234924, 1);
      this.minuteHandGfx.fillCircle(0, -mLen * 0.72, Math.max(4, r * 0.065));
      this.minuteHandGfx.strokeCircle(0, -mLen * 0.72, Math.max(4, r * 0.065));
      this.centerCap.clear();
      this.centerCap.fillStyle(14264398, 1);
      this.centerCap.fillCircle(0, 0, Math.max(5, r * 0.085));
      this.centerCap.lineStyle(1.5, 2824208, 1);
      this.centerCap.strokeCircle(0, 0, Math.max(5, r * 0.085));
      this.centerCap.fillStyle(16773577, 1);
      this.centerCap.fillCircle(-1.5, -1.5, Math.max(1.5, r * 0.025));
    }
    applyMinutes(nextMinute, playAudio) {
      const prevHour = Math.floor(this.totalMinutes / 60);
      const nextHour = Math.floor(nextMinute / 60);
      this.totalMinutes = nextMinute;
      this.updateHands();
      this.peekBadgeText.setText(formatTime(this.totalMinutes));
      if (playAudio) {
        soundManager.playTick(this.scene);
        if (prevHour !== nextHour) {
          soundManager.playHourChime(this.scene);
        }
      }
      this.onChange?.(this.totalMinutes);
    }
    updateHands() {
      const mins = this.totalMinutes % 60;
      const minRad = mins * 6 * Math.PI / 180;
      const hourRad = this.totalMinutes * 0.5 * Math.PI / 180;
      this.minuteHandContainer.setRotation(minRad);
      this.hourHandContainer.setRotation(hourRad);
    }
    updatePeekVisibility() {
      this.peekBadgeGfx.setVisible(this.peekEnabled);
      this.peekBadgeText.setVisible(this.peekEnabled);
      for (const helper of this.minuteHelpers) {
        helper.setVisible(this.peekEnabled);
      }
    }
    destroy(fromScene) {
      if (this.scene?.input) {
        this.scene.input.off("pointermove", this.boundPointerMove);
        this.scene.input.off("pointerup", this.boundPointerUp);
      }
      super.destroy(fromScene);
    }
  };

  // src/scenes/PlayScene.ts
  var SHIFT_GOAL_TRAINS = 10;
  var MAX_PATIENCE = 5;
  var START_TIME_SECONDS = 120;
  var BONUS_SECONDS_ON_SYNC = 15;
  var MAX_TIME_SECONDS = 150;
  var PlayScene = class extends import_phaser5.default.Scene {
    // Game state
    screenState = "playing";
    score = 0;
    patience = MAX_PATIENCE;
    timeRemaining = START_TIME_SECONDS;
    trainNumber = 1;
    trainsCompleted = 0;
    streak = 0;
    attemptsOnCurrent = 0;
    peekEnabled = false;
    usedPeekThisTrain = false;
    endlessMode = false;
    resolving = false;
    currentChallenge;
    // Backdrop & Train Bay
    bg;
    deckOverlay;
    trackGfx;
    signalGfx;
    signalState = "amber";
    expressTrain;
    commuterTrain;
    steamTimer = 0;
    // Top HUD
    hudBarGfx;
    trainProgressText;
    scoreText;
    timerText;
    patienceLabel;
    patienceGfx;
    peekBtnBg;
    peekBtnIcon;
    peekBtnText;
    peekBtnZone;
    muteBtnBg;
    muteBtnText;
    muteBtnZone;
    // Master Timetable Board
    boardGfx;
    badgeGfx;
    badgeText;
    trainNameText;
    routeText;
    headlineText;
    sublineText;
    hintBg;
    hintText;
    // Inspector Stamp ("ON TIME!")
    stampContainer;
    stampGfx;
    stampText;
    // Dispatch Lever / Button
    dispatchBg;
    dispatchText;
    dispatchZone;
    dispatchRect = { x: 0, y: 0, w: 260, h: 54 };
    // Interactive Clocks
    clocks = [];
    // End-of-shift overlay
    modalContainer;
    // Cached layout regions
    trackY = 140;
    resizeHandler;
    constructor() {
      super({ key: "PlayScene" });
    }
    init() {
      this.screenState = "playing";
      this.score = 0;
      this.patience = MAX_PATIENCE;
      this.timeRemaining = START_TIME_SECONDS;
      this.trainNumber = 1;
      this.trainsCompleted = 0;
      this.streak = 0;
      this.attemptsOnCurrent = 0;
      this.peekEnabled = false;
      this.usedPeekThisTrain = false;
      this.endlessMode = false;
      this.resolving = false;
      this.signalState = "amber";
      this.steamTimer = 0;
      this.clocks = [];
      this.modalContainer = void 0;
    }
    create() {
      soundManager.unlockAndStartBgm(this);
      this.bg = this.add.image(0, 0, "station_backdrop").setOrigin(0.5);
      this.deckOverlay = this.add.graphics();
      this.trackGfx = this.add.graphics();
      this.signalGfx = this.add.graphics();
      this.expressTrain = this.add.image(0, 0, "train_express").setOrigin(0.5, 0.85);
      this.commuterTrain = this.add.image(0, 0, "train_commuter").setOrigin(0.5, 0.85);
      this.hudBarGfx = this.add.graphics();
      this.trainProgressText = this.add.text(0, 0, "TRAIN 1/10", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#f7e6c4"
      }).setOrigin(0, 0.5);
      this.scoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffd97d"
      }).setOrigin(0, 0.5);
      this.timerText = this.add.text(0, 0, "02:00", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#fff4da"
      }).setOrigin(0.5);
      this.patienceLabel = this.add.text(0, 0, "PATIENCE", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#e5c89e"
      }).setOrigin(0.5);
      this.patienceGfx = this.add.graphics();
      this.peekBtnBg = this.add.graphics();
      this.peekBtnIcon = this.add.image(0, 0, "pocket_chronometer").setOrigin(0.5);
      this.peekBtnText = this.add.text(0, 0, "PEEK", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#f7e6c4"
      }).setOrigin(0, 0.5);
      this.peekBtnZone = this.add.zone(0, 0, 92, 36).setInteractive({ useHandCursor: true });
      this.peekBtnZone.on("pointerdown", () => {
        if (this.screenState !== "playing") return;
        soundManager.unlockAndStartBgm(this);
        this.peekEnabled = !this.peekEnabled;
        if (this.peekEnabled) this.usedPeekThisTrain = true;
        for (const clk of this.clocks) {
          clk.setPeekEnabled(this.peekEnabled);
        }
        soundManager.playSfx(this, "sfx_click", 0.45);
        this.drawHudControls(this.scale.width);
        this.syncWindowState();
      });
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, soundManager.isMuted() ? "MUTE" : "SFX", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#f7e6c4"
      }).setOrigin(0.5);
      this.muteBtnZone = this.add.zone(0, 0, 62, 36).setInteractive({ useHandCursor: true });
      this.muteBtnZone.on("pointerdown", () => {
        soundManager.unlockAndStartBgm(this);
        const muted = soundManager.toggleMute(this);
        this.muteBtnText.setText(muted ? "MUTE" : "SFX");
        soundManager.playSfx(this, "sfx_click", 0.4);
        const save = this.registry.get("saveData") ?? {
          bestScore: 0,
          bestTrains: 0,
          muted: false
        };
        save.muted = muted;
        this.registry.set("saveData", save);
        persistSaveData(save);
      });
      this.boardGfx = this.add.graphics();
      this.badgeGfx = this.add.graphics();
      this.badgeText = this.add.text(0, 0, "MATCH SCHEDULE", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#25140c"
      }).setOrigin(0.5);
      this.trainNameText = this.add.text(0, 0, "Alpine Express", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "24px",
        fontStyle: "bold",
        color: "#fff4da"
      }).setOrigin(0.5);
      this.routeText = this.add.text(0, 0, "Vienna -> Salzburg", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        color: "#d9b984"
      }).setOrigin(0.5);
      this.headlineText = this.add.text(0, 0, "Depart at 3:15", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "26px",
        fontStyle: "bold",
        color: "#ffd97d",
        align: "center"
      }).setOrigin(0.5);
      this.sublineText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        color: "#f2e4cc",
        align: "center"
      }).setOrigin(0.5);
      this.hintBg = this.add.graphics();
      this.hintText = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#fff4da",
        align: "center"
      }).setOrigin(0.5);
      this.dispatchBg = this.add.graphics();
      this.dispatchText = this.add.text(0, 0, "DISPATCH TRAIN", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "21px",
        fontStyle: "bold",
        color: "#fff6e0"
      }).setOrigin(0.5);
      this.dispatchZone = this.add.zone(0, 0, 260, 54).setInteractive({ useHandCursor: true });
      this.dispatchZone.on("pointerover", () => this.drawDispatchButton(true));
      this.dispatchZone.on("pointerout", () => this.drawDispatchButton(false));
      this.dispatchZone.on("pointerdown", () => this.handleDispatch());
      this.stampContainer = this.add.container(0, 0).setVisible(false).setDepth(20);
      this.stampGfx = this.add.graphics();
      this.stampText = this.add.text(0, 0, "ON TIME!\nAPPROVED", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "17px",
        fontStyle: "bold",
        color: "#1f8a4c",
        align: "center"
      }).setOrigin(0.5);
      this.stampGfx.fillStyle(16314588, 0.94);
      this.stampGfx.fillRoundedRect(-74, -30, 148, 60, 8);
      this.stampGfx.lineStyle(4, 2067020, 1);
      this.stampGfx.strokeRoundedRect(-74, -30, 148, 60, 8);
      this.stampGfx.lineStyle(1.5, 2067020, 0.8);
      this.stampGfx.strokeRoundedRect(-68, -24, 136, 48, 5);
      this.stampContainer.add([this.stampGfx, this.stampText]).setRotation(-0.14);
      this.input.keyboard?.on("keydown-SPACE", () => this.handleDispatch());
      this.input.keyboard?.on("keydown-ENTER", () => this.handleDispatch());
      this.loadTrainChallenge(this.trainNumber);
      this.relayout(this.scale.width, this.scale.height);
      this.syncWindowState();
      this.resizeHandler = (gameSize) => {
        this.relayout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
        for (const c of this.clocks) c.destroy();
        this.clocks = [];
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      if (this.screenState === "playing" && !this.resolving) {
        this.timeRemaining = Math.max(0, this.timeRemaining - dt);
        this.updateTimerDisplay();
        if (this.timeRemaining <= 0) {
          this.endShift(false, "Shift time ran out!");
        }
      }
      this.steamTimer += dt;
      if (this.steamTimer >= 0.55 && this.expressTrain.visible) {
        this.steamTimer = 0;
        const sx = this.expressTrain.x + this.expressTrain.displayWidth * 0.31;
        const sy = this.expressTrain.y - this.expressTrain.displayHeight * 0.72;
        this.spawnSteamPuff(sx, sy, 16775403, 0.5);
      }
      this.syncWindowState();
    }
    loadTrainChallenge(num) {
      this.currentChallenge = generateChallenge(num);
      this.attemptsOnCurrent = 0;
      this.usedPeekThisTrain = this.peekEnabled;
      this.resolving = false;
      this.signalState = "amber";
      this.stampContainer.setVisible(false);
      if (this.clocks.length !== this.currentChallenge.clocks.length) {
        for (const c of this.clocks) c.destroy();
        this.clocks = [];
        for (const task of this.currentChallenge.clocks) {
          const clk = new AnalogClock(this, 0, 0, {
            stationName: task.stationName,
            promptLabel: task.promptLabel,
            initialMinutes: task.initialMinutes,
            peekEnabled: this.peekEnabled,
            onChange: () => {
              this.syncWindowState();
            }
          });
          this.add.existing(clk);
          this.clocks.push(clk);
        }
      } else {
        this.currentChallenge.clocks.forEach((task, idx) => {
          this.clocks[idx].setLocked(false);
          this.clocks[idx].setTaskMeta(task.stationName, task.promptLabel, task.initialMinutes);
        });
      }
      this.badgeText.setText(this.currentChallenge.badgeText);
      this.trainNameText.setText(this.currentChallenge.trainName);
      this.routeText.setText(this.currentChallenge.routeLabel);
      this.headlineText.setText(this.currentChallenge.headline);
      this.sublineText.setText(this.currentChallenge.subline);
      this.setHintBanner("", false);
      const goalText = this.endlessMode ? `TRAIN #${this.trainNumber}` : `TRAIN ${Math.min(this.trainNumber, SHIFT_GOAL_TRAINS)}/${SHIFT_GOAL_TRAINS}`;
      this.trainProgressText.setText(goalText);
      this.scoreText.setText(`SCORE ${this.score}`);
      this.relayout(this.scale.width, this.scale.height);
      const w = this.scale.width;
      const restX = w * 0.25;
      this.expressTrain.setPosition(-200, this.trackY + 4).setVisible(true);
      this.tweens.add({
        targets: this.expressTrain,
        x: restX,
        duration: 620,
        ease: "Cubic.easeOut"
      });
      this.commuterTrain.setPosition(w * 0.8, this.trackY - 10).setVisible(this.currentChallenge.isDual);
      this.drawSignalPost();
      this.syncWindowState();
    }
    handleDispatch() {
      if (this.screenState !== "playing" || this.resolving) return;
      soundManager.unlockAndStartBgm(this);
      const actualTimes = this.clocks.map((c) => c.getMinutes());
      const targetTimes = this.currentChallenge.clocks.map((t) => t.targetMinutes);
      const stationNames = this.currentChallenge.clocks.map((t) => t.stationName);
      const allMatch = actualTimes.every((a, i) => signedDialDiff(a, targetTimes[i]) === 0);
      if (allMatch) {
        this.onSyncSuccess();
      } else {
        const hint = buildHintMessage(actualTimes, targetTimes, stationNames);
        this.onSyncMistake(actualTimes, targetTimes, hint);
      }
    }
    onSyncSuccess() {
      this.resolving = true;
      this.signalState = "green";
      this.drawSignalPost();
      for (const c of this.clocks) {
        c.setLocked(true);
        c.showFeedbackRing(true);
      }
      this.trainsCompleted += 1;
      this.streak += 1;
      const basePts = this.currentChallenge.isDual ? 180 : 100;
      const streakBonus = Math.min(100, (this.streak - 1) * 20);
      const firstTryBonus = this.attemptsOnCurrent === 0 ? 30 : 0;
      const noPeekBonus = !this.usedPeekThisTrain ? 25 : 0;
      const gained = basePts + streakBonus + firstTryBonus + noPeekBonus;
      this.score += gained;
      this.scoreText.setText(`SCORE ${this.score}`);
      this.timeRemaining = Math.min(MAX_TIME_SECONDS, this.timeRemaining + BONUS_SECONDS_ON_SYNC);
      this.updateTimerDisplay();
      soundManager.playSfx(this, "sfx_bell", 0.6);
      soundManager.playSfx(this, "sfx_stamp", 0.65);
      this.time.delayedCall(220, () => soundManager.playSfx(this, "sfx_whistle", 0.55));
      pulseHaptic(22);
      this.stampContainer.setVisible(true).setScale(2.1).setAlpha(0);
      this.tweens.add({
        targets: this.stampContainer,
        scale: 1,
        alpha: 1,
        duration: 210,
        ease: "Back.easeOut"
      });
      this.setHintBanner(`+${gained} PTS  \u2022  +${BONUS_SECONDS_ON_SYNC}s SHIFT BONUS!`, true);
      const bonusFloat = this.add.text(this.timerText.x + 56, this.timerText.y + 4, `+${BONUS_SECONDS_ON_SYNC}s`, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#5cf09a",
        stroke: "#16281c",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.tweens.add({
        targets: bonusFloat,
        y: bonusFloat.y - 26,
        alpha: 0,
        duration: 950,
        onComplete: () => bonusFloat.destroy()
      });
      const w = this.scale.width;
      this.tweens.add({
        targets: this.expressTrain,
        x: w + 260,
        duration: 1150,
        ease: "Cubic.easeIn"
      });
      if (this.commuterTrain.visible) {
        this.tweens.add({
          targets: this.commuterTrain,
          x: -260,
          duration: 1150,
          ease: "Cubic.easeIn"
        });
      }
      for (let i = 0; i < 14; i++) {
        const sp = this.add.circle(
          import_phaser5.default.Math.Between(Math.round(w * 0.15), Math.round(w * 0.85)),
          this.trackY - import_phaser5.default.Math.Between(6, 36),
          import_phaser5.default.Math.Between(3, 6),
          i % 2 === 0 ? 16767357 : 6090906,
          0.95
        );
        this.tweens.add({
          targets: sp,
          y: sp.y - import_phaser5.default.Math.Between(26, 62),
          alpha: 0,
          scale: 0.2,
          duration: import_phaser5.default.Math.Between(600, 1e3),
          onComplete: () => sp.destroy()
        });
      }
      this.saveBestIfHigher();
      this.time.delayedCall(1280, () => {
        if (this.screenState !== "playing") return;
        if (!this.endlessMode && this.trainsCompleted >= SHIFT_GOAL_TRAINS) {
          this.endShift(true, "All 10 scheduled trains departed safely!");
          return;
        }
        this.trainNumber += 1;
        this.loadTrainChallenge(this.trainNumber);
      });
    }
    onSyncMistake(actualTimes, targetTimes, hint) {
      this.resolving = true;
      this.attemptsOnCurrent += 1;
      this.streak = 0;
      this.patience = Math.max(0, this.patience - 1);
      this.signalState = "red";
      this.drawSignalPost();
      this.drawPatiencePips();
      actualTimes.forEach((a, i) => {
        const ok = signedDialDiff(a, targetTimes[i]) === 0;
        this.clocks[i].showFeedbackRing(ok);
        this.clocks[i].setLocked(true);
      });
      this.setHintBanner(hint, false);
      soundManager.playSfx(this, "sfx_rumble", 0.65);
      pulseHaptic(35);
      const w = this.scale.width;
      const origExpressX = this.expressTrain.x;
      this.commuterTrain.setVisible(true).setPosition(w + 180, this.trackY - 10);
      this.cameras.main.shake(460, 5e-3);
      this.tweens.add({
        targets: this.expressTrain,
        x: origExpressX + 44,
        duration: 240,
        yoyo: true,
        ease: "Sine.easeInOut"
      });
      this.tweens.add({
        targets: this.commuterTrain,
        x: -220,
        duration: 850,
        ease: "Cubic.easeInOut",
        onUpdate: () => {
          if (Math.random() < 0.25) {
            this.spawnSteamPuff(
              this.commuterTrain.x - this.commuterTrain.displayWidth * 0.28,
              this.commuterTrain.y - this.commuterTrain.displayHeight * 0.72,
              14735052,
              0.65
            );
          }
        },
        onComplete: () => {
          if (this.currentChallenge.isDual) {
            this.commuterTrain.setPosition(w * 0.8, this.trackY - 10).setVisible(true);
          } else {
            this.commuterTrain.setVisible(false);
          }
        }
      });
      this.time.delayedCall(920, () => {
        if (this.patience <= 0) {
          this.endShift(false, "Station passengers ran out of patience!");
          return;
        }
        this.resolving = false;
        this.signalState = "amber";
        this.drawSignalPost();
        for (const c of this.clocks) {
          c.setLocked(false);
        }
        this.syncWindowState();
      });
    }
    endShift(victory, reason) {
      this.screenState = "gameover";
      this.resolving = true;
      for (const c of this.clocks) c.setLocked(true);
      if (victory) {
        soundManager.playSfx(this, "sfx_bell", 0.65);
      } else {
        soundManager.playSfx(this, "sfx_gameover", 0.6);
      }
      this.saveBestIfHigher();
      this.showEndModal(victory, reason);
      this.syncWindowState();
    }
    saveBestIfHigher() {
      const save = this.registry.get("saveData") ?? {
        bestScore: 0,
        bestTrains: 0,
        muted: soundManager.isMuted()
      };
      let changed = false;
      if (this.score > save.bestScore) {
        save.bestScore = this.score;
        changed = true;
      }
      if (this.trainsCompleted > save.bestTrains) {
        save.bestTrains = this.trainsCompleted;
        changed = true;
      }
      if (changed) {
        this.registry.set("saveData", save);
        persistSaveData(save);
      }
    }
    showEndModal(victory, reason) {
      this.modalContainer?.destroy();
      const w = this.scale.width;
      const h = this.scale.height;
      const c = this.add.container(0, 0).setDepth(40);
      this.modalContainer = c;
      const scrim = this.add.graphics();
      scrim.fillStyle(1182472, 0.72).fillRect(0, 0, w, h);
      const panelW = Math.min(440, w - 32);
      const panelH = victory ? 330 : 300;
      const px = w / 2;
      const py = h / 2;
      const panel = this.add.graphics();
      panel.fillStyle(2430996, 0.97);
      panel.fillRoundedRect(px - panelW / 2, py - panelH / 2, panelW, panelH, 16);
      panel.lineStyle(3, victory ? 6090906 : 13935692, 1);
      panel.strokeRoundedRect(px - panelW / 2, py - panelH / 2, panelW, panelH, 16);
      const rank = computeTimekeeperRank(this.trainsCompleted, this.score);
      const save = this.registry.get("saveData");
      const heading = this.add.text(px, py - panelH / 2 + 42, victory ? "SHIFT COMPLETE!" : "SHIFT ENDED", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "32px",
        fontStyle: "bold",
        color: victory ? "#7ff5b1" : "#ffd97d"
      }).setOrigin(0.5);
      const reasonText = this.add.text(px, py - panelH / 2 + 78, reason, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "16px",
        color: "#f2e4cc",
        wordWrap: { width: panelW - 40 },
        align: "center"
      }).setOrigin(0.5);
      const statsText = this.add.text(
        px,
        py - 4,
        `RANK: ${rank}
TRAINS SYNCED: ${this.trainsCompleted}
SCORE: ${this.score}   (BEST: ${save?.bestScore ?? this.score})`,
        {
          fontFamily: "SpaceMono, monospace",
          fontSize: "14px",
          fontStyle: "bold",
          color: "#fff4da",
          align: "center",
          lineSpacing: 8
        }
      ).setOrigin(0.5);
      c.add([scrim, panel, heading, reasonText, statsText]);
      const makeBtn = (bx, by, bw, label, primary, onClick) => {
        const g = this.add.graphics();
        g.fillStyle(primary ? 14657868 : 3877412, 1);
        g.fillRoundedRect(bx - bw / 2, by - 23, bw, 46, 9);
        g.lineStyle(2, primary ? 16773577 : 13935692, 1);
        g.strokeRoundedRect(bx - bw / 2, by - 23, bw, 46, 9);
        const t = this.add.text(bx, by, label, {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "19px",
          fontStyle: "bold",
          color: primary ? "#24130b" : "#fff4da"
        }).setOrigin(0.5);
        const z = this.add.zone(bx, by, bw, 46).setInteractive({ useHandCursor: true });
        z.on("pointerdown", onClick);
        c.add([g, t, z]);
      };
      if (victory) {
        makeBtn(px - 96, py + panelH / 2 - 46, 174, "ENDLESS SHIFT", true, () => {
          soundManager.playSfx(this, "sfx_bell", 0.5);
          this.modalContainer?.destroy();
          this.modalContainer = void 0;
          this.endlessMode = true;
          this.screenState = "playing";
          this.timeRemaining = Math.min(MAX_TIME_SECONDS, this.timeRemaining + 45);
          this.patience = Math.min(MAX_PATIENCE, this.patience + 2);
          this.drawPatiencePips();
          this.trainNumber += 1;
          this.loadTrainChallenge(this.trainNumber);
        });
        makeBtn(px + 96, py + panelH / 2 - 46, 174, "NEW SHIFT", false, () => {
          soundManager.playSfx(this, "sfx_click", 0.5);
          this.scene.restart();
        });
      } else {
        makeBtn(px, py + panelH / 2 - 46, 210, "PLAY AGAIN", true, () => {
          soundManager.playSfx(this, "sfx_click", 0.5);
          this.scene.restart();
        });
      }
    }
    setHintBanner(message, positive) {
      this.hintText.setText(message);
      const hasMsg = message.length > 0;
      this.hintText.setVisible(hasMsg);
      this.hintBg.setVisible(hasMsg);
      if (!hasMsg) return;
      const bx = this.hintText.x;
      const by = this.hintText.y;
      const bw = Math.max(200, Math.min(this.dispatchRect.w, this.hintText.width + 26));
      const bh = Math.max(30, this.hintText.height + 12);
      this.hintBg.clear();
      this.hintBg.fillStyle(positive ? 1793590 : 8200995, 0.94);
      this.hintBg.fillRoundedRect(bx - bw / 2, by - bh / 2, bw, bh, 7);
      this.hintBg.lineStyle(1.5, positive ? 7270564 : 16757642, 0.95);
      this.hintBg.strokeRoundedRect(bx - bw / 2, by - bh / 2, bw, bh, 7);
    }
    updateTimerDisplay() {
      const secs = Math.ceil(this.timeRemaining);
      const mm = Math.floor(secs / 60);
      const ss = secs % 60;
      this.timerText.setText(`${mm.toString().padStart(2, "0")}:${ss.toString().padStart(2, "0")}`);
      this.timerText.setColor(secs <= 20 ? "#ff7c7c" : "#fff4da");
    }
    drawPatiencePips() {
      this.patienceGfx.clear();
      const cx = this.patienceLabel.x;
      const cy = this.patienceLabel.y + 16;
      const spacing = 16;
      const startX = cx - (MAX_PATIENCE - 1) * spacing / 2;
      for (let i = 0; i < MAX_PATIENCE; i++) {
        const filled = i < this.patience;
        const x = startX + i * spacing;
        this.patienceGfx.fillStyle(filled ? 15223884 : 3877412, 1);
        this.patienceGfx.fillCircle(x, cy, 5.5);
        this.patienceGfx.lineStyle(1.5, filled ? 16765565 : 7296327, 1);
        this.patienceGfx.strokeCircle(x, cy, 5.5);
      }
    }
    drawSignalPost() {
      const w = this.scale.width;
      const sx = w * 0.5;
      const sy = this.trackY - 34;
      this.signalGfx.clear();
      this.signalGfx.fillStyle(2760732, 1);
      this.signalGfx.fillRect(sx - 3, sy, 6, 36);
      this.signalGfx.fillStyle(2037524, 1);
      this.signalGfx.fillRoundedRect(sx - 11, sy - 20, 22, 24, 5);
      this.signalGfx.lineStyle(1.8, 13935692, 1);
      this.signalGfx.strokeRoundedRect(sx - 11, sy - 20, 22, 24, 5);
      const lampColor = this.signalState === "green" ? 3926138 : this.signalState === "red" ? 16731212 : 16762949;
      this.signalGfx.fillStyle(lampColor, 1);
      this.signalGfx.fillCircle(sx, sy - 8, 6.5);
    }
    drawDispatchButton(hover) {
      const { x, y, w, h } = this.dispatchRect;
      this.dispatchBg.clear();
      this.dispatchBg.fillStyle(hover ? 11088434 : 8790819, 1);
      this.dispatchBg.fillRoundedRect(x - w / 2, y - h / 2, w, h, 10);
      this.dispatchBg.lineStyle(2.8, hover ? 16770204 : 14395727, 1);
      this.dispatchBg.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 10);
    }
    drawHudControls(w) {
      const hudH = 54;
      const muteX = w - 42;
      const peekX = w - 126;
      this.peekBtnBg.clear();
      this.peekBtnBg.fillStyle(this.peekEnabled ? 3890239 : 2891803, 0.96);
      this.peekBtnBg.fillRoundedRect(peekX - 46, hudH / 2 - 17, 92, 34, 8);
      this.peekBtnBg.lineStyle(1.8, this.peekEnabled ? 7270564 : 13935692, 0.95);
      this.peekBtnBg.strokeRoundedRect(peekX - 46, hudH / 2 - 17, 92, 34, 8);
      this.peekBtnIcon.setScale(0.11).setPosition(peekX - 28, hudH / 2);
      this.peekBtnText.setPosition(peekX - 10, hudH / 2);
      this.peekBtnZone.setPosition(peekX, hudH / 2).setSize(92, 34);
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(2891803, 0.96);
      this.muteBtnBg.fillRoundedRect(muteX - 30, hudH / 2 - 17, 60, 34, 8);
      this.muteBtnBg.lineStyle(1.8, 13935692, 0.95);
      this.muteBtnBg.strokeRoundedRect(muteX - 30, hudH / 2 - 17, 60, 34, 8);
      this.muteBtnText.setPosition(muteX, hudH / 2);
      this.muteBtnZone.setPosition(muteX, hudH / 2).setSize(60, 34);
    }
    spawnSteamPuff(x, y, color, alpha) {
      const puff = this.add.circle(x, y, import_phaser5.default.Math.Between(5, 9), color, alpha);
      this.tweens.add({
        targets: puff,
        x: x - import_phaser5.default.Math.Between(16, 36),
        y: y - import_phaser5.default.Math.Between(22, 44),
        scale: 2,
        alpha: 0,
        duration: 800,
        ease: "Sine.easeOut",
        onComplete: () => puff.destroy()
      });
    }
    relayout(w, h) {
      const isPortrait = h > w;
      const isCompactH = h < 480;
      const hudH = 54;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      const leftInset = w < 900 ? 54 : 18;
      this.hudBarGfx.clear();
      this.hudBarGfx.fillStyle(2037009, 0.92);
      this.hudBarGfx.fillRect(0, 0, w, hudH);
      this.hudBarGfx.lineStyle(2, 13146183, 0.9);
      this.hudBarGfx.lineBetween(0, hudH, w, hudH);
      this.trainProgressText.setFontSize(w < 540 ? 12 : 14).setPosition(leftInset, hudH / 2 - 9);
      this.scoreText.setFontSize(w < 540 ? 12 : 14).setPosition(leftInset, hudH / 2 + 10);
      const centerHudX = w < 620 ? w * 0.48 : w * 0.46;
      this.timerText.setFontSize(w < 540 ? 16 : 19).setPosition(centerHudX - (w < 540 ? 32 : 52), hudH / 2);
      this.patienceLabel.setPosition(centerHudX + (w < 540 ? 38 : 66), hudH / 2 - 8);
      this.drawPatiencePips();
      this.drawHudControls(w);
      const bayH = isCompactH ? 74 : isPortrait ? 105 : Math.min(138, h * 0.21);
      this.trackY = hudH + bayH - 14;
      this.trackGfx.clear();
      this.trackGfx.fillStyle(2628630, 0.85);
      this.trackGfx.fillRect(0, this.trackY - 6, w, 14);
      this.trackGfx.lineStyle(2, 13212750, 0.8);
      this.trackGfx.lineBetween(0, this.trackY - 4, w, this.trackY - 4);
      this.trackGfx.lineBetween(0, this.trackY + 4, w, this.trackY + 4);
      const trainScale = Math.min(0.46, Math.max(0.24, bayH / 250));
      this.expressTrain.setScale(trainScale).setY(this.trackY + 4);
      this.commuterTrain.setScale(trainScale * 0.88).setY(this.trackY - 10);
      this.drawSignalPost();
      const deckTop = hudH + bayH + 4;
      const deckH = h - deckTop;
      this.deckOverlay.clear();
      this.deckOverlay.fillStyle(1643023, 0.8);
      this.deckOverlay.fillRect(0, deckTop, w, deckH);
      this.deckOverlay.lineStyle(2, 9399098, 0.7);
      this.deckOverlay.lineBetween(0, deckTop, w, deckTop);
      if (!isPortrait) {
        const pad = isCompactH ? 12 : 20;
        const leftColW = Math.min(390, Math.max(255, w * 0.36));
        const boardX = pad + leftColW / 2;
        const dispatchH = isCompactH ? 42 : 52;
        const boardH = Math.max(150, deckH - dispatchH - pad * 2.4);
        const boardY = deckTop + pad + boardH / 2;
        this.drawTimetableBoard(boardX, boardY, leftColW, boardH, isCompactH);
        const dispY = deckTop + deckH - pad - dispatchH / 2;
        this.dispatchRect = { x: boardX, y: dispY, w: leftColW, h: dispatchH };
        this.dispatchText.setFontSize(isCompactH ? 17 : 21).setPosition(boardX, dispY);
        this.dispatchZone.setPosition(boardX, dispY).setSize(leftColW, dispatchH);
        this.drawDispatchButton(false);
        const rightLeft = pad + leftColW + pad;
        const rightW = w - rightLeft - pad;
        const clockCenterY = deckTop + deckH * 0.5 + 4;
        if (this.clocks.length === 1) {
          const maxDial = Math.min(rightW * 0.72, deckH - 122, 290);
          this.clocks[0].setPosition(rightLeft + rightW / 2, clockCenterY);
          this.clocks[0].resizeDial(maxDial);
        } else if (this.clocks.length === 2) {
          const slotW = rightW / 2;
          const maxDial = Math.min(slotW * 0.8, deckH - 122, 228);
          this.clocks[0].setPosition(rightLeft + slotW * 0.5, clockCenterY);
          this.clocks[0].resizeDial(maxDial);
          this.clocks[1].setPosition(rightLeft + slotW * 1.5, clockCenterY);
          this.clocks[1].resizeDial(maxDial);
        }
      } else {
        const pad = 12;
        const boardW = w - pad * 2;
        const boardH = Math.min(148, deckH * 0.28);
        const boardY = deckTop + pad + boardH / 2;
        this.drawTimetableBoard(w / 2, boardY, boardW, boardH, true);
        const dispatchH = 50;
        const dispY = h - pad - dispatchH / 2;
        this.dispatchRect = { x: w / 2, y: dispY, w: Math.min(320, boardW), h: dispatchH };
        this.dispatchText.setFontSize(20).setPosition(w / 2, dispY);
        this.dispatchZone.setPosition(w / 2, dispY).setSize(this.dispatchRect.w, dispatchH);
        this.drawDispatchButton(false);
        const clocksTop = boardY + boardH / 2 + 12;
        const clocksBottom = dispY - dispatchH / 2 - 10;
        const clocksH = Math.max(180, clocksBottom - clocksTop);
        const clockCenterY = clocksTop + clocksH * 0.5;
        if (this.clocks.length === 1) {
          const maxDial = Math.min(w * 0.62, clocksH - 110, 235);
          this.clocks[0].setPosition(w / 2, clockCenterY);
          this.clocks[0].resizeDial(maxDial);
        } else if (this.clocks.length === 2) {
          const maxDial = Math.min(w * 0.42, clocksH - 110, 175);
          this.clocks[0].setPosition(w * 0.27, clockCenterY);
          this.clocks[0].resizeDial(maxDial);
          this.clocks[1].setPosition(w * 0.73, clockCenterY);
          this.clocks[1].resizeDial(maxDial);
        }
      }
    }
    drawTimetableBoard(cx, cy, bw, bh, compact) {
      this.boardGfx.clear();
      this.boardGfx.fillStyle(2300181, 0.95);
      this.boardGfx.fillRoundedRect(cx - bw / 2, cy - bh / 2, bw, bh, 12);
      this.boardGfx.lineStyle(2.5, 13146183, 0.95);
      this.boardGfx.strokeRoundedRect(cx - bw / 2, cy - bh / 2, bw, bh, 12);
      const rx = bw / 2 - 10;
      const ry = bh / 2 - 10;
      this.boardGfx.fillStyle(14264398, 0.9);
      for (const [dx, dy] of [[-rx, -ry], [rx, -ry], [-rx, ry], [rx, ry]]) {
        this.boardGfx.fillCircle(cx + dx, cy + dy, 3);
      }
      const divTopY = cy - bh / 2 + (compact ? 70 : 104);
      const divBotY = cy + bh / 2 - (compact ? 42 : 60);
      this.boardGfx.lineStyle(1.2, 13146183, 0.45);
      this.boardGfx.lineBetween(cx - bw / 2 + 18, divTopY, cx + bw / 2 - 18, divTopY);
      this.boardGfx.lineBetween(cx - bw / 2 + 18, divBotY, cx + bw / 2 - 18, divBotY);
      const badgeY = cy - bh / 2 + (compact ? 20 : 28);
      const badgeW = Math.min(bw - 36, 184);
      this.badgeGfx.clear();
      this.badgeGfx.fillStyle(15053396, 1);
      this.badgeGfx.fillRoundedRect(cx - badgeW / 2, badgeY - 11, badgeW, 22, 6);
      this.badgeText.setFontSize(compact ? 10 : 12).setPosition(cx, badgeY);
      this.trainNameText.setFontSize(compact ? 18 : 25).setPosition(cx, badgeY + (compact ? 22 : 34));
      this.routeText.setFontSize(compact ? 11 : 13).setPosition(cx, badgeY + (compact ? 40 : 58));
      const midY = (divTopY + divBotY) / 2;
      this.headlineText.setFontSize(compact ? 18 : 27).setWordWrapWidth(bw - 26).setPosition(cx, midY - (compact ? 14 : 24));
      this.sublineText.setFontSize(compact ? 12 : 16).setWordWrapWidth(bw - 32).setPosition(cx, midY + (compact ? 14 : 24));
      this.hintText.setFontSize(compact ? 12 : 14).setWordWrapWidth(bw - 34).setPosition(cx, cy + bh / 2 - (compact ? 21 : 30));
      if (this.hintText.text.length > 0) {
        this.setHintBanner(this.hintText.text, this.signalState === "green");
      }
      this.stampContainer.setPosition(cx + bw * 0.18, midY + (compact ? 14 : 46));
    }
    syncWindowState() {
      const rank = computeTimekeeperRank(this.trainsCompleted, this.score);
      window.game = {
        state: {
          screen: this.screenState,
          score: this.score,
          lives: this.patience,
          patience: this.patience,
          maxPatience: MAX_PATIENCE,
          timeRemaining: Math.round(this.timeRemaining * 10) / 10,
          trainIndex: this.trainNumber,
          totalTrains: SHIFT_GOAL_TRAINS,
          streak: this.streak,
          peekEnabled: this.peekEnabled,
          clockTimes: this.clocks.map((c) => c.getMinutes()),
          targetTimes: this.currentChallenge?.clocks.map((t) => t.targetMinutes) ?? [],
          player: {
            x: Math.round(this.expressTrain?.x ?? 0),
            y: Math.round(this.expressTrain?.y ?? 0),
            rank
          }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          for (let i = 0; i < steps; i++) {
            this.update(0, 16.6667);
          }
        },
        pause: () => this.scene.pause(),
        resume: () => this.scene.resume(),
        setClockTime: (idx, totalMinutes) => {
          if (this.clocks[idx]) {
            this.clocks[idx].setTime(totalMinutes, false);
            this.syncWindowState();
          }
        },
        dispatch: () => this.handleDispatch()
      };
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (typeof document !== "undefined" && document.fonts?.ready) {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    }
    const container = document.getElementById("game-container") ?? document.body;
    const config = {
      type: import_phaser6.default.AUTO,
      parent: container,
      backgroundColor: "#1c1512",
      scale: {
        mode: import_phaser6.default.Scale.RESIZE,
        width: window.innerWidth || 1280,
        height: window.innerHeight || 720,
        autoCenter: import_phaser6.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      audio: {
        disableWebAudio: false
      },
      scene: [BootScene, TitleScene, PlayScene]
    };
    const game = new import_phaser6.default.Game(config);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW5DaXc3ZC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvYXVkaW8vU291bmRNYW5hZ2VyLnRzIiwgIi4uL3NyYy9zY2VuZXMvVGl0bGVTY2VuZS50cyIsICIuLi9zcmMvc2NlbmVzL1BsYXlTY2VuZS50cyIsICIuLi9zcmMvZ2FtZS9zY2hlZHVsZXMudHMiLCAiLi4vc3JjL2dhbWUvQW5hbG9nQ2xvY2sudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IFBsYXlTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1BsYXlTY2VuZSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBsb2NhbCBAZm9udC1mYWNlIGZvbnRzIHNvIGNhbnZhcyB0ZXh0IHJlbmRlcnMgY3Jpc3BseSBvbiBmcmFtZSAxXG4gIGlmICh0eXBlb2YgZG9jdW1lbnQgIT09ICd1bmRlZmluZWQnICYmIGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgIG5ldyBQcm9taXNlPHZvaWQ+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KHJlc29sdmUsIDYwMCkpLFxuICAgIF0pO1xuICB9XG5cbiAgY29uc3QgY29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY29udGFpbmVyJykgPz8gZG9jdW1lbnQuYm9keTtcblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiBjb250YWluZXIsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzFjMTUxMicsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGggfHwgMTI4MCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0IHx8IDcyMCxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIGF1ZGlvOiB7XG4gICAgICBkaXNhYmxlV2ViQXVkaW86IGZhbHNlLFxuICAgIH0sXG4gICAgc2NlbmU6IFtCb290U2NlbmUsIFRpdGxlU2NlbmUsIFBsYXlTY2VuZV0sXG4gIH07XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4gIC8vIENsZWFubHkgaGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zc1xuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG59XG5cbnZvaWQgYm9vdHN0cmFwKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFNhdmVEYXRhIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuaW1wb3J0IHsgc291bmRNYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8vU291bmRNYW5hZ2VyJztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQm9vdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICBjb25zdCBiYXJXID0gTWF0aC5taW4oMzIwLCB3aWR0aCAqIDAuNik7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJnLmZpbGxTdHlsZSgweDFjMTUxMiwgMSkuZmlsbFJlY3QoMCwgMCwgd2lkdGgsIGhlaWdodCk7XG5cbiAgICBjb25zdCBmcmFtZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgZnJhbWUubGluZVN0eWxlKDIsIDB4ZDRhNDRjLCAxKS5zdHJva2VSb3VuZGVkUmVjdCh3aWR0aCAvIDIgLSBiYXJXIC8gMiwgaGVpZ2h0IC8gMiAtIDEyLCBiYXJXLCAyNCwgNik7XG5cbiAgICBjb25zdCBmaWxsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3aWR0aCAvIDIsIGhlaWdodCAvIDIgLSAzNCwgJ1dpbmRpbmcgU3RhdGlvbiBDbG9ja3MuLi4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjVlNGMzJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmxvYWQub24oJ3Byb2dyZXNzJywgKHZhbHVlOiBudW1iZXIpID0+IHtcbiAgICAgIGZpbGwuY2xlYXIoKTtcbiAgICAgIGZpbGwuZmlsbFN0eWxlKDB4ZDRhNDRjLCAxKTtcbiAgICAgIGZpbGwuZmlsbFJvdW5kZWRSZWN0KHdpZHRoIC8gMiAtIGJhclcgLyAyICsgNCwgaGVpZ2h0IC8gMiAtIDgsIChiYXJXIC0gOCkgKiB2YWx1ZSwgMTYsIDQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdjb21wbGV0ZScsICgpID0+IHtcbiAgICAgIGxhYmVsLmRlc3Ryb3koKTtcbiAgICAgIGZpbGwuZGVzdHJveSgpO1xuICAgICAgZnJhbWUuZGVzdHJveSgpO1xuICAgICAgYmcuZGVzdHJveSgpO1xuICAgIH0pO1xuXG4gICAgLy8gVmlzdWFsIGFzc2V0c1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3RhdGlvbl9iYWNrZHJvcCcsICdhc3NldHMvYmFja2dyb3VuZHMvc3RhdGlvbl9iYWNrZHJvcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RyYWluX2V4cHJlc3MnLCAnYXNzZXRzL3Nwcml0ZXMvdHJhaW5fZXhwcmVzcy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RyYWluX2NvbW11dGVyJywgJ2Fzc2V0cy9zcHJpdGVzL3RyYWluX2NvbW11dGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGltZWtlZXBlcicsICdhc3NldHMvc3ByaXRlcy90aW1la2VlcGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2xvY2tfYmV6ZWwnLCAnYXNzZXRzL3Nwcml0ZXMvY2xvY2tfYmV6ZWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwb2NrZXRfY2hyb25vbWV0ZXInLCAnYXNzZXRzL3Nwcml0ZXMvcG9ja2V0X2Nocm9ub21ldGVyLnBuZycpO1xuXG4gICAgLy8gQXVkaW8gYXNzZXRzXG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdiZ21fcmFpbHdheScsICdhc3NldHMvYXVkaW8vYmdtX3JhaWx3YXkubXAzJyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfdGljaycsICdhc3NldHMvYXVkaW8vc2Z4X3RpY2sud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfaG91cl9jaGltZScsICdhc3NldHMvYXVkaW8vc2Z4X2hvdXJfY2hpbWUud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfYmVsbCcsICdhc3NldHMvYXVkaW8vc2Z4X2JlbGwud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfd2hpc3RsZScsICdhc3NldHMvYXVkaW8vc2Z4X3doaXN0bGUud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfc3RhbXAnLCAnYXNzZXRzL2F1ZGlvL3NmeF9zdGFtcC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9ydW1ibGUnLCAnYXNzZXRzL2F1ZGlvL3NmeF9ydW1ibGUud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfY2xpY2snLCAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9nYW1lb3ZlcicsICdhc3NldHMvYXVkaW8vc2Z4X2dhbWVvdmVyLndhdicpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBIeWRyYXRlIHNhdmVkIHN0YXRlIHdpdGhvdXQgYmxvY2tpbmcgc3RhcnR1cFxuICAgIHZvaWQgbG9hZFNhdmVEYXRhKCkudGhlbigoc2F2ZSkgPT4ge1xuICAgICAgdGhpcy5yZWdpc3RyeS5zZXQoJ3NhdmVEYXRhJywgc2F2ZSk7XG4gICAgICBzb3VuZE1hbmFnZXIuc2V0TXV0ZWQoc2F2ZS5tdXRlZCwgdGhpcyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJyk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICdjbG9ja3Rvd2VyX3N5bmNocm9uaXplcl9zYXZlX3YxJztcbmNvbnN0IG1lbW9yeVN0b3JlID0gbmV3IE1hcDxzdHJpbmcsIHN0cmluZz4oKTtcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgYmVzdFNjb3JlOiAwLFxuICBiZXN0VHJhaW5zOiAwLFxuICBtdXRlZDogZmFsc2UsXG59O1xuXG5mdW5jdGlvbiBzYWZlUmVhZExvY2FsKGtleTogc3RyaW5nKTogc3RyaW5nIHwgbnVsbCB7XG4gIHRyeSB7XG4gICAgaWYgKHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmIHdpbmRvdy5sb2NhbFN0b3JhZ2UpIHtcbiAgICAgIHJldHVybiB3aW5kb3cubG9jYWxTdG9yYWdlLmdldEl0ZW0oa2V5KTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIFNhbmRib3hlZCBpZnJhbWUgZmFsbGJhY2tcbiAgfVxuICByZXR1cm4gbWVtb3J5U3RvcmUuZ2V0KGtleSkgPz8gbnVsbDtcbn1cblxuZnVuY3Rpb24gc2FmZVdyaXRlTG9jYWwoa2V5OiBzdHJpbmcsIHZhbHVlOiBzdHJpbmcpOiB2b2lkIHtcbiAgbWVtb3J5U3RvcmUuc2V0KGtleSwgdmFsdWUpO1xuICB0cnkge1xuICAgIGlmICh0eXBlb2Ygd2luZG93ICE9PSAndW5kZWZpbmVkJyAmJiB3aW5kb3cubG9jYWxTdG9yYWdlKSB7XG4gICAgICB3aW5kb3cubG9jYWxTdG9yYWdlLnNldEl0ZW0oa2V5LCB2YWx1ZSk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBTYW5kYm94ZWQgaWZyYW1lIGZhbGxiYWNrXG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTYXZlRGF0YSgpOiBQcm9taXNlPFNhdmVEYXRhPiB7XG4gIHRyeSB7XG4gICAgY29uc3QgcGZTdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gICAgbGV0IHJhdzogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gICAgaWYgKHBmU3RvcmFnZT8uZ2V0SXRlbSkge1xuICAgICAgcmF3ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgUHJvbWlzZS5yZXNvbHZlKHBmU3RvcmFnZS5nZXRJdGVtKFNUT1JBR0VfS0VZKSksXG4gICAgICAgIG5ldyBQcm9taXNlPG51bGw+KChyZXNvbHZlKSA9PiBzZXRUaW1lb3V0KCgpID0+IHJlc29sdmUobnVsbCksIDYwMCkpLFxuICAgICAgXSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJhdyA9IHNhZmVSZWFkTG9jYWwoU1RPUkFHRV9LRVkpO1xuICAgIH1cbiAgICBpZiAoIXJhdykgcmV0dXJuIHsgLi4uREVGQVVMVF9TQVZFIH07XG4gICAgY29uc3QgcGFyc2VkID0gSlNPTi5wYXJzZShyYXcpIGFzIFBhcnRpYWw8U2F2ZURhdGE+O1xuICAgIHJldHVybiB7XG4gICAgICBiZXN0U2NvcmU6IHR5cGVvZiBwYXJzZWQuYmVzdFNjb3JlID09PSAnbnVtYmVyJyA/IHBhcnNlZC5iZXN0U2NvcmUgOiAwLFxuICAgICAgYmVzdFRyYWluczogdHlwZW9mIHBhcnNlZC5iZXN0VHJhaW5zID09PSAnbnVtYmVyJyA/IHBhcnNlZC5iZXN0VHJhaW5zIDogMCxcbiAgICAgIG11dGVkOiB0eXBlb2YgcGFyc2VkLm11dGVkID09PSAnYm9vbGVhbicgPyBwYXJzZWQubXV0ZWQgOiBmYWxzZSxcbiAgICB9O1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1NBVkUgfTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcGVyc2lzdFNhdmVEYXRhKGRhdGE6IFNhdmVEYXRhKTogdm9pZCB7XG4gIGNvbnN0IHBheWxvYWQgPSBKU09OLnN0cmluZ2lmeShkYXRhKTtcbiAgdHJ5IHtcbiAgICBjb25zdCBwZlN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgICBpZiAocGZTdG9yYWdlPy5zZXRJdGVtKSB7XG4gICAgICB2b2lkIFByb21pc2UucmVzb2x2ZShwZlN0b3JhZ2Uuc2V0SXRlbShTVE9SQUdFX0tFWSwgcGF5bG9hZCkpLmNhdGNoKCgpID0+IHt9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIEZhbGxiYWNrIGJlbG93XG4gIH1cbiAgc2FmZVdyaXRlTG9jYWwoU1RPUkFHRV9LRVksIHBheWxvYWQpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNDb2Fyc2VQb2ludGVyKCk6IGJvb2xlYW4ge1xuICB0cnkge1xuICAgIHJldHVybiB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXMgPz8gZmFsc2U7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBmYWxzZTtcbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcHVsc2VIYXB0aWMobXMgPSAxMik6IHZvaWQge1xuICB0cnkge1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4obXMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgdW5zdXBwb3J0ZWQgcGxhdGZvcm1zXG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmNsYXNzIFNvdW5kTWFuYWdlciB7XG4gIHByaXZhdGUgbXV0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ206IFBoYXNlci5Tb3VuZC5CYXNlU291bmQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RUaWNrQXQgPSAwO1xuXG4gIHB1YmxpYyBzZXRNdXRlZChtdXRlZDogYm9vbGVhbiwgc2NlbmU/OiBQaGFzZXIuU2NlbmUpOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZWQ7XG4gICAgaWYgKHNjZW5lPy5zb3VuZCkge1xuICAgICAgc2NlbmUuc291bmQubXV0ZSA9IG11dGVkO1xuICAgIH1cbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIGlmIChtdXRlZCkge1xuICAgICAgICBpZiAodGhpcy5iZ20uaXNQbGF5aW5nKSB0aGlzLmJnbS5wYXVzZSgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnVubG9ja2VkKSB7XG4gICAgICAgIGlmICh0aGlzLmJnbS5pc1BhdXNlZCkgdGhpcy5iZ20ucmVzdW1lKCk7XG4gICAgICAgIGVsc2UgaWYgKCF0aGlzLmJnbS5pc1BsYXlpbmcpIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKHNjZW5lPzogUGhhc2VyLlNjZW5lKTogYm9vbGVhbiB7XG4gICAgdGhpcy5zZXRNdXRlZCghdGhpcy5tdXRlZCwgc2NlbmUpO1xuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKHNjZW5lOiBQaGFzZXIuU2NlbmUpOiB2b2lkIHtcbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICBpZiAoIXNjZW5lPy5zb3VuZCkgcmV0dXJuO1xuICAgIHNjZW5lLnNvdW5kLm11dGUgPSB0aGlzLm11dGVkO1xuXG4gICAgaWYgKHNjZW5lLnNvdW5kLmxvY2tlZCkge1xuICAgICAgc2NlbmUuc291bmQub25jZSgndW5sb2NrZWQnLCAoKSA9PiB7XG4gICAgICAgIHRoaXMuc3RhcnRCZ21JbnRlcm5hbChzY2VuZSk7XG4gICAgICB9KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5zdGFydEJnbUludGVybmFsKHNjZW5lKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRCZ21JbnRlcm5hbChzY2VuZTogUGhhc2VyLlNjZW5lKTogdm9pZCB7XG4gICAgaWYgKCFzY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoJ2JnbV9yYWlsd2F5JykpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuYmdtIHx8ICF0aGlzLmJnbS5tYW5hZ2VyKSB7XG4gICAgICBjb25zdCBleGlzdGluZyA9IHNjZW5lLnNvdW5kLmdldCgnYmdtX3JhaWx3YXknKTtcbiAgICAgIHRoaXMuYmdtID1cbiAgICAgICAgZXhpc3RpbmcgPz9cbiAgICAgICAgc2NlbmUuc291bmQuYWRkKCdiZ21fcmFpbHdheScsIHtcbiAgICAgICAgICBsb29wOiB0cnVlLFxuICAgICAgICAgIHZvbHVtZTogMC4yOCxcbiAgICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5tdXRlZCkge1xuICAgICAgaWYgKHRoaXMuYmdtLmlzUGF1c2VkKSB7XG4gICAgICAgIHRoaXMuYmdtLnJlc3VtZSgpO1xuICAgICAgfSBlbHNlIGlmICghdGhpcy5iZ20uaXNQbGF5aW5nKSB7XG4gICAgICAgIHRoaXMuYmdtLnBsYXkoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVRpY2soc2NlbmU6IFBoYXNlci5TY2VuZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLm11dGVkIHx8ICF0aGlzLnVubG9ja2VkKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gcGVyZm9ybWFuY2Uubm93KCk7XG4gICAgaWYgKG5vdyAtIHRoaXMubGFzdFRpY2tBdCA8IDM4KSByZXR1cm47XG4gICAgdGhpcy5sYXN0VGlja0F0ID0gbm93O1xuICAgIGlmIChzY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoJ3NmeF90aWNrJykpIHtcbiAgICAgIHNjZW5lLnNvdW5kLnBsYXkoJ3NmeF90aWNrJywge1xuICAgICAgICB2b2x1bWU6IDAuMzUsXG4gICAgICAgIGRldHVuZTogUGhhc2VyLk1hdGguQmV0d2VlbigtNDAsIDQwKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5SG91ckNoaW1lKHNjZW5lOiBQaGFzZXIuU2NlbmUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5tdXRlZCB8fCAhdGhpcy51bmxvY2tlZCkgcmV0dXJuO1xuICAgIGlmIChzY2VuZS5jYWNoZS5hdWRpby5leGlzdHMoJ3NmeF9ob3VyX2NoaW1lJykpIHtcbiAgICAgIHNjZW5lLnNvdW5kLnBsYXkoJ3NmeF9ob3VyX2NoaW1lJywgeyB2b2x1bWU6IDAuMjggfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTZngoXG4gICAgc2NlbmU6IFBoYXNlci5TY2VuZSxcbiAgICBrZXk6ICdzZnhfYmVsbCcgfCAnc2Z4X3doaXN0bGUnIHwgJ3NmeF9zdGFtcCcgfCAnc2Z4X3J1bWJsZScgfCAnc2Z4X2NsaWNrJyB8ICdzZnhfZ2FtZW92ZXInLFxuICAgIHZvbHVtZSA9IDAuNTVcbiAgKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQgfHwgIXRoaXMudW5sb2NrZWQpIHJldHVybjtcbiAgICBpZiAoc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKGtleSkpIHtcbiAgICAgIHNjZW5lLnNvdW5kLnBsYXkoa2V5LCB7IHZvbHVtZSB9KTtcbiAgICB9XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IHNvdW5kTWFuYWdlciA9IG5ldyBTb3VuZE1hbmFnZXIoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IHNvdW5kTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvL1NvdW5kTWFuYWdlcic7XG5pbXBvcnQgeyBpc0NvYXJzZVBvaW50ZXIsIHB1bHNlSGFwdGljIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuXG5leHBvcnQgY2xhc3MgVGl0bGVTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdmlnbmV0dGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdHJhY2tMaW5lITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGV4cHJlc3NUcmFpbiE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjb21tdXRlclRyYWluITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHRpbWVrZWVwZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2hyb25vbWV0ZXJJY29uITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIHByaXZhdGUgY3Jlc3RHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3VidGl0bGVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZGVzY1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBiZXN0U2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBzdGFydEJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN0YXJ0QnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0YXJ0QnRuWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIHN0YXJ0QnRuUmVjdCA9IHsgeDogMCwgeTogMCwgdzogMjIwLCBoOiA1NiB9O1xuXG4gIHByaXZhdGUgbXV0ZUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG11dGVCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUJ0blpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcblxuICBwcml2YXRlIHN0ZWFtVGltZXIgPSAwO1xuICBwcml2YXRlIGJvYlRpbWVyID0gMDtcbiAgcHJpdmF0ZSBfc3RhcnRpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnVGl0bGVTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLl9zdGFydGluZyA9IGZhbHNlO1xuICAgIHRoaXMuc3RlYW1UaW1lciA9IDA7XG4gICAgdGhpcy5ib2JUaW1lciA9IDA7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuX3N0YXJ0aW5nID0gZmFsc2U7XG5cbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3N0YXRpb25fYmFja2Ryb3AnKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnZpZ25ldHRlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnRyYWNrTGluZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLmV4cHJlc3NUcmFpbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd0cmFpbl9leHByZXNzJykuc2V0T3JpZ2luKDAuNSwgMC44NSk7XG4gICAgdGhpcy5jb21tdXRlclRyYWluID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3RyYWluX2NvbW11dGVyJykuc2V0T3JpZ2luKDAuNSwgMC44NSk7XG4gICAgdGhpcy50aW1la2VlcGVyID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3RpbWVrZWVwZXInKS5zZXRPcmlnaW4oMC41LCAxKTtcblxuICAgIHRoaXMuY3Jlc3RHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuY2hyb25vbWV0ZXJJY29uID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3BvY2tldF9jaHJvbm9tZXRlcicpLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy50aXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0NMT0NLVE9XRVJcXG5TWU5DSFJPTklaRVInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzQ0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmNGRhJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICBsaW5lU3BhY2luZzogLTQsXG4gICAgICAgIHN0cm9rZTogJyMyNDE0MGUnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5zdWJ0aXRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0VVUk9QRUFOIFJBSUxXQVkgVElNRUtFRVBFUicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2YyYzY2ZCcsXG4gICAgICAgIGxldHRlclNwYWNpbmc6IDIsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgaGludFZlcmIgPSBpc0NvYXJzZVBvaW50ZXIoKSA/ICdEcmFnIHRoZSBicmFzcyBoYW5kcycgOiAnU3BpbiB0aGUgYnJhc3MgY2xvY2sgaGFuZHMnO1xuICAgIHRoaXMuZGVzY1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDAsXG4gICAgICAgIDAsXG4gICAgICAgIGAke2hpbnRWZXJifSB0byBtYXRjaCBzY2hlZHVsZXNcXG5hbmQgZWxhcHNlZCB0cmF2ZWwgdGltZXMgc28gdHJhaW5zIGRlcGFydCBzYWZlbHkhYCxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICAgICAgY29sb3I6ICcjZjVlNmNjJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDMsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHNhdmUgPSB0aGlzLnJlZ2lzdHJ5LmdldCgnc2F2ZURhdGEnKSBhcyBTYXZlRGF0YSB8IHVuZGVmaW5lZDtcbiAgICBjb25zdCBiZXN0TGFiZWwgPVxuICAgICAgc2F2ZSAmJiBzYXZlLmJlc3RTY29yZSA+IDBcbiAgICAgICAgPyBgQkVTVCBTSElGVDogJHtzYXZlLmJlc3RTY29yZX0gUFRTICgke3NhdmUuYmVzdFRyYWluc30gVFJBSU5TKWBcbiAgICAgICAgOiAnR1JBREUgMiAmIDMgVEVMTElORyBUSU1FIFBVWlpMRSc7XG4gICAgdGhpcy5iZXN0U2NvcmVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGJlc3RMYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZDliNTc4JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBPcm5hdGUgU3RhcnQgU2hpZnQgYnV0dG9uXG4gICAgdGhpcy5zdGFydEJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnN0YXJ0QnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU1RBUlQgU0hJRlQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMjUxNDBjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5zdGFydEJ0blpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIDIyMCwgNTYpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIHRoaXMuc3RhcnRCdG5ab25lLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHRoaXMuZHJhd1N0YXJ0QnV0dG9uKHRydWUpKTtcbiAgICB0aGlzLnN0YXJ0QnRuWm9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IHRoaXMuZHJhd1N0YXJ0QnV0dG9uKGZhbHNlKSk7XG4gICAgdGhpcy5zdGFydEJ0blpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5iZWdpblNoaWZ0KCkpO1xuXG4gICAgLy8gTXV0ZSB0b2dnbGUgYnV0dG9uIGluIHRvcC1yaWdodFxuICAgIHRoaXMubXV0ZUJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm11dGVCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIHNvdW5kTWFuYWdlci5pc011dGVkKCkgPyAnU09VTkQ6IE9GRicgOiAnU09VTkQ6IE9OJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjdlNmM0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5tdXRlQnRuWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMTA4LCAzOCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMubXV0ZUJ0blpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgc291bmRNYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgICAgY29uc3QgbXV0ZWQgPSBzb3VuZE1hbmFnZXIudG9nZ2xlTXV0ZSh0aGlzKTtcbiAgICAgIHRoaXMubXV0ZUJ0blRleHQuc2V0VGV4dChtdXRlZCA/ICdTT1VORDogT0ZGJyA6ICdTT1VORDogT04nKTtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfY2xpY2snLCAwLjQpO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXQgdG8gc3RhcnRcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHRoaXMuYmVnaW5TaGlmdCgpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHRoaXMuYmVnaW5TaGlmdCgpKTtcblxuICAgIC8vIFJlZ2lzdGVyIGdsb2JhbCBzdGF0ZSBoYW5kbGUgZm9yIHRpdGxlXG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcblxuICAgIHRoaXMucmVsYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuZXhwcmVzc1RyYWluLnggPSAtMTIwO1xuICAgIHRoaXMuY29tbXV0ZXJUcmFpbi54ID0gdGhpcy5zY2FsZS53aWR0aCArIDE2MDtcblxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5yZWxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYmVnaW5TaGlmdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5fc3RhcnRpbmcpIHJldHVybjtcbiAgICB0aGlzLl9zdGFydGluZyA9IHRydWU7XG4gICAgc291bmRNYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuICAgIHNvdW5kTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfYmVsbCcsIDAuNSk7XG4gICAgcHVsc2VIYXB0aWMoMTUpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1BsYXlTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIG92ZXJyaWRlIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSwgNTApIC8gMTAwMDtcbiAgICB0aGlzLmJvYlRpbWVyICs9IGR0O1xuICAgIHRoaXMuc3RlYW1UaW1lciArPSBkdDtcblxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIHRoaXMuZXhwcmVzc1RyYWluLnggKz0gNzQgKiBkdDtcbiAgICBpZiAodGhpcy5leHByZXNzVHJhaW4ueCA+IHcgKyAyNjApIHtcbiAgICAgIHRoaXMuZXhwcmVzc1RyYWluLnggPSAtMjYwO1xuICAgIH1cblxuICAgIHRoaXMuY29tbXV0ZXJUcmFpbi54IC09IDU4ICogZHQ7XG4gICAgaWYgKHRoaXMuY29tbXV0ZXJUcmFpbi54IDwgLTI2MCkge1xuICAgICAgdGhpcy5jb21tdXRlclRyYWluLnggPSB3ICsgMjYwO1xuICAgIH1cblxuICAgIC8vIEdlbnRsZSBpZGxlIG1vdGlvbiBmb3IgdGltZWtlZXBlclxuICAgIHRoaXMudGltZWtlZXBlci5zZXRSb3RhdGlvbihNYXRoLnNpbih0aGlzLmJvYlRpbWVyICogMS42KSAqIDAuMDE1KTtcblxuICAgIGlmICh0aGlzLnN0ZWFtVGltZXIgPj0gMC40Mikge1xuICAgICAgdGhpcy5zdGVhbVRpbWVyID0gMDtcbiAgICAgIHRoaXMuc3Bhd25TdGVhbVB1ZmYodGhpcy5leHByZXNzVHJhaW4ueCArIHRoaXMuZXhwcmVzc1RyYWluLmRpc3BsYXlXaWR0aCAqIDAuMzEsIHRoaXMuZXhwcmVzc1RyYWluLnkgLSB0aGlzLmV4cHJlc3NUcmFpbi5kaXNwbGF5SGVpZ2h0ICogMC43Mik7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blN0ZWFtUHVmZih4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHB1ZmYgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgUGhhc2VyLk1hdGguQmV0d2Vlbig2LCAxMSksIDB4ZmZmOGViLCAwLjU1KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogcHVmZixcbiAgICAgIHg6IHggLSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDIyLCA0NiksXG4gICAgICB5OiB5IC0gUGhhc2VyLk1hdGguQmV0d2VlbigyOCwgNTIpLFxuICAgICAgc2NhbGU6IDIuMSxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDk1MCxcbiAgICAgIGVhc2U6ICdTaW5lLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gcHVmZi5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaXNQb3J0cmFpdCA9IGggPiB3O1xuICAgIGNvbnN0IGlzQ29tcGFjdCA9IHcgPCA2NDAgfHwgaCA8IDQ1MDtcblxuICAgIC8vIENvdmVyLXNjYWxlIGJhY2tkcm9wXG4gICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShzY2FsZSk7XG5cbiAgICAvLyBXYXJtIGF0bW9zcGhlcmljIHZpZ25ldHRlXG4gICAgdGhpcy52aWduZXR0ZS5jbGVhcigpO1xuICAgIHRoaXMudmlnbmV0dGUuZmlsbFN0eWxlKDB4MTYwZTBhLCAwLjQ0KTtcbiAgICB0aGlzLnZpZ25ldHRlLmZpbGxSZWN0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gU3VidGxlIHJhaWx3YXkgdHJhY2sgYmFuZCBpbiBsb3dlciB0aGlyZFxuICAgIGNvbnN0IHRyYWNrWSA9IGlzUG9ydHJhaXQgPyBoICogMC44NiA6IGggKiAwLjg0O1xuICAgIHRoaXMudHJhY2tMaW5lLmNsZWFyKCk7XG4gICAgdGhpcy50cmFja0xpbmUuZmlsbFN0eWxlKDB4MjgxYzE2LCAwLjgpO1xuICAgIHRoaXMudHJhY2tMaW5lLmZpbGxSZWN0KDAsIHRyYWNrWSAtIDYsIHcsIDE0KTtcbiAgICB0aGlzLnRyYWNrTGluZS5saW5lU3R5bGUoMiwgMHhjOTljNGUsIDAuNzUpO1xuICAgIHRoaXMudHJhY2tMaW5lLmxpbmVCZXR3ZWVuKDAsIHRyYWNrWSAtIDQsIHcsIHRyYWNrWSAtIDQpO1xuICAgIHRoaXMudHJhY2tMaW5lLmxpbmVCZXR3ZWVuKDAsIHRyYWNrWSArIDQsIHcsIHRyYWNrWSArIDQpO1xuXG4gICAgY29uc3QgdHJhaW5TY2FsZSA9IE1hdGgubWluKDAuNjIsIE1hdGgubWF4KDAuMzIsIHcgLyAxOTUwKSk7XG4gICAgdGhpcy5leHByZXNzVHJhaW4uc2V0U2NhbGUodHJhaW5TY2FsZSkuc2V0WSh0cmFja1kgKyA0KTtcbiAgICB0aGlzLmNvbW11dGVyVHJhaW4uc2V0U2NhbGUodHJhaW5TY2FsZSAqIDAuODYpLnNldFkodHJhY2tZIC0gMTIpO1xuXG4gICAgLy8gVGltZWtlZXBlciBjaGFyYWN0ZXIgb24gcmlnaHQgaW4gbGFuZHNjYXBlLCBvciB0dWNrZWQgbG93ZXItcmlnaHQgaW4gcG9ydHJhaXRcbiAgICBjb25zdCB0a1NjYWxlID0gaXNQb3J0cmFpdFxuICAgICAgPyBNYXRoLm1pbigwLjQ2LCAoaCAqIDAuMjUpIC8gNTEyKVxuICAgICAgOiBNYXRoLm1pbigwLjc2LCAoaCAqIDAuNTYpIC8gNTEyKTtcbiAgICB0aGlzLnRpbWVrZWVwZXJcbiAgICAgIC5zZXRTY2FsZSh0a1NjYWxlKVxuICAgICAgLnNldFBvc2l0aW9uKGlzUG9ydHJhaXQgPyB3ICogMC44NCA6IHcgKiAwLjgyLCB0cmFja1kgKyA2KVxuICAgICAgLnNldFZpc2libGUodyA+PSA0NjAgfHwgaXNQb3J0cmFpdCk7XG5cbiAgICAvLyBDZW50ZXJwaWVjZSBvcm5hdGUgY3Jlc3QgY2FyZFxuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4oaXNQb3J0cmFpdCA/IHcgLSAzMiA6IDUyMCwgdyAtIDMyKTtcbiAgICBjb25zdCBjYXJkSCA9IGlzQ29tcGFjdCA/IE1hdGgubWluKGggKiAwLjg0LCAzMjYpIDogTWF0aC5taW4oaCAqIDAuNjgsIDM4MCk7XG4gICAgY29uc3QgY2FyZFggPSBpc1BvcnRyYWl0IHx8IHcgPCA3NjAgPyB3IC8gMiA6IHcgKiAwLjQyO1xuICAgIGNvbnN0IGNhcmRZID0gaXNDb21wYWN0ID8gaCAqIDAuNDkgOiBoICogMC40NTtcblxuICAgIHRoaXMuY3Jlc3RHZnguY2xlYXIoKTtcbiAgICB0aGlzLmNyZXN0R2Z4LmZpbGxTdHlsZSgweDI0MTcxMywgMC45MCk7XG4gICAgdGhpcy5jcmVzdEdmeC5maWxsUm91bmRlZFJlY3QoY2FyZFggLSBjYXJkVyAvIDIsIGNhcmRZIC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE2KTtcbiAgICB0aGlzLmNyZXN0R2Z4LmxpbmVTdHlsZSgzLCAweGQ0YTQ0YywgMC45OCk7XG4gICAgdGhpcy5jcmVzdEdmeC5zdHJva2VSb3VuZGVkUmVjdChjYXJkWCAtIGNhcmRXIC8gMiwgY2FyZFkgLSBjYXJkSCAvIDIsIGNhcmRXLCBjYXJkSCwgMTYpO1xuICAgIHRoaXMuY3Jlc3RHZngubGluZVN0eWxlKDEuNSwgMHg4YjJlMmUsIDAuODUpO1xuICAgIHRoaXMuY3Jlc3RHZnguc3Ryb2tlUm91bmRlZFJlY3QoY2FyZFggLSBjYXJkVyAvIDIgKyA3LCBjYXJkWSAtIGNhcmRIIC8gMiArIDcsIGNhcmRXIC0gMTQsIGNhcmRIIC0gMTQsIDEyKTtcblxuICAgIC8vIFBvY2tldCBjaHJvbm9tZXRlciBlbWJsZW0gYXQgdG9wIG9mIGNyZXN0XG4gICAgY29uc3QgaWNvblNjYWxlID0gaXNDb21wYWN0ID8gMC4xOCA6IDAuMjc7XG4gICAgdGhpcy5jaHJvbm9tZXRlckljb24uc2V0U2NhbGUoaWNvblNjYWxlKS5zZXRQb3NpdGlvbihjYXJkWCwgY2FyZFkgLSBjYXJkSCAvIDIgKyAoaXNDb21wYWN0ID8gMzAgOiA0NCkpO1xuXG4gICAgdGhpcy50aXRsZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAyNiA6IDQwKVxuICAgICAgLnNldFBvc2l0aW9uKGNhcmRYLCBjYXJkWSAtIGNhcmRIICogKGlzQ29tcGFjdCA/IDAuMTggOiAwLjE0KSk7XG5cbiAgICB0aGlzLnN1YnRpdGxlVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGlzQ29tcGFjdCA/IDEwIDogMTIpXG4gICAgICAuc2V0UG9zaXRpb24oY2FyZFgsIGNhcmRZICsgY2FyZEggKiAoaXNDb21wYWN0ID8gMC4wMSA6IDAuMDYpKTtcblxuICAgIHRoaXMuZGVzY1RleHRcbiAgICAgIC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAxMiA6IDE2KVxuICAgICAgLnNldFdvcmRXcmFwV2lkdGgoY2FyZFcgLSA0NClcbiAgICAgIC5zZXRQb3NpdGlvbihjYXJkWCwgY2FyZFkgKyBjYXJkSCAqIChpc0NvbXBhY3QgPyAwLjEzIDogMC4xOSkpO1xuXG4gICAgLy8gU3RhcnQgYnV0dG9uXG4gICAgY29uc3QgYnRuVyA9IGlzQ29tcGFjdCA/IDE5NiA6IDIzMDtcbiAgICBjb25zdCBidG5IID0gaXNDb21wYWN0ID8gNDQgOiA1NDtcbiAgICBjb25zdCBidG5ZID0gY2FyZFkgKyBjYXJkSCAqIChpc0NvbXBhY3QgPyAwLjMxIDogMC4zMyk7XG4gICAgdGhpcy5zdGFydEJ0blJlY3QgPSB7IHg6IGNhcmRYLCB5OiBidG5ZLCB3OiBidG5XLCBoOiBidG5IIH07XG4gICAgdGhpcy5zdGFydEJ0blRleHQuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gMTggOiAyMykuc2V0UG9zaXRpb24oY2FyZFgsIGJ0blkpO1xuICAgIHRoaXMuc3RhcnRCdG5ab25lLnNldFBvc2l0aW9uKGNhcmRYLCBidG5ZKS5zZXRTaXplKGJ0blcsIGJ0bkgpO1xuICAgIHRoaXMuZHJhd1N0YXJ0QnV0dG9uKGZhbHNlKTtcblxuICAgIC8vIFB1c2ggYmVzdFNjb3JlVGV4dCBuaWNlbHkgYmVsb3cgYnV0dG9uXG4gICAgdGhpcy5iZXN0U2NvcmVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gMTAgOiAxMilcbiAgICAgIC5zZXRQb3NpdGlvbihjYXJkWCwgYnRuWSArIGJ0bkggLyAyICsgKGlzQ29tcGFjdCA/IDE0IDogMTYpKTtcblxuICAgIC8vIE11dGUgYnV0dG9uIHRvcC1yaWdodCB3aXRoIHNhZmUgbWFyZ2luXG4gICAgY29uc3QgbXggPSB3IC0gNzA7XG4gICAgY29uc3QgbXkgPSAzMjtcbiAgICB0aGlzLm11dGVCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmZpbGxTdHlsZSgweDI4MWMxNywgMC45KTtcbiAgICB0aGlzLm11dGVCdG5CZy5maWxsUm91bmRlZFJlY3QobXggLSA1NCwgbXkgLSAxOCwgMTA4LCAzNiwgOCk7XG4gICAgdGhpcy5tdXRlQnRuQmcubGluZVN0eWxlKDEuOCwgMHhkNGE0NGMsIDAuOSk7XG4gICAgdGhpcy5tdXRlQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QobXggLSA1NCwgbXkgLSAxOCwgMTA4LCAzNiwgOCk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRQb3NpdGlvbihteCwgbXkpO1xuICAgIHRoaXMubXV0ZUJ0blpvbmUuc2V0UG9zaXRpb24obXgsIG15KS5zZXRTaXplKDEwOCwgMzYpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhcnRCdXR0b24oaG92ZXI6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCB7IHgsIHksIHcsIGggfSA9IHRoaXMuc3RhcnRCdG5SZWN0O1xuICAgIHRoaXMuc3RhcnRCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMuc3RhcnRCdG5CZy5maWxsU3R5bGUoaG92ZXIgPyAweGY2Y2Y3NCA6IDB4ZGZhOTRjLCAxKTtcbiAgICB0aGlzLnN0YXJ0QnRuQmcuZmlsbFJvdW5kZWRSZWN0KHggLSB3IC8gMiwgeSAtIGggLyAyLCB3LCBoLCAxMCk7XG4gICAgdGhpcy5zdGFydEJ0bkJnLmxpbmVTdHlsZSgyLjUsIDB4ZmZmMWM5LCAwLjk1KTtcbiAgICB0aGlzLnN0YXJ0QnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QoeCAtIHcgLyAyLCB5IC0gaCAvIDIsIHcsIGgsIDEwKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1dpbmRvd1N0YXRlKCk6IHZvaWQge1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgc3RhdGU6IHtcbiAgICAgICAgc2NyZWVuOiAndGl0bGUnLFxuICAgICAgICBzY29yZTogMCxcbiAgICAgICAgbGl2ZXM6IDUsXG4gICAgICAgIHBhdGllbmNlOiA1LFxuICAgICAgICBtYXhQYXRpZW5jZTogNSxcbiAgICAgICAgdGltZVJlbWFpbmluZzogMTIwLFxuICAgICAgICB0cmFpbkluZGV4OiAwLFxuICAgICAgICB0b3RhbFRyYWluczogMTAsXG4gICAgICAgIHN0cmVhazogMCxcbiAgICAgICAgcGVla0VuYWJsZWQ6IGZhbHNlLFxuICAgICAgICBjbG9ja1RpbWVzOiBbXSxcbiAgICAgICAgdGFyZ2V0VGltZXM6IFtdLFxuICAgICAgICBwbGF5ZXI6IHsgeDogMCwgeTogMCwgcmFuazogJ0FwcHJlbnRpY2UgV2luZC1VcCcgfSxcbiAgICAgIH0sXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICB0aGlzLnVwZGF0ZSgwLCAxNi42NjY3KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB0aGlzLnNjZW5lLnBhdXNlKCksXG4gICAgICByZXN1bWU6ICgpID0+IHRoaXMuc2NlbmUucmVzdW1lKCksXG4gICAgICBzdGFydEdhbWU6ICgpID0+IHRoaXMuYmVnaW5TaGlmdCgpLFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBHYW1lU2NyZWVuLCBTYXZlRGF0YSwgVHJhaW5DaGFsbGVuZ2UgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQge1xuICBidWlsZEhpbnRNZXNzYWdlLFxuICBjb21wdXRlVGltZWtlZXBlclJhbmssXG4gIGdlbmVyYXRlQ2hhbGxlbmdlLFxuICBzaWduZWREaWFsRGlmZixcbn0gZnJvbSAnLi4vZ2FtZS9zY2hlZHVsZXMnO1xuaW1wb3J0IHsgQW5hbG9nQ2xvY2sgfSBmcm9tICcuLi9nYW1lL0FuYWxvZ0Nsb2NrJztcbmltcG9ydCB7IHNvdW5kTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvL1NvdW5kTWFuYWdlcic7XG5pbXBvcnQgeyBwZXJzaXN0U2F2ZURhdGEsIHB1bHNlSGFwdGljIH0gZnJvbSAnLi4vcGxhdGZvcm0nO1xuXG5jb25zdCBTSElGVF9HT0FMX1RSQUlOUyA9IDEwO1xuY29uc3QgTUFYX1BBVElFTkNFID0gNTtcbmNvbnN0IFNUQVJUX1RJTUVfU0VDT05EUyA9IDEyMDtcbmNvbnN0IEJPTlVTX1NFQ09ORFNfT05fU1lOQyA9IDE1O1xuY29uc3QgTUFYX1RJTUVfU0VDT05EUyA9IDE1MDtcblxuZXhwb3J0IGNsYXNzIFBsYXlTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW5TdGF0ZTogR2FtZVNjcmVlbiA9ICdwbGF5aW5nJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgcGF0aWVuY2UgPSBNQVhfUEFUSUVOQ0U7XG4gIHByaXZhdGUgdGltZVJlbWFpbmluZyA9IFNUQVJUX1RJTUVfU0VDT05EUztcbiAgcHJpdmF0ZSB0cmFpbk51bWJlciA9IDE7XG4gIHByaXZhdGUgdHJhaW5zQ29tcGxldGVkID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGF0dGVtcHRzT25DdXJyZW50ID0gMDtcbiAgcHJpdmF0ZSBwZWVrRW5hYmxlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVzZWRQZWVrVGhpc1RyYWluID0gZmFsc2U7XG4gIHByaXZhdGUgZW5kbGVzc01vZGUgPSBmYWxzZTtcbiAgcHJpdmF0ZSByZXNvbHZpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjdXJyZW50Q2hhbGxlbmdlITogVHJhaW5DaGFsbGVuZ2U7XG5cbiAgLy8gQmFja2Ryb3AgJiBUcmFpbiBCYXlcbiAgcHJpdmF0ZSBiZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBkZWNrT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0cmFja0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzaWduYWxHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2lnbmFsU3RhdGU6ICdhbWJlcicgfCAnZ3JlZW4nIHwgJ3JlZCcgPSAnYW1iZXInO1xuICBwcml2YXRlIGV4cHJlc3NUcmFpbiE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBjb21tdXRlclRyYWluITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHN0ZWFtVGltZXIgPSAwO1xuXG4gIC8vIFRvcCBIVURcbiAgcHJpdmF0ZSBodWRCYXJHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdHJhaW5Qcm9ncmVzc1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aW1lclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwYXRpZW5jZUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcGF0aWVuY2VHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBwZWVrQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGVla0J0bkljb24hOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGVla0J0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwZWVrQnRuWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuXG4gIHByaXZhdGUgbXV0ZUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG11dGVCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUJ0blpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcblxuICAvLyBNYXN0ZXIgVGltZXRhYmxlIEJvYXJkXG4gIHByaXZhdGUgYm9hcmRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYmFkZ2VHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYmFkZ2VUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdHJhaW5OYW1lVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJvdXRlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGhlYWRsaW5lVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN1YmxpbmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaGludEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhpbnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gSW5zcGVjdG9yIFN0YW1wIChcIk9OIFRJTUUhXCIpXG4gIHByaXZhdGUgc3RhbXBDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHN0YW1wR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN0YW1wVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIERpc3BhdGNoIExldmVyIC8gQnV0dG9uXG4gIHByaXZhdGUgZGlzcGF0Y2hCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkaXNwYXRjaFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBkaXNwYXRjaFpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgcHJpdmF0ZSBkaXNwYXRjaFJlY3QgPSB7IHg6IDAsIHk6IDAsIHc6IDI2MCwgaDogNTQgfTtcblxuICAvLyBJbnRlcmFjdGl2ZSBDbG9ja3NcbiAgcHJpdmF0ZSBjbG9ja3M6IEFuYWxvZ0Nsb2NrW10gPSBbXTtcblxuICAvLyBFbmQtb2Ytc2hpZnQgb3ZlcmxheVxuICBwcml2YXRlIG1vZGFsQ29udGFpbmVyPzogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBDYWNoZWQgbGF5b3V0IHJlZ2lvbnNcbiAgcHJpdmF0ZSB0cmFja1kgPSAxNDA7XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1BsYXlTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlblN0YXRlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMucGF0aWVuY2UgPSBNQVhfUEFUSUVOQ0U7XG4gICAgdGhpcy50aW1lUmVtYWluaW5nID0gU1RBUlRfVElNRV9TRUNPTkRTO1xuICAgIHRoaXMudHJhaW5OdW1iZXIgPSAxO1xuICAgIHRoaXMudHJhaW5zQ29tcGxldGVkID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5hdHRlbXB0c09uQ3VycmVudCA9IDA7XG4gICAgdGhpcy5wZWVrRW5hYmxlZCA9IGZhbHNlO1xuICAgIHRoaXMudXNlZFBlZWtUaGlzVHJhaW4gPSBmYWxzZTtcbiAgICB0aGlzLmVuZGxlc3NNb2RlID0gZmFsc2U7XG4gICAgdGhpcy5yZXNvbHZpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnNpZ25hbFN0YXRlID0gJ2FtYmVyJztcbiAgICB0aGlzLnN0ZWFtVGltZXIgPSAwO1xuICAgIHRoaXMuY2xvY2tzID0gW107XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lciA9IHVuZGVmaW5lZDtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgc291bmRNYW5hZ2VyLnVubG9ja0FuZFN0YXJ0QmdtKHRoaXMpO1xuXG4gICAgLy8gMS4gU3RhdGlvbiBiYWNrZHJvcCAmIHN1YnRsZSBkYXJrIGNvbnNvbGUgZGVja1xuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc3RhdGlvbl9iYWNrZHJvcCcpLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZGVja092ZXJsYXkgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudHJhY2tHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuc2lnbmFsR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIC8vIDIuIFRyYWlucyBpbiB0aGUgdXBwZXIgc3RhdGlvbiBiYXlcbiAgICB0aGlzLmV4cHJlc3NUcmFpbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd0cmFpbl9leHByZXNzJykuc2V0T3JpZ2luKDAuNSwgMC44NSk7XG4gICAgdGhpcy5jb21tdXRlclRyYWluID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3RyYWluX2NvbW11dGVyJykuc2V0T3JpZ2luKDAuNSwgMC44NSk7XG5cbiAgICAvLyAzLiBUb3AgSFVEIGJhclxuICAgIHRoaXMuaHVkQmFyR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnRyYWluUHJvZ3Jlc3NUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdUUkFJTiAxLzEwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjdlNmM0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLnNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0NPUkUgMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDk3ZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy50aW1lclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzAyOjAwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZmNGRhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnBhdGllbmNlTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1BBVElFTkNFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZTVjODllJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5wYXRpZW5jZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAvLyBDaHJvbm9tZXRlciBQZWVrIHRvZ2dsZSBidXR0b25cbiAgICB0aGlzLnBlZWtCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5wZWVrQnRuSWNvbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwb2NrZXRfY2hyb25vbWV0ZXInKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnBlZWtCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdQRUVLJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjdlNmM0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5wZWVrQnRuWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgOTIsIDM2KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5wZWVrQnRuWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5TdGF0ZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgICB0aGlzLnBlZWtFbmFibGVkID0gIXRoaXMucGVla0VuYWJsZWQ7XG4gICAgICBpZiAodGhpcy5wZWVrRW5hYmxlZCkgdGhpcy51c2VkUGVla1RoaXNUcmFpbiA9IHRydWU7XG4gICAgICBmb3IgKGNvbnN0IGNsayBvZiB0aGlzLmNsb2Nrcykge1xuICAgICAgICBjbGsuc2V0UGVla0VuYWJsZWQodGhpcy5wZWVrRW5hYmxlZCk7XG4gICAgICB9XG4gICAgICBzb3VuZE1hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2NsaWNrJywgMC40NSk7XG4gICAgICB0aGlzLmRyYXdIdWRDb250cm9scyh0aGlzLnNjYWxlLndpZHRoKTtcbiAgICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gICAgfSk7XG5cbiAgICAvLyBNdXRlIGJ1dHRvblxuICAgIHRoaXMubXV0ZUJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLm11dGVCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIHNvdW5kTWFuYWdlci5pc011dGVkKCkgPyAnTVVURScgOiAnU0ZYJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjdlNmM0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5tdXRlQnRuWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgNjIsIDM2KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5tdXRlQnRuWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG4gICAgICBjb25zdCBtdXRlZCA9IHNvdW5kTWFuYWdlci50b2dnbGVNdXRlKHRoaXMpO1xuICAgICAgdGhpcy5tdXRlQnRuVGV4dC5zZXRUZXh0KG11dGVkID8gJ01VVEUnIDogJ1NGWCcpO1xuICAgICAgc291bmRNYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9jbGljaycsIDAuNCk7XG4gICAgICBjb25zdCBzYXZlID0gKHRoaXMucmVnaXN0cnkuZ2V0KCdzYXZlRGF0YScpIGFzIFNhdmVEYXRhIHwgdW5kZWZpbmVkKSA/PyB7XG4gICAgICAgIGJlc3RTY29yZTogMCxcbiAgICAgICAgYmVzdFRyYWluczogMCxcbiAgICAgICAgbXV0ZWQ6IGZhbHNlLFxuICAgICAgfTtcbiAgICAgIHNhdmUubXV0ZWQgPSBtdXRlZDtcbiAgICAgIHRoaXMucmVnaXN0cnkuc2V0KCdzYXZlRGF0YScsIHNhdmUpO1xuICAgICAgcGVyc2lzdFNhdmVEYXRhKHNhdmUpO1xuICAgIH0pO1xuXG4gICAgLy8gNC4gTWFzdGVyIFRpbWV0YWJsZSBCb2FyZFxuICAgIHRoaXMuYm9hcmRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuYmFkZ2VHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuYmFkZ2VUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdNQVRDSCBTQ0hFRFVMRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzI1MTQwYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy50cmFpbk5hbWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdBbHBpbmUgRXhwcmVzcycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmY0ZGEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMucm91dGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdWaWVubmEgLT4gU2FsemJ1cmcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2Q5Yjk4NCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5oZWFkbGluZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0RlcGFydCBhdCAzOjE1Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZkOTdkJyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuc3VibGluZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2YyZTRjYycsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLmhpbnRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5oaW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjRkYScsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyA1LiBEaXNwYXRjaCBUcmFpbiBCdXR0b25cbiAgICB0aGlzLmRpc3BhdGNoQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZGlzcGF0Y2hUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdESVNQQVRDSCBUUkFJTicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmY2ZTAnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmRpc3BhdGNoWm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMjYwLCA1NCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHRoaXMuZGlzcGF0Y2hab25lLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHRoaXMuZHJhd0Rpc3BhdGNoQnV0dG9uKHRydWUpKTtcbiAgICB0aGlzLmRpc3BhdGNoWm9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IHRoaXMuZHJhd0Rpc3BhdGNoQnV0dG9uKGZhbHNlKSk7XG4gICAgdGhpcy5kaXNwYXRjaFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5oYW5kbGVEaXNwYXRjaCgpKTtcblxuICAgIC8vIDYuIEluc3BlY3RvciBTdGFtcCAoaGlkZGVuIHVudGlsIHN5bmMgc3VjY2VzcylcbiAgICB0aGlzLnN0YW1wQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldFZpc2libGUoZmFsc2UpLnNldERlcHRoKDIwKTtcbiAgICB0aGlzLnN0YW1wR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnN0YW1wVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnT04gVElNRSFcXG5BUFBST1ZFRCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxN3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzFmOGE0YycsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5zdGFtcEdmeC5maWxsU3R5bGUoMHhmOGYwZGMsIDAuOTQpO1xuICAgIHRoaXMuc3RhbXBHZnguZmlsbFJvdW5kZWRSZWN0KC03NCwgLTMwLCAxNDgsIDYwLCA4KTtcbiAgICB0aGlzLnN0YW1wR2Z4LmxpbmVTdHlsZSg0LCAweDFmOGE0YywgMSk7XG4gICAgdGhpcy5zdGFtcEdmeC5zdHJva2VSb3VuZGVkUmVjdCgtNzQsIC0zMCwgMTQ4LCA2MCwgOCk7XG4gICAgdGhpcy5zdGFtcEdmeC5saW5lU3R5bGUoMS41LCAweDFmOGE0YywgMC44KTtcbiAgICB0aGlzLnN0YW1wR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC02OCwgLTI0LCAxMzYsIDQ4LCA1KTtcbiAgICB0aGlzLnN0YW1wQ29udGFpbmVyLmFkZChbdGhpcy5zdGFtcEdmeCwgdGhpcy5zdGFtcFRleHRdKS5zZXRSb3RhdGlvbigtMC4xNCk7XG5cbiAgICAvLyBLZXlib2FyZCBkaXNwYXRjaCBzaG9ydGN1dFxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4gdGhpcy5oYW5kbGVEaXNwYXRjaCgpKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHRoaXMuaGFuZGxlRGlzcGF0Y2goKSk7XG5cbiAgICAvLyBMb2FkIGZpcnN0IHRyYWluIGNoYWxsZW5nZVxuICAgIHRoaXMubG9hZFRyYWluQ2hhbGxlbmdlKHRoaXMudHJhaW5OdW1iZXIpO1xuICAgIHRoaXMucmVsYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG5cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMucmVsYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5yZXNpemVIYW5kbGVyID0gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2xvY2tzKSBjLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuY2xvY2tzID0gW107XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgb3ZlcnJpZGUgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhLCA1MCkgLyAxMDAwO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuU3RhdGUgPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5yZXNvbHZpbmcpIHtcbiAgICAgIHRoaXMudGltZVJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHRoaXMudGltZVJlbWFpbmluZyAtIGR0KTtcbiAgICAgIHRoaXMudXBkYXRlVGltZXJEaXNwbGF5KCk7XG4gICAgICBpZiAodGhpcy50aW1lUmVtYWluaW5nIDw9IDApIHtcbiAgICAgICAgdGhpcy5lbmRTaGlmdChmYWxzZSwgJ1NoaWZ0IHRpbWUgcmFuIG91dCEnKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBHZW50bGUgdHJhaW4gc3RlYW0gcHVmZnMgd2hpbGUgd2FpdGluZyBhdCB0aGUgcGxhdGZvcm1cbiAgICB0aGlzLnN0ZWFtVGltZXIgKz0gZHQ7XG4gICAgaWYgKHRoaXMuc3RlYW1UaW1lciA+PSAwLjU1ICYmIHRoaXMuZXhwcmVzc1RyYWluLnZpc2libGUpIHtcbiAgICAgIHRoaXMuc3RlYW1UaW1lciA9IDA7XG4gICAgICBjb25zdCBzeCA9IHRoaXMuZXhwcmVzc1RyYWluLnggKyB0aGlzLmV4cHJlc3NUcmFpbi5kaXNwbGF5V2lkdGggKiAwLjMxO1xuICAgICAgY29uc3Qgc3kgPSB0aGlzLmV4cHJlc3NUcmFpbi55IC0gdGhpcy5leHByZXNzVHJhaW4uZGlzcGxheUhlaWdodCAqIDAuNzI7XG4gICAgICB0aGlzLnNwYXduU3RlYW1QdWZmKHN4LCBzeSwgMHhmZmY4ZWIsIDAuNSk7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jV2luZG93U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZFRyYWluQ2hhbGxlbmdlKG51bTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50Q2hhbGxlbmdlID0gZ2VuZXJhdGVDaGFsbGVuZ2UobnVtKTtcbiAgICB0aGlzLmF0dGVtcHRzT25DdXJyZW50ID0gMDtcbiAgICB0aGlzLnVzZWRQZWVrVGhpc1RyYWluID0gdGhpcy5wZWVrRW5hYmxlZDtcbiAgICB0aGlzLnJlc29sdmluZyA9IGZhbHNlO1xuICAgIHRoaXMuc2lnbmFsU3RhdGUgPSAnYW1iZXInO1xuICAgIHRoaXMuc3RhbXBDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBSZWJ1aWxkIGNsb2NrcyB3aGVuIGNvdW50IGNoYW5nZXMgKDEgdnMgMilcbiAgICBpZiAodGhpcy5jbG9ja3MubGVuZ3RoICE9PSB0aGlzLmN1cnJlbnRDaGFsbGVuZ2UuY2xvY2tzLmxlbmd0aCkge1xuICAgICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY2xvY2tzKSBjLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuY2xvY2tzID0gW107XG4gICAgICBmb3IgKGNvbnN0IHRhc2sgb2YgdGhpcy5jdXJyZW50Q2hhbGxlbmdlLmNsb2Nrcykge1xuICAgICAgICBjb25zdCBjbGsgPSBuZXcgQW5hbG9nQ2xvY2sodGhpcywgMCwgMCwge1xuICAgICAgICAgIHN0YXRpb25OYW1lOiB0YXNrLnN0YXRpb25OYW1lLFxuICAgICAgICAgIHByb21wdExhYmVsOiB0YXNrLnByb21wdExhYmVsLFxuICAgICAgICAgIGluaXRpYWxNaW51dGVzOiB0YXNrLmluaXRpYWxNaW51dGVzLFxuICAgICAgICAgIHBlZWtFbmFibGVkOiB0aGlzLnBlZWtFbmFibGVkLFxuICAgICAgICAgIG9uQ2hhbmdlOiAoKSA9PiB7XG4gICAgICAgICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgICAgIH0sXG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLmFkZC5leGlzdGluZyhjbGspO1xuICAgICAgICB0aGlzLmNsb2Nrcy5wdXNoKGNsayk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY3VycmVudENoYWxsZW5nZS5jbG9ja3MuZm9yRWFjaCgodGFzaywgaWR4KSA9PiB7XG4gICAgICAgIHRoaXMuY2xvY2tzW2lkeF0uc2V0TG9ja2VkKGZhbHNlKTtcbiAgICAgICAgdGhpcy5jbG9ja3NbaWR4XS5zZXRUYXNrTWV0YSh0YXNrLnN0YXRpb25OYW1lLCB0YXNrLnByb21wdExhYmVsLCB0YXNrLmluaXRpYWxNaW51dGVzKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSB0aW1ldGFibGUgY29weVxuICAgIHRoaXMuYmFkZ2VUZXh0LnNldFRleHQodGhpcy5jdXJyZW50Q2hhbGxlbmdlLmJhZGdlVGV4dCk7XG4gICAgdGhpcy50cmFpbk5hbWVUZXh0LnNldFRleHQodGhpcy5jdXJyZW50Q2hhbGxlbmdlLnRyYWluTmFtZSk7XG4gICAgdGhpcy5yb3V0ZVRleHQuc2V0VGV4dCh0aGlzLmN1cnJlbnRDaGFsbGVuZ2Uucm91dGVMYWJlbCk7XG4gICAgdGhpcy5oZWFkbGluZVRleHQuc2V0VGV4dCh0aGlzLmN1cnJlbnRDaGFsbGVuZ2UuaGVhZGxpbmUpO1xuICAgIHRoaXMuc3VibGluZVRleHQuc2V0VGV4dCh0aGlzLmN1cnJlbnRDaGFsbGVuZ2Uuc3VibGluZSk7XG4gICAgdGhpcy5zZXRIaW50QmFubmVyKCcnLCBmYWxzZSk7XG5cbiAgICAvLyBVcGRhdGUgdG9wIEhVRCBwcm9ncmVzc1xuICAgIGNvbnN0IGdvYWxUZXh0ID0gdGhpcy5lbmRsZXNzTW9kZVxuICAgICAgPyBgVFJBSU4gIyR7dGhpcy50cmFpbk51bWJlcn1gXG4gICAgICA6IGBUUkFJTiAke01hdGgubWluKHRoaXMudHJhaW5OdW1iZXIsIFNISUZUX0dPQUxfVFJBSU5TKX0vJHtTSElGVF9HT0FMX1RSQUlOU31gO1xuICAgIHRoaXMudHJhaW5Qcm9ncmVzc1RleHQuc2V0VGV4dChnb2FsVGV4dCk7XG4gICAgdGhpcy5zY29yZVRleHQuc2V0VGV4dChgU0NPUkUgJHt0aGlzLnNjb3JlfWApO1xuXG4gICAgLy8gUm9sbCB0aGUgZXhwcmVzcyB0cmFpbiBnZW50bHkgaW50byB0aGUgcGxhdGZvcm1cbiAgICB0aGlzLnJlbGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCByZXN0WCA9IHcgKiAwLjI1O1xuICAgIHRoaXMuZXhwcmVzc1RyYWluLnNldFBvc2l0aW9uKC0yMDAsIHRoaXMudHJhY2tZICsgNCkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5leHByZXNzVHJhaW4sXG4gICAgICB4OiByZXN0WCxcbiAgICAgIGR1cmF0aW9uOiA2MjAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICAvLyBQb3NpdGlvbiBvbmNvbWluZyBjb21tdXRlciB0cmFpbiBvZmYgdG8gdGhlIHJpZ2h0XG4gICAgdGhpcy5jb21tdXRlclRyYWluLnNldFBvc2l0aW9uKHcgKiAwLjgwLCB0aGlzLnRyYWNrWSAtIDEwKS5zZXRWaXNpYmxlKHRoaXMuY3VycmVudENoYWxsZW5nZS5pc0R1YWwpO1xuICAgIHRoaXMuZHJhd1NpZ25hbFBvc3QoKTtcbiAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGhhbmRsZURpc3BhdGNoKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycgfHwgdGhpcy5yZXNvbHZpbmcpIHJldHVybjtcbiAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcyk7XG5cbiAgICBjb25zdCBhY3R1YWxUaW1lcyA9IHRoaXMuY2xvY2tzLm1hcCgoYykgPT4gYy5nZXRNaW51dGVzKCkpO1xuICAgIGNvbnN0IHRhcmdldFRpbWVzID0gdGhpcy5jdXJyZW50Q2hhbGxlbmdlLmNsb2Nrcy5tYXAoKHQpID0+IHQudGFyZ2V0TWludXRlcyk7XG4gICAgY29uc3Qgc3RhdGlvbk5hbWVzID0gdGhpcy5jdXJyZW50Q2hhbGxlbmdlLmNsb2Nrcy5tYXAoKHQpID0+IHQuc3RhdGlvbk5hbWUpO1xuXG4gICAgY29uc3QgYWxsTWF0Y2ggPSBhY3R1YWxUaW1lcy5ldmVyeSgoYSwgaSkgPT4gc2lnbmVkRGlhbERpZmYoYSwgdGFyZ2V0VGltZXNbaV0pID09PSAwKTtcblxuICAgIGlmIChhbGxNYXRjaCkge1xuICAgICAgdGhpcy5vblN5bmNTdWNjZXNzKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGhpbnQgPSBidWlsZEhpbnRNZXNzYWdlKGFjdHVhbFRpbWVzLCB0YXJnZXRUaW1lcywgc3RhdGlvbk5hbWVzKTtcbiAgICAgIHRoaXMub25TeW5jTWlzdGFrZShhY3R1YWxUaW1lcywgdGFyZ2V0VGltZXMsIGhpbnQpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25TeW5jU3VjY2VzcygpOiB2b2lkIHtcbiAgICB0aGlzLnJlc29sdmluZyA9IHRydWU7XG4gICAgdGhpcy5zaWduYWxTdGF0ZSA9ICdncmVlbic7XG4gICAgdGhpcy5kcmF3U2lnbmFsUG9zdCgpO1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNsb2Nrcykge1xuICAgICAgYy5zZXRMb2NrZWQodHJ1ZSk7XG4gICAgICBjLnNob3dGZWVkYmFja1JpbmcodHJ1ZSk7XG4gICAgfVxuXG4gICAgdGhpcy50cmFpbnNDb21wbGV0ZWQgKz0gMTtcbiAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgIGNvbnN0IGJhc2VQdHMgPSB0aGlzLmN1cnJlbnRDaGFsbGVuZ2UuaXNEdWFsID8gMTgwIDogMTAwO1xuICAgIGNvbnN0IHN0cmVha0JvbnVzID0gTWF0aC5taW4oMTAwLCAodGhpcy5zdHJlYWsgLSAxKSAqIDIwKTtcbiAgICBjb25zdCBmaXJzdFRyeUJvbnVzID0gdGhpcy5hdHRlbXB0c09uQ3VycmVudCA9PT0gMCA/IDMwIDogMDtcbiAgICBjb25zdCBub1BlZWtCb251cyA9ICF0aGlzLnVzZWRQZWVrVGhpc1RyYWluID8gMjUgOiAwO1xuICAgIGNvbnN0IGdhaW5lZCA9IGJhc2VQdHMgKyBzdHJlYWtCb251cyArIGZpcnN0VHJ5Qm9udXMgKyBub1BlZWtCb251cztcbiAgICB0aGlzLnNjb3JlICs9IGdhaW5lZDtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke3RoaXMuc2NvcmV9YCk7XG5cbiAgICAvLyBCb251cyBzZWNvbmRzIHRpY2tlZCBvbnRvIHNoaWZ0IHRpbWVyXG4gICAgdGhpcy50aW1lUmVtYWluaW5nID0gTWF0aC5taW4oTUFYX1RJTUVfU0VDT05EUywgdGhpcy50aW1lUmVtYWluaW5nICsgQk9OVVNfU0VDT05EU19PTl9TWU5DKTtcbiAgICB0aGlzLnVwZGF0ZVRpbWVyRGlzcGxheSgpO1xuXG4gICAgLy8gQXVkaW8gJiBoYXB0aWNzXG4gICAgc291bmRNYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9iZWxsJywgMC42KTtcbiAgICBzb3VuZE1hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X3N0YW1wJywgMC42NSk7XG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDIyMCwgKCkgPT4gc291bmRNYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF93aGlzdGxlJywgMC41NSkpO1xuICAgIHB1bHNlSGFwdGljKDIyKTtcblxuICAgIC8vIEluc3BlY3RvciBzdGFtcCBzbGFtcyBvbnRvIHRpbWV0YWJsZSBib2FyZFxuICAgIHRoaXMuc3RhbXBDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKS5zZXRTY2FsZSgyLjEpLnNldEFscGhhKDApO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLnN0YW1wQ29udGFpbmVyLFxuICAgICAgc2NhbGU6IDEsXG4gICAgICBhbHBoYTogMSxcbiAgICAgIGR1cmF0aW9uOiAyMTAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcblxuICAgIHRoaXMuc2V0SGludEJhbm5lcihgKyR7Z2FpbmVkfSBQVFMgIFx1MjAyMiAgKyR7Qk9OVVNfU0VDT05EU19PTl9TWU5DfXMgU0hJRlQgQk9OVVMhYCwgdHJ1ZSk7XG5cbiAgICAvLyBGbG9hdCArMTVzIG5lYXIgdGltZXJcbiAgICBjb25zdCBib251c0Zsb2F0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHRoaXMudGltZXJUZXh0LnggKyA1NiwgdGhpcy50aW1lclRleHQueSArIDQsIGArJHtCT05VU19TRUNPTkRTX09OX1NZTkN9c2AsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzVjZjA5YScsXG4gICAgICAgIHN0cm9rZTogJyMxNjI4MWMnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBib251c0Zsb2F0LFxuICAgICAgeTogYm9udXNGbG9hdC55IC0gMjYsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA5NTAsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiBib251c0Zsb2F0LmRlc3Ryb3koKSxcbiAgICB9KTtcblxuICAgIC8vIFRyYWluIGRlcGFydHMgc2FmZWx5IGFjcm9zcyB0aGUgdmlhZHVjdCB3aXRoIGdvbGRlbiBzcGFya2xlcyFcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5leHByZXNzVHJhaW4sXG4gICAgICB4OiB3ICsgMjYwLFxuICAgICAgZHVyYXRpb246IDExNTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZUluJyxcbiAgICB9KTtcbiAgICBpZiAodGhpcy5jb21tdXRlclRyYWluLnZpc2libGUpIHtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMuY29tbXV0ZXJUcmFpbixcbiAgICAgICAgeDogLTI2MCxcbiAgICAgICAgZHVyYXRpb246IDExNTAsXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlSW4nLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQ2VsZWJyYXRvcnkgc3BhcmtsZXMgYWxvbmcgdGhlIHBsYXRmb3JtXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxNDsgaSsrKSB7XG4gICAgICBjb25zdCBzcCA9IHRoaXMuYWRkLmNpcmNsZShcbiAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbihNYXRoLnJvdW5kKHcgKiAwLjE1KSwgTWF0aC5yb3VuZCh3ICogMC44NSkpLFxuICAgICAgICB0aGlzLnRyYWNrWSAtIFBoYXNlci5NYXRoLkJldHdlZW4oNiwgMzYpLFxuICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDMsIDYpLFxuICAgICAgICBpICUgMiA9PT0gMCA/IDB4ZmZkOTdkIDogMHg1Y2YwOWEsXG4gICAgICAgIDAuOTVcbiAgICAgICk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzcCxcbiAgICAgICAgeTogc3AueSAtIFBoYXNlci5NYXRoLkJldHdlZW4oMjYsIDYyKSxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiAwLjIsXG4gICAgICAgIGR1cmF0aW9uOiBQaGFzZXIuTWF0aC5CZXR3ZWVuKDYwMCwgMTAwMCksXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHNwLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuc2F2ZUJlc3RJZkhpZ2hlcigpO1xuXG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDEyODAsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlblN0YXRlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIGlmICghdGhpcy5lbmRsZXNzTW9kZSAmJiB0aGlzLnRyYWluc0NvbXBsZXRlZCA+PSBTSElGVF9HT0FMX1RSQUlOUykge1xuICAgICAgICB0aGlzLmVuZFNoaWZ0KHRydWUsICdBbGwgMTAgc2NoZWR1bGVkIHRyYWlucyBkZXBhcnRlZCBzYWZlbHkhJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHRoaXMudHJhaW5OdW1iZXIgKz0gMTtcbiAgICAgIHRoaXMubG9hZFRyYWluQ2hhbGxlbmdlKHRoaXMudHJhaW5OdW1iZXIpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBvblN5bmNNaXN0YWtlKGFjdHVhbFRpbWVzOiBudW1iZXJbXSwgdGFyZ2V0VGltZXM6IG51bWJlcltdLCBoaW50OiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLnJlc29sdmluZyA9IHRydWU7XG4gICAgdGhpcy5hdHRlbXB0c09uQ3VycmVudCArPSAxO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLnBhdGllbmNlID0gTWF0aC5tYXgoMCwgdGhpcy5wYXRpZW5jZSAtIDEpO1xuICAgIHRoaXMuc2lnbmFsU3RhdGUgPSAncmVkJztcbiAgICB0aGlzLmRyYXdTaWduYWxQb3N0KCk7XG4gICAgdGhpcy5kcmF3UGF0aWVuY2VQaXBzKCk7XG5cbiAgICBhY3R1YWxUaW1lcy5mb3JFYWNoKChhLCBpKSA9PiB7XG4gICAgICBjb25zdCBvayA9IHNpZ25lZERpYWxEaWZmKGEsIHRhcmdldFRpbWVzW2ldKSA9PT0gMDtcbiAgICAgIHRoaXMuY2xvY2tzW2ldLnNob3dGZWVkYmFja1Jpbmcob2spO1xuICAgICAgdGhpcy5jbG9ja3NbaV0uc2V0TG9ja2VkKHRydWUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zZXRIaW50QmFubmVyKGhpbnQsIGZhbHNlKTtcbiAgICBzb3VuZE1hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X3J1bWJsZScsIDAuNjUpO1xuICAgIHB1bHNlSGFwdGljKDM1KTtcblxuICAgIC8vIFdoaW1zaWNhbCBuZWFyLW1pc3MgcnVtYmxlIGFuaW1hdGlvbjogYnJpZWYgaG9sZCwgdGhlbiBjb21tdXRlciAmIGV4cHJlc3MgcmF0dGxlIHBhc3QgZWFjaCBvdGhlciFcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBvcmlnRXhwcmVzc1ggPSB0aGlzLmV4cHJlc3NUcmFpbi54O1xuICAgIHRoaXMuY29tbXV0ZXJUcmFpbi5zZXRWaXNpYmxlKHRydWUpLnNldFBvc2l0aW9uKHcgKyAxODAsIHRoaXMudHJhY2tZIC0gMTApO1xuXG4gICAgLy8gU21hbGwgY2FtZXJhIHJ1bWJsZVxuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDQ2MCwgMC4wMDUpO1xuXG4gICAgLy8gRXhwcmVzcyBsdXJjaGVzIGZvcndhcmQgc2xpZ2h0bHkgdGhlbiBoYWx0cyBiYWNrXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuZXhwcmVzc1RyYWluLFxuICAgICAgeDogb3JpZ0V4cHJlc3NYICsgNDQsXG4gICAgICBkdXJhdGlvbjogMjQwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIGVhc2U6ICdTaW5lLmVhc2VJbk91dCcsXG4gICAgfSk7XG5cbiAgICAvLyBDb21tdXRlciB0cmFpbiB6aXBzIGRyYW1hdGljYWxseSBwYXN0IG9uIHRoZSBzaGFyZWQgdHJhY2sgd2l0aCBjb21pYyBzdGVhbSBjbG91ZHMhXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuY29tbXV0ZXJUcmFpbixcbiAgICAgIHg6IC0yMjAsXG4gICAgICBkdXJhdGlvbjogODUwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VJbk91dCcsXG4gICAgICBvblVwZGF0ZTogKCkgPT4ge1xuICAgICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IDAuMjUpIHtcbiAgICAgICAgICB0aGlzLnNwYXduU3RlYW1QdWZmKFxuICAgICAgICAgICAgdGhpcy5jb21tdXRlclRyYWluLnggLSB0aGlzLmNvbW11dGVyVHJhaW4uZGlzcGxheVdpZHRoICogMC4yOCxcbiAgICAgICAgICAgIHRoaXMuY29tbXV0ZXJUcmFpbi55IC0gdGhpcy5jb21tdXRlclRyYWluLmRpc3BsYXlIZWlnaHQgKiAwLjcyLFxuICAgICAgICAgICAgMHhlMGQ2Y2MsXG4gICAgICAgICAgICAwLjY1XG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuY3VycmVudENoYWxsZW5nZS5pc0R1YWwpIHtcbiAgICAgICAgICB0aGlzLmNvbW11dGVyVHJhaW4uc2V0UG9zaXRpb24odyAqIDAuODAsIHRoaXMudHJhY2tZIC0gMTApLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5jb21tdXRlclRyYWluLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgIH0pO1xuXG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDkyMCwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucGF0aWVuY2UgPD0gMCkge1xuICAgICAgICB0aGlzLmVuZFNoaWZ0KGZhbHNlLCAnU3RhdGlvbiBwYXNzZW5nZXJzIHJhbiBvdXQgb2YgcGF0aWVuY2UhJyk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVzb2x2aW5nID0gZmFsc2U7XG4gICAgICB0aGlzLnNpZ25hbFN0YXRlID0gJ2FtYmVyJztcbiAgICAgIHRoaXMuZHJhd1NpZ25hbFBvc3QoKTtcbiAgICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNsb2Nrcykge1xuICAgICAgICBjLnNldExvY2tlZChmYWxzZSk7XG4gICAgICB9XG4gICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBlbmRTaGlmdCh2aWN0b3J5OiBib29sZWFuLCByZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuU3RhdGUgPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMucmVzb2x2aW5nID0gdHJ1ZTtcbiAgICBmb3IgKGNvbnN0IGMgb2YgdGhpcy5jbG9ja3MpIGMuc2V0TG9ja2VkKHRydWUpO1xuXG4gICAgaWYgKHZpY3RvcnkpIHtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfYmVsbCcsIDAuNjUpO1xuICAgIH0gZWxzZSB7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2dhbWVvdmVyJywgMC42KTtcbiAgICB9XG5cbiAgICB0aGlzLnNhdmVCZXN0SWZIaWdoZXIoKTtcbiAgICB0aGlzLnNob3dFbmRNb2RhbCh2aWN0b3J5LCByZWFzb24pO1xuICAgIHRoaXMuc3luY1dpbmRvd1N0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHNhdmVCZXN0SWZIaWdoZXIoKTogdm9pZCB7XG4gICAgY29uc3Qgc2F2ZSA9ICh0aGlzLnJlZ2lzdHJ5LmdldCgnc2F2ZURhdGEnKSBhcyBTYXZlRGF0YSB8IHVuZGVmaW5lZCkgPz8ge1xuICAgICAgYmVzdFNjb3JlOiAwLFxuICAgICAgYmVzdFRyYWluczogMCxcbiAgICAgIG11dGVkOiBzb3VuZE1hbmFnZXIuaXNNdXRlZCgpLFxuICAgIH07XG4gICAgbGV0IGNoYW5nZWQgPSBmYWxzZTtcbiAgICBpZiAodGhpcy5zY29yZSA+IHNhdmUuYmVzdFNjb3JlKSB7XG4gICAgICBzYXZlLmJlc3RTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICBjaGFuZ2VkID0gdHJ1ZTtcbiAgICB9XG4gICAgaWYgKHRoaXMudHJhaW5zQ29tcGxldGVkID4gc2F2ZS5iZXN0VHJhaW5zKSB7XG4gICAgICBzYXZlLmJlc3RUcmFpbnMgPSB0aGlzLnRyYWluc0NvbXBsZXRlZDtcbiAgICAgIGNoYW5nZWQgPSB0cnVlO1xuICAgIH1cbiAgICBpZiAoY2hhbmdlZCkge1xuICAgICAgdGhpcy5yZWdpc3RyeS5zZXQoJ3NhdmVEYXRhJywgc2F2ZSk7XG4gICAgICBwZXJzaXN0U2F2ZURhdGEoc2F2ZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzaG93RW5kTW9kYWwodmljdG9yeTogYm9vbGVhbiwgcmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyPy5kZXN0cm95KCk7XG5cbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg0MCk7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lciA9IGM7XG5cbiAgICBjb25zdCBzY3JpbSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgc2NyaW0uZmlsbFN0eWxlKDB4MTIwYjA4LCAwLjcyKS5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgIGNvbnN0IHBhbmVsVyA9IE1hdGgubWluKDQ0MCwgdyAtIDMyKTtcbiAgICBjb25zdCBwYW5lbEggPSB2aWN0b3J5ID8gMzMwIDogMzAwO1xuICAgIGNvbnN0IHB4ID0gdyAvIDI7XG4gICAgY29uc3QgcHkgPSBoIC8gMjtcblxuICAgIGNvbnN0IHBhbmVsID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwYW5lbC5maWxsU3R5bGUoMHgyNTE4MTQsIDAuOTcpO1xuICAgIHBhbmVsLmZpbGxSb3VuZGVkUmVjdChweCAtIHBhbmVsVyAvIDIsIHB5IC0gcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDE2KTtcbiAgICBwYW5lbC5saW5lU3R5bGUoMywgdmljdG9yeSA/IDB4NWNmMDlhIDogMHhkNGE0NGMsIDEpO1xuICAgIHBhbmVsLnN0cm9rZVJvdW5kZWRSZWN0KHB4IC0gcGFuZWxXIC8gMiwgcHkgLSBwYW5lbEggLyAyLCBwYW5lbFcsIHBhbmVsSCwgMTYpO1xuXG4gICAgY29uc3QgcmFuayA9IGNvbXB1dGVUaW1la2VlcGVyUmFuayh0aGlzLnRyYWluc0NvbXBsZXRlZCwgdGhpcy5zY29yZSk7XG4gICAgY29uc3Qgc2F2ZSA9IHRoaXMucmVnaXN0cnkuZ2V0KCdzYXZlRGF0YScpIGFzIFNhdmVEYXRhIHwgdW5kZWZpbmVkO1xuXG4gICAgY29uc3QgaGVhZGluZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChweCwgcHkgLSBwYW5lbEggLyAyICsgNDIsIHZpY3RvcnkgPyAnU0hJRlQgQ09NUExFVEUhJyA6ICdTSElGVCBFTkRFRCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogdmljdG9yeSA/ICcjN2ZmNWIxJyA6ICcjZmZkOTdkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCByZWFzb25UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHB4LCBweSAtIHBhbmVsSCAvIDIgKyA3OCwgcmVhc29uLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNmMmU0Y2MnLFxuICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogcGFuZWxXIC0gNDAgfSxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHN0YXRzVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgcHgsXG4gICAgICAgIHB5IC0gNCxcbiAgICAgICAgYFJBTks6ICR7cmFua31cXG5UUkFJTlMgU1lOQ0VEOiAke3RoaXMudHJhaW5zQ29tcGxldGVkfVxcblNDT1JFOiAke3RoaXMuc2NvcmV9ICAgKEJFU1Q6ICR7c2F2ZT8uYmVzdFNjb3JlID8/IHRoaXMuc2NvcmV9KWAsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmNGRhJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDgsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGMuYWRkKFtzY3JpbSwgcGFuZWwsIGhlYWRpbmcsIHJlYXNvblRleHQsIHN0YXRzVGV4dF0pO1xuXG4gICAgY29uc3QgbWFrZUJ0biA9IChieDogbnVtYmVyLCBieTogbnVtYmVyLCBidzogbnVtYmVyLCBsYWJlbDogc3RyaW5nLCBwcmltYXJ5OiBib29sZWFuLCBvbkNsaWNrOiAoKSA9PiB2b2lkKSA9PiB7XG4gICAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGcuZmlsbFN0eWxlKHByaW1hcnkgPyAweGRmYTk0YyA6IDB4M2IyYTI0LCAxKTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KGJ4IC0gYncgLyAyLCBieSAtIDIzLCBidywgNDYsIDkpO1xuICAgICAgZy5saW5lU3R5bGUoMiwgcHJpbWFyeSA/IDB4ZmZmMWM5IDogMHhkNGE0NGMsIDEpO1xuICAgICAgZy5zdHJva2VSb3VuZGVkUmVjdChieCAtIGJ3IC8gMiwgYnkgLSAyMywgYncsIDQ2LCA5KTtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChieCwgYnksIGxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxOXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogcHJpbWFyeSA/ICcjMjQxMzBiJyA6ICcjZmZmNGRhJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgY29uc3QgeiA9IHRoaXMuYWRkLnpvbmUoYngsIGJ5LCBidywgNDYpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIHoub24oJ3BvaW50ZXJkb3duJywgb25DbGljayk7XG4gICAgICBjLmFkZChbZywgdCwgel0pO1xuICAgIH07XG5cbiAgICBpZiAodmljdG9yeSkge1xuICAgICAgbWFrZUJ0bihweCAtIDk2LCBweSArIHBhbmVsSCAvIDIgLSA0NiwgMTc0LCAnRU5ETEVTUyBTSElGVCcsIHRydWUsICgpID0+IHtcbiAgICAgICAgc291bmRNYW5hZ2VyLnBsYXlTZngodGhpcywgJ3NmeF9iZWxsJywgMC41KTtcbiAgICAgICAgdGhpcy5tb2RhbENvbnRhaW5lcj8uZGVzdHJveSgpO1xuICAgICAgICB0aGlzLm1vZGFsQ29udGFpbmVyID0gdW5kZWZpbmVkO1xuICAgICAgICB0aGlzLmVuZGxlc3NNb2RlID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zY3JlZW5TdGF0ZSA9ICdwbGF5aW5nJztcbiAgICAgICAgdGhpcy50aW1lUmVtYWluaW5nID0gTWF0aC5taW4oTUFYX1RJTUVfU0VDT05EUywgdGhpcy50aW1lUmVtYWluaW5nICsgNDUpO1xuICAgICAgICB0aGlzLnBhdGllbmNlID0gTWF0aC5taW4oTUFYX1BBVElFTkNFLCB0aGlzLnBhdGllbmNlICsgMik7XG4gICAgICAgIHRoaXMuZHJhd1BhdGllbmNlUGlwcygpO1xuICAgICAgICB0aGlzLnRyYWluTnVtYmVyICs9IDE7XG4gICAgICAgIHRoaXMubG9hZFRyYWluQ2hhbGxlbmdlKHRoaXMudHJhaW5OdW1iZXIpO1xuICAgICAgfSk7XG4gICAgICBtYWtlQnRuKHB4ICsgOTYsIHB5ICsgcGFuZWxIIC8gMiAtIDQ2LCAxNzQsICdORVcgU0hJRlQnLCBmYWxzZSwgKCkgPT4ge1xuICAgICAgICBzb3VuZE1hbmFnZXIucGxheVNmeCh0aGlzLCAnc2Z4X2NsaWNrJywgMC41KTtcbiAgICAgICAgdGhpcy5zY2VuZS5yZXN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgbWFrZUJ0bihweCwgcHkgKyBwYW5lbEggLyAyIC0gNDYsIDIxMCwgJ1BMQVkgQUdBSU4nLCB0cnVlLCAoKSA9PiB7XG4gICAgICAgIHNvdW5kTWFuYWdlci5wbGF5U2Z4KHRoaXMsICdzZnhfY2xpY2snLCAwLjUpO1xuICAgICAgICB0aGlzLnNjZW5lLnJlc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2V0SGludEJhbm5lcihtZXNzYWdlOiBzdHJpbmcsIHBvc2l0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5oaW50VGV4dC5zZXRUZXh0KG1lc3NhZ2UpO1xuICAgIGNvbnN0IGhhc01zZyA9IG1lc3NhZ2UubGVuZ3RoID4gMDtcbiAgICB0aGlzLmhpbnRUZXh0LnNldFZpc2libGUoaGFzTXNnKTtcbiAgICB0aGlzLmhpbnRCZy5zZXRWaXNpYmxlKGhhc01zZyk7XG4gICAgaWYgKCFoYXNNc2cpIHJldHVybjtcblxuICAgIGNvbnN0IGJ4ID0gdGhpcy5oaW50VGV4dC54O1xuICAgIGNvbnN0IGJ5ID0gdGhpcy5oaW50VGV4dC55O1xuICAgIGNvbnN0IGJ3ID0gTWF0aC5tYXgoMjAwLCBNYXRoLm1pbih0aGlzLmRpc3BhdGNoUmVjdC53LCB0aGlzLmhpbnRUZXh0LndpZHRoICsgMjYpKTtcbiAgICBjb25zdCBiaCA9IE1hdGgubWF4KDMwLCB0aGlzLmhpbnRUZXh0LmhlaWdodCArIDEyKTtcbiAgICB0aGlzLmhpbnRCZy5jbGVhcigpO1xuICAgIHRoaXMuaGludEJnLmZpbGxTdHlsZShwb3NpdGl2ZSA/IDB4MWI1ZTM2IDogMHg3ZDIzMjMsIDAuOTQpO1xuICAgIHRoaXMuaGludEJnLmZpbGxSb3VuZGVkUmVjdChieCAtIGJ3IC8gMiwgYnkgLSBiaCAvIDIsIGJ3LCBiaCwgNyk7XG4gICAgdGhpcy5oaW50QmcubGluZVN0eWxlKDEuNSwgcG9zaXRpdmUgPyAweDZlZjBhNCA6IDB4ZmZiMzhhLCAwLjk1KTtcbiAgICB0aGlzLmhpbnRCZy5zdHJva2VSb3VuZGVkUmVjdChieCAtIGJ3IC8gMiwgYnkgLSBiaCAvIDIsIGJ3LCBiaCwgNyk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRpbWVyRGlzcGxheSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWNzID0gTWF0aC5jZWlsKHRoaXMudGltZVJlbWFpbmluZyk7XG4gICAgY29uc3QgbW0gPSBNYXRoLmZsb29yKHNlY3MgLyA2MCk7XG4gICAgY29uc3Qgc3MgPSBzZWNzICUgNjA7XG4gICAgdGhpcy50aW1lclRleHQuc2V0VGV4dChgJHttbS50b1N0cmluZygpLnBhZFN0YXJ0KDIsICcwJyl9OiR7c3MudG9TdHJpbmcoKS5wYWRTdGFydCgyLCAnMCcpfWApO1xuICAgIHRoaXMudGltZXJUZXh0LnNldENvbG9yKHNlY3MgPD0gMjAgPyAnI2ZmN2M3YycgOiAnI2ZmZjRkYScpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UGF0aWVuY2VQaXBzKCk6IHZvaWQge1xuICAgIHRoaXMucGF0aWVuY2VHZnguY2xlYXIoKTtcbiAgICBjb25zdCBjeCA9IHRoaXMucGF0aWVuY2VMYWJlbC54O1xuICAgIGNvbnN0IGN5ID0gdGhpcy5wYXRpZW5jZUxhYmVsLnkgKyAxNjtcbiAgICBjb25zdCBzcGFjaW5nID0gMTY7XG4gICAgY29uc3Qgc3RhcnRYID0gY3ggLSAoKE1BWF9QQVRJRU5DRSAtIDEpICogc3BhY2luZykgLyAyO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBNQVhfUEFUSUVOQ0U7IGkrKykge1xuICAgICAgY29uc3QgZmlsbGVkID0gaSA8IHRoaXMucGF0aWVuY2U7XG4gICAgICBjb25zdCB4ID0gc3RhcnRYICsgaSAqIHNwYWNpbmc7XG4gICAgICB0aGlzLnBhdGllbmNlR2Z4LmZpbGxTdHlsZShmaWxsZWQgPyAweGU4NGM0YyA6IDB4M2IyYTI0LCAxKTtcbiAgICAgIHRoaXMucGF0aWVuY2VHZnguZmlsbENpcmNsZSh4LCBjeSwgNS41KTtcbiAgICAgIHRoaXMucGF0aWVuY2VHZngubGluZVN0eWxlKDEuNSwgZmlsbGVkID8gMHhmZmQyN2QgOiAweDZmNTU0NywgMSk7XG4gICAgICB0aGlzLnBhdGllbmNlR2Z4LnN0cm9rZUNpcmNsZSh4LCBjeSwgNS41KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdTaWduYWxQb3N0KCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IHN4ID0gdyAqIDAuNTA7XG4gICAgY29uc3Qgc3kgPSB0aGlzLnRyYWNrWSAtIDM0O1xuXG4gICAgdGhpcy5zaWduYWxHZnguY2xlYXIoKTtcbiAgICAvLyBCcmFzcyBzaWduYWwgcG9sZVxuICAgIHRoaXMuc2lnbmFsR2Z4LmZpbGxTdHlsZSgweDJhMjAxYywgMSk7XG4gICAgdGhpcy5zaWduYWxHZnguZmlsbFJlY3Qoc3ggLSAzLCBzeSwgNiwgMzYpO1xuICAgIHRoaXMuc2lnbmFsR2Z4LmZpbGxTdHlsZSgweDFmMTcxNCwgMSk7XG4gICAgdGhpcy5zaWduYWxHZnguZmlsbFJvdW5kZWRSZWN0KHN4IC0gMTEsIHN5IC0gMjAsIDIyLCAyNCwgNSk7XG4gICAgdGhpcy5zaWduYWxHZngubGluZVN0eWxlKDEuOCwgMHhkNGE0NGMsIDEpO1xuICAgIHRoaXMuc2lnbmFsR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHN4IC0gMTEsIHN5IC0gMjAsIDIyLCAyNCwgNSk7XG5cbiAgICBjb25zdCBsYW1wQ29sb3IgPVxuICAgICAgdGhpcy5zaWduYWxTdGF0ZSA9PT0gJ2dyZWVuJ1xuICAgICAgICA/IDB4M2JlODdhXG4gICAgICAgIDogdGhpcy5zaWduYWxTdGF0ZSA9PT0gJ3JlZCdcbiAgICAgICAgICA/IDB4ZmY0YzRjXG4gICAgICAgICAgOiAweGZmYzg0NTtcbiAgICB0aGlzLnNpZ25hbEdmeC5maWxsU3R5bGUobGFtcENvbG9yLCAxKTtcbiAgICB0aGlzLnNpZ25hbEdmeC5maWxsQ2lyY2xlKHN4LCBzeSAtIDgsIDYuNSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEaXNwYXRjaEJ1dHRvbihob3ZlcjogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IHsgeCwgeSwgdywgaCB9ID0gdGhpcy5kaXNwYXRjaFJlY3Q7XG4gICAgdGhpcy5kaXNwYXRjaEJnLmNsZWFyKCk7XG4gICAgdGhpcy5kaXNwYXRjaEJnLmZpbGxTdHlsZShob3ZlciA/IDB4YTkzMjMyIDogMHg4NjIzMjMsIDEpO1xuICAgIHRoaXMuZGlzcGF0Y2hCZy5maWxsUm91bmRlZFJlY3QoeCAtIHcgLyAyLCB5IC0gaCAvIDIsIHcsIGgsIDEwKTtcbiAgICB0aGlzLmRpc3BhdGNoQmcubGluZVN0eWxlKDIuOCwgaG92ZXIgPyAweGZmZTQ5YyA6IDB4ZGJhOTRmLCAxKTtcbiAgICB0aGlzLmRpc3BhdGNoQmcuc3Ryb2tlUm91bmRlZFJlY3QoeCAtIHcgLyAyLCB5IC0gaCAvIDIsIHcsIGgsIDEwKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0h1ZENvbnRyb2xzKHc6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGh1ZEggPSA1NDtcbiAgICBjb25zdCBtdXRlWCA9IHcgLSA0MjtcbiAgICBjb25zdCBwZWVrWCA9IHcgLSAxMjY7XG5cbiAgICB0aGlzLnBlZWtCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMucGVla0J0bkJnLmZpbGxTdHlsZSh0aGlzLnBlZWtFbmFibGVkID8gMHgzYjVjM2YgOiAweDJjMjAxYiwgMC45Nik7XG4gICAgdGhpcy5wZWVrQnRuQmcuZmlsbFJvdW5kZWRSZWN0KHBlZWtYIC0gNDYsIGh1ZEggLyAyIC0gMTcsIDkyLCAzNCwgOCk7XG4gICAgdGhpcy5wZWVrQnRuQmcubGluZVN0eWxlKDEuOCwgdGhpcy5wZWVrRW5hYmxlZCA/IDB4NmVmMGE0IDogMHhkNGE0NGMsIDAuOTUpO1xuICAgIHRoaXMucGVla0J0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KHBlZWtYIC0gNDYsIGh1ZEggLyAyIC0gMTcsIDkyLCAzNCwgOCk7XG4gICAgdGhpcy5wZWVrQnRuSWNvbi5zZXRTY2FsZSgwLjExKS5zZXRQb3NpdGlvbihwZWVrWCAtIDI4LCBodWRIIC8gMik7XG4gICAgdGhpcy5wZWVrQnRuVGV4dC5zZXRQb3NpdGlvbihwZWVrWCAtIDEwLCBodWRIIC8gMik7XG4gICAgdGhpcy5wZWVrQnRuWm9uZS5zZXRQb3NpdGlvbihwZWVrWCwgaHVkSCAvIDIpLnNldFNpemUoOTIsIDM0KTtcblxuICAgIHRoaXMubXV0ZUJ0bkJnLmNsZWFyKCk7XG4gICAgdGhpcy5tdXRlQnRuQmcuZmlsbFN0eWxlKDB4MmMyMDFiLCAwLjk2KTtcbiAgICB0aGlzLm11dGVCdG5CZy5maWxsUm91bmRlZFJlY3QobXV0ZVggLSAzMCwgaHVkSCAvIDIgLSAxNywgNjAsIDM0LCA4KTtcbiAgICB0aGlzLm11dGVCdG5CZy5saW5lU3R5bGUoMS44LCAweGQ0YTQ0YywgMC45NSk7XG4gICAgdGhpcy5tdXRlQnRuQmcuc3Ryb2tlUm91bmRlZFJlY3QobXV0ZVggLSAzMCwgaHVkSCAvIDIgLSAxNywgNjAsIDM0LCA4KTtcbiAgICB0aGlzLm11dGVCdG5UZXh0LnNldFBvc2l0aW9uKG11dGVYLCBodWRIIC8gMik7XG4gICAgdGhpcy5tdXRlQnRuWm9uZS5zZXRQb3NpdGlvbihtdXRlWCwgaHVkSCAvIDIpLnNldFNpemUoNjAsIDM0KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TdGVhbVB1ZmYoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGFscGhhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBwdWZmID0gdGhpcy5hZGQuY2lyY2xlKHgsIHksIFBoYXNlci5NYXRoLkJldHdlZW4oNSwgOSksIGNvbG9yLCBhbHBoYSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHB1ZmYsXG4gICAgICB4OiB4IC0gUGhhc2VyLk1hdGguQmV0d2VlbigxNiwgMzYpLFxuICAgICAgeTogeSAtIFBoYXNlci5NYXRoLkJldHdlZW4oMjIsIDQ0KSxcbiAgICAgIHNjYWxlOiAyLjAsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA4MDAsXG4gICAgICBlYXNlOiAnU2luZS5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHB1ZmYuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZWxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGlzUG9ydHJhaXQgPSBoID4gdztcbiAgICBjb25zdCBpc0NvbXBhY3RIID0gaCA8IDQ4MDtcbiAgICBjb25zdCBodWRIID0gNTQ7XG5cbiAgICAvLyAxLiBDb3Zlci1zY2FsZSBiYWNrZHJvcFxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIDIuIFRvcCBIVUQgQmFyICh3aXRoIGxlZnQgc2FmZSBpbnNldCBvbiBwaG9uZS9uYXJyb3cgc2NyZWVucyBmb3IgaG9zdCBQbGF5IG1lbnUpXG4gICAgY29uc3QgbGVmdEluc2V0ID0gdyA8IDkwMCA/IDU0IDogMTg7XG4gICAgdGhpcy5odWRCYXJHZnguY2xlYXIoKTtcbiAgICB0aGlzLmh1ZEJhckdmeC5maWxsU3R5bGUoMHgxZjE1MTEsIDAuOTIpO1xuICAgIHRoaXMuaHVkQmFyR2Z4LmZpbGxSZWN0KDAsIDAsIHcsIGh1ZEgpO1xuICAgIHRoaXMuaHVkQmFyR2Z4LmxpbmVTdHlsZSgyLCAweGM4OTg0NywgMC45KTtcbiAgICB0aGlzLmh1ZEJhckdmeC5saW5lQmV0d2VlbigwLCBodWRILCB3LCBodWRIKTtcblxuICAgIHRoaXMudHJhaW5Qcm9ncmVzc1RleHRcbiAgICAgIC5zZXRGb250U2l6ZSh3IDwgNTQwID8gMTIgOiAxNClcbiAgICAgIC5zZXRQb3NpdGlvbihsZWZ0SW5zZXQsIGh1ZEggLyAyIC0gOSk7XG4gICAgdGhpcy5zY29yZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZSh3IDwgNTQwID8gMTIgOiAxNClcbiAgICAgIC5zZXRQb3NpdGlvbihsZWZ0SW5zZXQsIGh1ZEggLyAyICsgMTApO1xuXG4gICAgY29uc3QgY2VudGVySHVkWCA9IHcgPCA2MjAgPyB3ICogMC40OCA6IHcgKiAwLjQ2O1xuICAgIHRoaXMudGltZXJUZXh0XG4gICAgICAuc2V0Rm9udFNpemUodyA8IDU0MCA/IDE2IDogMTkpXG4gICAgICAuc2V0UG9zaXRpb24oY2VudGVySHVkWCAtICh3IDwgNTQwID8gMzIgOiA1MiksIGh1ZEggLyAyKTtcblxuICAgIHRoaXMucGF0aWVuY2VMYWJlbC5zZXRQb3NpdGlvbihjZW50ZXJIdWRYICsgKHcgPCA1NDAgPyAzOCA6IDY2KSwgaHVkSCAvIDIgLSA4KTtcbiAgICB0aGlzLmRyYXdQYXRpZW5jZVBpcHMoKTtcbiAgICB0aGlzLmRyYXdIdWRDb250cm9scyh3KTtcblxuICAgIC8vIDMuIFVwcGVyIFRyYWluIEJheVxuICAgIGNvbnN0IGJheUggPSBpc0NvbXBhY3RIID8gNzQgOiBpc1BvcnRyYWl0ID8gMTA1IDogTWF0aC5taW4oMTM4LCBoICogMC4yMSk7XG4gICAgdGhpcy50cmFja1kgPSBodWRIICsgYmF5SCAtIDE0O1xuXG4gICAgdGhpcy50cmFja0dmeC5jbGVhcigpO1xuICAgIHRoaXMudHJhY2tHZnguZmlsbFN0eWxlKDB4MjgxYzE2LCAwLjg1KTtcbiAgICB0aGlzLnRyYWNrR2Z4LmZpbGxSZWN0KDAsIHRoaXMudHJhY2tZIC0gNiwgdywgMTQpO1xuICAgIHRoaXMudHJhY2tHZngubGluZVN0eWxlKDIsIDB4Yzk5YzRlLCAwLjgpO1xuICAgIHRoaXMudHJhY2tHZngubGluZUJldHdlZW4oMCwgdGhpcy50cmFja1kgLSA0LCB3LCB0aGlzLnRyYWNrWSAtIDQpO1xuICAgIHRoaXMudHJhY2tHZngubGluZUJldHdlZW4oMCwgdGhpcy50cmFja1kgKyA0LCB3LCB0aGlzLnRyYWNrWSArIDQpO1xuXG4gICAgY29uc3QgdHJhaW5TY2FsZSA9IE1hdGgubWluKDAuNDYsIE1hdGgubWF4KDAuMjQsIGJheUggLyAyNTApKTtcbiAgICB0aGlzLmV4cHJlc3NUcmFpbi5zZXRTY2FsZSh0cmFpblNjYWxlKS5zZXRZKHRoaXMudHJhY2tZICsgNCk7XG4gICAgdGhpcy5jb21tdXRlclRyYWluLnNldFNjYWxlKHRyYWluU2NhbGUgKiAwLjg4KS5zZXRZKHRoaXMudHJhY2tZIC0gMTApO1xuICAgIHRoaXMuZHJhd1NpZ25hbFBvc3QoKTtcblxuICAgIC8vIDQuIExvd2VyIFN5bmNocm9uaXplciBEZWNrIGJhY2tkcm9wIHRpbnQgZm9yIGNyaXNwIHJlYWRhYmlsaXR5XG4gICAgY29uc3QgZGVja1RvcCA9IGh1ZEggKyBiYXlIICsgNDtcbiAgICBjb25zdCBkZWNrSCA9IGggLSBkZWNrVG9wO1xuICAgIHRoaXMuZGVja092ZXJsYXkuY2xlYXIoKTtcbiAgICB0aGlzLmRlY2tPdmVybGF5LmZpbGxTdHlsZSgweDE5MTIwZiwgMC44MCk7XG4gICAgdGhpcy5kZWNrT3ZlcmxheS5maWxsUmVjdCgwLCBkZWNrVG9wLCB3LCBkZWNrSCk7XG4gICAgdGhpcy5kZWNrT3ZlcmxheS5saW5lU3R5bGUoMiwgMHg4ZjZiM2EsIDAuNyk7XG4gICAgdGhpcy5kZWNrT3ZlcmxheS5saW5lQmV0d2VlbigwLCBkZWNrVG9wLCB3LCBkZWNrVG9wKTtcblxuICAgIC8vIDUuIEFycmFuZ2UgVGltZXRhYmxlIEJvYXJkLCBEaXNwYXRjaCBCdXR0b24sIGFuZCBDbG9jayhzKVxuICAgIGlmICghaXNQb3J0cmFpdCkge1xuICAgICAgLy8gTEFORFNDQVBFIExBWU9VVDogTGVmdCA9IFRpbWV0YWJsZSArIERpc3BhdGNoLCBSaWdodCA9IDEgb3IgMiBNYXN0ZXIgQ2xvY2tzXG4gICAgICBjb25zdCBwYWQgPSBpc0NvbXBhY3RIID8gMTIgOiAyMDtcbiAgICAgIGNvbnN0IGxlZnRDb2xXID0gTWF0aC5taW4oMzkwLCBNYXRoLm1heCgyNTUsIHcgKiAwLjM2KSk7XG4gICAgICBjb25zdCBib2FyZFggPSBwYWQgKyBsZWZ0Q29sVyAvIDI7XG4gICAgICBjb25zdCBkaXNwYXRjaEggPSBpc0NvbXBhY3RIID8gNDIgOiA1MjtcbiAgICAgIGNvbnN0IGJvYXJkSCA9IE1hdGgubWF4KDE1MCwgZGVja0ggLSBkaXNwYXRjaEggLSBwYWQgKiAyLjQpO1xuICAgICAgY29uc3QgYm9hcmRZID0gZGVja1RvcCArIHBhZCArIGJvYXJkSCAvIDI7XG5cbiAgICAgIHRoaXMuZHJhd1RpbWV0YWJsZUJvYXJkKGJvYXJkWCwgYm9hcmRZLCBsZWZ0Q29sVywgYm9hcmRILCBpc0NvbXBhY3RIKTtcblxuICAgICAgY29uc3QgZGlzcFkgPSBkZWNrVG9wICsgZGVja0ggLSBwYWQgLSBkaXNwYXRjaEggLyAyO1xuICAgICAgdGhpcy5kaXNwYXRjaFJlY3QgPSB7IHg6IGJvYXJkWCwgeTogZGlzcFksIHc6IGxlZnRDb2xXLCBoOiBkaXNwYXRjaEggfTtcbiAgICAgIHRoaXMuZGlzcGF0Y2hUZXh0LnNldEZvbnRTaXplKGlzQ29tcGFjdEggPyAxNyA6IDIxKS5zZXRQb3NpdGlvbihib2FyZFgsIGRpc3BZKTtcbiAgICAgIHRoaXMuZGlzcGF0Y2hab25lLnNldFBvc2l0aW9uKGJvYXJkWCwgZGlzcFkpLnNldFNpemUobGVmdENvbFcsIGRpc3BhdGNoSCk7XG4gICAgICB0aGlzLmRyYXdEaXNwYXRjaEJ1dHRvbihmYWxzZSk7XG5cbiAgICAgIC8vIFJpZ2h0IHJlZ2lvbiBmb3IgMSBvciAyIEFuYWxvZyBDbG9ja3NcbiAgICAgIGNvbnN0IHJpZ2h0TGVmdCA9IHBhZCArIGxlZnRDb2xXICsgcGFkO1xuICAgICAgY29uc3QgcmlnaHRXID0gdyAtIHJpZ2h0TGVmdCAtIHBhZDtcbiAgICAgIGNvbnN0IGNsb2NrQ2VudGVyWSA9IGRlY2tUb3AgKyBkZWNrSCAqIDAuNTAgKyA0O1xuXG4gICAgICBpZiAodGhpcy5jbG9ja3MubGVuZ3RoID09PSAxKSB7XG4gICAgICAgIGNvbnN0IG1heERpYWwgPSBNYXRoLm1pbihyaWdodFcgKiAwLjcyLCBkZWNrSCAtIDEyMiwgMjkwKTtcbiAgICAgICAgdGhpcy5jbG9ja3NbMF0uc2V0UG9zaXRpb24ocmlnaHRMZWZ0ICsgcmlnaHRXIC8gMiwgY2xvY2tDZW50ZXJZKTtcbiAgICAgICAgdGhpcy5jbG9ja3NbMF0ucmVzaXplRGlhbChtYXhEaWFsKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5jbG9ja3MubGVuZ3RoID09PSAyKSB7XG4gICAgICAgIGNvbnN0IHNsb3RXID0gcmlnaHRXIC8gMjtcbiAgICAgICAgY29uc3QgbWF4RGlhbCA9IE1hdGgubWluKHNsb3RXICogMC44MCwgZGVja0ggLSAxMjIsIDIyOCk7XG4gICAgICAgIHRoaXMuY2xvY2tzWzBdLnNldFBvc2l0aW9uKHJpZ2h0TGVmdCArIHNsb3RXICogMC41LCBjbG9ja0NlbnRlclkpO1xuICAgICAgICB0aGlzLmNsb2Nrc1swXS5yZXNpemVEaWFsKG1heERpYWwpO1xuICAgICAgICB0aGlzLmNsb2Nrc1sxXS5zZXRQb3NpdGlvbihyaWdodExlZnQgKyBzbG90VyAqIDEuNSwgY2xvY2tDZW50ZXJZKTtcbiAgICAgICAgdGhpcy5jbG9ja3NbMV0ucmVzaXplRGlhbChtYXhEaWFsKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gUE9SVFJBSVQgTEFZT1VUOiBUb3AgPSBUaW1ldGFibGUsIE1pZGRsZSA9IENsb2NrKHMpLCBCb3R0b20gPSBEaXNwYXRjaFxuICAgICAgY29uc3QgcGFkID0gMTI7XG4gICAgICBjb25zdCBib2FyZFcgPSB3IC0gcGFkICogMjtcbiAgICAgIGNvbnN0IGJvYXJkSCA9IE1hdGgubWluKDE0OCwgZGVja0ggKiAwLjI4KTtcbiAgICAgIGNvbnN0IGJvYXJkWSA9IGRlY2tUb3AgKyBwYWQgKyBib2FyZEggLyAyO1xuXG4gICAgICB0aGlzLmRyYXdUaW1ldGFibGVCb2FyZCh3IC8gMiwgYm9hcmRZLCBib2FyZFcsIGJvYXJkSCwgdHJ1ZSk7XG5cbiAgICAgIGNvbnN0IGRpc3BhdGNoSCA9IDUwO1xuICAgICAgY29uc3QgZGlzcFkgPSBoIC0gcGFkIC0gZGlzcGF0Y2hIIC8gMjtcbiAgICAgIHRoaXMuZGlzcGF0Y2hSZWN0ID0geyB4OiB3IC8gMiwgeTogZGlzcFksIHc6IE1hdGgubWluKDMyMCwgYm9hcmRXKSwgaDogZGlzcGF0Y2hIIH07XG4gICAgICB0aGlzLmRpc3BhdGNoVGV4dC5zZXRGb250U2l6ZSgyMCkuc2V0UG9zaXRpb24odyAvIDIsIGRpc3BZKTtcbiAgICAgIHRoaXMuZGlzcGF0Y2hab25lLnNldFBvc2l0aW9uKHcgLyAyLCBkaXNwWSkuc2V0U2l6ZSh0aGlzLmRpc3BhdGNoUmVjdC53LCBkaXNwYXRjaEgpO1xuICAgICAgdGhpcy5kcmF3RGlzcGF0Y2hCdXR0b24oZmFsc2UpO1xuXG4gICAgICBjb25zdCBjbG9ja3NUb3AgPSBib2FyZFkgKyBib2FyZEggLyAyICsgMTI7XG4gICAgICBjb25zdCBjbG9ja3NCb3R0b20gPSBkaXNwWSAtIGRpc3BhdGNoSCAvIDIgLSAxMDtcbiAgICAgIGNvbnN0IGNsb2Nrc0ggPSBNYXRoLm1heCgxODAsIGNsb2Nrc0JvdHRvbSAtIGNsb2Nrc1RvcCk7XG4gICAgICBjb25zdCBjbG9ja0NlbnRlclkgPSBjbG9ja3NUb3AgKyBjbG9ja3NIICogMC41MDtcblxuICAgICAgaWYgKHRoaXMuY2xvY2tzLmxlbmd0aCA9PT0gMSkge1xuICAgICAgICBjb25zdCBtYXhEaWFsID0gTWF0aC5taW4odyAqIDAuNjIsIGNsb2Nrc0ggLSAxMTAsIDIzNSk7XG4gICAgICAgIHRoaXMuY2xvY2tzWzBdLnNldFBvc2l0aW9uKHcgLyAyLCBjbG9ja0NlbnRlclkpO1xuICAgICAgICB0aGlzLmNsb2Nrc1swXS5yZXNpemVEaWFsKG1heERpYWwpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmNsb2Nrcy5sZW5ndGggPT09IDIpIHtcbiAgICAgICAgY29uc3QgbWF4RGlhbCA9IE1hdGgubWluKHcgKiAwLjQyLCBjbG9ja3NIIC0gMTEwLCAxNzUpO1xuICAgICAgICB0aGlzLmNsb2Nrc1swXS5zZXRQb3NpdGlvbih3ICogMC4yNywgY2xvY2tDZW50ZXJZKTtcbiAgICAgICAgdGhpcy5jbG9ja3NbMF0ucmVzaXplRGlhbChtYXhEaWFsKTtcbiAgICAgICAgdGhpcy5jbG9ja3NbMV0uc2V0UG9zaXRpb24odyAqIDAuNzMsIGNsb2NrQ2VudGVyWSk7XG4gICAgICAgIHRoaXMuY2xvY2tzWzFdLnJlc2l6ZURpYWwobWF4RGlhbCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3VGltZXRhYmxlQm9hcmQoY3g6IG51bWJlciwgY3k6IG51bWJlciwgYnc6IG51bWJlciwgYmg6IG51bWJlciwgY29tcGFjdDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYm9hcmRHZnguY2xlYXIoKTtcbiAgICB0aGlzLmJvYXJkR2Z4LmZpbGxTdHlsZSgweDIzMTkxNSwgMC45NSk7XG4gICAgdGhpcy5ib2FyZEdmeC5maWxsUm91bmRlZFJlY3QoY3ggLSBidyAvIDIsIGN5IC0gYmggLyAyLCBidywgYmgsIDEyKTtcbiAgICB0aGlzLmJvYXJkR2Z4LmxpbmVTdHlsZSgyLjUsIDB4Yzg5ODQ3LCAwLjk1KTtcbiAgICB0aGlzLmJvYXJkR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gYncgLyAyLCBjeSAtIGJoIC8gMiwgYncsIGJoLCAxMik7XG5cbiAgICAvLyBEZWNvcmF0aXZlIGJyYXNzIGNvcm5lciByaXZldHNcbiAgICBjb25zdCByeCA9IGJ3IC8gMiAtIDEwO1xuICAgIGNvbnN0IHJ5ID0gYmggLyAyIC0gMTA7XG4gICAgdGhpcy5ib2FyZEdmeC5maWxsU3R5bGUoMHhkOWE4NGUsIDAuOSk7XG4gICAgZm9yIChjb25zdCBbZHgsIGR5XSBvZiBbWy1yeCwgLXJ5XSwgW3J4LCAtcnldLCBbLXJ4LCByeV0sIFtyeCwgcnldXSkge1xuICAgICAgdGhpcy5ib2FyZEdmeC5maWxsQ2lyY2xlKGN4ICsgZHgsIGN5ICsgZHksIDMpO1xuICAgIH1cblxuICAgIC8vIERlY29yYXRpdmUgYnJhc3MgaG9yaXpvbnRhbCBkaXZpZGVyIGxpbmVzXG4gICAgY29uc3QgZGl2VG9wWSA9IGN5IC0gYmggLyAyICsgKGNvbXBhY3QgPyA3MCA6IDEwNCk7XG4gICAgY29uc3QgZGl2Qm90WSA9IGN5ICsgYmggLyAyIC0gKGNvbXBhY3QgPyA0MiA6IDYwKTtcbiAgICB0aGlzLmJvYXJkR2Z4LmxpbmVTdHlsZSgxLjIsIDB4Yzg5ODQ3LCAwLjQ1KTtcbiAgICB0aGlzLmJvYXJkR2Z4LmxpbmVCZXR3ZWVuKGN4IC0gYncgLyAyICsgMTgsIGRpdlRvcFksIGN4ICsgYncgLyAyIC0gMTgsIGRpdlRvcFkpO1xuICAgIHRoaXMuYm9hcmRHZngubGluZUJldHdlZW4oY3ggLSBidyAvIDIgKyAxOCwgZGl2Qm90WSwgY3ggKyBidyAvIDIgLSAxOCwgZGl2Qm90WSk7XG5cbiAgICAvLyBNb2RlIGJhZGdlIHBpbGxcbiAgICBjb25zdCBiYWRnZVkgPSBjeSAtIGJoIC8gMiArIChjb21wYWN0ID8gMjAgOiAyOCk7XG4gICAgY29uc3QgYmFkZ2VXID0gTWF0aC5taW4oYncgLSAzNiwgMTg0KTtcbiAgICB0aGlzLmJhZGdlR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5iYWRnZUdmeC5maWxsU3R5bGUoMHhlNWIyNTQsIDEpO1xuICAgIHRoaXMuYmFkZ2VHZnguZmlsbFJvdW5kZWRSZWN0KGN4IC0gYmFkZ2VXIC8gMiwgYmFkZ2VZIC0gMTEsIGJhZGdlVywgMjIsIDYpO1xuICAgIHRoaXMuYmFkZ2VUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMCA6IDEyKS5zZXRQb3NpdGlvbihjeCwgYmFkZ2VZKTtcblxuICAgIHRoaXMudHJhaW5OYW1lVGV4dFxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxOCA6IDI1KVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBiYWRnZVkgKyAoY29tcGFjdCA/IDIyIDogMzQpKTtcblxuICAgIHRoaXMucm91dGVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/IDExIDogMTMpXG4gICAgICAuc2V0UG9zaXRpb24oY3gsIGJhZGdlWSArIChjb21wYWN0ID8gNDAgOiA1OCkpO1xuXG4gICAgY29uc3QgbWlkWSA9IChkaXZUb3BZICsgZGl2Qm90WSkgLyAyO1xuICAgIHRoaXMuaGVhZGxpbmVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/IDE4IDogMjcpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChidyAtIDI2KVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBtaWRZIC0gKGNvbXBhY3QgPyAxNCA6IDI0KSk7XG5cbiAgICB0aGlzLnN1YmxpbmVUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/IDEyIDogMTYpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChidyAtIDMyKVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBtaWRZICsgKGNvbXBhY3QgPyAxNCA6IDI0KSk7XG5cbiAgICB0aGlzLmhpbnRUZXh0XG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/IDEyIDogMTQpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChidyAtIDM0KVxuICAgICAgLnNldFBvc2l0aW9uKGN4LCBjeSArIGJoIC8gMiAtIChjb21wYWN0ID8gMjEgOiAzMCkpO1xuXG4gICAgaWYgKHRoaXMuaGludFRleHQudGV4dC5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLnNldEhpbnRCYW5uZXIodGhpcy5oaW50VGV4dC50ZXh0LCB0aGlzLnNpZ25hbFN0YXRlID09PSAnZ3JlZW4nKTtcbiAgICB9XG5cbiAgICB0aGlzLnN0YW1wQ29udGFpbmVyLnNldFBvc2l0aW9uKGN4ICsgYncgKiAwLjE4LCBtaWRZICsgKGNvbXBhY3QgPyAxNCA6IDQ2KSk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNXaW5kb3dTdGF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCByYW5rID0gY29tcHV0ZVRpbWVrZWVwZXJSYW5rKHRoaXMudHJhaW5zQ29tcGxldGVkLCB0aGlzLnNjb3JlKTtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW5TdGF0ZSxcbiAgICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICAgIGxpdmVzOiB0aGlzLnBhdGllbmNlLFxuICAgICAgICBwYXRpZW5jZTogdGhpcy5wYXRpZW5jZSxcbiAgICAgICAgbWF4UGF0aWVuY2U6IE1BWF9QQVRJRU5DRSxcbiAgICAgICAgdGltZVJlbWFpbmluZzogTWF0aC5yb3VuZCh0aGlzLnRpbWVSZW1haW5pbmcgKiAxMCkgLyAxMCxcbiAgICAgICAgdHJhaW5JbmRleDogdGhpcy50cmFpbk51bWJlcixcbiAgICAgICAgdG90YWxUcmFpbnM6IFNISUZUX0dPQUxfVFJBSU5TLFxuICAgICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgICBwZWVrRW5hYmxlZDogdGhpcy5wZWVrRW5hYmxlZCxcbiAgICAgICAgY2xvY2tUaW1lczogdGhpcy5jbG9ja3MubWFwKChjKSA9PiBjLmdldE1pbnV0ZXMoKSksXG4gICAgICAgIHRhcmdldFRpbWVzOiB0aGlzLmN1cnJlbnRDaGFsbGVuZ2U/LmNsb2Nrcy5tYXAoKHQpID0+IHQudGFyZ2V0TWludXRlcykgPz8gW10sXG4gICAgICAgIHBsYXllcjoge1xuICAgICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5leHByZXNzVHJhaW4/LnggPz8gMCksXG4gICAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmV4cHJlc3NUcmFpbj8ueSA/PyAwKSxcbiAgICAgICAgICByYW5rLFxuICAgICAgICB9LFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMudXBkYXRlKDAsIDE2LjY2NjcpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHRoaXMuc2NlbmUucGF1c2UoKSxcbiAgICAgIHJlc3VtZTogKCkgPT4gdGhpcy5zY2VuZS5yZXN1bWUoKSxcbiAgICAgIHNldENsb2NrVGltZTogKGlkeDogbnVtYmVyLCB0b3RhbE1pbnV0ZXM6IG51bWJlcikgPT4ge1xuICAgICAgICBpZiAodGhpcy5jbG9ja3NbaWR4XSkge1xuICAgICAgICAgIHRoaXMuY2xvY2tzW2lkeF0uc2V0VGltZSh0b3RhbE1pbnV0ZXMsIGZhbHNlKTtcbiAgICAgICAgICB0aGlzLnN5bmNXaW5kb3dTdGF0ZSgpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgZGlzcGF0Y2g6ICgpID0+IHRoaXMuaGFuZGxlRGlzcGF0Y2goKSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHsgVHJhaW5DaGFsbGVuZ2UgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBmdW5jdGlvbiB3cmFwTWludXRlcyhtOiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gKChNYXRoLnJvdW5kKG0pICUgNzIwKSArIDcyMCkgJSA3MjA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRUaW1lKHRvdGFsTWludXRlczogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3QgbSA9IHdyYXBNaW51dGVzKHRvdGFsTWludXRlcyk7XG4gIGNvbnN0IGhvdXIyNCA9IE1hdGguZmxvb3IobSAvIDYwKTtcbiAgY29uc3QgaG91cjEyID0gaG91cjI0ID09PSAwID8gMTIgOiBob3VyMjQ7XG4gIGNvbnN0IG1pbnMgPSBtICUgNjA7XG4gIHJldHVybiBgJHtob3VyMTJ9OiR7bWlucy50b1N0cmluZygpLnBhZFN0YXJ0KDIsICcwJyl9YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdER1cmF0aW9uKGRlbHRhTWludXRlczogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3QgYWJzID0gTWF0aC5hYnMoTWF0aC5yb3VuZChkZWx0YU1pbnV0ZXMpKTtcbiAgY29uc3QgaHJzID0gTWF0aC5mbG9vcihhYnMgLyA2MCk7XG4gIGNvbnN0IG1pbnMgPSBhYnMgJSA2MDtcbiAgY29uc3Qgc2lnbiA9IGRlbHRhTWludXRlcyA+PSAwID8gJysnIDogJy0nO1xuICBpZiAoaHJzID4gMCAmJiBtaW5zID4gMCkgcmV0dXJuIGAke3NpZ259JHtocnN9IGhyICR7bWluc30gbWluYDtcbiAgaWYgKGhycyA+IDApIHJldHVybiBgJHtzaWdufSR7aHJzfSBocmA7XG4gIHJldHVybiBgJHtzaWdufSR7bWluc30gbWluYDtcbn1cblxuLyoqXG4gKiBTaWduZWQgc2hvcnRlc3QgZGlzdGFuY2Ugb24gYSAxMi1ob3VyIGRpYWwgaW4gWy0zNjAsICszNjBdLlxuICogUG9zaXRpdmUgbWVhbnMgYWN0dWFsIGlzIExBVEVSIHRoYW4gdGFyZ2V0OyBuZWdhdGl2ZSBtZWFucyBhY3R1YWwgaXMgRUFSTElFUiB0aGFuIHRhcmdldC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNpZ25lZERpYWxEaWZmKGFjdHVhbDogbnVtYmVyLCB0YXJnZXQ6IG51bWJlcik6IG51bWJlciB7XG4gIGxldCBkaWZmID0gd3JhcE1pbnV0ZXMoYWN0dWFsKSAtIHdyYXBNaW51dGVzKHRhcmdldCk7XG4gIGlmIChkaWZmID4gMzYwKSBkaWZmIC09IDcyMDtcbiAgaWYgKGRpZmYgPCAtMzYwKSBkaWZmICs9IDcyMDtcbiAgcmV0dXJuIGRpZmY7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBidWlsZEhpbnRNZXNzYWdlKFxuICBhY3R1YWxUaW1lczogbnVtYmVyW10sXG4gIHRhcmdldFRpbWVzOiBudW1iZXJbXSxcbiAgc3RhdGlvbk5hbWVzOiBzdHJpbmdbXVxuKTogc3RyaW5nIHtcbiAgY29uc3QgZGlmZnMgPSBhY3R1YWxUaW1lcy5tYXAoKGEsIGkpID0+IHNpZ25lZERpYWxEaWZmKGEsIHRhcmdldFRpbWVzW2ldKSk7XG4gIGNvbnN0IHdyb25nSW5kaWNlcyA9IGRpZmZzXG4gICAgLm1hcCgoZCwgaSkgPT4gKHsgZCwgaSB9KSlcbiAgICAuZmlsdGVyKCh4KSA9PiB4LmQgIT09IDApO1xuXG4gIGlmICh3cm9uZ0luZGljZXMubGVuZ3RoID09PSAwKSByZXR1cm4gJ0FsbCBjbG9ja3Mgc3luY2hyb25pemVkISc7XG5cbiAgY29uc3QgZm9ybWF0U2luZ2xlRGlmZiA9IChkaWZmOiBudW1iZXIpOiBzdHJpbmcgPT4ge1xuICAgIGNvbnN0IGFicyA9IE1hdGguYWJzKGRpZmYpO1xuICAgIGNvbnN0IGhycyA9IE1hdGguZmxvb3IoYWJzIC8gNjApO1xuICAgIGNvbnN0IG1pbnMgPSBhYnMgJSA2MDtcbiAgICBjb25zdCBkaXIgPSBkaWZmIDwgMCA/ICdlYXJseScgOiAnbGF0ZSc7XG4gICAgY29uc3QgYWN0aW9uID0gZGlmZiA8IDAgPyAnV2luZCBmb3J3YXJkJyA6ICdXaW5kIGJhY2snO1xuICAgIGlmIChocnMgPiAwICYmIG1pbnMgPT09IDApIHtcbiAgICAgIHJldHVybiBgQ2hlY2sgdGhlIGhvdXIgaGFuZCEgJHtocnN9IGhyIHRvbyAke2Rpcn0uYDtcbiAgICB9XG4gICAgaWYgKGhycyA9PT0gMCkge1xuICAgICAgcmV0dXJuIGAke21pbnN9IG1pbiB0b28gJHtkaXJ9ISAke2FjdGlvbn0uYDtcbiAgICB9XG4gICAgcmV0dXJuIGAke2hyc30gaHIgJHttaW5zfSBtaW4gdG9vICR7ZGlyfSEgJHthY3Rpb259LmA7XG4gIH07XG5cbiAgaWYgKGFjdHVhbFRpbWVzLmxlbmd0aCA9PT0gMSkge1xuICAgIHJldHVybiBmb3JtYXRTaW5nbGVEaWZmKGRpZmZzWzBdKTtcbiAgfVxuXG4gIGlmICh3cm9uZ0luZGljZXMubGVuZ3RoID09PSAxKSB7XG4gICAgY29uc3QgeyBkLCBpIH0gPSB3cm9uZ0luZGljZXNbMF07XG4gICAgY29uc3Qgb3RoZXIgPSBpID09PSAwID8gc3RhdGlvbk5hbWVzWzFdIDogc3RhdGlvbk5hbWVzWzBdO1xuICAgIHJldHVybiBgJHtvdGhlcn0gT0shICR7c3RhdGlvbk5hbWVzW2ldfTogJHtmb3JtYXRTaW5nbGVEaWZmKGQpfWA7XG4gIH1cblxuICByZXR1cm4gYCR7c3RhdGlvbk5hbWVzWzBdfSAmICR7c3RhdGlvbk5hbWVzWzFdfSBib3RoIG5lZWQgYWRqdXN0bWVudCFgO1xufVxuXG5jb25zdCBST1VURVMgPSBbXG4gIHsgdHJhaW46ICdBbHBpbmUgRXhwcmVzcycsIHJvdXRlOiAnVmllbm5hIC0+IFNhbHpidXJnJywgYTogJ1ZpZW5uYSBTdG4nLCBiOiAnU2FsemJ1cmcgU3RuJyB9LFxuICB7IHRyYWluOiAnRGFudWJlIExpbWl0ZWQnLCByb3V0ZTogJ1ByYWd1ZSAtPiBNdW5pY2gnLCBhOiAnUHJhZ3VlIFN0bicsIGI6ICdNdW5pY2ggU3RuJyB9LFxuICB7IHRyYWluOiAnRW1lcmFsZCBBcnJvdycsIHJvdXRlOiAnWnVyaWNoIC0+IEJlcm4nLCBhOiAnWnVyaWNoIFN0bicsIGI6ICdCZXJuIFN0bicgfSxcbiAgeyB0cmFpbjogJ0dvbGRlbiBPcmllbnQnLCByb3V0ZTogJ0x5b24gLT4gR2VuZXZhJywgYTogJ0x5b24gU3RuJywgYjogJ0dlbmV2YSBTdG4nIH0sXG4gIHsgdHJhaW46ICdSaGluZSBGbHllcicsIHJvdXRlOiAnQmFzZWwgLT4gTWlsYW4nLCBhOiAnQmFzZWwgU3RuJywgYjogJ01pbGFuIFN0bicgfSxcbiAgeyB0cmFpbjogJ0Nsb2Nrd29yayBMb2NhbCcsIHJvdXRlOiAnQnJ1Z2VzIC0+IEdoZW50JywgYTogJ0JydWdlcyBTdG4nLCBiOiAnR2hlbnQgU3RuJyB9LFxuICB7IHRyYWluOiAnU3RhcmxpZ2h0IENvYWNoJywgcm91dGU6ICdJbm5zYnJ1Y2sgLT4gR3JheicsIGE6ICdJbm5zYnJ1Y2snLCBiOiAnR3JheiBTdG4nIH0sXG4gIHsgdHJhaW46ICdSb3lhbCBWaWFkdWN0Jywgcm91dGU6ICdEcmVzZGVuIC0+IExpbnonLCBhOiAnRHJlc2RlbicsIGI6ICdMaW56IFN0bicgfSxcbl07XG5cbmZ1bmN0aW9uIHJhbmRJbnQobWluOiBudW1iZXIsIG1heDogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIChtYXggLSBtaW4gKyAxKSkgKyBtaW47XG59XG5cbmZ1bmN0aW9uIHBpY2tEaXN0aW5jdFN0YXJ0KHRhcmdldDogbnVtYmVyLCBtaW5PZmZzZXQgPSA0NSk6IG51bWJlciB7XG4gIGxldCBjYW5kaWRhdGUgPSB3cmFwTWludXRlcyh0YXJnZXQgKyByYW5kSW50KG1pbk9mZnNldCwgMzAwKSAqIChNYXRoLnJhbmRvbSgpIDwgMC41ID8gMSA6IC0xKSk7XG4gIGlmIChNYXRoLmFicyhzaWduZWREaWFsRGlmZihjYW5kaWRhdGUsIHRhcmdldCkpIDwgMjUpIHtcbiAgICBjYW5kaWRhdGUgPSB3cmFwTWludXRlcyh0YXJnZXQgKyA5NSk7XG4gIH1cbiAgcmV0dXJuIGNhbmRpZGF0ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdlbmVyYXRlQ2hhbGxlbmdlKHRyYWluTnVtYmVyOiBudW1iZXIpOiBUcmFpbkNoYWxsZW5nZSB7XG4gIGNvbnN0IHJvdXRlID0gUk9VVEVTWyh0cmFpbk51bWJlciAtIDEpICUgUk9VVEVTLmxlbmd0aF07XG5cbiAgLy8gV2F2ZSAxIChUcmFpbnMgMS0yKTogTWF0Y2ggU2NoZWR1bGUgdG8gbmVhcmVzdCA1IG1pbnV0ZXNcbiAgaWYgKHRyYWluTnVtYmVyIDw9IDIpIHtcbiAgICBjb25zdCBob3VyID0gcmFuZEludCgxLCAxMSk7XG4gICAgY29uc3QgbWludXRlID0gcmFuZEludCgxLCAxMSkgKiA1O1xuICAgIGNvbnN0IHRhcmdldCA9IHdyYXBNaW51dGVzKGhvdXIgKiA2MCArIG1pbnV0ZSk7XG4gICAgY29uc3Qgc3RhcnQgPSB3cmFwTWludXRlcyhNYXRoLmZsb29yKHBpY2tEaXN0aW5jdFN0YXJ0KHRhcmdldCkgLyA1KSAqIDUpO1xuICAgIHJldHVybiB7XG4gICAgICBpZDogdHJhaW5OdW1iZXIsXG4gICAgICB0cmFpbk5hbWU6IHJvdXRlLnRyYWluLFxuICAgICAgcm91dGVMYWJlbDogcm91dGUucm91dGUsXG4gICAgICBraW5kOiAnbWF0Y2hfNW1pbicsXG4gICAgICBiYWRnZVRleHQ6ICdNQVRDSCBTQ0hFRFVMRScsXG4gICAgICBoZWFkbGluZTogYERlcGFydCBhdCAke2Zvcm1hdFRpbWUodGFyZ2V0KX1gLFxuICAgICAgc3VibGluZTogJ1dpbmQgdGhlIHN0YXRpb24gY2xvY2sgdG8gbWF0Y2ggdGhlIGRlcGFydHVyZSB0aW1lLicsXG4gICAgICBpc0R1YWw6IGZhbHNlLFxuICAgICAgY2xvY2tzOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBzdGF0aW9uTmFtZTogcm91dGUuYSxcbiAgICAgICAgICBpbml0aWFsTWludXRlczogc3RhcnQsXG4gICAgICAgICAgdGFyZ2V0TWludXRlczogdGFyZ2V0LFxuICAgICAgICAgIHByb21wdExhYmVsOiBgVEFSR0VUOiAke2Zvcm1hdFRpbWUodGFyZ2V0KX1gLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9O1xuICB9XG5cbiAgLy8gV2F2ZSAyIChUcmFpbnMgMy00KTogTWF0Y2ggU2NoZWR1bGUgdG8gdGhlIGV4YWN0IG1pbnV0ZSFcbiAgaWYgKHRyYWluTnVtYmVyIDw9IDQpIHtcbiAgICBjb25zdCBob3VyID0gcmFuZEludCgxLCAxMik7XG4gICAgbGV0IG1pbnV0ZSA9IHJhbmRJbnQoMSwgNTkpO1xuICAgIGlmIChtaW51dGUgJSA1ID09PSAwKSBtaW51dGUgPSAobWludXRlICsgMikgJSA2MDtcbiAgICBjb25zdCB0YXJnZXQgPSB3cmFwTWludXRlcyhob3VyICogNjAgKyBtaW51dGUpO1xuICAgIGNvbnN0IHN0YXJ0ID0gcGlja0Rpc3RpbmN0U3RhcnQodGFyZ2V0KTtcbiAgICByZXR1cm4ge1xuICAgICAgaWQ6IHRyYWluTnVtYmVyLFxuICAgICAgdHJhaW5OYW1lOiByb3V0ZS50cmFpbixcbiAgICAgIHJvdXRlTGFiZWw6IHJvdXRlLnJvdXRlLFxuICAgICAga2luZDogJ21hdGNoX2V4YWN0JyxcbiAgICAgIGJhZGdlVGV4dDogJ0VYQUNUIE1JTlVURScsXG4gICAgICBoZWFkbGluZTogYERlcGFydCBhdCAke2Zvcm1hdFRpbWUodGFyZ2V0KX1gLFxuICAgICAgc3VibGluZTogJ01hdGNoIHRoZSBleGFjdCBtaW51dGUgdGljayBvbiB0aGUgZW5hbWVsIGRpYWwhJyxcbiAgICAgIGlzRHVhbDogZmFsc2UsXG4gICAgICBjbG9ja3M6IFtcbiAgICAgICAge1xuICAgICAgICAgIHN0YXRpb25OYW1lOiByb3V0ZS5hLFxuICAgICAgICAgIGluaXRpYWxNaW51dGVzOiBzdGFydCxcbiAgICAgICAgICB0YXJnZXRNaW51dGVzOiB0YXJnZXQsXG4gICAgICAgICAgcHJvbXB0TGFiZWw6IGBUQVJHRVQ6ICR7Zm9ybWF0VGltZSh0YXJnZXQpfWAsXG4gICAgICAgIH0sXG4gICAgICBdLFxuICAgIH07XG4gIH1cblxuICAvLyBXYXZlIDMgKFRyYWlucyA1LTYpOiBGb3J3YXJkIEVsYXBzZWQgVGltZSAoZS5nLiwgMjo0MCArIDEgaHIgMzUgbWluID0gNDoxNSlcbiAgaWYgKHRyYWluTnVtYmVyIDw9IDYpIHtcbiAgICBjb25zdCBzdGFydCA9XG4gICAgICB0cmFpbk51bWJlciA9PT0gNVxuICAgICAgICA/IHdyYXBNaW51dGVzKDIgKiA2MCArIDQwKSAvLyBJY29uaWMgZXhhbXBsZSBmcm9tIGN1cnJpY3VsdW06IDI6NDAgKyAxIGhyIDM1IG1pblxuICAgICAgICA6IHdyYXBNaW51dGVzKHJhbmRJbnQoMSwgMTApICogNjAgKyByYW5kSW50KDAsIDExKSAqIDUpO1xuICAgIGNvbnN0IGRlbHRhID1cbiAgICAgIHRyYWluTnVtYmVyID09PSA1XG4gICAgICAgID8gOTUgLy8gKzEgaHIgMzUgbWluIC0+IDQ6MTVcbiAgICAgICAgOiByYW5kSW50KDEsIDIpICogNjAgKyByYW5kSW50KDIsIDExKSAqIDU7XG4gICAgY29uc3QgdGFyZ2V0ID0gd3JhcE1pbnV0ZXMoc3RhcnQgKyBkZWx0YSk7XG4gICAgcmV0dXJuIHtcbiAgICAgIGlkOiB0cmFpbk51bWJlcixcbiAgICAgIHRyYWluTmFtZTogcm91dGUudHJhaW4sXG4gICAgICByb3V0ZUxhYmVsOiByb3V0ZS5yb3V0ZSxcbiAgICAgIGtpbmQ6ICdlbGFwc2VkX2ZvcndhcmQnLFxuICAgICAgYmFkZ2VUZXh0OiAnRUxBUFNFRCBUSU1FICgrKScsXG4gICAgICBoZWFkbGluZTogYCR7Zm9ybWF0VGltZShzdGFydCl9ICAke2Zvcm1hdER1cmF0aW9uKGRlbHRhKX1gLFxuICAgICAgc3VibGluZTogYENsb2NrIHN0YXJ0cyBhdCAke2Zvcm1hdFRpbWUoc3RhcnQpfS4gV2luZCBmb3J3YXJkIGZvciBhcnJpdmFsIWAsXG4gICAgICBpc0R1YWw6IGZhbHNlLFxuICAgICAgY2xvY2tzOiBbXG4gICAgICAgIHtcbiAgICAgICAgICBzdGF0aW9uTmFtZTogcm91dGUuYixcbiAgICAgICAgICBpbml0aWFsTWludXRlczogc3RhcnQsXG4gICAgICAgICAgdGFyZ2V0TWludXRlczogdGFyZ2V0LFxuICAgICAgICAgIHByb21wdExhYmVsOiBgU1RBUlQgJHtmb3JtYXRUaW1lKHN0YXJ0KX0gKCR7Zm9ybWF0RHVyYXRpb24oZGVsdGEpfSlgLFxuICAgICAgICB9LFxuICAgICAgXSxcbiAgICB9O1xuICB9XG5cbiAgLy8gV2F2ZSA0IChUcmFpbnMgNy04KTogQmFja3dhcmQgRWxhcHNlZCBUaW1lIChSZXdpbmQhKVxuICBpZiAodHJhaW5OdW1iZXIgPD0gOCkge1xuICAgIGNvbnN0IGFycml2YWwgPSB3cmFwTWludXRlcyhyYW5kSW50KDIsIDExKSAqIDYwICsgcmFuZEludCgxLCAxMSkgKiA1KTtcbiAgICBjb25zdCBkZWx0YSA9IC0ocmFuZEludCgwLCAxKSAqIDYwICsgcmFuZEludCgzLCAxMCkgKiA1KTsgLy8gZS5nLiwgLTQ1bSBvciAtMWggMjVtXG4gICAgY29uc3QgdGFyZ2V0ID0gd3JhcE1pbnV0ZXMoYXJyaXZhbCArIGRlbHRhKTtcbiAgICByZXR1cm4ge1xuICAgICAgaWQ6IHRyYWluTnVtYmVyLFxuICAgICAgdHJhaW5OYW1lOiByb3V0ZS50cmFpbixcbiAgICAgIHJvdXRlTGFiZWw6IHJvdXRlLnJvdXRlLFxuICAgICAga2luZDogJ2VsYXBzZWRfYmFja3dhcmQnLFxuICAgICAgYmFkZ2VUZXh0OiAnUkVXSU5EIFRJTUUgKC0pJyxcbiAgICAgIGhlYWRsaW5lOiBgJHtmb3JtYXRUaW1lKGFycml2YWwpfSAgJHtmb3JtYXREdXJhdGlvbihkZWx0YSl9YCxcbiAgICAgIHN1YmxpbmU6IGBBcnJpdmVzICR7Zm9ybWF0VGltZShhcnJpdmFsKX0uIFdpbmQgQkFDSyB0byBkZXBhcnR1cmUgdGltZSFgLFxuICAgICAgaXNEdWFsOiBmYWxzZSxcbiAgICAgIGNsb2NrczogW1xuICAgICAgICB7XG4gICAgICAgICAgc3RhdGlvbk5hbWU6IHJvdXRlLmEsXG4gICAgICAgICAgaW5pdGlhbE1pbnV0ZXM6IGFycml2YWwsXG4gICAgICAgICAgdGFyZ2V0TWludXRlczogdGFyZ2V0LFxuICAgICAgICAgIHByb21wdExhYmVsOiBgQVJSSVZFUyAke2Zvcm1hdFRpbWUoYXJyaXZhbCl9ICgke2Zvcm1hdER1cmF0aW9uKGRlbHRhKX0pYCxcbiAgICAgICAgfSxcbiAgICAgIF0sXG4gICAgfTtcbiAgfVxuXG4gIC8vIFdhdmUgNSsgKFRyYWlucyA5Kyk6IER1YWwtU3RhdGlvbiBTeW5jaHJvbml6YXRpb24hXG4gIGNvbnN0IGRlcGFydFRpbWUgPSB3cmFwTWludXRlcyhyYW5kSW50KDEsIDEwKSAqIDYwICsgcmFuZEludCgwLCAxMSkgKiA1KTtcbiAgY29uc3QgdHJhdmVsTWludXRlcyA9IHJhbmRJbnQoMCwgMikgKiA2MCArIHJhbmRJbnQoMywgMTEpICogNTtcbiAgY29uc3QgYXJyaXZhbFRpbWUgPSB3cmFwTWludXRlcyhkZXBhcnRUaW1lICsgdHJhdmVsTWludXRlcyk7XG4gIGNvbnN0IHN0YXJ0QSA9IHBpY2tEaXN0aW5jdFN0YXJ0KGRlcGFydFRpbWUsIDM1KTtcbiAgY29uc3Qgc3RhcnRCID0gZGVwYXJ0VGltZTsgLy8gU3RhdGlvbiBCIGJlZ2lucyBhdCBkZXBhcnR1cmUgdGltZSBzbyBwbGF5ZXIgd2luZHMgZm9yd2FyZCBieSB0cmF2ZWxNaW51dGVzXG5cbiAgcmV0dXJuIHtcbiAgICBpZDogdHJhaW5OdW1iZXIsXG4gICAgdHJhaW5OYW1lOiByb3V0ZS50cmFpbixcbiAgICByb3V0ZUxhYmVsOiByb3V0ZS5yb3V0ZSxcbiAgICBraW5kOiAnZHVhbF9zeW5jJyxcbiAgICBiYWRnZVRleHQ6ICdEVUFMIFNUQVRJT04gU1lOQycsXG4gICAgaGVhZGxpbmU6IGBEZXBhcnQgJHtmb3JtYXRUaW1lKGRlcGFydFRpbWUpfSB8IFRyYXZlbCAke2Zvcm1hdER1cmF0aW9uKHRyYXZlbE1pbnV0ZXMpfWAsXG4gICAgc3VibGluZTogYFN5bmMgJHtyb3V0ZS5hfSB0byBkZXBhcnQgJiAke3JvdXRlLmJ9IHRvIGFycml2YWwhYCxcbiAgICBpc0R1YWw6IHRydWUsXG4gICAgY2xvY2tzOiBbXG4gICAgICB7XG4gICAgICAgIHN0YXRpb25OYW1lOiByb3V0ZS5hLFxuICAgICAgICBpbml0aWFsTWludXRlczogc3RhcnRBLFxuICAgICAgICB0YXJnZXRNaW51dGVzOiBkZXBhcnRUaW1lLFxuICAgICAgICBwcm9tcHRMYWJlbDogYERFUEFSVDogJHtmb3JtYXRUaW1lKGRlcGFydFRpbWUpfWAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBzdGF0aW9uTmFtZTogcm91dGUuYixcbiAgICAgICAgaW5pdGlhbE1pbnV0ZXM6IHN0YXJ0QixcbiAgICAgICAgdGFyZ2V0TWludXRlczogYXJyaXZhbFRpbWUsXG4gICAgICAgIHByb21wdExhYmVsOiBgQVJSSVZBTCAoJHtmb3JtYXREdXJhdGlvbih0cmF2ZWxNaW51dGVzKX0pYCxcbiAgICAgIH0sXG4gICAgXSxcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVUaW1la2VlcGVyUmFuayh0cmFpbnNDb21wbGV0ZWQ6IG51bWJlciwgc2NvcmU6IG51bWJlcik6IHN0cmluZyB7XG4gIGlmICh0cmFpbnNDb21wbGV0ZWQgPj0gMTAgJiYgc2NvcmUgPj0gMTQwMCkgcmV0dXJuICdHcmFuZCBIb3JvbG9naXN0JztcbiAgaWYgKHRyYWluc0NvbXBsZXRlZCA+PSA4KSByZXR1cm4gJ01hc3RlciBTdGF0aW9ua2VlcGVyJztcbiAgaWYgKHRyYWluc0NvbXBsZXRlZCA+PSA1KSByZXR1cm4gJ1NlbmlvciBUaW1la2VlcGVyJztcbiAgaWYgKHRyYWluc0NvbXBsZXRlZCA+PSAyKSByZXR1cm4gJ0p1bmlvciBDb25kdWN0b3InO1xuICByZXR1cm4gJ0FwcHJlbnRpY2UgV2luZC1VcCc7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgZm9ybWF0VGltZSwgd3JhcE1pbnV0ZXMgfSBmcm9tICcuL3NjaGVkdWxlcyc7XG5pbXBvcnQgeyBzb3VuZE1hbmFnZXIgfSBmcm9tICcuLi9hdWRpby9Tb3VuZE1hbmFnZXInO1xuaW1wb3J0IHsgcHVsc2VIYXB0aWMgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgQW5hbG9nQ2xvY2tPcHRpb25zIHtcbiAgc3RhdGlvbk5hbWU6IHN0cmluZztcbiAgcHJvbXB0TGFiZWw6IHN0cmluZztcbiAgaW5pdGlhbE1pbnV0ZXM6IG51bWJlcjtcbiAgcGVla0VuYWJsZWQ6IGJvb2xlYW47XG4gIG9uQ2hhbmdlPzogKHRvdGFsTWludXRlczogbnVtYmVyKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUXVpY2tCdXR0b24ge1xuICBkZWx0YTogbnVtYmVyO1xuICBsYWJlbDogc3RyaW5nO1xuICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICB0ZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgem9uZTogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG59XG5cbmV4cG9ydCBjbGFzcyBBbmFsb2dDbG9jayBleHRlbmRzIFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICBwcml2YXRlIHRvdGFsTWludXRlczogbnVtYmVyO1xuICBwcml2YXRlIHJhd01pbnV0ZXM6IG51bWJlcjtcbiAgcHJpdmF0ZSBwZWVrRW5hYmxlZDogYm9vbGVhbjtcbiAgcHJpdmF0ZSBvbkNoYW5nZT86ICh0b3RhbE1pbnV0ZXM6IG51bWJlcikgPT4gdm9pZDtcblxuICBwcml2YXRlIGJlemVsU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZGlhbEdyYXBoaWNzOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZmVlZGJhY2tSaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaG91ckhhbmRDb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaG91ckhhbmRHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBtaW51dGVIYW5kQ29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG1pbnV0ZUhhbmRHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjZW50ZXJDYXA6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIG51bWVyYWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgbWludXRlSGVscGVyczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuXG4gIHByaXZhdGUgc3RhdGlvblBsYXF1ZUdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN0YXRpb25UaXRsZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHByb21wdFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgcGVla0JhZGdlR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGVla0JhZGdlVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBoaXRab25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgcHJpdmF0ZSBxdWlja0J1dHRvbnM6IFF1aWNrQnV0dG9uW10gPSBbXTtcblxuICBwcml2YXRlIGRpYW1ldGVyID0gMjQwO1xuICBwcml2YXRlIGZhY2VSYWRpdXMgPSA2ODtcbiAgcHJpdmF0ZSBkcmFnZ2luZyA9IGZhbHNlO1xuICBwcml2YXRlIGxhc3RQb2ludGVyQW5nbGUgPSAwO1xuICBwcml2YXRlIGxvY2tlZCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgYm91bmRQb2ludGVyTW92ZTogKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB2b2lkO1xuICBwcml2YXRlIGJvdW5kUG9pbnRlclVwOiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBQaGFzZXIuU2NlbmUsIHg6IG51bWJlciwgeTogbnVtYmVyLCBvcHRzOiBBbmFsb2dDbG9ja09wdGlvbnMpIHtcbiAgICBzdXBlcihzY2VuZSwgeCwgeSk7XG5cbiAgICB0aGlzLnRvdGFsTWludXRlcyA9IHdyYXBNaW51dGVzKG9wdHMuaW5pdGlhbE1pbnV0ZXMpO1xuICAgIHRoaXMucmF3TWludXRlcyA9IHRoaXMudG90YWxNaW51dGVzO1xuICAgIHRoaXMucGVla0VuYWJsZWQgPSBvcHRzLnBlZWtFbmFibGVkO1xuICAgIHRoaXMub25DaGFuZ2UgPSBvcHRzLm9uQ2hhbmdlO1xuXG4gICAgLy8gU3RhdGlvbiBoZWFkZXIgcGxhcXVlIGFib3ZlIGNsb2NrXG4gICAgdGhpcy5zdGF0aW9uUGxhcXVlR2Z4ID0gc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zdGF0aW9uVGl0bGVUZXh0ID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAwLCBvcHRzLnN0YXRpb25OYW1lLnRvVXBwZXJDYXNlKCksIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmN2U2YzQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnByb21wdFRleHQgPSBzY2VuZS5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIG9wdHMucHJvbXB0TGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDk3ZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gT3JuYXRlIGJyYXNzIGNsb2NrIGJlemVsIHNwcml0ZSAoNTEyeDUxMiwgZW5hbWVsIGZhY2UgY2VudGVyZWQgYXQgeT0yOTIuNSwgcj0xNDYpXG4gICAgdGhpcy5iZXplbFNwcml0ZSA9IHNjZW5lLmFkZC5pbWFnZSgwLCAwLCAnY2xvY2tfYmV6ZWwnKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIERpYWwgdGlja3MgKyBpbm5lciByaW5nXG4gICAgdGhpcy5kaWFsR3JhcGhpY3MgPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmZlZWRiYWNrUmluZyA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuXG4gICAgLy8gSG91ciBudW1lcmFscyAxLi4xMlxuICAgIGZvciAobGV0IGggPSAxOyBoIDw9IDEyOyBoKyspIHtcbiAgICAgIGNvbnN0IHR4dCA9IHNjZW5lLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBTdHJpbmcoaCksIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzJiMWQxNCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHRoaXMubnVtZXJhbHMucHVzaCh0eHQpO1xuICAgIH1cblxuICAgIC8vIE9wdGlvbmFsIDUtbWludXRlIGhlbHBlciBudW1lcmFscyBzaG93biB3aGVuIFBlZWsgaXMgYWN0aXZlXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMjsgaSsrKSB7XG4gICAgICBjb25zdCB2YWwgPSAoaSAqIDUpLnRvU3RyaW5nKCkucGFkU3RhcnQoMiwgJzAnKTtcbiAgICAgIGNvbnN0IHR4dCA9IHNjZW5lLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCB2YWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTBweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjN2M1MzMzJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAgIC5zZXRWaXNpYmxlKHRoaXMucGVla0VuYWJsZWQpO1xuICAgICAgdGhpcy5taW51dGVIZWxwZXJzLnB1c2godHh0KTtcbiAgICB9XG5cbiAgICAvLyBQcm9wb3J0aW9uYWwgaG91ciAmIG1pbnV0ZSBoYW5kc1xuICAgIHRoaXMuaG91ckhhbmRDb250YWluZXIgPSBzY2VuZS5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuaG91ckhhbmRHZnggPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmhvdXJIYW5kQ29udGFpbmVyLmFkZCh0aGlzLmhvdXJIYW5kR2Z4KTtcblxuICAgIHRoaXMubWludXRlSGFuZENvbnRhaW5lciA9IHNjZW5lLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5taW51dGVIYW5kR2Z4ID0gc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5taW51dGVIYW5kQ29udGFpbmVyLmFkZCh0aGlzLm1pbnV0ZUhhbmRHZngpO1xuXG4gICAgdGhpcy5jZW50ZXJDYXAgPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIC8vIERpZ2l0YWwgcGVlayByZWFkb3V0IGJhZGdlXG4gICAgdGhpcy5wZWVrQmFkZ2VHZnggPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnBlZWtCYWRnZVRleHQgPSBzY2VuZS5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGZvcm1hdFRpbWUodGhpcy50b3RhbE1pbnV0ZXMpLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmY0ZDYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIEludGVyYWN0aXZlIGNpcmN1bGFyIGRpYWwgaGl0IHpvbmVcbiAgICB0aGlzLmhpdFpvbmUgPSBzY2VuZS5hZGQuem9uZSgwLCAwLCAyMDAsIDIwMCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgdGhpcy5hZGQoW1xuICAgICAgdGhpcy5zdGF0aW9uUGxhcXVlR2Z4LFxuICAgICAgdGhpcy5zdGF0aW9uVGl0bGVUZXh0LFxuICAgICAgdGhpcy5wcm9tcHRUZXh0LFxuICAgICAgdGhpcy5iZXplbFNwcml0ZSxcbiAgICAgIHRoaXMuZmVlZGJhY2tSaW5nLFxuICAgICAgdGhpcy5kaWFsR3JhcGhpY3MsXG4gICAgICAuLi50aGlzLm51bWVyYWxzLFxuICAgICAgLi4udGhpcy5taW51dGVIZWxwZXJzLFxuICAgICAgdGhpcy5ob3VySGFuZENvbnRhaW5lcixcbiAgICAgIHRoaXMubWludXRlSGFuZENvbnRhaW5lcixcbiAgICAgIHRoaXMuY2VudGVyQ2FwLFxuICAgICAgdGhpcy5wZWVrQmFkZ2VHZngsXG4gICAgICB0aGlzLnBlZWtCYWRnZVRleHQsXG4gICAgICB0aGlzLmhpdFpvbmUsXG4gICAgXSk7XG5cbiAgICAvLyBRdWljay13aW5kIGJyYXNzIGJ1dHRvbnMgKC0xaCwgLTVtLCAtMW0sICsxbSwgKzVtLCArMWgpXG4gICAgY29uc3QgZGVmcyA9IFtcbiAgICAgIHsgZGVsdGE6IC02MCwgbGFiZWw6ICctMWgnIH0sXG4gICAgICB7IGRlbHRhOiAtNSwgbGFiZWw6ICctNW0nIH0sXG4gICAgICB7IGRlbHRhOiAtMSwgbGFiZWw6ICctMW0nIH0sXG4gICAgICB7IGRlbHRhOiAxLCBsYWJlbDogJysxbScgfSxcbiAgICAgIHsgZGVsdGE6IDUsIGxhYmVsOiAnKzVtJyB9LFxuICAgICAgeyBkZWx0YTogNjAsIGxhYmVsOiAnKzFoJyB9LFxuICAgIF07XG4gICAgZm9yIChjb25zdCBkIG9mIGRlZnMpIHtcbiAgICAgIGNvbnN0IGJnID0gc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCB0ZXh0ID0gc2NlbmUuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGQubGFiZWwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmNGRjJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgY29uc3Qgem9uZSA9IHNjZW5lLmFkZC56b25lKDAsIDAsIDQ0LCAzNCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgICAgY29uc3QgYnRuOiBRdWlja0J1dHRvbiA9IHsgZGVsdGE6IGQuZGVsdGEsIGxhYmVsOiBkLmxhYmVsLCBiZywgdGV4dCwgem9uZSB9O1xuICAgICAgem9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmxvY2tlZCkgcmV0dXJuO1xuICAgICAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcy5zY2VuZSk7XG4gICAgICAgIHRoaXMubnVkZ2VNaW51dGVzKGQuZGVsdGEpO1xuICAgICAgICBwdWxzZUhhcHRpYyg4KTtcbiAgICAgICAgdGhpcy5kcmF3UXVpY2tCdXR0b24oYnRuLCB0cnVlKTtcbiAgICAgIH0pO1xuICAgICAgem9uZS5vbigncG9pbnRlcnVwJywgKCkgPT4gdGhpcy5kcmF3UXVpY2tCdXR0b24oYnRuLCBmYWxzZSkpO1xuICAgICAgem9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IHRoaXMuZHJhd1F1aWNrQnV0dG9uKGJ0biwgZmFsc2UpKTtcbiAgICAgIHRoaXMucXVpY2tCdXR0b25zLnB1c2goYnRuKTtcbiAgICAgIHRoaXMuYWRkKFtiZywgdGV4dCwgem9uZV0pO1xuICAgIH1cblxuICAgIC8vIERpcmVjdCBkaWFsIGRyYWdnaW5nXG4gICAgdGhpcy5oaXRab25lLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMubG9ja2VkKSByZXR1cm47XG4gICAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcy5zY2VuZSk7XG4gICAgICBjb25zdCBsb2NhbFggPSBwb2ludGVyLndvcmxkWCAtIHRoaXMueDtcbiAgICAgIGNvbnN0IGxvY2FsWSA9IHBvaW50ZXIud29ybGRZIC0gdGhpcy55O1xuICAgICAgaWYgKE1hdGguaHlwb3QobG9jYWxYLCBsb2NhbFkpID4gdGhpcy5mYWNlUmFkaXVzICogMS4yOCkgcmV0dXJuO1xuICAgICAgdGhpcy5kcmFnZ2luZyA9IHRydWU7XG4gICAgICB0aGlzLmxhc3RQb2ludGVyQW5nbGUgPSBNYXRoLmF0YW4yKGxvY2FsWSwgbG9jYWxYKTtcbiAgICAgIHRoaXMucmF3TWludXRlcyA9IHRoaXMudG90YWxNaW51dGVzO1xuICAgIH0pO1xuXG4gICAgdGhpcy5oaXRab25lLm9uKFxuICAgICAgJ3doZWVsJyxcbiAgICAgIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIF9keDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmxvY2tlZCkgcmV0dXJuO1xuICAgICAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20odGhpcy5zY2VuZSk7XG4gICAgICAgIGNvbnN0IHN0ZXAgPSBkeSA8IDAgPyAxIDogLTE7XG4gICAgICAgIHRoaXMubnVkZ2VNaW51dGVzKHN0ZXApO1xuICAgICAgfVxuICAgICk7XG5cbiAgICB0aGlzLmJvdW5kUG9pbnRlck1vdmUgPSAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICghdGhpcy5kcmFnZ2luZyB8fCB0aGlzLmxvY2tlZCkgcmV0dXJuO1xuICAgICAgaWYgKCFwb2ludGVyLmlzRG93bikge1xuICAgICAgICB0aGlzLmRyYWdnaW5nID0gZmFsc2U7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGxvY2FsWCA9IHBvaW50ZXIud29ybGRYIC0gdGhpcy54O1xuICAgICAgY29uc3QgbG9jYWxZID0gcG9pbnRlci53b3JsZFkgLSB0aGlzLnk7XG4gICAgICBpZiAoTWF0aC5oeXBvdChsb2NhbFgsIGxvY2FsWSkgPCAxMCkgcmV0dXJuO1xuXG4gICAgICBjb25zdCBhbmdsZSA9IE1hdGguYXRhbjIobG9jYWxZLCBsb2NhbFgpO1xuICAgICAgbGV0IGRBbmdsZSA9IGFuZ2xlIC0gdGhpcy5sYXN0UG9pbnRlckFuZ2xlO1xuICAgICAgd2hpbGUgKGRBbmdsZSA+IE1hdGguUEkpIGRBbmdsZSAtPSBNYXRoLlBJICogMjtcbiAgICAgIHdoaWxlIChkQW5nbGUgPCAtTWF0aC5QSSkgZEFuZ2xlICs9IE1hdGguUEkgKiAyO1xuICAgICAgdGhpcy5sYXN0UG9pbnRlckFuZ2xlID0gYW5nbGU7XG5cbiAgICAgIC8vIDM2MCBkZWcgPSA2MCBtaW51dGVzIC0+IDYgZGVnIChQSS8zMCByYWQpIHBlciBtaW51dGVcbiAgICAgIGNvbnN0IGRNaW51dGVzID0gKGRBbmdsZSAqIDMwKSAvIE1hdGguUEk7XG4gICAgICB0aGlzLnJhd01pbnV0ZXMgKz0gZE1pbnV0ZXM7XG5cbiAgICAgIGNvbnN0IG5leHRNaW51dGUgPSB3cmFwTWludXRlcyhNYXRoLnJvdW5kKHRoaXMucmF3TWludXRlcykpO1xuICAgICAgaWYgKG5leHRNaW51dGUgIT09IHRoaXMudG90YWxNaW51dGVzKSB7XG4gICAgICAgIHRoaXMuYXBwbHlNaW51dGVzKG5leHRNaW51dGUsIHRydWUpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICB0aGlzLmJvdW5kUG9pbnRlclVwID0gKCkgPT4ge1xuICAgICAgdGhpcy5kcmFnZ2luZyA9IGZhbHNlO1xuICAgIH07XG5cbiAgICBzY2VuZS5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCB0aGlzLmJvdW5kUG9pbnRlck1vdmUpO1xuICAgIHNjZW5lLmlucHV0Lm9uKCdwb2ludGVydXAnLCB0aGlzLmJvdW5kUG9pbnRlclVwKTtcblxuICAgIHRoaXMucmVzaXplRGlhbCgyNDApO1xuICAgIHRoaXMudXBkYXRlSGFuZHMoKTtcbiAgICB0aGlzLnVwZGF0ZVBlZWtWaXNpYmlsaXR5KCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0TWludXRlcygpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLnRvdGFsTWludXRlcztcbiAgfVxuXG4gIHB1YmxpYyBzZXRMb2NrZWQobG9ja2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5sb2NrZWQgPSBsb2NrZWQ7XG4gICAgaWYgKGxvY2tlZCkgdGhpcy5kcmFnZ2luZyA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIHNldFBlZWtFbmFibGVkKGVuYWJsZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBlZWtFbmFibGVkID0gZW5hYmxlZDtcbiAgICB0aGlzLnVwZGF0ZVBlZWtWaXNpYmlsaXR5KCk7XG4gIH1cblxuICBwdWJsaWMgc2V0VGltZSh0b3RhbE1pbnV0ZXM6IG51bWJlciwgcGxheUF1ZGlvID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCB3cmFwcGVkID0gd3JhcE1pbnV0ZXModG90YWxNaW51dGVzKTtcbiAgICB0aGlzLnJhd01pbnV0ZXMgPSB3cmFwcGVkO1xuICAgIHRoaXMuYXBwbHlNaW51dGVzKHdyYXBwZWQsIHBsYXlBdWRpbyk7XG4gIH1cblxuICBwdWJsaWMgbnVkZ2VNaW51dGVzKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBuZXh0ID0gd3JhcE1pbnV0ZXModGhpcy50b3RhbE1pbnV0ZXMgKyBkZWx0YSk7XG4gICAgdGhpcy5yYXdNaW51dGVzID0gbmV4dDtcbiAgICB0aGlzLmFwcGx5TWludXRlcyhuZXh0LCB0cnVlKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRUYXNrTWV0YShzdGF0aW9uTmFtZTogc3RyaW5nLCBwcm9tcHRMYWJlbDogc3RyaW5nLCBpbml0aWFsTWludXRlczogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0aW9uVGl0bGVUZXh0LnNldFRleHQoc3RhdGlvbk5hbWUudG9VcHBlckNhc2UoKSk7XG4gICAgdGhpcy5wcm9tcHRUZXh0LnNldFRleHQocHJvbXB0TGFiZWwpO1xuICAgIHRoaXMuc2V0VGltZShpbml0aWFsTWludXRlcywgZmFsc2UpO1xuICAgIHRoaXMuY2xlYXJGZWVkYmFja1JpbmcoKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93RmVlZGJhY2tSaW5nKG9rOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja1JpbmcuY2xlYXIoKTtcbiAgICBjb25zdCBjb2xvciA9IG9rID8gMHgyZWNjNzEgOiAweGU3NGMzYztcbiAgICB0aGlzLmZlZWRiYWNrUmluZy5saW5lU3R5bGUoTWF0aC5tYXgoNCwgdGhpcy5mYWNlUmFkaXVzICogMC4wOCksIGNvbG9yLCAwLjkpO1xuICAgIHRoaXMuZmVlZGJhY2tSaW5nLnN0cm9rZUNpcmNsZSgwLCAwLCB0aGlzLmZhY2VSYWRpdXMgKiAxLjE1KTtcbiAgfVxuXG4gIHB1YmxpYyBjbGVhckZlZWRiYWNrUmluZygpOiB2b2lkIHtcbiAgICB0aGlzLmZlZWRiYWNrUmluZy5jbGVhcigpO1xuICB9XG5cbiAgcHVibGljIHJlc2l6ZURpYWwoZGlhbWV0ZXI6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZGlhbWV0ZXIgPSBNYXRoLm1heCgxNDUsIE1hdGgubWluKDM0MCwgZGlhbWV0ZXIpKTtcbiAgICBjb25zdCBzY2FsZSA9IHRoaXMuZGlhbWV0ZXIgLyA1MTI7XG4gICAgdGhpcy5mYWNlUmFkaXVzID0gMTQ0ICogc2NhbGU7XG5cbiAgICAvLyBBbGlnbiBlbmFtZWwgZmFjZSBjZW50ZXIgKDI1NiwgMjkyLjUpIHRvICgwLCAwKVxuICAgIGNvbnN0IG9mZnNldFkgPSAoMjkyLjUgLSAyNTYpICogc2NhbGU7XG4gICAgdGhpcy5iZXplbFNwcml0ZS5zZXRTY2FsZShzY2FsZSkuc2V0UG9zaXRpb24oMCwgLW9mZnNldFkpO1xuXG4gICAgLy8gSGl0IHpvbmUgb3ZlciB0aGUgZGlhbCBmYWNlXG4gICAgY29uc3QgaGl0U2l6ZSA9IHRoaXMuZmFjZVJhZGl1cyAqIDIuNDtcbiAgICB0aGlzLmhpdFpvbmUuc2V0U2l6ZShoaXRTaXplLCBoaXRTaXplKTtcblxuICAgIC8vIFN0YXRpb24gcGxhcXVlIGFib3ZlIHRvcCBjcm93blxuICAgIGNvbnN0IHBsYXF1ZVkgPSAtdGhpcy5kaWFtZXRlciAqIDAuNTYgLSAyNDtcbiAgICBjb25zdCBwbGFxdWVXID0gTWF0aC5tYXgoMTgwLCBNYXRoLm1pbigyNzAsIHRoaXMuZGlhbWV0ZXIgKiAxLjA1KSk7XG4gICAgY29uc3QgcGxhcXVlSCA9IDQ0O1xuICAgIHRoaXMuc3RhdGlvblBsYXF1ZUdmeC5jbGVhcigpO1xuICAgIHRoaXMuc3RhdGlvblBsYXF1ZUdmeC5maWxsU3R5bGUoMHgyODFjMTgsIDAuOTQpO1xuICAgIHRoaXMuc3RhdGlvblBsYXF1ZUdmeC5maWxsUm91bmRlZFJlY3QoLXBsYXF1ZVcgLyAyLCBwbGFxdWVZIC0gcGxhcXVlSCAvIDIsIHBsYXF1ZVcsIHBsYXF1ZUgsIDkpO1xuICAgIHRoaXMuc3RhdGlvblBsYXF1ZUdmeC5saW5lU3R5bGUoMiwgMHhjODliNGIsIDAuOTUpO1xuICAgIHRoaXMuc3RhdGlvblBsYXF1ZUdmeC5zdHJva2VSb3VuZGVkUmVjdCgtcGxhcXVlVyAvIDIsIHBsYXF1ZVkgLSBwbGFxdWVIIC8gMiwgcGxhcXVlVywgcGxhcXVlSCwgOSk7XG5cbiAgICB0aGlzLnN0YXRpb25UaXRsZVRleHRcbiAgICAgIC5zZXRGb250U2l6ZSh0aGlzLmRpYW1ldGVyIDwgMTkwID8gMTIgOiAxNClcbiAgICAgIC5zZXRQb3NpdGlvbigwLCBwbGFxdWVZIC0gOSk7XG4gICAgdGhpcy5wcm9tcHRUZXh0XG4gICAgICAuc2V0Rm9udFNpemUodGhpcy5kaWFtZXRlciA8IDE5MCA/IDExIDogMTMpXG4gICAgICAuc2V0UG9zaXRpb24oMCwgcGxhcXVlWSArIDEwKTtcblxuICAgIC8vIERyYXcgY3Jpc3AgNjAgbWludXRlIHRpY2tzIGFuZCBpbm5lciBlbmFtZWwgcmluZ1xuICAgIHRoaXMuZGlhbEdyYXBoaWNzLmNsZWFyKCk7XG4gICAgY29uc3QgciA9IHRoaXMuZmFjZVJhZGl1cztcbiAgICB0aGlzLmRpYWxHcmFwaGljcy5saW5lU3R5bGUoMS41LCAweDhlNmIzZSwgMC41KTtcbiAgICB0aGlzLmRpYWxHcmFwaGljcy5zdHJva2VDaXJjbGUoMCwgMCwgciAqIDAuOTYpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA2MDsgaSsrKSB7XG4gICAgICBjb25zdCByYWQgPSAoKGkgKiA2IC0gOTApICogTWF0aC5QSSkgLyAxODA7XG4gICAgICBjb25zdCBpc0ZpdmUgPSBpICUgNSA9PT0gMDtcbiAgICAgIGNvbnN0IG91dGVyID0gciAqIDAuOTQ7XG4gICAgICBjb25zdCBpbm5lciA9IGlzRml2ZSA/IHIgKiAwLjgwIDogciAqIDAuODc7XG4gICAgICB0aGlzLmRpYWxHcmFwaGljcy5saW5lU3R5bGUoaXNGaXZlID8gTWF0aC5tYXgoMi4yLCByICogMC4wMzYpIDogTWF0aC5tYXgoMS4xLCByICogMC4wMTUpLCBpc0ZpdmUgPyAweDNiMWUxNiA6IDB4NWQ0YTNhLCBpc0ZpdmUgPyAwLjk1IDogMC43Mik7XG4gICAgICB0aGlzLmRpYWxHcmFwaGljcy5iZWdpblBhdGgoKTtcbiAgICAgIHRoaXMuZGlhbEdyYXBoaWNzLm1vdmVUbyhNYXRoLmNvcyhyYWQpICogaW5uZXIsIE1hdGguc2luKHJhZCkgKiBpbm5lcik7XG4gICAgICB0aGlzLmRpYWxHcmFwaGljcy5saW5lVG8oTWF0aC5jb3MocmFkKSAqIG91dGVyLCBNYXRoLnNpbihyYWQpICogb3V0ZXIpO1xuICAgICAgdGhpcy5kaWFsR3JhcGhpY3Muc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIFBvc2l0aW9uIDEuLjEyIG51bWVyYWxzXG4gICAgY29uc3QgbnVtRm9udFNpemUgPSBNYXRoLm1heCgxMiwgTWF0aC5yb3VuZChyICogMC4yNCkpO1xuICAgIGNvbnN0IG51bVJhZGl1cyA9IHIgKiAwLjY0O1xuICAgIGZvciAobGV0IGggPSAxOyBoIDw9IDEyOyBoKyspIHtcbiAgICAgIGNvbnN0IHJhZCA9ICgoaCAqIDMwIC0gOTApICogTWF0aC5QSSkgLyAxODA7XG4gICAgICB0aGlzLm51bWVyYWxzW2ggLSAxXVxuICAgICAgICAuc2V0Rm9udFNpemUobnVtRm9udFNpemUpXG4gICAgICAgIC5zZXRQb3NpdGlvbihNYXRoLmNvcyhyYWQpICogbnVtUmFkaXVzLCBNYXRoLnNpbihyYWQpICogbnVtUmFkaXVzKTtcbiAgICB9XG5cbiAgICAvLyBQb3NpdGlvbiBvcHRpb25hbCA1LW1pbnV0ZSBoZWxwZXIgbnVtZXJhbHNcbiAgICBjb25zdCBoZWxwZXJSYWRpdXMgPSByICogMC40MztcbiAgICBjb25zdCBoZWxwZXJGb250U2l6ZSA9IE1hdGgubWF4KDksIE1hdGgucm91bmQociAqIDAuMTI1KSk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMjsgaSsrKSB7XG4gICAgICBjb25zdCByYWQgPSAoKGkgKiAzMCAtIDkwKSAqIE1hdGguUEkpIC8gMTgwO1xuICAgICAgdGhpcy5taW51dGVIZWxwZXJzW2ldXG4gICAgICAgIC5zZXRGb250U2l6ZShoZWxwZXJGb250U2l6ZSlcbiAgICAgICAgLnNldFBvc2l0aW9uKE1hdGguY29zKHJhZCkgKiBoZWxwZXJSYWRpdXMsIE1hdGguc2luKHJhZCkgKiBoZWxwZXJSYWRpdXMpO1xuICAgIH1cblxuICAgIC8vIFJlZHJhdyBwcm9wb3J0aW9uYWwgb3JuYXRlIGJyYXNzIGhhbmRzXG4gICAgdGhpcy5yZWRyYXdIYW5kc0dlb21ldHJ5KCk7XG5cbiAgICAvLyBQZWVrIGRpZ2l0YWwgcmVhZG91dCBwaWxsIHR1Y2tlZCBhdCBib3R0b20gb2YgYmV6ZWxcbiAgICBjb25zdCBwZWVrWSA9IHIgKiAxLjE4O1xuICAgIGNvbnN0IHBlZWtXID0gNzQ7XG4gICAgY29uc3QgcGVla0ggPSAyNDtcbiAgICB0aGlzLnBlZWtCYWRnZUdmeC5jbGVhcigpO1xuICAgIHRoaXMucGVla0JhZGdlR2Z4LmZpbGxTdHlsZSgweDIzMTcxMiwgMC45NSk7XG4gICAgdGhpcy5wZWVrQmFkZ2VHZnguZmlsbFJvdW5kZWRSZWN0KC1wZWVrVyAvIDIsIHBlZWtZIC0gcGVla0ggLyAyLCBwZWVrVywgcGVla0gsIDYpO1xuICAgIHRoaXMucGVla0JhZGdlR2Z4LmxpbmVTdHlsZSgxLjgsIDB4ZDRhNDRjLCAxKTtcbiAgICB0aGlzLnBlZWtCYWRnZUdmeC5zdHJva2VSb3VuZGVkUmVjdCgtcGVla1cgLyAyLCBwZWVrWSAtIHBlZWtIIC8gMiwgcGVla1csIHBlZWtILCA2KTtcbiAgICB0aGlzLnBlZWtCYWRnZVRleHQuc2V0UG9zaXRpb24oMCwgcGVla1kpO1xuXG4gICAgLy8gUXVpY2std2luZCBicmFzcyBidXR0b25zIHJvdyBiZWxvdyB0aGUgY2xvY2tcbiAgICBjb25zdCBidG5ZID0gdGhpcy5kaWFtZXRlciAqIDAuNDYgKyAyNjtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy5kaWFtZXRlciA8IDE5NTtcbiAgICBjb25zdCBidG5XID0gY29tcGFjdCA/IDM2IDogNDQ7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyAzMCA6IDM0O1xuICAgIGNvbnN0IGdhcCA9IGNvbXBhY3QgPyA0IDogNjtcbiAgICBjb25zdCB0b3RhbFcgPSB0aGlzLnF1aWNrQnV0dG9ucy5sZW5ndGggKiBidG5XICsgKHRoaXMucXVpY2tCdXR0b25zLmxlbmd0aCAtIDEpICogZ2FwO1xuICAgIGNvbnN0IHN0YXJ0WCA9IC10b3RhbFcgLyAyICsgYnRuVyAvIDI7XG5cbiAgICB0aGlzLnF1aWNrQnV0dG9ucy5mb3JFYWNoKChidG4sIGlkeCkgPT4ge1xuICAgICAgY29uc3QgYnggPSBzdGFydFggKyBpZHggKiAoYnRuVyArIGdhcCk7XG4gICAgICBidG4udGV4dFxuICAgICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/IDExIDogMTIpXG4gICAgICAgIC5zZXRQb3NpdGlvbihieCwgYnRuWSk7XG4gICAgICBidG4uem9uZS5zZXRQb3NpdGlvbihieCwgYnRuWSkuc2V0U2l6ZShidG5XLCBidG5IKTtcbiAgICAgIGJ0bi56b25lLnNldERhdGEoJ2J3JywgYnRuVyk7XG4gICAgICBidG4uem9uZS5zZXREYXRhKCdiaCcsIGJ0bkgpO1xuICAgICAgYnRuLnpvbmUuc2V0RGF0YSgnYngnLCBieCk7XG4gICAgICBidG4uem9uZS5zZXREYXRhKCdieScsIGJ0blkpO1xuICAgICAgdGhpcy5kcmF3UXVpY2tCdXR0b24oYnRuLCBmYWxzZSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdRdWlja0J1dHRvbihidG46IFF1aWNrQnV0dG9uLCBwcmVzc2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgYnggPSAoYnRuLnpvbmUuZ2V0RGF0YSgnYngnKSBhcyBudW1iZXIpID8/IDA7XG4gICAgY29uc3QgYnkgPSAoYnRuLnpvbmUuZ2V0RGF0YSgnYnknKSBhcyBudW1iZXIpID8/IDA7XG4gICAgY29uc3QgYncgPSAoYnRuLnpvbmUuZ2V0RGF0YSgnYncnKSBhcyBudW1iZXIpID8/IDQyO1xuICAgIGNvbnN0IGJoID0gKGJ0bi56b25lLmdldERhdGEoJ2JoJykgYXMgbnVtYmVyKSA/PyAzMjtcbiAgICBjb25zdCBpc1BsdXMgPSBidG4uZGVsdGEgPiAwO1xuXG4gICAgYnRuLmJnLmNsZWFyKCk7XG4gICAgY29uc3QgZmlsbCA9IHByZXNzZWRcbiAgICAgID8gMHhiNTgyMzRcbiAgICAgIDogaXNQbHVzXG4gICAgICAgID8gMHg0YjIzMjNcbiAgICAgICAgOiAweDJhMzMzZDtcbiAgICBidG4uYmcuZmlsbFN0eWxlKGZpbGwsIDAuOTYpO1xuICAgIGJ0bi5iZy5maWxsUm91bmRlZFJlY3QoYnggLSBidyAvIDIsIGJ5IC0gYmggLyAyLCBidywgYmgsIDYpO1xuICAgIGJ0bi5iZy5saW5lU3R5bGUoMS42LCAweGQ0YTU1MCwgMC45NSk7XG4gICAgYnRuLmJnLnN0cm9rZVJvdW5kZWRSZWN0KGJ4IC0gYncgLyAyLCBieSAtIGJoIC8gMiwgYncsIGJoLCA2KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3SGFuZHNHZW9tZXRyeSgpOiB2b2lkIHtcbiAgICBjb25zdCByID0gdGhpcy5mYWNlUmFkaXVzO1xuXG4gICAgLy8gSG91ciBoYW5kIChwb2ludGluZyBVUCBhdCBhbmdsZSAwKTogc3R1cmR5IGRhcmsgYnVyZ3VuZHktYnJhc3MgbGFuY2VcbiAgICB0aGlzLmhvdXJIYW5kR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgaExlbiA9IHIgKiAwLjUyO1xuICAgIGNvbnN0IGhUYWlsID0gciAqIDAuMTQ7XG4gICAgY29uc3QgaFcgPSBNYXRoLm1heCg0LCByICogMC4wNyk7XG4gICAgdGhpcy5ob3VySGFuZEdmeC5maWxsU3R5bGUoMHgyZDE4MTIsIDEpO1xuICAgIHRoaXMuaG91ckhhbmRHZngubGluZVN0eWxlKDEuNSwgMHhkOWE4NGUsIDEpO1xuICAgIHRoaXMuaG91ckhhbmRHZnguYmVnaW5QYXRoKCk7XG4gICAgdGhpcy5ob3VySGFuZEdmeC5tb3ZlVG8oMCwgLWhMZW4pO1xuICAgIHRoaXMuaG91ckhhbmRHZngubGluZVRvKGhXLCAtaExlbiAqIDAuMjUpO1xuICAgIHRoaXMuaG91ckhhbmRHZngubGluZVRvKGhXICogMC43LCBoVGFpbCk7XG4gICAgdGhpcy5ob3VySGFuZEdmeC5saW5lVG8oLWhXICogMC43LCBoVGFpbCk7XG4gICAgdGhpcy5ob3VySGFuZEdmeC5saW5lVG8oLWhXLCAtaExlbiAqIDAuMjUpO1xuICAgIHRoaXMuaG91ckhhbmRHZnguY2xvc2VQYXRoKCk7XG4gICAgdGhpcy5ob3VySGFuZEdmeC5maWxsUGF0aCgpO1xuICAgIHRoaXMuaG91ckhhbmRHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gTWludXRlIGhhbmQgKHBvaW50aW5nIFVQIGF0IGFuZ2xlIDApOiBzbGVlayBwb2xpc2hlZCBicmFzcyB3aXRoIGNyaW1zb24gdGlwICYgZHJhZyBsb29wXG4gICAgdGhpcy5taW51dGVIYW5kR2Z4LmNsZWFyKCk7XG4gICAgY29uc3QgbUxlbiA9IHIgKiAwLjgyO1xuICAgIGNvbnN0IG1UYWlsID0gciAqIDAuMTg7XG4gICAgY29uc3QgbVcgPSBNYXRoLm1heCgzLCByICogMC4wNDgpO1xuICAgIHRoaXMubWludXRlSGFuZEdmeC5maWxsU3R5bGUoMHg5YzJjMmMsIDEpO1xuICAgIHRoaXMubWludXRlSGFuZEdmeC5saW5lU3R5bGUoMS42LCAweGYyYzY2ZCwgMSk7XG4gICAgdGhpcy5taW51dGVIYW5kR2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMubWludXRlSGFuZEdmeC5tb3ZlVG8oMCwgLW1MZW4pO1xuICAgIHRoaXMubWludXRlSGFuZEdmeC5saW5lVG8obVcsIC1tTGVuICogMC4xOCk7XG4gICAgdGhpcy5taW51dGVIYW5kR2Z4LmxpbmVUbyhtVyAqIDAuNjUsIG1UYWlsKTtcbiAgICB0aGlzLm1pbnV0ZUhhbmRHZngubGluZVRvKC1tVyAqIDAuNjUsIG1UYWlsKTtcbiAgICB0aGlzLm1pbnV0ZUhhbmRHZngubGluZVRvKC1tVywgLW1MZW4gKiAwLjE4KTtcbiAgICB0aGlzLm1pbnV0ZUhhbmRHZnguY2xvc2VQYXRoKCk7XG4gICAgdGhpcy5taW51dGVIYW5kR2Z4LmZpbGxQYXRoKCk7XG4gICAgdGhpcy5taW51dGVIYW5kR2Z4LnN0cm9rZVBhdGgoKTtcblxuICAgIC8vIERlY29yYXRpdmUgdGFjdGlsZSBicmFzcyByaW5nIGtub2IgbmVhciBtaW51dGUgdGlwXG4gICAgdGhpcy5taW51dGVIYW5kR2Z4LmxpbmVTdHlsZSgyLCAweGY0Yzk2YiwgMSk7XG4gICAgdGhpcy5taW51dGVIYW5kR2Z4LmZpbGxTdHlsZSgweDljMmMyYywgMSk7XG4gICAgdGhpcy5taW51dGVIYW5kR2Z4LmZpbGxDaXJjbGUoMCwgLW1MZW4gKiAwLjcyLCBNYXRoLm1heCg0LCByICogMC4wNjUpKTtcbiAgICB0aGlzLm1pbnV0ZUhhbmRHZnguc3Ryb2tlQ2lyY2xlKDAsIC1tTGVuICogMC43MiwgTWF0aC5tYXgoNCwgciAqIDAuMDY1KSk7XG5cbiAgICAvLyBDZW50ZXIgYnJhc3Mgcml2ZXQgY2FwXG4gICAgdGhpcy5jZW50ZXJDYXAuY2xlYXIoKTtcbiAgICB0aGlzLmNlbnRlckNhcC5maWxsU3R5bGUoMHhkOWE4NGUsIDEpO1xuICAgIHRoaXMuY2VudGVyQ2FwLmZpbGxDaXJjbGUoMCwgMCwgTWF0aC5tYXgoNSwgciAqIDAuMDg1KSk7XG4gICAgdGhpcy5jZW50ZXJDYXAubGluZVN0eWxlKDEuNSwgMHgyYjE4MTAsIDEpO1xuICAgIHRoaXMuY2VudGVyQ2FwLnN0cm9rZUNpcmNsZSgwLCAwLCBNYXRoLm1heCg1LCByICogMC4wODUpKTtcbiAgICB0aGlzLmNlbnRlckNhcC5maWxsU3R5bGUoMHhmZmYxYzksIDEpO1xuICAgIHRoaXMuY2VudGVyQ2FwLmZpbGxDaXJjbGUoLTEuNSwgLTEuNSwgTWF0aC5tYXgoMS41LCByICogMC4wMjUpKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlNaW51dGVzKG5leHRNaW51dGU6IG51bWJlciwgcGxheUF1ZGlvOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgcHJldkhvdXIgPSBNYXRoLmZsb29yKHRoaXMudG90YWxNaW51dGVzIC8gNjApO1xuICAgIGNvbnN0IG5leHRIb3VyID0gTWF0aC5mbG9vcihuZXh0TWludXRlIC8gNjApO1xuICAgIHRoaXMudG90YWxNaW51dGVzID0gbmV4dE1pbnV0ZTtcbiAgICB0aGlzLnVwZGF0ZUhhbmRzKCk7XG4gICAgdGhpcy5wZWVrQmFkZ2VUZXh0LnNldFRleHQoZm9ybWF0VGltZSh0aGlzLnRvdGFsTWludXRlcykpO1xuICAgIGlmIChwbGF5QXVkaW8pIHtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5VGljayh0aGlzLnNjZW5lKTtcbiAgICAgIGlmIChwcmV2SG91ciAhPT0gbmV4dEhvdXIpIHtcbiAgICAgICAgc291bmRNYW5hZ2VyLnBsYXlIb3VyQ2hpbWUodGhpcy5zY2VuZSk7XG4gICAgICB9XG4gICAgfVxuICAgIHRoaXMub25DaGFuZ2U/Lih0aGlzLnRvdGFsTWludXRlcyk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUhhbmRzKCk6IHZvaWQge1xuICAgIGNvbnN0IG1pbnMgPSB0aGlzLnRvdGFsTWludXRlcyAlIDYwO1xuICAgIGNvbnN0IG1pblJhZCA9IChtaW5zICogNiAqIE1hdGguUEkpIC8gMTgwO1xuICAgIC8vIENvbnRpbnVvdXMgcHJvcG9ydGlvbmFsIGhvdXIgaGFuZDogMzAgZGVnIHBlciBob3VyICgwLjUgZGVnIHBlciBtaW51dGUpXG4gICAgY29uc3QgaG91clJhZCA9ICh0aGlzLnRvdGFsTWludXRlcyAqIDAuNSAqIE1hdGguUEkpIC8gMTgwO1xuXG4gICAgdGhpcy5taW51dGVIYW5kQ29udGFpbmVyLnNldFJvdGF0aW9uKG1pblJhZCk7XG4gICAgdGhpcy5ob3VySGFuZENvbnRhaW5lci5zZXRSb3RhdGlvbihob3VyUmFkKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUGVla1Zpc2liaWxpdHkoKTogdm9pZCB7XG4gICAgdGhpcy5wZWVrQmFkZ2VHZnguc2V0VmlzaWJsZSh0aGlzLnBlZWtFbmFibGVkKTtcbiAgICB0aGlzLnBlZWtCYWRnZVRleHQuc2V0VmlzaWJsZSh0aGlzLnBlZWtFbmFibGVkKTtcbiAgICBmb3IgKGNvbnN0IGhlbHBlciBvZiB0aGlzLm1pbnV0ZUhlbHBlcnMpIHtcbiAgICAgIGhlbHBlci5zZXRWaXNpYmxlKHRoaXMucGVla0VuYWJsZWQpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBvdmVycmlkZSBkZXN0cm95KGZyb21TY2VuZT86IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY2VuZT8uaW5wdXQpIHtcbiAgICAgIHRoaXMuc2NlbmUuaW5wdXQub2ZmKCdwb2ludGVybW92ZScsIHRoaXMuYm91bmRQb2ludGVyTW92ZSk7XG4gICAgICB0aGlzLnNjZW5lLmlucHV0Lm9mZigncG9pbnRlcnVwJywgdGhpcy5ib3VuZFBvaW50ZXJVcCk7XG4gICAgfVxuICAgIHN1cGVyLmRlc3Ryb3koZnJvbVNjZW5lKTtcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsTUFBQUMsaUJBQW1COzs7QUNFbkIsTUFBTSxjQUFjO0FBQ3BCLE1BQU0sY0FBYyxvQkFBSSxJQUFvQjtBQUU1QyxNQUFNLGVBQXlCO0FBQUEsSUFDN0IsV0FBVztBQUFBLElBQ1gsWUFBWTtBQUFBLElBQ1osT0FBTztBQUFBLEVBQ1Q7QUFFQSxXQUFTLGNBQWMsS0FBNEI7QUFDakQsUUFBSTtBQUNGLFVBQUksT0FBTyxXQUFXLGVBQWUsT0FBTyxjQUFjO0FBQ3hELGVBQU8sT0FBTyxhQUFhLFFBQVEsR0FBRztBQUFBLE1BQ3hDO0FBQUEsSUFDRixRQUFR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T0FBTyxLQUFLO0FBQzlCLGlCQUFLLE9BQU8sR0FBRyxPQUFPO0FBQUEsVUFDeEI7QUFBQSxRQUNGO0FBQUEsUUFDQSxPQUFPLE1BQU0sS0FBSyxNQUFNLE1BQU07QUFBQSxRQUM5QixRQUFRLE1BQU0sS0FBSyxNQUFNLE9BQU87QUFBQSxRQUNoQyxjQUFjLENBQUMsS0FBYSxpQkFBeUI7QUFDbkQsY0FBSSxLQUFLLE9BQU8sR0FBRyxHQUFHO0FBQ3BCLGlCQUFLLE9BQU8sR0FBRyxFQUFFLFFBQVEsY0FBYyxLQUFLO0FBQzVDLGlCQUFLLGdCQUFnQjtBQUFBLFVBQ3ZCO0FBQUEsUUFDRjtBQUFBLFFBQ0EsVUFBVSxNQUFNLEtBQUssZUFBZTtBQUFBLE1BQ3RDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBTGxsQ0EsaUJBQWUsWUFBMkI7QUFFeEMsUUFBSSxPQUFPLGFBQWEsZUFBZSxTQUFTLE9BQU8sT0FBTztBQUM1RCxZQUFNLFFBQVEsS0FBSztBQUFBLFFBQ2pCLFNBQVMsTUFBTTtBQUFBLFFBQ2YsSUFBSSxRQUFjLENBQUMsWUFBWSxXQUFXLFNBQVMsR0FBRyxDQUFDO0FBQUEsTUFDekQsQ0FBQztBQUFBLElBQ0g7QUFFQSxVQUFNLFlBQVksU0FBUyxlQUFlLGdCQUFnQixLQUFLLFNBQVM7QUFFeEUsVUFBTSxTQUF1QztBQUFBLE1BQzNDLE1BQU0sZUFBQUMsUUFBTztBQUFBLE1BQ2IsUUFBUTtBQUFBLE1BQ1IsaUJBQWlCO0FBQUEsTUFDakIsT0FBTztBQUFBLFFBQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxRQUNuQixPQUFPLE9BQU8sY0FBYztBQUFBLFFBQzVCLFFBQVEsT0FBTyxlQUFlO0FBQUEsUUFDOUIsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUMzQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPO0FBQUEsUUFDTCxpQkFBaUI7QUFBQSxNQUNuQjtBQUFBLE1BQ0EsT0FBTyxDQUFDLFdBQVcsWUFBWSxTQUFTO0FBQUEsSUFDMUM7QUFFQSxVQUFNLE9BQU8sSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUduQyxTQUFLLE9BQU8sS0FBSyxTQUFTLE1BQU07QUFDOUIsWUFBTSxTQUFTLEtBQUs7QUFDcEIsVUFBSSxRQUFRO0FBQ1YsZUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxZQUFFLGVBQWU7QUFBQSxRQUNuQixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0YsQ0FBQztBQUFBLEVBQ0g7QUFFQSxPQUFLLFVBQVU7IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
