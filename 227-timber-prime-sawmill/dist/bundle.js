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

  // ../tmp/pf-build-phaser-shim-8dFgve/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-8dFgve/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../opt/pillowfort/web-kit/platform.ts
  var HOST_STORAGE_TIMEOUT_MS = 2e3;
  var timedOutStorages = /* @__PURE__ */ new WeakSet();
  function getPillowfort() {
    return globalThis.pillowfort;
  }
  function callHostStorage(storage, fn) {
    if (timedOutStorages.has(storage)) {
      return Promise.reject(new Error("Host storage timed out"));
    }
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (settled) return;
        settled = true;
        timedOutStorages.add(storage);
        console.warn(
          "[web-kit] host storage timed out; falling back to localStorage for this session."
        );
        reject(new Error("Host storage timed out"));
      }, HOST_STORAGE_TIMEOUT_MS);
      Promise.resolve().then(fn).then(
        (value) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            resolve(value);
          }
        },
        (err) => {
          clearTimeout(timer);
          if (!settled) {
            settled = true;
            reject(err);
          }
        }
      );
    });
  }
  function readLocalStorage(key, defaultValue) {
    try {
      const raw = globalThis.localStorage?.getItem(key);
      if (raw === null || raw === void 0) return defaultValue;
      return JSON.parse(raw);
    } catch {
      return defaultValue;
    }
  }
  function writeLocalStorage(key, value) {
    try {
      if (value === void 0) {
        globalThis.localStorage?.removeItem(key);
        return;
      }
      const serialized = JSON.stringify(value);
      if (serialized !== void 0) {
        globalThis.localStorage?.setItem(key, serialized);
      }
    } catch {
    }
  }
  async function loadState(key, defaultValue) {
    const storage = getPillowfort()?.storage;
    if (storage?.get) {
      try {
        const value = await callHostStorage(
          storage,
          () => storage.get(key, defaultValue)
        );
        return value === null || value === void 0 ? defaultValue : value;
      } catch {
      }
    }
    return readLocalStorage(key, defaultValue);
  }
  async function saveState(key, value) {
    const storage = getPillowfort()?.storage;
    if (storage?.set) {
      try {
        return await callHostStorage(storage, () => storage.set(key, value));
      } catch {
      }
    }
    writeLocalStorage(key, value);
    return value;
  }

  // src/storage.ts
  var SAVE_KEY = "timber_prime_sawmill_v1";
  var DEFAULT_SAVE = {
    bestScore: 0,
    highestShift: 1,
    totalPrimesStamped: 0
  };
  var cachedSave = { ...DEFAULT_SAVE };
  async function hydrateSaveData() {
    try {
      const loaded = await loadState(SAVE_KEY, DEFAULT_SAVE);
      cachedSave = {
        bestScore: typeof loaded?.bestScore === "number" ? loaded.bestScore : 0,
        highestShift: typeof loaded?.highestShift === "number" ? Math.max(1, loaded.highestShift) : 1,
        totalPrimesStamped: typeof loaded?.totalPrimesStamped === "number" ? loaded.totalPrimesStamped : 0
      };
    } catch {
      cachedSave = { ...DEFAULT_SAVE };
    }
    return cachedSave;
  }
  function getSaveData() {
    return cachedSave;
  }
  function recordProgress(score, shiftNumber, primesDelta = 0) {
    let dirty = false;
    if (score > cachedSave.bestScore) {
      cachedSave.bestScore = score;
      dirty = true;
    }
    if (shiftNumber > cachedSave.highestShift) {
      cachedSave.highestShift = shiftNumber;
      dirty = true;
    }
    if (primesDelta > 0) {
      cachedSave.totalPrimesStamped += primesDelta;
      dirty = true;
    }
    if (dirty) {
      void saveState(SAVE_KEY, cachedSave);
    }
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      this.load.image("sawmill_bg", "assets/backgrounds/sawmill_bg.png");
      this.load.image("gantry_splitter", "assets/sprites/gantry_splitter.png");
      this.load.image("log_composite", "assets/sprites/log_composite.png");
      this.load.image("log_knotty", "assets/sprites/log_knotty.png");
      this.load.image("log_prime", "assets/sprites/log_prime.png");
      this.load.image("prime_bin", "assets/sprites/prime_bin.png");
      this.load.image("reset_lever", "assets/sprites/reset_lever.png");
      this.load.image("reset_lever_pulled", "assets/sprites/reset_lever_pulled.png");
      this.load.image("sawblade", "assets/sprites/sawblade.png");
    }
    create() {
      this.createParticleTextures();
      const fontsReady = document.fonts ? Promise.all([
        document.fonts.load("400 48px LilitaOne"),
        document.fonts.load("400 20px VarelaRound"),
        document.fonts.ready
      ]) : Promise.resolve();
      Promise.all([fontsReady, hydrateSaveData()]).catch(() => {
      }).finally(() => {
        this.scene.start("TitleScene");
      });
    }
    createParticleTextures() {
      if (!this.textures.exists("sawdust_p")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16109472, 1);
        g.fillRoundedRect(2, 4, 12, 8, 3);
        g.fillStyle(14064474, 1);
        g.fillRect(4, 6, 6, 3);
        g.generateTexture("sawdust_p", 16, 16);
        g.destroy();
      }
      if (!this.textures.exists("spark_p")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(5177246, 1);
        g.fillCircle(8, 8, 6);
        g.fillStyle(16777215, 1);
        g.fillCircle(8, 8, 3);
        g.generateTexture("spark_p", 16, 16);
        g.destroy();
      }
      if (!this.textures.exists("steam_p")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(15265522, 0.85);
        g.fillCircle(16, 16, 14);
        g.fillStyle(16777215, 0.65);
        g.fillCircle(13, 13, 8);
        g.generateTexture("steam_p", 32, 32);
        g.destroy();
      }
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // ../opt/pillowfort/web-kit/audio.ts
  function clamp01(v) {
    return Number.isFinite(v) ? Math.min(1, Math.max(0, v)) : 0;
  }
  async function readSavedMute(key) {
    const val = await loadState(key, null);
    return typeof val === "boolean" ? val : null;
  }
  function writeSavedMute(key, muted) {
    void saveState(key, muted);
  }
  function createAudio(options = {}) {
    let bgmVolume = clamp01(options.bgmVolume ?? 0.5);
    let sfxVolume = clamp01(options.sfxVolume ?? 0.8);
    let muted = Boolean(options.muted ?? false);
    const muteStorageKey = options.muteStorageKey;
    const defaultSfxMinGapMs = Math.max(0, options.defaultSfxMinGapMs ?? 40);
    const now = options.now ?? (() => performance.now());
    let ctx = null;
    let masterGain = null;
    let bgmGain = null;
    let sfxGain = null;
    let disposed = false;
    let muteExplicitlySet = false;
    const rawBytes = /* @__PURE__ */ new Map();
    const decoded = /* @__PURE__ */ new Map();
    const pendingLoads = /* @__PURE__ */ new Map();
    const registeredKeys = /* @__PURE__ */ new Set();
    const pendingDecodes = /* @__PURE__ */ new Map();
    const lastSfxAt = /* @__PURE__ */ new Map();
    let currentBgm = null;
    let pendingBgm = null;
    let loadingBgmKey = null;
    let bgmGeneration = 0;
    if (muteStorageKey) {
      void readSavedMute(muteStorageKey).then((saved) => {
        if (!disposed && !muteExplicitlySet && saved !== null) {
          muted = saved;
          syncGains();
        }
      });
    }
    function syncGains() {
      if (masterGain) masterGain.gain.value = muted ? 0 : 1;
      if (bgmGain) bgmGain.gain.value = bgmVolume;
      if (sfxGain) sfxGain.gain.value = sfxVolume;
    }
    function ensureContext() {
      if (disposed) return null;
      if (ctx) return ctx;
      const ctor = options.createContext ?? (() => {
        const AudioCtx = globalThis.AudioContext ?? globalThis.webkitAudioContext;
        if (!AudioCtx) throw new Error("AudioContext unavailable");
        return new AudioCtx();
      });
      try {
        ctx = ctor();
        masterGain = ctx.createGain();
        bgmGain = ctx.createGain();
        sfxGain = ctx.createGain();
        bgmGain.connect(masterGain);
        sfxGain.connect(masterGain);
        masterGain.connect(ctx.destination);
        syncGains();
        return ctx;
      } catch {
        ctx = null;
        return null;
      }
    }
    async function fetchBytes(url) {
      try {
        const res = await fetch(String(url));
        if (!res.ok) return null;
        return await res.arrayBuffer();
      } catch {
        return null;
      }
    }
    async function resolveBuffer(keyOrUrl) {
      if (disposed) return null;
      const cached = decoded.get(keyOrUrl);
      if (cached) return cached;
      const inflight = pendingDecodes.get(keyOrUrl);
      if (inflight) return inflight;
      const task = (async () => {
        try {
          const pendingLoad = pendingLoads.get(keyOrUrl);
          if (pendingLoad) {
            await pendingLoad;
            if (disposed) return null;
            const afterLoad = decoded.get(keyOrUrl);
            if (afterLoad) return afterLoad;
          }
          const audioCtx = ensureContext();
          if (!audioCtx) return null;
          let bytes = rawBytes.get(keyOrUrl);
          if (!bytes) {
            if (registeredKeys.has(keyOrUrl)) return null;
            const fetched = await fetchBytes(keyOrUrl);
            if (!fetched || disposed) return null;
            bytes = fetched;
          }
          const buf = await audioCtx.decodeAudioData(bytes.slice(0));
          if (disposed) return null;
          rawBytes.delete(keyOrUrl);
          decoded.set(keyOrUrl, buf);
          return buf;
        } catch {
          rawBytes.delete(keyOrUrl);
          return null;
        } finally {
          pendingDecodes.delete(keyOrUrl);
        }
      })();
      pendingDecodes.set(keyOrUrl, task);
      return task;
    }
    function stopBgm(fadeMs = 0) {
      bgmGeneration++;
      pendingBgm = null;
      loadingBgmKey = null;
      if (!currentBgm) return;
      const active = currentBgm;
      currentBgm = null;
      try {
        if (fadeMs > 0 && ctx && active.gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          active.gain.gain.cancelScheduledValues?.(t);
          active.gain.gain.setValueAtTime?.(active.gain.gain.value, t);
          active.gain.gain.linearRampToValueAtTime(0, t + fadeMs / 1e3);
          active.source.stop(t + fadeMs / 1e3);
        } else {
          active.source.stop();
        }
      } catch {
      }
    }
    function startBgmNow(key, opts, gen) {
      loadingBgmKey = key;
      void resolveBuffer(key).then((buffer) => {
        if (gen === bgmGeneration && loadingBgmKey === key) {
          loadingBgmKey = null;
        }
        if (disposed || gen !== bgmGeneration || !buffer || !ctx || !bgmGain) {
          return;
        }
        if (ctx.state === "suspended") {
          pendingBgm = { key, opts };
          return;
        }
        const source = ctx.createBufferSource();
        const gain = ctx.createGain();
        const targetVol = clamp01(opts.volume ?? 1);
        source.buffer = buffer;
        source.loop = opts.loop ?? true;
        source.connect(gain);
        gain.connect(bgmGain);
        const fadeMs = Math.max(0, opts.fadeMs ?? 0);
        if (fadeMs > 0 && gain.gain.linearRampToValueAtTime) {
          const t = ctx.currentTime;
          gain.gain.setValueAtTime?.(0, t);
          gain.gain.linearRampToValueAtTime(targetVol, t + fadeMs / 1e3);
        } else {
          gain.gain.value = targetVol;
        }
        source.onended = () => {
          if (currentBgm?.source === source) {
            currentBgm = null;
          }
        };
        source.start();
        currentBgm = { key, source, gain };
      });
    }
    function playBgm(keyOrUrl, opts = {}) {
      if (disposed) return;
      if (currentBgm?.key === keyOrUrl || loadingBgmKey === keyOrUrl) return;
      stopBgm(opts.fadeMs ?? 0);
      const gen = ++bgmGeneration;
      const audioCtx = ensureContext();
      if (!audioCtx || audioCtx.state === "suspended") {
        pendingBgm = { key: keyOrUrl, opts };
        return;
      }
      startBgmNow(keyOrUrl, opts, gen);
    }
    async function unlock() {
      if (disposed) return;
      const audioCtx = ensureContext();
      if (!audioCtx) return;
      if (audioCtx.state === "suspended") {
        try {
          await audioCtx.resume();
        } catch {
          return;
        }
      }
      if (audioCtx.state === "running") {
        abort.abort();
        if (pendingBgm && !disposed) {
          const { key, opts } = pendingBgm;
          pendingBgm = null;
          startBgmNow(key, opts, bgmGeneration);
        }
      }
    }
    const abort = new AbortController();
    const win = globalThis.window;
    if (win?.addEventListener) {
      const onGesture = () => {
        void unlock();
      };
      win.addEventListener("pointerdown", onGesture, { signal: abort.signal });
      win.addEventListener("keydown", onGesture, { signal: abort.signal });
    }
    return {
      get context() {
        return ctx;
      },
      get bgmGain() {
        return bgmGain;
      },
      get sfxGain() {
        return sfxGain;
      },
      unlock,
      async load(tracks) {
        if (disposed) return { loaded: [], failed: Object.keys(tracks) };
        const loaded = [];
        const failed = [];
        await Promise.all(
          Object.entries(tracks).map(([key, url]) => {
            registeredKeys.add(key);
            const task = (async () => {
              const bytes = await fetchBytes(url);
              if (!bytes || disposed) {
                failed.push(key);
                return;
              }
              if (ctx) {
                try {
                  const buf = await ctx.decodeAudioData(bytes.slice(0));
                  if (disposed) {
                    failed.push(key);
                    return;
                  }
                  decoded.set(key, buf);
                  loaded.push(key);
                  return;
                } catch {
                  failed.push(key);
                  return;
                }
              }
              rawBytes.set(key, bytes);
              loaded.push(key);
            })();
            const tracked = task.finally(() => {
              if (pendingLoads.get(key) === tracked) {
                pendingLoads.delete(key);
              }
            });
            pendingLoads.set(key, tracked);
            return tracked;
          })
        );
        return { loaded, failed };
      },
      playBgm,
      stopBgm,
      playSfx(keyOrUrl, opts = {}) {
        if (disposed || muted) return;
        const audioCtx = ensureContext();
        if (!audioCtx || audioCtx.state === "suspended" || !sfxGain) return;
        const minGap = opts.minGapMs ?? defaultSfxMinGapMs;
        const t = now();
        const prev = lastSfxAt.get(keyOrUrl);
        if (minGap > 0 && prev !== void 0 && t - prev < minGap) return;
        lastSfxAt.set(keyOrUrl, t);
        void resolveBuffer(keyOrUrl).then((buffer) => {
          if (disposed || muted || !buffer || !ctx || !sfxGain) return;
          const source = ctx.createBufferSource();
          const gain = ctx.createGain();
          source.buffer = buffer;
          const baseRate = opts.rate ?? 1;
          const jitter = opts.jitter ?? 0;
          if (source.playbackRate) {
            source.playbackRate.value = jitter > 0 ? Math.max(0.25, baseRate + (Math.random() * 2 - 1) * jitter) : baseRate;
          }
          gain.gain.value = clamp01(opts.volume ?? 1);
          source.connect(gain);
          gain.connect(sfxGain);
          source.start();
        });
      },
      setMuted(next) {
        muteExplicitlySet = true;
        muted = Boolean(next);
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
      },
      toggleMute() {
        muteExplicitlySet = true;
        muted = !muted;
        syncGains();
        if (muteStorageKey) writeSavedMute(muteStorageKey, muted);
        return muted;
      },
      isMuted: () => muted,
      setBgmVolume(volume) {
        bgmVolume = clamp01(volume);
        syncGains();
      },
      setSfxVolume(volume) {
        sfxVolume = clamp01(volume);
        syncGains();
      },
      dispose() {
        disposed = true;
        stopBgm();
        abort.abort();
        const toClose = ctx;
        ctx = null;
        masterGain = null;
        bgmGain = null;
        sfxGain = null;
        void toClose?.close?.().catch(() => {
        });
      }
    };
  }

  // src/audio/sawmillAudio.ts
  var TRACKS = {
    bgm: "assets/audio/sawmill_bgm.mp3",
    saw_whir: "assets/audio/saw_whir.wav",
    wood_split: "assets/audio/wood_split.wav",
    prime_chime: "assets/audio/prime_chime.wav",
    jam_clank: "assets/audio/jam_clank.wav",
    steam_hiss: "assets/audio/steam_hiss.wav",
    log_pickup: "assets/audio/log_pickup.wav",
    log_drop: "assets/audio/log_drop.wav",
    tree_complete: "assets/audio/tree_complete.wav",
    ui_click: "assets/audio/ui_click.wav"
  };
  var SawmillAudio = class {
    mgr;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.85,
        muteStorageKey: "timber_prime_sawmill_muted",
        defaultSfxMinGapMs: 45
      });
    }
    unlockAndStart() {
      this.mgr.unlock();
      if (!this.loadingPromise) {
        this.loadingPromise = this.mgr.load(TRACKS).then(() => {
          this.loaded = true;
          if (!this.bgmStarted) {
            this.bgmStarted = true;
            this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
          }
        }).catch(() => {
        });
      } else if (this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 400 });
      }
    }
    playSawWhir() {
      this.mgr.playSfx("saw_whir", { volume: 0.65, jitter: 0.05 });
    }
    playWoodSplit() {
      this.mgr.playSfx("wood_split", { volume: 0.9, jitter: 0.08 });
    }
    playPrimeChime(comboStep = 0) {
      const rate = Math.min(1.35, 1 + comboStep * 0.06);
      this.mgr.playSfx("prime_chime", { volume: 0.85, rate });
    }
    playJamClank() {
      this.mgr.playSfx("jam_clank", { volume: 0.9, jitter: 0.04 });
    }
    playSteamHiss() {
      this.mgr.playSfx("steam_hiss", { volume: 0.82, jitter: 0.05 });
    }
    playPickup() {
      this.mgr.playSfx("log_pickup", { volume: 0.65, jitter: 0.08 });
    }
    playDrop() {
      this.mgr.playSfx("log_drop", { volume: 0.72, jitter: 0.06 });
    }
    playTreeComplete() {
      this.mgr.playSfx("tree_complete", { volume: 0.9 });
    }
    playClick() {
      this.mgr.playSfx("ui_click", { volume: 0.55, jitter: 0.05 });
    }
    toggleMute() {
      this.mgr.unlock();
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };
  var sawmillAudio = new SawmillAudio();

  // src/scenes/TitleScene.ts
  var TitleScene = class extends import_phaser2.default.Scene {
    bg;
    vignette;
    gantryPreview;
    bladeL;
    bladeR;
    sampleLog;
    samplePrime;
    titleGroup;
    startBtn;
    dustEmitter;
    starting = false;
    constructor() {
      super({ key: "TitleScene" });
    }
    init() {
      this.starting = false;
    }
    create() {
      const { width, height } = this.scale;
      this.bg = this.add.image(width / 2, height / 2, "sawmill_bg").setDepth(0);
      this.vignette = this.add.rectangle(width / 2, height / 2, width, height, 1707526, 0.42).setDepth(1);
      this.bladeL = this.add.image(0, 0, "sawblade").setDepth(2);
      this.bladeR = this.add.image(0, 0, "sawblade").setDepth(2);
      this.gantryPreview = this.add.image(0, 0, "gantry_splitter").setDepth(3);
      this.sampleLog = this.createPreviewLog("log_composite", "24", "#fff5dc");
      this.sampleLog.setDepth(4);
      this.samplePrime = this.createPreviewLog("log_prime", "7", "#a8ffce");
      this.samplePrime.setDepth(4);
      this.dustEmitter = this.add.particles(0, 0, "sawdust_p", {
        x: { min: 0, max: Math.max(width, 1280) },
        y: { min: 0, max: Math.max(height, 720) },
        speedX: { min: -12, max: 18 },
        speedY: { min: 8, max: 22 },
        scale: { start: 0.45, end: 0.1 },
        alpha: { start: 0.55, end: 0 },
        lifespan: 4500,
        frequency: 140,
        quantity: 1
      });
      this.dustEmitter.setDepth(5);
      this.buildTitleUI();
      this.layout(width, height);
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      const onKeyDown = (ev) => {
        if (ev.code === "Enter" || ev.code === "Space") {
          this.startShift();
        }
      };
      this.input.keyboard?.on("keydown", onKeyDown);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        this.input.keyboard?.off("keydown", onKeyDown);
      });
      this.syncHandle();
    }
    createPreviewLog(texture, label, color) {
      const c = this.add.container(0, 0);
      const img = this.add.image(0, 0, texture).setScale(0.32);
      const txt = this.add.text(texture === "log_composite" ? -10 : 0, texture === "log_composite" ? 10 : 0, label, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "36px",
        color,
        stroke: "#241208",
        strokeThickness: 6,
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5);
      c.add([img, txt]);
      return c;
    }
    buildTitleUI() {
      const save = getSaveData();
      this.titleGroup = this.add.container(0, 0).setDepth(10);
      const plaque = this.add.graphics();
      plaque.fillStyle(2758669, 0.92);
      plaque.fillRoundedRect(-320, -160, 640, 316, 20);
      plaque.lineStyle(5, 13076806, 1);
      plaque.strokeRoundedRect(-320, -160, 640, 316, 20);
      plaque.lineStyle(2, 4120713, 0.75);
      plaque.strokeRoundedRect(-308, -148, 616, 292, 14);
      const gradeBadgeBg = this.add.graphics();
      gradeBadgeBg.fillStyle(1465917, 1);
      gradeBadgeBg.fillRoundedRect(-150, -140, 300, 30, 15);
      gradeBadgeBg.lineStyle(2, 6225832, 0.9);
      gradeBadgeBg.strokeRoundedRect(-150, -140, 300, 30, 15);
      const gradeBadge = this.add.text(0, -125, "GRADE 4 MATH \u2022 FACTOR TREES", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#d8ffe9"
      }).setOrigin(0.5);
      const titleText = this.add.text(0, -48, "TIMBER PRIME\nSAWMILL", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "54px",
        color: "#ffdf9e",
        stroke: "#241208",
        strokeThickness: 9,
        align: "center",
        lineSpacing: -4,
        padding: { x: 10, y: 6 }
      }).setOrigin(0.5);
      const subtitle = this.add.text(0, 44, "Split composite logs into factor pairs until every branch ends\nin glowing emerald prime billets!", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "17px",
        color: "#f2dec4",
        align: "center",
        lineSpacing: 4
      }).setOrigin(0.5);
      const bestStr = save.bestScore > 0 ? `Best Score: ${save.bestScore}  \u2022  Highest Shift: ${save.highestShift}` : "Drag or tap logs into the Twin-Blade Saw \u2022 Pull lever if jammed!";
      const statsLine = this.add.text(0, 102, bestStr, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#80f5b5"
      }).setOrigin(0.5);
      this.titleGroup.add([plaque, gradeBadgeBg, gradeBadge, titleText, subtitle, statsLine]);
      this.startBtn = this.add.container(0, 0).setDepth(12);
      const btnBg = this.add.graphics();
      const drawBtn = (hover) => {
        btnBg.clear();
        btnBg.fillStyle(hover ? 2537583 : 1873496, 1);
        btnBg.fillRoundedRect(-135, -30, 270, 60, 14);
        btnBg.lineStyle(4, hover ? 10747856 : 6025381, 1);
        btnBg.strokeRoundedRect(-135, -30, 270, 60, 14);
      };
      drawBtn(false);
      const btnText = this.add.text(0, 0, "START SHIFT", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "30px",
        color: "#ffffff",
        stroke: "#0e3d24",
        strokeThickness: 6
      }).setOrigin(0.5);
      this.startBtn.add([btnBg, btnText]);
      this.startBtn.setSize(270, 60);
      this.startBtn.setInteractive({ useHandCursor: true });
      this.startBtn.on("pointerover", () => {
        drawBtn(true);
        this.startBtn.setScale(this.startBtn.scaleX * 1.04);
      });
      this.startBtn.on("pointerout", () => {
        drawBtn(false);
        this.layout(this.scale.width, this.scale.height);
      });
      this.startBtn.on("pointerdown", () => {
        this.startShift();
      });
      this.tweens.add({
        targets: btnText,
        scaleX: 1.04,
        scaleY: 1.04,
        duration: 900,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
    }
    layout(w, h) {
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      this.vignette.setPosition(w / 2, h / 2).setSize(w, h);
      const compact = h < 480 || w < 700;
      const uiScale = compact ? Math.min(w / 820, h / 430) * 0.92 : Math.min(1, w / 920, h / 650);
      const gantryScale = Math.min(w / 1e3, h / 600) * 0.65;
      const gx = w * 0.5;
      const gy = h * 0.84;
      this.gantryPreview.setPosition(gx, gy).setScale(gantryScale).setAlpha(0.75);
      this.bladeL.setPosition(gx - 38 * gantryScale, gy + 30 * gantryScale).setScale(gantryScale * 0.48).setAlpha(0.75);
      this.bladeR.setPosition(gx + 38 * gantryScale, gy + 30 * gantryScale).setScale(gantryScale * 0.48).setAlpha(0.75);
      this.sampleLog.setPosition(w * 0.14, h * 0.72).setScale(uiScale * 0.95).setAngle(-6);
      this.samplePrime.setPosition(w * 0.86, h * 0.72).setScale(uiScale * 0.95).setAngle(6);
      this.titleGroup.setPosition(w / 2, h * (compact ? 0.42 : 0.43)).setScale(uiScale);
      this.startBtn.setPosition(w / 2, h * (compact ? 0.82 : 0.78)).setScale(Math.max(0.78, uiScale));
    }
    startShift() {
      if (this.starting) return;
      this.starting = true;
      sawmillAudio.unlockAndStart();
      sawmillAudio.playClick();
      this.scene.start("SawmillScene");
    }
    update(_time, delta) {
      const dt = delta / 1e3;
      this.bladeL.rotation += dt * 3.8;
      this.bladeR.rotation -= dt * 3.8;
      this.sampleLog.y += Math.sin(_time * 25e-4) * 0.12;
      this.samplePrime.y += Math.cos(_time * 28e-4) * 0.12;
    }
    syncHandle() {
      const save = getSaveData();
      if (window.game) {
        window.game.state.screen = "title";
        window.game.state.bestScore = save.bestScore;
        window.game.startPlay = () => this.startShift();
      }
    }
  };

  // src/scenes/SawmillScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

  // src/math/factorEngine.ts
  function isPrime(n) {
    if (n < 2) return false;
    if (n === 2 || n === 3) return true;
    if (n % 2 === 0 || n % 3 === 0) return false;
    for (let i = 5; i * i <= n; i += 6) {
      if (n % i === 0 || n % (i + 2) === 0) return false;
    }
    return true;
  }
  function primeFactorization(n) {
    const factors = [];
    let rem = n;
    let d = 2;
    while (d * d <= rem) {
      while (rem % d === 0) {
        factors.push(d);
        rem = Math.floor(rem / d);
      }
      d += d === 2 ? 1 : 2;
    }
    if (rem > 1) factors.push(rem);
    return factors;
  }
  function isKnottyNumber(n) {
    if (isPrime(n) || n < 12) return false;
    return primeFactorization(n).length >= 3;
  }
  function getValidFactorPairs(n) {
    const pairs = [];
    const limit = Math.floor(Math.sqrt(n));
    for (let a = 2; a <= limit; a++) {
      if (n % a === 0) {
        pairs.push([a, n / a]);
      }
    }
    return pairs;
  }
  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  function generateFactorOptions(n) {
    const valid = shuffle(getValidFactorPairs(n));
    const numValid = valid.length >= 2 ? 2 : 1;
    const chosenValid = valid.slice(0, numValid).map(([a, b]) => ({
      a,
      b,
      isValid: true
    }));
    const usedKeys = new Set(
      chosenValid.map((p) => `${Math.min(p.a, p.b)}x${Math.max(p.a, p.b)}`)
    );
    const candidates = [];
    const maxFactor = Math.min(Math.max(12, Math.ceil(n / 2)), 20);
    for (const [va, vb] of valid) {
      const deltas = [
        [va, vb + 1],
        [va, vb - 1],
        [va + 1, vb],
        [va - 1, vb],
        [va + 1, vb - 1],
        [va - 1, vb + 1],
        [va, vb + 2],
        [va + 2, vb - 1]
      ];
      for (const [ca, cb] of deltas) {
        if (ca >= 2 && cb >= 2 && ca * cb !== n) {
          const lo = Math.min(ca, cb);
          const hi = Math.max(ca, cb);
          candidates.push([lo, hi]);
        }
      }
    }
    for (let a = 2; a <= maxFactor; a++) {
      const approxB = Math.max(2, Math.round(n / a));
      for (let db = -2; db <= 2; db++) {
        const b = approxB + db;
        if (b >= 2 && a * b !== n && Math.abs(a * b - n) <= Math.max(6, Math.floor(n * 0.35))) {
          candidates.push([Math.min(a, b), Math.max(a, b)]);
        }
      }
    }
    const distractors = [];
    for (const [a, b] of shuffle(candidates)) {
      if (distractors.length >= 4 - chosenValid.length) break;
      const key = `${a}x${b}`;
      if (!usedKeys.has(key)) {
        usedKeys.add(key);
        distractors.push({ a, b, isValid: false });
      }
    }
    let safetyA = 2;
    let safetyB = 3;
    while (distractors.length < 4 - chosenValid.length) {
      if (safetyA * safetyB !== n) {
        const lo = Math.min(safetyA, safetyB);
        const hi = Math.max(safetyA, safetyB);
        const key = `${lo}x${hi}`;
        if (!usedKeys.has(key)) {
          usedKeys.add(key);
          distractors.push({ a: lo, b: hi, isValid: false });
        }
      }
      safetyB++;
      if (safetyB > 9) {
        safetyA++;
        safetyB = safetyA;
      }
    }
    return shuffle([...chosenValid, ...distractors]);
  }
  var SHIFTS = [
    {
      shiftNumber: 1,
      title: "Morning Cedar Run",
      logs: [12, 9, 7, 15, 16]
    },
    {
      shiftNumber: 2,
      title: "Twin-Blade Timber",
      logs: [18, 11, 20, 21, 24]
    },
    {
      shiftNumber: 3,
      title: "Knotty Redwood",
      logs: [28, 13, 30, 32, 36]
    },
    {
      shiftNumber: 4,
      title: "Ironbark Rush",
      logs: [40, 17, 42, 45, 48]
    },
    {
      shiftNumber: 5,
      title: "Old Growth Giants",
      logs: [54, 19, 56, 60, 64, 72]
    },
    {
      shiftNumber: 6,
      title: "Master Millwright",
      logs: [81, 23, 84, 90, 96, 100]
    }
  ];
  var OVERTIME_COMPOSITES = [24, 28, 30, 32, 36, 40, 42, 45, 48, 50, 54, 56, 60, 63, 64, 72, 75, 80, 81, 84, 90, 96, 98, 100];
  var OVERTIME_PRIMES = [13, 17, 19, 23, 29, 31, 37, 41, 43];
  function getShiftConfig(shiftNumber) {
    const preset = SHIFTS[shiftNumber - 1];
    if (preset) return preset;
    const logs = [];
    const compPool = shuffle(OVERTIME_COMPOSITES);
    const primePool = shuffle(OVERTIME_PRIMES);
    logs.push(compPool[0], compPool[1], primePool[0], compPool[2], compPool[3], compPool[4]);
    return {
      shiftNumber,
      title: `Overtime Shift #${shiftNumber}`,
      logs
    };
  }

  // src/scenes/SawmillScene.ts
  var SawmillScene = class extends import_phaser3.default.Scene {
    // Core state
    score = 0;
    lives = 3;
    maxLives = 3;
    combo = 0;
    multiplier = 1;
    shiftNumber = 1;
    shiftConfig = getShiftConfig(1);
    logIndex = 0;
    treesCompleted = 0;
    primesCollectedInShift = 0;
    jammed = false;
    gameOver = false;
    transitioningTree = false;
    helpOpen = false;
    conveyorSpeed = 1;
    conveyorOffset = 0;
    isCoarsePointer = false;
    // Factor tree data
    nodes = /* @__PURE__ */ new Map();
    rootNodeId = null;
    nextNodeId = 1;
    activeGantryNodeId = null;
    activeOptions = [];
    // Visuals
    L;
    bg;
    workbenchBg;
    conveyorGfx;
    nextQueueText;
    nextLogPreview;
    nextLogPreviewImg;
    nextLogPreviewTxt;
    gantryTag;
    leverTag;
    binTag;
    bladeL;
    bladeR;
    gantryImg;
    gantryDropHighlight;
    gantryLogPreview;
    gantryLogImg;
    gantryLogText;
    leverImg;
    leverPrompt;
    leverPromptBg;
    leverPromptText;
    binImg;
    binHighlight;
    binCountText;
    // Tree rendering
    branchGfx;
    nodeVisuals = /* @__PURE__ */ new Map();
    draggingNodeId = null;
    dragStartPos = { x: 0, y: 0 };
    dragMoved = false;
    // HUD
    hudBg;
    scoreText;
    comboText;
    shiftText;
    shiftBarGfx;
    lifeIcons = [];
    helpBtn;
    muteBtn;
    muteLabel;
    // Footer status
    footerBg;
    footerText;
    // Factor selector modal
    selectorContainer;
    selectorVisible = false;
    // Floating toast / celebration
    bannerContainer;
    bannerBg;
    bannerTitle;
    bannerSub;
    // Help & GameOver overlays
    helpModal;
    gameOverModal;
    // Particles
    sawdustEmitter;
    sparkEmitter;
    steamEmitter;
    jamSteamTimer = 0;
    // Gamepad edge detection
    prevPadButtons = [];
    constructor() {
      super({ key: "SawmillScene" });
    }
    init() {
      this.score = 0;
      this.lives = this.maxLives;
      this.combo = 0;
      this.multiplier = 1;
      this.shiftNumber = 1;
      this.shiftConfig = getShiftConfig(1);
      this.logIndex = 0;
      this.treesCompleted = 0;
      this.primesCollectedInShift = 0;
      this.jammed = false;
      this.gameOver = false;
      this.transitioningTree = false;
      this.helpOpen = false;
      this.conveyorSpeed = 1;
      this.conveyorOffset = 0;
      this.nodes.clear();
      this.nodeVisuals.clear();
      this.rootNodeId = null;
      this.nextNodeId = 1;
      this.activeGantryNodeId = null;
      this.activeOptions = [];
      this.draggingNodeId = null;
      this.selectorVisible = false;
      this.lifeIcons = [];
      this.prevPadButtons = [];
      this.isCoarsePointer = typeof window !== "undefined" && typeof window.matchMedia === "function" && window.matchMedia("(pointer: coarse)").matches;
    }
    create() {
      this.L = this.computeLayout(this.scale.width, this.scale.height);
      this.bg = this.add.image(0, 0, "sawmill_bg").setDepth(0);
      this.workbenchBg = this.add.graphics().setDepth(2);
      this.conveyorGfx = this.add.graphics().setDepth(3);
      this.nextQueueText = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#ffdf9e",
        stroke: "#241208",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(5);
      this.nextLogPreview = this.add.container(0, 0).setDepth(5);
      this.nextLogPreviewImg = this.add.image(0, 0, "log_composite").setScale(0.18);
      this.nextLogPreviewTxt = this.add.text(-6, 5, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#fff6df",
        stroke: "#241208",
        strokeThickness: 4,
        padding: { x: 4, y: 2 }
      }).setOrigin(0.5);
      this.nextLogPreview.add([this.nextLogPreviewImg, this.nextLogPreviewTxt]);
      const tagStyle = {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12px",
        color: "#f5dfc0",
        backgroundColor: "#241309cc",
        padding: { x: 6, y: 2 }
      };
      this.gantryTag = this.add.text(0, 0, "TWIN-BLADE SAW", tagStyle).setOrigin(0.5).setDepth(9);
      this.leverTag = this.add.text(0, 0, "STEAM LEVER", tagStyle).setOrigin(0.5).setDepth(9);
      this.binTag = this.add.text(0, 0, "PRIME BIN", tagStyle).setOrigin(0.5).setDepth(9);
      this.bladeL = this.add.image(0, 0, "sawblade").setDepth(4);
      this.bladeR = this.add.image(0, 0, "sawblade").setDepth(4);
      this.gantryImg = this.add.image(0, 0, "gantry_splitter").setDepth(6);
      this.gantryDropHighlight = this.add.graphics().setDepth(7);
      this.gantryLogPreview = this.add.container(0, 0).setDepth(8).setVisible(false);
      this.gantryLogImg = this.add.image(0, 0, "log_composite").setScale(0.24);
      this.gantryLogText = this.add.text(-10, 0, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "30px",
        color: "#fff6df",
        stroke: "#261207",
        strokeThickness: 6
      }).setOrigin(0.5);
      this.gantryLogPreview.add([this.gantryLogImg, this.gantryLogText]);
      this.leverImg = this.add.image(0, 0, "reset_lever").setDepth(6).setInteractive({ useHandCursor: true });
      this.leverImg.on("pointerdown", () => {
        sawmillAudio.unlockAndStart();
        if (this.jammed && !this.gameOver) {
          this.pullResetLever();
        } else {
          this.playSteamPuff();
        }
      });
      this.leverPrompt = this.add.container(0, 0).setDepth(16).setVisible(false);
      this.leverPromptBg = this.add.graphics();
      this.leverPromptBg.fillStyle(13183530, 0.96);
      this.leverPromptBg.fillRoundedRect(-76, -20, 152, 40, 10);
      this.leverPromptBg.lineStyle(3, 16766011, 1);
      this.leverPromptBg.strokeRoundedRect(-76, -20, 152, 40, 10);
      this.leverPromptText = this.add.text(0, 0, "PULL LEVER!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#ffffff",
        stroke: "#4a0c0c",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.leverPrompt.add([this.leverPromptBg, this.leverPromptText]);
      this.tweens.add({
        targets: this.leverPrompt,
        scaleX: 1.08,
        scaleY: 1.08,
        duration: 380,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
      this.binImg = this.add.image(0, 0, "prime_bin").setDepth(6);
      this.binHighlight = this.add.graphics().setDepth(7);
      this.binCountText = this.add.text(0, 0, "0", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "22px",
        color: "#b8ffd6",
        stroke: "#0d3620",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(8);
      this.branchGfx = this.add.graphics().setDepth(9);
      this.sawdustEmitter = this.add.particles(0, 0, "sawdust_p", {
        speed: { min: 65, max: 230 },
        angle: { min: 0, max: 360 },
        scale: { start: 1, end: 0.15 },
        alpha: { start: 0.95, end: 0 },
        gravityY: 260,
        rotate: { min: 0, max: 360 },
        lifespan: { min: 450, max: 900 },
        emitting: false
      }).setDepth(22);
      this.sparkEmitter = this.add.particles(0, 0, "spark_p", {
        speed: { min: 90, max: 280 },
        angle: { min: 0, max: 360 },
        scale: { start: 1.1, end: 0.1 },
        alpha: { start: 1, end: 0 },
        gravityY: 160,
        lifespan: { min: 350, max: 750 },
        emitting: false
      }).setDepth(23);
      this.steamEmitter = this.add.particles(0, 0, "steam_p", {
        speedX: { min: -55, max: 55 },
        speedY: { min: -160, max: -65 },
        scale: { start: 0.5, end: 1.75 },
        alpha: { start: 0.78, end: 0 },
        lifespan: { min: 550, max: 950 },
        emitting: false
      }).setDepth(24);
      this.buildHUD();
      this.buildFooter();
      this.buildBanner();
      this.buildSelectorContainer();
      this.buildHelpModal();
      this.buildGameOverModal();
      this.input.on("pointermove", this.onPointerMove, this);
      this.input.on("pointerup", this.onPointerUp, this);
      const onKeyDown = (ev) => {
        if (this.gameOver) {
          if (ev.code === "Enter" || ev.code === "Space") {
            this.scene.restart();
          }
          return;
        }
        if (ev.code === "KeyM") {
          this.handleMuteToggle();
          return;
        }
        if (ev.code === "KeyH" || ev.code === "Escape") {
          if (this.helpOpen) {
            this.toggleHelp(false);
          } else if (this.selectorVisible && ev.code === "Escape") {
            this.cancelGantrySelection();
          }
          return;
        }
        if (this.jammed && (ev.code === "Space" || ev.code === "KeyR" || ev.code === "Enter")) {
          this.pullResetLever();
          return;
        }
        if (this.selectorVisible && !this.jammed) {
          if (ev.code === "Digit1") this.chooseFactorOption(0);
          else if (ev.code === "Digit2") this.chooseFactorOption(1);
          else if (ev.code === "Digit3") this.chooseFactorOption(2);
          else if (ev.code === "Digit4") this.chooseFactorOption(3);
        }
      };
      this.input.keyboard?.on("keydown", onKeyDown);
      const onResize = (gameSize) => {
        this.L = this.computeLayout(gameSize.width, gameSize.height);
        this.applyLayout();
        this.layoutAndDrawTree();
        if (this.selectorVisible) this.rebuildFactorSelectorUI();
      };
      this.scale.on("resize", onResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        this.input.off("pointermove", this.onPointerMove, this);
        this.input.off("pointerup", this.onPointerUp, this);
        this.input.keyboard?.off("keydown", onKeyDown);
      });
      this.applyLayout();
      this.spawnCurrentLog(false);
      this.updateHUD();
      this.registerGameHandle();
    }
    computeLayout(w, h) {
      const compact = h < 480 || w < 720;
      const hudH = compact ? 44 : 56;
      const footerH = compact ? 30 : 36;
      const deckH = Math.max(96, Math.min(180, (h - hudH - footerH) * 0.31));
      const deckY = hudH + deckH * 0.54;
      const gantryScale = Math.min(deckH / 340, w / 2100) * 0.92;
      const leverScale = gantryScale * 0.72;
      const binScale = gantryScale * 0.88;
      return {
        w,
        h,
        compact,
        hudH,
        footerH,
        deckY,
        conveyorX: w * 0.14,
        conveyorW: w * 0.25,
        gantryX: w * 0.48,
        gantryY: deckY,
        gantryScale: Math.max(0.24, Math.min(0.46, gantryScale)),
        leverX: w * 0.68,
        leverY: deckY + 6,
        leverScale: Math.max(0.18, Math.min(0.36, leverScale)),
        binX: w * 0.87,
        binY: deckY + 4,
        binScale: Math.max(0.22, Math.min(0.42, binScale)),
        treeTopY: hudH + deckH + (compact ? 12 : 18),
        treeBottomY: h - footerH - (compact ? 10 : 14),
        treeLeftX: Math.max(24, w * 0.05),
        treeRightX: Math.min(w - 24, w * 0.95)
      };
    }
    buildHUD() {
      this.hudBg = this.add.graphics().setDepth(30);
      this.scoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "22px",
        color: "#ffdf9e",
        stroke: "#241208",
        strokeThickness: 5
      }).setOrigin(0, 0.5).setDepth(31);
      this.comboText = this.add.text(0, 0, "x1", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#80f5b5",
        stroke: "#0e3620",
        strokeThickness: 5
      }).setOrigin(0, 0.5).setDepth(31);
      this.shiftText = this.add.text(0, 0, "SHIFT 1 \u2022 LOG 1/5", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#f5e4ca",
        stroke: "#1e1008",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(31);
      this.shiftBarGfx = this.add.graphics().setDepth(31);
      for (let i = 0; i < this.maxLives; i++) {
        const icon = this.add.image(0, 0, "sawblade").setDepth(31);
        this.lifeIcons.push(icon);
      }
      this.helpBtn = this.createHudButton("?", () => {
        sawmillAudio.unlockAndStart();
        sawmillAudio.playClick();
        this.toggleHelp(!this.helpOpen);
      });
      this.muteBtn = this.createHudButton(sawmillAudio.isMuted() ? "OFF" : "SFX", () => {
        this.handleMuteToggle();
      });
      this.muteLabel = this.muteBtn.getAt(1);
    }
    createHudButton(label, onClick) {
      const c = this.add.container(0, 0).setDepth(32);
      const bg = this.add.graphics();
      bg.fillStyle(3875347, 0.95);
      bg.fillRoundedRect(-22, -18, 44, 36, 9);
      bg.lineStyle(2, 13076806, 1);
      bg.strokeRoundedRect(-22, -18, 44, 36, 9);
      const txt = this.add.text(0, 0, label, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: label.length > 1 ? "14px" : "20px",
        color: "#ffdf9e"
      }).setOrigin(0.5);
      c.add([bg, txt]);
      c.setSize(44, 44);
      c.setInteractive({ useHandCursor: true });
      c.on("pointerdown", onClick);
      return c;
    }
    handleMuteToggle() {
      const muted = sawmillAudio.toggleMute();
      if (!muted) sawmillAudio.playClick();
      if (this.muteLabel) {
        this.muteLabel.setText(muted ? "OFF" : "SFX");
        this.muteLabel.setColor(muted ? "#ff8f8f" : "#ffdf9e");
      }
    }
    buildFooter() {
      this.footerBg = this.add.graphics().setDepth(30);
      this.footerText = this.add.text(0, 0, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#f7e6cc",
        stroke: "#1d0f07",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(31);
    }
    buildBanner() {
      this.bannerContainer = this.add.container(0, 0).setDepth(42).setVisible(false);
      this.bannerBg = this.add.graphics();
      this.bannerTitle = this.add.text(0, -11, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "28px",
        color: "#a8ffce",
        stroke: "#0e3620",
        strokeThickness: 6
      }).setOrigin(0.5);
      this.bannerSub = this.add.text(0, 17, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "16px",
        color: "#ffefcc"
      }).setOrigin(0.5);
      this.bannerContainer.add([this.bannerBg, this.bannerTitle, this.bannerSub]);
    }
    buildSelectorContainer() {
      this.selectorContainer = this.add.container(0, 0).setDepth(38).setVisible(false);
    }
    buildHelpModal() {
      this.helpModal = this.add.container(0, 0).setDepth(50).setVisible(false);
    }
    toggleHelp(show) {
      this.helpOpen = show;
      this.helpModal.removeAll(true);
      this.helpModal.setVisible(show);
      if (!show) return;
      const { w, h, compact } = this.L;
      const dimmer = this.add.rectangle(w / 2, h / 2, w, h, 919299, 0.72).setInteractive();
      dimmer.on("pointerdown", () => this.toggleHelp(false));
      const pw = Math.min(540, w - 36);
      const ph = Math.min(310, h - 44);
      const card = this.add.graphics();
      card.fillStyle(2824204, 0.98);
      card.fillRoundedRect(w / 2 - pw / 2, h / 2 - ph / 2, pw, ph, 18);
      card.lineStyle(4, 13076806, 1);
      card.strokeRoundedRect(w / 2 - pw / 2, h / 2 - ph / 2, pw, ph, 18);
      const title = this.add.text(w / 2, h / 2 - ph / 2 + 30, "HOW TO RUN THE SAWMILL", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "22px" : "26px",
        color: "#ffdf9e",
        stroke: "#241208",
        strokeThickness: 5
      }).setOrigin(0.5);
      const body = this.add.text(
        w / 2,
        h / 2 - 4,
        [
          "1. Drag or tap any log into the Twin-Blade Saw Gantry.",
          "2. Composite logs open 4 factor pairs \u2014 pick one that",
          "    multiplies to the log number to split the factor tree!",
          "3. Prime logs cannot be split \u2014 they spark emerald on the",
          "    sawblade and lock into the Prime Collection Bin.",
          "4. Wrong factor pairs jam the saw! Pull the red Steam Lever",
          "    to clear the jam. Clean streaks build up to a 3x score!"
        ].join("\n"),
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "13px" : "15px",
          color: "#f5e4ca",
          lineSpacing: compact ? 3 : 6,
          align: "left"
        }
      ).setOrigin(0.5);
      const closeBtn = this.add.container(w / 2, h / 2 + ph / 2 - 34);
      const cBg = this.add.graphics();
      cBg.fillStyle(1873496, 1);
      cBg.fillRoundedRect(-72, -20, 144, 40, 10);
      cBg.lineStyle(2, 7077811, 1);
      cBg.strokeRoundedRect(-72, -20, 144, 40, 10);
      const cTxt = this.add.text(0, 0, "GOT IT!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#ffffff"
      }).setOrigin(0.5);
      closeBtn.add([cBg, cTxt]);
      closeBtn.setSize(144, 44);
      closeBtn.setInteractive({ useHandCursor: true });
      closeBtn.on("pointerdown", () => {
        sawmillAudio.playClick();
        this.toggleHelp(false);
      });
      this.helpModal.add([dimmer, card, title, body, closeBtn]);
    }
    buildGameOverModal() {
      this.gameOverModal = this.add.container(0, 0).setDepth(55).setVisible(false);
    }
    showGameOverModal() {
      this.gameOver = true;
      this.selectorContainer.setVisible(false);
      this.selectorVisible = false;
      recordProgress(this.score, this.shiftNumber, 0);
      const save = getSaveData();
      this.gameOverModal.removeAll(true);
      this.gameOverModal.setVisible(true);
      const { w, h, compact } = this.L;
      const dimmer = this.add.rectangle(w / 2, h / 2, w, h, 1050628, 0.78).setInteractive();
      const pw = Math.min(460, w - 36);
      const ph = Math.min(300, h - 40);
      const card = this.add.graphics();
      card.fillStyle(2758412, 0.98);
      card.fillRoundedRect(w / 2 - pw / 2, h / 2 - ph / 2, pw, ph, 18);
      card.lineStyle(4, 14239816, 1);
      card.strokeRoundedRect(w / 2 - pw / 2, h / 2 - ph / 2, pw, ph, 18);
      const title = this.add.text(w / 2, h / 2 - ph / 2 + 38, "SAWS WORN OUT!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "30px" : "38px",
        color: "#ff9494",
        stroke: "#2c0b0b",
        strokeThickness: 7
      }).setOrigin(0.5);
      const stats = this.add.text(
        w / 2,
        h / 2 - 4,
        [
          `Final Score: ${this.score}   (Best: ${save.bestScore})`,
          `Shift Reached: ${this.shiftNumber}  \u2022  Trees Cleared: ${this.treesCompleted}`,
          `Primes Stamped: ${this.primesCollectedInShift}`
        ].join("\n"),
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "15px" : "17px",
          color: "#f5e4ca",
          align: "center",
          lineSpacing: 8
        }
      ).setOrigin(0.5);
      const retryBtn = this.add.container(w / 2, h / 2 + ph / 2 - 42);
      const rBg = this.add.graphics();
      rBg.fillStyle(1873496, 1);
      rBg.fillRoundedRect(-105, -24, 210, 48, 12);
      rBg.lineStyle(3, 7077811, 1);
      rBg.strokeRoundedRect(-105, -24, 210, 48, 12);
      const rTxt = this.add.text(0, 0, "PLAY AGAIN", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "24px",
        color: "#ffffff",
        stroke: "#0e3620",
        strokeThickness: 5
      }).setOrigin(0.5);
      retryBtn.add([rBg, rTxt]);
      retryBtn.setSize(210, 48);
      retryBtn.setInteractive({ useHandCursor: true });
      retryBtn.on("pointerdown", () => {
        sawmillAudio.playClick();
        this.scene.restart();
      });
      this.gameOverModal.add([dimmer, card, title, stats, retryBtn]);
      this.syncHandleState();
    }
    applyLayout() {
      const { w, h, compact, hudH, footerH, gantryX, gantryY, gantryScale, leverX, leverY, leverScale, binX, binY, binScale } = this.L;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      this.workbenchBg.clear();
      const padX = Math.max(14, w * 0.025);
      const matX = padX;
      const matY = this.L.treeTopY - 8;
      const matW = w - padX * 2;
      const matH = this.L.treeBottomY - matY + 8;
      this.workbenchBg.fillStyle(1970440, 0.72);
      this.workbenchBg.fillRoundedRect(matX, matY, matW, matH, 16);
      this.workbenchBg.lineStyle(3, 10249781, 0.85);
      this.workbenchBg.strokeRoundedRect(matX, matY, matW, matH, 16);
      this.gantryImg.setPosition(gantryX, gantryY).setScale(gantryScale);
      this.bladeL.setPosition(gantryX - 42 * gantryScale, gantryY + 34 * gantryScale).setScale(gantryScale * 0.56);
      this.bladeR.setPosition(gantryX + 42 * gantryScale, gantryY + 34 * gantryScale).setScale(gantryScale * 0.56);
      this.gantryLogPreview.setPosition(gantryX, gantryY + 34 * gantryScale).setScale(Math.max(0.7, gantryScale * 2.2));
      this.leverImg.setPosition(leverX, leverY).setScale(leverScale);
      this.leverPrompt.setPosition(leverX, leverY - 190 * leverScale - 16);
      this.binImg.setPosition(binX, binY).setScale(binScale);
      this.binCountText.setPosition(binX, binY + 132 * binScale);
      const tagY = this.L.treeTopY - 8;
      this.gantryTag.setPosition(gantryX, tagY).setFontSize(compact ? "10px" : "12px");
      this.leverTag.setPosition(leverX, tagY).setFontSize(compact ? "10px" : "12px");
      this.binTag.setPosition(binX, tagY).setFontSize(compact ? "10px" : "12px");
      const beltY = this.L.deckY + (compact ? 10 : 18);
      this.nextLogPreview.setPosition(this.L.conveyorX, beltY - (compact ? 18 : 24)).setScale(compact ? 0.78 : 1);
      this.nextQueueText.setPosition(this.L.conveyorX, beltY - (compact ? 42 : 54));
      this.hudBg.clear();
      this.hudBg.fillStyle(2167305, 0.92);
      this.hudBg.fillRect(0, 0, w, hudH);
      this.hudBg.lineStyle(2, 12090173, 0.95);
      this.hudBg.lineBetween(0, hudH, w, hudH);
      const hudMidY = hudH / 2;
      this.scoreText.setPosition(16, hudMidY).setFontSize(compact ? "18px" : "23px");
      this.comboText.setPosition(compact ? 142 : 185, hudMidY).setFontSize(compact ? "17px" : "21px");
      this.shiftText.setPosition(w * 0.5, hudMidY - (compact ? 6 : 8)).setFontSize(compact ? "13px" : "15px");
      this.muteBtn.setPosition(w - 30, hudMidY);
      this.helpBtn.setPosition(w - 82, hudMidY);
      const iconScale = compact ? 0.1 : 0.13;
      const iconGap = compact ? 26 : 34;
      const rightMostLifeX = w - 126;
      for (let i = 0; i < this.lifeIcons.length; i++) {
        this.lifeIcons[i].setPosition(rightMostLifeX - (this.maxLives - 1 - i) * iconGap, hudMidY).setScale(iconScale);
      }
      this.footerBg.clear();
      this.footerBg.fillStyle(1773319, 0.9);
      this.footerBg.fillRect(0, h - footerH, w, footerH);
      this.footerBg.lineStyle(2, 9067051, 0.85);
      this.footerBg.lineBetween(0, h - footerH, w, h - footerH);
      this.footerText.setPosition(w / 2, h - footerH / 2).setFontSize(compact ? "13px" : "15px");
      this.bannerContainer.setPosition(w / 2, this.L.treeTopY + 34);
      this.drawConveyor();
      this.updateHUD();
    }
    drawConveyor() {
      const g = this.conveyorGfx;
      g.clear();
      const { conveyorW, deckY, compact } = this.L;
      const beltY = deckY + (compact ? 10 : 18);
      const beltH = compact ? 24 : 32;
      const beltW = Math.max(120, conveyorW + 40);
      g.fillStyle(3091241, 0.96);
      g.fillRoundedRect(-8, beltY - beltH / 2, beltW, beltH, 8);
      g.lineStyle(3, 7366754, 1);
      g.strokeRoundedRect(-8, beltY - beltH / 2, beltW, beltH, 8);
      const spacing = compact ? 24 : 30;
      const offset = this.conveyorOffset % spacing;
      for (let rx = offset; rx < beltW - 14; rx += spacing) {
        g.fillStyle(this.multiplier >= 3 ? 5431446 : 11896396, 0.95);
        g.fillCircle(rx, beltY, compact ? 6 : 8);
        g.fillStyle(3811870, 1);
        g.fillCircle(rx, beltY, compact ? 2.5 : 3.5);
      }
    }
    spawnCurrentLog(animateFromConveyor = true) {
      this.clearTreeVisuals();
      this.nodes.clear();
      this.activeGantryNodeId = null;
      this.activeOptions = [];
      this.selectorVisible = false;
      this.selectorContainer.setVisible(false);
      this.gantryLogPreview.setVisible(false);
      const val = this.shiftConfig.logs[this.logIndex];
      const root = {
        id: this.nextNodeId++,
        value: val,
        isPrime: isPrime(val),
        isKnotty: isKnottyNumber(val),
        depth: 0,
        parentId: null,
        childrenIds: null,
        status: "ready",
        x: this.L.w / 2,
        y: this.L.treeTopY + 46
      };
      this.nodes.set(root.id, root);
      this.rootNodeId = root.id;
      this.createNodeVisual(root);
      this.layoutAndDrawTree();
      if (animateFromConveyor) {
        const vis = this.nodeVisuals.get(root.id);
        if (vis) {
          const targetX = root.x;
          const targetY = root.y;
          vis.container.setPosition(this.L.conveyorX - 40, this.L.deckY + 10);
          vis.container.setScale(0.75);
          const dur = Math.max(220, 480 / this.conveyorSpeed);
          this.tweens.add({
            targets: vis.container,
            x: targetX,
            y: targetY,
            scaleX: 1,
            scaleY: 1,
            duration: dur,
            ease: "Back.easeOut"
          });
          sawmillAudio.playDrop();
        }
      }
      this.updateNextQueueLabel();
      this.updateGuidanceText();
      this.updateHUD();
      this.syncHandleState();
    }
    clearTreeVisuals() {
      for (const vis of this.nodeVisuals.values()) {
        vis.container.destroy();
      }
      this.nodeVisuals.clear();
      this.branchGfx.clear();
    }
    createNodeVisual(node) {
      const container = this.add.container(node.x, node.y).setDepth(12);
      const glowRing = this.add.graphics();
      const texKey = node.status === "stamped_prime" ? "log_prime" : node.isKnotty ? "log_knotty" : "log_composite";
      const sprite = this.add.image(0, 0, texKey);
      const labelOffsetX = texKey === "log_composite" ? -10 : 0;
      const label = this.add.text(labelOffsetX, 0, String(node.value), {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "30px",
        color: node.status === "stamped_prime" ? "#b8ffd6" : "#fff7e4",
        stroke: "#241208",
        strokeThickness: 6
      }).setOrigin(0.5);
      const subBadge = this.add.text(0, 28, node.isKnotty ? "KNOTTY" : "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "11px",
        color: "#ffd68a",
        stroke: "#241208",
        strokeThickness: 3
      }).setOrigin(0.5);
      container.add([glowRing, sprite, label, subBadge]);
      container.setSize(120, 62);
      container.setInteractive({ useHandCursor: true });
      container.on("pointerdown", (pointer) => {
        sawmillAudio.unlockAndStart();
        if (this.gameOver || this.helpOpen || this.transitioningTree) return;
        if (this.jammed) {
          this.nudgeLeverPrompt();
          return;
        }
        if (node.status !== "ready") return;
        if (this.selectorVisible) return;
        this.draggingNodeId = node.id;
        this.dragStartPos = { x: pointer.x, y: pointer.y };
        this.dragMoved = false;
        container.setDepth(28);
        sawmillAudio.playPickup();
        this.tweens.add({
          targets: container,
          scaleX: 1.12,
          scaleY: 1.12,
          duration: 100
        });
        this.drawDropHighlights(true, node.isPrime);
      });
      const vis = { container, sprite, label, subBadge, glowRing };
      this.nodeVisuals.set(node.id, vis);
      return vis;
    }
    onPointerMove(pointer) {
      if (this.draggingNodeId === null) return;
      const vis = this.nodeVisuals.get(this.draggingNodeId);
      if (!vis) return;
      const dx = pointer.x - this.dragStartPos.x;
      const dy = pointer.y - this.dragStartPos.y;
      if (Math.hypot(dx, dy) > 10) {
        this.dragMoved = true;
      }
      vis.container.setPosition(pointer.x, pointer.y);
    }
    onPointerUp(pointer) {
      if (this.draggingNodeId === null) return;
      const nodeId = this.draggingNodeId;
      this.draggingNodeId = null;
      this.drawDropHighlights(false, false);
      const node = this.nodes.get(nodeId);
      const vis = this.nodeVisuals.get(nodeId);
      if (!node || !vis) return;
      vis.container.setDepth(12);
      vis.container.setScale(1);
      if (!this.dragMoved) {
        this.loadLogIntoGantry(nodeId);
        return;
      }
      const distGantry = import_phaser3.default.Math.Distance.Between(pointer.x, pointer.y, this.L.gantryX, this.L.gantryY + 12);
      if (distGantry < Math.max(90, 260 * this.L.gantryScale)) {
        this.loadLogIntoGantry(nodeId);
        return;
      }
      const distBin = import_phaser3.default.Math.Distance.Between(pointer.x, pointer.y, this.L.binX, this.L.binY);
      if (distBin < Math.max(80, 240 * this.L.binScale)) {
        if (node.isPrime) {
          this.stampPrimeNode(node, true);
        } else {
          sawmillAudio.playDrop();
          this.showQuickToast(
            `${node.value} is Composite!`,
            "Split it in the Twin-Blade Saw first.",
            13073704
          );
          this.snapNodeBack(node, vis);
        }
        return;
      }
      sawmillAudio.playDrop();
      this.snapNodeBack(node, vis);
    }
    snapNodeBack(node, vis) {
      this.tweens.add({
        targets: vis.container,
        x: node.x,
        y: node.y,
        duration: 180,
        ease: "Cubic.easeOut"
      });
    }
    drawDropHighlights(active, isPrimeDrag) {
      this.gantryDropHighlight.clear();
      this.binHighlight.clear();
      if (!active) return;
      const rG = Math.max(54, 155 * this.L.gantryScale);
      this.gantryDropHighlight.lineStyle(4, 16768875, 0.95);
      this.gantryDropHighlight.strokeCircle(this.L.gantryX, this.L.gantryY + 24 * this.L.gantryScale, rG);
      const rB = Math.max(48, 140 * this.L.binScale);
      this.binHighlight.lineStyle(4, isPrimeDrag ? 6225832 : 13076806, 0.85);
      this.binHighlight.strokeCircle(this.L.binX, this.L.binY, rB);
    }
    loadLogIntoGantry(nodeId) {
      if (this.gameOver || this.jammed || this.transitioningTree) return false;
      const node = this.nodes.get(nodeId);
      if (!node || node.status !== "ready") return false;
      sawmillAudio.playSawWhir();
      if (node.isPrime) {
        this.stampPrimeNode(node, false);
        return true;
      }
      node.status = "in_gantry";
      this.activeGantryNodeId = node.id;
      this.activeOptions = generateFactorOptions(node.value);
      const vis = this.nodeVisuals.get(node.id);
      if (vis) {
        vis.container.setAlpha(0.35);
        vis.container.setPosition(node.x, node.y);
      }
      this.gantryLogImg.setTexture(node.isKnotty ? "log_knotty" : "log_composite");
      this.gantryLogText.setText(String(node.value));
      this.gantryLogText.setX(node.isKnotty ? 0 : -10);
      this.gantryLogPreview.setVisible(true);
      this.selectorVisible = true;
      this.rebuildFactorSelectorUI();
      this.updateGuidanceText();
      this.syncHandleState();
      return true;
    }
    cancelGantrySelection() {
      if (this.activeGantryNodeId === null) return;
      const node = this.nodes.get(this.activeGantryNodeId);
      if (node && node.status === "in_gantry") {
        node.status = "ready";
        const vis = this.nodeVisuals.get(node.id);
        if (vis) vis.container.setAlpha(1);
      }
      this.activeGantryNodeId = null;
      this.activeOptions = [];
      this.selectorVisible = false;
      this.selectorContainer.setVisible(false);
      this.gantryLogPreview.setVisible(false);
      this.updateGuidanceText();
      this.syncHandleState();
    }
    rebuildFactorSelectorUI() {
      this.selectorContainer.removeAll(true);
      if (!this.selectorVisible || this.activeGantryNodeId === null) {
        this.selectorContainer.setVisible(false);
        return;
      }
      const node = this.nodes.get(this.activeGantryNodeId);
      if (!node) return;
      this.selectorContainer.setVisible(true);
      const { w, h, compact } = this.L;
      const panelW = Math.min(480, w - 32);
      const panelH = compact ? 168 : 210;
      const cx = w * 0.5;
      const cy = Math.min(h - this.L.footerH - panelH / 2 - 10, this.L.treeTopY + panelH / 2 + 12);
      const bg = this.add.graphics();
      bg.fillStyle(2627083, 0.96);
      bg.fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 16);
      bg.lineStyle(4, 13932110, 1);
      bg.strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 16);
      const headerLabel = node.isKnotty ? `KNOTTY LOG ${node.value} \u2014 PICK A FACTOR PAIR` : `SPLIT ${node.value} \u2014 PICK A FACTOR PAIR`;
      const header = this.add.text(cx, cy - panelH / 2 + (compact ? 22 : 28), headerLabel, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "17px" : "22px",
        color: "#ffdf9e",
        stroke: "#241208",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.selectorContainer.add([bg, header]);
      const gapX = compact ? 12 : 16;
      const gapY = compact ? 10 : 14;
      const btnW = (panelW - 36 - gapX) / 2;
      const btnH = compact ? 44 : 54;
      const startX = cx - btnW / 2 - gapX / 2;
      const startY = cy - (compact ? 10 : 8);
      this.activeOptions.forEach((opt, idx) => {
        const col = idx % 2;
        const row = Math.floor(idx / 2);
        const bx = startX + col * (btnW + gapX);
        const by = startY + row * (btnH + gapY);
        const btn = this.add.container(bx, by);
        const bGfx = this.add.graphics();
        const drawBtn = (hover) => {
          bGfx.clear();
          bGfx.fillStyle(hover ? 7226145 : 5189142, 1);
          bGfx.fillRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 11);
          bGfx.lineStyle(3, hover ? 16769154 : 13076806, 1);
          bGfx.strokeRoundedRect(-btnW / 2, -btnH / 2, btnW, btnH, 11);
        };
        drawBtn(false);
        const txt = this.add.text(0, 0, `${opt.a} \xD7 ${opt.b}`, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: compact ? "23px" : "28px",
          color: "#fff6e0",
          stroke: "#241208",
          strokeThickness: 5
        }).setOrigin(0.5);
        const parts = [bGfx, txt];
        if (!this.isCoarsePointer) {
          const keyHint = this.add.text(-btnW / 2 + 14, 0, `${idx + 1}`, {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: "12px",
            color: "#c7a47c"
          }).setOrigin(0.5);
          parts.push(keyHint);
        }
        btn.add(parts);
        btn.setSize(btnW, Math.max(44, btnH));
        btn.setInteractive({ useHandCursor: true });
        btn.on("pointerover", () => drawBtn(true));
        btn.on("pointerout", () => drawBtn(false));
        btn.on("pointerdown", () => {
          sawmillAudio.unlockAndStart();
          this.chooseFactorOption(idx);
        });
        this.selectorContainer.add(btn);
      });
      const cancelBtn = this.add.container(cx + panelW / 2 - 24, cy - panelH / 2 + 22);
      const cBg = this.add.graphics();
      cBg.fillStyle(4858901, 1);
      cBg.fillCircle(0, 0, 14);
      cBg.lineStyle(2, 13076806, 1);
      cBg.strokeCircle(0, 0, 14);
      const cTxt = this.add.text(0, -1, "\xD7", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#ffdf9e"
      }).setOrigin(0.5);
      cancelBtn.add([cBg, cTxt]);
      cancelBtn.setSize(36, 36);
      cancelBtn.setInteractive({ useHandCursor: true });
      cancelBtn.on("pointerdown", () => {
        sawmillAudio.playClick();
        this.cancelGantrySelection();
      });
      this.selectorContainer.add(cancelBtn);
    }
    chooseFactorOption(index) {
      if (!this.selectorVisible || this.jammed || this.gameOver) return false;
      const opt = this.activeOptions[index];
      if (!opt || this.activeGantryNodeId === null) return false;
      const parent = this.nodes.get(this.activeGantryNodeId);
      if (!parent) return false;
      if (opt.isValid) {
        sawmillAudio.playWoodSplit();
        this.selectorVisible = false;
        this.selectorContainer.setVisible(false);
        this.gantryLogPreview.setVisible(false);
        this.activeGantryNodeId = null;
        this.activeOptions = [];
        const dustCount = parent.isKnotty ? 34 : 22;
        this.sawdustEmitter.explode(dustCount, this.L.gantryX, this.L.gantryY + 26 * this.L.gantryScale);
        this.cameras.main.shake(110, parent.isKnotty ? 5e-3 : 3e-3);
        const splitPts = (parent.isKnotty ? 40 : 25) * this.multiplier;
        this.score += splitPts;
        this.spawnFloatingScore(this.L.gantryX, this.L.gantryY - 12, `+${splitPts}`, "#ffdf9e");
        const leftChild = {
          id: this.nextNodeId++,
          value: opt.a,
          isPrime: isPrime(opt.a),
          isKnotty: isKnottyNumber(opt.a),
          depth: parent.depth + 1,
          parentId: parent.id,
          childrenIds: null,
          status: "ready",
          x: parent.x - 60,
          y: parent.y + 70
        };
        const rightChild = {
          id: this.nextNodeId++,
          value: opt.b,
          isPrime: isPrime(opt.b),
          isKnotty: isKnottyNumber(opt.b),
          depth: parent.depth + 1,
          parentId: parent.id,
          childrenIds: null,
          status: "ready",
          x: parent.x + 60,
          y: parent.y + 70
        };
        parent.status = "split";
        parent.childrenIds = [leftChild.id, rightChild.id];
        this.nodes.set(leftChild.id, leftChild);
        this.nodes.set(rightChild.id, rightChild);
        const pVis = this.nodeVisuals.get(parent.id);
        if (pVis) {
          pVis.container.setAlpha(0.75);
          pVis.subBadge.setText(`${opt.a} \xD7 ${opt.b}`);
          pVis.subBadge.setColor("#c9f2d8");
        }
        const lVis = this.createNodeVisual(leftChild);
        const rVis = this.createNodeVisual(rightChild);
        this.layoutAndDrawTree();
        [
          { node: leftChild, vis: lVis },
          { node: rightChild, vis: rVis }
        ].forEach(({ node, vis }) => {
          const tx = node.x;
          const ty = node.y;
          vis.container.setPosition(parent.x, parent.y);
          vis.container.setScale(0.4);
          this.tweens.add({
            targets: vis.container,
            x: tx,
            y: ty,
            scaleX: 1,
            scaleY: 1,
            duration: 280,
            ease: "Back.easeOut"
          });
        });
        this.updateHUD();
        this.updateGuidanceText();
        this.syncHandleState();
        return true;
      } else {
        this.triggerSawJam(opt.a, opt.b, parent.value);
        return true;
      }
    }
    triggerSawJam(a, b, target) {
      sawmillAudio.playJamClank();
      this.jammed = true;
      this.combo = 0;
      this.multiplier = 1;
      this.conveyorSpeed = 1;
      this.lives = Math.max(0, this.lives - 1);
      this.selectorVisible = false;
      this.selectorContainer.setVisible(false);
      if (this.activeGantryNodeId !== null) {
        const node = this.nodes.get(this.activeGantryNodeId);
        if (node) {
          node.status = "ready";
          const vis = this.nodeVisuals.get(node.id);
          if (vis) vis.container.setAlpha(1);
        }
        this.activeGantryNodeId = null;
        this.activeOptions = [];
      }
      this.gantryLogPreview.setVisible(false);
      this.cameras.main.shake(220, 9e-3);
      this.gantryImg.setTint(16739179);
      this.leverPrompt.setVisible(true);
      this.steamEmitter.explode(14, this.L.gantryX, this.L.gantryY - 12);
      this.showQuickToast(
        `SAW JAMMED! ${a} \xD7 ${b} = ${a * b} (not ${target})`,
        "Pull the red Steam Lever to reset the blades!",
        12069161
      );
      this.updateHUD();
      this.updateGuidanceText();
      this.syncHandleState();
      if (this.lives <= 0) {
        this.time.delayedCall(650, () => {
          this.showGameOverModal();
        });
      }
    }
    pullResetLever() {
      if (!this.jammed || this.gameOver) return false;
      sawmillAudio.playSteamHiss();
      this.jammed = false;
      this.gantryImg.clearTint();
      this.leverPrompt.setVisible(false);
      this.leverImg.setTexture("reset_lever_pulled");
      this.playSteamPuff();
      this.time.delayedCall(380, () => {
        if (this.leverImg && this.leverImg.active) {
          this.leverImg.setTexture("reset_lever");
        }
      });
      this.showQuickToast("STEAM VENTED!", "Blades clear \u2014 back to splitting!", 1931850);
      this.updateGuidanceText();
      this.syncHandleState();
      return true;
    }
    playSteamPuff() {
      sawmillAudio.playSteamHiss();
      this.steamEmitter.explode(18, this.L.leverX - 18, this.L.leverY - 40 * this.L.leverScale);
      this.steamEmitter.explode(12, this.L.gantryX, this.L.gantryY - 30 * this.L.gantryScale);
    }
    nudgeLeverPrompt() {
      sawmillAudio.playJamClank();
      this.cameras.main.shake(100, 4e-3);
      this.showQuickToast("SAW IS JAMMED!", "Tap or click the red Steam Lever first!", 12069161);
    }
    stampPrimeNode(node, directToBin) {
      node.status = "stamped_prime";
      this.primesCollectedInShift++;
      sawmillAudio.playPrimeChime(this.combo);
      const vis = this.nodeVisuals.get(node.id);
      if (vis) {
        vis.sprite.setTexture("log_prime");
        vis.label.setX(0);
        vis.label.setColor("#b8ffd6");
        vis.subBadge.setText("PRIME \u2713");
        vis.subBadge.setColor("#6bffb3");
        vis.container.setPosition(node.x, node.y);
        vis.container.setScale(1);
      }
      const sparkX = directToBin ? this.L.binX : this.L.gantryX;
      const sparkY = directToBin ? this.L.binY - 12 : this.L.gantryY + 24 * this.L.gantryScale;
      this.sparkEmitter.explode(26, sparkX, sparkY);
      this.cameras.main.shake(90, 3e-3);
      const flyer = this.add.container(sparkX, sparkY).setDepth(26);
      const fImg = this.add.image(0, 0, "log_prime").setScale(0.22);
      const fTxt = this.add.text(0, 0, String(node.value), {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "26px",
        color: "#b8ffd6",
        stroke: "#0d3620",
        strokeThickness: 5
      }).setOrigin(0.5);
      flyer.add([fImg, fTxt]);
      this.tweens.add({
        targets: flyer,
        x: this.L.binX,
        y: this.L.binY - 20 * this.L.binScale,
        scaleX: 0.45,
        scaleY: 0.45,
        angle: 18,
        duration: 420,
        ease: "Cubic.easeIn",
        onComplete: () => {
          flyer.destroy();
          this.sparkEmitter.explode(14, this.L.binX, this.L.binY - 16 * this.L.binScale);
          this.tweens.add({
            targets: this.binImg,
            scaleX: this.L.binScale * 1.1,
            scaleY: this.L.binScale * 0.92,
            duration: 110,
            yoyo: true
          });
        }
      });
      const basePts = directToBin ? 60 : 45;
      const pts = basePts * this.multiplier;
      this.score += pts;
      this.spawnFloatingScore(
        sparkX,
        sparkY - 22,
        directToBin ? `QUICK PRIME! +${pts}` : `PRIME! +${pts}`,
        "#6bffb3"
      );
      recordProgress(this.score, this.shiftNumber, 1);
      this.layoutAndDrawTree();
      this.updateHUD();
      this.updateGuidanceText();
      this.checkTreeCompletion();
      this.syncHandleState();
    }
    checkTreeCompletion() {
      let allLeavesPrime = true;
      for (const node of this.nodes.values()) {
        if (!node.childrenIds && node.status !== "stamped_prime") {
          allLeavesPrime = false;
          break;
        }
      }
      if (!allLeavesPrime || this.transitioningTree) return;
      this.transitioningTree = true;
      this.treesCompleted++;
      this.combo++;
      this.multiplier = this.combo >= 5 ? 3 : this.combo >= 3 ? 2 : 1;
      this.conveyorSpeed = 1 + (this.multiplier - 1) * 0.45;
      const root = this.rootNodeId !== null ? this.nodes.get(this.rootNodeId) : null;
      const rootVal = root ? root.value : 0;
      const factors = primeFactorization(rootVal);
      const equation = factors.length > 1 ? `${rootVal} = ${factors.join(" \xD7 ")}` : `${rootVal} is PRIME!`;
      const treeBonus = (100 + factors.length * 25) * this.multiplier;
      this.score += treeBonus;
      recordProgress(this.score, this.shiftNumber, 0);
      sawmillAudio.playTreeComplete();
      this.sparkEmitter.explode(36, this.L.w / 2, this.L.treeTopY + 60);
      const multNote = this.multiplier > 1 ? ` \u2022 ${this.multiplier}x STREAK!` : "";
      this.showQuickToast(
        `TREE COMPLETE! ${equation}`,
        `+${treeBonus} PTS${multNote}`,
        1604939,
        1500
      );
      this.updateHUD();
      this.syncHandleState();
      this.time.delayedCall(1450, () => {
        if (this.gameOver) return;
        this.transitioningTree = false;
        this.logIndex++;
        if (this.logIndex >= this.shiftConfig.logs.length) {
          this.shiftNumber++;
          this.shiftConfig = getShiftConfig(this.shiftNumber);
          this.logIndex = 0;
          if (this.lives < this.maxLives) {
            this.lives++;
          }
          recordProgress(this.score, this.shiftNumber, 0);
          this.showQuickToast(
            `SHIFT ${this.shiftNumber}: ${this.shiftConfig.title.toUpperCase()}`,
            "Conveyor rolling \u2014 fresh timber incoming!",
            2321305,
            1500
          );
        }
        this.spawnCurrentLog(true);
      });
    }
    layoutAndDrawTree() {
      if (this.rootNodeId === null) return;
      const root = this.nodes.get(this.rootNodeId);
      if (!root) return;
      const leafWeight = (id) => {
        const n = this.nodes.get(id);
        if (!n || !n.childrenIds) return 1;
        return leafWeight(n.childrenIds[0]) + leafWeight(n.childrenIds[1]);
      };
      let maxDepth = 0;
      for (const n of this.nodes.values()) {
        if (n.depth > maxDepth) maxDepth = n.depth;
      }
      const usableW = this.L.treeRightX - this.L.treeLeftX;
      const usableH = Math.max(120, this.L.treeBottomY - this.L.treeTopY);
      const levels = Math.max(1, maxDepth + 1);
      const rowH = Math.min(this.L.compact ? 74 : 96, usableH / Math.max(levels, 2));
      const topOffset = this.L.treeTopY + Math.max(40, (usableH - (levels - 1) * rowH) * 0.24);
      const totalLeaves = leafWeight(root.id);
      const baseNodeScale = this.L.compact ? 0.2 : 0.27;
      const depthScale = Math.min(1, 3.3 / Math.max(3.3, levels));
      const widthScale = Math.min(1, usableW / Math.max(usableW, totalLeaves * 112));
      const spriteScale = Math.max(0.14, baseNodeScale * Math.min(depthScale, widthScale));
      const placeSubtree = (id, minX, maxX) => {
        const n = this.nodes.get(id);
        if (!n) return;
        n.x = (minX + maxX) / 2;
        n.y = topOffset + n.depth * rowH;
        const vis = this.nodeVisuals.get(id);
        if (vis) {
          if (this.draggingNodeId !== id) {
            vis.container.setPosition(n.x, n.y);
          }
          vis.sprite.setScale(spriteScale);
          const fontSize = Math.max(18, Math.round(108 * spriteScale));
          vis.label.setFontSize(`${fontSize}px`);
          const isRegularComposite = n.status !== "stamped_prime" && !n.isKnotty;
          vis.label.setX(isRegularComposite ? -30 * spriteScale : 0);
          vis.label.setY(isRegularComposite ? 26 * spriteScale : 0);
          const bodyOffsetY = isRegularComposite ? 30 * spriteScale : 0;
          const bodyW = Math.max(66, (n.status === "stamped_prime" ? 320 : 395) * spriteScale);
          const bodyH = Math.max(44, (isRegularComposite ? 186 : 244) * spriteScale);
          vis.subBadge.setY(bodyOffsetY + bodyH / 2 + 11);
          vis.subBadge.setFontSize(`${Math.max(10, Math.round(44 * spriteScale))}px`);
          vis.container.setSize(bodyW + 10, bodyH + 10);
          vis.glowRing.clear();
          if (n.status === "ready") {
            vis.glowRing.lineStyle(3, n.isKnotty ? 16758861 : 16770206, 0.8);
            vis.glowRing.strokeRoundedRect(-bodyW / 2 - 4, bodyOffsetY - bodyH / 2 - 4, bodyW + 8, bodyH + 8, 12);
          } else if (n.status === "stamped_prime") {
            vis.glowRing.lineStyle(3, 5177246, 0.88);
            vis.glowRing.strokeRoundedRect(-bodyW / 2 - 4, bodyOffsetY - bodyH / 2 - 4, bodyW + 8, bodyH + 8, 12);
          }
        }
        if (n.childrenIds) {
          const [lId, rId] = n.childrenIds;
          const lw = leafWeight(lId);
          const rw = leafWeight(rId);
          const splitX = minX + (maxX - minX) * lw / (lw + rw);
          placeSubtree(lId, minX, splitX);
          placeSubtree(rId, splitX, maxX);
        }
      };
      placeSubtree(root.id, this.L.treeLeftX, this.L.treeRightX);
      this.branchGfx.clear();
      for (const n of this.nodes.values()) {
        if (!n.childrenIds) continue;
        for (const cid of n.childrenIds) {
          const child = this.nodes.get(cid);
          if (!child) continue;
          this.branchGfx.lineStyle(7, 1707269, 0.92);
          this.branchGfx.lineBetween(n.x, n.y + 10, child.x, child.y - 10);
          const strokeColor = child.status === "stamped_prime" ? 5170839 : 13932110;
          this.branchGfx.lineStyle(3.5, strokeColor, 0.95);
          this.branchGfx.lineBetween(n.x, n.y + 10, child.x, child.y - 10);
        }
      }
    }
    updateHUD() {
      this.scoreText.setText(`SCORE ${this.score}`);
      this.comboText.setText(
        this.multiplier > 1 ? `${this.multiplier}x STREAK` : `x1`
      );
      this.comboText.setColor(
        this.multiplier >= 3 ? "#5effa8" : this.multiplier === 2 ? "#ffe066" : "#d6c3a5"
      );
      const total = this.shiftConfig.logs.length;
      const shownIdx = Math.min(this.logIndex + 1, total);
      this.shiftText.setText(
        this.L.compact ? `SHIFT ${this.shiftNumber} \u2022 LOG ${shownIdx}/${total}` : `SHIFT ${this.shiftNumber}: ${this.shiftConfig.title.toUpperCase()} \u2022 LOG ${shownIdx}/${total}`
      );
      this.shiftBarGfx.clear();
      const barW = Math.min(200, this.L.w * 0.24);
      const barH = 6;
      const bx = this.L.w * 0.5 - barW / 2;
      const by = this.L.hudH - (this.L.compact ? 11 : 13);
      this.shiftBarGfx.fillStyle(3875347, 1);
      this.shiftBarGfx.fillRoundedRect(bx, by, barW, barH, 3);
      const pct = Math.min(1, this.logIndex / Math.max(1, total));
      if (pct > 0) {
        this.shiftBarGfx.fillStyle(5177246, 1);
        this.shiftBarGfx.fillRoundedRect(bx, by, Math.max(8, barW * pct), barH, 3);
      }
      for (let i = 0; i < this.lifeIcons.length; i++) {
        const alive = i < this.lives;
        this.lifeIcons[i].setAlpha(alive ? 1 : 0.22);
        if (alive) {
          this.lifeIcons[i].clearTint();
        } else {
          this.lifeIcons[i].setTint(6697779);
        }
      }
      this.binCountText.setText(String(this.primesCollectedInShift));
    }
    updateNextQueueLabel() {
      const nextVal = this.shiftConfig.logs[this.logIndex + 1];
      if (nextVal !== void 0) {
        this.nextQueueText.setText(`NEXT ON CONVEYOR`);
        const knot = isKnottyNumber(nextVal);
        this.nextLogPreviewImg.setTexture(knot ? "log_knotty" : "log_composite");
        this.nextLogPreviewTxt.setText(String(nextVal));
        this.nextLogPreviewTxt.setPosition(knot ? 0 : -6, knot ? 0 : 5);
        this.nextLogPreview.setVisible(true);
      } else {
        this.nextQueueText.setText("FINAL LOG OF SHIFT");
        this.nextLogPreview.setVisible(false);
      }
    }
    updateGuidanceText() {
      const verb = this.isCoarsePointer ? "Drag or tap" : "Drag or click";
      if (this.jammed) {
        this.footerText.setText("SAW JAMMED! Pull the red Steam Lever to vent steam and reset the blades.");
        this.footerText.setColor("#ff9b9b");
        return;
      }
      this.footerText.setColor("#f7e6cc");
      if (this.selectorVisible && this.activeGantryNodeId !== null) {
        const n = this.nodes.get(this.activeGantryNodeId);
        this.footerText.setText(
          `Choose a valid factor pair that multiplies to ${n?.value ?? ""} \u2014 wrong pairs jam the saw!`
        );
        return;
      }
      const ready = Array.from(this.nodes.values()).find((n) => n.status === "ready");
      if (ready) {
        this.footerText.setText(
          `${verb} log ${ready.value} into the Twin-Blade Saw (or drop primes right in the Emerald Bin).`
        );
      } else {
        this.footerText.setText("All branches end in glowing emerald primes!");
      }
    }
    showQuickToast(title, sub, color, durationMs = 1300) {
      this.tweens.killTweensOf(this.bannerContainer);
      this.bannerTitle.setText(title);
      this.bannerSub.setText(sub);
      const bw = Math.max(this.bannerTitle.width, this.bannerSub.width) + 48;
      const bh = 68;
      this.bannerBg.clear();
      this.bannerBg.fillStyle(color, 0.96);
      this.bannerBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
      this.bannerBg.lineStyle(3, 16770209, 0.95);
      this.bannerBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
      this.bannerContainer.setVisible(true).setAlpha(1).setScale(0.9);
      this.tweens.add({
        targets: this.bannerContainer,
        scaleX: 1,
        scaleY: 1,
        duration: 160,
        ease: "Back.easeOut"
      });
      this.tweens.add({
        targets: this.bannerContainer,
        alpha: 0,
        delay: durationMs,
        duration: 280,
        onComplete: () => {
          this.bannerContainer.setVisible(false);
        }
      });
    }
    spawnFloatingScore(x, y, text, color) {
      const t = this.add.text(x, y, text, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "24px",
        color,
        stroke: "#1e1008",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(45);
      this.tweens.add({
        targets: t,
        y: y - 48,
        alpha: 0,
        duration: 850,
        ease: "Cubic.easeOut",
        onComplete: () => t.destroy()
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      if (!this.jammed && !this.gameOver) {
        const spin = this.selectorVisible ? 11.5 : 4.2 * this.conveyorSpeed;
        this.bladeL.rotation += dt * spin;
        this.bladeR.rotation -= dt * spin;
      }
      if (!this.gameOver) {
        this.conveyorOffset += dt * 36 * this.conveyorSpeed;
        this.drawConveyor();
      }
      if (this.jammed && !this.gameOver) {
        this.jamSteamTimer += dt;
        if (this.jamSteamTimer >= 0.42) {
          this.jamSteamTimer = 0;
          this.steamEmitter.explode(4, this.L.gantryX, this.L.gantryY - 16 * this.L.gantryScale);
        }
      }
      this.pollGamepad();
    }
    pollGamepad() {
      if (typeof navigator === "undefined" || !navigator.getGamepads) return;
      const pads = navigator.getGamepads();
      const pad = pads && pads[0];
      if (!pad) return;
      const pressed = (idx) => {
        const cur = Boolean(pad.buttons[idx]?.pressed);
        const prev = Boolean(this.prevPadButtons[idx]);
        this.prevPadButtons[idx] = cur;
        return cur && !prev;
      };
      if (this.jammed && (pressed(0) || pressed(1) || pressed(2) || pressed(3))) {
        this.pullResetLever();
        return;
      }
      if (this.selectorVisible) {
        if (pressed(0)) this.chooseFactorOption(0);
        else if (pressed(1)) this.chooseFactorOption(1);
        else if (pressed(2)) this.chooseFactorOption(2);
        else if (pressed(3)) this.chooseFactorOption(3);
      } else if (pressed(0)) {
        this.loadNextReadyLog();
      }
    }
    loadNextReadyLog() {
      const ready = Array.from(this.nodes.values()).find((n) => n.status === "ready");
      if (!ready) return false;
      return this.loadLogIntoGantry(ready.id);
    }
    registerGameHandle() {
      this.syncHandleState();
      if (window.game) {
        window.game.loadNextReadyLog = () => this.loadNextReadyLog();
        window.game.selectOption = (idx) => this.chooseFactorOption(idx);
        window.game.pullLever = () => this.pullResetLever();
      }
    }
    syncHandleState() {
      if (!window.game) return;
      const root = this.rootNodeId !== null ? this.nodes.get(this.rootNodeId) : null;
      window.game.state = {
        screen: this.gameOver ? "gameover" : "playing",
        score: this.score,
        bestScore: Math.max(this.score, getSaveData().bestScore),
        lives: this.lives,
        maxLives: this.maxLives,
        combo: this.combo,
        multiplier: this.multiplier,
        shiftNumber: this.shiftNumber,
        logIndex: this.logIndex,
        logsInShift: this.shiftConfig.logs.length,
        currentRootValue: root ? root.value : 0,
        jammed: this.jammed,
        activeGantryNodeId: this.activeGantryNodeId,
        activeOptions: [...this.activeOptions],
        primesCollectedInShift: this.primesCollectedInShift,
        treesCompleted: this.treesCompleted,
        conveyorSpeed: this.conveyorSpeed,
        player: {
          x: Math.round(this.L ? this.L.gantryX : 0),
          y: Math.round(this.L ? this.L.gantryY : 0),
          state: this.jammed ? "jammed" : this.selectorVisible ? "splitting" : "ready"
        }
      };
    }
  };

  // src/main.ts
  var initialState = {
    screen: "title",
    score: 0,
    bestScore: 0,
    lives: 3,
    maxLives: 3,
    combo: 0,
    multiplier: 1,
    shiftNumber: 1,
    logIndex: 0,
    logsInShift: 5,
    currentRootValue: 12,
    jammed: false,
    activeGantryNodeId: null,
    activeOptions: [],
    primesCollectedInShift: 0,
    treesCompleted: 0,
    conveyorSpeed: 1,
    player: { x: 0, y: 0, state: "idle" }
  };
  var config = {
    type: import_phaser4.default.AUTO,
    parent: "game-container",
    width: window.innerWidth || 1280,
    height: window.innerHeight || 720,
    backgroundColor: "#1b120b",
    scale: {
      mode: import_phaser4.default.Scale.RESIZE,
      autoCenter: import_phaser4.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: false
    },
    scene: [BootScene, TitleScene, SawmillScene]
  };
  var game = new import_phaser4.default.Game(config);
  game.events.once("ready", () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  });
  window.game = {
    state: initialState,
    sim(seconds) {
      const steps = Math.max(1, Math.round(seconds * 60));
      const stepMs = seconds * 1e3 / steps;
      for (let i = 0; i < steps; i++) {
        game.step(performance.now() + i * stepMs, stepMs);
      }
    },
    pause() {
      game.loop.sleep();
    },
    resume() {
      game.loop.wake();
    }
  };
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLThkRmd2ZS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vc3JjL3N0b3JhZ2UudHMiLCAiLi4vc3JjL3NjZW5lcy9UaXRsZVNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvL3Nhd21pbGxBdWRpby50cyIsICIuLi9zcmMvc2NlbmVzL1Nhd21pbGxTY2VuZS50cyIsICIuLi9zcmMvbWF0aC9mYWN0b3JFbmdpbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IFNhd21pbGxTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1Nhd21pbGxTY2VuZSc7XG5pbXBvcnQgdHlwZSB7IEdhbWVTdGF0ZVNuYXBzaG90IH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IGluaXRpYWxTdGF0ZTogR2FtZVN0YXRlU25hcHNob3QgPSB7XG4gIHNjcmVlbjogJ3RpdGxlJyxcbiAgc2NvcmU6IDAsXG4gIGJlc3RTY29yZTogMCxcbiAgbGl2ZXM6IDMsXG4gIG1heExpdmVzOiAzLFxuICBjb21ibzogMCxcbiAgbXVsdGlwbGllcjogMSxcbiAgc2hpZnROdW1iZXI6IDEsXG4gIGxvZ0luZGV4OiAwLFxuICBsb2dzSW5TaGlmdDogNSxcbiAgY3VycmVudFJvb3RWYWx1ZTogMTIsXG4gIGphbW1lZDogZmFsc2UsXG4gIGFjdGl2ZUdhbnRyeU5vZGVJZDogbnVsbCxcbiAgYWN0aXZlT3B0aW9uczogW10sXG4gIHByaW1lc0NvbGxlY3RlZEluU2hpZnQ6IDAsXG4gIHRyZWVzQ29tcGxldGVkOiAwLFxuICBjb252ZXlvclNwZWVkOiAxLFxuICBwbGF5ZXI6IHsgeDogMCwgeTogMCwgc3RhdGU6ICdpZGxlJyB9LFxufTtcblxuY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICB3aWR0aDogd2luZG93LmlubmVyV2lkdGggfHwgMTI4MCxcbiAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQgfHwgNzIwLFxuICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWIxMjBiJyxcbiAgc2NhbGU6IHtcbiAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gIH0sXG4gIHJlbmRlcjoge1xuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgcm91bmRQaXhlbHM6IGZhbHNlLFxuICB9LFxuICBzY2VuZTogW0Jvb3RTY2VuZSwgVGl0bGVTY2VuZSwgU2F3bWlsbFNjZW5lXSxcbn07XG5cbmNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG5nYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gIGlmIChjYW52YXMpIHtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG4gIH1cbn0pO1xuXG53aW5kb3cuZ2FtZSA9IHtcbiAgc3RhdGU6IGluaXRpYWxTdGF0ZSxcbiAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICBjb25zdCBzdGVwTXMgPSAoc2Vjb25kcyAqIDEwMDApIC8gc3RlcHM7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICBnYW1lLnN0ZXAocGVyZm9ybWFuY2Uubm93KCkgKyBpICogc3RlcE1zLCBzdGVwTXMpO1xuICAgIH1cbiAgfSxcbiAgcGF1c2UoKSB7XG4gICAgZ2FtZS5sb29wLnNsZWVwKCk7XG4gIH0sXG4gIHJlc3VtZSgpIHtcbiAgICBnYW1lLmxvb3Aud2FrZSgpO1xuICB9LFxufTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBoeWRyYXRlU2F2ZURhdGEgfSBmcm9tICcuLi9zdG9yYWdlJztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQm9vdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2F3bWlsbF9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvc2F3bWlsbF9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dhbnRyeV9zcGxpdHRlcicsICdhc3NldHMvc3ByaXRlcy9nYW50cnlfc3BsaXR0ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsb2dfY29tcG9zaXRlJywgJ2Fzc2V0cy9zcHJpdGVzL2xvZ19jb21wb3NpdGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsb2dfa25vdHR5JywgJ2Fzc2V0cy9zcHJpdGVzL2xvZ19rbm90dHkucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsb2dfcHJpbWUnLCAnYXNzZXRzL3Nwcml0ZXMvbG9nX3ByaW1lLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncHJpbWVfYmluJywgJ2Fzc2V0cy9zcHJpdGVzL3ByaW1lX2Jpbi5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Jlc2V0X2xldmVyJywgJ2Fzc2V0cy9zcHJpdGVzL3Jlc2V0X2xldmVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncmVzZXRfbGV2ZXJfcHVsbGVkJywgJ2Fzc2V0cy9zcHJpdGVzL3Jlc2V0X2xldmVyX3B1bGxlZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Nhd2JsYWRlJywgJ2Fzc2V0cy9zcHJpdGVzL3Nhd2JsYWRlLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNyZWF0ZVBhcnRpY2xlVGV4dHVyZXMoKTtcblxuICAgIGNvbnN0IGZvbnRzUmVhZHkgPSBkb2N1bWVudC5mb250c1xuICAgICAgPyBQcm9taXNlLmFsbChbXG4gICAgICAgICAgZG9jdW1lbnQuZm9udHMubG9hZCgnNDAwIDQ4cHggTGlsaXRhT25lJyksXG4gICAgICAgICAgZG9jdW1lbnQuZm9udHMubG9hZCgnNDAwIDIwcHggVmFyZWxhUm91bmQnKSxcbiAgICAgICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgICAgXSlcbiAgICAgIDogUHJvbWlzZS5yZXNvbHZlKCk7XG4gICAgUHJvbWlzZS5hbGwoW2ZvbnRzUmVhZHksIGh5ZHJhdGVTYXZlRGF0YSgpXSlcbiAgICAgIC5jYXRjaCgoKSA9PiB7fSlcbiAgICAgIC5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgdGhpcy5zY2VuZS5zdGFydCgnVGl0bGVTY2VuZScpO1xuICAgICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVBhcnRpY2xlVGV4dHVyZXMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc2F3ZHVzdF9wJykpIHtcbiAgICAgIGNvbnN0IGcgPSB0aGlzLm1ha2UuZ3JhcGhpY3MoeyB4OiAwLCB5OiAwIH0pO1xuICAgICAgZy5maWxsU3R5bGUoMHhmNWNmYTAsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoMiwgNCwgMTIsIDgsIDMpO1xuICAgICAgZy5maWxsU3R5bGUoMHhkNjliNWEsIDEpO1xuICAgICAgZy5maWxsUmVjdCg0LCA2LCA2LCAzKTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdzYXdkdXN0X3AnLCAxNiwgMTYpO1xuICAgICAgZy5kZXN0cm95KCk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc3BhcmtfcCcpKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5tYWtlLmdyYXBoaWNzKHsgeDogMCwgeTogMCB9KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4NGVmZjllLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZSg4LCA4LCA2KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICAgIGcuZmlsbENpcmNsZSg4LCA4LCAzKTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdzcGFya19wJywgMTYsIDE2KTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cblxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3N0ZWFtX3AnKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMubWFrZS5ncmFwaGljcyh7IHg6IDAsIHk6IDAgfSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGU4ZWVmMiwgMC44NSk7XG4gICAgICBnLmZpbGxDaXJjbGUoMTYsIDE2LCAxNCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMC42NSk7XG4gICAgICBnLmZpbGxDaXJjbGUoMTMsIDEzLCA4KTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdzdGVhbV9wJywgMzIsIDMyKTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNBVkVfS0VZID0gJ3RpbWJlcl9wcmltZV9zYXdtaWxsX3YxJztcblxuY29uc3QgREVGQVVMVF9TQVZFOiBTYXZlRGF0YSA9IHtcbiAgYmVzdFNjb3JlOiAwLFxuICBoaWdoZXN0U2hpZnQ6IDEsXG4gIHRvdGFsUHJpbWVzU3RhbXBlZDogMCxcbn07XG5cbmxldCBjYWNoZWRTYXZlOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBoeWRyYXRlU2F2ZURhdGEoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICB0cnkge1xuICAgIGNvbnN0IGxvYWRlZCA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oU0FWRV9LRVksIERFRkFVTFRfU0FWRSk7XG4gICAgY2FjaGVkU2F2ZSA9IHtcbiAgICAgIGJlc3RTY29yZTogdHlwZW9mIGxvYWRlZD8uYmVzdFNjb3JlID09PSAnbnVtYmVyJyA/IGxvYWRlZC5iZXN0U2NvcmUgOiAwLFxuICAgICAgaGlnaGVzdFNoaWZ0OiB0eXBlb2YgbG9hZGVkPy5oaWdoZXN0U2hpZnQgPT09ICdudW1iZXInID8gTWF0aC5tYXgoMSwgbG9hZGVkLmhpZ2hlc3RTaGlmdCkgOiAxLFxuICAgICAgdG90YWxQcmltZXNTdGFtcGVkOiB0eXBlb2YgbG9hZGVkPy50b3RhbFByaW1lc1N0YW1wZWQgPT09ICdudW1iZXInID8gbG9hZGVkLnRvdGFsUHJpbWVzU3RhbXBlZCA6IDAsXG4gICAgfTtcbiAgfSBjYXRjaCB7XG4gICAgY2FjaGVkU2F2ZSA9IHsgLi4uREVGQVVMVF9TQVZFIH07XG4gIH1cbiAgcmV0dXJuIGNhY2hlZFNhdmU7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTYXZlRGF0YSgpOiBTYXZlRGF0YSB7XG4gIHJldHVybiBjYWNoZWRTYXZlO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gcmVjb3JkUHJvZ3Jlc3Moc2NvcmU6IG51bWJlciwgc2hpZnROdW1iZXI6IG51bWJlciwgcHJpbWVzRGVsdGEgPSAwKTogdm9pZCB7XG4gIGxldCBkaXJ0eSA9IGZhbHNlO1xuICBpZiAoc2NvcmUgPiBjYWNoZWRTYXZlLmJlc3RTY29yZSkge1xuICAgIGNhY2hlZFNhdmUuYmVzdFNjb3JlID0gc2NvcmU7XG4gICAgZGlydHkgPSB0cnVlO1xuICB9XG4gIGlmIChzaGlmdE51bWJlciA+IGNhY2hlZFNhdmUuaGlnaGVzdFNoaWZ0KSB7XG4gICAgY2FjaGVkU2F2ZS5oaWdoZXN0U2hpZnQgPSBzaGlmdE51bWJlcjtcbiAgICBkaXJ0eSA9IHRydWU7XG4gIH1cbiAgaWYgKHByaW1lc0RlbHRhID4gMCkge1xuICAgIGNhY2hlZFNhdmUudG90YWxQcmltZXNTdGFtcGVkICs9IHByaW1lc0RlbHRhO1xuICAgIGRpcnR5ID0gdHJ1ZTtcbiAgfVxuICBpZiAoZGlydHkpIHtcbiAgICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgY2FjaGVkU2F2ZSk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBzYXdtaWxsQXVkaW8gfSBmcm9tICcuLi9hdWRpby9zYXdtaWxsQXVkaW8nO1xuaW1wb3J0IHsgZ2V0U2F2ZURhdGEgfSBmcm9tICcuLi9zdG9yYWdlJztcblxuZXhwb3J0IGNsYXNzIFRpdGxlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHZpZ25ldHRlITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgcHJpdmF0ZSBnYW50cnlQcmV2aWV3ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJsYWRlTCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBibGFkZVIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc2FtcGxlTG9nITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzYW1wbGVQcmltZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdGl0bGVHcm91cCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc3RhcnRCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGR1c3RFbWl0dGVyPzogUGhhc2VyLkdhbWVPYmplY3RzLlBhcnRpY2xlcy5QYXJ0aWNsZUVtaXR0ZXI7XG4gIHByaXZhdGUgc3RhcnRpbmcgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1RpdGxlU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoKTogdm9pZCB7XG4gICAgdGhpcy5zdGFydGluZyA9IGZhbHNlO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG5cbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2Uod2lkdGggLyAyLCBoZWlnaHQgLyAyLCAnc2F3bWlsbF9iZycpLnNldERlcHRoKDApO1xuICAgIHRoaXMudmlnbmV0dGUgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSh3aWR0aCAvIDIsIGhlaWdodCAvIDIsIHdpZHRoLCBoZWlnaHQsIDB4MWEwZTA2LCAwLjQyKVxuICAgICAgLnNldERlcHRoKDEpO1xuXG4gICAgLy8gTGl2ZSBhbmltYXRlZCBzYXdtaWxsIG1hY2hpbmVyeSBpbiB0aGUgYmFja2dyb3VuZFxuICAgIHRoaXMuYmxhZGVMID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3Nhd2JsYWRlJykuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5ibGFkZVIgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnc2F3YmxhZGUnKS5zZXREZXB0aCgyKTtcbiAgICB0aGlzLmdhbnRyeVByZXZpZXcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZ2FudHJ5X3NwbGl0dGVyJykuc2V0RGVwdGgoMyk7XG5cbiAgICAvLyBEZWNvcmF0aXZlIGZsb2F0aW5nIGxvZ3Mgb24gbGVmdCBhbmQgcmlnaHRcbiAgICB0aGlzLnNhbXBsZUxvZyA9IHRoaXMuY3JlYXRlUHJldmlld0xvZygnbG9nX2NvbXBvc2l0ZScsICcyNCcsICcjZmZmNWRjJyk7XG4gICAgdGhpcy5zYW1wbGVMb2cuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5zYW1wbGVQcmltZSA9IHRoaXMuY3JlYXRlUHJldmlld0xvZygnbG9nX3ByaW1lJywgJzcnLCAnI2E4ZmZjZScpO1xuICAgIHRoaXMuc2FtcGxlUHJpbWUuc2V0RGVwdGgoNCk7XG5cbiAgICAvLyBBbWJpZW50IHN1bmxpdCBzYXdkdXN0IG1vdGVzXG4gICAgdGhpcy5kdXN0RW1pdHRlciA9IHRoaXMuYWRkLnBhcnRpY2xlcygwLCAwLCAnc2F3ZHVzdF9wJywge1xuICAgICAgeDogeyBtaW46IDAsIG1heDogTWF0aC5tYXgod2lkdGgsIDEyODApIH0sXG4gICAgICB5OiB7IG1pbjogMCwgbWF4OiBNYXRoLm1heChoZWlnaHQsIDcyMCkgfSxcbiAgICAgIHNwZWVkWDogeyBtaW46IC0xMiwgbWF4OiAxOCB9LFxuICAgICAgc3BlZWRZOiB7IG1pbjogOCwgbWF4OiAyMiB9LFxuICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuNDUsIGVuZDogMC4xIH0sXG4gICAgICBhbHBoYTogeyBzdGFydDogMC41NSwgZW5kOiAwIH0sXG4gICAgICBsaWZlc3BhbjogNDUwMCxcbiAgICAgIGZyZXF1ZW5jeTogMTQwLFxuICAgICAgcXVhbnRpdHk6IDEsXG4gICAgfSk7XG4gICAgdGhpcy5kdXN0RW1pdHRlci5zZXREZXB0aCg1KTtcblxuICAgIHRoaXMuYnVpbGRUaXRsZVVJKCk7XG4gICAgdGhpcy5sYXlvdXQod2lkdGgsIGhlaWdodCk7XG5cbiAgICBjb25zdCBvblJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG5cbiAgICAvLyBLZXlib2FyZCBzdGFydFxuICAgIGNvbnN0IG9uS2V5RG93biA9IChldjogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgaWYgKGV2LmNvZGUgPT09ICdFbnRlcicgfHwgZXYuY29kZSA9PT0gJ1NwYWNlJykge1xuICAgICAgICB0aGlzLnN0YXJ0U2hpZnQoKTtcbiAgICAgIH1cbiAgICB9O1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgb25LZXlEb3duKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9mZigna2V5ZG93bicsIG9uS2V5RG93bik7XG4gICAgfSk7XG5cbiAgICB0aGlzLnN5bmNIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUHJldmlld0xvZyh0ZXh0dXJlOiBzdHJpbmcsIGxhYmVsOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIGNvbnN0IGltZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsIHRleHR1cmUpLnNldFNjYWxlKDAuMzIpO1xuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh0ZXh0dXJlID09PSAnbG9nX2NvbXBvc2l0ZScgPyAtMTAgOiAwLCB0ZXh0dXJlID09PSAnbG9nX2NvbXBvc2l0ZScgPyAxMCA6IDAsIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzM2cHgnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzI0MTIwOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiA0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGMuYWRkKFtpbWcsIHR4dF0pO1xuICAgIHJldHVybiBjO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRpdGxlVUkoKTogdm9pZCB7XG4gICAgY29uc3Qgc2F2ZSA9IGdldFNhdmVEYXRhKCk7XG4gICAgdGhpcy50aXRsZUdyb3VwID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwKTtcblxuICAgIC8vIFRpbWJlciBwbGFxdWUgYmFja2Ryb3BcbiAgICBjb25zdCBwbGFxdWUgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHBsYXF1ZS5maWxsU3R5bGUoMHgyYTE4MGQsIDAuOTIpO1xuICAgIHBsYXF1ZS5maWxsUm91bmRlZFJlY3QoLTMyMCwgLTE2MCwgNjQwLCAzMTYsIDIwKTtcbiAgICBwbGFxdWUubGluZVN0eWxlKDUsIDB4Yzc4OTQ2LCAxKTtcbiAgICBwbGFxdWUuc3Ryb2tlUm91bmRlZFJlY3QoLTMyMCwgLTE2MCwgNjQwLCAzMTYsIDIwKTtcbiAgICBwbGFxdWUubGluZVN0eWxlKDIsIDB4M2VlMDg5LCAwLjc1KTtcbiAgICBwbGFxdWUuc3Ryb2tlUm91bmRlZFJlY3QoLTMwOCwgLTE0OCwgNjE2LCAyOTIsIDE0KTtcblxuICAgIGNvbnN0IGdyYWRlQmFkZ2VCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgZ3JhZGVCYWRnZUJnLmZpbGxTdHlsZSgweDE2NWUzZCwgMSk7XG4gICAgZ3JhZGVCYWRnZUJnLmZpbGxSb3VuZGVkUmVjdCgtMTUwLCAtMTQwLCAzMDAsIDMwLCAxNSk7XG4gICAgZ3JhZGVCYWRnZUJnLmxpbmVTdHlsZSgyLCAweDVlZmZhOCwgMC45KTtcbiAgICBncmFkZUJhZGdlQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTE1MCwgLTE0MCwgMzAwLCAzMCwgMTUpO1xuXG4gICAgY29uc3QgZ3JhZGVCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTI1LCAnR1JBREUgNCBNQVRIIFx1MjAyMiBGQUNUT1IgVFJFRVMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2Q4ZmZlOScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgdGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC00OCwgJ1RJTUJFUiBQUklNRVxcblNBV01JTEwnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzU0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmRmOWUnLFxuICAgICAgICBzdHJva2U6ICcjMjQxMjA4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA5LFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIGxpbmVTcGFjaW5nOiAtNCxcbiAgICAgICAgcGFkZGluZzogeyB4OiAxMCwgeTogNiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHN1YnRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDQ0LCAnU3BsaXQgY29tcG9zaXRlIGxvZ3MgaW50byBmYWN0b3IgcGFpcnMgdW50aWwgZXZlcnkgYnJhbmNoIGVuZHNcXG5pbiBnbG93aW5nIGVtZXJhbGQgcHJpbWUgYmlsbGV0cyEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICAgIGNvbG9yOiAnI2YyZGVjNCcsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgbGluZVNwYWNpbmc6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgYmVzdFN0ciA9XG4gICAgICBzYXZlLmJlc3RTY29yZSA+IDBcbiAgICAgICAgPyBgQmVzdCBTY29yZTogJHtzYXZlLmJlc3RTY29yZX0gIFx1MjAyMiAgSGlnaGVzdCBTaGlmdDogJHtzYXZlLmhpZ2hlc3RTaGlmdH1gXG4gICAgICAgIDogJ0RyYWcgb3IgdGFwIGxvZ3MgaW50byB0aGUgVHdpbi1CbGFkZSBTYXcgXHUyMDIyIFB1bGwgbGV2ZXIgaWYgamFtbWVkISc7XG4gICAgY29uc3Qgc3RhdHNMaW5lID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDEwMiwgYmVzdFN0ciwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyM4MGY1YjUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMudGl0bGVHcm91cC5hZGQoW3BsYXF1ZSwgZ3JhZGVCYWRnZUJnLCBncmFkZUJhZGdlLCB0aXRsZVRleHQsIHN1YnRpdGxlLCBzdGF0c0xpbmVdKTtcblxuICAgIC8vIFByaW1hcnkgU3RhcnQgQ1RBIGJ1dHRvblxuICAgIHRoaXMuc3RhcnRCdG4gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTIpO1xuICAgIGNvbnN0IGJ0bkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBkcmF3QnRuID0gKGhvdmVyOiBib29sZWFuKSA9PiB7XG4gICAgICBidG5CZy5jbGVhcigpO1xuICAgICAgYnRuQmcuZmlsbFN0eWxlKGhvdmVyID8gMHgyNmI4NmYgOiAweDFjOTY1OCwgMSk7XG4gICAgICBidG5CZy5maWxsUm91bmRlZFJlY3QoLTEzNSwgLTMwLCAyNzAsIDYwLCAxNCk7XG4gICAgICBidG5CZy5saW5lU3R5bGUoNCwgaG92ZXIgPyAweGEzZmZkMCA6IDB4NWJmMGE1LCAxKTtcbiAgICAgIGJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC0xMzUsIC0zMCwgMjcwLCA2MCwgMTQpO1xuICAgIH07XG4gICAgZHJhd0J0bihmYWxzZSk7XG5cbiAgICBjb25zdCBidG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTVEFSVCBTSElGVCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzBweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZTogJyMwZTNkMjQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5zdGFydEJ0bi5hZGQoW2J0bkJnLCBidG5UZXh0XSk7XG4gICAgdGhpcy5zdGFydEJ0bi5zZXRTaXplKDI3MCwgNjApO1xuICAgIHRoaXMuc3RhcnRCdG4uc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgdGhpcy5zdGFydEJ0bi5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICBkcmF3QnRuKHRydWUpO1xuICAgICAgdGhpcy5zdGFydEJ0bi5zZXRTY2FsZSh0aGlzLnN0YXJ0QnRuLnNjYWxlWCAqIDEuMDQpO1xuICAgIH0pO1xuICAgIHRoaXMuc3RhcnRCdG4ub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICBkcmF3QnRuKGZhbHNlKTtcbiAgICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB9KTtcbiAgICB0aGlzLnN0YXJ0QnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRTaGlmdCgpO1xuICAgIH0pO1xuXG4gICAgLy8gU3VidGxlIGlkbGUgcHVsc2Ugb24gc3RhcnQgYnV0dG9uXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGJ0blRleHQsXG4gICAgICBzY2FsZVg6IDEuMDQsXG4gICAgICBzY2FsZVk6IDEuMDQsXG4gICAgICBkdXJhdGlvbjogOTAwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIHJlcGVhdDogLTEsXG4gICAgICBlYXNlOiAnU2luZS5lYXNlSW5PdXQnLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG4gICAgdGhpcy52aWduZXR0ZS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNpemUodywgaCk7XG5cbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ4MCB8fCB3IDwgNzAwO1xuICAgIGNvbnN0IHVpU2NhbGUgPSBjb21wYWN0ID8gTWF0aC5taW4odyAvIDgyMCwgaCAvIDQzMCkgKiAwLjkyIDogTWF0aC5taW4oMSwgdyAvIDkyMCwgaCAvIDY1MCk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIGdhbnRyeSBzaWxob3VldHRlIGJlaGluZCBwbGFxdWVcbiAgICBjb25zdCBnYW50cnlTY2FsZSA9IE1hdGgubWluKHcgLyAxMDAwLCBoIC8gNjAwKSAqIDAuNjU7XG4gICAgY29uc3QgZ3ggPSB3ICogMC41O1xuICAgIGNvbnN0IGd5ID0gaCAqIDAuODQ7XG4gICAgdGhpcy5nYW50cnlQcmV2aWV3LnNldFBvc2l0aW9uKGd4LCBneSkuc2V0U2NhbGUoZ2FudHJ5U2NhbGUpLnNldEFscGhhKDAuNzUpO1xuICAgIHRoaXMuYmxhZGVMLnNldFBvc2l0aW9uKGd4IC0gMzggKiBnYW50cnlTY2FsZSwgZ3kgKyAzMCAqIGdhbnRyeVNjYWxlKS5zZXRTY2FsZShnYW50cnlTY2FsZSAqIDAuNDgpLnNldEFscGhhKDAuNzUpO1xuICAgIHRoaXMuYmxhZGVSLnNldFBvc2l0aW9uKGd4ICsgMzggKiBnYW50cnlTY2FsZSwgZ3kgKyAzMCAqIGdhbnRyeVNjYWxlKS5zZXRTY2FsZShnYW50cnlTY2FsZSAqIDAuNDgpLnNldEFscGhhKDAuNzUpO1xuXG4gICAgdGhpcy5zYW1wbGVMb2cuc2V0UG9zaXRpb24odyAqIDAuMTQsIGggKiAwLjcyKS5zZXRTY2FsZSh1aVNjYWxlICogMC45NSkuc2V0QW5nbGUoLTYpO1xuICAgIHRoaXMuc2FtcGxlUHJpbWUuc2V0UG9zaXRpb24odyAqIDAuODYsIGggKiAwLjcyKS5zZXRTY2FsZSh1aVNjYWxlICogMC45NSkuc2V0QW5nbGUoNik7XG5cbiAgICB0aGlzLnRpdGxlR3JvdXAuc2V0UG9zaXRpb24odyAvIDIsIGggKiAoY29tcGFjdCA/IDAuNDIgOiAwLjQzKSkuc2V0U2NhbGUodWlTY2FsZSk7XG4gICAgdGhpcy5zdGFydEJ0bi5zZXRQb3NpdGlvbih3IC8gMiwgaCAqIChjb21wYWN0ID8gMC44MiA6IDAuNzgpKS5zZXRTY2FsZShNYXRoLm1heCgwLjc4LCB1aVNjYWxlKSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRTaGlmdCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGFydGluZykgcmV0dXJuO1xuICAgIHRoaXMuc3RhcnRpbmcgPSB0cnVlO1xuICAgIHNhd21pbGxBdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgIHNhd21pbGxBdWRpby5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdTYXdtaWxsU2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gZGVsdGEgLyAxMDAwO1xuICAgIHRoaXMuYmxhZGVMLnJvdGF0aW9uICs9IGR0ICogMy44O1xuICAgIHRoaXMuYmxhZGVSLnJvdGF0aW9uIC09IGR0ICogMy44O1xuICAgIHRoaXMuc2FtcGxlTG9nLnkgKz0gTWF0aC5zaW4oX3RpbWUgKiAwLjAwMjUpICogMC4xMjtcbiAgICB0aGlzLnNhbXBsZVByaW1lLnkgKz0gTWF0aC5jb3MoX3RpbWUgKiAwLjAwMjgpICogMC4xMjtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzYXZlID0gZ2V0U2F2ZURhdGEoKTtcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZS5iZXN0U2NvcmUgPSBzYXZlLmJlc3RTY29yZTtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXJ0UGxheSA9ICgpID0+IHRoaXMuc3RhcnRTaGlmdCgpO1xuICAgIH1cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vc2F3bWlsbF9iZ20ubXAzJyxcbiAgc2F3X3doaXI6ICdhc3NldHMvYXVkaW8vc2F3X3doaXIud2F2JyxcbiAgd29vZF9zcGxpdDogJ2Fzc2V0cy9hdWRpby93b29kX3NwbGl0LndhdicsXG4gIHByaW1lX2NoaW1lOiAnYXNzZXRzL2F1ZGlvL3ByaW1lX2NoaW1lLndhdicsXG4gIGphbV9jbGFuazogJ2Fzc2V0cy9hdWRpby9qYW1fY2xhbmsud2F2JyxcbiAgc3RlYW1faGlzczogJ2Fzc2V0cy9hdWRpby9zdGVhbV9oaXNzLndhdicsXG4gIGxvZ19waWNrdXA6ICdhc3NldHMvYXVkaW8vbG9nX3BpY2t1cC53YXYnLFxuICBsb2dfZHJvcDogJ2Fzc2V0cy9hdWRpby9sb2dfZHJvcC53YXYnLFxuICB0cmVlX2NvbXBsZXRlOiAnYXNzZXRzL2F1ZGlvL3RyZWVfY29tcGxldGUud2F2JyxcbiAgdWlfY2xpY2s6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2Jyxcbn07XG5cbmNsYXNzIFNhd21pbGxBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1Byb21pc2U6IFByb21pc2U8dm9pZD4gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuODUsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3RpbWJlcl9wcmltZV9zYXdtaWxsX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnQoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmxvYWRpbmdQcm9taXNlKSB7XG4gICAgICB0aGlzLmxvYWRpbmdQcm9taXNlID0gdGhpcy5tZ3JcbiAgICAgICAgLmxvYWQoVFJBQ0tTKVxuICAgICAgICAudGhlbigoKSA9PiB7XG4gICAgICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICAgICAgdGhpcy5tZ3IucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfSlcbiAgICAgICAgLmNhdGNoKCgpID0+IHtcbiAgICAgICAgICAvLyBHcmFjZWZ1bCBmYWxsYmFjayBpZiBhdWRpbyB1bmF2YWlsYWJsZVxuICAgICAgICB9KTtcbiAgICB9IGVsc2UgaWYgKHRoaXMubG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA0MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlTYXdXaGlyKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3Nhd193aGlyJywgeyB2b2x1bWU6IDAuNjUsIGppdHRlcjogMC4wNSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5V29vZFNwbGl0KCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3dvb2Rfc3BsaXQnLCB7IHZvbHVtZTogMC45LCBqaXR0ZXI6IDAuMDggfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVByaW1lQ2hpbWUoY29tYm9TdGVwID0gMCk6IHZvaWQge1xuICAgIGNvbnN0IHJhdGUgPSBNYXRoLm1pbigxLjM1LCAxICsgY29tYm9TdGVwICogMC4wNik7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgncHJpbWVfY2hpbWUnLCB7IHZvbHVtZTogMC44NSwgcmF0ZSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5SmFtQ2xhbmsoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnamFtX2NsYW5rJywgeyB2b2x1bWU6IDAuOSwgaml0dGVyOiAwLjA0IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlTdGVhbUhpc3MoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnc3RlYW1faGlzcycsIHsgdm9sdW1lOiAwLjgyLCBqaXR0ZXI6IDAuMDUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVBpY2t1cCgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdsb2dfcGlja3VwJywgeyB2b2x1bWU6IDAuNjUsIGppdHRlcjogMC4wOCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5RHJvcCgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdsb2dfZHJvcCcsIHsgdm9sdW1lOiAwLjcyLCBqaXR0ZXI6IDAuMDYgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVRyZWVDb21wbGV0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCd0cmVlX2NvbXBsZXRlJywgeyB2b2x1bWU6IDAuOSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgndWlfY2xpY2snLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjA1IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBzYXdtaWxsQXVkaW8gPSBuZXcgU2F3bWlsbEF1ZGlvKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgc2F3bWlsbEF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8vc2F3bWlsbEF1ZGlvJztcbmltcG9ydCB7XG4gIGdlbmVyYXRlRmFjdG9yT3B0aW9ucyxcbiAgZ2V0U2hpZnRDb25maWcsXG4gIGlzS25vdHR5TnVtYmVyLFxuICBpc1ByaW1lLFxuICBwcmltZUZhY3Rvcml6YXRpb24sXG59IGZyb20gJy4uL21hdGgvZmFjdG9yRW5naW5lJztcbmltcG9ydCB7IGdldFNhdmVEYXRhLCByZWNvcmRQcm9ncmVzcyB9IGZyb20gJy4uL3N0b3JhZ2UnO1xuaW1wb3J0IHR5cGUgeyBGYWN0b3JQYWlyT3B0aW9uLCBMb2dOb2RlLCBTaGlmdENvbmZpZyB9IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIExvZ1Zpc3VhbCB7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgc3ViQmFkZ2U6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBnbG93UmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xufVxuXG5pbnRlcmZhY2UgTGF5b3V0TWV0cmljcyB7XG4gIHc6IG51bWJlcjtcbiAgaDogbnVtYmVyO1xuICBjb21wYWN0OiBib29sZWFuO1xuICBodWRIOiBudW1iZXI7XG4gIGZvb3Rlckg6IG51bWJlcjtcbiAgZGVja1k6IG51bWJlcjtcbiAgY29udmV5b3JYOiBudW1iZXI7XG4gIGNvbnZleW9yVzogbnVtYmVyO1xuICBnYW50cnlYOiBudW1iZXI7XG4gIGdhbnRyeVk6IG51bWJlcjtcbiAgZ2FudHJ5U2NhbGU6IG51bWJlcjtcbiAgbGV2ZXJYOiBudW1iZXI7XG4gIGxldmVyWTogbnVtYmVyO1xuICBsZXZlclNjYWxlOiBudW1iZXI7XG4gIGJpblg6IG51bWJlcjtcbiAgYmluWTogbnVtYmVyO1xuICBiaW5TY2FsZTogbnVtYmVyO1xuICB0cmVlVG9wWTogbnVtYmVyO1xuICB0cmVlQm90dG9tWTogbnVtYmVyO1xuICB0cmVlTGVmdFg6IG51bWJlcjtcbiAgdHJlZVJpZ2h0WDogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgU2F3bWlsbFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgLy8gQ29yZSBzdGF0ZVxuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDM7XG4gIHByaXZhdGUgcmVhZG9ubHkgbWF4TGl2ZXMgPSAzO1xuICBwcml2YXRlIGNvbWJvID0gMDtcbiAgcHJpdmF0ZSBtdWx0aXBsaWVyID0gMTtcbiAgcHJpdmF0ZSBzaGlmdE51bWJlciA9IDE7XG4gIHByaXZhdGUgc2hpZnRDb25maWc6IFNoaWZ0Q29uZmlnID0gZ2V0U2hpZnRDb25maWcoMSk7XG4gIHByaXZhdGUgbG9nSW5kZXggPSAwO1xuICBwcml2YXRlIHRyZWVzQ29tcGxldGVkID0gMDtcbiAgcHJpdmF0ZSBwcmltZXNDb2xsZWN0ZWRJblNoaWZ0ID0gMDtcbiAgcHJpdmF0ZSBqYW1tZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBnYW1lT3ZlciA9IGZhbHNlO1xuICBwcml2YXRlIHRyYW5zaXRpb25pbmdUcmVlID0gZmFsc2U7XG4gIHByaXZhdGUgaGVscE9wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBjb252ZXlvclNwZWVkID0gMS4wO1xuICBwcml2YXRlIGNvbnZleW9yT2Zmc2V0ID0gMDtcbiAgcHJpdmF0ZSBpc0NvYXJzZVBvaW50ZXIgPSBmYWxzZTtcblxuICAvLyBGYWN0b3IgdHJlZSBkYXRhXG4gIHByaXZhdGUgbm9kZXM6IE1hcDxudW1iZXIsIExvZ05vZGU+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIHJvb3ROb2RlSWQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIG5leHROb2RlSWQgPSAxO1xuICBwcml2YXRlIGFjdGl2ZUdhbnRyeU5vZGVJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYWN0aXZlT3B0aW9uczogRmFjdG9yUGFpck9wdGlvbltdID0gW107XG5cbiAgLy8gVmlzdWFsc1xuICBwcml2YXRlIEwhOiBMYXlvdXRNZXRyaWNzO1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHdvcmtiZW5jaEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNvbnZleW9yR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG5leHRRdWV1ZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBuZXh0TG9nUHJldmlldyE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbmV4dExvZ1ByZXZpZXdJbWchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgbmV4dExvZ1ByZXZpZXdUeHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBnYW50cnlUYWchOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsZXZlclRhZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJpblRhZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJsYWRlTCE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBibGFkZVIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ2FudHJ5SW1nITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdhbnRyeURyb3BIaWdobGlnaHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZ2FudHJ5TG9nUHJldmlldyE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZ2FudHJ5TG9nSW1nITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGdhbnRyeUxvZ1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsZXZlckltZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBsZXZlclByb21wdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbGV2ZXJQcm9tcHRCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBsZXZlclByb21wdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBiaW5JbWchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYmluSGlnaGxpZ2h0ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJpbkNvdW50VGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIFRyZWUgcmVuZGVyaW5nXG4gIHByaXZhdGUgYnJhbmNoR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG5vZGVWaXN1YWxzOiBNYXA8bnVtYmVyLCBMb2dWaXN1YWw+ID0gbmV3IE1hcCgpO1xuICBwcml2YXRlIGRyYWdnaW5nTm9kZUlkOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnU3RhcnRQb3MgPSB7IHg6IDAsIHk6IDAgfTtcbiAgcHJpdmF0ZSBkcmFnTW92ZWQgPSBmYWxzZTtcblxuICAvLyBIVURcbiAgcHJpdmF0ZSBodWRCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjb21ib1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzaGlmdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzaGlmdEJhckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBsaWZlSWNvbnM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgaGVscEJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbXV0ZUJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbXV0ZUxhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gRm9vdGVyIHN0YXR1c1xuICBwcml2YXRlIGZvb3RlckJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZvb3RlclRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBGYWN0b3Igc2VsZWN0b3IgbW9kYWxcbiAgcHJpdmF0ZSBzZWxlY3RvckNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc2VsZWN0b3JWaXNpYmxlID0gZmFsc2U7XG5cbiAgLy8gRmxvYXRpbmcgdG9hc3QgLyBjZWxlYnJhdGlvblxuICBwcml2YXRlIGJhbm5lckNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgYmFubmVyQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYmFubmVyVGl0bGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBiYW5uZXJTdWIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBIZWxwICYgR2FtZU92ZXIgb3ZlcmxheXNcbiAgcHJpdmF0ZSBoZWxwTW9kYWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGdhbWVPdmVyTW9kYWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIFBhcnRpY2xlc1xuICBwcml2YXRlIHNhd2R1c3RFbWl0dGVyITogUGhhc2VyLkdhbWVPYmplY3RzLlBhcnRpY2xlcy5QYXJ0aWNsZUVtaXR0ZXI7XG4gIHByaXZhdGUgc3BhcmtFbWl0dGVyITogUGhhc2VyLkdhbWVPYmplY3RzLlBhcnRpY2xlcy5QYXJ0aWNsZUVtaXR0ZXI7XG4gIHByaXZhdGUgc3RlYW1FbWl0dGVyITogUGhhc2VyLkdhbWVPYmplY3RzLlBhcnRpY2xlcy5QYXJ0aWNsZUVtaXR0ZXI7XG4gIHByaXZhdGUgamFtU3RlYW1UaW1lciA9IDA7XG5cbiAgLy8gR2FtZXBhZCBlZGdlIGRldGVjdGlvblxuICBwcml2YXRlIHByZXZQYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ1Nhd21pbGxTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gdGhpcy5tYXhMaXZlcztcbiAgICB0aGlzLmNvbWJvID0gMDtcbiAgICB0aGlzLm11bHRpcGxpZXIgPSAxO1xuICAgIHRoaXMuc2hpZnROdW1iZXIgPSAxO1xuICAgIHRoaXMuc2hpZnRDb25maWcgPSBnZXRTaGlmdENvbmZpZygxKTtcbiAgICB0aGlzLmxvZ0luZGV4ID0gMDtcbiAgICB0aGlzLnRyZWVzQ29tcGxldGVkID0gMDtcbiAgICB0aGlzLnByaW1lc0NvbGxlY3RlZEluU2hpZnQgPSAwO1xuICAgIHRoaXMuamFtbWVkID0gZmFsc2U7XG4gICAgdGhpcy5nYW1lT3ZlciA9IGZhbHNlO1xuICAgIHRoaXMudHJhbnNpdGlvbmluZ1RyZWUgPSBmYWxzZTtcbiAgICB0aGlzLmhlbHBPcGVuID0gZmFsc2U7XG4gICAgdGhpcy5jb252ZXlvclNwZWVkID0gMS4wO1xuICAgIHRoaXMuY29udmV5b3JPZmZzZXQgPSAwO1xuICAgIHRoaXMubm9kZXMuY2xlYXIoKTtcbiAgICB0aGlzLm5vZGVWaXN1YWxzLmNsZWFyKCk7XG4gICAgdGhpcy5yb290Tm9kZUlkID0gbnVsbDtcbiAgICB0aGlzLm5leHROb2RlSWQgPSAxO1xuICAgIHRoaXMuYWN0aXZlR2FudHJ5Tm9kZUlkID0gbnVsbDtcbiAgICB0aGlzLmFjdGl2ZU9wdGlvbnMgPSBbXTtcbiAgICB0aGlzLmRyYWdnaW5nTm9kZUlkID0gbnVsbDtcbiAgICB0aGlzLnNlbGVjdG9yVmlzaWJsZSA9IGZhbHNlO1xuICAgIHRoaXMubGlmZUljb25zID0gW107XG4gICAgdGhpcy5wcmV2UGFkQnV0dG9ucyA9IFtdO1xuICAgIHRoaXMuaXNDb2Fyc2VQb2ludGVyID1cbiAgICAgIHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmXG4gICAgICB0eXBlb2Ygd2luZG93Lm1hdGNoTWVkaWEgPT09ICdmdW5jdGlvbicgJiZcbiAgICAgIHdpbmRvdy5tYXRjaE1lZGlhKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuTCA9IHRoaXMuY29tcHV0ZUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzYXdtaWxsX2JnJykuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBXb3JrYmVuY2ggbWF0IGZvciB0aGUgRmFjdG9yIFRyZWVcbiAgICB0aGlzLndvcmtiZW5jaEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcblxuICAgIC8vIENvbnZleW9yIGJlbHQgZ3JhcGhpY3MgJiBuZXh0IHByZXZpZXdcbiAgICB0aGlzLmNvbnZleW9yR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcbiAgICB0aGlzLm5leHRRdWV1ZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZkZjllJyxcbiAgICAgICAgc3Ryb2tlOiAnIzI0MTIwOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCg1KTtcblxuICAgIHRoaXMubmV4dExvZ1ByZXZpZXcgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5uZXh0TG9nUHJldmlld0ltZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdsb2dfY29tcG9zaXRlJykuc2V0U2NhbGUoMC4xOCk7XG4gICAgdGhpcy5uZXh0TG9nUHJldmlld1R4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgtNiwgNSwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjZkZicsXG4gICAgICAgIHN0cm9rZTogJyMyNDEyMDgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNCwgeTogMiB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLm5leHRMb2dQcmV2aWV3LmFkZChbdGhpcy5uZXh0TG9nUHJldmlld0ltZywgdGhpcy5uZXh0TG9nUHJldmlld1R4dF0pO1xuXG4gICAgY29uc3QgdGFnU3R5bGU6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgY29sb3I6ICcjZjVkZmMwJyxcbiAgICAgIGJhY2tncm91bmRDb2xvcjogJyMyNDEzMDljYycsXG4gICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICB9O1xuICAgIHRoaXMuZ2FudHJ5VGFnID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnVFdJTi1CTEFERSBTQVcnLCB0YWdTdHlsZSkuc2V0T3JpZ2luKDAuNSkuc2V0RGVwdGgoOSk7XG4gICAgdGhpcy5sZXZlclRhZyA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1NURUFNIExFVkVSJywgdGFnU3R5bGUpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDkpO1xuICAgIHRoaXMuYmluVGFnID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnUFJJTUUgQklOJywgdGFnU3R5bGUpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDkpO1xuXG4gICAgLy8gVHdpbi1CbGFkZSBTcGxpdHRlciBHYW50cnlcbiAgICB0aGlzLmJsYWRlTCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzYXdibGFkZScpLnNldERlcHRoKDQpO1xuICAgIHRoaXMuYmxhZGVSID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3Nhd2JsYWRlJykuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5nYW50cnlJbWcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZ2FudHJ5X3NwbGl0dGVyJykuc2V0RGVwdGgoNik7XG4gICAgdGhpcy5nYW50cnlEcm9wSGlnaGxpZ2h0ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg3KTtcblxuICAgIC8vIEFjdGl2ZSBsb2cgc2hvd24gaW5zaWRlIGdhbnRyeSBzbG90XG4gICAgdGhpcy5nYW50cnlMb2dQcmV2aWV3ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDgpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZ2FudHJ5TG9nSW1nID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2xvZ19jb21wb3NpdGUnKS5zZXRTY2FsZSgwLjI0KTtcbiAgICB0aGlzLmdhbnRyeUxvZ1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoLTEwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmNmRmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzI2MTIwNycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5nYW50cnlMb2dQcmV2aWV3LmFkZChbdGhpcy5nYW50cnlMb2dJbWcsIHRoaXMuZ2FudHJ5TG9nVGV4dF0pO1xuXG4gICAgLy8gU3RlYW0tVmVudCBSZXNldCBMZXZlclxuICAgIHRoaXMubGV2ZXJJbWcgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdyZXNldF9sZXZlcicpXG4gICAgICAuc2V0RGVwdGgoNilcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5sZXZlckltZy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBzYXdtaWxsQXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIGlmICh0aGlzLmphbW1lZCAmJiAhdGhpcy5nYW1lT3Zlcikge1xuICAgICAgICB0aGlzLnB1bGxSZXNldExldmVyKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICAvLyBQbGF5IGEgcGxheWZ1bCBzdGVhbSBwdWZmIHdoZW4gcHVsbGVkIHdoaWxlIHVuamFtbWVkXG4gICAgICAgIHRoaXMucGxheVN0ZWFtUHVmZigpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5sZXZlclByb21wdCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxNikuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5sZXZlclByb21wdEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmxldmVyUHJvbXB0QmcuZmlsbFN0eWxlKDB4YzkyYTJhLCAwLjk2KTtcbiAgICB0aGlzLmxldmVyUHJvbXB0QmcuZmlsbFJvdW5kZWRSZWN0KC03NiwgLTIwLCAxNTIsIDQwLCAxMCk7XG4gICAgdGhpcy5sZXZlclByb21wdEJnLmxpbmVTdHlsZSgzLCAweGZmZDQzYiwgMSk7XG4gICAgdGhpcy5sZXZlclByb21wdEJnLnN0cm9rZVJvdW5kZWRSZWN0KC03NiwgLTIwLCAxNTIsIDQwLCAxMCk7XG4gICAgdGhpcy5sZXZlclByb21wdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1BVTEwgTEVWRVIhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzRhMGMwYycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5sZXZlclByb21wdC5hZGQoW3RoaXMubGV2ZXJQcm9tcHRCZywgdGhpcy5sZXZlclByb21wdFRleHRdKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5sZXZlclByb21wdCxcbiAgICAgIHNjYWxlWDogMS4wOCxcbiAgICAgIHNjYWxlWTogMS4wOCxcbiAgICAgIGR1cmF0aW9uOiAzODAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIGVhc2U6ICdTaW5lLmVhc2VJbk91dCcsXG4gICAgfSk7XG5cbiAgICAvLyBQcmltZSBDb2xsZWN0aW9uIEJpblxuICAgIHRoaXMuYmluSW1nID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3ByaW1lX2JpbicpLnNldERlcHRoKDYpO1xuICAgIHRoaXMuYmluSGlnaGxpZ2h0ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg3KTtcbiAgICB0aGlzLmJpbkNvdW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjJweCcsXG4gICAgICAgIGNvbG9yOiAnI2I4ZmZkNicsXG4gICAgICAgIHN0cm9rZTogJyMwZDM2MjAnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoOCk7XG5cbiAgICAvLyBGYWN0b3IgVHJlZSBCcmFuY2ggTGluZXNcbiAgICB0aGlzLmJyYW5jaEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoOSk7XG5cbiAgICAvLyBQYXJ0aWNsZXNcbiAgICB0aGlzLnNhd2R1c3RFbWl0dGVyID0gdGhpcy5hZGRcbiAgICAgIC5wYXJ0aWNsZXMoMCwgMCwgJ3Nhd2R1c3RfcCcsIHtcbiAgICAgICAgc3BlZWQ6IHsgbWluOiA2NSwgbWF4OiAyMzAgfSxcbiAgICAgICAgYW5nbGU6IHsgbWluOiAwLCBtYXg6IDM2MCB9LFxuICAgICAgICBzY2FsZTogeyBzdGFydDogMS4wLCBlbmQ6IDAuMTUgfSxcbiAgICAgICAgYWxwaGE6IHsgc3RhcnQ6IDAuOTUsIGVuZDogMCB9LFxuICAgICAgICBncmF2aXR5WTogMjYwLFxuICAgICAgICByb3RhdGU6IHsgbWluOiAwLCBtYXg6IDM2MCB9LFxuICAgICAgICBsaWZlc3BhbjogeyBtaW46IDQ1MCwgbWF4OiA5MDAgfSxcbiAgICAgICAgZW1pdHRpbmc6IGZhbHNlLFxuICAgICAgfSlcbiAgICAgIC5zZXREZXB0aCgyMik7XG5cbiAgICB0aGlzLnNwYXJrRW1pdHRlciA9IHRoaXMuYWRkXG4gICAgICAucGFydGljbGVzKDAsIDAsICdzcGFya19wJywge1xuICAgICAgICBzcGVlZDogeyBtaW46IDkwLCBtYXg6IDI4MCB9LFxuICAgICAgICBhbmdsZTogeyBtaW46IDAsIG1heDogMzYwIH0sXG4gICAgICAgIHNjYWxlOiB7IHN0YXJ0OiAxLjEsIGVuZDogMC4xIH0sXG4gICAgICAgIGFscGhhOiB7IHN0YXJ0OiAxLCBlbmQ6IDAgfSxcbiAgICAgICAgZ3Jhdml0eVk6IDE2MCxcbiAgICAgICAgbGlmZXNwYW46IHsgbWluOiAzNTAsIG1heDogNzUwIH0sXG4gICAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICAgIH0pXG4gICAgICAuc2V0RGVwdGgoMjMpO1xuXG4gICAgdGhpcy5zdGVhbUVtaXR0ZXIgPSB0aGlzLmFkZFxuICAgICAgLnBhcnRpY2xlcygwLCAwLCAnc3RlYW1fcCcsIHtcbiAgICAgICAgc3BlZWRYOiB7IG1pbjogLTU1LCBtYXg6IDU1IH0sXG4gICAgICAgIHNwZWVkWTogeyBtaW46IC0xNjAsIG1heDogLTY1IH0sXG4gICAgICAgIHNjYWxlOiB7IHN0YXJ0OiAwLjUsIGVuZDogMS43NSB9LFxuICAgICAgICBhbHBoYTogeyBzdGFydDogMC43OCwgZW5kOiAwIH0sXG4gICAgICAgIGxpZmVzcGFuOiB7IG1pbjogNTUwLCBtYXg6IDk1MCB9LFxuICAgICAgICBlbWl0dGluZzogZmFsc2UsXG4gICAgICB9KVxuICAgICAgLnNldERlcHRoKDI0KTtcblxuICAgIC8vIEhVRCAmIEZvb3RlclxuICAgIHRoaXMuYnVpbGRIVUQoKTtcbiAgICB0aGlzLmJ1aWxkRm9vdGVyKCk7XG4gICAgdGhpcy5idWlsZEJhbm5lcigpO1xuICAgIHRoaXMuYnVpbGRTZWxlY3RvckNvbnRhaW5lcigpO1xuICAgIHRoaXMuYnVpbGRIZWxwTW9kYWwoKTtcbiAgICB0aGlzLmJ1aWxkR2FtZU92ZXJNb2RhbCgpO1xuXG4gICAgLy8gUG9pbnRlciBkcmFnIGhhbmRsZXJzXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCB0aGlzLm9uUG9pbnRlck1vdmUsIHRoaXMpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIHRoaXMub25Qb2ludGVyVXAsIHRoaXMpO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgY29uc3Qgb25LZXlEb3duID0gKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAodGhpcy5nYW1lT3Zlcikge1xuICAgICAgICBpZiAoZXYuY29kZSA9PT0gJ0VudGVyJyB8fCBldi5jb2RlID09PSAnU3BhY2UnKSB7XG4gICAgICAgICAgdGhpcy5zY2VuZS5yZXN0YXJ0KCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGV2LmNvZGUgPT09ICdLZXlNJykge1xuICAgICAgICB0aGlzLmhhbmRsZU11dGVUb2dnbGUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGV2LmNvZGUgPT09ICdLZXlIJyB8fCBldi5jb2RlID09PSAnRXNjYXBlJykge1xuICAgICAgICBpZiAodGhpcy5oZWxwT3Blbikge1xuICAgICAgICAgIHRoaXMudG9nZ2xlSGVscChmYWxzZSk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5zZWxlY3RvclZpc2libGUgJiYgZXYuY29kZSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgICB0aGlzLmNhbmNlbEdhbnRyeVNlbGVjdGlvbigpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmphbW1lZCAmJiAoZXYuY29kZSA9PT0gJ1NwYWNlJyB8fCBldi5jb2RlID09PSAnS2V5UicgfHwgZXYuY29kZSA9PT0gJ0VudGVyJykpIHtcbiAgICAgICAgdGhpcy5wdWxsUmVzZXRMZXZlcigpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zZWxlY3RvclZpc2libGUgJiYgIXRoaXMuamFtbWVkKSB7XG4gICAgICAgIGlmIChldi5jb2RlID09PSAnRGlnaXQxJykgdGhpcy5jaG9vc2VGYWN0b3JPcHRpb24oMCk7XG4gICAgICAgIGVsc2UgaWYgKGV2LmNvZGUgPT09ICdEaWdpdDInKSB0aGlzLmNob29zZUZhY3Rvck9wdGlvbigxKTtcbiAgICAgICAgZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0RpZ2l0MycpIHRoaXMuY2hvb3NlRmFjdG9yT3B0aW9uKDIpO1xuICAgICAgICBlbHNlIGlmIChldi5jb2RlID09PSAnRGlnaXQ0JykgdGhpcy5jaG9vc2VGYWN0b3JPcHRpb24oMyk7XG4gICAgICB9XG4gICAgfTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bicsIG9uS2V5RG93bik7XG5cbiAgICBjb25zdCBvblJlc2l6ZSA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5MID0gdGhpcy5jb21wdXRlTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgICAgdGhpcy5hcHBseUxheW91dCgpO1xuICAgICAgdGhpcy5sYXlvdXRBbmREcmF3VHJlZSgpO1xuICAgICAgaWYgKHRoaXMuc2VsZWN0b3JWaXNpYmxlKSB0aGlzLnJlYnVpbGRGYWN0b3JTZWxlY3RvclVJKCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCBvblJlc2l6ZSk7XG4gICAgICB0aGlzLmlucHV0Lm9mZigncG9pbnRlcm1vdmUnLCB0aGlzLm9uUG9pbnRlck1vdmUsIHRoaXMpO1xuICAgICAgdGhpcy5pbnB1dC5vZmYoJ3BvaW50ZXJ1cCcsIHRoaXMub25Qb2ludGVyVXAsIHRoaXMpO1xuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub2ZmKCdrZXlkb3duJywgb25LZXlEb3duKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcbiAgICB0aGlzLnNwYXduQ3VycmVudExvZyhmYWxzZSk7XG4gICAgdGhpcy51cGRhdGVIVUQoKTtcbiAgICB0aGlzLnJlZ2lzdGVyR2FtZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjb21wdXRlTGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogTGF5b3V0TWV0cmljcyB7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0ODAgfHwgdyA8IDcyMDtcbiAgICBjb25zdCBodWRIID0gY29tcGFjdCA/IDQ0IDogNTY7XG4gICAgY29uc3QgZm9vdGVySCA9IGNvbXBhY3QgPyAzMCA6IDM2O1xuICAgIGNvbnN0IGRlY2tIID0gTWF0aC5tYXgoOTYsIE1hdGgubWluKDE4MCwgKGggLSBodWRIIC0gZm9vdGVySCkgKiAwLjMxKSk7XG4gICAgY29uc3QgZGVja1kgPSBodWRIICsgZGVja0ggKiAwLjU0O1xuXG4gICAgY29uc3QgZ2FudHJ5U2NhbGUgPSBNYXRoLm1pbihkZWNrSCAvIDM0MCwgdyAvIDIxMDApICogMC45MjtcbiAgICBjb25zdCBsZXZlclNjYWxlID0gZ2FudHJ5U2NhbGUgKiAwLjcyO1xuICAgIGNvbnN0IGJpblNjYWxlID0gZ2FudHJ5U2NhbGUgKiAwLjg4O1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHcsXG4gICAgICBoLFxuICAgICAgY29tcGFjdCxcbiAgICAgIGh1ZEgsXG4gICAgICBmb290ZXJILFxuICAgICAgZGVja1ksXG4gICAgICBjb252ZXlvclg6IHcgKiAwLjE0LFxuICAgICAgY29udmV5b3JXOiB3ICogMC4yNSxcbiAgICAgIGdhbnRyeVg6IHcgKiAwLjQ4LFxuICAgICAgZ2FudHJ5WTogZGVja1ksXG4gICAgICBnYW50cnlTY2FsZTogTWF0aC5tYXgoMC4yNCwgTWF0aC5taW4oMC40NiwgZ2FudHJ5U2NhbGUpKSxcbiAgICAgIGxldmVyWDogdyAqIDAuNjgsXG4gICAgICBsZXZlclk6IGRlY2tZICsgNixcbiAgICAgIGxldmVyU2NhbGU6IE1hdGgubWF4KDAuMTgsIE1hdGgubWluKDAuMzYsIGxldmVyU2NhbGUpKSxcbiAgICAgIGJpblg6IHcgKiAwLjg3LFxuICAgICAgYmluWTogZGVja1kgKyA0LFxuICAgICAgYmluU2NhbGU6IE1hdGgubWF4KDAuMjIsIE1hdGgubWluKDAuNDIsIGJpblNjYWxlKSksXG4gICAgICB0cmVlVG9wWTogaHVkSCArIGRlY2tIICsgKGNvbXBhY3QgPyAxMiA6IDE4KSxcbiAgICAgIHRyZWVCb3R0b21ZOiBoIC0gZm9vdGVySCAtIChjb21wYWN0ID8gMTAgOiAxNCksXG4gICAgICB0cmVlTGVmdFg6IE1hdGgubWF4KDI0LCB3ICogMC4wNSksXG4gICAgICB0cmVlUmlnaHRYOiBNYXRoLm1pbih3IC0gMjQsIHcgKiAwLjk1KSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEhVRCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzMCk7XG5cbiAgICB0aGlzLnNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0NPUkUgMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZGY5ZScsXG4gICAgICAgIHN0cm9rZTogJyMyNDEyMDgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMzEpO1xuXG4gICAgdGhpcy5jb21ib1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ3gxJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjODBmNWI1JyxcbiAgICAgICAgc3Ryb2tlOiAnIzBlMzYyMCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgzMSk7XG5cbiAgICB0aGlzLnNoaWZ0VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0hJRlQgMSBcdTIwMjIgTE9HIDEvNScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZjVlNGNhJyxcbiAgICAgICAgc3Ryb2tlOiAnIzFlMTAwOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDMxKTtcblxuICAgIHRoaXMuc2hpZnRCYXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMxKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5tYXhMaXZlczsgaSsrKSB7XG4gICAgICBjb25zdCBpY29uID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3Nhd2JsYWRlJykuc2V0RGVwdGgoMzEpO1xuICAgICAgdGhpcy5saWZlSWNvbnMucHVzaChpY29uKTtcbiAgICB9XG5cbiAgICAvLyBIZWxwIGJ1dHRvbiAoNDR4NDQgdGFwIHRhcmdldClcbiAgICB0aGlzLmhlbHBCdG4gPSB0aGlzLmNyZWF0ZUh1ZEJ1dHRvbignPycsICgpID0+IHtcbiAgICAgIHNhd21pbGxBdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgc2F3bWlsbEF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy50b2dnbGVIZWxwKCF0aGlzLmhlbHBPcGVuKTtcbiAgICB9KTtcblxuICAgIC8vIE11dGUgYnV0dG9uICg0NHg0NCB0YXAgdGFyZ2V0KVxuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMuY3JlYXRlSHVkQnV0dG9uKHNhd21pbGxBdWRpby5pc011dGVkKCkgPyAnT0ZGJyA6ICdTRlgnLCAoKSA9PiB7XG4gICAgICB0aGlzLmhhbmRsZU11dGVUb2dnbGUoKTtcbiAgICB9KTtcbiAgICB0aGlzLm11dGVMYWJlbCA9IHRoaXMubXV0ZUJ0bi5nZXRBdCgxKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSHVkQnV0dG9uKGxhYmVsOiBzdHJpbmcsIG9uQ2xpY2s6ICgpID0+IHZvaWQpOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDMyKTtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmcuZmlsbFN0eWxlKDB4M2IyMjEzLCAwLjk1KTtcbiAgICBiZy5maWxsUm91bmRlZFJlY3QoLTIyLCAtMTgsIDQ0LCAzNiwgOSk7XG4gICAgYmcubGluZVN0eWxlKDIsIDB4Yzc4OTQ2LCAxKTtcbiAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtMjIsIC0xOCwgNDQsIDM2LCA5KTtcblxuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGxhYmVsLmxlbmd0aCA+IDEgPyAnMTRweCcgOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZGY5ZScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgYy5hZGQoW2JnLCB0eHRdKTtcbiAgICBjLnNldFNpemUoNDQsIDQ0KTtcbiAgICBjLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjLm9uKCdwb2ludGVyZG93bicsIG9uQ2xpY2spO1xuICAgIHJldHVybiBjO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVNdXRlVG9nZ2xlKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gc2F3bWlsbEF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICBpZiAoIW11dGVkKSBzYXdtaWxsQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgaWYgKHRoaXMubXV0ZUxhYmVsKSB7XG4gICAgICB0aGlzLm11dGVMYWJlbC5zZXRUZXh0KG11dGVkID8gJ09GRicgOiAnU0ZYJyk7XG4gICAgICB0aGlzLm11dGVMYWJlbC5zZXRDb2xvcihtdXRlZCA/ICcjZmY4ZjhmJyA6ICcjZmZkZjllJyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEZvb3RlcigpOiB2b2lkIHtcbiAgICB0aGlzLmZvb3RlckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzMCk7XG4gICAgdGhpcy5mb290ZXJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y3ZTZjYycsXG4gICAgICAgIHN0cm9rZTogJyMxZDBmMDcnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoMzEpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEJhbm5lcigpOiB2b2lkIHtcbiAgICB0aGlzLmJhbm5lckNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg0Mikuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5iYW5uZXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5iYW5uZXJUaXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTEsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI4cHgnLFxuICAgICAgICBjb2xvcjogJyNhOGZmY2UnLFxuICAgICAgICBzdHJva2U6ICcjMGUzNjIwJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmJhbm5lclN1YiA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAxNywgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlZmNjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5iYW5uZXJDb250YWluZXIuYWRkKFt0aGlzLmJhbm5lckJnLCB0aGlzLmJhbm5lclRpdGxlLCB0aGlzLmJhbm5lclN1Yl0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFNlbGVjdG9yQ29udGFpbmVyKCk6IHZvaWQge1xuICAgIHRoaXMuc2VsZWN0b3JDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMzgpLnNldFZpc2libGUoZmFsc2UpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEhlbHBNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmhlbHBNb2RhbCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg1MCkuc2V0VmlzaWJsZShmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZUhlbHAoc2hvdzogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuaGVscE9wZW4gPSBzaG93O1xuICAgIHRoaXMuaGVscE1vZGFsLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLmhlbHBNb2RhbC5zZXRWaXNpYmxlKHNob3cpO1xuICAgIGlmICghc2hvdykgcmV0dXJuO1xuXG4gICAgY29uc3QgeyB3LCBoLCBjb21wYWN0IH0gPSB0aGlzLkw7XG4gICAgY29uc3QgZGltbWVyID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUodyAvIDIsIGggLyAyLCB3LCBoLCAweDBlMDcwMywgMC43MilcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSgpO1xuICAgIGRpbW1lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB0aGlzLnRvZ2dsZUhlbHAoZmFsc2UpKTtcblxuICAgIGNvbnN0IHB3ID0gTWF0aC5taW4oNTQwLCB3IC0gMzYpO1xuICAgIGNvbnN0IHBoID0gTWF0aC5taW4oMzEwLCBoIC0gNDQpO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmQuZmlsbFN0eWxlKDB4MmIxODBjLCAwLjk4KTtcbiAgICBjYXJkLmZpbGxSb3VuZGVkUmVjdCh3IC8gMiAtIHB3IC8gMiwgaCAvIDIgLSBwaCAvIDIsIHB3LCBwaCwgMTgpO1xuICAgIGNhcmQubGluZVN0eWxlKDQsIDB4Yzc4OTQ2LCAxKTtcbiAgICBjYXJkLnN0cm9rZVJvdW5kZWRSZWN0KHcgLyAyIC0gcHcgLyAyLCBoIC8gMiAtIHBoIC8gMiwgcHcsIHBoLCAxOCk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3IC8gMiwgaCAvIDIgLSBwaCAvIDIgKyAzMCwgJ0hPVyBUTyBSVU4gVEhFIFNBV01JTEwnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcyMnB4JyA6ICcyNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZkZjllJyxcbiAgICAgICAgc3Ryb2tlOiAnIzI0MTIwOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBib2R5ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICB3IC8gMixcbiAgICAgICAgaCAvIDIgLSA0LFxuICAgICAgICBbXG4gICAgICAgICAgJzEuIERyYWcgb3IgdGFwIGFueSBsb2cgaW50byB0aGUgVHdpbi1CbGFkZSBTYXcgR2FudHJ5LicsXG4gICAgICAgICAgJzIuIENvbXBvc2l0ZSBsb2dzIG9wZW4gNCBmYWN0b3IgcGFpcnMgXHUyMDE0IHBpY2sgb25lIHRoYXQnLFxuICAgICAgICAgICcgICAgbXVsdGlwbGllcyB0byB0aGUgbG9nIG51bWJlciB0byBzcGxpdCB0aGUgZmFjdG9yIHRyZWUhJyxcbiAgICAgICAgICAnMy4gUHJpbWUgbG9ncyBjYW5ub3QgYmUgc3BsaXQgXHUyMDE0IHRoZXkgc3BhcmsgZW1lcmFsZCBvbiB0aGUnLFxuICAgICAgICAgICcgICAgc2F3YmxhZGUgYW5kIGxvY2sgaW50byB0aGUgUHJpbWUgQ29sbGVjdGlvbiBCaW4uJyxcbiAgICAgICAgICAnNC4gV3JvbmcgZmFjdG9yIHBhaXJzIGphbSB0aGUgc2F3ISBQdWxsIHRoZSByZWQgU3RlYW0gTGV2ZXInLFxuICAgICAgICAgICcgICAgdG8gY2xlYXIgdGhlIGphbS4gQ2xlYW4gc3RyZWFrcyBidWlsZCB1cCB0byBhIDN4IHNjb3JlIScsXG4gICAgICAgIF0uam9pbignXFxuJyksXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2Y1ZTRjYScsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IGNvbXBhY3QgPyAzIDogNixcbiAgICAgICAgICBhbGlnbjogJ2xlZnQnLFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBjbG9zZUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcih3IC8gMiwgaCAvIDIgKyBwaCAvIDIgLSAzNCk7XG4gICAgY29uc3QgY0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjQmcuZmlsbFN0eWxlKDB4MWM5NjU4LCAxKTtcbiAgICBjQmcuZmlsbFJvdW5kZWRSZWN0KC03MiwgLTIwLCAxNDQsIDQwLCAxMCk7XG4gICAgY0JnLmxpbmVTdHlsZSgyLCAweDZiZmZiMywgMSk7XG4gICAgY0JnLnN0cm9rZVJvdW5kZWRSZWN0KC03MiwgLTIwLCAxNDQsIDQwLCAxMCk7XG4gICAgY29uc3QgY1R4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnR09UIElUIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNsb3NlQnRuLmFkZChbY0JnLCBjVHh0XSk7XG4gICAgY2xvc2VCdG4uc2V0U2l6ZSgxNDQsIDQ0KTtcbiAgICBjbG9zZUJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgY2xvc2VCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgc2F3bWlsbEF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgdGhpcy50b2dnbGVIZWxwKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaGVscE1vZGFsLmFkZChbZGltbWVyLCBjYXJkLCB0aXRsZSwgYm9keSwgY2xvc2VCdG5dKTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRHYW1lT3Zlck1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuZ2FtZU92ZXJNb2RhbCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg1NSkuc2V0VmlzaWJsZShmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIHNob3dHYW1lT3Zlck1vZGFsKCk6IHZvaWQge1xuICAgIHRoaXMuZ2FtZU92ZXIgPSB0cnVlO1xuICAgIHRoaXMuc2VsZWN0b3JDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zZWxlY3RvclZpc2libGUgPSBmYWxzZTtcbiAgICByZWNvcmRQcm9ncmVzcyh0aGlzLnNjb3JlLCB0aGlzLnNoaWZ0TnVtYmVyLCAwKTtcbiAgICBjb25zdCBzYXZlID0gZ2V0U2F2ZURhdGEoKTtcblxuICAgIHRoaXMuZ2FtZU92ZXJNb2RhbC5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5nYW1lT3Zlck1vZGFsLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICBjb25zdCB7IHcsIGgsIGNvbXBhY3QgfSA9IHRoaXMuTDtcbiAgICBjb25zdCBkaW1tZXIgPSB0aGlzLmFkZC5yZWN0YW5nbGUodyAvIDIsIGggLyAyLCB3LCBoLCAweDEwMDgwNCwgMC43OCkuc2V0SW50ZXJhY3RpdmUoKTtcblxuICAgIGNvbnN0IHB3ID0gTWF0aC5taW4oNDYwLCB3IC0gMzYpO1xuICAgIGNvbnN0IHBoID0gTWF0aC5taW4oMzAwLCBoIC0gNDApO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmQuZmlsbFN0eWxlKDB4MmExNzBjLCAwLjk4KTtcbiAgICBjYXJkLmZpbGxSb3VuZGVkUmVjdCh3IC8gMiAtIHB3IC8gMiwgaCAvIDIgLSBwaCAvIDIsIHB3LCBwaCwgMTgpO1xuICAgIGNhcmQubGluZVN0eWxlKDQsIDB4ZDk0ODQ4LCAxKTtcbiAgICBjYXJkLnN0cm9rZVJvdW5kZWRSZWN0KHcgLyAyIC0gcHcgLyAyLCBoIC8gMiAtIHBoIC8gMiwgcHcsIHBoLCAxOCk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3IC8gMiwgaCAvIDIgLSBwaCAvIDIgKyAzOCwgJ1NBV1MgV09STiBPVVQhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMzBweCcgOiAnMzhweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmOTQ5NCcsXG4gICAgICAgIHN0cm9rZTogJyMyYzBiMGInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3RhdHMgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIHcgLyAyLFxuICAgICAgICBoIC8gMiAtIDQsXG4gICAgICAgIFtcbiAgICAgICAgICBgRmluYWwgU2NvcmU6ICR7dGhpcy5zY29yZX0gICAoQmVzdDogJHtzYXZlLmJlc3RTY29yZX0pYCxcbiAgICAgICAgICBgU2hpZnQgUmVhY2hlZDogJHt0aGlzLnNoaWZ0TnVtYmVyfSAgXHUyMDIyICBUcmVlcyBDbGVhcmVkOiAke3RoaXMudHJlZXNDb21wbGV0ZWR9YCxcbiAgICAgICAgICBgUHJpbWVzIFN0YW1wZWQ6ICR7dGhpcy5wcmltZXNDb2xsZWN0ZWRJblNoaWZ0fWAsXG4gICAgICAgIF0uam9pbignXFxuJyksXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE1cHgnIDogJzE3cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2Y1ZTRjYScsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA4LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCByZXRyeUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcih3IC8gMiwgaCAvIDIgKyBwaCAvIDIgLSA0Mik7XG4gICAgY29uc3QgckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICByQmcuZmlsbFN0eWxlKDB4MWM5NjU4LCAxKTtcbiAgICByQmcuZmlsbFJvdW5kZWRSZWN0KC0xMDUsIC0yNCwgMjEwLCA0OCwgMTIpO1xuICAgIHJCZy5saW5lU3R5bGUoMywgMHg2YmZmYjMsIDEpO1xuICAgIHJCZy5zdHJva2VSb3VuZGVkUmVjdCgtMTA1LCAtMjQsIDIxMCwgNDgsIDEyKTtcbiAgICBjb25zdCByVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdQTEFZIEFHQUlOJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzBlMzYyMCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgcmV0cnlCdG4uYWRkKFtyQmcsIHJUeHRdKTtcbiAgICByZXRyeUJ0bi5zZXRTaXplKDIxMCwgNDgpO1xuICAgIHJldHJ5QnRuLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICByZXRyeUJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBzYXdtaWxsQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLnNjZW5lLnJlc3RhcnQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuZ2FtZU92ZXJNb2RhbC5hZGQoW2RpbW1lciwgY2FyZCwgdGl0bGUsIHN0YXRzLCByZXRyeUJ0bl0pO1xuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHsgdywgaCwgY29tcGFjdCwgaHVkSCwgZm9vdGVySCwgZ2FudHJ5WCwgZ2FudHJ5WSwgZ2FudHJ5U2NhbGUsIGxldmVyWCwgbGV2ZXJZLCBsZXZlclNjYWxlLCBiaW5YLCBiaW5ZLCBiaW5TY2FsZSB9ID0gdGhpcy5MO1xuXG4gICAgLy8gQmFja2dyb3VuZCBjb3ZlclxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIFdvcmtiZW5jaCBtYXQgZm9yIGZhY3RvciB0cmVlXG4gICAgdGhpcy53b3JrYmVuY2hCZy5jbGVhcigpO1xuICAgIGNvbnN0IHBhZFggPSBNYXRoLm1heCgxNCwgdyAqIDAuMDI1KTtcbiAgICBjb25zdCBtYXRYID0gcGFkWDtcbiAgICBjb25zdCBtYXRZID0gdGhpcy5MLnRyZWVUb3BZIC0gODtcbiAgICBjb25zdCBtYXRXID0gdyAtIHBhZFggKiAyO1xuICAgIGNvbnN0IG1hdEggPSB0aGlzLkwudHJlZUJvdHRvbVkgLSBtYXRZICsgODtcbiAgICB0aGlzLndvcmtiZW5jaEJnLmZpbGxTdHlsZSgweDFlMTEwOCwgMC43Mik7XG4gICAgdGhpcy53b3JrYmVuY2hCZy5maWxsUm91bmRlZFJlY3QobWF0WCwgbWF0WSwgbWF0VywgbWF0SCwgMTYpO1xuICAgIHRoaXMud29ya2JlbmNoQmcubGluZVN0eWxlKDMsIDB4OWM2NjM1LCAwLjg1KTtcbiAgICB0aGlzLndvcmtiZW5jaEJnLnN0cm9rZVJvdW5kZWRSZWN0KG1hdFgsIG1hdFksIG1hdFcsIG1hdEgsIDE2KTtcblxuICAgIC8vIEdhbnRyeSAmIHR3aW4gc2F3YmxhZGVzXG4gICAgdGhpcy5nYW50cnlJbWcuc2V0UG9zaXRpb24oZ2FudHJ5WCwgZ2FudHJ5WSkuc2V0U2NhbGUoZ2FudHJ5U2NhbGUpO1xuICAgIHRoaXMuYmxhZGVMLnNldFBvc2l0aW9uKGdhbnRyeVggLSA0MiAqIGdhbnRyeVNjYWxlLCBnYW50cnlZICsgMzQgKiBnYW50cnlTY2FsZSkuc2V0U2NhbGUoZ2FudHJ5U2NhbGUgKiAwLjU2KTtcbiAgICB0aGlzLmJsYWRlUi5zZXRQb3NpdGlvbihnYW50cnlYICsgNDIgKiBnYW50cnlTY2FsZSwgZ2FudHJ5WSArIDM0ICogZ2FudHJ5U2NhbGUpLnNldFNjYWxlKGdhbnRyeVNjYWxlICogMC41Nik7XG4gICAgdGhpcy5nYW50cnlMb2dQcmV2aWV3LnNldFBvc2l0aW9uKGdhbnRyeVgsIGdhbnRyeVkgKyAzNCAqIGdhbnRyeVNjYWxlKS5zZXRTY2FsZShNYXRoLm1heCgwLjcsIGdhbnRyeVNjYWxlICogMi4yKSk7XG5cbiAgICAvLyBSZXNldCBMZXZlclxuICAgIHRoaXMubGV2ZXJJbWcuc2V0UG9zaXRpb24obGV2ZXJYLCBsZXZlclkpLnNldFNjYWxlKGxldmVyU2NhbGUpO1xuICAgIHRoaXMubGV2ZXJQcm9tcHQuc2V0UG9zaXRpb24obGV2ZXJYLCBsZXZlclkgLSAxOTAgKiBsZXZlclNjYWxlIC0gMTYpO1xuXG4gICAgLy8gUHJpbWUgQ29sbGVjdGlvbiBCaW5cbiAgICB0aGlzLmJpbkltZy5zZXRQb3NpdGlvbihiaW5YLCBiaW5ZKS5zZXRTY2FsZShiaW5TY2FsZSk7XG4gICAgdGhpcy5iaW5Db3VudFRleHQuc2V0UG9zaXRpb24oYmluWCwgYmluWSArIDEzMiAqIGJpblNjYWxlKTtcblxuICAgIC8vIFN0YXRpb24gbmFtZXBsYXRlcyBwb3NpdGlvbmVkIG5lYXRseSBhdCB0b3AgZWRnZSBvZiB3b3JrYmVuY2ggbWF0XG4gICAgY29uc3QgdGFnWSA9IHRoaXMuTC50cmVlVG9wWSAtIDg7XG4gICAgdGhpcy5nYW50cnlUYWcuc2V0UG9zaXRpb24oZ2FudHJ5WCwgdGFnWSkuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMHB4JyA6ICcxMnB4Jyk7XG4gICAgdGhpcy5sZXZlclRhZy5zZXRQb3NpdGlvbihsZXZlclgsIHRhZ1kpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcpO1xuICAgIHRoaXMuYmluVGFnLnNldFBvc2l0aW9uKGJpblgsIHRhZ1kpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTBweCcgOiAnMTJweCcpO1xuXG4gICAgLy8gTmV4dCBxdWV1ZSBsYWJlbCBhbmQgbWluaSBsb2cgcmVzdGluZyBvbiB0aGUgY29udmV5b3IgYmVsdFxuICAgIGNvbnN0IGJlbHRZID0gdGhpcy5MLmRlY2tZICsgKGNvbXBhY3QgPyAxMCA6IDE4KTtcbiAgICB0aGlzLm5leHRMb2dQcmV2aWV3XG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5MLmNvbnZleW9yWCwgYmVsdFkgLSAoY29tcGFjdCA/IDE4IDogMjQpKVxuICAgICAgLnNldFNjYWxlKGNvbXBhY3QgPyAwLjc4IDogMS4wKTtcbiAgICB0aGlzLm5leHRRdWV1ZVRleHQuc2V0UG9zaXRpb24odGhpcy5MLmNvbnZleW9yWCwgYmVsdFkgLSAoY29tcGFjdCA/IDQyIDogNTQpKTtcblxuICAgIC8vIFRvcCBIVUQgYmFyXG4gICAgdGhpcy5odWRCZy5jbGVhcigpO1xuICAgIHRoaXMuaHVkQmcuZmlsbFN0eWxlKDB4MjExMjA5LCAwLjkyKTtcbiAgICB0aGlzLmh1ZEJnLmZpbGxSZWN0KDAsIDAsIHcsIGh1ZEgpO1xuICAgIHRoaXMuaHVkQmcubGluZVN0eWxlKDIsIDB4Yjg3YjNkLCAwLjk1KTtcbiAgICB0aGlzLmh1ZEJnLmxpbmVCZXR3ZWVuKDAsIGh1ZEgsIHcsIGh1ZEgpO1xuXG4gICAgY29uc3QgaHVkTWlkWSA9IGh1ZEggLyAyO1xuICAgIHRoaXMuc2NvcmVUZXh0LnNldFBvc2l0aW9uKDE2LCBodWRNaWRZKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE4cHgnIDogJzIzcHgnKTtcbiAgICB0aGlzLmNvbWJvVGV4dC5zZXRQb3NpdGlvbihjb21wYWN0ID8gMTQyIDogMTg1LCBodWRNaWRZKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE3cHgnIDogJzIxcHgnKTtcblxuICAgIHRoaXMuc2hpZnRUZXh0LnNldFBvc2l0aW9uKHcgKiAwLjUsIGh1ZE1pZFkgLSAoY29tcGFjdCA/IDYgOiA4KSkuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4Jyk7XG5cbiAgICAvLyBCdXR0b25zIG9uIGZhciByaWdodFxuICAgIHRoaXMubXV0ZUJ0bi5zZXRQb3NpdGlvbih3IC0gMzAsIGh1ZE1pZFkpO1xuICAgIHRoaXMuaGVscEJ0bi5zZXRQb3NpdGlvbih3IC0gODIsIGh1ZE1pZFkpO1xuXG4gICAgLy8gQmxhZGUgZHVyYWJpbGl0eSBpY29ucyB0byBsZWZ0IG9mIEhlbHAgYnV0dG9uXG4gICAgY29uc3QgaWNvblNjYWxlID0gY29tcGFjdCA/IDAuMSA6IDAuMTM7XG4gICAgY29uc3QgaWNvbkdhcCA9IGNvbXBhY3QgPyAyNiA6IDM0O1xuICAgIGNvbnN0IHJpZ2h0TW9zdExpZmVYID0gdyAtIDEyNjtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMubGlmZUljb25zLmxlbmd0aDsgaSsrKSB7XG4gICAgICB0aGlzLmxpZmVJY29uc1tpXVxuICAgICAgICAuc2V0UG9zaXRpb24ocmlnaHRNb3N0TGlmZVggLSAodGhpcy5tYXhMaXZlcyAtIDEgLSBpKSAqIGljb25HYXAsIGh1ZE1pZFkpXG4gICAgICAgIC5zZXRTY2FsZShpY29uU2NhbGUpO1xuICAgIH1cblxuICAgIC8vIEZvb3RlciBiYXJcbiAgICB0aGlzLmZvb3RlckJnLmNsZWFyKCk7XG4gICAgdGhpcy5mb290ZXJCZy5maWxsU3R5bGUoMHgxYjBmMDcsIDAuOSk7XG4gICAgdGhpcy5mb290ZXJCZy5maWxsUmVjdCgwLCBoIC0gZm9vdGVySCwgdywgZm9vdGVySCk7XG4gICAgdGhpcy5mb290ZXJCZy5saW5lU3R5bGUoMiwgMHg4YTVhMmIsIDAuODUpO1xuICAgIHRoaXMuZm9vdGVyQmcubGluZUJldHdlZW4oMCwgaCAtIGZvb3RlckgsIHcsIGggLSBmb290ZXJIKTtcbiAgICB0aGlzLmZvb3RlclRleHQuc2V0UG9zaXRpb24odyAvIDIsIGggLSBmb290ZXJIIC8gMikuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4Jyk7XG5cbiAgICAvLyBCYW5uZXIgcG9zaXRpb25cbiAgICB0aGlzLmJhbm5lckNvbnRhaW5lci5zZXRQb3NpdGlvbih3IC8gMiwgdGhpcy5MLnRyZWVUb3BZICsgMzQpO1xuXG4gICAgdGhpcy5kcmF3Q29udmV5b3IoKTtcbiAgICB0aGlzLnVwZGF0ZUhVRCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q29udmV5b3IoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMuY29udmV5b3JHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGNvbnN0IHsgY29udmV5b3JXLCBkZWNrWSwgY29tcGFjdCB9ID0gdGhpcy5MO1xuICAgIGNvbnN0IGJlbHRZID0gZGVja1kgKyAoY29tcGFjdCA/IDEwIDogMTgpO1xuICAgIGNvbnN0IGJlbHRIID0gY29tcGFjdCA/IDI0IDogMzI7XG4gICAgY29uc3QgYmVsdFcgPSBNYXRoLm1heCgxMjAsIGNvbnZleW9yVyArIDQwKTtcblxuICAgIC8vIFN0ZWVsIGZyYW1lXG4gICAgZy5maWxsU3R5bGUoMHgyZjJiMjksIDAuOTYpO1xuICAgIGcuZmlsbFJvdW5kZWRSZWN0KC04LCBiZWx0WSAtIGJlbHRIIC8gMiwgYmVsdFcsIGJlbHRILCA4KTtcbiAgICBnLmxpbmVTdHlsZSgzLCAweDcwNjg2MiwgMSk7XG4gICAgZy5zdHJva2VSb3VuZGVkUmVjdCgtOCwgYmVsdFkgLSBiZWx0SCAvIDIsIGJlbHRXLCBiZWx0SCwgOCk7XG5cbiAgICAvLyBBbmltYXRlZCByb2xsZXJzXG4gICAgY29uc3Qgc3BhY2luZyA9IGNvbXBhY3QgPyAyNCA6IDMwO1xuICAgIGNvbnN0IG9mZnNldCA9IHRoaXMuY29udmV5b3JPZmZzZXQgJSBzcGFjaW5nO1xuICAgIGZvciAobGV0IHJ4ID0gb2Zmc2V0OyByeCA8IGJlbHRXIC0gMTQ7IHJ4ICs9IHNwYWNpbmcpIHtcbiAgICAgIGcuZmlsbFN0eWxlKHRoaXMubXVsdGlwbGllciA+PSAzID8gMHg1MmUwOTYgOiAweGI1ODY0YywgMC45NSk7XG4gICAgICBnLmZpbGxDaXJjbGUocngsIGJlbHRZLCBjb21wYWN0ID8gNiA6IDgpO1xuICAgICAgZy5maWxsU3R5bGUoMHgzYTJhMWUsIDEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHJ4LCBiZWx0WSwgY29tcGFjdCA/IDIuNSA6IDMuNSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkN1cnJlbnRMb2coYW5pbWF0ZUZyb21Db252ZXlvciA9IHRydWUpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyVHJlZVZpc3VhbHMoKTtcbiAgICB0aGlzLm5vZGVzLmNsZWFyKCk7XG4gICAgdGhpcy5hY3RpdmVHYW50cnlOb2RlSWQgPSBudWxsO1xuICAgIHRoaXMuYWN0aXZlT3B0aW9ucyA9IFtdO1xuICAgIHRoaXMuc2VsZWN0b3JWaXNpYmxlID0gZmFsc2U7XG4gICAgdGhpcy5zZWxlY3RvckNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmdhbnRyeUxvZ1ByZXZpZXcuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICBjb25zdCB2YWwgPSB0aGlzLnNoaWZ0Q29uZmlnLmxvZ3NbdGhpcy5sb2dJbmRleF07XG4gICAgY29uc3Qgcm9vdDogTG9nTm9kZSA9IHtcbiAgICAgIGlkOiB0aGlzLm5leHROb2RlSWQrKyxcbiAgICAgIHZhbHVlOiB2YWwsXG4gICAgICBpc1ByaW1lOiBpc1ByaW1lKHZhbCksXG4gICAgICBpc0tub3R0eTogaXNLbm90dHlOdW1iZXIodmFsKSxcbiAgICAgIGRlcHRoOiAwLFxuICAgICAgcGFyZW50SWQ6IG51bGwsXG4gICAgICBjaGlsZHJlbklkczogbnVsbCxcbiAgICAgIHN0YXR1czogJ3JlYWR5JyxcbiAgICAgIHg6IHRoaXMuTC53IC8gMixcbiAgICAgIHk6IHRoaXMuTC50cmVlVG9wWSArIDQ2LFxuICAgIH07XG5cbiAgICB0aGlzLm5vZGVzLnNldChyb290LmlkLCByb290KTtcbiAgICB0aGlzLnJvb3ROb2RlSWQgPSByb290LmlkO1xuXG4gICAgdGhpcy5jcmVhdGVOb2RlVmlzdWFsKHJvb3QpO1xuICAgIHRoaXMubGF5b3V0QW5kRHJhd1RyZWUoKTtcblxuICAgIGlmIChhbmltYXRlRnJvbUNvbnZleW9yKSB7XG4gICAgICBjb25zdCB2aXMgPSB0aGlzLm5vZGVWaXN1YWxzLmdldChyb290LmlkKTtcbiAgICAgIGlmICh2aXMpIHtcbiAgICAgICAgY29uc3QgdGFyZ2V0WCA9IHJvb3QueDtcbiAgICAgICAgY29uc3QgdGFyZ2V0WSA9IHJvb3QueTtcbiAgICAgICAgdmlzLmNvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLkwuY29udmV5b3JYIC0gNDAsIHRoaXMuTC5kZWNrWSArIDEwKTtcbiAgICAgICAgdmlzLmNvbnRhaW5lci5zZXRTY2FsZSgwLjc1KTtcbiAgICAgICAgY29uc3QgZHVyID0gTWF0aC5tYXgoMjIwLCA0ODAgLyB0aGlzLmNvbnZleW9yU3BlZWQpO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHZpcy5jb250YWluZXIsXG4gICAgICAgICAgeDogdGFyZ2V0WCxcbiAgICAgICAgICB5OiB0YXJnZXRZLFxuICAgICAgICAgIHNjYWxlWDogMSxcbiAgICAgICAgICBzY2FsZVk6IDEsXG4gICAgICAgICAgZHVyYXRpb246IGR1cixcbiAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICAgIHNhd21pbGxBdWRpby5wbGF5RHJvcCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMudXBkYXRlTmV4dFF1ZXVlTGFiZWwoKTtcbiAgICB0aGlzLnVwZGF0ZUd1aWRhbmNlVGV4dCgpO1xuICAgIHRoaXMudXBkYXRlSFVEKCk7XG4gICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJUcmVlVmlzdWFscygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHZpcyBvZiB0aGlzLm5vZGVWaXN1YWxzLnZhbHVlcygpKSB7XG4gICAgICB2aXMuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5ub2RlVmlzdWFscy5jbGVhcigpO1xuICAgIHRoaXMuYnJhbmNoR2Z4LmNsZWFyKCk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZU5vZGVWaXN1YWwobm9kZTogTG9nTm9kZSk6IExvZ1Zpc3VhbCB7XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKG5vZGUueCwgbm9kZS55KS5zZXREZXB0aCgxMik7XG5cbiAgICBjb25zdCBnbG93UmluZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgdGV4S2V5ID1cbiAgICAgIG5vZGUuc3RhdHVzID09PSAnc3RhbXBlZF9wcmltZSdcbiAgICAgICAgPyAnbG9nX3ByaW1lJ1xuICAgICAgICA6IG5vZGUuaXNLbm90dHlcbiAgICAgICAgICA/ICdsb2dfa25vdHR5J1xuICAgICAgICAgIDogJ2xvZ19jb21wb3NpdGUnO1xuXG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgdGV4S2V5KTtcbiAgICBjb25zdCBsYWJlbE9mZnNldFggPSB0ZXhLZXkgPT09ICdsb2dfY29tcG9zaXRlJyA/IC0xMCA6IDA7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQobGFiZWxPZmZzZXRYLCAwLCBTdHJpbmcobm9kZS52YWx1ZSksIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzBweCcsXG4gICAgICAgIGNvbG9yOiBub2RlLnN0YXR1cyA9PT0gJ3N0YW1wZWRfcHJpbWUnID8gJyNiOGZmZDYnIDogJyNmZmY3ZTQnLFxuICAgICAgICBzdHJva2U6ICcjMjQxMjA4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHN1YkJhZGdlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDI4LCBub2RlLmlzS25vdHR5ID8gJ0tOT1RUWScgOiAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmQ2OGEnLFxuICAgICAgICBzdHJva2U6ICcjMjQxMjA4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW2dsb3dSaW5nLCBzcHJpdGUsIGxhYmVsLCBzdWJCYWRnZV0pO1xuICAgIGNvbnRhaW5lci5zZXRTaXplKDEyMCwgNjIpO1xuICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBzYXdtaWxsQXVkaW8udW5sb2NrQW5kU3RhcnQoKTtcbiAgICAgIGlmICh0aGlzLmdhbWVPdmVyIHx8IHRoaXMuaGVscE9wZW4gfHwgdGhpcy50cmFuc2l0aW9uaW5nVHJlZSkgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMuamFtbWVkKSB7XG4gICAgICAgIHRoaXMubnVkZ2VMZXZlclByb21wdCgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAobm9kZS5zdGF0dXMgIT09ICdyZWFkeScpIHJldHVybjtcbiAgICAgIGlmICh0aGlzLnNlbGVjdG9yVmlzaWJsZSkgcmV0dXJuO1xuXG4gICAgICB0aGlzLmRyYWdnaW5nTm9kZUlkID0gbm9kZS5pZDtcbiAgICAgIHRoaXMuZHJhZ1N0YXJ0UG9zID0geyB4OiBwb2ludGVyLngsIHk6IHBvaW50ZXIueSB9O1xuICAgICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcbiAgICAgIGNvbnRhaW5lci5zZXREZXB0aCgyOCk7XG4gICAgICBzYXdtaWxsQXVkaW8ucGxheVBpY2t1cCgpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogY29udGFpbmVyLFxuICAgICAgICBzY2FsZVg6IDEuMTIsXG4gICAgICAgIHNjYWxlWTogMS4xMixcbiAgICAgICAgZHVyYXRpb246IDEwMCxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5kcmF3RHJvcEhpZ2hsaWdodHModHJ1ZSwgbm9kZS5pc1ByaW1lKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IHZpczogTG9nVmlzdWFsID0geyBjb250YWluZXIsIHNwcml0ZSwgbGFiZWwsIHN1YkJhZGdlLCBnbG93UmluZyB9O1xuICAgIHRoaXMubm9kZVZpc3VhbHMuc2V0KG5vZGUuaWQsIHZpcyk7XG4gICAgcmV0dXJuIHZpcztcbiAgfVxuXG4gIHByaXZhdGUgb25Qb2ludGVyTW92ZShwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmRyYWdnaW5nTm9kZUlkID09PSBudWxsKSByZXR1cm47XG4gICAgY29uc3QgdmlzID0gdGhpcy5ub2RlVmlzdWFscy5nZXQodGhpcy5kcmFnZ2luZ05vZGVJZCk7XG4gICAgaWYgKCF2aXMpIHJldHVybjtcblxuICAgIGNvbnN0IGR4ID0gcG9pbnRlci54IC0gdGhpcy5kcmFnU3RhcnRQb3MueDtcbiAgICBjb25zdCBkeSA9IHBvaW50ZXIueSAtIHRoaXMuZHJhZ1N0YXJ0UG9zLnk7XG4gICAgaWYgKE1hdGguaHlwb3QoZHgsIGR5KSA+IDEwKSB7XG4gICAgICB0aGlzLmRyYWdNb3ZlZCA9IHRydWU7XG4gICAgfVxuICAgIHZpcy5jb250YWluZXIuc2V0UG9zaXRpb24ocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICB9XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJVcChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLmRyYWdnaW5nTm9kZUlkID09PSBudWxsKSByZXR1cm47XG4gICAgY29uc3Qgbm9kZUlkID0gdGhpcy5kcmFnZ2luZ05vZGVJZDtcbiAgICB0aGlzLmRyYWdnaW5nTm9kZUlkID0gbnVsbDtcbiAgICB0aGlzLmRyYXdEcm9wSGlnaGxpZ2h0cyhmYWxzZSwgZmFsc2UpO1xuXG4gICAgY29uc3Qgbm9kZSA9IHRoaXMubm9kZXMuZ2V0KG5vZGVJZCk7XG4gICAgY29uc3QgdmlzID0gdGhpcy5ub2RlVmlzdWFscy5nZXQobm9kZUlkKTtcbiAgICBpZiAoIW5vZGUgfHwgIXZpcykgcmV0dXJuO1xuXG4gICAgdmlzLmNvbnRhaW5lci5zZXREZXB0aCgxMik7XG4gICAgdmlzLmNvbnRhaW5lci5zZXRTY2FsZSgxKTtcblxuICAgIC8vIFRhcC10by1sb2FkIGludG8gZ2FudHJ5IGlmIHVzZXIgdGFwcGVkIHdpdGhvdXQgZHJhZ2dpbmcgZmFyXG4gICAgaWYgKCF0aGlzLmRyYWdNb3ZlZCkge1xuICAgICAgdGhpcy5sb2FkTG9nSW50b0dhbnRyeShub2RlSWQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGRyb3Agb250byBUd2luLUJsYWRlIEdhbnRyeVxuICAgIGNvbnN0IGRpc3RHYW50cnkgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHBvaW50ZXIueCwgcG9pbnRlci55LCB0aGlzLkwuZ2FudHJ5WCwgdGhpcy5MLmdhbnRyeVkgKyAxMik7XG4gICAgaWYgKGRpc3RHYW50cnkgPCBNYXRoLm1heCg5MCwgMjYwICogdGhpcy5MLmdhbnRyeVNjYWxlKSkge1xuICAgICAgdGhpcy5sb2FkTG9nSW50b0dhbnRyeShub2RlSWQpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGRyb3Agb250byBQcmltZSBDb2xsZWN0aW9uIEJpblxuICAgIGNvbnN0IGRpc3RCaW4gPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHBvaW50ZXIueCwgcG9pbnRlci55LCB0aGlzLkwuYmluWCwgdGhpcy5MLmJpblkpO1xuICAgIGlmIChkaXN0QmluIDwgTWF0aC5tYXgoODAsIDI0MCAqIHRoaXMuTC5iaW5TY2FsZSkpIHtcbiAgICAgIGlmIChub2RlLmlzUHJpbWUpIHtcbiAgICAgICAgdGhpcy5zdGFtcFByaW1lTm9kZShub2RlLCB0cnVlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIEJvdW5jZSBiYWNrIHdpdGggZnJpZW5kbHkgaGludFxuICAgICAgICBzYXdtaWxsQXVkaW8ucGxheURyb3AoKTtcbiAgICAgICAgdGhpcy5zaG93UXVpY2tUb2FzdChcbiAgICAgICAgICBgJHtub2RlLnZhbHVlfSBpcyBDb21wb3NpdGUhYCxcbiAgICAgICAgICAnU3BsaXQgaXQgaW4gdGhlIFR3aW4tQmxhZGUgU2F3IGZpcnN0LicsXG4gICAgICAgICAgMHhjNzdkMjhcbiAgICAgICAgKTtcbiAgICAgICAgdGhpcy5zbmFwTm9kZUJhY2sobm9kZSwgdmlzKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBPdGhlcndpc2Ugc25hcCBiYWNrIGNsZWFubHkgdG8gdHJlZSBwb3NpdGlvblxuICAgIHNhd21pbGxBdWRpby5wbGF5RHJvcCgpO1xuICAgIHRoaXMuc25hcE5vZGVCYWNrKG5vZGUsIHZpcyk7XG4gIH1cblxuICBwcml2YXRlIHNuYXBOb2RlQmFjayhub2RlOiBMb2dOb2RlLCB2aXM6IExvZ1Zpc3VhbCk6IHZvaWQge1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB2aXMuY29udGFpbmVyLFxuICAgICAgeDogbm9kZS54LFxuICAgICAgeTogbm9kZS55LFxuICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Ryb3BIaWdobGlnaHRzKGFjdGl2ZTogYm9vbGVhbiwgaXNQcmltZURyYWc6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmdhbnRyeURyb3BIaWdobGlnaHQuY2xlYXIoKTtcbiAgICB0aGlzLmJpbkhpZ2hsaWdodC5jbGVhcigpO1xuICAgIGlmICghYWN0aXZlKSByZXR1cm47XG5cbiAgICBjb25zdCByRyA9IE1hdGgubWF4KDU0LCAxNTUgKiB0aGlzLkwuZ2FudHJ5U2NhbGUpO1xuICAgIHRoaXMuZ2FudHJ5RHJvcEhpZ2hsaWdodC5saW5lU3R5bGUoNCwgMHhmZmRmNmIsIDAuOTUpO1xuICAgIHRoaXMuZ2FudHJ5RHJvcEhpZ2hsaWdodC5zdHJva2VDaXJjbGUodGhpcy5MLmdhbnRyeVgsIHRoaXMuTC5nYW50cnlZICsgMjQgKiB0aGlzLkwuZ2FudHJ5U2NhbGUsIHJHKTtcblxuICAgIGNvbnN0IHJCID0gTWF0aC5tYXgoNDgsIDE0MCAqIHRoaXMuTC5iaW5TY2FsZSk7XG4gICAgdGhpcy5iaW5IaWdobGlnaHQubGluZVN0eWxlKDQsIGlzUHJpbWVEcmFnID8gMHg1ZWZmYTggOiAweGM3ODk0NiwgMC44NSk7XG4gICAgdGhpcy5iaW5IaWdobGlnaHQuc3Ryb2tlQ2lyY2xlKHRoaXMuTC5iaW5YLCB0aGlzLkwuYmluWSwgckIpO1xuICB9XG5cbiAgcHVibGljIGxvYWRMb2dJbnRvR2FudHJ5KG5vZGVJZDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuZ2FtZU92ZXIgfHwgdGhpcy5qYW1tZWQgfHwgdGhpcy50cmFuc2l0aW9uaW5nVHJlZSkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IG5vZGUgPSB0aGlzLm5vZGVzLmdldChub2RlSWQpO1xuICAgIGlmICghbm9kZSB8fCBub2RlLnN0YXR1cyAhPT0gJ3JlYWR5JykgcmV0dXJuIGZhbHNlO1xuXG4gICAgc2F3bWlsbEF1ZGlvLnBsYXlTYXdXaGlyKCk7XG5cbiAgICAvLyBQcmltZSBsb2cgc3BhcmtzIGFnYWluc3QgdGhlIHNhd2JsYWRlIGFuZCBsb2NrcyBpbnRvIHRoZSBwcmltZSBiaW4hXG4gICAgaWYgKG5vZGUuaXNQcmltZSkge1xuICAgICAgdGhpcy5zdGFtcFByaW1lTm9kZShub2RlLCBmYWxzZSk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICAvLyBDb21wb3NpdGUgbG9nIGVudGVycyBnYW50cnkgYW5kIG9wZW5zIEZhY3RvciBQYWlyIFNlbGVjdG9yXG4gICAgbm9kZS5zdGF0dXMgPSAnaW5fZ2FudHJ5JztcbiAgICB0aGlzLmFjdGl2ZUdhbnRyeU5vZGVJZCA9IG5vZGUuaWQ7XG4gICAgdGhpcy5hY3RpdmVPcHRpb25zID0gZ2VuZXJhdGVGYWN0b3JPcHRpb25zKG5vZGUudmFsdWUpO1xuXG4gICAgY29uc3QgdmlzID0gdGhpcy5ub2RlVmlzdWFscy5nZXQobm9kZS5pZCk7XG4gICAgaWYgKHZpcykge1xuICAgICAgdmlzLmNvbnRhaW5lci5zZXRBbHBoYSgwLjM1KTtcbiAgICAgIHZpcy5jb250YWluZXIuc2V0UG9zaXRpb24obm9kZS54LCBub2RlLnkpO1xuICAgIH1cblxuICAgIHRoaXMuZ2FudHJ5TG9nSW1nLnNldFRleHR1cmUobm9kZS5pc0tub3R0eSA/ICdsb2dfa25vdHR5JyA6ICdsb2dfY29tcG9zaXRlJyk7XG4gICAgdGhpcy5nYW50cnlMb2dUZXh0LnNldFRleHQoU3RyaW5nKG5vZGUudmFsdWUpKTtcbiAgICB0aGlzLmdhbnRyeUxvZ1RleHQuc2V0WChub2RlLmlzS25vdHR5ID8gMCA6IC0xMCk7XG4gICAgdGhpcy5nYW50cnlMb2dQcmV2aWV3LnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICB0aGlzLnNlbGVjdG9yVmlzaWJsZSA9IHRydWU7XG4gICAgdGhpcy5yZWJ1aWxkRmFjdG9yU2VsZWN0b3JVSSgpO1xuICAgIHRoaXMudXBkYXRlR3VpZGFuY2VUZXh0KCk7XG4gICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHByaXZhdGUgY2FuY2VsR2FudHJ5U2VsZWN0aW9uKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmFjdGl2ZUdhbnRyeU5vZGVJZCA9PT0gbnVsbCkgcmV0dXJuO1xuICAgIGNvbnN0IG5vZGUgPSB0aGlzLm5vZGVzLmdldCh0aGlzLmFjdGl2ZUdhbnRyeU5vZGVJZCk7XG4gICAgaWYgKG5vZGUgJiYgbm9kZS5zdGF0dXMgPT09ICdpbl9nYW50cnknKSB7XG4gICAgICBub2RlLnN0YXR1cyA9ICdyZWFkeSc7XG4gICAgICBjb25zdCB2aXMgPSB0aGlzLm5vZGVWaXN1YWxzLmdldChub2RlLmlkKTtcbiAgICAgIGlmICh2aXMpIHZpcy5jb250YWluZXIuc2V0QWxwaGEoMSk7XG4gICAgfVxuICAgIHRoaXMuYWN0aXZlR2FudHJ5Tm9kZUlkID0gbnVsbDtcbiAgICB0aGlzLmFjdGl2ZU9wdGlvbnMgPSBbXTtcbiAgICB0aGlzLnNlbGVjdG9yVmlzaWJsZSA9IGZhbHNlO1xuICAgIHRoaXMuc2VsZWN0b3JDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5nYW50cnlMb2dQcmV2aWV3LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMudXBkYXRlR3VpZGFuY2VUZXh0KCk7XG4gICAgdGhpcy5zeW5jSGFuZGxlU3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZEZhY3RvclNlbGVjdG9yVUkoKTogdm9pZCB7XG4gICAgdGhpcy5zZWxlY3RvckNvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgaWYgKCF0aGlzLnNlbGVjdG9yVmlzaWJsZSB8fCB0aGlzLmFjdGl2ZUdhbnRyeU5vZGVJZCA9PT0gbnVsbCkge1xuICAgICAgdGhpcy5zZWxlY3RvckNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgbm9kZSA9IHRoaXMubm9kZXMuZ2V0KHRoaXMuYWN0aXZlR2FudHJ5Tm9kZUlkKTtcbiAgICBpZiAoIW5vZGUpIHJldHVybjtcblxuICAgIHRoaXMuc2VsZWN0b3JDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICBjb25zdCB7IHcsIGgsIGNvbXBhY3QgfSA9IHRoaXMuTDtcblxuICAgIGNvbnN0IHBhbmVsVyA9IE1hdGgubWluKDQ4MCwgdyAtIDMyKTtcbiAgICBjb25zdCBwYW5lbEggPSBjb21wYWN0ID8gMTY4IDogMjEwO1xuICAgIGNvbnN0IGN4ID0gdyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IE1hdGgubWluKGggLSB0aGlzLkwuZm9vdGVySCAtIHBhbmVsSCAvIDIgLSAxMCwgdGhpcy5MLnRyZWVUb3BZICsgcGFuZWxIIC8gMiArIDEyKTtcblxuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiZy5maWxsU3R5bGUoMHgyODE2MGIsIDAuOTYpO1xuICAgIGJnLmZpbGxSb3VuZGVkUmVjdChjeCAtIHBhbmVsVyAvIDIsIGN5IC0gcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDE2KTtcbiAgICBiZy5saW5lU3R5bGUoNCwgMHhkNDk2NGUsIDEpO1xuICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gcGFuZWxXIC8gMiwgY3kgLSBwYW5lbEggLyAyLCBwYW5lbFcsIHBhbmVsSCwgMTYpO1xuXG4gICAgY29uc3QgaGVhZGVyTGFiZWwgPSBub2RlLmlzS25vdHR5XG4gICAgICA/IGBLTk9UVFkgTE9HICR7bm9kZS52YWx1ZX0gXHUyMDE0IFBJQ0sgQSBGQUNUT1IgUEFJUmBcbiAgICAgIDogYFNQTElUICR7bm9kZS52YWx1ZX0gXHUyMDE0IFBJQ0sgQSBGQUNUT1IgUEFJUmA7XG4gICAgY29uc3QgaGVhZGVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSAtIHBhbmVsSCAvIDIgKyAoY29tcGFjdCA/IDIyIDogMjgpLCBoZWFkZXJMYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTdweCcgOiAnMjJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZGY5ZScsXG4gICAgICAgIHN0cm9rZTogJyMyNDEyMDgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5zZWxlY3RvckNvbnRhaW5lci5hZGQoW2JnLCBoZWFkZXJdKTtcblxuICAgIC8vIDJ4MiBncmlkIG9mIGZhY3RvciBwYWlyIGJ1dHRvbnNcbiAgICBjb25zdCBnYXBYID0gY29tcGFjdCA/IDEyIDogMTY7XG4gICAgY29uc3QgZ2FwWSA9IGNvbXBhY3QgPyAxMCA6IDE0O1xuICAgIGNvbnN0IGJ0blcgPSAocGFuZWxXIC0gMzYgLSBnYXBYKSAvIDI7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyA0NCA6IDU0O1xuICAgIGNvbnN0IHN0YXJ0WCA9IGN4IC0gYnRuVyAvIDIgLSBnYXBYIC8gMjtcbiAgICBjb25zdCBzdGFydFkgPSBjeSAtIChjb21wYWN0ID8gMTAgOiA4KTtcblxuICAgIHRoaXMuYWN0aXZlT3B0aW9ucy5mb3JFYWNoKChvcHQsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgY29sID0gaWR4ICUgMjtcbiAgICAgIGNvbnN0IHJvdyA9IE1hdGguZmxvb3IoaWR4IC8gMik7XG4gICAgICBjb25zdCBieCA9IHN0YXJ0WCArIGNvbCAqIChidG5XICsgZ2FwWCk7XG4gICAgICBjb25zdCBieSA9IHN0YXJ0WSArIHJvdyAqIChidG5IICsgZ2FwWSk7XG5cbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcihieCwgYnkpO1xuICAgICAgY29uc3QgYkdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBkcmF3QnRuID0gKGhvdmVyOiBib29sZWFuKSA9PiB7XG4gICAgICAgIGJHZnguY2xlYXIoKTtcbiAgICAgICAgYkdmeC5maWxsU3R5bGUoaG92ZXIgPyAweDZlNDMyMSA6IDB4NGYyZTE2LCAxKTtcbiAgICAgICAgYkdmeC5maWxsUm91bmRlZFJlY3QoLWJ0blcgLyAyLCAtYnRuSCAvIDIsIGJ0blcsIGJ0bkgsIDExKTtcbiAgICAgICAgYkdmeC5saW5lU3R5bGUoMywgaG92ZXIgPyAweGZmZTA4MiA6IDB4Yzc4OTQ2LCAxKTtcbiAgICAgICAgYkdmeC5zdHJva2VSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgMTEpO1xuICAgICAgfTtcbiAgICAgIGRyYXdCdG4oZmFsc2UpO1xuXG4gICAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBgJHtvcHQuYX0gXHUwMEQ3ICR7b3B0LmJ9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzIzcHgnIDogJzI4cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZjZlMCcsXG4gICAgICAgICAgc3Ryb2tlOiAnIzI0MTIwOCcsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnN0IHBhcnRzOiBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdFtdID0gW2JHZngsIHR4dF07XG4gICAgICBpZiAoIXRoaXMuaXNDb2Fyc2VQb2ludGVyKSB7XG4gICAgICAgIGNvbnN0IGtleUhpbnQgPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KC1idG5XIC8gMiArIDE0LCAwLCBgJHtpZHggKyAxfWAsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjYzdhNDdjJyxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgICAgcGFydHMucHVzaChrZXlIaW50KTtcbiAgICAgIH1cblxuICAgICAgYnRuLmFkZChwYXJ0cyk7XG4gICAgICBidG4uc2V0U2l6ZShidG5XLCBNYXRoLm1heCg0NCwgYnRuSCkpO1xuICAgICAgYnRuLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGJ0bi5vbigncG9pbnRlcm92ZXInLCAoKSA9PiBkcmF3QnRuKHRydWUpKTtcbiAgICAgIGJ0bi5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXdCdG4oZmFsc2UpKTtcbiAgICAgIGJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIHNhd21pbGxBdWRpby51bmxvY2tBbmRTdGFydCgpO1xuICAgICAgICB0aGlzLmNob29zZUZhY3Rvck9wdGlvbihpZHgpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuc2VsZWN0b3JDb250YWluZXIuYWRkKGJ0bik7XG4gICAgfSk7XG5cbiAgICAvLyBTbWFsbCBDYW5jZWwgYnV0dG9uIGluIHRvcC1yaWdodCBvZiBwYW5lbFxuICAgIGNvbnN0IGNhbmNlbEJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcihjeCArIHBhbmVsVyAvIDIgLSAyNCwgY3kgLSBwYW5lbEggLyAyICsgMjIpO1xuICAgIGNvbnN0IGNCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY0JnLmZpbGxTdHlsZSgweDRhMjQxNSwgMSk7XG4gICAgY0JnLmZpbGxDaXJjbGUoMCwgMCwgMTQpO1xuICAgIGNCZy5saW5lU3R5bGUoMiwgMHhjNzg5NDYsIDEpO1xuICAgIGNCZy5zdHJva2VDaXJjbGUoMCwgMCwgMTQpO1xuICAgIGNvbnN0IGNUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTEsICdcdTAwRDcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmRmOWUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjYW5jZWxCdG4uYWRkKFtjQmcsIGNUeHRdKTtcbiAgICBjYW5jZWxCdG4uc2V0U2l6ZSgzNiwgMzYpO1xuICAgIGNhbmNlbEJ0bi5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgY2FuY2VsQnRuLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHNhd21pbGxBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuY2FuY2VsR2FudHJ5U2VsZWN0aW9uKCk7XG4gICAgfSk7XG4gICAgdGhpcy5zZWxlY3RvckNvbnRhaW5lci5hZGQoY2FuY2VsQnRuKTtcbiAgfVxuXG4gIHB1YmxpYyBjaG9vc2VGYWN0b3JPcHRpb24oaW5kZXg6IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICghdGhpcy5zZWxlY3RvclZpc2libGUgfHwgdGhpcy5qYW1tZWQgfHwgdGhpcy5nYW1lT3ZlcikgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IG9wdCA9IHRoaXMuYWN0aXZlT3B0aW9uc1tpbmRleF07XG4gICAgaWYgKCFvcHQgfHwgdGhpcy5hY3RpdmVHYW50cnlOb2RlSWQgPT09IG51bGwpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBwYXJlbnQgPSB0aGlzLm5vZGVzLmdldCh0aGlzLmFjdGl2ZUdhbnRyeU5vZGVJZCk7XG4gICAgaWYgKCFwYXJlbnQpIHJldHVybiBmYWxzZTtcblxuICAgIGlmIChvcHQuaXNWYWxpZCkge1xuICAgICAgLy8gVkFMSUQgU1BMSVQhXG4gICAgICBzYXdtaWxsQXVkaW8ucGxheVdvb2RTcGxpdCgpO1xuICAgICAgdGhpcy5zZWxlY3RvclZpc2libGUgPSBmYWxzZTtcbiAgICAgIHRoaXMuc2VsZWN0b3JDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmdhbnRyeUxvZ1ByZXZpZXcuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLmFjdGl2ZUdhbnRyeU5vZGVJZCA9IG51bGw7XG4gICAgICB0aGlzLmFjdGl2ZU9wdGlvbnMgPSBbXTtcblxuICAgICAgLy8gU3dpcmxpbmcgc2F3ZHVzdCBidXJzdCBmcm9tIHR3aW4gYmxhZGVzXG4gICAgICBjb25zdCBkdXN0Q291bnQgPSBwYXJlbnQuaXNLbm90dHkgPyAzNCA6IDIyO1xuICAgICAgdGhpcy5zYXdkdXN0RW1pdHRlci5leHBsb2RlKGR1c3RDb3VudCwgdGhpcy5MLmdhbnRyeVgsIHRoaXMuTC5nYW50cnlZICsgMjYgKiB0aGlzLkwuZ2FudHJ5U2NhbGUpO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTEwLCBwYXJlbnQuaXNLbm90dHkgPyAwLjAwNSA6IDAuMDAzKTtcblxuICAgICAgLy8gQXdhcmQgc3BsaXQgcG9pbnRzXG4gICAgICBjb25zdCBzcGxpdFB0cyA9IChwYXJlbnQuaXNLbm90dHkgPyA0MCA6IDI1KSAqIHRoaXMubXVsdGlwbGllcjtcbiAgICAgIHRoaXMuc2NvcmUgKz0gc3BsaXRQdHM7XG4gICAgICB0aGlzLnNwYXduRmxvYXRpbmdTY29yZSh0aGlzLkwuZ2FudHJ5WCwgdGhpcy5MLmdhbnRyeVkgLSAxMiwgYCske3NwbGl0UHRzfWAsICcjZmZkZjllJyk7XG5cbiAgICAgIC8vIFNwYXduIHR3byBjaGlsZCBsb2dzXG4gICAgICBjb25zdCBsZWZ0Q2hpbGQ6IExvZ05vZGUgPSB7XG4gICAgICAgIGlkOiB0aGlzLm5leHROb2RlSWQrKyxcbiAgICAgICAgdmFsdWU6IG9wdC5hLFxuICAgICAgICBpc1ByaW1lOiBpc1ByaW1lKG9wdC5hKSxcbiAgICAgICAgaXNLbm90dHk6IGlzS25vdHR5TnVtYmVyKG9wdC5hKSxcbiAgICAgICAgZGVwdGg6IHBhcmVudC5kZXB0aCArIDEsXG4gICAgICAgIHBhcmVudElkOiBwYXJlbnQuaWQsXG4gICAgICAgIGNoaWxkcmVuSWRzOiBudWxsLFxuICAgICAgICBzdGF0dXM6ICdyZWFkeScsXG4gICAgICAgIHg6IHBhcmVudC54IC0gNjAsXG4gICAgICAgIHk6IHBhcmVudC55ICsgNzAsXG4gICAgICB9O1xuICAgICAgY29uc3QgcmlnaHRDaGlsZDogTG9nTm9kZSA9IHtcbiAgICAgICAgaWQ6IHRoaXMubmV4dE5vZGVJZCsrLFxuICAgICAgICB2YWx1ZTogb3B0LmIsXG4gICAgICAgIGlzUHJpbWU6IGlzUHJpbWUob3B0LmIpLFxuICAgICAgICBpc0tub3R0eTogaXNLbm90dHlOdW1iZXIob3B0LmIpLFxuICAgICAgICBkZXB0aDogcGFyZW50LmRlcHRoICsgMSxcbiAgICAgICAgcGFyZW50SWQ6IHBhcmVudC5pZCxcbiAgICAgICAgY2hpbGRyZW5JZHM6IG51bGwsXG4gICAgICAgIHN0YXR1czogJ3JlYWR5JyxcbiAgICAgICAgeDogcGFyZW50LnggKyA2MCxcbiAgICAgICAgeTogcGFyZW50LnkgKyA3MCxcbiAgICAgIH07XG5cbiAgICAgIHBhcmVudC5zdGF0dXMgPSAnc3BsaXQnO1xuICAgICAgcGFyZW50LmNoaWxkcmVuSWRzID0gW2xlZnRDaGlsZC5pZCwgcmlnaHRDaGlsZC5pZF07XG4gICAgICB0aGlzLm5vZGVzLnNldChsZWZ0Q2hpbGQuaWQsIGxlZnRDaGlsZCk7XG4gICAgICB0aGlzLm5vZGVzLnNldChyaWdodENoaWxkLmlkLCByaWdodENoaWxkKTtcblxuICAgICAgY29uc3QgcFZpcyA9IHRoaXMubm9kZVZpc3VhbHMuZ2V0KHBhcmVudC5pZCk7XG4gICAgICBpZiAocFZpcykge1xuICAgICAgICBwVmlzLmNvbnRhaW5lci5zZXRBbHBoYSgwLjc1KTtcbiAgICAgICAgcFZpcy5zdWJCYWRnZS5zZXRUZXh0KGAke29wdC5hfSBcdTAwRDcgJHtvcHQuYn1gKTtcbiAgICAgICAgcFZpcy5zdWJCYWRnZS5zZXRDb2xvcignI2M5ZjJkOCcpO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBsVmlzID0gdGhpcy5jcmVhdGVOb2RlVmlzdWFsKGxlZnRDaGlsZCk7XG4gICAgICBjb25zdCByVmlzID0gdGhpcy5jcmVhdGVOb2RlVmlzdWFsKHJpZ2h0Q2hpbGQpO1xuICAgICAgdGhpcy5sYXlvdXRBbmREcmF3VHJlZSgpO1xuXG4gICAgICAvLyBBbmltYXRlIGNoaWxkcmVuIHBvcHBpbmcgZG93biBmcm9tIHBhcmVudFxuICAgICAgW1xuICAgICAgICB7IG5vZGU6IGxlZnRDaGlsZCwgdmlzOiBsVmlzIH0sXG4gICAgICAgIHsgbm9kZTogcmlnaHRDaGlsZCwgdmlzOiByVmlzIH0sXG4gICAgICBdLmZvckVhY2goKHsgbm9kZSwgdmlzIH0pID0+IHtcbiAgICAgICAgY29uc3QgdHggPSBub2RlLng7XG4gICAgICAgIGNvbnN0IHR5ID0gbm9kZS55O1xuICAgICAgICB2aXMuY29udGFpbmVyLnNldFBvc2l0aW9uKHBhcmVudC54LCBwYXJlbnQueSk7XG4gICAgICAgIHZpcy5jb250YWluZXIuc2V0U2NhbGUoMC40KTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiB2aXMuY29udGFpbmVyLFxuICAgICAgICAgIHg6IHR4LFxuICAgICAgICAgIHk6IHR5LFxuICAgICAgICAgIHNjYWxlWDogMSxcbiAgICAgICAgICBzY2FsZVk6IDEsXG4gICAgICAgICAgZHVyYXRpb246IDI4MCxcbiAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy51cGRhdGVIVUQoKTtcbiAgICAgIHRoaXMudXBkYXRlR3VpZGFuY2VUZXh0KCk7XG4gICAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFdST05HIEZBQ1RPUiBQQUlSIC0+IFNBVyBKQU1TIVxuICAgICAgdGhpcy50cmlnZ2VyU2F3SmFtKG9wdC5hLCBvcHQuYiwgcGFyZW50LnZhbHVlKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclNhd0phbShhOiBudW1iZXIsIGI6IG51bWJlciwgdGFyZ2V0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBzYXdtaWxsQXVkaW8ucGxheUphbUNsYW5rKCk7XG4gICAgdGhpcy5qYW1tZWQgPSB0cnVlO1xuICAgIHRoaXMuY29tYm8gPSAwO1xuICAgIHRoaXMubXVsdGlwbGllciA9IDE7XG4gICAgdGhpcy5jb252ZXlvclNwZWVkID0gMS4wO1xuICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG5cbiAgICB0aGlzLnNlbGVjdG9yVmlzaWJsZSA9IGZhbHNlO1xuICAgIHRoaXMuc2VsZWN0b3JDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBSZXR1cm4gbG9nIHRvIHJlYWR5IHN0YXRlIHNvIHBsYXllciBjYW4gcmV0cnkgYWZ0ZXIgcHVsbGluZyBsZXZlclxuICAgIGlmICh0aGlzLmFjdGl2ZUdhbnRyeU5vZGVJZCAhPT0gbnVsbCkge1xuICAgICAgY29uc3Qgbm9kZSA9IHRoaXMubm9kZXMuZ2V0KHRoaXMuYWN0aXZlR2FudHJ5Tm9kZUlkKTtcbiAgICAgIGlmIChub2RlKSB7XG4gICAgICAgIG5vZGUuc3RhdHVzID0gJ3JlYWR5JztcbiAgICAgICAgY29uc3QgdmlzID0gdGhpcy5ub2RlVmlzdWFscy5nZXQobm9kZS5pZCk7XG4gICAgICAgIGlmICh2aXMpIHZpcy5jb250YWluZXIuc2V0QWxwaGEoMSk7XG4gICAgICB9XG4gICAgICB0aGlzLmFjdGl2ZUdhbnRyeU5vZGVJZCA9IG51bGw7XG4gICAgICB0aGlzLmFjdGl2ZU9wdGlvbnMgPSBbXTtcbiAgICB9XG4gICAgdGhpcy5nYW50cnlMb2dQcmV2aWV3LnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjIwLCAwLjAwOSk7XG4gICAgdGhpcy5nYW50cnlJbWcuc2V0VGludCgweGZmNmI2Yik7XG4gICAgdGhpcy5sZXZlclByb21wdC5zZXRWaXNpYmxlKHRydWUpO1xuICAgIHRoaXMuc3RlYW1FbWl0dGVyLmV4cGxvZGUoMTQsIHRoaXMuTC5nYW50cnlYLCB0aGlzLkwuZ2FudHJ5WSAtIDEyKTtcblxuICAgIHRoaXMuc2hvd1F1aWNrVG9hc3QoXG4gICAgICBgU0FXIEpBTU1FRCEgJHthfSBcdTAwRDcgJHtifSA9ICR7YSAqIGJ9IChub3QgJHt0YXJnZXR9KWAsXG4gICAgICAnUHVsbCB0aGUgcmVkIFN0ZWFtIExldmVyIHRvIHJlc2V0IHRoZSBibGFkZXMhJyxcbiAgICAgIDB4YjgyOTI5XG4gICAgKTtcblxuICAgIHRoaXMudXBkYXRlSFVEKCk7XG4gICAgdGhpcy51cGRhdGVHdWlkYW5jZVRleHQoKTtcbiAgICB0aGlzLnN5bmNIYW5kbGVTdGF0ZSgpO1xuXG4gICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDY1MCwgKCkgPT4ge1xuICAgICAgICB0aGlzLnNob3dHYW1lT3Zlck1vZGFsKCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcHVsbFJlc2V0TGV2ZXIoKTogYm9vbGVhbiB7XG4gICAgaWYgKCF0aGlzLmphbW1lZCB8fCB0aGlzLmdhbWVPdmVyKSByZXR1cm4gZmFsc2U7XG4gICAgc2F3bWlsbEF1ZGlvLnBsYXlTdGVhbUhpc3MoKTtcbiAgICB0aGlzLmphbW1lZCA9IGZhbHNlO1xuICAgIHRoaXMuZ2FudHJ5SW1nLmNsZWFyVGludCgpO1xuICAgIHRoaXMubGV2ZXJQcm9tcHQuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLmxldmVySW1nLnNldFRleHR1cmUoJ3Jlc2V0X2xldmVyX3B1bGxlZCcpO1xuICAgIHRoaXMucGxheVN0ZWFtUHVmZigpO1xuXG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDM4MCwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMubGV2ZXJJbWcgJiYgdGhpcy5sZXZlckltZy5hY3RpdmUpIHtcbiAgICAgICAgdGhpcy5sZXZlckltZy5zZXRUZXh0dXJlKCdyZXNldF9sZXZlcicpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5zaG93UXVpY2tUb2FzdCgnU1RFQU0gVkVOVEVEIScsICdCbGFkZXMgY2xlYXIgXHUyMDE0IGJhY2sgdG8gc3BsaXR0aW5nIScsIDB4MWQ3YTRhKTtcbiAgICB0aGlzLnVwZGF0ZUd1aWRhbmNlVGV4dCgpO1xuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIHBsYXlTdGVhbVB1ZmYoKTogdm9pZCB7XG4gICAgc2F3bWlsbEF1ZGlvLnBsYXlTdGVhbUhpc3MoKTtcbiAgICB0aGlzLnN0ZWFtRW1pdHRlci5leHBsb2RlKDE4LCB0aGlzLkwubGV2ZXJYIC0gMTgsIHRoaXMuTC5sZXZlclkgLSA0MCAqIHRoaXMuTC5sZXZlclNjYWxlKTtcbiAgICB0aGlzLnN0ZWFtRW1pdHRlci5leHBsb2RlKDEyLCB0aGlzLkwuZ2FudHJ5WCwgdGhpcy5MLmdhbnRyeVkgLSAzMCAqIHRoaXMuTC5nYW50cnlTY2FsZSk7XG4gIH1cblxuICBwcml2YXRlIG51ZGdlTGV2ZXJQcm9tcHQoKTogdm9pZCB7XG4gICAgc2F3bWlsbEF1ZGlvLnBsYXlKYW1DbGFuaygpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDEwMCwgMC4wMDQpO1xuICAgIHRoaXMuc2hvd1F1aWNrVG9hc3QoJ1NBVyBJUyBKQU1NRUQhJywgJ1RhcCBvciBjbGljayB0aGUgcmVkIFN0ZWFtIExldmVyIGZpcnN0IScsIDB4YjgyOTI5KTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhbXBQcmltZU5vZGUobm9kZTogTG9nTm9kZSwgZGlyZWN0VG9CaW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBub2RlLnN0YXR1cyA9ICdzdGFtcGVkX3ByaW1lJztcbiAgICB0aGlzLnByaW1lc0NvbGxlY3RlZEluU2hpZnQrKztcbiAgICBzYXdtaWxsQXVkaW8ucGxheVByaW1lQ2hpbWUodGhpcy5jb21ibyk7XG5cbiAgICBjb25zdCB2aXMgPSB0aGlzLm5vZGVWaXN1YWxzLmdldChub2RlLmlkKTtcbiAgICBpZiAodmlzKSB7XG4gICAgICB2aXMuc3ByaXRlLnNldFRleHR1cmUoJ2xvZ19wcmltZScpO1xuICAgICAgdmlzLmxhYmVsLnNldFgoMCk7XG4gICAgICB2aXMubGFiZWwuc2V0Q29sb3IoJyNiOGZmZDYnKTtcbiAgICAgIHZpcy5zdWJCYWRnZS5zZXRUZXh0KCdQUklNRSBcdTI3MTMnKTtcbiAgICAgIHZpcy5zdWJCYWRnZS5zZXRDb2xvcignIzZiZmZiMycpO1xuICAgICAgdmlzLmNvbnRhaW5lci5zZXRQb3NpdGlvbihub2RlLngsIG5vZGUueSk7XG4gICAgICB2aXMuY29udGFpbmVyLnNldFNjYWxlKDEpO1xuICAgIH1cblxuICAgIC8vIFNwYXJrcyBhdCBzYXdibGFkZSAob3IgYmluKVxuICAgIGNvbnN0IHNwYXJrWCA9IGRpcmVjdFRvQmluID8gdGhpcy5MLmJpblggOiB0aGlzLkwuZ2FudHJ5WDtcbiAgICBjb25zdCBzcGFya1kgPSBkaXJlY3RUb0JpbiA/IHRoaXMuTC5iaW5ZIC0gMTIgOiB0aGlzLkwuZ2FudHJ5WSArIDI0ICogdGhpcy5MLmdhbnRyeVNjYWxlO1xuICAgIHRoaXMuc3BhcmtFbWl0dGVyLmV4cGxvZGUoMjYsIHNwYXJrWCwgc3BhcmtZKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSg5MCwgMC4wMDMpO1xuXG4gICAgLy8gRmx5aW5nIHN0YW1wZWQgZW1lcmFsZCBiaWxsZXQgYXJjIGludG8gdGhlIFByaW1lIENvbGxlY3Rpb24gQmluIVxuICAgIGNvbnN0IGZseWVyID0gdGhpcy5hZGQuY29udGFpbmVyKHNwYXJrWCwgc3BhcmtZKS5zZXREZXB0aCgyNik7XG4gICAgY29uc3QgZkltZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdsb2dfcHJpbWUnKS5zZXRTY2FsZSgwLjIyKTtcbiAgICBjb25zdCBmVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIFN0cmluZyhub2RlLnZhbHVlKSwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgICAgY29sb3I6ICcjYjhmZmQ2JyxcbiAgICAgICAgc3Ryb2tlOiAnIzBkMzYyMCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgZmx5ZXIuYWRkKFtmSW1nLCBmVHh0XSk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogZmx5ZXIsXG4gICAgICB4OiB0aGlzLkwuYmluWCxcbiAgICAgIHk6IHRoaXMuTC5iaW5ZIC0gMjAgKiB0aGlzLkwuYmluU2NhbGUsXG4gICAgICBzY2FsZVg6IDAuNDUsXG4gICAgICBzY2FsZVk6IDAuNDUsXG4gICAgICBhbmdsZTogMTgsXG4gICAgICBkdXJhdGlvbjogNDIwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VJbicsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIGZseWVyLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5zcGFya0VtaXR0ZXIuZXhwbG9kZSgxNCwgdGhpcy5MLmJpblgsIHRoaXMuTC5iaW5ZIC0gMTYgKiB0aGlzLkwuYmluU2NhbGUpO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHRoaXMuYmluSW1nLFxuICAgICAgICAgIHNjYWxlWDogdGhpcy5MLmJpblNjYWxlICogMS4xLFxuICAgICAgICAgIHNjYWxlWTogdGhpcy5MLmJpblNjYWxlICogMC45MixcbiAgICAgICAgICBkdXJhdGlvbjogMTEwLFxuICAgICAgICAgIHlveW86IHRydWUsXG4gICAgICAgIH0pO1xuICAgICAgfSxcbiAgICB9KTtcblxuICAgIGNvbnN0IGJhc2VQdHMgPSBkaXJlY3RUb0JpbiA/IDYwIDogNDU7XG4gICAgY29uc3QgcHRzID0gYmFzZVB0cyAqIHRoaXMubXVsdGlwbGllcjtcbiAgICB0aGlzLnNjb3JlICs9IHB0cztcbiAgICB0aGlzLnNwYXduRmxvYXRpbmdTY29yZShcbiAgICAgIHNwYXJrWCxcbiAgICAgIHNwYXJrWSAtIDIyLFxuICAgICAgZGlyZWN0VG9CaW4gPyBgUVVJQ0sgUFJJTUUhICske3B0c31gIDogYFBSSU1FISArJHtwdHN9YCxcbiAgICAgICcjNmJmZmIzJ1xuICAgICk7XG5cbiAgICByZWNvcmRQcm9ncmVzcyh0aGlzLnNjb3JlLCB0aGlzLnNoaWZ0TnVtYmVyLCAxKTtcbiAgICB0aGlzLmxheW91dEFuZERyYXdUcmVlKCk7XG4gICAgdGhpcy51cGRhdGVIVUQoKTtcbiAgICB0aGlzLnVwZGF0ZUd1aWRhbmNlVGV4dCgpO1xuICAgIHRoaXMuY2hlY2tUcmVlQ29tcGxldGlvbigpO1xuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrVHJlZUNvbXBsZXRpb24oKTogdm9pZCB7XG4gICAgLy8gVHJlZSBpcyBjb21wbGV0ZSB3aGVuIGV2ZXJ5IGxlYWYgKG5vZGUgd2l0aG91dCBjaGlsZHJlbikgaXMgc3RhbXBlZF9wcmltZVxuICAgIGxldCBhbGxMZWF2ZXNQcmltZSA9IHRydWU7XG4gICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMubm9kZXMudmFsdWVzKCkpIHtcbiAgICAgIGlmICghbm9kZS5jaGlsZHJlbklkcyAmJiBub2RlLnN0YXR1cyAhPT0gJ3N0YW1wZWRfcHJpbWUnKSB7XG4gICAgICAgIGFsbExlYXZlc1ByaW1lID0gZmFsc2U7XG4gICAgICAgIGJyZWFrO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoIWFsbExlYXZlc1ByaW1lIHx8IHRoaXMudHJhbnNpdGlvbmluZ1RyZWUpIHJldHVybjtcblxuICAgIHRoaXMudHJhbnNpdGlvbmluZ1RyZWUgPSB0cnVlO1xuICAgIHRoaXMudHJlZXNDb21wbGV0ZWQrKztcbiAgICB0aGlzLmNvbWJvKys7XG4gICAgdGhpcy5tdWx0aXBsaWVyID0gdGhpcy5jb21ibyA+PSA1ID8gMyA6IHRoaXMuY29tYm8gPj0gMyA/IDIgOiAxO1xuICAgIHRoaXMuY29udmV5b3JTcGVlZCA9IDEgKyAodGhpcy5tdWx0aXBsaWVyIC0gMSkgKiAwLjQ1O1xuXG4gICAgY29uc3Qgcm9vdCA9IHRoaXMucm9vdE5vZGVJZCAhPT0gbnVsbCA/IHRoaXMubm9kZXMuZ2V0KHRoaXMucm9vdE5vZGVJZCkgOiBudWxsO1xuICAgIGNvbnN0IHJvb3RWYWwgPSByb290ID8gcm9vdC52YWx1ZSA6IDA7XG4gICAgY29uc3QgZmFjdG9ycyA9IHByaW1lRmFjdG9yaXphdGlvbihyb290VmFsKTtcbiAgICBjb25zdCBlcXVhdGlvbiA9XG4gICAgICBmYWN0b3JzLmxlbmd0aCA+IDEgPyBgJHtyb290VmFsfSA9ICR7ZmFjdG9ycy5qb2luKCcgXHUwMEQ3ICcpfWAgOiBgJHtyb290VmFsfSBpcyBQUklNRSFgO1xuXG4gICAgY29uc3QgdHJlZUJvbnVzID0gKDEwMCArIGZhY3RvcnMubGVuZ3RoICogMjUpICogdGhpcy5tdWx0aXBsaWVyO1xuICAgIHRoaXMuc2NvcmUgKz0gdHJlZUJvbnVzO1xuICAgIHJlY29yZFByb2dyZXNzKHRoaXMuc2NvcmUsIHRoaXMuc2hpZnROdW1iZXIsIDApO1xuXG4gICAgc2F3bWlsbEF1ZGlvLnBsYXlUcmVlQ29tcGxldGUoKTtcbiAgICB0aGlzLnNwYXJrRW1pdHRlci5leHBsb2RlKDM2LCB0aGlzLkwudyAvIDIsIHRoaXMuTC50cmVlVG9wWSArIDYwKTtcblxuICAgIGNvbnN0IG11bHROb3RlID0gdGhpcy5tdWx0aXBsaWVyID4gMSA/IGAgXHUyMDIyICR7dGhpcy5tdWx0aXBsaWVyfXggU1RSRUFLIWAgOiAnJztcbiAgICB0aGlzLnNob3dRdWlja1RvYXN0KFxuICAgICAgYFRSRUUgQ09NUExFVEUhICR7ZXF1YXRpb259YCxcbiAgICAgIGArJHt0cmVlQm9udXN9IFBUUyR7bXVsdE5vdGV9YCxcbiAgICAgIDB4MTg3ZDRiLFxuICAgICAgMTUwMFxuICAgICk7XG5cbiAgICB0aGlzLnVwZGF0ZUhVRCgpO1xuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG5cbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMTQ1MCwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuZ2FtZU92ZXIpIHJldHVybjtcbiAgICAgIHRoaXMudHJhbnNpdGlvbmluZ1RyZWUgPSBmYWxzZTtcbiAgICAgIHRoaXMubG9nSW5kZXgrKztcbiAgICAgIGlmICh0aGlzLmxvZ0luZGV4ID49IHRoaXMuc2hpZnRDb25maWcubG9ncy5sZW5ndGgpIHtcbiAgICAgICAgLy8gQWR2YW5jZSBTaGlmdCFcbiAgICAgICAgdGhpcy5zaGlmdE51bWJlcisrO1xuICAgICAgICB0aGlzLnNoaWZ0Q29uZmlnID0gZ2V0U2hpZnRDb25maWcodGhpcy5zaGlmdE51bWJlcik7XG4gICAgICAgIHRoaXMubG9nSW5kZXggPSAwO1xuICAgICAgICBpZiAodGhpcy5saXZlcyA8IHRoaXMubWF4TGl2ZXMpIHtcbiAgICAgICAgICB0aGlzLmxpdmVzKys7XG4gICAgICAgIH1cbiAgICAgICAgcmVjb3JkUHJvZ3Jlc3ModGhpcy5zY29yZSwgdGhpcy5zaGlmdE51bWJlciwgMCk7XG4gICAgICAgIHRoaXMuc2hvd1F1aWNrVG9hc3QoXG4gICAgICAgICAgYFNISUZUICR7dGhpcy5zaGlmdE51bWJlcn06ICR7dGhpcy5zaGlmdENvbmZpZy50aXRsZS50b1VwcGVyQ2FzZSgpfWAsXG4gICAgICAgICAgJ0NvbnZleW9yIHJvbGxpbmcgXHUyMDE0IGZyZXNoIHRpbWJlciBpbmNvbWluZyEnLFxuICAgICAgICAgIDB4MjM2Yjk5LFxuICAgICAgICAgIDE1MDBcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuc3Bhd25DdXJyZW50TG9nKHRydWUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRBbmREcmF3VHJlZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5yb290Tm9kZUlkID09PSBudWxsKSByZXR1cm47XG4gICAgY29uc3Qgcm9vdCA9IHRoaXMubm9kZXMuZ2V0KHRoaXMucm9vdE5vZGVJZCk7XG4gICAgaWYgKCFyb290KSByZXR1cm47XG5cbiAgICAvLyBNZWFzdXJlIG1heCBkZXB0aCAmIGxlYWYgd2VpZ2h0c1xuICAgIGNvbnN0IGxlYWZXZWlnaHQgPSAoaWQ6IG51bWJlcik6IG51bWJlciA9PiB7XG4gICAgICBjb25zdCBuID0gdGhpcy5ub2Rlcy5nZXQoaWQpO1xuICAgICAgaWYgKCFuIHx8ICFuLmNoaWxkcmVuSWRzKSByZXR1cm4gMTtcbiAgICAgIHJldHVybiBsZWFmV2VpZ2h0KG4uY2hpbGRyZW5JZHNbMF0pICsgbGVhZldlaWdodChuLmNoaWxkcmVuSWRzWzFdKTtcbiAgICB9O1xuXG4gICAgbGV0IG1heERlcHRoID0gMDtcbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5ub2Rlcy52YWx1ZXMoKSkge1xuICAgICAgaWYgKG4uZGVwdGggPiBtYXhEZXB0aCkgbWF4RGVwdGggPSBuLmRlcHRoO1xuICAgIH1cblxuICAgIGNvbnN0IHVzYWJsZVcgPSB0aGlzLkwudHJlZVJpZ2h0WCAtIHRoaXMuTC50cmVlTGVmdFg7XG4gICAgY29uc3QgdXNhYmxlSCA9IE1hdGgubWF4KDEyMCwgdGhpcy5MLnRyZWVCb3R0b21ZIC0gdGhpcy5MLnRyZWVUb3BZKTtcbiAgICBjb25zdCBsZXZlbHMgPSBNYXRoLm1heCgxLCBtYXhEZXB0aCArIDEpO1xuICAgIGNvbnN0IHJvd0ggPSBNYXRoLm1pbih0aGlzLkwuY29tcGFjdCA/IDc0IDogOTYsIHVzYWJsZUggLyBNYXRoLm1heChsZXZlbHMsIDIpKTtcbiAgICBjb25zdCB0b3BPZmZzZXQgPSB0aGlzLkwudHJlZVRvcFkgKyBNYXRoLm1heCg0MCwgKHVzYWJsZUggLSAobGV2ZWxzIC0gMSkgKiByb3dIKSAqIDAuMjQpO1xuXG4gICAgLy8gU2NhbGUgbm9kZXMgc2xpZ2h0bHkgc21hbGxlciBpZiB0cmVlIGdldHMgZGVlcCBvciB3aWRlXG4gICAgY29uc3QgdG90YWxMZWF2ZXMgPSBsZWFmV2VpZ2h0KHJvb3QuaWQpO1xuICAgIGNvbnN0IGJhc2VOb2RlU2NhbGUgPSB0aGlzLkwuY29tcGFjdCA/IDAuMiA6IDAuMjc7XG4gICAgY29uc3QgZGVwdGhTY2FsZSA9IE1hdGgubWluKDEsIDMuMyAvIE1hdGgubWF4KDMuMywgbGV2ZWxzKSk7XG4gICAgY29uc3Qgd2lkdGhTY2FsZSA9IE1hdGgubWluKDEsIHVzYWJsZVcgLyBNYXRoLm1heCh1c2FibGVXLCB0b3RhbExlYXZlcyAqIDExMikpO1xuICAgIGNvbnN0IHNwcml0ZVNjYWxlID0gTWF0aC5tYXgoMC4xNCwgYmFzZU5vZGVTY2FsZSAqIE1hdGgubWluKGRlcHRoU2NhbGUsIHdpZHRoU2NhbGUpKTtcblxuICAgIGNvbnN0IHBsYWNlU3VidHJlZSA9IChpZDogbnVtYmVyLCBtaW5YOiBudW1iZXIsIG1heFg6IG51bWJlcikgPT4ge1xuICAgICAgY29uc3QgbiA9IHRoaXMubm9kZXMuZ2V0KGlkKTtcbiAgICAgIGlmICghbikgcmV0dXJuO1xuICAgICAgbi54ID0gKG1pblggKyBtYXhYKSAvIDI7XG4gICAgICBuLnkgPSB0b3BPZmZzZXQgKyBuLmRlcHRoICogcm93SDtcblxuICAgICAgY29uc3QgdmlzID0gdGhpcy5ub2RlVmlzdWFscy5nZXQoaWQpO1xuICAgICAgaWYgKHZpcykge1xuICAgICAgICBpZiAodGhpcy5kcmFnZ2luZ05vZGVJZCAhPT0gaWQpIHtcbiAgICAgICAgICB2aXMuY29udGFpbmVyLnNldFBvc2l0aW9uKG4ueCwgbi55KTtcbiAgICAgICAgfVxuICAgICAgICB2aXMuc3ByaXRlLnNldFNjYWxlKHNwcml0ZVNjYWxlKTtcbiAgICAgICAgY29uc3QgZm9udFNpemUgPSBNYXRoLm1heCgxOCwgTWF0aC5yb3VuZCgxMDggKiBzcHJpdGVTY2FsZSkpO1xuICAgICAgICB2aXMubGFiZWwuc2V0Rm9udFNpemUoYCR7Zm9udFNpemV9cHhgKTtcbiAgICAgICAgY29uc3QgaXNSZWd1bGFyQ29tcG9zaXRlID0gbi5zdGF0dXMgIT09ICdzdGFtcGVkX3ByaW1lJyAmJiAhbi5pc0tub3R0eTtcbiAgICAgICAgdmlzLmxhYmVsLnNldFgoaXNSZWd1bGFyQ29tcG9zaXRlID8gLTMwICogc3ByaXRlU2NhbGUgOiAwKTtcbiAgICAgICAgdmlzLmxhYmVsLnNldFkoaXNSZWd1bGFyQ29tcG9zaXRlID8gMjYgKiBzcHJpdGVTY2FsZSA6IDApO1xuXG4gICAgICAgIGNvbnN0IGJvZHlPZmZzZXRZID0gaXNSZWd1bGFyQ29tcG9zaXRlID8gMzAgKiBzcHJpdGVTY2FsZSA6IDA7XG4gICAgICAgIGNvbnN0IGJvZHlXID0gTWF0aC5tYXgoNjYsIChuLnN0YXR1cyA9PT0gJ3N0YW1wZWRfcHJpbWUnID8gMzIwIDogMzk1KSAqIHNwcml0ZVNjYWxlKTtcbiAgICAgICAgY29uc3QgYm9keUggPSBNYXRoLm1heCg0NCwgKGlzUmVndWxhckNvbXBvc2l0ZSA/IDE4NiA6IDI0NCkgKiBzcHJpdGVTY2FsZSk7XG4gICAgICAgIHZpcy5zdWJCYWRnZS5zZXRZKGJvZHlPZmZzZXRZICsgYm9keUggLyAyICsgMTEpO1xuICAgICAgICB2aXMuc3ViQmFkZ2Uuc2V0Rm9udFNpemUoYCR7TWF0aC5tYXgoMTAsIE1hdGgucm91bmQoNDQgKiBzcHJpdGVTY2FsZSkpfXB4YCk7XG4gICAgICAgIHZpcy5jb250YWluZXIuc2V0U2l6ZShib2R5VyArIDEwLCBib2R5SCArIDEwKTtcblxuICAgICAgICB2aXMuZ2xvd1JpbmcuY2xlYXIoKTtcbiAgICAgICAgaWYgKG4uc3RhdHVzID09PSAncmVhZHknKSB7XG4gICAgICAgICAgdmlzLmdsb3dSaW5nLmxpbmVTdHlsZSgzLCBuLmlzS25vdHR5ID8gMHhmZmI4NGQgOiAweGZmZTQ5ZSwgMC44KTtcbiAgICAgICAgICB2aXMuZ2xvd1Jpbmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJvZHlXIC8gMiAtIDQsIGJvZHlPZmZzZXRZIC0gYm9keUggLyAyIC0gNCwgYm9keVcgKyA4LCBib2R5SCArIDgsIDEyKTtcbiAgICAgICAgfSBlbHNlIGlmIChuLnN0YXR1cyA9PT0gJ3N0YW1wZWRfcHJpbWUnKSB7XG4gICAgICAgICAgdmlzLmdsb3dSaW5nLmxpbmVTdHlsZSgzLCAweDRlZmY5ZSwgMC44OCk7XG4gICAgICAgICAgdmlzLmdsb3dSaW5nLnN0cm9rZVJvdW5kZWRSZWN0KC1ib2R5VyAvIDIgLSA0LCBib2R5T2Zmc2V0WSAtIGJvZHlIIC8gMiAtIDQsIGJvZHlXICsgOCwgYm9keUggKyA4LCAxMik7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKG4uY2hpbGRyZW5JZHMpIHtcbiAgICAgICAgY29uc3QgW2xJZCwgcklkXSA9IG4uY2hpbGRyZW5JZHM7XG4gICAgICAgIGNvbnN0IGx3ID0gbGVhZldlaWdodChsSWQpO1xuICAgICAgICBjb25zdCBydyA9IGxlYWZXZWlnaHQocklkKTtcbiAgICAgICAgY29uc3Qgc3BsaXRYID0gbWluWCArICgobWF4WCAtIG1pblgpICogbHcpIC8gKGx3ICsgcncpO1xuICAgICAgICBwbGFjZVN1YnRyZWUobElkLCBtaW5YLCBzcGxpdFgpO1xuICAgICAgICBwbGFjZVN1YnRyZWUocklkLCBzcGxpdFgsIG1heFgpO1xuICAgICAgfVxuICAgIH07XG5cbiAgICBwbGFjZVN1YnRyZWUocm9vdC5pZCwgdGhpcy5MLnRyZWVMZWZ0WCwgdGhpcy5MLnRyZWVSaWdodFgpO1xuXG4gICAgLy8gRHJhdyBjcmlzcCB3b29kZW4gYnJhbmNoIGxpbmVzXG4gICAgdGhpcy5icmFuY2hHZnguY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IG4gb2YgdGhpcy5ub2Rlcy52YWx1ZXMoKSkge1xuICAgICAgaWYgKCFuLmNoaWxkcmVuSWRzKSBjb250aW51ZTtcbiAgICAgIGZvciAoY29uc3QgY2lkIG9mIG4uY2hpbGRyZW5JZHMpIHtcbiAgICAgICAgY29uc3QgY2hpbGQgPSB0aGlzLm5vZGVzLmdldChjaWQpO1xuICAgICAgICBpZiAoIWNoaWxkKSBjb250aW51ZTtcbiAgICAgICAgLy8gRGFyayBvdXRsaW5lXG4gICAgICAgIHRoaXMuYnJhbmNoR2Z4LmxpbmVTdHlsZSg3LCAweDFhMGQwNSwgMC45Mik7XG4gICAgICAgIHRoaXMuYnJhbmNoR2Z4LmxpbmVCZXR3ZWVuKG4ueCwgbi55ICsgMTAsIGNoaWxkLngsIGNoaWxkLnkgLSAxMCk7XG4gICAgICAgIC8vIElubmVyIHdhcm0gdGltYmVyIC8gZW1lcmFsZCBzdHJva2VcbiAgICAgICAgY29uc3Qgc3Ryb2tlQ29sb3IgPSBjaGlsZC5zdGF0dXMgPT09ICdzdGFtcGVkX3ByaW1lJyA/IDB4NGVlNjk3IDogMHhkNDk2NGU7XG4gICAgICAgIHRoaXMuYnJhbmNoR2Z4LmxpbmVTdHlsZSgzLjUsIHN0cm9rZUNvbG9yLCAwLjk1KTtcbiAgICAgICAgdGhpcy5icmFuY2hHZngubGluZUJldHdlZW4obi54LCBuLnkgKyAxMCwgY2hpbGQueCwgY2hpbGQueSAtIDEwKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUhVRCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke3RoaXMuc2NvcmV9YCk7XG4gICAgdGhpcy5jb21ib1RleHQuc2V0VGV4dChcbiAgICAgIHRoaXMubXVsdGlwbGllciA+IDEgPyBgJHt0aGlzLm11bHRpcGxpZXJ9eCBTVFJFQUtgIDogYHgxYFxuICAgICk7XG4gICAgdGhpcy5jb21ib1RleHQuc2V0Q29sb3IoXG4gICAgICB0aGlzLm11bHRpcGxpZXIgPj0gMyA/ICcjNWVmZmE4JyA6IHRoaXMubXVsdGlwbGllciA9PT0gMiA/ICcjZmZlMDY2JyA6ICcjZDZjM2E1J1xuICAgICk7XG5cbiAgICBjb25zdCB0b3RhbCA9IHRoaXMuc2hpZnRDb25maWcubG9ncy5sZW5ndGg7XG4gICAgY29uc3Qgc2hvd25JZHggPSBNYXRoLm1pbih0aGlzLmxvZ0luZGV4ICsgMSwgdG90YWwpO1xuICAgIHRoaXMuc2hpZnRUZXh0LnNldFRleHQoXG4gICAgICB0aGlzLkwuY29tcGFjdFxuICAgICAgICA/IGBTSElGVCAke3RoaXMuc2hpZnROdW1iZXJ9IFx1MjAyMiBMT0cgJHtzaG93bklkeH0vJHt0b3RhbH1gXG4gICAgICAgIDogYFNISUZUICR7dGhpcy5zaGlmdE51bWJlcn06ICR7dGhpcy5zaGlmdENvbmZpZy50aXRsZS50b1VwcGVyQ2FzZSgpfSBcdTIwMjIgTE9HICR7c2hvd25JZHh9LyR7dG90YWx9YFxuICAgICk7XG5cbiAgICAvLyBQcm9ncmVzcyBiYXIgdW5kZXIgc2hpZnQgdGV4dFxuICAgIHRoaXMuc2hpZnRCYXJHZnguY2xlYXIoKTtcbiAgICBjb25zdCBiYXJXID0gTWF0aC5taW4oMjAwLCB0aGlzLkwudyAqIDAuMjQpO1xuICAgIGNvbnN0IGJhckggPSA2O1xuICAgIGNvbnN0IGJ4ID0gdGhpcy5MLncgKiAwLjUgLSBiYXJXIC8gMjtcbiAgICBjb25zdCBieSA9IHRoaXMuTC5odWRIIC0gKHRoaXMuTC5jb21wYWN0ID8gMTEgOiAxMyk7XG4gICAgdGhpcy5zaGlmdEJhckdmeC5maWxsU3R5bGUoMHgzYjIyMTMsIDEpO1xuICAgIHRoaXMuc2hpZnRCYXJHZnguZmlsbFJvdW5kZWRSZWN0KGJ4LCBieSwgYmFyVywgYmFySCwgMyk7XG4gICAgY29uc3QgcGN0ID0gTWF0aC5taW4oMSwgdGhpcy5sb2dJbmRleCAvIE1hdGgubWF4KDEsIHRvdGFsKSk7XG4gICAgaWYgKHBjdCA+IDApIHtcbiAgICAgIHRoaXMuc2hpZnRCYXJHZnguZmlsbFN0eWxlKDB4NGVmZjllLCAxKTtcbiAgICAgIHRoaXMuc2hpZnRCYXJHZnguZmlsbFJvdW5kZWRSZWN0KGJ4LCBieSwgTWF0aC5tYXgoOCwgYmFyVyAqIHBjdCksIGJhckgsIDMpO1xuICAgIH1cblxuICAgIC8vIEJsYWRlIGxpdmVzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmxpZmVJY29ucy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgYWxpdmUgPSBpIDwgdGhpcy5saXZlcztcbiAgICAgIHRoaXMubGlmZUljb25zW2ldLnNldEFscGhhKGFsaXZlID8gMSA6IDAuMjIpO1xuICAgICAgaWYgKGFsaXZlKSB7XG4gICAgICAgIHRoaXMubGlmZUljb25zW2ldLmNsZWFyVGludCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5saWZlSWNvbnNbaV0uc2V0VGludCgweDY2MzMzMyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5iaW5Db3VudFRleHQuc2V0VGV4dChTdHJpbmcodGhpcy5wcmltZXNDb2xsZWN0ZWRJblNoaWZ0KSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZU5leHRRdWV1ZUxhYmVsKCk6IHZvaWQge1xuICAgIGNvbnN0IG5leHRWYWwgPSB0aGlzLnNoaWZ0Q29uZmlnLmxvZ3NbdGhpcy5sb2dJbmRleCArIDFdO1xuICAgIGlmIChuZXh0VmFsICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIHRoaXMubmV4dFF1ZXVlVGV4dC5zZXRUZXh0KGBORVhUIE9OIENPTlZFWU9SYCk7XG4gICAgICBjb25zdCBrbm90ID0gaXNLbm90dHlOdW1iZXIobmV4dFZhbCk7XG4gICAgICB0aGlzLm5leHRMb2dQcmV2aWV3SW1nLnNldFRleHR1cmUoa25vdCA/ICdsb2dfa25vdHR5JyA6ICdsb2dfY29tcG9zaXRlJyk7XG4gICAgICB0aGlzLm5leHRMb2dQcmV2aWV3VHh0LnNldFRleHQoU3RyaW5nKG5leHRWYWwpKTtcbiAgICAgIHRoaXMubmV4dExvZ1ByZXZpZXdUeHQuc2V0UG9zaXRpb24oa25vdCA/IDAgOiAtNiwga25vdCA/IDAgOiA1KTtcbiAgICAgIHRoaXMubmV4dExvZ1ByZXZpZXcuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5uZXh0UXVldWVUZXh0LnNldFRleHQoJ0ZJTkFMIExPRyBPRiBTSElGVCcpO1xuICAgICAgdGhpcy5uZXh0TG9nUHJldmlldy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUd1aWRhbmNlVGV4dCgpOiB2b2lkIHtcbiAgICBjb25zdCB2ZXJiID0gdGhpcy5pc0NvYXJzZVBvaW50ZXIgPyAnRHJhZyBvciB0YXAnIDogJ0RyYWcgb3IgY2xpY2snO1xuICAgIGlmICh0aGlzLmphbW1lZCkge1xuICAgICAgdGhpcy5mb290ZXJUZXh0LnNldFRleHQoJ1NBVyBKQU1NRUQhIFB1bGwgdGhlIHJlZCBTdGVhbSBMZXZlciB0byB2ZW50IHN0ZWFtIGFuZCByZXNldCB0aGUgYmxhZGVzLicpO1xuICAgICAgdGhpcy5mb290ZXJUZXh0LnNldENvbG9yKCcjZmY5YjliJyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuZm9vdGVyVGV4dC5zZXRDb2xvcignI2Y3ZTZjYycpO1xuICAgIGlmICh0aGlzLnNlbGVjdG9yVmlzaWJsZSAmJiB0aGlzLmFjdGl2ZUdhbnRyeU5vZGVJZCAhPT0gbnVsbCkge1xuICAgICAgY29uc3QgbiA9IHRoaXMubm9kZXMuZ2V0KHRoaXMuYWN0aXZlR2FudHJ5Tm9kZUlkKTtcbiAgICAgIHRoaXMuZm9vdGVyVGV4dC5zZXRUZXh0KFxuICAgICAgICBgQ2hvb3NlIGEgdmFsaWQgZmFjdG9yIHBhaXIgdGhhdCBtdWx0aXBsaWVzIHRvICR7bj8udmFsdWUgPz8gJyd9IFx1MjAxNCB3cm9uZyBwYWlycyBqYW0gdGhlIHNhdyFgXG4gICAgICApO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIEZpbmQgbmV4dCByZWFkeSBub2RlIGZvciBoZWxwZnVsIGNvbnRleHR1YWwgcHJvbXB0XG4gICAgY29uc3QgcmVhZHkgPSBBcnJheS5mcm9tKHRoaXMubm9kZXMudmFsdWVzKCkpLmZpbmQoKG4pID0+IG4uc3RhdHVzID09PSAncmVhZHknKTtcbiAgICBpZiAocmVhZHkpIHtcbiAgICAgIHRoaXMuZm9vdGVyVGV4dC5zZXRUZXh0KFxuICAgICAgICBgJHt2ZXJifSBsb2cgJHtyZWFkeS52YWx1ZX0gaW50byB0aGUgVHdpbi1CbGFkZSBTYXcgKG9yIGRyb3AgcHJpbWVzIHJpZ2h0IGluIHRoZSBFbWVyYWxkIEJpbikuYFxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5mb290ZXJUZXh0LnNldFRleHQoJ0FsbCBicmFuY2hlcyBlbmQgaW4gZ2xvd2luZyBlbWVyYWxkIHByaW1lcyEnKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dRdWlja1RvYXN0KHRpdGxlOiBzdHJpbmcsIHN1Yjogc3RyaW5nLCBjb2xvcjogbnVtYmVyLCBkdXJhdGlvbk1zID0gMTMwMCk6IHZvaWQge1xuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLmJhbm5lckNvbnRhaW5lcik7XG4gICAgdGhpcy5iYW5uZXJUaXRsZS5zZXRUZXh0KHRpdGxlKTtcbiAgICB0aGlzLmJhbm5lclN1Yi5zZXRUZXh0KHN1Yik7XG5cbiAgICBjb25zdCBidyA9IE1hdGgubWF4KHRoaXMuYmFubmVyVGl0bGUud2lkdGgsIHRoaXMuYmFubmVyU3ViLndpZHRoKSArIDQ4O1xuICAgIGNvbnN0IGJoID0gNjg7XG4gICAgdGhpcy5iYW5uZXJCZy5jbGVhcigpO1xuICAgIHRoaXMuYmFubmVyQmcuZmlsbFN0eWxlKGNvbG9yLCAwLjk2KTtcbiAgICB0aGlzLmJhbm5lckJnLmZpbGxSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDE0KTtcbiAgICB0aGlzLmJhbm5lckJnLmxpbmVTdHlsZSgzLCAweGZmZTRhMSwgMC45NSk7XG4gICAgdGhpcy5iYW5uZXJCZy5zdHJva2VSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDE0KTtcblxuICAgIHRoaXMuYmFubmVyQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSkuc2V0QWxwaGEoMSkuc2V0U2NhbGUoMC45KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5iYW5uZXJDb250YWluZXIsXG4gICAgICBzY2FsZVg6IDEsXG4gICAgICBzY2FsZVk6IDEsXG4gICAgICBkdXJhdGlvbjogMTYwLFxuICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgfSk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuYmFubmVyQ29udGFpbmVyLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkZWxheTogZHVyYXRpb25NcyxcbiAgICAgIGR1cmF0aW9uOiAyODAsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYmFubmVyQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ1Njb3JlKHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIHRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMWUxMDA4JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDQ1KTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0LFxuICAgICAgeTogeSAtIDQ4LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogODUwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdC5kZXN0cm95KCksXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4xKTtcblxuICAgIC8vIFNhd2JsYWRlIHJvdGF0aW9uIChzdG9wcyB3aGVuIGphbW1lZCwgc3BlZWRzIHVwIHdoZW4gc3BsaXR0aW5nKVxuICAgIGlmICghdGhpcy5qYW1tZWQgJiYgIXRoaXMuZ2FtZU92ZXIpIHtcbiAgICAgIGNvbnN0IHNwaW4gPSB0aGlzLnNlbGVjdG9yVmlzaWJsZSA/IDExLjUgOiA0LjIgKiB0aGlzLmNvbnZleW9yU3BlZWQ7XG4gICAgICB0aGlzLmJsYWRlTC5yb3RhdGlvbiArPSBkdCAqIHNwaW47XG4gICAgICB0aGlzLmJsYWRlUi5yb3RhdGlvbiAtPSBkdCAqIHNwaW47XG4gICAgfVxuXG4gICAgLy8gQ29udmV5b3Igcm9sbGVyIGFuaW1hdGlvblxuICAgIGlmICghdGhpcy5nYW1lT3Zlcikge1xuICAgICAgdGhpcy5jb252ZXlvck9mZnNldCArPSBkdCAqIDM2ICogdGhpcy5jb252ZXlvclNwZWVkO1xuICAgICAgdGhpcy5kcmF3Q29udmV5b3IoKTtcbiAgICB9XG5cbiAgICAvLyBQZXJpb2RpYyBkYXJrL3doaXRlIHN0ZWFtIHB1ZmZzIHdoaWxlIGphbW1lZFxuICAgIGlmICh0aGlzLmphbW1lZCAmJiAhdGhpcy5nYW1lT3Zlcikge1xuICAgICAgdGhpcy5qYW1TdGVhbVRpbWVyICs9IGR0O1xuICAgICAgaWYgKHRoaXMuamFtU3RlYW1UaW1lciA+PSAwLjQyKSB7XG4gICAgICAgIHRoaXMuamFtU3RlYW1UaW1lciA9IDA7XG4gICAgICAgIHRoaXMuc3RlYW1FbWl0dGVyLmV4cGxvZGUoNCwgdGhpcy5MLmdhbnRyeVgsIHRoaXMuTC5nYW50cnlZIC0gMTYgKiB0aGlzLkwuZ2FudHJ5U2NhbGUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBvbGwgaGFyZHdhcmUgZ2FtZXBhZFxuICAgIHRoaXMucG9sbEdhbWVwYWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9sbEdhbWVwYWQoKTogdm9pZCB7XG4gICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgPT09ICd1bmRlZmluZWQnIHx8ICFuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMpIHJldHVybjtcbiAgICBjb25zdCBwYWRzID0gbmF2aWdhdG9yLmdldEdhbWVwYWRzKCk7XG4gICAgY29uc3QgcGFkID0gcGFkcyAmJiBwYWRzWzBdO1xuICAgIGlmICghcGFkKSByZXR1cm47XG5cbiAgICBjb25zdCBwcmVzc2VkID0gKGlkeDogbnVtYmVyKTogYm9vbGVhbiA9PiB7XG4gICAgICBjb25zdCBjdXIgPSBCb29sZWFuKHBhZC5idXR0b25zW2lkeF0/LnByZXNzZWQpO1xuICAgICAgY29uc3QgcHJldiA9IEJvb2xlYW4odGhpcy5wcmV2UGFkQnV0dG9uc1tpZHhdKTtcbiAgICAgIHRoaXMucHJldlBhZEJ1dHRvbnNbaWR4XSA9IGN1cjtcbiAgICAgIHJldHVybiBjdXIgJiYgIXByZXY7XG4gICAgfTtcblxuICAgIGlmICh0aGlzLmphbW1lZCAmJiAocHJlc3NlZCgwKSB8fCBwcmVzc2VkKDEpIHx8IHByZXNzZWQoMikgfHwgcHJlc3NlZCgzKSkpIHtcbiAgICAgIHRoaXMucHVsbFJlc2V0TGV2ZXIoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zZWxlY3RvclZpc2libGUpIHtcbiAgICAgIGlmIChwcmVzc2VkKDApKSB0aGlzLmNob29zZUZhY3Rvck9wdGlvbigwKTtcbiAgICAgIGVsc2UgaWYgKHByZXNzZWQoMSkpIHRoaXMuY2hvb3NlRmFjdG9yT3B0aW9uKDEpO1xuICAgICAgZWxzZSBpZiAocHJlc3NlZCgyKSkgdGhpcy5jaG9vc2VGYWN0b3JPcHRpb24oMik7XG4gICAgICBlbHNlIGlmIChwcmVzc2VkKDMpKSB0aGlzLmNob29zZUZhY3Rvck9wdGlvbigzKTtcbiAgICB9IGVsc2UgaWYgKHByZXNzZWQoMCkpIHtcbiAgICAgIHRoaXMubG9hZE5leHRSZWFkeUxvZygpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBsb2FkTmV4dFJlYWR5TG9nKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IHJlYWR5ID0gQXJyYXkuZnJvbSh0aGlzLm5vZGVzLnZhbHVlcygpKS5maW5kKChuKSA9PiBuLnN0YXR1cyA9PT0gJ3JlYWR5Jyk7XG4gICAgaWYgKCFyZWFkeSkgcmV0dXJuIGZhbHNlO1xuICAgIHJldHVybiB0aGlzLmxvYWRMb2dJbnRvR2FudHJ5KHJlYWR5LmlkKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJHYW1lSGFuZGxlKCk6IHZvaWQge1xuICAgIHRoaXMuc3luY0hhbmRsZVN0YXRlKCk7XG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5sb2FkTmV4dFJlYWR5TG9nID0gKCkgPT4gdGhpcy5sb2FkTmV4dFJlYWR5TG9nKCk7XG4gICAgICB3aW5kb3cuZ2FtZS5zZWxlY3RPcHRpb24gPSAoaWR4OiBudW1iZXIpID0+IHRoaXMuY2hvb3NlRmFjdG9yT3B0aW9uKGlkeCk7XG4gICAgICB3aW5kb3cuZ2FtZS5wdWxsTGV2ZXIgPSAoKSA9PiB0aGlzLnB1bGxSZXNldExldmVyKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jSGFuZGxlU3RhdGUoKTogdm9pZCB7XG4gICAgaWYgKCF3aW5kb3cuZ2FtZSkgcmV0dXJuO1xuICAgIGNvbnN0IHJvb3QgPSB0aGlzLnJvb3ROb2RlSWQgIT09IG51bGwgPyB0aGlzLm5vZGVzLmdldCh0aGlzLnJvb3ROb2RlSWQpIDogbnVsbDtcbiAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHtcbiAgICAgIHNjcmVlbjogdGhpcy5nYW1lT3ZlciA/ICdnYW1lb3ZlcicgOiAncGxheWluZycsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGJlc3RTY29yZTogTWF0aC5tYXgodGhpcy5zY29yZSwgZ2V0U2F2ZURhdGEoKS5iZXN0U2NvcmUpLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBtYXhMaXZlczogdGhpcy5tYXhMaXZlcyxcbiAgICAgIGNvbWJvOiB0aGlzLmNvbWJvLFxuICAgICAgbXVsdGlwbGllcjogdGhpcy5tdWx0aXBsaWVyLFxuICAgICAgc2hpZnROdW1iZXI6IHRoaXMuc2hpZnROdW1iZXIsXG4gICAgICBsb2dJbmRleDogdGhpcy5sb2dJbmRleCxcbiAgICAgIGxvZ3NJblNoaWZ0OiB0aGlzLnNoaWZ0Q29uZmlnLmxvZ3MubGVuZ3RoLFxuICAgICAgY3VycmVudFJvb3RWYWx1ZTogcm9vdCA/IHJvb3QudmFsdWUgOiAwLFxuICAgICAgamFtbWVkOiB0aGlzLmphbW1lZCxcbiAgICAgIGFjdGl2ZUdhbnRyeU5vZGVJZDogdGhpcy5hY3RpdmVHYW50cnlOb2RlSWQsXG4gICAgICBhY3RpdmVPcHRpb25zOiBbLi4udGhpcy5hY3RpdmVPcHRpb25zXSxcbiAgICAgIHByaW1lc0NvbGxlY3RlZEluU2hpZnQ6IHRoaXMucHJpbWVzQ29sbGVjdGVkSW5TaGlmdCxcbiAgICAgIHRyZWVzQ29tcGxldGVkOiB0aGlzLnRyZWVzQ29tcGxldGVkLFxuICAgICAgY29udmV5b3JTcGVlZDogdGhpcy5jb252ZXlvclNwZWVkLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5MID8gdGhpcy5MLmdhbnRyeVggOiAwKSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLkwgPyB0aGlzLkwuZ2FudHJ5WSA6IDApLFxuICAgICAgICBzdGF0ZTogdGhpcy5qYW1tZWQgPyAnamFtbWVkJyA6IHRoaXMuc2VsZWN0b3JWaXNpYmxlID8gJ3NwbGl0dGluZycgOiAncmVhZHknLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBGYWN0b3JQYWlyT3B0aW9uLCBTaGlmdENvbmZpZyB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGZ1bmN0aW9uIGlzUHJpbWUobjogbnVtYmVyKTogYm9vbGVhbiB7XG4gIGlmIChuIDwgMikgcmV0dXJuIGZhbHNlO1xuICBpZiAobiA9PT0gMiB8fCBuID09PSAzKSByZXR1cm4gdHJ1ZTtcbiAgaWYgKG4gJSAyID09PSAwIHx8IG4gJSAzID09PSAwKSByZXR1cm4gZmFsc2U7XG4gIGZvciAobGV0IGkgPSA1OyBpICogaSA8PSBuOyBpICs9IDYpIHtcbiAgICBpZiAobiAlIGkgPT09IDAgfHwgbiAlIChpICsgMikgPT09IDApIHJldHVybiBmYWxzZTtcbiAgfVxuICByZXR1cm4gdHJ1ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHByaW1lRmFjdG9yaXphdGlvbihuOiBudW1iZXIpOiBudW1iZXJbXSB7XG4gIGNvbnN0IGZhY3RvcnM6IG51bWJlcltdID0gW107XG4gIGxldCByZW0gPSBuO1xuICBsZXQgZCA9IDI7XG4gIHdoaWxlIChkICogZCA8PSByZW0pIHtcbiAgICB3aGlsZSAocmVtICUgZCA9PT0gMCkge1xuICAgICAgZmFjdG9ycy5wdXNoKGQpO1xuICAgICAgcmVtID0gTWF0aC5mbG9vcihyZW0gLyBkKTtcbiAgICB9XG4gICAgZCArPSBkID09PSAyID8gMSA6IDI7XG4gIH1cbiAgaWYgKHJlbSA+IDEpIGZhY3RvcnMucHVzaChyZW0pO1xuICByZXR1cm4gZmFjdG9ycztcbn1cblxuLyoqXG4gKiBUb3VnaCB3b29kIGtub3RzIGFyZSBjb21wb3NpdGUgbnVtYmVycyB0aGF0IHJlcXVpcmUgYXQgbGVhc3QgMiBzcGxpdHNcbiAqIChpLmUuIDMgb3IgbW9yZSBwcmltZSBmYWN0b3JzLCBzdWNoIGFzIDEyLCAxOCwgMjQsIDM2LCA0OCwgNjAsIDcyLi4uKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGlzS25vdHR5TnVtYmVyKG46IG51bWJlcik6IGJvb2xlYW4ge1xuICBpZiAoaXNQcmltZShuKSB8fCBuIDwgMTIpIHJldHVybiBmYWxzZTtcbiAgcmV0dXJuIHByaW1lRmFjdG9yaXphdGlvbihuKS5sZW5ndGggPj0gMztcbn1cblxuLyoqXG4gKiBSZXR1cm5zIGFsbCB1bmlxdWUgbm9uLXRyaXZpYWwgZmFjdG9yIHBhaXJzIFthLCBiXSB3aXRoIDIgPD0gYSA8PSBiIGFuZCBhICogYiA9PT0gbi5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdldFZhbGlkRmFjdG9yUGFpcnMobjogbnVtYmVyKTogQXJyYXk8W251bWJlciwgbnVtYmVyXT4ge1xuICBjb25zdCBwYWlyczogQXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbXTtcbiAgY29uc3QgbGltaXQgPSBNYXRoLmZsb29yKE1hdGguc3FydChuKSk7XG4gIGZvciAobGV0IGEgPSAyOyBhIDw9IGxpbWl0OyBhKyspIHtcbiAgICBpZiAobiAlIGEgPT09IDApIHtcbiAgICAgIHBhaXJzLnB1c2goW2EsIG4gLyBhXSk7XG4gICAgfVxuICB9XG4gIHJldHVybiBwYWlycztcbn1cblxuZnVuY3Rpb24gc2h1ZmZsZTxUPihhcnI6IFRbXSk6IFRbXSB7XG4gIGNvbnN0IGNvcHkgPSBbLi4uYXJyXTtcbiAgZm9yIChsZXQgaSA9IGNvcHkubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgIGNvbnN0IGogPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAoaSArIDEpKTtcbiAgICBbY29weVtpXSwgY29weVtqXV0gPSBbY29weVtqXSwgY29weVtpXV07XG4gIH1cbiAgcmV0dXJuIGNvcHk7XG59XG5cbi8qKlxuICogR2VuZXJhdGVzIDQgZmFjdG9yIHBhaXIgY2hvaWNlcyBmb3IgYSBjb21wb3NpdGUgbnVtYmVyIG46XG4gKiAtIEluY2x1ZGVzIDEgb3IgMiB2YWxpZCBmYWN0b3IgcGFpcnMgKGlmIG11bHRpcGxlIGV4aXN0LCB1cCB0byAyIHZhbGlkIHBhaXJzKVxuICogLSBGaWxscyB0aGUgcmVtYWluaW5nIHNsb3RzIHdpdGggcGxhdXNpYmxlIEdyYWRlLTQgbXVsdGlwbGljYXRpb24gZGlzdHJhY3RvcnNcbiAqICAgd2hlcmUgYSA+PSAyLCBiID49IDIsIGFuZCBhICogYiAhPT0gbi5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGdlbmVyYXRlRmFjdG9yT3B0aW9ucyhuOiBudW1iZXIpOiBGYWN0b3JQYWlyT3B0aW9uW10ge1xuICBjb25zdCB2YWxpZCA9IHNodWZmbGUoZ2V0VmFsaWRGYWN0b3JQYWlycyhuKSk7XG4gIGNvbnN0IG51bVZhbGlkID0gdmFsaWQubGVuZ3RoID49IDIgPyAyIDogMTtcbiAgY29uc3QgY2hvc2VuVmFsaWQ6IEZhY3RvclBhaXJPcHRpb25bXSA9IHZhbGlkLnNsaWNlKDAsIG51bVZhbGlkKS5tYXAoKFthLCBiXSkgPT4gKHtcbiAgICBhLFxuICAgIGIsXG4gICAgaXNWYWxpZDogdHJ1ZSxcbiAgfSkpO1xuXG4gIGNvbnN0IHVzZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KFxuICAgIGNob3NlblZhbGlkLm1hcCgocCkgPT4gYCR7TWF0aC5taW4ocC5hLCBwLmIpfXgke01hdGgubWF4KHAuYSwgcC5iKX1gKVxuICApO1xuXG4gIC8vIEJ1aWxkIGNhbmRpZGF0ZSBkaXN0cmFjdG9ycyBjbG9zZSBpbiBwcm9kdWN0IHRvIG5cbiAgY29uc3QgY2FuZGlkYXRlczogQXJyYXk8W251bWJlciwgbnVtYmVyXT4gPSBbXTtcbiAgY29uc3QgbWF4RmFjdG9yID0gTWF0aC5taW4oTWF0aC5tYXgoMTIsIE1hdGguY2VpbChuIC8gMikpLCAyMCk7XG5cbiAgLy8gTmVhci1taXNzIHBlcnR1cmJhdGlvbnMgZnJvbSB2YWxpZCBwYWlycyBmaXJzdCAoZ3JlYXQgcGVkYWdvZ2ljYWwgZGlzdHJhY3RvcnMpXG4gIGZvciAoY29uc3QgW3ZhLCB2Yl0gb2YgdmFsaWQpIHtcbiAgICBjb25zdCBkZWx0YXMgPSBbXG4gICAgICBbdmEsIHZiICsgMV0sXG4gICAgICBbdmEsIHZiIC0gMV0sXG4gICAgICBbdmEgKyAxLCB2Yl0sXG4gICAgICBbdmEgLSAxLCB2Yl0sXG4gICAgICBbdmEgKyAxLCB2YiAtIDFdLFxuICAgICAgW3ZhIC0gMSwgdmIgKyAxXSxcbiAgICAgIFt2YSwgdmIgKyAyXSxcbiAgICAgIFt2YSArIDIsIHZiIC0gMV0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IFtjYSwgY2JdIG9mIGRlbHRhcykge1xuICAgICAgaWYgKGNhID49IDIgJiYgY2IgPj0gMiAmJiBjYSAqIGNiICE9PSBuKSB7XG4gICAgICAgIGNvbnN0IGxvID0gTWF0aC5taW4oY2EsIGNiKTtcbiAgICAgICAgY29uc3QgaGkgPSBNYXRoLm1heChjYSwgY2IpO1xuICAgICAgICBjYW5kaWRhdGVzLnB1c2goW2xvLCBoaV0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIC8vIEZhbGxiYWNrIHN3ZWVwIG5lYXIgbiBpZiBzdGlsbCBzaG9ydFxuICBmb3IgKGxldCBhID0gMjsgYSA8PSBtYXhGYWN0b3I7IGErKykge1xuICAgIGNvbnN0IGFwcHJveEIgPSBNYXRoLm1heCgyLCBNYXRoLnJvdW5kKG4gLyBhKSk7XG4gICAgZm9yIChsZXQgZGIgPSAtMjsgZGIgPD0gMjsgZGIrKykge1xuICAgICAgY29uc3QgYiA9IGFwcHJveEIgKyBkYjtcbiAgICAgIGlmIChiID49IDIgJiYgYSAqIGIgIT09IG4gJiYgTWF0aC5hYnMoYSAqIGIgLSBuKSA8PSBNYXRoLm1heCg2LCBNYXRoLmZsb29yKG4gKiAwLjM1KSkpIHtcbiAgICAgICAgY2FuZGlkYXRlcy5wdXNoKFtNYXRoLm1pbihhLCBiKSwgTWF0aC5tYXgoYSwgYildKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBkaXN0cmFjdG9yczogRmFjdG9yUGFpck9wdGlvbltdID0gW107XG4gIGZvciAoY29uc3QgW2EsIGJdIG9mIHNodWZmbGUoY2FuZGlkYXRlcykpIHtcbiAgICBpZiAoZGlzdHJhY3RvcnMubGVuZ3RoID49IDQgLSBjaG9zZW5WYWxpZC5sZW5ndGgpIGJyZWFrO1xuICAgIGNvbnN0IGtleSA9IGAke2F9eCR7Yn1gO1xuICAgIGlmICghdXNlZEtleXMuaGFzKGtleSkpIHtcbiAgICAgIHVzZWRLZXlzLmFkZChrZXkpO1xuICAgICAgZGlzdHJhY3RvcnMucHVzaCh7IGEsIGIsIGlzVmFsaWQ6IGZhbHNlIH0pO1xuICAgIH1cbiAgfVxuXG4gIC8vIEFic29sdXRlIHNhZmV0eSBmYWxsYmFjayBmb3IgdmVyeSBzbWFsbCBudW1iZXJzIGxpa2UgNFxuICBsZXQgc2FmZXR5QSA9IDI7XG4gIGxldCBzYWZldHlCID0gMztcbiAgd2hpbGUgKGRpc3RyYWN0b3JzLmxlbmd0aCA8IDQgLSBjaG9zZW5WYWxpZC5sZW5ndGgpIHtcbiAgICBpZiAoc2FmZXR5QSAqIHNhZmV0eUIgIT09IG4pIHtcbiAgICAgIGNvbnN0IGxvID0gTWF0aC5taW4oc2FmZXR5QSwgc2FmZXR5Qik7XG4gICAgICBjb25zdCBoaSA9IE1hdGgubWF4KHNhZmV0eUEsIHNhZmV0eUIpO1xuICAgICAgY29uc3Qga2V5ID0gYCR7bG99eCR7aGl9YDtcbiAgICAgIGlmICghdXNlZEtleXMuaGFzKGtleSkpIHtcbiAgICAgICAgdXNlZEtleXMuYWRkKGtleSk7XG4gICAgICAgIGRpc3RyYWN0b3JzLnB1c2goeyBhOiBsbywgYjogaGksIGlzVmFsaWQ6IGZhbHNlIH0pO1xuICAgICAgfVxuICAgIH1cbiAgICBzYWZldHlCKys7XG4gICAgaWYgKHNhZmV0eUIgPiA5KSB7XG4gICAgICBzYWZldHlBKys7XG4gICAgICBzYWZldHlCID0gc2FmZXR5QTtcbiAgICB9XG4gIH1cblxuICByZXR1cm4gc2h1ZmZsZShbLi4uY2hvc2VuVmFsaWQsIC4uLmRpc3RyYWN0b3JzXSk7XG59XG5cbmV4cG9ydCBjb25zdCBTSElGVFM6IFNoaWZ0Q29uZmlnW10gPSBbXG4gIHtcbiAgICBzaGlmdE51bWJlcjogMSxcbiAgICB0aXRsZTogJ01vcm5pbmcgQ2VkYXIgUnVuJyxcbiAgICBsb2dzOiBbMTIsIDksIDcsIDE1LCAxNl0sXG4gIH0sXG4gIHtcbiAgICBzaGlmdE51bWJlcjogMixcbiAgICB0aXRsZTogJ1R3aW4tQmxhZGUgVGltYmVyJyxcbiAgICBsb2dzOiBbMTgsIDExLCAyMCwgMjEsIDI0XSxcbiAgfSxcbiAge1xuICAgIHNoaWZ0TnVtYmVyOiAzLFxuICAgIHRpdGxlOiAnS25vdHR5IFJlZHdvb2QnLFxuICAgIGxvZ3M6IFsyOCwgMTMsIDMwLCAzMiwgMzZdLFxuICB9LFxuICB7XG4gICAgc2hpZnROdW1iZXI6IDQsXG4gICAgdGl0bGU6ICdJcm9uYmFyayBSdXNoJyxcbiAgICBsb2dzOiBbNDAsIDE3LCA0MiwgNDUsIDQ4XSxcbiAgfSxcbiAge1xuICAgIHNoaWZ0TnVtYmVyOiA1LFxuICAgIHRpdGxlOiAnT2xkIEdyb3d0aCBHaWFudHMnLFxuICAgIGxvZ3M6IFs1NCwgMTksIDU2LCA2MCwgNjQsIDcyXSxcbiAgfSxcbiAge1xuICAgIHNoaWZ0TnVtYmVyOiA2LFxuICAgIHRpdGxlOiAnTWFzdGVyIE1pbGx3cmlnaHQnLFxuICAgIGxvZ3M6IFs4MSwgMjMsIDg0LCA5MCwgOTYsIDEwMF0sXG4gIH0sXG5dO1xuXG5jb25zdCBPVkVSVElNRV9DT01QT1NJVEVTID0gWzI0LCAyOCwgMzAsIDMyLCAzNiwgNDAsIDQyLCA0NSwgNDgsIDUwLCA1NCwgNTYsIDYwLCA2MywgNjQsIDcyLCA3NSwgODAsIDgxLCA4NCwgOTAsIDk2LCA5OCwgMTAwXTtcbmNvbnN0IE9WRVJUSU1FX1BSSU1FUyA9IFsxMywgMTcsIDE5LCAyMywgMjksIDMxLCAzNywgNDEsIDQzXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdldFNoaWZ0Q29uZmlnKHNoaWZ0TnVtYmVyOiBudW1iZXIpOiBTaGlmdENvbmZpZyB7XG4gIGNvbnN0IHByZXNldCA9IFNISUZUU1tzaGlmdE51bWJlciAtIDFdO1xuICBpZiAocHJlc2V0KSByZXR1cm4gcHJlc2V0O1xuXG4gIGNvbnN0IGxvZ3M6IG51bWJlcltdID0gW107XG4gIGNvbnN0IGNvbXBQb29sID0gc2h1ZmZsZShPVkVSVElNRV9DT01QT1NJVEVTKTtcbiAgY29uc3QgcHJpbWVQb29sID0gc2h1ZmZsZShPVkVSVElNRV9QUklNRVMpO1xuICBsb2dzLnB1c2goY29tcFBvb2xbMF0sIGNvbXBQb29sWzFdLCBwcmltZVBvb2xbMF0sIGNvbXBQb29sWzJdLCBjb21wUG9vbFszXSwgY29tcFBvb2xbNF0pO1xuICByZXR1cm4ge1xuICAgIHNoaWZ0TnVtYmVyLFxuICAgIHRpdGxlOiBgT3ZlcnRpbWUgU2hpZnQgIyR7c2hpZnROdW1iZXJ9YCxcbiAgICBsb2dzLFxuICB9O1xufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxRQUNGO0FBQUEsUUFDQSxDQUFDLFFBQVE7QUFDUCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixtQkFBTyxHQUFHO0FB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UTtBQUNWLGFBQU8saUJBQWlCLG9CQUFvQixDQUFDLE1BQU07QUFDakQsVUFBRSxlQUFlO0FBQUEsTUFDbkIsQ0FBQztBQUFBLElBQ0g7QUFBQSxFQUNGLENBQUM7QUFFRCxTQUFPLE9BQU87QUFBQSxJQUNaLE9BQU87QUFBQSxJQUNQLElBQUksU0FBaUI7QUFDbkIsWUFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxZQUFNLFNBQVUsVUFBVSxNQUFRO0FBQ2xDLGVBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGFBQUssS0FBSyxZQUFZLElBQUksSUFBSSxJQUFJLFFBQVEsTUFBTTtBQUFBLE1BQ2xEO0FBQUEsSUFDRjtBQUFBLElBQ0EsUUFBUTtBQUNOLFdBQUssS0FBSyxNQUFNO0FBQUEsSUFDbEI7QUFBQSxJQUNBLFNBQVM7QUFDUCxXQUFLLEtBQUssS0FBSztBQUFBLElBQ2pCO0FBQUEsRUFDRjsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
