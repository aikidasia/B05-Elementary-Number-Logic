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

  // ../tmp/pf-build-phaser-shim-aH2Opx/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-aH2Opx/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/TightropeScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/levels.ts
  var BALANCE_POLES = [
    {
      id: "golden",
      name: "Golden Pole",
      description: "A classic gilded carnival pole with warm lantern tips.",
      primaryColor: 16765286,
      glowColor: 16758531,
      tipColor: 16774084,
      cssGradient: "linear-gradient(90deg, #fff3c4, #ffd166, #ff9f1c, #ffd166, #fff3c4)",
      swatchHex: "#ffd166"
    },
    {
      id: "neon_star",
      name: "Neon Star Pole",
      description: "Crackling cyan starlight for fearless tightrope walkers!",
      primaryColor: 6087142,
      glowColor: 46296,
      tipColor: 14744575,
      cssGradient: "linear-gradient(90deg, #e0fbff, #5ce1e6, #0077b6, #5ce1e6, #e0fbff)",
      swatchHex: "#5ce1e6"
    },
    {
      id: "twin_flame",
      name: "Twin-Flame Pole",
      description: "Blazing ruby-and-ember flares at both ends of the wire!",
      primaryColor: 16735603,
      glowColor: 16752412,
      tipColor: 16770669,
      cssGradient: "linear-gradient(90deg, #ffe66d, #ff5d73, #c9184a, #ff5d73, #ffe66d)",
      swatchHex: "#ff5d73"
    },
    {
      id: "prism_arc",
      name: "Prism Arc Pole",
      description: "Shimmering rainbow-violet crystal arc for beyond-1 masters!",
      primaryColor: 13073919,
      glowColor: 3725718,
      tipColor: 16765286,
      cssGradient: "linear-gradient(90deg, #5ce1e6, #c77dff, #ff5d73, #ffd166, #38d996)",
      swatchHex: "#c77dff"
    },
    {
      id: "cosmic_ribbon",
      name: "Cosmic Ribbon Pole",
      description: "Legendary starlit grand-finale pole of the Canyon Carnival!",
      primaryColor: 3725718,
      glowColor: 16765286,
      tipColor: 16777215,
      cssGradient: "linear-gradient(90deg, #ffffff, #38d996, #ffd166, #5ce1e6, #ffffff)",
      swatchHex: "#38d996"
    }
  ];
  function getPoleById(id) {
    return BALANCE_POLES.find((p) => p.id === id) ?? BALANCE_POLES[0];
  }
  var CAMPAIGN_LEVELS = [
    // Act 1: 0 to 1 (Halves, Thirds, Fourths)
    { id: 1, numerator: 1, denominator: 2, maxWhole: 1, actTitle: "0 to 1 Wire" },
    { id: 2, numerator: 1, denominator: 3, maxWhole: 1, actTitle: "0 to 1 Wire" },
    { id: 3, numerator: 3, denominator: 4, maxWhole: 1, actTitle: "0 to 1 Wire", unlocksPoleId: "neon_star" },
    { id: 4, numerator: 2, denominator: 3, maxWhole: 1, actTitle: "0 to 1 Wire" },
    // Act 2: 0 to 1 (Fifths, Sixths, Eighths)
    { id: 5, numerator: 2, denominator: 5, maxWhole: 1, actTitle: "0 to 1 Wire" },
    { id: 6, numerator: 5, denominator: 6, maxWhole: 1, actTitle: "0 to 1 Wire", unlocksPoleId: "twin_flame" },
    { id: 7, numerator: 5, denominator: 8, maxWhole: 1, actTitle: "0 to 1 Wire" },
    { id: 8, numerator: 3, denominator: 5, maxWhole: 1, actTitle: "0 to 1 Wire" },
    // Act 3: Beyond 1 (0 to 2 Wire)
    { id: 9, numerator: 3, denominator: 2, maxWhole: 2, actTitle: "0 to 2 Wire (Beyond 1)" },
    { id: 10, numerator: 5, denominator: 4, maxWhole: 2, actTitle: "0 to 2 Wire (Beyond 1)", unlocksPoleId: "prism_arc" },
    { id: 11, numerator: 5, denominator: 3, maxWhole: 2, actTitle: "0 to 2 Wire (Beyond 1)" },
    { id: 12, numerator: 7, denominator: 4, maxWhole: 2, actTitle: "0 to 2 Wire (Beyond 1)", unlocksPoleId: "cosmic_ribbon" }
  ];
  function generateEndlessLevel(roundNumber) {
    const dens = [2, 3, 4, 5, 6, 8];
    const den = dens[(roundNumber * 5 + 3) % dens.length];
    const maxWhole = roundNumber % 3 === 0 ? 1 : 2;
    const minNum = maxWhole === 2 ? den + 1 : 1;
    const maxNum = maxWhole === 2 ? den * 2 - 1 : den - 1;
    const span = Math.max(1, maxNum - minNum + 1);
    const numerator = minNum + (roundNumber * 7 + 2) % span;
    return {
      id: roundNumber,
      numerator,
      denominator: den,
      maxWhole,
      actTitle: maxWhole === 2 ? "Encore: 0 to 2 Wire" : "Encore: 0 to 1 Wire"
    };
  }
  function getLevelDef(levelIndex) {
    if (levelIndex < CAMPAIGN_LEVELS.length) {
      return CAMPAIGN_LEVELS[levelIndex];
    }
    return generateEndlessLevel(levelIndex + 1);
  }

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
  function mirrorAutoSaveToLocalStorage(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      writeLocalStorage(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      for (const [k, v] of Object.entries(data)) {
        if (v !== void 0) writeLocalStorage(k, v);
      }
    }
  }
  async function persistAutoSaveResult(data, options) {
    if (data === void 0 || data === null) return;
    if (options.key) {
      await saveState(options.key, data);
    } else if (typeof data === "object" && !Array.isArray(data)) {
      await Promise.all(
        Object.entries(data).filter(([, v]) => v !== void 0).map(([k, v]) => saveState(k, v))
      );
    }
  }
  function registerAutoSave(callback, options = {}) {
    const storage = getPillowfort()?.storage;
    if (storage?.onAutoSave && !timedOutStorages.has(storage)) {
      return storage.onAutoSave(async (reason) => {
        const data = await callback(reason);
        if (timedOutStorages.has(storage)) {
          await persistAutoSaveResult(data, options);
          return void 0;
        }
        mirrorAutoSaveToLocalStorage(data, options);
        return data;
      }, options);
    }
    let disposed = false;
    const run = async (reason) => {
      if (disposed) return;
      try {
        const data = await callback(reason);
        await persistAutoSaveResult(data, options);
      } catch (error) {
        console.error("[web-kit] auto-save:", error);
      }
    };
    const abort = new AbortController();
    const listenerOpts = { signal: abort.signal };
    const doc = globalThis.document;
    const win = globalThis.window;
    doc?.addEventListener(
      "visibilitychange",
      () => {
        if (doc?.visibilityState === "hidden") void run("visibilitychange");
      },
      listenerOpts
    );
    win?.addEventListener("pagehide", () => void run("pagehide"), listenerOpts);
    const rawInterval = options.intervalMs ?? 1e4;
    let timer = null;
    if (Number.isFinite(rawInterval) && rawInterval > 0) {
      const clampedMs = Math.max(1e3, rawInterval);
      timer = setInterval(() => void run("interval"), clampedMs);
    }
    return () => {
      disposed = true;
      abort.abort();
      if (timer !== null) clearInterval(timer);
    };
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

  // src/systems/audio.ts
  var GameAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "fraction_tightrope_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/bgm_carnival.mp3",
        tick: "assets/audio/sfx_tick.wav",
        pegSlide: "assets/audio/sfx_peg_slide.wav",
        hammer: "assets/audio/sfx_hammer.wav",
        sagBoing: "assets/audio/sfx_sag_boing.wav",
        spotlight: "assets/audio/sfx_spotlight.wav",
        cheer: "assets/audio/sfx_cheer.wav",
        unlock: "assets/audio/sfx_unlock.wav",
        click: "assets/audio/sfx_ui_click.wav"
      });
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playTick(rate = 1) {
      this.mgr.playSfx("tick", { volume: 0.65, rate, minGapMs: 35 });
    }
    playPegSlide(rate = 1) {
      this.mgr.playSfx("pegSlide", { volume: 0.55, rate, minGapMs: 30 });
    }
    playHammer() {
      this.mgr.playSfx("hammer", { volume: 0.85 });
    }
    playSagBoing() {
      this.mgr.playSfx("sagBoing", { volume: 0.85 });
    }
    playSpotlight() {
      this.mgr.playSfx("spotlight", { volume: 0.78 });
    }
    playCheer() {
      this.mgr.playSfx("cheer", { volume: 0.8 });
    }
    playUnlock() {
      this.mgr.playSfx("unlock", { volume: 0.85 });
    }
    playClick() {
      this.mgr.playSfx("click", { volume: 0.5 });
    }
    toggleMute() {
      this.mgr.toggleMute();
      return this.mgr.isMuted();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // src/systems/storage.ts
  var SAVE_KEY = "fraction_tightrope_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestStreak: 0,
    highestLevel: 0,
    unlockedPoles: ["golden"],
    equippedPoleId: "golden"
  };
  var VALID_POLE_IDS = new Set(BALANCE_POLES.map((p) => p.id));
  async function loadProgress() {
    const raw = await loadState(SAVE_KEY, DEFAULT_SAVE);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_SAVE, unlockedPoles: [...DEFAULT_SAVE.unlockedPoles] };
    }
    const unlocked = Array.isArray(raw.unlockedPoles) ? Array.from(/* @__PURE__ */ new Set(["golden", ...raw.unlockedPoles.filter((id) => VALID_POLE_IDS.has(id))])) : ["golden"];
    const equipped = typeof raw.equippedPoleId === "string" && unlocked.includes(raw.equippedPoleId) ? raw.equippedPoleId : "golden";
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(0, Number(raw.bestStreak)) : 0,
      highestLevel: Number.isFinite(raw.highestLevel) ? Math.max(0, Number(raw.highestLevel)) : 0,
      unlockedPoles: unlocked,
      equippedPoleId: equipped
    };
  }
  async function saveProgress(data) {
    await saveState(SAVE_KEY, data);
  }
  function bindAutoSave(getSnapshot) {
    return registerAutoSave(() => ({ [SAVE_KEY]: getSnapshot() }), { intervalMs: 12e3 });
  }

  // src/ui/HudController.ts
  var HudController = class {
    titleOverlay;
    startBtn;
    uiRoot;
    levelEl;
    scoreEl;
    streakEl;
    spanTagEl;
    promptEl;
    targetNumEl;
    targetDenEl;
    poleBtn;
    poleSwatchEl;
    poleNameEl;
    muteBtn;
    feedbackEl;
    partDecBtn;
    partIncBtn;
    partValEl;
    pegDecBtn;
    pegIncBtn;
    pegValEl;
    pegHintEl;
    walkBtn;
    modalOverlay;
    modalKicker;
    modalTitle;
    modalPoleBar;
    modalBody;
    modalBtn;
    toastTimeout = null;
    constructor(callbacks) {
      this.titleOverlay = document.getElementById("title-overlay");
      this.startBtn = document.getElementById("start-btn");
      this.uiRoot = document.getElementById("ui-root");
      this.levelEl = document.getElementById("hud-level");
      this.scoreEl = document.getElementById("hud-score");
      this.streakEl = document.getElementById("hud-streak");
      this.spanTagEl = document.getElementById("hud-span-tag");
      this.promptEl = document.getElementById("hud-prompt");
      this.targetNumEl = document.getElementById("hud-target-num");
      this.targetDenEl = document.getElementById("hud-target-den");
      this.poleBtn = document.getElementById("pole-btn");
      this.poleSwatchEl = document.getElementById("pole-swatch");
      this.poleNameEl = document.getElementById("pole-name");
      this.muteBtn = document.getElementById("mute-btn");
      this.feedbackEl = document.getElementById("feedback-toast");
      this.partDecBtn = document.getElementById("part-dec");
      this.partIncBtn = document.getElementById("part-inc");
      this.partValEl = document.getElementById("part-val");
      this.pegDecBtn = document.getElementById("peg-dec");
      this.pegIncBtn = document.getElementById("peg-inc");
      this.pegValEl = document.getElementById("peg-val");
      this.pegHintEl = document.getElementById("peg-hint");
      this.walkBtn = document.getElementById("walk-btn");
      this.modalOverlay = document.getElementById("modal-overlay");
      this.modalKicker = document.getElementById("modal-kicker");
      this.modalTitle = document.getElementById("modal-title");
      this.modalPoleBar = document.getElementById("modal-pole-bar");
      this.modalBody = document.getElementById("modal-body");
      this.modalBtn = document.getElementById("modal-btn");
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
      this.pegHintEl.textContent = isTouch ? "Tap ticks or drag peg" : "Drag peg or arrow keys";
      this.startBtn.addEventListener("click", () => callbacks.onStart());
      this.partDecBtn.addEventListener("click", () => callbacks.onDecPart());
      this.partIncBtn.addEventListener("click", () => callbacks.onIncPart());
      this.pegDecBtn.addEventListener("click", () => callbacks.onDecPeg());
      this.pegIncBtn.addEventListener("click", () => callbacks.onIncPeg());
      this.walkBtn.addEventListener("click", () => callbacks.onWalk());
      this.poleBtn.addEventListener("click", () => callbacks.onCyclePole());
      this.muteBtn.addEventListener("click", () => callbacks.onToggleMute());
      this.modalBtn.addEventListener("click", () => callbacks.onModalContinue());
    }
    showTitle() {
      this.titleOverlay.classList.remove("hidden");
      this.uiRoot.classList.add("hidden");
      this.modalOverlay.classList.add("hidden");
    }
    showGameplay() {
      this.titleOverlay.classList.add("hidden");
      this.uiRoot.classList.remove("hidden");
    }
    updateStats(levelIndex, levelDef, score, streak, partitionsPerWhole, pegTick, phase) {
      const roundNum = levelIndex + 1;
      this.levelEl.textContent = roundNum <= CAMPAIGN_LEVELS.length ? `${roundNum} / ${CAMPAIGN_LEVELS.length}` : `Encore ${roundNum}`;
      this.scoreEl.textContent = String(score);
      this.streakEl.textContent = streak > 0 ? `${streak}x` : "0";
      this.spanTagEl.textContent = levelDef.actTitle;
      this.promptEl.textContent = levelDef.maxWhole === 2 ? "Split each whole & lock peg at" : "Split 0\u20131 & lock peg at";
      this.targetNumEl.textContent = String(levelDef.numerator);
      this.targetDenEl.textContent = String(levelDef.denominator);
      this.partValEl.textContent = String(partitionsPerWhole);
      this.pegValEl.textContent = `${pegTick}/${partitionsPerWhole}`;
      const locked = phase !== "setup";
      const maxTick = levelDef.maxWhole * partitionsPerWhole;
      this.partDecBtn.disabled = locked || partitionsPerWhole <= 1;
      this.partIncBtn.disabled = locked || partitionsPerWhole >= 8;
      this.pegDecBtn.disabled = locked || pegTick <= 0;
      this.pegIncBtn.disabled = locked || pegTick >= maxTick;
      this.walkBtn.disabled = locked;
      this.walkBtn.textContent = locked ? "On the Wire..." : "Hammer & Walk!";
    }
    updatePole(pole, unlockedCount) {
      this.poleSwatchEl.style.background = pole.swatchHex;
      this.poleNameEl.textContent = unlockedCount > 1 ? `${pole.name} (${unlockedCount})` : pole.name;
    }
    updateMute(muted) {
      this.muteBtn.textContent = muted ? "Muted" : "Sound On";
    }
    showToast(message, kind, durationMs = 4200) {
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
        this.toastTimeout = null;
      }
      this.feedbackEl.textContent = message;
      this.feedbackEl.classList.remove("hidden", "toast-info", "toast-error", "toast-success");
      this.feedbackEl.classList.add(`toast-${kind}`);
      if (durationMs > 0) {
        this.toastTimeout = window.setTimeout(() => {
          this.feedbackEl.classList.add("hidden");
          this.toastTimeout = null;
        }, durationMs);
      }
    }
    hideToast() {
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
        this.toastTimeout = null;
      }
      this.feedbackEl.classList.add("hidden");
    }
    showPoleUnlockModal(pole, isGrandFinale) {
      this.modalKicker.textContent = isGrandFinale ? "Grand Finale Complete!" : "New Trick Balance Pole Unlocked!";
      this.modalTitle.textContent = pole.name;
      this.modalPoleBar.style.background = pole.cssGradient;
      this.modalPoleBar.style.color = pole.swatchHex;
      this.modalPoleBar.classList.remove("hidden");
      this.modalBody.textContent = isGrandFinale ? `${pole.description} You conquered fractions on 0\u20131 and beyond 1! Keep playing Encore Rounds to push your high score!` : `${pole.description} Equipped automatically \u2014 tap the pole button anytime to switch styles.`;
      this.modalBtn.textContent = isGrandFinale ? "Play Encore Round" : "Next Round";
      this.modalOverlay.classList.remove("hidden");
    }
    hideModal() {
      this.modalOverlay.classList.add("hidden");
    }
    isModalOpen() {
      return !this.modalOverlay.classList.contains("hidden");
    }
  };

  // src/scenes/TightropeScene.ts
  var TightropeScene = class extends import_phaser.default.Scene {
    audio;
    hud;
    // Persistent save & run state
    saveData = { ...DEFAULT_SAVE, unlockedPoles: ["golden"] };
    unsubAutoSave = null;
    screen = "title";
    levelIndex = 0;
    levelDef = getLevelDef(0);
    score = 0;
    streak = 0;
    partitionsPerWhole = 1;
    pegTick = 0;
    phase = "setup";
    phaseTimer = 0;
    lastFeedback = "";
    pendingUnlockPoleId = null;
    // Layout geometry (computed on resize)
    viewW = 1280;
    viewH = 720;
    wireY = 410;
    wireLeftX = 210;
    wireRightX = 1070;
    wireSpan = 860;
    acrobatBaseScale = 0.42;
    // Rope physics & acrobat motion
    elapsed = 0;
    acrobatNormX = -0.06;
    // 0 = wireLeftX, 1 = wireRightX
    acrobatYOffset = 0;
    acrobatRot = 0;
    sagAmount = 0;
    sagTargetX = 0.5;
    sagVelocity = 0;
    bounceStartX = 0;
    bounceStartY = 0;
    spotlightAlpha = 0;
    spotlightX = 640;
    pegHammerDip = 0;
    pegPassedSpotlight = false;
    isDraggingPeg = false;
    // Display objects
    bgImage;
    starGfx;
    spotlightGfx;
    leftTower;
    rightTower;
    wireGfx;
    poleAuraGfx;
    fxGfx;
    postSprites = [];
    postLabels = [];
    tickLabels = [];
    pegSprite;
    pegLabel;
    acrobat;
    // Procedural ambient/VFX pools
    stars = [];
    confetti = [];
    sparks = [];
    // Keyboard listener cleanup
    keyHandler = null;
    resizeHandler = null;
    isPaused = false;
    constructor() {
      super({ key: "TightropeScene" });
    }
    preload() {
      this.load.image("canyon_sky", "assets/backgrounds/canyon_sky.png");
      this.load.image("platform_tower", "assets/sprites/platform_tower.png");
      this.load.image("safety_peg", "assets/sprites/safety_peg.png");
      this.load.image("number_post", "assets/sprites/number_post.png");
      this.load.image("acrobat_idle", "assets/sprites/acrobat.png");
      this.load.spritesheet("acrobat_walk", "assets/sprites/acrobat_walk_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("acrobat_celebrate", "assets/sprites/acrobat_celebrate_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("acrobat_wobble", "assets/sprites/acrobat_wobble_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      this.screen = "title";
      this.levelIndex = 0;
      this.levelDef = getLevelDef(0);
      this.score = 0;
      this.streak = 0;
      this.partitionsPerWhole = 1;
      this.pegTick = 0;
      this.phase = "setup";
      this.phaseTimer = 0;
      this.pendingUnlockPoleId = null;
      this.confetti = [];
      this.sparks = [];
      this.isDraggingPeg = false;
      this.audio = new GameAudio();
      void this.audio.preload();
      this.createAnimations();
      this.createStars();
      this.createDisplayObjects();
      this.setupHud();
      this.setupInput();
      this.layoutScene(this.scale.width, this.scale.height);
      this.resizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      void loadProgress().then((loaded) => {
        this.saveData = loaded;
        this.syncHud();
      });
      this.unsubAutoSave = bindAutoSave(() => this.saveData);
      this.registerGameHandle();
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = null;
        }
        if (this.keyHandler) {
          window.removeEventListener("keydown", this.keyHandler);
          this.keyHandler = null;
        }
        if (this.unsubAutoSave) {
          this.unsubAutoSave();
          this.unsubAutoSave = null;
        }
      });
      this.hud.showTitle();
      this.syncHud();
    }
    createAnimations() {
      if (!this.anims.exists("walk")) {
        this.anims.create({
          key: "walk",
          frames: this.anims.generateFrameNumbers("acrobat_walk", { start: 6, end: 21 }),
          frameRate: 12,
          repeat: -1
        });
      }
      if (!this.anims.exists("celebrate")) {
        this.anims.create({
          key: "celebrate",
          frames: this.anims.generateFrameNumbers("acrobat_celebrate", { start: 1, end: 21 }),
          frameRate: 12,
          repeat: 0
        });
      }
      if (!this.anims.exists("wobble")) {
        this.anims.create({
          key: "wobble",
          frames: this.anims.generateFrameNumbers("acrobat_wobble", { start: 4, end: 17 }),
          frameRate: 13,
          repeat: -1
        });
      }
    }
    createStars() {
      this.stars = [];
      for (let i = 0; i < 42; i++) {
        this.stars.push({
          nx: (i * 73 + 17) % 100 / 100,
          ny: (i * 41 + 9) % 48 / 100,
          radius: 1.1 + i % 3 * 0.7,
          phase: i * 0.9,
          speed: 1.2 + i % 4 * 0.55
        });
      }
    }
    createDisplayObjects() {
      this.bgImage = this.add.image(0, 0, "canyon_sky").setOrigin(0.5, 0.5).setDepth(0);
      this.starGfx = this.add.graphics().setDepth(1);
      this.spotlightGfx = this.add.graphics().setDepth(2);
      this.leftTower = this.add.image(0, 0, "platform_tower").setOrigin(0.5, 0.36).setDepth(4);
      this.rightTower = this.add.image(0, 0, "platform_tower").setOrigin(0.5, 0.36).setDepth(4);
      this.postSprites = [];
      this.postLabels = [];
      for (let i = 0; i < 3; i++) {
        const post = this.add.image(0, 0, "number_post").setOrigin(0.5, 0.32).setDepth(5);
        const label = this.add.text(0, 0, String(i), {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "26px",
          color: "#ffe89e",
          stroke: "#160b33",
          strokeThickness: 5
        }).setOrigin(0.5, 0.5).setDepth(6);
        this.postSprites.push(post);
        this.postLabels.push(label);
      }
      this.wireGfx = this.add.graphics().setDepth(7);
      this.pegSprite = this.add.image(0, 0, "safety_peg").setOrigin(0.5, 0.84).setDepth(9).setInteractive({ useHandCursor: true });
      this.pegLabel = this.add.text(0, 0, "0/1", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#fff8ea",
        backgroundColor: "#24124d",
        padding: { x: 8, y: 3 }
      }).setOrigin(0.5, 1).setDepth(10);
      this.poleAuraGfx = this.add.graphics().setDepth(11);
      this.acrobat = this.add.sprite(0, 0, "acrobat_idle").setOrigin(0.5, 0.99).setDepth(12);
      this.fxGfx = this.add.graphics().setDepth(15);
      this.tickLabels = [];
      for (let i = 0; i <= 16; i++) {
        const t = this.add.text(0, 0, "", {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "13px",
          color: "#d8cef7",
          stroke: "#140b2e",
          strokeThickness: 3
        }).setOrigin(0.5, 0).setDepth(8).setVisible(false);
        this.tickLabels.push(t);
      }
    }
    setupHud() {
      this.hud = new HudController({
        onStart: () => this.startGame(),
        onDecPart: () => this.adjustPartitions(-1),
        onIncPart: () => this.adjustPartitions(1),
        onDecPeg: () => this.adjustPeg(-1),
        onIncPeg: () => this.adjustPeg(1),
        onWalk: () => this.triggerWalk(),
        onCyclePole: () => this.cyclePole(),
        onToggleMute: () => {
          this.audio.unlockAndStartBgm();
          const muted = this.audio.toggleMute();
          this.hud.updateMute(muted);
        },
        onModalContinue: () => this.handleModalContinue()
      });
      this.hud.updateMute(this.audio.isMuted());
    }
    setupInput() {
      this.input.on("pointerdown", (pointer) => {
        this.audio.unlockAndStartBgm();
        if (this.screen !== "playing" || this.phase !== "setup" || this.hud.isModalOpen()) return;
        const distY = Math.abs(pointer.y - this.wireY);
        const withinX = pointer.x >= this.wireLeftX - 36 && pointer.x <= this.wireRightX + 36;
        if (distY <= 95 && withinX) {
          this.isDraggingPeg = true;
          this.snapPegToScreenX(pointer.x);
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isDraggingPeg || this.phase !== "setup") return;
        this.snapPegToScreenX(pointer.x);
      });
      this.input.on("pointerup", () => {
        this.isDraggingPeg = false;
      });
      this.keyHandler = (e) => {
        if (this.screen === "title") {
          if (e.code === "Space" || e.code === "Enter") {
            e.preventDefault();
            this.startGame();
          }
          return;
        }
        if (this.hud.isModalOpen()) {
          if (e.code === "Space" || e.code === "Enter") {
            e.preventDefault();
            this.handleModalContinue();
          }
          return;
        }
        if (e.code === "KeyM") {
          this.audio.unlockAndStartBgm();
          const muted = this.audio.toggleMute();
          this.hud.updateMute(muted);
          return;
        }
        if (this.phase !== "setup") return;
        if (e.code === "ArrowLeft" || e.code === "KeyA") {
          e.preventDefault();
          this.adjustPeg(-1);
        } else if (e.code === "ArrowRight" || e.code === "KeyD") {
          e.preventDefault();
          this.adjustPeg(1);
        } else if (e.code === "ArrowUp" || e.code === "Equal" || e.code === "KeyW") {
          e.preventDefault();
          this.adjustPartitions(1);
        } else if (e.code === "ArrowDown" || e.code === "Minus" || e.code === "KeyS") {
          e.preventDefault();
          this.adjustPartitions(-1);
        } else if (e.code === "Space" || e.code === "Enter") {
          e.preventDefault();
          this.triggerWalk();
        } else if (e.code === "KeyR") {
          e.preventDefault();
          this.setPegTick(0);
        }
      };
      window.addEventListener("keydown", this.keyHandler);
    }
    snapPegToScreenX(screenX) {
      const totalTicks = this.levelDef.maxWhole * this.partitionsPerWhole;
      const norm = import_phaser.default.Math.Clamp((screenX - this.wireLeftX) / Math.max(1, this.wireSpan), 0, 1);
      const nearest = Math.round(norm * totalTicks);
      if (nearest !== this.pegTick) {
        this.setPegTick(nearest);
      }
    }
    startGame() {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.screen = "playing";
      this.levelIndex = 0;
      this.score = 0;
      this.streak = 0;
      this.hud.showGameplay();
      this.loadLevel(0);
    }
    loadLevel(idx) {
      this.levelIndex = idx;
      this.levelDef = getLevelDef(idx);
      this.partitionsPerWhole = 1;
      this.pegTick = 0;
      this.phase = "setup";
      this.phaseTimer = 0;
      this.sagAmount = 0;
      this.sagVelocity = 0;
      this.spotlightAlpha = 0;
      this.pegHammerDip = 0;
      this.pegPassedSpotlight = false;
      this.acrobatNormX = -0.055;
      this.acrobatYOffset = 0;
      this.acrobatRot = 0;
      this.acrobat.stop();
      this.acrobat.setTexture("acrobat_idle");
      this.lastFeedback = "";
      this.hud.hideToast();
      if (idx === 0) {
        this.hud.showToast(
          "Step 1: Set Parts per Whole to match the bottom number. Step 2: Slide the peg to the top number!",
          "info",
          5500
        );
      } else if (this.levelDef.maxWhole === 2 && idx === 8) {
        this.hud.showToast(
          "Beyond 1! Now the wire runs from 0 to 2. Split EACH whole into equal parts!",
          "info",
          5500
        );
      }
      this.layoutScene(this.viewW, this.viewH);
      this.syncHud();
    }
    adjustPartitions(delta) {
      if (this.screen !== "playing" || this.phase !== "setup") return;
      this.audio.unlockAndStartBgm();
      const next = import_phaser.default.Math.Clamp(this.partitionsPerWhole + delta, 1, 8);
      if (next === this.partitionsPerWhole) return;
      this.setPartitions(next);
    }
    setPartitions(n) {
      const clamped = import_phaser.default.Math.Clamp(Math.round(n), 1, 8);
      const oldTotal = this.levelDef.maxWhole * this.partitionsPerWhole;
      const oldNorm = oldTotal > 0 ? this.pegTick / oldTotal : 0;
      this.partitionsPerWhole = clamped;
      const newTotal = this.levelDef.maxWhole * this.partitionsPerWhole;
      this.pegTick = import_phaser.default.Math.Clamp(Math.round(oldNorm * newTotal), 0, newTotal);
      this.audio.playTick(0.85 + clamped * 0.06);
      this.syncHud();
    }
    adjustPeg(delta) {
      if (this.screen !== "playing" || this.phase !== "setup") return;
      this.audio.unlockAndStartBgm();
      const maxTick = this.levelDef.maxWhole * this.partitionsPerWhole;
      const next = import_phaser.default.Math.Clamp(this.pegTick + delta, 0, maxTick);
      if (next === this.pegTick) return;
      this.setPegTick(next);
    }
    setPegTick(tick) {
      const maxTick = this.levelDef.maxWhole * this.partitionsPerWhole;
      const clamped = import_phaser.default.Math.Clamp(Math.round(tick), 0, maxTick);
      this.pegTick = clamped;
      this.audio.playPegSlide(0.9 + clamped / Math.max(1, maxTick) * 0.35);
      this.syncHud();
    }
    triggerWalk() {
      if (this.screen !== "playing" || this.phase !== "setup" || this.hud.isModalOpen()) return;
      this.audio.unlockAndStartBgm();
      this.hud.hideToast();
      this.phase = "hammering";
      this.phaseTimer = 0;
      this.pegHammerDip = 1;
      this.audio.playHammer();
      const pegX = this.getPegScreenX();
      this.spawnSparks(pegX, this.wireY, 16765286, 18);
      this.cameras.main.shake(120, 4e-3);
      this.syncHud();
    }
    cyclePole() {
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      const unlocked = this.saveData.unlockedPoles;
      if (unlocked.length <= 1) {
        this.hud.showToast("Complete Round 3 to unlock your first Trick Balance Pole!", "info", 3e3);
        return;
      }
      const idx = unlocked.indexOf(this.saveData.equippedPoleId);
      const nextId = unlocked[(idx + 1) % unlocked.length];
      this.saveData.equippedPoleId = nextId;
      void saveProgress(this.saveData);
      const pole = getPoleById(nextId);
      this.hud.showToast(`Equipped ${pole.name}!`, "info", 2200);
      this.syncHud();
    }
    handleModalContinue() {
      this.audio.playClick();
      this.hud.hideModal();
      this.pendingUnlockPoleId = null;
      this.loadLevel(this.levelIndex + 1);
    }
    evaluatePlacement() {
      const { numerator: targetNum, denominator: targetDen } = this.levelDef;
      const parts = this.partitionsPerWhole;
      const peg = this.pegTick;
      if (parts === targetDen && peg === targetNum) {
        return {
          ok: true,
          feedback: `Bullseye! ${targetNum}/${targetDen} locked tight on the wire!`
        };
      }
      const isEquivalentSpot = peg * targetDen === targetNum * parts && parts !== targetDen;
      if (isEquivalentSpot) {
        return {
          ok: false,
          feedback: `Same spot as ${targetNum}/${targetDen}, but split each whole into ${targetDen} equal parts first!`
        };
      }
      if (parts !== targetDen) {
        return {
          ok: false,
          feedback: `Each whole needs ${targetDen} equal parts (bottom number = ${targetDen}). You have ${parts}!`
        };
      }
      return {
        ok: false,
        feedback: `Great ${targetDen} equal parts! Now slide the peg to tick ${targetNum} from 0 (yours is at ${peg}/${targetDen}).`
      };
    }
    getPegNormX() {
      const totalTicks = this.levelDef.maxWhole * this.partitionsPerWhole;
      return totalTicks > 0 ? this.pegTick / totalTicks : 0;
    }
    getPegScreenX() {
      return this.wireLeftX + this.getPegNormX() * this.wireSpan;
    }
    getWireYAtNorm(normX) {
      if (this.sagAmount <= 1e-3) return this.wireY;
      const clamped = import_phaser.default.Math.Clamp(normX, 0, 1);
      const peak = import_phaser.default.Math.Clamp(this.sagTargetX, 0.08, 0.92);
      const t = clamped <= peak ? clamped / peak : (1 - clamped) / (1 - peak);
      const curve = Math.sin(t * Math.PI * 0.5);
      return this.wireY + this.sagAmount * curve * curve;
    }
    layoutScene(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(240, h);
      const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024);
      this.bgImage.setPosition(this.viewW * 0.5, this.viewH * 0.5).setScale(bgScale);
      const isShort = this.viewH < 460;
      this.wireY = this.viewH * (isShort ? 0.54 : 0.57);
      const sideMargin = Math.max(76, Math.min(180, this.viewW * 0.145));
      this.wireLeftX = sideMargin;
      this.wireRightX = this.viewW - sideMargin;
      this.wireSpan = Math.max(200, this.wireRightX - this.wireLeftX);
      const towerScale = import_phaser.default.Math.Clamp(this.viewH / 880, 0.38, 0.72);
      this.leftTower.setPosition(this.wireLeftX - 46 * towerScale, this.wireY + 6).setScale(towerScale);
      this.rightTower.setPosition(this.wireRightX + 46 * towerScale, this.wireY + 6).setScale(towerScale);
      const postScale = import_phaser.default.Math.Clamp(this.viewH / 1650, 0.2, 0.4);
      const maxW = this.levelDef.maxWhole;
      for (let i = 0; i < 3; i++) {
        const visible = i <= maxW;
        this.postSprites[i].setVisible(visible);
        this.postLabels[i].setVisible(visible);
        if (visible) {
          const px = this.wireLeftX + i / maxW * this.wireSpan;
          const py = this.wireY + 14;
          this.postSprites[i].setPosition(px, py).setScale(postScale);
          const labelY = py + 132 * postScale;
          this.postLabels[i].setPosition(px, labelY).setFontSize(Math.round(Math.max(16, 62 * postScale)));
        }
      }
      const pegScale = import_phaser.default.Math.Clamp(this.viewH / 1800, 0.2, 0.36);
      this.pegSprite.setScale(pegScale);
      const targetAcrobatHeight = import_phaser.default.Math.Clamp(this.viewH * 0.24, 92, 168);
      this.acrobatBaseScale = targetAcrobatHeight / 366;
      this.acrobat.setScale(this.acrobatBaseScale);
    }
    update(_time, delta) {
      if (this.isPaused) return;
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      if (this.screen === "title") {
        this.acrobatNormX = 0.5 + Math.sin(this.elapsed * 0.55) * 0.22;
        this.acrobat.setFlipX(Math.cos(this.elapsed * 0.55) < 0);
        if (this.acrobat.anims.currentAnim?.key !== "walk") {
          this.acrobat.play("walk", true);
        }
      } else {
        this.acrobat.setFlipX(false);
        this.updateGameplayPhase(dt);
      }
      if (this.pegHammerDip > 0) {
        this.pegHammerDip = Math.max(0, this.pegHammerDip - dt * 4.5);
      }
      if (this.phase !== "celebrating" && this.phase !== "walking_success" && this.spotlightAlpha > 0) {
        this.spotlightAlpha = Math.max(0, this.spotlightAlpha - dt * 2.2);
      }
      this.updateParticles(dt);
      this.renderDynamicVisuals();
    }
    updateGameplayPhase(dt) {
      this.phaseTimer += dt;
      if (this.phase === "setup") {
        this.acrobatNormX = -0.055;
        this.acrobatYOffset = 0;
        this.acrobatRot = 0;
        this.sagAmount = import_phaser.default.Math.Linear(this.sagAmount, 0, Math.min(1, dt * 8));
        return;
      }
      if (this.phase === "hammering") {
        if (this.phaseTimer >= 0.34) {
          const result = this.evaluatePlacement();
          this.lastFeedback = result.feedback;
          this.phaseTimer = 0;
          if (result.ok) {
            this.phase = "walking_success";
            this.pegPassedSpotlight = false;
            this.acrobat.play("walk", true);
          } else {
            this.phase = "walking_fail";
            this.acrobat.play("walk", true);
          }
          this.syncHud();
        }
        return;
      }
      if (this.phase === "walking_success") {
        const speed = 0.42;
        this.acrobatNormX += speed * dt;
        const pegNorm = this.getPegNormX();
        if (!this.pegPassedSpotlight && this.acrobatNormX >= pegNorm) {
          this.pegPassedSpotlight = true;
          this.spotlightX = this.getPegScreenX();
          this.spotlightAlpha = 1;
          this.audio.playSpotlight();
          this.spawnSparks(this.spotlightX, this.wireY, 3725718, 26);
          this.hud.showToast(this.lastFeedback, "success", 3200);
        }
        if (this.acrobatNormX >= 1.055) {
          this.acrobatNormX = 1.055;
          this.phase = "celebrating";
          this.phaseTimer = 0;
          this.spotlightX = this.wireRightX + 20;
          this.spotlightAlpha = 1;
          this.acrobat.play("celebrate", true);
          this.audio.playCheer();
          this.spawnConfetti(this.wireRightX, this.wireY - 80, 48);
          this.streak += 1;
          const points = 100 + Math.min(5, this.streak - 1) * 25 + (this.levelDef.maxWhole === 2 ? 50 : 0);
          this.score += points;
          this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
          this.saveData.bestStreak = Math.max(this.saveData.bestStreak, this.streak);
          this.saveData.highestLevel = Math.max(this.saveData.highestLevel, this.levelIndex + 1);
          if (this.levelDef.unlocksPoleId && !this.saveData.unlockedPoles.includes(this.levelDef.unlocksPoleId)) {
            this.saveData.unlockedPoles.push(this.levelDef.unlocksPoleId);
            this.saveData.equippedPoleId = this.levelDef.unlocksPoleId;
            this.pendingUnlockPoleId = this.levelDef.unlocksPoleId;
          }
          void saveProgress(this.saveData);
          this.syncHud();
        }
        return;
      }
      if (this.phase === "celebrating") {
        if (this.phaseTimer >= 1.75) {
          if (this.pendingUnlockPoleId) {
            const pole = getPoleById(this.pendingUnlockPoleId);
            const isFinale = this.levelIndex === CAMPAIGN_LEVELS.length - 1;
            this.audio.playUnlock();
            this.hud.showPoleUnlockModal(pole, isFinale);
            this.pendingUnlockPoleId = null;
          } else if (!this.hud.isModalOpen()) {
            this.loadLevel(this.levelIndex + 1);
          }
        }
        return;
      }
      if (this.phase === "walking_fail") {
        const targetFailNorm = import_phaser.default.Math.Clamp(Math.max(0.24, this.getPegNormX()), 0.24, 0.85);
        this.acrobatNormX += 0.38 * dt;
        this.sagTargetX = import_phaser.default.Math.Clamp(this.acrobatNormX, 0.1, 0.9);
        const progress = import_phaser.default.Math.Clamp(this.acrobatNormX / targetFailNorm, 0, 1);
        this.sagAmount = progress * 46;
        if (this.acrobatNormX >= targetFailNorm) {
          this.phase = "bouncing";
          this.phaseTimer = 0;
          this.sagAmount = 96;
          this.sagVelocity = 0;
          this.bounceStartX = this.acrobatNormX;
          this.bounceStartY = this.getWireYAtNorm(this.acrobatNormX) - this.wireY;
          this.streak = 0;
          this.acrobat.play("wobble", true);
          this.audio.playSagBoing();
          this.cameras.main.shake(180, 6e-3);
          this.hud.showToast(this.lastFeedback, "error", 6200);
          this.syncHud();
        }
        return;
      }
      if (this.phase === "bouncing") {
        const duration = 0.85;
        const t = import_phaser.default.Math.Clamp(this.phaseTimer / duration, 0, 1);
        const springForce = -this.sagAmount * 48 - this.sagVelocity * 5.2;
        this.sagVelocity += springForce * dt;
        this.sagAmount += this.sagVelocity * dt;
        this.acrobatNormX = import_phaser.default.Math.Linear(this.bounceStartX, -0.055, t);
        const arcLift = Math.sin(t * Math.PI) * 110;
        const baseOffset = import_phaser.default.Math.Linear(this.bounceStartY, 0, t);
        this.acrobatYOffset = baseOffset - arcLift;
        this.acrobatRot = Math.sin(t * Math.PI * 3) * 0.22 * (1 - t);
        if (t >= 1) {
          this.phase = "setup";
          this.phaseTimer = 0;
          this.acrobatNormX = -0.055;
          this.acrobatYOffset = 0;
          this.acrobatRot = 0;
          this.sagAmount = 0;
          this.sagVelocity = 0;
          this.acrobat.stop();
          this.acrobat.setTexture("acrobat_idle");
          this.syncHud();
        }
      }
    }
    spawnSparks(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const angle = Math.PI * 2 * i / count + (Math.random() - 0.5) * 0.35;
        const speed = 75 + Math.random() * 170;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 40,
          color,
          radius: 2.5 + Math.random() * 3.5,
          life: 0,
          maxLife: 0.45 + Math.random() * 0.35
        });
      }
    }
    spawnConfetti(x, y, count) {
      const palette = [16765286, 6087142, 16735603, 3725718, 13073919, 16777215];
      for (let i = 0; i < count; i++) {
        const angle = -Math.PI * 0.5 + (Math.random() - 0.5) * 1.9;
        const speed = 130 + Math.random() * 240;
        this.confetti.push({
          x: x + (Math.random() - 0.5) * 80,
          y,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          color: palette[i % palette.length],
          size: 5 + Math.random() * 5,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 9,
          life: 0,
          maxLife: 1.4 + Math.random() * 0.8
        });
      }
    }
    updateParticles(dt) {
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life += dt;
        if (s.life >= s.maxLife) {
          this.sparks.splice(i, 1);
          continue;
        }
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        s.vy += 260 * dt;
      }
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.life += dt;
        if (c.life >= c.maxLife) {
          this.confetti.splice(i, 1);
          continue;
        }
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vy += 290 * dt;
        c.vx *= 0.99;
        c.rot += c.vrot * dt;
      }
    }
    renderDynamicVisuals() {
      this.starGfx.clear();
      for (const s of this.stars) {
        const alpha = 0.35 + 0.65 * (0.5 + 0.5 * Math.sin(this.elapsed * s.speed + s.phase));
        this.starGfx.fillStyle(16774870, alpha);
        this.starGfx.fillCircle(s.nx * this.viewW, s.ny * this.viewH, s.radius);
      }
      this.spotlightGfx.clear();
      if (this.spotlightAlpha > 0.01) {
        const topX = this.spotlightX - 40;
        const spread = 95;
        this.spotlightGfx.fillStyle(16774064, 0.22 * this.spotlightAlpha);
        this.spotlightGfx.fillTriangle(
          topX,
          0,
          this.spotlightX - spread,
          this.wireY + 60,
          this.spotlightX + spread,
          this.wireY + 60
        );
        this.spotlightGfx.fillStyle(16777215, 0.14 * this.spotlightAlpha);
        this.spotlightGfx.fillTriangle(
          topX,
          0,
          this.spotlightX - spread * 0.45,
          this.wireY + 60,
          this.spotlightX + spread * 0.45,
          this.wireY + 60
        );
      }
      this.wireGfx.clear();
      const isPlaying = this.screen === "playing";
      const totalTicks = this.levelDef.maxWhole * this.partitionsPerWhole;
      const pegNorm = this.getPegNormX();
      if (isPlaying && this.partitionsPerWhole > 1) {
        for (let i = 0; i < totalTicks; i++) {
          const x1 = this.wireLeftX + i / totalTicks * this.wireSpan;
          const x2 = this.wireLeftX + (i + 1) / totalTicks * this.wireSpan;
          const midX = (x1 + x2) * 0.5;
          const isCounted = i < this.pegTick;
          const arcDepth = Math.min(28, (x2 - x1) * 0.28);
          this.wireGfx.lineStyle(
            isCounted ? 3.5 : 2,
            isCounted ? 6087142 : 10193369,
            isCounted ? 0.92 : 0.42
          );
          this.wireGfx.beginPath();
          const steps = 10;
          for (let s = 0; s <= steps; s++) {
            const u = s / steps;
            const ax = import_phaser.default.Math.Linear(x1, x2, u);
            const ay = this.getWireYAtNorm((ax - this.wireLeftX) / this.wireSpan) + Math.sin(u * Math.PI) * arcDepth + 8;
            if (s === 0) this.wireGfx.moveTo(ax, ay);
            else this.wireGfx.lineTo(ax, ay);
          }
          this.wireGfx.strokePath();
          if (isCounted) {
            this.wireGfx.fillStyle(6087142, 0.95);
            this.wireGfx.fillCircle(midX, this.getWireYAtNorm((midX - this.wireLeftX) / this.wireSpan) + arcDepth + 8, 3);
          }
        }
      }
      const segments = 48;
      const ropeGlowColor = this.phase === "bouncing" || this.phase === "walking_fail" ? 16735603 : 16765286;
      this.wireGfx.lineStyle(12, ropeGlowColor, 0.22);
      this.strokeRope(segments);
      this.wireGfx.lineStyle(6, ropeGlowColor, 0.65);
      this.strokeRope(segments);
      this.wireGfx.lineStyle(2.5, 16775388, 1);
      this.strokeRope(segments);
      for (let i = 0; i < this.tickLabels.length; i++) {
        this.tickLabels[i].setVisible(false);
      }
      if (isPlaying) {
        for (let k = 0; k <= totalTicks; k++) {
          const norm = k / totalTicks;
          const tx = this.wireLeftX + norm * this.wireSpan;
          const ty = this.getWireYAtNorm(norm);
          const isWhole = k % this.partitionsPerWhole === 0;
          const isPeg = k === this.pegTick;
          const tickHalfH = isWhole ? 16 : 11;
          this.wireGfx.lineStyle(
            isWhole ? 4 : isPeg ? 3.5 : 2.5,
            isPeg ? 6087142 : isWhole ? 16765286 : 15327999,
            1
          );
          this.wireGfx.lineBetween(tx, ty - tickHalfH, tx, ty + tickHalfH);
          this.wireGfx.fillStyle(isPeg ? 6087142 : isWhole ? 16774084 : 13156328, 1);
          this.wireGfx.fillCircle(tx, ty, isWhole ? 5 : isPeg ? 5.5 : 3.5);
          if (!isWhole && k < this.tickLabels.length && totalTicks <= 12) {
            this.tickLabels[k].setText(`${k}/${this.partitionsPerWhole}`).setPosition(tx, ty + 20).setVisible(true);
          }
        }
      }
      const pegVisible = isPlaying;
      this.pegSprite.setVisible(pegVisible);
      this.pegLabel.setVisible(pegVisible);
      if (pegVisible) {
        const pegX = this.wireLeftX + pegNorm * this.wireSpan;
        const pegY = this.getWireYAtNorm(pegNorm) + this.pegHammerDip * 8;
        this.pegSprite.setPosition(pegX, pegY + 6);
        this.pegLabel.setText(`${this.pegTick}/${this.partitionsPerWhole}`).setPosition(pegX, pegY - this.pegSprite.displayHeight * 0.92);
        if (this.phase === "walking_success" && this.pegPassedSpotlight) {
          this.pegSprite.setTint(8454107);
        } else if (this.phase === "bouncing") {
          this.pegSprite.setTint(16748451);
        } else {
          this.pegSprite.clearTint();
        }
      }
      const acroX = this.wireLeftX + this.acrobatNormX * this.wireSpan;
      const acroBaseY = this.acrobatNormX < 0 || this.acrobatNormX > 1 ? this.wireY : this.getWireYAtNorm(this.acrobatNormX);
      const acroY = acroBaseY + this.acrobatYOffset;
      this.acrobat.setPosition(acroX, acroY).setRotation(this.acrobatRot);
      const pole = getPoleById(this.saveData.equippedPoleId);
      this.poleAuraGfx.clear();
      const pulse = 0.7 + 0.3 * Math.sin(this.elapsed * 5.5);
      if (pole.id !== "golden") {
        const auraY = acroY - this.acrobat.displayHeight * 0.45;
        this.poleAuraGfx.fillStyle(pole.glowColor, 0.14 * pulse);
        this.poleAuraGfx.fillCircle(acroX, auraY, this.acrobat.displayWidth * 0.36);
        this.poleAuraGfx.lineStyle(2, pole.primaryColor, 0.35 * pulse);
        this.poleAuraGfx.strokeCircle(acroX, auraY, this.acrobat.displayWidth * (0.28 + 0.04 * pulse));
      }
      this.fxGfx.clear();
      for (const s of this.sparks) {
        const a = 1 - s.life / s.maxLife;
        this.fxGfx.fillStyle(s.color, a);
        this.fxGfx.fillCircle(s.x, s.y, s.radius * a);
      }
      for (const c of this.confetti) {
        const a = Math.min(1, (1 - c.life / c.maxLife) * 1.5);
        this.fxGfx.fillStyle(c.color, a);
        this.fxGfx.fillRect(c.x - c.size * 0.5, c.y - c.size * 0.3, c.size, c.size * 0.6);
      }
    }
    strokeRope(segments) {
      this.wireGfx.beginPath();
      for (let i = 0; i <= segments; i++) {
        const u = i / segments;
        const x = this.wireLeftX + u * this.wireSpan;
        const y = this.getWireYAtNorm(u);
        if (i === 0) this.wireGfx.moveTo(x, y);
        else this.wireGfx.lineTo(x, y);
      }
      this.wireGfx.strokePath();
    }
    syncHud() {
      this.hud.updateStats(
        this.levelIndex,
        this.levelDef,
        this.score,
        this.streak,
        this.partitionsPerWhole,
        this.pegTick,
        this.phase
      );
      const pole = getPoleById(this.saveData.equippedPoleId);
      this.hud.updatePole(pole, this.saveData.unlockedPoles.length);
    }
    registerGameHandle() {
      const self = this;
      window.game = {
        get state() {
          return {
            screen: self.screen,
            score: self.score,
            streak: self.streak,
            level: self.levelIndex + 1,
            maxWhole: self.levelDef.maxWhole,
            target: {
              numerator: self.levelDef.numerator,
              denominator: self.levelDef.denominator
            },
            partitionsPerWhole: self.partitionsPerWhole,
            pegTick: self.pegTick,
            phase: self.phase,
            equippedPole: self.saveData.equippedPoleId,
            unlockedPoles: [...self.saveData.unlockedPoles],
            lives: 3,
            player: {
              x: Math.round(self.acrobat?.x ?? 0),
              y: Math.round(self.acrobat?.y ?? 0)
            },
            lastFeedback: self.lastFeedback
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(dt);
          }
        },
        pause() {
          self.isPaused = true;
        },
        resume() {
          self.isPaused = false;
        },
        setPartitions(n) {
          self.setPartitions(n);
        },
        setPegTick(tick) {
          self.setPegTick(tick);
        },
        triggerWalk() {
          self.triggerWalk();
        },
        startGame() {
          self.startGame();
        },
        nextLevel() {
          self.loadLevel(self.levelIndex + 1);
        }
      };
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#120c29",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [TightropeScene]
    };
    const game = new import_phaser2.default.Game(config);
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWFIMk9weC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvVGlnaHRyb3BlU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvbGV2ZWxzLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9zdG9yYWdlLnRzIiwgIi4uL3NyYy91aS9IdWRDb250cm9sbGVyLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFRpZ2h0cm9wZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvVGlnaHRyb3BlU2NlbmUnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBFbnN1cmUgbG9jYWwgT0ZMIGZvbnRzIGFyZSByZWFkeSBiZWZvcmUgUGhhc2VyIHJlbmRlcnMgY2FudmFzIHRleHRcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbGJhY2sgY2xlYW5seSBpZiBmb250IEFQSSByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzEyMGMyOScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgfSxcbiAgICBzY2VuZTogW1RpZ2h0cm9wZVNjZW5lXSxcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgLy8gR3VhcmQgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgdHlwZSB7IEdhbWVTY3JlZW4sIExldmVsRGVmLCBSb3VuZFBoYXNlLCBTYXZlRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IEJBTEFOQ0VfUE9MRVMsIENBTVBBSUdOX0xFVkVMUywgZ2V0TGV2ZWxEZWYsIGdldFBvbGVCeUlkIH0gZnJvbSAnLi4vZGF0YS9sZXZlbHMnO1xuaW1wb3J0IHsgR2FtZUF1ZGlvIH0gZnJvbSAnLi4vc3lzdGVtcy9hdWRpbyc7XG5pbXBvcnQgeyBiaW5kQXV0b1NhdmUsIERFRkFVTFRfU0FWRSwgbG9hZFByb2dyZXNzLCBzYXZlUHJvZ3Jlc3MgfSBmcm9tICcuLi9zeXN0ZW1zL3N0b3JhZ2UnO1xuaW1wb3J0IHsgSHVkQ29udHJvbGxlciB9IGZyb20gJy4uL3VpL0h1ZENvbnRyb2xsZXInO1xuXG5pbnRlcmZhY2UgU3RhclBvaW50IHtcbiAgbng6IG51bWJlcjtcbiAgbnk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIHNwZWVkOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBDb25mZXR0aVBpZWNlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHNpemU6IG51bWJlcjtcbiAgcm90OiBudW1iZXI7XG4gIHZyb3Q6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTcGFya1BpZWNlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFRpZ2h0cm9wZVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBhdWRpbyE6IEdhbWVBdWRpbztcbiAgcHJpdmF0ZSBodWQhOiBIdWRDb250cm9sbGVyO1xuXG4gIC8vIFBlcnNpc3RlbnQgc2F2ZSAmIHJ1biBzdGF0ZVxuICBwcml2YXRlIHNhdmVEYXRhOiBTYXZlRGF0YSA9IHsgLi4uREVGQVVMVF9TQVZFLCB1bmxvY2tlZFBvbGVzOiBbJ2dvbGRlbiddIH07XG4gIHByaXZhdGUgdW5zdWJBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBsZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBsZXZlbERlZjogTGV2ZWxEZWYgPSBnZXRMZXZlbERlZigwKTtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBwYXJ0aXRpb25zUGVyV2hvbGUgPSAxO1xuICBwcml2YXRlIHBlZ1RpY2sgPSAwO1xuICBwcml2YXRlIHBoYXNlOiBSb3VuZFBoYXNlID0gJ3NldHVwJztcbiAgcHJpdmF0ZSBwaGFzZVRpbWVyID0gMDtcbiAgcHJpdmF0ZSBsYXN0RmVlZGJhY2sgPSAnJztcbiAgcHJpdmF0ZSBwZW5kaW5nVW5sb2NrUG9sZUlkOiBzdHJpbmcgfCBudWxsID0gbnVsbDtcblxuICAvLyBMYXlvdXQgZ2VvbWV0cnkgKGNvbXB1dGVkIG9uIHJlc2l6ZSlcbiAgcHJpdmF0ZSB2aWV3VyA9IDEyODA7XG4gIHByaXZhdGUgdmlld0ggPSA3MjA7XG4gIHByaXZhdGUgd2lyZVkgPSA0MTA7XG4gIHByaXZhdGUgd2lyZUxlZnRYID0gMjEwO1xuICBwcml2YXRlIHdpcmVSaWdodFggPSAxMDcwO1xuICBwcml2YXRlIHdpcmVTcGFuID0gODYwO1xuICBwcml2YXRlIGFjcm9iYXRCYXNlU2NhbGUgPSAwLjQyO1xuXG4gIC8vIFJvcGUgcGh5c2ljcyAmIGFjcm9iYXQgbW90aW9uXG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG4gIHByaXZhdGUgYWNyb2JhdE5vcm1YID0gLTAuMDY7IC8vIDAgPSB3aXJlTGVmdFgsIDEgPSB3aXJlUmlnaHRYXG4gIHByaXZhdGUgYWNyb2JhdFlPZmZzZXQgPSAwO1xuICBwcml2YXRlIGFjcm9iYXRSb3QgPSAwO1xuICBwcml2YXRlIHNhZ0Ftb3VudCA9IDA7XG4gIHByaXZhdGUgc2FnVGFyZ2V0WCA9IDAuNTtcbiAgcHJpdmF0ZSBzYWdWZWxvY2l0eSA9IDA7XG4gIHByaXZhdGUgYm91bmNlU3RhcnRYID0gMDtcbiAgcHJpdmF0ZSBib3VuY2VTdGFydFkgPSAwO1xuICBwcml2YXRlIHNwb3RsaWdodEFscGhhID0gMDtcbiAgcHJpdmF0ZSBzcG90bGlnaHRYID0gNjQwO1xuICBwcml2YXRlIHBlZ0hhbW1lckRpcCA9IDA7XG4gIHByaXZhdGUgcGVnUGFzc2VkU3BvdGxpZ2h0ID0gZmFsc2U7XG4gIHByaXZhdGUgaXNEcmFnZ2luZ1BlZyA9IGZhbHNlO1xuXG4gIC8vIERpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3RhckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzcG90bGlnaHRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGVmdFRvd2VyITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJpZ2h0VG93ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgd2lyZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwb2xlQXVyYUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwb3N0U3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSBwb3N0TGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG4gIHByaXZhdGUgdGlja0xhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIHBlZ1Nwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBwZWdMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGFjcm9iYXQhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuXG4gIC8vIFByb2NlZHVyYWwgYW1iaWVudC9WRlggcG9vbHNcbiAgcHJpdmF0ZSBzdGFyczogU3RhclBvaW50W10gPSBbXTtcbiAgcHJpdmF0ZSBjb25mZXR0aTogQ29uZmV0dGlQaWVjZVtdID0gW107XG4gIHByaXZhdGUgc3BhcmtzOiBTcGFya1BpZWNlW10gPSBbXTtcblxuICAvLyBLZXlib2FyZCBsaXN0ZW5lciBjbGVhbnVwXG4gIHByaXZhdGUga2V5SGFuZGxlcjogKChlOiBLZXlib2FyZEV2ZW50KSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI6ICgoc2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBpc1BhdXNlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnVGlnaHRyb3BlU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYW55b25fc2t5JywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9jYW55b25fc2t5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGxhdGZvcm1fdG93ZXInLCAnYXNzZXRzL3Nwcml0ZXMvcGxhdGZvcm1fdG93ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzYWZldHlfcGVnJywgJ2Fzc2V0cy9zcHJpdGVzL3NhZmV0eV9wZWcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdudW1iZXJfcG9zdCcsICdhc3NldHMvc3ByaXRlcy9udW1iZXJfcG9zdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Fjcm9iYXRfaWRsZScsICdhc3NldHMvc3ByaXRlcy9hY3JvYmF0LnBuZycpO1xuXG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdhY3JvYmF0X3dhbGsnLCAnYXNzZXRzL3Nwcml0ZXMvYWNyb2JhdF93YWxrXzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnYWNyb2JhdF9jZWxlYnJhdGUnLCAnYXNzZXRzL3Nwcml0ZXMvYWNyb2JhdF9jZWxlYnJhdGVfOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdhY3JvYmF0X3dvYmJsZScsICdhc3NldHMvc3ByaXRlcy9hY3JvYmF0X3dvYmJsZV84eDQucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBzdGF0ZSBjbGVhbmx5XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IDA7XG4gICAgdGhpcy5sZXZlbERlZiA9IGdldExldmVsRGVmKDApO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLnBhcnRpdGlvbnNQZXJXaG9sZSA9IDE7XG4gICAgdGhpcy5wZWdUaWNrID0gMDtcbiAgICB0aGlzLnBoYXNlID0gJ3NldHVwJztcbiAgICB0aGlzLnBoYXNlVGltZXIgPSAwO1xuICAgIHRoaXMucGVuZGluZ1VubG9ja1BvbGVJZCA9IG51bGw7XG4gICAgdGhpcy5jb25mZXR0aSA9IFtdO1xuICAgIHRoaXMuc3BhcmtzID0gW107XG4gICAgdGhpcy5pc0RyYWdnaW5nUGVnID0gZmFsc2U7XG5cbiAgICB0aGlzLmF1ZGlvID0gbmV3IEdhbWVBdWRpbygpO1xuICAgIHZvaWQgdGhpcy5hdWRpby5wcmVsb2FkKCk7XG5cbiAgICB0aGlzLmNyZWF0ZUFuaW1hdGlvbnMoKTtcbiAgICB0aGlzLmNyZWF0ZVN0YXJzKCk7XG4gICAgdGhpcy5jcmVhdGVEaXNwbGF5T2JqZWN0cygpO1xuICAgIHRoaXMuc2V0dXBIdWQoKTtcbiAgICB0aGlzLnNldHVwSW5wdXQoKTtcblxuICAgIC8vIEluaXRpYWwgcmVzcG9uc2l2ZSBsYXlvdXRcbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIC8vIFN1YnNjcmliZSB0byBzY2FsZSByZXNpemVcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0U2NlbmUoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgLy8gSHlkcmF0ZSBzYXZlZCBwcm9ncmVzcyBhc3luY2hyb25vdXNseVxuICAgIHZvaWQgbG9hZFByb2dyZXNzKCkudGhlbigobG9hZGVkKSA9PiB7XG4gICAgICB0aGlzLnNhdmVEYXRhID0gbG9hZGVkO1xuICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVuc3ViQXV0b1NhdmUgPSBiaW5kQXV0b1NhdmUoKCkgPT4gdGhpcy5zYXZlRGF0YSk7XG5cbiAgICAvLyBSZWdpc3RlciB3aW5kb3cuZ2FtZSBkZWJ1Zy9wbGF5dGVzdCBoYW5kbGVcbiAgICB0aGlzLnJlZ2lzdGVyR2FtZUhhbmRsZSgpO1xuXG4gICAgLy8gQ2xlYW51cCBvbiBzaHV0ZG93blxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgICAgdGhpcy5yZXNpemVIYW5kbGVyID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmtleUhhbmRsZXIpIHtcbiAgICAgICAgd2luZG93LnJlbW92ZUV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCB0aGlzLmtleUhhbmRsZXIpO1xuICAgICAgICB0aGlzLmtleUhhbmRsZXIgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMudW5zdWJBdXRvU2F2ZSkge1xuICAgICAgICB0aGlzLnVuc3ViQXV0b1NhdmUoKTtcbiAgICAgICAgdGhpcy51bnN1YkF1dG9TYXZlID0gbnVsbDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaHVkLnNob3dUaXRsZSgpO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVBbmltYXRpb25zKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ3dhbGsnKSkge1xuICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICBrZXk6ICd3YWxrJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdhY3JvYmF0X3dhbGsnLCB7IHN0YXJ0OiA2LCBlbmQ6IDIxIH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDEyLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ2NlbGVicmF0ZScpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ2NlbGVicmF0ZScsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnYWNyb2JhdF9jZWxlYnJhdGUnLCB7IHN0YXJ0OiAxLCBlbmQ6IDIxIH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDEyLFxuICAgICAgICByZXBlYXQ6IDAsXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygnd29iYmxlJykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAnd29iYmxlJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdhY3JvYmF0X3dvYmJsZScsIHsgc3RhcnQ6IDQsIGVuZDogMTcgfSksXG4gICAgICAgIGZyYW1lUmF0ZTogMTMsXG4gICAgICAgIHJlcGVhdDogLTEsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVN0YXJzKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhcnMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQyOyBpKyspIHtcbiAgICAgIHRoaXMuc3RhcnMucHVzaCh7XG4gICAgICAgIG54OiAoKGkgKiA3MyArIDE3KSAlIDEwMCkgLyAxMDAsXG4gICAgICAgIG55OiAoKGkgKiA0MSArIDkpICUgNDgpIC8gMTAwLFxuICAgICAgICByYWRpdXM6IDEuMSArIChpICUgMykgKiAwLjcsXG4gICAgICAgIHBoYXNlOiBpICogMC45LFxuICAgICAgICBzcGVlZDogMS4yICsgKGkgJSA0KSAqIDAuNTUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZURpc3BsYXlPYmplY3RzKCk6IHZvaWQge1xuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjYW55b25fc2t5Jykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLnN0YXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEpO1xuICAgIHRoaXMuc3BvdGxpZ2h0R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyKTtcblxuICAgIHRoaXMubGVmdFRvd2VyID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3BsYXRmb3JtX3Rvd2VyJykuc2V0T3JpZ2luKDAuNSwgMC4zNikuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5yaWdodFRvd2VyID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3BsYXRmb3JtX3Rvd2VyJykuc2V0T3JpZ2luKDAuNSwgMC4zNikuc2V0RGVwdGgoNCk7XG5cbiAgICAvLyBXaG9sZS1udW1iZXIgcG9zdHMgKDAsIDEsIDIpXG4gICAgdGhpcy5wb3N0U3ByaXRlcyA9IFtdO1xuICAgIHRoaXMucG9zdExhYmVscyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBwb3N0ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ251bWJlcl9wb3N0Jykuc2V0T3JpZ2luKDAuNSwgMC4zMikuc2V0RGVwdGgoNSk7XG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIFN0cmluZyhpKSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMjZweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZlODllJyxcbiAgICAgICAgICBzdHJva2U6ICcjMTYwYjMzJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCg2KTtcbiAgICAgIHRoaXMucG9zdFNwcml0ZXMucHVzaChwb3N0KTtcbiAgICAgIHRoaXMucG9zdExhYmVscy5wdXNoKGxhYmVsKTtcbiAgICB9XG5cbiAgICAvLyBXaXJlLCB0aWNrcywgYW5kIGludGVydmFsIGJyYWNrZXRzXG4gICAgdGhpcy53aXJlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg3KTtcblxuICAgIC8vIFNhZmV0eSBwZWcgJiBmbG9hdGluZyBmcmFjdGlvbiBsYWJlbFxuICAgIHRoaXMucGVnU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnc2FmZXR5X3BlZycpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC44NClcbiAgICAgIC5zZXREZXB0aCg5KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIHRoaXMucGVnTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzAvMScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjhlYScsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMyNDEyNGQnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDgsIHk6IDMgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXREZXB0aCgxMCk7XG5cbiAgICAvLyBQb2xlIGdsb3cgYXVyYSBiZWhpbmQvYXJvdW5kIGFjcm9iYXQncyBoYW5kc1xuICAgIHRoaXMucG9sZUF1cmFHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDExKTtcblxuICAgIC8vIEFjcm9iYXQgYW5jaG9yZWQgYXQgYm90dG9tLWNlbnRlciAoZmVldCBhdCB5ID0gNTA4LzUxMilcbiAgICB0aGlzLmFjcm9iYXQgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgJ2Fjcm9iYXRfaWRsZScpLnNldE9yaWdpbigwLjUsIDAuOTkpLnNldERlcHRoKDEyKTtcblxuICAgIC8vIFNwYXJrcyBhbmQgY29uZmV0dGkgb3ZlcmxheVxuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE1KTtcblxuICAgIC8vIFJldXNhYmxlIHRpY2sgbGFiZWxzIHBvb2wgKHVwIHRvIDE3IHRpY2tzIGZvciAwLi4xNilcbiAgICB0aGlzLnRpY2tMYWJlbHMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSAxNjsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgICAgY29sb3I6ICcjZDhjZWY3JyxcbiAgICAgICAgICBzdHJva2U6ICcjMTQwYjJlJyxcbiAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgICAuc2V0RGVwdGgoOClcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgdGhpcy50aWNrTGFiZWxzLnB1c2godCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cEh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZCA9IG5ldyBIdWRDb250cm9sbGVyKHtcbiAgICAgIG9uU3RhcnQ6ICgpID0+IHRoaXMuc3RhcnRHYW1lKCksXG4gICAgICBvbkRlY1BhcnQ6ICgpID0+IHRoaXMuYWRqdXN0UGFydGl0aW9ucygtMSksXG4gICAgICBvbkluY1BhcnQ6ICgpID0+IHRoaXMuYWRqdXN0UGFydGl0aW9ucygxKSxcbiAgICAgIG9uRGVjUGVnOiAoKSA9PiB0aGlzLmFkanVzdFBlZygtMSksXG4gICAgICBvbkluY1BlZzogKCkgPT4gdGhpcy5hZGp1c3RQZWcoMSksXG4gICAgICBvbldhbGs6ICgpID0+IHRoaXMudHJpZ2dlcldhbGsoKSxcbiAgICAgIG9uQ3ljbGVQb2xlOiAoKSA9PiB0aGlzLmN5Y2xlUG9sZSgpLFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5odWQudXBkYXRlTXV0ZShtdXRlZCk7XG4gICAgICB9LFxuICAgICAgb25Nb2RhbENvbnRpbnVlOiAoKSA9PiB0aGlzLmhhbmRsZU1vZGFsQ29udGludWUoKSxcbiAgICB9KTtcbiAgICB0aGlzLmh1ZC51cGRhdGVNdXRlKHRoaXMuYXVkaW8uaXNNdXRlZCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBJbnB1dCgpOiB2b2lkIHtcbiAgICAvLyBQb2ludGVyIGRyYWdnaW5nICYgdGFwcGluZyBvbiB3aXJlL3BlZ1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnc2V0dXAnIHx8IHRoaXMuaHVkLmlzTW9kYWxPcGVuKCkpIHJldHVybjtcblxuICAgICAgY29uc3QgZGlzdFkgPSBNYXRoLmFicyhwb2ludGVyLnkgLSB0aGlzLndpcmVZKTtcbiAgICAgIGNvbnN0IHdpdGhpblggPSBwb2ludGVyLnggPj0gdGhpcy53aXJlTGVmdFggLSAzNiAmJiBwb2ludGVyLnggPD0gdGhpcy53aXJlUmlnaHRYICsgMzY7XG4gICAgICBpZiAoZGlzdFkgPD0gOTUgJiYgd2l0aGluWCkge1xuICAgICAgICB0aGlzLmlzRHJhZ2dpbmdQZWcgPSB0cnVlO1xuICAgICAgICB0aGlzLnNuYXBQZWdUb1NjcmVlblgocG9pbnRlci54KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNEcmFnZ2luZ1BlZyB8fCB0aGlzLnBoYXNlICE9PSAnc2V0dXAnKSByZXR1cm47XG4gICAgICB0aGlzLnNuYXBQZWdUb1NjcmVlblgocG9pbnRlci54KTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIHRoaXMuaXNEcmFnZ2luZ1BlZyA9IGZhbHNlO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgY29udHJvbHNcbiAgICB0aGlzLmtleUhhbmRsZXIgPSAoZTogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChlLmNvZGUgPT09ICdTcGFjZScgfHwgZS5jb2RlID09PSAnRW50ZXInKSB7XG4gICAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICBpZiAodGhpcy5odWQuaXNNb2RhbE9wZW4oKSkge1xuICAgICAgICBpZiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLmhhbmRsZU1vZGFsQ29udGludWUoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmIChlLmNvZGUgPT09ICdLZXlNJykge1xuICAgICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICAgIHRoaXMuaHVkLnVwZGF0ZU11dGUobXV0ZWQpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLnBoYXNlICE9PSAnc2V0dXAnKSByZXR1cm47XG5cbiAgICAgIGlmIChlLmNvZGUgPT09ICdBcnJvd0xlZnQnIHx8IGUuY29kZSA9PT0gJ0tleUEnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hZGp1c3RQZWcoLTEpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd1JpZ2h0JyB8fCBlLmNvZGUgPT09ICdLZXlEJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYWRqdXN0UGVnKDEpO1xuICAgICAgfSBlbHNlIGlmIChlLmNvZGUgPT09ICdBcnJvd1VwJyB8fCBlLmNvZGUgPT09ICdFcXVhbCcgfHwgZS5jb2RlID09PSAnS2V5VycpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmFkanVzdFBhcnRpdGlvbnMoMSk7XG4gICAgICB9IGVsc2UgaWYgKGUuY29kZSA9PT0gJ0Fycm93RG93bicgfHwgZS5jb2RlID09PSAnTWludXMnIHx8IGUuY29kZSA9PT0gJ0tleVMnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5hZGp1c3RQYXJ0aXRpb25zKC0xKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnU3BhY2UnIHx8IGUuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMudHJpZ2dlcldhbGsoKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5jb2RlID09PSAnS2V5UicpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLnNldFBlZ1RpY2soMCk7XG4gICAgICB9XG4gICAgfTtcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIHRoaXMua2V5SGFuZGxlcik7XG4gIH1cblxuICBwcml2YXRlIHNuYXBQZWdUb1NjcmVlblgoc2NyZWVuWDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdG90YWxUaWNrcyA9IHRoaXMubGV2ZWxEZWYubWF4V2hvbGUgKiB0aGlzLnBhcnRpdGlvbnNQZXJXaG9sZTtcbiAgICBjb25zdCBub3JtID0gUGhhc2VyLk1hdGguQ2xhbXAoKHNjcmVlblggLSB0aGlzLndpcmVMZWZ0WCkgLyBNYXRoLm1heCgxLCB0aGlzLndpcmVTcGFuKSwgMCwgMSk7XG4gICAgY29uc3QgbmVhcmVzdCA9IE1hdGgucm91bmQobm9ybSAqIHRvdGFsVGlja3MpO1xuICAgIGlmIChuZWFyZXN0ICE9PSB0aGlzLnBlZ1RpY2spIHtcbiAgICAgIHRoaXMuc2V0UGVnVGljayhuZWFyZXN0KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuaHVkLnNob3dHYW1lcGxheSgpO1xuICAgIHRoaXMubG9hZExldmVsKDApO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkTGV2ZWwoaWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBpZHg7XG4gICAgdGhpcy5sZXZlbERlZiA9IGdldExldmVsRGVmKGlkeCk7XG4gICAgdGhpcy5wYXJ0aXRpb25zUGVyV2hvbGUgPSAxO1xuICAgIHRoaXMucGVnVGljayA9IDA7XG4gICAgdGhpcy5waGFzZSA9ICdzZXR1cCc7XG4gICAgdGhpcy5waGFzZVRpbWVyID0gMDtcbiAgICB0aGlzLnNhZ0Ftb3VudCA9IDA7XG4gICAgdGhpcy5zYWdWZWxvY2l0eSA9IDA7XG4gICAgdGhpcy5zcG90bGlnaHRBbHBoYSA9IDA7XG4gICAgdGhpcy5wZWdIYW1tZXJEaXAgPSAwO1xuICAgIHRoaXMucGVnUGFzc2VkU3BvdGxpZ2h0ID0gZmFsc2U7XG4gICAgdGhpcy5hY3JvYmF0Tm9ybVggPSAtMC4wNTU7XG4gICAgdGhpcy5hY3JvYmF0WU9mZnNldCA9IDA7XG4gICAgdGhpcy5hY3JvYmF0Um90ID0gMDtcbiAgICB0aGlzLmFjcm9iYXQuc3RvcCgpO1xuICAgIHRoaXMuYWNyb2JhdC5zZXRUZXh0dXJlKCdhY3JvYmF0X2lkbGUnKTtcbiAgICB0aGlzLmxhc3RGZWVkYmFjayA9ICcnO1xuICAgIHRoaXMuaHVkLmhpZGVUb2FzdCgpO1xuXG4gICAgaWYgKGlkeCA9PT0gMCkge1xuICAgICAgdGhpcy5odWQuc2hvd1RvYXN0KFxuICAgICAgICAnU3RlcCAxOiBTZXQgUGFydHMgcGVyIFdob2xlIHRvIG1hdGNoIHRoZSBib3R0b20gbnVtYmVyLiBTdGVwIDI6IFNsaWRlIHRoZSBwZWcgdG8gdGhlIHRvcCBudW1iZXIhJyxcbiAgICAgICAgJ2luZm8nLFxuICAgICAgICA1NTAwLFxuICAgICAgKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMubGV2ZWxEZWYubWF4V2hvbGUgPT09IDIgJiYgaWR4ID09PSA4KSB7XG4gICAgICB0aGlzLmh1ZC5zaG93VG9hc3QoXG4gICAgICAgICdCZXlvbmQgMSEgTm93IHRoZSB3aXJlIHJ1bnMgZnJvbSAwIHRvIDIuIFNwbGl0IEVBQ0ggd2hvbGUgaW50byBlcXVhbCBwYXJ0cyEnLFxuICAgICAgICAnaW5mbycsXG4gICAgICAgIDU1MDAsXG4gICAgICApO1xuICAgIH1cblxuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBwdWJsaWMgYWRqdXN0UGFydGl0aW9ucyhkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ3NldHVwJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCBuZXh0ID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5wYXJ0aXRpb25zUGVyV2hvbGUgKyBkZWx0YSwgMSwgOCk7XG4gICAgaWYgKG5leHQgPT09IHRoaXMucGFydGl0aW9uc1Blcldob2xlKSByZXR1cm47XG4gICAgdGhpcy5zZXRQYXJ0aXRpb25zKG5leHQpO1xuICB9XG5cbiAgcHVibGljIHNldFBhcnRpdGlvbnMobjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZCA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgucm91bmQobiksIDEsIDgpO1xuICAgIGNvbnN0IG9sZFRvdGFsID0gdGhpcy5sZXZlbERlZi5tYXhXaG9sZSAqIHRoaXMucGFydGl0aW9uc1Blcldob2xlO1xuICAgIGNvbnN0IG9sZE5vcm0gPSBvbGRUb3RhbCA+IDAgPyB0aGlzLnBlZ1RpY2sgLyBvbGRUb3RhbCA6IDA7XG4gICAgdGhpcy5wYXJ0aXRpb25zUGVyV2hvbGUgPSBjbGFtcGVkO1xuICAgIGNvbnN0IG5ld1RvdGFsID0gdGhpcy5sZXZlbERlZi5tYXhXaG9sZSAqIHRoaXMucGFydGl0aW9uc1Blcldob2xlO1xuICAgIHRoaXMucGVnVGljayA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgucm91bmQob2xkTm9ybSAqIG5ld1RvdGFsKSwgMCwgbmV3VG90YWwpO1xuICAgIHRoaXMuYXVkaW8ucGxheVRpY2soMC44NSArIGNsYW1wZWQgKiAwLjA2KTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgfVxuXG4gIHB1YmxpYyBhZGp1c3RQZWcoZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdzZXR1cCcpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgY29uc3QgbWF4VGljayA9IHRoaXMubGV2ZWxEZWYubWF4V2hvbGUgKiB0aGlzLnBhcnRpdGlvbnNQZXJXaG9sZTtcbiAgICBjb25zdCBuZXh0ID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5wZWdUaWNrICsgZGVsdGEsIDAsIG1heFRpY2spO1xuICAgIGlmIChuZXh0ID09PSB0aGlzLnBlZ1RpY2spIHJldHVybjtcbiAgICB0aGlzLnNldFBlZ1RpY2sobmV4dCk7XG4gIH1cblxuICBwdWJsaWMgc2V0UGVnVGljayh0aWNrOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBtYXhUaWNrID0gdGhpcy5sZXZlbERlZi5tYXhXaG9sZSAqIHRoaXMucGFydGl0aW9uc1Blcldob2xlO1xuICAgIGNvbnN0IGNsYW1wZWQgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLnJvdW5kKHRpY2spLCAwLCBtYXhUaWNrKTtcbiAgICB0aGlzLnBlZ1RpY2sgPSBjbGFtcGVkO1xuICAgIHRoaXMuYXVkaW8ucGxheVBlZ1NsaWRlKDAuOSArIChjbGFtcGVkIC8gTWF0aC5tYXgoMSwgbWF4VGljaykpICogMC4zNSk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBwdWJsaWMgdHJpZ2dlcldhbGsoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ3NldHVwJyB8fCB0aGlzLmh1ZC5pc01vZGFsT3BlbigpKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuaHVkLmhpZGVUb2FzdCgpO1xuICAgIHRoaXMucGhhc2UgPSAnaGFtbWVyaW5nJztcbiAgICB0aGlzLnBoYXNlVGltZXIgPSAwO1xuICAgIHRoaXMucGVnSGFtbWVyRGlwID0gMTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlIYW1tZXIoKTtcblxuICAgIC8vIEJ1cnN0IGdvbGRlbiBoYW1tZXIgc3BhcmtzIGF0IHBlZ1xuICAgIGNvbnN0IHBlZ1ggPSB0aGlzLmdldFBlZ1NjcmVlblgoKTtcbiAgICB0aGlzLnNwYXduU3BhcmtzKHBlZ1gsIHRoaXMud2lyZVksIDB4ZmZkMTY2LCAxOCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTIwLCAwLjAwNCk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGN5Y2xlUG9sZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICBjb25zdCB1bmxvY2tlZCA9IHRoaXMuc2F2ZURhdGEudW5sb2NrZWRQb2xlcztcbiAgICBpZiAodW5sb2NrZWQubGVuZ3RoIDw9IDEpIHtcbiAgICAgIHRoaXMuaHVkLnNob3dUb2FzdCgnQ29tcGxldGUgUm91bmQgMyB0byB1bmxvY2sgeW91ciBmaXJzdCBUcmljayBCYWxhbmNlIFBvbGUhJywgJ2luZm8nLCAzMDAwKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgaWR4ID0gdW5sb2NrZWQuaW5kZXhPZih0aGlzLnNhdmVEYXRhLmVxdWlwcGVkUG9sZUlkKTtcbiAgICBjb25zdCBuZXh0SWQgPSB1bmxvY2tlZFsoaWR4ICsgMSkgJSB1bmxvY2tlZC5sZW5ndGhdO1xuICAgIHRoaXMuc2F2ZURhdGEuZXF1aXBwZWRQb2xlSWQgPSBuZXh0SWQ7XG4gICAgdm9pZCBzYXZlUHJvZ3Jlc3ModGhpcy5zYXZlRGF0YSk7XG4gICAgY29uc3QgcG9sZSA9IGdldFBvbGVCeUlkKG5leHRJZCk7XG4gICAgdGhpcy5odWQuc2hvd1RvYXN0KGBFcXVpcHBlZCAke3BvbGUubmFtZX0hYCwgJ2luZm8nLCAyMjAwKTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlTW9kYWxDb250aW51ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuaHVkLmhpZGVNb2RhbCgpO1xuICAgIHRoaXMucGVuZGluZ1VubG9ja1BvbGVJZCA9IG51bGw7XG4gICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4ICsgMSk7XG4gIH1cblxuICBwcml2YXRlIGV2YWx1YXRlUGxhY2VtZW50KCk6IHsgb2s6IGJvb2xlYW47IGZlZWRiYWNrOiBzdHJpbmcgfSB7XG4gICAgY29uc3QgeyBudW1lcmF0b3I6IHRhcmdldE51bSwgZGVub21pbmF0b3I6IHRhcmdldERlbiB9ID0gdGhpcy5sZXZlbERlZjtcbiAgICBjb25zdCBwYXJ0cyA9IHRoaXMucGFydGl0aW9uc1Blcldob2xlO1xuICAgIGNvbnN0IHBlZyA9IHRoaXMucGVnVGljaztcblxuICAgIGlmIChwYXJ0cyA9PT0gdGFyZ2V0RGVuICYmIHBlZyA9PT0gdGFyZ2V0TnVtKSB7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBvazogdHJ1ZSxcbiAgICAgICAgZmVlZGJhY2s6IGBCdWxsc2V5ZSEgJHt0YXJnZXROdW19LyR7dGFyZ2V0RGVufSBsb2NrZWQgdGlnaHQgb24gdGhlIHdpcmUhYCxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgaWYgZ2VvbWV0cmljYWxseSBlcXVpdmFsZW50IGJ1dCB3cm9uZyBkZW5vbWluYXRvclxuICAgIGNvbnN0IGlzRXF1aXZhbGVudFNwb3QgPSBwZWcgKiB0YXJnZXREZW4gPT09IHRhcmdldE51bSAqIHBhcnRzICYmIHBhcnRzICE9PSB0YXJnZXREZW47XG4gICAgaWYgKGlzRXF1aXZhbGVudFNwb3QpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIG9rOiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6IGBTYW1lIHNwb3QgYXMgJHt0YXJnZXROdW19LyR7dGFyZ2V0RGVufSwgYnV0IHNwbGl0IGVhY2ggd2hvbGUgaW50byAke3RhcmdldERlbn0gZXF1YWwgcGFydHMgZmlyc3QhYCxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgaWYgKHBhcnRzICE9PSB0YXJnZXREZW4pIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIG9rOiBmYWxzZSxcbiAgICAgICAgZmVlZGJhY2s6IGBFYWNoIHdob2xlIG5lZWRzICR7dGFyZ2V0RGVufSBlcXVhbCBwYXJ0cyAoYm90dG9tIG51bWJlciA9ICR7dGFyZ2V0RGVufSkuIFlvdSBoYXZlICR7cGFydHN9IWAsXG4gICAgICB9O1xuICAgIH1cblxuICAgIHJldHVybiB7XG4gICAgICBvazogZmFsc2UsXG4gICAgICBmZWVkYmFjazogYEdyZWF0ICR7dGFyZ2V0RGVufSBlcXVhbCBwYXJ0cyEgTm93IHNsaWRlIHRoZSBwZWcgdG8gdGljayAke3RhcmdldE51bX0gZnJvbSAwICh5b3VycyBpcyBhdCAke3BlZ30vJHt0YXJnZXREZW59KS5gLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGdldFBlZ05vcm1YKCk6IG51bWJlciB7XG4gICAgY29uc3QgdG90YWxUaWNrcyA9IHRoaXMubGV2ZWxEZWYubWF4V2hvbGUgKiB0aGlzLnBhcnRpdGlvbnNQZXJXaG9sZTtcbiAgICByZXR1cm4gdG90YWxUaWNrcyA+IDAgPyB0aGlzLnBlZ1RpY2sgLyB0b3RhbFRpY2tzIDogMDtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0UGVnU2NyZWVuWCgpOiBudW1iZXIge1xuICAgIHJldHVybiB0aGlzLndpcmVMZWZ0WCArIHRoaXMuZ2V0UGVnTm9ybVgoKSAqIHRoaXMud2lyZVNwYW47XG4gIH1cblxuICBwcml2YXRlIGdldFdpcmVZQXROb3JtKG5vcm1YOiBudW1iZXIpOiBudW1iZXIge1xuICAgIGlmICh0aGlzLnNhZ0Ftb3VudCA8PSAwLjAwMSkgcmV0dXJuIHRoaXMud2lyZVk7XG4gICAgY29uc3QgY2xhbXBlZCA9IFBoYXNlci5NYXRoLkNsYW1wKG5vcm1YLCAwLCAxKTtcbiAgICAvLyBTbW9vdGggY2F0ZW5hcnktbGlrZSBkaXAgcGVha2luZyBhdCBzYWdUYXJnZXRYIGFuZCBwaW5uZWQgdG8gMCBhdCBlbmRwb2ludHNcbiAgICBjb25zdCBwZWFrID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5zYWdUYXJnZXRYLCAwLjA4LCAwLjkyKTtcbiAgICBjb25zdCB0ID0gY2xhbXBlZCA8PSBwZWFrID8gY2xhbXBlZCAvIHBlYWsgOiAoMSAtIGNsYW1wZWQpIC8gKDEgLSBwZWFrKTtcbiAgICBjb25zdCBjdXJ2ZSA9IE1hdGguc2luKHQgKiBNYXRoLlBJICogMC41KTtcbiAgICByZXR1cm4gdGhpcy53aXJlWSArIHRoaXMuc2FnQW1vdW50ICogY3VydmUgKiBjdXJ2ZTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0U2NlbmUodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnZpZXdXID0gTWF0aC5tYXgoMzIwLCB3KTtcbiAgICB0aGlzLnZpZXdIID0gTWF0aC5tYXgoMjQwLCBoKTtcblxuICAgIC8vIEJhY2tncm91bmQgY292ZXJcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodGhpcy52aWV3VyAvIDIwNDgsIHRoaXMudmlld0ggLyAxMDI0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odGhpcy52aWV3VyAqIDAuNSwgdGhpcy52aWV3SCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICBjb25zdCBpc1Nob3J0ID0gdGhpcy52aWV3SCA8IDQ2MDtcbiAgICB0aGlzLndpcmVZID0gdGhpcy52aWV3SCAqIChpc1Nob3J0ID8gMC41NCA6IDAuNTcpO1xuICAgIGNvbnN0IHNpZGVNYXJnaW4gPSBNYXRoLm1heCg3NiwgTWF0aC5taW4oMTgwLCB0aGlzLnZpZXdXICogMC4xNDUpKTtcbiAgICB0aGlzLndpcmVMZWZ0WCA9IHNpZGVNYXJnaW47XG4gICAgdGhpcy53aXJlUmlnaHRYID0gdGhpcy52aWV3VyAtIHNpZGVNYXJnaW47XG4gICAgdGhpcy53aXJlU3BhbiA9IE1hdGgubWF4KDIwMCwgdGhpcy53aXJlUmlnaHRYIC0gdGhpcy53aXJlTGVmdFgpO1xuXG4gICAgLy8gUGxhdGZvcm0gdG93ZXJzIGZsYW5raW5nIHdpcmUgZW5kcG9pbnRzXG4gICAgY29uc3QgdG93ZXJTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMudmlld0ggLyA4ODAsIDAuMzgsIDAuNzIpO1xuICAgIHRoaXMubGVmdFRvd2VyLnNldFBvc2l0aW9uKHRoaXMud2lyZUxlZnRYIC0gNDYgKiB0b3dlclNjYWxlLCB0aGlzLndpcmVZICsgNikuc2V0U2NhbGUodG93ZXJTY2FsZSk7XG4gICAgdGhpcy5yaWdodFRvd2VyLnNldFBvc2l0aW9uKHRoaXMud2lyZVJpZ2h0WCArIDQ2ICogdG93ZXJTY2FsZSwgdGhpcy53aXJlWSArIDYpLnNldFNjYWxlKHRvd2VyU2NhbGUpO1xuXG4gICAgLy8gV2hvbGUtbnVtYmVyIHBvc3RzICgwLCAxLCBhbmQgb3B0aW9uYWxseSAyKVxuICAgIGNvbnN0IHBvc3RTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMudmlld0ggLyAxNjUwLCAwLjIsIDAuNCk7XG4gICAgY29uc3QgbWF4VyA9IHRoaXMubGV2ZWxEZWYubWF4V2hvbGU7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IHZpc2libGUgPSBpIDw9IG1heFc7XG4gICAgICB0aGlzLnBvc3RTcHJpdGVzW2ldLnNldFZpc2libGUodmlzaWJsZSk7XG4gICAgICB0aGlzLnBvc3RMYWJlbHNbaV0uc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICAgIGlmICh2aXNpYmxlKSB7XG4gICAgICAgIGNvbnN0IHB4ID0gdGhpcy53aXJlTGVmdFggKyAoaSAvIG1heFcpICogdGhpcy53aXJlU3BhbjtcbiAgICAgICAgY29uc3QgcHkgPSB0aGlzLndpcmVZICsgMTQ7XG4gICAgICAgIHRoaXMucG9zdFNwcml0ZXNbaV0uc2V0UG9zaXRpb24ocHgsIHB5KS5zZXRTY2FsZShwb3N0U2NhbGUpO1xuICAgICAgICAvLyBQbGFxdWUgY2VudGVyIGFsaWducyBjbGVhbmx5IGluc2lkZSB0aGUgcm91bmQgbWVkYWxsaW9uXG4gICAgICAgIGNvbnN0IGxhYmVsWSA9IHB5ICsgMTMyICogcG9zdFNjYWxlO1xuICAgICAgICB0aGlzLnBvc3RMYWJlbHNbaV1cbiAgICAgICAgICAuc2V0UG9zaXRpb24ocHgsIGxhYmVsWSlcbiAgICAgICAgICAuc2V0Rm9udFNpemUoTWF0aC5yb3VuZChNYXRoLm1heCgxNiwgNjIgKiBwb3N0U2NhbGUpKSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU2FmZXR5IHBlZyBzY2FsZVxuICAgIGNvbnN0IHBlZ1NjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy52aWV3SCAvIDE4MDAsIDAuMiwgMC4zNik7XG4gICAgdGhpcy5wZWdTcHJpdGUuc2V0U2NhbGUocGVnU2NhbGUpO1xuXG4gICAgLy8gQWNyb2JhdCB1bmlmb3JtIHNjYWxlIChiYXNlIGJvZHkgaGVpZ2h0IGlzIDM2NnB4IGluc2lkZSA1MTJ4NTEyIGNlbGwpXG4gICAgY29uc3QgdGFyZ2V0QWNyb2JhdEhlaWdodCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMudmlld0ggKiAwLjI0LCA5MiwgMTY4KTtcbiAgICB0aGlzLmFjcm9iYXRCYXNlU2NhbGUgPSB0YXJnZXRBY3JvYmF0SGVpZ2h0IC8gMzY2O1xuICAgIHRoaXMuYWNyb2JhdC5zZXRTY2FsZSh0aGlzLmFjcm9iYXRCYXNlU2NhbGUpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNQYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkdDtcblxuICAgIC8vIEdlbnRsZSBpZGxlIGJyZWF0aGluZyAvIHRpdGxlIHByZXZpZXcgd2Fsa1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5hY3JvYmF0Tm9ybVggPSAwLjUgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAwLjU1KSAqIDAuMjI7XG4gICAgICB0aGlzLmFjcm9iYXQuc2V0RmxpcFgoTWF0aC5jb3ModGhpcy5lbGFwc2VkICogMC41NSkgPCAwKTtcbiAgICAgIGlmICh0aGlzLmFjcm9iYXQuYW5pbXMuY3VycmVudEFuaW0/LmtleSAhPT0gJ3dhbGsnKSB7XG4gICAgICAgIHRoaXMuYWNyb2JhdC5wbGF5KCd3YWxrJywgdHJ1ZSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYWNyb2JhdC5zZXRGbGlwWChmYWxzZSk7XG4gICAgICB0aGlzLnVwZGF0ZUdhbWVwbGF5UGhhc2UoZHQpO1xuICAgIH1cblxuICAgIC8vIERlY2F5IGhhbW1lciBkaXAgJiBzcG90bGlnaHRcbiAgICBpZiAodGhpcy5wZWdIYW1tZXJEaXAgPiAwKSB7XG4gICAgICB0aGlzLnBlZ0hhbW1lckRpcCA9IE1hdGgubWF4KDAsIHRoaXMucGVnSGFtbWVyRGlwIC0gZHQgKiA0LjUpO1xuICAgIH1cbiAgICBpZiAodGhpcy5waGFzZSAhPT0gJ2NlbGVicmF0aW5nJyAmJiB0aGlzLnBoYXNlICE9PSAnd2Fsa2luZ19zdWNjZXNzJyAmJiB0aGlzLnNwb3RsaWdodEFscGhhID4gMCkge1xuICAgICAgdGhpcy5zcG90bGlnaHRBbHBoYSA9IE1hdGgubWF4KDAsIHRoaXMuc3BvdGxpZ2h0QWxwaGEgLSBkdCAqIDIuMik7XG4gICAgfVxuXG4gICAgdGhpcy51cGRhdGVQYXJ0aWNsZXMoZHQpO1xuICAgIHRoaXMucmVuZGVyRHluYW1pY1Zpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlR2FtZXBsYXlQaGFzZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZVRpbWVyICs9IGR0O1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdzZXR1cCcpIHtcbiAgICAgIHRoaXMuYWNyb2JhdE5vcm1YID0gLTAuMDU1O1xuICAgICAgdGhpcy5hY3JvYmF0WU9mZnNldCA9IDA7XG4gICAgICB0aGlzLmFjcm9iYXRSb3QgPSAwO1xuICAgICAgLy8gU3ByaW5nLWRhbXAgYW55IHJlc2lkdWFsIHNhZ1xuICAgICAgdGhpcy5zYWdBbW91bnQgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5zYWdBbW91bnQsIDAsIE1hdGgubWluKDEsIGR0ICogOCkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnaGFtbWVyaW5nJykge1xuICAgICAgaWYgKHRoaXMucGhhc2VUaW1lciA+PSAwLjM0KSB7XG4gICAgICAgIGNvbnN0IHJlc3VsdCA9IHRoaXMuZXZhbHVhdGVQbGFjZW1lbnQoKTtcbiAgICAgICAgdGhpcy5sYXN0RmVlZGJhY2sgPSByZXN1bHQuZmVlZGJhY2s7XG4gICAgICAgIHRoaXMucGhhc2VUaW1lciA9IDA7XG4gICAgICAgIGlmIChyZXN1bHQub2spIHtcbiAgICAgICAgICB0aGlzLnBoYXNlID0gJ3dhbGtpbmdfc3VjY2Vzcyc7XG4gICAgICAgICAgdGhpcy5wZWdQYXNzZWRTcG90bGlnaHQgPSBmYWxzZTtcbiAgICAgICAgICB0aGlzLmFjcm9iYXQucGxheSgnd2FsaycsIHRydWUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMucGhhc2UgPSAnd2Fsa2luZ19mYWlsJztcbiAgICAgICAgICB0aGlzLmFjcm9iYXQucGxheSgnd2FsaycsIHRydWUpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnBoYXNlID09PSAnd2Fsa2luZ19zdWNjZXNzJykge1xuICAgICAgY29uc3Qgc3BlZWQgPSAwLjQyO1xuICAgICAgdGhpcy5hY3JvYmF0Tm9ybVggKz0gc3BlZWQgKiBkdDtcbiAgICAgIGNvbnN0IHBlZ05vcm0gPSB0aGlzLmdldFBlZ05vcm1YKCk7XG5cbiAgICAgIGlmICghdGhpcy5wZWdQYXNzZWRTcG90bGlnaHQgJiYgdGhpcy5hY3JvYmF0Tm9ybVggPj0gcGVnTm9ybSkge1xuICAgICAgICB0aGlzLnBlZ1Bhc3NlZFNwb3RsaWdodCA9IHRydWU7XG4gICAgICAgIHRoaXMuc3BvdGxpZ2h0WCA9IHRoaXMuZ2V0UGVnU2NyZWVuWCgpO1xuICAgICAgICB0aGlzLnNwb3RsaWdodEFscGhhID0gMTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5U3BvdGxpZ2h0KCk7XG4gICAgICAgIHRoaXMuc3Bhd25TcGFya3ModGhpcy5zcG90bGlnaHRYLCB0aGlzLndpcmVZLCAweDM4ZDk5NiwgMjYpO1xuICAgICAgICB0aGlzLmh1ZC5zaG93VG9hc3QodGhpcy5sYXN0RmVlZGJhY2ssICdzdWNjZXNzJywgMzIwMCk7XG4gICAgICB9XG5cbiAgICAgIGlmICh0aGlzLmFjcm9iYXROb3JtWCA+PSAxLjA1NSkge1xuICAgICAgICB0aGlzLmFjcm9iYXROb3JtWCA9IDEuMDU1O1xuICAgICAgICB0aGlzLnBoYXNlID0gJ2NlbGVicmF0aW5nJztcbiAgICAgICAgdGhpcy5waGFzZVRpbWVyID0gMDtcbiAgICAgICAgdGhpcy5zcG90bGlnaHRYID0gdGhpcy53aXJlUmlnaHRYICsgMjA7XG4gICAgICAgIHRoaXMuc3BvdGxpZ2h0QWxwaGEgPSAxO1xuICAgICAgICB0aGlzLmFjcm9iYXQucGxheSgnY2VsZWJyYXRlJywgdHJ1ZSk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNoZWVyKCk7XG4gICAgICAgIHRoaXMuc3Bhd25Db25mZXR0aSh0aGlzLndpcmVSaWdodFgsIHRoaXMud2lyZVkgLSA4MCwgNDgpO1xuXG4gICAgICAgIC8vIEF3YXJkIHNjb3JlICYgc3RyZWFrXG4gICAgICAgIHRoaXMuc3RyZWFrICs9IDE7XG4gICAgICAgIGNvbnN0IHBvaW50cyA9IDEwMCArIE1hdGgubWluKDUsIHRoaXMuc3RyZWFrIC0gMSkgKiAyNSArICh0aGlzLmxldmVsRGVmLm1heFdob2xlID09PSAyID8gNTAgOiAwKTtcbiAgICAgICAgdGhpcy5zY29yZSArPSBwb2ludHM7XG5cbiAgICAgICAgLy8gVXBkYXRlIHBlcnNpc3RlbnQgcHJvZ3Jlc3MgJiBjaGVjayB1bmxvY2tzXG4gICAgICAgIHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgICAgICB0aGlzLnNhdmVEYXRhLmJlc3RTdHJlYWsgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RTdHJlYWssIHRoaXMuc3RyZWFrKTtcbiAgICAgICAgdGhpcy5zYXZlRGF0YS5oaWdoZXN0TGV2ZWwgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmhpZ2hlc3RMZXZlbCwgdGhpcy5sZXZlbEluZGV4ICsgMSk7XG5cbiAgICAgICAgaWYgKFxuICAgICAgICAgIHRoaXMubGV2ZWxEZWYudW5sb2Nrc1BvbGVJZCAmJlxuICAgICAgICAgICF0aGlzLnNhdmVEYXRhLnVubG9ja2VkUG9sZXMuaW5jbHVkZXModGhpcy5sZXZlbERlZi51bmxvY2tzUG9sZUlkKVxuICAgICAgICApIHtcbiAgICAgICAgICB0aGlzLnNhdmVEYXRhLnVubG9ja2VkUG9sZXMucHVzaCh0aGlzLmxldmVsRGVmLnVubG9ja3NQb2xlSWQpO1xuICAgICAgICAgIHRoaXMuc2F2ZURhdGEuZXF1aXBwZWRQb2xlSWQgPSB0aGlzLmxldmVsRGVmLnVubG9ja3NQb2xlSWQ7XG4gICAgICAgICAgdGhpcy5wZW5kaW5nVW5sb2NrUG9sZUlkID0gdGhpcy5sZXZlbERlZi51bmxvY2tzUG9sZUlkO1xuICAgICAgICB9XG4gICAgICAgIHZvaWQgc2F2ZVByb2dyZXNzKHRoaXMuc2F2ZURhdGEpO1xuICAgICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2NlbGVicmF0aW5nJykge1xuICAgICAgaWYgKHRoaXMucGhhc2VUaW1lciA+PSAxLjc1KSB7XG4gICAgICAgIGlmICh0aGlzLnBlbmRpbmdVbmxvY2tQb2xlSWQpIHtcbiAgICAgICAgICBjb25zdCBwb2xlID0gZ2V0UG9sZUJ5SWQodGhpcy5wZW5kaW5nVW5sb2NrUG9sZUlkKTtcbiAgICAgICAgICBjb25zdCBpc0ZpbmFsZSA9IHRoaXMubGV2ZWxJbmRleCA9PT0gQ0FNUEFJR05fTEVWRUxTLmxlbmd0aCAtIDE7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5VW5sb2NrKCk7XG4gICAgICAgICAgdGhpcy5odWQuc2hvd1BvbGVVbmxvY2tNb2RhbChwb2xlLCBpc0ZpbmFsZSk7XG4gICAgICAgICAgdGhpcy5wZW5kaW5nVW5sb2NrUG9sZUlkID0gbnVsbDtcbiAgICAgICAgfSBlbHNlIGlmICghdGhpcy5odWQuaXNNb2RhbE9wZW4oKSkge1xuICAgICAgICAgIHRoaXMubG9hZExldmVsKHRoaXMubGV2ZWxJbmRleCArIDEpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICd3YWxraW5nX2ZhaWwnKSB7XG4gICAgICBjb25zdCB0YXJnZXRGYWlsTm9ybSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWF4KDAuMjQsIHRoaXMuZ2V0UGVnTm9ybVgoKSksIDAuMjQsIDAuODUpO1xuICAgICAgdGhpcy5hY3JvYmF0Tm9ybVggKz0gMC4zOCAqIGR0O1xuICAgICAgdGhpcy5zYWdUYXJnZXRYID0gUGhhc2VyLk1hdGguQ2xhbXAodGhpcy5hY3JvYmF0Tm9ybVgsIDAuMSwgMC45KTtcblxuICAgICAgLy8gUm9wZSBiZWdpbnMgc2FnZ2luZyBub3RpY2VhYmx5IGFzIGFjcm9iYXQgc3RlcHMgb3V0XG4gICAgICBjb25zdCBwcm9ncmVzcyA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuYWNyb2JhdE5vcm1YIC8gdGFyZ2V0RmFpbE5vcm0sIDAsIDEpO1xuICAgICAgdGhpcy5zYWdBbW91bnQgPSBwcm9ncmVzcyAqIDQ2O1xuXG4gICAgICBpZiAodGhpcy5hY3JvYmF0Tm9ybVggPj0gdGFyZ2V0RmFpbE5vcm0pIHtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdib3VuY2luZyc7XG4gICAgICAgIHRoaXMucGhhc2VUaW1lciA9IDA7XG4gICAgICAgIHRoaXMuc2FnQW1vdW50ID0gOTY7XG4gICAgICAgIHRoaXMuc2FnVmVsb2NpdHkgPSAwO1xuICAgICAgICB0aGlzLmJvdW5jZVN0YXJ0WCA9IHRoaXMuYWNyb2JhdE5vcm1YO1xuICAgICAgICB0aGlzLmJvdW5jZVN0YXJ0WSA9IHRoaXMuZ2V0V2lyZVlBdE5vcm0odGhpcy5hY3JvYmF0Tm9ybVgpIC0gdGhpcy53aXJlWTtcbiAgICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgICB0aGlzLmFjcm9iYXQucGxheSgnd29iYmxlJywgdHJ1ZSk7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNhZ0JvaW5nKCk7XG4gICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE4MCwgMC4wMDYpO1xuICAgICAgICB0aGlzLmh1ZC5zaG93VG9hc3QodGhpcy5sYXN0RmVlZGJhY2ssICdlcnJvcicsIDYyMDApO1xuICAgICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5waGFzZSA9PT0gJ2JvdW5jaW5nJykge1xuICAgICAgY29uc3QgZHVyYXRpb24gPSAwLjg1O1xuICAgICAgY29uc3QgdCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucGhhc2VUaW1lciAvIGR1cmF0aW9uLCAwLCAxKTtcblxuICAgICAgLy8gU3ByaW5nLW9zY2lsbGF0ZSByb3BlIGJhY2sgdG8gdGF1dFxuICAgICAgY29uc3Qgc3ByaW5nRm9yY2UgPSAtdGhpcy5zYWdBbW91bnQgKiA0OCAtIHRoaXMuc2FnVmVsb2NpdHkgKiA1LjI7XG4gICAgICB0aGlzLnNhZ1ZlbG9jaXR5ICs9IHNwcmluZ0ZvcmNlICogZHQ7XG4gICAgICB0aGlzLnNhZ0Ftb3VudCArPSB0aGlzLnNhZ1ZlbG9jaXR5ICogZHQ7XG5cbiAgICAgIC8vIFBhcmFib2xpYyBib3VuY2Ugc2FmZWx5IGJhY2sgdG8gbGVmdCBwbGF0Zm9ybVxuICAgICAgdGhpcy5hY3JvYmF0Tm9ybVggPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5ib3VuY2VTdGFydFgsIC0wLjA1NSwgdCk7XG4gICAgICBjb25zdCBhcmNMaWZ0ID0gTWF0aC5zaW4odCAqIE1hdGguUEkpICogMTEwO1xuICAgICAgY29uc3QgYmFzZU9mZnNldCA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLmJvdW5jZVN0YXJ0WSwgMCwgdCk7XG4gICAgICB0aGlzLmFjcm9iYXRZT2Zmc2V0ID0gYmFzZU9mZnNldCAtIGFyY0xpZnQ7XG4gICAgICB0aGlzLmFjcm9iYXRSb3QgPSBNYXRoLnNpbih0ICogTWF0aC5QSSAqIDMpICogMC4yMiAqICgxIC0gdCk7XG5cbiAgICAgIGlmICh0ID49IDEpIHtcbiAgICAgICAgdGhpcy5waGFzZSA9ICdzZXR1cCc7XG4gICAgICAgIHRoaXMucGhhc2VUaW1lciA9IDA7XG4gICAgICAgIHRoaXMuYWNyb2JhdE5vcm1YID0gLTAuMDU1O1xuICAgICAgICB0aGlzLmFjcm9iYXRZT2Zmc2V0ID0gMDtcbiAgICAgICAgdGhpcy5hY3JvYmF0Um90ID0gMDtcbiAgICAgICAgdGhpcy5zYWdBbW91bnQgPSAwO1xuICAgICAgICB0aGlzLnNhZ1ZlbG9jaXR5ID0gMDtcbiAgICAgICAgdGhpcy5hY3JvYmF0LnN0b3AoKTtcbiAgICAgICAgdGhpcy5hY3JvYmF0LnNldFRleHR1cmUoJ2Fjcm9iYXRfaWRsZScpO1xuICAgICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3BhcmtzKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb2xvcjogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBhbmdsZSA9IChNYXRoLlBJICogMiAqIGkpIC8gY291bnQgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAwLjM1O1xuICAgICAgY29uc3Qgc3BlZWQgPSA3NSArIE1hdGgucmFuZG9tKCkgKiAxNzA7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSA0MCxcbiAgICAgICAgY29sb3IsXG4gICAgICAgIHJhZGl1czogMi41ICsgTWF0aC5yYW5kb20oKSAqIDMuNSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMC40NSArIE1hdGgucmFuZG9tKCkgKiAwLjM1LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkNvbmZldHRpKHg6IG51bWJlciwgeTogbnVtYmVyLCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgcGFsZXR0ZSA9IFsweGZmZDE2NiwgMHg1Y2UxZTYsIDB4ZmY1ZDczLCAweDM4ZDk5NiwgMHhjNzdkZmYsIDB4ZmZmZmZmXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZ2xlID0gLU1hdGguUEkgKiAwLjUgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxLjk7XG4gICAgICBjb25zdCBzcGVlZCA9IDEzMCArIE1hdGgucmFuZG9tKCkgKiAyNDA7XG4gICAgICB0aGlzLmNvbmZldHRpLnB1c2goe1xuICAgICAgICB4OiB4ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogODAsXG4gICAgICAgIHksXG4gICAgICAgIHZ4OiBNYXRoLmNvcyhhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICBjb2xvcjogcGFsZXR0ZVtpICUgcGFsZXR0ZS5sZW5ndGhdLFxuICAgICAgICBzaXplOiA1ICsgTWF0aC5yYW5kb20oKSAqIDUsXG4gICAgICAgIHJvdDogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICB2cm90OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiA5LFxuICAgICAgICBsaWZlOiAwLFxuICAgICAgICBtYXhMaWZlOiAxLjQgKyBNYXRoLnJhbmRvbSgpICogMC44LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVQYXJ0aWNsZXMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3BhcmtzW2ldO1xuICAgICAgcy5saWZlICs9IGR0O1xuICAgICAgaWYgKHMubGlmZSA+PSBzLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5zcGFya3Muc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHMueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLnkgKz0gcy52eSAqIGR0O1xuICAgICAgcy52eSArPSAyNjAgKiBkdDtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5jb25mZXR0aS5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMuY29uZmV0dGlbaV07XG4gICAgICBjLmxpZmUgKz0gZHQ7XG4gICAgICBpZiAoYy5saWZlID49IGMubWF4TGlmZSkge1xuICAgICAgICB0aGlzLmNvbmZldHRpLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBjLnggKz0gYy52eCAqIGR0O1xuICAgICAgYy55ICs9IGMudnkgKiBkdDtcbiAgICAgIGMudnkgKz0gMjkwICogZHQ7XG4gICAgICBjLnZ4ICo9IDAuOTk7XG4gICAgICBjLnJvdCArPSBjLnZyb3QgKiBkdDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckR5bmFtaWNWaXN1YWxzKCk6IHZvaWQge1xuICAgIC8vIDEuIFR3aW5rbGluZyB0d2lsaWdodCBzdGFyc1xuICAgIHRoaXMuc3RhckdmeC5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnN0YXJzKSB7XG4gICAgICBjb25zdCBhbHBoYSA9IDAuMzUgKyAwLjY1ICogKDAuNSArIDAuNSAqIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIHMuc3BlZWQgKyBzLnBoYXNlKSk7XG4gICAgICB0aGlzLnN0YXJHZnguZmlsbFN0eWxlKDB4ZmZmNmQ2LCBhbHBoYSk7XG4gICAgICB0aGlzLnN0YXJHZnguZmlsbENpcmNsZShzLm54ICogdGhpcy52aWV3Vywgcy5ueSAqIHRoaXMudmlld0gsIHMucmFkaXVzKTtcbiAgICB9XG5cbiAgICAvLyAyLiBTcG90bGlnaHQgYmVhbVxuICAgIHRoaXMuc3BvdGxpZ2h0R2Z4LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuc3BvdGxpZ2h0QWxwaGEgPiAwLjAxKSB7XG4gICAgICBjb25zdCB0b3BYID0gdGhpcy5zcG90bGlnaHRYIC0gNDA7XG4gICAgICBjb25zdCBzcHJlYWQgPSA5NTtcbiAgICAgIHRoaXMuc3BvdGxpZ2h0R2Z4LmZpbGxTdHlsZSgweGZmZjNiMCwgMC4yMiAqIHRoaXMuc3BvdGxpZ2h0QWxwaGEpO1xuICAgICAgdGhpcy5zcG90bGlnaHRHZnguZmlsbFRyaWFuZ2xlKFxuICAgICAgICB0b3BYLFxuICAgICAgICAwLFxuICAgICAgICB0aGlzLnNwb3RsaWdodFggLSBzcHJlYWQsXG4gICAgICAgIHRoaXMud2lyZVkgKyA2MCxcbiAgICAgICAgdGhpcy5zcG90bGlnaHRYICsgc3ByZWFkLFxuICAgICAgICB0aGlzLndpcmVZICsgNjAsXG4gICAgICApO1xuICAgICAgdGhpcy5zcG90bGlnaHRHZnguZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjE0ICogdGhpcy5zcG90bGlnaHRBbHBoYSk7XG4gICAgICB0aGlzLnNwb3RsaWdodEdmeC5maWxsVHJpYW5nbGUoXG4gICAgICAgIHRvcFgsXG4gICAgICAgIDAsXG4gICAgICAgIHRoaXMuc3BvdGxpZ2h0WCAtIHNwcmVhZCAqIDAuNDUsXG4gICAgICAgIHRoaXMud2lyZVkgKyA2MCxcbiAgICAgICAgdGhpcy5zcG90bGlnaHRYICsgc3ByZWFkICogMC40NSxcbiAgICAgICAgdGhpcy53aXJlWSArIDYwLFxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyAzLiBHbG93aW5nIHRpZ2h0cm9wZSwgZXF1YWwtaW50ZXJ2YWwgYXJjcywgYW5kIHRpY2sgbWFya3NcbiAgICB0aGlzLndpcmVHZnguY2xlYXIoKTtcbiAgICBjb25zdCBpc1BsYXlpbmcgPSB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIGNvbnN0IHRvdGFsVGlja3MgPSB0aGlzLmxldmVsRGVmLm1heFdob2xlICogdGhpcy5wYXJ0aXRpb25zUGVyV2hvbGU7XG4gICAgY29uc3QgcGVnTm9ybSA9IHRoaXMuZ2V0UGVnTm9ybVgoKTtcblxuICAgIC8vIERyYXcgZXF1YWwtaW50ZXJ2YWwgaG9wIGFyY2hlcyBiZWxvdyB3aXJlIHdoZW4gcGxheWluZ1xuICAgIGlmIChpc1BsYXlpbmcgJiYgdGhpcy5wYXJ0aXRpb25zUGVyV2hvbGUgPiAxKSB7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRvdGFsVGlja3M7IGkrKykge1xuICAgICAgICBjb25zdCB4MSA9IHRoaXMud2lyZUxlZnRYICsgKGkgLyB0b3RhbFRpY2tzKSAqIHRoaXMud2lyZVNwYW47XG4gICAgICAgIGNvbnN0IHgyID0gdGhpcy53aXJlTGVmdFggKyAoKGkgKyAxKSAvIHRvdGFsVGlja3MpICogdGhpcy53aXJlU3BhbjtcbiAgICAgICAgY29uc3QgbWlkWCA9ICh4MSArIHgyKSAqIDAuNTtcbiAgICAgICAgY29uc3QgaXNDb3VudGVkID0gaSA8IHRoaXMucGVnVGljaztcbiAgICAgICAgY29uc3QgYXJjRGVwdGggPSBNYXRoLm1pbigyOCwgKHgyIC0geDEpICogMC4yOCk7XG5cbiAgICAgICAgdGhpcy53aXJlR2Z4LmxpbmVTdHlsZShcbiAgICAgICAgICBpc0NvdW50ZWQgPyAzLjUgOiAyLFxuICAgICAgICAgIGlzQ291bnRlZCA/IDB4NWNlMWU2IDogMHg5Yjg5ZDksXG4gICAgICAgICAgaXNDb3VudGVkID8gMC45MiA6IDAuNDIsXG4gICAgICAgICk7XG4gICAgICAgIHRoaXMud2lyZUdmeC5iZWdpblBhdGgoKTtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSAxMDtcbiAgICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPD0gc3RlcHM7IHMrKykge1xuICAgICAgICAgIGNvbnN0IHUgPSBzIC8gc3RlcHM7XG4gICAgICAgICAgY29uc3QgYXggPSBQaGFzZXIuTWF0aC5MaW5lYXIoeDEsIHgyLCB1KTtcbiAgICAgICAgICBjb25zdCBheSA9IHRoaXMuZ2V0V2lyZVlBdE5vcm0oKGF4IC0gdGhpcy53aXJlTGVmdFgpIC8gdGhpcy53aXJlU3BhbikgKyBNYXRoLnNpbih1ICogTWF0aC5QSSkgKiBhcmNEZXB0aCArIDg7XG4gICAgICAgICAgaWYgKHMgPT09IDApIHRoaXMud2lyZUdmeC5tb3ZlVG8oYXgsIGF5KTtcbiAgICAgICAgICBlbHNlIHRoaXMud2lyZUdmeC5saW5lVG8oYXgsIGF5KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLndpcmVHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgICAgIC8vIFNtYWxsIGRvdCBhdCBhcmNoIGFwZXggZm9yIGNvdW50ZWQgaG9wc1xuICAgICAgICBpZiAoaXNDb3VudGVkKSB7XG4gICAgICAgICAgdGhpcy53aXJlR2Z4LmZpbGxTdHlsZSgweDVjZTFlNiwgMC45NSk7XG4gICAgICAgICAgdGhpcy53aXJlR2Z4LmZpbGxDaXJjbGUobWlkWCwgdGhpcy5nZXRXaXJlWUF0Tm9ybSgobWlkWCAtIHRoaXMud2lyZUxlZnRYKSAvIHRoaXMud2lyZVNwYW4pICsgYXJjRGVwdGggKyA4LCAzKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIERyYXcgb3V0ZXIgZ2xvdyAmIG1haW4gZ2xvd2luZyByb3BlXG4gICAgY29uc3Qgc2VnbWVudHMgPSA0ODtcbiAgICBjb25zdCByb3BlR2xvd0NvbG9yID0gdGhpcy5waGFzZSA9PT0gJ2JvdW5jaW5nJyB8fCB0aGlzLnBoYXNlID09PSAnd2Fsa2luZ19mYWlsJyA/IDB4ZmY1ZDczIDogMHhmZmQxNjY7XG4gICAgdGhpcy53aXJlR2Z4LmxpbmVTdHlsZSgxMiwgcm9wZUdsb3dDb2xvciwgMC4yMik7XG4gICAgdGhpcy5zdHJva2VSb3BlKHNlZ21lbnRzKTtcbiAgICB0aGlzLndpcmVHZngubGluZVN0eWxlKDYsIHJvcGVHbG93Q29sb3IsIDAuNjUpO1xuICAgIHRoaXMuc3Ryb2tlUm9wZShzZWdtZW50cyk7XG4gICAgdGhpcy53aXJlR2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZmZmOGRjLCAxKTtcbiAgICB0aGlzLnN0cm9rZVJvcGUoc2VnbWVudHMpO1xuXG4gICAgLy8gRHJhdyB0aWNrIG1hcmtzICYgb3B0aW9uYWwgc3VidGxlIHRpY2sgbnVtZXJhbHNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMudGlja0xhYmVscy5sZW5ndGg7IGkrKykge1xuICAgICAgdGhpcy50aWNrTGFiZWxzW2ldLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIGlmIChpc1BsYXlpbmcpIHtcbiAgICAgIGZvciAobGV0IGsgPSAwOyBrIDw9IHRvdGFsVGlja3M7IGsrKykge1xuICAgICAgICBjb25zdCBub3JtID0gayAvIHRvdGFsVGlja3M7XG4gICAgICAgIGNvbnN0IHR4ID0gdGhpcy53aXJlTGVmdFggKyBub3JtICogdGhpcy53aXJlU3BhbjtcbiAgICAgICAgY29uc3QgdHkgPSB0aGlzLmdldFdpcmVZQXROb3JtKG5vcm0pO1xuICAgICAgICBjb25zdCBpc1dob2xlID0gayAlIHRoaXMucGFydGl0aW9uc1Blcldob2xlID09PSAwO1xuICAgICAgICBjb25zdCBpc1BlZyA9IGsgPT09IHRoaXMucGVnVGljaztcblxuICAgICAgICBjb25zdCB0aWNrSGFsZkggPSBpc1dob2xlID8gMTYgOiAxMTtcbiAgICAgICAgdGhpcy53aXJlR2Z4LmxpbmVTdHlsZShcbiAgICAgICAgICBpc1dob2xlID8gNCA6IGlzUGVnID8gMy41IDogMi41LFxuICAgICAgICAgIGlzUGVnID8gMHg1Y2UxZTYgOiBpc1dob2xlID8gMHhmZmQxNjYgOiAweGU5ZTJmZixcbiAgICAgICAgICAxLFxuICAgICAgICApO1xuICAgICAgICB0aGlzLndpcmVHZngubGluZUJldHdlZW4odHgsIHR5IC0gdGlja0hhbGZILCB0eCwgdHkgKyB0aWNrSGFsZkgpO1xuXG4gICAgICAgIC8vIEdsb3dpbmcgbm9kZSBkb3Qgb24gdGlja1xuICAgICAgICB0aGlzLndpcmVHZnguZmlsbFN0eWxlKGlzUGVnID8gMHg1Y2UxZTYgOiBpc1dob2xlID8gMHhmZmYzYzQgOiAweGM4YmZlOCwgMSk7XG4gICAgICAgIHRoaXMud2lyZUdmeC5maWxsQ2lyY2xlKHR4LCB0eSwgaXNXaG9sZSA/IDUgOiBpc1BlZyA/IDUuNSA6IDMuNSk7XG5cbiAgICAgICAgLy8gU2hvdyBzdWJ0bGUgZnJhY3Rpb24gdGljayBsYWJlbHMgaWYgbm90IHRvbyBjcm93ZGVkXG4gICAgICAgIGlmICghaXNXaG9sZSAmJiBrIDwgdGhpcy50aWNrTGFiZWxzLmxlbmd0aCAmJiB0b3RhbFRpY2tzIDw9IDEyKSB7XG4gICAgICAgICAgdGhpcy50aWNrTGFiZWxzW2tdXG4gICAgICAgICAgICAuc2V0VGV4dChgJHtrfS8ke3RoaXMucGFydGl0aW9uc1Blcldob2xlfWApXG4gICAgICAgICAgICAuc2V0UG9zaXRpb24odHgsIHR5ICsgMjApXG4gICAgICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDQuIFNhZmV0eSBwZWcgcG9zaXRpb24gJiBsYWJlbFxuICAgIGNvbnN0IHBlZ1Zpc2libGUgPSBpc1BsYXlpbmc7XG4gICAgdGhpcy5wZWdTcHJpdGUuc2V0VmlzaWJsZShwZWdWaXNpYmxlKTtcbiAgICB0aGlzLnBlZ0xhYmVsLnNldFZpc2libGUocGVnVmlzaWJsZSk7XG4gICAgaWYgKHBlZ1Zpc2libGUpIHtcbiAgICAgIGNvbnN0IHBlZ1ggPSB0aGlzLndpcmVMZWZ0WCArIHBlZ05vcm0gKiB0aGlzLndpcmVTcGFuO1xuICAgICAgY29uc3QgcGVnWSA9IHRoaXMuZ2V0V2lyZVlBdE5vcm0ocGVnTm9ybSkgKyB0aGlzLnBlZ0hhbW1lckRpcCAqIDg7XG4gICAgICB0aGlzLnBlZ1Nwcml0ZS5zZXRQb3NpdGlvbihwZWdYLCBwZWdZICsgNik7XG4gICAgICB0aGlzLnBlZ0xhYmVsXG4gICAgICAgIC5zZXRUZXh0KGAke3RoaXMucGVnVGlja30vJHt0aGlzLnBhcnRpdGlvbnNQZXJXaG9sZX1gKVxuICAgICAgICAuc2V0UG9zaXRpb24ocGVnWCwgcGVnWSAtIHRoaXMucGVnU3ByaXRlLmRpc3BsYXlIZWlnaHQgKiAwLjkyKTtcblxuICAgICAgLy8gU3VidGxlIGVtZXJhbGQgdGludCB3aGVuIGxvY2tlZCBzdWNjZXNzZnVsbHlcbiAgICAgIGlmICh0aGlzLnBoYXNlID09PSAnd2Fsa2luZ19zdWNjZXNzJyAmJiB0aGlzLnBlZ1Bhc3NlZFNwb3RsaWdodCkge1xuICAgICAgICB0aGlzLnBlZ1Nwcml0ZS5zZXRUaW50KDB4ODBmZmRiKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5waGFzZSA9PT0gJ2JvdW5jaW5nJykge1xuICAgICAgICB0aGlzLnBlZ1Nwcml0ZS5zZXRUaW50KDB4ZmY4ZmEzKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucGVnU3ByaXRlLmNsZWFyVGludCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDUuIEFjcm9iYXQgcG9zaXRpb24gJiBlcXVpcHBlZCB0cmljayBiYWxhbmNlIHBvbGUgZ2xvd1xuICAgIGNvbnN0IGFjcm9YID0gdGhpcy53aXJlTGVmdFggKyB0aGlzLmFjcm9iYXROb3JtWCAqIHRoaXMud2lyZVNwYW47XG4gICAgY29uc3QgYWNyb0Jhc2VZID1cbiAgICAgIHRoaXMuYWNyb2JhdE5vcm1YIDwgMCB8fCB0aGlzLmFjcm9iYXROb3JtWCA+IDFcbiAgICAgICAgPyB0aGlzLndpcmVZXG4gICAgICAgIDogdGhpcy5nZXRXaXJlWUF0Tm9ybSh0aGlzLmFjcm9iYXROb3JtWCk7XG4gICAgY29uc3QgYWNyb1kgPSBhY3JvQmFzZVkgKyB0aGlzLmFjcm9iYXRZT2Zmc2V0O1xuICAgIHRoaXMuYWNyb2JhdC5zZXRQb3NpdGlvbihhY3JvWCwgYWNyb1kpLnNldFJvdGF0aW9uKHRoaXMuYWNyb2JhdFJvdCk7XG5cbiAgICAvLyBEcmF3IGVxdWlwcGVkIFRyaWNrIEJhbGFuY2UgUG9sZSBtYWdpY2FsIGF1cmEgKG5vIGR1cGxpY2F0ZSBiYXIgb3ZlciB0aGUgc3ByaXRlJ3MgZHJhd24gcG9sZSlcbiAgICBjb25zdCBwb2xlID0gZ2V0UG9sZUJ5SWQodGhpcy5zYXZlRGF0YS5lcXVpcHBlZFBvbGVJZCk7XG4gICAgdGhpcy5wb2xlQXVyYUdmeC5jbGVhcigpO1xuICAgIGNvbnN0IHB1bHNlID0gMC43ICsgMC4zICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNS41KTtcbiAgICBpZiAocG9sZS5pZCAhPT0gJ2dvbGRlbicpIHtcbiAgICAgIGNvbnN0IGF1cmFZID0gYWNyb1kgLSB0aGlzLmFjcm9iYXQuZGlzcGxheUhlaWdodCAqIDAuNDU7XG4gICAgICB0aGlzLnBvbGVBdXJhR2Z4LmZpbGxTdHlsZShwb2xlLmdsb3dDb2xvciwgMC4xNCAqIHB1bHNlKTtcbiAgICAgIHRoaXMucG9sZUF1cmFHZnguZmlsbENpcmNsZShhY3JvWCwgYXVyYVksIHRoaXMuYWNyb2JhdC5kaXNwbGF5V2lkdGggKiAwLjM2KTtcbiAgICAgIHRoaXMucG9sZUF1cmFHZngubGluZVN0eWxlKDIsIHBvbGUucHJpbWFyeUNvbG9yLCAwLjM1ICogcHVsc2UpO1xuICAgICAgdGhpcy5wb2xlQXVyYUdmeC5zdHJva2VDaXJjbGUoYWNyb1gsIGF1cmFZLCB0aGlzLmFjcm9iYXQuZGlzcGxheVdpZHRoICogKDAuMjggKyAwLjA0ICogcHVsc2UpKTtcbiAgICB9XG5cbiAgICAvLyA2LiBTcGFya3MgJiBjb25mZXR0aVxuICAgIHRoaXMuZnhHZnguY2xlYXIoKTtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcGFya3MpIHtcbiAgICAgIGNvbnN0IGEgPSAxIC0gcy5saWZlIC8gcy5tYXhMaWZlO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUocy5jb2xvciwgYSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUocy54LCBzLnksIHMucmFkaXVzICogYSk7XG4gICAgfVxuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmNvbmZldHRpKSB7XG4gICAgICBjb25zdCBhID0gTWF0aC5taW4oMSwgKDEgLSBjLmxpZmUgLyBjLm1heExpZmUpICogMS41KTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKGMuY29sb3IsIGEpO1xuICAgICAgdGhpcy5meEdmeC5maWxsUmVjdChjLnggLSBjLnNpemUgKiAwLjUsIGMueSAtIGMuc2l6ZSAqIDAuMywgYy5zaXplLCBjLnNpemUgKiAwLjYpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Ryb2tlUm9wZShzZWdtZW50czogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy53aXJlR2Z4LmJlZ2luUGF0aCgpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHNlZ21lbnRzOyBpKyspIHtcbiAgICAgIGNvbnN0IHUgPSBpIC8gc2VnbWVudHM7XG4gICAgICBjb25zdCB4ID0gdGhpcy53aXJlTGVmdFggKyB1ICogdGhpcy53aXJlU3BhbjtcbiAgICAgIGNvbnN0IHkgPSB0aGlzLmdldFdpcmVZQXROb3JtKHUpO1xuICAgICAgaWYgKGkgPT09IDApIHRoaXMud2lyZUdmeC5tb3ZlVG8oeCwgeSk7XG4gICAgICBlbHNlIHRoaXMud2lyZUdmeC5saW5lVG8oeCwgeSk7XG4gICAgfVxuICAgIHRoaXMud2lyZUdmeC5zdHJva2VQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWQudXBkYXRlU3RhdHMoXG4gICAgICB0aGlzLmxldmVsSW5kZXgsXG4gICAgICB0aGlzLmxldmVsRGVmLFxuICAgICAgdGhpcy5zY29yZSxcbiAgICAgIHRoaXMuc3RyZWFrLFxuICAgICAgdGhpcy5wYXJ0aXRpb25zUGVyV2hvbGUsXG4gICAgICB0aGlzLnBlZ1RpY2ssXG4gICAgICB0aGlzLnBoYXNlLFxuICAgICk7XG4gICAgY29uc3QgcG9sZSA9IGdldFBvbGVCeUlkKHRoaXMuc2F2ZURhdGEuZXF1aXBwZWRQb2xlSWQpO1xuICAgIHRoaXMuaHVkLnVwZGF0ZVBvbGUocG9sZSwgdGhpcy5zYXZlRGF0YS51bmxvY2tlZFBvbGVzLmxlbmd0aCk7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyR2FtZUhhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBzZWxmID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBzY3JlZW46IHNlbGYuc2NyZWVuLFxuICAgICAgICAgIHNjb3JlOiBzZWxmLnNjb3JlLFxuICAgICAgICAgIHN0cmVhazogc2VsZi5zdHJlYWssXG4gICAgICAgICAgbGV2ZWw6IHNlbGYubGV2ZWxJbmRleCArIDEsXG4gICAgICAgICAgbWF4V2hvbGU6IHNlbGYubGV2ZWxEZWYubWF4V2hvbGUsXG4gICAgICAgICAgdGFyZ2V0OiB7XG4gICAgICAgICAgICBudW1lcmF0b3I6IHNlbGYubGV2ZWxEZWYubnVtZXJhdG9yLFxuICAgICAgICAgICAgZGVub21pbmF0b3I6IHNlbGYubGV2ZWxEZWYuZGVub21pbmF0b3IsXG4gICAgICAgICAgfSxcbiAgICAgICAgICBwYXJ0aXRpb25zUGVyV2hvbGU6IHNlbGYucGFydGl0aW9uc1Blcldob2xlLFxuICAgICAgICAgIHBlZ1RpY2s6IHNlbGYucGVnVGljayxcbiAgICAgICAgICBwaGFzZTogc2VsZi5waGFzZSxcbiAgICAgICAgICBlcXVpcHBlZFBvbGU6IHNlbGYuc2F2ZURhdGEuZXF1aXBwZWRQb2xlSWQsXG4gICAgICAgICAgdW5sb2NrZWRQb2xlczogWy4uLnNlbGYuc2F2ZURhdGEudW5sb2NrZWRQb2xlc10sXG4gICAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgICAgcGxheWVyOiB7XG4gICAgICAgICAgICB4OiBNYXRoLnJvdW5kKHNlbGYuYWNyb2JhdD8ueCA/PyAwKSxcbiAgICAgICAgICAgIHk6IE1hdGgucm91bmQoc2VsZi5hY3JvYmF0Py55ID8/IDApLFxuICAgICAgICAgIH0sXG4gICAgICAgICAgbGFzdEZlZWRiYWNrOiBzZWxmLmxhc3RGZWVkYmFjayxcbiAgICAgICAgfTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHNlbGYuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNlbGYuaXNQYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2VsZi5pc1BhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHNldFBhcnRpdGlvbnMobjogbnVtYmVyKSB7XG4gICAgICAgIHNlbGYuc2V0UGFydGl0aW9ucyhuKTtcbiAgICAgIH0sXG4gICAgICBzZXRQZWdUaWNrKHRpY2s6IG51bWJlcikge1xuICAgICAgICBzZWxmLnNldFBlZ1RpY2sodGljayk7XG4gICAgICB9LFxuICAgICAgdHJpZ2dlcldhbGsoKSB7XG4gICAgICAgIHNlbGYudHJpZ2dlcldhbGsoKTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoKSB7XG4gICAgICAgIHNlbGYuc3RhcnRHYW1lKCk7XG4gICAgICB9LFxuICAgICAgbmV4dExldmVsKCkge1xuICAgICAgICBzZWxmLmxvYWRMZXZlbChzZWxmLmxldmVsSW5kZXggKyAxKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQmFsYW5jZVBvbGVEZWYsIExldmVsRGVmIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQkFMQU5DRV9QT0xFUzogQmFsYW5jZVBvbGVEZWZbXSA9IFtcbiAge1xuICAgIGlkOiAnZ29sZGVuJyxcbiAgICBuYW1lOiAnR29sZGVuIFBvbGUnLFxuICAgIGRlc2NyaXB0aW9uOiAnQSBjbGFzc2ljIGdpbGRlZCBjYXJuaXZhbCBwb2xlIHdpdGggd2FybSBsYW50ZXJuIHRpcHMuJyxcbiAgICBwcmltYXJ5Q29sb3I6IDB4ZmZkMTY2LFxuICAgIGdsb3dDb2xvcjogMHhmZmI3MDMsXG4gICAgdGlwQ29sb3I6IDB4ZmZmM2M0LFxuICAgIGNzc0dyYWRpZW50OiAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjZmZmM2M0LCAjZmZkMTY2LCAjZmY5ZjFjLCAjZmZkMTY2LCAjZmZmM2M0KScsXG4gICAgc3dhdGNoSGV4OiAnI2ZmZDE2NicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ25lb25fc3RhcicsXG4gICAgbmFtZTogJ05lb24gU3RhciBQb2xlJyxcbiAgICBkZXNjcmlwdGlvbjogJ0NyYWNrbGluZyBjeWFuIHN0YXJsaWdodCBmb3IgZmVhcmxlc3MgdGlnaHRyb3BlIHdhbGtlcnMhJyxcbiAgICBwcmltYXJ5Q29sb3I6IDB4NWNlMWU2LFxuICAgIGdsb3dDb2xvcjogMHgwMGI0ZDgsXG4gICAgdGlwQ29sb3I6IDB4ZTBmYmZmLFxuICAgIGNzc0dyYWRpZW50OiAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjZTBmYmZmLCAjNWNlMWU2LCAjMDA3N2I2LCAjNWNlMWU2LCAjZTBmYmZmKScsXG4gICAgc3dhdGNoSGV4OiAnIzVjZTFlNicsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3R3aW5fZmxhbWUnLFxuICAgIG5hbWU6ICdUd2luLUZsYW1lIFBvbGUnLFxuICAgIGRlc2NyaXB0aW9uOiAnQmxhemluZyBydWJ5LWFuZC1lbWJlciBmbGFyZXMgYXQgYm90aCBlbmRzIG9mIHRoZSB3aXJlIScsXG4gICAgcHJpbWFyeUNvbG9yOiAweGZmNWQ3MyxcbiAgICBnbG93Q29sb3I6IDB4ZmY5ZjFjLFxuICAgIHRpcENvbG9yOiAweGZmZTY2ZCxcbiAgICBjc3NHcmFkaWVudDogJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgI2ZmZTY2ZCwgI2ZmNWQ3MywgI2M5MTg0YSwgI2ZmNWQ3MywgI2ZmZTY2ZCknLFxuICAgIHN3YXRjaEhleDogJyNmZjVkNzMnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwcmlzbV9hcmMnLFxuICAgIG5hbWU6ICdQcmlzbSBBcmMgUG9sZScsXG4gICAgZGVzY3JpcHRpb246ICdTaGltbWVyaW5nIHJhaW5ib3ctdmlvbGV0IGNyeXN0YWwgYXJjIGZvciBiZXlvbmQtMSBtYXN0ZXJzIScsXG4gICAgcHJpbWFyeUNvbG9yOiAweGM3N2RmZixcbiAgICBnbG93Q29sb3I6IDB4MzhkOTk2LFxuICAgIHRpcENvbG9yOiAweGZmZDE2NixcbiAgICBjc3NHcmFkaWVudDogJ2xpbmVhci1ncmFkaWVudCg5MGRlZywgIzVjZTFlNiwgI2M3N2RmZiwgI2ZmNWQ3MywgI2ZmZDE2NiwgIzM4ZDk5NiknLFxuICAgIHN3YXRjaEhleDogJyNjNzdkZmYnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdjb3NtaWNfcmliYm9uJyxcbiAgICBuYW1lOiAnQ29zbWljIFJpYmJvbiBQb2xlJyxcbiAgICBkZXNjcmlwdGlvbjogJ0xlZ2VuZGFyeSBzdGFybGl0IGdyYW5kLWZpbmFsZSBwb2xlIG9mIHRoZSBDYW55b24gQ2Fybml2YWwhJyxcbiAgICBwcmltYXJ5Q29sb3I6IDB4MzhkOTk2LFxuICAgIGdsb3dDb2xvcjogMHhmZmQxNjYsXG4gICAgdGlwQ29sb3I6IDB4ZmZmZmZmLFxuICAgIGNzc0dyYWRpZW50OiAnbGluZWFyLWdyYWRpZW50KDkwZGVnLCAjZmZmZmZmLCAjMzhkOTk2LCAjZmZkMTY2LCAjNWNlMWU2LCAjZmZmZmZmKScsXG4gICAgc3dhdGNoSGV4OiAnIzM4ZDk5NicsXG4gIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0UG9sZUJ5SWQoaWQ6IHN0cmluZyk6IEJhbGFuY2VQb2xlRGVmIHtcbiAgcmV0dXJuIEJBTEFOQ0VfUE9MRVMuZmluZCgocCkgPT4gcC5pZCA9PT0gaWQpID8/IEJBTEFOQ0VfUE9MRVNbMF07XG59XG5cbmV4cG9ydCBjb25zdCBDQU1QQUlHTl9MRVZFTFM6IExldmVsRGVmW10gPSBbXG4gIC8vIEFjdCAxOiAwIHRvIDEgKEhhbHZlcywgVGhpcmRzLCBGb3VydGhzKVxuICB7IGlkOiAxLCBudW1lcmF0b3I6IDEsIGRlbm9taW5hdG9yOiAyLCBtYXhXaG9sZTogMSwgYWN0VGl0bGU6ICcwIHRvIDEgV2lyZScgfSxcbiAgeyBpZDogMiwgbnVtZXJhdG9yOiAxLCBkZW5vbWluYXRvcjogMywgbWF4V2hvbGU6IDEsIGFjdFRpdGxlOiAnMCB0byAxIFdpcmUnIH0sXG4gIHsgaWQ6IDMsIG51bWVyYXRvcjogMywgZGVub21pbmF0b3I6IDQsIG1heFdob2xlOiAxLCBhY3RUaXRsZTogJzAgdG8gMSBXaXJlJywgdW5sb2Nrc1BvbGVJZDogJ25lb25fc3RhcicgfSxcbiAgeyBpZDogNCwgbnVtZXJhdG9yOiAyLCBkZW5vbWluYXRvcjogMywgbWF4V2hvbGU6IDEsIGFjdFRpdGxlOiAnMCB0byAxIFdpcmUnIH0sXG5cbiAgLy8gQWN0IDI6IDAgdG8gMSAoRmlmdGhzLCBTaXh0aHMsIEVpZ2h0aHMpXG4gIHsgaWQ6IDUsIG51bWVyYXRvcjogMiwgZGVub21pbmF0b3I6IDUsIG1heFdob2xlOiAxLCBhY3RUaXRsZTogJzAgdG8gMSBXaXJlJyB9LFxuICB7IGlkOiA2LCBudW1lcmF0b3I6IDUsIGRlbm9taW5hdG9yOiA2LCBtYXhXaG9sZTogMSwgYWN0VGl0bGU6ICcwIHRvIDEgV2lyZScsIHVubG9ja3NQb2xlSWQ6ICd0d2luX2ZsYW1lJyB9LFxuICB7IGlkOiA3LCBudW1lcmF0b3I6IDUsIGRlbm9taW5hdG9yOiA4LCBtYXhXaG9sZTogMSwgYWN0VGl0bGU6ICcwIHRvIDEgV2lyZScgfSxcbiAgeyBpZDogOCwgbnVtZXJhdG9yOiAzLCBkZW5vbWluYXRvcjogNSwgbWF4V2hvbGU6IDEsIGFjdFRpdGxlOiAnMCB0byAxIFdpcmUnIH0sXG5cbiAgLy8gQWN0IDM6IEJleW9uZCAxICgwIHRvIDIgV2lyZSlcbiAgeyBpZDogOSwgbnVtZXJhdG9yOiAzLCBkZW5vbWluYXRvcjogMiwgbWF4V2hvbGU6IDIsIGFjdFRpdGxlOiAnMCB0byAyIFdpcmUgKEJleW9uZCAxKScgfSxcbiAgeyBpZDogMTAsIG51bWVyYXRvcjogNSwgZGVub21pbmF0b3I6IDQsIG1heFdob2xlOiAyLCBhY3RUaXRsZTogJzAgdG8gMiBXaXJlIChCZXlvbmQgMSknLCB1bmxvY2tzUG9sZUlkOiAncHJpc21fYXJjJyB9LFxuICB7IGlkOiAxMSwgbnVtZXJhdG9yOiA1LCBkZW5vbWluYXRvcjogMywgbWF4V2hvbGU6IDIsIGFjdFRpdGxlOiAnMCB0byAyIFdpcmUgKEJleW9uZCAxKScgfSxcbiAgeyBpZDogMTIsIG51bWVyYXRvcjogNywgZGVub21pbmF0b3I6IDQsIG1heFdob2xlOiAyLCBhY3RUaXRsZTogJzAgdG8gMiBXaXJlIChCZXlvbmQgMSknLCB1bmxvY2tzUG9sZUlkOiAnY29zbWljX3JpYmJvbicgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZUVuZGxlc3NMZXZlbChyb3VuZE51bWJlcjogbnVtYmVyKTogTGV2ZWxEZWYge1xuICBjb25zdCBkZW5zID0gWzIsIDMsIDQsIDUsIDYsIDhdO1xuICBjb25zdCBkZW4gPSBkZW5zWyhyb3VuZE51bWJlciAqIDUgKyAzKSAlIGRlbnMubGVuZ3RoXTtcbiAgY29uc3QgbWF4V2hvbGU6IDEgfCAyID0gcm91bmROdW1iZXIgJSAzID09PSAwID8gMSA6IDI7XG4gIGNvbnN0IG1pbk51bSA9IG1heFdob2xlID09PSAyID8gZGVuICsgMSA6IDE7XG4gIGNvbnN0IG1heE51bSA9IG1heFdob2xlID09PSAyID8gZGVuICogMiAtIDEgOiBkZW4gLSAxO1xuICBjb25zdCBzcGFuID0gTWF0aC5tYXgoMSwgbWF4TnVtIC0gbWluTnVtICsgMSk7XG4gIGNvbnN0IG51bWVyYXRvciA9IG1pbk51bSArICgocm91bmROdW1iZXIgKiA3ICsgMikgJSBzcGFuKTtcbiAgcmV0dXJuIHtcbiAgICBpZDogcm91bmROdW1iZXIsXG4gICAgbnVtZXJhdG9yLFxuICAgIGRlbm9taW5hdG9yOiBkZW4sXG4gICAgbWF4V2hvbGUsXG4gICAgYWN0VGl0bGU6IG1heFdob2xlID09PSAyID8gJ0VuY29yZTogMCB0byAyIFdpcmUnIDogJ0VuY29yZTogMCB0byAxIFdpcmUnLFxuICB9O1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0TGV2ZWxEZWYobGV2ZWxJbmRleDogbnVtYmVyKTogTGV2ZWxEZWYge1xuICBpZiAobGV2ZWxJbmRleCA8IENBTVBBSUdOX0xFVkVMUy5sZW5ndGgpIHtcbiAgICByZXR1cm4gQ0FNUEFJR05fTEVWRUxTW2xldmVsSW5kZXhdO1xuICB9XG4gIHJldHVybiBnZW5lcmF0ZUVuZGxlc3NMZXZlbChsZXZlbEluZGV4ICsgMSk7XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgR2FtZUF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2ZyYWN0aW9uX3RpZ2h0cm9wZV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2JnbV9jYXJuaXZhbC5tcDMnLFxuICAgICAgdGljazogJ2Fzc2V0cy9hdWRpby9zZnhfdGljay53YXYnLFxuICAgICAgcGVnU2xpZGU6ICdhc3NldHMvYXVkaW8vc2Z4X3BlZ19zbGlkZS53YXYnLFxuICAgICAgaGFtbWVyOiAnYXNzZXRzL2F1ZGlvL3NmeF9oYW1tZXIud2F2JyxcbiAgICAgIHNhZ0JvaW5nOiAnYXNzZXRzL2F1ZGlvL3NmeF9zYWdfYm9pbmcud2F2JyxcbiAgICAgIHNwb3RsaWdodDogJ2Fzc2V0cy9hdWRpby9zZnhfc3BvdGxpZ2h0LndhdicsXG4gICAgICBjaGVlcjogJ2Fzc2V0cy9hdWRpby9zZnhfY2hlZXIud2F2JyxcbiAgICAgIHVubG9jazogJ2Fzc2V0cy9hdWRpby9zZnhfdW5sb2NrLndhdicsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfdWlfY2xpY2sud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVRpY2socmF0ZSA9IDEpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCd0aWNrJywgeyB2b2x1bWU6IDAuNjUsIHJhdGUsIG1pbkdhcE1zOiAzNSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5UGVnU2xpZGUocmF0ZSA9IDEpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdwZWdTbGlkZScsIHsgdm9sdW1lOiAwLjU1LCByYXRlLCBtaW5HYXBNczogMzAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUhhbW1lcigpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdoYW1tZXInLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2FnQm9pbmcoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnc2FnQm9pbmcnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U3BvdGxpZ2h0KCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3Nwb3RsaWdodCcsIHsgdm9sdW1lOiAwLjc4IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlDaGVlcigpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdjaGVlcicsIHsgdm9sdW1lOiAwLjggfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVVubG9jaygpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCd1bmxvY2snLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC41IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHsgU2F2ZURhdGEgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBCQUxBTkNFX1BPTEVTIH0gZnJvbSAnLi4vZGF0YS9sZXZlbHMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdmcmFjdGlvbl90aWdodHJvcGVfc2F2ZV92MSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RTdHJlYWs6IDAsXG4gIGhpZ2hlc3RMZXZlbDogMCxcbiAgdW5sb2NrZWRQb2xlczogWydnb2xkZW4nXSxcbiAgZXF1aXBwZWRQb2xlSWQ6ICdnb2xkZW4nLFxufTtcblxuY29uc3QgVkFMSURfUE9MRV9JRFMgPSBuZXcgU2V0KEJBTEFOQ0VfUE9MRVMubWFwKChwKSA9PiBwLmlkKSk7XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUHJvZ3Jlc3MoKTogUHJvbWlzZTxTYXZlRGF0YT4ge1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4+KFNBVkVfS0VZLCBERUZBVUxUX1NBVkUpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfU0FWRSwgdW5sb2NrZWRQb2xlczogWy4uLkRFRkFVTFRfU0FWRS51bmxvY2tlZFBvbGVzXSB9O1xuICB9XG4gIGNvbnN0IHVubG9ja2VkID0gQXJyYXkuaXNBcnJheShyYXcudW5sb2NrZWRQb2xlcylcbiAgICA/IEFycmF5LmZyb20obmV3IFNldChbJ2dvbGRlbicsIC4uLnJhdy51bmxvY2tlZFBvbGVzLmZpbHRlcigoaWQpID0+IFZBTElEX1BPTEVfSURTLmhhcyhpZCkpXSkpXG4gICAgOiBbJ2dvbGRlbiddO1xuXG4gIGNvbnN0IGVxdWlwcGVkID1cbiAgICB0eXBlb2YgcmF3LmVxdWlwcGVkUG9sZUlkID09PSAnc3RyaW5nJyAmJiB1bmxvY2tlZC5pbmNsdWRlcyhyYXcuZXF1aXBwZWRQb2xlSWQpXG4gICAgICA/IHJhdy5lcXVpcHBlZFBvbGVJZFxuICAgICAgOiAnZ29sZGVuJztcblxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hTY29yZSkgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3LmhpZ2hTY29yZSkpIDogMCxcbiAgICBiZXN0U3RyZWFrOiBOdW1iZXIuaXNGaW5pdGUocmF3LmJlc3RTdHJlYWspID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5iZXN0U3RyZWFrKSkgOiAwLFxuICAgIGhpZ2hlc3RMZXZlbDogTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoZXN0TGV2ZWwpID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5oaWdoZXN0TGV2ZWwpKSA6IDAsXG4gICAgdW5sb2NrZWRQb2xlczogdW5sb2NrZWQsXG4gICAgZXF1aXBwZWRQb2xlSWQ6IGVxdWlwcGVkLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVByb2dyZXNzKGRhdGE6IFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IHNhdmVTdGF0ZShTQVZFX0tFWSwgZGF0YSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kQXV0b1NhdmUoZ2V0U25hcHNob3Q6ICgpID0+IFNhdmVEYXRhKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IFtTQVZFX0tFWV06IGdldFNuYXBzaG90KCkgfSksIHsgaW50ZXJ2YWxNczogMTIwMDAgfSk7XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBCYWxhbmNlUG9sZURlZiwgTGV2ZWxEZWYsIFJvdW5kUGhhc2UgfSBmcm9tICcuLi90eXBlcyc7XG5pbXBvcnQgeyBDQU1QQUlHTl9MRVZFTFMgfSBmcm9tICcuLi9kYXRhL2xldmVscyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgSHVkQ2FsbGJhY2tzIHtcbiAgb25TdGFydDogKCkgPT4gdm9pZDtcbiAgb25EZWNQYXJ0OiAoKSA9PiB2b2lkO1xuICBvbkluY1BhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uRGVjUGVnOiAoKSA9PiB2b2lkO1xuICBvbkluY1BlZzogKCkgPT4gdm9pZDtcbiAgb25XYWxrOiAoKSA9PiB2b2lkO1xuICBvbkN5Y2xlUG9sZTogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvbk1vZGFsQ29udGludWU6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBIdWRDb250cm9sbGVyIHtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0YXJ0QnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSB1aVJvb3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGxldmVsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHNjb3JlRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHN0cmVha0VsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzcGFuVGFnRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHByb21wdEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0YXJnZXROdW1FbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGFyZ2V0RGVuRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBvbGVCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHBvbGVTd2F0Y2hFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcG9sZU5hbWVFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbXV0ZUJ0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgZmVlZGJhY2tFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgcGFydERlY0J0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcGFydEluY0J0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcGFydFZhbEVsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBwZWdEZWNCdG46IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHBlZ0luY0J0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgcGVnVmFsRWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHBlZ0hpbnRFbDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgd2Fsa0J0bjogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxPdmVybGF5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbEtpY2tlcjogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxQb2xlQmFyOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtb2RhbEJvZHk6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1vZGFsQnRuOiBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIHRvYXN0VGltZW91dDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBIdWRDYWxsYmFja3MpIHtcbiAgICB0aGlzLnRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICAgIHRoaXMuc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3RhcnQtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy51aVJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndWktcm9vdCcpITtcbiAgICB0aGlzLmxldmVsRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxldmVsJykhO1xuICAgIHRoaXMuc2NvcmVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2NvcmUnKSE7XG4gICAgdGhpcy5zdHJlYWtFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RyZWFrJykhO1xuICAgIHRoaXMuc3BhblRhZ0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zcGFuLXRhZycpITtcbiAgICB0aGlzLnByb21wdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1wcm9tcHQnKSE7XG4gICAgdGhpcy50YXJnZXROdW1FbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdGFyZ2V0LW51bScpITtcbiAgICB0aGlzLnRhcmdldERlbkVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10YXJnZXQtZGVuJykhO1xuICAgIHRoaXMucG9sZUJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwb2xlLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMucG9sZVN3YXRjaEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BvbGUtc3dhdGNoJykhO1xuICAgIHRoaXMucG9sZU5hbWVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwb2xlLW5hbWUnKSE7XG4gICAgdGhpcy5tdXRlQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ211dGUtYnRuJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5mZWVkYmFja0VsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2ZlZWRiYWNrLXRvYXN0JykhO1xuICAgIHRoaXMucGFydERlY0J0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYXJ0LWRlYycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMucGFydEluY0J0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwYXJ0LWluYycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMucGFydFZhbEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BhcnQtdmFsJykhO1xuICAgIHRoaXMucGVnRGVjQnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BlZy1kZWMnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgICB0aGlzLnBlZ0luY0J0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwZWctaW5jJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gICAgdGhpcy5wZWdWYWxFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdwZWctdmFsJykhO1xuICAgIHRoaXMucGVnSGludEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3BlZy1oaW50JykhO1xuICAgIHRoaXMud2Fsa0J0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3YWxrLWJ0bicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMubW9kYWxPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLW92ZXJsYXknKSE7XG4gICAgdGhpcy5tb2RhbEtpY2tlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1raWNrZXInKSE7XG4gICAgdGhpcy5tb2RhbFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXRpdGxlJykhO1xuICAgIHRoaXMubW9kYWxQb2xlQmFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXBvbGUtYmFyJykhO1xuICAgIHRoaXMubW9kYWxCb2R5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLWJvZHknKSE7XG4gICAgdGhpcy5tb2RhbEJ0biA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1idG4nKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAgIC8vIERldmljZS1hd2FyZSBoaW50XG4gICAgY29uc3QgaXNUb3VjaCA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcbiAgICB0aGlzLnBlZ0hpbnRFbC50ZXh0Q29udGVudCA9IGlzVG91Y2ggPyAnVGFwIHRpY2tzIG9yIGRyYWcgcGVnJyA6ICdEcmFnIHBlZyBvciBhcnJvdyBrZXlzJztcblxuICAgIC8vIEtlZXAgc3RhcnQgYnV0dG9uIGVuYWJsZWQgb25jZSByZWFkeVxuICAgIHRoaXMuc3RhcnRCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBjYWxsYmFja3Mub25TdGFydCgpKTtcbiAgICB0aGlzLnBhcnREZWNCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBjYWxsYmFja3Mub25EZWNQYXJ0KCkpO1xuICAgIHRoaXMucGFydEluY0J0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGNhbGxiYWNrcy5vbkluY1BhcnQoKSk7XG4gICAgdGhpcy5wZWdEZWNCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBjYWxsYmFja3Mub25EZWNQZWcoKSk7XG4gICAgdGhpcy5wZWdJbmNCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBjYWxsYmFja3Mub25JbmNQZWcoKSk7XG4gICAgdGhpcy53YWxrQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gY2FsbGJhY2tzLm9uV2FsaygpKTtcbiAgICB0aGlzLnBvbGVCdG4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBjYWxsYmFja3Mub25DeWNsZVBvbGUoKSk7XG4gICAgdGhpcy5tdXRlQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpKTtcbiAgICB0aGlzLm1vZGFsQnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gY2FsbGJhY2tzLm9uTW9kYWxDb250aW51ZSgpKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VGl0bGUoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy51aVJvb3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0dhbWVwbGF5KCk6IHZvaWQge1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMudWlSb290LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZVN0YXRzKFxuICAgIGxldmVsSW5kZXg6IG51bWJlcixcbiAgICBsZXZlbERlZjogTGV2ZWxEZWYsXG4gICAgc2NvcmU6IG51bWJlcixcbiAgICBzdHJlYWs6IG51bWJlcixcbiAgICBwYXJ0aXRpb25zUGVyV2hvbGU6IG51bWJlcixcbiAgICBwZWdUaWNrOiBudW1iZXIsXG4gICAgcGhhc2U6IFJvdW5kUGhhc2UsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IHJvdW5kTnVtID0gbGV2ZWxJbmRleCArIDE7XG4gICAgdGhpcy5sZXZlbEVsLnRleHRDb250ZW50ID1cbiAgICAgIHJvdW5kTnVtIDw9IENBTVBBSUdOX0xFVkVMUy5sZW5ndGggPyBgJHtyb3VuZE51bX0gLyAke0NBTVBBSUdOX0xFVkVMUy5sZW5ndGh9YCA6IGBFbmNvcmUgJHtyb3VuZE51bX1gO1xuICAgIHRoaXMuc2NvcmVFbC50ZXh0Q29udGVudCA9IFN0cmluZyhzY29yZSk7XG4gICAgdGhpcy5zdHJlYWtFbC50ZXh0Q29udGVudCA9IHN0cmVhayA+IDAgPyBgJHtzdHJlYWt9eGAgOiAnMCc7XG5cbiAgICB0aGlzLnNwYW5UYWdFbC50ZXh0Q29udGVudCA9IGxldmVsRGVmLmFjdFRpdGxlO1xuICAgIHRoaXMucHJvbXB0RWwudGV4dENvbnRlbnQgPVxuICAgICAgbGV2ZWxEZWYubWF4V2hvbGUgPT09IDJcbiAgICAgICAgPyAnU3BsaXQgZWFjaCB3aG9sZSAmIGxvY2sgcGVnIGF0J1xuICAgICAgICA6ICdTcGxpdCAwXHUyMDEzMSAmIGxvY2sgcGVnIGF0JztcbiAgICB0aGlzLnRhcmdldE51bUVsLnRleHRDb250ZW50ID0gU3RyaW5nKGxldmVsRGVmLm51bWVyYXRvcik7XG4gICAgdGhpcy50YXJnZXREZW5FbC50ZXh0Q29udGVudCA9IFN0cmluZyhsZXZlbERlZi5kZW5vbWluYXRvcik7XG5cbiAgICB0aGlzLnBhcnRWYWxFbC50ZXh0Q29udGVudCA9IFN0cmluZyhwYXJ0aXRpb25zUGVyV2hvbGUpO1xuICAgIHRoaXMucGVnVmFsRWwudGV4dENvbnRlbnQgPSBgJHtwZWdUaWNrfS8ke3BhcnRpdGlvbnNQZXJXaG9sZX1gO1xuXG4gICAgY29uc3QgbG9ja2VkID0gcGhhc2UgIT09ICdzZXR1cCc7XG4gICAgY29uc3QgbWF4VGljayA9IGxldmVsRGVmLm1heFdob2xlICogcGFydGl0aW9uc1Blcldob2xlO1xuICAgIHRoaXMucGFydERlY0J0bi5kaXNhYmxlZCA9IGxvY2tlZCB8fCBwYXJ0aXRpb25zUGVyV2hvbGUgPD0gMTtcbiAgICB0aGlzLnBhcnRJbmNCdG4uZGlzYWJsZWQgPSBsb2NrZWQgfHwgcGFydGl0aW9uc1Blcldob2xlID49IDg7XG4gICAgdGhpcy5wZWdEZWNCdG4uZGlzYWJsZWQgPSBsb2NrZWQgfHwgcGVnVGljayA8PSAwO1xuICAgIHRoaXMucGVnSW5jQnRuLmRpc2FibGVkID0gbG9ja2VkIHx8IHBlZ1RpY2sgPj0gbWF4VGljaztcbiAgICB0aGlzLndhbGtCdG4uZGlzYWJsZWQgPSBsb2NrZWQ7XG4gICAgdGhpcy53YWxrQnRuLnRleHRDb250ZW50ID0gbG9ja2VkID8gJ09uIHRoZSBXaXJlLi4uJyA6ICdIYW1tZXIgJiBXYWxrISc7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlUG9sZShwb2xlOiBCYWxhbmNlUG9sZURlZiwgdW5sb2NrZWRDb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wb2xlU3dhdGNoRWwuc3R5bGUuYmFja2dyb3VuZCA9IHBvbGUuc3dhdGNoSGV4O1xuICAgIHRoaXMucG9sZU5hbWVFbC50ZXh0Q29udGVudCA9IHVubG9ja2VkQ291bnQgPiAxID8gYCR7cG9sZS5uYW1lfSAoJHt1bmxvY2tlZENvdW50fSlgIDogcG9sZS5uYW1lO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZU11dGUobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLm11dGVCdG4udGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNdXRlZCcgOiAnU291bmQgT24nO1xuICB9XG5cbiAgcHVibGljIHNob3dUb2FzdChtZXNzYWdlOiBzdHJpbmcsIGtpbmQ6ICdpbmZvJyB8ICdlcnJvcicgfCAnc3VjY2VzcycsIGR1cmF0aW9uTXMgPSA0MjAwKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lb3V0ICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lb3V0KTtcbiAgICAgIHRoaXMudG9hc3RUaW1lb3V0ID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5mZWVkYmFja0VsLnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICB0aGlzLmZlZWRiYWNrRWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJywgJ3RvYXN0LWluZm8nLCAndG9hc3QtZXJyb3InLCAndG9hc3Qtc3VjY2VzcycpO1xuICAgIHRoaXMuZmVlZGJhY2tFbC5jbGFzc0xpc3QuYWRkKGB0b2FzdC0ke2tpbmR9YCk7XG4gICAgaWYgKGR1cmF0aW9uTXMgPiAwKSB7XG4gICAgICB0aGlzLnRvYXN0VGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgdGhpcy5mZWVkYmFja0VsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgICB0aGlzLnRvYXN0VGltZW91dCA9IG51bGw7XG4gICAgICB9LCBkdXJhdGlvbk1zKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaGlkZVRvYXN0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnRvYXN0VGltZW91dCAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLnRvYXN0VGltZW91dCk7XG4gICAgICB0aGlzLnRvYXN0VGltZW91dCA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMuZmVlZGJhY2tFbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93UG9sZVVubG9ja01vZGFsKHBvbGU6IEJhbGFuY2VQb2xlRGVmLCBpc0dyYW5kRmluYWxlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbEtpY2tlci50ZXh0Q29udGVudCA9IGlzR3JhbmRGaW5hbGVcbiAgICAgID8gJ0dyYW5kIEZpbmFsZSBDb21wbGV0ZSEnXG4gICAgICA6ICdOZXcgVHJpY2sgQmFsYW5jZSBQb2xlIFVubG9ja2VkISc7XG4gICAgdGhpcy5tb2RhbFRpdGxlLnRleHRDb250ZW50ID0gcG9sZS5uYW1lO1xuICAgIHRoaXMubW9kYWxQb2xlQmFyLnN0eWxlLmJhY2tncm91bmQgPSBwb2xlLmNzc0dyYWRpZW50O1xuICAgIHRoaXMubW9kYWxQb2xlQmFyLnN0eWxlLmNvbG9yID0gcG9sZS5zd2F0Y2hIZXg7XG4gICAgdGhpcy5tb2RhbFBvbGVCYXIuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbEJvZHkudGV4dENvbnRlbnQgPSBpc0dyYW5kRmluYWxlXG4gICAgICA/IGAke3BvbGUuZGVzY3JpcHRpb259IFlvdSBjb25xdWVyZWQgZnJhY3Rpb25zIG9uIDBcdTIwMTMxIGFuZCBiZXlvbmQgMSEgS2VlcCBwbGF5aW5nIEVuY29yZSBSb3VuZHMgdG8gcHVzaCB5b3VyIGhpZ2ggc2NvcmUhYFxuICAgICAgOiBgJHtwb2xlLmRlc2NyaXB0aW9ufSBFcXVpcHBlZCBhdXRvbWF0aWNhbGx5IFx1MjAxNCB0YXAgdGhlIHBvbGUgYnV0dG9uIGFueXRpbWUgdG8gc3dpdGNoIHN0eWxlcy5gO1xuICAgIHRoaXMubW9kYWxCdG4udGV4dENvbnRlbnQgPSBpc0dyYW5kRmluYWxlID8gJ1BsYXkgRW5jb3JlIFJvdW5kJyA6ICdOZXh0IFJvdW5kJztcbiAgICB0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHB1YmxpYyBoaWRlTW9kYWwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbE92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgaXNNb2RhbE9wZW4oKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuICF0aGlzLm1vZGFsT3ZlcmxheS5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0Fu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
