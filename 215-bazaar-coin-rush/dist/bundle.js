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

  // ../tmp/pf-build-phaser-shim-XMgiGX/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-XMgiGX/phaser-global-shim.cjs"(exports, module) {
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

  // src/audio.ts
  var TRACKS = {
    bgm_market: "assets/audio/market_bgm.mp3",
    amb_rain: "assets/audio/rain_ambient.mp3",
    coin_clink: "assets/audio/sfx_coin_clink.wav",
    tray_tap: "assets/audio/sfx_tray_tap.wav",
    bill_rustle: "assets/audio/sfx_bill_rustle.wav",
    register_ding: "assets/audio/sfx_register_ding.wav",
    mismatch: "assets/audio/sfx_mismatch.wav",
    tip_clink: "assets/audio/sfx_tip_clink.wav",
    ui_click: "assets/audio/sfx_ui_click.wav",
    fanfare: "assets/audio/sfx_fanfare.wav"
  };
  var BazaarAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    rainSource = null;
    rainGain = null;
    rainBuffer = null;
    rainActive = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "bazaar_coin_rush_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load(TRACKS);
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm_market", { loop: true, volume: 0.34, fadeMs: 600 });
      }
      if (this.rainActive) {
        this.startRainLoop();
      }
    }
    playCoin() {
      this.mgr.playSfx("coin_clink", { volume: 0.65, jitter: 0.08 });
    }
    playTrayTap() {
      this.mgr.playSfx("tray_tap", { volume: 0.72, jitter: 0.06 });
    }
    playBill() {
      this.mgr.playSfx("bill_rustle", { volume: 0.7, jitter: 0.07 });
    }
    playDing() {
      this.mgr.playSfx("register_ding", { volume: 0.85, jitter: 0.02 });
    }
    playMismatch() {
      this.mgr.playSfx("mismatch", { volume: 0.78 });
    }
    playTip() {
      this.mgr.playSfx("tip_clink", { volume: 0.75, jitter: 0.05 });
    }
    playClick() {
      this.mgr.playSfx("ui_click", { volume: 0.55, jitter: 0.04 });
    }
    playFanfare() {
      this.mgr.playSfx("fanfare", { volume: 0.78 });
    }
    setRain(active) {
      this.rainActive = active;
      if (active) {
        this.startRainLoop();
      } else {
        this.stopRainLoop();
      }
    }
    async startRainLoop() {
      const ctx = this.mgr.context;
      const bgmGain = this.mgr.bgmGain;
      if (!ctx || !bgmGain || this.rainSource) return;
      try {
        if (!this.rainBuffer) {
          const res = await fetch(TRACKS.amb_rain);
          const arr = await res.arrayBuffer();
          this.rainBuffer = await ctx.decodeAudioData(arr);
        }
        if (!this.rainActive || this.rainSource) return;
        const src = ctx.createBufferSource();
        src.buffer = this.rainBuffer;
        src.loop = true;
        const gain = ctx.createGain();
        gain.gain.setValueAtTime(1e-3, ctx.currentTime);
        gain.gain.linearRampToValueAtTime(0.45, ctx.currentTime + 0.8);
        src.connect(gain);
        gain.connect(bgmGain);
        src.start();
        this.rainSource = src;
        this.rainGain = gain;
      } catch {
      }
    }
    stopRainLoop() {
      const ctx = this.mgr.context;
      if (this.rainSource && this.rainGain && ctx) {
        try {
          const src = this.rainSource;
          const g = this.rainGain;
          g.gain.cancelScheduledValues(ctx.currentTime);
          g.gain.setValueAtTime(g.gain.value, ctx.currentTime);
          g.gain.linearRampToValueAtTime(1e-3, ctx.currentTime + 0.4);
          setTimeout(() => {
            try {
              src.stop();
              src.disconnect();
              g.disconnect();
            } catch {
            }
          }, 450);
        } catch {
        }
      }
      this.rainSource = null;
      this.rainGain = null;
    }
    toggleMute() {
      const next = !this.mgr.isMuted();
      this.mgr.setMuted(next);
      return next;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };
  var bazaarAudio = new BazaarAudio();

  // src/data.ts
  var DENOMINATIONS = [
    {
      id: "penny",
      name: "Penny",
      shortLabel: "1\xA2",
      cents: 1,
      textureKey: "coins_sheet",
      frame: 0,
      scaleFactor: 0.78,
      slotAccent: 13137220,
      keyHint: "1"
    },
    {
      id: "nickel",
      name: "Nickel",
      shortLabel: "5\xA2",
      cents: 5,
      textureKey: "coins_sheet",
      frame: 1,
      scaleFactor: 0.88,
      slotAccent: 9344412,
      keyHint: "2"
    },
    {
      id: "dime",
      name: "Dime",
      shortLabel: "10\xA2",
      cents: 10,
      textureKey: "coins_sheet",
      frame: 2,
      scaleFactor: 0.72,
      slotAccent: 12042956,
      keyHint: "3"
    },
    {
      id: "quarter",
      name: "Quarter",
      shortLabel: "25\xA2",
      cents: 25,
      textureKey: "coins_sheet",
      frame: 3,
      scaleFactor: 1,
      slotAccent: 14264398,
      keyHint: "4"
    },
    {
      id: "dollar",
      name: "Dollar Bill",
      shortLabel: "$1",
      cents: 100,
      textureKey: "dollar_bill",
      scaleFactor: 1.08,
      slotAccent: 6064734,
      keyHint: "5"
    }
  ];
  var DENOM_BY_ID = {
    penny: DENOMINATIONS[0],
    nickel: DENOMINATIONS[1],
    dime: DENOMINATIONS[2],
    quarter: DENOMINATIONS[3],
    dollar: DENOMINATIONS[4]
  };
  var GOODS_ITEMS = [
    { id: "spice", name: "Spice Pouch", frame: 0, minPrice: 28, maxPrice: 92 },
    { id: "top", name: "Wooden Top", frame: 1, minPrice: 35, maxPrice: 125 },
    { id: "kite", name: "Painted Kite", frame: 2, minPrice: 45, maxPrice: 165 },
    { id: "honey", name: "Honey Jar", frame: 3, minPrice: 55, maxPrice: 185 }
  ];
  var VIP_GOODS_ITEMS = [
    { id: "royal_spice", name: "Royal Saffron Pouch", frame: 0, minPrice: 115, maxPrice: 245 },
    { id: "royal_honey", name: "Golden Reserve Honey", frame: 3, minPrice: 135, maxPrice: 265 }
  ];
  var UPGRADES = [
    {
      id: "banners",
      name: "Display Banners",
      description: "Festive bunting draws bigger tips (+25% tips per level)",
      maxLevel: 3,
      costs: [60, 140, 260],
      iconEmoji: "\u2691"
    },
    {
      id: "tray_polish",
      name: "Brass Tray Polish",
      description: "Gleaming tray delights customers (+15\xA2 flat tip per level)",
      maxLevel: 3,
      costs: [50, 120, 220],
      iconEmoji: "\u2726"
    },
    {
      id: "coin_slots",
      name: "Extra Coin Slots",
      description: "Faster drawer restock (+6s Rush timer per level)",
      maxLevel: 3,
      costs: [75, 160, 280],
      iconEmoji: "\u25EB"
    }
  ];
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    totalServed: 0,
    tipBankCents: 0,
    upgrades: {
      banners: 0,
      tray_polish: 0,
      coin_slots: 0
    }
  };
  var PALETTE = {
    woodDark: 3875347,
    woodMid: 6043425,
    woodWarm: 8277292,
    parchment: 16511711,
    parchmentBorder: 9067062,
    terracotta: 13193013,
    terracottaDark: 9646622,
    saffron: 15313206,
    saffronBright: 16764764,
    teal: 1994611,
    tealDark: 1330770,
    sage: 3964232,
    sageBright: 5415774,
    creamText: "#fff9eb",
    inkText: "#331e12",
    mutedInk: "#6b4730",
    goldText: "#ffd76b"
  };

  // src/storage.ts
  var SAVE_KEY = "bazaar_coin_rush_save_v1";
  var cachedSave = structuredClone(DEFAULT_SAVE);
  async function hydrateSave() {
    try {
      const raw = await loadState(SAVE_KEY, null);
      if (!raw || typeof raw !== "object") {
        cachedSave = structuredClone(DEFAULT_SAVE);
        return cachedSave;
      }
      const up = raw.upgrades && typeof raw.upgrades === "object" ? raw.upgrades : {};
      cachedSave = {
        schemaVersion: 1,
        highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
        totalServed: Number.isFinite(raw.totalServed) ? Math.max(0, Number(raw.totalServed)) : 0,
        tipBankCents: Number.isFinite(raw.tipBankCents) ? Math.max(0, Number(raw.tipBankCents)) : 0,
        upgrades: {
          banners: Number.isFinite(up.banners) ? Math.min(3, Math.max(0, Number(up.banners))) : 0,
          tray_polish: Number.isFinite(up.tray_polish) ? Math.min(3, Math.max(0, Number(up.tray_polish))) : 0,
          coin_slots: Number.isFinite(up.coin_slots) ? Math.min(3, Math.max(0, Number(up.coin_slots))) : 0
        }
      };
    } catch {
      cachedSave = structuredClone(DEFAULT_SAVE);
    }
    return cachedSave;
  }
  function getSave() {
    return cachedSave;
  }
  async function persistSave(next) {
    cachedSave = {
      ...next,
      upgrades: { ...next.upgrades }
    };
    try {
      await saveState(SAVE_KEY, cachedSave);
    } catch {
    }
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor("#3b2213");
      const barW = Math.min(340, width * 0.6);
      const barH = 18;
      const barX = width / 2 - barW / 2;
      const barY = height / 2 + 12;
      const label = this.add.text(width / 2, height / 2 - 22, "Opening the Bazaar...", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "20px",
        color: "#fff4da"
      }).setOrigin(0.5);
      const bg = this.add.graphics();
      bg.fillStyle(2495755, 1).fillRoundedRect(barX, barY, barW, barH, 9);
      bg.lineStyle(2, 15313206, 0.8).strokeRoundedRect(barX, barY, barW, barH, 9);
      const fill = this.add.graphics();
      this.load.on("progress", (p) => {
        fill.clear();
        fill.fillStyle(15313206, 1).fillRoundedRect(barX + 3, barY + 3, Math.max(8, (barW - 6) * p), barH - 6, 6);
      });
      this.load.once("complete", () => {
        label.destroy();
        bg.destroy();
        fill.destroy();
      });
      this.load.image("market_counter", "assets/backgrounds/market_counter.png");
      this.load.image("brass_tray", "assets/sprites/brass_tray.png");
      this.load.image("dollar_bill", "assets/sprites/dollar_bill.png");
      this.load.image("tip_jar", "assets/sprites/tip_jar.png");
      this.load.image("banners_prop", "assets/sprites/banners_prop.png");
      this.load.image("awning_valance", "assets/sprites/awning_valance.png");
      this.load.spritesheet("coins_sheet", "assets/sprites/coins_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("goods_sheet", "assets/sprites/goods_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("customers_sheet", "assets/sprites/customers_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    async create() {
      const fontLoad = document.fonts ? Promise.all([
        document.fonts.load("48px LilitaOne"),
        document.fonts.load("18px VarelaRound"),
        document.fonts.ready
      ]).catch(() => void 0) : Promise.resolve();
      await Promise.all([
        fontLoad,
        hydrateSave(),
        bazaarAudio.preload().catch(() => void 0)
      ]);
      this.scene.start("TitleScene");
    }
  };

  // src/scenes/TitleScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/math.ts
  function emptyTrayCounts() {
    return { penny: 0, nickel: 0, dime: 0, quarter: 0, dollar: 0 };
  }
  function formatCents(cents) {
    const abs = Math.abs(Math.round(cents));
    const sign = cents < 0 ? "-" : "";
    if (abs < 100) {
      return `${sign}${abs}\xA2`;
    }
    const dollars = Math.floor(abs / 100);
    const rem = abs % 100;
    return `${sign}$${dollars}.${rem.toString().padStart(2, "0")}`;
  }
  function formatDollarFull(cents) {
    const abs = Math.abs(Math.round(cents));
    const sign = cents < 0 ? "-" : "";
    const dollars = Math.floor(abs / 100);
    const rem = abs % 100;
    return `${sign}$${dollars}.${rem.toString().padStart(2, "0")}`;
  }
  function totalTrayCents(counts) {
    return counts.penny * 1 + counts.nickel * 5 + counts.dime * 10 + counts.quarter * 25 + counts.dollar * 100;
  }
  function totalTrayCoins(counts) {
    return counts.penny + counts.nickel + counts.dime + counts.quarter + counts.dollar;
  }
  function computeOptimalCoinCount(targetCents, constraint) {
    if (targetCents < 0) return null;
    if (targetCents === 0) {
      if (constraint.type === "min_nickels" && (constraint.limit ?? 0) > 0) {
        return null;
      }
      return 0;
    }
    const allowed = ["penny", "nickel", "dime", "quarter", "dollar"].filter(
      (id) => {
        if (constraint.type === "no_quarters" && id === "quarter") return false;
        if (constraint.type === "no_dimes" && id === "dime") return false;
        return true;
      }
    );
    const values = {
      penny: 1,
      nickel: 5,
      dime: 10,
      quarter: 25,
      dollar: 100
    };
    if (constraint.type === "min_nickels") {
      const minN = constraint.limit ?? 3;
      const rem = targetCents - minN * 5;
      if (rem < 0) return null;
      const sub = computeUnconstrainedMin(rem, allowed, values);
      return sub === null ? null : minN + sub;
    }
    if (constraint.type === "max_dimes") {
      const maxD = constraint.limit ?? 2;
      const withoutDimes = allowed.filter((id) => id !== "dime");
      let best = Infinity;
      for (let d = 0; d <= maxD; d++) {
        const rem = targetCents - d * 10;
        if (rem < 0) break;
        const sub = computeUnconstrainedMin(rem, withoutDimes, values);
        if (sub !== null && d + sub < best) {
          best = d + sub;
        }
      }
      return Number.isFinite(best) ? best : null;
    }
    return computeUnconstrainedMin(targetCents, allowed, values);
  }
  function computeUnconstrainedMin(target, allowed, values) {
    const dp = new Int32Array(target + 1);
    dp.fill(999999);
    dp[0] = 0;
    for (const id of allowed) {
      const v = values[id];
      for (let c = v; c <= target; c++) {
        if (dp[c - v] + 1 < dp[c]) {
          dp[c] = dp[c - v] + 1;
        }
      }
    }
    return dp[target] >= 999999 ? null : dp[target];
  }
  function validateTray(counts, expectedCents, constraint) {
    const total = totalTrayCents(counts);
    const coinCount = totalTrayCoins(counts);
    const optimal = computeOptimalCoinCount(expectedCents, constraint) ?? coinCount;
    if (total < expectedCents) {
      const diff = expectedCents - total;
      return {
        ok: false,
        totalCents: total,
        expectedCents,
        coinCount,
        optimalCoinCount: optimal,
        reason: "short",
        feedbackTitle: `Short by ${formatCents(diff)}!`,
        feedbackDetail: `Tray has ${formatCents(total)}, owed ${formatCents(expectedCents)}. Add ${formatCents(diff)} more.`
      };
    }
    if (total > expectedCents) {
      const diff = total - expectedCents;
      return {
        ok: false,
        totalCents: total,
        expectedCents,
        coinCount,
        optimalCoinCount: optimal,
        reason: "over",
        feedbackTitle: `Overpaid by ${formatCents(diff)}!`,
        feedbackDetail: `Tray has ${formatCents(total)}, owed ${formatCents(expectedCents)}. Remove ${formatCents(diff)}.`
      };
    }
    if (constraint.type === "no_quarters" && counts.quarter > 0) {
      return {
        ok: false,
        totalCents: total,
        expectedCents,
        coinCount,
        optimalCoinCount: optimal,
        reason: "constraint_rule",
        feedbackTitle: "No Quarters Left!",
        feedbackDetail: `Exact ${formatCents(total)}, but quarters are out of stock. Use other coins!`
      };
    }
    if (constraint.type === "no_dimes" && counts.dime > 0) {
      return {
        ok: false,
        totalCents: total,
        expectedCents,
        coinCount,
        optimalCoinCount: optimal,
        reason: "constraint_rule",
        feedbackTitle: "No Dimes Left!",
        feedbackDetail: `Exact ${formatCents(total)}, but dimes are out of stock. Swap them out!`
      };
    }
    if (constraint.type === "max_dimes" && counts.dime > (constraint.limit ?? 2)) {
      const lim = constraint.limit ?? 2;
      return {
        ok: false,
        totalCents: total,
        expectedCents,
        coinCount,
        optimalCoinCount: optimal,
        reason: "constraint_rule",
        feedbackTitle: `Max ${lim} Dimes Allowed!`,
        feedbackDetail: `You used ${counts.dime} dimes. Keep dimes to ${lim} or fewer!`
      };
    }
    if (constraint.type === "min_nickels" && counts.nickel < (constraint.limit ?? 3)) {
      const lim = constraint.limit ?? 3;
      return {
        ok: false,
        totalCents: total,
        expectedCents,
        coinCount,
        optimalCoinCount: optimal,
        reason: "constraint_rule",
        feedbackTitle: `Use At Least ${lim} Nickels!`,
        feedbackDetail: `You used ${counts.nickel} nickels. Customer asked for ${lim}+ nickels!`
      };
    }
    if (constraint.type === "fewest" && coinCount > optimal) {
      return {
        ok: false,
        totalCents: total,
        expectedCents,
        coinCount,
        optimalCoinCount: optimal,
        reason: "constraint_count",
        feedbackTitle: "Use Fewer Coins!",
        feedbackDetail: `Exact ${formatCents(total)}, but used ${coinCount} pieces. Fewest is ${optimal}!`
      };
    }
    const optimalBonus = coinCount === optimal ? "Optimal count!" : "Rule satisfied!";
    return {
      ok: true,
      totalCents: total,
      expectedCents,
      coinCount,
      optimalCoinCount: optimal,
      reason: "exact",
      feedbackTitle: `Exact Change: ${formatCents(total)}!`,
      feedbackDetail: `${optimalBonus} (${coinCount} ${coinCount === 1 ? "piece" : "pieces"})`
    };
  }
  function buildPaymentBreakdown(paidCents) {
    const result = [];
    let rem = paidCents;
    const order = ["dollar", "quarter", "dime", "nickel", "penny"];
    for (const id of order) {
      const val = DENOMINATIONS.find((d) => d.id === id).cents;
      while (rem >= val && result.length < 7) {
        result.push(id);
        rem -= val;
      }
    }
    return result;
  }
  var CUSTOMER_NAMES = [
    "Nadia",
    "Baker Tomas",
    "Royal Envoy",
    "Pip the Bard"
  ];
  function generateOrder(orderNumber, mode, activeEvent, upgrades) {
    const isVip = activeEvent === "vip";
    const isMusician = activeEvent === "musician";
    const pool = isVip ? VIP_GOODS_ITEMS : GOODS_ITEMS;
    const item = pool[Math.floor(Math.random() * pool.length)];
    let customerFrame = Math.random() < 0.5 ? 0 : 1;
    if (isVip) customerFrame = 2;
    else if (isMusician) customerFrame = 3;
    let priceCents;
    let paidCents;
    if (isVip) {
      const steps = [125, 135, 142, 158, 165, 173, 185, 215, 232, 248];
      priceCents = steps[Math.floor(Math.random() * steps.length)];
      paidCents = priceCents < 200 ? 300 : 400;
    } else if (orderNumber <= 2) {
      const easyPrices = [35, 45, 55, 60, 65, 70, 75, 80, 85];
      priceCents = easyPrices[Math.floor(Math.random() * easyPrices.length)];
      paidCents = 100;
    } else if (orderNumber <= 5) {
      priceCents = 25 + Math.floor(Math.random() * 115);
      if (priceCents < 75 && Math.random() < 0.4) {
        paidCents = 100;
      } else if (priceCents < 100) {
        paidCents = Math.random() < 0.7 ? 100 : 125;
      } else {
        paidCents = Math.random() < 0.6 ? 150 : 200;
      }
    } else {
      priceCents = 32 + Math.floor(Math.random() * 155);
      if (priceCents < 100) {
        paidCents = Math.random() < 0.5 ? 100 : 150;
      } else {
        paidCents = Math.random() < 0.55 ? 200 : 250;
      }
    }
    if (paidCents <= priceCents) {
      paidCents = Math.ceil((priceCents + 15) / 50) * 50;
    }
    const changeOwedCents = paidCents - priceCents;
    let constraint = {
      type: "fewest",
      label: "Fewest Coins",
      shortHint: "Use the minimum number of coins/bills"
    };
    if (orderNumber >= 3 && Math.random() < 0.48) {
      const candidates = [];
      if (changeOwedCents >= 25 && changeOwedCents <= 115) {
        candidates.push({
          type: "no_quarters",
          label: "No Quarters Left!",
          shortHint: "Quarter slot empty \u2014 use dimes, nickels & pennies"
        });
      }
      if (changeOwedCents >= 20 && changeOwedCents <= 95) {
        candidates.push({
          type: "no_dimes",
          label: "No Dimes Left!",
          shortHint: "Dime slot empty \u2014 use quarters, nickels & pennies"
        });
      }
      if (changeOwedCents >= 25 && changeOwedCents <= 140) {
        candidates.push({
          type: "max_dimes",
          limit: 1,
          label: "Max 1 Dime",
          shortHint: "Use at most 1 dime in your change"
        });
      }
      if (changeOwedCents >= 20 && changeOwedCents <= 90) {
        candidates.push({
          type: "min_nickels",
          limit: 3,
          label: "Use 3+ Nickels",
          shortHint: "Include at least 3 nickels in the tray"
        });
      }
      if (candidates.length > 0) {
        const picked = candidates[Math.floor(Math.random() * candidates.length)];
        if (computeOptimalCoinCount(changeOwedCents, picked) !== null) {
          constraint = picked;
        }
      }
    }
    const optimalCoinCount = computeOptimalCoinCount(changeOwedCents, constraint) ?? 1;
    const baseTime = mode === "rush" ? Math.max(18, 30 - Math.floor(orderNumber / 3) * 2) : 0;
    const bonusTime = upgrades.coin_slots * 6;
    return {
      orderNumber,
      customerFrame,
      customerName: CUSTOMER_NAMES[customerFrame],
      item,
      priceCents,
      paidCents,
      changeOwedCents,
      paymentBreakdown: buildPaymentBreakdown(paidCents),
      constraint,
      event: activeEvent,
      timeLimitSec: mode === "rush" ? baseTime + bonusTime : 0,
      optimalCoinCount
    };
  }

  // src/scenes/TitleScene.ts
  var TitleScene = class extends import_phaser2.default.Scene {
    bg;
    awning;
    bannerL;
    bannerR;
    tray;
    tipJar;
    demoCoins = [];
    uiRoot;
    muteBtnText;
    starting = false;
    elapsed = 0;
    constructor() {
      super({ key: "TitleScene" });
    }
    init() {
      this.starting = false;
      this.elapsed = 0;
      this.demoCoins = [];
    }
    create() {
      this.bg = this.add.image(0, 0, "market_counter").setOrigin(0.5);
      this.awning = this.add.image(0, 0, "awning_valance").setOrigin(0.5, 0);
      this.bannerL = this.add.image(0, 0, "banners_prop").setOrigin(0.5, 0);
      this.bannerR = this.add.image(0, 0, "banners_prop").setOrigin(0.5, 0);
      this.tray = this.add.image(0, 0, "brass_tray").setOrigin(0.5);
      this.tipJar = this.add.image(0, 0, "tip_jar").setOrigin(0.5);
      const frames = [3, 2, 1, 0];
      for (let i = 0; i < frames.length; i++) {
        const c = this.add.image(0, 0, "coins_sheet", frames[i]).setOrigin(0.5);
        this.demoCoins.push(c);
      }
      this.uiRoot = this.add.container(0, 0).setDepth(20);
      this.buildUi();
      this.layout(this.scale.width, this.scale.height);
      const onResize = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", onResize);
      const onEnter = () => this.launchMode("rush");
      this.input.keyboard?.on("keydown-ENTER", onEnter);
      this.input.keyboard?.on("keydown-SPACE", onEnter);
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        this.input.keyboard?.off("keydown-ENTER", onEnter);
        this.input.keyboard?.off("keydown-SPACE", onEnter);
      });
      this.syncHandle();
    }
    buildUi() {
      this.uiRoot.removeAll(true);
      const save = getSave();
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 460 || w < 700;
      const scrim = this.add.graphics();
      scrim.fillStyle(2758154, 0.36);
      scrim.fillRect(0, 0, w, h);
      this.uiRoot.add(scrim);
      const panelW = Math.min(w - 36, compact ? 540 : 620);
      const panelH = Math.min(h - 32, compact ? 275 : 370);
      const cx = w / 2;
      const cy = h / 2 + (compact ? 10 : 8);
      const card = this.add.graphics();
      card.fillStyle(1772805, 0.5);
      card.fillRoundedRect(cx - panelW / 2 + 6, cy - panelH / 2 + 8, panelW, panelH, 22);
      card.fillStyle(PALETTE.parchment, 0.97);
      card.fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 22);
      card.lineStyle(6, PALETTE.woodMid, 1);
      card.strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 22);
      card.lineStyle(2, PALETTE.saffron, 0.85);
      card.strokeRoundedRect(cx - panelW / 2 + 8, cy - panelH / 2 + 8, panelW - 16, panelH - 16, 16);
      this.uiRoot.add(card);
      const titleSize = compact ? 36 : 52;
      const title = this.add.text(cx, cy - panelH * 0.3, "BAZAAR COIN RUSH", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: `${titleSize}px`,
        color: "#8f2e1b",
        stroke: "#fff7e6",
        strokeThickness: 6
      }).setOrigin(0.5);
      this.uiRoot.add(title);
      const subtitle = this.add.text(
        cx,
        cy - panelH * 0.14,
        "Count customer coins & return exact change on the brass tray!",
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "14px" : "17px",
          color: PALETTE.mutedInk,
          align: "center",
          wordWrap: { width: panelW - 48 }
        }
      ).setOrigin(0.5);
      this.uiRoot.add(subtitle);
      const btnW = Math.min(240, (panelW - 60) / 2);
      const btnH = compact ? 76 : 92;
      const btnY = cy + panelH * 0.11;
      const gap = 18;
      this.createModeButton(
        cx - btnW / 2 - gap / 2,
        btnY,
        btnW,
        btnH,
        "RUSH MODE",
        "Timed \xB7 Combos & Tips",
        PALETTE.terracotta,
        PALETTE.terracottaDark,
        () => this.launchMode("rush"),
        compact
      );
      this.createModeButton(
        cx + btnW / 2 + gap / 2,
        btnY,
        btnW,
        btnH,
        "RELAXED MODE",
        "No Timer \xB7 Practice Pace",
        PALETTE.teal,
        PALETTE.tealDark,
        () => this.launchMode("relaxed"),
        compact
      );
      const isTouch = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
      const hintStr = isTouch ? "Tap or drag coins onto the tray \xB7 Total stays hidden until Submit!" : "Drag or click coins onto the tray \xB7 Keys 1\u20135 & Enter \xB7 Total stays hidden!";
      const footerText = save.highScore > 0 || save.tipBankCents > 0 ? `Best Score: ${save.highScore}   \xB7   Tip Jar: ${formatDollarFull(save.tipBankCents)}` : hintStr;
      const footer = this.add.text(cx, cy + panelH * 0.37, footerText, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "12px" : "14px",
        color: PALETTE.mutedInk,
        align: "center",
        wordWrap: { width: panelW - 40 }
      }).setOrigin(0.5);
      this.uiRoot.add(footer);
      const muteX = w - 38;
      const muteY = 32;
      const muteBg = this.add.graphics();
      muteBg.fillStyle(PALETTE.woodDark, 0.9).fillRoundedRect(muteX - 24, muteY - 22, 48, 44, 12);
      muteBg.lineStyle(2, PALETTE.saffron, 0.9).strokeRoundedRect(muteX - 24, muteY - 22, 48, 44, 12);
      this.uiRoot.add(muteBg);
      this.muteBtnText = this.add.text(muteX, muteY, bazaarAudio.isMuted() ? "\u{1F507}" : "\u{1F50A}", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "20px",
        color: PALETTE.creamText
      }).setOrigin(0.5);
      this.uiRoot.add(this.muteBtnText);
      const muteZone = this.add.zone(muteX, muteY, 52, 48).setInteractive({ useHandCursor: true });
      muteZone.on("pointerdown", () => {
        bazaarAudio.unlockAndStartBgm();
        const muted = bazaarAudio.toggleMute();
        this.muteBtnText.setText(muted ? "\u{1F507}" : "\u{1F50A}");
      });
      this.uiRoot.add(muteZone);
    }
    createModeButton(x, y, w, h, title, sub, fillHex, borderHex, onClick, compact) {
      const container = this.add.container(x, y);
      const g = this.add.graphics();
      const draw = (hover) => {
        g.clear();
        g.fillStyle(2167048, 0.35).fillRoundedRect(-w / 2 + 3, -h / 2 + 5, w, h, 16);
        g.fillStyle(fillHex, hover ? 1 : 0.96).fillRoundedRect(-w / 2, -h / 2, w, h, 16);
        g.lineStyle(3, hover ? PALETTE.saffronBright : borderHex, 1).strokeRoundedRect(
          -w / 2,
          -h / 2,
          w,
          h,
          16
        );
      };
      draw(false);
      const t1 = this.add.text(0, -h * 0.14, title, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "20px" : "24px",
        color: "#fff9eb",
        stroke: "#2c170b",
        strokeThickness: 3
      }).setOrigin(0.5);
      const t2 = this.add.text(0, h * 0.22, sub, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "12px" : "13px",
        color: "#ffefc9"
      }).setOrigin(0.5);
      const hit = this.add.zone(0, 0, w, h).setInteractive({ useHandCursor: true });
      hit.on("pointerover", () => {
        draw(true);
        this.tweens.add({ targets: container, scale: 1.03, duration: 90 });
      });
      hit.on("pointerout", () => {
        draw(false);
        this.tweens.add({ targets: container, scale: 1, duration: 90 });
      });
      hit.on("pointerdown", () => {
        bazaarAudio.unlockAndStartBgm();
        bazaarAudio.playClick();
        onClick();
      });
      container.add([g, t1, t2, hit]);
      this.uiRoot.add(container);
    }
    launchMode(mode) {
      if (this.starting) return;
      this.starting = true;
      bazaarAudio.unlockAndStartBgm();
      this.scene.start("MarketScene", { mode });
    }
    layout(w, h) {
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      const awningScale = Math.max(w / 504, h * 0.18 / 200);
      this.awning.setPosition(w / 2, -16).setScale(awningScale * 1.04, Math.min(0.65, awningScale * 0.55));
      const bScale = Math.min(0.8, w / 1100);
      this.bannerL.setPosition(w * 0.22, Math.max(12, h * 0.04)).setScale(bScale);
      this.bannerR.setPosition(w * 0.78, Math.max(12, h * 0.04)).setScale(bScale);
      const traySize = Math.min(w * 0.34, h * 0.44);
      this.tray.setPosition(w * 0.5, h * 0.58).setScale(traySize / 512).setAlpha(0.95);
      this.tipJar.setPosition(w * 0.14, h * 0.62).setScale(traySize * 0.48 / 256);
      const offsets = [
        [-0.22, -0.14],
        [0.18, -0.16],
        [-0.14, 0.16],
        [0.2, 0.12]
      ];
      this.demoCoins.forEach((c, i) => {
        const [ox, oy] = offsets[i];
        c.setPosition(this.tray.x + ox * traySize, this.tray.y + oy * traySize);
        c.setScale(traySize * 0.24 / 512);
      });
      this.buildUi();
    }
    update(_time, delta) {
      this.elapsed += delta * 1e-3;
      this.bannerL.setRotation(Math.sin(this.elapsed * 1.6) * 0.03);
      this.bannerR.setRotation(Math.cos(this.elapsed * 1.5) * 0.03);
      this.syncHandle();
    }
    syncHandle() {
      const save = getSave();
      window.game = {
        state: {
          screen: "title",
          mode: "rush",
          score: 0,
          lives: 3,
          streak: 0,
          bestStreak: 0,
          customersServed: 0,
          tipBankCents: save.tipBankCents,
          event: "none",
          orderPriceCents: 0,
          orderPaidCents: 0,
          changeOwedCents: 0,
          trayCount: 0,
          trayTotalHidden: true,
          lastSubmittedTotal: null,
          constraintLabel: "",
          shopOpen: false,
          upgrades: { ...save.upgrades },
          player: { x: Math.round(this.scale.width / 2), y: Math.round(this.scale.height / 2) }
        },
        sim: (seconds) => {
          this.elapsed += seconds;
        },
        pause: () => this.scene.pause(),
        resume: () => this.scene.resume(),
        startMode: (mode) => this.launchMode(mode)
      };
    }
  };

  // src/scenes/MarketScene.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var MarketScene = class extends import_phaser3.default.Scene {
    // Run state
    mode = "rush";
    score = 0;
    lives = 3;
    streak = 0;
    bestStreak = 0;
    customersServed = 0;
    waveTarget = 6;
    waveNumber = 1;
    orderIndex = 0;
    tipBankCents = 0;
    runTipsEarned = 0;
    upgrades = { banners: 0, tray_polish: 0, coin_slots: 0 };
    currentOrder;
    activeEvent = "none";
    timeRemaining = 30;
    orderDuration = 30;
    trayPieces = [];
    trayTotalHidden = true;
    lastSubmittedTotal = null;
    awaitingNextCustomer = false;
    shopOpen = false;
    roundOver = false;
    roundWon = false;
    // Layout geometry
    trayX = 640;
    trayY = 400;
    trayRadius = 120;
    coinBaseSize = 66;
    // World & UI references
    bg;
    awning;
    bannerLeft;
    bannerRight;
    rainOverlay;
    rainDrops = [];
    musicNotes = [];
    noteTimer = 0;
    glintTimer = 0;
    // Customer & Order UI
    customerContainer;
    customerPortrait;
    speechBg;
    itemIcon;
    itemTitleText;
    priceText;
    paidLabelText;
    paymentSprites = [];
    constraintBg;
    constraintText;
    timerTrack;
    timerFill;
    timerLabel;
    // Counter centerpiece: Brass tray, Tip Jar, Action buttons
    trayShadow;
    traySprite;
    trayGlow;
    trayTotalPlaque;
    trayTotalBg;
    trayTotalText;
    tipJarContainer;
    tipJarSprite;
    tipAmountText;
    tipShopBadge;
    submitBtn;
    clearBtn;
    // Feedback banner
    feedbackContainer;
    feedbackBg;
    feedbackTitle;
    feedbackDetail;
    // Bottom cash drawer
    drawerFrame;
    drawerSlots = [];
    // Top HUD
    hudContainer;
    hudScoreText;
    hudStreakText;
    hudLivesText;
    hudEventPill;
    hudEventBg;
    hudEventText;
    muteText;
    shopBtnBadge;
    // Modals
    modalContainer;
    // Dragging state
    dragSource = null;
    dragGhost = null;
    dragMoved = false;
    autoSaveUnsub = null;
    constructor() {
      super({ key: "MarketScene" });
    }
    init(data) {
      this.mode = data?.mode ?? "rush";
      const save = getSave();
      this.score = 0;
      this.lives = 3;
      this.streak = 0;
      this.bestStreak = 0;
      this.customersServed = 0;
      this.waveNumber = 1;
      this.orderIndex = 0;
      this.tipBankCents = save.tipBankCents;
      this.runTipsEarned = 0;
      this.upgrades = { ...save.upgrades };
      this.activeEvent = "none";
      this.trayPieces = [];
      this.trayTotalHidden = true;
      this.lastSubmittedTotal = null;
      this.awaitingNextCustomer = false;
      this.shopOpen = false;
      this.roundOver = false;
      this.roundWon = false;
      this.dragSource = null;
      this.dragGhost = null;
      this.dragMoved = false;
      this.rainDrops = [];
      this.musicNotes = [];
      this.drawerSlots = [];
      this.paymentSprites = [];
    }
    create() {
      bazaarAudio.unlockAndStartBgm();
      this.bg = this.add.image(0, 0, "market_counter").setOrigin(0.5).setDepth(0);
      this.rainOverlay = this.add.graphics().setDepth(4);
      this.awning = this.add.image(0, 0, "awning_valance").setOrigin(0.5, 0).setDepth(5);
      this.bannerLeft = this.add.image(0, 0, "banners_prop").setOrigin(0.5, 0).setDepth(6);
      this.bannerRight = this.add.image(0, 0, "banners_prop").setOrigin(0.5, 0).setDepth(6);
      this.trayShadow = this.add.ellipse(0, 0, 220, 200, 1707012, 0.38).setDepth(8);
      this.trayGlow = this.add.graphics().setDepth(9);
      this.traySprite = this.add.image(0, 0, "brass_tray").setOrigin(0.5).setDepth(10);
      this.trayTotalPlaque = this.add.container(0, 0).setDepth(26);
      this.trayTotalBg = this.add.graphics();
      this.trayTotalText = this.add.text(0, 0, "Tray Total: ???", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#fff6df"
      }).setOrigin(0.5);
      this.trayTotalPlaque.add([this.trayTotalBg, this.trayTotalText]);
      this.tipJarContainer = this.add.container(0, 0).setDepth(15);
      this.tipJarSprite = this.add.image(0, 0, "tip_jar").setOrigin(0.5);
      this.tipAmountText = this.add.text(0, 44, "$0.00", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#ffd76b",
        stroke: "#2e180c",
        strokeThickness: 4
      }).setOrigin(0.5);
      this.tipShopBadge = this.add.text(0, 64, "TIP JAR \xB7 SHOP", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12px",
        color: "#fff5e0",
        backgroundColor: "#5c3721",
        padding: { x: 6, y: 2 }
      }).setOrigin(0.5);
      const tipHit = this.add.zone(0, 10, 120, 140).setInteractive({ useHandCursor: true });
      tipHit.on("pointerdown", () => {
        if (this.roundOver) return;
        bazaarAudio.playClick();
        this.toggleShop(true);
      });
      this.tipJarContainer.add([this.tipJarSprite, this.tipAmountText, this.tipShopBadge, tipHit]);
      this.customerContainer = this.add.container(0, 0).setDepth(12);
      this.customerPortrait = this.add.image(0, 0, "customers_sheet", 0).setOrigin(0.5);
      this.speechBg = this.add.graphics();
      this.itemIcon = this.add.image(0, 0, "goods_sheet", 0).setOrigin(0.5);
      this.itemTitleText = this.add.text(0, 0, "Spice Pouch", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "22px",
        color: PALETTE.inkText
      }).setOrigin(0, 0.5);
      this.priceText = this.add.text(0, 0, "Price: 65\xA2", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#a8341c"
      }).setOrigin(0, 0.5);
      this.paidLabelText = this.add.text(0, 0, "Paid: $1.00", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#1e6f73"
      }).setOrigin(0, 0.5);
      this.constraintBg = this.add.graphics();
      this.constraintText = this.add.text(0, 0, "Fewest Coins", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#fff9eb"
      }).setOrigin(0.5);
      this.timerTrack = this.add.graphics();
      this.timerFill = this.add.graphics();
      this.timerLabel = this.add.text(0, 0, "30s", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12px",
        color: "#fff9eb"
      }).setOrigin(0.5);
      this.customerContainer.add([
        this.customerPortrait,
        this.speechBg,
        this.itemIcon,
        this.itemTitleText,
        this.priceText,
        this.paidLabelText,
        this.constraintBg,
        this.constraintText,
        this.timerTrack,
        this.timerFill,
        this.timerLabel
      ]);
      this.submitBtn = this.createActionButton(
        "SUBMIT\nCHANGE",
        PALETTE.sage,
        2511919,
        () => this.submitTray()
      );
      this.clearBtn = this.createActionButton(
        "CLEAR\nTRAY",
        PALETTE.terracotta,
        PALETTE.terracottaDark,
        () => {
          bazaarAudio.playClick();
          this.clearTray();
        }
      );
      this.drawerFrame = this.add.graphics().setDepth(14);
      this.buildDrawerSlots();
      this.feedbackContainer = this.add.container(0, 0).setDepth(35).setAlpha(0);
      this.feedbackBg = this.add.graphics();
      this.feedbackTitle = this.add.text(0, -11, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#fff9eb"
      }).setOrigin(0.5);
      this.feedbackDetail = this.add.text(0, 12, "", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: "#fff3d6"
      }).setOrigin(0.5);
      this.feedbackContainer.add([this.feedbackBg, this.feedbackTitle, this.feedbackDetail]);
      this.hudContainer = this.add.container(0, 0).setDepth(40);
      this.buildTopHud();
      this.modalContainer = this.add.container(0, 0).setDepth(60).setVisible(false);
      this.setupGlobalInput();
      this.initRainDrops();
      this.layout(this.scale.width, this.scale.height);
      this.spawnNextCustomer();
      const onResize = (size) => {
        this.layout(size.width, size.height);
        if (this.shopOpen) this.renderShopModal();
        if (this.roundOver) this.renderSummaryModal();
      };
      this.scale.on("resize", onResize);
      this.autoSaveUnsub = registerAutoSave(
        () => ({
          bazaar_coin_rush_save_v1: {
            schemaVersion: 1,
            highScore: Math.max(getSave().highScore, this.score),
            totalServed: getSave().totalServed + this.customersServed,
            tipBankCents: this.tipBankCents,
            upgrades: { ...this.upgrades }
          }
        }),
        { intervalMs: 12e3 }
      );
      this.events.once("shutdown", () => {
        this.scale.off("resize", onResize);
        bazaarAudio.setRain(false);
        this.autoSaveUnsub?.();
        this.autoSaveUnsub = null;
        this.clearKeyboardListeners();
      });
      this.syncHandle();
    }
    createActionButton(label, fillHex, borderHex, onClick) {
      const c = this.add.container(0, 0).setDepth(22);
      const bg = this.add.graphics();
      const txt = this.add.text(0, 0, label, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "19px",
        color: "#fff9eb",
        align: "center",
        stroke: "#26140a",
        strokeThickness: 3
      }).setOrigin(0.5);
      const hit = this.add.zone(0, 0, 140, 62).setInteractive({ useHandCursor: true });
      const draw = (w, h, hover) => {
        bg.clear();
        bg.fillStyle(2035463, 0.38).fillRoundedRect(-w / 2 + 3, -h / 2 + 4, w, h, 14);
        bg.fillStyle(fillHex, 1).fillRoundedRect(-w / 2, -h / 2, w, h, 14);
        bg.lineStyle(3, hover ? PALETTE.saffronBright : borderHex, 1).strokeRoundedRect(
          -w / 2,
          -h / 2,
          w,
          h,
          14
        );
        hit.setSize(w, h);
      };
      c.setData("drawFn", draw);
      c.setData("textObj", txt);
      c.setData("size", { w: 148, h: 64 });
      draw(148, 64, false);
      hit.on("pointerover", () => {
        const sz = c.getData("size");
        draw(sz.w, sz.h, true);
        this.tweens.add({ targets: c, scale: 1.04, duration: 80 });
      });
      hit.on("pointerout", () => {
        const sz = c.getData("size");
        draw(sz.w, sz.h, false);
        this.tweens.add({ targets: c, scale: 1, duration: 80 });
      });
      hit.on("pointerdown", () => {
        if (this.shopOpen || this.roundOver) return;
        bazaarAudio.unlockAndStartBgm();
        this.tweens.add({ targets: c, scale: 0.95, duration: 60, yoyo: true });
        onClick();
      });
      c.add([bg, txt, hit]);
      return c;
    }
    buildDrawerSlots() {
      const isTouch = window.matchMedia?.("(pointer: coarse)")?.matches ?? false;
      for (const def of DENOMINATIONS) {
        const container = this.add.container(0, 0).setDepth(18);
        const bg = this.add.graphics();
        const icon = this.add.image(0, -10, def.textureKey, def.frame).setOrigin(0.5);
        const label = this.add.text(0, 32, isTouch ? def.shortLabel : `${def.shortLabel} [${def.keyHint}]`, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "16px",
          color: "#fff6df",
          stroke: "#29150a",
          strokeThickness: 3
        }).setOrigin(0.5);
        const outBadge = this.add.container(0, -8).setVisible(false);
        const outG = this.add.graphics();
        outG.fillStyle(PALETTE.terracotta, 0.95).fillRoundedRect(-36, -13, 72, 26, 7);
        outG.lineStyle(2, 16774624, 0.9).strokeRoundedRect(-36, -13, 72, 26, 7);
        const outT = this.add.text(0, 0, "OUT", {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "15px",
          color: "#fff9eb"
        }).setOrigin(0.5);
        outBadge.add([outG, outT]);
        const hitZone = this.add.zone(0, 0, 110, 92).setInteractive({ useHandCursor: true });
        hitZone.on("pointerdown", (pointer) => {
          if (this.shopOpen || this.roundOver || this.awaitingNextCustomer) return;
          bazaarAudio.unlockAndStartBgm();
          if (this.isDenominationBanned(def.id)) {
            bazaarAudio.playMismatch();
            this.tweens.add({
              targets: container,
              x: container.x + 6,
              duration: 45,
              yoyo: true,
              repeat: 2
            });
            this.showFeedback(
              this.currentOrder.constraint.label,
              this.currentOrder.constraint.shortHint,
              false
            );
            return;
          }
          this.beginDrawerDrag(def.id, pointer.x, pointer.y);
        });
        container.add([bg, icon, label, outBadge, hitZone]);
        this.drawerSlots.push({
          id: def.id,
          container,
          bg,
          icon,
          label,
          outBadge,
          hitZone
        });
      }
    }
    buildTopHud() {
      this.hudContainer.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 450 || w < 740;
      const hudH = compact ? 42 : 50;
      const bar = this.add.graphics();
      bar.fillStyle(PALETTE.woodDark, 0.92).fillRect(0, 0, w, hudH);
      bar.lineStyle(2, PALETTE.saffron, 0.7).lineBetween(0, hudH, w, hudH);
      this.hudContainer.add(bar);
      const leftStart = Math.max(56, w * 0.055);
      const cy = hudH / 2;
      const fSize = compact ? "14px" : "17px";
      this.hudScoreText = this.add.text(leftStart, cy, `Score: ${this.score}`, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: fSize,
        color: "#ffd76b"
      }).setOrigin(0, 0.5);
      this.hudContainer.add(this.hudScoreText);
      this.hudStreakText = this.add.text(leftStart + (compact ? 112 : 148), cy, `Streak: ${this.streak}`, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: compact ? "13px" : "15px",
        color: "#fff5dc"
      }).setOrigin(0, 0.5);
      this.hudContainer.add(this.hudStreakText);
      this.hudLivesText = this.add.text(
        leftStart + (compact ? 202 : 258),
        cy,
        this.mode === "rush" ? "\u2665".repeat(Math.max(0, this.lives)) : "Relaxed",
        {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: fSize,
          color: this.mode === "rush" ? "#ff7d66" : "#7ee0d6"
        }
      ).setOrigin(0, 0.5);
      this.hudContainer.add(this.hudLivesText);
      this.hudEventPill = this.add.container(w * 0.54, cy).setVisible(false);
      this.hudEventBg = this.add.graphics();
      this.hudEventText = this.add.text(0, 0, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "13px" : "15px",
        color: "#fff9eb"
      }).setOrigin(0.5);
      this.hudEventPill.add([this.hudEventBg, this.hudEventText]);
      this.hudContainer.add(this.hudEventPill);
      const btnY = cy;
      const menuX = w - 34;
      const muteX = menuX - 50;
      const shopX = muteX - (compact ? 72 : 84);
      const shopW = compact ? 74 : 88;
      const shopH = compact ? 32 : 36;
      const shopBg = this.add.graphics();
      shopBg.fillStyle(PALETTE.saffron, 1).fillRoundedRect(shopX - shopW / 2, btnY - shopH / 2, shopW, shopH, 10);
      shopBg.lineStyle(2, 6043425, 1).strokeRoundedRect(shopX - shopW / 2, btnY - shopH / 2, shopW, shopH, 10);
      const shopLbl = this.add.text(shopX, btnY, "SHOP", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "14px" : "16px",
        color: "#3b2213"
      }).setOrigin(0.5);
      this.shopBtnBadge = this.add.circle(shopX + shopW / 2 - 4, btnY - shopH / 2 + 4, 6, 13193013).setVisible(false);
      const shopHit = this.add.zone(shopX, btnY, Math.max(shopW, 44), 44).setInteractive({ useHandCursor: true });
      shopHit.on("pointerdown", () => {
        if (this.roundOver) return;
        bazaarAudio.playClick();
        this.toggleShop(!this.shopOpen);
      });
      this.hudContainer.add([shopBg, shopLbl, this.shopBtnBadge, shopHit]);
      const muteBg = this.add.graphics();
      muteBg.fillStyle(PALETTE.woodMid, 1).fillRoundedRect(muteX - 20, btnY - 17, 40, 34, 9);
      muteBg.lineStyle(1.5, PALETTE.saffron, 0.8).strokeRoundedRect(muteX - 20, btnY - 17, 40, 34, 9);
      this.muteText = this.add.text(muteX, btnY, bazaarAudio.isMuted() ? "\u{1F507}" : "\u{1F50A}", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "17px",
        color: "#fff9eb"
      }).setOrigin(0.5);
      const muteHit = this.add.zone(muteX, btnY, 44, 44).setInteractive({ useHandCursor: true });
      muteHit.on("pointerdown", () => {
        bazaarAudio.unlockAndStartBgm();
        const m = bazaarAudio.toggleMute();
        this.muteText.setText(m ? "\u{1F507}" : "\u{1F50A}");
      });
      this.hudContainer.add([muteBg, this.muteText, muteHit]);
      const menuBg = this.add.graphics();
      menuBg.fillStyle(PALETTE.woodMid, 1).fillRoundedRect(menuX - 20, btnY - 17, 40, 34, 9);
      menuBg.lineStyle(1.5, PALETTE.saffron, 0.8).strokeRoundedRect(menuX - 20, btnY - 17, 40, 34, 9);
      const menuLbl = this.add.text(menuX, btnY, "\u2302", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#fff9eb"
      }).setOrigin(0.5);
      const menuHit = this.add.zone(menuX, btnY, 44, 44).setInteractive({ useHandCursor: true });
      menuHit.on("pointerdown", () => {
        bazaarAudio.playClick();
        bazaarAudio.setRain(false);
        this.scene.start("TitleScene");
      });
      this.hudContainer.add([menuBg, menuLbl, menuHit]);
      this.refreshHud();
    }
    setupGlobalInput() {
      this.input.on("pointermove", (pointer) => {
        if (!this.dragSource || !this.dragGhost) return;
        const dx = pointer.x - this.dragSource.startX;
        const dy = pointer.y - this.dragSource.startY;
        if (Math.hypot(dx, dy) > 10) {
          this.dragMoved = true;
        }
        this.dragGhost.setPosition(pointer.x, pointer.y);
        const overTray = import_phaser3.default.Math.Distance.Between(pointer.x, pointer.y, this.trayX, this.trayY) <= this.trayRadius * 1.25;
        this.drawTrayGlow(overTray);
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.dragSource) return;
        const src = this.dragSource;
        this.dragSource = null;
        this.drawTrayGlow(false);
        if (this.dragGhost) {
          this.dragGhost.destroy();
          this.dragGhost = null;
        }
        if (src.kind === "drawer") {
          const distToTray = import_phaser3.default.Math.Distance.Between(pointer.x, pointer.y, this.trayX, this.trayY);
          if (!this.dragMoved) {
            this.addPieceToTray(src.id);
          } else if (distToTray <= this.trayRadius * 1.35) {
            const relX = import_phaser3.default.Math.Clamp((pointer.x - this.trayX) / (this.trayRadius * 0.72), -0.82, 0.82);
            const relY = import_phaser3.default.Math.Clamp((pointer.y - this.trayY) / (this.trayRadius * 0.72), -0.82, 0.82);
            this.addPieceToTray(src.id, relX, relY);
          } else {
            bazaarAudio.playClick();
          }
        } else if (src.kind === "tray") {
          const distToTray = import_phaser3.default.Math.Distance.Between(pointer.x, pointer.y, this.trayX, this.trayY);
          if (!this.dragMoved || distToTray > this.trayRadius * 1.15) {
            this.removePieceFromTray(src.piece);
          } else {
            const relX = import_phaser3.default.Math.Clamp((pointer.x - this.trayX) / (this.trayRadius * 0.72), -0.82, 0.82);
            const relY = import_phaser3.default.Math.Clamp((pointer.y - this.trayY) / (this.trayRadius * 0.72), -0.82, 0.82);
            src.piece.relX = relX;
            src.piece.relY = relY;
            src.piece.sprite.setVisible(true);
            src.piece.shadow.setVisible(true);
            this.positionTrayPiece(src.piece);
            bazaarAudio.playTrayTap();
          }
        }
      });
      const kb = this.input.keyboard;
      if (!kb) return;
      kb.on("keydown-ONE", () => this.handleKeyDenom("penny"));
      kb.on("keydown-TWO", () => this.handleKeyDenom("nickel"));
      kb.on("keydown-THREE", () => this.handleKeyDenom("dime"));
      kb.on("keydown-FOUR", () => this.handleKeyDenom("quarter"));
      kb.on("keydown-FIVE", () => this.handleKeyDenom("dollar"));
      kb.on("keydown-ENTER", () => {
        if (!this.shopOpen && !this.roundOver) this.submitTray();
      });
      kb.on("keydown-SPACE", () => {
        if (!this.shopOpen && !this.roundOver) this.submitTray();
      });
      kb.on("keydown-BACKSPACE", () => {
        if (!this.shopOpen && !this.roundOver) this.clearTray();
      });
      kb.on("keydown-C", () => {
        if (!this.shopOpen && !this.roundOver) this.clearTray();
      });
      kb.on("keydown-M", () => {
        const m = bazaarAudio.toggleMute();
        this.muteText?.setText(m ? "\u{1F507}" : "\u{1F50A}");
      });
      kb.on("keydown-U", () => {
        if (!this.roundOver) this.toggleShop(!this.shopOpen);
      });
    }
    clearKeyboardListeners() {
      const kb = this.input.keyboard;
      if (!kb) return;
      ["ONE", "TWO", "THREE", "FOUR", "FIVE", "ENTER", "SPACE", "BACKSPACE", "C", "M", "U"].forEach(
        (k) => kb.off(`keydown-${k}`)
      );
    }
    handleKeyDenom(id) {
      if (this.shopOpen || this.roundOver || this.awaitingNextCustomer) return;
      bazaarAudio.unlockAndStartBgm();
      if (this.isDenominationBanned(id)) {
        bazaarAudio.playMismatch();
        this.showFeedback(this.currentOrder.constraint.label, this.currentOrder.constraint.shortHint, false);
        return;
      }
      this.addPieceToTray(id);
    }
    beginDrawerDrag(id, x, y) {
      const def = DENOM_BY_ID[id];
      this.dragSource = { kind: "drawer", id, startX: x, startY: y };
      this.dragMoved = false;
      this.dragGhost?.destroy();
      this.dragGhost = this.add.image(x, y, def.textureKey, def.frame).setDepth(55).setAlpha(0.92);
      this.scaleDenomSprite(this.dragGhost, id, 1.15);
      if (id === "dollar") bazaarAudio.playBill();
      else bazaarAudio.playCoin();
    }
    beginTrayDrag(piece, x, y) {
      const def = DENOM_BY_ID[piece.id];
      this.dragSource = { kind: "tray", piece, startX: x, startY: y };
      this.dragMoved = false;
      piece.sprite.setVisible(false);
      piece.shadow.setVisible(false);
      this.dragGhost?.destroy();
      this.dragGhost = this.add.image(x, y, def.textureKey, def.frame).setDepth(55).setAlpha(0.92);
      this.scaleDenomSprite(this.dragGhost, piece.id, 1.15);
      if (piece.id === "dollar") bazaarAudio.playBill();
      else bazaarAudio.playCoin();
    }
    scaleDenomSprite(sprite, id, mult = 1) {
      const def = DENOM_BY_ID[id];
      if (id === "dollar") {
        const targetW = this.coinBaseSize * 1.65 * mult;
        sprite.setScale(targetW / 370);
      } else {
        const targetD = this.coinBaseSize * def.scaleFactor * mult;
        sprite.setScale(targetD / 256);
      }
    }
    addPieceToTray(id, relX, relY) {
      if (this.trayPieces.length >= 24) return;
      if (this.isDenominationBanned(id)) return;
      this.trayTotalHidden = true;
      let rx = relX;
      let ry = relY;
      if (rx === void 0 || ry === void 0) {
        const idx = this.trayPieces.length;
        const angle = idx * 2.39996;
        const r = Math.min(0.75, 0.18 + Math.sqrt(idx) * 0.19);
        rx = Math.cos(angle) * r;
        ry = Math.sin(angle) * r;
      }
      const def = DENOM_BY_ID[id];
      const shadow = this.add.ellipse(0, 0, this.coinBaseSize * 0.72, this.coinBaseSize * 0.52, 2363910, 0.35).setDepth(19);
      const sprite = this.add.image(0, 0, def.textureKey, def.frame).setOrigin(0.5).setDepth(20 + this.trayPieces.length * 0.05).setRotation((Math.random() - 0.5) * (id === "dollar" ? 0.16 : 0.45));
      this.scaleDenomSprite(sprite, id, 1);
      const piece = { id, sprite, shadow, relX: rx, relY: ry };
      this.positionTrayPiece(piece);
      sprite.setInteractive({ useHandCursor: true });
      sprite.on("pointerdown", (pointer) => {
        if (this.shopOpen || this.roundOver || this.awaitingNextCustomer) return;
        this.beginTrayDrag(piece, pointer.x, pointer.y);
      });
      const finalScale = sprite.scale;
      sprite.setScale(finalScale * 1.28);
      this.tweens.add({
        targets: sprite,
        scale: finalScale,
        duration: 140,
        ease: "Back.Out"
      });
      this.trayPieces.push(piece);
      this.updateTrayTotalPlaque(null, null);
      if (id === "dollar") bazaarAudio.playBill();
      else bazaarAudio.playTrayTap();
      navigator.vibrate?.(10);
      this.syncHandle();
    }
    removePieceFromTray(piece) {
      const idx = this.trayPieces.indexOf(piece);
      if (idx === -1) return;
      this.trayPieces.splice(idx, 1);
      piece.sprite.destroy();
      piece.shadow.destroy();
      this.trayTotalHidden = true;
      this.updateTrayTotalPlaque(null, null);
      bazaarAudio.playCoin();
      this.syncHandle();
    }
    clearTray() {
      for (const p of this.trayPieces) {
        p.sprite.destroy();
        p.shadow.destroy();
      }
      this.trayPieces = [];
      this.trayTotalHidden = true;
      this.lastSubmittedTotal = null;
      this.updateTrayTotalPlaque(null, null);
      this.syncHandle();
    }
    positionTrayPiece(piece) {
      const px = this.trayX + piece.relX * this.trayRadius * 0.68;
      const py = this.trayY + piece.relY * this.trayRadius * 0.64;
      piece.sprite.setPosition(px, py);
      piece.shadow.setPosition(px + 3, py + 5);
      this.scaleDenomSprite(piece.sprite, piece.id, 1);
      const sw = piece.id === "dollar" ? this.coinBaseSize * 1.35 : this.coinBaseSize * DENOM_BY_ID[piece.id].scaleFactor * 0.85;
      const sh = piece.id === "dollar" ? this.coinBaseSize * 0.72 : sw * 0.82;
      piece.shadow.setSize(sw, sh);
    }
    getTrayCounts() {
      const counts = emptyTrayCounts();
      for (const p of this.trayPieces) {
        counts[p.id]++;
      }
      return counts;
    }
    isDenominationBanned(id) {
      if (!this.currentOrder) return false;
      if (this.currentOrder.constraint.type === "no_quarters" && id === "quarter") return true;
      if (this.currentOrder.constraint.type === "no_dimes" && id === "dime") return true;
      return false;
    }
    submitTray() {
      if (this.awaitingNextCustomer || this.roundOver || this.shopOpen || !this.currentOrder) {
        return null;
      }
      const counts = this.getTrayCounts();
      const res = validateTray(counts, this.currentOrder.changeOwedCents, this.currentOrder.constraint);
      this.trayTotalHidden = false;
      this.lastSubmittedTotal = res.totalCents;
      this.updateTrayTotalPlaque(res.totalCents, res.ok);
      if (res.ok) {
        this.handleCorrectSubmission(res);
      } else {
        this.handleWrongSubmission(res);
      }
      this.syncHandle();
      return res;
    }
    handleCorrectSubmission(res) {
      this.awaitingNextCustomer = true;
      this.streak += 1;
      this.bestStreak = Math.max(this.bestStreak, this.streak);
      this.customersServed += 1;
      const speedRatio = this.mode === "rush" && this.orderDuration > 0 ? Math.max(0, this.timeRemaining / this.orderDuration) : 0.65;
      const basePoints = 100 + this.streak * 25 + Math.round(speedRatio * 60);
      const eventMult = this.activeEvent === "vip" ? 2 : this.activeEvent === "musician" ? 1.5 : 1;
      const earnedPoints = Math.round(basePoints * eventMult);
      this.score += earnedPoints;
      let tipCents = 15 + Math.round(speedRatio * 20) + Math.min(25, this.streak * 5);
      tipCents += this.upgrades.tray_polish * 15;
      if (this.activeEvent === "rain") tipCents += 10;
      if (this.activeEvent === "vip") tipCents *= 2;
      if (this.activeEvent === "musician") tipCents = Math.round(tipCents * 1.5);
      tipCents = Math.round(tipCents * (1 + this.upgrades.banners * 0.25));
      this.tipBankCents += tipCents;
      this.runTipsEarned += tipCents;
      bazaarAudio.playDing();
      this.time.delayedCall(200, () => bazaarAudio.playTip());
      navigator.vibrate?.([15, 30, 15]);
      this.spawnFloatingPopup(this.trayX, this.trayY - 20, `+${earnedPoints} pts`, "#fff9eb");
      this.spawnFloatingPopup(
        this.tipJarContainer.x,
        this.tipJarContainer.y - 36,
        `+${formatCents(tipCents)} Tip!`,
        "#ffd76b"
      );
      this.tweens.add({
        targets: this.tipJarSprite,
        scale: this.tipJarSprite.scale * 1.18,
        duration: 140,
        yoyo: true
      });
      this.showFeedback(res.feedbackTitle, `${res.feedbackDetail} \xB7 +${formatCents(tipCents)} Tip!`, true);
      this.refreshHud();
      this.saveProgressCheckpoint();
      this.time.delayedCall(1250, () => {
        if (!this.scene.isActive()) return;
        if (this.mode === "rush" && this.customersServed >= this.waveTarget * this.waveNumber) {
          this.finishRound(true);
        } else {
          this.spawnNextCustomer();
        }
      });
    }
    handleWrongSubmission(res) {
      bazaarAudio.playMismatch();
      this.streak = 0;
      if (this.mode === "rush") {
        this.lives = Math.max(0, this.lives - 1);
      }
      this.refreshHud();
      this.tweens.add({
        targets: this.traySprite,
        x: this.trayX + 8,
        duration: 50,
        yoyo: true,
        repeat: 3,
        onComplete: () => this.traySprite.setX(this.trayX)
      });
      this.showFeedback(res.feedbackTitle, res.feedbackDetail, false);
      if (this.mode === "rush" && this.lives <= 0) {
        this.time.delayedCall(900, () => {
          if (this.scene.isActive()) this.finishRound(false);
        });
      }
    }
    spawnNextCustomer(forcedEvent) {
      this.awaitingNextCustomer = false;
      this.tweens.killTweensOf(this.feedbackContainer);
      this.feedbackContainer.setAlpha(0);
      this.clearTray();
      this.orderIndex += 1;
      if (forcedEvent !== void 0) {
        this.activeEvent = forcedEvent;
      } else if (this.orderIndex % 3 === 0) {
        const cycle = ["rain", "vip", "musician"];
        this.activeEvent = cycle[(Math.floor(this.orderIndex / 3) - 1) % cycle.length];
      } else {
        this.activeEvent = "none";
      }
      bazaarAudio.setRain(this.activeEvent === "rain");
      if (this.activeEvent === "vip" || this.activeEvent === "musician") {
        bazaarAudio.playFanfare();
      }
      this.currentOrder = generateOrder(this.orderIndex, this.mode, this.activeEvent, this.upgrades);
      this.orderDuration = this.currentOrder.timeLimitSec;
      this.timeRemaining = this.orderDuration;
      this.renderCustomerOrder();
      this.refreshDrawerRestrictions();
      this.refreshHud();
      const targetY = this.customerContainer.y;
      this.customerContainer.setAlpha(0).setY(targetY - 18);
      this.tweens.add({
        targets: this.customerContainer,
        y: targetY,
        alpha: 1,
        duration: 280,
        ease: "Cubic.Out"
      });
      this.syncHandle();
    }
    triggerEvent(ev) {
      if (this.roundOver) return;
      this.spawnNextCustomer(ev);
    }
    renderCustomerOrder() {
      if (!this.currentOrder) return;
      const ord = this.currentOrder;
      this.customerPortrait.setFrame(ord.customerFrame);
      this.itemIcon.setFrame(ord.item.frame);
      this.itemTitleText.setText(`${ord.customerName}: ${ord.item.name}`);
      this.priceText.setText(`Price: ${formatCents(ord.priceCents)}`);
      this.paidLabelText.setText(`Paid: ${formatDollarFull(ord.paidCents)}`);
      this.constraintText.setText(ord.constraint.label);
      for (const s of this.paymentSprites) s.destroy();
      this.paymentSprites = [];
      for (const id of ord.paymentBreakdown) {
        const def = DENOM_BY_ID[id];
        const sp = this.add.image(0, 0, def.textureKey, def.frame).setOrigin(0.5);
        this.customerContainer.add(sp);
        this.paymentSprites.push(sp);
      }
      this.layoutCustomerBubble(this.scale.width, this.scale.height);
      this.updateTimerBar();
    }
    refreshDrawerRestrictions() {
      for (const slot of this.drawerSlots) {
        const banned = this.isDenominationBanned(slot.id);
        slot.outBadge.setVisible(banned);
        slot.icon.setAlpha(banned ? 0.35 : 1);
      }
    }
    updateTrayTotalPlaque(revealedCents, ok) {
      const text = revealedCents === null ? `Tray Total: ???  (${this.trayPieces.length})` : `Tray Total: ${formatCents(revealedCents)} ${ok ? "\u2713" : "\u2717"}`;
      this.trayTotalText.setText(text);
      const padX = 18;
      const pw = Math.max(156, this.trayTotalText.width + padX * 2);
      const ph = 32;
      this.trayTotalBg.clear();
      const fill = ok === null ? PALETTE.woodDark : ok ? PALETTE.sage : PALETTE.terracotta;
      this.trayTotalBg.fillStyle(fill, 0.96).fillRoundedRect(-pw / 2, -ph / 2, pw, ph, 11);
      this.trayTotalBg.lineStyle(2, PALETTE.saffron, 0.9).strokeRoundedRect(-pw / 2, -ph / 2, pw, ph, 11);
    }
    drawTrayGlow(active) {
      this.trayGlow.clear();
      if (active) {
        this.trayGlow.lineStyle(6, PALETTE.saffronBright, 0.85);
        this.trayGlow.strokeCircle(this.trayX, this.trayY, this.trayRadius + 5);
      } else if (this.upgrades.tray_polish > 0) {
        this.trayGlow.lineStyle(3, PALETTE.saffron, 0.35 + this.upgrades.tray_polish * 0.14);
        this.trayGlow.strokeCircle(this.trayX, this.trayY, this.trayRadius + 2);
      }
    }
    showFeedback(title, detail, ok) {
      this.feedbackTitle.setText(title);
      this.feedbackDetail.setText(detail);
      const bw = Math.min(this.scale.width - 40, Math.max(this.feedbackTitle.width, this.feedbackDetail.width) + 44);
      const bh = 58;
      this.feedbackBg.clear();
      this.feedbackBg.fillStyle(1969670, 0.4).fillRoundedRect(-bw / 2 + 3, -bh / 2 + 4, bw, bh, 14);
      this.feedbackBg.fillStyle(ok ? PALETTE.sage : PALETTE.terracotta, 0.97).fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
      this.feedbackBg.lineStyle(2.5, PALETTE.saffronBright, 0.95).strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 14);
      this.tweens.killTweensOf(this.feedbackContainer);
      this.feedbackContainer.setAlpha(1).setScale(0.92);
      this.tweens.add({
        targets: this.feedbackContainer,
        scale: 1,
        duration: 140,
        ease: "Back.Out"
      });
      this.tweens.add({
        targets: this.feedbackContainer,
        alpha: 0,
        delay: ok ? 1050 : 2100,
        duration: 280
      });
    }
    spawnFloatingPopup(x, y, text, color) {
      const t = this.add.text(x, y, text, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "22px",
        color,
        stroke: "#2a1509",
        strokeThickness: 4
      }).setOrigin(0.5).setDepth(50);
      this.tweens.add({
        targets: t,
        y: y - 54,
        alpha: 0,
        duration: 950,
        ease: "Cubic.Out",
        onComplete: () => t.destroy()
      });
    }
    refreshHud() {
      this.hudScoreText?.setText(`Score: ${this.score}`);
      this.hudStreakText?.setText(`Streak: ${this.streak}`);
      if (this.mode === "rush") {
        this.hudLivesText?.setText("\u2665".repeat(Math.max(0, this.lives)) || "\u2661");
      } else {
        this.hudLivesText?.setText("Relaxed");
      }
      this.tipAmountText?.setText(formatDollarFull(this.tipBankCents));
      const hasBanners = this.upgrades.banners > 0;
      this.bannerLeft?.setVisible(hasBanners);
      this.bannerRight?.setVisible(hasBanners);
      if (this.activeEvent === "none") {
        this.hudEventPill?.setVisible(false);
      } else {
        const map = {
          rain: { label: "\u2614 Sudden Rain (+10\xA2 Tip)", color: 2909824 },
          vip: { label: "\u{1F451} Royal VIP (2\xD7 Tips!)", color: 10234948 },
          musician: { label: "\u{1F3B5} Street Musician (1.5\xD7 Tips!)", color: 12087068 }
        };
        const cfg = map[this.activeEvent];
        this.hudEventText.setText(cfg.label);
        const pw = this.hudEventText.width + 24;
        this.hudEventBg.clear();
        this.hudEventBg.fillStyle(cfg.color, 1).fillRoundedRect(-pw / 2, -14, pw, 28, 14);
        this.hudEventBg.lineStyle(1.5, PALETTE.saffronBright, 0.9).strokeRoundedRect(-pw / 2, -14, pw, 28, 14);
        this.hudEventPill.setVisible(true);
      }
      const canAfford = UPGRADES.some((u) => {
        const lv = this.upgrades[u.id];
        return lv < u.maxLevel && this.tipBankCents >= u.costs[lv];
      });
      this.shopBtnBadge?.setVisible(canAfford);
      this.drawTrayGlow(false);
    }
    updateTimerBar() {
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 450 || w < 740;
      const barW = Math.min(w * 0.52, 460);
      const barH = compact ? 10 : 13;
      const bx = this.speechBg.getData("barX") ?? 0;
      const by = this.speechBg.getData("barY") ?? 68;
      this.timerTrack.clear();
      this.timerFill.clear();
      if (this.mode === "relaxed") {
        this.timerTrack.fillStyle(PALETTE.tealDark, 0.85).fillRoundedRect(bx, by, 148, barH + 6, 8);
        this.timerLabel.setPosition(bx + 74, by + (barH + 6) / 2).setText("Relaxed \xB7 No Timer").setVisible(true);
        return;
      }
      const ratio = this.orderDuration > 0 ? import_phaser3.default.Math.Clamp(this.timeRemaining / this.orderDuration, 0, 1) : 1;
      this.timerTrack.fillStyle(3809811, 0.85).fillRoundedRect(bx, by, barW, barH, 6);
      const color = ratio > 0.5 ? 5415774 : ratio > 0.25 ? 15313206 : 13193013;
      if (ratio > 0.01) {
        this.timerFill.fillStyle(color, 1).fillRoundedRect(bx + 2, by + 2, Math.max(4, (barW - 4) * ratio), barH - 4, 4);
      }
      this.timerLabel.setPosition(bx + barW + 24, by + barH / 2).setText(`${Math.ceil(this.timeRemaining)}s`).setColor(ratio <= 0.25 ? "#b32d17" : "#4a2a16").setVisible(true);
    }
    toggleShop(open) {
      this.shopOpen = open;
      if (open) {
        this.renderShopModal();
        this.modalContainer.setVisible(true);
      } else {
        this.modalContainer.removeAll(true);
        this.modalContainer.setVisible(false);
      }
      this.syncHandle();
    }
    buyUpgrade(id) {
      const def = UPGRADES.find((u) => u.id === id);
      if (!def) return false;
      const lv = this.upgrades[id];
      if (lv >= def.maxLevel) return false;
      const cost = def.costs[lv];
      if (this.tipBankCents < cost) {
        bazaarAudio.playMismatch();
        return false;
      }
      this.tipBankCents -= cost;
      this.upgrades[id] = lv + 1;
      bazaarAudio.playFanfare();
      this.refreshHud();
      this.saveProgressCheckpoint();
      if (this.shopOpen) this.renderShopModal();
      this.syncHandle();
      return true;
    }
    renderShopModal() {
      this.modalContainer.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 450 || w < 700;
      const scrim = this.add.rectangle(w / 2, h / 2, w, h, 1838342, 0.72).setInteractive();
      this.modalContainer.add(scrim);
      const panelW = Math.min(w - 32, compact ? 580 : 650);
      const panelH = Math.min(h - 28, compact ? 330 : 420);
      const cx = w / 2;
      const cy = h / 2;
      const card = this.add.graphics();
      card.fillStyle(PALETTE.parchment, 0.99).fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 20);
      card.lineStyle(5, PALETTE.woodMid, 1).strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 20);
      this.modalContainer.add(card);
      const header = this.add.text(cx, cy - panelH / 2 + (compact ? 28 : 34), "STALL UPGRADES SHOP", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "24px" : "30px",
        color: "#8f2e1b"
      }).setOrigin(0.5);
      const bankTxt = this.add.text(cx, cy - panelH / 2 + (compact ? 54 : 66), `Tip Jar Balance: ${formatDollarFull(this.tipBankCents)}`, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "16px" : "19px",
        color: "#1e6f73"
      }).setOrigin(0.5);
      this.modalContainer.add([header, bankTxt]);
      const rowH = compact ? 64 : 82;
      const startY = cy - panelH / 2 + (compact ? 104 : 126);
      UPGRADES.forEach((u, i) => {
        const ry = startY + i * (rowH + 10);
        const rw = panelW - 44;
        const lv = this.upgrades[u.id];
        const maxed = lv >= u.maxLevel;
        const cost = maxed ? 0 : u.costs[lv];
        const canBuy = !maxed && this.tipBankCents >= cost;
        const rowG = this.add.graphics();
        rowG.fillStyle(15918022, 1).fillRoundedRect(cx - rw / 2, ry - rowH / 2, rw, rowH, 12);
        rowG.lineStyle(2, PALETTE.parchmentBorder, 0.7).strokeRoundedRect(cx - rw / 2, ry - rowH / 2, rw, rowH, 12);
        this.modalContainer.add(rowG);
        const nameT = this.add.text(cx - rw / 2 + 16, ry - (compact ? 12 : 15), `${u.iconEmoji} ${u.name}  (Lv ${lv}/${u.maxLevel})`, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: compact ? "16px" : "19px",
          color: PALETTE.inkText
        }).setOrigin(0, 0.5);
        const descT = this.add.text(cx - rw / 2 + 16, ry + (compact ? 12 : 14), u.description, {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "12px" : "14px",
          color: PALETTE.mutedInk,
          wordWrap: { width: rw - 160 }
        }).setOrigin(0, 0.5);
        this.modalContainer.add([nameT, descT]);
        const bw = 116;
        const bh = compact ? 42 : 46;
        const bx = cx + rw / 2 - bw / 2 - 12;
        const bG = this.add.graphics();
        bG.fillStyle(maxed ? 8219485 : canBuy ? PALETTE.sage : 11770498, 1).fillRoundedRect(
          bx - bw / 2,
          ry - bh / 2,
          bw,
          bh,
          10
        );
        const bLbl = this.add.text(bx, ry, maxed ? "MAXED" : `BUY ${formatCents(cost)}`, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: compact ? "14px" : "16px",
          color: "#fff9eb"
        }).setOrigin(0.5);
        const bHit = this.add.zone(bx, ry, bw, Math.max(bh, 44)).setInteractive({ useHandCursor: canBuy });
        bHit.on("pointerdown", () => this.buyUpgrade(u.id));
        this.modalContainer.add([bG, bLbl, bHit]);
      });
      const closeW = 148;
      const closeH = 44;
      const closeY = cy + panelH / 2 - (compact ? 28 : 34);
      const closeG = this.add.graphics();
      closeG.fillStyle(PALETTE.terracotta, 1).fillRoundedRect(cx - closeW / 2, closeY - closeH / 2, closeW, closeH, 12);
      const closeT = this.add.text(cx, closeY, "BACK TO STALL", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "16px",
        color: "#fff9eb"
      }).setOrigin(0.5);
      const closeHit = this.add.zone(cx, closeY, closeW, 44).setInteractive({ useHandCursor: true });
      closeHit.on("pointerdown", () => {
        bazaarAudio.playClick();
        this.toggleShop(false);
      });
      this.modalContainer.add([closeG, closeT, closeHit]);
    }
    finishRound(won) {
      this.roundOver = true;
      this.roundWon = won;
      bazaarAudio.setRain(false);
      if (won) bazaarAudio.playFanfare();
      else bazaarAudio.playMismatch();
      this.saveProgressCheckpoint();
      this.renderSummaryModal();
      this.modalContainer.setVisible(true);
      this.syncHandle();
    }
    renderSummaryModal() {
      this.modalContainer.removeAll(true);
      const w = this.scale.width;
      const h = this.scale.height;
      const compact = h < 450 || w < 700;
      const scrim = this.add.rectangle(w / 2, h / 2, w, h, 1838342, 0.74).setInteractive();
      this.modalContainer.add(scrim);
      const panelW = Math.min(w - 36, compact ? 520 : 560);
      const panelH = Math.min(h - 32, compact ? 300 : 370);
      const cx = w / 2;
      const cy = h / 2;
      const card = this.add.graphics();
      card.fillStyle(PALETTE.parchment, 0.99).fillRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 20);
      card.lineStyle(5, PALETTE.woodMid, 1).strokeRoundedRect(cx - panelW / 2, cy - panelH / 2, panelW, panelH, 20);
      this.modalContainer.add(card);
      const title = this.add.text(
        cx,
        cy - panelH * 0.34,
        this.roundWon ? `WAVE ${this.waveNumber} COMPLETE!` : "MARKET SHIFT ENDED",
        {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: compact ? "28px" : "36px",
          color: this.roundWon ? "#2f6e3b" : "#9c2c1b"
        }
      ).setOrigin(0.5);
      const stats = this.add.text(
        cx,
        cy - panelH * 0.02,
        `Score: ${this.score}   \xB7   Best: ${Math.max(getSave().highScore, this.score)}
Customers Served: ${this.customersServed}   \xB7   Best Streak: ${this.bestStreak}
Tips Earned: ${formatDollarFull(this.runTipsEarned)}   \xB7   Tip Jar: ${formatDollarFull(this.tipBankCents)}`,
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: compact ? "15px" : "18px",
          color: PALETTE.inkText,
          align: "center",
          lineSpacing: 8
        }
      ).setOrigin(0.5);
      this.modalContainer.add([title, stats]);
      const btnY = cy + panelH * 0.31;
      const btnW = Math.min(180, (panelW - 60) / 2);
      const btnH = 48;
      const primaryLbl = this.roundWon ? `NEXT WAVE ${this.waveNumber + 1}` : "PLAY AGAIN";
      this.addModalButton(cx - btnW / 2 - 10, btnY, btnW, btnH, primaryLbl, PALETTE.sage, () => {
        bazaarAudio.playClick();
        if (this.roundWon) {
          this.waveNumber += 1;
          this.lives = Math.min(3, this.lives + 1);
          this.roundOver = false;
          this.modalContainer.removeAll(true);
          this.modalContainer.setVisible(false);
          this.spawnNextCustomer();
        } else {
          this.scene.restart({ mode: this.mode });
        }
      });
      this.addModalButton(cx + btnW / 2 + 10, btnY, btnW, btnH, "MAIN MENU", PALETTE.terracotta, () => {
        bazaarAudio.playClick();
        this.scene.start("TitleScene");
      });
    }
    addModalButton(x, y, w, h, label, color, onClick) {
      const g = this.add.graphics();
      g.fillStyle(color, 1).fillRoundedRect(x - w / 2, y - h / 2, w, h, 12);
      g.lineStyle(2, PALETTE.saffronBright, 0.9).strokeRoundedRect(x - w / 2, y - h / 2, w, h, 12);
      const t = this.add.text(x, y, label, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "16px",
        color: "#fff9eb"
      }).setOrigin(0.5);
      const hit = this.add.zone(x, y, w, Math.max(h, 44)).setInteractive({ useHandCursor: true });
      hit.on("pointerdown", onClick);
      this.modalContainer.add([g, t, hit]);
    }
    saveProgressCheckpoint() {
      const prev = getSave();
      void persistSave({
        schemaVersion: 1,
        highScore: Math.max(prev.highScore, this.score),
        totalServed: Math.max(prev.totalServed, this.customersServed),
        tipBankCents: this.tipBankCents,
        upgrades: { ...this.upgrades }
      });
    }
    initRainDrops() {
      this.rainDrops = [];
      for (let i = 0; i < 42; i++) {
        this.rainDrops.push({
          x: Math.random() * this.scale.width,
          y: Math.random() * this.scale.height * 0.45,
          len: 12 + Math.random() * 14,
          speed: 380 + Math.random() * 180
        });
      }
    }
    layout(w, h) {
      const compact = h < 450 || w < 740;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      const hudH = compact ? 42 : 50;
      const awningScaleX = Math.max(w / 500, 1.4);
      const awningScaleY = compact ? 0.28 : 0.42;
      this.awning.setPosition(w / 2, hudH - 8).setScale(awningScaleX, awningScaleY);
      const bScale = Math.min(0.62, w / 1500);
      this.bannerLeft.setPosition(w * 0.16, hudH + 2).setScale(bScale);
      this.bannerRight.setPosition(w * 0.84, hudH + 2).setScale(bScale);
      this.trayX = w * 0.5;
      this.trayY = h * (compact ? 0.545 : 0.555);
      this.trayRadius = Math.min(w * 0.145, h * (compact ? 0.165 : 0.185));
      this.coinBaseSize = Math.max(40, Math.min(72, this.trayRadius * 0.56));
      this.traySprite.setPosition(this.trayX, this.trayY).setScale(this.trayRadius * 2 / 504);
      this.trayShadow.setPosition(this.trayX + 4, this.trayY + 8).setSize(this.trayRadius * 1.98, this.trayRadius * 1.92);
      this.drawTrayGlow(false);
      this.trayTotalPlaque.setPosition(this.trayX, this.trayY + this.trayRadius + (compact ? 14 : 18));
      this.updateTrayTotalPlaque(
        this.trayTotalHidden ? null : this.lastSubmittedTotal,
        this.trayTotalHidden ? null : this.lastSubmittedTotal === this.currentOrder?.changeOwedCents
      );
      for (const p of this.trayPieces) {
        this.positionTrayPiece(p);
      }
      const tipX = Math.max(66, this.trayX - this.trayRadius - Math.min(150, w * 0.14));
      const tipY = this.trayY - 6;
      this.tipJarContainer.setPosition(tipX, tipY);
      const tipSize = Math.min(110, this.trayRadius * 0.85);
      this.tipJarSprite.setScale(tipSize / 256);
      this.tipAmountText.setY(tipSize * 0.44).setFontSize(compact ? 16 : 20);
      this.tipShopBadge.setY(tipSize * 0.65).setFontSize(compact ? 10 : 12);
      const actX = Math.min(w - 84, this.trayX + this.trayRadius + Math.min(155, w * 0.145));
      const btnW = Math.min(154, Math.max(114, w * 0.135));
      const btnH = compact ? 48 : 62;
      this.submitBtn.setPosition(actX, this.trayY - btnH * 0.62);
      this.clearBtn.setPosition(actX, this.trayY + btnH * 0.62);
      [this.submitBtn, this.clearBtn].forEach((b) => {
        b.setData("size", { w: btnW, h: btnH });
        const draw = b.getData("drawFn");
        const txt = b.getData("textObj");
        txt.setFontSize(compact ? 15 : 18);
        draw(btnW, btnH, false);
      });
      this.feedbackContainer.setPosition(w / 2, this.trayY - this.trayRadius - (compact ? 10 : 16));
      this.layoutCustomerBubble(w, h);
      this.layoutDrawer(w, h);
      this.buildTopHud();
    }
    layoutCustomerBubble(w, h) {
      const compact = h < 450 || w < 740;
      const hudH = compact ? 42 : 50;
      const bandTop = hudH + (compact ? 8 : 14);
      const bubbleH = compact ? 86 : 112;
      const bubbleW = Math.min(w - 140, compact ? 520 : 620);
      const portraitSize = compact ? 74 : 104;
      const totalW = portraitSize + 14 + bubbleW;
      const startX = Math.max(16, (w - totalW) / 2);
      const centerY = bandTop + bubbleH / 2 + (this.activeEvent === "rain" ? 6 : 0);
      this.customerContainer.setPosition(startX, centerY);
      this.customerPortrait.setPosition(portraitSize / 2, -6).setScale(portraitSize / 270);
      const bx = portraitSize + 14;
      const by = -bubbleH / 2;
      this.speechBg.clear();
      this.speechBg.fillStyle(2167048, 0.32).fillRoundedRect(bx + 3, by + 4, bubbleW, bubbleH, 16);
      this.speechBg.fillStyle(PALETTE.parchment, 0.97).fillRoundedRect(bx, by, bubbleW, bubbleH, 16);
      this.speechBg.lineStyle(3, PALETTE.parchmentBorder, 1).strokeRoundedRect(bx, by, bubbleW, bubbleH, 16);
      const iconSize = compact ? 52 : 68;
      this.itemIcon.setPosition(bx + iconSize * 0.65, -10).setScale(iconSize / 260);
      const textX = bx + iconSize * 1.25;
      this.itemTitleText.setPosition(textX, by + (compact ? 18 : 22)).setFontSize(compact ? 16 : 20);
      this.priceText.setPosition(textX, by + (compact ? 40 : 48)).setFontSize(compact ? 16 : 20);
      const paidX = bx + bubbleW * 0.52;
      this.paidLabelText.setPosition(paidX, by + (compact ? 18 : 22)).setFontSize(compact ? 15 : 18);
      const miniSize = compact ? 26 : 34;
      this.paymentSprites.forEach((sp, i) => {
        const id = this.currentOrder?.paymentBreakdown[i];
        const isBill = id === "dollar";
        const step = isBill ? miniSize * 1.35 : miniSize * 0.92;
        sp.setPosition(paidX + 20 + i * Math.min(step, 40), by + (compact ? 45 : 53));
        sp.setScale(isBill ? miniSize * 1.55 / 370 : miniSize / 256);
      });
      const cLabelW = Math.max(104, this.constraintText.width + 20);
      const cLabelH = compact ? 22 : 26;
      const cx = bx + bubbleW - cLabelW / 2 - 10;
      const cy = by + (compact ? 18 : 22);
      const isSpecial = this.currentOrder && this.currentOrder.constraint.type !== "fewest";
      this.constraintBg.clear();
      this.constraintBg.fillStyle(isSpecial ? PALETTE.terracotta : PALETTE.teal, 1).fillRoundedRect(cx - cLabelW / 2, cy - cLabelH / 2, cLabelW, cLabelH, 11);
      this.constraintText.setPosition(cx, cy).setFontSize(compact ? 11 : 13);
      this.speechBg.setData("barX", bx + 14);
      this.speechBg.setData("barY", by + bubbleH - (compact ? 16 : 20));
      this.updateTimerBar();
    }
    layoutDrawer(w, h) {
      const compact = h < 450 || w < 740;
      const drawerW = Math.min(w - 20, compact ? 640 : 780);
      const drawerH = compact ? 86 : 114;
      const dx = w / 2 - drawerW / 2;
      const dy = h - drawerH - 8;
      this.drawerFrame.clear();
      this.drawerFrame.fillStyle(2035463, 0.5).fillRoundedRect(dx + 4, dy + 4, drawerW, drawerH, 16);
      this.drawerFrame.fillStyle(PALETTE.woodDark, 0.98).fillRoundedRect(dx, dy, drawerW, drawerH, 16);
      this.drawerFrame.lineStyle(3, PALETTE.saffron, 0.85).strokeRoundedRect(dx, dy, drawerW, drawerH, 16);
      const pad = 10;
      const gap = 8;
      const slotW = (drawerW - pad * 2 - gap * 4) / 5;
      const slotH = drawerH - pad * 2;
      this.drawerSlots.forEach((slot, i) => {
        const sx = dx + pad + slotW / 2 + i * (slotW + gap);
        const sy = dy + drawerH / 2;
        slot.container.setPosition(sx, sy);
        const def = DENOM_BY_ID[slot.id];
        slot.bg.clear();
        slot.bg.fillStyle(2627084, 1).fillRoundedRect(-slotW / 2, -slotH / 2, slotW, slotH, 10);
        slot.bg.lineStyle(2, def.slotAccent, 0.7).strokeRoundedRect(-slotW / 2, -slotH / 2, slotW, slotH, 10);
        const iconMax = Math.min(slotW * 0.62, slotH * 0.56);
        if (slot.id === "dollar") {
          slot.icon.setPosition(0, -slotH * 0.14).setScale(iconMax * 1.45 / 370);
        } else {
          slot.icon.setPosition(0, -slotH * 0.14).setScale(iconMax * def.scaleFactor / 256);
        }
        slot.label.setPosition(0, slotH * 0.32).setFontSize(compact ? 13 : 16);
        slot.hitZone.setSize(Math.max(slotW, 44), Math.max(slotH, 44));
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta * 1e-3, 0.1);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.rainOverlay.clear();
      if (this.activeEvent === "rain") {
        this.rainOverlay.fillStyle(1717575, 0.16).fillRect(0, 0, this.scale.width, this.scale.height * 0.44);
        this.rainOverlay.lineStyle(2, 12576511, 0.55);
        for (const drop of this.rainDrops) {
          drop.x -= drop.speed * 0.18 * dt;
          drop.y += drop.speed * dt;
          if (drop.y > this.scale.height * 0.44) {
            drop.y = -10;
            drop.x = Math.random() * (this.scale.width + 80);
          }
          this.rainOverlay.lineBetween(drop.x, drop.y, drop.x - 4, drop.y + drop.len);
        }
      }
      if (this.activeEvent === "musician") {
        this.noteTimer += dt;
        if (this.noteTimer >= 0.55) {
          this.noteTimer = 0;
          const glyph = Math.random() < 0.5 ? "\u266A" : "\u266B";
          const nt = this.add.text(
            this.customerContainer.x + 56 + (Math.random() - 0.5) * 30,
            this.customerContainer.y - 10,
            glyph,
            {
              fontFamily: "LilitaOne, sans-serif",
              fontSize: "22px",
              color: "#ffd76b",
              stroke: "#3b2213",
              strokeThickness: 3
            }
          ).setDepth(30);
          this.musicNotes.push({ text: nt, vx: (Math.random() - 0.5) * 28, vy: -42, life: 1.4 });
        }
      }
      for (let i = this.musicNotes.length - 1; i >= 0; i--) {
        const n = this.musicNotes[i];
        n.life -= dt;
        n.text.x += n.vx * dt;
        n.text.y += n.vy * dt;
        n.text.setAlpha(Math.max(0, n.life / 1.4));
        if (n.life <= 0) {
          n.text.destroy();
          this.musicNotes.splice(i, 1);
        }
      }
      if (this.trayPieces.length > 0 && !this.shopOpen && !this.roundOver) {
        this.glintTimer += dt;
        if (this.glintTimer >= 1.8) {
          this.glintTimer = 0;
          const p = this.trayPieces[Math.floor(Math.random() * this.trayPieces.length)];
          const sparkle = this.add.text(p.sprite.x + 6, p.sprite.y - 6, "\u2726", {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: "15px",
            color: "#fffce0"
          }).setOrigin(0.5).setDepth(32);
          this.tweens.add({
            targets: sparkle,
            scale: 1.5,
            alpha: 0,
            duration: 380,
            onComplete: () => sparkle.destroy()
          });
        }
      }
      if (this.mode === "rush" && !this.shopOpen && !this.roundOver && !this.awaitingNextCustomer && this.orderDuration > 0) {
        this.timeRemaining = Math.max(0, this.timeRemaining - dt);
        this.updateTimerBar();
        if (this.timeRemaining <= 0) {
          this.handleTimeout();
        }
      }
      this.syncHandle();
    }
    handleTimeout() {
      bazaarAudio.playMismatch();
      this.streak = 0;
      this.lives = Math.max(0, this.lives - 1);
      this.refreshHud();
      this.showFeedback(
        "Time's Up!",
        `Owed ${formatCents(this.currentOrder.changeOwedCents)}. Next customer arriving!`,
        false
      );
      this.awaitingNextCustomer = true;
      this.time.delayedCall(1e3, () => {
        if (!this.scene.isActive()) return;
        if (this.lives <= 0) {
          this.finishRound(false);
        } else {
          this.spawnNextCustomer();
        }
      });
    }
    syncHandle() {
      const counts = this.getTrayCounts();
      window.game = {
        state: {
          screen: this.roundOver ? "gameover" : "playing",
          mode: this.mode,
          score: this.score,
          lives: this.lives,
          streak: this.streak,
          bestStreak: this.bestStreak,
          customersServed: this.customersServed,
          tipBankCents: this.tipBankCents,
          event: this.activeEvent,
          orderPriceCents: this.currentOrder?.priceCents ?? 0,
          orderPaidCents: this.currentOrder?.paidCents ?? 0,
          changeOwedCents: this.currentOrder?.changeOwedCents ?? 0,
          trayCount: this.trayPieces.length,
          trayTotalHidden: this.trayTotalHidden,
          lastSubmittedTotal: this.lastSubmittedTotal,
          constraintLabel: this.currentOrder?.constraint.label ?? "",
          shopOpen: this.shopOpen,
          upgrades: { ...this.upgrades },
          player: { x: Math.round(this.trayX), y: Math.round(this.trayY) }
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.ceil(seconds / 0.05));
          const stepDt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(stepDt);
          }
        },
        pause: () => this.scene.pause(),
        resume: () => this.scene.resume(),
        startMode: (m) => this.scene.restart({ mode: m }),
        addCoin: (id) => this.addPieceToTray(id),
        clearTray: () => this.clearTray(),
        submitTray: () => this.submitTray(),
        triggerEvent: (ev) => this.triggerEvent(ev),
        openShop: (open) => this.toggleShop(open),
        buyUpgrade: (id) => this.buyUpgrade(id)
      };
      void totalTrayCents(counts);
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser4.default.AUTO,
    parent: "game-container",
    width: window.innerWidth,
    height: window.innerHeight,
    backgroundColor: "#3b2213",
    scale: {
      mode: import_phaser4.default.Scale.RESIZE,
      autoCenter: import_phaser4.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: false
    },
    scene: [BootScene, TitleScene, MarketScene]
  };
  var game = new import_phaser4.default.Game(config);
  game.canvas?.addEventListener("webglcontextlost", (ev) => {
    ev.preventDefault();
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVhNZ2lHWC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2RhdGEudHMiLCAiLi4vc3JjL3N0b3JhZ2UudHMiLCAiLi4vc3JjL3NjZW5lcy9UaXRsZVNjZW5lLnRzIiwgIi4uL3NyYy9tYXRoLnRzIiwgIi4uL3NyYy9zY2VuZXMvTWFya2V0U2NlbmUudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQm9vdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQm9vdFNjZW5lJztcbmltcG9ydCB7IFRpdGxlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9UaXRsZVNjZW5lJztcbmltcG9ydCB7IE1hcmtldFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvTWFya2V0U2NlbmUnO1xuXG5jb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gIHR5cGU6IFBoYXNlci5BVVRPLFxuICBwYXJlbnQ6ICdnYW1lLWNvbnRhaW5lcicsXG4gIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gIGJhY2tncm91bmRDb2xvcjogJyMzYjIyMTMnLFxuICBzY2FsZToge1xuICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICByb3VuZFBpeGVsczogZmFsc2UsXG4gIH0sXG4gIHNjZW5lOiBbQm9vdFNjZW5lLCBUaXRsZVNjZW5lLCBNYXJrZXRTY2VuZV0sXG59O1xuXG5jb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbi8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgY2xlYW5seVxuZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXYpID0+IHtcbiAgZXYucHJldmVudERlZmF1bHQoKTtcbn0pO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGJhemFhckF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgaHlkcmF0ZVNhdmUgfSBmcm9tICcuLi9zdG9yYWdlJztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQm9vdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCB9ID0gdGhpcy5zY2FsZTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zZXRCYWNrZ3JvdW5kQ29sb3IoJyMzYjIyMTMnKTtcblxuICAgIGNvbnN0IGJhclcgPSBNYXRoLm1pbigzNDAsIHdpZHRoICogMC42KTtcbiAgICBjb25zdCBiYXJIID0gMTg7XG4gICAgY29uc3QgYmFyWCA9IHdpZHRoIC8gMiAtIGJhclcgLyAyO1xuICAgIGNvbnN0IGJhclkgPSBoZWlnaHQgLyAyICsgMTI7XG5cbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3aWR0aCAvIDIsIGhlaWdodCAvIDIgLSAyMiwgJ09wZW5pbmcgdGhlIEJhemFhci4uLicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmNGRhJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmcuZmlsbFN0eWxlKDB4MjYxNTBiLCAxKS5maWxsUm91bmRlZFJlY3QoYmFyWCwgYmFyWSwgYmFyVywgYmFySCwgOSk7XG4gICAgYmcubGluZVN0eWxlKDIsIDB4ZTlhOTM2LCAwLjgpLnN0cm9rZVJvdW5kZWRSZWN0KGJhclgsIGJhclksIGJhclcsIGJhckgsIDkpO1xuXG4gICAgY29uc3QgZmlsbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5sb2FkLm9uKCdwcm9ncmVzcycsIChwOiBudW1iZXIpID0+IHtcbiAgICAgIGZpbGwuY2xlYXIoKTtcbiAgICAgIGZpbGwuZmlsbFN0eWxlKDB4ZTlhOTM2LCAxKS5maWxsUm91bmRlZFJlY3QoYmFyWCArIDMsIGJhclkgKyAzLCBNYXRoLm1heCg4LCAoYmFyVyAtIDYpICogcCksIGJhckggLSA2LCA2KTtcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQub25jZSgnY29tcGxldGUnLCAoKSA9PiB7XG4gICAgICBsYWJlbC5kZXN0cm95KCk7XG4gICAgICBiZy5kZXN0cm95KCk7XG4gICAgICBmaWxsLmRlc3Ryb3koKTtcbiAgICB9KTtcblxuICAgIHRoaXMubG9hZC5pbWFnZSgnbWFya2V0X2NvdW50ZXInLCAnYXNzZXRzL2JhY2tncm91bmRzL21hcmtldF9jb3VudGVyLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYnJhc3NfdHJheScsICdhc3NldHMvc3ByaXRlcy9icmFzc190cmF5LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZG9sbGFyX2JpbGwnLCAnYXNzZXRzL3Nwcml0ZXMvZG9sbGFyX2JpbGwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0aXBfamFyJywgJ2Fzc2V0cy9zcHJpdGVzL3RpcF9qYXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiYW5uZXJzX3Byb3AnLCAnYXNzZXRzL3Nwcml0ZXMvYmFubmVyc19wcm9wLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYXduaW5nX3ZhbGFuY2UnLCAnYXNzZXRzL3Nwcml0ZXMvYXduaW5nX3ZhbGFuY2UucG5nJyk7XG5cbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2NvaW5zX3NoZWV0JywgJ2Fzc2V0cy9zcHJpdGVzL2NvaW5zX3NoZWV0XzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnZ29vZHNfc2hlZXQnLCAnYXNzZXRzL3Nwcml0ZXMvZ29vZHNfc2hlZXRfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdjdXN0b21lcnNfc2hlZXQnLCAnYXNzZXRzL3Nwcml0ZXMvY3VzdG9tZXJzX3NoZWV0XzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIGNyZWF0ZSgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICAvLyBFeHBsaWNpdGx5IGxvYWQgb2ZmbGluZSBPRkwgZm9udHMgc28gQ2FudmFzL1dlYkdMIHJlbmRlcnMgdGhlbSBvbiBmcmFtZSAxXG4gICAgY29uc3QgZm9udExvYWQgPSBkb2N1bWVudC5mb250c1xuICAgICAgPyBQcm9taXNlLmFsbChbXG4gICAgICAgICAgZG9jdW1lbnQuZm9udHMubG9hZCgnNDhweCBMaWxpdGFPbmUnKSxcbiAgICAgICAgICBkb2N1bWVudC5mb250cy5sb2FkKCcxOHB4IFZhcmVsYVJvdW5kJyksXG4gICAgICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICAgIF0pLmNhdGNoKCgpID0+IHVuZGVmaW5lZClcbiAgICAgIDogUHJvbWlzZS5yZXNvbHZlKCk7XG5cbiAgICBhd2FpdCBQcm9taXNlLmFsbChbXG4gICAgICBmb250TG9hZCxcbiAgICAgIGh5ZHJhdGVTYXZlKCksXG4gICAgICBiYXphYXJBdWRpby5wcmVsb2FkKCkuY2F0Y2goKCkgPT4gdW5kZWZpbmVkKSxcbiAgICBdKTtcblxuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1RpdGxlU2NlbmUnKTtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ21fbWFya2V0OiAnYXNzZXRzL2F1ZGlvL21hcmtldF9iZ20ubXAzJyxcbiAgYW1iX3JhaW46ICdhc3NldHMvYXVkaW8vcmFpbl9hbWJpZW50Lm1wMycsXG4gIGNvaW5fY2xpbms6ICdhc3NldHMvYXVkaW8vc2Z4X2NvaW5fY2xpbmsud2F2JyxcbiAgdHJheV90YXA6ICdhc3NldHMvYXVkaW8vc2Z4X3RyYXlfdGFwLndhdicsXG4gIGJpbGxfcnVzdGxlOiAnYXNzZXRzL2F1ZGlvL3NmeF9iaWxsX3J1c3RsZS53YXYnLFxuICByZWdpc3Rlcl9kaW5nOiAnYXNzZXRzL2F1ZGlvL3NmeF9yZWdpc3Rlcl9kaW5nLndhdicsXG4gIG1pc21hdGNoOiAnYXNzZXRzL2F1ZGlvL3NmeF9taXNtYXRjaC53YXYnLFxuICB0aXBfY2xpbms6ICdhc3NldHMvYXVkaW8vc2Z4X3RpcF9jbGluay53YXYnLFxuICB1aV9jbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfdWlfY2xpY2sud2F2JyxcbiAgZmFuZmFyZTogJ2Fzc2V0cy9hdWRpby9zZnhfZmFuZmFyZS53YXYnLFxufTtcblxuY2xhc3MgQmF6YWFyQXVkaW8ge1xuICBwcml2YXRlIG1ncjogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSByYWluU291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByYWluR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByYWluQnVmZmVyOiBBdWRpb0J1ZmZlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHJhaW5BY3RpdmUgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnYmF6YWFyX2NvaW5fcnVzaF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDM1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoVFJBQ0tTKTtcbiAgfVxuXG4gIHB1YmxpYyB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbV9tYXJrZXQnLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICAgIGlmICh0aGlzLnJhaW5BY3RpdmUpIHtcbiAgICAgIHRoaXMuc3RhcnRSYWluTG9vcCgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5Q29pbigpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCdjb2luX2NsaW5rJywgeyB2b2x1bWU6IDAuNjUsIGppdHRlcjogMC4wOCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VHJheVRhcCgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCd0cmF5X3RhcCcsIHsgdm9sdW1lOiAwLjcyLCBqaXR0ZXI6IDAuMDYgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUJpbGwoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnYmlsbF9ydXN0bGUnLCB7IHZvbHVtZTogMC43LCBqaXR0ZXI6IDAuMDcgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheURpbmcoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgncmVnaXN0ZXJfZGluZycsIHsgdm9sdW1lOiAwLjg1LCBqaXR0ZXI6IDAuMDIgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheU1pc21hdGNoKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ21pc21hdGNoJywgeyB2b2x1bWU6IDAuNzggfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheVRpcCgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCd0aXBfY2xpbmsnLCB7IHZvbHVtZTogMC43NSwgaml0dGVyOiAwLjA1IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KCd1aV9jbGljaycsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUZhbmZhcmUoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnZmFuZmFyZScsIHsgdm9sdW1lOiAwLjc4IH0pO1xuICB9XG5cbiAgcHVibGljIHNldFJhaW4oYWN0aXZlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5yYWluQWN0aXZlID0gYWN0aXZlO1xuICAgIGlmIChhY3RpdmUpIHtcbiAgICAgIHRoaXMuc3RhcnRSYWluTG9vcCgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnN0b3BSYWluTG9vcCgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXN5bmMgc3RhcnRSYWluTG9vcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1nci5jb250ZXh0O1xuICAgIGNvbnN0IGJnbUdhaW4gPSB0aGlzLm1nci5iZ21HYWluO1xuICAgIGlmICghY3R4IHx8ICFiZ21HYWluIHx8IHRoaXMucmFpblNvdXJjZSkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBpZiAoIXRoaXMucmFpbkJ1ZmZlcikge1xuICAgICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChUUkFDS1MuYW1iX3JhaW4pO1xuICAgICAgICBjb25zdCBhcnIgPSBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICAgICAgdGhpcy5yYWluQnVmZmVyID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShhcnIpO1xuICAgICAgfVxuICAgICAgaWYgKCF0aGlzLnJhaW5BY3RpdmUgfHwgdGhpcy5yYWluU291cmNlKSByZXR1cm47XG4gICAgICBjb25zdCBzcmMgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBzcmMuYnVmZmVyID0gdGhpcy5yYWluQnVmZmVyO1xuICAgICAgc3JjLmxvb3AgPSB0cnVlO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDEsIGN0eC5jdXJyZW50VGltZSk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC40NSwgY3R4LmN1cnJlbnRUaW1lICsgMC44KTtcbiAgICAgIHNyYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgc3JjLnN0YXJ0KCk7XG4gICAgICB0aGlzLnJhaW5Tb3VyY2UgPSBzcmM7XG4gICAgICB0aGlzLnJhaW5HYWluID0gZ2FpbjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBhdWRpbyBkZWNvZGUgZXJyb3JzIGluIGhlYWRsZXNzIGVudmlyb25tZW50c1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3RvcFJhaW5Mb29wKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWdyLmNvbnRleHQ7XG4gICAgaWYgKHRoaXMucmFpblNvdXJjZSAmJiB0aGlzLnJhaW5HYWluICYmIGN0eCkge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3Qgc3JjID0gdGhpcy5yYWluU291cmNlO1xuICAgICAgICBjb25zdCBnID0gdGhpcy5yYWluR2FpbjtcbiAgICAgICAgZy5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcyhjdHguY3VycmVudFRpbWUpO1xuICAgICAgICBnLmdhaW4uc2V0VmFsdWVBdFRpbWUoZy5nYWluLnZhbHVlLCBjdHguY3VycmVudFRpbWUpO1xuICAgICAgICBnLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIGN0eC5jdXJyZW50VGltZSArIDAuNCk7XG4gICAgICAgIHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICBzcmMuc3RvcCgpO1xuICAgICAgICAgICAgc3JjLmRpc2Nvbm5lY3QoKTtcbiAgICAgICAgICAgIGcuZGlzY29ubmVjdCgpO1xuICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgLy8gYWxyZWFkeSBzdG9wcGVkXG4gICAgICAgICAgfVxuICAgICAgICB9LCA0NTApO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIC8vIGlnbm9yZVxuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnJhaW5Tb3VyY2UgPSBudWxsO1xuICAgIHRoaXMucmFpbkdhaW4gPSBudWxsO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgY29uc3QgbmV4dCA9ICF0aGlzLm1nci5pc011dGVkKCk7XG4gICAgdGhpcy5tZ3Iuc2V0TXV0ZWQobmV4dCk7XG4gICAgcmV0dXJuIG5leHQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCBiYXphYXJBdWRpbyA9IG5ldyBCYXphYXJBdWRpbygpO1xuIiwgImltcG9ydCB0eXBlIHtcbiAgRGVub21pbmF0aW9uRGVmLFxuICBEZW5vbWluYXRpb25JZCxcbiAgR29vZHNJdGVtLFxuICBTYXZlRGF0YSxcbiAgVXBncmFkZURlZixcbn0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBERU5PTUlOQVRJT05TOiBEZW5vbWluYXRpb25EZWZbXSA9IFtcbiAge1xuICAgIGlkOiAncGVubnknLFxuICAgIG5hbWU6ICdQZW5ueScsXG4gICAgc2hvcnRMYWJlbDogJzFcdTAwQTInLFxuICAgIGNlbnRzOiAxLFxuICAgIHRleHR1cmVLZXk6ICdjb2luc19zaGVldCcsXG4gICAgZnJhbWU6IDAsXG4gICAgc2NhbGVGYWN0b3I6IDAuNzgsXG4gICAgc2xvdEFjY2VudDogMHhjODc1NDQsXG4gICAga2V5SGludDogJzEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICduaWNrZWwnLFxuICAgIG5hbWU6ICdOaWNrZWwnLFxuICAgIHNob3J0TGFiZWw6ICc1XHUwMEEyJyxcbiAgICBjZW50czogNSxcbiAgICB0ZXh0dXJlS2V5OiAnY29pbnNfc2hlZXQnLFxuICAgIGZyYW1lOiAxLFxuICAgIHNjYWxlRmFjdG9yOiAwLjg4LFxuICAgIHNsb3RBY2NlbnQ6IDB4OGU5NTljLFxuICAgIGtleUhpbnQ6ICcyJyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZGltZScsXG4gICAgbmFtZTogJ0RpbWUnLFxuICAgIHNob3J0TGFiZWw6ICcxMFx1MDBBMicsXG4gICAgY2VudHM6IDEwLFxuICAgIHRleHR1cmVLZXk6ICdjb2luc19zaGVldCcsXG4gICAgZnJhbWU6IDIsXG4gICAgc2NhbGVGYWN0b3I6IDAuNzIsXG4gICAgc2xvdEFjY2VudDogMHhiN2MyY2MsXG4gICAga2V5SGludDogJzMnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdxdWFydGVyJyxcbiAgICBuYW1lOiAnUXVhcnRlcicsXG4gICAgc2hvcnRMYWJlbDogJzI1XHUwMEEyJyxcbiAgICBjZW50czogMjUsXG4gICAgdGV4dHVyZUtleTogJ2NvaW5zX3NoZWV0JyxcbiAgICBmcmFtZTogMyxcbiAgICBzY2FsZUZhY3RvcjogMS4wLFxuICAgIHNsb3RBY2NlbnQ6IDB4ZDlhODRlLFxuICAgIGtleUhpbnQ6ICc0JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnZG9sbGFyJyxcbiAgICBuYW1lOiAnRG9sbGFyIEJpbGwnLFxuICAgIHNob3J0TGFiZWw6ICckMScsXG4gICAgY2VudHM6IDEwMCxcbiAgICB0ZXh0dXJlS2V5OiAnZG9sbGFyX2JpbGwnLFxuICAgIHNjYWxlRmFjdG9yOiAxLjA4LFxuICAgIHNsb3RBY2NlbnQ6IDB4NWM4YTVlLFxuICAgIGtleUhpbnQ6ICc1JyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBERU5PTV9CWV9JRDogUmVjb3JkPERlbm9taW5hdGlvbklkLCBEZW5vbWluYXRpb25EZWY+ID0ge1xuICBwZW5ueTogREVOT01JTkFUSU9OU1swXSxcbiAgbmlja2VsOiBERU5PTUlOQVRJT05TWzFdLFxuICBkaW1lOiBERU5PTUlOQVRJT05TWzJdLFxuICBxdWFydGVyOiBERU5PTUlOQVRJT05TWzNdLFxuICBkb2xsYXI6IERFTk9NSU5BVElPTlNbNF0sXG59O1xuXG5leHBvcnQgY29uc3QgR09PRFNfSVRFTVM6IEdvb2RzSXRlbVtdID0gW1xuICB7IGlkOiAnc3BpY2UnLCBuYW1lOiAnU3BpY2UgUG91Y2gnLCBmcmFtZTogMCwgbWluUHJpY2U6IDI4LCBtYXhQcmljZTogOTIgfSxcbiAgeyBpZDogJ3RvcCcsIG5hbWU6ICdXb29kZW4gVG9wJywgZnJhbWU6IDEsIG1pblByaWNlOiAzNSwgbWF4UHJpY2U6IDEyNSB9LFxuICB7IGlkOiAna2l0ZScsIG5hbWU6ICdQYWludGVkIEtpdGUnLCBmcmFtZTogMiwgbWluUHJpY2U6IDQ1LCBtYXhQcmljZTogMTY1IH0sXG4gIHsgaWQ6ICdob25leScsIG5hbWU6ICdIb25leSBKYXInLCBmcmFtZTogMywgbWluUHJpY2U6IDU1LCBtYXhQcmljZTogMTg1IH0sXG5dO1xuXG5leHBvcnQgY29uc3QgVklQX0dPT0RTX0lURU1TOiBHb29kc0l0ZW1bXSA9IFtcbiAgeyBpZDogJ3JveWFsX3NwaWNlJywgbmFtZTogJ1JveWFsIFNhZmZyb24gUG91Y2gnLCBmcmFtZTogMCwgbWluUHJpY2U6IDExNSwgbWF4UHJpY2U6IDI0NSB9LFxuICB7IGlkOiAncm95YWxfaG9uZXknLCBuYW1lOiAnR29sZGVuIFJlc2VydmUgSG9uZXknLCBmcmFtZTogMywgbWluUHJpY2U6IDEzNSwgbWF4UHJpY2U6IDI2NSB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IFVQR1JBREVTOiBVcGdyYWRlRGVmW10gPSBbXG4gIHtcbiAgICBpZDogJ2Jhbm5lcnMnLFxuICAgIG5hbWU6ICdEaXNwbGF5IEJhbm5lcnMnLFxuICAgIGRlc2NyaXB0aW9uOiAnRmVzdGl2ZSBidW50aW5nIGRyYXdzIGJpZ2dlciB0aXBzICgrMjUlIHRpcHMgcGVyIGxldmVsKScsXG4gICAgbWF4TGV2ZWw6IDMsXG4gICAgY29zdHM6IFs2MCwgMTQwLCAyNjBdLFxuICAgIGljb25FbW9qaTogJ1x1MjY5MScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ3RyYXlfcG9saXNoJyxcbiAgICBuYW1lOiAnQnJhc3MgVHJheSBQb2xpc2gnLFxuICAgIGRlc2NyaXB0aW9uOiAnR2xlYW1pbmcgdHJheSBkZWxpZ2h0cyBjdXN0b21lcnMgKCsxNVx1MDBBMiBmbGF0IHRpcCBwZXIgbGV2ZWwpJyxcbiAgICBtYXhMZXZlbDogMyxcbiAgICBjb3N0czogWzUwLCAxMjAsIDIyMF0sXG4gICAgaWNvbkVtb2ppOiAnXHUyNzI2JyxcbiAgfSxcbiAge1xuICAgIGlkOiAnY29pbl9zbG90cycsXG4gICAgbmFtZTogJ0V4dHJhIENvaW4gU2xvdHMnLFxuICAgIGRlc2NyaXB0aW9uOiAnRmFzdGVyIGRyYXdlciByZXN0b2NrICgrNnMgUnVzaCB0aW1lciBwZXIgbGV2ZWwpJyxcbiAgICBtYXhMZXZlbDogMyxcbiAgICBjb3N0czogWzc1LCAxNjAsIDI4MF0sXG4gICAgaWNvbkVtb2ppOiAnXHUyNUVCJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIHRvdGFsU2VydmVkOiAwLFxuICB0aXBCYW5rQ2VudHM6IDAsXG4gIHVwZ3JhZGVzOiB7XG4gICAgYmFubmVyczogMCxcbiAgICB0cmF5X3BvbGlzaDogMCxcbiAgICBjb2luX3Nsb3RzOiAwLFxuICB9LFxufTtcblxuZXhwb3J0IGNvbnN0IFBBTEVUVEUgPSB7XG4gIHdvb2REYXJrOiAweDNiMjIxMyxcbiAgd29vZE1pZDogMHg1YzM3MjEsXG4gIHdvb2RXYXJtOiAweDdlNGQyYyxcbiAgcGFyY2htZW50OiAweGZiZjJkZixcbiAgcGFyY2htZW50Qm9yZGVyOiAweDhhNWEzNixcbiAgdGVycmFjb3R0YTogMHhjOTRmMzUsXG4gIHRlcnJhY290dGFEYXJrOiAweDkzMzIxZSxcbiAgc2FmZnJvbjogMHhlOWE5MzYsXG4gIHNhZmZyb25CcmlnaHQ6IDB4ZmZjZjVjLFxuICB0ZWFsOiAweDFlNmY3MyxcbiAgdGVhbERhcms6IDB4MTQ0ZTUyLFxuICBzYWdlOiAweDNjN2Q0OCxcbiAgc2FnZUJyaWdodDogMHg1MmEzNWUsXG4gIGNyZWFtVGV4dDogJyNmZmY5ZWInLFxuICBpbmtUZXh0OiAnIzMzMWUxMicsXG4gIG11dGVkSW5rOiAnIzZiNDczMCcsXG4gIGdvbGRUZXh0OiAnI2ZmZDc2YicsXG59O1xuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgeyBERUZBVUxUX1NBVkUgfSBmcm9tICcuL2RhdGEnO1xuaW1wb3J0IHR5cGUgeyBTYXZlRGF0YSB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTQVZFX0tFWSA9ICdiYXphYXJfY29pbl9ydXNoX3NhdmVfdjEnO1xuXG5sZXQgY2FjaGVkU2F2ZTogU2F2ZURhdGEgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGh5ZHJhdGVTYXZlKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBhd2FpdCBsb2FkU3RhdGU8UGFydGlhbDxTYXZlRGF0YT4gfCBudWxsPihTQVZFX0tFWSwgbnVsbCk7XG4gICAgaWYgKCFyYXcgfHwgdHlwZW9mIHJhdyAhPT0gJ29iamVjdCcpIHtcbiAgICAgIGNhY2hlZFNhdmUgPSBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgICAgIHJldHVybiBjYWNoZWRTYXZlO1xuICAgIH1cbiAgICBjb25zdCB1cCA9IHJhdy51cGdyYWRlcyAmJiB0eXBlb2YgcmF3LnVwZ3JhZGVzID09PSAnb2JqZWN0JyA/IHJhdy51cGdyYWRlcyA6IHt9O1xuICAgIGNhY2hlZFNhdmUgPSB7XG4gICAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hTY29yZSkgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3LmhpZ2hTY29yZSkpIDogMCxcbiAgICAgIHRvdGFsU2VydmVkOiBOdW1iZXIuaXNGaW5pdGUocmF3LnRvdGFsU2VydmVkKSA/IE1hdGgubWF4KDAsIE51bWJlcihyYXcudG90YWxTZXJ2ZWQpKSA6IDAsXG4gICAgICB0aXBCYW5rQ2VudHM6IE51bWJlci5pc0Zpbml0ZShyYXcudGlwQmFua0NlbnRzKSA/IE1hdGgubWF4KDAsIE51bWJlcihyYXcudGlwQmFua0NlbnRzKSkgOiAwLFxuICAgICAgdXBncmFkZXM6IHtcbiAgICAgICAgYmFubmVyczogTnVtYmVyLmlzRmluaXRlKCh1cCBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikuYmFubmVycylcbiAgICAgICAgICA/IE1hdGgubWluKDMsIE1hdGgubWF4KDAsIE51bWJlcigodXAgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pLmJhbm5lcnMpKSlcbiAgICAgICAgICA6IDAsXG4gICAgICAgIHRyYXlfcG9saXNoOiBOdW1iZXIuaXNGaW5pdGUoKHVwIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KS50cmF5X3BvbGlzaClcbiAgICAgICAgICA/IE1hdGgubWluKDMsIE1hdGgubWF4KDAsIE51bWJlcigodXAgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pLnRyYXlfcG9saXNoKSkpXG4gICAgICAgICAgOiAwLFxuICAgICAgICBjb2luX3Nsb3RzOiBOdW1iZXIuaXNGaW5pdGUoKHVwIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KS5jb2luX3Nsb3RzKVxuICAgICAgICAgID8gTWF0aC5taW4oMywgTWF0aC5tYXgoMCwgTnVtYmVyKCh1cCBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikuY29pbl9zbG90cykpKVxuICAgICAgICAgIDogMCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfSBjYXRjaCB7XG4gICAgY2FjaGVkU2F2ZSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICB9XG4gIHJldHVybiBjYWNoZWRTYXZlO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZ2V0U2F2ZSgpOiBTYXZlRGF0YSB7XG4gIHJldHVybiBjYWNoZWRTYXZlO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcGVyc2lzdFNhdmUobmV4dDogU2F2ZURhdGEpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY2FjaGVkU2F2ZSA9IHtcbiAgICAuLi5uZXh0LFxuICAgIHVwZ3JhZGVzOiB7IC4uLm5leHQudXBncmFkZXMgfSxcbiAgfTtcbiAgdHJ5IHtcbiAgICBhd2FpdCBzYXZlU3RhdGUoU0FWRV9LRVksIGNhY2hlZFNhdmUpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBGYWxsYmFjayBpZ25vcmVkIGluIG9mZmxpbmUvaGVhZGxlc3MgcHJldmlld3NcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGJhemFhckF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgUEFMRVRURSB9IGZyb20gJy4uL2RhdGEnO1xuaW1wb3J0IHsgZm9ybWF0RG9sbGFyRnVsbCB9IGZyb20gJy4uL21hdGgnO1xuaW1wb3J0IHsgZ2V0U2F2ZSB9IGZyb20gJy4uL3N0b3JhZ2UnO1xuaW1wb3J0IHR5cGUgeyBHYW1lTW9kZSB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIFRpdGxlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGF3bmluZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBiYW5uZXJMITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJhbm5lclIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdHJheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0aXBKYXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZGVtb0NvaW5zOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2VbXSA9IFtdO1xuICBwcml2YXRlIHVpUm9vdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbXV0ZUJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzdGFydGluZyA9IGZhbHNlO1xuICBwcml2YXRlIGVsYXBzZWQgPSAwO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnVGl0bGVTY2VuZScgfSk7XG4gIH1cblxuICBwdWJsaWMgaW5pdCgpOiB2b2lkIHtcbiAgICB0aGlzLnN0YXJ0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLmRlbW9Db2lucyA9IFtdO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmJnID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ21hcmtldF9jb3VudGVyJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5hd25pbmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYXduaW5nX3ZhbGFuY2UnKS5zZXRPcmlnaW4oMC41LCAwKTtcbiAgICB0aGlzLmJhbm5lckwgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmFubmVyc19wcm9wJykuc2V0T3JpZ2luKDAuNSwgMCk7XG4gICAgdGhpcy5iYW5uZXJSID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Jhbm5lcnNfcHJvcCcpLnNldE9yaWdpbigwLjUsIDApO1xuICAgIHRoaXMudHJheSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdicmFzc190cmF5Jykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy50aXBKYXIgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndGlwX2phcicpLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gRGVjb3JhdGl2ZSBjb2lucyBnbGlzdGVuaW5nIG9uIHRoZSBicmFzcyB0cmF5IG9uIHRoZSBsaXZlIHRpdGxlIGNvdW50ZXJcbiAgICBjb25zdCBmcmFtZXMgPSBbMywgMiwgMSwgMF07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBmcmFtZXMubGVuZ3RoOyBpKyspIHtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnY29pbnNfc2hlZXQnLCBmcmFtZXNbaV0pLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy5kZW1vQ29pbnMucHVzaChjKTtcbiAgICB9XG5cbiAgICB0aGlzLnVpUm9vdCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyMCk7XG4gICAgdGhpcy5idWlsZFVpKCk7XG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuXG4gICAgY29uc3Qgb25SZXNpemUgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMubGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgb25SZXNpemUpO1xuXG4gICAgLy8gS2V5Ym9hcmQgcXVpY2stc3RhcnRcbiAgICBjb25zdCBvbkVudGVyID0gKCkgPT4gdGhpcy5sYXVuY2hNb2RlKCdydXNoJyk7XG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24tRU5URVInLCBvbkVudGVyKTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsIG9uRW50ZXIpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgb25SZXNpemUpO1xuICAgICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub2ZmKCdrZXlkb3duLUVOVEVSJywgb25FbnRlcik7XG4gICAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vZmYoJ2tleWRvd24tU1BBQ0UnLCBvbkVudGVyKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc3luY0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFVpKCk6IHZvaWQge1xuICAgIHRoaXMudWlSb290LnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCBzYXZlID0gZ2V0U2F2ZSgpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ2MCB8fCB3IDwgNzAwO1xuXG4gICAgLy8gV2FybSBkYXJrIHZpZ25ldHRlIHdhc2ggYmVoaW5kIHRpdGxlIHNpZ24gc28gdGV4dCBwb3BzIGNsZWFubHlcbiAgICBjb25zdCBzY3JpbSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgc2NyaW0uZmlsbFN0eWxlKDB4MmExNjBhLCAwLjM2KTtcbiAgICBzY3JpbS5maWxsUmVjdCgwLCAwLCB3LCBoKTtcbiAgICB0aGlzLnVpUm9vdC5hZGQoc2NyaW0pO1xuXG4gICAgLy8gV29vZGVuIHNpZ25ib2FyZCBwYW5lbFxuICAgIGNvbnN0IHBhbmVsVyA9IE1hdGgubWluKHcgLSAzNiwgY29tcGFjdCA/IDU0MCA6IDYyMCk7XG4gICAgY29uc3QgcGFuZWxIID0gTWF0aC5taW4oaCAtIDMyLCBjb21wYWN0ID8gMjc1IDogMzcwKTtcbiAgICBjb25zdCBjeCA9IHcgLyAyO1xuICAgIGNvbnN0IGN5ID0gaCAvIDIgKyAoY29tcGFjdCA/IDEwIDogOCk7XG5cbiAgICBjb25zdCBjYXJkID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAvLyBEcm9wIHNoYWRvd1xuICAgIGNhcmQuZmlsbFN0eWxlKDB4MWIwZDA1LCAwLjUpO1xuICAgIGNhcmQuZmlsbFJvdW5kZWRSZWN0KGN4IC0gcGFuZWxXIC8gMiArIDYsIGN5IC0gcGFuZWxIIC8gMiArIDgsIHBhbmVsVywgcGFuZWxILCAyMik7XG4gICAgLy8gV2FybSBwYXJjaG1lbnQgZmFjZVxuICAgIGNhcmQuZmlsbFN0eWxlKFBBTEVUVEUucGFyY2htZW50LCAwLjk3KTtcbiAgICBjYXJkLmZpbGxSb3VuZGVkUmVjdChjeCAtIHBhbmVsVyAvIDIsIGN5IC0gcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDIyKTtcbiAgICAvLyBSaWNoIHdvb2RlbiBmcmFtZVxuICAgIGNhcmQubGluZVN0eWxlKDYsIFBBTEVUVEUud29vZE1pZCwgMSk7XG4gICAgY2FyZC5zdHJva2VSb3VuZGVkUmVjdChjeCAtIHBhbmVsVyAvIDIsIGN5IC0gcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDIyKTtcbiAgICBjYXJkLmxpbmVTdHlsZSgyLCBQQUxFVFRFLnNhZmZyb24sIDAuODUpO1xuICAgIGNhcmQuc3Ryb2tlUm91bmRlZFJlY3QoY3ggLSBwYW5lbFcgLyAyICsgOCwgY3kgLSBwYW5lbEggLyAyICsgOCwgcGFuZWxXIC0gMTYsIHBhbmVsSCAtIDE2LCAxNik7XG4gICAgdGhpcy51aVJvb3QuYWRkKGNhcmQpO1xuXG4gICAgLy8gVGl0bGVcbiAgICBjb25zdCB0aXRsZVNpemUgPSBjb21wYWN0ID8gMzYgOiA1MjtcbiAgICBjb25zdCB0aXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSBwYW5lbEggKiAwLjMwLCAnQkFaQUFSIENPSU4gUlVTSCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBgJHt0aXRsZVNpemV9cHhgLFxuICAgICAgICBjb2xvcjogJyM4ZjJlMWInLFxuICAgICAgICBzdHJva2U6ICcjZmZmN2U2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA2LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnVpUm9vdC5hZGQodGl0bGUpO1xuXG4gICAgY29uc3Qgc3VidGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIGN4LFxuICAgICAgICBjeSAtIHBhbmVsSCAqIDAuMTQsXG4gICAgICAgICdDb3VudCBjdXN0b21lciBjb2lucyAmIHJldHVybiBleGFjdCBjaGFuZ2Ugb24gdGhlIGJyYXNzIHRyYXkhJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTRweCcgOiAnMTdweCcsXG4gICAgICAgICAgY29sb3I6IFBBTEVUVEUubXV0ZWRJbmssXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBwYW5lbFcgLSA0OCB9LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy51aVJvb3QuYWRkKHN1YnRpdGxlKTtcblxuICAgIC8vIE1vZGUgQnV0dG9ucyBzaWRlIGJ5IHNpZGVcbiAgICBjb25zdCBidG5XID0gTWF0aC5taW4oMjQwLCAocGFuZWxXIC0gNjApIC8gMik7XG4gICAgY29uc3QgYnRuSCA9IGNvbXBhY3QgPyA3NiA6IDkyO1xuICAgIGNvbnN0IGJ0blkgPSBjeSArIHBhbmVsSCAqIDAuMTE7XG4gICAgY29uc3QgZ2FwID0gMTg7XG5cbiAgICB0aGlzLmNyZWF0ZU1vZGVCdXR0b24oXG4gICAgICBjeCAtIGJ0blcgLyAyIC0gZ2FwIC8gMixcbiAgICAgIGJ0blksXG4gICAgICBidG5XLFxuICAgICAgYnRuSCxcbiAgICAgICdSVVNIIE1PREUnLFxuICAgICAgJ1RpbWVkIFx1MDBCNyBDb21ib3MgJiBUaXBzJyxcbiAgICAgIFBBTEVUVEUudGVycmFjb3R0YSxcbiAgICAgIFBBTEVUVEUudGVycmFjb3R0YURhcmssXG4gICAgICAoKSA9PiB0aGlzLmxhdW5jaE1vZGUoJ3J1c2gnKSxcbiAgICAgIGNvbXBhY3RcbiAgICApO1xuXG4gICAgdGhpcy5jcmVhdGVNb2RlQnV0dG9uKFxuICAgICAgY3ggKyBidG5XIC8gMiArIGdhcCAvIDIsXG4gICAgICBidG5ZLFxuICAgICAgYnRuVyxcbiAgICAgIGJ0bkgsXG4gICAgICAnUkVMQVhFRCBNT0RFJyxcbiAgICAgICdObyBUaW1lciBcdTAwQjcgUHJhY3RpY2UgUGFjZScsXG4gICAgICBQQUxFVFRFLnRlYWwsXG4gICAgICBQQUxFVFRFLnRlYWxEYXJrLFxuICAgICAgKCkgPT4gdGhpcy5sYXVuY2hNb2RlKCdyZWxheGVkJyksXG4gICAgICBjb21wYWN0XG4gICAgKTtcblxuICAgIC8vIEZvb3RlciB0aXAgLyBoaWdoIHNjb3JlIHJpYmJvblxuICAgIGNvbnN0IGlzVG91Y2ggPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpPy5tYXRjaGVzID8/IGZhbHNlO1xuICAgIGNvbnN0IGhpbnRTdHIgPSBpc1RvdWNoXG4gICAgICA/ICdUYXAgb3IgZHJhZyBjb2lucyBvbnRvIHRoZSB0cmF5IFx1MDBCNyBUb3RhbCBzdGF5cyBoaWRkZW4gdW50aWwgU3VibWl0ISdcbiAgICAgIDogJ0RyYWcgb3IgY2xpY2sgY29pbnMgb250byB0aGUgdHJheSBcdTAwQjcgS2V5cyAxXHUyMDEzNSAmIEVudGVyIFx1MDBCNyBUb3RhbCBzdGF5cyBoaWRkZW4hJztcbiAgICBjb25zdCBmb290ZXJUZXh0ID1cbiAgICAgIHNhdmUuaGlnaFNjb3JlID4gMCB8fCBzYXZlLnRpcEJhbmtDZW50cyA+IDBcbiAgICAgICAgPyBgQmVzdCBTY29yZTogJHtzYXZlLmhpZ2hTY29yZX0gICBcdTAwQjcgICBUaXAgSmFyOiAke2Zvcm1hdERvbGxhckZ1bGwoc2F2ZS50aXBCYW5rQ2VudHMpfWBcbiAgICAgICAgOiBoaW50U3RyO1xuXG4gICAgY29uc3QgZm9vdGVyID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjeSArIHBhbmVsSCAqIDAuMzcsIGZvb3RlclRleHQsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiBQQUxFVFRFLm11dGVkSW5rLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBwYW5lbFcgLSA0MCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnVpUm9vdC5hZGQoZm9vdGVyKTtcblxuICAgIC8vIFRvcC1yaWdodCBNdXRlIGJ1dHRvbiAoNDR4NDQrIHRhcCB0YXJnZXQpXG4gICAgY29uc3QgbXV0ZVggPSB3IC0gMzg7XG4gICAgY29uc3QgbXV0ZVkgPSAzMjtcbiAgICBjb25zdCBtdXRlQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIG11dGVCZy5maWxsU3R5bGUoUEFMRVRURS53b29kRGFyaywgMC45KS5maWxsUm91bmRlZFJlY3QobXV0ZVggLSAyNCwgbXV0ZVkgLSAyMiwgNDgsIDQ0LCAxMik7XG4gICAgbXV0ZUJnLmxpbmVTdHlsZSgyLCBQQUxFVFRFLnNhZmZyb24sIDAuOSkuc3Ryb2tlUm91bmRlZFJlY3QobXV0ZVggLSAyNCwgbXV0ZVkgLSAyMiwgNDgsIDQ0LCAxMik7XG4gICAgdGhpcy51aVJvb3QuYWRkKG11dGVCZyk7XG5cbiAgICB0aGlzLm11dGVCdG5UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KG11dGVYLCBtdXRlWSwgYmF6YWFyQXVkaW8uaXNNdXRlZCgpID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcjogUEFMRVRURS5jcmVhbVRleHQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudWlSb290LmFkZCh0aGlzLm11dGVCdG5UZXh0KTtcblxuICAgIGNvbnN0IG11dGVab25lID0gdGhpcy5hZGRcbiAgICAgIC56b25lKG11dGVYLCBtdXRlWSwgNTIsIDQ4KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBtdXRlWm9uZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBiYXphYXJBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgbXV0ZWQgPSBiYXphYXJBdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLm11dGVCdG5UZXh0LnNldFRleHQobXV0ZWQgPyAnXHVEODNEXHVERDA3JyA6ICdcdUQ4M0RcdUREMEEnKTtcbiAgICB9KTtcbiAgICB0aGlzLnVpUm9vdC5hZGQobXV0ZVpvbmUpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVNb2RlQnV0dG9uKFxuICAgIHg6IG51bWJlcixcbiAgICB5OiBudW1iZXIsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICB0aXRsZTogc3RyaW5nLFxuICAgIHN1Yjogc3RyaW5nLFxuICAgIGZpbGxIZXg6IG51bWJlcixcbiAgICBib3JkZXJIZXg6IG51bWJlcixcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkLFxuICAgIGNvbXBhY3Q6IGJvb2xlYW5cbiAgKTogdm9pZCB7XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKHgsIHkpO1xuICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGRyYXcgPSAoaG92ZXI6IGJvb2xlYW4pID0+IHtcbiAgICAgIGcuY2xlYXIoKTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4MjExMTA4LCAwLjM1KS5maWxsUm91bmRlZFJlY3QoLXcgLyAyICsgMywgLWggLyAyICsgNSwgdywgaCwgMTYpO1xuICAgICAgZy5maWxsU3R5bGUoZmlsbEhleCwgaG92ZXIgPyAxIDogMC45NikuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxNik7XG4gICAgICBnLmxpbmVTdHlsZSgzLCBob3ZlciA/IFBBTEVUVEUuc2FmZnJvbkJyaWdodCA6IGJvcmRlckhleCwgMSkuc3Ryb2tlUm91bmRlZFJlY3QoXG4gICAgICAgIC13IC8gMixcbiAgICAgICAgLWggLyAyLFxuICAgICAgICB3LFxuICAgICAgICBoLFxuICAgICAgICAxNlxuICAgICAgKTtcbiAgICB9O1xuICAgIGRyYXcoZmFsc2UpO1xuXG4gICAgY29uc3QgdDEgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLWggKiAwLjE0LCB0aXRsZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMjBweCcgOiAnMjRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjllYicsXG4gICAgICAgIHN0cm9rZTogJyMyYzE3MGInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgdDIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgaCAqIDAuMjIsIHN1Yiwge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxM3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmZlZmM5JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBoaXQgPSB0aGlzLmFkZC56b25lKDAsIDAsIHcsIGgpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBoaXQub24oJ3BvaW50ZXJvdmVyJywgKCkgPT4ge1xuICAgICAgZHJhdyh0cnVlKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7IHRhcmdldHM6IGNvbnRhaW5lciwgc2NhbGU6IDEuMDMsIGR1cmF0aW9uOiA5MCB9KTtcbiAgICB9KTtcbiAgICBoaXQub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiB7XG4gICAgICBkcmF3KGZhbHNlKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7IHRhcmdldHM6IGNvbnRhaW5lciwgc2NhbGU6IDEsIGR1cmF0aW9uOiA5MCB9KTtcbiAgICB9KTtcbiAgICBoaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgYmF6YWFyQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGJhemFhckF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgb25DbGljaygpO1xuICAgIH0pO1xuXG4gICAgY29udGFpbmVyLmFkZChbZywgdDEsIHQyLCBoaXRdKTtcbiAgICB0aGlzLnVpUm9vdC5hZGQoY29udGFpbmVyKTtcbiAgfVxuXG4gIHB1YmxpYyBsYXVuY2hNb2RlKG1vZGU6IEdhbWVNb2RlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc3RhcnRpbmcpIHJldHVybjtcbiAgICB0aGlzLnN0YXJ0aW5nID0gdHJ1ZTtcbiAgICBiYXphYXJBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2NlbmUuc3RhcnQoJ01hcmtldFNjZW5lJywgeyBtb2RlIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgodyAvIDIwNDgsIGggLyAxMDI0KTtcbiAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMikuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICBjb25zdCBhd25pbmdTY2FsZSA9IE1hdGgubWF4KHcgLyA1MDQsIChoICogMC4xOCkgLyAyMDApO1xuICAgIHRoaXMuYXduaW5nLnNldFBvc2l0aW9uKHcgLyAyLCAtMTYpLnNldFNjYWxlKGF3bmluZ1NjYWxlICogMS4wNCwgTWF0aC5taW4oMC42NSwgYXduaW5nU2NhbGUgKiAwLjU1KSk7XG5cbiAgICBjb25zdCBiU2NhbGUgPSBNYXRoLm1pbigwLjgsIHcgLyAxMTAwKTtcbiAgICB0aGlzLmJhbm5lckwuc2V0UG9zaXRpb24odyAqIDAuMjIsIE1hdGgubWF4KDEyLCBoICogMC4wNCkpLnNldFNjYWxlKGJTY2FsZSk7XG4gICAgdGhpcy5iYW5uZXJSLnNldFBvc2l0aW9uKHcgKiAwLjc4LCBNYXRoLm1heCgxMiwgaCAqIDAuMDQpKS5zZXRTY2FsZShiU2NhbGUpO1xuXG4gICAgY29uc3QgdHJheVNpemUgPSBNYXRoLm1pbih3ICogMC4zNCwgaCAqIDAuNDQpO1xuICAgIHRoaXMudHJheS5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41OCkuc2V0U2NhbGUodHJheVNpemUgLyA1MTIpLnNldEFscGhhKDAuOTUpO1xuICAgIHRoaXMudGlwSmFyLnNldFBvc2l0aW9uKHcgKiAwLjE0LCBoICogMC42Mikuc2V0U2NhbGUoKHRyYXlTaXplICogMC40OCkgLyAyNTYpO1xuXG4gICAgY29uc3Qgb2Zmc2V0cyA9IFtcbiAgICAgIFstMC4yMiwgLTAuMTRdLFxuICAgICAgWzAuMTgsIC0wLjE2XSxcbiAgICAgIFstMC4xNCwgMC4xNl0sXG4gICAgICBbMC4yLCAwLjEyXSxcbiAgICBdO1xuICAgIHRoaXMuZGVtb0NvaW5zLmZvckVhY2goKGMsIGkpID0+IHtcbiAgICAgIGNvbnN0IFtveCwgb3ldID0gb2Zmc2V0c1tpXTtcbiAgICAgIGMuc2V0UG9zaXRpb24odGhpcy50cmF5LnggKyBveCAqIHRyYXlTaXplLCB0aGlzLnRyYXkueSArIG95ICogdHJheVNpemUpO1xuICAgICAgYy5zZXRTY2FsZSgodHJheVNpemUgKiAwLjI0KSAvIDUxMik7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ1aWxkVWkoKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZWxhcHNlZCArPSBkZWx0YSAqIDAuMDAxO1xuICAgIC8vIEdlbnRsZSBicmVlemUgc3dheSBvbiBidW50aW5nIGJhbm5lcnNcbiAgICB0aGlzLmJhbm5lckwuc2V0Um90YXRpb24oTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMS42KSAqIDAuMDMpO1xuICAgIHRoaXMuYmFubmVyUi5zZXRSb3RhdGlvbihNYXRoLmNvcyh0aGlzLmVsYXBzZWQgKiAxLjUpICogMC4wMyk7XG4gICAgdGhpcy5zeW5jSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2F2ZSA9IGdldFNhdmUoKTtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogJ3RpdGxlJyxcbiAgICAgICAgbW9kZTogJ3J1c2gnLFxuICAgICAgICBzY29yZTogMCxcbiAgICAgICAgbGl2ZXM6IDMsXG4gICAgICAgIHN0cmVhazogMCxcbiAgICAgICAgYmVzdFN0cmVhazogMCxcbiAgICAgICAgY3VzdG9tZXJzU2VydmVkOiAwLFxuICAgICAgICB0aXBCYW5rQ2VudHM6IHNhdmUudGlwQmFua0NlbnRzLFxuICAgICAgICBldmVudDogJ25vbmUnLFxuICAgICAgICBvcmRlclByaWNlQ2VudHM6IDAsXG4gICAgICAgIG9yZGVyUGFpZENlbnRzOiAwLFxuICAgICAgICBjaGFuZ2VPd2VkQ2VudHM6IDAsXG4gICAgICAgIHRyYXlDb3VudDogMCxcbiAgICAgICAgdHJheVRvdGFsSGlkZGVuOiB0cnVlLFxuICAgICAgICBsYXN0U3VibWl0dGVkVG90YWw6IG51bGwsXG4gICAgICAgIGNvbnN0cmFpbnRMYWJlbDogJycsXG4gICAgICAgIHNob3BPcGVuOiBmYWxzZSxcbiAgICAgICAgdXBncmFkZXM6IHsgLi4uc2F2ZS51cGdyYWRlcyB9LFxuICAgICAgICBwbGF5ZXI6IHsgeDogTWF0aC5yb3VuZCh0aGlzLnNjYWxlLndpZHRoIC8gMiksIHk6IE1hdGgucm91bmQodGhpcy5zY2FsZS5oZWlnaHQgLyAyKSB9LFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICB0aGlzLmVsYXBzZWQgKz0gc2Vjb25kcztcbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4gdGhpcy5zY2VuZS5wYXVzZSgpLFxuICAgICAgcmVzdW1lOiAoKSA9PiB0aGlzLnNjZW5lLnJlc3VtZSgpLFxuICAgICAgc3RhcnRNb2RlOiAobW9kZTogR2FtZU1vZGUpID0+IHRoaXMubGF1bmNoTW9kZShtb2RlKSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHsgREVOT01JTkFUSU9OUywgR09PRFNfSVRFTVMsIFZJUF9HT09EU19JVEVNUyB9IGZyb20gJy4vZGF0YSc7XG5pbXBvcnQgdHlwZSB7XG4gIENvbnN0cmFpbnRTcGVjLFxuICBDdXN0b21lck9yZGVyLFxuICBEZW5vbWluYXRpb25JZCxcbiAgR2FtZU1vZGUsXG4gIE1hcmtldEV2ZW50VHlwZSxcbiAgVHJheUNvdW50cyxcbiAgVXBncmFkZVN0YXRlLFxuICBWYWxpZGF0aW9uUmVzdWx0LFxufSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGZ1bmN0aW9uIGVtcHR5VHJheUNvdW50cygpOiBUcmF5Q291bnRzIHtcbiAgcmV0dXJuIHsgcGVubnk6IDAsIG5pY2tlbDogMCwgZGltZTogMCwgcXVhcnRlcjogMCwgZG9sbGFyOiAwIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRDZW50cyhjZW50czogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3QgYWJzID0gTWF0aC5hYnMoTWF0aC5yb3VuZChjZW50cykpO1xuICBjb25zdCBzaWduID0gY2VudHMgPCAwID8gJy0nIDogJyc7XG4gIGlmIChhYnMgPCAxMDApIHtcbiAgICByZXR1cm4gYCR7c2lnbn0ke2Fic31cdTAwQTJgO1xuICB9XG4gIGNvbnN0IGRvbGxhcnMgPSBNYXRoLmZsb29yKGFicyAvIDEwMCk7XG4gIGNvbnN0IHJlbSA9IGFicyAlIDEwMDtcbiAgcmV0dXJuIGAke3NpZ259JCR7ZG9sbGFyc30uJHtyZW0udG9TdHJpbmcoKS5wYWRTdGFydCgyLCAnMCcpfWA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXREb2xsYXJGdWxsKGNlbnRzOiBudW1iZXIpOiBzdHJpbmcge1xuICBjb25zdCBhYnMgPSBNYXRoLmFicyhNYXRoLnJvdW5kKGNlbnRzKSk7XG4gIGNvbnN0IHNpZ24gPSBjZW50cyA8IDAgPyAnLScgOiAnJztcbiAgY29uc3QgZG9sbGFycyA9IE1hdGguZmxvb3IoYWJzIC8gMTAwKTtcbiAgY29uc3QgcmVtID0gYWJzICUgMTAwO1xuICByZXR1cm4gYCR7c2lnbn0kJHtkb2xsYXJzfS4ke3JlbS50b1N0cmluZygpLnBhZFN0YXJ0KDIsICcwJyl9YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRvdGFsVHJheUNlbnRzKGNvdW50czogVHJheUNvdW50cyk6IG51bWJlciB7XG4gIHJldHVybiAoXG4gICAgY291bnRzLnBlbm55ICogMSArXG4gICAgY291bnRzLm5pY2tlbCAqIDUgK1xuICAgIGNvdW50cy5kaW1lICogMTAgK1xuICAgIGNvdW50cy5xdWFydGVyICogMjUgK1xuICAgIGNvdW50cy5kb2xsYXIgKiAxMDBcbiAgKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHRvdGFsVHJheUNvaW5zKGNvdW50czogVHJheUNvdW50cyk6IG51bWJlciB7XG4gIHJldHVybiAoXG4gICAgY291bnRzLnBlbm55ICtcbiAgICBjb3VudHMubmlja2VsICtcbiAgICBjb3VudHMuZGltZSArXG4gICAgY291bnRzLnF1YXJ0ZXIgK1xuICAgIGNvdW50cy5kb2xsYXJcbiAgKTtcbn1cblxuLyoqXG4gKiBFeGFjdCBEUCBtaW5pbXVtIGNvaW4gY291bnQgZm9yIGEgdGFyZ2V0IGNlbnQgdmFsdWUgZ2l2ZW4gYSByZWdpc3RlciBjb25zdHJhaW50LlxuICogUmV0dXJucyBudWxsIGlmIGltcG9zc2libGUuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjb21wdXRlT3B0aW1hbENvaW5Db3VudChcbiAgdGFyZ2V0Q2VudHM6IG51bWJlcixcbiAgY29uc3RyYWludDogQ29uc3RyYWludFNwZWNcbik6IG51bWJlciB8IG51bGwge1xuICBpZiAodGFyZ2V0Q2VudHMgPCAwKSByZXR1cm4gbnVsbDtcbiAgaWYgKHRhcmdldENlbnRzID09PSAwKSB7XG4gICAgaWYgKGNvbnN0cmFpbnQudHlwZSA9PT0gJ21pbl9uaWNrZWxzJyAmJiAoY29uc3RyYWludC5saW1pdCA/PyAwKSA+IDApIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgICByZXR1cm4gMDtcbiAgfVxuXG4gIGNvbnN0IGFsbG93ZWQ6IERlbm9taW5hdGlvbklkW10gPSBbJ3Blbm55JywgJ25pY2tlbCcsICdkaW1lJywgJ3F1YXJ0ZXInLCAnZG9sbGFyJ10uZmlsdGVyKFxuICAgIChpZCkgPT4ge1xuICAgICAgaWYgKGNvbnN0cmFpbnQudHlwZSA9PT0gJ25vX3F1YXJ0ZXJzJyAmJiBpZCA9PT0gJ3F1YXJ0ZXInKSByZXR1cm4gZmFsc2U7XG4gICAgICBpZiAoY29uc3RyYWludC50eXBlID09PSAnbm9fZGltZXMnICYmIGlkID09PSAnZGltZScpIHJldHVybiBmYWxzZTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cbiAgKSBhcyBEZW5vbWluYXRpb25JZFtdO1xuXG4gIGNvbnN0IHZhbHVlczogUmVjb3JkPERlbm9taW5hdGlvbklkLCBudW1iZXI+ID0ge1xuICAgIHBlbm55OiAxLFxuICAgIG5pY2tlbDogNSxcbiAgICBkaW1lOiAxMCxcbiAgICBxdWFydGVyOiAyNSxcbiAgICBkb2xsYXI6IDEwMCxcbiAgfTtcblxuICBpZiAoY29uc3RyYWludC50eXBlID09PSAnbWluX25pY2tlbHMnKSB7XG4gICAgY29uc3QgbWluTiA9IGNvbnN0cmFpbnQubGltaXQgPz8gMztcbiAgICBjb25zdCByZW0gPSB0YXJnZXRDZW50cyAtIG1pbk4gKiA1O1xuICAgIGlmIChyZW0gPCAwKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBzdWIgPSBjb21wdXRlVW5jb25zdHJhaW5lZE1pbihyZW0sIGFsbG93ZWQsIHZhbHVlcyk7XG4gICAgcmV0dXJuIHN1YiA9PT0gbnVsbCA/IG51bGwgOiBtaW5OICsgc3ViO1xuICB9XG5cbiAgaWYgKGNvbnN0cmFpbnQudHlwZSA9PT0gJ21heF9kaW1lcycpIHtcbiAgICBjb25zdCBtYXhEID0gY29uc3RyYWludC5saW1pdCA/PyAyO1xuICAgIGNvbnN0IHdpdGhvdXREaW1lcyA9IGFsbG93ZWQuZmlsdGVyKChpZCkgPT4gaWQgIT09ICdkaW1lJyk7XG4gICAgbGV0IGJlc3QgPSBJbmZpbml0eTtcbiAgICBmb3IgKGxldCBkID0gMDsgZCA8PSBtYXhEOyBkKyspIHtcbiAgICAgIGNvbnN0IHJlbSA9IHRhcmdldENlbnRzIC0gZCAqIDEwO1xuICAgICAgaWYgKHJlbSA8IDApIGJyZWFrO1xuICAgICAgY29uc3Qgc3ViID0gY29tcHV0ZVVuY29uc3RyYWluZWRNaW4ocmVtLCB3aXRob3V0RGltZXMsIHZhbHVlcyk7XG4gICAgICBpZiAoc3ViICE9PSBudWxsICYmIGQgKyBzdWIgPCBiZXN0KSB7XG4gICAgICAgIGJlc3QgPSBkICsgc3ViO1xuICAgICAgfVxuICAgIH1cbiAgICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKGJlc3QpID8gYmVzdCA6IG51bGw7XG4gIH1cblxuICByZXR1cm4gY29tcHV0ZVVuY29uc3RyYWluZWRNaW4odGFyZ2V0Q2VudHMsIGFsbG93ZWQsIHZhbHVlcyk7XG59XG5cbmZ1bmN0aW9uIGNvbXB1dGVVbmNvbnN0cmFpbmVkTWluKFxuICB0YXJnZXQ6IG51bWJlcixcbiAgYWxsb3dlZDogRGVub21pbmF0aW9uSWRbXSxcbiAgdmFsdWVzOiBSZWNvcmQ8RGVub21pbmF0aW9uSWQsIG51bWJlcj5cbik6IG51bWJlciB8IG51bGwge1xuICBjb25zdCBkcCA9IG5ldyBJbnQzMkFycmF5KHRhcmdldCArIDEpO1xuICBkcC5maWxsKDk5OTk5OSk7XG4gIGRwWzBdID0gMDtcbiAgZm9yIChjb25zdCBpZCBvZiBhbGxvd2VkKSB7XG4gICAgY29uc3QgdiA9IHZhbHVlc1tpZF07XG4gICAgZm9yIChsZXQgYyA9IHY7IGMgPD0gdGFyZ2V0OyBjKyspIHtcbiAgICAgIGlmIChkcFtjIC0gdl0gKyAxIDwgZHBbY10pIHtcbiAgICAgICAgZHBbY10gPSBkcFtjIC0gdl0gKyAxO1xuICAgICAgfVxuICAgIH1cbiAgfVxuICByZXR1cm4gZHBbdGFyZ2V0XSA+PSA5OTk5OTkgPyBudWxsIDogZHBbdGFyZ2V0XTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHZhbGlkYXRlVHJheShcbiAgY291bnRzOiBUcmF5Q291bnRzLFxuICBleHBlY3RlZENlbnRzOiBudW1iZXIsXG4gIGNvbnN0cmFpbnQ6IENvbnN0cmFpbnRTcGVjXG4pOiBWYWxpZGF0aW9uUmVzdWx0IHtcbiAgY29uc3QgdG90YWwgPSB0b3RhbFRyYXlDZW50cyhjb3VudHMpO1xuICBjb25zdCBjb2luQ291bnQgPSB0b3RhbFRyYXlDb2lucyhjb3VudHMpO1xuICBjb25zdCBvcHRpbWFsID0gY29tcHV0ZU9wdGltYWxDb2luQ291bnQoZXhwZWN0ZWRDZW50cywgY29uc3RyYWludCkgPz8gY29pbkNvdW50O1xuXG4gIC8vIDEuIENoZWNrIGV4YWN0IGNlbnQgdG90YWwgZmlyc3RcbiAgaWYgKHRvdGFsIDwgZXhwZWN0ZWRDZW50cykge1xuICAgIGNvbnN0IGRpZmYgPSBleHBlY3RlZENlbnRzIC0gdG90YWw7XG4gICAgcmV0dXJuIHtcbiAgICAgIG9rOiBmYWxzZSxcbiAgICAgIHRvdGFsQ2VudHM6IHRvdGFsLFxuICAgICAgZXhwZWN0ZWRDZW50cyxcbiAgICAgIGNvaW5Db3VudCxcbiAgICAgIG9wdGltYWxDb2luQ291bnQ6IG9wdGltYWwsXG4gICAgICByZWFzb246ICdzaG9ydCcsXG4gICAgICBmZWVkYmFja1RpdGxlOiBgU2hvcnQgYnkgJHtmb3JtYXRDZW50cyhkaWZmKX0hYCxcbiAgICAgIGZlZWRiYWNrRGV0YWlsOiBgVHJheSBoYXMgJHtmb3JtYXRDZW50cyh0b3RhbCl9LCBvd2VkICR7Zm9ybWF0Q2VudHMoZXhwZWN0ZWRDZW50cyl9LiBBZGQgJHtmb3JtYXRDZW50cyhkaWZmKX0gbW9yZS5gLFxuICAgIH07XG4gIH1cbiAgaWYgKHRvdGFsID4gZXhwZWN0ZWRDZW50cykge1xuICAgIGNvbnN0IGRpZmYgPSB0b3RhbCAtIGV4cGVjdGVkQ2VudHM7XG4gICAgcmV0dXJuIHtcbiAgICAgIG9rOiBmYWxzZSxcbiAgICAgIHRvdGFsQ2VudHM6IHRvdGFsLFxuICAgICAgZXhwZWN0ZWRDZW50cyxcbiAgICAgIGNvaW5Db3VudCxcbiAgICAgIG9wdGltYWxDb2luQ291bnQ6IG9wdGltYWwsXG4gICAgICByZWFzb246ICdvdmVyJyxcbiAgICAgIGZlZWRiYWNrVGl0bGU6IGBPdmVycGFpZCBieSAke2Zvcm1hdENlbnRzKGRpZmYpfSFgLFxuICAgICAgZmVlZGJhY2tEZXRhaWw6IGBUcmF5IGhhcyAke2Zvcm1hdENlbnRzKHRvdGFsKX0sIG93ZWQgJHtmb3JtYXRDZW50cyhleHBlY3RlZENlbnRzKX0uIFJlbW92ZSAke2Zvcm1hdENlbnRzKGRpZmYpfS5gLFxuICAgIH07XG4gIH1cblxuICAvLyAyLiBDaGVjayBzcGVjaWZpYyByZWdpc3RlciBydWxlXG4gIGlmIChjb25zdHJhaW50LnR5cGUgPT09ICdub19xdWFydGVycycgJiYgY291bnRzLnF1YXJ0ZXIgPiAwKSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIG9rOiBmYWxzZSxcbiAgICAgIHRvdGFsQ2VudHM6IHRvdGFsLFxuICAgICAgZXhwZWN0ZWRDZW50cyxcbiAgICAgIGNvaW5Db3VudCxcbiAgICAgIG9wdGltYWxDb2luQ291bnQ6IG9wdGltYWwsXG4gICAgICByZWFzb246ICdjb25zdHJhaW50X3J1bGUnLFxuICAgICAgZmVlZGJhY2tUaXRsZTogJ05vIFF1YXJ0ZXJzIExlZnQhJyxcbiAgICAgIGZlZWRiYWNrRGV0YWlsOiBgRXhhY3QgJHtmb3JtYXRDZW50cyh0b3RhbCl9LCBidXQgcXVhcnRlcnMgYXJlIG91dCBvZiBzdG9jay4gVXNlIG90aGVyIGNvaW5zIWAsXG4gICAgfTtcbiAgfVxuICBpZiAoY29uc3RyYWludC50eXBlID09PSAnbm9fZGltZXMnICYmIGNvdW50cy5kaW1lID4gMCkge1xuICAgIHJldHVybiB7XG4gICAgICBvazogZmFsc2UsXG4gICAgICB0b3RhbENlbnRzOiB0b3RhbCxcbiAgICAgIGV4cGVjdGVkQ2VudHMsXG4gICAgICBjb2luQ291bnQsXG4gICAgICBvcHRpbWFsQ29pbkNvdW50OiBvcHRpbWFsLFxuICAgICAgcmVhc29uOiAnY29uc3RyYWludF9ydWxlJyxcbiAgICAgIGZlZWRiYWNrVGl0bGU6ICdObyBEaW1lcyBMZWZ0IScsXG4gICAgICBmZWVkYmFja0RldGFpbDogYEV4YWN0ICR7Zm9ybWF0Q2VudHModG90YWwpfSwgYnV0IGRpbWVzIGFyZSBvdXQgb2Ygc3RvY2suIFN3YXAgdGhlbSBvdXQhYCxcbiAgICB9O1xuICB9XG4gIGlmIChjb25zdHJhaW50LnR5cGUgPT09ICdtYXhfZGltZXMnICYmIGNvdW50cy5kaW1lID4gKGNvbnN0cmFpbnQubGltaXQgPz8gMikpIHtcbiAgICBjb25zdCBsaW0gPSBjb25zdHJhaW50LmxpbWl0ID8/IDI7XG4gICAgcmV0dXJuIHtcbiAgICAgIG9rOiBmYWxzZSxcbiAgICAgIHRvdGFsQ2VudHM6IHRvdGFsLFxuICAgICAgZXhwZWN0ZWRDZW50cyxcbiAgICAgIGNvaW5Db3VudCxcbiAgICAgIG9wdGltYWxDb2luQ291bnQ6IG9wdGltYWwsXG4gICAgICByZWFzb246ICdjb25zdHJhaW50X3J1bGUnLFxuICAgICAgZmVlZGJhY2tUaXRsZTogYE1heCAke2xpbX0gRGltZXMgQWxsb3dlZCFgLFxuICAgICAgZmVlZGJhY2tEZXRhaWw6IGBZb3UgdXNlZCAke2NvdW50cy5kaW1lfSBkaW1lcy4gS2VlcCBkaW1lcyB0byAke2xpbX0gb3IgZmV3ZXIhYCxcbiAgICB9O1xuICB9XG4gIGlmIChjb25zdHJhaW50LnR5cGUgPT09ICdtaW5fbmlja2VscycgJiYgY291bnRzLm5pY2tlbCA8IChjb25zdHJhaW50LmxpbWl0ID8/IDMpKSB7XG4gICAgY29uc3QgbGltID0gY29uc3RyYWludC5saW1pdCA/PyAzO1xuICAgIHJldHVybiB7XG4gICAgICBvazogZmFsc2UsXG4gICAgICB0b3RhbENlbnRzOiB0b3RhbCxcbiAgICAgIGV4cGVjdGVkQ2VudHMsXG4gICAgICBjb2luQ291bnQsXG4gICAgICBvcHRpbWFsQ29pbkNvdW50OiBvcHRpbWFsLFxuICAgICAgcmVhc29uOiAnY29uc3RyYWludF9ydWxlJyxcbiAgICAgIGZlZWRiYWNrVGl0bGU6IGBVc2UgQXQgTGVhc3QgJHtsaW19IE5pY2tlbHMhYCxcbiAgICAgIGZlZWRiYWNrRGV0YWlsOiBgWW91IHVzZWQgJHtjb3VudHMubmlja2VsfSBuaWNrZWxzLiBDdXN0b21lciBhc2tlZCBmb3IgJHtsaW19KyBuaWNrZWxzIWAsXG4gICAgfTtcbiAgfVxuXG4gIC8vIDMuIENoZWNrIGZld2VzdC1jb2lucyBjb25zdHJhaW50IChlbmZvcmNlZCB3aGVuIGNvbnN0cmFpbnQgaXMgJ2Zld2VzdCcpXG4gIGlmIChjb25zdHJhaW50LnR5cGUgPT09ICdmZXdlc3QnICYmIGNvaW5Db3VudCA+IG9wdGltYWwpIHtcbiAgICByZXR1cm4ge1xuICAgICAgb2s6IGZhbHNlLFxuICAgICAgdG90YWxDZW50czogdG90YWwsXG4gICAgICBleHBlY3RlZENlbnRzLFxuICAgICAgY29pbkNvdW50LFxuICAgICAgb3B0aW1hbENvaW5Db3VudDogb3B0aW1hbCxcbiAgICAgIHJlYXNvbjogJ2NvbnN0cmFpbnRfY291bnQnLFxuICAgICAgZmVlZGJhY2tUaXRsZTogJ1VzZSBGZXdlciBDb2lucyEnLFxuICAgICAgZmVlZGJhY2tEZXRhaWw6IGBFeGFjdCAke2Zvcm1hdENlbnRzKHRvdGFsKX0sIGJ1dCB1c2VkICR7Y29pbkNvdW50fSBwaWVjZXMuIEZld2VzdCBpcyAke29wdGltYWx9IWAsXG4gICAgfTtcbiAgfVxuXG4gIGNvbnN0IG9wdGltYWxCb251cyA9IGNvaW5Db3VudCA9PT0gb3B0aW1hbCA/ICdPcHRpbWFsIGNvdW50IScgOiAnUnVsZSBzYXRpc2ZpZWQhJztcbiAgcmV0dXJuIHtcbiAgICBvazogdHJ1ZSxcbiAgICB0b3RhbENlbnRzOiB0b3RhbCxcbiAgICBleHBlY3RlZENlbnRzLFxuICAgIGNvaW5Db3VudCxcbiAgICBvcHRpbWFsQ29pbkNvdW50OiBvcHRpbWFsLFxuICAgIHJlYXNvbjogJ2V4YWN0JyxcbiAgICBmZWVkYmFja1RpdGxlOiBgRXhhY3QgQ2hhbmdlOiAke2Zvcm1hdENlbnRzKHRvdGFsKX0hYCxcbiAgICBmZWVkYmFja0RldGFpbDogYCR7b3B0aW1hbEJvbnVzfSAoJHtjb2luQ291bnR9ICR7Y29pbkNvdW50ID09PSAxID8gJ3BpZWNlJyA6ICdwaWVjZXMnfSlgLFxuICB9O1xufVxuXG4vKiogQnJlYWsgYSBwYXltZW50IGFtb3VudCBpbnRvIGEgcmVhbGlzdGljIHZpc3VhbCBwaWxlIG9mIGJpbGxzL2NvaW5zICovXG5leHBvcnQgZnVuY3Rpb24gYnVpbGRQYXltZW50QnJlYWtkb3duKHBhaWRDZW50czogbnVtYmVyKTogRGVub21pbmF0aW9uSWRbXSB7XG4gIGNvbnN0IHJlc3VsdDogRGVub21pbmF0aW9uSWRbXSA9IFtdO1xuICBsZXQgcmVtID0gcGFpZENlbnRzO1xuICBjb25zdCBvcmRlcjogRGVub21pbmF0aW9uSWRbXSA9IFsnZG9sbGFyJywgJ3F1YXJ0ZXInLCAnZGltZScsICduaWNrZWwnLCAncGVubnknXTtcbiAgZm9yIChjb25zdCBpZCBvZiBvcmRlcikge1xuICAgIGNvbnN0IHZhbCA9IERFTk9NSU5BVElPTlMuZmluZCgoZCkgPT4gZC5pZCA9PT0gaWQpIS5jZW50cztcbiAgICB3aGlsZSAocmVtID49IHZhbCAmJiByZXN1bHQubGVuZ3RoIDwgNykge1xuICAgICAgcmVzdWx0LnB1c2goaWQpO1xuICAgICAgcmVtIC09IHZhbDtcbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlc3VsdDtcbn1cblxuY29uc3QgQ1VTVE9NRVJfTkFNRVMgPSBbXG4gICdOYWRpYScsXG4gICdCYWtlciBUb21hcycsXG4gICdSb3lhbCBFbnZveScsXG4gICdQaXAgdGhlIEJhcmQnLFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdlbmVyYXRlT3JkZXIoXG4gIG9yZGVyTnVtYmVyOiBudW1iZXIsXG4gIG1vZGU6IEdhbWVNb2RlLFxuICBhY3RpdmVFdmVudDogTWFya2V0RXZlbnRUeXBlLFxuICB1cGdyYWRlczogVXBncmFkZVN0YXRlXG4pOiBDdXN0b21lck9yZGVyIHtcbiAgY29uc3QgaXNWaXAgPSBhY3RpdmVFdmVudCA9PT0gJ3ZpcCc7XG4gIGNvbnN0IGlzTXVzaWNpYW4gPSBhY3RpdmVFdmVudCA9PT0gJ211c2ljaWFuJztcblxuICBjb25zdCBwb29sID0gaXNWaXAgPyBWSVBfR09PRFNfSVRFTVMgOiBHT09EU19JVEVNUztcbiAgY29uc3QgaXRlbSA9IHBvb2xbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogcG9vbC5sZW5ndGgpXTtcblxuICAvLyBDaG9vc2UgY3VzdG9tZXIgcG9ydHJhaXRcbiAgbGV0IGN1c3RvbWVyRnJhbWUgPSBNYXRoLnJhbmRvbSgpIDwgMC41ID8gMCA6IDE7XG4gIGlmIChpc1ZpcCkgY3VzdG9tZXJGcmFtZSA9IDI7XG4gIGVsc2UgaWYgKGlzTXVzaWNpYW4pIGN1c3RvbWVyRnJhbWUgPSAzO1xuXG4gIC8vIERpZmZpY3VsdHkgc2NhbGVzIHNtb290aGx5IHdpdGggb3JkZXJOdW1iZXJcbiAgbGV0IHByaWNlQ2VudHM6IG51bWJlcjtcbiAgbGV0IHBhaWRDZW50czogbnVtYmVyO1xuXG4gIGlmIChpc1ZpcCkge1xuICAgIC8vIFJveWFsIFZJUCBwYXlzIHdpdGggJDMuMDAgb3IgJDQuMDAgZm9yIGEgZmFuY3kgaXRlbVxuICAgIGNvbnN0IHN0ZXBzID0gWzEyNSwgMTM1LCAxNDIsIDE1OCwgMTY1LCAxNzMsIDE4NSwgMjE1LCAyMzIsIDI0OF07XG4gICAgcHJpY2VDZW50cyA9IHN0ZXBzW01hdGguZmxvb3IoTWF0aC5yYW5kb20oKSAqIHN0ZXBzLmxlbmd0aCldO1xuICAgIHBhaWRDZW50cyA9IHByaWNlQ2VudHMgPCAyMDAgPyAzMDAgOiA0MDA7XG4gIH0gZWxzZSBpZiAob3JkZXJOdW1iZXIgPD0gMikge1xuICAgIC8vIEZyaWVuZGx5IHdhcm0tdXAgb3JkZXJzOiBjbGVhbiA1YyBtdWx0aXBsZXMgcGFpZCB3aXRoICQxLjAwIG9yIDc1Y1xuICAgIGNvbnN0IGVhc3lQcmljZXMgPSBbMzUsIDQ1LCA1NSwgNjAsIDY1LCA3MCwgNzUsIDgwLCA4NV07XG4gICAgcHJpY2VDZW50cyA9IGVhc3lQcmljZXNbTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogZWFzeVByaWNlcy5sZW5ndGgpXTtcbiAgICBwYWlkQ2VudHMgPSAxMDA7XG4gIH0gZWxzZSBpZiAob3JkZXJOdW1iZXIgPD0gNSkge1xuICAgIC8vIEludHJvZHVjZSBwZW5uaWVzIGFuZCAkMS4yNSAvICQxLjUwIC8gJDIuMDAgcGF5bWVudHNcbiAgICBwcmljZUNlbnRzID0gMjUgKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAxMTUpOyAvLyAyNS4uMTM5XG4gICAgaWYgKHByaWNlQ2VudHMgPCA3NSAmJiBNYXRoLnJhbmRvbSgpIDwgMC40KSB7XG4gICAgICBwYWlkQ2VudHMgPSAxMDA7XG4gICAgfSBlbHNlIGlmIChwcmljZUNlbnRzIDwgMTAwKSB7XG4gICAgICBwYWlkQ2VudHMgPSBNYXRoLnJhbmRvbSgpIDwgMC43ID8gMTAwIDogMTI1O1xuICAgIH0gZWxzZSB7XG4gICAgICBwYWlkQ2VudHMgPSBNYXRoLnJhbmRvbSgpIDwgMC42ID8gMTUwIDogMjAwO1xuICAgIH1cbiAgfSBlbHNlIHtcbiAgICAvLyBGdWxsIEdyYWRlIDIvMyBiYXphYXIgY2hhbGxlbmdlOiBleGFjdCBjZW50cyB1cCB0byAkMi4wMCtcbiAgICBwcmljZUNlbnRzID0gMzIgKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAxNTUpOyAvLyAzMi4uMTg2XG4gICAgaWYgKHByaWNlQ2VudHMgPCAxMDApIHtcbiAgICAgIHBhaWRDZW50cyA9IE1hdGgucmFuZG9tKCkgPCAwLjUgPyAxMDAgOiAxNTA7XG4gICAgfSBlbHNlIHtcbiAgICAgIHBhaWRDZW50cyA9IE1hdGgucmFuZG9tKCkgPCAwLjU1ID8gMjAwIDogMjUwO1xuICAgIH1cbiAgfVxuXG4gIC8vIEVuc3VyZSBub24temVybyBjaGFuZ2VcbiAgaWYgKHBhaWRDZW50cyA8PSBwcmljZUNlbnRzKSB7XG4gICAgcGFpZENlbnRzID0gTWF0aC5jZWlsKChwcmljZUNlbnRzICsgMTUpIC8gNTApICogNTA7XG4gIH1cbiAgY29uc3QgY2hhbmdlT3dlZENlbnRzID0gcGFpZENlbnRzIC0gcHJpY2VDZW50cztcblxuICAvLyBQaWNrIGEgY29pbiBjb25zdHJhaW50IChvcmRlciAxICYgMiBhcmUgYWx3YXlzIEZld2VzdCBDb2lucylcbiAgbGV0IGNvbnN0cmFpbnQ6IENvbnN0cmFpbnRTcGVjID0ge1xuICAgIHR5cGU6ICdmZXdlc3QnLFxuICAgIGxhYmVsOiAnRmV3ZXN0IENvaW5zJyxcbiAgICBzaG9ydEhpbnQ6ICdVc2UgdGhlIG1pbmltdW0gbnVtYmVyIG9mIGNvaW5zL2JpbGxzJyxcbiAgfTtcblxuICBpZiAob3JkZXJOdW1iZXIgPj0gMyAmJiBNYXRoLnJhbmRvbSgpIDwgMC40OCkge1xuICAgIGNvbnN0IGNhbmRpZGF0ZXM6IENvbnN0cmFpbnRTcGVjW10gPSBbXTtcbiAgICBpZiAoY2hhbmdlT3dlZENlbnRzID49IDI1ICYmIGNoYW5nZU93ZWRDZW50cyA8PSAxMTUpIHtcbiAgICAgIGNhbmRpZGF0ZXMucHVzaCh7XG4gICAgICAgIHR5cGU6ICdub19xdWFydGVycycsXG4gICAgICAgIGxhYmVsOiAnTm8gUXVhcnRlcnMgTGVmdCEnLFxuICAgICAgICBzaG9ydEhpbnQ6ICdRdWFydGVyIHNsb3QgZW1wdHkgXHUyMDE0IHVzZSBkaW1lcywgbmlja2VscyAmIHBlbm5pZXMnLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmIChjaGFuZ2VPd2VkQ2VudHMgPj0gMjAgJiYgY2hhbmdlT3dlZENlbnRzIDw9IDk1KSB7XG4gICAgICBjYW5kaWRhdGVzLnB1c2goe1xuICAgICAgICB0eXBlOiAnbm9fZGltZXMnLFxuICAgICAgICBsYWJlbDogJ05vIERpbWVzIExlZnQhJyxcbiAgICAgICAgc2hvcnRIaW50OiAnRGltZSBzbG90IGVtcHR5IFx1MjAxNCB1c2UgcXVhcnRlcnMsIG5pY2tlbHMgJiBwZW5uaWVzJyxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAoY2hhbmdlT3dlZENlbnRzID49IDI1ICYmIGNoYW5nZU93ZWRDZW50cyA8PSAxNDApIHtcbiAgICAgIGNhbmRpZGF0ZXMucHVzaCh7XG4gICAgICAgIHR5cGU6ICdtYXhfZGltZXMnLFxuICAgICAgICBsaW1pdDogMSxcbiAgICAgICAgbGFiZWw6ICdNYXggMSBEaW1lJyxcbiAgICAgICAgc2hvcnRIaW50OiAnVXNlIGF0IG1vc3QgMSBkaW1lIGluIHlvdXIgY2hhbmdlJyxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAoY2hhbmdlT3dlZENlbnRzID49IDIwICYmIGNoYW5nZU93ZWRDZW50cyA8PSA5MCkge1xuICAgICAgY2FuZGlkYXRlcy5wdXNoKHtcbiAgICAgICAgdHlwZTogJ21pbl9uaWNrZWxzJyxcbiAgICAgICAgbGltaXQ6IDMsXG4gICAgICAgIGxhYmVsOiAnVXNlIDMrIE5pY2tlbHMnLFxuICAgICAgICBzaG9ydEhpbnQ6ICdJbmNsdWRlIGF0IGxlYXN0IDMgbmlja2VscyBpbiB0aGUgdHJheScsXG4gICAgICB9KTtcbiAgICB9XG4gICAgaWYgKGNhbmRpZGF0ZXMubGVuZ3RoID4gMCkge1xuICAgICAgY29uc3QgcGlja2VkID0gY2FuZGlkYXRlc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBjYW5kaWRhdGVzLmxlbmd0aCldO1xuICAgICAgaWYgKGNvbXB1dGVPcHRpbWFsQ29pbkNvdW50KGNoYW5nZU93ZWRDZW50cywgcGlja2VkKSAhPT0gbnVsbCkge1xuICAgICAgICBjb25zdHJhaW50ID0gcGlja2VkO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IG9wdGltYWxDb2luQ291bnQgPSBjb21wdXRlT3B0aW1hbENvaW5Db3VudChjaGFuZ2VPd2VkQ2VudHMsIGNvbnN0cmFpbnQpID8/IDE7XG4gIGNvbnN0IGJhc2VUaW1lID0gbW9kZSA9PT0gJ3J1c2gnID8gTWF0aC5tYXgoMTgsIDMwIC0gTWF0aC5mbG9vcihvcmRlck51bWJlciAvIDMpICogMikgOiAwO1xuICBjb25zdCBib251c1RpbWUgPSB1cGdyYWRlcy5jb2luX3Nsb3RzICogNjtcblxuICByZXR1cm4ge1xuICAgIG9yZGVyTnVtYmVyLFxuICAgIGN1c3RvbWVyRnJhbWUsXG4gICAgY3VzdG9tZXJOYW1lOiBDVVNUT01FUl9OQU1FU1tjdXN0b21lckZyYW1lXSxcbiAgICBpdGVtLFxuICAgIHByaWNlQ2VudHMsXG4gICAgcGFpZENlbnRzLFxuICAgIGNoYW5nZU93ZWRDZW50cyxcbiAgICBwYXltZW50QnJlYWtkb3duOiBidWlsZFBheW1lbnRCcmVha2Rvd24ocGFpZENlbnRzKSxcbiAgICBjb25zdHJhaW50LFxuICAgIGV2ZW50OiBhY3RpdmVFdmVudCxcbiAgICB0aW1lTGltaXRTZWM6IG1vZGUgPT09ICdydXNoJyA/IGJhc2VUaW1lICsgYm9udXNUaW1lIDogMCxcbiAgICBvcHRpbWFsQ29pbkNvdW50LFxuICB9O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IGJhemFhckF1ZGlvIH0gZnJvbSAnLi4vYXVkaW8nO1xuaW1wb3J0IHsgREVOT01fQllfSUQsIERFTk9NSU5BVElPTlMsIFBBTEVUVEUsIFVQR1JBREVTIH0gZnJvbSAnLi4vZGF0YSc7XG5pbXBvcnQge1xuICBlbXB0eVRyYXlDb3VudHMsXG4gIGZvcm1hdENlbnRzLFxuICBmb3JtYXREb2xsYXJGdWxsLFxuICBnZW5lcmF0ZU9yZGVyLFxuICB0b3RhbFRyYXlDZW50cyxcbiAgdmFsaWRhdGVUcmF5LFxufSBmcm9tICcuLi9tYXRoJztcbmltcG9ydCB7IGdldFNhdmUsIHBlcnNpc3RTYXZlIH0gZnJvbSAnLi4vc3RvcmFnZSc7XG5pbXBvcnQgdHlwZSB7XG4gIEN1c3RvbWVyT3JkZXIsXG4gIERlbm9taW5hdGlvbklkLFxuICBHYW1lTW9kZSxcbiAgTWFya2V0RXZlbnRUeXBlLFxuICBUcmF5Q291bnRzLFxuICBVcGdyYWRlSWQsXG4gIFVwZ3JhZGVTdGF0ZSxcbiAgVmFsaWRhdGlvblJlc3VsdCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgVHJheVBpZWNlIHtcbiAgaWQ6IERlbm9taW5hdGlvbklkO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgc2hhZG93OiBQaGFzZXIuR2FtZU9iamVjdHMuRWxsaXBzZTtcbiAgcmVsWDogbnVtYmVyOyAvLyBub3JtYWxpemVkIG9mZnNldCBmcm9tIHRyYXkgY2VudGVyICgtMS4uMSlcbiAgcmVsWTogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgRHJhd2VyU2xvdFZpc3VhbCB7XG4gIGlkOiBEZW5vbWluYXRpb25JZDtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBiZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBpY29uOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGxhYmVsOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgb3V0QmFkZ2U6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGhpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xufVxuXG5leHBvcnQgY2xhc3MgTWFya2V0U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICAvLyBSdW4gc3RhdGVcbiAgcHJpdmF0ZSBtb2RlOiBHYW1lTW9kZSA9ICdydXNoJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSAzO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgYmVzdFN0cmVhayA9IDA7XG4gIHByaXZhdGUgY3VzdG9tZXJzU2VydmVkID0gMDtcbiAgcHJpdmF0ZSB3YXZlVGFyZ2V0ID0gNjtcbiAgcHJpdmF0ZSB3YXZlTnVtYmVyID0gMTtcbiAgcHJpdmF0ZSBvcmRlckluZGV4ID0gMDtcbiAgcHJpdmF0ZSB0aXBCYW5rQ2VudHMgPSAwO1xuICBwcml2YXRlIHJ1blRpcHNFYXJuZWQgPSAwO1xuICBwcml2YXRlIHVwZ3JhZGVzOiBVcGdyYWRlU3RhdGUgPSB7IGJhbm5lcnM6IDAsIHRyYXlfcG9saXNoOiAwLCBjb2luX3Nsb3RzOiAwIH07XG5cbiAgcHJpdmF0ZSBjdXJyZW50T3JkZXIhOiBDdXN0b21lck9yZGVyO1xuICBwcml2YXRlIGFjdGl2ZUV2ZW50OiBNYXJrZXRFdmVudFR5cGUgPSAnbm9uZSc7XG4gIHByaXZhdGUgdGltZVJlbWFpbmluZyA9IDMwO1xuICBwcml2YXRlIG9yZGVyRHVyYXRpb24gPSAzMDtcbiAgcHJpdmF0ZSB0cmF5UGllY2VzOiBUcmF5UGllY2VbXSA9IFtdO1xuICBwcml2YXRlIHRyYXlUb3RhbEhpZGRlbiA9IHRydWU7XG4gIHByaXZhdGUgbGFzdFN1Ym1pdHRlZFRvdGFsOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBhd2FpdGluZ05leHRDdXN0b21lciA9IGZhbHNlO1xuICBwcml2YXRlIHNob3BPcGVuID0gZmFsc2U7XG4gIHByaXZhdGUgcm91bmRPdmVyID0gZmFsc2U7XG4gIHByaXZhdGUgcm91bmRXb24gPSBmYWxzZTtcblxuICAvLyBMYXlvdXQgZ2VvbWV0cnlcbiAgcHJpdmF0ZSB0cmF5WCA9IDY0MDtcbiAgcHJpdmF0ZSB0cmF5WSA9IDQwMDtcbiAgcHJpdmF0ZSB0cmF5UmFkaXVzID0gMTIwO1xuICBwcml2YXRlIGNvaW5CYXNlU2l6ZSA9IDY2O1xuXG4gIC8vIFdvcmxkICYgVUkgcmVmZXJlbmNlc1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGF3bmluZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBiYW5uZXJMZWZ0ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJhbm5lclJpZ2h0ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHJhaW5PdmVybGF5ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHJhaW5Ecm9wczogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgbGVuOiBudW1iZXI7IHNwZWVkOiBudW1iZXIgfVtdID0gW107XG4gIHByaXZhdGUgbXVzaWNOb3RlczogeyB0ZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDsgdng6IG51bWJlcjsgdnk6IG51bWJlcjsgbGlmZTogbnVtYmVyIH1bXSA9IFtdO1xuICBwcml2YXRlIG5vdGVUaW1lciA9IDA7XG4gIHByaXZhdGUgZ2xpbnRUaW1lciA9IDA7XG5cbiAgLy8gQ3VzdG9tZXIgJiBPcmRlciBVSVxuICBwcml2YXRlIGN1c3RvbWVyQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBjdXN0b21lclBvcnRyYWl0ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNwZWVjaEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGl0ZW1JY29uITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGl0ZW1UaXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwcmljZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwYWlkTGFiZWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcGF5bWVudFNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgY29uc3RyYWludEJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGNvbnN0cmFpbnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGltZXJUcmFjayE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0aW1lckZpbGwhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGltZXJMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIENvdW50ZXIgY2VudGVycGllY2U6IEJyYXNzIHRyYXksIFRpcCBKYXIsIEFjdGlvbiBidXR0b25zXG4gIHByaXZhdGUgdHJheVNoYWRvdyE6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xuICBwcml2YXRlIHRyYXlTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdHJheUdsb3chOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdHJheVRvdGFsUGxhcXVlITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0cmF5VG90YWxCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0cmF5VG90YWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSB0aXBKYXJDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRpcEphclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0aXBBbW91bnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGlwU2hvcEJhZGdlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBzdWJtaXRCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGNsZWFyQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcblxuICAvLyBGZWVkYmFjayBiYW5uZXJcbiAgcHJpdmF0ZSBmZWVkYmFja0NvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZmVlZGJhY2tCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmZWVkYmFja1RpdGxlITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZmVlZGJhY2tEZXRhaWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBCb3R0b20gY2FzaCBkcmF3ZXJcbiAgcHJpdmF0ZSBkcmF3ZXJGcmFtZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkcmF3ZXJTbG90czogRHJhd2VyU2xvdFZpc3VhbFtdID0gW107XG5cbiAgLy8gVG9wIEhVRFxuICBwcml2YXRlIGh1ZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaHVkU2NvcmVUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkU3RyZWFrVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZExpdmVzVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGh1ZEV2ZW50UGlsbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgaHVkRXZlbnRCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBodWRFdmVudFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBtdXRlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNob3BCdG5CYWRnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5BcmM7XG5cbiAgLy8gTW9kYWxzXG4gIHByaXZhdGUgbW9kYWxDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIERyYWdnaW5nIHN0YXRlXG4gIHByaXZhdGUgZHJhZ1NvdXJjZTpcbiAgICB8IHsga2luZDogJ2RyYXdlcic7IGlkOiBEZW5vbWluYXRpb25JZDsgc3RhcnRYOiBudW1iZXI7IHN0YXJ0WTogbnVtYmVyIH1cbiAgICB8IHsga2luZDogJ3RyYXknOyBwaWVjZTogVHJheVBpZWNlOyBzdGFydFg6IG51bWJlcjsgc3RhcnRZOiBudW1iZXIgfVxuICAgIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ0dob3N0OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2UgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnTW92ZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIGF1dG9TYXZlVW5zdWI6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnTWFya2V0U2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGluaXQoZGF0YT86IHsgbW9kZT86IEdhbWVNb2RlIH0pOiB2b2lkIHtcbiAgICB0aGlzLm1vZGUgPSBkYXRhPy5tb2RlID8/ICdydXNoJztcbiAgICBjb25zdCBzYXZlID0gZ2V0U2F2ZSgpO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLmJlc3RTdHJlYWsgPSAwO1xuICAgIHRoaXMuY3VzdG9tZXJzU2VydmVkID0gMDtcbiAgICB0aGlzLndhdmVOdW1iZXIgPSAxO1xuICAgIHRoaXMub3JkZXJJbmRleCA9IDA7XG4gICAgdGhpcy50aXBCYW5rQ2VudHMgPSBzYXZlLnRpcEJhbmtDZW50cztcbiAgICB0aGlzLnJ1blRpcHNFYXJuZWQgPSAwO1xuICAgIHRoaXMudXBncmFkZXMgPSB7IC4uLnNhdmUudXBncmFkZXMgfTtcblxuICAgIHRoaXMuYWN0aXZlRXZlbnQgPSAnbm9uZSc7XG4gICAgdGhpcy50cmF5UGllY2VzID0gW107XG4gICAgdGhpcy50cmF5VG90YWxIaWRkZW4gPSB0cnVlO1xuICAgIHRoaXMubGFzdFN1Ym1pdHRlZFRvdGFsID0gbnVsbDtcbiAgICB0aGlzLmF3YWl0aW5nTmV4dEN1c3RvbWVyID0gZmFsc2U7XG4gICAgdGhpcy5zaG9wT3BlbiA9IGZhbHNlO1xuICAgIHRoaXMucm91bmRPdmVyID0gZmFsc2U7XG4gICAgdGhpcy5yb3VuZFdvbiA9IGZhbHNlO1xuICAgIHRoaXMuZHJhZ1NvdXJjZSA9IG51bGw7XG4gICAgdGhpcy5kcmFnR2hvc3QgPSBudWxsO1xuICAgIHRoaXMuZHJhZ01vdmVkID0gZmFsc2U7XG4gICAgdGhpcy5yYWluRHJvcHMgPSBbXTtcbiAgICB0aGlzLm11c2ljTm90ZXMgPSBbXTtcbiAgICB0aGlzLmRyYXdlclNsb3RzID0gW107XG4gICAgdGhpcy5wYXltZW50U3ByaXRlcyA9IFtdO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICBiYXphYXJBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgLy8gMS4gQmFja2dyb3VuZCAmIHN0YWxsIGFyY2hpdGVjdHVyZVxuICAgIHRoaXMuYmcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnbWFya2V0X2NvdW50ZXInKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCgwKTtcbiAgICB0aGlzLnJhaW5PdmVybGF5ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLmF3bmluZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdhd25pbmdfdmFsYW5jZScpLnNldE9yaWdpbigwLjUsIDApLnNldERlcHRoKDUpO1xuICAgIHRoaXMuYmFubmVyTGVmdCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiYW5uZXJzX3Byb3AnKS5zZXRPcmlnaW4oMC41LCAwKS5zZXREZXB0aCg2KTtcbiAgICB0aGlzLmJhbm5lclJpZ2h0ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2Jhbm5lcnNfcHJvcCcpLnNldE9yaWdpbigwLjUsIDApLnNldERlcHRoKDYpO1xuXG4gICAgLy8gMi4gQnJhc3MgVHJheSBjZW50ZXJwaWVjZVxuICAgIHRoaXMudHJheVNoYWRvdyA9IHRoaXMuYWRkLmVsbGlwc2UoMCwgMCwgMjIwLCAyMDAsIDB4MWEwYzA0LCAwLjM4KS5zZXREZXB0aCg4KTtcbiAgICB0aGlzLnRyYXlHbG93ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg5KTtcbiAgICB0aGlzLnRyYXlTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYnJhc3NfdHJheScpLnNldE9yaWdpbigwLjUpLnNldERlcHRoKDEwKTtcblxuICAgIC8vIEhpZGRlbiBUb3RhbCBQbGFxdWVcbiAgICB0aGlzLnRyYXlUb3RhbFBsYXF1ZSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyNik7XG4gICAgdGhpcy50cmF5VG90YWxCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy50cmF5VG90YWxUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdUcmF5IFRvdGFsOiA/Pz8nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE4cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY2ZGYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnRyYXlUb3RhbFBsYXF1ZS5hZGQoW3RoaXMudHJheVRvdGFsQmcsIHRoaXMudHJheVRvdGFsVGV4dF0pO1xuXG4gICAgLy8gMy4gVGlwIEphciAobGVmdCBvZiB0cmF5KVxuICAgIHRoaXMudGlwSmFyQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE1KTtcbiAgICB0aGlzLnRpcEphclNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd0aXBfamFyJykuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy50aXBBbW91bnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDQ0LCAnJDAuMDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyNmZmQ3NmInLFxuICAgICAgICBzdHJva2U6ICcjMmUxODBjJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnRpcFNob3BCYWRnZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA2NCwgJ1RJUCBKQVIgXHUwMEI3IFNIT1AnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjVlMCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyM1YzM3MjEnLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDYsIHk6IDIgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3QgdGlwSGl0ID0gdGhpcy5hZGQuem9uZSgwLCAxMCwgMTIwLCAxNDApLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aXBIaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucm91bmRPdmVyKSByZXR1cm47XG4gICAgICBiYXphYXJBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMudG9nZ2xlU2hvcCh0cnVlKTtcbiAgICB9KTtcbiAgICB0aGlzLnRpcEphckNvbnRhaW5lci5hZGQoW3RoaXMudGlwSmFyU3ByaXRlLCB0aGlzLnRpcEFtb3VudFRleHQsIHRoaXMudGlwU2hvcEJhZGdlLCB0aXBIaXRdKTtcblxuICAgIC8vIDQuIEN1c3RvbWVyICYgU3BlZWNoIEJ1YmJsZVxuICAgIHRoaXMuY3VzdG9tZXJDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTIpO1xuICAgIHRoaXMuY3VzdG9tZXJQb3J0cmFpdCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjdXN0b21lcnNfc2hlZXQnLCAwKS5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnNwZWVjaEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLml0ZW1JY29uID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2dvb2RzX3NoZWV0JywgMCkuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5pdGVtVGl0bGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTcGljZSBQb3VjaCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjJweCcsXG4gICAgICAgIGNvbG9yOiBQQUxFVFRFLmlua1RleHQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMucHJpY2VUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdQcmljZTogNjVcdTAwQTInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyNhODM0MWMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLnBhaWRMYWJlbFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1BhaWQ6ICQxLjAwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgY29sb3I6ICcjMWU2ZjczJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5jb25zdHJhaW50QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuY29uc3RyYWludFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0Zld2VzdCBDb2lucycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmOWViJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy50aW1lclRyYWNrID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnRpbWVyRmlsbCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy50aW1lckxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICczMHMnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjllYicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5jdXN0b21lckNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5jdXN0b21lclBvcnRyYWl0LFxuICAgICAgdGhpcy5zcGVlY2hCZyxcbiAgICAgIHRoaXMuaXRlbUljb24sXG4gICAgICB0aGlzLml0ZW1UaXRsZVRleHQsXG4gICAgICB0aGlzLnByaWNlVGV4dCxcbiAgICAgIHRoaXMucGFpZExhYmVsVGV4dCxcbiAgICAgIHRoaXMuY29uc3RyYWludEJnLFxuICAgICAgdGhpcy5jb25zdHJhaW50VGV4dCxcbiAgICAgIHRoaXMudGltZXJUcmFjayxcbiAgICAgIHRoaXMudGltZXJGaWxsLFxuICAgICAgdGhpcy50aW1lckxhYmVsLFxuICAgIF0pO1xuXG4gICAgLy8gNS4gQWN0aW9uIEJ1dHRvbnMgKFN1Ym1pdCAmIENsZWFyKVxuICAgIHRoaXMuc3VibWl0QnRuID0gdGhpcy5jcmVhdGVBY3Rpb25CdXR0b24oXG4gICAgICAnU1VCTUlUXFxuQ0hBTkdFJyxcbiAgICAgIFBBTEVUVEUuc2FnZSxcbiAgICAgIDB4MjY1NDJmLFxuICAgICAgKCkgPT4gdGhpcy5zdWJtaXRUcmF5KClcbiAgICApO1xuICAgIHRoaXMuY2xlYXJCdG4gPSB0aGlzLmNyZWF0ZUFjdGlvbkJ1dHRvbihcbiAgICAgICdDTEVBUlxcblRSQVknLFxuICAgICAgUEFMRVRURS50ZXJyYWNvdHRhLFxuICAgICAgUEFMRVRURS50ZXJyYWNvdHRhRGFyayxcbiAgICAgICgpID0+IHtcbiAgICAgICAgYmF6YWFyQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIHRoaXMuY2xlYXJUcmF5KCk7XG4gICAgICB9XG4gICAgKTtcblxuICAgIC8vIDYuIENhc2ggUmVnaXN0ZXIgRHJhd2VyXG4gICAgdGhpcy5kcmF3ZXJGcmFtZSA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTQpO1xuICAgIHRoaXMuYnVpbGREcmF3ZXJTbG90cygpO1xuXG4gICAgLy8gNy4gRmVlZGJhY2sgVG9hc3QgQmFubmVyXG4gICAgdGhpcy5mZWVkYmFja0NvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzNSkuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5mZWVkYmFja0JnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmZlZWRiYWNrVGl0bGUgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTExLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmOWViJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5mZWVkYmFja0RldGFpbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAxMiwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmM2Q2JyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5mZWVkYmFja0NvbnRhaW5lci5hZGQoW3RoaXMuZmVlZGJhY2tCZywgdGhpcy5mZWVkYmFja1RpdGxlLCB0aGlzLmZlZWRiYWNrRGV0YWlsXSk7XG5cbiAgICAvLyA4LiBUb3AgSFVEXG4gICAgdGhpcy5odWRDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNDApO1xuICAgIHRoaXMuYnVpbGRUb3BIdWQoKTtcblxuICAgIC8vIDkuIE1vZGFsIExheWVyIChVcGdyYWRlcyBTaG9wICYgUm91bmQgU3VtbWFyeSlcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDYwKS5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIDEwLiBQb2ludGVyIGRyYWcgaGFuZGxlcnMgJiBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB0aGlzLnNldHVwR2xvYmFsSW5wdXQoKTtcblxuICAgIC8vIDExLiBMYXlvdXQgJiBzdGFydCBmaXJzdCBjdXN0b21lciFcbiAgICB0aGlzLmluaXRSYWluRHJvcHMoKTtcbiAgICB0aGlzLmxheW91dCh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy5zcGF3bk5leHRDdXN0b21lcigpO1xuXG4gICAgY29uc3Qgb25SZXNpemUgPSAoc2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoc2l6ZS53aWR0aCwgc2l6ZS5oZWlnaHQpO1xuICAgICAgaWYgKHRoaXMuc2hvcE9wZW4pIHRoaXMucmVuZGVyU2hvcE1vZGFsKCk7XG4gICAgICBpZiAodGhpcy5yb3VuZE92ZXIpIHRoaXMucmVuZGVyU3VtbWFyeU1vZGFsKCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCBvblJlc2l6ZSk7XG5cbiAgICAvLyBSZWdpc3RlciBhdXRvLXNhdmVcbiAgICB0aGlzLmF1dG9TYXZlVW5zdWIgPSByZWdpc3RlckF1dG9TYXZlKFxuICAgICAgKCkgPT4gKHtcbiAgICAgICAgYmF6YWFyX2NvaW5fcnVzaF9zYXZlX3YxOiB7XG4gICAgICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KGdldFNhdmUoKS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgICAgIHRvdGFsU2VydmVkOiBnZXRTYXZlKCkudG90YWxTZXJ2ZWQgKyB0aGlzLmN1c3RvbWVyc1NlcnZlZCxcbiAgICAgICAgICB0aXBCYW5rQ2VudHM6IHRoaXMudGlwQmFua0NlbnRzLFxuICAgICAgICAgIHVwZ3JhZGVzOiB7IC4uLnRoaXMudXBncmFkZXMgfSxcbiAgICAgICAgfSxcbiAgICAgIH0pLFxuICAgICAgeyBpbnRlcnZhbE1zOiAxMjAwMCB9XG4gICAgKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIG9uUmVzaXplKTtcbiAgICAgIGJhemFhckF1ZGlvLnNldFJhaW4oZmFsc2UpO1xuICAgICAgdGhpcy5hdXRvU2F2ZVVuc3ViPy4oKTtcbiAgICAgIHRoaXMuYXV0b1NhdmVVbnN1YiA9IG51bGw7XG4gICAgICB0aGlzLmNsZWFyS2V5Ym9hcmRMaXN0ZW5lcnMoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc3luY0hhbmRsZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVBY3Rpb25CdXR0b24oXG4gICAgbGFiZWw6IHN0cmluZyxcbiAgICBmaWxsSGV4OiBudW1iZXIsXG4gICAgYm9yZGVySGV4OiBudW1iZXIsXG4gICAgb25DbGljazogKCkgPT4gdm9pZFxuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBjID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDIyKTtcbiAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE5cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY5ZWInLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIHN0cm9rZTogJyMyNjE0MGEnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IGhpdCA9IHRoaXMuYWRkLnpvbmUoMCwgMCwgMTQwLCA2Mikuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgY29uc3QgZHJhdyA9ICh3OiBudW1iZXIsIGg6IG51bWJlciwgaG92ZXI6IGJvb2xlYW4pID0+IHtcbiAgICAgIGJnLmNsZWFyKCk7XG4gICAgICBiZy5maWxsU3R5bGUoMHgxZjBmMDcsIDAuMzgpLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIgKyAzLCAtaCAvIDIgKyA0LCB3LCBoLCAxNCk7XG4gICAgICBiZy5maWxsU3R5bGUoZmlsbEhleCwgMSkuZmlsbFJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCAxNCk7XG4gICAgICBiZy5saW5lU3R5bGUoMywgaG92ZXIgPyBQQUxFVFRFLnNhZmZyb25CcmlnaHQgOiBib3JkZXJIZXgsIDEpLnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgICAtdyAvIDIsXG4gICAgICAgIC1oIC8gMixcbiAgICAgICAgdyxcbiAgICAgICAgaCxcbiAgICAgICAgMTRcbiAgICAgICk7XG4gICAgICBoaXQuc2V0U2l6ZSh3LCBoKTtcbiAgICB9O1xuXG4gICAgYy5zZXREYXRhKCdkcmF3Rm4nLCBkcmF3KTtcbiAgICBjLnNldERhdGEoJ3RleHRPYmonLCB0eHQpO1xuICAgIGMuc2V0RGF0YSgnc2l6ZScsIHsgdzogMTQ4LCBoOiA2NCB9KTtcbiAgICBkcmF3KDE0OCwgNjQsIGZhbHNlKTtcblxuICAgIGhpdC5vbigncG9pbnRlcm92ZXInLCAoKSA9PiB7XG4gICAgICBjb25zdCBzeiA9IGMuZ2V0RGF0YSgnc2l6ZScpIGFzIHsgdzogbnVtYmVyOyBoOiBudW1iZXIgfTtcbiAgICAgIGRyYXcoc3oudywgc3ouaCwgdHJ1ZSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoeyB0YXJnZXRzOiBjLCBzY2FsZTogMS4wNCwgZHVyYXRpb246IDgwIH0pO1xuICAgIH0pO1xuICAgIGhpdC5vbigncG9pbnRlcm91dCcsICgpID0+IHtcbiAgICAgIGNvbnN0IHN6ID0gYy5nZXREYXRhKCdzaXplJykgYXMgeyB3OiBudW1iZXI7IGg6IG51bWJlciB9O1xuICAgICAgZHJhdyhzei53LCBzei5oLCBmYWxzZSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoeyB0YXJnZXRzOiBjLCBzY2FsZTogMSwgZHVyYXRpb246IDgwIH0pO1xuICAgIH0pO1xuICAgIGhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5zaG9wT3BlbiB8fCB0aGlzLnJvdW5kT3ZlcikgcmV0dXJuO1xuICAgICAgYmF6YWFyQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7IHRhcmdldHM6IGMsIHNjYWxlOiAwLjk1LCBkdXJhdGlvbjogNjAsIHlveW86IHRydWUgfSk7XG4gICAgICBvbkNsaWNrKCk7XG4gICAgfSk7XG5cbiAgICBjLmFkZChbYmcsIHR4dCwgaGl0XSk7XG4gICAgcmV0dXJuIGM7XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkRHJhd2VyU2xvdHMoKTogdm9pZCB7XG4gICAgY29uc3QgaXNUb3VjaCA9IHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJyk/Lm1hdGNoZXMgPz8gZmFsc2U7XG4gICAgZm9yIChjb25zdCBkZWYgb2YgREVOT01JTkFUSU9OUykge1xuICAgICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDE4KTtcbiAgICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGljb24gPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoMCwgLTEwLCBkZWYudGV4dHVyZUtleSwgZGVmLmZyYW1lKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KDAsIDMyLCBpc1RvdWNoID8gZGVmLnNob3J0TGFiZWwgOiBgJHtkZWYuc2hvcnRMYWJlbH0gWyR7ZGVmLmtleUhpbnR9XWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICAgIGNvbG9yOiAnI2ZmZjZkZicsXG4gICAgICAgICAgc3Ryb2tlOiAnIzI5MTUwYScsXG4gICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIC8vIFwiT1VUXCIgcmliYm9uIGZvciBsb3ctcmVnaXN0ZXIgY29uc3RyYWludHNcbiAgICAgIGNvbnN0IG91dEJhZGdlID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIC04KS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIGNvbnN0IG91dEcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgb3V0Ry5maWxsU3R5bGUoUEFMRVRURS50ZXJyYWNvdHRhLCAwLjk1KS5maWxsUm91bmRlZFJlY3QoLTM2LCAtMTMsIDcyLCAyNiwgNyk7XG4gICAgICBvdXRHLmxpbmVTdHlsZSgyLCAweGZmZjVlMCwgMC45KS5zdHJva2VSb3VuZGVkUmVjdCgtMzYsIC0xMywgNzIsIDI2LCA3KTtcbiAgICAgIGNvbnN0IG91dFQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnT1VUJywge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmOWViJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgb3V0QmFkZ2UuYWRkKFtvdXRHLCBvdXRUXSk7XG5cbiAgICAgIGNvbnN0IGhpdFpvbmUgPSB0aGlzLmFkZC56b25lKDAsIDAsIDExMCwgOTIpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIGhpdFpvbmUub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNob3BPcGVuIHx8IHRoaXMucm91bmRPdmVyIHx8IHRoaXMuYXdhaXRpbmdOZXh0Q3VzdG9tZXIpIHJldHVybjtcbiAgICAgICAgYmF6YWFyQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgaWYgKHRoaXMuaXNEZW5vbWluYXRpb25CYW5uZWQoZGVmLmlkKSkge1xuICAgICAgICAgIGJhemFhckF1ZGlvLnBsYXlNaXNtYXRjaCgpO1xuICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICB0YXJnZXRzOiBjb250YWluZXIsXG4gICAgICAgICAgICB4OiBjb250YWluZXIueCArIDYsXG4gICAgICAgICAgICBkdXJhdGlvbjogNDUsXG4gICAgICAgICAgICB5b3lvOiB0cnVlLFxuICAgICAgICAgICAgcmVwZWF0OiAyLFxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHRoaXMuc2hvd0ZlZWRiYWNrKFxuICAgICAgICAgICAgdGhpcy5jdXJyZW50T3JkZXIuY29uc3RyYWludC5sYWJlbCxcbiAgICAgICAgICAgIHRoaXMuY3VycmVudE9yZGVyLmNvbnN0cmFpbnQuc2hvcnRIaW50LFxuICAgICAgICAgICAgZmFsc2VcbiAgICAgICAgICApO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmJlZ2luRHJhd2VyRHJhZyhkZWYuaWQsIHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIH0pO1xuXG4gICAgICBjb250YWluZXIuYWRkKFtiZywgaWNvbiwgbGFiZWwsIG91dEJhZGdlLCBoaXRab25lXSk7XG4gICAgICB0aGlzLmRyYXdlclNsb3RzLnB1c2goe1xuICAgICAgICBpZDogZGVmLmlkLFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIGJnLFxuICAgICAgICBpY29uLFxuICAgICAgICBsYWJlbCxcbiAgICAgICAgb3V0QmFkZ2UsXG4gICAgICAgIGhpdFpvbmUsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkVG9wSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0NTAgfHwgdyA8IDc0MDtcbiAgICBjb25zdCBodWRIID0gY29tcGFjdCA/IDQyIDogNTA7XG5cbiAgICAvLyBXYXJtIGRhcmsgdGltYmVyIHRvcCBiYXJcbiAgICBjb25zdCBiYXIgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGJhci5maWxsU3R5bGUoUEFMRVRURS53b29kRGFyaywgMC45MikuZmlsbFJlY3QoMCwgMCwgdywgaHVkSCk7XG4gICAgYmFyLmxpbmVTdHlsZSgyLCBQQUxFVFRFLnNhZmZyb24sIDAuNykubGluZUJldHdlZW4oMCwgaHVkSCwgdywgaHVkSCk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKGJhcik7XG5cbiAgICAvLyBMZWF2ZSBzYWZlIHRvcC1sZWZ0IHJvb20gZm9yIGhvc3QgUGxheSBtZW51XG4gICAgY29uc3QgbGVmdFN0YXJ0ID0gTWF0aC5tYXgoNTYsIHcgKiAwLjA1NSk7XG4gICAgY29uc3QgY3kgPSBodWRIIC8gMjtcbiAgICBjb25zdCBmU2l6ZSA9IGNvbXBhY3QgPyAnMTRweCcgOiAnMTdweCc7XG5cbiAgICB0aGlzLmh1ZFNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChsZWZ0U3RhcnQsIGN5LCBgU2NvcmU6ICR7dGhpcy5zY29yZX1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogZlNpemUsXG4gICAgICAgIGNvbG9yOiAnI2ZmZDc2YicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZCh0aGlzLmh1ZFNjb3JlVGV4dCk7XG5cbiAgICB0aGlzLmh1ZFN0cmVha1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQobGVmdFN0YXJ0ICsgKGNvbXBhY3QgPyAxMTIgOiAxNDgpLCBjeSwgYFN0cmVhazogJHt0aGlzLnN0cmVha31gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY1ZGMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLmh1ZENvbnRhaW5lci5hZGQodGhpcy5odWRTdHJlYWtUZXh0KTtcblxuICAgIHRoaXMuaHVkTGl2ZXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICBsZWZ0U3RhcnQgKyAoY29tcGFjdCA/IDIwMiA6IDI1OCksXG4gICAgICAgIGN5LFxuICAgICAgICB0aGlzLm1vZGUgPT09ICdydXNoJyA/ICdcdTI2NjUnLnJlcGVhdChNYXRoLm1heCgwLCB0aGlzLmxpdmVzKSkgOiAnUmVsYXhlZCcsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogZlNpemUsXG4gICAgICAgICAgY29sb3I6IHRoaXMubW9kZSA9PT0gJ3J1c2gnID8gJyNmZjdkNjYnIDogJyM3ZWUwZDYnLFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKHRoaXMuaHVkTGl2ZXNUZXh0KTtcblxuICAgIC8vIENlbnRlciBFdmVudCBQaWxsICh2aXNpYmxlIGR1cmluZyBSYWluIC8gUm95YWwgVklQIC8gU3RyZWV0IE11c2ljaWFuKVxuICAgIHRoaXMuaHVkRXZlbnRQaWxsID0gdGhpcy5hZGQuY29udGFpbmVyKHcgKiAwLjU0LCBjeSkuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5odWRFdmVudEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmh1ZEV2ZW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjllYicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMuaHVkRXZlbnRQaWxsLmFkZChbdGhpcy5odWRFdmVudEJnLCB0aGlzLmh1ZEV2ZW50VGV4dF0pO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLmFkZCh0aGlzLmh1ZEV2ZW50UGlsbCk7XG5cbiAgICAvLyBSaWdodC1zaWRlIGNvbnRyb2xzOiBTaG9wLCBNdXRlLCBNZW51IChjb21mb3J0YWJsZSA0NHB4IHRhcCB0YXJnZXRzKVxuICAgIGNvbnN0IGJ0blkgPSBjeTtcbiAgICBjb25zdCBtZW51WCA9IHcgLSAzNDtcbiAgICBjb25zdCBtdXRlWCA9IG1lbnVYIC0gNTA7XG4gICAgY29uc3Qgc2hvcFggPSBtdXRlWCAtIChjb21wYWN0ID8gNzIgOiA4NCk7XG5cbiAgICAvLyBTaG9wIGJ1dHRvblxuICAgIGNvbnN0IHNob3BXID0gY29tcGFjdCA/IDc0IDogODg7XG4gICAgY29uc3Qgc2hvcEggPSBjb21wYWN0ID8gMzIgOiAzNjtcbiAgICBjb25zdCBzaG9wQmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHNob3BCZy5maWxsU3R5bGUoUEFMRVRURS5zYWZmcm9uLCAxKS5maWxsUm91bmRlZFJlY3Qoc2hvcFggLSBzaG9wVyAvIDIsIGJ0blkgLSBzaG9wSCAvIDIsIHNob3BXLCBzaG9wSCwgMTApO1xuICAgIHNob3BCZy5saW5lU3R5bGUoMiwgMHg1YzM3MjEsIDEpLnN0cm9rZVJvdW5kZWRSZWN0KHNob3BYIC0gc2hvcFcgLyAyLCBidG5ZIC0gc2hvcEggLyAyLCBzaG9wVywgc2hvcEgsIDEwKTtcbiAgICBjb25zdCBzaG9wTGJsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHNob3BYLCBidG5ZLCAnU0hPUCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE0cHgnIDogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyMzYjIyMTMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnNob3BCdG5CYWRnZSA9IHRoaXMuYWRkXG4gICAgICAuY2lyY2xlKHNob3BYICsgc2hvcFcgLyAyIC0gNCwgYnRuWSAtIHNob3BIIC8gMiArIDQsIDYsIDB4Yzk0ZjM1KVxuICAgICAgLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGNvbnN0IHNob3BIaXQgPSB0aGlzLmFkZC56b25lKHNob3BYLCBidG5ZLCBNYXRoLm1heChzaG9wVywgNDQpLCA0NCkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHNob3BIaXQub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucm91bmRPdmVyKSByZXR1cm47XG4gICAgICBiYXphYXJBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMudG9nZ2xlU2hvcCghdGhpcy5zaG9wT3Blbik7XG4gICAgfSk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtzaG9wQmcsIHNob3BMYmwsIHRoaXMuc2hvcEJ0bkJhZGdlLCBzaG9wSGl0XSk7XG5cbiAgICAvLyBNdXRlIGJ1dHRvblxuICAgIGNvbnN0IG11dGVCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgbXV0ZUJnLmZpbGxTdHlsZShQQUxFVFRFLndvb2RNaWQsIDEpLmZpbGxSb3VuZGVkUmVjdChtdXRlWCAtIDIwLCBidG5ZIC0gMTcsIDQwLCAzNCwgOSk7XG4gICAgbXV0ZUJnLmxpbmVTdHlsZSgxLjUsIFBBTEVUVEUuc2FmZnJvbiwgMC44KS5zdHJva2VSb3VuZGVkUmVjdChtdXRlWCAtIDIwLCBidG5ZIC0gMTcsIDQwLCAzNCwgOSk7XG4gICAgdGhpcy5tdXRlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChtdXRlWCwgYnRuWSwgYmF6YWFyQXVkaW8uaXNNdXRlZCgpID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJywge1xuICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE3cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY5ZWInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBtdXRlSGl0ID0gdGhpcy5hZGQuem9uZShtdXRlWCwgYnRuWSwgNDQsIDQ0KS5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgbXV0ZUhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBiYXphYXJBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY29uc3QgbSA9IGJhemFhckF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZVRleHQuc2V0VGV4dChtID8gJ1x1RDgzRFx1REQwNycgOiAnXHVEODNEXHVERDBBJyk7XG4gICAgfSk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFttdXRlQmcsIHRoaXMubXV0ZVRleHQsIG11dGVIaXRdKTtcblxuICAgIC8vIEhvbWUgLyBNZW51IGJ1dHRvblxuICAgIGNvbnN0IG1lbnVCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgbWVudUJnLmZpbGxTdHlsZShQQUxFVFRFLndvb2RNaWQsIDEpLmZpbGxSb3VuZGVkUmVjdChtZW51WCAtIDIwLCBidG5ZIC0gMTcsIDQwLCAzNCwgOSk7XG4gICAgbWVudUJnLmxpbmVTdHlsZSgxLjUsIFBBTEVUVEUuc2FmZnJvbiwgMC44KS5zdHJva2VSb3VuZGVkUmVjdChtZW51WCAtIDIwLCBidG5ZIC0gMTcsIDQwLCAzNCwgOSk7XG4gICAgY29uc3QgbWVudUxibCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChtZW51WCwgYnRuWSwgJ1x1MjMwMicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjllYicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnN0IG1lbnVIaXQgPSB0aGlzLmFkZC56b25lKG1lbnVYLCBidG5ZLCA0NCwgNDQpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBtZW51SGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGJhemFhckF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgYmF6YWFyQXVkaW8uc2V0UmFpbihmYWxzZSk7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0KCdUaXRsZVNjZW5lJyk7XG4gICAgfSk7XG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFttZW51QmcsIG1lbnVMYmwsIG1lbnVIaXRdKTtcblxuICAgIHRoaXMucmVmcmVzaEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cEdsb2JhbElucHV0KCk6IHZvaWQge1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuZHJhZ1NvdXJjZSB8fCAhdGhpcy5kcmFnR2hvc3QpIHJldHVybjtcbiAgICAgIGNvbnN0IGR4ID0gcG9pbnRlci54IC0gdGhpcy5kcmFnU291cmNlLnN0YXJ0WDtcbiAgICAgIGNvbnN0IGR5ID0gcG9pbnRlci55IC0gdGhpcy5kcmFnU291cmNlLnN0YXJ0WTtcbiAgICAgIGlmIChNYXRoLmh5cG90KGR4LCBkeSkgPiAxMCkge1xuICAgICAgICB0aGlzLmRyYWdNb3ZlZCA9IHRydWU7XG4gICAgICB9XG4gICAgICB0aGlzLmRyYWdHaG9zdC5zZXRQb3NpdGlvbihwb2ludGVyLngsIHBvaW50ZXIueSk7XG5cbiAgICAgIGNvbnN0IG92ZXJUcmF5ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbihwb2ludGVyLngsIHBvaW50ZXIueSwgdGhpcy50cmF5WCwgdGhpcy50cmF5WSkgPD0gdGhpcy50cmF5UmFkaXVzICogMS4yNTtcbiAgICAgIHRoaXMuZHJhd1RyYXlHbG93KG92ZXJUcmF5KTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmRyYWdTb3VyY2UpIHJldHVybjtcbiAgICAgIGNvbnN0IHNyYyA9IHRoaXMuZHJhZ1NvdXJjZTtcbiAgICAgIHRoaXMuZHJhZ1NvdXJjZSA9IG51bGw7XG4gICAgICB0aGlzLmRyYXdUcmF5R2xvdyhmYWxzZSk7XG5cbiAgICAgIGlmICh0aGlzLmRyYWdHaG9zdCkge1xuICAgICAgICB0aGlzLmRyYWdHaG9zdC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZHJhZ0dob3N0ID0gbnVsbDtcbiAgICAgIH1cblxuICAgICAgaWYgKHNyYy5raW5kID09PSAnZHJhd2VyJykge1xuICAgICAgICBjb25zdCBkaXN0VG9UcmF5ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbihwb2ludGVyLngsIHBvaW50ZXIueSwgdGhpcy50cmF5WCwgdGhpcy50cmF5WSk7XG4gICAgICAgIGlmICghdGhpcy5kcmFnTW92ZWQpIHtcbiAgICAgICAgICAvLyBRdWljayB0YXAgb24gZHJhd2VyIHNsb3QgLT4gc21vb3RobHkgcGxhY2Ugb24gdHJheVxuICAgICAgICAgIHRoaXMuYWRkUGllY2VUb1RyYXkoc3JjLmlkKTtcbiAgICAgICAgfSBlbHNlIGlmIChkaXN0VG9UcmF5IDw9IHRoaXMudHJheVJhZGl1cyAqIDEuMzUpIHtcbiAgICAgICAgICAvLyBEcm9wcGVkIG9uIGJyYXNzIHRyYXlcbiAgICAgICAgICBjb25zdCByZWxYID0gUGhhc2VyLk1hdGguQ2xhbXAoKHBvaW50ZXIueCAtIHRoaXMudHJheVgpIC8gKHRoaXMudHJheVJhZGl1cyAqIDAuNzIpLCAtMC44MiwgMC44Mik7XG4gICAgICAgICAgY29uc3QgcmVsWSA9IFBoYXNlci5NYXRoLkNsYW1wKChwb2ludGVyLnkgLSB0aGlzLnRyYXlZKSAvICh0aGlzLnRyYXlSYWRpdXMgKiAwLjcyKSwgLTAuODIsIDAuODIpO1xuICAgICAgICAgIHRoaXMuYWRkUGllY2VUb1RyYXkoc3JjLmlkLCByZWxYLCByZWxZKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBiYXphYXJBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgfVxuICAgICAgfSBlbHNlIGlmIChzcmMua2luZCA9PT0gJ3RyYXknKSB7XG4gICAgICAgIGNvbnN0IGRpc3RUb1RyYXkgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHBvaW50ZXIueCwgcG9pbnRlci55LCB0aGlzLnRyYXlYLCB0aGlzLnRyYXlZKTtcbiAgICAgICAgaWYgKCF0aGlzLmRyYWdNb3ZlZCB8fCBkaXN0VG9UcmF5ID4gdGhpcy50cmF5UmFkaXVzICogMS4xNSkge1xuICAgICAgICAgIC8vIFRhcHBlZCBvciBkcmFnZ2VkIG9mZiB0cmF5IC0+IHJlbW92ZSBwaWVjZVxuICAgICAgICAgIHRoaXMucmVtb3ZlUGllY2VGcm9tVHJheShzcmMucGllY2UpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFJlcG9zaXRpb25lZCB3aXRoaW4gdHJheVxuICAgICAgICAgIGNvbnN0IHJlbFggPSBQaGFzZXIuTWF0aC5DbGFtcCgocG9pbnRlci54IC0gdGhpcy50cmF5WCkgLyAodGhpcy50cmF5UmFkaXVzICogMC43MiksIC0wLjgyLCAwLjgyKTtcbiAgICAgICAgICBjb25zdCByZWxZID0gUGhhc2VyLk1hdGguQ2xhbXAoKHBvaW50ZXIueSAtIHRoaXMudHJheVkpIC8gKHRoaXMudHJheVJhZGl1cyAqIDAuNzIpLCAtMC44MiwgMC44Mik7XG4gICAgICAgICAgc3JjLnBpZWNlLnJlbFggPSByZWxYO1xuICAgICAgICAgIHNyYy5waWVjZS5yZWxZID0gcmVsWTtcbiAgICAgICAgICBzcmMucGllY2Uuc3ByaXRlLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgICAgc3JjLnBpZWNlLnNoYWRvdy5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICAgIHRoaXMucG9zaXRpb25UcmF5UGllY2Uoc3JjLnBpZWNlKTtcbiAgICAgICAgICBiYXphYXJBdWRpby5wbGF5VHJheVRhcCgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICBjb25zdCBrYiA9IHRoaXMuaW5wdXQua2V5Ym9hcmQ7XG4gICAgaWYgKCFrYikgcmV0dXJuO1xuICAgIGtiLm9uKCdrZXlkb3duLU9ORScsICgpID0+IHRoaXMuaGFuZGxlS2V5RGVub20oJ3Blbm55JykpO1xuICAgIGtiLm9uKCdrZXlkb3duLVRXTycsICgpID0+IHRoaXMuaGFuZGxlS2V5RGVub20oJ25pY2tlbCcpKTtcbiAgICBrYi5vbigna2V5ZG93bi1USFJFRScsICgpID0+IHRoaXMuaGFuZGxlS2V5RGVub20oJ2RpbWUnKSk7XG4gICAga2Iub24oJ2tleWRvd24tRk9VUicsICgpID0+IHRoaXMuaGFuZGxlS2V5RGVub20oJ3F1YXJ0ZXInKSk7XG4gICAga2Iub24oJ2tleWRvd24tRklWRScsICgpID0+IHRoaXMuaGFuZGxlS2V5RGVub20oJ2RvbGxhcicpKTtcbiAgICBrYi5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5zaG9wT3BlbiAmJiAhdGhpcy5yb3VuZE92ZXIpIHRoaXMuc3VibWl0VHJheSgpO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLVNQQUNFJywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNob3BPcGVuICYmICF0aGlzLnJvdW5kT3ZlcikgdGhpcy5zdWJtaXRUcmF5KCk7XG4gICAgfSk7XG4gICAga2Iub24oJ2tleWRvd24tQkFDS1NQQUNFJywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNob3BPcGVuICYmICF0aGlzLnJvdW5kT3ZlcikgdGhpcy5jbGVhclRyYXkoKTtcbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1DJywgKCkgPT4ge1xuICAgICAgaWYgKCF0aGlzLnNob3BPcGVuICYmICF0aGlzLnJvdW5kT3ZlcikgdGhpcy5jbGVhclRyYXkoKTtcbiAgICB9KTtcbiAgICBrYi5vbigna2V5ZG93bi1NJywgKCkgPT4ge1xuICAgICAgY29uc3QgbSA9IGJhemFhckF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZVRleHQ/LnNldFRleHQobSA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQScpO1xuICAgIH0pO1xuICAgIGtiLm9uKCdrZXlkb3duLVUnLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMucm91bmRPdmVyKSB0aGlzLnRvZ2dsZVNob3AoIXRoaXMuc2hvcE9wZW4pO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhcktleWJvYXJkTGlzdGVuZXJzKCk6IHZvaWQge1xuICAgIGNvbnN0IGtiID0gdGhpcy5pbnB1dC5rZXlib2FyZDtcbiAgICBpZiAoIWtiKSByZXR1cm47XG4gICAgWydPTkUnLCAnVFdPJywgJ1RIUkVFJywgJ0ZPVVInLCAnRklWRScsICdFTlRFUicsICdTUEFDRScsICdCQUNLU1BBQ0UnLCAnQycsICdNJywgJ1UnXS5mb3JFYWNoKFxuICAgICAgKGspID0+IGtiLm9mZihga2V5ZG93bi0ke2t9YClcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVLZXlEZW5vbShpZDogRGVub21pbmF0aW9uSWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zaG9wT3BlbiB8fCB0aGlzLnJvdW5kT3ZlciB8fCB0aGlzLmF3YWl0aW5nTmV4dEN1c3RvbWVyKSByZXR1cm47XG4gICAgYmF6YWFyQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBpZiAodGhpcy5pc0Rlbm9taW5hdGlvbkJhbm5lZChpZCkpIHtcbiAgICAgIGJhemFhckF1ZGlvLnBsYXlNaXNtYXRjaCgpO1xuICAgICAgdGhpcy5zaG93RmVlZGJhY2sodGhpcy5jdXJyZW50T3JkZXIuY29uc3RyYWludC5sYWJlbCwgdGhpcy5jdXJyZW50T3JkZXIuY29uc3RyYWludC5zaG9ydEhpbnQsIGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5hZGRQaWVjZVRvVHJheShpZCk7XG4gIH1cblxuICBwcml2YXRlIGJlZ2luRHJhd2VyRHJhZyhpZDogRGVub21pbmF0aW9uSWQsIHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZGVmID0gREVOT01fQllfSURbaWRdO1xuICAgIHRoaXMuZHJhZ1NvdXJjZSA9IHsga2luZDogJ2RyYXdlcicsIGlkLCBzdGFydFg6IHgsIHN0YXJ0WTogeSB9O1xuICAgIHRoaXMuZHJhZ01vdmVkID0gZmFsc2U7XG4gICAgdGhpcy5kcmFnR2hvc3Q/LmRlc3Ryb3koKTtcbiAgICB0aGlzLmRyYWdHaG9zdCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoeCwgeSwgZGVmLnRleHR1cmVLZXksIGRlZi5mcmFtZSlcbiAgICAgIC5zZXREZXB0aCg1NSlcbiAgICAgIC5zZXRBbHBoYSgwLjkyKTtcbiAgICB0aGlzLnNjYWxlRGVub21TcHJpdGUodGhpcy5kcmFnR2hvc3QsIGlkLCAxLjE1KTtcbiAgICBpZiAoaWQgPT09ICdkb2xsYXInKSBiYXphYXJBdWRpby5wbGF5QmlsbCgpO1xuICAgIGVsc2UgYmF6YWFyQXVkaW8ucGxheUNvaW4oKTtcbiAgfVxuXG4gIHByaXZhdGUgYmVnaW5UcmF5RHJhZyhwaWVjZTogVHJheVBpZWNlLCB4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGRlZiA9IERFTk9NX0JZX0lEW3BpZWNlLmlkXTtcbiAgICB0aGlzLmRyYWdTb3VyY2UgPSB7IGtpbmQ6ICd0cmF5JywgcGllY2UsIHN0YXJ0WDogeCwgc3RhcnRZOiB5IH07XG4gICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcbiAgICBwaWVjZS5zcHJpdGUuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgcGllY2Uuc2hhZG93LnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMuZHJhZ0dob3N0Py5kZXN0cm95KCk7XG4gICAgdGhpcy5kcmFnR2hvc3QgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHgsIHksIGRlZi50ZXh0dXJlS2V5LCBkZWYuZnJhbWUpXG4gICAgICAuc2V0RGVwdGgoNTUpXG4gICAgICAuc2V0QWxwaGEoMC45Mik7XG4gICAgdGhpcy5zY2FsZURlbm9tU3ByaXRlKHRoaXMuZHJhZ0dob3N0LCBwaWVjZS5pZCwgMS4xNSk7XG4gICAgaWYgKHBpZWNlLmlkID09PSAnZG9sbGFyJykgYmF6YWFyQXVkaW8ucGxheUJpbGwoKTtcbiAgICBlbHNlIGJhemFhckF1ZGlvLnBsYXlDb2luKCk7XG4gIH1cblxuICBwcml2YXRlIHNjYWxlRGVub21TcHJpdGUoc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2UsIGlkOiBEZW5vbWluYXRpb25JZCwgbXVsdCA9IDEpOiB2b2lkIHtcbiAgICBjb25zdCBkZWYgPSBERU5PTV9CWV9JRFtpZF07XG4gICAgaWYgKGlkID09PSAnZG9sbGFyJykge1xuICAgICAgY29uc3QgdGFyZ2V0VyA9IHRoaXMuY29pbkJhc2VTaXplICogMS42NSAqIG11bHQ7XG4gICAgICBzcHJpdGUuc2V0U2NhbGUodGFyZ2V0VyAvIDM3MCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIENvaW5zIHNpdCBhdCB+MjU2cHggb3BhcXVlIGRpYW1ldGVyIGluc2lkZSA1MTJweCBzcHJpdGVzaGVldCBjZWxsc1xuICAgICAgY29uc3QgdGFyZ2V0RCA9IHRoaXMuY29pbkJhc2VTaXplICogZGVmLnNjYWxlRmFjdG9yICogbXVsdDtcbiAgICAgIHNwcml0ZS5zZXRTY2FsZSh0YXJnZXREIC8gMjU2KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgYWRkUGllY2VUb1RyYXkoaWQ6IERlbm9taW5hdGlvbklkLCByZWxYPzogbnVtYmVyLCByZWxZPzogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudHJheVBpZWNlcy5sZW5ndGggPj0gMjQpIHJldHVybjtcbiAgICBpZiAodGhpcy5pc0Rlbm9taW5hdGlvbkJhbm5lZChpZCkpIHJldHVybjtcblxuICAgIC8vIEhpZGUgdG90YWwgYWdhaW4gd2hlbmV2ZXIgcGxheWVyIGVkaXRzIHRoZSB0cmF5XG4gICAgdGhpcy50cmF5VG90YWxIaWRkZW4gPSB0cnVlO1xuXG4gICAgLy8gUGljayBhIHRpZHkgc3BpcmFsL29yZ2FuaWMgb2Zmc2V0IGlmIG5vdCBleHBsaWNpdGx5IGRyb3BwZWRcbiAgICBsZXQgcnggPSByZWxYO1xuICAgIGxldCByeSA9IHJlbFk7XG4gICAgaWYgKHJ4ID09PSB1bmRlZmluZWQgfHwgcnkgPT09IHVuZGVmaW5lZCkge1xuICAgICAgY29uc3QgaWR4ID0gdGhpcy50cmF5UGllY2VzLmxlbmd0aDtcbiAgICAgIGNvbnN0IGFuZ2xlID0gaWR4ICogMi4zOTk5NjsgLy8gZ29sZGVuIGFuZ2xlIHNwaXJhbFxuICAgICAgY29uc3QgciA9IE1hdGgubWluKDAuNzUsIDAuMTggKyBNYXRoLnNxcnQoaWR4KSAqIDAuMTkpO1xuICAgICAgcnggPSBNYXRoLmNvcyhhbmdsZSkgKiByO1xuICAgICAgcnkgPSBNYXRoLnNpbihhbmdsZSkgKiByO1xuICAgIH1cblxuICAgIGNvbnN0IGRlZiA9IERFTk9NX0JZX0lEW2lkXTtcbiAgICBjb25zdCBzaGFkb3cgPSB0aGlzLmFkZFxuICAgICAgLmVsbGlwc2UoMCwgMCwgdGhpcy5jb2luQmFzZVNpemUgKiAwLjcyLCB0aGlzLmNvaW5CYXNlU2l6ZSAqIDAuNTIsIDB4MjQxMjA2LCAwLjM1KVxuICAgICAgLnNldERlcHRoKDE5KTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsIGRlZi50ZXh0dXJlS2V5LCBkZWYuZnJhbWUpXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCgyMCArIHRoaXMudHJheVBpZWNlcy5sZW5ndGggKiAwLjA1KVxuICAgICAgLnNldFJvdGF0aW9uKChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIChpZCA9PT0gJ2RvbGxhcicgPyAwLjE2IDogMC40NSkpO1xuICAgIHRoaXMuc2NhbGVEZW5vbVNwcml0ZShzcHJpdGUsIGlkLCAxKTtcblxuICAgIGNvbnN0IHBpZWNlOiBUcmF5UGllY2UgPSB7IGlkLCBzcHJpdGUsIHNoYWRvdywgcmVsWDogcngsIHJlbFk6IHJ5IH07XG4gICAgdGhpcy5wb3NpdGlvblRyYXlQaWVjZShwaWVjZSk7XG5cbiAgICBzcHJpdGUuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIHNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNob3BPcGVuIHx8IHRoaXMucm91bmRPdmVyIHx8IHRoaXMuYXdhaXRpbmdOZXh0Q3VzdG9tZXIpIHJldHVybjtcbiAgICAgIHRoaXMuYmVnaW5UcmF5RHJhZyhwaWVjZSwgcG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgIH0pO1xuXG4gICAgLy8gQm91bmN5IHNldHRsZSBhbmltYXRpb25cbiAgICBjb25zdCBmaW5hbFNjYWxlID0gc3ByaXRlLnNjYWxlO1xuICAgIHNwcml0ZS5zZXRTY2FsZShmaW5hbFNjYWxlICogMS4yOCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHNwcml0ZSxcbiAgICAgIHNjYWxlOiBmaW5hbFNjYWxlLFxuICAgICAgZHVyYXRpb246IDE0MCxcbiAgICAgIGVhc2U6ICdCYWNrLk91dCcsXG4gICAgfSk7XG5cbiAgICB0aGlzLnRyYXlQaWVjZXMucHVzaChwaWVjZSk7XG4gICAgdGhpcy51cGRhdGVUcmF5VG90YWxQbGFxdWUobnVsbCwgbnVsbCk7XG4gICAgaWYgKGlkID09PSAnZG9sbGFyJykgYmF6YWFyQXVkaW8ucGxheUJpbGwoKTtcbiAgICBlbHNlIGJhemFhckF1ZGlvLnBsYXlUcmF5VGFwKCk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxMCk7XG4gICAgdGhpcy5zeW5jSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbW92ZVBpZWNlRnJvbVRyYXkocGllY2U6IFRyYXlQaWVjZSk6IHZvaWQge1xuICAgIGNvbnN0IGlkeCA9IHRoaXMudHJheVBpZWNlcy5pbmRleE9mKHBpZWNlKTtcbiAgICBpZiAoaWR4ID09PSAtMSkgcmV0dXJuO1xuICAgIHRoaXMudHJheVBpZWNlcy5zcGxpY2UoaWR4LCAxKTtcbiAgICBwaWVjZS5zcHJpdGUuZGVzdHJveSgpO1xuICAgIHBpZWNlLnNoYWRvdy5kZXN0cm95KCk7XG4gICAgdGhpcy50cmF5VG90YWxIaWRkZW4gPSB0cnVlO1xuICAgIHRoaXMudXBkYXRlVHJheVRvdGFsUGxhcXVlKG51bGwsIG51bGwpO1xuICAgIGJhemFhckF1ZGlvLnBsYXlDb2luKCk7XG4gICAgdGhpcy5zeW5jSGFuZGxlKCk7XG4gIH1cblxuICBwdWJsaWMgY2xlYXJUcmF5KCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgcCBvZiB0aGlzLnRyYXlQaWVjZXMpIHtcbiAgICAgIHAuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIHAuc2hhZG93LmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy50cmF5UGllY2VzID0gW107XG4gICAgdGhpcy50cmF5VG90YWxIaWRkZW4gPSB0cnVlO1xuICAgIHRoaXMubGFzdFN1Ym1pdHRlZFRvdGFsID0gbnVsbDtcbiAgICB0aGlzLnVwZGF0ZVRyYXlUb3RhbFBsYXF1ZShudWxsLCBudWxsKTtcbiAgICB0aGlzLnN5bmNIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcG9zaXRpb25UcmF5UGllY2UocGllY2U6IFRyYXlQaWVjZSk6IHZvaWQge1xuICAgIGNvbnN0IHB4ID0gdGhpcy50cmF5WCArIHBpZWNlLnJlbFggKiB0aGlzLnRyYXlSYWRpdXMgKiAwLjY4O1xuICAgIGNvbnN0IHB5ID0gdGhpcy50cmF5WSArIHBpZWNlLnJlbFkgKiB0aGlzLnRyYXlSYWRpdXMgKiAwLjY0O1xuICAgIHBpZWNlLnNwcml0ZS5zZXRQb3NpdGlvbihweCwgcHkpO1xuICAgIHBpZWNlLnNoYWRvdy5zZXRQb3NpdGlvbihweCArIDMsIHB5ICsgNSk7XG4gICAgdGhpcy5zY2FsZURlbm9tU3ByaXRlKHBpZWNlLnNwcml0ZSwgcGllY2UuaWQsIDEpO1xuICAgIGNvbnN0IHN3ID0gcGllY2UuaWQgPT09ICdkb2xsYXInID8gdGhpcy5jb2luQmFzZVNpemUgKiAxLjM1IDogdGhpcy5jb2luQmFzZVNpemUgKiBERU5PTV9CWV9JRFtwaWVjZS5pZF0uc2NhbGVGYWN0b3IgKiAwLjg1O1xuICAgIGNvbnN0IHNoID0gcGllY2UuaWQgPT09ICdkb2xsYXInID8gdGhpcy5jb2luQmFzZVNpemUgKiAwLjcyIDogc3cgKiAwLjgyO1xuICAgIHBpZWNlLnNoYWRvdy5zZXRTaXplKHN3LCBzaCk7XG4gIH1cblxuICBwcml2YXRlIGdldFRyYXlDb3VudHMoKTogVHJheUNvdW50cyB7XG4gICAgY29uc3QgY291bnRzID0gZW1wdHlUcmF5Q291bnRzKCk7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMudHJheVBpZWNlcykge1xuICAgICAgY291bnRzW3AuaWRdKys7XG4gICAgfVxuICAgIHJldHVybiBjb3VudHM7XG4gIH1cblxuICBwcml2YXRlIGlzRGVub21pbmF0aW9uQmFubmVkKGlkOiBEZW5vbWluYXRpb25JZCk6IGJvb2xlYW4ge1xuICAgIGlmICghdGhpcy5jdXJyZW50T3JkZXIpIHJldHVybiBmYWxzZTtcbiAgICBpZiAodGhpcy5jdXJyZW50T3JkZXIuY29uc3RyYWludC50eXBlID09PSAnbm9fcXVhcnRlcnMnICYmIGlkID09PSAncXVhcnRlcicpIHJldHVybiB0cnVlO1xuICAgIGlmICh0aGlzLmN1cnJlbnRPcmRlci5jb25zdHJhaW50LnR5cGUgPT09ICdub19kaW1lcycgJiYgaWQgPT09ICdkaW1lJykgcmV0dXJuIHRydWU7XG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHVibGljIHN1Ym1pdFRyYXkoKTogVmFsaWRhdGlvblJlc3VsdCB8IG51bGwge1xuICAgIGlmICh0aGlzLmF3YWl0aW5nTmV4dEN1c3RvbWVyIHx8IHRoaXMucm91bmRPdmVyIHx8IHRoaXMuc2hvcE9wZW4gfHwgIXRoaXMuY3VycmVudE9yZGVyKSB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gICAgY29uc3QgY291bnRzID0gdGhpcy5nZXRUcmF5Q291bnRzKCk7XG4gICAgY29uc3QgcmVzID0gdmFsaWRhdGVUcmF5KGNvdW50cywgdGhpcy5jdXJyZW50T3JkZXIuY2hhbmdlT3dlZENlbnRzLCB0aGlzLmN1cnJlbnRPcmRlci5jb25zdHJhaW50KTtcbiAgICB0aGlzLnRyYXlUb3RhbEhpZGRlbiA9IGZhbHNlO1xuICAgIHRoaXMubGFzdFN1Ym1pdHRlZFRvdGFsID0gcmVzLnRvdGFsQ2VudHM7XG4gICAgdGhpcy51cGRhdGVUcmF5VG90YWxQbGFxdWUocmVzLnRvdGFsQ2VudHMsIHJlcy5vayk7XG5cbiAgICBpZiAocmVzLm9rKSB7XG4gICAgICB0aGlzLmhhbmRsZUNvcnJlY3RTdWJtaXNzaW9uKHJlcyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaGFuZGxlV3JvbmdTdWJtaXNzaW9uKHJlcyk7XG4gICAgfVxuICAgIHRoaXMuc3luY0hhbmRsZSgpO1xuICAgIHJldHVybiByZXM7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZUNvcnJlY3RTdWJtaXNzaW9uKHJlczogVmFsaWRhdGlvblJlc3VsdCk6IHZvaWQge1xuICAgIHRoaXMuYXdhaXRpbmdOZXh0Q3VzdG9tZXIgPSB0cnVlO1xuICAgIHRoaXMuc3RyZWFrICs9IDE7XG4gICAgdGhpcy5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5iZXN0U3RyZWFrLCB0aGlzLnN0cmVhayk7XG4gICAgdGhpcy5jdXN0b21lcnNTZXJ2ZWQgKz0gMTtcblxuICAgIC8vIENhbGN1bGF0ZSBzY29yZSAmIHRpcHNcbiAgICBjb25zdCBzcGVlZFJhdGlvID1cbiAgICAgIHRoaXMubW9kZSA9PT0gJ3J1c2gnICYmIHRoaXMub3JkZXJEdXJhdGlvbiA+IDBcbiAgICAgICAgPyBNYXRoLm1heCgwLCB0aGlzLnRpbWVSZW1haW5pbmcgLyB0aGlzLm9yZGVyRHVyYXRpb24pXG4gICAgICAgIDogMC42NTtcbiAgICBjb25zdCBiYXNlUG9pbnRzID0gMTAwICsgdGhpcy5zdHJlYWsgKiAyNSArIE1hdGgucm91bmQoc3BlZWRSYXRpbyAqIDYwKTtcbiAgICBjb25zdCBldmVudE11bHQgPSB0aGlzLmFjdGl2ZUV2ZW50ID09PSAndmlwJyA/IDIgOiB0aGlzLmFjdGl2ZUV2ZW50ID09PSAnbXVzaWNpYW4nID8gMS41IDogMTtcbiAgICBjb25zdCBlYXJuZWRQb2ludHMgPSBNYXRoLnJvdW5kKGJhc2VQb2ludHMgKiBldmVudE11bHQpO1xuICAgIHRoaXMuc2NvcmUgKz0gZWFybmVkUG9pbnRzO1xuXG4gICAgLy8gVGlwcyBjYWxjdWxhdGlvbiB3aXRoIHVwZ3JhZGVzICYgZXZlbnRzXG4gICAgbGV0IHRpcENlbnRzID0gMTUgKyBNYXRoLnJvdW5kKHNwZWVkUmF0aW8gKiAyMCkgKyBNYXRoLm1pbigyNSwgdGhpcy5zdHJlYWsgKiA1KTtcbiAgICB0aXBDZW50cyArPSB0aGlzLnVwZ3JhZGVzLnRyYXlfcG9saXNoICogMTU7XG4gICAgaWYgKHRoaXMuYWN0aXZlRXZlbnQgPT09ICdyYWluJykgdGlwQ2VudHMgKz0gMTA7XG4gICAgaWYgKHRoaXMuYWN0aXZlRXZlbnQgPT09ICd2aXAnKSB0aXBDZW50cyAqPSAyO1xuICAgIGlmICh0aGlzLmFjdGl2ZUV2ZW50ID09PSAnbXVzaWNpYW4nKSB0aXBDZW50cyA9IE1hdGgucm91bmQodGlwQ2VudHMgKiAxLjUpO1xuICAgIHRpcENlbnRzID0gTWF0aC5yb3VuZCh0aXBDZW50cyAqICgxICsgdGhpcy51cGdyYWRlcy5iYW5uZXJzICogMC4yNSkpO1xuXG4gICAgdGhpcy50aXBCYW5rQ2VudHMgKz0gdGlwQ2VudHM7XG4gICAgdGhpcy5ydW5UaXBzRWFybmVkICs9IHRpcENlbnRzO1xuXG4gICAgYmF6YWFyQXVkaW8ucGxheURpbmcoKTtcbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMjAwLCAoKSA9PiBiYXphYXJBdWRpby5wbGF5VGlwKCkpO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oWzE1LCAzMCwgMTVdKTtcblxuICAgIC8vIFNwYXJrbGUgY2VsZWJyYXRpb24gJiBmbG9hdGluZyArVGlwIHBvcHVwXG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nUG9wdXAodGhpcy50cmF5WCwgdGhpcy50cmF5WSAtIDIwLCBgKyR7ZWFybmVkUG9pbnRzfSBwdHNgLCAnI2ZmZjllYicpO1xuICAgIHRoaXMuc3Bhd25GbG9hdGluZ1BvcHVwKFxuICAgICAgdGhpcy50aXBKYXJDb250YWluZXIueCxcbiAgICAgIHRoaXMudGlwSmFyQ29udGFpbmVyLnkgLSAzNixcbiAgICAgIGArJHtmb3JtYXRDZW50cyh0aXBDZW50cyl9IFRpcCFgLFxuICAgICAgJyNmZmQ3NmInXG4gICAgKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy50aXBKYXJTcHJpdGUsXG4gICAgICBzY2FsZTogdGhpcy50aXBKYXJTcHJpdGUuc2NhbGUgKiAxLjE4LFxuICAgICAgZHVyYXRpb246IDE0MCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgfSk7XG5cbiAgICB0aGlzLnNob3dGZWVkYmFjayhyZXMuZmVlZGJhY2tUaXRsZSwgYCR7cmVzLmZlZWRiYWNrRGV0YWlsfSBcdTAwQjcgKyR7Zm9ybWF0Q2VudHModGlwQ2VudHMpfSBUaXAhYCwgdHJ1ZSk7XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgdGhpcy5zYXZlUHJvZ3Jlc3NDaGVja3BvaW50KCk7XG5cbiAgICAvLyBBZHZhbmNlIHRvIG5leHQgY3VzdG9tZXIgb3Igd2F2ZSBzdW1tYXJ5XG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDEyNTAsICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5zY2VuZS5pc0FjdGl2ZSgpKSByZXR1cm47XG4gICAgICBpZiAodGhpcy5tb2RlID09PSAncnVzaCcgJiYgdGhpcy5jdXN0b21lcnNTZXJ2ZWQgPj0gdGhpcy53YXZlVGFyZ2V0ICogdGhpcy53YXZlTnVtYmVyKSB7XG4gICAgICAgIHRoaXMuZmluaXNoUm91bmQodHJ1ZSk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnNwYXduTmV4dEN1c3RvbWVyKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVdyb25nU3VibWlzc2lvbihyZXM6IFZhbGlkYXRpb25SZXN1bHQpOiB2b2lkIHtcbiAgICBiYXphYXJBdWRpby5wbGF5TWlzbWF0Y2goKTtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ3J1c2gnKSB7XG4gICAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgIH1cbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcblxuICAgIC8vIFNoYWtlIGJyYXNzIHRyYXkgZ2VudGx5XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMudHJheVNwcml0ZSxcbiAgICAgIHg6IHRoaXMudHJheVggKyA4LFxuICAgICAgZHVyYXRpb246IDUwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIHJlcGVhdDogMyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHRoaXMudHJheVNwcml0ZS5zZXRYKHRoaXMudHJheVgpLFxuICAgIH0pO1xuXG4gICAgdGhpcy5zaG93RmVlZGJhY2socmVzLmZlZWRiYWNrVGl0bGUsIHJlcy5mZWVkYmFja0RldGFpbCwgZmFsc2UpO1xuXG4gICAgaWYgKHRoaXMubW9kZSA9PT0gJ3J1c2gnICYmIHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDkwMCwgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY2VuZS5pc0FjdGl2ZSgpKSB0aGlzLmZpbmlzaFJvdW5kKGZhbHNlKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25OZXh0Q3VzdG9tZXIoZm9yY2VkRXZlbnQ/OiBNYXJrZXRFdmVudFR5cGUpOiB2b2lkIHtcbiAgICB0aGlzLmF3YWl0aW5nTmV4dEN1c3RvbWVyID0gZmFsc2U7XG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuZmVlZGJhY2tDb250YWluZXIpO1xuICAgIHRoaXMuZmVlZGJhY2tDb250YWluZXIuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5jbGVhclRyYXkoKTtcbiAgICB0aGlzLm9yZGVySW5kZXggKz0gMTtcblxuICAgIC8vIFRyaWdnZXIgZHluYW1pYyBtYXJrZXQgZXZlbnRzIGV2ZXJ5IDNyZCBvcmRlciAob3Igd2hlbiBmb3JjZWQpXG4gICAgaWYgKGZvcmNlZEV2ZW50ICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIHRoaXMuYWN0aXZlRXZlbnQgPSBmb3JjZWRFdmVudDtcbiAgICB9IGVsc2UgaWYgKHRoaXMub3JkZXJJbmRleCAlIDMgPT09IDApIHtcbiAgICAgIGNvbnN0IGN5Y2xlOiBNYXJrZXRFdmVudFR5cGVbXSA9IFsncmFpbicsICd2aXAnLCAnbXVzaWNpYW4nXTtcbiAgICAgIHRoaXMuYWN0aXZlRXZlbnQgPSBjeWNsZVsoTWF0aC5mbG9vcih0aGlzLm9yZGVySW5kZXggLyAzKSAtIDEpICUgY3ljbGUubGVuZ3RoXTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5hY3RpdmVFdmVudCA9ICdub25lJztcbiAgICB9XG5cbiAgICBiYXphYXJBdWRpby5zZXRSYWluKHRoaXMuYWN0aXZlRXZlbnQgPT09ICdyYWluJyk7XG4gICAgaWYgKHRoaXMuYWN0aXZlRXZlbnQgPT09ICd2aXAnIHx8IHRoaXMuYWN0aXZlRXZlbnQgPT09ICdtdXNpY2lhbicpIHtcbiAgICAgIGJhemFhckF1ZGlvLnBsYXlGYW5mYXJlKCk7XG4gICAgfVxuXG4gICAgdGhpcy5jdXJyZW50T3JkZXIgPSBnZW5lcmF0ZU9yZGVyKHRoaXMub3JkZXJJbmRleCwgdGhpcy5tb2RlLCB0aGlzLmFjdGl2ZUV2ZW50LCB0aGlzLnVwZ3JhZGVzKTtcbiAgICB0aGlzLm9yZGVyRHVyYXRpb24gPSB0aGlzLmN1cnJlbnRPcmRlci50aW1lTGltaXRTZWM7XG4gICAgdGhpcy50aW1lUmVtYWluaW5nID0gdGhpcy5vcmRlckR1cmF0aW9uO1xuXG4gICAgdGhpcy5yZW5kZXJDdXN0b21lck9yZGVyKCk7XG4gICAgdGhpcy5yZWZyZXNoRHJhd2VyUmVzdHJpY3Rpb25zKCk7XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG5cbiAgICAvLyBTbGlkZS1pbiBlbnRyYW5jZSBhbmltYXRpb24gZm9yIGN1c3RvbWVyXG4gICAgY29uc3QgdGFyZ2V0WSA9IHRoaXMuY3VzdG9tZXJDb250YWluZXIueTtcbiAgICB0aGlzLmN1c3RvbWVyQ29udGFpbmVyLnNldEFscGhhKDApLnNldFkodGFyZ2V0WSAtIDE4KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5jdXN0b21lckNvbnRhaW5lcixcbiAgICAgIHk6IHRhcmdldFksXG4gICAgICBhbHBoYTogMSxcbiAgICAgIGR1cmF0aW9uOiAyODAsXG4gICAgICBlYXNlOiAnQ3ViaWMuT3V0JyxcbiAgICB9KTtcblxuICAgIHRoaXMuc3luY0hhbmRsZSgpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJFdmVudChldjogTWFya2V0RXZlbnRUeXBlKTogdm9pZCB7XG4gICAgaWYgKHRoaXMucm91bmRPdmVyKSByZXR1cm47XG4gICAgdGhpcy5zcGF3bk5leHRDdXN0b21lcihldik7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckN1c3RvbWVyT3JkZXIoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmN1cnJlbnRPcmRlcikgcmV0dXJuO1xuICAgIGNvbnN0IG9yZCA9IHRoaXMuY3VycmVudE9yZGVyO1xuICAgIHRoaXMuY3VzdG9tZXJQb3J0cmFpdC5zZXRGcmFtZShvcmQuY3VzdG9tZXJGcmFtZSk7XG4gICAgdGhpcy5pdGVtSWNvbi5zZXRGcmFtZShvcmQuaXRlbS5mcmFtZSk7XG4gICAgdGhpcy5pdGVtVGl0bGVUZXh0LnNldFRleHQoYCR7b3JkLmN1c3RvbWVyTmFtZX06ICR7b3JkLml0ZW0ubmFtZX1gKTtcbiAgICB0aGlzLnByaWNlVGV4dC5zZXRUZXh0KGBQcmljZTogJHtmb3JtYXRDZW50cyhvcmQucHJpY2VDZW50cyl9YCk7XG4gICAgdGhpcy5wYWlkTGFiZWxUZXh0LnNldFRleHQoYFBhaWQ6ICR7Zm9ybWF0RG9sbGFyRnVsbChvcmQucGFpZENlbnRzKX1gKTtcbiAgICB0aGlzLmNvbnN0cmFpbnRUZXh0LnNldFRleHQob3JkLmNvbnN0cmFpbnQubGFiZWwpO1xuXG4gICAgLy8gUmVidWlsZCB2aXN1YWwgcGF5bWVudCBjb2luL2JpbGwgcGlsZVxuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnBheW1lbnRTcHJpdGVzKSBzLmRlc3Ryb3koKTtcbiAgICB0aGlzLnBheW1lbnRTcHJpdGVzID0gW107XG4gICAgZm9yIChjb25zdCBpZCBvZiBvcmQucGF5bWVudEJyZWFrZG93bikge1xuICAgICAgY29uc3QgZGVmID0gREVOT01fQllfSURbaWRdO1xuICAgICAgY29uc3Qgc3AgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCBkZWYudGV4dHVyZUtleSwgZGVmLmZyYW1lKS5zZXRPcmlnaW4oMC41KTtcbiAgICAgIHRoaXMuY3VzdG9tZXJDb250YWluZXIuYWRkKHNwKTtcbiAgICAgIHRoaXMucGF5bWVudFNwcml0ZXMucHVzaChzcCk7XG4gICAgfVxuXG4gICAgdGhpcy5sYXlvdXRDdXN0b21lckJ1YmJsZSh0aGlzLnNjYWxlLndpZHRoLCB0aGlzLnNjYWxlLmhlaWdodCk7XG4gICAgdGhpcy51cGRhdGVUaW1lckJhcigpO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoRHJhd2VyUmVzdHJpY3Rpb25zKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3Qgc2xvdCBvZiB0aGlzLmRyYXdlclNsb3RzKSB7XG4gICAgICBjb25zdCBiYW5uZWQgPSB0aGlzLmlzRGVub21pbmF0aW9uQmFubmVkKHNsb3QuaWQpO1xuICAgICAgc2xvdC5vdXRCYWRnZS5zZXRWaXNpYmxlKGJhbm5lZCk7XG4gICAgICBzbG90Lmljb24uc2V0QWxwaGEoYmFubmVkID8gMC4zNSA6IDEpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVHJheVRvdGFsUGxhcXVlKHJldmVhbGVkQ2VudHM6IG51bWJlciB8IG51bGwsIG9rOiBib29sZWFuIHwgbnVsbCk6IHZvaWQge1xuICAgIGNvbnN0IHRleHQgPVxuICAgICAgcmV2ZWFsZWRDZW50cyA9PT0gbnVsbFxuICAgICAgICA/IGBUcmF5IFRvdGFsOiA/Pz8gICgke3RoaXMudHJheVBpZWNlcy5sZW5ndGh9KWBcbiAgICAgICAgOiBgVHJheSBUb3RhbDogJHtmb3JtYXRDZW50cyhyZXZlYWxlZENlbnRzKX0gJHtvayA/ICdcdTI3MTMnIDogJ1x1MjcxNyd9YDtcbiAgICB0aGlzLnRyYXlUb3RhbFRleHQuc2V0VGV4dCh0ZXh0KTtcbiAgICBjb25zdCBwYWRYID0gMTg7XG4gICAgY29uc3QgcHcgPSBNYXRoLm1heCgxNTYsIHRoaXMudHJheVRvdGFsVGV4dC53aWR0aCArIHBhZFggKiAyKTtcbiAgICBjb25zdCBwaCA9IDMyO1xuICAgIHRoaXMudHJheVRvdGFsQmcuY2xlYXIoKTtcbiAgICBjb25zdCBmaWxsID1cbiAgICAgIG9rID09PSBudWxsID8gUEFMRVRURS53b29kRGFyayA6IG9rID8gUEFMRVRURS5zYWdlIDogUEFMRVRURS50ZXJyYWNvdHRhO1xuICAgIHRoaXMudHJheVRvdGFsQmcuZmlsbFN0eWxlKGZpbGwsIDAuOTYpLmZpbGxSb3VuZGVkUmVjdCgtcHcgLyAyLCAtcGggLyAyLCBwdywgcGgsIDExKTtcbiAgICB0aGlzLnRyYXlUb3RhbEJnLmxpbmVTdHlsZSgyLCBQQUxFVFRFLnNhZmZyb24sIDAuOSkuc3Ryb2tlUm91bmRlZFJlY3QoLXB3IC8gMiwgLXBoIC8gMiwgcHcsIHBoLCAxMSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdUcmF5R2xvdyhhY3RpdmU6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnRyYXlHbG93LmNsZWFyKCk7XG4gICAgaWYgKGFjdGl2ZSkge1xuICAgICAgdGhpcy50cmF5R2xvdy5saW5lU3R5bGUoNiwgUEFMRVRURS5zYWZmcm9uQnJpZ2h0LCAwLjg1KTtcbiAgICAgIHRoaXMudHJheUdsb3cuc3Ryb2tlQ2lyY2xlKHRoaXMudHJheVgsIHRoaXMudHJheVksIHRoaXMudHJheVJhZGl1cyArIDUpO1xuICAgIH0gZWxzZSBpZiAodGhpcy51cGdyYWRlcy50cmF5X3BvbGlzaCA+IDApIHtcbiAgICAgIHRoaXMudHJheUdsb3cubGluZVN0eWxlKDMsIFBBTEVUVEUuc2FmZnJvbiwgMC4zNSArIHRoaXMudXBncmFkZXMudHJheV9wb2xpc2ggKiAwLjE0KTtcbiAgICAgIHRoaXMudHJheUdsb3cuc3Ryb2tlQ2lyY2xlKHRoaXMudHJheVgsIHRoaXMudHJheVksIHRoaXMudHJheVJhZGl1cyArIDIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd0ZlZWRiYWNrKHRpdGxlOiBzdHJpbmcsIGRldGFpbDogc3RyaW5nLCBvazogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tUaXRsZS5zZXRUZXh0KHRpdGxlKTtcbiAgICB0aGlzLmZlZWRiYWNrRGV0YWlsLnNldFRleHQoZGV0YWlsKTtcbiAgICBjb25zdCBidyA9IE1hdGgubWluKHRoaXMuc2NhbGUud2lkdGggLSA0MCwgTWF0aC5tYXgodGhpcy5mZWVkYmFja1RpdGxlLndpZHRoLCB0aGlzLmZlZWRiYWNrRGV0YWlsLndpZHRoKSArIDQ0KTtcbiAgICBjb25zdCBiaCA9IDU4O1xuICAgIHRoaXMuZmVlZGJhY2tCZy5jbGVhcigpO1xuICAgIHRoaXMuZmVlZGJhY2tCZy5maWxsU3R5bGUoMHgxZTBlMDYsIDAuNCkuZmlsbFJvdW5kZWRSZWN0KC1idyAvIDIgKyAzLCAtYmggLyAyICsgNCwgYncsIGJoLCAxNCk7XG4gICAgdGhpcy5mZWVkYmFja0JnLmZpbGxTdHlsZShvayA/IFBBTEVUVEUuc2FnZSA6IFBBTEVUVEUudGVycmFjb3R0YSwgMC45NykuZmlsbFJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgMTQpO1xuICAgIHRoaXMuZmVlZGJhY2tCZy5saW5lU3R5bGUoMi41LCBQQUxFVFRFLnNhZmZyb25CcmlnaHQsIDAuOTUpLnN0cm9rZVJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgMTQpO1xuXG4gICAgdGhpcy50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMuZmVlZGJhY2tDb250YWluZXIpO1xuICAgIHRoaXMuZmVlZGJhY2tDb250YWluZXIuc2V0QWxwaGEoMSkuc2V0U2NhbGUoMC45Mik7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMuZmVlZGJhY2tDb250YWluZXIsXG4gICAgICBzY2FsZTogMSxcbiAgICAgIGR1cmF0aW9uOiAxNDAsXG4gICAgICBlYXNlOiAnQmFjay5PdXQnLFxuICAgIH0pO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmZlZWRiYWNrQ29udGFpbmVyLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBkZWxheTogb2sgPyAxMDUwIDogMjEwMCxcbiAgICAgIGR1cmF0aW9uOiAyODAsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRpbmdQb3B1cCh4OiBudW1iZXIsIHk6IG51bWJlciwgdGV4dDogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgY29uc3QgdCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzJhMTUwOScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSlcbiAgICAgIC5zZXREZXB0aCg1MCk7XG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHQsXG4gICAgICB5OiB5IC0gNTQsXG4gICAgICBhbHBoYTogMCxcbiAgICAgIGR1cmF0aW9uOiA5NTAsXG4gICAgICBlYXNlOiAnQ3ViaWMuT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHQuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZWZyZXNoSHVkKCk6IHZvaWQge1xuICAgIHRoaXMuaHVkU2NvcmVUZXh0Py5zZXRUZXh0KGBTY29yZTogJHt0aGlzLnNjb3JlfWApO1xuICAgIHRoaXMuaHVkU3RyZWFrVGV4dD8uc2V0VGV4dChgU3RyZWFrOiAke3RoaXMuc3RyZWFrfWApO1xuICAgIGlmICh0aGlzLm1vZGUgPT09ICdydXNoJykge1xuICAgICAgdGhpcy5odWRMaXZlc1RleHQ/LnNldFRleHQoJ1x1MjY2NScucmVwZWF0KE1hdGgubWF4KDAsIHRoaXMubGl2ZXMpKSB8fCAnXHUyNjYxJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaHVkTGl2ZXNUZXh0Py5zZXRUZXh0KCdSZWxheGVkJyk7XG4gICAgfVxuXG4gICAgdGhpcy50aXBBbW91bnRUZXh0Py5zZXRUZXh0KGZvcm1hdERvbGxhckZ1bGwodGhpcy50aXBCYW5rQ2VudHMpKTtcblxuICAgIC8vIFNob3cgYmFubmVycyB3aGVuIHVwZ3JhZGVkXG4gICAgY29uc3QgaGFzQmFubmVycyA9IHRoaXMudXBncmFkZXMuYmFubmVycyA+IDA7XG4gICAgdGhpcy5iYW5uZXJMZWZ0Py5zZXRWaXNpYmxlKGhhc0Jhbm5lcnMpO1xuICAgIHRoaXMuYmFubmVyUmlnaHQ/LnNldFZpc2libGUoaGFzQmFubmVycyk7XG5cbiAgICAvLyBFdmVudCBwaWxsXG4gICAgaWYgKHRoaXMuYWN0aXZlRXZlbnQgPT09ICdub25lJykge1xuICAgICAgdGhpcy5odWRFdmVudFBpbGw/LnNldFZpc2libGUoZmFsc2UpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBtYXA6IFJlY29yZDxFeGNsdWRlPE1hcmtldEV2ZW50VHlwZSwgJ25vbmUnPiwgeyBsYWJlbDogc3RyaW5nOyBjb2xvcjogbnVtYmVyIH0+ID0ge1xuICAgICAgICByYWluOiB7IGxhYmVsOiAnXHUyNjE0IFN1ZGRlbiBSYWluICgrMTBcdTAwQTIgVGlwKScsIGNvbG9yOiAweDJjNjY4MCB9LFxuICAgICAgICB2aXA6IHsgbGFiZWw6ICdcdUQ4M0RcdURDNTEgUm95YWwgVklQICgyXHUwMEQ3IFRpcHMhKScsIGNvbG9yOiAweDljMmM0NCB9LFxuICAgICAgICBtdXNpY2lhbjogeyBsYWJlbDogJ1x1RDgzQ1x1REZCNSBTdHJlZXQgTXVzaWNpYW4gKDEuNVx1MDBENyBUaXBzISknLCBjb2xvcjogMHhiODZmMWMgfSxcbiAgICAgIH07XG4gICAgICBjb25zdCBjZmcgPSBtYXBbdGhpcy5hY3RpdmVFdmVudF07XG4gICAgICB0aGlzLmh1ZEV2ZW50VGV4dC5zZXRUZXh0KGNmZy5sYWJlbCk7XG4gICAgICBjb25zdCBwdyA9IHRoaXMuaHVkRXZlbnRUZXh0LndpZHRoICsgMjQ7XG4gICAgICB0aGlzLmh1ZEV2ZW50QmcuY2xlYXIoKTtcbiAgICAgIHRoaXMuaHVkRXZlbnRCZy5maWxsU3R5bGUoY2ZnLmNvbG9yLCAxKS5maWxsUm91bmRlZFJlY3QoLXB3IC8gMiwgLTE0LCBwdywgMjgsIDE0KTtcbiAgICAgIHRoaXMuaHVkRXZlbnRCZy5saW5lU3R5bGUoMS41LCBQQUxFVFRFLnNhZmZyb25CcmlnaHQsIDAuOSkuc3Ryb2tlUm91bmRlZFJlY3QoLXB3IC8gMiwgLTE0LCBwdywgMjgsIDE0KTtcbiAgICAgIHRoaXMuaHVkRXZlbnRQaWxsLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfVxuXG4gICAgLy8gU2hvcCBhZmZvcmRhYmlsaXR5IGRvdFxuICAgIGNvbnN0IGNhbkFmZm9yZCA9IFVQR1JBREVTLnNvbWUoKHUpID0+IHtcbiAgICAgIGNvbnN0IGx2ID0gdGhpcy51cGdyYWRlc1t1LmlkXTtcbiAgICAgIHJldHVybiBsdiA8IHUubWF4TGV2ZWwgJiYgdGhpcy50aXBCYW5rQ2VudHMgPj0gdS5jb3N0c1tsdl07XG4gICAgfSk7XG4gICAgdGhpcy5zaG9wQnRuQmFkZ2U/LnNldFZpc2libGUoY2FuQWZmb3JkKTtcbiAgICB0aGlzLmRyYXdUcmF5R2xvdyhmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRpbWVyQmFyKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ1MCB8fCB3IDwgNzQwO1xuICAgIGNvbnN0IGJhclcgPSBNYXRoLm1pbih3ICogMC41MiwgNDYwKTtcbiAgICBjb25zdCBiYXJIID0gY29tcGFjdCA/IDEwIDogMTM7XG4gICAgY29uc3QgYnggPSB0aGlzLnNwZWVjaEJnLmdldERhdGEoJ2JhclgnKSBhcyBudW1iZXIgPz8gMDtcbiAgICBjb25zdCBieSA9IHRoaXMuc3BlZWNoQmcuZ2V0RGF0YSgnYmFyWScpIGFzIG51bWJlciA/PyA2ODtcblxuICAgIHRoaXMudGltZXJUcmFjay5jbGVhcigpO1xuICAgIHRoaXMudGltZXJGaWxsLmNsZWFyKCk7XG5cbiAgICBpZiAodGhpcy5tb2RlID09PSAncmVsYXhlZCcpIHtcbiAgICAgIHRoaXMudGltZXJUcmFjay5maWxsU3R5bGUoUEFMRVRURS50ZWFsRGFyaywgMC44NSkuZmlsbFJvdW5kZWRSZWN0KGJ4LCBieSwgMTQ4LCBiYXJIICsgNiwgOCk7XG4gICAgICB0aGlzLnRpbWVyTGFiZWwuc2V0UG9zaXRpb24oYnggKyA3NCwgYnkgKyAoYmFySCArIDYpIC8gMikuc2V0VGV4dCgnUmVsYXhlZCBcdTAwQjcgTm8gVGltZXInKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IHJhdGlvID0gdGhpcy5vcmRlckR1cmF0aW9uID4gMCA/IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMudGltZVJlbWFpbmluZyAvIHRoaXMub3JkZXJEdXJhdGlvbiwgMCwgMSkgOiAxO1xuICAgIHRoaXMudGltZXJUcmFjay5maWxsU3R5bGUoMHgzYTIyMTMsIDAuODUpLmZpbGxSb3VuZGVkUmVjdChieCwgYnksIGJhclcsIGJhckgsIDYpO1xuICAgIGNvbnN0IGNvbG9yID0gcmF0aW8gPiAwLjUgPyAweDUyYTM1ZSA6IHJhdGlvID4gMC4yNSA/IDB4ZTlhOTM2IDogMHhjOTRmMzU7XG4gICAgaWYgKHJhdGlvID4gMC4wMSkge1xuICAgICAgdGhpcy50aW1lckZpbGwuZmlsbFN0eWxlKGNvbG9yLCAxKS5maWxsUm91bmRlZFJlY3QoYnggKyAyLCBieSArIDIsIE1hdGgubWF4KDQsIChiYXJXIC0gNCkgKiByYXRpbyksIGJhckggLSA0LCA0KTtcbiAgICB9XG4gICAgdGhpcy50aW1lckxhYmVsXG4gICAgICAuc2V0UG9zaXRpb24oYnggKyBiYXJXICsgMjQsIGJ5ICsgYmFySCAvIDIpXG4gICAgICAuc2V0VGV4dChgJHtNYXRoLmNlaWwodGhpcy50aW1lUmVtYWluaW5nKX1zYClcbiAgICAgIC5zZXRDb2xvcihyYXRpbyA8PSAwLjI1ID8gJyNiMzJkMTcnIDogJyM0YTJhMTYnKVxuICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZVNob3Aob3BlbjogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuc2hvcE9wZW4gPSBvcGVuO1xuICAgIGlmIChvcGVuKSB7XG4gICAgICB0aGlzLnJlbmRlclNob3BNb2RhbCgpO1xuICAgICAgdGhpcy5tb2RhbENvbnRhaW5lci5zZXRWaXNpYmxlKHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICAgIHRoaXMubW9kYWxDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuICAgIHRoaXMuc3luY0hhbmRsZSgpO1xuICB9XG5cbiAgcHVibGljIGJ1eVVwZ3JhZGUoaWQ6IFVwZ3JhZGVJZCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IGRlZiA9IFVQR1JBREVTLmZpbmQoKHUpID0+IHUuaWQgPT09IGlkKTtcbiAgICBpZiAoIWRlZikgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGx2ID0gdGhpcy51cGdyYWRlc1tpZF07XG4gICAgaWYgKGx2ID49IGRlZi5tYXhMZXZlbCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNvc3QgPSBkZWYuY29zdHNbbHZdO1xuICAgIGlmICh0aGlzLnRpcEJhbmtDZW50cyA8IGNvc3QpIHtcbiAgICAgIGJhemFhckF1ZGlvLnBsYXlNaXNtYXRjaCgpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICB0aGlzLnRpcEJhbmtDZW50cyAtPSBjb3N0O1xuICAgIHRoaXMudXBncmFkZXNbaWRdID0gbHYgKyAxO1xuICAgIGJhemFhckF1ZGlvLnBsYXlGYW5mYXJlKCk7XG4gICAgdGhpcy5yZWZyZXNoSHVkKCk7XG4gICAgdGhpcy5zYXZlUHJvZ3Jlc3NDaGVja3BvaW50KCk7XG4gICAgaWYgKHRoaXMuc2hvcE9wZW4pIHRoaXMucmVuZGVyU2hvcE1vZGFsKCk7XG4gICAgdGhpcy5zeW5jSGFuZGxlKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclNob3BNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0NTAgfHwgdyA8IDcwMDtcblxuICAgIGNvbnN0IHNjcmltID0gdGhpcy5hZGQucmVjdGFuZ2xlKHcgLyAyLCBoIC8gMiwgdywgaCwgMHgxYzBkMDYsIDAuNzIpLnNldEludGVyYWN0aXZlKCk7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5hZGQoc2NyaW0pO1xuXG4gICAgY29uc3QgcGFuZWxXID0gTWF0aC5taW4odyAtIDMyLCBjb21wYWN0ID8gNTgwIDogNjUwKTtcbiAgICBjb25zdCBwYW5lbEggPSBNYXRoLm1pbihoIC0gMjgsIGNvbXBhY3QgPyAzMzAgOiA0MjApO1xuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG4gICAgY29uc3QgY3kgPSBoIC8gMjtcblxuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmQuZmlsbFN0eWxlKFBBTEVUVEUucGFyY2htZW50LCAwLjk5KS5maWxsUm91bmRlZFJlY3QoY3ggLSBwYW5lbFcgLyAyLCBjeSAtIHBhbmVsSCAvIDIsIHBhbmVsVywgcGFuZWxILCAyMCk7XG4gICAgY2FyZC5saW5lU3R5bGUoNSwgUEFMRVRURS53b29kTWlkLCAxKS5zdHJva2VSb3VuZGVkUmVjdChjeCAtIHBhbmVsVyAvIDIsIGN5IC0gcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDIwKTtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLmFkZChjYXJkKTtcblxuICAgIGNvbnN0IGhlYWRlciA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSBwYW5lbEggLyAyICsgKGNvbXBhY3QgPyAyOCA6IDM0KSwgJ1NUQUxMIFVQR1JBREVTIFNIT1AnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcyNHB4JyA6ICczMHB4JyxcbiAgICAgICAgY29sb3I6ICcjOGYyZTFiJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3QgYmFua1R4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChjeCwgY3kgLSBwYW5lbEggLyAyICsgKGNvbXBhY3QgPyA1NCA6IDY2KSwgYFRpcCBKYXIgQmFsYW5jZTogJHtmb3JtYXREb2xsYXJGdWxsKHRoaXMudGlwQmFua0NlbnRzKX1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxNnB4JyA6ICcxOXB4JyxcbiAgICAgICAgY29sb3I6ICcjMWU2ZjczJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5hZGQoW2hlYWRlciwgYmFua1R4dF0pO1xuXG4gICAgY29uc3Qgcm93SCA9IGNvbXBhY3QgPyA2NCA6IDgyO1xuICAgIGNvbnN0IHN0YXJ0WSA9IGN5IC0gcGFuZWxIIC8gMiArIChjb21wYWN0ID8gMTA0IDogMTI2KTtcblxuICAgIFVQR1JBREVTLmZvckVhY2goKHUsIGkpID0+IHtcbiAgICAgIGNvbnN0IHJ5ID0gc3RhcnRZICsgaSAqIChyb3dIICsgMTApO1xuICAgICAgY29uc3QgcncgPSBwYW5lbFcgLSA0NDtcbiAgICAgIGNvbnN0IGx2ID0gdGhpcy51cGdyYWRlc1t1LmlkXTtcbiAgICAgIGNvbnN0IG1heGVkID0gbHYgPj0gdS5tYXhMZXZlbDtcbiAgICAgIGNvbnN0IGNvc3QgPSBtYXhlZCA/IDAgOiB1LmNvc3RzW2x2XTtcbiAgICAgIGNvbnN0IGNhbkJ1eSA9ICFtYXhlZCAmJiB0aGlzLnRpcEJhbmtDZW50cyA+PSBjb3N0O1xuXG4gICAgICBjb25zdCByb3dHID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIHJvd0cuZmlsbFN0eWxlKDB4ZjJlM2M2LCAxKS5maWxsUm91bmRlZFJlY3QoY3ggLSBydyAvIDIsIHJ5IC0gcm93SCAvIDIsIHJ3LCByb3dILCAxMik7XG4gICAgICByb3dHLmxpbmVTdHlsZSgyLCBQQUxFVFRFLnBhcmNobWVudEJvcmRlciwgMC43KS5zdHJva2VSb3VuZGVkUmVjdChjeCAtIHJ3IC8gMiwgcnkgLSByb3dIIC8gMiwgcncsIHJvd0gsIDEyKTtcbiAgICAgIHRoaXMubW9kYWxDb250YWluZXIuYWRkKHJvd0cpO1xuXG4gICAgICBjb25zdCBuYW1lVCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGN4IC0gcncgLyAyICsgMTYsIHJ5IC0gKGNvbXBhY3QgPyAxMiA6IDE1KSwgYCR7dS5pY29uRW1vaml9ICR7dS5uYW1lfSAgKEx2ICR7bHZ9LyR7dS5tYXhMZXZlbH0pYCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE2cHgnIDogJzE5cHgnLFxuICAgICAgICAgIGNvbG9yOiBQQUxFVFRFLmlua1RleHQsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICAgIGNvbnN0IGRlc2NUID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoY3ggLSBydyAvIDIgKyAxNiwgcnkgKyAoY29tcGFjdCA/IDEyIDogMTQpLCB1LmRlc2NyaXB0aW9uLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgICBjb2xvcjogUEFMRVRURS5tdXRlZEluayxcbiAgICAgICAgICB3b3JkV3JhcDogeyB3aWR0aDogcncgLSAxNjAgfSxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgICAgdGhpcy5tb2RhbENvbnRhaW5lci5hZGQoW25hbWVULCBkZXNjVF0pO1xuXG4gICAgICAvLyBCdXkgYnV0dG9uXG4gICAgICBjb25zdCBidyA9IDExNjtcbiAgICAgIGNvbnN0IGJoID0gY29tcGFjdCA/IDQyIDogNDY7XG4gICAgICBjb25zdCBieCA9IGN4ICsgcncgLyAyIC0gYncgLyAyIC0gMTI7XG4gICAgICBjb25zdCBiRyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBiRy5maWxsU3R5bGUobWF4ZWQgPyAweDdkNmI1ZCA6IGNhbkJ1eSA/IFBBTEVUVEUuc2FnZSA6IDB4YjM5YTgyLCAxKS5maWxsUm91bmRlZFJlY3QoXG4gICAgICAgIGJ4IC0gYncgLyAyLFxuICAgICAgICByeSAtIGJoIC8gMixcbiAgICAgICAgYncsXG4gICAgICAgIGJoLFxuICAgICAgICAxMFxuICAgICAgKTtcbiAgICAgIGNvbnN0IGJMYmwgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dChieCwgcnksIG1heGVkID8gJ01BWEVEJyA6IGBCVVkgJHtmb3JtYXRDZW50cyhjb3N0KX1gLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTRweCcgOiAnMTZweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZmOWViJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgY29uc3QgYkhpdCA9IHRoaXMuYWRkLnpvbmUoYngsIHJ5LCBidywgTWF0aC5tYXgoYmgsIDQ0KSkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiBjYW5CdXkgfSk7XG4gICAgICBiSGl0Lm9uKCdwb2ludGVyZG93bicsICgpID0+IHRoaXMuYnV5VXBncmFkZSh1LmlkKSk7XG4gICAgICB0aGlzLm1vZGFsQ29udGFpbmVyLmFkZChbYkcsIGJMYmwsIGJIaXRdKTtcbiAgICB9KTtcblxuICAgIC8vIENsb3NlIGJ1dHRvblxuICAgIGNvbnN0IGNsb3NlVyA9IDE0ODtcbiAgICBjb25zdCBjbG9zZUggPSA0NDtcbiAgICBjb25zdCBjbG9zZVkgPSBjeSArIHBhbmVsSCAvIDIgLSAoY29tcGFjdCA/IDI4IDogMzQpO1xuICAgIGNvbnN0IGNsb3NlRyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgY2xvc2VHLmZpbGxTdHlsZShQQUxFVFRFLnRlcnJhY290dGEsIDEpLmZpbGxSb3VuZGVkUmVjdChjeCAtIGNsb3NlVyAvIDIsIGNsb3NlWSAtIGNsb3NlSCAvIDIsIGNsb3NlVywgY2xvc2VILCAxMik7XG4gICAgY29uc3QgY2xvc2VUID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGN4LCBjbG9zZVksICdCQUNLIFRPIFNUQUxMJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmOWViJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgY29uc3QgY2xvc2VIaXQgPSB0aGlzLmFkZC56b25lKGN4LCBjbG9zZVksIGNsb3NlVywgNDQpLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjbG9zZUhpdC5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBiYXphYXJBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMudG9nZ2xlU2hvcChmYWxzZSk7XG4gICAgfSk7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5hZGQoW2Nsb3NlRywgY2xvc2VULCBjbG9zZUhpdF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBmaW5pc2hSb3VuZCh3b246IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnJvdW5kT3ZlciA9IHRydWU7XG4gICAgdGhpcy5yb3VuZFdvbiA9IHdvbjtcbiAgICBiYXphYXJBdWRpby5zZXRSYWluKGZhbHNlKTtcbiAgICBpZiAod29uKSBiYXphYXJBdWRpby5wbGF5RmFuZmFyZSgpO1xuICAgIGVsc2UgYmF6YWFyQXVkaW8ucGxheU1pc21hdGNoKCk7XG4gICAgdGhpcy5zYXZlUHJvZ3Jlc3NDaGVja3BvaW50KCk7XG4gICAgdGhpcy5yZW5kZXJTdW1tYXJ5TW9kYWwoKTtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5zeW5jSGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclN1bW1hcnlNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA0NTAgfHwgdyA8IDcwMDtcblxuICAgIGNvbnN0IHNjcmltID0gdGhpcy5hZGQucmVjdGFuZ2xlKHcgLyAyLCBoIC8gMiwgdywgaCwgMHgxYzBkMDYsIDAuNzQpLnNldEludGVyYWN0aXZlKCk7XG4gICAgdGhpcy5tb2RhbENvbnRhaW5lci5hZGQoc2NyaW0pO1xuXG4gICAgY29uc3QgcGFuZWxXID0gTWF0aC5taW4odyAtIDM2LCBjb21wYWN0ID8gNTIwIDogNTYwKTtcbiAgICBjb25zdCBwYW5lbEggPSBNYXRoLm1pbihoIC0gMzIsIGNvbXBhY3QgPyAzMDAgOiAzNzApO1xuICAgIGNvbnN0IGN4ID0gdyAvIDI7XG4gICAgY29uc3QgY3kgPSBoIC8gMjtcblxuICAgIGNvbnN0IGNhcmQgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmQuZmlsbFN0eWxlKFBBTEVUVEUucGFyY2htZW50LCAwLjk5KS5maWxsUm91bmRlZFJlY3QoY3ggLSBwYW5lbFcgLyAyLCBjeSAtIHBhbmVsSCAvIDIsIHBhbmVsVywgcGFuZWxILCAyMCk7XG4gICAgY2FyZC5saW5lU3R5bGUoNSwgUEFMRVRURS53b29kTWlkLCAxKS5zdHJva2VSb3VuZGVkUmVjdChjeCAtIHBhbmVsVyAvIDIsIGN5IC0gcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDIwKTtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLmFkZChjYXJkKTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFxuICAgICAgICBjeCxcbiAgICAgICAgY3kgLSBwYW5lbEggKiAwLjM0LFxuICAgICAgICB0aGlzLnJvdW5kV29uID8gYFdBVkUgJHt0aGlzLndhdmVOdW1iZXJ9IENPTVBMRVRFIWAgOiAnTUFSS0VUIFNISUZUIEVOREVEJyxcbiAgICAgICAge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzI4cHgnIDogJzM2cHgnLFxuICAgICAgICAgIGNvbG9yOiB0aGlzLnJvdW5kV29uID8gJyMyZjZlM2InIDogJyM5YzJjMWInLFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBzdGF0cyA9IHRoaXMuYWRkXG4gICAgICAudGV4dChcbiAgICAgICAgY3gsXG4gICAgICAgIGN5IC0gcGFuZWxIICogMC4wMixcbiAgICAgICAgYFNjb3JlOiAke3RoaXMuc2NvcmV9ICAgXHUwMEI3ICAgQmVzdDogJHtNYXRoLm1heChnZXRTYXZlKCkuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKX1cXG5gICtcbiAgICAgICAgICBgQ3VzdG9tZXJzIFNlcnZlZDogJHt0aGlzLmN1c3RvbWVyc1NlcnZlZH0gICBcdTAwQjcgICBCZXN0IFN0cmVhazogJHt0aGlzLmJlc3RTdHJlYWt9XFxuYCArXG4gICAgICAgICAgYFRpcHMgRWFybmVkOiAke2Zvcm1hdERvbGxhckZ1bGwodGhpcy5ydW5UaXBzRWFybmVkKX0gICBcdTAwQjcgICBUaXAgSmFyOiAke2Zvcm1hdERvbGxhckZ1bGwodGhpcy50aXBCYW5rQ2VudHMpfWAsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzE1cHgnIDogJzE4cHgnLFxuICAgICAgICAgIGNvbG9yOiBQQUxFVFRFLmlua1RleHQsXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA4LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLmFkZChbdGl0bGUsIHN0YXRzXSk7XG5cbiAgICBjb25zdCBidG5ZID0gY3kgKyBwYW5lbEggKiAwLjMxO1xuICAgIGNvbnN0IGJ0blcgPSBNYXRoLm1pbigxODAsIChwYW5lbFcgLSA2MCkgLyAyKTtcbiAgICBjb25zdCBidG5IID0gNDg7XG5cbiAgICBjb25zdCBwcmltYXJ5TGJsID0gdGhpcy5yb3VuZFdvbiA/IGBORVhUIFdBVkUgJHt0aGlzLndhdmVOdW1iZXIgKyAxfWAgOiAnUExBWSBBR0FJTic7XG4gICAgdGhpcy5hZGRNb2RhbEJ1dHRvbihjeCAtIGJ0blcgLyAyIC0gMTAsIGJ0blksIGJ0blcsIGJ0bkgsIHByaW1hcnlMYmwsIFBBTEVUVEUuc2FnZSwgKCkgPT4ge1xuICAgICAgYmF6YWFyQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICBpZiAodGhpcy5yb3VuZFdvbikge1xuICAgICAgICB0aGlzLndhdmVOdW1iZXIgKz0gMTtcbiAgICAgICAgdGhpcy5saXZlcyA9IE1hdGgubWluKDMsIHRoaXMubGl2ZXMgKyAxKTtcbiAgICAgICAgdGhpcy5yb3VuZE92ZXIgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5tb2RhbENvbnRhaW5lci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgICAgIHRoaXMubW9kYWxDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHRoaXMuc3Bhd25OZXh0Q3VzdG9tZXIoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2NlbmUucmVzdGFydCh7IG1vZGU6IHRoaXMubW9kZSB9KTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuYWRkTW9kYWxCdXR0b24oY3ggKyBidG5XIC8gMiArIDEwLCBidG5ZLCBidG5XLCBidG5ILCAnTUFJTiBNRU5VJywgUEFMRVRURS50ZXJyYWNvdHRhLCAoKSA9PiB7XG4gICAgICBiYXphYXJBdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnQoJ1RpdGxlU2NlbmUnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgYWRkTW9kYWxCdXR0b24oXG4gICAgeDogbnVtYmVyLFxuICAgIHk6IG51bWJlcixcbiAgICB3OiBudW1iZXIsXG4gICAgaDogbnVtYmVyLFxuICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGcuZmlsbFN0eWxlKGNvbG9yLCAxKS5maWxsUm91bmRlZFJlY3QoeCAtIHcgLyAyLCB5IC0gaCAvIDIsIHcsIGgsIDEyKTtcbiAgICBnLmxpbmVTdHlsZSgyLCBQQUxFVFRFLnNhZmZyb25CcmlnaHQsIDAuOSkuc3Ryb2tlUm91bmRlZFJlY3QoeCAtIHcgLyAyLCB5IC0gaCAvIDIsIHcsIGgsIDEyKTtcbiAgICBjb25zdCB0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KHgsIHksIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE2cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY5ZWInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb25zdCBoaXQgPSB0aGlzLmFkZC56b25lKHgsIHksIHcsIE1hdGgubWF4KGgsIDQ0KSkuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGhpdC5vbigncG9pbnRlcmRvd24nLCBvbkNsaWNrKTtcbiAgICB0aGlzLm1vZGFsQ29udGFpbmVyLmFkZChbZywgdCwgaGl0XSk7XG4gIH1cblxuICBwcml2YXRlIHNhdmVQcm9ncmVzc0NoZWNrcG9pbnQoKTogdm9pZCB7XG4gICAgY29uc3QgcHJldiA9IGdldFNhdmUoKTtcbiAgICB2b2lkIHBlcnNpc3RTYXZlKHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHByZXYuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgIHRvdGFsU2VydmVkOiBNYXRoLm1heChwcmV2LnRvdGFsU2VydmVkLCB0aGlzLmN1c3RvbWVyc1NlcnZlZCksXG4gICAgICB0aXBCYW5rQ2VudHM6IHRoaXMudGlwQmFua0NlbnRzLFxuICAgICAgdXBncmFkZXM6IHsgLi4udGhpcy51cGdyYWRlcyB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBpbml0UmFpbkRyb3BzKCk6IHZvaWQge1xuICAgIHRoaXMucmFpbkRyb3BzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCA0MjsgaSsrKSB7XG4gICAgICB0aGlzLnJhaW5Ecm9wcy5wdXNoKHtcbiAgICAgICAgeDogTWF0aC5yYW5kb20oKSAqIHRoaXMuc2NhbGUud2lkdGgsXG4gICAgICAgIHk6IE1hdGgucmFuZG9tKCkgKiB0aGlzLnNjYWxlLmhlaWdodCAqIDAuNDUsXG4gICAgICAgIGxlbjogMTIgKyBNYXRoLnJhbmRvbSgpICogMTQsXG4gICAgICAgIHNwZWVkOiAzODAgKyBNYXRoLnJhbmRvbSgpICogMTgwLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXQodzogbnVtYmVyLCBoOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBjb21wYWN0ID0gaCA8IDQ1MCB8fCB3IDwgNzQwO1xuXG4gICAgLy8gQmFja2dyb3VuZCBjb3ZlclxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIEF3bmluZyAmIEJ1bnRpbmcgQmFubmVyc1xuICAgIGNvbnN0IGh1ZEggPSBjb21wYWN0ID8gNDIgOiA1MDtcbiAgICBjb25zdCBhd25pbmdTY2FsZVggPSBNYXRoLm1heCh3IC8gNTAwLCAxLjQpO1xuICAgIGNvbnN0IGF3bmluZ1NjYWxlWSA9IGNvbXBhY3QgPyAwLjI4IDogMC40MjtcbiAgICB0aGlzLmF3bmluZy5zZXRQb3NpdGlvbih3IC8gMiwgaHVkSCAtIDgpLnNldFNjYWxlKGF3bmluZ1NjYWxlWCwgYXduaW5nU2NhbGVZKTtcblxuICAgIGNvbnN0IGJTY2FsZSA9IE1hdGgubWluKDAuNjIsIHcgLyAxNTAwKTtcbiAgICB0aGlzLmJhbm5lckxlZnQuc2V0UG9zaXRpb24odyAqIDAuMTYsIGh1ZEggKyAyKS5zZXRTY2FsZShiU2NhbGUpO1xuICAgIHRoaXMuYmFubmVyUmlnaHQuc2V0UG9zaXRpb24odyAqIDAuODQsIGh1ZEggKyAyKS5zZXRTY2FsZShiU2NhbGUpO1xuXG4gICAgLy8gQ2VudGVyIEJyYXNzIFRyYXlcbiAgICB0aGlzLnRyYXlYID0gdyAqIDAuNTtcbiAgICB0aGlzLnRyYXlZID0gaCAqIChjb21wYWN0ID8gMC41NDUgOiAwLjU1NSk7XG4gICAgdGhpcy50cmF5UmFkaXVzID0gTWF0aC5taW4odyAqIDAuMTQ1LCBoICogKGNvbXBhY3QgPyAwLjE2NSA6IDAuMTg1KSk7XG4gICAgdGhpcy5jb2luQmFzZVNpemUgPSBNYXRoLm1heCg0MCwgTWF0aC5taW4oNzIsIHRoaXMudHJheVJhZGl1cyAqIDAuNTYpKTtcblxuICAgIHRoaXMudHJheVNwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnRyYXlYLCB0aGlzLnRyYXlZKS5zZXRTY2FsZSgodGhpcy50cmF5UmFkaXVzICogMikgLyA1MDQpO1xuICAgIHRoaXMudHJheVNoYWRvd1xuICAgICAgLnNldFBvc2l0aW9uKHRoaXMudHJheVggKyA0LCB0aGlzLnRyYXlZICsgOClcbiAgICAgIC5zZXRTaXplKHRoaXMudHJheVJhZGl1cyAqIDEuOTgsIHRoaXMudHJheVJhZGl1cyAqIDEuOTIpO1xuICAgIHRoaXMuZHJhd1RyYXlHbG93KGZhbHNlKTtcblxuICAgIC8vIEhpZGRlbiBUb3RhbCBQbGFxdWUgcmlnaHQgdW5kZXIgdHJheVxuICAgIHRoaXMudHJheVRvdGFsUGxhcXVlLnNldFBvc2l0aW9uKHRoaXMudHJheVgsIHRoaXMudHJheVkgKyB0aGlzLnRyYXlSYWRpdXMgKyAoY29tcGFjdCA/IDE0IDogMTgpKTtcbiAgICB0aGlzLnVwZGF0ZVRyYXlUb3RhbFBsYXF1ZShcbiAgICAgIHRoaXMudHJheVRvdGFsSGlkZGVuID8gbnVsbCA6IHRoaXMubGFzdFN1Ym1pdHRlZFRvdGFsLFxuICAgICAgdGhpcy50cmF5VG90YWxIaWRkZW4gPyBudWxsIDogdGhpcy5sYXN0U3VibWl0dGVkVG90YWwgPT09IHRoaXMuY3VycmVudE9yZGVyPy5jaGFuZ2VPd2VkQ2VudHNcbiAgICApO1xuXG4gICAgLy8gUmVwb3NpdGlvbiBhbnkgY29pbnMgY3VycmVudGx5IG9uIHRoZSB0cmF5XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMudHJheVBpZWNlcykge1xuICAgICAgdGhpcy5wb3NpdGlvblRyYXlQaWVjZShwKTtcbiAgICB9XG5cbiAgICAvLyBUaXAgSmFyIG9uIGxlZnQgb2YgY291bnRlclxuICAgIGNvbnN0IHRpcFggPSBNYXRoLm1heCg2NiwgdGhpcy50cmF5WCAtIHRoaXMudHJheVJhZGl1cyAtIE1hdGgubWluKDE1MCwgdyAqIDAuMTQpKTtcbiAgICBjb25zdCB0aXBZID0gdGhpcy50cmF5WSAtIDY7XG4gICAgdGhpcy50aXBKYXJDb250YWluZXIuc2V0UG9zaXRpb24odGlwWCwgdGlwWSk7XG4gICAgY29uc3QgdGlwU2l6ZSA9IE1hdGgubWluKDExMCwgdGhpcy50cmF5UmFkaXVzICogMC44NSk7XG4gICAgdGhpcy50aXBKYXJTcHJpdGUuc2V0U2NhbGUodGlwU2l6ZSAvIDI1Nik7XG4gICAgdGhpcy50aXBBbW91bnRUZXh0LnNldFkodGlwU2l6ZSAqIDAuNDQpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxNiA6IDIwKTtcbiAgICB0aGlzLnRpcFNob3BCYWRnZS5zZXRZKHRpcFNpemUgKiAwLjY1KS5zZXRGb250U2l6ZShjb21wYWN0ID8gMTAgOiAxMik7XG5cbiAgICAvLyBBY3Rpb24gQnV0dG9ucyBvbiByaWdodCBvZiBjb3VudGVyXG4gICAgY29uc3QgYWN0WCA9IE1hdGgubWluKHcgLSA4NCwgdGhpcy50cmF5WCArIHRoaXMudHJheVJhZGl1cyArIE1hdGgubWluKDE1NSwgdyAqIDAuMTQ1KSk7XG4gICAgY29uc3QgYnRuVyA9IE1hdGgubWluKDE1NCwgTWF0aC5tYXgoMTE0LCB3ICogMC4xMzUpKTtcbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDQ4IDogNjI7XG4gICAgdGhpcy5zdWJtaXRCdG4uc2V0UG9zaXRpb24oYWN0WCwgdGhpcy50cmF5WSAtIGJ0bkggKiAwLjYyKTtcbiAgICB0aGlzLmNsZWFyQnRuLnNldFBvc2l0aW9uKGFjdFgsIHRoaXMudHJheVkgKyBidG5IICogMC42Mik7XG4gICAgW3RoaXMuc3VibWl0QnRuLCB0aGlzLmNsZWFyQnRuXS5mb3JFYWNoKChiKSA9PiB7XG4gICAgICBiLnNldERhdGEoJ3NpemUnLCB7IHc6IGJ0blcsIGg6IGJ0bkggfSk7XG4gICAgICBjb25zdCBkcmF3ID0gYi5nZXREYXRhKCdkcmF3Rm4nKSBhcyAoYnc6IG51bWJlciwgYmg6IG51bWJlciwgaG92ZXI6IGJvb2xlYW4pID0+IHZvaWQ7XG4gICAgICBjb25zdCB0eHQgPSBiLmdldERhdGEoJ3RleHRPYmonKSBhcyBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgICAgIHR4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTUgOiAxOCk7XG4gICAgICBkcmF3KGJ0blcsIGJ0bkgsIGZhbHNlKTtcbiAgICB9KTtcblxuICAgIC8vIEZlZWRiYWNrIHRvYXN0IGNlbnRlcmVkIGFib3ZlIHRyYXlcbiAgICB0aGlzLmZlZWRiYWNrQ29udGFpbmVyLnNldFBvc2l0aW9uKHcgLyAyLCB0aGlzLnRyYXlZIC0gdGhpcy50cmF5UmFkaXVzIC0gKGNvbXBhY3QgPyAxMCA6IDE2KSk7XG5cbiAgICAvLyBDdXN0b21lciAmIHNwZWVjaCBidWJibGVcbiAgICB0aGlzLmxheW91dEN1c3RvbWVyQnViYmxlKHcsIGgpO1xuXG4gICAgLy8gQm90dG9tIFdvb2RlbiBDYXNoIFJlZ2lzdGVyIERyYXdlclxuICAgIHRoaXMubGF5b3V0RHJhd2VyKHcsIGgpO1xuXG4gICAgLy8gUmVidWlsZCBUb3AgSFVEIGNsZWFubHkgb24gcmVzaXplXG4gICAgdGhpcy5idWlsZFRvcEh1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRDdXN0b21lckJ1YmJsZSh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDUwIHx8IHcgPCA3NDA7XG4gICAgY29uc3QgaHVkSCA9IGNvbXBhY3QgPyA0MiA6IDUwO1xuICAgIGNvbnN0IGJhbmRUb3AgPSBodWRIICsgKGNvbXBhY3QgPyA4IDogMTQpO1xuICAgIGNvbnN0IGJ1YmJsZUggPSBjb21wYWN0ID8gODYgOiAxMTI7XG4gICAgY29uc3QgYnViYmxlVyA9IE1hdGgubWluKHcgLSAxNDAsIGNvbXBhY3QgPyA1MjAgOiA2MjApO1xuICAgIGNvbnN0IHBvcnRyYWl0U2l6ZSA9IGNvbXBhY3QgPyA3NCA6IDEwNDtcblxuICAgIGNvbnN0IHRvdGFsVyA9IHBvcnRyYWl0U2l6ZSArIDE0ICsgYnViYmxlVztcbiAgICBjb25zdCBzdGFydFggPSBNYXRoLm1heCgxNiwgKHcgLSB0b3RhbFcpIC8gMik7XG4gICAgY29uc3QgY2VudGVyWSA9IGJhbmRUb3AgKyBidWJibGVIIC8gMiArICh0aGlzLmFjdGl2ZUV2ZW50ID09PSAncmFpbicgPyA2IDogMCk7XG5cbiAgICB0aGlzLmN1c3RvbWVyQ29udGFpbmVyLnNldFBvc2l0aW9uKHN0YXJ0WCwgY2VudGVyWSk7XG4gICAgdGhpcy5jdXN0b21lclBvcnRyYWl0LnNldFBvc2l0aW9uKHBvcnRyYWl0U2l6ZSAvIDIsIC02KS5zZXRTY2FsZShwb3J0cmFpdFNpemUgLyAyNzApO1xuXG4gICAgY29uc3QgYnggPSBwb3J0cmFpdFNpemUgKyAxNDtcbiAgICBjb25zdCBieSA9IC1idWJibGVIIC8gMjtcblxuICAgIHRoaXMuc3BlZWNoQmcuY2xlYXIoKTtcbiAgICB0aGlzLnNwZWVjaEJnLmZpbGxTdHlsZSgweDIxMTEwOCwgMC4zMikuZmlsbFJvdW5kZWRSZWN0KGJ4ICsgMywgYnkgKyA0LCBidWJibGVXLCBidWJibGVILCAxNik7XG4gICAgdGhpcy5zcGVlY2hCZy5maWxsU3R5bGUoUEFMRVRURS5wYXJjaG1lbnQsIDAuOTcpLmZpbGxSb3VuZGVkUmVjdChieCwgYnksIGJ1YmJsZVcsIGJ1YmJsZUgsIDE2KTtcbiAgICB0aGlzLnNwZWVjaEJnLmxpbmVTdHlsZSgzLCBQQUxFVFRFLnBhcmNobWVudEJvcmRlciwgMSkuc3Ryb2tlUm91bmRlZFJlY3QoYngsIGJ5LCBidWJibGVXLCBidWJibGVILCAxNik7XG5cbiAgICBjb25zdCBpY29uU2l6ZSA9IGNvbXBhY3QgPyA1MiA6IDY4O1xuICAgIHRoaXMuaXRlbUljb24uc2V0UG9zaXRpb24oYnggKyBpY29uU2l6ZSAqIDAuNjUsIC0xMCkuc2V0U2NhbGUoaWNvblNpemUgLyAyNjApO1xuXG4gICAgY29uc3QgdGV4dFggPSBieCArIGljb25TaXplICogMS4yNTtcbiAgICB0aGlzLml0ZW1UaXRsZVRleHRcbiAgICAgIC5zZXRQb3NpdGlvbih0ZXh0WCwgYnkgKyAoY29tcGFjdCA/IDE4IDogMjIpKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxNiA6IDIwKTtcbiAgICB0aGlzLnByaWNlVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHRleHRYLCBieSArIChjb21wYWN0ID8gNDAgOiA0OCkpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/IDE2IDogMjApO1xuXG4gICAgLy8gUGFpZCBhbW91bnQgJiB2aXN1YWwgY29pbiBwaWxlIG9uIHRoZSByaWdodCBoYWxmIG9mIHNwZWVjaCBidWJibGVcbiAgICBjb25zdCBwYWlkWCA9IGJ4ICsgYnViYmxlVyAqIDAuNTI7XG4gICAgdGhpcy5wYWlkTGFiZWxUZXh0XG4gICAgICAuc2V0UG9zaXRpb24ocGFpZFgsIGJ5ICsgKGNvbXBhY3QgPyAxOCA6IDIyKSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTUgOiAxOCk7XG5cbiAgICBjb25zdCBtaW5pU2l6ZSA9IGNvbXBhY3QgPyAyNiA6IDM0O1xuICAgIHRoaXMucGF5bWVudFNwcml0ZXMuZm9yRWFjaCgoc3AsIGkpID0+IHtcbiAgICAgIGNvbnN0IGlkID0gdGhpcy5jdXJyZW50T3JkZXI/LnBheW1lbnRCcmVha2Rvd25baV07XG4gICAgICBjb25zdCBpc0JpbGwgPSBpZCA9PT0gJ2RvbGxhcic7XG4gICAgICBjb25zdCBzdGVwID0gaXNCaWxsID8gbWluaVNpemUgKiAxLjM1IDogbWluaVNpemUgKiAwLjkyO1xuICAgICAgc3Auc2V0UG9zaXRpb24ocGFpZFggKyAyMCArIGkgKiBNYXRoLm1pbihzdGVwLCA0MCksIGJ5ICsgKGNvbXBhY3QgPyA0NSA6IDUzKSk7XG4gICAgICBzcC5zZXRTY2FsZShpc0JpbGwgPyAobWluaVNpemUgKiAxLjU1KSAvIDM3MCA6IG1pbmlTaXplIC8gMjU2KTtcbiAgICB9KTtcblxuICAgIC8vIENvbnN0cmFpbnQgUGlsbCAodG9wLXJpZ2h0IGluc2lkZSBidWJibGUpXG4gICAgY29uc3QgY0xhYmVsVyA9IE1hdGgubWF4KDEwNCwgdGhpcy5jb25zdHJhaW50VGV4dC53aWR0aCArIDIwKTtcbiAgICBjb25zdCBjTGFiZWxIID0gY29tcGFjdCA/IDIyIDogMjY7XG4gICAgY29uc3QgY3ggPSBieCArIGJ1YmJsZVcgLSBjTGFiZWxXIC8gMiAtIDEwO1xuICAgIGNvbnN0IGN5ID0gYnkgKyAoY29tcGFjdCA/IDE4IDogMjIpO1xuICAgIGNvbnN0IGlzU3BlY2lhbCA9IHRoaXMuY3VycmVudE9yZGVyICYmIHRoaXMuY3VycmVudE9yZGVyLmNvbnN0cmFpbnQudHlwZSAhPT0gJ2Zld2VzdCc7XG4gICAgdGhpcy5jb25zdHJhaW50QmcuY2xlYXIoKTtcbiAgICB0aGlzLmNvbnN0cmFpbnRCZ1xuICAgICAgLmZpbGxTdHlsZShpc1NwZWNpYWwgPyBQQUxFVFRFLnRlcnJhY290dGEgOiBQQUxFVFRFLnRlYWwsIDEpXG4gICAgICAuZmlsbFJvdW5kZWRSZWN0KGN4IC0gY0xhYmVsVyAvIDIsIGN5IC0gY0xhYmVsSCAvIDIsIGNMYWJlbFcsIGNMYWJlbEgsIDExKTtcbiAgICB0aGlzLmNvbnN0cmFpbnRUZXh0LnNldFBvc2l0aW9uKGN4LCBjeSkuc2V0Rm9udFNpemUoY29tcGFjdCA/IDExIDogMTMpO1xuXG4gICAgLy8gVGltZXIgYmFyIGNvb3JkaW5hdGVzIHJpZ2h0IGJlbG93IHRoZSBtYWluIGluZm8gaW5zaWRlIHRoZSBidWJibGVcbiAgICB0aGlzLnNwZWVjaEJnLnNldERhdGEoJ2JhclgnLCBieCArIDE0KTtcbiAgICB0aGlzLnNwZWVjaEJnLnNldERhdGEoJ2JhclknLCBieSArIGJ1YmJsZUggLSAoY29tcGFjdCA/IDE2IDogMjApKTtcbiAgICB0aGlzLnVwZGF0ZVRpbWVyQmFyKCk7XG4gIH1cblxuICBwcml2YXRlIGxheW91dERyYXdlcih3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoIDwgNDUwIHx8IHcgPCA3NDA7XG4gICAgY29uc3QgZHJhd2VyVyA9IE1hdGgubWluKHcgLSAyMCwgY29tcGFjdCA/IDY0MCA6IDc4MCk7XG4gICAgY29uc3QgZHJhd2VySCA9IGNvbXBhY3QgPyA4NiA6IDExNDtcbiAgICBjb25zdCBkeCA9IHcgLyAyIC0gZHJhd2VyVyAvIDI7XG4gICAgY29uc3QgZHkgPSBoIC0gZHJhd2VySCAtIDg7XG5cbiAgICB0aGlzLmRyYXdlckZyYW1lLmNsZWFyKCk7XG4gICAgdGhpcy5kcmF3ZXJGcmFtZS5maWxsU3R5bGUoMHgxZjBmMDcsIDAuNSkuZmlsbFJvdW5kZWRSZWN0KGR4ICsgNCwgZHkgKyA0LCBkcmF3ZXJXLCBkcmF3ZXJILCAxNik7XG4gICAgdGhpcy5kcmF3ZXJGcmFtZS5maWxsU3R5bGUoUEFMRVRURS53b29kRGFyaywgMC45OCkuZmlsbFJvdW5kZWRSZWN0KGR4LCBkeSwgZHJhd2VyVywgZHJhd2VySCwgMTYpO1xuICAgIHRoaXMuZHJhd2VyRnJhbWUubGluZVN0eWxlKDMsIFBBTEVUVEUuc2FmZnJvbiwgMC44NSkuc3Ryb2tlUm91bmRlZFJlY3QoZHgsIGR5LCBkcmF3ZXJXLCBkcmF3ZXJILCAxNik7XG5cbiAgICBjb25zdCBwYWQgPSAxMDtcbiAgICBjb25zdCBnYXAgPSA4O1xuICAgIGNvbnN0IHNsb3RXID0gKGRyYXdlclcgLSBwYWQgKiAyIC0gZ2FwICogNCkgLyA1O1xuICAgIGNvbnN0IHNsb3RIID0gZHJhd2VySCAtIHBhZCAqIDI7XG5cbiAgICB0aGlzLmRyYXdlclNsb3RzLmZvckVhY2goKHNsb3QsIGkpID0+IHtcbiAgICAgIGNvbnN0IHN4ID0gZHggKyBwYWQgKyBzbG90VyAvIDIgKyBpICogKHNsb3RXICsgZ2FwKTtcbiAgICAgIGNvbnN0IHN5ID0gZHkgKyBkcmF3ZXJIIC8gMjtcbiAgICAgIHNsb3QuY29udGFpbmVyLnNldFBvc2l0aW9uKHN4LCBzeSk7XG5cbiAgICAgIGNvbnN0IGRlZiA9IERFTk9NX0JZX0lEW3Nsb3QuaWRdO1xuICAgICAgc2xvdC5iZy5jbGVhcigpO1xuICAgICAgc2xvdC5iZy5maWxsU3R5bGUoMHgyODE2MGMsIDEpLmZpbGxSb3VuZGVkUmVjdCgtc2xvdFcgLyAyLCAtc2xvdEggLyAyLCBzbG90Vywgc2xvdEgsIDEwKTtcbiAgICAgIHNsb3QuYmcubGluZVN0eWxlKDIsIGRlZi5zbG90QWNjZW50LCAwLjcpLnN0cm9rZVJvdW5kZWRSZWN0KC1zbG90VyAvIDIsIC1zbG90SCAvIDIsIHNsb3RXLCBzbG90SCwgMTApO1xuXG4gICAgICBjb25zdCBpY29uTWF4ID0gTWF0aC5taW4oc2xvdFcgKiAwLjYyLCBzbG90SCAqIDAuNTYpO1xuICAgICAgaWYgKHNsb3QuaWQgPT09ICdkb2xsYXInKSB7XG4gICAgICAgIHNsb3QuaWNvbi5zZXRQb3NpdGlvbigwLCAtc2xvdEggKiAwLjE0KS5zZXRTY2FsZSgoaWNvbk1heCAqIDEuNDUpIC8gMzcwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHNsb3QuaWNvbi5zZXRQb3NpdGlvbigwLCAtc2xvdEggKiAwLjE0KS5zZXRTY2FsZSgoaWNvbk1heCAqIGRlZi5zY2FsZUZhY3RvcikgLyAyNTYpO1xuICAgICAgfVxuICAgICAgc2xvdC5sYWJlbC5zZXRQb3NpdGlvbigwLCBzbG90SCAqIDAuMzIpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMyA6IDE2KTtcbiAgICAgIHNsb3QuaGl0Wm9uZS5zZXRTaXplKE1hdGgubWF4KHNsb3RXLCA0NCksIE1hdGgubWF4KHNsb3RILCA0NCkpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAqIDAuMDAxLCAwLjEpO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgLy8gUmFpbiBlZmZlY3RcbiAgICB0aGlzLnJhaW5PdmVybGF5LmNsZWFyKCk7XG4gICAgaWYgKHRoaXMuYWN0aXZlRXZlbnQgPT09ICdyYWluJykge1xuICAgICAgdGhpcy5yYWluT3ZlcmxheS5maWxsU3R5bGUoMHgxYTM1NDcsIDAuMTYpLmZpbGxSZWN0KDAsIDAsIHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0ICogMC40NCk7XG4gICAgICB0aGlzLnJhaW5PdmVybGF5LmxpbmVTdHlsZSgyLCAweGJmZTZmZiwgMC41NSk7XG4gICAgICBmb3IgKGNvbnN0IGRyb3Agb2YgdGhpcy5yYWluRHJvcHMpIHtcbiAgICAgICAgZHJvcC54IC09IGRyb3Auc3BlZWQgKiAwLjE4ICogZHQ7XG4gICAgICAgIGRyb3AueSArPSBkcm9wLnNwZWVkICogZHQ7XG4gICAgICAgIGlmIChkcm9wLnkgPiB0aGlzLnNjYWxlLmhlaWdodCAqIDAuNDQpIHtcbiAgICAgICAgICBkcm9wLnkgPSAtMTA7XG4gICAgICAgICAgZHJvcC54ID0gTWF0aC5yYW5kb20oKSAqICh0aGlzLnNjYWxlLndpZHRoICsgODApO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMucmFpbk92ZXJsYXkubGluZUJldHdlZW4oZHJvcC54LCBkcm9wLnksIGRyb3AueCAtIDQsIGRyb3AueSArIGRyb3AubGVuKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTdHJlZXQgTXVzaWNpYW4gZmxvYXRpbmcgbm90ZXNcbiAgICBpZiAodGhpcy5hY3RpdmVFdmVudCA9PT0gJ211c2ljaWFuJykge1xuICAgICAgdGhpcy5ub3RlVGltZXIgKz0gZHQ7XG4gICAgICBpZiAodGhpcy5ub3RlVGltZXIgPj0gMC41NSkge1xuICAgICAgICB0aGlzLm5vdGVUaW1lciA9IDA7XG4gICAgICAgIGNvbnN0IGdseXBoID0gTWF0aC5yYW5kb20oKSA8IDAuNSA/ICdcdTI2NkEnIDogJ1x1MjY2Qic7XG4gICAgICAgIGNvbnN0IG50ID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dChcbiAgICAgICAgICAgIHRoaXMuY3VzdG9tZXJDb250YWluZXIueCArIDU2ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMzAsXG4gICAgICAgICAgICB0aGlzLmN1c3RvbWVyQ29udGFpbmVyLnkgLSAxMCxcbiAgICAgICAgICAgIGdseXBoLFxuICAgICAgICAgICAge1xuICAgICAgICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICAgICAgZm9udFNpemU6ICcyMnB4JyxcbiAgICAgICAgICAgICAgY29sb3I6ICcjZmZkNzZiJyxcbiAgICAgICAgICAgICAgc3Ryb2tlOiAnIzNiMjIxMycsXG4gICAgICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgICAgICAgIH1cbiAgICAgICAgICApXG4gICAgICAgICAgLnNldERlcHRoKDMwKTtcbiAgICAgICAgdGhpcy5tdXNpY05vdGVzLnB1c2goeyB0ZXh0OiBudCwgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI4LCB2eTogLTQyLCBsaWZlOiAxLjQgfSk7XG4gICAgICB9XG4gICAgfVxuICAgIGZvciAobGV0IGkgPSB0aGlzLm11c2ljTm90ZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IG4gPSB0aGlzLm11c2ljTm90ZXNbaV07XG4gICAgICBuLmxpZmUgLT0gZHQ7XG4gICAgICBuLnRleHQueCArPSBuLnZ4ICogZHQ7XG4gICAgICBuLnRleHQueSArPSBuLnZ5ICogZHQ7XG4gICAgICBuLnRleHQuc2V0QWxwaGEoTWF0aC5tYXgoMCwgbi5saWZlIC8gMS40KSk7XG4gICAgICBpZiAobi5saWZlIDw9IDApIHtcbiAgICAgICAgbi50ZXh0LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5tdXNpY05vdGVzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgbWV0YWxsaWMgY29pbiBnbGludCBvbiB0cmF5XG4gICAgaWYgKHRoaXMudHJheVBpZWNlcy5sZW5ndGggPiAwICYmICF0aGlzLnNob3BPcGVuICYmICF0aGlzLnJvdW5kT3Zlcikge1xuICAgICAgdGhpcy5nbGludFRpbWVyICs9IGR0O1xuICAgICAgaWYgKHRoaXMuZ2xpbnRUaW1lciA+PSAxLjgpIHtcbiAgICAgICAgdGhpcy5nbGludFRpbWVyID0gMDtcbiAgICAgICAgY29uc3QgcCA9IHRoaXMudHJheVBpZWNlc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiB0aGlzLnRyYXlQaWVjZXMubGVuZ3RoKV07XG4gICAgICAgIGNvbnN0IHNwYXJrbGUgPSB0aGlzLmFkZFxuICAgICAgICAgIC50ZXh0KHAuc3ByaXRlLnggKyA2LCBwLnNwcml0ZS55IC0gNiwgJ1x1MjcyNicsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjZmZmY2UwJyxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAgIC5zZXREZXB0aCgzMik7XG4gICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgdGFyZ2V0czogc3BhcmtsZSxcbiAgICAgICAgICBzY2FsZTogMS41LFxuICAgICAgICAgIGFscGhhOiAwLFxuICAgICAgICAgIGR1cmF0aW9uOiAzODAsXG4gICAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gc3BhcmtsZS5kZXN0cm95KCksXG4gICAgICAgIH0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFJ1c2ggbW9kZSBjb3VudGRvd25cbiAgICBpZiAoXG4gICAgICB0aGlzLm1vZGUgPT09ICdydXNoJyAmJlxuICAgICAgIXRoaXMuc2hvcE9wZW4gJiZcbiAgICAgICF0aGlzLnJvdW5kT3ZlciAmJlxuICAgICAgIXRoaXMuYXdhaXRpbmdOZXh0Q3VzdG9tZXIgJiZcbiAgICAgIHRoaXMub3JkZXJEdXJhdGlvbiA+IDBcbiAgICApIHtcbiAgICAgIHRoaXMudGltZVJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHRoaXMudGltZVJlbWFpbmluZyAtIGR0KTtcbiAgICAgIHRoaXMudXBkYXRlVGltZXJCYXIoKTtcbiAgICAgIGlmICh0aGlzLnRpbWVSZW1haW5pbmcgPD0gMCkge1xuICAgICAgICB0aGlzLmhhbmRsZVRpbWVvdXQoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnN5bmNIYW5kbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlVGltZW91dCgpOiB2b2lkIHtcbiAgICBiYXphYXJBdWRpby5wbGF5TWlzbWF0Y2goKTtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSAxKTtcbiAgICB0aGlzLnJlZnJlc2hIdWQoKTtcbiAgICB0aGlzLnNob3dGZWVkYmFjayhcbiAgICAgIFwiVGltZSdzIFVwIVwiLFxuICAgICAgYE93ZWQgJHtmb3JtYXRDZW50cyh0aGlzLmN1cnJlbnRPcmRlci5jaGFuZ2VPd2VkQ2VudHMpfS4gTmV4dCBjdXN0b21lciBhcnJpdmluZyFgLFxuICAgICAgZmFsc2VcbiAgICApO1xuICAgIHRoaXMuYXdhaXRpbmdOZXh0Q3VzdG9tZXIgPSB0cnVlO1xuICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCgxMDAwLCAoKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuc2NlbmUuaXNBY3RpdmUoKSkgcmV0dXJuO1xuICAgICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgICB0aGlzLmZpbmlzaFJvdW5kKGZhbHNlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc3Bhd25OZXh0Q3VzdG9tZXIoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0hhbmRsZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjb3VudHMgPSB0aGlzLmdldFRyYXlDb3VudHMoKTtcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIHN0YXRlOiB7XG4gICAgICAgIHNjcmVlbjogdGhpcy5yb3VuZE92ZXIgPyAnZ2FtZW92ZXInIDogJ3BsYXlpbmcnLFxuICAgICAgICBtb2RlOiB0aGlzLm1vZGUsXG4gICAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgICAgYmVzdFN0cmVhazogdGhpcy5iZXN0U3RyZWFrLFxuICAgICAgICBjdXN0b21lcnNTZXJ2ZWQ6IHRoaXMuY3VzdG9tZXJzU2VydmVkLFxuICAgICAgICB0aXBCYW5rQ2VudHM6IHRoaXMudGlwQmFua0NlbnRzLFxuICAgICAgICBldmVudDogdGhpcy5hY3RpdmVFdmVudCxcbiAgICAgICAgb3JkZXJQcmljZUNlbnRzOiB0aGlzLmN1cnJlbnRPcmRlcj8ucHJpY2VDZW50cyA/PyAwLFxuICAgICAgICBvcmRlclBhaWRDZW50czogdGhpcy5jdXJyZW50T3JkZXI/LnBhaWRDZW50cyA/PyAwLFxuICAgICAgICBjaGFuZ2VPd2VkQ2VudHM6IHRoaXMuY3VycmVudE9yZGVyPy5jaGFuZ2VPd2VkQ2VudHMgPz8gMCxcbiAgICAgICAgdHJheUNvdW50OiB0aGlzLnRyYXlQaWVjZXMubGVuZ3RoLFxuICAgICAgICB0cmF5VG90YWxIaWRkZW46IHRoaXMudHJheVRvdGFsSGlkZGVuLFxuICAgICAgICBsYXN0U3VibWl0dGVkVG90YWw6IHRoaXMubGFzdFN1Ym1pdHRlZFRvdGFsLFxuICAgICAgICBjb25zdHJhaW50TGFiZWw6IHRoaXMuY3VycmVudE9yZGVyPy5jb25zdHJhaW50LmxhYmVsID8/ICcnLFxuICAgICAgICBzaG9wT3BlbjogdGhpcy5zaG9wT3BlbixcbiAgICAgICAgdXBncmFkZXM6IHsgLi4udGhpcy51cGdyYWRlcyB9LFxuICAgICAgICBwbGF5ZXI6IHsgeDogTWF0aC5yb3VuZCh0aGlzLnRyYXlYKSwgeTogTWF0aC5yb3VuZCh0aGlzLnRyYXlZKSB9LFxuICAgICAgfSxcbiAgICAgIHNpbTogKHNlY29uZHM6IG51bWJlcikgPT4ge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wNSkpO1xuICAgICAgICBjb25zdCBzdGVwRHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oc3RlcER0KTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlOiAoKSA9PiB0aGlzLnNjZW5lLnBhdXNlKCksXG4gICAgICByZXN1bWU6ICgpID0+IHRoaXMuc2NlbmUucmVzdW1lKCksXG4gICAgICBzdGFydE1vZGU6IChtOiBHYW1lTW9kZSkgPT4gdGhpcy5zY2VuZS5yZXN0YXJ0KHsgbW9kZTogbSB9KSxcbiAgICAgIGFkZENvaW46IChpZDogRGVub21pbmF0aW9uSWQpID0+IHRoaXMuYWRkUGllY2VUb1RyYXkoaWQpLFxuICAgICAgY2xlYXJUcmF5OiAoKSA9PiB0aGlzLmNsZWFyVHJheSgpLFxuICAgICAgc3VibWl0VHJheTogKCkgPT4gdGhpcy5zdWJtaXRUcmF5KCksXG4gICAgICB0cmlnZ2VyRXZlbnQ6IChldjogTWFya2V0RXZlbnRUeXBlKSA9PiB0aGlzLnRyaWdnZXJFdmVudChldiksXG4gICAgICBvcGVuU2hvcDogKG9wZW46IGJvb2xlYW4pID0+IHRoaXMudG9nZ2xlU2hvcChvcGVuKSxcbiAgICAgIGJ1eVVwZ3JhZGU6IChpZDogVXBncmFkZUlkKSA9PiB0aGlzLmJ1eVVwZ3JhZGUoaWQpLFxuICAgIH07XG4gICAgdm9pZCB0b3RhbFRyYXlDZW50cyhjb3VudHMpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQzREbkIsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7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
