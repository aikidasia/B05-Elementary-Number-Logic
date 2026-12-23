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

  // ../tmp/pf-build-phaser-shim-ItOezT/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-ItOezT/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());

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

  // src/audio/soundManager.ts
  var TRACKS = {
    bgm: "assets/audio/bgm_clockwork.mp3",
    gear_pickup: "assets/audio/gear_pickup.wav",
    gear_clink: "assets/audio/gear_clink.wav",
    belt_snap: "assets/audio/belt_snap.wav",
    friction_grind: "assets/audio/friction_grind.wav",
    warning_bell: "assets/audio/warning_bell.wav",
    chime_1: "assets/audio/chime_note_1.wav",
    chime_2: "assets/audio/chime_note_2.wav",
    chime_3: "assets/audio/chime_note_3.wav",
    chime_4: "assets/audio/chime_note_4.wav",
    chime_5: "assets/audio/chime_note_5.wav",
    victory: "assets/audio/victory_fanfare.wav",
    ui_click: "assets/audio/ui_click.wav"
  };
  var SoundManager = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "clockwork_fact_families_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load(TRACKS);
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
      }
    }
    toggleMute() {
      this.audio.unlock();
      const next = this.audio.toggleMute();
      if (!next && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return next;
    }
    isMuted() {
      return this.audio.isMuted();
    }
    playUiClick() {
      this.audio.playSfx("ui_click", { volume: 0.55, jitter: 0.04 });
    }
    playGearPickup() {
      this.audio.playSfx("gear_pickup", { volume: 0.6, jitter: 0.05 });
    }
    playGearClink() {
      this.audio.playSfx("gear_clink", { volume: 0.7, jitter: 0.04 });
    }
    playBeltSnap() {
      this.audio.playSfx("belt_snap", { volume: 0.65, jitter: 0.03 });
    }
    playFrictionWarning() {
      this.audio.playSfx("friction_grind", { volume: 0.68, jitter: 0.02 });
      this.audio.playSfx("warning_bell", { volume: 0.75, minGapMs: 120 });
    }
    playChimeStep(stepIndex) {
      const clamped = Math.max(1, Math.min(5, stepIndex));
      this.audio.playSfx(`chime_${clamped}`, { volume: 0.78 });
    }
    playVictoryFanfare() {
      this.audio.playSfx("victory", { volume: 0.85 });
    }
  };
  var soundManager = new SoundManager();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      const bg = this.add.rectangle(width / 2, height / 2, width, height, 2299661);
      const label = this.add.text(width / 2, height / 2 - 20, "Winding the Bell Tower...", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "26px",
        fontStyle: "bold",
        color: "#f4e3c1"
      }).setOrigin(0.5);
      const barBg = this.add.rectangle(width / 2, height / 2 + 24, 280, 14, 3876373);
      barBg.setStrokeStyle(2, 13146699);
      const barFill = this.add.rectangle(width / 2 - 136, height / 2 + 24, 0, 8, 15251796).setOrigin(0, 0.5);
      this.load.on("progress", (val) => {
        barFill.width = 272 * val;
      });
      this.load.image("workshop_bg", "assets/backgrounds/workshop_bg.png");
      this.load.image("horologist", "assets/sprites/horologist.png");
      this.load.image("gear_copper", "assets/sprites/gear_copper.png");
      this.load.image("gear_brass_gold", "assets/sprites/gear_brass_gold.png");
      this.load.image("tower_bell", "assets/sprites/tower_bell.png");
      this.load.spritesheet("ornaments_sheet", "assets/sprites/ornaments_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.events.once("shutdown", () => {
        bg.destroy();
        label.destroy();
        barBg.destroy();
        barFill.destroy();
      });
    }
    create() {
      void soundManager.init();
      const startMain = () => {
        if (this.scene.isActive("BootScene")) {
          this.scene.start("ClockworkScene");
        }
      };
      if (document.fonts && document.fonts.ready) {
        Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 600))
        ]).then(startMain);
      } else {
        startMain();
      }
    }
  };

  // src/scenes/ClockworkScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/data/levels.ts
  var ORNAMENT_NAMES = [
    "Brass Astrolabe",
    "Copper Hourglass",
    "Clockwork Songbird",
    "Celestial Pendulum"
  ];
  var PUZZLE_LEVELS = [
    {
      id: 1,
      title: "Morning Chime",
      tier: "Within 10",
      target: { a: 2, b: 3, c: 5 },
      tray: [2, 5, 8, 3, 9],
      ornamentFrame: 0,
      ornamentName: ORNAMENT_NAMES[0]
    },
    {
      id: 2,
      title: "Copper Trio",
      tier: "Within 10",
      target: { a: 3, b: 4, c: 7 },
      tray: [7, 3, 9, 4, 2],
      ornamentFrame: 1,
      ornamentName: ORNAMENT_NAMES[1]
    },
    {
      id: 3,
      title: "Belfry Beat",
      tier: "Within 10",
      target: { a: 2, b: 6, c: 8 },
      tray: [6, 9, 2, 5, 8],
      ornamentFrame: 2,
      ornamentName: ORNAMENT_NAMES[2]
    },
    {
      id: 4,
      title: "Sunlit Gears",
      tier: "Within 10",
      target: { a: 4, b: 5, c: 9 },
      tray: [4, 7, 9, 2, 5],
      ornamentFrame: 3,
      ornamentName: ORNAMENT_NAMES[3]
    },
    {
      id: 5,
      title: "Ten-Toll Bell",
      tier: "Within 10",
      target: { a: 3, b: 7, c: 10 },
      tray: [10, 4, 3, 8, 7],
      ornamentFrame: 0,
      ornamentName: ORNAMENT_NAMES[0]
    },
    {
      id: 6,
      title: "Eleven O\u2019Clock",
      tier: "Within 20",
      target: { a: 5, b: 6, c: 11 },
      tray: [6, 11, 4, 5, 13],
      ornamentFrame: 1,
      ornamentName: ORNAMENT_NAMES[1]
    },
    {
      id: 7,
      title: "Noon Harmony",
      tier: "Within 20",
      target: { a: 4, b: 8, c: 12 },
      tray: [12, 5, 8, 15, 4],
      ornamentFrame: 2,
      ornamentName: ORNAMENT_NAMES[2]
    },
    {
      id: 8,
      title: "Brass Balance",
      tier: "Within 20",
      target: { a: 6, b: 7, c: 13 },
      tray: [7, 10, 13, 6, 16],
      ornamentFrame: 3,
      ornamentName: ORNAMENT_NAMES[3]
    },
    {
      id: 9,
      title: "Tower Cadence",
      tier: "Within 20",
      target: { a: 5, b: 9, c: 14 },
      tray: [9, 14, 7, 5, 17],
      ornamentFrame: 0,
      ornamentName: ORNAMENT_NAMES[0]
    },
    {
      id: 10,
      title: "Golden Escapement",
      tier: "Within 20",
      target: { a: 7, b: 8, c: 15 },
      tray: [15, 6, 8, 18, 7],
      ornamentFrame: 1,
      ornamentName: ORNAMENT_NAMES[1]
    },
    {
      id: 11,
      title: "Belfry Crescendo",
      tier: "Within 20",
      target: { a: 7, b: 9, c: 16 },
      tray: [9, 12, 16, 7, 19],
      ornamentFrame: 2,
      ornamentName: ORNAMENT_NAMES[2]
    },
    {
      id: 12,
      title: "Grand Carillon",
      tier: "Within 20",
      target: { a: 8, b: 11, c: 19 },
      tray: [11, 6, 19, 8, 15],
      ornamentFrame: 3,
      ornamentName: ORNAMENT_NAMES[3]
    }
  ];
  function makeEquationKey(left, op, right, result) {
    return `${left}${op}${right}=${result}`;
  }
  function formatEquationDisplay(eq) {
    const sym = eq.op === "-" ? "\u2212" : "+";
    return `${eq.left} ${sym} ${eq.right} = ${eq.result}`;
  }
  function isValidTriad(triad) {
    if (triad.whole === null || triad.left === null || triad.right === null) {
      return false;
    }
    if (triad.left === triad.right) {
      return false;
    }
    return triad.left + triad.right === triad.whole;
  }
  function getFactFamilyEquations(triad) {
    if (triad.whole === null || triad.left === null || triad.right === null) {
      return [];
    }
    const a = Math.min(triad.left, triad.right);
    const b = Math.max(triad.left, triad.right);
    const c = triad.whole;
    return [
      { op: "+", left: a, right: b, result: c, key: makeEquationKey(a, "+", b, c) },
      { op: "+", left: b, right: a, result: c, key: makeEquationKey(b, "+", a, c) },
      { op: "-", left: c, right: a, result: b, key: makeEquationKey(c, "-", a, b) },
      { op: "-", left: c, right: b, result: a, key: makeEquationKey(c, "-", b, a) }
    ];
  }
  function evaluateEquationAttempt(nums, op, expected, solvedKeys) {
    if (nums.length !== 3) {
      return { status: "invalid", hint: "Tap three gears to complete the equation." };
    }
    const [n1, n2, n3] = nums;
    const key = makeEquationKey(n1, op, n2, n3);
    const matched = expected.find((e) => e.key === key);
    if (matched) {
      if (solvedKeys.has(matched.key)) {
        return {
          status: "duplicate",
          matched,
          hint: op === "+" ? "Already unlocked! Try swapping the two parts." : "Already unlocked! Try subtracting the other part."
        };
      }
      return { status: "valid", matched };
    }
    const whole = expected[0]?.result ?? 0;
    if (op === "+") {
      if (n1 + n2 === n3) {
        return { status: "invalid", hint: "Use each gear once in the equation!" };
      }
      return {
        status: "invalid",
        hint: `In addition, the two Parts add up to the Whole (${whole})!`
      };
    } else {
      if (n1 !== whole) {
        return {
          status: "invalid",
          hint: `In subtraction, start with the Whole (${whole}) first!`
        };
      }
      return {
        status: "invalid",
        hint: `Check your subtraction: ${n1} \u2212 ${n2} = ${n1 - n2}, not ${n3}!`
      };
    }
  }

  // src/scenes/ClockworkScene.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    unlockedOrnaments: [],
    highestLevelCleared: 0
  };
  var ClockworkScene = class extends import_phaser2.default.Scene {
    // Game state
    screen = "title";
    phase = "triad";
    levelIndex = 0;
    score = 0;
    highScore = 0;
    multiplier = 1;
    cleanStreak = 0;
    ornamentsEarned = [];
    triad = { whole: null, left: null, right: null };
    triadTraySource = { whole: null, left: null, right: null };
    expectedEquations = [];
    solvedEquationKeys = /* @__PURE__ */ new Set();
    activeOperator = "+";
    builderNumbers = [];
    selectedTrayIndex = null;
    frictionCount = 0;
    levelFriction = 0;
    helpVisible = false;
    isPaused = false;
    // Animation timers & physics feel
    simTime = 0;
    beltOffset = 0;
    cogSpeedBoost = 1;
    frictionSlowdown = 0;
    shakeTimer = 0;
    shakeIntensity = 0;
    bellSwingAngle = 0;
    bellSwingVel = 0;
    triadJammed = false;
    sparks = [];
    soundRings = [];
    hintMessage = "Place 3 brass gears so Part + Part = Whole!";
    hintTone = "normal";
    // Persistent save cleanup
    unsubAutoSave = null;
    // Layout
    L;
    // Scene display layers
    bgImage;
    ambientCogs = [];
    bellSprite;
    fxGraphics;
    // Blueprint container (shakes on friction!)
    blueprintContainer;
    blueprintBaseX = 0;
    blueprintBaseY = 0;
    boardGfx;
    beltGfx;
    mountSlots;
    trayTokens = [];
    // Drive belt toggle & equation UI inside blueprintContainer
    beltToggleContainer;
    addBtnBg;
    subBtnBg;
    addBtnText;
    subBtnText;
    addBtnZone;
    subBtnZone;
    ledgerTitleText;
    equationRowContainers = [];
    equationRowBgs = [];
    equationRowTexts = [];
    equationRowChecks = [];
    builderContainer;
    builderBg;
    builderSlotTexts = [];
    builderOpText;
    builderClearBtn;
    horologistSprite;
    hintBubbleBg;
    hintBubbleText;
    // Top HUD container
    hudContainer;
    hudBg;
    hudLevelText;
    hudScoreText;
    hudMultText;
    hudOrnamentText;
    hudOrnamentIcons = [];
    muteBtnContainer;
    muteBtnText;
    helpBtnContainer;
    // Overlays
    titleOverlay;
    solvedOverlay;
    gameoverOverlay;
    helpOverlay;
    // Resize listener ref
    onResizeBound;
    constructor() {
      super({ key: "ClockworkScene" });
    }
    init() {
      this.screen = "title";
      this.phase = "triad";
      this.levelIndex = 0;
      this.score = 0;
      this.multiplier = 1;
      this.cleanStreak = 0;
      this.ornamentsEarned = [];
      this.triad = { whole: null, left: null, right: null };
      this.triadTraySource = { whole: null, left: null, right: null };
      this.expectedEquations = [];
      this.solvedEquationKeys = /* @__PURE__ */ new Set();
      this.activeOperator = "+";
      this.builderNumbers = [];
      this.selectedTrayIndex = null;
      this.frictionCount = 0;
      this.levelFriction = 0;
      this.helpVisible = false;
      this.isPaused = false;
      this.simTime = 0;
      this.beltOffset = 0;
      this.cogSpeedBoost = 1;
      this.frictionSlowdown = 0;
      this.shakeTimer = 0;
      this.bellSwingAngle = 0;
      this.bellSwingVel = 0;
      this.triadJammed = false;
      this.sparks = [];
      this.soundRings = [];
      this.trayTokens = [];
      this.ambientCogs = [];
      this.equationRowContainers = [];
      this.equationRowBgs = [];
      this.equationRowTexts = [];
      this.equationRowChecks = [];
      this.builderSlotTexts = [];
      this.hudOrnamentIcons = [];
    }
    create() {
      this.L = this.computeLayout(this.scale.width, this.scale.height);
      this.bgImage = this.add.image(0, 0, "workshop_bg").setOrigin(0.5);
      this.createAmbientCogs();
      this.bellSprite = this.add.image(0, 0, "tower_bell").setOrigin(0.5, 0.14).setDepth(20);
      this.blueprintContainer = this.add.container(0, 0).setDepth(10);
      this.boardGfx = this.add.graphics();
      this.beltGfx = this.add.graphics();
      this.blueprintContainer.add([this.boardGfx, this.beltGfx]);
      this.createMountSlots();
      this.createBeltToggle();
      this.createEquationLedger();
      this.createEquationBuilder();
      this.createHorologistHint();
      this.fxGraphics = this.add.graphics().setDepth(30);
      this.createHud();
      this.hudContainer.setDepth(25);
      this.createTitleOverlay();
      this.createSolvedOverlay();
      this.createGameOverOverlay();
      this.createHelpOverlay();
      this.loadLevel(0, false);
      this.applyLayout();
      this.setupKeyboard();
      void this.hydrateSave();
      this.onResizeBound = (gameSize) => {
        this.L = this.computeLayout(gameSize.width, gameSize.height);
        this.applyLayout();
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.onResizeBound);
        if (this.unsubAutoSave) {
          this.unsubAutoSave();
          this.unsubAutoSave = null;
        }
      });
      this.registerWindowHandle();
    }
    async hydrateSave() {
      try {
        const saved = await loadState("clockwork_save", DEFAULT_SAVE);
        if (saved && typeof saved === "object") {
          this.highScore = Number.isFinite(saved.highScore) ? saved.highScore : 0;
        }
        this.unsubAutoSave = registerAutoSave(
          () => ({
            clockwork_save: {
              schemaVersion: 1,
              highScore: Math.max(this.highScore, this.score),
              unlockedOrnaments: [...this.ornamentsEarned],
              highestLevelCleared: this.levelIndex
            }
          }),
          { intervalMs: 12e3 }
        );
      } catch {
      }
    }
    persistProgress() {
      this.highScore = Math.max(this.highScore, this.score);
      void saveState("clockwork_save", {
        schemaVersion: 1,
        highScore: this.highScore,
        unlockedOrnaments: [...this.ornamentsEarned],
        highestLevelCleared: Math.max(0, this.levelIndex + (this.phase === "solved" ? 1 : 0))
      });
    }
    computeLayout(w, h) {
      const compact = w < 900 || h < 500;
      const hudH = compact ? 46 : 56;
      const padX = Math.max(12, Math.min(36, w * 0.03));
      const padBottom = Math.max(10, Math.min(24, h * 0.025));
      const availW = w - padX * 2;
      const availH = h - hudH - padBottom - (compact ? 10 : 18);
      const boardW = Math.min(availW, compact ? availW : 1120);
      const boardH = Math.min(availH, compact ? availH : 610);
      const boardX = (w - boardW) / 2;
      const boardY = hudH + (h - hudH - boardH) * 0.54;
      const leftColW = boardW * 0.47;
      const triCenterX = leftColW * 0.52;
      const triCenterY = compact ? boardH * 0.44 : boardH * 0.42;
      const triRadius = compact ? Math.min(leftColW * 0.24, boardH * 0.21, 70) : Math.min(leftColW * 0.27, boardH * 0.245, 118);
      const gearSize = compact ? Math.max(52, Math.min(66, triRadius * 0.94)) : Math.max(66, Math.min(112, triRadius * 0.98));
      const ledgerX = leftColW + boardW * 0.03;
      const ledgerW = boardW - ledgerX - boardW * 0.035;
      const ledgerY = compact ? boardH * 0.05 : boardH * 0.07;
      const ledgerH = boardH * 0.65;
      const trayY = compact ? boardH * 0.885 : boardH * 0.875;
      const trayGearSize = compact ? Math.max(46, Math.min(52, boardH * 0.16)) : Math.max(54, Math.min(84, boardW * 0.078));
      const bellX = w * 0.5;
      const bellY = hudH - (compact ? 6 : 2);
      const bellScale = compact ? 0.28 : 0.42;
      return {
        w,
        h,
        compact,
        hudH,
        boardX,
        boardY,
        boardW,
        boardH,
        triCenterX,
        triCenterY,
        triRadius,
        gearSize,
        ledgerX,
        ledgerY,
        ledgerW,
        ledgerH,
        trayY,
        trayGearSize,
        bellX,
        bellY,
        bellScale
      };
    }
    createAmbientCogs() {
      const specs = [
        { key: "gear_copper", rx: 0.06, ry: 0.24, speed: 0.26, scale: 0.65 },
        { key: "gear_brass_gold", rx: 0.94, ry: 0.24, speed: -0.22, scale: 0.7 },
        { key: "gear_brass_gold", rx: 0.05, ry: 0.82, speed: -0.32, scale: 0.55 },
        { key: "gear_copper", rx: 0.95, ry: 0.82, speed: 0.3, scale: 0.6 }
      ];
      for (const s of specs) {
        const sprite = this.add.image(0, 0, s.key).setAlpha(0.55);
        this.ambientCogs.push({ sprite, speed: s.speed, baseScale: s.scale, rx: s.rx, ry: s.ry });
      }
    }
    createMountSlots() {
      const roles = ["whole", "left", "right"];
      const labels = {
        whole: "WHOLE",
        left: "PART",
        right: "PART"
      };
      const slots = {};
      for (const role of roles) {
        const container = this.add.container(0, 0);
        const socketGfx = this.add.graphics();
        const gearSprite = this.add.image(0, 0, role === "whole" ? "gear_brass_gold" : "gear_copper").setVisible(false);
        const numberText = this.add.text(0, 0, "", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "36px",
          fontStyle: "bold",
          color: "#3b210c"
        }).setOrigin(0.5).setVisible(false);
        const roleLabel = this.add.text(0, 0, labels[role], {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "13px",
          fontStyle: "bold",
          color: "#6b4722"
        }).setOrigin(0.5);
        const hitZone = this.add.zone(0, 0, 110, 110).setInteractive({ useHandCursor: true });
        hitZone.on("pointerdown", () => this.handleSlotClick(role));
        container.add([socketGfx, gearSprite, numberText, roleLabel, hitZone]);
        this.blueprintContainer.add(container);
        slots[role] = {
          role,
          container,
          socketGfx,
          gearSprite,
          numberText,
          roleLabel,
          hitZone,
          x: 0,
          y: 0,
          radius: 50
        };
      }
      this.mountSlots = slots;
    }
    createBeltToggle() {
      this.beltToggleContainer = this.add.container(0, 0);
      this.addBtnBg = this.add.graphics();
      this.subBtnBg = this.add.graphics();
      this.addBtnText = this.add.text(0, 0, "+  ADD BELT", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#fef6e4"
      }).setOrigin(0.5);
      this.subBtnText = this.add.text(0, 0, "\u2212  SUBTRACT", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#fef6e4"
      }).setOrigin(0.5);
      this.addBtnZone = this.add.zone(0, 0, 120, 44).setInteractive({ useHandCursor: true });
      this.subBtnZone = this.add.zone(0, 0, 120, 44).setInteractive({ useHandCursor: true });
      this.addBtnZone.on("pointerdown", () => this.setOperator("+"));
      this.subBtnZone.on("pointerdown", () => this.setOperator("-"));
      this.beltToggleContainer.add([
        this.addBtnBg,
        this.subBtnBg,
        this.addBtnText,
        this.subBtnText,
        this.addBtnZone,
        this.subBtnZone
      ]);
      this.blueprintContainer.add(this.beltToggleContainer);
    }
    createEquationLedger() {
      this.ledgerTitleText = this.add.text(0, 0, "FACT FAMILY BLUEPRINT (0 / 4)", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#4a2b11"
      }).setOrigin(0.5, 0);
      this.blueprintContainer.add(this.ledgerTitleText);
      for (let i = 0; i < 4; i++) {
        const row = this.add.container(0, 0);
        const bg = this.add.graphics();
        const txt = this.add.text(0, 0, "", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "24px",
          fontStyle: "bold",
          color: "#5b3a1c"
        }).setOrigin(0.5);
        const chk = this.add.text(0, 0, "", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "20px",
          fontStyle: "bold",
          color: "#2e6f3e"
        }).setOrigin(0.5);
        row.add([bg, txt, chk]);
        this.blueprintContainer.add(row);
        this.equationRowContainers.push(row);
        this.equationRowBgs.push(bg);
        this.equationRowTexts.push(txt);
        this.equationRowChecks.push(chk);
      }
    }
    createEquationBuilder() {
      this.builderContainer = this.add.container(0, 0);
      this.builderBg = this.add.graphics();
      this.builderContainer.add(this.builderBg);
      for (let i = 0; i < 3; i++) {
        const t = this.add.text(0, 0, "?", {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "24px",
          fontStyle: "bold",
          color: "#3b210c"
        }).setOrigin(0.5);
        this.builderSlotTexts.push(t);
        this.builderContainer.add(t);
      }
      this.builderOpText = this.add.text(0, 0, "+", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "26px",
        fontStyle: "bold",
        color: "#1f6a44"
      }).setOrigin(0.5);
      this.builderContainer.add(this.builderOpText);
      const eqSign = this.add.text(0, 0, "=", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "26px",
        fontStyle: "bold",
        color: "#4a2b11"
      }).setOrigin(0.5).setName("eqSign");
      this.builderContainer.add(eqSign);
      this.builderClearBtn = this.makeBrassButton(0, 0, 74, 38, "Clear", 15, () => {
        soundManager.playUiClick();
        this.builderNumbers = [];
        this.refreshEquationBuilder();
      });
      this.builderContainer.add(this.builderClearBtn);
      this.blueprintContainer.add(this.builderContainer);
    }
    createHorologistHint() {
      this.hintBubbleBg = this.add.graphics();
      this.horologistSprite = this.add.image(0, 0, "horologist").setOrigin(0.5, 0.5);
      this.hintBubbleText = this.add.text(0, 0, this.hintMessage, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#3c2410",
        wordWrap: { width: 260 }
      }).setOrigin(0, 0.5);
      this.blueprintContainer.add([this.hintBubbleBg, this.horologistSprite, this.hintBubbleText]);
    }
    createHud() {
      this.hudContainer = this.add.container(0, 0);
      this.hudBg = this.add.graphics();
      this.hudContainer.add(this.hudBg);
      this.hudLevelText = this.add.text(0, 0, "Lv 1/12 \u2022 Morning Chime", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#f8ebd0"
      }).setOrigin(0, 0.5);
      this.hudScoreText = this.add.text(0, 0, "Score: 0", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#f8d37a"
      }).setOrigin(0.5, 0.5);
      this.hudMultText = this.add.text(0, 0, "\xD71.0", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "16px",
        fontStyle: "bold",
        color: "#9ee8a8"
      }).setOrigin(0, 0.5);
      this.hudOrnamentText = this.add.text(0, 0, "0", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "17px",
        fontStyle: "bold",
        color: "#f8ebd0"
      }).setOrigin(0, 0.5);
      for (let i = 0; i < 4; i++) {
        const icon = this.add.image(0, 0, "ornaments_sheet", i).setOrigin(0.5).setAlpha(0.28);
        this.hudOrnamentIcons.push(icon);
        this.hudContainer.add(icon);
      }
      this.muteBtnContainer = this.makeBrassButton(0, 0, 74, 34, "Sound", 14, () => {
        const muted = soundManager.toggleMute();
        this.muteBtnText.setText(muted ? "Muted" : "Sound");
      });
      this.muteBtnText = this.muteBtnContainer.getByName("label");
      this.helpBtnContainer = this.makeBrassButton(0, 0, 38, 34, "?", 17, () => {
        soundManager.playUiClick();
        this.helpVisible = !this.helpVisible;
        this.helpOverlay.setVisible(this.helpVisible);
      });
      this.hudContainer.add([
        this.hudLevelText,
        this.hudScoreText,
        this.hudMultText,
        this.hudOrnamentText,
        this.muteBtnContainer,
        this.helpBtnContainer
      ]);
    }
    makeBrassButton(x, y, w, h, label, fontSize, onClick, variant = "brass") {
      const c = this.add.container(x, y);
      const bg = this.add.graphics();
      const draw = (pressed) => {
        bg.clear();
        const fill = variant === "emerald" ? pressed ? 1923898 : 2652237 : pressed ? 8146721 : 10447406;
        const border = variant === "emerald" ? 14268524 : 15320178;
        bg.fillStyle(2758408, 0.5);
        bg.fillRoundedRect(-w / 2, -h / 2 + 3, w, h, 9);
        bg.fillStyle(fill, 1);
        bg.fillRoundedRect(-w / 2, -h / 2, w, h, 9);
        bg.lineStyle(2, border, 1);
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, 9);
      };
      draw(false);
      const text = this.add.text(0, 0, label, {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: `${fontSize}px`,
        fontStyle: "bold",
        color: "#fff6e0",
        shadow: { offsetX: 0, offsetY: 1, color: "#2b1606", blur: 2, fill: true }
      }).setOrigin(0.5).setName("label");
      const zone = this.add.zone(0, 0, Math.max(w, 44), Math.max(h, 44)).setInteractive({ useHandCursor: true });
      zone.on("pointerdown", () => {
        draw(true);
        onClick();
      });
      zone.on("pointerup", () => draw(false));
      zone.on("pointerout", () => draw(false));
      c.add([bg, text, zone]);
      return c;
    }
    createTitleOverlay() {
      this.titleOverlay = this.add.container(0, 0).setDepth(50);
      const backdrop = this.add.rectangle(0, 0, 1280, 720, 1839368, 0.62).setName("backdrop");
      backdrop.setInteractive();
      const card = this.add.container(0, 0).setName("card");
      const cardBg = this.add.graphics().setName("cardBg");
      const portrait = this.add.image(-195, 6, "horologist").setScale(0.72).setName("portrait");
      const gearDeco = this.add.image(210, -82, "gear_brass_gold").setScale(0.32).setAlpha(0.85).setName("gearDeco");
      const title = this.add.text(32, -82, "Clockwork\nFact Families", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "42px",
        fontStyle: "bold",
        color: "#3c200a",
        align: "center",
        lineSpacing: -4
      }).setOrigin(0.5).setName("title");
      const subtitle = this.add.text(32, 6, "Slot three brass gears into the triangular mount,\nthen build all four addition & subtraction equations!", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "16px",
        color: "#5a3818",
        align: "center",
        lineSpacing: 4
      }).setOrigin(0.5).setName("subtitle");
      const startBtn = this.makeBrassButton(
        32,
        82,
        220,
        54,
        "Start Tuning",
        22,
        () => this.startGame(),
        "emerald"
      ).setName("startBtn");
      card.add([cardBg, gearDeco, portrait, title, subtitle, startBtn]);
      this.titleOverlay.add([backdrop, card]);
    }
    createSolvedOverlay() {
      this.solvedOverlay = this.add.container(0, 0).setDepth(45).setVisible(false);
      const backdrop = this.add.rectangle(0, 0, 1280, 720, 1708040, 0.45).setName("backdrop");
      backdrop.setInteractive();
      const card = this.add.container(0, 0).setName("card");
      const cardBg = this.add.graphics().setName("cardBg");
      const heading = this.add.text(0, -96, "Chimes Ring True!", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "34px",
        fontStyle: "bold",
        color: "#3b200a"
      }).setOrigin(0.5).setName("heading");
      const ornamentImg = this.add.image(0, -28, "ornaments_sheet", 0).setOrigin(0.5, 0.76).setScale(0.32).setName("ornamentImg");
      const rewardText = this.add.text(0, 38, "Earned: Brass Astrolabe", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "18px",
        fontStyle: "bold",
        color: "#6b4118"
      }).setOrigin(0.5).setName("rewardText");
      const bonusText = this.add.text(0, 62, "+250 pts  \u2022  Clockwork Speed \xD71.5", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "15px",
        color: "#2d683d",
        fontStyle: "bold"
      }).setOrigin(0.5).setName("bonusText");
      const nextBtn = this.makeBrassButton(
        0,
        104,
        220,
        46,
        "Next Clockwork",
        20,
        () => this.nextLevel(),
        "emerald"
      ).setName("nextBtn");
      card.add([cardBg, heading, ornamentImg, rewardText, bonusText, nextBtn]);
      this.solvedOverlay.add([backdrop, card]);
    }
    createGameOverOverlay() {
      this.gameoverOverlay = this.add.container(0, 0).setDepth(55).setVisible(false);
      const backdrop = this.add.rectangle(0, 0, 1280, 720, 1708040, 0.65).setName("backdrop");
      backdrop.setInteractive();
      const card = this.add.container(0, 0).setName("card");
      const cardBg = this.add.graphics().setName("cardBg");
      const heading = this.add.text(0, -102, "Master Horologist!", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "38px",
        fontStyle: "bold",
        color: "#3b200a"
      }).setOrigin(0.5);
      const summary = this.add.text(0, -22, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "19px",
        color: "#5a3818",
        align: "center",
        lineSpacing: 6
      }).setOrigin(0.5).setName("summary");
      const replayBtn = this.makeBrassButton(
        0,
        86,
        210,
        50,
        "Play Again",
        21,
        () => {
          soundManager.playUiClick();
          this.restartRun();
        },
        "emerald"
      );
      card.add([cardBg, heading, summary, replayBtn]);
      this.gameoverOverlay.add([backdrop, card]);
    }
    createHelpOverlay() {
      this.helpOverlay = this.add.container(0, 0).setDepth(60).setVisible(false);
      const backdrop = this.add.rectangle(0, 0, 1280, 720, 1576711, 0.58).setName("backdrop");
      backdrop.setInteractive();
      backdrop.on("pointerdown", () => {
        this.helpVisible = false;
        this.helpOverlay.setVisible(false);
      });
      const card = this.add.container(0, 0).setName("card");
      const cardBg = this.add.graphics().setName("cardBg");
      const title = this.add.text(0, -96, "How to Tune the Bell Tower", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "26px",
        fontStyle: "bold",
        color: "#3c200a"
      }).setOrigin(0.5);
      const body = this.add.text(
        0,
        -6,
        "1. Slot 3 Gears: Drag or tap brass gears into the triangle\n    so that Bottom Part + Bottom Part = Top Whole.\n2. Toggle Drive Belts: Switch between + (Add) and \u2212 (Subtract).\n3. Build 4 Equations: Tap the 3 spinning gears in order to\n    unlock both addition and both subtraction facts!",
        {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "16px",
          color: "#4f3014",
          lineSpacing: 6
        }
      ).setOrigin(0.5);
      const closeBtn = this.makeBrassButton(0, 96, 150, 44, "Got It!", 18, () => {
        soundManager.playUiClick();
        this.helpVisible = false;
        this.helpOverlay.setVisible(false);
      });
      card.add([cardBg, title, body, closeBtn]);
      this.helpOverlay.add([backdrop, card]);
    }
    setupKeyboard() {
      this.input.keyboard?.on("keydown", (ev) => {
        if (this.screen === "title" && (ev.key === "Enter" || ev.key === " ")) {
          this.startGame();
          return;
        }
        if (this.screen !== "playing") return;
        if (this.phase === "equations") {
          if (ev.key === "+" || ev.key === "=") {
            this.setOperator("+");
          } else if (ev.key === "-" || ev.key === "_") {
            this.setOperator("-");
          } else if (ev.key === " ") {
            this.setOperator(this.activeOperator === "+" ? "-" : "+");
          } else if (ev.key === "Backspace" || ev.key === "Escape") {
            this.builderNumbers = [];
            this.refreshEquationBuilder();
          } else if (ev.key === "1" && this.triad.left !== null) {
            this.pickEquationNumber(this.triad.left);
          } else if (ev.key === "2" && this.triad.right !== null) {
            this.pickEquationNumber(this.triad.right);
          } else if (ev.key === "3" && this.triad.whole !== null) {
            this.pickEquationNumber(this.triad.whole);
          }
        } else if (this.phase === "solved" && (ev.key === "Enter" || ev.key === " ")) {
          this.nextLevel();
        }
      });
    }
    startGame() {
      soundManager.unlockAndStartBgm();
      soundManager.playChimeStep(1);
      this.screen = "playing";
      this.titleOverlay.setVisible(false);
      this.gameoverOverlay.setVisible(false);
      this.solvedOverlay.setVisible(false);
      this.loadLevel(0, true);
    }
    restartRun() {
      this.score = 0;
      this.multiplier = 1;
      this.cleanStreak = 0;
      this.ornamentsEarned = [];
      this.frictionCount = 0;
      this.screen = "playing";
      this.gameoverOverlay.setVisible(false);
      this.solvedOverlay.setVisible(false);
      this.loadLevel(0, true);
    }
    currentLevel() {
      return PUZZLE_LEVELS[Math.min(this.levelIndex, PUZZLE_LEVELS.length - 1)];
    }
    loadLevel(index, resetHint = true) {
      this.levelIndex = Math.max(0, Math.min(index, PUZZLE_LEVELS.length - 1));
      this.phase = "triad";
      this.triad = { whole: null, left: null, right: null };
      this.triadTraySource = { whole: null, left: null, right: null };
      this.expectedEquations = [];
      this.solvedEquationKeys.clear();
      this.activeOperator = "+";
      this.builderNumbers = [];
      this.selectedTrayIndex = null;
      this.triadJammed = false;
      this.levelFriction = 0;
      this.solvedOverlay.setVisible(false);
      if (resetHint) {
        this.setHint("Slot 3 gears into the triangle: Part + Part = Whole!", "normal");
      }
      this.rebuildTrayTokens();
      this.refreshMountSlots();
      this.refreshEquationLedger();
      this.refreshEquationBuilder();
      this.refreshBeltToggle();
      this.refreshHud();
      this.applyLayout();
    }
    rebuildTrayTokens() {
      for (const tok of this.trayTokens) {
        tok.container.destroy();
      }
      this.trayTokens = [];
      const lvl = this.currentLevel();
      lvl.tray.forEach((value, idx) => {
        const container = this.add.container(0, 0);
        const glowCircle = this.add.circle(0, 0, 44, 16173404, 0).setStrokeStyle(3, 16173404, 0);
        const gearSprite = this.add.image(0, 0, "gear_copper");
        const numberText = this.add.text(0, 0, String(value), {
          fontFamily: "Spectral, Georgia, serif",
          fontSize: "28px",
          fontStyle: "bold",
          color: "#3b210c"
        }).setOrigin(0.5);
        container.add([glowCircle, gearSprite, numberText]);
        container.setSize(88, 88);
        container.setInteractive({ useHandCursor: true, draggable: true });
        const token = {
          trayIndex: idx,
          value,
          used: false,
          container,
          gearSprite,
          glowCircle,
          numberText,
          homeX: 0,
          homeY: 0,
          dragging: false
        };
        let dragMoved = false;
        container.on("pointerdown", () => {
          if (this.screen !== "playing" || this.phase !== "triad" || token.used) return;
          soundManager.unlockAndStartBgm();
          soundManager.playGearPickup();
          dragMoved = false;
          this.selectedTrayIndex = this.selectedTrayIndex === idx ? null : idx;
          this.refreshTrayHighlights();
        });
        container.on("dragstart", () => {
          if (this.screen !== "playing" || this.phase !== "triad" || token.used) return;
          token.dragging = true;
          this.selectedTrayIndex = idx;
          this.blueprintContainer.bringToTop(container);
          container.setScale(1.1);
          this.refreshTrayHighlights();
        });
        container.on("drag", (_pointer, dragX, dragY) => {
          if (!token.dragging) return;
          if (import_phaser2.default.Math.Distance.Between(dragX, dragY, token.homeX, token.homeY) > 10) {
            dragMoved = true;
          }
          container.setPosition(dragX, dragY);
        });
        container.on("dragend", () => {
          if (!token.dragging) return;
          token.dragging = false;
          container.setScale(1);
          if (dragMoved) {
            const dropRole = this.findClosestMountSlot(container.x, container.y);
            if (dropRole) {
              this.assignTrayTokenToSlot(idx, dropRole);
              return;
            }
          }
          this.tweens.add({
            targets: container,
            x: token.homeX,
            y: token.homeY,
            duration: 140,
            ease: "Back.Out"
          });
        });
        this.blueprintContainer.add(container);
        this.trayTokens.push(token);
      });
    }
    findClosestMountSlot(localX, localY) {
      const roles = ["whole", "left", "right"];
      let best = null;
      let bestDist = Infinity;
      for (const r of roles) {
        const slot = this.mountSlots[r];
        const d = import_phaser2.default.Math.Distance.Between(localX, localY, slot.x, slot.y);
        if (d < slot.radius * 1.45 && d < bestDist) {
          bestDist = d;
          best = r;
        }
      }
      return best;
    }
    handleSlotClick(role) {
      if (this.screen !== "playing") return;
      soundManager.unlockAndStartBgm();
      if (this.phase === "triad") {
        if (this.selectedTrayIndex !== null) {
          this.assignTrayTokenToSlot(this.selectedTrayIndex, role);
          return;
        }
        if (this.triad[role] !== null) {
          this.clearSlotToTray(role);
          soundManager.playGearPickup();
          this.triadJammed = false;
          this.setHint("Gear returned! Choose another number for the triad.", "normal");
          this.refreshMountSlots();
          this.refreshTrayHighlights();
        }
      } else if (this.phase === "equations") {
        const val = this.triad[role];
        if (val !== null) {
          this.pickEquationNumber(val, role);
        }
      }
    }
    clearSlotToTray(role) {
      const srcIdx = this.triadTraySource[role];
      if (srcIdx !== null && this.trayTokens[srcIdx]) {
        const tok = this.trayTokens[srcIdx];
        tok.used = false;
        tok.container.setVisible(true);
        tok.container.setPosition(tok.homeX, tok.homeY);
      }
      this.triad[role] = null;
      this.triadTraySource[role] = null;
    }
    assignTrayTokenToSlot(trayIndex, role) {
      const tok = this.trayTokens[trayIndex];
      if (!tok || tok.used) return;
      if (this.triad[role] !== null) {
        this.clearSlotToTray(role);
      }
      tok.used = true;
      tok.container.setVisible(false);
      this.triad[role] = tok.value;
      this.triadTraySource[role] = trayIndex;
      this.selectedTrayIndex = null;
      this.triadJammed = false;
      soundManager.playGearClink();
      this.animateSlotPop(role);
      this.refreshMountSlots();
      this.refreshTrayHighlights();
      this.checkTriadState();
    }
    placeGear(role, value) {
      if (this.screen !== "playing" || this.phase !== "triad") return;
      const idx = this.trayTokens.findIndex((t) => !t.used && t.value === value);
      if (idx !== -1) {
        this.assignTrayTokenToSlot(idx, role);
      }
    }
    animateSlotPop(role) {
      const slot = this.mountSlots[role];
      slot.container.setScale(0.84);
      this.tweens.add({
        targets: slot.container,
        scaleX: 1,
        scaleY: 1,
        duration: 180,
        ease: "Back.Out"
      });
    }
    checkTriadState() {
      if (this.triad.whole === null || this.triad.left === null || this.triad.right === null) {
        return;
      }
      if (isValidTriad(this.triad)) {
        this.triadJammed = false;
        this.phase = "equations";
        this.expectedEquations = getFactFamilyEquations(this.triad);
        this.solvedEquationKeys.clear();
        this.builderNumbers = [];
        this.activeOperator = "+";
        this.cogSpeedBoost = Math.min(2.6, this.cogSpeedBoost + 0.35);
        soundManager.playChimeStep(1);
        this.ringTowerBell(0.28);
        this.setHint("Gears meshed! Toggle + / \u2212 and tap the 3 gears to build all 4 equations!", "good");
        for (const tok of this.trayTokens) {
          tok.container.setVisible(false);
        }
        this.applyLayout();
        this.refreshMountSlots();
        this.refreshBeltToggle();
        this.refreshEquationLedger();
        this.refreshEquationBuilder();
        this.refreshHud();
      } else {
        this.triadJammed = true;
        this.frictionCount++;
        this.levelFriction++;
        this.cleanStreak = 0;
        this.multiplier = Math.max(1, Math.round((this.multiplier - 0.2) * 10) / 10);
        this.triggerFrictionFeedback();
        const sum = this.triad.left + this.triad.right;
        if (this.triad.left === this.triad.right) {
          this.setHint("Gears jammed! Use two different Parts to make all 4 facts.", "warn");
        } else {
          this.setHint(
            `Gears jammed! ${this.triad.left} + ${this.triad.right} = ${sum}, not ${this.triad.whole}. Tap a gear to swap it!`,
            "warn"
          );
        }
        this.refreshMountSlots();
        this.refreshHud();
      }
    }
    triggerFrictionFeedback() {
      soundManager.playFrictionWarning();
      this.shakeTimer = 0.42;
      this.shakeIntensity = 7;
      this.frictionSlowdown = 1.6;
      this.bellSwingVel = -1.6;
      const bx = this.blueprintBaseX;
      const by = this.blueprintBaseY;
      const wSlot = this.mountSlots.whole;
      const lSlot = this.mountSlots.left;
      const rSlot = this.mountSlots.right;
      const points = [
        { x: bx + (wSlot.x + lSlot.x) / 2, y: by + (wSlot.y + lSlot.y) / 2 },
        { x: bx + (wSlot.x + rSlot.x) / 2, y: by + (wSlot.y + rSlot.y) / 2 },
        { x: bx + (lSlot.x + rSlot.x) / 2, y: by + (lSlot.y + rSlot.y) / 2 }
      ];
      for (const p of points) {
        for (let i = 0; i < 8; i++) {
          const ang = Math.random() * Math.PI * 2;
          const spd = 70 + Math.random() * 140;
          this.sparks.push({
            x: p.x,
            y: p.y,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd - 35,
            life: 0.35 + Math.random() * 0.25,
            maxLife: 0.6,
            size: 2.5 + Math.random() * 3,
            color: Math.random() > 0.4 ? 16756275 : 16734751
          });
        }
      }
      if (navigator.vibrate) {
        try {
          navigator.vibrate(25);
        } catch {
        }
      }
    }
    ringTowerBell(strength) {
      this.bellSwingVel = strength * 10;
      this.soundRings.push({
        x: this.L.bellX,
        y: this.L.bellY + 46 * this.L.bellScale * 2.2,
        radius: 18,
        maxRadius: this.L.compact ? 120 : 190,
        alpha: 0.85
      });
    }
    setOperator(op) {
      if (this.screen !== "playing" || this.phase !== "equations") return;
      if (this.activeOperator !== op) {
        soundManager.playBeltSnap();
      }
      this.activeOperator = op;
      this.builderNumbers = [];
      this.refreshBeltToggle();
      this.refreshEquationBuilder();
    }
    pickEquationNumber(value, role) {
      if (this.screen !== "playing" || this.phase !== "equations") return;
      if (this.builderNumbers.length >= 3) return;
      soundManager.playGearClink();
      if (role) {
        this.animateSlotPop(role);
      }
      this.builderNumbers.push(value);
      this.refreshEquationBuilder();
      if (this.builderNumbers.length === 3) {
        const res = evaluateEquationAttempt(
          this.builderNumbers,
          this.activeOperator,
          this.expectedEquations,
          this.solvedEquationKeys
        );
        if (res.status === "valid" && res.matched) {
          this.solvedEquationKeys.add(res.matched.key);
          const solvedCount = this.solvedEquationKeys.size;
          const pts = Math.round(50 * this.multiplier);
          this.score += pts;
          this.cogSpeedBoost = Math.min(3.2, this.cogSpeedBoost + 0.3);
          soundManager.playChimeStep(solvedCount + 1);
          this.ringTowerBell(0.32 + solvedCount * 0.08);
          this.setHint(
            `Chime ${solvedCount}/4! ${formatEquationDisplay(res.matched)} (+${pts} pts)`,
            "good"
          );
          const plusDone = this.expectedEquations.filter((e) => e.op === "+").every((e) => this.solvedEquationKeys.has(e.key));
          const minusDone = this.expectedEquations.filter((e) => e.op === "-").every((e) => this.solvedEquationKeys.has(e.key));
          if (this.activeOperator === "+" && plusDone && !minusDone) {
            this.activeOperator = "-";
          } else if (this.activeOperator === "-" && minusDone && !plusDone) {
            this.activeOperator = "+";
          }
          this.builderNumbers = [];
          this.refreshBeltToggle();
          this.refreshEquationLedger();
          this.refreshEquationBuilder();
          this.refreshHud();
          if (solvedCount === 4) {
            this.completeCurrentLevel();
          }
        } else if (res.status === "duplicate") {
          soundManager.playUiClick();
          this.setHint(res.hint ?? "Already built that equation!", "normal");
          this.time.delayedCall(220, () => {
            this.builderNumbers = [];
            this.refreshEquationBuilder();
          });
        } else {
          this.frictionCount++;
          this.levelFriction++;
          this.triggerFrictionFeedback();
          this.setHint(res.hint ?? "Try another order for those gears!", "warn");
          this.time.delayedCall(320, () => {
            this.builderNumbers = [];
            this.refreshEquationBuilder();
          });
        }
      }
    }
    completeCurrentLevel() {
      this.phase = "solved";
      const lvl = this.currentLevel();
      if (this.levelFriction === 0) {
        this.cleanStreak++;
        this.multiplier = Math.min(3, Math.round((1 + this.cleanStreak * 0.5) * 10) / 10);
      } else {
        this.cleanStreak = 0;
      }
      const levelBonus = Math.round(150 * this.multiplier);
      this.score += levelBonus;
      this.ornamentsEarned.push(lvl.ornamentFrame);
      this.persistProgress();
      soundManager.playVictoryFanfare();
      this.ringTowerBell(0.65);
      this.cogSpeedBoost = 3.5;
      this.refreshHud();
      const card = this.solvedOverlay.getByName("card");
      const ornamentImg = card.getByName("ornamentImg");
      const rewardText = card.getByName("rewardText");
      const bonusText = card.getByName("bonusText");
      const nextBtn = card.getByName("nextBtn");
      const nextLabel = nextBtn.getByName("label");
      ornamentImg.setFrame(lvl.ornamentFrame);
      rewardText.setText(`Workshop Ornament: ${lvl.ornamentName}`);
      bonusText.setText(`+${levelBonus} Bonus  \u2022  Clockwork Multiplier \xD7${this.multiplier.toFixed(1)}`);
      nextLabel.setText(
        this.levelIndex >= PUZZLE_LEVELS.length - 1 ? "Finish Tour" : "Next Clockwork"
      );
      this.solvedOverlay.setVisible(true);
      card.setScale(0.86);
      this.tweens.add({
        targets: card,
        scaleX: 1,
        scaleY: 1,
        duration: 240,
        ease: "Back.Out"
      });
    }
    nextLevel() {
      if (this.screen !== "playing") return;
      soundManager.playUiClick();
      this.solvedOverlay.setVisible(false);
      if (this.levelIndex >= PUZZLE_LEVELS.length - 1) {
        this.screen = "gameover";
        this.persistProgress();
        const card = this.gameoverOverlay.getByName("card");
        const summary = card.getByName("summary");
        summary.setText(
          `All 12 Bell Tower Clockworks Tuned!
Final Score: ${this.score}   \u2022   Best: ${this.highScore}
Brass Ornaments Collected: ${this.ornamentsEarned.length}`
        );
        this.gameoverOverlay.setVisible(true);
        return;
      }
      this.loadLevel(this.levelIndex + 1, true);
    }
    setHint(message, tone) {
      this.hintMessage = message;
      this.hintTone = tone;
      this.hintBubbleText.setText(message);
      const color = tone === "good" ? "#1e5c34" : tone === "warn" ? "#8c2214" : "#3c2410";
      this.hintBubbleText.setColor(color);
    }
    refreshMountSlots() {
      const roles = ["whole", "left", "right"];
      for (const role of roles) {
        const slot = this.mountSlots[role];
        const val = this.triad[role];
        const hasVal = val !== null;
        slot.gearSprite.setVisible(hasVal);
        slot.numberText.setVisible(hasVal);
        if (hasVal) {
          slot.numberText.setText(String(val));
          if (this.triadJammed) {
            slot.gearSprite.setTint(16750967);
          } else {
            slot.gearSprite.clearTint();
          }
        }
        slot.socketGfx.clear();
        const r = slot.radius;
        slot.socketGfx.fillStyle(role === "whole" ? 15324067 : 14994592, 0.72);
        slot.socketGfx.fillCircle(0, 0, r * 0.88);
        slot.socketGfx.lineStyle(
          3,
          this.triadJammed ? 11875356 : role === "whole" ? 12092458 : 9395500,
          0.95
        );
        slot.socketGfx.strokeCircle(0, 0, r * 0.88);
      }
    }
    refreshTrayHighlights() {
      for (const tok of this.trayTokens) {
        const selected = !tok.used && this.selectedTrayIndex === tok.trayIndex;
        tok.glowCircle.setFillStyle(16173404, selected ? 0.34 : 0);
        tok.glowCircle.setStrokeStyle(3, 14193448, selected ? 1 : 0);
      }
    }
    refreshBeltToggle() {
      const visible = this.phase === "equations";
      this.beltToggleContainer.setVisible(visible);
      if (!visible) return;
      const btnW = this.L.compact ? 114 : 138;
      const btnH = this.L.compact ? 38 : 44;
      const gap = 12;
      const drawBtn = (g, cx, active, activeFill) => {
        g.clear();
        g.fillStyle(active ? activeFill : 8085571, 1);
        g.fillRoundedRect(cx - btnW / 2, -btnH / 2, btnW, btnH, 10);
        g.lineStyle(active ? 3 : 2, active ? 16176506 : 5388576, 1);
        g.strokeRoundedRect(cx - btnW / 2, -btnH / 2, btnW, btnH, 10);
      };
      const leftCx = -(btnW / 2 + gap / 2);
      const rightCx = btnW / 2 + gap / 2;
      drawBtn(this.addBtnBg, leftCx, this.activeOperator === "+", 2520393);
      drawBtn(this.subBtnBg, rightCx, this.activeOperator === "-", 10701092);
      this.addBtnText.setPosition(leftCx, 0).setAlpha(this.activeOperator === "+" ? 1 : 0.78);
      this.subBtnText.setPosition(rightCx, 0).setAlpha(this.activeOperator === "-" ? 1 : 0.78);
      this.addBtnZone.setPosition(leftCx, 0).setSize(btnW, Math.max(44, btnH));
      this.subBtnZone.setPosition(rightCx, 0).setSize(btnW, Math.max(44, btnH));
    }
    refreshEquationLedger() {
      const solvedCount = this.solvedEquationKeys.size;
      this.ledgerTitleText.setText(`FACT FAMILY EQUATIONS (${solvedCount} / 4)`);
      const rowW = this.L.ledgerW - 20;
      const rowH = this.L.compact ? 33 : 52;
      for (let i = 0; i < 4; i++) {
        const bg = this.equationRowBgs[i];
        const txt = this.equationRowTexts[i];
        const chk = this.equationRowChecks[i];
        const eq = this.expectedEquations[i];
        const isSolved = eq ? this.solvedEquationKeys.has(eq.key) : false;
        const isAdd = i < 2;
        bg.clear();
        bg.fillStyle(isSolved ? 14281940 : 16049348, 0.96);
        bg.fillRoundedRect(-rowW / 2, -rowH / 2, rowW, rowH, 10);
        bg.lineStyle(2, isSolved ? 3902034 : isAdd ? 9268289 : 10049592, 1);
        bg.strokeRoundedRect(-rowW / 2, -rowH / 2, rowW, rowH, 10);
        if (isSolved && eq) {
          txt.setText(formatEquationDisplay(eq));
          txt.setColor("#1f5932");
          chk.setText("\u2713");
        } else {
          const opSym = isAdd ? "+" : "\u2212";
          txt.setText(`[ ? ]  ${opSym}  [ ? ]  =  [ ? ]`);
          txt.setColor(this.phase === "equations" ? "#5c3c1e" : "#8d7050");
          chk.setText(isAdd ? "ADD" : "SUB");
          chk.setColor(isAdd ? "#2f6e49" : "#964927");
        }
        chk.setPosition(rowW / 2 - 34, 0);
        chk.setFontSize(isSolved ? this.L.compact ? 22 : 26 : this.L.compact ? 11 : 13);
      }
    }
    refreshEquationBuilder() {
      const show = this.phase === "equations";
      this.builderContainer.setVisible(show);
      if (!show) return;
      const w = this.L.ledgerW - 20;
      const h = this.L.compact ? 52 : 62;
      this.builderBg.clear();
      this.builderBg.fillStyle(15258278, 0.96);
      this.builderBg.fillRoundedRect(-w / 2, -h / 2, w, h, 12);
      this.builderBg.lineStyle(2.5, 11040304, 1);
      this.builderBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 12);
      const startX = -w / 2 + 44;
      const step = Math.min(54, (w - 130) / 4.2);
      const xs = [startX, startX + step * 2, startX + step * 4];
      for (let i = 0; i < 3; i++) {
        const val = this.builderNumbers[i];
        const boxW = this.L.compact ? 38 : 44;
        const boxH = this.L.compact ? 34 : 40;
        const isNext = i === this.builderNumbers.length;
        this.builderBg.fillStyle(val !== void 0 ? 16775399 : 16049865, 1);
        this.builderBg.fillRoundedRect(xs[i] - boxW / 2, -boxH / 2, boxW, boxH, 8);
        this.builderBg.lineStyle(isNext ? 2.5 : 1.5, isNext ? 13666596 : 9069622, 1);
        this.builderBg.strokeRoundedRect(xs[i] - boxW / 2, -boxH / 2, boxW, boxH, 8);
        this.builderSlotTexts[i].setPosition(xs[i], 0).setText(val !== void 0 ? String(val) : "?").setColor(val !== void 0 ? "#381e0a" : "#9c7e5a");
      }
      this.builderOpText.setPosition(startX + step, 0).setText(this.activeOperator === "+" ? "+" : "\u2212").setColor(this.activeOperator === "+" ? "#1f6a44" : "#9d3f1d");
      const eqSign = this.builderContainer.getByName("eqSign");
      eqSign.setPosition(startX + step * 3, 0);
      this.builderClearBtn.setPosition(w / 2 - 46, 0);
    }
    refreshHud() {
      const lvl = this.currentLevel();
      this.hudLevelText.setText(
        this.L.compact ? `Lv ${lvl.id}/${PUZZLE_LEVELS.length} \u2022 ${lvl.tier}` : `Level ${lvl.id}/${PUZZLE_LEVELS.length} \u2022 ${lvl.title} (${lvl.tier})`
      );
      this.hudScoreText.setText(`Score: ${this.score}`);
      this.hudMultText.setText(`\xD7${this.multiplier.toFixed(1)}`);
      this.hudOrnamentText.setText(`${this.ornamentsEarned.length}`);
      for (let i = 0; i < 4; i++) {
        const unlocked = this.ornamentsEarned.includes(i);
        this.hudOrnamentIcons[i].setAlpha(unlocked ? 1 : 0.25);
      }
    }
    applyLayout() {
      const L = this.L;
      const bgScale = Math.max(L.w / 2048, L.h / 1024);
      this.bgImage.setPosition(L.w / 2, L.h / 2).setScale(bgScale);
      const cogScaleFactor = L.compact ? 0.55 : 0.82;
      for (const c of this.ambientCogs) {
        c.sprite.setPosition(L.w * c.rx, L.h * c.ry).setScale(c.baseScale * cogScaleFactor);
      }
      this.bellSprite.setPosition(L.bellX, L.bellY).setScale(L.bellScale);
      this.blueprintBaseX = L.boardX;
      this.blueprintBaseY = L.boardY;
      this.blueprintContainer.setPosition(this.blueprintBaseX, this.blueprintBaseY);
      this.boardGfx.clear();
      this.boardGfx.fillStyle(2035975, 0.42);
      this.boardGfx.fillRoundedRect(4, 6, L.boardW, L.boardH, 18);
      this.boardGfx.fillStyle(9200173, 1);
      this.boardGfx.fillRoundedRect(0, 0, L.boardW, L.boardH, 16);
      this.boardGfx.lineStyle(3, 14201187, 1);
      this.boardGfx.strokeRoundedRect(1.5, 1.5, L.boardW - 3, L.boardH - 3, 15);
      const inset = L.compact ? 9 : 13;
      this.boardGfx.fillStyle(15917502, 0.96);
      this.boardGfx.fillRoundedRect(inset, inset, L.boardW - inset * 2, L.boardH - inset * 2, 10);
      this.boardGfx.lineStyle(1.5, 12096860, 0.8);
      this.boardGfx.strokeRoundedRect(
        inset + 6,
        inset + 6,
        L.boardW - (inset + 6) * 2,
        L.boardH - (inset + 6) * 2,
        7
      );
      this.boardGfx.lineStyle(1, 13217666, 0.28);
      const gridStep = L.compact ? 28 : 36;
      for (let gx = inset + gridStep; gx < L.boardW - inset; gx += gridStep) {
        this.boardGfx.lineBetween(gx, inset + 8, gx, L.boardH - inset - 8);
      }
      for (let gy = inset + gridStep; gy < L.boardH - inset; gy += gridStep) {
        this.boardGfx.lineBetween(inset + 8, gy, L.boardW - inset - 8, gy);
      }
      const rivetPts = [
        [inset * 0.5, inset * 0.5],
        [L.boardW - inset * 0.5, inset * 0.5],
        [inset * 0.5, L.boardH - inset * 0.5],
        [L.boardW - inset * 0.5, L.boardH - inset * 0.5]
      ];
      for (const [rx, ry] of rivetPts) {
        this.boardGfx.fillStyle(15254644, 1);
        this.boardGfx.fillCircle(rx, ry, 4);
        this.boardGfx.lineStyle(1, 5190162, 1);
        this.boardGfx.strokeCircle(rx, ry, 4);
      }
      const divX = L.ledgerX - L.boardW * 0.015;
      this.boardGfx.lineStyle(1.5, 11833174, 0.55);
      this.boardGfx.lineBetween(divX, inset + 16, divX, L.boardH * 0.76);
      const r = L.triRadius;
      const slotCoords = {
        whole: { x: L.triCenterX, y: L.triCenterY - r * 0.92 },
        left: { x: L.triCenterX - r * 0.95, y: L.triCenterY + r * 0.68 },
        right: { x: L.triCenterX + r * 0.95, y: L.triCenterY + r * 0.68 }
      };
      const gearScale = L.gearSize / 256;
      for (const role of ["whole", "left", "right"]) {
        const slot = this.mountSlots[role];
        slot.x = slotCoords[role].x;
        slot.y = slotCoords[role].y;
        slot.radius = L.gearSize * (role === "whole" ? 1.08 : 1) / 2;
        slot.container.setPosition(slot.x, slot.y);
        slot.gearSprite.setScale(gearScale * (role === "whole" ? 1.08 : 1));
        slot.numberText.setFontSize(L.compact ? 26 : 36);
        slot.roleLabel.setPosition(0, role === "whole" ? -slot.radius - 12 : slot.radius + 13);
        slot.roleLabel.setFontSize(L.compact ? 11 : 13);
        slot.hitZone.setSize(Math.max(64, slot.radius * 2.1), Math.max(64, slot.radius * 2.1));
      }
      this.beltToggleContainer.setPosition(
        L.triCenterX,
        slotCoords.left.y + L.gearSize * 0.68 + (L.compact ? 24 : 34)
      );
      this.refreshBeltToggle();
      const ledgerCx = L.ledgerX + L.ledgerW / 2;
      this.ledgerTitleText.setPosition(ledgerCx, L.ledgerY).setFontSize(L.compact ? 14 : 19);
      const rowSpacing = L.compact ? 37 : 60;
      const firstRowY = L.ledgerY + (L.compact ? 34 : 54);
      for (let i = 0; i < 4; i++) {
        this.equationRowContainers[i].setPosition(ledgerCx, firstRowY + i * rowSpacing);
        this.equationRowTexts[i].setFontSize(L.compact ? 17 : 25);
      }
      this.refreshEquationLedger();
      this.builderContainer.setPosition(ledgerCx, firstRowY + 4 * rowSpacing + (L.compact ? 6 : 18));
      this.refreshEquationBuilder();
      const hintH = L.compact ? 36 : 56;
      const hintW = Math.min(L.boardW * 0.44, 430);
      const hintX = L.compact ? 18 : 28;
      const hintY = L.boardH - hintH / 2 - (L.compact ? 10 : 16);
      if (this.phase === "triad") {
        const rx = L.ledgerX + 10;
        const rw = L.ledgerW - 20;
        const ry = firstRowY + 4 * rowSpacing + (L.compact ? 4 : 16);
        this.positionHorologistHint(rx, ry, rw, hintH);
      } else {
        this.positionHorologistHint(hintX, hintY, hintW, hintH);
      }
      const trayCount = this.trayTokens.length;
      const traySpan = Math.min(L.boardW * 0.72, trayCount * (L.trayGearSize + 24));
      const trayStartX = L.boardW / 2 - traySpan / 2 + traySpan / (trayCount * 2);
      const trayStep = traySpan / Math.max(1, trayCount);
      const trayScale = L.trayGearSize / 256;
      this.trayTokens.forEach((tok, idx) => {
        tok.homeX = trayStartX + idx * trayStep;
        tok.homeY = L.trayY;
        if (!tok.dragging) {
          tok.container.setPosition(tok.homeX, tok.homeY);
        }
        tok.gearSprite.setScale(trayScale);
        tok.glowCircle.setRadius(L.trayGearSize * 0.54);
        tok.numberText.setFontSize(L.compact ? 21 : 28);
        tok.container.setSize(Math.max(54, L.trayGearSize), Math.max(54, L.trayGearSize));
        tok.container.setVisible(this.phase === "triad" && !tok.used);
      });
      this.hudBg.clear();
      this.hudBg.fillStyle(2956045, 0.94);
      this.hudBg.fillRect(0, 0, L.w, L.hudH);
      this.hudBg.lineStyle(2, 13080904, 0.9);
      this.hudBg.lineBetween(0, L.hudH, L.w, L.hudH);
      const hudMidY = L.hudH / 2;
      const leftSafe = L.compact ? 54 : 22;
      this.hudLevelText.setPosition(leftSafe, hudMidY).setFontSize(L.compact ? 14 : 18);
      this.hudScoreText.setPosition(L.w * 0.52, hudMidY).setFontSize(L.compact ? 14 : 18);
      this.hudMultText.setPosition(L.w * 0.52 + (L.compact ? 52 : 68), hudMidY).setFontSize(L.compact ? 13 : 16);
      const ornIconScale = L.compact ? 0.068 : 0.088;
      const ornStep = L.compact ? 26 : 34;
      const ornStartX = L.w - (L.compact ? 248 : 310);
      const pillW = ornStep * 4 + 34;
      const pillH = L.compact ? 30 : 36;
      this.hudBg.fillStyle(4861977, 0.9);
      this.hudBg.fillRoundedRect(ornStartX - 18, hudMidY - pillH / 2, pillW, pillH, 9);
      this.hudBg.lineStyle(1.5, 13146955, 0.85);
      this.hudBg.strokeRoundedRect(ornStartX - 18, hudMidY - pillH / 2, pillW, pillH, 9);
      for (let i = 0; i < 4; i++) {
        this.hudOrnamentIcons[i].setPosition(ornStartX + i * ornStep, hudMidY - 1).setScale(ornIconScale);
      }
      this.hudOrnamentText.setPosition(ornStartX + 4 * ornStep - 4, hudMidY).setFontSize(L.compact ? 14 : 17);
      this.muteBtnContainer.setPosition(L.w - (L.compact ? 84 : 96), hudMidY);
      this.helpBtnContainer.setPosition(L.w - (L.compact ? 26 : 32), hudMidY);
      this.layoutModal(this.titleOverlay, Math.min(L.w - 32, 620), Math.min(L.h - 32, 300));
      this.layoutModal(this.solvedOverlay, Math.min(L.w - 32, 460), Math.min(L.h - 32, 320));
      this.layoutModal(this.gameoverOverlay, Math.min(L.w - 32, 500), Math.min(L.h - 32, 290));
      this.layoutModal(this.helpOverlay, Math.min(L.w - 32, 540), Math.min(L.h - 32, 280));
      this.refreshMountSlots();
      this.refreshHud();
    }
    positionHorologistHint(x, y, w, h) {
      this.hintBubbleBg.clear();
      const bgFill = this.hintTone === "good" ? 14676184 : this.hintTone === "warn" ? 16309458 : 16379348;
      const stroke = this.hintTone === "good" ? 3902034 : this.hintTone === "warn" ? 11875356 : 12094280;
      this.hintBubbleBg.fillStyle(bgFill, 0.96);
      this.hintBubbleBg.fillRoundedRect(x, y - h / 2, w, h, 10);
      this.hintBubbleBg.lineStyle(2, stroke, 1);
      this.hintBubbleBg.strokeRoundedRect(x, y - h / 2, w, h, 10);
      const avatarSize = h * 0.92;
      this.horologistSprite.setPosition(x + avatarSize * 0.56, y).setScale(avatarSize / 256);
      this.hintBubbleText.setPosition(x + avatarSize + 10, y).setFontSize(this.L.compact ? 12 : 14).setWordWrapWidth(Math.max(120, w - avatarSize - 20));
    }
    layoutModal(overlay, cw, ch) {
      const backdrop = overlay.getByName("backdrop");
      const card = overlay.getByName("card");
      if (backdrop) {
        backdrop.setPosition(this.L.w / 2, this.L.h / 2).setSize(this.L.w, this.L.h);
      }
      if (card) {
        card.setPosition(this.L.w / 2, this.L.h / 2);
        const scaleFit = Math.min(1, cw / 580, ch / 290);
        card.setScale(this.L.compact ? Math.max(0.76, scaleFit) : 1);
        const cardBg = card.getByName("cardBg");
        if (cardBg) {
          const bw = 580;
          const bh = 290;
          cardBg.clear();
          cardBg.fillStyle(1970439, 0.55);
          cardBg.fillRoundedRect(-bw / 2 + 5, -bh / 2 + 7, bw, bh, 20);
          cardBg.fillStyle(9331501, 1);
          cardBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 18);
          cardBg.lineStyle(3, 15254900, 1);
          cardBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 18);
          cardBg.fillStyle(16180933, 1);
          cardBg.fillRoundedRect(-bw / 2 + 12, -bh / 2 + 12, bw - 24, bh - 24, 12);
          cardBg.lineStyle(1.5, 12095570, 0.85);
          cardBg.strokeRoundedRect(-bw / 2 + 18, -bh / 2 + 18, bw - 36, bh - 36, 9);
        }
      }
    }
    update(_time, delta) {
      if (this.isPaused) return;
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.simTime += dt;
      if (this.frictionSlowdown > 0) {
        this.frictionSlowdown = Math.max(0, this.frictionSlowdown - dt * 1.2);
      }
      const targetBoost = 1 + (this.multiplier - 1) * 0.75;
      this.cogSpeedBoost = import_phaser2.default.Math.Linear(this.cogSpeedBoost, targetBoost, dt * 1.5);
      const effectiveSpeed = this.cogSpeedBoost * (this.frictionSlowdown > 0 ? 0.25 : 1);
      for (const c of this.ambientCogs) {
        c.sprite.rotation += c.speed * effectiveSpeed * dt;
      }
      if (this.titleOverlay.visible) {
        const card = this.titleOverlay.getByName("card");
        const gd = card?.getByName("gearDeco");
        if (gd) gd.rotation += 0.45 * dt;
      }
      const gearsTurning = this.phase === "equations" || this.phase === "solved";
      if (gearsTurning && !this.triadJammed) {
        const dir = this.activeOperator === "+" ? 1 : -1;
        const spd = 0.85 * effectiveSpeed * dir;
        this.mountSlots.whole.gearSprite.rotation += spd * dt;
        this.mountSlots.left.gearSprite.rotation -= spd * 1.08 * dt;
        this.mountSlots.right.gearSprite.rotation -= spd * 1.08 * dt;
        this.beltOffset = (this.beltOffset + dt * 42 * effectiveSpeed) % 24;
      }
      if (this.shakeTimer > 0) {
        this.shakeTimer = Math.max(0, this.shakeTimer - dt);
        const mag = this.shakeTimer / 0.42 * this.shakeIntensity;
        this.blueprintContainer.setPosition(
          this.blueprintBaseX + (Math.random() * 2 - 1) * mag,
          this.blueprintBaseY + (Math.random() * 2 - 1) * mag * 0.6
        );
      } else {
        this.blueprintContainer.setPosition(this.blueprintBaseX, this.blueprintBaseY);
      }
      const springK = 22;
      const damping = 2.6;
      const accel = -springK * this.bellSwingAngle - damping * this.bellSwingVel;
      this.bellSwingVel += accel * dt;
      this.bellSwingAngle += this.bellSwingVel * dt;
      const idleSway = Math.sin(this.simTime * 1.4) * 0.025;
      this.bellSprite.rotation = this.bellSwingAngle + idleSway;
      this.drawDriveBelts(gearsTurning);
      this.updateAndDrawFx(dt);
    }
    drawDriveBelts(active) {
      const g = this.beltGfx;
      g.clear();
      const w = this.mountSlots.whole;
      const l = this.mountSlots.left;
      const r = this.mountSlots.right;
      const beltColor = this.triadJammed ? 11875356 : active ? this.activeOperator === "+" ? 2849355 : 11685412 : 9333565;
      g.lineStyle(this.L.compact ? 8 : 11, 5058838, 0.45);
      g.lineBetween(l.x, l.y, w.x, w.y);
      g.lineBetween(r.x, r.y, w.x, w.y);
      g.lineBetween(l.x, l.y, r.x, r.y);
      g.lineStyle(this.L.compact ? 4 : 6, beltColor, active ? 0.92 : 0.65);
      g.lineBetween(l.x, l.y, w.x, w.y);
      g.lineBetween(r.x, r.y, w.x, w.y);
      g.lineBetween(l.x, l.y, r.x, r.y);
      if (active && !this.triadJammed) {
        const edges = this.activeOperator === "+" ? [
          [l.x, l.y, w.x, w.y],
          [r.x, r.y, w.x, w.y]
        ] : [
          [w.x, w.y, l.x, l.y],
          [w.x, w.y, r.x, r.y]
        ];
        g.fillStyle(16769420, 0.95);
        for (const [x1, y1, x2, y2] of edges) {
          const len = import_phaser2.default.Math.Distance.Between(x1, y1, x2, y2);
          for (let d = this.beltOffset; d < len; d += 24) {
            const t = d / len;
            const px = import_phaser2.default.Math.Linear(x1, x2, t);
            const py = import_phaser2.default.Math.Linear(y1, y2, t);
            g.fillCircle(px, py, 3.2);
          }
        }
      }
      const cx = (w.x + l.x + r.x) / 3;
      const cy = (w.y + l.y + r.y) / 3 + 4;
      g.fillStyle(16313296, 0.92);
      g.fillCircle(cx, cy, this.L.compact ? 15 : 19);
      g.lineStyle(2, beltColor, 1);
      g.strokeCircle(cx, cy, this.L.compact ? 15 : 19);
      g.lineStyle(3, beltColor, 1);
      g.lineBetween(cx - 7, cy, cx + 7, cy);
      if (!active || this.activeOperator === "+") {
        g.lineBetween(cx, cy - 7, cx, cy + 7);
      }
    }
    updateAndDrawFx(dt) {
      const g = this.fxGraphics;
      g.clear();
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const s = this.sparks[i];
        s.life -= dt;
        if (s.life <= 0) {
          this.sparks.splice(i, 1);
          continue;
        }
        s.vy += 320 * dt;
        s.x += s.vx * dt;
        s.y += s.vy * dt;
        const alpha = Math.max(0, s.life / s.maxLife);
        g.fillStyle(s.color, alpha);
        g.fillCircle(s.x, s.y, s.size * alpha + 1);
      }
      for (let i = this.soundRings.length - 1; i >= 0; i--) {
        const ring = this.soundRings[i];
        ring.radius += 160 * dt;
        ring.alpha -= 1.05 * dt;
        if (ring.alpha <= 0 || ring.radius >= ring.maxRadius) {
          this.soundRings.splice(i, 1);
          continue;
        }
        g.lineStyle(3, 16241519, ring.alpha);
        g.strokeCircle(ring.x, ring.y, ring.radius);
      }
    }
    getPublicState() {
      return {
        screen: this.screen,
        phase: this.phase,
        levelIndex: this.levelIndex,
        levelCount: PUZZLE_LEVELS.length,
        score: this.score,
        highScore: this.highScore,
        multiplier: this.multiplier,
        lives: 3,
        ornamentsCount: this.ornamentsEarned.length,
        triad: { ...this.triad },
        activeOperator: this.activeOperator,
        solvedEquations: Array.from(this.solvedEquationKeys),
        builderNumbers: [...this.builderNumbers],
        frictionCount: this.frictionCount,
        muted: soundManager.isMuted(),
        player: {
          name: "Apprentice Horologist",
          selectedTrayIndex: this.selectedTrayIndex
        }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getPublicState();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(stepDt);
          }
        },
        pause() {
          self.isPaused = true;
        },
        resume() {
          self.isPaused = false;
        },
        startGame() {
          self.startGame();
        },
        placeGear(role, value) {
          self.placeGear(role, value);
        },
        setOperator(op) {
          self.setOperator(op);
        },
        pickEquationNumber(value) {
          self.pickEquationNumber(value);
        },
        nextLevel() {
          self.nextLevel();
        }
      };
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser3.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#23170d",
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      autoCenter: import_phaser3.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR"
    },
    scene: [BootScene, ClockworkScene]
  };
  var game = new import_phaser3.default.Game(config);
  game.events.once(import_phaser3.default.Core.Events.READY, () => {
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
    }
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUl0T2V6VC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8vc291bmRNYW5hZ2VyLnRzIiwgIi4uL3NyYy9zY2VuZXMvQ2xvY2t3b3JrU2NlbmUudHMiLCAiLi4vc3JjL2RhdGEvbGV2ZWxzLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJvb3RTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jvb3RTY2VuZSc7XG5pbXBvcnQgeyBDbG9ja3dvcmtTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Nsb2Nrd29ya1NjZW5lJztcblxuY29uc3QgY29uZmlnOiBQaGFzZXIuVHlwZXMuQ29yZS5HYW1lQ29uZmlnID0ge1xuICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICBiYWNrZ3JvdW5kQ29sb3I6ICcjMjMxNzBkJyxcbiAgc2NhbGU6IHtcbiAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gIH0sXG4gIHJlbmRlcjoge1xuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gIH0sXG4gIHNjZW5lOiBbQm9vdFNjZW5lLCBDbG9ja3dvcmtTY2VuZV0sXG59O1xuXG5jb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbi8vIEd1YXJkIFdlYkdMIGNvbnRleHQgbG9zcyBjbGVhbmx5XG5nYW1lLmV2ZW50cy5vbmNlKFBoYXNlci5Db3JlLkV2ZW50cy5SRUFEWSwgKCkgPT4ge1xuICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgaWYgKGNhbnZhcykge1xuICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICB9KTtcbiAgfVxufSk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgc291bmRNYW5hZ2VyIH0gZnJvbSAnLi4vYXVkaW8vc291bmRNYW5hZ2VyJztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQm9vdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiwgd2lkdGgsIGhlaWdodCwgMHgyMzE3MGQpO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiAtIDIwLCAnV2luZGluZyB0aGUgQmVsbCBUb3dlci4uLicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmNGUzYzEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGJhckJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKHdpZHRoIC8gMiwgaGVpZ2h0IC8gMiArIDI0LCAyODAsIDE0LCAweDNiMjYxNSk7XG4gICAgYmFyQmcuc2V0U3Ryb2tlU3R5bGUoMiwgMHhjODlhNGIpO1xuICAgIGNvbnN0IGJhckZpbGwgPSB0aGlzLmFkZC5yZWN0YW5nbGUod2lkdGggLyAyIC0gMTM2LCBoZWlnaHQgLyAyICsgMjQsIDAsIDgsIDB4ZThiOTU0KS5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMubG9hZC5vbigncHJvZ3Jlc3MnLCAodmFsOiBudW1iZXIpID0+IHtcbiAgICAgIGJhckZpbGwud2lkdGggPSAyNzIgKiB2YWw7XG4gICAgfSk7XG5cbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3dvcmtzaG9wX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy93b3Jrc2hvcF9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2hvcm9sb2dpc3QnLCAnYXNzZXRzL3Nwcml0ZXMvaG9yb2xvZ2lzdC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dlYXJfY29wcGVyJywgJ2Fzc2V0cy9zcHJpdGVzL2dlYXJfY29wcGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZ2Vhcl9icmFzc19nb2xkJywgJ2Fzc2V0cy9zcHJpdGVzL2dlYXJfYnJhc3NfZ29sZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3Rvd2VyX2JlbGwnLCAnYXNzZXRzL3Nwcml0ZXMvdG93ZXJfYmVsbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ29ybmFtZW50c19zaGVldCcsICdhc3NldHMvc3ByaXRlcy9vcm5hbWVudHNfc2hlZXRfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGJnLmRlc3Ryb3koKTtcbiAgICAgIGxhYmVsLmRlc3Ryb3koKTtcbiAgICAgIGJhckJnLmRlc3Ryb3koKTtcbiAgICAgIGJhckZpbGwuZGVzdHJveSgpO1xuICAgIH0pO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIC8vIFByZWxvYWQgYXVkaW8gYXN5bmNocm9ub3VzbHkgd2hpbGUgYXdhaXRpbmcgZm9udHNcbiAgICB2b2lkIHNvdW5kTWFuYWdlci5pbml0KCk7XG5cbiAgICBjb25zdCBzdGFydE1haW4gPSAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY2VuZS5pc0FjdGl2ZSgnQm9vdFNjZW5lJykpIHtcbiAgICAgICAgdGhpcy5zY2VuZS5zdGFydCgnQ2xvY2t3b3JrU2NlbmUnKTtcbiAgICAgIH1cbiAgICB9O1xuXG4gICAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgICBQcm9taXNlLnJhY2UoW1xuICAgICAgICBkb2N1bWVudC5mb250cy5yZWFkeSxcbiAgICAgICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgNjAwKSksXG4gICAgICBdKS50aGVuKHN0YXJ0TWFpbik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHN0YXJ0TWFpbigpO1xuICAgIH1cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vYmdtX2Nsb2Nrd29yay5tcDMnLFxuICBnZWFyX3BpY2t1cDogJ2Fzc2V0cy9hdWRpby9nZWFyX3BpY2t1cC53YXYnLFxuICBnZWFyX2NsaW5rOiAnYXNzZXRzL2F1ZGlvL2dlYXJfY2xpbmsud2F2JyxcbiAgYmVsdF9zbmFwOiAnYXNzZXRzL2F1ZGlvL2JlbHRfc25hcC53YXYnLFxuICBmcmljdGlvbl9ncmluZDogJ2Fzc2V0cy9hdWRpby9mcmljdGlvbl9ncmluZC53YXYnLFxuICB3YXJuaW5nX2JlbGw6ICdhc3NldHMvYXVkaW8vd2FybmluZ19iZWxsLndhdicsXG4gIGNoaW1lXzE6ICdhc3NldHMvYXVkaW8vY2hpbWVfbm90ZV8xLndhdicsXG4gIGNoaW1lXzI6ICdhc3NldHMvYXVkaW8vY2hpbWVfbm90ZV8yLndhdicsXG4gIGNoaW1lXzM6ICdhc3NldHMvYXVkaW8vY2hpbWVfbm90ZV8zLndhdicsXG4gIGNoaW1lXzQ6ICdhc3NldHMvYXVkaW8vY2hpbWVfbm90ZV80LndhdicsXG4gIGNoaW1lXzU6ICdhc3NldHMvYXVkaW8vY2hpbWVfbm90ZV81LndhdicsXG4gIHZpY3Rvcnk6ICdhc3NldHMvYXVkaW8vdmljdG9yeV9mYW5mYXJlLndhdicsXG4gIHVpX2NsaWNrOiAnYXNzZXRzL2F1ZGlvL3VpX2NsaWNrLndhdicsXG59O1xuXG5jbGFzcyBTb3VuZE1hbmFnZXIge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2Nsb2Nrd29ya19mYWN0X2ZhbWlsaWVzX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMzUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKFRSQUNLUyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBBdWRpbyBsb2FkaW5nIGZhaWx1cmVzIHNob3VsZCBuZXZlciBibG9jayBnYW1lcGxheVxuICAgIH1cbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbmV4dCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfVxuICAgIHJldHVybiBuZXh0O1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBwbGF5VWlDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3VpX2NsaWNrJywgeyB2b2x1bWU6IDAuNTUsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHBsYXlHZWFyUGlja3VwKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZ2Vhcl9waWNrdXAnLCB7IHZvbHVtZTogMC42LCBqaXR0ZXI6IDAuMDUgfSk7XG4gIH1cblxuICBwbGF5R2VhckNsaW5rKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZ2Vhcl9jbGluaycsIHsgdm9sdW1lOiAwLjcsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHBsYXlCZWx0U25hcCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2JlbHRfc25hcCcsIHsgdm9sdW1lOiAwLjY1LCBqaXR0ZXI6IDAuMDMgfSk7XG4gIH1cblxuICBwbGF5RnJpY3Rpb25XYXJuaW5nKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnZnJpY3Rpb25fZ3JpbmQnLCB7IHZvbHVtZTogMC42OCwgaml0dGVyOiAwLjAyIH0pO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnd2FybmluZ19iZWxsJywgeyB2b2x1bWU6IDAuNzUsIG1pbkdhcE1zOiAxMjAgfSk7XG4gIH1cblxuICBwbGF5Q2hpbWVTdGVwKHN0ZXBJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDEsIE1hdGgubWluKDUsIHN0ZXBJbmRleCkpO1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeChgY2hpbWVfJHtjbGFtcGVkfWAsIHsgdm9sdW1lOiAwLjc4IH0pO1xuICB9XG5cbiAgcGxheVZpY3RvcnlGYW5mYXJlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndmljdG9yeScsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBzb3VuZE1hbmFnZXIgPSBuZXcgU291bmRNYW5hZ2VyKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IHNvdW5kTWFuYWdlciB9IGZyb20gJy4uL2F1ZGlvL3NvdW5kTWFuYWdlcic7XG5pbXBvcnQge1xuICBldmFsdWF0ZUVxdWF0aW9uQXR0ZW1wdCxcbiAgZm9ybWF0RXF1YXRpb25EaXNwbGF5LFxuICBnZXRGYWN0RmFtaWx5RXF1YXRpb25zLFxuICBpc1ZhbGlkVHJpYWQsXG4gIFBVWlpMRV9MRVZFTFMsXG59IGZyb20gJy4uL2RhdGEvbGV2ZWxzJztcbmltcG9ydCB7XG4gIERyaXZlT3BlcmF0b3IsXG4gIEVxdWF0aW9uRGVmLFxuICBHYW1lUHVibGljU3RhdGUsXG4gIEdhbWVTY3JlZW4sXG4gIFB1enpsZUxldmVsLFxuICBQdXp6bGVQaGFzZSxcbiAgU2F2ZURhdGEsXG4gIFNsb3RSb2xlLFxuICBUcmlhZFNsb3RzLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIGhpZ2hTY29yZTogMCxcbiAgdW5sb2NrZWRPcm5hbWVudHM6IFtdLFxuICBoaWdoZXN0TGV2ZWxDbGVhcmVkOiAwLFxufTtcblxuaW50ZXJmYWNlIFNwYXJrIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBTb3VuZFJpbmcge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgTW91bnRTbG90VmlzdWFsIHtcbiAgcm9sZTogU2xvdFJvbGU7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgc29ja2V0R2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGdlYXJTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbnVtYmVyVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHJvbGVMYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGhpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBUcmF5VG9rZW5WaXN1YWwge1xuICB0cmF5SW5kZXg6IG51bWJlcjtcbiAgdmFsdWU6IG51bWJlcjtcbiAgdXNlZDogYm9vbGVhbjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBnZWFyU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGdsb3dDaXJjbGU6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG4gIG51bWJlclRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBob21lWDogbnVtYmVyO1xuICBob21lWTogbnVtYmVyO1xuICBkcmFnZ2luZzogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIExheW91dE1ldHJpY3Mge1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbiAgY29tcGFjdDogYm9vbGVhbjtcbiAgaHVkSDogbnVtYmVyO1xuICBib2FyZFg6IG51bWJlcjtcbiAgYm9hcmRZOiBudW1iZXI7XG4gIGJvYXJkVzogbnVtYmVyO1xuICBib2FyZEg6IG51bWJlcjtcbiAgdHJpQ2VudGVyWDogbnVtYmVyO1xuICB0cmlDZW50ZXJZOiBudW1iZXI7XG4gIHRyaVJhZGl1czogbnVtYmVyO1xuICBnZWFyU2l6ZTogbnVtYmVyO1xuICBsZWRnZXJYOiBudW1iZXI7XG4gIGxlZGdlclk6IG51bWJlcjtcbiAgbGVkZ2VyVzogbnVtYmVyO1xuICBsZWRnZXJIOiBudW1iZXI7XG4gIHRyYXlZOiBudW1iZXI7XG4gIHRyYXlHZWFyU2l6ZTogbnVtYmVyO1xuICBiZWxsWDogbnVtYmVyO1xuICBiZWxsWTogbnVtYmVyO1xuICBiZWxsU2NhbGU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIENsb2Nrd29ya1NjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGhhc2U6IFB1enpsZVBoYXNlID0gJ3RyaWFkJztcbiAgcHJpdmF0ZSBsZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgaGlnaFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBtdWx0aXBsaWVyID0gMS4wO1xuICBwcml2YXRlIGNsZWFuU3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBvcm5hbWVudHNFYXJuZWQ6IG51bWJlcltdID0gW107XG4gIHByaXZhdGUgdHJpYWQ6IFRyaWFkU2xvdHMgPSB7IHdob2xlOiBudWxsLCBsZWZ0OiBudWxsLCByaWdodDogbnVsbCB9O1xuICBwcml2YXRlIHRyaWFkVHJheVNvdXJjZTogUmVjb3JkPFNsb3RSb2xlLCBudW1iZXIgfCBudWxsPiA9IHsgd2hvbGU6IG51bGwsIGxlZnQ6IG51bGwsIHJpZ2h0OiBudWxsIH07XG4gIHByaXZhdGUgZXhwZWN0ZWRFcXVhdGlvbnM6IEVxdWF0aW9uRGVmW10gPSBbXTtcbiAgcHJpdmF0ZSBzb2x2ZWRFcXVhdGlvbktleXM6IFNldDxzdHJpbmc+ID0gbmV3IFNldCgpO1xuICBwcml2YXRlIGFjdGl2ZU9wZXJhdG9yOiBEcml2ZU9wZXJhdG9yID0gJysnO1xuICBwcml2YXRlIGJ1aWxkZXJOdW1iZXJzOiBudW1iZXJbXSA9IFtdO1xuICBwcml2YXRlIHNlbGVjdGVkVHJheUluZGV4OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBmcmljdGlvbkNvdW50ID0gMDtcbiAgcHJpdmF0ZSBsZXZlbEZyaWN0aW9uID0gMDtcbiAgcHJpdmF0ZSBoZWxwVmlzaWJsZSA9IGZhbHNlO1xuICBwcml2YXRlIGlzUGF1c2VkID0gZmFsc2U7XG5cbiAgLy8gQW5pbWF0aW9uIHRpbWVycyAmIHBoeXNpY3MgZmVlbFxuICBwcml2YXRlIHNpbVRpbWUgPSAwO1xuICBwcml2YXRlIGJlbHRPZmZzZXQgPSAwO1xuICBwcml2YXRlIGNvZ1NwZWVkQm9vc3QgPSAxLjA7XG4gIHByaXZhdGUgZnJpY3Rpb25TbG93ZG93biA9IDA7XG4gIHByaXZhdGUgc2hha2VUaW1lciA9IDA7XG4gIHByaXZhdGUgc2hha2VJbnRlbnNpdHkgPSAwO1xuICBwcml2YXRlIGJlbGxTd2luZ0FuZ2xlID0gMDtcbiAgcHJpdmF0ZSBiZWxsU3dpbmdWZWwgPSAwO1xuICBwcml2YXRlIHRyaWFkSmFtbWVkID0gZmFsc2U7XG4gIHByaXZhdGUgc3BhcmtzOiBTcGFya1tdID0gW107XG4gIHByaXZhdGUgc291bmRSaW5nczogU291bmRSaW5nW10gPSBbXTtcbiAgcHJpdmF0ZSBoaW50TWVzc2FnZSA9ICdQbGFjZSAzIGJyYXNzIGdlYXJzIHNvIFBhcnQgKyBQYXJ0ID0gV2hvbGUhJztcbiAgcHJpdmF0ZSBoaW50VG9uZTogJ25vcm1hbCcgfCAnZ29vZCcgfCAnd2FybicgPSAnbm9ybWFsJztcblxuICAvLyBQZXJzaXN0ZW50IHNhdmUgY2xlYW51cFxuICBwcml2YXRlIHVuc3ViQXV0b1NhdmU6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIC8vIExheW91dFxuICBwcml2YXRlIEwhOiBMYXlvdXRNZXRyaWNzO1xuXG4gIC8vIFNjZW5lIGRpc3BsYXkgbGF5ZXJzXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBhbWJpZW50Q29nczogeyBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTsgc3BlZWQ6IG51bWJlcjsgYmFzZVNjYWxlOiBudW1iZXI7IHJ4OiBudW1iZXI7IHJ5OiBudW1iZXIgfVtdID0gW107XG4gIHByaXZhdGUgYmVsbFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBmeEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIC8vIEJsdWVwcmludCBjb250YWluZXIgKHNoYWtlcyBvbiBmcmljdGlvbiEpXG4gIHByaXZhdGUgYmx1ZXByaW50Q29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBibHVlcHJpbnRCYXNlWCA9IDA7XG4gIHByaXZhdGUgYmx1ZXByaW50QmFzZVkgPSAwO1xuICBwcml2YXRlIGJvYXJkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJlbHRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbW91bnRTbG90cyE6IFJlY29yZDxTbG90Um9sZSwgTW91bnRTbG90VmlzdWFsPjtcbiAgcHJpdmF0ZSB0cmF5VG9rZW5zOiBUcmF5VG9rZW5WaXN1YWxbXSA9IFtdO1xuXG4gIC8vIERyaXZlIGJlbHQgdG9nZ2xlICYgZXF1YXRpb24gVUkgaW5zaWRlIGJsdWVwcmludENvbnRhaW5lclxuICBwcml2YXRlIGJlbHRUb2dnbGVDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGFkZEJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHN1YkJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGFkZEJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdWJCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgYWRkQnRuWm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIHN1YkJ0blpvbmUhOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcblxuICBwcml2YXRlIGxlZGdlclRpdGxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGVxdWF0aW9uUm93Q29udGFpbmVyczogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcltdID0gW107XG4gIHByaXZhdGUgZXF1YXRpb25Sb3dCZ3M6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljc1tdID0gW107XG4gIHByaXZhdGUgZXF1YXRpb25Sb3dUZXh0czogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIGVxdWF0aW9uUm93Q2hlY2tzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG5cbiAgcHJpdmF0ZSBidWlsZGVyQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBidWlsZGVyQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYnVpbGRlclNsb3RUZXh0czogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIGJ1aWxkZXJPcFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBidWlsZGVyQ2xlYXJCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIHByaXZhdGUgaG9yb2xvZ2lzdFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBoaW50QnViYmxlQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaGludEJ1YmJsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBUb3AgSFVEIGNvbnRhaW5lclxuICBwcml2YXRlIGh1ZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaHVkQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaHVkTGV2ZWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkU2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkTXVsdFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRPcm5hbWVudFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBodWRPcm5hbWVudEljb25zOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIG11dGVCdG5Db250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaGVscEJ0bkNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgLy8gT3ZlcmxheXNcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHNvbHZlZE92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGdhbWVvdmVyT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaGVscE92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIFJlc2l6ZSBsaXN0ZW5lciByZWZcbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kITogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQ2xvY2t3b3JrU2NlbmUnIH0pO1xuICB9XG5cbiAgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5waGFzZSA9ICd0cmlhZCc7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gMDtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLm11bHRpcGxpZXIgPSAxLjA7XG4gICAgdGhpcy5jbGVhblN0cmVhayA9IDA7XG4gICAgdGhpcy5vcm5hbWVudHNFYXJuZWQgPSBbXTtcbiAgICB0aGlzLnRyaWFkID0geyB3aG9sZTogbnVsbCwgbGVmdDogbnVsbCwgcmlnaHQ6IG51bGwgfTtcbiAgICB0aGlzLnRyaWFkVHJheVNvdXJjZSA9IHsgd2hvbGU6IG51bGwsIGxlZnQ6IG51bGwsIHJpZ2h0OiBudWxsIH07XG4gICAgdGhpcy5leHBlY3RlZEVxdWF0aW9ucyA9IFtdO1xuICAgIHRoaXMuc29sdmVkRXF1YXRpb25LZXlzID0gbmV3IFNldCgpO1xuICAgIHRoaXMuYWN0aXZlT3BlcmF0b3IgPSAnKyc7XG4gICAgdGhpcy5idWlsZGVyTnVtYmVycyA9IFtdO1xuICAgIHRoaXMuc2VsZWN0ZWRUcmF5SW5kZXggPSBudWxsO1xuICAgIHRoaXMuZnJpY3Rpb25Db3VudCA9IDA7XG4gICAgdGhpcy5sZXZlbEZyaWN0aW9uID0gMDtcbiAgICB0aGlzLmhlbHBWaXNpYmxlID0gZmFsc2U7XG4gICAgdGhpcy5pc1BhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2ltVGltZSA9IDA7XG4gICAgdGhpcy5iZWx0T2Zmc2V0ID0gMDtcbiAgICB0aGlzLmNvZ1NwZWVkQm9vc3QgPSAxLjA7XG4gICAgdGhpcy5mcmljdGlvblNsb3dkb3duID0gMDtcbiAgICB0aGlzLnNoYWtlVGltZXIgPSAwO1xuICAgIHRoaXMuYmVsbFN3aW5nQW5nbGUgPSAwO1xuICAgIHRoaXMuYmVsbFN3aW5nVmVsID0gMDtcbiAgICB0aGlzLnRyaWFkSmFtbWVkID0gZmFsc2U7XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgICB0aGlzLnNvdW5kUmluZ3MgPSBbXTtcbiAgICB0aGlzLnRyYXlUb2tlbnMgPSBbXTtcbiAgICB0aGlzLmFtYmllbnRDb2dzID0gW107XG4gICAgdGhpcy5lcXVhdGlvblJvd0NvbnRhaW5lcnMgPSBbXTtcbiAgICB0aGlzLmVxdWF0aW9uUm93QmdzID0gW107XG4gICAgdGhpcy5lcXVhdGlvblJvd1RleHRzID0gW107XG4gICAgdGhpcy5lcXVhdGlvblJvd0NoZWNrcyA9IFtdO1xuICAgIHRoaXMuYnVpbGRlclNsb3RUZXh0cyA9IFtdO1xuICAgIHRoaXMuaHVkT3JuYW1lbnRJY29ucyA9IFtdO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuTCA9IHRoaXMuY29tcHV0ZUxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kICYgZGVjb3JhdGl2ZSBhbWJpZW50IGdlYXJzXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3dvcmtzaG9wX2JnJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5jcmVhdGVBbWJpZW50Q29ncygpO1xuXG4gICAgLy8gMi4gSGFuZ2luZyBjaGltaW5nIHRvd2VyIGJlbGxcbiAgICB0aGlzLmJlbGxTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndG93ZXJfYmVsbCcpLnNldE9yaWdpbigwLjUsIDAuMTQpLnNldERlcHRoKDIwKTtcblxuICAgIC8vIDMuIE1haW4gYmx1ZXByaW50IGJvYXJkIGNvbnRhaW5lciAoc2hha2VzIHdoZW4gamFtbWVkKVxuICAgIHRoaXMuYmx1ZXByaW50Q29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLmJvYXJkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmJlbHRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuYmx1ZXByaW50Q29udGFpbmVyLmFkZChbdGhpcy5ib2FyZEdmeCwgdGhpcy5iZWx0R2Z4XSk7XG5cbiAgICB0aGlzLmNyZWF0ZU1vdW50U2xvdHMoKTtcbiAgICB0aGlzLmNyZWF0ZUJlbHRUb2dnbGUoKTtcbiAgICB0aGlzLmNyZWF0ZUVxdWF0aW9uTGVkZ2VyKCk7XG4gICAgdGhpcy5jcmVhdGVFcXVhdGlvbkJ1aWxkZXIoKTtcbiAgICB0aGlzLmNyZWF0ZUhvcm9sb2dpc3RIaW50KCk7XG5cbiAgICAvLyA0LiBGWCBsYXllciAoc3BhcmtzICsgYmVsbCBzb3VuZCB3YXZlcylcbiAgICB0aGlzLmZ4R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDMwKTtcblxuICAgIC8vIDUuIFRvcCBIVUQgYmFyXG4gICAgdGhpcy5jcmVhdGVIdWQoKTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5zZXREZXB0aCgyNSk7XG5cbiAgICAvLyA2LiBPdmVybGF5c1xuICAgIHRoaXMuY3JlYXRlVGl0bGVPdmVybGF5KCk7XG4gICAgdGhpcy5jcmVhdGVTb2x2ZWRPdmVybGF5KCk7XG4gICAgdGhpcy5jcmVhdGVHYW1lT3Zlck92ZXJsYXkoKTtcbiAgICB0aGlzLmNyZWF0ZUhlbHBPdmVybGF5KCk7XG5cbiAgICAvLyA3LiBMb2FkIGluaXRpYWwgbGV2ZWwgZGF0YSAodmlzaWJsZSBsaXZlIGJlaGluZCB0aXRsZSlcbiAgICB0aGlzLmxvYWRMZXZlbCgwLCBmYWxzZSk7XG5cbiAgICAvLyA4LiBBcHBseSByZXNwb25zaXZlIGxheW91dFxuICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcblxuICAgIC8vIDkuIEtleWJvYXJkIHNob3J0Y3V0c1xuICAgIHRoaXMuc2V0dXBLZXlib2FyZCgpO1xuXG4gICAgLy8gMTAuIFN0b3JhZ2UgaHlkcmF0aW9uICsgYXV0by1zYXZlXG4gICAgdm9pZCB0aGlzLmh5ZHJhdGVTYXZlKCk7XG5cbiAgICAvLyAxMS4gUmVzaXplIGhhbmRsZXJcbiAgICB0aGlzLm9uUmVzaXplQm91bmQgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuTCA9IHRoaXMuY29tcHV0ZUxheW91dChnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgICAgIHRoaXMuYXBwbHlMYXlvdXQoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMub25SZXNpemVCb3VuZCk7XG5cbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgaWYgKHRoaXMudW5zdWJBdXRvU2F2ZSkge1xuICAgICAgICB0aGlzLnVuc3ViQXV0b1NhdmUoKTtcbiAgICAgICAgdGhpcy51bnN1YkF1dG9TYXZlID0gbnVsbDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIDEyLiBSZWdpc3RlciB3aW5kb3cuZ2FtZSBoYW5kbGVcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBzYXZlZCA9IGF3YWl0IGxvYWRTdGF0ZTxTYXZlRGF0YT4oJ2Nsb2Nrd29ya19zYXZlJywgREVGQVVMVF9TQVZFKTtcbiAgICAgIGlmIChzYXZlZCAmJiB0eXBlb2Ygc2F2ZWQgPT09ICdvYmplY3QnKSB7XG4gICAgICAgIHRoaXMuaGlnaFNjb3JlID0gTnVtYmVyLmlzRmluaXRlKHNhdmVkLmhpZ2hTY29yZSkgPyBzYXZlZC5oaWdoU2NvcmUgOiAwO1xuICAgICAgfVxuICAgICAgdGhpcy51bnN1YkF1dG9TYXZlID0gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgICAgICAgKCkgPT4gKHtcbiAgICAgICAgICBjbG9ja3dvcmtfc2F2ZToge1xuICAgICAgICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgICAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgICAgICAgdW5sb2NrZWRPcm5hbWVudHM6IFsuLi50aGlzLm9ybmFtZW50c0Vhcm5lZF0sXG4gICAgICAgICAgICBoaWdoZXN0TGV2ZWxDbGVhcmVkOiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICAgICAgfSBhcyBTYXZlRGF0YSxcbiAgICAgICAgfSksXG4gICAgICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfSxcbiAgICAgICk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBJZ25vcmUgc3RvcmFnZSBlcnJvcnNcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBlcnNpc3RQcm9ncmVzcygpOiB2b2lkIHtcbiAgICB0aGlzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB2b2lkIHNhdmVTdGF0ZSgnY2xvY2t3b3JrX3NhdmUnLCB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICAgIHVubG9ja2VkT3JuYW1lbnRzOiBbLi4udGhpcy5vcm5hbWVudHNFYXJuZWRdLFxuICAgICAgaGlnaGVzdExldmVsQ2xlYXJlZDogTWF0aC5tYXgoMCwgdGhpcy5sZXZlbEluZGV4ICsgKHRoaXMucGhhc2UgPT09ICdzb2x2ZWQnID8gMSA6IDApKSxcbiAgICB9IGFzIFNhdmVEYXRhKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IExheW91dE1ldHJpY3Mge1xuICAgIGNvbnN0IGNvbXBhY3QgPSB3IDwgOTAwIHx8IGggPCA1MDA7XG4gICAgY29uc3QgaHVkSCA9IGNvbXBhY3QgPyA0NiA6IDU2O1xuICAgIGNvbnN0IHBhZFggPSBNYXRoLm1heCgxMiwgTWF0aC5taW4oMzYsIHcgKiAwLjAzKSk7XG4gICAgY29uc3QgcGFkQm90dG9tID0gTWF0aC5tYXgoMTAsIE1hdGgubWluKDI0LCBoICogMC4wMjUpKTtcblxuICAgIGNvbnN0IGF2YWlsVyA9IHcgLSBwYWRYICogMjtcbiAgICBjb25zdCBhdmFpbEggPSBoIC0gaHVkSCAtIHBhZEJvdHRvbSAtIChjb21wYWN0ID8gMTAgOiAxOCk7XG4gICAgY29uc3QgYm9hcmRXID0gTWF0aC5taW4oYXZhaWxXLCBjb21wYWN0ID8gYXZhaWxXIDogMTEyMCk7XG4gICAgY29uc3QgYm9hcmRIID0gTWF0aC5taW4oYXZhaWxILCBjb21wYWN0ID8gYXZhaWxIIDogNjEwKTtcbiAgICBjb25zdCBib2FyZFggPSAodyAtIGJvYXJkVykgLyAyO1xuICAgIGNvbnN0IGJvYXJkWSA9IGh1ZEggKyAoaCAtIGh1ZEggLSBib2FyZEgpICogMC41NDtcblxuICAgIGNvbnN0IGxlZnRDb2xXID0gYm9hcmRXICogMC40NztcbiAgICBjb25zdCB0cmlDZW50ZXJYID0gbGVmdENvbFcgKiAwLjUyO1xuICAgIGNvbnN0IHRyaUNlbnRlclkgPSBjb21wYWN0ID8gYm9hcmRIICogMC40NCA6IGJvYXJkSCAqIDAuNDI7XG4gICAgY29uc3QgdHJpUmFkaXVzID0gY29tcGFjdFxuICAgICAgPyBNYXRoLm1pbihsZWZ0Q29sVyAqIDAuMjQsIGJvYXJkSCAqIDAuMjEsIDcwKVxuICAgICAgOiBNYXRoLm1pbihsZWZ0Q29sVyAqIDAuMjcsIGJvYXJkSCAqIDAuMjQ1LCAxMTgpO1xuICAgIGNvbnN0IGdlYXJTaXplID0gY29tcGFjdFxuICAgICAgPyBNYXRoLm1heCg1MiwgTWF0aC5taW4oNjYsIHRyaVJhZGl1cyAqIDAuOTQpKVxuICAgICAgOiBNYXRoLm1heCg2NiwgTWF0aC5taW4oMTEyLCB0cmlSYWRpdXMgKiAwLjk4KSk7XG5cbiAgICBjb25zdCBsZWRnZXJYID0gbGVmdENvbFcgKyBib2FyZFcgKiAwLjAzO1xuICAgIGNvbnN0IGxlZGdlclcgPSBib2FyZFcgLSBsZWRnZXJYIC0gYm9hcmRXICogMC4wMzU7XG4gICAgY29uc3QgbGVkZ2VyWSA9IGNvbXBhY3QgPyBib2FyZEggKiAwLjA1IDogYm9hcmRIICogMC4wNztcbiAgICBjb25zdCBsZWRnZXJIID0gYm9hcmRIICogMC42NTtcblxuICAgIGNvbnN0IHRyYXlZID0gY29tcGFjdCA/IGJvYXJkSCAqIDAuODg1IDogYm9hcmRIICogMC44NzU7XG4gICAgY29uc3QgdHJheUdlYXJTaXplID0gY29tcGFjdFxuICAgICAgPyBNYXRoLm1heCg0NiwgTWF0aC5taW4oNTIsIGJvYXJkSCAqIDAuMTYpKVxuICAgICAgOiBNYXRoLm1heCg1NCwgTWF0aC5taW4oODQsIGJvYXJkVyAqIDAuMDc4KSk7XG5cbiAgICBjb25zdCBiZWxsWCA9IHcgKiAwLjU7XG4gICAgY29uc3QgYmVsbFkgPSBodWRIIC0gKGNvbXBhY3QgPyA2IDogMik7XG4gICAgY29uc3QgYmVsbFNjYWxlID0gY29tcGFjdCA/IDAuMjggOiAwLjQyO1xuXG4gICAgcmV0dXJuIHtcbiAgICAgIHcsXG4gICAgICBoLFxuICAgICAgY29tcGFjdCxcbiAgICAgIGh1ZEgsXG4gICAgICBib2FyZFgsXG4gICAgICBib2FyZFksXG4gICAgICBib2FyZFcsXG4gICAgICBib2FyZEgsXG4gICAgICB0cmlDZW50ZXJYLFxuICAgICAgdHJpQ2VudGVyWSxcbiAgICAgIHRyaVJhZGl1cyxcbiAgICAgIGdlYXJTaXplLFxuICAgICAgbGVkZ2VyWCxcbiAgICAgIGxlZGdlclksXG4gICAgICBsZWRnZXJXLFxuICAgICAgbGVkZ2VySCxcbiAgICAgIHRyYXlZLFxuICAgICAgdHJheUdlYXJTaXplLFxuICAgICAgYmVsbFgsXG4gICAgICBiZWxsWSxcbiAgICAgIGJlbGxTY2FsZSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVBbWJpZW50Q29ncygpOiB2b2lkIHtcbiAgICBjb25zdCBzcGVjcyA9IFtcbiAgICAgIHsga2V5OiAnZ2Vhcl9jb3BwZXInLCByeDogMC4wNiwgcnk6IDAuMjQsIHNwZWVkOiAwLjI2LCBzY2FsZTogMC42NSB9LFxuICAgICAgeyBrZXk6ICdnZWFyX2JyYXNzX2dvbGQnLCByeDogMC45NCwgcnk6IDAuMjQsIHNwZWVkOiAtMC4yMiwgc2NhbGU6IDAuNyB9LFxuICAgICAgeyBrZXk6ICdnZWFyX2JyYXNzX2dvbGQnLCByeDogMC4wNSwgcnk6IDAuODIsIHNwZWVkOiAtMC4zMiwgc2NhbGU6IDAuNTUgfSxcbiAgICAgIHsga2V5OiAnZ2Vhcl9jb3BwZXInLCByeDogMC45NSwgcnk6IDAuODIsIHNwZWVkOiAwLjMsIHNjYWxlOiAwLjYgfSxcbiAgICBdO1xuICAgIGZvciAoY29uc3QgcyBvZiBzcGVjcykge1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgcy5rZXkpLnNldEFscGhhKDAuNTUpO1xuICAgICAgdGhpcy5hbWJpZW50Q29ncy5wdXNoKHsgc3ByaXRlLCBzcGVlZDogcy5zcGVlZCwgYmFzZVNjYWxlOiBzLnNjYWxlLCByeDogcy5yeCwgcnk6IHMucnkgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVNb3VudFNsb3RzKCk6IHZvaWQge1xuICAgIGNvbnN0IHJvbGVzOiBTbG90Um9sZVtdID0gWyd3aG9sZScsICdsZWZ0JywgJ3JpZ2h0J107XG4gICAgY29uc3QgbGFiZWxzOiBSZWNvcmQ8U2xvdFJvbGUsIHN0cmluZz4gPSB7XG4gICAgICB3aG9sZTogJ1dIT0xFJyxcbiAgICAgIGxlZnQ6ICdQQVJUJyxcbiAgICAgIHJpZ2h0OiAnUEFSVCcsXG4gICAgfTtcbiAgICBjb25zdCBzbG90cyA9IHt9IGFzIFJlY29yZDxTbG90Um9sZSwgTW91bnRTbG90VmlzdWFsPjtcblxuICAgIGZvciAoY29uc3Qgcm9sZSBvZiByb2xlcykge1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgICAgY29uc3Qgc29ja2V0R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGdlYXJTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgMCwgcm9sZSA9PT0gJ3dob2xlJyA/ICdnZWFyX2JyYXNzX2dvbGQnIDogJ2dlYXJfY29wcGVyJylcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgY29uc3QgbnVtYmVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICczNnB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyMzYjIxMGMnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgY29uc3Qgcm9sZUxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgbGFiZWxzW3JvbGVdLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyM2YjQ3MjInLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICBjb25zdCBoaXRab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCAxMTAsIDExMCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMuaGFuZGxlU2xvdENsaWNrKHJvbGUpKTtcblxuICAgICAgY29udGFpbmVyLmFkZChbc29ja2V0R2Z4LCBnZWFyU3ByaXRlLCBudW1iZXJUZXh0LCByb2xlTGFiZWwsIGhpdFpvbmVdKTtcbiAgICAgIHRoaXMuYmx1ZXByaW50Q29udGFpbmVyLmFkZChjb250YWluZXIpO1xuXG4gICAgICBzbG90c1tyb2xlXSA9IHtcbiAgICAgICAgcm9sZSxcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICBzb2NrZXRHZngsXG4gICAgICAgIGdlYXJTcHJpdGUsXG4gICAgICAgIG51bWJlclRleHQsXG4gICAgICAgIHJvbGVMYWJlbCxcbiAgICAgICAgaGl0Wm9uZSxcbiAgICAgICAgeDogMCxcbiAgICAgICAgeTogMCxcbiAgICAgICAgcmFkaXVzOiA1MCxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgdGhpcy5tb3VudFNsb3RzID0gc2xvdHM7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUJlbHRUb2dnbGUoKTogdm9pZCB7XG4gICAgdGhpcy5iZWx0VG9nZ2xlQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgdGhpcy5hZGRCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zdWJCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICB0aGlzLmFkZEJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJysgIEFERCBCRUxUJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZlZjZlNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5zdWJCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdcdTIyMTIgIFNVQlRSQUNUJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZlZjZlNCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5hZGRCdG5ab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCAxMjAsIDQ0KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5zdWJCdG5ab25lID0gdGhpcy5hZGQuem9uZSgwLCAwLCAxMjAsIDQ0KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG5cbiAgICB0aGlzLmFkZEJ0blpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5zZXRPcGVyYXRvcignKycpKTtcbiAgICB0aGlzLnN1YkJ0blpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4gdGhpcy5zZXRPcGVyYXRvcignLScpKTtcblxuICAgIHRoaXMuYmVsdFRvZ2dsZUNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5hZGRCdG5CZyxcbiAgICAgIHRoaXMuc3ViQnRuQmcsXG4gICAgICB0aGlzLmFkZEJ0blRleHQsXG4gICAgICB0aGlzLnN1YkJ0blRleHQsXG4gICAgICB0aGlzLmFkZEJ0blpvbmUsXG4gICAgICB0aGlzLnN1YkJ0blpvbmUsXG4gICAgXSk7XG4gICAgdGhpcy5ibHVlcHJpbnRDb250YWluZXIuYWRkKHRoaXMuYmVsdFRvZ2dsZUNvbnRhaW5lcik7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUVxdWF0aW9uTGVkZ2VyKCk6IHZvaWQge1xuICAgIHRoaXMubGVkZ2VyVGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdGQUNUIEZBTUlMWSBCTFVFUFJJTlQgKDAgLyA0KScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM0YTJiMTEnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKTtcbiAgICB0aGlzLmJsdWVwcmludENvbnRhaW5lci5hZGQodGhpcy5sZWRnZXJUaXRsZVRleHQpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgIGNvbnN0IHJvdyA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcyNHB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyM1YjNhMWMnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICBjb25zdCBjaGsgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgY29sb3I6ICcjMmU2ZjNlJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgICByb3cuYWRkKFtiZywgdHh0LCBjaGtdKTtcbiAgICAgIHRoaXMuYmx1ZXByaW50Q29udGFpbmVyLmFkZChyb3cpO1xuICAgICAgdGhpcy5lcXVhdGlvblJvd0NvbnRhaW5lcnMucHVzaChyb3cpO1xuICAgICAgdGhpcy5lcXVhdGlvblJvd0Jncy5wdXNoKGJnKTtcbiAgICAgIHRoaXMuZXF1YXRpb25Sb3dUZXh0cy5wdXNoKHR4dCk7XG4gICAgICB0aGlzLmVxdWF0aW9uUm93Q2hlY2tzLnB1c2goY2hrKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUVxdWF0aW9uQnVpbGRlcigpOiB2b2lkIHtcbiAgICB0aGlzLmJ1aWxkZXJDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5idWlsZGVyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuYnVpbGRlckNvbnRhaW5lci5hZGQodGhpcy5idWlsZGVyQmcpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnPycsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICAgIGNvbG9yOiAnIzNiMjEwYycsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHRoaXMuYnVpbGRlclNsb3RUZXh0cy5wdXNoKHQpO1xuICAgICAgdGhpcy5idWlsZGVyQ29udGFpbmVyLmFkZCh0KTtcbiAgICB9XG5cbiAgICB0aGlzLmJ1aWxkZXJPcFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJysnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMWY2YTQ0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5idWlsZGVyQ29udGFpbmVyLmFkZCh0aGlzLmJ1aWxkZXJPcFRleHQpO1xuXG4gICAgY29uc3QgZXFTaWduID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICc9Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzRhMmIxMScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0TmFtZSgnZXFTaWduJyk7XG4gICAgdGhpcy5idWlsZGVyQ29udGFpbmVyLmFkZChlcVNpZ24pO1xuXG4gICAgLy8gQ2xlYXIgYnV0dG9uXG4gICAgdGhpcy5idWlsZGVyQ2xlYXJCdG4gPSB0aGlzLm1ha2VCcmFzc0J1dHRvbigwLCAwLCA3NCwgMzgsICdDbGVhcicsIDE1LCAoKSA9PiB7XG4gICAgICBzb3VuZE1hbmFnZXIucGxheVVpQ2xpY2soKTtcbiAgICAgIHRoaXMuYnVpbGRlck51bWJlcnMgPSBbXTtcbiAgICAgIHRoaXMucmVmcmVzaEVxdWF0aW9uQnVpbGRlcigpO1xuICAgIH0pO1xuICAgIHRoaXMuYnVpbGRlckNvbnRhaW5lci5hZGQodGhpcy5idWlsZGVyQ2xlYXJCdG4pO1xuXG4gICAgdGhpcy5ibHVlcHJpbnRDb250YWluZXIuYWRkKHRoaXMuYnVpbGRlckNvbnRhaW5lcik7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUhvcm9sb2dpc3RIaW50KCk6IHZvaWQge1xuICAgIHRoaXMuaGludEJ1YmJsZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmhvcm9sb2dpc3RTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnaG9yb2xvZ2lzdCcpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5oaW50QnViYmxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCB0aGlzLmhpbnRNZXNzYWdlLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjM2MyNDEwJyxcbiAgICAgICAgd29yZFdyYXA6IHsgd2lkdGg6IDI2MCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMuYmx1ZXByaW50Q29udGFpbmVyLmFkZChbdGhpcy5oaW50QnViYmxlQmcsIHRoaXMuaG9yb2xvZ2lzdFNwcml0ZSwgdGhpcy5oaW50QnViYmxlVGV4dF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVIdWQoKTogdm9pZCB7XG4gICAgdGhpcy5odWRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgdGhpcy5odWRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKHRoaXMuaHVkQmcpO1xuXG4gICAgdGhpcy5odWRMZXZlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0x2IDEvMTIgXHUyMDIyIE1vcm5pbmcgQ2hpbWUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjhlYmQwJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLmh1ZFNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU2NvcmU6IDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZjhkMzdhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuaHVkTXVsdFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1x1MDBENzEuMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM5ZWU4YTgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMuaHVkT3JuYW1lbnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxN3B4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4ZWJkMCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgIGNvbnN0IGljb24gPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgMCwgJ29ybmFtZW50c19zaGVldCcsIGkpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0QWxwaGEoMC4yOCk7XG4gICAgICB0aGlzLmh1ZE9ybmFtZW50SWNvbnMucHVzaChpY29uKTtcbiAgICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZChpY29uKTtcbiAgICB9XG5cbiAgICB0aGlzLm11dGVCdG5Db250YWluZXIgPSB0aGlzLm1ha2VCcmFzc0J1dHRvbigwLCAwLCA3NCwgMzQsICdTb3VuZCcsIDE0LCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHNvdW5kTWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLm11dGVCdG5UZXh0LnNldFRleHQobXV0ZWQgPyAnTXV0ZWQnIDogJ1NvdW5kJyk7XG4gICAgfSk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dCA9IHRoaXMubXV0ZUJ0bkNvbnRhaW5lci5nZXRCeU5hbWUoJ2xhYmVsJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgICB0aGlzLmhlbHBCdG5Db250YWluZXIgPSB0aGlzLm1ha2VCcmFzc0J1dHRvbigwLCAwLCAzOCwgMzQsICc/JywgMTcsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5oZWxwVmlzaWJsZSA9ICF0aGlzLmhlbHBWaXNpYmxlO1xuICAgICAgdGhpcy5oZWxwT3ZlcmxheS5zZXRWaXNpYmxlKHRoaXMuaGVscFZpc2libGUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMuaHVkTGV2ZWxUZXh0LFxuICAgICAgdGhpcy5odWRTY29yZVRleHQsXG4gICAgICB0aGlzLmh1ZE11bHRUZXh0LFxuICAgICAgdGhpcy5odWRPcm5hbWVudFRleHQsXG4gICAgICB0aGlzLm11dGVCdG5Db250YWluZXIsXG4gICAgICB0aGlzLmhlbHBCdG5Db250YWluZXIsXG4gICAgXSk7XG4gIH1cblxuICBwcml2YXRlIG1ha2VCcmFzc0J1dHRvbihcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBmb250U2l6ZTogbnVtYmVyLFxuICAgIG9uQ2xpY2s6ICgpID0+IHZvaWQsXG4gICAgdmFyaWFudDogJ2JyYXNzJyB8ICdlbWVyYWxkJyA9ICdicmFzcycsXG4gICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSk7XG4gICAgY29uc3QgYmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGRyYXcgPSAocHJlc3NlZDogYm9vbGVhbikgPT4ge1xuICAgICAgYmcuY2xlYXIoKTtcbiAgICAgIGNvbnN0IGZpbGwgPVxuICAgICAgICB2YXJpYW50ID09PSAnZW1lcmFsZCdcbiAgICAgICAgICA/IHByZXNzZWRcbiAgICAgICAgICAgID8gMHgxZDViM2FcbiAgICAgICAgICAgIDogMHgyODc4NGRcbiAgICAgICAgICA6IHByZXNzZWRcbiAgICAgICAgICAgID8gMHg3YzRmMjFcbiAgICAgICAgICAgIDogMHg5ZjZhMmU7XG4gICAgICBjb25zdCBib3JkZXIgPSB2YXJpYW50ID09PSAnZW1lcmFsZCcgPyAweGQ5Yjg2YyA6IDB4ZTljNDcyO1xuICAgICAgYmcuZmlsbFN0eWxlKDB4MmExNzA4LCAwLjUpO1xuICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyICsgMywgdywgaCwgOSk7XG4gICAgICBiZy5maWxsU3R5bGUoZmlsbCwgMSk7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDkpO1xuICAgICAgYmcubGluZVN0eWxlKDIsIGJvcmRlciwgMSk7XG4gICAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOSk7XG4gICAgfTtcbiAgICBkcmF3KGZhbHNlKTtcblxuICAgIGNvbnN0IHRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgbGFiZWwsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBgJHtmb250U2l6ZX1weGAsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZmY2ZTAnLFxuICAgICAgICBzaGFkb3c6IHsgb2Zmc2V0WDogMCwgb2Zmc2V0WTogMSwgY29sb3I6ICcjMmIxNjA2JywgYmx1cjogMiwgZmlsbDogdHJ1ZSB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldE5hbWUoJ2xhYmVsJyk7XG5cbiAgICBjb25zdCB6b25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKDAsIDAsIE1hdGgubWF4KHcsIDQ0KSwgTWF0aC5tYXgoaCwgNDQpKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIHpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgZHJhdyh0cnVlKTtcbiAgICAgIG9uQ2xpY2soKTtcbiAgICB9KTtcbiAgICB6b25lLm9uKCdwb2ludGVydXAnLCAoKSA9PiBkcmF3KGZhbHNlKSk7XG4gICAgem9uZS5vbigncG9pbnRlcm91dCcsICgpID0+IGRyYXcoZmFsc2UpKTtcblxuICAgIGMuYWRkKFtiZywgdGV4dCwgem9uZV0pO1xuICAgIHJldHVybiBjO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVUaXRsZU92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNTApO1xuXG4gICAgY29uc3QgYmFja2Ryb3AgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMTI4MCwgNzIwLCAweDFjMTEwOCwgMC42Mikuc2V0TmFtZSgnYmFja2Ryb3AnKTtcbiAgICBiYWNrZHJvcC5zZXRJbnRlcmFjdGl2ZSgpOyAvLyBhYnNvcmJzIGNsaWNrcyBiZWhpbmQgbW9kYWxcblxuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0TmFtZSgnY2FyZCcpO1xuICAgIGNvbnN0IGNhcmRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0TmFtZSgnY2FyZEJnJyk7XG4gICAgY29uc3QgcG9ydHJhaXQgPSB0aGlzLmFkZC5pbWFnZSgtMTk1LCA2LCAnaG9yb2xvZ2lzdCcpLnNldFNjYWxlKDAuNzIpLnNldE5hbWUoJ3BvcnRyYWl0Jyk7XG4gICAgY29uc3QgZ2VhckRlY28gPSB0aGlzLmFkZC5pbWFnZSgyMTAsIC04MiwgJ2dlYXJfYnJhc3NfZ29sZCcpLnNldFNjYWxlKDAuMzIpLnNldEFscGhhKDAuODUpLnNldE5hbWUoJ2dlYXJEZWNvJyk7XG5cbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgzMiwgLTgyLCAnQ2xvY2t3b3JrXFxuRmFjdCBGYW1pbGllcycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnNDJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMzYzIwMGEnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIGxpbmVTcGFjaW5nOiAtNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXROYW1lKCd0aXRsZScpO1xuXG4gICAgY29uc3Qgc3VidGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMzIsIDYsICdTbG90IHRocmVlIGJyYXNzIGdlYXJzIGludG8gdGhlIHRyaWFuZ3VsYXIgbW91bnQsXFxudGhlbiBidWlsZCBhbGwgZm91ciBhZGRpdGlvbiAmIHN1YnRyYWN0aW9uIGVxdWF0aW9ucyEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyM1YTM4MTgnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIGxpbmVTcGFjaW5nOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldE5hbWUoJ3N1YnRpdGxlJyk7XG5cbiAgICBjb25zdCBzdGFydEJ0biA9IHRoaXMubWFrZUJyYXNzQnV0dG9uKFxuICAgICAgMzIsXG4gICAgICA4MixcbiAgICAgIDIyMCxcbiAgICAgIDU0LFxuICAgICAgJ1N0YXJ0IFR1bmluZycsXG4gICAgICAyMixcbiAgICAgICgpID0+IHRoaXMuc3RhcnRHYW1lKCksXG4gICAgICAnZW1lcmFsZCcsXG4gICAgKS5zZXROYW1lKCdzdGFydEJ0bicpO1xuXG4gICAgY2FyZC5hZGQoW2NhcmRCZywgZ2VhckRlY28sIHBvcnRyYWl0LCB0aXRsZSwgc3VidGl0bGUsIHN0YXJ0QnRuXSk7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkuYWRkKFtiYWNrZHJvcCwgY2FyZF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTb2x2ZWRPdmVybGF5KCk6IHZvaWQge1xuICAgIHRoaXMuc29sdmVkT3ZlcmxheSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg0NSkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgY29uc3QgYmFja2Ryb3AgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMTI4MCwgNzIwLCAweDFhMTAwOCwgMC40NSkuc2V0TmFtZSgnYmFja2Ryb3AnKTtcbiAgICBiYWNrZHJvcC5zZXRJbnRlcmFjdGl2ZSgpO1xuXG4gICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXROYW1lKCdjYXJkJyk7XG4gICAgY29uc3QgY2FyZEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXROYW1lKCdjYXJkQmcnKTtcbiAgICBjb25zdCBoZWFkaW5nID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC05NiwgJ0NoaW1lcyBSaW5nIFRydWUhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczNHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzNiMjAwYScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0TmFtZSgnaGVhZGluZycpO1xuXG4gICAgY29uc3Qgb3JuYW1lbnRJbWcgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIC0yOCwgJ29ybmFtZW50c19zaGVldCcsIDApXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC43NilcbiAgICAgIC5zZXRTY2FsZSgwLjMyKVxuICAgICAgLnNldE5hbWUoJ29ybmFtZW50SW1nJyk7XG4gICAgY29uc3QgcmV3YXJkVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAzOCwgJ0Vhcm5lZDogQnJhc3MgQXN0cm9sYWJlJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzZiNDExOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0TmFtZSgncmV3YXJkVGV4dCcpO1xuXG4gICAgY29uc3QgYm9udXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDYyLCAnKzI1MCBwdHMgIFx1MjAyMiAgQ2xvY2t3b3JrIFNwZWVkIFx1MDBENzEuNScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnIzJkNjgzZCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldE5hbWUoJ2JvbnVzVGV4dCcpO1xuXG4gICAgY29uc3QgbmV4dEJ0biA9IHRoaXMubWFrZUJyYXNzQnV0dG9uKFxuICAgICAgMCxcbiAgICAgIDEwNCxcbiAgICAgIDIyMCxcbiAgICAgIDQ2LFxuICAgICAgJ05leHQgQ2xvY2t3b3JrJyxcbiAgICAgIDIwLFxuICAgICAgKCkgPT4gdGhpcy5uZXh0TGV2ZWwoKSxcbiAgICAgICdlbWVyYWxkJyxcbiAgICApLnNldE5hbWUoJ25leHRCdG4nKTtcblxuICAgIGNhcmQuYWRkKFtjYXJkQmcsIGhlYWRpbmcsIG9ybmFtZW50SW1nLCByZXdhcmRUZXh0LCBib251c1RleHQsIG5leHRCdG5dKTtcbiAgICB0aGlzLnNvbHZlZE92ZXJsYXkuYWRkKFtiYWNrZHJvcCwgY2FyZF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVHYW1lT3Zlck92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNTUpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGNvbnN0IGJhY2tkcm9wID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDEyODAsIDcyMCwgMHgxYTEwMDgsIDAuNjUpLnNldE5hbWUoJ2JhY2tkcm9wJyk7XG4gICAgYmFja2Ryb3Auc2V0SW50ZXJhY3RpdmUoKTtcblxuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0TmFtZSgnY2FyZCcpO1xuICAgIGNvbnN0IGNhcmRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0TmFtZSgnY2FyZEJnJyk7XG4gICAgY29uc3QgaGVhZGluZyA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTAyLCAnTWFzdGVyIEhvcm9sb2dpc3QhJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczOHB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnIzNiMjAwYScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3VtbWFyeSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMjIsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE5cHgnLFxuICAgICAgICBjb2xvcjogJyM1YTM4MTgnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIGxpbmVTcGFjaW5nOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldE5hbWUoJ3N1bW1hcnknKTtcblxuICAgIGNvbnN0IHJlcGxheUJ0biA9IHRoaXMubWFrZUJyYXNzQnV0dG9uKFxuICAgICAgMCxcbiAgICAgIDg2LFxuICAgICAgMjEwLFxuICAgICAgNTAsXG4gICAgICAnUGxheSBBZ2FpbicsXG4gICAgICAyMSxcbiAgICAgICgpID0+IHtcbiAgICAgICAgc291bmRNYW5hZ2VyLnBsYXlVaUNsaWNrKCk7XG4gICAgICAgIHRoaXMucmVzdGFydFJ1bigpO1xuICAgICAgfSxcbiAgICAgICdlbWVyYWxkJyxcbiAgICApO1xuXG4gICAgY2FyZC5hZGQoW2NhcmRCZywgaGVhZGluZywgc3VtbWFyeSwgcmVwbGF5QnRuXSk7XG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkuYWRkKFtiYWNrZHJvcCwgY2FyZF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVIZWxwT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLmhlbHBPdmVybGF5ID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDYwKS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICBjb25zdCBiYWNrZHJvcCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMjgwLCA3MjAsIDB4MTgwZjA3LCAwLjU4KS5zZXROYW1lKCdiYWNrZHJvcCcpO1xuICAgIGJhY2tkcm9wLnNldEludGVyYWN0aXZlKCk7XG4gICAgYmFja2Ryb3Aub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5oZWxwVmlzaWJsZSA9IGZhbHNlO1xuICAgICAgdGhpcy5oZWxwT3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0TmFtZSgnY2FyZCcpO1xuICAgIGNvbnN0IGNhcmRCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0TmFtZSgnY2FyZEJnJyk7XG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTk2LCAnSG93IHRvIFR1bmUgdGhlIEJlbGwgVG93ZXInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI2cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjM2MyMDBhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBib2R5ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICAtNixcbiAgICAgICAgJzEuIFNsb3QgMyBHZWFyczogRHJhZyBvciB0YXAgYnJhc3MgZ2VhcnMgaW50byB0aGUgdHJpYW5nbGVcXG4nICtcbiAgICAgICAgICAnICAgIHNvIHRoYXQgQm90dG9tIFBhcnQgKyBCb3R0b20gUGFydCA9IFRvcCBXaG9sZS5cXG4nICtcbiAgICAgICAgICAnMi4gVG9nZ2xlIERyaXZlIEJlbHRzOiBTd2l0Y2ggYmV0d2VlbiArIChBZGQpIGFuZCBcdTIyMTIgKFN1YnRyYWN0KS5cXG4nICtcbiAgICAgICAgICAnMy4gQnVpbGQgNCBFcXVhdGlvbnM6IFRhcCB0aGUgMyBzcGlubmluZyBnZWFycyBpbiBvcmRlciB0b1xcbicgK1xuICAgICAgICAgICcgICAgdW5sb2NrIGJvdGggYWRkaXRpb24gYW5kIGJvdGggc3VidHJhY3Rpb24gZmFjdHMhJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgICAgY29sb3I6ICcjNGYzMDE0JyxcbiAgICAgICAgICBsaW5lU3BhY2luZzogNixcbiAgICAgICAgfSxcbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGNsb3NlQnRuID0gdGhpcy5tYWtlQnJhc3NCdXR0b24oMCwgOTYsIDE1MCwgNDQsICdHb3QgSXQhJywgMTgsICgpID0+IHtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5VWlDbGljaygpO1xuICAgICAgdGhpcy5oZWxwVmlzaWJsZSA9IGZhbHNlO1xuICAgICAgdGhpcy5oZWxwT3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9KTtcblxuICAgIGNhcmQuYWRkKFtjYXJkQmcsIHRpdGxlLCBib2R5LCBjbG9zZUJ0bl0pO1xuICAgIHRoaXMuaGVscE92ZXJsYXkuYWRkKFtiYWNrZHJvcCwgY2FyZF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cEtleWJvYXJkKCk6IHZvaWQge1xuICAgIHRoaXMuaW5wdXQua2V5Ym9hcmQ/Lm9uKCdrZXlkb3duJywgKGV2OiBLZXlib2FyZEV2ZW50KSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJykpIHtcbiAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdlcXVhdGlvbnMnKSB7XG4gICAgICAgIGlmIChldi5rZXkgPT09ICcrJyB8fCBldi5rZXkgPT09ICc9Jykge1xuICAgICAgICAgIHRoaXMuc2V0T3BlcmF0b3IoJysnKTtcbiAgICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICctJyB8fCBldi5rZXkgPT09ICdfJykge1xuICAgICAgICAgIHRoaXMuc2V0T3BlcmF0b3IoJy0nKTtcbiAgICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICcgJykge1xuICAgICAgICAgIHRoaXMuc2V0T3BlcmF0b3IodGhpcy5hY3RpdmVPcGVyYXRvciA9PT0gJysnID8gJy0nIDogJysnKTtcbiAgICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICdCYWNrc3BhY2UnIHx8IGV2LmtleSA9PT0gJ0VzY2FwZScpIHtcbiAgICAgICAgICB0aGlzLmJ1aWxkZXJOdW1iZXJzID0gW107XG4gICAgICAgICAgdGhpcy5yZWZyZXNoRXF1YXRpb25CdWlsZGVyKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoZXYua2V5ID09PSAnMScgJiYgdGhpcy50cmlhZC5sZWZ0ICE9PSBudWxsKSB7XG4gICAgICAgICAgdGhpcy5waWNrRXF1YXRpb25OdW1iZXIodGhpcy50cmlhZC5sZWZ0KTtcbiAgICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICcyJyAmJiB0aGlzLnRyaWFkLnJpZ2h0ICE9PSBudWxsKSB7XG4gICAgICAgICAgdGhpcy5waWNrRXF1YXRpb25OdW1iZXIodGhpcy50cmlhZC5yaWdodCk7XG4gICAgICAgIH0gZWxzZSBpZiAoZXYua2V5ID09PSAnMycgJiYgdGhpcy50cmlhZC53aG9sZSAhPT0gbnVsbCkge1xuICAgICAgICAgIHRoaXMucGlja0VxdWF0aW9uTnVtYmVyKHRoaXMudHJpYWQud2hvbGUpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdzb2x2ZWQnICYmIChldi5rZXkgPT09ICdFbnRlcicgfHwgZXYua2V5ID09PSAnICcpKSB7XG4gICAgICAgIHRoaXMubmV4dExldmVsKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHNvdW5kTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHNvdW5kTWFuYWdlci5wbGF5Q2hpbWVTdGVwKDEpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuc29sdmVkT3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmxvYWRMZXZlbCgwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVzdGFydFJ1bigpOiB2b2lkIHtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLm11bHRpcGxpZXIgPSAxLjA7XG4gICAgdGhpcy5jbGVhblN0cmVhayA9IDA7XG4gICAgdGhpcy5vcm5hbWVudHNFYXJuZWQgPSBbXTtcbiAgICB0aGlzLmZyaWN0aW9uQ291bnQgPSAwO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZ2FtZW92ZXJPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuc29sdmVkT3ZlcmxheS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmxvYWRMZXZlbCgwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3VycmVudExldmVsKCk6IFB1enpsZUxldmVsIHtcbiAgICByZXR1cm4gUFVaWkxFX0xFVkVMU1tNYXRoLm1pbih0aGlzLmxldmVsSW5kZXgsIFBVWlpMRV9MRVZFTFMubGVuZ3RoIC0gMSldO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkTGV2ZWwoaW5kZXg6IG51bWJlciwgcmVzZXRIaW50ID0gdHJ1ZSk6IHZvaWQge1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IE1hdGgubWF4KDAsIE1hdGgubWluKGluZGV4LCBQVVpaTEVfTEVWRUxTLmxlbmd0aCAtIDEpKTtcbiAgICB0aGlzLnBoYXNlID0gJ3RyaWFkJztcbiAgICB0aGlzLnRyaWFkID0geyB3aG9sZTogbnVsbCwgbGVmdDogbnVsbCwgcmlnaHQ6IG51bGwgfTtcbiAgICB0aGlzLnRyaWFkVHJheVNvdXJjZSA9IHsgd2hvbGU6IG51bGwsIGxlZnQ6IG51bGwsIHJpZ2h0OiBudWxsIH07XG4gICAgdGhpcy5leHBlY3RlZEVxdWF0aW9ucyA9IFtdO1xuICAgIHRoaXMuc29sdmVkRXF1YXRpb25LZXlzLmNsZWFyKCk7XG4gICAgdGhpcy5hY3RpdmVPcGVyYXRvciA9ICcrJztcbiAgICB0aGlzLmJ1aWxkZXJOdW1iZXJzID0gW107XG4gICAgdGhpcy5zZWxlY3RlZFRyYXlJbmRleCA9IG51bGw7XG4gICAgdGhpcy50cmlhZEphbW1lZCA9IGZhbHNlO1xuICAgIHRoaXMubGV2ZWxGcmljdGlvbiA9IDA7XG4gICAgdGhpcy5zb2x2ZWRPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgaWYgKHJlc2V0SGludCkge1xuICAgICAgdGhpcy5zZXRIaW50KCdTbG90IDMgZ2VhcnMgaW50byB0aGUgdHJpYW5nbGU6IFBhcnQgKyBQYXJ0ID0gV2hvbGUhJywgJ25vcm1hbCcpO1xuICAgIH1cblxuICAgIHRoaXMucmVidWlsZFRyYXlUb2tlbnMoKTtcbiAgICB0aGlzLnJlZnJlc2hNb3VudFNsb3RzKCk7XG4gICAgdGhpcy5yZWZyZXNoRXF1YXRpb25MZWRnZXIoKTtcbiAgICB0aGlzLnJlZnJlc2hFcXVhdGlvbkJ1aWxkZXIoKTtcbiAgICB0aGlzLnJlZnJlc2hCZWx0VG9nZ2xlKCk7XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgdGhpcy5hcHBseUxheW91dCgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkVHJheVRva2VucygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHRvayBvZiB0aGlzLnRyYXlUb2tlbnMpIHtcbiAgICAgIHRvay5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLnRyYXlUb2tlbnMgPSBbXTtcblxuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsKCk7XG4gICAgbHZsLnRyYXkuZm9yRWFjaCgodmFsdWUsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgICAgY29uc3QgZ2xvd0NpcmNsZSA9IHRoaXMuYWRkLmNpcmNsZSgwLCAwLCA0NCwgMHhmNmM5NWMsIDApLnNldFN0cm9rZVN0eWxlKDMsIDB4ZjZjOTVjLCAwKTtcbiAgICAgIGNvbnN0IGdlYXJTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnZ2Vhcl9jb3BwZXInKTtcbiAgICAgIGNvbnN0IG51bWJlclRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCBTdHJpbmcodmFsdWUpLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcyOHB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyMzYjIxMGMnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnRhaW5lci5hZGQoW2dsb3dDaXJjbGUsIGdlYXJTcHJpdGUsIG51bWJlclRleHRdKTtcbiAgICAgIGNvbnRhaW5lci5zZXRTaXplKDg4LCA4OCk7XG4gICAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlLCBkcmFnZ2FibGU6IHRydWUgfSk7XG5cbiAgICAgIGNvbnN0IHRva2VuOiBUcmF5VG9rZW5WaXN1YWwgPSB7XG4gICAgICAgIHRyYXlJbmRleDogaWR4LFxuICAgICAgICB2YWx1ZSxcbiAgICAgICAgdXNlZDogZmFsc2UsXG4gICAgICAgIGNvbnRhaW5lcixcbiAgICAgICAgZ2VhclNwcml0ZSxcbiAgICAgICAgZ2xvd0NpcmNsZSxcbiAgICAgICAgbnVtYmVyVGV4dCxcbiAgICAgICAgaG9tZVg6IDAsXG4gICAgICAgIGhvbWVZOiAwLFxuICAgICAgICBkcmFnZ2luZzogZmFsc2UsXG4gICAgICB9O1xuXG4gICAgICBsZXQgZHJhZ01vdmVkID0gZmFsc2U7XG5cbiAgICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICd0cmlhZCcgfHwgdG9rZW4udXNlZCkgcmV0dXJuO1xuICAgICAgICBzb3VuZE1hbmFnZXIudW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgc291bmRNYW5hZ2VyLnBsYXlHZWFyUGlja3VwKCk7XG4gICAgICAgIGRyYWdNb3ZlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLnNlbGVjdGVkVHJheUluZGV4ID0gdGhpcy5zZWxlY3RlZFRyYXlJbmRleCA9PT0gaWR4ID8gbnVsbCA6IGlkeDtcbiAgICAgICAgdGhpcy5yZWZyZXNoVHJheUhpZ2hsaWdodHMoKTtcbiAgICAgIH0pO1xuXG4gICAgICBjb250YWluZXIub24oJ2RyYWdzdGFydCcsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ3RyaWFkJyB8fCB0b2tlbi51c2VkKSByZXR1cm47XG4gICAgICAgIHRva2VuLmRyYWdnaW5nID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFRyYXlJbmRleCA9IGlkeDtcbiAgICAgICAgdGhpcy5ibHVlcHJpbnRDb250YWluZXIuYnJpbmdUb1RvcChjb250YWluZXIpO1xuICAgICAgICBjb250YWluZXIuc2V0U2NhbGUoMS4xKTtcbiAgICAgICAgdGhpcy5yZWZyZXNoVHJheUhpZ2hsaWdodHMoKTtcbiAgICAgIH0pO1xuXG4gICAgICBjb250YWluZXIub24oJ2RyYWcnLCAoX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBkcmFnWDogbnVtYmVyLCBkcmFnWTogbnVtYmVyKSA9PiB7XG4gICAgICAgIGlmICghdG9rZW4uZHJhZ2dpbmcpIHJldHVybjtcbiAgICAgICAgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oZHJhZ1gsIGRyYWdZLCB0b2tlbi5ob21lWCwgdG9rZW4uaG9tZVkpID4gMTApIHtcbiAgICAgICAgICBkcmFnTW92ZWQgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICAgIGNvbnRhaW5lci5zZXRQb3NpdGlvbihkcmFnWCwgZHJhZ1kpO1xuICAgICAgfSk7XG5cbiAgICAgIGNvbnRhaW5lci5vbignZHJhZ2VuZCcsICgpID0+IHtcbiAgICAgICAgaWYgKCF0b2tlbi5kcmFnZ2luZykgcmV0dXJuO1xuICAgICAgICB0b2tlbi5kcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgICBjb250YWluZXIuc2V0U2NhbGUoMSk7XG5cbiAgICAgICAgaWYgKGRyYWdNb3ZlZCkge1xuICAgICAgICAgIGNvbnN0IGRyb3BSb2xlID0gdGhpcy5maW5kQ2xvc2VzdE1vdW50U2xvdChjb250YWluZXIueCwgY29udGFpbmVyLnkpO1xuICAgICAgICAgIGlmIChkcm9wUm9sZSkge1xuICAgICAgICAgICAgdGhpcy5hc3NpZ25UcmF5VG9rZW5Ub1Nsb3QoaWR4LCBkcm9wUm9sZSk7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIC8vIFNuYXAgYmFjayBob21lXG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogY29udGFpbmVyLFxuICAgICAgICAgIHg6IHRva2VuLmhvbWVYLFxuICAgICAgICAgIHk6IHRva2VuLmhvbWVZLFxuICAgICAgICAgIGR1cmF0aW9uOiAxNDAsXG4gICAgICAgICAgZWFzZTogJ0JhY2suT3V0JyxcbiAgICAgICAgfSk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy5ibHVlcHJpbnRDb250YWluZXIuYWRkKGNvbnRhaW5lcik7XG4gICAgICB0aGlzLnRyYXlUb2tlbnMucHVzaCh0b2tlbik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGZpbmRDbG9zZXN0TW91bnRTbG90KGxvY2FsWDogbnVtYmVyLCBsb2NhbFk6IG51bWJlcik6IFNsb3RSb2xlIHwgbnVsbCB7XG4gICAgY29uc3Qgcm9sZXM6IFNsb3RSb2xlW10gPSBbJ3dob2xlJywgJ2xlZnQnLCAncmlnaHQnXTtcbiAgICBsZXQgYmVzdDogU2xvdFJvbGUgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcbiAgICBmb3IgKGNvbnN0IHIgb2Ygcm9sZXMpIHtcbiAgICAgIGNvbnN0IHNsb3QgPSB0aGlzLm1vdW50U2xvdHNbcl07XG4gICAgICBjb25zdCBkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbihsb2NhbFgsIGxvY2FsWSwgc2xvdC54LCBzbG90LnkpO1xuICAgICAgaWYgKGQgPCBzbG90LnJhZGl1cyAqIDEuNDUgJiYgZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdCA9IHI7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTbG90Q2xpY2socm9sZTogU2xvdFJvbGUpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHNvdW5kTWFuYWdlci51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICd0cmlhZCcpIHtcbiAgICAgIGlmICh0aGlzLnNlbGVjdGVkVHJheUluZGV4ICE9PSBudWxsKSB7XG4gICAgICAgIHRoaXMuYXNzaWduVHJheVRva2VuVG9TbG90KHRoaXMuc2VsZWN0ZWRUcmF5SW5kZXgsIHJvbGUpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICAvLyBJZiBzbG90IGFscmVhZHkgaGFzIGEgZ2VhciwgcG9wIGl0IGJhY2sgdG8gdHJheVxuICAgICAgaWYgKHRoaXMudHJpYWRbcm9sZV0gIT09IG51bGwpIHtcbiAgICAgICAgdGhpcy5jbGVhclNsb3RUb1RyYXkocm9sZSk7XG4gICAgICAgIHNvdW5kTWFuYWdlci5wbGF5R2VhclBpY2t1cCgpO1xuICAgICAgICB0aGlzLnRyaWFkSmFtbWVkID0gZmFsc2U7XG4gICAgICAgIHRoaXMuc2V0SGludCgnR2VhciByZXR1cm5lZCEgQ2hvb3NlIGFub3RoZXIgbnVtYmVyIGZvciB0aGUgdHJpYWQuJywgJ25vcm1hbCcpO1xuICAgICAgICB0aGlzLnJlZnJlc2hNb3VudFNsb3RzKCk7XG4gICAgICAgIHRoaXMucmVmcmVzaFRyYXlIaWdobGlnaHRzKCk7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLnBoYXNlID09PSAnZXF1YXRpb25zJykge1xuICAgICAgY29uc3QgdmFsID0gdGhpcy50cmlhZFtyb2xlXTtcbiAgICAgIGlmICh2YWwgIT09IG51bGwpIHtcbiAgICAgICAgdGhpcy5waWNrRXF1YXRpb25OdW1iZXIodmFsLCByb2xlKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNsZWFyU2xvdFRvVHJheShyb2xlOiBTbG90Um9sZSk6IHZvaWQge1xuICAgIGNvbnN0IHNyY0lkeCA9IHRoaXMudHJpYWRUcmF5U291cmNlW3JvbGVdO1xuICAgIGlmIChzcmNJZHggIT09IG51bGwgJiYgdGhpcy50cmF5VG9rZW5zW3NyY0lkeF0pIHtcbiAgICAgIGNvbnN0IHRvayA9IHRoaXMudHJheVRva2Vuc1tzcmNJZHhdO1xuICAgICAgdG9rLnVzZWQgPSBmYWxzZTtcbiAgICAgIHRvay5jb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIHRvay5jb250YWluZXIuc2V0UG9zaXRpb24odG9rLmhvbWVYLCB0b2suaG9tZVkpO1xuICAgIH1cbiAgICB0aGlzLnRyaWFkW3JvbGVdID0gbnVsbDtcbiAgICB0aGlzLnRyaWFkVHJheVNvdXJjZVtyb2xlXSA9IG51bGw7XG4gIH1cblxuICBwcml2YXRlIGFzc2lnblRyYXlUb2tlblRvU2xvdCh0cmF5SW5kZXg6IG51bWJlciwgcm9sZTogU2xvdFJvbGUpOiB2b2lkIHtcbiAgICBjb25zdCB0b2sgPSB0aGlzLnRyYXlUb2tlbnNbdHJheUluZGV4XTtcbiAgICBpZiAoIXRvayB8fCB0b2sudXNlZCkgcmV0dXJuO1xuXG4gICAgLy8gSWYgc2xvdCBpcyBvY2N1cGllZCwgcmV0dXJuIGV4aXN0aW5nIGdlYXIgdG8gdHJheSBmaXJzdFxuICAgIGlmICh0aGlzLnRyaWFkW3JvbGVdICE9PSBudWxsKSB7XG4gICAgICB0aGlzLmNsZWFyU2xvdFRvVHJheShyb2xlKTtcbiAgICB9XG5cbiAgICB0b2sudXNlZCA9IHRydWU7XG4gICAgdG9rLmNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnRyaWFkW3JvbGVdID0gdG9rLnZhbHVlO1xuICAgIHRoaXMudHJpYWRUcmF5U291cmNlW3JvbGVdID0gdHJheUluZGV4O1xuICAgIHRoaXMuc2VsZWN0ZWRUcmF5SW5kZXggPSBudWxsO1xuICAgIHRoaXMudHJpYWRKYW1tZWQgPSBmYWxzZTtcblxuICAgIHNvdW5kTWFuYWdlci5wbGF5R2VhckNsaW5rKCk7XG4gICAgdGhpcy5hbmltYXRlU2xvdFBvcChyb2xlKTtcbiAgICB0aGlzLnJlZnJlc2hNb3VudFNsb3RzKCk7XG4gICAgdGhpcy5yZWZyZXNoVHJheUhpZ2hsaWdodHMoKTtcbiAgICB0aGlzLmNoZWNrVHJpYWRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHBsYWNlR2Vhcihyb2xlOiBTbG90Um9sZSwgdmFsdWU6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICd0cmlhZCcpIHJldHVybjtcbiAgICBjb25zdCBpZHggPSB0aGlzLnRyYXlUb2tlbnMuZmluZEluZGV4KCh0KSA9PiAhdC51c2VkICYmIHQudmFsdWUgPT09IHZhbHVlKTtcbiAgICBpZiAoaWR4ICE9PSAtMSkge1xuICAgICAgdGhpcy5hc3NpZ25UcmF5VG9rZW5Ub1Nsb3QoaWR4LCByb2xlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFuaW1hdGVTbG90UG9wKHJvbGU6IFNsb3RSb2xlKTogdm9pZCB7XG4gICAgY29uc3Qgc2xvdCA9IHRoaXMubW91bnRTbG90c1tyb2xlXTtcbiAgICBzbG90LmNvbnRhaW5lci5zZXRTY2FsZSgwLjg0KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogc2xvdC5jb250YWluZXIsXG4gICAgICBzY2FsZVg6IDEsXG4gICAgICBzY2FsZVk6IDEsXG4gICAgICBkdXJhdGlvbjogMTgwLFxuICAgICAgZWFzZTogJ0JhY2suT3V0JyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY2hlY2tUcmlhZFN0YXRlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnRyaWFkLndob2xlID09PSBudWxsIHx8IHRoaXMudHJpYWQubGVmdCA9PT0gbnVsbCB8fCB0aGlzLnRyaWFkLnJpZ2h0ID09PSBudWxsKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKGlzVmFsaWRUcmlhZCh0aGlzLnRyaWFkKSkge1xuICAgICAgdGhpcy50cmlhZEphbW1lZCA9IGZhbHNlO1xuICAgICAgdGhpcy5waGFzZSA9ICdlcXVhdGlvbnMnO1xuICAgICAgdGhpcy5leHBlY3RlZEVxdWF0aW9ucyA9IGdldEZhY3RGYW1pbHlFcXVhdGlvbnModGhpcy50cmlhZCk7XG4gICAgICB0aGlzLnNvbHZlZEVxdWF0aW9uS2V5cy5jbGVhcigpO1xuICAgICAgdGhpcy5idWlsZGVyTnVtYmVycyA9IFtdO1xuICAgICAgdGhpcy5hY3RpdmVPcGVyYXRvciA9ICcrJztcbiAgICAgIHRoaXMuY29nU3BlZWRCb29zdCA9IE1hdGgubWluKDIuNiwgdGhpcy5jb2dTcGVlZEJvb3N0ICsgMC4zNSk7XG5cbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5Q2hpbWVTdGVwKDEpO1xuICAgICAgdGhpcy5yaW5nVG93ZXJCZWxsKDAuMjgpO1xuICAgICAgdGhpcy5zZXRIaW50KCdHZWFycyBtZXNoZWQhIFRvZ2dsZSArIC8gXHUyMjEyIGFuZCB0YXAgdGhlIDMgZ2VhcnMgdG8gYnVpbGQgYWxsIDQgZXF1YXRpb25zIScsICdnb29kJyk7XG5cbiAgICAgIC8vIEhpZGUgdW51c2VkIHRyYXkgdG9rZW5zIGNsZWFubHkgZHVyaW5nIFBoYXNlIDJcbiAgICAgIGZvciAoY29uc3QgdG9rIG9mIHRoaXMudHJheVRva2Vucykge1xuICAgICAgICB0b2suY29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmFwcGx5TGF5b3V0KCk7XG4gICAgICB0aGlzLnJlZnJlc2hNb3VudFNsb3RzKCk7XG4gICAgICB0aGlzLnJlZnJlc2hCZWx0VG9nZ2xlKCk7XG4gICAgICB0aGlzLnJlZnJlc2hFcXVhdGlvbkxlZGdlcigpO1xuICAgICAgdGhpcy5yZWZyZXNoRXF1YXRpb25CdWlsZGVyKCk7XG4gICAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gSW52YWxpZCB0cmlhZCAtPiBsb2NrIGdlYXJzIHdpdGggZnJpY3Rpb24gc3BhcmtzLCBzaGFrZSBibHVlcHJpbnQsIGxvdyB3YXJuaW5nIGJlbGwhXG4gICAgICB0aGlzLnRyaWFkSmFtbWVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuZnJpY3Rpb25Db3VudCsrO1xuICAgICAgdGhpcy5sZXZlbEZyaWN0aW9uKys7XG4gICAgICB0aGlzLmNsZWFuU3RyZWFrID0gMDtcbiAgICAgIHRoaXMubXVsdGlwbGllciA9IE1hdGgubWF4KDEuMCwgTWF0aC5yb3VuZCgodGhpcy5tdWx0aXBsaWVyIC0gMC4yKSAqIDEwKSAvIDEwKTtcbiAgICAgIHRoaXMudHJpZ2dlckZyaWN0aW9uRmVlZGJhY2soKTtcblxuICAgICAgY29uc3Qgc3VtID0gdGhpcy50cmlhZC5sZWZ0ICsgdGhpcy50cmlhZC5yaWdodDtcbiAgICAgIGlmICh0aGlzLnRyaWFkLmxlZnQgPT09IHRoaXMudHJpYWQucmlnaHQpIHtcbiAgICAgICAgdGhpcy5zZXRIaW50KCdHZWFycyBqYW1tZWQhIFVzZSB0d28gZGlmZmVyZW50IFBhcnRzIHRvIG1ha2UgYWxsIDQgZmFjdHMuJywgJ3dhcm4nKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2V0SGludChcbiAgICAgICAgICBgR2VhcnMgamFtbWVkISAke3RoaXMudHJpYWQubGVmdH0gKyAke3RoaXMudHJpYWQucmlnaHR9ID0gJHtzdW19LCBub3QgJHt0aGlzLnRyaWFkLndob2xlfS4gVGFwIGEgZ2VhciB0byBzd2FwIGl0IWAsXG4gICAgICAgICAgJ3dhcm4nLFxuICAgICAgICApO1xuICAgICAgfVxuICAgICAgdGhpcy5yZWZyZXNoTW91bnRTbG90cygpO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyRnJpY3Rpb25GZWVkYmFjaygpOiB2b2lkIHtcbiAgICBzb3VuZE1hbmFnZXIucGxheUZyaWN0aW9uV2FybmluZygpO1xuICAgIHRoaXMuc2hha2VUaW1lciA9IDAuNDI7XG4gICAgdGhpcy5zaGFrZUludGVuc2l0eSA9IDc7XG4gICAgdGhpcy5mcmljdGlvblNsb3dkb3duID0gMS42O1xuICAgIHRoaXMuYmVsbFN3aW5nVmVsID0gLTEuNjtcblxuICAgIC8vIEVtaXQgZnJpY3Rpb24gc3BhcmtzIGF0IHRoZSBtZXNoIHBvaW50cyBiZXR3ZWVuIHRoZSAzIGdlYXJzXG4gICAgY29uc3QgYnggPSB0aGlzLmJsdWVwcmludEJhc2VYO1xuICAgIGNvbnN0IGJ5ID0gdGhpcy5ibHVlcHJpbnRCYXNlWTtcbiAgICBjb25zdCB3U2xvdCA9IHRoaXMubW91bnRTbG90cy53aG9sZTtcbiAgICBjb25zdCBsU2xvdCA9IHRoaXMubW91bnRTbG90cy5sZWZ0O1xuICAgIGNvbnN0IHJTbG90ID0gdGhpcy5tb3VudFNsb3RzLnJpZ2h0O1xuXG4gICAgY29uc3QgcG9pbnRzID0gW1xuICAgICAgeyB4OiBieCArICh3U2xvdC54ICsgbFNsb3QueCkgLyAyLCB5OiBieSArICh3U2xvdC55ICsgbFNsb3QueSkgLyAyIH0sXG4gICAgICB7IHg6IGJ4ICsgKHdTbG90LnggKyByU2xvdC54KSAvIDIsIHk6IGJ5ICsgKHdTbG90LnkgKyByU2xvdC55KSAvIDIgfSxcbiAgICAgIHsgeDogYnggKyAobFNsb3QueCArIHJTbG90LngpIC8gMiwgeTogYnkgKyAobFNsb3QueSArIHJTbG90LnkpIC8gMiB9LFxuICAgIF07XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgcG9pbnRzKSB7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDg7IGkrKykge1xuICAgICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICAgIGNvbnN0IHNwZCA9IDcwICsgTWF0aC5yYW5kb20oKSAqIDE0MDtcbiAgICAgICAgdGhpcy5zcGFya3MucHVzaCh7XG4gICAgICAgICAgeDogcC54LFxuICAgICAgICAgIHk6IHAueSxcbiAgICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCAtIDM1LFxuICAgICAgICAgIGxpZmU6IDAuMzUgKyBNYXRoLnJhbmRvbSgpICogMC4yNSxcbiAgICAgICAgICBtYXhMaWZlOiAwLjYsXG4gICAgICAgICAgc2l6ZTogMi41ICsgTWF0aC5yYW5kb20oKSAqIDMsXG4gICAgICAgICAgY29sb3I6IE1hdGgucmFuZG9tKCkgPiAwLjQgPyAweGZmYWUzMyA6IDB4ZmY1YTFmLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAobmF2aWdhdG9yLnZpYnJhdGUpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIG5hdmlnYXRvci52aWJyYXRlKDI1KTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBJZ25vcmVcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJpbmdUb3dlckJlbGwoc3RyZW5ndGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYmVsbFN3aW5nVmVsID0gc3RyZW5ndGggKiAxMDtcbiAgICB0aGlzLnNvdW5kUmluZ3MucHVzaCh7XG4gICAgICB4OiB0aGlzLkwuYmVsbFgsXG4gICAgICB5OiB0aGlzLkwuYmVsbFkgKyA0NiAqIHRoaXMuTC5iZWxsU2NhbGUgKiAyLjIsXG4gICAgICByYWRpdXM6IDE4LFxuICAgICAgbWF4UmFkaXVzOiB0aGlzLkwuY29tcGFjdCA/IDEyMCA6IDE5MCxcbiAgICAgIGFscGhhOiAwLjg1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNldE9wZXJhdG9yKG9wOiBEcml2ZU9wZXJhdG9yKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ2VxdWF0aW9ucycpIHJldHVybjtcbiAgICBpZiAodGhpcy5hY3RpdmVPcGVyYXRvciAhPT0gb3ApIHtcbiAgICAgIHNvdW5kTWFuYWdlci5wbGF5QmVsdFNuYXAoKTtcbiAgICB9XG4gICAgdGhpcy5hY3RpdmVPcGVyYXRvciA9IG9wO1xuICAgIHRoaXMuYnVpbGRlck51bWJlcnMgPSBbXTtcbiAgICB0aGlzLnJlZnJlc2hCZWx0VG9nZ2xlKCk7XG4gICAgdGhpcy5yZWZyZXNoRXF1YXRpb25CdWlsZGVyKCk7XG4gIH1cblxuICBwdWJsaWMgcGlja0VxdWF0aW9uTnVtYmVyKHZhbHVlOiBudW1iZXIsIHJvbGU/OiBTbG90Um9sZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdlcXVhdGlvbnMnKSByZXR1cm47XG4gICAgaWYgKHRoaXMuYnVpbGRlck51bWJlcnMubGVuZ3RoID49IDMpIHJldHVybjtcblxuICAgIHNvdW5kTWFuYWdlci5wbGF5R2VhckNsaW5rKCk7XG4gICAgaWYgKHJvbGUpIHtcbiAgICAgIHRoaXMuYW5pbWF0ZVNsb3RQb3Aocm9sZSk7XG4gICAgfVxuXG4gICAgdGhpcy5idWlsZGVyTnVtYmVycy5wdXNoKHZhbHVlKTtcbiAgICB0aGlzLnJlZnJlc2hFcXVhdGlvbkJ1aWxkZXIoKTtcblxuICAgIGlmICh0aGlzLmJ1aWxkZXJOdW1iZXJzLmxlbmd0aCA9PT0gMykge1xuICAgICAgY29uc3QgcmVzID0gZXZhbHVhdGVFcXVhdGlvbkF0dGVtcHQoXG4gICAgICAgIHRoaXMuYnVpbGRlck51bWJlcnMsXG4gICAgICAgIHRoaXMuYWN0aXZlT3BlcmF0b3IsXG4gICAgICAgIHRoaXMuZXhwZWN0ZWRFcXVhdGlvbnMsXG4gICAgICAgIHRoaXMuc29sdmVkRXF1YXRpb25LZXlzLFxuICAgICAgKTtcblxuICAgICAgaWYgKHJlcy5zdGF0dXMgPT09ICd2YWxpZCcgJiYgcmVzLm1hdGNoZWQpIHtcbiAgICAgICAgdGhpcy5zb2x2ZWRFcXVhdGlvbktleXMuYWRkKHJlcy5tYXRjaGVkLmtleSk7XG4gICAgICAgIGNvbnN0IHNvbHZlZENvdW50ID0gdGhpcy5zb2x2ZWRFcXVhdGlvbktleXMuc2l6ZTtcbiAgICAgICAgY29uc3QgcHRzID0gTWF0aC5yb3VuZCg1MCAqIHRoaXMubXVsdGlwbGllcik7XG4gICAgICAgIHRoaXMuc2NvcmUgKz0gcHRzO1xuICAgICAgICB0aGlzLmNvZ1NwZWVkQm9vc3QgPSBNYXRoLm1pbigzLjIsIHRoaXMuY29nU3BlZWRCb29zdCArIDAuMyk7XG5cbiAgICAgICAgc291bmRNYW5hZ2VyLnBsYXlDaGltZVN0ZXAoc29sdmVkQ291bnQgKyAxKTtcbiAgICAgICAgdGhpcy5yaW5nVG93ZXJCZWxsKDAuMzIgKyBzb2x2ZWRDb3VudCAqIDAuMDgpO1xuICAgICAgICB0aGlzLnNldEhpbnQoXG4gICAgICAgICAgYENoaW1lICR7c29sdmVkQ291bnR9LzQhICR7Zm9ybWF0RXF1YXRpb25EaXNwbGF5KHJlcy5tYXRjaGVkKX0gKCske3B0c30gcHRzKWAsXG4gICAgICAgICAgJ2dvb2QnLFxuICAgICAgICApO1xuXG4gICAgICAgIC8vIEF1dG8tc3dpdGNoIGJlbHQgdG8gJy0nIGlmIGJvdGggJysnIGVxdWF0aW9ucyBhcmUgZG9uZVxuICAgICAgICBjb25zdCBwbHVzRG9uZSA9IHRoaXMuZXhwZWN0ZWRFcXVhdGlvbnNcbiAgICAgICAgICAuZmlsdGVyKChlKSA9PiBlLm9wID09PSAnKycpXG4gICAgICAgICAgLmV2ZXJ5KChlKSA9PiB0aGlzLnNvbHZlZEVxdWF0aW9uS2V5cy5oYXMoZS5rZXkpKTtcbiAgICAgICAgY29uc3QgbWludXNEb25lID0gdGhpcy5leHBlY3RlZEVxdWF0aW9uc1xuICAgICAgICAgIC5maWx0ZXIoKGUpID0+IGUub3AgPT09ICctJylcbiAgICAgICAgICAuZXZlcnkoKGUpID0+IHRoaXMuc29sdmVkRXF1YXRpb25LZXlzLmhhcyhlLmtleSkpO1xuICAgICAgICBpZiAodGhpcy5hY3RpdmVPcGVyYXRvciA9PT0gJysnICYmIHBsdXNEb25lICYmICFtaW51c0RvbmUpIHtcbiAgICAgICAgICB0aGlzLmFjdGl2ZU9wZXJhdG9yID0gJy0nO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuYWN0aXZlT3BlcmF0b3IgPT09ICctJyAmJiBtaW51c0RvbmUgJiYgIXBsdXNEb25lKSB7XG4gICAgICAgICAgdGhpcy5hY3RpdmVPcGVyYXRvciA9ICcrJztcbiAgICAgICAgfVxuXG4gICAgICAgIHRoaXMuYnVpbGRlck51bWJlcnMgPSBbXTtcbiAgICAgICAgdGhpcy5yZWZyZXNoQmVsdFRvZ2dsZSgpO1xuICAgICAgICB0aGlzLnJlZnJlc2hFcXVhdGlvbkxlZGdlcigpO1xuICAgICAgICB0aGlzLnJlZnJlc2hFcXVhdGlvbkJ1aWxkZXIoKTtcbiAgICAgICAgdGhpcy5yZWZyZXNoSHVkKCk7XG5cbiAgICAgICAgaWYgKHNvbHZlZENvdW50ID09PSA0KSB7XG4gICAgICAgICAgdGhpcy5jb21wbGV0ZUN1cnJlbnRMZXZlbCgpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKHJlcy5zdGF0dXMgPT09ICdkdXBsaWNhdGUnKSB7XG4gICAgICAgIHNvdW5kTWFuYWdlci5wbGF5VWlDbGljaygpO1xuICAgICAgICB0aGlzLnNldEhpbnQocmVzLmhpbnQgPz8gJ0FscmVhZHkgYnVpbHQgdGhhdCBlcXVhdGlvbiEnLCAnbm9ybWFsJyk7XG4gICAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgyMjAsICgpID0+IHtcbiAgICAgICAgICB0aGlzLmJ1aWxkZXJOdW1iZXJzID0gW107XG4gICAgICAgICAgdGhpcy5yZWZyZXNoRXF1YXRpb25CdWlsZGVyKCk7XG4gICAgICAgIH0pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5mcmljdGlvbkNvdW50Kys7XG4gICAgICAgIHRoaXMubGV2ZWxGcmljdGlvbisrO1xuICAgICAgICB0aGlzLnRyaWdnZXJGcmljdGlvbkZlZWRiYWNrKCk7XG4gICAgICAgIHRoaXMuc2V0SGludChyZXMuaGludCA/PyAnVHJ5IGFub3RoZXIgb3JkZXIgZm9yIHRob3NlIGdlYXJzIScsICd3YXJuJyk7XG4gICAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgzMjAsICgpID0+IHtcbiAgICAgICAgICB0aGlzLmJ1aWxkZXJOdW1iZXJzID0gW107XG4gICAgICAgICAgdGhpcy5yZWZyZXNoRXF1YXRpb25CdWlsZGVyKCk7XG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVDdXJyZW50TGV2ZWwoKTogdm9pZCB7XG4gICAgdGhpcy5waGFzZSA9ICdzb2x2ZWQnO1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsKCk7XG5cbiAgICBpZiAodGhpcy5sZXZlbEZyaWN0aW9uID09PSAwKSB7XG4gICAgICB0aGlzLmNsZWFuU3RyZWFrKys7XG4gICAgICB0aGlzLm11bHRpcGxpZXIgPSBNYXRoLm1pbigzLjAsIE1hdGgucm91bmQoKDEuMCArIHRoaXMuY2xlYW5TdHJlYWsgKiAwLjUpICogMTApIC8gMTApO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNsZWFuU3RyZWFrID0gMDtcbiAgICB9XG5cbiAgICBjb25zdCBsZXZlbEJvbnVzID0gTWF0aC5yb3VuZCgxNTAgKiB0aGlzLm11bHRpcGxpZXIpO1xuICAgIHRoaXMuc2NvcmUgKz0gbGV2ZWxCb251cztcbiAgICB0aGlzLm9ybmFtZW50c0Vhcm5lZC5wdXNoKGx2bC5vcm5hbWVudEZyYW1lKTtcbiAgICB0aGlzLnBlcnNpc3RQcm9ncmVzcygpO1xuXG4gICAgc291bmRNYW5hZ2VyLnBsYXlWaWN0b3J5RmFuZmFyZSgpO1xuICAgIHRoaXMucmluZ1Rvd2VyQmVsbCgwLjY1KTtcbiAgICB0aGlzLmNvZ1NwZWVkQm9vc3QgPSAzLjU7XG5cbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcblxuICAgIC8vIFNob3cgY2VsZWJyYXRvcnkgc29sdmVkIG92ZXJsYXlcbiAgICBjb25zdCBjYXJkID0gdGhpcy5zb2x2ZWRPdmVybGF5LmdldEJ5TmFtZSgnY2FyZCcpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gICAgY29uc3Qgb3JuYW1lbnRJbWcgPSBjYXJkLmdldEJ5TmFtZSgnb3JuYW1lbnRJbWcnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gICAgY29uc3QgcmV3YXJkVGV4dCA9IGNhcmQuZ2V0QnlOYW1lKCdyZXdhcmRUZXh0JykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgY29uc3QgYm9udXNUZXh0ID0gY2FyZC5nZXRCeU5hbWUoJ2JvbnVzVGV4dCcpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIGNvbnN0IG5leHRCdG4gPSBjYXJkLmdldEJ5TmFtZSgnbmV4dEJ0bicpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gICAgY29uc3QgbmV4dExhYmVsID0gbmV4dEJ0bi5nZXRCeU5hbWUoJ2xhYmVsJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgICBvcm5hbWVudEltZy5zZXRGcmFtZShsdmwub3JuYW1lbnRGcmFtZSk7XG4gICAgcmV3YXJkVGV4dC5zZXRUZXh0KGBXb3Jrc2hvcCBPcm5hbWVudDogJHtsdmwub3JuYW1lbnROYW1lfWApO1xuICAgIGJvbnVzVGV4dC5zZXRUZXh0KGArJHtsZXZlbEJvbnVzfSBCb251cyAgXHUyMDIyICBDbG9ja3dvcmsgTXVsdGlwbGllciBcdTAwRDcke3RoaXMubXVsdGlwbGllci50b0ZpeGVkKDEpfWApO1xuICAgIG5leHRMYWJlbC5zZXRUZXh0KFxuICAgICAgdGhpcy5sZXZlbEluZGV4ID49IFBVWlpMRV9MRVZFTFMubGVuZ3RoIC0gMSA/ICdGaW5pc2ggVG91cicgOiAnTmV4dCBDbG9ja3dvcmsnLFxuICAgICk7XG5cbiAgICB0aGlzLnNvbHZlZE92ZXJsYXkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICBjYXJkLnNldFNjYWxlKDAuODYpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBjYXJkLFxuICAgICAgc2NhbGVYOiAxLFxuICAgICAgc2NhbGVZOiAxLFxuICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgIGVhc2U6ICdCYWNrLk91dCcsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgbmV4dExldmVsKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgc291bmRNYW5hZ2VyLnBsYXlVaUNsaWNrKCk7XG4gICAgdGhpcy5zb2x2ZWRPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuICAgIGlmICh0aGlzLmxldmVsSW5kZXggPj0gUFVaWkxFX0xFVkVMUy5sZW5ndGggLSAxKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICB0aGlzLnBlcnNpc3RQcm9ncmVzcygpO1xuICAgICAgY29uc3QgY2FyZCA9IHRoaXMuZ2FtZW92ZXJPdmVybGF5LmdldEJ5TmFtZSgnY2FyZCcpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gICAgICBjb25zdCBzdW1tYXJ5ID0gY2FyZC5nZXRCeU5hbWUoJ3N1bW1hcnknKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICAgIHN1bW1hcnkuc2V0VGV4dChcbiAgICAgICAgYEFsbCAxMiBCZWxsIFRvd2VyIENsb2Nrd29ya3MgVHVuZWQhXFxuYCArXG4gICAgICAgICAgYEZpbmFsIFNjb3JlOiAke3RoaXMuc2NvcmV9ICAgXHUyMDIyICAgQmVzdDogJHt0aGlzLmhpZ2hTY29yZX1cXG5gICtcbiAgICAgICAgICBgQnJhc3MgT3JuYW1lbnRzIENvbGxlY3RlZDogJHt0aGlzLm9ybmFtZW50c0Vhcm5lZC5sZW5ndGh9YCxcbiAgICAgICk7XG4gICAgICB0aGlzLmdhbWVvdmVyT3ZlcmxheS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXggKyAxLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0SGludChtZXNzYWdlOiBzdHJpbmcsIHRvbmU6ICdub3JtYWwnIHwgJ2dvb2QnIHwgJ3dhcm4nKTogdm9pZCB7XG4gICAgdGhpcy5oaW50TWVzc2FnZSA9IG1lc3NhZ2U7XG4gICAgdGhpcy5oaW50VG9uZSA9IHRvbmU7XG4gICAgdGhpcy5oaW50QnViYmxlVGV4dC5zZXRUZXh0KG1lc3NhZ2UpO1xuICAgIGNvbnN0IGNvbG9yID0gdG9uZSA9PT0gJ2dvb2QnID8gJyMxZTVjMzQnIDogdG9uZSA9PT0gJ3dhcm4nID8gJyM4YzIyMTQnIDogJyMzYzI0MTAnO1xuICAgIHRoaXMuaGludEJ1YmJsZVRleHQuc2V0Q29sb3IoY29sb3IpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoTW91bnRTbG90cygpOiB2b2lkIHtcbiAgICBjb25zdCByb2xlczogU2xvdFJvbGVbXSA9IFsnd2hvbGUnLCAnbGVmdCcsICdyaWdodCddO1xuICAgIGZvciAoY29uc3Qgcm9sZSBvZiByb2xlcykge1xuICAgICAgY29uc3Qgc2xvdCA9IHRoaXMubW91bnRTbG90c1tyb2xlXTtcbiAgICAgIGNvbnN0IHZhbCA9IHRoaXMudHJpYWRbcm9sZV07XG4gICAgICBjb25zdCBoYXNWYWwgPSB2YWwgIT09IG51bGw7XG5cbiAgICAgIHNsb3QuZ2VhclNwcml0ZS5zZXRWaXNpYmxlKGhhc1ZhbCk7XG4gICAgICBzbG90Lm51bWJlclRleHQuc2V0VmlzaWJsZShoYXNWYWwpO1xuICAgICAgaWYgKGhhc1ZhbCkge1xuICAgICAgICBzbG90Lm51bWJlclRleHQuc2V0VGV4dChTdHJpbmcodmFsKSk7XG4gICAgICAgIGlmICh0aGlzLnRyaWFkSmFtbWVkKSB7XG4gICAgICAgICAgc2xvdC5nZWFyU3ByaXRlLnNldFRpbnQoMHhmZjk5NzcpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNsb3QuZ2VhclNwcml0ZS5jbGVhclRpbnQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBEcmF3IHNvY2tldCBndWlkZSBjaXJjbGVcbiAgICAgIHNsb3Quc29ja2V0R2Z4LmNsZWFyKCk7XG4gICAgICBjb25zdCByID0gc2xvdC5yYWRpdXM7XG4gICAgICBzbG90LnNvY2tldEdmeC5maWxsU3R5bGUocm9sZSA9PT0gJ3dob2xlJyA/IDB4ZTlkM2EzIDogMHhlNGNjYTAsIDAuNzIpO1xuICAgICAgc2xvdC5zb2NrZXRHZnguZmlsbENpcmNsZSgwLCAwLCByICogMC44OCk7XG4gICAgICBzbG90LnNvY2tldEdmeC5saW5lU3R5bGUoXG4gICAgICAgIDMsXG4gICAgICAgIHRoaXMudHJpYWRKYW1tZWQgPyAweGI1MzQxYyA6IHJvbGUgPT09ICd3aG9sZScgPyAweGI4ODQyYSA6IDB4OGY1ZDJjLFxuICAgICAgICAwLjk1LFxuICAgICAgKTtcbiAgICAgIHNsb3Quc29ja2V0R2Z4LnN0cm9rZUNpcmNsZSgwLCAwLCByICogMC44OCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoVHJheUhpZ2hsaWdodHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCB0b2sgb2YgdGhpcy50cmF5VG9rZW5zKSB7XG4gICAgICBjb25zdCBzZWxlY3RlZCA9ICF0b2sudXNlZCAmJiB0aGlzLnNlbGVjdGVkVHJheUluZGV4ID09PSB0b2sudHJheUluZGV4O1xuICAgICAgdG9rLmdsb3dDaXJjbGUuc2V0RmlsbFN0eWxlKDB4ZjZjOTVjLCBzZWxlY3RlZCA/IDAuMzQgOiAwKTtcbiAgICAgIHRvay5nbG93Q2lyY2xlLnNldFN0cm9rZVN0eWxlKDMsIDB4ZDg5MzI4LCBzZWxlY3RlZCA/IDEgOiAwKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hCZWx0VG9nZ2xlKCk6IHZvaWQge1xuICAgIGNvbnN0IHZpc2libGUgPSB0aGlzLnBoYXNlID09PSAnZXF1YXRpb25zJztcbiAgICB0aGlzLmJlbHRUb2dnbGVDb250YWluZXIuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICBpZiAoIXZpc2libGUpIHJldHVybjtcblxuICAgIGNvbnN0IGJ0blcgPSB0aGlzLkwuY29tcGFjdCA/IDExNCA6IDEzODtcbiAgICBjb25zdCBidG5IID0gdGhpcy5MLmNvbXBhY3QgPyAzOCA6IDQ0O1xuICAgIGNvbnN0IGdhcCA9IDEyO1xuXG4gICAgY29uc3QgZHJhd0J0biA9IChnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsIGN4OiBudW1iZXIsIGFjdGl2ZTogYm9vbGVhbiwgYWN0aXZlRmlsbDogbnVtYmVyKSA9PiB7XG4gICAgICBnLmNsZWFyKCk7XG4gICAgICBnLmZpbGxTdHlsZShhY3RpdmUgPyBhY3RpdmVGaWxsIDogMHg3YjYwNDMsIDEpO1xuICAgICAgZy5maWxsUm91bmRlZFJlY3QoY3ggLSBidG5XIC8gMiwgLWJ0bkggLyAyLCBidG5XLCBidG5ILCAxMCk7XG4gICAgICBnLmxpbmVTdHlsZShhY3RpdmUgPyAzIDogMiwgYWN0aXZlID8gMHhmNmQ1N2EgOiAweDUyMzkyMCwgMSk7XG4gICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KGN4IC0gYnRuVyAvIDIsIC1idG5IIC8gMiwgYnRuVywgYnRuSCwgMTApO1xuICAgIH07XG5cbiAgICBjb25zdCBsZWZ0Q3ggPSAtKGJ0blcgLyAyICsgZ2FwIC8gMik7XG4gICAgY29uc3QgcmlnaHRDeCA9IGJ0blcgLyAyICsgZ2FwIC8gMjtcblxuICAgIGRyYXdCdG4odGhpcy5hZGRCdG5CZywgbGVmdEN4LCB0aGlzLmFjdGl2ZU9wZXJhdG9yID09PSAnKycsIDB4MjY3NTQ5KTtcbiAgICBkcmF3QnRuKHRoaXMuc3ViQnRuQmcsIHJpZ2h0Q3gsIHRoaXMuYWN0aXZlT3BlcmF0b3IgPT09ICctJywgMHhhMzQ5MjQpO1xuXG4gICAgdGhpcy5hZGRCdG5UZXh0LnNldFBvc2l0aW9uKGxlZnRDeCwgMCkuc2V0QWxwaGEodGhpcy5hY3RpdmVPcGVyYXRvciA9PT0gJysnID8gMSA6IDAuNzgpO1xuICAgIHRoaXMuc3ViQnRuVGV4dC5zZXRQb3NpdGlvbihyaWdodEN4LCAwKS5zZXRBbHBoYSh0aGlzLmFjdGl2ZU9wZXJhdG9yID09PSAnLScgPyAxIDogMC43OCk7XG4gICAgdGhpcy5hZGRCdG5ab25lLnNldFBvc2l0aW9uKGxlZnRDeCwgMCkuc2V0U2l6ZShidG5XLCBNYXRoLm1heCg0NCwgYnRuSCkpO1xuICAgIHRoaXMuc3ViQnRuWm9uZS5zZXRQb3NpdGlvbihyaWdodEN4LCAwKS5zZXRTaXplKGJ0blcsIE1hdGgubWF4KDQ0LCBidG5IKSk7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hFcXVhdGlvbkxlZGdlcigpOiB2b2lkIHtcbiAgICBjb25zdCBzb2x2ZWRDb3VudCA9IHRoaXMuc29sdmVkRXF1YXRpb25LZXlzLnNpemU7XG4gICAgdGhpcy5sZWRnZXJUaXRsZVRleHQuc2V0VGV4dChgRkFDVCBGQU1JTFkgRVFVQVRJT05TICgke3NvbHZlZENvdW50fSAvIDQpYCk7XG5cbiAgICBjb25zdCByb3dXID0gdGhpcy5MLmxlZGdlclcgLSAyMDtcbiAgICBjb25zdCByb3dIID0gdGhpcy5MLmNvbXBhY3QgPyAzMyA6IDUyO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0OyBpKyspIHtcbiAgICAgIGNvbnN0IGJnID0gdGhpcy5lcXVhdGlvblJvd0Jnc1tpXTtcbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMuZXF1YXRpb25Sb3dUZXh0c1tpXTtcbiAgICAgIGNvbnN0IGNoayA9IHRoaXMuZXF1YXRpb25Sb3dDaGVja3NbaV07XG4gICAgICBjb25zdCBlcSA9IHRoaXMuZXhwZWN0ZWRFcXVhdGlvbnNbaV07XG4gICAgICBjb25zdCBpc1NvbHZlZCA9IGVxID8gdGhpcy5zb2x2ZWRFcXVhdGlvbktleXMuaGFzKGVxLmtleSkgOiBmYWxzZTtcbiAgICAgIGNvbnN0IGlzQWRkID0gaSA8IDI7XG5cbiAgICAgIGJnLmNsZWFyKCk7XG4gICAgICBiZy5maWxsU3R5bGUoaXNTb2x2ZWQgPyAweGQ5ZWNkNCA6IDB4ZjRlNGM0LCAwLjk2KTtcbiAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtcm93VyAvIDIsIC1yb3dIIC8gMiwgcm93Vywgcm93SCwgMTApO1xuICAgICAgYmcubGluZVN0eWxlKDIsIGlzU29sdmVkID8gMHgzYjhhNTIgOiBpc0FkZCA/IDB4OGQ2YzQxIDogMHg5OTU4MzgsIDEpO1xuICAgICAgYmcuc3Ryb2tlUm91bmRlZFJlY3QoLXJvd1cgLyAyLCAtcm93SCAvIDIsIHJvd1csIHJvd0gsIDEwKTtcblxuICAgICAgaWYgKGlzU29sdmVkICYmIGVxKSB7XG4gICAgICAgIHR4dC5zZXRUZXh0KGZvcm1hdEVxdWF0aW9uRGlzcGxheShlcSkpO1xuICAgICAgICB0eHQuc2V0Q29sb3IoJyMxZjU5MzInKTtcbiAgICAgICAgY2hrLnNldFRleHQoJ1x1MjcxMycpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3Qgb3BTeW0gPSBpc0FkZCA/ICcrJyA6ICdcdTIyMTInO1xuICAgICAgICB0eHQuc2V0VGV4dChgWyA/IF0gICR7b3BTeW19ICBbID8gXSAgPSAgWyA/IF1gKTtcbiAgICAgICAgdHh0LnNldENvbG9yKHRoaXMucGhhc2UgPT09ICdlcXVhdGlvbnMnID8gJyM1YzNjMWUnIDogJyM4ZDcwNTAnKTtcbiAgICAgICAgY2hrLnNldFRleHQoaXNBZGQgPyAnQUREJyA6ICdTVUInKTtcbiAgICAgICAgY2hrLnNldENvbG9yKGlzQWRkID8gJyMyZjZlNDknIDogJyM5NjQ5MjcnKTtcbiAgICAgIH1cbiAgICAgIGNoay5zZXRQb3NpdGlvbihyb3dXIC8gMiAtIDM0LCAwKTtcbiAgICAgIGNoay5zZXRGb250U2l6ZShpc1NvbHZlZCA/ICh0aGlzLkwuY29tcGFjdCA/IDIyIDogMjYpIDogKHRoaXMuTC5jb21wYWN0ID8gMTEgOiAxMykpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaEVxdWF0aW9uQnVpbGRlcigpOiB2b2lkIHtcbiAgICBjb25zdCBzaG93ID0gdGhpcy5waGFzZSA9PT0gJ2VxdWF0aW9ucyc7XG4gICAgdGhpcy5idWlsZGVyQ29udGFpbmVyLnNldFZpc2libGUoc2hvdyk7XG4gICAgaWYgKCFzaG93KSByZXR1cm47XG5cbiAgICBjb25zdCB3ID0gdGhpcy5MLmxlZGdlclcgLSAyMDtcbiAgICBjb25zdCBoID0gdGhpcy5MLmNvbXBhY3QgPyA1MiA6IDYyO1xuICAgIHRoaXMuYnVpbGRlckJnLmNsZWFyKCk7XG4gICAgdGhpcy5idWlsZGVyQmcuZmlsbFN0eWxlKDB4ZThkMmE2LCAwLjk2KTtcbiAgICB0aGlzLmJ1aWxkZXJCZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEyKTtcbiAgICB0aGlzLmJ1aWxkZXJCZy5saW5lU3R5bGUoMi41LCAweGE4NzYzMCwgMSk7XG4gICAgdGhpcy5idWlsZGVyQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDEyKTtcblxuICAgIGNvbnN0IHN0YXJ0WCA9IC13IC8gMiArIDQ0O1xuICAgIGNvbnN0IHN0ZXAgPSBNYXRoLm1pbig1NCwgKHcgLSAxMzApIC8gNC4yKTtcblxuICAgIGNvbnN0IHhzID0gW3N0YXJ0WCwgc3RhcnRYICsgc3RlcCAqIDIsIHN0YXJ0WCArIHN0ZXAgKiA0XTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgdmFsID0gdGhpcy5idWlsZGVyTnVtYmVyc1tpXTtcbiAgICAgIGNvbnN0IGJveFcgPSB0aGlzLkwuY29tcGFjdCA/IDM4IDogNDQ7XG4gICAgICBjb25zdCBib3hIID0gdGhpcy5MLmNvbXBhY3QgPyAzNCA6IDQwO1xuICAgICAgY29uc3QgaXNOZXh0ID0gaSA9PT0gdGhpcy5idWlsZGVyTnVtYmVycy5sZW5ndGg7XG4gICAgICB0aGlzLmJ1aWxkZXJCZy5maWxsU3R5bGUodmFsICE9PSB1bmRlZmluZWQgPyAweGZmZjhlNyA6IDB4ZjRlNmM5LCAxKTtcbiAgICAgIHRoaXMuYnVpbGRlckJnLmZpbGxSb3VuZGVkUmVjdCh4c1tpXSAtIGJveFcgLyAyLCAtYm94SCAvIDIsIGJveFcsIGJveEgsIDgpO1xuICAgICAgdGhpcy5idWlsZGVyQmcubGluZVN0eWxlKGlzTmV4dCA/IDIuNSA6IDEuNSwgaXNOZXh0ID8gMHhkMDg5MjQgOiAweDhhNjQzNiwgMSk7XG4gICAgICB0aGlzLmJ1aWxkZXJCZy5zdHJva2VSb3VuZGVkUmVjdCh4c1tpXSAtIGJveFcgLyAyLCAtYm94SCAvIDIsIGJveFcsIGJveEgsIDgpO1xuXG4gICAgICB0aGlzLmJ1aWxkZXJTbG90VGV4dHNbaV1cbiAgICAgICAgLnNldFBvc2l0aW9uKHhzW2ldLCAwKVxuICAgICAgICAuc2V0VGV4dCh2YWwgIT09IHVuZGVmaW5lZCA/IFN0cmluZyh2YWwpIDogJz8nKVxuICAgICAgICAuc2V0Q29sb3IodmFsICE9PSB1bmRlZmluZWQgPyAnIzM4MWUwYScgOiAnIzljN2U1YScpO1xuICAgIH1cblxuICAgIHRoaXMuYnVpbGRlck9wVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHN0YXJ0WCArIHN0ZXAsIDApXG4gICAgICAuc2V0VGV4dCh0aGlzLmFjdGl2ZU9wZXJhdG9yID09PSAnKycgPyAnKycgOiAnXHUyMjEyJylcbiAgICAgIC5zZXRDb2xvcih0aGlzLmFjdGl2ZU9wZXJhdG9yID09PSAnKycgPyAnIzFmNmE0NCcgOiAnIzlkM2YxZCcpO1xuXG4gICAgY29uc3QgZXFTaWduID0gdGhpcy5idWlsZGVyQ29udGFpbmVyLmdldEJ5TmFtZSgnZXFTaWduJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgZXFTaWduLnNldFBvc2l0aW9uKHN0YXJ0WCArIHN0ZXAgKiAzLCAwKTtcblxuICAgIHRoaXMuYnVpbGRlckNsZWFyQnRuLnNldFBvc2l0aW9uKHcgLyAyIC0gNDYsIDApO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoSHVkKCk6IHZvaWQge1xuICAgIGNvbnN0IGx2bCA9IHRoaXMuY3VycmVudExldmVsKCk7XG4gICAgdGhpcy5odWRMZXZlbFRleHQuc2V0VGV4dChcbiAgICAgIHRoaXMuTC5jb21wYWN0XG4gICAgICAgID8gYEx2ICR7bHZsLmlkfS8ke1BVWlpMRV9MRVZFTFMubGVuZ3RofSBcdTIwMjIgJHtsdmwudGllcn1gXG4gICAgICAgIDogYExldmVsICR7bHZsLmlkfS8ke1BVWlpMRV9MRVZFTFMubGVuZ3RofSBcdTIwMjIgJHtsdmwudGl0bGV9ICgke2x2bC50aWVyfSlgLFxuICAgICk7XG4gICAgdGhpcy5odWRTY29yZVRleHQuc2V0VGV4dChgU2NvcmU6ICR7dGhpcy5zY29yZX1gKTtcbiAgICB0aGlzLmh1ZE11bHRUZXh0LnNldFRleHQoYFx1MDBENyR7dGhpcy5tdWx0aXBsaWVyLnRvRml4ZWQoMSl9YCk7XG4gICAgdGhpcy5odWRPcm5hbWVudFRleHQuc2V0VGV4dChgJHt0aGlzLm9ybmFtZW50c0Vhcm5lZC5sZW5ndGh9YCk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3QgdW5sb2NrZWQgPSB0aGlzLm9ybmFtZW50c0Vhcm5lZC5pbmNsdWRlcyhpKTtcbiAgICAgIHRoaXMuaHVkT3JuYW1lbnRJY29uc1tpXS5zZXRBbHBoYSh1bmxvY2tlZCA/IDEgOiAwLjI1KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGFwcGx5TGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IEwgPSB0aGlzLkw7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kIGNvdmVyXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KEwudyAvIDIwNDgsIEwuaCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbihMLncgLyAyLCBMLmggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIDIuIEFtYmllbnQgY29nc1xuICAgIGNvbnN0IGNvZ1NjYWxlRmFjdG9yID0gTC5jb21wYWN0ID8gMC41NSA6IDAuODI7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuYW1iaWVudENvZ3MpIHtcbiAgICAgIGMuc3ByaXRlXG4gICAgICAgIC5zZXRQb3NpdGlvbihMLncgKiBjLnJ4LCBMLmggKiBjLnJ5KVxuICAgICAgICAuc2V0U2NhbGUoYy5iYXNlU2NhbGUgKiBjb2dTY2FsZUZhY3Rvcik7XG4gICAgfVxuXG4gICAgLy8gMy4gVG93ZXIgYmVsbFxuICAgIHRoaXMuYmVsbFNwcml0ZS5zZXRQb3NpdGlvbihMLmJlbGxYLCBMLmJlbGxZKS5zZXRTY2FsZShMLmJlbGxTY2FsZSk7XG5cbiAgICAvLyA0LiBCbHVlcHJpbnQgYm9hcmQgY29udGFpbmVyXG4gICAgdGhpcy5ibHVlcHJpbnRCYXNlWCA9IEwuYm9hcmRYO1xuICAgIHRoaXMuYmx1ZXByaW50QmFzZVkgPSBMLmJvYXJkWTtcbiAgICB0aGlzLmJsdWVwcmludENvbnRhaW5lci5zZXRQb3NpdGlvbih0aGlzLmJsdWVwcmludEJhc2VYLCB0aGlzLmJsdWVwcmludEJhc2VZKTtcblxuICAgIHRoaXMuYm9hcmRHZnguY2xlYXIoKTtcbiAgICAvLyBPdXRlciBicmFzcyBzaGFkb3cgKyByaXZldGVkIGJvcmRlclxuICAgIHRoaXMuYm9hcmRHZnguZmlsbFN0eWxlKDB4MWYxMTA3LCAwLjQyKTtcbiAgICB0aGlzLmJvYXJkR2Z4LmZpbGxSb3VuZGVkUmVjdCg0LCA2LCBMLmJvYXJkVywgTC5ib2FyZEgsIDE4KTtcbiAgICB0aGlzLmJvYXJkR2Z4LmZpbGxTdHlsZSgweDhjNjIyZCwgMSk7XG4gICAgdGhpcy5ib2FyZEdmeC5maWxsUm91bmRlZFJlY3QoMCwgMCwgTC5ib2FyZFcsIEwuYm9hcmRILCAxNik7XG4gICAgdGhpcy5ib2FyZEdmeC5saW5lU3R5bGUoMywgMHhkOGIxNjMsIDEpO1xuICAgIHRoaXMuYm9hcmRHZnguc3Ryb2tlUm91bmRlZFJlY3QoMS41LCAxLjUsIEwuYm9hcmRXIC0gMywgTC5ib2FyZEggLSAzLCAxNSk7XG5cbiAgICAvLyBJbm5lciBhZ2VkIHBhcmNobWVudCBibHVlcHJpbnQgc3VyZmFjZVxuICAgIGNvbnN0IGluc2V0ID0gTC5jb21wYWN0ID8gOSA6IDEzO1xuICAgIHRoaXMuYm9hcmRHZnguZmlsbFN0eWxlKDB4ZjJlMWJlLCAwLjk2KTtcbiAgICB0aGlzLmJvYXJkR2Z4LmZpbGxSb3VuZGVkUmVjdChpbnNldCwgaW5zZXQsIEwuYm9hcmRXIC0gaW5zZXQgKiAyLCBMLmJvYXJkSCAtIGluc2V0ICogMiwgMTApO1xuICAgIHRoaXMuYm9hcmRHZngubGluZVN0eWxlKDEuNSwgMHhiODk1NWMsIDAuOCk7XG4gICAgdGhpcy5ib2FyZEdmeC5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgIGluc2V0ICsgNixcbiAgICAgIGluc2V0ICsgNixcbiAgICAgIEwuYm9hcmRXIC0gKGluc2V0ICsgNikgKiAyLFxuICAgICAgTC5ib2FyZEggLSAoaW5zZXQgKyA2KSAqIDIsXG4gICAgICA3LFxuICAgICk7XG5cbiAgICAvLyBTdWJ0bGUgYmx1ZXByaW50IGRyYWZ0aW5nIGdyaWQgbGluZXNcbiAgICB0aGlzLmJvYXJkR2Z4LmxpbmVTdHlsZSgxLCAweGM5YWY4MiwgMC4yOCk7XG4gICAgY29uc3QgZ3JpZFN0ZXAgPSBMLmNvbXBhY3QgPyAyOCA6IDM2O1xuICAgIGZvciAobGV0IGd4ID0gaW5zZXQgKyBncmlkU3RlcDsgZ3ggPCBMLmJvYXJkVyAtIGluc2V0OyBneCArPSBncmlkU3RlcCkge1xuICAgICAgdGhpcy5ib2FyZEdmeC5saW5lQmV0d2VlbihneCwgaW5zZXQgKyA4LCBneCwgTC5ib2FyZEggLSBpbnNldCAtIDgpO1xuICAgIH1cbiAgICBmb3IgKGxldCBneSA9IGluc2V0ICsgZ3JpZFN0ZXA7IGd5IDwgTC5ib2FyZEggLSBpbnNldDsgZ3kgKz0gZ3JpZFN0ZXApIHtcbiAgICAgIHRoaXMuYm9hcmRHZngubGluZUJldHdlZW4oaW5zZXQgKyA4LCBneSwgTC5ib2FyZFcgLSBpbnNldCAtIDgsIGd5KTtcbiAgICB9XG5cbiAgICAvLyBDb3JuZXIgYnJhc3Mgcml2ZXRzXG4gICAgY29uc3Qgcml2ZXRQdHMgPSBbXG4gICAgICBbaW5zZXQgKiAwLjUsIGluc2V0ICogMC41XSxcbiAgICAgIFtMLmJvYXJkVyAtIGluc2V0ICogMC41LCBpbnNldCAqIDAuNV0sXG4gICAgICBbaW5zZXQgKiAwLjUsIEwuYm9hcmRIIC0gaW5zZXQgKiAwLjVdLFxuICAgICAgW0wuYm9hcmRXIC0gaW5zZXQgKiAwLjUsIEwuYm9hcmRIIC0gaW5zZXQgKiAwLjVdLFxuICAgIF07XG4gICAgZm9yIChjb25zdCBbcngsIHJ5XSBvZiByaXZldFB0cykge1xuICAgICAgdGhpcy5ib2FyZEdmeC5maWxsU3R5bGUoMHhlOGM0NzQsIDEpO1xuICAgICAgdGhpcy5ib2FyZEdmeC5maWxsQ2lyY2xlKHJ4LCByeSwgNCk7XG4gICAgICB0aGlzLmJvYXJkR2Z4LmxpbmVTdHlsZSgxLCAweDRmMzIxMiwgMSk7XG4gICAgICB0aGlzLmJvYXJkR2Z4LnN0cm9rZUNpcmNsZShyeCwgcnksIDQpO1xuICAgIH1cblxuICAgIC8vIERpdmlkZXIgbGluZSBiZXR3ZWVuIFRyaWFuZ3VsYXIgTW91bnQgYW5kIEVxdWF0aW9uIExlZGdlclxuICAgIGNvbnN0IGRpdlggPSBMLmxlZGdlclggLSBMLmJvYXJkVyAqIDAuMDE1O1xuICAgIHRoaXMuYm9hcmRHZngubGluZVN0eWxlKDEuNSwgMHhiNDhmNTYsIDAuNTUpO1xuICAgIHRoaXMuYm9hcmRHZngubGluZUJldHdlZW4oZGl2WCwgaW5zZXQgKyAxNiwgZGl2WCwgTC5ib2FyZEggKiAwLjc2KTtcblxuICAgIC8vIDUuIFRyaWFuZ3VsYXIgbW91bnQgc2xvdCBjb29yZGluYXRlc1xuICAgIGNvbnN0IHIgPSBMLnRyaVJhZGl1cztcbiAgICBjb25zdCBzbG90Q29vcmRzOiBSZWNvcmQ8U2xvdFJvbGUsIHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfT4gPSB7XG4gICAgICB3aG9sZTogeyB4OiBMLnRyaUNlbnRlclgsIHk6IEwudHJpQ2VudGVyWSAtIHIgKiAwLjkyIH0sXG4gICAgICBsZWZ0OiB7IHg6IEwudHJpQ2VudGVyWCAtIHIgKiAwLjk1LCB5OiBMLnRyaUNlbnRlclkgKyByICogMC42OCB9LFxuICAgICAgcmlnaHQ6IHsgeDogTC50cmlDZW50ZXJYICsgciAqIDAuOTUsIHk6IEwudHJpQ2VudGVyWSArIHIgKiAwLjY4IH0sXG4gICAgfTtcblxuICAgIGNvbnN0IGdlYXJTY2FsZSA9IEwuZ2VhclNpemUgLyAyNTY7XG4gICAgZm9yIChjb25zdCByb2xlIG9mIFsnd2hvbGUnLCAnbGVmdCcsICdyaWdodCddIGFzIFNsb3RSb2xlW10pIHtcbiAgICAgIGNvbnN0IHNsb3QgPSB0aGlzLm1vdW50U2xvdHNbcm9sZV07XG4gICAgICBzbG90LnggPSBzbG90Q29vcmRzW3JvbGVdLng7XG4gICAgICBzbG90LnkgPSBzbG90Q29vcmRzW3JvbGVdLnk7XG4gICAgICBzbG90LnJhZGl1cyA9IChMLmdlYXJTaXplICogKHJvbGUgPT09ICd3aG9sZScgPyAxLjA4IDogMS4wKSkgLyAyO1xuICAgICAgc2xvdC5jb250YWluZXIuc2V0UG9zaXRpb24oc2xvdC54LCBzbG90LnkpO1xuICAgICAgc2xvdC5nZWFyU3ByaXRlLnNldFNjYWxlKGdlYXJTY2FsZSAqIChyb2xlID09PSAnd2hvbGUnID8gMS4wOCA6IDEuMCkpO1xuICAgICAgc2xvdC5udW1iZXJUZXh0LnNldEZvbnRTaXplKEwuY29tcGFjdCA/IDI2IDogMzYpO1xuICAgICAgc2xvdC5yb2xlTGFiZWwuc2V0UG9zaXRpb24oMCwgcm9sZSA9PT0gJ3dob2xlJyA/IC1zbG90LnJhZGl1cyAtIDEyIDogc2xvdC5yYWRpdXMgKyAxMyk7XG4gICAgICBzbG90LnJvbGVMYWJlbC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAxMSA6IDEzKTtcbiAgICAgIHNsb3QuaGl0Wm9uZS5zZXRTaXplKE1hdGgubWF4KDY0LCBzbG90LnJhZGl1cyAqIDIuMSksIE1hdGgubWF4KDY0LCBzbG90LnJhZGl1cyAqIDIuMSkpO1xuICAgIH1cblxuICAgIC8vIDYuIERyaXZlIGJlbHQgdG9nZ2xlIHBvc2l0aW9uICh1bmRlciB0cmlhbmdsZSlcbiAgICB0aGlzLmJlbHRUb2dnbGVDb250YWluZXIuc2V0UG9zaXRpb24oXG4gICAgICBMLnRyaUNlbnRlclgsXG4gICAgICBzbG90Q29vcmRzLmxlZnQueSArIEwuZ2VhclNpemUgKiAwLjY4ICsgKEwuY29tcGFjdCA/IDI0IDogMzQpLFxuICAgICk7XG4gICAgdGhpcy5yZWZyZXNoQmVsdFRvZ2dsZSgpO1xuXG4gICAgLy8gNy4gRXF1YXRpb24gbGVkZ2VyICYgYnVpbGRlciBvbiB0aGUgcmlnaHRcbiAgICBjb25zdCBsZWRnZXJDeCA9IEwubGVkZ2VyWCArIEwubGVkZ2VyVyAvIDI7XG4gICAgdGhpcy5sZWRnZXJUaXRsZVRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihsZWRnZXJDeCwgTC5sZWRnZXJZKVxuICAgICAgLnNldEZvbnRTaXplKEwuY29tcGFjdCA/IDE0IDogMTkpO1xuXG4gICAgY29uc3Qgcm93U3BhY2luZyA9IEwuY29tcGFjdCA/IDM3IDogNjA7XG4gICAgY29uc3QgZmlyc3RSb3dZID0gTC5sZWRnZXJZICsgKEwuY29tcGFjdCA/IDM0IDogNTQpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICB0aGlzLmVxdWF0aW9uUm93Q29udGFpbmVyc1tpXS5zZXRQb3NpdGlvbihsZWRnZXJDeCwgZmlyc3RSb3dZICsgaSAqIHJvd1NwYWNpbmcpO1xuICAgICAgdGhpcy5lcXVhdGlvblJvd1RleHRzW2ldLnNldEZvbnRTaXplKEwuY29tcGFjdCA/IDE3IDogMjUpO1xuICAgIH1cbiAgICB0aGlzLnJlZnJlc2hFcXVhdGlvbkxlZGdlcigpO1xuXG4gICAgdGhpcy5idWlsZGVyQ29udGFpbmVyLnNldFBvc2l0aW9uKGxlZGdlckN4LCBmaXJzdFJvd1kgKyA0ICogcm93U3BhY2luZyArIChMLmNvbXBhY3QgPyA2IDogMTgpKTtcbiAgICB0aGlzLnJlZnJlc2hFcXVhdGlvbkJ1aWxkZXIoKTtcblxuICAgIC8vIDguIEhvcm9sb2dpc3QgcG9ydHJhaXQgKyBoaW50IGJ1YmJsZSAoYm90dG9tLWxlZnQgb2YgYm9hcmQgaW4gUGhhc2UgMiwgb3IgdW5kZXIgbGVkZ2VyIGluIFBoYXNlIDEpXG4gICAgY29uc3QgaGludEggPSBMLmNvbXBhY3QgPyAzNiA6IDU2O1xuICAgIGNvbnN0IGhpbnRXID0gTWF0aC5taW4oTC5ib2FyZFcgKiAwLjQ0LCA0MzApO1xuICAgIGNvbnN0IGhpbnRYID0gTC5jb21wYWN0ID8gMTggOiAyODtcbiAgICBjb25zdCBoaW50WSA9IEwuYm9hcmRIIC0gaGludEggLyAyIC0gKEwuY29tcGFjdCA/IDEwIDogMTYpO1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICd0cmlhZCcpIHtcbiAgICAgIC8vIFBsYWNlIGhpbnQgYnViYmxlIG5pY2VseSB1bmRlciBsZWRnZXIgb24gcmlnaHQgc28gYm90dG9tIHRyYXkgaGFzIGZ1bGwgd2lkdGhcbiAgICAgIGNvbnN0IHJ4ID0gTC5sZWRnZXJYICsgMTA7XG4gICAgICBjb25zdCBydyA9IEwubGVkZ2VyVyAtIDIwO1xuICAgICAgY29uc3QgcnkgPSBmaXJzdFJvd1kgKyA0ICogcm93U3BhY2luZyArIChMLmNvbXBhY3QgPyA0IDogMTYpO1xuICAgICAgdGhpcy5wb3NpdGlvbkhvcm9sb2dpc3RIaW50KHJ4LCByeSwgcncsIGhpbnRIKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wb3NpdGlvbkhvcm9sb2dpc3RIaW50KGhpbnRYLCBoaW50WSwgaGludFcsIGhpbnRIKTtcbiAgICB9XG5cbiAgICAvLyA5LiBOdW1iZXJlZCBnZWFyIHRyYXkgYWNyb3NzIHRoZSBib3R0b21cbiAgICBjb25zdCB0cmF5Q291bnQgPSB0aGlzLnRyYXlUb2tlbnMubGVuZ3RoO1xuICAgIGNvbnN0IHRyYXlTcGFuID0gTWF0aC5taW4oTC5ib2FyZFcgKiAwLjcyLCB0cmF5Q291bnQgKiAoTC50cmF5R2VhclNpemUgKyAyNCkpO1xuICAgIGNvbnN0IHRyYXlTdGFydFggPSBMLmJvYXJkVyAvIDIgLSB0cmF5U3BhbiAvIDIgKyB0cmF5U3BhbiAvICh0cmF5Q291bnQgKiAyKTtcbiAgICBjb25zdCB0cmF5U3RlcCA9IHRyYXlTcGFuIC8gTWF0aC5tYXgoMSwgdHJheUNvdW50KTtcbiAgICBjb25zdCB0cmF5U2NhbGUgPSBMLnRyYXlHZWFyU2l6ZSAvIDI1NjtcblxuICAgIHRoaXMudHJheVRva2Vucy5mb3JFYWNoKCh0b2ssIGlkeCkgPT4ge1xuICAgICAgdG9rLmhvbWVYID0gdHJheVN0YXJ0WCArIGlkeCAqIHRyYXlTdGVwO1xuICAgICAgdG9rLmhvbWVZID0gTC50cmF5WTtcbiAgICAgIGlmICghdG9rLmRyYWdnaW5nKSB7XG4gICAgICAgIHRvay5jb250YWluZXIuc2V0UG9zaXRpb24odG9rLmhvbWVYLCB0b2suaG9tZVkpO1xuICAgICAgfVxuICAgICAgdG9rLmdlYXJTcHJpdGUuc2V0U2NhbGUodHJheVNjYWxlKTtcbiAgICAgIHRvay5nbG93Q2lyY2xlLnNldFJhZGl1cyhMLnRyYXlHZWFyU2l6ZSAqIDAuNTQpO1xuICAgICAgdG9rLm51bWJlclRleHQuc2V0Rm9udFNpemUoTC5jb21wYWN0ID8gMjEgOiAyOCk7XG4gICAgICB0b2suY29udGFpbmVyLnNldFNpemUoTWF0aC5tYXgoNTQsIEwudHJheUdlYXJTaXplKSwgTWF0aC5tYXgoNTQsIEwudHJheUdlYXJTaXplKSk7XG4gICAgICB0b2suY29udGFpbmVyLnNldFZpc2libGUodGhpcy5waGFzZSA9PT0gJ3RyaWFkJyAmJiAhdG9rLnVzZWQpO1xuICAgIH0pO1xuXG4gICAgLy8gMTAuIFRvcCBIVUQgYmFyXG4gICAgdGhpcy5odWRCZy5jbGVhcigpO1xuICAgIHRoaXMuaHVkQmcuZmlsbFN0eWxlKDB4MmQxYjBkLCAwLjk0KTtcbiAgICB0aGlzLmh1ZEJnLmZpbGxSZWN0KDAsIDAsIEwudywgTC5odWRIKTtcbiAgICB0aGlzLmh1ZEJnLmxpbmVTdHlsZSgyLCAweGM3OTk0OCwgMC45KTtcbiAgICB0aGlzLmh1ZEJnLmxpbmVCZXR3ZWVuKDAsIEwuaHVkSCwgTC53LCBMLmh1ZEgpO1xuXG4gICAgY29uc3QgaHVkTWlkWSA9IEwuaHVkSCAvIDI7XG4gICAgY29uc3QgbGVmdFNhZmUgPSBMLmNvbXBhY3QgPyA1NCA6IDIyOyAvLyBrZWVwIGNsZWFyIG9mIG1vYmlsZSBob3N0IHRvcC1sZWZ0IGJ1dHRvblxuICAgIHRoaXMuaHVkTGV2ZWxUZXh0LnNldFBvc2l0aW9uKGxlZnRTYWZlLCBodWRNaWRZKS5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAxNCA6IDE4KTtcbiAgICB0aGlzLmh1ZFNjb3JlVGV4dC5zZXRQb3NpdGlvbihMLncgKiAwLjUyLCBodWRNaWRZKS5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAxNCA6IDE4KTtcbiAgICB0aGlzLmh1ZE11bHRUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oTC53ICogMC41MiArIChMLmNvbXBhY3QgPyA1MiA6IDY4KSwgaHVkTWlkWSlcbiAgICAgIC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAxMyA6IDE2KTtcblxuICAgIC8vIE9ybmFtZW50IG1pbmkgc2hlbGYgYmFja2luZyBwaWxsICsgaWNvbnNcbiAgICBjb25zdCBvcm5JY29uU2NhbGUgPSBMLmNvbXBhY3QgPyAwLjA2OCA6IDAuMDg4O1xuICAgIGNvbnN0IG9yblN0ZXAgPSBMLmNvbXBhY3QgPyAyNiA6IDM0O1xuICAgIGNvbnN0IG9yblN0YXJ0WCA9IEwudyAtIChMLmNvbXBhY3QgPyAyNDggOiAzMTApO1xuICAgIGNvbnN0IHBpbGxXID0gb3JuU3RlcCAqIDQgKyAzNDtcbiAgICBjb25zdCBwaWxsSCA9IEwuY29tcGFjdCA/IDMwIDogMzY7XG4gICAgdGhpcy5odWRCZy5maWxsU3R5bGUoMHg0YTMwMTksIDAuOSk7XG4gICAgdGhpcy5odWRCZy5maWxsUm91bmRlZFJlY3Qob3JuU3RhcnRYIC0gMTgsIGh1ZE1pZFkgLSBwaWxsSCAvIDIsIHBpbGxXLCBwaWxsSCwgOSk7XG4gICAgdGhpcy5odWRCZy5saW5lU3R5bGUoMS41LCAweGM4OWI0YiwgMC44NSk7XG4gICAgdGhpcy5odWRCZy5zdHJva2VSb3VuZGVkUmVjdChvcm5TdGFydFggLSAxOCwgaHVkTWlkWSAtIHBpbGxIIC8gMiwgcGlsbFcsIHBpbGxILCA5KTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICB0aGlzLmh1ZE9ybmFtZW50SWNvbnNbaV0uc2V0UG9zaXRpb24ob3JuU3RhcnRYICsgaSAqIG9yblN0ZXAsIGh1ZE1pZFkgLSAxKS5zZXRTY2FsZShvcm5JY29uU2NhbGUpO1xuICAgIH1cbiAgICB0aGlzLmh1ZE9ybmFtZW50VGV4dFxuICAgICAgLnNldFBvc2l0aW9uKG9yblN0YXJ0WCArIDQgKiBvcm5TdGVwIC0gNCwgaHVkTWlkWSlcbiAgICAgIC5zZXRGb250U2l6ZShMLmNvbXBhY3QgPyAxNCA6IDE3KTtcblxuICAgIHRoaXMubXV0ZUJ0bkNvbnRhaW5lci5zZXRQb3NpdGlvbihMLncgLSAoTC5jb21wYWN0ID8gODQgOiA5NiksIGh1ZE1pZFkpO1xuICAgIHRoaXMuaGVscEJ0bkNvbnRhaW5lci5zZXRQb3NpdGlvbihMLncgLSAoTC5jb21wYWN0ID8gMjYgOiAzMiksIGh1ZE1pZFkpO1xuXG4gICAgLy8gMTEuIENlbnRlciBvdmVybGF5cyAmIHJlZHJhdyBwYXJjaG1lbnQgbW9kYWwgY2FyZHNcbiAgICB0aGlzLmxheW91dE1vZGFsKHRoaXMudGl0bGVPdmVybGF5LCBNYXRoLm1pbihMLncgLSAzMiwgNjIwKSwgTWF0aC5taW4oTC5oIC0gMzIsIDMwMCkpO1xuICAgIHRoaXMubGF5b3V0TW9kYWwodGhpcy5zb2x2ZWRPdmVybGF5LCBNYXRoLm1pbihMLncgLSAzMiwgNDYwKSwgTWF0aC5taW4oTC5oIC0gMzIsIDMyMCkpO1xuICAgIHRoaXMubGF5b3V0TW9kYWwodGhpcy5nYW1lb3Zlck92ZXJsYXksIE1hdGgubWluKEwudyAtIDMyLCA1MDApLCBNYXRoLm1pbihMLmggLSAzMiwgMjkwKSk7XG4gICAgdGhpcy5sYXlvdXRNb2RhbCh0aGlzLmhlbHBPdmVybGF5LCBNYXRoLm1pbihMLncgLSAzMiwgNTQwKSwgTWF0aC5taW4oTC5oIC0gMzIsIDI4MCkpO1xuXG4gICAgdGhpcy5yZWZyZXNoTW91bnRTbG90cygpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBwb3NpdGlvbkhvcm9sb2dpc3RIaW50KHg6IG51bWJlciwgeTogbnVtYmVyLCB3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuaGludEJ1YmJsZUJnLmNsZWFyKCk7XG4gICAgY29uc3QgYmdGaWxsID1cbiAgICAgIHRoaXMuaGludFRvbmUgPT09ICdnb29kJyA/IDB4ZGZmMGQ4IDogdGhpcy5oaW50VG9uZSA9PT0gJ3dhcm4nID8gMHhmOGRjZDIgOiAweGY5ZWRkNDtcbiAgICBjb25zdCBzdHJva2UgPVxuICAgICAgdGhpcy5oaW50VG9uZSA9PT0gJ2dvb2QnID8gMHgzYjhhNTIgOiB0aGlzLmhpbnRUb25lID09PSAnd2FybicgPyAweGI1MzQxYyA6IDB4Yjg4YjQ4O1xuICAgIHRoaXMuaGludEJ1YmJsZUJnLmZpbGxTdHlsZShiZ0ZpbGwsIDAuOTYpO1xuICAgIHRoaXMuaGludEJ1YmJsZUJnLmZpbGxSb3VuZGVkUmVjdCh4LCB5IC0gaCAvIDIsIHcsIGgsIDEwKTtcbiAgICB0aGlzLmhpbnRCdWJibGVCZy5saW5lU3R5bGUoMiwgc3Ryb2tlLCAxKTtcbiAgICB0aGlzLmhpbnRCdWJibGVCZy5zdHJva2VSb3VuZGVkUmVjdCh4LCB5IC0gaCAvIDIsIHcsIGgsIDEwKTtcblxuICAgIGNvbnN0IGF2YXRhclNpemUgPSBoICogMC45MjtcbiAgICB0aGlzLmhvcm9sb2dpc3RTcHJpdGUuc2V0UG9zaXRpb24oeCArIGF2YXRhclNpemUgKiAwLjU2LCB5KS5zZXRTY2FsZShhdmF0YXJTaXplIC8gMjU2KTtcbiAgICB0aGlzLmhpbnRCdWJibGVUZXh0XG4gICAgICAuc2V0UG9zaXRpb24oeCArIGF2YXRhclNpemUgKyAxMCwgeSlcbiAgICAgIC5zZXRGb250U2l6ZSh0aGlzLkwuY29tcGFjdCA/IDEyIDogMTQpXG4gICAgICAuc2V0V29yZFdyYXBXaWR0aChNYXRoLm1heCgxMjAsIHcgLSBhdmF0YXJTaXplIC0gMjApKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0TW9kYWwob3ZlcmxheTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciwgY3c6IG51bWJlciwgY2g6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGJhY2tkcm9wID0gb3ZlcmxheS5nZXRCeU5hbWUoJ2JhY2tkcm9wJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZSB8IG51bGw7XG4gICAgY29uc3QgY2FyZCA9IG92ZXJsYXkuZ2V0QnlOYW1lKCdjYXJkJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB8IG51bGw7XG4gICAgaWYgKGJhY2tkcm9wKSB7XG4gICAgICBiYWNrZHJvcC5zZXRQb3NpdGlvbih0aGlzLkwudyAvIDIsIHRoaXMuTC5oIC8gMikuc2V0U2l6ZSh0aGlzLkwudywgdGhpcy5MLmgpO1xuICAgIH1cbiAgICBpZiAoY2FyZCkge1xuICAgICAgY2FyZC5zZXRQb3NpdGlvbih0aGlzLkwudyAvIDIsIHRoaXMuTC5oIC8gMik7XG4gICAgICBjb25zdCBzY2FsZUZpdCA9IE1hdGgubWluKDEsIGN3IC8gNTgwLCBjaCAvIDI5MCk7XG4gICAgICBjYXJkLnNldFNjYWxlKHRoaXMuTC5jb21wYWN0ID8gTWF0aC5tYXgoMC43Niwgc2NhbGVGaXQpIDogMSk7XG4gICAgICBjb25zdCBjYXJkQmcgPSBjYXJkLmdldEJ5TmFtZSgnY2FyZEJnJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzIHwgbnVsbDtcbiAgICAgIGlmIChjYXJkQmcpIHtcbiAgICAgICAgY29uc3QgYncgPSA1ODA7XG4gICAgICAgIGNvbnN0IGJoID0gMjkwO1xuICAgICAgICBjYXJkQmcuY2xlYXIoKTtcbiAgICAgICAgY2FyZEJnLmZpbGxTdHlsZSgweDFlMTEwNywgMC41NSk7XG4gICAgICAgIGNhcmRCZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiArIDUsIC1iaCAvIDIgKyA3LCBidywgYmgsIDIwKTtcbiAgICAgICAgY2FyZEJnLmZpbGxTdHlsZSgweDhlNjMyZCwgMSk7XG4gICAgICAgIGNhcmRCZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCAxOCk7XG4gICAgICAgIGNhcmRCZy5saW5lU3R5bGUoMywgMHhlOGM1NzQsIDEpO1xuICAgICAgICBjYXJkQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCAxOCk7XG4gICAgICAgIGNhcmRCZy5maWxsU3R5bGUoMHhmNmU2YzUsIDEpO1xuICAgICAgICBjYXJkQmcuZmlsbFJvdW5kZWRSZWN0KC1idyAvIDIgKyAxMiwgLWJoIC8gMiArIDEyLCBidyAtIDI0LCBiaCAtIDI0LCAxMik7XG4gICAgICAgIGNhcmRCZy5saW5lU3R5bGUoMS41LCAweGI4OTA1MiwgMC44NSk7XG4gICAgICAgIGNhcmRCZy5zdHJva2VSb3VuZGVkUmVjdCgtYncgLyAyICsgMTgsIC1iaCAvIDIgKyAxOCwgYncgLSAzNiwgYmggLSAzNiwgOSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pc1BhdXNlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgZGVsdGEgLyAxMDAwKTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zaW1UaW1lICs9IGR0O1xuXG4gICAgLy8gU21vb3RobHkgZGVjYXkgZnJpY3Rpb24gc2xvd2Rvd24gJiBjb2cgc3BlZWQgYm9vc3RcbiAgICBpZiAodGhpcy5mcmljdGlvblNsb3dkb3duID4gMCkge1xuICAgICAgdGhpcy5mcmljdGlvblNsb3dkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5mcmljdGlvblNsb3dkb3duIC0gZHQgKiAxLjIpO1xuICAgIH1cbiAgICBjb25zdCB0YXJnZXRCb29zdCA9IDEuMCArICh0aGlzLm11bHRpcGxpZXIgLSAxLjApICogMC43NTtcbiAgICB0aGlzLmNvZ1NwZWVkQm9vc3QgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5jb2dTcGVlZEJvb3N0LCB0YXJnZXRCb29zdCwgZHQgKiAxLjUpO1xuICAgIGNvbnN0IGVmZmVjdGl2ZVNwZWVkID0gdGhpcy5jb2dTcGVlZEJvb3N0ICogKHRoaXMuZnJpY3Rpb25TbG93ZG93biA+IDAgPyAwLjI1IDogMS4wKTtcblxuICAgIC8vIDEuIFJvdGF0ZSBkZWNvcmF0aXZlIGFtYmllbnQgY29nc1xuICAgIGZvciAoY29uc3QgYyBvZiB0aGlzLmFtYmllbnRDb2dzKSB7XG4gICAgICBjLnNwcml0ZS5yb3RhdGlvbiArPSBjLnNwZWVkICogZWZmZWN0aXZlU3BlZWQgKiBkdDtcbiAgICB9XG5cbiAgICAvLyAyLiBSb3RhdGUgdGl0bGUgZ2VhciBkZWNvIGlmIHZpc2libGVcbiAgICBpZiAodGhpcy50aXRsZU92ZXJsYXkudmlzaWJsZSkge1xuICAgICAgY29uc3QgY2FyZCA9IHRoaXMudGl0bGVPdmVybGF5LmdldEJ5TmFtZSgnY2FyZCcpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gICAgICBjb25zdCBnZCA9IGNhcmQ/LmdldEJ5TmFtZSgnZ2VhckRlY28nKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2UgfCBudWxsO1xuICAgICAgaWYgKGdkKSBnZC5yb3RhdGlvbiArPSAwLjQ1ICogZHQ7XG4gICAgfVxuXG4gICAgLy8gMy4gUm90YXRlIG1vdW50ZWQgdHJpYWQgZ2VhcnMgd2hlbiB2YWxpZCFcbiAgICBjb25zdCBnZWFyc1R1cm5pbmcgPSB0aGlzLnBoYXNlID09PSAnZXF1YXRpb25zJyB8fCB0aGlzLnBoYXNlID09PSAnc29sdmVkJztcbiAgICBpZiAoZ2VhcnNUdXJuaW5nICYmICF0aGlzLnRyaWFkSmFtbWVkKSB7XG4gICAgICBjb25zdCBkaXIgPSB0aGlzLmFjdGl2ZU9wZXJhdG9yID09PSAnKycgPyAxIDogLTE7XG4gICAgICBjb25zdCBzcGQgPSAwLjg1ICogZWZmZWN0aXZlU3BlZWQgKiBkaXI7XG4gICAgICB0aGlzLm1vdW50U2xvdHMud2hvbGUuZ2VhclNwcml0ZS5yb3RhdGlvbiArPSBzcGQgKiBkdDtcbiAgICAgIHRoaXMubW91bnRTbG90cy5sZWZ0LmdlYXJTcHJpdGUucm90YXRpb24gLT0gc3BkICogMS4wOCAqIGR0O1xuICAgICAgdGhpcy5tb3VudFNsb3RzLnJpZ2h0LmdlYXJTcHJpdGUucm90YXRpb24gLT0gc3BkICogMS4wOCAqIGR0O1xuICAgICAgdGhpcy5iZWx0T2Zmc2V0ID0gKHRoaXMuYmVsdE9mZnNldCArIGR0ICogNDIgKiBlZmZlY3RpdmVTcGVlZCkgJSAyNDtcbiAgICB9XG5cbiAgICAvLyA0LiBCbHVlcHJpbnQgc2hha2Ugb24gZnJpY3Rpb25cbiAgICBpZiAodGhpcy5zaGFrZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5zaGFrZVRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zaGFrZVRpbWVyIC0gZHQpO1xuICAgICAgY29uc3QgbWFnID0gKHRoaXMuc2hha2VUaW1lciAvIDAuNDIpICogdGhpcy5zaGFrZUludGVuc2l0eTtcbiAgICAgIHRoaXMuYmx1ZXByaW50Q29udGFpbmVyLnNldFBvc2l0aW9uKFxuICAgICAgICB0aGlzLmJsdWVwcmludEJhc2VYICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBtYWcsXG4gICAgICAgIHRoaXMuYmx1ZXByaW50QmFzZVkgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIG1hZyAqIDAuNixcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYmx1ZXByaW50Q29udGFpbmVyLnNldFBvc2l0aW9uKHRoaXMuYmx1ZXByaW50QmFzZVgsIHRoaXMuYmx1ZXByaW50QmFzZVkpO1xuICAgIH1cblxuICAgIC8vIDUuIFRvd2VyIGJlbGwgcGVuZHVsdW0gcGh5c2ljc1xuICAgIGNvbnN0IHNwcmluZ0sgPSAyMjtcbiAgICBjb25zdCBkYW1waW5nID0gMi42O1xuICAgIGNvbnN0IGFjY2VsID0gLXNwcmluZ0sgKiB0aGlzLmJlbGxTd2luZ0FuZ2xlIC0gZGFtcGluZyAqIHRoaXMuYmVsbFN3aW5nVmVsO1xuICAgIHRoaXMuYmVsbFN3aW5nVmVsICs9IGFjY2VsICogZHQ7XG4gICAgdGhpcy5iZWxsU3dpbmdBbmdsZSArPSB0aGlzLmJlbGxTd2luZ1ZlbCAqIGR0O1xuICAgIC8vIFN1YnRsZSBhbWJpZW50IHN3YXlcbiAgICBjb25zdCBpZGxlU3dheSA9IE1hdGguc2luKHRoaXMuc2ltVGltZSAqIDEuNCkgKiAwLjAyNTtcbiAgICB0aGlzLmJlbGxTcHJpdGUucm90YXRpb24gPSB0aGlzLmJlbGxTd2luZ0FuZ2xlICsgaWRsZVN3YXk7XG5cbiAgICAvLyA2LiBSZWRyYXcgdHJpYW5ndWxhciBkcml2ZSBiZWx0c1xuICAgIHRoaXMuZHJhd0RyaXZlQmVsdHMoZ2VhcnNUdXJuaW5nKTtcblxuICAgIC8vIDcuIFVwZGF0ZSAmIHJlbmRlciBzcGFya3MgKyBiZWxsIHNvdW5kIHJpbmdzXG4gICAgdGhpcy51cGRhdGVBbmREcmF3RngoZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RHJpdmVCZWx0cyhhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5iZWx0R2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IHcgPSB0aGlzLm1vdW50U2xvdHMud2hvbGU7XG4gICAgY29uc3QgbCA9IHRoaXMubW91bnRTbG90cy5sZWZ0O1xuICAgIGNvbnN0IHIgPSB0aGlzLm1vdW50U2xvdHMucmlnaHQ7XG5cbiAgICAvLyBCYXNlIGxlYXRoZXIvYnJhc3MgdHJpYW5ndWxhciBmcmFtZSB0cmFja3NcbiAgICBjb25zdCBiZWx0Q29sb3IgPSB0aGlzLnRyaWFkSmFtbWVkXG4gICAgICA/IDB4YjUzNDFjXG4gICAgICA6IGFjdGl2ZVxuICAgICAgICA/IHRoaXMuYWN0aXZlT3BlcmF0b3IgPT09ICcrJ1xuICAgICAgICAgID8gMHgyYjdhNGJcbiAgICAgICAgICA6IDB4YjI0ZTI0XG4gICAgICAgIDogMHg4ZTZiM2Q7XG5cbiAgICBnLmxpbmVTdHlsZSh0aGlzLkwuY29tcGFjdCA/IDggOiAxMSwgMHg0ZDMxMTYsIDAuNDUpO1xuICAgIGcubGluZUJldHdlZW4obC54LCBsLnksIHcueCwgdy55KTtcbiAgICBnLmxpbmVCZXR3ZWVuKHIueCwgci55LCB3LngsIHcueSk7XG4gICAgZy5saW5lQmV0d2VlbihsLngsIGwueSwgci54LCByLnkpO1xuXG4gICAgZy5saW5lU3R5bGUodGhpcy5MLmNvbXBhY3QgPyA0IDogNiwgYmVsdENvbG9yLCBhY3RpdmUgPyAwLjkyIDogMC42NSk7XG4gICAgZy5saW5lQmV0d2VlbihsLngsIGwueSwgdy54LCB3LnkpO1xuICAgIGcubGluZUJldHdlZW4oci54LCByLnksIHcueCwgdy55KTtcbiAgICBnLmxpbmVCZXR3ZWVuKGwueCwgbC55LCByLngsIHIueSk7XG5cbiAgICAvLyBBbmltYXRlZCBicmFzcyByaXZldHMgLyBiZWFkcyBhbG9uZyB0aGUgZHJpdmUgYmVsdHMgc2hvd2luZyBmbG93IGRpcmVjdGlvblxuICAgIGlmIChhY3RpdmUgJiYgIXRoaXMudHJpYWRKYW1tZWQpIHtcbiAgICAgIGNvbnN0IGVkZ2VzOiBbbnVtYmVyLCBudW1iZXIsIG51bWJlciwgbnVtYmVyXVtdID1cbiAgICAgICAgdGhpcy5hY3RpdmVPcGVyYXRvciA9PT0gJysnXG4gICAgICAgICAgPyBbXG4gICAgICAgICAgICAgIFtsLngsIGwueSwgdy54LCB3LnldLFxuICAgICAgICAgICAgICBbci54LCByLnksIHcueCwgdy55XSxcbiAgICAgICAgICAgIF1cbiAgICAgICAgICA6IFtcbiAgICAgICAgICAgICAgW3cueCwgdy55LCBsLngsIGwueV0sXG4gICAgICAgICAgICAgIFt3LngsIHcueSwgci54LCByLnldLFxuICAgICAgICAgICAgXTtcblxuICAgICAgZy5maWxsU3R5bGUoMHhmZmUxOGMsIDAuOTUpO1xuICAgICAgZm9yIChjb25zdCBbeDEsIHkxLCB4MiwgeTJdIG9mIGVkZ2VzKSB7XG4gICAgICAgIGNvbnN0IGxlbiA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oeDEsIHkxLCB4MiwgeTIpO1xuICAgICAgICBmb3IgKGxldCBkID0gdGhpcy5iZWx0T2Zmc2V0OyBkIDwgbGVuOyBkICs9IDI0KSB7XG4gICAgICAgICAgY29uc3QgdCA9IGQgLyBsZW47XG4gICAgICAgICAgY29uc3QgcHggPSBQaGFzZXIuTWF0aC5MaW5lYXIoeDEsIHgyLCB0KTtcbiAgICAgICAgICBjb25zdCBweSA9IFBoYXNlci5NYXRoLkxpbmVhcih5MSwgeTIsIHQpO1xuICAgICAgICAgIGcuZmlsbENpcmNsZShweCwgcHksIDMuMik7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBDZW50ZXIgZW1ibGVtIGluc2lkZSB0cmlhbmdsZSBzaG93aW5nIGN1cnJlbnQgb3BlcmF0b3JcbiAgICBjb25zdCBjeCA9ICh3LnggKyBsLnggKyByLngpIC8gMztcbiAgICBjb25zdCBjeSA9ICh3LnkgKyBsLnkgKyByLnkpIC8gMyArIDQ7XG4gICAgZy5maWxsU3R5bGUoMHhmOGViZDAsIDAuOTIpO1xuICAgIGcuZmlsbENpcmNsZShjeCwgY3ksIHRoaXMuTC5jb21wYWN0ID8gMTUgOiAxOSk7XG4gICAgZy5saW5lU3R5bGUoMiwgYmVsdENvbG9yLCAxKTtcbiAgICBnLnN0cm9rZUNpcmNsZShjeCwgY3ksIHRoaXMuTC5jb21wYWN0ID8gMTUgOiAxOSk7XG5cbiAgICAvLyBEcmF3ICsgb3IgLSBpbnNpZGUgY2VudGVyIGVtYmxlbVxuICAgIGcubGluZVN0eWxlKDMsIGJlbHRDb2xvciwgMSk7XG4gICAgZy5saW5lQmV0d2VlbihjeCAtIDcsIGN5LCBjeCArIDcsIGN5KTtcbiAgICBpZiAoIWFjdGl2ZSB8fCB0aGlzLmFjdGl2ZU9wZXJhdG9yID09PSAnKycpIHtcbiAgICAgIGcubGluZUJldHdlZW4oY3gsIGN5IC0gNywgY3gsIGN5ICsgNyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBbmREcmF3RngoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmZ4R3JhcGhpY3M7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgLy8gVXBkYXRlICYgZHJhdyBzcGFya3NcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zcGFya3MubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnNwYXJrc1tpXTtcbiAgICAgIHMubGlmZSAtPSBkdDtcbiAgICAgIGlmIChzLmxpZmUgPD0gMCkge1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcy52eSArPSAzMjAgKiBkdDtcbiAgICAgIHMueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLnkgKz0gcy52eSAqIGR0O1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCBzLmxpZmUgLyBzLm1heExpZmUpO1xuICAgICAgZy5maWxsU3R5bGUocy5jb2xvciwgYWxwaGEpO1xuICAgICAgZy5maWxsQ2lyY2xlKHMueCwgcy55LCBzLnNpemUgKiBhbHBoYSArIDEpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSAmIGRyYXcgZ29sZGVuIGJlbGwgc291bmQgcmluZ3NcbiAgICBmb3IgKGxldCBpID0gdGhpcy5zb3VuZFJpbmdzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCByaW5nID0gdGhpcy5zb3VuZFJpbmdzW2ldO1xuICAgICAgcmluZy5yYWRpdXMgKz0gMTYwICogZHQ7XG4gICAgICByaW5nLmFscGhhIC09IDEuMDUgKiBkdDtcbiAgICAgIGlmIChyaW5nLmFscGhhIDw9IDAgfHwgcmluZy5yYWRpdXMgPj0gcmluZy5tYXhSYWRpdXMpIHtcbiAgICAgICAgdGhpcy5zb3VuZFJpbmdzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBnLmxpbmVTdHlsZSgzLCAweGY3ZDM2ZiwgcmluZy5hbHBoYSk7XG4gICAgICBnLnN0cm9rZUNpcmNsZShyaW5nLngsIHJpbmcueSwgcmluZy5yYWRpdXMpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBnZXRQdWJsaWNTdGF0ZSgpOiBHYW1lUHVibGljU3RhdGUge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgcGhhc2U6IHRoaXMucGhhc2UsXG4gICAgICBsZXZlbEluZGV4OiB0aGlzLmxldmVsSW5kZXgsXG4gICAgICBsZXZlbENvdW50OiBQVVpaTEVfTEVWRUxTLmxlbmd0aCxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICAgIG11bHRpcGxpZXI6IHRoaXMubXVsdGlwbGllcixcbiAgICAgIGxpdmVzOiAzLFxuICAgICAgb3JuYW1lbnRzQ291bnQ6IHRoaXMub3JuYW1lbnRzRWFybmVkLmxlbmd0aCxcbiAgICAgIHRyaWFkOiB7IC4uLnRoaXMudHJpYWQgfSxcbiAgICAgIGFjdGl2ZU9wZXJhdG9yOiB0aGlzLmFjdGl2ZU9wZXJhdG9yLFxuICAgICAgc29sdmVkRXF1YXRpb25zOiBBcnJheS5mcm9tKHRoaXMuc29sdmVkRXF1YXRpb25LZXlzKSxcbiAgICAgIGJ1aWxkZXJOdW1iZXJzOiBbLi4udGhpcy5idWlsZGVyTnVtYmVyc10sXG4gICAgICBmcmljdGlvbkNvdW50OiB0aGlzLmZyaWN0aW9uQ291bnQsXG4gICAgICBtdXRlZDogc291bmRNYW5hZ2VyLmlzTXV0ZWQoKSxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICBuYW1lOiAnQXBwcmVudGljZSBIb3JvbG9naXN0JyxcbiAgICAgICAgc2VsZWN0ZWRUcmF5SW5kZXg6IHRoaXMuc2VsZWN0ZWRUcmF5SW5kZXgsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCk6IEdhbWVQdWJsaWNTdGF0ZSB7XG4gICAgICAgIHJldHVybiBzZWxmLmdldFB1YmxpY1N0YXRlKCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IHN0ZXBEdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwU2ltdWxhdGlvbihzdGVwRHQpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgcGF1c2UoKTogdm9pZCB7XG4gICAgICAgIHNlbGYuaXNQYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5pc1BhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5zdGFydEdhbWUoKTtcbiAgICAgIH0sXG4gICAgICBwbGFjZUdlYXIocm9sZTogU2xvdFJvbGUsIHZhbHVlOiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5wbGFjZUdlYXIocm9sZSwgdmFsdWUpO1xuICAgICAgfSxcbiAgICAgIHNldE9wZXJhdG9yKG9wOiBEcml2ZU9wZXJhdG9yKTogdm9pZCB7XG4gICAgICAgIHNlbGYuc2V0T3BlcmF0b3Iob3ApO1xuICAgICAgfSxcbiAgICAgIHBpY2tFcXVhdGlvbk51bWJlcih2YWx1ZTogbnVtYmVyKTogdm9pZCB7XG4gICAgICAgIHNlbGYucGlja0VxdWF0aW9uTnVtYmVyKHZhbHVlKTtcbiAgICAgIH0sXG4gICAgICBuZXh0TGV2ZWwoKTogdm9pZCB7XG4gICAgICAgIHNlbGYubmV4dExldmVsKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBEcml2ZU9wZXJhdG9yLCBFcXVhdGlvbkRlZiwgUHV6emxlTGV2ZWwsIFRyaWFkU2xvdHMgfSBmcm9tICcuLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBPUk5BTUVOVF9OQU1FUyA9IFtcbiAgJ0JyYXNzIEFzdHJvbGFiZScsXG4gICdDb3BwZXIgSG91cmdsYXNzJyxcbiAgJ0Nsb2Nrd29yayBTb25nYmlyZCcsXG4gICdDZWxlc3RpYWwgUGVuZHVsdW0nLFxuXSBhcyBjb25zdDtcblxuZXhwb3J0IGNvbnN0IFBVWlpMRV9MRVZFTFM6IFB1enpsZUxldmVsW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICB0aXRsZTogJ01vcm5pbmcgQ2hpbWUnLFxuICAgIHRpZXI6ICdXaXRoaW4gMTAnLFxuICAgIHRhcmdldDogeyBhOiAyLCBiOiAzLCBjOiA1IH0sXG4gICAgdHJheTogWzIsIDUsIDgsIDMsIDldLFxuICAgIG9ybmFtZW50RnJhbWU6IDAsXG4gICAgb3JuYW1lbnROYW1lOiBPUk5BTUVOVF9OQU1FU1swXSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIHRpdGxlOiAnQ29wcGVyIFRyaW8nLFxuICAgIHRpZXI6ICdXaXRoaW4gMTAnLFxuICAgIHRhcmdldDogeyBhOiAzLCBiOiA0LCBjOiA3IH0sXG4gICAgdHJheTogWzcsIDMsIDksIDQsIDJdLFxuICAgIG9ybmFtZW50RnJhbWU6IDEsXG4gICAgb3JuYW1lbnROYW1lOiBPUk5BTUVOVF9OQU1FU1sxXSxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIHRpdGxlOiAnQmVsZnJ5IEJlYXQnLFxuICAgIHRpZXI6ICdXaXRoaW4gMTAnLFxuICAgIHRhcmdldDogeyBhOiAyLCBiOiA2LCBjOiA4IH0sXG4gICAgdHJheTogWzYsIDksIDIsIDUsIDhdLFxuICAgIG9ybmFtZW50RnJhbWU6IDIsXG4gICAgb3JuYW1lbnROYW1lOiBPUk5BTUVOVF9OQU1FU1syXSxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIHRpdGxlOiAnU3VubGl0IEdlYXJzJyxcbiAgICB0aWVyOiAnV2l0aGluIDEwJyxcbiAgICB0YXJnZXQ6IHsgYTogNCwgYjogNSwgYzogOSB9LFxuICAgIHRyYXk6IFs0LCA3LCA5LCAyLCA1XSxcbiAgICBvcm5hbWVudEZyYW1lOiAzLFxuICAgIG9ybmFtZW50TmFtZTogT1JOQU1FTlRfTkFNRVNbM10sXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICB0aXRsZTogJ1Rlbi1Ub2xsIEJlbGwnLFxuICAgIHRpZXI6ICdXaXRoaW4gMTAnLFxuICAgIHRhcmdldDogeyBhOiAzLCBiOiA3LCBjOiAxMCB9LFxuICAgIHRyYXk6IFsxMCwgNCwgMywgOCwgN10sXG4gICAgb3JuYW1lbnRGcmFtZTogMCxcbiAgICBvcm5hbWVudE5hbWU6IE9STkFNRU5UX05BTUVTWzBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDYsXG4gICAgdGl0bGU6ICdFbGV2ZW4gT1x1MjAxOUNsb2NrJyxcbiAgICB0aWVyOiAnV2l0aGluIDIwJyxcbiAgICB0YXJnZXQ6IHsgYTogNSwgYjogNiwgYzogMTEgfSxcbiAgICB0cmF5OiBbNiwgMTEsIDQsIDUsIDEzXSxcbiAgICBvcm5hbWVudEZyYW1lOiAxLFxuICAgIG9ybmFtZW50TmFtZTogT1JOQU1FTlRfTkFNRVNbMV0sXG4gIH0sXG4gIHtcbiAgICBpZDogNyxcbiAgICB0aXRsZTogJ05vb24gSGFybW9ueScsXG4gICAgdGllcjogJ1dpdGhpbiAyMCcsXG4gICAgdGFyZ2V0OiB7IGE6IDQsIGI6IDgsIGM6IDEyIH0sXG4gICAgdHJheTogWzEyLCA1LCA4LCAxNSwgNF0sXG4gICAgb3JuYW1lbnRGcmFtZTogMixcbiAgICBvcm5hbWVudE5hbWU6IE9STkFNRU5UX05BTUVTWzJdLFxuICB9LFxuICB7XG4gICAgaWQ6IDgsXG4gICAgdGl0bGU6ICdCcmFzcyBCYWxhbmNlJyxcbiAgICB0aWVyOiAnV2l0aGluIDIwJyxcbiAgICB0YXJnZXQ6IHsgYTogNiwgYjogNywgYzogMTMgfSxcbiAgICB0cmF5OiBbNywgMTAsIDEzLCA2LCAxNl0sXG4gICAgb3JuYW1lbnRGcmFtZTogMyxcbiAgICBvcm5hbWVudE5hbWU6IE9STkFNRU5UX05BTUVTWzNdLFxuICB9LFxuICB7XG4gICAgaWQ6IDksXG4gICAgdGl0bGU6ICdUb3dlciBDYWRlbmNlJyxcbiAgICB0aWVyOiAnV2l0aGluIDIwJyxcbiAgICB0YXJnZXQ6IHsgYTogNSwgYjogOSwgYzogMTQgfSxcbiAgICB0cmF5OiBbOSwgMTQsIDcsIDUsIDE3XSxcbiAgICBvcm5hbWVudEZyYW1lOiAwLFxuICAgIG9ybmFtZW50TmFtZTogT1JOQU1FTlRfTkFNRVNbMF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMTAsXG4gICAgdGl0bGU6ICdHb2xkZW4gRXNjYXBlbWVudCcsXG4gICAgdGllcjogJ1dpdGhpbiAyMCcsXG4gICAgdGFyZ2V0OiB7IGE6IDcsIGI6IDgsIGM6IDE1IH0sXG4gICAgdHJheTogWzE1LCA2LCA4LCAxOCwgN10sXG4gICAgb3JuYW1lbnRGcmFtZTogMSxcbiAgICBvcm5hbWVudE5hbWU6IE9STkFNRU5UX05BTUVTWzFdLFxuICB9LFxuICB7XG4gICAgaWQ6IDExLFxuICAgIHRpdGxlOiAnQmVsZnJ5IENyZXNjZW5kbycsXG4gICAgdGllcjogJ1dpdGhpbiAyMCcsXG4gICAgdGFyZ2V0OiB7IGE6IDcsIGI6IDksIGM6IDE2IH0sXG4gICAgdHJheTogWzksIDEyLCAxNiwgNywgMTldLFxuICAgIG9ybmFtZW50RnJhbWU6IDIsXG4gICAgb3JuYW1lbnROYW1lOiBPUk5BTUVOVF9OQU1FU1syXSxcbiAgfSxcbiAge1xuICAgIGlkOiAxMixcbiAgICB0aXRsZTogJ0dyYW5kIENhcmlsbG9uJyxcbiAgICB0aWVyOiAnV2l0aGluIDIwJyxcbiAgICB0YXJnZXQ6IHsgYTogOCwgYjogMTEsIGM6IDE5IH0sXG4gICAgdHJheTogWzExLCA2LCAxOSwgOCwgMTVdLFxuICAgIG9ybmFtZW50RnJhbWU6IDMsXG4gICAgb3JuYW1lbnROYW1lOiBPUk5BTUVOVF9OQU1FU1szXSxcbiAgfSxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBtYWtlRXF1YXRpb25LZXkoXG4gIGxlZnQ6IG51bWJlcixcbiAgb3A6IERyaXZlT3BlcmF0b3IsXG4gIHJpZ2h0OiBudW1iZXIsXG4gIHJlc3VsdDogbnVtYmVyLFxuKTogc3RyaW5nIHtcbiAgcmV0dXJuIGAke2xlZnR9JHtvcH0ke3JpZ2h0fT0ke3Jlc3VsdH1gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0RXF1YXRpb25EaXNwbGF5KGVxOiBFcXVhdGlvbkRlZik6IHN0cmluZyB7XG4gIGNvbnN0IHN5bSA9IGVxLm9wID09PSAnLScgPyAnXHUyMjEyJyA6ICcrJztcbiAgcmV0dXJuIGAke2VxLmxlZnR9ICR7c3ltfSAke2VxLnJpZ2h0fSA9ICR7ZXEucmVzdWx0fWA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBpc1ZhbGlkVHJpYWQodHJpYWQ6IFRyaWFkU2xvdHMpOiBib29sZWFuIHtcbiAgaWYgKHRyaWFkLndob2xlID09PSBudWxsIHx8IHRyaWFkLmxlZnQgPT09IG51bGwgfHwgdHJpYWQucmlnaHQgPT09IG51bGwpIHtcbiAgICByZXR1cm4gZmFsc2U7XG4gIH1cbiAgaWYgKHRyaWFkLmxlZnQgPT09IHRyaWFkLnJpZ2h0KSB7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG4gIHJldHVybiB0cmlhZC5sZWZ0ICsgdHJpYWQucmlnaHQgPT09IHRyaWFkLndob2xlO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0RmFjdEZhbWlseUVxdWF0aW9ucyh0cmlhZDogVHJpYWRTbG90cyk6IEVxdWF0aW9uRGVmW10ge1xuICBpZiAodHJpYWQud2hvbGUgPT09IG51bGwgfHwgdHJpYWQubGVmdCA9PT0gbnVsbCB8fCB0cmlhZC5yaWdodCA9PT0gbnVsbCkge1xuICAgIHJldHVybiBbXTtcbiAgfVxuICBjb25zdCBhID0gTWF0aC5taW4odHJpYWQubGVmdCwgdHJpYWQucmlnaHQpO1xuICBjb25zdCBiID0gTWF0aC5tYXgodHJpYWQubGVmdCwgdHJpYWQucmlnaHQpO1xuICBjb25zdCBjID0gdHJpYWQud2hvbGU7XG4gIHJldHVybiBbXG4gICAgeyBvcDogJysnLCBsZWZ0OiBhLCByaWdodDogYiwgcmVzdWx0OiBjLCBrZXk6IG1ha2VFcXVhdGlvbktleShhLCAnKycsIGIsIGMpIH0sXG4gICAgeyBvcDogJysnLCBsZWZ0OiBiLCByaWdodDogYSwgcmVzdWx0OiBjLCBrZXk6IG1ha2VFcXVhdGlvbktleShiLCAnKycsIGEsIGMpIH0sXG4gICAgeyBvcDogJy0nLCBsZWZ0OiBjLCByaWdodDogYSwgcmVzdWx0OiBiLCBrZXk6IG1ha2VFcXVhdGlvbktleShjLCAnLScsIGEsIGIpIH0sXG4gICAgeyBvcDogJy0nLCBsZWZ0OiBjLCByaWdodDogYiwgcmVzdWx0OiBhLCBrZXk6IG1ha2VFcXVhdGlvbktleShjLCAnLScsIGIsIGEpIH0sXG4gIF07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBldmFsdWF0ZUVxdWF0aW9uQXR0ZW1wdChcbiAgbnVtczogbnVtYmVyW10sXG4gIG9wOiBEcml2ZU9wZXJhdG9yLFxuICBleHBlY3RlZDogRXF1YXRpb25EZWZbXSxcbiAgc29sdmVkS2V5czogU2V0PHN0cmluZz4sXG4pOiB7IHN0YXR1czogJ3ZhbGlkJyB8ICdkdXBsaWNhdGUnIHwgJ2ludmFsaWQnOyBtYXRjaGVkPzogRXF1YXRpb25EZWY7IGhpbnQ/OiBzdHJpbmcgfSB7XG4gIGlmIChudW1zLmxlbmd0aCAhPT0gMykge1xuICAgIHJldHVybiB7IHN0YXR1czogJ2ludmFsaWQnLCBoaW50OiAnVGFwIHRocmVlIGdlYXJzIHRvIGNvbXBsZXRlIHRoZSBlcXVhdGlvbi4nIH07XG4gIH1cbiAgY29uc3QgW24xLCBuMiwgbjNdID0gbnVtcztcbiAgY29uc3Qga2V5ID0gbWFrZUVxdWF0aW9uS2V5KG4xLCBvcCwgbjIsIG4zKTtcbiAgY29uc3QgbWF0Y2hlZCA9IGV4cGVjdGVkLmZpbmQoKGUpID0+IGUua2V5ID09PSBrZXkpO1xuICBpZiAobWF0Y2hlZCkge1xuICAgIGlmIChzb2x2ZWRLZXlzLmhhcyhtYXRjaGVkLmtleSkpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHN0YXR1czogJ2R1cGxpY2F0ZScsXG4gICAgICAgIG1hdGNoZWQsXG4gICAgICAgIGhpbnQ6XG4gICAgICAgICAgb3AgPT09ICcrJ1xuICAgICAgICAgICAgPyAnQWxyZWFkeSB1bmxvY2tlZCEgVHJ5IHN3YXBwaW5nIHRoZSB0d28gcGFydHMuJ1xuICAgICAgICAgICAgOiAnQWxyZWFkeSB1bmxvY2tlZCEgVHJ5IHN1YnRyYWN0aW5nIHRoZSBvdGhlciBwYXJ0LicsXG4gICAgICB9O1xuICAgIH1cbiAgICByZXR1cm4geyBzdGF0dXM6ICd2YWxpZCcsIG1hdGNoZWQgfTtcbiAgfVxuXG4gIC8vIFByb3ZpZGUgYSBnZW50bGUgR3JhZGUgMS8yIG1hdGggaGludFxuICBjb25zdCB3aG9sZSA9IGV4cGVjdGVkWzBdPy5yZXN1bHQgPz8gMDtcbiAgaWYgKG9wID09PSAnKycpIHtcbiAgICBpZiAobjEgKyBuMiA9PT0gbjMpIHtcbiAgICAgIHJldHVybiB7IHN0YXR1czogJ2ludmFsaWQnLCBoaW50OiAnVXNlIGVhY2ggZ2VhciBvbmNlIGluIHRoZSBlcXVhdGlvbiEnIH07XG4gICAgfVxuICAgIHJldHVybiB7XG4gICAgICBzdGF0dXM6ICdpbnZhbGlkJyxcbiAgICAgIGhpbnQ6IGBJbiBhZGRpdGlvbiwgdGhlIHR3byBQYXJ0cyBhZGQgdXAgdG8gdGhlIFdob2xlICgke3dob2xlfSkhYCxcbiAgICB9O1xuICB9IGVsc2Uge1xuICAgIGlmIChuMSAhPT0gd2hvbGUpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIHN0YXR1czogJ2ludmFsaWQnLFxuICAgICAgICBoaW50OiBgSW4gc3VidHJhY3Rpb24sIHN0YXJ0IHdpdGggdGhlIFdob2xlICgke3dob2xlfSkgZmlyc3QhYCxcbiAgICAgIH07XG4gICAgfVxuICAgIHJldHVybiB7XG4gICAgICBzdGF0dXM6ICdpbnZhbGlkJyxcbiAgICAgIGhpbnQ6IGBDaGVjayB5b3VyIHN1YnRyYWN0aW9uOiAke24xfSBcdTIyMTIgJHtuMn0gPSAke24xIC0gbjJ9LCBub3QgJHtuM30hYCxcbiAgICB9O1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQzREbkIsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG1CQUFPLEdBQUc7QUFBQSxVQUNaO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNKLENBQUM7QUFBQSxFQUNIO0FBRUEsV0FBUyxpQkFBb0IsS0FBYSxjQUFvQjtBQUM1RCxRQUFJO0FBQ0YsWUFBTSxNQUFNLFdBQVcsY0FBYyxRQUFRLEdBQUc7QUFDaEQsVUFBSSxRQUFRLFFBQVEsUUFBUSxPQUFXLFFBQU87QUFDOUMsYUFBTyxLQUFLLE1BQU0sR0FBRztBQUFBLElBQ3ZCLFFBQVE7QUFDTixhQUFPO0FBQUEsSUFDVDtBQUFBLEVBQ0Y7QUFFQSxXQUFTLGtCQUFrQixLQUFhLE9BQXNCO0FBQzVELFFBQUk7QUFDRixVQUFJLFVBQVUsUUFBVztBQUN2QixtQkFBVyxjQUFjLFdBQVcsR0FBRztBQUN2QztBQUFBLE1BQ0Y7QUFDQSxZQUFNLGFBQWEsS0FBSyxVQUFVLEtBQUs7QUFDdkMsVUFBSSxlQUFlLFFBQVc7QUFDNUIsbUJBQVcsY0FBYyxRQUFRLEtBQUssVUFBVTtBQUFBLE1BQ2xEO0FBQUEsSUFDRixRQUFRO0FBQUEsSUFFUjtBQUFBLEVBQ0Y7QUFNQSxpQkFBc0IsVUFBYSxLQUFhLGNBQTZCO0FBQzNFLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLEtBQUs7QUFDaEIsVUFBSTtBQUNGLGNBQU0sUUFBUSxNQUFNO0FBQUEsVUFBZ0I7QUFBQSxVQUFTLE1BQzNDLFFBQVEsSUFBTyxLQUFLLFlBQVk7QUFBQSxRQUNsQztBQUNBLGVBQU8sVUFBVSxRQUFRLFVBQVUsU0FBWSxlQUFlO0FBQUEsTUFDaEUsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0EsV0FBTyxpQkFBaUIsS0FBSyxZQUFZO0FBQUEsRUFDM0M7QUFNQSxpQkFBc0IsVUFBYSxLQUFhLE9BQXNCO0FBQ3BFLFVBQU0sVUFBVSxjQUFjLEdBQUc7QUFDakMsUUFBSSxTQUFTLEtBQUs7QUFDaEIsVUFBSTtBQUNGLGVBQU8sTUFBTSxnQkFBZ0IsU0FBUyxNQUFNLFFBQVEsSUFBSSxLQUFLLEtBQUssQ0FBQztBQUFBLE1BQ3JFLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUNBLHNCQUFrQixLQUFLLEtBQUs7QUFDNUIsV0FBTztBQUFBLEVBQ1Q7QUFvQkEsV0FBUyw2QkFDUCxNQUNBLFNBQ007QUFDTixRQUFJLFNBQVMsVUFBYSxTQUFTLEtBQU07QUFDekMsUUFBSSxRQUFRLEtBQUs7QUFDZix3QkFBa0IsUUFBUSxLQUFLLElBQUk7QUFBQSxJQUNyQyxXQUFXLE9BQU8sU0FBUyxZQUFZLENBQUMsTUFBTSxRQUFRLElBQUksR0FBRztBQUMzRCxpQkFBVyxDQUFDLEdBQUcsQ0FBQyxLQUFLLE9BQU8sUUFBUSxJQUErQixHQUFHO0FBQ3BFLFlBQUksTUFBTSxPQUFXLG1CQUFrQixHQUFHLENBQUM7QUFBQSxNQUM3QztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsaUJBQWUsc0JBQ2IsTUFDQSxTQUNlO0FBQ2YsUUFBSSxTQUFTLFVBQWEsU0FBUyxLQUFNO0FBQ3pDLFFBQUksUUFBUSxLQUFLO0FBQ2YsWUFBTSxVQUFVLFFBQVEsS0FBSyxJQUFJO0FBQUEsSUFDbkMsV0FBVyxPQUFPLFNBQVMsWUFBWSxDQUFDLE1BQU0sUUFBUSxJQUFJLEdBQUc7QUFDM0QsWUFBTSxRQUFRO0FBQUEsUUFDWixPQUFPLFFBQVEsSUFBK0IsRUFDM0MsT0FBTyxDQUFDLENBQUMsRUFBRSxDQUFDLE1BQU0sTUFBTSxNQUFTLEVBQ2pDLElBQUksQ0FBQyxDQUFDLEdBQUcsQ0FBQyxNQUFNLFVBQVUsR0FBRyxDQUFDLENBQUM7QUFBQSxNQUNwQztBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBT08sV0FBUyxpQkFDZCxVQUNBLFVBQTJCLENBQUMsR0FDaEI7QUFDWixVQUFNLFVBQVUsY0FBYyxHQUFHO0FBQ2pDLFFBQUksU0FBUyxjQUFjLENBQUMsaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ3pELGFBQU8sUUFBUSxXQUFXLE9BQU8sV0FBVztBQUMxQyxjQUFNLE9BQU8sTUFBTSxTQUFTLE1BQU07QUFDbEMsWUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsZ0JBQU0sc0JBQXNCLE1BQU0sT0FBTztBQUN6QyxpQkFBTztBQUFBLFFBQ1Q7QUFJQSxxQ0FBNkIsTUFBTSxPQUFPO0FBQzFDLGVBQU87QUFBQSxNQUNULEdBQUcsT0FBTztBQUFBLElBQ1o7QUFFQSxRQUFJLFdBQVc7QUFDZixVQUFNLE1BQU0sT0FBTyxXQUFtQjtBQUNwQyxVQUFJLFNBQVU7QUFDZCxVQUFJO0FBQ0YsY0FBTSxPQUFPLE1BQU0sU0FBUyxNQUFNO0FBQ2xDLGNBQU0sc0JBQXNCLE1BQU0sT0FBTztBQUFBLE1BQzNDLFNBQVMsT0FBTztBQUNkLGdCQUFRLE1BQU0sd0JBQXdCLEtBQUs7QUFBQSxNQUM3QztBQUFBLElBQ0Y7QUFFQSxVQUFNLFFBQVEsSUFBSSxnQkFBZ0I7QUFDbEMsVUFBTSxlQUFlLEVBQUMsUUFBUSxNQUFNLE9BQU07QUFDMUMsVUFBTSxNQUFPLFdBQXFDO0FBQ2xELFVBQU0sTUFBTyxXQUFpQztBQUM5QyxTQUFLO0FBQUEsTUFDSDtBQUFBLE1BQ0EsTUFBTTtBQUNKLFlBQUksS0FBSyxvQkFBb0IsU0FBVSxNQUFLLElBQUksa0JBQWtCO0FBQUEsTUFDcEU7QUFBQSxNQUNBO0FBQUEsSUFDRjtBQUNBLFNBQUssaUJBQWlCLFlBQVksTUFBTSxLQUFLLElBQUksVUFBVSxHQUFHLFlBQVk7QUFFMUUsVUFBTSxjQUFjLFFBQVEsY0FBYztBQUMxQyxRQUFJLFFBQStDO0FBQ25ELFFBQUksT0FBTyxTQUFTLFdBQVcsS0FBSyxjQUFjLEdBQUc7QUFDbkQsWUFBTSxZQUFZLEtBQUssSUFBSSxLQUFNLFdBQVc7QUFDNUMsY0FBUSxZQUFZLE1BQU0sS0FBSyxJQUFJLFVBQVUsR0FBRyxTQUFTO0FBQUEsSUFDM0Q7QUFFQSxXQUFPLE1BQU07QUFDWCxpQkFBVztBQUNYLFlBQU0sTUFBTTtBQUNaLFVBQUksVUFBVSxLQUFNLGVBQWMsS0FBSztBQUFBLElBQ3pDO0FBQUEsRUFDRjs7O0FDdk1BLFdBQVMsUUFBUSxHQUFtQjtBQUNsQyxXQUFPLE9BQU8sU0FBUyxDQUFDLElBQUksS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLEdBQUcsQ0FBQyxDQUFDLElBQUk7QUFBQSxFQUM1RDtBQUVBLGlCQUFlLGNBQWMsS0FBc0M7QUFDakUsVUFBTSxNQUFNLE1BQU0sVUFBMEIsS0FBSyxJQUFJO0FBQ3JELFdBQU8sT0FBTyxRQUFRLFlBQVksTUFBTTtBQUFBLEVBQzFDO0FBRUEsV0FBUyxlQUFlLEtBQWEsT0FBc0I7QUFDekQsU0FBSyxVQUFVLEtBQUssS0FBSztBQUFBLEVBQzNCO0FBR08sV0FBUyxZQUFZLFVBQXdCLENBQUMsR0FBaUI7QUFDcEUsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxZQUFZLFFBQVEsUUFBUSxhQUFhLEdBQUc7QUFDaEQsUUFBSSxRQUFRLFFBQVEsUUFBUSxTQUFTLEtBQUs7QUFDMUMsVUFBTSxpQkFBaUIsUUFBUTtBQUMvQixVQUFNLHFCQUFxQixLQUFLLElBQUksR0FBRyxRQUFRLHNCQUFzQixFQUFFO0FBQ3ZFLFVBQU0sTUFBTSxRQUFRLFFBQVEsTUFBTSxZQUFZLElBQUk7QUFFbEQsUUFBSSxNQUEyQjtBQUMvQixRQUFJLGFBQThCO0FBQ2xDLFFBQUksVUFBMkI7QUFDL0IsUUFBSSxVQUEyQjtBQUMvQixRQUFJLFdBQVc7QUFDZixRQUFJLG9CQUFvQjtBQUV4QixVQUFNLFdBQVcsb0JBQUksSUFBeUI7QUFDOUMsVUFBTSxVQUFVLG9CQUFJLElBQXlCO0FBQzdDLFVBQU0sZUFBZSxvQkFBSSxJQUEyQjtBQUNwRCxVQUFNLGlCQUFpQixvQkFBSSxJQUFZO0FBQ3ZDLFVBQU0saUJBQWlCLG9CQUFJLElBQXlDO0FBQ3BFLFVBQU0sWUFBWSxvQkFBSSxJQUFvQjtBQUUxQyxRQUFJLGFBSU87QUFDWCxRQUFJLGFBQXlEO0FBQzdELFFBQUksZ0JBQStCO0FBQ25DLFFBQUksZ0JBQWdCO0FBRXBCLFFBQUksZ0JBQWdCO0FBQ2xCLFdBQUssY0FBYyxjQUFjLEVBQUUsS0FBSyxDQUFDLFVBQVU7QUFDakQsWUFBSSxDQUFDLFlBQVksQ0FBQyxxQkFBcUIsVUFBVSxNQUFNO0FBQ3JELGtCQUFRO0FBQ1Isb0JBQVU7QUFBQSxRQUNaO0FBQUEsTUFDRixDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsWUFBa0I7QUFDekIsVUFBSSxXQUFZLFlBQVcsS0FBSyxRQUFRLFFBQVEsSUFBSTtBQUNwRCxVQUFJLFFBQVMsU0FBUSxLQUFLLFFBQVE7QUFDbEMsVUFBSSxRQUFTLFNBQVEsS0FBSyxRQUFRO0FBQUEsSUFDcEM7QUFFQSxhQUFTLGdCQUFxQztBQUM1QyxVQUFJLFNBQVUsUUFBTztBQUNyQixVQUFJLElBQUssUUFBTztBQUNoQixZQUFNLE9BQ0osUUFBUSxrQkFDUCxNQUFNO0FBQ0wsY0FBTSxXQUNKLFdBQVcsZ0JBQ1YsV0FDRTtBQUNMLFlBQUksQ0FBQyxTQUFVLE9BQU0sSUFBSSxNQUFNLDBCQUEwQjtBQUN6RCxlQUFPLElBQUksU0FBUztBQUFBLE1BQ3RCO0FBQ0YsVUFBSTtBQUNGLGNBQU0sS0FBSztBQUNYLHFCQUFhLElBQUksV0FBVztBQUM1QixrQkFBVSxJQUFJLFdBQVc7QUFDekIsa0JBQVUsSUFBSSxXQUFXO0FBQ3pCLGdCQUFRLFFBQVEsVUFBVTtBQUMxQixnQkFBUSxRQUFRLFVBQVU7QUFDMUIsbUJBQVcsUUFBUSxJQUFJLFdBQVc7QUFDbEMsa0JBQVU7QUFDVixlQUFPO0FBQUEsTUFDVCxRQUFRO0FBQ04sY0FBTTtBQUNOLGVBQU87QUFBQSxNQUNUO0FBQUEsSUFDRjtBQUVBLG1CQUFlLFdBQVcsS0FBZ0Q7QUFDeEUsVUFBSTtBQUVGLGNBQU0sTUFBTSxNQUFNLE1BQU0sT0FBTyxHQUFHLENBQUM7QUFDbkMsWUFBSSxDQUFDLElBQUksR0FBSSxRQUFPO0FBQ3BCLGVBQU8sTUFBTSxJQUFJLFlBQVk7QUFBQSxNQUMvQixRQUFRO0FBQ04sZUFBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBRUEsbUJBQWUsY0FBYyxVQUErQztBQUMxRSxVQUFJLFNBQVUsUUFBTztBQUNyQixZQUFNLFNBQVMsUUFBUSxJQUFJLFFBQVE7QUFDbkMsVUFBSSxPQUFRLFFBQU87QUFDbkIsWUFBTSxXQUFXLGVBQWUsSUFBSSxRQUFRO0FBQzVDLFVBQUksU0FBVSxRQUFPO0FBRXJCLFlBQU0sUUFBUSxZQUFZO0FBQ3hCLFlBQUk7QUFDRixnQkFBTSxjQUFjLGFBQWEsSUFBSSxRQUFRO0FBQzdDLGNBQUksYUFBYTtBQUNmLGtCQUFNO0FBQ04sZ0JBQUksU0FBVSxRQUFPO0FBQ3JCLGtCQUFNLFlBQVksUUFBUSxJQUFJLFFBQVE7QUFDdEMsZ0JBQUksVUFBVyxRQUFPO0FBQUEsVUFDeEI7QUFDQSxnQkFBTSxXQUFXLGNBQWM7QUFDL0IsY0FBSSxDQUFDLFNBQVUsUUFBTztBQUN0QixjQUFJLFFBQVEsU0FBUyxJQUFJLFFBQVE7QUFDakMsY0FBSSxDQUFDLE9BQU87QUFDVixnQkFBSSxlQUFlLElBQUksUUFBUSxFQUFHLFFBQU87QUFDekMsa0JBQU0sVUFBVSxNQUFNLFdBQVcsUUFBUTtBQUN6QyxnQkFBSSxDQUFDLFdBQVcsU0FBVSxRQUFPO0FBQ2pDLG9CQUFRO0FBQUEsVUFDVjtBQUVBLGdCQUFNLE1BQU0sTUFBTSxTQUFTLGdCQUFnQixNQUFNLE1BQU0sQ0FBQyxDQUFDO0FBQ3pELGNBQUksU0FBVSxRQUFPO0FBQ3JCLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixrQkFBUSxJQUFJLFVBQVUsR0FBRztBQUN6QixpQkFBTztBQUFBLFFBQ1QsUUFBUTtBQUNOLG1CQUFTLE9BQU8sUUFBUTtBQUN4QixpQkFBTztBQUFBLFFBQ1QsVUFBRTtBQUNBLHlCQUFlLE9BQU8sUUFBUTtBQUFBLFFBQ2hDO0FBQUEsTUFDRixHQUFHO0FBQ0gscUJBQWUsSUFBSSxVQUFVLElBQUk7QUFDakMsYUFBTztBQUFBLElBQ1Q7QUFFQSxhQUFTLFFBQVEsU0FBUyxHQUFTO0FBQ2pDO0FBQ0EsbUJBQWE7QUFDYixzQkFBZ0I7QUFDaEIsVUFBSSxDQUFDLFdBQVk7QUFDakIsWUFBTSxTQUFTO0FBQ2YsbUJBQWE7QUFDYixVQUFJO0FBQ0YsWUFBSSxTQUFTLEtBQUssT0FBTyxPQUFPLEtBQUssS0FBSyx5QkFBeUI7QUFDakUsZ0JBQU0sSUFBSSxJQUFJO0FBQ2QsaUJBQU8sS0FBSyxLQUFLLHdCQUF3QixDQUFDO0FBQzFDLGlCQUFPLEtBQUssS0FBSyxpQkFBaUIsT0FBTyxLQUFLLEtBQUssT0FBTyxDQUFDO0FBQzNELGlCQUFPLEtBQUssS0FBSyx3QkFBd0IsR0FBRyxJQUFJLFNBQVMsR0FBSTtBQUM3RCxpQkFBTyxPQUFPLEtBQUssSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUN0QyxPQUFPO0FBQ0wsaUJBQU8sT0FBTyxLQUFLO0FBQUEsUUFDckI7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUVBLGFBQVMsWUFBWSxLQUFhLE1BQXNCLEtBQW1CO0FBQ3pFLHNCQUFnQjtBQUNoQixXQUFLLGNBQWMsR0FBRyxFQUFFLEtBQUssQ0FBQyxXQUFXO0FBQ3ZDLFlBQUksUUFBUSxpQkFBaUIsa0JBQWtCLEtBQUs7QUFDbEQsMEJBQWdCO0FBQUEsUUFDbEI7QUFDQSxZQUFJLFlBQVksUUFBUSxpQkFBaUIsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFNBQVM7QUFDcEU7QUFBQSxRQUNGO0FBQ0EsWUFBSSxJQUFJLFVBQVUsYUFBYTtBQUM3Qix1QkFBYSxFQUFDLEtBQUssS0FBSTtBQUN2QjtBQUFBLFFBQ0Y7QUFDQSxjQUFNLFNBQVMsSUFBSSxtQkFBbUI7QUFDdEMsY0FBTSxPQUFPLElBQUksV0FBVztBQUM1QixjQUFNLFlBQVksUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxlQUFPLFNBQVM7QUFDaEIsZUFBTyxPQUFPLEtBQUssUUFBUTtBQUMzQixlQUFPLFFBQVEsSUFBSTtBQUNuQixhQUFLLFFBQVEsT0FBTztBQUNwQixjQUFNLFNBQVMsS0FBSyxJQUFJLEdBQUcsS0FBSyxVQUFVLENBQUM7QUFDM0MsWUFBSSxTQUFTLEtBQUssS0FBSyxLQUFLLHlCQUF5QjtBQUNuRCxnQkFBTSxJQUFJLElBQUk7QUFDZCxlQUFLLEtBQUssaUJBQWlCLEdBQUcsQ0FBQztBQUMvQixlQUFLLEtBQUssd0JBQXdCLFdBQVcsSUFBSSxTQUFTLEdBQUk7QUFBQSxRQUNoRSxPQUFPO0FBQ0wsZUFBSyxLQUFLLFFBQVE7QUFBQSxRQUNwQjtBQUNBLGVBQU8sVUFBVSxNQUFNO0FBQ3JCLGNBQUksWUFBWSxXQUFXLFFBQVE7QUFDakMseUJBQWE7QUFBQSxVQUNmO0FBQUEsUUFDRjtBQUNBLGVBQU8sTUFBTTtBQUNiLHFCQUFhLEVBQUMsS0FBSyxRQUFRLEtBQUk7QUFBQSxNQUNqQyxDQUFDO0FBQUEsSUFDSDtBQUVBLGFBQVMsUUFBUSxVQUFrQixPQUF1QixDQUFDLEdBQVM7QUFDbEUsVUFBSSxTQUFVO0FBQ2QsVUFBSSxZQUFZLFFBQVEsWUFBWSxrQkFBa0IsU0FBVTtBQUNoRSxjQUFRLEtBQUssVUFBVSxDQUFDO0FBQ3hCLFlBQU0sTUFBTSxFQUFFO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGFBQWE7QUFDL0MscUJBQWEsRUFBQyxLQUFLLFVBQVUsS0FBSTtBQUNqQztBQUFBLE1BQ0Y7QUFDQSxrQkFBWSxVQUFVLE1BQU0sR0FBRztBQUFBLElBQ2pDO0FBRUEsbUJBQWUsU0FBd0I7QUFDckMsVUFBSSxTQUFVO0FBQ2QsWUFBTSxXQUFXLGNBQWM7QUFDL0IsVUFBSSxDQUFDLFNBQVU7QUFDZixVQUFJLFNBQVMsVUFBVSxhQUFhO0FBQ2xDLFlBQUk7QUFDRixnQkFBTSxTQUFTLE9BQU87QUFBQSxRQUN4QixRQUFRO0FBQ047QUFBQSxRQUNGO0FBQUEsTUFDRjtBQUNBLFVBQUksU0FBUyxVQUFVLFdBQVc7QUFDaEMsY0FBTSxNQUFNO0FBQ1osWUFBSSxjQUFjLENBQUMsVUFBVTtBQUMzQixnQkFBTSxFQUFDLEtBQUssS0FBSSxJQUFJO0FBQ3BCLHVCQUFhO0FBQ2Isc0JBQVksS0FBSyxNQUFNLGFBQWE7QUFBQSxRQUN0QztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBRUEsVUFBTSxRQUFRLElBQUksZ0JBQWdCO0FBQ2xDLFVBQU0sTUFBTyxXQUFpQztBQUM5QyxRQUFJLEtBQUssa0JBQWtCO0FBQ3pCLFlBQU0sWUFBWSxNQUFNO0FBQ3RCLGFBQUssT0FBTztBQUFBLE1BQ2Q7QUFDQSxVQUFJLGlCQUFpQixlQUFlLFdBQVcsRUFBQyxRQUFRLE1BQU0sT0FBTSxDQUFDO0FBQ3JFLFVBQUksaUJBQWlCLFdBQVcsV0FBVyxFQUFDLFFBQVEsTUFBTSxPQUFNLENBQUM7QUFBQSxJQUNuRTtBQUVBLFdBQU87QUFBQSxNQUNMLElBQUksVUFBVTtBQUNaLGVBQU87QUFBQSxNQUNUO0FBQUEsTUFDQSxJQUFJLFVBQVU7QUFDWixlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsSUFBSSxVQUFVO0FBQ1osZUFBTztBQUFBLE1BQ1Q7QUFBQSxNQUNBO0FBQUEsTUFDQSxNQUFNLEtBQUssUUFBUTtBQUNqQixZQUFJLFNBQVUsUUFBTyxFQUFDLFFBQVEsQ0FBQyxHQUFHLFFBQVEsT0FBTyxLQUFLLE1BQU0sRUFBQztBQUM3RCxjQUFNLFNBQW1CLENBQUM7QUFDMUIsY0FBTSxTQUFtQixDQUFDO0FBQzFCLGNBQU0sUUFBUTtBQUFBLFVBQ1osT0FBTyxRQUFRLE1BQU0sRUFBRSxJQUFJLENBQUMsQ0FBQyxLQUFLLEdBQUcsTUFBTTtBQUN6QywyQkFBZSxJQUFJLEdBQUc7QUFDdEIsa0JBQU0sUUFBUSxZQUFZO0FBQ3hCLG9CQUFNLFFBQVEsTUFBTSxXQUFXLEdBQUc7QUFDbEMsa0JBQUksQ0FBQyxTQUFTLFVBQVU7QUFDdEIsdUJBQU8sS0FBSyxHQUFHO0FBQ2Y7QUFBQSxjQUNGO0FBQ0Esa0JBQUksS0FBSztBQUNQLG9CQUFJO0FBQ0Ysd0JBQU0sTUFBTSxNQUFNLElBQUksZ0JBQWdCLE1BQU0sTUFBTSxDQUFDLENBQUM7QUFDcEQsc0JBQUksVUFBVTtBQUNaLDJCQUFPLEtBQUssR0FBRztBQUNmO0FBQUEsa0JBQ0Y7QUFDQSwwQkFBUSxJQUFJLEtBQUssR0FBRztBQUNwQix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGLFFBQVE7QUFDTix5QkFBTyxLQUFLLEdBQUc7QUFDZjtBQUFBLGdCQUNGO0FBQUEsY0FDRjtBQUNBLHVCQUFTLElBQUksS0FBSyxLQUFLO0FBQ3ZCLHFCQUFPLEtBQUssR0FBRztBQUFBLFlBQ2pCLEdBQUc7QUFDSCxrQkFBTSxVQUFVLEtBQUssUUFBUSxNQUFNO0FBQ2pDLGtCQUFJLGFBQWEsSUFBSSxHQUFHLE1BQU0sU0FBUztBQUNyQyw2QkFBYSxPQUFPLEdBQUc7QUFBQSxjQUN6QjtBQUFBLFlBQ0YsQ0FBQztBQUNELHlCQUFhLElBQUksS0FBSyxPQUFPO0FBQzdCLG1CQUFPO0FBQUEsVUFDVCxDQUFDO0FBQUEsUUFDSDtBQUNBLGVBQU8sRUFBQyxRQUFRLE9BQU07QUFBQSxNQUN4QjtBQUFBLE1BQ0E7QUFBQSxNQUNBO0FBQUEsTUFDQSxRQUFRLFVBQVUsT0FBTyxDQUFDLEdBQUc7QUFDM0IsWUFBSSxZQUFZLE1BQU87QUFDdkIsY0FBTSxXQUFXLGNBQWM7QUFDL0IsWUFBSSxDQUFDLFlBQVksU0FBUyxVQUFVLGVBQWUsQ0FBQyxRQUFTO0FBQzdELGNBQU0sU0FBUyxLQUFLLFlBQVk7QUFDaEMsY0FBTSxJQUFJLElBQUk7QUFDZCxjQUFNLE9BQU8sVUFBVSxJQUFJLFFBQVE7QUFDbkMsWUFBSSxTQUFTLEtBQUssU0FBUyxVQUFhLElBQUksT0FBTyxPQUFRO0FBQzNELGtCQUFVLElBQUksVUFBVSxDQUFDO0FBRXpCLGFBQUssY0FBYyxRQUFRLEVBQUUsS0FBSyxDQUFDLFdBQVc7QUFDNUMsY0FBSSxZQUFZLFNBQVMsQ0FBQyxVQUFVLENBQUMsT0FBTyxDQUFDLFFBQVM7QUFDdEQsZ0JBQU0sU0FBUyxJQUFJLG1CQUFtQjtBQUN0QyxnQkFBTSxPQUFPLElBQUksV0FBVztBQUM1QixpQkFBTyxTQUFTO0FBQ2hCLGdCQUFNLFdBQVcsS0FBSyxRQUFRO0FBQzlCLGdCQUFNLFNBQVMsS0FBSyxVQUFVO0FBQzlCLGNBQUksT0FBTyxjQUFjO0FBQ3ZCLG1CQUFPLGFBQWEsUUFDbEIsU0FBUyxJQUNMLEtBQUssSUFBSSxNQUFNLFlBQVksS0FBSyxPQUFPLElBQUksSUFBSSxLQUFLLE1BQU0sSUFDMUQ7QUFBQSxVQUNSO0FBQ0EsZUFBSyxLQUFLLFFBQVEsUUFBUSxLQUFLLFVBQVUsQ0FBQztBQUMxQyxpQkFBTyxRQUFRLElBQUk7QUFDbkIsZUFBSyxRQUFRLE9BQU87QUFDcEIsaUJBQU8sTUFBTTtBQUFBLFFBQ2YsQ0FBQztBQUFBLE1BQ0g7QUFBQSxNQUNBLFNBQVMsTUFBTTtBQUNiLDRCQUFvQjtBQUNwQixnQkFBUSxRQUFRLElBQUk7QUFDcEIsa0JBQVU7QUFDVixZQUFJLGVBQWdCLGdCQUFlLGdCQUFnQixLQUFLO0FBQUEsTUFDMUQ7QUFBQSxNQUNBLGFBQWE7QUFDWCw0QkFBb0I7QUFDcEIsZ0JBQVEsQ0FBQztBQUNULGtCQUFVO0FBQ1YsWUFBSSxlQUFnQixnQkFBZSxnQkFBZ0IsS0FBSztBQUN4RCxlQUFPO0FBQUEsTUFDVDtBQUFBLE1BQ0EsU0FBUyxNQUFNO0FBQUEsTUFDZixhQUFhLFFBQVE7QUFDbkIsb0JBQVksUUFBUSxNQUFNO0FBQzFCLGtCQUFVO0FBQUEsTUFDWjtBQUFBLE1BQ0EsYUFBYSxRQUFRO0FBQ25CLG9CQUFZLFFBQVEsTUFBTTtBQUMxQixrQkFBVTtBQUFBLE1BQ1o7QUFBQSxNQUNBLFVBQVU7QUFDUixtQkFBVztBQUNYLGdCQUFRO0FBQ1IsY0FBTSxNQUFNO0FBQ1osY0FBTSxVQUFVO0FBQ2hCLGNBQU07QUFDTixxQkFBYTtBQUNiLGtCQUFVO0FBQ1Ysa0JBQVU7QUFDVixhQUFLLFNBQVMsUUFBUSxFQUFFLE1BQU0sTUFBTTtBQUFBLFFBQUMsQ0FBQztBQUFBLE1BQ3hDO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBQzFiQSxNQUFNLFNBQWlDO0FBQUEsSUFDckMsS0FBSztBQUFBLElBQ0wsYUFBYTtBQUFBLElBQ2IsWUFBWTtBQUFBLElBQ1osV0FBVztBQUFBLElBQ1gsZ0JBQWdCO0FBQUEsSUFDaEIsY0FBYztBQUFBLElBQ2QsU0FBUztBQUFBLElBQ1QsU0FBUztBQUFBLElBQ1QsU0FBUztBQUFBLElBQ1QsU0FBUztBQUFBLElBQ1QsU0FBUztBQUFBLElBQ1QsU0FBUztBQUFBLElBQ1QsVUFBVTtBQUFBLEVBQ1o7QUFFQSxNQUFNLGVBQU4sTUFBbUI7QUFBQSxJQUNUO0FBQUEsSUFDQSxTQUFTO0FBQUEsSUFDVCxhQUFhO0FBQUEsSUFFckIsY0FBYztBQUNaLFdBQUssUUFBUSxZQUFZO0FBQUEsUUFDdkIsV0FBVztBQUFBLFFBQ1gsV0FBVztBQUFBLFFBQ1gsZ0JBQWdCO0FBQUEsUUFDaEIsb0JBQW9CO0FBQUEsTUFDdEIsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVBLE1BQU0sT0FBc0I7QUFDMUIsVUFBSSxLQUFLLE9BQVE7QUFDakIsV0FBSyxTQUFTO0FBQ2QsVUFBSTtBQUNGLGNBQU0sS0FBSyxNQUFNLEtBQUssTUFBTTtBQUFBLE1BQzlCLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUFBLElBRUEsb0JBQTBCO0FBQ3hCLFdBQUssTUFBTSxPQUFPO0FBQ2xCLFVBQUksQ0FBQyxLQUFLLFlBQVk7QUFDcEIsYUFBSyxhQUFhO0FBQ2xCLGFBQUssTUFBTSxRQUFRLE9BQU8sRUFBRSxNQUFNLE1BQU0sUUFBUSxNQUFNLFFBQVEsSUFBSSxDQUFDO0FBQUEsTUFDckU7QUFBQSxJQUNGO0FBQUEsSUFFQSxhQUFzQjtBQUNwQixXQUFLLE1BQU0sT0FBTztBQUNsQixZQUFNLE9BQU8sS0FBSyxNQUFNLFdBQVc7QUFDbkMsVUFBSSxDQUFDLFFBQVEsQ0FBQyxLQUFLLFlBQVk7QUFDN0IsYUFBSyxrQkFBa0I7QUFBQSxNQUN6QjtBQUNBLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFQSxVQUFtQjtBQUNqQixhQUFPLEtBQUssTUFBTSxRQUFRO0FBQUEsSUFDNUI7QUFBQSxJQUVBLGNBQW9CO0FBQ2xCLFdBQUssTUFBTSxRQUFRLFlBQVksRUFBRSxRQUFRLE1BQU0sUUFBUSxLQUFLLENBQUM7QUFBQSxJQUMvRDtBQUFBLElBRUEsaUJBQXVCO0FBQ3JCLFdBQUssTUFBTSxRQUFRLGVBQWUsRUFBRSxRQUFRLEtBQUssUUFBUSxLQUFLLENBQUM7QUFBQSxJQUNqRTtBQUFBLElBRUEsZ0JBQXNCO0FBQ3BCLFdBQUssTUFBTSxRQUFRLGNBQWMsRUFBRSxRQUFRLEtBQUssUUFBUSxLQUFLLENBQUM7QUFBQSxJQUNoRTtBQUFBLElBRUEsZUFBcUI7QUFDbkIsV0FBSyxNQUFNLFFBQVEsYUFBYSxFQUFFLFFBQVEsTUFBTSxRQUFRLEtBQUssQ0FBQztBQUFBLElBQ2hFO0FBQUEsSUFFQSxzQkFBNEI7QUFDMUIsV0FBSyxNQUFNLFFBQVEsa0JBQWtCLEVBQUUsUUFBUSxNQUFNLFFBQVEsS0FBSyxDQUFDO0FBQ25FLFdBQUssTUFBTSxRQUFRLGdCQUFnQixFQUFFLFFBQVEsTUFBTSxVQUFVLElBQUksQ0FBQztBQUFBLElBQ3BFO0FBQUEsSUFFQSxjQUFjLFdBQXlCO0FBQ3JDLFlBQU0sVUFBVSxLQUFLLElBQUksR0FBRyxLQUFLLElBQUksR0FBRyxTQUFTLENBQUM7QUFDbEQsV0FBSyxNQUFNLFFBQVEsU0FBUyxPQUFPLElBQUksRUFBRSxRQUFRLEtBQUssQ0FBQztBQUFBLElBQ3pEO0FBQUEsSUFFQSxxQkFBMkI7QUFDekIsV0FBSyxNQUFNLFFBQVEsV0FBVyxFQUFFLFFBQVEsS0FBSyxDQUFDO0FBQUEsSUFDaEQ7QUFBQSxFQUNGO0FBRU8sTUFBTSxlQUFlLElBQUksYUFBYTs7O0FIM0Z0QyxNQUFNLFlBQU4sY0FBd0IsY0FBQUMsUUFBTyxNQUFNO0FBQUEsSUFDMUMsY0FBYztBQUNaLFlBQU0sRUFBRSxLQUFLLFlBQVksQ0FBQztBQUFBLElBQzVCO0FBQUEsSUFFQSxVQUFnQjtBQUNkLFlBQU0sRUFBRSxPQUFPLE9BQU8sSUFBSSxLQUFLO0FBQy9CLFlBQU0sS0FBSyxLQUFLLElBQUksVUFBVSxRQUFRLEdBQUcsU0FBUyxHQUFHLE9BQU8sUUFBUSxPQUFRO0FBQzVFLFlBQU0sUUFBUSxLQUFLLElBQ2hCLEtBQUssUUFBUSxHQUFHLFNBQVMsSUFBSSxJQUFJLDZCQUE2QjtBQUFBLFFBQzdELFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsWUFBTSxRQUFRLEtBQUssSUFBSSxVQUFVLFFBQVEsR0FBRyxTQUFTLElBQUksSUFBSSxLQUFLLElBQUksT0FBUTtBQUM5RSxZQUFNLGVBQWUsR0FBRyxRQUFRO0FBQ2hDLFlBQU0sVUFBVSxLQUFLLElBQUksVUFBVSxRQUFRLElBQUksS0FBSyxTQUFTLElBQUksSUFBSSxHQUFHLEdBQUcsUUFBUSxFQUFFLFVBQVUsR0FBRyxHQUFHO0FBRXJHLFdBQUssS0FBSyxHQUFHLFlBQVksQ0FBQyxRQUFnQjtBQUN4QyxnQkFBUSxRQUFRLE1BQU07QUFBQSxNQUN4QixDQUFDO0FBRUQsV0FBSyxLQUFLLE1BQU0sZUFBZSxvQ0FBb0M7QUFDbkUsV0FBSyxLQUFLLE1BQU0sY0FBYywrQkFBK0I7QUFDN0QsV0FBSyxLQUFLLE1BQU0sZUFBZSxnQ0FBZ0M7QUFDL0QsV0FBSyxLQUFLLE1BQU0sbUJBQW1CLG9DQUFvQztBQUN2RSxXQUFLLEtBQUssTUFBTSxjQUFjLCtCQUErQjtBQUM3RCxXQUFLLEtBQUssWUFBWSxtQkFBbUIsMENBQTBDO0FBQUEsUUFDakYsWUFBWTtBQUFBLFFBQ1osYUFBYTtBQUFBLE1BQ2YsQ0FBQztBQUVELFdBQUssT0FBTyxLQUFLLFlBQVksTUFBTTtBQUNqQyxXQUFHLFFBQVE7QUFDWCxjQUFNLFFBQVE7QUFDZCxjQUFNLFFBQVE7QUFDZCxnQkFBUSxRQUFRO0FBQUEsTUFDbEIsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVBLFNBQWU7QUFFYixXQUFLLGFBQWEsS0FBSztBQUV2QixZQUFNLFlBQVksTUFBTTtBQUN0QixZQUFJLEtBQUssTUFBTSxTQUFTLFdBQVcsR0FBRztBQUNwQyxlQUFLLE1BQU0sTUFBTSxnQkFBZ0I7QUFBQSxRQUNuQztBQUFBLE1BQ0Y7QUFFQSxVQUFJLFNBQVMsU0FBUyxTQUFTLE1BQU0sT0FBTztBQUMxQyxnQkFBUSxLQUFLO0FBQUEsVUFDWCxTQUFTLE1BQU07QUFBQSxVQUNmLElBQUksUUFBUSxDQUFDLFlBQVksV0FBVyxTQUFTLEdBQUcsQ0FBQztBQUFBLFFBQ25ELENBQUMsRUFBRSxLQUFLLFNBQVM7QUFBQSxNQUNuQixPQUFPO0FBQ0wsa0JBQVU7QUFBQSxNQUNaO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBSWpFQSxNQUFBQyxpQkFBbUI7OztBQ0VaLE1BQU0saUJBQWlCO0FBQUEsSUFDNUI7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxFQUNGO0FBRU8sTUFBTSxnQkFBK0I7QUFBQSxJQUMxQztBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sUUFBUSxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDM0IsTUFBTSxDQUFDLEdBQUcsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUFBLE1BQ3BCLGVBQWU7QUFBQSxNQUNmLGNBQWMsZUFBZSxDQUFDO0FBQUEsSUFDaEM7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixRQUFRLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxNQUMzQixNQUFNLENBQUMsR0FBRyxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsTUFDcEIsZUFBZTtBQUFBLE1BQ2YsY0FBYyxlQUFlLENBQUM7QUFBQSxJQUNoQztBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFFBQVEsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLE1BQzNCLE1BQU0sQ0FBQyxHQUFHLEdBQUcsR0FBRyxHQUFHLENBQUM7QUFBQSxNQUNwQixlQUFlO0FBQUEsTUFDZixjQUFjLGVBQWUsQ0FBQztBQUFBLElBQ2hDO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sUUFBUSxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDM0IsTUFBTSxDQUFDLEdBQUcsR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUFBLE1BQ3BCLGVBQWU7QUFBQSxNQUNmLGNBQWMsZUFBZSxDQUFDO0FBQUEsSUFDaEM7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixRQUFRLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUc7QUFBQSxNQUM1QixNQUFNLENBQUMsSUFBSSxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQUEsTUFDckIsZUFBZTtBQUFBLE1BQ2YsY0FBYyxlQUFlLENBQUM7QUFBQSxJQUNoQztBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFFBQVEsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRztBQUFBLE1BQzVCLE1BQU0sQ0FBQyxHQUFHLElBQUksR0FBRyxHQUFHLEVBQUU7QUFBQSxNQUN0QixlQUFlO0FBQUEsTUFDZixjQUFjLGVBQWUsQ0FBQztBQUFBLElBQ2hDO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sUUFBUSxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHO0FBQUEsTUFDNUIsTUFBTSxDQUFDLElBQUksR0FBRyxHQUFHLElBQUksQ0FBQztBQUFBLE1BQ3RCLGVBQWU7QUFBQSxNQUNmLGNBQWMsZUFBZSxDQUFDO0FBQUEsSUFDaEM7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixRQUFRLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUc7QUFBQSxNQUM1QixNQUFNLENBQUMsR0FBRyxJQUFJLElBQUksR0FBRyxFQUFFO0FBQUEsTUFDdkIsZUFBZTtBQUFBLE1BQ2YsY0FBYyxlQUFlLENBQUM7QUFBQSxJQUNoQztBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFFBQVEsRUFBRSxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRztBQUFBLE1BQzVCLE1BQU0sQ0FBQyxHQUFHLElBQUksR0FBRyxHQUFHLEVBQUU7QUFBQSxNQUN0QixlQUFlO0FBQUEsTUFDZixjQUFjLGVBQWUsQ0FBQztBQUFBLElBQ2hDO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osT0FBTztBQUFBLE1BQ1AsTUFBTTtBQUFBLE1BQ04sUUFBUSxFQUFFLEdBQUcsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHO0FBQUEsTUFDNUIsTUFBTSxDQUFDLElBQUksR0FBRyxHQUFHLElBQUksQ0FBQztBQUFBLE1BQ3RCLGVBQWU7QUFBQSxNQUNmLGNBQWMsZUFBZSxDQUFDO0FBQUEsSUFDaEM7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixRQUFRLEVBQUUsR0FBRyxHQUFHLEdBQUcsR0FBRyxHQUFHLEdBQUc7QUFBQSxNQUM1QixNQUFNLENBQUMsR0FBRyxJQUFJLElBQUksR0FBRyxFQUFFO0FBQUEsTUFDdkIsZUFBZTtBQUFBLE1BQ2YsY0FBYyxlQUFlLENBQUM7QUFBQSxJQUNoQztBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLE9BQU87QUFBQSxNQUNQLE1BQU07QUFBQSxNQUNOLFFBQVEsRUFBRSxHQUFHLEdBQUcsR0FBRyxJQUFJLEdBQUcsR0FBRztBQUFBLE1BQzdCLE1BQU0sQ0FBQyxJQUFJLEdBQUcsSUFBSSxHQUFHLEVBQUU7QUFBQSxNQUN2QixlQUFlO0FBQUEsTUFDZixjQUFjLGVBQWUsQ0FBQztBQUFBLElBQ2hDO0FBQUEsRUFDRjtBQUVPLFdBQVMsZ0JBQ2QsTUFDQSxJQUNBLE9BQ0EsUUFDUTtBQUNSLFdBQU8sR0FBRyxJQUFJLEdBQUcsRUFBRSxHQUFHLEtBQUssSUFBSSxNQUFNO0FBQUEsRUFDdkM7QUFFTyxXQUFTLHNCQUFzQixJQUF5QjtBQUM3RCxVQUFNLE1BQU0sR0FBRyxPQUFPLE1BQU0sV0FBTTtBQUNsQyxXQUFPLEdBQUcsR0FBRyxJQUFJLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSyxNQUFNLEdBQUcsTUFBTTtBQUFBLEVBQ3JEO0FBRU8sV0FBUyxhQUFhLE9BQTRCO0FBQ3ZELFFBQUksTUFBTSxVQUFVLFFBQVEsTUFBTSxTQUFTLFFBQVEsTUFBTSxVQUFVLE1BQU07QUFDdkUsYUFBTztBQUFBLElBQ1Q7QUFDQSxRQUFJLE1BQU0sU0FBUyxNQUFNLE9BQU87QUFDOUIsYUFBTztBQUFBLElBQ1Q7QUFDQSxXQUFPLE1BQU0sT0FBTyxNQUFNLFVBQVUsTUFBTTtBQUFBLEVBQzVDO0FBRU8sV0FBUyx1QkFBdUIsT0FBa0M7QUFDdkUsUUFBSSxNQUFNLFVBQVUsUUFBUSxNQUFNLFNBQVMsUUFBUSxNQUFNLFVBQVUsTUFBTTtBQUN2RSxhQUFPLENBQUM7QUFBQSxJQUNWO0FBQ0EsVUFBTSxJQUFJLEtBQUssSUFBSSxNQUFNLE1BQU0sTUFBTSxLQUFLO0FBQzFDLFVBQU0sSUFBSSxLQUFLLElBQUksTUFBTSxNQUFNLE1BQU0sS0FBSztBQUMxQyxVQUFNLElBQUksTUFBTTtBQUNoQixXQUFPO0FBQUEsTUFDTCxFQUFFLElBQUksS0FBSyxNQUFNLEdBQUcsT0FBTyxHQUFHLFFBQVEsR0FBRyxLQUFLLGdCQUFnQixHQUFHLEtBQUssR0FBRyxDQUFDLEVBQUU7QUFBQSxNQUM1RSxFQUFFLElBQUksS0FBSyxNQUFNLEdBQUcsT0FBTyxHQUFHLFFBQVEsR0FBRyxLQUFLLGdCQUFnQixHQUFHLEtBQUssR0FBRyxDQUFDLEVBQUU7QUFBQSxNQUM1RSxFQUFFLElBQUksS0FBSyxNQUFNLEdBQUcsT0FBTyxHQUFHLFFBQVEsR0FBRyxLQUFLLGdCQUFnQixHQUFHLEtBQUssR0FBRyxDQUFDLEVBQUU7QUFBQSxNQUM1RSxFQUFFLElBQUksS0FBSyxNQUFNLEdBQUcsT0FBTyxHQUFHLFFBQVEsR0FBRyxLQUFLLGdCQUFnQixHQUFHLEtBQUssR0FBRyxDQUFDLEVBQUU7QUFBQSxJQUM5RTtBQUFBLEVBQ0Y7QUFFTyxXQUFTLHdCQUNkLE1BQ0EsSUFDQSxVQUNBLFlBQ3FGO0FBQ3JGLFFBQUksS0FBSyxXQUFXLEdBQUc7QUFDckIsYUFBTyxFQUFFLFFBQVEsV0FBVyxNQUFNLDRDQUE0QztBQUFBLElBQ2hGO0FBQ0EsVUFBTSxDQUFDLElBQUksSUFBSSxFQUFFLElBQUk7QUFDckIsVUFBTSxNQUFNLGdCQUFnQixJQUFJLElBQUksSUFBSSxFQUFFO0FBQzFDLFVBQU0sVUFBVSxTQUFTLEtBQUssQ0FBQyxNQUFNLEVBQUUsUUFBUSxHQUFHO0FBQ2xELFFBQUksU0FBUztBQUNYLFVBQUksV0FBVyxJQUFJLFFBQVEsR0FBRyxHQUFHO0FBQy9CLGVBQU87QUFBQSxVQUNMLFFBQVE7QUFBQSxVQUNSO0FBQUEsVUFDQSxNQUNFLE9BQU8sTUFDSCxrREFDQTtBQUFBLFFBQ1I7QUFBQSxNQUNGO0FBQ0EsYUFBTyxFQUFFLFFBQVEsU0FBUyxRQUFRO0FBQUEsSUFDcEM7QUFHQSxVQUFNLFFBQVEsU0FBUyxDQUFDLEdBQUcsVUFBVTtBQUNyQyxRQUFJLE9BQU8sS0FBSztBQUNkLFVBQUksS0FBSyxPQUFPLElBQUk7QUFDbEIsZUFBTyxFQUFFLFFBQVEsV0FBVyxNQUFNLHNDQUFzQztBQUFBLE1BQzFFO0FBQ0EsYUFBTztBQUFBLFFBQ0wsUUFBUTtBQUFBLFFBQ1IsTUFBTSxtREFBbUQsS0FBSztBQUFBLE1BQ2hFO0FBQUEsSUFDRixPQUFPO0FBQ0wsVUFBSSxPQUFPLE9BQU87QUFDaEIsZUFBTztBQUFBLFVBQ0wsUUFBUTtBQUFBLFVBQ1IsTUFBTSx5Q0FBeUMsS0FBSztBQUFBLFFBQ3REO0FBQUEsTUFDRjtBQUNBLGFBQU87QUFBQSxRQUNMLFFBQVE7QUFBQSxRQUNSLE1BQU0sMkJBQTJCLEVBQUUsV0FBTSxFQUFFLE1BQU0sS0FBSyxFQUFFLFNBQVMsRUFBRTtBQUFBLE1BQ3JFO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBRHpMQSxNQUFNLGVBQXlCO0FBQUEsSUFDN0IsZUFBZTtBQUFBLElBQ2YsV0FBVztBQUFBLElBQ1gsbUJBQW1CLENBQUM7QUFBQSxJQUNwQixxQkFBcUI7QUFBQSxFQUN2QjtBQXVFTyxNQUFNLGlCQUFOLGNBQTZCLGVBQUFDLFFBQU8sTUFBTTtBQUFBO0FBQUEsSUFFdkMsU0FBcUI7QUFBQSxJQUNyQixRQUFxQjtBQUFBLElBQ3JCLGFBQWE7QUFBQSxJQUNiLFFBQVE7QUFBQSxJQUNSLFlBQVk7QUFBQSxJQUNaLGFBQWE7QUFBQSxJQUNiLGNBQWM7QUFBQSxJQUNkLGtCQUE0QixDQUFDO0FBQUEsSUFDN0IsUUFBb0IsRUFBRSxPQUFPLE1BQU0sTUFBTSxNQUFNLE9BQU8sS0FBSztBQUFBLElBQzNELGtCQUFtRCxFQUFFLE9BQU8sTUFBTSxNQUFNLE1BQU0sT0FBTyxLQUFLO0FBQUEsSUFDMUYsb0JBQW1DLENBQUM7QUFBQSxJQUNwQyxxQkFBa0Msb0JBQUksSUFBSTtBQUFBLElBQzFDLGlCQUFnQztBQUFBLElBQ2hDLGlCQUEyQixDQUFDO0FBQUEsSUFDNUIsb0JBQW1DO0FBQUEsSUFDbkMsZ0JBQWdCO0FBQUEsSUFDaEIsZ0JBQWdCO0FBQUEsSUFDaEIsY0FBYztBQUFBLElBQ2QsV0FBVztBQUFBO0FBQUEsSUFHWCxVQUFVO0FBQUEsSUFDVixhQUFhO0FBQUEsSUFDYixnQkFBZ0I7QUFBQSxJQUNoQixtQkFBbUI7QUFBQSxJQUNuQixhQUFhO0FBQUEsSUFDYixpQkFBaUI7QUFBQSxJQUNqQixpQkFBaUI7QUFBQSxJQUNqQixlQUFlO0FBQUEsSUFDZixjQUFjO0FBQUEsSUFDZCxTQUFrQixDQUFDO0FBQUEsSUFDbkIsYUFBMEIsQ0FBQztBQUFBLElBQzNCLGNBQWM7QUFBQSxJQUNkLFdBQXVDO0FBQUE7QUFBQSxJQUd2QyxnQkFBcUM7QUFBQTtBQUFBLElBR3JDO0FBQUE7QUFBQSxJQUdBO0FBQUEsSUFDQSxjQUFnSCxDQUFDO0FBQUEsSUFDakg7QUFBQSxJQUNBO0FBQUE7QUFBQSxJQUdBO0FBQUEsSUFDQSxpQkFBaUI7QUFBQSxJQUNqQixpQkFBaUI7QUFBQSxJQUNqQjtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQSxhQUFnQyxDQUFDO0FBQUE7QUFBQSxJQUdqQztBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBLHdCQUF3RCxDQUFDO0FBQUEsSUFDekQsaUJBQWdELENBQUM7QUFBQSxJQUNqRCxtQkFBOEMsQ0FBQztBQUFBLElBQy9DLG9CQUErQyxDQUFDO0FBQUEsSUFFaEQ7QUFBQSxJQUNBO0FBQUEsSUFDQSxtQkFBOEMsQ0FBQztBQUFBLElBQy9DO0FBQUEsSUFDQTtBQUFBLElBRUE7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBO0FBQUEsSUFHQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQSxJQUNBO0FBQUEsSUFDQSxtQkFBK0MsQ0FBQztBQUFBLElBQ2hEO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQTtBQUFBLElBR0E7QUFBQSxJQUNBO0FBQUEsSUFDQTtBQUFBLElBQ0E7QUFBQTtBQUFBLElBR0E7QUFBQSxJQUVSLGNBQWM7QUFDWixZQUFNLEVBQUUsS0FBSyxpQkFBaUIsQ0FBQztBQUFBLElBQ2pDO0FBQUEsSUFFQSxPQUFhO0FBQ1gsV0FBSyxTQUFTO0FBQ2QsV0FBSyxRQUFRO0FBQ2IsV0FBSyxhQUFhO0FBQ2xCLFdBQUssUUFBUTtBQUNiLFdBQUssYUFBYTtBQUNsQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxrQkFBa0IsQ0FBQztBQUN4QixXQUFLLFFBQVEsRUFBRSxPQUFPLE1BQU0sTUFBTSxNQUFNLE9BQU8sS0FBSztBQUNwRCxXQUFLLGtCQUFrQixFQUFFLE9BQU8sTUFBTSxNQUFNLE1BQU0sT0FBTyxLQUFLO0FBQzlELFdBQUssb0JBQW9CLENBQUM7QUFDMUIsV0FBSyxxQkFBcUIsb0JBQUksSUFBSTtBQUNsQyxXQUFLLGlCQUFpQjtBQUN0QixXQUFLLGlCQUFpQixDQUFDO0FBQ3ZCLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssY0FBYztBQUNuQixXQUFLLFdBQVc7QUFDaEIsV0FBSyxVQUFVO0FBQ2YsV0FBSyxhQUFhO0FBQ2xCLFdBQUssZ0JBQWdCO0FBQ3JCLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssYUFBYTtBQUNsQixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLGVBQWU7QUFDcEIsV0FBSyxjQUFjO0FBQ25CLFdBQUssU0FBUyxDQUFDO0FBQ2YsV0FBSyxhQUFhLENBQUM7QUFDbkIsV0FBSyxhQUFhLENBQUM7QUFDbkIsV0FBSyxjQUFjLENBQUM7QUFDcEIsV0FBSyx3QkFBd0IsQ0FBQztBQUM5QixXQUFLLGlCQUFpQixDQUFDO0FBQ3ZCLFdBQUssbUJBQW1CLENBQUM7QUFDekIsV0FBSyxvQkFBb0IsQ0FBQztBQUMxQixXQUFLLG1CQUFtQixDQUFDO0FBQ3pCLFdBQUssbUJBQW1CLENBQUM7QUFBQSxJQUMzQjtBQUFBLElBRUEsU0FBZTtBQUNiLFdBQUssSUFBSSxLQUFLLGNBQWMsS0FBSyxNQUFNLE9BQU8sS0FBSyxNQUFNLE1BQU07QUFHL0QsV0FBSyxVQUFVLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxhQUFhLEVBQUUsVUFBVSxHQUFHO0FBQ2hFLFdBQUssa0JBQWtCO0FBR3ZCLFdBQUssYUFBYSxLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsWUFBWSxFQUFFLFVBQVUsS0FBSyxJQUFJLEVBQUUsU0FBUyxFQUFFO0FBR3JGLFdBQUsscUJBQXFCLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQyxFQUFFLFNBQVMsRUFBRTtBQUM5RCxXQUFLLFdBQVcsS0FBSyxJQUFJLFNBQVM7QUFDbEMsV0FBSyxVQUFVLEtBQUssSUFBSSxTQUFTO0FBQ2pDLFdBQUssbUJBQW1CLElBQUksQ0FBQyxLQUFLLFVBQVUsS0FBSyxPQUFPLENBQUM7QUFFekQsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxxQkFBcUI7QUFDMUIsV0FBSyxzQkFBc0I7QUFDM0IsV0FBSyxxQkFBcUI7QUFHMUIsV0FBSyxhQUFhLEtBQUssSUFBSSxTQUFTLEVBQUUsU0FBUyxFQUFFO0FBR2pELFdBQUssVUFBVTtBQUNmLFdBQUssYUFBYSxTQUFTLEVBQUU7QUFHN0IsV0FBSyxtQkFBbUI7QUFDeEIsV0FBSyxvQkFBb0I7QUFDekIsV0FBSyxzQkFBc0I7QUFDM0IsV0FBSyxrQkFBa0I7QUFHdkIsV0FBSyxVQUFVLEdBQUcsS0FBSztBQUd2QixXQUFLLFlBQVk7QUFHakIsV0FBSyxjQUFjO0FBR25CLFdBQUssS0FBSyxZQUFZO0FBR3RCLFdBQUssZ0JBQWdCLENBQUMsYUFBa0M7QUFDdEQsYUFBSyxJQUFJLEtBQUssY0FBYyxTQUFTLE9BQU8sU0FBUyxNQUFNO0FBQzNELGFBQUssWUFBWTtBQUFBLE1BQ25CO0FBQ0EsV0FBSyxNQUFNLEdBQUcsVUFBVSxLQUFLLGFBQWE7QUFFMUMsV0FBSyxPQUFPLEtBQUssWUFBWSxNQUFNO0FBQ2pDLGFBQUssTUFBTSxJQUFJLFVBQVUsS0FBSyxhQUFhO0FBQzNDLFlBQUksS0FBSyxlQUFlO0FBQ3RCLGVBQUssY0FBYztBQUNuQixlQUFLLGdCQUFnQjtBQUFBLFFBQ3ZCO0FBQUEsTUFDRixDQUFDO0FBR0QsV0FBSyxxQkFBcUI7QUFBQSxJQUM1QjtBQUFBLElBRUEsTUFBYyxjQUE2QjtBQUN6QyxVQUFJO0FBQ0YsY0FBTSxRQUFRLE1BQU0sVUFBb0Isa0JBQWtCLFlBQVk7QUFDdEUsWUFBSSxTQUFTLE9BQU8sVUFBVSxVQUFVO0FBQ3RDLGVBQUssWUFBWSxPQUFPLFNBQVMsTUFBTSxTQUFTLElBQUksTUFBTSxZQUFZO0FBQUEsUUFDeEU7QUFDQSxhQUFLLGdCQUFnQjtBQUFBLFVBQ25CLE9BQU87QUFBQSxZQUNMLGdCQUFnQjtBQUFBLGNBQ2QsZUFBZTtBQUFBLGNBQ2YsV0FBVyxLQUFLLElBQUksS0FBSyxXQUFXLEtBQUssS0FBSztBQUFBLGNBQzlDLG1CQUFtQixDQUFDLEdBQUcsS0FBSyxlQUFlO0FBQUEsY0FDM0MscUJBQXFCLEtBQUs7QUFBQSxZQUM1QjtBQUFBLFVBQ0Y7QUFBQSxVQUNBLEVBQUUsWUFBWSxLQUFNO0FBQUEsUUFDdEI7QUFBQSxNQUNGLFFBQVE7QUFBQSxNQUVSO0FBQUEsSUFDRjtBQUFBLElBRVEsa0JBQXdCO0FBQzlCLFdBQUssWUFBWSxLQUFLLElBQUksS0FBSyxXQUFXLEtBQUssS0FBSztBQUNwRCxXQUFLLFVBQVUsa0JBQWtCO0FBQUEsUUFDL0IsZUFBZTtBQUFBLFFBQ2YsV0FBVyxLQUFLO0FBQUEsUUFDaEIsbUJBQW1CLENBQUMsR0FBRyxLQUFLLGVBQWU7QUFBQSxRQUMzQyxxQkFBcUIsS0FBSyxJQUFJLEdBQUcsS0FBSyxjQUFjLEtBQUssVUFBVSxXQUFXLElBQUksRUFBRTtBQUFBLE1BQ3RGLENBQWE7QUFBQSxJQUNmO0FBQUEsSUFFUSxjQUFjLEdBQVcsR0FBMEI7QUFDekQsWUFBTSxVQUFVLElBQUksT0FBTyxJQUFJO0FBQy9CLFlBQU0sT0FBTyxVQUFVLEtBQUs7QUFDNUIsWUFBTSxPQUFPLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxJQUFJLElBQUksSUFBSSxDQUFDO0FBQ2hELFlBQU0sWUFBWSxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksSUFBSSxJQUFJLEtBQUssQ0FBQztBQUV0RCxZQUFNLFNBQVMsSUFBSSxPQUFPO0FBQzFCLFlBQU0sU0FBUyxJQUFJLE9BQU8sYUFBYSxVQUFVLEtBQUs7QUFDdEQsWUFBTSxTQUFTLEtBQUssSUFBSSxRQUFRLFVBQVUsU0FBUyxJQUFJO0FBQ3ZELFlBQU0sU0FBUyxLQUFLLElBQUksUUFBUSxVQUFVLFNBQVMsR0FBRztBQUN0RCxZQUFNLFVBQVUsSUFBSSxVQUFVO0FBQzlCLFlBQU0sU0FBUyxRQUFRLElBQUksT0FBTyxVQUFVO0FBRTVDLFlBQU0sV0FBVyxTQUFTO0FBQzFCLFlBQU0sYUFBYSxXQUFXO0FBQzlCLFlBQU0sYUFBYSxVQUFVLFNBQVMsT0FBTyxTQUFTO0FBQ3RELFlBQU0sWUFBWSxVQUNkLEtBQUssSUFBSSxXQUFXLE1BQU0sU0FBUyxNQUFNLEVBQUUsSUFDM0MsS0FBSyxJQUFJLFdBQVcsTUFBTSxTQUFTLE9BQU8sR0FBRztBQUNqRCxZQUFNLFdBQVcsVUFDYixLQUFLLElBQUksSUFBSSxLQUFLLElBQUksSUFBSSxZQUFZLElBQUksQ0FBQyxJQUMzQyxLQUFLLElBQUksSUFBSSxLQUFLLElBQUksS0FBSyxZQUFZLElBQUksQ0FBQztBQUVoRCxZQUFNLFVBQVUsV0FBVyxTQUFTO0FBQ3BDLFlBQU0sVUFBVSxTQUFTLFVBQVUsU0FBUztBQUM1QyxZQUFNLFVBQVUsVUFBVSxTQUFTLE9BQU8sU0FBUztBQUNuRCxZQUFNLFVBQVUsU0FBUztBQUV6QixZQUFNLFFBQVEsVUFBVSxTQUFTLFFBQVEsU0FBUztBQUNsRCxZQUFNLGVBQWUsVUFDakIsS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLElBQUksU0FBUyxJQUFJLENBQUMsSUFDeEMsS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLElBQUksU0FBUyxLQUFLLENBQUM7QUFFN0MsWUFBTSxRQUFRLElBQUk7QUFDbEIsWUFBTSxRQUFRLFFBQVEsVUFBVSxJQUFJO0FBQ3BDLFlBQU0sWUFBWSxVQUFVLE9BQU87QUFFbkMsYUFBTztBQUFBLFFBQ0w7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxvQkFBMEI7QUFDaEMsWUFBTSxRQUFRO0FBQUEsUUFDWixFQUFFLEtBQUssZUFBZSxJQUFJLE1BQU0sSUFBSSxNQUFNLE9BQU8sTUFBTSxPQUFPLEtBQUs7QUFBQSxRQUNuRSxFQUFFLEtBQUssbUJBQW1CLElBQUksTUFBTSxJQUFJLE1BQU0sT0FBTyxPQUFPLE9BQU8sSUFBSTtBQUFBLFFBQ3ZFLEVBQUUsS0FBSyxtQkFBbUIsSUFBSSxNQUFNLElBQUksTUFBTSxPQUFPLE9BQU8sT0FBTyxLQUFLO0FBQUEsUUFDeEUsRUFBRSxLQUFLLGVBQWUsSUFBSSxNQUFNLElBQUksTUFBTSxPQUFPLEtBQUssT0FBTyxJQUFJO0FBQUEsTUFDbkU7QUFDQSxpQkFBVyxLQUFLLE9BQU87QUFDckIsY0FBTSxTQUFTLEtBQUssSUFBSSxNQUFNLEdBQUcsR0FBRyxFQUFFLEdBQUcsRUFBRSxTQUFTLElBQUk7QUFDeEQsYUFBSyxZQUFZLEtBQUssRUFBRSxRQUFRLE9BQU8sRUFBRSxPQUFPLFdBQVcsRUFBRSxPQUFPLElBQUksRUFBRSxJQUFJLElBQUksRUFBRSxHQUFHLENBQUM7QUFBQSxNQUMxRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLG1CQUF5QjtBQUMvQixZQUFNLFFBQW9CLENBQUMsU0FBUyxRQUFRLE9BQU87QUFDbkQsWUFBTSxTQUFtQztBQUFBLFFBQ3ZDLE9BQU87QUFBQSxRQUNQLE1BQU07QUFBQSxRQUNOLE9BQU87QUFBQSxNQUNUO0FBQ0EsWUFBTSxRQUFRLENBQUM7QUFFZixpQkFBVyxRQUFRLE9BQU87QUFDeEIsY0FBTSxZQUFZLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQztBQUN6QyxjQUFNLFlBQVksS0FBSyxJQUFJLFNBQVM7QUFDcEMsY0FBTSxhQUFhLEtBQUssSUFDckIsTUFBTSxHQUFHLEdBQUcsU0FBUyxVQUFVLG9CQUFvQixhQUFhLEVBQ2hFLFdBQVcsS0FBSztBQUNuQixjQUFNLGFBQWEsS0FBSyxJQUNyQixLQUFLLEdBQUcsR0FBRyxJQUFJO0FBQUEsVUFDZCxZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixXQUFXO0FBQUEsVUFDWCxPQUFPO0FBQUEsUUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsV0FBVyxLQUFLO0FBQ25CLGNBQU0sWUFBWSxLQUFLLElBQ3BCLEtBQUssR0FBRyxHQUFHLE9BQU8sSUFBSSxHQUFHO0FBQUEsVUFDeEIsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsV0FBVztBQUFBLFVBQ1gsT0FBTztBQUFBLFFBQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUNoQixjQUFNLFVBQVUsS0FBSyxJQUFJLEtBQUssR0FBRyxHQUFHLEtBQUssR0FBRyxFQUFFLGVBQWUsRUFBRSxlQUFlLEtBQUssQ0FBQztBQUVwRixnQkFBUSxHQUFHLGVBQWUsTUFBTSxLQUFLLGdCQUFnQixJQUFJLENBQUM7QUFFMUQsa0JBQVUsSUFBSSxDQUFDLFdBQVcsWUFBWSxZQUFZLFdBQVcsT0FBTyxDQUFDO0FBQ3JFLGFBQUssbUJBQW1CLElBQUksU0FBUztBQUVyQyxjQUFNLElBQUksSUFBSTtBQUFBLFVBQ1o7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFVBQ0E7QUFBQSxVQUNBLEdBQUc7QUFBQSxVQUNILEdBQUc7QUFBQSxVQUNILFFBQVE7QUFBQSxRQUNWO0FBQUEsTUFDRjtBQUVBLFdBQUssYUFBYTtBQUFBLElBQ3BCO0FBQUEsSUFFUSxtQkFBeUI7QUFDL0IsV0FBSyxzQkFBc0IsS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBRWxELFdBQUssV0FBVyxLQUFLLElBQUksU0FBUztBQUNsQyxXQUFLLFdBQVcsS0FBSyxJQUFJLFNBQVM7QUFFbEMsV0FBSyxhQUFhLEtBQUssSUFDcEIsS0FBSyxHQUFHLEdBQUcsZUFBZTtBQUFBLFFBQ3pCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsV0FBSyxhQUFhLEtBQUssSUFDcEIsS0FBSyxHQUFHLEdBQUcsb0JBQWU7QUFBQSxRQUN6QixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLFdBQUssYUFBYSxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsS0FBSyxFQUFFLEVBQUUsZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBQ3JGLFdBQUssYUFBYSxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsS0FBSyxFQUFFLEVBQUUsZUFBZSxFQUFFLGVBQWUsS0FBSyxDQUFDO0FBRXJGLFdBQUssV0FBVyxHQUFHLGVBQWUsTUFBTSxLQUFLLFlBQVksR0FBRyxDQUFDO0FBQzdELFdBQUssV0FBVyxHQUFHLGVBQWUsTUFBTSxLQUFLLFlBQVksR0FBRyxDQUFDO0FBRTdELFdBQUssb0JBQW9CLElBQUk7QUFBQSxRQUMzQixLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsTUFDUCxDQUFDO0FBQ0QsV0FBSyxtQkFBbUIsSUFBSSxLQUFLLG1CQUFtQjtBQUFBLElBQ3REO0FBQUEsSUFFUSx1QkFBNkI7QUFDbkMsV0FBSyxrQkFBa0IsS0FBSyxJQUN6QixLQUFLLEdBQUcsR0FBRyxpQ0FBaUM7QUFBQSxRQUMzQyxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxLQUFLLENBQUM7QUFDbkIsV0FBSyxtQkFBbUIsSUFBSSxLQUFLLGVBQWU7QUFFaEQsZUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsY0FBTSxNQUFNLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQztBQUNuQyxjQUFNLEtBQUssS0FBSyxJQUFJLFNBQVM7QUFDN0IsY0FBTSxNQUFNLEtBQUssSUFDZCxLQUFLLEdBQUcsR0FBRyxJQUFJO0FBQUEsVUFDZCxZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixXQUFXO0FBQUEsVUFDWCxPQUFPO0FBQUEsUUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLGNBQU0sTUFBTSxLQUFLLElBQ2QsS0FBSyxHQUFHLEdBQUcsSUFBSTtBQUFBLFVBQ2QsWUFBWTtBQUFBLFVBQ1osVUFBVTtBQUFBLFVBQ1YsV0FBVztBQUFBLFVBQ1gsT0FBTztBQUFBLFFBQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRztBQUVoQixZQUFJLElBQUksQ0FBQyxJQUFJLEtBQUssR0FBRyxDQUFDO0FBQ3RCLGFBQUssbUJBQW1CLElBQUksR0FBRztBQUMvQixhQUFLLHNCQUFzQixLQUFLLEdBQUc7QUFDbkMsYUFBSyxlQUFlLEtBQUssRUFBRTtBQUMzQixhQUFLLGlCQUFpQixLQUFLLEdBQUc7QUFDOUIsYUFBSyxrQkFBa0IsS0FBSyxHQUFHO0FBQUEsTUFDakM7QUFBQSxJQUNGO0FBQUEsSUFFUSx3QkFBOEI7QUFDcEMsV0FBSyxtQkFBbUIsS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDO0FBQy9DLFdBQUssWUFBWSxLQUFLLElBQUksU0FBUztBQUNuQyxXQUFLLGlCQUFpQixJQUFJLEtBQUssU0FBUztBQUV4QyxlQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixjQUFNLElBQUksS0FBSyxJQUNaLEtBQUssR0FBRyxHQUFHLEtBQUs7QUFBQSxVQUNmLFlBQVk7QUFBQSxVQUNaLFVBQVU7QUFBQSxVQUNWLFdBQVc7QUFBQSxVQUNYLE9BQU87QUFBQSxRQUNULENBQUMsRUFDQSxVQUFVLEdBQUc7QUFDaEIsYUFBSyxpQkFBaUIsS0FBSyxDQUFDO0FBQzVCLGFBQUssaUJBQWlCLElBQUksQ0FBQztBQUFBLE1BQzdCO0FBRUEsV0FBSyxnQkFBZ0IsS0FBSyxJQUN2QixLQUFLLEdBQUcsR0FBRyxLQUFLO0FBQUEsUUFDZixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBQ2hCLFdBQUssaUJBQWlCLElBQUksS0FBSyxhQUFhO0FBRTVDLFlBQU0sU0FBUyxLQUFLLElBQ2pCLEtBQUssR0FBRyxHQUFHLEtBQUs7QUFBQSxRQUNmLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUcsRUFDYixRQUFRLFFBQVE7QUFDbkIsV0FBSyxpQkFBaUIsSUFBSSxNQUFNO0FBR2hDLFdBQUssa0JBQWtCLEtBQUssZ0JBQWdCLEdBQUcsR0FBRyxJQUFJLElBQUksU0FBUyxJQUFJLE1BQU07QUFDM0UscUJBQWEsWUFBWTtBQUN6QixhQUFLLGlCQUFpQixDQUFDO0FBQ3ZCLGFBQUssdUJBQXVCO0FBQUEsTUFDOUIsQ0FBQztBQUNELFdBQUssaUJBQWlCLElBQUksS0FBSyxlQUFlO0FBRTlDLFdBQUssbUJBQW1CLElBQUksS0FBSyxnQkFBZ0I7QUFBQSxJQUNuRDtBQUFBLElBRVEsdUJBQTZCO0FBQ25DLFdBQUssZUFBZSxLQUFLLElBQUksU0FBUztBQUN0QyxXQUFLLG1CQUFtQixLQUFLLElBQUksTUFBTSxHQUFHLEdBQUcsWUFBWSxFQUFFLFVBQVUsS0FBSyxHQUFHO0FBQzdFLFdBQUssaUJBQWlCLEtBQUssSUFDeEIsS0FBSyxHQUFHLEdBQUcsS0FBSyxhQUFhO0FBQUEsUUFDNUIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLFFBQ1AsVUFBVSxFQUFFLE9BQU8sSUFBSTtBQUFBLE1BQ3pCLENBQUMsRUFDQSxVQUFVLEdBQUcsR0FBRztBQUVuQixXQUFLLG1CQUFtQixJQUFJLENBQUMsS0FBSyxjQUFjLEtBQUssa0JBQWtCLEtBQUssY0FBYyxDQUFDO0FBQUEsSUFDN0Y7QUFBQSxJQUVRLFlBQWtCO0FBQ3hCLFdBQUssZUFBZSxLQUFLLElBQUksVUFBVSxHQUFHLENBQUM7QUFDM0MsV0FBSyxRQUFRLEtBQUssSUFBSSxTQUFTO0FBQy9CLFdBQUssYUFBYSxJQUFJLEtBQUssS0FBSztBQUVoQyxXQUFLLGVBQWUsS0FBSyxJQUN0QixLQUFLLEdBQUcsR0FBRyxnQ0FBMkI7QUFBQSxRQUNyQyxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHLEdBQUc7QUFFbkIsV0FBSyxlQUFlLEtBQUssSUFDdEIsS0FBSyxHQUFHLEdBQUcsWUFBWTtBQUFBLFFBQ3RCLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEtBQUssR0FBRztBQUVyQixXQUFLLGNBQWMsS0FBSyxJQUNyQixLQUFLLEdBQUcsR0FBRyxXQUFRO0FBQUEsUUFDbEIsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRyxHQUFHO0FBRW5CLFdBQUssa0JBQWtCLEtBQUssSUFDekIsS0FBSyxHQUFHLEdBQUcsS0FBSztBQUFBLFFBQ2YsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRyxHQUFHO0FBRW5CLGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGNBQU0sT0FBTyxLQUFLLElBQ2YsTUFBTSxHQUFHLEdBQUcsbUJBQW1CLENBQUMsRUFDaEMsVUFBVSxHQUFHLEVBQ2IsU0FBUyxJQUFJO0FBQ2hCLGFBQUssaUJBQWlCLEtBQUssSUFBSTtBQUMvQixhQUFLLGFBQWEsSUFBSSxJQUFJO0FBQUEsTUFDNUI7QUFFQSxXQUFLLG1CQUFtQixLQUFLLGdCQUFnQixHQUFHLEdBQUcsSUFBSSxJQUFJLFNBQVMsSUFBSSxNQUFNO0FBQzVFLGNBQU0sUUFBUSxhQUFhLFdBQVc7QUFDdEMsYUFBSyxZQUFZLFFBQVEsUUFBUSxVQUFVLE9BQU87QUFBQSxNQUNwRCxDQUFDO0FBQ0QsV0FBSyxjQUFjLEtBQUssaUJBQWlCLFVBQVUsT0FBTztBQUUxRCxXQUFLLG1CQUFtQixLQUFLLGdCQUFnQixHQUFHLEdBQUcsSUFBSSxJQUFJLEtBQUssSUFBSSxNQUFNO0FBQ3hFLHFCQUFhLFlBQVk7QUFDekIsYUFBSyxjQUFjLENBQUMsS0FBSztBQUN6QixhQUFLLFlBQVksV0FBVyxLQUFLLFdBQVc7QUFBQSxNQUM5QyxDQUFDO0FBRUQsV0FBSyxhQUFhLElBQUk7QUFBQSxRQUNwQixLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsUUFDTCxLQUFLO0FBQUEsTUFDUCxDQUFDO0FBQUEsSUFDSDtBQUFBLElBRVEsZ0JBQ04sR0FDQSxHQUNBLEdBQ0EsR0FDQSxPQUNBLFVBQ0EsU0FDQSxVQUErQixTQUNEO0FBQzlCLFlBQU0sSUFBSSxLQUFLLElBQUksVUFBVSxHQUFHLENBQUM7QUFDakMsWUFBTSxLQUFLLEtBQUssSUFBSSxTQUFTO0FBQzdCLFlBQU0sT0FBTyxDQUFDLFlBQXFCO0FBQ2pDLFdBQUcsTUFBTTtBQUNULGNBQU0sT0FDSixZQUFZLFlBQ1IsVUFDRSxVQUNBLFVBQ0YsVUFDRSxVQUNBO0FBQ1IsY0FBTSxTQUFTLFlBQVksWUFBWSxXQUFXO0FBQ2xELFdBQUcsVUFBVSxTQUFVLEdBQUc7QUFDMUIsV0FBRyxnQkFBZ0IsQ0FBQyxJQUFJLEdBQUcsQ0FBQyxJQUFJLElBQUksR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUM5QyxXQUFHLFVBQVUsTUFBTSxDQUFDO0FBQ3BCLFdBQUcsZ0JBQWdCLENBQUMsSUFBSSxHQUFHLENBQUMsSUFBSSxHQUFHLEdBQUcsR0FBRyxDQUFDO0FBQzFDLFdBQUcsVUFBVSxHQUFHLFFBQVEsQ0FBQztBQUN6QixXQUFHLGtCQUFrQixDQUFDLElBQUksR0FBRyxDQUFDLElBQUksR0FBRyxHQUFHLEdBQUcsQ0FBQztBQUFBLE1BQzlDO0FBQ0EsV0FBSyxLQUFLO0FBRVYsWUFBTSxPQUFPLEtBQUssSUFDZixLQUFLLEdBQUcsR0FBRyxPQUFPO0FBQUEsUUFDakIsWUFBWTtBQUFBLFFBQ1osVUFBVSxHQUFHLFFBQVE7QUFBQSxRQUNyQixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsUUFDUCxRQUFRLEVBQUUsU0FBUyxHQUFHLFNBQVMsR0FBRyxPQUFPLFdBQVcsTUFBTSxHQUFHLE1BQU0sS0FBSztBQUFBLE1BQzFFLENBQUMsRUFDQSxVQUFVLEdBQUcsRUFDYixRQUFRLE9BQU87QUFFbEIsWUFBTSxPQUFPLEtBQUssSUFDZixLQUFLLEdBQUcsR0FBRyxLQUFLLElBQUksR0FBRyxFQUFFLEdBQUcsS0FBSyxJQUFJLEdBQUcsRUFBRSxDQUFDLEVBQzNDLGVBQWUsRUFBRSxlQUFlLEtBQUssQ0FBQztBQUV6QyxXQUFLLEdBQUcsZUFBZSxNQUFNO0FBQzNCLGFBQUssSUFBSTtBQUNULGdCQUFRO0FBQUEsTUFDVixDQUFDO0FBQ0QsV0FBSyxHQUFHLGFBQWEsTUFBTSxLQUFLLEtBQUssQ0FBQztBQUN0QyxXQUFLLEdBQUcsY0FBYyxNQUFNLEtBQUssS0FBSyxDQUFDO0FBRXZDLFFBQUUsSUFBSSxDQUFDLElBQUksTUFBTSxJQUFJLENBQUM7QUFDdEIsYUFBTztBQUFBLElBQ1Q7QUFBQSxJQUVRLHFCQUEyQjtBQUNqQyxXQUFLLGVBQWUsS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDLEVBQUUsU0FBUyxFQUFFO0FBRXhELFlBQU0sV0FBVyxLQUFLLElBQUksVUFBVSxHQUFHLEdBQUcsTUFBTSxLQUFLLFNBQVUsSUFBSSxFQUFFLFFBQVEsVUFBVTtBQUN2RixlQUFTLGVBQWU7QUFFeEIsWUFBTSxPQUFPLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQyxFQUFFLFFBQVEsTUFBTTtBQUNwRCxZQUFNLFNBQVMsS0FBSyxJQUFJLFNBQVMsRUFBRSxRQUFRLFFBQVE7QUFDbkQsWUFBTSxXQUFXLEtBQUssSUFBSSxNQUFNLE1BQU0sR0FBRyxZQUFZLEVBQUUsU0FBUyxJQUFJLEVBQUUsUUFBUSxVQUFVO0FBQ3hGLFlBQU0sV0FBVyxLQUFLLElBQUksTUFBTSxLQUFLLEtBQUssaUJBQWlCLEVBQUUsU0FBUyxJQUFJLEVBQUUsU0FBUyxJQUFJLEVBQUUsUUFBUSxVQUFVO0FBRTdHLFlBQU0sUUFBUSxLQUFLLElBQ2hCLEtBQUssSUFBSSxLQUFLLDRCQUE0QjtBQUFBLFFBQ3pDLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxRQUNQLE9BQU87QUFBQSxRQUNQLGFBQWE7QUFBQSxNQUNmLENBQUMsRUFDQSxVQUFVLEdBQUcsRUFDYixRQUFRLE9BQU87QUFFbEIsWUFBTSxXQUFXLEtBQUssSUFDbkIsS0FBSyxJQUFJLEdBQUcsNEdBQTRHO0FBQUEsUUFDdkgsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsT0FBTztBQUFBLFFBQ1AsT0FBTztBQUFBLFFBQ1AsYUFBYTtBQUFBLE1BQ2YsQ0FBQyxFQUNBLFVBQVUsR0FBRyxFQUNiLFFBQVEsVUFBVTtBQUVyQixZQUFNLFdBQVcsS0FBSztBQUFBLFFBQ3BCO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBLE1BQU0sS0FBSyxVQUFVO0FBQUEsUUFDckI7QUFBQSxNQUNGLEVBQUUsUUFBUSxVQUFVO0FBRXBCLFdBQUssSUFBSSxDQUFDLFFBQVEsVUFBVSxVQUFVLE9BQU8sVUFBVSxRQUFRLENBQUM7QUFDaEUsV0FBSyxhQUFhLElBQUksQ0FBQyxVQUFVLElBQUksQ0FBQztBQUFBLElBQ3hDO0FBQUEsSUFFUSxzQkFBNEI7QUFDbEMsV0FBSyxnQkFBZ0IsS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDLEVBQUUsU0FBUyxFQUFFLEVBQUUsV0FBVyxLQUFLO0FBQzNFLFlBQU0sV0FBVyxLQUFLLElBQUksVUFBVSxHQUFHLEdBQUcsTUFBTSxLQUFLLFNBQVUsSUFBSSxFQUFFLFFBQVEsVUFBVTtBQUN2RixlQUFTLGVBQWU7QUFFeEIsWUFBTSxPQUFPLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQyxFQUFFLFFBQVEsTUFBTTtBQUNwRCxZQUFNLFNBQVMsS0FBSyxJQUFJLFNBQVMsRUFBRSxRQUFRLFFBQVE7QUFDbkQsWUFBTSxVQUFVLEtBQUssSUFDbEIsS0FBSyxHQUFHLEtBQUsscUJBQXFCO0FBQUEsUUFDakMsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRyxFQUNiLFFBQVEsU0FBUztBQUVwQixZQUFNLGNBQWMsS0FBSyxJQUN0QixNQUFNLEdBQUcsS0FBSyxtQkFBbUIsQ0FBQyxFQUNsQyxVQUFVLEtBQUssSUFBSSxFQUNuQixTQUFTLElBQUksRUFDYixRQUFRLGFBQWE7QUFDeEIsWUFBTSxhQUFhLEtBQUssSUFDckIsS0FBSyxHQUFHLElBQUksMkJBQTJCO0FBQUEsUUFDdEMsWUFBWTtBQUFBLFFBQ1osVUFBVTtBQUFBLFFBQ1YsV0FBVztBQUFBLFFBQ1gsT0FBTztBQUFBLE1BQ1QsQ0FBQyxFQUNBLFVBQVUsR0FBRyxFQUNiLFFBQVEsWUFBWTtBQUV2QixZQUFNLFlBQVksS0FBSyxJQUNwQixLQUFLLEdBQUcsSUFBSSw2Q0FBcUM7QUFBQSxRQUNoRCxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsUUFDUCxXQUFXO0FBQUEsTUFDYixDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsUUFBUSxXQUFXO0FBRXRCLFlBQU0sVUFBVSxLQUFLO0FBQUEsUUFDbkI7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0EsTUFBTSxLQUFLLFVBQVU7QUFBQSxRQUNyQjtBQUFBLE1BQ0YsRUFBRSxRQUFRLFNBQVM7QUFFbkIsV0FBSyxJQUFJLENBQUMsUUFBUSxTQUFTLGFBQWEsWUFBWSxXQUFXLE9BQU8sQ0FBQztBQUN2RSxXQUFLLGNBQWMsSUFBSSxDQUFDLFVBQVUsSUFBSSxDQUFDO0FBQUEsSUFDekM7QUFBQSxJQUVRLHdCQUE4QjtBQUNwQyxXQUFLLGtCQUFrQixLQUFLLElBQUksVUFBVSxHQUFHLENBQUMsRUFBRSxTQUFTLEVBQUUsRUFBRSxXQUFXLEtBQUs7QUFDN0UsWUFBTSxXQUFXLEtBQUssSUFBSSxVQUFVLEdBQUcsR0FBRyxNQUFNLEtBQUssU0FBVSxJQUFJLEVBQUUsUUFBUSxVQUFVO0FBQ3ZGLGVBQVMsZUFBZTtBQUV4QixZQUFNLE9BQU8sS0FBSyxJQUFJLFVBQVUsR0FBRyxDQUFDLEVBQUUsUUFBUSxNQUFNO0FBQ3BELFlBQU0sU0FBUyxLQUFLLElBQUksU0FBUyxFQUFFLFFBQVEsUUFBUTtBQUNuRCxZQUFNLFVBQVUsS0FBSyxJQUNsQixLQUFLLEdBQUcsTUFBTSxzQkFBc0I7QUFBQSxRQUNuQyxZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixXQUFXO0FBQUEsUUFDWCxPQUFPO0FBQUEsTUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLFlBQU0sVUFBVSxLQUFLLElBQ2xCLEtBQUssR0FBRyxLQUFLLElBQUk7QUFBQSxRQUNoQixZQUFZO0FBQUEsUUFDWixVQUFVO0FBQUEsUUFDVixPQUFPO0FBQUEsUUFDUCxPQUFPO0FBQUEsUUFDUCxhQUFhO0FBQUEsTUFDZixDQUFDLEVBQ0EsVUFBVSxHQUFHLEVBQ2IsUUFBUSxTQUFTO0FBRXBCLFlBQU0sWUFBWSxLQUFLO0FBQUEsUUFDckI7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0E7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBQ0EsTUFBTTtBQUNKLHVCQUFhLFlBQVk7QUFDekIsZUFBSyxXQUFXO0FBQUEsUUFDbEI7QUFBQSxRQUNBO0FBQUEsTUFDRjtBQUVBLFdBQUssSUFBSSxDQUFDLFFBQVEsU0FBUyxTQUFTLFNBQVMsQ0FBQztBQUM5QyxXQUFLLGdCQUFnQixJQUFJLENBQUMsVUFBVSxJQUFJLENBQUM7QUFBQSxJQUMzQztBQUFBLElBRVEsb0JBQTBCO0FBQ2hDLFdBQUssY0FBYyxLQUFLLElBQUksVUFBVSxHQUFHLENBQUMsRUFBRSxTQUFTLEVBQUUsRUFBRSxXQUFXLEtBQUs7QUFDekUsWUFBTSxXQUFXLEtBQUssSUFBSSxVQUFVLEdBQUcsR0FBRyxNQUFNLEtBQUssU0FBVSxJQUFJLEVBQUUsUUFBUSxVQUFVO0FBQ3ZGLGVBQVMsZUFBZTtBQUN4QixlQUFTLEdBQUcsZUFBZSxNQUFNO0FBQy9CLGFBQUssY0FBYztBQUNuQixhQUFLLFlBQVksV0FBVyxLQUFLO0FBQUEsTUFDbkMsQ0FBQztBQUVELFlBQU0sT0FBTyxLQUFLLElBQUksVUFBVSxHQUFHLENBQUMsRUFBRSxRQUFRLE1BQU07QUFDcEQsWUFBTSxTQUFTLEtBQUssSUFBSSxTQUFTLEVBQUUsUUFBUSxRQUFRO0FBQ25ELFlBQU0sUUFBUSxLQUFLLElBQ2hCLEtBQUssR0FBRyxLQUFLLDhCQUE4QjtBQUFBLFFBQzFDLFlBQVk7QUFBQSxRQUNaLFVBQVU7QUFBQSxRQUNWLFdBQVc7QUFBQSxRQUNYLE9BQU87QUFBQSxNQUNULENBQUMsRUFDQSxVQUFVLEdBQUc7QUFFaEIsWUFBTSxPQUFPLEtBQUssSUFDZjtBQUFBLFFBQ0M7QUFBQSxRQUNBO0FBQUEsUUFDQTtBQUFBLFFBS0E7QUFBQSxVQUNFLFlBQVk7QUFBQSxVQUNaLFVBQVU7QUFBQSxVQUNWLE9BQU87QUFBQSxVQUNQLGFBQWE7QUFBQSxRQUNmO0FBQUEsTUFDRixFQUNDLFVBQVUsR0FBRztBQUVoQixZQUFNLFdBQVcsS0FBSyxnQkFBZ0IsR0FBRyxJQUFJLEtBQUssSUFBSSxXQUFXLElBQUksTUFBTTtBQUN6RSxxQkFBYSxZQUFZO0FBQ3pCLGFBQUssY0FBYztBQUNuQixhQUFLLFlBQVksV0FBVyxLQUFLO0FBQUEsTUFDbkMsQ0FBQztBQUVELFdBQUssSUFBSSxDQUFDLFFBQVEsT0FBTyxNQUFNLFFBQVEsQ0FBQztBQUN4QyxXQUFLLFlBQVksSUFBSSxDQUFDLFVBQVUsSUFBSSxDQUFDO0FBQUEsSUFDdkM7QUFBQSxJQUVRLGdCQUFzQjtBQUM1QixXQUFLLE1BQU0sVUFBVSxHQUFHLFdBQVcsQ0FBQyxPQUFzQjtBQUN4RCxZQUFJLEtBQUssV0FBVyxZQUFZLEdBQUcsUUFBUSxXQUFXLEdBQUcsUUFBUSxNQUFNO0FBQ3JFLGVBQUssVUFBVTtBQUNmO0FBQUEsUUFDRjtBQUNBLFlBQUksS0FBSyxXQUFXLFVBQVc7QUFFL0IsWUFBSSxLQUFLLFVBQVUsYUFBYTtBQUM5QixjQUFJLEdBQUcsUUFBUSxPQUFPLEdBQUcsUUFBUSxLQUFLO0FBQ3BDLGlCQUFLLFlBQVksR0FBRztBQUFBLFVBQ3RCLFdBQVcsR0FBRyxRQUFRLE9BQU8sR0FBRyxRQUFRLEtBQUs7QUFDM0MsaUJBQUssWUFBWSxHQUFHO0FBQUEsVUFDdEIsV0FBVyxHQUFHLFFBQVEsS0FBSztBQUN6QixpQkFBSyxZQUFZLEtBQUssbUJBQW1CLE1BQU0sTUFBTSxHQUFHO0FBQUEsVUFDMUQsV0FBVyxHQUFHLFFBQVEsZUFBZSxHQUFHLFFBQVEsVUFBVTtBQUN4RCxpQkFBSyxpQkFBaUIsQ0FBQztBQUN2QixpQkFBSyx1QkFBdUI7QUFBQSxVQUM5QixXQUFXLEdBQUcsUUFBUSxPQUFPLEtBQUssTUFBTSxTQUFTLE1BQU07QUFDckQsaUJBQUssbUJBQW1CLEtBQUssTUFBTSxJQUFJO0FBQUEsVUFDekMsV0FBVyxHQUFHLFFBQVEsT0FBTyxLQUFLLE1BQU0sVUFBVSxNQUFNO0FBQ3RELGlCQUFLLG1CQUFtQixLQUFLLE1BQU0sS0FBSztBQUFBLFVBQzFDLFdBQVcsR0FBRyxRQUFRLE9BQU8sS0FBSyxNQUFNLFVBQVUsTUFBTTtBQUN0RCxpQkFBSyxtQkFBbUIsS0FBSyxNQUFNLEtBQUs7QUFBQSxVQUMxQztBQUFBLFFBQ0YsV0FBVyxLQUFLLFVBQVUsYUFBYSxHQUFHLFFBQVEsV0FBVyxHQUFHLFFBQVEsTUFBTTtBQUM1RSxlQUFLLFVBQVU7QUFBQSxRQUNqQjtBQUFBLE1BQ0YsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVPLFlBQWtCO0FBQ3ZCLG1CQUFhLGtCQUFrQjtBQUMvQixtQkFBYSxjQUFjLENBQUM7QUFDNUIsV0FBSyxTQUFTO0FBQ2QsV0FBSyxhQUFhLFdBQVcsS0FBSztBQUNsQyxXQUFLLGdCQUFnQixXQUFXLEtBQUs7QUFDckMsV0FBSyxjQUFjLFdBQVcsS0FBSztBQUNuQyxXQUFLLFVBQVUsR0FBRyxJQUFJO0FBQUEsSUFDeEI7QUFBQSxJQUVRLGFBQW1CO0FBQ3pCLFdBQUssUUFBUTtBQUNiLFdBQUssYUFBYTtBQUNsQixXQUFLLGNBQWM7QUFDbkIsV0FBSyxrQkFBa0IsQ0FBQztBQUN4QixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLFNBQVM7QUFDZCxXQUFLLGdCQUFnQixXQUFXLEtBQUs7QUFDckMsV0FBSyxjQUFjLFdBQVcsS0FBSztBQUNuQyxXQUFLLFVBQVUsR0FBRyxJQUFJO0FBQUEsSUFDeEI7QUFBQSxJQUVRLGVBQTRCO0FBQ2xDLGFBQU8sY0FBYyxLQUFLLElBQUksS0FBSyxZQUFZLGNBQWMsU0FBUyxDQUFDLENBQUM7QUFBQSxJQUMxRTtBQUFBLElBRVEsVUFBVSxPQUFlLFlBQVksTUFBWTtBQUN2RCxXQUFLLGFBQWEsS0FBSyxJQUFJLEdBQUcsS0FBSyxJQUFJLE9BQU8sY0FBYyxTQUFTLENBQUMsQ0FBQztBQUN2RSxXQUFLLFFBQVE7QUFDYixXQUFLLFFBQVEsRUFBRSxPQUFPLE1BQU0sTUFBTSxNQUFNLE9BQU8sS0FBSztBQUNwRCxXQUFLLGtCQUFrQixFQUFFLE9BQU8sTUFBTSxNQUFNLE1BQU0sT0FBTyxLQUFLO0FBQzlELFdBQUssb0JBQW9CLENBQUM7QUFDMUIsV0FBSyxtQkFBbUIsTUFBTTtBQUM5QixXQUFLLGlCQUFpQjtBQUN0QixXQUFLLGlCQUFpQixDQUFDO0FBQ3ZCLFdBQUssb0JBQW9CO0FBQ3pCLFdBQUssY0FBYztBQUNuQixXQUFLLGdCQUFnQjtBQUNyQixXQUFLLGNBQWMsV0FBVyxLQUFLO0FBRW5DLFVBQUksV0FBVztBQUNiLGFBQUssUUFBUSx3REFBd0QsUUFBUTtBQUFBLE1BQy9FO0FBRUEsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxzQkFBc0I7QUFDM0IsV0FBSyx1QkFBdUI7QUFDNUIsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxXQUFXO0FBQ2hCLFdBQUssWUFBWTtBQUFBLElBQ25CO0FBQUEsSUFFUSxvQkFBMEI7QUFDaEMsaUJBQVcsT0FBTyxLQUFLLFlBQVk7QUFDakMsWUFBSSxVQUFVLFFBQVE7QUFBQSxNQUN4QjtBQUNBLFdBQUssYUFBYSxDQUFDO0FBRW5CLFlBQU0sTUFBTSxLQUFLLGFBQWE7QUFDOUIsVUFBSSxLQUFLLFFBQVEsQ0FBQyxPQUFPLFFBQVE7QUFDL0IsY0FBTSxZQUFZLEtBQUssSUFBSSxVQUFVLEdBQUcsQ0FBQztBQUN6QyxjQUFNLGFBQWEsS0FBSyxJQUFJLE9BQU8sR0FBRyxHQUFHLElBQUksVUFBVSxDQUFDLEVBQUUsZUFBZSxHQUFHLFVBQVUsQ0FBQztBQUN2RixjQUFNLGFBQWEsS0FBSyxJQUFJLE1BQU0sR0FBRyxHQUFHLGFBQWE7QUFDckQsY0FBTSxhQUFhLEtBQUssSUFDckIsS0FBSyxHQUFHLEdBQUcsT0FBTyxLQUFLLEdBQUc7QUFBQSxVQUN6QixZQUFZO0FBQUEsVUFDWixVQUFVO0FBQUEsVUFDVixXQUFXO0FBQUEsVUFDWCxPQUFPO0FBQUEsUUFDVCxDQUFDLEVBQ0EsVUFBVSxHQUFHO0FBRWhCLGtCQUFVLElBQUksQ0FBQyxZQUFZLFlBQVksVUFBVSxDQUFDO0FBQ2xELGtCQUFVLFFBQVEsSUFBSSxFQUFFO0FBQ3hCLGtCQUFVLGVBQWUsRUFBRSxlQUFlLE1BQU0sV0FBVyxLQUFLLENBQUM7QUFFakUsY0FBTSxRQUF5QjtBQUFBLFVBQzdCLFdBQVc7QUFBQSxVQUNYO0FBQUEsVUFDQSxNQUFNO0FBQUEsVUFDTjtBQUFBLFVBQ0E7QUFBQSxVQUNBO0FBQUEsVUFDQTtBQUFBLFVBQ0EsT0FBTztBQUFBLFVBQ1AsT0FBTztBQUFBLFVBQ1AsVUFBVTtBQUFBLFFBQ1o7QUFFQSxZQUFJLFlBQVk7QUFFaEIsa0JBQVUsR0FBRyxlQUFlLE1BQU07QUFDaEMsY0FBSSxLQUFLLFdBQVcsYUFBYSxLQUFLLFVBQVUsV0FBVyxNQUFNLEtBQU07QUFDdkUsdUJBQWEsa0JBQWtCO0FBQy9CLHVCQUFhLGVBQWU7QUFDNUIsc0JBQVk7QUFDWixlQUFLLG9CQUFvQixLQUFLLHNCQUFzQixNQUFNLE9BQU87QUFDakUsZUFBSyxzQkFBc0I7QUFBQSxRQUM3QixDQUFDO0FBRUQsa0JBQVUsR0FBRyxhQUFhLE1BQU07QUFDOUIsY0FBSSxLQUFLLFdBQVcsYUFBYSxLQUFLLFVBQVUsV0FBVyxNQUFNLEtBQU07QUFDdkUsZ0JBQU0sV0FBVztBQUNqQixlQUFLLG9CQUFvQjtBQUN6QixlQUFLLG1CQUFtQixXQUFXLFNBQVM7QUFDNUMsb0JBQVUsU0FBUyxHQUFHO0FBQ3RCLGVBQUssc0JBQXNCO0FBQUEsUUFDN0IsQ0FBQztBQUVELGtCQUFVLEdBQUcsUUFBUSxDQUFDLFVBQWdDLE9BQWUsVUFBa0I7QUFDckYsY0FBSSxDQUFDLE1BQU0sU0FBVTtBQUNyQixjQUFJLGVBQUFBLFFBQU8sS0FBSyxTQUFTLFFBQVEsT0FBTyxPQUFPLE1BQU0sT0FBTyxNQUFNLEtBQUssSUFBSSxJQUFJO0FBQzdFLHdCQUFZO0FBQUEsVUFDZDtBQUNBLG9CQUFVLFlBQVksT0FBTyxLQUFLO0FBQUEsUUFDcEMsQ0FBQztBQUVELGtCQUFVLEdBQUcsV0FBVyxNQUFNO0FBQzVCLGNBQUksQ0FBQyxNQUFNLFNBQVU7QUFDckIsZ0JBQU0sV0FBVztBQUNqQixvQkFBVSxTQUFTLENBQUM7QUFFcEIsY0FBSSxXQUFXO0FBQ2Isa0JBQU0sV0FBVyxLQUFLLHFCQUFxQixVQUFVLEdBQUcsVUFBVSxDQUFDO0FBQ25FLGdCQUFJLFVBQVU7QUFDWixtQkFBSyxzQkFBc0IsS0FBSyxRQUFRO0FBQ3hDO0FBQUEsWUFDRjtBQUFBLFVBQ0Y7QUFFQSxlQUFLLE9BQU8sSUFBSTtBQUFBLFlBQ2QsU0FBUztBQUFBLFlBQ1QsR0FBRyxNQUFNO0FBQUEsWUFDVCxHQUFHLE1BQU07QUFBQSxZQUNULFVBQVU7QUFBQSxZQUNWLE1BQU07QUFBQSxVQUNSLENBQUM7QUFBQSxRQUNILENBQUM7QUFFRCxhQUFLLG1CQUFtQixJQUFJLFNBQVM7QUFDckMsYUFBSyxXQUFXLEtBQUssS0FBSztBQUFBLE1BQzVCLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFUSxxQkFBcUIsUUFBZ0IsUUFBaUM7QUFDNUUsWUFBTSxRQUFvQixDQUFDLFNBQVMsUUFBUSxPQUFPO0FBQ25ELFVBQUksT0FBd0I7QUFDNUIsVUFBSSxXQUFXO0FBQ2YsaUJBQVcsS0FBSyxPQUFPO0FBQ3JCLGNBQU0sT0FBTyxLQUFLLFdBQVcsQ0FBQztBQUM5QixjQUFNLElBQUksZUFBQUEsUUFBTyxLQUFLLFNBQVMsUUFBUSxRQUFRLFFBQVEsS0FBSyxHQUFHLEtBQUssQ0FBQztBQUNyRSxZQUFJLElBQUksS0FBSyxTQUFTLFFBQVEsSUFBSSxVQUFVO0FBQzFDLHFCQUFXO0FBQ1gsaUJBQU87QUFBQSxRQUNUO0FBQUEsTUFDRjtBQUNBLGFBQU87QUFBQSxJQUNUO0FBQUEsSUFFUSxnQkFBZ0IsTUFBc0I7QUFDNUMsVUFBSSxLQUFLLFdBQVcsVUFBVztBQUMvQixtQkFBYSxrQkFBa0I7QUFFL0IsVUFBSSxLQUFLLFVBQVUsU0FBUztBQUMxQixZQUFJLEtBQUssc0JBQXNCLE1BQU07QUFDbkMsZUFBSyxzQkFBc0IsS0FBSyxtQkFBbUIsSUFBSTtBQUN2RDtBQUFBLFFBQ0Y7QUFFQSxZQUFJLEtBQUssTUFBTSxJQUFJLE1BQU0sTUFBTTtBQUM3QixlQUFLLGdCQUFnQixJQUFJO0FBQ3pCLHVCQUFhLGVBQWU7QUFDNUIsZUFBSyxjQUFjO0FBQ25CLGVBQUssUUFBUSx1REFBdUQsUUFBUTtBQUM1RSxlQUFLLGtCQUFrQjtBQUN2QixlQUFLLHNCQUFzQjtBQUFBLFFBQzdCO0FBQUEsTUFDRixXQUFXLEtBQUssVUFBVSxhQUFhO0FBQ3JDLGNBQU0sTUFBTSxLQUFLLE1BQU0sSUFBSTtBQUMzQixZQUFJLFFBQVEsTUFBTTtBQUNoQixlQUFLLG1CQUFtQixLQUFLLElBQUk7QUFBQSxRQUNuQztBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsSUFFUSxnQkFBZ0IsTUFBc0I7QUFDNUMsWUFBTSxTQUFTLEtBQUssZ0JBQWdCLElBQUk7QUFDeEMsVUFBSSxXQUFXLFFBQVEsS0FBSyxXQUFXLE1BQU0sR0FBRztBQUM5QyxjQUFNLE1BQU0sS0FBSyxXQUFXLE1BQU07QUFDbEMsWUFBSSxPQUFPO0FBQ1gsWUFBSSxVQUFVLFdBQVcsSUFBSTtBQUM3QixZQUFJLFVBQVUsWUFBWSxJQUFJLE9BQU8sSUFBSSxLQUFLO0FBQUEsTUFDaEQ7QUFDQSxXQUFLLE1BQU0sSUFBSSxJQUFJO0FBQ25CLFdBQUssZ0JBQWdCLElBQUksSUFBSTtBQUFBLElBQy9CO0FBQUEsSUFFUSxzQkFBc0IsV0FBbUIsTUFBc0I7QUFDckUsWUFBTSxNQUFNLEtBQUssV0FBVyxTQUFTO0FBQ3JDLFVBQUksQ0FBQyxPQUFPLElBQUksS0FBTTtBQUd0QixVQUFJLEtBQUssTUFBTSxJQUFJLE1BQU0sTUFBTTtBQUM3QixhQUFLLGdCQUFnQixJQUFJO0FBQUEsTUFDM0I7QUFFQSxVQUFJLE9BQU87QUFDWCxVQUFJLFVBQVUsV0FBVyxLQUFLO0FBQzlCLFdBQUssTUFBTSxJQUFJLElBQUksSUFBSTtBQUN2QixXQUFLLGdCQUFnQixJQUFJLElBQUk7QUFDN0IsV0FBSyxvQkFBb0I7QUFDekIsV0FBSyxjQUFjO0FBRW5CLG1CQUFhLGNBQWM7QUFDM0IsV0FBSyxlQUFlLElBQUk7QUFDeEIsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxzQkFBc0I7QUFDM0IsV0FBSyxnQkFBZ0I7QUFBQSxJQUN2QjtBQUFBLElBRU8sVUFBVSxNQUFnQixPQUFxQjtBQUNwRCxVQUFJLEtBQUssV0FBVyxhQUFhLEtBQUssVUFBVSxRQUFTO0FBQ3pELFlBQU0sTUFBTSxLQUFLLFdBQVcsVUFBVSxDQUFDLE1BQU0sQ0FBQyxFQUFFLFFBQVEsRUFBRSxVQUFVLEtBQUs7QUFDekUsVUFBSSxRQUFRLElBQUk7QUFDZCxhQUFLLHNCQUFzQixLQUFLLElBQUk7QUFBQSxNQUN0QztBQUFBLElBQ0Y7QUFBQSxJQUVRLGVBQWUsTUFBc0I7QUFDM0MsWUFBTSxPQUFPLEtBQUssV0FBVyxJQUFJO0FBQ2pDLFdBQUssVUFBVSxTQUFTLElBQUk7QUFDNUIsV0FBSyxPQUFPLElBQUk7QUFBQSxRQUNkLFNBQVMsS0FBSztBQUFBLFFBQ2QsUUFBUTtBQUFBLFFBQ1IsUUFBUTtBQUFBLFFBQ1IsVUFBVTtBQUFBLFFBQ1YsTUFBTTtBQUFBLE1BQ1IsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVRLGtCQUF3QjtBQUM5QixVQUFJLEtBQUssTUFBTSxVQUFVLFFBQVEsS0FBSyxNQUFNLFNBQVMsUUFBUSxLQUFLLE1BQU0sVUFBVSxNQUFNO0FBQ3RGO0FBQUEsTUFDRjtBQUVBLFVBQUksYUFBYSxLQUFLLEtBQUssR0FBRztBQUM1QixhQUFLLGNBQWM7QUFDbkIsYUFBSyxRQUFRO0FBQ2IsYUFBSyxvQkFBb0IsdUJBQXVCLEtBQUssS0FBSztBQUMxRCxhQUFLLG1CQUFtQixNQUFNO0FBQzlCLGFBQUssaUJBQWlCLENBQUM7QUFDdkIsYUFBSyxpQkFBaUI7QUFDdEIsYUFBSyxnQkFBZ0IsS0FBSyxJQUFJLEtBQUssS0FBSyxnQkFBZ0IsSUFBSTtBQUU1RCxxQkFBYSxjQUFjLENBQUM7QUFDNUIsYUFBSyxjQUFjLElBQUk7QUFDdkIsYUFBSyxRQUFRLGlGQUE0RSxNQUFNO0FBRy9GLG1CQUFXLE9BQU8sS0FBSyxZQUFZO0FBQ2pDLGNBQUksVUFBVSxXQUFXLEtBQUs7QUFBQSxRQUNoQztBQUVBLGFBQUssWUFBWTtBQUNqQixhQUFLLGtCQUFrQjtBQUN2QixhQUFLLGtCQUFrQjtBQUN2QixhQUFLLHNCQUFzQjtBQUMzQixhQUFLLHVCQUF1QjtBQUM1QixhQUFLLFdBQVc7QUFBQSxNQUNsQixPQUFPO0FBRUwsYUFBSyxjQUFjO0FBQ25CLGFBQUs7QUFDTCxhQUFLO0FBQ0wsYUFBSyxjQUFjO0FBQ25CLGFBQUssYUFBYSxLQUFLLElBQUksR0FBSyxLQUFLLE9BQU8sS0FBSyxhQUFhLE9BQU8sRUFBRSxJQUFJLEVBQUU7QUFDN0UsYUFBSyx3QkFBd0I7QUFFN0IsY0FBTSxNQUFNLEtBQUssTUFBTSxPQUFPLEtBQUssTUFBTTtBQUN6QyxZQUFJLEtBQUssTUFBTSxTQUFTLEtBQUssTUFBTSxPQUFPO0FBQ3hDLGVBQUssUUFBUSw4REFBOEQsTUFBTTtBQUFBLFFBQ25GLE9BQU87QUFDTCxlQUFLO0FBQUEsWUFDSCxpQkFBaUIsS0FBSyxNQUFNLElBQUksTUFBTSxLQUFLLE1BQU0sS0FBSyxNQUFNLEdBQUcsU0FBUyxLQUFLLE1BQU0sS0FBSztBQUFBLFlBQ3hGO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFDQSxhQUFLLGtCQUFrQjtBQUN2QixhQUFLLFdBQVc7QUFBQSxNQUNsQjtBQUFBLElBQ0Y7QUFBQSxJQUVRLDBCQUFnQztBQUN0QyxtQkFBYSxvQkFBb0I7QUFDakMsV0FBSyxhQUFhO0FBQ2xCLFdBQUssaUJBQWlCO0FBQ3RCLFdBQUssbUJBQW1CO0FBQ3hCLFdBQUssZUFBZTtBQUdwQixZQUFNLEtBQUssS0FBSztBQUNoQixZQUFNLEtBQUssS0FBSztBQUNoQixZQUFNLFFBQVEsS0FBSyxXQUFXO0FBQzlCLFlBQU0sUUFBUSxLQUFLLFdBQVc7QUFDOUIsWUFBTSxRQUFRLEtBQUssV0FBVztBQUU5QixZQUFNLFNBQVM7QUFBQSxRQUNiLEVBQUUsR0FBRyxNQUFNLE1BQU0sSUFBSSxNQUFNLEtBQUssR0FBRyxHQUFHLE1BQU0sTUFBTSxJQUFJLE1BQU0sS0FBSyxFQUFFO0FBQUEsUUFDbkUsRUFBRSxHQUFHLE1BQU0sTUFBTSxJQUFJLE1BQU0sS0FBSyxHQUFHLEdBQUcsTUFBTSxNQUFNLElBQUksTUFBTSxLQUFLLEVBQUU7QUFBQSxRQUNuRSxFQUFFLEdBQUcsTUFBTSxNQUFNLElBQUksTUFBTSxLQUFLLEdBQUcsR0FBRyxNQUFNLE1BQU0sSUFBSSxNQUFNLEtBQUssRUFBRTtBQUFBLE1BQ3JFO0FBRUEsaUJBQVcsS0FBSyxRQUFRO0FBQ3RCLGlCQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixnQkFBTSxNQUFNLEtBQUssT0FBTyxJQUFJLEtBQUssS0FBSztBQUN0QyxnQkFBTSxNQUFNLEtBQUssS0FBSyxPQUFPLElBQUk7QUFDakMsZUFBSyxPQUFPLEtBQUs7QUFBQSxZQUNmLEdBQUcsRUFBRTtBQUFBLFlBQ0wsR0FBRyxFQUFFO0FBQUEsWUFDTCxJQUFJLEtBQUssSUFBSSxHQUFHLElBQUk7QUFBQSxZQUNwQixJQUFJLEtBQUssSUFBSSxHQUFHLElBQUksTUFBTTtBQUFBLFlBQzFCLE1BQU0sT0FBTyxLQUFLLE9BQU8sSUFBSTtBQUFBLFlBQzdCLFNBQVM7QUFBQSxZQUNULE1BQU0sTUFBTSxLQUFLLE9BQU8sSUFBSTtBQUFBLFlBQzVCLE9BQU8sS0FBSyxPQUFPLElBQUksTUFBTSxXQUFXO0FBQUEsVUFDMUMsQ0FBQztBQUFBLFFBQ0g7QUFBQSxNQUNGO0FBRUEsVUFBSSxVQUFVLFNBQVM7QUFDckIsWUFBSTtBQUNGLG9CQUFVLFFBQVEsRUFBRTtBQUFBLFFBQ3RCLFFBQVE7QUFBQSxRQUVSO0FBQUEsTUFDRjtBQUFBLElBQ0Y7QUFBQSxJQUVRLGNBQWMsVUFBd0I7QUFDNUMsV0FBSyxlQUFlLFdBQVc7QUFDL0IsV0FBSyxXQUFXLEtBQUs7QUFBQSxRQUNuQixHQUFHLEtBQUssRUFBRTtBQUFBLFFBQ1YsR0FBRyxLQUFLLEVBQUUsUUFBUSxLQUFLLEtBQUssRUFBRSxZQUFZO0FBQUEsUUFDMUMsUUFBUTtBQUFBLFFBQ1IsV0FBVyxLQUFLLEVBQUUsVUFBVSxNQUFNO0FBQUEsUUFDbEMsT0FBTztBQUFBLE1BQ1QsQ0FBQztBQUFBLElBQ0g7QUFBQSxJQUVPLFlBQVksSUFBeUI7QUFDMUMsVUFBSSxLQUFLLFdBQVcsYUFBYSxLQUFLLFVBQVUsWUFBYTtBQUM3RCxVQUFJLEtBQUssbUJBQW1CLElBQUk7QUFDOUIscUJBQWEsYUFBYTtBQUFBLE1BQzVCO0FBQ0EsV0FBSyxpQkFBaUI7QUFDdEIsV0FBSyxpQkFBaUIsQ0FBQztBQUN2QixXQUFLLGtCQUFrQjtBQUN2QixXQUFLLHVCQUF1QjtBQUFBLElBQzlCO0FBQUEsSUFFTyxtQkFBbUIsT0FBZSxNQUF1QjtBQUM5RCxVQUFJLEtBQUssV0FBVyxhQUFhLEtBQUssVUFBVSxZQUFhO0FBQzdELFVBQUksS0FBSyxlQUFlLFVBQVUsRUFBRztBQUVyQyxtQkFBYSxjQUFjO0FBQzNCLFVBQUksTUFBTTtBQUNSLGFBQUssZUFBZSxJQUFJO0FBQUEsTUFDMUI7QUFFQSxXQUFLLGVBQWUsS0FBSyxLQUFLO0FBQzlCLFdBQUssdUJBQXVCO0FBRTVCLFVBQUksS0FBSyxlQUFlLFdBQVcsR0FBRztBQUNwQyxjQUFNLE1BQU07QUFBQSxVQUNWLEtBQUs7QUFBQSxVQUNMLEtBQUs7QUFBQSxVQUNMLEtBQUs7QUFBQSxVQUNMLEtBQUs7QUFBQSxRQUNQO0FBRUEsWUFBSSxJQUFJLFdBQVcsV0FBVyxJQUFJLFNBQVM7QUFDekMsZUFBSyxtQkFBbUIsSUFBSSxJQUFJLFFBQVEsR0FBRztBQUMzQyxnQkFBTSxjQUFjLEtBQUssbUJBQW1CO0FBQzVDLGdCQUFNLE1BQU0sS0FBSyxNQUFNLEtBQUssS0FBSyxVQUFVO0FBQzNDLGVBQUssU0FBUztBQUNkLGVBQUssZ0JBQWdCLEtBQUssSUFBSSxLQUFLLEtBQUssZ0JBQWdCLEdBQUc7QUFFM0QsdUJBQWEsY0FBYyxjQUFjLENBQUM7QUFDMUMsZUFBSyxjQUFjLE9BQU8sY0FBYyxJQUFJO0FBQzVDLGVBQUs7QUFBQSxZQUNILFNBQVMsV0FBVyxPQUFPLHNCQUFzQixJQUFJLE9BQU8sQ0FBQyxNQUFNLEdBQUc7QUFBQSxZQUN0RTtBQUFBLFVBQ0Y7QUFHQSxnQkFBTSxXQUFXLEtBQUssa0JBQ25CLE9BQU8sQ0FBQyxNQUFNLEVBQUUsT0FBTyxHQUFHLEVBQzFCLE1BQU0sQ0FBQyxNQUFNLEtBQUssbUJBQW1CLElBQUksRUFBRSxHQUFHLENBQUM7QUFDbEQsZ0JBQU0sWUFBWSxLQUFLLGtCQUNwQixPQUFPLENBQUMsTUFBTSxFQUFFLE9BQU8sR0FBRyxFQUMxQixNQUFNLENBQUMsTUFBTSxLQUFLLG1CQUFtQixJQUFJLEVBQUUsR0FBRyxDQUFDO0FBQ2xELGNBQUksS0FBSyxtQkFBbUIsT0FBTyxZQUFZLENBQUMsV0FBVztBQUN6RCxpQkFBSyxpQkFBaUI7QUFBQSxVQUN4QixXQUFXLEtBQUssbUJBQW1CLE9BQU8sYUFBYSxDQUFDLFVBQVU7QUFDaEUsaUJBQUssaUJBQWlCO0FBQUEsVUFDeEI7QUFFQSxlQUFLLGlCQUFpQixDQUFDO0FBQ3ZCLGVBQUssa0JBQWtCO0FBQ3ZCLGVBQUssc0JBQXNCO0FBQzNCLGVBQUssdUJBQXVCO0FBQzVCLGVBQUssV0FBVztBQUVoQixjQUFJLGdCQUFnQixHQUFHO0FBQ3JCLGlCQUFLLHFCQUFxQjtBQUFBLFVBQzVCO0FBQUEsUUFDRixXQUFXLElBQUksV0FBVyxhQUFhO0FBQ3JDLHVCQUFhLFlBQVk7QUFDekIsZUFBSyxRQUFRLElBQUksUUFBUSxnQ0FBZ0MsUUFBUTtBQUNqRSxlQUFLLEtBQUssWUFBWSxLQUFLLE1BQU07QUFDL0IsaUJBQUssaUJBQWlCLENBQUM7QUFDdkIsaUJBQUssdUJBQXVCO0FBQUEsVUFDOUIsQ0FBQztBQUFBLFFBQ0gsT0FBTztBQUNMLGVBQUs7QUFDTCxlQUFLO0FBQ0wsZUFBSyx3QkFBd0I7QUFDN0IsZUFBSyxRQUFRLElBQUksUUFBUSxzQ0FBc0MsTUFBTTtBQUNyRSxlQUFLLEtBQUssWUFBWSxLQUFLLE1BQU07QUFDL0IsaUJBQUssaUJBQWlCLENBQUM7QUFDdkIsaUJBQUssdUJBQXVCO0FBQUEsVUFDOUIsQ0FBQztBQUFBLFFBQ0g7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsdUJBQTZCO0FBQ25DLFdBQUssUUFBUTtBQUNiLFlBQU0sTUFBTSxLQUFLLGFBQWE7QUFFOUIsVUFBSSxLQUFLLGtCQUFrQixHQUFHO0FBQzVCLGFBQUs7QUFDTCxhQUFLLGFBQWEsS0FBSyxJQUFJLEdBQUssS0FBSyxPQUFPLElBQU0sS0FBSyxjQUFjLE9BQU8sRUFBRSxJQUFJLEVBQUU7QUFBQSxNQUN0RixPQUFPO0FBQ0wsYUFBSyxjQUFjO0FBQUEsTUFDckI7QUFFQSxZQUFNLGFBQWEsS0FBSyxNQUFNLE1BQU0sS0FBSyxVQUFVO0FBQ25ELFdBQUssU0FBUztBQUNkLFdBQUssZ0JBQWdCLEtBQUssSUFBSSxhQUFhO0FBQzNDLFdBQUssZ0JBQWdCO0FBRXJCLG1CQUFhLG1CQUFtQjtBQUNoQyxXQUFLLGNBQWMsSUFBSTtBQUN2QixXQUFLLGdCQUFnQjtBQUVyQixXQUFLLFdBQVc7QUFHaEIsWUFBTSxPQUFPLEtBQUssY0FBYyxVQUFVLE1BQU07QUFDaEQsWUFBTSxjQUFjLEtBQUssVUFBVSxhQUFhO0FBQ2hELFlBQU0sYUFBYSxLQUFLLFVBQVUsWUFBWTtBQUM5QyxZQUFNLFlBQVksS0FBSyxVQUFVLFdBQVc7QUFDNUMsWUFBTSxVQUFVLEtBQUssVUFBVSxTQUFTO0FBQ3hDLFlBQU0sWUFBWSxRQUFRLFVBQVUsT0FBTztBQUUzQyxrQkFBWSxTQUFTLElBQUksYUFBYTtBQUN0QyxpQkFBVyxRQUFRLHNCQUFzQixJQUFJLFlBQVksRUFBRTtBQUMzRCxnQkFBVSxRQUFRLElBQUksVUFBVSw0Q0FBb0MsS0FBSyxXQUFXLFFBQVEsQ0FBQyxDQUFDLEVBQUU7QUFDaEcsZ0JBQVU7QUFBQSxRQUNSLEtBQUssY0FBYyxjQUFjLFNBQVMsSUFBSSxnQkFBZ0I7QUFBQSxNQUNoRTtBQUVBLFdBQUssY0FBYyxXQUFXLElBQUk7QUFDbEMsV0FBSyxTQUFTLElBQUk7QUFDbEIsV0FBSyxPQUFPLElBQUk7QUFBQSxRQUNkLFNBQVM7QUFBQSxRQUNULFFBQVE7QUFBQSxRQUNSLFFBQVE7QUFBQSxRQUNSLFVBQVU7QUFBQSxRQUNWLE1BQU07QUFBQSxNQUNSLENBQUM7QUFBQSxJQUNIO0FBQUEsSUFFTyxZQUFrQjtBQUN2QixVQUFJLEtBQUssV0FBVyxVQUFXO0FBQy9CLG1CQUFhLFlBQVk7QUFDekIsV0FBSyxjQUFjLFdBQVcsS0FBSztBQUNuQyxVQUFJLEtBQUssY0FBYyxjQUFjLFNBQVMsR0FBRztBQUMvQyxhQUFLLFNBQVM7QUFDZCxhQUFLLGdCQUFnQjtBQUNyQixjQUFNLE9BQU8sS0FBSyxnQkFBZ0IsVUFBVSxNQUFNO0FBQ2xELGNBQU0sVUFBVSxLQUFLLFVBQVUsU0FBUztBQUN4QyxnQkFBUTtBQUFBLFVBQ047QUFBQSxlQUNrQixLQUFLLEtBQUsscUJBQWdCLEtBQUssU0FBUztBQUFBLDZCQUMxQixLQUFLLGdCQUFnQixNQUFNO0FBQUEsUUFDN0Q7QUFDQSxhQUFLLGdCQUFnQixXQUFXLElBQUk7QUFDcEM7QUFBQSxNQUNGO0FBQ0EsV0FBSyxVQUFVLEtBQUssYUFBYSxHQUFHLElBQUk7QUFBQSxJQUMxQztBQUFBLElBRVEsUUFBUSxTQUFpQixNQUF3QztBQUN2RSxXQUFLLGNBQWM7QUFDbkIsV0FBSyxXQUFXO0FBQ2hCLFdBQUssZUFBZSxRQUFRLE9BQU87QUFDbkMsWUFBTSxRQUFRLFNBQVMsU0FBUyxZQUFZLFNBQVMsU0FBUyxZQUFZO0FBQzFFLFdBQUssZUFBZSxTQUFTLEtBQUs7QUFBQSxJQUNwQztBQUFBLElBRVEsb0JBQTBCO0FBQ2hDLFlBQU0sUUFBb0IsQ0FBQyxTQUFTLFFBQVEsT0FBTztBQUNuRCxpQkFBVyxRQUFRLE9BQU87QUFDeEIsY0FBTSxPQUFPLEtBQUssV0FBVyxJQUFJO0FBQ2pDLGNBQU0sTUFBTSxLQUFLLE1BQU0sSUFBSTtBQUMzQixjQUFNLFNBQVMsUUFBUTtBQUV2QixhQUFLLFdBQVcsV0FBVyxNQUFNO0FBQ2pDLGFBQUssV0FBVyxXQUFXLE1BQU07QUFDakMsWUFBSSxRQUFRO0FBQ1YsZUFBSyxXQUFXLFFBQVEsT0FBTyxHQUFHLENBQUM7QUFDbkMsY0FBSSxLQUFLLGFBQWE7QUFDcEIsaUJBQUssV0FBVyxRQUFRLFFBQVE7QUFBQSxVQUNsQyxPQUFPO0FBQ0wsaUJBQUssV0FBVyxVQUFVO0FBQUEsVUFDNUI7QUFBQSxRQUNGO0FBR0EsYUFBSyxVQUFVLE1BQU07QUFDckIsY0FBTSxJQUFJLEtBQUs7QUFDZixhQUFLLFVBQVUsVUFBVSxTQUFTLFVBQVUsV0FBVyxVQUFVLElBQUk7QUFDckUsYUFBSyxVQUFVLFdBQVcsR0FBRyxHQUFHLElBQUksSUFBSTtBQUN4QyxhQUFLLFVBQVU7QUFBQSxVQUNiO0FBQUEsVUFDQSxLQUFLLGNBQWMsV0FBVyxTQUFTLFVBQVUsV0FBVztBQUFBLFVBQzVEO0FBQUEsUUFDRjtBQUNBLGFBQUssVUFBVSxhQUFhLEdBQUcsR0FBRyxJQUFJLElBQUk7QUFBQSxNQUM1QztBQUFBLElBQ0Y7QUFBQSxJQUVRLHdCQUE4QjtBQUNwQyxpQkFBVyxPQUFPLEtBQUssWUFBWTtBQUNqQyxjQUFNLFdBQVcsQ0FBQyxJQUFJLFFBQVEsS0FBSyxzQkFBc0IsSUFBSTtBQUM3RCxZQUFJLFdBQVcsYUFBYSxVQUFVLFdBQVcsT0FBTyxDQUFDO0FBQ3pELFlBQUksV0FBVyxlQUFlLEdBQUcsVUFBVSxXQUFXLElBQUksQ0FBQztBQUFBLE1BQzdEO0FBQUEsSUFDRjtBQUFBLElBRVEsb0JBQTBCO0FBQ2hDLFlBQU0sVUFBVSxLQUFLLFVBQVU7QUFDL0IsV0FBSyxvQkFBb0IsV0FBVyxPQUFPO0FBQzNDLFVBQUksQ0FBQyxRQUFTO0FBRWQsWUFBTSxPQUFPLEtBQUssRUFBRSxVQUFVLE1BQU07QUFDcEMsWUFBTSxPQUFPLEtBQUssRUFBRSxVQUFVLEtBQUs7QUFDbkMsWUFBTSxNQUFNO0FBRVosWUFBTSxVQUFVLENBQUMsR0FBZ0MsSUFBWSxRQUFpQixlQUF1QjtBQUNuRyxVQUFFLE1BQU07QUFDUixVQUFFLFVBQVUsU0FBUyxhQUFhLFNBQVUsQ0FBQztBQUM3QyxVQUFFLGdCQUFnQixLQUFLLE9BQU8sR0FBRyxDQUFDLE9BQU8sR0FBRyxNQUFNLE1BQU0sRUFBRTtBQUMxRCxVQUFFLFVBQVUsU0FBUyxJQUFJLEdBQUcsU0FBUyxXQUFXLFNBQVUsQ0FBQztBQUMzRCxVQUFFLGtCQUFrQixLQUFLLE9BQU8sR0FBRyxDQUFDLE9BQU8sR0FBRyxNQUFNLE1BQU0sRUFBRTtBQUFBLE1BQzlEO0FBRUEsWUFBTSxTQUFTLEVBQUUsT0FBTyxJQUFJLE1BQU07QUFDbEMsWUFBTSxVQUFVLE9BQU8sSUFBSSxNQUFNO0FBRWpDLGNBQVEsS0FBSyxVQUFVLFFBQVEsS0FBSyxtQkFBbUIsS0FBSyxPQUFRO0FBQ3BFLGNBQVEsS0FBSyxVQUFVLFNBQVMsS0FBSyxtQkFBbUIsS0FBSyxRQUFRO0FBRXJFLFdBQUssV0FBVyxZQUFZLFFBQVEsQ0FBQyxFQUFFLFNBQVMsS0FBSyxtQkFBbUIsTUFBTSxJQUFJLElBQUk7QUFDdEYsV0FBSyxXQUFXLFlBQVksU0FBUyxDQUFDLEVBQUUsU0FBUyxLQUFLLG1CQUFtQixNQUFNLElBQUksSUFBSTtBQUN2RixXQUFLLFdBQVcsWUFBWSxRQUFRLENBQUMsRUFBRSxRQUFRLE1BQU0sS0FBSyxJQUFJLElBQUksSUFBSSxDQUFDO0FBQ3ZFLFdBQUssV0FBVyxZQUFZLFNBQVMsQ0FBQyxFQUFFLFFBQVEsTUFBTSxLQUFLLElBQUksSUFBSSxJQUFJLENBQUM7QUFBQSxJQUMxRTtBQUFBLElBRVEsd0JBQThCO0FBQ3BDLFlBQU0sY0FBYyxLQUFLLG1CQUFtQjtBQUM1QyxXQUFLLGdCQUFnQixRQUFRLDBCQUEwQixXQUFXLE9BQU87QUFFekUsWUFBTSxPQUFPLEtBQUssRUFBRSxVQUFVO0FBQzlCLFlBQU0sT0FBTyxLQUFLLEVBQUUsVUFBVSxLQUFLO0FBRW5DLGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGNBQU0sS0FBSyxLQUFLLGVBQWUsQ0FBQztBQUNoQyxjQUFNLE1BQU0sS0FBSyxpQkFBaUIsQ0FBQztBQUNuQyxjQUFNLE1BQU0sS0FBSyxrQkFBa0IsQ0FBQztBQUNwQyxjQUFNLEtBQUssS0FBSyxrQkFBa0IsQ0FBQztBQUNuQyxjQUFNLFdBQVcsS0FBSyxLQUFLLG1CQUFtQixJQUFJLEdBQUcsR0FBRyxJQUFJO0FBQzVELGNBQU0sUUFBUSxJQUFJO0FBRWxCLFdBQUcsTUFBTTtBQUNULFdBQUcsVUFBVSxXQUFXLFdBQVcsVUFBVSxJQUFJO0FBQ2pELFdBQUcsZ0JBQWdCLENBQUMsT0FBTyxHQUFHLENBQUMsT0FBTyxHQUFHLE1BQU0sTUFBTSxFQUFFO0FBQ3ZELFdBQUcsVUFBVSxHQUFHLFdBQVcsVUFBVyxRQUFRLFVBQVcsVUFBVSxDQUFDO0FBQ3BFLFdBQUcsa0JBQWtCLENBQUMsT0FBTyxHQUFHLENBQUMsT0FBTyxHQUFHLE1BQU0sTUFBTSxFQUFFO0FBRXpELFlBQUksWUFBWSxJQUFJO0FBQ2xCLGNBQUksUUFBUSxzQkFBc0IsRUFBRSxDQUFDO0FBQ3JDLGNBQUksU0FBUyxTQUFTO0FBQ3RCLGNBQUksUUFBUSxRQUFHO0FBQUEsUUFDakIsT0FBTztBQUNMLGdCQUFNLFFBQVEsUUFBUSxNQUFNO0FBQzVCLGNBQUksUUFBUSxVQUFVLEtBQUssbUJBQW1CO0FBQzlDLGNBQUksU0FBUyxLQUFLLFVBQVUsY0FBYyxZQUFZLFNBQVM7QUFDL0QsY0FBSSxRQUFRLFFBQVEsUUFBUSxLQUFLO0FBQ2pDLGNBQUksU0FBUyxRQUFRLFlBQVksU0FBUztBQUFBLFFBQzVDO0FBQ0EsWUFBSSxZQUFZLE9BQU8sSUFBSSxJQUFJLENBQUM7QUFDaEMsWUFBSSxZQUFZLFdBQVksS0FBSyxFQUFFLFVBQVUsS0FBSyxLQUFPLEtBQUssRUFBRSxVQUFVLEtBQUssRUFBRztBQUFBLE1BQ3BGO0FBQUEsSUFDRjtBQUFBLElBRVEseUJBQStCO0FBQ3JDLFlBQU0sT0FBTyxLQUFLLFVBQVU7QUFDNUIsV0FBSyxpQkFBaUIsV0FBVyxJQUFJO0FBQ3JDLFVBQUksQ0FBQyxLQUFNO0FBRVgsWUFBTSxJQUFJLEtBQUssRUFBRSxVQUFVO0FBQzNCLFlBQU0sSUFBSSxLQUFLLEVBQUUsVUFBVSxLQUFLO0FBQ2hDLFdBQUssVUFBVSxNQUFNO0FBQ3JCLFdBQUssVUFBVSxVQUFVLFVBQVUsSUFBSTtBQUN2QyxXQUFLLFVBQVUsZ0JBQWdCLENBQUMsSUFBSSxHQUFHLENBQUMsSUFBSSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQ3ZELFdBQUssVUFBVSxVQUFVLEtBQUssVUFBVSxDQUFDO0FBQ3pDLFdBQUssVUFBVSxrQkFBa0IsQ0FBQyxJQUFJLEdBQUcsQ0FBQyxJQUFJLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFFekQsWUFBTSxTQUFTLENBQUMsSUFBSSxJQUFJO0FBQ3hCLFlBQU0sT0FBTyxLQUFLLElBQUksS0FBSyxJQUFJLE9BQU8sR0FBRztBQUV6QyxZQUFNLEtBQUssQ0FBQyxRQUFRLFNBQVMsT0FBTyxHQUFHLFNBQVMsT0FBTyxDQUFDO0FBQ3hELGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGNBQU0sTUFBTSxLQUFLLGVBQWUsQ0FBQztBQUNqQyxjQUFNLE9BQU8sS0FBSyxFQUFFLFVBQVUsS0FBSztBQUNuQyxjQUFNLE9BQU8sS0FBSyxFQUFFLFVBQVUsS0FBSztBQUNuQyxjQUFNLFNBQVMsTUFBTSxLQUFLLGVBQWU7QUFDekMsYUFBSyxVQUFVLFVBQVUsUUFBUSxTQUFZLFdBQVcsVUFBVSxDQUFDO0FBQ25FLGFBQUssVUFBVSxnQkFBZ0IsR0FBRyxDQUFDLElBQUksT0FBTyxHQUFHLENBQUMsT0FBTyxHQUFHLE1BQU0sTUFBTSxDQUFDO0FBQ3pFLGFBQUssVUFBVSxVQUFVLFNBQVMsTUFBTSxLQUFLLFNBQVMsV0FBVyxTQUFVLENBQUM7QUFDNUUsYUFBSyxVQUFVLGtCQUFrQixHQUFHLENBQUMsSUFBSSxPQUFPLEdBQUcsQ0FBQyxPQUFPLEdBQUcsTUFBTSxNQUFNLENBQUM7QUFFM0UsYUFBSyxpQkFBaUIsQ0FBQyxFQUNwQixZQUFZLEdBQUcsQ0FBQyxHQUFHLENBQUMsRUFDcEIsUUFBUSxRQUFRLFNBQVksT0FBTyxHQUFHLElBQUksR0FBRyxFQUM3QyxTQUFTLFFBQVEsU0FBWSxZQUFZLFNBQVM7QUFBQSxNQUN2RDtBQUVBLFdBQUssY0FDRixZQUFZLFNBQVMsTUFBTSxDQUFDLEVBQzVCLFFBQVEsS0FBSyxtQkFBbUIsTUFBTSxNQUFNLFFBQUcsRUFDL0MsU0FBUyxLQUFLLG1CQUFtQixNQUFNLFlBQVksU0FBUztBQUUvRCxZQUFNLFNBQVMsS0FBSyxpQkFBaUIsVUFBVSxRQUFRO0FBQ3ZELGFBQU8sWUFBWSxTQUFTLE9BQU8sR0FBRyxDQUFDO0FBRXZDLFdBQUssZ0JBQWdCLFlBQVksSUFBSSxJQUFJLElBQUksQ0FBQztBQUFBLElBQ2hEO0FBQUEsSUFFUSxhQUFtQjtBQUN6QixZQUFNLE1BQU0sS0FBSyxhQUFhO0FBQzlCLFdBQUssYUFBYTtBQUFBLFFBQ2hCLEtBQUssRUFBRSxVQUNILE1BQU0sSUFBSSxFQUFFLElBQUksY0FBYyxNQUFNLFdBQU0sSUFBSSxJQUFJLEtBQ2xELFNBQVMsSUFBSSxFQUFFLElBQUksY0FBYyxNQUFNLFdBQU0sSUFBSSxLQUFLLEtBQUssSUFBSSxJQUFJO0FBQUEsTUFDekU7QUFDQSxXQUFLLGFBQWEsUUFBUSxVQUFVLEtBQUssS0FBSyxFQUFFO0FBQ2hELFdBQUssWUFBWSxRQUFRLE9BQUksS0FBSyxXQUFXLFFBQVEsQ0FBQyxDQUFDLEVBQUU7QUFDekQsV0FBSyxnQkFBZ0IsUUFBUSxHQUFHLEtBQUssZ0JBQWdCLE1BQU0sRUFBRTtBQUU3RCxlQUFTLElBQUksR0FBRyxJQUFJLEdBQUcsS0FBSztBQUMxQixjQUFNLFdBQVcsS0FBSyxnQkFBZ0IsU0FBUyxDQUFDO0FBQ2hELGFBQUssaUJBQWlCLENBQUMsRUFBRSxTQUFTLFdBQVcsSUFBSSxJQUFJO0FBQUEsTUFDdkQ7QUFBQSxJQUNGO0FBQUEsSUFFUSxjQUFvQjtBQUMxQixZQUFNLElBQUksS0FBSztBQUdmLFlBQU0sVUFBVSxLQUFLLElBQUksRUFBRSxJQUFJLE1BQU0sRUFBRSxJQUFJLElBQUk7QUFDL0MsV0FBSyxRQUFRLFlBQVksRUFBRSxJQUFJLEdBQUcsRUFBRSxJQUFJLENBQUMsRUFBRSxTQUFTLE9BQU87QUFHM0QsWUFBTSxpQkFBaUIsRUFBRSxVQUFVLE9BQU87QUFDMUMsaUJBQVcsS0FBSyxLQUFLLGFBQWE7QUFDaEMsVUFBRSxPQUNDLFlBQVksRUFBRSxJQUFJLEVBQUUsSUFBSSxFQUFFLElBQUksRUFBRSxFQUFFLEVBQ2xDLFNBQVMsRUFBRSxZQUFZLGNBQWM7QUFBQSxNQUMxQztBQUdBLFdBQUssV0FBVyxZQUFZLEVBQUUsT0FBTyxFQUFFLEtBQUssRUFBRSxTQUFTLEVBQUUsU0FBUztBQUdsRSxXQUFLLGlCQUFpQixFQUFFO0FBQ3hCLFdBQUssaUJBQWlCLEVBQUU7QUFDeEIsV0FBSyxtQkFBbUIsWUFBWSxLQUFLLGdCQUFnQixLQUFLLGNBQWM7QUFFNUUsV0FBSyxTQUFTLE1BQU07QUFFcEIsV0FBSyxTQUFTLFVBQVUsU0FBVSxJQUFJO0FBQ3RDLFdBQUssU0FBUyxnQkFBZ0IsR0FBRyxHQUFHLEVBQUUsUUFBUSxFQUFFLFFBQVEsRUFBRTtBQUMxRCxXQUFLLFNBQVMsVUFBVSxTQUFVLENBQUM7QUFDbkMsV0FBSyxTQUFTLGdCQUFnQixHQUFHLEdBQUcsRUFBRSxRQUFRLEVBQUUsUUFBUSxFQUFFO0FBQzFELFdBQUssU0FBUyxVQUFVLEdBQUcsVUFBVSxDQUFDO0FBQ3RDLFdBQUssU0FBUyxrQkFBa0IsS0FBSyxLQUFLLEVBQUUsU0FBUyxHQUFHLEVBQUUsU0FBUyxHQUFHLEVBQUU7QUFHeEUsWUFBTSxRQUFRLEVBQUUsVUFBVSxJQUFJO0FBQzlCLFdBQUssU0FBUyxVQUFVLFVBQVUsSUFBSTtBQUN0QyxXQUFLLFNBQVMsZ0JBQWdCLE9BQU8sT0FBTyxFQUFFLFNBQVMsUUFBUSxHQUFHLEVBQUUsU0FBUyxRQUFRLEdBQUcsRUFBRTtBQUMxRixXQUFLLFNBQVMsVUFBVSxLQUFLLFVBQVUsR0FBRztBQUMxQyxXQUFLLFNBQVM7QUFBQSxRQUNaLFFBQVE7QUFBQSxRQUNSLFFBQVE7QUFBQSxRQUNSLEVBQUUsVUFBVSxRQUFRLEtBQUs7QUFBQSxRQUN6QixFQUFFLFVBQVUsUUFBUSxLQUFLO0FBQUEsUUFDekI7QUFBQSxNQUNGO0FBR0EsV0FBSyxTQUFTLFVBQVUsR0FBRyxVQUFVLElBQUk7QUFDekMsWUFBTSxXQUFXLEVBQUUsVUFBVSxLQUFLO0FBQ2xDLGVBQVMsS0FBSyxRQUFRLFVBQVUsS0FBSyxFQUFFLFNBQVMsT0FBTyxNQUFNLFVBQVU7QUFDckUsYUFBSyxTQUFTLFlBQVksSUFBSSxRQUFRLEdBQUcsSUFBSSxFQUFFLFNBQVMsUUFBUSxDQUFDO0FBQUEsTUFDbkU7QUFDQSxlQUFTLEtBQUssUUFBUSxVQUFVLEtBQUssRUFBRSxTQUFTLE9BQU8sTUFBTSxVQUFVO0FBQ3JFLGFBQUssU0FBUyxZQUFZLFFBQVEsR0FBRyxJQUFJLEVBQUUsU0FBUyxRQUFRLEdBQUcsRUFBRTtBQUFBLE1BQ25FO0FBR0EsWUFBTSxXQUFXO0FBQUEsUUFDZixDQUFDLFFBQVEsS0FBSyxRQUFRLEdBQUc7QUFBQSxRQUN6QixDQUFDLEVBQUUsU0FBUyxRQUFRLEtBQUssUUFBUSxHQUFHO0FBQUEsUUFDcEMsQ0FBQyxRQUFRLEtBQUssRUFBRSxTQUFTLFFBQVEsR0FBRztBQUFBLFFBQ3BDLENBQUMsRUFBRSxTQUFTLFFBQVEsS0FBSyxFQUFFLFNBQVMsUUFBUSxHQUFHO0FBQUEsTUFDakQ7QUFDQSxpQkFBVyxDQUFDLElBQUksRUFBRSxLQUFLLFVBQVU7QUFDL0IsYUFBSyxTQUFTLFVBQVUsVUFBVSxDQUFDO0FBQ25DLGFBQUssU0FBUyxXQUFXLElBQUksSUFBSSxDQUFDO0FBQ2xDLGFBQUssU0FBUyxVQUFVLEdBQUcsU0FBVSxDQUFDO0FBQ3RDLGFBQUssU0FBUyxhQUFhLElBQUksSUFBSSxDQUFDO0FBQUEsTUFDdEM7QUFHQSxZQUFNLE9BQU8sRUFBRSxVQUFVLEVBQUUsU0FBUztBQUNwQyxXQUFLLFNBQVMsVUFBVSxLQUFLLFVBQVUsSUFBSTtBQUMzQyxXQUFLLFNBQVMsWUFBWSxNQUFNLFFBQVEsSUFBSSxNQUFNLEVBQUUsU0FBUyxJQUFJO0FBR2pFLFlBQU0sSUFBSSxFQUFFO0FBQ1osWUFBTSxhQUF5RDtBQUFBLFFBQzdELE9BQU8sRUFBRSxHQUFHLEVBQUUsWUFBWSxHQUFHLEVBQUUsYUFBYSxJQUFJLEtBQUs7QUFBQSxRQUNyRCxNQUFNLEVBQUUsR0FBRyxFQUFFLGFBQWEsSUFBSSxNQUFNLEdBQUcsRUFBRSxhQUFhLElBQUksS0FBSztBQUFBLFFBQy9ELE9BQU8sRUFBRSxHQUFHLEVBQUUsYUFBYSxJQUFJLE1BQU0sR0FBRyxFQUFFLGFBQWEsSUFBSSxLQUFLO0FBQUEsTUFDbEU7QUFFQSxZQUFNLFlBQVksRUFBRSxXQUFXO0FBQy9CLGlCQUFXLFFBQVEsQ0FBQyxTQUFTLFFBQVEsT0FBTyxHQUFpQjtBQUMzRCxjQUFNLE9BQU8sS0FBSyxXQUFXLElBQUk7QUFDakMsYUFBSyxJQUFJLFdBQVcsSUFBSSxFQUFFO0FBQzFCLGFBQUssSUFBSSxXQUFXLElBQUksRUFBRTtBQUMxQixhQUFLLFNBQVUsRUFBRSxZQUFZLFNBQVMsVUFBVSxPQUFPLEtBQVE7QUFDL0QsYUFBSyxVQUFVLFlBQVksS0FBSyxHQUFHLEtBQUssQ0FBQztBQUN6QyxhQUFLLFdBQVcsU0FBUyxhQUFhLFNBQVMsVUFBVSxPQUFPLEVBQUk7QUFDcEUsYUFBSyxXQUFXLFlBQVksRUFBRSxVQUFVLEtBQUssRUFBRTtBQUMvQyxhQUFLLFVBQVUsWUFBWSxHQUFHLFNBQVMsVUFBVSxDQUFDLEtBQUssU0FBUyxLQUFLLEtBQUssU0FBUyxFQUFFO0FBQ3JGLGFBQUssVUFBVSxZQUFZLEVBQUUsVUFBVSxLQUFLLEVBQUU7QUFDOUMsYUFBSyxRQUFRLFFBQVEsS0FBSyxJQUFJLElBQUksS0FBSyxTQUFTLEdBQUcsR0FBRyxLQUFLLElBQUksSUFBSSxLQUFLLFNBQVMsR0FBRyxDQUFDO0FBQUEsTUFDdkY7QUFHQSxXQUFLLG9CQUFvQjtBQUFBLFFBQ3ZCLEVBQUU7QUFBQSxRQUNGLFdBQVcsS0FBSyxJQUFJLEVBQUUsV0FBVyxRQUFRLEVBQUUsVUFBVSxLQUFLO0FBQUEsTUFDNUQ7QUFDQSxXQUFLLGtCQUFrQjtBQUd2QixZQUFNLFdBQVcsRUFBRSxVQUFVLEVBQUUsVUFBVTtBQUN6QyxXQUFLLGdCQUNGLFlBQVksVUFBVSxFQUFFLE9BQU8sRUFDL0IsWUFBWSxFQUFFLFVBQVUsS0FBSyxFQUFFO0FBRWxDLFlBQU0sYUFBYSxFQUFFLFVBQVUsS0FBSztBQUNwQyxZQUFNLFlBQVksRUFBRSxXQUFXLEVBQUUsVUFBVSxLQUFLO0FBQ2hELGVBQVMsSUFBSSxHQUFHLElBQUksR0FBRyxLQUFLO0FBQzFCLGFBQUssc0JBQXNCLENBQUMsRUFBRSxZQUFZLFVBQVUsWUFBWSxJQUFJLFVBQVU7QUFDOUUsYUFBSyxpQkFBaUIsQ0FBQyxFQUFFLFlBQVksRUFBRSxVQUFVLEtBQUssRUFBRTtBQUFBLE1BQzFEO0FBQ0EsV0FBSyxzQkFBc0I7QUFFM0IsV0FBSyxpQkFBaUIsWUFBWSxVQUFVLFlBQVksSUFBSSxjQUFjLEVBQUUsVUFBVSxJQUFJLEdBQUc7QUFDN0YsV0FBSyx1QkFBdUI7QUFHNUIsWUFBTSxRQUFRLEVBQUUsVUFBVSxLQUFLO0FBQy9CLFlBQU0sUUFBUSxLQUFLLElBQUksRUFBRSxTQUFTLE1BQU0sR0FBRztBQUMzQyxZQUFNLFFBQVEsRUFBRSxVQUFVLEtBQUs7QUFDL0IsWUFBTSxRQUFRLEVBQUUsU0FBUyxRQUFRLEtBQUssRUFBRSxVQUFVLEtBQUs7QUFFdkQsVUFBSSxLQUFLLFVBQVUsU0FBUztBQUUxQixjQUFNLEtBQUssRUFBRSxVQUFVO0FBQ3ZCLGNBQU0sS0FBSyxFQUFFLFVBQVU7QUFDdkIsY0FBTSxLQUFLLFlBQVksSUFBSSxjQUFjLEVBQUUsVUFBVSxJQUFJO0FBQ3pELGFBQUssdUJBQXVCLElBQUksSUFBSSxJQUFJLEtBQUs7QUFBQSxNQUMvQyxPQUFPO0FBQ0wsYUFBSyx1QkFBdUIsT0FBTyxPQUFPLE9BQU8sS0FBSztBQUFBLE1BQ3hEO0FBR0EsWUFBTSxZQUFZLEtBQUssV0FBVztBQUNsQyxZQUFNLFdBQVcsS0FBSyxJQUFJLEVBQUUsU0FBUyxNQUFNLGFBQWEsRUFBRSxlQUFlLEdBQUc7QUFDNUUsWUFBTSxhQUFhLEVBQUUsU0FBUyxJQUFJLFdBQVcsSUFBSSxZQUFZLFlBQVk7QUFDekUsWUFBTSxXQUFXLFdBQVcsS0FBSyxJQUFJLEdBQUcsU0FBUztBQUNqRCxZQUFNLFlBQVksRUFBRSxlQUFlO0FBRW5DLFdBQUssV0FBVyxRQUFRLENBQUMsS0FBSyxRQUFRO0FBQ3BDLFlBQUksUUFBUSxhQUFhLE1BQU07QUFDL0IsWUFBSSxRQUFRLEVBQUU7QUFDZCxZQUFJLENBQUMsSUFBSSxVQUFVO0FBQ2pCLGNBQUksVUFBVSxZQUFZLElBQUksT0FBTyxJQUFJLEtBQUs7QUFBQSxRQUNoRDtBQUNBLFlBQUksV0FBVyxTQUFTLFNBQVM7QUFDakMsWUFBSSxXQUFXLFVBQVUsRUFBRSxlQUFlLElBQUk7QUFDOUMsWUFBSSxXQUFXLFlBQVksRUFBRSxVQUFVLEtBQUssRUFBRTtBQUM5QyxZQUFJLFVBQVUsUUFBUSxLQUFLLElBQUksSUFBSSxFQUFFLFlBQVksR0FBRyxLQUFLLElBQUksSUFBSSxFQUFFLFlBQVksQ0FBQztBQUNoRixZQUFJLFVBQVUsV0FBVyxLQUFLLFVBQVUsV0FBVyxDQUFDLElBQUksSUFBSTtBQUFBLE1BQzlELENBQUM7QUFHRCxXQUFLLE1BQU0sTUFBTTtBQUNqQixXQUFLLE1BQU0sVUFBVSxTQUFVLElBQUk7QUFDbkMsV0FBSyxNQUFNLFNBQVMsR0FBRyxHQUFHLEVBQUUsR0FBRyxFQUFFLElBQUk7QUFDckMsV0FBSyxNQUFNLFVBQVUsR0FBRyxVQUFVLEdBQUc7QUFDckMsV0FBSyxNQUFNLFlBQVksR0FBRyxFQUFFLE1BQU0sRUFBRSxHQUFHLEVBQUUsSUFBSTtBQUU3QyxZQUFNLFVBQVUsRUFBRSxPQUFPO0FBQ3pCLFlBQU0sV0FBVyxFQUFFLFVBQVUsS0FBSztBQUNsQyxXQUFLLGFBQWEsWUFBWSxVQUFVLE9BQU8sRUFBRSxZQUFZLEVBQUUsVUFBVSxLQUFLLEVBQUU7QUFDaEYsV0FBSyxhQUFhLFlBQVksRUFBRSxJQUFJLE1BQU0sT0FBTyxFQUFFLFlBQVksRUFBRSxVQUFVLEtBQUssRUFBRTtBQUNsRixXQUFLLFlBQ0YsWUFBWSxFQUFFLElBQUksUUFBUSxFQUFFLFVBQVUsS0FBSyxLQUFLLE9BQU8sRUFDdkQsWUFBWSxFQUFFLFVBQVUsS0FBSyxFQUFFO0FBR2xDLFlBQU0sZUFBZSxFQUFFLFVBQVUsUUFBUTtBQUN6QyxZQUFNLFVBQVUsRUFBRSxVQUFVLEtBQUs7QUFDakMsWUFBTSxZQUFZLEVBQUUsS0FBSyxFQUFFLFVBQVUsTUFBTTtBQUMzQyxZQUFNLFFBQVEsVUFBVSxJQUFJO0FBQzVCLFlBQU0sUUFBUSxFQUFFLFVBQVUsS0FBSztBQUMvQixXQUFLLE1BQU0sVUFBVSxTQUFVLEdBQUc7QUFDbEMsV0FBSyxNQUFNLGdCQUFnQixZQUFZLElBQUksVUFBVSxRQUFRLEdBQUcsT0FBTyxPQUFPLENBQUM7QUFDL0UsV0FBSyxNQUFNLFVBQVUsS0FBSyxVQUFVLElBQUk7QUFDeEMsV0FBSyxNQUFNLGtCQUFrQixZQUFZLElBQUksVUFBVSxRQUFRLEdBQUcsT0FBTyxPQUFPLENBQUM7QUFFakYsZUFBUyxJQUFJLEdBQUcsSUFBSSxHQUFHLEtBQUs7QUFDMUIsYUFBSyxpQkFBaUIsQ0FBQyxFQUFFLFlBQVksWUFBWSxJQUFJLFNBQVMsVUFBVSxDQUFDLEVBQUUsU0FBUyxZQUFZO0FBQUEsTUFDbEc7QUFDQSxXQUFLLGdCQUNGLFlBQVksWUFBWSxJQUFJLFVBQVUsR0FBRyxPQUFPLEVBQ2hELFlBQVksRUFBRSxVQUFVLEtBQUssRUFBRTtBQUVsQyxXQUFLLGlCQUFpQixZQUFZLEVBQUUsS0FBSyxFQUFFLFVBQVUsS0FBSyxLQUFLLE9BQU87QUFDdEUsV0FBSyxpQkFBaUIsWUFBWSxFQUFFLEtBQUssRUFBRSxVQUFVLEtBQUssS0FBSyxPQUFPO0FBR3RFLFdBQUssWUFBWSxLQUFLLGNBQWMsS0FBSyxJQUFJLEVBQUUsSUFBSSxJQUFJLEdBQUcsR0FBRyxLQUFLLElBQUksRUFBRSxJQUFJLElBQUksR0FBRyxDQUFDO0FBQ3BGLFdBQUssWUFBWSxLQUFLLGVBQWUsS0FBSyxJQUFJLEVBQUUsSUFBSSxJQUFJLEdBQUcsR0FBRyxLQUFLLElBQUksRUFBRSxJQUFJLElBQUksR0FBRyxDQUFDO0FBQ3JGLFdBQUssWUFBWSxLQUFLLGlCQUFpQixLQUFLLElBQUksRUFBRSxJQUFJLElBQUksR0FBRyxHQUFHLEtBQUssSUFBSSxFQUFFLElBQUksSUFBSSxHQUFHLENBQUM7QUFDdkYsV0FBSyxZQUFZLEtBQUssYUFBYSxLQUFLLElBQUksRUFBRSxJQUFJLElBQUksR0FBRyxHQUFHLEtBQUssSUFBSSxFQUFFLElBQUksSUFBSSxHQUFHLENBQUM7QUFFbkYsV0FBSyxrQkFBa0I7QUFDdkIsV0FBSyxXQUFXO0FBQUEsSUFDbEI7QUFBQSxJQUVRLHVCQUF1QixHQUFXLEdBQVcsR0FBVyxHQUFpQjtBQUMvRSxXQUFLLGFBQWEsTUFBTTtBQUN4QixZQUFNLFNBQ0osS0FBSyxhQUFhLFNBQVMsV0FBVyxLQUFLLGFBQWEsU0FBUyxXQUFXO0FBQzlFLFlBQU0sU0FDSixLQUFLLGFBQWEsU0FBUyxVQUFXLEtBQUssYUFBYSxTQUFTLFdBQVc7QUFDOUUsV0FBSyxhQUFhLFVBQVUsUUFBUSxJQUFJO0FBQ3hDLFdBQUssYUFBYSxnQkFBZ0IsR0FBRyxJQUFJLElBQUksR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUN4RCxXQUFLLGFBQWEsVUFBVSxHQUFHLFFBQVEsQ0FBQztBQUN4QyxXQUFLLGFBQWEsa0JBQWtCLEdBQUcsSUFBSSxJQUFJLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFFMUQsWUFBTSxhQUFhLElBQUk7QUFDdkIsV0FBSyxpQkFBaUIsWUFBWSxJQUFJLGFBQWEsTUFBTSxDQUFDLEVBQUUsU0FBUyxhQUFhLEdBQUc7QUFDckYsV0FBSyxlQUNGLFlBQVksSUFBSSxhQUFhLElBQUksQ0FBQyxFQUNsQyxZQUFZLEtBQUssRUFBRSxVQUFVLEtBQUssRUFBRSxFQUNwQyxpQkFBaUIsS0FBSyxJQUFJLEtBQUssSUFBSSxhQUFhLEVBQUUsQ0FBQztBQUFBLElBQ3hEO0FBQUEsSUFFUSxZQUFZLFNBQXVDLElBQVksSUFBa0I7QUFDdkYsWUFBTSxXQUFXLFFBQVEsVUFBVSxVQUFVO0FBQzdDLFlBQU0sT0FBTyxRQUFRLFVBQVUsTUFBTTtBQUNyQyxVQUFJLFVBQVU7QUFDWixpQkFBUyxZQUFZLEtBQUssRUFBRSxJQUFJLEdBQUcsS0FBSyxFQUFFLElBQUksQ0FBQyxFQUFFLFFBQVEsS0FBSyxFQUFFLEdBQUcsS0FBSyxFQUFFLENBQUM7QUFBQSxNQUM3RTtBQUNBLFVBQUksTUFBTTtBQUNSLGFBQUssWUFBWSxLQUFLLEVBQUUsSUFBSSxHQUFHLEtBQUssRUFBRSxJQUFJLENBQUM7QUFDM0MsY0FBTSxXQUFXLEtBQUssSUFBSSxHQUFHLEtBQUssS0FBSyxLQUFLLEdBQUc7QUFDL0MsYUFBSyxTQUFTLEtBQUssRUFBRSxVQUFVLEtBQUssSUFBSSxNQUFNLFFBQVEsSUFBSSxDQUFDO0FBQzNELGNBQU0sU0FBUyxLQUFLLFVBQVUsUUFBUTtBQUN0QyxZQUFJLFFBQVE7QUFDVixnQkFBTSxLQUFLO0FBQ1gsZ0JBQU0sS0FBSztBQUNYLGlCQUFPLE1BQU07QUFDYixpQkFBTyxVQUFVLFNBQVUsSUFBSTtBQUMvQixpQkFBTyxnQkFBZ0IsQ0FBQyxLQUFLLElBQUksR0FBRyxDQUFDLEtBQUssSUFBSSxHQUFHLElBQUksSUFBSSxFQUFFO0FBQzNELGlCQUFPLFVBQVUsU0FBVSxDQUFDO0FBQzVCLGlCQUFPLGdCQUFnQixDQUFDLEtBQUssR0FBRyxDQUFDLEtBQUssR0FBRyxJQUFJLElBQUksRUFBRTtBQUNuRCxpQkFBTyxVQUFVLEdBQUcsVUFBVSxDQUFDO0FBQy9CLGlCQUFPLGtCQUFrQixDQUFDLEtBQUssR0FBRyxDQUFDLEtBQUssR0FBRyxJQUFJLElBQUksRUFBRTtBQUNyRCxpQkFBTyxVQUFVLFVBQVUsQ0FBQztBQUM1QixpQkFBTyxnQkFBZ0IsQ0FBQyxLQUFLLElBQUksSUFBSSxDQUFDLEtBQUssSUFBSSxJQUFJLEtBQUssSUFBSSxLQUFLLElBQUksRUFBRTtBQUN2RSxpQkFBTyxVQUFVLEtBQUssVUFBVSxJQUFJO0FBQ3BDLGlCQUFPLGtCQUFrQixDQUFDLEtBQUssSUFBSSxJQUFJLENBQUMsS0FBSyxJQUFJLElBQUksS0FBSyxJQUFJLEtBQUssSUFBSSxDQUFDO0FBQUEsUUFDMUU7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRUEsT0FBTyxPQUFlLE9BQXFCO0FBQ3pDLFVBQUksS0FBSyxTQUFVO0FBQ25CLFlBQU0sS0FBSyxLQUFLLElBQUksTUFBTSxRQUFRLEdBQUk7QUFDdEMsV0FBSyxlQUFlLEVBQUU7QUFBQSxJQUN4QjtBQUFBLElBRU8sZUFBZSxJQUFrQjtBQUN0QyxXQUFLLFdBQVc7QUFHaEIsVUFBSSxLQUFLLG1CQUFtQixHQUFHO0FBQzdCLGFBQUssbUJBQW1CLEtBQUssSUFBSSxHQUFHLEtBQUssbUJBQW1CLEtBQUssR0FBRztBQUFBLE1BQ3RFO0FBQ0EsWUFBTSxjQUFjLEtBQU8sS0FBSyxhQUFhLEtBQU87QUFDcEQsV0FBSyxnQkFBZ0IsZUFBQUEsUUFBTyxLQUFLLE9BQU8sS0FBSyxlQUFlLGFBQWEsS0FBSyxHQUFHO0FBQ2pGLFlBQU0saUJBQWlCLEtBQUssaUJBQWlCLEtBQUssbUJBQW1CLElBQUksT0FBTztBQUdoRixpQkFBVyxLQUFLLEtBQUssYUFBYTtBQUNoQyxVQUFFLE9BQU8sWUFBWSxFQUFFLFFBQVEsaUJBQWlCO0FBQUEsTUFDbEQ7QUFHQSxVQUFJLEtBQUssYUFBYSxTQUFTO0FBQzdCLGNBQU0sT0FBTyxLQUFLLGFBQWEsVUFBVSxNQUFNO0FBQy9DLGNBQU0sS0FBSyxNQUFNLFVBQVUsVUFBVTtBQUNyQyxZQUFJLEdBQUksSUFBRyxZQUFZLE9BQU87QUFBQSxNQUNoQztBQUdBLFlBQU0sZUFBZSxLQUFLLFVBQVUsZUFBZSxLQUFLLFVBQVU7QUFDbEUsVUFBSSxnQkFBZ0IsQ0FBQyxLQUFLLGFBQWE7QUFDckMsY0FBTSxNQUFNLEtBQUssbUJBQW1CLE1BQU0sSUFBSTtBQUM5QyxjQUFNLE1BQU0sT0FBTyxpQkFBaUI7QUFDcEMsYUFBSyxXQUFXLE1BQU0sV0FBVyxZQUFZLE1BQU07QUFDbkQsYUFBSyxXQUFXLEtBQUssV0FBVyxZQUFZLE1BQU0sT0FBTztBQUN6RCxhQUFLLFdBQVcsTUFBTSxXQUFXLFlBQVksTUFBTSxPQUFPO0FBQzFELGFBQUssY0FBYyxLQUFLLGFBQWEsS0FBSyxLQUFLLGtCQUFrQjtBQUFBLE1BQ25FO0FBR0EsVUFBSSxLQUFLLGFBQWEsR0FBRztBQUN2QixhQUFLLGFBQWEsS0FBSyxJQUFJLEdBQUcsS0FBSyxhQUFhLEVBQUU7QUFDbEQsY0FBTSxNQUFPLEtBQUssYUFBYSxPQUFRLEtBQUs7QUFDNUMsYUFBSyxtQkFBbUI7QUFBQSxVQUN0QixLQUFLLGtCQUFrQixLQUFLLE9BQU8sSUFBSSxJQUFJLEtBQUs7QUFBQSxVQUNoRCxLQUFLLGtCQUFrQixLQUFLLE9BQU8sSUFBSSxJQUFJLEtBQUssTUFBTTtBQUFBLFFBQ3hEO0FBQUEsTUFDRixPQUFPO0FBQ0wsYUFBSyxtQkFBbUIsWUFBWSxLQUFLLGdCQUFnQixLQUFLLGNBQWM7QUFBQSxNQUM5RTtBQUdBLFlBQU0sVUFBVTtBQUNoQixZQUFNLFVBQVU7QUFDaEIsWUFBTSxRQUFRLENBQUMsVUFBVSxLQUFLLGlCQUFpQixVQUFVLEtBQUs7QUFDOUQsV0FBSyxnQkFBZ0IsUUFBUTtBQUM3QixXQUFLLGtCQUFrQixLQUFLLGVBQWU7QUFFM0MsWUFBTSxXQUFXLEtBQUssSUFBSSxLQUFLLFVBQVUsR0FBRyxJQUFJO0FBQ2hELFdBQUssV0FBVyxXQUFXLEtBQUssaUJBQWlCO0FBR2pELFdBQUssZUFBZSxZQUFZO0FBR2hDLFdBQUssZ0JBQWdCLEVBQUU7QUFBQSxJQUN6QjtBQUFBLElBRVEsZUFBZSxRQUF1QjtBQUM1QyxZQUFNLElBQUksS0FBSztBQUNmLFFBQUUsTUFBTTtBQUVSLFlBQU0sSUFBSSxLQUFLLFdBQVc7QUFDMUIsWUFBTSxJQUFJLEtBQUssV0FBVztBQUMxQixZQUFNLElBQUksS0FBSyxXQUFXO0FBRzFCLFlBQU0sWUFBWSxLQUFLLGNBQ25CLFdBQ0EsU0FDRSxLQUFLLG1CQUFtQixNQUN0QixVQUNBLFdBQ0Y7QUFFTixRQUFFLFVBQVUsS0FBSyxFQUFFLFVBQVUsSUFBSSxJQUFJLFNBQVUsSUFBSTtBQUNuRCxRQUFFLFlBQVksRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxDQUFDO0FBQ2hDLFFBQUUsWUFBWSxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLENBQUM7QUFDaEMsUUFBRSxZQUFZLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsQ0FBQztBQUVoQyxRQUFFLFVBQVUsS0FBSyxFQUFFLFVBQVUsSUFBSSxHQUFHLFdBQVcsU0FBUyxPQUFPLElBQUk7QUFDbkUsUUFBRSxZQUFZLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsQ0FBQztBQUNoQyxRQUFFLFlBQVksRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxDQUFDO0FBQ2hDLFFBQUUsWUFBWSxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLENBQUM7QUFHaEMsVUFBSSxVQUFVLENBQUMsS0FBSyxhQUFhO0FBQy9CLGNBQU0sUUFDSixLQUFLLG1CQUFtQixNQUNwQjtBQUFBLFVBQ0UsQ0FBQyxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLENBQUM7QUFBQSxVQUNuQixDQUFDLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsQ0FBQztBQUFBLFFBQ3JCLElBQ0E7QUFBQSxVQUNFLENBQUMsRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxDQUFDO0FBQUEsVUFDbkIsQ0FBQyxFQUFFLEdBQUcsRUFBRSxHQUFHLEVBQUUsR0FBRyxFQUFFLENBQUM7QUFBQSxRQUNyQjtBQUVOLFVBQUUsVUFBVSxVQUFVLElBQUk7QUFDMUIsbUJBQVcsQ0FBQyxJQUFJLElBQUksSUFBSSxFQUFFLEtBQUssT0FBTztBQUNwQyxnQkFBTSxNQUFNLGVBQUFBLFFBQU8sS0FBSyxTQUFTLFFBQVEsSUFBSSxJQUFJLElBQUksRUFBRTtBQUN2RCxtQkFBUyxJQUFJLEtBQUssWUFBWSxJQUFJLEtBQUssS0FBSyxJQUFJO0FBQzlDLGtCQUFNLElBQUksSUFBSTtBQUNkLGtCQUFNLEtBQUssZUFBQUEsUUFBTyxLQUFLLE9BQU8sSUFBSSxJQUFJLENBQUM7QUFDdkMsa0JBQU0sS0FBSyxlQUFBQSxRQUFPLEtBQUssT0FBTyxJQUFJLElBQUksQ0FBQztBQUN2QyxjQUFFLFdBQVcsSUFBSSxJQUFJLEdBQUc7QUFBQSxVQUMxQjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBR0EsWUFBTSxNQUFNLEVBQUUsSUFBSSxFQUFFLElBQUksRUFBRSxLQUFLO0FBQy9CLFlBQU0sTUFBTSxFQUFFLElBQUksRUFBRSxJQUFJLEVBQUUsS0FBSyxJQUFJO0FBQ25DLFFBQUUsVUFBVSxVQUFVLElBQUk7QUFDMUIsUUFBRSxXQUFXLElBQUksSUFBSSxLQUFLLEVBQUUsVUFBVSxLQUFLLEVBQUU7QUFDN0MsUUFBRSxVQUFVLEdBQUcsV0FBVyxDQUFDO0FBQzNCLFFBQUUsYUFBYSxJQUFJLElBQUksS0FBSyxFQUFFLFVBQVUsS0FBSyxFQUFFO0FBRy9DLFFBQUUsVUFBVSxHQUFHLFdBQVcsQ0FBQztBQUMzQixRQUFFLFlBQVksS0FBSyxHQUFHLElBQUksS0FBSyxHQUFHLEVBQUU7QUFDcEMsVUFBSSxDQUFDLFVBQVUsS0FBSyxtQkFBbUIsS0FBSztBQUMxQyxVQUFFLFlBQVksSUFBSSxLQUFLLEdBQUcsSUFBSSxLQUFLLENBQUM7QUFBQSxNQUN0QztBQUFBLElBQ0Y7QUFBQSxJQUVRLGdCQUFnQixJQUFrQjtBQUN4QyxZQUFNLElBQUksS0FBSztBQUNmLFFBQUUsTUFBTTtBQUdSLGVBQVMsSUFBSSxLQUFLLE9BQU8sU0FBUyxHQUFHLEtBQUssR0FBRyxLQUFLO0FBQ2hELGNBQU0sSUFBSSxLQUFLLE9BQU8sQ0FBQztBQUN2QixVQUFFLFFBQVE7QUFDVixZQUFJLEVBQUUsUUFBUSxHQUFHO0FBQ2YsZUFBSyxPQUFPLE9BQU8sR0FBRyxDQUFDO0FBQ3ZCO0FBQUEsUUFDRjtBQUNBLFVBQUUsTUFBTSxNQUFNO0FBQ2QsVUFBRSxLQUFLLEVBQUUsS0FBSztBQUNkLFVBQUUsS0FBSyxFQUFFLEtBQUs7QUFDZCxjQUFNLFFBQVEsS0FBSyxJQUFJLEdBQUcsRUFBRSxPQUFPLEVBQUUsT0FBTztBQUM1QyxVQUFFLFVBQVUsRUFBRSxPQUFPLEtBQUs7QUFDMUIsVUFBRSxXQUFXLEVBQUUsR0FBRyxFQUFFLEdBQUcsRUFBRSxPQUFPLFFBQVEsQ0FBQztBQUFBLE1BQzNDO0FBR0EsZUFBUyxJQUFJLEtBQUssV0FBVyxTQUFTLEdBQUcsS0FBSyxHQUFHLEtBQUs7QUFDcEQsY0FBTSxPQUFPLEtBQUssV0FBVyxDQUFDO0FBQzlCLGFBQUssVUFBVSxNQUFNO0FBQ3JCLGFBQUssU0FBUyxPQUFPO0FBQ3JCLFlBQUksS0FBSyxTQUFTLEtBQUssS0FBSyxVQUFVLEtBQUssV0FBVztBQUNwRCxlQUFLLFdBQVcsT0FBTyxHQUFHLENBQUM7QUFDM0I7QUFBQSxRQUNGO0FBQ0EsVUFBRSxVQUFVLEdBQUcsVUFBVSxLQUFLLEtBQUs7QUFDbkMsVUFBRSxhQUFhLEtBQUssR0FBRyxLQUFLLEdBQUcsS0FBSyxNQUFNO0FBQUEsTUFDNUM7QUFBQSxJQUNGO0FBQUEsSUFFTyxpQkFBa0M7QUFDdkMsYUFBTztBQUFBLFFBQ0wsUUFBUSxLQUFLO0FBQUEsUUFDYixPQUFPLEtBQUs7QUFBQSxRQUNaLFlBQVksS0FBSztBQUFBLFFBQ2pCLFlBQVksY0FBYztBQUFBLFFBQzFCLE9BQU8sS0FBSztBQUFBLFFBQ1osV0FBVyxLQUFLO0FBQUEsUUFDaEIsWUFBWSxLQUFLO0FBQUEsUUFDakIsT0FBTztBQUFBLFFBQ1AsZ0JBQWdCLEtBQUssZ0JBQWdCO0FBQUEsUUFDckMsT0FBTyxFQUFFLEdBQUcsS0FBSyxNQUFNO0FBQUEsUUFDdkIsZ0JBQWdCLEtBQUs7QUFBQSxRQUNyQixpQkFBaUIsTUFBTSxLQUFLLEtBQUssa0JBQWtCO0FBQUEsUUFDbkQsZ0JBQWdCLENBQUMsR0FBRyxLQUFLLGNBQWM7QUFBQSxRQUN2QyxlQUFlLEtBQUs7QUFBQSxRQUNwQixPQUFPLGFBQWEsUUFBUTtBQUFBLFFBQzVCLFFBQVE7QUFBQSxVQUNOLE1BQU07QUFBQSxVQUNOLG1CQUFtQixLQUFLO0FBQUEsUUFDMUI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLElBRVEsdUJBQTZCO0FBQ25DLFlBQU0sT0FBTztBQUNiLGFBQU8sT0FBTztBQUFBLFFBQ1osSUFBSSxRQUF5QjtBQUMzQixpQkFBTyxLQUFLLGVBQWU7QUFBQSxRQUM3QjtBQUFBLFFBQ0EsSUFBSSxTQUF1QjtBQUN6QixnQkFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxnQkFBTSxTQUFTLFVBQVU7QUFDekIsbUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGlCQUFLLGVBQWUsTUFBTTtBQUFBLFVBQzVCO0FBQUEsUUFDRjtBQUFBLFFBQ0EsUUFBYztBQUNaLGVBQUssV0FBVztBQUFBLFFBQ2xCO0FBQUEsUUFDQSxTQUFlO0FBQ2IsZUFBSyxXQUFXO0FBQUEsUUFDbEI7QUFBQSxRQUNBLFlBQWtCO0FBQ2hCLGVBQUssVUFBVTtBQUFBLFFBQ2pCO0FBQUEsUUFDQSxVQUFVLE1BQWdCLE9BQXFCO0FBQzdDLGVBQUssVUFBVSxNQUFNLEtBQUs7QUFBQSxRQUM1QjtBQUFBLFFBQ0EsWUFBWSxJQUF5QjtBQUNuQyxlQUFLLFlBQVksRUFBRTtBQUFBLFFBQ3JCO0FBQUEsUUFDQSxtQkFBbUIsT0FBcUI7QUFDdEMsZUFBSyxtQkFBbUIsS0FBSztBQUFBLFFBQy9CO0FBQUEsUUFDQSxZQUFrQjtBQUNoQixlQUFLLFVBQVU7QUFBQSxRQUNqQjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjs7O0FMMWxFQSxNQUFNLFNBQXVDO0FBQUEsSUFDM0MsTUFBTSxlQUFBQyxRQUFPO0FBQUEsSUFDYixRQUFRO0FBQUEsSUFDUixPQUFPLE9BQU87QUFBQSxJQUNkLFFBQVEsT0FBTztBQUFBLElBQ2YsaUJBQWlCO0FBQUEsSUFDakIsT0FBTztBQUFBLE1BQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLElBQzNCO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxjQUFjO0FBQUEsSUFDaEI7QUFBQSxJQUNBLE9BQU8sQ0FBQyxXQUFXLGNBQWM7QUFBQSxFQUNuQztBQUVBLE1BQU0sT0FBTyxJQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNO0FBR25DLE9BQUssT0FBTyxLQUFLLGVBQUFBLFFBQU8sS0FBSyxPQUFPLE9BQU8sTUFBTTtBQUMvQyxVQUFNLFNBQVMsS0FBSztBQUNwQixRQUFJLFFBQVE7QUFDVixhQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxNQUFNO0FBQ2pELFVBQUUsZUFBZTtBQUFBLE1BQ25CLENBQUM7QUFBQSxJQUNIO0FBQUEsRUFDRixDQUFDOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
