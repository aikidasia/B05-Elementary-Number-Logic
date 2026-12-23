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

  // ../tmp/pf-build-phaser-shim-m2IvHI/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-m2IvHI/phaser-global-shim.cjs"(exports, module) {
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
      const bg = this.add.rectangle(w / 2, h / 2, w, h, 1445900);
      const title = this.add.text(w / 2, h / 2 - 22, "CRYSTAL FOUNDRY MATH", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "28px",
        color: "#f6b94c"
      }).setOrigin(0.5);
      const barBg = this.add.rectangle(w / 2, h / 2 + 24, 280, 14, 2891800).setStrokeStyle(2, 12092987);
      const barFill = this.add.rectangle(w / 2 - 136, h / 2 + 24, 4, 10, 16096779).setOrigin(0, 0.5);
      this.load.on("progress", (p) => {
        barFill.width = Math.max(4, 272 * p);
      });
      this.load.image("foundry_bg", "assets/backgrounds/foundry_bg.png");
      this.load.image("apprentice", "assets/sprites/apprentice.png");
      this.load.image("apprentice_cheer", "assets/sprites/apprentice_cheer.png");
      this.load.image("crystal_ones", "assets/sprites/crystal_ones.png");
      this.load.image("crystal_tens", "assets/sprites/crystal_tens.png");
      this.load.image("crystal_hundreds", "assets/sprites/crystal_hundreds.png");
      this.load.image("ingot", "assets/sprites/ingot.png");
      this.load.image("slag", "assets/sprites/slag.png");
      this.load.spritesheet("crucible", "assets/sprites/crucible_2x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("brass_lever", "assets/sprites/brass_lever_2x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
      this.load.spritesheet("apprentice_idle", "assets/sprites/apprentice_idle_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.events.once("shutdown", () => {
        bg.destroy();
        title.destroy();
        barBg.destroy();
        barFill.destroy();
      });
    }
    create() {
      if (!this.textures.exists("soft_glow")) {
        const c = this.textures.createCanvas("soft_glow", 128, 128);
        if (c) {
          const ctx = c.getContext();
          const grad = ctx.createRadialGradient(64, 64, 4, 64, 64, 62);
          grad.addColorStop(0, "rgba(255, 240, 190, 0.95)");
          grad.addColorStop(0.45, "rgba(255, 175, 65, 0.45)");
          grad.addColorStop(1, "rgba(255, 120, 20, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 128, 128);
          c.refresh();
        }
      }
      if (!this.textures.exists("spark_dot")) {
        const c = this.textures.createCanvas("spark_dot", 16, 16);
        if (c) {
          const ctx = c.getContext();
          const grad = ctx.createRadialGradient(8, 8, 1, 8, 8, 7);
          grad.addColorStop(0, "rgba(255, 255, 235, 1)");
          grad.addColorStop(0.5, "rgba(255, 185, 70, 0.85)");
          grad.addColorStop(1, "rgba(255, 90, 20, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 16, 16);
          c.refresh();
        }
      }
      if (!this.anims.exists("apprentice_idle_anim")) {
        this.anims.create({
          key: "apprentice_idle_anim",
          frames: this.anims.generateFrameNumbers("apprentice_idle", { start: 0, end: 15 }),
          frameRate: 10,
          repeat: -1
        });
      }
      const startNext = () => {
        this.scene.start("FoundryScene");
      };
      if (document.fonts && document.fonts.ready) {
        document.fonts.ready.then(startNext).catch(startNext);
      } else {
        startNext();
      }
    }
  };

  // src/scenes/FoundryScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/systems/problems.ts
  function splitDigits(n) {
    const h = Math.floor(n / 100) % 10;
    const t = Math.floor(n / 10) % 10;
    const o = n % 10;
    return [h, t, o];
  }
  var CURATED_ORDERS = [
    { a: 27, b: 16, label: "Warm-Up Smelt" },
    { a: 48, b: 35, label: "Amber Surge Order" },
    { a: 67, b: 58, label: "Double Carry Batch" },
    { a: 158, b: 167, label: "Three-Column Alloy" },
    { a: 196, b: 108, label: "Chain Regrouping!" },
    { a: 274, b: 169, label: "Master Ore Shipment" },
    { a: 385, b: 247, label: "Deep Furnace Blend" },
    { a: 469, b: 356, label: "Royal Crystal Ingot" }
  ];
  function generateOrder(orderNumber) {
    if (orderNumber <= CURATED_ORDERS.length) {
      const pick = CURATED_ORDERS[orderNumber - 1];
      return {
        id: orderNumber,
        a: pick.a,
        b: pick.b,
        sum: pick.a + pick.b,
        digitsA: splitDigits(pick.a),
        digitsB: splitDigits(pick.b),
        label: pick.label
      };
    }
    let a = 148;
    let b = 175;
    for (let attempt = 0; attempt < 40; attempt++) {
      const hA = 1 + Math.floor(Math.random() * 4);
      const hB = 1 + Math.floor(Math.random() * (8 - hA));
      const tA = 2 + Math.floor(Math.random() * 8);
      const tB = 2 + Math.floor(Math.random() * 8);
      const oA = 3 + Math.floor(Math.random() * 7);
      const oB = 3 + Math.floor(Math.random() * 7);
      const candA = hA * 100 + tA * 10 + oA;
      const candB = hB * 100 + tB * 10 + oB;
      const sum = candA + candB;
      const onesCarry = oA + oB >= 10;
      const tensCarry = tA + tB + (onesCarry ? 1 : 0) >= 10;
      if (sum <= 999 && (onesCarry || tensCarry)) {
        a = candA;
        b = candB;
        break;
      }
    }
    return {
      id: orderNumber,
      a,
      b,
      sum: a + b,
      digitsA: splitDigits(a),
      digitsB: splitDigits(b),
      label: `Foundry Order #${orderNumber}`
    };
  }
  function checkForgeReadiness(columns, targetSum, slagCount) {
    const currentWeight = columns[0].count * 100 + columns[1].count * 10 + columns[2].count;
    if (slagCount > 0) {
      return {
        ok: false,
        reason: "Clean up the molten slag first!",
        currentWeight
      };
    }
    for (let i = 2; i >= 0; i--) {
      const col = columns[i];
      if (col.count >= 10) {
        const nextName = i === 2 ? "TENS" : "HUNDREDS";
        return {
          ok: false,
          reason: `${col.name} has ${col.count}! Pull the 10\u21921 lever to regroup into ${nextName}!`,
          currentWeight
        };
      }
    }
    const unpoured = columns.filter((c) => !c.poured);
    if (unpoured.length > 0) {
      const nextCol = unpoured[unpoured.length - 1];
      return {
        ok: false,
        reason: `Pour the ${nextCol.name} chute first!`,
        currentWeight
      };
    }
    if (currentWeight !== targetSum) {
      return {
        ok: false,
        reason: `Weight is ${currentWeight}, but order needs ${targetSum}!`,
        currentWeight
      };
    }
    return {
      ok: true,
      reason: `Exact weight ${targetSum} verified!`,
      currentWeight
    };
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
  var TRACKS = {
    bgm: "assets/audio/foundry_bgm.mp3",
    pour: "assets/audio/sfx_pour.wav",
    lever: "assets/audio/sfx_lever.wav",
    smelt: "assets/audio/sfx_smelt.wav",
    alarm: "assets/audio/sfx_alarm.wav",
    meltdown: "assets/audio/sfx_meltdown.wav",
    tap: "assets/audio/sfx_tap.wav",
    forge: "assets/audio/sfx_forge.wav",
    error: "assets/audio/sfx_error.wav"
  };
  var FoundryAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "crystal_foundry_muted",
        defaultSfxMinGapMs: 55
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
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.audio.unlock();
      this.audio.playSfx(key, opts);
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
    dispose() {
      this.audio.dispose();
    }
  };

  // src/systems/storage.ts
  var STATS_KEY = "crystal_foundry_stats_v1";
  var DEFAULT_STATS = {
    highScore: 0,
    bestStreak: 0,
    ordersForged: 0
  };
  async function loadFoundryStats() {
    const raw = await loadState(STATS_KEY, DEFAULT_STATS);
    return {
      highScore: Number.isFinite(raw?.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      bestStreak: Number.isFinite(raw?.bestStreak) ? Math.max(0, Number(raw.bestStreak)) : 0,
      ordersForged: Number.isFinite(raw?.ordersForged) ? Math.max(0, Number(raw.ordersForged)) : 0
    };
  }
  async function saveFoundryStats(stats) {
    await saveState(STATS_KEY, {
      highScore: Math.max(0, Math.floor(stats.highScore)),
      bestStreak: Math.max(0, Math.floor(stats.bestStreak)),
      ordersForged: Math.max(0, Math.floor(stats.ordersForged))
    });
  }

  // src/scenes/FoundryScene.ts
  var COL_META = [
    { name: "HUNDREDS", shortName: "100s", placeValue: 100, color: 3718648, hex: "#7dd3fc", tex: "crystal_hundreds" },
    { name: "TENS", shortName: "10s", placeValue: 10, color: 3462041, hex: "#6ee7b7", tex: "crystal_tens" },
    { name: "ONES", shortName: "1s", placeValue: 1, color: 16096779, hex: "#fcd34d", tex: "crystal_ones" }
  ];
  var FoundryScene = class extends import_phaser2.default.Scene {
    screenMode = "title";
    score = 0;
    streak = 0;
    stability = 100;
    // 0..100 (4 hits of 25%)
    orderNumber = 1;
    currentOrder = generateOrder(1);
    columns = [];
    slagSpills = [];
    nextSlagId = 1;
    pressureShift = "none";
    pressureTimer = 0;
    pressureCooldown = 6;
    flickerPhase = 0;
    alarmCooldown = 0;
    cheerTimer = 0;
    orderTransitioning = false;
    isTouchDevice = false;
    stats = { highScore: 0, bestStreak: 0, ordersForged: 0 };
    audio;
    // Visuals
    bgImage;
    dividersGfx;
    pipesGfx;
    colVisuals = [];
    levers = [];
    slagVisuals = /* @__PURE__ */ new Map();
    shards = [];
    embers = [];
    // Apprentice
    apprentice;
    apprenticeBaseScale = 0.5;
    // Forge station
    forgeContainer;
    forgePanelBg;
    forgeTitleText;
    forgeWeightText;
    forgeIngotPreview;
    forgeBtnBg;
    forgeBtnText;
    forgeHitZone;
    forgeGlow;
    // HUD
    hudContainer;
    hudBg;
    orderBadgeText;
    equationBg;
    equationTextA;
    equationPlus;
    equationTextB;
    equationEq;
    scoreText;
    streakText;
    stabilityBg;
    stabilityFill;
    stabilityText;
    muteBtn;
    muteBg;
    muteLabel;
    // Pressure & Feedback banners
    pressureBanner;
    pressureBannerBg;
    pressureBannerText;
    feedbackContainer;
    feedbackBg;
    feedbackText;
    feedbackTimer = 0;
    // Lighting & surge overlays
    darknessOverlay;
    surgeBorderGfx;
    lightHalos = [];
    // Overlays (Title & Game Over)
    titleOverlay;
    gameOverOverlay;
    gameOverStatsText;
    // Gamepad polling debounce
    prevGamepadButtons = [];
    // Layout metrics
    viewW = 1280;
    viewH = 720;
    uiScale = 1;
    constructor() {
      super({ key: "FoundryScene" });
    }
    init() {
      this.screenMode = "title";
      this.score = 0;
      this.streak = 0;
      this.stability = 100;
      this.orderNumber = 1;
      this.currentOrder = generateOrder(1);
      this.slagSpills = [];
      this.nextSlagId = 1;
      this.pressureShift = "none";
      this.pressureTimer = 0;
      this.pressureCooldown = 6;
      this.flickerPhase = 0;
      this.alarmCooldown = 0;
      this.cheerTimer = 0;
      this.orderTransitioning = false;
      this.feedbackTimer = 0;
      this.shards = [];
      this.embers = [];
      this.colVisuals = [];
      this.levers = [];
      this.lightHalos = [];
      this.slagVisuals.clear();
      this.prevGamepadButtons = [];
      this.isTouchDevice = typeof window !== "undefined" && (window.matchMedia?.("(pointer: coarse)").matches || "ontouchstart" in window);
    }
    create() {
      this.audio = new FoundryAudio();
      this.audio.init();
      loadFoundryStats().then((s) => {
        this.stats = s;
      });
      this.viewW = this.scale.width;
      this.viewH = this.scale.height;
      this.bgImage = this.add.image(this.viewW / 2, this.viewH / 2, "foundry_bg").setDepth(0);
      this.pipesGfx = this.add.graphics().setDepth(4);
      this.dividersGfx = this.add.graphics().setDepth(5);
      this.resetColumnsForOrder(this.currentOrder);
      for (let i = 0; i < 3; i++) {
        this.colVisuals.push(this.createColumnVisual(i));
      }
      this.levers.push(this.createLeverVisual(1));
      this.levers.push(this.createLeverVisual(2));
      this.apprentice = this.add.sprite(0, 0, "apprentice_idle", 0).setOrigin(0.5, 1).setDepth(18);
      this.apprentice.play("apprentice_idle_anim");
      this.createForgeStation();
      for (let i = 0; i < 18; i++) {
        const sp = this.add.image(Math.random() * this.viewW, Math.random() * this.viewH, "spark_dot").setDepth(15).setBlendMode(import_phaser2.default.BlendModes.ADD).setAlpha(0.5);
        this.embers.push({
          sprite: sp,
          vx: (Math.random() - 0.5) * 18,
          vy: -18 - Math.random() * 26,
          life: Math.random() * 3,
          maxLife: 2.2 + Math.random() * 2.5
        });
      }
      this.darknessOverlay = this.add.rectangle(this.viewW / 2, this.viewH / 2, this.viewW, this.viewH, 328458, 0).setDepth(55);
      for (let i = 0; i < 6; i++) {
        const halo = this.add.image(0, 0, "soft_glow").setBlendMode(import_phaser2.default.BlendModes.ADD).setDepth(56).setAlpha(0);
        this.lightHalos.push(halo);
      }
      this.surgeBorderGfx = this.add.graphics().setDepth(57);
      this.createHud();
      this.createPressureBanner();
      this.createFeedbackBanner();
      this.createTitleOverlay();
      this.createGameOverOverlay();
      this.bindKeyboard();
      this.layout(this.viewW, this.viewH);
      this.refreshAllVisuals();
      this.scale.on("resize", this.handleResize, this);
      this.exposeGameHandle();
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
        this.input.keyboard?.removeAllListeners();
        this.audio?.dispose();
      });
    }
    handleResize(gameSize) {
      if (!this.scene?.isActive()) return;
      this.layout(gameSize.width, gameSize.height);
      this.refreshAllVisuals();
    }
    createColumnVisual(index) {
      const meta = COL_META[index];
      const container = this.add.container(0, 0).setDepth(10);
      const headerBg = this.add.graphics();
      const headerText = this.add.text(0, 0, meta.name, {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "18px",
        color: meta.hex,
        stroke: "#120b07",
        strokeThickness: 4
      }).setOrigin(0.5);
      const subText = this.add.text(0, 0, meta.shortName, {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "13px",
        color: "#e7d5bc"
      }).setOrigin(0.5);
      const chuteBtn = this.add.container(0, 0);
      const chuteBg = this.add.graphics();
      const chuteDigits = this.add.text(0, -10, "0 + 0", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "20px",
        color: "#fff7e6",
        stroke: "#160d07",
        strokeThickness: 4
      }).setOrigin(0.5);
      const chuteLabel = this.add.text(0, 13, "POUR", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        color: "#fde68a"
      }).setOrigin(0.5);
      chuteBtn.add([chuteBg, chuteDigits, chuteLabel]);
      chuteBtn.setInteractive(new import_phaser2.default.Geom.Rectangle(-70, -32, 140, 64), import_phaser2.default.Geom.Rectangle.Contains);
      chuteBtn.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        if (this.screenMode === "playing") {
          this.handleChuteTap(index);
        }
      });
      const crucibleGlow = this.add.image(0, 0, "soft_glow").setBlendMode(import_phaser2.default.BlendModes.ADD).setTint(meta.color).setAlpha(0.32);
      const crucible = this.add.sprite(0, 0, "crucible", 0).setOrigin(0.5, 0.5);
      const crystalLayer = this.add.container(0, 0);
      const countBadgeBg = this.add.graphics();
      const countText = this.add.text(0, 0, "0", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "30px",
        color: "#fff8eb",
        stroke: "#120a06",
        strokeThickness: 5
      }).setOrigin(0.5);
      const overheatBarBg = this.add.graphics();
      const overheatBarFill = this.add.graphics();
      const overheatText = this.add.text(0, 0, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        color: "#fecaca",
        stroke: "#240505",
        strokeThickness: 4
      }).setOrigin(0.5);
      container.add([
        headerBg,
        headerText,
        subText,
        crucibleGlow,
        crystalLayer,
        crucible,
        countBadgeBg,
        countText,
        overheatBarBg,
        overheatBarFill,
        overheatText,
        chuteBtn
      ]);
      return {
        container,
        headerBg,
        headerText,
        subText,
        chuteBtn,
        chuteBg,
        chuteLabel,
        chuteDigits,
        crucible,
        crucibleGlow,
        crystalLayer,
        countBadgeBg,
        countText,
        overheatBarBg,
        overheatBarFill,
        overheatText,
        colX: 0,
        crucibleY: 0,
        chuteY: 0
      };
    }
    createLeverVisual(fromCol) {
      const container = this.add.container(0, 0).setDepth(22);
      const glow = this.add.image(0, 0, "soft_glow").setBlendMode(import_phaser2.default.BlendModes.ADD).setTint(16763210).setAlpha(0);
      const sprite = this.add.sprite(0, 0, "brass_lever", 0).setOrigin(0.5);
      const badgeBg = this.add.graphics();
      const badgeText = this.add.text(0, 0, "\u2190 10\u21921", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        color: "#fef3c7",
        stroke: "#1c1008",
        strokeThickness: 4
      }).setOrigin(0.5);
      const hitZone = this.add.zone(0, 0, 88, 108).setInteractive({ useHandCursor: true });
      hitZone.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        if (this.screenMode === "playing") {
          this.pullCarryLever(fromCol);
        }
      });
      container.add([glow, sprite, badgeBg, badgeText, hitZone]);
      return {
        fromCol,
        container,
        glow,
        sprite,
        badgeBg,
        badgeText,
        hitZone,
        pulledTimer: 0
      };
    }
    createForgeStation() {
      this.forgeContainer = this.add.container(0, 0).setDepth(16);
      this.forgePanelBg = this.add.graphics();
      this.forgeGlow = this.add.image(0, 0, "soft_glow").setBlendMode(import_phaser2.default.BlendModes.ADD).setTint(3462041).setAlpha(0);
      this.forgeTitleText = this.add.text(0, 0, "INGOT WEIGHT", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        color: "#f3d29c",
        stroke: "#160d07",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.forgeWeightText = this.add.text(0, 0, "000", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "36px",
        color: "#fff8e7",
        stroke: "#160d07",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.forgeIngotPreview = this.add.image(0, 0, "ingot").setOrigin(0.5);
      this.forgeBtnBg = this.add.graphics();
      this.forgeBtnText = this.add.text(0, 0, "FORGE INGOT", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "17px",
        color: "#fffbeb",
        stroke: "#18100a",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.forgeHitZone = this.add.zone(0, 0, 160, 64).setInteractive({ useHandCursor: true });
      this.forgeHitZone.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        if (this.screenMode === "playing") {
          this.attemptForgeIngot();
        }
      });
      this.forgeContainer.add([
        this.forgePanelBg,
        this.forgeGlow,
        this.forgeTitleText,
        this.forgeWeightText,
        this.forgeIngotPreview,
        this.forgeBtnBg,
        this.forgeBtnText,
        this.forgeHitZone
      ]);
    }
    createHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(70);
      this.hudBg = this.add.graphics();
      this.orderBadgeText = this.add.text(0, 0, "ORDER #1", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "18px",
        color: "#fbbf24",
        stroke: "#120b07",
        strokeThickness: 4
      }).setOrigin(0, 0.5);
      this.equationBg = this.add.graphics();
      this.equationTextA = this.add.text(0, 0, "27", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "26px",
        color: "#fde68a",
        stroke: "#120b07",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.equationPlus = this.add.text(0, 0, "+", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "24px",
        color: "#cbd5e1"
      }).setOrigin(0.5);
      this.equationTextB = this.add.text(0, 0, "16", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "26px",
        color: "#7dd3fc",
        stroke: "#120b07",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.equationEq = this.add.text(0, 0, "= ?", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "24px",
        color: "#6ee7b7"
      }).setOrigin(0.5);
      this.scoreText = this.add.text(0, 0, "SCORE 0", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "17px",
        color: "#fff7e6"
      }).setOrigin(0.5);
      this.streakText = this.add.text(0, 0, "STREAK 0", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "15px",
        color: "#6ee7b7"
      }).setOrigin(0.5);
      this.stabilityBg = this.add.graphics();
      this.stabilityFill = this.add.graphics();
      this.stabilityText = this.add.text(0, 0, "STABILITY 100%", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        color: "#fef3c7",
        stroke: "#140c08",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.muteBtn = this.add.container(0, 0);
      this.muteBg = this.add.graphics();
      this.muteLabel = this.add.text(0, 0, "SFX", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "14px",
        color: "#fef3c7"
      }).setOrigin(0.5);
      this.muteBtn.add([this.muteBg, this.muteLabel]);
      this.muteBtn.setInteractive(new import_phaser2.default.Geom.Rectangle(-24, -22, 48, 44), import_phaser2.default.Geom.Rectangle.Contains);
      this.muteBtn.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        const muted = this.audio.toggleMute();
        this.muteLabel.setText(muted ? "MUTE" : "SFX");
        this.drawMuteButton();
      });
      this.hudContainer.add([
        this.hudBg,
        this.orderBadgeText,
        this.equationBg,
        this.equationTextA,
        this.equationPlus,
        this.equationTextB,
        this.equationEq,
        this.scoreText,
        this.streakText,
        this.stabilityBg,
        this.stabilityFill,
        this.stabilityText,
        this.muteBtn
      ]);
    }
    createPressureBanner() {
      this.pressureBanner = this.add.container(0, 0).setDepth(72).setVisible(false);
      this.pressureBannerBg = this.add.graphics();
      this.pressureBannerText = this.add.text(0, 0, "", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "16px",
        color: "#fffbeb",
        stroke: "#1e0804",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.pressureBanner.add([this.pressureBannerBg, this.pressureBannerText]);
    }
    createFeedbackBanner() {
      this.feedbackContainer = this.add.container(0, 0).setDepth(74).setVisible(false);
      this.feedbackBg = this.add.graphics();
      this.feedbackText = this.add.text(0, 0, "", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "16px",
        color: "#fffbeb",
        stroke: "#120a06",
        strokeThickness: 3
      }).setOrigin(0.5);
      this.feedbackContainer.add([this.feedbackBg, this.feedbackText]);
    }
    createTitleOverlay() {
      this.titleOverlay = this.add.container(0, 0).setDepth(90);
      const dim = this.add.rectangle(0, 0, 100, 100, 854022, 0.62).setName("dim");
      const card = this.add.graphics().setName("card");
      const title = this.add.text(0, -108, "CRYSTAL FOUNDRY MATH", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "42px",
        color: "#fbbf24",
        stroke: "#1b0f07",
        strokeThickness: 7
      }).setOrigin(0.5).setName("title");
      const subtitle = this.add.text(0, -60, "REGROUPING FOUNDRY  \u2022  GRADE 2\u20133 ADDITION", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "17px",
        color: "#7dd3fc",
        stroke: "#120b07",
        strokeThickness: 4
      }).setOrigin(0.5).setName("subtitle");
      const howTo = this.add.text(
        0,
        -6,
        "1. Pour Ore Chutes into Ones, Tens & Hundreds\n2. Pull Brass 10\u21921 Levers before 10+ crystals overheat!\n3. Pull Forge Ingot to verify the exact sum!",
        {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: "16px",
          color: "#f5e6d3",
          align: "center",
          lineSpacing: 6
        }
      ).setOrigin(0.5).setName("howto");
      const startBtnBg = this.add.graphics().setName("startBtnBg");
      const startBtnText = this.add.text(0, 92, "START SHIFT", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "24px",
        color: "#fffbeb",
        stroke: "#241205",
        strokeThickness: 5
      }).setOrigin(0.5).setName("startBtnText");
      const startZone = this.add.zone(0, 92, 260, 66).setInteractive({ useHandCursor: true }).setName("startZone");
      startZone.on("pointerdown", () => {
        this.startShift();
      });
      const controlsHint = this.add.text(
        0,
        142,
        this.isTouchDevice ? "Tap Chutes, Carry Levers & Forge Ingot" : "Click or use Keys: [1/2/3] Pour  \u2022  [J/K] Carry  \u2022  [Space] Forge",
        {
          fontFamily: '"Varela Round", sans-serif',
          fontSize: "14px",
          color: "#d6c1a7"
        }
      ).setOrigin(0.5).setName("controlsHint");
      this.titleOverlay.add([dim, card, title, subtitle, howTo, startBtnBg, startBtnText, startZone, controlsHint]);
    }
    createGameOverOverlay() {
      this.gameOverOverlay = this.add.container(0, 0).setDepth(92).setVisible(false);
      const dim = this.add.rectangle(0, 0, 100, 100, 853766, 0.72).setName("goDim");
      const card = this.add.graphics().setName("goCard");
      const heading = this.add.text(0, -96, "FURNACE MELTDOWN!", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "38px",
        color: "#f87171",
        stroke: "#1d0707",
        strokeThickness: 6
      }).setOrigin(0.5).setName("goHeading");
      this.gameOverStatsText = this.add.text(0, -10, "", {
        fontFamily: '"Varela Round", sans-serif',
        fontSize: "18px",
        color: "#fef3c7",
        align: "center",
        lineSpacing: 8
      }).setOrigin(0.5).setName("goStats");
      const retryBg = this.add.graphics().setName("retryBg");
      const retryText = this.add.text(0, 94, "NEW SHIFT", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "22px",
        color: "#fffbeb",
        stroke: "#241205",
        strokeThickness: 5
      }).setOrigin(0.5).setName("retryText");
      const retryZone = this.add.zone(0, 94, 240, 62).setInteractive({ useHandCursor: true }).setName("retryZone");
      retryZone.on("pointerdown", () => {
        this.startShift();
      });
      this.gameOverOverlay.add([dim, card, heading, this.gameOverStatsText, retryBg, retryText, retryZone]);
    }
    bindKeyboard() {
      const kb = this.input.keyboard;
      if (!kb) return;
      kb.on("keydown", (ev) => {
        if (this.screenMode === "title" || this.screenMode === "gameover") {
          if (ev.code === "Space" || ev.code === "Enter") {
            this.startShift();
          }
          return;
        }
        if (this.screenMode !== "playing") return;
        this.audio.unlockAndStartBgm();
        if (ev.code === "Digit1" || ev.code === "KeyA") this.handleChuteTap(0);
        else if (ev.code === "Digit2" || ev.code === "KeyS") this.handleChuteTap(1);
        else if (ev.code === "Digit3" || ev.code === "KeyD") this.handleChuteTap(2);
        else if (ev.code === "KeyJ" || ev.code === "KeyQ") this.pullCarryLever(1);
        else if (ev.code === "KeyK" || ev.code === "KeyE") this.pullCarryLever(2);
        else if (ev.code === "Space" || ev.code === "Enter") this.attemptForgeIngot();
        else if (ev.code === "KeyC") this.cleanFirstSlag();
        else if (ev.code === "KeyM") {
          const muted = this.audio.toggleMute();
          this.muteLabel.setText(muted ? "MUTE" : "SFX");
          this.drawMuteButton();
        }
      });
    }
    // ==================== RESPONSIVE LAYOUT ====================
    layout(w, h) {
      this.viewW = w;
      this.viewH = h;
      const isCompact = w < 920 || h < 460;
      this.uiScale = import_phaser2.default.Math.Clamp(Math.min(w / 1280, h / 720), 0.56, 1.15);
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w / 2, h / 2).setScale(bgScale);
      const hudH = Math.max(54, Math.min(76, h * 0.125));
      this.hudBg.clear();
      this.hudBg.fillStyle(1445643, 0.92);
      this.hudBg.fillRect(0, 0, w, hudH);
      this.hudBg.lineStyle(3, 12092987, 0.9);
      this.hudBg.lineBetween(0, hudH, w, hudH);
      const leftSafe = isCompact ? 56 : 20;
      const hudMidY = hudH / 2;
      this.orderBadgeText.setPosition(leftSafe, hudMidY).setFontSize(isCompact ? "15px" : "19px");
      const eqW = isCompact ? Math.min(240, w * 0.3) : 290;
      const eqH = hudH - 12;
      const eqX = isCompact ? w * 0.37 : w * 0.4;
      this.equationBg.clear();
      this.equationBg.fillStyle(2497042, 0.96);
      this.equationBg.fillRoundedRect(eqX - eqW / 2, hudMidY - eqH / 2, eqW, eqH, 10);
      this.equationBg.lineStyle(2, 14261048, 0.95);
      this.equationBg.strokeRoundedRect(eqX - eqW / 2, hudMidY - eqH / 2, eqW, eqH, 10);
      const eqFont = isCompact ? "21px" : "27px";
      this.equationTextA.setFontSize(eqFont).setPosition(eqX - eqW * 0.28, hudMidY);
      this.equationPlus.setFontSize(eqFont).setPosition(eqX - eqW * 0.08, hudMidY);
      this.equationTextB.setFontSize(eqFont).setPosition(eqX + eqW * 0.12, hudMidY);
      this.equationEq.setFontSize(isCompact ? "19px" : "24px").setPosition(eqX + eqW * 0.34, hudMidY);
      const statsX = isCompact ? w * 0.62 : w * 0.65;
      this.scoreText.setFontSize(isCompact ? "14px" : "17px").setPosition(statsX, hudMidY - (isCompact ? 9 : 11));
      this.streakText.setFontSize(isCompact ? "13px" : "15px").setPosition(statsX, hudMidY + (isCompact ? 10 : 12));
      const stabW = isCompact ? 120 : 168;
      const stabH = isCompact ? 20 : 24;
      const stabX = w - (isCompact ? 132 : 178);
      this.stabilityBg.clear();
      this.stabilityBg.fillStyle(2758674, 1);
      this.stabilityBg.fillRoundedRect(stabX - stabW / 2, hudMidY - stabH / 2, stabW, stabH, 8);
      this.stabilityBg.lineStyle(2, 12092987, 0.9);
      this.stabilityBg.strokeRoundedRect(stabX - stabW / 2, hudMidY - stabH / 2, stabW, stabH, 8);
      this.stabilityText.setFontSize(isCompact ? "12px" : "14px").setPosition(stabX, hudMidY);
      this.drawStabilityBar(stabX, hudMidY, stabW, stabH);
      this.muteBtn.setPosition(w - 34, hudMidY);
      this.drawMuteButton();
      const playTop = hudH + (isCompact ? 26 : 36);
      const playBottom = h - 10;
      const playH = playBottom - playTop;
      const appX = w * 0.085;
      const colsLeft = w * 0.165;
      const colsRight = w * 0.785;
      const colsW = colsRight - colsLeft;
      const colSpan = colsW / 3;
      const forgeX = w * 0.89;
      this.apprenticeBaseScale = import_phaser2.default.Math.Clamp(playH * 0.62 / 340, 0.34, 0.72);
      this.apprentice.setPosition(appX, playBottom - playH * 0.04).setScale(this.apprenticeBaseScale);
      const headerY = playTop + playH * 0.075;
      const chuteY = playTop + playH * 0.245;
      const crucibleY = playTop + playH * 0.65;
      const gaugeY = playTop + playH * 0.885;
      this.dividersGfx.clear();
      this.pipesGfx.clear();
      const pipeY = crucibleY - playH * 0.17;
      this.pipesGfx.lineStyle(Math.max(8, 13 * this.uiScale), 7884833, 0.95);
      this.pipesGfx.lineBetween(colsLeft + colSpan * 0.5, pipeY, colsLeft + colSpan * 2.5, pipeY);
      this.pipesGfx.lineStyle(Math.max(3, 5 * this.uiScale), 14394442, 0.9);
      this.pipesGfx.lineBetween(colsLeft + colSpan * 0.5, pipeY - 2, colsLeft + colSpan * 2.5, pipeY - 2);
      for (let d = 0; d <= 3; d++) {
        const dx = colsLeft + d * colSpan;
        this.dividersGfx.fillStyle(2037523, 0.92);
        this.dividersGfx.fillRect(dx - 5, playTop + 4, 10, playH - 8);
        this.dividersGfx.lineStyle(2, 13079102, 0.85);
        this.dividersGfx.lineBetween(dx - 5, playTop + 4, dx - 5, playBottom - 4);
        this.dividersGfx.lineBetween(dx + 5, playTop + 4, dx + 5, playBottom - 4);
        this.dividersGfx.fillStyle(15054953, 0.9);
        for (let ry = playTop + 20; ry < playBottom - 16; ry += 46) {
          this.dividersGfx.fillCircle(dx, ry, 2.5);
        }
      }
      const crucibleScale = import_phaser2.default.Math.Clamp(Math.min(colSpan * 0.72 / 256, playH * 0.42 / 256), 0.38, 0.82);
      const chuteW = Math.min(colSpan * 0.78, 152);
      const chuteH = Math.max(46, Math.min(62, playH * 0.135));
      for (let i = 0; i < 3; i++) {
        const cv = this.colVisuals[i];
        const cx = colsLeft + colSpan * (i + 0.5);
        cv.colX = cx;
        cv.crucibleY = crucibleY;
        cv.chuteY = chuteY;
        cv.container.setPosition(0, 0);
        const hw = Math.min(colSpan * 0.84, 174);
        const hh = Math.max(34, playH * 0.095);
        cv.headerBg.clear();
        cv.headerBg.fillStyle(1839886, 0.92);
        cv.headerBg.fillRoundedRect(cx - hw / 2, headerY - hh / 2, hw, hh, 8);
        cv.headerBg.lineStyle(2, COL_META[i].color, 0.88);
        cv.headerBg.strokeRoundedRect(cx - hw / 2, headerY - hh / 2, hw, hh, 8);
        cv.headerText.setPosition(cx, headerY - hh * 0.15).setFontSize(isCompact ? "14px" : "18px");
        cv.subText.setPosition(cx, headerY + hh * 0.26).setFontSize(isCompact ? "11px" : "13px");
        cv.chuteBtn.setPosition(cx, chuteY);
        cv.chuteBtn.input?.hitArea.setTo(-chuteW / 2, -chuteH / 2, chuteW, chuteH);
        cv.chuteDigits.setFontSize(isCompact ? "16px" : "20px").setPosition(0, -chuteH * 0.17);
        cv.chuteLabel.setFontSize(isCompact ? "12px" : "14px").setPosition(0, chuteH * 0.22);
        cv.crucible.setPosition(cx, crucibleY).setScale(crucibleScale);
        cv.crucibleGlow.setPosition(cx, crucibleY - 22 * crucibleScale).setScale(crucibleScale * 2.2);
        cv.crystalLayer.setPosition(cx, crucibleY - 84 * crucibleScale);
        const badgeR = Math.max(20, 27 * crucibleScale);
        cv.countBadgeBg.setPosition(cx, crucibleY + 14 * crucibleScale);
        cv.countText.setPosition(cx, crucibleY + 14 * crucibleScale).setFontSize(isCompact ? "22px" : "30px");
        this.drawCountBadge(cv, this.columns[i], badgeR);
        cv.overheatBarBg.setPosition(cx, gaugeY);
        cv.overheatBarFill.setPosition(cx, gaugeY);
        cv.overheatText.setPosition(cx, gaugeY + 16).setFontSize(isCompact ? "12px" : "14px");
      }
      const leverScale = import_phaser2.default.Math.Clamp(crucibleScale * 0.56, 0.24, 0.44);
      for (const lv of this.levers) {
        const dividerIdx = lv.fromCol === 1 ? 1 : 2;
        const lx = colsLeft + dividerIdx * colSpan;
        const ly = crucibleY - playH * 0.05;
        lv.container.setPosition(lx, ly);
        lv.sprite.setScale(leverScale);
        lv.glow.setScale(leverScale * 2.8);
        lv.badgeText.setPosition(0, 46 * leverScale + 18).setFontSize(isCompact ? "12px" : "14px");
        lv.hitZone.setSize(Math.max(64, colSpan * 0.42), Math.max(78, playH * 0.24));
      }
      const forgeW = Math.max(138, w * 0.185);
      const forgeH = playH * 0.82;
      const forgeY = playTop + playH * 0.5;
      this.forgeContainer.setPosition(forgeX, forgeY);
      this.forgePanelBg.clear();
      this.forgePanelBg.fillStyle(1708557, 0.92);
      this.forgePanelBg.fillRoundedRect(-forgeW / 2, -forgeH / 2, forgeW, forgeH, 14);
      this.forgePanelBg.lineStyle(3, 13079102, 0.9);
      this.forgePanelBg.strokeRoundedRect(-forgeW / 2, -forgeH / 2, forgeW, forgeH, 14);
      this.forgeTitleText.setPosition(0, -forgeH * 0.38).setFontSize(isCompact ? "13px" : "16px");
      this.forgeWeightText.setPosition(0, -forgeH * 0.22).setFontSize(isCompact ? "28px" : "38px");
      this.forgeIngotPreview.setPosition(0, forgeH * 0.02).setScale(import_phaser2.default.Math.Clamp(forgeH * 0.3 / 256, 0.24, 0.46));
      this.forgeGlow.setPosition(0, forgeH * 0.02).setScale(1.3 * this.uiScale);
      const fBtnW = forgeW - 20;
      const fBtnH = Math.max(46, Math.min(62, forgeH * 0.18));
      const fBtnY = forgeH * 0.34;
      this.forgeBtnText.setPosition(0, fBtnY).setFontSize(isCompact ? "14px" : "17px");
      this.forgeHitZone.setPosition(0, fBtnY).setSize(fBtnW, fBtnH);
      this.pressureBanner.setPosition((colsLeft + colsRight) / 2, hudH + (isCompact ? 13 : 18));
      this.feedbackContainer.setPosition((colsLeft + colsRight) / 2, playBottom - 20);
      this.darknessOverlay.setPosition(w / 2, h / 2).setSize(w, h);
      for (let i = 0; i < 3; i++) {
        this.lightHalos[i].setPosition(this.colVisuals[i].colX, crucibleY - 12).setTint(COL_META[i].color).setScale(crucibleScale * 2.8);
      }
      this.lightHalos[3].setPosition(this.levers[0].container.x, this.levers[0].container.y).setTint(16763210).setScale(1.1);
      this.lightHalos[4].setPosition(this.levers[1].container.x, this.levers[1].container.y).setTint(16763210).setScale(1.1);
      this.lightHalos[5].setPosition(forgeX, forgeY).setTint(3462041).setScale(1.5);
      for (const sp of this.slagSpills) {
        const sv = this.slagVisuals.get(sp.id);
        if (sv) {
          sv.container.setPosition(colsLeft + sp.xNorm * colsW, playBottom - 44 - sp.yNorm * 45);
        }
      }
      this.layoutOverlays(w, h, isCompact);
    }
    layoutOverlays(w, h, isCompact) {
      this.titleOverlay.setPosition(w / 2, h / 2);
      const dim = this.titleOverlay.getByName("dim");
      dim.setSize(w, h);
      const cardW = Math.min(w - 32, isCompact ? 560 : 660);
      const cardH = Math.min(h - 24, isCompact ? 320 : 370);
      const card = this.titleOverlay.getByName("card");
      card.clear();
      card.fillStyle(1708300, 0.94);
      card.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 18);
      card.lineStyle(4, 14261048, 1);
      card.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 18);
      const title = this.titleOverlay.getByName("title");
      const sub = this.titleOverlay.getByName("subtitle");
      const howTo = this.titleOverlay.getByName("howto");
      const startBtnBg = this.titleOverlay.getByName("startBtnBg");
      const startBtnText = this.titleOverlay.getByName("startBtnText");
      const startZone = this.titleOverlay.getByName("startZone");
      const controlsHint = this.titleOverlay.getByName("controlsHint");
      title.setFontSize(isCompact ? "28px" : "42px").setY(-cardH * 0.32);
      sub.setFontSize(isCompact ? "13px" : "16px").setY(-cardH * 0.17);
      howTo.setFontSize(isCompact ? "13px" : "16px").setY(cardH * 0.01);
      const btnW = 240;
      const btnH = isCompact ? 50 : 60;
      const btnY = cardH * 0.26;
      startBtnBg.clear();
      startBtnBg.fillStyle(14251782, 1);
      startBtnBg.fillRoundedRect(-btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
      startBtnBg.lineStyle(3, 16707722, 1);
      startBtnBg.strokeRoundedRect(-btnW / 2, btnY - btnH / 2, btnW, btnH, 12);
      startBtnText.setFontSize(isCompact ? "20px" : "24px").setY(btnY);
      startZone.setPosition(0, btnY).setSize(btnW, btnH);
      controlsHint.setFontSize(isCompact ? "12px" : "14px").setY(cardH * 0.42);
      this.gameOverOverlay.setPosition(w / 2, h / 2);
      const goDim = this.gameOverOverlay.getByName("goDim");
      goDim.setSize(w, h);
      const goW = Math.min(w - 32, 520);
      const goH = Math.min(h - 28, isCompact ? 290 : 340);
      const goCard = this.gameOverOverlay.getByName("goCard");
      goCard.clear();
      goCard.fillStyle(1707532, 0.95);
      goCard.fillRoundedRect(-goW / 2, -goH / 2, goW, goH, 18);
      goCard.lineStyle(4, 15680580, 1);
      goCard.strokeRoundedRect(-goW / 2, -goH / 2, goW, goH, 18);
      const goHead = this.gameOverOverlay.getByName("goHeading");
      const retryBg = this.gameOverOverlay.getByName("retryBg");
      const retryText = this.gameOverOverlay.getByName("retryText");
      const retryZone = this.gameOverOverlay.getByName("retryZone");
      goHead.setFontSize(isCompact ? "28px" : "38px").setY(-goH * 0.3);
      this.gameOverStatsText.setFontSize(isCompact ? "15px" : "18px").setY(-goH * 0.02);
      const rBtnY = goH * 0.3;
      retryBg.clear();
      retryBg.fillStyle(14251782, 1);
      retryBg.fillRoundedRect(-115, rBtnY - 27, 230, 54, 12);
      retryBg.lineStyle(3, 16707722, 1);
      retryBg.strokeRoundedRect(-115, rBtnY - 27, 230, 54, 12);
      retryText.setY(rBtnY);
      retryZone.setPosition(0, rBtnY).setSize(230, 54);
    }
    // ==================== GAME FLOW ====================
    startShift() {
      this.audio.unlockAndStartBgm();
      this.audio.play("lever");
      this.screenMode = "playing";
      this.score = 0;
      this.streak = 0;
      this.stability = 100;
      this.orderNumber = 1;
      this.pressureShift = "none";
      this.pressureTimer = 0;
      this.pressureCooldown = 6;
      this.orderTransitioning = false;
      this.clearAllSlagVisuals();
      this.titleOverlay.setVisible(false);
      this.gameOverOverlay.setVisible(false);
      this.loadOrder(1);
      this.showFeedback("Start at ONES: tap POUR, then pull 10\u21921 if it reaches 10+!", 16096779, 4);
    }
    loadOrder(num) {
      this.orderNumber = num;
      this.currentOrder = generateOrder(num);
      this.resetColumnsForOrder(this.currentOrder);
      this.orderTransitioning = false;
      if (num === 2) {
        this.activatePressureShift("surge", 13);
      } else if (num === 3) {
        this.columns[2].jammedTaps = 3;
        this.showFeedback("CHUTE JAM! Tap the jammed ONES chute 3 times to clear it!", 16347926, 3.8);
      } else if (num === 4) {
        this.activatePressureShift("flicker", 14);
      } else if (num >= 5) {
        const jamCol = Math.random() < 0.55 ? 2 : 1;
        if (Math.random() < 0.7) {
          this.columns[jamCol].jammedTaps = 3;
        }
        if (num % 2 === 1) {
          this.activatePressureShift("surge", 12);
        } else {
          this.activatePressureShift("flicker", 13);
        }
      }
      this.refreshAllVisuals();
    }
    resetColumnsForOrder(order) {
      const baseOverheat = Math.max(7, 11.5 - this.orderNumber * 0.35);
      this.columns = [0, 1, 2].map((idx) => {
        const m = COL_META[idx];
        const bothZero = order.digitsA[idx] === 0 && order.digitsB[idx] === 0;
        return {
          index: idx,
          name: m.name,
          shortName: m.shortName,
          placeValue: m.placeValue,
          poured: bothZero && idx === 0,
          // Auto-skip Hundreds chute if 2-digit problem (0 + 0)
          count: 0,
          isOverheating: false,
          overheatTimer: baseOverheat,
          overheatMax: baseOverheat,
          jammedTaps: 0,
          ignitionFlash: 0
        };
      });
    }
    handleChuteTap(colIndex) {
      if (this.screenMode !== "playing" || this.orderTransitioning) return false;
      const col = this.columns[colIndex];
      if (!col) return false;
      if (col.jammedTaps > 0) {
        col.jammedTaps--;
        this.audio.play("tap", { rate: 0.95 + (3 - col.jammedTaps) * 0.12 });
        const cv2 = this.colVisuals[colIndex];
        this.tweens.add({
          targets: cv2.chuteBtn,
          x: cv2.colX + (Math.random() > 0.5 ? 7 : -7),
          duration: 50,
          yoyo: true,
          onComplete: () => cv2.chuteBtn.setX(cv2.colX)
        });
        this.spawnSparks(cv2.colX, cv2.chuteY, 16347926, 6);
        if (col.jammedTaps === 0) {
          this.showFeedback(`${col.name} chute unjammed! Tap again to POUR!`, 3462041, 2.2);
        }
        this.refreshColumnVisual(colIndex);
        return true;
      }
      if (col.poured) {
        this.audio.play("error", { volume: 0.35 });
        return false;
      }
      const addCount = this.currentOrder.digitsA[colIndex] + this.currentOrder.digitsB[colIndex];
      col.poured = true;
      col.count += addCount;
      this.audio.play("pour");
      const cv = this.colVisuals[colIndex];
      this.spawnPourCascade(colIndex, Math.min(addCount, 12));
      this.tweens.add({
        targets: cv.crucible,
        scaleY: cv.crucible.scaleY * 0.9,
        duration: 90,
        yoyo: true
      });
      this.checkOverheatState(colIndex);
      this.refreshAllVisuals();
      return true;
    }
    checkOverheatState(colIndex) {
      const col = this.columns[colIndex];
      if (col.count >= 10) {
        if (!col.isOverheating) {
          col.isOverheating = true;
          col.overheatTimer = col.overheatMax;
          this.audio.play("alarm", { volume: 0.55 });
          const nextName = colIndex === 2 ? "TENS" : "HUNDREDS";
          this.showFeedback(
            `${col.name} OVERHEATING (${col.count})! Pull the 10\u21921 lever into ${nextName}!`,
            15680580,
            3.2
          );
        }
      } else {
        col.isOverheating = false;
        col.overheatTimer = col.overheatMax;
      }
    }
    pullCarryLever(fromCol) {
      if (this.screenMode !== "playing" || this.orderTransitioning) return false;
      const src = this.columns[fromCol];
      const dst = this.columns[fromCol - 1];
      const lever = this.levers.find((l) => l.fromCol === fromCol);
      if (src.count < 10) {
        this.audio.play("error", { volume: 0.45 });
        this.showFeedback(
          `${src.name} only has ${src.count}. Need 10+ crystals to carry 10\u21921!`,
          16096779,
          2.4
        );
        return false;
      }
      src.count -= 10;
      dst.count += 1;
      this.score += 25;
      if (lever) {
        lever.pulledTimer = 0.45;
        lever.sprite.setFrame(1);
      }
      this.audio.play("lever");
      this.audio.play("smelt");
      this.triggerApprenticeReaction(false);
      const srcVis = this.colVisuals[fromCol];
      const dstVis = this.colVisuals[fromCol - 1];
      this.spawnSmeltArc(srcVis.colX, srcVis.crucibleY - 24, dstVis.colX, dstVis.crucibleY - 24, COL_META[fromCol - 1].color);
      this.checkOverheatState(fromCol);
      this.checkOverheatState(fromCol - 1);
      this.showFeedback(
        `Regrouped 10 ${src.name} \u2192 1 ${dst.name}!`,
        COL_META[fromCol - 1].color,
        2.2
      );
      this.refreshAllVisuals();
      return true;
    }
    attemptForgeIngot() {
      if (this.screenMode !== "playing" || this.orderTransitioning) return false;
      const check = checkForgeReadiness(this.columns, this.currentOrder.sum, this.slagSpills.length);
      if (!check.ok) {
        this.audio.play("error");
        this.showFeedback(check.reason, 15680580, 2.8);
        this.cameras.main.shake(120, 4e-3);
        return false;
      }
      this.orderTransitioning = true;
      this.streak++;
      const orderPoints = 100 + Math.min(this.streak * 25, 150);
      this.score += orderPoints;
      this.stability = Math.min(100, this.stability + 10);
      this.stats.ordersForged++;
      this.stats.highScore = Math.max(this.stats.highScore, this.score);
      this.stats.bestStreak = Math.max(this.stats.bestStreak, this.streak);
      saveFoundryStats(this.stats);
      this.audio.play("forge");
      this.triggerApprenticeReaction(true);
      this.spawnSparks(this.forgeContainer.x, this.forgeContainer.y, 16498468, 18);
      this.spawnSparks(this.forgeContainer.x, this.forgeContainer.y, 3718648, 12);
      this.tweens.add({
        targets: this.forgeIngotPreview,
        scale: this.forgeIngotPreview.scale * 1.38,
        angle: 8,
        duration: 240,
        yoyo: true,
        ease: "Back.easeOut",
        onComplete: () => this.forgeIngotPreview.setAngle(0)
      });
      this.showFeedback(
        `${this.currentOrder.a} + ${this.currentOrder.b} = ${this.currentOrder.sum}! Ingot Forged! +${orderPoints}`,
        1096065,
        2.6
      );
      this.refreshAllVisuals();
      this.time.delayedCall(1550, () => {
        if (this.screenMode === "playing") {
          this.loadOrder(this.orderNumber + 1);
        }
      });
      return true;
    }
    triggerMeltdown(colIndex) {
      const col = this.columns[colIndex];
      const cv = this.colVisuals[colIndex];
      this.audio.play("meltdown");
      this.cameras.main.shake(320, 0.012);
      this.streak = 0;
      this.stability = Math.max(0, this.stability - 25);
      const toSpawn = Math.min(2, Math.max(0, 4 - this.slagSpills.length));
      for (let s = 0; s < toSpawn; s++) {
        this.spawnSlagSpill();
      }
      for (let k = 0; k < 4; k++) {
        const shard = this.add.image(cv.colX, cv.crucibleY - 25, COL_META[colIndex].tex).setScale(0.18).setDepth(40).setTint(16739125);
        const dir = k % 2 === 0 ? -1 : 1;
        this.shards.push({
          sprite: shard,
          vx: dir * (160 + Math.random() * 190),
          vy: -(180 + Math.random() * 160),
          rotSpeed: dir * (6 + Math.random() * 6),
          life: 1.1
        });
      }
      const neighbors = [colIndex - 1, colIndex + 1].filter((i) => i >= 0 && i <= 2);
      for (const ni of neighbors) {
        const nc = this.columns[ni];
        nc.ignitionFlash = 1.6;
        if (nc.isOverheating) {
          nc.overheatTimer = Math.max(2, nc.overheatTimer - 2.5);
        }
        this.spawnSparks(this.colVisuals[ni].colX, this.colVisuals[ni].crucibleY, 15680580, 12);
      }
      col.overheatTimer = col.overheatMax * 0.78;
      this.showFeedback(
        `MELTDOWN in ${col.name}! Clean molten slag & pull 10\u21921 lever!`,
        15680580,
        3.5
      );
      if (this.stability <= 0) {
        this.triggerGameOver();
      } else {
        this.refreshAllVisuals();
      }
    }
    spawnSlagSpill() {
      const id = this.nextSlagId++;
      const xNorm = 0.14 + Math.random() * 0.72;
      const yNorm = Math.random() * 0.75;
      const spill = { id, xNorm, yNorm, tapsLeft: 2 };
      this.slagSpills.push(spill);
      const colsLeft = this.viewW * 0.165;
      const colsW = this.viewW * 0.62;
      const x = colsLeft + xNorm * colsW;
      const y = this.viewH - 54 - yNorm * 45;
      const container = this.add.container(x, y).setDepth(35);
      const sprite = this.add.image(0, 0, "slag").setScale(0.32 * this.uiScale);
      const label = this.add.text(0, -28 * this.uiScale, "TAP SLAG (2)", {
        fontFamily: '"Chakra Petch", sans-serif',
        fontSize: "13px",
        color: "#fef08a",
        stroke: "#240705",
        strokeThickness: 4
      }).setOrigin(0.5);
      container.add([sprite, label]);
      container.setInteractive(new import_phaser2.default.Geom.Rectangle(-42, -32, 84, 64), import_phaser2.default.Geom.Rectangle.Contains);
      container.on("pointerdown", () => {
        this.audio.unlockAndStartBgm();
        this.tapSlag(id);
      });
      this.slagVisuals.set(id, { id, container, sprite, label });
    }
    tapSlag(id) {
      const idx = this.slagSpills.findIndex((s) => s.id === id);
      if (idx === -1) return;
      const sp = this.slagSpills[idx];
      const sv = this.slagVisuals.get(id);
      sp.tapsLeft--;
      this.audio.play("tap", { rate: 1.15 });
      if (sv) {
        this.spawnSparks(sv.container.x, sv.container.y, 16347926, 8);
      }
      if (sp.tapsLeft <= 0) {
        this.slagSpills.splice(idx, 1);
        if (sv) {
          sv.container.destroy();
          this.slagVisuals.delete(id);
        }
        this.score += 15;
        if (this.slagSpills.length === 0) {
          this.showFeedback("Molten slag cleared!", 3462041, 1.8);
        }
      } else if (sv) {
        sv.label.setText(`TAP SLAG (${sp.tapsLeft})`);
        sv.sprite.setScale(sv.sprite.scale * 0.85);
      }
      this.refreshAllVisuals();
    }
    cleanFirstSlag() {
      if (this.slagSpills.length > 0) {
        this.tapSlag(this.slagSpills[0].id);
      }
    }
    cleanAllSlag() {
      this.clearAllSlagVisuals();
      this.refreshAllVisuals();
    }
    clearAllSlagVisuals() {
      for (const sv of this.slagVisuals.values()) {
        sv.container.destroy();
      }
      this.slagVisuals.clear();
      this.slagSpills = [];
    }
    activatePressureShift(kind, durationSec) {
      this.pressureShift = kind;
      this.pressureTimer = durationSec;
      if (kind === "surge") {
        this.audio.play("alarm", { rate: 1.25 });
        this.showPressureBanner("SURGE FLARE! OVERHEAT TIMERS 2\xD7 FASTER!", 15357964);
      } else if (kind === "flicker") {
        this.showPressureBanner("FOUNDRY LIGHTS FLICKERING \u2014 FOLLOW THE CRYSTAL GLOW!", 5195493);
      } else {
        this.pressureBanner.setVisible(false);
      }
    }
    showPressureBanner(msg, color) {
      this.pressureBannerText.setText(msg);
      const padX = 20;
      const bw = Math.min(this.viewW - 40, this.pressureBannerText.width + padX * 2);
      const bh = 30;
      this.pressureBannerBg.clear();
      this.pressureBannerBg.fillStyle(color, 0.92);
      this.pressureBannerBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
      this.pressureBannerBg.lineStyle(2, 16708551, 0.9);
      this.pressureBannerBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 8);
      this.pressureBanner.setVisible(true);
    }
    showFeedback(msg, color, duration = 2.6) {
      this.feedbackText.setText(msg);
      const bw = Math.min(this.viewW - 36, this.feedbackText.width + 32);
      const bh = 34;
      this.feedbackBg.clear();
      this.feedbackBg.fillStyle(1445643, 0.94);
      this.feedbackBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      this.feedbackBg.lineStyle(2, color, 0.95);
      this.feedbackBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 10);
      this.feedbackContainer.setVisible(true).setAlpha(1);
      this.feedbackTimer = duration;
    }
    triggerApprenticeReaction(cheer) {
      if (cheer) {
        this.cheerTimer = 1.4;
        this.apprentice.stop();
        this.apprentice.setTexture("apprentice_cheer");
        this.tweens.add({
          targets: this.apprentice,
          y: this.apprentice.y - 16,
          duration: 180,
          yoyo: true,
          ease: "Quad.easeOut"
        });
      } else {
        this.tweens.add({
          targets: this.apprentice,
          scaleY: this.apprenticeBaseScale * 0.92,
          duration: 90,
          yoyo: true
        });
      }
    }
    triggerGameOver() {
      this.screenMode = "gameover";
      this.pressureShift = "none";
      this.pressureBanner.setVisible(false);
      this.darknessOverlay.setAlpha(0);
      this.surgeBorderGfx.clear();
      this.stats.highScore = Math.max(this.stats.highScore, this.score);
      this.stats.bestStreak = Math.max(this.stats.bestStreak, this.streak);
      saveFoundryStats(this.stats);
      this.gameOverStatsText.setText(
        `Orders Completed: ${this.orderNumber - 1}
Score: ${this.score}   \u2022   Best Score: ${this.stats.highScore}
Best Streak: ${this.stats.bestStreak}`
      );
      this.gameOverOverlay.setVisible(true);
    }
    // ==================== VFX HELPERS ====================
    spawnPourCascade(colIndex, count) {
      const cv = this.colVisuals[colIndex];
      const tex = COL_META[colIndex].tex;
      for (let i = 0; i < count; i++) {
        const drop = this.add.image(cv.colX + (Math.random() - 0.5) * 34, cv.chuteY + 20, tex).setScale(0.16 * this.uiScale).setDepth(28);
        this.tweens.add({
          targets: drop,
          y: cv.crucibleY - 22,
          angle: (Math.random() - 0.5) * 90,
          duration: 220 + i * 28,
          ease: "Quad.easeIn",
          onComplete: () => {
            this.spawnSparks(drop.x, drop.y, COL_META[colIndex].color, 2);
            drop.destroy();
          }
        });
      }
    }
    spawnSmeltArc(x1, y1, x2, y2, color) {
      const orb = this.add.image(x1, y1, "soft_glow").setBlendMode(import_phaser2.default.BlendModes.ADD).setTint(color).setScale(0.7).setDepth(38);
      const midX = (x1 + x2) / 2;
      const midY = Math.min(y1, y2) - 90 * this.uiScale;
      const curve = new import_phaser2.default.Curves.QuadraticBezier(
        new import_phaser2.default.Math.Vector2(x1, y1),
        new import_phaser2.default.Math.Vector2(midX, midY),
        new import_phaser2.default.Math.Vector2(x2, y2)
      );
      const follower = { t: 0 };
      this.tweens.add({
        targets: follower,
        t: 1,
        duration: 360,
        ease: "Cubic.easeInOut",
        onUpdate: () => {
          const pt = curve.getPoint(follower.t);
          orb.setPosition(pt.x, pt.y);
        },
        onComplete: () => {
          this.spawnSparks(x2, y2, color, 12);
          orb.destroy();
        }
      });
    }
    spawnSparks(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const sp = this.add.image(x, y, "spark_dot").setBlendMode(import_phaser2.default.BlendModes.ADD).setTint(color).setScale(0.7 + Math.random() * 0.7).setDepth(42);
        const ang = Math.random() * Math.PI * 2;
        const spd = 40 + Math.random() * 120;
        this.tweens.add({
          targets: sp,
          x: x + Math.cos(ang) * spd,
          y: y + Math.sin(ang) * spd - 20,
          alpha: 0,
          scale: 0.1,
          duration: 320 + Math.random() * 240,
          ease: "Quad.easeOut",
          onComplete: () => sp.destroy()
        });
      }
    }
    // ==================== VISUAL REFRESH ====================
    refreshAllVisuals() {
      this.orderBadgeText.setText(`ORDER #${this.orderNumber}`);
      this.equationTextA.setText(`${this.currentOrder.a}`);
      this.equationTextB.setText(`${this.currentOrder.b}`);
      this.scoreText.setText(`SCORE ${this.score}`);
      this.streakText.setText(`STREAK \xD7${Math.max(1, this.streak)}`);
      this.stabilityText.setText(`STABILITY ${Math.round(this.stability)}%`);
      const isCompact = this.viewW < 920 || this.viewH < 460;
      const hudH = Math.max(54, Math.min(76, this.viewH * 0.125));
      const stabW = isCompact ? 120 : 168;
      const stabH = isCompact ? 20 : 24;
      const stabX = this.viewW - (isCompact ? 132 : 178);
      this.drawStabilityBar(stabX, hudH / 2, stabW, stabH);
      for (let i = 0; i < 3; i++) {
        this.refreshColumnVisual(i);
      }
      for (const lv of this.levers) {
        const ready = this.columns[lv.fromCol].count >= 10;
        lv.badgeBg.clear();
        lv.badgeBg.fillStyle(ready ? 14251782 : 2365714, 0.95);
        lv.badgeBg.fillRoundedRect(-38, lv.badgeText.y - 13, 76, 26, 7);
        lv.badgeBg.lineStyle(2, ready ? 16707722 : 9069620, 1);
        lv.badgeBg.strokeRoundedRect(-38, lv.badgeText.y - 13, 76, 26, 7);
        lv.badgeText.setColor(ready ? "#ffffff" : "#b89f82");
        lv.glow.setAlpha(ready ? 0.65 : 0);
      }
      const check = checkForgeReadiness(this.columns, this.currentOrder.sum, this.slagSpills.length);
      this.forgeWeightText.setText(`${check.currentWeight}`);
      this.forgeWeightText.setColor(check.ok ? "#6ee7b7" : "#fff8e7");
      const forgeW = Math.max(138, this.viewW * 0.185);
      const playH = this.viewH - hudH - 20;
      const forgeH = playH * 0.82;
      const fBtnW = forgeW - 20;
      const fBtnH = Math.max(46, Math.min(62, forgeH * 0.18));
      const fBtnY = forgeH * 0.34;
      this.forgeBtnBg.clear();
      this.forgeBtnBg.fillStyle(check.ok ? 366185 : 4929062, 1);
      this.forgeBtnBg.fillRoundedRect(-fBtnW / 2, fBtnY - fBtnH / 2, fBtnW, fBtnH, 10);
      this.forgeBtnBg.lineStyle(2.5, check.ok ? 11006928 : 10122565, 1);
      this.forgeBtnBg.strokeRoundedRect(-fBtnW / 2, fBtnY - fBtnH / 2, fBtnW, fBtnH, 10);
      this.forgeGlow.setAlpha(check.ok ? 0.55 : 0.08);
      this.forgeIngotPreview.setAlpha(check.ok ? 1 : 0.45);
    }
    refreshColumnVisual(index) {
      const col = this.columns[index];
      const cv = this.colVisuals[index];
      const meta = COL_META[index];
      const colSpan = this.viewW * 0.62 / 3;
      const hudH = Math.max(54, Math.min(76, this.viewH * 0.125));
      const playH = this.viewH - hudH - 20;
      const chuteW = Math.min(colSpan * 0.78, 152);
      const chuteH = Math.max(46, Math.min(62, playH * 0.135));
      const unpouredRightmost = [2, 1, 0].find((idx) => !this.columns[idx].poured);
      const isRecommended = unpouredRightmost === index && !col.poured;
      cv.chuteBg.clear();
      const dA = this.currentOrder.digitsA[index];
      const dB = this.currentOrder.digitsB[index];
      cv.chuteDigits.setText(`${dA} + ${dB}`);
      if (col.jammedTaps > 0) {
        cv.chuteBg.fillStyle(10105874, 0.98);
        cv.chuteBg.fillRoundedRect(-chuteW / 2, -chuteH / 2, chuteW, chuteH, 10);
        cv.chuteBg.lineStyle(3, 16628340, 1);
        cv.chuteBg.strokeRoundedRect(-chuteW / 2, -chuteH / 2, chuteW, chuteH, 10);
        cv.chuteLabel.setText(`JAM! TAP (${col.jammedTaps})`).setColor("#fef08a");
      } else if (col.poured) {
        cv.chuteBg.fillStyle(2300694, 0.85);
        cv.chuteBg.fillRoundedRect(-chuteW / 2, -chuteH / 2, chuteW, chuteH, 10);
        cv.chuteBg.lineStyle(2, 5719351, 0.8);
        cv.chuteBg.strokeRoundedRect(-chuteW / 2, -chuteH / 2, chuteW, chuteH, 10);
        cv.chuteLabel.setText("POURED \u2713").setColor("#86efac");
      } else {
        cv.chuteBg.fillStyle(isRecommended ? 11817737 : 3876892, 0.96);
        cv.chuteBg.fillRoundedRect(-chuteW / 2, -chuteH / 2, chuteW, chuteH, 10);
        cv.chuteBg.lineStyle(isRecommended ? 3 : 2, isRecommended ? 16707722 : meta.color, 1);
        cv.chuteBg.strokeRoundedRect(-chuteW / 2, -chuteH / 2, chuteW, chuteH, 10);
        cv.chuteLabel.setText("POUR").setColor("#fffbeb");
      }
      cv.crucible.setFrame(col.isOverheating || col.ignitionFlash > 0 ? 1 : 0);
      cv.crucibleGlow.setTint(col.isOverheating ? 16729344 : meta.color);
      cv.crucibleGlow.setAlpha(col.isOverheating ? 0.72 : col.count > 0 ? 0.36 : 0.14);
      cv.crystalLayer.removeAll(true);
      const visCount = Math.min(col.count, 18);
      const cScale = cv.crucible.scale * 0.3;
      for (let k = 0; k < visCount; k++) {
        const row = Math.floor(k / 5);
        const colInRow = k % 5;
        const itemsInRow = Math.min(5, visCount - row * 5);
        const spreadX = (colInRow - (itemsInRow - 1) / 2) * (28 * cv.crucible.scale);
        const offsetY = -row * (22 * cv.crucible.scale) + (colInRow % 2 === 0 ? 0 : 4 * cv.crucible.scale);
        const gem = this.add.image(spreadX, offsetY, meta.tex).setScale(cScale).setAngle(k * 17 % 21 - 10);
        cv.crystalLayer.add(gem);
      }
      const badgeR = Math.max(20, 27 * cv.crucible.scale);
      this.drawCountBadge(cv, col, badgeR);
      cv.countText.setText(`${col.count}`);
      this.drawOverheatGauge(cv, col);
    }
    drawCountBadge(cv, col, r) {
      cv.countBadgeBg.clear();
      const fill = col.count >= 10 ? 14427686 : 1708557;
      const stroke = col.count >= 10 ? 16707722 : COL_META[col.index].color;
      cv.countBadgeBg.fillStyle(fill, 0.96);
      cv.countBadgeBg.fillCircle(0, 0, r);
      cv.countBadgeBg.lineStyle(3, stroke, 1);
      cv.countBadgeBg.strokeCircle(0, 0, r);
    }
    drawOverheatGauge(cv, col) {
      cv.overheatBarBg.clear();
      cv.overheatBarFill.clear();
      if (!col.isOverheating) {
        cv.overheatText.setText("");
        return;
      }
      const barW = Math.min(132, this.viewW * 0.62 / 3 * 0.74);
      const barH = 12;
      const ratio = import_phaser2.default.Math.Clamp(col.overheatTimer / col.overheatMax, 0, 1);
      cv.overheatBarBg.fillStyle(2623753, 0.95);
      cv.overheatBarBg.fillRoundedRect(-barW / 2, -barH / 2, barW, barH, 6);
      cv.overheatBarBg.lineStyle(2, 16557477, 0.95);
      cv.overheatBarBg.strokeRoundedRect(-barW / 2, -barH / 2, barW, barH, 6);
      const heatColor = ratio < 0.35 ? 15680580 : 16347926;
      cv.overheatBarFill.fillStyle(heatColor, 1);
      cv.overheatBarFill.fillRoundedRect(-barW / 2 + 2, -barH / 2 + 2, Math.max(4, (barW - 4) * ratio), barH - 4, 4);
      cv.overheatText.setText(`OVERHEAT ${col.overheatTimer.toFixed(1)}s`);
    }
    drawStabilityBar(cx, cy, w, h) {
      this.stabilityFill.clear();
      const ratio = import_phaser2.default.Math.Clamp(this.stability / 100, 0, 1);
      const col = ratio > 0.5 ? 1096065 : ratio > 0.25 ? 16096779 : 15680580;
      this.stabilityFill.fillStyle(col, 0.95);
      this.stabilityFill.fillRoundedRect(cx - w / 2 + 3, cy - h / 2 + 3, Math.max(0, (w - 6) * ratio), h - 6, 5);
    }
    drawMuteButton() {
      const muted = this.audio.isMuted();
      this.muteBg.clear();
      this.muteBg.fillStyle(muted ? 4528666 : 2891799, 0.95);
      this.muteBg.fillRoundedRect(-22, -18, 44, 36, 8);
      this.muteBg.lineStyle(2, muted ? 16281969 : 14261048, 0.95);
      this.muteBg.strokeRoundedRect(-22, -18, 44, 36, 8);
    }
    // ==================== UPDATE & DETERMINISTIC SIM ====================
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
      this.pollHardwareGamepad();
    }
    stepSimulation(dt) {
      for (const e of this.embers) {
        e.life += dt;
        e.sprite.x += e.vx * dt;
        e.sprite.y += e.vy * dt;
        if (e.life >= e.maxLife || e.sprite.y < 40) {
          e.life = 0;
          e.sprite.x = Math.random() * this.viewW;
          e.sprite.y = this.viewH - 20;
        }
        const p = e.life / e.maxLife;
        e.sprite.setAlpha(Math.sin(p * Math.PI) * 0.55);
      }
      for (let i = this.shards.length - 1; i >= 0; i--) {
        const sh = this.shards[i];
        sh.life -= dt;
        sh.vy += 460 * dt;
        sh.sprite.x += sh.vx * dt;
        sh.sprite.y += sh.vy * dt;
        sh.sprite.angle += sh.rotSpeed;
        if (sh.sprite.y > this.viewH - 36 && sh.vy > 0) {
          sh.vy *= -0.58;
          sh.vx *= 0.85;
        }
        sh.sprite.setAlpha(Math.max(0, sh.life));
        if (sh.life <= 0) {
          sh.sprite.destroy();
          this.shards.splice(i, 1);
        }
      }
      if (this.cheerTimer > 0) {
        this.cheerTimer -= dt;
        if (this.cheerTimer <= 0) {
          this.apprentice.setTexture("apprentice_idle", 0);
          this.apprentice.play("apprentice_idle_anim");
        }
      }
      for (const lv of this.levers) {
        if (lv.pulledTimer > 0) {
          lv.pulledTimer -= dt;
          if (lv.pulledTimer <= 0) {
            lv.sprite.setFrame(0);
          }
        }
        const ready = this.columns[lv.fromCol]?.count >= 10;
        if (ready && this.screenMode === "playing") {
          const pulse = 1 + Math.sin(this.time.now * 0.01) * 0.08;
          lv.badgeText.setScale(pulse);
        } else {
          lv.badgeText.setScale(1);
        }
      }
      if (this.feedbackTimer > 0) {
        this.feedbackTimer -= dt;
        if (this.feedbackTimer <= 0.4) {
          this.feedbackContainer.setAlpha(Math.max(0, this.feedbackTimer / 0.4));
        }
        if (this.feedbackTimer <= 0) {
          this.feedbackContainer.setVisible(false);
        }
      }
      if (this.screenMode !== "playing" || this.orderTransitioning) return;
      if (this.pressureShift !== "none") {
        this.pressureTimer -= dt;
        if (this.pressureTimer <= 0) {
          this.pressureShift = "none";
          this.pressureBanner.setVisible(false);
          this.pressureCooldown = 8;
        }
      } else if (this.orderNumber >= 2) {
        this.pressureCooldown -= dt;
        if (this.pressureCooldown <= 0) {
          const nextShift = this.orderNumber >= 4 && Math.random() < 0.5 ? "flicker" : "surge";
          this.activatePressureShift(nextShift, 11);
        }
      }
      this.surgeBorderGfx.clear();
      if (this.pressureShift === "surge") {
        const pulse = 0.45 + 0.35 * Math.sin(this.time.now * 0.014);
        this.surgeBorderGfx.lineStyle(10, 16347926, pulse);
        this.surgeBorderGfx.strokeRect(5, 5, this.viewW - 10, this.viewH - 10);
      }
      if (this.pressureShift === "flicker") {
        this.flickerPhase += dt * 7.5;
        const flick = 0.64 + 0.14 * Math.sin(this.flickerPhase) + 0.06 * Math.sin(this.flickerPhase * 3.1);
        this.darknessOverlay.setAlpha(import_phaser2.default.Math.Clamp(flick, 0.52, 0.8));
        for (let i = 0; i < this.lightHalos.length; i++) {
          this.lightHalos[i].setAlpha(0.68 + 0.15 * Math.sin(this.flickerPhase + i));
        }
      } else {
        this.darknessOverlay.setAlpha(Math.max(0, this.darknessOverlay.alpha - dt * 2.5));
        for (const h of this.lightHalos) {
          h.setAlpha(Math.max(0, h.alpha - dt * 2.5));
        }
      }
      const speedMult = this.pressureShift === "surge" ? 2 : 1;
      let anyOverheating = false;
      for (let i = 0; i < 3; i++) {
        const col = this.columns[i];
        const cv = this.colVisuals[i];
        if (col.ignitionFlash > 0) {
          col.ignitionFlash = Math.max(0, col.ignitionFlash - dt);
          if (col.ignitionFlash === 0) {
            this.refreshColumnVisual(i);
          }
        }
        if (col.isOverheating) {
          anyOverheating = true;
          col.overheatTimer -= dt * speedMult;
          const shakeAmt = col.overheatTimer < 3 ? 4.5 : 2.2;
          cv.crucible.setX(cv.colX + (Math.random() - 0.5) * shakeAmt * 2);
          this.drawOverheatGauge(cv, col);
          if (col.overheatTimer <= 0) {
            cv.crucible.setX(cv.colX);
            this.triggerMeltdown(i);
            break;
          }
        } else {
          cv.crucible.setX(cv.colX);
        }
      }
      if (anyOverheating) {
        this.alarmCooldown -= dt;
        if (this.alarmCooldown <= 0) {
          this.audio.play("alarm", { volume: 0.35, rate: this.pressureShift === "surge" ? 1.25 : 1 });
          this.alarmCooldown = this.pressureShift === "surge" ? 1 : 1.8;
        }
      } else {
        this.alarmCooldown = 0;
      }
    }
    pollHardwareGamepad() {
      const pads = navigator.getGamepads?.();
      if (!pads) return;
      const pad = pads.find((p) => p && p.connected);
      if (!pad) return;
      const pressed = (idx) => Boolean(pad.buttons[idx]?.pressed);
      const justPressed = (idx) => pressed(idx) && !this.prevGamepadButtons[idx];
      if (this.screenMode === "title" || this.screenMode === "gameover") {
        if (justPressed(0) || justPressed(9)) this.startShift();
      } else if (this.screenMode === "playing") {
        if (justPressed(0)) this.attemptForgeIngot();
        if (justPressed(2)) this.handleChuteTap(2);
        if (justPressed(3)) this.handleChuteTap(1);
        if (justPressed(1)) this.handleChuteTap(0);
        if (justPressed(4)) this.pullCarryLever(1);
        if (justPressed(5)) this.pullCarryLever(2);
      }
      this.prevGamepadButtons = pad.buttons.map((b) => Boolean(b.pressed));
    }
    // ==================== WINDOW.GAME HANDLE ====================
    getPublicState() {
      return {
        screen: this.screenMode,
        score: this.score,
        lives: Math.ceil(this.stability / 25),
        stability: this.stability,
        streak: this.streak,
        orderNumber: this.orderNumber,
        targetA: this.currentOrder.a,
        targetB: this.currentOrder.b,
        targetSum: this.currentOrder.sum,
        columns: this.columns.map((c) => ({
          name: c.name,
          poured: c.poured,
          count: c.count,
          overheating: c.isOverheating,
          overheatTimer: Number(c.overheatTimer.toFixed(2)),
          jammedTaps: c.jammedTaps
        })),
        slagCount: this.slagSpills.length,
        pressureShift: this.pressureShift,
        player: {
          x: Math.round(this.apprentice?.x ?? 0),
          y: Math.round(this.apprentice?.y ?? 0)
        }
      };
    }
    exposeGameHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getPublicState();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / (1 / 60)));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(stepDt);
          }
        },
        pause() {
          self.scene.pause();
        },
        resume() {
          self.scene.resume();
        },
        startGame: () => self.startShift(),
        pourColumn: (colIndex) => self.handleChuteTap(colIndex),
        pullCarry: (fromColIndex) => self.pullCarryLever(fromColIndex),
        forgeIngot: () => self.attemptForgeIngot(),
        cleanAllSlag: () => self.cleanAllSlag()
      };
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser3.default.AUTO,
    parent: "game-container",
    backgroundColor: "#140f0c",
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
      autoCenter: import_phaser3.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: false
    },
    scene: [BootScene, FoundryScene]
  };
  var game = new import_phaser3.default.Game(config);
  game.events.once(import_phaser3.default.Core.Events.READY, () => {
    const canvas = game.canvas;
    if (!canvas) return;
    canvas.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    canvas.addEventListener("webglcontextrestored", () => {
      game.scale.refresh();
    });
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW0ySXZISS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9zY2VuZXMvRm91bmRyeVNjZW5lLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL3Byb2JsZW1zLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9zdG9yYWdlLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJvb3RTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jvb3RTY2VuZSc7XG5pbXBvcnQgeyBGb3VuZHJ5U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9Gb3VuZHJ5U2NlbmUnO1xuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIGJhY2tncm91bmRDb2xvcjogJyMxNDBmMGMnLFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gIH0sXG4gIHJlbmRlcjoge1xuICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgcm91bmRQaXhlbHM6IGZhbHNlLFxuICB9LFxuICBzY2VuZTogW0Jvb3RTY2VuZSwgRm91bmRyeVNjZW5lXSxcbn07XG5cbmNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoY29uZmlnKTtcblxuLy8gSGFuZGxlIFdlYkdMIGNvbnRleHQgbG9zcyBncmFjZWZ1bGx5XG5nYW1lLmV2ZW50cy5vbmNlKFBoYXNlci5Db3JlLkV2ZW50cy5SRUFEWSwgKCkgPT4ge1xuICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgaWYgKCFjYW52YXMpIHJldHVybjtcbiAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG4gIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRyZXN0b3JlZCcsICgpID0+IHtcbiAgICBnYW1lLnNjYWxlLnJlZnJlc2goKTtcbiAgfSk7XG59KTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5cbmV4cG9ydCBjbGFzcyBCb290U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0Jvb3RTY2VuZScgfSk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcblxuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQucmVjdGFuZ2xlKHcgLyAyLCBoIC8gMiwgdywgaCwgMHgxNjEwMGMpO1xuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHcgLyAyLCBoIC8gMiAtIDIyLCAnQ1JZU1RBTCBGT1VORFJZIE1BVEgnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyOHB4JyxcbiAgICAgICAgY29sb3I6ICcjZjZiOTRjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBiYXJCZyA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3IC8gMiwgaCAvIDIgKyAyNCwgMjgwLCAxNCwgMHgyYzIwMTgpLnNldFN0cm9rZVN0eWxlKDIsIDB4Yjg4NjNiKTtcbiAgICBjb25zdCBiYXJGaWxsID0gdGhpcy5hZGQucmVjdGFuZ2xlKHcgLyAyIC0gMTM2LCBoIC8gMiArIDI0LCA0LCAxMCwgMHhmNTllMGIpLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdwcm9ncmVzcycsIChwOiBudW1iZXIpID0+IHtcbiAgICAgIGJhckZpbGwud2lkdGggPSBNYXRoLm1heCg0LCAyNzIgKiBwKTtcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZC5pbWFnZSgnZm91bmRyeV9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvZm91bmRyeV9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FwcHJlbnRpY2UnLCAnYXNzZXRzL3Nwcml0ZXMvYXBwcmVudGljZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FwcHJlbnRpY2VfY2hlZXInLCAnYXNzZXRzL3Nwcml0ZXMvYXBwcmVudGljZV9jaGVlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2NyeXN0YWxfb25lcycsICdhc3NldHMvc3ByaXRlcy9jcnlzdGFsX29uZXMucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjcnlzdGFsX3RlbnMnLCAnYXNzZXRzL3Nwcml0ZXMvY3J5c3RhbF90ZW5zLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY3J5c3RhbF9odW5kcmVkcycsICdhc3NldHMvc3ByaXRlcy9jcnlzdGFsX2h1bmRyZWRzLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnaW5nb3QnLCAnYXNzZXRzL3Nwcml0ZXMvaW5nb3QucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzbGFnJywgJ2Fzc2V0cy9zcHJpdGVzL3NsYWcucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2NydWNpYmxlJywgJ2Fzc2V0cy9zcHJpdGVzL2NydWNpYmxlXzJ4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiAyNTYsXG4gICAgICBmcmFtZUhlaWdodDogMjU2LFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnYnJhc3NfbGV2ZXInLCAnYXNzZXRzL3Nwcml0ZXMvYnJhc3NfbGV2ZXJfMngxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdhcHByZW50aWNlX2lkbGUnLCAnYXNzZXRzL3Nwcml0ZXMvYXBwcmVudGljZV9pZGxlXzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBiZy5kZXN0cm95KCk7XG4gICAgICB0aXRsZS5kZXN0cm95KCk7XG4gICAgICBiYXJCZy5kZXN0cm95KCk7XG4gICAgICBiYXJGaWxsLmRlc3Ryb3koKTtcbiAgICB9KTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBHZW5lcmF0ZSByZXVzYWJsZSBzb2Z0IGdsb3cgJiBzcGFyayB0ZXh0dXJlcyBvbmNlXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc29mdF9nbG93JykpIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnc29mdF9nbG93JywgMTI4LCAxMjgpO1xuICAgICAgaWYgKGMpIHtcbiAgICAgICAgY29uc3QgY3R4ID0gYy5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoNjQsIDY0LCA0LCA2NCwgNjQsIDYyKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyNDAsIDE5MCwgMC45NSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMC40NSwgJ3JnYmEoMjU1LCAxNzUsIDY1LCAwLjQ1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDEyMCwgMjAsIDApJyk7XG4gICAgICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgICAgICBjdHguZmlsbFJlY3QoMCwgMCwgMTI4LCAxMjgpO1xuICAgICAgICBjLnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdzcGFya19kb3QnKSkge1xuICAgICAgY29uc3QgYyA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdzcGFya19kb3QnLCAxNiwgMTYpO1xuICAgICAgaWYgKGMpIHtcbiAgICAgICAgY29uc3QgY3R4ID0gYy5nZXRDb250ZXh0KCk7XG4gICAgICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoOCwgOCwgMSwgOCwgOCwgNyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjU1LCAyMzUsIDEpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNSwgJ3JnYmEoMjU1LCAxODUsIDcwLCAwLjg1KScpO1xuICAgICAgICBncmFkLmFkZENvbG9yU3RvcCgxLCAncmdiYSgyNTUsIDkwLCAyMCwgMCknKTtcbiAgICAgICAgY3R4LmZpbGxTdHlsZSA9IGdyYWQ7XG4gICAgICAgIGN0eC5maWxsUmVjdCgwLCAwLCAxNiwgMTYpO1xuICAgICAgICBjLnJlZnJlc2goKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuYW5pbXMuZXhpc3RzKCdhcHByZW50aWNlX2lkbGVfYW5pbScpKSB7XG4gICAgICB0aGlzLmFuaW1zLmNyZWF0ZSh7XG4gICAgICAgIGtleTogJ2FwcHJlbnRpY2VfaWRsZV9hbmltJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdhcHByZW50aWNlX2lkbGUnLCB7IHN0YXJ0OiAwLCBlbmQ6IDE1IH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDEwLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgY29uc3Qgc3RhcnROZXh0ID0gKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnRm91bmRyeVNjZW5lJyk7XG4gICAgfTtcblxuICAgIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHkudGhlbihzdGFydE5leHQpLmNhdGNoKHN0YXJ0TmV4dCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHN0YXJ0TmV4dCgpO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7XG4gIENvbHVtbkluZGV4LFxuICBDb2x1bW5TdGF0ZSxcbiAgRm91bmRyeVN0YXRzLFxuICBHYW1lUHVibGljU3RhdGUsXG4gIE9yZGVyUHJvYmxlbSxcbiAgUHJlc3N1cmVTaGlmdCxcbiAgU2NyZWVuTW9kZSxcbiAgU2xhZ1NwaWxsU3RhdGUsXG59IGZyb20gJy4uL3R5cGVzJztcbmltcG9ydCB7IGNoZWNrRm9yZ2VSZWFkaW5lc3MsIGdlbmVyYXRlT3JkZXIgfSBmcm9tICcuLi9zeXN0ZW1zL3Byb2JsZW1zJztcbmltcG9ydCB7IEZvdW5kcnlBdWRpbyB9IGZyb20gJy4uL3N5c3RlbXMvYXVkaW8nO1xuaW1wb3J0IHsgbG9hZEZvdW5kcnlTdGF0cywgc2F2ZUZvdW5kcnlTdGF0cyB9IGZyb20gJy4uL3N5c3RlbXMvc3RvcmFnZSc7XG5cbmludGVyZmFjZSBDb2x1bW5WaXN1YWwge1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGhlYWRlckJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGhlYWRlclRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBzdWJUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgY2h1dGVCdG46IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGNodXRlQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgY2h1dGVMYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGNodXRlRGlnaXRzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgY3J1Y2libGU6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIGNydWNpYmxlR2xvdzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBjcnlzdGFsTGF5ZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGNvdW50QmFkZ2VCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBjb3VudFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBvdmVyaGVhdEJhckJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIG92ZXJoZWF0QmFyRmlsbDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBvdmVyaGVhdFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBjb2xYOiBudW1iZXI7XG4gIGNydWNpYmxlWTogbnVtYmVyO1xuICBjaHV0ZVk6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIExldmVyVmlzdWFsIHtcbiAgZnJvbUNvbDogMSB8IDI7IC8vIDIgPSBPbmVzLT5UZW5zLCAxID0gVGVucy0+SHVuZHJlZHNcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBnbG93OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgYmFkZ2VCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBiYWRnZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBoaXRab25lOiBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgcHVsbGVkVGltZXI6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFNsYWdWaXN1YWwge1xuICBpZDogbnVtYmVyO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBsYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG59XG5cbmludGVyZmFjZSBGbG9hdGluZ1NoYXJkIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJvdFNwZWVkOiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEVtYmVyUGFydGljbGUge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmNvbnN0IENPTF9NRVRBID0gW1xuICB7IG5hbWU6ICdIVU5EUkVEUycgYXMgY29uc3QsIHNob3J0TmFtZTogJzEwMHMnIGFzIGNvbnN0LCBwbGFjZVZhbHVlOiAxMDAgYXMgY29uc3QsIGNvbG9yOiAweDM4YmRmOCwgaGV4OiAnIzdkZDNmYycsIHRleDogJ2NyeXN0YWxfaHVuZHJlZHMnIH0sXG4gIHsgbmFtZTogJ1RFTlMnIGFzIGNvbnN0LCBzaG9ydE5hbWU6ICcxMHMnIGFzIGNvbnN0LCBwbGFjZVZhbHVlOiAxMCBhcyBjb25zdCwgY29sb3I6IDB4MzRkMzk5LCBoZXg6ICcjNmVlN2I3JywgdGV4OiAnY3J5c3RhbF90ZW5zJyB9LFxuICB7IG5hbWU6ICdPTkVTJyBhcyBjb25zdCwgc2hvcnROYW1lOiAnMXMnIGFzIGNvbnN0LCBwbGFjZVZhbHVlOiAxIGFzIGNvbnN0LCBjb2xvcjogMHhmNTllMGIsIGhleDogJyNmY2QzNGQnLCB0ZXg6ICdjcnlzdGFsX29uZXMnIH0sXG5dO1xuXG5leHBvcnQgY2xhc3MgRm91bmRyeVNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBzY3JlZW5Nb2RlOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBzdGFiaWxpdHkgPSAxMDA7IC8vIDAuLjEwMCAoNCBoaXRzIG9mIDI1JSlcbiAgcHJpdmF0ZSBvcmRlck51bWJlciA9IDE7XG4gIHByaXZhdGUgY3VycmVudE9yZGVyOiBPcmRlclByb2JsZW0gPSBnZW5lcmF0ZU9yZGVyKDEpO1xuICBwcml2YXRlIGNvbHVtbnM6IENvbHVtblN0YXRlW10gPSBbXTtcbiAgcHJpdmF0ZSBzbGFnU3BpbGxzOiBTbGFnU3BpbGxTdGF0ZVtdID0gW107XG4gIHByaXZhdGUgbmV4dFNsYWdJZCA9IDE7XG5cbiAgcHJpdmF0ZSBwcmVzc3VyZVNoaWZ0OiBQcmVzc3VyZVNoaWZ0ID0gJ25vbmUnO1xuICBwcml2YXRlIHByZXNzdXJlVGltZXIgPSAwO1xuICBwcml2YXRlIHByZXNzdXJlQ29vbGRvd24gPSA2O1xuICBwcml2YXRlIGZsaWNrZXJQaGFzZSA9IDA7XG4gIHByaXZhdGUgYWxhcm1Db29sZG93biA9IDA7XG4gIHByaXZhdGUgY2hlZXJUaW1lciA9IDA7XG4gIHByaXZhdGUgb3JkZXJUcmFuc2l0aW9uaW5nID0gZmFsc2U7XG4gIHByaXZhdGUgaXNUb3VjaERldmljZSA9IGZhbHNlO1xuXG4gIHByaXZhdGUgc3RhdHM6IEZvdW5kcnlTdGF0cyA9IHsgaGlnaFNjb3JlOiAwLCBiZXN0U3RyZWFrOiAwLCBvcmRlcnNGb3JnZWQ6IDAgfTtcbiAgcHJpdmF0ZSBhdWRpbyE6IEZvdW5kcnlBdWRpbztcblxuICAvLyBWaXN1YWxzXG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBkaXZpZGVyc0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwaXBlc0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBjb2xWaXN1YWxzOiBDb2x1bW5WaXN1YWxbXSA9IFtdO1xuICBwcml2YXRlIGxldmVyczogTGV2ZXJWaXN1YWxbXSA9IFtdO1xuICBwcml2YXRlIHNsYWdWaXN1YWxzOiBNYXA8bnVtYmVyLCBTbGFnVmlzdWFsPiA9IG5ldyBNYXAoKTtcbiAgcHJpdmF0ZSBzaGFyZHM6IEZsb2F0aW5nU2hhcmRbXSA9IFtdO1xuICBwcml2YXRlIGVtYmVyczogRW1iZXJQYXJ0aWNsZVtdID0gW107XG5cbiAgLy8gQXBwcmVudGljZVxuICBwcml2YXRlIGFwcHJlbnRpY2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBwcml2YXRlIGFwcHJlbnRpY2VCYXNlU2NhbGUgPSAwLjU7XG5cbiAgLy8gRm9yZ2Ugc3RhdGlvblxuICBwcml2YXRlIGZvcmdlQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBmb3JnZVBhbmVsQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZm9yZ2VUaXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBmb3JnZVdlaWdodFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBmb3JnZUluZ290UHJldmlldyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBmb3JnZUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZvcmdlQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZvcmdlSGl0Wm9uZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBwcml2YXRlIGZvcmdlR2xvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcblxuICAvLyBIVURcbiAgcHJpdmF0ZSBodWRDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGh1ZEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG9yZGVyQmFkZ2VUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZXF1YXRpb25CZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBlcXVhdGlvblRleHRBITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZXF1YXRpb25QbHVzITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZXF1YXRpb25UZXh0QiE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGVxdWF0aW9uRXEhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzY29yZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdHJlYWtUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3RhYmlsaXR5QmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3RhYmlsaXR5RmlsbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdGFiaWxpdHlUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgbXV0ZUJ0biE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbXV0ZUJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIG11dGVMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIFByZXNzdXJlICYgRmVlZGJhY2sgYmFubmVyc1xuICBwcml2YXRlIHByZXNzdXJlQmFubmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBwcmVzc3VyZUJhbm5lckJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHByZXNzdXJlQmFubmVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgZmVlZGJhY2tDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGZlZWRiYWNrQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZmVlZGJhY2tUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZmVlZGJhY2tUaW1lciA9IDA7XG5cbiAgLy8gTGlnaHRpbmcgJiBzdXJnZSBvdmVybGF5c1xuICBwcml2YXRlIGRhcmtuZXNzT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgc3VyZ2VCb3JkZXJHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGlnaHRIYWxvczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcblxuICAvLyBPdmVybGF5cyAoVGl0bGUgJiBHYW1lIE92ZXIpXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBnYW1lT3Zlck92ZXJsYXkhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGdhbWVPdmVyU3RhdHNUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgLy8gR2FtZXBhZCBwb2xsaW5nIGRlYm91bmNlXG4gIHByaXZhdGUgcHJldkdhbWVwYWRCdXR0b25zOiBib29sZWFuW10gPSBbXTtcblxuICAvLyBMYXlvdXQgbWV0cmljc1xuICBwcml2YXRlIHZpZXdXID0gMTI4MDtcbiAgcHJpdmF0ZSB2aWV3SCA9IDcyMDtcbiAgcHJpdmF0ZSB1aVNjYWxlID0gMTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0ZvdW5kcnlTY2VuZScgfSk7XG4gIH1cblxuICBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuTW9kZSA9ICd0aXRsZSc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuc3RhYmlsaXR5ID0gMTAwO1xuICAgIHRoaXMub3JkZXJOdW1iZXIgPSAxO1xuICAgIHRoaXMuY3VycmVudE9yZGVyID0gZ2VuZXJhdGVPcmRlcigxKTtcbiAgICB0aGlzLnNsYWdTcGlsbHMgPSBbXTtcbiAgICB0aGlzLm5leHRTbGFnSWQgPSAxO1xuICAgIHRoaXMucHJlc3N1cmVTaGlmdCA9ICdub25lJztcbiAgICB0aGlzLnByZXNzdXJlVGltZXIgPSAwO1xuICAgIHRoaXMucHJlc3N1cmVDb29sZG93biA9IDY7XG4gICAgdGhpcy5mbGlja2VyUGhhc2UgPSAwO1xuICAgIHRoaXMuYWxhcm1Db29sZG93biA9IDA7XG4gICAgdGhpcy5jaGVlclRpbWVyID0gMDtcbiAgICB0aGlzLm9yZGVyVHJhbnNpdGlvbmluZyA9IGZhbHNlO1xuICAgIHRoaXMuZmVlZGJhY2tUaW1lciA9IDA7XG4gICAgdGhpcy5zaGFyZHMgPSBbXTtcbiAgICB0aGlzLmVtYmVycyA9IFtdO1xuICAgIHRoaXMuY29sVmlzdWFscyA9IFtdO1xuICAgIHRoaXMubGV2ZXJzID0gW107XG4gICAgdGhpcy5saWdodEhhbG9zID0gW107XG4gICAgdGhpcy5zbGFnVmlzdWFscy5jbGVhcigpO1xuICAgIHRoaXMucHJldkdhbWVwYWRCdXR0b25zID0gW107XG4gICAgdGhpcy5pc1RvdWNoRGV2aWNlID1cbiAgICAgIHR5cGVvZiB3aW5kb3cgIT09ICd1bmRlZmluZWQnICYmXG4gICAgICAod2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzIHx8ICdvbnRvdWNoc3RhcnQnIGluIHdpbmRvdyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbyA9IG5ldyBGb3VuZHJ5QXVkaW8oKTtcbiAgICB0aGlzLmF1ZGlvLmluaXQoKTtcbiAgICBsb2FkRm91bmRyeVN0YXRzKCkudGhlbigocykgPT4ge1xuICAgICAgdGhpcy5zdGF0cyA9IHM7XG4gICAgfSk7XG5cbiAgICB0aGlzLnZpZXdXID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICB0aGlzLnZpZXdIID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UodGhpcy52aWV3VyAvIDIsIHRoaXMudmlld0ggLyAyLCAnZm91bmRyeV9iZycpLnNldERlcHRoKDApO1xuXG4gICAgLy8gMi4gU3RydWN0dXJhbCBpcm9uIGRpdmlkZXJzICYgb3ZlcmhlYWQgYnJhc3MgcGlwZXNcbiAgICB0aGlzLnBpcGVzR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLmRpdmlkZXJzR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg1KTtcblxuICAgIC8vIDMuIEJ1aWxkIDMgcGxhY2UtdmFsdWUgY29sdW1ucyAoSHVuZHJlZHMgfCBUZW5zIHwgT25lcylcbiAgICB0aGlzLnJlc2V0Q29sdW1uc0Zvck9yZGVyKHRoaXMuY3VycmVudE9yZGVyKTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgdGhpcy5jb2xWaXN1YWxzLnB1c2godGhpcy5jcmVhdGVDb2x1bW5WaXN1YWwoaSBhcyBDb2x1bW5JbmRleCkpO1xuICAgIH1cblxuICAgIC8vIDQuIEJ1aWxkIDIgYnJhc3MgY2FycnkgbGV2ZXJzIChUZW5zLT5IdW5kcmVkcyBhdCBkaXZpZGVyIDAtMSwgT25lcy0+VGVucyBhdCBkaXZpZGVyIDEtMilcbiAgICB0aGlzLmxldmVycy5wdXNoKHRoaXMuY3JlYXRlTGV2ZXJWaXN1YWwoMSkpO1xuICAgIHRoaXMubGV2ZXJzLnB1c2godGhpcy5jcmVhdGVMZXZlclZpc3VhbCgyKSk7XG5cbiAgICAvLyA1LiBBcHByZW50aWNlIGNoYXJhY3RlciBvbiBsZWZ0IGZsb29yXG4gICAgdGhpcy5hcHByZW50aWNlID0gdGhpcy5hZGRcbiAgICAgIC5zcHJpdGUoMCwgMCwgJ2FwcHJlbnRpY2VfaWRsZScsIDApXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMSlcbiAgICAgIC5zZXREZXB0aCgxOCk7XG4gICAgdGhpcy5hcHByZW50aWNlLnBsYXkoJ2FwcHJlbnRpY2VfaWRsZV9hbmltJyk7XG5cbiAgICAvLyA2LiBGb3JnZSBJbmdvdCBTdGF0aW9uIG9uIHJpZ2h0XG4gICAgdGhpcy5jcmVhdGVGb3JnZVN0YXRpb24oKTtcblxuICAgIC8vIDcuIEFtYmllbnQgZnVybmFjZSBlbWJlcnNcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE4OyBpKyspIHtcbiAgICAgIGNvbnN0IHNwID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKE1hdGgucmFuZG9tKCkgKiB0aGlzLnZpZXdXLCBNYXRoLnJhbmRvbSgpICogdGhpcy52aWV3SCwgJ3NwYXJrX2RvdCcpXG4gICAgICAgIC5zZXREZXB0aCgxNSlcbiAgICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAgIC5zZXRBbHBoYSgwLjUpO1xuICAgICAgdGhpcy5lbWJlcnMucHVzaCh7XG4gICAgICAgIHNwcml0ZTogc3AsXG4gICAgICAgIHZ4OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxOCxcbiAgICAgICAgdnk6IC0xOCAtIE1hdGgucmFuZG9tKCkgKiAyNixcbiAgICAgICAgbGlmZTogTWF0aC5yYW5kb20oKSAqIDMsXG4gICAgICAgIG1heExpZmU6IDIuMiArIE1hdGgucmFuZG9tKCkgKiAyLjUsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyA4LiBGbGlja2VyaW5nIExpZ2h0cyAmIFN1cmdlIEZsYXJlIG92ZXJsYXlzXG4gICAgdGhpcy5kYXJrbmVzc092ZXJsYXkgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZSh0aGlzLnZpZXdXIC8gMiwgdGhpcy52aWV3SCAvIDIsIHRoaXMudmlld1csIHRoaXMudmlld0gsIDB4MDUwMzBhLCAwKVxuICAgICAgLnNldERlcHRoKDU1KTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDY7IGkrKykge1xuICAgICAgY29uc3QgaGFsbyA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZSgwLCAwLCAnc29mdF9nbG93JylcbiAgICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAgIC5zZXREZXB0aCg1NilcbiAgICAgICAgLnNldEFscGhhKDApO1xuICAgICAgdGhpcy5saWdodEhhbG9zLnB1c2goaGFsbyk7XG4gICAgfVxuICAgIHRoaXMuc3VyZ2VCb3JkZXJHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDU3KTtcblxuICAgIC8vIDkuIFRvcCBIVUQsIFByZXNzdXJlIEJhbm5lciwgRmVlZGJhY2sgVG9hc3RcbiAgICB0aGlzLmNyZWF0ZUh1ZCgpO1xuICAgIHRoaXMuY3JlYXRlUHJlc3N1cmVCYW5uZXIoKTtcbiAgICB0aGlzLmNyZWF0ZUZlZWRiYWNrQmFubmVyKCk7XG5cbiAgICAvLyAxMC4gVGl0bGUgJiBHYW1lIE92ZXIgT3ZlcmxheXNcbiAgICB0aGlzLmNyZWF0ZVRpdGxlT3ZlcmxheSgpO1xuICAgIHRoaXMuY3JlYXRlR2FtZU92ZXJPdmVybGF5KCk7XG5cbiAgICAvLyAxMS4gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgdGhpcy5iaW5kS2V5Ym9hcmQoKTtcblxuICAgIC8vIDEyLiBSZXNwb25zaXZlIHJlc2l6ZSBoYW5kbGluZ1xuICAgIHRoaXMubGF5b3V0KHRoaXMudmlld1csIHRoaXMudmlld0gpO1xuICAgIHRoaXMucmVmcmVzaEFsbFZpc3VhbHMoKTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG5cbiAgICAvLyAxMy4gUmVnaXN0ZXIgd2luZG93LmdhbWUgZGVidWcvdGVzdCBoYW5kbGVcbiAgICB0aGlzLmV4cG9zZUdhbWVIYW5kbGUoKTtcblxuICAgIC8vIENsZWFuIHVwIG9uIHNodXRkb3duXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ucmVtb3ZlQWxsTGlzdGVuZXJzKCk7XG4gICAgICB0aGlzLmF1ZGlvPy5kaXNwb3NlKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zY2VuZT8uaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIHRoaXMucmVmcmVzaEFsbFZpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQ29sdW1uVmlzdWFsKGluZGV4OiBDb2x1bW5JbmRleCk6IENvbHVtblZpc3VhbCB7XG4gICAgY29uc3QgbWV0YSA9IENPTF9NRVRBW2luZGV4XTtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTApO1xuXG4gICAgY29uc3QgaGVhZGVyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGhlYWRlclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgbWV0YS5uYW1lLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6IG1ldGEuaGV4LFxuICAgICAgICBzdHJva2U6ICcjMTIwYjA3JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBzdWJUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIG1ldGEuc2hvcnROYW1lLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIlZhcmVsYSBSb3VuZFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZTdkNWJjJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBPcmUgQ2h1dGUgLyBQT1VSIGJ1dHRvblxuICAgIGNvbnN0IGNodXRlQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIGNvbnN0IGNodXRlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGNodXRlRGlnaXRzID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMCwgJzAgKyAwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjdlNicsXG4gICAgICAgIHN0cm9rZTogJyMxNjBkMDcnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IGNodXRlTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTMsICdQT1VSJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZkZTY4YScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNodXRlQnRuLmFkZChbY2h1dGVCZywgY2h1dGVEaWdpdHMsIGNodXRlTGFiZWxdKTtcbiAgICBjaHV0ZUJ0bi5zZXRJbnRlcmFjdGl2ZShuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC03MCwgLTMyLCAxNDAsIDY0KSwgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKTtcbiAgICBjaHV0ZUJ0bi5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW5Nb2RlID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVDaHV0ZVRhcChpbmRleCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBDcnVjaWJsZSArIEdsb3cgKyBDcnlzdGFsIHN0YWNrIGxheWVyXG4gICAgY29uc3QgY3J1Y2libGVHbG93ID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnc29mdF9nbG93JylcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldFRpbnQobWV0YS5jb2xvcilcbiAgICAgIC5zZXRBbHBoYSgwLjMyKTtcblxuICAgIGNvbnN0IGNydWNpYmxlID0gdGhpcy5hZGQuc3ByaXRlKDAsIDAsICdjcnVjaWJsZScsIDApLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgY29uc3QgY3J5c3RhbExheWVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgLy8gQ291bnQgbWVkYWxsaW9uIG9uIGNydWNpYmxlIGZyb250XG4gICAgY29uc3QgY291bnRCYWRnZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBjb3VudFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmOGViJyxcbiAgICAgICAgc3Ryb2tlOiAnIzEyMGEwNicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBPdmVyaGVhdCBnYXVnZSBiZWxvdyBjcnVjaWJsZVxuICAgIGNvbnN0IG92ZXJoZWF0QmFyQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IG92ZXJoZWF0QmFyRmlsbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3Qgb3ZlcmhlYXRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmVjYWNhJyxcbiAgICAgICAgc3Ryb2tlOiAnIzI0MDUwNScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb250YWluZXIuYWRkKFtcbiAgICAgIGhlYWRlckJnLFxuICAgICAgaGVhZGVyVGV4dCxcbiAgICAgIHN1YlRleHQsXG4gICAgICBjcnVjaWJsZUdsb3csXG4gICAgICBjcnlzdGFsTGF5ZXIsXG4gICAgICBjcnVjaWJsZSxcbiAgICAgIGNvdW50QmFkZ2VCZyxcbiAgICAgIGNvdW50VGV4dCxcbiAgICAgIG92ZXJoZWF0QmFyQmcsXG4gICAgICBvdmVyaGVhdEJhckZpbGwsXG4gICAgICBvdmVyaGVhdFRleHQsXG4gICAgICBjaHV0ZUJ0bixcbiAgICBdKTtcblxuICAgIHJldHVybiB7XG4gICAgICBjb250YWluZXIsXG4gICAgICBoZWFkZXJCZyxcbiAgICAgIGhlYWRlclRleHQsXG4gICAgICBzdWJUZXh0LFxuICAgICAgY2h1dGVCdG4sXG4gICAgICBjaHV0ZUJnLFxuICAgICAgY2h1dGVMYWJlbCxcbiAgICAgIGNodXRlRGlnaXRzLFxuICAgICAgY3J1Y2libGUsXG4gICAgICBjcnVjaWJsZUdsb3csXG4gICAgICBjcnlzdGFsTGF5ZXIsXG4gICAgICBjb3VudEJhZGdlQmcsXG4gICAgICBjb3VudFRleHQsXG4gICAgICBvdmVyaGVhdEJhckJnLFxuICAgICAgb3ZlcmhlYXRCYXJGaWxsLFxuICAgICAgb3ZlcmhlYXRUZXh0LFxuICAgICAgY29sWDogMCxcbiAgICAgIGNydWNpYmxlWTogMCxcbiAgICAgIGNodXRlWTogMCxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVMZXZlclZpc3VhbChmcm9tQ29sOiAxIHwgMik6IExldmVyVmlzdWFsIHtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjIpO1xuICAgIGNvbnN0IGdsb3cgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdzb2Z0X2dsb3cnKVxuICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAuc2V0VGludCgweGZmYzk0YSlcbiAgICAgIC5zZXRBbHBoYSgwKTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5zcHJpdGUoMCwgMCwgJ2JyYXNzX2xldmVyJywgMCkuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3QgYmFkZ2VCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgYmFkZ2VUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdcdTIxOTAgMTBcdTIxOTIxJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZlZjNjNycsXG4gICAgICAgIHN0cm9rZTogJyMxYzEwMDgnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgaGl0Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCAwLCA4OCwgMTA4KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBoaXRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgICB0aGlzLnB1bGxDYXJyeUxldmVyKGZyb21Db2wpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgY29udGFpbmVyLmFkZChbZ2xvdywgc3ByaXRlLCBiYWRnZUJnLCBiYWRnZVRleHQsIGhpdFpvbmVdKTtcblxuICAgIHJldHVybiB7XG4gICAgICBmcm9tQ29sLFxuICAgICAgY29udGFpbmVyLFxuICAgICAgZ2xvdyxcbiAgICAgIHNwcml0ZSxcbiAgICAgIGJhZGdlQmcsXG4gICAgICBiYWRnZVRleHQsXG4gICAgICBoaXRab25lLFxuICAgICAgcHVsbGVkVGltZXI6IDAsXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlRm9yZ2VTdGF0aW9uKCk6IHZvaWQge1xuICAgIHRoaXMuZm9yZ2VDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTYpO1xuICAgIHRoaXMuZm9yZ2VQYW5lbEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmZvcmdlR2xvdyA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgMCwgJ3NvZnRfZ2xvdycpXG4gICAgICAuc2V0QmxlbmRNb2RlKFBoYXNlci5CbGVuZE1vZGVzLkFERClcbiAgICAgIC5zZXRUaW50KDB4MzRkMzk5KVxuICAgICAgLnNldEFscGhhKDApO1xuXG4gICAgdGhpcy5mb3JnZVRpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnSU5HT1QgV0VJR0hUJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2YzZDI5YycsXG4gICAgICAgIHN0cm9rZTogJyMxNjBkMDcnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5mb3JnZVdlaWdodFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzAwMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzM2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY4ZTcnLFxuICAgICAgICBzdHJva2U6ICcjMTYwZDA3JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuZm9yZ2VJbmdvdFByZXZpZXcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnaW5nb3QnKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuZm9yZ2VCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5mb3JnZUJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0ZPUkdFIElOR09UJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmJlYicsXG4gICAgICAgIHN0cm9rZTogJyMxODEwMGEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5mb3JnZUhpdFpvbmUgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUoMCwgMCwgMTYwLCA2NClcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5mb3JnZUhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIHRoaXMuYXR0ZW1wdEZvcmdlSW5nb3QoKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuZm9yZ2VDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMuZm9yZ2VQYW5lbEJnLFxuICAgICAgdGhpcy5mb3JnZUdsb3csXG4gICAgICB0aGlzLmZvcmdlVGl0bGVUZXh0LFxuICAgICAgdGhpcy5mb3JnZVdlaWdodFRleHQsXG4gICAgICB0aGlzLmZvcmdlSW5nb3RQcmV2aWV3LFxuICAgICAgdGhpcy5mb3JnZUJ0bkJnLFxuICAgICAgdGhpcy5mb3JnZUJ0blRleHQsXG4gICAgICB0aGlzLmZvcmdlSGl0Wm9uZSxcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDcwKTtcbiAgICB0aGlzLmh1ZEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMub3JkZXJCYWRnZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ09SREVSICMxJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZiYmYyNCcsXG4gICAgICAgIHN0cm9rZTogJyMxMjBiMDcnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5lcXVhdGlvbkJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmVxdWF0aW9uVGV4dEEgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzI3Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZkZTY4YScsXG4gICAgICAgIHN0cm9rZTogJyMxMjBiMDcnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZXF1YXRpb25QbHVzID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcrJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgIGNvbG9yOiAnI2NiZDVlMScsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuZXF1YXRpb25UZXh0QiA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnMTYnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNnB4JyxcbiAgICAgICAgY29sb3I6ICcjN2RkM2ZjJyxcbiAgICAgICAgc3Ryb2tlOiAnIzEyMGIwNycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5lcXVhdGlvbkVxID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICc9ID8nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNHB4JyxcbiAgICAgICAgY29sb3I6ICcjNmVlN2I3JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU0NPUkUgMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY3ZTYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMuc3RyZWFrVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU1RSRUFLIDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjNmVlN2I3JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnN0YWJpbGl0eUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnN0YWJpbGl0eUZpbGwgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuc3RhYmlsaXR5VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU1RBQklMSVRZIDEwMCUnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmVmM2M3JyxcbiAgICAgICAgc3Ryb2tlOiAnIzE0MGMwOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBNdXRlIGJ1dHRvbiAoNDR4NDRweCB0YXAgdGFyZ2V0KVxuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLm11dGVCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5tdXRlTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NGWCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZWYzYzcnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLm11dGVCdG4uYWRkKFt0aGlzLm11dGVCZywgdGhpcy5tdXRlTGFiZWxdKTtcbiAgICB0aGlzLm11dGVCdG4uc2V0SW50ZXJhY3RpdmUobmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgtMjQsIC0yMiwgNDgsIDQ0KSwgUGhhc2VyLkdlb20uUmVjdGFuZ2xlLkNvbnRhaW5zKTtcbiAgICB0aGlzLm11dGVCdG4ub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZUxhYmVsLnNldFRleHQobXV0ZWQgPyAnTVVURScgOiAnU0ZYJyk7XG4gICAgICB0aGlzLmRyYXdNdXRlQnV0dG9uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5odWRCZyxcbiAgICAgIHRoaXMub3JkZXJCYWRnZVRleHQsXG4gICAgICB0aGlzLmVxdWF0aW9uQmcsXG4gICAgICB0aGlzLmVxdWF0aW9uVGV4dEEsXG4gICAgICB0aGlzLmVxdWF0aW9uUGx1cyxcbiAgICAgIHRoaXMuZXF1YXRpb25UZXh0QixcbiAgICAgIHRoaXMuZXF1YXRpb25FcSxcbiAgICAgIHRoaXMuc2NvcmVUZXh0LFxuICAgICAgdGhpcy5zdHJlYWtUZXh0LFxuICAgICAgdGhpcy5zdGFiaWxpdHlCZyxcbiAgICAgIHRoaXMuc3RhYmlsaXR5RmlsbCxcbiAgICAgIHRoaXMuc3RhYmlsaXR5VGV4dCxcbiAgICAgIHRoaXMubXV0ZUJ0bixcbiAgICBdKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUHJlc3N1cmVCYW5uZXIoKTogdm9pZCB7XG4gICAgdGhpcy5wcmVzc3VyZUJhbm5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg3Mikuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5wcmVzc3VyZUJhbm5lckJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnByZXNzdXJlQmFubmVyVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmJlYicsXG4gICAgICAgIHN0cm9rZTogJyMxZTA4MDQnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMucHJlc3N1cmVCYW5uZXIuYWRkKFt0aGlzLnByZXNzdXJlQmFubmVyQmcsIHRoaXMucHJlc3N1cmVCYW5uZXJUZXh0XSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUZlZWRiYWNrQmFubmVyKCk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNzQpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZmVlZGJhY2tCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5mZWVkYmFja1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmZiZWInLFxuICAgICAgICBzdHJva2U6ICcjMTIwYTA2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLmZlZWRiYWNrQ29udGFpbmVyLmFkZChbdGhpcy5mZWVkYmFja0JnLCB0aGlzLmZlZWRiYWNrVGV4dF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVUaXRsZU92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy50aXRsZU92ZXJsYXkgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoOTApO1xuICAgIGNvbnN0IGRpbSA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMDAsIDEwMCwgMHgwZDA4MDYsIDAuNjIpLnNldE5hbWUoJ2RpbScpO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldE5hbWUoJ2NhcmQnKTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMDgsICdDUllTVEFMIEZPVU5EUlkgTUFUSCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiQ2hha3JhIFBldGNoXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzQycHgnLFxuICAgICAgICBjb2xvcjogJyNmYmJmMjQnLFxuICAgICAgICBzdHJva2U6ICcjMWIwZjA3JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA3LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldE5hbWUoJ3RpdGxlJyk7XG5cbiAgICBjb25zdCBzdWJ0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAtNjAsICdSRUdST1VQSU5HIEZPVU5EUlkgIFx1MjAyMiAgR1JBREUgMlx1MjAxMzMgQURESVRJT04nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxN3B4JyxcbiAgICAgICAgY29sb3I6ICcjN2RkM2ZjJyxcbiAgICAgICAgc3Ryb2tlOiAnIzEyMGIwNycsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXROYW1lKCdzdWJ0aXRsZScpO1xuXG4gICAgY29uc3QgaG93VG8gPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDAsXG4gICAgICAgIC02LFxuICAgICAgICAnMS4gUG91ciBPcmUgQ2h1dGVzIGludG8gT25lcywgVGVucyAmIEh1bmRyZWRzXFxuMi4gUHVsbCBCcmFzcyAxMFx1MjE5MjEgTGV2ZXJzIGJlZm9yZSAxMCsgY3J5c3RhbHMgb3ZlcmhlYXQhXFxuMy4gUHVsbCBGb3JnZSBJbmdvdCB0byB2ZXJpZnkgdGhlIGV4YWN0IHN1bSEnLFxuICAgICAgICB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgICAgY29sb3I6ICcjZjVlNmQzJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgbGluZVNwYWNpbmc6IDYsXG4gICAgICAgIH0sXG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXROYW1lKCdob3d0bycpO1xuXG4gICAgY29uc3Qgc3RhcnRCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0TmFtZSgnc3RhcnRCdG5CZycpO1xuICAgIGNvbnN0IHN0YXJ0QnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA5MiwgJ1NUQVJUIFNISUZUJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmJlYicsXG4gICAgICAgIHN0cm9rZTogJyMyNDEyMDUnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0TmFtZSgnc3RhcnRCdG5UZXh0Jyk7XG5cbiAgICBjb25zdCBzdGFydFpvbmUgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUoMCwgOTIsIDI2MCwgNjYpXG4gICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pXG4gICAgICAuc2V0TmFtZSgnc3RhcnRab25lJyk7XG4gICAgc3RhcnRab25lLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRTaGlmdCgpO1xuICAgIH0pO1xuXG4gICAgY29uc3QgY29udHJvbHNIaW50ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICAwLFxuICAgICAgICAxNDIsXG4gICAgICAgIHRoaXMuaXNUb3VjaERldmljZVxuICAgICAgICAgID8gJ1RhcCBDaHV0ZXMsIENhcnJ5IExldmVycyAmIEZvcmdlIEluZ290J1xuICAgICAgICAgIDogJ0NsaWNrIG9yIHVzZSBLZXlzOiBbMS8yLzNdIFBvdXIgIFx1MjAyMiAgW0ovS10gQ2FycnkgIFx1MjAyMiAgW1NwYWNlXSBGb3JnZScsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnXCJWYXJlbGEgUm91bmRcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNkNmMxYTcnLFxuICAgICAgICB9LFxuICAgICAgKVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0TmFtZSgnY29udHJvbHNIaW50Jyk7XG5cbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGQoW2RpbSwgY2FyZCwgdGl0bGUsIHN1YnRpdGxlLCBob3dUbywgc3RhcnRCdG5CZywgc3RhcnRCdG5UZXh0LCBzdGFydFpvbmUsIGNvbnRyb2xzSGludF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVHYW1lT3Zlck92ZXJsYXkoKTogdm9pZCB7XG4gICAgdGhpcy5nYW1lT3Zlck92ZXJsYXkgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoOTIpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGNvbnN0IGRpbSA9IHRoaXMuYWRkLnJlY3RhbmdsZSgwLCAwLCAxMDAsIDEwMCwgMHgwZDA3MDYsIDAuNzIpLnNldE5hbWUoJ2dvRGltJyk7XG4gICAgY29uc3QgY2FyZCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0TmFtZSgnZ29DYXJkJyk7XG5cbiAgICBjb25zdCBoZWFkaW5nID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC05NiwgJ0ZVUk5BQ0UgTUVMVERPV04hJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMzhweCcsXG4gICAgICAgIGNvbG9yOiAnI2Y4NzE3MScsXG4gICAgICAgIHN0cm9rZTogJyMxZDA3MDcnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDYsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0TmFtZSgnZ29IZWFkaW5nJyk7XG5cbiAgICB0aGlzLmdhbWVPdmVyU3RhdHNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1wiVmFyZWxhIFJvdW5kXCIsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNmZWYzYzcnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIGxpbmVTcGFjaW5nOiA4LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldE5hbWUoJ2dvU3RhdHMnKTtcblxuICAgIGNvbnN0IHJldHJ5QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldE5hbWUoJ3JldHJ5QmcnKTtcbiAgICBjb25zdCByZXRyeVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgOTQsICdORVcgU0hJRlQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdcIkNoYWtyYSBQZXRjaFwiLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmYmViJyxcbiAgICAgICAgc3Ryb2tlOiAnIzI0MTIwNScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXROYW1lKCdyZXRyeVRleHQnKTtcblxuICAgIGNvbnN0IHJldHJ5Wm9uZSA9IHRoaXMuYWRkXG4gICAgICAuem9uZSgwLCA5NCwgMjQwLCA2MilcbiAgICAgIC5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSlcbiAgICAgIC5zZXROYW1lKCdyZXRyeVpvbmUnKTtcbiAgICByZXRyeVpvbmUub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zdGFydFNoaWZ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmdhbWVPdmVyT3ZlcmxheS5hZGQoW2RpbSwgY2FyZCwgaGVhZGluZywgdGhpcy5nYW1lT3ZlclN0YXRzVGV4dCwgcmV0cnlCZywgcmV0cnlUZXh0LCByZXRyeVpvbmVdKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEtleWJvYXJkKCk6IHZvaWQge1xuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBpZiAoIWtiKSByZXR1cm47XG5cbiAgICBrYi5vbigna2V5ZG93bicsIChldjogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3RpdGxlJyB8fCB0aGlzLnNjcmVlbk1vZGUgPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgICAgaWYgKGV2LmNvZGUgPT09ICdTcGFjZScgfHwgZXYuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICAgIHRoaXMuc3RhcnRTaGlmdCgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICAgIGlmIChldi5jb2RlID09PSAnRGlnaXQxJyB8fCBldi5jb2RlID09PSAnS2V5QScpIHRoaXMuaGFuZGxlQ2h1dGVUYXAoMCk7XG4gICAgICBlbHNlIGlmIChldi5jb2RlID09PSAnRGlnaXQyJyB8fCBldi5jb2RlID09PSAnS2V5UycpIHRoaXMuaGFuZGxlQ2h1dGVUYXAoMSk7XG4gICAgICBlbHNlIGlmIChldi5jb2RlID09PSAnRGlnaXQzJyB8fCBldi5jb2RlID09PSAnS2V5RCcpIHRoaXMuaGFuZGxlQ2h1dGVUYXAoMik7XG4gICAgICBlbHNlIGlmIChldi5jb2RlID09PSAnS2V5SicgfHwgZXYuY29kZSA9PT0gJ0tleVEnKSB0aGlzLnB1bGxDYXJyeUxldmVyKDEpO1xuICAgICAgZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0tleUsnIHx8IGV2LmNvZGUgPT09ICdLZXlFJykgdGhpcy5wdWxsQ2FycnlMZXZlcigyKTtcbiAgICAgIGVsc2UgaWYgKGV2LmNvZGUgPT09ICdTcGFjZScgfHwgZXYuY29kZSA9PT0gJ0VudGVyJykgdGhpcy5hdHRlbXB0Rm9yZ2VJbmdvdCgpO1xuICAgICAgZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0tleUMnKSB0aGlzLmNsZWFuRmlyc3RTbGFnKCk7XG4gICAgICBlbHNlIGlmIChldi5jb2RlID09PSAnS2V5TScpIHtcbiAgICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgdGhpcy5tdXRlTGFiZWwuc2V0VGV4dChtdXRlZCA/ICdNVVRFJyA6ICdTRlgnKTtcbiAgICAgICAgdGhpcy5kcmF3TXV0ZUJ1dHRvbigpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gUkVTUE9OU0lWRSBMQVlPVVQgPT09PT09PT09PT09PT09PT09PT1cblxuICBwcml2YXRlIGxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudmlld1cgPSB3O1xuICAgIHRoaXMudmlld0ggPSBoO1xuICAgIGNvbnN0IGlzQ29tcGFjdCA9IHcgPCA5MjAgfHwgaCA8IDQ2MDtcbiAgICB0aGlzLnVpU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLm1pbih3IC8gMTI4MCwgaCAvIDcyMCksIDAuNTYsIDEuMTUpO1xuXG4gICAgLy8gQmFja2dyb3VuZCBjb3ZlciBmaXRcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIFRvcCBIVUQgYmFyXG4gICAgY29uc3QgaHVkSCA9IE1hdGgubWF4KDU0LCBNYXRoLm1pbig3NiwgaCAqIDAuMTI1KSk7XG4gICAgdGhpcy5odWRCZy5jbGVhcigpO1xuICAgIHRoaXMuaHVkQmcuZmlsbFN0eWxlKDB4MTYwZjBiLCAwLjkyKTtcbiAgICB0aGlzLmh1ZEJnLmZpbGxSZWN0KDAsIDAsIHcsIGh1ZEgpO1xuICAgIHRoaXMuaHVkQmcubGluZVN0eWxlKDMsIDB4Yjg4NjNiLCAwLjkpO1xuICAgIHRoaXMuaHVkQmcubGluZUJldHdlZW4oMCwgaHVkSCwgdywgaHVkSCk7XG5cbiAgICAvLyBMZWF2ZSBzYWZlIG1hcmdpbiBvbiB0b3AtbGVmdCBmb3IgbW9iaWxlIGhvc3QgUGxheSBidXR0b25cbiAgICBjb25zdCBsZWZ0U2FmZSA9IGlzQ29tcGFjdCA/IDU2IDogMjA7XG4gICAgY29uc3QgaHVkTWlkWSA9IGh1ZEggLyAyO1xuXG4gICAgdGhpcy5vcmRlckJhZGdlVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKGxlZnRTYWZlLCBodWRNaWRZKVxuICAgICAgLnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICcxNXB4JyA6ICcxOXB4Jyk7XG5cbiAgICAvLyBDZW50ZXIgZXF1YXRpb24gcGxhcXVlXG4gICAgY29uc3QgZXFXID0gaXNDb21wYWN0ID8gTWF0aC5taW4oMjQwLCB3ICogMC4zKSA6IDI5MDtcbiAgICBjb25zdCBlcUggPSBodWRIIC0gMTI7XG4gICAgY29uc3QgZXFYID0gaXNDb21wYWN0ID8gdyAqIDAuMzcgOiB3ICogMC40O1xuICAgIHRoaXMuZXF1YXRpb25CZy5jbGVhcigpO1xuICAgIHRoaXMuZXF1YXRpb25CZy5maWxsU3R5bGUoMHgyNjFhMTIsIDAuOTYpO1xuICAgIHRoaXMuZXF1YXRpb25CZy5maWxsUm91bmRlZFJlY3QoZXFYIC0gZXFXIC8gMiwgaHVkTWlkWSAtIGVxSCAvIDIsIGVxVywgZXFILCAxMCk7XG4gICAgdGhpcy5lcXVhdGlvbkJnLmxpbmVTdHlsZSgyLCAweGQ5OWIzOCwgMC45NSk7XG4gICAgdGhpcy5lcXVhdGlvbkJnLnN0cm9rZVJvdW5kZWRSZWN0KGVxWCAtIGVxVyAvIDIsIGh1ZE1pZFkgLSBlcUggLyAyLCBlcVcsIGVxSCwgMTApO1xuXG4gICAgY29uc3QgZXFGb250ID0gaXNDb21wYWN0ID8gJzIxcHgnIDogJzI3cHgnO1xuICAgIHRoaXMuZXF1YXRpb25UZXh0QS5zZXRGb250U2l6ZShlcUZvbnQpLnNldFBvc2l0aW9uKGVxWCAtIGVxVyAqIDAuMjgsIGh1ZE1pZFkpO1xuICAgIHRoaXMuZXF1YXRpb25QbHVzLnNldEZvbnRTaXplKGVxRm9udCkuc2V0UG9zaXRpb24oZXFYIC0gZXFXICogMC4wOCwgaHVkTWlkWSk7XG4gICAgdGhpcy5lcXVhdGlvblRleHRCLnNldEZvbnRTaXplKGVxRm9udCkuc2V0UG9zaXRpb24oZXFYICsgZXFXICogMC4xMiwgaHVkTWlkWSk7XG4gICAgdGhpcy5lcXVhdGlvbkVxLnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICcxOXB4JyA6ICcyNHB4Jykuc2V0UG9zaXRpb24oZXFYICsgZXFXICogMC4zNCwgaHVkTWlkWSk7XG5cbiAgICAvLyBTY29yZSAmIFN0cmVha1xuICAgIGNvbnN0IHN0YXRzWCA9IGlzQ29tcGFjdCA/IHcgKiAwLjYyIDogdyAqIDAuNjU7XG4gICAgdGhpcy5zY29yZVRleHQuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzE0cHgnIDogJzE3cHgnKS5zZXRQb3NpdGlvbihzdGF0c1gsIGh1ZE1pZFkgLSAoaXNDb21wYWN0ID8gOSA6IDExKSk7XG4gICAgdGhpcy5zdHJlYWtUZXh0LnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4Jykuc2V0UG9zaXRpb24oc3RhdHNYLCBodWRNaWRZICsgKGlzQ29tcGFjdCA/IDEwIDogMTIpKTtcblxuICAgIC8vIFN0YWJpbGl0eSBiYXJcbiAgICBjb25zdCBzdGFiVyA9IGlzQ29tcGFjdCA/IDEyMCA6IDE2ODtcbiAgICBjb25zdCBzdGFiSCA9IGlzQ29tcGFjdCA/IDIwIDogMjQ7XG4gICAgY29uc3Qgc3RhYlggPSB3IC0gKGlzQ29tcGFjdCA/IDEzMiA6IDE3OCk7XG4gICAgdGhpcy5zdGFiaWxpdHlCZy5jbGVhcigpO1xuICAgIHRoaXMuc3RhYmlsaXR5QmcuZmlsbFN0eWxlKDB4MmExODEyLCAxKTtcbiAgICB0aGlzLnN0YWJpbGl0eUJnLmZpbGxSb3VuZGVkUmVjdChzdGFiWCAtIHN0YWJXIC8gMiwgaHVkTWlkWSAtIHN0YWJIIC8gMiwgc3RhYlcsIHN0YWJILCA4KTtcbiAgICB0aGlzLnN0YWJpbGl0eUJnLmxpbmVTdHlsZSgyLCAweGI4ODYzYiwgMC45KTtcbiAgICB0aGlzLnN0YWJpbGl0eUJnLnN0cm9rZVJvdW5kZWRSZWN0KHN0YWJYIC0gc3RhYlcgLyAyLCBodWRNaWRZIC0gc3RhYkggLyAyLCBzdGFiVywgc3RhYkgsIDgpO1xuICAgIHRoaXMuc3RhYmlsaXR5VGV4dFxuICAgICAgLnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JylcbiAgICAgIC5zZXRQb3NpdGlvbihzdGFiWCwgaHVkTWlkWSk7XG4gICAgdGhpcy5kcmF3U3RhYmlsaXR5QmFyKHN0YWJYLCBodWRNaWRZLCBzdGFiVywgc3RhYkgpO1xuXG4gICAgLy8gTXV0ZSBidXR0b25cbiAgICB0aGlzLm11dGVCdG4uc2V0UG9zaXRpb24odyAtIDM0LCBodWRNaWRZKTtcbiAgICB0aGlzLmRyYXdNdXRlQnV0dG9uKCk7XG5cbiAgICAvLyBNYWluIHBsYXlmaWVsZCBjb29yZGluYXRlcyAocmVzZXJ2ZSBjbGVhbiB0b3Agc3RyaXAgZm9yIHByZXNzdXJlIGJhbm5lcilcbiAgICBjb25zdCBwbGF5VG9wID0gaHVkSCArIChpc0NvbXBhY3QgPyAyNiA6IDM2KTtcbiAgICBjb25zdCBwbGF5Qm90dG9tID0gaCAtIDEwO1xuICAgIGNvbnN0IHBsYXlIID0gcGxheUJvdHRvbSAtIHBsYXlUb3A7XG5cbiAgICAvLyBIb3Jpem9udGFsIGJhbmRzOiBBcHByZW50aWNlIChsZWZ0IDEzJSksIDMgQ29sdW1ucyAobWlkZGxlIDY0JSksIEZvcmdlIFN0YXRpb24gKHJpZ2h0IDIxJSlcbiAgICBjb25zdCBhcHBYID0gdyAqIDAuMDg1O1xuICAgIGNvbnN0IGNvbHNMZWZ0ID0gdyAqIDAuMTY1O1xuICAgIGNvbnN0IGNvbHNSaWdodCA9IHcgKiAwLjc4NTtcbiAgICBjb25zdCBjb2xzVyA9IGNvbHNSaWdodCAtIGNvbHNMZWZ0O1xuICAgIGNvbnN0IGNvbFNwYW4gPSBjb2xzVyAvIDM7XG4gICAgY29uc3QgZm9yZ2VYID0gdyAqIDAuODk7XG5cbiAgICAvLyBBcHByZW50aWNlIHBsYWNlbWVudFxuICAgIHRoaXMuYXBwcmVudGljZUJhc2VTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKChwbGF5SCAqIDAuNjIpIC8gMzQwLCAwLjM0LCAwLjcyKTtcbiAgICB0aGlzLmFwcHJlbnRpY2Uuc2V0UG9zaXRpb24oYXBwWCwgcGxheUJvdHRvbSAtIHBsYXlIICogMC4wNCkuc2V0U2NhbGUodGhpcy5hcHByZW50aWNlQmFzZVNjYWxlKTtcblxuICAgIC8vIFZlcnRpY2FsIHBvc2l0aW9ucyBpbnNpZGUgY29sdW1uc1xuICAgIGNvbnN0IGhlYWRlclkgPSBwbGF5VG9wICsgcGxheUggKiAwLjA3NTtcbiAgICBjb25zdCBjaHV0ZVkgPSBwbGF5VG9wICsgcGxheUggKiAwLjI0NTtcbiAgICBjb25zdCBjcnVjaWJsZVkgPSBwbGF5VG9wICsgcGxheUggKiAwLjY1O1xuICAgIGNvbnN0IGdhdWdlWSA9IHBsYXlUb3AgKyBwbGF5SCAqIDAuODg1O1xuXG4gICAgLy8gRHJhdyBjcmlzcCByaXZldGVkIGlyb24gJiBicmFzcyBjb2x1bW4gZGl2aWRlcnMgYW5kIG92ZXJoZWFkIGNhcnJ5IHBpcGVzXG4gICAgdGhpcy5kaXZpZGVyc0dmeC5jbGVhcigpO1xuICAgIHRoaXMucGlwZXNHZnguY2xlYXIoKTtcblxuICAgIC8vIE92ZXJoZWFkIGNhcnJ5IHBpcGVzIGNvbm5lY3RpbmcgT25lcyAtPiBUZW5zIC0+IEh1bmRyZWRzXG4gICAgY29uc3QgcGlwZVkgPSBjcnVjaWJsZVkgLSBwbGF5SCAqIDAuMTc7XG4gICAgdGhpcy5waXBlc0dmeC5saW5lU3R5bGUoTWF0aC5tYXgoOCwgMTMgKiB0aGlzLnVpU2NhbGUpLCAweDc4NTAyMSwgMC45NSk7XG4gICAgdGhpcy5waXBlc0dmeC5saW5lQmV0d2Vlbihjb2xzTGVmdCArIGNvbFNwYW4gKiAwLjUsIHBpcGVZLCBjb2xzTGVmdCArIGNvbFNwYW4gKiAyLjUsIHBpcGVZKTtcbiAgICB0aGlzLnBpcGVzR2Z4LmxpbmVTdHlsZShNYXRoLm1heCgzLCA1ICogdGhpcy51aVNjYWxlKSwgMHhkYmE0NGEsIDAuOSk7XG4gICAgdGhpcy5waXBlc0dmeC5saW5lQmV0d2Vlbihjb2xzTGVmdCArIGNvbFNwYW4gKiAwLjUsIHBpcGVZIC0gMiwgY29sc0xlZnQgKyBjb2xTcGFuICogMi41LCBwaXBlWSAtIDIpO1xuXG4gICAgLy8gQ29sdW1uIGRpdmlkZXJzXG4gICAgZm9yIChsZXQgZCA9IDA7IGQgPD0gMzsgZCsrKSB7XG4gICAgICBjb25zdCBkeCA9IGNvbHNMZWZ0ICsgZCAqIGNvbFNwYW47XG4gICAgICB0aGlzLmRpdmlkZXJzR2Z4LmZpbGxTdHlsZSgweDFmMTcxMywgMC45Mik7XG4gICAgICB0aGlzLmRpdmlkZXJzR2Z4LmZpbGxSZWN0KGR4IC0gNSwgcGxheVRvcCArIDQsIDEwLCBwbGF5SCAtIDgpO1xuICAgICAgdGhpcy5kaXZpZGVyc0dmeC5saW5lU3R5bGUoMiwgMHhjNzkyM2UsIDAuODUpO1xuICAgICAgdGhpcy5kaXZpZGVyc0dmeC5saW5lQmV0d2VlbihkeCAtIDUsIHBsYXlUb3AgKyA0LCBkeCAtIDUsIHBsYXlCb3R0b20gLSA0KTtcbiAgICAgIHRoaXMuZGl2aWRlcnNHZngubGluZUJldHdlZW4oZHggKyA1LCBwbGF5VG9wICsgNCwgZHggKyA1LCBwbGF5Qm90dG9tIC0gNCk7XG4gICAgICAvLyBSaXZldHMgYWxvbmcgZGl2aWRlcnNcbiAgICAgIHRoaXMuZGl2aWRlcnNHZnguZmlsbFN0eWxlKDB4ZTViODY5LCAwLjkpO1xuICAgICAgZm9yIChsZXQgcnkgPSBwbGF5VG9wICsgMjA7IHJ5IDwgcGxheUJvdHRvbSAtIDE2OyByeSArPSA0Nikge1xuICAgICAgICB0aGlzLmRpdmlkZXJzR2Z4LmZpbGxDaXJjbGUoZHgsIHJ5LCAyLjUpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBvc2l0aW9uIGVhY2ggY29sdW1uXG4gICAgY29uc3QgY3J1Y2libGVTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKChjb2xTcGFuICogMC43MikgLyAyNTYsIChwbGF5SCAqIDAuNDIpIC8gMjU2KSwgMC4zOCwgMC44Mik7XG4gICAgY29uc3QgY2h1dGVXID0gTWF0aC5taW4oY29sU3BhbiAqIDAuNzgsIDE1Mik7XG4gICAgY29uc3QgY2h1dGVIID0gTWF0aC5tYXgoNDYsIE1hdGgubWluKDYyLCBwbGF5SCAqIDAuMTM1KSk7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDM7IGkrKykge1xuICAgICAgY29uc3QgY3YgPSB0aGlzLmNvbFZpc3VhbHNbaV07XG4gICAgICBjb25zdCBjeCA9IGNvbHNMZWZ0ICsgY29sU3BhbiAqIChpICsgMC41KTtcbiAgICAgIGN2LmNvbFggPSBjeDtcbiAgICAgIGN2LmNydWNpYmxlWSA9IGNydWNpYmxlWTtcbiAgICAgIGN2LmNodXRlWSA9IGNodXRlWTtcbiAgICAgIGN2LmNvbnRhaW5lci5zZXRQb3NpdGlvbigwLCAwKTtcblxuICAgICAgLy8gSGVhZGVyIHBsYXRlXG4gICAgICBjb25zdCBodyA9IE1hdGgubWluKGNvbFNwYW4gKiAwLjg0LCAxNzQpO1xuICAgICAgY29uc3QgaGggPSBNYXRoLm1heCgzNCwgcGxheUggKiAwLjA5NSk7XG4gICAgICBjdi5oZWFkZXJCZy5jbGVhcigpO1xuICAgICAgY3YuaGVhZGVyQmcuZmlsbFN0eWxlKDB4MWMxMzBlLCAwLjkyKTtcbiAgICAgIGN2LmhlYWRlckJnLmZpbGxSb3VuZGVkUmVjdChjeCAtIGh3IC8gMiwgaGVhZGVyWSAtIGhoIC8gMiwgaHcsIGhoLCA4KTtcbiAgICAgIGN2LmhlYWRlckJnLmxpbmVTdHlsZSgyLCBDT0xfTUVUQVtpXS5jb2xvciwgMC44OCk7XG4gICAgICBjdi5oZWFkZXJCZy5zdHJva2VSb3VuZGVkUmVjdChjeCAtIGh3IC8gMiwgaGVhZGVyWSAtIGhoIC8gMiwgaHcsIGhoLCA4KTtcblxuICAgICAgY3YuaGVhZGVyVGV4dFxuICAgICAgICAuc2V0UG9zaXRpb24oY3gsIGhlYWRlclkgLSBoaCAqIDAuMTUpXG4gICAgICAgIC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTRweCcgOiAnMThweCcpO1xuICAgICAgY3Yuc3ViVGV4dFxuICAgICAgICAuc2V0UG9zaXRpb24oY3gsIGhlYWRlclkgKyBoaCAqIDAuMjYpXG4gICAgICAgIC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuXG4gICAgICAvLyBDaHV0ZSBidXR0b25cbiAgICAgIGN2LmNodXRlQnRuLnNldFBvc2l0aW9uKGN4LCBjaHV0ZVkpO1xuICAgICAgY3YuY2h1dGVCdG4uaW5wdXQ/LmhpdEFyZWEuc2V0VG8oLWNodXRlVyAvIDIsIC1jaHV0ZUggLyAyLCBjaHV0ZVcsIGNodXRlSCk7XG4gICAgICBjdi5jaHV0ZURpZ2l0cy5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTZweCcgOiAnMjBweCcpLnNldFBvc2l0aW9uKDAsIC1jaHV0ZUggKiAwLjE3KTtcbiAgICAgIGN2LmNodXRlTGFiZWwuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzEycHgnIDogJzE0cHgnKS5zZXRQb3NpdGlvbigwLCBjaHV0ZUggKiAwLjIyKTtcblxuICAgICAgLy8gQ3J1Y2libGVcbiAgICAgIGN2LmNydWNpYmxlLnNldFBvc2l0aW9uKGN4LCBjcnVjaWJsZVkpLnNldFNjYWxlKGNydWNpYmxlU2NhbGUpO1xuICAgICAgY3YuY3J1Y2libGVHbG93LnNldFBvc2l0aW9uKGN4LCBjcnVjaWJsZVkgLSAyMiAqIGNydWNpYmxlU2NhbGUpLnNldFNjYWxlKGNydWNpYmxlU2NhbGUgKiAyLjIpO1xuICAgICAgY3YuY3J5c3RhbExheWVyLnNldFBvc2l0aW9uKGN4LCBjcnVjaWJsZVkgLSA4NCAqIGNydWNpYmxlU2NhbGUpO1xuXG4gICAgICAvLyBDb3VudCBiYWRnZSBvbiBjcnVjaWJsZSBmcm9udFxuICAgICAgY29uc3QgYmFkZ2VSID0gTWF0aC5tYXgoMjAsIDI3ICogY3J1Y2libGVTY2FsZSk7XG4gICAgICBjdi5jb3VudEJhZGdlQmcuc2V0UG9zaXRpb24oY3gsIGNydWNpYmxlWSArIDE0ICogY3J1Y2libGVTY2FsZSk7XG4gICAgICBjdi5jb3VudFRleHRcbiAgICAgICAgLnNldFBvc2l0aW9uKGN4LCBjcnVjaWJsZVkgKyAxNCAqIGNydWNpYmxlU2NhbGUpXG4gICAgICAgIC5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMjJweCcgOiAnMzBweCcpO1xuICAgICAgdGhpcy5kcmF3Q291bnRCYWRnZShjdiwgdGhpcy5jb2x1bW5zW2ldLCBiYWRnZVIpO1xuXG4gICAgICAvLyBPdmVyaGVhdCBnYXVnZVxuICAgICAgY3Yub3ZlcmhlYXRCYXJCZy5zZXRQb3NpdGlvbihjeCwgZ2F1Z2VZKTtcbiAgICAgIGN2Lm92ZXJoZWF0QmFyRmlsbC5zZXRQb3NpdGlvbihjeCwgZ2F1Z2VZKTtcbiAgICAgIGN2Lm92ZXJoZWF0VGV4dC5zZXRQb3NpdGlvbihjeCwgZ2F1Z2VZICsgMTYpLnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4Jyk7XG4gICAgfVxuXG4gICAgLy8gUG9zaXRpb24gMiBCcmFzcyBDYXJyeSBMZXZlcnMgb24gdGhlIGNvbHVtbiBkaXZpZGVyc1xuICAgIGNvbnN0IGxldmVyU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChjcnVjaWJsZVNjYWxlICogMC41NiwgMC4yNCwgMC40NCk7XG4gICAgZm9yIChjb25zdCBsdiBvZiB0aGlzLmxldmVycykge1xuICAgICAgY29uc3QgZGl2aWRlcklkeCA9IGx2LmZyb21Db2wgPT09IDEgPyAxIDogMjtcbiAgICAgIGNvbnN0IGx4ID0gY29sc0xlZnQgKyBkaXZpZGVySWR4ICogY29sU3BhbjtcbiAgICAgIGNvbnN0IGx5ID0gY3J1Y2libGVZIC0gcGxheUggKiAwLjA1O1xuICAgICAgbHYuY29udGFpbmVyLnNldFBvc2l0aW9uKGx4LCBseSk7XG4gICAgICBsdi5zcHJpdGUuc2V0U2NhbGUobGV2ZXJTY2FsZSk7XG4gICAgICBsdi5nbG93LnNldFNjYWxlKGxldmVyU2NhbGUgKiAyLjgpO1xuICAgICAgbHYuYmFkZ2VUZXh0LnNldFBvc2l0aW9uKDAsIDQ2ICogbGV2ZXJTY2FsZSArIDE4KS5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpO1xuICAgICAgbHYuaGl0Wm9uZS5zZXRTaXplKE1hdGgubWF4KDY0LCBjb2xTcGFuICogMC40MiksIE1hdGgubWF4KDc4LCBwbGF5SCAqIDAuMjQpKTtcbiAgICB9XG5cbiAgICAvLyBGb3JnZSBJbmdvdCBTdGF0aW9uIG9uIHRoZSByaWdodFxuICAgIGNvbnN0IGZvcmdlVyA9IE1hdGgubWF4KDEzOCwgdyAqIDAuMTg1KTtcbiAgICBjb25zdCBmb3JnZUggPSBwbGF5SCAqIDAuODI7XG4gICAgY29uc3QgZm9yZ2VZID0gcGxheVRvcCArIHBsYXlIICogMC41O1xuICAgIHRoaXMuZm9yZ2VDb250YWluZXIuc2V0UG9zaXRpb24oZm9yZ2VYLCBmb3JnZVkpO1xuICAgIHRoaXMuZm9yZ2VQYW5lbEJnLmNsZWFyKCk7XG4gICAgdGhpcy5mb3JnZVBhbmVsQmcuZmlsbFN0eWxlKDB4MWExMjBkLCAwLjkyKTtcbiAgICB0aGlzLmZvcmdlUGFuZWxCZy5maWxsUm91bmRlZFJlY3QoLWZvcmdlVyAvIDIsIC1mb3JnZUggLyAyLCBmb3JnZVcsIGZvcmdlSCwgMTQpO1xuICAgIHRoaXMuZm9yZ2VQYW5lbEJnLmxpbmVTdHlsZSgzLCAweGM3OTIzZSwgMC45KTtcbiAgICB0aGlzLmZvcmdlUGFuZWxCZy5zdHJva2VSb3VuZGVkUmVjdCgtZm9yZ2VXIC8gMiwgLWZvcmdlSCAvIDIsIGZvcmdlVywgZm9yZ2VILCAxNCk7XG5cbiAgICB0aGlzLmZvcmdlVGl0bGVUZXh0LnNldFBvc2l0aW9uKDAsIC1mb3JnZUggKiAwLjM4KS5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTNweCcgOiAnMTZweCcpO1xuICAgIHRoaXMuZm9yZ2VXZWlnaHRUZXh0LnNldFBvc2l0aW9uKDAsIC1mb3JnZUggKiAwLjIyKS5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMjhweCcgOiAnMzhweCcpO1xuICAgIHRoaXMuZm9yZ2VJbmdvdFByZXZpZXdcbiAgICAgIC5zZXRQb3NpdGlvbigwLCBmb3JnZUggKiAwLjAyKVxuICAgICAgLnNldFNjYWxlKFBoYXNlci5NYXRoLkNsYW1wKChmb3JnZUggKiAwLjMpIC8gMjU2LCAwLjI0LCAwLjQ2KSk7XG4gICAgdGhpcy5mb3JnZUdsb3cuc2V0UG9zaXRpb24oMCwgZm9yZ2VIICogMC4wMikuc2V0U2NhbGUoMS4zICogdGhpcy51aVNjYWxlKTtcblxuICAgIGNvbnN0IGZCdG5XID0gZm9yZ2VXIC0gMjA7XG4gICAgY29uc3QgZkJ0bkggPSBNYXRoLm1heCg0NiwgTWF0aC5taW4oNjIsIGZvcmdlSCAqIDAuMTgpKTtcbiAgICBjb25zdCBmQnRuWSA9IGZvcmdlSCAqIDAuMzQ7XG4gICAgdGhpcy5mb3JnZUJ0blRleHQuc2V0UG9zaXRpb24oMCwgZkJ0blkpLnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICcxNHB4JyA6ICcxN3B4Jyk7XG4gICAgdGhpcy5mb3JnZUhpdFpvbmUuc2V0UG9zaXRpb24oMCwgZkJ0blkpLnNldFNpemUoZkJ0blcsIGZCdG5IKTtcblxuICAgIC8vIFByZXNzdXJlIEJhbm5lciAoY2xlYW5seSBpbiByZXNlcnZlZCBzdHJpcCBiZWxvdyB0b3AgSFVEKVxuICAgIHRoaXMucHJlc3N1cmVCYW5uZXIuc2V0UG9zaXRpb24oKGNvbHNMZWZ0ICsgY29sc1JpZ2h0KSAvIDIsIGh1ZEggKyAoaXNDb21wYWN0ID8gMTMgOiAxOCkpO1xuXG4gICAgLy8gRmVlZGJhY2sgVG9hc3QgKGJvdHRvbSBjZW50ZXIpXG4gICAgdGhpcy5mZWVkYmFja0NvbnRhaW5lci5zZXRQb3NpdGlvbigoY29sc0xlZnQgKyBjb2xzUmlnaHQpIC8gMiwgcGxheUJvdHRvbSAtIDIwKTtcblxuICAgIC8vIERhcmtuZXNzICYgTGlnaHQgSGFsb3NcbiAgICB0aGlzLmRhcmtuZXNzT3ZlcmxheS5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNpemUodywgaCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAzOyBpKyspIHtcbiAgICAgIHRoaXMubGlnaHRIYWxvc1tpXVxuICAgICAgICAuc2V0UG9zaXRpb24odGhpcy5jb2xWaXN1YWxzW2ldLmNvbFgsIGNydWNpYmxlWSAtIDEyKVxuICAgICAgICAuc2V0VGludChDT0xfTUVUQVtpXS5jb2xvcilcbiAgICAgICAgLnNldFNjYWxlKGNydWNpYmxlU2NhbGUgKiAyLjgpO1xuICAgIH1cbiAgICB0aGlzLmxpZ2h0SGFsb3NbM10uc2V0UG9zaXRpb24odGhpcy5sZXZlcnNbMF0uY29udGFpbmVyLngsIHRoaXMubGV2ZXJzWzBdLmNvbnRhaW5lci55KS5zZXRUaW50KDB4ZmZjOTRhKS5zZXRTY2FsZSgxLjEpO1xuICAgIHRoaXMubGlnaHRIYWxvc1s0XS5zZXRQb3NpdGlvbih0aGlzLmxldmVyc1sxXS5jb250YWluZXIueCwgdGhpcy5sZXZlcnNbMV0uY29udGFpbmVyLnkpLnNldFRpbnQoMHhmZmM5NGEpLnNldFNjYWxlKDEuMSk7XG4gICAgdGhpcy5saWdodEhhbG9zWzVdLnNldFBvc2l0aW9uKGZvcmdlWCwgZm9yZ2VZKS5zZXRUaW50KDB4MzRkMzk5KS5zZXRTY2FsZSgxLjUpO1xuXG4gICAgLy8gUmVwb3NpdGlvbiBhY3RpdmUgc2xhZyBzcGlsbHNcbiAgICBmb3IgKGNvbnN0IHNwIG9mIHRoaXMuc2xhZ1NwaWxscykge1xuICAgICAgY29uc3Qgc3YgPSB0aGlzLnNsYWdWaXN1YWxzLmdldChzcC5pZCk7XG4gICAgICBpZiAoc3YpIHtcbiAgICAgICAgc3YuY29udGFpbmVyLnNldFBvc2l0aW9uKGNvbHNMZWZ0ICsgc3AueE5vcm0gKiBjb2xzVywgcGxheUJvdHRvbSAtIDQ0IC0gc3AueU5vcm0gKiA0NSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gTGF5b3V0IFRpdGxlICYgR2FtZSBPdmVyIG92ZXJsYXlzXG4gICAgdGhpcy5sYXlvdXRPdmVybGF5cyh3LCBoLCBpc0NvbXBhY3QpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRPdmVybGF5cyh3OiBudW1iZXIsIGg6IG51bWJlciwgaXNDb21wYWN0OiBib29sZWFuKTogdm9pZCB7XG4gICAgLy8gVGl0bGUgb3ZlcmxheVxuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMik7XG4gICAgY29uc3QgZGltID0gdGhpcy50aXRsZU92ZXJsYXkuZ2V0QnlOYW1lKCdkaW0nKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICAgIGRpbS5zZXRTaXplKHcsIGgpO1xuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4odyAtIDMyLCBpc0NvbXBhY3QgPyA1NjAgOiA2NjApO1xuICAgIGNvbnN0IGNhcmRIID0gTWF0aC5taW4oaCAtIDI0LCBpc0NvbXBhY3QgPyAzMjAgOiAzNzApO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLnRpdGxlT3ZlcmxheS5nZXRCeU5hbWUoJ2NhcmQnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gICAgY2FyZC5jbGVhcigpO1xuICAgIGNhcmQuZmlsbFN0eWxlKDB4MWExMTBjLCAwLjk0KTtcbiAgICBjYXJkLmZpbGxSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE4KTtcbiAgICBjYXJkLmxpbmVTdHlsZSg0LCAweGQ5OWIzOCwgMSk7XG4gICAgY2FyZC5zdHJva2VSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE4KTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy50aXRsZU92ZXJsYXkuZ2V0QnlOYW1lKCd0aXRsZScpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIGNvbnN0IHN1YiA9IHRoaXMudGl0bGVPdmVybGF5LmdldEJ5TmFtZSgnc3VidGl0bGUnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICBjb25zdCBob3dUbyA9IHRoaXMudGl0bGVPdmVybGF5LmdldEJ5TmFtZSgnaG93dG8nKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICBjb25zdCBzdGFydEJ0bkJnID0gdGhpcy50aXRsZU92ZXJsYXkuZ2V0QnlOYW1lKCdzdGFydEJ0bkJnJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICAgIGNvbnN0IHN0YXJ0QnRuVGV4dCA9IHRoaXMudGl0bGVPdmVybGF5LmdldEJ5TmFtZSgnc3RhcnRCdG5UZXh0JykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgY29uc3Qgc3RhcnRab25lID0gdGhpcy50aXRsZU92ZXJsYXkuZ2V0QnlOYW1lKCdzdGFydFpvbmUnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuWm9uZTtcbiAgICBjb25zdCBjb250cm9sc0hpbnQgPSB0aGlzLnRpdGxlT3ZlcmxheS5nZXRCeU5hbWUoJ2NvbnRyb2xzSGludCcpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gICAgdGl0bGUuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzI4cHgnIDogJzQycHgnKS5zZXRZKC1jYXJkSCAqIDAuMzIpO1xuICAgIHN1Yi5zZXRGb250U2l6ZShpc0NvbXBhY3QgPyAnMTNweCcgOiAnMTZweCcpLnNldFkoLWNhcmRIICogMC4xNyk7XG4gICAgaG93VG8uc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzEzcHgnIDogJzE2cHgnKS5zZXRZKGNhcmRIICogMC4wMSk7XG5cbiAgICBjb25zdCBidG5XID0gMjQwO1xuICAgIGNvbnN0IGJ0bkggPSBpc0NvbXBhY3QgPyA1MCA6IDYwO1xuICAgIGNvbnN0IGJ0blkgPSBjYXJkSCAqIDAuMjY7XG4gICAgc3RhcnRCdG5CZy5jbGVhcigpO1xuICAgIHN0YXJ0QnRuQmcuZmlsbFN0eWxlKDB4ZDk3NzA2LCAxKTtcbiAgICBzdGFydEJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtYnRuVyAvIDIsIGJ0blkgLSBidG5IIC8gMiwgYnRuVywgYnRuSCwgMTIpO1xuICAgIHN0YXJ0QnRuQmcubGluZVN0eWxlKDMsIDB4ZmVmMDhhLCAxKTtcbiAgICBzdGFydEJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idG5XIC8gMiwgYnRuWSAtIGJ0bkggLyAyLCBidG5XLCBidG5ILCAxMik7XG4gICAgc3RhcnRCdG5UZXh0LnNldEZvbnRTaXplKGlzQ29tcGFjdCA/ICcyMHB4JyA6ICcyNHB4Jykuc2V0WShidG5ZKTtcbiAgICBzdGFydFpvbmUuc2V0UG9zaXRpb24oMCwgYnRuWSkuc2V0U2l6ZShidG5XLCBidG5IKTtcbiAgICBjb250cm9sc0hpbnQuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzEycHgnIDogJzE0cHgnKS5zZXRZKGNhcmRIICogMC40Mik7XG5cbiAgICAvLyBHYW1lIE92ZXIgb3ZlcmxheVxuICAgIHRoaXMuZ2FtZU92ZXJPdmVybGF5LnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMik7XG4gICAgY29uc3QgZ29EaW0gPSB0aGlzLmdhbWVPdmVyT3ZlcmxheS5nZXRCeU5hbWUoJ2dvRGltJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgICBnb0RpbS5zZXRTaXplKHcsIGgpO1xuICAgIGNvbnN0IGdvVyA9IE1hdGgubWluKHcgLSAzMiwgNTIwKTtcbiAgICBjb25zdCBnb0ggPSBNYXRoLm1pbihoIC0gMjgsIGlzQ29tcGFjdCA/IDI5MCA6IDM0MCk7XG4gICAgY29uc3QgZ29DYXJkID0gdGhpcy5nYW1lT3Zlck92ZXJsYXkuZ2V0QnlOYW1lKCdnb0NhcmQnKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gICAgZ29DYXJkLmNsZWFyKCk7XG4gICAgZ29DYXJkLmZpbGxTdHlsZSgweDFhMGUwYywgMC45NSk7XG4gICAgZ29DYXJkLmZpbGxSb3VuZGVkUmVjdCgtZ29XIC8gMiwgLWdvSCAvIDIsIGdvVywgZ29ILCAxOCk7XG4gICAgZ29DYXJkLmxpbmVTdHlsZSg0LCAweGVmNDQ0NCwgMSk7XG4gICAgZ29DYXJkLnN0cm9rZVJvdW5kZWRSZWN0KC1nb1cgLyAyLCAtZ29IIC8gMiwgZ29XLCBnb0gsIDE4KTtcblxuICAgIGNvbnN0IGdvSGVhZCA9IHRoaXMuZ2FtZU92ZXJPdmVybGF5LmdldEJ5TmFtZSgnZ29IZWFkaW5nJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgY29uc3QgcmV0cnlCZyA9IHRoaXMuZ2FtZU92ZXJPdmVybGF5LmdldEJ5TmFtZSgncmV0cnlCZycpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgICBjb25zdCByZXRyeVRleHQgPSB0aGlzLmdhbWVPdmVyT3ZlcmxheS5nZXRCeU5hbWUoJ3JldHJ5VGV4dCcpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICAgIGNvbnN0IHJldHJ5Wm9uZSA9IHRoaXMuZ2FtZU92ZXJPdmVybGF5LmdldEJ5TmFtZSgncmV0cnlab25lJykgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlpvbmU7XG5cbiAgICBnb0hlYWQuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzI4cHgnIDogJzM4cHgnKS5zZXRZKC1nb0ggKiAwLjMpO1xuICAgIHRoaXMuZ2FtZU92ZXJTdGF0c1RleHQuc2V0Rm9udFNpemUoaXNDb21wYWN0ID8gJzE1cHgnIDogJzE4cHgnKS5zZXRZKC1nb0ggKiAwLjAyKTtcblxuICAgIGNvbnN0IHJCdG5ZID0gZ29IICogMC4zO1xuICAgIHJldHJ5QmcuY2xlYXIoKTtcbiAgICByZXRyeUJnLmZpbGxTdHlsZSgweGQ5NzcwNiwgMSk7XG4gICAgcmV0cnlCZy5maWxsUm91bmRlZFJlY3QoLTExNSwgckJ0blkgLSAyNywgMjMwLCA1NCwgMTIpO1xuICAgIHJldHJ5QmcubGluZVN0eWxlKDMsIDB4ZmVmMDhhLCAxKTtcbiAgICByZXRyeUJnLnN0cm9rZVJvdW5kZWRSZWN0KC0xMTUsIHJCdG5ZIC0gMjcsIDIzMCwgNTQsIDEyKTtcbiAgICByZXRyeVRleHQuc2V0WShyQnRuWSk7XG4gICAgcmV0cnlab25lLnNldFBvc2l0aW9uKDAsIHJCdG5ZKS5zZXRTaXplKDIzMCwgNTQpO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gR0FNRSBGTE9XID09PT09PT09PT09PT09PT09PT09XG5cbiAgcHVibGljIHN0YXJ0U2hpZnQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYXVkaW8ucGxheSgnbGV2ZXInKTtcbiAgICB0aGlzLnNjcmVlbk1vZGUgPSAncGxheWluZyc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMuc3RhYmlsaXR5ID0gMTAwO1xuICAgIHRoaXMub3JkZXJOdW1iZXIgPSAxO1xuICAgIHRoaXMucHJlc3N1cmVTaGlmdCA9ICdub25lJztcbiAgICB0aGlzLnByZXNzdXJlVGltZXIgPSAwO1xuICAgIHRoaXMucHJlc3N1cmVDb29sZG93biA9IDY7XG4gICAgdGhpcy5vcmRlclRyYW5zaXRpb25pbmcgPSBmYWxzZTtcbiAgICB0aGlzLmNsZWFyQWxsU2xhZ1Zpc3VhbHMoKTtcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZ2FtZU92ZXJPdmVybGF5LnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5sb2FkT3JkZXIoMSk7XG4gICAgdGhpcy5zaG93RmVlZGJhY2soJ1N0YXJ0IGF0IE9ORVM6IHRhcCBQT1VSLCB0aGVuIHB1bGwgMTBcdTIxOTIxIGlmIGl0IHJlYWNoZXMgMTArIScsIDB4ZjU5ZTBiLCA0LjApO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkT3JkZXIobnVtOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLm9yZGVyTnVtYmVyID0gbnVtO1xuICAgIHRoaXMuY3VycmVudE9yZGVyID0gZ2VuZXJhdGVPcmRlcihudW0pO1xuICAgIHRoaXMucmVzZXRDb2x1bW5zRm9yT3JkZXIodGhpcy5jdXJyZW50T3JkZXIpO1xuICAgIHRoaXMub3JkZXJUcmFuc2l0aW9uaW5nID0gZmFsc2U7XG5cbiAgICAvLyBQcm9ncmVzc2l2ZSBNaWQtUnVuIFByZXNzdXJlIFNoaWZ0czpcbiAgICAvLyBPcmRlciAyOiBTdXJnZSBGbGFyZSBpbnRyb1xuICAgIC8vIE9yZGVyIDM6IE9yZSBDaHV0ZSBKYW0gaW50cm9cbiAgICAvLyBPcmRlciA0OiBGbGlja2VyaW5nIEZvdW5kcnkgTGlnaHRzIGludHJvXG4gICAgLy8gT3JkZXIgNSs6IE1peCBvZiBqYW1zICsgdGltZWQgc3VyZ2UvZmxpY2tlciBzaGlmdHNcbiAgICBpZiAobnVtID09PSAyKSB7XG4gICAgICB0aGlzLmFjdGl2YXRlUHJlc3N1cmVTaGlmdCgnc3VyZ2UnLCAxMyk7XG4gICAgfSBlbHNlIGlmIChudW0gPT09IDMpIHtcbiAgICAgIHRoaXMuY29sdW1uc1syXS5qYW1tZWRUYXBzID0gMzsgLy8gSmFtIE9uZXMgY2h1dGVcbiAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKCdDSFVURSBKQU0hIFRhcCB0aGUgamFtbWVkIE9ORVMgY2h1dGUgMyB0aW1lcyB0byBjbGVhciBpdCEnLCAweGY5NzMxNiwgMy44KTtcbiAgICB9IGVsc2UgaWYgKG51bSA9PT0gNCkge1xuICAgICAgdGhpcy5hY3RpdmF0ZVByZXNzdXJlU2hpZnQoJ2ZsaWNrZXInLCAxNCk7XG4gICAgfSBlbHNlIGlmIChudW0gPj0gNSkge1xuICAgICAgLy8gQ2hhbmNlIG9mIGNodXRlIGphbSBvbiBhIG5vbi16ZXJvIGNvbHVtblxuICAgICAgY29uc3QgamFtQ29sID0gKE1hdGgucmFuZG9tKCkgPCAwLjU1ID8gMiA6IDEpIGFzIENvbHVtbkluZGV4O1xuICAgICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjcpIHtcbiAgICAgICAgdGhpcy5jb2x1bW5zW2phbUNvbF0uamFtbWVkVGFwcyA9IDM7XG4gICAgICB9XG4gICAgICBpZiAobnVtICUgMiA9PT0gMSkge1xuICAgICAgICB0aGlzLmFjdGl2YXRlUHJlc3N1cmVTaGlmdCgnc3VyZ2UnLCAxMik7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmFjdGl2YXRlUHJlc3N1cmVTaGlmdCgnZmxpY2tlcicsIDEzKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlZnJlc2hBbGxWaXN1YWxzKCk7XG4gIH1cblxuICBwcml2YXRlIHJlc2V0Q29sdW1uc0Zvck9yZGVyKG9yZGVyOiBPcmRlclByb2JsZW0pOiB2b2lkIHtcbiAgICBjb25zdCBiYXNlT3ZlcmhlYXQgPSBNYXRoLm1heCg3LjAsIDExLjUgLSB0aGlzLm9yZGVyTnVtYmVyICogMC4zNSk7XG4gICAgdGhpcy5jb2x1bW5zID0gWzAsIDEsIDJdLm1hcCgoaWR4KSA9PiB7XG4gICAgICBjb25zdCBtID0gQ09MX01FVEFbaWR4XTtcbiAgICAgIGNvbnN0IGJvdGhaZXJvID0gb3JkZXIuZGlnaXRzQVtpZHhdID09PSAwICYmIG9yZGVyLmRpZ2l0c0JbaWR4XSA9PT0gMDtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIGluZGV4OiBpZHggYXMgQ29sdW1uSW5kZXgsXG4gICAgICAgIG5hbWU6IG0ubmFtZSxcbiAgICAgICAgc2hvcnROYW1lOiBtLnNob3J0TmFtZSxcbiAgICAgICAgcGxhY2VWYWx1ZTogbS5wbGFjZVZhbHVlLFxuICAgICAgICBwb3VyZWQ6IGJvdGhaZXJvICYmIGlkeCA9PT0gMCwgLy8gQXV0by1za2lwIEh1bmRyZWRzIGNodXRlIGlmIDItZGlnaXQgcHJvYmxlbSAoMCArIDApXG4gICAgICAgIGNvdW50OiAwLFxuICAgICAgICBpc092ZXJoZWF0aW5nOiBmYWxzZSxcbiAgICAgICAgb3ZlcmhlYXRUaW1lcjogYmFzZU92ZXJoZWF0LFxuICAgICAgICBvdmVyaGVhdE1heDogYmFzZU92ZXJoZWF0LFxuICAgICAgICBqYW1tZWRUYXBzOiAwLFxuICAgICAgICBpZ25pdGlvbkZsYXNoOiAwLFxuICAgICAgfTtcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBoYW5kbGVDaHV0ZVRhcChjb2xJbmRleDogQ29sdW1uSW5kZXgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycgfHwgdGhpcy5vcmRlclRyYW5zaXRpb25pbmcpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjb2wgPSB0aGlzLmNvbHVtbnNbY29sSW5kZXhdO1xuICAgIGlmICghY29sKSByZXR1cm4gZmFsc2U7XG5cbiAgICAvLyBIYW5kbGUgT3JlIENodXRlIEphbSBmaXJzdFxuICAgIGlmIChjb2wuamFtbWVkVGFwcyA+IDApIHtcbiAgICAgIGNvbC5qYW1tZWRUYXBzLS07XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ3RhcCcsIHsgcmF0ZTogMC45NSArICgzIC0gY29sLmphbW1lZFRhcHMpICogMC4xMiB9KTtcbiAgICAgIGNvbnN0IGN2ID0gdGhpcy5jb2xWaXN1YWxzW2NvbEluZGV4XTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGN2LmNodXRlQnRuLFxuICAgICAgICB4OiBjdi5jb2xYICsgKE1hdGgucmFuZG9tKCkgPiAwLjUgPyA3IDogLTcpLFxuICAgICAgICBkdXJhdGlvbjogNTAsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGN2LmNodXRlQnRuLnNldFgoY3YuY29sWCksXG4gICAgICB9KTtcbiAgICAgIHRoaXMuc3Bhd25TcGFya3MoY3YuY29sWCwgY3YuY2h1dGVZLCAweGY5NzMxNiwgNik7XG4gICAgICBpZiAoY29sLmphbW1lZFRhcHMgPT09IDApIHtcbiAgICAgICAgdGhpcy5zaG93RmVlZGJhY2soYCR7Y29sLm5hbWV9IGNodXRlIHVuamFtbWVkISBUYXAgYWdhaW4gdG8gUE9VUiFgLCAweDM0ZDM5OSwgMi4yKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucmVmcmVzaENvbHVtblZpc3VhbChjb2xJbmRleCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAoY29sLnBvdXJlZCkge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdlcnJvcicsIHsgdm9sdW1lOiAwLjM1IH0pO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIGNvbnN0IGFkZENvdW50ID0gdGhpcy5jdXJyZW50T3JkZXIuZGlnaXRzQVtjb2xJbmRleF0gKyB0aGlzLmN1cnJlbnRPcmRlci5kaWdpdHNCW2NvbEluZGV4XTtcbiAgICBjb2wucG91cmVkID0gdHJ1ZTtcbiAgICBjb2wuY291bnQgKz0gYWRkQ291bnQ7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdwb3VyJyk7XG5cbiAgICAvLyBBbmltYXRlIHBvdXJpbmcgY3J5c3RhbHMgZHJvcHBpbmcgaW50byBjcnVjaWJsZVxuICAgIGNvbnN0IGN2ID0gdGhpcy5jb2xWaXN1YWxzW2NvbEluZGV4XTtcbiAgICB0aGlzLnNwYXduUG91ckNhc2NhZGUoY29sSW5kZXgsIE1hdGgubWluKGFkZENvdW50LCAxMikpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBjdi5jcnVjaWJsZSxcbiAgICAgIHNjYWxlWTogY3YuY3J1Y2libGUuc2NhbGVZICogMC45LFxuICAgICAgZHVyYXRpb246IDkwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICB9KTtcblxuICAgIHRoaXMuY2hlY2tPdmVyaGVhdFN0YXRlKGNvbEluZGV4KTtcbiAgICB0aGlzLnJlZnJlc2hBbGxWaXN1YWxzKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGNoZWNrT3ZlcmhlYXRTdGF0ZShjb2xJbmRleDogQ29sdW1uSW5kZXgpOiB2b2lkIHtcbiAgICBjb25zdCBjb2wgPSB0aGlzLmNvbHVtbnNbY29sSW5kZXhdO1xuICAgIGlmIChjb2wuY291bnQgPj0gMTApIHtcbiAgICAgIGlmICghY29sLmlzT3ZlcmhlYXRpbmcpIHtcbiAgICAgICAgY29sLmlzT3ZlcmhlYXRpbmcgPSB0cnVlO1xuICAgICAgICBjb2wub3ZlcmhlYXRUaW1lciA9IGNvbC5vdmVyaGVhdE1heDtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5KCdhbGFybScsIHsgdm9sdW1lOiAwLjU1IH0pO1xuICAgICAgICBjb25zdCBuZXh0TmFtZSA9IGNvbEluZGV4ID09PSAyID8gJ1RFTlMnIDogJ0hVTkRSRURTJztcbiAgICAgICAgdGhpcy5zaG93RmVlZGJhY2soXG4gICAgICAgICAgYCR7Y29sLm5hbWV9IE9WRVJIRUFUSU5HICgke2NvbC5jb3VudH0pISBQdWxsIHRoZSAxMFx1MjE5MjEgbGV2ZXIgaW50byAke25leHROYW1lfSFgLFxuICAgICAgICAgIDB4ZWY0NDQ0LFxuICAgICAgICAgIDMuMixcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgY29sLmlzT3ZlcmhlYXRpbmcgPSBmYWxzZTtcbiAgICAgIGNvbC5vdmVyaGVhdFRpbWVyID0gY29sLm92ZXJoZWF0TWF4O1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwdWxsQ2FycnlMZXZlcihmcm9tQ29sOiAxIHwgMik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLm9yZGVyVHJhbnNpdGlvbmluZykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHNyYyA9IHRoaXMuY29sdW1uc1tmcm9tQ29sXTtcbiAgICBjb25zdCBkc3QgPSB0aGlzLmNvbHVtbnNbKGZyb21Db2wgLSAxKSBhcyBDb2x1bW5JbmRleF07XG4gICAgY29uc3QgbGV2ZXIgPSB0aGlzLmxldmVycy5maW5kKChsKSA9PiBsLmZyb21Db2wgPT09IGZyb21Db2wpO1xuXG4gICAgaWYgKHNyYy5jb3VudCA8IDEwKSB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2Vycm9yJywgeyB2b2x1bWU6IDAuNDUgfSk7XG4gICAgICB0aGlzLnNob3dGZWVkYmFjayhcbiAgICAgICAgYCR7c3JjLm5hbWV9IG9ubHkgaGFzICR7c3JjLmNvdW50fS4gTmVlZCAxMCsgY3J5c3RhbHMgdG8gY2FycnkgMTBcdTIxOTIxIWAsXG4gICAgICAgIDB4ZjU5ZTBiLFxuICAgICAgICAyLjQsXG4gICAgICApO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIC8vIFB1bGwgbGV2ZXIgYW5pbWF0aW9uICYgc21lbHRpbmcgdHJhbnNmZXI6IDEwIHVuaXRzIC0+IDEgdW5pdCBpbiBuZXh0IGNvbHVtbiBsZWZ0XG4gICAgc3JjLmNvdW50IC09IDEwO1xuICAgIGRzdC5jb3VudCArPSAxO1xuICAgIHRoaXMuc2NvcmUgKz0gMjU7XG5cbiAgICBpZiAobGV2ZXIpIHtcbiAgICAgIGxldmVyLnB1bGxlZFRpbWVyID0gMC40NTtcbiAgICAgIGxldmVyLnNwcml0ZS5zZXRGcmFtZSgxKTtcbiAgICB9XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXkoJ2xldmVyJyk7XG4gICAgdGhpcy5hdWRpby5wbGF5KCdzbWVsdCcpO1xuICAgIHRoaXMudHJpZ2dlckFwcHJlbnRpY2VSZWFjdGlvbihmYWxzZSk7XG5cbiAgICAvLyBWaXN1YWwgbW9sdGVuIHNtZWx0aW5nIGFyYyBmcm9tIHNyYyBjcnVjaWJsZSB0byBkc3QgY3J1Y2libGVcbiAgICBjb25zdCBzcmNWaXMgPSB0aGlzLmNvbFZpc3VhbHNbZnJvbUNvbF07XG4gICAgY29uc3QgZHN0VmlzID0gdGhpcy5jb2xWaXN1YWxzW2Zyb21Db2wgLSAxXTtcbiAgICB0aGlzLnNwYXduU21lbHRBcmMoc3JjVmlzLmNvbFgsIHNyY1Zpcy5jcnVjaWJsZVkgLSAyNCwgZHN0VmlzLmNvbFgsIGRzdFZpcy5jcnVjaWJsZVkgLSAyNCwgQ09MX01FVEFbZnJvbUNvbCAtIDFdLmNvbG9yKTtcblxuICAgIHRoaXMuY2hlY2tPdmVyaGVhdFN0YXRlKGZyb21Db2wpO1xuICAgIHRoaXMuY2hlY2tPdmVyaGVhdFN0YXRlKChmcm9tQ29sIC0gMSkgYXMgQ29sdW1uSW5kZXgpO1xuXG4gICAgdGhpcy5zaG93RmVlZGJhY2soXG4gICAgICBgUmVncm91cGVkIDEwICR7c3JjLm5hbWV9IFx1MjE5MiAxICR7ZHN0Lm5hbWV9IWAsXG4gICAgICBDT0xfTUVUQVtmcm9tQ29sIC0gMV0uY29sb3IsXG4gICAgICAyLjIsXG4gICAgKTtcblxuICAgIHRoaXMucmVmcmVzaEFsbFZpc3VhbHMoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyBhdHRlbXB0Rm9yZ2VJbmdvdCgpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycgfHwgdGhpcy5vcmRlclRyYW5zaXRpb25pbmcpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBjaGVjayA9IGNoZWNrRm9yZ2VSZWFkaW5lc3ModGhpcy5jb2x1bW5zLCB0aGlzLmN1cnJlbnRPcmRlci5zdW0sIHRoaXMuc2xhZ1NwaWxscy5sZW5ndGgpO1xuXG4gICAgaWYgKCFjaGVjay5vaykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdlcnJvcicpO1xuICAgICAgdGhpcy5zaG93RmVlZGJhY2soY2hlY2sucmVhc29uLCAweGVmNDQ0NCwgMi44KTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDEyMCwgMC4wMDQpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIC8vIFN1Y2Nlc3MhIEV4YWN0IGluZ290IHdlaWdodCB2ZXJpZmllZCFcbiAgICB0aGlzLm9yZGVyVHJhbnNpdGlvbmluZyA9IHRydWU7XG4gICAgdGhpcy5zdHJlYWsrKztcbiAgICBjb25zdCBvcmRlclBvaW50cyA9IDEwMCArIE1hdGgubWluKHRoaXMuc3RyZWFrICogMjUsIDE1MCk7XG4gICAgdGhpcy5zY29yZSArPSBvcmRlclBvaW50cztcbiAgICB0aGlzLnN0YWJpbGl0eSA9IE1hdGgubWluKDEwMCwgdGhpcy5zdGFiaWxpdHkgKyAxMCk7XG5cbiAgICAvLyBQZXJzaXN0IHN0YXRzXG4gICAgdGhpcy5zdGF0cy5vcmRlcnNGb3JnZWQrKztcbiAgICB0aGlzLnN0YXRzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuc3RhdHMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICB0aGlzLnN0YXRzLmJlc3RTdHJlYWsgPSBNYXRoLm1heCh0aGlzLnN0YXRzLmJlc3RTdHJlYWssIHRoaXMuc3RyZWFrKTtcbiAgICBzYXZlRm91bmRyeVN0YXRzKHRoaXMuc3RhdHMpO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5KCdmb3JnZScpO1xuICAgIHRoaXMudHJpZ2dlckFwcHJlbnRpY2VSZWFjdGlvbih0cnVlKTtcblxuICAgIC8vIENlbGVicmF0b3J5IGluZ290IHBvcCArIHNwYXJrc1xuICAgIHRoaXMuc3Bhd25TcGFya3ModGhpcy5mb3JnZUNvbnRhaW5lci54LCB0aGlzLmZvcmdlQ29udGFpbmVyLnksIDB4ZmJiZjI0LCAxOCk7XG4gICAgdGhpcy5zcGF3blNwYXJrcyh0aGlzLmZvcmdlQ29udGFpbmVyLngsIHRoaXMuZm9yZ2VDb250YWluZXIueSwgMHgzOGJkZjgsIDEyKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5mb3JnZUluZ290UHJldmlldyxcbiAgICAgIHNjYWxlOiB0aGlzLmZvcmdlSW5nb3RQcmV2aWV3LnNjYWxlICogMS4zOCxcbiAgICAgIGFuZ2xlOiA4LFxuICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHRoaXMuZm9yZ2VJbmdvdFByZXZpZXcuc2V0QW5nbGUoMCksXG4gICAgfSk7XG5cbiAgICB0aGlzLnNob3dGZWVkYmFjayhcbiAgICAgIGAke3RoaXMuY3VycmVudE9yZGVyLmF9ICsgJHt0aGlzLmN1cnJlbnRPcmRlci5ifSA9ICR7dGhpcy5jdXJyZW50T3JkZXIuc3VtfSEgSW5nb3QgRm9yZ2VkISArJHtvcmRlclBvaW50c31gLFxuICAgICAgMHgxMGI5ODEsXG4gICAgICAyLjYsXG4gICAgKTtcblxuICAgIHRoaXMucmVmcmVzaEFsbFZpc3VhbHMoKTtcblxuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgxNTUwLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW5Nb2RlID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5sb2FkT3JkZXIodGhpcy5vcmRlck51bWJlciArIDEpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJNZWx0ZG93bihjb2xJbmRleDogQ29sdW1uSW5kZXgpOiB2b2lkIHtcbiAgICBjb25zdCBjb2wgPSB0aGlzLmNvbHVtbnNbY29sSW5kZXhdO1xuICAgIGNvbnN0IGN2ID0gdGhpcy5jb2xWaXN1YWxzW2NvbEluZGV4XTtcblxuICAgIHRoaXMuYXVkaW8ucGxheSgnbWVsdGRvd24nKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgzMjAsIDAuMDEyKTtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5zdGFiaWxpdHkgPSBNYXRoLm1heCgwLCB0aGlzLnN0YWJpbGl0eSAtIDI1KTtcblxuICAgIC8vIDEuIFNwYXduIDIgbW9sdGVuIHNsYWcgc3BpbGxzIG9uIHRoZSBkZWNrIChjYXBwZWQgYXQgNCB0b3RhbClcbiAgICBjb25zdCB0b1NwYXduID0gTWF0aC5taW4oMiwgTWF0aC5tYXgoMCwgNCAtIHRoaXMuc2xhZ1NwaWxscy5sZW5ndGgpKTtcbiAgICBmb3IgKGxldCBzID0gMDsgcyA8IHRvU3Bhd247IHMrKykge1xuICAgICAgdGhpcy5zcGF3blNsYWdTcGlsbCgpO1xuICAgIH1cblxuICAgIC8vIDIuIFJpY29jaGV0IGhvdCBjcnlzdGFsIHNoYXJkcyBhY3Jvc3MgYWRqYWNlbnQgY29sdW1uc1xuICAgIGZvciAobGV0IGsgPSAwOyBrIDwgNDsgaysrKSB7XG4gICAgICBjb25zdCBzaGFyZCA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShjdi5jb2xYLCBjdi5jcnVjaWJsZVkgLSAyNSwgQ09MX01FVEFbY29sSW5kZXhdLnRleClcbiAgICAgICAgLnNldFNjYWxlKDAuMTgpXG4gICAgICAgIC5zZXREZXB0aCg0MClcbiAgICAgICAgLnNldFRpbnQoMHhmZjZiMzUpO1xuICAgICAgY29uc3QgZGlyID0gayAlIDIgPT09IDAgPyAtMSA6IDE7XG4gICAgICB0aGlzLnNoYXJkcy5wdXNoKHtcbiAgICAgICAgc3ByaXRlOiBzaGFyZCxcbiAgICAgICAgdng6IGRpciAqICgxNjAgKyBNYXRoLnJhbmRvbSgpICogMTkwKSxcbiAgICAgICAgdnk6IC0oMTgwICsgTWF0aC5yYW5kb20oKSAqIDE2MCksXG4gICAgICAgIHJvdFNwZWVkOiBkaXIgKiAoNiArIE1hdGgucmFuZG9tKCkgKiA2KSxcbiAgICAgICAgbGlmZTogMS4xLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMy4gSWduaXRlIG5laWdoYm9yaW5nIGNydWNpYmxlcyAobWluaSBtZWx0ZG93biB2aXN1YWwgKyBoZWF0IHByZXNzdXJlKVxuICAgIGNvbnN0IG5laWdoYm9ycyA9IFtjb2xJbmRleCAtIDEsIGNvbEluZGV4ICsgMV0uZmlsdGVyKChpKSA9PiBpID49IDAgJiYgaSA8PSAyKSBhcyBDb2x1bW5JbmRleFtdO1xuICAgIGZvciAoY29uc3Qgbmkgb2YgbmVpZ2hib3JzKSB7XG4gICAgICBjb25zdCBuYyA9IHRoaXMuY29sdW1uc1tuaV07XG4gICAgICBuYy5pZ25pdGlvbkZsYXNoID0gMS42O1xuICAgICAgaWYgKG5jLmlzT3ZlcmhlYXRpbmcpIHtcbiAgICAgICAgbmMub3ZlcmhlYXRUaW1lciA9IE1hdGgubWF4KDIuMCwgbmMub3ZlcmhlYXRUaW1lciAtIDIuNSk7XG4gICAgICB9XG4gICAgICB0aGlzLnNwYXduU3BhcmtzKHRoaXMuY29sVmlzdWFsc1tuaV0uY29sWCwgdGhpcy5jb2xWaXN1YWxzW25pXS5jcnVjaWJsZVksIDB4ZWY0NDQ0LCAxMik7XG4gICAgfVxuXG4gICAgLy8gUmVzZXQgdHJpZ2dlcmVkIGNydWNpYmxlIHRpbWVyIHNsaWdodGx5IHNvIHBsYXllciBoYXMgdGltZSB0byByZWNvdmVyXG4gICAgY29sLm92ZXJoZWF0VGltZXIgPSBjb2wub3ZlcmhlYXRNYXggKiAwLjc4O1xuXG4gICAgdGhpcy5zaG93RmVlZGJhY2soXG4gICAgICBgTUVMVERPV04gaW4gJHtjb2wubmFtZX0hIENsZWFuIG1vbHRlbiBzbGFnICYgcHVsbCAxMFx1MjE5MjEgbGV2ZXIhYCxcbiAgICAgIDB4ZWY0NDQ0LFxuICAgICAgMy41LFxuICAgICk7XG5cbiAgICBpZiAodGhpcy5zdGFiaWxpdHkgPD0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyR2FtZU92ZXIoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yZWZyZXNoQWxsVmlzdWFscygpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TbGFnU3BpbGwoKTogdm9pZCB7XG4gICAgY29uc3QgaWQgPSB0aGlzLm5leHRTbGFnSWQrKztcbiAgICBjb25zdCB4Tm9ybSA9IDAuMTQgKyBNYXRoLnJhbmRvbSgpICogMC43MjtcbiAgICBjb25zdCB5Tm9ybSA9IE1hdGgucmFuZG9tKCkgKiAwLjc1O1xuICAgIGNvbnN0IHNwaWxsOiBTbGFnU3BpbGxTdGF0ZSA9IHsgaWQsIHhOb3JtLCB5Tm9ybSwgdGFwc0xlZnQ6IDIgfTtcbiAgICB0aGlzLnNsYWdTcGlsbHMucHVzaChzcGlsbCk7XG5cbiAgICBjb25zdCBjb2xzTGVmdCA9IHRoaXMudmlld1cgKiAwLjE2NTtcbiAgICBjb25zdCBjb2xzVyA9IHRoaXMudmlld1cgKiAwLjYyO1xuICAgIGNvbnN0IHggPSBjb2xzTGVmdCArIHhOb3JtICogY29sc1c7XG4gICAgY29uc3QgeSA9IHRoaXMudmlld0ggLSA1NCAtIHlOb3JtICogNDU7XG5cbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoeCwgeSkuc2V0RGVwdGgoMzUpO1xuICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzbGFnJykuc2V0U2NhbGUoMC4zMiAqIHRoaXMudWlTY2FsZSk7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTI4ICogdGhpcy51aVNjYWxlLCAnVEFQIFNMQUcgKDIpJywge1xuICAgICAgICBmb250RmFtaWx5OiAnXCJDaGFrcmEgUGV0Y2hcIiwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZlZjA4YScsXG4gICAgICAgIHN0cm9rZTogJyMyNDA3MDUnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29udGFpbmVyLmFkZChbc3ByaXRlLCBsYWJlbF0pO1xuICAgIGNvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZShuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKC00MiwgLTMyLCA4NCwgNjQpLCBQaGFzZXIuR2VvbS5SZWN0YW5nbGUuQ29udGFpbnMpO1xuICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLnRhcFNsYWcoaWQpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zbGFnVmlzdWFscy5zZXQoaWQsIHsgaWQsIGNvbnRhaW5lciwgc3ByaXRlLCBsYWJlbCB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdGFwU2xhZyhpZDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaWR4ID0gdGhpcy5zbGFnU3BpbGxzLmZpbmRJbmRleCgocykgPT4gcy5pZCA9PT0gaWQpO1xuICAgIGlmIChpZHggPT09IC0xKSByZXR1cm47XG4gICAgY29uc3Qgc3AgPSB0aGlzLnNsYWdTcGlsbHNbaWR4XTtcbiAgICBjb25zdCBzdiA9IHRoaXMuc2xhZ1Zpc3VhbHMuZ2V0KGlkKTtcbiAgICBzcC50YXBzTGVmdC0tO1xuICAgIHRoaXMuYXVkaW8ucGxheSgndGFwJywgeyByYXRlOiAxLjE1IH0pO1xuXG4gICAgaWYgKHN2KSB7XG4gICAgICB0aGlzLnNwYXduU3BhcmtzKHN2LmNvbnRhaW5lci54LCBzdi5jb250YWluZXIueSwgMHhmOTczMTYsIDgpO1xuICAgIH1cblxuICAgIGlmIChzcC50YXBzTGVmdCA8PSAwKSB7XG4gICAgICB0aGlzLnNsYWdTcGlsbHMuc3BsaWNlKGlkeCwgMSk7XG4gICAgICBpZiAoc3YpIHtcbiAgICAgICAgc3YuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5zbGFnVmlzdWFscy5kZWxldGUoaWQpO1xuICAgICAgfVxuICAgICAgdGhpcy5zY29yZSArPSAxNTtcbiAgICAgIGlmICh0aGlzLnNsYWdTcGlsbHMubGVuZ3RoID09PSAwKSB7XG4gICAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKCdNb2x0ZW4gc2xhZyBjbGVhcmVkIScsIDB4MzRkMzk5LCAxLjgpO1xuICAgICAgfVxuICAgIH0gZWxzZSBpZiAoc3YpIHtcbiAgICAgIHN2LmxhYmVsLnNldFRleHQoYFRBUCBTTEFHICgke3NwLnRhcHNMZWZ0fSlgKTtcbiAgICAgIHN2LnNwcml0ZS5zZXRTY2FsZShzdi5zcHJpdGUuc2NhbGUgKiAwLjg1KTtcbiAgICB9XG4gICAgdGhpcy5yZWZyZXNoQWxsVmlzdWFscygpO1xuICB9XG5cbiAgcHVibGljIGNsZWFuRmlyc3RTbGFnKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNsYWdTcGlsbHMubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy50YXBTbGFnKHRoaXMuc2xhZ1NwaWxsc1swXS5pZCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGNsZWFuQWxsU2xhZygpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyQWxsU2xhZ1Zpc3VhbHMoKTtcbiAgICB0aGlzLnJlZnJlc2hBbGxWaXN1YWxzKCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyQWxsU2xhZ1Zpc3VhbHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBzdiBvZiB0aGlzLnNsYWdWaXN1YWxzLnZhbHVlcygpKSB7XG4gICAgICBzdi5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLnNsYWdWaXN1YWxzLmNsZWFyKCk7XG4gICAgdGhpcy5zbGFnU3BpbGxzID0gW107XG4gIH1cblxuICBwcml2YXRlIGFjdGl2YXRlUHJlc3N1cmVTaGlmdChraW5kOiBQcmVzc3VyZVNoaWZ0LCBkdXJhdGlvblNlYzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5wcmVzc3VyZVNoaWZ0ID0ga2luZDtcbiAgICB0aGlzLnByZXNzdXJlVGltZXIgPSBkdXJhdGlvblNlYztcbiAgICBpZiAoa2luZCA9PT0gJ3N1cmdlJykge1xuICAgICAgdGhpcy5hdWRpby5wbGF5KCdhbGFybScsIHsgcmF0ZTogMS4yNSB9KTtcbiAgICAgIHRoaXMuc2hvd1ByZXNzdXJlQmFubmVyKCdTVVJHRSBGTEFSRSEgT1ZFUkhFQVQgVElNRVJTIDJcdTAwRDcgRkFTVEVSIScsIDB4ZWE1ODBjKTtcbiAgICB9IGVsc2UgaWYgKGtpbmQgPT09ICdmbGlja2VyJykge1xuICAgICAgdGhpcy5zaG93UHJlc3N1cmVCYW5uZXIoJ0ZPVU5EUlkgTElHSFRTIEZMSUNLRVJJTkcgXHUyMDE0IEZPTExPVyBUSEUgQ1JZU1RBTCBHTE9XIScsIDB4NGY0NmU1KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wcmVzc3VyZUJhbm5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dQcmVzc3VyZUJhbm5lcihtc2c6IHN0cmluZywgY29sb3I6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucHJlc3N1cmVCYW5uZXJUZXh0LnNldFRleHQobXNnKTtcbiAgICBjb25zdCBwYWRYID0gMjA7XG4gICAgY29uc3QgYncgPSBNYXRoLm1pbih0aGlzLnZpZXdXIC0gNDAsIHRoaXMucHJlc3N1cmVCYW5uZXJUZXh0LndpZHRoICsgcGFkWCAqIDIpO1xuICAgIGNvbnN0IGJoID0gMzA7XG4gICAgdGhpcy5wcmVzc3VyZUJhbm5lckJnLmNsZWFyKCk7XG4gICAgdGhpcy5wcmVzc3VyZUJhbm5lckJnLmZpbGxTdHlsZShjb2xvciwgMC45Mik7XG4gICAgdGhpcy5wcmVzc3VyZUJhbm5lckJnLmZpbGxSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDgpO1xuICAgIHRoaXMucHJlc3N1cmVCYW5uZXJCZy5saW5lU3R5bGUoMiwgMHhmZWYzYzcsIDAuOSk7XG4gICAgdGhpcy5wcmVzc3VyZUJhbm5lckJnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgOCk7XG4gICAgdGhpcy5wcmVzc3VyZUJhbm5lci5zZXRWaXNpYmxlKHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93RmVlZGJhY2sobXNnOiBzdHJpbmcsIGNvbG9yOiBudW1iZXIsIGR1cmF0aW9uID0gMi42KTogdm9pZCB7XG4gICAgdGhpcy5mZWVkYmFja1RleHQuc2V0VGV4dChtc2cpO1xuICAgIGNvbnN0IGJ3ID0gTWF0aC5taW4odGhpcy52aWV3VyAtIDM2LCB0aGlzLmZlZWRiYWNrVGV4dC53aWR0aCArIDMyKTtcbiAgICBjb25zdCBiaCA9IDM0O1xuICAgIHRoaXMuZmVlZGJhY2tCZy5jbGVhcigpO1xuICAgIHRoaXMuZmVlZGJhY2tCZy5maWxsU3R5bGUoMHgxNjBmMGIsIDAuOTQpO1xuICAgIHRoaXMuZmVlZGJhY2tCZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiwgLWJoIC8gMiwgYncsIGJoLCAxMCk7XG4gICAgdGhpcy5mZWVkYmFja0JnLmxpbmVTdHlsZSgyLCBjb2xvciwgMC45NSk7XG4gICAgdGhpcy5mZWVkYmFja0JnLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgMTApO1xuICAgIHRoaXMuZmVlZGJhY2tDb250YWluZXIuc2V0VmlzaWJsZSh0cnVlKS5zZXRBbHBoYSgxKTtcbiAgICB0aGlzLmZlZWRiYWNrVGltZXIgPSBkdXJhdGlvbjtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlckFwcHJlbnRpY2VSZWFjdGlvbihjaGVlcjogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmIChjaGVlcikge1xuICAgICAgdGhpcy5jaGVlclRpbWVyID0gMS40O1xuICAgICAgdGhpcy5hcHByZW50aWNlLnN0b3AoKTtcbiAgICAgIHRoaXMuYXBwcmVudGljZS5zZXRUZXh0dXJlKCdhcHByZW50aWNlX2NoZWVyJyk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiB0aGlzLmFwcHJlbnRpY2UsXG4gICAgICAgIHk6IHRoaXMuYXBwcmVudGljZS55IC0gMTYsXG4gICAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICAgIGVhc2U6ICdRdWFkLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHRoaXMuYXBwcmVudGljZSxcbiAgICAgICAgc2NhbGVZOiB0aGlzLmFwcHJlbnRpY2VCYXNlU2NhbGUgKiAwLjkyLFxuICAgICAgICBkdXJhdGlvbjogOTAsXG4gICAgICAgIHlveW86IHRydWUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJHYW1lT3ZlcigpOiB2b2lkIHtcbiAgICB0aGlzLnNjcmVlbk1vZGUgPSAnZ2FtZW92ZXInO1xuICAgIHRoaXMucHJlc3N1cmVTaGlmdCA9ICdub25lJztcbiAgICB0aGlzLnByZXNzdXJlQmFubmVyLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZGFya25lc3NPdmVybGF5LnNldEFscGhhKDApO1xuICAgIHRoaXMuc3VyZ2VCb3JkZXJHZnguY2xlYXIoKTtcblxuICAgIHRoaXMuc3RhdHMuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5zdGF0cy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgIHRoaXMuc3RhdHMuYmVzdFN0cmVhayA9IE1hdGgubWF4KHRoaXMuc3RhdHMuYmVzdFN0cmVhaywgdGhpcy5zdHJlYWspO1xuICAgIHNhdmVGb3VuZHJ5U3RhdHModGhpcy5zdGF0cyk7XG5cbiAgICB0aGlzLmdhbWVPdmVyU3RhdHNUZXh0LnNldFRleHQoXG4gICAgICBgT3JkZXJzIENvbXBsZXRlZDogJHt0aGlzLm9yZGVyTnVtYmVyIC0gMX1cXG5TY29yZTogJHt0aGlzLnNjb3JlfSAgIFx1MjAyMiAgIEJlc3QgU2NvcmU6ICR7dGhpcy5zdGF0cy5oaWdoU2NvcmV9XFxuQmVzdCBTdHJlYWs6ICR7dGhpcy5zdGF0cy5iZXN0U3RyZWFrfWAsXG4gICAgKTtcbiAgICB0aGlzLmdhbWVPdmVyT3ZlcmxheS5zZXRWaXNpYmxlKHRydWUpO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT0gVkZYIEhFTFBFUlMgPT09PT09PT09PT09PT09PT09PT1cblxuICBwcml2YXRlIHNwYXduUG91ckNhc2NhZGUoY29sSW5kZXg6IENvbHVtbkluZGV4LCBjb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY3YgPSB0aGlzLmNvbFZpc3VhbHNbY29sSW5kZXhdO1xuICAgIGNvbnN0IHRleCA9IENPTF9NRVRBW2NvbEluZGV4XS50ZXg7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBkcm9wID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKGN2LmNvbFggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAzNCwgY3YuY2h1dGVZICsgMjAsIHRleClcbiAgICAgICAgLnNldFNjYWxlKDAuMTYgKiB0aGlzLnVpU2NhbGUpXG4gICAgICAgIC5zZXREZXB0aCgyOCk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBkcm9wLFxuICAgICAgICB5OiBjdi5jcnVjaWJsZVkgLSAyMixcbiAgICAgICAgYW5nbGU6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDkwLFxuICAgICAgICBkdXJhdGlvbjogMjIwICsgaSAqIDI4LFxuICAgICAgICBlYXNlOiAnUXVhZC5lYXNlSW4nLFxuICAgICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhkcm9wLngsIGRyb3AueSwgQ09MX01FVEFbY29sSW5kZXhdLmNvbG9yLCAyKTtcbiAgICAgICAgICBkcm9wLmRlc3Ryb3koKTtcbiAgICAgICAgfSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TbWVsdEFyYyh4MTogbnVtYmVyLCB5MTogbnVtYmVyLCB4MjogbnVtYmVyLCB5MjogbnVtYmVyLCBjb2xvcjogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgb3JiID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSh4MSwgeTEsICdzb2Z0X2dsb3cnKVxuICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAuc2V0VGludChjb2xvcilcbiAgICAgIC5zZXRTY2FsZSgwLjcpXG4gICAgICAuc2V0RGVwdGgoMzgpO1xuICAgIGNvbnN0IG1pZFggPSAoeDEgKyB4MikgLyAyO1xuICAgIGNvbnN0IG1pZFkgPSBNYXRoLm1pbih5MSwgeTIpIC0gOTAgKiB0aGlzLnVpU2NhbGU7XG4gICAgY29uc3QgY3VydmUgPSBuZXcgUGhhc2VyLkN1cnZlcy5RdWFkcmF0aWNCZXppZXIoXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMih4MSwgeTEpLFxuICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIobWlkWCwgbWlkWSksXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMih4MiwgeTIpLFxuICAgICk7XG4gICAgY29uc3QgZm9sbG93ZXIgPSB7IHQ6IDAgfTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogZm9sbG93ZXIsXG4gICAgICB0OiAxLFxuICAgICAgZHVyYXRpb246IDM2MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlSW5PdXQnLFxuICAgICAgb25VcGRhdGU6ICgpID0+IHtcbiAgICAgICAgY29uc3QgcHQgPSBjdXJ2ZS5nZXRQb2ludChmb2xsb3dlci50KTtcbiAgICAgICAgb3JiLnNldFBvc2l0aW9uKHB0LngsIHB0LnkpO1xuICAgICAgfSxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zcGF3blNwYXJrcyh4MiwgeTIsIGNvbG9yLCAxMik7XG4gICAgICAgIG9yYi5kZXN0cm95KCk7XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwYXJrcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlciwgY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoeCwgeSwgJ3NwYXJrX2RvdCcpXG4gICAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgICAuc2V0VGludChjb2xvcilcbiAgICAgICAgLnNldFNjYWxlKDAuNyArIE1hdGgucmFuZG9tKCkgKiAwLjcpXG4gICAgICAgIC5zZXREZXB0aCg0Mik7XG4gICAgICBjb25zdCBhbmcgPSBNYXRoLnJhbmRvbSgpICogTWF0aC5QSSAqIDI7XG4gICAgICBjb25zdCBzcGQgPSA0MCArIE1hdGgucmFuZG9tKCkgKiAxMjA7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBzcCxcbiAgICAgICAgeDogeCArIE1hdGguY29zKGFuZykgKiBzcGQsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmcpICogc3BkIC0gMjAsXG4gICAgICAgIGFscGhhOiAwLFxuICAgICAgICBzY2FsZTogMC4xLFxuICAgICAgICBkdXJhdGlvbjogMzIwICsgTWF0aC5yYW5kb20oKSAqIDI0MCxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IHNwLmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IFZJU1VBTCBSRUZSRVNIID09PT09PT09PT09PT09PT09PT09XG5cbiAgcHJpdmF0ZSByZWZyZXNoQWxsVmlzdWFscygpOiB2b2lkIHtcbiAgICAvLyBUb3AgSFVEXG4gICAgdGhpcy5vcmRlckJhZGdlVGV4dC5zZXRUZXh0KGBPUkRFUiAjJHt0aGlzLm9yZGVyTnVtYmVyfWApO1xuICAgIHRoaXMuZXF1YXRpb25UZXh0QS5zZXRUZXh0KGAke3RoaXMuY3VycmVudE9yZGVyLmF9YCk7XG4gICAgdGhpcy5lcXVhdGlvblRleHRCLnNldFRleHQoYCR7dGhpcy5jdXJyZW50T3JkZXIuYn1gKTtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke3RoaXMuc2NvcmV9YCk7XG4gICAgdGhpcy5zdHJlYWtUZXh0LnNldFRleHQoYFNUUkVBSyBcdTAwRDcke01hdGgubWF4KDEsIHRoaXMuc3RyZWFrKX1gKTtcbiAgICB0aGlzLnN0YWJpbGl0eVRleHQuc2V0VGV4dChgU1RBQklMSVRZICR7TWF0aC5yb3VuZCh0aGlzLnN0YWJpbGl0eSl9JWApO1xuXG4gICAgY29uc3QgaXNDb21wYWN0ID0gdGhpcy52aWV3VyA8IDkyMCB8fCB0aGlzLnZpZXdIIDwgNDYwO1xuICAgIGNvbnN0IGh1ZEggPSBNYXRoLm1heCg1NCwgTWF0aC5taW4oNzYsIHRoaXMudmlld0ggKiAwLjEyNSkpO1xuICAgIGNvbnN0IHN0YWJXID0gaXNDb21wYWN0ID8gMTIwIDogMTY4O1xuICAgIGNvbnN0IHN0YWJIID0gaXNDb21wYWN0ID8gMjAgOiAyNDtcbiAgICBjb25zdCBzdGFiWCA9IHRoaXMudmlld1cgLSAoaXNDb21wYWN0ID8gMTMyIDogMTc4KTtcbiAgICB0aGlzLmRyYXdTdGFiaWxpdHlCYXIoc3RhYlgsIGh1ZEggLyAyLCBzdGFiVywgc3RhYkgpO1xuXG4gICAgLy8gQ29sdW1uc1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICB0aGlzLnJlZnJlc2hDb2x1bW5WaXN1YWwoaSBhcyBDb2x1bW5JbmRleCk7XG4gICAgfVxuXG4gICAgLy8gQ2FycnkgbGV2ZXJzXG4gICAgZm9yIChjb25zdCBsdiBvZiB0aGlzLmxldmVycykge1xuICAgICAgY29uc3QgcmVhZHkgPSB0aGlzLmNvbHVtbnNbbHYuZnJvbUNvbF0uY291bnQgPj0gMTA7XG4gICAgICBsdi5iYWRnZUJnLmNsZWFyKCk7XG4gICAgICBsdi5iYWRnZUJnLmZpbGxTdHlsZShyZWFkeSA/IDB4ZDk3NzA2IDogMHgyNDE5MTIsIDAuOTUpO1xuICAgICAgbHYuYmFkZ2VCZy5maWxsUm91bmRlZFJlY3QoLTM4LCBsdi5iYWRnZVRleHQueSAtIDEzLCA3NiwgMjYsIDcpO1xuICAgICAgbHYuYmFkZ2VCZy5saW5lU3R5bGUoMiwgcmVhZHkgPyAweGZlZjA4YSA6IDB4OGE2NDM0LCAxKTtcbiAgICAgIGx2LmJhZGdlQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTM4LCBsdi5iYWRnZVRleHQueSAtIDEzLCA3NiwgMjYsIDcpO1xuICAgICAgbHYuYmFkZ2VUZXh0LnNldENvbG9yKHJlYWR5ID8gJyNmZmZmZmYnIDogJyNiODlmODInKTtcbiAgICAgIGx2Lmdsb3cuc2V0QWxwaGEocmVhZHkgPyAwLjY1IDogMCk7XG4gICAgfVxuXG4gICAgLy8gRm9yZ2UgU3RhdGlvblxuICAgIGNvbnN0IGNoZWNrID0gY2hlY2tGb3JnZVJlYWRpbmVzcyh0aGlzLmNvbHVtbnMsIHRoaXMuY3VycmVudE9yZGVyLnN1bSwgdGhpcy5zbGFnU3BpbGxzLmxlbmd0aCk7XG4gICAgdGhpcy5mb3JnZVdlaWdodFRleHQuc2V0VGV4dChgJHtjaGVjay5jdXJyZW50V2VpZ2h0fWApO1xuICAgIHRoaXMuZm9yZ2VXZWlnaHRUZXh0LnNldENvbG9yKGNoZWNrLm9rID8gJyM2ZWU3YjcnIDogJyNmZmY4ZTcnKTtcblxuICAgIGNvbnN0IGZvcmdlVyA9IE1hdGgubWF4KDEzOCwgdGhpcy52aWV3VyAqIDAuMTg1KTtcbiAgICBjb25zdCBwbGF5SCA9IHRoaXMudmlld0ggLSBodWRIIC0gMjA7XG4gICAgY29uc3QgZm9yZ2VIID0gcGxheUggKiAwLjgyO1xuICAgIGNvbnN0IGZCdG5XID0gZm9yZ2VXIC0gMjA7XG4gICAgY29uc3QgZkJ0bkggPSBNYXRoLm1heCg0NiwgTWF0aC5taW4oNjIsIGZvcmdlSCAqIDAuMTgpKTtcbiAgICBjb25zdCBmQnRuWSA9IGZvcmdlSCAqIDAuMzQ7XG5cbiAgICB0aGlzLmZvcmdlQnRuQmcuY2xlYXIoKTtcbiAgICB0aGlzLmZvcmdlQnRuQmcuZmlsbFN0eWxlKGNoZWNrLm9rID8gMHgwNTk2NjkgOiAweDRiMzYyNiwgMSk7XG4gICAgdGhpcy5mb3JnZUJ0bkJnLmZpbGxSb3VuZGVkUmVjdCgtZkJ0blcgLyAyLCBmQnRuWSAtIGZCdG5IIC8gMiwgZkJ0blcsIGZCdG5ILCAxMCk7XG4gICAgdGhpcy5mb3JnZUJ0bkJnLmxpbmVTdHlsZSgyLjUsIGNoZWNrLm9rID8gMHhhN2YzZDAgOiAweDlhNzU0NSwgMSk7XG4gICAgdGhpcy5mb3JnZUJ0bkJnLnN0cm9rZVJvdW5kZWRSZWN0KC1mQnRuVyAvIDIsIGZCdG5ZIC0gZkJ0bkggLyAyLCBmQnRuVywgZkJ0bkgsIDEwKTtcbiAgICB0aGlzLmZvcmdlR2xvdy5zZXRBbHBoYShjaGVjay5vayA/IDAuNTUgOiAwLjA4KTtcbiAgICB0aGlzLmZvcmdlSW5nb3RQcmV2aWV3LnNldEFscGhhKGNoZWNrLm9rID8gMSA6IDAuNDUpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoQ29sdW1uVmlzdWFsKGluZGV4OiBDb2x1bW5JbmRleCk6IHZvaWQge1xuICAgIGNvbnN0IGNvbCA9IHRoaXMuY29sdW1uc1tpbmRleF07XG4gICAgY29uc3QgY3YgPSB0aGlzLmNvbFZpc3VhbHNbaW5kZXhdO1xuICAgIGNvbnN0IG1ldGEgPSBDT0xfTUVUQVtpbmRleF07XG5cbiAgICBjb25zdCBjb2xTcGFuID0gKHRoaXMudmlld1cgKiAwLjYyKSAvIDM7XG4gICAgY29uc3QgaHVkSCA9IE1hdGgubWF4KDU0LCBNYXRoLm1pbig3NiwgdGhpcy52aWV3SCAqIDAuMTI1KSk7XG4gICAgY29uc3QgcGxheUggPSB0aGlzLnZpZXdIIC0gaHVkSCAtIDIwO1xuICAgIGNvbnN0IGNodXRlVyA9IE1hdGgubWluKGNvbFNwYW4gKiAwLjc4LCAxNTIpO1xuICAgIGNvbnN0IGNodXRlSCA9IE1hdGgubWF4KDQ2LCBNYXRoLm1pbig2MiwgcGxheUggKiAwLjEzNSkpO1xuXG4gICAgLy8gSGlnaGxpZ2h0IG5leHQgcmVjb21tZW5kZWQgdW5wb3VyZWQgY29sdW1uIChyaWdodG1vc3QgdW5wb3VyZWQpXG4gICAgY29uc3QgdW5wb3VyZWRSaWdodG1vc3QgPSBbMiwgMSwgMF0uZmluZCgoaWR4KSA9PiAhdGhpcy5jb2x1bW5zW2lkeF0ucG91cmVkKTtcbiAgICBjb25zdCBpc1JlY29tbWVuZGVkID0gdW5wb3VyZWRSaWdodG1vc3QgPT09IGluZGV4ICYmICFjb2wucG91cmVkO1xuXG4gICAgLy8gQ2h1dGUgYnV0dG9uIHN0eWxpbmdcbiAgICBjdi5jaHV0ZUJnLmNsZWFyKCk7XG4gICAgY29uc3QgZEEgPSB0aGlzLmN1cnJlbnRPcmRlci5kaWdpdHNBW2luZGV4XTtcbiAgICBjb25zdCBkQiA9IHRoaXMuY3VycmVudE9yZGVyLmRpZ2l0c0JbaW5kZXhdO1xuICAgIGN2LmNodXRlRGlnaXRzLnNldFRleHQoYCR7ZEF9ICsgJHtkQn1gKTtcblxuICAgIGlmIChjb2wuamFtbWVkVGFwcyA+IDApIHtcbiAgICAgIGN2LmNodXRlQmcuZmlsbFN0eWxlKDB4OWEzNDEyLCAwLjk4KTtcbiAgICAgIGN2LmNodXRlQmcuZmlsbFJvdW5kZWRSZWN0KC1jaHV0ZVcgLyAyLCAtY2h1dGVIIC8gMiwgY2h1dGVXLCBjaHV0ZUgsIDEwKTtcbiAgICAgIGN2LmNodXRlQmcubGluZVN0eWxlKDMsIDB4ZmRiYTc0LCAxKTtcbiAgICAgIGN2LmNodXRlQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWNodXRlVyAvIDIsIC1jaHV0ZUggLyAyLCBjaHV0ZVcsIGNodXRlSCwgMTApO1xuICAgICAgY3YuY2h1dGVMYWJlbC5zZXRUZXh0KGBKQU0hIFRBUCAoJHtjb2wuamFtbWVkVGFwc30pYCkuc2V0Q29sb3IoJyNmZWYwOGEnKTtcbiAgICB9IGVsc2UgaWYgKGNvbC5wb3VyZWQpIHtcbiAgICAgIGN2LmNodXRlQmcuZmlsbFN0eWxlKDB4MjMxYjE2LCAwLjg1KTtcbiAgICAgIGN2LmNodXRlQmcuZmlsbFJvdW5kZWRSZWN0KC1jaHV0ZVcgLyAyLCAtY2h1dGVIIC8gMiwgY2h1dGVXLCBjaHV0ZUgsIDEwKTtcbiAgICAgIGN2LmNodXRlQmcubGluZVN0eWxlKDIsIDB4NTc0NTM3LCAwLjgpO1xuICAgICAgY3YuY2h1dGVCZy5zdHJva2VSb3VuZGVkUmVjdCgtY2h1dGVXIC8gMiwgLWNodXRlSCAvIDIsIGNodXRlVywgY2h1dGVILCAxMCk7XG4gICAgICBjdi5jaHV0ZUxhYmVsLnNldFRleHQoJ1BPVVJFRCBcdTI3MTMnKS5zZXRDb2xvcignIzg2ZWZhYycpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjdi5jaHV0ZUJnLmZpbGxTdHlsZShpc1JlY29tbWVuZGVkID8gMHhiNDUzMDkgOiAweDNiMjgxYywgMC45Nik7XG4gICAgICBjdi5jaHV0ZUJnLmZpbGxSb3VuZGVkUmVjdCgtY2h1dGVXIC8gMiwgLWNodXRlSCAvIDIsIGNodXRlVywgY2h1dGVILCAxMCk7XG4gICAgICBjdi5jaHV0ZUJnLmxpbmVTdHlsZShpc1JlY29tbWVuZGVkID8gMyA6IDIsIGlzUmVjb21tZW5kZWQgPyAweGZlZjA4YSA6IG1ldGEuY29sb3IsIDEpO1xuICAgICAgY3YuY2h1dGVCZy5zdHJva2VSb3VuZGVkUmVjdCgtY2h1dGVXIC8gMiwgLWNodXRlSCAvIDIsIGNodXRlVywgY2h1dGVILCAxMCk7XG4gICAgICBjdi5jaHV0ZUxhYmVsLnNldFRleHQoJ1BPVVInKS5zZXRDb2xvcignI2ZmZmJlYicpO1xuICAgIH1cblxuICAgIC8vIENydWNpYmxlIG5vcm1hbCB2cyBvdmVyaGVhdGVkIGZyYW1lXG4gICAgY3YuY3J1Y2libGUuc2V0RnJhbWUoY29sLmlzT3ZlcmhlYXRpbmcgfHwgY29sLmlnbml0aW9uRmxhc2ggPiAwID8gMSA6IDApO1xuICAgIGN2LmNydWNpYmxlR2xvdy5zZXRUaW50KGNvbC5pc092ZXJoZWF0aW5nID8gMHhmZjQ1MDAgOiBtZXRhLmNvbG9yKTtcbiAgICBjdi5jcnVjaWJsZUdsb3cuc2V0QWxwaGEoY29sLmlzT3ZlcmhlYXRpbmcgPyAwLjcyIDogY29sLmNvdW50ID4gMCA/IDAuMzYgOiAwLjE0KTtcblxuICAgIC8vIFJlYnVpbGQgdmlzaWJsZSBjcnlzdGFsIHN0YWNrIGluc2lkZSBjcnVjaWJsZSByaW0gKHNob3dzIGV4YWN0IGNvdW50IHVwIHRvIDE4KVxuICAgIGN2LmNyeXN0YWxMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgY29uc3QgdmlzQ291bnQgPSBNYXRoLm1pbihjb2wuY291bnQsIDE4KTtcbiAgICBjb25zdCBjU2NhbGUgPSBjdi5jcnVjaWJsZS5zY2FsZSAqIDAuMztcbiAgICBmb3IgKGxldCBrID0gMDsgayA8IHZpc0NvdW50OyBrKyspIHtcbiAgICAgIGNvbnN0IHJvdyA9IE1hdGguZmxvb3IoayAvIDUpO1xuICAgICAgY29uc3QgY29sSW5Sb3cgPSBrICUgNTtcbiAgICAgIGNvbnN0IGl0ZW1zSW5Sb3cgPSBNYXRoLm1pbig1LCB2aXNDb3VudCAtIHJvdyAqIDUpO1xuICAgICAgY29uc3Qgc3ByZWFkWCA9IChjb2xJblJvdyAtIChpdGVtc0luUm93IC0gMSkgLyAyKSAqICgyOCAqIGN2LmNydWNpYmxlLnNjYWxlKTtcbiAgICAgIGNvbnN0IG9mZnNldFkgPSAtcm93ICogKDIyICogY3YuY3J1Y2libGUuc2NhbGUpICsgKGNvbEluUm93ICUgMiA9PT0gMCA/IDAgOiA0ICogY3YuY3J1Y2libGUuc2NhbGUpO1xuICAgICAgY29uc3QgZ2VtID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHNwcmVhZFgsIG9mZnNldFksIG1ldGEudGV4KVxuICAgICAgICAuc2V0U2NhbGUoY1NjYWxlKVxuICAgICAgICAuc2V0QW5nbGUoKChrICogMTcpICUgMjEpIC0gMTApO1xuICAgICAgY3YuY3J5c3RhbExheWVyLmFkZChnZW0pO1xuICAgIH1cblxuICAgIC8vIENvdW50IGJhZGdlXG4gICAgY29uc3QgYmFkZ2VSID0gTWF0aC5tYXgoMjAsIDI3ICogY3YuY3J1Y2libGUuc2NhbGUpO1xuICAgIHRoaXMuZHJhd0NvdW50QmFkZ2UoY3YsIGNvbCwgYmFkZ2VSKTtcbiAgICBjdi5jb3VudFRleHQuc2V0VGV4dChgJHtjb2wuY291bnR9YCk7XG5cbiAgICAvLyBPdmVyaGVhdCBnYXVnZVxuICAgIHRoaXMuZHJhd092ZXJoZWF0R2F1Z2UoY3YsIGNvbCk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdDb3VudEJhZGdlKGN2OiBDb2x1bW5WaXN1YWwsIGNvbDogQ29sdW1uU3RhdGUsIHI6IG51bWJlcik6IHZvaWQge1xuICAgIGN2LmNvdW50QmFkZ2VCZy5jbGVhcigpO1xuICAgIGNvbnN0IGZpbGwgPSBjb2wuY291bnQgPj0gMTAgPyAweGRjMjYyNiA6IDB4MWExMjBkO1xuICAgIGNvbnN0IHN0cm9rZSA9IGNvbC5jb3VudCA+PSAxMCA/IDB4ZmVmMDhhIDogQ09MX01FVEFbY29sLmluZGV4XS5jb2xvcjtcbiAgICBjdi5jb3VudEJhZGdlQmcuZmlsbFN0eWxlKGZpbGwsIDAuOTYpO1xuICAgIGN2LmNvdW50QmFkZ2VCZy5maWxsQ2lyY2xlKDAsIDAsIHIpO1xuICAgIGN2LmNvdW50QmFkZ2VCZy5saW5lU3R5bGUoMywgc3Ryb2tlLCAxKTtcbiAgICBjdi5jb3VudEJhZGdlQmcuc3Ryb2tlQ2lyY2xlKDAsIDAsIHIpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3T3ZlcmhlYXRHYXVnZShjdjogQ29sdW1uVmlzdWFsLCBjb2w6IENvbHVtblN0YXRlKTogdm9pZCB7XG4gICAgY3Yub3ZlcmhlYXRCYXJCZy5jbGVhcigpO1xuICAgIGN2Lm92ZXJoZWF0QmFyRmlsbC5jbGVhcigpO1xuICAgIGlmICghY29sLmlzT3ZlcmhlYXRpbmcpIHtcbiAgICAgIGN2Lm92ZXJoZWF0VGV4dC5zZXRUZXh0KCcnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBiYXJXID0gTWF0aC5taW4oMTMyLCAoKHRoaXMudmlld1cgKiAwLjYyKSAvIDMpICogMC43NCk7XG4gICAgY29uc3QgYmFySCA9IDEyO1xuICAgIGNvbnN0IHJhdGlvID0gUGhhc2VyLk1hdGguQ2xhbXAoY29sLm92ZXJoZWF0VGltZXIgLyBjb2wub3ZlcmhlYXRNYXgsIDAsIDEpO1xuXG4gICAgY3Yub3ZlcmhlYXRCYXJCZy5maWxsU3R5bGUoMHgyODA5MDksIDAuOTUpO1xuICAgIGN2Lm92ZXJoZWF0QmFyQmcuZmlsbFJvdW5kZWRSZWN0KC1iYXJXIC8gMiwgLWJhckggLyAyLCBiYXJXLCBiYXJILCA2KTtcbiAgICBjdi5vdmVyaGVhdEJhckJnLmxpbmVTdHlsZSgyLCAweGZjYTVhNSwgMC45NSk7XG4gICAgY3Yub3ZlcmhlYXRCYXJCZy5zdHJva2VSb3VuZGVkUmVjdCgtYmFyVyAvIDIsIC1iYXJIIC8gMiwgYmFyVywgYmFySCwgNik7XG5cbiAgICBjb25zdCBoZWF0Q29sb3IgPSByYXRpbyA8IDAuMzUgPyAweGVmNDQ0NCA6IDB4Zjk3MzE2O1xuICAgIGN2Lm92ZXJoZWF0QmFyRmlsbC5maWxsU3R5bGUoaGVhdENvbG9yLCAxKTtcbiAgICBjdi5vdmVyaGVhdEJhckZpbGwuZmlsbFJvdW5kZWRSZWN0KC1iYXJXIC8gMiArIDIsIC1iYXJIIC8gMiArIDIsIE1hdGgubWF4KDQsIChiYXJXIC0gNCkgKiByYXRpbyksIGJhckggLSA0LCA0KTtcblxuICAgIGN2Lm92ZXJoZWF0VGV4dC5zZXRUZXh0KGBPVkVSSEVBVCAke2NvbC5vdmVyaGVhdFRpbWVyLnRvRml4ZWQoMSl9c2ApO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhYmlsaXR5QmFyKGN4OiBudW1iZXIsIGN5OiBudW1iZXIsIHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGFiaWxpdHlGaWxsLmNsZWFyKCk7XG4gICAgY29uc3QgcmF0aW8gPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLnN0YWJpbGl0eSAvIDEwMCwgMCwgMSk7XG4gICAgY29uc3QgY29sID0gcmF0aW8gPiAwLjUgPyAweDEwYjk4MSA6IHJhdGlvID4gMC4yNSA/IDB4ZjU5ZTBiIDogMHhlZjQ0NDQ7XG4gICAgdGhpcy5zdGFiaWxpdHlGaWxsLmZpbGxTdHlsZShjb2wsIDAuOTUpO1xuICAgIHRoaXMuc3RhYmlsaXR5RmlsbC5maWxsUm91bmRlZFJlY3QoY3ggLSB3IC8gMiArIDMsIGN5IC0gaCAvIDIgKyAzLCBNYXRoLm1heCgwLCAodyAtIDYpICogcmF0aW8pLCBoIC0gNiwgNSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdNdXRlQnV0dG9uKCk6IHZvaWQge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gICAgdGhpcy5tdXRlQmcuY2xlYXIoKTtcbiAgICB0aGlzLm11dGVCZy5maWxsU3R5bGUobXV0ZWQgPyAweDQ1MWExYSA6IDB4MmMyMDE3LCAwLjk1KTtcbiAgICB0aGlzLm11dGVCZy5maWxsUm91bmRlZFJlY3QoLTIyLCAtMTgsIDQ0LCAzNiwgOCk7XG4gICAgdGhpcy5tdXRlQmcubGluZVN0eWxlKDIsIG11dGVkID8gMHhmODcxNzEgOiAweGQ5OWIzOCwgMC45NSk7XG4gICAgdGhpcy5tdXRlQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTIyLCAtMTgsIDQ0LCAzNiwgOCk7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PSBVUERBVEUgJiBERVRFUk1JTklTVElDIFNJTSA9PT09PT09PT09PT09PT09PT09PVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIHRoaXMucG9sbEhhcmR3YXJlR2FtZXBhZCgpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICAvLyBBbWJpZW50IGVtYmVycyBhbHdheXMgZHJpZnRcbiAgICBmb3IgKGNvbnN0IGUgb2YgdGhpcy5lbWJlcnMpIHtcbiAgICAgIGUubGlmZSArPSBkdDtcbiAgICAgIGUuc3ByaXRlLnggKz0gZS52eCAqIGR0O1xuICAgICAgZS5zcHJpdGUueSArPSBlLnZ5ICogZHQ7XG4gICAgICBpZiAoZS5saWZlID49IGUubWF4TGlmZSB8fCBlLnNwcml0ZS55IDwgNDApIHtcbiAgICAgICAgZS5saWZlID0gMDtcbiAgICAgICAgZS5zcHJpdGUueCA9IE1hdGgucmFuZG9tKCkgKiB0aGlzLnZpZXdXO1xuICAgICAgICBlLnNwcml0ZS55ID0gdGhpcy52aWV3SCAtIDIwO1xuICAgICAgfVxuICAgICAgY29uc3QgcCA9IGUubGlmZSAvIGUubWF4TGlmZTtcbiAgICAgIGUuc3ByaXRlLnNldEFscGhhKE1hdGguc2luKHAgKiBNYXRoLlBJKSAqIDAuNTUpO1xuICAgIH1cblxuICAgIC8vIFJpY29jaGV0aW5nIGNyeXN0YWwgc2hhcmRzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc2hhcmRzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBzaCA9IHRoaXMuc2hhcmRzW2ldO1xuICAgICAgc2gubGlmZSAtPSBkdDtcbiAgICAgIHNoLnZ5ICs9IDQ2MCAqIGR0O1xuICAgICAgc2guc3ByaXRlLnggKz0gc2gudnggKiBkdDtcbiAgICAgIHNoLnNwcml0ZS55ICs9IHNoLnZ5ICogZHQ7XG4gICAgICBzaC5zcHJpdGUuYW5nbGUgKz0gc2gucm90U3BlZWQ7XG4gICAgICBpZiAoc2guc3ByaXRlLnkgPiB0aGlzLnZpZXdIIC0gMzYgJiYgc2gudnkgPiAwKSB7XG4gICAgICAgIHNoLnZ5ICo9IC0wLjU4O1xuICAgICAgICBzaC52eCAqPSAwLjg1O1xuICAgICAgfVxuICAgICAgc2guc3ByaXRlLnNldEFscGhhKE1hdGgubWF4KDAsIHNoLmxpZmUpKTtcbiAgICAgIGlmIChzaC5saWZlIDw9IDApIHtcbiAgICAgICAgc2guc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5zaGFyZHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEFwcHJlbnRpY2UgY2hlZXIgcmVjb3ZlcnlcbiAgICBpZiAodGhpcy5jaGVlclRpbWVyID4gMCkge1xuICAgICAgdGhpcy5jaGVlclRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuY2hlZXJUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuYXBwcmVudGljZS5zZXRUZXh0dXJlKCdhcHByZW50aWNlX2lkbGUnLCAwKTtcbiAgICAgICAgdGhpcy5hcHByZW50aWNlLnBsYXkoJ2FwcHJlbnRpY2VfaWRsZV9hbmltJyk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gTGV2ZXIgcmV0dXJuIGFuaW1hdGlvblxuICAgIGZvciAoY29uc3QgbHYgb2YgdGhpcy5sZXZlcnMpIHtcbiAgICAgIGlmIChsdi5wdWxsZWRUaW1lciA+IDApIHtcbiAgICAgICAgbHYucHVsbGVkVGltZXIgLT0gZHQ7XG4gICAgICAgIGlmIChsdi5wdWxsZWRUaW1lciA8PSAwKSB7XG4gICAgICAgICAgbHYuc3ByaXRlLnNldEZyYW1lKDApO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICAvLyBTdWJ0bGUgcHVsc2Ugd2hlbiByZWFkeVxuICAgICAgY29uc3QgcmVhZHkgPSB0aGlzLmNvbHVtbnNbbHYuZnJvbUNvbF0/LmNvdW50ID49IDEwO1xuICAgICAgaWYgKHJlYWR5ICYmIHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgIGNvbnN0IHB1bHNlID0gMSArIE1hdGguc2luKHRoaXMudGltZS5ub3cgKiAwLjAxKSAqIDAuMDg7XG4gICAgICAgIGx2LmJhZGdlVGV4dC5zZXRTY2FsZShwdWxzZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBsdi5iYWRnZVRleHQuc2V0U2NhbGUoMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gRmVlZGJhY2sgdG9hc3QgZmFkZVxuICAgIGlmICh0aGlzLmZlZWRiYWNrVGltZXIgPiAwKSB7XG4gICAgICB0aGlzLmZlZWRiYWNrVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5mZWVkYmFja1RpbWVyIDw9IDAuNCkge1xuICAgICAgICB0aGlzLmZlZWRiYWNrQ29udGFpbmVyLnNldEFscGhhKE1hdGgubWF4KDAsIHRoaXMuZmVlZGJhY2tUaW1lciAvIDAuNCkpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuZmVlZGJhY2tUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuZmVlZGJhY2tDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMub3JkZXJUcmFuc2l0aW9uaW5nKSByZXR1cm47XG5cbiAgICAvLyBQcmVzc3VyZSBzaGlmdHMgdGltZXJcbiAgICBpZiAodGhpcy5wcmVzc3VyZVNoaWZ0ICE9PSAnbm9uZScpIHtcbiAgICAgIHRoaXMucHJlc3N1cmVUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnByZXNzdXJlVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLnByZXNzdXJlU2hpZnQgPSAnbm9uZSc7XG4gICAgICAgIHRoaXMucHJlc3N1cmVCYW5uZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHRoaXMucHJlc3N1cmVDb29sZG93biA9IDg7XG4gICAgICB9XG4gICAgfSBlbHNlIGlmICh0aGlzLm9yZGVyTnVtYmVyID49IDIpIHtcbiAgICAgIHRoaXMucHJlc3N1cmVDb29sZG93biAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnByZXNzdXJlQ29vbGRvd24gPD0gMCkge1xuICAgICAgICBjb25zdCBuZXh0U2hpZnQ6IFByZXNzdXJlU2hpZnQgPVxuICAgICAgICAgIHRoaXMub3JkZXJOdW1iZXIgPj0gNCAmJiBNYXRoLnJhbmRvbSgpIDwgMC41ID8gJ2ZsaWNrZXInIDogJ3N1cmdlJztcbiAgICAgICAgdGhpcy5hY3RpdmF0ZVByZXNzdXJlU2hpZnQobmV4dFNoaWZ0LCAxMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVmlzdWFsIGVmZmVjdHMgZm9yIFN1cmdlIEZsYXJlICYgRmxpY2tlcmluZyBMaWdodHNcbiAgICB0aGlzLnN1cmdlQm9yZGVyR2Z4LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMucHJlc3N1cmVTaGlmdCA9PT0gJ3N1cmdlJykge1xuICAgICAgY29uc3QgcHVsc2UgPSAwLjQ1ICsgMC4zNSAqIE1hdGguc2luKHRoaXMudGltZS5ub3cgKiAwLjAxNCk7XG4gICAgICB0aGlzLnN1cmdlQm9yZGVyR2Z4LmxpbmVTdHlsZSgxMCwgMHhmOTczMTYsIHB1bHNlKTtcbiAgICAgIHRoaXMuc3VyZ2VCb3JkZXJHZnguc3Ryb2tlUmVjdCg1LCA1LCB0aGlzLnZpZXdXIC0gMTAsIHRoaXMudmlld0ggLSAxMCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMucHJlc3N1cmVTaGlmdCA9PT0gJ2ZsaWNrZXInKSB7XG4gICAgICB0aGlzLmZsaWNrZXJQaGFzZSArPSBkdCAqIDcuNTtcbiAgICAgIGNvbnN0IGZsaWNrID0gMC42NCArIDAuMTQgKiBNYXRoLnNpbih0aGlzLmZsaWNrZXJQaGFzZSkgKyAwLjA2ICogTWF0aC5zaW4odGhpcy5mbGlja2VyUGhhc2UgKiAzLjEpO1xuICAgICAgdGhpcy5kYXJrbmVzc092ZXJsYXkuc2V0QWxwaGEoUGhhc2VyLk1hdGguQ2xhbXAoZmxpY2ssIDAuNTIsIDAuOCkpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLmxpZ2h0SGFsb3MubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgdGhpcy5saWdodEhhbG9zW2ldLnNldEFscGhhKDAuNjggKyAwLjE1ICogTWF0aC5zaW4odGhpcy5mbGlja2VyUGhhc2UgKyBpKSk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZGFya25lc3NPdmVybGF5LnNldEFscGhhKE1hdGgubWF4KDAsIHRoaXMuZGFya25lc3NPdmVybGF5LmFscGhhIC0gZHQgKiAyLjUpKTtcbiAgICAgIGZvciAoY29uc3QgaCBvZiB0aGlzLmxpZ2h0SGFsb3MpIHtcbiAgICAgICAgaC5zZXRBbHBoYShNYXRoLm1heCgwLCBoLmFscGhhIC0gZHQgKiAyLjUpKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgY29sdW1uIG92ZXJoZWF0IGNvdW50ZG93bnMgJiBzaGFrZVxuICAgIGNvbnN0IHNwZWVkTXVsdCA9IHRoaXMucHJlc3N1cmVTaGlmdCA9PT0gJ3N1cmdlJyA/IDIuMCA6IDEuMDtcbiAgICBsZXQgYW55T3ZlcmhlYXRpbmcgPSBmYWxzZTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMzsgaSsrKSB7XG4gICAgICBjb25zdCBjb2wgPSB0aGlzLmNvbHVtbnNbaV07XG4gICAgICBjb25zdCBjdiA9IHRoaXMuY29sVmlzdWFsc1tpXTtcblxuICAgICAgaWYgKGNvbC5pZ25pdGlvbkZsYXNoID4gMCkge1xuICAgICAgICBjb2wuaWduaXRpb25GbGFzaCA9IE1hdGgubWF4KDAsIGNvbC5pZ25pdGlvbkZsYXNoIC0gZHQpO1xuICAgICAgICBpZiAoY29sLmlnbml0aW9uRmxhc2ggPT09IDApIHtcbiAgICAgICAgICB0aGlzLnJlZnJlc2hDb2x1bW5WaXN1YWwoaSBhcyBDb2x1bW5JbmRleCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgaWYgKGNvbC5pc092ZXJoZWF0aW5nKSB7XG4gICAgICAgIGFueU92ZXJoZWF0aW5nID0gdHJ1ZTtcbiAgICAgICAgY29sLm92ZXJoZWF0VGltZXIgLT0gZHQgKiBzcGVlZE11bHQ7XG4gICAgICAgIGNvbnN0IHNoYWtlQW10ID0gY29sLm92ZXJoZWF0VGltZXIgPCAzID8gNC41IDogMi4yO1xuICAgICAgICBjdi5jcnVjaWJsZS5zZXRYKGN2LmNvbFggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiBzaGFrZUFtdCAqIDIpO1xuICAgICAgICB0aGlzLmRyYXdPdmVyaGVhdEdhdWdlKGN2LCBjb2wpO1xuXG4gICAgICAgIGlmIChjb2wub3ZlcmhlYXRUaW1lciA8PSAwKSB7XG4gICAgICAgICAgY3YuY3J1Y2libGUuc2V0WChjdi5jb2xYKTtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJNZWx0ZG93bihpIGFzIENvbHVtbkluZGV4KTtcbiAgICAgICAgICBicmVhaztcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY3YuY3J1Y2libGUuc2V0WChjdi5jb2xYKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBpZiAoYW55T3ZlcmhlYXRpbmcpIHtcbiAgICAgIHRoaXMuYWxhcm1Db29sZG93biAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmFsYXJtQ29vbGRvd24gPD0gMCkge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXkoJ2FsYXJtJywgeyB2b2x1bWU6IDAuMzUsIHJhdGU6IHRoaXMucHJlc3N1cmVTaGlmdCA9PT0gJ3N1cmdlJyA/IDEuMjUgOiAxLjAgfSk7XG4gICAgICAgIHRoaXMuYWxhcm1Db29sZG93biA9IHRoaXMucHJlc3N1cmVTaGlmdCA9PT0gJ3N1cmdlJyA/IDEuMCA6IDEuODtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hbGFybUNvb2xkb3duID0gMDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHBvbGxIYXJkd2FyZUdhbWVwYWQoKTogdm9pZCB7XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcz8uKCk7XG4gICAgaWYgKCFwYWRzKSByZXR1cm47XG4gICAgY29uc3QgcGFkID0gcGFkcy5maW5kKChwKSA9PiBwICYmIHAuY29ubmVjdGVkKTtcbiAgICBpZiAoIXBhZCkgcmV0dXJuO1xuXG4gICAgY29uc3QgcHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gQm9vbGVhbihwYWQuYnV0dG9uc1tpZHhdPy5wcmVzc2VkKTtcbiAgICBjb25zdCBqdXN0UHJlc3NlZCA9IChpZHg6IG51bWJlcikgPT4gcHJlc3NlZChpZHgpICYmICF0aGlzLnByZXZHYW1lcGFkQnV0dG9uc1tpZHhdO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3RpdGxlJyB8fCB0aGlzLnNjcmVlbk1vZGUgPT09ICdnYW1lb3ZlcicpIHtcbiAgICAgIGlmIChqdXN0UHJlc3NlZCgwKSB8fCBqdXN0UHJlc3NlZCg5KSkgdGhpcy5zdGFydFNoaWZ0KCk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJykge1xuICAgICAgaWYgKGp1c3RQcmVzc2VkKDApKSB0aGlzLmF0dGVtcHRGb3JnZUluZ290KCk7IC8vIEFcbiAgICAgIGlmIChqdXN0UHJlc3NlZCgyKSkgdGhpcy5oYW5kbGVDaHV0ZVRhcCgyKTsgLy8gWCAtPiBQb3VyIE9uZXNcbiAgICAgIGlmIChqdXN0UHJlc3NlZCgzKSkgdGhpcy5oYW5kbGVDaHV0ZVRhcCgxKTsgLy8gWSAtPiBQb3VyIFRlbnNcbiAgICAgIGlmIChqdXN0UHJlc3NlZCgxKSkgdGhpcy5oYW5kbGVDaHV0ZVRhcCgwKTsgLy8gQiAtPiBQb3VyIEh1bmRyZWRzXG4gICAgICBpZiAoanVzdFByZXNzZWQoNCkpIHRoaXMucHVsbENhcnJ5TGV2ZXIoMSk7IC8vIExCIC0+IENhcnJ5IFRlbnMtPkh1bmRyZWRzXG4gICAgICBpZiAoanVzdFByZXNzZWQoNSkpIHRoaXMucHVsbENhcnJ5TGV2ZXIoMik7IC8vIFJCIC0+IENhcnJ5IE9uZXMtPlRlbnNcbiAgICB9XG5cbiAgICB0aGlzLnByZXZHYW1lcGFkQnV0dG9ucyA9IHBhZC5idXR0b25zLm1hcCgoYikgPT4gQm9vbGVhbihiLnByZXNzZWQpKTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09IFdJTkRPVy5HQU1FIEhBTkRMRSA9PT09PT09PT09PT09PT09PT09PVxuXG4gIHByaXZhdGUgZ2V0UHVibGljU3RhdGUoKTogR2FtZVB1YmxpY1N0YXRlIHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbk1vZGUsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGxpdmVzOiBNYXRoLmNlaWwodGhpcy5zdGFiaWxpdHkgLyAyNSksXG4gICAgICBzdGFiaWxpdHk6IHRoaXMuc3RhYmlsaXR5LFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIG9yZGVyTnVtYmVyOiB0aGlzLm9yZGVyTnVtYmVyLFxuICAgICAgdGFyZ2V0QTogdGhpcy5jdXJyZW50T3JkZXIuYSxcbiAgICAgIHRhcmdldEI6IHRoaXMuY3VycmVudE9yZGVyLmIsXG4gICAgICB0YXJnZXRTdW06IHRoaXMuY3VycmVudE9yZGVyLnN1bSxcbiAgICAgIGNvbHVtbnM6IHRoaXMuY29sdW1ucy5tYXAoKGMpID0+ICh7XG4gICAgICAgIG5hbWU6IGMubmFtZSxcbiAgICAgICAgcG91cmVkOiBjLnBvdXJlZCxcbiAgICAgICAgY291bnQ6IGMuY291bnQsXG4gICAgICAgIG92ZXJoZWF0aW5nOiBjLmlzT3ZlcmhlYXRpbmcsXG4gICAgICAgIG92ZXJoZWF0VGltZXI6IE51bWJlcihjLm92ZXJoZWF0VGltZXIudG9GaXhlZCgyKSksXG4gICAgICAgIGphbW1lZFRhcHM6IGMuamFtbWVkVGFwcyxcbiAgICAgIH0pKSxcbiAgICAgIHNsYWdDb3VudDogdGhpcy5zbGFnU3BpbGxzLmxlbmd0aCxcbiAgICAgIHByZXNzdXJlU2hpZnQ6IHRoaXMucHJlc3N1cmVTaGlmdCxcbiAgICAgIHBsYXllcjoge1xuICAgICAgICB4OiBNYXRoLnJvdW5kKHRoaXMuYXBwcmVudGljZT8ueCA/PyAwKSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmFwcHJlbnRpY2U/LnkgPz8gMCksXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGV4cG9zZUdhbWVIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2VsZiA9IHRoaXM7XG4gICAgd2luZG93LmdhbWUgPSB7XG4gICAgICBnZXQgc3RhdGUoKSB7XG4gICAgICAgIHJldHVybiBzZWxmLmdldFB1YmxpY1N0YXRlKCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gKDEgLyA2MCkpKTtcbiAgICAgICAgY29uc3Qgc3RlcER0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnN0ZXBTaW11bGF0aW9uKHN0ZXBEdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5zY2VuZS5wYXVzZSgpO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2VsZi5zY2VuZS5yZXN1bWUoKTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWU6ICgpID0+IHNlbGYuc3RhcnRTaGlmdCgpLFxuICAgICAgcG91ckNvbHVtbjogKGNvbEluZGV4OiBDb2x1bW5JbmRleCkgPT4gc2VsZi5oYW5kbGVDaHV0ZVRhcChjb2xJbmRleCksXG4gICAgICBwdWxsQ2Fycnk6IChmcm9tQ29sSW5kZXg6IDEgfCAyKSA9PiBzZWxmLnB1bGxDYXJyeUxldmVyKGZyb21Db2xJbmRleCksXG4gICAgICBmb3JnZUluZ290OiAoKSA9PiBzZWxmLmF0dGVtcHRGb3JnZUluZ290KCksXG4gICAgICBjbGVhbkFsbFNsYWc6ICgpID0+IHNlbGYuY2xlYW5BbGxTbGFnKCksXG4gICAgfTtcbiAgfVxufVxuIiwgImltcG9ydCB7IENvbHVtblN0YXRlLCBPcmRlclByb2JsZW0gfSBmcm9tICcuLi90eXBlcyc7XG5cbmZ1bmN0aW9uIHNwbGl0RGlnaXRzKG46IG51bWJlcik6IFtudW1iZXIsIG51bWJlciwgbnVtYmVyXSB7XG4gIGNvbnN0IGggPSBNYXRoLmZsb29yKG4gLyAxMDApICUgMTA7XG4gIGNvbnN0IHQgPSBNYXRoLmZsb29yKG4gLyAxMCkgJSAxMDtcbiAgY29uc3QgbyA9IG4gJSAxMDtcbiAgcmV0dXJuIFtoLCB0LCBvXTtcbn1cblxuY29uc3QgQ1VSQVRFRF9PUkRFUlM6IEFycmF5PHsgYTogbnVtYmVyOyBiOiBudW1iZXI7IGxhYmVsOiBzdHJpbmcgfT4gPSBbXG4gIHsgYTogMjcsIGI6IDE2LCBsYWJlbDogJ1dhcm0tVXAgU21lbHQnIH0sXG4gIHsgYTogNDgsIGI6IDM1LCBsYWJlbDogJ0FtYmVyIFN1cmdlIE9yZGVyJyB9LFxuICB7IGE6IDY3LCBiOiA1OCwgbGFiZWw6ICdEb3VibGUgQ2FycnkgQmF0Y2gnIH0sXG4gIHsgYTogMTU4LCBiOiAxNjcsIGxhYmVsOiAnVGhyZWUtQ29sdW1uIEFsbG95JyB9LFxuICB7IGE6IDE5NiwgYjogMTA4LCBsYWJlbDogJ0NoYWluIFJlZ3JvdXBpbmchJyB9LFxuICB7IGE6IDI3NCwgYjogMTY5LCBsYWJlbDogJ01hc3RlciBPcmUgU2hpcG1lbnQnIH0sXG4gIHsgYTogMzg1LCBiOiAyNDcsIGxhYmVsOiAnRGVlcCBGdXJuYWNlIEJsZW5kJyB9LFxuICB7IGE6IDQ2OSwgYjogMzU2LCBsYWJlbDogJ1JveWFsIENyeXN0YWwgSW5nb3QnIH0sXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2VuZXJhdGVPcmRlcihvcmRlck51bWJlcjogbnVtYmVyKTogT3JkZXJQcm9ibGVtIHtcbiAgaWYgKG9yZGVyTnVtYmVyIDw9IENVUkFURURfT1JERVJTLmxlbmd0aCkge1xuICAgIGNvbnN0IHBpY2sgPSBDVVJBVEVEX09SREVSU1tvcmRlck51bWJlciAtIDFdO1xuICAgIHJldHVybiB7XG4gICAgICBpZDogb3JkZXJOdW1iZXIsXG4gICAgICBhOiBwaWNrLmEsXG4gICAgICBiOiBwaWNrLmIsXG4gICAgICBzdW06IHBpY2suYSArIHBpY2suYixcbiAgICAgIGRpZ2l0c0E6IHNwbGl0RGlnaXRzKHBpY2suYSksXG4gICAgICBkaWdpdHNCOiBzcGxpdERpZ2l0cyhwaWNrLmIpLFxuICAgICAgbGFiZWw6IHBpY2subGFiZWwsXG4gICAgfTtcbiAgfVxuXG4gIC8vIFByb2NlZHVyYWwgR3JhZGUgMiAvIEdyYWRlIDMgbXVsdGktZGlnaXQgYWRkaXRpb24gd2l0aCByZWdyb3VwaW5nIChzdW0gPD0gOTk5KVxuICBsZXQgYSA9IDE0ODtcbiAgbGV0IGIgPSAxNzU7XG4gIGZvciAobGV0IGF0dGVtcHQgPSAwOyBhdHRlbXB0IDwgNDA7IGF0dGVtcHQrKykge1xuICAgIGNvbnN0IGhBID0gMSArIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDQpOyAvLyAxLi40XG4gICAgY29uc3QgaEIgPSAxICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKDggLSBoQSkpOyAvLyBrZWVwIGh1bmRyZWRzIHN1bSA8PSA4IHNvIGNhcnJ5IHN0YXlzIDw9IDlcbiAgICBjb25zdCB0QSA9IDIgKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiA4KTsgLy8gMi4uOVxuICAgIGNvbnN0IHRCID0gMiArIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDgpO1xuICAgIGNvbnN0IG9BID0gMyArIE1hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIDcpOyAvLyAzLi45XG4gICAgY29uc3Qgb0IgPSAzICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogNyk7XG5cbiAgICBjb25zdCBjYW5kQSA9IGhBICogMTAwICsgdEEgKiAxMCArIG9BO1xuICAgIGNvbnN0IGNhbmRCID0gaEIgKiAxMDAgKyB0QiAqIDEwICsgb0I7XG4gICAgY29uc3Qgc3VtID0gY2FuZEEgKyBjYW5kQjtcbiAgICBjb25zdCBvbmVzQ2FycnkgPSBvQSArIG9CID49IDEwO1xuICAgIGNvbnN0IHRlbnNDYXJyeSA9IHRBICsgdEIgKyAob25lc0NhcnJ5ID8gMSA6IDApID49IDEwO1xuXG4gICAgaWYgKHN1bSA8PSA5OTkgJiYgKG9uZXNDYXJyeSB8fCB0ZW5zQ2FycnkpKSB7XG4gICAgICBhID0gY2FuZEE7XG4gICAgICBiID0gY2FuZEI7XG4gICAgICBicmVhaztcbiAgICB9XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGlkOiBvcmRlck51bWJlcixcbiAgICBhLFxuICAgIGIsXG4gICAgc3VtOiBhICsgYixcbiAgICBkaWdpdHNBOiBzcGxpdERpZ2l0cyhhKSxcbiAgICBkaWdpdHNCOiBzcGxpdERpZ2l0cyhiKSxcbiAgICBsYWJlbDogYEZvdW5kcnkgT3JkZXIgIyR7b3JkZXJOdW1iZXJ9YCxcbiAgfTtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBGb3JnZUNoZWNrUmVzdWx0IHtcbiAgb2s6IGJvb2xlYW47XG4gIHJlYXNvbjogc3RyaW5nO1xuICBjdXJyZW50V2VpZ2h0OiBudW1iZXI7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjaGVja0ZvcmdlUmVhZGluZXNzKFxuICBjb2x1bW5zOiBDb2x1bW5TdGF0ZVtdLFxuICB0YXJnZXRTdW06IG51bWJlcixcbiAgc2xhZ0NvdW50OiBudW1iZXIsXG4pOiBGb3JnZUNoZWNrUmVzdWx0IHtcbiAgY29uc3QgY3VycmVudFdlaWdodCA9XG4gICAgY29sdW1uc1swXS5jb3VudCAqIDEwMCArIGNvbHVtbnNbMV0uY291bnQgKiAxMCArIGNvbHVtbnNbMl0uY291bnQ7XG5cbiAgaWYgKHNsYWdDb3VudCA+IDApIHtcbiAgICByZXR1cm4ge1xuICAgICAgb2s6IGZhbHNlLFxuICAgICAgcmVhc29uOiAnQ2xlYW4gdXAgdGhlIG1vbHRlbiBzbGFnIGZpcnN0IScsXG4gICAgICBjdXJyZW50V2VpZ2h0LFxuICAgIH07XG4gIH1cblxuICAvLyBDaGVjayBpZiBhbnkgY29sdW1uIGhhcyAxMCBvciBtb3JlIGNyeXN0YWxzIChtdXN0IHJlZ3JvdXAhKVxuICBmb3IgKGxldCBpID0gMjsgaSA+PSAwOyBpLS0pIHtcbiAgICBjb25zdCBjb2wgPSBjb2x1bW5zW2ldO1xuICAgIGlmIChjb2wuY291bnQgPj0gMTApIHtcbiAgICAgIGNvbnN0IG5leHROYW1lID0gaSA9PT0gMiA/ICdURU5TJyA6ICdIVU5EUkVEUyc7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBvazogZmFsc2UsXG4gICAgICAgIHJlYXNvbjogYCR7Y29sLm5hbWV9IGhhcyAke2NvbC5jb3VudH0hIFB1bGwgdGhlIDEwXHUyMTkyMSBsZXZlciB0byByZWdyb3VwIGludG8gJHtuZXh0TmFtZX0hYCxcbiAgICAgICAgY3VycmVudFdlaWdodCxcbiAgICAgIH07XG4gICAgfVxuICB9XG5cbiAgLy8gQ2hlY2sgaWYgYW55IGNvbHVtbiBzdGlsbCBuZWVkcyBwb3VyaW5nXG4gIGNvbnN0IHVucG91cmVkID0gY29sdW1ucy5maWx0ZXIoKGMpID0+ICFjLnBvdXJlZCk7XG4gIGlmICh1bnBvdXJlZC5sZW5ndGggPiAwKSB7XG4gICAgLy8gUmVjb21tZW5kIHJpZ2h0bW9zdCB1bnBvdXJlZCBmaXJzdCAoT25lcyAtPiBUZW5zIC0+IEh1bmRyZWRzKVxuICAgIGNvbnN0IG5leHRDb2wgPSB1bnBvdXJlZFt1bnBvdXJlZC5sZW5ndGggLSAxXTtcbiAgICByZXR1cm4ge1xuICAgICAgb2s6IGZhbHNlLFxuICAgICAgcmVhc29uOiBgUG91ciB0aGUgJHtuZXh0Q29sLm5hbWV9IGNodXRlIGZpcnN0IWAsXG4gICAgICBjdXJyZW50V2VpZ2h0LFxuICAgIH07XG4gIH1cblxuICBpZiAoY3VycmVudFdlaWdodCAhPT0gdGFyZ2V0U3VtKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIG9rOiBmYWxzZSxcbiAgICAgIHJlYXNvbjogYFdlaWdodCBpcyAke2N1cnJlbnRXZWlnaHR9LCBidXQgb3JkZXIgbmVlZHMgJHt0YXJnZXRTdW19IWAsXG4gICAgICBjdXJyZW50V2VpZ2h0LFxuICAgIH07XG4gIH1cblxuICByZXR1cm4ge1xuICAgIG9rOiB0cnVlLFxuICAgIHJlYXNvbjogYEV4YWN0IHdlaWdodCAke3RhcmdldFN1bX0gdmVyaWZpZWQhYCxcbiAgICBjdXJyZW50V2VpZ2h0LFxuICB9O1xufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vZm91bmRyeV9iZ20ubXAzJyxcbiAgcG91cjogJ2Fzc2V0cy9hdWRpby9zZnhfcG91ci53YXYnLFxuICBsZXZlcjogJ2Fzc2V0cy9hdWRpby9zZnhfbGV2ZXIud2F2JyxcbiAgc21lbHQ6ICdhc3NldHMvYXVkaW8vc2Z4X3NtZWx0LndhdicsXG4gIGFsYXJtOiAnYXNzZXRzL2F1ZGlvL3NmeF9hbGFybS53YXYnLFxuICBtZWx0ZG93bjogJ2Fzc2V0cy9hdWRpby9zZnhfbWVsdGRvd24ud2F2JyxcbiAgdGFwOiAnYXNzZXRzL2F1ZGlvL3NmeF90YXAud2F2JyxcbiAgZm9yZ2U6ICdhc3NldHMvYXVkaW8vc2Z4X2ZvcmdlLndhdicsXG4gIGVycm9yOiAnYXNzZXRzL2F1ZGlvL3NmeF9lcnJvci53YXYnLFxufTtcblxuZXhwb3J0IGNsYXNzIEZvdW5kcnlBdWRpbyB7XG4gIHByaXZhdGUgYXVkaW86IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5hdWRpbyA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnY3J5c3RhbF9mb3VuZHJ5X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNTUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKFRSQUNLUyk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBOb24tZmF0YWwgaW4gaGVhZGxlc3MgZW52aXJvbm1lbnRzIHdpdGhvdXQgYXVkaW8gZGV2aWNlXG4gICAgfVxuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXkoa2V5OiBrZXlvZiB0eXBlb2YgVFJBQ0tTLCBvcHRzPzogeyB2b2x1bWU/OiBudW1iZXI7IHJhdGU/OiBudW1iZXI7IGppdHRlcj86IG51bWJlciB9KTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoa2V5LCBvcHRzKTtcbiAgfVxuXG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8uZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IEZvdW5kcnlTdGF0cyB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgU1RBVFNfS0VZID0gJ2NyeXN0YWxfZm91bmRyeV9zdGF0c192MSc7XG5cbmNvbnN0IERFRkFVTFRfU1RBVFM6IEZvdW5kcnlTdGF0cyA9IHtcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0U3RyZWFrOiAwLFxuICBvcmRlcnNGb3JnZWQ6IDAsXG59O1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZEZvdW5kcnlTdGF0cygpOiBQcm9taXNlPEZvdW5kcnlTdGF0cz4ge1xuICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxGb3VuZHJ5U3RhdHM+PihTVEFUU19LRVksIERFRkFVTFRfU1RBVFMpO1xuICByZXR1cm4ge1xuICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdz8uaGlnaFNjb3JlKSA/IE1hdGgubWF4KDAsIE51bWJlcihyYXcuaGlnaFNjb3JlKSkgOiAwLFxuICAgIGJlc3RTdHJlYWs6IE51bWJlci5pc0Zpbml0ZShyYXc/LmJlc3RTdHJlYWspID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5iZXN0U3RyZWFrKSkgOiAwLFxuICAgIG9yZGVyc0ZvcmdlZDogTnVtYmVyLmlzRmluaXRlKHJhdz8ub3JkZXJzRm9yZ2VkKSA/IE1hdGgubWF4KDAsIE51bWJlcihyYXcub3JkZXJzRm9yZ2VkKSkgOiAwLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZUZvdW5kcnlTdGF0cyhzdGF0czogRm91bmRyeVN0YXRzKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IHNhdmVTdGF0ZShTVEFUU19LRVksIHtcbiAgICBoaWdoU2NvcmU6IE1hdGgubWF4KDAsIE1hdGguZmxvb3Ioc3RhdHMuaGlnaFNjb3JlKSksXG4gICAgYmVzdFN0cmVhazogTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihzdGF0cy5iZXN0U3RyZWFrKSksXG4gICAgb3JkZXJzRm9yZ2VkOiBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHN0YXRzLm9yZGVyc0ZvcmdlZCkpLFxuICB9KTtcbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFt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TTtBQUFBLElBQzNCO0FBQUEsSUFDQSxRQUFRO0FBQUEsTUFDTixXQUFXO0FBQUEsTUFDWCxjQUFjO0FBQUEsTUFDZCxhQUFhO0FBQUEsSUFDZjtBQUFBLElBQ0EsT0FBTyxDQUFDLFdBQVcsWUFBWTtBQUFBLEVBQ2pDO0FBRUEsTUFBTSxPQUFPLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFHbkMsT0FBSyxPQUFPLEtBQUssZUFBQUEsUUFBTyxLQUFLLE9BQU8sT0FBTyxNQUFNO0FBQy9DLFVBQU0sU0FBUyxLQUFLO0FBQ3BCLFFBQUksQ0FBQyxPQUFRO0FBQ2IsV0FBTyxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUNqRCxRQUFFLGVBQWU7QUFBQSxJQUNuQixDQUFDO0FBQ0QsV0FBTyxpQkFBaUIsd0JBQXdCLE1BQU07QUFDcEQsV0FBSyxNQUFNLFFBQVE7QUFBQSxJQUNyQixDQUFDO0FBQUEsRUFDSCxDQUFDOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJjdiIsICJQaGFzZXIiXQp9Cg==
