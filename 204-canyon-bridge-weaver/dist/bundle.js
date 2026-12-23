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

  // ../tmp/pf-build-phaser-shim-Hhb5U5/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Hhb5U5/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/platform.ts
  var SAVE_KEY = "canyon_bridge_weaver_save_v1";
  var memoryStore = /* @__PURE__ */ new Map();
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highestUnlocked: 1,
    starsPerLevel: {},
    bestScore: 0,
    muted: false
  };
  function sanitizeSave(raw) {
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const obj = raw;
    const starsRaw = obj.starsPerLevel && typeof obj.starsPerLevel === "object" ? obj.starsPerLevel : {};
    const starsPerLevel = {};
    for (const [k, v] of Object.entries(starsRaw)) {
      const idx = Number(k);
      if (Number.isInteger(idx) && Number.isFinite(v)) {
        starsPerLevel[idx] = Math.max(0, Math.min(3, Number(v)));
      }
    }
    return {
      schemaVersion: 1,
      highestUnlocked: Number.isFinite(obj.highestUnlocked) ? Math.max(1, Math.min(6, Math.floor(Number(obj.highestUnlocked)))) : 1,
      starsPerLevel,
      bestScore: Number.isFinite(obj.bestScore) ? Math.max(0, Math.floor(Number(obj.bestScore))) : 0,
      muted: Boolean(obj.muted)
    };
  }
  async function loadSave() {
    const storage = window.pillowfort?.storage;
    if (storage?.get) {
      try {
        const result = await Promise.race([
          storage.get(SAVE_KEY, null),
          new Promise((resolve) => setTimeout(() => resolve(null), 600))
        ]);
        return sanitizeSave(result);
      } catch {
        return structuredClone(DEFAULT_SAVE);
      }
    }
    try {
      const raw = window.localStorage.getItem(SAVE_KEY);
      if (raw) return sanitizeSave(JSON.parse(raw));
    } catch {
      const mem = memoryStore.get(SAVE_KEY);
      if (mem) return sanitizeSave(mem);
    }
    return structuredClone(DEFAULT_SAVE);
  }
  function writeSave(data) {
    const clean = sanitizeSave(data);
    memoryStore.set(SAVE_KEY, clean);
    const storage = window.pillowfort?.storage;
    if (storage?.set) {
      storage.set(SAVE_KEY, clean).catch(() => {
      });
      return;
    }
    try {
      window.localStorage.setItem(SAVE_KEY, JSON.stringify(clean));
    } catch {
    }
  }
  function registerAutoSave(getter) {
    const storage = window.pillowfort?.storage;
    if (storage?.onAutoSave) {
      return storage.onAutoSave(() => ({ [SAVE_KEY]: sanitizeSave(getter()) }), {
        intervalMs: 12e3
      });
    }
    return () => {
    };
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    fontsReady = false;
    saveData;
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      const bg = this.add.rectangle(width / 2, height / 2, width, height, 1449272);
      bg.setOrigin(0.5);
      const barW = Math.min(360, width * 0.6);
      const barBg = this.add.rectangle(width / 2, height / 2, barW, 18, 2503257).setOrigin(0.5);
      barBg.setStrokeStyle(2, 16038210, 0.7);
      const barFill = this.add.rectangle(width / 2 - barW / 2 + 3, height / 2, 4, 12, 16038210).setOrigin(0, 0.5);
      this.load.on("progress", (val) => {
        barFill.width = Math.max(4, (barW - 6) * val);
      });
      this.load.image("canyon_sky", "assets/backgrounds/canyon_sky.png");
      this.load.image("canyon_mid", "assets/backgrounds/canyon_mid.png");
      this.load.image("cliff_ledge", "assets/sprites/cliff_ledge.png");
      this.load.image("weaver", "assets/sprites/weaver.png");
      this.load.image("lantern_cart", "assets/sprites/lantern_cart.png");
      this.load.image("rescue_bird", "assets/sprites/rescue_bird.png");
      this.load.spritesheet("plank_tiles", "assets/sprites/plank_tiles_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("weaver_walk", "assets/sprites/weaver_walk_8x4.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("rescue_bird_fly", "assets/sprites/rescue_bird_fly_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.audio("bgm_twilight", "assets/audio/bgm_twilight.mp3");
      this.load.audio("sfx_pick", "assets/audio/sfx_pick.wav");
      this.load.audio("sfx_place", "assets/audio/sfx_place.wav");
      this.load.audio("sfx_remove", "assets/audio/sfx_remove.wav");
      this.load.audio("sfx_click", "assets/audio/sfx_click.wav");
      this.load.audio("sfx_cart_roll", "assets/audio/sfx_cart_roll.wav");
      this.load.audio("sfx_collapse", "assets/audio/sfx_collapse.wav");
      this.load.audio("sfx_bird_rescue", "assets/audio/sfx_bird_rescue.wav");
      this.load.audio("sfx_hint", "assets/audio/sfx_hint.wav");
      this.load.audio("sfx_success", "assets/audio/sfx_success.wav");
    }
    create() {
      if (!this.textures.exists("glow_orb")) {
        const cTex = this.textures.createCanvas("glow_orb", 64, 64);
        if (cTex) {
          const ctx = cTex.getContext();
          const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
          grad.addColorStop(0, "rgba(255, 240, 185, 1)");
          grad.addColorStop(0.45, "rgba(255, 200, 95, 0.55)");
          grad.addColorStop(1, "rgba(255, 180, 60, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 64, 64);
          cTex.refresh();
        }
      }
      if (!this.anims.exists("weaver-walk")) {
        this.anims.create({
          key: "weaver-walk",
          frames: this.anims.generateFrameNumbers("weaver_walk", { start: 2, end: 17 }),
          frameRate: 12,
          repeat: -1
        });
      }
      if (!this.anims.exists("bird-fly")) {
        this.anims.create({
          key: "bird-fly",
          frames: this.anims.generateFrameNumbers("rescue_bird_fly", { start: 2, end: 21 }),
          frameRate: 12,
          repeat: -1
        });
      }
      const fontPromise = document.fonts?.load ? Promise.race([
        Promise.all([
          document.fonts.load("48px LilitaOne"),
          document.fonts.load("18px VarelaRound")
        ]).then(() => document.fonts.ready),
        new Promise((r) => setTimeout(r, 700))
      ]) : Promise.resolve();
      Promise.all([fontPromise, loadSave()]).then(([, save]) => {
        this.fontsReady = true;
        this.saveData = save;
        this.registry.set("saveData", save);
        this.scene.start("TitleScene");
      });
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/audio.ts
  var AudioManager = class {
    scene;
    bgm;
    unlocked = false;
    muted = false;
    constructor(scene, muted = false) {
      this.scene = scene;
      this.muted = muted;
    }
    unlockAndStartBgm() {
      if (this.unlocked) {
        if (!this.muted && this.bgm && !this.bgm.isPlaying) {
          this.bgm.play();
        }
        return;
      }
      this.unlocked = true;
      try {
        const ctx = this.scene.sound.context;
        if (ctx && ctx.state === "suspended") {
          ctx.resume().catch(() => {
          });
        }
      } catch {
      }
      if (this.scene.cache.audio.exists("bgm_twilight")) {
        const existing = this.scene.sound.get("bgm_twilight");
        this.bgm = existing ?? this.scene.sound.add("bgm_twilight", {
          loop: true,
          volume: 0.34
        });
        if (!this.muted && !this.bgm.isPlaying) {
          this.bgm.play();
        }
      }
    }
    play(key, volume = 0.65) {
      if (this.muted) return;
      if (!this.scene.cache.audio.exists(key)) return;
      try {
        this.scene.sound.play(key, { volume });
      } catch {
      }
    }
    toggleMute() {
      this.muted = !this.muted;
      if (this.bgm) {
        if (this.muted) {
          this.bgm.pause();
        } else if (this.bgm.isPaused) {
          this.bgm.resume();
        } else {
          this.bgm.play();
        }
      }
      return this.muted;
    }
    setMuted(mute) {
      this.muted = mute;
      if (this.bgm) {
        if (this.muted && this.bgm.isPlaying) {
          this.bgm.pause();
        } else if (!this.muted && this.unlocked && !this.bgm.isPlaying) {
          if (this.bgm.isPaused) this.bgm.resume();
          else this.bgm.play();
        }
      }
    }
  };

  // src/scenes/TitleScene.ts
  var TitleScene = class extends import_phaser2.default.Scene {
    sky;
    mesas;
    leftCliff;
    rightCliff;
    bridgeGfx;
    samplePlanks = [];
    weaver;
    cart;
    bird;
    lanternGlows = [];
    fireflies = [];
    uiContainer;
    titlePlate;
    titleText;
    subtitleText;
    playBtnContainer;
    playBtnBg;
    playBtnText;
    progressText;
    audio;
    starting = false;
    elapsed = 0;
    constructor() {
      super({ key: "TitleScene" });
    }
    create() {
      this.starting = false;
      this.elapsed = 0;
      this.samplePlanks = [];
      this.lanternGlows = [];
      this.fireflies = [];
      const save = this.registry.get("saveData") ?? structuredClone(DEFAULT_SAVE);
      this.audio = new AudioManager(this, save.muted);
      this.registry.set("audioManager", this.audio);
      this.sky = this.add.image(0, 0, "canyon_sky").setOrigin(0.5, 0.5).setDepth(0);
      this.mesas = this.add.tileSprite(0, 0, 2048, 1024, "canyon_mid").setOrigin(0.5, 1).setDepth(1);
      this.bridgeGfx = this.add.graphics().setDepth(3);
      const previewSeq = [0, 1, 0, 1, 0, 1];
      for (let i = 0; i < previewSeq.length; i++) {
        const p = this.add.image(0, 0, "plank_tiles", previewSeq[i]).setOrigin(0.5, 0.5).setDepth(4);
        this.samplePlanks.push(p);
      }
      this.leftCliff = this.add.image(0, 0, "cliff_ledge").setOrigin(0.5, 0.5).setDepth(5);
      this.rightCliff = this.add.image(0, 0, "cliff_ledge").setOrigin(0.5, 0.5).setFlipX(true).setDepth(5);
      for (let i = 0; i < 2; i++) {
        const g = this.add.image(0, 0, "glow_orb").setBlendMode(import_phaser2.default.BlendModes.ADD).setAlpha(0.7).setDepth(6);
        this.lanternGlows.push(g);
      }
      this.cart = this.add.image(0, 0, "lantern_cart").setOrigin(0.5, 0.96).setDepth(6);
      this.weaver = this.add.sprite(0, 0, "weaver").setOrigin(0.5, 0.96).setDepth(7);
      this.bird = this.add.sprite(0, 0, "rescue_bird_fly", 2).setOrigin(0.5, 0.5).setDepth(8);
      this.bird.play("bird-fly");
      for (let i = 0; i < 16; i++) {
        const sp = this.add.image(0, 0, "glow_orb").setBlendMode(import_phaser2.default.BlendModes.ADD).setDepth(9);
        this.fireflies.push({
          sprite: sp,
          baseX: Math.random(),
          baseY: 0.15 + Math.random() * 0.65,
          phase: Math.random() * Math.PI * 2,
          speed: 0.6 + Math.random() * 1.1
        });
      }
      this.uiContainer = this.add.container(0, 0).setDepth(20);
      this.titlePlate = this.add.graphics();
      this.titleText = this.add.text(0, 0, "Canyon Bridge Weaver", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "52px",
        color: "#fff6dc",
        stroke: "#241b3d",
        strokeThickness: 8,
        shadow: { offsetX: 0, offsetY: 5, color: "#151029", blur: 6, fill: true }
      }).setOrigin(0.5);
      this.subtitleText = this.add.text(0, 0, "Match the pattern to guide the lantern caravan!", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "20px",
        color: "#ffe29c",
        stroke: "#1e1938",
        strokeThickness: 4
      }).setOrigin(0.5);
      const totalStars = Object.values(save.starsPerLevel).reduce((a, b) => a + b, 0);
      const progMsg = totalStars > 0 ? `\u2605 ${totalStars} / 18 Stars Earned   \u2022   Best Score: ${save.bestScore}` : "6 Pattern Spans  \u2022  AB, AAB, ABC & Growing Patterns";
      this.progressText = this.add.text(0, 0, progMsg, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#d6e4ff",
        stroke: "#161b33",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.playBtnContainer = this.add.container(0, 0);
      this.playBtnBg = this.add.graphics();
      this.playBtnText = this.add.text(0, 0, "PLAY", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "34px",
        color: "#2a1808",
        stroke: "#ffeec2",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.playBtnContainer.add([this.playBtnBg, this.playBtnText]);
      this.drawPlayButton(false);
      const hitArea = new import_phaser2.default.Geom.Rectangle(-115, -34, 230, 68);
      this.playBtnContainer.setInteractive(hitArea, import_phaser2.default.Geom.Rectangle.Contains);
      this.playBtnContainer.input.cursor = "pointer";
      this.playBtnContainer.on("pointerover", () => {
        this.drawPlayButton(true);
        this.tweens.add({ targets: this.playBtnContainer, scale: 1.06, duration: 110, ease: "Back.Out" });
      });
      this.playBtnContainer.on("pointerout", () => {
        this.drawPlayButton(false);
        this.tweens.add({ targets: this.playBtnContainer, scale: 1, duration: 110 });
      });
      this.playBtnContainer.on("pointerdown", () => {
        this.startGame();
      });
      this.uiContainer.add([this.titlePlate, this.titleText, this.subtitleText, this.playBtnContainer, this.progressText]);
      this.input.keyboard?.on("keydown-ENTER", () => this.startGame());
      this.input.keyboard?.on("keydown-SPACE", () => this.startGame());
      this.layout();
      this.scale.on("resize", this.layout, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.layout, this);
      });
      this.syncHandle();
    }
    drawPlayButton(hover) {
      this.playBtnBg.clear();
      const w = 220;
      const h = 64;
      this.playBtnBg.fillStyle(1446441, 0.55);
      this.playBtnBg.fillRoundedRect(-w / 2, -h / 2 + 6, w, h, 20);
      this.playBtnBg.fillStyle(hover ? 16765286 : 16038210, 1);
      this.playBtnBg.fillRoundedRect(-w / 2, -h / 2, w, h, 20);
      this.playBtnBg.lineStyle(4, hover ? 16775132 : 16770206, 1);
      this.playBtnBg.strokeRoundedRect(-w / 2 + 3, -h / 2 + 3, w - 6, h - 6, 17);
    }
    startGame() {
      if (this.starting) return;
      this.starting = true;
      this.audio.unlockAndStartBgm();
      this.audio.play("sfx_click", 0.7);
      this.scene.start("GameScene", { levelIndex: 0, score: 0 });
    }
    layout() {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 480 || w < 700;
      const skyScale = Math.max(w / 2048, h / 1024);
      this.sky.setPosition(w / 2, h / 2).setScale(skyScale);
      const mesaScale = Math.max(w / 2048, h * 0.55 / 1024);
      this.mesas.setPosition(w / 2, h + 10).setSize(w / mesaScale, 1024).setScale(mesaScale);
      const cliffScale = import_phaser2.default.Math.Clamp(h / 720, 0.45, 0.92);
      const bridgeY = h * (compact ? 0.76 : 0.72);
      const cliffOffsetX = Math.max(70, w * 0.11);
      this.leftCliff.setPosition(cliffOffsetX, bridgeY + 18 * cliffScale).setScale(cliffScale);
      this.rightCliff.setPosition(w - cliffOffsetX, bridgeY + 18 * cliffScale).setScale(cliffScale);
      this.lanternGlows[0].setPosition(cliffOffsetX + 95 * cliffScale, bridgeY - 92 * cliffScale).setScale(1.8 * cliffScale);
      this.lanternGlows[1].setPosition(w - cliffOffsetX - 95 * cliffScale, bridgeY - 92 * cliffScale).setScale(1.8 * cliffScale);
      const spanLeft = cliffOffsetX + 95 * cliffScale;
      const spanRight = w - cliffOffsetX - 95 * cliffScale;
      const spanW = Math.max(160, spanRight - spanLeft);
      const plankCount = this.samplePlanks.length;
      const plankDisplaySize = Math.min(spanW / plankCount * 0.82, compact ? 44 : 64);
      for (let i = 0; i < plankCount; i++) {
        const t = (i + 0.5) / plankCount;
        const px = spanLeft + t * spanW;
        const sag = Math.sin(t * Math.PI) * (compact ? 12 : 20);
        this.samplePlanks[i].setPosition(px, bridgeY + sag).setScale(plankDisplaySize / 256);
      }
      const charScale = import_phaser2.default.Math.Clamp(h / 720, 0.42, 0.78) * 0.52;
      this.cart.setPosition(spanLeft + spanW * 0.25, bridgeY + 2).setScale(charScale * 0.92);
      this.weaver.setPosition(spanLeft + spanW * 0.58, bridgeY + 2).setScale(charScale * 0.85);
      this.bird.setScale(charScale * 0.5);
      this.uiContainer.setPosition(w / 2, h * (compact ? 0.32 : 0.34));
      const titleSize = compact ? Math.min(36, Math.floor(w * 0.065)) : Math.min(58, Math.floor(w * 0.058));
      const subSize = compact ? 15 : 21;
      this.titleText.setFontSize(`${titleSize}px`).setPosition(0, compact ? -54 : -78);
      this.subtitleText.setFontSize(`${subSize}px`).setPosition(0, compact ? -14 : -22);
      this.playBtnContainer.setPosition(0, compact ? 38 : 48).setScale(compact ? 0.84 : 1);
      this.progressText.setFontSize(compact ? "13px" : "15px").setPosition(0, compact ? 84 : 106);
      this.titlePlate.clear();
      const plateW = Math.min(w - 32, Math.max(this.titleText.width + 64, this.subtitleText.width + 52));
      const plateH = compact ? 92 : 124;
      this.titlePlate.fillStyle(1778503, 0.78);
      this.titlePlate.fillRoundedRect(-plateW / 2, compact ? -84 : -118, plateW, plateH, 22);
      this.titlePlate.lineStyle(3, 16038210, 0.72);
      this.titlePlate.strokeRoundedRect(-plateW / 2, compact ? -84 : -118, plateW, plateH, 22);
      this.drawBridgeRopes(spanLeft, spanRight, bridgeY, compact ? 12 : 20);
    }
    drawBridgeRopes(leftX, rightX, baseY, sagMax) {
      this.bridgeGfx.clear();
      const steps = 24;
      const sway = Math.sin(this.elapsed * 1.4) * 3;
      this.bridgeGfx.lineStyle(6, 7031339, 1);
      this.bridgeGfx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = import_phaser2.default.Math.Linear(leftX, rightX, t);
        const y = baseY + Math.sin(t * Math.PI) * (sagMax + sway) + 12;
        if (i === 0) this.bridgeGfx.moveTo(x, y);
        else this.bridgeGfx.lineTo(x, y);
      }
      this.bridgeGfx.strokePath();
      this.bridgeGfx.lineStyle(4, 13081187, 0.9);
      this.bridgeGfx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = import_phaser2.default.Math.Linear(leftX, rightX, t);
        const y = baseY - 46 + Math.sin(t * Math.PI) * (sagMax * 1.2 + sway);
        if (i === 0) this.bridgeGfx.moveTo(x, y);
        else this.bridgeGfx.lineTo(x, y);
      }
      this.bridgeGfx.strokePath();
    }
    syncHandle() {
      if (window.game) {
        window.game.state.screen = "title";
        window.game.state.level = 1;
      }
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.elapsed += dt;
      this.mesas.tilePositionX += dt * 8;
      const w = this.scale.width;
      const h = this.scale.height;
      const birdX = this.elapsed * 55 % (w + 180) - 90;
      const birdY = h * 0.16 + Math.sin(this.elapsed * 2.2) * 14;
      this.bird.setPosition(birdX, birdY);
      const pulse = 0.62 + Math.sin(this.elapsed * 3.1) * 0.14;
      for (const g of this.lanternGlows) {
        g.setAlpha(pulse);
      }
      for (const f of this.fireflies) {
        const fx = f.baseX * w + Math.sin(this.elapsed * f.speed + f.phase) * 28;
        const fy = f.baseY * h + Math.cos(this.elapsed * f.speed * 0.8 + f.phase) * 18;
        const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(this.elapsed * 2.5 + f.phase));
        f.sprite.setPosition(fx, fy).setAlpha(alpha).setScale(0.2 + alpha * 0.18);
      }
    }
  };

  // src/scenes/GameScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var TILES = {
    0: {
      id: 0,
      name: "Amber Sun",
      shapeName: "Circle",
      shortLabel: "Circle",
      colorHex: "#f4b942",
      colorInt: 16038210,
      glowInt: 16769674,
      frame: 0
    },
    1: {
      id: 1,
      name: "Sky Peak",
      shapeName: "Triangle",
      shortLabel: "Triangle",
      colorHex: "#5cb3e8",
      colorInt: 6075368,
      glowInt: 11066623,
      frame: 1
    },
    2: {
      id: 2,
      name: "Coral Frame",
      shapeName: "Square",
      shortLabel: "Square",
      colorHex: "#e86f58",
      colorInt: 15232856,
      glowInt: 16757665,
      frame: 2
    },
    3: {
      id: 3,
      name: "Mint Leaf",
      shapeName: "Diamond",
      shortLabel: "Diamond",
      colorHex: "#5ec99a",
      colorInt: 6211994,
      glowInt: 11465428,
      frame: 3
    }
  };
  var LEVELS = [
    {
      id: 1,
      title: "Twilight Crossing",
      patternLabel: "AB Pattern",
      ruleType: "repeating",
      coreLength: 2,
      sequence: [0, 1, 0, 1, 0, 1],
      gaps: [3, 5],
      palette: [0, 1],
      hintText: "Core unit: Circle, Triangle \u2014 repeat AB!"
    },
    {
      id: 2,
      title: "Amber Twins",
      patternLabel: "AAB Pattern",
      ruleType: "repeating",
      coreLength: 3,
      sequence: [0, 0, 1, 0, 0, 1, 0, 0, 1],
      gaps: [4, 5, 8],
      palette: [0, 1],
      hintText: "Two Circles, then one Triangle \u2014 AAB!"
    },
    {
      id: 3,
      title: "Lantern Trio",
      patternLabel: "ABC Pattern",
      ruleType: "repeating",
      coreLength: 3,
      sequence: [0, 1, 2, 0, 1, 2, 0, 1, 2],
      gaps: [4, 6, 8],
      palette: [0, 1, 2],
      hintText: "Circle, Triangle, Square \u2014 repeat ABC!"
    },
    {
      id: 4,
      title: "Twin Echoes",
      patternLabel: "AABB Pattern",
      ruleType: "repeating",
      coreLength: 4,
      sequence: [2, 2, 3, 3, 2, 2, 3, 3],
      gaps: [3, 5, 7],
      palette: [0, 1, 2, 3],
      hintText: "Two Squares, then two Diamonds \u2014 AABB!"
    },
    {
      id: 5,
      title: "Canyon Rhythm",
      patternLabel: "ABBC Pattern",
      ruleType: "repeating",
      coreLength: 4,
      sequence: [0, 1, 1, 3, 0, 1, 1, 3],
      gaps: [2, 5, 7],
      palette: [0, 1, 2, 3],
      hintText: "Circle, two Triangles, Diamond \u2014 ABBC!"
    },
    {
      id: 6,
      title: "Growing Trail",
      patternLabel: "Growing Pattern",
      ruleType: "growing",
      coreLength: 2,
      sequence: [0, 1, 0, 1, 1, 0, 1, 1, 1],
      gaps: [4, 7, 8],
      palette: [0, 1, 2, 3],
      hintText: "Add one more Triangle after each Circle: 1, 2, 3!"
    }
  ];

  // src/scenes/GameScene.ts
  var GameScene = class extends import_phaser3.default.Scene {
    levelIndex = 0;
    levelDef;
    score = 0;
    mistakesOnLevel = 0;
    phase = "playing";
    saveData;
    audio;
    unsubAutoSave;
    // World display objects
    sky;
    mesas;
    leftCliff;
    rightCliff;
    lanternGlows = [];
    bridgeGfx;
    hintGfx;
    selectRingGfx;
    slots = [];
    selectedGapIndex = -1;
    selectedTile = 0;
    hintVisible = false;
    // Characters
    weaver;
    weaverTargetX = 0;
    weaverWalking = false;
    cart;
    cartLanternGlow;
    bird;
    // Fireflies & toast
    fireflies = [];
    bannerContainer;
    bannerBg;
    bannerText;
    // HUD
    hudTopLeft;
    hudTopLeftBg;
    hudLevelLabel;
    hudPatternLabel;
    hudTopRight;
    hudScoreBg;
    hudScoreText;
    hintBtn;
    hintBtnBg;
    hintBtnText;
    muteBtn;
    muteBtnBg;
    muteBtnText;
    // Bottom Satchel Dock
    dockContainer;
    dockBg;
    paletteButtons = [];
    sendBtn;
    sendBtnBg;
    sendBtnText;
    hintRibbon;
    hintRibbonBg;
    hintRibbonText;
    // Level Clear overlay (in-canvas)
    clearOverlay;
    // Bridge geometry cache
    spanLeft = 180;
    spanRight = 1100;
    bridgeY = 440;
    bridgeSag = 20;
    plankSize = 72;
    charScale = 0.45;
    elapsed = 0;
    // Input
    cursors;
    keyA;
    keyD;
    gamepadCooldown = 0;
    isCoarsePointer = false;
    constructor() {
      super({ key: "GameScene" });
    }
    init(data) {
      this.levelIndex = import_phaser3.default.Math.Clamp(data?.levelIndex ?? 0, 0, LEVELS.length - 1);
      this.score = data?.score ?? 0;
      this.levelDef = LEVELS[this.levelIndex];
      this.mistakesOnLevel = 0;
      this.phase = "playing";
      this.hintVisible = false;
      this.selectedTile = this.levelDef.palette[0] ?? 0;
      this.selectedGapIndex = this.levelDef.gaps[0] ?? -1;
      this.elapsed = 0;
      this.weaverWalking = false;
      this.clearOverlay = void 0;
      this.isCoarsePointer = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
    }
    create() {
      this.slots = [];
      this.lanternGlows = [];
      this.fireflies = [];
      this.paletteButtons = [];
      this.saveData = this.registry.get("saveData") ?? structuredClone(DEFAULT_SAVE);
      this.audio = this.registry.get("audioManager") ?? new AudioManager(this, this.saveData.muted);
      this.registry.set("audioManager", this.audio);
      this.unsubAutoSave = registerAutoSave(() => this.saveData);
      this.sky = this.add.image(0, 0, "canyon_sky").setOrigin(0.5).setDepth(0);
      this.mesas = this.add.tileSprite(0, 0, 2048, 1024, "canyon_mid").setOrigin(0.5, 1).setDepth(1);
      this.bridgeGfx = this.add.graphics().setDepth(3);
      this.hintGfx = this.add.graphics().setDepth(5);
      this.selectRingGfx = this.add.graphics().setDepth(8);
      this.leftCliff = this.add.image(0, 0, "cliff_ledge").setOrigin(0.5).setDepth(6);
      this.rightCliff = this.add.image(0, 0, "cliff_ledge").setOrigin(0.5).setFlipX(true).setDepth(6);
      for (let i = 0; i < 2; i++) {
        this.lanternGlows.push(
          this.add.image(0, 0, "glow_orb").setBlendMode(import_phaser3.default.BlendModes.ADD).setAlpha(0.65).setDepth(7)
        );
      }
      this.buildSlots();
      this.cart = this.add.image(0, 0, "lantern_cart").setOrigin(0.5, 0.94).setDepth(10);
      this.cartLanternGlow = this.add.image(0, 0, "glow_orb").setBlendMode(import_phaser3.default.BlendModes.ADD).setAlpha(0.55).setDepth(9);
      this.weaver = this.add.sprite(0, 0, "weaver").setOrigin(0.5, 0.96).setDepth(11);
      this.bird = this.add.sprite(-200, -200, "rescue_bird_fly", 2).setOrigin(0.5).setDepth(14).setVisible(false);
      for (let i = 0; i < 14; i++) {
        const sp = this.add.image(0, 0, "glow_orb").setBlendMode(import_phaser3.default.BlendModes.ADD).setDepth(12);
        this.fireflies.push({
          sp,
          bx: Math.random(),
          by: 0.14 + Math.random() * 0.56,
          phase: Math.random() * Math.PI * 2,
          spd: 0.6 + Math.random() * 0.9
        });
      }
      this.buildHud();
      this.buildDock();
      this.buildBanner();
      this.bindKeyboard();
      this.layout();
      this.placeWeaverAtSlot(this.selectedGapIndex >= 0 ? this.selectedGapIndex : 0, true);
      this.resetCartPosition();
      this.scale.on("resize", this.layout, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.layout, this);
        this.unsubAutoSave?.();
      });
      this.syncHandle();
      if (window.game) {
        window.game.startLevel = (idx) => {
          this.scene.start("GameScene", { levelIndex: import_phaser3.default.Math.Clamp(idx, 0, LEVELS.length - 1), score: this.score });
        };
        window.game.placeTile = (gapIndex, tileType) => {
          this.placeTileInGap(gapIndex, tileType);
        };
        window.game.sendCaravan = () => {
          this.trySendCaravan();
        };
      }
    }
    buildSlots() {
      const gapSet = new Set(this.levelDef.gaps);
      for (let i = 0; i < this.levelDef.sequence.length; i++) {
        const expected = this.levelDef.sequence[i];
        const isGap = gapSet.has(i);
        const slot = {
          index: i,
          isGap,
          expected,
          placed: isGap ? null : expected,
          x: 0,
          y: 0
        };
        if (!isGap) {
          slot.sprite = this.add.image(0, 0, "plank_tiles", expected).setOrigin(0.5).setDepth(7);
          slot.pinDot = this.add.circle(0, 0, 4, 3877406, 0.85).setStrokeStyle(1.5, 16038210, 0.9).setDepth(8);
        } else {
          slot.slotFrame = this.add.graphics().setDepth(6);
          slot.questionMark = this.add.text(0, 0, "?", {
            fontFamily: "LilitaOne, sans-serif",
            fontSize: "32px",
            color: "#ffe29c",
            stroke: "#1b2347",
            strokeThickness: 5
          }).setOrigin(0.5).setDepth(7);
          slot.hitZone = this.add.zone(0, 0, 72, 72).setOrigin(0.5).setInteractive({ useHandCursor: true }).setDepth(13);
          slot.hitZone.on("pointerdown", () => this.onGapClicked(i));
        }
        this.slots.push(slot);
      }
    }
    buildHud() {
      this.hudTopLeft = this.add.container(0, 0).setDepth(30);
      this.hudTopLeftBg = this.add.graphics();
      this.hudLevelLabel = this.add.text(0, -10, `Span ${this.levelDef.id} / ${LEVELS.length}  \u2022  ${this.levelDef.title}`, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#fff6dc",
        stroke: "#1b1633",
        strokeThickness: 4
      }).setOrigin(0, 0.5);
      this.hudPatternLabel = this.add.text(0, 12, `${this.levelDef.patternLabel}`, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#ffd166"
      }).setOrigin(0, 0.5);
      this.hudTopLeft.add([this.hudTopLeftBg, this.hudLevelLabel, this.hudPatternLabel]);
      this.hudTopLeft.setScrollFactor(0, 0, true);
      this.hudTopRight = this.add.container(0, 0).setDepth(30);
      this.hudScoreBg = this.add.graphics();
      this.hudScoreText = this.add.text(0, 0, `\u2605 ${this.score}`, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#ffe29c",
        stroke: "#1b1633",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.hintBtn = this.add.container(0, 0);
      this.hintBtnBg = this.add.graphics();
      this.hintBtnText = this.add.text(0, 0, "Hint", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#fff6dc"
      }).setOrigin(0.5);
      this.hintBtn.add([this.hintBtnBg, this.hintBtnText]);
      this.hintBtn.setInteractive(new import_phaser3.default.Geom.Rectangle(-40, -22, 80, 44), import_phaser3.default.Geom.Rectangle.Contains);
      this.hintBtn.input.cursor = "pointer";
      this.hintBtn.on("pointerdown", () => this.toggleHint());
      this.muteBtn = this.add.container(0, 0);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, this.audio.muted ? "SFX Off" : "SFX On", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#d6e4ff"
      }).setOrigin(0.5);
      this.muteBtn.add([this.muteBtnBg, this.muteBtnText]);
      this.muteBtn.setInteractive(new import_phaser3.default.Geom.Rectangle(-38, -22, 76, 44), import_phaser3.default.Geom.Rectangle.Contains);
      this.muteBtn.input.cursor = "pointer";
      this.muteBtn.on("pointerdown", () => {
        const m = this.audio.toggleMute();
        this.saveData.muted = m;
        writeSave(this.saveData);
        this.muteBtnText.setText(m ? "SFX Off" : "SFX On");
        this.drawHudChrome();
      });
      this.hudTopRight.add([this.hudScoreBg, this.hudScoreText, this.hintBtn, this.muteBtn]);
      this.hudTopRight.setScrollFactor(0, 0, true);
      this.hintRibbon = this.add.container(0, 0).setDepth(29).setVisible(false);
      this.hintRibbonBg = this.add.graphics();
      this.hintRibbonText = this.add.text(0, 0, this.levelDef.hintText, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "16px",
        color: "#fff6dc",
        stroke: "#1b1633",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.hintRibbon.add([this.hintRibbonBg, this.hintRibbonText]);
      this.hintRibbon.setScrollFactor(0, 0, true);
    }
    buildDock() {
      this.dockContainer = this.add.container(0, 0).setDepth(30);
      this.dockBg = this.add.graphics();
      this.dockContainer.add(this.dockBg);
      for (let i = 0; i < this.levelDef.palette.length; i++) {
        const tileType = this.levelDef.palette[i];
        const meta = TILES[tileType];
        const container = this.add.container(0, 0);
        const bg = this.add.graphics();
        const icon = this.add.image(0, -8, "plank_tiles", meta.frame).setOrigin(0.5);
        const label = this.add.text(0, 26, meta.shortLabel, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "13px",
          color: "#fff6dc",
          stroke: "#181c36",
          strokeThickness: 3
        }).setOrigin(0.5);
        const children = [bg, icon, label];
        let keyBadge;
        if (!this.isCoarsePointer) {
          keyBadge = this.add.text(-26, -28, `${i + 1}`, {
            fontFamily: "LilitaOne, sans-serif",
            fontSize: "13px",
            color: "#ffd166",
            stroke: "#181c36",
            strokeThickness: 3
          }).setOrigin(0.5);
          children.push(keyBadge);
        }
        container.add(children);
        container.setInteractive(new import_phaser3.default.Geom.Rectangle(-38, -38, 76, 76), import_phaser3.default.Geom.Rectangle.Contains);
        container.input.cursor = "pointer";
        container.on("pointerdown", () => this.onPaletteTileClicked(tileType));
        this.dockContainer.add(container);
        this.paletteButtons.push({ tile: tileType, container, bg, icon, label, keyBadge });
      }
      this.sendBtn = this.add.container(0, 0);
      this.sendBtnBg = this.add.graphics();
      this.sendBtnText = this.add.text(0, 0, "Send Cart", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "22px",
        color: "#2a1808"
      }).setOrigin(0.5);
      this.sendBtn.add([this.sendBtnBg, this.sendBtnText]);
      this.sendBtn.setInteractive(new import_phaser3.default.Geom.Rectangle(-74, -28, 148, 56), import_phaser3.default.Geom.Rectangle.Contains);
      this.sendBtn.input.cursor = "pointer";
      this.sendBtn.on("pointerdown", () => this.trySendCaravan());
      this.dockContainer.add(this.sendBtn);
      this.dockContainer.setScrollFactor(0, 0, true);
    }
    buildBanner() {
      this.bannerContainer = this.add.container(0, 0).setDepth(35).setAlpha(0);
      this.bannerBg = this.add.graphics();
      this.bannerText = this.add.text(0, 0, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "22px",
        color: "#fff6dc",
        stroke: "#1e1636",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.bannerContainer.add([this.bannerBg, this.bannerText]);
      this.bannerContainer.setScrollFactor(0, 0, true);
    }
    bindKeyboard() {
      const kb = this.input.keyboard;
      if (!kb) return;
      this.cursors = kb.createCursorKeys();
      this.keyA = kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.A);
      this.keyD = kb.addKey(import_phaser3.default.Input.Keyboard.KeyCodes.D);
      kb.on("keydown-LEFT", () => this.stepGapSelection(-1));
      kb.on("keydown-RIGHT", () => this.stepGapSelection(1));
      kb.on("keydown-A", () => this.stepGapSelection(-1));
      kb.on("keydown-D", () => this.stepGapSelection(1));
      kb.on("keydown-ONE", () => this.triggerPaletteShortcut(0));
      kb.on("keydown-TWO", () => this.triggerPaletteShortcut(1));
      kb.on("keydown-THREE", () => this.triggerPaletteShortcut(2));
      kb.on("keydown-FOUR", () => this.triggerPaletteShortcut(3));
      kb.on("keydown-SPACE", () => {
        if (this.phase !== "playing") return;
        if (this.allGapsFilled()) {
          this.trySendCaravan();
        } else if (this.selectedGapIndex >= 0) {
          this.placeTileInGap(this.selectedGapIndex, this.selectedTile);
        }
      });
      kb.on("keydown-ENTER", () => {
        if (this.phase === "playing") this.trySendCaravan();
      });
      kb.on("keydown-BACKSPACE", () => {
        if (this.phase === "playing" && this.selectedGapIndex >= 0) {
          this.clearGap(this.selectedGapIndex);
        }
      });
      kb.on("keydown-H", () => this.toggleHint());
      kb.on("keydown-R", () => {
        if (this.phase === "playing") {
          for (const gIdx of this.levelDef.gaps) this.clearGap(gIdx, true);
          this.audio.play("sfx_remove", 0.5);
          this.selectNextEmptyGap();
        }
      });
    }
    triggerPaletteShortcut(palettePos) {
      if (this.phase !== "playing") return;
      const tile = this.levelDef.palette[palettePos];
      if (tile !== void 0) {
        this.onPaletteTileClicked(tile);
      }
    }
    stepGapSelection(dir) {
      if (this.phase !== "playing") return;
      const gaps = this.levelDef.gaps;
      if (gaps.length === 0) return;
      const curPos = gaps.indexOf(this.selectedGapIndex);
      const nextPos = curPos < 0 ? 0 : (curPos + dir + gaps.length) % gaps.length;
      this.selectedGapIndex = gaps[nextPos];
      this.audio.play("sfx_pick", 0.45);
      this.placeWeaverAtSlot(this.selectedGapIndex, false);
      this.syncHandle();
    }
    onGapClicked(slotIndex) {
      if (this.phase !== "playing") return;
      this.audio.unlockAndStartBgm();
      const slot = this.slots[slotIndex];
      if (!slot || !slot.isGap) return;
      if (this.selectedGapIndex === slotIndex && slot.placed !== null) {
        this.clearGap(slotIndex);
        return;
      }
      this.selectedGapIndex = slotIndex;
      this.audio.play("sfx_pick", 0.55);
      this.placeWeaverAtSlot(slotIndex, false);
      this.drawDockChrome();
      this.syncHandle();
    }
    onPaletteTileClicked(tileType) {
      if (this.phase !== "playing") return;
      this.audio.unlockAndStartBgm();
      this.selectedTile = tileType;
      this.drawDockChrome();
      let targetGap = this.selectedGapIndex;
      if (targetGap < 0 || !this.slots[targetGap]?.isGap) {
        targetGap = this.findFirstEmptyGap();
      }
      if (targetGap >= 0) {
        this.placeTileInGap(targetGap, tileType);
      } else {
        this.audio.play("sfx_pick", 0.5);
      }
    }
    placeTileInGap(slotIndex, tileType) {
      if (this.phase !== "playing") return;
      const slot = this.slots[slotIndex];
      if (!slot || !slot.isGap) return;
      slot.placed = tileType;
      if (!slot.sprite) {
        slot.sprite = this.add.image(slot.x, slot.y, "plank_tiles", tileType).setOrigin(0.5).setDepth(7);
      } else {
        slot.sprite.setFrame(tileType).setVisible(true).setAlpha(1).setAngle(0);
      }
      const targetScale = this.plankSize / 256;
      slot.sprite.setPosition(slot.x, slot.y - 14).setScale(targetScale * 0.72);
      this.tweens.add({
        targets: slot.sprite,
        y: slot.y,
        scale: targetScale,
        duration: 180,
        ease: "Back.Out"
      });
      slot.questionMark?.setVisible(false);
      this.audio.play("sfx_place", 0.7);
      this.spawnSparkles(slot.x, slot.y, TILES[tileType].glowInt, 7);
      if (navigator.vibrate) navigator.vibrate(12);
      this.placeWeaverAtSlot(slotIndex, false);
      this.selectNextEmptyGap();
      this.drawDockChrome();
      this.syncHandle();
    }
    clearGap(slotIndex, silent = false) {
      const slot = this.slots[slotIndex];
      if (!slot || !slot.isGap || slot.placed === null) return;
      slot.placed = null;
      slot.sprite?.setVisible(false);
      slot.questionMark?.setVisible(true);
      if (!silent) this.audio.play("sfx_remove", 0.55);
      this.drawDockChrome();
      this.syncHandle();
    }
    findFirstEmptyGap() {
      for (const g of this.levelDef.gaps) {
        if (this.slots[g]?.placed === null) return g;
      }
      return this.levelDef.gaps[0] ?? -1;
    }
    selectNextEmptyGap() {
      for (const g of this.levelDef.gaps) {
        if (this.slots[g]?.placed === null) {
          this.selectedGapIndex = g;
          return;
        }
      }
    }
    allGapsFilled() {
      return this.levelDef.gaps.every((g) => this.slots[g]?.placed !== null);
    }
    toggleHint() {
      this.audio.unlockAndStartBgm();
      this.hintVisible = !this.hintVisible;
      this.hintRibbon.setVisible(this.hintVisible);
      if (this.hintVisible) {
        this.audio.play("sfx_hint", 0.65);
      } else {
        this.audio.play("sfx_click", 0.45);
      }
      this.drawHudChrome();
      this.drawHintBracket();
    }
    showBanner(msg, colorHex = "#fff6dc", durationMs = 2e3) {
      this.tweens.killTweensOf(this.bannerContainer);
      this.bannerText.setText(msg).setColor(colorHex);
      const padX = 28;
      const bw = Math.max(240, this.bannerText.width + padX * 2);
      const bh = 48;
      this.bannerBg.clear();
      this.bannerBg.fillStyle(1778503, 0.92);
      this.bannerBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 18);
      this.bannerBg.lineStyle(3, 16038210, 0.95);
      this.bannerBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 18);
      this.bannerContainer.setAlpha(0).setScale(0.92);
      this.tweens.add({
        targets: this.bannerContainer,
        alpha: 1,
        scale: 1,
        duration: 180,
        ease: "Back.Out",
        onComplete: () => {
          this.time.delayedCall(durationMs, () => {
            this.tweens.add({ targets: this.bannerContainer, alpha: 0, duration: 280 });
          });
        }
      });
    }
    trySendCaravan() {
      if (this.phase !== "playing") return;
      this.audio.unlockAndStartBgm();
      if (!this.allGapsFilled()) {
        this.audio.play("sfx_click", 0.5);
        this.showBanner("Fill all the bridge gaps first!", "#ffd166", 1600);
        this.selectNextEmptyGap();
        return;
      }
      this.phase = "testing";
      this.audio.play("sfx_cart_roll", 0.65);
      this.drawDockChrome();
      this.syncHandle();
      this.weaverTargetX = this.spanRight + 26;
      this.weaverWalking = true;
      this.weaver.setFlipX(false);
      this.weaver.play("weaver-walk", true);
      let firstWrongIdx = -1;
      for (let i = 0; i < this.slots.length; i++) {
        if (this.slots[i].placed !== this.slots[i].expected) {
          firstWrongIdx = i;
          break;
        }
      }
      this.rollCartStep(0, firstWrongIdx);
    }
    rollCartStep(slotIdx, firstWrongIdx) {
      if (this.phase !== "testing") return;
      if (slotIdx >= this.slots.length) {
        this.tweens.add({
          targets: this.cart,
          x: this.spanRight + 48,
          y: this.bridgeY - 4,
          angle: 0,
          duration: 420,
          ease: "Sine.Out",
          onComplete: () => this.onLevelCleared()
        });
        return;
      }
      const slot = this.slots[slotIdx];
      const targetX = slot.x;
      const targetY = slot.y - this.plankSize * 0.28;
      this.tweens.add({
        targets: this.cart,
        x: targetX,
        y: targetY,
        angle: Math.sin(slotIdx * 1.1) * 2.5,
        duration: 280,
        ease: "Linear",
        onComplete: () => {
          if (slotIdx === firstWrongIdx) {
            this.triggerPlankCollapseAndRescue(slot);
          } else {
            this.audio.play("sfx_pick", 0.45);
            this.spawnSparkles(slot.x, slot.y, TILES[slot.expected].glowInt, 5);
            this.rollCartStep(slotIdx + 1, firstWrongIdx);
          }
        }
      });
    }
    triggerPlankCollapseAndRescue(badSlot) {
      this.phase = "rescue";
      this.mistakesOnLevel++;
      this.score = Math.max(0, this.score - 25);
      this.hudScoreText.setText(`\u2605 ${this.score}`);
      this.audio.play("sfx_collapse", 0.75);
      this.syncHandle();
      if (badSlot.sprite) {
        const fallingPlank = badSlot.sprite;
        this.tweens.add({
          targets: fallingPlank,
          y: this.scale.height + 120,
          angle: import_phaser3.default.Math.Between(-65, 65),
          alpha: 0.2,
          duration: 620,
          ease: "Quad.In",
          onComplete: () => {
            badSlot.placed = null;
            fallingPlank.setVisible(false).setAngle(0).setAlpha(1);
            badSlot.questionMark?.setVisible(true);
          }
        });
      }
      this.tweens.add({
        targets: this.cart,
        y: this.cart.y + 18,
        angle: 14,
        duration: 240,
        ease: "Bounce.Out"
      });
      this.showBanner("Oops! Friendly owl to the rescue!", "#ffd166", 2100);
      this.audio.play("sfx_bird_rescue", 0.78);
      this.bird.setVisible(true).setFlipX(true).setPosition(this.scale.width + 80, this.bridgeY - 190).setScale(this.charScale * 0.56);
      this.bird.play("bird-fly", true);
      this.tweens.add({
        targets: this.bird,
        x: this.cart.x + 12,
        y: this.cart.y - 62 * this.charScale * 2,
        duration: 540,
        ease: "Sine.Out",
        onComplete: () => {
          const homeX = this.spanLeft - 52;
          const homeY = this.bridgeY - 4;
          this.tweens.add({
            targets: this.cart,
            x: homeX,
            y: homeY,
            angle: 0,
            duration: 650,
            ease: "Sine.InOut"
          });
          this.tweens.add({
            targets: this.bird,
            x: homeX - 180,
            y: this.bridgeY - 210,
            duration: 780,
            ease: "Sine.InOut",
            onComplete: () => {
              this.bird.setVisible(false);
              this.bird.stop();
              this.phase = "playing";
              this.selectedGapIndex = badSlot.index;
              this.placeWeaverAtSlot(badSlot.index, false);
              this.drawDockChrome();
              this.syncHandle();
            }
          });
        }
      });
    }
    onLevelCleared() {
      this.phase = "level_clear";
      this.audio.play("sfx_success", 0.8);
      const starsEarned = this.mistakesOnLevel === 0 ? 3 : this.mistakesOnLevel === 1 ? 2 : 1;
      const levelBonus = 100 + starsEarned * 50;
      this.score += levelBonus;
      this.hudScoreText.setText(`\u2605 ${this.score}`);
      const prevStars = this.saveData.starsPerLevel[this.levelDef.id] ?? 0;
      this.saveData.starsPerLevel[this.levelDef.id] = Math.max(prevStars, starsEarned);
      this.saveData.highestUnlocked = Math.max(this.saveData.highestUnlocked, Math.min(LEVELS.length, this.levelDef.id + 1));
      this.saveData.bestScore = Math.max(this.saveData.bestScore, this.score);
      this.registry.set("saveData", this.saveData);
      writeSave(this.saveData);
      for (let i = 0; i < this.slots.length; i++) {
        this.time.delayedCall(i * 65, () => {
          const s = this.slots[i];
          this.spawnSparkles(s.x, s.y - 16, TILES[s.expected].glowInt, 8);
        });
      }
      this.tweens.add({
        targets: this.weaver,
        y: this.weaver.y - 24,
        duration: 220,
        yoyo: true,
        repeat: 2,
        ease: "Sine.Out"
      });
      this.syncHandle();
      this.time.delayedCall(520, () => this.showClearOverlay(starsEarned, levelBonus));
    }
    showClearOverlay(starsEarned, bonus) {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 480 || w < 700;
      const overlay = this.add.container(w / 2, h * 0.45).setDepth(40);
      const bg = this.add.graphics();
      const pw = Math.min(w - 40, 440);
      const ph = 240;
      bg.fillStyle(1778503, 0.94);
      bg.fillRoundedRect(-pw / 2, -ph / 2, pw, ph, 24);
      bg.lineStyle(4, 16038210, 1);
      bg.strokeRoundedRect(-pw / 2, -ph / 2, pw, ph, 24);
      const starStr = "\u2605".repeat(starsEarned) + "\u2606".repeat(3 - starsEarned);
      const title = this.add.text(0, -78, "Span Complete!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "38px",
        color: "#fff6dc",
        stroke: "#161229",
        strokeThickness: 6
      }).setOrigin(0.5);
      const starsText = this.add.text(0, -26, starStr, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "42px",
        color: "#ffd166",
        stroke: "#2a1808",
        strokeThickness: 5
      }).setOrigin(0.5);
      const sub = this.add.text(0, 22, `${this.levelDef.patternLabel} mastered!  +${bonus} pts`, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "17px",
        color: "#d6e4ff"
      }).setOrigin(0.5);
      const isLast = this.levelIndex >= LEVELS.length - 1;
      const nextBtn = this.add.container(0, 76);
      const nextBg = this.add.graphics();
      nextBg.fillStyle(16038210, 1);
      nextBg.fillRoundedRect(-105, -26, 210, 52, 16);
      nextBg.lineStyle(3, 16775132, 1);
      nextBg.strokeRoundedRect(-102, -23, 204, 46, 13);
      const nextLabel = this.add.text(0, 0, isLast ? "Celebrate!" : "Next Span", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "26px",
        color: "#2a1808"
      }).setOrigin(0.5);
      nextBtn.add([nextBg, nextLabel]);
      nextBtn.setInteractive(new import_phaser3.default.Geom.Rectangle(-105, -26, 210, 52), import_phaser3.default.Geom.Rectangle.Contains);
      nextBtn.input.cursor = "pointer";
      nextBtn.on("pointerdown", () => {
        this.audio.play("sfx_click", 0.7);
        if (isLast) {
          const totalStars = Object.values(this.saveData.starsPerLevel).reduce((a, b) => a + b, 0);
          this.scene.start("VictoryScene", { score: this.score, totalStars });
        } else {
          this.scene.start("GameScene", { levelIndex: this.levelIndex + 1, score: this.score });
        }
      });
      overlay.add([bg, title, starsText, sub, nextBtn]);
      overlay.setScrollFactor(0, 0, true);
      overlay.setScale(compact ? 0.78 : 0.85).setAlpha(0);
      this.clearOverlay = overlay;
      this.tweens.add({
        targets: overlay,
        alpha: 1,
        scale: compact ? 0.84 : 1,
        duration: 240,
        ease: "Back.Out"
      });
    }
    spawnSparkles(x, y, colorInt, count) {
      for (let i = 0; i < count; i++) {
        const p = this.add.image(x, y, "glow_orb").setTint(colorInt).setBlendMode(import_phaser3.default.BlendModes.ADD).setScale(0.32).setDepth(15);
        const angle = Math.PI * 2 * i / count + Math.random() * 0.4;
        const dist = 22 + Math.random() * 34;
        this.tweens.add({
          targets: p,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist - 10,
          alpha: 0,
          scale: 0.05,
          duration: 380 + Math.random() * 180,
          ease: "Quad.Out",
          onComplete: () => p.destroy()
        });
      }
    }
    placeWeaverAtSlot(slotIndex, instant) {
      const slot = this.slots[slotIndex];
      if (!slot) return;
      const targetX = slot.x;
      const targetY = slot.y - this.plankSize * 0.25;
      if (instant) {
        this.weaver.setPosition(targetX, targetY);
        this.weaverTargetX = targetX;
        this.weaverWalking = false;
        this.weaver.stop();
        this.weaver.setTexture("weaver");
      } else {
        this.weaverTargetX = targetX;
        if (Math.abs(this.weaver.x - targetX) > 8) {
          this.weaver.setFlipX(targetX < this.weaver.x);
          this.weaverWalking = true;
          this.weaver.play("weaver-walk", true);
        }
      }
    }
    resetCartPosition() {
      this.cart.setPosition(this.spanLeft - 52, this.bridgeY - 4).setAngle(0);
    }
    layout() {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 480 || w < 720;
      const skyScale = Math.max(w / 2048, h / 1024);
      this.sky.setPosition(w / 2, h / 2).setScale(skyScale);
      const mesaScale = Math.max(w / 2048, h * 0.55 / 1024);
      this.mesas.setPosition(w / 2, h + 10).setSize(w / mesaScale, 1024).setScale(mesaScale);
      const cliffScale = import_phaser3.default.Math.Clamp(h / 720, 0.42, 0.88);
      this.bridgeY = h * (compact ? 0.56 : 0.57);
      this.bridgeSag = compact ? 14 : 22;
      const cliffMargin = Math.max(66, w * 0.095);
      this.leftCliff.setPosition(cliffMargin, this.bridgeY + 18 * cliffScale).setScale(cliffScale);
      this.rightCliff.setPosition(w - cliffMargin, this.bridgeY + 18 * cliffScale).setScale(cliffScale);
      this.lanternGlows[0].setPosition(cliffMargin + 92 * cliffScale, this.bridgeY - 90 * cliffScale).setScale(1.7 * cliffScale);
      this.lanternGlows[1].setPosition(w - cliffMargin - 92 * cliffScale, this.bridgeY - 90 * cliffScale).setScale(1.7 * cliffScale);
      this.spanLeft = cliffMargin + 86 * cliffScale;
      this.spanRight = w - cliffMargin - 86 * cliffScale;
      const spanW = Math.max(220, this.spanRight - this.spanLeft);
      const n = this.slots.length;
      this.plankSize = Math.min(spanW / n * 0.86, compact ? 54 : 78);
      for (let i = 0; i < n; i++) {
        const slot = this.slots[i];
        const t = (i + 0.5) / n;
        slot.x = this.spanLeft + t * spanW;
        slot.y = this.bridgeY + Math.sin(t * Math.PI) * this.bridgeSag;
        const sScale = this.plankSize / 256;
        if (slot.sprite) {
          slot.sprite.setPosition(slot.x, slot.y).setScale(sScale);
        }
        if (slot.pinDot) {
          slot.pinDot.setPosition(slot.x, slot.y + this.plankSize * 0.46);
        }
        if (slot.slotFrame) {
          this.drawGapFrame(slot);
        }
        if (slot.questionMark) {
          slot.questionMark.setPosition(slot.x, slot.y).setFontSize(compact ? "24px" : "32px");
        }
        if (slot.hitZone) {
          const hitSize = Math.max(48, this.plankSize * 1.08);
          slot.hitZone.setPosition(slot.x, slot.y).setSize(hitSize, hitSize);
        }
      }
      this.charScale = import_phaser3.default.Math.Clamp(h / 720, 0.38, 0.78) * 0.52;
      this.weaver.setScale(this.charScale * 0.88);
      this.cart.setScale(this.charScale * 0.94);
      this.cartLanternGlow.setScale(this.charScale * 2.2);
      if (this.phase === "playing") {
        this.resetCartPosition();
        const activeSlot = this.slots[this.selectedGapIndex >= 0 ? this.selectedGapIndex : 0];
        if (activeSlot) {
          this.weaver.y = activeSlot.y - this.plankSize * 0.25;
          if (!this.weaverWalking) this.weaver.x = activeSlot.x;
        }
      }
      const topSafeY = compact ? 30 : 38;
      const leftSafeX = compact ? 64 : 24;
      this.hudTopLeft.setPosition(leftSafeX, topSafeY);
      this.hudLevelLabel.setFontSize(compact ? "15px" : "20px").setPosition(14, compact ? -8 : -10);
      this.hudPatternLabel.setFontSize(compact ? "12px" : "14px").setPosition(14, compact ? 9 : 12);
      this.hudTopRight.setPosition(w - 18, topSafeY);
      this.muteBtn.setPosition(-42, 0);
      this.hintBtn.setPosition(-128, 0);
      this.hudScoreText.setPosition(-218, 0).setFontSize(compact ? "16px" : "20px");
      this.hintRibbon.setPosition(w / 2, topSafeY + (compact ? 42 : 52));
      this.hintRibbonText.setFontSize(compact ? "13px" : "16px");
      this.drawHudChrome();
      this.drawHintBracket();
      const dockH = compact ? 86 : 104;
      this.dockContainer.setPosition(w / 2, h - dockH / 2 - (compact ? 8 : 14));
      this.layoutDockItems(compact);
      this.drawDockChrome();
      this.bannerContainer.setPosition(w / 2, h * 0.28);
      if (this.clearOverlay) {
        this.clearOverlay.setPosition(w / 2, h * 0.45);
      }
    }
    drawGapFrame(slot) {
      if (!slot.slotFrame) return;
      slot.slotFrame.clear();
      const s = this.plankSize;
      const half = s / 2;
      slot.slotFrame.fillStyle(1778503, 0.58);
      slot.slotFrame.fillRoundedRect(slot.x - half, slot.y - half, s, s, 10);
      slot.slotFrame.lineStyle(3, 16769692, 0.8);
      slot.slotFrame.strokeRoundedRect(slot.x - half, slot.y - half, s, s, 10);
    }
    drawHudChrome() {
      this.hudTopLeftBg.clear();
      const lw = Math.max(this.hudLevelLabel.width, this.hudPatternLabel.width) + 28;
      this.hudTopLeftBg.fillStyle(1646658, 0.85);
      this.hudTopLeftBg.fillRoundedRect(0, -24, lw, 48, 14);
      this.hudTopLeftBg.lineStyle(2, 16038210, 0.72);
      this.hudTopLeftBg.strokeRoundedRect(0, -24, lw, 48, 14);
      this.hudScoreBg.clear();
      this.hudScoreBg.fillStyle(1646658, 0.85);
      this.hudScoreBg.fillRoundedRect(-264, -22, 92, 44, 14);
      this.hudScoreBg.lineStyle(2, 16038210, 0.72);
      this.hudScoreBg.strokeRoundedRect(-264, -22, 92, 44, 14);
      this.hintBtnBg.clear();
      this.hintBtnBg.fillStyle(this.hintVisible ? 16038210 : 2766440, 0.92);
      this.hintBtnBg.fillRoundedRect(-38, -22, 76, 44, 14);
      this.hintBtnBg.lineStyle(2, 16769692, 0.85);
      this.hintBtnBg.strokeRoundedRect(-38, -22, 76, 44, 14);
      this.hintBtnText.setColor(this.hintVisible ? "#2a1808" : "#fff6dc");
      this.muteBtnBg.clear();
      this.muteBtnBg.fillStyle(1646658, 0.85);
      this.muteBtnBg.fillRoundedRect(-38, -22, 76, 44, 14);
      this.muteBtnBg.lineStyle(2, 9349344, 0.65);
      this.muteBtnBg.strokeRoundedRect(-38, -22, 76, 44, 14);
      this.hintRibbonBg.clear();
      const rw = this.hintRibbonText.width + 36;
      this.hintRibbonBg.fillStyle(2239575, 0.94);
      this.hintRibbonBg.fillRoundedRect(-rw / 2, -18, rw, 36, 12);
      this.hintRibbonBg.lineStyle(2, 16765286, 0.9);
      this.hintRibbonBg.strokeRoundedRect(-rw / 2, -18, rw, 36, 12);
    }
    drawHintBracket() {
      this.hintGfx.clear();
      if (!this.hintVisible || this.slots.length < this.levelDef.coreLength) return;
      const first = this.slots[0];
      const last = this.slots[this.levelDef.coreLength - 1];
      const leftX = first.x - this.plankSize * 0.52;
      const rightX = last.x + this.plankSize * 0.52;
      const bottomY = Math.max(first.y, last.y) + this.plankSize * 0.62;
      this.hintGfx.lineStyle(4, 16765286, 0.95);
      this.hintGfx.beginPath();
      this.hintGfx.moveTo(leftX, bottomY - 12);
      this.hintGfx.lineTo(leftX, bottomY);
      this.hintGfx.lineTo(rightX, bottomY);
      this.hintGfx.lineTo(rightX, bottomY - 12);
      this.hintGfx.strokePath();
    }
    layoutDockItems(compact) {
      const count = this.paletteButtons.length;
      const btnStep = compact ? 74 : 88;
      const sendW = compact ? 126 : 148;
      const gapBetween = compact ? 18 : 26;
      const totalW = count * btnStep + gapBetween + sendW;
      const startX = -totalW / 2 + btnStep / 2;
      const iconSize = compact ? 42 : 52;
      for (let i = 0; i < count; i++) {
        const pb = this.paletteButtons[i];
        pb.container.setPosition(startX + i * btnStep, 0);
        pb.icon.setScale(iconSize / 256).setPosition(0, compact ? -8 : -10);
        pb.label.setFontSize(compact ? "11px" : "13px").setPosition(0, compact ? 22 : 27);
        pb.keyBadge?.setPosition(-btnStep * 0.34, compact ? -24 : -28);
      }
      const sendX = startX + (count - 1) * btnStep + btnStep / 2 + gapBetween + sendW / 2;
      this.sendBtn.setPosition(sendX, 0);
      this.sendBtnText.setFontSize(compact ? "18px" : "22px");
    }
    drawDockChrome() {
      const compact = this.scale.height < 480 || this.scale.width < 720;
      const count = this.paletteButtons.length;
      const btnStep = compact ? 74 : 88;
      const sendW = compact ? 126 : 148;
      const gapBetween = compact ? 18 : 26;
      const dockW = count * btnStep + gapBetween + sendW + 32;
      const dockH = compact ? 78 : 94;
      this.dockBg.clear();
      this.dockBg.fillStyle(1580864, 0.9);
      this.dockBg.fillRoundedRect(-dockW / 2, -dockH / 2, dockW, dockH, 22);
      this.dockBg.lineStyle(3, 16038210, 0.72);
      this.dockBg.strokeRoundedRect(-dockW / 2, -dockH / 2, dockW, dockH, 22);
      const cardW = compact ? 66 : 78;
      const cardH = compact ? 66 : 78;
      for (const pb of this.paletteButtons) {
        const isSelected = pb.tile === this.selectedTile;
        pb.bg.clear();
        pb.bg.fillStyle(isSelected ? 3491712 : 2305369, 0.95);
        pb.bg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 14);
        pb.bg.lineStyle(isSelected ? 3.5 : 2, isSelected ? 16765286 : 7110840, isSelected ? 1 : 0.65);
        pb.bg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 14);
      }
      const ready = this.allGapsFilled() && this.phase === "playing";
      const sh = compact ? 50 : 58;
      this.sendBtnBg.clear();
      this.sendBtnBg.fillStyle(ready ? 16038210 : 3818603, 1);
      this.sendBtnBg.fillRoundedRect(-sendW / 2, -sh / 2, sendW, sh, 16);
      this.sendBtnBg.lineStyle(3, ready ? 16774876 : 7767475, ready ? 1 : 0.7);
      this.sendBtnBg.strokeRoundedRect(-sendW / 2, -sh / 2, sendW, sh, 16);
      this.sendBtnText.setColor(ready ? "#2a1808" : "#b7c4e6");
    }
    drawBridgeRopes() {
      this.bridgeGfx.clear();
      const steps = 28;
      const sway = Math.sin(this.elapsed * 1.5) * 2.5;
      this.bridgeGfx.lineStyle(2.5, 11041871, 0.75);
      for (const slot of this.slots) {
        const t = (slot.x - this.spanLeft) / Math.max(1, this.spanRight - this.spanLeft);
        const topY = this.bridgeY - 46 + Math.sin(t * Math.PI) * (this.bridgeSag * 1.2 + sway);
        this.bridgeGfx.lineBetween(slot.x, topY, slot.x, slot.y - this.plankSize * 0.45);
      }
      this.bridgeGfx.lineStyle(6, 7031339, 1);
      this.bridgeGfx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = import_phaser3.default.Math.Linear(this.spanLeft, this.spanRight, t);
        const y = this.bridgeY + Math.sin(t * Math.PI) * (this.bridgeSag + sway) + this.plankSize * 0.32;
        if (i === 0) this.bridgeGfx.moveTo(x, y);
        else this.bridgeGfx.lineTo(x, y);
      }
      this.bridgeGfx.strokePath();
      this.bridgeGfx.lineStyle(4, 13081187, 0.92);
      this.bridgeGfx.beginPath();
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const x = import_phaser3.default.Math.Linear(this.spanLeft, this.spanRight, t);
        const y = this.bridgeY - 46 + Math.sin(t * Math.PI) * (this.bridgeSag * 1.2 + sway);
        if (i === 0) this.bridgeGfx.moveTo(x, y);
        else this.bridgeGfx.lineTo(x, y);
      }
      this.bridgeGfx.strokePath();
    }
    drawSelectedGapRing() {
      this.selectRingGfx.clear();
      if (this.phase !== "playing" || this.selectedGapIndex < 0) return;
      const slot = this.slots[this.selectedGapIndex];
      if (!slot || !slot.isGap) return;
      const pulse = 1 + Math.sin(this.elapsed * 5.2) * 0.06;
      const s = this.plankSize * 1.08 * pulse;
      this.selectRingGfx.lineStyle(4, 16765286, 0.95);
      this.selectRingGfx.strokeRoundedRect(slot.x - s / 2, slot.y - s / 2, s, s, 12);
    }
    pollHardwareGamepad(dt) {
      if (this.phase !== "playing") return;
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      for (const pad of pads) {
        if (!pad) continue;
        if (this.gamepadCooldown <= 0) {
          const axisX = pad.axes[0] ?? 0;
          if (axisX < -0.5 || pad.buttons[14]?.pressed) {
            this.stepGapSelection(-1);
            this.gamepadCooldown = 0.22;
          } else if (axisX > 0.5 || pad.buttons[15]?.pressed) {
            this.stepGapSelection(1);
            this.gamepadCooldown = 0.22;
          } else if (pad.buttons[0]?.pressed) {
            if (this.allGapsFilled()) this.trySendCaravan();
            else if (this.selectedGapIndex >= 0) this.placeTileInGap(this.selectedGapIndex, this.selectedTile);
            this.gamepadCooldown = 0.24;
          } else if (pad.buttons[2]?.pressed) {
            const idx = this.levelDef.palette.indexOf(this.selectedTile);
            this.selectedTile = this.levelDef.palette[(idx + 1) % this.levelDef.palette.length];
            this.audio.play("sfx_pick", 0.45);
            this.drawDockChrome();
            this.gamepadCooldown = 0.22;
          }
        }
        break;
      }
    }
    syncHandle() {
      if (!window.game) return;
      const filled = this.levelDef.gaps.filter((g) => this.slots[g]?.placed !== null).length;
      const totalStars = Object.values(this.saveData?.starsPerLevel ?? {}).reduce((a, b) => a + b, 0);
      window.game.state = {
        screen: this.phase,
        level: this.levelDef.id,
        score: this.score,
        stars: totalStars,
        lives: 3,
        gapsFilled: filled,
        totalGaps: this.levelDef.gaps.length,
        selectedTile: this.selectedTile,
        selectedGap: this.selectedGapIndex,
        player: { x: Math.round(this.weaver?.x ?? 0), y: Math.round(this.weaver?.y ?? 0) }
      };
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.elapsed += dt;
      this.mesas.tilePositionX += dt * 6;
      if (this.weaverWalking) {
        const dx = this.weaverTargetX - this.weaver.x;
        const speed = 320;
        if (Math.abs(dx) <= speed * dt + 2) {
          this.weaver.x = this.weaverTargetX;
          this.weaverWalking = false;
          this.weaver.stop();
          this.weaver.setTexture("weaver");
        } else {
          this.weaver.x += Math.sign(dx) * speed * dt;
        }
        const t = import_phaser3.default.Math.Clamp((this.weaver.x - this.spanLeft) / Math.max(1, this.spanRight - this.spanLeft), 0, 1);
        this.weaver.y = this.bridgeY + Math.sin(t * Math.PI) * this.bridgeSag - this.plankSize * 0.25;
        if (window.game) {
          window.game.state.player = { x: Math.round(this.weaver.x), y: Math.round(this.weaver.y) };
        }
      }
      this.cartLanternGlow.setPosition(this.cart.x, this.cart.y - 68 * this.charScale * 2);
      this.drawBridgeRopes();
      this.drawSelectedGapRing();
      const pulse = 0.56 + Math.sin(this.elapsed * 3.1) * 0.14;
      for (const g of this.lanternGlows) g.setAlpha(pulse);
      this.cartLanternGlow.setAlpha(pulse * 0.9);
      const w = this.scale.width;
      const h = this.scale.height;
      for (const f of this.fireflies) {
        const fx = f.bx * w + Math.sin(this.elapsed * f.spd + f.phase) * 24;
        const fy = f.by * h + Math.cos(this.elapsed * f.spd * 0.8 + f.phase) * 16;
        const a = 0.22 + 0.5 * (0.5 + 0.5 * Math.sin(this.elapsed * 2.4 + f.phase));
        f.sp.setPosition(fx, fy).setAlpha(a).setScale(0.18 + a * 0.16);
      }
      if (this.phase === "playing" && this.allGapsFilled()) {
        this.sendBtn.setScale(1 + Math.sin(this.elapsed * 4.5) * 0.04);
      } else {
        this.sendBtn.setScale(1);
      }
      this.pollHardwareGamepad(dt);
    }
  };

  // src/scenes/VictoryScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());
  var VictoryScene = class extends import_phaser4.default.Scene {
    sky;
    mesas;
    cart;
    weaver;
    bird;
    panel;
    panelBg;
    heading;
    statsText;
    replayBtn;
    replayBg;
    replayLabel;
    fireflies = [];
    elapsed = 0;
    score = 0;
    totalStars = 0;
    restarting = false;
    constructor() {
      super({ key: "VictoryScene" });
    }
    init(data) {
      this.score = data?.score ?? 0;
      const save = this.registry.get("saveData") ?? structuredClone(DEFAULT_SAVE);
      this.totalStars = data?.totalStars ?? Object.values(save.starsPerLevel).reduce((a, b) => a + b, 0);
      this.restarting = false;
      this.elapsed = 0;
    }
    create() {
      this.fireflies = [];
      const audio = this.registry.get("audioManager");
      audio?.play("sfx_success", 0.75);
      this.sky = this.add.image(0, 0, "canyon_sky").setOrigin(0.5).setDepth(0);
      this.mesas = this.add.tileSprite(0, 0, 2048, 1024, "canyon_mid").setOrigin(0.5, 1).setDepth(1);
      this.cart = this.add.image(0, 0, "lantern_cart").setOrigin(0.5, 0.95).setDepth(4);
      this.weaver = this.add.sprite(0, 0, "weaver").setOrigin(0.5, 0.95).setDepth(5);
      this.bird = this.add.sprite(0, 0, "rescue_bird_fly", 2).setOrigin(0.5).setDepth(6);
      this.bird.play("bird-fly");
      for (let i = 0; i < 24; i++) {
        const sp = this.add.image(0, 0, "glow_orb").setBlendMode(import_phaser4.default.BlendModes.ADD).setDepth(8);
        this.fireflies.push({
          sp,
          x: Math.random(),
          y: 0.1 + Math.random() * 0.8,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.panel = this.add.container(0, 0).setDepth(20);
      this.panelBg = this.add.graphics();
      this.heading = this.add.text(0, -82, "Caravan Arrived!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "48px",
        color: "#fff6dc",
        stroke: "#241b3d",
        strokeThickness: 7
      }).setOrigin(0.5);
      const save = this.registry.get("saveData") ?? DEFAULT_SAVE;
      this.statsText = this.add.text(
        0,
        -10,
        `Every canyon span holds strong!
\u2605 Stars Earned: ${this.totalStars} / 18
Score: ${this.score}   \u2022   Best: ${Math.max(this.score, save.bestScore)}`,
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "20px",
          color: "#ffe49e",
          align: "center",
          lineSpacing: 8
        }
      ).setOrigin(0.5);
      this.replayBtn = this.add.container(0, 82);
      this.replayBg = this.add.graphics();
      this.replayLabel = this.add.text(0, 0, "PLAY AGAIN", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "28px",
        color: "#2a1808"
      }).setOrigin(0.5);
      this.replayBtn.add([this.replayBg, this.replayLabel]);
      this.drawReplayBtn(false);
      const hit = new import_phaser4.default.Geom.Rectangle(-115, -30, 230, 60);
      this.replayBtn.setInteractive(hit, import_phaser4.default.Geom.Rectangle.Contains);
      this.replayBtn.input.cursor = "pointer";
      this.replayBtn.on("pointerover", () => this.drawReplayBtn(true));
      this.replayBtn.on("pointerout", () => this.drawReplayBtn(false));
      this.replayBtn.on("pointerdown", () => this.playAgain());
      this.panel.add([this.panelBg, this.heading, this.statsText, this.replayBtn]);
      this.input.keyboard?.on("keydown-ENTER", () => this.playAgain());
      this.input.keyboard?.on("keydown-SPACE", () => this.playAgain());
      this.layout();
      this.scale.on("resize", this.layout, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.layout, this);
      });
      if (window.game) {
        window.game.state.screen = "victory";
        window.game.state.score = this.score;
        window.game.state.stars = this.totalStars;
      }
    }
    drawReplayBtn(hover) {
      this.replayBg.clear();
      this.replayBg.fillStyle(1446441, 0.55);
      this.replayBg.fillRoundedRect(-110, -24, 220, 56, 18);
      this.replayBg.fillStyle(hover ? 16765286 : 16038210, 1);
      this.replayBg.fillRoundedRect(-110, -28, 220, 56, 18);
      this.replayBg.lineStyle(3, 16775132, 1);
      this.replayBg.strokeRoundedRect(-107, -25, 214, 50, 15);
    }
    playAgain() {
      if (this.restarting) return;
      this.restarting = true;
      const audio = this.registry.get("audioManager");
      audio?.play("sfx_click", 0.7);
      this.scene.start("GameScene", { levelIndex: 0, score: 0 });
    }
    layout() {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 480 || w < 700;
      const skyScale = Math.max(w / 2048, h / 1024);
      this.sky.setPosition(w / 2, h / 2).setScale(skyScale);
      const mesaScale = Math.max(w / 2048, h * 0.55 / 1024);
      this.mesas.setPosition(w / 2, h + 10).setSize(w / mesaScale, 1024).setScale(mesaScale);
      const charScale = import_phaser4.default.Math.Clamp(h / 720, 0.45, 0.85) * 0.6;
      this.cart.setPosition(w * 0.25, h * 0.86).setScale(charScale);
      this.weaver.setPosition(w * 0.75, h * 0.86).setScale(charScale * 0.9);
      this.bird.setScale(charScale * 0.48);
      this.panel.setPosition(w / 2, h * 0.45).setScale(compact ? 0.78 : 1);
      this.panelBg.clear();
      const pw = Math.min(w - 32, 520);
      const ph = 270;
      this.panelBg.fillStyle(1778503, 0.88);
      this.panelBg.fillRoundedRect(-pw / 2, -ph / 2, pw, ph, 26);
      this.panelBg.lineStyle(4, 16038210, 0.9);
      this.panelBg.strokeRoundedRect(-pw / 2, -ph / 2, pw, ph, 26);
    }
    update(_time, delta) {
      const dt = Math.min(delta, 50) / 1e3;
      this.elapsed += dt;
      this.mesas.tilePositionX += dt * 10;
      const w = this.scale.width;
      const h = this.scale.height;
      this.bird.setPosition(this.elapsed * 68 % (w + 160) - 80, h * 0.15 + Math.sin(this.elapsed * 2.5) * 12);
      for (const f of this.fireflies) {
        const alpha = 0.3 + 0.6 * (0.5 + 0.5 * Math.sin(this.elapsed * 3 + f.phase));
        f.sp.setPosition(f.x * w + Math.sin(this.elapsed + f.phase) * 20, f.y * h + Math.cos(this.elapsed * 0.9 + f.phase) * 14).setAlpha(alpha).setScale(0.22 + alpha * 0.2);
      }
    }
  };

  // src/main.ts
  function enableTileSpriteHardwareRepeat(game) {
    const nodes = game.renderer?.renderNodes;
    const submitter = nodes?.getNode?.("SubmitterTileSprite");
    const texturer = nodes?.getNode?.("TexturerTileSprite");
    if (!submitter || !texturer || texturer._hwRepeatPatched || !texturer.run) return;
    texturer._hwRepeatPatched = true;
    const origRun = texturer.run;
    texturer.run = function(ctx, go, el) {
      origRun.call(this, ctx, go, el);
      const f = this.frame;
      const glTex = f?.source?.glTexture;
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser5.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser5.default.Textures.WrapMode.REPEAT && f && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
      if (submitter._renderOptions) {
        submitter._renderOptions.wrapFrame = !hwRepeat;
      }
      if (hwRepeat && this.uvMatrix) {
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
    backgroundColor: "#161d38",
    scale: {
      mode: import_phaser5.default.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR"
    },
    callbacks: {
      postBoot: (game) => {
        enableTileSpriteHardwareRepeat(game);
        if (game.canvas) {
          game.canvas.addEventListener("webglcontextlost", (e) => {
            e.preventDefault();
          });
        }
      }
    },
    scene: [BootScene, TitleScene, GameScene, VictoryScene]
  };
  var phaserGame = new import_phaser5.default.Game(config);
  window.game = {
    state: {
      screen: "title",
      level: 1,
      score: 0,
      stars: 0,
      lives: 3,
      gapsFilled: 0,
      totalGaps: 2,
      selectedTile: 0,
      selectedGap: -1,
      player: { x: 0, y: 0 }
    },
    sim(seconds) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const dt = seconds * 1e3 / steps;
      for (let i = 0; i < steps; i++) {
        phaserGame.step(performance.now() + i * dt, dt);
      }
    },
    pause() {
      phaserGame.loop.sleep();
    },
    resume() {
      phaserGame.loop.wake();
    }
  };
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUhoYjVVNS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9wbGF0Zm9ybS50cyIsICIuLi9zcmMvc2NlbmVzL1RpdGxlU2NlbmUudHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvR2FtZVNjZW5lLnRzIiwgIi4uL3NyYy9sZXZlbHMudHMiLCAiLi4vc3JjL3NjZW5lcy9WaWN0b3J5U2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IEdhbWVTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dhbWVTY2VuZSc7XG5pbXBvcnQgeyBWaWN0b3J5U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9WaWN0b3J5U2NlbmUnO1xuXG5mdW5jdGlvbiBlbmFibGVUaWxlU3ByaXRlSGFyZHdhcmVSZXBlYXQoZ2FtZTogUGhhc2VyLkdhbWUpOiB2b2lkIHtcbiAgY29uc3Qgbm9kZXMgPSAoZ2FtZS5yZW5kZXJlciBhcyB1bmtub3duIGFzIHsgcmVuZGVyTm9kZXM/OiB7IGdldE5vZGU/OiAoazogc3RyaW5nKSA9PiBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVuZGVmaW5lZCB9IH0pPy5yZW5kZXJOb2RlcztcbiAgY29uc3Qgc3VibWl0dGVyID0gbm9kZXM/LmdldE5vZGU/LignU3VibWl0dGVyVGlsZVNwcml0ZScpIGFzIHsgX3JlbmRlck9wdGlvbnM/OiB7IHdyYXBGcmFtZT86IGJvb2xlYW4gfSB9IHwgdW5kZWZpbmVkO1xuICBjb25zdCB0ZXh0dXJlciA9IG5vZGVzPy5nZXROb2RlPy4oJ1RleHR1cmVyVGlsZVNwcml0ZScpIGFzIHtcbiAgICBfaHdSZXBlYXRQYXRjaGVkPzogYm9vbGVhbjtcbiAgICBydW4/OiAoY3R4OiB1bmtub3duLCBnbzogeyBpc0Nyb3BwZWQ/OiBib29sZWFuIH0sIGVsOiB1bmtub3duKSA9PiB2b2lkO1xuICAgIGZyYW1lPzogeyB1MDogbnVtYmVyOyB2MDogbnVtYmVyOyB1MTogbnVtYmVyOyB2MTogbnVtYmVyOyBzb3VyY2U/OiB7IGdsVGV4dHVyZT86IHsgd3JhcFM6IG51bWJlcjsgd3JhcFQ6IG51bWJlciB9IH0gfTtcbiAgICB1dk1hdHJpeD86IHsgcXVhZDogbnVtYmVyW10gfTtcbiAgfSB8IHVuZGVmaW5lZDtcbiAgaWYgKCFzdWJtaXR0ZXIgfHwgIXRleHR1cmVyIHx8IHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgfHwgIXRleHR1cmVyLnJ1bikgcmV0dXJuO1xuICB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkID0gdHJ1ZTtcbiAgY29uc3Qgb3JpZ1J1biA9IHRleHR1cmVyLnJ1bjtcbiAgdGV4dHVyZXIucnVuID0gZnVuY3Rpb24gKGN0eDogdW5rbm93biwgZ286IHsgaXNDcm9wcGVkPzogYm9vbGVhbiB9LCBlbDogdW5rbm93bikge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZiAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBpZiAoc3VibWl0dGVyLl9yZW5kZXJPcHRpb25zKSB7XG4gICAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIH1cbiAgICBpZiAoaHdSZXBlYXQgJiYgdGhpcy51dk1hdHJpeCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgdHlwZTogUGhhc2VyLkFVVE8sXG4gIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgYmFja2dyb3VuZENvbG9yOiAnIzE2MWQzOCcsXG4gIHNjYWxlOiB7XG4gICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gIH0sXG4gIHJlbmRlcjoge1xuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gIH0sXG4gIGNhbGxiYWNrczoge1xuICAgIHBvc3RCb290OiAoZ2FtZSkgPT4ge1xuICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWUpO1xuICAgICAgaWYgKGdhbWUuY2FudmFzKSB7XG4gICAgICAgIGdhbWUuY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfSxcbiAgfSxcbiAgc2NlbmU6IFtCb290U2NlbmUsIFRpdGxlU2NlbmUsIEdhbWVTY2VuZSwgVmljdG9yeVNjZW5lXSxcbn07XG5cbmNvbnN0IHBoYXNlckdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxud2luZG93LmdhbWUgPSB7XG4gIHN0YXRlOiB7XG4gICAgc2NyZWVuOiAndGl0bGUnLFxuICAgIGxldmVsOiAxLFxuICAgIHNjb3JlOiAwLFxuICAgIHN0YXJzOiAwLFxuICAgIGxpdmVzOiAzLFxuICAgIGdhcHNGaWxsZWQ6IDAsXG4gICAgdG90YWxHYXBzOiAyLFxuICAgIHNlbGVjdGVkVGlsZTogMCxcbiAgICBzZWxlY3RlZEdhcDogLTEsXG4gICAgcGxheWVyOiB7IHg6IDAsIHk6IDAgfSxcbiAgfSxcbiAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICBjb25zdCBkdCA9IChzZWNvbmRzICogMTAwMCkgLyBzdGVwcztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgIHBoYXNlckdhbWUuc3RlcChwZXJmb3JtYW5jZS5ub3coKSArIGkgKiBkdCwgZHQpO1xuICAgIH1cbiAgfSxcbiAgcGF1c2UoKSB7XG4gICAgcGhhc2VyR2FtZS5sb29wLnNsZWVwKCk7XG4gIH0sXG4gIHJlc3VtZSgpIHtcbiAgICBwaGFzZXJHYW1lLmxvb3Aud2FrZSgpO1xuICB9LFxufTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU2F2ZSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBmb250c1JlYWR5ID0gZmFsc2U7XG4gIHByaXZhdGUgc2F2ZURhdGE/OiBTYXZlRGF0YTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3aWR0aCAvIDIsIGhlaWdodCAvIDIsIHdpZHRoLCBoZWlnaHQsIDB4MTYxZDM4KTtcbiAgICBiZy5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJhclcgPSBNYXRoLm1pbigzNjAsIHdpZHRoICogMC42KTtcbiAgICBjb25zdCBiYXJCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3aWR0aCAvIDIsIGhlaWdodCAvIDIsIGJhclcsIDE4LCAweDI2MzI1OSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgYmFyQmcuc2V0U3Ryb2tlU3R5bGUoMiwgMHhmNGI5NDIsIDAuNyk7XG4gICAgY29uc3QgYmFyRmlsbCA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3aWR0aCAvIDIgLSBiYXJXIC8gMiArIDMsIGhlaWdodCAvIDIsIDQsIDEyLCAweGY0Yjk0Mikuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLmxvYWQub24oJ3Byb2dyZXNzJywgKHZhbDogbnVtYmVyKSA9PiB7XG4gICAgICBiYXJGaWxsLndpZHRoID0gTWF0aC5tYXgoNCwgKGJhclcgLSA2KSAqIHZhbCk7XG4gICAgfSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kc1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2FueW9uX3NreScsICdhc3NldHMvYmFja2dyb3VuZHMvY2FueW9uX3NreS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Nhbnlvbl9taWQnLCAnYXNzZXRzL2JhY2tncm91bmRzL2Nhbnlvbl9taWQucG5nJyk7XG5cbiAgICAvLyBTcHJpdGVzXG4gICAgdGhpcy5sb2FkLmltYWdlKCdjbGlmZl9sZWRnZScsICdhc3NldHMvc3ByaXRlcy9jbGlmZl9sZWRnZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dlYXZlcicsICdhc3NldHMvc3ByaXRlcy93ZWF2ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsYW50ZXJuX2NhcnQnLCAnYXNzZXRzL3Nwcml0ZXMvbGFudGVybl9jYXJ0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncmVzY3VlX2JpcmQnLCAnYXNzZXRzL3Nwcml0ZXMvcmVzY3VlX2JpcmQucG5nJyk7XG5cbiAgICAvLyBTcHJpdGVzaGVldHNcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ3BsYW5rX3RpbGVzJywgJ2Fzc2V0cy9zcHJpdGVzL3BsYW5rX3RpbGVzXzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnd2VhdmVyX3dhbGsnLCAnYXNzZXRzL3Nwcml0ZXMvd2VhdmVyX3dhbGtfOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdyZXNjdWVfYmlyZF9mbHknLCAnYXNzZXRzL3Nwcml0ZXMvcmVzY3VlX2JpcmRfZmx5Xzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuXG4gICAgLy8gQXVkaW9cbiAgICB0aGlzLmxvYWQuYXVkaW8oJ2JnbV90d2lsaWdodCcsICdhc3NldHMvYXVkaW8vYmdtX3R3aWxpZ2h0Lm1wMycpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3BpY2snLCAnYXNzZXRzL2F1ZGlvL3NmeF9waWNrLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X3BsYWNlJywgJ2Fzc2V0cy9hdWRpby9zZnhfcGxhY2Uud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfcmVtb3ZlJywgJ2Fzc2V0cy9hdWRpby9zZnhfcmVtb3ZlLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2NsaWNrJywgJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfY2FydF9yb2xsJywgJ2Fzc2V0cy9hdWRpby9zZnhfY2FydF9yb2xsLndhdicpO1xuICAgIHRoaXMubG9hZC5hdWRpbygnc2Z4X2NvbGxhcHNlJywgJ2Fzc2V0cy9hdWRpby9zZnhfY29sbGFwc2Uud2F2Jyk7XG4gICAgdGhpcy5sb2FkLmF1ZGlvKCdzZnhfYmlyZF9yZXNjdWUnLCAnYXNzZXRzL2F1ZGlvL3NmeF9iaXJkX3Jlc2N1ZS53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9oaW50JywgJ2Fzc2V0cy9hdWRpby9zZnhfaGludC53YXYnKTtcbiAgICB0aGlzLmxvYWQuYXVkaW8oJ3NmeF9zdWNjZXNzJywgJ2Fzc2V0cy9hdWRpby9zZnhfc3VjY2Vzcy53YXYnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBHZW5lcmF0ZSBzb2Z0IHJhZGlhbCBnbG93IHRleHR1cmUgb25jZVxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2dsb3dfb3JiJykpIHtcbiAgICAgIGNvbnN0IGNUZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnZ2xvd19vcmInLCA2NCwgNjQpO1xuICAgICAgaWYgKGNUZXgpIHtcbiAgICAgICAgY29uc3QgY3R4ID0gY1RleC5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoMzIsIDMyLCAyLCAzMiwgMzIsIDMwKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyNDAsIDE4NSwgMSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC40NSwgJ3JnYmEoMjU1LCAyMDAsIDk1LCAwLjU1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDE4MCwgNjAsIDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguZmlsbFJlY3QoMCwgMCwgNjQsIDY0KTtcbiAgICAgICAgY1RleC5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ3JlYXRlIGFuaW1hdGlvbnMgb25jZVxuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ3dlYXZlci13YWxrJykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAnd2VhdmVyLXdhbGsnLFxuICAgICAgICBmcmFtZXM6IHRoaXMuYW5pbXMuZ2VuZXJhdGVGcmFtZU51bWJlcnMoJ3dlYXZlcl93YWxrJywgeyBzdGFydDogMiwgZW5kOiAxNyB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiAxMixcbiAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYW5pbXMuZXhpc3RzKCdiaXJkLWZseScpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ2JpcmQtZmx5JyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdyZXNjdWVfYmlyZF9mbHknLCB7IHN0YXJ0OiAyLCBlbmQ6IDIxIH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDEyLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gSHlkcmF0ZSBmb250cyAmIHNhdmUgY29uY3VycmVudGx5IHdpdGhvdXQgc3RhbGxpbmcgYm9vdFxuICAgIGNvbnN0IGZvbnRQcm9taXNlID0gZG9jdW1lbnQuZm9udHM/LmxvYWRcbiAgICAgID8gUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgICBQcm9taXNlLmFsbChbXG4gICAgICAgICAgICBkb2N1bWVudC5mb250cy5sb2FkKCc0OHB4IExpbGl0YU9uZScpLFxuICAgICAgICAgICAgZG9jdW1lbnQuZm9udHMubG9hZCgnMThweCBWYXJlbGFSb3VuZCcpLFxuICAgICAgICAgIF0pLnRoZW4oKCkgPT4gZG9jdW1lbnQuZm9udHMucmVhZHkpLFxuICAgICAgICAgIG5ldyBQcm9taXNlKChyKSA9PiBzZXRUaW1lb3V0KHIsIDcwMCkpLFxuICAgICAgICBdKVxuICAgICAgOiBQcm9taXNlLnJlc29sdmUoKTtcblxuICAgIFByb21pc2UuYWxsKFtmb250UHJvbWlzZSwgbG9hZFNhdmUoKV0pLnRoZW4oKFssIHNhdmVdKSA9PiB7XG4gICAgICB0aGlzLmZvbnRzUmVhZHkgPSB0cnVlO1xuICAgICAgdGhpcy5zYXZlRGF0YSA9IHNhdmU7XG4gICAgICB0aGlzLnJlZ2lzdHJ5LnNldCgnc2F2ZURhdGEnLCBzYXZlKTtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1RpdGxlU2NlbmUnKTtcbiAgICB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ2Nhbnlvbl9icmlkZ2Vfd2VhdmVyX3NhdmVfdjEnO1xuY29uc3QgbWVtb3J5U3RvcmUgPSBuZXcgTWFwPHN0cmluZywgdW5rbm93bj4oKTtcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hlc3RVbmxvY2tlZDogMSxcbiAgc3RhcnNQZXJMZXZlbDoge30sXG4gIGJlc3RTY29yZTogMCxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuZnVuY3Rpb24gc2FuaXRpemVTYXZlKHJhdzogdW5rbm93bik6IFNhdmVEYXRhIHtcbiAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICByZXR1cm4gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIH1cbiAgY29uc3Qgb2JqID0gcmF3IGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+O1xuICBjb25zdCBzdGFyc1JhdyA9IG9iai5zdGFyc1BlckxldmVsICYmIHR5cGVvZiBvYmouc3RhcnNQZXJMZXZlbCA9PT0gJ29iamVjdCdcbiAgICA/IChvYmouc3RhcnNQZXJMZXZlbCBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICA6IHt9O1xuICBjb25zdCBzdGFyc1BlckxldmVsOiBSZWNvcmQ8bnVtYmVyLCBudW1iZXI+ID0ge307XG4gIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKHN0YXJzUmF3KSkge1xuICAgIGNvbnN0IGlkeCA9IE51bWJlcihrKTtcbiAgICBpZiAoTnVtYmVyLmlzSW50ZWdlcihpZHgpICYmIE51bWJlci5pc0Zpbml0ZSh2KSkge1xuICAgICAgc3RhcnNQZXJMZXZlbFtpZHhdID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMywgTnVtYmVyKHYpKSk7XG4gICAgfVxuICB9XG4gIHJldHVybiB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBoaWdoZXN0VW5sb2NrZWQ6IE51bWJlci5pc0Zpbml0ZShvYmouaGlnaGVzdFVubG9ja2VkKVxuICAgICAgPyBNYXRoLm1heCgxLCBNYXRoLm1pbig2LCBNYXRoLmZsb29yKE51bWJlcihvYmouaGlnaGVzdFVubG9ja2VkKSkpKVxuICAgICAgOiAxLFxuICAgIHN0YXJzUGVyTGV2ZWwsXG4gICAgYmVzdFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUob2JqLmJlc3RTY29yZSkgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKE51bWJlcihvYmouYmVzdFNjb3JlKSkpIDogMCxcbiAgICBtdXRlZDogQm9vbGVhbihvYmoubXV0ZWQpLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFNhdmUoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCBzdG9yYWdlID0gd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgcmVzdWx0ID0gYXdhaXQgUHJvbWlzZS5yYWNlKFtcbiAgICAgICAgc3RvcmFnZS5nZXQ8dW5rbm93bj4oU0FWRV9LRVksIG51bGwpLFxuICAgICAgICBuZXcgUHJvbWlzZTxudWxsPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dCgoKSA9PiByZXNvbHZlKG51bGwpLCA2MDApKSxcbiAgICAgIF0pO1xuICAgICAgcmV0dXJuIHNhbml0aXplU2F2ZShyZXN1bHQpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IHdpbmRvdy5sb2NhbFN0b3JhZ2UuZ2V0SXRlbShTQVZFX0tFWSk7XG4gICAgaWYgKHJhdykgcmV0dXJuIHNhbml0aXplU2F2ZShKU09OLnBhcnNlKHJhdykpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBGYWxsYmFjayB0byBpbi1tZW1vcnkgbWFwIGluIHNhbmRib3hlZCBpZnJhbWVzXG4gICAgY29uc3QgbWVtID0gbWVtb3J5U3RvcmUuZ2V0KFNBVkVfS0VZKTtcbiAgICBpZiAobWVtKSByZXR1cm4gc2FuaXRpemVTYXZlKG1lbSk7XG4gIH1cbiAgcmV0dXJuIHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gd3JpdGVTYXZlKGRhdGE6IFNhdmVEYXRhKTogdm9pZCB7XG4gIGNvbnN0IGNsZWFuID0gc2FuaXRpemVTYXZlKGRhdGEpO1xuICBtZW1vcnlTdG9yZS5zZXQoU0FWRV9LRVksIGNsZWFuKTtcbiAgY29uc3Qgc3RvcmFnZSA9IHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgc3RvcmFnZS5zZXQoU0FWRV9LRVksIGNsZWFuKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgcmV0dXJuO1xuICB9XG4gIHRyeSB7XG4gICAgd2luZG93LmxvY2FsU3RvcmFnZS5zZXRJdGVtKFNBVkVfS0VZLCBKU09OLnN0cmluZ2lmeShjbGVhbikpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgc2FuZGJveGVkIHN0b3JhZ2UgcmVzdHJpY3Rpb25cbiAgfVxufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShnZXR0ZXI6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKCgpID0+ICh7IFtTQVZFX0tFWV06IHNhbml0aXplU2F2ZShnZXR0ZXIoKSkgfSksIHtcbiAgICAgIGludGVydmFsTXM6IDEyMDAwLFxuICAgIH0pO1xuICB9XG4gIHJldHVybiAoKSA9PiB7fTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBBdWRpb01hbmFnZXIgfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBERUZBVUxUX1NBVkUgfSBmcm9tICcuLi9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIFRpdGxlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIHNreSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBtZXNhcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGxlZnRDbGlmZiE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSByaWdodENsaWZmITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJyaWRnZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzYW1wbGVQbGFua3M6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgd2VhdmVyITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSBjYXJ0ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJpcmQhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIGxhbnRlcm5HbG93czogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBmaXJlZmxpZXM6IHsgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7IGJhc2VYOiBudW1iZXI7IGJhc2VZOiBudW1iZXI7IHBoYXNlOiBudW1iZXI7IHNwZWVkOiBudW1iZXIgfVtdID0gW107XG5cbiAgcHJpdmF0ZSB1aUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdGl0bGVQbGF0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0aXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdWJ0aXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwbGF5QnRuQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBwbGF5QnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGxheUJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwcm9ncmVzc1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBhdWRpbyE6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBzdGFydGluZyA9IGZhbHNlO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnVGl0bGVTY2VuZScgfSk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydGluZyA9IGZhbHNlO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gICAgdGhpcy5zYW1wbGVQbGFua3MgPSBbXTtcbiAgICB0aGlzLmxhbnRlcm5HbG93cyA9IFtdO1xuICAgIHRoaXMuZmlyZWZsaWVzID0gW107XG5cbiAgICBjb25zdCBzYXZlID0gKHRoaXMucmVnaXN0cnkuZ2V0KCdzYXZlRGF0YScpIGFzIFNhdmVEYXRhIHwgdW5kZWZpbmVkKSA/PyBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgICB0aGlzLmF1ZGlvID0gbmV3IEF1ZGlvTWFuYWdlcih0aGlzLCBzYXZlLm11dGVkKTtcbiAgICB0aGlzLnJlZ2lzdHJ5LnNldCgnYXVkaW9NYW5hZ2VyJywgdGhpcy5hdWRpbyk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIGxheWVyc1xuICAgIHRoaXMuc2t5ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Nhbnlvbl9za3knKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDApO1xuICAgIHRoaXMubWVzYXMgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIDIwNDgsIDEwMjQsICdjYW55b25fbWlkJykuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoMSk7XG5cbiAgICAvLyBCcmlkZ2UgZ3JhcGhpY3NcbiAgICB0aGlzLmJyaWRnZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMyk7XG5cbiAgICAvLyBTYW1wbGUgQUIgcGF0dGVybiBwbGFua3MgYWNyb3NzIHRoZSB0aXRsZSBicmlkZ2VcbiAgICBjb25zdCBwcmV2aWV3U2VxID0gWzAsIDEsIDAsIDEsIDAsIDFdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgcHJldmlld1NlcS5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgcCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdwbGFua190aWxlcycsIHByZXZpZXdTZXFbaV0pLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoNCk7XG4gICAgICB0aGlzLnNhbXBsZVBsYW5rcy5wdXNoKHApO1xuICAgIH1cblxuICAgIC8vIExlZnQgJiByaWdodCBjbGlmZnNcbiAgICB0aGlzLmxlZnRDbGlmZiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjbGlmZl9sZWRnZScpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5yaWdodENsaWZmID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NsaWZmX2xlZGdlJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXRGbGlwWCh0cnVlKS5zZXREZXB0aCg1KTtcblxuICAgIC8vIExhbnRlcm4gZ2xvd3NcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdnbG93X29yYicpLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpLnNldEFscGhhKDAuNykuc2V0RGVwdGgoNik7XG4gICAgICB0aGlzLmxhbnRlcm5HbG93cy5wdXNoKGcpO1xuICAgIH1cblxuICAgIC8vIENoYXJhY3RlcnMgb24gdGhlIGxpdmUgdGl0bGUgc2NlbmVcbiAgICB0aGlzLmNhcnQgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbGFudGVybl9jYXJ0Jykuc2V0T3JpZ2luKDAuNSwgMC45Nikuc2V0RGVwdGgoNik7XG4gICAgdGhpcy53ZWF2ZXIgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgJ3dlYXZlcicpLnNldE9yaWdpbigwLjUsIDAuOTYpLnNldERlcHRoKDcpO1xuICAgIHRoaXMuYmlyZCA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCAncmVzY3VlX2JpcmRfZmx5JywgMikuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCg4KTtcbiAgICB0aGlzLmJpcmQucGxheSgnYmlyZC1mbHknKTtcblxuICAgIC8vIEF0bW9zcGhlcmljIHR3aWxpZ2h0IGZpcmVmbGllc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTY7IGkrKykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZ2xvd19vcmInKS5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKS5zZXREZXB0aCg5KTtcbiAgICAgIHRoaXMuZmlyZWZsaWVzLnB1c2goe1xuICAgICAgICBzcHJpdGU6IHNwLFxuICAgICAgICBiYXNlWDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgYmFzZVk6IDAuMTUgKyBNYXRoLnJhbmRvbSgpICogMC42NSxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgc3BlZWQ6IDAuNiArIE1hdGgucmFuZG9tKCkgKiAxLjEsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBUaXRsZSBVSSBjb250YWluZXIgKGluLWNhbnZhcyBzdG9yeWJvb2sgcGFwZXItY3JhZnQgYmFubmVyKVxuICAgIHRoaXMudWlDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjApO1xuICAgIHRoaXMudGl0bGVQbGF0ZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy50aXRsZVRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdDYW55b24gQnJpZGdlIFdlYXZlcicsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICc1MnB4JyxcbiAgICAgIGNvbG9yOiAnI2ZmZjZkYycsXG4gICAgICBzdHJva2U6ICcjMjQxYjNkJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogOCxcbiAgICAgIHNoYWRvdzogeyBvZmZzZXRYOiAwLCBvZmZzZXRZOiA1LCBjb2xvcjogJyMxNTEwMjknLCBibHVyOiA2LCBmaWxsOiB0cnVlIH0sXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnN1YnRpdGxlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ01hdGNoIHRoZSBwYXR0ZXJuIHRvIGd1aWRlIHRoZSBsYW50ZXJuIGNhcmF2YW4hJywge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICBjb2xvcjogJyNmZmUyOWMnLFxuICAgICAgc3Ryb2tlOiAnIzFlMTkzOCcsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCB0b3RhbFN0YXJzID0gT2JqZWN0LnZhbHVlcyhzYXZlLnN0YXJzUGVyTGV2ZWwpLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApO1xuICAgIGNvbnN0IHByb2dNc2cgPSB0b3RhbFN0YXJzID4gMCA/IGBcdTI2MDUgJHt0b3RhbFN0YXJzfSAvIDE4IFN0YXJzIEVhcm5lZCAgIFx1MjAyMiAgIEJlc3QgU2NvcmU6ICR7c2F2ZS5iZXN0U2NvcmV9YCA6ICc2IFBhdHRlcm4gU3BhbnMgIFx1MjAyMiAgQUIsIEFBQiwgQUJDICYgR3Jvd2luZyBQYXR0ZXJucyc7XG4gICAgdGhpcy5wcm9ncmVzc1RleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsIHByb2dNc2csIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgY29sb3I6ICcjZDZlNGZmJyxcbiAgICAgIHN0cm9rZTogJyMxNjFiMzMnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gVGFjdGlsZSBQbGF5IGJ1dHRvblxuICAgIHRoaXMucGxheUJ0bkNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLnBsYXlCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5wbGF5QnRuVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1BMQVknLCB7XG4gICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMzRweCcsXG4gICAgICBjb2xvcjogJyMyYTE4MDgnLFxuICAgICAgc3Ryb2tlOiAnI2ZmZWVjMicsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnBsYXlCdG5Db250YWluZXIuYWRkKFt0aGlzLnBsYXlCdG5CZywgdGhpcy5wbGF5QnRuVGV4dF0pO1xuICAgIHRoaXMuZHJhd1BsYXlCdXR0b24oZmFsc2UpO1xuXG4gICAgY29uc3QgaGl0QXJlYSA9IG5ldyBQaGFzZXIuR2VvbS5SZWN0YW5nbGUoLTExNSwgLTM0LCAyMzAsIDY4KTtcbiAgICB0aGlzLnBsYXlCdG5Db250YWluZXIuc2V0SW50ZXJhY3RpdmUoaGl0QXJlYSwgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKTtcbiAgICB0aGlzLnBsYXlCdG5Db250YWluZXIuaW5wdXQhLmN1cnNvciA9ICdwb2ludGVyJztcblxuICAgIHRoaXMucGxheUJ0bkNvbnRhaW5lci5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICB0aGlzLmRyYXdQbGF5QnV0dG9uKHRydWUpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHsgdGFyZ2V0czogdGhpcy5wbGF5QnRuQ29udGFpbmVyLCBzY2FsZTogMS4wNiwgZHVyYXRpb246IDExMCwgZWFzZTogJ0JhY2suT3V0JyB9KTtcbiAgICB9KTtcbiAgICB0aGlzLnBsYXlCdG5Db250YWluZXIub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICB0aGlzLmRyYXdQbGF5QnV0dG9uKGZhbHNlKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7IHRhcmdldHM6IHRoaXMucGxheUJ0bkNvbnRhaW5lciwgc2NhbGU6IDEuMCwgZHVyYXRpb246IDExMCB9KTtcbiAgICB9KTtcbiAgICB0aGlzLnBsYXlCdG5Db250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudWlDb250YWluZXIuYWRkKFt0aGlzLnRpdGxlUGxhdGUsIHRoaXMudGl0bGVUZXh0LCB0aGlzLnN1YnRpdGxlVGV4dCwgdGhpcy5wbGF5QnRuQ29udGFpbmVyLCB0aGlzLnByb2dyZXNzVGV4dF0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc3RhcnRcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHRoaXMuc3RhcnRHYW1lKCkpO1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4gdGhpcy5zdGFydEdhbWUoKSk7XG5cbiAgICB0aGlzLmxheW91dCgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMubGF5b3V0LCB0aGlzKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmxheW91dCwgdGhpcyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnN5bmNIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BsYXlCdXR0b24oaG92ZXI6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnBsYXlCdG5CZy5jbGVhcigpO1xuICAgIGNvbnN0IHcgPSAyMjA7XG4gICAgY29uc3QgaCA9IDY0O1xuICAgIC8vIERyb3Agc2hhZG93XG4gICAgdGhpcy5wbGF5QnRuQmcuZmlsbFN0eWxlKDB4MTYxMjI5LCAwLjU1KTtcbiAgICB0aGlzLnBsYXlCdG5CZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIgKyA2LCB3LCBoLCAyMCk7XG4gICAgLy8gV2FybSBhbWJlciBwYXBlciBidXR0b25cbiAgICB0aGlzLnBsYXlCdG5CZy5maWxsU3R5bGUoaG92ZXIgPyAweGZmZDE2NiA6IDB4ZjRiOTQyLCAxKTtcbiAgICB0aGlzLnBsYXlCdG5CZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDIwKTtcbiAgICAvLyBJbm5lciBwYXBlciBoaWdobGlnaHRcbiAgICB0aGlzLnBsYXlCdG5CZy5saW5lU3R5bGUoNCwgaG92ZXIgPyAweGZmZjdkYyA6IDB4ZmZlNDllLCAxKTtcbiAgICB0aGlzLnBsYXlCdG5CZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIgKyAzLCAtaCAvIDIgKyAzLCB3IC0gNiwgaCAtIDYsIDE3KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnN0YXJ0aW5nKSByZXR1cm47XG4gICAgdGhpcy5zdGFydGluZyA9IHRydWU7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X2NsaWNrJywgMC43KTtcbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdHYW1lU2NlbmUnLCB7IGxldmVsSW5kZXg6IDAsIHNjb3JlOiAwIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA3MDA7XG5cbiAgICAvLyBTa3kgY292ZXJcbiAgICBjb25zdCBza3lTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5za3kuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShza3lTY2FsZSk7XG5cbiAgICAvLyBNZXNhcyBhbG9uZyBib3R0b21cbiAgICBjb25zdCBtZXNhU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgKGggKiAwLjU1KSAvIDEwMjQpO1xuICAgIHRoaXMubWVzYXMuc2V0UG9zaXRpb24odyAvIDIsIGggKyAxMCkuc2V0U2l6ZSh3IC8gbWVzYVNjYWxlLCAxMDI0KS5zZXRTY2FsZShtZXNhU2NhbGUpO1xuXG4gICAgLy8gQ2xpZmZzXG4gICAgY29uc3QgY2xpZmZTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKGggLyA3MjAsIDAuNDUsIDAuOTIpO1xuICAgIGNvbnN0IGJyaWRnZVkgPSBoICogKGNvbXBhY3QgPyAwLjc2IDogMC43Mik7XG4gICAgY29uc3QgY2xpZmZPZmZzZXRYID0gTWF0aC5tYXgoNzAsIHcgKiAwLjExKTtcbiAgICB0aGlzLmxlZnRDbGlmZi5zZXRQb3NpdGlvbihjbGlmZk9mZnNldFgsIGJyaWRnZVkgKyAxOCAqIGNsaWZmU2NhbGUpLnNldFNjYWxlKGNsaWZmU2NhbGUpO1xuICAgIHRoaXMucmlnaHRDbGlmZi5zZXRQb3NpdGlvbih3IC0gY2xpZmZPZmZzZXRYLCBicmlkZ2VZICsgMTggKiBjbGlmZlNjYWxlKS5zZXRTY2FsZShjbGlmZlNjYWxlKTtcblxuICAgIC8vIExhbnRlcm4gZ2xvd3MgYXQgY2xpZmYgaG9va3NcbiAgICB0aGlzLmxhbnRlcm5HbG93c1swXS5zZXRQb3NpdGlvbihjbGlmZk9mZnNldFggKyA5NSAqIGNsaWZmU2NhbGUsIGJyaWRnZVkgLSA5MiAqIGNsaWZmU2NhbGUpLnNldFNjYWxlKDEuOCAqIGNsaWZmU2NhbGUpO1xuICAgIHRoaXMubGFudGVybkdsb3dzWzFdLnNldFBvc2l0aW9uKHcgLSBjbGlmZk9mZnNldFggLSA5NSAqIGNsaWZmU2NhbGUsIGJyaWRnZVkgLSA5MiAqIGNsaWZmU2NhbGUpLnNldFNjYWxlKDEuOCAqIGNsaWZmU2NhbGUpO1xuXG4gICAgLy8gU2FtcGxlIHBsYW5rcyBhY3Jvc3MgdGhlIHNwYW5cbiAgICBjb25zdCBzcGFuTGVmdCA9IGNsaWZmT2Zmc2V0WCArIDk1ICogY2xpZmZTY2FsZTtcbiAgICBjb25zdCBzcGFuUmlnaHQgPSB3IC0gY2xpZmZPZmZzZXRYIC0gOTUgKiBjbGlmZlNjYWxlO1xuICAgIGNvbnN0IHNwYW5XID0gTWF0aC5tYXgoMTYwLCBzcGFuUmlnaHQgLSBzcGFuTGVmdCk7XG4gICAgY29uc3QgcGxhbmtDb3VudCA9IHRoaXMuc2FtcGxlUGxhbmtzLmxlbmd0aDtcbiAgICBjb25zdCBwbGFua0Rpc3BsYXlTaXplID0gTWF0aC5taW4oKHNwYW5XIC8gcGxhbmtDb3VudCkgKiAwLjgyLCBjb21wYWN0ID8gNDQgOiA2NCk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHBsYW5rQ291bnQ7IGkrKykge1xuICAgICAgY29uc3QgdCA9IChpICsgMC41KSAvIHBsYW5rQ291bnQ7XG4gICAgICBjb25zdCBweCA9IHNwYW5MZWZ0ICsgdCAqIHNwYW5XO1xuICAgICAgY29uc3Qgc2FnID0gTWF0aC5zaW4odCAqIE1hdGguUEkpICogKGNvbXBhY3QgPyAxMiA6IDIwKTtcbiAgICAgIHRoaXMuc2FtcGxlUGxhbmtzW2ldXG4gICAgICAgIC5zZXRQb3NpdGlvbihweCwgYnJpZGdlWSArIHNhZylcbiAgICAgICAgLnNldFNjYWxlKHBsYW5rRGlzcGxheVNpemUgLyAyNTYpO1xuICAgIH1cblxuICAgIC8vIENoYXJhY3RlcnNcbiAgICBjb25zdCBjaGFyU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChoIC8gNzIwLCAwLjQyLCAwLjc4KSAqIDAuNTI7XG4gICAgdGhpcy5jYXJ0LnNldFBvc2l0aW9uKHNwYW5MZWZ0ICsgc3BhblcgKiAwLjI1LCBicmlkZ2VZICsgMikuc2V0U2NhbGUoY2hhclNjYWxlICogMC45Mik7XG4gICAgdGhpcy53ZWF2ZXIuc2V0UG9zaXRpb24oc3BhbkxlZnQgKyBzcGFuVyAqIDAuNTgsIGJyaWRnZVkgKyAyKS5zZXRTY2FsZShjaGFyU2NhbGUgKiAwLjg1KTtcbiAgICB0aGlzLmJpcmQuc2V0U2NhbGUoY2hhclNjYWxlICogMC41KTtcblxuICAgIC8vIFRpdGxlIFVJXG4gICAgdGhpcy51aUNvbnRhaW5lci5zZXRQb3NpdGlvbih3IC8gMiwgaCAqIChjb21wYWN0ID8gMC4zMiA6IDAuMzQpKTtcbiAgICBjb25zdCB0aXRsZVNpemUgPSBjb21wYWN0ID8gTWF0aC5taW4oMzYsIE1hdGguZmxvb3IodyAqIDAuMDY1KSkgOiBNYXRoLm1pbig1OCwgTWF0aC5mbG9vcih3ICogMC4wNTgpKTtcbiAgICBjb25zdCBzdWJTaXplID0gY29tcGFjdCA/IDE1IDogMjE7XG4gICAgdGhpcy50aXRsZVRleHQuc2V0Rm9udFNpemUoYCR7dGl0bGVTaXplfXB4YCkuc2V0UG9zaXRpb24oMCwgY29tcGFjdCA/IC01NCA6IC03OCk7XG4gICAgdGhpcy5zdWJ0aXRsZVRleHQuc2V0Rm9udFNpemUoYCR7c3ViU2l6ZX1weGApLnNldFBvc2l0aW9uKDAsIGNvbXBhY3QgPyAtMTQgOiAtMjIpO1xuICAgIHRoaXMucGxheUJ0bkNvbnRhaW5lci5zZXRQb3NpdGlvbigwLCBjb21wYWN0ID8gMzggOiA0OCkuc2V0U2NhbGUoY29tcGFjdCA/IDAuODQgOiAxKTtcbiAgICB0aGlzLnByb2dyZXNzVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnKS5zZXRQb3NpdGlvbigwLCBjb21wYWN0ID8gODQgOiAxMDYpO1xuXG4gICAgLy8gU29mdCBwYXBlci1jcmFmdCBiYWNrZHJvcCByaWJib24gYmVoaW5kIHRpdGxlIHRleHRcbiAgICB0aGlzLnRpdGxlUGxhdGUuY2xlYXIoKTtcbiAgICBjb25zdCBwbGF0ZVcgPSBNYXRoLm1pbih3IC0gMzIsIE1hdGgubWF4KHRoaXMudGl0bGVUZXh0LndpZHRoICsgNjQsIHRoaXMuc3VidGl0bGVUZXh0LndpZHRoICsgNTIpKTtcbiAgICBjb25zdCBwbGF0ZUggPSBjb21wYWN0ID8gOTIgOiAxMjQ7XG4gICAgdGhpcy50aXRsZVBsYXRlLmZpbGxTdHlsZSgweDFiMjM0NywgMC43OCk7XG4gICAgdGhpcy50aXRsZVBsYXRlLmZpbGxSb3VuZGVkUmVjdCgtcGxhdGVXIC8gMiwgKGNvbXBhY3QgPyAtODQgOiAtMTE4KSwgcGxhdGVXLCBwbGF0ZUgsIDIyKTtcbiAgICB0aGlzLnRpdGxlUGxhdGUubGluZVN0eWxlKDMsIDB4ZjRiOTQyLCAwLjcyKTtcbiAgICB0aGlzLnRpdGxlUGxhdGUuc3Ryb2tlUm91bmRlZFJlY3QoLXBsYXRlVyAvIDIsIChjb21wYWN0ID8gLTg0IDogLTExOCksIHBsYXRlVywgcGxhdGVILCAyMik7XG5cbiAgICB0aGlzLmRyYXdCcmlkZ2VSb3BlcyhzcGFuTGVmdCwgc3BhblJpZ2h0LCBicmlkZ2VZLCBjb21wYWN0ID8gMTIgOiAyMCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdCcmlkZ2VSb3BlcyhsZWZ0WDogbnVtYmVyLCByaWdodFg6IG51bWJlciwgYmFzZVk6IG51bWJlciwgc2FnTWF4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmJyaWRnZUdmeC5jbGVhcigpO1xuICAgIGNvbnN0IHN0ZXBzID0gMjQ7XG4gICAgY29uc3Qgc3dheSA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDEuNCkgKiAzO1xuXG4gICAgLy8gTG93ZXIgc3VwcG9ydCByb3BlXG4gICAgdGhpcy5icmlkZ2VHZngubGluZVN0eWxlKDYsIDB4NmI0YTJiLCAxKTtcbiAgICB0aGlzLmJyaWRnZUdmeC5iZWdpblBhdGgoKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBzdGVwczsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gaSAvIHN0ZXBzO1xuICAgICAgY29uc3QgeCA9IFBoYXNlci5NYXRoLkxpbmVhcihsZWZ0WCwgcmlnaHRYLCB0KTtcbiAgICAgIGNvbnN0IHkgPSBiYXNlWSArIE1hdGguc2luKHQgKiBNYXRoLlBJKSAqIChzYWdNYXggKyBzd2F5KSArIDEyO1xuICAgICAgaWYgKGkgPT09IDApIHRoaXMuYnJpZGdlR2Z4Lm1vdmVUbyh4LCB5KTtcbiAgICAgIGVsc2UgdGhpcy5icmlkZ2VHZngubGluZVRvKHgsIHkpO1xuICAgIH1cbiAgICB0aGlzLmJyaWRnZUdmeC5zdHJva2VQYXRoKCk7XG5cbiAgICAvLyBVcHBlciBoYW5kcmFpbCByb3BlXG4gICAgdGhpcy5icmlkZ2VHZngubGluZVN0eWxlKDQsIDB4Yzc5YTYzLCAwLjkpO1xuICAgIHRoaXMuYnJpZGdlR2Z4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gc3RlcHM7XG4gICAgICBjb25zdCB4ID0gUGhhc2VyLk1hdGguTGluZWFyKGxlZnRYLCByaWdodFgsIHQpO1xuICAgICAgY29uc3QgeSA9IGJhc2VZIC0gNDYgKyBNYXRoLnNpbih0ICogTWF0aC5QSSkgKiAoc2FnTWF4ICogMS4yICsgc3dheSk7XG4gICAgICBpZiAoaSA9PT0gMCkgdGhpcy5icmlkZ2VHZngubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSB0aGlzLmJyaWRnZUdmeC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIHRoaXMuYnJpZGdlR2Z4LnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0hhbmRsZSgpOiB2b2lkIHtcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5sZXZlbCA9IDE7XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhLCA1MCkgLyAxMDAwO1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIC8vIEdlbnRsZSBtZXNhIGRyaWZ0XG4gICAgdGhpcy5tZXNhcy50aWxlUG9zaXRpb25YICs9IGR0ICogODtcblxuICAgIC8vIEJpcmQgc29hcmluZyBncmFjZWZ1bGx5IGluIHVwcGVyIHJpZ2h0IHR3aWxpZ2h0IHNreVxuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBiaXJkWCA9ICgodGhpcy5lbGFwc2VkICogNTUpICUgKHcgKyAxODApKSAtIDkwO1xuICAgIGNvbnN0IGJpcmRZID0gaCAqIDAuMTYgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyLjIpICogMTQ7XG4gICAgdGhpcy5iaXJkLnNldFBvc2l0aW9uKGJpcmRYLCBiaXJkWSk7XG5cbiAgICAvLyBMYW50ZXJuIHB1bHNlXG4gICAgY29uc3QgcHVsc2UgPSAwLjYyICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMy4xKSAqIDAuMTQ7XG4gICAgZm9yIChjb25zdCBnIG9mIHRoaXMubGFudGVybkdsb3dzKSB7XG4gICAgICBnLnNldEFscGhhKHB1bHNlKTtcbiAgICB9XG5cbiAgICAvLyBGaXJlZmxpZXNcbiAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5maXJlZmxpZXMpIHtcbiAgICAgIGNvbnN0IGZ4ID0gZi5iYXNlWCAqIHcgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiBmLnNwZWVkICsgZi5waGFzZSkgKiAyODtcbiAgICAgIGNvbnN0IGZ5ID0gZi5iYXNlWSAqIGggKyBNYXRoLmNvcyh0aGlzLmVsYXBzZWQgKiBmLnNwZWVkICogMC44ICsgZi5waGFzZSkgKiAxODtcbiAgICAgIGNvbnN0IGFscGhhID0gMC4yNSArIDAuNTUgKiAoMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMi41ICsgZi5waGFzZSkpO1xuICAgICAgZi5zcHJpdGUuc2V0UG9zaXRpb24oZngsIGZ5KS5zZXRBbHBoYShhbHBoYSkuc2V0U2NhbGUoMC4yICsgYWxwaGEgKiAwLjE4KTtcbiAgICB9XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ3NmeF9waWNrJ1xuICB8ICdzZnhfcGxhY2UnXG4gIHwgJ3NmeF9yZW1vdmUnXG4gIHwgJ3NmeF9jbGljaydcbiAgfCAnc2Z4X2NhcnRfcm9sbCdcbiAgfCAnc2Z4X2NvbGxhcHNlJ1xuICB8ICdzZnhfYmlyZF9yZXNjdWUnXG4gIHwgJ3NmeF9oaW50J1xuICB8ICdzZnhfc3VjY2Vzcyc7XG5cbmV4cG9ydCBjbGFzcyBBdWRpb01hbmFnZXIge1xuICBwcml2YXRlIHNjZW5lOiBQaGFzZXIuU2NlbmU7XG4gIHByaXZhdGUgYmdtPzogUGhhc2VyLlNvdW5kLkJhc2VTb3VuZDtcbiAgcHJpdmF0ZSB1bmxvY2tlZCA9IGZhbHNlO1xuICBwdWJsaWMgbXV0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogUGhhc2VyLlNjZW5lLCBtdXRlZCA9IGZhbHNlKSB7XG4gICAgdGhpcy5zY2VuZSA9IHNjZW5lO1xuICAgIHRoaXMubXV0ZWQgPSBtdXRlZDtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51bmxvY2tlZCkge1xuICAgICAgaWYgKCF0aGlzLm11dGVkICYmIHRoaXMuYmdtICYmICF0aGlzLmJnbS5pc1BsYXlpbmcpIHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLnVubG9ja2VkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgY29uc3QgY3R4ID0gKHRoaXMuc2NlbmUuc291bmQgYXMgdW5rbm93biBhcyB7IGNvbnRleHQ/OiBBdWRpb0NvbnRleHQgfSkuY29udGV4dDtcbiAgICAgIGlmIChjdHggJiYgY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBjdHgucmVzdW1lKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gaWdub3JlXG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKCdiZ21fdHdpbGlnaHQnKSkge1xuICAgICAgY29uc3QgZXhpc3RpbmcgPSB0aGlzLnNjZW5lLnNvdW5kLmdldCgnYmdtX3R3aWxpZ2h0Jyk7XG4gICAgICB0aGlzLmJnbSA9IGV4aXN0aW5nID8/IHRoaXMuc2NlbmUuc291bmQuYWRkKCdiZ21fdHdpbGlnaHQnLCB7XG4gICAgICAgIGxvb3A6IHRydWUsXG4gICAgICAgIHZvbHVtZTogMC4zNCxcbiAgICAgIH0pO1xuICAgICAgaWYgKCF0aGlzLm11dGVkICYmICF0aGlzLmJnbS5pc1BsYXlpbmcpIHtcbiAgICAgICAgdGhpcy5iZ20ucGxheSgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleTogU2Z4S2V5LCB2b2x1bWUgPSAwLjY1KTogdm9pZCB7XG4gICAgaWYgKHRoaXMubXV0ZWQpIHJldHVybjtcbiAgICBpZiAoIXRoaXMuc2NlbmUuY2FjaGUuYXVkaW8uZXhpc3RzKGtleSkpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgdGhpcy5zY2VuZS5zb3VuZC5wbGF5KGtleSwgeyB2b2x1bWUgfSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBpZ25vcmUgYXV0b3BsYXkgYmxvY2tzIGJlZm9yZSBmaXJzdCBnZXN0dXJlXG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tdXRlZCA9ICF0aGlzLm11dGVkO1xuICAgIGlmICh0aGlzLmJnbSkge1xuICAgICAgaWYgKHRoaXMubXV0ZWQpIHtcbiAgICAgICAgdGhpcy5iZ20ucGF1c2UoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5iZ20uaXNQYXVzZWQpIHtcbiAgICAgICAgdGhpcy5iZ20ucmVzdW1lKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiB0aGlzLm11dGVkO1xuICB9XG5cbiAgcHVibGljIHNldE11dGVkKG11dGU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVkID0gbXV0ZTtcbiAgICBpZiAodGhpcy5iZ20pIHtcbiAgICAgIGlmICh0aGlzLm11dGVkICYmIHRoaXMuYmdtLmlzUGxheWluZykge1xuICAgICAgICB0aGlzLmJnbS5wYXVzZSgpO1xuICAgICAgfSBlbHNlIGlmICghdGhpcy5tdXRlZCAmJiB0aGlzLnVubG9ja2VkICYmICF0aGlzLmJnbS5pc1BsYXlpbmcpIHtcbiAgICAgICAgaWYgKHRoaXMuYmdtLmlzUGF1c2VkKSB0aGlzLmJnbS5yZXN1bWUoKTtcbiAgICAgICAgZWxzZSB0aGlzLmJnbS5wbGF5KCk7XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgTEVWRUxTLCBUSUxFUyB9IGZyb20gJy4uL2xldmVscyc7XG5pbXBvcnQgeyBERUZBVUxUX1NBVkUsIHJlZ2lzdGVyQXV0b1NhdmUsIHdyaXRlU2F2ZSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IEdhbWVTY3JlZW4sIExldmVsRGVmLCBTYXZlRGF0YSwgVGlsZVR5cGUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBHYW1lSW5pdERhdGEge1xuICBsZXZlbEluZGV4PzogbnVtYmVyO1xuICBzY29yZT86IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFBsYW5rU2xvdCB7XG4gIGluZGV4OiBudW1iZXI7XG4gIGlzR2FwOiBib29sZWFuO1xuICBleHBlY3RlZDogVGlsZVR5cGU7XG4gIHBsYWNlZDogVGlsZVR5cGUgfCBudWxsO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgc3ByaXRlPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBzbG90RnJhbWU/OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHF1ZXN0aW9uTWFyaz86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwaW5Eb3Q/OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBoaXRab25lPzogUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG59XG5cbmV4cG9ydCBjbGFzcyBHYW1lU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGxldmVsSW5kZXggPSAwO1xuICBwcml2YXRlIGxldmVsRGVmITogTGV2ZWxEZWY7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIG1pc3Rha2VzT25MZXZlbCA9IDA7XG4gIHByaXZhdGUgcGhhc2U6IEdhbWVTY3JlZW4gPSAncGxheWluZyc7XG5cbiAgcHJpdmF0ZSBzYXZlRGF0YSE6IFNhdmVEYXRhO1xuICBwcml2YXRlIGF1ZGlvITogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIHVuc3ViQXV0b1NhdmU/OiAoKSA9PiB2b2lkO1xuXG4gIC8vIFdvcmxkIGRpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIHNreSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBtZXNhcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5UaWxlU3ByaXRlO1xuICBwcml2YXRlIGxlZnRDbGlmZiE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSByaWdodENsaWZmITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGxhbnRlcm5HbG93czogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBicmlkZ2VHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaGludEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzZWxlY3RSaW5nR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgc2xvdHM6IFBsYW5rU2xvdFtdID0gW107XG4gIHByaXZhdGUgc2VsZWN0ZWRHYXBJbmRleCA9IC0xO1xuICBwcml2YXRlIHNlbGVjdGVkVGlsZTogVGlsZVR5cGUgPSAwO1xuICBwcml2YXRlIGhpbnRWaXNpYmxlID0gZmFsc2U7XG5cbiAgLy8gQ2hhcmFjdGVyc1xuICBwcml2YXRlIHdlYXZlciE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgd2VhdmVyVGFyZ2V0WCA9IDA7XG4gIHByaXZhdGUgd2VhdmVyV2Fsa2luZyA9IGZhbHNlO1xuICBwcml2YXRlIGNhcnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgY2FydExhbnRlcm5HbG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJpcmQhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuXG4gIC8vIEZpcmVmbGllcyAmIHRvYXN0XG4gIHByaXZhdGUgZmlyZWZsaWVzOiB7IHNwOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7IGJ4OiBudW1iZXI7IGJ5OiBudW1iZXI7IHBoYXNlOiBudW1iZXI7IHNwZDogbnVtYmVyIH1bXSA9IFtdO1xuICBwcml2YXRlIGJhbm5lckNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYmFubmVyQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYmFubmVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIEhVRFxuICBwcml2YXRlIGh1ZFRvcExlZnQhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGh1ZFRvcExlZnRCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBodWRMZXZlbExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkUGF0dGVybkxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBodWRUb3BSaWdodCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaHVkU2NvcmVCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBodWRTY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBoaW50QnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBoaW50QnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaGludEJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbXV0ZUJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBCb3R0b20gU2F0Y2hlbCBEb2NrXG4gIHByaXZhdGUgZG9ja0NvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZG9ja0JnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHBhbGV0dGVCdXR0b25zOiB7XG4gICAgdGlsZTogVGlsZVR5cGU7XG4gICAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICAgIGJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gICAgaWNvbjogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICAgIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICBrZXlCYWRnZT86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICB9W10gPSBbXTtcbiAgcHJpdmF0ZSBzZW5kQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzZW5kQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc2VuZEJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBoaW50UmliYm9uITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBoaW50UmliYm9uQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaGludFJpYmJvblRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBMZXZlbCBDbGVhciBvdmVybGF5IChpbi1jYW52YXMpXG4gIHByaXZhdGUgY2xlYXJPdmVybGF5PzogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBCcmlkZ2UgZ2VvbWV0cnkgY2FjaGVcbiAgcHJpdmF0ZSBzcGFuTGVmdCA9IDE4MDtcbiAgcHJpdmF0ZSBzcGFuUmlnaHQgPSAxMTAwO1xuICBwcml2YXRlIGJyaWRnZVkgPSA0NDA7XG4gIHByaXZhdGUgYnJpZGdlU2FnID0gMjA7XG4gIHByaXZhdGUgcGxhbmtTaXplID0gNzI7XG4gIHByaXZhdGUgY2hhclNjYWxlID0gMC40NTtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcblxuICAvLyBJbnB1dFxuICBwcml2YXRlIGN1cnNvcnM/OiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSBrZXlBPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlEPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBnYW1lcGFkQ29vbGRvd24gPSAwO1xuICBwcml2YXRlIGlzQ29hcnNlUG9pbnRlciA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnR2FtZVNjZW5lJyB9KTtcbiAgfVxuXG4gIGluaXQoZGF0YTogR2FtZUluaXREYXRhKTogdm9pZCB7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gUGhhc2VyLk1hdGguQ2xhbXAoZGF0YT8ubGV2ZWxJbmRleCA/PyAwLCAwLCBMRVZFTFMubGVuZ3RoIC0gMSk7XG4gICAgdGhpcy5zY29yZSA9IGRhdGE/LnNjb3JlID8/IDA7XG4gICAgdGhpcy5sZXZlbERlZiA9IExFVkVMU1t0aGlzLmxldmVsSW5kZXhdO1xuICAgIHRoaXMubWlzdGFrZXNPbkxldmVsID0gMDtcbiAgICB0aGlzLnBoYXNlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuaGludFZpc2libGUgPSBmYWxzZTtcbiAgICB0aGlzLnNlbGVjdGVkVGlsZSA9IHRoaXMubGV2ZWxEZWYucGFsZXR0ZVswXSA/PyAwO1xuICAgIHRoaXMuc2VsZWN0ZWRHYXBJbmRleCA9IHRoaXMubGV2ZWxEZWYuZ2Fwc1swXSA/PyAtMTtcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMud2VhdmVyV2Fsa2luZyA9IGZhbHNlO1xuICAgIHRoaXMuY2xlYXJPdmVybGF5ID0gdW5kZWZpbmVkO1xuICAgIHRoaXMuaXNDb2Fyc2VQb2ludGVyID0gdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuc2xvdHMgPSBbXTtcbiAgICB0aGlzLmxhbnRlcm5HbG93cyA9IFtdO1xuICAgIHRoaXMuZmlyZWZsaWVzID0gW107XG4gICAgdGhpcy5wYWxldHRlQnV0dG9ucyA9IFtdO1xuXG4gICAgdGhpcy5zYXZlRGF0YSA9ICh0aGlzLnJlZ2lzdHJ5LmdldCgnc2F2ZURhdGEnKSBhcyBTYXZlRGF0YSB8IHVuZGVmaW5lZCkgPz8gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgdGhpcy5hdWRpbyA9ICh0aGlzLnJlZ2lzdHJ5LmdldCgnYXVkaW9NYW5hZ2VyJykgYXMgQXVkaW9NYW5hZ2VyIHwgdW5kZWZpbmVkKSA/PyBuZXcgQXVkaW9NYW5hZ2VyKHRoaXMsIHRoaXMuc2F2ZURhdGEubXV0ZWQpO1xuICAgIHRoaXMucmVnaXN0cnkuc2V0KCdhdWRpb01hbmFnZXInLCB0aGlzLmF1ZGlvKTtcblxuICAgIHRoaXMudW5zdWJBdXRvU2F2ZSA9IHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gdGhpcy5zYXZlRGF0YSk7XG5cbiAgICAvLyAxLiBXb3JsZCBzY2VuZXJ5XG4gICAgdGhpcy5za3kgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY2FueW9uX3NreScpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDApO1xuICAgIHRoaXMubWVzYXMgPSB0aGlzLmFkZC50aWxlU3ByaXRlKDAsIDAsIDIwNDgsIDEwMjQsICdjYW55b25fbWlkJykuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoMSk7XG4gICAgdGhpcy5icmlkZ2VHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMpO1xuICAgIHRoaXMuaGludEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5zZWxlY3RSaW5nR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg4KTtcblxuICAgIHRoaXMubGVmdENsaWZmID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NsaWZmX2xlZGdlJykuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5yaWdodENsaWZmID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NsaWZmX2xlZGdlJykuc2V0T3JpZ2luKDAuNSkuc2V0RmxpcFgodHJ1ZSkuc2V0RGVwdGgoNik7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI7IGkrKykge1xuICAgICAgdGhpcy5sYW50ZXJuR2xvd3MucHVzaChcbiAgICAgICAgdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2dsb3dfb3JiJykuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERCkuc2V0QWxwaGEoMC42NSkuc2V0RGVwdGgoNylcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gMi4gQnVpbGQgYnJpZGdlIHBsYW5rIHNsb3RzXG4gICAgdGhpcy5idWlsZFNsb3RzKCk7XG5cbiAgICAvLyAzLiBDaGFyYWN0ZXJzIChDYXJ0IG9uIGxlZnQgY2xpZmYsIFdlYXZlciBvbiBicmlkZ2UsIFJlc2N1ZSBCaXJkIG9mZi1zY3JlZW4pXG4gICAgdGhpcy5jYXJ0ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2xhbnRlcm5fY2FydCcpLnNldE9yaWdpbigwLjUsIDAuOTQpLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLmNhcnRMYW50ZXJuR2xvdyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdnbG93X29yYicpLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpLnNldEFscGhhKDAuNTUpLnNldERlcHRoKDkpO1xuICAgIHRoaXMud2VhdmVyID0gdGhpcy5hZGQuc3ByaXRlKDAsIDAsICd3ZWF2ZXInKS5zZXRPcmlnaW4oMC41LCAwLjk2KS5zZXREZXB0aCgxMSk7XG4gICAgdGhpcy5iaXJkID0gdGhpcy5hZGQuc3ByaXRlKC0yMDAsIC0yMDAsICdyZXNjdWVfYmlyZF9mbHknLCAyKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgxNCkuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyA0LiBGaXJlZmxpZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE0OyBpKyspIHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2dsb3dfb3JiJykuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERCkuc2V0RGVwdGgoMTIpO1xuICAgICAgdGhpcy5maXJlZmxpZXMucHVzaCh7XG4gICAgICAgIHNwLFxuICAgICAgICBieDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgYnk6IDAuMTQgKyBNYXRoLnJhbmRvbSgpICogMC41NixcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgc3BkOiAwLjYgKyBNYXRoLnJhbmRvbSgpICogMC45LFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gNS4gQnVpbGQgSFVEICYgU2F0Y2hlbCBEb2NrXG4gICAgdGhpcy5idWlsZEh1ZCgpO1xuICAgIHRoaXMuYnVpbGREb2NrKCk7XG4gICAgdGhpcy5idWlsZEJhbm5lcigpO1xuXG4gICAgLy8gNi4gS2V5Ym9hcmQgY29udHJvbHNcbiAgICB0aGlzLmJpbmRLZXlib2FyZCgpO1xuXG4gICAgLy8gNy4gSW5pdGlhbCBsYXlvdXQgKyByZXNpemUgc3Vic2NyaXB0aW9uXG4gICAgdGhpcy5sYXlvdXQoKTtcbiAgICB0aGlzLnBsYWNlV2VhdmVyQXRTbG90KHRoaXMuc2VsZWN0ZWRHYXBJbmRleCA+PSAwID8gdGhpcy5zZWxlY3RlZEdhcEluZGV4IDogMCwgdHJ1ZSk7XG4gICAgdGhpcy5yZXNldENhcnRQb3NpdGlvbigpO1xuXG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5sYXlvdXQsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMubGF5b3V0LCB0aGlzKTtcbiAgICAgIHRoaXMudW5zdWJBdXRvU2F2ZT8uKCk7XG4gICAgfSk7XG5cbiAgICAvLyBSZWdpc3RlciBpbnRlcmFjdGl2ZSBoZWxwZXJzIG9uIHdpbmRvdy5nYW1lXG4gICAgdGhpcy5zeW5jSGFuZGxlKCk7XG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGFydExldmVsID0gKGlkeDogbnVtYmVyKSA9PiB7XG4gICAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0dhbWVTY2VuZScsIHsgbGV2ZWxJbmRleDogUGhhc2VyLk1hdGguQ2xhbXAoaWR4LCAwLCBMRVZFTFMubGVuZ3RoIC0gMSksIHNjb3JlOiB0aGlzLnNjb3JlIH0pO1xuICAgICAgfTtcbiAgICAgIHdpbmRvdy5nYW1lLnBsYWNlVGlsZSA9IChnYXBJbmRleDogbnVtYmVyLCB0aWxlVHlwZTogVGlsZVR5cGUpID0+IHtcbiAgICAgICAgdGhpcy5wbGFjZVRpbGVJbkdhcChnYXBJbmRleCwgdGlsZVR5cGUpO1xuICAgICAgfTtcbiAgICAgIHdpbmRvdy5nYW1lLnNlbmRDYXJhdmFuID0gKCkgPT4ge1xuICAgICAgICB0aGlzLnRyeVNlbmRDYXJhdmFuKCk7XG4gICAgICB9O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTbG90cygpOiB2b2lkIHtcbiAgICBjb25zdCBnYXBTZXQgPSBuZXcgU2V0KHRoaXMubGV2ZWxEZWYuZ2Fwcyk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmxldmVsRGVmLnNlcXVlbmNlLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBleHBlY3RlZCA9IHRoaXMubGV2ZWxEZWYuc2VxdWVuY2VbaV07XG4gICAgICBjb25zdCBpc0dhcCA9IGdhcFNldC5oYXMoaSk7XG4gICAgICBjb25zdCBzbG90OiBQbGFua1Nsb3QgPSB7XG4gICAgICAgIGluZGV4OiBpLFxuICAgICAgICBpc0dhcCxcbiAgICAgICAgZXhwZWN0ZWQsXG4gICAgICAgIHBsYWNlZDogaXNHYXAgPyBudWxsIDogZXhwZWN0ZWQsXG4gICAgICAgIHg6IDAsXG4gICAgICAgIHk6IDAsXG4gICAgICB9O1xuXG4gICAgICBpZiAoIWlzR2FwKSB7XG4gICAgICAgIHNsb3Quc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3BsYW5rX3RpbGVzJywgZXhwZWN0ZWQpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDcpO1xuICAgICAgICBzbG90LnBpbkRvdCA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCA0LCAweDNiMmExZSwgMC44NSkuc2V0U3Ryb2tlU3R5bGUoMS41LCAweGY0Yjk0MiwgMC45KS5zZXREZXB0aCg4KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNsb3Quc2xvdEZyYW1lID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg2KTtcbiAgICAgICAgc2xvdC5xdWVzdGlvbk1hcmsgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICc/Jywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMzJweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZlMjljJyxcbiAgICAgICAgICBzdHJva2U6ICcjMWIyMzQ3JyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICAgIH0pLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDcpO1xuXG4gICAgICAgIHNsb3QuaGl0Wm9uZSA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgNzIsIDcyKS5zZXRPcmlnaW4oMC41KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSkuc2V0RGVwdGgoMTMpO1xuICAgICAgICBzbG90LmhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5vbkdhcENsaWNrZWQoaSkpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnNsb3RzLnB1c2goc2xvdCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEh1ZCgpOiB2b2lkIHtcbiAgICAvLyBUb3AtbGVmdCBsZXZlbCBiYWRnZSAobGVhdmVzIHNhZmUgbGVmdCBwYWRkaW5nIGZvciBtb2JpbGUgaG9zdCBtZW51KVxuICAgIHRoaXMuaHVkVG9wTGVmdCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzMCk7XG4gICAgdGhpcy5odWRUb3BMZWZ0QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuaHVkTGV2ZWxMYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgLTEwLCBgU3BhbiAke3RoaXMubGV2ZWxEZWYuaWR9IC8gJHtMRVZFTFMubGVuZ3RofSAgXHUyMDIyICAke3RoaXMubGV2ZWxEZWYudGl0bGV9YCwge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgY29sb3I6ICcjZmZmNmRjJyxcbiAgICAgIHN0cm9rZTogJyMxYjE2MzMnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgIH0pLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMuaHVkUGF0dGVybkxhYmVsID0gdGhpcy5hZGQudGV4dCgwLCAxMiwgYCR7dGhpcy5sZXZlbERlZi5wYXR0ZXJuTGFiZWx9YCwge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICBjb2xvcjogJyNmZmQxNjYnLFxuICAgIH0pLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMuaHVkVG9wTGVmdC5hZGQoW3RoaXMuaHVkVG9wTGVmdEJnLCB0aGlzLmh1ZExldmVsTGFiZWwsIHRoaXMuaHVkUGF0dGVybkxhYmVsXSk7XG4gICAgdGhpcy5odWRUb3BMZWZ0LnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcblxuICAgIC8vIFRvcC1yaWdodCBzY29yZSArIEhpbnQgKyBNdXRlXG4gICAgdGhpcy5odWRUb3BSaWdodCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzMCk7XG4gICAgdGhpcy5odWRTY29yZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgYFx1MjYwNSAke3RoaXMuc2NvcmV9YCwge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgY29sb3I6ICcjZmZlMjljJyxcbiAgICAgIHN0cm9rZTogJyMxYjE2MzMnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gSGludCBidXR0b25cbiAgICB0aGlzLmhpbnRCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5oaW50QnRuQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuaGludEJ0blRleHQgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICdIaW50Jywge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgY29sb3I6ICcjZmZmNmRjJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmhpbnRCdG4uYWRkKFt0aGlzLmhpbnRCdG5CZywgdGhpcy5oaW50QnRuVGV4dF0pO1xuICAgIHRoaXMuaGludEJ0bi5zZXRJbnRlcmFjdGl2ZShuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC00MCwgLTIyLCA4MCwgNDQpLCBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnMpO1xuICAgIHRoaXMuaGludEJ0bi5pbnB1dCEuY3Vyc29yID0gJ3BvaW50ZXInO1xuICAgIHRoaXMuaGludEJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnRvZ2dsZUhpbnQoKSk7XG5cbiAgICAvLyBNdXRlIGJ1dHRvblxuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLm11dGVCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgdGhpcy5hdWRpby5tdXRlZCA/ICdTRlggT2ZmJyA6ICdTRlggT24nLCB7XG4gICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgIGNvbG9yOiAnI2Q2ZTRmZicsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5tdXRlQnRuLmFkZChbdGhpcy5tdXRlQnRuQmcsIHRoaXMubXV0ZUJ0blRleHRdKTtcbiAgICB0aGlzLm11dGVCdG4uc2V0SW50ZXJhY3RpdmUobmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtMzgsIC0yMiwgNzYsIDQ0KSwgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKTtcbiAgICB0aGlzLm11dGVCdG4uaW5wdXQhLmN1cnNvciA9ICdwb2ludGVyJztcbiAgICB0aGlzLm11dGVCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgY29uc3QgbSA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zYXZlRGF0YS5tdXRlZCA9IG07XG4gICAgICB3cml0ZVNhdmUodGhpcy5zYXZlRGF0YSk7XG4gICAgICB0aGlzLm11dGVCdG5UZXh0LnNldFRleHQobSA/ICdTRlggT2ZmJyA6ICdTRlggT24nKTtcbiAgICAgIHRoaXMuZHJhd0h1ZENocm9tZSgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5odWRUb3BSaWdodC5hZGQoW3RoaXMuaHVkU2NvcmVCZywgdGhpcy5odWRTY29yZVRleHQsIHRoaXMuaGludEJ0biwgdGhpcy5tdXRlQnRuXSk7XG4gICAgdGhpcy5odWRUb3BSaWdodC5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG5cbiAgICAvLyBIaW50IHJpYmJvbiAoc2hvd24gYmVsb3cgdG9wIGJhciB3aGVuIEhpbnQgaXMgdG9nZ2xlZClcbiAgICB0aGlzLmhpbnRSaWJib24gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjkpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuaGludFJpYmJvbkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmhpbnRSaWJib25UZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCB0aGlzLmxldmVsRGVmLmhpbnRUZXh0LCB7XG4gICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgIGNvbG9yOiAnI2ZmZjZkYycsXG4gICAgICBzdHJva2U6ICcjMWIxNjMzJyxcbiAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmhpbnRSaWJib24uYWRkKFt0aGlzLmhpbnRSaWJib25CZywgdGhpcy5oaW50UmliYm9uVGV4dF0pO1xuICAgIHRoaXMuaGludFJpYmJvbi5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRG9jaygpOiB2b2lkIHtcbiAgICB0aGlzLmRvY2tDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzApO1xuICAgIHRoaXMuZG9ja0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmRvY2tDb250YWluZXIuYWRkKHRoaXMuZG9ja0JnKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5sZXZlbERlZi5wYWxldHRlLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCB0aWxlVHlwZSA9IHRoaXMubGV2ZWxEZWYucGFsZXR0ZVtpXTtcbiAgICAgIGNvbnN0IG1ldGEgPSBUSUxFU1t0aWxlVHlwZV07XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBpY29uID0gdGhpcy5hZGQuaW1hZ2UoMCwgLTgsICdwbGFua190aWxlcycsIG1ldGEuZnJhbWUpLnNldE9yaWdpbigwLjUpO1xuICAgICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZC50ZXh0KDAsIDI2LCBtZXRhLnNob3J0TGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmNmRjJyxcbiAgICAgICAgc3Ryb2tlOiAnIzE4MWMzNicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICBjb25zdCBjaGlsZHJlbjogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3RbXSA9IFtiZywgaWNvbiwgbGFiZWxdO1xuICAgICAgbGV0IGtleUJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB8IHVuZGVmaW5lZDtcbiAgICAgIGlmICghdGhpcy5pc0NvYXJzZVBvaW50ZXIpIHtcbiAgICAgICAga2V5QmFkZ2UgPSB0aGlzLmFkZC50ZXh0KC0yNiwgLTI4LCBgJHtpICsgMX1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmQxNjYnLFxuICAgICAgICAgIHN0cm9rZTogJyMxODFjMzYnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgICAgIGNoaWxkcmVuLnB1c2goa2V5QmFkZ2UpO1xuICAgICAgfVxuXG4gICAgICBjb250YWluZXIuYWRkKGNoaWxkcmVuKTtcbiAgICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZShuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC0zOCwgLTM4LCA3NiwgNzYpLCBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnMpO1xuICAgICAgY29udGFpbmVyLmlucHV0IS5jdXJzb3IgPSAncG9pbnRlcic7XG4gICAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5vblBhbGV0dGVUaWxlQ2xpY2tlZCh0aWxlVHlwZSkpO1xuXG4gICAgICB0aGlzLmRvY2tDb250YWluZXIuYWRkKGNvbnRhaW5lcik7XG4gICAgICB0aGlzLnBhbGV0dGVCdXR0b25zLnB1c2goeyB0aWxlOiB0aWxlVHlwZSwgY29udGFpbmVyLCBiZywgaWNvbiwgbGFiZWwsIGtleUJhZGdlIH0pO1xuICAgIH1cblxuICAgIC8vIFNlbmQgQ2FydCBDVEEgYnV0dG9uXG4gICAgdGhpcy5zZW5kQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuc2VuZEJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnNlbmRCdG5UZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnU2VuZCBDYXJ0Jywge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgY29sb3I6ICcjMmExODA4JyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnNlbmRCdG4uYWRkKFt0aGlzLnNlbmRCdG5CZywgdGhpcy5zZW5kQnRuVGV4dF0pO1xuICAgIHRoaXMuc2VuZEJ0bi5zZXRJbnRlcmFjdGl2ZShuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC03NCwgLTI4LCAxNDgsIDU2KSwgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKTtcbiAgICB0aGlzLnNlbmRCdG4uaW5wdXQhLmN1cnNvciA9ICdwb2ludGVyJztcbiAgICB0aGlzLnNlbmRCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy50cnlTZW5kQ2FyYXZhbigpKTtcblxuICAgIHRoaXMuZG9ja0NvbnRhaW5lci5hZGQodGhpcy5zZW5kQnRuKTtcbiAgICB0aGlzLmRvY2tDb250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEJhbm5lcigpOiB2b2lkIHtcbiAgICB0aGlzLmJhbm5lckNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzNSkuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5iYW5uZXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5iYW5uZXJUZXh0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgY29sb3I6ICcjZmZmNmRjJyxcbiAgICAgIHN0cm9rZTogJyMxZTE2MzYnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuYmFubmVyQ29udGFpbmVyLmFkZChbdGhpcy5iYW5uZXJCZywgdGhpcy5iYW5uZXJUZXh0XSk7XG4gICAgdGhpcy5iYW5uZXJDb250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kS2V5Ym9hcmQoKTogdm9pZCB7XG4gICAgY29uc3Qga2IgPSB0aGlzLmlucHV0LmtleWJvYXJkO1xuICAgIGlmICgha2IpIHJldHVybjtcbiAgICB0aGlzLmN1cnNvcnMgPSBrYi5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgdGhpcy5rZXlBID0ga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKTtcbiAgICB0aGlzLmtleUQgPSBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpO1xuXG4gICAga2Iub24oJ2tleWRvd24tTEVGVCcsICgpID0+IHRoaXMuc3RlcEdhcFNlbGVjdGlvbigtMSkpO1xuICAgIGtiLm9uKCdrZXlkb3duLVJJR0hUJywgKCkgPT4gdGhpcy5zdGVwR2FwU2VsZWN0aW9uKDEpKTtcbiAgICBrYi5vbigna2V5ZG93bi1BJywgKCkgPT4gdGhpcy5zdGVwR2FwU2VsZWN0aW9uKC0xKSk7XG4gICAga2Iub24oJ2tleWRvd24tRCcsICgpID0+IHRoaXMuc3RlcEdhcFNlbGVjdGlvbigxKSk7XG5cbiAgICBrYi5vbigna2V5ZG93bi1PTkUnLCAoKSA9PiB0aGlzLnRyaWdnZXJQYWxldHRlU2hvcnRjdXQoMCkpO1xuICAgIGtiLm9uKCdrZXlkb3duLVRXTycsICgpID0+IHRoaXMudHJpZ2dlclBhbGV0dGVTaG9ydGN1dCgxKSk7XG4gICAga2Iub24oJ2tleWRvd24tVEhSRUUnLCAoKSA9PiB0aGlzLnRyaWdnZXJQYWxldHRlU2hvcnRjdXQoMikpO1xuICAgIGtiLm9uKCdrZXlkb3duLUZPVVInLCAoKSA9PiB0aGlzLnRyaWdnZXJQYWxldHRlU2hvcnRjdXQoMykpO1xuXG4gICAga2Iub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5hbGxHYXBzRmlsbGVkKCkpIHtcbiAgICAgICAgdGhpcy50cnlTZW5kQ2FyYXZhbigpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNlbGVjdGVkR2FwSW5kZXggPj0gMCkge1xuICAgICAgICB0aGlzLnBsYWNlVGlsZUluR2FwKHRoaXMuc2VsZWN0ZWRHYXBJbmRleCwgdGhpcy5zZWxlY3RlZFRpbGUpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdwbGF5aW5nJykgdGhpcy50cnlTZW5kQ2FyYXZhbigpO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLUJBQ0tTUEFDRScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAncGxheWluZycgJiYgdGhpcy5zZWxlY3RlZEdhcEluZGV4ID49IDApIHtcbiAgICAgICAgdGhpcy5jbGVhckdhcCh0aGlzLnNlbGVjdGVkR2FwSW5kZXgpO1xuICAgICAgfVxuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLUgnLCAoKSA9PiB0aGlzLnRvZ2dsZUhpbnQoKSk7XG4gICAga2Iub24oJ2tleWRvd24tUicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAncGxheWluZycpIHtcbiAgICAgICAgZm9yIChjb25zdCBnSWR4IG9mIHRoaXMubGV2ZWxEZWYuZ2FwcykgdGhpcy5jbGVhckdhcChnSWR4LCB0cnVlKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfcmVtb3ZlJywgMC41KTtcbiAgICAgICAgdGhpcy5zZWxlY3ROZXh0RW1wdHlHYXAoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclBhbGV0dGVTaG9ydGN1dChwYWxldHRlUG9zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgY29uc3QgdGlsZSA9IHRoaXMubGV2ZWxEZWYucGFsZXR0ZVtwYWxldHRlUG9zXTtcbiAgICBpZiAodGlsZSAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICB0aGlzLm9uUGFsZXR0ZVRpbGVDbGlja2VkKHRpbGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RlcEdhcFNlbGVjdGlvbihkaXI6IC0xIHwgMSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBnYXBzID0gdGhpcy5sZXZlbERlZi5nYXBzO1xuICAgIGlmIChnYXBzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuICAgIGNvbnN0IGN1clBvcyA9IGdhcHMuaW5kZXhPZih0aGlzLnNlbGVjdGVkR2FwSW5kZXgpO1xuICAgIGNvbnN0IG5leHRQb3MgPSBjdXJQb3MgPCAwID8gMCA6IChjdXJQb3MgKyBkaXIgKyBnYXBzLmxlbmd0aCkgJSBnYXBzLmxlbmd0aDtcbiAgICB0aGlzLnNlbGVjdGVkR2FwSW5kZXggPSBnYXBzW25leHRQb3NdO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X3BpY2snLCAwLjQ1KTtcbiAgICB0aGlzLnBsYWNlV2VhdmVyQXRTbG90KHRoaXMuc2VsZWN0ZWRHYXBJbmRleCwgZmFsc2UpO1xuICAgIHRoaXMuc3luY0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBvbkdhcENsaWNrZWQoc2xvdEluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNsb3RzW3Nsb3RJbmRleF07XG4gICAgaWYgKCFzbG90IHx8ICFzbG90LmlzR2FwKSByZXR1cm47XG5cbiAgICBpZiAodGhpcy5zZWxlY3RlZEdhcEluZGV4ID09PSBzbG90SW5kZXggJiYgc2xvdC5wbGFjZWQgIT09IG51bGwpIHtcbiAgICAgIC8vIENsaWNraW5nIGFuIGFscmVhZHktc2VsZWN0ZWQgZmlsbGVkIGdhcCBjbGVhcnMgaXQgZm9yIGVhc3kgc3dhcHBpbmdcbiAgICAgIHRoaXMuY2xlYXJHYXAoc2xvdEluZGV4KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnNlbGVjdGVkR2FwSW5kZXggPSBzbG90SW5kZXg7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfcGljaycsIDAuNTUpO1xuICAgIHRoaXMucGxhY2VXZWF2ZXJBdFNsb3Qoc2xvdEluZGV4LCBmYWxzZSk7XG4gICAgdGhpcy5kcmF3RG9ja0Nocm9tZSgpO1xuICAgIHRoaXMuc3luY0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBvblBhbGV0dGVUaWxlQ2xpY2tlZCh0aWxlVHlwZTogVGlsZVR5cGUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2VsZWN0ZWRUaWxlID0gdGlsZVR5cGU7XG4gICAgdGhpcy5kcmF3RG9ja0Nocm9tZSgpO1xuXG4gICAgLy8gSWYgYSBnYXAgaXMgc2VsZWN0ZWQsIHBsYWNlIGltbWVkaWF0ZWx5ISBPdGhlcndpc2UgcGljayBmaXJzdCBlbXB0eSBnYXAuXG4gICAgbGV0IHRhcmdldEdhcCA9IHRoaXMuc2VsZWN0ZWRHYXBJbmRleDtcbiAgICBpZiAodGFyZ2V0R2FwIDwgMCB8fCAhdGhpcy5zbG90c1t0YXJnZXRHYXBdPy5pc0dhcCkge1xuICAgICAgdGFyZ2V0R2FwID0gdGhpcy5maW5kRmlyc3RFbXB0eUdhcCgpO1xuICAgIH1cbiAgICBpZiAodGFyZ2V0R2FwID49IDApIHtcbiAgICAgIHRoaXMucGxhY2VUaWxlSW5HYXAodGFyZ2V0R2FwLCB0aWxlVHlwZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X3BpY2snLCAwLjUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxhY2VUaWxlSW5HYXAoc2xvdEluZGV4OiBudW1iZXIsIHRpbGVUeXBlOiBUaWxlVHlwZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnBoYXNlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90c1tzbG90SW5kZXhdO1xuICAgIGlmICghc2xvdCB8fCAhc2xvdC5pc0dhcCkgcmV0dXJuO1xuXG4gICAgc2xvdC5wbGFjZWQgPSB0aWxlVHlwZTtcbiAgICBpZiAoIXNsb3Quc3ByaXRlKSB7XG4gICAgICBzbG90LnNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKHNsb3QueCwgc2xvdC55LCAncGxhbmtfdGlsZXMnLCB0aWxlVHlwZSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoNyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHNsb3Quc3ByaXRlLnNldEZyYW1lKHRpbGVUeXBlKS5zZXRWaXNpYmxlKHRydWUpLnNldEFscGhhKDEpLnNldEFuZ2xlKDApO1xuICAgIH1cbiAgICBjb25zdCB0YXJnZXRTY2FsZSA9IHRoaXMucGxhbmtTaXplIC8gMjU2O1xuICAgIHNsb3Quc3ByaXRlLnNldFBvc2l0aW9uKHNsb3QueCwgc2xvdC55IC0gMTQpLnNldFNjYWxlKHRhcmdldFNjYWxlICogMC43Mik7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHNsb3Quc3ByaXRlLFxuICAgICAgeTogc2xvdC55LFxuICAgICAgc2NhbGU6IHRhcmdldFNjYWxlLFxuICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgIGVhc2U6ICdCYWNrLk91dCcsXG4gICAgfSk7XG5cbiAgICBzbG90LnF1ZXN0aW9uTWFyaz8uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfcGxhY2UnLCAwLjcpO1xuICAgIHRoaXMuc3Bhd25TcGFya2xlcyhzbG90LngsIHNsb3QueSwgVElMRVNbdGlsZVR5cGVdLmdsb3dJbnQsIDcpO1xuICAgIGlmIChuYXZpZ2F0b3IudmlicmF0ZSkgbmF2aWdhdG9yLnZpYnJhdGUoMTIpO1xuXG4gICAgdGhpcy5wbGFjZVdlYXZlckF0U2xvdChzbG90SW5kZXgsIGZhbHNlKTtcbiAgICB0aGlzLnNlbGVjdE5leHRFbXB0eUdhcCgpO1xuICAgIHRoaXMuZHJhd0RvY2tDaHJvbWUoKTtcbiAgICB0aGlzLnN5bmNIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJHYXAoc2xvdEluZGV4OiBudW1iZXIsIHNpbGVudCA9IGZhbHNlKTogdm9pZCB7XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMuc2xvdHNbc2xvdEluZGV4XTtcbiAgICBpZiAoIXNsb3QgfHwgIXNsb3QuaXNHYXAgfHwgc2xvdC5wbGFjZWQgPT09IG51bGwpIHJldHVybjtcbiAgICBzbG90LnBsYWNlZCA9IG51bGw7XG4gICAgc2xvdC5zcHJpdGU/LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHNsb3QucXVlc3Rpb25NYXJrPy5zZXRWaXNpYmxlKHRydWUpO1xuICAgIGlmICghc2lsZW50KSB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9yZW1vdmUnLCAwLjU1KTtcbiAgICB0aGlzLmRyYXdEb2NrQ2hyb21lKCk7XG4gICAgdGhpcy5zeW5jSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGZpbmRGaXJzdEVtcHR5R2FwKCk6IG51bWJlciB7XG4gICAgZm9yIChjb25zdCBnIG9mIHRoaXMubGV2ZWxEZWYuZ2Fwcykge1xuICAgICAgaWYgKHRoaXMuc2xvdHNbZ10/LnBsYWNlZCA9PT0gbnVsbCkgcmV0dXJuIGc7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLmxldmVsRGVmLmdhcHNbMF0gPz8gLTE7XG4gIH1cblxuICBwcml2YXRlIHNlbGVjdE5leHRFbXB0eUdhcCgpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGcgb2YgdGhpcy5sZXZlbERlZi5nYXBzKSB7XG4gICAgICBpZiAodGhpcy5zbG90c1tnXT8ucGxhY2VkID09PSBudWxsKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRHYXBJbmRleCA9IGc7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFsbEdhcHNGaWxsZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubGV2ZWxEZWYuZ2Fwcy5ldmVyeSgoZykgPT4gdGhpcy5zbG90c1tnXT8ucGxhY2VkICE9PSBudWxsKTtcbiAgfVxuXG4gIHByaXZhdGUgdG9nZ2xlSGludCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5oaW50VmlzaWJsZSA9ICF0aGlzLmhpbnRWaXNpYmxlO1xuICAgIHRoaXMuaGludFJpYmJvbi5zZXRWaXNpYmxlKHRoaXMuaGludFZpc2libGUpO1xuICAgIGlmICh0aGlzLmhpbnRWaXNpYmxlKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9oaW50JywgMC42NSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X2NsaWNrJywgMC40NSk7XG4gICAgfVxuICAgIHRoaXMuZHJhd0h1ZENocm9tZSgpO1xuICAgIHRoaXMuZHJhd0hpbnRCcmFja2V0KCk7XG4gIH1cblxuICBwcml2YXRlIHNob3dCYW5uZXIobXNnOiBzdHJpbmcsIGNvbG9ySGV4ID0gJyNmZmY2ZGMnLCBkdXJhdGlvbk1zID0gMjAwMCk6IHZvaWQge1xuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLmJhbm5lckNvbnRhaW5lcik7XG4gICAgdGhpcy5iYW5uZXJUZXh0LnNldFRleHQobXNnKS5zZXRDb2xvcihjb2xvckhleCk7XG4gICAgY29uc3QgcGFkWCA9IDI4O1xuICAgIGNvbnN0IGJ3ID0gTWF0aC5tYXgoMjQwLCB0aGlzLmJhbm5lclRleHQud2lkdGggKyBwYWRYICogMik7XG4gICAgY29uc3QgYmggPSA0ODtcbiAgICB0aGlzLmJhbm5lckJnLmNsZWFyKCk7XG4gICAgdGhpcy5iYW5uZXJCZy5maWxsU3R5bGUoMHgxYjIzNDcsIDAuOTIpO1xuICAgIHRoaXMuYmFubmVyQmcuZmlsbFJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgMTgpO1xuICAgIHRoaXMuYmFubmVyQmcubGluZVN0eWxlKDMsIDB4ZjRiOTQyLCAwLjk1KTtcbiAgICB0aGlzLmJhbm5lckJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgMTgpO1xuXG4gICAgdGhpcy5iYW5uZXJDb250YWluZXIuc2V0QWxwaGEoMCkuc2V0U2NhbGUoMC45Mik7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuYmFubmVyQ29udGFpbmVyLFxuICAgICAgYWxwaGE6IDEsXG4gICAgICBzY2FsZTogMSxcbiAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICBlYXNlOiAnQmFjay5PdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoZHVyYXRpb25NcywgKCkgPT4ge1xuICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7IHRhcmdldHM6IHRoaXMuYmFubmVyQ29udGFpbmVyLCBhbHBoYTogMCwgZHVyYXRpb246IDI4MCB9KTtcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSB0cnlTZW5kQ2FyYXZhbigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICghdGhpcy5hbGxHYXBzRmlsbGVkKCkpIHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X2NsaWNrJywgMC41KTtcbiAgICAgIHRoaXMuc2hvd0Jhbm5lcignRmlsbCBhbGwgdGhlIGJyaWRnZSBnYXBzIGZpcnN0IScsICcjZmZkMTY2JywgMTYwMCk7XG4gICAgICB0aGlzLnNlbGVjdE5leHRFbXB0eUdhcCgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMucGhhc2UgPSAndGVzdGluZyc7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfY2FydF9yb2xsJywgMC42NSk7XG4gICAgdGhpcy5kcmF3RG9ja0Nocm9tZSgpO1xuICAgIHRoaXMuc3luY0hhbmRsZSgpO1xuXG4gICAgLy8gTW92ZSB3ZWF2ZXIgc2FmZWx5IG9udG8gdGhlIHJpZ2h0IGNsaWZmIHRvIGNoZWVyIHRoZSBjYXJhdmFuIGFjcm9zc1xuICAgIHRoaXMud2VhdmVyVGFyZ2V0WCA9IHRoaXMuc3BhblJpZ2h0ICsgMjY7XG4gICAgdGhpcy53ZWF2ZXJXYWxraW5nID0gdHJ1ZTtcbiAgICB0aGlzLndlYXZlci5zZXRGbGlwWChmYWxzZSk7XG4gICAgdGhpcy53ZWF2ZXIucGxheSgnd2VhdmVyLXdhbGsnLCB0cnVlKTtcblxuICAgIC8vIEZpbmQgZmlyc3Qgd3JvbmcgcGxhbmsgKGlmIGFueSlcbiAgICBsZXQgZmlyc3RXcm9uZ0lkeCA9IC0xO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5zbG90cy5sZW5ndGg7IGkrKykge1xuICAgICAgaWYgKHRoaXMuc2xvdHNbaV0ucGxhY2VkICE9PSB0aGlzLnNsb3RzW2ldLmV4cGVjdGVkKSB7XG4gICAgICAgIGZpcnN0V3JvbmdJZHggPSBpO1xuICAgICAgICBicmVhaztcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJvbGxDYXJ0U3RlcCgwLCBmaXJzdFdyb25nSWR4KTtcbiAgfVxuXG4gIHByaXZhdGUgcm9sbENhcnRTdGVwKHNsb3RJZHg6IG51bWJlciwgZmlyc3RXcm9uZ0lkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICd0ZXN0aW5nJykgcmV0dXJuO1xuXG4gICAgaWYgKHNsb3RJZHggPj0gdGhpcy5zbG90cy5sZW5ndGgpIHtcbiAgICAgIC8vIENyb3NzZWQgZXZlcnkgcGxhbmsgc2FmZWx5ISBSb2xsIG9udG8gcmlnaHQgY2xpZmYgYW5kIGNlbGVicmF0ZSFcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMuY2FydCxcbiAgICAgICAgeDogdGhpcy5zcGFuUmlnaHQgKyA0OCxcbiAgICAgICAgeTogdGhpcy5icmlkZ2VZIC0gNCxcbiAgICAgICAgYW5nbGU6IDAsXG4gICAgICAgIGR1cmF0aW9uOiA0MjAsXG4gICAgICAgIGVhc2U6ICdTaW5lLk91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHRoaXMub25MZXZlbENsZWFyZWQoKSxcbiAgICAgIH0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHNsb3QgPSB0aGlzLnNsb3RzW3Nsb3RJZHhdO1xuICAgIGNvbnN0IHRhcmdldFggPSBzbG90Lng7XG4gICAgY29uc3QgdGFyZ2V0WSA9IHNsb3QueSAtIHRoaXMucGxhbmtTaXplICogMC4yODtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmNhcnQsXG4gICAgICB4OiB0YXJnZXRYLFxuICAgICAgeTogdGFyZ2V0WSxcbiAgICAgIGFuZ2xlOiBNYXRoLnNpbihzbG90SWR4ICogMS4xKSAqIDIuNSxcbiAgICAgIGR1cmF0aW9uOiAyODAsXG4gICAgICBlYXNlOiAnTGluZWFyJyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgaWYgKHNsb3RJZHggPT09IGZpcnN0V3JvbmdJZHgpIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJQbGFua0NvbGxhcHNlQW5kUmVzY3VlKHNsb3QpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIEdvb2QgcGxhbmsgY2hpbWUgKyBzcGFya2xlIVxuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X3BpY2snLCAwLjQ1KTtcbiAgICAgICAgICB0aGlzLnNwYXduU3BhcmtsZXMoc2xvdC54LCBzbG90LnksIFRJTEVTW3Nsb3QuZXhwZWN0ZWRdLmdsb3dJbnQsIDUpO1xuICAgICAgICAgIHRoaXMucm9sbENhcnRTdGVwKHNsb3RJZHggKyAxLCBmaXJzdFdyb25nSWR4KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclBsYW5rQ29sbGFwc2VBbmRSZXNjdWUoYmFkU2xvdDogUGxhbmtTbG90KTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICdyZXNjdWUnO1xuICAgIHRoaXMubWlzdGFrZXNPbkxldmVsKys7XG4gICAgdGhpcy5zY29yZSA9IE1hdGgubWF4KDAsIHRoaXMuc2NvcmUgLSAyNSk7XG4gICAgdGhpcy5odWRTY29yZVRleHQuc2V0VGV4dChgXHUyNjA1ICR7dGhpcy5zY29yZX1gKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9jb2xsYXBzZScsIDAuNzUpO1xuICAgIHRoaXMuc3luY0hhbmRsZSgpO1xuXG4gICAgLy8gVHVtYmxlIHRoZSB3cm9uZyBwbGFuayBkb3duIGludG8gdGhlIHR3aWxpZ2h0IGNhbnlvblxuICAgIGlmIChiYWRTbG90LnNwcml0ZSkge1xuICAgICAgY29uc3QgZmFsbGluZ1BsYW5rID0gYmFkU2xvdC5zcHJpdGU7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBmYWxsaW5nUGxhbmssXG4gICAgICAgIHk6IHRoaXMuc2NhbGUuaGVpZ2h0ICsgMTIwLFxuICAgICAgICBhbmdsZTogUGhhc2VyLk1hdGguQmV0d2VlbigtNjUsIDY1KSxcbiAgICAgICAgYWxwaGE6IDAuMixcbiAgICAgICAgZHVyYXRpb246IDYyMCxcbiAgICAgICAgZWFzZTogJ1F1YWQuSW4nLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgYmFkU2xvdC5wbGFjZWQgPSBudWxsO1xuICAgICAgICAgIGZhbGxpbmdQbGFuay5zZXRWaXNpYmxlKGZhbHNlKS5zZXRBbmdsZSgwKS5zZXRBbHBoYSgxKTtcbiAgICAgICAgICBiYWRTbG90LnF1ZXN0aW9uTWFyaz8uc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgfSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIENhcnQgdGlwcyBwbGF5ZnVsbHkgb24gdGhlIGdhcCBlZGdlXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuY2FydCxcbiAgICAgIHk6IHRoaXMuY2FydC55ICsgMTgsXG4gICAgICBhbmdsZTogMTQsXG4gICAgICBkdXJhdGlvbjogMjQwLFxuICAgICAgZWFzZTogJ0JvdW5jZS5PdXQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy5zaG93QmFubmVyKCdPb3BzISBGcmllbmRseSBvd2wgdG8gdGhlIHJlc2N1ZSEnLCAnI2ZmZDE2NicsIDIxMDApO1xuXG4gICAgLy8gRnJpZW5kbHkgQ2FueW9uIFJlc2N1ZSBCaXJkIHN3b29wcyBpbiBmcm9tIHRoZSByaWdodCFcbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ3NmeF9iaXJkX3Jlc2N1ZScsIDAuNzgpO1xuICAgIHRoaXMuYmlyZFxuICAgICAgLnNldFZpc2libGUodHJ1ZSlcbiAgICAgIC5zZXRGbGlwWCh0cnVlKVxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMuc2NhbGUud2lkdGggKyA4MCwgdGhpcy5icmlkZ2VZIC0gMTkwKVxuICAgICAgLnNldFNjYWxlKHRoaXMuY2hhclNjYWxlICogMC41Nik7XG4gICAgdGhpcy5iaXJkLnBsYXkoJ2JpcmQtZmx5JywgdHJ1ZSk7XG5cbiAgICAvLyBTd29vcCBkb3duIHRvIHRoZSBjYXJ0XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuYmlyZCxcbiAgICAgIHg6IHRoaXMuY2FydC54ICsgMTIsXG4gICAgICB5OiB0aGlzLmNhcnQueSAtIDYyICogdGhpcy5jaGFyU2NhbGUgKiAyLFxuICAgICAgZHVyYXRpb246IDU0MCxcbiAgICAgIGVhc2U6ICdTaW5lLk91dCcsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIC8vIENhcnJ5IGNhcnQgZ2VudGx5IGJhY2sgdG8gdGhlIGxlZnQgY2xpZmYgbGVkZ2VcbiAgICAgICAgY29uc3QgaG9tZVggPSB0aGlzLnNwYW5MZWZ0IC0gNTI7XG4gICAgICAgIGNvbnN0IGhvbWVZID0gdGhpcy5icmlkZ2VZIC0gNDtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiB0aGlzLmNhcnQsXG4gICAgICAgICAgeDogaG9tZVgsXG4gICAgICAgICAgeTogaG9tZVksXG4gICAgICAgICAgYW5nbGU6IDAsXG4gICAgICAgICAgZHVyYXRpb246IDY1MCxcbiAgICAgICAgICBlYXNlOiAnU2luZS5Jbk91dCcsXG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHRoaXMuYmlyZCxcbiAgICAgICAgICB4OiBob21lWCAtIDE4MCxcbiAgICAgICAgICB5OiB0aGlzLmJyaWRnZVkgLSAyMTAsXG4gICAgICAgICAgZHVyYXRpb246IDc4MCxcbiAgICAgICAgICBlYXNlOiAnU2luZS5Jbk91dCcsXG4gICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgICAgdGhpcy5iaXJkLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgICAgICAgdGhpcy5iaXJkLnN0b3AoKTtcbiAgICAgICAgICAgIC8vIFJldHVybiBjb250cm9sIGNsZWFubHkgd2l0aCB0aGUgYmFkIGdhcCBzZWxlY3RlZCBhbmQgYWxsIGdvb2QgcGxhbmtzIHByZXNlcnZlZCFcbiAgICAgICAgICAgIHRoaXMucGhhc2UgPSAncGxheWluZyc7XG4gICAgICAgICAgICB0aGlzLnNlbGVjdGVkR2FwSW5kZXggPSBiYWRTbG90LmluZGV4O1xuICAgICAgICAgICAgdGhpcy5wbGFjZVdlYXZlckF0U2xvdChiYWRTbG90LmluZGV4LCBmYWxzZSk7XG4gICAgICAgICAgICB0aGlzLmRyYXdEb2NrQ2hyb21lKCk7XG4gICAgICAgICAgICB0aGlzLnN5bmNIYW5kbGUoKTtcbiAgICAgICAgICB9LFxuICAgICAgICB9KTtcbiAgICAgIH0sXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIG9uTGV2ZWxDbGVhcmVkKCk6IHZvaWQge1xuICAgIHRoaXMucGhhc2UgPSAnbGV2ZWxfY2xlYXInO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X3N1Y2Nlc3MnLCAwLjgpO1xuXG4gICAgY29uc3Qgc3RhcnNFYXJuZWQgPSB0aGlzLm1pc3Rha2VzT25MZXZlbCA9PT0gMCA/IDMgOiB0aGlzLm1pc3Rha2VzT25MZXZlbCA9PT0gMSA/IDIgOiAxO1xuICAgIGNvbnN0IGxldmVsQm9udXMgPSAxMDAgKyBzdGFyc0Vhcm5lZCAqIDUwO1xuICAgIHRoaXMuc2NvcmUgKz0gbGV2ZWxCb251cztcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dC5zZXRUZXh0KGBcdTI2MDUgJHt0aGlzLnNjb3JlfWApO1xuXG4gICAgLy8gU2F2ZSBwcm9ncmVzc1xuICAgIGNvbnN0IHByZXZTdGFycyA9IHRoaXMuc2F2ZURhdGEuc3RhcnNQZXJMZXZlbFt0aGlzLmxldmVsRGVmLmlkXSA/PyAwO1xuICAgIHRoaXMuc2F2ZURhdGEuc3RhcnNQZXJMZXZlbFt0aGlzLmxldmVsRGVmLmlkXSA9IE1hdGgubWF4KHByZXZTdGFycywgc3RhcnNFYXJuZWQpO1xuICAgIHRoaXMuc2F2ZURhdGEuaGlnaGVzdFVubG9ja2VkID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoZXN0VW5sb2NrZWQsIE1hdGgubWluKExFVkVMUy5sZW5ndGgsIHRoaXMubGV2ZWxEZWYuaWQgKyAxKSk7XG4gICAgdGhpcy5zYXZlRGF0YS5iZXN0U2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgdGhpcy5yZWdpc3RyeS5zZXQoJ3NhdmVEYXRhJywgdGhpcy5zYXZlRGF0YSk7XG4gICAgd3JpdGVTYXZlKHRoaXMuc2F2ZURhdGEpO1xuXG4gICAgLy8gSm95ZnVsIGZpcmV3b3JrcyBhY3Jvc3MgdGhlIGNvbXBsZXRlZCBicmlkZ2VcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc2xvdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbChpICogNjUsICgpID0+IHtcbiAgICAgICAgY29uc3QgcyA9IHRoaXMuc2xvdHNbaV07XG4gICAgICAgIHRoaXMuc3Bhd25TcGFya2xlcyhzLngsIHMueSAtIDE2LCBUSUxFU1tzLmV4cGVjdGVkXS5nbG93SW50LCA4KTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFdlYXZlciBjZWxlYnJhdG9yeSBob3BcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy53ZWF2ZXIsXG4gICAgICB5OiB0aGlzLndlYXZlci55IC0gMjQsXG4gICAgICBkdXJhdGlvbjogMjIwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIHJlcGVhdDogMixcbiAgICAgIGVhc2U6ICdTaW5lLk91dCcsXG4gICAgfSk7XG5cbiAgICB0aGlzLnN5bmNIYW5kbGUoKTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNTIwLCAoKSA9PiB0aGlzLnNob3dDbGVhck92ZXJsYXkoc3RhcnNFYXJuZWQsIGxldmVsQm9udXMpKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd0NsZWFyT3ZlcmxheShzdGFyc0Vhcm5lZDogbnVtYmVyLCBib251czogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDgwIHx8IHcgPCA3MDA7XG5cbiAgICBjb25zdCBvdmVybGF5ID0gdGhpcy5hZGQuY29udGFpbmVyKHcgLyAyLCBoICogMC40NSkuc2V0RGVwdGgoNDApO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBwdyA9IE1hdGgubWluKHcgLSA0MCwgNDQwKTtcbiAgICBjb25zdCBwaCA9IDI0MDtcbiAgICBiZy5maWxsU3R5bGUoMHgxYjIzNDcsIDAuOTQpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtcHcgLyAyLCAtcGggLyAyLCBwdywgcGgsIDI0KTtcbiAgICBiZy5saW5lU3R5bGUoNCwgMHhmNGI5NDIsIDEpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC1wdyAvIDIsIC1waCAvIDIsIHB3LCBwaCwgMjQpO1xuXG4gICAgY29uc3Qgc3RhclN0ciA9ICdcdTI2MDUnLnJlcGVhdChzdGFyc0Vhcm5lZCkgKyAnXHUyNjA2Jy5yZXBlYXQoMyAtIHN0YXJzRWFybmVkKTtcbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkLnRleHQoMCwgLTc4LCAnU3BhbiBDb21wbGV0ZSEnLCB7XG4gICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMzhweCcsXG4gICAgICBjb2xvcjogJyNmZmY2ZGMnLFxuICAgICAgc3Ryb2tlOiAnIzE2MTIyOScsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdGFyc1RleHQgPSB0aGlzLmFkZC50ZXh0KDAsIC0yNiwgc3RhclN0ciwge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzQycHgnLFxuICAgICAgY29sb3I6ICcjZmZkMTY2JyxcbiAgICAgIHN0cm9rZTogJyMyYTE4MDgnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3ViID0gdGhpcy5hZGQudGV4dCgwLCAyMiwgYCR7dGhpcy5sZXZlbERlZi5wYXR0ZXJuTGFiZWx9IG1hc3RlcmVkISAgKyR7Ym9udXN9IHB0c2AsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgY29sb3I6ICcjZDZlNGZmJyxcbiAgICB9KS5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGlzTGFzdCA9IHRoaXMubGV2ZWxJbmRleCA+PSBMRVZFTFMubGVuZ3RoIC0gMTtcbiAgICBjb25zdCBuZXh0QnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDc2KTtcbiAgICBjb25zdCBuZXh0QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIG5leHRCZy5maWxsU3R5bGUoMHhmNGI5NDIsIDEpO1xuICAgIG5leHRCZy5maWxsUm91bmRlZFJlY3QoLTEwNSwgLTI2LCAyMTAsIDUyLCAxNik7XG4gICAgbmV4dEJnLmxpbmVTdHlsZSgzLCAweGZmZjdkYywgMSk7XG4gICAgbmV4dEJnLnN0cm9rZVJvdW5kZWRSZWN0KC0xMDIsIC0yMywgMjA0LCA0NiwgMTMpO1xuICAgIGNvbnN0IG5leHRMYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgaXNMYXN0ID8gJ0NlbGVicmF0ZSEnIDogJ05leHQgU3BhbicsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgIGNvbG9yOiAnIzJhMTgwOCcsXG4gICAgfSkuc2V0T3JpZ2luKDAuNSk7XG4gICAgbmV4dEJ0bi5hZGQoW25leHRCZywgbmV4dExhYmVsXSk7XG4gICAgbmV4dEJ0bi5zZXRJbnRlcmFjdGl2ZShuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC0xMDUsIC0yNiwgMjEwLCA1MiksIFBoYXNlci5HZW9tLlJlY3RhbmdsZS5Db250YWlucyk7XG4gICAgbmV4dEJ0bi5pbnB1dCEuY3Vyc29yID0gJ3BvaW50ZXInO1xuICAgIG5leHRCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdzZnhfY2xpY2snLCAwLjcpO1xuICAgICAgaWYgKGlzTGFzdCkge1xuICAgICAgICBjb25zdCB0b3RhbFN0YXJzID0gT2JqZWN0LnZhbHVlcyh0aGlzLnNhdmVEYXRhLnN0YXJzUGVyTGV2ZWwpLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApO1xuICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdWaWN0b3J5U2NlbmUnLCB7IHNjb3JlOiB0aGlzLnNjb3JlLCB0b3RhbFN0YXJzIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zY2VuZS5zdGFydCgnR2FtZVNjZW5lJywgeyBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXggKyAxLCBzY29yZTogdGhpcy5zY29yZSB9KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIG92ZXJsYXkuYWRkKFtiZywgdGl0bGUsIHN0YXJzVGV4dCwgc3ViLCBuZXh0QnRuXSk7XG4gICAgb3ZlcmxheS5zZXRTY3JvbGxGYWN0b3IoMCwgMCwgdHJ1ZSk7XG4gICAgb3ZlcmxheS5zZXRTY2FsZShjb21wYWN0ID8gMC43OCA6IDAuODUpLnNldEFscGhhKDApO1xuICAgIHRoaXMuY2xlYXJPdmVybGF5ID0gb3ZlcmxheTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBvdmVybGF5LFxuICAgICAgYWxwaGE6IDEsXG4gICAgICBzY2FsZTogY29tcGFjdCA/IDAuODQgOiAxLFxuICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgIGVhc2U6ICdCYWNrLk91dCcsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3BhcmtsZXMoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9ySW50OiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmFkZC5pbWFnZSh4LCB5LCAnZ2xvd19vcmInKVxuICAgICAgICAuc2V0VGludChjb2xvckludClcbiAgICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAgIC5zZXRTY2FsZSgwLjMyKVxuICAgICAgICAuc2V0RGVwdGgoMTUpO1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIGNvdW50ICsgTWF0aC5yYW5kb20oKSAqIDAuNDtcbiAgICAgIGNvbnN0IGRpc3QgPSAyMiArIE1hdGgucmFuZG9tKCkgKiAzNDtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHAsXG4gICAgICAgIHg6IHggKyBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0LFxuICAgICAgICB5OiB5ICsgTWF0aC5zaW4oYW5nbGUpICogZGlzdCAtIDEwLFxuICAgICAgICBhbHBoYTogMCxcbiAgICAgICAgc2NhbGU6IDAuMDUsXG4gICAgICAgIGR1cmF0aW9uOiAzODAgKyBNYXRoLnJhbmRvbSgpICogMTgwLFxuICAgICAgICBlYXNlOiAnUXVhZC5PdXQnLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiBwLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGxhY2VXZWF2ZXJBdFNsb3Qoc2xvdEluZGV4OiBudW1iZXIsIGluc3RhbnQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90c1tzbG90SW5kZXhdO1xuICAgIGlmICghc2xvdCkgcmV0dXJuO1xuICAgIGNvbnN0IHRhcmdldFggPSBzbG90Lng7XG4gICAgY29uc3QgdGFyZ2V0WSA9IHNsb3QueSAtIHRoaXMucGxhbmtTaXplICogMC4yNTtcblxuICAgIGlmIChpbnN0YW50KSB7XG4gICAgICB0aGlzLndlYXZlci5zZXRQb3NpdGlvbih0YXJnZXRYLCB0YXJnZXRZKTtcbiAgICAgIHRoaXMud2VhdmVyVGFyZ2V0WCA9IHRhcmdldFg7XG4gICAgICB0aGlzLndlYXZlcldhbGtpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMud2VhdmVyLnN0b3AoKTtcbiAgICAgIHRoaXMud2VhdmVyLnNldFRleHR1cmUoJ3dlYXZlcicpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLndlYXZlclRhcmdldFggPSB0YXJnZXRYO1xuICAgICAgaWYgKE1hdGguYWJzKHRoaXMud2VhdmVyLnggLSB0YXJnZXRYKSA+IDgpIHtcbiAgICAgICAgdGhpcy53ZWF2ZXIuc2V0RmxpcFgodGFyZ2V0WCA8IHRoaXMud2VhdmVyLngpO1xuICAgICAgICB0aGlzLndlYXZlcldhbGtpbmcgPSB0cnVlO1xuICAgICAgICB0aGlzLndlYXZlci5wbGF5KCd3ZWF2ZXItd2FsaycsIHRydWUpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVzZXRDYXJ0UG9zaXRpb24oKTogdm9pZCB7XG4gICAgdGhpcy5jYXJ0LnNldFBvc2l0aW9uKHRoaXMuc3BhbkxlZnQgLSA1MiwgdGhpcy5icmlkZ2VZIC0gNCkuc2V0QW5nbGUoMCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dCgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDcyMDtcblxuICAgIC8vIDEuIEJhY2tncm91bmRcbiAgICBjb25zdCBza3lTY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgdGhpcy5za3kuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShza3lTY2FsZSk7XG4gICAgY29uc3QgbWVzYVNjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIChoICogMC41NSkgLyAxMDI0KTtcbiAgICB0aGlzLm1lc2FzLnNldFBvc2l0aW9uKHcgLyAyLCBoICsgMTApLnNldFNpemUodyAvIG1lc2FTY2FsZSwgMTAyNCkuc2V0U2NhbGUobWVzYVNjYWxlKTtcblxuICAgIC8vIDIuIENsaWZmcyAmIGJyaWRnZSBnZW9tZXRyeVxuICAgIGNvbnN0IGNsaWZmU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChoIC8gNzIwLCAwLjQyLCAwLjg4KTtcbiAgICB0aGlzLmJyaWRnZVkgPSBoICogKGNvbXBhY3QgPyAwLjU2IDogMC41Nyk7XG4gICAgdGhpcy5icmlkZ2VTYWcgPSBjb21wYWN0ID8gMTQgOiAyMjtcbiAgICBjb25zdCBjbGlmZk1hcmdpbiA9IE1hdGgubWF4KDY2LCB3ICogMC4wOTUpO1xuXG4gICAgdGhpcy5sZWZ0Q2xpZmYuc2V0UG9zaXRpb24oY2xpZmZNYXJnaW4sIHRoaXMuYnJpZGdlWSArIDE4ICogY2xpZmZTY2FsZSkuc2V0U2NhbGUoY2xpZmZTY2FsZSk7XG4gICAgdGhpcy5yaWdodENsaWZmLnNldFBvc2l0aW9uKHcgLSBjbGlmZk1hcmdpbiwgdGhpcy5icmlkZ2VZICsgMTggKiBjbGlmZlNjYWxlKS5zZXRTY2FsZShjbGlmZlNjYWxlKTtcblxuICAgIHRoaXMubGFudGVybkdsb3dzWzBdLnNldFBvc2l0aW9uKGNsaWZmTWFyZ2luICsgOTIgKiBjbGlmZlNjYWxlLCB0aGlzLmJyaWRnZVkgLSA5MCAqIGNsaWZmU2NhbGUpLnNldFNjYWxlKDEuNyAqIGNsaWZmU2NhbGUpO1xuICAgIHRoaXMubGFudGVybkdsb3dzWzFdLnNldFBvc2l0aW9uKHcgLSBjbGlmZk1hcmdpbiAtIDkyICogY2xpZmZTY2FsZSwgdGhpcy5icmlkZ2VZIC0gOTAgKiBjbGlmZlNjYWxlKS5zZXRTY2FsZSgxLjcgKiBjbGlmZlNjYWxlKTtcblxuICAgIHRoaXMuc3BhbkxlZnQgPSBjbGlmZk1hcmdpbiArIDg2ICogY2xpZmZTY2FsZTtcbiAgICB0aGlzLnNwYW5SaWdodCA9IHcgLSBjbGlmZk1hcmdpbiAtIDg2ICogY2xpZmZTY2FsZTtcbiAgICBjb25zdCBzcGFuVyA9IE1hdGgubWF4KDIyMCwgdGhpcy5zcGFuUmlnaHQgLSB0aGlzLnNwYW5MZWZ0KTtcbiAgICBjb25zdCBuID0gdGhpcy5zbG90cy5sZW5ndGg7XG4gICAgdGhpcy5wbGFua1NpemUgPSBNYXRoLm1pbigoc3BhblcgLyBuKSAqIDAuODYsIGNvbXBhY3QgPyA1NCA6IDc4KTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbjsgaSsrKSB7XG4gICAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90c1tpXTtcbiAgICAgIGNvbnN0IHQgPSAoaSArIDAuNSkgLyBuO1xuICAgICAgc2xvdC54ID0gdGhpcy5zcGFuTGVmdCArIHQgKiBzcGFuVztcbiAgICAgIHNsb3QueSA9IHRoaXMuYnJpZGdlWSArIE1hdGguc2luKHQgKiBNYXRoLlBJKSAqIHRoaXMuYnJpZGdlU2FnO1xuXG4gICAgICBjb25zdCBzU2NhbGUgPSB0aGlzLnBsYW5rU2l6ZSAvIDI1NjtcbiAgICAgIGlmIChzbG90LnNwcml0ZSkge1xuICAgICAgICBzbG90LnNwcml0ZS5zZXRQb3NpdGlvbihzbG90LngsIHNsb3QueSkuc2V0U2NhbGUoc1NjYWxlKTtcbiAgICAgIH1cbiAgICAgIGlmIChzbG90LnBpbkRvdCkge1xuICAgICAgICBzbG90LnBpbkRvdC5zZXRQb3NpdGlvbihzbG90LngsIHNsb3QueSArIHRoaXMucGxhbmtTaXplICogMC40Nik7XG4gICAgICB9XG4gICAgICBpZiAoc2xvdC5zbG90RnJhbWUpIHtcbiAgICAgICAgdGhpcy5kcmF3R2FwRnJhbWUoc2xvdCk7XG4gICAgICB9XG4gICAgICBpZiAoc2xvdC5xdWVzdGlvbk1hcmspIHtcbiAgICAgICAgc2xvdC5xdWVzdGlvbk1hcmsuc2V0UG9zaXRpb24oc2xvdC54LCBzbG90LnkpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMjRweCcgOiAnMzJweCcpO1xuICAgICAgfVxuICAgICAgaWYgKHNsb3QuaGl0Wm9uZSkge1xuICAgICAgICBjb25zdCBoaXRTaXplID0gTWF0aC5tYXgoNDgsIHRoaXMucGxhbmtTaXplICogMS4wOCk7XG4gICAgICAgIHNsb3QuaGl0Wm9uZS5zZXRQb3NpdGlvbihzbG90LngsIHNsb3QueSkuc2V0U2l6ZShoaXRTaXplLCBoaXRTaXplKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyAzLiBDaGFyYWN0ZXJzIHNjYWxlICh1bmlmb3JtIDE6MSBiYXNlIHNjYWxlKVxuICAgIHRoaXMuY2hhclNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoaCAvIDcyMCwgMC4zOCwgMC43OCkgKiAwLjUyO1xuICAgIHRoaXMud2VhdmVyLnNldFNjYWxlKHRoaXMuY2hhclNjYWxlICogMC44OCk7XG4gICAgdGhpcy5jYXJ0LnNldFNjYWxlKHRoaXMuY2hhclNjYWxlICogMC45NCk7XG4gICAgdGhpcy5jYXJ0TGFudGVybkdsb3cuc2V0U2NhbGUodGhpcy5jaGFyU2NhbGUgKiAyLjIpO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5yZXNldENhcnRQb3NpdGlvbigpO1xuICAgICAgY29uc3QgYWN0aXZlU2xvdCA9IHRoaXMuc2xvdHNbdGhpcy5zZWxlY3RlZEdhcEluZGV4ID49IDAgPyB0aGlzLnNlbGVjdGVkR2FwSW5kZXggOiAwXTtcbiAgICAgIGlmIChhY3RpdmVTbG90KSB7XG4gICAgICAgIHRoaXMud2VhdmVyLnkgPSBhY3RpdmVTbG90LnkgLSB0aGlzLnBsYW5rU2l6ZSAqIDAuMjU7XG4gICAgICAgIGlmICghdGhpcy53ZWF2ZXJXYWxraW5nKSB0aGlzLndlYXZlci54ID0gYWN0aXZlU2xvdC54O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIEhVRCBwb3NpdGlvbmluZyAoc2FmZSBtYXJnaW5zIGZvciBwaG9uZSBob3N0IFBsYXkgbWVudSBvbiB0b3AtbGVmdClcbiAgICBjb25zdCB0b3BTYWZlWSA9IGNvbXBhY3QgPyAzMCA6IDM4O1xuICAgIGNvbnN0IGxlZnRTYWZlWCA9IGNvbXBhY3QgPyA2NCA6IDI0O1xuICAgIHRoaXMuaHVkVG9wTGVmdC5zZXRQb3NpdGlvbihsZWZ0U2FmZVgsIHRvcFNhZmVZKTtcbiAgICB0aGlzLmh1ZExldmVsTGFiZWwuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNXB4JyA6ICcyMHB4Jykuc2V0UG9zaXRpb24oMTQsIGNvbXBhY3QgPyAtOCA6IC0xMCk7XG4gICAgdGhpcy5odWRQYXR0ZXJuTGFiZWwuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4Jykuc2V0UG9zaXRpb24oMTQsIGNvbXBhY3QgPyA5IDogMTIpO1xuXG4gICAgdGhpcy5odWRUb3BSaWdodC5zZXRQb3NpdGlvbih3IC0gMTgsIHRvcFNhZmVZKTtcbiAgICB0aGlzLm11dGVCdG4uc2V0UG9zaXRpb24oLTQyLCAwKTtcbiAgICB0aGlzLmhpbnRCdG4uc2V0UG9zaXRpb24oLTEyOCwgMCk7XG4gICAgdGhpcy5odWRTY29yZVRleHQuc2V0UG9zaXRpb24oLTIxOCwgMCkuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxNnB4JyA6ICcyMHB4Jyk7XG5cbiAgICB0aGlzLmhpbnRSaWJib24uc2V0UG9zaXRpb24odyAvIDIsIHRvcFNhZmVZICsgKGNvbXBhY3QgPyA0MiA6IDUyKSk7XG4gICAgdGhpcy5oaW50UmliYm9uVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEzcHgnIDogJzE2cHgnKTtcbiAgICB0aGlzLmRyYXdIdWRDaHJvbWUoKTtcbiAgICB0aGlzLmRyYXdIaW50QnJhY2tldCgpO1xuXG4gICAgLy8gNS4gQm90dG9tIFNhdGNoZWwgRG9ja1xuICAgIGNvbnN0IGRvY2tIID0gY29tcGFjdCA/IDg2IDogMTA0O1xuICAgIHRoaXMuZG9ja0NvbnRhaW5lci5zZXRQb3NpdGlvbih3IC8gMiwgaCAtIGRvY2tIIC8gMiAtIChjb21wYWN0ID8gOCA6IDE0KSk7XG4gICAgdGhpcy5sYXlvdXREb2NrSXRlbXMoY29tcGFjdCk7XG4gICAgdGhpcy5kcmF3RG9ja0Nocm9tZSgpO1xuXG4gICAgLy8gNi4gQmFubmVyICYgY2xlYXIgb3ZlcmxheVxuICAgIHRoaXMuYmFubmVyQ29udGFpbmVyLnNldFBvc2l0aW9uKHcgLyAyLCBoICogMC4yOCk7XG4gICAgaWYgKHRoaXMuY2xlYXJPdmVybGF5KSB7XG4gICAgICB0aGlzLmNsZWFyT3ZlcmxheS5zZXRQb3NpdGlvbih3IC8gMiwgaCAqIDAuNDUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0dhcEZyYW1lKHNsb3Q6IFBsYW5rU2xvdCk6IHZvaWQge1xuICAgIGlmICghc2xvdC5zbG90RnJhbWUpIHJldHVybjtcbiAgICBzbG90LnNsb3RGcmFtZS5jbGVhcigpO1xuICAgIGNvbnN0IHMgPSB0aGlzLnBsYW5rU2l6ZTtcbiAgICBjb25zdCBoYWxmID0gcyAvIDI7XG4gICAgc2xvdC5zbG90RnJhbWUuZmlsbFN0eWxlKDB4MWIyMzQ3LCAwLjU4KTtcbiAgICBzbG90LnNsb3RGcmFtZS5maWxsUm91bmRlZFJlY3Qoc2xvdC54IC0gaGFsZiwgc2xvdC55IC0gaGFsZiwgcywgcywgMTApO1xuICAgIHNsb3Quc2xvdEZyYW1lLmxpbmVTdHlsZSgzLCAweGZmZTI5YywgMC44KTtcbiAgICBzbG90LnNsb3RGcmFtZS5zdHJva2VSb3VuZGVkUmVjdChzbG90LnggLSBoYWxmLCBzbG90LnkgLSBoYWxmLCBzLCBzLCAxMCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdIdWRDaHJvbWUoKTogdm9pZCB7XG4gICAgLy8gVG9wLWxlZnQgcGxhdGVcbiAgICB0aGlzLmh1ZFRvcExlZnRCZy5jbGVhcigpO1xuICAgIGNvbnN0IGx3ID0gTWF0aC5tYXgodGhpcy5odWRMZXZlbExhYmVsLndpZHRoLCB0aGlzLmh1ZFBhdHRlcm5MYWJlbC53aWR0aCkgKyAyODtcbiAgICB0aGlzLmh1ZFRvcExlZnRCZy5maWxsU3R5bGUoMHgxOTIwNDIsIDAuODUpO1xuICAgIHRoaXMuaHVkVG9wTGVmdEJnLmZpbGxSb3VuZGVkUmVjdCgwLCAtMjQsIGx3LCA0OCwgMTQpO1xuICAgIHRoaXMuaHVkVG9wTGVmdEJnLmxpbmVTdHlsZSgyLCAweGY0Yjk0MiwgMC43Mik7XG4gICAgdGhpcy5odWRUb3BMZWZ0Qmcuc3Ryb2tlUm91bmRlZFJlY3QoMCwgLTI0LCBsdywgNDgsIDE0KTtcblxuICAgIC8vIFRvcC1yaWdodCBzY29yZSBwaWxsXG4gICAgdGhpcy5odWRTY29yZUJnLmNsZWFyKCk7XG4gICAgdGhpcy5odWRTY29yZUJnLmZpbGxTdHlsZSgweDE5MjA0MiwgMC44NSk7XG4gICAgdGhpcy5odWRTY29yZUJnLmZpbGxSb3VuZGVkUmVjdCgtMjY0LCAtMjIsIDkyLCA0NCwgMTQpO1xuICAgIHRoaXMuaHVkU2NvcmVCZy5saW5lU3R5bGUoMiwgMHhmNGI5NDIsIDAuNzIpO1xuICAgIHRoaXMuaHVkU2NvcmVCZy5zdHJva2VSb3VuZGVkUmVjdCgtMjY0LCAtMjIsIDkyLCA0NCwgMTQpO1xuXG4gICAgLy8gSGludCBidXR0b25cbiAgICB0aGlzLmhpbnRCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMuaGludEJ0bkJnLmZpbGxTdHlsZSh0aGlzLmhpbnRWaXNpYmxlID8gMHhmNGI5NDIgOiAweDJhMzY2OCwgMC45Mik7XG4gICAgdGhpcy5oaW50QnRuQmcuZmlsbFJvdW5kZWRSZWN0KC0zOCwgLTIyLCA3NiwgNDQsIDE0KTtcbiAgICB0aGlzLmhpbnRCdG5CZy5saW5lU3R5bGUoMiwgMHhmZmUyOWMsIDAuODUpO1xuICAgIHRoaXMuaGludEJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC0zOCwgLTIyLCA3NiwgNDQsIDE0KTtcbiAgICB0aGlzLmhpbnRCdG5UZXh0LnNldENvbG9yKHRoaXMuaGludFZpc2libGUgPyAnIzJhMTgwOCcgOiAnI2ZmZjZkYycpO1xuXG4gICAgLy8gTXV0ZSBidXR0b25cbiAgICB0aGlzLm11dGVCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLmZpbGxTdHlsZSgweDE5MjA0MiwgMC44NSk7XG4gICAgdGhpcy5tdXRlQnRuQmcuZmlsbFJvdW5kZWRSZWN0KC0zOCwgLTIyLCA3NiwgNDQsIDE0KTtcbiAgICB0aGlzLm11dGVCdG5CZy5saW5lU3R5bGUoMiwgMHg4ZWE4ZTAsIDAuNjUpO1xuICAgIHRoaXMubXV0ZUJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC0zOCwgLTIyLCA3NiwgNDQsIDE0KTtcblxuICAgIC8vIEhpbnQgcmliYm9uIHBsYXRlXG4gICAgdGhpcy5oaW50UmliYm9uQmcuY2xlYXIoKTtcbiAgICBjb25zdCBydyA9IHRoaXMuaGludFJpYmJvblRleHQud2lkdGggKyAzNjtcbiAgICB0aGlzLmhpbnRSaWJib25CZy5maWxsU3R5bGUoMHgyMjJjNTcsIDAuOTQpO1xuICAgIHRoaXMuaGludFJpYmJvbkJnLmZpbGxSb3VuZGVkUmVjdCgtcncgLyAyLCAtMTgsIHJ3LCAzNiwgMTIpO1xuICAgIHRoaXMuaGludFJpYmJvbkJnLmxpbmVTdHlsZSgyLCAweGZmZDE2NiwgMC45KTtcbiAgICB0aGlzLmhpbnRSaWJib25CZy5zdHJva2VSb3VuZGVkUmVjdCgtcncgLyAyLCAtMTgsIHJ3LCAzNiwgMTIpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SGludEJyYWNrZXQoKTogdm9pZCB7XG4gICAgdGhpcy5oaW50R2Z4LmNsZWFyKCk7XG4gICAgaWYgKCF0aGlzLmhpbnRWaXNpYmxlIHx8IHRoaXMuc2xvdHMubGVuZ3RoIDwgdGhpcy5sZXZlbERlZi5jb3JlTGVuZ3RoKSByZXR1cm47XG5cbiAgICBjb25zdCBmaXJzdCA9IHRoaXMuc2xvdHNbMF07XG4gICAgY29uc3QgbGFzdCA9IHRoaXMuc2xvdHNbdGhpcy5sZXZlbERlZi5jb3JlTGVuZ3RoIC0gMV07XG4gICAgY29uc3QgbGVmdFggPSBmaXJzdC54IC0gdGhpcy5wbGFua1NpemUgKiAwLjUyO1xuICAgIGNvbnN0IHJpZ2h0WCA9IGxhc3QueCArIHRoaXMucGxhbmtTaXplICogMC41MjtcbiAgICBjb25zdCBib3R0b21ZID0gTWF0aC5tYXgoZmlyc3QueSwgbGFzdC55KSArIHRoaXMucGxhbmtTaXplICogMC42MjtcblxuICAgIHRoaXMuaGludEdmeC5saW5lU3R5bGUoNCwgMHhmZmQxNjYsIDAuOTUpO1xuICAgIHRoaXMuaGludEdmeC5iZWdpblBhdGgoKTtcbiAgICB0aGlzLmhpbnRHZngubW92ZVRvKGxlZnRYLCBib3R0b21ZIC0gMTIpO1xuICAgIHRoaXMuaGludEdmeC5saW5lVG8obGVmdFgsIGJvdHRvbVkpO1xuICAgIHRoaXMuaGludEdmeC5saW5lVG8ocmlnaHRYLCBib3R0b21ZKTtcbiAgICB0aGlzLmhpbnRHZngubGluZVRvKHJpZ2h0WCwgYm90dG9tWSAtIDEyKTtcbiAgICB0aGlzLmhpbnRHZnguc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXREb2NrSXRlbXMoY29tcGFjdDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGNvdW50ID0gdGhpcy5wYWxldHRlQnV0dG9ucy5sZW5ndGg7XG4gICAgY29uc3QgYnRuU3RlcCA9IGNvbXBhY3QgPyA3NCA6IDg4O1xuICAgIGNvbnN0IHNlbmRXID0gY29tcGFjdCA/IDEyNiA6IDE0ODtcbiAgICBjb25zdCBnYXBCZXR3ZWVuID0gY29tcGFjdCA/IDE4IDogMjY7XG4gICAgY29uc3QgdG90YWxXID0gY291bnQgKiBidG5TdGVwICsgZ2FwQmV0d2VlbiArIHNlbmRXO1xuICAgIGNvbnN0IHN0YXJ0WCA9IC10b3RhbFcgLyAyICsgYnRuU3RlcCAvIDI7XG5cbiAgICBjb25zdCBpY29uU2l6ZSA9IGNvbXBhY3QgPyA0MiA6IDUyO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgcGIgPSB0aGlzLnBhbGV0dGVCdXR0b25zW2ldO1xuICAgICAgcGIuY29udGFpbmVyLnNldFBvc2l0aW9uKHN0YXJ0WCArIGkgKiBidG5TdGVwLCAwKTtcbiAgICAgIHBiLmljb24uc2V0U2NhbGUoaWNvblNpemUgLyAyNTYpLnNldFBvc2l0aW9uKDAsIGNvbXBhY3QgPyAtOCA6IC0xMCk7XG4gICAgICBwYi5sYWJlbC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKS5zZXRQb3NpdGlvbigwLCBjb21wYWN0ID8gMjIgOiAyNyk7XG4gICAgICBwYi5rZXlCYWRnZT8uc2V0UG9zaXRpb24oLWJ0blN0ZXAgKiAwLjM0LCBjb21wYWN0ID8gLTI0IDogLTI4KTtcbiAgICB9XG5cbiAgICBjb25zdCBzZW5kWCA9IHN0YXJ0WCArIChjb3VudCAtIDEpICogYnRuU3RlcCArIGJ0blN0ZXAgLyAyICsgZ2FwQmV0d2VlbiArIHNlbmRXIC8gMjtcbiAgICB0aGlzLnNlbmRCdG4uc2V0UG9zaXRpb24oc2VuZFgsIDApO1xuICAgIHRoaXMuc2VuZEJ0blRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxOHB4JyA6ICcyMnB4Jyk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEb2NrQ2hyb21lKCk6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLnNjYWxlLmhlaWdodCA8IDQ4MCB8fCB0aGlzLnNjYWxlLndpZHRoIDwgNzIwO1xuICAgIGNvbnN0IGNvdW50ID0gdGhpcy5wYWxldHRlQnV0dG9ucy5sZW5ndGg7XG4gICAgY29uc3QgYnRuU3RlcCA9IGNvbXBhY3QgPyA3NCA6IDg4O1xuICAgIGNvbnN0IHNlbmRXID0gY29tcGFjdCA/IDEyNiA6IDE0ODtcbiAgICBjb25zdCBnYXBCZXR3ZWVuID0gY29tcGFjdCA/IDE4IDogMjY7XG4gICAgY29uc3QgZG9ja1cgPSBjb3VudCAqIGJ0blN0ZXAgKyBnYXBCZXR3ZWVuICsgc2VuZFcgKyAzMjtcbiAgICBjb25zdCBkb2NrSCA9IGNvbXBhY3QgPyA3OCA6IDk0O1xuXG4gICAgdGhpcy5kb2NrQmcuY2xlYXIoKTtcbiAgICB0aGlzLmRvY2tCZy5maWxsU3R5bGUoMHgxODFmNDAsIDAuOSk7XG4gICAgdGhpcy5kb2NrQmcuZmlsbFJvdW5kZWRSZWN0KC1kb2NrVyAvIDIsIC1kb2NrSCAvIDIsIGRvY2tXLCBkb2NrSCwgMjIpO1xuICAgIHRoaXMuZG9ja0JnLmxpbmVTdHlsZSgzLCAweGY0Yjk0MiwgMC43Mik7XG4gICAgdGhpcy5kb2NrQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWRvY2tXIC8gMiwgLWRvY2tIIC8gMiwgZG9ja1csIGRvY2tILCAyMik7XG5cbiAgICBjb25zdCBjYXJkVyA9IGNvbXBhY3QgPyA2NiA6IDc4O1xuICAgIGNvbnN0IGNhcmRIID0gY29tcGFjdCA/IDY2IDogNzg7XG4gICAgZm9yIChjb25zdCBwYiBvZiB0aGlzLnBhbGV0dGVCdXR0b25zKSB7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gcGIudGlsZSA9PT0gdGhpcy5zZWxlY3RlZFRpbGU7XG4gICAgICBwYi5iZy5jbGVhcigpO1xuICAgICAgcGIuYmcuZmlsbFN0eWxlKGlzU2VsZWN0ZWQgPyAweDM1NDc4MCA6IDB4MjMyZDU5LCAwLjk1KTtcbiAgICAgIHBiLmJnLmZpbGxSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE0KTtcbiAgICAgIHBiLmJnLmxpbmVTdHlsZShpc1NlbGVjdGVkID8gMy41IDogMiwgaXNTZWxlY3RlZCA/IDB4ZmZkMTY2IDogMHg2YzgwYjgsIGlzU2VsZWN0ZWQgPyAxIDogMC42NSk7XG4gICAgICBwYi5iZy5zdHJva2VSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE0KTtcbiAgICB9XG5cbiAgICAvLyBTZW5kIENhcnQgYnV0dG9uXG4gICAgY29uc3QgcmVhZHkgPSB0aGlzLmFsbEdhcHNGaWxsZWQoKSAmJiB0aGlzLnBoYXNlID09PSAncGxheWluZyc7XG4gICAgY29uc3Qgc2ggPSBjb21wYWN0ID8gNTAgOiA1ODtcbiAgICB0aGlzLnNlbmRCdG5CZy5jbGVhcigpO1xuICAgIHRoaXMuc2VuZEJ0bkJnLmZpbGxTdHlsZShyZWFkeSA/IDB4ZjRiOTQyIDogMHgzYTQ0NmIsIDEpO1xuICAgIHRoaXMuc2VuZEJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtc2VuZFcgLyAyLCAtc2ggLyAyLCBzZW5kVywgc2gsIDE2KTtcbiAgICB0aGlzLnNlbmRCdG5CZy5saW5lU3R5bGUoMywgcmVhZHkgPyAweGZmZjZkYyA6IDB4NzY4NWIzLCByZWFkeSA/IDEgOiAwLjcpO1xuICAgIHRoaXMuc2VuZEJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC1zZW5kVyAvIDIsIC1zaCAvIDIsIHNlbmRXLCBzaCwgMTYpO1xuICAgIHRoaXMuc2VuZEJ0blRleHQuc2V0Q29sb3IocmVhZHkgPyAnIzJhMTgwOCcgOiAnI2I3YzRlNicpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3QnJpZGdlUm9wZXMoKTogdm9pZCB7XG4gICAgdGhpcy5icmlkZ2VHZnguY2xlYXIoKTtcbiAgICBjb25zdCBzdGVwcyA9IDI4O1xuICAgIGNvbnN0IHN3YXkgPSBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAxLjUpICogMi41O1xuXG4gICAgLy8gVmVydGljYWwgcm9wZSBzdXNwZW5kZXJzIHRvIGVhY2ggcGxhbmtcbiAgICB0aGlzLmJyaWRnZUdmeC5saW5lU3R5bGUoMi41LCAweGE4N2M0ZiwgMC43NSk7XG4gICAgZm9yIChjb25zdCBzbG90IG9mIHRoaXMuc2xvdHMpIHtcbiAgICAgIGNvbnN0IHQgPSAoc2xvdC54IC0gdGhpcy5zcGFuTGVmdCkgLyBNYXRoLm1heCgxLCB0aGlzLnNwYW5SaWdodCAtIHRoaXMuc3BhbkxlZnQpO1xuICAgICAgY29uc3QgdG9wWSA9IHRoaXMuYnJpZGdlWSAtIDQ2ICsgTWF0aC5zaW4odCAqIE1hdGguUEkpICogKHRoaXMuYnJpZGdlU2FnICogMS4yICsgc3dheSk7XG4gICAgICB0aGlzLmJyaWRnZUdmeC5saW5lQmV0d2VlbihzbG90LngsIHRvcFksIHNsb3QueCwgc2xvdC55IC0gdGhpcy5wbGFua1NpemUgKiAwLjQ1KTtcbiAgICB9XG5cbiAgICAvLyBMb3dlciBzdXBwb3J0IHJvcGVcbiAgICB0aGlzLmJyaWRnZUdmeC5saW5lU3R5bGUoNiwgMHg2YjRhMmIsIDEpO1xuICAgIHRoaXMuYnJpZGdlR2Z4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBpIC8gc3RlcHM7XG4gICAgICBjb25zdCB4ID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuc3BhbkxlZnQsIHRoaXMuc3BhblJpZ2h0LCB0KTtcbiAgICAgIGNvbnN0IHkgPSB0aGlzLmJyaWRnZVkgKyBNYXRoLnNpbih0ICogTWF0aC5QSSkgKiAodGhpcy5icmlkZ2VTYWcgKyBzd2F5KSArIHRoaXMucGxhbmtTaXplICogMC4zMjtcbiAgICAgIGlmIChpID09PSAwKSB0aGlzLmJyaWRnZUdmeC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIHRoaXMuYnJpZGdlR2Z4LmxpbmVUbyh4LCB5KTtcbiAgICB9XG4gICAgdGhpcy5icmlkZ2VHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gVXBwZXIgaGFuZHJhaWwgcm9wZVxuICAgIHRoaXMuYnJpZGdlR2Z4LmxpbmVTdHlsZSg0LCAweGM3OWE2MywgMC45Mik7XG4gICAgdGhpcy5icmlkZ2VHZnguYmVnaW5QYXRoKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gc3RlcHM7IGkrKykge1xuICAgICAgY29uc3QgdCA9IGkgLyBzdGVwcztcbiAgICAgIGNvbnN0IHggPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5zcGFuTGVmdCwgdGhpcy5zcGFuUmlnaHQsIHQpO1xuICAgICAgY29uc3QgeSA9IHRoaXMuYnJpZGdlWSAtIDQ2ICsgTWF0aC5zaW4odCAqIE1hdGguUEkpICogKHRoaXMuYnJpZGdlU2FnICogMS4yICsgc3dheSk7XG4gICAgICBpZiAoaSA9PT0gMCkgdGhpcy5icmlkZ2VHZngubW92ZVRvKHgsIHkpO1xuICAgICAgZWxzZSB0aGlzLmJyaWRnZUdmeC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIHRoaXMuYnJpZGdlR2Z4LnN0cm9rZVBhdGgoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NlbGVjdGVkR2FwUmluZygpOiB2b2lkIHtcbiAgICB0aGlzLnNlbGVjdFJpbmdHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2VsZWN0ZWRHYXBJbmRleCA8IDApIHJldHVybjtcbiAgICBjb25zdCBzbG90ID0gdGhpcy5zbG90c1t0aGlzLnNlbGVjdGVkR2FwSW5kZXhdO1xuICAgIGlmICghc2xvdCB8fCAhc2xvdC5pc0dhcCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcHVsc2UgPSAxICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNS4yKSAqIDAuMDY7XG4gICAgY29uc3QgcyA9IHRoaXMucGxhbmtTaXplICogMS4wOCAqIHB1bHNlO1xuICAgIHRoaXMuc2VsZWN0UmluZ0dmeC5saW5lU3R5bGUoNCwgMHhmZmQxNjYsIDAuOTUpO1xuICAgIHRoaXMuc2VsZWN0UmluZ0dmeC5zdHJva2VSb3VuZGVkUmVjdChzbG90LnggLSBzIC8gMiwgc2xvdC55IC0gcyAvIDIsIHMsIHMsIDEyKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEhhcmR3YXJlR2FtZXBhZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5nYW1lcGFkQ29vbGRvd24gLSBkdCk7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgZm9yIChjb25zdCBwYWQgb2YgcGFkcykge1xuICAgICAgaWYgKCFwYWQpIGNvbnRpbnVlO1xuICAgICAgaWYgKHRoaXMuZ2FtZXBhZENvb2xkb3duIDw9IDApIHtcbiAgICAgICAgY29uc3QgYXhpc1ggPSBwYWQuYXhlc1swXSA/PyAwO1xuICAgICAgICBpZiAoYXhpc1ggPCAtMC41IHx8IHBhZC5idXR0b25zWzE0XT8ucHJlc3NlZCkge1xuICAgICAgICAgIHRoaXMuc3RlcEdhcFNlbGVjdGlvbigtMSk7XG4gICAgICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjIyO1xuICAgICAgICB9IGVsc2UgaWYgKGF4aXNYID4gMC41IHx8IHBhZC5idXR0b25zWzE1XT8ucHJlc3NlZCkge1xuICAgICAgICAgIHRoaXMuc3RlcEdhcFNlbGVjdGlvbigxKTtcbiAgICAgICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMjI7XG4gICAgICAgIH0gZWxzZSBpZiAocGFkLmJ1dHRvbnNbMF0/LnByZXNzZWQpIHtcbiAgICAgICAgICBpZiAodGhpcy5hbGxHYXBzRmlsbGVkKCkpIHRoaXMudHJ5U2VuZENhcmF2YW4oKTtcbiAgICAgICAgICBlbHNlIGlmICh0aGlzLnNlbGVjdGVkR2FwSW5kZXggPj0gMCkgdGhpcy5wbGFjZVRpbGVJbkdhcCh0aGlzLnNlbGVjdGVkR2FwSW5kZXgsIHRoaXMuc2VsZWN0ZWRUaWxlKTtcbiAgICAgICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMjQ7XG4gICAgICAgIH0gZWxzZSBpZiAocGFkLmJ1dHRvbnNbMl0/LnByZXNzZWQpIHtcbiAgICAgICAgICAvLyBDeWNsZSBzZWxlY3RlZCB0aWxlXG4gICAgICAgICAgY29uc3QgaWR4ID0gdGhpcy5sZXZlbERlZi5wYWxldHRlLmluZGV4T2YodGhpcy5zZWxlY3RlZFRpbGUpO1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRUaWxlID0gdGhpcy5sZXZlbERlZi5wYWxldHRlWyhpZHggKyAxKSAlIHRoaXMubGV2ZWxEZWYucGFsZXR0ZS5sZW5ndGhdO1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheSgnc2Z4X3BpY2snLCAwLjQ1KTtcbiAgICAgICAgICB0aGlzLmRyYXdEb2NrQ2hyb21lKCk7XG4gICAgICAgICAgdGhpcy5nYW1lcGFkQ29vbGRvd24gPSAwLjIyO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICBicmVhaztcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNIYW5kbGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IGZpbGxlZCA9IHRoaXMubGV2ZWxEZWYuZ2Fwcy5maWx0ZXIoKGcpID0+IHRoaXMuc2xvdHNbZ10/LnBsYWNlZCAhPT0gbnVsbCkubGVuZ3RoO1xuICAgIGNvbnN0IHRvdGFsU3RhcnMgPSBPYmplY3QudmFsdWVzKHRoaXMuc2F2ZURhdGE/LnN0YXJzUGVyTGV2ZWwgPz8ge30pLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApO1xuICAgIHdpbmRvdy5nYW1lLnN0YXRlID0ge1xuICAgICAgc2NyZWVuOiB0aGlzLnBoYXNlLFxuICAgICAgbGV2ZWw6IHRoaXMubGV2ZWxEZWYuaWQsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIHN0YXJzOiB0b3RhbFN0YXJzLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBnYXBzRmlsbGVkOiBmaWxsZWQsXG4gICAgICB0b3RhbEdhcHM6IHRoaXMubGV2ZWxEZWYuZ2Fwcy5sZW5ndGgsXG4gICAgICBzZWxlY3RlZFRpbGU6IHRoaXMuc2VsZWN0ZWRUaWxlLFxuICAgICAgc2VsZWN0ZWRHYXA6IHRoaXMuc2VsZWN0ZWRHYXBJbmRleCxcbiAgICAgIHBsYXllcjogeyB4OiBNYXRoLnJvdW5kKHRoaXMud2VhdmVyPy54ID8/IDApLCB5OiBNYXRoLnJvdW5kKHRoaXMud2VhdmVyPy55ID8/IDApIH0sXG4gICAgfTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSwgNTApIC8gMTAwMDtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgbWVzYSBkcmlmdFxuICAgIHRoaXMubWVzYXMudGlsZVBvc2l0aW9uWCArPSBkdCAqIDY7XG5cbiAgICAvLyBXZWF2ZXIgc21vb3RoIHdhbGsgdG93YXJkIHRhcmdldCBYXG4gICAgaWYgKHRoaXMud2VhdmVyV2Fsa2luZykge1xuICAgICAgY29uc3QgZHggPSB0aGlzLndlYXZlclRhcmdldFggLSB0aGlzLndlYXZlci54O1xuICAgICAgY29uc3Qgc3BlZWQgPSAzMjA7XG4gICAgICBpZiAoTWF0aC5hYnMoZHgpIDw9IHNwZWVkICogZHQgKyAyKSB7XG4gICAgICAgIHRoaXMud2VhdmVyLnggPSB0aGlzLndlYXZlclRhcmdldFg7XG4gICAgICAgIHRoaXMud2VhdmVyV2Fsa2luZyA9IGZhbHNlO1xuICAgICAgICB0aGlzLndlYXZlci5zdG9wKCk7XG4gICAgICAgIHRoaXMud2VhdmVyLnNldFRleHR1cmUoJ3dlYXZlcicpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy53ZWF2ZXIueCArPSBNYXRoLnNpZ24oZHgpICogc3BlZWQgKiBkdDtcbiAgICAgIH1cbiAgICAgIC8vIEZvbGxvdyBjYXRlbmFyeSBZIGFsb25nIGJyaWRnZVxuICAgICAgY29uc3QgdCA9IFBoYXNlci5NYXRoLkNsYW1wKCh0aGlzLndlYXZlci54IC0gdGhpcy5zcGFuTGVmdCkgLyBNYXRoLm1heCgxLCB0aGlzLnNwYW5SaWdodCAtIHRoaXMuc3BhbkxlZnQpLCAwLCAxKTtcbiAgICAgIHRoaXMud2VhdmVyLnkgPSB0aGlzLmJyaWRnZVkgKyBNYXRoLnNpbih0ICogTWF0aC5QSSkgKiB0aGlzLmJyaWRnZVNhZyAtIHRoaXMucGxhbmtTaXplICogMC4yNTtcbiAgICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5wbGF5ZXIgPSB7IHg6IE1hdGgucm91bmQodGhpcy53ZWF2ZXIueCksIHk6IE1hdGgucm91bmQodGhpcy53ZWF2ZXIueSkgfTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBLZWVwIGNhcnQgbGFudGVybiBnbG93IGFuY2hvcmVkIHRvIGNhcnRcbiAgICB0aGlzLmNhcnRMYW50ZXJuR2xvdy5zZXRQb3NpdGlvbih0aGlzLmNhcnQueCwgdGhpcy5jYXJ0LnkgLSA2OCAqIHRoaXMuY2hhclNjYWxlICogMik7XG5cbiAgICAvLyBCcmlkZ2Ugcm9wZXMgKyBzZWxlY3RlZCBnYXAgaGlnaGxpZ2h0XG4gICAgdGhpcy5kcmF3QnJpZGdlUm9wZXMoKTtcbiAgICB0aGlzLmRyYXdTZWxlY3RlZEdhcFJpbmcoKTtcblxuICAgIC8vIFN1YnRsZSBsYW50ZXJuIHB1bHNlICYgZmlyZWZsaWVzXG4gICAgY29uc3QgcHVsc2UgPSAwLjU2ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMy4xKSAqIDAuMTQ7XG4gICAgZm9yIChjb25zdCBnIG9mIHRoaXMubGFudGVybkdsb3dzKSBnLnNldEFscGhhKHB1bHNlKTtcbiAgICB0aGlzLmNhcnRMYW50ZXJuR2xvdy5zZXRBbHBoYShwdWxzZSAqIDAuOSk7XG5cbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgZm9yIChjb25zdCBmIG9mIHRoaXMuZmlyZWZsaWVzKSB7XG4gICAgICBjb25zdCBmeCA9IGYuYnggKiB3ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogZi5zcGQgKyBmLnBoYXNlKSAqIDI0O1xuICAgICAgY29uc3QgZnkgPSBmLmJ5ICogaCArIE1hdGguY29zKHRoaXMuZWxhcHNlZCAqIGYuc3BkICogMC44ICsgZi5waGFzZSkgKiAxNjtcbiAgICAgIGNvbnN0IGEgPSAwLjIyICsgMC41ICogKDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuNCArIGYucGhhc2UpKTtcbiAgICAgIGYuc3Auc2V0UG9zaXRpb24oZngsIGZ5KS5zZXRBbHBoYShhKS5zZXRTY2FsZSgwLjE4ICsgYSAqIDAuMTYpO1xuICAgIH1cblxuICAgIC8vIFB1bHNlIFNlbmQgQ2FydCBDVEEgZ2VudGx5IHdoZW4gcmVhZHlcbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuYWxsR2Fwc0ZpbGxlZCgpKSB7XG4gICAgICB0aGlzLnNlbmRCdG4uc2V0U2NhbGUoMSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDQuNSkgKiAwLjA0KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zZW5kQnRuLnNldFNjYWxlKDEpO1xuICAgIH1cblxuICAgIHRoaXMucG9sbEhhcmR3YXJlR2FtZXBhZChkdCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBMZXZlbERlZiwgVGlsZU1ldGEsIFRpbGVUeXBlIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBUSUxFUzogUmVjb3JkPFRpbGVUeXBlLCBUaWxlTWV0YT4gPSB7XG4gIDA6IHtcbiAgICBpZDogMCxcbiAgICBuYW1lOiAnQW1iZXIgU3VuJyxcbiAgICBzaGFwZU5hbWU6ICdDaXJjbGUnLFxuICAgIHNob3J0TGFiZWw6ICdDaXJjbGUnLFxuICAgIGNvbG9ySGV4OiAnI2Y0Yjk0MicsXG4gICAgY29sb3JJbnQ6IDB4ZjRiOTQyLFxuICAgIGdsb3dJbnQ6IDB4ZmZlMjhhLFxuICAgIGZyYW1lOiAwLFxuICB9LFxuICAxOiB7XG4gICAgaWQ6IDEsXG4gICAgbmFtZTogJ1NreSBQZWFrJyxcbiAgICBzaGFwZU5hbWU6ICdUcmlhbmdsZScsXG4gICAgc2hvcnRMYWJlbDogJ1RyaWFuZ2xlJyxcbiAgICBjb2xvckhleDogJyM1Y2IzZTgnLFxuICAgIGNvbG9ySW50OiAweDVjYjNlOCxcbiAgICBnbG93SW50OiAweGE4ZGNmZixcbiAgICBmcmFtZTogMSxcbiAgfSxcbiAgMjoge1xuICAgIGlkOiAyLFxuICAgIG5hbWU6ICdDb3JhbCBGcmFtZScsXG4gICAgc2hhcGVOYW1lOiAnU3F1YXJlJyxcbiAgICBzaG9ydExhYmVsOiAnU3F1YXJlJyxcbiAgICBjb2xvckhleDogJyNlODZmNTgnLFxuICAgIGNvbG9ySW50OiAweGU4NmY1OCxcbiAgICBnbG93SW50OiAweGZmYjNhMSxcbiAgICBmcmFtZTogMixcbiAgfSxcbiAgMzoge1xuICAgIGlkOiAzLFxuICAgIG5hbWU6ICdNaW50IExlYWYnLFxuICAgIHNoYXBlTmFtZTogJ0RpYW1vbmQnLFxuICAgIHNob3J0TGFiZWw6ICdEaWFtb25kJyxcbiAgICBjb2xvckhleDogJyM1ZWM5OWEnLFxuICAgIGNvbG9ySW50OiAweDVlYzk5YSxcbiAgICBnbG93SW50OiAweGFlZjJkNCxcbiAgICBmcmFtZTogMyxcbiAgfSxcbn07XG5cbmV4cG9ydCBjb25zdCBMRVZFTFM6IExldmVsRGVmW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICB0aXRsZTogJ1R3aWxpZ2h0IENyb3NzaW5nJyxcbiAgICBwYXR0ZXJuTGFiZWw6ICdBQiBQYXR0ZXJuJyxcbiAgICBydWxlVHlwZTogJ3JlcGVhdGluZycsXG4gICAgY29yZUxlbmd0aDogMixcbiAgICBzZXF1ZW5jZTogWzAsIDEsIDAsIDEsIDAsIDFdLFxuICAgIGdhcHM6IFszLCA1XSxcbiAgICBwYWxldHRlOiBbMCwgMV0sXG4gICAgaGludFRleHQ6ICdDb3JlIHVuaXQ6IENpcmNsZSwgVHJpYW5nbGUgXHUyMDE0IHJlcGVhdCBBQiEnLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgdGl0bGU6ICdBbWJlciBUd2lucycsXG4gICAgcGF0dGVybkxhYmVsOiAnQUFCIFBhdHRlcm4nLFxuICAgIHJ1bGVUeXBlOiAncmVwZWF0aW5nJyxcbiAgICBjb3JlTGVuZ3RoOiAzLFxuICAgIHNlcXVlbmNlOiBbMCwgMCwgMSwgMCwgMCwgMSwgMCwgMCwgMV0sXG4gICAgZ2FwczogWzQsIDUsIDhdLFxuICAgIHBhbGV0dGU6IFswLCAxXSxcbiAgICBoaW50VGV4dDogJ1R3byBDaXJjbGVzLCB0aGVuIG9uZSBUcmlhbmdsZSBcdTIwMTQgQUFCIScsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICB0aXRsZTogJ0xhbnRlcm4gVHJpbycsXG4gICAgcGF0dGVybkxhYmVsOiAnQUJDIFBhdHRlcm4nLFxuICAgIHJ1bGVUeXBlOiAncmVwZWF0aW5nJyxcbiAgICBjb3JlTGVuZ3RoOiAzLFxuICAgIHNlcXVlbmNlOiBbMCwgMSwgMiwgMCwgMSwgMiwgMCwgMSwgMl0sXG4gICAgZ2FwczogWzQsIDYsIDhdLFxuICAgIHBhbGV0dGU6IFswLCAxLCAyXSxcbiAgICBoaW50VGV4dDogJ0NpcmNsZSwgVHJpYW5nbGUsIFNxdWFyZSBcdTIwMTQgcmVwZWF0IEFCQyEnLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgdGl0bGU6ICdUd2luIEVjaG9lcycsXG4gICAgcGF0dGVybkxhYmVsOiAnQUFCQiBQYXR0ZXJuJyxcbiAgICBydWxlVHlwZTogJ3JlcGVhdGluZycsXG4gICAgY29yZUxlbmd0aDogNCxcbiAgICBzZXF1ZW5jZTogWzIsIDIsIDMsIDMsIDIsIDIsIDMsIDNdLFxuICAgIGdhcHM6IFszLCA1LCA3XSxcbiAgICBwYWxldHRlOiBbMCwgMSwgMiwgM10sXG4gICAgaGludFRleHQ6ICdUd28gU3F1YXJlcywgdGhlbiB0d28gRGlhbW9uZHMgXHUyMDE0IEFBQkIhJyxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIHRpdGxlOiAnQ2FueW9uIFJoeXRobScsXG4gICAgcGF0dGVybkxhYmVsOiAnQUJCQyBQYXR0ZXJuJyxcbiAgICBydWxlVHlwZTogJ3JlcGVhdGluZycsXG4gICAgY29yZUxlbmd0aDogNCxcbiAgICBzZXF1ZW5jZTogWzAsIDEsIDEsIDMsIDAsIDEsIDEsIDNdLFxuICAgIGdhcHM6IFsyLCA1LCA3XSxcbiAgICBwYWxldHRlOiBbMCwgMSwgMiwgM10sXG4gICAgaGludFRleHQ6ICdDaXJjbGUsIHR3byBUcmlhbmdsZXMsIERpYW1vbmQgXHUyMDE0IEFCQkMhJyxcbiAgfSxcbiAge1xuICAgIGlkOiA2LFxuICAgIHRpdGxlOiAnR3Jvd2luZyBUcmFpbCcsXG4gICAgcGF0dGVybkxhYmVsOiAnR3Jvd2luZyBQYXR0ZXJuJyxcbiAgICBydWxlVHlwZTogJ2dyb3dpbmcnLFxuICAgIGNvcmVMZW5ndGg6IDIsXG4gICAgc2VxdWVuY2U6IFswLCAxLCAwLCAxLCAxLCAwLCAxLCAxLCAxXSxcbiAgICBnYXBzOiBbNCwgNywgOF0sXG4gICAgcGFsZXR0ZTogWzAsIDEsIDIsIDNdLFxuICAgIGhpbnRUZXh0OiAnQWRkIG9uZSBtb3JlIFRyaWFuZ2xlIGFmdGVyIGVhY2ggQ2lyY2xlOiAxLCAyLCAzIScsXG4gIH0sXG5dO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEF1ZGlvTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IERFRkFVTFRfU0FWRSB9IGZyb20gJy4uL3BsYXRmb3JtJztcbmltcG9ydCB7IFNhdmVEYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgVmljdG9yeURhdGEge1xuICBzY29yZT86IG51bWJlcjtcbiAgdG90YWxTdGFycz86IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFZpY3RvcnlTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2t5ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIG1lc2FzITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgY2FydCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB3ZWF2ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIGJpcmQhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIHBhbmVsITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBwYW5lbEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhlYWRpbmchOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGF0c1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByZXBsYXlCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHJlcGxheUJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJlcGxheUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZmlyZWZsaWVzOiB7IHNwOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBwaGFzZTogbnVtYmVyIH1bXSA9IFtdO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSB0b3RhbFN0YXJzID0gMDtcbiAgcHJpdmF0ZSByZXN0YXJ0aW5nID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdWaWN0b3J5U2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdChkYXRhOiBWaWN0b3J5RGF0YSk6IHZvaWQge1xuICAgIHRoaXMuc2NvcmUgPSBkYXRhPy5zY29yZSA/PyAwO1xuICAgIGNvbnN0IHNhdmUgPSAodGhpcy5yZWdpc3RyeS5nZXQoJ3NhdmVEYXRhJykgYXMgU2F2ZURhdGEgfCB1bmRlZmluZWQpID8/IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICAgIHRoaXMudG90YWxTdGFycyA9IGRhdGE/LnRvdGFsU3RhcnMgPz8gT2JqZWN0LnZhbHVlcyhzYXZlLnN0YXJzUGVyTGV2ZWwpLnJlZHVjZSgoYSwgYikgPT4gYSArIGIsIDApO1xuICAgIHRoaXMucmVzdGFydGluZyA9IGZhbHNlO1xuICAgIHRoaXMuZWxhcHNlZCA9IDA7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5maXJlZmxpZXMgPSBbXTtcbiAgICBjb25zdCBhdWRpbyA9IHRoaXMucmVnaXN0cnkuZ2V0KCdhdWRpb01hbmFnZXInKSBhcyBBdWRpb01hbmFnZXIgfCB1bmRlZmluZWQ7XG4gICAgYXVkaW8/LnBsYXkoJ3NmeF9zdWNjZXNzJywgMC43NSk7XG5cbiAgICB0aGlzLnNreSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjYW55b25fc2t5Jykuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5tZXNhcyA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgMjA0OCwgMTAyNCwgJ2Nhbnlvbl9taWQnKS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCgxKTtcblxuICAgIHRoaXMuY2FydCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdsYW50ZXJuX2NhcnQnKS5zZXRPcmlnaW4oMC41LCAwLjk1KS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLndlYXZlciA9IHRoaXMuYWRkLnNwcml0ZSgwLCAwLCAnd2VhdmVyJykuc2V0T3JpZ2luKDAuNSwgMC45NSkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5iaXJkID0gdGhpcy5hZGQuc3ByaXRlKDAsIDAsICdyZXNjdWVfYmlyZF9mbHknLCAyKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmJpcmQucGxheSgnYmlyZC1mbHknKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjQ7IGkrKykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZ2xvd19vcmInKS5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKS5zZXREZXB0aCg4KTtcbiAgICAgIHRoaXMuZmlyZWZsaWVzLnB1c2goe1xuICAgICAgICBzcCxcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgeTogMC4xICsgTWF0aC5yYW5kb20oKSAqIDAuOCxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMucGFuZWwgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjApO1xuICAgIHRoaXMucGFuZWxCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5oZWFkaW5nID0gdGhpcy5hZGQudGV4dCgwLCAtODIsICdDYXJhdmFuIEFycml2ZWQhJywge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzQ4cHgnLFxuICAgICAgY29sb3I6ICcjZmZmNmRjJyxcbiAgICAgIHN0cm9rZTogJyMyNDFiM2QnLFxuICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA3LFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc2F2ZSA9ICh0aGlzLnJlZ2lzdHJ5LmdldCgnc2F2ZURhdGEnKSBhcyBTYXZlRGF0YSB8IHVuZGVmaW5lZCkgPz8gREVGQVVMVF9TQVZFO1xuICAgIHRoaXMuc3RhdHNUZXh0ID0gdGhpcy5hZGQudGV4dChcbiAgICAgIDAsXG4gICAgICAtMTAsXG4gICAgICBgRXZlcnkgY2FueW9uIHNwYW4gaG9sZHMgc3Ryb25nIVxcblx1MjYwNSBTdGFycyBFYXJuZWQ6ICR7dGhpcy50b3RhbFN0YXJzfSAvIDE4XFxuU2NvcmU6ICR7dGhpcy5zY29yZX0gICBcdTIwMjIgICBCZXN0OiAke01hdGgubWF4KHRoaXMuc2NvcmUsIHNhdmUuYmVzdFNjb3JlKX1gLFxuICAgICAge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmU0OWUnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIGxpbmVTcGFjaW5nOiA4LFxuICAgICAgfVxuICAgICkuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnJlcGxheUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCA4Mik7XG4gICAgdGhpcy5yZXBsYXlCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5yZXBsYXlMYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1BMQVkgQUdBSU4nLCB7XG4gICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMjhweCcsXG4gICAgICBjb2xvcjogJyMyYTE4MDgnLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMucmVwbGF5QnRuLmFkZChbdGhpcy5yZXBsYXlCZywgdGhpcy5yZXBsYXlMYWJlbF0pO1xuICAgIHRoaXMuZHJhd1JlcGxheUJ0bihmYWxzZSk7XG5cbiAgICBjb25zdCBoaXQgPSBuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC0xMTUsIC0zMCwgMjMwLCA2MCk7XG4gICAgdGhpcy5yZXBsYXlCdG4uc2V0SW50ZXJhY3RpdmUoaGl0LCBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnMpO1xuICAgIHRoaXMucmVwbGF5QnRuLmlucHV0IS5jdXJzb3IgPSAncG9pbnRlcic7XG4gICAgdGhpcy5yZXBsYXlCdG4ub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4gdGhpcy5kcmF3UmVwbGF5QnRuKHRydWUpKTtcbiAgICB0aGlzLnJlcGxheUJ0bi5vbigncG9pbnRlcm91dCcsICgpID0+IHRoaXMuZHJhd1JlcGxheUJ0bihmYWxzZSkpO1xuICAgIHRoaXMucmVwbGF5QnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMucGxheUFnYWluKCkpO1xuXG4gICAgdGhpcy5wYW5lbC5hZGQoW3RoaXMucGFuZWxCZywgdGhpcy5oZWFkaW5nLCB0aGlzLnN0YXRzVGV4dCwgdGhpcy5yZXBsYXlCdG5dKTtcblxuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duLUVOVEVSJywgKCkgPT4gdGhpcy5wbGF5QWdhaW4oKSk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tU1BBQ0UnLCAoKSA9PiB0aGlzLnBsYXlBZ2FpbigpKTtcblxuICAgIHRoaXMubGF5b3V0KCk7XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5sYXlvdXQsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMubGF5b3V0LCB0aGlzKTtcbiAgICB9KTtcblxuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUuc2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUuc3RhcnMgPSB0aGlzLnRvdGFsU3RhcnM7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3UmVwbGF5QnRuKGhvdmVyOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5yZXBsYXlCZy5jbGVhcigpO1xuICAgIHRoaXMucmVwbGF5QmcuZmlsbFN0eWxlKDB4MTYxMjI5LCAwLjU1KTtcbiAgICB0aGlzLnJlcGxheUJnLmZpbGxSb3VuZGVkUmVjdCgtMTEwLCAtMjQsIDIyMCwgNTYsIDE4KTtcbiAgICB0aGlzLnJlcGxheUJnLmZpbGxTdHlsZShob3ZlciA/IDB4ZmZkMTY2IDogMHhmNGI5NDIsIDEpO1xuICAgIHRoaXMucmVwbGF5QmcuZmlsbFJvdW5kZWRSZWN0KC0xMTAsIC0yOCwgMjIwLCA1NiwgMTgpO1xuICAgIHRoaXMucmVwbGF5QmcubGluZVN0eWxlKDMsIDB4ZmZmN2RjLCAxKTtcbiAgICB0aGlzLnJlcGxheUJnLnN0cm9rZVJvdW5kZWRSZWN0KC0xMDcsIC0yNSwgMjE0LCA1MCwgMTUpO1xuICB9XG5cbiAgcHJpdmF0ZSBwbGF5QWdhaW4oKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucmVzdGFydGluZykgcmV0dXJuO1xuICAgIHRoaXMucmVzdGFydGluZyA9IHRydWU7XG4gICAgY29uc3QgYXVkaW8gPSB0aGlzLnJlZ2lzdHJ5LmdldCgnYXVkaW9NYW5hZ2VyJykgYXMgQXVkaW9NYW5hZ2VyIHwgdW5kZWZpbmVkO1xuICAgIGF1ZGlvPy5wbGF5KCdzZnhfY2xpY2snLCAwLjcpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ0dhbWVTY2VuZScsIHsgbGV2ZWxJbmRleDogMCwgc2NvcmU6IDAgfSk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dCgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDcwMDtcblxuICAgIGNvbnN0IHNreVNjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLnNreS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKHNreVNjYWxlKTtcbiAgICBjb25zdCBtZXNhU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgKGggKiAwLjU1KSAvIDEwMjQpO1xuICAgIHRoaXMubWVzYXMuc2V0UG9zaXRpb24odyAvIDIsIGggKyAxMCkuc2V0U2l6ZSh3IC8gbWVzYVNjYWxlLCAxMDI0KS5zZXRTY2FsZShtZXNhU2NhbGUpO1xuXG4gICAgY29uc3QgY2hhclNjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoaCAvIDcyMCwgMC40NSwgMC44NSkgKiAwLjY7XG4gICAgdGhpcy5jYXJ0LnNldFBvc2l0aW9uKHcgKiAwLjI1LCBoICogMC44Nikuc2V0U2NhbGUoY2hhclNjYWxlKTtcbiAgICB0aGlzLndlYXZlci5zZXRQb3NpdGlvbih3ICogMC43NSwgaCAqIDAuODYpLnNldFNjYWxlKGNoYXJTY2FsZSAqIDAuOSk7XG4gICAgdGhpcy5iaXJkLnNldFNjYWxlKGNoYXJTY2FsZSAqIDAuNDgpO1xuXG4gICAgdGhpcy5wYW5lbC5zZXRQb3NpdGlvbih3IC8gMiwgaCAqIDAuNDUpLnNldFNjYWxlKGNvbXBhY3QgPyAwLjc4IDogMSk7XG4gICAgdGhpcy5wYW5lbEJnLmNsZWFyKCk7XG4gICAgY29uc3QgcHcgPSBNYXRoLm1pbih3IC0gMzIsIDUyMCk7XG4gICAgY29uc3QgcGggPSAyNzA7XG4gICAgdGhpcy5wYW5lbEJnLmZpbGxTdHlsZSgweDFiMjM0NywgMC44OCk7XG4gICAgdGhpcy5wYW5lbEJnLmZpbGxSb3VuZGVkUmVjdCgtcHcgLyAyLCAtcGggLyAyLCBwdywgcGgsIDI2KTtcbiAgICB0aGlzLnBhbmVsQmcubGluZVN0eWxlKDQsIDB4ZjRiOTQyLCAwLjkpO1xuICAgIHRoaXMucGFuZWxCZy5zdHJva2VSb3VuZGVkUmVjdCgtcHcgLyAyLCAtcGggLyAyLCBwdywgcGgsIDI2KTtcbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSwgNTApIC8gMTAwMDtcbiAgICB0aGlzLmVsYXBzZWQgKz0gZHQ7XG4gICAgdGhpcy5tZXNhcy50aWxlUG9zaXRpb25YICs9IGR0ICogMTA7XG5cbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgdGhpcy5iaXJkLnNldFBvc2l0aW9uKCgodGhpcy5lbGFwc2VkICogNjgpICUgKHcgKyAxNjApKSAtIDgwLCBoICogMC4xNSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuNSkgKiAxMik7XG5cbiAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5maXJlZmxpZXMpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gMC4zICsgMC42ICogKDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDMgKyBmLnBoYXNlKSk7XG4gICAgICBmLnNwXG4gICAgICAgIC5zZXRQb3NpdGlvbihmLnggKiB3ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICsgZi5waGFzZSkgKiAyMCwgZi55ICogaCArIE1hdGguY29zKHRoaXMuZWxhcHNlZCAqIDAuOSArIGYucGhhc2UpICogMTQpXG4gICAgICAgIC5zZXRBbHBoYShhbHBoYSlcbiAgICAgICAgLnNldFNjYWxlKDAuMjIgKyBhbHBoYSAqIDAuMik7XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQ0VuQixNQUFNLFdBQVc7QUFDakIsTUFBTSxjQUFjLG9CQUFJLElBQXFCO0FBRXRDLE1BQU0sZUFBeUI7QUFBQSxJQUNwQyxlQUFlO0FBQUEsSUFDZixpQkFBaUI7QUFBQSxJQUNqQixlQUFlLENBQUM7QUFBQSxJQUNoQixXQUFXO0FBQUEsSUFDWCxPQUFPO0FBQUEsRUFDVDtBQUVBLFdBQVMsYUFBYSxLQUF3QjtBQUM1QyxRQUFJLENBQUMsT0FBTyxPQUFPLFFBQVEsVUFBVTtBQUNuQyxhQUFPLGdCQUFnQixZQUFZO0FBQUEsSUFDckM7QUFDQSxVQUFNLE1BQU07QUFDWixVQUFNLFdBQVcsSUFBSSxpQkFBaUIsT0FBTyxJQUFJLGtCQUFrQixXQUM5RCxJQUFJLGdCQUNMLENBQUM7QUFDTCxVQUFNLGdCQUF3QyxDQUFDO0FBQy9DLGVBQVcsQ0FBQyxHQUFHLENBQUMsS0FBSyxPQUFPLFFBQVEsUUFBUSxHQUFHO0FBQzdDLFlBQU0sTUFBTSxPQUFPLENBQUM7QUFDcEIsVUFBSSxPQUFPLFVBQVUsR0FBRyxLQUFLLE9BQU8sU0FBUyxDQUFDLEdBQUc7QUFDL0Msc0JBQWMsR0FBRyxJQUFJLEtBQUssSUFBSSxHQUFHLEtBQUssSUFBSSxHQUFHLE9BQU8sQ0FBQyxDQUFDLENBQUM7QUFBQSxNQUN6RDtBQUFBLElBQ0Y7QUFDQSxXQUFPO0FBQUEsTUFDTCxlQUFlO0FBQUEsTUFDZixpQkFBaUIsT0FBTyxTQUFTLElBQUksZUFBZSxJQUNoRCxLQUFLLElBQUksR0FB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LFdBQVc7QUFBQSxNQUNYLGNBQWM7QUFBQSxNQUNkLGFBQWE7QUFBQSxNQUNiLFFBQVEsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsSUFDdkI7QUFBQSxJQUNBLElBQUksU0FBaUI7QUFDbkIsWUFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxZQUFNLEtBQU0sVUFBVSxNQUFRO0FBQzlCLGVBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLG1CQUFXLEtBQUssWUFBWSxJQUFJLElBQUksSUFBSSxJQUFJLEVBQUU7QUFBQSxNQUNoRDtBQUFBLElBQ0Y7QUFBQSxJQUNBLFFBQVE7QUFDTixpQkFBVyxLQUFLLE1BQU07QUFBQSxJQUN4QjtBQUFBLElBQ0EsU0FBUztBQUNQLGlCQUFXLEtBQUssS0FBSztBQUFBLElBQ3ZCO0FBQUEsRUFDRjsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
