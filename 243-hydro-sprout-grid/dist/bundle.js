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

  // ../tmp/pf-build-phaser-shim-mtrwGx/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-mtrwGx/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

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

  // src/audio.ts
  var GreenhouseAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.72,
        muteStorageKey: "hydro-sprout-grid-muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/greenhouse_bgm.mp3",
        click: "assets/audio/sfx_click.wav",
        herb: "assets/audio/sfx_herb.wav",
        water: "assets/audio/sfx_water.wav",
        sprinkler: "assets/audio/sfx_sprinkler.wav",
        success: "assets/audio/sfx_success.wav",
        error: "assets/audio/sfx_error.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.32, fadeMs: 600 });
      }
    }
    playClick() {
      this.manager.playSfx("click", { volume: 0.65, jitter: 0.08 });
    }
    playHerb() {
      this.manager.playSfx("herb", { volume: 0.7, jitter: 0.1 });
    }
    playWater() {
      this.manager.playSfx("water", { volume: 0.7, jitter: 0.1 });
    }
    playSprinkler() {
      this.manager.playSfx("sprinkler", { volume: 0.75 });
    }
    playSuccess() {
      this.manager.playSfx("success", { volume: 0.8 });
    }
    playError() {
      this.manager.playSfx("error", { volume: 0.65 });
    }
    toggleMute() {
      this.manager.toggleMute();
      return this.manager.isMuted();
    }
    isMuted() {
      return this.manager.isMuted();
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/levels.ts
  var LEVELS = [
    {
      id: 1,
      herbName: "Sweet Basil",
      herbAccent: "#22c55e",
      vNum: 1,
      vDen: 2,
      hNum: 1,
      hDen: 2,
      promptVerb: "water",
      tip: "Slice 2 vertical columns and 2 horizontal rows. Count the double-shaded cell out of all 4 cells!"
    },
    {
      id: 2,
      herbName: "Peppermint",
      herbAccent: "#10b981",
      vNum: 1,
      vDen: 3,
      hNum: 1,
      hDen: 2,
      promptVerb: "water",
      tip: "1/3 vertically \xD7 1/2 horizontally splits the bed into 3 \xD7 2 = 6 equal cells."
    },
    {
      id: 3,
      herbName: "Garden Thyme",
      herbAccent: "#16a34a",
      vNum: 2,
      vDen: 3,
      hNum: 1,
      hDen: 2,
      promptVerb: "harvest",
      tip: "Shade 2 of 3 columns, then 1 of 2 rows. How many overlap cells out of 6?"
    },
    {
      id: 4,
      herbName: "Fresh Cilantro",
      herbAccent: "#22c55e",
      vNum: 3,
      vDen: 4,
      hNum: 1,
      hDen: 2,
      promptVerb: "water",
      tip: "3 shaded columns \xD7 1 shaded row gives the numerator; 4 \xD7 2 gives the denominator."
    },
    {
      id: 5,
      herbName: "Lemon Balm",
      herbAccent: "#84cc16",
      vNum: 2,
      vDen: 3,
      hNum: 3,
      hDen: 4,
      promptVerb: "water",
      tip: "Multiply numerators (2 \xD7 3) for the overlap cells, and denominators (3 \xD7 4) for total cells!"
    },
    {
      id: 6,
      herbName: "Rosemary",
      herbAccent: "#15803d",
      vNum: 3,
      vDen: 5,
      hNum: 2,
      hDen: 3,
      promptVerb: "harvest",
      tip: "Five vertical columns and three horizontal rows create 15 equal tray cells."
    },
    {
      id: 7,
      herbName: "Greek Oregano",
      herbAccent: "#059669",
      vNum: 4,
      vDen: 5,
      hNum: 3,
      hDen: 4,
      promptVerb: "water",
      tip: "Look at the bright teal overlap rectangle: 4 wide by 3 tall out of 5 \xD7 4 total cells."
    },
    {
      id: 8,
      herbName: "Emerald Sage",
      herbAccent: "#047857",
      vNum: 5,
      vDen: 6,
      hNum: 3,
      hDen: 4,
      promptVerb: "harvest",
      tip: "Master tray! 5/6 vertically and 3/4 horizontally creates 24 cells total."
    }
  ];
  function gcd(a, b) {
    let x = Math.abs(Math.round(a));
    let y = Math.abs(Math.round(b));
    while (y !== 0) {
      const t = y;
      y = x % y;
      x = t;
    }
    return x || 1;
  }
  function validateAttempt(level, grid) {
    const verticalOk = grid.vDen === level.vDen && grid.vNum === level.vNum;
    const horizontalOk = grid.hDen === level.hDen && grid.hNum === level.hNum;
    const expectedNum = level.vNum * level.hNum;
    const expectedDen = level.vDen * level.hDen;
    const d = gcd(expectedNum, expectedDen);
    const reducedNum = expectedNum / d;
    const reducedDen = expectedDen / d;
    const exactAreaMatch = grid.predNum === expectedNum && grid.predDen === expectedDen;
    const simplifiedMatch = grid.predDen > 0 && grid.predNum * expectedDen === expectedNum * grid.predDen;
    const productOk = exactAreaMatch || simplifiedMatch;
    let message = "";
    if (verticalOk && horizontalOk && productOk) {
      if (reducedDen !== expectedDen) {
        message = `Perfect! ${level.vNum}/${level.vDen} \xD7 ${level.hNum}/${level.hDen} = ${expectedNum}/${expectedDen} (or ${reducedNum}/${reducedDen}) of the bed!`;
      } else {
        message = `Perfect! ${level.vNum}/${level.vDen} \xD7 ${level.hNum}/${level.hDen} = ${expectedNum}/${expectedDen} of the bed!`;
      }
    } else if (!verticalOk && !horizontalOk) {
      message = `Adjust both bed slices: ${level.vNum}/${level.vDen} vertical herb columns and ${level.hNum}/${level.hDen} horizontal water rows.`;
    } else if (!verticalOk) {
      if (grid.vDen !== level.vDen) {
        message = `Check vertical herb slices: divide the bed into ${level.vDen} equal columns first.`;
      } else {
        message = `Check vertical herb shading: shade ${level.vNum} of the ${level.vDen} columns.`;
      }
    } else if (!horizontalOk) {
      if (grid.hDen !== level.hDen) {
        message = `Check horizontal water slices: divide the bed into ${level.hDen} equal rows first.`;
      } else {
        message = `Check horizontal water shading: shade ${level.hNum} of the ${level.hDen} rows.`;
      }
    } else {
      message = `Your grid matches! Now count the teal overlap cells (${level.vNum} \xD7 ${level.hNum}) over all cells (${level.vDen} \xD7 ${level.hDen}).`;
    }
    return {
      ok: verticalOk && horizontalOk && productOk,
      verticalOk,
      horizontalOk,
      productOk,
      exactAreaMatch,
      simplifiedMatch,
      expectedNum,
      expectedDen,
      reducedNum,
      reducedDen,
      message
    };
  }

  // src/scenes/GreenhouseScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var GreenhouseScene = class extends import_phaser.default.Scene {
    callbacks;
    bgImage;
    ambientEmitter;
    waterEmitters = [];
    sparkleEmitter;
    bedGfx;
    overlayGfx;
    highlightGfx;
    sproutSprites = [];
    nozzleSprites = [];
    colHeaderText;
    rowHeaderText;
    overlapBadgeText;
    cellLabels = [];
    bed = { x: 160, y: 120, size: 360, headerThick: 34, frameThick: 14 };
    gridState = {
      vDen: 2,
      vNum: 1,
      hDen: 2,
      hNum: 1,
      predNum: 1,
      predDen: 4
    };
    currentLevel;
    interactiveEnabled = false;
    sprinklersActive = false;
    dragMode = "none";
    lastDragCol = -1;
    lastDragRow = -1;
    highlightTimer = 0;
    highlightVertical = false;
    highlightHorizontal = false;
    simTime = 0;
    resizeHandler;
    constructor() {
      super({ key: "GreenhouseScene" });
    }
    init(data) {
      if (data?.callbacks) {
        this.callbacks = data.callbacks;
      }
      this.interactiveEnabled = false;
      this.sprinklersActive = false;
      this.dragMode = "none";
      this.lastDragCol = -1;
      this.lastDragRow = -1;
      this.highlightTimer = 0;
      this.highlightVertical = false;
      this.highlightHorizontal = false;
      this.sproutSprites = [];
      this.nozzleSprites = [];
      this.waterEmitters = [];
      this.cellLabels = [];
    }
    preload() {
      if (!this.textures.exists("greenhouse_bg")) {
        this.load.image("greenhouse_bg", "assets/backgrounds/greenhouse_bg.png");
      }
      if (!this.textures.exists("sprinkler_nozzle")) {
        this.load.image("sprinkler_nozzle", "assets/sprites/sprinkler_nozzle.png");
      }
      if (!this.textures.exists("herb_sprout")) {
        this.load.spritesheet("herb_sprout", "assets/sprites/herb_sprout_4x1.png", {
          frameWidth: 1024,
          frameHeight: 1024
        });
      }
    }
    create() {
      this.ensureParticleTextures();
      this.bgImage = this.add.image(0, 0, "greenhouse_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.ambientEmitter = this.add.particles(0, 0, "particle_soft", {
        x: { min: 0, max: Math.max(400, this.scale.width) },
        y: { min: 0, max: Math.max(300, this.scale.height) },
        lifespan: { min: 4500, max: 8e3 },
        speedY: { min: -12, max: -4 },
        speedX: { min: -8, max: 12 },
        scale: { start: 0.35, end: 0.08 },
        alpha: { start: 0.45, end: 0 },
        tint: [16707722, 16777215, 12318672],
        frequency: 260,
        quantity: 1
      });
      this.ambientEmitter.setDepth(2);
      this.bedGfx = this.add.graphics().setDepth(5);
      this.overlayGfx = this.add.graphics().setDepth(15);
      this.highlightGfx = this.add.graphics().setDepth(25);
      for (let i = 0; i < 3; i++) {
        const nozzle = this.add.image(0, 0, "sprinkler_nozzle").setOrigin(0.5, 0.55).setDepth(22);
        this.nozzleSprites.push(nozzle);
        const emitter = this.add.particles(0, 0, "particle_drop", {
          speedX: { min: -95, max: 95 },
          speedY: { min: 70, max: 210 },
          gravityY: 140,
          lifespan: { min: 520, max: 950 },
          scale: { start: 0.55, end: 0.12 },
          alpha: { start: 0.9, end: 0 },
          tint: [3718648, 8246268, 14742270, 16777215],
          frequency: 24,
          quantity: 2,
          emitting: false
        });
        emitter.setDepth(24);
        this.waterEmitters.push(emitter);
      }
      this.sparkleEmitter = this.add.particles(0, 0, "particle_soft", {
        speed: { min: 40, max: 140 },
        angle: { min: 0, max: 360 },
        lifespan: { min: 550, max: 1050 },
        scale: { start: 0.65, end: 0 },
        alpha: { start: 1, end: 0 },
        tint: [16638023, 3462041, 3718648, 16777215],
        emitting: false
      });
      this.sparkleEmitter.setDepth(30);
      this.colHeaderText = this.add.text(0, 0, "HERB COLUMNS: 1/2", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#14532d",
        stroke: "#fbf7ec",
        strokeThickness: 5
      }).setOrigin(0.5, 1).setDepth(26);
      this.rowHeaderText = this.add.text(0, 0, "WATER\n1/2", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "17px",
        color: "#075985",
        stroke: "#fbf7ec",
        strokeThickness: 5,
        align: "center"
      }).setOrigin(1, 0.5).setDepth(26);
      this.overlapBadgeText = this.add.text(0, 0, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "26px",
        color: "#ffffff",
        stroke: "#0f766e",
        strokeThickness: 6,
        align: "center"
      }).setOrigin(0.5, 0.5).setDepth(32).setVisible(false);
      this.input.on("pointerdown", (pointer) => {
        if (!this.interactiveEnabled || this.sprinklersActive) return;
        this.handlePointerInput(pointer.x, pointer.y, true);
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.interactiveEnabled || this.sprinklersActive || !pointer.isDown) return;
        if (this.dragMode !== "none") {
          this.handlePointerInput(pointer.x, pointer.y, false);
        }
      });
      this.input.on("pointerup", () => {
        this.dragMode = "none";
        this.lastDragCol = -1;
        this.lastDragRow = -1;
      });
      this.resizeHandler = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.layout(this.scale.width, this.scale.height);
      this.redrawBed();
      if (this.callbacks?.onReady) {
        this.callbacks.onReady();
      }
    }
    ensureParticleTextures() {
      if (!this.textures.exists("particle_soft")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16777215, 1);
        g.fillCircle(12, 12, 11);
        g.generateTexture("particle_soft", 24, 24);
        g.destroy();
      }
      if (!this.textures.exists("particle_drop")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16777215, 1);
        g.fillEllipse(8, 12, 10, 16);
        g.generateTexture("particle_drop", 16, 22);
        g.destroy();
      }
    }
    setInteractiveMode(enabled) {
      this.interactiveEnabled = enabled;
      this.layout(this.scale.width, this.scale.height);
      this.redrawBed();
    }
    syncState(level, grid, sprinklersActive) {
      this.currentLevel = level;
      this.gridState = { ...grid };
      this.sprinklersActive = sprinklersActive;
      if (!sprinklersActive) {
        this.stopSprinklers();
        this.overlapBadgeText?.setVisible(false);
      }
      this.redrawBed();
    }
    triggerValidationFeedback(res) {
      if (res.ok) {
        this.sprinklersActive = true;
        this.highlightTimer = 0;
        this.redrawBed();
        this.startSprinklers(res);
      } else {
        this.highlightVertical = !res.verticalOk;
        this.highlightHorizontal = !res.horizontalOk;
        this.highlightTimer = 1.6;
        this.cameras.main.shake(160, 3e-3);
      }
    }
    startSprinklers(res) {
      for (const emitter of this.waterEmitters) {
        emitter.start();
      }
      const cellW = this.bed.size / this.gridState.vDen;
      const cellH = this.bed.size / this.gridState.hDen;
      const ovW = cellW * this.gridState.vNum;
      const ovH = cellH * this.gridState.hNum;
      const cx = this.bed.x + ovW * 0.5;
      const cy = this.bed.y + ovH * 0.5;
      if (this.sparkleEmitter) {
        this.sparkleEmitter.explode(26, cx, cy);
      }
      this.sproutSprites.forEach((sp, idx) => {
        const inOverlap = Boolean(sp.getData("inOverlap"));
        if (inOverlap) {
          const baseScale = Number(sp.getData("baseScale") || sp.scaleX);
          sp.setFrame(2);
          this.tweens.add({
            targets: sp,
            scaleX: baseScale * 1.22,
            scaleY: baseScale * 1.22,
            duration: 240,
            delay: idx % 6 * 45,
            yoyo: true,
            ease: "Back.easeOut",
            onComplete: () => {
              if (sp.active) {
                sp.setScale(baseScale * 1.08);
              }
            }
          });
        }
      });
      if (this.overlapBadgeText && this.currentLevel) {
        const simplifiedSuffix = res.reducedDen !== res.expectedDen ? ` = ${res.reducedNum}/${res.reducedDen}` : "";
        this.overlapBadgeText.setText(`${res.expectedNum}/${res.expectedDen}${simplifiedSuffix}`).setPosition(cx, cy).setScale(0.4).setVisible(true);
        this.tweens.add({
          targets: this.overlapBadgeText,
          scale: 1,
          duration: 320,
          ease: "Back.easeOut"
        });
      }
    }
    stopSprinklers() {
      for (const emitter of this.waterEmitters) {
        emitter.stop();
      }
    }
    layout(width, height) {
      if (!this.bgImage) return;
      const texW = 2048;
      const texH = 1024;
      const bgScale = Math.max(width / texW, height / texH);
      this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(bgScale);
      const isCompactHeight = height < 460;
      const topSafe = isCompactHeight ? 60 : 64;
      const bottomSafe = isCompactHeight ? 10 : 24;
      const leftSafe = isCompactHeight ? 72 : 96;
      const consoleWidth = this.interactiveEnabled ? width <= 900 ? Math.min(365, width * 0.46) + 14 : Math.min(370, width * 0.38) + 28 : 0;
      const availW = Math.max(180, width - consoleWidth - leftSafe - 24);
      const availH = Math.max(150, height - topSafe - bottomSafe - (isCompactHeight ? 32 : 66));
      const maxBed = Math.min(430, availW, availH);
      const size = Math.max(150, Math.floor(maxBed));
      const headerThick = isCompactHeight ? 24 : 34;
      const frameThick = isCompactHeight ? 10 : 14;
      const regionCenterX = leftSafe + availW * 0.5;
      const regionCenterY = topSafe + headerThick + availH * 0.5;
      this.bed = {
        x: Math.round(regionCenterX - size * 0.5),
        y: Math.round(regionCenterY - size * 0.5),
        size,
        headerThick,
        frameThick
      };
      const nozzleScale = Math.max(0.14, size / 420 * 0.25);
      this.nozzleSprites.forEach((nozzle, i) => {
        const frac = (i + 0.5) / 3;
        const nx = this.bed.x + this.bed.size * frac;
        const ny = this.bed.y - this.bed.frameThick * 0.45;
        nozzle.setPosition(nx, ny).setScale(nozzleScale);
        const emitter = this.waterEmitters[i];
        if (emitter) {
          emitter.setPosition(nx, ny + 8);
        }
      });
      const labelFontSize = isCompactHeight ? "13px" : "17px";
      this.colHeaderText?.setFontSize(labelFontSize).setPosition(this.bed.x + this.bed.size * 0.5, this.bed.y - this.bed.frameThick - headerThick - 4);
      this.rowHeaderText?.setFontSize(labelFontSize).setPosition(this.bed.x - this.bed.frameThick - headerThick - 6, this.bed.y + this.bed.size * 0.5);
      this.redrawBed();
    }
    handlePointerInput(px, py, isDown) {
      const { x, y, size, headerThick, frameThick } = this.bed;
      const topBarY0 = y - frameThick - headerThick - 4;
      const topBarY1 = y;
      const leftBarX0 = x - frameThick - headerThick - 4;
      const leftBarX1 = x;
      const inHorizBounds = px >= x && px <= x + size;
      const inVertBounds = py >= y && py <= y + size;
      if (isDown) {
        if (inHorizBounds && py >= topBarY0 && py <= topBarY1) {
          this.dragMode = "col";
        } else if (inVertBounds && px >= leftBarX0 && px <= leftBarX1) {
          this.dragMode = "row";
        } else if (inHorizBounds && inVertBounds) {
          this.dragMode = "cell";
        } else {
          this.dragMode = "none";
          return;
        }
      }
      const col = import_phaser.default.Math.Clamp(
        Math.floor((px - x) / size * this.gridState.vDen) + 1,
        1,
        this.gridState.vDen
      );
      const row = import_phaser.default.Math.Clamp(
        Math.floor((py - y) / size * this.gridState.hDen) + 1,
        1,
        this.gridState.hDen
      );
      if (this.dragMode === "col") {
        if (col !== this.lastDragCol || isDown) {
          this.lastDragCol = col;
          if (col !== this.gridState.vNum) {
            this.callbacks.onUserGridChange({ vNum: col }, "herb");
          }
        }
      } else if (this.dragMode === "row") {
        if (row !== this.lastDragRow || isDown) {
          this.lastDragRow = row;
          if (row !== this.gridState.hNum) {
            this.callbacks.onUserGridChange({ hNum: row }, "water");
          }
        }
      } else if (this.dragMode === "cell") {
        if (col !== this.lastDragCol || row !== this.lastDragRow || isDown) {
          this.lastDragCol = col;
          this.lastDragRow = row;
          if (col !== this.gridState.vNum || row !== this.gridState.hNum) {
            this.callbacks.onUserGridChange({ vNum: col, hNum: row }, "both");
          }
        }
      }
    }
    redrawBed() {
      if (!this.bedGfx || !this.overlayGfx) return;
      const gfx = this.bedGfx;
      const ov = this.overlayGfx;
      gfx.clear();
      ov.clear();
      const { x, y, size, headerThick, frameThick } = this.bed;
      const { vDen, vNum, hDen, hNum } = this.gridState;
      const cellW = size / vDen;
      const cellH = size / hDen;
      gfx.fillStyle(2957074, 0.28);
      gfx.fillRoundedRect(
        x - frameThick + 6,
        y - frameThick + 16,
        size + frameThick * 2,
        size + frameThick * 2 + 12,
        16
      );
      gfx.fillStyle(5977371, 1);
      gfx.fillRoundedRect(
        x - frameThick,
        y - frameThick + 10,
        size + frameThick * 2,
        size + frameThick * 2 + 8,
        14
      );
      gfx.fillStyle(9197362, 1);
      gfx.fillRoundedRect(
        x - frameThick,
        y - frameThick,
        size + frameThick * 2,
        size + frameThick * 2,
        12
      );
      gfx.lineStyle(2.5, 5189144, 1);
      gfx.strokeRoundedRect(
        x - frameThick,
        y - frameThick,
        size + frameThick * 2,
        size + frameThick * 2,
        12
      );
      const cornerR = 5;
      const corners = [
        [x - frameThick * 0.5, y - frameThick * 0.5],
        [x + size + frameThick * 0.5, y - frameThick * 0.5],
        [x - frameThick * 0.5, y + size + frameThick * 0.5],
        [x + size + frameThick * 0.5, y + size + frameThick * 0.5]
      ];
      gfx.fillStyle(14261030, 1);
      for (const [cx, cy] of corners) {
        gfx.fillCircle(cx, cy, cornerR);
        gfx.lineStyle(1.5, 7883018, 1);
        gfx.strokeCircle(cx, cy, cornerR);
      }
      gfx.fillStyle(16315883, 1);
      gfx.fillRect(x, y, size, size);
      gfx.fillStyle(14077888, 0.45);
      const step = Math.max(16, Math.floor(size / 14));
      for (let gx = x + step * 0.5; gx < x + size; gx += step) {
        for (let gy = y + step * 0.5; gy < y + size; gy += step) {
          gfx.fillCircle(gx, gy, 1.5);
        }
      }
      const topBarY = y - frameThick - headerThick - 2;
      for (let c = 0; c < vDen; c++) {
        const cx = x + c * cellW;
        const shaded = c < vNum;
        gfx.fillStyle(shaded ? 2278750 : 16513004, shaded ? 0.92 : 0.92);
        gfx.fillRoundedRect(cx + 2, topBarY, cellW - 4, headerThick - 4, 6);
        gfx.lineStyle(2, shaded ? 1409085 : 10265519, 1);
        gfx.strokeRoundedRect(cx + 2, topBarY, cellW - 4, headerThick - 4, 6);
      }
      const leftBarX = x - frameThick - headerThick - 2;
      for (let r = 0; r < hDen; r++) {
        const ry = y + r * cellH;
        const shaded = r < hNum;
        gfx.fillStyle(shaded ? 959977 : 16513004, shaded ? 0.92 : 0.92);
        gfx.fillRoundedRect(leftBarX, ry + 2, headerThick - 4, cellH - 4, 6);
        gfx.lineStyle(2, shaded ? 223649 : 10265519, 1);
        gfx.strokeRoundedRect(leftBarX, ry + 2, headerThick - 4, cellH - 4, 6);
      }
      if (vNum > 0) {
        gfx.fillStyle(2278750, 0.3);
        gfx.fillRect(x, y, cellW * vNum, size);
      }
      if (hNum > 0) {
        gfx.fillStyle(959977, 0.32);
        gfx.fillRect(x, y, size, cellH * hNum);
      }
      if (vNum > 0 && hNum > 0) {
        const ovW = cellW * vNum;
        const ovH = cellH * hNum;
        ov.fillStyle(889992, this.sprinklersActive ? 0.42 : 0.34);
        ov.fillRect(x, y, ovW, ovH);
        ov.lineStyle(1.75, 16777215, 0.36);
        const hatchGap = 14;
        for (let d = -ovH; d < ovW + ovH; d += hatchGap) {
          const x1 = x + Math.max(0, d);
          const y1 = y + Math.max(0, -d);
          const x2 = x + Math.min(ovW, d + ovH);
          const y2 = y + Math.min(ovH, ovW - d);
          if (x1 <= x2 && y1 <= y2) {
            ov.beginPath();
            ov.moveTo(x1, y1);
            ov.lineTo(x2, y2);
            ov.strokePath();
          }
        }
        ov.lineStyle(1.25, 10090212, 0.28);
        for (let d = 0; d < ovW + ovH; d += hatchGap * 2) {
          const x1 = x + Math.min(ovW, d);
          const y1 = y + Math.max(0, d - ovW);
          const x2 = x + Math.max(0, d - ovH);
          const y2 = y + Math.min(ovH, d);
          if (x1 >= x2 && y1 <= y2) {
            ov.beginPath();
            ov.moveTo(x1, y1);
            ov.lineTo(x2, y2);
            ov.strokePath();
          }
        }
        ov.lineStyle(4, this.sprinklersActive ? 16638023 : 1013358, 1);
        ov.strokeRect(x + 2, y + 2, ovW - 4, ovH - 4);
        ov.lineStyle(1.5, 16777215, 0.85);
        ov.strokeRect(x + 5, y + 5, Math.max(2, ovW - 10), Math.max(2, ovH - 10));
      }
      ov.lineStyle(2, 4149058, 0.65);
      for (let c = 1; c < vDen; c++) {
        const lx = x + c * cellW;
        ov.beginPath();
        ov.moveTo(lx, y);
        ov.lineTo(lx, y + size);
        ov.strokePath();
      }
      for (let r = 1; r < hDen; r++) {
        const ly = y + r * cellH;
        ov.beginPath();
        ov.moveTo(x, ly);
        ov.lineTo(x + size, ly);
        ov.strokePath();
      }
      ov.lineStyle(2.5, 5189144, 0.9);
      ov.strokeRect(x, y, size, size);
      for (const sp of this.sproutSprites) {
        sp.destroy();
      }
      this.sproutSprites = [];
      for (const lbl of this.cellLabels) {
        lbl.destroy();
      }
      this.cellLabels = [];
      const minCell = Math.min(cellW, cellH);
      const sproutTargetPx = Math.max(22, Math.min(68, minCell * 0.72));
      const baseScale = sproutTargetPx / 1024 * 1.48;
      let overlapIdx = 0;
      for (let r = 0; r < hDen; r++) {
        for (let c = 0; c < vDen; c++) {
          const cx = x + (c + 0.5) * cellW;
          const cy = y + (r + 0.5) * cellH;
          const inHerb = c < vNum;
          const inWater = r < hNum;
          const inOverlap = inHerb && inWater;
          if (inHerb) {
            const frame = this.sprinklersActive && inOverlap ? 2 : inOverlap ? 1 : 0;
            const sp = this.add.sprite(cx, cy + minCell * 0.24, "herb_sprout", frame).setOrigin(0.5, 0.92).setScale(baseScale).setDepth(18);
            sp.setData("inOverlap", inOverlap);
            sp.setData("baseScale", baseScale);
            sp.setData("phase", (c * 0.7 + r * 1.1) % (Math.PI * 2));
            this.sproutSprites.push(sp);
          }
          if (inOverlap && this.sprinklersActive) {
            overlapIdx++;
            const numText = this.add.text(x + c * cellW + 6, y + r * cellH + 4, String(overlapIdx), {
              fontFamily: "LilitaOne, sans-serif",
              fontSize: minCell < 48 ? "11px" : "14px",
              color: "#fef08a",
              stroke: "#0f766e",
              strokeThickness: 3
            }).setOrigin(0, 0).setDepth(21);
            this.cellLabels.push(numText);
          }
        }
      }
      this.colHeaderText?.setText(`HERB: ${vNum}/${vDen}`);
      this.rowHeaderText?.setText(`WATER
${hNum}/${hDen}`);
    }
    update(_time, delta) {
      this.advanceSim(delta / 1e3);
    }
    advanceSim(dt) {
      this.simTime += dt;
      for (const sp of this.sproutSprites) {
        if (!sp.active) continue;
        const phase = Number(sp.getData("phase") || 0);
        const inOverlap = Boolean(sp.getData("inOverlap"));
        const swayAmp = this.sprinklersActive && inOverlap ? 0.08 : 0.03;
        const speed = this.sprinklersActive && inOverlap ? 5.2 : 2.1;
        sp.setRotation(Math.sin(this.simTime * speed + phase) * swayAmp);
      }
      if (this.highlightGfx) {
        this.highlightGfx.clear();
        if (this.highlightTimer > 0) {
          this.highlightTimer = Math.max(0, this.highlightTimer - dt);
          const pulse = 0.55 + 0.45 * Math.sin(this.simTime * 16);
          const { x, y, size, headerThick, frameThick } = this.bed;
          this.highlightGfx.lineStyle(4, 16096779, pulse);
          if (this.highlightVertical) {
            this.highlightGfx.strokeRoundedRect(
              x - 2,
              y - frameThick - headerThick - 5,
              size + 4,
              headerThick + 2,
              8
            );
          }
          if (this.highlightHorizontal) {
            this.highlightGfx.strokeRoundedRect(
              x - frameThick - headerThick - 5,
              y - 2,
              headerThick + 2,
              size + 4,
              8
            );
          }
        }
      }
    }
  };

  // src/ui/HudController.ts
  var HudController = class {
    actions;
    topBar = document.getElementById("top-bar");
    playLayout = document.getElementById("play-layout");
    titleOverlay = document.getElementById("title-overlay");
    victoryOverlay = document.getElementById("victory-overlay");
    btnStart = document.getElementById("btn-start");
    btnReplay = document.getElementById("btn-replay");
    btnMute = document.getElementById("btn-mute");
    btnActivate = document.getElementById("btn-activate");
    hudLevel = document.getElementById("hud-level");
    hudScore = document.getElementById("hud-score");
    hudStars = document.getElementById("hud-stars");
    hudStreakPill = document.getElementById("hud-streak-pill");
    hudStreak = document.getElementById("hud-streak");
    orderHerbTitle = document.getElementById("order-herb-title");
    orderPrompt = document.getElementById("order-prompt");
    eqVNum = document.getElementById("eq-vnum");
    eqVDen = document.getElementById("eq-vden");
    eqHNum = document.getElementById("eq-hnum");
    eqHDen = document.getElementById("eq-hden");
    eqRNum = document.getElementById("eq-rnum");
    eqRDen = document.getElementById("eq-rden");
    boxVertical = document.getElementById("box-vertical");
    boxHorizontal = document.getElementById("box-horizontal");
    boxPredict = document.getElementById("box-predict");
    readVFrac = document.getElementById("read-vfrac");
    readHFrac = document.getElementById("read-hfrac");
    valVNum = document.getElementById("val-vnum");
    valVDen = document.getElementById("val-vden");
    valHNum = document.getElementById("val-hnum");
    valHDen = document.getElementById("val-hden");
    valPNum = document.getElementById("val-pnum");
    valPDen = document.getElementById("val-pden");
    feedbackBanner = document.getElementById("feedback-banner");
    vicScore = document.getElementById("vic-score");
    vicStars = document.getElementById("vic-stars");
    vicBest = document.getElementById("vic-best");
    currentScreen = "title";
    grid = {
      vDen: 2,
      vNum: 1,
      hDen: 2,
      hNum: 1,
      predNum: 1,
      predDen: 4
    };
    keyHandler;
    constructor(actions) {
      this.actions = actions;
      this.bindButtons();
      this.keyHandler = (e) => {
        if (e.key === "m" || e.key === "M") {
          this.actions.onToggleMute();
          return;
        }
        if (e.key === "Enter" || e.key === " ") {
          if (this.currentScreen === "title" && !this.btnStart.disabled) {
            e.preventDefault();
            this.actions.onStart();
          } else if (this.currentScreen === "playing") {
            e.preventDefault();
            this.actions.onActivateSprinklers();
          } else if (this.currentScreen === "level_complete") {
            e.preventDefault();
            this.actions.onNextLevel();
          } else if (this.currentScreen === "gameover") {
            e.preventDefault();
            this.actions.onReplay();
          }
        }
      };
      window.addEventListener("keydown", this.keyHandler);
    }
    bindButtons() {
      this.btnStart.addEventListener("click", () => this.actions.onStart());
      this.btnReplay.addEventListener("click", () => this.actions.onReplay());
      this.btnMute.addEventListener("click", () => this.actions.onToggleMute());
      this.btnActivate.addEventListener("click", () => {
        if (this.currentScreen === "level_complete") {
          this.actions.onNextLevel();
        } else if (this.currentScreen === "playing") {
          this.actions.onActivateSprinklers();
        }
      });
      document.getElementById("btn-vnum-dec").addEventListener("click", () => {
        this.actions.onAdjustGrid({ vNum: Math.max(1, this.grid.vNum - 1) }, "herb");
      });
      document.getElementById("btn-vnum-inc").addEventListener("click", () => {
        this.actions.onAdjustGrid({ vNum: Math.min(this.grid.vDen, this.grid.vNum + 1) }, "herb");
      });
      document.getElementById("btn-vden-dec").addEventListener("click", () => {
        const nextDen = Math.max(2, this.grid.vDen - 1);
        this.actions.onAdjustGrid({ vDen: nextDen, vNum: Math.min(this.grid.vNum, nextDen) }, "click");
      });
      document.getElementById("btn-vden-inc").addEventListener("click", () => {
        const nextDen = Math.min(8, this.grid.vDen + 1);
        this.actions.onAdjustGrid({ vDen: nextDen }, "click");
      });
      document.getElementById("btn-hnum-dec").addEventListener("click", () => {
        this.actions.onAdjustGrid({ hNum: Math.max(1, this.grid.hNum - 1) }, "water");
      });
      document.getElementById("btn-hnum-inc").addEventListener("click", () => {
        this.actions.onAdjustGrid({ hNum: Math.min(this.grid.hDen, this.grid.hNum + 1) }, "water");
      });
      document.getElementById("btn-hden-dec").addEventListener("click", () => {
        const nextDen = Math.max(2, this.grid.hDen - 1);
        this.actions.onAdjustGrid({ hDen: nextDen, hNum: Math.min(this.grid.hNum, nextDen) }, "click");
      });
      document.getElementById("btn-hden-inc").addEventListener("click", () => {
        const nextDen = Math.min(8, this.grid.hDen + 1);
        this.actions.onAdjustGrid({ hDen: nextDen }, "click");
      });
      document.getElementById("btn-pnum-dec").addEventListener("click", () => {
        this.actions.onAdjustGrid({ predNum: Math.max(1, this.grid.predNum - 1) }, "click");
      });
      document.getElementById("btn-pnum-inc").addEventListener("click", () => {
        this.actions.onAdjustGrid({ predNum: Math.min(64, this.grid.predNum + 1) }, "click");
      });
      document.getElementById("btn-pden-dec").addEventListener("click", () => {
        this.actions.onAdjustGrid({ predDen: Math.max(1, this.grid.predDen - 1) }, "click");
      });
      document.getElementById("btn-pden-inc").addEventListener("click", () => {
        this.actions.onAdjustGrid({ predDen: Math.min(64, this.grid.predDen + 1) }, "click");
      });
    }
    setReady() {
      this.btnStart.disabled = false;
    }
    setMuted(muted) {
      this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
      this.btnMute.setAttribute("aria-label", muted ? "Unmute Sound" : "Mute Sound");
    }
    render(params) {
      this.currentScreen = params.screen;
      this.grid = { ...params.grid };
      this.titleOverlay.classList.toggle("hidden", params.screen !== "title");
      this.victoryOverlay.classList.toggle("hidden", params.screen !== "gameover");
      const inPlay = params.screen === "playing" || params.screen === "level_complete";
      this.topBar.classList.toggle("hidden", !inPlay);
      this.playLayout.classList.toggle("hidden", !inPlay);
      this.hudLevel.textContent = `${params.levelIndex + 1} / ${params.totalLevels}`;
      this.hudScore.textContent = String(params.score);
      this.hudStars.textContent = `${params.stars} \u2605`;
      if (params.streak >= 2) {
        this.hudStreakPill.style.display = "inline-flex";
        this.hudStreak.textContent = `${params.streak}\xD7`;
      } else {
        this.hudStreakPill.style.display = "none";
      }
      const lv = params.level;
      this.orderHerbTitle.textContent = `Tray #${lv.id}: ${lv.herbName}`;
      const verbText = lv.promptVerb === "harvest" ? "harvest" : "water";
      this.orderPrompt.innerHTML = `Plant <strong class="herb-hl">${lv.vNum}/${lv.vDen}</strong> of the bed with ${lv.herbName}, then ${verbText} <strong class="water-hl">${lv.hNum}/${lv.hDen}</strong> of that section.`;
      this.eqVNum.textContent = String(lv.vNum);
      this.eqVDen.textContent = String(lv.vDen);
      this.eqHNum.textContent = String(lv.hNum);
      this.eqHDen.textContent = String(lv.hDen);
      if (params.screen === "level_complete" && params.lastValidation?.ok) {
        this.eqRNum.textContent = String(params.lastValidation.expectedNum);
        this.eqRDen.textContent = String(params.lastValidation.expectedDen);
      } else {
        this.eqRNum.textContent = String(params.grid.predNum);
        this.eqRDen.textContent = String(params.grid.predDen);
      }
      this.readVFrac.textContent = `${params.grid.vNum}/${params.grid.vDen}`;
      this.readHFrac.textContent = `${params.grid.hNum}/${params.grid.hDen}`;
      this.valVNum.textContent = String(params.grid.vNum);
      this.valVDen.textContent = String(params.grid.vDen);
      this.valHNum.textContent = String(params.grid.hNum);
      this.valHDen.textContent = String(params.grid.hDen);
      this.valPNum.textContent = String(params.grid.predNum);
      this.valPDen.textContent = String(params.grid.predDen);
      if (params.screen === "level_complete") {
        const isLast = params.levelIndex >= params.totalLevels - 1;
        this.btnActivate.textContent = isLast ? "View Harvest Summary" : "Next Seed Tray \u2192";
        this.btnActivate.classList.add("next-btn");
      } else {
        this.btnActivate.textContent = "Activate Sprinklers";
        this.btnActivate.classList.remove("next-btn");
      }
      const val = params.lastValidation;
      this.boxVertical.classList.toggle("needs-fix", Boolean(val && !val.ok && !val.verticalOk));
      this.boxHorizontal.classList.toggle("needs-fix", Boolean(val && !val.ok && !val.horizontalOk));
      this.boxPredict.classList.toggle(
        "needs-fix",
        Boolean(val && !val.ok && val.verticalOk && val.horizontalOk && !val.productOk)
      );
      this.feedbackBanner.classList.remove("warn", "success");
      if (val) {
        this.feedbackBanner.textContent = val.message;
        this.feedbackBanner.classList.add(val.ok ? "success" : "warn");
      } else {
        const isTouch = window.matchMedia("(pointer: coarse)").matches;
        this.feedbackBanner.textContent = isTouch ? "Tap the raised bed or use +/\u2212 to slice & shade!" : "Click/drag the raised bed or use +/\u2212 to slice & shade!";
      }
      if (params.screen === "gameover") {
        this.vicScore.textContent = String(params.score);
        this.vicStars.textContent = `${params.stars} / ${params.totalLevels * 3}`;
        this.vicBest.textContent = String(params.bestScore);
      }
    }
    dispose() {
      window.removeEventListener("keydown", this.keyHandler);
    }
  };

  // src/main.ts
  var STORAGE_KEY = "hydro_sprout_grid_v1";
  var HydroSproutApp = class {
    phaserGame;
    scene;
    audio = new GreenhouseAudio();
    hud;
    screen = "title";
    levelIndex = 0;
    score = 0;
    streak = 0;
    totalStars = 0;
    attemptsThisLevel = 0;
    sprinklersActive = false;
    bestScore = 0;
    lastValidation = null;
    grid = {
      vDen: 2,
      vNum: 1,
      hDen: 2,
      hNum: 1,
      predNum: 1,
      predDen: 4
    };
    async init() {
      try {
        await document.fonts.ready;
      } catch {
      }
      const saved = await loadState(STORAGE_KEY, {
        bestScore: 0,
        highestLevel: 0
      });
      this.bestScore = saved.bestScore || 0;
      void this.audio.preload();
      this.hud = new HudController({
        onStart: () => this.startGame(),
        onReplay: () => this.startGame(),
        onToggleMute: () => this.toggleMute(),
        onAdjustGrid: (partial, kind) => this.applyGridChange(partial, kind),
        onActivateSprinklers: () => this.activateSprinklers(),
        onNextLevel: () => this.nextLevel()
      });
      this.hud.setMuted(this.audio.isMuted());
      const greenhouseScene = new GreenhouseScene();
      this.scene = greenhouseScene;
      const container = document.getElementById("game-container");
      this.phaserGame = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: container,
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#dfe9d8",
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scene: [greenhouseScene]
      });
      this.phaserGame.canvas?.addEventListener("webglcontextlost", (ev) => {
        ev.preventDefault();
      });
      this.phaserGame.scene.start("GreenhouseScene", {
        callbacks: {
          onReady: () => {
            this.hud.setReady();
            this.syncAll();
          },
          onUserGridChange: (partial, kind) => {
            this.applyGridChange(partial, kind === "both" ? "herb" : kind);
          }
        }
      });
      this.registerWindowHandle();
    }
    getCurrentLevel() {
      return LEVELS[Math.min(this.levelIndex, LEVELS.length - 1)];
    }
    resetGridForLevel(idx) {
      const lv = LEVELS[Math.min(idx, LEVELS.length - 1)];
      const startVDen = lv.vDen === 2 ? 3 : 2;
      const startHDen = lv.hDen === 2 ? 3 : 2;
      this.grid = {
        vDen: startVDen,
        vNum: 1,
        hDen: startHDen,
        hNum: 1,
        predNum: 1,
        predDen: startVDen * startHDen
      };
      this.attemptsThisLevel = 0;
      this.sprinklersActive = false;
      this.lastValidation = null;
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.screen = "playing";
      this.levelIndex = 0;
      this.score = 0;
      this.streak = 0;
      this.totalStars = 0;
      this.resetGridForLevel(0);
      this.scene?.setInteractiveMode(true);
      this.syncAll();
    }
    applyGridChange(partial, soundKind) {
      if (this.screen !== "playing" || this.sprinklersActive) return;
      this.audio.unlockAndStartBgm();
      const nextVDen = import_phaser2.default.Math.Clamp(partial.vDen ?? this.grid.vDen, 2, 8);
      const nextHDen = import_phaser2.default.Math.Clamp(partial.hDen ?? this.grid.hDen, 2, 8);
      const nextVNum = import_phaser2.default.Math.Clamp(partial.vNum ?? this.grid.vNum, 1, nextVDen);
      const nextHNum = import_phaser2.default.Math.Clamp(partial.hNum ?? this.grid.hNum, 1, nextHDen);
      const nextPNum = import_phaser2.default.Math.Clamp(partial.predNum ?? this.grid.predNum, 1, 64);
      const nextPDen = import_phaser2.default.Math.Clamp(partial.predDen ?? this.grid.predDen, 1, 64);
      this.grid = {
        vDen: nextVDen,
        vNum: nextVNum,
        hDen: nextHDen,
        hNum: nextHNum,
        predNum: nextPNum,
        predDen: nextPDen
      };
      this.lastValidation = null;
      if (soundKind === "herb") this.audio.playHerb();
      else if (soundKind === "water") this.audio.playWater();
      else this.audio.playClick();
      this.syncAll();
    }
    activateSprinklers() {
      this.audio.unlockAndStartBgm();
      const lv = this.getCurrentLevel();
      const res = validateAttempt(lv, this.grid);
      this.lastValidation = res;
      if (res.ok) {
        this.sprinklersActive = true;
        this.screen = "level_complete";
        const starsEarned = this.attemptsThisLevel === 0 ? 3 : this.attemptsThisLevel === 1 ? 2 : 1;
        this.totalStars += starsEarned;
        this.streak += 1;
        this.score += 100 * starsEarned + Math.min(this.streak * 25, 150);
        if (this.score > this.bestScore) {
          this.bestScore = this.score;
          void saveState(STORAGE_KEY, {
            bestScore: this.bestScore,
            highestLevel: this.levelIndex + 1
          });
        }
        this.audio.playSprinkler();
        this.audio.playSuccess();
        navigator.vibrate?.(20);
        this.scene?.triggerValidationFeedback(res);
      } else {
        this.attemptsThisLevel += 1;
        this.streak = 0;
        this.audio.playError();
        navigator.vibrate?.([12, 30, 12]);
        this.scene?.triggerValidationFeedback(res);
      }
      this.syncAll();
      return res;
    }
    nextLevel() {
      this.audio.playClick();
      if (this.levelIndex < LEVELS.length - 1) {
        this.levelIndex += 1;
        this.screen = "playing";
        this.resetGridForLevel(this.levelIndex);
        this.scene?.setInteractiveMode(true);
        this.syncAll();
      } else {
        this.screen = "gameover";
        this.scene?.setInteractiveMode(false);
        this.syncAll();
      }
    }
    toggleMute() {
      const muted = this.audio.toggleMute();
      this.hud.setMuted(muted);
      this.syncStateHandle();
    }
    syncAll() {
      const lv = this.getCurrentLevel();
      this.scene?.syncState(lv, this.grid, this.sprinklersActive);
      this.hud.render({
        screen: this.screen,
        level: lv,
        levelIndex: this.levelIndex,
        totalLevels: LEVELS.length,
        score: this.score,
        stars: this.totalStars,
        streak: this.streak,
        bestScore: this.bestScore,
        grid: this.grid,
        lastValidation: this.lastValidation
      });
      this.syncStateHandle();
    }
    buildRuntimeState() {
      const lv = this.getCurrentLevel();
      return {
        screen: this.screen === "level_complete" ? "playing" : this.screen,
        score: this.score,
        lives: 3,
        levelIndex: this.levelIndex,
        totalLevels: LEVELS.length,
        streak: this.streak,
        totalStars: this.totalStars,
        attemptsThisLevel: this.attemptsThisLevel,
        sprinklersActive: this.sprinklersActive,
        muted: this.audio.isMuted(),
        grid: { ...this.grid },
        target: {
          herbName: lv.herbName,
          vNum: lv.vNum,
          vDen: lv.vDen,
          hNum: lv.hNum,
          hDen: lv.hDen
        },
        player: {
          x: this.grid.vNum,
          y: this.grid.hNum
        }
      };
    }
    syncStateHandle() {
      if (window.game) {
        window.game.state = this.buildRuntimeState();
      }
    }
    registerWindowHandle() {
      window.game = {
        state: this.buildRuntimeState(),
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.scene?.advanceSim(dt);
          }
          this.syncStateHandle();
        },
        pause: () => {
          this.phaserGame.scene.pause("GreenhouseScene");
        },
        resume: () => {
          this.phaserGame.scene.resume("GreenhouseScene");
        },
        startGame: () => this.startGame(),
        setGrid: (partial) => this.applyGridChange(partial, "click"),
        activateSprinklers: () => this.activateSprinklers(),
        nextLevel: () => this.nextLevel()
      };
    }
  };
  var app = new HydroSproutApp();
  void app.init();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW10cndHeC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2xldmVscy50cyIsICIuLi9zcmMvc2NlbmVzL0dyZWVuaG91c2VTY2VuZS50cyIsICIuLi9zcmMvdWkvSHVkQ29udHJvbGxlci50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgR3JlZW5ob3VzZUF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBMRVZFTFMsIHZhbGlkYXRlQXR0ZW1wdCB9IGZyb20gJy4vbGV2ZWxzJztcbmltcG9ydCB7IEdyZWVuaG91c2VTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0dyZWVuaG91c2VTY2VuZSc7XG5pbXBvcnQgeyBIdWRDb250cm9sbGVyIH0gZnJvbSAnLi91aS9IdWRDb250cm9sbGVyJztcbmltcG9ydCB0eXBlIHtcbiAgR2FtZVJ1bnRpbWVTdGF0ZSxcbiAgR3JpZFN0YXRlLFxuICBQZXJzaXN0ZWRQcm9ncmVzcyxcbiAgU2NyZWVuTW9kZSxcbiAgVmFsaWRhdGlvblJlc3VsdFxufSBmcm9tICcuL3R5cGVzJztcblxuY29uc3QgU1RPUkFHRV9LRVkgPSAnaHlkcm9fc3Byb3V0X2dyaWRfdjEnO1xuXG5jbGFzcyBIeWRyb1Nwcm91dEFwcCB7XG4gIHByaXZhdGUgcGhhc2VyR2FtZSE6IFBoYXNlci5HYW1lO1xuICBwcml2YXRlIHNjZW5lPzogR3JlZW5ob3VzZVNjZW5lO1xuICBwcml2YXRlIGF1ZGlvID0gbmV3IEdyZWVuaG91c2VBdWRpbygpO1xuICBwcml2YXRlIGh1ZCE6IEh1ZENvbnRyb2xsZXI7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBwcml2YXRlIGxldmVsSW5kZXggPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIHRvdGFsU3RhcnMgPSAwO1xuICBwcml2YXRlIGF0dGVtcHRzVGhpc0xldmVsID0gMDtcbiAgcHJpdmF0ZSBzcHJpbmtsZXJzQWN0aXZlID0gZmFsc2U7XG4gIHByaXZhdGUgYmVzdFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBsYXN0VmFsaWRhdGlvbjogVmFsaWRhdGlvblJlc3VsdCB8IG51bGwgPSBudWxsO1xuXG4gIHByaXZhdGUgZ3JpZDogR3JpZFN0YXRlID0ge1xuICAgIHZEZW46IDIsXG4gICAgdk51bTogMSxcbiAgICBoRGVuOiAyLFxuICAgIGhOdW06IDEsXG4gICAgcHJlZE51bTogMSxcbiAgICBwcmVkRGVuOiA0XG4gIH07XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICAvLyBXYWl0IGZvciBjdXJhdGVkIE9GTCBmb250cyBiZWZvcmUgcmVuZGVyaW5nIGNhbnZhcyB0ZXh0XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBldmVuIGlmIEZvbnRGYWNlU2V0IGNoZWNrIGZhaWxzXG4gICAgfVxuXG4gICAgLy8gTG9hZCBwZXJzaXN0ZWQgYmVzdCBzY29yZVxuICAgIGNvbnN0IHNhdmVkID0gYXdhaXQgbG9hZFN0YXRlPFBlcnNpc3RlZFByb2dyZXNzPihTVE9SQUdFX0tFWSwge1xuICAgICAgYmVzdFNjb3JlOiAwLFxuICAgICAgaGlnaGVzdExldmVsOiAwXG4gICAgfSk7XG4gICAgdGhpcy5iZXN0U2NvcmUgPSBzYXZlZC5iZXN0U2NvcmUgfHwgMDtcblxuICAgIC8vIFByZWxvYWQgYXVkaW8gYnVmZmVycyBpbiBiYWNrZ3JvdW5kXG4gICAgdm9pZCB0aGlzLmF1ZGlvLnByZWxvYWQoKTtcblxuICAgIHRoaXMuaHVkID0gbmV3IEh1ZENvbnRyb2xsZXIoe1xuICAgICAgb25TdGFydDogKCkgPT4gdGhpcy5zdGFydEdhbWUoKSxcbiAgICAgIG9uUmVwbGF5OiAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpLFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB0aGlzLnRvZ2dsZU11dGUoKSxcbiAgICAgIG9uQWRqdXN0R3JpZDogKHBhcnRpYWwsIGtpbmQpID0+IHRoaXMuYXBwbHlHcmlkQ2hhbmdlKHBhcnRpYWwsIGtpbmQpLFxuICAgICAgb25BY3RpdmF0ZVNwcmlua2xlcnM6ICgpID0+IHRoaXMuYWN0aXZhdGVTcHJpbmtsZXJzKCksXG4gICAgICBvbk5leHRMZXZlbDogKCkgPT4gdGhpcy5uZXh0TGV2ZWwoKVxuICAgIH0pO1xuICAgIHRoaXMuaHVkLnNldE11dGVkKHRoaXMuYXVkaW8uaXNNdXRlZCgpKTtcblxuICAgIGNvbnN0IGdyZWVuaG91c2VTY2VuZSA9IG5ldyBHcmVlbmhvdXNlU2NlbmUoKTtcbiAgICB0aGlzLnNjZW5lID0gZ3JlZW5ob3VzZVNjZW5lO1xuXG4gICAgY29uc3QgY29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY29udGFpbmVyJykhO1xuICAgIHRoaXMucGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICAgIHBhcmVudDogY29udGFpbmVyLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjZGZlOWQ4JyxcbiAgICAgIHNjYWxlOiB7XG4gICAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVJcbiAgICAgIH0sXG4gICAgICByZW5kZXI6IHtcbiAgICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUidcbiAgICAgIH0sXG4gICAgICBzY2VuZTogW2dyZWVuaG91c2VTY2VuZV1cbiAgICB9KTtcblxuICAgIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICAgIHRoaXMucGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgfSk7XG5cbiAgICAvLyBQYXNzIHNjZW5lIGNhbGxiYWNrcyBvbmNlIHNjZW5lIGJvb3RzXG4gICAgdGhpcy5waGFzZXJHYW1lLnNjZW5lLnN0YXJ0KCdHcmVlbmhvdXNlU2NlbmUnLCB7XG4gICAgICBjYWxsYmFja3M6IHtcbiAgICAgICAgb25SZWFkeTogKCkgPT4ge1xuICAgICAgICAgIHRoaXMuaHVkLnNldFJlYWR5KCk7XG4gICAgICAgICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgICAgIH0sXG4gICAgICAgIG9uVXNlckdyaWRDaGFuZ2U6IChwYXJ0aWFsOiBQYXJ0aWFsPEdyaWRTdGF0ZT4sIGtpbmQ6ICdoZXJiJyB8ICd3YXRlcicgfCAnYm90aCcpID0+IHtcbiAgICAgICAgICB0aGlzLmFwcGx5R3JpZENoYW5nZShwYXJ0aWFsLCBraW5kID09PSAnYm90aCcgPyAnaGVyYicgOiBraW5kKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRDdXJyZW50TGV2ZWwoKSB7XG4gICAgcmV0dXJuIExFVkVMU1tNYXRoLm1pbih0aGlzLmxldmVsSW5kZXgsIExFVkVMUy5sZW5ndGggLSAxKV07XG4gIH1cblxuICBwcml2YXRlIHJlc2V0R3JpZEZvckxldmVsKGlkeDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgbHYgPSBMRVZFTFNbTWF0aC5taW4oaWR4LCBMRVZFTFMubGVuZ3RoIC0gMSldO1xuICAgIC8vIFN0YXJ0IHdpdGggYSBjbGVhbiBuZXV0cmFsIGdyaWQgdGhhdCByZXF1aXJlcyB0aGUgcGxheWVyIHRvIGFjdGl2ZWx5IHBhcnRpdGlvbiAmIHByZWRpY3RcbiAgICBjb25zdCBzdGFydFZEZW4gPSBsdi52RGVuID09PSAyID8gMyA6IDI7XG4gICAgY29uc3Qgc3RhcnRIRGVuID0gbHYuaERlbiA9PT0gMiA/IDMgOiAyO1xuICAgIHRoaXMuZ3JpZCA9IHtcbiAgICAgIHZEZW46IHN0YXJ0VkRlbixcbiAgICAgIHZOdW06IDEsXG4gICAgICBoRGVuOiBzdGFydEhEZW4sXG4gICAgICBoTnVtOiAxLFxuICAgICAgcHJlZE51bTogMSxcbiAgICAgIHByZWREZW46IHN0YXJ0VkRlbiAqIHN0YXJ0SERlblxuICAgIH07XG4gICAgdGhpcy5hdHRlbXB0c1RoaXNMZXZlbCA9IDA7XG4gICAgdGhpcy5zcHJpbmtsZXJzQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5sYXN0VmFsaWRhdGlvbiA9IG51bGw7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMudG90YWxTdGFycyA9IDA7XG4gICAgdGhpcy5yZXNldEdyaWRGb3JMZXZlbCgwKTtcbiAgICB0aGlzLnNjZW5lPy5zZXRJbnRlcmFjdGl2ZU1vZGUodHJ1ZSk7XG4gICAgdGhpcy5zeW5jQWxsKCk7XG4gIH1cblxuICBwdWJsaWMgYXBwbHlHcmlkQ2hhbmdlKHBhcnRpYWw6IFBhcnRpYWw8R3JpZFN0YXRlPiwgc291bmRLaW5kOiAnaGVyYicgfCAnd2F0ZXInIHwgJ2NsaWNrJyk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuc3ByaW5rbGVyc0FjdGl2ZSkgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgIGNvbnN0IG5leHRWRGVuID0gUGhhc2VyLk1hdGguQ2xhbXAocGFydGlhbC52RGVuID8/IHRoaXMuZ3JpZC52RGVuLCAyLCA4KTtcbiAgICBjb25zdCBuZXh0SERlbiA9IFBoYXNlci5NYXRoLkNsYW1wKHBhcnRpYWwuaERlbiA/PyB0aGlzLmdyaWQuaERlbiwgMiwgOCk7XG4gICAgY29uc3QgbmV4dFZOdW0gPSBQaGFzZXIuTWF0aC5DbGFtcChwYXJ0aWFsLnZOdW0gPz8gdGhpcy5ncmlkLnZOdW0sIDEsIG5leHRWRGVuKTtcbiAgICBjb25zdCBuZXh0SE51bSA9IFBoYXNlci5NYXRoLkNsYW1wKHBhcnRpYWwuaE51bSA/PyB0aGlzLmdyaWQuaE51bSwgMSwgbmV4dEhEZW4pO1xuICAgIGNvbnN0IG5leHRQTnVtID0gUGhhc2VyLk1hdGguQ2xhbXAocGFydGlhbC5wcmVkTnVtID8/IHRoaXMuZ3JpZC5wcmVkTnVtLCAxLCA2NCk7XG4gICAgY29uc3QgbmV4dFBEZW4gPSBQaGFzZXIuTWF0aC5DbGFtcChwYXJ0aWFsLnByZWREZW4gPz8gdGhpcy5ncmlkLnByZWREZW4sIDEsIDY0KTtcblxuICAgIHRoaXMuZ3JpZCA9IHtcbiAgICAgIHZEZW46IG5leHRWRGVuLFxuICAgICAgdk51bTogbmV4dFZOdW0sXG4gICAgICBoRGVuOiBuZXh0SERlbixcbiAgICAgIGhOdW06IG5leHRITnVtLFxuICAgICAgcHJlZE51bTogbmV4dFBOdW0sXG4gICAgICBwcmVkRGVuOiBuZXh0UERlblxuICAgIH07XG4gICAgdGhpcy5sYXN0VmFsaWRhdGlvbiA9IG51bGw7XG5cbiAgICBpZiAoc291bmRLaW5kID09PSAnaGVyYicpIHRoaXMuYXVkaW8ucGxheUhlcmIoKTtcbiAgICBlbHNlIGlmIChzb3VuZEtpbmQgPT09ICd3YXRlcicpIHRoaXMuYXVkaW8ucGxheVdhdGVyKCk7XG4gICAgZWxzZSB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuXG4gICAgdGhpcy5zeW5jQWxsKCk7XG4gIH1cblxuICBwdWJsaWMgYWN0aXZhdGVTcHJpbmtsZXJzKCk6IFZhbGlkYXRpb25SZXN1bHQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCBsdiA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgY29uc3QgcmVzID0gdmFsaWRhdGVBdHRlbXB0KGx2LCB0aGlzLmdyaWQpO1xuICAgIHRoaXMubGFzdFZhbGlkYXRpb24gPSByZXM7XG5cbiAgICBpZiAocmVzLm9rKSB7XG4gICAgICB0aGlzLnNwcmlua2xlcnNBY3RpdmUgPSB0cnVlO1xuICAgICAgdGhpcy5zY3JlZW4gPSAnbGV2ZWxfY29tcGxldGUnO1xuICAgICAgY29uc3Qgc3RhcnNFYXJuZWQgPSB0aGlzLmF0dGVtcHRzVGhpc0xldmVsID09PSAwID8gMyA6IHRoaXMuYXR0ZW1wdHNUaGlzTGV2ZWwgPT09IDEgPyAyIDogMTtcbiAgICAgIHRoaXMudG90YWxTdGFycyArPSBzdGFyc0Vhcm5lZDtcbiAgICAgIHRoaXMuc3RyZWFrICs9IDE7XG4gICAgICB0aGlzLnNjb3JlICs9IDEwMCAqIHN0YXJzRWFybmVkICsgTWF0aC5taW4odGhpcy5zdHJlYWsgKiAyNSwgMTUwKTtcblxuICAgICAgaWYgKHRoaXMuc2NvcmUgPiB0aGlzLmJlc3RTY29yZSkge1xuICAgICAgICB0aGlzLmJlc3RTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgICAgIHZvaWQgc2F2ZVN0YXRlPFBlcnNpc3RlZFByb2dyZXNzPihTVE9SQUdFX0tFWSwge1xuICAgICAgICAgIGJlc3RTY29yZTogdGhpcy5iZXN0U2NvcmUsXG4gICAgICAgICAgaGlnaGVzdExldmVsOiB0aGlzLmxldmVsSW5kZXggKyAxXG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmF1ZGlvLnBsYXlTcHJpbmtsZXIoKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVN1Y2Nlc3MoKTtcbiAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMjApO1xuICAgICAgdGhpcy5zY2VuZT8udHJpZ2dlclZhbGlkYXRpb25GZWVkYmFjayhyZXMpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF0dGVtcHRzVGhpc0xldmVsICs9IDE7XG4gICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlFcnJvcigpO1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LihbMTIsIDMwLCAxMl0pO1xuICAgICAgdGhpcy5zY2VuZT8udHJpZ2dlclZhbGlkYXRpb25GZWVkYmFjayhyZXMpO1xuICAgIH1cblxuICAgIHRoaXMuc3luY0FsbCgpO1xuICAgIHJldHVybiByZXM7XG4gIH1cblxuICBwdWJsaWMgbmV4dExldmVsKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgaWYgKHRoaXMubGV2ZWxJbmRleCA8IExFVkVMUy5sZW5ndGggLSAxKSB7XG4gICAgICB0aGlzLmxldmVsSW5kZXggKz0gMTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgdGhpcy5yZXNldEdyaWRGb3JMZXZlbCh0aGlzLmxldmVsSW5kZXgpO1xuICAgICAgdGhpcy5zY2VuZT8uc2V0SW50ZXJhY3RpdmVNb2RlKHRydWUpO1xuICAgICAgdGhpcy5zeW5jQWxsKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuc2NlbmU/LnNldEludGVyYWN0aXZlTW9kZShmYWxzZSk7XG4gICAgICB0aGlzLnN5bmNBbGwoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZU11dGUoKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB0aGlzLmh1ZC5zZXRNdXRlZChtdXRlZCk7XG4gICAgdGhpcy5zeW5jU3RhdGVIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0FsbCgpOiB2b2lkIHtcbiAgICBjb25zdCBsdiA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgdGhpcy5zY2VuZT8uc3luY1N0YXRlKGx2LCB0aGlzLmdyaWQsIHRoaXMuc3ByaW5rbGVyc0FjdGl2ZSk7XG4gICAgdGhpcy5odWQucmVuZGVyKHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBsZXZlbDogbHYsXG4gICAgICBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICB0b3RhbExldmVsczogTEVWRUxTLmxlbmd0aCxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgc3RhcnM6IHRoaXMudG90YWxTdGFycyxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBiZXN0U2NvcmU6IHRoaXMuYmVzdFNjb3JlLFxuICAgICAgZ3JpZDogdGhpcy5ncmlkLFxuICAgICAgbGFzdFZhbGlkYXRpb246IHRoaXMubGFzdFZhbGlkYXRpb25cbiAgICB9KTtcbiAgICB0aGlzLnN5bmNTdGF0ZUhhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFJ1bnRpbWVTdGF0ZSgpOiBHYW1lUnVudGltZVN0YXRlIHtcbiAgICBjb25zdCBsdiA9IHRoaXMuZ2V0Q3VycmVudExldmVsKCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4gPT09ICdsZXZlbF9jb21wbGV0ZScgPyAncGxheWluZycgOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICB0b3RhbExldmVsczogTEVWRUxTLmxlbmd0aCxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICB0b3RhbFN0YXJzOiB0aGlzLnRvdGFsU3RhcnMsXG4gICAgICBhdHRlbXB0c1RoaXNMZXZlbDogdGhpcy5hdHRlbXB0c1RoaXNMZXZlbCxcbiAgICAgIHNwcmlua2xlcnNBY3RpdmU6IHRoaXMuc3ByaW5rbGVyc0FjdGl2ZSxcbiAgICAgIG11dGVkOiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKSxcbiAgICAgIGdyaWQ6IHsgLi4udGhpcy5ncmlkIH0sXG4gICAgICB0YXJnZXQ6IHtcbiAgICAgICAgaGVyYk5hbWU6IGx2LmhlcmJOYW1lLFxuICAgICAgICB2TnVtOiBsdi52TnVtLFxuICAgICAgICB2RGVuOiBsdi52RGVuLFxuICAgICAgICBoTnVtOiBsdi5oTnVtLFxuICAgICAgICBoRGVuOiBsdi5oRGVuXG4gICAgICB9LFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IHRoaXMuZ3JpZC52TnVtLFxuICAgICAgICB5OiB0aGlzLmdyaWQuaE51bVxuICAgICAgfVxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHN5bmNTdGF0ZUhhbmRsZSgpOiB2b2lkIHtcbiAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgIHdpbmRvdy5nYW1lLnN0YXRlID0gdGhpcy5idWlsZFJ1bnRpbWVTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBzdGF0ZTogdGhpcy5idWlsZFJ1bnRpbWVTdGF0ZSgpLFxuICAgICAgc2ltOiAoc2Vjb25kczogbnVtYmVyKSA9PiB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc2NlbmU/LmFkdmFuY2VTaW0oZHQpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc3luY1N0YXRlSGFuZGxlKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2U6ICgpID0+IHtcbiAgICAgICAgdGhpcy5waGFzZXJHYW1lLnNjZW5lLnBhdXNlKCdHcmVlbmhvdXNlU2NlbmUnKTtcbiAgICAgIH0sXG4gICAgICByZXN1bWU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5waGFzZXJHYW1lLnNjZW5lLnJlc3VtZSgnR3JlZW5ob3VzZVNjZW5lJyk7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lOiAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpLFxuICAgICAgc2V0R3JpZDogKHBhcnRpYWw6IFBhcnRpYWw8R3JpZFN0YXRlPikgPT4gdGhpcy5hcHBseUdyaWRDaGFuZ2UocGFydGlhbCwgJ2NsaWNrJyksXG4gICAgICBhY3RpdmF0ZVNwcmlua2xlcnM6ICgpID0+IHRoaXMuYWN0aXZhdGVTcHJpbmtsZXJzKCksXG4gICAgICBuZXh0TGV2ZWw6ICgpID0+IHRoaXMubmV4dExldmVsKClcbiAgICB9O1xuICB9XG59XG5cbmNvbnN0IGFwcCA9IG5ldyBIeWRyb1Nwcm91dEFwcCgpO1xudm9pZCBhcHAuaW5pdCgpO1xuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuZXhwb3J0IGNsYXNzIEdyZWVuaG91c2VBdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzIsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2h5ZHJvLXNwcm91dC1ncmlkLW11dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDBcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWFuYWdlci5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9ncmVlbmhvdXNlX2JnbS5tcDMnLFxuICAgICAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gICAgICBoZXJiOiAnYXNzZXRzL2F1ZGlvL3NmeF9oZXJiLndhdicsXG4gICAgICB3YXRlcjogJ2Fzc2V0cy9hdWRpby9zZnhfd2F0ZXIud2F2JyxcbiAgICAgIHNwcmlua2xlcjogJ2Fzc2V0cy9hdWRpby9zZnhfc3ByaW5rbGVyLndhdicsXG4gICAgICBzdWNjZXNzOiAnYXNzZXRzL2F1ZGlvL3NmeF9zdWNjZXNzLndhdicsXG4gICAgICBlcnJvcjogJ2Fzc2V0cy9hdWRpby9zZnhfZXJyb3Iud2F2J1xuICAgIH0pO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjMyLCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNjUsIGppdHRlcjogMC4wOCB9KTtcbiAgfVxuXG4gIHBsYXlIZXJiKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdoZXJiJywgeyB2b2x1bWU6IDAuNywgaml0dGVyOiAwLjEgfSk7XG4gIH1cblxuICBwbGF5V2F0ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ3dhdGVyJywgeyB2b2x1bWU6IDAuNywgaml0dGVyOiAwLjEgfSk7XG4gIH1cblxuICBwbGF5U3ByaW5rbGVyKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdzcHJpbmtsZXInLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgfVxuXG4gIHBsYXlTdWNjZXNzKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdzdWNjZXNzJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgfVxuXG4gIHBsYXlFcnJvcigpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnZXJyb3InLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5kaXNwb3NlKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgdHlwZSB7IEdyaWRTdGF0ZSwgTGV2ZWxEZWYsIFZhbGlkYXRpb25SZXN1bHQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IExFVkVMUzogTGV2ZWxEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIGhlcmJOYW1lOiAnU3dlZXQgQmFzaWwnLFxuICAgIGhlcmJBY2NlbnQ6ICcjMjJjNTVlJyxcbiAgICB2TnVtOiAxLFxuICAgIHZEZW46IDIsXG4gICAgaE51bTogMSxcbiAgICBoRGVuOiAyLFxuICAgIHByb21wdFZlcmI6ICd3YXRlcicsXG4gICAgdGlwOiAnU2xpY2UgMiB2ZXJ0aWNhbCBjb2x1bW5zIGFuZCAyIGhvcml6b250YWwgcm93cy4gQ291bnQgdGhlIGRvdWJsZS1zaGFkZWQgY2VsbCBvdXQgb2YgYWxsIDQgY2VsbHMhJ1xuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgaGVyYk5hbWU6ICdQZXBwZXJtaW50JyxcbiAgICBoZXJiQWNjZW50OiAnIzEwYjk4MScsXG4gICAgdk51bTogMSxcbiAgICB2RGVuOiAzLFxuICAgIGhOdW06IDEsXG4gICAgaERlbjogMixcbiAgICBwcm9tcHRWZXJiOiAnd2F0ZXInLFxuICAgIHRpcDogJzEvMyB2ZXJ0aWNhbGx5IFx1MDBENyAxLzIgaG9yaXpvbnRhbGx5IHNwbGl0cyB0aGUgYmVkIGludG8gMyBcdTAwRDcgMiA9IDYgZXF1YWwgY2VsbHMuJ1xuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgaGVyYk5hbWU6ICdHYXJkZW4gVGh5bWUnLFxuICAgIGhlcmJBY2NlbnQ6ICcjMTZhMzRhJyxcbiAgICB2TnVtOiAyLFxuICAgIHZEZW46IDMsXG4gICAgaE51bTogMSxcbiAgICBoRGVuOiAyLFxuICAgIHByb21wdFZlcmI6ICdoYXJ2ZXN0JyxcbiAgICB0aXA6ICdTaGFkZSAyIG9mIDMgY29sdW1ucywgdGhlbiAxIG9mIDIgcm93cy4gSG93IG1hbnkgb3ZlcmxhcCBjZWxscyBvdXQgb2YgNj8nXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBoZXJiTmFtZTogJ0ZyZXNoIENpbGFudHJvJyxcbiAgICBoZXJiQWNjZW50OiAnIzIyYzU1ZScsXG4gICAgdk51bTogMyxcbiAgICB2RGVuOiA0LFxuICAgIGhOdW06IDEsXG4gICAgaERlbjogMixcbiAgICBwcm9tcHRWZXJiOiAnd2F0ZXInLFxuICAgIHRpcDogJzMgc2hhZGVkIGNvbHVtbnMgXHUwMEQ3IDEgc2hhZGVkIHJvdyBnaXZlcyB0aGUgbnVtZXJhdG9yOyA0IFx1MDBENyAyIGdpdmVzIHRoZSBkZW5vbWluYXRvci4nXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICBoZXJiTmFtZTogJ0xlbW9uIEJhbG0nLFxuICAgIGhlcmJBY2NlbnQ6ICcjODRjYzE2JyxcbiAgICB2TnVtOiAyLFxuICAgIHZEZW46IDMsXG4gICAgaE51bTogMyxcbiAgICBoRGVuOiA0LFxuICAgIHByb21wdFZlcmI6ICd3YXRlcicsXG4gICAgdGlwOiAnTXVsdGlwbHkgbnVtZXJhdG9ycyAoMiBcdTAwRDcgMykgZm9yIHRoZSBvdmVybGFwIGNlbGxzLCBhbmQgZGVub21pbmF0b3JzICgzIFx1MDBENyA0KSBmb3IgdG90YWwgY2VsbHMhJ1xuICB9LFxuICB7XG4gICAgaWQ6IDYsXG4gICAgaGVyYk5hbWU6ICdSb3NlbWFyeScsXG4gICAgaGVyYkFjY2VudDogJyMxNTgwM2QnLFxuICAgIHZOdW06IDMsXG4gICAgdkRlbjogNSxcbiAgICBoTnVtOiAyLFxuICAgIGhEZW46IDMsXG4gICAgcHJvbXB0VmVyYjogJ2hhcnZlc3QnLFxuICAgIHRpcDogJ0ZpdmUgdmVydGljYWwgY29sdW1ucyBhbmQgdGhyZWUgaG9yaXpvbnRhbCByb3dzIGNyZWF0ZSAxNSBlcXVhbCB0cmF5IGNlbGxzLidcbiAgfSxcbiAge1xuICAgIGlkOiA3LFxuICAgIGhlcmJOYW1lOiAnR3JlZWsgT3JlZ2FubycsXG4gICAgaGVyYkFjY2VudDogJyMwNTk2NjknLFxuICAgIHZOdW06IDQsXG4gICAgdkRlbjogNSxcbiAgICBoTnVtOiAzLFxuICAgIGhEZW46IDQsXG4gICAgcHJvbXB0VmVyYjogJ3dhdGVyJyxcbiAgICB0aXA6ICdMb29rIGF0IHRoZSBicmlnaHQgdGVhbCBvdmVybGFwIHJlY3RhbmdsZTogNCB3aWRlIGJ5IDMgdGFsbCBvdXQgb2YgNSBcdTAwRDcgNCB0b3RhbCBjZWxscy4nXG4gIH0sXG4gIHtcbiAgICBpZDogOCxcbiAgICBoZXJiTmFtZTogJ0VtZXJhbGQgU2FnZScsXG4gICAgaGVyYkFjY2VudDogJyMwNDc4NTcnLFxuICAgIHZOdW06IDUsXG4gICAgdkRlbjogNixcbiAgICBoTnVtOiAzLFxuICAgIGhEZW46IDQsXG4gICAgcHJvbXB0VmVyYjogJ2hhcnZlc3QnLFxuICAgIHRpcDogJ01hc3RlciB0cmF5ISA1LzYgdmVydGljYWxseSBhbmQgMy80IGhvcml6b250YWxseSBjcmVhdGVzIDI0IGNlbGxzIHRvdGFsLidcbiAgfVxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdjZChhOiBudW1iZXIsIGI6IG51bWJlcik6IG51bWJlciB7XG4gIGxldCB4ID0gTWF0aC5hYnMoTWF0aC5yb3VuZChhKSk7XG4gIGxldCB5ID0gTWF0aC5hYnMoTWF0aC5yb3VuZChiKSk7XG4gIHdoaWxlICh5ICE9PSAwKSB7XG4gICAgY29uc3QgdCA9IHk7XG4gICAgeSA9IHggJSB5O1xuICAgIHggPSB0O1xuICB9XG4gIHJldHVybiB4IHx8IDE7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiB2YWxpZGF0ZUF0dGVtcHQobGV2ZWw6IExldmVsRGVmLCBncmlkOiBHcmlkU3RhdGUpOiBWYWxpZGF0aW9uUmVzdWx0IHtcbiAgY29uc3QgdmVydGljYWxPayA9IGdyaWQudkRlbiA9PT0gbGV2ZWwudkRlbiAmJiBncmlkLnZOdW0gPT09IGxldmVsLnZOdW07XG4gIGNvbnN0IGhvcml6b250YWxPayA9IGdyaWQuaERlbiA9PT0gbGV2ZWwuaERlbiAmJiBncmlkLmhOdW0gPT09IGxldmVsLmhOdW07XG5cbiAgY29uc3QgZXhwZWN0ZWROdW0gPSBsZXZlbC52TnVtICogbGV2ZWwuaE51bTtcbiAgY29uc3QgZXhwZWN0ZWREZW4gPSBsZXZlbC52RGVuICogbGV2ZWwuaERlbjtcbiAgY29uc3QgZCA9IGdjZChleHBlY3RlZE51bSwgZXhwZWN0ZWREZW4pO1xuICBjb25zdCByZWR1Y2VkTnVtID0gZXhwZWN0ZWROdW0gLyBkO1xuICBjb25zdCByZWR1Y2VkRGVuID0gZXhwZWN0ZWREZW4gLyBkO1xuXG4gIGNvbnN0IGV4YWN0QXJlYU1hdGNoID0gZ3JpZC5wcmVkTnVtID09PSBleHBlY3RlZE51bSAmJiBncmlkLnByZWREZW4gPT09IGV4cGVjdGVkRGVuO1xuICBjb25zdCBzaW1wbGlmaWVkTWF0Y2ggPVxuICAgIGdyaWQucHJlZERlbiA+IDAgJiZcbiAgICBncmlkLnByZWROdW0gKiBleHBlY3RlZERlbiA9PT0gZXhwZWN0ZWROdW0gKiBncmlkLnByZWREZW47XG4gIGNvbnN0IHByb2R1Y3RPayA9IGV4YWN0QXJlYU1hdGNoIHx8IHNpbXBsaWZpZWRNYXRjaDtcblxuICBsZXQgbWVzc2FnZSA9ICcnO1xuICBpZiAodmVydGljYWxPayAmJiBob3Jpem9udGFsT2sgJiYgcHJvZHVjdE9rKSB7XG4gICAgaWYgKHJlZHVjZWREZW4gIT09IGV4cGVjdGVkRGVuKSB7XG4gICAgICBtZXNzYWdlID0gYFBlcmZlY3QhICR7bGV2ZWwudk51bX0vJHtsZXZlbC52RGVufSBcdTAwRDcgJHtsZXZlbC5oTnVtfS8ke2xldmVsLmhEZW59ID0gJHtleHBlY3RlZE51bX0vJHtleHBlY3RlZERlbn0gKG9yICR7cmVkdWNlZE51bX0vJHtyZWR1Y2VkRGVufSkgb2YgdGhlIGJlZCFgO1xuICAgIH0gZWxzZSB7XG4gICAgICBtZXNzYWdlID0gYFBlcmZlY3QhICR7bGV2ZWwudk51bX0vJHtsZXZlbC52RGVufSBcdTAwRDcgJHtsZXZlbC5oTnVtfS8ke2xldmVsLmhEZW59ID0gJHtleHBlY3RlZE51bX0vJHtleHBlY3RlZERlbn0gb2YgdGhlIGJlZCFgO1xuICAgIH1cbiAgfSBlbHNlIGlmICghdmVydGljYWxPayAmJiAhaG9yaXpvbnRhbE9rKSB7XG4gICAgbWVzc2FnZSA9IGBBZGp1c3QgYm90aCBiZWQgc2xpY2VzOiAke2xldmVsLnZOdW19LyR7bGV2ZWwudkRlbn0gdmVydGljYWwgaGVyYiBjb2x1bW5zIGFuZCAke2xldmVsLmhOdW19LyR7bGV2ZWwuaERlbn0gaG9yaXpvbnRhbCB3YXRlciByb3dzLmA7XG4gIH0gZWxzZSBpZiAoIXZlcnRpY2FsT2spIHtcbiAgICBpZiAoZ3JpZC52RGVuICE9PSBsZXZlbC52RGVuKSB7XG4gICAgICBtZXNzYWdlID0gYENoZWNrIHZlcnRpY2FsIGhlcmIgc2xpY2VzOiBkaXZpZGUgdGhlIGJlZCBpbnRvICR7bGV2ZWwudkRlbn0gZXF1YWwgY29sdW1ucyBmaXJzdC5gO1xuICAgIH0gZWxzZSB7XG4gICAgICBtZXNzYWdlID0gYENoZWNrIHZlcnRpY2FsIGhlcmIgc2hhZGluZzogc2hhZGUgJHtsZXZlbC52TnVtfSBvZiB0aGUgJHtsZXZlbC52RGVufSBjb2x1bW5zLmA7XG4gICAgfVxuICB9IGVsc2UgaWYgKCFob3Jpem9udGFsT2spIHtcbiAgICBpZiAoZ3JpZC5oRGVuICE9PSBsZXZlbC5oRGVuKSB7XG4gICAgICBtZXNzYWdlID0gYENoZWNrIGhvcml6b250YWwgd2F0ZXIgc2xpY2VzOiBkaXZpZGUgdGhlIGJlZCBpbnRvICR7bGV2ZWwuaERlbn0gZXF1YWwgcm93cyBmaXJzdC5gO1xuICAgIH0gZWxzZSB7XG4gICAgICBtZXNzYWdlID0gYENoZWNrIGhvcml6b250YWwgd2F0ZXIgc2hhZGluZzogc2hhZGUgJHtsZXZlbC5oTnVtfSBvZiB0aGUgJHtsZXZlbC5oRGVufSByb3dzLmA7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIG1lc3NhZ2UgPSBgWW91ciBncmlkIG1hdGNoZXMhIE5vdyBjb3VudCB0aGUgdGVhbCBvdmVybGFwIGNlbGxzICgke2xldmVsLnZOdW19IFx1MDBENyAke2xldmVsLmhOdW19KSBvdmVyIGFsbCBjZWxscyAoJHtsZXZlbC52RGVufSBcdTAwRDcgJHtsZXZlbC5oRGVufSkuYDtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgb2s6IHZlcnRpY2FsT2sgJiYgaG9yaXpvbnRhbE9rICYmIHByb2R1Y3RPayxcbiAgICB2ZXJ0aWNhbE9rLFxuICAgIGhvcml6b250YWxPayxcbiAgICBwcm9kdWN0T2ssXG4gICAgZXhhY3RBcmVhTWF0Y2gsXG4gICAgc2ltcGxpZmllZE1hdGNoLFxuICAgIGV4cGVjdGVkTnVtLFxuICAgIGV4cGVjdGVkRGVuLFxuICAgIHJlZHVjZWROdW0sXG4gICAgcmVkdWNlZERlbixcbiAgICBtZXNzYWdlXG4gIH07XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUgeyBHcmlkU3RhdGUsIExldmVsRGVmLCBWYWxpZGF0aW9uUmVzdWx0IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFNjZW5lQ2FsbGJhY2tzIHtcbiAgb25SZWFkeTogKCkgPT4gdm9pZDtcbiAgb25Vc2VyR3JpZENoYW5nZTogKHBhcnRpYWw6IFBhcnRpYWw8R3JpZFN0YXRlPiwga2luZDogJ2hlcmInIHwgJ3dhdGVyJyB8ICdib3RoJykgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIEJlZE1ldHJpY3Mge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBoZWFkZXJUaGljazogbnVtYmVyO1xuICBmcmFtZVRoaWNrOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBHcmVlbmhvdXNlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGNhbGxiYWNrcyE6IFNjZW5lQ2FsbGJhY2tzO1xuICBwcml2YXRlIGJnSW1hZ2U/OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYW1iaWVudEVtaXR0ZXI/OiBQaGFzZXIuR2FtZU9iamVjdHMuUGFydGljbGVzLlBhcnRpY2xlRW1pdHRlcjtcbiAgcHJpdmF0ZSB3YXRlckVtaXR0ZXJzOiBQaGFzZXIuR2FtZU9iamVjdHMuUGFydGljbGVzLlBhcnRpY2xlRW1pdHRlcltdID0gW107XG4gIHByaXZhdGUgc3BhcmtsZUVtaXR0ZXI/OiBQaGFzZXIuR2FtZU9iamVjdHMuUGFydGljbGVzLlBhcnRpY2xlRW1pdHRlcjtcblxuICBwcml2YXRlIGJlZEdmeD86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBvdmVybGF5R2Z4PzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhpZ2hsaWdodEdmeD86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICBwcml2YXRlIHNwcm91dFNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGVbXSA9IFtdO1xuICBwcml2YXRlIG5venpsZVNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG5cbiAgcHJpdmF0ZSBjb2xIZWFkZXJUZXh0PzogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcm93SGVhZGVyVGV4dD86IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIG92ZXJsYXBCYWRnZVRleHQ/OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjZWxsTGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG5cbiAgcHJpdmF0ZSBiZWQ6IEJlZE1ldHJpY3MgPSB7IHg6IDE2MCwgeTogMTIwLCBzaXplOiAzNjAsIGhlYWRlclRoaWNrOiAzNCwgZnJhbWVUaGljazogMTQgfTtcblxuICBwcml2YXRlIGdyaWRTdGF0ZTogR3JpZFN0YXRlID0ge1xuICAgIHZEZW46IDIsXG4gICAgdk51bTogMSxcbiAgICBoRGVuOiAyLFxuICAgIGhOdW06IDEsXG4gICAgcHJlZE51bTogMSxcbiAgICBwcmVkRGVuOiA0XG4gIH07XG4gIHByaXZhdGUgY3VycmVudExldmVsPzogTGV2ZWxEZWY7XG4gIHByaXZhdGUgaW50ZXJhY3RpdmVFbmFibGVkID0gZmFsc2U7XG4gIHByaXZhdGUgc3ByaW5rbGVyc0FjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIGRyYWdNb2RlOiAnbm9uZScgfCAnY29sJyB8ICdyb3cnIHwgJ2NlbGwnID0gJ25vbmUnO1xuICBwcml2YXRlIGxhc3REcmFnQ29sID0gLTE7XG4gIHByaXZhdGUgbGFzdERyYWdSb3cgPSAtMTtcblxuICBwcml2YXRlIGhpZ2hsaWdodFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBoaWdobGlnaHRWZXJ0aWNhbCA9IGZhbHNlO1xuICBwcml2YXRlIGhpZ2hsaWdodEhvcml6b250YWwgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcblxuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHcmVlbmhvdXNlU2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdChkYXRhPzogeyBjYWxsYmFja3M/OiBTY2VuZUNhbGxiYWNrcyB9KTogdm9pZCB7XG4gICAgaWYgKGRhdGE/LmNhbGxiYWNrcykge1xuICAgICAgdGhpcy5jYWxsYmFja3MgPSBkYXRhLmNhbGxiYWNrcztcbiAgICB9XG4gICAgdGhpcy5pbnRlcmFjdGl2ZUVuYWJsZWQgPSBmYWxzZTtcbiAgICB0aGlzLnNwcmlua2xlcnNBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLmRyYWdNb2RlID0gJ25vbmUnO1xuICAgIHRoaXMubGFzdERyYWdDb2wgPSAtMTtcbiAgICB0aGlzLmxhc3REcmFnUm93ID0gLTE7XG4gICAgdGhpcy5oaWdobGlnaHRUaW1lciA9IDA7XG4gICAgdGhpcy5oaWdobGlnaHRWZXJ0aWNhbCA9IGZhbHNlO1xuICAgIHRoaXMuaGlnaGxpZ2h0SG9yaXpvbnRhbCA9IGZhbHNlO1xuICAgIHRoaXMuc3Byb3V0U3ByaXRlcyA9IFtdO1xuICAgIHRoaXMubm96emxlU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMud2F0ZXJFbWl0dGVycyA9IFtdO1xuICAgIHRoaXMuY2VsbExhYmVscyA9IFtdO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdncmVlbmhvdXNlX2JnJykpIHtcbiAgICAgIHRoaXMubG9hZC5pbWFnZSgnZ3JlZW5ob3VzZV9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvZ3JlZW5ob3VzZV9iZy5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc3ByaW5rbGVyX25venpsZScpKSB7XG4gICAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Nwcmlua2xlcl9ub3p6bGUnLCAnYXNzZXRzL3Nwcml0ZXMvc3ByaW5rbGVyX25venpsZS5wbmcnKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnaGVyYl9zcHJvdXQnKSkge1xuICAgICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdoZXJiX3Nwcm91dCcsICdhc3NldHMvc3ByaXRlcy9oZXJiX3Nwcm91dF80eDEucG5nJywge1xuICAgICAgICBmcmFtZVdpZHRoOiAxMDI0LFxuICAgICAgICBmcmFtZUhlaWdodDogMTAyNFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuZW5zdXJlUGFydGljbGVUZXh0dXJlcygpO1xuXG4gICAgLy8gU3VubGl0IGdyZWVuaG91c2UgYmFja2dyb3VuZFxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdncmVlbmhvdXNlX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIFN1YnRsZSBzdW5saXQgcG9sbGVuIG1vdGVzIGZsb2F0aW5nIHRocm91Z2ggdGhlIGdyZWVuaG91c2VcbiAgICB0aGlzLmFtYmllbnRFbWl0dGVyID0gdGhpcy5hZGQucGFydGljbGVzKDAsIDAsICdwYXJ0aWNsZV9zb2Z0Jywge1xuICAgICAgeDogeyBtaW46IDAsIG1heDogTWF0aC5tYXgoNDAwLCB0aGlzLnNjYWxlLndpZHRoKSB9LFxuICAgICAgeTogeyBtaW46IDAsIG1heDogTWF0aC5tYXgoMzAwLCB0aGlzLnNjYWxlLmhlaWdodCkgfSxcbiAgICAgIGxpZmVzcGFuOiB7IG1pbjogNDUwMCwgbWF4OiA4MDAwIH0sXG4gICAgICBzcGVlZFk6IHsgbWluOiAtMTIsIG1heDogLTQgfSxcbiAgICAgIHNwZWVkWDogeyBtaW46IC04LCBtYXg6IDEyIH0sXG4gICAgICBzY2FsZTogeyBzdGFydDogMC4zNSwgZW5kOiAwLjA4IH0sXG4gICAgICBhbHBoYTogeyBzdGFydDogMC40NSwgZW5kOiAwIH0sXG4gICAgICB0aW50OiBbMHhmZWYwOGEsIDB4ZmZmZmZmLCAweGJiZjdkMF0sXG4gICAgICBmcmVxdWVuY3k6IDI2MCxcbiAgICAgIHF1YW50aXR5OiAxXG4gICAgfSk7XG4gICAgdGhpcy5hbWJpZW50RW1pdHRlci5zZXREZXB0aCgyKTtcblxuICAgIC8vIEJlZCB3b29kIGZyYW1lICYgZ3JpZCBncmFwaGljcyBsYXllcnNcbiAgICB0aGlzLmJlZEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5vdmVybGF5R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNSk7XG4gICAgdGhpcy5oaWdobGlnaHRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDI1KTtcblxuICAgIC8vIFRocmVlIGJydXNoZWQtYnJhc3Mgb3ZlcmhlYWQgc3ByaW5rbGVyIG5venpsZXMgbW91bnRlZCBvbiB0aGUgdG9wIHdvb2RlbiByYWlsXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IG5venpsZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAwLCAnc3ByaW5rbGVyX25venpsZScpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjU1KVxuICAgICAgICAuc2V0RGVwdGgoMjIpO1xuICAgICAgdGhpcy5ub3p6bGVTcHJpdGVzLnB1c2gobm96emxlKTtcblxuICAgICAgY29uc3QgZW1pdHRlciA9IHRoaXMuYWRkLnBhcnRpY2xlcygwLCAwLCAncGFydGljbGVfZHJvcCcsIHtcbiAgICAgICAgc3BlZWRYOiB7IG1pbjogLTk1LCBtYXg6IDk1IH0sXG4gICAgICAgIHNwZWVkWTogeyBtaW46IDcwLCBtYXg6IDIxMCB9LFxuICAgICAgICBncmF2aXR5WTogMTQwLFxuICAgICAgICBsaWZlc3BhbjogeyBtaW46IDUyMCwgbWF4OiA5NTAgfSxcbiAgICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuNTUsIGVuZDogMC4xMiB9LFxuICAgICAgICBhbHBoYTogeyBzdGFydDogMC45LCBlbmQ6IDAgfSxcbiAgICAgICAgdGludDogWzB4MzhiZGY4LCAweDdkZDNmYywgMHhlMGYyZmUsIDB4ZmZmZmZmXSxcbiAgICAgICAgZnJlcXVlbmN5OiAyNCxcbiAgICAgICAgcXVhbnRpdHk6IDIsXG4gICAgICAgIGVtaXR0aW5nOiBmYWxzZVxuICAgICAgfSk7XG4gICAgICBlbWl0dGVyLnNldERlcHRoKDI0KTtcbiAgICAgIHRoaXMud2F0ZXJFbWl0dGVycy5wdXNoKGVtaXR0ZXIpO1xuICAgIH1cblxuICAgIC8vIFN1Y2Nlc3Mgc3BhcmtsZSBlbWl0dGVyXG4gICAgdGhpcy5zcGFya2xlRW1pdHRlciA9IHRoaXMuYWRkLnBhcnRpY2xlcygwLCAwLCAncGFydGljbGVfc29mdCcsIHtcbiAgICAgIHNwZWVkOiB7IG1pbjogNDAsIG1heDogMTQwIH0sXG4gICAgICBhbmdsZTogeyBtaW46IDAsIG1heDogMzYwIH0sXG4gICAgICBsaWZlc3BhbjogeyBtaW46IDU1MCwgbWF4OiAxMDUwIH0sXG4gICAgICBzY2FsZTogeyBzdGFydDogMC42NSwgZW5kOiAwIH0sXG4gICAgICBhbHBoYTogeyBzdGFydDogMSwgZW5kOiAwIH0sXG4gICAgICB0aW50OiBbMHhmZGUwNDcsIDB4MzRkMzk5LCAweDM4YmRmOCwgMHhmZmZmZmZdLFxuICAgICAgZW1pdHRpbmc6IGZhbHNlXG4gICAgfSk7XG4gICAgdGhpcy5zcGFya2xlRW1pdHRlci5zZXREZXB0aCgzMCk7XG5cbiAgICAvLyBIZWFkZXIgbGFiZWxzIGFuY2hvcmVkIGFib3ZlIGFuZCBsZWZ0IG9mIHRoZSBiZWRcbiAgICB0aGlzLmNvbEhlYWRlclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0hFUkIgQ09MVU1OUzogMS8yJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjMTQ1MzJkJyxcbiAgICAgICAgc3Ryb2tlOiAnI2ZiZjdlYycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNVxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldERlcHRoKDI2KTtcblxuICAgIHRoaXMucm93SGVhZGVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnV0FURVJcXG4xLzInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgICBjb2xvcjogJyMwNzU5ODUnLFxuICAgICAgICBzdHJva2U6ICcjZmJmN2VjJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgICBhbGlnbjogJ2NlbnRlcidcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgyNik7XG5cbiAgICB0aGlzLm92ZXJsYXBCYWRnZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIHN0cm9rZTogJyMwZjc2NmUnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJ1xuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMzIpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBQb2ludGVyIGludGVyYWN0aW9uIG9uIHJhaXNlZCBiZWRcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmludGVyYWN0aXZlRW5hYmxlZCB8fCB0aGlzLnNwcmlua2xlcnNBY3RpdmUpIHJldHVybjtcbiAgICAgIHRoaXMuaGFuZGxlUG9pbnRlcklucHV0KHBvaW50ZXIueCwgcG9pbnRlci55LCB0cnVlKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaW50ZXJhY3RpdmVFbmFibGVkIHx8IHRoaXMuc3ByaW5rbGVyc0FjdGl2ZSB8fCAhcG9pbnRlci5pc0Rvd24pIHJldHVybjtcbiAgICAgIGlmICh0aGlzLmRyYWdNb2RlICE9PSAnbm9uZScpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVQb2ludGVySW5wdXQocG9pbnRlci54LCBwb2ludGVyLnksIGZhbHNlKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuZHJhZ01vZGUgPSAnbm9uZSc7XG4gICAgICB0aGlzLmxhc3REcmFnQ29sID0gLTE7XG4gICAgICB0aGlzLmxhc3REcmFnUm93ID0gLTE7XG4gICAgfSk7XG5cbiAgICAvLyBSZXNwb25zaXZlIGxheW91dFxuICAgIHRoaXMucmVzaXplSGFuZGxlciA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMubGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnJlZHJhd0JlZCgpO1xuXG4gICAgaWYgKHRoaXMuY2FsbGJhY2tzPy5vblJlYWR5KSB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJlYWR5KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBlbnN1cmVQYXJ0aWNsZVRleHR1cmVzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3BhcnRpY2xlX3NvZnQnKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMubWFrZS5ncmFwaGljcyh7IHg6IDAsIHk6IDAgfSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUoMTIsIDEyLCAxMSk7XG4gICAgICBnLmdlbmVyYXRlVGV4dHVyZSgncGFydGljbGVfc29mdCcsIDI0LCAyNCk7XG4gICAgICBnLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygncGFydGljbGVfZHJvcCcpKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5tYWtlLmdyYXBoaWNzKHsgeDogMCwgeTogMCB9KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICAgIGcuZmlsbEVsbGlwc2UoOCwgMTIsIDEwLCAxNik7XG4gICAgICBnLmdlbmVyYXRlVGV4dHVyZSgncGFydGljbGVfZHJvcCcsIDE2LCAyMik7XG4gICAgICBnLmRlc3Ryb3koKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2V0SW50ZXJhY3RpdmVNb2RlKGVuYWJsZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmludGVyYWN0aXZlRW5hYmxlZCA9IGVuYWJsZWQ7XG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMucmVkcmF3QmVkKCk7XG4gIH1cblxuICBwdWJsaWMgc3luY1N0YXRlKGxldmVsOiBMZXZlbERlZiwgZ3JpZDogR3JpZFN0YXRlLCBzcHJpbmtsZXJzQWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50TGV2ZWwgPSBsZXZlbDtcbiAgICB0aGlzLmdyaWRTdGF0ZSA9IHsgLi4uZ3JpZCB9O1xuICAgIHRoaXMuc3ByaW5rbGVyc0FjdGl2ZSA9IHNwcmlua2xlcnNBY3RpdmU7XG4gICAgaWYgKCFzcHJpbmtsZXJzQWN0aXZlKSB7XG4gICAgICB0aGlzLnN0b3BTcHJpbmtsZXJzKCk7XG4gICAgICB0aGlzLm92ZXJsYXBCYWRnZVRleHQ/LnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cbiAgICB0aGlzLnJlZHJhd0JlZCgpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJWYWxpZGF0aW9uRmVlZGJhY2socmVzOiBWYWxpZGF0aW9uUmVzdWx0KTogdm9pZCB7XG4gICAgaWYgKHJlcy5vaykge1xuICAgICAgdGhpcy5zcHJpbmtsZXJzQWN0aXZlID0gdHJ1ZTtcbiAgICAgIHRoaXMuaGlnaGxpZ2h0VGltZXIgPSAwO1xuICAgICAgdGhpcy5yZWRyYXdCZWQoKTtcbiAgICAgIHRoaXMuc3RhcnRTcHJpbmtsZXJzKHJlcyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaGlnaGxpZ2h0VmVydGljYWwgPSAhcmVzLnZlcnRpY2FsT2s7XG4gICAgICB0aGlzLmhpZ2hsaWdodEhvcml6b250YWwgPSAhcmVzLmhvcml6b250YWxPaztcbiAgICAgIHRoaXMuaGlnaGxpZ2h0VGltZXIgPSAxLjY7XG4gICAgICAvLyBHZW50bGUgbWljcm8tc2hha2Ugb24gY2FtZXJhXG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxNjAsIDAuMDAzKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0YXJ0U3ByaW5rbGVycyhyZXM6IFZhbGlkYXRpb25SZXN1bHQpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGVtaXR0ZXIgb2YgdGhpcy53YXRlckVtaXR0ZXJzKSB7XG4gICAgICBlbWl0dGVyLnN0YXJ0KCk7XG4gICAgfVxuXG4gICAgLy8gQnVyc3Qgc3BhcmtsZXMgYWNyb3NzIHRoZSBvdmVybGFwIHJlY3RhbmdsZVxuICAgIGNvbnN0IGNlbGxXID0gdGhpcy5iZWQuc2l6ZSAvIHRoaXMuZ3JpZFN0YXRlLnZEZW47XG4gICAgY29uc3QgY2VsbEggPSB0aGlzLmJlZC5zaXplIC8gdGhpcy5ncmlkU3RhdGUuaERlbjtcbiAgICBjb25zdCBvdlcgPSBjZWxsVyAqIHRoaXMuZ3JpZFN0YXRlLnZOdW07XG4gICAgY29uc3Qgb3ZIID0gY2VsbEggKiB0aGlzLmdyaWRTdGF0ZS5oTnVtO1xuICAgIGNvbnN0IGN4ID0gdGhpcy5iZWQueCArIG92VyAqIDAuNTtcbiAgICBjb25zdCBjeSA9IHRoaXMuYmVkLnkgKyBvdkggKiAwLjU7XG5cbiAgICBpZiAodGhpcy5zcGFya2xlRW1pdHRlcikge1xuICAgICAgdGhpcy5zcGFya2xlRW1pdHRlci5leHBsb2RlKDI2LCBjeCwgY3kpO1xuICAgIH1cblxuICAgIC8vIEJvdW5jZSBhbGwgb3ZlcmxhcCBzcHJvdXRzIGVudGh1c2lhc3RpY2FsbHlcbiAgICB0aGlzLnNwcm91dFNwcml0ZXMuZm9yRWFjaCgoc3AsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgaW5PdmVybGFwID0gQm9vbGVhbihzcC5nZXREYXRhKCdpbk92ZXJsYXAnKSk7XG4gICAgICBpZiAoaW5PdmVybGFwKSB7XG4gICAgICAgIGNvbnN0IGJhc2VTY2FsZSA9IE51bWJlcihzcC5nZXREYXRhKCdiYXNlU2NhbGUnKSB8fCBzcC5zY2FsZVgpO1xuICAgICAgICBzcC5zZXRGcmFtZSgyKTtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBzcCxcbiAgICAgICAgICBzY2FsZVg6IGJhc2VTY2FsZSAqIDEuMjIsXG4gICAgICAgICAgc2NhbGVZOiBiYXNlU2NhbGUgKiAxLjIyLFxuICAgICAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICAgICAgZGVsYXk6IChpZHggJSA2KSAqIDQ1LFxuICAgICAgICAgIHlveW86IHRydWUsXG4gICAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHNwLmFjdGl2ZSkge1xuICAgICAgICAgICAgICBzcC5zZXRTY2FsZShiYXNlU2NhbGUgKiAxLjA4KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gU2hvdyBjZWxlYnJhdG9yeSBlcXVhdGlvbiBiYWRnZSByaWdodCBvdmVyIHRoZSBvdmVybGFwIGFyZWFcbiAgICBpZiAodGhpcy5vdmVybGFwQmFkZ2VUZXh0ICYmIHRoaXMuY3VycmVudExldmVsKSB7XG4gICAgICBjb25zdCBzaW1wbGlmaWVkU3VmZml4ID1cbiAgICAgICAgcmVzLnJlZHVjZWREZW4gIT09IHJlcy5leHBlY3RlZERlbiA/IGAgPSAke3Jlcy5yZWR1Y2VkTnVtfS8ke3Jlcy5yZWR1Y2VkRGVufWAgOiAnJztcbiAgICAgIHRoaXMub3ZlcmxhcEJhZGdlVGV4dFxuICAgICAgICAuc2V0VGV4dChgJHtyZXMuZXhwZWN0ZWROdW19LyR7cmVzLmV4cGVjdGVkRGVufSR7c2ltcGxpZmllZFN1ZmZpeH1gKVxuICAgICAgICAuc2V0UG9zaXRpb24oY3gsIGN5KVxuICAgICAgICAuc2V0U2NhbGUoMC40KVxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGhpcy5vdmVybGFwQmFkZ2VUZXh0LFxuICAgICAgICBzY2FsZTogMSxcbiAgICAgICAgZHVyYXRpb246IDMyMCxcbiAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCdcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RvcFNwcmlua2xlcnMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBlbWl0dGVyIG9mIHRoaXMud2F0ZXJFbWl0dGVycykge1xuICAgICAgZW1pdHRlci5zdG9wKCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZ0ltYWdlKSByZXR1cm47XG5cbiAgICAvLyBDb3Zlci1zY2FsZSBncmVlbmhvdXNlIGJhY2tncm91bmQgY2xlYW5seVxuICAgIGNvbnN0IHRleFcgPSAyMDQ4O1xuICAgIGNvbnN0IHRleEggPSAxMDI0O1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3aWR0aCAvIHRleFcsIGhlaWdodCAvIHRleEgpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3aWR0aCAqIDAuNSwgaGVpZ2h0ICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIENvbXB1dGUgbGVmdCBwbGF5ZmllbGQgcmVnaW9uIChsZWF2aW5nIHJpZ2h0IHNpZGUgY2xlYXIgZm9yIEhVRCBjb25zb2xlIHdoZW4gcGxheWluZylcbiAgICBjb25zdCBpc0NvbXBhY3RIZWlnaHQgPSBoZWlnaHQgPCA0NjA7XG4gICAgY29uc3QgdG9wU2FmZSA9IGlzQ29tcGFjdEhlaWdodCA/IDYwIDogNjQ7XG4gICAgY29uc3QgYm90dG9tU2FmZSA9IGlzQ29tcGFjdEhlaWdodCA/IDEwIDogMjQ7XG4gICAgY29uc3QgbGVmdFNhZmUgPSBpc0NvbXBhY3RIZWlnaHQgPyA3MiA6IDk2O1xuICAgIGNvbnN0IGNvbnNvbGVXaWR0aCA9IHRoaXMuaW50ZXJhY3RpdmVFbmFibGVkXG4gICAgICA/IHdpZHRoIDw9IDkwMFxuICAgICAgICA/IE1hdGgubWluKDM2NSwgd2lkdGggKiAwLjQ2KSArIDE0XG4gICAgICAgIDogTWF0aC5taW4oMzcwLCB3aWR0aCAqIDAuMzgpICsgMjhcbiAgICAgIDogMDtcblxuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDE4MCwgd2lkdGggLSBjb25zb2xlV2lkdGggLSBsZWZ0U2FmZSAtIDI0KTtcbiAgICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxNTAsIGhlaWdodCAtIHRvcFNhZmUgLSBib3R0b21TYWZlIC0gKGlzQ29tcGFjdEhlaWdodCA/IDMyIDogNjYpKTtcblxuICAgIGNvbnN0IG1heEJlZCA9IE1hdGgubWluKDQzMCwgYXZhaWxXLCBhdmFpbEgpO1xuICAgIGNvbnN0IHNpemUgPSBNYXRoLm1heCgxNTAsIE1hdGguZmxvb3IobWF4QmVkKSk7XG4gICAgY29uc3QgaGVhZGVyVGhpY2sgPSBpc0NvbXBhY3RIZWlnaHQgPyAyNCA6IDM0O1xuICAgIGNvbnN0IGZyYW1lVGhpY2sgPSBpc0NvbXBhY3RIZWlnaHQgPyAxMCA6IDE0O1xuXG4gICAgY29uc3QgcmVnaW9uQ2VudGVyWCA9IGxlZnRTYWZlICsgYXZhaWxXICogMC41O1xuICAgIGNvbnN0IHJlZ2lvbkNlbnRlclkgPSB0b3BTYWZlICsgaGVhZGVyVGhpY2sgKyBhdmFpbEggKiAwLjU7XG5cbiAgICB0aGlzLmJlZCA9IHtcbiAgICAgIHg6IE1hdGgucm91bmQocmVnaW9uQ2VudGVyWCAtIHNpemUgKiAwLjUpLFxuICAgICAgeTogTWF0aC5yb3VuZChyZWdpb25DZW50ZXJZIC0gc2l6ZSAqIDAuNSksXG4gICAgICBzaXplLFxuICAgICAgaGVhZGVyVGhpY2ssXG4gICAgICBmcmFtZVRoaWNrXG4gICAgfTtcblxuICAgIC8vIFBvc2l0aW9uIHNwcmlua2xlciBub3p6bGVzIGFsb25nIHRoZSB0b3Agd29vZGVuIHJhaWxcbiAgICBjb25zdCBub3p6bGVTY2FsZSA9IE1hdGgubWF4KDAuMTQsIChzaXplIC8gNDIwKSAqIDAuMjUpO1xuICAgIHRoaXMubm96emxlU3ByaXRlcy5mb3JFYWNoKChub3p6bGUsIGkpID0+IHtcbiAgICAgIGNvbnN0IGZyYWMgPSAoaSArIDAuNSkgLyAzO1xuICAgICAgY29uc3QgbnggPSB0aGlzLmJlZC54ICsgdGhpcy5iZWQuc2l6ZSAqIGZyYWM7XG4gICAgICBjb25zdCBueSA9IHRoaXMuYmVkLnkgLSB0aGlzLmJlZC5mcmFtZVRoaWNrICogMC40NTtcbiAgICAgIG5venpsZS5zZXRQb3NpdGlvbihueCwgbnkpLnNldFNjYWxlKG5venpsZVNjYWxlKTtcbiAgICAgIGNvbnN0IGVtaXR0ZXIgPSB0aGlzLndhdGVyRW1pdHRlcnNbaV07XG4gICAgICBpZiAoZW1pdHRlcikge1xuICAgICAgICBlbWl0dGVyLnNldFBvc2l0aW9uKG54LCBueSArIDgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gUG9zaXRpb24gaGVhZGVyIGxhYmVsc1xuICAgIGNvbnN0IGxhYmVsRm9udFNpemUgPSBpc0NvbXBhY3RIZWlnaHQgPyAnMTNweCcgOiAnMTdweCc7XG4gICAgdGhpcy5jb2xIZWFkZXJUZXh0XG4gICAgICA/LnNldEZvbnRTaXplKGxhYmVsRm9udFNpemUpXG4gICAgICAuc2V0UG9zaXRpb24odGhpcy5iZWQueCArIHRoaXMuYmVkLnNpemUgKiAwLjUsIHRoaXMuYmVkLnkgLSB0aGlzLmJlZC5mcmFtZVRoaWNrIC0gaGVhZGVyVGhpY2sgLSA0KTtcblxuICAgIHRoaXMucm93SGVhZGVyVGV4dFxuICAgICAgPy5zZXRGb250U2l6ZShsYWJlbEZvbnRTaXplKVxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMuYmVkLnggLSB0aGlzLmJlZC5mcmFtZVRoaWNrIC0gaGVhZGVyVGhpY2sgLSA2LCB0aGlzLmJlZC55ICsgdGhpcy5iZWQuc2l6ZSAqIDAuNSk7XG5cbiAgICB0aGlzLnJlZHJhd0JlZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVQb2ludGVySW5wdXQocHg6IG51bWJlciwgcHk6IG51bWJlciwgaXNEb3duOiBib29sZWFuKTogdm9pZCB7XG4gICAgY29uc3QgeyB4LCB5LCBzaXplLCBoZWFkZXJUaGljaywgZnJhbWVUaGljayB9ID0gdGhpcy5iZWQ7XG4gICAgY29uc3QgdG9wQmFyWTAgPSB5IC0gZnJhbWVUaGljayAtIGhlYWRlclRoaWNrIC0gNDtcbiAgICBjb25zdCB0b3BCYXJZMSA9IHk7XG4gICAgY29uc3QgbGVmdEJhclgwID0geCAtIGZyYW1lVGhpY2sgLSBoZWFkZXJUaGljayAtIDQ7XG4gICAgY29uc3QgbGVmdEJhclgxID0geDtcblxuICAgIGNvbnN0IGluSG9yaXpCb3VuZHMgPSBweCA+PSB4ICYmIHB4IDw9IHggKyBzaXplO1xuICAgIGNvbnN0IGluVmVydEJvdW5kcyA9IHB5ID49IHkgJiYgcHkgPD0geSArIHNpemU7XG5cbiAgICBpZiAoaXNEb3duKSB7XG4gICAgICBpZiAoaW5Ib3JpekJvdW5kcyAmJiBweSA+PSB0b3BCYXJZMCAmJiBweSA8PSB0b3BCYXJZMSkge1xuICAgICAgICB0aGlzLmRyYWdNb2RlID0gJ2NvbCc7XG4gICAgICB9IGVsc2UgaWYgKGluVmVydEJvdW5kcyAmJiBweCA+PSBsZWZ0QmFyWDAgJiYgcHggPD0gbGVmdEJhclgxKSB7XG4gICAgICAgIHRoaXMuZHJhZ01vZGUgPSAncm93JztcbiAgICAgIH0gZWxzZSBpZiAoaW5Ib3JpekJvdW5kcyAmJiBpblZlcnRCb3VuZHMpIHtcbiAgICAgICAgdGhpcy5kcmFnTW9kZSA9ICdjZWxsJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuZHJhZ01vZGUgPSAnbm9uZSc7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBjb25zdCBjb2wgPSBQaGFzZXIuTWF0aC5DbGFtcChcbiAgICAgIE1hdGguZmxvb3IoKChweCAtIHgpIC8gc2l6ZSkgKiB0aGlzLmdyaWRTdGF0ZS52RGVuKSArIDEsXG4gICAgICAxLFxuICAgICAgdGhpcy5ncmlkU3RhdGUudkRlblxuICAgICk7XG4gICAgY29uc3Qgcm93ID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICBNYXRoLmZsb29yKCgocHkgLSB5KSAvIHNpemUpICogdGhpcy5ncmlkU3RhdGUuaERlbikgKyAxLFxuICAgICAgMSxcbiAgICAgIHRoaXMuZ3JpZFN0YXRlLmhEZW5cbiAgICApO1xuXG4gICAgaWYgKHRoaXMuZHJhZ01vZGUgPT09ICdjb2wnKSB7XG4gICAgICBpZiAoY29sICE9PSB0aGlzLmxhc3REcmFnQ29sIHx8IGlzRG93bikge1xuICAgICAgICB0aGlzLmxhc3REcmFnQ29sID0gY29sO1xuICAgICAgICBpZiAoY29sICE9PSB0aGlzLmdyaWRTdGF0ZS52TnVtKSB7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Vc2VyR3JpZENoYW5nZSh7IHZOdW06IGNvbCB9LCAnaGVyYicpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLmRyYWdNb2RlID09PSAncm93Jykge1xuICAgICAgaWYgKHJvdyAhPT0gdGhpcy5sYXN0RHJhZ1JvdyB8fCBpc0Rvd24pIHtcbiAgICAgICAgdGhpcy5sYXN0RHJhZ1JvdyA9IHJvdztcbiAgICAgICAgaWYgKHJvdyAhPT0gdGhpcy5ncmlkU3RhdGUuaE51bSkge1xuICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uVXNlckdyaWRDaGFuZ2UoeyBoTnVtOiByb3cgfSwgJ3dhdGVyJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMuZHJhZ01vZGUgPT09ICdjZWxsJykge1xuICAgICAgaWYgKGNvbCAhPT0gdGhpcy5sYXN0RHJhZ0NvbCB8fCByb3cgIT09IHRoaXMubGFzdERyYWdSb3cgfHwgaXNEb3duKSB7XG4gICAgICAgIHRoaXMubGFzdERyYWdDb2wgPSBjb2w7XG4gICAgICAgIHRoaXMubGFzdERyYWdSb3cgPSByb3c7XG4gICAgICAgIGlmIChjb2wgIT09IHRoaXMuZ3JpZFN0YXRlLnZOdW0gfHwgcm93ICE9PSB0aGlzLmdyaWRTdGF0ZS5oTnVtKSB7XG4gICAgICAgICAgdGhpcy5jYWxsYmFja3Mub25Vc2VyR3JpZENoYW5nZSh7IHZOdW06IGNvbCwgaE51bTogcm93IH0sICdib3RoJyk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0JlZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmVkR2Z4IHx8ICF0aGlzLm92ZXJsYXlHZngpIHJldHVybjtcblxuICAgIGNvbnN0IGdmeCA9IHRoaXMuYmVkR2Z4O1xuICAgIGNvbnN0IG92ID0gdGhpcy5vdmVybGF5R2Z4O1xuICAgIGdmeC5jbGVhcigpO1xuICAgIG92LmNsZWFyKCk7XG5cbiAgICBjb25zdCB7IHgsIHksIHNpemUsIGhlYWRlclRoaWNrLCBmcmFtZVRoaWNrIH0gPSB0aGlzLmJlZDtcbiAgICBjb25zdCB7IHZEZW4sIHZOdW0sIGhEZW4sIGhOdW0gfSA9IHRoaXMuZ3JpZFN0YXRlO1xuICAgIGNvbnN0IGNlbGxXID0gc2l6ZSAvIHZEZW47XG4gICAgY29uc3QgY2VsbEggPSBzaXplIC8gaERlbjtcblxuICAgIC8vIDEuIFNvZnQgZmxvb3IgZHJvcCBzaGFkb3cgdW5kZXIgdGhlIDIuNUQgcmFpc2VkIGJlZFxuICAgIGdmeC5maWxsU3R5bGUoMHgyZDFmMTIsIDAuMjgpO1xuICAgIGdmeC5maWxsUm91bmRlZFJlY3QoXG4gICAgICB4IC0gZnJhbWVUaGljayArIDYsXG4gICAgICB5IC0gZnJhbWVUaGljayArIDE2LFxuICAgICAgc2l6ZSArIGZyYW1lVGhpY2sgKiAyLFxuICAgICAgc2l6ZSArIGZyYW1lVGhpY2sgKiAyICsgMTIsXG4gICAgICAxNlxuICAgICk7XG5cbiAgICAvLyAyLiAyLjVEIEV4dHJ1ZGVkIGNlZGFyIHdvb2QgZnJvbnQgd2FsbFxuICAgIGdmeC5maWxsU3R5bGUoMHg1YjM1MWIsIDEpO1xuICAgIGdmeC5maWxsUm91bmRlZFJlY3QoXG4gICAgICB4IC0gZnJhbWVUaGljayxcbiAgICAgIHkgLSBmcmFtZVRoaWNrICsgMTAsXG4gICAgICBzaXplICsgZnJhbWVUaGljayAqIDIsXG4gICAgICBzaXplICsgZnJhbWVUaGljayAqIDIgKyA4LFxuICAgICAgMTRcbiAgICApO1xuXG4gICAgLy8gMy4gVG9wIHdvb2RlbiByYWlzZWQgYmVkIHJpbVxuICAgIGdmeC5maWxsU3R5bGUoMHg4YzU3MzIsIDEpO1xuICAgIGdmeC5maWxsUm91bmRlZFJlY3QoXG4gICAgICB4IC0gZnJhbWVUaGljayxcbiAgICAgIHkgLSBmcmFtZVRoaWNrLFxuICAgICAgc2l6ZSArIGZyYW1lVGhpY2sgKiAyLFxuICAgICAgc2l6ZSArIGZyYW1lVGhpY2sgKiAyLFxuICAgICAgMTJcbiAgICApO1xuICAgIGdmeC5saW5lU3R5bGUoMi41LCAweDRmMmUxOCwgMSk7XG4gICAgZ2Z4LnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgeCAtIGZyYW1lVGhpY2ssXG4gICAgICB5IC0gZnJhbWVUaGljayxcbiAgICAgIHNpemUgKyBmcmFtZVRoaWNrICogMixcbiAgICAgIHNpemUgKyBmcmFtZVRoaWNrICogMixcbiAgICAgIDEyXG4gICAgKTtcblxuICAgIC8vIEJydXNoZWQgYnJhc3MgY29ybmVyIGJyYWNrZXRzXG4gICAgY29uc3QgY29ybmVyUiA9IDU7XG4gICAgY29uc3QgY29ybmVycyA9IFtcbiAgICAgIFt4IC0gZnJhbWVUaGljayAqIDAuNSwgeSAtIGZyYW1lVGhpY2sgKiAwLjVdLFxuICAgICAgW3ggKyBzaXplICsgZnJhbWVUaGljayAqIDAuNSwgeSAtIGZyYW1lVGhpY2sgKiAwLjVdLFxuICAgICAgW3ggLSBmcmFtZVRoaWNrICogMC41LCB5ICsgc2l6ZSArIGZyYW1lVGhpY2sgKiAwLjVdLFxuICAgICAgW3ggKyBzaXplICsgZnJhbWVUaGljayAqIDAuNSwgeSArIHNpemUgKyBmcmFtZVRoaWNrICogMC41XVxuICAgIF07XG4gICAgZ2Z4LmZpbGxTdHlsZSgweGQ5OWIyNiwgMSk7XG4gICAgZm9yIChjb25zdCBbY3gsIGN5XSBvZiBjb3JuZXJzKSB7XG4gICAgICBnZnguZmlsbENpcmNsZShjeCwgY3ksIGNvcm5lclIpO1xuICAgICAgZ2Z4LmxpbmVTdHlsZSgxLjUsIDB4Nzg0OTBhLCAxKTtcbiAgICAgIGdmeC5zdHJva2VDaXJjbGUoY3gsIGN5LCBjb3JuZXJSKTtcbiAgICB9XG5cbiAgICAvLyA0LiBJbm5lciBoeWRyb3BvbmljIHRyYXkgc3Vic3RyYXRlICh3YXJtIGxpZ2h0IGNyZWFtLXNhZ2UgYmFzZSBzbyB0cmFuc2x1Y2VudCBvdmVybGFwcyBwb3AhKVxuICAgIGdmeC5maWxsU3R5bGUoMHhmOGY1ZWIsIDEpO1xuICAgIGdmeC5maWxsUmVjdCh4LCB5LCBzaXplLCBzaXplKTtcblxuICAgIC8vIFN1YnRsZSBoeWRyb3BvbmljIG1hdCBkb3QgcGF0dGVyblxuICAgIGdmeC5maWxsU3R5bGUoMHhkNmNmYzAsIDAuNDUpO1xuICAgIGNvbnN0IHN0ZXAgPSBNYXRoLm1heCgxNiwgTWF0aC5mbG9vcihzaXplIC8gMTQpKTtcbiAgICBmb3IgKGxldCBneCA9IHggKyBzdGVwICogMC41OyBneCA8IHggKyBzaXplOyBneCArPSBzdGVwKSB7XG4gICAgICBmb3IgKGxldCBneSA9IHkgKyBzdGVwICogMC41OyBneSA8IHkgKyBzaXplOyBneSArPSBzdGVwKSB7XG4gICAgICAgIGdmeC5maWxsQ2lyY2xlKGd4LCBneSwgMS41KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA1LiBUb3AgSW50ZXJhY3RpdmUgQ29sdW1uIEhlYWRlciBCYXIgKFZlcnRpY2FsIFBhcnRpdGlvbjogSGVyYiBzZWN0aW9uKVxuICAgIGNvbnN0IHRvcEJhclkgPSB5IC0gZnJhbWVUaGljayAtIGhlYWRlclRoaWNrIC0gMjtcbiAgICBmb3IgKGxldCBjID0gMDsgYyA8IHZEZW47IGMrKykge1xuICAgICAgY29uc3QgY3ggPSB4ICsgYyAqIGNlbGxXO1xuICAgICAgY29uc3Qgc2hhZGVkID0gYyA8IHZOdW07XG4gICAgICBnZnguZmlsbFN0eWxlKHNoYWRlZCA/IDB4MjJjNTVlIDogMHhmYmY3ZWMsIHNoYWRlZCA/IDAuOTIgOiAwLjkyKTtcbiAgICAgIGdmeC5maWxsUm91bmRlZFJlY3QoY3ggKyAyLCB0b3BCYXJZLCBjZWxsVyAtIDQsIGhlYWRlclRoaWNrIC0gNCwgNik7XG4gICAgICBnZngubGluZVN0eWxlKDIsIHNoYWRlZCA/IDB4MTU4MDNkIDogMHg5Y2EzYWYsIDEpO1xuICAgICAgZ2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGN4ICsgMiwgdG9wQmFyWSwgY2VsbFcgLSA0LCBoZWFkZXJUaGljayAtIDQsIDYpO1xuICAgIH1cblxuICAgIC8vIDYuIExlZnQgSW50ZXJhY3RpdmUgUm93IEhlYWRlciBCYXIgKEhvcml6b250YWwgUGFydGl0aW9uOiBXYXRlcmVkIHBvcnRpb24pXG4gICAgY29uc3QgbGVmdEJhclggPSB4IC0gZnJhbWVUaGljayAtIGhlYWRlclRoaWNrIC0gMjtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IGhEZW47IHIrKykge1xuICAgICAgY29uc3QgcnkgPSB5ICsgciAqIGNlbGxIO1xuICAgICAgY29uc3Qgc2hhZGVkID0gciA8IGhOdW07XG4gICAgICBnZnguZmlsbFN0eWxlKHNoYWRlZCA/IDB4MGVhNWU5IDogMHhmYmY3ZWMsIHNoYWRlZCA/IDAuOTIgOiAwLjkyKTtcbiAgICAgIGdmeC5maWxsUm91bmRlZFJlY3QobGVmdEJhclgsIHJ5ICsgMiwgaGVhZGVyVGhpY2sgLSA0LCBjZWxsSCAtIDQsIDYpO1xuICAgICAgZ2Z4LmxpbmVTdHlsZSgyLCBzaGFkZWQgPyAweDAzNjlhMSA6IDB4OWNhM2FmLCAxKTtcbiAgICAgIGdmeC5zdHJva2VSb3VuZGVkUmVjdChsZWZ0QmFyWCwgcnkgKyAyLCBoZWFkZXJUaGljayAtIDQsIGNlbGxIIC0gNCwgNik7XG4gICAgfVxuXG4gICAgLy8gNy4gVmVydGljYWwgSGVyYiBTaGFkaW5nICh0cmFuc2x1Y2VudCBsdXNoIGdyZWVuKVxuICAgIGlmICh2TnVtID4gMCkge1xuICAgICAgZ2Z4LmZpbGxTdHlsZSgweDIyYzU1ZSwgMC4zKTtcbiAgICAgIGdmeC5maWxsUmVjdCh4LCB5LCBjZWxsVyAqIHZOdW0sIHNpemUpO1xuICAgIH1cblxuICAgIC8vIDguIEhvcml6b250YWwgV2F0ZXIgU2hhZGluZyAodHJhbnNsdWNlbnQgY3Jpc3AgY3lhbi1ibHVlKVxuICAgIGlmIChoTnVtID4gMCkge1xuICAgICAgZ2Z4LmZpbGxTdHlsZSgweDBlYTVlOSwgMC4zMik7XG4gICAgICBnZnguZmlsbFJlY3QoeCwgeSwgc2l6ZSwgY2VsbEggKiBoTnVtKTtcbiAgICB9XG5cbiAgICAvLyA5LiBEeW5hbWljIENyb3NzLUhhdGNoIE92ZXJsYXAgUmVjdGFuZ2xlICh2aWJyYW50IGVtZXJhbGQtdGVhbCArIGNyaXNwIGRpYWdvbmFsIGhhdGNoISlcbiAgICBpZiAodk51bSA+IDAgJiYgaE51bSA+IDApIHtcbiAgICAgIGNvbnN0IG92VyA9IGNlbGxXICogdk51bTtcbiAgICAgIGNvbnN0IG92SCA9IGNlbGxIICogaE51bTtcblxuICAgICAgb3YuZmlsbFN0eWxlKDB4MGQ5NDg4LCB0aGlzLnNwcmlua2xlcnNBY3RpdmUgPyAwLjQyIDogMC4zNCk7XG4gICAgICBvdi5maWxsUmVjdCh4LCB5LCBvdlcsIG92SCk7XG5cbiAgICAgIC8vIENyaXNwIDQ1LWRlZ3JlZSBjcm9zcy1oYXRjaCBsaW5lcyBpbnNpZGUgdGhlIG92ZXJsYXAgcmVjdGFuZ2xlXG4gICAgICBvdi5saW5lU3R5bGUoMS43NSwgMHhmZmZmZmYsIDAuMzYpO1xuICAgICAgY29uc3QgaGF0Y2hHYXAgPSAxNDtcbiAgICAgIGZvciAobGV0IGQgPSAtb3ZIOyBkIDwgb3ZXICsgb3ZIOyBkICs9IGhhdGNoR2FwKSB7XG4gICAgICAgIGNvbnN0IHgxID0geCArIE1hdGgubWF4KDAsIGQpO1xuICAgICAgICBjb25zdCB5MSA9IHkgKyBNYXRoLm1heCgwLCAtZCk7XG4gICAgICAgIGNvbnN0IHgyID0geCArIE1hdGgubWluKG92VywgZCArIG92SCk7XG4gICAgICAgIGNvbnN0IHkyID0geSArIE1hdGgubWluKG92SCwgb3ZXIC0gZCk7XG4gICAgICAgIGlmICh4MSA8PSB4MiAmJiB5MSA8PSB5Mikge1xuICAgICAgICAgIG92LmJlZ2luUGF0aCgpO1xuICAgICAgICAgIG92Lm1vdmVUbyh4MSwgeTEpO1xuICAgICAgICAgIG92LmxpbmVUbyh4MiwgeTIpO1xuICAgICAgICAgIG92LnN0cm9rZVBhdGgoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgICAgLy8gU2Vjb25kIGNyaXNwIGNvdW50ZXItZGlhZ29uYWwgaGF0Y2ggZm9yIGF1dGhlbnRpYyBjcm9zcy1oYXRjaCBwbG90dGVyIGxvb2tcbiAgICAgIG92LmxpbmVTdHlsZSgxLjI1LCAweDk5ZjZlNCwgMC4yOCk7XG4gICAgICBmb3IgKGxldCBkID0gMDsgZCA8IG92VyArIG92SDsgZCArPSBoYXRjaEdhcCAqIDIpIHtcbiAgICAgICAgY29uc3QgeDEgPSB4ICsgTWF0aC5taW4ob3ZXLCBkKTtcbiAgICAgICAgY29uc3QgeTEgPSB5ICsgTWF0aC5tYXgoMCwgZCAtIG92Vyk7XG4gICAgICAgIGNvbnN0IHgyID0geCArIE1hdGgubWF4KDAsIGQgLSBvdkgpO1xuICAgICAgICBjb25zdCB5MiA9IHkgKyBNYXRoLm1pbihvdkgsIGQpO1xuICAgICAgICBpZiAoeDEgPj0geDIgJiYgeTEgPD0geTIpIHtcbiAgICAgICAgICBvdi5iZWdpblBhdGgoKTtcbiAgICAgICAgICBvdi5tb3ZlVG8oeDEsIHkxKTtcbiAgICAgICAgICBvdi5saW5lVG8oeDIsIHkyKTtcbiAgICAgICAgICBvdi5zdHJva2VQYXRoKCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gR2xvd2luZyBjcmlzcCBib3JkZXIgYXJvdW5kIHRoZSBkb3VibGUtc2hhZGVkIG92ZXJsYXAgcmVjdGFuZ2xlXG4gICAgICBvdi5saW5lU3R5bGUoNCwgdGhpcy5zcHJpbmtsZXJzQWN0aXZlID8gMHhmZGUwNDcgOiAweDBmNzY2ZSwgMSk7XG4gICAgICBvdi5zdHJva2VSZWN0KHggKyAyLCB5ICsgMiwgb3ZXIC0gNCwgb3ZIIC0gNCk7XG4gICAgICBvdi5saW5lU3R5bGUoMS41LCAweGZmZmZmZiwgMC44NSk7XG4gICAgICBvdi5zdHJva2VSZWN0KHggKyA1LCB5ICsgNSwgTWF0aC5tYXgoMiwgb3ZXIC0gMTApLCBNYXRoLm1heCgyLCBvdkggLSAxMCkpO1xuICAgIH1cblxuICAgIC8vIDEwLiBDcmlzcCBHcmlkIFBhcnRpdGlvbiBMaW5lc1xuICAgIG92LmxpbmVTdHlsZSgyLCAweDNmNGY0MiwgMC42NSk7XG4gICAgZm9yIChsZXQgYyA9IDE7IGMgPCB2RGVuOyBjKyspIHtcbiAgICAgIGNvbnN0IGx4ID0geCArIGMgKiBjZWxsVztcbiAgICAgIG92LmJlZ2luUGF0aCgpO1xuICAgICAgb3YubW92ZVRvKGx4LCB5KTtcbiAgICAgIG92LmxpbmVUbyhseCwgeSArIHNpemUpO1xuICAgICAgb3Yuc3Ryb2tlUGF0aCgpO1xuICAgIH1cbiAgICBmb3IgKGxldCByID0gMTsgciA8IGhEZW47IHIrKykge1xuICAgICAgY29uc3QgbHkgPSB5ICsgciAqIGNlbGxIO1xuICAgICAgb3YuYmVnaW5QYXRoKCk7XG4gICAgICBvdi5tb3ZlVG8oeCwgbHkpO1xuICAgICAgb3YubGluZVRvKHggKyBzaXplLCBseSk7XG4gICAgICBvdi5zdHJva2VQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gT3V0ZXIgaW5uZXItYmVkIGJvcmRlclxuICAgIG92LmxpbmVTdHlsZSgyLjUsIDB4NGYyZTE4LCAwLjkpO1xuICAgIG92LnN0cm9rZVJlY3QoeCwgeSwgc2l6ZSwgc2l6ZSk7XG5cbiAgICAvLyAxMS4gUmVidWlsZCBIZXJiIFNwcm91dCBTcHJpdGVzIGluIHBsYW50ZWQgdmVydGljYWwgY29sdW1uc1xuICAgIGZvciAoY29uc3Qgc3Agb2YgdGhpcy5zcHJvdXRTcHJpdGVzKSB7XG4gICAgICBzcC5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuc3Byb3V0U3ByaXRlcyA9IFtdO1xuXG4gICAgZm9yIChjb25zdCBsYmwgb2YgdGhpcy5jZWxsTGFiZWxzKSB7XG4gICAgICBsYmwuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmNlbGxMYWJlbHMgPSBbXTtcblxuICAgIGNvbnN0IG1pbkNlbGwgPSBNYXRoLm1pbihjZWxsVywgY2VsbEgpO1xuICAgIGNvbnN0IHNwcm91dFRhcmdldFB4ID0gTWF0aC5tYXgoMjIsIE1hdGgubWluKDY4LCBtaW5DZWxsICogMC43MikpO1xuICAgIC8vIFNvdXJjZSBmcmFtZSBpcyAxMDI0eDEwMjQgKHdpdGggYm90dG9tLWNlbnRlcmVkIHNwcm91dCBvY2N1cHlpbmcgfjU1JSBvZiBjZWxsKVxuICAgIGNvbnN0IGJhc2VTY2FsZSA9IChzcHJvdXRUYXJnZXRQeCAvIDEwMjQpICogMS40ODtcblxuICAgIGxldCBvdmVybGFwSWR4ID0gMDtcbiAgICBmb3IgKGxldCByID0gMDsgciA8IGhEZW47IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCB2RGVuOyBjKyspIHtcbiAgICAgICAgY29uc3QgY3ggPSB4ICsgKGMgKyAwLjUpICogY2VsbFc7XG4gICAgICAgIGNvbnN0IGN5ID0geSArIChyICsgMC41KSAqIGNlbGxIO1xuICAgICAgICBjb25zdCBpbkhlcmIgPSBjIDwgdk51bTtcbiAgICAgICAgY29uc3QgaW5XYXRlciA9IHIgPCBoTnVtO1xuICAgICAgICBjb25zdCBpbk92ZXJsYXAgPSBpbkhlcmIgJiYgaW5XYXRlcjtcblxuICAgICAgICBpZiAoaW5IZXJiKSB7XG4gICAgICAgICAgY29uc3QgZnJhbWUgPSB0aGlzLnNwcmlua2xlcnNBY3RpdmUgJiYgaW5PdmVybGFwID8gMiA6IGluT3ZlcmxhcCA/IDEgOiAwO1xuICAgICAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGRcbiAgICAgICAgICAgIC5zcHJpdGUoY3gsIGN5ICsgbWluQ2VsbCAqIDAuMjQsICdoZXJiX3Nwcm91dCcsIGZyYW1lKVxuICAgICAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuOTIpXG4gICAgICAgICAgICAuc2V0U2NhbGUoYmFzZVNjYWxlKVxuICAgICAgICAgICAgLnNldERlcHRoKDE4KTtcbiAgICAgICAgICBzcC5zZXREYXRhKCdpbk92ZXJsYXAnLCBpbk92ZXJsYXApO1xuICAgICAgICAgIHNwLnNldERhdGEoJ2Jhc2VTY2FsZScsIGJhc2VTY2FsZSk7XG4gICAgICAgICAgc3Auc2V0RGF0YSgncGhhc2UnLCAoYyAqIDAuNyArIHIgKiAxLjEpICUgKE1hdGguUEkgKiAyKSk7XG4gICAgICAgICAgdGhpcy5zcHJvdXRTcHJpdGVzLnB1c2goc3ApO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gU2hvdyBzdWJ0bGUgY2VsbCBudW1iZXJpbmcgb24gb3ZlcmxhcCBjZWxscyBvbmNlIHNwcmlua2xlcnMgYWN0aXZhdGUgdG8gcmVpbmZvcmNlIGNvdW50aW5nXG4gICAgICAgIGlmIChpbk92ZXJsYXAgJiYgdGhpcy5zcHJpbmtsZXJzQWN0aXZlKSB7XG4gICAgICAgICAgb3ZlcmxhcElkeCsrO1xuICAgICAgICAgIGNvbnN0IG51bVRleHQgPSB0aGlzLmFkZFxuICAgICAgICAgICAgLnRleHQoeCArIGMgKiBjZWxsVyArIDYsIHkgKyByICogY2VsbEggKyA0LCBTdHJpbmcob3ZlcmxhcElkeCksIHtcbiAgICAgICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgICAgIGZvbnRTaXplOiBtaW5DZWxsIDwgNDggPyAnMTFweCcgOiAnMTRweCcsXG4gICAgICAgICAgICAgIGNvbG9yOiAnI2ZlZjA4YScsXG4gICAgICAgICAgICAgIHN0cm9rZTogJyMwZjc2NmUnLFxuICAgICAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDNcbiAgICAgICAgICAgIH0pXG4gICAgICAgICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAgICAgICAuc2V0RGVwdGgoMjEpO1xuICAgICAgICAgIHRoaXMuY2VsbExhYmVscy5wdXNoKG51bVRleHQpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMTIuIFVwZGF0ZSBoZWFkZXIgbGFiZWwgdGV4dFxuICAgIHRoaXMuY29sSGVhZGVyVGV4dD8uc2V0VGV4dChgSEVSQjogJHt2TnVtfS8ke3ZEZW59YCk7XG4gICAgdGhpcy5yb3dIZWFkZXJUZXh0Py5zZXRUZXh0KGBXQVRFUlxcbiR7aE51bX0vJHtoRGVufWApO1xuICB9XG5cbiAgb3ZlcnJpZGUgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmFkdmFuY2VTaW0oZGVsdGEgLyAxMDAwKTtcbiAgfVxuXG4gIHB1YmxpYyBhZHZhbmNlU2ltKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgbGl2aW5nIGJyZWV6ZSBzd2F5IG9uIGhlcmIgc3Byb3V0c1xuICAgIGZvciAoY29uc3Qgc3Agb2YgdGhpcy5zcHJvdXRTcHJpdGVzKSB7XG4gICAgICBpZiAoIXNwLmFjdGl2ZSkgY29udGludWU7XG4gICAgICBjb25zdCBwaGFzZSA9IE51bWJlcihzcC5nZXREYXRhKCdwaGFzZScpIHx8IDApO1xuICAgICAgY29uc3QgaW5PdmVybGFwID0gQm9vbGVhbihzcC5nZXREYXRhKCdpbk92ZXJsYXAnKSk7XG4gICAgICBjb25zdCBzd2F5QW1wID0gdGhpcy5zcHJpbmtsZXJzQWN0aXZlICYmIGluT3ZlcmxhcCA/IDAuMDggOiAwLjAzO1xuICAgICAgY29uc3Qgc3BlZWQgPSB0aGlzLnNwcmlua2xlcnNBY3RpdmUgJiYgaW5PdmVybGFwID8gNS4yIDogMi4xO1xuICAgICAgc3Auc2V0Um90YXRpb24oTWF0aC5zaW4odGhpcy5zaW1UaW1lICogc3BlZWQgKyBwaGFzZSkgKiBzd2F5QW1wKTtcbiAgICB9XG5cbiAgICAvLyBHZW50bGUgcHVsc2Ugb24gYW1iZXIgZXJyb3IgaGlnaGxpZ2h0cyBpZiBhY3RpdmVcbiAgICBpZiAodGhpcy5oaWdobGlnaHRHZngpIHtcbiAgICAgIHRoaXMuaGlnaGxpZ2h0R2Z4LmNsZWFyKCk7XG4gICAgICBpZiAodGhpcy5oaWdobGlnaHRUaW1lciA+IDApIHtcbiAgICAgICAgdGhpcy5oaWdobGlnaHRUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuaGlnaGxpZ2h0VGltZXIgLSBkdCk7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMC41NSArIDAuNDUgKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAxNik7XG4gICAgICAgIGNvbnN0IHsgeCwgeSwgc2l6ZSwgaGVhZGVyVGhpY2ssIGZyYW1lVGhpY2sgfSA9IHRoaXMuYmVkO1xuICAgICAgICB0aGlzLmhpZ2hsaWdodEdmeC5saW5lU3R5bGUoNCwgMHhmNTllMGIsIHB1bHNlKTtcbiAgICAgICAgaWYgKHRoaXMuaGlnaGxpZ2h0VmVydGljYWwpIHtcbiAgICAgICAgICB0aGlzLmhpZ2hsaWdodEdmeC5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgICAgICAgIHggLSAyLFxuICAgICAgICAgICAgeSAtIGZyYW1lVGhpY2sgLSBoZWFkZXJUaGljayAtIDUsXG4gICAgICAgICAgICBzaXplICsgNCxcbiAgICAgICAgICAgIGhlYWRlclRoaWNrICsgMixcbiAgICAgICAgICAgIDhcbiAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICAgIGlmICh0aGlzLmhpZ2hsaWdodEhvcml6b250YWwpIHtcbiAgICAgICAgICB0aGlzLmhpZ2hsaWdodEdmeC5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgICAgICAgIHggLSBmcmFtZVRoaWNrIC0gaGVhZGVyVGhpY2sgLSA1LFxuICAgICAgICAgICAgeSAtIDIsXG4gICAgICAgICAgICBoZWFkZXJUaGljayArIDIsXG4gICAgICAgICAgICBzaXplICsgNCxcbiAgICAgICAgICAgIDhcbiAgICAgICAgICApO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBHcmlkU3RhdGUsIExldmVsRGVmLCBTY3JlZW5Nb2RlLCBWYWxpZGF0aW9uUmVzdWx0IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZEFjdGlvbnMge1xuICBvblN0YXJ0OiAoKSA9PiB2b2lkO1xuICBvblJlcGxheTogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvbkFkanVzdEdyaWQ6IChwYXJ0aWFsOiBQYXJ0aWFsPEdyaWRTdGF0ZT4sIGtpbmQ6ICdoZXJiJyB8ICd3YXRlcicgfCAnY2xpY2snKSA9PiB2b2lkO1xuICBvbkFjdGl2YXRlU3ByaW5rbGVyczogKCkgPT4gdm9pZDtcbiAgb25OZXh0TGV2ZWw6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSBhY3Rpb25zOiBIdWRBY3Rpb25zO1xuXG4gIHByaXZhdGUgdG9wQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1iYXInKSE7XG4gIHByaXZhdGUgcGxheUxheW91dCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwbGF5LWxheW91dCcpITtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB2aWN0b3J5T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWN0b3J5LW92ZXJsYXknKSE7XG5cbiAgcHJpdmF0ZSBidG5TdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXBsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5BY3RpdmF0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tYWN0aXZhdGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGh1ZExldmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sZXZlbCcpITtcbiAgcHJpdmF0ZSBodWRTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gIHByaXZhdGUgaHVkU3RhcnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0YXJzJykhO1xuICBwcml2YXRlIGh1ZFN0cmVha1BpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXN0cmVhay1waWxsJykhO1xuICBwcml2YXRlIGh1ZFN0cmVhayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RyZWFrJykhO1xuXG4gIHByaXZhdGUgb3JkZXJIZXJiVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnb3JkZXItaGVyYi10aXRsZScpITtcbiAgcHJpdmF0ZSBvcmRlclByb21wdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdvcmRlci1wcm9tcHQnKSE7XG4gIHByaXZhdGUgZXFWTnVtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VxLXZudW0nKSE7XG4gIHByaXZhdGUgZXFWRGVuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VxLXZkZW4nKSE7XG4gIHByaXZhdGUgZXFITnVtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VxLWhudW0nKSE7XG4gIHByaXZhdGUgZXFIRGVuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VxLWhkZW4nKSE7XG4gIHByaXZhdGUgZXFSTnVtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VxLXJudW0nKSE7XG4gIHByaXZhdGUgZXFSRGVuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2VxLXJkZW4nKSE7XG5cbiAgcHJpdmF0ZSBib3hWZXJ0aWNhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdib3gtdmVydGljYWwnKSE7XG4gIHByaXZhdGUgYm94SG9yaXpvbnRhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdib3gtaG9yaXpvbnRhbCcpITtcbiAgcHJpdmF0ZSBib3hQcmVkaWN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2JveC1wcmVkaWN0JykhO1xuXG4gIHByaXZhdGUgcmVhZFZGcmFjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlYWQtdmZyYWMnKSE7XG4gIHByaXZhdGUgcmVhZEhGcmFjID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlYWQtaGZyYWMnKSE7XG4gIHByaXZhdGUgdmFsVk51bSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtdm51bScpITtcbiAgcHJpdmF0ZSB2YWxWRGVuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC12ZGVuJykhO1xuICBwcml2YXRlIHZhbEhOdW0gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLWhudW0nKSE7XG4gIHByaXZhdGUgdmFsSERlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2YWwtaGRlbicpITtcbiAgcHJpdmF0ZSB2YWxQTnVtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZhbC1wbnVtJykhO1xuICBwcml2YXRlIHZhbFBEZW4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmFsLXBkZW4nKSE7XG5cbiAgcHJpdmF0ZSBmZWVkYmFja0Jhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdmZWVkYmFjay1iYW5uZXInKSE7XG5cbiAgcHJpdmF0ZSB2aWNTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aWMtc2NvcmUnKSE7XG4gIHByaXZhdGUgdmljU3RhcnMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljLXN0YXJzJykhO1xuICBwcml2YXRlIHZpY0Jlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljLWJlc3QnKSE7XG5cbiAgcHJpdmF0ZSBjdXJyZW50U2NyZWVuOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBncmlkOiBHcmlkU3RhdGUgPSB7XG4gICAgdkRlbjogMixcbiAgICB2TnVtOiAxLFxuICAgIGhEZW46IDIsXG4gICAgaE51bTogMSxcbiAgICBwcmVkTnVtOiAxLFxuICAgIHByZWREZW46IDRcbiAgfTtcblxuICBwcml2YXRlIGtleUhhbmRsZXI6IChlOiBLZXlib2FyZEV2ZW50KSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKGFjdGlvbnM6IEh1ZEFjdGlvbnMpIHtcbiAgICB0aGlzLmFjdGlvbnMgPSBhY3Rpb25zO1xuICAgIHRoaXMuYmluZEJ1dHRvbnMoKTtcblxuICAgIHRoaXMua2V5SGFuZGxlciA9IChlOiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAoZS5rZXkgPT09ICdtJyB8fCBlLmtleSA9PT0gJ00nKSB7XG4gICAgICAgIHRoaXMuYWN0aW9ucy5vblRvZ2dsZU11dGUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInIHx8IGUua2V5ID09PSAnICcpIHtcbiAgICAgICAgaWYgKHRoaXMuY3VycmVudFNjcmVlbiA9PT0gJ3RpdGxlJyAmJiAhdGhpcy5idG5TdGFydC5kaXNhYmxlZCkge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmFjdGlvbnMub25TdGFydCgpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuY3VycmVudFNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuYWN0aW9ucy5vbkFjdGl2YXRlU3ByaW5rbGVycygpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuY3VycmVudFNjcmVlbiA9PT0gJ2xldmVsX2NvbXBsZXRlJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmFjdGlvbnMub25OZXh0TGV2ZWwoKTtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLmN1cnJlbnRTY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgdGhpcy5hY3Rpb25zLm9uUmVwbGF5KCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9O1xuICAgIHdpbmRvdy5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgdGhpcy5rZXlIYW5kbGVyKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEJ1dHRvbnMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vblN0YXJ0KCkpO1xuICAgIHRoaXMuYnRuUmVwbGF5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5hY3Rpb25zLm9uUmVwbGF5KCkpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuYWN0aW9ucy5vblRvZ2dsZU11dGUoKSk7XG5cbiAgICB0aGlzLmJ0bkFjdGl2YXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuY3VycmVudFNjcmVlbiA9PT0gJ2xldmVsX2NvbXBsZXRlJykge1xuICAgICAgICB0aGlzLmFjdGlvbnMub25OZXh0TGV2ZWwoKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5jdXJyZW50U2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5hY3Rpb25zLm9uQWN0aXZhdGVTcHJpbmtsZXJzKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBWZXJ0aWNhbCBoZXJiIHBhcnRpdGlvbiBzdGVwcGVyc1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdm51bS1kZWMnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmFjdGlvbnMub25BZGp1c3RHcmlkKHsgdk51bTogTWF0aC5tYXgoMSwgdGhpcy5ncmlkLnZOdW0gLSAxKSB9LCAnaGVyYicpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdm51bS1pbmMnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmFjdGlvbnMub25BZGp1c3RHcmlkKHsgdk51bTogTWF0aC5taW4odGhpcy5ncmlkLnZEZW4sIHRoaXMuZ3JpZC52TnVtICsgMSkgfSwgJ2hlcmInKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXZkZW4tZGVjJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbmV4dERlbiA9IE1hdGgubWF4KDIsIHRoaXMuZ3JpZC52RGVuIC0gMSk7XG4gICAgICB0aGlzLmFjdGlvbnMub25BZGp1c3RHcmlkKHsgdkRlbjogbmV4dERlbiwgdk51bTogTWF0aC5taW4odGhpcy5ncmlkLnZOdW0sIG5leHREZW4pIH0sICdjbGljaycpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdmRlbi1pbmMnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBuZXh0RGVuID0gTWF0aC5taW4oOCwgdGhpcy5ncmlkLnZEZW4gKyAxKTtcbiAgICAgIHRoaXMuYWN0aW9ucy5vbkFkanVzdEdyaWQoeyB2RGVuOiBuZXh0RGVuIH0sICdjbGljaycpO1xuICAgIH0pO1xuXG4gICAgLy8gSG9yaXpvbnRhbCB3YXRlciBwYXJ0aXRpb24gc3RlcHBlcnNcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhudW0tZGVjJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uQWRqdXN0R3JpZCh7IGhOdW06IE1hdGgubWF4KDEsIHRoaXMuZ3JpZC5oTnVtIC0gMSkgfSwgJ3dhdGVyJyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1obnVtLWluYycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vbkFkanVzdEdyaWQoeyBoTnVtOiBNYXRoLm1pbih0aGlzLmdyaWQuaERlbiwgdGhpcy5ncmlkLmhOdW0gKyAxKSB9LCAnd2F0ZXInKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhkZW4tZGVjJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbmV4dERlbiA9IE1hdGgubWF4KDIsIHRoaXMuZ3JpZC5oRGVuIC0gMSk7XG4gICAgICB0aGlzLmFjdGlvbnMub25BZGp1c3RHcmlkKHsgaERlbjogbmV4dERlbiwgaE51bTogTWF0aC5taW4odGhpcy5ncmlkLmhOdW0sIG5leHREZW4pIH0sICdjbGljaycpO1xuICAgIH0pO1xuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4taGRlbi1pbmMnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBuZXh0RGVuID0gTWF0aC5taW4oOCwgdGhpcy5ncmlkLmhEZW4gKyAxKTtcbiAgICAgIHRoaXMuYWN0aW9ucy5vbkFkanVzdEdyaWQoeyBoRGVuOiBuZXh0RGVuIH0sICdjbGljaycpO1xuICAgIH0pO1xuXG4gICAgLy8gUHJlZGljdGVkIHByb2R1Y3QgZnJhY3Rpb24gc3RlcHBlcnNcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBudW0tZGVjJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uQWRqdXN0R3JpZCh7IHByZWROdW06IE1hdGgubWF4KDEsIHRoaXMuZ3JpZC5wcmVkTnVtIC0gMSkgfSwgJ2NsaWNrJyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wbnVtLWluYycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vbkFkanVzdEdyaWQoeyBwcmVkTnVtOiBNYXRoLm1pbig2NCwgdGhpcy5ncmlkLnByZWROdW0gKyAxKSB9LCAnY2xpY2snKTtcbiAgICB9KTtcbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXBkZW4tZGVjJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hY3Rpb25zLm9uQWRqdXN0R3JpZCh7IHByZWREZW46IE1hdGgubWF4KDEsIHRoaXMuZ3JpZC5wcmVkRGVuIC0gMSkgfSwgJ2NsaWNrJyk7XG4gICAgfSk7XG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wZGVuLWluYycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYWN0aW9ucy5vbkFkanVzdEdyaWQoeyBwcmVkRGVuOiBNYXRoLm1pbig2NCwgdGhpcy5ncmlkLnByZWREZW4gKyAxKSB9LCAnY2xpY2snKTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRSZWFkeSgpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gICAgdGhpcy5idG5NdXRlLnNldEF0dHJpYnV0ZSgnYXJpYS1sYWJlbCcsIG11dGVkID8gJ1VubXV0ZSBTb3VuZCcgOiAnTXV0ZSBTb3VuZCcpO1xuICB9XG5cbiAgcHVibGljIHJlbmRlcihwYXJhbXM6IHtcbiAgICBzY3JlZW46IFNjcmVlbk1vZGU7XG4gICAgbGV2ZWw6IExldmVsRGVmO1xuICAgIGxldmVsSW5kZXg6IG51bWJlcjtcbiAgICB0b3RhbExldmVsczogbnVtYmVyO1xuICAgIHNjb3JlOiBudW1iZXI7XG4gICAgc3RhcnM6IG51bWJlcjtcbiAgICBzdHJlYWs6IG51bWJlcjtcbiAgICBiZXN0U2NvcmU6IG51bWJlcjtcbiAgICBncmlkOiBHcmlkU3RhdGU7XG4gICAgbGFzdFZhbGlkYXRpb24/OiBWYWxpZGF0aW9uUmVzdWx0IHwgbnVsbDtcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMuY3VycmVudFNjcmVlbiA9IHBhcmFtcy5zY3JlZW47XG4gICAgdGhpcy5ncmlkID0geyAuLi5wYXJhbXMuZ3JpZCB9O1xuXG4gICAgLy8gVG9nZ2xlIG1ham9yIHNjcmVlbnNcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBwYXJhbXMuc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLnZpY3RvcnlPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHBhcmFtcy5zY3JlZW4gIT09ICdnYW1lb3ZlcicpO1xuICAgIGNvbnN0IGluUGxheSA9IHBhcmFtcy5zY3JlZW4gPT09ICdwbGF5aW5nJyB8fCBwYXJhbXMuc2NyZWVuID09PSAnbGV2ZWxfY29tcGxldGUnO1xuICAgIHRoaXMudG9wQmFyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpblBsYXkpO1xuICAgIHRoaXMucGxheUxheW91dC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaW5QbGF5KTtcblxuICAgIC8vIFRvcCBIVUQgc3RhdHNcbiAgICB0aGlzLmh1ZExldmVsLnRleHRDb250ZW50ID0gYCR7cGFyYW1zLmxldmVsSW5kZXggKyAxfSAvICR7cGFyYW1zLnRvdGFsTGV2ZWxzfWA7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhwYXJhbXMuc2NvcmUpO1xuICAgIHRoaXMuaHVkU3RhcnMudGV4dENvbnRlbnQgPSBgJHtwYXJhbXMuc3RhcnN9IFx1MjYwNWA7XG4gICAgaWYgKHBhcmFtcy5zdHJlYWsgPj0gMikge1xuICAgICAgdGhpcy5odWRTdHJlYWtQaWxsLnN0eWxlLmRpc3BsYXkgPSAnaW5saW5lLWZsZXgnO1xuICAgICAgdGhpcy5odWRTdHJlYWsudGV4dENvbnRlbnQgPSBgJHtwYXJhbXMuc3RyZWFrfVx1MDBEN2A7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkU3RyZWFrUGlsbC5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgIH1cblxuICAgIC8vIE9yZGVyIGNhcmRcbiAgICBjb25zdCBsdiA9IHBhcmFtcy5sZXZlbDtcbiAgICB0aGlzLm9yZGVySGVyYlRpdGxlLnRleHRDb250ZW50ID0gYFRyYXkgIyR7bHYuaWR9OiAke2x2LmhlcmJOYW1lfWA7XG4gICAgY29uc3QgdmVyYlRleHQgPSBsdi5wcm9tcHRWZXJiID09PSAnaGFydmVzdCcgPyAnaGFydmVzdCcgOiAnd2F0ZXInO1xuICAgIHRoaXMub3JkZXJQcm9tcHQuaW5uZXJIVE1MID0gYFBsYW50IDxzdHJvbmcgY2xhc3M9XCJoZXJiLWhsXCI+JHtsdi52TnVtfS8ke2x2LnZEZW59PC9zdHJvbmc+IG9mIHRoZSBiZWQgd2l0aCAke2x2LmhlcmJOYW1lfSwgdGhlbiAke3ZlcmJUZXh0fSA8c3Ryb25nIGNsYXNzPVwid2F0ZXItaGxcIj4ke2x2LmhOdW19LyR7bHYuaERlbn08L3N0cm9uZz4gb2YgdGhhdCBzZWN0aW9uLmA7XG5cbiAgICB0aGlzLmVxVk51bS50ZXh0Q29udGVudCA9IFN0cmluZyhsdi52TnVtKTtcbiAgICB0aGlzLmVxVkRlbi50ZXh0Q29udGVudCA9IFN0cmluZyhsdi52RGVuKTtcbiAgICB0aGlzLmVxSE51bS50ZXh0Q29udGVudCA9IFN0cmluZyhsdi5oTnVtKTtcbiAgICB0aGlzLmVxSERlbi50ZXh0Q29udGVudCA9IFN0cmluZyhsdi5oRGVuKTtcblxuICAgIGlmIChwYXJhbXMuc2NyZWVuID09PSAnbGV2ZWxfY29tcGxldGUnICYmIHBhcmFtcy5sYXN0VmFsaWRhdGlvbj8ub2spIHtcbiAgICAgIHRoaXMuZXFSTnVtLnRleHRDb250ZW50ID0gU3RyaW5nKHBhcmFtcy5sYXN0VmFsaWRhdGlvbi5leHBlY3RlZE51bSk7XG4gICAgICB0aGlzLmVxUkRlbi50ZXh0Q29udGVudCA9IFN0cmluZyhwYXJhbXMubGFzdFZhbGlkYXRpb24uZXhwZWN0ZWREZW4pO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmVxUk51bS50ZXh0Q29udGVudCA9IFN0cmluZyhwYXJhbXMuZ3JpZC5wcmVkTnVtKTtcbiAgICAgIHRoaXMuZXFSRGVuLnRleHRDb250ZW50ID0gU3RyaW5nKHBhcmFtcy5ncmlkLnByZWREZW4pO1xuICAgIH1cblxuICAgIC8vIFBhcnRpdGlvbiAmIHByZWRpY3Rpb24gcmVhZG91dHNcbiAgICB0aGlzLnJlYWRWRnJhYy50ZXh0Q29udGVudCA9IGAke3BhcmFtcy5ncmlkLnZOdW19LyR7cGFyYW1zLmdyaWQudkRlbn1gO1xuICAgIHRoaXMucmVhZEhGcmFjLnRleHRDb250ZW50ID0gYCR7cGFyYW1zLmdyaWQuaE51bX0vJHtwYXJhbXMuZ3JpZC5oRGVufWA7XG4gICAgdGhpcy52YWxWTnVtLnRleHRDb250ZW50ID0gU3RyaW5nKHBhcmFtcy5ncmlkLnZOdW0pO1xuICAgIHRoaXMudmFsVkRlbi50ZXh0Q29udGVudCA9IFN0cmluZyhwYXJhbXMuZ3JpZC52RGVuKTtcbiAgICB0aGlzLnZhbEhOdW0udGV4dENvbnRlbnQgPSBTdHJpbmcocGFyYW1zLmdyaWQuaE51bSk7XG4gICAgdGhpcy52YWxIRGVuLnRleHRDb250ZW50ID0gU3RyaW5nKHBhcmFtcy5ncmlkLmhEZW4pO1xuICAgIHRoaXMudmFsUE51bS50ZXh0Q29udGVudCA9IFN0cmluZyhwYXJhbXMuZ3JpZC5wcmVkTnVtKTtcbiAgICB0aGlzLnZhbFBEZW4udGV4dENvbnRlbnQgPSBTdHJpbmcocGFyYW1zLmdyaWQucHJlZERlbik7XG5cbiAgICAvLyBQcmltYXJ5IENUQSBidXR0b24gbW9kZVxuICAgIGlmIChwYXJhbXMuc2NyZWVuID09PSAnbGV2ZWxfY29tcGxldGUnKSB7XG4gICAgICBjb25zdCBpc0xhc3QgPSBwYXJhbXMubGV2ZWxJbmRleCA+PSBwYXJhbXMudG90YWxMZXZlbHMgLSAxO1xuICAgICAgdGhpcy5idG5BY3RpdmF0ZS50ZXh0Q29udGVudCA9IGlzTGFzdCA/ICdWaWV3IEhhcnZlc3QgU3VtbWFyeScgOiAnTmV4dCBTZWVkIFRyYXkgXHUyMTkyJztcbiAgICAgIHRoaXMuYnRuQWN0aXZhdGUuY2xhc3NMaXN0LmFkZCgnbmV4dC1idG4nKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idG5BY3RpdmF0ZS50ZXh0Q29udGVudCA9ICdBY3RpdmF0ZSBTcHJpbmtsZXJzJztcbiAgICAgIHRoaXMuYnRuQWN0aXZhdGUuY2xhc3NMaXN0LnJlbW92ZSgnbmV4dC1idG4nKTtcbiAgICB9XG5cbiAgICAvLyBGZWVkYmFjayAmIGhpZ2hsaWdodCBzdGF0ZVxuICAgIGNvbnN0IHZhbCA9IHBhcmFtcy5sYXN0VmFsaWRhdGlvbjtcbiAgICB0aGlzLmJveFZlcnRpY2FsLmNsYXNzTGlzdC50b2dnbGUoJ25lZWRzLWZpeCcsIEJvb2xlYW4odmFsICYmICF2YWwub2sgJiYgIXZhbC52ZXJ0aWNhbE9rKSk7XG4gICAgdGhpcy5ib3hIb3Jpem9udGFsLmNsYXNzTGlzdC50b2dnbGUoJ25lZWRzLWZpeCcsIEJvb2xlYW4odmFsICYmICF2YWwub2sgJiYgIXZhbC5ob3Jpem9udGFsT2spKTtcbiAgICB0aGlzLmJveFByZWRpY3QuY2xhc3NMaXN0LnRvZ2dsZShcbiAgICAgICduZWVkcy1maXgnLFxuICAgICAgQm9vbGVhbih2YWwgJiYgIXZhbC5vayAmJiB2YWwudmVydGljYWxPayAmJiB2YWwuaG9yaXpvbnRhbE9rICYmICF2YWwucHJvZHVjdE9rKVxuICAgICk7XG5cbiAgICB0aGlzLmZlZWRiYWNrQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ3dhcm4nLCAnc3VjY2VzcycpO1xuICAgIGlmICh2YWwpIHtcbiAgICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIudGV4dENvbnRlbnQgPSB2YWwubWVzc2FnZTtcbiAgICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NMaXN0LmFkZCh2YWwub2sgPyAnc3VjY2VzcycgOiAnd2FybicpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBpc1RvdWNoID0gd2luZG93Lm1hdGNoTWVkaWEoJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIudGV4dENvbnRlbnQgPSBpc1RvdWNoXG4gICAgICAgID8gJ1RhcCB0aGUgcmFpc2VkIGJlZCBvciB1c2UgKy9cdTIyMTIgdG8gc2xpY2UgJiBzaGFkZSEnXG4gICAgICAgIDogJ0NsaWNrL2RyYWcgdGhlIHJhaXNlZCBiZWQgb3IgdXNlICsvXHUyMjEyIHRvIHNsaWNlICYgc2hhZGUhJztcbiAgICB9XG5cbiAgICAvLyBWaWN0b3J5IHN0YXRzXG4gICAgaWYgKHBhcmFtcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIHRoaXMudmljU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcocGFyYW1zLnNjb3JlKTtcbiAgICAgIHRoaXMudmljU3RhcnMudGV4dENvbnRlbnQgPSBgJHtwYXJhbXMuc3RhcnN9IC8gJHtwYXJhbXMudG90YWxMZXZlbHMgKiAzfWA7XG4gICAgICB0aGlzLnZpY0Jlc3QudGV4dENvbnRlbnQgPSBTdHJpbmcocGFyYW1zLmJlc3RTY29yZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGRpc3Bvc2UoKTogdm9pZCB7XG4gICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLmtleUhhbmRsZXIpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQzREbkIsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxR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QUNWLFlBQVk7QUFBQSxNQUNaLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFlBQVk7QUFBQSxNQUNaLEtBQUs7QUFBQSxJQUNQO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osS0FBSztBQUFBLElBQ1A7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsTUFDWixLQUFLO0FBQUEsSUFDUDtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxNQUNOLFlBQVk7QUFBQSxNQUNaLEtBQUs7QUFBQSxJQUNQO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osS0FBSztBQUFBLElBQ1A7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsTUFDWixLQUFLO0FBQUEsSUFDUDtBQUFBLElBQ0E7QUFBQSxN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WUFBWSxLQUFLO0FBQUEsUUFDakIsbUJBQW1CLEtBQUs7QUFBQSxRQUN4QixrQkFBa0IsS0FBSztBQUFBLFFBQ3ZCLE9BQU8sS0FBSyxNQUFNLFFBQVE7QUFBQSxRQUMxQixNQUFNLEVBQUUsR0FBRyxLQUFLLEtBQUs7QUFBQSxRQUNyQixRQUFRO0FBQUEsVUFDTixVQUFVLEdBQUc7QUFBQSxVQUNiLE1BQU0sR0FBRztBQUFBLFVBQ1QsTUFBTSxHQUFHO0FBQUEsVUFDVCxNQUFNLEdBQUc7QUFBQSxVQUNULE1BQU0sR0FBRztBQUFBLFFBQ1g7QUFBQSxRQUNBLFFBQVE7QUFBQSxVQUNOLEdBQUcsS0FBSyxLQUFLO0FBQUEsVUFDYixHQUFHLEtBQUssS0FBSztBQUFBLFFBQ2Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsa0JBQXdCO0FBQzlCLFVBQUksT0FBTyxNQUFNO0FBQ2YsZUFBTyxLQUFLLFFBQVEsS0FBSyxrQkFBa0I7QUFBQSxNQUM3QztBQUFBLElBQ0Y7QUFBQSxJQUVRLHVCQUE2QjtBQUNuQyxhQUFPLE9BQU87QUFBQSxRQUNaLE9BQU8sS0FBSyxrQkFBa0I7QUFBQSxRQUM5QixLQUFLLENBQUMsWUFBb0I7QUFDeEIsZ0JBQU0sUUFBUSxLQUFLLElBQUksR0FBRyxLQUFLLE1BQU0sVUFBVSxFQUFFLENBQUM7QUFDbEQsZ0JBQU0sS0FBSyxVQUFVO0FBQ3JCLG1CQUFTLElBQUksR0FBRyxJQUFJLE9BQU8sS0FBSztBQUM5QixpQkFBSyxPQUFPLFdBQVcsRUFBRTtBQUFBLFVBQzNCO0FBQ0EsZUFBSyxnQkFBZ0I7QUFBQSxRQUN2QjtBQUFBLFFBQ0EsT0FBTyxNQUFNO0FBQ1gsZUFBSyxXQUFXLE1BQU0sTUFBTSxpQkFBaUI7QUFBQSxRQUMvQztBQUFBLFFBQ0EsUUFBUSxNQUFNO0FBQ1osZUFBSyxXQUFXLE1BQU0sT0FBTyxpQkFBaUI7QUFBQSxRQUNoRDtBQUFBLFFBQ0EsV0FBVyxNQUFNLEtBQUssVUFBVTtBQUFBLFFBQ2hDLFNBQVMsQ0FBQyxZQUFnQyxLQUFLLGdCQUFnQixTQUFTLE9BQU87QUFBQSxRQUMvRSxvQkFBb0IsTUFBTSxLQUFLLG1CQUFtQjtBQUFBLFFBQ2xELFdBQVcsTUFBTSxLQUFLLFVBQVU7QUFBQSxNQUNsQztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsTUFBTSxNQUFNLElBQUksZUFBZTtBQUMvQixPQUFLLElBQUksS0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
