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

  // ../tmp/pf-build-phaser-shim-Gfcj1Q/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Gfcj1Q/phaser-global-shim.cjs"(exports, module) {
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
  var TRACKS = {
    bgm: "assets/audio/pond_bgm.mp3",
    hop: "assets/audio/hop.wav",
    splash: "assets/audio/splash.wav",
    chime_correct: "assets/audio/chime_correct.wav",
    chime_chain: "assets/audio/chime_chain.wav",
    blossom: "assets/audio/blossom.wav",
    sink_warn: "assets/audio/sink_warn.wav",
    bubble_pop: "assets/audio/bubble_pop.wav",
    interval_switch: "assets/audio/interval_switch.wav",
    stage_clear: "assets/audio/stage_clear.wav"
  };
  var PondAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.42,
        sfxVolume: 0.72,
        muteStorageKey: "lily_pad_leap_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      if (this.loaded) return;
      await this.manager.load(TRACKS);
      this.loaded = true;
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted && this.loaded) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.42, fadeMs: 600 });
      }
    }
    ensureBgm() {
      if (!this.bgmStarted && this.loaded) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.42, fadeMs: 400 });
      }
    }
    playHop(boostTier = 0) {
      this.manager.playSfx("hop", {
        volume: 0.65,
        rate: 1 + boostTier * 0.08,
        jitter: 0.04
      });
    }
    playSplash() {
      this.manager.playSfx("splash", { volume: 0.78, jitter: 0.05 });
    }
    playCorrect(chain) {
      const rate = Math.min(1.65, 0.96 + Math.max(0, chain - 1) * 0.085);
      if (chain >= 2) {
        this.manager.playSfx("chime_chain", { volume: 0.72, rate });
      } else {
        this.manager.playSfx("chime_correct", { volume: 0.72, rate });
      }
    }
    playBlossom() {
      this.manager.playSfx("blossom", { volume: 0.78, jitter: 0.05 });
    }
    playSinkWarn() {
      this.manager.playSfx("sink_warn", { volume: 0.75 });
    }
    playBubblePop() {
      this.manager.playSfx("bubble_pop", { volume: 0.72, jitter: 0.08 });
    }
    playIntervalSwitch() {
      this.manager.playSfx("interval_switch", { volume: 0.68 });
    }
    playStageClear() {
      this.manager.playSfx("stage_clear", { volume: 0.8 });
    }
    toggleMute() {
      this.manager.toggleMute();
      return this.manager.isMuted();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };
  var pondAudio = new PondAudio();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    fontsReady = false;
    assetsReady = false;
    launched = false;
    constructor() {
      super("BootScene");
    }
    init() {
      this.fontsReady = false;
      this.assetsReady = false;
      this.launched = false;
    }
    preload() {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor("#1b4f56");
      const barBg = this.add.rectangle(width / 2, height / 2, 260, 18, 929588, 0.9);
      barBg.setStrokeStyle(2, 8378548, 0.9);
      const barFill = this.add.rectangle(width / 2 - 126, height / 2, 4, 12, 7201691).setOrigin(0, 0.5);
      const label = this.add.text(width / 2, height / 2 - 30, "Preparing Pond...", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "18px",
        color: "#e8fbf2"
      }).setOrigin(0.5);
      this.load.on("progress", (p) => {
        barFill.width = Math.max(4, 252 * p);
      });
      this.load.on("complete", () => {
        label.setText("Ready!");
      });
      this.load.image("pond_sky", "assets/backgrounds/pond_sky.png");
      this.load.image("pond_mid", "assets/backgrounds/pond_mid.png");
      this.load.image("water_tile", "assets/backgrounds/water_tile.png");
      this.load.image("frog_fallback", "assets/frog_idle.png");
      this.load.image("lily_pad", "assets/sprites/lily_pad.png");
      this.load.image("moss_pad", "assets/sprites/moss_pad.png");
      this.load.image("goal_pad", "assets/sprites/goal_pad.png");
      this.load.image("lotus_blossom", "assets/sprites/lotus_blossom.png");
      this.load.image("bubble_trap", "assets/sprites/bubble_trap.png");
      this.load.pack("frog_idle_pack", "assets/frog_idle/pack.json");
      this.load.pack("frog_hop_pack", "assets/frog_hop/pack.json");
      this.load.pack("frog_jump_pack", "assets/frog_jump/pack.json");
      this.load.pack("frog_hurt_pack", "assets/frog_hurt/pack.json");
    }
    create() {
      this.assetsReady = true;
      void pondAudio.preload();
      const fontsPromise = typeof document !== "undefined" && document.fonts?.ready ? document.fonts.ready.catch(() => void 0) : Promise.resolve();
      void fontsPromise.then(() => {
        this.fontsReady = true;
        this.tryLaunch();
      });
      this.time.delayedCall(600, () => {
        this.fontsReady = true;
        this.tryLaunch();
      });
    }
    tryLaunch() {
      if (this.launched || !this.assetsReady || !this.fontsReady) return;
      this.launched = true;
      this.scene.start("PondScene", { stageIndex: 0, startMode: "title" });
    }
  };

  // src/scenes/PondScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/stages.ts
  var STAGES = [
    // =========================================================================
    // STAGE 1: Whispering Shallows — Count by 2s
    // =========================================================================
    {
      index: 0,
      name: "Whispering Shallows",
      subtitle: "Skip Count by 2s",
      defaultInterval: 2,
      recommendedLabel: "Count by 2s",
      worldWidth: 3350,
      pads: [
        { id: "s1_start", x: 180, yOffset: 0, value: 2, kind: "start", width: 158 },
        // Step 1: 4 (true) vs 3 (decoy)
        { id: "s1_p3", x: 375, yOffset: 0, value: 3, kind: "normal" },
        { id: "s1_p4", x: 375, yOffset: 88, value: 4, kind: "normal" },
        // Step 2: 6 (true) vs 5 (decoy)
        { id: "s1_p6", x: 585, yOffset: 10, value: 6, kind: "normal" },
        { id: "s1_p5", x: 755, yOffset: 84, value: 5, kind: "normal" },
        // Step 3: 8 (true)
        { id: "s1_p8", x: 810, yOffset: 0, value: 8, kind: "normal" },
        // Step 4: 10 (true) vs 9 (decoy)
        { id: "s1_p9", x: 1015, yOffset: 0, value: 9, kind: "normal" },
        { id: "s1_p10", x: 1040, yOffset: 94, value: 10, kind: "normal" },
        // Firefly bonus upper path (unlocks at chain >= 3!)
        { id: "s1_b12", x: 1265, yOffset: 175, value: 12, kind: "bonus" },
        { id: "s1_b14", x: 1495, yOffset: 185, value: 14, kind: "bonus" },
        // Lower main path: 12 (moss!) & 11 (decoy)
        { id: "s1_p11", x: 1230, yOffset: 0, value: 11, kind: "normal" },
        { id: "s1_p12", x: 1320, yOffset: 48, value: 12, kind: "moss" },
        // Step 6: 14 (true) vs 13 (decoy)
        { id: "s1_p14", x: 1555, yOffset: 6, value: 14, kind: "normal" },
        { id: "s1_p13", x: 1750, yOffset: 78, value: 13, kind: "normal" },
        // Wide speed-boost gap! 14 -> 16 (255px gap, easy with chain speed boost or stepping via 15 quick-hop)
        { id: "s1_p15", x: 1735, yOffset: 0, value: 15, kind: "normal" },
        { id: "s1_p16", x: 1930, yOffset: 12, value: 16, kind: "normal" },
        // Step 8: 18 (moss) vs 17 (decoy)
        { id: "s1_p17", x: 2135, yOffset: 0, value: 17, kind: "normal" },
        { id: "s1_p18", x: 2165, yOffset: 92, value: 18, kind: "moss" },
        // Step 9: 20 (true) vs 19 (decoy)
        { id: "s1_p20", x: 2405, yOffset: 18, value: 20, kind: "normal" },
        { id: "s1_p19", x: 2600, yOffset: 82, value: 19, kind: "normal" },
        // Step 10: 22 (true)
        { id: "s1_p22", x: 2655, yOffset: 0, value: 22, kind: "normal" },
        // Step 11: 24 (true)
        { id: "s1_p24", x: 2885, yOffset: 45, value: 24, kind: "normal" },
        // Goal
        { id: "s1_goal", x: 3130, yOffset: 8, value: null, kind: "goal", width: 195 }
      ],
      blossoms: [
        { id: "s1_bl1", x: 480, yOffset: 150, requiresChain: 0 },
        { id: "s1_bl2", x: 925, yOffset: 145, requiresChain: 1 },
        { id: "s1_bl3", x: 1380, yOffset: 245, requiresChain: 2 },
        { id: "s1_bl4", x: 1745, yOffset: 155, requiresChain: 1 },
        { id: "s1_bl5", x: 2285, yOffset: 158, requiresChain: 1 },
        { id: "s1_bl6", x: 2770, yOffset: 128, requiresChain: 2 }
      ],
      bubbles: [
        { id: "s1_bub1", x: 1440, yOffset: 95, bobRange: 30, speed: 1.8 },
        { id: "s1_bub2", x: 2530, yOffset: 115, bobRange: 28, speed: 2.1 }
      ],
      currents: [
        { id: "s1_cur1", x: 1520, width: 320, forceX: -65 }
      ]
    },
    // =========================================================================
    // STAGE 2: Lotus Meadow — Count by 5s
    // =========================================================================
    {
      index: 1,
      name: "Lotus Meadow",
      subtitle: "Skip Count by 5s",
      defaultInterval: 5,
      recommendedLabel: "Count by 5s",
      worldWidth: 3500,
      pads: [
        { id: "s2_start", x: 180, yOffset: 0, value: 5, kind: "start", width: 158 },
        // 10 (true) vs 8 (decoy)
        { id: "s2_p8", x: 385, yOffset: 0, value: 8, kind: "normal" },
        { id: "s2_p10", x: 395, yOffset: 92, value: 10, kind: "normal" },
        // 15 (true) vs 12 (decoy)
        { id: "s2_p15", x: 620, yOffset: 14, value: 15, kind: "normal" },
        { id: "s2_p12", x: 825, yOffset: 92, value: 12, kind: "normal" },
        // 20 (moss)
        { id: "s2_p20", x: 865, yOffset: 0, value: 20, kind: "moss" },
        // 25 (true) vs 23 (decoy)
        { id: "s2_p23", x: 1075, yOffset: 0, value: 23, kind: "normal" },
        { id: "s2_p25", x: 1105, yOffset: 96, value: 25, kind: "normal" },
        // Firefly bonus upper path (30 -> 35 high)
        { id: "s2_b30", x: 1345, yOffset: 180, value: 30, kind: "bonus" },
        { id: "s2_b35", x: 1595, yOffset: 185, value: 35, kind: "bonus" },
        // Lower path: 30 (true) & 28 (decoy)
        { id: "s2_p28", x: 1300, yOffset: 0, value: 28, kind: "normal" },
        { id: "s2_p30", x: 1385, yOffset: 54, value: 30, kind: "normal" },
        // 35 (moss) vs 34 (decoy)
        { id: "s2_p35", x: 1635, yOffset: 10, value: 35, kind: "moss" },
        { id: "s2_p34", x: 1840, yOffset: 86, value: 34, kind: "normal" },
        // 40 (true) after wider gap with decoy 38
        { id: "s2_p38", x: 1835, yOffset: 0, value: 38, kind: "normal" },
        { id: "s2_p40", x: 2045, yOffset: 16, value: 40, kind: "normal" },
        // 45 (true) vs 42 (decoy)
        { id: "s2_p42", x: 2255, yOffset: 0, value: 42, kind: "normal" },
        { id: "s2_p45", x: 2295, yOffset: 98, value: 45, kind: "normal" },
        // 50 (moss) vs 48 (decoy)
        { id: "s2_p50", x: 2545, yOffset: 24, value: 50, kind: "moss" },
        { id: "s2_p48", x: 2745, yOffset: 92, value: 48, kind: "normal" },
        // 55 (true)
        { id: "s2_p55", x: 2795, yOffset: 4, value: 55, kind: "normal" },
        // 60 (true)
        { id: "s2_p60", x: 3030, yOffset: 52, value: 60, kind: "normal" },
        // Goal
        { id: "s2_goal", x: 3285, yOffset: 8, value: null, kind: "goal", width: 195 }
      ],
      blossoms: [
        { id: "s2_bl1", x: 505, yOffset: 155, requiresChain: 0 },
        { id: "s2_bl2", x: 985, yOffset: 150, requiresChain: 1 },
        { id: "s2_bl3", x: 1470, yOffset: 250, requiresChain: 2 },
        { id: "s2_bl4", x: 1945, yOffset: 155, requiresChain: 1 },
        { id: "s2_bl5", x: 2425, yOffset: 165, requiresChain: 2 },
        { id: "s2_bl6", x: 2915, yOffset: 140, requiresChain: 1 }
      ],
      bubbles: [
        { id: "s2_bub1", x: 745, yOffset: 112, bobRange: 32, speed: 2 },
        { id: "s2_bub2", x: 1755, yOffset: 115, bobRange: 34, speed: 2.2 },
        { id: "s2_bub3", x: 2675, yOffset: 120, bobRange: 28, speed: 2.3 }
      ],
      currents: [
        { id: "s2_cur1", x: 1180, width: 340, forceX: -75 },
        { id: "s2_cur2", x: 2380, width: 320, forceX: 75 }
      ]
    },
    // =========================================================================
    // STAGE 3: Sunlit Crossing — Count by 10s
    // =========================================================================
    {
      index: 2,
      name: "Sunlit Crossing",
      subtitle: "Skip Count by 10s",
      defaultInterval: 10,
      recommendedLabel: "Count by 10s",
      worldWidth: 3600,
      pads: [
        { id: "s3_start", x: 180, yOffset: 0, value: 10, kind: "start", width: 158 },
        // 20 (true) vs 15 (decoy)
        { id: "s3_p15", x: 390, yOffset: 0, value: 15, kind: "normal" },
        { id: "s3_p20", x: 405, yOffset: 94, value: 20, kind: "normal" },
        // 30 (moss) vs 25 (decoy)
        { id: "s3_p30", x: 645, yOffset: 16, value: 30, kind: "moss" },
        { id: "s3_p25", x: 855, yOffset: 95, value: 25, kind: "normal" },
        // 40 (true)
        { id: "s3_p40", x: 895, yOffset: 0, value: 40, kind: "normal" },
        // 50 (true) vs 45 (decoy)
        { id: "s3_p45", x: 1110, yOffset: 0, value: 45, kind: "normal" },
        { id: "s3_p50", x: 1145, yOffset: 100, value: 50, kind: "normal" },
        // Firefly bonus upper path (60 -> 70)
        { id: "s3_b60", x: 1395, yOffset: 185, value: 60, kind: "bonus" },
        { id: "s3_b70", x: 1655, yOffset: 188, value: 70, kind: "bonus" },
        // Main path: 60 (moss) vs 55 (decoy)
        { id: "s3_p55", x: 1345, yOffset: 0, value: 55, kind: "normal" },
        { id: "s3_p60", x: 1430, yOffset: 56, value: 60, kind: "moss" },
        // 70 (true)
        { id: "s3_p70", x: 1690, yOffset: 12, value: 70, kind: "normal" },
        // Wide leap with decoy 75 in between -> 80
        { id: "s3_p75", x: 1900, yOffset: 0, value: 75, kind: "normal" },
        { id: "s3_p80", x: 2120, yOffset: 24, value: 80, kind: "normal" },
        // 90 (moss) vs 85 (decoy)
        { id: "s3_p85", x: 2340, yOffset: 0, value: 85, kind: "normal" },
        { id: "s3_p90", x: 2380, yOffset: 98, value: 90, kind: "moss" },
        // 100 (true) vs 95 (decoy)
        { id: "s3_p100", x: 2635, yOffset: 22, value: 100, kind: "normal" },
        { id: "s3_p95", x: 2845, yOffset: 92, value: 95, kind: "normal" },
        // 110 (true)
        { id: "s3_p110", x: 2895, yOffset: 6, value: 110, kind: "normal" },
        // 120 (true)
        { id: "s3_p120", x: 3140, yOffset: 56, value: 120, kind: "normal" },
        // Goal
        { id: "s3_goal", x: 3395, yOffset: 8, value: null, kind: "goal", width: 195 }
      ],
      blossoms: [
        { id: "s3_bl1", x: 525, yOffset: 158, requiresChain: 0 },
        { id: "s3_bl2", x: 1020, yOffset: 152, requiresChain: 1 },
        { id: "s3_bl3", x: 1525, yOffset: 252, requiresChain: 2 },
        { id: "s3_bl4", x: 2010, yOffset: 160, requiresChain: 1 },
        { id: "s3_bl5", x: 2510, yOffset: 165, requiresChain: 2 },
        { id: "s3_bl6", x: 3020, yOffset: 145, requiresChain: 1 }
      ],
      bubbles: [
        { id: "s3_bub1", x: 770, yOffset: 118, bobRange: 34, speed: 2.1 },
        { id: "s3_bub2", x: 1815, yOffset: 120, bobRange: 34, speed: 2.3 },
        { id: "s3_bub3", x: 2765, yOffset: 122, bobRange: 30, speed: 2.4 }
      ],
      currents: [
        { id: "s3_cur1", x: 1280, width: 350, forceX: -85 },
        { id: "s3_cur2", x: 2480, width: 360, forceX: 85 }
      ]
    },
    // =========================================================================
    // STAGE 4: Firefly Lagoon — Mixed 2s, 5s & 10s!
    // =========================================================================
    {
      index: 3,
      name: "Firefly Lagoon",
      subtitle: "Switch Intervals: 2s, 5s & 10s",
      defaultInterval: 2,
      recommendedLabel: "Mixed 2s / 5s / 10s",
      worldWidth: 3850,
      pads: [
        // Section A: Count by 2s (4 -> 6 -> 8 -> 10)
        { id: "s4_start", x: 180, yOffset: 0, value: 4, kind: "start", width: 158, hintInterval: 2 },
        { id: "s4_p5", x: 385, yOffset: 0, value: 5, kind: "normal" },
        { id: "s4_p6", x: 400, yOffset: 90, value: 6, kind: "normal" },
        { id: "s4_p8", x: 635, yOffset: 18, value: 8, kind: "moss" },
        { id: "s4_p9", x: 835, yOffset: 88, value: 9, kind: "normal" },
        // Checkpoint 1: 10 -> Switch to 5s! (10 is valid for both 2s and 5s!)
        { id: "s4_cp5", x: 895, yOffset: 4, value: 10, kind: "checkpoint", width: 162, hintInterval: 5 },
        // Section B: Count by 5s (10 -> 15 -> 20 -> 25 -> 30)
        { id: "s4_p14", x: 1110, yOffset: 0, value: 14, kind: "normal" },
        { id: "s4_p15", x: 1140, yOffset: 94, value: 15, kind: "normal" },
        { id: "s4_p20", x: 1385, yOffset: 24, value: 20, kind: "moss" },
        // Firefly bonus path (25 -> 30 high)
        { id: "s4_b25", x: 1625, yOffset: 180, value: 25, kind: "bonus" },
        { id: "s4_b30", x: 1875, yOffset: 180, value: 30, kind: "bonus" },
        { id: "s4_p22", x: 1595, yOffset: 0, value: 22, kind: "normal" },
        { id: "s4_p25", x: 1665, yOffset: 68, value: 25, kind: "normal" },
        // Checkpoint 2: 30 -> Switch to 10s! (30 is valid for both 5s and 10s!)
        { id: "s4_cp10", x: 1935, yOffset: 8, value: 30, kind: "checkpoint", width: 162, hintInterval: 10 },
        // Section C: Count by 10s (30 -> 40 -> 50 -> 60 -> 70 -> 80)
        { id: "s4_p35", x: 2155, yOffset: 0, value: 35, kind: "normal" },
        { id: "s4_p40", x: 2190, yOffset: 96, value: 40, kind: "normal" },
        { id: "s4_p50", x: 2450, yOffset: 20, value: 50, kind: "moss" },
        { id: "s4_p55", x: 2665, yOffset: 0, value: 55, kind: "normal" },
        { id: "s4_p60", x: 2715, yOffset: 94, value: 60, kind: "normal" },
        { id: "s4_p70", x: 2985, yOffset: 26, value: 70, kind: "moss" },
        { id: "s4_p75", x: 3200, yOffset: 88, value: 75, kind: "normal" },
        { id: "s4_p80", x: 3260, yOffset: 10, value: 80, kind: "normal" },
        // Goal
        { id: "s4_goal", x: 3560, yOffset: 8, value: null, kind: "goal", width: 195 }
      ],
      blossoms: [
        { id: "s4_bl1", x: 520, yOffset: 152, requiresChain: 0 },
        { id: "s4_bl2", x: 1265, yOffset: 158, requiresChain: 1 },
        { id: "s4_bl3", x: 1750, yOffset: 248, requiresChain: 2 },
        { id: "s4_bl4", x: 2320, yOffset: 160, requiresChain: 1 },
        { id: "s4_bl5", x: 2850, yOffset: 162, requiresChain: 2 },
        { id: "s4_bl6", x: 3410, yOffset: 140, requiresChain: 1 }
      ],
      bubbles: [
        { id: "s4_bub1", x: 760, yOffset: 112, bobRange: 30, speed: 2 },
        { id: "s4_bub2", x: 1530, yOffset: 115, bobRange: 32, speed: 2.2 },
        { id: "s4_bub3", x: 2585, yOffset: 122, bobRange: 34, speed: 2.3 }
      ],
      currents: [
        { id: "s4_cur1", x: 1240, width: 330, forceX: -80 },
        { id: "s4_cur2", x: 2830, width: 340, forceX: 85 }
      ]
    }
  ];

  // src/scenes/PondScene.ts
  var WORLD_HEIGHT = 720;
  var WATER_Y = 560;
  var BASE_SPEED = 275;
  var BASE_JUMP = -615;
  var GRAVITY_Y = 1280;
  var FROG_BODY_W = 46;
  var PondScene = class extends import_phaser2.default.Scene {
    stageIndex = 0;
    stage;
    screenMode = "title";
    // Cameras & layers
    uiCam;
    worldLayer;
    uiLayer;
    // Parallax & water
    skyBg;
    midBg;
    waterTile;
    waterOverlayGfx;
    currentGfx;
    // Frog state (custom crisp arcade-style kinematics for rock-solid one-way pads + sim())
    frog;
    frogX = 180;
    frogY = WATER_Y - 12;
    frogVx = 0;
    frogVy = 0;
    frogFacingRight = true;
    onGround = false;
    standingPad = null;
    coyoteTimer = 0;
    jumpBufferTimer = 0;
    currentAnim = "";
    animLockTimer = 0;
    animMetas = {};
    hasVideoAnims = false;
    invincibleTimer = 0;
    trailTimer = 0;
    // Skip-counting state
    interval = 2;
    chain = 0;
    maxChain = 0;
    lastMultiple = null;
    expectedNext = null;
    score = 0;
    stars = 0;
    lives = 3;
    bubbleSlowTimer = 0;
    checkpointX = 180;
    checkpointY = WATER_Y - 12;
    checkpointVal = 2;
    // World entities
    pads = [];
    blossoms = [];
    bubbles = [];
    ripples = [];
    fireflies = [];
    timeAcc = 0;
    paused = false;
    // Input state
    cursors;
    keyA;
    keyD;
    keyW;
    keySpace;
    keyEnter;
    touchLeft = false;
    touchRight = false;
    touchJumpJustPressed = false;
    touchJumpHeld = false;
    prevGamepadJump = false;
    prevGamepadLB = false;
    prevGamepadRB = false;
    isTouchDevice = false;
    // HUD elements (screen-space on uiLayer)
    hudRoot;
    topLeftPanel;
    stageTitleTxt;
    heartsTxt;
    scoreTxt;
    topCenterPanel;
    intervalBtns = /* @__PURE__ */ new Map();
    sequenceTxt;
    chainTxt;
    boostBarBg;
    boostBarFill;
    bubbleStatusTxt;
    topRightPanel;
    muteBtnTxt;
    touchControlsContainer;
    touchLeftBtn;
    touchRightBtn;
    touchJumpBtn;
    overlayContainer;
    resizeHandler;
    constructor() {
      super("PondScene");
    }
    init(data) {
      this.stageIndex = import_phaser2.default.Math.Clamp(data?.stageIndex ?? 0, 0, STAGES.length - 1);
      this.screenMode = data?.startMode ?? "title";
      this.stage = STAGES[this.stageIndex];
      this.interval = this.stage.defaultInterval;
      this.chain = 0;
      this.maxChain = 0;
      this.lastMultiple = null;
      this.expectedNext = null;
      this.score = 0;
      this.stars = 0;
      this.lives = 3;
      this.frogFacingRight = true;
      this.bubbleSlowTimer = 0;
      this.invincibleTimer = 0;
      this.coyoteTimer = 0;
      this.jumpBufferTimer = 0;
      this.animLockTimer = 0;
      this.currentAnim = "";
      this.paused = false;
      this.touchLeft = false;
      this.touchRight = false;
      this.touchJumpJustPressed = false;
      this.touchJumpHeld = false;
      this.pads = [];
      this.blossoms = [];
      this.bubbles = [];
      this.ripples = [];
      this.fireflies = [];
      this.intervalBtns.clear();
    }
    create() {
      this.isTouchDevice = typeof window !== "undefined" && (window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window);
      this.loadAnimationMetadata();
      this.worldLayer = this.add.layer();
      this.uiLayer = this.add.layer();
      const { width, height } = this.scale;
      this.uiCam = this.cameras.add(0, 0, width, height);
      this.uiCam.setScroll(0, 0);
      this.uiCam.setZoom(1);
      this.cameras.main.ignore(this.uiLayer);
      this.uiCam.ignore(this.worldLayer);
      this.buildBackgrounds();
      this.buildStageEntities();
      this.buildFrog();
      this.buildFireflies();
      this.buildHud();
      this.buildTouchControls();
      this.overlayContainer = this.add.container(0, 0);
      this.uiLayer.add(this.overlayContainer);
      this.setupKeyboard();
      this.cameras.main.setBounds(0, 0, this.stage.worldWidth, WORLD_HEIGHT);
      this.cameras.main.startFollow(this.frog, true, 0.1, 0.08, -110, 40);
      this.layoutViewport(width, height);
      this.resizeHandler = (gameSize) => {
        this.layoutViewport(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", this.handleShutdown, this);
      if (this.screenMode === "title") {
        this.showTitleOverlay();
      } else {
        this.startGameplay();
      }
      this.registerWindowHandle();
    }
    handleShutdown() {
      if (this.resizeHandler) {
        this.scale.off("resize", this.resizeHandler);
        this.resizeHandler = void 0;
      }
    }
    loadAnimationMetadata() {
      const names = ["frog_idle", "frog_hop", "frog_jump", "frog_hurt"];
      this.hasVideoAnims = true;
      for (const name of names) {
        const json = this.cache.json.get(`${name}__anims`);
        if (!this.anims.exists(name)) {
          this.hasVideoAnims = false;
        }
        if (json && Array.isArray(json.origin) && Array.isArray(json.textureSize)) {
          this.animMetas[name] = {
            origin: [json.origin[0], json.origin[1]],
            textureSize: [json.textureSize[0], json.textureSize[1]],
            contentBox: json.contentBox,
            cycleSeconds: json.cycleSeconds,
            strideHeights: json.strideHeights
          };
        } else {
          this.animMetas[name] = {
            origin: [0.5, 0.92],
            textureSize: [128, 128]
          };
        }
      }
    }
    buildBackgrounds() {
      const padX = 500;
      const padTop = 320;
      const bgWidth = this.stage.worldWidth + padX * 2;
      this.skyBg = this.add.tileSprite(-padX, -padTop, bgWidth, WORLD_HEIGHT + padTop + 80, "pond_sky").setOrigin(0, 0).setScrollFactor(0.14, 0).setDepth(0);
      this.skyBg.setTileScale(0.86, 0.86);
      this.worldLayer.add(this.skyBg);
      this.midBg = this.add.tileSprite(-padX, -padTop * 0.45, bgWidth, WORLD_HEIGHT + padTop * 0.5, "pond_mid").setOrigin(0, 0).setScrollFactor(0.36, 0).setDepth(2).setAlpha(0.88);
      this.midBg.setTileScale(0.82, 0.82);
      this.worldLayer.add(this.midBg);
      this.waterTile = this.add.tileSprite(-padX, WATER_Y - 14, bgWidth + 600, WORLD_HEIGHT - WATER_Y + 320, "water_tile").setOrigin(0, 0).setDepth(5).setAlpha(0.94);
      this.waterTile.setTileScale(0.42, 0.36);
      this.worldLayer.add(this.waterTile);
      this.waterOverlayGfx = this.add.graphics().setDepth(6);
      this.worldLayer.add(this.waterOverlayGfx);
      this.currentGfx = this.add.graphics().setDepth(7);
      this.worldLayer.add(this.currentGfx);
    }
    buildStageEntities() {
      for (const def of this.stage.pads) {
        const baseY = WATER_Y - def.yOffset;
        const targetWidth = def.width ?? (def.kind === "goal" ? 195 : 146);
        const container = this.add.container(def.x, baseY).setDepth(10);
        this.worldLayer.add(container);
        const glowRing = this.add.ellipse(0, 12, targetWidth * 0.96, 26, 736316, 0.28);
        container.add(glowRing);
        const texKey = def.kind === "goal" ? "goal_pad" : def.kind === "moss" ? "moss_pad" : "lily_pad";
        const sprite = this.add.image(0, 0, texKey).setOrigin(0.5, 0.62);
        const scale = targetWidth / 295;
        sprite.setScale(scale);
        container.add(sprite);
        let label = null;
        if (def.value !== null) {
          label = this.add.text(0, 2, String(def.value), {
            fontFamily: "LilitaOne, sans-serif",
            fontSize: def.value >= 100 ? "28px" : "32px",
            color: "#fffef2",
            stroke: "#103b2e",
            strokeThickness: 6,
            shadow: { offsetX: 0, offsetY: 2, color: "#09241c", blur: 3, fill: true }
          }).setOrigin(0.5, 0.55);
          container.add(label);
        } else if (def.kind === "goal") {
          label = this.add.text(0, 6, "GOAL", {
            fontFamily: "LilitaOne, sans-serif",
            fontSize: "24px",
            color: "#fff5b8",
            stroke: "#6b283f",
            strokeThickness: 6
          }).setOrigin(0.5, 0.55);
          container.add(label);
        }
        let hintTag = null;
        if (def.hintInterval) {
          hintTag = this.add.container(0, -64);
          const tagBg = this.add.rectangle(0, 0, 92, 28, 1460798, 0.92);
          tagBg.setStrokeStyle(2, 16242794, 0.95);
          const tagTxt = this.add.text(0, 0, `Try \xD7${def.hintInterval}!`, {
            fontFamily: "LilitaOne, sans-serif",
            fontSize: "16px",
            color: "#fff6c4"
          }).setOrigin(0.5);
          hintTag.add([tagBg, tagTxt]);
          container.add(hintTag);
        }
        const isBonus = def.kind === "bonus";
        if (isBonus) {
          container.setAlpha(0.24);
          sprite.setTint(16115084);
        }
        this.pads.push({
          def,
          container,
          sprite,
          label,
          hintTag,
          glowRing,
          baseY,
          currentY: baseY,
          width: targetWidth * 0.86,
          state: "idle",
          sinkTimer: 0,
          mossSubmerge: 0,
          bobPhase: Math.random() * Math.PI * 2,
          visited: def.kind === "start",
          bonusActive: !isBonus
        });
        if (def.kind === "start") {
          this.checkpointX = def.x;
          this.checkpointY = baseY - 6;
          this.checkpointVal = def.value;
        }
      }
      for (const def of this.stage.blossoms) {
        const baseY = WATER_Y - def.yOffset;
        const glow = this.add.circle(def.x, baseY, 26, 16770688, 0.28).setDepth(11);
        const sprite = this.add.image(def.x, baseY, "lotus_blossom").setDepth(12);
        const bloomed = def.requiresChain === 0;
        sprite.setScale(bloomed ? 0.21 : 0.13);
        sprite.setAlpha(bloomed ? 1 : 0.62);
        glow.setVisible(bloomed);
        this.worldLayer.add([glow, sprite]);
        this.blossoms.push({
          def,
          sprite,
          glow,
          baseY,
          collected: false,
          bloomed,
          bobPhase: Math.random() * Math.PI * 2
        });
      }
      for (const def of this.stage.bubbles) {
        const baseY = WATER_Y - def.yOffset;
        const sprite = this.add.image(def.x, baseY, "bubble_trap").setDepth(14).setScale(0.24);
        this.worldLayer.add(sprite);
        this.bubbles.push({
          def,
          sprite,
          baseY,
          cooldown: 0,
          phase: Math.random() * Math.PI * 2
        });
      }
    }
    buildFrog() {
      this.frogX = this.checkpointX;
      this.frogY = this.checkpointY;
      this.frogVx = 0;
      this.frogVy = 0;
      this.onGround = true;
      const startTex = this.hasVideoAnims ? "frog_idle__f000" : "frog_fallback";
      this.frog = this.add.sprite(this.frogX, this.frogY, startTex).setDepth(20);
      this.worldLayer.add(this.frog);
      this.playFrogAnim("frog_idle", true);
      const startPad = this.pads.find((p) => p.def.kind === "start") ?? null;
      this.standingPad = startPad;
      if (startPad && startPad.def.value !== null) {
        this.lastMultiple = startPad.def.value;
        this.expectedNext = startPad.def.value + this.interval;
      }
    }
    buildFireflies() {
      for (let i = 0; i < 20; i++) {
        const isGuide = i >= 14;
        const x = isGuide ? this.frogX + 60 : Math.random() * this.stage.worldWidth;
        const y = isGuide ? this.frogY - 50 : 120 + Math.random() * (WATER_Y - 180);
        const halo = this.add.circle(x, y, isGuide ? 11 : 7, isGuide ? 16771453 : 14679968, isGuide ? 0.35 : 0.22).setDepth(25);
        const dot = this.add.circle(x, y, isGuide ? 3.5 : 2.2, 16776416, isGuide ? 0.95 : 0.8).setDepth(26);
        if (isGuide) {
          halo.setVisible(false);
          dot.setVisible(false);
        }
        this.worldLayer.add([halo, dot]);
        this.fireflies.push({
          x,
          y,
          vx: (Math.random() - 0.5) * 24,
          vy: (Math.random() - 0.5) * 16,
          phase: Math.random() * Math.PI * 2,
          guideIndex: isGuide ? i - 14 : -1,
          dot,
          halo
        });
      }
    }
    buildHud() {
      this.hudRoot = this.add.container(0, 0).setDepth(100);
      this.uiLayer.add(this.hudRoot);
      this.topLeftPanel = this.add.container(0, 0);
      const tlBg = this.add.rectangle(0, 0, 224, 72, 930872, 0.84).setOrigin(0, 0);
      tlBg.setStrokeStyle(2, 8378548, 0.85);
      this.stageTitleTxt = this.add.text(12, 8, this.stage.name, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#fff6c7"
      });
      this.heartsTxt = this.add.text(12, 36, "\u2665 \u2665 \u2665", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "18px",
        color: "#ff7b89"
      });
      this.scoreTxt = this.add.text(104, 38, "\u2605 0   0 pts", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#d9fff0"
      });
      this.topLeftPanel.add([tlBg, this.stageTitleTxt, this.heartsTxt, this.scoreTxt]);
      this.hudRoot.add(this.topLeftPanel);
      this.topCenterPanel = this.add.container(0, 0);
      const tcBg = this.add.rectangle(0, 0, 396, 82, 930872, 0.88).setOrigin(0.5, 0);
      tcBg.setStrokeStyle(2, 10283202, 0.9);
      this.topCenterPanel.add(tcBg);
      const intervals = [2, 5, 10];
      const startX = -152;
      intervals.forEach((val, idx) => {
        const bx = startX + idx * 66;
        const bg = this.add.rectangle(bx, 24, 58, 34, 1726802, 0.95).setStrokeStyle(2, 8378548, 0.9).setInteractive({ useHandCursor: true });
        const txt = this.add.text(bx, 24, `\xD7${val}`, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "20px",
          color: "#e6fff4"
        }).setOrigin(0.5);
        bg.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation?.();
          pondAudio.unlockAndStartBgm();
          this.setSkipInterval(val);
        });
        this.intervalBtns.set(val, { bg, txt });
        this.topCenterPanel.add([bg, txt]);
      });
      this.sequenceTxt = this.add.text(88, 22, "Next: 4", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "22px",
        color: "#ffe97d"
      }).setOrigin(0.5);
      this.topCenterPanel.add(this.sequenceTxt);
      this.chainTxt = this.add.text(-182, 59, "Chain 0", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#b8f7dc"
      }).setOrigin(0, 0.5);
      this.boostBarBg = this.add.rectangle(-82, 59, 170, 12, 533030, 0.95).setOrigin(0, 0.5).setStrokeStyle(1.5, 6797468, 0.8);
      this.boostBarFill = this.add.rectangle(-80, 59, 2, 8, 6156954).setOrigin(0, 0.5);
      this.bubbleStatusTxt = this.add.text(102, 59, "Keys 1/2/3", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "13px",
        color: "#9ad4c8"
      }).setOrigin(0, 0.5);
      this.topCenterPanel.add([this.chainTxt, this.boostBarBg, this.boostBarFill, this.bubbleStatusTxt]);
      this.hudRoot.add(this.topCenterPanel);
      this.topRightPanel = this.add.container(0, 0);
      const muteBg = this.add.rectangle(-96, 24, 44, 44, 930872, 0.86).setStrokeStyle(2, 8378548, 0.85).setInteractive({ useHandCursor: true });
      this.muteBtnTxt = this.add.text(-96, 24, pondAudio.isMuted() ? "\u{1F507}" : "\u{1F50A}", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "20px",
        color: "#e8fff5"
      }).setOrigin(0.5);
      muteBg.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        pondAudio.unlockAndStartBgm();
        const muted = pondAudio.toggleMute();
        this.muteBtnTxt.setText(muted ? "\u{1F507}" : "\u{1F50A}");
      });
      const restartBg = this.add.rectangle(-42, 24, 44, 44, 930872, 0.86).setStrokeStyle(2, 8378548, 0.85).setInteractive({ useHandCursor: true });
      const restartTxt = this.add.text(-42, 24, "\u21BB", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "24px",
        color: "#fff6c7"
      }).setOrigin(0.5);
      restartBg.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        pondAudio.unlockAndStartBgm();
        this.scene.restart({ stageIndex: this.stageIndex, startMode: "playing" });
      });
      this.topRightPanel.add([muteBg, this.muteBtnTxt, restartBg, restartTxt]);
      this.hudRoot.add(this.topRightPanel);
      this.refreshHud();
    }
    buildTouchControls() {
      this.touchControlsContainer = this.add.container(0, 0).setDepth(110);
      this.uiLayer.add(this.touchControlsContainer);
      const makeBtn = (label, radius, fillColor, onDown, onUp) => {
        const c = this.add.container(0, 0);
        const circle = this.add.circle(0, 0, radius, fillColor, 0.72).setStrokeStyle(3, 15269854, 0.88).setInteractive({ useHandCursor: true });
        const txt = this.add.text(0, 0, label, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: radius >= 36 ? "22px" : "26px",
          color: "#ffffff",
          stroke: "#0d362c",
          strokeThickness: 4
        }).setOrigin(0.5);
        c.add([circle, txt]);
        circle.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation?.();
          pondAudio.unlockAndStartBgm();
          circle.setScale(0.92);
          onDown();
        });
        circle.on("pointerup", () => {
          circle.setScale(1);
          onUp();
        });
        circle.on("pointerout", () => {
          circle.setScale(1);
          onUp();
        });
        return c;
      };
      this.touchLeftBtn = makeBtn(
        "\u25C0",
        32,
        1730651,
        () => {
          this.touchLeft = true;
        },
        () => {
          this.touchLeft = false;
        }
      );
      this.touchRightBtn = makeBtn(
        "\u25B6",
        32,
        1730651,
        () => {
          this.touchRight = true;
        },
        () => {
          this.touchRight = false;
        }
      );
      this.touchJumpBtn = makeBtn(
        "HOP",
        38,
        3119966,
        () => {
          this.touchJumpJustPressed = true;
          this.touchJumpHeld = true;
        },
        () => {
          this.touchJumpHeld = false;
        }
      );
      this.touchControlsContainer.add([this.touchLeftBtn, this.touchRightBtn, this.touchJumpBtn]);
      this.updateTouchVisibility();
    }
    updateTouchVisibility() {
      const show = this.isTouchDevice && this.screenMode === "playing";
      this.touchControlsContainer.setVisible(show);
    }
    setupKeyboard() {
      const kb = this.input.keyboard;
      if (!kb) return;
      this.cursors = kb.createCursorKeys();
      this.keyA = kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.A);
      this.keyD = kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.D);
      this.keyW = kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.W);
      this.keySpace = kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.SPACE);
      this.keyEnter = kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.ENTER);
      kb.on("keydown-ONE", () => this.handleIntervalHotkey(2));
      kb.on("keydown-TWO", () => this.handleIntervalHotkey(5));
      kb.on("keydown-THREE", () => this.handleIntervalHotkey(10));
      kb.on("keydown-FIVE", () => this.handleIntervalHotkey(5));
      kb.on("keydown-ZERO", () => this.handleIntervalHotkey(10));
      kb.on("keydown-Q", () => this.cycleInterval(-1));
      kb.on("keydown-E", () => this.cycleInterval(1));
      this.input.once("pointerdown", () => {
        pondAudio.unlockAndStartBgm();
      });
      kb.once("keydown", () => {
        pondAudio.unlockAndStartBgm();
      });
    }
    handleIntervalHotkey(val) {
      if (this.screenMode !== "playing") return;
      pondAudio.unlockAndStartBgm();
      this.setSkipInterval(val);
    }
    cycleInterval(dir) {
      if (this.screenMode !== "playing") return;
      const order = [2, 5, 10];
      const idx = order.indexOf(this.interval);
      const next = order[(idx + dir + order.length) % order.length];
      this.setSkipInterval(next);
    }
    setSkipInterval(val) {
      if (this.interval === val) return;
      this.interval = val;
      pondAudio.playIntervalSwitch();
      if (this.standingPad && this.standingPad.def.value !== null) {
        if (this.standingPad.def.value % val === 0) {
          this.lastMultiple = this.standingPad.def.value;
          this.expectedNext = this.standingPad.def.value + val;
        } else {
          this.lastMultiple = null;
          this.expectedNext = null;
          this.chain = 0;
        }
      } else if (this.lastMultiple !== null && this.lastMultiple % val === 0) {
        this.expectedNext = this.lastMultiple + val;
      } else {
        this.lastMultiple = null;
        this.expectedNext = null;
      }
      this.spawnFloatingText(this.frogX, this.frogY - 82, `Counting by ${val}s!`, "#ffe97d");
      this.refreshHud();
    }
    layoutViewport(w, h) {
      if (!this.cameras?.main || !this.uiCam) return;
      this.cameras.main.setViewport(0, 0, w, h);
      this.uiCam.setViewport(0, 0, w, h);
      const worldZoom = import_phaser2.default.Math.Clamp(h / 660, 0.56, 1.35);
      this.cameras.main.setZoom(worldZoom);
      this.cameras.main.setBounds(0, 0, this.stage.worldWidth, WORLD_HEIGHT);
      const compact = w < 860 || h < 480;
      const hudScale = compact ? Math.min(0.84, w / 860) : 1;
      const safeTop = compact ? 10 : 14;
      const safeLeft = compact ? 52 : 16;
      this.topLeftPanel.setPosition(safeLeft, safeTop).setScale(hudScale);
      this.topCenterPanel.setPosition(w / 2, safeTop).setScale(hudScale);
      this.topRightPanel.setPosition(w - 14, safeTop).setScale(hudScale);
      const leftRightEdge = safeLeft + 224 * hudScale;
      const centerLeftEdge = w / 2 - 198 * hudScale;
      if (leftRightEdge + 8 > centerLeftEdge) {
        this.topCenterPanel.setPosition(w / 2 + (leftRightEdge - centerLeftEdge) * 0.45, safeTop);
      }
      const padBottom = Math.max(54, h * 0.14);
      this.touchLeftBtn.setPosition(54, h - padBottom);
      this.touchRightBtn.setPosition(136, h - padBottom);
      this.touchJumpBtn.setPosition(w - 64, h - padBottom);
      this.overlayContainer.setPosition(w / 2, h / 2);
      const overlayScale = import_phaser2.default.Math.Clamp(Math.min(w / 760, h / 540), 0.62, 1.05);
      this.overlayContainer.setScale(overlayScale);
      this.bubbleStatusTxt.setText(this.isTouchDevice ? "Tap \xD72/\xD75/\xD710" : "Keys 1/2/3");
    }
    showTitleOverlay() {
      this.overlayContainer.removeAll(true);
      this.hudRoot.setVisible(false);
      this.updateTouchVisibility();
      const plate = this.add.rectangle(0, 0, 560, 390, 865850, 0.88).setStrokeStyle(4, 10283202, 0.95);
      const innerBorder = this.add.rectangle(0, 0, 542, 372, 1197898, 0.35).setStrokeStyle(2, 16244606, 0.65);
      const title = this.add.text(0, -134, "Lily Pad Leap", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "54px",
        color: "#fff6be",
        stroke: "#0d362c",
        strokeThickness: 8
      }).setOrigin(0.5);
      const subtitle = this.add.text(0, -82, "Skip-Counting Pond Adventure (2s, 5s & 10s)", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "18px",
        color: "#b8f7dc"
      }).setOrigin(0.5);
      const instructions = this.add.text(
        0,
        -24,
        this.isTouchDevice ? "Hop on multiples of your rhythm to build speed!\nOff-sequence pads sink into the pond." : "Move: Arrow Keys / A-D   \u2022   Hop: Space / W / Up\nSwitch Rhythm: 1 (\xD72), 2 (\xD75), 3 (\xD710) or click HUD",
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "15px",
          color: "#e6fff4",
          align: "center",
          lineSpacing: 6
        }
      ).setOrigin(0.5);
      const stageLabel = this.add.text(0, 32, "Choose Pond:", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#ffe97d"
      }).setOrigin(0.5);
      const stageItems = [
        plate,
        innerBorder,
        title,
        subtitle,
        instructions,
        stageLabel
      ];
      const pillLabels = ["1: 2s", "2: 5s", "3: 10s", "4: Mixed"];
      pillLabels.forEach((lbl, idx) => {
        const px = -168 + idx * 112;
        const isSelected = idx === this.stageIndex;
        const pillBg = this.add.rectangle(px, 68, 100, 36, isSelected ? 3123302 : 1462349, 0.95).setStrokeStyle(2, isSelected ? 16773273 : 8378548, 0.95).setInteractive({ useHandCursor: true });
        const pillTxt = this.add.text(px, 68, lbl, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "18px",
          color: "#ffffff"
        }).setOrigin(0.5);
        pillBg.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation?.();
          pondAudio.unlockAndStartBgm();
          pondAudio.playIntervalSwitch();
          if (idx !== this.stageIndex) {
            this.scene.restart({ stageIndex: idx, startMode: "title" });
          }
        });
        stageItems.push(pillBg, pillTxt);
      });
      const startBg = this.add.rectangle(0, 138, 230, 56, 3520620, 1).setStrokeStyle(3, 16773798, 1).setInteractive({ useHandCursor: true });
      const startTxt = this.add.text(0, 138, "Hop In!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "30px",
        color: "#ffffff",
        stroke: "#0e4228",
        strokeThickness: 5
      }).setOrigin(0.5);
      startBg.on("pointerover", () => startBg.setFillStyle(4312186));
      startBg.on("pointerout", () => startBg.setFillStyle(3520620));
      startBg.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        pondAudio.unlockAndStartBgm();
        this.startGameplay();
      });
      stageItems.push(startBg, startTxt);
      this.overlayContainer.add(stageItems);
    }
    startGameplay() {
      this.screenMode = "playing";
      this.overlayContainer.removeAll(true);
      this.hudRoot.setVisible(true);
      this.updateTouchVisibility();
      pondAudio.ensureBgm();
      this.refreshHud();
      this.spawnFloatingText(
        this.frogX + 40,
        this.frogY - 96,
        `${this.stage.recommendedLabel}!`,
        "#fff2a6"
      );
    }
    showStageClearOverlay() {
      this.screenMode = "stageclear";
      this.overlayContainer.removeAll(true);
      this.updateTouchVisibility();
      pondAudio.playStageClear();
      const hasNext = this.stageIndex < STAGES.length - 1;
      const plate = this.add.rectangle(0, 0, 480, 310, 865850, 0.92).setStrokeStyle(4, 16771453, 0.98);
      const title = this.add.text(0, -104, hasNext ? "Pond Cleared!" : "All Ponds Cleared!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "42px",
        color: "#fff4a8",
        stroke: "#0d362c",
        strokeThickness: 7
      }).setOrigin(0.5);
      const stats = this.add.text(
        0,
        -24,
        `${this.stage.name}
Score: ${this.score}   \u2022   Blossoms: \u2605 ${this.stars}
Best Chain: \xD7${this.maxChain}`,
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "20px",
          color: "#e6fff4",
          align: "center",
          lineSpacing: 8
        }
      ).setOrigin(0.5);
      const items = [plate, title, stats];
      if (hasNext) {
        const nextBg = this.add.rectangle(-92, 92, 175, 52, 3520620, 1).setStrokeStyle(3, 16773798, 1).setInteractive({ useHandCursor: true });
        const nextTxt = this.add.text(-92, 92, "Next Pond", {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "24px",
          color: "#ffffff"
        }).setOrigin(0.5);
        nextBg.on("pointerdown", (pointer) => {
          pointer.event?.stopPropagation?.();
          this.scene.restart({ stageIndex: this.stageIndex + 1, startMode: "playing" });
        });
        items.push(nextBg, nextTxt);
      }
      const replayX = hasNext ? 102 : 0;
      const replayBg = this.add.rectangle(replayX, 92, 165, 52, 1928294, 1).setStrokeStyle(2, 10283202, 1).setInteractive({ useHandCursor: true });
      const replayTxt = this.add.text(replayX, 92, hasNext ? "Replay" : "Play Again", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "24px",
        color: "#ffffff"
      }).setOrigin(0.5);
      replayBg.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        this.scene.restart({ stageIndex: hasNext ? this.stageIndex : 0, startMode: "playing" });
      });
      items.push(replayBg, replayTxt);
      this.overlayContainer.add(items);
    }
    showGameOverOverlay() {
      this.screenMode = "gameover";
      this.overlayContainer.removeAll(true);
      this.updateTouchVisibility();
      const plate = this.add.rectangle(0, 0, 440, 280, 1060410, 0.92).setStrokeStyle(4, 16752010, 0.95);
      const title = this.add.text(0, -86, "Splash! Try Again", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "40px",
        color: "#ffd2c4",
        stroke: "#2e141a",
        strokeThickness: 7
      }).setOrigin(0.5);
      const stats = this.add.text(0, -14, `Score: ${this.score}   \u2022   Best Chain: \xD7${this.maxChain}`, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "19px",
        color: "#e6fff4"
      }).setOrigin(0.5);
      const retryBg = this.add.rectangle(0, 76, 200, 54, 3520620, 1).setStrokeStyle(3, 16773798, 1).setInteractive({ useHandCursor: true });
      const retryTxt = this.add.text(0, 76, "Hop Again", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "26px",
        color: "#ffffff"
      }).setOrigin(0.5);
      retryBg.on("pointerdown", (pointer) => {
        pointer.event?.stopPropagation?.();
        this.scene.restart({ stageIndex: this.stageIndex, startMode: "playing" });
      });
      this.overlayContainer.add([plate, title, stats, retryBg, retryTxt]);
    }
    refreshHud() {
      this.stageTitleTxt.setText(this.stage.name);
      const hearts = "\u2665 ".repeat(Math.max(0, this.lives)).trim() || "\u2014";
      this.heartsTxt.setText(hearts);
      this.scoreTxt.setText(`\u2605 ${this.stars}   ${this.score} pts`);
      this.intervalBtns.forEach(({ bg, txt }, val) => {
        const active = val === this.interval;
        bg.setFillStyle(active ? 3520620 : 1527112, 0.96);
        bg.setStrokeStyle(active ? 3 : 1.5, active ? 16773273 : 8378548, 0.95);
        txt.setColor(active ? "#ffffff" : "#bfe8d9");
      });
      if (this.lastMultiple !== null && this.expectedNext !== null) {
        this.sequenceTxt.setText(`${this.lastMultiple} \u2192 ${this.expectedNext}`);
      } else {
        this.sequenceTxt.setText(`Any \xD7${this.interval}`);
      }
      const boostTier = this.getEffectiveBoostTier();
      this.chainTxt.setText(
        this.chain >= 3 ? `Chain \xD7${this.chain} \u2728` : `Chain \xD7${this.chain}`
      );
      const fillRatio = this.bubbleSlowTimer > 0 ? 0.08 : import_phaser2.default.Math.Clamp(this.chain / 4, 0, 1);
      this.boostBarFill.width = Math.max(4, 166 * fillRatio);
      this.boostBarFill.setFillStyle(
        this.bubbleSlowTimer > 0 ? 7784447 : boostTier >= 3 ? 16771430 : boostTier >= 1 ? 6484635 : 4110473
      );
      if (this.bubbleSlowTimer > 0) {
        this.bubbleStatusTxt.setText("Bubble Slow!");
        this.bubbleStatusTxt.setColor("#9ce0ff");
      } else if (this.chain >= 3) {
        this.bubbleStatusTxt.setText("Fireflies Active!");
        this.bubbleStatusTxt.setColor("#ffe97d");
      } else {
        this.bubbleStatusTxt.setText(this.isTouchDevice ? "Tap \xD72/\xD75/\xD710" : "Keys 1/2/3");
        this.bubbleStatusTxt.setColor("#9ad4c8");
      }
    }
    getEffectiveBoostTier() {
      if (this.bubbleSlowTimer > 0) return 0;
      return Math.min(3, Math.max(0, this.chain - 1));
    }
    playFrogAnim(name, force = false) {
      if (!force && this.currentAnim === name) return;
      this.currentAnim = name;
      const meta = this.animMetas[name];
      if (this.hasVideoAnims && this.anims.exists(name)) {
        this.frog.setOrigin(meta.origin[0], meta.origin[1]);
        this.frog.setScale(1);
        this.frog.play(name, true);
      } else {
        this.frog.setOrigin(0.5, 0.95);
        this.frog.setScale(1);
      }
      this.frog.setFlipX(!this.frogFacingRight);
    }
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.timeAcc += dt;
      if (this.screenMode === "title") {
        if (this.keySpace && import_phaser2.default.Input.Keyboard.JustDown(this.keySpace) || this.keyEnter && import_phaser2.default.Input.Keyboard.JustDown(this.keyEnter)) {
          pondAudio.unlockAndStartBgm();
          this.startGameplay();
        }
        this.updateAmbientWaterAndFireflies(dt);
        this.updatePads(dt);
        this.updateBlossomsAndBubbles(dt);
        return;
      }
      if (this.screenMode !== "playing") {
        this.updateAmbientWaterAndFireflies(dt);
        return;
      }
      let moveDir = 0;
      if (this.cursors?.left.isDown || this.keyA?.isDown || this.touchLeft) moveDir -= 1;
      if (this.cursors?.right.isDown || this.keyD?.isDown || this.touchRight) moveDir += 1;
      let jumpJustPressed = this.cursors && import_phaser2.default.Input.Keyboard.JustDown(this.cursors.up) || this.keyW && import_phaser2.default.Input.Keyboard.JustDown(this.keyW) || this.keySpace && import_phaser2.default.Input.Keyboard.JustDown(this.keySpace) || this.touchJumpJustPressed;
      this.touchJumpJustPressed = false;
      let jumpHeld = Boolean(this.cursors?.up.isDown || this.keyW?.isDown || this.keySpace?.isDown || this.touchJumpHeld);
      const gp = typeof navigator !== "undefined" ? navigator.getGamepads?.()?.[0] : null;
      if (gp) {
        const axisX = gp.axes[0] ?? 0;
        if (axisX < -0.25 || gp.buttons[14]?.pressed) moveDir = -1;
        else if (axisX > 0.25 || gp.buttons[15]?.pressed) moveDir = 1;
        const gpJump = Boolean(gp.buttons[0]?.pressed || gp.buttons[1]?.pressed);
        if (gpJump && !this.prevGamepadJump) jumpJustPressed = true;
        if (gpJump) jumpHeld = true;
        this.prevGamepadJump = gpJump;
        const gpLB = Boolean(gp.buttons[4]?.pressed);
        const gpRB = Boolean(gp.buttons[5]?.pressed);
        if (gpLB && !this.prevGamepadLB) this.cycleInterval(-1);
        if (gpRB && !this.prevGamepadRB) this.cycleInterval(1);
        this.prevGamepadLB = gpLB;
        this.prevGamepadRB = gpRB;
      }
      if (this.bubbleSlowTimer > 0) {
        this.bubbleSlowTimer = Math.max(0, this.bubbleSlowTimer - dt);
        if (this.bubbleSlowTimer === 0) this.refreshHud();
      }
      if (this.invincibleTimer > 0) {
        this.invincibleTimer = Math.max(0, this.invincibleTimer - dt);
      }
      if (this.animLockTimer > 0) {
        this.animLockTimer = Math.max(0, this.animLockTimer - dt);
      }
      const boostTier = this.getEffectiveBoostTier();
      const maxSpeed = BASE_SPEED * (1 + boostTier * 0.14);
      const jumpVel = this.bubbleSlowTimer > 0 ? BASE_JUMP * 0.84 : BASE_JUMP * (1 + boostTier * 0.065);
      const accel = this.onGround ? 1900 : 1250;
      const targetVx = moveDir * maxSpeed;
      if (moveDir !== 0) {
        this.frogFacingRight = moveDir > 0;
        this.frogVx = import_phaser2.default.Math.Linear(this.frogVx, targetVx, Math.min(1, accel * dt / maxSpeed));
      } else {
        const friction = this.onGround ? 4e-4 : 0.08;
        this.frogVx *= Math.pow(friction, dt);
        if (Math.abs(this.frogVx) < 6) this.frogVx = 0;
      }
      for (const cur of this.stage.currents) {
        if (this.frogX >= cur.x && this.frogX <= cur.x + cur.width && this.frogY >= WATER_Y - 120) {
          this.frogVx += cur.forceX * dt * 2.6;
        }
      }
      if (this.onGround) {
        this.coyoteTimer = 0.11;
      } else {
        this.coyoteTimer = Math.max(0, this.coyoteTimer - dt);
      }
      if (jumpJustPressed) {
        this.jumpBufferTimer = 0.13;
      } else {
        this.jumpBufferTimer = Math.max(0, this.jumpBufferTimer - dt);
      }
      if (this.jumpBufferTimer > 0 && this.coyoteTimer > 0) {
        this.frogVy = jumpVel;
        this.onGround = false;
        this.standingPad = null;
        this.coyoteTimer = 0;
        this.jumpBufferTimer = 0;
        pondAudio.playHop(boostTier);
        this.spawnRipple(this.frogX, this.frogY + 6, 48, 10285798);
        this.playFrogAnim("frog_jump", true);
        this.animLockTimer = 0.25;
      }
      if (!jumpHeld && this.frogVy < -240) {
        this.frogVy *= 0.9;
      }
      const prevY = this.frogY;
      this.frogVy = Math.min(920, this.frogVy + GRAVITY_Y * dt);
      this.frogX = import_phaser2.default.Math.Clamp(this.frogX + this.frogVx * dt, 40, this.stage.worldWidth - 40);
      this.frogY += this.frogVy * dt;
      this.updatePads(dt);
      this.resolvePadCollisions(prevY);
      if (this.frogY > WATER_Y + 46) {
        this.handleWaterFall();
      }
      this.updateBlossomsAndBubbles(dt);
      this.frog.setPosition(this.frogX, this.frogY);
      this.frog.setFlipX(!this.frogFacingRight);
      if (this.animLockTimer <= 0) {
        if (!this.onGround) {
          this.playFrogAnim("frog_jump");
        } else if (Math.abs(this.frogVx) > 28) {
          this.playFrogAnim("frog_hop");
          const hopMeta = this.animMetas["frog_hop"];
          const cycleSec = hopMeta?.cycleSeconds ?? 0.5;
          const stride = hopMeta?.strideHeights ?? 1.4;
          const rate = import_phaser2.default.Math.Clamp(Math.abs(this.frogVx) * cycleSec / (stride * 78), 0.7, 1.85);
          this.frog.anims.timeScale = rate;
        } else {
          this.playFrogAnim("frog_idle");
          this.frog.anims.timeScale = 1;
        }
      }
      if (boostTier >= 2 && (Math.abs(this.frogVx) > 150 || !this.onGround)) {
        this.trailTimer -= dt;
        if (this.trailTimer <= 0) {
          this.trailTimer = 0.06;
          const p = this.add.circle(this.frogX, this.frogY - 24, 4.5, boostTier >= 3 ? 16771430 : 6484635, 0.85).setDepth(18);
          this.worldLayer.add(p);
          this.tweens.add({
            targets: p,
            alpha: 0,
            scale: 0.2,
            y: p.y + 10,
            duration: 280,
            onComplete: () => p.destroy()
          });
        }
      }
      this.updateAmbientWaterAndFireflies(dt);
    }
    resolvePadCollisions(prevY) {
      let landedPad = null;
      const halfBody = FROG_BODY_W * 0.42;
      if (this.frogVy >= 0) {
        for (const pad of this.pads) {
          if (pad.state === "submerged") continue;
          if (pad.def.kind === "bonus" && !pad.bonusActive) continue;
          const padTop = pad.currentY - 4;
          const halfPad = pad.width * 0.5;
          const withinX = this.frogX + halfBody >= pad.def.x - halfPad && this.frogX - halfBody <= pad.def.x + halfPad;
          const crossedTop = prevY <= padTop + 18 && this.frogY >= padTop - 4;
          if (withinX && crossedTop) {
            landedPad = pad;
            break;
          }
        }
      }
      if (landedPad) {
        const wasAirborne = !this.onGround || this.standingPad !== landedPad;
        this.frogY = landedPad.currentY - 4;
        this.frogVy = 0;
        this.onGround = true;
        this.standingPad = landedPad;
        if (wasAirborne) {
          this.onPadLanded(landedPad);
        }
      } else {
        if (this.onGround && this.standingPad) {
          const pad = this.standingPad;
          const halfPad = pad.width * 0.5;
          const stillOnX = this.frogX + halfBody >= pad.def.x - halfPad && this.frogX - halfBody <= pad.def.x + halfPad;
          if (!stillOnX || pad.state === "submerged" || pad.def.kind === "bonus" && !pad.bonusActive) {
            this.onGround = false;
            this.standingPad = null;
          } else {
            this.frogY = pad.currentY - 4;
            this.frogVy = 0;
          }
        }
      }
    }
    onPadLanded(pad) {
      if (pad.def.kind === "goal") {
        this.score += 150 + this.chain * 20;
        this.refreshHud();
        this.spawnRipple(pad.def.x, pad.currentY + 12, 110, 16771453);
        this.showStageClearOverlay();
        return;
      }
      const val = pad.def.value;
      if (val === null) return;
      const isMultiple = val % this.interval === 0;
      if (!isMultiple) {
        pad.state = "sinking";
        pad.sinkTimer = 0;
        this.chain = 0;
        this.lastMultiple = null;
        this.expectedNext = null;
        pondAudio.playSinkWarn();
        this.playFrogAnim("frog_hurt", true);
        this.animLockTimer = 0.35;
        pad.sprite.setTint(16751748);
        this.spawnRipple(pad.def.x, pad.currentY + 10, 72, 16748146);
        this.spawnFloatingText(pad.def.x, pad.currentY - 56, `Not \xD7${this.interval}!`, "#ff9c84");
        this.refreshHud();
        return;
      }
      this.checkpointX = pad.def.x;
      this.checkpointY = pad.baseY - 6;
      this.checkpointVal = val;
      this.tweens.add({
        targets: pad.sprite,
        y: 7,
        duration: 90,
        yoyo: true,
        ease: "Sine.easeOut"
      });
      if (this.lastMultiple === val && pad.visited) {
        this.spawnRipple(pad.def.x, pad.currentY + 10, 44, 10285798);
        return;
      }
      pad.visited = true;
      if (this.expectedNext !== null && val === this.expectedNext) {
        this.chain += 1;
        this.maxChain = Math.max(this.maxChain, this.chain);
        this.lastMultiple = val;
        this.expectedNext = val + this.interval;
        const pts = 25 * this.chain;
        this.score += pts;
        pondAudio.playCorrect(this.chain);
        this.spawnRipple(pad.def.x, pad.currentY + 10, 76, this.chain >= 3 ? 16771453 : 6484635);
        this.spawnFloatingText(
          pad.def.x,
          pad.currentY - 58,
          this.chain >= 2 ? `CHAIN \xD7${this.chain}! +${pts}` : `+${pts}`,
          this.chain >= 3 ? "#ffe97d" : "#8cffb8"
        );
      } else {
        this.chain = 1;
        this.maxChain = Math.max(this.maxChain, 1);
        this.lastMultiple = val;
        this.expectedNext = val + this.interval;
        this.score += 20;
        pondAudio.playCorrect(1);
        this.spawnRipple(pad.def.x, pad.currentY + 10, 58, 8320452);
        this.spawnFloatingText(pad.def.x, pad.currentY - 54, `${val}! Next: ${val + this.interval}`, "#c2ffe0");
      }
      if (pad.def.hintInterval && pad.def.hintInterval !== this.interval) {
        this.spawnFloatingText(
          pad.def.x,
          pad.currentY - 92,
          `Switch to \xD7${pad.def.hintInterval} ahead!`,
          "#fff2a6"
        );
      }
      this.refreshHud();
    }
    handleWaterFall() {
      pondAudio.playSplash();
      this.spawnRipple(this.frogX, WATER_Y + 6, 96, 11072767);
      this.chain = 0;
      this.lives -= 1;
      this.bubbleSlowTimer = 0;
      if (this.lives <= 0) {
        this.refreshHud();
        this.showGameOverOverlay();
        return;
      }
      this.frogX = this.checkpointX;
      this.frogY = this.checkpointY - 24;
      this.frogVx = 0;
      this.frogVy = 0;
      this.onGround = false;
      this.standingPad = null;
      this.invincibleTimer = 1;
      if (this.checkpointVal !== null && this.checkpointVal % this.interval === 0) {
        this.lastMultiple = this.checkpointVal;
        this.expectedNext = this.checkpointVal + this.interval;
      } else {
        this.lastMultiple = null;
        this.expectedNext = null;
      }
      for (const pad of this.pads) {
        if (pad.state !== "idle") {
          pad.state = "idle";
          pad.sinkTimer = 0;
          pad.mossSubmerge = 0;
          pad.sprite.clearTint();
          pad.container.setAlpha(pad.def.kind === "bonus" && !pad.bonusActive ? 0.24 : 1);
        }
      }
      this.playFrogAnim("frog_hurt", true);
      this.animLockTimer = 0.4;
      this.spawnFloatingText(this.frogX, this.frogY - 56, "Splash!", "#9ce0ff");
      this.refreshHud();
    }
    updatePads(dt) {
      const firefliesActive = this.chain >= 3;
      for (const pad of this.pads) {
        pad.bobPhase += dt * 2.1;
        const gentleBob = Math.sin(pad.bobPhase) * 3.2;
        if (pad.def.kind === "bonus") {
          if (firefliesActive && !pad.bonusActive) {
            pad.bonusActive = true;
            this.tweens.add({
              targets: pad.container,
              alpha: 1,
              duration: 320
            });
            this.spawnRipple(pad.def.x, pad.baseY, 64, 16771453);
          } else if (!firefliesActive && pad.bonusActive && this.standingPad !== pad) {
            pad.bonusActive = false;
            this.tweens.add({
              targets: pad.container,
              alpha: 0.24,
              duration: 420
            });
          }
        }
        if (pad.state === "sinking") {
          pad.sinkTimer += dt;
          const progress = Math.min(1, pad.sinkTimer / 0.65);
          const wobbleX = Math.sin(pad.sinkTimer * 44) * 5 * (1 - progress * 0.4);
          pad.currentY = pad.baseY + progress * 72;
          pad.container.setPosition(pad.def.x + wobbleX, pad.currentY);
          pad.container.setAlpha(1 - progress * 0.85);
          if (pad.sinkTimer >= 0.65) {
            pad.state = "submerged";
            pad.sinkTimer = 0;
            this.spawnRipple(pad.def.x, WATER_Y + 4, 65, 9300223);
          }
          continue;
        }
        if (pad.state === "submerged") {
          pad.sinkTimer += dt;
          if (pad.sinkTimer >= 2.8) {
            pad.state = "idle";
            pad.sinkTimer = 0;
            pad.sprite.clearTint();
            pad.container.setAlpha(1);
            pad.currentY = pad.baseY;
            pad.container.setPosition(pad.def.x, pad.currentY);
          }
          continue;
        }
        if (pad.def.kind === "moss") {
          if (this.standingPad === pad && this.screenMode === "playing") {
            pad.mossSubmerge += dt * 44;
            const wobble = Math.sin(this.timeAcc * 22) * 2.5;
            pad.currentY = pad.baseY + pad.mossSubmerge;
            pad.container.setPosition(pad.def.x + wobble, pad.currentY);
            if (pad.mossSubmerge > 64) {
              pad.state = "submerged";
              pad.sinkTimer = 0;
              pad.mossSubmerge = 0;
              pad.container.setAlpha(0.15);
              this.onGround = false;
              this.standingPad = null;
            }
            continue;
          } else if (pad.mossSubmerge > 0) {
            pad.mossSubmerge = Math.max(0, pad.mossSubmerge - dt * 36);
          }
        }
        pad.currentY = pad.baseY + gentleBob + pad.mossSubmerge;
        pad.container.setPosition(pad.def.x, pad.currentY);
        if (this.screenMode === "playing" && pad.def.value !== null && this.expectedNext !== null && pad.def.value === this.expectedNext && pad.bonusActive) {
          pad.glowRing.setFillStyle(16771453, 0.34 + Math.sin(this.timeAcc * 6) * 0.14);
        } else {
          pad.glowRing.setFillStyle(736316, 0.28);
        }
      }
    }
    updateBlossomsAndBubbles(dt) {
      for (const bl of this.blossoms) {
        if (bl.collected) continue;
        bl.bobPhase += dt * 2.6;
        const y = bl.baseY + Math.sin(bl.bobPhase) * 8;
        bl.sprite.setY(y);
        bl.glow.setY(y);
        const shouldBloom = this.chain >= bl.def.requiresChain;
        if (shouldBloom !== bl.bloomed) {
          bl.bloomed = shouldBloom;
          bl.glow.setVisible(shouldBloom);
          this.tweens.add({
            targets: bl.sprite,
            scale: shouldBloom ? 0.22 : 0.13,
            alpha: shouldBloom ? 1 : 0.62,
            duration: 240,
            ease: "Back.easeOut"
          });
        }
        if (bl.bloomed && this.screenMode === "playing") {
          const dx = this.frogX - bl.def.x;
          const dy = this.frogY - 30 - y;
          if (dx * dx + dy * dy < 44 * 44) {
            bl.collected = true;
            bl.sprite.setVisible(false);
            bl.glow.setVisible(false);
            this.stars += 1;
            this.score += 50;
            pondAudio.playBlossom();
            this.spawnFloatingText(bl.def.x, y - 22, "\u2605 +50", "#ffd1eb");
            this.refreshHud();
          }
        }
      }
      for (const bub of this.bubbles) {
        bub.phase += dt * bub.def.speed;
        const y = bub.baseY + Math.sin(bub.phase) * bub.def.bobRange;
        bub.sprite.setY(y);
        bub.sprite.setRotation(Math.sin(bub.phase * 0.8) * 0.12);
        if (bub.cooldown > 0) {
          bub.cooldown = Math.max(0, bub.cooldown - dt);
          bub.sprite.setAlpha(bub.cooldown > 0 ? 0.2 : 0.95);
          continue;
        }
        if (this.screenMode === "playing" && this.invincibleTimer <= 0) {
          const dx = this.frogX - bub.def.x;
          const dy = this.frogY - 28 - y;
          if (dx * dx + dy * dy < 38 * 38) {
            bub.cooldown = 3;
            this.bubbleSlowTimer = 2;
            pondAudio.playBubblePop();
            this.spawnRipple(bub.def.x, y, 52, 11069695);
            this.spawnFloatingText(bub.def.x, y - 24, "Bubble Trap!", "#a8e8ff");
            this.refreshHud();
          }
        }
      }
    }
    updateAmbientWaterAndFireflies(dt) {
      this.waterTile.tilePositionX += dt * 18;
      this.waterTile.tilePositionY = Math.sin(this.timeAcc * 1.4) * 5;
      const g = this.waterOverlayGfx;
      g.clear();
      const camLeft = this.cameras.main.scrollX - 100;
      const camRight = camLeft + this.scale.width / this.cameras.main.zoom + 240;
      g.lineStyle(2.5, 15269880, 0.24);
      for (let row = 0; row < 4; row++) {
        const ry = WATER_Y + 14 + row * 32;
        const step = 110;
        const firstX = Math.floor(camLeft / step) * step;
        for (let x = firstX; x < camRight; x += step) {
          const wave = Math.sin(this.timeAcc * 2.2 + x * 0.015 + row * 1.7) * 10;
          g.beginPath();
          g.moveTo(x + wave, ry);
          g.lineTo(x + wave + 46, ry);
          g.strokePath();
        }
      }
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const r = this.ripples[i];
        r.radius += dt * 95;
        r.alpha = Math.max(0, 1 - r.radius / r.maxRadius) * 0.72;
        if (r.radius >= r.maxRadius) {
          this.ripples.splice(i, 1);
          continue;
        }
        g.lineStyle(2.5, r.color, r.alpha);
        g.strokeEllipse(r.x, r.y, r.radius * 2, r.radius * 0.52);
      }
      const cg = this.currentGfx;
      cg.clear();
      for (const cur of this.stage.currents) {
        const dir = Math.sign(cur.forceX);
        cg.lineStyle(3, 12121855, 0.55);
        for (let k = 0; k < 5; k++) {
          const offset = ((this.timeAcc * 75 * dir + k * 68) % cur.width + cur.width) % cur.width;
          const sx = cur.x + offset;
          const sy = WATER_Y + 6 + k % 3 * 18;
          const len = 28 * dir;
          cg.beginPath();
          cg.moveTo(sx, sy);
          cg.lineTo(sx + len, sy);
          cg.lineTo(sx + len - 7 * dir, sy - 4);
          cg.moveTo(sx + len, sy);
          cg.lineTo(sx + len - 7 * dir, sy + 4);
          cg.strokePath();
        }
      }
      const showGuides = this.chain >= 3 && this.screenMode === "playing";
      for (const ff of this.fireflies) {
        ff.phase += dt * 3.4;
        const pulse = 0.55 + Math.sin(ff.phase) * 0.45;
        if (ff.guideIndex >= 0) {
          ff.dot.setVisible(showGuides);
          ff.halo.setVisible(showGuides);
          if (showGuides) {
            const angle = this.timeAcc * 2.4 + ff.guideIndex * (Math.PI * 2 / 6);
            const targetX = this.frogX + 68 + Math.cos(angle) * 52;
            const targetY = this.frogY - 68 + Math.sin(angle * 1.3) * 32;
            ff.x = import_phaser2.default.Math.Linear(ff.x, targetX, Math.min(1, dt * 4.5));
            ff.y = import_phaser2.default.Math.Linear(ff.y, targetY, Math.min(1, dt * 4.5));
            ff.dot.setPosition(ff.x, ff.y).setAlpha(0.75 + pulse * 0.25);
            ff.halo.setPosition(ff.x, ff.y).setAlpha(0.2 + pulse * 0.28);
          }
        } else {
          ff.x += ff.vx * dt;
          ff.y += (ff.vy + Math.sin(ff.phase * 0.7) * 10) * dt;
          if (ff.x < 0) ff.x = this.stage.worldWidth;
          if (ff.x > this.stage.worldWidth) ff.x = 0;
          if (ff.y < 80) ff.y = WATER_Y - 80;
          if (ff.y > WATER_Y - 40) ff.y = 110;
          ff.dot.setPosition(ff.x, ff.y).setAlpha(0.4 + pulse * 0.55);
          ff.halo.setPosition(ff.x, ff.y).setAlpha(0.1 + pulse * 0.22);
        }
      }
    }
    spawnRipple(x, y, maxRadius, color) {
      this.ripples.push({ x, y, radius: 10, maxRadius, alpha: 0.75, color });
    }
    spawnFloatingText(x, y, message, color) {
      const txt = this.add.text(x, y, message, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "24px",
        color,
        stroke: "#0d342c",
        strokeThickness: 5
      }).setOrigin(0.5).setDepth(35);
      this.worldLayer.add(txt);
      this.tweens.add({
        targets: txt,
        y: y - 44,
        alpha: 0,
        duration: 950,
        ease: "Cubic.easeOut",
        onComplete: () => txt.destroy()
      });
    }
    getSnapshot() {
      return {
        screen: this.screenMode,
        score: this.score,
        stars: this.stars,
        lives: this.lives,
        stageIndex: this.stageIndex,
        stageName: this.stage.name,
        interval: this.interval,
        chain: this.chain,
        maxChain: this.maxChain,
        lastMultiple: this.lastMultiple,
        expectedNext: this.expectedNext,
        boostTier: this.getEffectiveBoostTier(),
        bubbleSlowTimer: this.bubbleSlowTimer,
        player: {
          x: Math.round(this.frogX),
          y: Math.round(this.frogY),
          vx: Math.round(this.frogVx),
          vy: Math.round(this.frogVy),
          onGround: this.onGround
        }
      };
    }
    registerWindowHandle() {
      const scene = this;
      window.game = {
        get state() {
          return scene.getSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            scene.stepSimulation(dt);
          }
        },
        pause() {
          scene.paused = true;
        },
        resume() {
          scene.paused = false;
        },
        startStage(index) {
          const idx = index ?? scene.stageIndex;
          if (idx === scene.stageIndex && scene.screenMode === "title") {
            scene.startGameplay();
          } else {
            scene.scene.restart({ stageIndex: idx, startMode: "playing" });
          }
        },
        setInterval(val) {
          scene.setSkipInterval(val);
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
    backgroundColor: "#1b4f56",
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      autoCenter: import_phaser3.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: false
    },
    physics: {
      default: "arcade",
      arcade: {
        gravity: { x: 0, y: 1280 },
        debug: false
      }
    },
    scene: [BootScene, PondScene],
    callbacks: {
      postBoot: (game) => {
        enableTileSpriteHardwareRepeat(game);
        const canvas = game.canvas;
        if (canvas) {
          canvas.addEventListener(
            "webglcontextlost",
            (ev) => {
              ev.preventDefault();
            },
            false
          );
        }
      }
    }
  };
  new import_phaser3.default.Game(config);
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUdmY2oxUS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9Qb25kU2NlbmUudHMiLCAiLi4vc3JjL3N0YWdlcy50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBCb290U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Cb290U2NlbmUnO1xuaW1wb3J0IHsgUG9uZFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvUG9uZFNjZW5lJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7IHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKGs6IHN0cmluZykgPT4gYW55IH0gfSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgdHlwZTogUGhhc2VyLkFVVE8sXG4gIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgYmFja2dyb3VuZENvbG9yOiAnIzFiNGY1NicsXG4gIHNjYWxlOiB7XG4gICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICB9LFxuICByZW5kZXI6IHtcbiAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIHJvdW5kUGl4ZWxzOiBmYWxzZSxcbiAgfSxcbiAgcGh5c2ljczoge1xuICAgIGRlZmF1bHQ6ICdhcmNhZGUnLFxuICAgIGFyY2FkZToge1xuICAgICAgZ3Jhdml0eTogeyB4OiAwLCB5OiAxMjgwIH0sXG4gICAgICBkZWJ1ZzogZmFsc2UsXG4gICAgfSxcbiAgfSxcbiAgc2NlbmU6IFtCb290U2NlbmUsIFBvbmRTY2VuZV0sXG4gIGNhbGxiYWNrczoge1xuICAgIHBvc3RCb290OiAoZ2FtZSkgPT4ge1xuICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWUpO1xuICAgICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgICBpZiAoY2FudmFzKSB7XG4gICAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKFxuICAgICAgICAgICd3ZWJnbGNvbnRleHRsb3N0JyxcbiAgICAgICAgICAoZXYpID0+IHtcbiAgICAgICAgICAgIGV2LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgICAgfSxcbiAgICAgICAgICBmYWxzZVxuICAgICAgICApO1xuICAgICAgfVxuICAgIH0sXG4gIH0sXG59O1xuXG5uZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBwb25kQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGZvbnRzUmVhZHkgPSBmYWxzZTtcbiAgcHJpdmF0ZSBhc3NldHNSZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIGxhdW5jaGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoJ0Jvb3RTY2VuZScpO1xuICB9XG5cbiAgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLmZvbnRzUmVhZHkgPSBmYWxzZTtcbiAgICB0aGlzLmFzc2V0c1JlYWR5ID0gZmFsc2U7XG4gICAgdGhpcy5sYXVuY2hlZCA9IGZhbHNlO1xuICB9XG5cbiAgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBjb25zdCB7IHdpZHRoLCBoZWlnaHQgfSA9IHRoaXMuc2NhbGU7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjMWI0ZjU2Jyk7XG5cbiAgICBjb25zdCBiYXJCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3aWR0aCAvIDIsIGhlaWdodCAvIDIsIDI2MCwgMTgsIDB4MGUyZjM0LCAwLjkpO1xuICAgIGJhckJnLnNldFN0cm9rZVN0eWxlKDIsIDB4N2ZkOGI0LCAwLjkpO1xuICAgIGNvbnN0IGJhckZpbGwgPSB0aGlzLmFkZC5yZWN0YW5nbGUod2lkdGggLyAyIC0gMTI2LCBoZWlnaHQgLyAyLCA0LCAxMiwgMHg2ZGUzOWIpLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGQudGV4dCh3aWR0aCAvIDIsIGhlaWdodCAvIDIgLSAzMCwgJ1ByZXBhcmluZyBQb25kLi4uJywge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICBjb2xvcjogJyNlOGZiZjInLFxuICAgIH0pLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdwcm9ncmVzcycsIChwOiBudW1iZXIpID0+IHtcbiAgICAgIGJhckZpbGwud2lkdGggPSBNYXRoLm1heCg0LCAyNTIgKiBwKTtcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQub24oJ2NvbXBsZXRlJywgKCkgPT4ge1xuICAgICAgbGFiZWwuc2V0VGV4dCgnUmVhZHkhJyk7XG4gICAgfSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kc1xuICAgIHRoaXMubG9hZC5pbWFnZSgncG9uZF9za3knLCAnYXNzZXRzL2JhY2tncm91bmRzL3BvbmRfc2t5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncG9uZF9taWQnLCAnYXNzZXRzL2JhY2tncm91bmRzL3BvbmRfbWlkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd2F0ZXJfdGlsZScsICdhc3NldHMvYmFja2dyb3VuZHMvd2F0ZXJfdGlsZS5wbmcnKTtcblxuICAgIC8vIFN0YXRpYyBzcHJpdGVzICYgcHJvcHNcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Zyb2dfZmFsbGJhY2snLCAnYXNzZXRzL2Zyb2dfaWRsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xpbHlfcGFkJywgJ2Fzc2V0cy9zcHJpdGVzL2xpbHlfcGFkLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbW9zc19wYWQnLCAnYXNzZXRzL3Nwcml0ZXMvbW9zc19wYWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdnb2FsX3BhZCcsICdhc3NldHMvc3ByaXRlcy9nb2FsX3BhZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xvdHVzX2Jsb3Nzb20nLCAnYXNzZXRzL3Nwcml0ZXMvbG90dXNfYmxvc3NvbS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2J1YmJsZV90cmFwJywgJ2Fzc2V0cy9zcHJpdGVzL2J1YmJsZV90cmFwLnBuZycpO1xuXG4gICAgLy8gRnJvZyB2aWRlby1nZW5lcmF0ZWQgYW5pbWF0aW9uIHBhY2tzXG4gICAgdGhpcy5sb2FkLnBhY2soJ2Zyb2dfaWRsZV9wYWNrJywgJ2Fzc2V0cy9mcm9nX2lkbGUvcGFjay5qc29uJyk7XG4gICAgdGhpcy5sb2FkLnBhY2soJ2Zyb2dfaG9wX3BhY2snLCAnYXNzZXRzL2Zyb2dfaG9wL3BhY2suanNvbicpO1xuICAgIHRoaXMubG9hZC5wYWNrKCdmcm9nX2p1bXBfcGFjaycsICdhc3NldHMvZnJvZ19qdW1wL3BhY2suanNvbicpO1xuICAgIHRoaXMubG9hZC5wYWNrKCdmcm9nX2h1cnRfcGFjaycsICdhc3NldHMvZnJvZ19odXJ0L3BhY2suanNvbicpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuYXNzZXRzUmVhZHkgPSB0cnVlO1xuICAgIC8vIFN0YXJ0IGF1ZGlvIHByZWxvYWQgaW4gYmFja2dyb3VuZCAobm9uLWJsb2NraW5nKVxuICAgIHZvaWQgcG9uZEF1ZGlvLnByZWxvYWQoKTtcblxuICAgIGNvbnN0IGZvbnRzUHJvbWlzZSA9XG4gICAgICB0eXBlb2YgZG9jdW1lbnQgIT09ICd1bmRlZmluZWQnICYmIGRvY3VtZW50LmZvbnRzPy5yZWFkeVxuICAgICAgICA/IGRvY3VtZW50LmZvbnRzLnJlYWR5LmNhdGNoKCgpID0+IHVuZGVmaW5lZClcbiAgICAgICAgOiBQcm9taXNlLnJlc29sdmUoKTtcblxuICAgIHZvaWQgZm9udHNQcm9taXNlLnRoZW4oKCkgPT4ge1xuICAgICAgdGhpcy5mb250c1JlYWR5ID0gdHJ1ZTtcbiAgICAgIHRoaXMudHJ5TGF1bmNoKCk7XG4gICAgfSk7XG5cbiAgICAvLyBTYWZldHkgdGltZW91dCBpbiBjYXNlIGZvbnQgbG9hZGluZyBzdGFsbHMgaW4gaGVhZGxlc3MgdGVzdHNcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoNjAwLCAoKSA9PiB7XG4gICAgICB0aGlzLmZvbnRzUmVhZHkgPSB0cnVlO1xuICAgICAgdGhpcy50cnlMYXVuY2goKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdHJ5TGF1bmNoKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmxhdW5jaGVkIHx8ICF0aGlzLmFzc2V0c1JlYWR5IHx8ICF0aGlzLmZvbnRzUmVhZHkpIHJldHVybjtcbiAgICB0aGlzLmxhdW5jaGVkID0gdHJ1ZTtcbiAgICB0aGlzLnNjZW5lLnN0YXJ0KCdQb25kU2NlbmUnLCB7IHN0YWdlSW5kZXg6IDAsIHN0YXJ0TW9kZTogJ3RpdGxlJyB9KTtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vcG9uZF9iZ20ubXAzJyxcbiAgaG9wOiAnYXNzZXRzL2F1ZGlvL2hvcC53YXYnLFxuICBzcGxhc2g6ICdhc3NldHMvYXVkaW8vc3BsYXNoLndhdicsXG4gIGNoaW1lX2NvcnJlY3Q6ICdhc3NldHMvYXVkaW8vY2hpbWVfY29ycmVjdC53YXYnLFxuICBjaGltZV9jaGFpbjogJ2Fzc2V0cy9hdWRpby9jaGltZV9jaGFpbi53YXYnLFxuICBibG9zc29tOiAnYXNzZXRzL2F1ZGlvL2Jsb3Nzb20ud2F2JyxcbiAgc2lua193YXJuOiAnYXNzZXRzL2F1ZGlvL3Npbmtfd2Fybi53YXYnLFxuICBidWJibGVfcG9wOiAnYXNzZXRzL2F1ZGlvL2J1YmJsZV9wb3Aud2F2JyxcbiAgaW50ZXJ2YWxfc3dpdGNoOiAnYXNzZXRzL2F1ZGlvL2ludGVydmFsX3N3aXRjaC53YXYnLFxuICBzdGFnZV9jbGVhcjogJ2Fzc2V0cy9hdWRpby9zdGFnZV9jbGVhci53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIFBvbmRBdWRpbyB7XG4gIHByaXZhdGUgbWFuYWdlcjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1hbmFnZXIgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuNDIsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2xpbHlfcGFkX2xlYXBfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0MCxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoVFJBQ0tTKTtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQgJiYgdGhpcy5sb2FkZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuNDIsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIGVuc3VyZUJnbSgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCAmJiB0aGlzLmxvYWRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC40MiwgZmFkZU1zOiA0MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheUhvcChib29zdFRpZXIgPSAwKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnBsYXlTZngoJ2hvcCcsIHtcbiAgICAgIHZvbHVtZTogMC42NSxcbiAgICAgIHJhdGU6IDEgKyBib29zdFRpZXIgKiAwLjA4LFxuICAgICAgaml0dGVyOiAwLjA0LFxuICAgIH0pO1xuICB9XG5cbiAgcGxheVNwbGFzaCgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnc3BsYXNoJywgeyB2b2x1bWU6IDAuNzgsIGppdHRlcjogMC4wNSB9KTtcbiAgfVxuXG4gIHBsYXlDb3JyZWN0KGNoYWluOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCByYXRlID0gTWF0aC5taW4oMS42NSwgMC45NiArIE1hdGgubWF4KDAsIGNoYWluIC0gMSkgKiAwLjA4NSk7XG4gICAgaWYgKGNoYWluID49IDIpIHtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdjaGltZV9jaGFpbicsIHsgdm9sdW1lOiAwLjcyLCByYXRlIH0pO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnY2hpbWVfY29ycmVjdCcsIHsgdm9sdW1lOiAwLjcyLCByYXRlIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXlCbG9zc29tKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdibG9zc29tJywgeyB2b2x1bWU6IDAuNzgsIGppdHRlcjogMC4wNSB9KTtcbiAgfVxuXG4gIHBsYXlTaW5rV2FybigpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnc2lua193YXJuJywgeyB2b2x1bWU6IDAuNzUgfSk7XG4gIH1cblxuICBwbGF5QnViYmxlUG9wKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdidWJibGVfcG9wJywgeyB2b2x1bWU6IDAuNzIsIGppdHRlcjogMC4wOCB9KTtcbiAgfVxuXG4gIHBsYXlJbnRlcnZhbFN3aXRjaCgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnaW50ZXJ2YWxfc3dpdGNoJywgeyB2b2x1bWU6IDAuNjggfSk7XG4gIH1cblxuICBwbGF5U3RhZ2VDbGVhcigpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnc3RhZ2VfY2xlYXInLCB7IHZvbHVtZTogMC44IH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1hbmFnZXIudG9nZ2xlTXV0ZSgpO1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgcG9uZEF1ZGlvID0gbmV3IFBvbmRBdWRpbygpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IFNUQUdFUyB9IGZyb20gJy4uL3N0YWdlcyc7XG5pbXBvcnQgeyBwb25kQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQge1xuICBBbmltTWV0YSxcbiAgQmxvc3NvbURlZixcbiAgQnViYmxlRGVmLFxuICBDdXJyZW50RGVmLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgUGFkRGVmLFxuICBTY3JlZW5Nb2RlLFxuICBTa2lwSW50ZXJ2YWwsXG4gIFN0YWdlQ29uZmlnLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IFdPUkxEX0hFSUdIVCA9IDcyMDtcbmNvbnN0IFdBVEVSX1kgPSA1NjA7XG5jb25zdCBCQVNFX1NQRUVEID0gMjc1O1xuY29uc3QgQkFTRV9KVU1QID0gLTYxNTtcbmNvbnN0IEdSQVZJVFlfWSA9IDEyODA7XG5jb25zdCBGUk9HX0JPRFlfVyA9IDQ2O1xuY29uc3QgRlJPR19CT0RZX0ggPSA1MjtcblxuaW50ZXJmYWNlIFBhZEVudGl0eSB7XG4gIGRlZjogUGFkRGVmO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfCBudWxsO1xuICBoaW50VGFnOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHwgbnVsbDtcbiAgZ2xvd1Jpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xuICBiYXNlWTogbnVtYmVyO1xuICBjdXJyZW50WTogbnVtYmVyO1xuICB3aWR0aDogbnVtYmVyO1xuICBzdGF0ZTogJ2lkbGUnIHwgJ3NpbmtpbmcnIHwgJ3N1Ym1lcmdlZCc7XG4gIHNpbmtUaW1lcjogbnVtYmVyO1xuICBtb3NzU3VibWVyZ2U6IG51bWJlcjtcbiAgYm9iUGhhc2U6IG51bWJlcjtcbiAgdmlzaXRlZDogYm9vbGVhbjtcbiAgYm9udXNBY3RpdmU6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBCbG9zc29tRW50aXR5IHtcbiAgZGVmOiBCbG9zc29tRGVmO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgZ2xvdzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgYmFzZVk6IG51bWJlcjtcbiAgY29sbGVjdGVkOiBib29sZWFuO1xuICBibG9vbWVkOiBib29sZWFuO1xuICBib2JQaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQnViYmxlRW50aXR5IHtcbiAgZGVmOiBCdWJibGVEZWY7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBiYXNlWTogbnVtYmVyO1xuICBjb29sZG93bjogbnVtYmVyO1xuICBwaGFzZTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUmlwcGxlUmluZyB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbiAgbWF4UmFkaXVzOiBudW1iZXI7XG4gIGFscGhhOiBudW1iZXI7XG4gIGNvbG9yOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBGaXJlZmx5IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG4gIGd1aWRlSW5kZXg6IG51bWJlcjsgLy8gLTEgPSBhbWJpZW50LCA+PTAgPSBmcmllbmRseSBjaGFpbiBmaXJlZmx5XG4gIGRvdDogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbiAgaGFsbzogUGhhc2VyLkdhbWVPYmplY3RzLkFyYztcbn1cblxuZXhwb3J0IGNsYXNzIFBvbmRTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc3RhZ2VJbmRleCA9IDA7XG4gIHByaXZhdGUgc3RhZ2UhOiBTdGFnZUNvbmZpZztcbiAgcHJpdmF0ZSBzY3JlZW5Nb2RlOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcblxuICAvLyBDYW1lcmFzICYgbGF5ZXJzXG4gIHByaXZhdGUgdWlDYW0hOiBQaGFzZXIuQ2FtZXJhcy5TY2VuZTJELkNhbWVyYTtcbiAgcHJpdmF0ZSB3b3JsZExheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkxheWVyO1xuICBwcml2YXRlIHVpTGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuTGF5ZXI7XG5cbiAgLy8gUGFyYWxsYXggJiB3YXRlclxuICBwcml2YXRlIHNreUJnITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgbWlkQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSB3YXRlclRpbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGlsZVNwcml0ZTtcbiAgcHJpdmF0ZSB3YXRlck92ZXJsYXlHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY3VycmVudEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBGcm9nIHN0YXRlIChjdXN0b20gY3Jpc3AgYXJjYWRlLXN0eWxlIGtpbmVtYXRpY3MgZm9yIHJvY2stc29saWQgb25lLXdheSBwYWRzICsgc2ltKCkpXG4gIHByaXZhdGUgZnJvZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgZnJvZ1ggPSAxODA7XG4gIHByaXZhdGUgZnJvZ1kgPSBXQVRFUl9ZIC0gMTI7XG4gIHByaXZhdGUgZnJvZ1Z4ID0gMDtcbiAgcHJpdmF0ZSBmcm9nVnkgPSAwO1xuICBwcml2YXRlIGZyb2dGYWNpbmdSaWdodCA9IHRydWU7XG4gIHByaXZhdGUgb25Hcm91bmQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzdGFuZGluZ1BhZDogUGFkRW50aXR5IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY295b3RlVGltZXIgPSAwO1xuICBwcml2YXRlIGp1bXBCdWZmZXJUaW1lciA9IDA7XG4gIHByaXZhdGUgY3VycmVudEFuaW0gPSAnJztcbiAgcHJpdmF0ZSBhbmltTG9ja1RpbWVyID0gMDtcbiAgcHJpdmF0ZSBhbmltTWV0YXM6IFJlY29yZDxzdHJpbmcsIEFuaW1NZXRhPiA9IHt9O1xuICBwcml2YXRlIGhhc1ZpZGVvQW5pbXMgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpbnZpbmNpYmxlVGltZXIgPSAwO1xuICBwcml2YXRlIHRyYWlsVGltZXIgPSAwO1xuXG4gIC8vIFNraXAtY291bnRpbmcgc3RhdGVcbiAgcHJpdmF0ZSBpbnRlcnZhbDogU2tpcEludGVydmFsID0gMjtcbiAgcHJpdmF0ZSBjaGFpbiA9IDA7XG4gIHByaXZhdGUgbWF4Q2hhaW4gPSAwO1xuICBwcml2YXRlIGxhc3RNdWx0aXBsZTogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZXhwZWN0ZWROZXh0OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgc3RhcnMgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSBidWJibGVTbG93VGltZXIgPSAwO1xuICBwcml2YXRlIGNoZWNrcG9pbnRYID0gMTgwO1xuICBwcml2YXRlIGNoZWNrcG9pbnRZID0gV0FURVJfWSAtIDEyO1xuICBwcml2YXRlIGNoZWNrcG9pbnRWYWw6IG51bWJlciB8IG51bGwgPSAyO1xuXG4gIC8vIFdvcmxkIGVudGl0aWVzXG4gIHByaXZhdGUgcGFkczogUGFkRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSBibG9zc29tczogQmxvc3NvbUVudGl0eVtdID0gW107XG4gIHByaXZhdGUgYnViYmxlczogQnViYmxlRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSByaXBwbGVzOiBSaXBwbGVSaW5nW10gPSBbXTtcbiAgcHJpdmF0ZSBmaXJlZmxpZXM6IEZpcmVmbHlbXSA9IFtdO1xuICBwcml2YXRlIHRpbWVBY2MgPSAwO1xuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuXG4gIC8vIElucHV0IHN0YXRlXG4gIHByaXZhdGUgY3Vyc29ycyE6IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIGtleUEhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleUQhOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVchOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVNwYWNlITogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlFbnRlciE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUgdG91Y2hMZWZ0ID0gZmFsc2U7XG4gIHByaXZhdGUgdG91Y2hSaWdodCA9IGZhbHNlO1xuICBwcml2YXRlIHRvdWNoSnVtcEp1c3RQcmVzc2VkID0gZmFsc2U7XG4gIHByaXZhdGUgdG91Y2hKdW1wSGVsZCA9IGZhbHNlO1xuICBwcml2YXRlIHByZXZHYW1lcGFkSnVtcCA9IGZhbHNlO1xuICBwcml2YXRlIHByZXZHYW1lcGFkTEIgPSBmYWxzZTtcbiAgcHJpdmF0ZSBwcmV2R2FtZXBhZFJCID0gZmFsc2U7XG4gIHByaXZhdGUgaXNUb3VjaERldmljZSA9IGZhbHNlO1xuXG4gIC8vIEhVRCBlbGVtZW50cyAoc2NyZWVuLXNwYWNlIG9uIHVpTGF5ZXIpXG4gIHByaXZhdGUgaHVkUm9vdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdG9wTGVmdFBhbmVsITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzdGFnZVRpdGxlVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaGVhcnRzVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc2NvcmVUeHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIHRvcENlbnRlclBhbmVsITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBpbnRlcnZhbEJ0bnM6IE1hcDxTa2lwSW50ZXJ2YWwsIHsgYmc6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7IHR4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfT4gPSBuZXcgTWFwKCk7XG4gIHByaXZhdGUgc2VxdWVuY2VUeHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBjaGFpblR4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJvb3N0QmFyQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICBwcml2YXRlIGJvb3N0QmFyRmlsbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgYnViYmxlU3RhdHVzVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSB0b3BSaWdodFBhbmVsITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlQnRuVHh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSB0b3VjaENvbnRyb2xzQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0b3VjaExlZnRCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRvdWNoUmlnaHRCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRvdWNoSnVtcEJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG5cbiAgcHJpdmF0ZSBvdmVybGF5Q29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdQb25kU2NlbmUnKTtcbiAgfVxuXG4gIGluaXQoZGF0YT86IHsgc3RhZ2VJbmRleD86IG51bWJlcjsgc3RhcnRNb2RlPzogU2NyZWVuTW9kZSB9KTogdm9pZCB7XG4gICAgdGhpcy5zdGFnZUluZGV4ID0gUGhhc2VyLk1hdGguQ2xhbXAoZGF0YT8uc3RhZ2VJbmRleCA/PyAwLCAwLCBTVEFHRVMubGVuZ3RoIC0gMSk7XG4gICAgdGhpcy5zY3JlZW5Nb2RlID0gZGF0YT8uc3RhcnRNb2RlID8/ICd0aXRsZSc7XG4gICAgdGhpcy5zdGFnZSA9IFNUQUdFU1t0aGlzLnN0YWdlSW5kZXhdO1xuICAgIHRoaXMuaW50ZXJ2YWwgPSB0aGlzLnN0YWdlLmRlZmF1bHRJbnRlcnZhbDtcbiAgICB0aGlzLmNoYWluID0gMDtcbiAgICB0aGlzLm1heENoYWluID0gMDtcbiAgICB0aGlzLmxhc3RNdWx0aXBsZSA9IG51bGw7XG4gICAgdGhpcy5leHBlY3RlZE5leHQgPSBudWxsO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RhcnMgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIHRoaXMuZnJvZ0ZhY2luZ1JpZ2h0ID0gdHJ1ZTtcbiAgICB0aGlzLmJ1YmJsZVNsb3dUaW1lciA9IDA7XG4gICAgdGhpcy5pbnZpbmNpYmxlVGltZXIgPSAwO1xuICAgIHRoaXMuY295b3RlVGltZXIgPSAwO1xuICAgIHRoaXMuanVtcEJ1ZmZlclRpbWVyID0gMDtcbiAgICB0aGlzLmFuaW1Mb2NrVGltZXIgPSAwO1xuICAgIHRoaXMuY3VycmVudEFuaW0gPSAnJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMudG91Y2hMZWZ0ID0gZmFsc2U7XG4gICAgdGhpcy50b3VjaFJpZ2h0ID0gZmFsc2U7XG4gICAgdGhpcy50b3VjaEp1bXBKdXN0UHJlc3NlZCA9IGZhbHNlO1xuICAgIHRoaXMudG91Y2hKdW1wSGVsZCA9IGZhbHNlO1xuICAgIHRoaXMucGFkcyA9IFtdO1xuICAgIHRoaXMuYmxvc3NvbXMgPSBbXTtcbiAgICB0aGlzLmJ1YmJsZXMgPSBbXTtcbiAgICB0aGlzLnJpcHBsZXMgPSBbXTtcbiAgICB0aGlzLmZpcmVmbGllcyA9IFtdO1xuICAgIHRoaXMuaW50ZXJ2YWxCdG5zLmNsZWFyKCk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5pc1RvdWNoRGV2aWNlID1cbiAgICAgIHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmXG4gICAgICAod2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzIHx8ICdvbnRvdWNoc3RhcnQnIGluIHdpbmRvdyk7XG5cbiAgICAvLyBMb2FkIGFuaW1hdGlvbiBtZXRhZGF0YSBmcm9tIGFuaW1hdGlvbi5qc29uIHBhY2tzXG4gICAgdGhpcy5sb2FkQW5pbWF0aW9uTWV0YWRhdGEoKTtcblxuICAgIC8vIENyZWF0ZSBkZWRpY2F0ZWQgd29ybGQgJiBVSSBsYXllcnMgKyBvdmVybGF5IGNhbWVyYVxuICAgIHRoaXMud29ybGRMYXllciA9IHRoaXMuYWRkLmxheWVyKCk7XG4gICAgdGhpcy51aUxheWVyID0gdGhpcy5hZGQubGF5ZXIoKTtcblxuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICB0aGlzLnVpQ2FtID0gdGhpcy5jYW1lcmFzLmFkZCgwLCAwLCB3aWR0aCwgaGVpZ2h0KTtcbiAgICB0aGlzLnVpQ2FtLnNldFNjcm9sbCgwLCAwKTtcbiAgICB0aGlzLnVpQ2FtLnNldFpvb20oMSk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uaWdub3JlKHRoaXMudWlMYXllcik7XG4gICAgdGhpcy51aUNhbS5pZ25vcmUodGhpcy53b3JsZExheWVyKTtcblxuICAgIC8vIEJ1aWxkIGRpb3JhbWEgd29ybGRcbiAgICB0aGlzLmJ1aWxkQmFja2dyb3VuZHMoKTtcbiAgICB0aGlzLmJ1aWxkU3RhZ2VFbnRpdGllcygpO1xuICAgIHRoaXMuYnVpbGRGcm9nKCk7XG4gICAgdGhpcy5idWlsZEZpcmVmbGllcygpO1xuXG4gICAgLy8gQnVpbGQgSFVEIGFuZCBvdmVybGF5c1xuICAgIHRoaXMuYnVpbGRIdWQoKTtcbiAgICB0aGlzLmJ1aWxkVG91Y2hDb250cm9scygpO1xuICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLnVpTGF5ZXIuYWRkKHRoaXMub3ZlcmxheUNvbnRhaW5lcik7XG5cbiAgICAvLyBTZXR1cCBpbnB1dHNcbiAgICB0aGlzLnNldHVwS2V5Ym9hcmQoKTtcblxuICAgIC8vIENhbWVyYSBib3VuZHMgJiBmb2xsb3dcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCb3VuZHMoMCwgMCwgdGhpcy5zdGFnZS53b3JsZFdpZHRoLCBXT1JMRF9IRUlHSFQpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnN0YXJ0Rm9sbG93KHRoaXMuZnJvZywgdHJ1ZSwgMC4xLCAwLjA4LCAtMTEwLCA0MCk7XG5cbiAgICAvLyBJbml0aWFsIHJlc3BvbnNpdmUgbGF5b3V0XG4gICAgdGhpcy5sYXlvdXRWaWV3cG9ydCh3aWR0aCwgaGVpZ2h0KTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0Vmlld3BvcnQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgdGhpcy5oYW5kbGVTaHV0ZG93biwgdGhpcyk7XG5cbiAgICAvLyBTaG93IGFwcHJvcHJpYXRlIGluaXRpYWwgc2NyZWVuXG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3RpdGxlJykge1xuICAgICAgdGhpcy5zaG93VGl0bGVPdmVybGF5KCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhcnRHYW1lcGxheSgpO1xuICAgIH1cblxuICAgIC8vIEV4cG9zZSB0eXBlZCB3aW5kb3cuZ2FtZSBoYW5kbGVcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVNodXRkb3duKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgdGhpcy5yZXNpemVIYW5kbGVyID0gdW5kZWZpbmVkO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgbG9hZEFuaW1hdGlvbk1ldGFkYXRhKCk6IHZvaWQge1xuICAgIGNvbnN0IG5hbWVzID0gWydmcm9nX2lkbGUnLCAnZnJvZ19ob3AnLCAnZnJvZ19qdW1wJywgJ2Zyb2dfaHVydCddO1xuICAgIHRoaXMuaGFzVmlkZW9BbmltcyA9IHRydWU7XG4gICAgZm9yIChjb25zdCBuYW1lIG9mIG5hbWVzKSB7XG4gICAgICBjb25zdCBqc29uID0gdGhpcy5jYWNoZS5qc29uLmdldChgJHtuYW1lfV9fYW5pbXNgKSBhcyBSZWNvcmQ8c3RyaW5nLCBhbnk+IHwgdW5kZWZpbmVkO1xuICAgICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cyhuYW1lKSkge1xuICAgICAgICB0aGlzLmhhc1ZpZGVvQW5pbXMgPSBmYWxzZTtcbiAgICAgIH1cbiAgICAgIGlmIChqc29uICYmIEFycmF5LmlzQXJyYXkoanNvbi5vcmlnaW4pICYmIEFycmF5LmlzQXJyYXkoanNvbi50ZXh0dXJlU2l6ZSkpIHtcbiAgICAgICAgdGhpcy5hbmltTWV0YXNbbmFtZV0gPSB7XG4gICAgICAgICAgb3JpZ2luOiBbanNvbi5vcmlnaW5bMF0sIGpzb24ub3JpZ2luWzFdXSxcbiAgICAgICAgICB0ZXh0dXJlU2l6ZTogW2pzb24udGV4dHVyZVNpemVbMF0sIGpzb24udGV4dHVyZVNpemVbMV1dLFxuICAgICAgICAgIGNvbnRlbnRCb3g6IGpzb24uY29udGVudEJveCxcbiAgICAgICAgICBjeWNsZVNlY29uZHM6IGpzb24uY3ljbGVTZWNvbmRzLFxuICAgICAgICAgIHN0cmlkZUhlaWdodHM6IGpzb24uc3RyaWRlSGVpZ2h0cyxcbiAgICAgICAgfTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYW5pbU1ldGFzW25hbWVdID0ge1xuICAgICAgICAgIG9yaWdpbjogWzAuNSwgMC45Ml0sXG4gICAgICAgICAgdGV4dHVyZVNpemU6IFsxMjgsIDEyOF0sXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEJhY2tncm91bmRzKCk6IHZvaWQge1xuICAgIGNvbnN0IHBhZFggPSA1MDA7XG4gICAgY29uc3QgcGFkVG9wID0gMzIwO1xuICAgIGNvbnN0IGJnV2lkdGggPSB0aGlzLnN0YWdlLndvcmxkV2lkdGggKyBwYWRYICogMjtcblxuICAgIHRoaXMuc2t5QmcgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoLXBhZFgsIC1wYWRUb3AsIGJnV2lkdGgsIFdPUkxEX0hFSUdIVCArIHBhZFRvcCArIDgwLCAncG9uZF9za3knKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldFNjcm9sbEZhY3RvcigwLjE0LCAwKVxuICAgICAgLnNldERlcHRoKDApO1xuICAgIC8vIFNjYWxlIHNreSB2ZXJ0aWNhbGx5IHNvIDEwMjRweCB0YWxsIHRleHR1cmUgZml0cyBjbGVhbmx5IHdpdGhvdXQgY2xpcHBpbmcgb24gbW9iaWxlXG4gICAgdGhpcy5za3lCZy5zZXRUaWxlU2NhbGUoMC44NiwgMC44Nik7XG4gICAgdGhpcy53b3JsZExheWVyLmFkZCh0aGlzLnNreUJnKTtcblxuICAgIHRoaXMubWlkQmcgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoLXBhZFgsIC1wYWRUb3AgKiAwLjQ1LCBiZ1dpZHRoLCBXT1JMRF9IRUlHSFQgKyBwYWRUb3AgKiAwLjUsICdwb25kX21pZCcpXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0U2Nyb2xsRmFjdG9yKDAuMzYsIDApXG4gICAgICAuc2V0RGVwdGgoMilcbiAgICAgIC5zZXRBbHBoYSgwLjg4KTtcbiAgICB0aGlzLm1pZEJnLnNldFRpbGVTY2FsZSgwLjgyLCAwLjgyKTtcbiAgICB0aGlzLndvcmxkTGF5ZXIuYWRkKHRoaXMubWlkQmcpO1xuXG4gICAgLy8gV2F0ZXIgc3VyZmFjZSBiYW5kXG4gICAgdGhpcy53YXRlclRpbGUgPSB0aGlzLmFkZFxuICAgICAgLnRpbGVTcHJpdGUoLXBhZFgsIFdBVEVSX1kgLSAxNCwgYmdXaWR0aCArIDYwMCwgV09STERfSEVJR0hUIC0gV0FURVJfWSArIDMyMCwgJ3dhdGVyX3RpbGUnKVxuICAgICAgLnNldE9yaWdpbigwLCAwKVxuICAgICAgLnNldERlcHRoKDUpXG4gICAgICAuc2V0QWxwaGEoMC45NCk7XG4gICAgdGhpcy53YXRlclRpbGUuc2V0VGlsZVNjYWxlKDAuNDIsIDAuMzYpO1xuICAgIHRoaXMud29ybGRMYXllci5hZGQodGhpcy53YXRlclRpbGUpO1xuXG4gICAgLy8gRHluYW1pYyB3YXRlciByaXBwbGVzICYgY3VycmVudCBmbG93IGdyYXBoaWNzXG4gICAgdGhpcy53YXRlck92ZXJsYXlHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYpO1xuICAgIHRoaXMud29ybGRMYXllci5hZGQodGhpcy53YXRlck92ZXJsYXlHZngpO1xuXG4gICAgdGhpcy5jdXJyZW50R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg3KTtcbiAgICB0aGlzLndvcmxkTGF5ZXIuYWRkKHRoaXMuY3VycmVudEdmeCk7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkU3RhZ2VFbnRpdGllcygpOiB2b2lkIHtcbiAgICAvLyAxLiBMaWx5IFBhZHNcbiAgICBmb3IgKGNvbnN0IGRlZiBvZiB0aGlzLnN0YWdlLnBhZHMpIHtcbiAgICAgIGNvbnN0IGJhc2VZID0gV0FURVJfWSAtIGRlZi55T2Zmc2V0O1xuICAgICAgY29uc3QgdGFyZ2V0V2lkdGggPSBkZWYud2lkdGggPz8gKGRlZi5raW5kID09PSAnZ29hbCcgPyAxOTUgOiAxNDYpO1xuXG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoZGVmLngsIGJhc2VZKS5zZXREZXB0aCgxMCk7XG4gICAgICB0aGlzLndvcmxkTGF5ZXIuYWRkKGNvbnRhaW5lcik7XG5cbiAgICAgIC8vIFNvZnQgd2F0ZXIgc2hhZG93IC8gYXVyYSB1bmRlciBwYWRcbiAgICAgIGNvbnN0IGdsb3dSaW5nID0gdGhpcy5hZGQuZWxsaXBzZSgwLCAxMiwgdGFyZ2V0V2lkdGggKiAwLjk2LCAyNiwgMHgwYjNjM2MsIDAuMjgpO1xuICAgICAgY29udGFpbmVyLmFkZChnbG93UmluZyk7XG5cbiAgICAgIGNvbnN0IHRleEtleSA9XG4gICAgICAgIGRlZi5raW5kID09PSAnZ29hbCcgPyAnZ29hbF9wYWQnIDogZGVmLmtpbmQgPT09ICdtb3NzJyA/ICdtb3NzX3BhZCcgOiAnbGlseV9wYWQnO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgdGV4S2V5KS5zZXRPcmlnaW4oMC41LCAwLjYyKTtcbiAgICAgIGNvbnN0IHNjYWxlID0gdGFyZ2V0V2lkdGggLyAyOTU7IC8vIE9wYXF1ZSBwYWQgd2lkdGggaW4gNTEycHggUE5HIGlzIH4yOTVweFxuICAgICAgc3ByaXRlLnNldFNjYWxlKHNjYWxlKTtcbiAgICAgIGNvbnRhaW5lci5hZGQoc3ByaXRlKTtcblxuICAgICAgbGV0IGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dCB8IG51bGwgPSBudWxsO1xuICAgICAgaWYgKGRlZi52YWx1ZSAhPT0gbnVsbCkge1xuICAgICAgICBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoMCwgMiwgU3RyaW5nKGRlZi52YWx1ZSksIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgICAgZm9udFNpemU6IGRlZi52YWx1ZSA+PSAxMDAgPyAnMjhweCcgOiAnMzJweCcsXG4gICAgICAgICAgICBjb2xvcjogJyNmZmZlZjInLFxuICAgICAgICAgICAgc3Ryb2tlOiAnIzEwM2IyZScsXG4gICAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICAgICAgICBzaGFkb3c6IHsgb2Zmc2V0WDogMCwgb2Zmc2V0WTogMiwgY29sb3I6ICcjMDkyNDFjJywgYmx1cjogMywgZmlsbDogdHJ1ZSB9LFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNTUpO1xuICAgICAgICBjb250YWluZXIuYWRkKGxhYmVsKTtcbiAgICAgIH0gZWxzZSBpZiAoZGVmLmtpbmQgPT09ICdnb2FsJykge1xuICAgICAgICBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoMCwgNiwgJ0dPQUwnLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgICAgICBjb2xvcjogJyNmZmY1YjgnLFxuICAgICAgICAgICAgc3Ryb2tlOiAnIzZiMjgzZicsXG4gICAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41NSk7XG4gICAgICAgIGNvbnRhaW5lci5hZGQobGFiZWwpO1xuICAgICAgfVxuXG4gICAgICAvLyBPcHRpb25hbCBpbnRlcnZhbCBoaW50IGZsYWcgZm9yIG1peGVkIHN0YWdlc1xuICAgICAgbGV0IGhpbnRUYWc6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIgfCBudWxsID0gbnVsbDtcbiAgICAgIGlmIChkZWYuaGludEludGVydmFsKSB7XG4gICAgICAgIGhpbnRUYWcgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgLTY0KTtcbiAgICAgICAgY29uc3QgdGFnQmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgOTIsIDI4LCAweDE2NGEzZSwgMC45Mik7XG4gICAgICAgIHRhZ0JnLnNldFN0cm9rZVN0eWxlKDIsIDB4ZjdkODZhLCAwLjk1KTtcbiAgICAgICAgY29uc3QgdGFnVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dCgwLCAwLCBgVHJ5IFx1MDBENyR7ZGVmLmhpbnRJbnRlcnZhbH0hYCwge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjZmZmNmM0JyxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgICAgaGludFRhZy5hZGQoW3RhZ0JnLCB0YWdUeHRdKTtcbiAgICAgICAgY29udGFpbmVyLmFkZChoaW50VGFnKTtcbiAgICAgIH1cblxuICAgICAgLy8gQm9udXMgcGFkcyBzdGFydCBnaG9zdGx5IHVudGlsIGNoYWluID49IDMgaWxsdW1pbmF0ZXMgdGhlbVxuICAgICAgY29uc3QgaXNCb251cyA9IGRlZi5raW5kID09PSAnYm9udXMnO1xuICAgICAgaWYgKGlzQm9udXMpIHtcbiAgICAgICAgY29udGFpbmVyLnNldEFscGhhKDAuMjQpO1xuICAgICAgICBzcHJpdGUuc2V0VGludCgweGY1ZTU4Yyk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMucGFkcy5wdXNoKHtcbiAgICAgICAgZGVmLFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgbGFiZWwsXG4gICAgICAgIGhpbnRUYWcsXG4gICAgICAgIGdsb3dSaW5nLFxuICAgICAgICBiYXNlWSxcbiAgICAgICAgY3VycmVudFk6IGJhc2VZLFxuICAgICAgICB3aWR0aDogdGFyZ2V0V2lkdGggKiAwLjg2LFxuICAgICAgICBzdGF0ZTogJ2lkbGUnLFxuICAgICAgICBzaW5rVGltZXI6IDAsXG4gICAgICAgIG1vc3NTdWJtZXJnZTogMCxcbiAgICAgICAgYm9iUGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgICAgdmlzaXRlZDogZGVmLmtpbmQgPT09ICdzdGFydCcsXG4gICAgICAgIGJvbnVzQWN0aXZlOiAhaXNCb251cyxcbiAgICAgIH0pO1xuXG4gICAgICBpZiAoZGVmLmtpbmQgPT09ICdzdGFydCcpIHtcbiAgICAgICAgdGhpcy5jaGVja3BvaW50WCA9IGRlZi54O1xuICAgICAgICB0aGlzLmNoZWNrcG9pbnRZID0gYmFzZVkgLSA2O1xuICAgICAgICB0aGlzLmNoZWNrcG9pbnRWYWwgPSBkZWYudmFsdWU7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gMi4gRmxvYXRpbmcgTG90dXMgQmxvc3NvbXNcbiAgICBmb3IgKGNvbnN0IGRlZiBvZiB0aGlzLnN0YWdlLmJsb3Nzb21zKSB7XG4gICAgICBjb25zdCBiYXNlWSA9IFdBVEVSX1kgLSBkZWYueU9mZnNldDtcbiAgICAgIGNvbnN0IGdsb3cgPSB0aGlzLmFkZC5jaXJjbGUoZGVmLngsIGJhc2VZLCAyNiwgMHhmZmU2ODAsIDAuMjgpLnNldERlcHRoKDExKTtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKGRlZi54LCBiYXNlWSwgJ2xvdHVzX2Jsb3Nzb20nKS5zZXREZXB0aCgxMik7XG4gICAgICBjb25zdCBibG9vbWVkID0gZGVmLnJlcXVpcmVzQ2hhaW4gPT09IDA7XG4gICAgICBzcHJpdGUuc2V0U2NhbGUoYmxvb21lZCA/IDAuMjEgOiAwLjEzKTtcbiAgICAgIHNwcml0ZS5zZXRBbHBoYShibG9vbWVkID8gMSA6IDAuNjIpO1xuICAgICAgZ2xvdy5zZXRWaXNpYmxlKGJsb29tZWQpO1xuICAgICAgdGhpcy53b3JsZExheWVyLmFkZChbZ2xvdywgc3ByaXRlXSk7XG5cbiAgICAgIHRoaXMuYmxvc3NvbXMucHVzaCh7XG4gICAgICAgIGRlZixcbiAgICAgICAgc3ByaXRlLFxuICAgICAgICBnbG93LFxuICAgICAgICBiYXNlWSxcbiAgICAgICAgY29sbGVjdGVkOiBmYWxzZSxcbiAgICAgICAgYmxvb21lZCxcbiAgICAgICAgYm9iUGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIDMuIEJ1YmJsZSBUcmFwc1xuICAgIGZvciAoY29uc3QgZGVmIG9mIHRoaXMuc3RhZ2UuYnViYmxlcykge1xuICAgICAgY29uc3QgYmFzZVkgPSBXQVRFUl9ZIC0gZGVmLnlPZmZzZXQ7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZShkZWYueCwgYmFzZVksICdidWJibGVfdHJhcCcpLnNldERlcHRoKDE0KS5zZXRTY2FsZSgwLjI0KTtcbiAgICAgIHRoaXMud29ybGRMYXllci5hZGQoc3ByaXRlKTtcbiAgICAgIHRoaXMuYnViYmxlcy5wdXNoKHtcbiAgICAgICAgZGVmLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIGJhc2VZLFxuICAgICAgICBjb29sZG93bjogMCxcbiAgICAgICAgcGhhc2U6IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRGcm9nKCk6IHZvaWQge1xuICAgIHRoaXMuZnJvZ1ggPSB0aGlzLmNoZWNrcG9pbnRYO1xuICAgIHRoaXMuZnJvZ1kgPSB0aGlzLmNoZWNrcG9pbnRZO1xuICAgIHRoaXMuZnJvZ1Z4ID0gMDtcbiAgICB0aGlzLmZyb2dWeSA9IDA7XG4gICAgdGhpcy5vbkdyb3VuZCA9IHRydWU7XG5cbiAgICBjb25zdCBzdGFydFRleCA9IHRoaXMuaGFzVmlkZW9BbmltcyA/ICdmcm9nX2lkbGVfX2YwMDAnIDogJ2Zyb2dfZmFsbGJhY2snO1xuICAgIHRoaXMuZnJvZyA9IHRoaXMuYWRkLnNwcml0ZSh0aGlzLmZyb2dYLCB0aGlzLmZyb2dZLCBzdGFydFRleCkuc2V0RGVwdGgoMjApO1xuICAgIHRoaXMud29ybGRMYXllci5hZGQodGhpcy5mcm9nKTtcblxuICAgIHRoaXMucGxheUZyb2dBbmltKCdmcm9nX2lkbGUnLCB0cnVlKTtcbiAgICAvLyBTdGFydCBzdGFuZGluZyBvbiB0aGUgc3RhcnQgcGFkXG4gICAgY29uc3Qgc3RhcnRQYWQgPSB0aGlzLnBhZHMuZmluZCgocCkgPT4gcC5kZWYua2luZCA9PT0gJ3N0YXJ0JykgPz8gbnVsbDtcbiAgICB0aGlzLnN0YW5kaW5nUGFkID0gc3RhcnRQYWQ7XG4gICAgaWYgKHN0YXJ0UGFkICYmIHN0YXJ0UGFkLmRlZi52YWx1ZSAhPT0gbnVsbCkge1xuICAgICAgdGhpcy5sYXN0TXVsdGlwbGUgPSBzdGFydFBhZC5kZWYudmFsdWU7XG4gICAgICB0aGlzLmV4cGVjdGVkTmV4dCA9IHN0YXJ0UGFkLmRlZi52YWx1ZSArIHRoaXMuaW50ZXJ2YWw7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEZpcmVmbGllcygpOiB2b2lkIHtcbiAgICAvLyAxNCBhbWJpZW50IHBvbmQgZmlyZWZsaWVzICsgNiBmcmllbmRseSBjaGFpbiBndWlkZSBmaXJlZmxpZXNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDIwOyBpKyspIHtcbiAgICAgIGNvbnN0IGlzR3VpZGUgPSBpID49IDE0O1xuICAgICAgY29uc3QgeCA9IGlzR3VpZGUgPyB0aGlzLmZyb2dYICsgNjAgOiBNYXRoLnJhbmRvbSgpICogdGhpcy5zdGFnZS53b3JsZFdpZHRoO1xuICAgICAgY29uc3QgeSA9IGlzR3VpZGUgPyB0aGlzLmZyb2dZIC0gNTAgOiAxMjAgKyBNYXRoLnJhbmRvbSgpICogKFdBVEVSX1kgLSAxODApO1xuICAgICAgY29uc3QgaGFsbyA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoeCwgeSwgaXNHdWlkZSA/IDExIDogNywgaXNHdWlkZSA/IDB4ZmZlOTdkIDogMHhkZmZmYTAsIGlzR3VpZGUgPyAwLjM1IDogMC4yMilcbiAgICAgICAgLnNldERlcHRoKDI1KTtcbiAgICAgIGNvbnN0IGRvdCA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoeCwgeSwgaXNHdWlkZSA/IDMuNSA6IDIuMiwgMHhmZmZjZTAsIGlzR3VpZGUgPyAwLjk1IDogMC44KVxuICAgICAgICAuc2V0RGVwdGgoMjYpO1xuICAgICAgaWYgKGlzR3VpZGUpIHtcbiAgICAgICAgaGFsby5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgZG90LnNldFZpc2libGUoZmFsc2UpO1xuICAgICAgfVxuICAgICAgdGhpcy53b3JsZExheWVyLmFkZChbaGFsbywgZG90XSk7XG4gICAgICB0aGlzLmZpcmVmbGllcy5wdXNoKHtcbiAgICAgICAgeCxcbiAgICAgICAgeSxcbiAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI0LFxuICAgICAgICB2eTogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMTYsXG4gICAgICAgIHBoYXNlOiBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDIsXG4gICAgICAgIGd1aWRlSW5kZXg6IGlzR3VpZGUgPyBpIC0gMTQgOiAtMSxcbiAgICAgICAgZG90LFxuICAgICAgICBoYWxvLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZFJvb3QgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTAwKTtcbiAgICB0aGlzLnVpTGF5ZXIuYWRkKHRoaXMuaHVkUm9vdCk7XG5cbiAgICAvLyBUb3AtbGVmdCBwYW5lbDogU3RhZ2UgbmFtZSwgaGVhcnRzLCBzY29yZS9zdGFyc1xuICAgIHRoaXMudG9wTGVmdFBhbmVsID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIGNvbnN0IHRsQmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUoMCwgMCwgMjI0LCA3MiwgMHgwZTM0MzgsIDAuODQpLnNldE9yaWdpbigwLCAwKTtcbiAgICB0bEJnLnNldFN0cm9rZVN0eWxlKDIsIDB4N2ZkOGI0LCAwLjg1KTtcbiAgICB0aGlzLnN0YWdlVGl0bGVUeHQgPSB0aGlzLmFkZC50ZXh0KDEyLCA4LCB0aGlzLnN0YWdlLm5hbWUsIHtcbiAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgIGNvbG9yOiAnI2ZmZjZjNycsXG4gICAgfSk7XG4gICAgdGhpcy5oZWFydHNUeHQgPSB0aGlzLmFkZC50ZXh0KDEyLCAzNiwgJ1x1MjY2NSBcdTI2NjUgXHUyNjY1Jywge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICBjb2xvcjogJyNmZjdiODknLFxuICAgIH0pO1xuICAgIHRoaXMuc2NvcmVUeHQgPSB0aGlzLmFkZC50ZXh0KDEwNCwgMzgsICdcdTI2MDUgMCAgIDAgcHRzJywge1xuICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICBjb2xvcjogJyNkOWZmZjAnLFxuICAgIH0pO1xuICAgIHRoaXMudG9wTGVmdFBhbmVsLmFkZChbdGxCZywgdGhpcy5zdGFnZVRpdGxlVHh0LCB0aGlzLmhlYXJ0c1R4dCwgdGhpcy5zY29yZVR4dF0pO1xuICAgIHRoaXMuaHVkUm9vdC5hZGQodGhpcy50b3BMZWZ0UGFuZWwpO1xuXG4gICAgLy8gVG9wLWNlbnRlciBwYW5lbDogU2tpcC1Db3VudGluZyBSaHl0aG0gQmFyXG4gICAgdGhpcy50b3BDZW50ZXJQYW5lbCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICBjb25zdCB0Y0JnID0gdGhpcy5hZGQucmVjdGFuZ2xlKDAsIDAsIDM5NiwgODIsIDB4MGUzNDM4LCAwLjg4KS5zZXRPcmlnaW4oMC41LCAwKTtcbiAgICB0Y0JnLnNldFN0cm9rZVN0eWxlKDIsIDB4OWNlOGMyLCAwLjkpO1xuICAgIHRoaXMudG9wQ2VudGVyUGFuZWwuYWRkKHRjQmcpO1xuXG4gICAgY29uc3QgaW50ZXJ2YWxzOiBTa2lwSW50ZXJ2YWxbXSA9IFsyLCA1LCAxMF07XG4gICAgY29uc3Qgc3RhcnRYID0gLTE1MjtcbiAgICBpbnRlcnZhbHMuZm9yRWFjaCgodmFsLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGJ4ID0gc3RhcnRYICsgaWR4ICogNjY7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoYngsIDI0LCA1OCwgMzQsIDB4MWE1OTUyLCAwLjk1KVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgMHg3ZmQ4YjQsIDAuOSlcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGJ4LCAyNCwgYFx1MDBENyR7dmFsfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2U2ZmZmNCcsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgYmcub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbj8uKCk7XG4gICAgICAgIHBvbmRBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnNldFNraXBJbnRlcnZhbCh2YWwpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuaW50ZXJ2YWxCdG5zLnNldCh2YWwsIHsgYmcsIHR4dCB9KTtcbiAgICAgIHRoaXMudG9wQ2VudGVyUGFuZWwuYWRkKFtiZywgdHh0XSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNlcXVlbmNlVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDg4LCAyMiwgJ05leHQ6IDQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBjb2xvcjogJyNmZmU5N2QnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnRvcENlbnRlclBhbmVsLmFkZCh0aGlzLnNlcXVlbmNlVHh0KTtcblxuICAgIC8vIENoYWluICYgU3BlZWQgTWV0ZXIgcm93XG4gICAgdGhpcy5jaGFpblR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgtMTgyLCA1OSwgJ0NoYWluIDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2I4ZjdkYycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMuYm9vc3RCYXJCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKC04MiwgNTksIDE3MCwgMTIsIDB4MDgyMjI2LCAwLjk1KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoMS41LCAweDY3Yjg5YywgMC44KTtcbiAgICB0aGlzLmJvb3N0QmFyRmlsbCA9IHRoaXMuYWRkLnJlY3RhbmdsZSgtODAsIDU5LCAyLCA4LCAweDVkZjI5YSkuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5idWJibGVTdGF0dXNUeHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMTAyLCA1OSwgJ0tleXMgMS8yLzMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzlhZDRjOCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMudG9wQ2VudGVyUGFuZWwuYWRkKFt0aGlzLmNoYWluVHh0LCB0aGlzLmJvb3N0QmFyQmcsIHRoaXMuYm9vc3RCYXJGaWxsLCB0aGlzLmJ1YmJsZVN0YXR1c1R4dF0pO1xuICAgIHRoaXMuaHVkUm9vdC5hZGQodGhpcy50b3BDZW50ZXJQYW5lbCk7XG5cbiAgICAvLyBUb3AtcmlnaHQgcGFuZWw6IE11dGUgJiBSZXN0YXJ0IGJ1dHRvbnNcbiAgICB0aGlzLnRvcFJpZ2h0UGFuZWwgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgY29uc3QgbXV0ZUJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoLTk2LCAyNCwgNDQsIDQ0LCAweDBlMzQzOCwgMC44NilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDdmZDhiNCwgMC44NSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5tdXRlQnRuVHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KC05NiwgMjQsIHBvbmRBdWRpby5pc011dGVkKCkgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnI2U4ZmZmNScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIG11dGVCZy5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbj8uKCk7XG4gICAgICBwb25kQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IG11dGVkID0gcG9uZEF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUJ0blR4dC5zZXRUZXh0KG11dGVkID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJyk7XG4gICAgfSk7XG5cbiAgICBjb25zdCByZXN0YXJ0QmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgtNDIsIDI0LCA0NCwgNDQsIDB4MGUzNDM4LCAwLjg2KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4N2ZkOGI0LCAwLjg1KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjb25zdCByZXN0YXJ0VHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KC00MiwgMjQsICdcdTIxQkInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY2YzcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICByZXN0YXJ0Qmcub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBwb2ludGVyLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24/LigpO1xuICAgICAgcG9uZEF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnNjZW5lLnJlc3RhcnQoeyBzdGFnZUluZGV4OiB0aGlzLnN0YWdlSW5kZXgsIHN0YXJ0TW9kZTogJ3BsYXlpbmcnIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy50b3BSaWdodFBhbmVsLmFkZChbbXV0ZUJnLCB0aGlzLm11dGVCdG5UeHQsIHJlc3RhcnRCZywgcmVzdGFydFR4dF0pO1xuICAgIHRoaXMuaHVkUm9vdC5hZGQodGhpcy50b3BSaWdodFBhbmVsKTtcblxuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFRvdWNoQ29udHJvbHMoKTogdm9pZCB7XG4gICAgdGhpcy50b3VjaENvbnRyb2xzQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDExMCk7XG4gICAgdGhpcy51aUxheWVyLmFkZCh0aGlzLnRvdWNoQ29udHJvbHNDb250YWluZXIpO1xuXG4gICAgY29uc3QgbWFrZUJ0biA9IChcbiAgICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgICByYWRpdXM6IG51bWJlcixcbiAgICAgIGZpbGxDb2xvcjogbnVtYmVyLFxuICAgICAgb25Eb3duOiAoKSA9PiB2b2lkLFxuICAgICAgb25VcDogKCkgPT4gdm9pZFxuICAgICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIgPT4ge1xuICAgICAgY29uc3QgYyA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICAgIGNvbnN0IGNpcmNsZSA9IHRoaXMuYWRkXG4gICAgICAgIC5jaXJjbGUoMCwgMCwgcmFkaXVzLCBmaWxsQ29sb3IsIDAuNzIpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweGU4ZmZkZSwgMC44OClcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDAsIGxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IHJhZGl1cyA+PSAzNiA/ICcyMnB4JyA6ICcyNnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmZmZmYnLFxuICAgICAgICAgIHN0cm9rZTogJyMwZDM2MmMnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgYy5hZGQoW2NpcmNsZSwgdHh0XSk7XG5cbiAgICAgIGNpcmNsZS5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uPy4oKTtcbiAgICAgICAgcG9uZEF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGNpcmNsZS5zZXRTY2FsZSgwLjkyKTtcbiAgICAgICAgb25Eb3duKCk7XG4gICAgICB9KTtcbiAgICAgIGNpcmNsZS5vbigncG9pbnRlcnVwJywgKCkgPT4ge1xuICAgICAgICBjaXJjbGUuc2V0U2NhbGUoMSk7XG4gICAgICAgIG9uVXAoKTtcbiAgICAgIH0pO1xuICAgICAgY2lyY2xlLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICBjaXJjbGUuc2V0U2NhbGUoMSk7XG4gICAgICAgIG9uVXAoKTtcbiAgICAgIH0pO1xuICAgICAgcmV0dXJuIGM7XG4gICAgfTtcblxuICAgIHRoaXMudG91Y2hMZWZ0QnRuID0gbWFrZUJ0bihcbiAgICAgICdcdTI1QzAnLFxuICAgICAgMzIsXG4gICAgICAweDFhNjg1YixcbiAgICAgICgpID0+IHtcbiAgICAgICAgdGhpcy50b3VjaExlZnQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgICgpID0+IHtcbiAgICAgICAgdGhpcy50b3VjaExlZnQgPSBmYWxzZTtcbiAgICAgIH1cbiAgICApO1xuICAgIHRoaXMudG91Y2hSaWdodEJ0biA9IG1ha2VCdG4oXG4gICAgICAnXHUyNUI2JyxcbiAgICAgIDMyLFxuICAgICAgMHgxYTY4NWIsXG4gICAgICAoKSA9PiB7XG4gICAgICAgIHRoaXMudG91Y2hSaWdodCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgKCkgPT4ge1xuICAgICAgICB0aGlzLnRvdWNoUmlnaHQgPSBmYWxzZTtcbiAgICAgIH1cbiAgICApO1xuICAgIHRoaXMudG91Y2hKdW1wQnRuID0gbWFrZUJ0bihcbiAgICAgICdIT1AnLFxuICAgICAgMzgsXG4gICAgICAweDJmOWI1ZSxcbiAgICAgICgpID0+IHtcbiAgICAgICAgdGhpcy50b3VjaEp1bXBKdXN0UHJlc3NlZCA9IHRydWU7XG4gICAgICAgIHRoaXMudG91Y2hKdW1wSGVsZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgKCkgPT4ge1xuICAgICAgICB0aGlzLnRvdWNoSnVtcEhlbGQgPSBmYWxzZTtcbiAgICAgIH1cbiAgICApO1xuXG4gICAgdGhpcy50b3VjaENvbnRyb2xzQ29udGFpbmVyLmFkZChbdGhpcy50b3VjaExlZnRCdG4sIHRoaXMudG91Y2hSaWdodEJ0biwgdGhpcy50b3VjaEp1bXBCdG5dKTtcbiAgICB0aGlzLnVwZGF0ZVRvdWNoVmlzaWJpbGl0eSgpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUb3VjaFZpc2liaWxpdHkoKTogdm9pZCB7XG4gICAgY29uc3Qgc2hvdyA9IHRoaXMuaXNUb3VjaERldmljZSAmJiB0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJztcbiAgICB0aGlzLnRvdWNoQ29udHJvbHNDb250YWluZXIuc2V0VmlzaWJsZShzaG93KTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBLZXlib2FyZCgpOiB2b2lkIHtcbiAgICBjb25zdCBrYiA9IHRoaXMuaW5wdXQua2V5Ym9hcmQ7XG4gICAgaWYgKCFrYikgcmV0dXJuO1xuICAgIHRoaXMuY3Vyc29ycyA9IGtiLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICB0aGlzLmtleUEgPSBrYi5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpO1xuICAgIHRoaXMua2V5RCA9IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCk7XG4gICAgdGhpcy5rZXlXID0ga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XKTtcbiAgICB0aGlzLmtleVNwYWNlID0ga2IuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSk7XG4gICAgdGhpcy5rZXlFbnRlciA9IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRU5URVIpO1xuXG4gICAgLy8gSW50ZXJ2YWwgc3dpdGNoaW5nIHNob3J0Y3V0czogMS8yLzMgQU5EIDUvMCBBTkQgUS9FXG4gICAga2Iub24oJ2tleWRvd24tT05FJywgKCkgPT4gdGhpcy5oYW5kbGVJbnRlcnZhbEhvdGtleSgyKSk7XG4gICAga2Iub24oJ2tleWRvd24tVFdPJywgKCkgPT4gdGhpcy5oYW5kbGVJbnRlcnZhbEhvdGtleSg1KSk7XG4gICAga2Iub24oJ2tleWRvd24tVEhSRUUnLCAoKSA9PiB0aGlzLmhhbmRsZUludGVydmFsSG90a2V5KDEwKSk7XG4gICAga2Iub24oJ2tleWRvd24tRklWRScsICgpID0+IHRoaXMuaGFuZGxlSW50ZXJ2YWxIb3RrZXkoNSkpO1xuICAgIGtiLm9uKCdrZXlkb3duLVpFUk8nLCAoKSA9PiB0aGlzLmhhbmRsZUludGVydmFsSG90a2V5KDEwKSk7XG4gICAga2Iub24oJ2tleWRvd24tUScsICgpID0+IHRoaXMuY3ljbGVJbnRlcnZhbCgtMSkpO1xuICAgIGtiLm9uKCdrZXlkb3duLUUnLCAoKSA9PiB0aGlzLmN5Y2xlSW50ZXJ2YWwoMSkpO1xuXG4gICAgLy8gVW5sb2NrIGF1ZGlvIG9uIGZpcnN0IHBvaW50ZXIgb3Iga2V5IGdlc3R1cmVcbiAgICB0aGlzLmlucHV0Lm9uY2UoJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgcG9uZEF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfSk7XG4gICAga2Iub25jZSgna2V5ZG93bicsICgpID0+IHtcbiAgICAgIHBvbmRBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVJbnRlcnZhbEhvdGtleSh2YWw6IFNraXBJbnRlcnZhbCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHBvbmRBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2V0U2tpcEludGVydmFsKHZhbCk7XG4gIH1cblxuICBwcml2YXRlIGN5Y2xlSW50ZXJ2YWwoZGlyOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBvcmRlcjogU2tpcEludGVydmFsW10gPSBbMiwgNSwgMTBdO1xuICAgIGNvbnN0IGlkeCA9IG9yZGVyLmluZGV4T2YodGhpcy5pbnRlcnZhbCk7XG4gICAgY29uc3QgbmV4dCA9IG9yZGVyWyhpZHggKyBkaXIgKyBvcmRlci5sZW5ndGgpICUgb3JkZXIubGVuZ3RoXTtcbiAgICB0aGlzLnNldFNraXBJbnRlcnZhbChuZXh0KTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRTa2lwSW50ZXJ2YWwodmFsOiBTa2lwSW50ZXJ2YWwpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pbnRlcnZhbCA9PT0gdmFsKSByZXR1cm47XG4gICAgdGhpcy5pbnRlcnZhbCA9IHZhbDtcbiAgICBwb25kQXVkaW8ucGxheUludGVydmFsU3dpdGNoKCk7XG4gICAgLy8gSWYgY3VycmVudGx5IHN0YW5kaW5nIG9uIGEgcGFkIHRoYXQgaXMgYSB2YWxpZCBtdWx0aXBsZSBvZiB0aGUgbmV3IGludGVydmFsLCBjb250aW51ZSBmcm9tIGl0IVxuICAgIGlmICh0aGlzLnN0YW5kaW5nUGFkICYmIHRoaXMuc3RhbmRpbmdQYWQuZGVmLnZhbHVlICE9PSBudWxsKSB7XG4gICAgICBpZiAodGhpcy5zdGFuZGluZ1BhZC5kZWYudmFsdWUgJSB2YWwgPT09IDApIHtcbiAgICAgICAgdGhpcy5sYXN0TXVsdGlwbGUgPSB0aGlzLnN0YW5kaW5nUGFkLmRlZi52YWx1ZTtcbiAgICAgICAgdGhpcy5leHBlY3RlZE5leHQgPSB0aGlzLnN0YW5kaW5nUGFkLmRlZi52YWx1ZSArIHZhbDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMubGFzdE11bHRpcGxlID0gbnVsbDtcbiAgICAgICAgdGhpcy5leHBlY3RlZE5leHQgPSBudWxsO1xuICAgICAgICB0aGlzLmNoYWluID0gMDtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHRoaXMubGFzdE11bHRpcGxlICE9PSBudWxsICYmIHRoaXMubGFzdE11bHRpcGxlICUgdmFsID09PSAwKSB7XG4gICAgICB0aGlzLmV4cGVjdGVkTmV4dCA9IHRoaXMubGFzdE11bHRpcGxlICsgdmFsO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxhc3RNdWx0aXBsZSA9IG51bGw7XG4gICAgICB0aGlzLmV4cGVjdGVkTmV4dCA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy5mcm9nWCwgdGhpcy5mcm9nWSAtIDgyLCBgQ291bnRpbmcgYnkgJHt2YWx9cyFgLCAnI2ZmZTk3ZCcpO1xuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRWaWV3cG9ydCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5jYW1lcmFzPy5tYWluIHx8ICF0aGlzLnVpQ2FtKSByZXR1cm47XG5cbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRWaWV3cG9ydCgwLCAwLCB3LCBoKTtcbiAgICB0aGlzLnVpQ2FtLnNldFZpZXdwb3J0KDAsIDAsIHcsIGgpO1xuXG4gICAgLy8gU2NhbGUgd29ybGQgY2FtZXJhIGNsZWFubHkgdG8gZmlsbCB2aWV3cG9ydCBoZWlnaHQgd2hpbGUgc2hvd2luZyBnZW5lcm91cyBob3Jpem9udGFsIHBvbmQgdmlld1xuICAgIGNvbnN0IHdvcmxkWm9vbSA9IFBoYXNlci5NYXRoLkNsYW1wKGggLyA2NjAsIDAuNTYsIDEuMzUpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNldFpvb20od29ybGRab29tKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCb3VuZHMoMCwgMCwgdGhpcy5zdGFnZS53b3JsZFdpZHRoLCBXT1JMRF9IRUlHSFQpO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBIVUQgbGF5b3V0XG4gICAgY29uc3QgY29tcGFjdCA9IHcgPCA4NjAgfHwgaCA8IDQ4MDtcbiAgICBjb25zdCBodWRTY2FsZSA9IGNvbXBhY3QgPyBNYXRoLm1pbigwLjg0LCB3IC8gODYwKSA6IDE7XG4gICAgY29uc3Qgc2FmZVRvcCA9IGNvbXBhY3QgPyAxMCA6IDE0O1xuICAgIC8vIExlYXZlIHRvcC1sZWZ0IGJyZWF0aGluZyByb29tIG9uIHBob25lcyBmb3IgaG9zdCBQbGF5IG1lbnVcbiAgICBjb25zdCBzYWZlTGVmdCA9IGNvbXBhY3QgPyA1MiA6IDE2O1xuXG4gICAgdGhpcy50b3BMZWZ0UGFuZWwuc2V0UG9zaXRpb24oc2FmZUxlZnQsIHNhZmVUb3ApLnNldFNjYWxlKGh1ZFNjYWxlKTtcbiAgICB0aGlzLnRvcENlbnRlclBhbmVsLnNldFBvc2l0aW9uKHcgLyAyLCBzYWZlVG9wKS5zZXRTY2FsZShodWRTY2FsZSk7XG4gICAgdGhpcy50b3BSaWdodFBhbmVsLnNldFBvc2l0aW9uKHcgLSAxNCwgc2FmZVRvcCkuc2V0U2NhbGUoaHVkU2NhbGUpO1xuXG4gICAgLy8gUHJldmVudCB0b3AtbGVmdCBhbmQgdG9wLWNlbnRlciBvdmVybGFwIG9uIHZlcnkgbmFycm93IHZpZXdwb3J0c1xuICAgIGNvbnN0IGxlZnRSaWdodEVkZ2UgPSBzYWZlTGVmdCArIDIyNCAqIGh1ZFNjYWxlO1xuICAgIGNvbnN0IGNlbnRlckxlZnRFZGdlID0gdyAvIDIgLSAxOTggKiBodWRTY2FsZTtcbiAgICBpZiAobGVmdFJpZ2h0RWRnZSArIDggPiBjZW50ZXJMZWZ0RWRnZSkge1xuICAgICAgdGhpcy50b3BDZW50ZXJQYW5lbC5zZXRQb3NpdGlvbih3IC8gMiArIChsZWZ0UmlnaHRFZGdlIC0gY2VudGVyTGVmdEVkZ2UpICogMC40NSwgc2FmZVRvcCk7XG4gICAgfVxuXG4gICAgLy8gUG9zaXRpb24gdG91Y2ggYnV0dG9ucyBpbiBib3R0b20gY29ybmVyc1xuICAgIGNvbnN0IHBhZEJvdHRvbSA9IE1hdGgubWF4KDU0LCBoICogMC4xNCk7XG4gICAgdGhpcy50b3VjaExlZnRCdG4uc2V0UG9zaXRpb24oNTQsIGggLSBwYWRCb3R0b20pO1xuICAgIHRoaXMudG91Y2hSaWdodEJ0bi5zZXRQb3NpdGlvbigxMzYsIGggLSBwYWRCb3R0b20pO1xuICAgIHRoaXMudG91Y2hKdW1wQnRuLnNldFBvc2l0aW9uKHcgLSA2NCwgaCAtIHBhZEJvdHRvbSk7XG5cbiAgICAvLyBDZW50ZXIgYWN0aXZlIG92ZXJsYXlcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKTtcbiAgICBjb25zdCBvdmVybGF5U2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLm1pbih3IC8gNzYwLCBoIC8gNTQwKSwgMC42MiwgMS4wNSk7XG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLnNldFNjYWxlKG92ZXJsYXlTY2FsZSk7XG5cbiAgICAvLyBVcGRhdGUgY29udHJvbCBoaW50IHRleHQgZm9yIHBvaW50ZXIgdHlwZVxuICAgIHRoaXMuYnViYmxlU3RhdHVzVHh0LnNldFRleHQodGhpcy5pc1RvdWNoRGV2aWNlID8gJ1RhcCBcdTAwRDcyL1x1MDBENzUvXHUwMEQ3MTAnIDogJ0tleXMgMS8yLzMnKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RpdGxlT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMuaHVkUm9vdC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnVwZGF0ZVRvdWNoVmlzaWJpbGl0eSgpO1xuXG4gICAgY29uc3QgcGxhdGUgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAwLCA1NjAsIDM5MCwgMHgwZDM2M2EsIDAuODgpXG4gICAgICAuc2V0U3Ryb2tlU3R5bGUoNCwgMHg5Y2U4YzIsIDAuOTUpO1xuICAgIGNvbnN0IGlubmVyQm9yZGVyID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgNTQyLCAzNzIsIDB4MTI0NzRhLCAwLjM1KVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDIsIDB4ZjdkZjdlLCAwLjY1KTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMzQsICdMaWx5IFBhZCBMZWFwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc1NHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmNmJlJyxcbiAgICAgICAgc3Ryb2tlOiAnIzBkMzYyYycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogOCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdWJ0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtODIsICdTa2lwLUNvdW50aW5nIFBvbmQgQWR2ZW50dXJlICgycywgNXMgJiAxMHMpJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNiOGY3ZGMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGluc3RydWN0aW9ucyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgMCxcbiAgICAgICAgLTI0LFxuICAgICAgICB0aGlzLmlzVG91Y2hEZXZpY2VcbiAgICAgICAgICA/ICdIb3Agb24gbXVsdGlwbGVzIG9mIHlvdXIgcmh5dGhtIHRvIGJ1aWxkIHNwZWVkIVxcbk9mZi1zZXF1ZW5jZSBwYWRzIHNpbmsgaW50byB0aGUgcG9uZC4nXG4gICAgICAgICAgOiAnTW92ZTogQXJyb3cgS2V5cyAvIEEtRCAgIFx1MjAyMiAgIEhvcDogU3BhY2UgLyBXIC8gVXBcXG5Td2l0Y2ggUmh5dGhtOiAxIChcdTAwRDcyKSwgMiAoXHUwMEQ3NSksIDMgKFx1MDBENzEwKSBvciBjbGljayBIVUQnLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2U2ZmZmNCcsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA2LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBTdGFnZSBzZWxlY3RvciBwaWxsc1xuICAgIGNvbnN0IHN0YWdlTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMzIsICdDaG9vc2UgUG9uZDonLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZTk3ZCcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3RhZ2VJdGVtczogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3RbXSA9IFtcbiAgICAgIHBsYXRlLFxuICAgICAgaW5uZXJCb3JkZXIsXG4gICAgICB0aXRsZSxcbiAgICAgIHN1YnRpdGxlLFxuICAgICAgaW5zdHJ1Y3Rpb25zLFxuICAgICAgc3RhZ2VMYWJlbCxcbiAgICBdO1xuXG4gICAgY29uc3QgcGlsbExhYmVscyA9IFsnMTogMnMnLCAnMjogNXMnLCAnMzogMTBzJywgJzQ6IE1peGVkJ107XG4gICAgcGlsbExhYmVscy5mb3JFYWNoKChsYmwsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgcHggPSAtMTY4ICsgaWR4ICogMTEyO1xuICAgICAgY29uc3QgaXNTZWxlY3RlZCA9IGlkeCA9PT0gdGhpcy5zdGFnZUluZGV4O1xuICAgICAgY29uc3QgcGlsbEJnID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZShweCwgNjgsIDEwMCwgMzYsIGlzU2VsZWN0ZWQgPyAweDJmYTg2NiA6IDB4MTY1MDRkLCAwLjk1KVxuICAgICAgICAuc2V0U3Ryb2tlU3R5bGUoMiwgaXNTZWxlY3RlZCA/IDB4ZmZmMDk5IDogMHg3ZmQ4YjQsIDAuOTUpXG4gICAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgICBjb25zdCBwaWxsVHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQocHgsIDY4LCBsYmwsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgcGlsbEJnLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgICBwb2ludGVyLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24/LigpO1xuICAgICAgICBwb25kQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgcG9uZEF1ZGlvLnBsYXlJbnRlcnZhbFN3aXRjaCgpO1xuICAgICAgICBpZiAoaWR4ICE9PSB0aGlzLnN0YWdlSW5kZXgpIHtcbiAgICAgICAgICB0aGlzLnNjZW5lLnJlc3RhcnQoeyBzdGFnZUluZGV4OiBpZHgsIHN0YXJ0TW9kZTogJ3RpdGxlJyB9KTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICBzdGFnZUl0ZW1zLnB1c2gocGlsbEJnLCBwaWxsVHh0KTtcbiAgICB9KTtcblxuICAgIC8vIFByaW1hcnkgU3RhcnQgQ1RBIGJ1dHRvblxuICAgIGNvbnN0IHN0YXJ0QmcgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSgwLCAxMzgsIDIzMCwgNTYsIDB4MzViODZjLCAxKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIDB4ZmZmMmE2LCAxKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjb25zdCBzdGFydFR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAxMzgsICdIb3AgSW4hJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgc3Ryb2tlOiAnIzBlNDIyOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBzdGFydEJnLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IHN0YXJ0Qmcuc2V0RmlsbFN0eWxlKDB4NDFjYzdhKSk7XG4gICAgc3RhcnRCZy5vbigncG9pbnRlcm91dCcsICgpID0+IHN0YXJ0Qmcuc2V0RmlsbFN0eWxlKDB4MzViODZjKSk7XG4gICAgc3RhcnRCZy5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbj8uKCk7XG4gICAgICBwb25kQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMuc3RhcnRHYW1lcGxheSgpO1xuICAgIH0pO1xuXG4gICAgc3RhZ2VJdGVtcy5wdXNoKHN0YXJ0QmcsIHN0YXJ0VHh0KTtcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIuYWRkKHN0YWdlSXRlbXMpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZXBsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW5Nb2RlID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMub3ZlcmxheUNvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5odWRSb290LnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy51cGRhdGVUb3VjaFZpc2liaWxpdHkoKTtcbiAgICBwb25kQXVkaW8uZW5zdXJlQmdtKCk7XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChcbiAgICAgIHRoaXMuZnJvZ1ggKyA0MCxcbiAgICAgIHRoaXMuZnJvZ1kgLSA5NixcbiAgICAgIGAke3RoaXMuc3RhZ2UucmVjb21tZW5kZWRMYWJlbH0hYCxcbiAgICAgICcjZmZmMmE2J1xuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHNob3dTdGFnZUNsZWFyT3ZlcmxheSgpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbk1vZGUgPSAnc3RhZ2VjbGVhcic7XG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLnVwZGF0ZVRvdWNoVmlzaWJpbGl0eSgpO1xuICAgIHBvbmRBdWRpby5wbGF5U3RhZ2VDbGVhcigpO1xuXG4gICAgY29uc3QgaGFzTmV4dCA9IHRoaXMuc3RhZ2VJbmRleCA8IFNUQUdFUy5sZW5ndGggLSAxO1xuICAgIGNvbnN0IHBsYXRlID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgMCwgNDgwLCAzMTAsIDB4MGQzNjNhLCAwLjkyKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDQsIDB4ZmZlOTdkLCAwLjk4KTtcbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtMTA0LCBoYXNOZXh0ID8gJ1BvbmQgQ2xlYXJlZCEnIDogJ0FsbCBQb25kcyBDbGVhcmVkIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnNDJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjRhOCcsXG4gICAgICAgIHN0cm9rZTogJyMwZDM2MmMnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDcsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3RhdHMgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDAsXG4gICAgICAgIC0yNCxcbiAgICAgICAgYCR7dGhpcy5zdGFnZS5uYW1lfVxcblNjb3JlOiAke3RoaXMuc2NvcmV9ICAgXHUyMDIyICAgQmxvc3NvbXM6IFx1MjYwNSAke3RoaXMuc3RhcnN9XFxuQmVzdCBDaGFpbjogXHUwMEQ3JHt0aGlzLm1heENoYWlufWAsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgICAgY29sb3I6ICcjZTZmZmY0JyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDgsXG4gICAgICAgIH1cbiAgICAgIClcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IGl0ZW1zOiBQaGFzZXIuR2FtZU9iamVjdHMuR2FtZU9iamVjdFtdID0gW3BsYXRlLCB0aXRsZSwgc3RhdHNdO1xuXG4gICAgaWYgKGhhc05leHQpIHtcbiAgICAgIGNvbnN0IG5leHRCZyA9IHRoaXMuYWRkXG4gICAgICAgIC5yZWN0YW5nbGUoLTkyLCA5MiwgMTc1LCA1MiwgMHgzNWI4NmMsIDEpXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgzLCAweGZmZjJhNiwgMSlcbiAgICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGNvbnN0IG5leHRUeHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgtOTIsIDkyLCAnTmV4dCBQb25kJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmZmZmJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgbmV4dEJnLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgICBwb2ludGVyLmV2ZW50Py5zdG9wUHJvcGFnYXRpb24/LigpO1xuICAgICAgICB0aGlzLnNjZW5lLnJlc3RhcnQoeyBzdGFnZUluZGV4OiB0aGlzLnN0YWdlSW5kZXggKyAxLCBzdGFydE1vZGU6ICdwbGF5aW5nJyB9KTtcbiAgICAgIH0pO1xuICAgICAgaXRlbXMucHVzaChuZXh0QmcsIG5leHRUeHQpO1xuICAgIH1cblxuICAgIGNvbnN0IHJlcGxheVggPSBoYXNOZXh0ID8gMTAyIDogMDtcbiAgICBjb25zdCByZXBsYXlCZyA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKHJlcGxheVgsIDkyLCAxNjUsIDUyLCAweDFkNmM2NiwgMSlcbiAgICAgIC5zZXRTdHJva2VTdHlsZSgyLCAweDljZThjMiwgMSlcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgY29uc3QgcmVwbGF5VHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHJlcGxheVgsIDkyLCBoYXNOZXh0ID8gJ1JlcGxheScgOiAnUGxheSBBZ2FpbicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHJlcGxheUJnLm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uPy4oKTtcbiAgICAgIHRoaXMuc2NlbmUucmVzdGFydCh7IHN0YWdlSW5kZXg6IGhhc05leHQgPyB0aGlzLnN0YWdlSW5kZXggOiAwLCBzdGFydE1vZGU6ICdwbGF5aW5nJyB9KTtcbiAgICB9KTtcbiAgICBpdGVtcy5wdXNoKHJlcGxheUJnLCByZXBsYXlUeHQpO1xuXG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChpdGVtcyk7XG4gIH1cblxuICBwcml2YXRlIHNob3dHYW1lT3Zlck92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW5Nb2RlID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLm92ZXJsYXlDb250YWluZXIucmVtb3ZlQWxsKHRydWUpO1xuICAgIHRoaXMudXBkYXRlVG91Y2hWaXNpYmlsaXR5KCk7XG5cbiAgICBjb25zdCBwbGF0ZSA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDQ0MCwgMjgwLCAweDEwMmUzYSwgMC45MilcbiAgICAgIC5zZXRTdHJva2VTdHlsZSg0LCAweGZmOWQ4YSwgMC45NSk7XG4gICAgY29uc3QgdGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTg2LCAnU3BsYXNoISBUcnkgQWdhaW4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzQwcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmQyYzQnLFxuICAgICAgICBzdHJva2U6ICcjMmUxNDFhJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA3LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnN0IHN0YXRzID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xNCwgYFNjb3JlOiAke3RoaXMuc2NvcmV9ICAgXHUyMDIyICAgQmVzdCBDaGFpbjogXHUwMEQ3JHt0aGlzLm1heENoYWlufWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOXB4JyxcbiAgICAgICAgY29sb3I6ICcjZTZmZmY0JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCByZXRyeUJnID0gdGhpcy5hZGRcbiAgICAgIC5yZWN0YW5nbGUoMCwgNzYsIDIwMCwgNTQsIDB4MzViODZjLCAxKVxuICAgICAgLnNldFN0cm9rZVN0eWxlKDMsIDB4ZmZmMmE2LCAxKVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjb25zdCByZXRyeVR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA3NiwgJ0hvcCBBZ2FpbicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgcmV0cnlCZy5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHBvaW50ZXIuZXZlbnQ/LnN0b3BQcm9wYWdhdGlvbj8uKCk7XG4gICAgICB0aGlzLnNjZW5lLnJlc3RhcnQoeyBzdGFnZUluZGV4OiB0aGlzLnN0YWdlSW5kZXgsIHN0YXJ0TW9kZTogJ3BsYXlpbmcnIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5vdmVybGF5Q29udGFpbmVyLmFkZChbcGxhdGUsIHRpdGxlLCBzdGF0cywgcmV0cnlCZywgcmV0cnlUeHRdKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaEh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YWdlVGl0bGVUeHQuc2V0VGV4dCh0aGlzLnN0YWdlLm5hbWUpO1xuICAgIGNvbnN0IGhlYXJ0cyA9ICdcdTI2NjUgJy5yZXBlYXQoTWF0aC5tYXgoMCwgdGhpcy5saXZlcykpLnRyaW0oKSB8fCAnXHUyMDE0JztcbiAgICB0aGlzLmhlYXJ0c1R4dC5zZXRUZXh0KGhlYXJ0cyk7XG4gICAgdGhpcy5zY29yZVR4dC5zZXRUZXh0KGBcdTI2MDUgJHt0aGlzLnN0YXJzfSAgICR7dGhpcy5zY29yZX0gcHRzYCk7XG5cbiAgICAvLyBIaWdobGlnaHQgYWN0aXZlIHNraXAtY291bnRpbmcgaW50ZXJ2YWwgYnV0dG9uXG4gICAgdGhpcy5pbnRlcnZhbEJ0bnMuZm9yRWFjaCgoeyBiZywgdHh0IH0sIHZhbCkgPT4ge1xuICAgICAgY29uc3QgYWN0aXZlID0gdmFsID09PSB0aGlzLmludGVydmFsO1xuICAgICAgYmcuc2V0RmlsbFN0eWxlKGFjdGl2ZSA/IDB4MzViODZjIDogMHgxNzRkNDgsIDAuOTYpO1xuICAgICAgYmcuc2V0U3Ryb2tlU3R5bGUoYWN0aXZlID8gMyA6IDEuNSwgYWN0aXZlID8gMHhmZmYwOTkgOiAweDdmZDhiNCwgMC45NSk7XG4gICAgICB0eHQuc2V0Q29sb3IoYWN0aXZlID8gJyNmZmZmZmYnIDogJyNiZmU4ZDknKTtcbiAgICB9KTtcblxuICAgIGlmICh0aGlzLmxhc3RNdWx0aXBsZSAhPT0gbnVsbCAmJiB0aGlzLmV4cGVjdGVkTmV4dCAhPT0gbnVsbCkge1xuICAgICAgdGhpcy5zZXF1ZW5jZVR4dC5zZXRUZXh0KGAke3RoaXMubGFzdE11bHRpcGxlfSBcdTIxOTIgJHt0aGlzLmV4cGVjdGVkTmV4dH1gKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zZXF1ZW5jZVR4dC5zZXRUZXh0KGBBbnkgXHUwMEQ3JHt0aGlzLmludGVydmFsfWApO1xuICAgIH1cblxuICAgIGNvbnN0IGJvb3N0VGllciA9IHRoaXMuZ2V0RWZmZWN0aXZlQm9vc3RUaWVyKCk7XG4gICAgdGhpcy5jaGFpblR4dC5zZXRUZXh0KFxuICAgICAgdGhpcy5jaGFpbiA+PSAzID8gYENoYWluIFx1MDBENyR7dGhpcy5jaGFpbn0gXHUyNzI4YCA6IGBDaGFpbiBcdTAwRDcke3RoaXMuY2hhaW59YFxuICAgICk7XG4gICAgY29uc3QgZmlsbFJhdGlvID0gdGhpcy5idWJibGVTbG93VGltZXIgPiAwID8gMC4wOCA6IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuY2hhaW4gLyA0LCAwLCAxKTtcbiAgICB0aGlzLmJvb3N0QmFyRmlsbC53aWR0aCA9IE1hdGgubWF4KDQsIDE2NiAqIGZpbGxSYXRpbyk7XG4gICAgdGhpcy5ib29zdEJhckZpbGwuc2V0RmlsbFN0eWxlKFxuICAgICAgdGhpcy5idWJibGVTbG93VGltZXIgPiAwXG4gICAgICAgID8gMHg3NmM3ZmZcbiAgICAgICAgOiBib29zdFRpZXIgPj0gM1xuICAgICAgICA/IDB4ZmZlOTY2XG4gICAgICAgIDogYm9vc3RUaWVyID49IDFcbiAgICAgICAgPyAweDYyZjI5YlxuICAgICAgICA6IDB4M2ViODg5XG4gICAgKTtcblxuICAgIGlmICh0aGlzLmJ1YmJsZVNsb3dUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuYnViYmxlU3RhdHVzVHh0LnNldFRleHQoJ0J1YmJsZSBTbG93IScpO1xuICAgICAgdGhpcy5idWJibGVTdGF0dXNUeHQuc2V0Q29sb3IoJyM5Y2UwZmYnKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMuY2hhaW4gPj0gMykge1xuICAgICAgdGhpcy5idWJibGVTdGF0dXNUeHQuc2V0VGV4dCgnRmlyZWZsaWVzIEFjdGl2ZSEnKTtcbiAgICAgIHRoaXMuYnViYmxlU3RhdHVzVHh0LnNldENvbG9yKCcjZmZlOTdkJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnViYmxlU3RhdHVzVHh0LnNldFRleHQodGhpcy5pc1RvdWNoRGV2aWNlID8gJ1RhcCBcdTAwRDcyL1x1MDBENzUvXHUwMEQ3MTAnIDogJ0tleXMgMS8yLzMnKTtcbiAgICAgIHRoaXMuYnViYmxlU3RhdHVzVHh0LnNldENvbG9yKCcjOWFkNGM4Jyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRFZmZlY3RpdmVCb29zdFRpZXIoKTogbnVtYmVyIHtcbiAgICBpZiAodGhpcy5idWJibGVTbG93VGltZXIgPiAwKSByZXR1cm4gMDtcbiAgICByZXR1cm4gTWF0aC5taW4oMywgTWF0aC5tYXgoMCwgdGhpcy5jaGFpbiAtIDEpKTtcbiAgfVxuXG4gIHByaXZhdGUgcGxheUZyb2dBbmltKG5hbWU6IHN0cmluZywgZm9yY2UgPSBmYWxzZSk6IHZvaWQge1xuICAgIGlmICghZm9yY2UgJiYgdGhpcy5jdXJyZW50QW5pbSA9PT0gbmFtZSkgcmV0dXJuO1xuICAgIHRoaXMuY3VycmVudEFuaW0gPSBuYW1lO1xuXG4gICAgY29uc3QgbWV0YSA9IHRoaXMuYW5pbU1ldGFzW25hbWVdO1xuICAgIGlmICh0aGlzLmhhc1ZpZGVvQW5pbXMgJiYgdGhpcy5hbmltcy5leGlzdHMobmFtZSkpIHtcbiAgICAgIHRoaXMuZnJvZy5zZXRPcmlnaW4obWV0YS5vcmlnaW5bMF0sIG1ldGEub3JpZ2luWzFdKTtcbiAgICAgIHRoaXMuZnJvZy5zZXRTY2FsZSgxKTtcbiAgICAgIHRoaXMuZnJvZy5wbGF5KG5hbWUsIHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZyb2cuc2V0T3JpZ2luKDAuNSwgMC45NSk7XG4gICAgICB0aGlzLmZyb2cuc2V0U2NhbGUoMSk7XG4gICAgfVxuICAgIHRoaXMuZnJvZy5zZXRGbGlwWCghdGhpcy5mcm9nRmFjaW5nUmlnaHQpO1xuICB9XG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhIC8gMTAwMCwgMC4wNSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGltZUFjYyArPSBkdDtcblxuICAgIC8vIEtleWJvYXJkIHF1aWNrLXN0YXJ0IG9uIHRpdGxlIC8gcmVzdGFydCBvbiBnYW1lb3ZlciAvIG5leHQgb24gc3RhZ2VjbGVhclxuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgPT09ICd0aXRsZScpIHtcbiAgICAgIGlmIChcbiAgICAgICAgKHRoaXMua2V5U3BhY2UgJiYgUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5U3BhY2UpKSB8fFxuICAgICAgICAodGhpcy5rZXlFbnRlciAmJiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlFbnRlcikpXG4gICAgICApIHtcbiAgICAgICAgcG9uZEF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIHRoaXMuc3RhcnRHYW1lcGxheSgpO1xuICAgICAgfVxuICAgICAgdGhpcy51cGRhdGVBbWJpZW50V2F0ZXJBbmRGaXJlZmxpZXMoZHQpO1xuICAgICAgdGhpcy51cGRhdGVQYWRzKGR0KTtcbiAgICAgIHRoaXMudXBkYXRlQmxvc3NvbXNBbmRCdWJibGVzKGR0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMudXBkYXRlQW1iaWVudFdhdGVyQW5kRmlyZWZsaWVzKGR0KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBSZWFkIGtleWJvYXJkICsgdG91Y2ggKyBnYW1lcGFkIGlucHV0c1xuICAgIGxldCBtb3ZlRGlyID0gMDtcbiAgICBpZiAodGhpcy5jdXJzb3JzPy5sZWZ0LmlzRG93biB8fCB0aGlzLmtleUE/LmlzRG93biB8fCB0aGlzLnRvdWNoTGVmdCkgbW92ZURpciAtPSAxO1xuICAgIGlmICh0aGlzLmN1cnNvcnM/LnJpZ2h0LmlzRG93biB8fCB0aGlzLmtleUQ/LmlzRG93biB8fCB0aGlzLnRvdWNoUmlnaHQpIG1vdmVEaXIgKz0gMTtcblxuICAgIGxldCBqdW1wSnVzdFByZXNzZWQgPVxuICAgICAgKHRoaXMuY3Vyc29ycyAmJiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5jdXJzb3JzLnVwKSkgfHxcbiAgICAgICh0aGlzLmtleVcgJiYgUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5VykpIHx8XG4gICAgICAodGhpcy5rZXlTcGFjZSAmJiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlTcGFjZSkpIHx8XG4gICAgICB0aGlzLnRvdWNoSnVtcEp1c3RQcmVzc2VkO1xuICAgIHRoaXMudG91Y2hKdW1wSnVzdFByZXNzZWQgPSBmYWxzZTtcblxuICAgIGxldCBqdW1wSGVsZCA9XG4gICAgICBCb29sZWFuKHRoaXMuY3Vyc29ycz8udXAuaXNEb3duIHx8IHRoaXMua2V5Vz8uaXNEb3duIHx8IHRoaXMua2V5U3BhY2U/LmlzRG93biB8fCB0aGlzLnRvdWNoSnVtcEhlbGQpO1xuXG4gICAgLy8gSGFyZHdhcmUgR2FtZXBhZCBzdXBwb3J0XG4gICAgY29uc3QgZ3AgPSB0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk/LlswXSA6IG51bGw7XG4gICAgaWYgKGdwKSB7XG4gICAgICBjb25zdCBheGlzWCA9IGdwLmF4ZXNbMF0gPz8gMDtcbiAgICAgIGlmIChheGlzWCA8IC0wLjI1IHx8IGdwLmJ1dHRvbnNbMTRdPy5wcmVzc2VkKSBtb3ZlRGlyID0gLTE7XG4gICAgICBlbHNlIGlmIChheGlzWCA+IDAuMjUgfHwgZ3AuYnV0dG9uc1sxNV0/LnByZXNzZWQpIG1vdmVEaXIgPSAxO1xuICAgICAgY29uc3QgZ3BKdW1wID0gQm9vbGVhbihncC5idXR0b25zWzBdPy5wcmVzc2VkIHx8IGdwLmJ1dHRvbnNbMV0/LnByZXNzZWQpO1xuICAgICAgaWYgKGdwSnVtcCAmJiAhdGhpcy5wcmV2R2FtZXBhZEp1bXApIGp1bXBKdXN0UHJlc3NlZCA9IHRydWU7XG4gICAgICBpZiAoZ3BKdW1wKSBqdW1wSGVsZCA9IHRydWU7XG4gICAgICB0aGlzLnByZXZHYW1lcGFkSnVtcCA9IGdwSnVtcDtcblxuICAgICAgY29uc3QgZ3BMQiA9IEJvb2xlYW4oZ3AuYnV0dG9uc1s0XT8ucHJlc3NlZCk7XG4gICAgICBjb25zdCBncFJCID0gQm9vbGVhbihncC5idXR0b25zWzVdPy5wcmVzc2VkKTtcbiAgICAgIGlmIChncExCICYmICF0aGlzLnByZXZHYW1lcGFkTEIpIHRoaXMuY3ljbGVJbnRlcnZhbCgtMSk7XG4gICAgICBpZiAoZ3BSQiAmJiAhdGhpcy5wcmV2R2FtZXBhZFJCKSB0aGlzLmN5Y2xlSW50ZXJ2YWwoMSk7XG4gICAgICB0aGlzLnByZXZHYW1lcGFkTEIgPSBncExCO1xuICAgICAgdGhpcy5wcmV2R2FtZXBhZFJCID0gZ3BSQjtcbiAgICB9XG5cbiAgICAvLyBUaW1lcnNcbiAgICBpZiAodGhpcy5idWJibGVTbG93VGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmJ1YmJsZVNsb3dUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuYnViYmxlU2xvd1RpbWVyIC0gZHQpO1xuICAgICAgaWYgKHRoaXMuYnViYmxlU2xvd1RpbWVyID09PSAwKSB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuaW52aW5jaWJsZVRpbWVyID4gMCkge1xuICAgICAgdGhpcy5pbnZpbmNpYmxlVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmludmluY2libGVUaW1lciAtIGR0KTtcbiAgICB9XG4gICAgaWYgKHRoaXMuYW5pbUxvY2tUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuYW5pbUxvY2tUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuYW5pbUxvY2tUaW1lciAtIGR0KTtcbiAgICB9XG5cbiAgICAvLyBTcGVlZCAmIGp1bXAgc2NhbGluZyBmcm9tIGNoYWluIHN0cmVha1xuICAgIGNvbnN0IGJvb3N0VGllciA9IHRoaXMuZ2V0RWZmZWN0aXZlQm9vc3RUaWVyKCk7XG4gICAgY29uc3QgbWF4U3BlZWQgPSBCQVNFX1NQRUVEICogKDEgKyBib29zdFRpZXIgKiAwLjE0KTtcbiAgICBjb25zdCBqdW1wVmVsID1cbiAgICAgIHRoaXMuYnViYmxlU2xvd1RpbWVyID4gMFxuICAgICAgICA/IEJBU0VfSlVNUCAqIDAuODRcbiAgICAgICAgOiBCQVNFX0pVTVAgKiAoMSArIGJvb3N0VGllciAqIDAuMDY1KTtcblxuICAgIC8vIEhvcml6b250YWwgYWNjZWxlcmF0aW9uXG4gICAgY29uc3QgYWNjZWwgPSB0aGlzLm9uR3JvdW5kID8gMTkwMCA6IDEyNTA7XG4gICAgY29uc3QgdGFyZ2V0VnggPSBtb3ZlRGlyICogbWF4U3BlZWQ7XG4gICAgaWYgKG1vdmVEaXIgIT09IDApIHtcbiAgICAgIHRoaXMuZnJvZ0ZhY2luZ1JpZ2h0ID0gbW92ZURpciA+IDA7XG4gICAgICB0aGlzLmZyb2dWeCA9IFBoYXNlci5NYXRoLkxpbmVhcih0aGlzLmZyb2dWeCwgdGFyZ2V0VngsIE1hdGgubWluKDEsIChhY2NlbCAqIGR0KSAvIG1heFNwZWVkKSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGZyaWN0aW9uID0gdGhpcy5vbkdyb3VuZCA/IDAuMDAwNCA6IDAuMDg7XG4gICAgICB0aGlzLmZyb2dWeCAqPSBNYXRoLnBvdyhmcmljdGlvbiwgZHQpO1xuICAgICAgaWYgKE1hdGguYWJzKHRoaXMuZnJvZ1Z4KSA8IDYpIHRoaXMuZnJvZ1Z4ID0gMDtcbiAgICB9XG5cbiAgICAvLyBDdXJyZW50IHJpcHBsZSBob3Jpem9udGFsIHB1c2hcbiAgICBmb3IgKGNvbnN0IGN1ciBvZiB0aGlzLnN0YWdlLmN1cnJlbnRzKSB7XG4gICAgICBpZiAoXG4gICAgICAgIHRoaXMuZnJvZ1ggPj0gY3VyLnggJiZcbiAgICAgICAgdGhpcy5mcm9nWCA8PSBjdXIueCArIGN1ci53aWR0aCAmJlxuICAgICAgICB0aGlzLmZyb2dZID49IFdBVEVSX1kgLSAxMjBcbiAgICAgICkge1xuICAgICAgICB0aGlzLmZyb2dWeCArPSBjdXIuZm9yY2VYICogZHQgKiAyLjY7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ295b3RlIHRpbWUgJiBqdW1wIGJ1ZmZlcmluZ1xuICAgIGlmICh0aGlzLm9uR3JvdW5kKSB7XG4gICAgICB0aGlzLmNveW90ZVRpbWVyID0gMC4xMTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5jb3lvdGVUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuY295b3RlVGltZXIgLSBkdCk7XG4gICAgfVxuICAgIGlmIChqdW1wSnVzdFByZXNzZWQpIHtcbiAgICAgIHRoaXMuanVtcEJ1ZmZlclRpbWVyID0gMC4xMztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5qdW1wQnVmZmVyVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmp1bXBCdWZmZXJUaW1lciAtIGR0KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5qdW1wQnVmZmVyVGltZXIgPiAwICYmIHRoaXMuY295b3RlVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmZyb2dWeSA9IGp1bXBWZWw7XG4gICAgICB0aGlzLm9uR3JvdW5kID0gZmFsc2U7XG4gICAgICB0aGlzLnN0YW5kaW5nUGFkID0gbnVsbDtcbiAgICAgIHRoaXMuY295b3RlVGltZXIgPSAwO1xuICAgICAgdGhpcy5qdW1wQnVmZmVyVGltZXIgPSAwO1xuICAgICAgcG9uZEF1ZGlvLnBsYXlIb3AoYm9vc3RUaWVyKTtcbiAgICAgIHRoaXMuc3Bhd25SaXBwbGUodGhpcy5mcm9nWCwgdGhpcy5mcm9nWSArIDYsIDQ4LCAweDljZjJlNik7XG4gICAgICB0aGlzLnBsYXlGcm9nQW5pbSgnZnJvZ19qdW1wJywgdHJ1ZSk7XG4gICAgICB0aGlzLmFuaW1Mb2NrVGltZXIgPSAwLjI1O1xuICAgIH1cblxuICAgIC8vIFZhcmlhYmxlIGp1bXAgaGVpZ2h0IHdoZW4gcmVsZWFzaW5nIGp1bXAgZWFybHlcbiAgICBpZiAoIWp1bXBIZWxkICYmIHRoaXMuZnJvZ1Z5IDwgLTI0MCkge1xuICAgICAgdGhpcy5mcm9nVnkgKj0gMC45O1xuICAgIH1cblxuICAgIC8vIEFwcGx5IGdyYXZpdHlcbiAgICBjb25zdCBwcmV2WSA9IHRoaXMuZnJvZ1k7XG4gICAgdGhpcy5mcm9nVnkgPSBNYXRoLm1pbig5MjAsIHRoaXMuZnJvZ1Z5ICsgR1JBVklUWV9ZICogZHQpO1xuICAgIHRoaXMuZnJvZ1ggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmZyb2dYICsgdGhpcy5mcm9nVnggKiBkdCwgNDAsIHRoaXMuc3RhZ2Uud29ybGRXaWR0aCAtIDQwKTtcbiAgICB0aGlzLmZyb2dZICs9IHRoaXMuZnJvZ1Z5ICogZHQ7XG5cbiAgICAvLyBVcGRhdGUgcGFkcyBiZWZvcmUgbGFuZGluZyByZXNvbHV0aW9uXG4gICAgdGhpcy51cGRhdGVQYWRzKGR0KTtcblxuICAgIC8vIE9uZS13YXkgbGlseSBwYWQgbGFuZGluZyAmIHN0YW5kaW5nIHN1cHBvcnRcbiAgICB0aGlzLnJlc29sdmVQYWRDb2xsaXNpb25zKHByZXZZKTtcblxuICAgIC8vIENoZWNrIHdhdGVyIHNwbGFzaCBmYWxsXG4gICAgaWYgKHRoaXMuZnJvZ1kgPiBXQVRFUl9ZICsgNDYpIHtcbiAgICAgIHRoaXMuaGFuZGxlV2F0ZXJGYWxsKCk7XG4gICAgfVxuXG4gICAgLy8gQ2hlY2sgYmxvc3NvbXMgJiBidWJibGUgdHJhcHNcbiAgICB0aGlzLnVwZGF0ZUJsb3Nzb21zQW5kQnViYmxlcyhkdCk7XG5cbiAgICAvLyBVcGRhdGUgZnJvZyBzcHJpdGUgcG9zaXRpb24gJiBhbmltYXRpb25cbiAgICB0aGlzLmZyb2cuc2V0UG9zaXRpb24odGhpcy5mcm9nWCwgdGhpcy5mcm9nWSk7XG4gICAgdGhpcy5mcm9nLnNldEZsaXBYKCF0aGlzLmZyb2dGYWNpbmdSaWdodCk7XG5cbiAgICBpZiAodGhpcy5hbmltTG9ja1RpbWVyIDw9IDApIHtcbiAgICAgIGlmICghdGhpcy5vbkdyb3VuZCkge1xuICAgICAgICB0aGlzLnBsYXlGcm9nQW5pbSgnZnJvZ19qdW1wJyk7XG4gICAgICB9IGVsc2UgaWYgKE1hdGguYWJzKHRoaXMuZnJvZ1Z4KSA+IDI4KSB7XG4gICAgICAgIHRoaXMucGxheUZyb2dBbmltKCdmcm9nX2hvcCcpO1xuICAgICAgICAvLyBNYXRjaCBnYWl0IHNwZWVkIGNsZWFubHlcbiAgICAgICAgY29uc3QgaG9wTWV0YSA9IHRoaXMuYW5pbU1ldGFzWydmcm9nX2hvcCddO1xuICAgICAgICBjb25zdCBjeWNsZVNlYyA9IGhvcE1ldGE/LmN5Y2xlU2Vjb25kcyA/PyAwLjU7XG4gICAgICAgIGNvbnN0IHN0cmlkZSA9IGhvcE1ldGE/LnN0cmlkZUhlaWdodHMgPz8gMS40O1xuICAgICAgICBjb25zdCByYXRlID0gUGhhc2VyLk1hdGguQ2xhbXAoKE1hdGguYWJzKHRoaXMuZnJvZ1Z4KSAqIGN5Y2xlU2VjKSAvIChzdHJpZGUgKiA3OCksIDAuNywgMS44NSk7XG4gICAgICAgIHRoaXMuZnJvZy5hbmltcy50aW1lU2NhbGUgPSByYXRlO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5wbGF5RnJvZ0FuaW0oJ2Zyb2dfaWRsZScpO1xuICAgICAgICB0aGlzLmZyb2cuYW5pbXMudGltZVNjYWxlID0gMTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTcGVlZC1jaGFpbiBnbG93aW5nIGVtZXJhbGQgc3BhcmtsZSB0cmFpbFxuICAgIGlmIChib29zdFRpZXIgPj0gMiAmJiAoTWF0aC5hYnModGhpcy5mcm9nVngpID4gMTUwIHx8ICF0aGlzLm9uR3JvdW5kKSkge1xuICAgICAgdGhpcy50cmFpbFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMudHJhaWxUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMudHJhaWxUaW1lciA9IDAuMDY7XG4gICAgICAgIGNvbnN0IHAgPSB0aGlzLmFkZFxuICAgICAgICAgIC5jaXJjbGUodGhpcy5mcm9nWCwgdGhpcy5mcm9nWSAtIDI0LCA0LjUsIGJvb3N0VGllciA+PSAzID8gMHhmZmU5NjYgOiAweDYyZjI5YiwgMC44NSlcbiAgICAgICAgICAuc2V0RGVwdGgoMTgpO1xuICAgICAgICB0aGlzLndvcmxkTGF5ZXIuYWRkKHApO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgIHRhcmdldHM6IHAsXG4gICAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgICAgc2NhbGU6IDAuMixcbiAgICAgICAgICB5OiBwLnkgKyAxMCxcbiAgICAgICAgICBkdXJhdGlvbjogMjgwLFxuICAgICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHAuZGVzdHJveSgpLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBbWJpZW50IHdhdGVyIHNoaW1tZXIgJiBmaXJlZmxpZXNcbiAgICB0aGlzLnVwZGF0ZUFtYmllbnRXYXRlckFuZEZpcmVmbGllcyhkdCk7XG4gIH1cblxuICBwcml2YXRlIHJlc29sdmVQYWRDb2xsaXNpb25zKHByZXZZOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsZXQgbGFuZGVkUGFkOiBQYWRFbnRpdHkgfCBudWxsID0gbnVsbDtcbiAgICBjb25zdCBoYWxmQm9keSA9IEZST0dfQk9EWV9XICogMC40MjtcblxuICAgIGlmICh0aGlzLmZyb2dWeSA+PSAwKSB7XG4gICAgICBmb3IgKGNvbnN0IHBhZCBvZiB0aGlzLnBhZHMpIHtcbiAgICAgICAgaWYgKHBhZC5zdGF0ZSA9PT0gJ3N1Ym1lcmdlZCcpIGNvbnRpbnVlO1xuICAgICAgICBpZiAocGFkLmRlZi5raW5kID09PSAnYm9udXMnICYmICFwYWQuYm9udXNBY3RpdmUpIGNvbnRpbnVlO1xuXG4gICAgICAgIGNvbnN0IHBhZFRvcCA9IHBhZC5jdXJyZW50WSAtIDQ7XG4gICAgICAgIGNvbnN0IGhhbGZQYWQgPSBwYWQud2lkdGggKiAwLjU7XG4gICAgICAgIGNvbnN0IHdpdGhpblggPSB0aGlzLmZyb2dYICsgaGFsZkJvZHkgPj0gcGFkLmRlZi54IC0gaGFsZlBhZCAmJiB0aGlzLmZyb2dYIC0gaGFsZkJvZHkgPD0gcGFkLmRlZi54ICsgaGFsZlBhZDtcbiAgICAgICAgY29uc3QgY3Jvc3NlZFRvcCA9IHByZXZZIDw9IHBhZFRvcCArIDE4ICYmIHRoaXMuZnJvZ1kgPj0gcGFkVG9wIC0gNDtcblxuICAgICAgICBpZiAod2l0aGluWCAmJiBjcm9zc2VkVG9wKSB7XG4gICAgICAgICAgbGFuZGVkUGFkID0gcGFkO1xuICAgICAgICAgIGJyZWFrO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKGxhbmRlZFBhZCkge1xuICAgICAgY29uc3Qgd2FzQWlyYm9ybmUgPSAhdGhpcy5vbkdyb3VuZCB8fCB0aGlzLnN0YW5kaW5nUGFkICE9PSBsYW5kZWRQYWQ7XG4gICAgICB0aGlzLmZyb2dZID0gbGFuZGVkUGFkLmN1cnJlbnRZIC0gNDtcbiAgICAgIHRoaXMuZnJvZ1Z5ID0gMDtcbiAgICAgIHRoaXMub25Hcm91bmQgPSB0cnVlO1xuICAgICAgdGhpcy5zdGFuZGluZ1BhZCA9IGxhbmRlZFBhZDtcblxuICAgICAgaWYgKHdhc0FpcmJvcm5lKSB7XG4gICAgICAgIHRoaXMub25QYWRMYW5kZWQobGFuZGVkUGFkKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgLy8gQ2hlY2sgaWYgc3RpbGwgc3RhbmRpbmcgb24gY3VycmVudCBwYWRcbiAgICAgIGlmICh0aGlzLm9uR3JvdW5kICYmIHRoaXMuc3RhbmRpbmdQYWQpIHtcbiAgICAgICAgY29uc3QgcGFkID0gdGhpcy5zdGFuZGluZ1BhZDtcbiAgICAgICAgY29uc3QgaGFsZlBhZCA9IHBhZC53aWR0aCAqIDAuNTtcbiAgICAgICAgY29uc3Qgc3RpbGxPblggPVxuICAgICAgICAgIHRoaXMuZnJvZ1ggKyBoYWxmQm9keSA+PSBwYWQuZGVmLnggLSBoYWxmUGFkICYmXG4gICAgICAgICAgdGhpcy5mcm9nWCAtIGhhbGZCb2R5IDw9IHBhZC5kZWYueCArIGhhbGZQYWQ7XG4gICAgICAgIGlmICghc3RpbGxPblggfHwgcGFkLnN0YXRlID09PSAnc3VibWVyZ2VkJyB8fCAocGFkLmRlZi5raW5kID09PSAnYm9udXMnICYmICFwYWQuYm9udXNBY3RpdmUpKSB7XG4gICAgICAgICAgdGhpcy5vbkdyb3VuZCA9IGZhbHNlO1xuICAgICAgICAgIHRoaXMuc3RhbmRpbmdQYWQgPSBudWxsO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuZnJvZ1kgPSBwYWQuY3VycmVudFkgLSA0O1xuICAgICAgICAgIHRoaXMuZnJvZ1Z5ID0gMDtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgb25QYWRMYW5kZWQocGFkOiBQYWRFbnRpdHkpOiB2b2lkIHtcbiAgICAvLyBHb2FsIHBhZCFcbiAgICBpZiAocGFkLmRlZi5raW5kID09PSAnZ29hbCcpIHtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTUwICsgdGhpcy5jaGFpbiAqIDIwO1xuICAgICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgICB0aGlzLnNwYXduUmlwcGxlKHBhZC5kZWYueCwgcGFkLmN1cnJlbnRZICsgMTIsIDExMCwgMHhmZmU5N2QpO1xuICAgICAgdGhpcy5zaG93U3RhZ2VDbGVhck92ZXJsYXkoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCB2YWwgPSBwYWQuZGVmLnZhbHVlO1xuICAgIGlmICh2YWwgPT09IG51bGwpIHJldHVybjtcblxuICAgIGNvbnN0IGlzTXVsdGlwbGUgPSB2YWwgJSB0aGlzLmludGVydmFsID09PSAwO1xuICAgIGlmICghaXNNdWx0aXBsZSkge1xuICAgICAgLy8gT2ZmLXNlcXVlbmNlISBQYWQgd29iYmxlcyBhbmQgc2lua3MgaW50byB0aGUgcG9uZCFcbiAgICAgIHBhZC5zdGF0ZSA9ICdzaW5raW5nJztcbiAgICAgIHBhZC5zaW5rVGltZXIgPSAwO1xuICAgICAgdGhpcy5jaGFpbiA9IDA7XG4gICAgICB0aGlzLmxhc3RNdWx0aXBsZSA9IG51bGw7XG4gICAgICB0aGlzLmV4cGVjdGVkTmV4dCA9IG51bGw7XG4gICAgICBwb25kQXVkaW8ucGxheVNpbmtXYXJuKCk7XG4gICAgICB0aGlzLnBsYXlGcm9nQW5pbSgnZnJvZ19odXJ0JywgdHJ1ZSk7XG4gICAgICB0aGlzLmFuaW1Mb2NrVGltZXIgPSAwLjM1O1xuICAgICAgcGFkLnNwcml0ZS5zZXRUaW50KDB4ZmY5Yzg0KTtcbiAgICAgIHRoaXMuc3Bhd25SaXBwbGUocGFkLmRlZi54LCBwYWQuY3VycmVudFkgKyAxMCwgNzIsIDB4ZmY4ZTcyKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQocGFkLmRlZi54LCBwYWQuY3VycmVudFkgLSA1NiwgYE5vdCBcdTAwRDcke3RoaXMuaW50ZXJ2YWx9IWAsICcjZmY5Yzg0Jyk7XG4gICAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBWYWxpZCBtdWx0aXBsZSEgU3VwcG9ydCBmcm9nLCBzcHJpbmcgYm91bmNlLCB1cGRhdGUgY2hlY2twb2ludCAmIGNoYWluIVxuICAgIHRoaXMuY2hlY2twb2ludFggPSBwYWQuZGVmLng7XG4gICAgdGhpcy5jaGVja3BvaW50WSA9IHBhZC5iYXNlWSAtIDY7XG4gICAgdGhpcy5jaGVja3BvaW50VmFsID0gdmFsO1xuXG4gICAgLy8gR2VudGxlIGRpcCB0d2VlbiBvbiBsYW5kaW5nXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHBhZC5zcHJpdGUsXG4gICAgICB5OiA3LFxuICAgICAgZHVyYXRpb246IDkwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIGVhc2U6ICdTaW5lLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMubGFzdE11bHRpcGxlID09PSB2YWwgJiYgcGFkLnZpc2l0ZWQpIHtcbiAgICAgIC8vIFJlc3Rpbmcgb24gdGhlIHNhbWUgcGFkXG4gICAgICB0aGlzLnNwYXduUmlwcGxlKHBhZC5kZWYueCwgcGFkLmN1cnJlbnRZICsgMTAsIDQ0LCAweDljZjJlNik7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgcGFkLnZpc2l0ZWQgPSB0cnVlO1xuXG4gICAgaWYgKHRoaXMuZXhwZWN0ZWROZXh0ICE9PSBudWxsICYmIHZhbCA9PT0gdGhpcy5leHBlY3RlZE5leHQpIHtcbiAgICAgIC8vIENvbnNlY3V0aXZlIHRydWUgbXVsdGlwbGUhIEV4dGVuZCBjaGFpbiFcbiAgICAgIHRoaXMuY2hhaW4gKz0gMTtcbiAgICAgIHRoaXMubWF4Q2hhaW4gPSBNYXRoLm1heCh0aGlzLm1heENoYWluLCB0aGlzLmNoYWluKTtcbiAgICAgIHRoaXMubGFzdE11bHRpcGxlID0gdmFsO1xuICAgICAgdGhpcy5leHBlY3RlZE5leHQgPSB2YWwgKyB0aGlzLmludGVydmFsO1xuICAgICAgY29uc3QgcHRzID0gMjUgKiB0aGlzLmNoYWluO1xuICAgICAgdGhpcy5zY29yZSArPSBwdHM7XG4gICAgICBwb25kQXVkaW8ucGxheUNvcnJlY3QodGhpcy5jaGFpbik7XG4gICAgICB0aGlzLnNwYXduUmlwcGxlKHBhZC5kZWYueCwgcGFkLmN1cnJlbnRZICsgMTAsIDc2LCB0aGlzLmNoYWluID49IDMgPyAweGZmZTk3ZCA6IDB4NjJmMjliKTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgIHBhZC5kZWYueCxcbiAgICAgICAgcGFkLmN1cnJlbnRZIC0gNTgsXG4gICAgICAgIHRoaXMuY2hhaW4gPj0gMiA/IGBDSEFJTiBcdTAwRDcke3RoaXMuY2hhaW59ISArJHtwdHN9YCA6IGArJHtwdHN9YCxcbiAgICAgICAgdGhpcy5jaGFpbiA+PSAzID8gJyNmZmU5N2QnIDogJyM4Y2ZmYjgnXG4gICAgICApO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBWYWxpZCBzdGFydGluZyBtdWx0aXBsZSAob3Igc2tpcHBlZCB0byBhbm90aGVyIG11bHRpcGxlIG9mIGFjdGl2ZSBpbnRlcnZhbClcbiAgICAgIHRoaXMuY2hhaW4gPSAxO1xuICAgICAgdGhpcy5tYXhDaGFpbiA9IE1hdGgubWF4KHRoaXMubWF4Q2hhaW4sIDEpO1xuICAgICAgdGhpcy5sYXN0TXVsdGlwbGUgPSB2YWw7XG4gICAgICB0aGlzLmV4cGVjdGVkTmV4dCA9IHZhbCArIHRoaXMuaW50ZXJ2YWw7XG4gICAgICB0aGlzLnNjb3JlICs9IDIwO1xuICAgICAgcG9uZEF1ZGlvLnBsYXlDb3JyZWN0KDEpO1xuICAgICAgdGhpcy5zcGF3blJpcHBsZShwYWQuZGVmLngsIHBhZC5jdXJyZW50WSArIDEwLCA1OCwgMHg3ZWY1YzQpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dChwYWQuZGVmLngsIHBhZC5jdXJyZW50WSAtIDU0LCBgJHt2YWx9ISBOZXh0OiAke3ZhbCArIHRoaXMuaW50ZXJ2YWx9YCwgJyNjMmZmZTAnKTtcbiAgICB9XG5cbiAgICAvLyBIaWdobGlnaHQgY2hlY2twb2ludCBoaW50IGlmIHByZXNlbnRcbiAgICBpZiAocGFkLmRlZi5oaW50SW50ZXJ2YWwgJiYgcGFkLmRlZi5oaW50SW50ZXJ2YWwgIT09IHRoaXMuaW50ZXJ2YWwpIHtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQoXG4gICAgICAgIHBhZC5kZWYueCxcbiAgICAgICAgcGFkLmN1cnJlbnRZIC0gOTIsXG4gICAgICAgIGBTd2l0Y2ggdG8gXHUwMEQ3JHtwYWQuZGVmLmhpbnRJbnRlcnZhbH0gYWhlYWQhYCxcbiAgICAgICAgJyNmZmYyYTYnXG4gICAgICApO1xuICAgIH1cblxuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVXYXRlckZhbGwoKTogdm9pZCB7XG4gICAgcG9uZEF1ZGlvLnBsYXlTcGxhc2goKTtcbiAgICB0aGlzLnNwYXduUmlwcGxlKHRoaXMuZnJvZ1gsIFdBVEVSX1kgKyA2LCA5NiwgMHhhOGY0ZmYpO1xuICAgIHRoaXMuY2hhaW4gPSAwO1xuICAgIHRoaXMubGl2ZXMgLT0gMTtcbiAgICB0aGlzLmJ1YmJsZVNsb3dUaW1lciA9IDA7XG5cbiAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICAgIHRoaXMuc2hvd0dhbWVPdmVyT3ZlcmxheSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIFJlc3Bhd24gb24gbGFzdCBzYWZlIGxpbHkgcGFkXG4gICAgdGhpcy5mcm9nWCA9IHRoaXMuY2hlY2twb2ludFg7XG4gICAgdGhpcy5mcm9nWSA9IHRoaXMuY2hlY2twb2ludFkgLSAyNDtcbiAgICB0aGlzLmZyb2dWeCA9IDA7XG4gICAgdGhpcy5mcm9nVnkgPSAwO1xuICAgIHRoaXMub25Hcm91bmQgPSBmYWxzZTtcbiAgICB0aGlzLnN0YW5kaW5nUGFkID0gbnVsbDtcbiAgICB0aGlzLmludmluY2libGVUaW1lciA9IDEuMDtcbiAgICBpZiAodGhpcy5jaGVja3BvaW50VmFsICE9PSBudWxsICYmIHRoaXMuY2hlY2twb2ludFZhbCAlIHRoaXMuaW50ZXJ2YWwgPT09IDApIHtcbiAgICAgIHRoaXMubGFzdE11bHRpcGxlID0gdGhpcy5jaGVja3BvaW50VmFsO1xuICAgICAgdGhpcy5leHBlY3RlZE5leHQgPSB0aGlzLmNoZWNrcG9pbnRWYWwgKyB0aGlzLmludGVydmFsO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmxhc3RNdWx0aXBsZSA9IG51bGw7XG4gICAgICB0aGlzLmV4cGVjdGVkTmV4dCA9IG51bGw7XG4gICAgfVxuXG4gICAgLy8gUmVzdG9yZSBhbnkgc3Vua2VuIHBhZHMgc28gcGxheWVyIGlzIG5ldmVyIHRyYXBwZWRcbiAgICBmb3IgKGNvbnN0IHBhZCBvZiB0aGlzLnBhZHMpIHtcbiAgICAgIGlmIChwYWQuc3RhdGUgIT09ICdpZGxlJykge1xuICAgICAgICBwYWQuc3RhdGUgPSAnaWRsZSc7XG4gICAgICAgIHBhZC5zaW5rVGltZXIgPSAwO1xuICAgICAgICBwYWQubW9zc1N1Ym1lcmdlID0gMDtcbiAgICAgICAgcGFkLnNwcml0ZS5jbGVhclRpbnQoKTtcbiAgICAgICAgcGFkLmNvbnRhaW5lci5zZXRBbHBoYShwYWQuZGVmLmtpbmQgPT09ICdib251cycgJiYgIXBhZC5ib251c0FjdGl2ZSA/IDAuMjQgOiAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnBsYXlGcm9nQW5pbSgnZnJvZ19odXJ0JywgdHJ1ZSk7XG4gICAgdGhpcy5hbmltTG9ja1RpbWVyID0gMC40O1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1RleHQodGhpcy5mcm9nWCwgdGhpcy5mcm9nWSAtIDU2LCAnU3BsYXNoIScsICcjOWNlMGZmJyk7XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVBhZHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGZpcmVmbGllc0FjdGl2ZSA9IHRoaXMuY2hhaW4gPj0gMztcblxuICAgIGZvciAoY29uc3QgcGFkIG9mIHRoaXMucGFkcykge1xuICAgICAgcGFkLmJvYlBoYXNlICs9IGR0ICogMi4xO1xuICAgICAgY29uc3QgZ2VudGxlQm9iID0gTWF0aC5zaW4ocGFkLmJvYlBoYXNlKSAqIDMuMjtcblxuICAgICAgLy8gSGlkZGVuIGZpcmVmbHkgYm9udXMgcGFkIGlsbHVtaW5hdGlvblxuICAgICAgaWYgKHBhZC5kZWYua2luZCA9PT0gJ2JvbnVzJykge1xuICAgICAgICBpZiAoZmlyZWZsaWVzQWN0aXZlICYmICFwYWQuYm9udXNBY3RpdmUpIHtcbiAgICAgICAgICBwYWQuYm9udXNBY3RpdmUgPSB0cnVlO1xuICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICB0YXJnZXRzOiBwYWQuY29udGFpbmVyLFxuICAgICAgICAgICAgYWxwaGE6IDEsXG4gICAgICAgICAgICBkdXJhdGlvbjogMzIwLFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHRoaXMuc3Bhd25SaXBwbGUocGFkLmRlZi54LCBwYWQuYmFzZVksIDY0LCAweGZmZTk3ZCk7XG4gICAgICAgIH0gZWxzZSBpZiAoIWZpcmVmbGllc0FjdGl2ZSAmJiBwYWQuYm9udXNBY3RpdmUgJiYgdGhpcy5zdGFuZGluZ1BhZCAhPT0gcGFkKSB7XG4gICAgICAgICAgcGFkLmJvbnVzQWN0aXZlID0gZmFsc2U7XG4gICAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICAgIHRhcmdldHM6IHBhZC5jb250YWluZXIsXG4gICAgICAgICAgICBhbHBoYTogMC4yNCxcbiAgICAgICAgICAgIGR1cmF0aW9uOiA0MjAsXG4gICAgICAgICAgfSk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gT2ZmLXNlcXVlbmNlIHNpbmtpbmcgcGFkc1xuICAgICAgaWYgKHBhZC5zdGF0ZSA9PT0gJ3NpbmtpbmcnKSB7XG4gICAgICAgIHBhZC5zaW5rVGltZXIgKz0gZHQ7XG4gICAgICAgIGNvbnN0IHByb2dyZXNzID0gTWF0aC5taW4oMSwgcGFkLnNpbmtUaW1lciAvIDAuNjUpO1xuICAgICAgICBjb25zdCB3b2JibGVYID0gTWF0aC5zaW4ocGFkLnNpbmtUaW1lciAqIDQ0KSAqIDUgKiAoMSAtIHByb2dyZXNzICogMC40KTtcbiAgICAgICAgcGFkLmN1cnJlbnRZID0gcGFkLmJhc2VZICsgcHJvZ3Jlc3MgKiA3MjtcbiAgICAgICAgcGFkLmNvbnRhaW5lci5zZXRQb3NpdGlvbihwYWQuZGVmLnggKyB3b2JibGVYLCBwYWQuY3VycmVudFkpO1xuICAgICAgICBwYWQuY29udGFpbmVyLnNldEFscGhhKDEgLSBwcm9ncmVzcyAqIDAuODUpO1xuICAgICAgICBpZiAocGFkLnNpbmtUaW1lciA+PSAwLjY1KSB7XG4gICAgICAgICAgcGFkLnN0YXRlID0gJ3N1Ym1lcmdlZCc7XG4gICAgICAgICAgcGFkLnNpbmtUaW1lciA9IDA7XG4gICAgICAgICAgdGhpcy5zcGF3blJpcHBsZShwYWQuZGVmLngsIFdBVEVSX1kgKyA0LCA2NSwgMHg4ZGU4ZmYpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBpZiAocGFkLnN0YXRlID09PSAnc3VibWVyZ2VkJykge1xuICAgICAgICBwYWQuc2lua1RpbWVyICs9IGR0O1xuICAgICAgICBpZiAocGFkLnNpbmtUaW1lciA+PSAyLjgpIHtcbiAgICAgICAgICAvLyBSZXN1cmZhY2UgY2xlYW5seVxuICAgICAgICAgIHBhZC5zdGF0ZSA9ICdpZGxlJztcbiAgICAgICAgICBwYWQuc2lua1RpbWVyID0gMDtcbiAgICAgICAgICBwYWQuc3ByaXRlLmNsZWFyVGludCgpO1xuICAgICAgICAgIHBhZC5jb250YWluZXIuc2V0QWxwaGEoMSk7XG4gICAgICAgICAgcGFkLmN1cnJlbnRZID0gcGFkLmJhc2VZO1xuICAgICAgICAgIHBhZC5jb250YWluZXIuc2V0UG9zaXRpb24ocGFkLmRlZi54LCBwYWQuY3VycmVudFkpO1xuICAgICAgICB9XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICAvLyBTaW5raW5nIG1vc3MgcGFkIHNsb3dseSBzdWJtZXJnZXMgd2hpbGUgZnJvZyBzdGFuZHMgb24gaXRcbiAgICAgIGlmIChwYWQuZGVmLmtpbmQgPT09ICdtb3NzJykge1xuICAgICAgICBpZiAodGhpcy5zdGFuZGluZ1BhZCA9PT0gcGFkICYmIHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgcGFkLm1vc3NTdWJtZXJnZSArPSBkdCAqIDQ0O1xuICAgICAgICAgIGNvbnN0IHdvYmJsZSA9IE1hdGguc2luKHRoaXMudGltZUFjYyAqIDIyKSAqIDIuNTtcbiAgICAgICAgICBwYWQuY3VycmVudFkgPSBwYWQuYmFzZVkgKyBwYWQubW9zc1N1Ym1lcmdlO1xuICAgICAgICAgIHBhZC5jb250YWluZXIuc2V0UG9zaXRpb24ocGFkLmRlZi54ICsgd29iYmxlLCBwYWQuY3VycmVudFkpO1xuICAgICAgICAgIGlmIChwYWQubW9zc1N1Ym1lcmdlID4gNjQpIHtcbiAgICAgICAgICAgIHBhZC5zdGF0ZSA9ICdzdWJtZXJnZWQnO1xuICAgICAgICAgICAgcGFkLnNpbmtUaW1lciA9IDA7XG4gICAgICAgICAgICBwYWQubW9zc1N1Ym1lcmdlID0gMDtcbiAgICAgICAgICAgIHBhZC5jb250YWluZXIuc2V0QWxwaGEoMC4xNSk7XG4gICAgICAgICAgICB0aGlzLm9uR3JvdW5kID0gZmFsc2U7XG4gICAgICAgICAgICB0aGlzLnN0YW5kaW5nUGFkID0gbnVsbDtcbiAgICAgICAgICB9XG4gICAgICAgICAgY29udGludWU7XG4gICAgICAgIH0gZWxzZSBpZiAocGFkLm1vc3NTdWJtZXJnZSA+IDApIHtcbiAgICAgICAgICBwYWQubW9zc1N1Ym1lcmdlID0gTWF0aC5tYXgoMCwgcGFkLm1vc3NTdWJtZXJnZSAtIGR0ICogMzYpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIHBhZC5jdXJyZW50WSA9IHBhZC5iYXNlWSArIGdlbnRsZUJvYiArIHBhZC5tb3NzU3VibWVyZ2U7XG4gICAgICBwYWQuY29udGFpbmVyLnNldFBvc2l0aW9uKHBhZC5kZWYueCwgcGFkLmN1cnJlbnRZKTtcblxuICAgICAgLy8gSGlnaGxpZ2h0IGV4cGVjdGVkIG5leHQgbXVsdGlwbGUgc3VidGx5IHdpdGggYSBnb2xkZW4gZ2xvdyByaW5nXG4gICAgICBpZiAoXG4gICAgICAgIHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnICYmXG4gICAgICAgIHBhZC5kZWYudmFsdWUgIT09IG51bGwgJiZcbiAgICAgICAgdGhpcy5leHBlY3RlZE5leHQgIT09IG51bGwgJiZcbiAgICAgICAgcGFkLmRlZi52YWx1ZSA9PT0gdGhpcy5leHBlY3RlZE5leHQgJiZcbiAgICAgICAgcGFkLmJvbnVzQWN0aXZlXG4gICAgICApIHtcbiAgICAgICAgcGFkLmdsb3dSaW5nLnNldEZpbGxTdHlsZSgweGZmZTk3ZCwgMC4zNCArIE1hdGguc2luKHRoaXMudGltZUFjYyAqIDYpICogMC4xNCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBwYWQuZ2xvd1Jpbmcuc2V0RmlsbFN0eWxlKDB4MGIzYzNjLCAwLjI4KTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUJsb3Nzb21zQW5kQnViYmxlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gMS4gRmxvYXRpbmcgQmxvc3NvbXNcbiAgICBmb3IgKGNvbnN0IGJsIG9mIHRoaXMuYmxvc3NvbXMpIHtcbiAgICAgIGlmIChibC5jb2xsZWN0ZWQpIGNvbnRpbnVlO1xuICAgICAgYmwuYm9iUGhhc2UgKz0gZHQgKiAyLjY7XG4gICAgICBjb25zdCB5ID0gYmwuYmFzZVkgKyBNYXRoLnNpbihibC5ib2JQaGFzZSkgKiA4O1xuICAgICAgYmwuc3ByaXRlLnNldFkoeSk7XG4gICAgICBibC5nbG93LnNldFkoeSk7XG5cbiAgICAgIGNvbnN0IHNob3VsZEJsb29tID0gdGhpcy5jaGFpbiA+PSBibC5kZWYucmVxdWlyZXNDaGFpbjtcbiAgICAgIGlmIChzaG91bGRCbG9vbSAhPT0gYmwuYmxvb21lZCkge1xuICAgICAgICBibC5ibG9vbWVkID0gc2hvdWxkQmxvb207XG4gICAgICAgIGJsLmdsb3cuc2V0VmlzaWJsZShzaG91bGRCbG9vbSk7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogYmwuc3ByaXRlLFxuICAgICAgICAgIHNjYWxlOiBzaG91bGRCbG9vbSA/IDAuMjIgOiAwLjEzLFxuICAgICAgICAgIGFscGhhOiBzaG91bGRCbG9vbSA/IDEgOiAwLjYyLFxuICAgICAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICBpZiAoYmwuYmxvb21lZCAmJiB0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgICBjb25zdCBkeCA9IHRoaXMuZnJvZ1ggLSBibC5kZWYueDtcbiAgICAgICAgY29uc3QgZHkgPSB0aGlzLmZyb2dZIC0gMzAgLSB5O1xuICAgICAgICBpZiAoZHggKiBkeCArIGR5ICogZHkgPCA0NCAqIDQ0KSB7XG4gICAgICAgICAgYmwuY29sbGVjdGVkID0gdHJ1ZTtcbiAgICAgICAgICBibC5zcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgICAgYmwuZ2xvdy5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgICB0aGlzLnN0YXJzICs9IDE7XG4gICAgICAgICAgdGhpcy5zY29yZSArPSA1MDtcbiAgICAgICAgICBwb25kQXVkaW8ucGxheUJsb3Nzb20oKTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGJsLmRlZi54LCB5IC0gMjIsICdcdTI2MDUgKzUwJywgJyNmZmQxZWInKTtcbiAgICAgICAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDIuIEJ1YmJsZSBUcmFwc1xuICAgIGZvciAoY29uc3QgYnViIG9mIHRoaXMuYnViYmxlcykge1xuICAgICAgYnViLnBoYXNlICs9IGR0ICogYnViLmRlZi5zcGVlZDtcbiAgICAgIGNvbnN0IHkgPSBidWIuYmFzZVkgKyBNYXRoLnNpbihidWIucGhhc2UpICogYnViLmRlZi5ib2JSYW5nZTtcbiAgICAgIGJ1Yi5zcHJpdGUuc2V0WSh5KTtcbiAgICAgIGJ1Yi5zcHJpdGUuc2V0Um90YXRpb24oTWF0aC5zaW4oYnViLnBoYXNlICogMC44KSAqIDAuMTIpO1xuXG4gICAgICBpZiAoYnViLmNvb2xkb3duID4gMCkge1xuICAgICAgICBidWIuY29vbGRvd24gPSBNYXRoLm1heCgwLCBidWIuY29vbGRvd24gLSBkdCk7XG4gICAgICAgIGJ1Yi5zcHJpdGUuc2V0QWxwaGEoYnViLmNvb2xkb3duID4gMCA/IDAuMiA6IDAuOTUpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuaW52aW5jaWJsZVRpbWVyIDw9IDApIHtcbiAgICAgICAgY29uc3QgZHggPSB0aGlzLmZyb2dYIC0gYnViLmRlZi54O1xuICAgICAgICBjb25zdCBkeSA9IHRoaXMuZnJvZ1kgLSAyOCAtIHk7XG4gICAgICAgIGlmIChkeCAqIGR4ICsgZHkgKiBkeSA8IDM4ICogMzgpIHtcbiAgICAgICAgICBidWIuY29vbGRvd24gPSAzLjA7XG4gICAgICAgICAgdGhpcy5idWJibGVTbG93VGltZXIgPSAyLjA7XG4gICAgICAgICAgcG9uZEF1ZGlvLnBsYXlCdWJibGVQb3AoKTtcbiAgICAgICAgICB0aGlzLnNwYXduUmlwcGxlKGJ1Yi5kZWYueCwgeSwgNTIsIDB4YThlOGZmKTtcbiAgICAgICAgICB0aGlzLnNwYXduRmxvYXRpbmdUZXh0KGJ1Yi5kZWYueCwgeSAtIDI0LCAnQnViYmxlIFRyYXAhJywgJyNhOGU4ZmYnKTtcbiAgICAgICAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQW1iaWVudFdhdGVyQW5kRmlyZWZsaWVzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBTY3JvbGwgd2F0ZXIgdGV4dHVyZSBnZW50bHkgZm9yIHJpcHBsaW5nIHNoYWRlciBmZWVsXG4gICAgdGhpcy53YXRlclRpbGUudGlsZVBvc2l0aW9uWCArPSBkdCAqIDE4O1xuICAgIHRoaXMud2F0ZXJUaWxlLnRpbGVQb3NpdGlvblkgPSBNYXRoLnNpbih0aGlzLnRpbWVBY2MgKiAxLjQpICogNTtcblxuICAgIC8vIERyYXcgc3VubGl0IHdhdGVyY29sb3Igc2hpbW1lciBsaW5lcyAmIGV4cGFuZGluZyBzcGxhc2ggcmluZ3NcbiAgICBjb25zdCBnID0gdGhpcy53YXRlck92ZXJsYXlHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3QgY2FtTGVmdCA9IHRoaXMuY2FtZXJhcy5tYWluLnNjcm9sbFggLSAxMDA7XG4gICAgY29uc3QgY2FtUmlnaHQgPSBjYW1MZWZ0ICsgdGhpcy5zY2FsZS53aWR0aCAvIHRoaXMuY2FtZXJhcy5tYWluLnpvb20gKyAyNDA7XG5cbiAgICAvLyBTaGltbWVyIHdhdmUgcmliYm9uc1xuICAgIGcubGluZVN0eWxlKDIuNSwgMHhlOGZmZjgsIDAuMjQpO1xuICAgIGZvciAobGV0IHJvdyA9IDA7IHJvdyA8IDQ7IHJvdysrKSB7XG4gICAgICBjb25zdCByeSA9IFdBVEVSX1kgKyAxNCArIHJvdyAqIDMyO1xuICAgICAgY29uc3Qgc3RlcCA9IDExMDtcbiAgICAgIGNvbnN0IGZpcnN0WCA9IE1hdGguZmxvb3IoY2FtTGVmdCAvIHN0ZXApICogc3RlcDtcbiAgICAgIGZvciAobGV0IHggPSBmaXJzdFg7IHggPCBjYW1SaWdodDsgeCArPSBzdGVwKSB7XG4gICAgICAgIGNvbnN0IHdhdmUgPSBNYXRoLnNpbih0aGlzLnRpbWVBY2MgKiAyLjIgKyB4ICogMC4wMTUgKyByb3cgKiAxLjcpICogMTA7XG4gICAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICAgIGcubW92ZVRvKHggKyB3YXZlLCByeSk7XG4gICAgICAgIGcubGluZVRvKHggKyB3YXZlICsgNDYsIHJ5KTtcbiAgICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRXhwYW5kaW5nIGNvbmNlbnRyaWMgc3BsYXNoIHJpbmdzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmlwcGxlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgciA9IHRoaXMucmlwcGxlc1tpXTtcbiAgICAgIHIucmFkaXVzICs9IGR0ICogOTU7XG4gICAgICByLmFscGhhID0gTWF0aC5tYXgoMCwgMSAtIHIucmFkaXVzIC8gci5tYXhSYWRpdXMpICogMC43MjtcbiAgICAgIGlmIChyLnJhZGl1cyA+PSByLm1heFJhZGl1cykge1xuICAgICAgICB0aGlzLnJpcHBsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGcubGluZVN0eWxlKDIuNSwgci5jb2xvciwgci5hbHBoYSk7XG4gICAgICBnLnN0cm9rZUVsbGlwc2Uoci54LCByLnksIHIucmFkaXVzICogMiwgci5yYWRpdXMgKiAwLjUyKTtcbiAgICB9XG5cbiAgICAvLyBDdXJyZW50IHJpcHBsZSBkaXJlY3Rpb25hbCBmbG93IHN0cmVha3NcbiAgICBjb25zdCBjZyA9IHRoaXMuY3VycmVudEdmeDtcbiAgICBjZy5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgY3VyIG9mIHRoaXMuc3RhZ2UuY3VycmVudHMpIHtcbiAgICAgIGNvbnN0IGRpciA9IE1hdGguc2lnbihjdXIuZm9yY2VYKTtcbiAgICAgIGNnLmxpbmVTdHlsZSgzLCAweGI4ZjZmZiwgMC41NSk7XG4gICAgICBmb3IgKGxldCBrID0gMDsgayA8IDU7IGsrKykge1xuICAgICAgICBjb25zdCBvZmZzZXQgPSAoKHRoaXMudGltZUFjYyAqIDc1ICogZGlyICsgayAqIDY4KSAlIGN1ci53aWR0aCArIGN1ci53aWR0aCkgJSBjdXIud2lkdGg7XG4gICAgICAgIGNvbnN0IHN4ID0gY3VyLnggKyBvZmZzZXQ7XG4gICAgICAgIGNvbnN0IHN5ID0gV0FURVJfWSArIDYgKyAoayAlIDMpICogMTg7XG4gICAgICAgIGNvbnN0IGxlbiA9IDI4ICogZGlyO1xuICAgICAgICBjZy5iZWdpblBhdGgoKTtcbiAgICAgICAgY2cubW92ZVRvKHN4LCBzeSk7XG4gICAgICAgIGNnLmxpbmVUbyhzeCArIGxlbiwgc3kpO1xuICAgICAgICAvLyBMaXR0bGUgYXJyb3cgY2hldnJvblxuICAgICAgICBjZy5saW5lVG8oc3ggKyBsZW4gLSA3ICogZGlyLCBzeSAtIDQpO1xuICAgICAgICBjZy5tb3ZlVG8oc3ggKyBsZW4sIHN5KTtcbiAgICAgICAgY2cubGluZVRvKHN4ICsgbGVuIC0gNyAqIGRpciwgc3kgKyA0KTtcbiAgICAgICAgY2cuc3Ryb2tlUGF0aCgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBkcmlmdGluZyAmIGZyaWVuZGx5IGNoYWluIGZpcmVmbGllc1xuICAgIGNvbnN0IHNob3dHdWlkZXMgPSB0aGlzLmNoYWluID49IDMgJiYgdGhpcy5zY3JlZW5Nb2RlID09PSAncGxheWluZyc7XG4gICAgZm9yIChjb25zdCBmZiBvZiB0aGlzLmZpcmVmbGllcykge1xuICAgICAgZmYucGhhc2UgKz0gZHQgKiAzLjQ7XG4gICAgICBjb25zdCBwdWxzZSA9IDAuNTUgKyBNYXRoLnNpbihmZi5waGFzZSkgKiAwLjQ1O1xuXG4gICAgICBpZiAoZmYuZ3VpZGVJbmRleCA+PSAwKSB7XG4gICAgICAgIGZmLmRvdC5zZXRWaXNpYmxlKHNob3dHdWlkZXMpO1xuICAgICAgICBmZi5oYWxvLnNldFZpc2libGUoc2hvd0d1aWRlcyk7XG4gICAgICAgIGlmIChzaG93R3VpZGVzKSB7XG4gICAgICAgICAgY29uc3QgYW5nbGUgPSB0aGlzLnRpbWVBY2MgKiAyLjQgKyBmZi5ndWlkZUluZGV4ICogKChNYXRoLlBJICogMikgLyA2KTtcbiAgICAgICAgICBjb25zdCB0YXJnZXRYID0gdGhpcy5mcm9nWCArIDY4ICsgTWF0aC5jb3MoYW5nbGUpICogNTI7XG4gICAgICAgICAgY29uc3QgdGFyZ2V0WSA9IHRoaXMuZnJvZ1kgLSA2OCArIE1hdGguc2luKGFuZ2xlICogMS4zKSAqIDMyO1xuICAgICAgICAgIGZmLnggPSBQaGFzZXIuTWF0aC5MaW5lYXIoZmYueCwgdGFyZ2V0WCwgTWF0aC5taW4oMSwgZHQgKiA0LjUpKTtcbiAgICAgICAgICBmZi55ID0gUGhhc2VyLk1hdGguTGluZWFyKGZmLnksIHRhcmdldFksIE1hdGgubWluKDEsIGR0ICogNC41KSk7XG4gICAgICAgICAgZmYuZG90LnNldFBvc2l0aW9uKGZmLngsIGZmLnkpLnNldEFscGhhKDAuNzUgKyBwdWxzZSAqIDAuMjUpO1xuICAgICAgICAgIGZmLmhhbG8uc2V0UG9zaXRpb24oZmYueCwgZmYueSkuc2V0QWxwaGEoMC4yICsgcHVsc2UgKiAwLjI4KTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZmYueCArPSBmZi52eCAqIGR0O1xuICAgICAgICBmZi55ICs9IChmZi52eSArIE1hdGguc2luKGZmLnBoYXNlICogMC43KSAqIDEwKSAqIGR0O1xuICAgICAgICBpZiAoZmYueCA8IDApIGZmLnggPSB0aGlzLnN0YWdlLndvcmxkV2lkdGg7XG4gICAgICAgIGlmIChmZi54ID4gdGhpcy5zdGFnZS53b3JsZFdpZHRoKSBmZi54ID0gMDtcbiAgICAgICAgaWYgKGZmLnkgPCA4MCkgZmYueSA9IFdBVEVSX1kgLSA4MDtcbiAgICAgICAgaWYgKGZmLnkgPiBXQVRFUl9ZIC0gNDApIGZmLnkgPSAxMTA7XG4gICAgICAgIGZmLmRvdC5zZXRQb3NpdGlvbihmZi54LCBmZi55KS5zZXRBbHBoYSgwLjQgKyBwdWxzZSAqIDAuNTUpO1xuICAgICAgICBmZi5oYWxvLnNldFBvc2l0aW9uKGZmLngsIGZmLnkpLnNldEFscGhhKDAuMSArIHB1bHNlICogMC4yMik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blJpcHBsZSh4OiBudW1iZXIsIHk6IG51bWJlciwgbWF4UmFkaXVzOiBudW1iZXIsIGNvbG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnJpcHBsZXMucHVzaCh7IHgsIHksIHJhZGl1czogMTAsIG1heFJhZGl1cywgYWxwaGE6IDAuNzUsIGNvbG9yIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkZsb2F0aW5nVGV4dCh4OiBudW1iZXIsIHk6IG51bWJlciwgbWVzc2FnZTogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIG1lc3NhZ2UsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzdHJva2U6ICcjMGQzNDJjJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDM1KTtcbiAgICB0aGlzLndvcmxkTGF5ZXIuYWRkKHR4dCk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdHh0LFxuICAgICAgeTogeSAtIDQ0LFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkdXJhdGlvbjogOTUwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gdHh0LmRlc3Ryb3koKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuTW9kZSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgc3RhcnM6IHRoaXMuc3RhcnMsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIHN0YWdlSW5kZXg6IHRoaXMuc3RhZ2VJbmRleCxcbiAgICAgIHN0YWdlTmFtZTogdGhpcy5zdGFnZS5uYW1lLFxuICAgICAgaW50ZXJ2YWw6IHRoaXMuaW50ZXJ2YWwsXG4gICAgICBjaGFpbjogdGhpcy5jaGFpbixcbiAgICAgIG1heENoYWluOiB0aGlzLm1heENoYWluLFxuICAgICAgbGFzdE11bHRpcGxlOiB0aGlzLmxhc3RNdWx0aXBsZSxcbiAgICAgIGV4cGVjdGVkTmV4dDogdGhpcy5leHBlY3RlZE5leHQsXG4gICAgICBib29zdFRpZXI6IHRoaXMuZ2V0RWZmZWN0aXZlQm9vc3RUaWVyKCksXG4gICAgICBidWJibGVTbG93VGltZXI6IHRoaXMuYnViYmxlU2xvd1RpbWVyLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5mcm9nWCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5mcm9nWSksXG4gICAgICAgIHZ4OiBNYXRoLnJvdW5kKHRoaXMuZnJvZ1Z4KSxcbiAgICAgICAgdnk6IE1hdGgucm91bmQodGhpcy5mcm9nVnkpLFxuICAgICAgICBvbkdyb3VuZDogdGhpcy5vbkdyb3VuZCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2NlbmUgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgICAgcmV0dXJuIHNjZW5lLmdldFNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpOiB2b2lkIHtcbiAgICAgICAgc2NlbmUucGF1c2VkID0gdHJ1ZTtcbiAgICAgIH0sXG4gICAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICAgIHNjZW5lLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgfSxcbiAgICAgIHN0YXJ0U3RhZ2UoaW5kZXg/OiBudW1iZXIpOiB2b2lkIHtcbiAgICAgICAgY29uc3QgaWR4ID0gaW5kZXggPz8gc2NlbmUuc3RhZ2VJbmRleDtcbiAgICAgICAgaWYgKGlkeCA9PT0gc2NlbmUuc3RhZ2VJbmRleCAmJiBzY2VuZS5zY3JlZW5Nb2RlID09PSAndGl0bGUnKSB7XG4gICAgICAgICAgc2NlbmUuc3RhcnRHYW1lcGxheSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHNjZW5lLnNjZW5lLnJlc3RhcnQoeyBzdGFnZUluZGV4OiBpZHgsIHN0YXJ0TW9kZTogJ3BsYXlpbmcnIH0pO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgICAgc2V0SW50ZXJ2YWwodmFsOiBTa2lwSW50ZXJ2YWwpOiB2b2lkIHtcbiAgICAgICAgc2NlbmUuc2V0U2tpcEludGVydmFsKHZhbCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBTdGFnZUNvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG4vKipcbiAqIEhhbmRjcmFmdGVkIHNraXAtY291bnRpbmcgcG9uZCBzdGFnZXMuXG4gKiBDb29yZGluYXRlcyB1c2UgeCBpbiB3b3JsZCBwaXhlbHMgYW5kIHlPZmZzZXQgaW4gcGl4ZWxzIGFib3ZlIHRoZSB3YXRlciBsaW5lXG4gKiAoMCA9IGZsb2F0aW5nIG9uIHdhdGVyIHN1cmZhY2UsIDgwLTE3MCA9IGVsZXZhdGVkIGxlYWYgLyBmaXJlZmx5IGJvbnVzIHBhdGhzKS5cbiAqIFBsYXllciBiYXNlIGp1bXAgY29tZm9ydGFibHkgY2xlYXJzIH4yMTBweCBob3Jpem9udGFsbHk7IHNwZWVkIGNoYWlucyAoMi0zKylcbiAqIGJvb3N0IGhvcml6b250YWwgcmVhY2ggdXAgdG8gfjMxMHB4IGZvciB3aWRlIGNlbGVicmF0b3J5IGxlYXBzIVxuICovXG5leHBvcnQgY29uc3QgU1RBR0VTOiBTdGFnZUNvbmZpZ1tdID0gW1xuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIFNUQUdFIDE6IFdoaXNwZXJpbmcgU2hhbGxvd3MgXHUyMDE0IENvdW50IGJ5IDJzXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGluZGV4OiAwLFxuICAgIG5hbWU6ICdXaGlzcGVyaW5nIFNoYWxsb3dzJyxcbiAgICBzdWJ0aXRsZTogJ1NraXAgQ291bnQgYnkgMnMnLFxuICAgIGRlZmF1bHRJbnRlcnZhbDogMixcbiAgICByZWNvbW1lbmRlZExhYmVsOiAnQ291bnQgYnkgMnMnLFxuICAgIHdvcmxkV2lkdGg6IDMzNTAsXG4gICAgcGFkczogW1xuICAgICAgeyBpZDogJ3MxX3N0YXJ0JywgeDogMTgwLCB5T2Zmc2V0OiAwLCB2YWx1ZTogMiwga2luZDogJ3N0YXJ0Jywgd2lkdGg6IDE1OCB9LFxuICAgICAgLy8gU3RlcCAxOiA0ICh0cnVlKSB2cyAzIChkZWNveSlcbiAgICAgIHsgaWQ6ICdzMV9wMycsIHg6IDM3NSwgeU9mZnNldDogMCwgdmFsdWU6IDMsIGtpbmQ6ICdub3JtYWwnIH0sXG4gICAgICB7IGlkOiAnczFfcDQnLCB4OiAzNzUsIHlPZmZzZXQ6IDg4LCB2YWx1ZTogNCwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIC8vIFN0ZXAgMjogNiAodHJ1ZSkgdnMgNSAoZGVjb3kpXG4gICAgICB7IGlkOiAnczFfcDYnLCB4OiA1ODUsIHlPZmZzZXQ6IDEwLCB2YWx1ZTogNiwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIHsgaWQ6ICdzMV9wNScsIHg6IDc1NSwgeU9mZnNldDogODQsIHZhbHVlOiA1LCBraW5kOiAnbm9ybWFsJyB9LFxuICAgICAgLy8gU3RlcCAzOiA4ICh0cnVlKVxuICAgICAgeyBpZDogJ3MxX3A4JywgeDogODEwLCB5T2Zmc2V0OiAwLCB2YWx1ZTogOCwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIC8vIFN0ZXAgNDogMTAgKHRydWUpIHZzIDkgKGRlY295KVxuICAgICAgeyBpZDogJ3MxX3A5JywgeDogMTAxNSwgeU9mZnNldDogMCwgdmFsdWU6IDksIGtpbmQ6ICdub3JtYWwnIH0sXG4gICAgICB7IGlkOiAnczFfcDEwJywgeDogMTA0MCwgeU9mZnNldDogOTQsIHZhbHVlOiAxMCwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIC8vIEZpcmVmbHkgYm9udXMgdXBwZXIgcGF0aCAodW5sb2NrcyBhdCBjaGFpbiA+PSAzISlcbiAgICAgIHsgaWQ6ICdzMV9iMTInLCB4OiAxMjY1LCB5T2Zmc2V0OiAxNzUsIHZhbHVlOiAxMiwga2luZDogJ2JvbnVzJyB9LFxuICAgICAgeyBpZDogJ3MxX2IxNCcsIHg6IDE0OTUsIHlPZmZzZXQ6IDE4NSwgdmFsdWU6IDE0LCBraW5kOiAnYm9udXMnIH0sXG4gICAgICAvLyBMb3dlciBtYWluIHBhdGg6IDEyIChtb3NzISkgJiAxMSAoZGVjb3kpXG4gICAgICB7IGlkOiAnczFfcDExJywgeDogMTIzMCwgeU9mZnNldDogMCwgdmFsdWU6IDExLCBraW5kOiAnbm9ybWFsJyB9LFxuICAgICAgeyBpZDogJ3MxX3AxMicsIHg6IDEzMjAsIHlPZmZzZXQ6IDQ4LCB2YWx1ZTogMTIsIGtpbmQ6ICdtb3NzJyB9LFxuICAgICAgLy8gU3RlcCA2OiAxNCAodHJ1ZSkgdnMgMTMgKGRlY295KVxuICAgICAgeyBpZDogJ3MxX3AxNCcsIHg6IDE1NTUsIHlPZmZzZXQ6IDYsIHZhbHVlOiAxNCwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIHsgaWQ6ICdzMV9wMTMnLCB4OiAxNzUwLCB5T2Zmc2V0OiA3OCwgdmFsdWU6IDEzLCBraW5kOiAnbm9ybWFsJyB9LFxuICAgICAgLy8gV2lkZSBzcGVlZC1ib29zdCBnYXAhIDE0IC0+IDE2ICgyNTVweCBnYXAsIGVhc3kgd2l0aCBjaGFpbiBzcGVlZCBib29zdCBvciBzdGVwcGluZyB2aWEgMTUgcXVpY2staG9wKVxuICAgICAgeyBpZDogJ3MxX3AxNScsIHg6IDE3MzUsIHlPZmZzZXQ6IDAsIHZhbHVlOiAxNSwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIHsgaWQ6ICdzMV9wMTYnLCB4OiAxOTMwLCB5T2Zmc2V0OiAxMiwgdmFsdWU6IDE2LCBraW5kOiAnbm9ybWFsJyB9LFxuICAgICAgLy8gU3RlcCA4OiAxOCAobW9zcykgdnMgMTcgKGRlY295KVxuICAgICAgeyBpZDogJ3MxX3AxNycsIHg6IDIxMzUsIHlPZmZzZXQ6IDAsIHZhbHVlOiAxNywga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIHsgaWQ6ICdzMV9wMTgnLCB4OiAyMTY1LCB5T2Zmc2V0OiA5MiwgdmFsdWU6IDE4LCBraW5kOiAnbW9zcycgfSxcbiAgICAgIC8vIFN0ZXAgOTogMjAgKHRydWUpIHZzIDE5IChkZWNveSlcbiAgICAgIHsgaWQ6ICdzMV9wMjAnLCB4OiAyNDA1LCB5T2Zmc2V0OiAxOCwgdmFsdWU6IDIwLCBraW5kOiAnbm9ybWFsJyB9LFxuICAgICAgeyBpZDogJ3MxX3AxOScsIHg6IDI2MDAsIHlPZmZzZXQ6IDgyLCB2YWx1ZTogMTksIGtpbmQ6ICdub3JtYWwnIH0sXG4gICAgICAvLyBTdGVwIDEwOiAyMiAodHJ1ZSlcbiAgICAgIHsgaWQ6ICdzMV9wMjInLCB4OiAyNjU1LCB5T2Zmc2V0OiAwLCB2YWx1ZTogMjIsIGtpbmQ6ICdub3JtYWwnIH0sXG4gICAgICAvLyBTdGVwIDExOiAyNCAodHJ1ZSlcbiAgICAgIHsgaWQ6ICdzMV9wMjQnLCB4OiAyODg1LCB5T2Zmc2V0OiA0NSwgdmFsdWU6IDI0LCBraW5kOiAnbm9ybWFsJyB9LFxuICAgICAgLy8gR29hbFxuICAgICAgeyBpZDogJ3MxX2dvYWwnLCB4OiAzMTMwLCB5T2Zmc2V0OiA4LCB2YWx1ZTogbnVsbCwga2luZDogJ2dvYWwnLCB3aWR0aDogMTk1IH0sXG4gICAgXSxcbiAgICBibG9zc29tczogW1xuICAgICAgeyBpZDogJ3MxX2JsMScsIHg6IDQ4MCwgeU9mZnNldDogMTUwLCByZXF1aXJlc0NoYWluOiAwIH0sXG4gICAgICB7IGlkOiAnczFfYmwyJywgeDogOTI1LCB5T2Zmc2V0OiAxNDUsIHJlcXVpcmVzQ2hhaW46IDEgfSxcbiAgICAgIHsgaWQ6ICdzMV9ibDMnLCB4OiAxMzgwLCB5T2Zmc2V0OiAyNDUsIHJlcXVpcmVzQ2hhaW46IDIgfSxcbiAgICAgIHsgaWQ6ICdzMV9ibDQnLCB4OiAxNzQ1LCB5T2Zmc2V0OiAxNTUsIHJlcXVpcmVzQ2hhaW46IDEgfSxcbiAgICAgIHsgaWQ6ICdzMV9ibDUnLCB4OiAyMjg1LCB5T2Zmc2V0OiAxNTgsIHJlcXVpcmVzQ2hhaW46IDEgfSxcbiAgICAgIHsgaWQ6ICdzMV9ibDYnLCB4OiAyNzcwLCB5T2Zmc2V0OiAxMjgsIHJlcXVpcmVzQ2hhaW46IDIgfSxcbiAgICBdLFxuICAgIGJ1YmJsZXM6IFtcbiAgICAgIHsgaWQ6ICdzMV9idWIxJywgeDogMTQ0MCwgeU9mZnNldDogOTUsIGJvYlJhbmdlOiAzMCwgc3BlZWQ6IDEuOCB9LFxuICAgICAgeyBpZDogJ3MxX2J1YjInLCB4OiAyNTMwLCB5T2Zmc2V0OiAxMTUsIGJvYlJhbmdlOiAyOCwgc3BlZWQ6IDIuMSB9LFxuICAgIF0sXG4gICAgY3VycmVudHM6IFtcbiAgICAgIHsgaWQ6ICdzMV9jdXIxJywgeDogMTUyMCwgd2lkdGg6IDMyMCwgZm9yY2VYOiAtNjUgfSxcbiAgICBdLFxuICB9LFxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gU1RBR0UgMjogTG90dXMgTWVhZG93IFx1MjAxNCBDb3VudCBieSA1c1xuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIHtcbiAgICBpbmRleDogMSxcbiAgICBuYW1lOiAnTG90dXMgTWVhZG93JyxcbiAgICBzdWJ0aXRsZTogJ1NraXAgQ291bnQgYnkgNXMnLFxuICAgIGRlZmF1bHRJbnRlcnZhbDogNSxcbiAgICByZWNvbW1lbmRlZExhYmVsOiAnQ291bnQgYnkgNXMnLFxuICAgIHdvcmxkV2lkdGg6IDM1MDAsXG4gICAgcGFkczogW1xuICAgICAgeyBpZDogJ3MyX3N0YXJ0JywgeDogMTgwLCB5T2Zmc2V0OiAwLCB2YWx1ZTogNSwga2luZDogJ3N0YXJ0Jywgd2lkdGg6IDE1OCB9LFxuICAgICAgLy8gMTAgKHRydWUpIHZzIDggKGRlY295KVxuICAgICAgeyBpZDogJ3MyX3A4JywgeDogMzg1LCB5T2Zmc2V0OiAwLCB2YWx1ZTogOCwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIHsgaWQ6ICdzMl9wMTAnLCB4OiAzOTUsIHlPZmZzZXQ6IDkyLCB2YWx1ZTogMTAsIGtpbmQ6ICdub3JtYWwnIH0sXG4gICAgICAvLyAxNSAodHJ1ZSkgdnMgMTIgKGRlY295KVxuICAgICAgeyBpZDogJ3MyX3AxNScsIHg6IDYyMCwgeU9mZnNldDogMTQsIHZhbHVlOiAxNSwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIHsgaWQ6ICdzMl9wMTInLCB4OiA4MjUsIHlPZmZzZXQ6IDkyLCB2YWx1ZTogMTIsIGtpbmQ6ICdub3JtYWwnIH0sXG4gICAgICAvLyAyMCAobW9zcylcbiAgICAgIHsgaWQ6ICdzMl9wMjAnLCB4OiA4NjUsIHlPZmZzZXQ6IDAsIHZhbHVlOiAyMCwga2luZDogJ21vc3MnIH0sXG4gICAgICAvLyAyNSAodHJ1ZSkgdnMgMjMgKGRlY295KVxuICAgICAgeyBpZDogJ3MyX3AyMycsIHg6IDEwNzUsIHlPZmZzZXQ6IDAsIHZhbHVlOiAyMywga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIHsgaWQ6ICdzMl9wMjUnLCB4OiAxMTA1LCB5T2Zmc2V0OiA5NiwgdmFsdWU6IDI1LCBraW5kOiAnbm9ybWFsJyB9LFxuICAgICAgLy8gRmlyZWZseSBib251cyB1cHBlciBwYXRoICgzMCAtPiAzNSBoaWdoKVxuICAgICAgeyBpZDogJ3MyX2IzMCcsIHg6IDEzNDUsIHlPZmZzZXQ6IDE4MCwgdmFsdWU6IDMwLCBraW5kOiAnYm9udXMnIH0sXG4gICAgICB7IGlkOiAnczJfYjM1JywgeDogMTU5NSwgeU9mZnNldDogMTg1LCB2YWx1ZTogMzUsIGtpbmQ6ICdib251cycgfSxcbiAgICAgIC8vIExvd2VyIHBhdGg6IDMwICh0cnVlKSAmIDI4IChkZWNveSlcbiAgICAgIHsgaWQ6ICdzMl9wMjgnLCB4OiAxMzAwLCB5T2Zmc2V0OiAwLCB2YWx1ZTogMjgsIGtpbmQ6ICdub3JtYWwnIH0sXG4gICAgICB7IGlkOiAnczJfcDMwJywgeDogMTM4NSwgeU9mZnNldDogNTQsIHZhbHVlOiAzMCwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIC8vIDM1IChtb3NzKSB2cyAzNCAoZGVjb3kpXG4gICAgICB7IGlkOiAnczJfcDM1JywgeDogMTYzNSwgeU9mZnNldDogMTAsIHZhbHVlOiAzNSwga2luZDogJ21vc3MnIH0sXG4gICAgICB7IGlkOiAnczJfcDM0JywgeDogMTg0MCwgeU9mZnNldDogODYsIHZhbHVlOiAzNCwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIC8vIDQwICh0cnVlKSBhZnRlciB3aWRlciBnYXAgd2l0aCBkZWNveSAzOFxuICAgICAgeyBpZDogJ3MyX3AzOCcsIHg6IDE4MzUsIHlPZmZzZXQ6IDAsIHZhbHVlOiAzOCwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIHsgaWQ6ICdzMl9wNDAnLCB4OiAyMDQ1LCB5T2Zmc2V0OiAxNiwgdmFsdWU6IDQwLCBraW5kOiAnbm9ybWFsJyB9LFxuICAgICAgLy8gNDUgKHRydWUpIHZzIDQyIChkZWNveSlcbiAgICAgIHsgaWQ6ICdzMl9wNDInLCB4OiAyMjU1LCB5T2Zmc2V0OiAwLCB2YWx1ZTogNDIsIGtpbmQ6ICdub3JtYWwnIH0sXG4gICAgICB7IGlkOiAnczJfcDQ1JywgeDogMjI5NSwgeU9mZnNldDogOTgsIHZhbHVlOiA0NSwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIC8vIDUwIChtb3NzKSB2cyA0OCAoZGVjb3kpXG4gICAgICB7IGlkOiAnczJfcDUwJywgeDogMjU0NSwgeU9mZnNldDogMjQsIHZhbHVlOiA1MCwga2luZDogJ21vc3MnIH0sXG4gICAgICB7IGlkOiAnczJfcDQ4JywgeDogMjc0NSwgeU9mZnNldDogOTIsIHZhbHVlOiA0OCwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIC8vIDU1ICh0cnVlKVxuICAgICAgeyBpZDogJ3MyX3A1NScsIHg6IDI3OTUsIHlPZmZzZXQ6IDQsIHZhbHVlOiA1NSwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIC8vIDYwICh0cnVlKVxuICAgICAgeyBpZDogJ3MyX3A2MCcsIHg6IDMwMzAsIHlPZmZzZXQ6IDUyLCB2YWx1ZTogNjAsIGtpbmQ6ICdub3JtYWwnIH0sXG4gICAgICAvLyBHb2FsXG4gICAgICB7IGlkOiAnczJfZ29hbCcsIHg6IDMyODUsIHlPZmZzZXQ6IDgsIHZhbHVlOiBudWxsLCBraW5kOiAnZ29hbCcsIHdpZHRoOiAxOTUgfSxcbiAgICBdLFxuICAgIGJsb3Nzb21zOiBbXG4gICAgICB7IGlkOiAnczJfYmwxJywgeDogNTA1LCB5T2Zmc2V0OiAxNTUsIHJlcXVpcmVzQ2hhaW46IDAgfSxcbiAgICAgIHsgaWQ6ICdzMl9ibDInLCB4OiA5ODUsIHlPZmZzZXQ6IDE1MCwgcmVxdWlyZXNDaGFpbjogMSB9LFxuICAgICAgeyBpZDogJ3MyX2JsMycsIHg6IDE0NzAsIHlPZmZzZXQ6IDI1MCwgcmVxdWlyZXNDaGFpbjogMiB9LFxuICAgICAgeyBpZDogJ3MyX2JsNCcsIHg6IDE5NDUsIHlPZmZzZXQ6IDE1NSwgcmVxdWlyZXNDaGFpbjogMSB9LFxuICAgICAgeyBpZDogJ3MyX2JsNScsIHg6IDI0MjUsIHlPZmZzZXQ6IDE2NSwgcmVxdWlyZXNDaGFpbjogMiB9LFxuICAgICAgeyBpZDogJ3MyX2JsNicsIHg6IDI5MTUsIHlPZmZzZXQ6IDE0MCwgcmVxdWlyZXNDaGFpbjogMSB9LFxuICAgIF0sXG4gICAgYnViYmxlczogW1xuICAgICAgeyBpZDogJ3MyX2J1YjEnLCB4OiA3NDUsIHlPZmZzZXQ6IDExMiwgYm9iUmFuZ2U6IDMyLCBzcGVlZDogMi4wIH0sXG4gICAgICB7IGlkOiAnczJfYnViMicsIHg6IDE3NTUsIHlPZmZzZXQ6IDExNSwgYm9iUmFuZ2U6IDM0LCBzcGVlZDogMi4yIH0sXG4gICAgICB7IGlkOiAnczJfYnViMycsIHg6IDI2NzUsIHlPZmZzZXQ6IDEyMCwgYm9iUmFuZ2U6IDI4LCBzcGVlZDogMi4zIH0sXG4gICAgXSxcbiAgICBjdXJyZW50czogW1xuICAgICAgeyBpZDogJ3MyX2N1cjEnLCB4OiAxMTgwLCB3aWR0aDogMzQwLCBmb3JjZVg6IC03NSB9LFxuICAgICAgeyBpZDogJ3MyX2N1cjInLCB4OiAyMzgwLCB3aWR0aDogMzIwLCBmb3JjZVg6IDc1IH0sXG4gICAgXSxcbiAgfSxcblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIFNUQUdFIDM6IFN1bmxpdCBDcm9zc2luZyBcdTIwMTQgQ291bnQgYnkgMTBzXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGluZGV4OiAyLFxuICAgIG5hbWU6ICdTdW5saXQgQ3Jvc3NpbmcnLFxuICAgIHN1YnRpdGxlOiAnU2tpcCBDb3VudCBieSAxMHMnLFxuICAgIGRlZmF1bHRJbnRlcnZhbDogMTAsXG4gICAgcmVjb21tZW5kZWRMYWJlbDogJ0NvdW50IGJ5IDEwcycsXG4gICAgd29ybGRXaWR0aDogMzYwMCxcbiAgICBwYWRzOiBbXG4gICAgICB7IGlkOiAnczNfc3RhcnQnLCB4OiAxODAsIHlPZmZzZXQ6IDAsIHZhbHVlOiAxMCwga2luZDogJ3N0YXJ0Jywgd2lkdGg6IDE1OCB9LFxuICAgICAgLy8gMjAgKHRydWUpIHZzIDE1IChkZWNveSlcbiAgICAgIHsgaWQ6ICdzM19wMTUnLCB4OiAzOTAsIHlPZmZzZXQ6IDAsIHZhbHVlOiAxNSwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIHsgaWQ6ICdzM19wMjAnLCB4OiA0MDUsIHlPZmZzZXQ6IDk0LCB2YWx1ZTogMjAsIGtpbmQ6ICdub3JtYWwnIH0sXG4gICAgICAvLyAzMCAobW9zcykgdnMgMjUgKGRlY295KVxuICAgICAgeyBpZDogJ3MzX3AzMCcsIHg6IDY0NSwgeU9mZnNldDogMTYsIHZhbHVlOiAzMCwga2luZDogJ21vc3MnIH0sXG4gICAgICB7IGlkOiAnczNfcDI1JywgeDogODU1LCB5T2Zmc2V0OiA5NSwgdmFsdWU6IDI1LCBraW5kOiAnbm9ybWFsJyB9LFxuICAgICAgLy8gNDAgKHRydWUpXG4gICAgICB7IGlkOiAnczNfcDQwJywgeDogODk1LCB5T2Zmc2V0OiAwLCB2YWx1ZTogNDAsIGtpbmQ6ICdub3JtYWwnIH0sXG4gICAgICAvLyA1MCAodHJ1ZSkgdnMgNDUgKGRlY295KVxuICAgICAgeyBpZDogJ3MzX3A0NScsIHg6IDExMTAsIHlPZmZzZXQ6IDAsIHZhbHVlOiA0NSwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIHsgaWQ6ICdzM19wNTAnLCB4OiAxMTQ1LCB5T2Zmc2V0OiAxMDAsIHZhbHVlOiA1MCwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIC8vIEZpcmVmbHkgYm9udXMgdXBwZXIgcGF0aCAoNjAgLT4gNzApXG4gICAgICB7IGlkOiAnczNfYjYwJywgeDogMTM5NSwgeU9mZnNldDogMTg1LCB2YWx1ZTogNjAsIGtpbmQ6ICdib251cycgfSxcbiAgICAgIHsgaWQ6ICdzM19iNzAnLCB4OiAxNjU1LCB5T2Zmc2V0OiAxODgsIHZhbHVlOiA3MCwga2luZDogJ2JvbnVzJyB9LFxuICAgICAgLy8gTWFpbiBwYXRoOiA2MCAobW9zcykgdnMgNTUgKGRlY295KVxuICAgICAgeyBpZDogJ3MzX3A1NScsIHg6IDEzNDUsIHlPZmZzZXQ6IDAsIHZhbHVlOiA1NSwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIHsgaWQ6ICdzM19wNjAnLCB4OiAxNDMwLCB5T2Zmc2V0OiA1NiwgdmFsdWU6IDYwLCBraW5kOiAnbW9zcycgfSxcbiAgICAgIC8vIDcwICh0cnVlKVxuICAgICAgeyBpZDogJ3MzX3A3MCcsIHg6IDE2OTAsIHlPZmZzZXQ6IDEyLCB2YWx1ZTogNzAsIGtpbmQ6ICdub3JtYWwnIH0sXG4gICAgICAvLyBXaWRlIGxlYXAgd2l0aCBkZWNveSA3NSBpbiBiZXR3ZWVuIC0+IDgwXG4gICAgICB7IGlkOiAnczNfcDc1JywgeDogMTkwMCwgeU9mZnNldDogMCwgdmFsdWU6IDc1LCBraW5kOiAnbm9ybWFsJyB9LFxuICAgICAgeyBpZDogJ3MzX3A4MCcsIHg6IDIxMjAsIHlPZmZzZXQ6IDI0LCB2YWx1ZTogODAsIGtpbmQ6ICdub3JtYWwnIH0sXG4gICAgICAvLyA5MCAobW9zcykgdnMgODUgKGRlY295KVxuICAgICAgeyBpZDogJ3MzX3A4NScsIHg6IDIzNDAsIHlPZmZzZXQ6IDAsIHZhbHVlOiA4NSwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIHsgaWQ6ICdzM19wOTAnLCB4OiAyMzgwLCB5T2Zmc2V0OiA5OCwgdmFsdWU6IDkwLCBraW5kOiAnbW9zcycgfSxcbiAgICAgIC8vIDEwMCAodHJ1ZSkgdnMgOTUgKGRlY295KVxuICAgICAgeyBpZDogJ3MzX3AxMDAnLCB4OiAyNjM1LCB5T2Zmc2V0OiAyMiwgdmFsdWU6IDEwMCwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIHsgaWQ6ICdzM19wOTUnLCB4OiAyODQ1LCB5T2Zmc2V0OiA5MiwgdmFsdWU6IDk1LCBraW5kOiAnbm9ybWFsJyB9LFxuICAgICAgLy8gMTEwICh0cnVlKVxuICAgICAgeyBpZDogJ3MzX3AxMTAnLCB4OiAyODk1LCB5T2Zmc2V0OiA2LCB2YWx1ZTogMTEwLCBraW5kOiAnbm9ybWFsJyB9LFxuICAgICAgLy8gMTIwICh0cnVlKVxuICAgICAgeyBpZDogJ3MzX3AxMjAnLCB4OiAzMTQwLCB5T2Zmc2V0OiA1NiwgdmFsdWU6IDEyMCwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIC8vIEdvYWxcbiAgICAgIHsgaWQ6ICdzM19nb2FsJywgeDogMzM5NSwgeU9mZnNldDogOCwgdmFsdWU6IG51bGwsIGtpbmQ6ICdnb2FsJywgd2lkdGg6IDE5NSB9LFxuICAgIF0sXG4gICAgYmxvc3NvbXM6IFtcbiAgICAgIHsgaWQ6ICdzM19ibDEnLCB4OiA1MjUsIHlPZmZzZXQ6IDE1OCwgcmVxdWlyZXNDaGFpbjogMCB9LFxuICAgICAgeyBpZDogJ3MzX2JsMicsIHg6IDEwMjAsIHlPZmZzZXQ6IDE1MiwgcmVxdWlyZXNDaGFpbjogMSB9LFxuICAgICAgeyBpZDogJ3MzX2JsMycsIHg6IDE1MjUsIHlPZmZzZXQ6IDI1MiwgcmVxdWlyZXNDaGFpbjogMiB9LFxuICAgICAgeyBpZDogJ3MzX2JsNCcsIHg6IDIwMTAsIHlPZmZzZXQ6IDE2MCwgcmVxdWlyZXNDaGFpbjogMSB9LFxuICAgICAgeyBpZDogJ3MzX2JsNScsIHg6IDI1MTAsIHlPZmZzZXQ6IDE2NSwgcmVxdWlyZXNDaGFpbjogMiB9LFxuICAgICAgeyBpZDogJ3MzX2JsNicsIHg6IDMwMjAsIHlPZmZzZXQ6IDE0NSwgcmVxdWlyZXNDaGFpbjogMSB9LFxuICAgIF0sXG4gICAgYnViYmxlczogW1xuICAgICAgeyBpZDogJ3MzX2J1YjEnLCB4OiA3NzAsIHlPZmZzZXQ6IDExOCwgYm9iUmFuZ2U6IDM0LCBzcGVlZDogMi4xIH0sXG4gICAgICB7IGlkOiAnczNfYnViMicsIHg6IDE4MTUsIHlPZmZzZXQ6IDEyMCwgYm9iUmFuZ2U6IDM0LCBzcGVlZDogMi4zIH0sXG4gICAgICB7IGlkOiAnczNfYnViMycsIHg6IDI3NjUsIHlPZmZzZXQ6IDEyMiwgYm9iUmFuZ2U6IDMwLCBzcGVlZDogMi40IH0sXG4gICAgXSxcbiAgICBjdXJyZW50czogW1xuICAgICAgeyBpZDogJ3MzX2N1cjEnLCB4OiAxMjgwLCB3aWR0aDogMzUwLCBmb3JjZVg6IC04NSB9LFxuICAgICAgeyBpZDogJ3MzX2N1cjInLCB4OiAyNDgwLCB3aWR0aDogMzYwLCBmb3JjZVg6IDg1IH0sXG4gICAgXSxcbiAgfSxcblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIFNUQUdFIDQ6IEZpcmVmbHkgTGFnb29uIFx1MjAxNCBNaXhlZCAycywgNXMgJiAxMHMhXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAge1xuICAgIGluZGV4OiAzLFxuICAgIG5hbWU6ICdGaXJlZmx5IExhZ29vbicsXG4gICAgc3VidGl0bGU6ICdTd2l0Y2ggSW50ZXJ2YWxzOiAycywgNXMgJiAxMHMnLFxuICAgIGRlZmF1bHRJbnRlcnZhbDogMixcbiAgICByZWNvbW1lbmRlZExhYmVsOiAnTWl4ZWQgMnMgLyA1cyAvIDEwcycsXG4gICAgd29ybGRXaWR0aDogMzg1MCxcbiAgICBwYWRzOiBbXG4gICAgICAvLyBTZWN0aW9uIEE6IENvdW50IGJ5IDJzICg0IC0+IDYgLT4gOCAtPiAxMClcbiAgICAgIHsgaWQ6ICdzNF9zdGFydCcsIHg6IDE4MCwgeU9mZnNldDogMCwgdmFsdWU6IDQsIGtpbmQ6ICdzdGFydCcsIHdpZHRoOiAxNTgsIGhpbnRJbnRlcnZhbDogMiB9LFxuICAgICAgeyBpZDogJ3M0X3A1JywgeDogMzg1LCB5T2Zmc2V0OiAwLCB2YWx1ZTogNSwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIHsgaWQ6ICdzNF9wNicsIHg6IDQwMCwgeU9mZnNldDogOTAsIHZhbHVlOiA2LCBraW5kOiAnbm9ybWFsJyB9LFxuICAgICAgeyBpZDogJ3M0X3A4JywgeDogNjM1LCB5T2Zmc2V0OiAxOCwgdmFsdWU6IDgsIGtpbmQ6ICdtb3NzJyB9LFxuICAgICAgeyBpZDogJ3M0X3A5JywgeDogODM1LCB5T2Zmc2V0OiA4OCwgdmFsdWU6IDksIGtpbmQ6ICdub3JtYWwnIH0sXG4gICAgICAvLyBDaGVja3BvaW50IDE6IDEwIC0+IFN3aXRjaCB0byA1cyEgKDEwIGlzIHZhbGlkIGZvciBib3RoIDJzIGFuZCA1cyEpXG4gICAgICB7IGlkOiAnczRfY3A1JywgeDogODk1LCB5T2Zmc2V0OiA0LCB2YWx1ZTogMTAsIGtpbmQ6ICdjaGVja3BvaW50Jywgd2lkdGg6IDE2MiwgaGludEludGVydmFsOiA1IH0sXG4gICAgICAvLyBTZWN0aW9uIEI6IENvdW50IGJ5IDVzICgxMCAtPiAxNSAtPiAyMCAtPiAyNSAtPiAzMClcbiAgICAgIHsgaWQ6ICdzNF9wMTQnLCB4OiAxMTEwLCB5T2Zmc2V0OiAwLCB2YWx1ZTogMTQsIGtpbmQ6ICdub3JtYWwnIH0sXG4gICAgICB7IGlkOiAnczRfcDE1JywgeDogMTE0MCwgeU9mZnNldDogOTQsIHZhbHVlOiAxNSwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIHsgaWQ6ICdzNF9wMjAnLCB4OiAxMzg1LCB5T2Zmc2V0OiAyNCwgdmFsdWU6IDIwLCBraW5kOiAnbW9zcycgfSxcbiAgICAgIC8vIEZpcmVmbHkgYm9udXMgcGF0aCAoMjUgLT4gMzAgaGlnaClcbiAgICAgIHsgaWQ6ICdzNF9iMjUnLCB4OiAxNjI1LCB5T2Zmc2V0OiAxODAsIHZhbHVlOiAyNSwga2luZDogJ2JvbnVzJyB9LFxuICAgICAgeyBpZDogJ3M0X2IzMCcsIHg6IDE4NzUsIHlPZmZzZXQ6IDE4MCwgdmFsdWU6IDMwLCBraW5kOiAnYm9udXMnIH0sXG4gICAgICB7IGlkOiAnczRfcDIyJywgeDogMTU5NSwgeU9mZnNldDogMCwgdmFsdWU6IDIyLCBraW5kOiAnbm9ybWFsJyB9LFxuICAgICAgeyBpZDogJ3M0X3AyNScsIHg6IDE2NjUsIHlPZmZzZXQ6IDY4LCB2YWx1ZTogMjUsIGtpbmQ6ICdub3JtYWwnIH0sXG4gICAgICAvLyBDaGVja3BvaW50IDI6IDMwIC0+IFN3aXRjaCB0byAxMHMhICgzMCBpcyB2YWxpZCBmb3IgYm90aCA1cyBhbmQgMTBzISlcbiAgICAgIHsgaWQ6ICdzNF9jcDEwJywgeDogMTkzNSwgeU9mZnNldDogOCwgdmFsdWU6IDMwLCBraW5kOiAnY2hlY2twb2ludCcsIHdpZHRoOiAxNjIsIGhpbnRJbnRlcnZhbDogMTAgfSxcbiAgICAgIC8vIFNlY3Rpb24gQzogQ291bnQgYnkgMTBzICgzMCAtPiA0MCAtPiA1MCAtPiA2MCAtPiA3MCAtPiA4MClcbiAgICAgIHsgaWQ6ICdzNF9wMzUnLCB4OiAyMTU1LCB5T2Zmc2V0OiAwLCB2YWx1ZTogMzUsIGtpbmQ6ICdub3JtYWwnIH0sXG4gICAgICB7IGlkOiAnczRfcDQwJywgeDogMjE5MCwgeU9mZnNldDogOTYsIHZhbHVlOiA0MCwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIHsgaWQ6ICdzNF9wNTAnLCB4OiAyNDUwLCB5T2Zmc2V0OiAyMCwgdmFsdWU6IDUwLCBraW5kOiAnbW9zcycgfSxcbiAgICAgIHsgaWQ6ICdzNF9wNTUnLCB4OiAyNjY1LCB5T2Zmc2V0OiAwLCB2YWx1ZTogNTUsIGtpbmQ6ICdub3JtYWwnIH0sXG4gICAgICB7IGlkOiAnczRfcDYwJywgeDogMjcxNSwgeU9mZnNldDogOTQsIHZhbHVlOiA2MCwga2luZDogJ25vcm1hbCcgfSxcbiAgICAgIHsgaWQ6ICdzNF9wNzAnLCB4OiAyOTg1LCB5T2Zmc2V0OiAyNiwgdmFsdWU6IDcwLCBraW5kOiAnbW9zcycgfSxcbiAgICAgIHsgaWQ6ICdzNF9wNzUnLCB4OiAzMjAwLCB5T2Zmc2V0OiA4OCwgdmFsdWU6IDc1LCBraW5kOiAnbm9ybWFsJyB9LFxuICAgICAgeyBpZDogJ3M0X3A4MCcsIHg6IDMyNjAsIHlPZmZzZXQ6IDEwLCB2YWx1ZTogODAsIGtpbmQ6ICdub3JtYWwnIH0sXG4gICAgICAvLyBHb2FsXG4gICAgICB7IGlkOiAnczRfZ29hbCcsIHg6IDM1NjAsIHlPZmZzZXQ6IDgsIHZhbHVlOiBudWxsLCBraW5kOiAnZ29hbCcsIHdpZHRoOiAxOTUgfSxcbiAgICBdLFxuICAgIGJsb3Nzb21zOiBbXG4gICAgICB7IGlkOiAnczRfYmwxJywgeDogNTIwLCB5T2Zmc2V0OiAxNTIsIHJlcXVpcmVzQ2hhaW46IDAgfSxcbiAgICAgIHsgaWQ6ICdzNF9ibDInLCB4OiAxMjY1LCB5T2Zmc2V0OiAxNTgsIHJlcXVpcmVzQ2hhaW46IDEgfSxcbiAgICAgIHsgaWQ6ICdzNF9ibDMnLCB4OiAxNzUwLCB5T2Zmc2V0OiAyNDgsIHJlcXVpcmVzQ2hhaW46IDIgfSxcbiAgICAgIHsgaWQ6ICdzNF9ibDQnLCB4OiAyMzIwLCB5T2Zmc2V0OiAxNjAsIHJlcXVpcmVzQ2hhaW46IDEgfSxcbiAgICAgIHsgaWQ6ICdzNF9ibDUnLCB4OiAyODUwLCB5T2Zmc2V0OiAxNjIsIHJlcXVpcmVzQ2hhaW46IDIgfSxcbiAgICAgIHsgaWQ6ICdzNF9ibDYnLCB4OiAzNDEwLCB5T2Zmc2V0OiAxNDAsIHJlcXVpcmVzQ2hhaW46IDEgfSxcbiAgICBdLFxuICAgIGJ1YmJsZXM6IFtcbiAgICAgIHsgaWQ6ICdzNF9idWIxJywgeDogNzYwLCB5T2Zmc2V0OiAxMTIsIGJvYlJhbmdlOiAzMCwgc3BlZWQ6IDIuMCB9LFxuICAgICAgeyBpZDogJ3M0X2J1YjInLCB4OiAxNTMwLCB5T2Zmc2V0OiAxMTUsIGJvYlJhbmdlOiAzMiwgc3BlZWQ6IDIuMiB9LFxuICAgICAgeyBpZDogJ3M0X2J1YjMnLCB4OiAyNTg1LCB5T2Zmc2V0OiAxMjIsIGJvYlJhbmdlOiAzNCwgc3BlZWQ6IDIuMyB9LFxuICAgIF0sXG4gICAgY3VycmVudHM6IFtcbiAgICAgIHsgaWQ6ICdzNF9jdXIxJywgeDogMTI0MCwgd2lkdGg6IDMzMCwgZm9yY2VYOiAtODAgfSxcbiAgICAgIHsgaWQ6ICdzNF9jdXIyJywgeDogMjgzMCwgd2lkdGg6IDM0MCwgZm9yY2VYOiA4NSB9LFxuICAgIF0sXG4gIH0sXG5dO1xuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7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QUFTO0FBQUEsUUFDNUQsRUFBRSxJQUFJLFNBQVMsR0FBRyxLQUFLLFNBQVMsSUFBSSxPQUFPLEdBQUcsTUFBTSxTQUFTO0FBQUE7QUFBQSxRQUU3RCxFQUFFLElBQUksU0FBUyxHQUFHLEtBQUssU0FBUyxJQUFJLE9BQU8sR0FBRyxNQUFNLFNBQVM7QUFBQSxRQUM3RCxFQUFFLElBQUksU0FBUyxHQUFHLEtBQUssU0FBUyxJQUFJLE9BQU8sR0FBRyxNQUFNLFNBQVM7QUFBQTtBQUFBLFFBRTdELEVBQUUsSUFBSSxTQUFTLEdBQUcsS0FBSyxTQUFTLEdBQUcsT0FBTyxHQUFHLE1BQU0sU0FBUztBQUFBO0FBQUEsUUFFNUQsRUFBRSxJQUFJLFNBQVMsR0FBRyxNQUFNLFNBQVMsR0FBRyxPQUFPLEdBQUcsTUFBTSxTQUFTO0FBQUEsUUFDN0QsRUFBRSxJQUFJLFVBQVUsR0FBRyxNQUFNLFNBQVMsSUFBSSxPQUFPLElBQUksTUFBTSxTQUFTO0FBQUE7QUFBQSxRQUVoRSxFQUFFLElBQUksVUFBVSxHQUFHLE1BQU0sU0FBUyxLQUFLLE9BQU8sSUFBSSxNQUFNLFFBQVE7QUFBQSxRQUNoRSxFQUFFLElBQUksVUFBVSxHQUFHLE1BQU0sU0FBUyxLQUFLLE9BQU8sSUFBSSxNQUFNLFFBQVE7QUFBQTtBQUFBLFFBRWhFLEVBQUUsSUFBSSxVQUFVLEdBQUcsTUFBTSxTQUFTLEdBQUcsT0FBTyxJQUFJLE1BQU0sU0FBUztBQUFBLFFBQy9ELEVBQUUsSUFBSSxVQUFVLEdBQUcsTUFBTSxTQUFTLElBQUksT0FBTyxJQUFJLE1BQU0sT0FBTztBQUFBO0FBQUEsUUFFOUQsRUFBRSxJQUFJLFVBQVUsR0FBRyxNQUFNLFNBQVMsR0FBRyxPQUFPLElBQUksTUFBTSxTQUFTO0FBQUEsUUFDL0QsRUFBRSxJQUFJLFVBQVUsR0FBRyxNQUFNLFNBQVMsSUFBSSxPQUFPLElBQUksTUFBTSxTQUFTO0FBQUE7QUFBQSxRQUVoRSxFQUFFLElBQUksVUFBVSxHQUFHLE1BQU0sU0FBUyxHQUFHLE9BQU8sSUFBSSxNQUFNLFNBQVM7QUFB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TSxTQUFTO0FBQUEsUUFDL0QsRUFBRSxJQUFJLFVBQVUsR0FBRyxNQUFNLFNBQVMsSUFBSSxPQUFPLElBQUksTUFBTSxTQUFTO0FBQUE7QUFBQSxRQUVoRSxFQUFFLElBQUksVUFBVSxHQUFHLE1BQU0sU0FBUyxLQUFLLE9BQU8sSUFBSSxNQUFNLFFBQVE7QUFBQSxRQUNoRSxFQUFFLElBQUksVUFBVSxHQUFHLE1BQU0sU0FBUyxLQUFLLE9BQU8sSUFBSSxNQUFNLFFBQVE7QUFBQTtBQUFBLFFBRWhFLEVBQUUsSUFBSSxVQUFVLEdBQUcsTUFBTSxTQUFTLEdBQUcsT0FBTyxJQUFJLE1BQU0sU0FBUztBQUFBLFFBQy9ELEVBQUUsSUFBSSxVQUFVLEdBQUcsTUFBTSxTQUFTLElBQUksT0FBTyxJQUFJLE1BQU0sU0FBUztBQUFBO0FBQUEsUUFFaEUsRUFBRSxJQUFJLFVBQVUsR0FBRyxNQUFNLFNBQVMsSUFBSSxPQUFPLElBQUksTUFBTSxPQUFPO0FBQUEsUUFDOUQsRUFBRSxJQUFJLFVBQVUsR0FBRyxNQUFNLFNBQVMsSUFBSSxPQUFPLElBQUksTUFBTSxTQUFTO0FBQUE7QUFBQSxRQUVoRSxFQUFFLElBQUksVUFBVSxHQUFHLE1BQU0sU0FBUyxHQUFHLE9BQU8sSUFBSSxNQUFNLFNBQVM7QUFBQSxRQUMvRCxFQUFFLElBQUksVUFBVSxHQUFHLE1BQU0sU0FBUyxJQUFJLE9BQU8sSUFBSSxNQUFNLFNBQVM7QUFBQTtBQUFBLFFBRWhFLEVBQUUsSUFBSSxVQUFVLEdBQUcsTUFBTSxTQUFTLEdBQUcsT0FBTyxJQUFJLE1BQU0sU0FBUztBQUFBLFFBQy9ELEVBQUUsSUFBSSxVQUFVLEdBQUcsTUFBTSxTQUFTLElBQUksT0FBTyxJQUFJLE1BQU0sU0FBUztBQUFBO0FBQUEsUUFFaEUsRUFBRSxJQUFJLFVBQVUsR0FBRyxNQUFNLFNBQVMsSUFBSSxPQUFPLElBQUksTUFBTSxPQUFPO0FBQUEsUUFDOUQsRUFBRSxJQUFJLFVBQVUsR0FBRyxNQUFNLFNBQVMsSUFBSSxPQUFPLElBQUksTUFBTSxTQUFTO0FBQUE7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UUFFaEUsRUFBRSxJQUFJLFVBQVUsR0FBRyxNQUFNLFNBQVMsR0FBRyxPQUFPLElBQUksTUFBTSxTQUFTO0FBQUEsUUFDL0QsRUFBRSxJQUFJLFVBQVUsR0FBRyxNQUFNLFNBQVMsSUFBSSxPQUFPLElBQUksTUFBTSxPQUFPO0FBQUE7QUFBQSxRQUU5RCxFQUFFLElBQUksVUFBVSxHQUFHLE1BQU0sU0FBUyxJQUFJLE9BQU8sSUFBSSxNQUFNLFNBQVM7QUFBQTtBQUFBLFFBRWhFLEVBQUUsSUFBSSxVQUFVLEdBQUcsTUFBTSxTQUFTLEdBQUcsT0FBTyxJQUFJLE1BQU0sU0FBUztBQUFBLFFBQy9ELEVBQUUsSUFBSSxVQUFVLEdBQUcsTUFBTSxTQUFTLElBQUksT0FBTyxJQUFJLE1BQU0sU0FBUztBQUFBO0FBQUEsUUFFaEUsRUFBRSxJQUFJLFVBQVUsR0FBRyxNQUFNLFNBQVMsR0FBRyxPQUFPLElBQUksTUFBTSxTQUFTO0FBQUEsUUFDL0QsRUFBRSxJQUFJLFVBQVUsR0FBRyxNQUFNLFNBQVMsSUFBSSxPQUFPLElBQUksTUFBTSxPQUFPO0FBQUE7QUFBQSxRQUU5RCxFQUFFLElBQUksV0FBVyxHQUFHLE1BQU0sU0FBUyxJQUFJLE9BQU8sS0FBSyxNQUFNLFNBQVM7QUFBQSxRQUNsRSxFQUFFLElBQUksVUFBVSxHQUFHLE1BQU0sU0FBUyxJQUFJLE9BQU8sSUFBSSxNQUFNLFNBQVM7QUFBQTtBQUFBLFFBRWhFLEVBQUUsSUFBSSxXQUFXLEdBQUcsTUFBTSxTQUFTLEdBQUcsT0FBTyxLQUFLLE1BQU0sU0FBUztBQUFBO0FBQUEsUUFFakUsRUFBRSxJQUFJLFdBQVcsR0FBRyxNQUFNLFNBQVMsSUFBSSxPQUFPLEtBQUssTUFBTSxTQUFTO0FBQUE7QUFBQSxRQUVsRSxFQUFFLElBQUksV0FBVyxHQUFHLE1BQU0sU0FBUyxHQUFHLE9BQU8sTUFBTSxNQUFNLFFBQVEsT0FBTyxJQUFJO0FBQUEsTUFDOUU7QUFBQSxNQUNBLFVBQVU7QUFBQSxRQUNSLEVBQUUsSUFBSSxVQUFVLEdBQUcsS0FBSyxTQUFTLEtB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QUFBLE1BQ1gsY0FBYztBQUFBLE1BQ2QsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBLFNBQVM7QUFBQSxNQUNQLFNBQVM7QUFBQSxNQUNULFFBQVE7QUFBQSxRQUNOLFNBQVMsRUFBRSxHQUFHLEdBQUcsR0FBRyxLQUFLO0FBQUEsUUFDekIsT0FBTztBQUFBLE1BQ1Q7QUFBQSxJQUNGO0FBQUEsSUFDQSxPQUFPLENBQUMsV0FBVyxTQUFTO0FBQUEsSUFDNUIsV0FBVztBQUFBLE1BQ1QsVUFBVSxDQUFDLFNBQVM7QUFDbEIsdUNBQStCLElBQUk7QUFDbkMsY0FBTSxTQUFTLEtBQUs7QUFDcEIsWUFBSSxRQUFRO0FBQ1YsaUJBQU87QUFBQSxZQUNMO0FBQUEsWUFDQSxDQUFDLE9BQU87QUFDTixpQkFBRyxlQUFlO0FBQUEsWUFDcEI7QUFBQSxZQUNBO0FBQUEsVUFDRjtBQUFBLFFBQ0Y7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7QUFFQSxNQUFJLGVBQUFBLFFBQU8sS0FBSyxNQUFNOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
