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

  // ../tmp/pf-build-phaser-shim-o8I6QR/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-o8I6QR/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/KitchenScene.ts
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
    bgm: "assets/audio/medieval_kitchen_bgm.mp3",
    pour: "assets/audio/pour_liquid.wav",
    clink: "assets/audio/clink_copper.wav",
    sizzle: "assets/audio/sizzle_spill.wav",
    chime: "assets/audio/etching_chime.wav",
    fanfare: "assets/audio/taster_fanfare.wav",
    grumble: "assets/audio/chef_grumble.wav",
    click: "assets/audio/ui_click.wav",
    empty: "assets/audio/empty_splash.wav"
  };
  var KitchenAudio = class {
    manager;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.78,
        muteStorageKey: "royal_broth_measure_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.loaded) {
        if (!this.loadingPromise) {
          this.loadingPromise = this.manager.load(TRACKS).then(() => {
            this.loaded = true;
          }).catch(() => {
            this.loaded = true;
          });
        }
        await this.loadingPromise;
      }
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    preload() {
      if (!this.loadingPromise) {
        this.loadingPromise = this.manager.load(TRACKS).then(() => {
          this.loaded = true;
        }).catch(() => {
          this.loaded = true;
        });
      }
    }
    playPour() {
      this.manager.playSfx("pour", { volume: 0.75, jitter: 0.08 });
    }
    playClink() {
      this.manager.playSfx("clink", { volume: 0.55, jitter: 0.1 });
    }
    playSizzle() {
      this.manager.playSfx("sizzle", { volume: 0.85, jitter: 0.05 });
    }
    playChime() {
      this.manager.playSfx("chime", { volume: 0.72, jitter: 0.03 });
    }
    playFanfare() {
      this.manager.playSfx("fanfare", { volume: 0.8 });
    }
    playGrumble() {
      this.manager.playSfx("grumble", { volume: 0.78 });
    }
    playClick() {
      this.manager.playSfx("click", { volume: 0.55, jitter: 0.06 });
    }
    playEmpty() {
      this.manager.playSfx("empty", { volume: 0.65, jitter: 0.08 });
    }
    toggleMute() {
      return this.manager.toggleMute();
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };
  var kitchenAudio = new KitchenAudio();

  // src/recipes.ts
  var VESSEL_CONFIGS = [
    {
      id: "kettle",
      label: "Broth Kettle",
      shortUnit: "\u221E Broth",
      capacityCups: 999,
      textureKey: "broth_kettle",
      isSource: true,
      liquidRect: { x: 0.26, y: 0.42, w: 0.48, h: 0.08 },
      etchings: []
    },
    {
      id: "gallon",
      label: "Gallon Jug",
      shortUnit: "1 gal (16 c)",
      capacityCups: 16,
      textureKey: "gallon_jug",
      liquidRect: { x: 0.3, y: 0.4, w: 0.32, h: 0.5 },
      etchings: [
        { cups: 4, label: "1 qt" },
        { cups: 8, label: "2 qt" },
        { cups: 12, label: "3 qt" },
        { cups: 16, label: "1 gal" }
      ]
    },
    {
      id: "quart",
      label: "Quart Pitcher",
      shortUnit: "1 qt (4 c)",
      capacityCups: 4,
      textureKey: "quart_pitcher",
      liquidRect: { x: 0.39, y: 0.53, w: 0.28, h: 0.39 },
      etchings: [
        { cups: 1, label: "1 c" },
        { cups: 2, label: "1 pt" },
        { cups: 3, label: "3 c" },
        { cups: 4, label: "1 qt" }
      ]
    },
    {
      id: "pint",
      label: "Pint Mug",
      shortUnit: "1 pt (2 c)",
      capacityCups: 2,
      textureKey: "pint_mug",
      liquidRect: { x: 0.12, y: 0.54, w: 0.52, h: 0.38 },
      etchings: [
        { cups: 1, label: "1 c" },
        { cups: 2, label: "1 pt" }
      ]
    },
    {
      id: "cup",
      label: "Cup Ladle",
      shortUnit: "1 c",
      capacityCups: 1,
      textureKey: "cup_ladle",
      liquidRect: { x: 0.18, y: 0.72, w: 0.64, h: 0.21 },
      etchings: [{ cups: 1, label: "1 c" }]
    },
    {
      id: "cauldron",
      label: "Royal Cauldron",
      shortUnit: "Target",
      capacityCups: 24,
      textureKey: "royal_cauldron",
      isTarget: true,
      liquidRect: { x: 0.3, y: 0.55, w: 0.4, h: 0.25 },
      etchings: [
        { cups: 4, label: "1 qt" },
        { cups: 8, label: "2 qt" },
        { cups: 12, label: "3 qt" },
        { cups: 16, label: "1 gal" },
        { cups: 20, label: "5 qt" },
        { cups: 24, label: "6 qt" }
      ]
    }
  ];
  var CURATED_RECIPES = [
    // Tier 1: Direct conversions
    {
      dishName: "Golden Turnip Consomme",
      expression: "1 qt + 1 pt",
      targetCups: 6,
      tier: 1,
      hint: "1 qt = 4 c, 1 pt = 2 c"
    },
    {
      dishName: "King's Barley Broth",
      expression: "2 qt",
      targetCups: 8,
      tier: 1,
      hint: "Each quart holds 4 cups"
    },
    {
      dishName: "Hearthside Onion Bisque",
      expression: "3 pt",
      targetCups: 6,
      tier: 1,
      hint: "Each pint holds 2 cups"
    },
    {
      dishName: "Honeyed Carrot Soup",
      expression: "1 qt + 3 c",
      targetCups: 7,
      tier: 1,
      hint: "1 qt = 4 c, plus 3 more cups"
    },
    // Tier 2: Mixed additions
    {
      dishName: "Duke's Mushroom Chowder",
      expression: "2 qt + 1 pt + 1 c",
      targetCups: 11,
      tier: 2,
      hint: "2 qt = 8 c, 1 pt = 2 c, + 1 c"
    },
    {
      dishName: "Knight's Marrow Stew",
      expression: "3 qt + 2 c",
      targetCups: 14,
      tier: 2,
      hint: "3 qt = 12 c, plus 2 cups"
    },
    {
      dishName: "Royal Saffron Veloute",
      expression: "1 gal + 1 qt",
      targetCups: 20,
      tier: 2,
      hint: "1 gal = 16 c, 1 qt = 4 c"
    },
    {
      dishName: "Queen's Herb Potage",
      expression: "1 qt + 3 pt + 1 c",
      targetCups: 11,
      tier: 2,
      hint: "1 qt = 4 c, 3 pt = 6 c, + 1 c"
    },
    // Tier 3: Subtraction & trading
    {
      dishName: "Baron's Spiced Stock",
      expression: "1 gal - 1 qt",
      targetCups: 12,
      tier: 3,
      hint: "Fill 1 gal, pour out 1 qt into the pitcher!"
    },
    {
      dishName: "Castle Rosehip Soup",
      expression: "1 gal - 3 pt",
      targetCups: 10,
      tier: 3,
      hint: "1 gal = 16 c, minus 3 pt (6 c)"
    },
    {
      dishName: "Royal Truffle Broth",
      expression: "2 qt - 1 pt + 3 c",
      targetCups: 9,
      tier: 3,
      hint: "2 qt (8 c) - 1 pt (2 c) + 3 c"
    },
    {
      dishName: "Grand Feast Consomme",
      expression: "1 gal + 3 pt",
      targetCups: 22,
      tier: 3,
      hint: "1 gal = 16 c, plus 3 pt (6 c)"
    }
  ];
  var ENDLESS_DISH_NAMES = [
    "Sovereign Golden Bisque",
    "Crown Jewel Broth",
    "Banquet Rosemary Stew",
    "Hearthfire Parsnip Soup",
    "Archduke Garlic Potage",
    "Chancellor Leek Veloute",
    "Court Jester Pepper Broth",
    "Imperial Chestnut Chowder"
  ];
  function generateRecipe(orderNumber) {
    if (orderNumber <= CURATED_RECIPES.length) {
      const r = CURATED_RECIPES[orderNumber - 1];
      return {
        id: orderNumber,
        dishName: r.dishName,
        expression: r.expression,
        targetCups: r.targetCups,
        tier: r.tier,
        hint: r.hint
      };
    }
    const seed = orderNumber * 2654435761;
    const pick = Math.abs(seed) % 4;
    const dishName = ENDLESS_DISH_NAMES[orderNumber % ENDLESS_DISH_NAMES.length];
    if (pick === 0) {
      const qt = 1 + Math.abs(seed >> 3) % 3;
      const pt = 1 + Math.abs(seed >> 6) % 3;
      const c = 1 + Math.abs(seed >> 9) % 2;
      const target = qt * 4 + pt * 2 + c;
      return {
        id: orderNumber,
        dishName,
        expression: `${qt} qt + ${pt} pt + ${c} c`,
        targetCups: target,
        tier: 4,
        hint: `${qt} qt = ${qt * 4} c, ${pt} pt = ${pt * 2} c, + ${c} c`
      };
    } else if (pick === 1) {
      const subQt = 1 + Math.abs(seed >> 4) % 2;
      const addPt = 1 + Math.abs(seed >> 7) % 2;
      const target = 16 - subQt * 4 + addPt * 2;
      return {
        id: orderNumber,
        dishName,
        expression: `1 gal - ${subQt} qt + ${addPt} pt`,
        targetCups: target,
        tier: 4,
        hint: `16 c - ${subQt * 4} c + ${addPt * 2} c`
      };
    } else if (pick === 2) {
      const subPt = 1 + Math.abs(seed >> 5) % 4;
      const subC = Math.abs(seed >> 8) % 2;
      const target = 16 - subPt * 2 - subC;
      return {
        id: orderNumber,
        dishName,
        expression: subC > 0 ? `1 gal - ${subPt} pt - ${subC} c` : `1 gal - ${subPt} pt`,
        targetCups: target,
        tier: 4,
        hint: `1 gal = 16 c; subtract ${subPt * 2 + subC} c`
      };
    } else {
      const addPt = 1 + Math.abs(seed >> 4) % 3;
      const addC = Math.abs(seed >> 7) % 2;
      const target = 16 + addPt * 2 + addC;
      return {
        id: orderNumber,
        dishName,
        expression: addC > 0 ? `1 gal + ${addPt} pt + ${addC} c` : `1 gal + ${addPt} pt`,
        targetCups: target,
        tier: 4,
        hint: `1 gal = 16 c; add ${addPt * 2 + addC} c`
      };
    }
  }
  function formatCupsVerbose(cups) {
    if (cups === 0) return "0 c";
    const parts = [];
    let rem = cups;
    if (rem >= 16) {
      const g = Math.floor(rem / 16);
      parts.push(`${g} gal`);
      rem %= 16;
    }
    if (rem >= 4) {
      const q = Math.floor(rem / 4);
      parts.push(`${q} qt`);
      rem %= 4;
    }
    if (rem >= 2) {
      const p = Math.floor(rem / 2);
      parts.push(`${p} pt`);
      rem %= 2;
    }
    if (rem > 0) {
      parts.push(`${rem} c`);
    }
    return parts.join(" ");
  }

  // src/storage.ts
  var STORAGE_KEY = "royal_broth_records_v1";
  var DEFAULT_RECORDS = {
    highScore: 0,
    bestStreak: 0,
    ordersCompleted: 0
  };
  async function loadRecords() {
    try {
      const raw = await loadState(STORAGE_KEY, DEFAULT_RECORDS);
      return {
        highScore: Number.isFinite(raw?.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
        bestStreak: Number.isFinite(raw?.bestStreak) ? Math.max(0, Number(raw.bestStreak)) : 0,
        ordersCompleted: Number.isFinite(raw?.ordersCompleted) ? Math.max(0, Number(raw.ordersCompleted)) : 0
      };
    } catch {
      return { ...DEFAULT_RECORDS };
    }
  }
  async function saveRecords(records) {
    try {
      await saveState(STORAGE_KEY, records);
    } catch {
    }
  }

  // src/scenes/KitchenScene.ts
  var ORDER_TIME_BY_TIER = {
    1: 65,
    2: 60,
    3: 55,
    4: 50
  };
  var KitchenScene = class extends import_phaser.default.Scene {
    screen = "title";
    paused = false;
    chartOpen = false;
    score = 0;
    lives = 3;
    streak = 0;
    orderNumber = 1;
    ordersCompleted = 0;
    timeRemaining = 65;
    currentRecipe = generateRecipe(1);
    records = { highScore: 0, bestStreak: 0, ordersCompleted: 0 };
    selectedVessel = null;
    dragSource = null;
    dragHoverTarget = null;
    pointerDownPos = { x: 0, y: 0 };
    isDragging = false;
    // Scene display objects
    bgImage;
    hearthGlow;
    hearthFireRect = { x: 0, y: 0, w: 0, h: 0 };
    ambientTime = 0;
    vesselNodes = /* @__PURE__ */ new Map();
    dragArcGfx;
    pourStreamGfx;
    activeStreams = [];
    // Particle emitters
    emberEmitter;
    steamEmitter;
    burstEmitter;
    sparkEmitter;
    // Canvas HUD
    hudContainer;
    topBarBg;
    orderScrollBg;
    dishNameText;
    recipeExprText;
    recipeSubText;
    scoreText;
    streakText;
    livesText;
    timerBg;
    timerText;
    chartBtn;
    chartBtnBg;
    chartBtnText;
    muteBtn;
    muteBtnBg;
    muteBtnText;
    serveBtn;
    serveBtnBg;
    serveBtnText;
    servePulsePhase = 0;
    // Head chef portrait & dialogue bubble
    chefContainer;
    chefFrameBg;
    chefSprite;
    speechBg;
    speechText;
    chefMood = "watchful";
    chefMessage = "Fill a vessel from the Kettle, then pour into the Royal Cauldron!";
    chefMoodTimer = 0;
    // Floating feedback toast
    toastText;
    toastTimer = 0;
    // Cached DOM buttons / overlays
    domBound = false;
    constructor() {
      super({ key: "KitchenScene" });
    }
    preload() {
      this.load.image("kitchen_hearth", "assets/backgrounds/kitchen_hearth.png");
      this.load.image("broth_kettle", "assets/sprites/broth_kettle.png");
      this.load.image("gallon_jug", "assets/sprites/gallon_jug.png");
      this.load.image("quart_pitcher", "assets/sprites/quart_pitcher.png");
      this.load.image("pint_mug", "assets/sprites/pint_mug.png");
      this.load.image("cup_ladle", "assets/sprites/cup_ladle.png");
      this.load.image("royal_cauldron", "assets/sprites/royal_cauldron.png");
      this.load.spritesheet("head_chef", "assets/sprites/head_chef_sheet_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      this.screen = "title";
      this.paused = false;
      this.chartOpen = false;
      this.score = 0;
      this.lives = 3;
      this.streak = 0;
      this.orderNumber = 1;
      this.ordersCompleted = 0;
      this.currentRecipe = generateRecipe(1);
      this.timeRemaining = ORDER_TIME_BY_TIER[1];
      this.selectedVessel = null;
      this.dragSource = null;
      this.dragHoverTarget = null;
      this.isDragging = false;
      this.activeStreams = [];
      this.vesselNodes.clear();
      this.ambientTime = 0;
      this.chefMood = "watchful";
      this.chefMessage = "Fill a vessel from the Kettle, then pour into the Royal Cauldron!";
      this.chefMoodTimer = 0;
      this.toastTimer = 0;
      this.createParticleTextures();
      this.createBackground();
      this.createParticles();
      this.createVessels();
      this.createStreamLayers();
      this.createHud();
      this.createChefPanel();
      this.bindInputHandlers();
      this.bindDomOverlays();
      this.registerWindowHandle();
      this.layoutScene(this.scale.width, this.scale.height);
      this.scale.on("resize", this.handleResize, this);
      this.events.once(import_phaser.default.Scenes.Events.SHUTDOWN, this.onShutdown, this);
      kitchenAudio.preload();
      loadRecords().then((recs) => {
        this.records = recs;
        this.updateTitleBestScore();
      });
      const startBtn = document.getElementById("btn-start");
      if (startBtn) {
        startBtn.disabled = false;
      }
      const hintEl = document.getElementById("title-control-hint");
      if (hintEl && window.matchMedia?.("(pointer: coarse)").matches) {
        hintEl.textContent = "Tap or drag a vessel to pour into another. Match the Royal Cauldron volume, then tap Serve!";
      }
      this.setHudVisible(false);
      this.showOverlay("title");
    }
    onShutdown() {
      this.scale.off("resize", this.handleResize, this);
    }
    handleResize(gameSize) {
      if (!this.scene || !this.scene.isActive()) return;
      this.layoutScene(gameSize.width, gameSize.height);
    }
    createParticleTextures() {
      if (!this.textures.exists("pt_circle")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16777215, 1);
        g.fillCircle(12, 12, 12);
        g.generateTexture("pt_circle", 24, 24);
        g.destroy();
      }
      if (!this.textures.exists("pt_spark")) {
        const g = this.make.graphics({ x: 0, y: 0 });
        g.fillStyle(16777215, 1);
        g.fillPoints(
          [
            new import_phaser.default.Math.Vector2(12, 0),
            new import_phaser.default.Math.Vector2(15, 9),
            new import_phaser.default.Math.Vector2(24, 12),
            new import_phaser.default.Math.Vector2(15, 15),
            new import_phaser.default.Math.Vector2(12, 24),
            new import_phaser.default.Math.Vector2(9, 15),
            new import_phaser.default.Math.Vector2(0, 12),
            new import_phaser.default.Math.Vector2(9, 9)
          ],
          true
        );
        g.generateTexture("pt_spark", 24, 24);
        g.destroy();
      }
    }
    createBackground() {
      this.bgImage = this.add.image(0, 0, "kitchen_hearth").setOrigin(0.5, 0.5).setDepth(0);
      this.hearthGlow = this.add.graphics().setDepth(1);
    }
    createParticles() {
      this.emberEmitter = this.add.particles(0, 0, "pt_circle", {
        lifespan: { min: 1400, max: 2600 },
        speedY: { min: -48, max: -18 },
        speedX: { min: -16, max: 16 },
        scale: { start: 0.28, end: 0.04 },
        alpha: { start: 0.85, end: 0 },
        tint: [16757575, 16739098, 16769126],
        frequency: 160,
        quantity: 1,
        blendMode: "ADD"
      }).setDepth(2);
      this.steamEmitter = this.add.particles(0, 0, "pt_circle", {
        lifespan: { min: 1200, max: 2100 },
        speedY: { min: -36, max: -16 },
        speedX: { min: -10, max: 10 },
        scale: { start: 0.25, end: 0.95 },
        alpha: { start: 0.22, end: 0 },
        tint: 16774102,
        frequency: 260,
        quantity: 1
      }).setDepth(4);
      this.burstEmitter = this.add.particles(0, 0, "pt_circle", {
        lifespan: { min: 350, max: 700 },
        speed: { min: 65, max: 210 },
        angle: { min: 200, max: 340 },
        gravityY: 360,
        scale: { start: 0.42, end: 0.08 },
        alpha: { start: 0.95, end: 0 },
        tint: [16103470, 15242263, 16770180],
        emitting: false
      }).setDepth(18);
      this.sparkEmitter = this.add.particles(0, 0, "pt_spark", {
        lifespan: { min: 500, max: 950 },
        speed: { min: 35, max: 130 },
        angle: { min: 0, max: 360 },
        scale: { start: 0.55, end: 0.05 },
        alpha: { start: 1, end: 0 },
        tint: [16774307, 16765516, 16777215],
        blendMode: "ADD",
        emitting: false
      }).setDepth(19);
    }
    createVessels() {
      for (const cfg of VESSEL_CONFIGS) {
        const container = this.add.container(0, 0).setDepth(10);
        const halo = this.add.graphics();
        const sprite = this.add.image(0, 0, cfg.textureKey).setOrigin(0.5, 0.92);
        const liquidGfx = this.add.graphics();
        const etchingGfx = this.add.graphics();
        const namePlateBg = this.add.graphics();
        const nameText = this.add.text(0, 0, cfg.label, {
          fontFamily: "SpectralBold, Georgia, serif",
          fontSize: "14px",
          color: "#fbe8c2",
          align: "center"
        }).setOrigin(0.5, 0.5);
        const volumeText = this.add.text(0, 0, cfg.isSource ? "\u221E Broth" : `0 c`, {
          fontFamily: "MedievalSharp, Georgia, serif",
          fontSize: "16px",
          color: "#ffd977",
          align: "center"
        }).setOrigin(0.5, 0.5);
        const etchingLabels = [];
        for (const e of cfg.etchings) {
          const lbl = this.add.text(0, 0, e.label, {
            fontFamily: "SpectralBold, Georgia, serif",
            fontSize: "11px",
            color: "#fff2c9",
            stroke: "#2e1607",
            strokeThickness: 3
          }).setOrigin(0, 0.5);
          etchingLabels.push(lbl);
        }
        const emptyBtn = this.add.container(0, 0);
        const emptyBtnBg = this.add.graphics();
        const emptyBtnText = this.add.text(0, 0, "Empty", {
          fontFamily: "SpectralBold, Georgia, serif",
          fontSize: "12px",
          color: "#ffe8c2"
        }).setOrigin(0.5, 0.5);
        emptyBtn.add([emptyBtnBg, emptyBtnText]);
        emptyBtn.setVisible(false);
        container.add([
          halo,
          sprite,
          liquidGfx,
          etchingGfx,
          ...etchingLabels,
          namePlateBg,
          nameText,
          volumeText,
          emptyBtn
        ]);
        const state = {
          id: cfg.id,
          cups: cfg.isSource ? cfg.capacityCups : 0,
          capacityCups: cfg.capacityCups,
          displayCups: cfg.isSource ? cfg.capacityCups : 0,
          glowAlpha: 0
        };
        const node = {
          config: cfg,
          state,
          container,
          halo,
          sprite,
          liquidGfx,
          etchingGfx,
          etchingLabels,
          namePlateBg,
          nameText,
          volumeText,
          emptyBtn,
          emptyBtnBg,
          emptyBtnText,
          baseX: 0,
          baseY: 0,
          spriteScale: 0.4,
          hitRadius: 70
        };
        this.vesselNodes.set(cfg.id, node);
      }
    }
    createStreamLayers() {
      this.dragArcGfx = this.add.graphics().setDepth(16);
      this.pourStreamGfx = this.add.graphics().setDepth(17);
    }
    createHud() {
      this.hudContainer = this.add.container(0, 0).setDepth(25);
      this.topBarBg = this.add.graphics();
      this.orderScrollBg = this.add.graphics();
      this.dishNameText = this.add.text(0, 0, "", {
        fontFamily: "SpectralBold, Georgia, serif",
        fontSize: "14px",
        color: "#6e2c14",
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.recipeExprText = this.add.text(0, 0, "", {
        fontFamily: "MedievalSharp, Georgia, serif",
        fontSize: "28px",
        color: "#341506",
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.recipeSubText = this.add.text(0, 0, "", {
        fontFamily: "SpectralBold, Georgia, serif",
        fontSize: "13px",
        color: "#73421a",
        align: "center"
      }).setOrigin(0.5, 0.5);
      this.scoreText = this.add.text(0, 0, "Score: 0", {
        fontFamily: "SpectralBold, Georgia, serif",
        fontSize: "17px",
        color: "#fce7be",
        stroke: "#261105",
        strokeThickness: 3
      }).setOrigin(0, 0.5);
      this.streakText = this.add.text(0, 0, "Streak: 0", {
        fontFamily: "SpectralBold, Georgia, serif",
        fontSize: "14px",
        color: "#ffd166",
        stroke: "#261105",
        strokeThickness: 3
      }).setOrigin(0, 0.5);
      this.livesText = this.add.text(0, 0, "Seals: 3", {
        fontFamily: "SpectralBold, Georgia, serif",
        fontSize: "15px",
        color: "#ff9b7a",
        stroke: "#261105",
        strokeThickness: 3
      }).setOrigin(0, 0.5);
      this.timerBg = this.add.graphics();
      this.timerText = this.add.text(0, 0, "65s", {
        fontFamily: "MedievalSharp, Georgia, serif",
        fontSize: "24px",
        color: "#fff1cc",
        stroke: "#2a1205",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      this.chartBtn = this.add.container(0, 0);
      this.chartBtnBg = this.add.graphics();
      this.chartBtnText = this.add.text(0, 0, "Chart", {
        fontFamily: "SpectralBold, Georgia, serif",
        fontSize: "15px",
        color: "#fff2cf"
      }).setOrigin(0.5, 0.5);
      this.chartBtn.add([this.chartBtnBg, this.chartBtnText]);
      this.muteBtn = this.add.container(0, 0);
      this.muteBtnBg = this.add.graphics();
      this.muteBtnText = this.add.text(0, 0, "Sound", {
        fontFamily: "SpectralBold, Georgia, serif",
        fontSize: "15px",
        color: "#fff2cf"
      }).setOrigin(0.5, 0.5);
      this.muteBtn.add([this.muteBtnBg, this.muteBtnText]);
      this.serveBtn = this.add.container(0, 0);
      this.serveBtnBg = this.add.graphics();
      this.serveBtnText = this.add.text(0, 0, "SERVE", {
        fontFamily: "MedievalSharp, Georgia, serif",
        fontSize: "22px",
        color: "#fff7e0",
        stroke: "#461006",
        strokeThickness: 3
      }).setOrigin(0.5, 0.5);
      this.serveBtn.add([this.serveBtnBg, this.serveBtnText]);
      this.toastText = this.add.text(0, 0, "", {
        fontFamily: "MedievalSharp, Georgia, serif",
        fontSize: "24px",
        color: "#fff4c4",
        stroke: "#331205",
        strokeThickness: 5,
        align: "center"
      }).setOrigin(0.5, 0.5).setAlpha(0);
      this.hudContainer.add([
        this.topBarBg,
        this.orderScrollBg,
        this.dishNameText,
        this.recipeExprText,
        this.recipeSubText,
        this.scoreText,
        this.streakText,
        this.livesText,
        this.timerBg,
        this.timerText,
        this.chartBtn,
        this.muteBtn,
        this.serveBtn,
        this.toastText
      ]);
      this.hudContainer.setScrollFactor(0, 0, true);
    }
    createChefPanel() {
      this.chefContainer = this.add.container(0, 0).setDepth(24);
      this.chefFrameBg = this.add.graphics();
      this.chefSprite = this.add.sprite(0, 0, "head_chef", 0).setOrigin(0.5, 0.72);
      this.speechBg = this.add.graphics();
      this.speechText = this.add.text(0, 0, this.chefMessage, {
        fontFamily: "SpectralBold, Georgia, serif",
        fontSize: "14px",
        color: "#341908",
        wordWrap: { width: 250 },
        lineSpacing: 2
      }).setOrigin(0, 0.5);
      this.chefContainer.add([this.chefFrameBg, this.chefSprite, this.speechBg, this.speechText]);
      this.chefContainer.setScrollFactor(0, 0, true);
    }
    bindInputHandlers() {
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing" || this.chartOpen || this.paused) return;
        kitchenAudio.unlockAndStartBgm();
        if (this.tryHandleHudClick(pointer.x, pointer.y)) return;
        const hitId = this.findVesselAt(pointer.x, pointer.y);
        if (!hitId) {
          this.selectedVessel = null;
          this.refreshAllVesselVisuals();
          return;
        }
        this.pointerDownPos = { x: pointer.x, y: pointer.y };
        const node = this.vesselNodes.get(hitId);
        if (pointer.rightButtonDown() && !node.config.isSource && node.state.cups > 0) {
          this.emptyVessel(hitId);
          return;
        }
        if (node.config.isSource || node.state.cups > 0) {
          this.dragSource = hitId;
          this.isDragging = false;
          this.dragHoverTarget = null;
        } else if (this.selectedVessel && this.selectedVessel !== hitId) {
          this.pour(this.selectedVessel, hitId);
          this.selectedVessel = null;
          this.refreshAllVesselVisuals();
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (this.screen !== "playing" || this.chartOpen || !this.dragSource || !pointer.isDown) {
          return;
        }
        const dist = import_phaser.default.Math.Distance.Between(
          this.pointerDownPos.x,
          this.pointerDownPos.y,
          pointer.x,
          pointer.y
        );
        if (dist > 14) {
          this.isDragging = true;
        }
        if (this.isDragging) {
          const hover = this.findVesselAt(pointer.x, pointer.y);
          this.dragHoverTarget = hover && hover !== this.dragSource && hover !== "kettle" ? hover : null;
          this.drawDragArc(pointer.x, pointer.y);
        }
      });
      this.input.on("pointerup", (pointer) => {
        this.dragArcGfx.clear();
        if (this.screen !== "playing" || this.chartOpen || this.paused) {
          this.dragSource = null;
          this.isDragging = false;
          return;
        }
        if (this.dragSource) {
          const src = this.dragSource;
          const wasDragging = this.isDragging;
          this.dragSource = null;
          this.isDragging = false;
          this.dragHoverTarget = null;
          if (wasDragging) {
            const dropTarget = this.findVesselAt(pointer.x, pointer.y);
            if (dropTarget && dropTarget !== src) {
              this.pour(src, dropTarget);
              this.selectedVessel = null;
            }
            this.refreshAllVesselVisuals();
            return;
          }
          if (this.selectedVessel && this.selectedVessel !== src) {
            this.pour(this.selectedVessel, src);
            this.selectedVessel = null;
          } else if (this.selectedVessel === src) {
            this.selectedVessel = null;
            kitchenAudio.playClick();
          } else {
            this.selectedVessel = src;
            kitchenAudio.playClink();
            const n = this.vesselNodes.get(src);
            this.tweens.add({
              targets: n.container,
              y: n.baseY - 10,
              duration: 130,
              ease: "Back.easeOut"
            });
          }
          this.refreshAllVesselVisuals();
        }
      });
      this.input.keyboard?.on("keydown", (ev) => {
        if (this.screen !== "playing") {
          if ((ev.code === "Space" || ev.code === "Enter") && this.screen === "title") {
            this.startGame();
          }
          return;
        }
        if (ev.code === "KeyC") {
          this.toggleChart();
          return;
        }
        if (ev.code === "KeyM") {
          this.toggleMute();
          return;
        }
        if (this.chartOpen) {
          if (ev.code === "Escape") this.toggleChart(false);
          return;
        }
        if (ev.code === "Space" || ev.code === "Enter") {
          this.serveOrder();
          return;
        }
        if (ev.code === "KeyE" && this.selectedVessel && this.selectedVessel !== "kettle") {
          this.emptyVessel(this.selectedVessel);
          this.selectedVessel = null;
          this.refreshAllVesselVisuals();
          return;
        }
        const keyMap = {
          Digit1: "kettle",
          Digit2: "gallon",
          Digit3: "quart",
          Digit4: "pint",
          Digit5: "cup",
          Digit6: "cauldron"
        };
        const mapped = keyMap[ev.code];
        if (mapped) {
          if (this.selectedVessel && this.selectedVessel !== mapped) {
            this.pour(this.selectedVessel, mapped);
            this.selectedVessel = null;
          } else {
            const n = this.vesselNodes.get(mapped);
            if (n.config.isSource || n.state.cups > 0) {
              this.selectedVessel = this.selectedVessel === mapped ? null : mapped;
              kitchenAudio.playClink();
            }
          }
          this.refreshAllVesselVisuals();
        }
      });
    }
    bindDomOverlays() {
      if (this.domBound) return;
      this.domBound = true;
      const startBtn = document.getElementById("btn-start");
      startBtn?.addEventListener("click", () => {
        this.startGame();
      });
      const closeChartBtn = document.getElementById("btn-close-chart");
      closeChartBtn?.addEventListener("click", () => {
        this.toggleChart(false);
      });
      const chartOverlay = document.getElementById("chart-overlay");
      chartOverlay?.addEventListener("click", (e) => {
        if (e.target === chartOverlay) {
          this.toggleChart(false);
        }
      });
      const restartBtn = document.getElementById("btn-restart");
      restartBtn?.addEventListener("click", () => {
        this.startGame();
      });
    }
    showOverlay(which) {
      const titleEl = document.getElementById("title-overlay");
      const chartEl = document.getElementById("chart-overlay");
      const goEl = document.getElementById("gameover-overlay");
      titleEl?.classList.toggle("hidden", which !== "title");
      chartEl?.classList.toggle("hidden", which !== "chart");
      goEl?.classList.toggle("hidden", which !== "gameover");
    }
    updateTitleBestScore() {
      const el = document.getElementById("title-best-score");
      if (!el) return;
      el.textContent = this.records.highScore > 0 ? `Best Banquet Score: ${this.records.highScore}  \u2022  Best Streak: ${this.records.bestStreak}` : "";
    }
    setHudVisible(visible) {
      this.hudContainer.setVisible(visible);
      this.chefContainer.setVisible(visible);
    }
    startGame() {
      kitchenAudio.unlockAndStartBgm();
      kitchenAudio.playClick();
      this.screen = "playing";
      this.paused = false;
      this.chartOpen = false;
      this.score = 0;
      this.lives = 3;
      this.streak = 0;
      this.orderNumber = 1;
      this.ordersCompleted = 0;
      this.selectedVessel = null;
      this.dragSource = null;
      this.isDragging = false;
      this.activeStreams = [];
      this.resetAllVessels();
      this.loadOrder(1);
      this.setChefMood(
        "watchful",
        "New banquet order! Fill a vessel from the Kettle, then pour into the Cauldron.",
        4.5
      );
      this.showOverlay("none");
      this.setHudVisible(true);
      this.refreshHudText();
      this.refreshAllVesselVisuals();
    }
    resetAllVessels() {
      for (const node of this.vesselNodes.values()) {
        node.state.cups = node.config.isSource ? node.config.capacityCups : 0;
        node.state.displayCups = node.state.cups;
        node.state.glowAlpha = 0;
        node.container.y = node.baseY;
      }
    }
    loadOrder(num) {
      this.orderNumber = num;
      this.currentRecipe = generateRecipe(num);
      this.timeRemaining = ORDER_TIME_BY_TIER[this.currentRecipe.tier] ?? 50;
      this.resetAllVessels();
      this.refreshHudText();
      this.refreshAllVesselVisuals();
    }
    toggleChart(open) {
      if (this.screen !== "playing") return;
      kitchenAudio.playClick();
      this.chartOpen = open !== void 0 ? open : !this.chartOpen;
      this.showOverlay(this.chartOpen ? "chart" : "none");
    }
    toggleMute() {
      kitchenAudio.toggleMute();
      this.muteBtnText.setText(kitchenAudio.isMuted() ? "Muted" : "Sound");
    }
    tryHandleHudClick(x, y) {
      if (this.isPointInBox(x, y, this.chartBtn.x, this.chartBtn.y, 82, 44)) {
        this.toggleChart();
        return true;
      }
      if (this.isPointInBox(x, y, this.muteBtn.x, this.muteBtn.y, 82, 44)) {
        this.toggleMute();
        return true;
      }
      if (this.isPointInBox(x, y, this.serveBtn.x, this.serveBtn.y, 134, 52)) {
        this.serveOrder();
        return true;
      }
      for (const node of this.vesselNodes.values()) {
        if (!node.emptyBtn.visible) continue;
        const worldX = node.container.x + node.emptyBtn.x;
        const worldY = node.container.y + node.emptyBtn.y;
        if (this.isPointInBox(x, y, worldX, worldY, 72, 34)) {
          this.emptyVessel(node.config.id);
          return true;
        }
      }
      return false;
    }
    isPointInBox(px, py, cx, cy, w, h) {
      return px >= cx - w / 2 && px <= cx + w / 2 && py >= cy - h / 2 && py <= cy + h / 2;
    }
    findVesselAt(x, y) {
      let best = null;
      let bestDist = Infinity;
      for (const node of this.vesselNodes.values()) {
        const spriteCenterY = node.baseY - node.sprite.displayHeight * 0.42;
        const dx = x - node.baseX;
        const dy = y - spriteCenterY;
        const rx = Math.max(node.hitRadius, node.sprite.displayWidth * 0.48);
        const ry = Math.max(node.hitRadius, node.sprite.displayHeight * 0.56);
        const norm = dx * dx / (rx * rx) + dy * dy / (ry * ry);
        if (norm <= 1 && norm < bestDist) {
          bestDist = norm;
          best = node.config.id;
        }
      }
      return best;
    }
    pour(fromId, toId) {
      if (this.screen !== "playing" || fromId === toId) return false;
      const from = this.vesselNodes.get(fromId);
      const to = this.vesselNodes.get(toId);
      if (!from || !to) return false;
      if (to.config.isSource) {
        kitchenAudio.playClink();
        this.setChefMood("watchful", "Keep the stock kettle pure! Use the Empty button to drain a vessel.", 3);
        return false;
      }
      if (from.config.isSource && to.config.isTarget) {
        kitchenAudio.playClink();
        this.setChefMood(
          "watchful",
          "Measure with the Jug, Pitcher, Mug, or Ladle before pouring into the Royal Cauldron!",
          3.5
        );
        return false;
      }
      if (!from.config.isSource && from.state.cups <= 0) {
        kitchenAudio.playClink();
        this.setChefMood("watchful", `The ${from.config.label} is empty! Fill it from the Broth Kettle first.`, 3);
        return false;
      }
      if (to.config.isTarget) {
        const pourAmount = from.state.cups;
        const projected = to.state.cups + pourAmount;
        if (projected > this.currentRecipe.targetCups) {
          this.triggerOverfillSplash(
            from,
            to,
            `OVERFILL! ${to.state.cups} c + ${pourAmount} c = ${projected} c (needed ${this.currentRecipe.targetCups} c)!`
          );
          return false;
        }
        from.state.cups = 0;
        to.state.cups = projected;
        this.animatePour(from, to, pourAmount);
        if (to.state.cups === this.currentRecipe.targetCups) {
          to.state.glowAlpha = 1;
          kitchenAudio.playChime();
          this.emitSparkles(to.baseX, to.baseY - to.sprite.displayHeight * 0.45, 16);
          this.showToast("Exact Volume! Click SERVE!", "#ffe77a");
          this.setChefMood("happy", "Magnificent! The etchings glow\u2014click SERVE for the Royal Taster!", 4);
        } else {
          this.checkMilestoneGlow(to);
        }
        this.refreshHudText();
        this.refreshAllVesselVisuals();
        return true;
      }
      const space = to.state.capacityCups - to.state.cups;
      if (space <= 0) {
        this.triggerOverfillSplash(
          from,
          to,
          `OVERFILL! The ${to.config.label} is already full (${to.state.capacityCups} c)! Soup splashed on the hearth!`
        );
        return false;
      }
      const amount = from.config.isSource ? space : Math.min(from.state.cups, space);
      if (!from.config.isSource) {
        from.state.cups -= amount;
      }
      to.state.cups += amount;
      this.animatePour(from, to, amount);
      this.checkMilestoneGlow(to);
      if (!from.config.isSource && from.state.cups > 0) {
        this.checkMilestoneGlow(from);
      }
      this.refreshHudText();
      this.refreshAllVesselVisuals();
      return true;
    }
    checkMilestoneGlow(node) {
      const hitEtching = node.config.etchings.some((e) => e.cups === node.state.cups);
      if (hitEtching && node.state.cups > 0) {
        node.state.glowAlpha = 1;
        kitchenAudio.playChime();
        this.emitSparkles(node.baseX, node.baseY - node.sprite.displayHeight * 0.45, 8);
      }
    }
    triggerOverfillSplash(from, to, reason) {
      kitchenAudio.playSizzle();
      this.streak = 0;
      this.timeRemaining = Math.max(0, this.timeRemaining - 10);
      this.activeStreams.push({
        fromX: to.baseX,
        fromY: to.baseY - to.sprite.displayHeight * 0.6,
        toX: this.hearthFireRect.x,
        toY: this.hearthFireRect.y,
        elapsed: 0,
        duration: 0.42,
        color: 16752430
      });
      this.burstEmitter.setPosition(to.baseX, to.baseY - to.sprite.displayHeight * 0.6);
      this.burstEmitter.explode(20);
      this.steamEmitter.emitParticleAt(this.hearthFireRect.x, this.hearthFireRect.y, 12);
      this.cameras.main.shake(220, 8e-3);
      this.tweens.add({
        targets: from.sprite,
        angle: { from: -12, to: 0 },
        duration: 240,
        ease: "Back.easeOut"
      });
      this.showToast("SIZZLE! -10s Hearth Spill!", "#ff7755");
      this.setChefMood("angry", reason, 4.5);
      this.refreshHudText();
      if (this.timeRemaining <= 0) {
        this.handleOrderTimeout();
      }
    }
    emptyVessel(id) {
      const node = this.vesselNodes.get(id);
      if (!node || node.config.isSource || node.state.cups <= 0) return;
      kitchenAudio.playEmpty();
      node.state.cups = 0;
      node.state.glowAlpha = 0;
      this.tweens.add({
        targets: node.state,
        displayCups: 0,
        duration: 240,
        ease: "Cubic.easeOut"
      });
      this.burstEmitter.setPosition(node.baseX, node.baseY - node.sprite.displayHeight * 0.4);
      this.burstEmitter.explode(8);
      this.refreshHudText();
      this.refreshAllVesselVisuals();
    }
    serveOrder() {
      if (this.screen !== "playing" || this.chartOpen) return false;
      const cauldron = this.vesselNodes.get("cauldron");
      const current = cauldron.state.cups;
      const target = this.currentRecipe.targetCups;
      if (current === target) {
        kitchenAudio.playFanfare();
        this.streak += 1;
        this.ordersCompleted += 1;
        const timeBonus = Math.round(this.timeRemaining * 4);
        const streakBonus = Math.min(this.streak - 1, 5) * 50;
        const earned = 150 + timeBonus + streakBonus;
        this.score += earned;
        if (this.score > this.records.highScore || this.streak > this.records.bestStreak) {
          this.records = {
            highScore: Math.max(this.records.highScore, this.score),
            bestStreak: Math.max(this.records.bestStreak, this.streak),
            ordersCompleted: Math.max(this.records.ordersCompleted, this.ordersCompleted)
          };
          saveRecords(this.records);
        }
        this.emitSparkles(cauldron.baseX, cauldron.baseY - cauldron.sprite.displayHeight * 0.5, 26);
        this.showToast(`Royal Approval! +${earned} pts`, "#ffe875");
        this.setChefMood(
          "happy",
          `Splendid! Exactly ${target} c (${formatCupsVerbose(target)})! Streak x${this.streak}!`,
          3.5
        );
        this.loadOrder(this.orderNumber + 1);
        return true;
      }
      kitchenAudio.playGrumble();
      this.streak = 0;
      const diff = target - current;
      this.timeRemaining = Math.max(0, Math.min(this.timeRemaining - 12, Math.floor(this.timeRemaining * 0.72)));
      this.cameras.main.shake(200, 7e-3);
      this.showToast(`Too Short by ${diff} c! -12s`, "#ff8866");
      this.setChefMood(
        "angry",
        `Shorted the cauldron! You have ${current} c, but "${this.currentRecipe.expression}" needs ${target} c (${diff} c more)!`,
        5
      );
      this.refreshHudText();
      if (this.timeRemaining <= 0) {
        this.handleOrderTimeout();
      }
      return false;
    }
    handleOrderTimeout() {
      this.lives -= 1;
      this.streak = 0;
      kitchenAudio.playGrumble();
      this.cameras.main.shake(260, 0.01);
      if (this.lives <= 0) {
        this.triggerGameOver("The Royal Banquet guests waited too long for their soup!");
        return;
      }
      this.showToast(`Time Up! ${this.lives} Royal Seals left`, "#ff6644");
      this.setChefMood(
        "angry",
        `Station timer expired! We lost a Royal Seal. Fresh timer\u2014try "${this.currentRecipe.expression}" again!`,
        4.5
      );
      this.loadOrder(this.orderNumber);
    }
    triggerGameOver(reason) {
      this.screen = "gameover";
      this.selectedVessel = null;
      this.dragSource = null;
      this.setHudVisible(false);
      if (this.score > this.records.highScore) {
        this.records.highScore = this.score;
        saveRecords(this.records);
      }
      const reasonEl = document.getElementById("gameover-reason");
      const scoreEl = document.getElementById("go-score");
      const ordersEl = document.getElementById("go-orders");
      const bestEl = document.getElementById("go-best");
      if (reasonEl) reasonEl.textContent = reason;
      if (scoreEl) scoreEl.textContent = String(this.score);
      if (ordersEl) ordersEl.textContent = String(this.ordersCompleted);
      if (bestEl) bestEl.textContent = String(Math.max(this.records.highScore, this.score));
      this.showOverlay("gameover");
    }
    animatePour(from, to, _amount) {
      kitchenAudio.playPour();
      const tiltDir = to.baseX >= from.baseX ? 16 : -16;
      this.tweens.add({
        targets: from.sprite,
        angle: tiltDir,
        duration: 150,
        yoyo: true,
        ease: "Sine.easeInOut"
      });
      this.tweens.add({
        targets: from.state,
        displayCups: from.state.cups,
        duration: 300,
        ease: "Cubic.easeOut"
      });
      this.tweens.add({
        targets: to.state,
        displayCups: to.state.cups,
        duration: 320,
        ease: "Cubic.easeOut"
      });
      this.activeStreams.push({
        fromX: from.baseX + (to.baseX >= from.baseX ? 18 : -18),
        fromY: from.baseY - from.sprite.displayHeight * 0.72,
        toX: to.baseX,
        toY: to.baseY - to.sprite.displayHeight * 0.68,
        elapsed: 0,
        duration: 0.32,
        color: 16037425
      });
      this.burstEmitter.setPosition(to.baseX, to.baseY - to.sprite.displayHeight * 0.65);
      this.burstEmitter.explode(8);
    }
    emitSparkles(x, y, count) {
      this.sparkEmitter.setPosition(x, y);
      this.sparkEmitter.explode(count);
    }
    setChefMood(mood, message, duration = 4) {
      this.chefMood = mood;
      this.chefMessage = message;
      this.chefMoodTimer = duration;
      const frameMap = { watchful: 0, happy: 1, angry: 2 };
      this.chefSprite.setFrame(frameMap[mood]);
      this.speechText.setText(message);
      this.tweens.killTweensOf(this.chefSprite);
      const baseScale = this.chefSprite.getData("baseScale") ?? 0.22;
      this.chefSprite.setScale(baseScale * 1.12);
      this.tweens.add({
        targets: this.chefSprite,
        scale: baseScale,
        duration: 200,
        ease: "Back.easeOut"
      });
    }
    showToast(msg, color) {
      this.toastText.setText(msg).setColor(color).setAlpha(1);
      this.toastTimer = 2.1;
    }
    refreshHudText() {
      this.dishNameText.setText(`Order #${this.orderNumber}  \u2022  ${this.currentRecipe.dishName}`);
      this.recipeExprText.setText(this.currentRecipe.expression);
      const cauldronCups = this.vesselNodes.get("cauldron")?.state.cups ?? 0;
      const exact = cauldronCups === this.currentRecipe.targetCups;
      this.recipeSubText.setText(
        exact ? `Cauldron: ${cauldronCups} c  \u2605 READY TO SERVE!` : `Cauldron: ${cauldronCups} c  \u2022  Hint: ${this.currentRecipe.hint}`
      );
      this.recipeSubText.setColor(exact ? "#1e6e24" : "#73421a");
      this.scoreText.setText(`Score: ${this.score}`);
      this.streakText.setText(`Streak: ${this.streak}x`);
      this.livesText.setText(`Seals: ${"\u2666".repeat(Math.max(0, this.lives))}`);
      this.timerText.setText(`${Math.ceil(this.timeRemaining)}s`);
      this.timerText.setColor(this.timeRemaining <= 12 ? "#ff7c66" : "#fff1cc");
    }
    drawDragArc(pointerX, pointerY) {
      this.dragArcGfx.clear();
      if (!this.dragSource) return;
      const from = this.vesselNodes.get(this.dragSource);
      const startX = from.baseX;
      const startY = from.baseY - from.sprite.displayHeight * 0.68;
      let endX = pointerX;
      let endY = pointerY;
      if (this.dragHoverTarget) {
        const target = this.vesselNodes.get(this.dragHoverTarget);
        endX = target.baseX;
        endY = target.baseY - target.sprite.displayHeight * 0.65;
      }
      const midX = (startX + endX) * 0.5;
      const midY = Math.min(startY, endY) - 65;
      const curve = new import_phaser.default.Curves.QuadraticBezier(
        new import_phaser.default.Math.Vector2(startX, startY),
        new import_phaser.default.Math.Vector2(midX, midY),
        new import_phaser.default.Math.Vector2(endX, endY)
      );
      const pts = curve.getPoints(18);
      this.dragArcGfx.lineStyle(6, this.dragHoverTarget ? 16769126 : 15903035, 0.85);
      this.dragArcGfx.beginPath();
      this.dragArcGfx.moveTo(pts[0].x, pts[0].y);
      for (let i = 1; i < pts.length; i++) {
        this.dragArcGfx.lineTo(pts[i].x, pts[i].y);
      }
      this.dragArcGfx.strokePath();
      this.dragArcGfx.fillStyle(this.dragHoverTarget ? 16774576 : 15903035, 0.95);
      this.dragArcGfx.fillCircle(endX, endY, this.dragHoverTarget ? 9 : 6);
    }
    refreshAllVesselVisuals() {
      for (const node of this.vesselNodes.values()) {
        const isSelected = this.selectedVessel === node.config.id;
        const isDragTarget = this.dragHoverTarget === node.config.id;
        if (!isSelected && Math.abs(node.container.y - node.baseY) > 1) {
          this.tweens.add({
            targets: node.container,
            y: node.baseY,
            duration: 140,
            ease: "Sine.easeOut"
          });
        }
        node.halo.clear();
        if (isSelected || isDragTarget) {
          const w = node.sprite.displayWidth * 0.56;
          const h = node.sprite.displayHeight * 0.52;
          node.halo.lineStyle(4, isDragTarget ? 10223498 : 16769126, 0.95);
          node.halo.fillStyle(isDragTarget ? 10223498 : 16765516, 0.16);
          node.halo.fillEllipse(0, -node.sprite.displayHeight * 0.42, w * 2, h * 2);
          node.halo.strokeEllipse(0, -node.sprite.displayHeight * 0.42, w * 2, h * 2);
        }
        if (node.config.isSource) {
          node.volumeText.setText("\u221E Broth");
          node.emptyBtn.setVisible(false);
        } else if (node.config.isTarget) {
          const exact = node.state.cups === this.currentRecipe.targetCups;
          node.volumeText.setText(`${node.state.cups} c`);
          node.volumeText.setColor(exact ? "#8dff7a" : "#ffd977");
          node.emptyBtn.setVisible(node.state.cups > 0);
        } else {
          node.volumeText.setText(`${node.state.cups} / ${node.state.capacityCups} c`);
          node.volumeText.setColor(node.state.cups === node.state.capacityCups ? "#9bff8a" : "#ffd977");
          node.emptyBtn.setVisible(node.state.cups > 0);
        }
      }
    }
    drawVesselLiquidAndEtchings(node) {
      const { config, state, sprite, liquidGfx, etchingGfx, etchingLabels } = node;
      liquidGfx.clear();
      etchingGfx.clear();
      if (config.isSource) return;
      const dw = sprite.displayWidth;
      const dh = sprite.displayHeight;
      const left = -dw * 0.5;
      const top = -dh * 0.92;
      const rx = left + config.liquidRect.x * dw;
      const ry = top + config.liquidRect.y * dh;
      const rw = config.liquidRect.w * dw;
      const rh = config.liquidRect.h * dh;
      if (config.isTarget) {
        liquidGfx.fillStyle(2035976, 0.84);
        liquidGfx.fillRoundedRect(rx, ry, rw, rh, 8);
      }
      const maxCap = config.isTarget ? Math.max(16, Math.ceil((this.currentRecipe.targetCups + 4) / 4) * 4) : state.capacityCups;
      const fillRatio = import_phaser.default.Math.Clamp(state.displayCups / maxCap, 0, 1);
      if (fillRatio > 5e-3) {
        const fillH = Math.max(4, rh * fillRatio);
        const fillY = ry + rh - fillH;
        liquidGfx.fillStyle(14254614, 0.88);
        liquidGfx.fillRoundedRect(rx + 2, fillY, rw - 4, fillH, { tl: 3, tr: 3, bl: 6, br: 6 });
        liquidGfx.fillStyle(16234802, 0.72);
        liquidGfx.fillRect(rx + 4, fillY, rw - 8, Math.max(4, fillH * 0.45));
        const waveOffset = Math.sin(this.ambientTime * 4.5 + node.baseX * 0.02) * 1.5;
        liquidGfx.fillStyle(16771481, 0.9);
        liquidGfx.fillEllipse(rx + rw * 0.5, fillY + 1 + waveOffset * 0.3, rw - 6, 6);
      }
      const exactTarget = config.isTarget && state.cups === this.currentRecipe.targetCups;
      const pulse = 0.65 + 0.35 * Math.sin(this.ambientTime * 6);
      for (let i = 0; i < config.etchings.length; i++) {
        const e = config.etchings[i];
        const lbl = etchingLabels[i];
        if (e.cups > maxCap) {
          lbl.setVisible(false);
          continue;
        }
        lbl.setVisible(true);
        const ey = ry + rh - e.cups / maxCap * rh;
        const isReached = state.cups === e.cups && state.cups > 0;
        const isGlowing = isReached || exactTarget;
        if (isGlowing) {
          etchingGfx.lineStyle(4, 16773258, 0.45 * pulse);
          etchingGfx.lineBetween(rx + 2, ey, rx + rw - 2, ey);
        }
        etchingGfx.lineStyle(isGlowing ? 2.5 : 1.5, isGlowing ? 16774568 : 6043157, isGlowing ? 1 : 0.78);
        etchingGfx.lineBetween(rx + 3, ey, rx + rw * 0.42, ey);
        lbl.setPosition(rx + rw * 0.46, ey);
        lbl.setColor(isGlowing ? "#fff8b8" : "#f4dfb8");
        lbl.setScale(isGlowing ? 1.08 : 1);
      }
      if (exactTarget) {
        const targetY = ry + rh - this.currentRecipe.targetCups / maxCap * rh;
        etchingGfx.lineStyle(5, 16770669, 0.55 * pulse);
        etchingGfx.lineBetween(rx - 4, targetY, rx + rw + 4, targetY);
        etchingGfx.lineStyle(2.5, 16777215, 0.95);
        etchingGfx.lineBetween(rx - 2, targetY, rx + rw + 2, targetY);
      }
    }
    layoutScene(w, h) {
      const compact = h < 500 || w < 760;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bgImage.setPosition(w * 0.5, h * 0.5).setScale(bgScale);
      this.hearthFireRect = {
        x: w * 0.5,
        y: h * 0.52,
        w: Math.min(w * 0.34, 340),
        h: Math.min(h * 0.24, 170)
      };
      this.emberEmitter.setPosition(this.hearthFireRect.x, this.hearthFireRect.y + 18);
      const topPad = compact ? 8 : 14;
      const barH = compact ? 64 : 84;
      const scrollW = Math.min(compact ? 310 : 410, w * 0.44);
      const scrollH = compact ? 64 : 82;
      const scrollX = w * 0.5;
      const scrollY = topPad + scrollH * 0.5;
      this.topBarBg.clear();
      this.topBarBg.fillStyle(2035462, 0.72);
      this.topBarBg.fillRect(0, 0, w, barH + topPad);
      this.topBarBg.lineStyle(2, 11038508, 0.85);
      this.topBarBg.lineBetween(0, barH + topPad, w, barH + topPad);
      this.orderScrollBg.clear();
      this.orderScrollBg.fillStyle(15916981, 0.98);
      this.orderScrollBg.fillRoundedRect(scrollX - scrollW / 2, topPad, scrollW, scrollH, 10);
      this.orderScrollBg.lineStyle(3, 8539163, 1);
      this.orderScrollBg.strokeRoundedRect(scrollX - scrollW / 2, topPad, scrollW, scrollH, 10);
      this.dishNameText.setPosition(scrollX, topPad + (compact ? 13 : 16)).setFontSize(compact ? "12px" : "14px");
      this.recipeExprText.setPosition(scrollX, topPad + (compact ? 35 : 44)).setFontSize(compact ? "22px" : "29px");
      this.recipeSubText.setPosition(scrollX, topPad + (compact ? 54 : 69)).setFontSize(compact ? "11px" : "13px");
      const leftX = compact ? 16 : 22;
      this.scoreText.setPosition(leftX, topPad + (compact ? 14 : 18)).setFontSize(compact ? "14px" : "18px");
      this.streakText.setPosition(leftX, topPad + (compact ? 34 : 42)).setFontSize(compact ? "12px" : "15px");
      this.livesText.setPosition(leftX, topPad + (compact ? 52 : 64)).setFontSize(compact ? "13px" : "15px");
      const rightMargin = compact ? 12 : 20;
      const btnW = compact ? 68 : 78;
      const btnH = compact ? 38 : 42;
      const btnY = topPad + scrollH * 0.5;
      this.muteBtn.setPosition(w - rightMargin - btnW * 0.5, btnY);
      this.drawPillButton(this.muteBtnBg, btnW, btnH, 6042391, 14197576);
      this.muteBtnText.setFontSize(compact ? "13px" : "15px");
      this.chartBtn.setPosition(this.muteBtn.x - btnW - 8, btnY);
      this.drawPillButton(this.chartBtnBg, btnW, btnH, 7289112, 15251796);
      this.chartBtnText.setFontSize(compact ? "13px" : "15px");
      const timerX = this.chartBtn.x - btnW * 0.5 - (compact ? 38 : 46);
      this.timerBg.clear();
      this.timerBg.fillStyle(3807498, 0.9);
      this.timerBg.fillRoundedRect(timerX - 32, btnY - 21, 64, 42, 8);
      this.timerBg.lineStyle(2, 14197576, 0.9);
      this.timerBg.strokeRoundedRect(timerX - 32, btnY - 21, 64, 42, 8);
      this.timerText.setPosition(timerX, btnY).setFontSize(compact ? "20px" : "24px");
      const chefY = topPad + barH + (compact ? 42 : 56);
      const chefX = compact ? 52 : 70;
      const chefScale = compact ? 0.17 : 0.23;
      this.chefContainer.setPosition(chefX, chefY);
      this.chefSprite.setScale(chefScale).setData("baseScale", chefScale);
      const frameR = compact ? 32 : 42;
      this.chefFrameBg.clear();
      this.chefFrameBg.fillStyle(2757640, 0.88);
      this.chefFrameBg.fillCircle(0, 0, frameR);
      this.chefFrameBg.lineStyle(3, 14394697, 1);
      this.chefFrameBg.strokeCircle(0, 0, frameR);
      const bubbleW = Math.min(compact ? 210 : 285, w * 0.36);
      const bubbleH = compact ? 52 : 66;
      const bubbleX = frameR + 10;
      this.speechBg.clear();
      this.speechBg.fillStyle(16313296, 0.94);
      this.speechBg.fillRoundedRect(bubbleX, -bubbleH / 2, bubbleW, bubbleH, 10);
      this.speechBg.lineStyle(2, 9131552, 1);
      this.speechBg.strokeRoundedRect(bubbleX, -bubbleH / 2, bubbleW, bubbleH, 10);
      this.speechText.setPosition(bubbleX + 10, 0).setFontSize(compact ? "12px" : "14px").setWordWrapWidth(bubbleW - 18);
      const counterY = h * (compact ? 0.77 : 0.78);
      const usableW = Math.min(w - (compact ? 24 : 64), 1240);
      const startX = (w - usableW) * 0.5;
      const xFractions = [0.09, 0.27, 0.43, 0.57, 0.7, 0.88];
      const targetHeights = compact ? [132, 146, 118, 102, 84, 150] : [210, 232, 186, 156, 128, 240];
      const maxFitScale = Math.min(1, usableW / 980);
      VESSEL_CONFIGS.forEach((cfg, idx) => {
        const node = this.vesselNodes.get(cfg.id);
        const vx = startX + usableW * xFractions[idx];
        const vy = counterY;
        const desiredH = targetHeights[idx] * maxFitScale;
        const scale = desiredH / 512;
        node.baseX = vx;
        node.baseY = vy;
        node.spriteScale = scale;
        node.hitRadius = Math.max(46, desiredH * 0.45);
        node.container.setPosition(vx, this.selectedVessel === cfg.id ? vy - 10 : vy);
        node.sprite.setScale(scale);
        const plateW = Math.min(compact ? 104 : 132, usableW * 0.145);
        const plateH = compact ? 38 : 44;
        const plateY = compact ? 22 : 28;
        node.namePlateBg.clear();
        node.namePlateBg.fillStyle(2626311, 0.88);
        node.namePlateBg.fillRoundedRect(-plateW / 2, plateY - plateH / 2, plateW, plateH, 8);
        node.namePlateBg.lineStyle(1.5, 13210428, 0.85);
        node.namePlateBg.strokeRoundedRect(-plateW / 2, plateY - plateH / 2, plateW, plateH, 8);
        node.nameText.setPosition(0, plateY - (compact ? 9 : 10)).setFontSize(compact ? "11px" : "13px");
        node.volumeText.setPosition(0, plateY + (compact ? 9 : 10)).setFontSize(compact ? "13px" : "16px");
        node.emptyBtn.setPosition(0, plateY + plateH / 2 + (compact ? 14 : 17));
        this.drawPillButton(node.emptyBtnBg, compact ? 58 : 66, compact ? 24 : 26, 6038549, 13143613);
        node.emptyBtnText.setFontSize(compact ? "11px" : "12px");
      });
      const kettle = this.vesselNodes.get("kettle");
      this.steamEmitter.setPosition(kettle.baseX, kettle.baseY - kettle.sprite.displayHeight * 0.65);
      const cauldron = this.vesselNodes.get("cauldron");
      const serveY = Math.max(
        topPad + barH + (compact ? 32 : 44),
        cauldron.baseY - cauldron.sprite.displayHeight - (compact ? 24 : 32)
      );
      this.serveBtn.setPosition(cauldron.baseX, serveY);
      this.drawPillButton(this.serveBtnBg, compact ? 116 : 138, compact ? 44 : 50, 9380371, 15909464);
      this.serveBtnText.setFontSize(compact ? "19px" : "23px");
      this.toastText.setPosition(w * 0.5, topPad + barH + (compact ? 36 : 52)).setFontSize(compact ? "20px" : "26px");
      this.refreshAllVesselVisuals();
    }
    drawPillButton(gfx, w, h, fillColor, borderColor) {
      gfx.clear();
      gfx.fillStyle(fillColor, 0.96);
      gfx.fillRoundedRect(-w / 2, -h / 2, w, h, 9);
      gfx.lineStyle(2.5, borderColor, 1);
      gfx.strokeRoundedRect(-w / 2, -h / 2, w, h, 9);
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.ambientTime += dt;
      this.hearthGlow.clear();
      const glowPulse = 0.22 + 0.08 * Math.sin(this.ambientTime * 5.2) + 0.04 * Math.sin(this.ambientTime * 11.7);
      this.hearthGlow.fillStyle(16747556, glowPulse);
      this.hearthGlow.fillEllipse(
        this.hearthFireRect.x,
        this.hearthFireRect.y,
        this.hearthFireRect.w * 1.35,
        this.hearthFireRect.h * 1.35
      );
      for (const node of this.vesselNodes.values()) {
        this.drawVesselLiquidAndEtchings(node);
      }
      this.pourStreamGfx.clear();
      for (let i = this.activeStreams.length - 1; i >= 0; i--) {
        const s = this.activeStreams[i];
        s.elapsed += dt;
        if (s.elapsed >= s.duration) {
          this.activeStreams.splice(i, 1);
          continue;
        }
        const p = s.elapsed / s.duration;
        const alpha = Math.sin(Math.PI * p);
        const midX = (s.fromX + s.toX) * 0.5;
        const midY = Math.min(s.fromY, s.toY) - 55;
        const curve = new import_phaser.default.Curves.QuadraticBezier(
          new import_phaser.default.Math.Vector2(s.fromX, s.fromY),
          new import_phaser.default.Math.Vector2(midX, midY),
          new import_phaser.default.Math.Vector2(s.toX, s.toY)
        );
        const pts = curve.getPoints(16);
        this.pourStreamGfx.lineStyle(9, s.color, alpha * 0.92);
        this.pourStreamGfx.beginPath();
        this.pourStreamGfx.moveTo(pts[0].x, pts[0].y);
        for (let j = 1; j < pts.length; j++) {
          this.pourStreamGfx.lineTo(pts[j].x, pts[j].y);
        }
        this.pourStreamGfx.strokePath();
      }
      const cauldron = this.vesselNodes.get("cauldron");
      if (cauldron && this.screen === "playing" && cauldron.state.cups === this.currentRecipe.targetCups) {
        this.servePulsePhase += dt * 6;
        const s = 1 + 0.06 * Math.sin(this.servePulsePhase);
        this.serveBtn.setScale(s);
      } else {
        this.serveBtn.setScale(1);
      }
      if (this.toastTimer > 0) {
        this.toastTimer -= dt;
        if (this.toastTimer <= 0.45) {
          this.toastText.setAlpha(Math.max(0, this.toastTimer / 0.45));
        }
      }
      if (this.chefMoodTimer > 0) {
        this.chefMoodTimer -= dt;
        if (this.chefMoodTimer <= 0 && this.chefMood !== "watchful") {
          this.chefMood = "watchful";
          this.chefSprite.setFrame(0);
        }
      }
      if (this.screen === "playing" && !this.paused && !this.chartOpen) {
        const prevSec = Math.ceil(this.timeRemaining);
        this.timeRemaining = Math.max(0, this.timeRemaining - dt);
        const nextSec = Math.ceil(this.timeRemaining);
        if (nextSec !== prevSec) {
          this.timerText.setText(`${nextSec}s`);
          this.timerText.setColor(nextSec <= 12 ? "#ff7c66" : "#fff1cc");
        }
        if (this.timeRemaining <= 0) {
          this.handleOrderTimeout();
        }
      }
    }
    buildStateSnapshot() {
      const vessels = {};
      for (const [id, node] of this.vesselNodes.entries()) {
        vessels[id] = { cups: node.state.cups, capacity: node.state.capacityCups };
      }
      const selNode = this.selectedVessel ? this.vesselNodes.get(this.selectedVessel) : null;
      return {
        screen: this.screen,
        score: this.score,
        highScore: this.records.highScore,
        lives: this.lives,
        streak: this.streak,
        orderNumber: this.orderNumber,
        timeRemaining: Math.round(this.timeRemaining * 10) / 10,
        recipe: this.screen === "playing" ? {
          dishName: this.currentRecipe.dishName,
          expression: this.currentRecipe.expression,
          targetCups: this.currentRecipe.targetCups
        } : null,
        vessels,
        selectedVessel: this.selectedVessel,
        chartOpen: this.chartOpen,
        player: {
          x: Math.round(selNode?.baseX ?? this.scale.width * 0.5),
          y: Math.round(selNode?.baseY ?? this.scale.height * 0.78),
          selectedVessel: this.selectedVessel
        }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.buildStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.ceil(seconds / 0.05));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.stepSimulation(dt);
          }
        },
        pause() {
          self.paused = true;
        },
        resume() {
          self.paused = false;
        },
        startGame() {
          self.startGame();
        },
        pour(from, to) {
          return self.pour(from, to);
        },
        emptyVessel(id) {
          self.emptyVessel(id);
        },
        serveOrder() {
          return self.serveOrder();
        },
        toggleChart(open) {
          self.toggleChart(open);
        }
      };
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await Promise.race([
        document.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 600))
      ]);
    } catch {
    }
    const config = {
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#1b1008",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [KitchenScene]
    };
    const game = new import_phaser2.default.Game(config);
    const canvas = game.canvas;
    if (canvas) {
      canvas.addEventListener("webglcontextlost", (event) => {
        event.preventDefault();
        window.game?.pause();
      });
      canvas.addEventListener("webglcontextrestored", () => {
        window.game?.resume();
      });
    }
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLW84STZRUi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvS2l0Y2hlblNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3JlY2lwZXMudHMiLCAiLi4vc3JjL3N0b3JhZ2UudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgS2l0Y2hlblNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvS2l0Y2hlblNjZW5lJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBicmllZmx5IGZvciBvZmZsaW5lIE9GTCBmb250cyBzbyBDYW52YXMvV2ViR0wgdGV4dCByZW5kZXJzIGNsZWFubHlcbiAgdHJ5IHtcbiAgICBhd2FpdCBQcm9taXNlLnJhY2UoW1xuICAgICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgICBuZXcgUHJvbWlzZTx2b2lkPigocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA2MDApKSxcbiAgICBdKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gUHJvY2VlZCB3aXRoIGZhbGxiYWNrIGZvbnRzIGlmIEZvbnRGYWNlU2V0IGlzIHVuYXZhaWxhYmxlXG4gIH1cblxuICBjb25zdCBjb25maWc6IFBoYXNlci5UeXBlcy5Db3JlLkdhbWVDb25maWcgPSB7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMxYjEwMDgnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbS2l0Y2hlblNjZW5lXSxcbiAgfTtcblxuICBjb25zdCBnYW1lID0gbmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG5cbiAgLy8gR3JhY2VmdWxseSBoYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzXG4gIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICBpZiAoY2FudmFzKSB7XG4gICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXZlbnQpID0+IHtcbiAgICAgIGV2ZW50LnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB3aW5kb3cuZ2FtZT8ucGF1c2UoKTtcbiAgICB9KTtcbiAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0cmVzdG9yZWQnLCAoKSA9PiB7XG4gICAgICB3aW5kb3cuZ2FtZT8ucmVzdW1lKCk7XG4gICAgfSk7XG4gIH1cbn1cblxuYm9vdCgpO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGtpdGNoZW5BdWRpbyB9IGZyb20gJy4uL2F1ZGlvJztcbmltcG9ydCB7IGZvcm1hdEN1cHNWZXJib3NlLCBnZW5lcmF0ZVJlY2lwZSwgVkVTU0VMX0NPTkZJR1MgfSBmcm9tICcuLi9yZWNpcGVzJztcbmltcG9ydCB7IGxvYWRSZWNvcmRzLCBzYXZlUmVjb3JkcyB9IGZyb20gJy4uL3N0b3JhZ2UnO1xuaW1wb3J0IHR5cGUge1xuICBDaGVmTW9vZCxcbiAgR2FtZVNjcmVlbixcbiAgR2FtZVN0YXRlU25hcHNob3QsXG4gIFBlcnNpc3RlbnRSZWNvcmRzLFxuICBSZWNpcGVPcmRlcixcbiAgVmVzc2VsQ29uZmlnLFxuICBWZXNzZWxJZCxcbiAgVmVzc2VsU3RhdGUsXG59IGZyb20gJy4uL3R5cGVzJztcblxuaW50ZXJmYWNlIFZlc3NlbE5vZGUge1xuICBjb25maWc6IFZlc3NlbENvbmZpZztcbiAgc3RhdGU6IFZlc3NlbFN0YXRlO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGhhbG86IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGxpcXVpZEdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBldGNoaW5nR2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGV0Y2hpbmdMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W107XG4gIG5hbWVQbGF0ZUJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIG5hbWVUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgdm9sdW1lVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGVtcHR5QnRuOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBlbXB0eUJ0bkJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGVtcHR5QnRuVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGJhc2VYOiBudW1iZXI7XG4gIGJhc2VZOiBudW1iZXI7XG4gIHNwcml0ZVNjYWxlOiBudW1iZXI7XG4gIGhpdFJhZGl1czogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgUG91clN0cmVhbUVmZmVjdCB7XG4gIGZyb21YOiBudW1iZXI7XG4gIGZyb21ZOiBudW1iZXI7XG4gIHRvWDogbnVtYmVyO1xuICB0b1k6IG51bWJlcjtcbiAgZWxhcHNlZDogbnVtYmVyO1xuICBkdXJhdGlvbjogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xufVxuXG5jb25zdCBPUkRFUl9USU1FX0JZX1RJRVI6IFJlY29yZDxudW1iZXIsIG51bWJlcj4gPSB7XG4gIDE6IDY1LFxuICAyOiA2MCxcbiAgMzogNTUsXG4gIDQ6IDUwLFxufTtcblxuZXhwb3J0IGNsYXNzIEtpdGNoZW5TY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgc2NyZWVuOiBHYW1lU2NyZWVuID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBwYXVzZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjaGFydE9wZW4gPSBmYWxzZTtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSAzO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgb3JkZXJOdW1iZXIgPSAxO1xuICBwcml2YXRlIG9yZGVyc0NvbXBsZXRlZCA9IDA7XG4gIHByaXZhdGUgdGltZVJlbWFpbmluZyA9IDY1O1xuICBwcml2YXRlIGN1cnJlbnRSZWNpcGU6IFJlY2lwZU9yZGVyID0gZ2VuZXJhdGVSZWNpcGUoMSk7XG4gIHByaXZhdGUgcmVjb3JkczogUGVyc2lzdGVudFJlY29yZHMgPSB7IGhpZ2hTY29yZTogMCwgYmVzdFN0cmVhazogMCwgb3JkZXJzQ29tcGxldGVkOiAwIH07XG5cbiAgcHJpdmF0ZSBzZWxlY3RlZFZlc3NlbDogVmVzc2VsSWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnU291cmNlOiBWZXNzZWxJZCB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGRyYWdIb3ZlclRhcmdldDogVmVzc2VsSWQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBwb2ludGVyRG93blBvcyA9IHsgeDogMCwgeTogMCB9O1xuICBwcml2YXRlIGlzRHJhZ2dpbmcgPSBmYWxzZTtcblxuICAvLyBTY2VuZSBkaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGhlYXJ0aEdsb3chOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgaGVhcnRoRmlyZVJlY3QgPSB7IHg6IDAsIHk6IDAsIHc6IDAsIGg6IDAgfTtcbiAgcHJpdmF0ZSBhbWJpZW50VGltZSA9IDA7XG5cbiAgcHJpdmF0ZSB2ZXNzZWxOb2RlcyA9IG5ldyBNYXA8VmVzc2VsSWQsIFZlc3NlbE5vZGU+KCk7XG4gIHByaXZhdGUgZHJhZ0FyY0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBwb3VyU3RyZWFtR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGFjdGl2ZVN0cmVhbXM6IFBvdXJTdHJlYW1FZmZlY3RbXSA9IFtdO1xuXG4gIC8vIFBhcnRpY2xlIGVtaXR0ZXJzXG4gIHByaXZhdGUgZW1iZXJFbWl0dGVyITogUGhhc2VyLkdhbWVPYmplY3RzLlBhcnRpY2xlcy5QYXJ0aWNsZUVtaXR0ZXI7XG4gIHByaXZhdGUgc3RlYW1FbWl0dGVyITogUGhhc2VyLkdhbWVPYmplY3RzLlBhcnRpY2xlcy5QYXJ0aWNsZUVtaXR0ZXI7XG4gIHByaXZhdGUgYnVyc3RFbWl0dGVyITogUGhhc2VyLkdhbWVPYmplY3RzLlBhcnRpY2xlcy5QYXJ0aWNsZUVtaXR0ZXI7XG4gIHByaXZhdGUgc3BhcmtFbWl0dGVyITogUGhhc2VyLkdhbWVPYmplY3RzLlBhcnRpY2xlcy5QYXJ0aWNsZUVtaXR0ZXI7XG5cbiAgLy8gQ2FudmFzIEhVRFxuICBwcml2YXRlIGh1ZENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdG9wQmFyQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgb3JkZXJTY3JvbGxCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkaXNoTmFtZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByZWNpcGVFeHByVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHJlY2lwZVN1YlRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIHNjb3JlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHN0cmVha1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBsaXZlc1RleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aW1lckJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRpbWVyVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgY2hhcnRCdG4hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGNoYXJ0QnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY2hhcnRCdG5UZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBtdXRlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBtdXRlQnRuQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbXV0ZUJ0blRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIHNlcnZlQnRuITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzZXJ2ZUJ0bkJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNlcnZlQnRuVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNlcnZlUHVsc2VQaGFzZSA9IDA7XG5cbiAgLy8gSGVhZCBjaGVmIHBvcnRyYWl0ICYgZGlhbG9ndWUgYnViYmxlXG4gIHByaXZhdGUgY2hlZkNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgY2hlZkZyYW1lQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgY2hlZlNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5TcHJpdGU7XG4gIHByaXZhdGUgc3BlZWNoQmchOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgc3BlZWNoVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGNoZWZNb29kOiBDaGVmTW9vZCA9ICd3YXRjaGZ1bCc7XG4gIHByaXZhdGUgY2hlZk1lc3NhZ2UgPSAnRmlsbCBhIHZlc3NlbCBmcm9tIHRoZSBLZXR0bGUsIHRoZW4gcG91ciBpbnRvIHRoZSBSb3lhbCBDYXVsZHJvbiEnO1xuICBwcml2YXRlIGNoZWZNb29kVGltZXIgPSAwO1xuXG4gIC8vIEZsb2F0aW5nIGZlZWRiYWNrIHRvYXN0XG4gIHByaXZhdGUgdG9hc3RUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdG9hc3RUaW1lciA9IDA7XG5cbiAgLy8gQ2FjaGVkIERPTSBidXR0b25zIC8gb3ZlcmxheXNcbiAgcHJpdmF0ZSBkb21Cb3VuZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnS2l0Y2hlblNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgna2l0Y2hlbl9oZWFydGgnLCAnYXNzZXRzL2JhY2tncm91bmRzL2tpdGNoZW5faGVhcnRoLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYnJvdGhfa2V0dGxlJywgJ2Fzc2V0cy9zcHJpdGVzL2Jyb3RoX2tldHRsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2dhbGxvbl9qdWcnLCAnYXNzZXRzL3Nwcml0ZXMvZ2FsbG9uX2p1Zy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3F1YXJ0X3BpdGNoZXInLCAnYXNzZXRzL3Nwcml0ZXMvcXVhcnRfcGl0Y2hlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3BpbnRfbXVnJywgJ2Fzc2V0cy9zcHJpdGVzL3BpbnRfbXVnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY3VwX2xhZGxlJywgJ2Fzc2V0cy9zcHJpdGVzL2N1cF9sYWRsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JveWFsX2NhdWxkcm9uJywgJ2Fzc2V0cy9zcHJpdGVzL3JveWFsX2NhdWxkcm9uLnBuZycpO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnaGVhZF9jaGVmJywgJ2Fzc2V0cy9zcHJpdGVzL2hlYWRfY2hlZl9zaGVldF80eDEucG5nJywge1xuICAgICAgZnJhbWVXaWR0aDogNTEyLFxuICAgICAgZnJhbWVIZWlnaHQ6IDUxMixcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBzaW5nbGV0b24gc2NlbmUgc3RhdGVcbiAgICB0aGlzLnNjcmVlbiA9ICd0aXRsZSc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmNoYXJ0T3BlbiA9IGZhbHNlO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLm9yZGVyTnVtYmVyID0gMTtcbiAgICB0aGlzLm9yZGVyc0NvbXBsZXRlZCA9IDA7XG4gICAgdGhpcy5jdXJyZW50UmVjaXBlID0gZ2VuZXJhdGVSZWNpcGUoMSk7XG4gICAgdGhpcy50aW1lUmVtYWluaW5nID0gT1JERVJfVElNRV9CWV9USUVSWzFdO1xuICAgIHRoaXMuc2VsZWN0ZWRWZXNzZWwgPSBudWxsO1xuICAgIHRoaXMuZHJhZ1NvdXJjZSA9IG51bGw7XG4gICAgdGhpcy5kcmFnSG92ZXJUYXJnZXQgPSBudWxsO1xuICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgIHRoaXMuYWN0aXZlU3RyZWFtcyA9IFtdO1xuICAgIHRoaXMudmVzc2VsTm9kZXMuY2xlYXIoKTtcbiAgICB0aGlzLmFtYmllbnRUaW1lID0gMDtcbiAgICB0aGlzLmNoZWZNb29kID0gJ3dhdGNoZnVsJztcbiAgICB0aGlzLmNoZWZNZXNzYWdlID0gJ0ZpbGwgYSB2ZXNzZWwgZnJvbSB0aGUgS2V0dGxlLCB0aGVuIHBvdXIgaW50byB0aGUgUm95YWwgQ2F1bGRyb24hJztcbiAgICB0aGlzLmNoZWZNb29kVGltZXIgPSAwO1xuICAgIHRoaXMudG9hc3RUaW1lciA9IDA7XG5cbiAgICB0aGlzLmNyZWF0ZVBhcnRpY2xlVGV4dHVyZXMoKTtcbiAgICB0aGlzLmNyZWF0ZUJhY2tncm91bmQoKTtcbiAgICB0aGlzLmNyZWF0ZVBhcnRpY2xlcygpO1xuICAgIHRoaXMuY3JlYXRlVmVzc2VscygpO1xuICAgIHRoaXMuY3JlYXRlU3RyZWFtTGF5ZXJzKCk7XG4gICAgdGhpcy5jcmVhdGVIdWQoKTtcbiAgICB0aGlzLmNyZWF0ZUNoZWZQYW5lbCgpO1xuICAgIHRoaXMuYmluZElucHV0SGFuZGxlcnMoKTtcbiAgICB0aGlzLmJpbmREb21PdmVybGF5cygpO1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcblxuICAgIC8vIEluaXRpYWwgcmVzcG9uc2l2ZSBsYXlvdXRcbiAgICB0aGlzLmxheW91dFNjZW5lKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gICAgdGhpcy5ldmVudHMub25jZShQaGFzZXIuU2NlbmVzLkV2ZW50cy5TSFVURE9XTiwgdGhpcy5vblNodXRkb3duLCB0aGlzKTtcblxuICAgIC8vIExvYWQgcGVyc2lzdGVudCByZWNvcmRzICYgZW5hYmxlIFN0YXJ0IGJ1dHRvblxuICAgIGtpdGNoZW5BdWRpby5wcmVsb2FkKCk7XG4gICAgbG9hZFJlY29yZHMoKS50aGVuKChyZWNzKSA9PiB7XG4gICAgICB0aGlzLnJlY29yZHMgPSByZWNzO1xuICAgICAgdGhpcy51cGRhdGVUaXRsZUJlc3RTY29yZSgpO1xuICAgIH0pO1xuXG4gICAgY29uc3Qgc3RhcnRCdG4gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQgfCBudWxsO1xuICAgIGlmIChzdGFydEJ0bikge1xuICAgICAgc3RhcnRCdG4uZGlzYWJsZWQgPSBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBEZXZpY2UtYXdhcmUgaGludCBjb3B5XG4gICAgY29uc3QgaGludEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWNvbnRyb2wtaGludCcpO1xuICAgIGlmIChoaW50RWwgJiYgd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzKSB7XG4gICAgICBoaW50RWwudGV4dENvbnRlbnQgPVxuICAgICAgICAnVGFwIG9yIGRyYWcgYSB2ZXNzZWwgdG8gcG91ciBpbnRvIGFub3RoZXIuIE1hdGNoIHRoZSBSb3lhbCBDYXVsZHJvbiB2b2x1bWUsIHRoZW4gdGFwIFNlcnZlISc7XG4gICAgfVxuXG4gICAgdGhpcy5zZXRIdWRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnNob3dPdmVybGF5KCd0aXRsZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBvblNodXRkb3duKCk6IHZvaWQge1xuICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmhhbmRsZVJlc2l6ZSwgdGhpcyk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIGlmICghdGhpcy5zY2VuZSB8fCAhdGhpcy5zY2VuZS5pc0FjdGl2ZSgpKSByZXR1cm47XG4gICAgdGhpcy5sYXlvdXRTY2VuZShnYW1lU2l6ZS53aWR0aCwgZ2FtZVNpemUuaGVpZ2h0KTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUGFydGljbGVUZXh0dXJlcygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdwdF9jaXJjbGUnKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMubWFrZS5ncmFwaGljcyh7IHg6IDAsIHk6IDAgfSk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgICBnLmZpbGxDaXJjbGUoMTIsIDEyLCAxMik7XG4gICAgICBnLmdlbmVyYXRlVGV4dHVyZSgncHRfY2lyY2xlJywgMjQsIDI0KTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cbiAgICBpZiAoIXRoaXMudGV4dHVyZXMuZXhpc3RzKCdwdF9zcGFyaycpKSB7XG4gICAgICBjb25zdCBnID0gdGhpcy5tYWtlLmdyYXBoaWNzKHsgeDogMCwgeTogMCB9KTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAxKTtcbiAgICAgIGcuZmlsbFBvaW50cyhcbiAgICAgICAgW1xuICAgICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKDEyLCAwKSxcbiAgICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMigxNSwgOSksXG4gICAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoMjQsIDEyKSxcbiAgICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMigxNSwgMTUpLFxuICAgICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKDEyLCAyNCksXG4gICAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIoOSwgMTUpLFxuICAgICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKDAsIDEyKSxcbiAgICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMig5LCA5KSxcbiAgICAgICAgXSxcbiAgICAgICAgdHJ1ZSxcbiAgICAgICk7XG4gICAgICBnLmdlbmVyYXRlVGV4dHVyZSgncHRfc3BhcmsnLCAyNCwgMjQpO1xuICAgICAgZy5kZXN0cm95KCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVCYWNrZ3JvdW5kKCk6IHZvaWQge1xuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdraXRjaGVuX2hlYXJ0aCcpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5oZWFydGhHbG93ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlUGFydGljbGVzKCk6IHZvaWQge1xuICAgIHRoaXMuZW1iZXJFbWl0dGVyID0gdGhpcy5hZGRcbiAgICAgIC5wYXJ0aWNsZXMoMCwgMCwgJ3B0X2NpcmNsZScsIHtcbiAgICAgICAgbGlmZXNwYW46IHsgbWluOiAxNDAwLCBtYXg6IDI2MDAgfSxcbiAgICAgICAgc3BlZWRZOiB7IG1pbjogLTQ4LCBtYXg6IC0xOCB9LFxuICAgICAgICBzcGVlZFg6IHsgbWluOiAtMTYsIG1heDogMTYgfSxcbiAgICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuMjgsIGVuZDogMC4wNCB9LFxuICAgICAgICBhbHBoYTogeyBzdGFydDogMC44NSwgZW5kOiAwIH0sXG4gICAgICAgIHRpbnQ6IFsweGZmYjM0NywgMHhmZjZiMWEsIDB4ZmZlMDY2XSxcbiAgICAgICAgZnJlcXVlbmN5OiAxNjAsXG4gICAgICAgIHF1YW50aXR5OiAxLFxuICAgICAgICBibGVuZE1vZGU6ICdBREQnLFxuICAgICAgfSlcbiAgICAgIC5zZXREZXB0aCgyKTtcblxuICAgIHRoaXMuc3RlYW1FbWl0dGVyID0gdGhpcy5hZGRcbiAgICAgIC5wYXJ0aWNsZXMoMCwgMCwgJ3B0X2NpcmNsZScsIHtcbiAgICAgICAgbGlmZXNwYW46IHsgbWluOiAxMjAwLCBtYXg6IDIxMDAgfSxcbiAgICAgICAgc3BlZWRZOiB7IG1pbjogLTM2LCBtYXg6IC0xNiB9LFxuICAgICAgICBzcGVlZFg6IHsgbWluOiAtMTAsIG1heDogMTAgfSxcbiAgICAgICAgc2NhbGU6IHsgc3RhcnQ6IDAuMjUsIGVuZDogMC45NSB9LFxuICAgICAgICBhbHBoYTogeyBzdGFydDogMC4yMiwgZW5kOiAwIH0sXG4gICAgICAgIHRpbnQ6IDB4ZmZmM2Q2LFxuICAgICAgICBmcmVxdWVuY3k6IDI2MCxcbiAgICAgICAgcXVhbnRpdHk6IDEsXG4gICAgICB9KVxuICAgICAgLnNldERlcHRoKDQpO1xuXG4gICAgdGhpcy5idXJzdEVtaXR0ZXIgPSB0aGlzLmFkZFxuICAgICAgLnBhcnRpY2xlcygwLCAwLCAncHRfY2lyY2xlJywge1xuICAgICAgICBsaWZlc3BhbjogeyBtaW46IDM1MCwgbWF4OiA3MDAgfSxcbiAgICAgICAgc3BlZWQ6IHsgbWluOiA2NSwgbWF4OiAyMTAgfSxcbiAgICAgICAgYW5nbGU6IHsgbWluOiAyMDAsIG1heDogMzQwIH0sXG4gICAgICAgIGdyYXZpdHlZOiAzNjAsXG4gICAgICAgIHNjYWxlOiB7IHN0YXJ0OiAwLjQyLCBlbmQ6IDAuMDggfSxcbiAgICAgICAgYWxwaGE6IHsgc3RhcnQ6IDAuOTUsIGVuZDogMCB9LFxuICAgICAgICB0aW50OiBbMHhmNWI4MmUsIDB4ZTg5NDE3LCAweGZmZTQ4NF0sXG4gICAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICAgIH0pXG4gICAgICAuc2V0RGVwdGgoMTgpO1xuXG4gICAgdGhpcy5zcGFya0VtaXR0ZXIgPSB0aGlzLmFkZFxuICAgICAgLnBhcnRpY2xlcygwLCAwLCAncHRfc3BhcmsnLCB7XG4gICAgICAgIGxpZmVzcGFuOiB7IG1pbjogNTAwLCBtYXg6IDk1MCB9LFxuICAgICAgICBzcGVlZDogeyBtaW46IDM1LCBtYXg6IDEzMCB9LFxuICAgICAgICBhbmdsZTogeyBtaW46IDAsIG1heDogMzYwIH0sXG4gICAgICAgIHNjYWxlOiB7IHN0YXJ0OiAwLjU1LCBlbmQ6IDAuMDUgfSxcbiAgICAgICAgYWxwaGE6IHsgc3RhcnQ6IDEsIGVuZDogMCB9LFxuICAgICAgICB0aW50OiBbMHhmZmY0YTMsIDB4ZmZkMjRjLCAweGZmZmZmZl0sXG4gICAgICAgIGJsZW5kTW9kZTogJ0FERCcsXG4gICAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICAgIH0pXG4gICAgICAuc2V0RGVwdGgoMTkpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVWZXNzZWxzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgY2ZnIG9mIFZFU1NFTF9DT05GSUdTKSB7XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTApO1xuICAgICAgY29uc3QgaGFsbyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCBjZmcudGV4dHVyZUtleSkuc2V0T3JpZ2luKDAuNSwgMC45Mik7XG4gICAgICBjb25zdCBsaXF1aWRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3QgZXRjaGluZ0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBuYW1lUGxhdGVCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAgIGNvbnN0IG5hbWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgY2ZnLmxhYmVsLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsQm9sZCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmJlOGMyJyxcbiAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgICBjb25zdCB2b2x1bWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgY2ZnLmlzU291cmNlID8gJ1x1MjIxRSBCcm90aCcgOiBgMCBjYCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdNZWRpZXZhbFNoYXJwLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZmQ5NzcnLFxuICAgICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICAgIGNvbnN0IGV0Y2hpbmdMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgICAgIGZvciAoY29uc3QgZSBvZiBjZmcuZXRjaGluZ3MpIHtcbiAgICAgICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dCgwLCAwLCBlLmxhYmVsLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWxCb2xkLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgICAgICBmb250U2l6ZTogJzExcHgnLFxuICAgICAgICAgICAgY29sb3I6ICcjZmZmMmM5JyxcbiAgICAgICAgICAgIHN0cm9rZTogJyMyZTE2MDcnLFxuICAgICAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgICAgICBldGNoaW5nTGFiZWxzLnB1c2gobGJsKTtcbiAgICAgIH1cblxuICAgICAgLy8gUXVpY2stZW1wdHkgYnV0dG9uIGZvciBub24tc291cmNlIHZlc3NlbHNcbiAgICAgIGNvbnN0IGVtcHR5QnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgICAgY29uc3QgZW1wdHlCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBlbXB0eUJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAwLCAnRW1wdHknLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsQm9sZCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgY29sb3I6ICcjZmZlOGMyJyxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICBlbXB0eUJ0bi5hZGQoW2VtcHR5QnRuQmcsIGVtcHR5QnRuVGV4dF0pO1xuICAgICAgZW1wdHlCdG4uc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAgIGNvbnRhaW5lci5hZGQoW1xuICAgICAgICBoYWxvLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIGxpcXVpZEdmeCxcbiAgICAgICAgZXRjaGluZ0dmeCxcbiAgICAgICAgLi4uZXRjaGluZ0xhYmVscyxcbiAgICAgICAgbmFtZVBsYXRlQmcsXG4gICAgICAgIG5hbWVUZXh0LFxuICAgICAgICB2b2x1bWVUZXh0LFxuICAgICAgICBlbXB0eUJ0bixcbiAgICAgIF0pO1xuXG4gICAgICBjb25zdCBzdGF0ZTogVmVzc2VsU3RhdGUgPSB7XG4gICAgICAgIGlkOiBjZmcuaWQsXG4gICAgICAgIGN1cHM6IGNmZy5pc1NvdXJjZSA/IGNmZy5jYXBhY2l0eUN1cHMgOiAwLFxuICAgICAgICBjYXBhY2l0eUN1cHM6IGNmZy5jYXBhY2l0eUN1cHMsXG4gICAgICAgIGRpc3BsYXlDdXBzOiBjZmcuaXNTb3VyY2UgPyBjZmcuY2FwYWNpdHlDdXBzIDogMCxcbiAgICAgICAgZ2xvd0FscGhhOiAwLFxuICAgICAgfTtcblxuICAgICAgY29uc3Qgbm9kZTogVmVzc2VsTm9kZSA9IHtcbiAgICAgICAgY29uZmlnOiBjZmcsXG4gICAgICAgIHN0YXRlLFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIGhhbG8sXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgbGlxdWlkR2Z4LFxuICAgICAgICBldGNoaW5nR2Z4LFxuICAgICAgICBldGNoaW5nTGFiZWxzLFxuICAgICAgICBuYW1lUGxhdGVCZyxcbiAgICAgICAgbmFtZVRleHQsXG4gICAgICAgIHZvbHVtZVRleHQsXG4gICAgICAgIGVtcHR5QnRuLFxuICAgICAgICBlbXB0eUJ0bkJnLFxuICAgICAgICBlbXB0eUJ0blRleHQsXG4gICAgICAgIGJhc2VYOiAwLFxuICAgICAgICBiYXNlWTogMCxcbiAgICAgICAgc3ByaXRlU2NhbGU6IDAuNCxcbiAgICAgICAgaGl0UmFkaXVzOiA3MCxcbiAgICAgIH07XG5cbiAgICAgIHRoaXMudmVzc2VsTm9kZXMuc2V0KGNmZy5pZCwgbm9kZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTdHJlYW1MYXllcnMoKTogdm9pZCB7XG4gICAgdGhpcy5kcmFnQXJjR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNik7XG4gICAgdGhpcy5wb3VyU3RyZWFtR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNyk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUh1ZCgpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyNSk7XG4gICAgdGhpcy50b3BCYXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5vcmRlclNjcm9sbEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMuZGlzaE5hbWVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbEJvbGQsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6ICcjNmUyYzE0JyxcbiAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgdGhpcy5yZWNpcGVFeHByVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTWVkaWV2YWxTaGFycCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzI4cHgnLFxuICAgICAgICBjb2xvcjogJyMzNDE1MDYnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnJlY2lwZVN1YlRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsQm9sZCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyM3MzQyMWEnLFxuICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICB0aGlzLnNjb3JlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU2NvcmU6IDAnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbEJvbGQsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxN3B4JyxcbiAgICAgICAgY29sb3I6ICcjZmNlN2JlJyxcbiAgICAgICAgc3Ryb2tlOiAnIzI2MTEwNScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICB0aGlzLnN0cmVha1RleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1N0cmVhazogMCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsQm9sZCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyNmZmQxNjYnLFxuICAgICAgICBzdHJva2U6ICcjMjYxMTA1JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMubGl2ZXNUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdTZWFsczogMycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsQm9sZCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyNmZjliN2EnLFxuICAgICAgICBzdHJva2U6ICcjMjYxMTA1JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMudGltZXJCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy50aW1lclRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzY1cycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ01lZGlldmFsU2hhcnAsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyNHB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmMWNjJyxcbiAgICAgICAgc3Ryb2tlOiAnIzJhMTIwNScsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogMyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIC8vIENoYXJ0IHRvZ2dsZSBidXR0b25cbiAgICB0aGlzLmNoYXJ0QnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuY2hhcnRCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5jaGFydEJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0NoYXJ0Jywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWxCb2xkLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjJjZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5jaGFydEJ0bi5hZGQoW3RoaXMuY2hhcnRCdG5CZywgdGhpcy5jaGFydEJ0blRleHRdKTtcblxuICAgIC8vIE11dGUgdG9nZ2xlIGJ1dHRvblxuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLm11dGVCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5tdXRlQnRuVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnU291bmQnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGVjdHJhbEJvbGQsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZmMmNmJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICB0aGlzLm11dGVCdG4uYWRkKFt0aGlzLm11dGVCdG5CZywgdGhpcy5tdXRlQnRuVGV4dF0pO1xuXG4gICAgLy8gU2VydmUgYnV0dG9uICh3YXgtc2VhbCBjcmltc29uICYgZ29sZClcbiAgICB0aGlzLnNlcnZlQnRuID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuc2VydmVCdG5CZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zZXJ2ZUJ0blRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ1NFUlZFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTWVkaWV2YWxTaGFycCwgR2VvcmdpYSwgc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBjb2xvcjogJyNmZmY3ZTAnLFxuICAgICAgICBzdHJva2U6ICcjNDYxMDA2JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMuc2VydmVCdG4uYWRkKFt0aGlzLnNlcnZlQnRuQmcsIHRoaXMuc2VydmVCdG5UZXh0XSk7XG5cbiAgICAvLyBGZWVkYmFjayB0b2FzdFxuICAgIHRoaXMudG9hc3RUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdNZWRpZXZhbFNoYXJwLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjRjNCcsXG4gICAgICAgIHN0cm9rZTogJyMzMzEyMDUnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICAgIGFsaWduOiAnY2VudGVyJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldEFscGhhKDApO1xuXG4gICAgdGhpcy5odWRDb250YWluZXIuYWRkKFtcbiAgICAgIHRoaXMudG9wQmFyQmcsXG4gICAgICB0aGlzLm9yZGVyU2Nyb2xsQmcsXG4gICAgICB0aGlzLmRpc2hOYW1lVGV4dCxcbiAgICAgIHRoaXMucmVjaXBlRXhwclRleHQsXG4gICAgICB0aGlzLnJlY2lwZVN1YlRleHQsXG4gICAgICB0aGlzLnNjb3JlVGV4dCxcbiAgICAgIHRoaXMuc3RyZWFrVGV4dCxcbiAgICAgIHRoaXMubGl2ZXNUZXh0LFxuICAgICAgdGhpcy50aW1lckJnLFxuICAgICAgdGhpcy50aW1lclRleHQsXG4gICAgICB0aGlzLmNoYXJ0QnRuLFxuICAgICAgdGhpcy5tdXRlQnRuLFxuICAgICAgdGhpcy5zZXJ2ZUJ0bixcbiAgICAgIHRoaXMudG9hc3RUZXh0LFxuICAgIF0pO1xuICAgIHRoaXMuaHVkQ29udGFpbmVyLnNldFNjcm9sbEZhY3RvcigwLCAwLCB0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQ2hlZlBhbmVsKCk6IHZvaWQge1xuICAgIHRoaXMuY2hlZkNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyNCk7XG4gICAgdGhpcy5jaGVmRnJhbWVCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5jaGVmU3ByaXRlID0gdGhpcy5hZGQuc3ByaXRlKDAsIDAsICdoZWFkX2NoZWYnLCAwKS5zZXRPcmlnaW4oMC41LCAwLjcyKTtcbiAgICB0aGlzLnNwZWVjaEJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnNwZWVjaFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgdGhpcy5jaGVmTWVzc2FnZSwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWxCb2xkLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGNvbG9yOiAnIzM0MTkwOCcsXG4gICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiAyNTAgfSxcbiAgICAgICAgbGluZVNwYWNpbmc6IDIsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuXG4gICAgdGhpcy5jaGVmQ29udGFpbmVyLmFkZChbdGhpcy5jaGVmRnJhbWVCZywgdGhpcy5jaGVmU3ByaXRlLCB0aGlzLnNwZWVjaEJnLCB0aGlzLnNwZWVjaFRleHRdKTtcbiAgICB0aGlzLmNoZWZDb250YWluZXIuc2V0U2Nyb2xsRmFjdG9yKDAsIDAsIHRydWUpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kSW5wdXRIYW5kbGVycygpOiB2b2lkIHtcbiAgICAvLyBQb2ludGVyIGludGVyYWN0aW9ucyBmb3IgdmVzc2VscyArIGRyYWctYW5kLWRyb3AgcG91cmluZ1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmNoYXJ0T3BlbiB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAga2l0Y2hlbkF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG5cbiAgICAgIC8vIENoZWNrIFVJIGJ1dHRvbnMgZmlyc3QgKENoYXJ0LCBNdXRlLCBTZXJ2ZSwgRW1wdHkgYnV0dG9ucylcbiAgICAgIGlmICh0aGlzLnRyeUhhbmRsZUh1ZENsaWNrKHBvaW50ZXIueCwgcG9pbnRlci55KSkgcmV0dXJuO1xuXG4gICAgICBjb25zdCBoaXRJZCA9IHRoaXMuZmluZFZlc3NlbEF0KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIGlmICghaGl0SWQpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFZlc3NlbCA9IG51bGw7XG4gICAgICAgIHRoaXMucmVmcmVzaEFsbFZlc3NlbFZpc3VhbHMoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICB0aGlzLnBvaW50ZXJEb3duUG9zID0geyB4OiBwb2ludGVyLngsIHk6IHBvaW50ZXIueSB9O1xuICAgICAgY29uc3Qgbm9kZSA9IHRoaXMudmVzc2VsTm9kZXMuZ2V0KGhpdElkKSE7XG5cbiAgICAgIC8vIFJpZ2h0LWNsaWNrIGVtcHRpZXMgbm9uLXNvdXJjZSB2ZXNzZWwgcXVpY2tseVxuICAgICAgaWYgKHBvaW50ZXIucmlnaHRCdXR0b25Eb3duKCkgJiYgIW5vZGUuY29uZmlnLmlzU291cmNlICYmIG5vZGUuc3RhdGUuY3VwcyA+IDApIHtcbiAgICAgICAgdGhpcy5lbXB0eVZlc3NlbChoaXRJZCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gU3RhcnQgcG90ZW50aWFsIGRyYWcgaWYgdmVzc2VsIGhhcyBsaXF1aWQgdG8gcG91clxuICAgICAgaWYgKG5vZGUuY29uZmlnLmlzU291cmNlIHx8IG5vZGUuc3RhdGUuY3VwcyA+IDApIHtcbiAgICAgICAgdGhpcy5kcmFnU291cmNlID0gaGl0SWQ7XG4gICAgICAgIHRoaXMuaXNEcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgICB0aGlzLmRyYWdIb3ZlclRhcmdldCA9IG51bGw7XG4gICAgICB9IGVsc2UgaWYgKHRoaXMuc2VsZWN0ZWRWZXNzZWwgJiYgdGhpcy5zZWxlY3RlZFZlc3NlbCAhPT0gaGl0SWQpIHtcbiAgICAgICAgLy8gQ2xpY2tlZCBhbiBlbXB0eSB2ZXNzZWwgd2hpbGUgYW5vdGhlciBzb3VyY2UgaXMgc2VsZWN0ZWQgLT4gcG91ciBpbnRvIGl0IVxuICAgICAgICB0aGlzLnBvdXIodGhpcy5zZWxlY3RlZFZlc3NlbCwgaGl0SWQpO1xuICAgICAgICB0aGlzLnNlbGVjdGVkVmVzc2VsID0gbnVsbDtcbiAgICAgICAgdGhpcy5yZWZyZXNoQWxsVmVzc2VsVmlzdWFscygpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuY2hhcnRPcGVuIHx8ICF0aGlzLmRyYWdTb3VyY2UgfHwgIXBvaW50ZXIuaXNEb3duKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKFxuICAgICAgICB0aGlzLnBvaW50ZXJEb3duUG9zLngsXG4gICAgICAgIHRoaXMucG9pbnRlckRvd25Qb3MueSxcbiAgICAgICAgcG9pbnRlci54LFxuICAgICAgICBwb2ludGVyLnksXG4gICAgICApO1xuICAgICAgaWYgKGRpc3QgPiAxNCkge1xuICAgICAgICB0aGlzLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuaXNEcmFnZ2luZykge1xuICAgICAgICBjb25zdCBob3ZlciA9IHRoaXMuZmluZFZlc3NlbEF0KHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgICAgdGhpcy5kcmFnSG92ZXJUYXJnZXQgPSBob3ZlciAmJiBob3ZlciAhPT0gdGhpcy5kcmFnU291cmNlICYmIGhvdmVyICE9PSAna2V0dGxlJyA/IGhvdmVyIDogbnVsbDtcbiAgICAgICAgdGhpcy5kcmF3RHJhZ0FyYyhwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVydXAnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMuZHJhZ0FyY0dmeC5jbGVhcigpO1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5jaGFydE9wZW4gfHwgdGhpcy5wYXVzZWQpIHtcbiAgICAgICAgdGhpcy5kcmFnU291cmNlID0gbnVsbDtcbiAgICAgICAgdGhpcy5pc0RyYWdnaW5nID0gZmFsc2U7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgaWYgKHRoaXMuZHJhZ1NvdXJjZSkge1xuICAgICAgICBjb25zdCBzcmMgPSB0aGlzLmRyYWdTb3VyY2U7XG4gICAgICAgIGNvbnN0IHdhc0RyYWdnaW5nID0gdGhpcy5pc0RyYWdnaW5nO1xuICAgICAgICB0aGlzLmRyYWdTb3VyY2UgPSBudWxsO1xuICAgICAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5kcmFnSG92ZXJUYXJnZXQgPSBudWxsO1xuXG4gICAgICAgIGlmICh3YXNEcmFnZ2luZykge1xuICAgICAgICAgIGNvbnN0IGRyb3BUYXJnZXQgPSB0aGlzLmZpbmRWZXNzZWxBdChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICAgICAgaWYgKGRyb3BUYXJnZXQgJiYgZHJvcFRhcmdldCAhPT0gc3JjKSB7XG4gICAgICAgICAgICB0aGlzLnBvdXIoc3JjLCBkcm9wVGFyZ2V0KTtcbiAgICAgICAgICAgIHRoaXMuc2VsZWN0ZWRWZXNzZWwgPSBudWxsO1xuICAgICAgICAgIH1cbiAgICAgICAgICB0aGlzLnJlZnJlc2hBbGxWZXNzZWxWaXN1YWxzKCk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gT3RoZXJ3aXNlIGl0IHdhcyBhIGNyaXNwIHRhcC9jbGljayBvbiBgc3JjYFxuICAgICAgICBpZiAodGhpcy5zZWxlY3RlZFZlc3NlbCAmJiB0aGlzLnNlbGVjdGVkVmVzc2VsICE9PSBzcmMpIHtcbiAgICAgICAgICB0aGlzLnBvdXIodGhpcy5zZWxlY3RlZFZlc3NlbCwgc3JjKTtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkVmVzc2VsID0gbnVsbDtcbiAgICAgICAgfSBlbHNlIGlmICh0aGlzLnNlbGVjdGVkVmVzc2VsID09PSBzcmMpIHtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkVmVzc2VsID0gbnVsbDtcbiAgICAgICAgICBraXRjaGVuQXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZFZlc3NlbCA9IHNyYztcbiAgICAgICAgICBraXRjaGVuQXVkaW8ucGxheUNsaW5rKCk7XG4gICAgICAgICAgY29uc3QgbiA9IHRoaXMudmVzc2VsTm9kZXMuZ2V0KHNyYykhO1xuICAgICAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgICAgICB0YXJnZXRzOiBuLmNvbnRhaW5lcixcbiAgICAgICAgICAgIHk6IG4uYmFzZVkgLSAxMCxcbiAgICAgICAgICAgIGR1cmF0aW9uOiAxMzAsXG4gICAgICAgICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLnJlZnJlc2hBbGxWZXNzZWxWaXN1YWxzKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bicsIChldjogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHtcbiAgICAgICAgaWYgKChldi5jb2RlID09PSAnU3BhY2UnIHx8IGV2LmNvZGUgPT09ICdFbnRlcicpICYmIHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgICAgdGhpcy5zdGFydEdhbWUoKTtcbiAgICAgICAgfVxuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoZXYuY29kZSA9PT0gJ0tleUMnKSB7XG4gICAgICAgIHRoaXMudG9nZ2xlQ2hhcnQoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGV2LmNvZGUgPT09ICdLZXlNJykge1xuICAgICAgICB0aGlzLnRvZ2dsZU11dGUoKTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMuY2hhcnRPcGVuKSB7XG4gICAgICAgIGlmIChldi5jb2RlID09PSAnRXNjYXBlJykgdGhpcy50b2dnbGVDaGFydChmYWxzZSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChldi5jb2RlID09PSAnU3BhY2UnIHx8IGV2LmNvZGUgPT09ICdFbnRlcicpIHtcbiAgICAgICAgdGhpcy5zZXJ2ZU9yZGVyKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChldi5jb2RlID09PSAnS2V5RScgJiYgdGhpcy5zZWxlY3RlZFZlc3NlbCAmJiB0aGlzLnNlbGVjdGVkVmVzc2VsICE9PSAna2V0dGxlJykge1xuICAgICAgICB0aGlzLmVtcHR5VmVzc2VsKHRoaXMuc2VsZWN0ZWRWZXNzZWwpO1xuICAgICAgICB0aGlzLnNlbGVjdGVkVmVzc2VsID0gbnVsbDtcbiAgICAgICAgdGhpcy5yZWZyZXNoQWxsVmVzc2VsVmlzdWFscygpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBrZXlNYXA6IFJlY29yZDxzdHJpbmcsIFZlc3NlbElkPiA9IHtcbiAgICAgICAgRGlnaXQxOiAna2V0dGxlJyxcbiAgICAgICAgRGlnaXQyOiAnZ2FsbG9uJyxcbiAgICAgICAgRGlnaXQzOiAncXVhcnQnLFxuICAgICAgICBEaWdpdDQ6ICdwaW50JyxcbiAgICAgICAgRGlnaXQ1OiAnY3VwJyxcbiAgICAgICAgRGlnaXQ2OiAnY2F1bGRyb24nLFxuICAgICAgfTtcbiAgICAgIGNvbnN0IG1hcHBlZCA9IGtleU1hcFtldi5jb2RlXTtcbiAgICAgIGlmIChtYXBwZWQpIHtcbiAgICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRWZXNzZWwgJiYgdGhpcy5zZWxlY3RlZFZlc3NlbCAhPT0gbWFwcGVkKSB7XG4gICAgICAgICAgdGhpcy5wb3VyKHRoaXMuc2VsZWN0ZWRWZXNzZWwsIG1hcHBlZCk7XG4gICAgICAgICAgdGhpcy5zZWxlY3RlZFZlc3NlbCA9IG51bGw7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY29uc3QgbiA9IHRoaXMudmVzc2VsTm9kZXMuZ2V0KG1hcHBlZCkhO1xuICAgICAgICAgIGlmIChuLmNvbmZpZy5pc1NvdXJjZSB8fCBuLnN0YXRlLmN1cHMgPiAwKSB7XG4gICAgICAgICAgICB0aGlzLnNlbGVjdGVkVmVzc2VsID0gdGhpcy5zZWxlY3RlZFZlc3NlbCA9PT0gbWFwcGVkID8gbnVsbCA6IG1hcHBlZDtcbiAgICAgICAgICAgIGtpdGNoZW5BdWRpby5wbGF5Q2xpbmsoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5yZWZyZXNoQWxsVmVzc2VsVmlzdWFscygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRG9tT3ZlcmxheXMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZG9tQm91bmQpIHJldHVybjtcbiAgICB0aGlzLmRvbUJvdW5kID0gdHJ1ZTtcblxuICAgIGNvbnN0IHN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpO1xuICAgIHN0YXJ0QnRuPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc3RhcnRHYW1lKCk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBjbG9zZUNoYXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jbG9zZS1jaGFydCcpO1xuICAgIGNsb3NlQ2hhcnRCdG4/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy50b2dnbGVDaGFydChmYWxzZSk7XG4gICAgfSk7XG5cbiAgICBjb25zdCBjaGFydE92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2hhcnQtb3ZlcmxheScpO1xuICAgIGNoYXJ0T3ZlcmxheT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKGUudGFyZ2V0ID09PSBjaGFydE92ZXJsYXkpIHtcbiAgICAgICAgdGhpcy50b2dnbGVDaGFydChmYWxzZSk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBjb25zdCByZXN0YXJ0QnRuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0Jyk7XG4gICAgcmVzdGFydEJ0bj8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93T3ZlcmxheSh3aGljaDogJ25vbmUnIHwgJ3RpdGxlJyB8ICdjaGFydCcgfCAnZ2FtZW92ZXInKTogdm9pZCB7XG4gICAgY29uc3QgdGl0bGVFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5Jyk7XG4gICAgY29uc3QgY2hhcnRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGFydC1vdmVybGF5Jyk7XG4gICAgY29uc3QgZ29FbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1vdmVybGF5Jyk7XG4gICAgdGl0bGVFbD8uY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgd2hpY2ggIT09ICd0aXRsZScpO1xuICAgIGNoYXJ0RWw/LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHdoaWNoICE9PSAnY2hhcnQnKTtcbiAgICBnb0VsPy5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCB3aGljaCAhPT0gJ2dhbWVvdmVyJyk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRpdGxlQmVzdFNjb3JlKCk6IHZvaWQge1xuICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLWJlc3Qtc2NvcmUnKTtcbiAgICBpZiAoIWVsKSByZXR1cm47XG4gICAgZWwudGV4dENvbnRlbnQgPVxuICAgICAgdGhpcy5yZWNvcmRzLmhpZ2hTY29yZSA+IDBcbiAgICAgICAgPyBgQmVzdCBCYW5xdWV0IFNjb3JlOiAke3RoaXMucmVjb3Jkcy5oaWdoU2NvcmV9ICBcdTIwMjIgIEJlc3QgU3RyZWFrOiAke3RoaXMucmVjb3Jkcy5iZXN0U3RyZWFrfWBcbiAgICAgICAgOiAnJztcbiAgfVxuXG4gIHByaXZhdGUgc2V0SHVkVmlzaWJsZSh2aXNpYmxlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5odWRDb250YWluZXIuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICB0aGlzLmNoZWZDb250YWluZXIuc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAga2l0Y2hlbkF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAga2l0Y2hlbkF1ZGlvLnBsYXlDbGljaygpO1xuXG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmNoYXJ0T3BlbiA9IGZhbHNlO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLm9yZGVyTnVtYmVyID0gMTtcbiAgICB0aGlzLm9yZGVyc0NvbXBsZXRlZCA9IDA7XG4gICAgdGhpcy5zZWxlY3RlZFZlc3NlbCA9IG51bGw7XG4gICAgdGhpcy5kcmFnU291cmNlID0gbnVsbDtcbiAgICB0aGlzLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmFjdGl2ZVN0cmVhbXMgPSBbXTtcblxuICAgIHRoaXMucmVzZXRBbGxWZXNzZWxzKCk7XG4gICAgdGhpcy5sb2FkT3JkZXIoMSk7XG4gICAgdGhpcy5zZXRDaGVmTW9vZChcbiAgICAgICd3YXRjaGZ1bCcsXG4gICAgICAnTmV3IGJhbnF1ZXQgb3JkZXIhIEZpbGwgYSB2ZXNzZWwgZnJvbSB0aGUgS2V0dGxlLCB0aGVuIHBvdXIgaW50byB0aGUgQ2F1bGRyb24uJyxcbiAgICAgIDQuNSxcbiAgICApO1xuXG4gICAgdGhpcy5zaG93T3ZlcmxheSgnbm9uZScpO1xuICAgIHRoaXMuc2V0SHVkVmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnJlZnJlc2hIdWRUZXh0KCk7XG4gICAgdGhpcy5yZWZyZXNoQWxsVmVzc2VsVmlzdWFscygpO1xuICB9XG5cbiAgcHJpdmF0ZSByZXNldEFsbFZlc3NlbHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMudmVzc2VsTm9kZXMudmFsdWVzKCkpIHtcbiAgICAgIG5vZGUuc3RhdGUuY3VwcyA9IG5vZGUuY29uZmlnLmlzU291cmNlID8gbm9kZS5jb25maWcuY2FwYWNpdHlDdXBzIDogMDtcbiAgICAgIG5vZGUuc3RhdGUuZGlzcGxheUN1cHMgPSBub2RlLnN0YXRlLmN1cHM7XG4gICAgICBub2RlLnN0YXRlLmdsb3dBbHBoYSA9IDA7XG4gICAgICBub2RlLmNvbnRhaW5lci55ID0gbm9kZS5iYXNlWTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxvYWRPcmRlcihudW06IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMub3JkZXJOdW1iZXIgPSBudW07XG4gICAgdGhpcy5jdXJyZW50UmVjaXBlID0gZ2VuZXJhdGVSZWNpcGUobnVtKTtcbiAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSBPUkRFUl9USU1FX0JZX1RJRVJbdGhpcy5jdXJyZW50UmVjaXBlLnRpZXJdID8/IDUwO1xuICAgIC8vIENsZWFyIGNhdWxkcm9uIGZvciBuZXcgb3JkZXIgKGtlZXAgbWVhc3VyaW5nIHZlc3NlbHMgY2xlYXJlZCB0b28gc28gZWFjaCByZWNpcGUgc3RhcnRzIGNyaXNwKVxuICAgIHRoaXMucmVzZXRBbGxWZXNzZWxzKCk7XG4gICAgdGhpcy5yZWZyZXNoSHVkVGV4dCgpO1xuICAgIHRoaXMucmVmcmVzaEFsbFZlc3NlbFZpc3VhbHMoKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVDaGFydChvcGVuPzogYm9vbGVhbik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAga2l0Y2hlbkF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuY2hhcnRPcGVuID0gb3BlbiAhPT0gdW5kZWZpbmVkID8gb3BlbiA6ICF0aGlzLmNoYXJ0T3BlbjtcbiAgICB0aGlzLnNob3dPdmVybGF5KHRoaXMuY2hhcnRPcGVuID8gJ2NoYXJ0JyA6ICdub25lJyk7XG4gIH1cblxuICBwcml2YXRlIHRvZ2dsZU11dGUoKTogdm9pZCB7XG4gICAga2l0Y2hlbkF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB0aGlzLm11dGVCdG5UZXh0LnNldFRleHQoa2l0Y2hlbkF1ZGlvLmlzTXV0ZWQoKSA/ICdNdXRlZCcgOiAnU291bmQnKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJ5SGFuZGxlSHVkQ2xpY2soeDogbnVtYmVyLCB5OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5pc1BvaW50SW5Cb3goeCwgeSwgdGhpcy5jaGFydEJ0bi54LCB0aGlzLmNoYXJ0QnRuLnksIDgyLCA0NCkpIHtcbiAgICAgIHRoaXMudG9nZ2xlQ2hhcnQoKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cbiAgICBpZiAodGhpcy5pc1BvaW50SW5Cb3goeCwgeSwgdGhpcy5tdXRlQnRuLngsIHRoaXMubXV0ZUJ0bi55LCA4MiwgNDQpKSB7XG4gICAgICB0aGlzLnRvZ2dsZU11dGUoKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cbiAgICBpZiAodGhpcy5pc1BvaW50SW5Cb3goeCwgeSwgdGhpcy5zZXJ2ZUJ0bi54LCB0aGlzLnNlcnZlQnRuLnksIDEzNCwgNTIpKSB7XG4gICAgICB0aGlzLnNlcnZlT3JkZXIoKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cbiAgICAvLyBDaGVjayB2ZXNzZWwgUXVpY2stRW1wdHkgYnV0dG9uc1xuICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLnZlc3NlbE5vZGVzLnZhbHVlcygpKSB7XG4gICAgICBpZiAoIW5vZGUuZW1wdHlCdG4udmlzaWJsZSkgY29udGludWU7XG4gICAgICBjb25zdCB3b3JsZFggPSBub2RlLmNvbnRhaW5lci54ICsgbm9kZS5lbXB0eUJ0bi54O1xuICAgICAgY29uc3Qgd29ybGRZID0gbm9kZS5jb250YWluZXIueSArIG5vZGUuZW1wdHlCdG4ueTtcbiAgICAgIGlmICh0aGlzLmlzUG9pbnRJbkJveCh4LCB5LCB3b3JsZFgsIHdvcmxkWSwgNzIsIDM0KSkge1xuICAgICAgICB0aGlzLmVtcHR5VmVzc2VsKG5vZGUuY29uZmlnLmlkKTtcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgaXNQb2ludEluQm94KHB4OiBudW1iZXIsIHB5OiBudW1iZXIsIGN4OiBudW1iZXIsIGN5OiBudW1iZXIsIHc6IG51bWJlciwgaDogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHB4ID49IGN4IC0gdyAvIDIgJiYgcHggPD0gY3ggKyB3IC8gMiAmJiBweSA+PSBjeSAtIGggLyAyICYmIHB5IDw9IGN5ICsgaCAvIDI7XG4gIH1cblxuICBwcml2YXRlIGZpbmRWZXNzZWxBdCh4OiBudW1iZXIsIHk6IG51bWJlcik6IFZlc3NlbElkIHwgbnVsbCB7XG4gICAgbGV0IGJlc3Q6IFZlc3NlbElkIHwgbnVsbCA9IG51bGw7XG4gICAgbGV0IGJlc3REaXN0ID0gSW5maW5pdHk7XG4gICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMudmVzc2VsTm9kZXMudmFsdWVzKCkpIHtcbiAgICAgIGNvbnN0IHNwcml0ZUNlbnRlclkgPSBub2RlLmJhc2VZIC0gKG5vZGUuc3ByaXRlLmRpc3BsYXlIZWlnaHQgKiAwLjQyKTtcbiAgICAgIGNvbnN0IGR4ID0geCAtIG5vZGUuYmFzZVg7XG4gICAgICBjb25zdCBkeSA9IHkgLSBzcHJpdGVDZW50ZXJZO1xuICAgICAgY29uc3QgcnggPSBNYXRoLm1heChub2RlLmhpdFJhZGl1cywgbm9kZS5zcHJpdGUuZGlzcGxheVdpZHRoICogMC40OCk7XG4gICAgICBjb25zdCByeSA9IE1hdGgubWF4KG5vZGUuaGl0UmFkaXVzLCBub2RlLnNwcml0ZS5kaXNwbGF5SGVpZ2h0ICogMC41Nik7XG4gICAgICBjb25zdCBub3JtID0gKGR4ICogZHgpIC8gKHJ4ICogcngpICsgKGR5ICogZHkpIC8gKHJ5ICogcnkpO1xuICAgICAgaWYgKG5vcm0gPD0gMS4wICYmIG5vcm0gPCBiZXN0RGlzdCkge1xuICAgICAgICBiZXN0RGlzdCA9IG5vcm07XG4gICAgICAgIGJlc3QgPSBub2RlLmNvbmZpZy5pZDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBwdWJsaWMgcG91cihmcm9tSWQ6IFZlc3NlbElkLCB0b0lkOiBWZXNzZWxJZCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IGZyb21JZCA9PT0gdG9JZCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGZyb20gPSB0aGlzLnZlc3NlbE5vZGVzLmdldChmcm9tSWQpO1xuICAgIGNvbnN0IHRvID0gdGhpcy52ZXNzZWxOb2Rlcy5nZXQodG9JZCk7XG4gICAgaWYgKCFmcm9tIHx8ICF0bykgcmV0dXJuIGZhbHNlO1xuXG4gICAgLy8gQ2Fubm90IHBvdXIgYmFjayBpbnRvIGluZmluaXRlIGJyb3RoIGtldHRsZVxuICAgIGlmICh0by5jb25maWcuaXNTb3VyY2UpIHtcbiAgICAgIGtpdGNoZW5BdWRpby5wbGF5Q2xpbmsoKTtcbiAgICAgIHRoaXMuc2V0Q2hlZk1vb2QoJ3dhdGNoZnVsJywgJ0tlZXAgdGhlIHN0b2NrIGtldHRsZSBwdXJlISBVc2UgdGhlIEVtcHR5IGJ1dHRvbiB0byBkcmFpbiBhIHZlc3NlbC4nLCAzKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICAvLyBFbmNvdXJhZ2UgbWVhc3VyaW5nIGZpcnN0IHJhdGhlciB0aGFuIHBvdXJpbmcga2V0dGxlIHN0cmFpZ2h0IGludG8gY2F1bGRyb25cbiAgICBpZiAoZnJvbS5jb25maWcuaXNTb3VyY2UgJiYgdG8uY29uZmlnLmlzVGFyZ2V0KSB7XG4gICAgICBraXRjaGVuQXVkaW8ucGxheUNsaW5rKCk7XG4gICAgICB0aGlzLnNldENoZWZNb29kKFxuICAgICAgICAnd2F0Y2hmdWwnLFxuICAgICAgICAnTWVhc3VyZSB3aXRoIHRoZSBKdWcsIFBpdGNoZXIsIE11Zywgb3IgTGFkbGUgYmVmb3JlIHBvdXJpbmcgaW50byB0aGUgUm95YWwgQ2F1bGRyb24hJyxcbiAgICAgICAgMy41LFxuICAgICAgKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBpZiAoIWZyb20uY29uZmlnLmlzU291cmNlICYmIGZyb20uc3RhdGUuY3VwcyA8PSAwKSB7XG4gICAgICBraXRjaGVuQXVkaW8ucGxheUNsaW5rKCk7XG4gICAgICB0aGlzLnNldENoZWZNb29kKCd3YXRjaGZ1bCcsIGBUaGUgJHtmcm9tLmNvbmZpZy5sYWJlbH0gaXMgZW1wdHkhIEZpbGwgaXQgZnJvbSB0aGUgQnJvdGggS2V0dGxlIGZpcnN0LmAsIDMpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIC8vIERldGVybWluZSBwb3VyIGFtb3VudCAmIG92ZXJmaWxsIGNvbmRpdGlvblxuICAgIGlmICh0by5jb25maWcuaXNUYXJnZXQpIHtcbiAgICAgIC8vIFBvdXJpbmcgaW50byBSb3lhbCBDYXVsZHJvblxuICAgICAgY29uc3QgcG91ckFtb3VudCA9IGZyb20uc3RhdGUuY3VwcztcbiAgICAgIGNvbnN0IHByb2plY3RlZCA9IHRvLnN0YXRlLmN1cHMgKyBwb3VyQW1vdW50O1xuICAgICAgaWYgKHByb2plY3RlZCA+IHRoaXMuY3VycmVudFJlY2lwZS50YXJnZXRDdXBzKSB7XG4gICAgICAgIC8vIE9WRVJGSUxMIFNQTEFTSCBPTiBIRUFSVEghXG4gICAgICAgIHRoaXMudHJpZ2dlck92ZXJmaWxsU3BsYXNoKFxuICAgICAgICAgIGZyb20sXG4gICAgICAgICAgdG8sXG4gICAgICAgICAgYE9WRVJGSUxMISAke3RvLnN0YXRlLmN1cHN9IGMgKyAke3BvdXJBbW91bnR9IGMgPSAke3Byb2plY3RlZH0gYyAobmVlZGVkICR7dGhpcy5jdXJyZW50UmVjaXBlLnRhcmdldEN1cHN9IGMpIWAsXG4gICAgICAgICk7XG4gICAgICAgIHJldHVybiBmYWxzZTtcbiAgICAgIH1cblxuICAgICAgZnJvbS5zdGF0ZS5jdXBzID0gMDtcbiAgICAgIHRvLnN0YXRlLmN1cHMgPSBwcm9qZWN0ZWQ7XG4gICAgICB0aGlzLmFuaW1hdGVQb3VyKGZyb20sIHRvLCBwb3VyQW1vdW50KTtcblxuICAgICAgaWYgKHRvLnN0YXRlLmN1cHMgPT09IHRoaXMuY3VycmVudFJlY2lwZS50YXJnZXRDdXBzKSB7XG4gICAgICAgIHRvLnN0YXRlLmdsb3dBbHBoYSA9IDE7XG4gICAgICAgIGtpdGNoZW5BdWRpby5wbGF5Q2hpbWUoKTtcbiAgICAgICAgdGhpcy5lbWl0U3BhcmtsZXModG8uYmFzZVgsIHRvLmJhc2VZIC0gdG8uc3ByaXRlLmRpc3BsYXlIZWlnaHQgKiAwLjQ1LCAxNik7XG4gICAgICAgIHRoaXMuc2hvd1RvYXN0KCdFeGFjdCBWb2x1bWUhIENsaWNrIFNFUlZFIScsICcjZmZlNzdhJyk7XG4gICAgICAgIHRoaXMuc2V0Q2hlZk1vb2QoJ2hhcHB5JywgJ01hZ25pZmljZW50ISBUaGUgZXRjaGluZ3MgZ2xvd1x1MjAxNGNsaWNrIFNFUlZFIGZvciB0aGUgUm95YWwgVGFzdGVyIScsIDQpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5jaGVja01pbGVzdG9uZUdsb3codG8pO1xuICAgICAgfVxuICAgICAgdGhpcy5yZWZyZXNoSHVkVGV4dCgpO1xuICAgICAgdGhpcy5yZWZyZXNoQWxsVmVzc2VsVmlzdWFscygpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgLy8gUG91cmluZyBpbnRvIGEgbWVhc3VyaW5nIHZlc3NlbCAoZ2FsbG9uIC8gcXVhcnQgLyBwaW50IC8gY3VwKVxuICAgIGNvbnN0IHNwYWNlID0gdG8uc3RhdGUuY2FwYWNpdHlDdXBzIC0gdG8uc3RhdGUuY3VwcztcbiAgICBpZiAoc3BhY2UgPD0gMCkge1xuICAgICAgdGhpcy50cmlnZ2VyT3ZlcmZpbGxTcGxhc2goXG4gICAgICAgIGZyb20sXG4gICAgICAgIHRvLFxuICAgICAgICBgT1ZFUkZJTEwhIFRoZSAke3RvLmNvbmZpZy5sYWJlbH0gaXMgYWxyZWFkeSBmdWxsICgke3RvLnN0YXRlLmNhcGFjaXR5Q3Vwc30gYykhIFNvdXAgc3BsYXNoZWQgb24gdGhlIGhlYXJ0aCFgLFxuICAgICAgKTtcbiAgICAgIHJldHVybiBmYWxzZTtcbiAgICB9XG5cbiAgICBjb25zdCBhbW91bnQgPSBmcm9tLmNvbmZpZy5pc1NvdXJjZSA/IHNwYWNlIDogTWF0aC5taW4oZnJvbS5zdGF0ZS5jdXBzLCBzcGFjZSk7XG4gICAgaWYgKCFmcm9tLmNvbmZpZy5pc1NvdXJjZSkge1xuICAgICAgZnJvbS5zdGF0ZS5jdXBzIC09IGFtb3VudDtcbiAgICB9XG4gICAgdG8uc3RhdGUuY3VwcyArPSBhbW91bnQ7XG4gICAgdGhpcy5hbmltYXRlUG91cihmcm9tLCB0bywgYW1vdW50KTtcblxuICAgIHRoaXMuY2hlY2tNaWxlc3RvbmVHbG93KHRvKTtcbiAgICBpZiAoIWZyb20uY29uZmlnLmlzU291cmNlICYmIGZyb20uc3RhdGUuY3VwcyA+IDApIHtcbiAgICAgIHRoaXMuY2hlY2tNaWxlc3RvbmVHbG93KGZyb20pO1xuICAgIH1cbiAgICB0aGlzLnJlZnJlc2hIdWRUZXh0KCk7XG4gICAgdGhpcy5yZWZyZXNoQWxsVmVzc2VsVmlzdWFscygpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBjaGVja01pbGVzdG9uZUdsb3cobm9kZTogVmVzc2VsTm9kZSk6IHZvaWQge1xuICAgIGNvbnN0IGhpdEV0Y2hpbmcgPSBub2RlLmNvbmZpZy5ldGNoaW5ncy5zb21lKChlKSA9PiBlLmN1cHMgPT09IG5vZGUuc3RhdGUuY3Vwcyk7XG4gICAgaWYgKGhpdEV0Y2hpbmcgJiYgbm9kZS5zdGF0ZS5jdXBzID4gMCkge1xuICAgICAgbm9kZS5zdGF0ZS5nbG93QWxwaGEgPSAxO1xuICAgICAga2l0Y2hlbkF1ZGlvLnBsYXlDaGltZSgpO1xuICAgICAgdGhpcy5lbWl0U3BhcmtsZXMobm9kZS5iYXNlWCwgbm9kZS5iYXNlWSAtIG5vZGUuc3ByaXRlLmRpc3BsYXlIZWlnaHQgKiAwLjQ1LCA4KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJPdmVyZmlsbFNwbGFzaChmcm9tOiBWZXNzZWxOb2RlLCB0bzogVmVzc2VsTm9kZSwgcmVhc29uOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBraXRjaGVuQXVkaW8ucGxheVNpenpsZSgpO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSBNYXRoLm1heCgwLCB0aGlzLnRpbWVSZW1haW5pbmcgLSAxMCk7XG5cbiAgICAvLyBWaXN1YWwgc3BsYXNoIHN0cmVhbSB0b3dhcmQgdGhlIGhlYXJ0aCBmaXJlICsgc2l6emxlIHN0ZWFtXG4gICAgdGhpcy5hY3RpdmVTdHJlYW1zLnB1c2goe1xuICAgICAgZnJvbVg6IHRvLmJhc2VYLFxuICAgICAgZnJvbVk6IHRvLmJhc2VZIC0gdG8uc3ByaXRlLmRpc3BsYXlIZWlnaHQgKiAwLjYsXG4gICAgICB0b1g6IHRoaXMuaGVhcnRoRmlyZVJlY3QueCxcbiAgICAgIHRvWTogdGhpcy5oZWFydGhGaXJlUmVjdC55LFxuICAgICAgZWxhcHNlZDogMCxcbiAgICAgIGR1cmF0aW9uOiAwLjQyLFxuICAgICAgY29sb3I6IDB4ZmY5ZjJlLFxuICAgIH0pO1xuXG4gICAgdGhpcy5idXJzdEVtaXR0ZXIuc2V0UG9zaXRpb24odG8uYmFzZVgsIHRvLmJhc2VZIC0gdG8uc3ByaXRlLmRpc3BsYXlIZWlnaHQgKiAwLjYpO1xuICAgIHRoaXMuYnVyc3RFbWl0dGVyLmV4cGxvZGUoMjApO1xuICAgIHRoaXMuc3RlYW1FbWl0dGVyLmVtaXRQYXJ0aWNsZUF0KHRoaXMuaGVhcnRoRmlyZVJlY3QueCwgdGhpcy5oZWFydGhGaXJlUmVjdC55LCAxMik7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjIwLCAwLjAwOCk7XG5cbiAgICAvLyBUaWx0IHNvdXJjZSBzbGlnaHRseSBiYWNrXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGZyb20uc3ByaXRlLFxuICAgICAgYW5nbGU6IHsgZnJvbTogLTEyLCB0bzogMCB9LFxuICAgICAgZHVyYXRpb246IDI0MCxcbiAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy5zaG93VG9hc3QoJ1NJWlpMRSEgLTEwcyBIZWFydGggU3BpbGwhJywgJyNmZjc3NTUnKTtcbiAgICB0aGlzLnNldENoZWZNb29kKCdhbmdyeScsIHJlYXNvbiwgNC41KTtcbiAgICB0aGlzLnJlZnJlc2hIdWRUZXh0KCk7XG5cbiAgICBpZiAodGhpcy50aW1lUmVtYWluaW5nIDw9IDApIHtcbiAgICAgIHRoaXMuaGFuZGxlT3JkZXJUaW1lb3V0KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGVtcHR5VmVzc2VsKGlkOiBWZXNzZWxJZCk6IHZvaWQge1xuICAgIGNvbnN0IG5vZGUgPSB0aGlzLnZlc3NlbE5vZGVzLmdldChpZCk7XG4gICAgaWYgKCFub2RlIHx8IG5vZGUuY29uZmlnLmlzU291cmNlIHx8IG5vZGUuc3RhdGUuY3VwcyA8PSAwKSByZXR1cm47XG4gICAga2l0Y2hlbkF1ZGlvLnBsYXlFbXB0eSgpO1xuICAgIG5vZGUuc3RhdGUuY3VwcyA9IDA7XG4gICAgbm9kZS5zdGF0ZS5nbG93QWxwaGEgPSAwO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBub2RlLnN0YXRlLFxuICAgICAgZGlzcGxheUN1cHM6IDAsXG4gICAgICBkdXJhdGlvbjogMjQwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VPdXQnLFxuICAgIH0pO1xuICAgIHRoaXMuYnVyc3RFbWl0dGVyLnNldFBvc2l0aW9uKG5vZGUuYmFzZVgsIG5vZGUuYmFzZVkgLSBub2RlLnNwcml0ZS5kaXNwbGF5SGVpZ2h0ICogMC40KTtcbiAgICB0aGlzLmJ1cnN0RW1pdHRlci5leHBsb2RlKDgpO1xuICAgIHRoaXMucmVmcmVzaEh1ZFRleHQoKTtcbiAgICB0aGlzLnJlZnJlc2hBbGxWZXNzZWxWaXN1YWxzKCk7XG4gIH1cblxuICBwdWJsaWMgc2VydmVPcmRlcigpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmNoYXJ0T3BlbikgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGNhdWxkcm9uID0gdGhpcy52ZXNzZWxOb2Rlcy5nZXQoJ2NhdWxkcm9uJykhO1xuICAgIGNvbnN0IGN1cnJlbnQgPSBjYXVsZHJvbi5zdGF0ZS5jdXBzO1xuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuY3VycmVudFJlY2lwZS50YXJnZXRDdXBzO1xuXG4gICAgaWYgKGN1cnJlbnQgPT09IHRhcmdldCkge1xuICAgICAgLy8gRVhBQ1QgTUFUQ0ghIFJveWFsIFRhc3RlciBGYW5mYXJlIVxuICAgICAga2l0Y2hlbkF1ZGlvLnBsYXlGYW5mYXJlKCk7XG4gICAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgICAgdGhpcy5vcmRlcnNDb21wbGV0ZWQgKz0gMTtcbiAgICAgIGNvbnN0IHRpbWVCb251cyA9IE1hdGgucm91bmQodGhpcy50aW1lUmVtYWluaW5nICogNCk7XG4gICAgICBjb25zdCBzdHJlYWtCb251cyA9IE1hdGgubWluKHRoaXMuc3RyZWFrIC0gMSwgNSkgKiA1MDtcbiAgICAgIGNvbnN0IGVhcm5lZCA9IDE1MCArIHRpbWVCb251cyArIHN0cmVha0JvbnVzO1xuICAgICAgdGhpcy5zY29yZSArPSBlYXJuZWQ7XG5cbiAgICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5yZWNvcmRzLmhpZ2hTY29yZSB8fCB0aGlzLnN0cmVhayA+IHRoaXMucmVjb3Jkcy5iZXN0U3RyZWFrKSB7XG4gICAgICAgIHRoaXMucmVjb3JkcyA9IHtcbiAgICAgICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMucmVjb3Jkcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgICAgIGJlc3RTdHJlYWs6IE1hdGgubWF4KHRoaXMucmVjb3Jkcy5iZXN0U3RyZWFrLCB0aGlzLnN0cmVhayksXG4gICAgICAgICAgb3JkZXJzQ29tcGxldGVkOiBNYXRoLm1heCh0aGlzLnJlY29yZHMub3JkZXJzQ29tcGxldGVkLCB0aGlzLm9yZGVyc0NvbXBsZXRlZCksXG4gICAgICAgIH07XG4gICAgICAgIHNhdmVSZWNvcmRzKHRoaXMucmVjb3Jkcyk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMuZW1pdFNwYXJrbGVzKGNhdWxkcm9uLmJhc2VYLCBjYXVsZHJvbi5iYXNlWSAtIGNhdWxkcm9uLnNwcml0ZS5kaXNwbGF5SGVpZ2h0ICogMC41LCAyNik7XG4gICAgICB0aGlzLnNob3dUb2FzdChgUm95YWwgQXBwcm92YWwhICske2Vhcm5lZH0gcHRzYCwgJyNmZmU4NzUnKTtcbiAgICAgIHRoaXMuc2V0Q2hlZk1vb2QoXG4gICAgICAgICdoYXBweScsXG4gICAgICAgIGBTcGxlbmRpZCEgRXhhY3RseSAke3RhcmdldH0gYyAoJHtmb3JtYXRDdXBzVmVyYm9zZSh0YXJnZXQpfSkhIFN0cmVhayB4JHt0aGlzLnN0cmVha30hYCxcbiAgICAgICAgMy41LFxuICAgICAgKTtcblxuICAgICAgdGhpcy5sb2FkT3JkZXIodGhpcy5vcmRlck51bWJlciArIDEpO1xuICAgICAgcmV0dXJuIHRydWU7XG4gICAgfVxuXG4gICAgLy8gU0hPUlRFRCBUSEUgQ0FVTERST04gLT4gSGVhZCBDaGVmIHllbGxzICYgc3RhdGlvbiB0aW1lciBwZW5hbHR5L3Jlc2V0IVxuICAgIGtpdGNoZW5BdWRpby5wbGF5R3J1bWJsZSgpO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICBjb25zdCBkaWZmID0gdGFyZ2V0IC0gY3VycmVudDtcbiAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSBNYXRoLm1heCgwLCBNYXRoLm1pbih0aGlzLnRpbWVSZW1haW5pbmcgLSAxMiwgTWF0aC5mbG9vcih0aGlzLnRpbWVSZW1haW5pbmcgKiAwLjcyKSkpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDIwMCwgMC4wMDcpO1xuICAgIHRoaXMuc2hvd1RvYXN0KGBUb28gU2hvcnQgYnkgJHtkaWZmfSBjISAtMTJzYCwgJyNmZjg4NjYnKTtcbiAgICB0aGlzLnNldENoZWZNb29kKFxuICAgICAgJ2FuZ3J5JyxcbiAgICAgIGBTaG9ydGVkIHRoZSBjYXVsZHJvbiEgWW91IGhhdmUgJHtjdXJyZW50fSBjLCBidXQgXCIke3RoaXMuY3VycmVudFJlY2lwZS5leHByZXNzaW9ufVwiIG5lZWRzICR7dGFyZ2V0fSBjICgke2RpZmZ9IGMgbW9yZSkhYCxcbiAgICAgIDUsXG4gICAgKTtcbiAgICB0aGlzLnJlZnJlc2hIdWRUZXh0KCk7XG5cbiAgICBpZiAodGhpcy50aW1lUmVtYWluaW5nIDw9IDApIHtcbiAgICAgIHRoaXMuaGFuZGxlT3JkZXJUaW1lb3V0KCk7XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlT3JkZXJUaW1lb3V0KCk6IHZvaWQge1xuICAgIHRoaXMubGl2ZXMgLT0gMTtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAga2l0Y2hlbkF1ZGlvLnBsYXlHcnVtYmxlKCk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjYwLCAwLjAxKTtcblxuICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCdUaGUgUm95YWwgQmFucXVldCBndWVzdHMgd2FpdGVkIHRvbyBsb25nIGZvciB0aGVpciBzb3VwIScpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuc2hvd1RvYXN0KGBUaW1lIFVwISAke3RoaXMubGl2ZXN9IFJveWFsIFNlYWxzIGxlZnRgLCAnI2ZmNjY0NCcpO1xuICAgIHRoaXMuc2V0Q2hlZk1vb2QoXG4gICAgICAnYW5ncnknLFxuICAgICAgYFN0YXRpb24gdGltZXIgZXhwaXJlZCEgV2UgbG9zdCBhIFJveWFsIFNlYWwuIEZyZXNoIHRpbWVyXHUyMDE0dHJ5IFwiJHt0aGlzLmN1cnJlbnRSZWNpcGUuZXhwcmVzc2lvbn1cIiBhZ2FpbiFgLFxuICAgICAgNC41LFxuICAgICk7XG4gICAgdGhpcy5sb2FkT3JkZXIodGhpcy5vcmRlck51bWJlcik7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJHYW1lT3ZlcihyZWFzb246IHN0cmluZyk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnNlbGVjdGVkVmVzc2VsID0gbnVsbDtcbiAgICB0aGlzLmRyYWdTb3VyY2UgPSBudWxsO1xuICAgIHRoaXMuc2V0SHVkVmlzaWJsZShmYWxzZSk7XG5cbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMucmVjb3Jkcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMucmVjb3Jkcy5oaWdoU2NvcmUgPSB0aGlzLnNjb3JlO1xuICAgICAgc2F2ZVJlY29yZHModGhpcy5yZWNvcmRzKTtcbiAgICB9XG5cbiAgICBjb25zdCByZWFzb25FbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1yZWFzb24nKTtcbiAgICBjb25zdCBzY29yZUVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXNjb3JlJyk7XG4gICAgY29uc3Qgb3JkZXJzRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tb3JkZXJzJyk7XG4gICAgY29uc3QgYmVzdEVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWJlc3QnKTtcbiAgICBpZiAocmVhc29uRWwpIHJlYXNvbkVsLnRleHRDb250ZW50ID0gcmVhc29uO1xuICAgIGlmIChzY29yZUVsKSBzY29yZUVsLnRleHRDb250ZW50ID0gU3RyaW5nKHRoaXMuc2NvcmUpO1xuICAgIGlmIChvcmRlcnNFbCkgb3JkZXJzRWwudGV4dENvbnRlbnQgPSBTdHJpbmcodGhpcy5vcmRlcnNDb21wbGV0ZWQpO1xuICAgIGlmIChiZXN0RWwpIGJlc3RFbC50ZXh0Q29udGVudCA9IFN0cmluZyhNYXRoLm1heCh0aGlzLnJlY29yZHMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSk7XG5cbiAgICB0aGlzLnNob3dPdmVybGF5KCdnYW1lb3ZlcicpO1xuICB9XG5cbiAgcHJpdmF0ZSBhbmltYXRlUG91cihmcm9tOiBWZXNzZWxOb2RlLCB0bzogVmVzc2VsTm9kZSwgX2Ftb3VudDogbnVtYmVyKTogdm9pZCB7XG4gICAga2l0Y2hlbkF1ZGlvLnBsYXlQb3VyKCk7XG5cbiAgICBjb25zdCB0aWx0RGlyID0gdG8uYmFzZVggPj0gZnJvbS5iYXNlWCA/IDE2IDogLTE2O1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBmcm9tLnNwcml0ZSxcbiAgICAgIGFuZ2xlOiB0aWx0RGlyLFxuICAgICAgZHVyYXRpb246IDE1MCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICBlYXNlOiAnU2luZS5lYXNlSW5PdXQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IGZyb20uc3RhdGUsXG4gICAgICBkaXNwbGF5Q3VwczogZnJvbS5zdGF0ZS5jdXBzLFxuICAgICAgZHVyYXRpb246IDMwMCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICB9KTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdG8uc3RhdGUsXG4gICAgICBkaXNwbGF5Q3VwczogdG8uc3RhdGUuY3VwcyxcbiAgICAgIGR1cmF0aW9uOiAzMjAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgfSk7XG5cbiAgICB0aGlzLmFjdGl2ZVN0cmVhbXMucHVzaCh7XG4gICAgICBmcm9tWDogZnJvbS5iYXNlWCArICh0by5iYXNlWCA+PSBmcm9tLmJhc2VYID8gMTggOiAtMTgpLFxuICAgICAgZnJvbVk6IGZyb20uYmFzZVkgLSBmcm9tLnNwcml0ZS5kaXNwbGF5SGVpZ2h0ICogMC43MixcbiAgICAgIHRvWDogdG8uYmFzZVgsXG4gICAgICB0b1k6IHRvLmJhc2VZIC0gdG8uc3ByaXRlLmRpc3BsYXlIZWlnaHQgKiAwLjY4LFxuICAgICAgZWxhcHNlZDogMCxcbiAgICAgIGR1cmF0aW9uOiAwLjMyLFxuICAgICAgY29sb3I6IDB4ZjRiNjMxLFxuICAgIH0pO1xuXG4gICAgdGhpcy5idXJzdEVtaXR0ZXIuc2V0UG9zaXRpb24odG8uYmFzZVgsIHRvLmJhc2VZIC0gdG8uc3ByaXRlLmRpc3BsYXlIZWlnaHQgKiAwLjY1KTtcbiAgICB0aGlzLmJ1cnN0RW1pdHRlci5leHBsb2RlKDgpO1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0U3BhcmtsZXMoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNwYXJrRW1pdHRlci5zZXRQb3NpdGlvbih4LCB5KTtcbiAgICB0aGlzLnNwYXJrRW1pdHRlci5leHBsb2RlKGNvdW50KTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0Q2hlZk1vb2QobW9vZDogQ2hlZk1vb2QsIG1lc3NhZ2U6IHN0cmluZywgZHVyYXRpb24gPSA0KTogdm9pZCB7XG4gICAgdGhpcy5jaGVmTW9vZCA9IG1vb2Q7XG4gICAgdGhpcy5jaGVmTWVzc2FnZSA9IG1lc3NhZ2U7XG4gICAgdGhpcy5jaGVmTW9vZFRpbWVyID0gZHVyYXRpb247XG4gICAgY29uc3QgZnJhbWVNYXA6IFJlY29yZDxDaGVmTW9vZCwgbnVtYmVyPiA9IHsgd2F0Y2hmdWw6IDAsIGhhcHB5OiAxLCBhbmdyeTogMiB9O1xuICAgIHRoaXMuY2hlZlNwcml0ZS5zZXRGcmFtZShmcmFtZU1hcFttb29kXSk7XG4gICAgdGhpcy5zcGVlY2hUZXh0LnNldFRleHQobWVzc2FnZSk7XG5cbiAgICAvLyBQb3AgYW5pbWF0aW9uIG9uIGNoZWYgYnVzdFxuICAgIHRoaXMudHdlZW5zLmtpbGxUd2VlbnNPZih0aGlzLmNoZWZTcHJpdGUpO1xuICAgIGNvbnN0IGJhc2VTY2FsZSA9IHRoaXMuY2hlZlNwcml0ZS5nZXREYXRhKCdiYXNlU2NhbGUnKSA/PyAwLjIyO1xuICAgIHRoaXMuY2hlZlNwcml0ZS5zZXRTY2FsZShiYXNlU2NhbGUgKiAxLjEyKTtcbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogdGhpcy5jaGVmU3ByaXRlLFxuICAgICAgc2NhbGU6IGJhc2VTY2FsZSxcbiAgICAgIGR1cmF0aW9uOiAyMDAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KG1zZzogc3RyaW5nLCBjb2xvcjogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdFRleHQuc2V0VGV4dChtc2cpLnNldENvbG9yKGNvbG9yKS5zZXRBbHBoYSgxKTtcbiAgICB0aGlzLnRvYXN0VGltZXIgPSAyLjE7XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hIdWRUZXh0KCk6IHZvaWQge1xuICAgIHRoaXMuZGlzaE5hbWVUZXh0LnNldFRleHQoYE9yZGVyICMke3RoaXMub3JkZXJOdW1iZXJ9ICBcdTIwMjIgICR7dGhpcy5jdXJyZW50UmVjaXBlLmRpc2hOYW1lfWApO1xuICAgIHRoaXMucmVjaXBlRXhwclRleHQuc2V0VGV4dCh0aGlzLmN1cnJlbnRSZWNpcGUuZXhwcmVzc2lvbik7XG4gICAgY29uc3QgY2F1bGRyb25DdXBzID0gdGhpcy52ZXNzZWxOb2Rlcy5nZXQoJ2NhdWxkcm9uJyk/LnN0YXRlLmN1cHMgPz8gMDtcbiAgICBjb25zdCBleGFjdCA9IGNhdWxkcm9uQ3VwcyA9PT0gdGhpcy5jdXJyZW50UmVjaXBlLnRhcmdldEN1cHM7XG4gICAgdGhpcy5yZWNpcGVTdWJUZXh0LnNldFRleHQoXG4gICAgICBleGFjdFxuICAgICAgICA/IGBDYXVsZHJvbjogJHtjYXVsZHJvbkN1cHN9IGMgIFx1MjYwNSBSRUFEWSBUTyBTRVJWRSFgXG4gICAgICAgIDogYENhdWxkcm9uOiAke2NhdWxkcm9uQ3Vwc30gYyAgXHUyMDIyICBIaW50OiAke3RoaXMuY3VycmVudFJlY2lwZS5oaW50fWAsXG4gICAgKTtcbiAgICB0aGlzLnJlY2lwZVN1YlRleHQuc2V0Q29sb3IoZXhhY3QgPyAnIzFlNmUyNCcgOiAnIzczNDIxYScpO1xuXG4gICAgdGhpcy5zY29yZVRleHQuc2V0VGV4dChgU2NvcmU6ICR7dGhpcy5zY29yZX1gKTtcbiAgICB0aGlzLnN0cmVha1RleHQuc2V0VGV4dChgU3RyZWFrOiAke3RoaXMuc3RyZWFrfXhgKTtcbiAgICB0aGlzLmxpdmVzVGV4dC5zZXRUZXh0KGBTZWFsczogJHsnXHUyNjY2Jy5yZXBlYXQoTWF0aC5tYXgoMCwgdGhpcy5saXZlcykpfWApO1xuICAgIHRoaXMudGltZXJUZXh0LnNldFRleHQoYCR7TWF0aC5jZWlsKHRoaXMudGltZVJlbWFpbmluZyl9c2ApO1xuICAgIHRoaXMudGltZXJUZXh0LnNldENvbG9yKHRoaXMudGltZVJlbWFpbmluZyA8PSAxMiA/ICcjZmY3YzY2JyA6ICcjZmZmMWNjJyk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdEcmFnQXJjKHBvaW50ZXJYOiBudW1iZXIsIHBvaW50ZXJZOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmRyYWdBcmNHZnguY2xlYXIoKTtcbiAgICBpZiAoIXRoaXMuZHJhZ1NvdXJjZSkgcmV0dXJuO1xuICAgIGNvbnN0IGZyb20gPSB0aGlzLnZlc3NlbE5vZGVzLmdldCh0aGlzLmRyYWdTb3VyY2UpITtcbiAgICBjb25zdCBzdGFydFggPSBmcm9tLmJhc2VYO1xuICAgIGNvbnN0IHN0YXJ0WSA9IGZyb20uYmFzZVkgLSBmcm9tLnNwcml0ZS5kaXNwbGF5SGVpZ2h0ICogMC42ODtcblxuICAgIGxldCBlbmRYID0gcG9pbnRlclg7XG4gICAgbGV0IGVuZFkgPSBwb2ludGVyWTtcbiAgICBpZiAodGhpcy5kcmFnSG92ZXJUYXJnZXQpIHtcbiAgICAgIGNvbnN0IHRhcmdldCA9IHRoaXMudmVzc2VsTm9kZXMuZ2V0KHRoaXMuZHJhZ0hvdmVyVGFyZ2V0KSE7XG4gICAgICBlbmRYID0gdGFyZ2V0LmJhc2VYO1xuICAgICAgZW5kWSA9IHRhcmdldC5iYXNlWSAtIHRhcmdldC5zcHJpdGUuZGlzcGxheUhlaWdodCAqIDAuNjU7XG4gICAgfVxuXG4gICAgY29uc3QgbWlkWCA9IChzdGFydFggKyBlbmRYKSAqIDAuNTtcbiAgICBjb25zdCBtaWRZID0gTWF0aC5taW4oc3RhcnRZLCBlbmRZKSAtIDY1O1xuXG4gICAgY29uc3QgY3VydmUgPSBuZXcgUGhhc2VyLkN1cnZlcy5RdWFkcmF0aWNCZXppZXIoXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihzdGFydFgsIHN0YXJ0WSksXG4gICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihtaWRYLCBtaWRZKSxcbiAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKGVuZFgsIGVuZFkpLFxuICAgICk7XG4gICAgY29uc3QgcHRzID0gY3VydmUuZ2V0UG9pbnRzKDE4KTtcbiAgICB0aGlzLmRyYWdBcmNHZngubGluZVN0eWxlKDYsIHRoaXMuZHJhZ0hvdmVyVGFyZ2V0ID8gMHhmZmUwNjYgOiAweGYyYTkzYiwgMC44NSk7XG4gICAgdGhpcy5kcmFnQXJjR2Z4LmJlZ2luUGF0aCgpO1xuICAgIHRoaXMuZHJhZ0FyY0dmeC5tb3ZlVG8ocHRzWzBdLngsIHB0c1swXS55KTtcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8IHB0cy5sZW5ndGg7IGkrKykge1xuICAgICAgdGhpcy5kcmFnQXJjR2Z4LmxpbmVUbyhwdHNbaV0ueCwgcHRzW2ldLnkpO1xuICAgIH1cbiAgICB0aGlzLmRyYWdBcmNHZnguc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gVGFyZ2V0IGRvdFxuICAgIHRoaXMuZHJhZ0FyY0dmeC5maWxsU3R5bGUodGhpcy5kcmFnSG92ZXJUYXJnZXQgPyAweGZmZjViMCA6IDB4ZjJhOTNiLCAwLjk1KTtcbiAgICB0aGlzLmRyYWdBcmNHZnguZmlsbENpcmNsZShlbmRYLCBlbmRZLCB0aGlzLmRyYWdIb3ZlclRhcmdldCA/IDkgOiA2KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVmcmVzaEFsbFZlc3NlbFZpc3VhbHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBub2RlIG9mIHRoaXMudmVzc2VsTm9kZXMudmFsdWVzKCkpIHtcbiAgICAgIGNvbnN0IGlzU2VsZWN0ZWQgPSB0aGlzLnNlbGVjdGVkVmVzc2VsID09PSBub2RlLmNvbmZpZy5pZDtcbiAgICAgIGNvbnN0IGlzRHJhZ1RhcmdldCA9IHRoaXMuZHJhZ0hvdmVyVGFyZ2V0ID09PSBub2RlLmNvbmZpZy5pZDtcblxuICAgICAgLy8gU21vb3RoIHJldHVybiBZIGlmIG5vdCBzZWxlY3RlZFxuICAgICAgaWYgKCFpc1NlbGVjdGVkICYmIE1hdGguYWJzKG5vZGUuY29udGFpbmVyLnkgLSBub2RlLmJhc2VZKSA+IDEpIHtcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBub2RlLmNvbnRhaW5lcixcbiAgICAgICAgICB5OiBub2RlLmJhc2VZLFxuICAgICAgICAgIGR1cmF0aW9uOiAxNDAsXG4gICAgICAgICAgZWFzZTogJ1NpbmUuZWFzZU91dCcsXG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyBTZWxlY3Rpb24gLyBob3ZlciBoYWxvXG4gICAgICBub2RlLmhhbG8uY2xlYXIoKTtcbiAgICAgIGlmIChpc1NlbGVjdGVkIHx8IGlzRHJhZ1RhcmdldCkge1xuICAgICAgICBjb25zdCB3ID0gbm9kZS5zcHJpdGUuZGlzcGxheVdpZHRoICogMC41NjtcbiAgICAgICAgY29uc3QgaCA9IG5vZGUuc3ByaXRlLmRpc3BsYXlIZWlnaHQgKiAwLjUyO1xuICAgICAgICBub2RlLmhhbG8ubGluZVN0eWxlKDQsIGlzRHJhZ1RhcmdldCA/IDB4OWJmZjhhIDogMHhmZmUwNjYsIDAuOTUpO1xuICAgICAgICBub2RlLmhhbG8uZmlsbFN0eWxlKGlzRHJhZ1RhcmdldCA/IDB4OWJmZjhhIDogMHhmZmQyNGMsIDAuMTYpO1xuICAgICAgICBub2RlLmhhbG8uZmlsbEVsbGlwc2UoMCwgLW5vZGUuc3ByaXRlLmRpc3BsYXlIZWlnaHQgKiAwLjQyLCB3ICogMiwgaCAqIDIpO1xuICAgICAgICBub2RlLmhhbG8uc3Ryb2tlRWxsaXBzZSgwLCAtbm9kZS5zcHJpdGUuZGlzcGxheUhlaWdodCAqIDAuNDIsIHcgKiAyLCBoICogMik7XG4gICAgICB9XG5cbiAgICAgIC8vIFZvbHVtZSB0ZXh0ICYgRW1wdHkgYnV0dG9uIHZpc2liaWxpdHlcbiAgICAgIGlmIChub2RlLmNvbmZpZy5pc1NvdXJjZSkge1xuICAgICAgICBub2RlLnZvbHVtZVRleHQuc2V0VGV4dCgnXHUyMjFFIEJyb3RoJyk7XG4gICAgICAgIG5vZGUuZW1wdHlCdG4uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9IGVsc2UgaWYgKG5vZGUuY29uZmlnLmlzVGFyZ2V0KSB7XG4gICAgICAgIGNvbnN0IGV4YWN0ID0gbm9kZS5zdGF0ZS5jdXBzID09PSB0aGlzLmN1cnJlbnRSZWNpcGUudGFyZ2V0Q3VwcztcbiAgICAgICAgbm9kZS52b2x1bWVUZXh0LnNldFRleHQoYCR7bm9kZS5zdGF0ZS5jdXBzfSBjYCk7XG4gICAgICAgIG5vZGUudm9sdW1lVGV4dC5zZXRDb2xvcihleGFjdCA/ICcjOGRmZjdhJyA6ICcjZmZkOTc3Jyk7XG4gICAgICAgIG5vZGUuZW1wdHlCdG4uc2V0VmlzaWJsZShub2RlLnN0YXRlLmN1cHMgPiAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIG5vZGUudm9sdW1lVGV4dC5zZXRUZXh0KGAke25vZGUuc3RhdGUuY3Vwc30gLyAke25vZGUuc3RhdGUuY2FwYWNpdHlDdXBzfSBjYCk7XG4gICAgICAgIG5vZGUudm9sdW1lVGV4dC5zZXRDb2xvcihub2RlLnN0YXRlLmN1cHMgPT09IG5vZGUuc3RhdGUuY2FwYWNpdHlDdXBzID8gJyM5YmZmOGEnIDogJyNmZmQ5NzcnKTtcbiAgICAgICAgbm9kZS5lbXB0eUJ0bi5zZXRWaXNpYmxlKG5vZGUuc3RhdGUuY3VwcyA+IDApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd1Zlc3NlbExpcXVpZEFuZEV0Y2hpbmdzKG5vZGU6IFZlc3NlbE5vZGUpOiB2b2lkIHtcbiAgICBjb25zdCB7IGNvbmZpZywgc3RhdGUsIHNwcml0ZSwgbGlxdWlkR2Z4LCBldGNoaW5nR2Z4LCBldGNoaW5nTGFiZWxzIH0gPSBub2RlO1xuICAgIGxpcXVpZEdmeC5jbGVhcigpO1xuICAgIGV0Y2hpbmdHZnguY2xlYXIoKTtcblxuICAgIGlmIChjb25maWcuaXNTb3VyY2UpIHJldHVybjtcblxuICAgIGNvbnN0IGR3ID0gc3ByaXRlLmRpc3BsYXlXaWR0aDtcbiAgICBjb25zdCBkaCA9IHNwcml0ZS5kaXNwbGF5SGVpZ2h0O1xuICAgIGNvbnN0IGxlZnQgPSAtZHcgKiAwLjU7XG4gICAgY29uc3QgdG9wID0gLWRoICogMC45MjtcblxuICAgIGNvbnN0IHJ4ID0gbGVmdCArIGNvbmZpZy5saXF1aWRSZWN0LnggKiBkdztcbiAgICBjb25zdCByeSA9IHRvcCArIGNvbmZpZy5saXF1aWRSZWN0LnkgKiBkaDtcbiAgICBjb25zdCBydyA9IGNvbmZpZy5saXF1aWRSZWN0LncgKiBkdztcbiAgICBjb25zdCByaCA9IGNvbmZpZy5saXF1aWRSZWN0LmggKiBkaDtcblxuICAgIC8vIEZvciBSb3lhbCBDYXVsZHJvbiwgZHJhdyBkYXJrIHJlY2Vzc2VkIGdsYXNzIGJhY2tpbmcgc28gbG93L2VtcHR5IGxpcXVpZCBpcyBzdXBlciBjbGVhclxuICAgIGlmIChjb25maWcuaXNUYXJnZXQpIHtcbiAgICAgIGxpcXVpZEdmeC5maWxsU3R5bGUoMHgxZjExMDgsIDAuODQpO1xuICAgICAgbGlxdWlkR2Z4LmZpbGxSb3VuZGVkUmVjdChyeCwgcnksIHJ3LCByaCwgOCk7XG4gICAgfVxuXG4gICAgY29uc3QgbWF4Q2FwID0gY29uZmlnLmlzVGFyZ2V0XG4gICAgICA/IE1hdGgubWF4KDE2LCBNYXRoLmNlaWwoKHRoaXMuY3VycmVudFJlY2lwZS50YXJnZXRDdXBzICsgNCkgLyA0KSAqIDQpXG4gICAgICA6IHN0YXRlLmNhcGFjaXR5Q3VwcztcblxuICAgIGNvbnN0IGZpbGxSYXRpbyA9IFBoYXNlci5NYXRoLkNsYW1wKHN0YXRlLmRpc3BsYXlDdXBzIC8gbWF4Q2FwLCAwLCAxKTtcbiAgICBpZiAoZmlsbFJhdGlvID4gMC4wMDUpIHtcbiAgICAgIGNvbnN0IGZpbGxIID0gTWF0aC5tYXgoNCwgcmggKiBmaWxsUmF0aW8pO1xuICAgICAgY29uc3QgZmlsbFkgPSByeSArIHJoIC0gZmlsbEg7XG5cbiAgICAgIC8vIFJpY2ggZ29sZGVuLWFtYmVyIGJyb3RoIGJvZHlcbiAgICAgIGxpcXVpZEdmeC5maWxsU3R5bGUoMHhkOTgyMTYsIDAuODgpO1xuICAgICAgbGlxdWlkR2Z4LmZpbGxSb3VuZGVkUmVjdChyeCArIDIsIGZpbGxZLCBydyAtIDQsIGZpbGxILCB7IHRsOiAzLCB0cjogMywgYmw6IDYsIGJyOiA2IH0pO1xuXG4gICAgICAvLyBXYXJtIGJyaWdodGVyIGFtYmVyIGhpZ2hsaWdodCBiYW5kXG4gICAgICBsaXF1aWRHZnguZmlsbFN0eWxlKDB4ZjdiOTMyLCAwLjcyKTtcbiAgICAgIGxpcXVpZEdmeC5maWxsUmVjdChyeCArIDQsIGZpbGxZLCBydyAtIDgsIE1hdGgubWF4KDQsIGZpbGxIICogMC40NSkpO1xuXG4gICAgICAvLyBHZW50bGUgYW5pbWF0ZWQgc3VyZmFjZSBtZW5pc2N1cyB3YXZlXG4gICAgICBjb25zdCB3YXZlT2Zmc2V0ID0gTWF0aC5zaW4odGhpcy5hbWJpZW50VGltZSAqIDQuNSArIG5vZGUuYmFzZVggKiAwLjAyKSAqIDEuNTtcbiAgICAgIGxpcXVpZEdmeC5maWxsU3R5bGUoMHhmZmU5OTksIDAuOSk7XG4gICAgICBsaXF1aWRHZnguZmlsbEVsbGlwc2UocnggKyBydyAqIDAuNSwgZmlsbFkgKyAxICsgd2F2ZU9mZnNldCAqIDAuMywgcncgLSA2LCA2KTtcbiAgICB9XG5cbiAgICAvLyBFdGNoaW5nIHRpY2sgbWFya3MgJiBnbG93aW5nIG1pbGVzdG9uZSBydW5lc1xuICAgIGNvbnN0IGV4YWN0VGFyZ2V0ID0gY29uZmlnLmlzVGFyZ2V0ICYmIHN0YXRlLmN1cHMgPT09IHRoaXMuY3VycmVudFJlY2lwZS50YXJnZXRDdXBzO1xuICAgIGNvbnN0IHB1bHNlID0gMC42NSArIDAuMzUgKiBNYXRoLnNpbih0aGlzLmFtYmllbnRUaW1lICogNik7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvbmZpZy5ldGNoaW5ncy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgZSA9IGNvbmZpZy5ldGNoaW5nc1tpXTtcbiAgICAgIGNvbnN0IGxibCA9IGV0Y2hpbmdMYWJlbHNbaV07XG4gICAgICBpZiAoZS5jdXBzID4gbWF4Q2FwKSB7XG4gICAgICAgIGxibC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICBsYmwuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgICAgY29uc3QgZXkgPSByeSArIHJoIC0gKGUuY3VwcyAvIG1heENhcCkgKiByaDtcbiAgICAgIGNvbnN0IGlzUmVhY2hlZCA9IHN0YXRlLmN1cHMgPT09IGUuY3VwcyAmJiBzdGF0ZS5jdXBzID4gMDtcbiAgICAgIGNvbnN0IGlzR2xvd2luZyA9IGlzUmVhY2hlZCB8fCBleGFjdFRhcmdldDtcblxuICAgICAgaWYgKGlzR2xvd2luZykge1xuICAgICAgICBldGNoaW5nR2Z4LmxpbmVTdHlsZSg0LCAweGZmZjA4YSwgMC40NSAqIHB1bHNlKTtcbiAgICAgICAgZXRjaGluZ0dmeC5saW5lQmV0d2VlbihyeCArIDIsIGV5LCByeCArIHJ3IC0gMiwgZXkpO1xuICAgICAgfVxuICAgICAgZXRjaGluZ0dmeC5saW5lU3R5bGUoaXNHbG93aW5nID8gMi41IDogMS41LCBpc0dsb3dpbmcgPyAweGZmZjVhOCA6IDB4NWMzNjE1LCBpc0dsb3dpbmcgPyAxIDogMC43OCk7XG4gICAgICBldGNoaW5nR2Z4LmxpbmVCZXR3ZWVuKHJ4ICsgMywgZXksIHJ4ICsgcncgKiAwLjQyLCBleSk7XG5cbiAgICAgIGxibC5zZXRQb3NpdGlvbihyeCArIHJ3ICogMC40NiwgZXkpO1xuICAgICAgbGJsLnNldENvbG9yKGlzR2xvd2luZyA/ICcjZmZmOGI4JyA6ICcjZjRkZmI4Jyk7XG4gICAgICBsYmwuc2V0U2NhbGUoaXNHbG93aW5nID8gMS4wOCA6IDEpO1xuICAgIH1cblxuICAgIC8vIFRhcmdldCBnbG93aW5nIGV0Y2hpbmcgc3RhciBvbiBSb3lhbCBDYXVsZHJvbiB3aGVuIGV4YWN0IHZvbHVtZSBpcyByZWFjaGVkIVxuICAgIGlmIChleGFjdFRhcmdldCkge1xuICAgICAgY29uc3QgdGFyZ2V0WSA9IHJ5ICsgcmggLSAodGhpcy5jdXJyZW50UmVjaXBlLnRhcmdldEN1cHMgLyBtYXhDYXApICogcmg7XG4gICAgICBldGNoaW5nR2Z4LmxpbmVTdHlsZSg1LCAweGZmZTY2ZCwgMC41NSAqIHB1bHNlKTtcbiAgICAgIGV0Y2hpbmdHZngubGluZUJldHdlZW4ocnggLSA0LCB0YXJnZXRZLCByeCArIHJ3ICsgNCwgdGFyZ2V0WSk7XG4gICAgICBldGNoaW5nR2Z4LmxpbmVTdHlsZSgyLjUsIDB4ZmZmZmZmLCAwLjk1KTtcbiAgICAgIGV0Y2hpbmdHZngubGluZUJldHdlZW4ocnggLSAyLCB0YXJnZXRZLCByeCArIHJ3ICsgMiwgdGFyZ2V0WSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGxheW91dFNjZW5lKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY29tcGFjdCA9IGggPCA1MDAgfHwgdyA8IDc2MDtcblxuICAgIC8vIDEuIENvdmVyLWZpdCBiYWNrZ3JvdW5kIGhlYXJ0aFxuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmdJbWFnZS5zZXRQb3NpdGlvbih3ICogMC41LCBoICogMC41KS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIEhlYXJ0aCBmaXJlIGNlbnRlciAoYWxpZ25lZCB3aXRoIHN0b25lIGZpcmVwbGFjZSBhcmNoIGluIGtpdGNoZW5faGVhcnRoLnBuZylcbiAgICB0aGlzLmhlYXJ0aEZpcmVSZWN0ID0ge1xuICAgICAgeDogdyAqIDAuNSxcbiAgICAgIHk6IGggKiAwLjUyLFxuICAgICAgdzogTWF0aC5taW4odyAqIDAuMzQsIDM0MCksXG4gICAgICBoOiBNYXRoLm1pbihoICogMC4yNCwgMTcwKSxcbiAgICB9O1xuICAgIHRoaXMuZW1iZXJFbWl0dGVyLnNldFBvc2l0aW9uKHRoaXMuaGVhcnRoRmlyZVJlY3QueCwgdGhpcy5oZWFydGhGaXJlUmVjdC55ICsgMTgpO1xuXG4gICAgLy8gMi4gVG9wIEhVRCBzYWZlLXpvbmUgbGF5b3V0XG4gICAgY29uc3QgdG9wUGFkID0gY29tcGFjdCA/IDggOiAxNDtcbiAgICBjb25zdCBiYXJIID0gY29tcGFjdCA/IDY0IDogODQ7XG4gICAgY29uc3Qgc2Nyb2xsVyA9IE1hdGgubWluKGNvbXBhY3QgPyAzMTAgOiA0MTAsIHcgKiAwLjQ0KTtcbiAgICBjb25zdCBzY3JvbGxIID0gY29tcGFjdCA/IDY0IDogODI7XG4gICAgY29uc3Qgc2Nyb2xsWCA9IHcgKiAwLjU7XG4gICAgY29uc3Qgc2Nyb2xsWSA9IHRvcFBhZCArIHNjcm9sbEggKiAwLjU7XG5cbiAgICB0aGlzLnRvcEJhckJnLmNsZWFyKCk7XG4gICAgdGhpcy50b3BCYXJCZy5maWxsU3R5bGUoMHgxZjBmMDYsIDAuNzIpO1xuICAgIHRoaXMudG9wQmFyQmcuZmlsbFJlY3QoMCwgMCwgdywgYmFySCArIHRvcFBhZCk7XG4gICAgdGhpcy50b3BCYXJCZy5saW5lU3R5bGUoMiwgMHhhODZmMmMsIDAuODUpO1xuICAgIHRoaXMudG9wQmFyQmcubGluZUJldHdlZW4oMCwgYmFySCArIHRvcFBhZCwgdywgYmFySCArIHRvcFBhZCk7XG5cbiAgICAvLyBPcmRlciBwYXJjaG1lbnQgc2Nyb2xsXG4gICAgdGhpcy5vcmRlclNjcm9sbEJnLmNsZWFyKCk7XG4gICAgdGhpcy5vcmRlclNjcm9sbEJnLmZpbGxTdHlsZSgweGYyZGZiNSwgMC45OCk7XG4gICAgdGhpcy5vcmRlclNjcm9sbEJnLmZpbGxSb3VuZGVkUmVjdChzY3JvbGxYIC0gc2Nyb2xsVyAvIDIsIHRvcFBhZCwgc2Nyb2xsVywgc2Nyb2xsSCwgMTApO1xuICAgIHRoaXMub3JkZXJTY3JvbGxCZy5saW5lU3R5bGUoMywgMHg4MjRjMWIsIDEpO1xuICAgIHRoaXMub3JkZXJTY3JvbGxCZy5zdHJva2VSb3VuZGVkUmVjdChzY3JvbGxYIC0gc2Nyb2xsVyAvIDIsIHRvcFBhZCwgc2Nyb2xsVywgc2Nyb2xsSCwgMTApO1xuXG4gICAgdGhpcy5kaXNoTmFtZVRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihzY3JvbGxYLCB0b3BQYWQgKyAoY29tcGFjdCA/IDEzIDogMTYpKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTRweCcpO1xuICAgIHRoaXMucmVjaXBlRXhwclRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihzY3JvbGxYLCB0b3BQYWQgKyAoY29tcGFjdCA/IDM1IDogNDQpKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMjJweCcgOiAnMjlweCcpO1xuICAgIHRoaXMucmVjaXBlU3ViVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKHNjcm9sbFgsIHRvcFBhZCArIChjb21wYWN0ID8gNTQgOiA2OSkpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxM3B4Jyk7XG5cbiAgICAvLyBMZWZ0IHN0YXRzIChjbGVhciBvZiB0b3AtbGVmdCBob3N0IG1lbnUgb24gcGhvbmVzIGJ5IH4xNi0yNHB4IG1hcmdpbilcbiAgICBjb25zdCBsZWZ0WCA9IGNvbXBhY3QgPyAxNiA6IDIyO1xuICAgIHRoaXMuc2NvcmVUZXh0LnNldFBvc2l0aW9uKGxlZnRYLCB0b3BQYWQgKyAoY29tcGFjdCA/IDE0IDogMTgpKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzE0cHgnIDogJzE4cHgnKTtcbiAgICB0aGlzLnN0cmVha1RleHQuc2V0UG9zaXRpb24obGVmdFgsIHRvcFBhZCArIChjb21wYWN0ID8gMzQgOiA0MikpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTJweCcgOiAnMTVweCcpO1xuICAgIHRoaXMubGl2ZXNUZXh0LnNldFBvc2l0aW9uKGxlZnRYLCB0b3BQYWQgKyAoY29tcGFjdCA/IDUyIDogNjQpKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnKTtcblxuICAgIC8vIFJpZ2h0IGNvbnRyb2xzOiBUaW1lciArIENoYXJ0ICsgU291bmRcbiAgICBjb25zdCByaWdodE1hcmdpbiA9IGNvbXBhY3QgPyAxMiA6IDIwO1xuICAgIGNvbnN0IGJ0blcgPSBjb21wYWN0ID8gNjggOiA3ODtcbiAgICBjb25zdCBidG5IID0gY29tcGFjdCA/IDM4IDogNDI7XG4gICAgY29uc3QgYnRuWSA9IHRvcFBhZCArIHNjcm9sbEggKiAwLjU7XG5cbiAgICB0aGlzLm11dGVCdG4uc2V0UG9zaXRpb24odyAtIHJpZ2h0TWFyZ2luIC0gYnRuVyAqIDAuNSwgYnRuWSk7XG4gICAgdGhpcy5kcmF3UGlsbEJ1dHRvbih0aGlzLm11dGVCdG5CZywgYnRuVywgYnRuSCwgMHg1YzMzMTcsIDB4ZDhhMzQ4KTtcbiAgICB0aGlzLm11dGVCdG5UZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTNweCcgOiAnMTVweCcpO1xuXG4gICAgdGhpcy5jaGFydEJ0bi5zZXRQb3NpdGlvbih0aGlzLm11dGVCdG4ueCAtIGJ0blcgLSA4LCBidG5ZKTtcbiAgICB0aGlzLmRyYXdQaWxsQnV0dG9uKHRoaXMuY2hhcnRCdG5CZywgYnRuVywgYnRuSCwgMHg2ZjM5MTgsIDB4ZThiOTU0KTtcbiAgICB0aGlzLmNoYXJ0QnRuVGV4dC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEzcHgnIDogJzE1cHgnKTtcblxuICAgIGNvbnN0IHRpbWVyWCA9IHRoaXMuY2hhcnRCdG4ueCAtIGJ0blcgKiAwLjUgLSAoY29tcGFjdCA/IDM4IDogNDYpO1xuICAgIHRoaXMudGltZXJCZy5jbGVhcigpO1xuICAgIHRoaXMudGltZXJCZy5maWxsU3R5bGUoMHgzYTE5MGEsIDAuOSk7XG4gICAgdGhpcy50aW1lckJnLmZpbGxSb3VuZGVkUmVjdCh0aW1lclggLSAzMiwgYnRuWSAtIDIxLCA2NCwgNDIsIDgpO1xuICAgIHRoaXMudGltZXJCZy5saW5lU3R5bGUoMiwgMHhkOGEzNDgsIDAuOSk7XG4gICAgdGhpcy50aW1lckJnLnN0cm9rZVJvdW5kZWRSZWN0KHRpbWVyWCAtIDMyLCBidG5ZIC0gMjEsIDY0LCA0MiwgOCk7XG4gICAgdGhpcy50aW1lclRleHQuc2V0UG9zaXRpb24odGltZXJYLCBidG5ZKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzIwcHgnIDogJzI0cHgnKTtcblxuICAgIC8vIDMuIEhlYWQgQ2hlZiByZWFjdGlvbiBwYW5lbCAocG9zaXRpb25lZCB1cHBlci1sZWZ0IGJlbG93IHRvcCBiYXIgc28gaXQgbmV2ZXIgb3ZlcmxhcHMgdmVzc2VscyEpXG4gICAgY29uc3QgY2hlZlkgPSB0b3BQYWQgKyBiYXJIICsgKGNvbXBhY3QgPyA0MiA6IDU2KTtcbiAgICBjb25zdCBjaGVmWCA9IGNvbXBhY3QgPyA1MiA6IDcwO1xuICAgIGNvbnN0IGNoZWZTY2FsZSA9IGNvbXBhY3QgPyAwLjE3IDogMC4yMztcbiAgICB0aGlzLmNoZWZDb250YWluZXIuc2V0UG9zaXRpb24oY2hlZlgsIGNoZWZZKTtcbiAgICB0aGlzLmNoZWZTcHJpdGUuc2V0U2NhbGUoY2hlZlNjYWxlKS5zZXREYXRhKCdiYXNlU2NhbGUnLCBjaGVmU2NhbGUpO1xuXG4gICAgY29uc3QgZnJhbWVSID0gY29tcGFjdCA/IDMyIDogNDI7XG4gICAgdGhpcy5jaGVmRnJhbWVCZy5jbGVhcigpO1xuICAgIHRoaXMuY2hlZkZyYW1lQmcuZmlsbFN0eWxlKDB4MmExNDA4LCAwLjg4KTtcbiAgICB0aGlzLmNoZWZGcmFtZUJnLmZpbGxDaXJjbGUoMCwgMCwgZnJhbWVSKTtcbiAgICB0aGlzLmNoZWZGcmFtZUJnLmxpbmVTdHlsZSgzLCAweGRiYTU0OSwgMSk7XG4gICAgdGhpcy5jaGVmRnJhbWVCZy5zdHJva2VDaXJjbGUoMCwgMCwgZnJhbWVSKTtcblxuICAgIGNvbnN0IGJ1YmJsZVcgPSBNYXRoLm1pbihjb21wYWN0ID8gMjEwIDogMjg1LCB3ICogMC4zNik7XG4gICAgY29uc3QgYnViYmxlSCA9IGNvbXBhY3QgPyA1MiA6IDY2O1xuICAgIGNvbnN0IGJ1YmJsZVggPSBmcmFtZVIgKyAxMDtcbiAgICB0aGlzLnNwZWVjaEJnLmNsZWFyKCk7XG4gICAgdGhpcy5zcGVlY2hCZy5maWxsU3R5bGUoMHhmOGViZDAsIDAuOTQpO1xuICAgIHRoaXMuc3BlZWNoQmcuZmlsbFJvdW5kZWRSZWN0KGJ1YmJsZVgsIC1idWJibGVIIC8gMiwgYnViYmxlVywgYnViYmxlSCwgMTApO1xuICAgIHRoaXMuc3BlZWNoQmcubGluZVN0eWxlKDIsIDB4OGI1NjIwLCAxKTtcbiAgICB0aGlzLnNwZWVjaEJnLnN0cm9rZVJvdW5kZWRSZWN0KGJ1YmJsZVgsIC1idWJibGVIIC8gMiwgYnViYmxlVywgYnViYmxlSCwgMTApO1xuICAgIHRoaXMuc3BlZWNoVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKGJ1YmJsZVggKyAxMCwgMClcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzEycHgnIDogJzE0cHgnKVxuICAgICAgLnNldFdvcmRXcmFwV2lkdGgoYnViYmxlVyAtIDE4KTtcblxuICAgIC8vIDQuIEtpdGNoZW4gY291bnRlciB2ZXNzZWxzIGFycmFuZ2VkIGNsZWFubHkgbGVmdC10by1yaWdodCBhY3Jvc3MgdGhlIHdvb2RlbiB3b3JrYmVuY2hcbiAgICBjb25zdCBjb3VudGVyWSA9IGggKiAoY29tcGFjdCA/IDAuNzcgOiAwLjc4KTtcbiAgICBjb25zdCB1c2FibGVXID0gTWF0aC5taW4odyAtIChjb21wYWN0ID8gMjQgOiA2NCksIDEyNDApO1xuICAgIGNvbnN0IHN0YXJ0WCA9ICh3IC0gdXNhYmxlVykgKiAwLjU7XG4gICAgY29uc3QgeEZyYWN0aW9ucyA9IFswLjA5LCAwLjI3LCAwLjQzLCAwLjU3LCAwLjcwLCAwLjg4XTtcbiAgICBjb25zdCB0YXJnZXRIZWlnaHRzID0gY29tcGFjdFxuICAgICAgPyBbMTMyLCAxNDYsIDExOCwgMTAyLCA4NCwgMTUwXVxuICAgICAgOiBbMjEwLCAyMzIsIDE4NiwgMTU2LCAxMjgsIDI0MF07XG5cbiAgICBjb25zdCBtYXhGaXRTY2FsZSA9IE1hdGgubWluKDEsIHVzYWJsZVcgLyA5ODApO1xuXG4gICAgVkVTU0VMX0NPTkZJR1MuZm9yRWFjaCgoY2ZnLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG5vZGUgPSB0aGlzLnZlc3NlbE5vZGVzLmdldChjZmcuaWQpITtcbiAgICAgIGNvbnN0IHZ4ID0gc3RhcnRYICsgdXNhYmxlVyAqIHhGcmFjdGlvbnNbaWR4XTtcbiAgICAgIGNvbnN0IHZ5ID0gY291bnRlclk7XG4gICAgICBjb25zdCBkZXNpcmVkSCA9IHRhcmdldEhlaWdodHNbaWR4XSAqIG1heEZpdFNjYWxlO1xuICAgICAgY29uc3Qgc2NhbGUgPSBkZXNpcmVkSCAvIDUxMjtcblxuICAgICAgbm9kZS5iYXNlWCA9IHZ4O1xuICAgICAgbm9kZS5iYXNlWSA9IHZ5O1xuICAgICAgbm9kZS5zcHJpdGVTY2FsZSA9IHNjYWxlO1xuICAgICAgbm9kZS5oaXRSYWRpdXMgPSBNYXRoLm1heCg0NiwgZGVzaXJlZEggKiAwLjQ1KTtcbiAgICAgIG5vZGUuY29udGFpbmVyLnNldFBvc2l0aW9uKHZ4LCB0aGlzLnNlbGVjdGVkVmVzc2VsID09PSBjZmcuaWQgPyB2eSAtIDEwIDogdnkpO1xuICAgICAgbm9kZS5zcHJpdGUuc2V0U2NhbGUoc2NhbGUpO1xuXG4gICAgICAvLyBOYW1lcGxhdGUgJiB2b2x1bWUgcmVhZG91dCBkaXJlY3RseSBiZWxvdyB2ZXNzZWwgYmFzZSBvbiB0aGUgd29vZGVuIHRhYmxlIGZyb250XG4gICAgICBjb25zdCBwbGF0ZVcgPSBNYXRoLm1pbihjb21wYWN0ID8gMTA0IDogMTMyLCB1c2FibGVXICogMC4xNDUpO1xuICAgICAgY29uc3QgcGxhdGVIID0gY29tcGFjdCA/IDM4IDogNDQ7XG4gICAgICBjb25zdCBwbGF0ZVkgPSBjb21wYWN0ID8gMjIgOiAyODtcbiAgICAgIG5vZGUubmFtZVBsYXRlQmcuY2xlYXIoKTtcbiAgICAgIG5vZGUubmFtZVBsYXRlQmcuZmlsbFN0eWxlKDB4MjgxMzA3LCAwLjg4KTtcbiAgICAgIG5vZGUubmFtZVBsYXRlQmcuZmlsbFJvdW5kZWRSZWN0KC1wbGF0ZVcgLyAyLCBwbGF0ZVkgLSBwbGF0ZUggLyAyLCBwbGF0ZVcsIHBsYXRlSCwgOCk7XG4gICAgICBub2RlLm5hbWVQbGF0ZUJnLmxpbmVTdHlsZSgxLjUsIDB4Yzk5MzNjLCAwLjg1KTtcbiAgICAgIG5vZGUubmFtZVBsYXRlQmcuc3Ryb2tlUm91bmRlZFJlY3QoLXBsYXRlVyAvIDIsIHBsYXRlWSAtIHBsYXRlSCAvIDIsIHBsYXRlVywgcGxhdGVILCA4KTtcblxuICAgICAgbm9kZS5uYW1lVGV4dC5zZXRQb3NpdGlvbigwLCBwbGF0ZVkgLSAoY29tcGFjdCA/IDkgOiAxMCkpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuICAgICAgbm9kZS52b2x1bWVUZXh0LnNldFBvc2l0aW9uKDAsIHBsYXRlWSArIChjb21wYWN0ID8gOSA6IDEwKSkuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxM3B4JyA6ICcxNnB4Jyk7XG5cbiAgICAgIC8vIFF1aWNrLUVtcHR5IGJ1dHRvbiB0dWNrZWQgbmVhdGx5IGJlbG93IG5hbWVwbGF0ZVxuICAgICAgbm9kZS5lbXB0eUJ0bi5zZXRQb3NpdGlvbigwLCBwbGF0ZVkgKyBwbGF0ZUggLyAyICsgKGNvbXBhY3QgPyAxNCA6IDE3KSk7XG4gICAgICB0aGlzLmRyYXdQaWxsQnV0dG9uKG5vZGUuZW1wdHlCdG5CZywgY29tcGFjdCA/IDU4IDogNjYsIGNvbXBhY3QgPyAyNCA6IDI2LCAweDVjMjQxNSwgMHhjODhlM2QpO1xuICAgICAgbm9kZS5lbXB0eUJ0blRleHQuc2V0Rm9udFNpemUoY29tcGFjdCA/ICcxMXB4JyA6ICcxMnB4Jyk7XG4gICAgfSk7XG5cbiAgICAvLyBQb3NpdGlvbiBzdGVhbSBvdmVyIGtldHRsZVxuICAgIGNvbnN0IGtldHRsZSA9IHRoaXMudmVzc2VsTm9kZXMuZ2V0KCdrZXR0bGUnKSE7XG4gICAgdGhpcy5zdGVhbUVtaXR0ZXIuc2V0UG9zaXRpb24oa2V0dGxlLmJhc2VYLCBrZXR0bGUuYmFzZVkgLSBrZXR0bGUuc3ByaXRlLmRpc3BsYXlIZWlnaHQgKiAwLjY1KTtcblxuICAgIC8vIDUuIFNlcnZlIGJ1dHRvbiBwb3NpdGlvbmVkIHByb21pbmVudGx5IGFib3ZlIHRoZSBSb3lhbCBDYXVsZHJvblxuICAgIGNvbnN0IGNhdWxkcm9uID0gdGhpcy52ZXNzZWxOb2Rlcy5nZXQoJ2NhdWxkcm9uJykhO1xuICAgIGNvbnN0IHNlcnZlWSA9IE1hdGgubWF4KFxuICAgICAgdG9wUGFkICsgYmFySCArIChjb21wYWN0ID8gMzIgOiA0NCksXG4gICAgICBjYXVsZHJvbi5iYXNlWSAtIGNhdWxkcm9uLnNwcml0ZS5kaXNwbGF5SGVpZ2h0IC0gKGNvbXBhY3QgPyAyNCA6IDMyKSxcbiAgICApO1xuICAgIHRoaXMuc2VydmVCdG4uc2V0UG9zaXRpb24oY2F1bGRyb24uYmFzZVgsIHNlcnZlWSk7XG4gICAgdGhpcy5kcmF3UGlsbEJ1dHRvbih0aGlzLnNlcnZlQnRuQmcsIGNvbXBhY3QgPyAxMTYgOiAxMzgsIGNvbXBhY3QgPyA0NCA6IDUwLCAweDhmMjIxMywgMHhmMmMyNTgpO1xuICAgIHRoaXMuc2VydmVCdG5UZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTlweCcgOiAnMjNweCcpO1xuXG4gICAgLy8gVG9hc3QgY2VudGVyZWQgYWJvdmUgY291bnRlclxuICAgIHRoaXMudG9hc3RUZXh0LnNldFBvc2l0aW9uKHcgKiAwLjUsIHRvcFBhZCArIGJhckggKyAoY29tcGFjdCA/IDM2IDogNTIpKS5zZXRGb250U2l6ZShjb21wYWN0ID8gJzIwcHgnIDogJzI2cHgnKTtcblxuICAgIHRoaXMucmVmcmVzaEFsbFZlc3NlbFZpc3VhbHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1BpbGxCdXR0b24oXG4gICAgZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgdzogbnVtYmVyLFxuICAgIGg6IG51bWJlcixcbiAgICBmaWxsQ29sb3I6IG51bWJlcixcbiAgICBib3JkZXJDb2xvcjogbnVtYmVyLFxuICApOiB2b2lkIHtcbiAgICBnZnguY2xlYXIoKTtcbiAgICBnZnguZmlsbFN0eWxlKGZpbGxDb2xvciwgMC45Nik7XG4gICAgZ2Z4LmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgOSk7XG4gICAgZ2Z4LmxpbmVTdHlsZSgyLjUsIGJvcmRlckNvbG9yLCAxKTtcbiAgICBnZnguc3Ryb2tlUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIsIHcsIGgsIDkpO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMSk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuYW1iaWVudFRpbWUgKz0gZHQ7XG5cbiAgICAvLyBGbGlja2VyaW5nIHdhcm0gaGVhcnRoIGZpcmVsaWdodCBnbG93XG4gICAgdGhpcy5oZWFydGhHbG93LmNsZWFyKCk7XG4gICAgY29uc3QgZ2xvd1B1bHNlID0gMC4yMiArIDAuMDggKiBNYXRoLnNpbih0aGlzLmFtYmllbnRUaW1lICogNS4yKSArIDAuMDQgKiBNYXRoLnNpbih0aGlzLmFtYmllbnRUaW1lICogMTEuNyk7XG4gICAgdGhpcy5oZWFydGhHbG93LmZpbGxTdHlsZSgweGZmOGMyNCwgZ2xvd1B1bHNlKTtcbiAgICB0aGlzLmhlYXJ0aEdsb3cuZmlsbEVsbGlwc2UoXG4gICAgICB0aGlzLmhlYXJ0aEZpcmVSZWN0LngsXG4gICAgICB0aGlzLmhlYXJ0aEZpcmVSZWN0LnksXG4gICAgICB0aGlzLmhlYXJ0aEZpcmVSZWN0LncgKiAxLjM1LFxuICAgICAgdGhpcy5oZWFydGhGaXJlUmVjdC5oICogMS4zNSxcbiAgICApO1xuXG4gICAgLy8gRHJhdyBkeW5hbWljIGxpcXVpZCBsZXZlbHMgJiBnbG93aW5nIGV0Y2hpbmdzIG9uIGV2ZXJ5IHZlc3NlbFxuICAgIGZvciAoY29uc3Qgbm9kZSBvZiB0aGlzLnZlc3NlbE5vZGVzLnZhbHVlcygpKSB7XG4gICAgICB0aGlzLmRyYXdWZXNzZWxMaXF1aWRBbmRFdGNoaW5ncyhub2RlKTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgYW5pbWF0ZWQgcG91ciBzdHJlYW1zXG4gICAgdGhpcy5wb3VyU3RyZWFtR2Z4LmNsZWFyKCk7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuYWN0aXZlU3RyZWFtcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuYWN0aXZlU3RyZWFtc1tpXTtcbiAgICAgIHMuZWxhcHNlZCArPSBkdDtcbiAgICAgIGlmIChzLmVsYXBzZWQgPj0gcy5kdXJhdGlvbikge1xuICAgICAgICB0aGlzLmFjdGl2ZVN0cmVhbXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHAgPSBzLmVsYXBzZWQgLyBzLmR1cmF0aW9uO1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLnNpbihNYXRoLlBJICogcCk7XG4gICAgICBjb25zdCBtaWRYID0gKHMuZnJvbVggKyBzLnRvWCkgKiAwLjU7XG4gICAgICBjb25zdCBtaWRZID0gTWF0aC5taW4ocy5mcm9tWSwgcy50b1kpIC0gNTU7XG4gICAgICBjb25zdCBjdXJ2ZSA9IG5ldyBQaGFzZXIuQ3VydmVzLlF1YWRyYXRpY0JlemllcihcbiAgICAgICAgbmV3IFBoYXNlci5NYXRoLlZlY3RvcjIocy5mcm9tWCwgcy5mcm9tWSksXG4gICAgICAgIG5ldyBQaGFzZXIuTWF0aC5WZWN0b3IyKG1pZFgsIG1pZFkpLFxuICAgICAgICBuZXcgUGhhc2VyLk1hdGguVmVjdG9yMihzLnRvWCwgcy50b1kpLFxuICAgICAgKTtcbiAgICAgIGNvbnN0IHB0cyA9IGN1cnZlLmdldFBvaW50cygxNik7XG4gICAgICB0aGlzLnBvdXJTdHJlYW1HZngubGluZVN0eWxlKDksIHMuY29sb3IsIGFscGhhICogMC45Mik7XG4gICAgICB0aGlzLnBvdXJTdHJlYW1HZnguYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLnBvdXJTdHJlYW1HZngubW92ZVRvKHB0c1swXS54LCBwdHNbMF0ueSk7XG4gICAgICBmb3IgKGxldCBqID0gMTsgaiA8IHB0cy5sZW5ndGg7IGorKykge1xuICAgICAgICB0aGlzLnBvdXJTdHJlYW1HZngubGluZVRvKHB0c1tqXS54LCBwdHNbal0ueSk7XG4gICAgICB9XG4gICAgICB0aGlzLnBvdXJTdHJlYW1HZnguc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIFB1bHNlIFNlcnZlIGJ1dHRvbiB3aGVuIENhdWxkcm9uIG1hdGNoZXMgZXhhY3QgdGFyZ2V0XG4gICAgY29uc3QgY2F1bGRyb24gPSB0aGlzLnZlc3NlbE5vZGVzLmdldCgnY2F1bGRyb24nKTtcbiAgICBpZiAoY2F1bGRyb24gJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiBjYXVsZHJvbi5zdGF0ZS5jdXBzID09PSB0aGlzLmN1cnJlbnRSZWNpcGUudGFyZ2V0Q3Vwcykge1xuICAgICAgdGhpcy5zZXJ2ZVB1bHNlUGhhc2UgKz0gZHQgKiA2O1xuICAgICAgY29uc3QgcyA9IDEgKyAwLjA2ICogTWF0aC5zaW4odGhpcy5zZXJ2ZVB1bHNlUGhhc2UpO1xuICAgICAgdGhpcy5zZXJ2ZUJ0bi5zZXRTY2FsZShzKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zZXJ2ZUJ0bi5zZXRTY2FsZSgxKTtcbiAgICB9XG5cbiAgICAvLyBUb2FzdCBmYWRlXG4gICAgaWYgKHRoaXMudG9hc3RUaW1lciA+IDApIHtcbiAgICAgIHRoaXMudG9hc3RUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnRvYXN0VGltZXIgPD0gMC40NSkge1xuICAgICAgICB0aGlzLnRvYXN0VGV4dC5zZXRBbHBoYShNYXRoLm1heCgwLCB0aGlzLnRvYXN0VGltZXIgLyAwLjQ1KSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQ2hlZiBtb29kIGRlY2F5IGJhY2sgdG8gd2F0Y2hmdWxcbiAgICBpZiAodGhpcy5jaGVmTW9vZFRpbWVyID4gMCkge1xuICAgICAgdGhpcy5jaGVmTW9vZFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuY2hlZk1vb2RUaW1lciA8PSAwICYmIHRoaXMuY2hlZk1vb2QgIT09ICd3YXRjaGZ1bCcpIHtcbiAgICAgICAgdGhpcy5jaGVmTW9vZCA9ICd3YXRjaGZ1bCc7XG4gICAgICAgIHRoaXMuY2hlZlNwcml0ZS5zZXRGcmFtZSgwKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBY3RpdmUgZ2FtZXBsYXkgdGltZXJcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5wYXVzZWQgJiYgIXRoaXMuY2hhcnRPcGVuKSB7XG4gICAgICBjb25zdCBwcmV2U2VjID0gTWF0aC5jZWlsKHRoaXMudGltZVJlbWFpbmluZyk7XG4gICAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSBNYXRoLm1heCgwLCB0aGlzLnRpbWVSZW1haW5pbmcgLSBkdCk7XG4gICAgICBjb25zdCBuZXh0U2VjID0gTWF0aC5jZWlsKHRoaXMudGltZVJlbWFpbmluZyk7XG4gICAgICBpZiAobmV4dFNlYyAhPT0gcHJldlNlYykge1xuICAgICAgICB0aGlzLnRpbWVyVGV4dC5zZXRUZXh0KGAke25leHRTZWN9c2ApO1xuICAgICAgICB0aGlzLnRpbWVyVGV4dC5zZXRDb2xvcihuZXh0U2VjIDw9IDEyID8gJyNmZjdjNjYnIDogJyNmZmYxY2MnKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnRpbWVSZW1haW5pbmcgPD0gMCkge1xuICAgICAgICB0aGlzLmhhbmRsZU9yZGVyVGltZW91dCgpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICBjb25zdCB2ZXNzZWxzID0ge30gYXMgUmVjb3JkPFZlc3NlbElkLCB7IGN1cHM6IG51bWJlcjsgY2FwYWNpdHk6IG51bWJlciB9PjtcbiAgICBmb3IgKGNvbnN0IFtpZCwgbm9kZV0gb2YgdGhpcy52ZXNzZWxOb2Rlcy5lbnRyaWVzKCkpIHtcbiAgICAgIHZlc3NlbHNbaWRdID0geyBjdXBzOiBub2RlLnN0YXRlLmN1cHMsIGNhcGFjaXR5OiBub2RlLnN0YXRlLmNhcGFjaXR5Q3VwcyB9O1xuICAgIH1cbiAgICBjb25zdCBzZWxOb2RlID0gdGhpcy5zZWxlY3RlZFZlc3NlbCA/IHRoaXMudmVzc2VsTm9kZXMuZ2V0KHRoaXMuc2VsZWN0ZWRWZXNzZWwpIDogbnVsbDtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLnJlY29yZHMuaGlnaFNjb3JlLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgb3JkZXJOdW1iZXI6IHRoaXMub3JkZXJOdW1iZXIsXG4gICAgICB0aW1lUmVtYWluaW5nOiBNYXRoLnJvdW5kKHRoaXMudGltZVJlbWFpbmluZyAqIDEwKSAvIDEwLFxuICAgICAgcmVjaXBlOlxuICAgICAgICB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnXG4gICAgICAgICAgPyB7XG4gICAgICAgICAgICAgIGRpc2hOYW1lOiB0aGlzLmN1cnJlbnRSZWNpcGUuZGlzaE5hbWUsXG4gICAgICAgICAgICAgIGV4cHJlc3Npb246IHRoaXMuY3VycmVudFJlY2lwZS5leHByZXNzaW9uLFxuICAgICAgICAgICAgICB0YXJnZXRDdXBzOiB0aGlzLmN1cnJlbnRSZWNpcGUudGFyZ2V0Q3VwcyxcbiAgICAgICAgICAgIH1cbiAgICAgICAgICA6IG51bGwsXG4gICAgICB2ZXNzZWxzLFxuICAgICAgc2VsZWN0ZWRWZXNzZWw6IHRoaXMuc2VsZWN0ZWRWZXNzZWwsXG4gICAgICBjaGFydE9wZW46IHRoaXMuY2hhcnRPcGVuLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQoc2VsTm9kZT8uYmFzZVggPz8gdGhpcy5zY2FsZS53aWR0aCAqIDAuNSksXG4gICAgICAgIHk6IE1hdGgucm91bmQoc2VsTm9kZT8uYmFzZVkgPz8gdGhpcy5zY2FsZS5oZWlnaHQgKiAwLjc4KSxcbiAgICAgICAgc2VsZWN0ZWRWZXNzZWw6IHRoaXMuc2VsZWN0ZWRWZXNzZWwsXG4gICAgICB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICAgICAgcmV0dXJuIHNlbGYuYnVpbGRTdGF0ZVNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzIC8gMC4wNSkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2VsZi5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpOiB2b2lkIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgICAgIHNlbGYuc3RhcnRHYW1lKCk7XG4gICAgICB9LFxuICAgICAgcG91cihmcm9tOiBWZXNzZWxJZCwgdG86IFZlc3NlbElkKTogYm9vbGVhbiB7XG4gICAgICAgIHJldHVybiBzZWxmLnBvdXIoZnJvbSwgdG8pO1xuICAgICAgfSxcbiAgICAgIGVtcHR5VmVzc2VsKGlkOiBWZXNzZWxJZCk6IHZvaWQge1xuICAgICAgICBzZWxmLmVtcHR5VmVzc2VsKGlkKTtcbiAgICAgIH0sXG4gICAgICBzZXJ2ZU9yZGVyKCk6IGJvb2xlYW4ge1xuICAgICAgICByZXR1cm4gc2VsZi5zZXJ2ZU9yZGVyKCk7XG4gICAgICB9LFxuICAgICAgdG9nZ2xlQ2hhcnQob3Blbj86IGJvb2xlYW4pOiB2b2lkIHtcbiAgICAgICAgc2VsZi50b2dnbGVDaGFydChvcGVuKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBQbGF0Zm9ybSBzdG9yYWdlLCBhdXRvLXNhdmUsIGFuZCB0b3VjaC1nYW1lcGFkIGhlbHBlcnMgZm9yXG4gKiBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBXcmFwcyBgd2luZG93LnBpbGxvd2ZvcnQ/LnN0b3JhZ2VgICh3aXRoIGEgc2FmZSBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjayBmb3JcbiAqIGxvY2FsIHBsYXl0ZXN0cyBhbmQgc3RhbmRhbG9uZSBwcmV2aWV3cykgYW5kIGB3aW5kb3cucGlsbG93Zm9ydD8uZ2FtZXBhZGBcbiAqIHNvIGdhbWVzIGRvIG5vdCBuZWVkIHRvIHJlLWltcGxlbWVudCBwZXJzaXN0ZW5jZSBwbHVtYmluZyBvciByZWFkIFNESyBgLmQudHNgXG4gKiBmaWxlcyBvbiBldmVyeSBidWlsZC5cbiAqL1xuXG4vKiogQSB0b3VjaC1nYW1lcGFkIGJ1dHRvbiBzcGVjIG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgdHlwZSBHYW1lcGFkQnV0dG9uID0gdHJ1ZSB8IHN0cmluZyB8IHtsYWJlbDogc3RyaW5nOyBrZXk6IHN0cmluZ307XG5cbi8qKiBUb3VjaC1nYW1lcGFkIGNvbnRyb2wgbGF5b3V0IG1hdGNoaW5nIGBwaWxsb3dmb3J0L2dhbWVwYWQuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVwYWRDb250cm9scyB7XG4gIGRwYWQ/OiB0cnVlIHwgJ2Fycm93cycgfCAnd2FzZCc7XG4gIGE/OiBHYW1lcGFkQnV0dG9uO1xuICBiPzogR2FtZXBhZEJ1dHRvbjtcbiAgeD86IEdhbWVwYWRCdXR0b247XG4gIHk/OiBHYW1lcGFkQnV0dG9uO1xuICBsb29rPzogKGR4OiBudW1iZXIsIGR5OiBudW1iZXIpID0+IHZvaWQ7XG4gIHpvb20/OiB0cnVlO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcmVnaXN0ZXJBdXRvU2F2ZSgpLCBtYXRjaGluZyBgcGlsbG93Zm9ydC9zdG9yYWdlLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdXRvU2F2ZU9wdGlvbnMge1xuICAvKiogUGVyaW9kaWMgc2F2ZSBpbnRlcnZhbCBpbiBtcyAoZGVmYXVsdCAxMDAwMCwgbWluIDEwMDA7IDAgZGlzYWJsZXMpLiAqL1xuICBpbnRlcnZhbE1zPzogbnVtYmVyO1xuICAvKiogV2hlbiBzZXQsIHBlcnNpc3RzIHRoZSBjYWxsYmFjaydzIHJldHVybiB2YWx1ZSB1bmRlciB0aGlzIHNpbmdsZSBrZXkuICovXG4gIGtleT86IHN0cmluZztcbn1cblxuLyoqIENhbGxiYWNrIHBhc3NlZCB0byByZWdpc3RlckF1dG9TYXZlKCkuICovXG5leHBvcnQgdHlwZSBBdXRvU2F2ZUNhbGxiYWNrID0gKFxuICByZWFzb246IHN0cmluZyxcbikgPT5cbiAgfCBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPlxuICB8IHVua25vd25cbiAgfCB2b2lkXG4gIHwgUHJvbWlzZTxSZWNvcmQ8c3RyaW5nLCB1bmtub3duPiB8IHVua25vd24gfCB2b2lkPjtcblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRTdG9yYWdlIHtcbiAgZ2V0PFQgPSB1bmtub3duPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlPzogVCk6IFByb21pc2U8VCB8IG51bGw+O1xuICBzZXQ8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPjtcbiAgZGVsZXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPjtcbiAgb25BdXRvU2F2ZShjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjaywgb3B0aW9ucz86IEF1dG9TYXZlT3B0aW9ucyk6ICgpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0R2xvYmFsIHtcbiAgc3RvcmFnZT86IFBpbGxvd2ZvcnRTdG9yYWdlO1xuICBnYW1lcGFkPzoge1xuICAgIHNldENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZDtcbiAgfTtcbn1cblxuLyoqXG4gKiBNYXggdGltZSAobXMpIHRvIHdhaXQgZm9yIHRoZSBwYXJlbnQtZnJhbWUgc3RvcmFnZSBicmlkZ2UgYmVmb3JlIGZhbGxpbmcgYmFja1xuICogdG8gYGxvY2FsU3RvcmFnZWAuIFByZXZlbnRzIDE1cyBmcmVlemVzIHdoZW4gYSBnYW1lIGlzIGVtYmVkZGVkIGluIGFuIGlmcmFtZVxuICogd2l0aG91dCBQaWxsb3dmb3J0J3Mgc3RvcmFnZSBob3N0IChlLmcuIFppcGxpbmUgU3hTIG9yIENyb3dkUGl4KS5cbiAqL1xuY29uc3QgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMgPSAyMDAwO1xuXG4vKiogU3RvcmFnZSBpbnN0YW5jZXMgdGhhdCB0aW1lZCBvdXQgd2l0aCBubyBob3N0IHJlc3BvbmRlciAoY2lyY3VpdCBicmVha2VyKS4gKi9cbmNvbnN0IHRpbWVkT3V0U3RvcmFnZXMgPSBuZXcgV2Vha1NldDxQaWxsb3dmb3J0U3RvcmFnZT4oKTtcblxuZnVuY3Rpb24gZ2V0UGlsbG93Zm9ydCgpOiBQaWxsb3dmb3J0R2xvYmFsIHwgdW5kZWZpbmVkIHtcbiAgcmV0dXJuIChnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH0pLnBpbGxvd2ZvcnQ7XG59XG5cbmZ1bmN0aW9uIGNhbGxIb3N0U3RvcmFnZTxUPihcbiAgc3RvcmFnZTogUGlsbG93Zm9ydFN0b3JhZ2UsXG4gIGZuOiAoKSA9PiBQcm9taXNlPFQ+LFxuKTogUHJvbWlzZTxUPiB7XG4gIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBQcm9taXNlLnJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gIH1cbiAgcmV0dXJuIG5ldyBQcm9taXNlPFQ+KChyZXNvbHZlLCByZWplY3QpID0+IHtcbiAgICBsZXQgc2V0dGxlZCA9IGZhbHNlO1xuICAgIGNvbnN0IHRpbWVyID0gc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICBpZiAoc2V0dGxlZCkgcmV0dXJuO1xuICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICB0aW1lZE91dFN0b3JhZ2VzLmFkZChzdG9yYWdlKTtcbiAgICAgIGNvbnNvbGUud2FybihcbiAgICAgICAgJ1t3ZWIta2l0XSBob3N0IHN0b3JhZ2UgdGltZWQgb3V0OyBmYWxsaW5nIGJhY2sgdG8gbG9jYWxTdG9yYWdlIGZvciB0aGlzIHNlc3Npb24uJyxcbiAgICAgICk7XG4gICAgICByZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICAgIH0sIEhPU1RfU1RPUkFHRV9USU1FT1VUX01TKTtcblxuICAgIFByb21pc2UucmVzb2x2ZSgpXG4gICAgICAudGhlbihmbilcbiAgICAgIC50aGVuKFxuICAgICAgICAodmFsdWUpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZXNvbHZlKHZhbHVlKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICAgIChlcnIpID0+IHtcbiAgICAgICAgICBjbGVhclRpbWVvdXQodGltZXIpO1xuICAgICAgICAgIGlmICghc2V0dGxlZCkge1xuICAgICAgICAgICAgc2V0dGxlZCA9IHRydWU7XG4gICAgICAgICAgICByZWplY3QoZXJyKTtcbiAgICAgICAgICB9XG4gICAgICAgIH0sXG4gICAgICApO1xuICB9KTtcbn1cblxuZnVuY3Rpb24gcmVhZExvY2FsU3RvcmFnZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogVCB7XG4gIHRyeSB7XG4gICAgY29uc3QgcmF3ID0gZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LmdldEl0ZW0oa2V5KTtcbiAgICBpZiAocmF3ID09PSBudWxsIHx8IHJhdyA9PT0gdW5kZWZpbmVkKSByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICAgIHJldHVybiBKU09OLnBhcnNlKHJhdykgYXMgVDtcbiAgfSBjYXRjaCB7XG4gICAgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgfVxufVxuXG5mdW5jdGlvbiB3cml0ZUxvY2FsU3RvcmFnZShrZXk6IHN0cmluZywgdmFsdWU6IHVua25vd24pOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICBpZiAodmFsdWUgPT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3Qgc2VyaWFsaXplZCA9IEpTT04uc3RyaW5naWZ5KHZhbHVlKTtcbiAgICBpZiAoc2VyaWFsaXplZCAhPT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uc2V0SXRlbShrZXksIHNlcmlhbGl6ZWQpO1xuICAgIH1cbiAgfSBjYXRjaCB7XG4gICAgLy8gT3BhcXVlIGJsb2I6IGlmcmFtZXMgYW5kIHF1b3RhIGVycm9ycyB0aHJvdzsgaWdub3JlIHNhZmVseS5cbiAgfVxufVxuXG4vKipcbiAqIFJlYWRzIHBlcnNpc3RlZCBKU09OIGZvciBga2V5YCwgZmFsbGluZyBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgIGFuZCB0aGVuXG4gKiBgZGVmYXVsdFZhbHVlYCB3aGVuIG1pc3Npbmcgb3IgdW5yZWFkYWJsZS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGxvYWRTdGF0ZTxUPihrZXk6IHN0cmluZywgZGVmYXVsdFZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5nZXQpIHtcbiAgICB0cnkge1xuICAgICAgY29uc3QgdmFsdWUgPSBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT5cbiAgICAgICAgc3RvcmFnZS5nZXQ8VD4oa2V5LCBkZWZhdWx0VmFsdWUpLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB2YWx1ZSA9PT0gbnVsbCB8fCB2YWx1ZSA9PT0gdW5kZWZpbmVkID8gZGVmYXVsdFZhbHVlIDogdmFsdWU7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICByZXR1cm4gcmVhZExvY2FsU3RvcmFnZShrZXksIGRlZmF1bHRWYWx1ZSk7XG59XG5cbi8qKlxuICogUGVyc2lzdHMgSlNPTi1zZXJpYWxpemFibGUgYHZhbHVlYCB1bmRlciBga2V5YCB2aWEgcGxhdGZvcm0gc3RvcmFnZSwgZmFsbGluZ1xuICogYmFjayB0byBgbG9jYWxTdG9yYWdlYC4gTmV2ZXIgdGhyb3dzIG9uIHN0b3JhZ2UgdW5hdmFpbGFiaWxpdHkuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBzYXZlU3RhdGU8VD4oa2V5OiBzdHJpbmcsIHZhbHVlOiBUKTogUHJvbWlzZTxUPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5zZXQpIHtcbiAgICB0cnkge1xuICAgICAgcmV0dXJuIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLnNldChrZXksIHZhbHVlKSk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB3cml0ZUxvY2FsU3RvcmFnZShrZXksIHZhbHVlKTtcbiAgcmV0dXJuIHZhbHVlO1xufVxuXG4vKiogRGVsZXRlcyBga2V5YCBmcm9tIHBsYXRmb3JtIHN0b3JhZ2UgKG9yIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrKS4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBkZWxldGVTdGF0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZGVsZXRlKSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PiBzdG9yYWdlLmRlbGV0ZShrZXkpKTtcbiAgICAgIHJldHVybjtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHRyeSB7XG4gICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnJlbW92ZUl0ZW0oa2V5KTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGluIG9wYXF1ZSBpZnJhbWVzLlxuICB9XG59XG5cbmZ1bmN0aW9uIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IHZvaWQge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgd3JpdGVMb2NhbFN0b3JhZ2Uob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGZvciAoY29uc3QgW2ssIHZdIG9mIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pKSB7XG4gICAgICBpZiAodiAhPT0gdW5kZWZpbmVkKSB3cml0ZUxvY2FsU3RvcmFnZShrLCB2KTtcbiAgICB9XG4gIH1cbn1cblxuYXN5bmMgZnVuY3Rpb24gcGVyc2lzdEF1dG9TYXZlUmVzdWx0KFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiBQcm9taXNlPHZvaWQ+IHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIGF3YWl0IHNhdmVTdGF0ZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KVxuICAgICAgICAuZmlsdGVyKChbLCB2XSkgPT4gdiAhPT0gdW5kZWZpbmVkKVxuICAgICAgICAubWFwKChbaywgdl0pID0+IHNhdmVTdGF0ZShrLCB2KSksXG4gICAgKTtcbiAgfVxufVxuXG4vKipcbiAqIFJlZ2lzdGVycyBhbiBhdXRvLXNhdmUgY2FsbGJhY2sgdXNpbmcgYHBpbGxvd2ZvcnQuc3RvcmFnZS5vbkF1dG9TYXZlYCB3aGVuXG4gKiBhdmFpbGFibGUsIG9yIGZhbGxzIGJhY2sgdG8gYHZpc2liaWxpdHljaGFuZ2VgLCBgcGFnZWhpZGVgLCBhbmQgYSBwZXJpb2RpY1xuICogdGltZXIgd3JpdGluZyB0aHJvdWdoIGBzYXZlU3RhdGVgLiBSZXR1cm5zIGB1bnN1YnNjcmliZSgpYC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHJlZ2lzdGVyQXV0b1NhdmUoXG4gIGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMgPSB7fSxcbik6ICgpID0+IHZvaWQge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8ub25BdXRvU2F2ZSAmJiAhdGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gc3RvcmFnZS5vbkF1dG9TYXZlKGFzeW5jIChyZWFzb24pID0+IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICAgICAgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICAgIC8vIE1pcnJvciB0byBsb2NhbFN0b3JhZ2UgKGNhdWdodCBuby1vcCBpbiByZWFsIFBpbGxvd2ZvcnQgZ2FtZSBpZnJhbWVzKVxuICAgICAgLy8gc28gaG9zdGxlc3MgaWZyYW1lcyBzdGlsbCBwZXJzaXN0IGlmIG5vIGVhcmxpZXIgcmVhZCB0aW1lZCBvdXQsIHdoaWxlXG4gICAgICAvLyByZXR1cm5pbmcgYGRhdGFgIHByZXNlcnZlcyBzdG9yYWdlLmpzJ3Mgc2V0QmF0Y2ggKyBmbHVzaEltbWVkaWF0ZS5cbiAgICAgIG1pcnJvckF1dG9TYXZlVG9Mb2NhbFN0b3JhZ2UoZGF0YSwgb3B0aW9ucyk7XG4gICAgICByZXR1cm4gZGF0YTtcbiAgICB9LCBvcHRpb25zKTtcbiAgfVxuXG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBjb25zdCBydW4gPSBhc3luYyAocmVhc29uOiBzdHJpbmcpID0+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICB0cnkge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgfSBjYXRjaCAoZXJyb3IpIHtcbiAgICAgIGNvbnNvbGUuZXJyb3IoJ1t3ZWIta2l0XSBhdXRvLXNhdmU6JywgZXJyb3IpO1xuICAgIH1cbiAgfTtcblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3QgbGlzdGVuZXJPcHRzID0ge3NpZ25hbDogYWJvcnQuc2lnbmFsfTtcbiAgY29uc3QgZG9jID0gKGdsb2JhbFRoaXMgYXMge2RvY3VtZW50PzogRG9jdW1lbnR9KS5kb2N1bWVudDtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgZG9jPy5hZGRFdmVudExpc3RlbmVyKFxuICAgICd2aXNpYmlsaXR5Y2hhbmdlJyxcbiAgICAoKSA9PiB7XG4gICAgICBpZiAoZG9jPy52aXNpYmlsaXR5U3RhdGUgPT09ICdoaWRkZW4nKSB2b2lkIHJ1bigndmlzaWJpbGl0eWNoYW5nZScpO1xuICAgIH0sXG4gICAgbGlzdGVuZXJPcHRzLFxuICApO1xuICB3aW4/LmFkZEV2ZW50TGlzdGVuZXIoJ3BhZ2VoaWRlJywgKCkgPT4gdm9pZCBydW4oJ3BhZ2VoaWRlJyksIGxpc3RlbmVyT3B0cyk7XG5cbiAgY29uc3QgcmF3SW50ZXJ2YWwgPSBvcHRpb25zLmludGVydmFsTXMgPz8gMTAwMDA7XG4gIGxldCB0aW1lcjogUmV0dXJuVHlwZTx0eXBlb2Ygc2V0SW50ZXJ2YWw+IHwgbnVsbCA9IG51bGw7XG4gIGlmIChOdW1iZXIuaXNGaW5pdGUocmF3SW50ZXJ2YWwpICYmIHJhd0ludGVydmFsID4gMCkge1xuICAgIGNvbnN0IGNsYW1wZWRNcyA9IE1hdGgubWF4KDEwMDAsIHJhd0ludGVydmFsKTtcbiAgICB0aW1lciA9IHNldEludGVydmFsKCgpID0+IHZvaWQgcnVuKCdpbnRlcnZhbCcpLCBjbGFtcGVkTXMpO1xuICB9XG5cbiAgcmV0dXJuICgpID0+IHtcbiAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgYWJvcnQuYWJvcnQoKTtcbiAgICBpZiAodGltZXIgIT09IG51bGwpIGNsZWFySW50ZXJ2YWwodGltZXIpO1xuICB9O1xufVxuXG4vKipcbiAqIFNob3dzIG9yIHVwZGF0ZXMgdG91Y2ggY29udHJvbHMgb24gcGhvbmVzLCBvciBoaWRlcyB0aGVtIHdoZW4gYG51bGxgLlxuICogU2FmZSBuby1vcCB3aGVuIHRoZSB0b3VjaC1nYW1lcGFkIHNjcmlwdCBpcyBub3QgbG9hZGVkLlxuICovXG5leHBvcnQgZnVuY3Rpb24gc2V0VG91Y2hDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQge1xuICB0cnkge1xuICAgIChcbiAgICAgIGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfVxuICAgICkucGlsbG93Zm9ydD8uZ2FtZXBhZD8uc2V0Q29udHJvbHMoY29udHJvbHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaWYgdG91Y2gtZ2FtZXBhZCBob3N0IHNjcmlwdCBpcyB1bmF2YWlsYWJsZS5cbiAgfVxufVxuIiwgIi8qKlxuICogQGZpbGVvdmVydmlldyBFbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIHBsdW1iaW5nIGZvciBQaWxsb3dmb3J0IFdlYiBnYW1lcy5cbiAqXG4gKiBIYW5kbGVzIGZpcnN0LWdlc3R1cmUgQXVkaW9Db250ZXh0IHVubG9jaywgaWZyYW1lLXNhZmUgYGZldGNoKHN0cmluZylgIGF1ZGlvXG4gKiBsb2FkaW5nLCBsb29waW5nIEJHTSB3aXRoIGNyb3NzZmFkZS9zdG9wLCByYXRlLWxpbWl0ZWQgb25lLXNob3QgU0ZYLCB2b2x1bWVcbiAqIGJ1c2VzLCBhbmQgb3B0aW9uYWwgbXV0ZSBwZXJzaXN0ZW5jZS4gQ29udGFpbnMgbm8gcHJlc2V0IHNvdW5kczsgZXhwb3Nlc1xuICogYGNvbnRleHRgIGFuZCBgc2Z4R2FpbmAvYGJnbUdhaW5gIHNvIGdhbWVzIHdpdGggY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMgY2FuXG4gKiBjb25uZWN0IGludG8gdGhlIHNhbWUgdW5sb2NrZWQsIG11dGUtYXdhcmUgYnVzLlxuICovXG5cbmltcG9ydCB7bG9hZFN0YXRlLCBzYXZlU3RhdGV9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuXG4vKiogT3B0aW9ucyBmb3IgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9PcHRpb25zIHtcbiAgLyoqIEluaXRpYWwgQkdNIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjUuICovXG4gIGJnbVZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgU0ZYIGJ1cyBnYWluIGluIFswLCAxXS4gRGVmYXVsdCAwLjguICovXG4gIHNmeFZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEluaXRpYWwgbXV0ZSBzdGF0ZSAob3ZlcnJpZGRlbiBpZiBgbXV0ZVN0b3JhZ2VLZXlgIGhhcyBhIHNhdmVkIHZhbHVlKS4gKi9cbiAgbXV0ZWQ/OiBib29sZWFuO1xuICAvKiogV2hlbiBzZXQsIGxvYWRzIGFuZCBwZXJzaXN0cyB0aGUgbXV0ZSBib29sZWFuIHVuZGVyIHRoaXMgc3RvcmFnZSBrZXkuICovXG4gIG11dGVTdG9yYWdlS2V5Pzogc3RyaW5nO1xuICAvKiogRGVmYXVsdCBtaW5pbXVtIG1zIGJldHdlZW4gaWRlbnRpY2FsIFNGWCBwbGF5cy4gRGVmYXVsdCA0MC4gKi9cbiAgZGVmYXVsdFNmeE1pbkdhcE1zPzogbnVtYmVyO1xuICAvKiogVGVzdCBob29rIGZvciBzdXBwbHlpbmcgYSBmYWtlIEF1ZGlvQ29udGV4dC4gKi9cbiAgY3JlYXRlQ29udGV4dD86ICgpID0+IEF1ZGlvQ29udGV4dDtcbiAgLyoqIFRlc3QgaG9vayBmb3IgdGhlIG1vbm90b25pYyBjbG9jayAobXMpLiBEZWZhdWx0cyB0byBgcGVyZm9ybWFuY2Uubm93YC4gKi9cbiAgbm93PzogKCkgPT4gbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheUJnbSgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBCZ21QbGF5T3B0aW9ucyB7XG4gIGxvb3A/OiBib29sZWFuO1xuICAvKiogUGVyLXRyYWNrIGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogT3B0aW9uYWwgZmFkZS1pbi9vdXQgZHVyYXRpb24gaW4gbXMuIERlZmF1bHQgMC4gKi9cbiAgZmFkZU1zPzogbnVtYmVyO1xufVxuXG4vKiogT3B0aW9ucyBmb3IgcGxheVNmeCgpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBTZnhQbGF5T3B0aW9ucyB7XG4gIC8qKiBQZXItcGxheSBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIEJhc2UgcGxheWJhY2sgcmF0ZS4gRGVmYXVsdCAxLiAqL1xuICByYXRlPzogbnVtYmVyO1xuICAvKiogUmFuZG9tIFx1MDBCMSBwbGF5YmFjayByYXRlIHNwcmVhZCAoZS5nLiAwLjA4IFx1MjE5MiBbcmF0ZS0wLjA4LCByYXRlKzAuMDhdKS4gKi9cbiAgaml0dGVyPzogbnVtYmVyO1xuICAvKiogTWluaW11bSBtcyBiZXR3ZWVuIHBsYXlzIG9mIHRoZSBzYW1lIGtleS4gRGVmYXVsdHMgdG8gYGRlZmF1bHRTZnhNaW5HYXBNc2AuICovXG4gIG1pbkdhcE1zPzogbnVtYmVyO1xufVxuXG4vKiogSGFuZGxlIHJldHVybmVkIGJ5IGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvTWFuYWdlciB7XG4gIC8qKiBVbmxvY2tlZCBBdWRpb0NvbnRleHQgKG51bGwgYmVmb3JlIGZpcnN0IHVubG9jayBvciB3aGVuIHVuc3VwcG9ydGVkKS4gKi9cbiAgcmVhZG9ubHkgY29udGV4dDogQXVkaW9Db250ZXh0IHwgbnVsbDtcbiAgLyoqIEJHTSBnYWluIGJ1cyBmb3IgY3VzdG9tIHJvdXRpbmcuICovXG4gIHJlYWRvbmx5IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIFNGWCBnYWluIGJ1cyBmb3IgY3VzdG9tIFdlYiBBdWRpbyBzeW50aHMuICovXG4gIHJlYWRvbmx5IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbDtcbiAgLyoqIExhemlseSBjcmVhdGVzIGFuZCByZXN1bWVzIHRoZSBBdWRpb0NvbnRleHQ7IHNhZmUgdG8gY2FsbCByZXBlYXRlZGx5LiAqL1xuICB1bmxvY2soKTogUHJvbWlzZTx2b2lkPjtcbiAgLyoqIFByZWxvYWRzIG5hbWVkIGF1ZGlvIFVSTHMgaW4gcGFyYWxsZWw7IG5ldmVyIHJlamVjdHMgb24gbWlzc2luZyBmaWxlcy4gKi9cbiAgbG9hZChcbiAgICB0cmFja3M6IFJlY29yZDxzdHJpbmcsIHN0cmluZyB8IFVSTD4sXG4gICk6IFByb21pc2U8e2xvYWRlZDogc3RyaW5nW107IGZhaWxlZDogc3RyaW5nW119PjtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgbG9vcGluZyBCR00uICovXG4gIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IEJnbVBsYXlPcHRpb25zKTogdm9pZDtcbiAgLyoqIFN0b3BzIGFjdGl2ZSBCR00gKHdpdGggb3B0aW9uYWwgZmFkZS1vdXQgaW4gbXMpLiAqL1xuICBzdG9wQmdtKGZhZGVNcz86IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGEgb25lLXNob3QgU0ZYLiAqL1xuICBwbGF5U2Z4KGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBTZnhQbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZDtcbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuO1xuICBpc011dGVkKCk6IGJvb2xlYW47XG4gIHNldEJnbVZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIHNldFNmeFZvbHVtZSh2b2x1bWU6IG51bWJlcik6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhdWRpbywgcmVtb3ZlcyBnZXN0dXJlIGxpc3RlbmVycywgYW5kIGNsb3NlcyB0aGUgQXVkaW9Db250ZXh0LiAqL1xuICBkaXNwb3NlKCk6IHZvaWQ7XG59XG5cbmZ1bmN0aW9uIGNsYW1wMDEodjogbnVtYmVyKTogbnVtYmVyIHtcbiAgcmV0dXJuIE51bWJlci5pc0Zpbml0ZSh2KSA/IE1hdGgubWluKDEsIE1hdGgubWF4KDAsIHYpKSA6IDA7XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHJlYWRTYXZlZE11dGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPGJvb2xlYW4gfCBudWxsPiB7XG4gIGNvbnN0IHZhbCA9IGF3YWl0IGxvYWRTdGF0ZTxib29sZWFuIHwgbnVsbD4oa2V5LCBudWxsKTtcbiAgcmV0dXJuIHR5cGVvZiB2YWwgPT09ICdib29sZWFuJyA/IHZhbCA6IG51bGw7XG59XG5cbmZ1bmN0aW9uIHdyaXRlU2F2ZWRNdXRlKGtleTogc3RyaW5nLCBtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICB2b2lkIHNhdmVTdGF0ZShrZXksIG11dGVkKTtcbn1cblxuLyoqIENyZWF0ZXMgYW4gZW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBtYW5hZ2VyIHdpdGggYXV0b21hdGljIGdlc3R1cmUgdW5sb2NrLiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNyZWF0ZUF1ZGlvKG9wdGlvbnM6IEF1ZGlvT3B0aW9ucyA9IHt9KTogQXVkaW9NYW5hZ2VyIHtcbiAgbGV0IGJnbVZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5iZ21Wb2x1bWUgPz8gMC41KTtcbiAgbGV0IHNmeFZvbHVtZSA9IGNsYW1wMDEob3B0aW9ucy5zZnhWb2x1bWUgPz8gMC44KTtcbiAgbGV0IG11dGVkID0gQm9vbGVhbihvcHRpb25zLm11dGVkID8/IGZhbHNlKTtcbiAgY29uc3QgbXV0ZVN0b3JhZ2VLZXkgPSBvcHRpb25zLm11dGVTdG9yYWdlS2V5O1xuICBjb25zdCBkZWZhdWx0U2Z4TWluR2FwTXMgPSBNYXRoLm1heCgwLCBvcHRpb25zLmRlZmF1bHRTZnhNaW5HYXBNcyA/PyA0MCk7XG4gIGNvbnN0IG5vdyA9IG9wdGlvbnMubm93ID8/ICgoKSA9PiBwZXJmb3JtYW5jZS5ub3coKSk7XG5cbiAgbGV0IGN0eDogQXVkaW9Db250ZXh0IHwgbnVsbCA9IG51bGw7XG4gIGxldCBtYXN0ZXJHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IHNmeEdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBkaXNwb3NlZCA9IGZhbHNlO1xuICBsZXQgbXV0ZUV4cGxpY2l0bHlTZXQgPSBmYWxzZTtcblxuICBjb25zdCByYXdCeXRlcyA9IG5ldyBNYXA8c3RyaW5nLCBBcnJheUJ1ZmZlcj4oKTtcbiAgY29uc3QgZGVjb2RlZCA9IG5ldyBNYXA8c3RyaW5nLCBBdWRpb0J1ZmZlcj4oKTtcbiAgY29uc3QgcGVuZGluZ0xvYWRzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8dm9pZD4+KCk7XG4gIGNvbnN0IHJlZ2lzdGVyZWRLZXlzID0gbmV3IFNldDxzdHJpbmc+KCk7XG4gIGNvbnN0IHBlbmRpbmdEZWNvZGVzID0gbmV3IE1hcDxzdHJpbmcsIFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPj4oKTtcbiAgY29uc3QgbGFzdFNmeEF0ID0gbmV3IE1hcDxzdHJpbmcsIG51bWJlcj4oKTtcblxuICBsZXQgY3VycmVudEJnbToge1xuICAgIGtleTogc3RyaW5nO1xuICAgIHNvdXJjZTogQXVkaW9CdWZmZXJTb3VyY2VOb2RlO1xuICAgIGdhaW46IEdhaW5Ob2RlO1xuICB9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBwZW5kaW5nQmdtOiB7a2V5OiBzdHJpbmc7IG9wdHM6IEJnbVBsYXlPcHRpb25zfSB8IG51bGwgPSBudWxsO1xuICBsZXQgbG9hZGluZ0JnbUtleTogc3RyaW5nIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HZW5lcmF0aW9uID0gMDtcblxuICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHtcbiAgICB2b2lkIHJlYWRTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXkpLnRoZW4oKHNhdmVkKSA9PiB7XG4gICAgICBpZiAoIWRpc3Bvc2VkICYmICFtdXRlRXhwbGljaXRseVNldCAmJiBzYXZlZCAhPT0gbnVsbCkge1xuICAgICAgICBtdXRlZCA9IHNhdmVkO1xuICAgICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHN5bmNHYWlucygpOiB2b2lkIHtcbiAgICBpZiAobWFzdGVyR2FpbikgbWFzdGVyR2Fpbi5nYWluLnZhbHVlID0gbXV0ZWQgPyAwIDogMTtcbiAgICBpZiAoYmdtR2FpbikgYmdtR2Fpbi5nYWluLnZhbHVlID0gYmdtVm9sdW1lO1xuICAgIGlmIChzZnhHYWluKSBzZnhHYWluLmdhaW4udmFsdWUgPSBzZnhWb2x1bWU7XG4gIH1cblxuICBmdW5jdGlvbiBlbnN1cmVDb250ZXh0KCk6IEF1ZGlvQ29udGV4dCB8IG51bGwge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKGN0eCkgcmV0dXJuIGN0eDtcbiAgICBjb25zdCBjdG9yID1cbiAgICAgIG9wdGlvbnMuY3JlYXRlQ29udGV4dCA/P1xuICAgICAgKCgpID0+IHtcbiAgICAgICAgY29uc3QgQXVkaW9DdHggPVxuICAgICAgICAgIGdsb2JhbFRoaXMuQXVkaW9Db250ZXh0ID8/XG4gICAgICAgICAgKGdsb2JhbFRoaXMgYXMge3dlYmtpdEF1ZGlvQ29udGV4dD86IHR5cGVvZiBBdWRpb0NvbnRleHR9KVxuICAgICAgICAgICAgLndlYmtpdEF1ZGlvQ29udGV4dDtcbiAgICAgICAgaWYgKCFBdWRpb0N0eCkgdGhyb3cgbmV3IEVycm9yKCdBdWRpb0NvbnRleHQgdW5hdmFpbGFibGUnKTtcbiAgICAgICAgcmV0dXJuIG5ldyBBdWRpb0N0eCgpO1xuICAgICAgfSk7XG4gICAgdHJ5IHtcbiAgICAgIGN0eCA9IGN0b3IoKTtcbiAgICAgIG1hc3RlckdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBzZnhHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIHNmeEdhaW4uY29ubmVjdChtYXN0ZXJHYWluKTtcbiAgICAgIG1hc3RlckdhaW4uY29ubmVjdChjdHguZGVzdGluYXRpb24pO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0gY2F0Y2gge1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIGZldGNoQnl0ZXModXJsOiBzdHJpbmcgfCBVUkwpOiBQcm9taXNlPEFycmF5QnVmZmVyIHwgbnVsbD4ge1xuICAgIHRyeSB7XG4gICAgICAvLyBQbGFpbiBzdHJpbmcgZmV0Y2goKSB3b3JrcyBpbnNpZGUgdGhlIGJsb2I6IHByZXZpZXcgaWZyYW1lIGJyaWRnZS5cbiAgICAgIGNvbnN0IHJlcyA9IGF3YWl0IGZldGNoKFN0cmluZyh1cmwpKTtcbiAgICAgIGlmICghcmVzLm9rKSByZXR1cm4gbnVsbDtcbiAgICAgIHJldHVybiBhd2FpdCByZXMuYXJyYXlCdWZmZXIoKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHJldHVybiBudWxsO1xuICAgIH1cbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHJlc29sdmVCdWZmZXIoa2V5T3JVcmw6IHN0cmluZyk6IFByb21pc2U8QXVkaW9CdWZmZXIgfCBudWxsPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjYWNoZWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgaWYgKGNhY2hlZCkgcmV0dXJuIGNhY2hlZDtcbiAgICBjb25zdCBpbmZsaWdodCA9IHBlbmRpbmdEZWNvZGVzLmdldChrZXlPclVybCk7XG4gICAgaWYgKGluZmxpZ2h0KSByZXR1cm4gaW5mbGlnaHQ7XG5cbiAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGNvbnN0IHBlbmRpbmdMb2FkID0gcGVuZGluZ0xvYWRzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmIChwZW5kaW5nTG9hZCkge1xuICAgICAgICAgIGF3YWl0IHBlbmRpbmdMb2FkO1xuICAgICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgYWZ0ZXJMb2FkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmIChhZnRlckxvYWQpIHJldHVybiBhZnRlckxvYWQ7XG4gICAgICAgIH1cbiAgICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICAgIGlmICghYXVkaW9DdHgpIHJldHVybiBudWxsO1xuICAgICAgICBsZXQgYnl0ZXMgPSByYXdCeXRlcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAoIWJ5dGVzKSB7XG4gICAgICAgICAgaWYgKHJlZ2lzdGVyZWRLZXlzLmhhcyhrZXlPclVybCkpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGZldGNoZWQgPSBhd2FpdCBmZXRjaEJ5dGVzKGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoIWZldGNoZWQgfHwgZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGJ5dGVzID0gZmV0Y2hlZDtcbiAgICAgICAgfVxuICAgICAgICAvLyBTbGljZSBzbyBkZWNvZGVBdWRpb0RhdGEgZGV0YWNoaW5nIHRoZSBidWZmZXIgZG9lcyBub3QgY29ycnVwdCBjYWNoZS5cbiAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgYXVkaW9DdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgZGVjb2RlZC5zZXQoa2V5T3JVcmwsIGJ1Zik7XG4gICAgICAgIHJldHVybiBidWY7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmF3Qnl0ZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgICAgcmV0dXJuIG51bGw7XG4gICAgICB9IGZpbmFsbHkge1xuICAgICAgICBwZW5kaW5nRGVjb2Rlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgfVxuICAgIH0pKCk7XG4gICAgcGVuZGluZ0RlY29kZXMuc2V0KGtleU9yVXJsLCB0YXNrKTtcbiAgICByZXR1cm4gdGFzaztcbiAgfVxuXG4gIGZ1bmN0aW9uIHN0b3BCZ20oZmFkZU1zID0gMCk6IHZvaWQge1xuICAgIGJnbUdlbmVyYXRpb24rKztcbiAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICBpZiAoIWN1cnJlbnRCZ20pIHJldHVybjtcbiAgICBjb25zdCBhY3RpdmUgPSBjdXJyZW50QmdtO1xuICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgIHRyeSB7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBjdHggJiYgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmNhbmNlbFNjaGVkdWxlZFZhbHVlcz8uKHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oYWN0aXZlLmdhaW4uZ2Fpbi52YWx1ZSwgdCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AodCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKCk7XG4gICAgICB9XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBTb3VyY2UgbWF5IGFscmVhZHkgaGF2ZSBlbmRlZC5cbiAgICB9XG4gIH1cblxuICBmdW5jdGlvbiBzdGFydEJnbU5vdyhrZXk6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMsIGdlbjogbnVtYmVyKTogdm9pZCB7XG4gICAgbG9hZGluZ0JnbUtleSA9IGtleTtcbiAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5KS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgIGlmIChnZW4gPT09IGJnbUdlbmVyYXRpb24gJiYgbG9hZGluZ0JnbUtleSA9PT0ga2V5KSB7XG4gICAgICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgICAgfVxuICAgICAgaWYgKGRpc3Bvc2VkIHx8IGdlbiAhPT0gYmdtR2VuZXJhdGlvbiB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIWJnbUdhaW4pIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgaWYgKGN0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgICAgcGVuZGluZ0JnbSA9IHtrZXksIG9wdHN9O1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHRhcmdldFZvbCA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgc291cmNlLmxvb3AgPSBvcHRzLmxvb3AgPz8gdHJ1ZTtcbiAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KGJnbUdhaW4pO1xuICAgICAgY29uc3QgZmFkZU1zID0gTWF0aC5tYXgoMCwgb3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgICBpZiAoZmFkZU1zID4gMCAmJiBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lPy4oMCwgdCk7XG4gICAgICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSh0YXJnZXRWb2wsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IHRhcmdldFZvbDtcbiAgICAgIH1cbiAgICAgIHNvdXJjZS5vbmVuZGVkID0gKCkgPT4ge1xuICAgICAgICBpZiAoY3VycmVudEJnbT8uc291cmNlID09PSBzb3VyY2UpIHtcbiAgICAgICAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICAgICAgfVxuICAgICAgfTtcbiAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgY3VycmVudEJnbSA9IHtrZXksIHNvdXJjZSwgZ2Fpbn07XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zID0ge30pOiB2b2lkIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBpZiAoY3VycmVudEJnbT8ua2V5ID09PSBrZXlPclVybCB8fCBsb2FkaW5nQmdtS2V5ID09PSBrZXlPclVybCkgcmV0dXJuO1xuICAgIHN0b3BCZ20ob3B0cy5mYWRlTXMgPz8gMCk7XG4gICAgY29uc3QgZ2VuID0gKytiZ21HZW5lcmF0aW9uO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICBwZW5kaW5nQmdtID0ge2tleToga2V5T3JVcmwsIG9wdHN9O1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBzdGFydEJnbU5vdyhrZXlPclVybCwgb3B0cywgZ2VuKTtcbiAgfVxuXG4gIGFzeW5jIGZ1bmN0aW9uIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm47XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgdHJ5IHtcbiAgICAgICAgYXdhaXQgYXVkaW9DdHgucmVzdW1lKCk7XG4gICAgICB9IGNhdGNoIHtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdydW5uaW5nJykge1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGlmIChwZW5kaW5nQmdtICYmICFkaXNwb3NlZCkge1xuICAgICAgICBjb25zdCB7a2V5LCBvcHRzfSA9IHBlbmRpbmdCZ207XG4gICAgICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgICAgICBzdGFydEJnbU5vdyhrZXksIG9wdHMsIGJnbUdlbmVyYXRpb24pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBpZiAod2luPy5hZGRFdmVudExpc3RlbmVyKSB7XG4gICAgY29uc3Qgb25HZXN0dXJlID0gKCkgPT4ge1xuICAgICAgdm9pZCB1bmxvY2soKTtcbiAgICB9O1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdwb2ludGVyZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ2tleWRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICB9XG5cbiAgcmV0dXJuIHtcbiAgICBnZXQgY29udGV4dCgpIHtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSxcbiAgICBnZXQgYmdtR2FpbigpIHtcbiAgICAgIHJldHVybiBiZ21HYWluO1xuICAgIH0sXG4gICAgZ2V0IHNmeEdhaW4oKSB7XG4gICAgICByZXR1cm4gc2Z4R2FpbjtcbiAgICB9LFxuICAgIHVubG9jayxcbiAgICBhc3luYyBsb2FkKHRyYWNrcykge1xuICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4ge2xvYWRlZDogW10sIGZhaWxlZDogT2JqZWN0LmtleXModHJhY2tzKX07XG4gICAgICBjb25zdCBsb2FkZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBjb25zdCBmYWlsZWQ6IHN0cmluZ1tdID0gW107XG4gICAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgICAgT2JqZWN0LmVudHJpZXModHJhY2tzKS5tYXAoKFtrZXksIHVybF0pID0+IHtcbiAgICAgICAgICByZWdpc3RlcmVkS2V5cy5hZGQoa2V5KTtcbiAgICAgICAgICBjb25zdCB0YXNrID0gKGFzeW5jICgpID0+IHtcbiAgICAgICAgICAgIGNvbnN0IGJ5dGVzID0gYXdhaXQgZmV0Y2hCeXRlcyh1cmwpO1xuICAgICAgICAgICAgaWYgKCFieXRlcyB8fCBkaXNwb3NlZCkge1xuICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICBpZiAoY3R4KSB7XG4gICAgICAgICAgICAgIHRyeSB7XG4gICAgICAgICAgICAgICAgY29uc3QgYnVmID0gYXdhaXQgY3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgICAgICAgICAgaWYgKGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICAgIH1cbiAgICAgICAgICAgICAgICBkZWNvZGVkLnNldChrZXksIGJ1Zik7XG4gICAgICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH0gY2F0Y2gge1xuICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICByYXdCeXRlcy5zZXQoa2V5LCBieXRlcyk7XG4gICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgIH0pKCk7XG4gICAgICAgICAgY29uc3QgdHJhY2tlZCA9IHRhc2suZmluYWxseSgoKSA9PiB7XG4gICAgICAgICAgICBpZiAocGVuZGluZ0xvYWRzLmdldChrZXkpID09PSB0cmFja2VkKSB7XG4gICAgICAgICAgICAgIHBlbmRpbmdMb2Fkcy5kZWxldGUoa2V5KTtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICB9KTtcbiAgICAgICAgICBwZW5kaW5nTG9hZHMuc2V0KGtleSwgdHJhY2tlZCk7XG4gICAgICAgICAgcmV0dXJuIHRyYWNrZWQ7XG4gICAgICAgIH0pLFxuICAgICAgKTtcbiAgICAgIHJldHVybiB7bG9hZGVkLCBmYWlsZWR9O1xuICAgIH0sXG4gICAgcGxheUJnbSxcbiAgICBzdG9wQmdtLFxuICAgIHBsYXlTZngoa2V5T3JVcmwsIG9wdHMgPSB7fSkge1xuICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkKSByZXR1cm47XG4gICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgIGlmICghYXVkaW9DdHggfHwgYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnIHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICBjb25zdCBtaW5HYXAgPSBvcHRzLm1pbkdhcE1zID8/IGRlZmF1bHRTZnhNaW5HYXBNcztcbiAgICAgIGNvbnN0IHQgPSBub3coKTtcbiAgICAgIGNvbnN0IHByZXYgPSBsYXN0U2Z4QXQuZ2V0KGtleU9yVXJsKTtcbiAgICAgIGlmIChtaW5HYXAgPiAwICYmIHByZXYgIT09IHVuZGVmaW5lZCAmJiB0IC0gcHJldiA8IG1pbkdhcCkgcmV0dXJuO1xuICAgICAgbGFzdFNmeEF0LnNldChrZXlPclVybCwgdCk7XG5cbiAgICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXlPclVybCkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCB8fCAhYnVmZmVyIHx8ICFjdHggfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgICAgY29uc3QgYmFzZVJhdGUgPSBvcHRzLnJhdGUgPz8gMTtcbiAgICAgICAgY29uc3Qgaml0dGVyID0gb3B0cy5qaXR0ZXIgPz8gMDtcbiAgICAgICAgaWYgKHNvdXJjZS5wbGF5YmFja1JhdGUpIHtcbiAgICAgICAgICBzb3VyY2UucGxheWJhY2tSYXRlLnZhbHVlID1cbiAgICAgICAgICAgIGppdHRlciA+IDBcbiAgICAgICAgICAgICAgPyBNYXRoLm1heCgwLjI1LCBiYXNlUmF0ZSArIChNYXRoLnJhbmRvbSgpICogMiAtIDEpICogaml0dGVyKVxuICAgICAgICAgICAgICA6IGJhc2VSYXRlO1xuICAgICAgICB9XG4gICAgICAgIGdhaW4uZ2Fpbi52YWx1ZSA9IGNsYW1wMDEob3B0cy52b2x1bWUgPz8gMSk7XG4gICAgICAgIHNvdXJjZS5jb25uZWN0KGdhaW4pO1xuICAgICAgICBnYWluLmNvbm5lY3Qoc2Z4R2Fpbik7XG4gICAgICAgIHNvdXJjZS5zdGFydCgpO1xuICAgICAgfSk7XG4gICAgfSxcbiAgICBzZXRNdXRlZChuZXh0KSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9IEJvb2xlYW4obmV4dCk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICB9LFxuICAgIHRvZ2dsZU11dGUoKSB7XG4gICAgICBtdXRlRXhwbGljaXRseVNldCA9IHRydWU7XG4gICAgICBtdXRlZCA9ICFtdXRlZDtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgICAgcmV0dXJuIG11dGVkO1xuICAgIH0sXG4gICAgaXNNdXRlZDogKCkgPT4gbXV0ZWQsXG4gICAgc2V0QmdtVm9sdW1lKHZvbHVtZSkge1xuICAgICAgYmdtVm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBzZXRTZnhWb2x1bWUodm9sdW1lKSB7XG4gICAgICBzZnhWb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIGRpc3Bvc2UoKSB7XG4gICAgICBkaXNwb3NlZCA9IHRydWU7XG4gICAgICBzdG9wQmdtKCk7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgY29uc3QgdG9DbG9zZSA9IGN0eDtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICBtYXN0ZXJHYWluID0gbnVsbDtcbiAgICAgIGJnbUdhaW4gPSBudWxsO1xuICAgICAgc2Z4R2FpbiA9IG51bGw7XG4gICAgICB2b2lkIHRvQ2xvc2U/LmNsb3NlPy4oKS5jYXRjaCgoKSA9PiB7fSk7XG4gICAgfSxcbiAgfTtcbn1cbiIsICJpbXBvcnQgeyBjcmVhdGVBdWRpbywgdHlwZSBBdWRpb01hbmFnZXIgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L2F1ZGlvJztcblxuY29uc3QgVFJBQ0tTOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICBiZ206ICdhc3NldHMvYXVkaW8vbWVkaWV2YWxfa2l0Y2hlbl9iZ20ubXAzJyxcbiAgcG91cjogJ2Fzc2V0cy9hdWRpby9wb3VyX2xpcXVpZC53YXYnLFxuICBjbGluazogJ2Fzc2V0cy9hdWRpby9jbGlua19jb3BwZXIud2F2JyxcbiAgc2l6emxlOiAnYXNzZXRzL2F1ZGlvL3NpenpsZV9zcGlsbC53YXYnLFxuICBjaGltZTogJ2Fzc2V0cy9hdWRpby9ldGNoaW5nX2NoaW1lLndhdicsXG4gIGZhbmZhcmU6ICdhc3NldHMvYXVkaW8vdGFzdGVyX2ZhbmZhcmUud2F2JyxcbiAgZ3J1bWJsZTogJ2Fzc2V0cy9hdWRpby9jaGVmX2dydW1ibGUud2F2JyxcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2JyxcbiAgZW1wdHk6ICdhc3NldHMvYXVkaW8vZW1wdHlfc3BsYXNoLndhdicsXG59O1xuXG5leHBvcnQgY2xhc3MgS2l0Y2hlbkF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1Byb21pc2U6IFByb21pc2U8dm9pZD4gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjc4LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdyb3lhbF9icm90aF9tZWFzdXJlX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgdW5sb2NrQW5kU3RhcnRCZ20oKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHtcbiAgICAgIGlmICghdGhpcy5sb2FkaW5nUHJvbWlzZSkge1xuICAgICAgICB0aGlzLmxvYWRpbmdQcm9taXNlID0gdGhpcy5tYW5hZ2VyXG4gICAgICAgICAgLmxvYWQoVFJBQ0tTKVxuICAgICAgICAgIC50aGVuKCgpID0+IHtcbiAgICAgICAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5jYXRjaCgoKSA9PiB7XG4gICAgICAgICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICBhd2FpdCB0aGlzLmxvYWRpbmdQcm9taXNlO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmxvYWRpbmdQcm9taXNlKSB7XG4gICAgICB0aGlzLmxvYWRpbmdQcm9taXNlID0gdGhpcy5tYW5hZ2VyXG4gICAgICAgIC5sb2FkKFRSQUNLUylcbiAgICAgICAgLnRoZW4oKCkgPT4ge1xuICAgICAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgfSlcbiAgICAgICAgLmNhdGNoKCgpID0+IHtcbiAgICAgICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5UG91cigpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgncG91cicsIHsgdm9sdW1lOiAwLjc1LCBqaXR0ZXI6IDAuMDggfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaW5rKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdjbGluaycsIHsgdm9sdW1lOiAwLjU1LCBqaXR0ZXI6IDAuMSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U2l6emxlKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdzaXp6bGUnLCB7IHZvbHVtZTogMC44NSwgaml0dGVyOiAwLjA1IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlDaGltZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnY2hpbWUnLCB7IHZvbHVtZTogMC43Miwgaml0dGVyOiAwLjAzIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlGYW5mYXJlKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci5wbGF5U2Z4KCdmYW5mYXJlJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5R3J1bWJsZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnZ3J1bWJsZScsIHsgdm9sdW1lOiAwLjc4IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlDbGljaygpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjA2IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlFbXB0eSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeCgnZW1wdHknLCB7IHZvbHVtZTogMC42NSwgaml0dGVyOiAwLjA4IH0pO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3Qga2l0Y2hlbkF1ZGlvID0gbmV3IEtpdGNoZW5BdWRpbygpO1xuIiwgImltcG9ydCB0eXBlIHsgUmVjaXBlT3JkZXIsIFZlc3NlbENvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ1VQU19QRVJfUElOVCA9IDI7XG5leHBvcnQgY29uc3QgQ1VQU19QRVJfUVVBUlQgPSA0O1xuZXhwb3J0IGNvbnN0IENVUFNfUEVSX0dBTExPTiA9IDE2O1xuXG5leHBvcnQgY29uc3QgVkVTU0VMX0NPTkZJR1M6IFZlc3NlbENvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6ICdrZXR0bGUnLFxuICAgIGxhYmVsOiAnQnJvdGggS2V0dGxlJyxcbiAgICBzaG9ydFVuaXQ6ICdcdTIyMUUgQnJvdGgnLFxuICAgIGNhcGFjaXR5Q3VwczogOTk5LFxuICAgIHRleHR1cmVLZXk6ICdicm90aF9rZXR0bGUnLFxuICAgIGlzU291cmNlOiB0cnVlLFxuICAgIGxpcXVpZFJlY3Q6IHsgeDogMC4yNiwgeTogMC40MiwgdzogMC40OCwgaDogMC4wOCB9LFxuICAgIGV0Y2hpbmdzOiBbXSxcbiAgfSxcbiAge1xuICAgIGlkOiAnZ2FsbG9uJyxcbiAgICBsYWJlbDogJ0dhbGxvbiBKdWcnLFxuICAgIHNob3J0VW5pdDogJzEgZ2FsICgxNiBjKScsXG4gICAgY2FwYWNpdHlDdXBzOiAxNixcbiAgICB0ZXh0dXJlS2V5OiAnZ2FsbG9uX2p1ZycsXG4gICAgbGlxdWlkUmVjdDogeyB4OiAwLjMwLCB5OiAwLjQwLCB3OiAwLjMyLCBoOiAwLjUwIH0sXG4gICAgZXRjaGluZ3M6IFtcbiAgICAgIHsgY3VwczogNCwgbGFiZWw6ICcxIHF0JyB9LFxuICAgICAgeyBjdXBzOiA4LCBsYWJlbDogJzIgcXQnIH0sXG4gICAgICB7IGN1cHM6IDEyLCBsYWJlbDogJzMgcXQnIH0sXG4gICAgICB7IGN1cHM6IDE2LCBsYWJlbDogJzEgZ2FsJyB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ3F1YXJ0JyxcbiAgICBsYWJlbDogJ1F1YXJ0IFBpdGNoZXInLFxuICAgIHNob3J0VW5pdDogJzEgcXQgKDQgYyknLFxuICAgIGNhcGFjaXR5Q3VwczogNCxcbiAgICB0ZXh0dXJlS2V5OiAncXVhcnRfcGl0Y2hlcicsXG4gICAgbGlxdWlkUmVjdDogeyB4OiAwLjM5LCB5OiAwLjUzLCB3OiAwLjI4LCBoOiAwLjM5IH0sXG4gICAgZXRjaGluZ3M6IFtcbiAgICAgIHsgY3VwczogMSwgbGFiZWw6ICcxIGMnIH0sXG4gICAgICB7IGN1cHM6IDIsIGxhYmVsOiAnMSBwdCcgfSxcbiAgICAgIHsgY3VwczogMywgbGFiZWw6ICczIGMnIH0sXG4gICAgICB7IGN1cHM6IDQsIGxhYmVsOiAnMSBxdCcgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6ICdwaW50JyxcbiAgICBsYWJlbDogJ1BpbnQgTXVnJyxcbiAgICBzaG9ydFVuaXQ6ICcxIHB0ICgyIGMpJyxcbiAgICBjYXBhY2l0eUN1cHM6IDIsXG4gICAgdGV4dHVyZUtleTogJ3BpbnRfbXVnJyxcbiAgICBsaXF1aWRSZWN0OiB7IHg6IDAuMTIsIHk6IDAuNTQsIHc6IDAuNTIsIGg6IDAuMzggfSxcbiAgICBldGNoaW5nczogW1xuICAgICAgeyBjdXBzOiAxLCBsYWJlbDogJzEgYycgfSxcbiAgICAgIHsgY3VwczogMiwgbGFiZWw6ICcxIHB0JyB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2N1cCcsXG4gICAgbGFiZWw6ICdDdXAgTGFkbGUnLFxuICAgIHNob3J0VW5pdDogJzEgYycsXG4gICAgY2FwYWNpdHlDdXBzOiAxLFxuICAgIHRleHR1cmVLZXk6ICdjdXBfbGFkbGUnLFxuICAgIGxpcXVpZFJlY3Q6IHsgeDogMC4xOCwgeTogMC43MiwgdzogMC42NCwgaDogMC4yMSB9LFxuICAgIGV0Y2hpbmdzOiBbeyBjdXBzOiAxLCBsYWJlbDogJzEgYycgfV0sXG4gIH0sXG4gIHtcbiAgICBpZDogJ2NhdWxkcm9uJyxcbiAgICBsYWJlbDogJ1JveWFsIENhdWxkcm9uJyxcbiAgICBzaG9ydFVuaXQ6ICdUYXJnZXQnLFxuICAgIGNhcGFjaXR5Q3VwczogMjQsXG4gICAgdGV4dHVyZUtleTogJ3JveWFsX2NhdWxkcm9uJyxcbiAgICBpc1RhcmdldDogdHJ1ZSxcbiAgICBsaXF1aWRSZWN0OiB7IHg6IDAuMzAsIHk6IDAuNTUsIHc6IDAuNDAsIGg6IDAuMjUgfSxcbiAgICBldGNoaW5nczogW1xuICAgICAgeyBjdXBzOiA0LCBsYWJlbDogJzEgcXQnIH0sXG4gICAgICB7IGN1cHM6IDgsIGxhYmVsOiAnMiBxdCcgfSxcbiAgICAgIHsgY3VwczogMTIsIGxhYmVsOiAnMyBxdCcgfSxcbiAgICAgIHsgY3VwczogMTYsIGxhYmVsOiAnMSBnYWwnIH0sXG4gICAgICB7IGN1cHM6IDIwLCBsYWJlbDogJzUgcXQnIH0sXG4gICAgICB7IGN1cHM6IDI0LCBsYWJlbDogJzYgcXQnIH0sXG4gICAgXSxcbiAgfSxcbl07XG5cbmludGVyZmFjZSBDdXJhdGVkUmVjaXBlIHtcbiAgZGlzaE5hbWU6IHN0cmluZztcbiAgZXhwcmVzc2lvbjogc3RyaW5nO1xuICB0YXJnZXRDdXBzOiBudW1iZXI7XG4gIHRpZXI6IG51bWJlcjtcbiAgaGludDogc3RyaW5nO1xufVxuXG5jb25zdCBDVVJBVEVEX1JFQ0lQRVM6IEN1cmF0ZWRSZWNpcGVbXSA9IFtcbiAgLy8gVGllciAxOiBEaXJlY3QgY29udmVyc2lvbnNcbiAge1xuICAgIGRpc2hOYW1lOiAnR29sZGVuIFR1cm5pcCBDb25zb21tZScsXG4gICAgZXhwcmVzc2lvbjogJzEgcXQgKyAxIHB0JyxcbiAgICB0YXJnZXRDdXBzOiA2LFxuICAgIHRpZXI6IDEsXG4gICAgaGludDogJzEgcXQgPSA0IGMsIDEgcHQgPSAyIGMnLFxuICB9LFxuICB7XG4gICAgZGlzaE5hbWU6IFwiS2luZydzIEJhcmxleSBCcm90aFwiLFxuICAgIGV4cHJlc3Npb246ICcyIHF0JyxcbiAgICB0YXJnZXRDdXBzOiA4LFxuICAgIHRpZXI6IDEsXG4gICAgaGludDogJ0VhY2ggcXVhcnQgaG9sZHMgNCBjdXBzJyxcbiAgfSxcbiAge1xuICAgIGRpc2hOYW1lOiAnSGVhcnRoc2lkZSBPbmlvbiBCaXNxdWUnLFxuICAgIGV4cHJlc3Npb246ICczIHB0JyxcbiAgICB0YXJnZXRDdXBzOiA2LFxuICAgIHRpZXI6IDEsXG4gICAgaGludDogJ0VhY2ggcGludCBob2xkcyAyIGN1cHMnLFxuICB9LFxuICB7XG4gICAgZGlzaE5hbWU6ICdIb25leWVkIENhcnJvdCBTb3VwJyxcbiAgICBleHByZXNzaW9uOiAnMSBxdCArIDMgYycsXG4gICAgdGFyZ2V0Q3VwczogNyxcbiAgICB0aWVyOiAxLFxuICAgIGhpbnQ6ICcxIHF0ID0gNCBjLCBwbHVzIDMgbW9yZSBjdXBzJyxcbiAgfSxcbiAgLy8gVGllciAyOiBNaXhlZCBhZGRpdGlvbnNcbiAge1xuICAgIGRpc2hOYW1lOiBcIkR1a2UncyBNdXNocm9vbSBDaG93ZGVyXCIsXG4gICAgZXhwcmVzc2lvbjogJzIgcXQgKyAxIHB0ICsgMSBjJyxcbiAgICB0YXJnZXRDdXBzOiAxMSxcbiAgICB0aWVyOiAyLFxuICAgIGhpbnQ6ICcyIHF0ID0gOCBjLCAxIHB0ID0gMiBjLCArIDEgYycsXG4gIH0sXG4gIHtcbiAgICBkaXNoTmFtZTogXCJLbmlnaHQncyBNYXJyb3cgU3Rld1wiLFxuICAgIGV4cHJlc3Npb246ICczIHF0ICsgMiBjJyxcbiAgICB0YXJnZXRDdXBzOiAxNCxcbiAgICB0aWVyOiAyLFxuICAgIGhpbnQ6ICczIHF0ID0gMTIgYywgcGx1cyAyIGN1cHMnLFxuICB9LFxuICB7XG4gICAgZGlzaE5hbWU6ICdSb3lhbCBTYWZmcm9uIFZlbG91dGUnLFxuICAgIGV4cHJlc3Npb246ICcxIGdhbCArIDEgcXQnLFxuICAgIHRhcmdldEN1cHM6IDIwLFxuICAgIHRpZXI6IDIsXG4gICAgaGludDogJzEgZ2FsID0gMTYgYywgMSBxdCA9IDQgYycsXG4gIH0sXG4gIHtcbiAgICBkaXNoTmFtZTogXCJRdWVlbidzIEhlcmIgUG90YWdlXCIsXG4gICAgZXhwcmVzc2lvbjogJzEgcXQgKyAzIHB0ICsgMSBjJyxcbiAgICB0YXJnZXRDdXBzOiAxMSxcbiAgICB0aWVyOiAyLFxuICAgIGhpbnQ6ICcxIHF0ID0gNCBjLCAzIHB0ID0gNiBjLCArIDEgYycsXG4gIH0sXG4gIC8vIFRpZXIgMzogU3VidHJhY3Rpb24gJiB0cmFkaW5nXG4gIHtcbiAgICBkaXNoTmFtZTogXCJCYXJvbidzIFNwaWNlZCBTdG9ja1wiLFxuICAgIGV4cHJlc3Npb246ICcxIGdhbCAtIDEgcXQnLFxuICAgIHRhcmdldEN1cHM6IDEyLFxuICAgIHRpZXI6IDMsXG4gICAgaGludDogJ0ZpbGwgMSBnYWwsIHBvdXIgb3V0IDEgcXQgaW50byB0aGUgcGl0Y2hlciEnLFxuICB9LFxuICB7XG4gICAgZGlzaE5hbWU6ICdDYXN0bGUgUm9zZWhpcCBTb3VwJyxcbiAgICBleHByZXNzaW9uOiAnMSBnYWwgLSAzIHB0JyxcbiAgICB0YXJnZXRDdXBzOiAxMCxcbiAgICB0aWVyOiAzLFxuICAgIGhpbnQ6ICcxIGdhbCA9IDE2IGMsIG1pbnVzIDMgcHQgKDYgYyknLFxuICB9LFxuICB7XG4gICAgZGlzaE5hbWU6ICdSb3lhbCBUcnVmZmxlIEJyb3RoJyxcbiAgICBleHByZXNzaW9uOiAnMiBxdCAtIDEgcHQgKyAzIGMnLFxuICAgIHRhcmdldEN1cHM6IDksXG4gICAgdGllcjogMyxcbiAgICBoaW50OiAnMiBxdCAoOCBjKSAtIDEgcHQgKDIgYykgKyAzIGMnLFxuICB9LFxuICB7XG4gICAgZGlzaE5hbWU6ICdHcmFuZCBGZWFzdCBDb25zb21tZScsXG4gICAgZXhwcmVzc2lvbjogJzEgZ2FsICsgMyBwdCcsXG4gICAgdGFyZ2V0Q3VwczogMjIsXG4gICAgdGllcjogMyxcbiAgICBoaW50OiAnMSBnYWwgPSAxNiBjLCBwbHVzIDMgcHQgKDYgYyknLFxuICB9LFxuXTtcblxuY29uc3QgRU5ETEVTU19ESVNIX05BTUVTID0gW1xuICAnU292ZXJlaWduIEdvbGRlbiBCaXNxdWUnLFxuICAnQ3Jvd24gSmV3ZWwgQnJvdGgnLFxuICAnQmFucXVldCBSb3NlbWFyeSBTdGV3JyxcbiAgJ0hlYXJ0aGZpcmUgUGFyc25pcCBTb3VwJyxcbiAgJ0FyY2hkdWtlIEdhcmxpYyBQb3RhZ2UnLFxuICAnQ2hhbmNlbGxvciBMZWVrIFZlbG91dGUnLFxuICAnQ291cnQgSmVzdGVyIFBlcHBlciBCcm90aCcsXG4gICdJbXBlcmlhbCBDaGVzdG51dCBDaG93ZGVyJyxcbl07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZVJlY2lwZShvcmRlck51bWJlcjogbnVtYmVyKTogUmVjaXBlT3JkZXIge1xuICBpZiAob3JkZXJOdW1iZXIgPD0gQ1VSQVRFRF9SRUNJUEVTLmxlbmd0aCkge1xuICAgIGNvbnN0IHIgPSBDVVJBVEVEX1JFQ0lQRVNbb3JkZXJOdW1iZXIgLSAxXTtcbiAgICByZXR1cm4ge1xuICAgICAgaWQ6IG9yZGVyTnVtYmVyLFxuICAgICAgZGlzaE5hbWU6IHIuZGlzaE5hbWUsXG4gICAgICBleHByZXNzaW9uOiByLmV4cHJlc3Npb24sXG4gICAgICB0YXJnZXRDdXBzOiByLnRhcmdldEN1cHMsXG4gICAgICB0aWVyOiByLnRpZXIsXG4gICAgICBoaW50OiByLmhpbnQsXG4gICAgfTtcbiAgfVxuXG4gIC8vIERldGVybWluaXN0aWMtZnJpZW5kbHkgcHJvY2VkdXJhbCBHcmFkZSA1IG1peGVkIGN1c3RvbWFyeSBvcmRlciAoMy4uMjIgY3VwcylcbiAgY29uc3Qgc2VlZCA9IG9yZGVyTnVtYmVyICogMjY1NDQzNTc2MTtcbiAgY29uc3QgcGljayA9IE1hdGguYWJzKHNlZWQpICUgNDtcbiAgY29uc3QgZGlzaE5hbWUgPSBFTkRMRVNTX0RJU0hfTkFNRVNbb3JkZXJOdW1iZXIgJSBFTkRMRVNTX0RJU0hfTkFNRVMubGVuZ3RoXTtcblxuICBpZiAocGljayA9PT0gMCkge1xuICAgIGNvbnN0IHF0ID0gMSArIChNYXRoLmFicyhzZWVkID4+IDMpICUgMyk7IC8vIDEuLjNcbiAgICBjb25zdCBwdCA9IDEgKyAoTWF0aC5hYnMoc2VlZCA+PiA2KSAlIDMpOyAvLyAxLi4zXG4gICAgY29uc3QgYyA9IDEgKyAoTWF0aC5hYnMoc2VlZCA+PiA5KSAlIDIpOyAvLyAxLi4yXG4gICAgY29uc3QgdGFyZ2V0ID0gcXQgKiA0ICsgcHQgKiAyICsgYztcbiAgICByZXR1cm4ge1xuICAgICAgaWQ6IG9yZGVyTnVtYmVyLFxuICAgICAgZGlzaE5hbWUsXG4gICAgICBleHByZXNzaW9uOiBgJHtxdH0gcXQgKyAke3B0fSBwdCArICR7Y30gY2AsXG4gICAgICB0YXJnZXRDdXBzOiB0YXJnZXQsXG4gICAgICB0aWVyOiA0LFxuICAgICAgaGludDogYCR7cXR9IHF0ID0gJHtxdCAqIDR9IGMsICR7cHR9IHB0ID0gJHtwdCAqIDJ9IGMsICsgJHtjfSBjYCxcbiAgICB9O1xuICB9IGVsc2UgaWYgKHBpY2sgPT09IDEpIHtcbiAgICBjb25zdCBzdWJRdCA9IDEgKyAoTWF0aC5hYnMoc2VlZCA+PiA0KSAlIDIpOyAvLyAxLi4yXG4gICAgY29uc3QgYWRkUHQgPSAxICsgKE1hdGguYWJzKHNlZWQgPj4gNykgJSAyKTsgLy8gMS4uMlxuICAgIGNvbnN0IHRhcmdldCA9IDE2IC0gc3ViUXQgKiA0ICsgYWRkUHQgKiAyO1xuICAgIHJldHVybiB7XG4gICAgICBpZDogb3JkZXJOdW1iZXIsXG4gICAgICBkaXNoTmFtZSxcbiAgICAgIGV4cHJlc3Npb246IGAxIGdhbCAtICR7c3ViUXR9IHF0ICsgJHthZGRQdH0gcHRgLFxuICAgICAgdGFyZ2V0Q3VwczogdGFyZ2V0LFxuICAgICAgdGllcjogNCxcbiAgICAgIGhpbnQ6IGAxNiBjIC0gJHtzdWJRdCAqIDR9IGMgKyAke2FkZFB0ICogMn0gY2AsXG4gICAgfTtcbiAgfSBlbHNlIGlmIChwaWNrID09PSAyKSB7XG4gICAgY29uc3Qgc3ViUHQgPSAxICsgKE1hdGguYWJzKHNlZWQgPj4gNSkgJSA0KTsgLy8gMS4uNFxuICAgIGNvbnN0IHN1YkMgPSBNYXRoLmFicyhzZWVkID4+IDgpICUgMjsgLy8gMC4uMVxuICAgIGNvbnN0IHRhcmdldCA9IDE2IC0gc3ViUHQgKiAyIC0gc3ViQztcbiAgICByZXR1cm4ge1xuICAgICAgaWQ6IG9yZGVyTnVtYmVyLFxuICAgICAgZGlzaE5hbWUsXG4gICAgICBleHByZXNzaW9uOiBzdWJDID4gMCA/IGAxIGdhbCAtICR7c3ViUHR9IHB0IC0gJHtzdWJDfSBjYCA6IGAxIGdhbCAtICR7c3ViUHR9IHB0YCxcbiAgICAgIHRhcmdldEN1cHM6IHRhcmdldCxcbiAgICAgIHRpZXI6IDQsXG4gICAgICBoaW50OiBgMSBnYWwgPSAxNiBjOyBzdWJ0cmFjdCAke3N1YlB0ICogMiArIHN1YkN9IGNgLFxuICAgIH07XG4gIH0gZWxzZSB7XG4gICAgY29uc3QgYWRkUHQgPSAxICsgKE1hdGguYWJzKHNlZWQgPj4gNCkgJSAzKTsgLy8gMS4uM1xuICAgIGNvbnN0IGFkZEMgPSBNYXRoLmFicyhzZWVkID4+IDcpICUgMjsgLy8gMC4uMVxuICAgIGNvbnN0IHRhcmdldCA9IDE2ICsgYWRkUHQgKiAyICsgYWRkQztcbiAgICByZXR1cm4ge1xuICAgICAgaWQ6IG9yZGVyTnVtYmVyLFxuICAgICAgZGlzaE5hbWUsXG4gICAgICBleHByZXNzaW9uOiBhZGRDID4gMCA/IGAxIGdhbCArICR7YWRkUHR9IHB0ICsgJHthZGRDfSBjYCA6IGAxIGdhbCArICR7YWRkUHR9IHB0YCxcbiAgICAgIHRhcmdldEN1cHM6IHRhcmdldCxcbiAgICAgIHRpZXI6IDQsXG4gICAgICBoaW50OiBgMSBnYWwgPSAxNiBjOyBhZGQgJHthZGRQdCAqIDIgKyBhZGRDfSBjYCxcbiAgICB9O1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRDdXBzVmVyYm9zZShjdXBzOiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAoY3VwcyA9PT0gMCkgcmV0dXJuICcwIGMnO1xuICBjb25zdCBwYXJ0czogc3RyaW5nW10gPSBbXTtcbiAgbGV0IHJlbSA9IGN1cHM7XG4gIGlmIChyZW0gPj0gMTYpIHtcbiAgICBjb25zdCBnID0gTWF0aC5mbG9vcihyZW0gLyAxNik7XG4gICAgcGFydHMucHVzaChgJHtnfSBnYWxgKTtcbiAgICByZW0gJT0gMTY7XG4gIH1cbiAgaWYgKHJlbSA+PSA0KSB7XG4gICAgY29uc3QgcSA9IE1hdGguZmxvb3IocmVtIC8gNCk7XG4gICAgcGFydHMucHVzaChgJHtxfSBxdGApO1xuICAgIHJlbSAlPSA0O1xuICB9XG4gIGlmIChyZW0gPj0gMikge1xuICAgIGNvbnN0IHAgPSBNYXRoLmZsb29yKHJlbSAvIDIpO1xuICAgIHBhcnRzLnB1c2goYCR7cH0gcHRgKTtcbiAgICByZW0gJT0gMjtcbiAgfVxuICBpZiAocmVtID4gMCkge1xuICAgIHBhcnRzLnB1c2goYCR7cmVtfSBjYCk7XG4gIH1cbiAgcmV0dXJuIHBhcnRzLmpvaW4oJyAnKTtcbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUgeyBQZXJzaXN0ZW50UmVjb3JkcyB9IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICdyb3lhbF9icm90aF9yZWNvcmRzX3YxJztcblxuY29uc3QgREVGQVVMVF9SRUNPUkRTOiBQZXJzaXN0ZW50UmVjb3JkcyA9IHtcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0U3RyZWFrOiAwLFxuICBvcmRlcnNDb21wbGV0ZWQ6IDAsXG59O1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFJlY29yZHMoKTogUHJvbWlzZTxQZXJzaXN0ZW50UmVjb3Jkcz4ge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFBlcnNpc3RlbnRSZWNvcmRzPj4oU1RPUkFHRV9LRVksIERFRkFVTFRfUkVDT1JEUyk7XG4gICAgcmV0dXJuIHtcbiAgICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdz8uaGlnaFNjb3JlKSA/IE1hdGgubWF4KDAsIE51bWJlcihyYXcuaGlnaFNjb3JlKSkgOiAwLFxuICAgICAgYmVzdFN0cmVhazogTnVtYmVyLmlzRmluaXRlKHJhdz8uYmVzdFN0cmVhaykgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3LmJlc3RTdHJlYWspKSA6IDAsXG4gICAgICBvcmRlcnNDb21wbGV0ZWQ6IE51bWJlci5pc0Zpbml0ZShyYXc/Lm9yZGVyc0NvbXBsZXRlZClcbiAgICAgICAgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3Lm9yZGVyc0NvbXBsZXRlZCkpXG4gICAgICAgIDogMCxcbiAgICB9O1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4geyAuLi5ERUZBVUxUX1JFQ09SRFMgfTtcbiAgfVxufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVJlY29yZHMocmVjb3JkczogUGVyc2lzdGVudFJlY29yZHMpOiBQcm9taXNlPHZvaWQ+IHtcbiAgdHJ5IHtcbiAgICBhd2FpdCBzYXZlU3RhdGUoU1RPUkFHRV9LRVksIHJlY29yZHMpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaG9zdCBzdG9yYWdlIGVycm9ycyBpbiBvZmZsaW5lIHByZXZpZXdcbiAgfVxufVxuIl0sCiAgIm1hcHBpbmdzIjogIjs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7QUFBQTtBQUFBO0FBQUEsYUFBTyxVQUFVLFdBQVc7QUFBQTtBQUFBOzs7QUNBNUIsTUFBQUEsaUJBQW1COzs7QUNBbkIsc0JBQW1COzs7QUM0RG5CLE1BQU0sMEJBQTBCO0FBR2hDLE1BQU0sbUJBQW1CLG9CQUFJLFFBQTJCO0FBRXhELFdBQVMsZ0JBQThDO0FBQ3JELFdBQVEsV0FBK0M7QUFBQSxFQUN6RDtBQUVBLFdBQVMsZ0JBQ1AsU0FDQSxJQUNZO0FBQ1osUUFBSSxpQkFBaUIsSUFBSSxPQUFPLEdBQUc7QUFDakMsYUFBTyxRQUFRLE9BQU8sSUFBSSxNQUFNLHdCQUF3QixDQUFDO0FBQUEsSUFDM0Q7QUFDQSxXQUFPLElBQUksUUFBVyxDQUFDLFNBQVMsV0FBVztBQUN6QyxVQUFJLFVBQVU7QUFDZCxZQUFNLFFBQVEsV0FBVyxNQUFNO0FBQzdCLFlBQUksUUFBUztBQUNiLGtCQUFVO0FBQ1YseUJBQWlCLElBQUksT0FBTztBQUM1QixnQkFBUTtBQUFBLFVBQ047QUFBQSxRQUNGO0FBQ0EsZUFBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxNQUM1QyxHQUFHLHVCQUF1QjtBQUUxQixjQUFRLFFBQVEsRUFDYixLQUFLLEVBQUUsRUFDUDtBQUFBLFFBQ0MsQ0FBQyxVQUFVO0FBQ1QsdUJBQWEsS0FBSztBQUNsQixjQUFJLENBQUMsU0FBUztBQUNaLHNCQUFVO0FBQ1Ysb0JBQVEsS0FBSztBQUFBLFVBQ2Y7QUFBQSxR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QUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFlBQVk7QUFBQSxNQUNaLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osWUFBWTtBQUFBLE1BQ1osTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixZQUFZO0FBQUEsTUFDWixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsSUFDUjtBQUFBO0FBQUEsSUFFQTtBQUFBLE1BQ0UsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osWUFBWTtBQUFBLE1BQ1osTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJQUNBO0FBQUEsTUFDRSxVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixZQUFZO0FBQUEsTUFDWixNQUFNO0FBQUEsTUFDTixNQUFNO0FBQUEsSUFDUjtBQUFBLElBQ0E7QUFBQSxNQUNFLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFlBQVk7QUFBQSxNQUNaLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osWUFBWTtBQUFBLE1BQ1osTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQTtBQUFBLElBRUE7QUFBQSxNQUNFLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLFlBQVk7QUFBQSxNQUNaLE1BQU07QUFBQSxNQUNOLE1BQU07QUFBQSxJQUNSO0FBQUEsSUFDQTtBQUFBLE1BQ0UsVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osWUFBWTtBQUFBLE1BQ1osTUFBTTtBQUFBLE1BQ04sTUFBTTtBQUFBLElBQ1I7QUFBQSxJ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bkIsT0FBTyxPQUFPO0FBQUEsUUFDZCxRQUFRLE9BQU87QUFBQSxNQUNqQjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sV0FBVztBQUFBLFFBQ1gsY0FBYztBQUFBLE1BQ2hCO0FBQUEsTUFDQSxPQUFPLENBQUMsWUFBWTtBQUFBLElBQ3RCO0FBRUEsVUFBTSxPQUFPLElBQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07QUFHbkMsVUFBTSxTQUFTLEtBQUs7QUFDcEIsUUFBSSxRQUFRO0FBQ1YsYUFBTyxpQkFBaUIsb0JBQW9CLENBQUMsVUFBVTtBQUNyRCxjQUFNLGVBQWU7QUFDckIsZUFBTyxNQUFNLE1BQU07QUFBQSxNQUNyQixDQUFDO0FBQ0QsYUFBTyxpQkFBaUIsd0JBQXdCLE1BQU07QUFDcEQsZUFBTyxNQUFNLE9BQU87QUFBQSxNQUN0QixDQUFDO0FBQUEsSUFDSDtBQUFBLEVBQ0Y7QUFFQSxPQUFLOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
