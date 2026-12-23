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

  // ../tmp/pf-build-phaser-shim-2eaLkK/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-2eaLkK/phaser-global-shim.cjs"(exports, module) {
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
    bgm: "assets/audio/yard_bgm.mp3",
    plank_pickup: "assets/audio/plank_pickup.wav",
    plank_thud: "assets/audio/plank_thud.wav",
    car_couple: "assets/audio/car_couple.wav",
    signal_bell: "assets/audio/signal_bell.wav",
    whistle_warn: "assets/audio/whistle_warn.wav",
    lamp_click: "assets/audio/lamp_click.wav",
    train_depart: "assets/audio/train_depart.wav",
    wind_gust: "assets/audio/wind_gust.wav",
    frost_slide: "assets/audio/frost_slide.wav",
    ui_click: "assets/audio/ui_click.wav"
  };
  var YardAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "timber_train_yard_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load(TRACKS);
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 700 });
      }
    }
    play(key, opts) {
      if (key === "bgm") return;
      this.audio.playSfx(key, opts);
    }
    toggleMute() {
      return this.audio.toggleMute();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/scenes/YardScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/levels.ts
  function toMixed(numerator, denominator) {
    const whole = Math.floor(numerator / denominator);
    const rem = numerator % denominator;
    return { whole, rem, denom: denominator };
  }
  function formatImproper(numerator, denominator) {
    return `${numerator}/${denominator}`;
  }
  function formatMixed(numerator, denominator) {
    const { whole, rem, denom } = toMixed(numerator, denominator);
    if (whole === 0 && rem === 0) return `0/${denom}`;
    if (whole === 0) return `${rem}/${denom}`;
    if (rem === 0) return `${whole}`;
    return `${whole} ${rem}/${denom}`;
  }
  var CAMPAIGN_SHIFTS = [
    {
      id: 1,
      name: "Morning Dispatch",
      weather: "clear",
      special: "standard",
      weatherLabel: "Clear Morning \u2014 Click or drag 1/4 planks onto the flatbeds",
      steps: [
        {
          mode: "pack",
          numerator: 7,
          denominator: 4,
          extraDockPlanks: 0,
          label: "Pack 7/4 into full cars + end-car"
        }
      ]
    },
    {
      id: 2,
      name: "River Bridge Scale",
      weather: "clear",
      special: "standard",
      weatherLabel: "Clear Morning \u2014 Unpack railcars onto the dock to match the bridge tag",
      steps: [
        {
          mode: "unpack",
          numerator: 7,
          denominator: 3,
          extraDockPlanks: 0,
          label: "Unpack 2 1/3 onto the dock scale"
        }
      ]
    },
    {
      id: 3,
      name: "Autumn Leaf Gusts",
      weather: "wind",
      special: "standard",
      weatherLabel: "Autumn Wind Gusts \u2014 Watch loose planks nudge on the dock!",
      steps: [
        {
          mode: "pack",
          numerator: 11,
          denominator: 6,
          extraDockPlanks: 2,
          label: "Pack exactly 11/6 (leave spare planks)"
        }
      ]
    },
    {
      id: 4,
      name: "Express Mail Run",
      weather: "clear",
      special: "express",
      weatherLabel: "Express Mail Cars \u2014 Beat the 45s dispatch clock for bonus points!",
      timeLimitSeconds: 45,
      steps: [
        {
          mode: "pack",
          numerator: 13,
          denominator: 5,
          extraDockPlanks: 2,
          label: "Pack 13/5 onto Express flatbeds"
        }
      ]
    },
    {
      id: 5,
      name: "Frosty Morning Rails",
      weather: "frost",
      special: "standard",
      weatherLabel: "Icy Rails \u2014 Frost makes flatbeds slide gently along the track",
      steps: [
        {
          mode: "unpack",
          numerator: 11,
          denominator: 4,
          extraDockPlanks: 0,
          label: "Unpack 2 3/4 into loose 1/4 planks"
        }
      ]
    },
    {
      id: 6,
      name: "Dusk Yard Shift",
      weather: "dusk",
      special: "standard",
      weatherLabel: "Fading Daylight \u2014 Click overhead yard lamps (or L) to light the yard",
      steps: [
        {
          mode: "pack",
          numerator: 14,
          denominator: 6,
          extraDockPlanks: 3,
          label: "Pack exactly 14/6 before nightfall"
        }
      ]
    },
    {
      id: 7,
      name: "Antique Locomotive",
      weather: "dusk",
      special: "antique",
      weatherLabel: "Antique Balance \u2014 Fill cars completely left-to-right with no gaps!",
      requireBalancedOrder: true,
      steps: [
        {
          mode: "pack",
          numerator: 11,
          denominator: 4,
          extraDockPlanks: 3,
          label: "Balance 11/4 from front car back"
        }
      ]
    },
    {
      id: 8,
      name: "Oversized Heavy Haul",
      weather: "storm",
      special: "oversized",
      weatherLabel: "Oversized Multi-Step Load \u2014 Pack full haul, then trim for bridge limit!",
      requireBalancedOrder: true,
      steps: [
        {
          mode: "pack",
          numerator: 15,
          denominator: 4,
          extraDockPlanks: 2,
          label: "Step 1: Pack 15/4 onto heavy flatbeds"
        },
        {
          mode: "unpack",
          numerator: 11,
          denominator: 4,
          extraDockPlanks: 0,
          label: "Step 2: Unpack 2 3/4 onto the dock scale"
        }
      ]
    }
  ];
  function generateEndlessShift(shiftNumber) {
    const denoms = [3, 4, 5, 6, 8];
    const denom = denoms[(shiftNumber * 3 + 1) % denoms.length];
    const whole = 1 + shiftNumber * 7 % 3;
    const rem = 1 + shiftNumber * 5 % (denom - 1);
    const numerator = whole * denom + rem;
    const mode = shiftNumber % 2 === 0 ? "unpack" : "pack";
    const weathers = ["clear", "wind", "frost", "dusk", "storm"];
    const weather = weathers[shiftNumber % weathers.length];
    const specials = ["standard", "express", "antique"];
    const special = specials[shiftNumber % specials.length];
    const weatherLabels = {
      clear: "Clear Yard \u2014 Match the manifest exactly",
      wind: "Autumn Wind Gusts \u2014 Loose dock planks drift in the breeze",
      frost: "Frosty Rails \u2014 Icy flatbeds gently slide along the rails",
      dusk: "Dusk Shift \u2014 Toggle overhead yard lamps to keep the yard lit",
      storm: "Dusk Wind & Frost \u2014 Keep lamps lit and balance carefully"
    };
    return {
      id: shiftNumber,
      name: `Endless Shift #${shiftNumber}`,
      weather,
      special,
      weatherLabel: weatherLabels[weather],
      timeLimitSeconds: special === "express" ? 50 : void 0,
      requireBalancedOrder: special === "antique",
      steps: [
        {
          mode,
          numerator,
          denominator: denom,
          extraDockPlanks: mode === "pack" ? 2 + shiftNumber % 2 : 0,
          label: mode === "pack" ? `Pack ${numerator}/${denom} onto railcars` : `Unpack ${formatMixed(numerator, denom)} onto dock`
        }
      ]
    };
  }

  // src/scenes/YardScene.ts
  var WORLD_W = 1600;
  var WORLD_H = 900;
  var TRACK_Y = 315;
  var DOCK_MIN_X = 240;
  var DOCK_MAX_X = 1350;
  var DOCK_MIN_Y = 510;
  var DOCK_MAX_Y = 700;
  var YardScene = class extends import_phaser.default.Scene {
    hooks;
    // Game state
    screen = "title";
    score = 0;
    highScore = 0;
    lives = 3;
    shiftIndex = 0;
    stepIndex = 0;
    currentShift = CAMPAIGN_SHIFTS[0];
    currentStep = CAMPAIGN_SHIFTS[0].steps[0];
    lampsOn = true;
    timeRemaining = null;
    isTransitioning = false;
    elapsedSec = 0;
    nextWindGustSec = 5.5;
    duskAlphaCurrent = 0;
    nextPlankId = 1;
    // World display objects
    trainRoot;
    locomotive;
    railcars = [];
    planks = [];
    conductor;
    conductorLanternGlow;
    signalContainer;
    signalSwitch;
    signalGlow;
    signalLabel;
    dockScaleText;
    frostOverlay;
    duskOverlay;
    lamps = [];
    leaves = [];
    steamPuffs = [];
    steamTimer = 0;
    boundResize;
    constructor() {
      super("YardScene");
    }
    configure(hooks, initialHighScore) {
      this.hooks = hooks;
      this.highScore = initialHighScore;
    }
    preload() {
      this.load.image("yard_bg", "assets/backgrounds/yard_bg.png");
      this.load.image("locomotive", "assets/sprites/locomotive.png");
      this.load.image("flatbed_car", "assets/sprites/flatbed_car.png");
      this.load.image("express_car", "assets/sprites/express_car.png");
      this.load.image("timber_plank", "assets/sprites/timber_plank.png");
      this.load.image("conductor", "assets/sprites/conductor.png");
      this.load.image("yard_lamp", "assets/sprites/yard_lamp.png");
      this.load.image("signal_switch", "assets/sprites/signal_switch.png");
    }
    create() {
      this.score = 0;
      this.lives = 3;
      this.shiftIndex = 0;
      this.stepIndex = 0;
      this.railcars = [];
      this.planks = [];
      this.lamps = [];
      this.leaves = [];
      this.steamPuffs = [];
      this.isTransitioning = false;
      this.elapsedSec = 0;
      this.steamTimer = 0;
      this.createGlowTexture();
      this.buildStaticYard();
      this.buildAtmosphere();
      this.bindKeyboard();
      this.setupResponsiveCamera();
      this.loadShift(0, 0, true);
      this.screen = "title";
      this.emitState();
    }
    createGlowTexture() {
      if (this.textures.exists("lamp_glow")) return;
      const size = 256;
      const canvasTex = this.textures.createCanvas("lamp_glow", size, size);
      if (!canvasTex) return;
      const ctx = canvasTex.getContext();
      const grad = ctx.createRadialGradient(size / 2, size / 2, 10, size / 2, size / 2, size / 2);
      grad.addColorStop(0, "rgba(255, 224, 130, 0.85)");
      grad.addColorStop(0.42, "rgba(255, 190, 80, 0.36)");
      grad.addColorStop(1, "rgba(255, 160, 40, 0)");
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, size, size);
      canvasTex.refresh();
    }
    buildStaticYard() {
      const bg = this.add.image(WORLD_W / 2, WORLD_H / 2, "yard_bg");
      const scaleX = WORLD_W / bg.width;
      const scaleY = WORLD_H / bg.height;
      bg.setScale(Math.max(scaleX, scaleY));
      bg.setDepth(0);
      this.dockScaleText = this.add.text(WORLD_W / 2, 742, "LOADING DOCK: 0 LOOSE PLANKS", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "20px",
        color: "#f7e6c8",
        backgroundColor: "rgba(22, 26, 32, 0.82)",
        padding: { x: 14, y: 5 }
      }).setOrigin(0.5).setDepth(12);
      this.frostOverlay = this.add.graphics().setDepth(8);
      this.trainRoot = this.add.container(0, 0).setDepth(20);
      this.locomotive = this.add.image(1340, TRACK_Y, "locomotive");
      this.locomotive.setScale(0.72);
      this.trainRoot.add(this.locomotive);
      this.conductor = this.add.image(128, 600, "conductor").setScale(0.54).setDepth(35);
      this.conductor.setAngle(-90);
      this.conductorLanternGlow = this.add.image(154, 574, "lamp_glow").setScale(0.75).setBlendMode(import_phaser.default.BlendModes.ADD).setAlpha(0.55).setDepth(34);
      this.signalContainer = this.add.container(1468, 560).setDepth(38);
      this.signalSwitch = this.add.image(0, 0, "signal_switch").setScale(0.52);
      this.signalGlow = this.add.circle(20, 4, 24, 16731471, 0.48).setBlendMode(import_phaser.default.BlendModes.ADD);
      this.signalLabel = this.add.text(0, 80, "PULL SIGNAL", {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "16px",
        color: "#ffd166",
        backgroundColor: "rgba(20, 24, 30, 0.88)",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5);
      this.signalContainer.add([this.signalSwitch, this.signalGlow, this.signalLabel]);
      this.signalContainer.setSize(130, 150);
      this.signalContainer.setInteractive({ useHandCursor: true });
      this.signalContainer.on("pointerdown", () => {
        if (this.screen !== "playing") return;
        this.pullSignal();
      });
    }
    buildAtmosphere() {
      this.duskOverlay = this.add.rectangle(WORLD_W / 2, WORLD_H / 2, WORLD_W + 400, WORLD_H + 400, 725803, 0).setDepth(65);
      const lampXs = [360, 790, 1220];
      const lampY = 175;
      for (const lx of lampXs) {
        const glow = this.add.image(lx, lampY + 185, "lamp_glow").setScale(3.2).setBlendMode(import_phaser.default.BlendModes.ADD).setAlpha(0).setDepth(68);
        const fixture = this.add.image(lx, lampY, "yard_lamp").setScale(0.42).setDepth(72).setInteractive({ useHandCursor: true });
        fixture.on("pointerdown", () => {
          if (this.screen !== "playing") return;
          this.toggleLamps();
        });
        this.lamps.push({ x: lx, y: lampY, fixture, glow });
      }
    }
    bindKeyboard() {
      this.input.keyboard?.on("keydown-SPACE", () => {
        if (this.screen === "playing") this.pullSignal();
      });
      this.input.keyboard?.on("keydown-ENTER", () => {
        if (this.screen === "playing") this.pullSignal();
      });
      this.input.keyboard?.on("keydown-L", () => {
        if (this.screen === "playing") this.toggleLamps();
      });
      this.input.keyboard?.on("keydown-R", () => {
        if (this.screen === "playing") this.resetCurrentStep();
      });
    }
    setupResponsiveCamera() {
      const updateCamera = () => {
        const cam = this.cameras?.main;
        if (!cam) return;
        const w = this.scale.width;
        const h = this.scale.height;
        const zoom = Math.min(w / WORLD_W, h / WORLD_H);
        cam.setZoom(zoom);
        cam.centerOn(WORLD_W / 2, WORLD_H / 2);
      };
      updateCamera();
      this.boundResize = updateCamera;
      this.scale.on("resize", updateCamera);
      this.events.once("shutdown", () => {
        if (this.boundResize) {
          this.scale.off("resize", this.boundResize);
        }
      });
    }
    // ---- Public Control API ----
    startNewGame() {
      this.hooks.audio.unlockAndStartBgm();
      this.hooks.audio.play("ui_click");
      this.score = 0;
      this.lives = 3;
      this.screen = "playing";
      this.loadShift(0, 0, false);
      this.hooks.onToast("Shift 1: Click or drag 1/4 planks onto the flatbeds, then pull the Signal!", "info", 4200);
      this.emitState();
    }
    continueEndless() {
      this.hooks.audio.unlockAndStartBgm();
      this.hooks.audio.play("ui_click");
      this.lives = Math.max(this.lives, 3);
      this.screen = "playing";
      this.loadShift(this.shiftIndex + 1, 0, false);
      this.emitState();
    }
    resetCurrentStep() {
      if (this.screen !== "playing" || this.isTransitioning) return;
      this.hooks.audio.play("ui_click");
      this.loadShift(this.shiftIndex, this.stepIndex, false);
      this.hooks.onToast("Manifest reset.", "info", 1800);
    }
    toggleLamps() {
      this.lampsOn = !this.lampsOn;
      this.hooks.audio.play("lamp_click");
      this.emitState();
    }
    // ---- Shift & Entity Construction ----
    getShiftConfig(index) {
      if (index < CAMPAIGN_SHIFTS.length) {
        return CAMPAIGN_SHIFTS[index];
      }
      return generateEndlessShift(index + 1);
    }
    loadShift(shiftIdx, stepIdx, instant) {
      this.shiftIndex = shiftIdx;
      this.stepIndex = stepIdx;
      this.currentShift = this.getShiftConfig(shiftIdx);
      this.currentStep = this.currentShift.steps[stepIdx];
      this.isTransitioning = false;
      const isDarkWeather = this.currentShift.weather === "dusk" || this.currentShift.weather === "storm";
      this.lampsOn = !isDarkWeather;
      this.timeRemaining = this.currentShift.timeLimitSeconds ?? null;
      this.nextWindGustSec = 4.5;
      this.clearCurrentEntities();
      this.trainRoot.x = 0;
      this.buildRailcarsForStep();
      this.buildPlanksForStep();
      this.refreshFrostRails();
      if (!instant) {
        const startOffset = -380;
        const loadedPlanks = this.planks.filter((p) => p.location === "car");
        const finalXs = loadedPlanks.map((p) => p.container.x);
        this.trainRoot.x = startOffset;
        loadedPlanks.forEach((p, idx) => {
          p.container.x = finalXs[idx] + startOffset;
        });
        this.tweens.addCounter({
          from: startOffset,
          to: 0,
          duration: 550,
          ease: "Cubic.Out",
          onUpdate: (tw) => {
            const ox = tw.getValue() ?? 0;
            this.trainRoot.x = ox;
            loadedPlanks.forEach((p, idx) => {
              if (!p.isDragging && p.location === "car") {
                p.container.x = finalXs[idx] + ox;
              }
            });
          }
        });
      }
      if (isDarkWeather && this.screen === "playing") {
        this.hooks.onToast("Dusk is falling! Click the overhead yard lamps (or press L) to light the tracks.", "info", 4e3);
      }
      this.updateAllReadouts();
      this.emitState();
    }
    clearCurrentEntities() {
      for (const car of this.railcars) {
        car.container.destroy(true);
      }
      this.railcars = [];
      for (const p of this.planks) {
        p.container.destroy(true);
      }
      this.planks = [];
      for (const leaf of this.leaves) {
        leaf.gfx.destroy();
      }
      this.leaves = [];
    }
    buildRailcarsForStep() {
      const { numerator, denominator } = this.currentStep;
      const minCars = Math.ceil(numerator / denominator);
      const numCars = Math.min(4, Math.max(2, minCars + (numerator % denominator === 0 ? 1 : 0)));
      const isExpress = this.currentShift.special === "express";
      const texKey = isExpress ? "express_car" : "flatbed_car";
      const carSpacing = numCars === 4 ? 265 : 295;
      const carScale = numCars === 4 ? 0.68 : 0.76;
      const locoX = 1365;
      this.locomotive.setPosition(locoX, TRACK_Y);
      this.locomotive.setScale(numCars === 4 ? 0.68 : 0.74);
      if (this.currentShift.special === "antique") {
        this.locomotive.setTint(16768921);
      } else {
        this.locomotive.clearTint();
      }
      const startCarX = locoX - 245 - (numCars - 1) * carSpacing;
      for (let i = 0; i < numCars; i++) {
        const baseX = startCarX + i * carSpacing;
        const container = this.add.container(baseX, TRACK_Y);
        const sprite = this.add.image(0, 0, texKey).setScale(carScale);
        const deckWidth = (isExpress ? 224 : 254) * carScale;
        const deckHeight = (isExpress ? 80 : 88) * carScale;
        const slotGraphics = this.add.graphics();
        const coupleRing = this.add.graphics();
        const badgeBg = this.add.graphics();
        const badgeText = this.add.text(0, -76, `0/${denominator}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: "18px",
          color: "#f8f1e5"
        }).setOrigin(0.5);
        container.add([sprite, slotGraphics, coupleRing, badgeBg, badgeText]);
        sprite.setInteractive({ useHandCursor: true });
        sprite.on("pointerdown", () => {
          if (this.screen !== "playing" || this.isTransitioning) return;
          const car = this.railcars[i];
          if (!car) return;
          if (this.currentStep.mode === "unpack" && car.planks.length > 0) {
            this.movePlankToDock(car.planks[car.planks.length - 1]);
          } else if (this.currentStep.mode === "pack" && car.planks.length < this.currentStep.denominator) {
            const dockPlank = this.planks.find((p) => p.location === "dock");
            if (dockPlank) this.movePlankToCar(dockPlank, i);
          }
        });
        this.trainRoot.add(container);
        const entity = {
          index: i,
          baseX,
          currentX: baseX,
          container,
          sprite,
          slotGraphics,
          badgeText,
          badgeBg,
          coupleRing,
          deckWidth,
          deckHeight,
          planks: [],
          coupled: false,
          frostPhase: i * 1.65
        };
        this.railcars.push(entity);
        this.drawCarSlots(entity);
      }
    }
    drawCarSlots(car) {
      const denom = this.currentStep.denominator;
      const g = car.slotGraphics;
      g.clear();
      const left = -car.deckWidth / 2;
      const top = -car.deckHeight / 2;
      const slotW = car.deckWidth / denom;
      g.lineStyle(2, 16106601, 0.55);
      g.strokeRect(left, top, car.deckWidth, car.deckHeight);
      for (let s = 1; s < denom; s++) {
        const sx = left + s * slotW;
        g.lineStyle(2, 16106601, 0.5);
        g.beginPath();
        g.moveTo(sx, top + 4);
        g.lineTo(sx, top + car.deckHeight - 4);
        g.strokePath();
      }
      car.coupleRing.clear();
      if (car.coupled) {
        car.coupleRing.lineStyle(3, 4769652, 0.95);
        car.coupleRing.strokeRoundedRect(left - 6, top - 6, car.deckWidth + 12, car.deckHeight + 12, 8);
      }
    }
    buildPlanksForStep() {
      const { mode, numerator, denominator, extraDockPlanks = 0 } = this.currentStep;
      const totalPlanks = mode === "pack" ? numerator + extraDockPlanks : numerator;
      const cols = Math.min(totalPlanks, 9);
      const rows = Math.ceil(totalPlanks / cols);
      const cellW = Math.min(115, (DOCK_MAX_X - DOCK_MIN_X) / Math.max(1, cols));
      const cellH = rows > 1 ? 94 : 0;
      const startX = WORLD_W / 2 - (cols - 1) * cellW / 2;
      const startY = rows > 1 ? 545 : 585;
      for (let i = 0; i < totalPlanks; i++) {
        const col = i % cols;
        const row = Math.floor(i / cols);
        const dockX = startX + col * cellW;
        const dockY = startY + row * cellH;
        const plank = this.createPlankEntity(dockX, dockY, denominator);
        this.planks.push(plank);
        if (mode === "unpack") {
          const carIdx = Math.floor(i / denominator);
          if (carIdx < this.railcars.length) {
            this.placePlankInCarImmediate(plank, carIdx);
          }
        }
      }
    }
    createPlankEntity(dockX, dockY, denominator) {
      const container = this.add.container(dockX, dockY).setDepth(30);
      const shadow = this.add.rectangle(3, 5, 36, 82, 724498, 0.42);
      const sprite = this.add.image(0, 0, "timber_plank").setScale(0.32);
      const label = this.add.text(0, 0, `1/${denominator}`, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "15px",
        color: "#231407",
        backgroundColor: "rgba(255, 240, 204, 0.9)",
        padding: { x: 4, y: 1 }
      }).setOrigin(0.5);
      container.add([shadow, sprite, label]);
      container.setSize(52, 86);
      container.setInteractive({ useHandCursor: true, draggable: true });
      const plank = {
        id: this.nextPlankId++,
        container,
        sprite,
        label,
        location: "dock",
        carIndex: -1,
        slotIndex: -1,
        dockX,
        dockY,
        dragStartX: dockX,
        dragStartY: dockY,
        isDragging: false
      };
      container.on("pointerdown", () => {
        if (this.screen !== "playing" || this.isTransitioning) return;
        plank.dragStartX = container.x;
        plank.dragStartY = container.y;
        plank.isDragging = false;
        this.hooks.audio.play("plank_pickup", { jitter: 0.08 });
        container.setDepth(55);
        container.setScale(1.1);
      });
      container.on("drag", (_pointer, dragX, dragY) => {
        if (this.screen !== "playing" || this.isTransitioning) return;
        if (import_phaser.default.Math.Distance.Between(plank.dragStartX, plank.dragStartY, dragX, dragY) > 10) {
          plank.isDragging = true;
        }
        container.setPosition(dragX, dragY);
      });
      container.on("pointerup", () => {
        if (this.screen !== "playing" || this.isTransitioning) return;
        container.setScale(1);
        container.setDepth(30);
        if (!plank.isDragging) {
          if (plank.location === "dock") {
            const targetCar = this.findFirstOpenCarIndex();
            if (targetCar !== -1) {
              this.movePlankToCar(plank, targetCar);
            } else {
              this.snapPlankBack(plank);
            }
          } else {
            this.movePlankToDock(plank);
          }
          return;
        }
        const dropX = container.x;
        const dropY = container.y;
        if (dropY < 455) {
          let bestCar = -1;
          let bestDist = 170;
          for (const car of this.railcars) {
            const wx = this.trainRoot.x + car.container.x;
            const dist = Math.abs(dropX - wx);
            if (dist < bestDist && car.planks.length < this.currentStep.denominator) {
              bestDist = dist;
              bestCar = car.index;
            }
          }
          if (bestCar !== -1) {
            this.movePlankToCar(plank, bestCar);
            return;
          }
        }
        if (dropY >= 445) {
          plank.dockX = import_phaser.default.Math.Clamp(dropX, DOCK_MIN_X, DOCK_MAX_X);
          plank.dockY = import_phaser.default.Math.Clamp(dropY, DOCK_MIN_Y, DOCK_MAX_Y);
          this.movePlankToDock(plank);
          return;
        }
        this.snapPlankBack(plank);
      });
      return plank;
    }
    findFirstOpenCarIndex() {
      const cap = this.currentStep.denominator;
      for (const car of this.railcars) {
        if (car.planks.length < cap) return car.index;
      }
      return -1;
    }
    getSlotWorldPos(car, slotIndex) {
      const denom = this.currentStep.denominator;
      const slotW = car.deckWidth / denom;
      const localX = -car.deckWidth / 2 + slotW * (slotIndex + 0.5);
      return {
        x: this.trainRoot.x + car.container.x + localX,
        y: this.trainRoot.y + car.container.y
      };
    }
    placePlankInCarImmediate(plank, carIndex) {
      const car = this.railcars[carIndex];
      if (!car) return;
      plank.location = "car";
      plank.carIndex = carIndex;
      plank.slotIndex = car.planks.length;
      car.planks.push(plank);
      this.syncCarPlankScales(car);
      car.coupled = car.planks.length === this.currentStep.denominator;
      this.drawCarSlots(car);
    }
    movePlankToCar(plank, carIndex) {
      const targetCar = this.railcars[carIndex];
      if (!targetCar || targetCar.planks.length >= this.currentStep.denominator) {
        this.snapPlankBack(plank);
        return;
      }
      if (plank.location === "car" && plank.carIndex !== -1) {
        const oldCar = this.railcars[plank.carIndex];
        oldCar.planks = oldCar.planks.filter((p) => p !== plank);
        oldCar.coupled = oldCar.planks.length === this.currentStep.denominator;
        this.reindexCarPlanks(oldCar);
        this.drawCarSlots(oldCar);
      }
      plank.location = "car";
      plank.carIndex = carIndex;
      plank.slotIndex = targetCar.planks.length;
      targetCar.planks.push(plank);
      const pos = this.getSlotWorldPos(targetCar, plank.slotIndex);
      const slotScale = this.computePlankScaleForCar(targetCar);
      this.tweens.add({
        targets: plank.container,
        x: pos.x,
        y: pos.y,
        duration: 150,
        ease: "Quad.Out",
        onComplete: () => {
          plank.sprite.setScale(slotScale.sx, slotScale.sy);
        }
      });
      plank.sprite.setScale(slotScale.sx, slotScale.sy);
      plank.label.setFontSize(this.currentStep.denominator >= 6 ? "12px" : "14px");
      this.hooks.audio.play("plank_thud", { jitter: 0.08 });
      if (targetCar.planks.length === this.currentStep.denominator) {
        targetCar.coupled = true;
        this.drawCarSlots(targetCar);
        this.hooks.audio.play("car_couple");
        this.tweens.add({
          targets: targetCar.container,
          y: TRACK_Y - 7,
          duration: 90,
          yoyo: true,
          ease: "Quad.Out"
        });
      }
      this.updateAllReadouts();
      this.emitState();
    }
    movePlankToDock(plank) {
      if (plank.location === "car" && plank.carIndex !== -1) {
        const oldCar = this.railcars[plank.carIndex];
        oldCar.planks = oldCar.planks.filter((p) => p !== plank);
        oldCar.coupled = oldCar.planks.length === this.currentStep.denominator;
        this.reindexCarPlanks(oldCar);
        this.drawCarSlots(oldCar);
      }
      plank.location = "dock";
      plank.carIndex = -1;
      plank.slotIndex = -1;
      plank.sprite.setScale(0.32, 0.32);
      plank.label.setFontSize("15px");
      this.tweens.add({
        targets: plank.container,
        x: plank.dockX,
        y: plank.dockY,
        duration: 160,
        ease: "Quad.Out"
      });
      this.hooks.audio.play("plank_thud", { rate: 1.12, jitter: 0.06 });
      this.updateAllReadouts();
      this.emitState();
    }
    snapPlankBack(plank) {
      if (plank.location === "dock") {
        this.tweens.add({
          targets: plank.container,
          x: plank.dockX,
          y: plank.dockY,
          duration: 130,
          ease: "Quad.Out"
        });
      } else if (plank.carIndex !== -1) {
        const car = this.railcars[plank.carIndex];
        const pos = this.getSlotWorldPos(car, plank.slotIndex);
        this.tweens.add({
          targets: plank.container,
          x: pos.x,
          y: pos.y,
          duration: 130,
          ease: "Quad.Out"
        });
      }
    }
    computePlankScaleForCar(car) {
      const denom = this.currentStep.denominator;
      const slotW = car.deckWidth / denom * 0.84;
      const slotH = car.deckHeight * 0.88;
      return {
        sx: Math.min(0.32, slotW / 92),
        sy: Math.min(0.32, slotH / 242)
      };
    }
    reindexCarPlanks(car) {
      car.planks.forEach((p, idx) => {
        p.slotIndex = idx;
        const pos = this.getSlotWorldPos(car, idx);
        this.tweens.add({
          targets: p.container,
          x: pos.x,
          y: pos.y,
          duration: 120,
          ease: "Quad.Out"
        });
      });
    }
    syncCarPlankScales(car) {
      const s = this.computePlankScaleForCar(car);
      car.planks.forEach((p, idx) => {
        p.slotIndex = idx;
        const pos = this.getSlotWorldPos(car, idx);
        p.container.setPosition(pos.x, pos.y);
        p.sprite.setScale(s.sx, s.sy);
        p.label.setFontSize(this.currentStep.denominator >= 6 ? "12px" : "14px");
      });
    }
    // ---- Equivalence Check & Dispatch ----
    checkBalancedOrder() {
      if (!this.currentShift.requireBalancedOrder || this.currentStep.mode !== "pack") {
        return true;
      }
      const cap = this.currentStep.denominator;
      let seenNonFull = false;
      for (const car of this.railcars) {
        if (seenNonFull && car.planks.length > 0) return false;
        if (car.planks.length < cap) seenNonFull = true;
      }
      return true;
    }
    isCurrentExactMatch() {
      const trainCount = this.railcars.reduce((sum, c) => sum + c.planks.length, 0);
      const dockCount = this.planks.filter((p) => p.location === "dock").length;
      if (this.currentStep.mode === "pack") {
        return trainCount === this.currentStep.numerator && this.checkBalancedOrder();
      }
      return dockCount === this.currentStep.numerator;
    }
    pullSignal() {
      if (this.screen !== "playing" || this.isTransitioning) return;
      const exact = this.isCurrentExactMatch();
      const balanceOk = this.checkBalancedOrder();
      if (!exact) {
        this.hooks.audio.play("whistle_warn");
        this.hooks.onFlashManifest("error");
        this.hooks.onWrongMatch(this.getSnapshot(), !balanceOk);
        this.lives = Math.max(0, this.lives - 1);
        this.cameras.main.shake(180, 4e-3);
        if (this.lives <= 0) {
          this.screen = "gameover";
          this.hooks.onHighScore(this.score, this.shiftIndex);
        }
        this.emitState();
        return;
      }
      this.isTransitioning = true;
      this.hooks.audio.play("signal_bell");
      this.hooks.audio.play("train_depart");
      this.hooks.onFlashManifest("success");
      const basePts = 150 + this.shiftIndex * 30;
      const speedBonus = this.timeRemaining !== null ? Math.ceil(this.timeRemaining) * 5 : 0;
      this.score += basePts + speedBonus;
      if (this.score > this.highScore) {
        this.highScore = this.score;
      }
      this.hooks.onHighScore(this.score, this.shiftIndex + 1);
      const d = this.currentStep.denominator;
      const eqText = `${formatImproper(this.currentStep.numerator, d)} = ${formatMixed(this.currentStep.numerator, d)}`;
      this.hooks.onToast(`Signal Cleared! ${eqText} (+${basePts + speedBonus} pts)`, "success", 2600);
      this.signalGlow.setFillStyle(4769652, 0.8);
      this.tweens.add({
        targets: this.conductor,
        y: 586,
        duration: 140,
        yoyo: true,
        repeat: 2
      });
      const loadedPlanks = this.planks.filter((p) => p.location === "car");
      const startTrainX = this.trainRoot.x;
      const plankStartXs = loadedPlanks.map((p) => p.container.x);
      this.tweens.addCounter({
        from: 0,
        to: 1800,
        duration: 1100,
        ease: "Quad.In",
        onUpdate: (tw) => {
          const dx = tw.getValue() ?? 0;
          this.trainRoot.x = startTrainX + dx;
          loadedPlanks.forEach((p, idx) => {
            p.container.x = plankStartXs[idx] + dx;
          });
        },
        onComplete: () => {
          this.advanceAfterStep();
        }
      });
      this.emitState();
    }
    advanceAfterStep() {
      if (this.stepIndex + 1 < this.currentShift.steps.length) {
        this.loadShift(this.shiftIndex, this.stepIndex + 1, false);
        return;
      }
      if (this.shiftIndex + 1 === CAMPAIGN_SHIFTS.length) {
        this.screen = "victory";
        this.isTransitioning = false;
        this.emitState();
        return;
      }
      this.loadShift(this.shiftIndex + 1, 0, false);
    }
    // ---- Weather, Particles & Simulation Loop ----
    refreshFrostRails() {
      this.frostOverlay.clear();
      const isFrost = this.currentShift.weather === "frost" || this.currentShift.weather === "storm";
      if (!isFrost) return;
      this.frostOverlay.lineStyle(4, 10416383, 0.55);
      this.frostOverlay.lineBetween(0, TRACK_Y - 38, WORLD_W, TRACK_Y - 38);
      this.frostOverlay.lineBetween(0, TRACK_Y + 38, WORLD_W, TRACK_Y + 38);
    }
    triggerWindGust() {
      this.hooks.audio.play("wind_gust", { volume: 0.5 });
      const colors = [14251782, 15167313, 16032353, 11817737];
      for (let i = 0; i < 14; i++) {
        const leaf = this.add.ellipse(
          -40 - Math.random() * 260,
          140 + Math.random() * 620,
          16 + Math.random() * 8,
          9 + Math.random() * 5,
          colors[i % colors.length],
          0.92
        ).setDepth(60);
        this.leaves.push({
          gfx: leaf,
          vx: 320 + Math.random() * 220,
          vy: 30 + Math.random() * 65,
          rotSpeed: (Math.random() - 0.5) * 6
        });
      }
      const loosePlanks = this.planks.filter((p) => p.location === "dock" && !p.isDragging);
      for (const p of loosePlanks) {
        const nx = import_phaser.default.Math.Clamp(p.dockX + (Math.random() * 34 - 10), DOCK_MIN_X, DOCK_MAX_X);
        const ny = import_phaser.default.Math.Clamp(p.dockY + (Math.random() * 20 - 10), DOCK_MIN_Y, DOCK_MAX_Y);
        p.dockX = nx;
        p.dockY = ny;
        this.tweens.add({
          targets: p.container,
          x: nx,
          y: ny,
          duration: 420,
          ease: "Sine.Out"
        });
      }
    }
    spawnSteamPuff() {
      const wx = this.trainRoot.x + this.locomotive.x + 56;
      const wy = this.trainRoot.y + this.locomotive.y - 6;
      if (wx < -100 || wx > WORLD_W + 100) return;
      const puff = this.add.circle(wx, wy, 10, 15791352, 0.45).setDepth(58);
      this.steamPuffs.push({
        gfx: puff,
        vx: -38 - Math.random() * 24,
        vy: -28 - Math.random() * 20,
        life: 0,
        maxLife: 1.15
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.1);
      this.stepSim(dt);
    }
    stepSim(dt) {
      this.elapsedSec += dt;
      this.steamTimer += dt;
      if (this.steamTimer >= 0.45) {
        this.steamTimer = 0;
        this.spawnSteamPuff();
      }
      for (let i = this.steamPuffs.length - 1; i >= 0; i--) {
        const s = this.steamPuffs[i];
        s.life += dt;
        s.gfx.x += s.vx * dt;
        s.gfx.y += s.vy * dt;
        const t = s.life / s.maxLife;
        s.gfx.setScale(1 + t * 2.2);
        s.gfx.setAlpha(Math.max(0, 0.42 * (1 - t)));
        if (s.life >= s.maxLife) {
          s.gfx.destroy();
          this.steamPuffs.splice(i, 1);
        }
      }
      const isDarkWeather = this.currentShift.weather === "dusk" || this.currentShift.weather === "storm";
      const targetDusk = isDarkWeather ? this.lampsOn ? 0.2 : 0.58 : 0;
      this.duskAlphaCurrent += (targetDusk - this.duskAlphaCurrent) * Math.min(1, dt * 5);
      this.duskOverlay.setAlpha(this.duskAlphaCurrent);
      const targetLampGlow = this.lampsOn ? isDarkWeather ? 0.85 : 0.22 : 0;
      for (const lamp of this.lamps) {
        lamp.glow.setAlpha(targetLampGlow + Math.sin(this.elapsedSec * 2.5 + lamp.x) * 0.03);
      }
      this.conductorLanternGlow.setAlpha(0.5 + Math.sin(this.elapsedSec * 4.2) * 0.08);
      const exact = this.isCurrentExactMatch();
      if (!this.isTransitioning) {
        this.signalGlow.setFillStyle(exact ? 4769652 : 16731471, 0.48 + Math.sin(this.elapsedSec * 5) * 0.16);
      }
      if (this.screen !== "playing" || this.isTransitioning) return;
      if (this.timeRemaining !== null) {
        const prevSec = Math.ceil(this.timeRemaining);
        this.timeRemaining -= dt;
        if (Math.ceil(this.timeRemaining) !== prevSec) {
          this.emitState();
        }
        if (this.timeRemaining <= 0) {
          this.hooks.audio.play("whistle_warn");
          this.lives = Math.max(0, this.lives - 1);
          if (this.lives <= 0) {
            this.screen = "gameover";
            this.hooks.onHighScore(this.score, this.shiftIndex);
          } else {
            this.timeRemaining = this.currentShift.timeLimitSeconds ?? 45;
            this.hooks.onToast("Express timer expired! Fresh clock started \u2014 hurry!", "error", 3e3);
          }
          this.emitState();
        }
      }
      const isFrost = this.currentShift.weather === "frost" || this.currentShift.weather === "storm";
      if (isFrost) {
        for (const car of this.railcars) {
          const amp = car.coupled ? 3 : 16;
          const offset = Math.sin(this.elapsedSec * 1.65 + car.frostPhase) * amp;
          car.container.x = car.baseX + offset;
          for (const p of car.planks) {
            if (!p.isDragging) {
              const pos = this.getSlotWorldPos(car, p.slotIndex);
              p.container.x = pos.x;
              p.container.y = pos.y;
            }
          }
        }
      }
      const isWind = this.currentShift.weather === "wind" || this.currentShift.weather === "storm";
      if (isWind) {
        this.nextWindGustSec -= dt;
        if (this.nextWindGustSec <= 0) {
          this.nextWindGustSec = 6.5 + Math.random() * 2.5;
          this.triggerWindGust();
        }
      }
      for (let i = this.leaves.length - 1; i >= 0; i--) {
        const leaf = this.leaves[i];
        leaf.gfx.x += leaf.vx * dt;
        leaf.gfx.y += (leaf.vy + Math.sin(this.elapsedSec * 6 + i) * 35) * dt;
        leaf.gfx.rotation += leaf.rotSpeed * dt;
        if (leaf.gfx.x > WORLD_W + 80) {
          leaf.gfx.destroy();
          this.leaves.splice(i, 1);
        }
      }
    }
    updateAllReadouts() {
      const denom = this.currentStep.denominator;
      for (const car of this.railcars) {
        const count = car.planks.length;
        const isFull = count === denom;
        car.badgeText.setText(isFull ? `${count}/${denom} FULL` : `${count}/${denom}`);
        car.badgeText.setColor(isFull ? "#62e38f" : "#f8f1e5");
        const bw = isFull ? 114 : 64;
        car.badgeBg.clear();
        car.badgeBg.fillStyle(isFull ? 1396011 : 1778218, 0.92);
        car.badgeBg.lineStyle(2, isFull ? 4769652 : 14261074, 0.9);
        car.badgeBg.fillRoundedRect(-bw / 2, -91, bw, 30, 7);
        car.badgeBg.strokeRoundedRect(-bw / 2, -91, bw, 30, 7);
      }
      const dockCount = this.planks.filter((p) => p.location === "dock").length;
      this.dockScaleText.setText(
        `LOADING DOCK: ${dockCount}/${denom} (${dockCount} LOOSE 1/${denom} PLANK${dockCount === 1 ? "" : "S"})`
      );
    }
    // ---- Debug / Test Helpers ----
    loadOnePlank() {
      if (this.screen !== "playing" || this.isTransitioning) return false;
      const dockPlank = this.planks.find((p) => p.location === "dock");
      const openCar = this.findFirstOpenCarIndex();
      if (!dockPlank || openCar === -1) return false;
      this.movePlankToCar(dockPlank, openCar);
      return true;
    }
    unloadOnePlank() {
      if (this.screen !== "playing" || this.isTransitioning) return false;
      for (let i = this.railcars.length - 1; i >= 0; i--) {
        const car = this.railcars[i];
        if (car.planks.length > 0) {
          this.movePlankToDock(car.planks[car.planks.length - 1]);
          return true;
        }
      }
      return false;
    }
    solveStepForTest() {
      if (this.screen !== "playing" || this.isTransitioning) return;
      if (this.currentStep.mode === "pack") {
        while (this.unloadOnePlank()) {
        }
        for (let i = 0; i < this.currentStep.numerator; i++) {
          this.loadOnePlank();
        }
      } else {
        while (this.unloadOnePlank()) {
        }
      }
    }
    getSnapshot() {
      const trainPlanks = this.railcars.reduce((sum, c) => sum + c.planks.length, 0);
      const dockPlanks = this.planks.filter((p) => p.location === "dock").length;
      return {
        screen: this.screen,
        score: this.score,
        highScore: this.highScore,
        lives: this.lives,
        shiftIndex: this.shiftIndex,
        shiftTotal: CAMPAIGN_SHIFTS.length,
        shiftName: this.currentShift.name,
        stepIndex: this.stepIndex,
        stepTotal: this.currentShift.steps.length,
        mode: this.currentStep.mode,
        weather: this.currentShift.weather,
        special: this.currentShift.special,
        targetNum: this.currentStep.numerator,
        targetDenom: this.currentStep.denominator,
        trainPlanks,
        dockPlanks,
        carCounts: this.railcars.map((c) => c.planks.length),
        isExactMatch: this.isCurrentExactMatch(),
        lampsOn: this.lampsOn,
        timeRemaining: this.timeRemaining,
        player: {
          x: Math.round(this.conductor?.x ?? 128),
          y: Math.round(this.conductor?.y ?? 600)
        }
      };
    }
    emitState() {
      this.hooks.onStateChange(
        this.getSnapshot(),
        this.currentShift.weatherLabel,
        this.currentStep.label
      );
    }
  };

  // src/ui.ts
  function renderFractionHtml(num, denom, asMixed) {
    if (!asMixed) {
      return `<span class="frac-stack"><span>${num}</span><span class="frac-bar"></span><span>${denom}</span></span>`;
    }
    const { whole, rem } = toMixed(num, denom);
    if (whole === 0) {
      return `<span class="frac-stack"><span>${rem}</span><span class="frac-bar"></span><span>${denom}</span></span>`;
    }
    if (rem === 0) {
      return `<span class="frac-whole">${whole}</span>`;
    }
    return `<span class="frac-whole">${whole}</span><span class="frac-stack"><span>${rem}</span><span class="frac-bar"></span><span>${denom}</span></span>`;
  }
  var YardUI = class {
    constructor(callbacks) {
      this.callbacks = callbacks;
      const get = (id) => {
        const el = document.getElementById(id);
        if (!el) throw new Error(`Missing DOM element #${id}`);
        return el;
      };
      this.uiLayer = get("ui-layer");
      this.titleOverlay = get("title-overlay");
      this.endOverlay = get("end-overlay");
      this.hudShift = get("hud-shift");
      this.hudScore = get("hud-score");
      this.hudLives = get("hud-lives");
      this.manifestCard = get("manifest-card");
      this.manifestMode = get("manifest-mode");
      this.manifestSubtitle = get("manifest-subtitle");
      this.manifestTarget = get("manifest-target");
      this.manifestCurrentWrap = get("manifest-current-wrap");
      this.manifestCurrentLabel = get("manifest-current-label");
      this.manifestCurrent = get("manifest-current");
      this.timerPill = get("timer-pill");
      this.timerVal = get("timer-val");
      this.weatherDot = get("weather-dot");
      this.weatherText = get("weather-text");
      this.hintToast = get("hint-toast");
      this.btnLamp = get("btn-lamp");
      this.btnReset = get("btn-reset");
      this.btnMute = get("btn-mute");
      this.btnDispatch = get("btn-dispatch");
      this.btnStart = get("btn-start");
      this.titleBest = get("title-best");
      this.endEyebrow = get("end-eyebrow");
      this.endTitle = get("end-title");
      this.endSub = get("end-sub");
      this.endScore = get("end-score");
      this.endShifts = get("end-shifts");
      this.endBest = get("end-best");
      this.btnEndPrimary = get("btn-end-primary");
      this.btnEndSecondary = get("btn-end-secondary");
      const isCoarse = window.matchMedia?.("(pointer: coarse)")?.matches;
      const ctrlHint = document.getElementById("ctrl-hint-1");
      if (ctrlHint && isCoarse) {
        ctrlHint.textContent = "Tap or Drag Planks";
      }
      this.btnStart.addEventListener("click", () => this.callbacks.onStart());
      this.btnDispatch.addEventListener("click", () => this.callbacks.onDispatch());
      this.btnLamp.addEventListener("click", () => this.callbacks.onToggleLamps());
      this.btnReset.addEventListener("click", () => this.callbacks.onResetShift());
      this.btnMute.addEventListener("click", () => this.callbacks.onToggleMute());
      this.btnEndPrimary.addEventListener("click", () => this.callbacks.onPlayAgain());
      this.btnEndSecondary.addEventListener("click", () => this.callbacks.onContinueEndless());
    }
    callbacks;
    uiLayer;
    titleOverlay;
    endOverlay;
    hudShift;
    hudScore;
    hudLives;
    manifestCard;
    manifestMode;
    manifestSubtitle;
    manifestTarget;
    manifestCurrentWrap;
    manifestCurrentLabel;
    manifestCurrent;
    timerPill;
    timerVal;
    weatherDot;
    weatherText;
    hintToast;
    btnLamp;
    btnReset;
    btnMute;
    btnDispatch;
    btnStart;
    titleBest;
    endEyebrow;
    endTitle;
    endSub;
    endScore;
    endShifts;
    endBest;
    btnEndPrimary;
    btnEndSecondary;
    toastTimer = null;
    flashTimer = null;
    setMuted(muted) {
      this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
    }
    update(snapshot, weatherLabel, stepLabel) {
      const isPlaying = snapshot.screen === "playing";
      this.uiLayer.style.display = isPlaying ? "flex" : "none";
      this.titleOverlay.classList.toggle("hidden", snapshot.screen !== "title");
      this.endOverlay.classList.toggle("hidden", snapshot.screen !== "victory" && snapshot.screen !== "gameover");
      if (snapshot.screen === "title") {
        this.titleBest.textContent = snapshot.highScore > 0 ? `BEST RECORD: ${snapshot.highScore} PTS` : "";
        return;
      }
      if (snapshot.screen === "victory" || snapshot.screen === "gameover") {
        const isWin = snapshot.screen === "victory";
        this.endEyebrow.textContent = isWin ? "YARD OPERATIONS COMPLETE" : "SHIFT HALTED";
        this.endTitle.textContent = isWin ? "ALL SHIFTS CLEARED!" : "SIGNAL BLOCKED";
        this.endSub.textContent = isWin ? "Outstanding rail-yard math! Every timber manifest cleared the bridge on time." : "Out of dispatch clearances. Reset the yard and try the shift again!";
        this.endScore.textContent = String(snapshot.score);
        this.endShifts.textContent = String(isWin ? snapshot.shiftIndex + 1 : snapshot.shiftIndex);
        this.endBest.textContent = String(snapshot.highScore);
        this.btnEndSecondary.style.display = isWin ? "inline-block" : "none";
        return;
      }
      const shiftNum = snapshot.shiftIndex + 1;
      const shiftHeader = shiftNum <= snapshot.shiftTotal ? `SHIFT ${shiftNum} / ${snapshot.shiftTotal}` : `ENDLESS #${shiftNum}`;
      this.hudShift.textContent = shiftHeader;
      this.hudScore.textContent = `SCORE ${snapshot.score}`;
      this.hudLives.textContent = "\u2665".repeat(Math.max(0, snapshot.lives)) + "\u2661".repeat(Math.max(0, 3 - snapshot.lives));
      const isPack = snapshot.mode === "pack";
      this.manifestMode.textContent = isPack ? "PACK MANIFEST" : "BRIDGE WEIGHT TAG";
      this.manifestMode.classList.toggle("unpack", !isPack);
      this.manifestSubtitle.textContent = stepLabel;
      if (isPack) {
        this.manifestTarget.innerHTML = renderFractionHtml(snapshot.targetNum, snapshot.targetDenom, false);
        this.manifestCurrentLabel.textContent = "ON TRAIN";
        this.manifestCurrent.innerHTML = renderFractionHtml(snapshot.trainPlanks, snapshot.targetDenom, true);
      } else {
        this.manifestTarget.innerHTML = renderFractionHtml(snapshot.targetNum, snapshot.targetDenom, true);
        this.manifestCurrentLabel.textContent = "ON DOCK";
        this.manifestCurrent.innerHTML = renderFractionHtml(snapshot.dockPlanks, snapshot.targetDenom, false);
      }
      this.manifestCurrentWrap.classList.toggle("exact", snapshot.isExactMatch);
      this.btnDispatch.classList.toggle("ready", snapshot.isExactMatch);
      this.btnDispatch.textContent = snapshot.isExactMatch ? "Clear Signal \u2713" : "Pull Signal";
      if (snapshot.timeRemaining !== null) {
        this.timerPill.classList.add("visible");
        const sec = Math.max(0, Math.ceil(snapshot.timeRemaining));
        this.timerVal.textContent = `${sec}s`;
        this.timerPill.classList.toggle("urgent", sec <= 10);
      } else {
        this.timerPill.classList.remove("visible", "urgent");
      }
      this.weatherText.textContent = weatherLabel;
      const dotColors = {
        clear: "#ffd166",
        wind: "#e76f51",
        frost: "#8be9fd",
        dusk: "#9b89f7",
        storm: "#ff9f1c"
      };
      this.weatherDot.style.background = dotColors[snapshot.weather] ?? "#ffd166";
      this.btnLamp.classList.toggle("active-lamp", snapshot.lampsOn);
      this.btnLamp.textContent = snapshot.lampsOn ? "\u{1F4A1} Lit" : "\u{1F4A1} Lamps";
    }
    showToast(message, kind = "info", durationMs = 3400) {
      this.hintToast.textContent = message;
      this.hintToast.classList.remove("error", "success");
      if (kind !== "info") {
        this.hintToast.classList.add(kind);
      }
      this.hintToast.classList.add("visible");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.hintToast.classList.remove("visible");
        this.toastTimer = null;
      }, durationMs);
    }
    flashManifest(kind) {
      this.manifestCard.classList.remove("flash-error", "flash-success");
      void this.manifestCard.offsetWidth;
      this.manifestCard.classList.add(kind === "error" ? "flash-error" : "flash-success");
      if (this.flashTimer !== null) {
        window.clearTimeout(this.flashTimer);
      }
      this.flashTimer = window.setTimeout(() => {
        this.manifestCard.classList.remove("flash-error", "flash-success");
        this.flashTimer = null;
      }, 650);
    }
    buildWrongMatchHint(snapshot, balanceError) {
      const d = snapshot.targetDenom;
      const targetMixed = formatMixed(snapshot.targetNum, d);
      const targetImp = formatImproper(snapshot.targetNum, d);
      const { whole, rem } = toMixed(snapshot.targetNum, d);
      if (balanceError) {
        return `Unbalanced load! Fill cars left-to-right (${whole} full car${whole === 1 ? "" : "s"} + ${rem}/${d}) with no empty gaps.`;
      }
      if (snapshot.mode === "pack") {
        const diff = snapshot.targetNum - snapshot.trainPlanks;
        const curMixed = formatMixed(snapshot.trainPlanks, d);
        if (diff > 0) {
          return `Train has ${curMixed} (${snapshot.trainPlanks}/${d}). Load ${diff} more 1/${d} plank${diff === 1 ? "" : "s"} to reach ${targetImp}!`;
        }
        return `Too heavy! Train has ${curMixed} (${snapshot.trainPlanks}/${d}). Remove ${-diff} plank${-diff === 1 ? "" : "s"} to match ${targetImp}.`;
      } else {
        const diff = snapshot.targetNum - snapshot.dockPlanks;
        if (diff > 0) {
          return `Dock has ${snapshot.dockPlanks}/${d}. Unpack ${diff} more 1/${d} plank${diff === 1 ? "" : "s"} (${whole}\xD7${d} + ${rem} = ${targetImp})!`;
        }
        return `Dock has ${snapshot.dockPlanks}/${d}. Reload ${-diff} plank${-diff === 1 ? "" : "s"} to match ${targetMixed} (${targetImp}).`;
      }
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestShift: 0
  };
  async function boot() {
    if (document.fonts?.ready) {
      await document.fonts.ready;
    }
    const audio = new YardAudio();
    void audio.preload();
    const savedRaw = await loadState("timber_train_yard_save", DEFAULT_SAVE);
    const save = {
      schemaVersion: 1,
      highScore: Number.isFinite(savedRaw?.highScore) ? Number(savedRaw.highScore) : 0,
      bestShift: Number.isFinite(savedRaw?.bestShift) ? Number(savedRaw.bestShift) : 0
    };
    const yardScene = new YardScene();
    let lastSnapshot = {
      screen: "title",
      score: 0,
      highScore: save.highScore,
      lives: 3,
      shiftIndex: 0,
      shiftTotal: 8,
      shiftName: "Morning Dispatch",
      stepIndex: 0,
      stepTotal: 1,
      mode: "pack",
      weather: "clear",
      special: "standard",
      targetNum: 7,
      targetDenom: 4,
      trainPlanks: 0,
      dockPlanks: 7,
      carCounts: [0, 0],
      isExactMatch: false,
      lampsOn: true,
      timeRemaining: null,
      player: { x: 128, y: 600 }
    };
    const ui = new YardUI({
      onStart: () => yardScene.startNewGame(),
      onDispatch: () => yardScene.pullSignal(),
      onToggleLamps: () => yardScene.toggleLamps(),
      onResetShift: () => yardScene.resetCurrentStep(),
      onToggleMute: () => {
        audio.unlockAndStartBgm();
        const muted = audio.toggleMute();
        ui.setMuted(muted);
      },
      onPlayAgain: () => yardScene.startNewGame(),
      onContinueEndless: () => yardScene.continueEndless()
    });
    ui.setMuted(audio.isMuted());
    window.addEventListener("keydown", (e) => {
      if (e.key === "m" || e.key === "M") {
        const muted = audio.toggleMute();
        ui.setMuted(muted);
      }
    });
    yardScene.configure(
      {
        audio,
        onStateChange: (snapshot, weatherLabel, stepLabel) => {
          lastSnapshot = snapshot;
          ui.update(snapshot, weatherLabel, stepLabel);
        },
        onToast: (msg, kind, ms) => ui.showToast(msg, kind, ms),
        onFlashManifest: (kind) => ui.flashManifest(kind),
        onWrongMatch: (snapshot, balanceError) => {
          const hint = ui.buildWrongMatchHint(snapshot, balanceError);
          ui.showToast(hint, "error", 4200);
        },
        onHighScore: (score, shift) => {
          let changed = false;
          if (score > save.highScore) {
            save.highScore = score;
            changed = true;
          }
          if (shift > save.bestShift) {
            save.bestShift = shift;
            changed = true;
          }
          if (changed) {
            void saveState("timber_train_yard_save", save);
          }
        }
      },
      save.highScore
    );
    registerAutoSave(() => ({ timber_train_yard_save: save }), { intervalMs: 15e3 });
    const container = document.getElementById("game-container");
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: container ?? "game-container",
      backgroundColor: "#1b222a",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [yardScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (e) => {
      e.preventDefault();
    });
    window.game = {
      get state() {
        return yardScene.scene?.isActive?.() ? yardScene.getSnapshot() : lastSnapshot;
      },
      sim(seconds) {
        const steps = Math.max(1, Math.ceil(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          yardScene.stepSim(dt);
        }
      },
      pause() {
        game.scene.pause("YardScene");
      },
      resume() {
        game.scene.resume("YardScene");
      },
      startGame() {
        yardScene.startNewGame();
      },
      pullSignal() {
        yardScene.pullSignal();
      },
      toggleLamps() {
        yardScene.toggleLamps();
      },
      loadOnePlank() {
        return yardScene.loadOnePlank();
      },
      unloadOnePlank() {
        return yardScene.unloadOnePlank();
      },
      solveStepForTest() {
        yardScene.solveStepForTest();
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLTJlYUxrSy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL3NjZW5lcy9ZYXJkU2NlbmUudHMiLCAiLi4vc3JjL2xldmVscy50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbG9hZFN0YXRlLCByZWdpc3RlckF1dG9TYXZlLCBzYXZlU3RhdGUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB7IFlhcmRBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgWWFyZFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvWWFyZFNjZW5lJztcbmltcG9ydCB7IFNhdmVEYXRhLCBZYXJkU25hcHNob3QgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IFlhcmRVSSB9IGZyb20gJy4vdWknO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RTaGlmdDogMCxcbn07XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3QoKTogUHJvbWlzZTx2b2lkPiB7XG4gIC8vIEVuc3VyZSBvZmZsaW5lIE9GTCBmb250cyBhcmUgcmVhZHkgYmVmb3JlIGRyYXdpbmcgQ2FudmFzL1dlYkdMIHRleHRcbiAgaWYgKGRvY3VtZW50LmZvbnRzPy5yZWFkeSkge1xuICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICB9XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgWWFyZEF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuXG4gIGNvbnN0IHNhdmVkUmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+PigndGltYmVyX3RyYWluX3lhcmRfc2F2ZScsIERFRkFVTFRfU0FWRSk7XG4gIGNvbnN0IHNhdmU6IFNhdmVEYXRhID0ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUoc2F2ZWRSYXc/LmhpZ2hTY29yZSkgPyBOdW1iZXIoc2F2ZWRSYXcuaGlnaFNjb3JlKSA6IDAsXG4gICAgYmVzdFNoaWZ0OiBOdW1iZXIuaXNGaW5pdGUoc2F2ZWRSYXc/LmJlc3RTaGlmdCkgPyBOdW1iZXIoc2F2ZWRSYXcuYmVzdFNoaWZ0KSA6IDAsXG4gIH07XG5cbiAgY29uc3QgeWFyZFNjZW5lID0gbmV3IFlhcmRTY2VuZSgpO1xuXG4gIGxldCBsYXN0U25hcHNob3Q6IFlhcmRTbmFwc2hvdCA9IHtcbiAgICBzY3JlZW46ICd0aXRsZScsXG4gICAgc2NvcmU6IDAsXG4gICAgaGlnaFNjb3JlOiBzYXZlLmhpZ2hTY29yZSxcbiAgICBsaXZlczogMyxcbiAgICBzaGlmdEluZGV4OiAwLFxuICAgIHNoaWZ0VG90YWw6IDgsXG4gICAgc2hpZnROYW1lOiAnTW9ybmluZyBEaXNwYXRjaCcsXG4gICAgc3RlcEluZGV4OiAwLFxuICAgIHN0ZXBUb3RhbDogMSxcbiAgICBtb2RlOiAncGFjaycsXG4gICAgd2VhdGhlcjogJ2NsZWFyJyxcbiAgICBzcGVjaWFsOiAnc3RhbmRhcmQnLFxuICAgIHRhcmdldE51bTogNyxcbiAgICB0YXJnZXREZW5vbTogNCxcbiAgICB0cmFpblBsYW5rczogMCxcbiAgICBkb2NrUGxhbmtzOiA3LFxuICAgIGNhckNvdW50czogWzAsIDBdLFxuICAgIGlzRXhhY3RNYXRjaDogZmFsc2UsXG4gICAgbGFtcHNPbjogdHJ1ZSxcbiAgICB0aW1lUmVtYWluaW5nOiBudWxsLFxuICAgIHBsYXllcjogeyB4OiAxMjgsIHk6IDYwMCB9LFxuICB9O1xuXG4gIGNvbnN0IHVpID0gbmV3IFlhcmRVSSh7XG4gICAgb25TdGFydDogKCkgPT4geWFyZFNjZW5lLnN0YXJ0TmV3R2FtZSgpLFxuICAgIG9uRGlzcGF0Y2g6ICgpID0+IHlhcmRTY2VuZS5wdWxsU2lnbmFsKCksXG4gICAgb25Ub2dnbGVMYW1wczogKCkgPT4geWFyZFNjZW5lLnRvZ2dsZUxhbXBzKCksXG4gICAgb25SZXNldFNoaWZ0OiAoKSA9PiB5YXJkU2NlbmUucmVzZXRDdXJyZW50U3RlcCgpLFxuICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdWkuc2V0TXV0ZWQobXV0ZWQpO1xuICAgIH0sXG4gICAgb25QbGF5QWdhaW46ICgpID0+IHlhcmRTY2VuZS5zdGFydE5ld0dhbWUoKSxcbiAgICBvbkNvbnRpbnVlRW5kbGVzczogKCkgPT4geWFyZFNjZW5lLmNvbnRpbnVlRW5kbGVzcygpLFxuICB9KTtcbiAgdWkuc2V0TXV0ZWQoYXVkaW8uaXNNdXRlZCgpKTtcblxuICAvLyBHbG9iYWwga2V5Ym9hcmQgbXV0ZSBzaG9ydGN1dFxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgaWYgKGUua2V5ID09PSAnbScgfHwgZS5rZXkgPT09ICdNJykge1xuICAgICAgY29uc3QgbXV0ZWQgPSBhdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB1aS5zZXRNdXRlZChtdXRlZCk7XG4gICAgfVxuICB9KTtcblxuICB5YXJkU2NlbmUuY29uZmlndXJlKFxuICAgIHtcbiAgICAgIGF1ZGlvLFxuICAgICAgb25TdGF0ZUNoYW5nZTogKHNuYXBzaG90LCB3ZWF0aGVyTGFiZWwsIHN0ZXBMYWJlbCkgPT4ge1xuICAgICAgICBsYXN0U25hcHNob3QgPSBzbmFwc2hvdDtcbiAgICAgICAgdWkudXBkYXRlKHNuYXBzaG90LCB3ZWF0aGVyTGFiZWwsIHN0ZXBMYWJlbCk7XG4gICAgICB9LFxuICAgICAgb25Ub2FzdDogKG1zZywga2luZCwgbXMpID0+IHVpLnNob3dUb2FzdChtc2csIGtpbmQsIG1zKSxcbiAgICAgIG9uRmxhc2hNYW5pZmVzdDogKGtpbmQpID0+IHVpLmZsYXNoTWFuaWZlc3Qoa2luZCksXG4gICAgICBvbldyb25nTWF0Y2g6IChzbmFwc2hvdCwgYmFsYW5jZUVycm9yKSA9PiB7XG4gICAgICAgIGNvbnN0IGhpbnQgPSB1aS5idWlsZFdyb25nTWF0Y2hIaW50KHNuYXBzaG90LCBiYWxhbmNlRXJyb3IpO1xuICAgICAgICB1aS5zaG93VG9hc3QoaGludCwgJ2Vycm9yJywgNDIwMCk7XG4gICAgICB9LFxuICAgICAgb25IaWdoU2NvcmU6IChzY29yZSwgc2hpZnQpID0+IHtcbiAgICAgICAgbGV0IGNoYW5nZWQgPSBmYWxzZTtcbiAgICAgICAgaWYgKHNjb3JlID4gc2F2ZS5oaWdoU2NvcmUpIHtcbiAgICAgICAgICBzYXZlLmhpZ2hTY29yZSA9IHNjb3JlO1xuICAgICAgICAgIGNoYW5nZWQgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICAgIGlmIChzaGlmdCA+IHNhdmUuYmVzdFNoaWZ0KSB7XG4gICAgICAgICAgc2F2ZS5iZXN0U2hpZnQgPSBzaGlmdDtcbiAgICAgICAgICBjaGFuZ2VkID0gdHJ1ZTtcbiAgICAgICAgfVxuICAgICAgICBpZiAoY2hhbmdlZCkge1xuICAgICAgICAgIHZvaWQgc2F2ZVN0YXRlKCd0aW1iZXJfdHJhaW5feWFyZF9zYXZlJywgc2F2ZSk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgfSxcbiAgICBzYXZlLmhpZ2hTY29yZSxcbiAgKTtcblxuICByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IHRpbWJlcl90cmFpbl95YXJkX3NhdmU6IHNhdmUgfSksIHsgaW50ZXJ2YWxNczogMTUwMDAgfSk7XG5cbiAgY29uc3QgY29udGFpbmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWUtY29udGFpbmVyJyk7XG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogY29udGFpbmVyID8/ICdnYW1lLWNvbnRhaW5lcicsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzFiMjIyYScsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICB9LFxuICAgIHJlbmRlcjoge1xuICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NlbmU6IFt5YXJkU2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgfSk7XG5cbiAgLy8gRXhwb3NlIGRldGVybWluaXN0aWMgd2luZG93LmdhbWUgaGFuZGxlIGZvciBwZi1pbnNwZWN0IC8gcGYtcGxheXRlc3RcbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHlhcmRTY2VuZS5zY2VuZT8uaXNBY3RpdmU/LigpID8geWFyZFNjZW5lLmdldFNuYXBzaG90KCkgOiBsYXN0U25hcHNob3Q7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguY2VpbChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHlhcmRTY2VuZS5zdGVwU2ltKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZ2FtZS5zY2VuZS5wYXVzZSgnWWFyZFNjZW5lJyk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYW1lLnNjZW5lLnJlc3VtZSgnWWFyZFNjZW5lJyk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICB5YXJkU2NlbmUuc3RhcnROZXdHYW1lKCk7XG4gICAgfSxcbiAgICBwdWxsU2lnbmFsKCkge1xuICAgICAgeWFyZFNjZW5lLnB1bGxTaWduYWwoKTtcbiAgICB9LFxuICAgIHRvZ2dsZUxhbXBzKCkge1xuICAgICAgeWFyZFNjZW5lLnRvZ2dsZUxhbXBzKCk7XG4gICAgfSxcbiAgICBsb2FkT25lUGxhbmsoKSB7XG4gICAgICByZXR1cm4geWFyZFNjZW5lLmxvYWRPbmVQbGFuaygpO1xuICAgIH0sXG4gICAgdW5sb2FkT25lUGxhbmsoKSB7XG4gICAgICByZXR1cm4geWFyZFNjZW5lLnVubG9hZE9uZVBsYW5rKCk7XG4gICAgfSxcbiAgICBzb2x2ZVN0ZXBGb3JUZXN0KCkge1xuICAgICAgeWFyZFNjZW5lLnNvbHZlU3RlcEZvclRlc3QoKTtcbiAgICB9LFxuICB9O1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL3lhcmRfYmdtLm1wMycsXG4gIHBsYW5rX3BpY2t1cDogJ2Fzc2V0cy9hdWRpby9wbGFua19waWNrdXAud2F2JyxcbiAgcGxhbmtfdGh1ZDogJ2Fzc2V0cy9hdWRpby9wbGFua190aHVkLndhdicsXG4gIGNhcl9jb3VwbGU6ICdhc3NldHMvYXVkaW8vY2FyX2NvdXBsZS53YXYnLFxuICBzaWduYWxfYmVsbDogJ2Fzc2V0cy9hdWRpby9zaWduYWxfYmVsbC53YXYnLFxuICB3aGlzdGxlX3dhcm46ICdhc3NldHMvYXVkaW8vd2hpc3RsZV93YXJuLndhdicsXG4gIGxhbXBfY2xpY2s6ICdhc3NldHMvYXVkaW8vbGFtcF9jbGljay53YXYnLFxuICB0cmFpbl9kZXBhcnQ6ICdhc3NldHMvYXVkaW8vdHJhaW5fZGVwYXJ0LndhdicsXG4gIHdpbmRfZ3VzdDogJ2Fzc2V0cy9hdWRpby93aW5kX2d1c3Qud2F2JyxcbiAgZnJvc3Rfc2xpZGU6ICdhc3NldHMvYXVkaW8vZnJvc3Rfc2xpZGUud2F2JyxcbiAgdWlfY2xpY2s6ICdhc3NldHMvYXVkaW8vdWlfY2xpY2sud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBZYXJkQXVkaW8ge1xuICBwcml2YXRlIGF1ZGlvOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ3RpbWJlcl90cmFpbl95YXJkX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKFRSQUNLUyk7XG4gIH1cblxuICBwdWJsaWMgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNzAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBwbGF5KGtleToga2V5b2YgdHlwZW9mIFRSQUNLUywgb3B0cz86IHsgdm9sdW1lPzogbnVtYmVyOyByYXRlPzogbnVtYmVyOyBqaXR0ZXI/OiBudW1iZXIgfSk6IHZvaWQge1xuICAgIGlmIChrZXkgPT09ICdiZ20nKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KGtleSwgb3B0cyk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBZYXJkQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBDQU1QQUlHTl9TSElGVFMsIGZvcm1hdEltcHJvcGVyLCBmb3JtYXRNaXhlZCwgZ2VuZXJhdGVFbmRsZXNzU2hpZnQsIHRvTWl4ZWQgfSBmcm9tICcuLi9sZXZlbHMnO1xuaW1wb3J0IHsgR2FtZVNjcmVlbiwgU2hpZnRDb25maWcsIFNoaWZ0U3RlcCwgWWFyZFNuYXBzaG90IH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5jb25zdCBXT1JMRF9XID0gMTYwMDtcbmNvbnN0IFdPUkxEX0ggPSA5MDA7XG5jb25zdCBUUkFDS19ZID0gMzE1O1xuY29uc3QgRE9DS19NSU5fWCA9IDI0MDtcbmNvbnN0IERPQ0tfTUFYX1ggPSAxMzUwO1xuY29uc3QgRE9DS19NSU5fWSA9IDUxMDtcbmNvbnN0IERPQ0tfTUFYX1kgPSA3MDA7XG5cbmludGVyZmFjZSBSYWlsY2FyRW50aXR5IHtcbiAgaW5kZXg6IG51bWJlcjtcbiAgYmFzZVg6IG51bWJlcjtcbiAgY3VycmVudFg6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgc2xvdEdyYXBoaWNzOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGJhZGdlVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGJhZGdlQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgY291cGxlUmluZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBkZWNrV2lkdGg6IG51bWJlcjtcbiAgZGVja0hlaWdodDogbnVtYmVyO1xuICBwbGFua3M6IFBsYW5rRW50aXR5W107XG4gIGNvdXBsZWQ6IGJvb2xlYW47XG4gIGZyb3N0UGhhc2U6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFBsYW5rRW50aXR5IHtcbiAgaWQ6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBsb2NhdGlvbjogJ2RvY2snIHwgJ2Nhcic7XG4gIGNhckluZGV4OiBudW1iZXI7XG4gIHNsb3RJbmRleDogbnVtYmVyO1xuICBkb2NrWDogbnVtYmVyO1xuICBkb2NrWTogbnVtYmVyO1xuICBkcmFnU3RhcnRYOiBudW1iZXI7XG4gIGRyYWdTdGFydFk6IG51bWJlcjtcbiAgaXNEcmFnZ2luZzogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIExhbXBFbnRpdHkge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgZml4dHVyZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBnbG93OiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG59XG5cbmludGVyZmFjZSBMZWFmUGFydGljbGUge1xuICBnZng6IFBoYXNlci5HYW1lT2JqZWN0cy5FbGxpcHNlO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByb3RTcGVlZDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3RlYW1QdWZmIHtcbiAgZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBZYXJkU2NlbmVIb29rcyB7XG4gIGF1ZGlvOiBZYXJkQXVkaW87XG4gIG9uU3RhdGVDaGFuZ2U6IChzbmFwc2hvdDogWWFyZFNuYXBzaG90LCB3ZWF0aGVyTGFiZWw6IHN0cmluZywgc3RlcExhYmVsOiBzdHJpbmcpID0+IHZvaWQ7XG4gIG9uVG9hc3Q6IChtZXNzYWdlOiBzdHJpbmcsIGtpbmQ6ICdpbmZvJyB8ICdlcnJvcicgfCAnc3VjY2VzcycsIGR1cmF0aW9uTXM/OiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uRmxhc2hNYW5pZmVzdDogKGtpbmQ6ICdlcnJvcicgfCAnc3VjY2VzcycpID0+IHZvaWQ7XG4gIG9uV3JvbmdNYXRjaDogKHNuYXBzaG90OiBZYXJkU25hcHNob3QsIGJhbGFuY2VFcnJvcjogYm9vbGVhbikgPT4gdm9pZDtcbiAgb25IaWdoU2NvcmU6IChzY29yZTogbnVtYmVyLCBzaGlmdDogbnVtYmVyKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgWWFyZFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBob29rcyE6IFlhcmRTY2VuZUhvb2tzO1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gMztcbiAgcHJpdmF0ZSBzaGlmdEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBzdGVwSW5kZXggPSAwO1xuICBwcml2YXRlIGN1cnJlbnRTaGlmdDogU2hpZnRDb25maWcgPSBDQU1QQUlHTl9TSElGVFNbMF07XG4gIHByaXZhdGUgY3VycmVudFN0ZXA6IFNoaWZ0U3RlcCA9IENBTVBBSUdOX1NISUZUU1swXS5zdGVwc1swXTtcbiAgcHJpdmF0ZSBsYW1wc09uID0gdHJ1ZTtcbiAgcHJpdmF0ZSB0aW1lUmVtYWluaW5nOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBpc1RyYW5zaXRpb25pbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBlbGFwc2VkU2VjID0gMDtcbiAgcHJpdmF0ZSBuZXh0V2luZEd1c3RTZWMgPSA1LjU7XG4gIHByaXZhdGUgZHVza0FscGhhQ3VycmVudCA9IDA7XG4gIHByaXZhdGUgbmV4dFBsYW5rSWQgPSAxO1xuXG4gIC8vIFdvcmxkIGRpc3BsYXkgb2JqZWN0c1xuICBwcml2YXRlIHRyYWluUm9vdCE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbG9jb21vdGl2ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSByYWlsY2FyczogUmFpbGNhckVudGl0eVtdID0gW107XG4gIHByaXZhdGUgcGxhbmtzOiBQbGFua0VudGl0eVtdID0gW107XG4gIHByaXZhdGUgY29uZHVjdG9yITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGNvbmR1Y3RvckxhbnRlcm5HbG93ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNpZ25hbENvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc2lnbmFsU3dpdGNoITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNpZ25hbEdsb3chOiBQaGFzZXIuR2FtZU9iamVjdHMuQXJjO1xuICBwcml2YXRlIHNpZ25hbExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZG9ja1NjYWxlVGV4dCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGZyb3N0T3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBkdXNrT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHByaXZhdGUgbGFtcHM6IExhbXBFbnRpdHlbXSA9IFtdO1xuICBwcml2YXRlIGxlYXZlczogTGVhZlBhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBzdGVhbVB1ZmZzOiBTdGVhbVB1ZmZbXSA9IFtdO1xuICBwcml2YXRlIHN0ZWFtVGltZXIgPSAwO1xuXG4gIHByaXZhdGUgYm91bmRSZXNpemU/OiAoKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdZYXJkU2NlbmUnKTtcbiAgfVxuXG4gIHB1YmxpYyBjb25maWd1cmUoaG9va3M6IFlhcmRTY2VuZUhvb2tzLCBpbml0aWFsSGlnaFNjb3JlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmhvb2tzID0gaG9va3M7XG4gICAgdGhpcy5oaWdoU2NvcmUgPSBpbml0aWFsSGlnaFNjb3JlO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd5YXJkX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy95YXJkX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbG9jb21vdGl2ZScsICdhc3NldHMvc3ByaXRlcy9sb2NvbW90aXZlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZmxhdGJlZF9jYXInLCAnYXNzZXRzL3Nwcml0ZXMvZmxhdGJlZF9jYXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdleHByZXNzX2NhcicsICdhc3NldHMvc3ByaXRlcy9leHByZXNzX2Nhci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RpbWJlcl9wbGFuaycsICdhc3NldHMvc3ByaXRlcy90aW1iZXJfcGxhbmsucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb25kdWN0b3InLCAnYXNzZXRzL3Nwcml0ZXMvY29uZHVjdG9yLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgneWFyZF9sYW1wJywgJ2Fzc2V0cy9zcHJpdGVzL3lhcmRfbGFtcC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NpZ25hbF9zd2l0Y2gnLCAnYXNzZXRzL3Nwcml0ZXMvc2lnbmFsX3N3aXRjaC5wbmcnKTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgc2luZ2xldG9uIHNjZW5lIHN0YXRlIGNsZWFubHkgb24gYm9vdCBhbmQgc2NlbmUucmVzdGFydCgpXG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy5zaGlmdEluZGV4ID0gMDtcbiAgICB0aGlzLnN0ZXBJbmRleCA9IDA7XG4gICAgdGhpcy5yYWlsY2FycyA9IFtdO1xuICAgIHRoaXMucGxhbmtzID0gW107XG4gICAgdGhpcy5sYW1wcyA9IFtdO1xuICAgIHRoaXMubGVhdmVzID0gW107XG4gICAgdGhpcy5zdGVhbVB1ZmZzID0gW107XG4gICAgdGhpcy5pc1RyYW5zaXRpb25pbmcgPSBmYWxzZTtcbiAgICB0aGlzLmVsYXBzZWRTZWMgPSAwO1xuICAgIHRoaXMuc3RlYW1UaW1lciA9IDA7XG5cbiAgICB0aGlzLmNyZWF0ZUdsb3dUZXh0dXJlKCk7XG4gICAgdGhpcy5idWlsZFN0YXRpY1lhcmQoKTtcbiAgICB0aGlzLmJ1aWxkQXRtb3NwaGVyZSgpO1xuICAgIHRoaXMuYmluZEtleWJvYXJkKCk7XG4gICAgdGhpcy5zZXR1cFJlc3BvbnNpdmVDYW1lcmEoKTtcblxuICAgIC8vIFNob3cgbGl2ZSBhbmltYXRlZCBzaGlmdCAxIGJlaGluZCB0aGUgdGl0bGUgc2NyZWVuIVxuICAgIHRoaXMubG9hZFNoaWZ0KDAsIDAsIHRydWUpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVHbG93VGV4dHVyZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy50ZXh0dXJlcy5leGlzdHMoJ2xhbXBfZ2xvdycpKSByZXR1cm47XG4gICAgY29uc3Qgc2l6ZSA9IDI1NjtcbiAgICBjb25zdCBjYW52YXNUZXggPSB0aGlzLnRleHR1cmVzLmNyZWF0ZUNhbnZhcygnbGFtcF9nbG93Jywgc2l6ZSwgc2l6ZSk7XG4gICAgaWYgKCFjYW52YXNUZXgpIHJldHVybjtcbiAgICBjb25zdCBjdHggPSBjYW52YXNUZXguZ2V0Q29udGV4dCgpO1xuICAgIGNvbnN0IGdyYWQgPSBjdHguY3JlYXRlUmFkaWFsR3JhZGllbnQoc2l6ZSAvIDIsIHNpemUgLyAyLCAxMCwgc2l6ZSAvIDIsIHNpemUgLyAyLCBzaXplIC8gMik7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMCwgJ3JnYmEoMjU1LCAyMjQsIDEzMCwgMC44NSknKTtcbiAgICBncmFkLmFkZENvbG9yU3RvcCgwLjQyLCAncmdiYSgyNTUsIDE5MCwgODAsIDAuMzYpJyk7XG4gICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCAxNjAsIDQwLCAwKScpO1xuICAgIGN0eC5maWxsU3R5bGUgPSBncmFkO1xuICAgIGN0eC5maWxsUmVjdCgwLCAwLCBzaXplLCBzaXplKTtcbiAgICBjYW52YXNUZXgucmVmcmVzaCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFN0YXRpY1lhcmQoKTogdm9pZCB7XG4gICAgLy8gRnVsbC1ibGVlZCBpbGx1c3RyYXRlZCB0b3AtZG93biBmcmVpZ2h0IHlhcmQgYmFja2dyb3VuZFxuICAgIGNvbnN0IGJnID0gdGhpcy5hZGQuaW1hZ2UoV09STERfVyAvIDIsIFdPUkxEX0ggLyAyLCAneWFyZF9iZycpO1xuICAgIGNvbnN0IHNjYWxlWCA9IFdPUkxEX1cgLyBiZy53aWR0aDtcbiAgICBjb25zdCBzY2FsZVkgPSBXT1JMRF9IIC8gYmcuaGVpZ2h0O1xuICAgIGJnLnNldFNjYWxlKE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKSk7XG4gICAgYmcuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBTdWJ0bGUgZG9jayBzY2FsZSByZWFkb3V0IGVuZ3JhdmVkIG9uIHRoZSBib3R0b20gZWRnZSBvZiB0aGUgd29vZGVuIHBsYXRmb3JtXG4gICAgdGhpcy5kb2NrU2NhbGVUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KFdPUkxEX1cgLyAyLCA3NDIsICdMT0FESU5HIERPQ0s6IDAgTE9PU0UgUExBTktTJywge1xuICAgICAgICBmb250RmFtaWx5OiAnQ2hha3JhUGV0Y2gsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIwcHgnLFxuICAgICAgICBjb2xvcjogJyNmN2U2YzgnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDIyLCAyNiwgMzIsIDAuODIpJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiAxNCwgeTogNSB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIC8vIEZyb3N0IHNoaW1tZXIgZ3JhcGhpY3MgYWxvbmcgdGhlIHN0ZWVsIHJhaWxzICh2aXNpYmxlIGR1cmluZyBmcm9zdC9zdG9ybSBzaGlmdHMpXG4gICAgdGhpcy5mcm9zdE92ZXJsYXkgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDgpO1xuXG4gICAgLy8gVHJhaW4gY29udGFpbmVyIChob2xkcyBsb2NvbW90aXZlICsgcmFpbGNhcnMgc28gdGhlIHdob2xlIGNvbnNpc3QgY2FuIGFycml2ZS9kZXBhcnQgc21vb3RobHkpXG4gICAgdGhpcy50cmFpblJvb3QgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjApO1xuICAgIHRoaXMubG9jb21vdGl2ZSA9IHRoaXMuYWRkLmltYWdlKDEzNDAsIFRSQUNLX1ksICdsb2NvbW90aXZlJyk7XG4gICAgdGhpcy5sb2NvbW90aXZlLnNldFNjYWxlKDAuNzIpO1xuICAgIHRoaXMudHJhaW5Sb290LmFkZCh0aGlzLmxvY29tb3RpdmUpO1xuXG4gICAgLy8gRnJpZW5kbHkgcmFpbC15YXJkIGNvbmR1Y3RvciBzdGFuZGluZyBieSB0aGUgbGVmdCBzaWRlIG9mIHRoZSBkb2NrXG4gICAgdGhpcy5jb25kdWN0b3IgPSB0aGlzLmFkZC5pbWFnZSgxMjgsIDYwMCwgJ2NvbmR1Y3RvcicpLnNldFNjYWxlKDAuNTQpLnNldERlcHRoKDM1KTtcbiAgICB0aGlzLmNvbmR1Y3Rvci5zZXRBbmdsZSgtOTApOyAvLyBGYWNpbmcgcmlnaHQgdG93YXJkIHRoZSBkb2NrICYgdHJhaW5cbiAgICB0aGlzLmNvbmR1Y3RvckxhbnRlcm5HbG93ID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgxNTQsIDU3NCwgJ2xhbXBfZ2xvdycpXG4gICAgICAuc2V0U2NhbGUoMC43NSlcbiAgICAgIC5zZXRCbGVuZE1vZGUoUGhhc2VyLkJsZW5kTW9kZXMuQUREKVxuICAgICAgLnNldEFscGhhKDAuNTUpXG4gICAgICAuc2V0RGVwdGgoMzQpO1xuXG4gICAgLy8gSW50ZXJhY3RpdmUgUmFpbCBTaWduYWwgU3dpdGNoIGF0IHRoZSByaWdodCBlbmQgb2YgdGhlIGRvY2tcbiAgICB0aGlzLnNpZ25hbENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigxNDY4LCA1NjApLnNldERlcHRoKDM4KTtcbiAgICB0aGlzLnNpZ25hbFN3aXRjaCA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzaWduYWxfc3dpdGNoJykuc2V0U2NhbGUoMC41Mik7XG4gICAgdGhpcy5zaWduYWxHbG93ID0gdGhpcy5hZGQuY2lyY2xlKDIwLCA0LCAyNCwgMHhmZjRkNGYsIDAuNDgpLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpO1xuICAgIHRoaXMuc2lnbmFsTGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgODAsICdQVUxMIFNJR05BTCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0NoYWtyYVBldGNoLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNnB4JyxcbiAgICAgICAgY29sb3I6ICcjZmZkMTY2JyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgyMCwgMjQsIDMwLCAwLjg4KScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogOCwgeTogNCB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnNpZ25hbENvbnRhaW5lci5hZGQoW3RoaXMuc2lnbmFsU3dpdGNoLCB0aGlzLnNpZ25hbEdsb3csIHRoaXMuc2lnbmFsTGFiZWxdKTtcbiAgICB0aGlzLnNpZ25hbENvbnRhaW5lci5zZXRTaXplKDEzMCwgMTUwKTtcbiAgICB0aGlzLnNpZ25hbENvbnRhaW5lci5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUgfSk7XG4gICAgdGhpcy5zaWduYWxDb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgIHRoaXMucHVsbFNpZ25hbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEF0bW9zcGhlcmUoKTogdm9pZCB7XG4gICAgLy8gRHVzayBkYXJrbmVzcyB2ZWlsIChtdWx0aXBsaWVkL2RhcmtlbmVkIGluZGlnbyBvdmVyIHRoZSB5YXJkKVxuICAgIHRoaXMuZHVza092ZXJsYXkgPSB0aGlzLmFkZFxuICAgICAgLnJlY3RhbmdsZShXT1JMRF9XIC8gMiwgV09STERfSCAvIDIsIFdPUkxEX1cgKyA0MDAsIFdPUkxEX0ggKyA0MDAsIDB4MGIxMzJiLCAwKVxuICAgICAgLnNldERlcHRoKDY1KTtcblxuICAgIC8vIDMgT3ZlcmhlYWQgWWFyZCBMYW1wcyBhbG9uZyB0aGUgdXBwZXIgeWFyZCBjb3JyaWRvclxuICAgIGNvbnN0IGxhbXBYcyA9IFszNjAsIDc5MCwgMTIyMF07XG4gICAgY29uc3QgbGFtcFkgPSAxNzU7XG4gICAgZm9yIChjb25zdCBseCBvZiBsYW1wWHMpIHtcbiAgICAgIGNvbnN0IGdsb3cgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UobHgsIGxhbXBZICsgMTg1LCAnbGFtcF9nbG93JylcbiAgICAgICAgLnNldFNjYWxlKDMuMilcbiAgICAgICAgLnNldEJsZW5kTW9kZShQaGFzZXIuQmxlbmRNb2Rlcy5BREQpXG4gICAgICAgIC5zZXRBbHBoYSgwKVxuICAgICAgICAuc2V0RGVwdGgoNjgpO1xuICAgICAgY29uc3QgZml4dHVyZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShseCwgbGFtcFksICd5YXJkX2xhbXAnKVxuICAgICAgICAuc2V0U2NhbGUoMC40MilcbiAgICAgICAgLnNldERlcHRoKDcyKVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBmaXh0dXJlLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgICAgdGhpcy50b2dnbGVMYW1wcygpO1xuICAgICAgfSk7XG5cbiAgICAgIHRoaXMubGFtcHMucHVzaCh7IHg6IGx4LCB5OiBsYW1wWSwgZml4dHVyZSwgZ2xvdyB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGJpbmRLZXlib2FyZCgpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1TUEFDRScsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB0aGlzLnB1bGxTaWduYWwoKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1FTlRFUicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB0aGlzLnB1bGxTaWduYWwoKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1MJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMudG9nZ2xlTGFtcHMoKTtcbiAgICB9KTtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bi1SJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMucmVzZXRDdXJyZW50U3RlcCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cFJlc3BvbnNpdmVDYW1lcmEoKTogdm9pZCB7XG4gICAgY29uc3QgdXBkYXRlQ2FtZXJhID0gKCkgPT4ge1xuICAgICAgY29uc3QgY2FtID0gdGhpcy5jYW1lcmFzPy5tYWluO1xuICAgICAgaWYgKCFjYW0pIHJldHVybjtcbiAgICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgICAgY29uc3Qgem9vbSA9IE1hdGgubWluKHcgLyBXT1JMRF9XLCBoIC8gV09STERfSCk7XG4gICAgICBjYW0uc2V0Wm9vbSh6b29tKTtcbiAgICAgIGNhbS5jZW50ZXJPbihXT1JMRF9XIC8gMiwgV09STERfSCAvIDIpO1xuICAgIH07XG5cbiAgICB1cGRhdGVDYW1lcmEoKTtcbiAgICB0aGlzLmJvdW5kUmVzaXplID0gdXBkYXRlQ2FtZXJhO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHVwZGF0ZUNhbWVyYSk7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5ib3VuZFJlc2l6ZSkge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5ib3VuZFJlc2l6ZSk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICAvLyAtLS0tIFB1YmxpYyBDb250cm9sIEFQSSAtLS0tXG5cbiAgcHVibGljIHN0YXJ0TmV3R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLmhvb2tzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5ob29rcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMubG9hZFNoaWZ0KDAsIDAsIGZhbHNlKTtcbiAgICB0aGlzLmhvb2tzLm9uVG9hc3QoJ1NoaWZ0IDE6IENsaWNrIG9yIGRyYWcgMS80IHBsYW5rcyBvbnRvIHRoZSBmbGF0YmVkcywgdGhlbiBwdWxsIHRoZSBTaWduYWwhJywgJ2luZm8nLCA0MjAwKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIGNvbnRpbnVlRW5kbGVzcygpOiB2b2lkIHtcbiAgICB0aGlzLmhvb2tzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5ob29rcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCh0aGlzLmxpdmVzLCAzKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmxvYWRTaGlmdCh0aGlzLnNoaWZ0SW5kZXggKyAxLCAwLCBmYWxzZSk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyByZXNldEN1cnJlbnRTdGVwKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNUcmFuc2l0aW9uaW5nKSByZXR1cm47XG4gICAgdGhpcy5ob29rcy5hdWRpby5wbGF5KCd1aV9jbGljaycpO1xuICAgIHRoaXMubG9hZFNoaWZ0KHRoaXMuc2hpZnRJbmRleCwgdGhpcy5zdGVwSW5kZXgsIGZhbHNlKTtcbiAgICB0aGlzLmhvb2tzLm9uVG9hc3QoJ01hbmlmZXN0IHJlc2V0LicsICdpbmZvJywgMTgwMCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlTGFtcHMoKTogdm9pZCB7XG4gICAgdGhpcy5sYW1wc09uID0gIXRoaXMubGFtcHNPbjtcbiAgICB0aGlzLmhvb2tzLmF1ZGlvLnBsYXkoJ2xhbXBfY2xpY2snKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgLy8gLS0tLSBTaGlmdCAmIEVudGl0eSBDb25zdHJ1Y3Rpb24gLS0tLVxuXG4gIHByaXZhdGUgZ2V0U2hpZnRDb25maWcoaW5kZXg6IG51bWJlcik6IFNoaWZ0Q29uZmlnIHtcbiAgICBpZiAoaW5kZXggPCBDQU1QQUlHTl9TSElGVFMubGVuZ3RoKSB7XG4gICAgICByZXR1cm4gQ0FNUEFJR05fU0hJRlRTW2luZGV4XTtcbiAgICB9XG4gICAgcmV0dXJuIGdlbmVyYXRlRW5kbGVzc1NoaWZ0KGluZGV4ICsgMSk7XG4gIH1cblxuICBwcml2YXRlIGxvYWRTaGlmdChzaGlmdElkeDogbnVtYmVyLCBzdGVwSWR4OiBudW1iZXIsIGluc3RhbnQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLnNoaWZ0SW5kZXggPSBzaGlmdElkeDtcbiAgICB0aGlzLnN0ZXBJbmRleCA9IHN0ZXBJZHg7XG4gICAgdGhpcy5jdXJyZW50U2hpZnQgPSB0aGlzLmdldFNoaWZ0Q29uZmlnKHNoaWZ0SWR4KTtcbiAgICB0aGlzLmN1cnJlbnRTdGVwID0gdGhpcy5jdXJyZW50U2hpZnQuc3RlcHNbc3RlcElkeF07XG4gICAgdGhpcy5pc1RyYW5zaXRpb25pbmcgPSBmYWxzZTtcblxuICAgIC8vIFdlYXRoZXIgZGVmYXVsdHM6IGR1c2sgc3RhcnRzIHdpdGggbGFtcHMgT0ZGIHNvIHBsYXllciBub3RpY2VzICYgY2xpY2tzIGxhbXBzIVxuICAgIGNvbnN0IGlzRGFya1dlYXRoZXIgPSB0aGlzLmN1cnJlbnRTaGlmdC53ZWF0aGVyID09PSAnZHVzaycgfHwgdGhpcy5jdXJyZW50U2hpZnQud2VhdGhlciA9PT0gJ3N0b3JtJztcbiAgICB0aGlzLmxhbXBzT24gPSAhaXNEYXJrV2VhdGhlcjtcbiAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSB0aGlzLmN1cnJlbnRTaGlmdC50aW1lTGltaXRTZWNvbmRzID8/IG51bGw7XG4gICAgdGhpcy5uZXh0V2luZEd1c3RTZWMgPSA0LjU7XG5cbiAgICB0aGlzLmNsZWFyQ3VycmVudEVudGl0aWVzKCk7XG4gICAgdGhpcy50cmFpblJvb3QueCA9IDA7XG4gICAgdGhpcy5idWlsZFJhaWxjYXJzRm9yU3RlcCgpO1xuICAgIHRoaXMuYnVpbGRQbGFua3NGb3JTdGVwKCk7XG4gICAgdGhpcy5yZWZyZXNoRnJvc3RSYWlscygpO1xuXG4gICAgaWYgKCFpbnN0YW50KSB7XG4gICAgICBjb25zdCBzdGFydE9mZnNldCA9IC0zODA7XG4gICAgICBjb25zdCBsb2FkZWRQbGFua3MgPSB0aGlzLnBsYW5rcy5maWx0ZXIoKHApID0+IHAubG9jYXRpb24gPT09ICdjYXInKTtcbiAgICAgIGNvbnN0IGZpbmFsWHMgPSBsb2FkZWRQbGFua3MubWFwKChwKSA9PiBwLmNvbnRhaW5lci54KTtcbiAgICAgIHRoaXMudHJhaW5Sb290LnggPSBzdGFydE9mZnNldDtcbiAgICAgIGxvYWRlZFBsYW5rcy5mb3JFYWNoKChwLCBpZHgpID0+IHtcbiAgICAgICAgcC5jb250YWluZXIueCA9IGZpbmFsWHNbaWR4XSArIHN0YXJ0T2Zmc2V0O1xuICAgICAgfSk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGRDb3VudGVyKHtcbiAgICAgICAgZnJvbTogc3RhcnRPZmZzZXQsXG4gICAgICAgIHRvOiAwLFxuICAgICAgICBkdXJhdGlvbjogNTUwLFxuICAgICAgICBlYXNlOiAnQ3ViaWMuT3V0JyxcbiAgICAgICAgb25VcGRhdGU6ICh0dykgPT4ge1xuICAgICAgICAgIGNvbnN0IG94ID0gdHcuZ2V0VmFsdWUoKSA/PyAwO1xuICAgICAgICAgIHRoaXMudHJhaW5Sb290LnggPSBveDtcbiAgICAgICAgICBsb2FkZWRQbGFua3MuZm9yRWFjaCgocCwgaWR4KSA9PiB7XG4gICAgICAgICAgICBpZiAoIXAuaXNEcmFnZ2luZyAmJiBwLmxvY2F0aW9uID09PSAnY2FyJykge1xuICAgICAgICAgICAgICBwLmNvbnRhaW5lci54ID0gZmluYWxYc1tpZHhdICsgb3g7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgIH0sXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBpZiAoaXNEYXJrV2VhdGhlciAmJiB0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICB0aGlzLmhvb2tzLm9uVG9hc3QoJ0R1c2sgaXMgZmFsbGluZyEgQ2xpY2sgdGhlIG92ZXJoZWFkIHlhcmQgbGFtcHMgKG9yIHByZXNzIEwpIHRvIGxpZ2h0IHRoZSB0cmFja3MuJywgJ2luZm8nLCA0MDAwKTtcbiAgICB9XG5cbiAgICB0aGlzLnVwZGF0ZUFsbFJlYWRvdXRzKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJDdXJyZW50RW50aXRpZXMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBjYXIgb2YgdGhpcy5yYWlsY2Fycykge1xuICAgICAgY2FyLmNvbnRhaW5lci5kZXN0cm95KHRydWUpO1xuICAgIH1cbiAgICB0aGlzLnJhaWxjYXJzID0gW107XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wbGFua3MpIHtcbiAgICAgIHAuY29udGFpbmVyLmRlc3Ryb3kodHJ1ZSk7XG4gICAgfVxuICAgIHRoaXMucGxhbmtzID0gW107XG5cbiAgICBmb3IgKGNvbnN0IGxlYWYgb2YgdGhpcy5sZWF2ZXMpIHtcbiAgICAgIGxlYWYuZ2Z4LmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5sZWF2ZXMgPSBbXTtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRSYWlsY2Fyc0ZvclN0ZXAoKTogdm9pZCB7XG4gICAgY29uc3QgeyBudW1lcmF0b3IsIGRlbm9taW5hdG9yIH0gPSB0aGlzLmN1cnJlbnRTdGVwO1xuICAgIGNvbnN0IG1pbkNhcnMgPSBNYXRoLmNlaWwobnVtZXJhdG9yIC8gZGVub21pbmF0b3IpO1xuICAgIC8vIFByb3ZpZGUgZXhhY3QgbmVlZGVkIGNhcnMgKGF0IGxlYXN0IDIsIHVwIHRvIDQpXG4gICAgY29uc3QgbnVtQ2FycyA9IE1hdGgubWluKDQsIE1hdGgubWF4KDIsIG1pbkNhcnMgKyAobnVtZXJhdG9yICUgZGVub21pbmF0b3IgPT09IDAgPyAxIDogMCkpKTtcblxuICAgIGNvbnN0IGlzRXhwcmVzcyA9IHRoaXMuY3VycmVudFNoaWZ0LnNwZWNpYWwgPT09ICdleHByZXNzJztcbiAgICBjb25zdCB0ZXhLZXkgPSBpc0V4cHJlc3MgPyAnZXhwcmVzc19jYXInIDogJ2ZsYXRiZWRfY2FyJztcbiAgICBjb25zdCBjYXJTcGFjaW5nID0gbnVtQ2FycyA9PT0gNCA/IDI2NSA6IDI5NTtcbiAgICBjb25zdCBjYXJTY2FsZSA9IG51bUNhcnMgPT09IDQgPyAwLjY4IDogMC43NjtcblxuICAgIC8vIFBvc2l0aW9uIGxvY29tb3RpdmUgb24gdGhlIHJpZ2h0LCByYWlsY2FycyBleHRlbmRpbmcgbGVmdCBmcm9tIGxvY29tb3RpdmVcbiAgICBjb25zdCBsb2NvWCA9IDEzNjU7XG4gICAgdGhpcy5sb2NvbW90aXZlLnNldFBvc2l0aW9uKGxvY29YLCBUUkFDS19ZKTtcbiAgICB0aGlzLmxvY29tb3RpdmUuc2V0U2NhbGUobnVtQ2FycyA9PT0gNCA/IDAuNjggOiAwLjc0KTtcblxuICAgIC8vIEFudGlxdWUgdGludCBiYWRnZSBjdWVcbiAgICBpZiAodGhpcy5jdXJyZW50U2hpZnQuc3BlY2lhbCA9PT0gJ2FudGlxdWUnKSB7XG4gICAgICB0aGlzLmxvY29tb3RpdmUuc2V0VGludCgweGZmZGY5OSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMubG9jb21vdGl2ZS5jbGVhclRpbnQoKTtcbiAgICB9XG5cbiAgICBjb25zdCBzdGFydENhclggPSBsb2NvWCAtIDI0NSAtIChudW1DYXJzIC0gMSkgKiBjYXJTcGFjaW5nO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBudW1DYXJzOyBpKyspIHtcbiAgICAgIGNvbnN0IGJhc2VYID0gc3RhcnRDYXJYICsgaSAqIGNhclNwYWNpbmc7XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoYmFzZVgsIFRSQUNLX1kpO1xuXG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCB0ZXhLZXkpLnNldFNjYWxlKGNhclNjYWxlKTtcbiAgICAgIGNvbnN0IGRlY2tXaWR0aCA9IChpc0V4cHJlc3MgPyAyMjQgOiAyNTQpICogY2FyU2NhbGU7XG4gICAgICBjb25zdCBkZWNrSGVpZ2h0ID0gKGlzRXhwcmVzcyA/IDgwIDogODgpICogY2FyU2NhbGU7XG5cbiAgICAgIGNvbnN0IHNsb3RHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBjb3VwbGVSaW5nID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgICAgY29uc3QgYmFkZ2VCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBiYWRnZVRleHQgPSB0aGlzLmFkZFxuICAgICAgICAudGV4dCgwLCAtNzYsIGAwLyR7ZGVub21pbmF0b3J9YCwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgZm9udFNpemU6ICcxOHB4JyxcbiAgICAgICAgICBjb2xvcjogJyNmOGYxZTUnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAgIGNvbnRhaW5lci5hZGQoW3Nwcml0ZSwgc2xvdEdyYXBoaWNzLCBjb3VwbGVSaW5nLCBiYWRnZUJnLCBiYWRnZVRleHRdKTtcblxuICAgICAgLy8gQ2xpY2tpbmcgYW4gZW1wdHkvcGFydGlhbCByYWlsY2FyIGxvYWRzIGEgcGxhbmsgaW4gUGFjayBtb2RlLCBvciB1bmxvYWRzIG9uZSBpbiBVbnBhY2sgbW9kZVxuICAgICAgc3ByaXRlLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICAgIHNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNUcmFuc2l0aW9uaW5nKSByZXR1cm47XG4gICAgICAgIGNvbnN0IGNhciA9IHRoaXMucmFpbGNhcnNbaV07XG4gICAgICAgIGlmICghY2FyKSByZXR1cm47XG4gICAgICAgIGlmICh0aGlzLmN1cnJlbnRTdGVwLm1vZGUgPT09ICd1bnBhY2snICYmIGNhci5wbGFua3MubGVuZ3RoID4gMCkge1xuICAgICAgICAgIHRoaXMubW92ZVBsYW5rVG9Eb2NrKGNhci5wbGFua3NbY2FyLnBsYW5rcy5sZW5ndGggLSAxXSk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5jdXJyZW50U3RlcC5tb2RlID09PSAncGFjaycgJiYgY2FyLnBsYW5rcy5sZW5ndGggPCB0aGlzLmN1cnJlbnRTdGVwLmRlbm9taW5hdG9yKSB7XG4gICAgICAgICAgY29uc3QgZG9ja1BsYW5rID0gdGhpcy5wbGFua3MuZmluZCgocCkgPT4gcC5sb2NhdGlvbiA9PT0gJ2RvY2snKTtcbiAgICAgICAgICBpZiAoZG9ja1BsYW5rKSB0aGlzLm1vdmVQbGFua1RvQ2FyKGRvY2tQbGFuaywgaSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnRyYWluUm9vdC5hZGQoY29udGFpbmVyKTtcblxuICAgICAgY29uc3QgZW50aXR5OiBSYWlsY2FyRW50aXR5ID0ge1xuICAgICAgICBpbmRleDogaSxcbiAgICAgICAgYmFzZVgsXG4gICAgICAgIGN1cnJlbnRYOiBiYXNlWCxcbiAgICAgICAgY29udGFpbmVyLFxuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHNsb3RHcmFwaGljcyxcbiAgICAgICAgYmFkZ2VUZXh0LFxuICAgICAgICBiYWRnZUJnLFxuICAgICAgICBjb3VwbGVSaW5nLFxuICAgICAgICBkZWNrV2lkdGgsXG4gICAgICAgIGRlY2tIZWlnaHQsXG4gICAgICAgIHBsYW5rczogW10sXG4gICAgICAgIGNvdXBsZWQ6IGZhbHNlLFxuICAgICAgICBmcm9zdFBoYXNlOiBpICogMS42NSxcbiAgICAgIH07XG4gICAgICB0aGlzLnJhaWxjYXJzLnB1c2goZW50aXR5KTtcbiAgICAgIHRoaXMuZHJhd0NhclNsb3RzKGVudGl0eSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Q2FyU2xvdHMoY2FyOiBSYWlsY2FyRW50aXR5KTogdm9pZCB7XG4gICAgY29uc3QgZGVub20gPSB0aGlzLmN1cnJlbnRTdGVwLmRlbm9taW5hdG9yO1xuICAgIGNvbnN0IGcgPSBjYXIuc2xvdEdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IGxlZnQgPSAtY2FyLmRlY2tXaWR0aCAvIDI7XG4gICAgY29uc3QgdG9wID0gLWNhci5kZWNrSGVpZ2h0IC8gMjtcbiAgICBjb25zdCBzbG90VyA9IGNhci5kZWNrV2lkdGggLyBkZW5vbTtcblxuICAgIC8vIFN1YnRsZSByZWNlc3NlZCBzbG90IGdyaWRcbiAgICBnLmxpbmVTdHlsZSgyLCAweGY1YzQ2OSwgMC41NSk7XG4gICAgZy5zdHJva2VSZWN0KGxlZnQsIHRvcCwgY2FyLmRlY2tXaWR0aCwgY2FyLmRlY2tIZWlnaHQpO1xuXG4gICAgZm9yIChsZXQgcyA9IDE7IHMgPCBkZW5vbTsgcysrKSB7XG4gICAgICBjb25zdCBzeCA9IGxlZnQgKyBzICogc2xvdFc7XG4gICAgICBnLmxpbmVTdHlsZSgyLCAweGY1YzQ2OSwgMC41KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyhzeCwgdG9wICsgNCk7XG4gICAgICBnLmxpbmVUbyhzeCwgdG9wICsgY2FyLmRlY2tIZWlnaHQgLSA0KTtcbiAgICAgIGcuc3Ryb2tlUGF0aCgpO1xuICAgIH1cblxuICAgIC8vIENvdXBsaW5nIGluZGljYXRvciByaW5nIG9uIHJpZ2h0IGNvdXBsZXIgaWYgZnVsbFxuICAgIGNhci5jb3VwbGVSaW5nLmNsZWFyKCk7XG4gICAgaWYgKGNhci5jb3VwbGVkKSB7XG4gICAgICBjYXIuY291cGxlUmluZy5saW5lU3R5bGUoMywgMHg0OGM3NzQsIDAuOTUpO1xuICAgICAgY2FyLmNvdXBsZVJpbmcuc3Ryb2tlUm91bmRlZFJlY3QobGVmdCAtIDYsIHRvcCAtIDYsIGNhci5kZWNrV2lkdGggKyAxMiwgY2FyLmRlY2tIZWlnaHQgKyAxMiwgOCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBidWlsZFBsYW5rc0ZvclN0ZXAoKTogdm9pZCB7XG4gICAgY29uc3QgeyBtb2RlLCBudW1lcmF0b3IsIGRlbm9taW5hdG9yLCBleHRyYURvY2tQbGFua3MgPSAwIH0gPSB0aGlzLmN1cnJlbnRTdGVwO1xuICAgIGNvbnN0IHRvdGFsUGxhbmtzID0gbW9kZSA9PT0gJ3BhY2snID8gbnVtZXJhdG9yICsgZXh0cmFEb2NrUGxhbmtzIDogbnVtZXJhdG9yO1xuXG4gICAgLy8gQ29tcHV0ZSB0aWR5IGRvY2sgZ3JpZCBwb3NpdGlvbnNcbiAgICBjb25zdCBjb2xzID0gTWF0aC5taW4odG90YWxQbGFua3MsIDkpO1xuICAgIGNvbnN0IHJvd3MgPSBNYXRoLmNlaWwodG90YWxQbGFua3MgLyBjb2xzKTtcbiAgICBjb25zdCBjZWxsVyA9IE1hdGgubWluKDExNSwgKERPQ0tfTUFYX1ggLSBET0NLX01JTl9YKSAvIE1hdGgubWF4KDEsIGNvbHMpKTtcbiAgICBjb25zdCBjZWxsSCA9IHJvd3MgPiAxID8gOTQgOiAwO1xuICAgIGNvbnN0IHN0YXJ0WCA9IFdPUkxEX1cgLyAyIC0gKChjb2xzIC0gMSkgKiBjZWxsVykgLyAyO1xuICAgIGNvbnN0IHN0YXJ0WSA9IHJvd3MgPiAxID8gNTQ1IDogNTg1O1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0b3RhbFBsYW5rczsgaSsrKSB7XG4gICAgICBjb25zdCBjb2wgPSBpICUgY29scztcbiAgICAgIGNvbnN0IHJvdyA9IE1hdGguZmxvb3IoaSAvIGNvbHMpO1xuICAgICAgY29uc3QgZG9ja1ggPSBzdGFydFggKyBjb2wgKiBjZWxsVztcbiAgICAgIGNvbnN0IGRvY2tZID0gc3RhcnRZICsgcm93ICogY2VsbEg7XG5cbiAgICAgIGNvbnN0IHBsYW5rID0gdGhpcy5jcmVhdGVQbGFua0VudGl0eShkb2NrWCwgZG9ja1ksIGRlbm9taW5hdG9yKTtcbiAgICAgIHRoaXMucGxhbmtzLnB1c2gocGxhbmspO1xuXG4gICAgICBpZiAobW9kZSA9PT0gJ3VucGFjaycpIHtcbiAgICAgICAgLy8gUHJlLWxvYWQgZnVsbCBjYXJzIGxlZnQtdG8tcmlnaHQsIHJlbWFpbmRlciBvbiBlbmQtY2FyXG4gICAgICAgIGNvbnN0IGNhcklkeCA9IE1hdGguZmxvb3IoaSAvIGRlbm9taW5hdG9yKTtcbiAgICAgICAgaWYgKGNhcklkeCA8IHRoaXMucmFpbGNhcnMubGVuZ3RoKSB7XG4gICAgICAgICAgdGhpcy5wbGFjZVBsYW5rSW5DYXJJbW1lZGlhdGUocGxhbmssIGNhcklkeCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVBsYW5rRW50aXR5KGRvY2tYOiBudW1iZXIsIGRvY2tZOiBudW1iZXIsIGRlbm9taW5hdG9yOiBudW1iZXIpOiBQbGFua0VudGl0eSB7XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKGRvY2tYLCBkb2NrWSkuc2V0RGVwdGgoMzApO1xuICAgIGNvbnN0IHNoYWRvdyA9IHRoaXMuYWRkLnJlY3RhbmdsZSgzLCA1LCAzNiwgODIsIDB4MGIwZTEyLCAwLjQyKTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndGltYmVyX3BsYW5rJykuc2V0U2NhbGUoMC4zMik7XG4gICAgY29uc3QgbGFiZWwgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgYDEvJHtkZW5vbWluYXRvcn1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGNvbG9yOiAnIzIzMTQwNycsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJ3JnYmEoMjU1LCAyNDAsIDIwNCwgMC45KScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNCwgeTogMSB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW3NoYWRvdywgc3ByaXRlLCBsYWJlbF0pO1xuICAgIGNvbnRhaW5lci5zZXRTaXplKDUyLCA4Nik7XG4gICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSwgZHJhZ2dhYmxlOiB0cnVlIH0pO1xuXG4gICAgY29uc3QgcGxhbms6IFBsYW5rRW50aXR5ID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dFBsYW5rSWQrKyxcbiAgICAgIGNvbnRhaW5lcixcbiAgICAgIHNwcml0ZSxcbiAgICAgIGxhYmVsLFxuICAgICAgbG9jYXRpb246ICdkb2NrJyxcbiAgICAgIGNhckluZGV4OiAtMSxcbiAgICAgIHNsb3RJbmRleDogLTEsXG4gICAgICBkb2NrWCxcbiAgICAgIGRvY2tZLFxuICAgICAgZHJhZ1N0YXJ0WDogZG9ja1gsXG4gICAgICBkcmFnU3RhcnRZOiBkb2NrWSxcbiAgICAgIGlzRHJhZ2dpbmc6IGZhbHNlLFxuICAgIH07XG5cbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc1RyYW5zaXRpb25pbmcpIHJldHVybjtcbiAgICAgIHBsYW5rLmRyYWdTdGFydFggPSBjb250YWluZXIueDtcbiAgICAgIHBsYW5rLmRyYWdTdGFydFkgPSBjb250YWluZXIueTtcbiAgICAgIHBsYW5rLmlzRHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMuaG9va3MuYXVkaW8ucGxheSgncGxhbmtfcGlja3VwJywgeyBqaXR0ZXI6IDAuMDggfSk7XG4gICAgICBjb250YWluZXIuc2V0RGVwdGgoNTUpO1xuICAgICAgY29udGFpbmVyLnNldFNjYWxlKDEuMSk7XG4gICAgfSk7XG5cbiAgICBjb250YWluZXIub24oJ2RyYWcnLCAoX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBkcmFnWDogbnVtYmVyLCBkcmFnWTogbnVtYmVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzVHJhbnNpdGlvbmluZykgcmV0dXJuO1xuICAgICAgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocGxhbmsuZHJhZ1N0YXJ0WCwgcGxhbmsuZHJhZ1N0YXJ0WSwgZHJhZ1gsIGRyYWdZKSA+IDEwKSB7XG4gICAgICAgIHBsYW5rLmlzRHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgfVxuICAgICAgY29udGFpbmVyLnNldFBvc2l0aW9uKGRyYWdYLCBkcmFnWSk7XG4gICAgfSk7XG5cbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJ1cCcsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNUcmFuc2l0aW9uaW5nKSByZXR1cm47XG4gICAgICBjb250YWluZXIuc2V0U2NhbGUoMSk7XG4gICAgICBjb250YWluZXIuc2V0RGVwdGgoMzApO1xuXG4gICAgICBpZiAoIXBsYW5rLmlzRHJhZ2dpbmcpIHtcbiAgICAgICAgLy8gQ3Jpc3Agc2luZ2xlLWNsaWNrIC8gdGFwIHRvZ2dsZSFcbiAgICAgICAgaWYgKHBsYW5rLmxvY2F0aW9uID09PSAnZG9jaycpIHtcbiAgICAgICAgICBjb25zdCB0YXJnZXRDYXIgPSB0aGlzLmZpbmRGaXJzdE9wZW5DYXJJbmRleCgpO1xuICAgICAgICAgIGlmICh0YXJnZXRDYXIgIT09IC0xKSB7XG4gICAgICAgICAgICB0aGlzLm1vdmVQbGFua1RvQ2FyKHBsYW5rLCB0YXJnZXRDYXIpO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICB0aGlzLnNuYXBQbGFua0JhY2socGxhbmspO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLm1vdmVQbGFua1RvRG9jayhwbGFuayk7XG4gICAgICAgIH1cbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyBEcmFnLWFuZC1kcm9wIHJlc29sdXRpb25cbiAgICAgIGNvbnN0IGRyb3BYID0gY29udGFpbmVyLng7XG4gICAgICBjb25zdCBkcm9wWSA9IGNvbnRhaW5lci55O1xuXG4gICAgICAvLyBDaGVjayBpZiBkcm9wcGVkIG9udG8gYSByYWlsY2FyXG4gICAgICBpZiAoZHJvcFkgPCA0NTUpIHtcbiAgICAgICAgbGV0IGJlc3RDYXIgPSAtMTtcbiAgICAgICAgbGV0IGJlc3REaXN0ID0gMTcwO1xuICAgICAgICBmb3IgKGNvbnN0IGNhciBvZiB0aGlzLnJhaWxjYXJzKSB7XG4gICAgICAgICAgY29uc3Qgd3ggPSB0aGlzLnRyYWluUm9vdC54ICsgY2FyLmNvbnRhaW5lci54O1xuICAgICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmFicyhkcm9wWCAtIHd4KTtcbiAgICAgICAgICBpZiAoZGlzdCA8IGJlc3REaXN0ICYmIGNhci5wbGFua3MubGVuZ3RoIDwgdGhpcy5jdXJyZW50U3RlcC5kZW5vbWluYXRvcikge1xuICAgICAgICAgICAgYmVzdERpc3QgPSBkaXN0O1xuICAgICAgICAgICAgYmVzdENhciA9IGNhci5pbmRleDtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgaWYgKGJlc3RDYXIgIT09IC0xKSB7XG4gICAgICAgICAgdGhpcy5tb3ZlUGxhbmtUb0NhcihwbGFuaywgYmVzdENhcik7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIGlmIGRyb3BwZWQgb250byB0aGUgd29vZGVuIGRvY2tcbiAgICAgIGlmIChkcm9wWSA+PSA0NDUpIHtcbiAgICAgICAgcGxhbmsuZG9ja1ggPSBQaGFzZXIuTWF0aC5DbGFtcChkcm9wWCwgRE9DS19NSU5fWCwgRE9DS19NQVhfWCk7XG4gICAgICAgIHBsYW5rLmRvY2tZID0gUGhhc2VyLk1hdGguQ2xhbXAoZHJvcFksIERPQ0tfTUlOX1ksIERPQ0tfTUFYX1kpO1xuICAgICAgICB0aGlzLm1vdmVQbGFua1RvRG9jayhwbGFuayk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgdGhpcy5zbmFwUGxhbmtCYWNrKHBsYW5rKTtcbiAgICB9KTtcblxuICAgIHJldHVybiBwbGFuaztcbiAgfVxuXG4gIHByaXZhdGUgZmluZEZpcnN0T3BlbkNhckluZGV4KCk6IG51bWJlciB7XG4gICAgY29uc3QgY2FwID0gdGhpcy5jdXJyZW50U3RlcC5kZW5vbWluYXRvcjtcbiAgICBmb3IgKGNvbnN0IGNhciBvZiB0aGlzLnJhaWxjYXJzKSB7XG4gICAgICBpZiAoY2FyLnBsYW5rcy5sZW5ndGggPCBjYXApIHJldHVybiBjYXIuaW5kZXg7XG4gICAgfVxuICAgIHJldHVybiAtMTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0U2xvdFdvcmxkUG9zKGNhcjogUmFpbGNhckVudGl0eSwgc2xvdEluZGV4OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGNvbnN0IGRlbm9tID0gdGhpcy5jdXJyZW50U3RlcC5kZW5vbWluYXRvcjtcbiAgICBjb25zdCBzbG90VyA9IGNhci5kZWNrV2lkdGggLyBkZW5vbTtcbiAgICBjb25zdCBsb2NhbFggPSAtY2FyLmRlY2tXaWR0aCAvIDIgKyBzbG90VyAqIChzbG90SW5kZXggKyAwLjUpO1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLnRyYWluUm9vdC54ICsgY2FyLmNvbnRhaW5lci54ICsgbG9jYWxYLFxuICAgICAgeTogdGhpcy50cmFpblJvb3QueSArIGNhci5jb250YWluZXIueSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBwbGFjZVBsYW5rSW5DYXJJbW1lZGlhdGUocGxhbms6IFBsYW5rRW50aXR5LCBjYXJJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2FyID0gdGhpcy5yYWlsY2Fyc1tjYXJJbmRleF07XG4gICAgaWYgKCFjYXIpIHJldHVybjtcbiAgICBwbGFuay5sb2NhdGlvbiA9ICdjYXInO1xuICAgIHBsYW5rLmNhckluZGV4ID0gY2FySW5kZXg7XG4gICAgcGxhbmsuc2xvdEluZGV4ID0gY2FyLnBsYW5rcy5sZW5ndGg7XG4gICAgY2FyLnBsYW5rcy5wdXNoKHBsYW5rKTtcbiAgICB0aGlzLnN5bmNDYXJQbGFua1NjYWxlcyhjYXIpO1xuICAgIGNhci5jb3VwbGVkID0gY2FyLnBsYW5rcy5sZW5ndGggPT09IHRoaXMuY3VycmVudFN0ZXAuZGVub21pbmF0b3I7XG4gICAgdGhpcy5kcmF3Q2FyU2xvdHMoY2FyKTtcbiAgfVxuXG4gIHByaXZhdGUgbW92ZVBsYW5rVG9DYXIocGxhbms6IFBsYW5rRW50aXR5LCBjYXJJbmRleDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgdGFyZ2V0Q2FyID0gdGhpcy5yYWlsY2Fyc1tjYXJJbmRleF07XG4gICAgaWYgKCF0YXJnZXRDYXIgfHwgdGFyZ2V0Q2FyLnBsYW5rcy5sZW5ndGggPj0gdGhpcy5jdXJyZW50U3RlcC5kZW5vbWluYXRvcikge1xuICAgICAgdGhpcy5zbmFwUGxhbmtCYWNrKHBsYW5rKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBSZW1vdmUgZnJvbSBvbGQgY2FyIGlmIGFscmVhZHkgb24gYSBjYXJcbiAgICBpZiAocGxhbmsubG9jYXRpb24gPT09ICdjYXInICYmIHBsYW5rLmNhckluZGV4ICE9PSAtMSkge1xuICAgICAgY29uc3Qgb2xkQ2FyID0gdGhpcy5yYWlsY2Fyc1twbGFuay5jYXJJbmRleF07XG4gICAgICBvbGRDYXIucGxhbmtzID0gb2xkQ2FyLnBsYW5rcy5maWx0ZXIoKHApID0+IHAgIT09IHBsYW5rKTtcbiAgICAgIG9sZENhci5jb3VwbGVkID0gb2xkQ2FyLnBsYW5rcy5sZW5ndGggPT09IHRoaXMuY3VycmVudFN0ZXAuZGVub21pbmF0b3I7XG4gICAgICB0aGlzLnJlaW5kZXhDYXJQbGFua3Mob2xkQ2FyKTtcbiAgICAgIHRoaXMuZHJhd0NhclNsb3RzKG9sZENhcik7XG4gICAgfVxuXG4gICAgcGxhbmsubG9jYXRpb24gPSAnY2FyJztcbiAgICBwbGFuay5jYXJJbmRleCA9IGNhckluZGV4O1xuICAgIHBsYW5rLnNsb3RJbmRleCA9IHRhcmdldENhci5wbGFua3MubGVuZ3RoO1xuICAgIHRhcmdldENhci5wbGFua3MucHVzaChwbGFuayk7XG5cbiAgICBjb25zdCBwb3MgPSB0aGlzLmdldFNsb3RXb3JsZFBvcyh0YXJnZXRDYXIsIHBsYW5rLnNsb3RJbmRleCk7XG4gICAgY29uc3Qgc2xvdFNjYWxlID0gdGhpcy5jb21wdXRlUGxhbmtTY2FsZUZvckNhcih0YXJnZXRDYXIpO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHBsYW5rLmNvbnRhaW5lcixcbiAgICAgIHg6IHBvcy54LFxuICAgICAgeTogcG9zLnksXG4gICAgICBkdXJhdGlvbjogMTUwLFxuICAgICAgZWFzZTogJ1F1YWQuT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgcGxhbmsuc3ByaXRlLnNldFNjYWxlKHNsb3RTY2FsZS5zeCwgc2xvdFNjYWxlLnN5KTtcbiAgICAgIH0sXG4gICAgfSk7XG4gICAgcGxhbmsuc3ByaXRlLnNldFNjYWxlKHNsb3RTY2FsZS5zeCwgc2xvdFNjYWxlLnN5KTtcbiAgICBwbGFuay5sYWJlbC5zZXRGb250U2l6ZSh0aGlzLmN1cnJlbnRTdGVwLmRlbm9taW5hdG9yID49IDYgPyAnMTJweCcgOiAnMTRweCcpO1xuXG4gICAgdGhpcy5ob29rcy5hdWRpby5wbGF5KCdwbGFua190aHVkJywgeyBqaXR0ZXI6IDAuMDggfSk7XG5cbiAgICAvLyBDaGVjayBpZiB0aGlzIGNhciBqdXN0IGJlY2FtZSBGVUxMIC0+IGF1dG8tY291cGxlIVxuICAgIGlmICh0YXJnZXRDYXIucGxhbmtzLmxlbmd0aCA9PT0gdGhpcy5jdXJyZW50U3RlcC5kZW5vbWluYXRvcikge1xuICAgICAgdGFyZ2V0Q2FyLmNvdXBsZWQgPSB0cnVlO1xuICAgICAgdGhpcy5kcmF3Q2FyU2xvdHModGFyZ2V0Q2FyKTtcbiAgICAgIHRoaXMuaG9va3MuYXVkaW8ucGxheSgnY2FyX2NvdXBsZScpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogdGFyZ2V0Q2FyLmNvbnRhaW5lcixcbiAgICAgICAgeTogVFJBQ0tfWSAtIDcsXG4gICAgICAgIGR1cmF0aW9uOiA5MCxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgZWFzZTogJ1F1YWQuT3V0JyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlQWxsUmVhZG91dHMoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBtb3ZlUGxhbmtUb0RvY2socGxhbms6IFBsYW5rRW50aXR5KTogdm9pZCB7XG4gICAgaWYgKHBsYW5rLmxvY2F0aW9uID09PSAnY2FyJyAmJiBwbGFuay5jYXJJbmRleCAhPT0gLTEpIHtcbiAgICAgIGNvbnN0IG9sZENhciA9IHRoaXMucmFpbGNhcnNbcGxhbmsuY2FySW5kZXhdO1xuICAgICAgb2xkQ2FyLnBsYW5rcyA9IG9sZENhci5wbGFua3MuZmlsdGVyKChwKSA9PiBwICE9PSBwbGFuayk7XG4gICAgICBvbGRDYXIuY291cGxlZCA9IG9sZENhci5wbGFua3MubGVuZ3RoID09PSB0aGlzLmN1cnJlbnRTdGVwLmRlbm9taW5hdG9yO1xuICAgICAgdGhpcy5yZWluZGV4Q2FyUGxhbmtzKG9sZENhcik7XG4gICAgICB0aGlzLmRyYXdDYXJTbG90cyhvbGRDYXIpO1xuICAgIH1cblxuICAgIHBsYW5rLmxvY2F0aW9uID0gJ2RvY2snO1xuICAgIHBsYW5rLmNhckluZGV4ID0gLTE7XG4gICAgcGxhbmsuc2xvdEluZGV4ID0gLTE7XG4gICAgcGxhbmsuc3ByaXRlLnNldFNjYWxlKDAuMzIsIDAuMzIpO1xuICAgIHBsYW5rLmxhYmVsLnNldEZvbnRTaXplKCcxNXB4Jyk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogcGxhbmsuY29udGFpbmVyLFxuICAgICAgeDogcGxhbmsuZG9ja1gsXG4gICAgICB5OiBwbGFuay5kb2NrWSxcbiAgICAgIGR1cmF0aW9uOiAxNjAsXG4gICAgICBlYXNlOiAnUXVhZC5PdXQnLFxuICAgIH0pO1xuXG4gICAgdGhpcy5ob29rcy5hdWRpby5wbGF5KCdwbGFua190aHVkJywgeyByYXRlOiAxLjEyLCBqaXR0ZXI6IDAuMDYgfSk7XG4gICAgdGhpcy51cGRhdGVBbGxSZWFkb3V0cygpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHNuYXBQbGFua0JhY2socGxhbms6IFBsYW5rRW50aXR5KTogdm9pZCB7XG4gICAgaWYgKHBsYW5rLmxvY2F0aW9uID09PSAnZG9jaycpIHtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHBsYW5rLmNvbnRhaW5lcixcbiAgICAgICAgeDogcGxhbmsuZG9ja1gsXG4gICAgICAgIHk6IHBsYW5rLmRvY2tZLFxuICAgICAgICBkdXJhdGlvbjogMTMwLFxuICAgICAgICBlYXNlOiAnUXVhZC5PdXQnLFxuICAgICAgfSk7XG4gICAgfSBlbHNlIGlmIChwbGFuay5jYXJJbmRleCAhPT0gLTEpIHtcbiAgICAgIGNvbnN0IGNhciA9IHRoaXMucmFpbGNhcnNbcGxhbmsuY2FySW5kZXhdO1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXRTbG90V29ybGRQb3MoY2FyLCBwbGFuay5zbG90SW5kZXgpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogcGxhbmsuY29udGFpbmVyLFxuICAgICAgICB4OiBwb3MueCxcbiAgICAgICAgeTogcG9zLnksXG4gICAgICAgIGR1cmF0aW9uOiAxMzAsXG4gICAgICAgIGVhc2U6ICdRdWFkLk91dCcsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNvbXB1dGVQbGFua1NjYWxlRm9yQ2FyKGNhcjogUmFpbGNhckVudGl0eSk6IHsgc3g6IG51bWJlcjsgc3k6IG51bWJlciB9IHtcbiAgICBjb25zdCBkZW5vbSA9IHRoaXMuY3VycmVudFN0ZXAuZGVub21pbmF0b3I7XG4gICAgY29uc3Qgc2xvdFcgPSAoY2FyLmRlY2tXaWR0aCAvIGRlbm9tKSAqIDAuODQ7XG4gICAgY29uc3Qgc2xvdEggPSBjYXIuZGVja0hlaWdodCAqIDAuODg7XG4gICAgLy8gdGltYmVyX3BsYW5rIG9wYXF1ZSBib2R5IGlzIH44OXgyNDggaW5zaWRlIDEyOHgyNTZcbiAgICByZXR1cm4ge1xuICAgICAgc3g6IE1hdGgubWluKDAuMzIsIHNsb3RXIC8gOTIpLFxuICAgICAgc3k6IE1hdGgubWluKDAuMzIsIHNsb3RIIC8gMjQyKSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSByZWluZGV4Q2FyUGxhbmtzKGNhcjogUmFpbGNhckVudGl0eSk6IHZvaWQge1xuICAgIGNhci5wbGFua3MuZm9yRWFjaCgocCwgaWR4KSA9PiB7XG4gICAgICBwLnNsb3RJbmRleCA9IGlkeDtcbiAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0U2xvdFdvcmxkUG9zKGNhciwgaWR4KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHAuY29udGFpbmVyLFxuICAgICAgICB4OiBwb3MueCxcbiAgICAgICAgeTogcG9zLnksXG4gICAgICAgIGR1cmF0aW9uOiAxMjAsXG4gICAgICAgIGVhc2U6ICdRdWFkLk91dCcsXG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY0NhclBsYW5rU2NhbGVzKGNhcjogUmFpbGNhckVudGl0eSk6IHZvaWQge1xuICAgIGNvbnN0IHMgPSB0aGlzLmNvbXB1dGVQbGFua1NjYWxlRm9yQ2FyKGNhcik7XG4gICAgY2FyLnBsYW5rcy5mb3JFYWNoKChwLCBpZHgpID0+IHtcbiAgICAgIHAuc2xvdEluZGV4ID0gaWR4O1xuICAgICAgY29uc3QgcG9zID0gdGhpcy5nZXRTbG90V29ybGRQb3MoY2FyLCBpZHgpO1xuICAgICAgcC5jb250YWluZXIuc2V0UG9zaXRpb24ocG9zLngsIHBvcy55KTtcbiAgICAgIHAuc3ByaXRlLnNldFNjYWxlKHMuc3gsIHMuc3kpO1xuICAgICAgcC5sYWJlbC5zZXRGb250U2l6ZSh0aGlzLmN1cnJlbnRTdGVwLmRlbm9taW5hdG9yID49IDYgPyAnMTJweCcgOiAnMTRweCcpO1xuICAgIH0pO1xuICB9XG5cbiAgLy8gLS0tLSBFcXVpdmFsZW5jZSBDaGVjayAmIERpc3BhdGNoIC0tLS1cblxuICBwcml2YXRlIGNoZWNrQmFsYW5jZWRPcmRlcigpOiBib29sZWFuIHtcbiAgICBpZiAoIXRoaXMuY3VycmVudFNoaWZ0LnJlcXVpcmVCYWxhbmNlZE9yZGVyIHx8IHRoaXMuY3VycmVudFN0ZXAubW9kZSAhPT0gJ3BhY2snKSB7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG4gICAgY29uc3QgY2FwID0gdGhpcy5jdXJyZW50U3RlcC5kZW5vbWluYXRvcjtcbiAgICBsZXQgc2Vlbk5vbkZ1bGwgPSBmYWxzZTtcbiAgICBmb3IgKGNvbnN0IGNhciBvZiB0aGlzLnJhaWxjYXJzKSB7XG4gICAgICBpZiAoc2Vlbk5vbkZ1bGwgJiYgY2FyLnBsYW5rcy5sZW5ndGggPiAwKSByZXR1cm4gZmFsc2U7XG4gICAgICBpZiAoY2FyLnBsYW5rcy5sZW5ndGggPCBjYXApIHNlZW5Ob25GdWxsID0gdHJ1ZTtcbiAgICB9XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIGlzQ3VycmVudEV4YWN0TWF0Y2goKTogYm9vbGVhbiB7XG4gICAgY29uc3QgdHJhaW5Db3VudCA9IHRoaXMucmFpbGNhcnMucmVkdWNlKChzdW0sIGMpID0+IHN1bSArIGMucGxhbmtzLmxlbmd0aCwgMCk7XG4gICAgY29uc3QgZG9ja0NvdW50ID0gdGhpcy5wbGFua3MuZmlsdGVyKChwKSA9PiBwLmxvY2F0aW9uID09PSAnZG9jaycpLmxlbmd0aDtcblxuICAgIGlmICh0aGlzLmN1cnJlbnRTdGVwLm1vZGUgPT09ICdwYWNrJykge1xuICAgICAgcmV0dXJuIHRyYWluQ291bnQgPT09IHRoaXMuY3VycmVudFN0ZXAubnVtZXJhdG9yICYmIHRoaXMuY2hlY2tCYWxhbmNlZE9yZGVyKCk7XG4gICAgfVxuICAgIHJldHVybiBkb2NrQ291bnQgPT09IHRoaXMuY3VycmVudFN0ZXAubnVtZXJhdG9yO1xuICB9XG5cbiAgcHVibGljIHB1bGxTaWduYWwoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc1RyYW5zaXRpb25pbmcpIHJldHVybjtcblxuICAgIGNvbnN0IGV4YWN0ID0gdGhpcy5pc0N1cnJlbnRFeGFjdE1hdGNoKCk7XG4gICAgY29uc3QgYmFsYW5jZU9rID0gdGhpcy5jaGVja0JhbGFuY2VkT3JkZXIoKTtcblxuICAgIGlmICghZXhhY3QpIHtcbiAgICAgIC8vIEdlbnRsZSB3aGlzdGxlIHdhcm5pbmcgKyByZWQgZmxhc2ggKyBoZWxwZnVsIG1hdGggaGludFxuICAgICAgdGhpcy5ob29rcy5hdWRpby5wbGF5KCd3aGlzdGxlX3dhcm4nKTtcbiAgICAgIHRoaXMuaG9va3Mub25GbGFzaE1hbmlmZXN0KCdlcnJvcicpO1xuICAgICAgdGhpcy5ob29rcy5vbldyb25nTWF0Y2godGhpcy5nZXRTbmFwc2hvdCgpLCAhYmFsYW5jZU9rKTtcblxuICAgICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSAxKTtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE4MCwgMC4wMDQpO1xuXG4gICAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgICAgdGhpcy5ob29rcy5vbkhpZ2hTY29yZSh0aGlzLnNjb3JlLCB0aGlzLnNoaWZ0SW5kZXgpO1xuICAgICAgfVxuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBFeGFjdCBlcXVpdmFsZW5jZSEgQ2xlYXIgc2lnbmFsIGFuZCBkaXNwYXRjaCFcbiAgICB0aGlzLmlzVHJhbnNpdGlvbmluZyA9IHRydWU7XG4gICAgdGhpcy5ob29rcy5hdWRpby5wbGF5KCdzaWduYWxfYmVsbCcpO1xuICAgIHRoaXMuaG9va3MuYXVkaW8ucGxheSgndHJhaW5fZGVwYXJ0Jyk7XG4gICAgdGhpcy5ob29rcy5vbkZsYXNoTWFuaWZlc3QoJ3N1Y2Nlc3MnKTtcblxuICAgIGNvbnN0IGJhc2VQdHMgPSAxNTAgKyB0aGlzLnNoaWZ0SW5kZXggKiAzMDtcbiAgICBjb25zdCBzcGVlZEJvbnVzID0gdGhpcy50aW1lUmVtYWluaW5nICE9PSBudWxsID8gTWF0aC5jZWlsKHRoaXMudGltZVJlbWFpbmluZykgKiA1IDogMDtcbiAgICB0aGlzLnNjb3JlICs9IGJhc2VQdHMgKyBzcGVlZEJvbnVzO1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICB9XG4gICAgdGhpcy5ob29rcy5vbkhpZ2hTY29yZSh0aGlzLnNjb3JlLCB0aGlzLnNoaWZ0SW5kZXggKyAxKTtcblxuICAgIGNvbnN0IGQgPSB0aGlzLmN1cnJlbnRTdGVwLmRlbm9taW5hdG9yO1xuICAgIGNvbnN0IGVxVGV4dCA9IGAke2Zvcm1hdEltcHJvcGVyKHRoaXMuY3VycmVudFN0ZXAubnVtZXJhdG9yLCBkKX0gPSAke2Zvcm1hdE1peGVkKHRoaXMuY3VycmVudFN0ZXAubnVtZXJhdG9yLCBkKX1gO1xuICAgIHRoaXMuaG9va3Mub25Ub2FzdChgU2lnbmFsIENsZWFyZWQhICR7ZXFUZXh0fSAoKyR7YmFzZVB0cyArIHNwZWVkQm9udXN9IHB0cylgLCAnc3VjY2VzcycsIDI2MDApO1xuXG4gICAgLy8gQW5pbWF0ZSBjb25kdWN0b3Igd2F2aW5nICYgZ3JlZW4gc2lnbmFsIGdsb3dcbiAgICB0aGlzLnNpZ25hbEdsb3cuc2V0RmlsbFN0eWxlKDB4NDhjNzc0LCAwLjgpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmNvbmR1Y3RvcixcbiAgICAgIHk6IDU4NixcbiAgICAgIGR1cmF0aW9uOiAxNDAsXG4gICAgICB5b3lvOiB0cnVlLFxuICAgICAgcmVwZWF0OiAyLFxuICAgIH0pO1xuXG4gICAgLy8gQ2h1ZyB0cmFpbiBvdXQgdG8gdGhlIHJpZ2h0IChtb3ZpbmcgbG9hZGVkIHBsYW5rcyB3aXRoIGl0ISlcbiAgICBjb25zdCBsb2FkZWRQbGFua3MgPSB0aGlzLnBsYW5rcy5maWx0ZXIoKHApID0+IHAubG9jYXRpb24gPT09ICdjYXInKTtcbiAgICBjb25zdCBzdGFydFRyYWluWCA9IHRoaXMudHJhaW5Sb290Lng7XG4gICAgY29uc3QgcGxhbmtTdGFydFhzID0gbG9hZGVkUGxhbmtzLm1hcCgocCkgPT4gcC5jb250YWluZXIueCk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGRDb3VudGVyKHtcbiAgICAgIGZyb206IDAsXG4gICAgICB0bzogMTgwMCxcbiAgICAgIGR1cmF0aW9uOiAxMTAwLFxuICAgICAgZWFzZTogJ1F1YWQuSW4nLFxuICAgICAgb25VcGRhdGU6ICh0dykgPT4ge1xuICAgICAgICBjb25zdCBkeCA9IHR3LmdldFZhbHVlKCkgPz8gMDtcbiAgICAgICAgdGhpcy50cmFpblJvb3QueCA9IHN0YXJ0VHJhaW5YICsgZHg7XG4gICAgICAgIGxvYWRlZFBsYW5rcy5mb3JFYWNoKChwLCBpZHgpID0+IHtcbiAgICAgICAgICBwLmNvbnRhaW5lci54ID0gcGxhbmtTdGFydFhzW2lkeF0gKyBkeDtcbiAgICAgICAgfSk7XG4gICAgICB9LFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4ge1xuICAgICAgICB0aGlzLmFkdmFuY2VBZnRlclN0ZXAoKTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlQWZ0ZXJTdGVwKCk6IHZvaWQge1xuICAgIC8vIENoZWNrIGlmIGN1cnJlbnQgc2hpZnQgaGFzIGFub3RoZXIgc3RlcCAoZS5nLiBPdmVyc2l6ZWQgSGVhdnkgSGF1bClcbiAgICBpZiAodGhpcy5zdGVwSW5kZXggKyAxIDwgdGhpcy5jdXJyZW50U2hpZnQuc3RlcHMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmxvYWRTaGlmdCh0aGlzLnNoaWZ0SW5kZXgsIHRoaXMuc3RlcEluZGV4ICsgMSwgZmFsc2UpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIENvbXBsZXRlZCBjYW1wYWlnbiBTaGlmdCA4IC0+IGNlbGVicmF0ZSBWaWN0b3J5ICh3aXRoIEVuZGxlc3Mgb3B0aW9uKVxuICAgIGlmICh0aGlzLnNoaWZ0SW5kZXggKyAxID09PSBDQU1QQUlHTl9TSElGVFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICd2aWN0b3J5JztcbiAgICAgIHRoaXMuaXNUcmFuc2l0aW9uaW5nID0gZmFsc2U7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIE90aGVyd2lzZSByb2xsIGluIG5leHQgc2hpZnQhXG4gICAgdGhpcy5sb2FkU2hpZnQodGhpcy5zaGlmdEluZGV4ICsgMSwgMCwgZmFsc2UpO1xuICB9XG5cbiAgLy8gLS0tLSBXZWF0aGVyLCBQYXJ0aWNsZXMgJiBTaW11bGF0aW9uIExvb3AgLS0tLVxuXG4gIHByaXZhdGUgcmVmcmVzaEZyb3N0UmFpbHMoKTogdm9pZCB7XG4gICAgdGhpcy5mcm9zdE92ZXJsYXkuY2xlYXIoKTtcbiAgICBjb25zdCBpc0Zyb3N0ID0gdGhpcy5jdXJyZW50U2hpZnQud2VhdGhlciA9PT0gJ2Zyb3N0JyB8fCB0aGlzLmN1cnJlbnRTaGlmdC53ZWF0aGVyID09PSAnc3Rvcm0nO1xuICAgIGlmICghaXNGcm9zdCkgcmV0dXJuO1xuICAgIHRoaXMuZnJvc3RPdmVybGF5LmxpbmVTdHlsZSg0LCAweDllZjBmZiwgMC41NSk7XG4gICAgdGhpcy5mcm9zdE92ZXJsYXkubGluZUJldHdlZW4oMCwgVFJBQ0tfWSAtIDM4LCBXT1JMRF9XLCBUUkFDS19ZIC0gMzgpO1xuICAgIHRoaXMuZnJvc3RPdmVybGF5LmxpbmVCZXR3ZWVuKDAsIFRSQUNLX1kgKyAzOCwgV09STERfVywgVFJBQ0tfWSArIDM4KTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlcldpbmRHdXN0KCk6IHZvaWQge1xuICAgIHRoaXMuaG9va3MuYXVkaW8ucGxheSgnd2luZF9ndXN0JywgeyB2b2x1bWU6IDAuNSB9KTtcblxuICAgIC8vIFNwYXduIGdvbGRlbi1vcmFuZ2UgYXV0dW1uIGxlYXZlcyBzd2VlcGluZyBsZWZ0LXRvLXJpZ2h0XG4gICAgY29uc3QgY29sb3JzID0gWzB4ZDk3NzA2LCAweGU3NmY1MSwgMHhmNGEyNjEsIDB4YjQ1MzA5XTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE0OyBpKyspIHtcbiAgICAgIGNvbnN0IGxlYWYgPSB0aGlzLmFkZFxuICAgICAgICAuZWxsaXBzZShcbiAgICAgICAgICAtNDAgLSBNYXRoLnJhbmRvbSgpICogMjYwLFxuICAgICAgICAgIDE0MCArIE1hdGgucmFuZG9tKCkgKiA2MjAsXG4gICAgICAgICAgMTYgKyBNYXRoLnJhbmRvbSgpICogOCxcbiAgICAgICAgICA5ICsgTWF0aC5yYW5kb20oKSAqIDUsXG4gICAgICAgICAgY29sb3JzW2kgJSBjb2xvcnMubGVuZ3RoXSxcbiAgICAgICAgICAwLjkyLFxuICAgICAgICApXG4gICAgICAgIC5zZXREZXB0aCg2MCk7XG4gICAgICB0aGlzLmxlYXZlcy5wdXNoKHtcbiAgICAgICAgZ2Z4OiBsZWFmLFxuICAgICAgICB2eDogMzIwICsgTWF0aC5yYW5kb20oKSAqIDIyMCxcbiAgICAgICAgdnk6IDMwICsgTWF0aC5yYW5kb20oKSAqIDY1LFxuICAgICAgICByb3RTcGVlZDogKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNixcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIEdlbnRseSBudWRnZSBsb29zZSBwbGFua3Mgb24gdGhlIGRvY2sgKGtlZXBpbmcgdGhlbSBjbGVhbmx5IGluc2lkZSBkb2NrIGJvdW5kcylcbiAgICBjb25zdCBsb29zZVBsYW5rcyA9IHRoaXMucGxhbmtzLmZpbHRlcigocCkgPT4gcC5sb2NhdGlvbiA9PT0gJ2RvY2snICYmICFwLmlzRHJhZ2dpbmcpO1xuICAgIGZvciAoY29uc3QgcCBvZiBsb29zZVBsYW5rcykge1xuICAgICAgY29uc3QgbnggPSBQaGFzZXIuTWF0aC5DbGFtcChwLmRvY2tYICsgKE1hdGgucmFuZG9tKCkgKiAzNCAtIDEwKSwgRE9DS19NSU5fWCwgRE9DS19NQVhfWCk7XG4gICAgICBjb25zdCBueSA9IFBoYXNlci5NYXRoLkNsYW1wKHAuZG9ja1kgKyAoTWF0aC5yYW5kb20oKSAqIDIwIC0gMTApLCBET0NLX01JTl9ZLCBET0NLX01BWF9ZKTtcbiAgICAgIHAuZG9ja1ggPSBueDtcbiAgICAgIHAuZG9ja1kgPSBueTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHAuY29udGFpbmVyLFxuICAgICAgICB4OiBueCxcbiAgICAgICAgeTogbnksXG4gICAgICAgIGR1cmF0aW9uOiA0MjAsXG4gICAgICAgIGVhc2U6ICdTaW5lLk91dCcsXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3RlYW1QdWZmKCk6IHZvaWQge1xuICAgIGNvbnN0IHd4ID0gdGhpcy50cmFpblJvb3QueCArIHRoaXMubG9jb21vdGl2ZS54ICsgNTY7XG4gICAgY29uc3Qgd3kgPSB0aGlzLnRyYWluUm9vdC55ICsgdGhpcy5sb2NvbW90aXZlLnkgLSA2O1xuICAgIGlmICh3eCA8IC0xMDAgfHwgd3ggPiBXT1JMRF9XICsgMTAwKSByZXR1cm47XG5cbiAgICBjb25zdCBwdWZmID0gdGhpcy5hZGQuY2lyY2xlKHd4LCB3eSwgMTAsIDB4ZjBmNGY4LCAwLjQ1KS5zZXREZXB0aCg1OCk7XG4gICAgdGhpcy5zdGVhbVB1ZmZzLnB1c2goe1xuICAgICAgZ2Z4OiBwdWZmLFxuICAgICAgdng6IC0zOCAtIE1hdGgucmFuZG9tKCkgKiAyNCxcbiAgICAgIHZ5OiAtMjggLSBNYXRoLnJhbmRvbSgpICogMjAsXG4gICAgICBsaWZlOiAwLFxuICAgICAgbWF4TGlmZTogMS4xNSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjEpO1xuICAgIHRoaXMuc3RlcFNpbShkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkU2VjICs9IGR0O1xuXG4gICAgLy8gR2VudGxlIHN0ZWFtIHB1ZmZzIGZyb20gbG9jb21vdGl2ZSBzbW9rZXN0YWNrXG4gICAgdGhpcy5zdGVhbVRpbWVyICs9IGR0O1xuICAgIGlmICh0aGlzLnN0ZWFtVGltZXIgPj0gMC40NSkge1xuICAgICAgdGhpcy5zdGVhbVRpbWVyID0gMDtcbiAgICAgIHRoaXMuc3Bhd25TdGVhbVB1ZmYoKTtcbiAgICB9XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3RlYW1QdWZmcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcyA9IHRoaXMuc3RlYW1QdWZmc1tpXTtcbiAgICAgIHMubGlmZSArPSBkdDtcbiAgICAgIHMuZ2Z4LnggKz0gcy52eCAqIGR0O1xuICAgICAgcy5nZngueSArPSBzLnZ5ICogZHQ7XG4gICAgICBjb25zdCB0ID0gcy5saWZlIC8gcy5tYXhMaWZlO1xuICAgICAgcy5nZnguc2V0U2NhbGUoMSArIHQgKiAyLjIpO1xuICAgICAgcy5nZnguc2V0QWxwaGEoTWF0aC5tYXgoMCwgMC40MiAqICgxIC0gdCkpKTtcbiAgICAgIGlmIChzLmxpZmUgPj0gcy5tYXhMaWZlKSB7XG4gICAgICAgIHMuZ2Z4LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5zdGVhbVB1ZmZzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEdXNrIGxpZ2h0aW5nICYgbGFtcCBwb29sc1xuICAgIGNvbnN0IGlzRGFya1dlYXRoZXIgPSB0aGlzLmN1cnJlbnRTaGlmdC53ZWF0aGVyID09PSAnZHVzaycgfHwgdGhpcy5jdXJyZW50U2hpZnQud2VhdGhlciA9PT0gJ3N0b3JtJztcbiAgICBjb25zdCB0YXJnZXREdXNrID0gaXNEYXJrV2VhdGhlciA/ICh0aGlzLmxhbXBzT24gPyAwLjIgOiAwLjU4KSA6IDA7XG4gICAgdGhpcy5kdXNrQWxwaGFDdXJyZW50ICs9ICh0YXJnZXREdXNrIC0gdGhpcy5kdXNrQWxwaGFDdXJyZW50KSAqIE1hdGgubWluKDEsIGR0ICogNSk7XG4gICAgdGhpcy5kdXNrT3ZlcmxheS5zZXRBbHBoYSh0aGlzLmR1c2tBbHBoYUN1cnJlbnQpO1xuXG4gICAgY29uc3QgdGFyZ2V0TGFtcEdsb3cgPSB0aGlzLmxhbXBzT24gPyAoaXNEYXJrV2VhdGhlciA/IDAuODUgOiAwLjIyKSA6IDA7XG4gICAgZm9yIChjb25zdCBsYW1wIG9mIHRoaXMubGFtcHMpIHtcbiAgICAgIGxhbXAuZ2xvdy5zZXRBbHBoYSh0YXJnZXRMYW1wR2xvdyArIE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDIuNSArIGxhbXAueCkgKiAwLjAzKTtcbiAgICB9XG5cbiAgICAvLyBDb25kdWN0b3IgbGFudGVybiBzdWJ0bGUgZmxpY2tlclxuICAgIHRoaXMuY29uZHVjdG9yTGFudGVybkdsb3cuc2V0QWxwaGEoMC41ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogNC4yKSAqIDAuMDgpO1xuXG4gICAgLy8gU2lnbmFsIGxlbnMgZ2xvdyBwdWxzZVxuICAgIGNvbnN0IGV4YWN0ID0gdGhpcy5pc0N1cnJlbnRFeGFjdE1hdGNoKCk7XG4gICAgaWYgKCF0aGlzLmlzVHJhbnNpdGlvbmluZykge1xuICAgICAgdGhpcy5zaWduYWxHbG93LnNldEZpbGxTdHlsZShleGFjdCA/IDB4NDhjNzc0IDogMHhmZjRkNGYsIDAuNDggKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiA1KSAqIDAuMTYpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNUcmFuc2l0aW9uaW5nKSByZXR1cm47XG5cbiAgICAvLyBFeHByZXNzIG1haWwgdGltZXJcbiAgICBpZiAodGhpcy50aW1lUmVtYWluaW5nICE9PSBudWxsKSB7XG4gICAgICBjb25zdCBwcmV2U2VjID0gTWF0aC5jZWlsKHRoaXMudGltZVJlbWFpbmluZyk7XG4gICAgICB0aGlzLnRpbWVSZW1haW5pbmcgLT0gZHQ7XG4gICAgICBpZiAoTWF0aC5jZWlsKHRoaXMudGltZVJlbWFpbmluZykgIT09IHByZXZTZWMpIHtcbiAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnRpbWVSZW1haW5pbmcgPD0gMCkge1xuICAgICAgICB0aGlzLmhvb2tzLmF1ZGlvLnBsYXkoJ3doaXN0bGVfd2FybicpO1xuICAgICAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuICAgICAgICBpZiAodGhpcy5saXZlcyA8PSAwKSB7XG4gICAgICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgICAgIHRoaXMuaG9va3Mub25IaWdoU2NvcmUodGhpcy5zY29yZSwgdGhpcy5zaGlmdEluZGV4KTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnRpbWVSZW1haW5pbmcgPSB0aGlzLmN1cnJlbnRTaGlmdC50aW1lTGltaXRTZWNvbmRzID8/IDQ1O1xuICAgICAgICAgIHRoaXMuaG9va3Mub25Ub2FzdCgnRXhwcmVzcyB0aW1lciBleHBpcmVkISBGcmVzaCBjbG9jayBzdGFydGVkIFx1MjAxNCBodXJyeSEnLCAnZXJyb3InLCAzMDAwKTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEZyb3N0eSBpY3kgcmFpbCBnZW50bGUgZmxhdGJlZCBzbGlkZVxuICAgIGNvbnN0IGlzRnJvc3QgPSB0aGlzLmN1cnJlbnRTaGlmdC53ZWF0aGVyID09PSAnZnJvc3QnIHx8IHRoaXMuY3VycmVudFNoaWZ0LndlYXRoZXIgPT09ICdzdG9ybSc7XG4gICAgaWYgKGlzRnJvc3QpIHtcbiAgICAgIGZvciAoY29uc3QgY2FyIG9mIHRoaXMucmFpbGNhcnMpIHtcbiAgICAgICAgY29uc3QgYW1wID0gY2FyLmNvdXBsZWQgPyAzIDogMTY7XG4gICAgICAgIGNvbnN0IG9mZnNldCA9IE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDEuNjUgKyBjYXIuZnJvc3RQaGFzZSkgKiBhbXA7XG4gICAgICAgIGNhci5jb250YWluZXIueCA9IGNhci5iYXNlWCArIG9mZnNldDtcbiAgICAgICAgLy8gS2VlcCBwbGFua3Mgb24gdGhpcyBjYXIgcmlkaW5nIGFsb25nIHNtb290aGx5XG4gICAgICAgIGZvciAoY29uc3QgcCBvZiBjYXIucGxhbmtzKSB7XG4gICAgICAgICAgaWYgKCFwLmlzRHJhZ2dpbmcpIHtcbiAgICAgICAgICAgIGNvbnN0IHBvcyA9IHRoaXMuZ2V0U2xvdFdvcmxkUG9zKGNhciwgcC5zbG90SW5kZXgpO1xuICAgICAgICAgICAgcC5jb250YWluZXIueCA9IHBvcy54O1xuICAgICAgICAgICAgcC5jb250YWluZXIueSA9IHBvcy55O1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEF1dHVtbiB3aW5kIGd1c3RzXG4gICAgY29uc3QgaXNXaW5kID0gdGhpcy5jdXJyZW50U2hpZnQud2VhdGhlciA9PT0gJ3dpbmQnIHx8IHRoaXMuY3VycmVudFNoaWZ0LndlYXRoZXIgPT09ICdzdG9ybSc7XG4gICAgaWYgKGlzV2luZCkge1xuICAgICAgdGhpcy5uZXh0V2luZEd1c3RTZWMgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5uZXh0V2luZEd1c3RTZWMgPD0gMCkge1xuICAgICAgICB0aGlzLm5leHRXaW5kR3VzdFNlYyA9IDYuNSArIE1hdGgucmFuZG9tKCkgKiAyLjU7XG4gICAgICAgIHRoaXMudHJpZ2dlcldpbmRHdXN0KCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGxlYWYgcGFydGljbGVzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMubGVhdmVzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBsZWFmID0gdGhpcy5sZWF2ZXNbaV07XG4gICAgICBsZWFmLmdmeC54ICs9IGxlYWYudnggKiBkdDtcbiAgICAgIGxlYWYuZ2Z4LnkgKz0gKGxlYWYudnkgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiA2ICsgaSkgKiAzNSkgKiBkdDtcbiAgICAgIGxlYWYuZ2Z4LnJvdGF0aW9uICs9IGxlYWYucm90U3BlZWQgKiBkdDtcbiAgICAgIGlmIChsZWFmLmdmeC54ID4gV09STERfVyArIDgwKSB7XG4gICAgICAgIGxlYWYuZ2Z4LmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5sZWF2ZXMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQWxsUmVhZG91dHMoKTogdm9pZCB7XG4gICAgY29uc3QgZGVub20gPSB0aGlzLmN1cnJlbnRTdGVwLmRlbm9taW5hdG9yO1xuICAgIGZvciAoY29uc3QgY2FyIG9mIHRoaXMucmFpbGNhcnMpIHtcbiAgICAgIGNvbnN0IGNvdW50ID0gY2FyLnBsYW5rcy5sZW5ndGg7XG4gICAgICBjb25zdCBpc0Z1bGwgPSBjb3VudCA9PT0gZGVub207XG4gICAgICBjYXIuYmFkZ2VUZXh0LnNldFRleHQoaXNGdWxsID8gYCR7Y291bnR9LyR7ZGVub219IEZVTExgIDogYCR7Y291bnR9LyR7ZGVub219YCk7XG4gICAgICBjYXIuYmFkZ2VUZXh0LnNldENvbG9yKGlzRnVsbCA/ICcjNjJlMzhmJyA6ICcjZjhmMWU1Jyk7XG5cbiAgICAgIGNvbnN0IGJ3ID0gaXNGdWxsID8gMTE0IDogNjQ7XG4gICAgICBjYXIuYmFkZ2VCZy5jbGVhcigpO1xuICAgICAgY2FyLmJhZGdlQmcuZmlsbFN0eWxlKGlzRnVsbCA/IDB4MTU0ZDJiIDogMHgxYjIyMmEsIDAuOTIpO1xuICAgICAgY2FyLmJhZGdlQmcubGluZVN0eWxlKDIsIGlzRnVsbCA/IDB4NDhjNzc0IDogMHhkOTliNTIsIDAuOSk7XG4gICAgICBjYXIuYmFkZ2VCZy5maWxsUm91bmRlZFJlY3QoLWJ3IC8gMiwgLTkxLCBidywgMzAsIDcpO1xuICAgICAgY2FyLmJhZGdlQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ3IC8gMiwgLTkxLCBidywgMzAsIDcpO1xuICAgIH1cblxuICAgIGNvbnN0IGRvY2tDb3VudCA9IHRoaXMucGxhbmtzLmZpbHRlcigocCkgPT4gcC5sb2NhdGlvbiA9PT0gJ2RvY2snKS5sZW5ndGg7XG4gICAgdGhpcy5kb2NrU2NhbGVUZXh0LnNldFRleHQoXG4gICAgICBgTE9BRElORyBET0NLOiAke2RvY2tDb3VudH0vJHtkZW5vbX0gKCR7ZG9ja0NvdW50fSBMT09TRSAxLyR7ZGVub219IFBMQU5LJHtkb2NrQ291bnQgPT09IDEgPyAnJyA6ICdTJ30pYCxcbiAgICApO1xuICB9XG5cbiAgLy8gLS0tLSBEZWJ1ZyAvIFRlc3QgSGVscGVycyAtLS0tXG5cbiAgcHVibGljIGxvYWRPbmVQbGFuaygpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzVHJhbnNpdGlvbmluZykgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGRvY2tQbGFuayA9IHRoaXMucGxhbmtzLmZpbmQoKHApID0+IHAubG9jYXRpb24gPT09ICdkb2NrJyk7XG4gICAgY29uc3Qgb3BlbkNhciA9IHRoaXMuZmluZEZpcnN0T3BlbkNhckluZGV4KCk7XG4gICAgaWYgKCFkb2NrUGxhbmsgfHwgb3BlbkNhciA9PT0gLTEpIHJldHVybiBmYWxzZTtcbiAgICB0aGlzLm1vdmVQbGFua1RvQ2FyKGRvY2tQbGFuaywgb3BlbkNhcik7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgdW5sb2FkT25lUGxhbmsoKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5pc1RyYW5zaXRpb25pbmcpIHJldHVybiBmYWxzZTtcbiAgICBmb3IgKGxldCBpID0gdGhpcy5yYWlsY2Fycy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgY2FyID0gdGhpcy5yYWlsY2Fyc1tpXTtcbiAgICAgIGlmIChjYXIucGxhbmtzLmxlbmd0aCA+IDApIHtcbiAgICAgICAgdGhpcy5tb3ZlUGxhbmtUb0RvY2soY2FyLnBsYW5rc1tjYXIucGxhbmtzLmxlbmd0aCAtIDFdKTtcbiAgICAgICAgcmV0dXJuIHRydWU7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBmYWxzZTtcbiAgfVxuXG4gIHB1YmxpYyBzb2x2ZVN0ZXBGb3JUZXN0KCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNUcmFuc2l0aW9uaW5nKSByZXR1cm47XG4gICAgaWYgKHRoaXMuY3VycmVudFN0ZXAubW9kZSA9PT0gJ3BhY2snKSB7XG4gICAgICAvLyBVbmxvYWQgZXhjZXNzLCBsb2FkIGV4YWN0IG51bWVyYXRvclxuICAgICAgd2hpbGUgKHRoaXMudW5sb2FkT25lUGxhbmsoKSkge1xuICAgICAgICAvLyBjbGVhciBhbGxcbiAgICAgIH1cbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5jdXJyZW50U3RlcC5udW1lcmF0b3I7IGkrKykge1xuICAgICAgICB0aGlzLmxvYWRPbmVQbGFuaygpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB3aGlsZSAodGhpcy51bmxvYWRPbmVQbGFuaygpKSB7XG4gICAgICAgIC8vIG1vdmUgYWxsIHRvIGRvY2tcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogWWFyZFNuYXBzaG90IHtcbiAgICBjb25zdCB0cmFpblBsYW5rcyA9IHRoaXMucmFpbGNhcnMucmVkdWNlKChzdW0sIGMpID0+IHN1bSArIGMucGxhbmtzLmxlbmd0aCwgMCk7XG4gICAgY29uc3QgZG9ja1BsYW5rcyA9IHRoaXMucGxhbmtzLmZpbHRlcigocCkgPT4gcC5sb2NhdGlvbiA9PT0gJ2RvY2snKS5sZW5ndGg7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGhpZ2hTY29yZTogdGhpcy5oaWdoU2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIHNoaWZ0SW5kZXg6IHRoaXMuc2hpZnRJbmRleCxcbiAgICAgIHNoaWZ0VG90YWw6IENBTVBBSUdOX1NISUZUUy5sZW5ndGgsXG4gICAgICBzaGlmdE5hbWU6IHRoaXMuY3VycmVudFNoaWZ0Lm5hbWUsXG4gICAgICBzdGVwSW5kZXg6IHRoaXMuc3RlcEluZGV4LFxuICAgICAgc3RlcFRvdGFsOiB0aGlzLmN1cnJlbnRTaGlmdC5zdGVwcy5sZW5ndGgsXG4gICAgICBtb2RlOiB0aGlzLmN1cnJlbnRTdGVwLm1vZGUsXG4gICAgICB3ZWF0aGVyOiB0aGlzLmN1cnJlbnRTaGlmdC53ZWF0aGVyLFxuICAgICAgc3BlY2lhbDogdGhpcy5jdXJyZW50U2hpZnQuc3BlY2lhbCxcbiAgICAgIHRhcmdldE51bTogdGhpcy5jdXJyZW50U3RlcC5udW1lcmF0b3IsXG4gICAgICB0YXJnZXREZW5vbTogdGhpcy5jdXJyZW50U3RlcC5kZW5vbWluYXRvcixcbiAgICAgIHRyYWluUGxhbmtzLFxuICAgICAgZG9ja1BsYW5rcyxcbiAgICAgIGNhckNvdW50czogdGhpcy5yYWlsY2Fycy5tYXAoKGMpID0+IGMucGxhbmtzLmxlbmd0aCksXG4gICAgICBpc0V4YWN0TWF0Y2g6IHRoaXMuaXNDdXJyZW50RXhhY3RNYXRjaCgpLFxuICAgICAgbGFtcHNPbjogdGhpcy5sYW1wc09uLFxuICAgICAgdGltZVJlbWFpbmluZzogdGhpcy50aW1lUmVtYWluaW5nLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5jb25kdWN0b3I/LnggPz8gMTI4KSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmNvbmR1Y3Rvcj8ueSA/PyA2MDApLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0U3RhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5ob29rcy5vblN0YXRlQ2hhbmdlKFxuICAgICAgdGhpcy5nZXRTbmFwc2hvdCgpLFxuICAgICAgdGhpcy5jdXJyZW50U2hpZnQud2VhdGhlckxhYmVsLFxuICAgICAgdGhpcy5jdXJyZW50U3RlcC5sYWJlbCxcbiAgICApO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgTWl4ZWRGcmFjdGlvbiwgU2hpZnRDb25maWcsIFNwZWNpYWxDYXJUeXBlLCBXZWF0aGVyVHlwZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgZnVuY3Rpb24gdG9NaXhlZChudW1lcmF0b3I6IG51bWJlciwgZGVub21pbmF0b3I6IG51bWJlcik6IE1peGVkRnJhY3Rpb24ge1xuICBjb25zdCB3aG9sZSA9IE1hdGguZmxvb3IobnVtZXJhdG9yIC8gZGVub21pbmF0b3IpO1xuICBjb25zdCByZW0gPSBudW1lcmF0b3IgJSBkZW5vbWluYXRvcjtcbiAgcmV0dXJuIHsgd2hvbGUsIHJlbSwgZGVub206IGRlbm9taW5hdG9yIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRJbXByb3BlcihudW1lcmF0b3I6IG51bWJlciwgZGVub21pbmF0b3I6IG51bWJlcik6IHN0cmluZyB7XG4gIHJldHVybiBgJHtudW1lcmF0b3J9LyR7ZGVub21pbmF0b3J9YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZvcm1hdE1peGVkKG51bWVyYXRvcjogbnVtYmVyLCBkZW5vbWluYXRvcjogbnVtYmVyKTogc3RyaW5nIHtcbiAgY29uc3QgeyB3aG9sZSwgcmVtLCBkZW5vbSB9ID0gdG9NaXhlZChudW1lcmF0b3IsIGRlbm9taW5hdG9yKTtcbiAgaWYgKHdob2xlID09PSAwICYmIHJlbSA9PT0gMCkgcmV0dXJuIGAwLyR7ZGVub219YDtcbiAgaWYgKHdob2xlID09PSAwKSByZXR1cm4gYCR7cmVtfS8ke2Rlbm9tfWA7XG4gIGlmIChyZW0gPT09IDApIHJldHVybiBgJHt3aG9sZX1gO1xuICByZXR1cm4gYCR7d2hvbGV9ICR7cmVtfS8ke2Rlbm9tfWA7XG59XG5cbmV4cG9ydCBjb25zdCBDQU1QQUlHTl9TSElGVFM6IFNoaWZ0Q29uZmlnW10gPSBbXG4gIHtcbiAgICBpZDogMSxcbiAgICBuYW1lOiAnTW9ybmluZyBEaXNwYXRjaCcsXG4gICAgd2VhdGhlcjogJ2NsZWFyJyxcbiAgICBzcGVjaWFsOiAnc3RhbmRhcmQnLFxuICAgIHdlYXRoZXJMYWJlbDogJ0NsZWFyIE1vcm5pbmcgXHUyMDE0IENsaWNrIG9yIGRyYWcgMS80IHBsYW5rcyBvbnRvIHRoZSBmbGF0YmVkcycsXG4gICAgc3RlcHM6IFtcbiAgICAgIHtcbiAgICAgICAgbW9kZTogJ3BhY2snLFxuICAgICAgICBudW1lcmF0b3I6IDcsXG4gICAgICAgIGRlbm9taW5hdG9yOiA0LFxuICAgICAgICBleHRyYURvY2tQbGFua3M6IDAsXG4gICAgICAgIGxhYmVsOiAnUGFjayA3LzQgaW50byBmdWxsIGNhcnMgKyBlbmQtY2FyJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIG5hbWU6ICdSaXZlciBCcmlkZ2UgU2NhbGUnLFxuICAgIHdlYXRoZXI6ICdjbGVhcicsXG4gICAgc3BlY2lhbDogJ3N0YW5kYXJkJyxcbiAgICB3ZWF0aGVyTGFiZWw6ICdDbGVhciBNb3JuaW5nIFx1MjAxNCBVbnBhY2sgcmFpbGNhcnMgb250byB0aGUgZG9jayB0byBtYXRjaCB0aGUgYnJpZGdlIHRhZycsXG4gICAgc3RlcHM6IFtcbiAgICAgIHtcbiAgICAgICAgbW9kZTogJ3VucGFjaycsXG4gICAgICAgIG51bWVyYXRvcjogNyxcbiAgICAgICAgZGVub21pbmF0b3I6IDMsXG4gICAgICAgIGV4dHJhRG9ja1BsYW5rczogMCxcbiAgICAgICAgbGFiZWw6ICdVbnBhY2sgMiAxLzMgb250byB0aGUgZG9jayBzY2FsZScsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBuYW1lOiAnQXV0dW1uIExlYWYgR3VzdHMnLFxuICAgIHdlYXRoZXI6ICd3aW5kJyxcbiAgICBzcGVjaWFsOiAnc3RhbmRhcmQnLFxuICAgIHdlYXRoZXJMYWJlbDogJ0F1dHVtbiBXaW5kIEd1c3RzIFx1MjAxNCBXYXRjaCBsb29zZSBwbGFua3MgbnVkZ2Ugb24gdGhlIGRvY2shJyxcbiAgICBzdGVwczogW1xuICAgICAge1xuICAgICAgICBtb2RlOiAncGFjaycsXG4gICAgICAgIG51bWVyYXRvcjogMTEsXG4gICAgICAgIGRlbm9taW5hdG9yOiA2LFxuICAgICAgICBleHRyYURvY2tQbGFua3M6IDIsXG4gICAgICAgIGxhYmVsOiAnUGFjayBleGFjdGx5IDExLzYgKGxlYXZlIHNwYXJlIHBsYW5rcyknLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgbmFtZTogJ0V4cHJlc3MgTWFpbCBSdW4nLFxuICAgIHdlYXRoZXI6ICdjbGVhcicsXG4gICAgc3BlY2lhbDogJ2V4cHJlc3MnLFxuICAgIHdlYXRoZXJMYWJlbDogJ0V4cHJlc3MgTWFpbCBDYXJzIFx1MjAxNCBCZWF0IHRoZSA0NXMgZGlzcGF0Y2ggY2xvY2sgZm9yIGJvbnVzIHBvaW50cyEnLFxuICAgIHRpbWVMaW1pdFNlY29uZHM6IDQ1LFxuICAgIHN0ZXBzOiBbXG4gICAgICB7XG4gICAgICAgIG1vZGU6ICdwYWNrJyxcbiAgICAgICAgbnVtZXJhdG9yOiAxMyxcbiAgICAgICAgZGVub21pbmF0b3I6IDUsXG4gICAgICAgIGV4dHJhRG9ja1BsYW5rczogMixcbiAgICAgICAgbGFiZWw6ICdQYWNrIDEzLzUgb250byBFeHByZXNzIGZsYXRiZWRzJyxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIG5hbWU6ICdGcm9zdHkgTW9ybmluZyBSYWlscycsXG4gICAgd2VhdGhlcjogJ2Zyb3N0JyxcbiAgICBzcGVjaWFsOiAnc3RhbmRhcmQnLFxuICAgIHdlYXRoZXJMYWJlbDogJ0ljeSBSYWlscyBcdTIwMTQgRnJvc3QgbWFrZXMgZmxhdGJlZHMgc2xpZGUgZ2VudGx5IGFsb25nIHRoZSB0cmFjaycsXG4gICAgc3RlcHM6IFtcbiAgICAgIHtcbiAgICAgICAgbW9kZTogJ3VucGFjaycsXG4gICAgICAgIG51bWVyYXRvcjogMTEsXG4gICAgICAgIGRlbm9taW5hdG9yOiA0LFxuICAgICAgICBleHRyYURvY2tQbGFua3M6IDAsXG4gICAgICAgIGxhYmVsOiAnVW5wYWNrIDIgMy80IGludG8gbG9vc2UgMS80IHBsYW5rcycsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICBuYW1lOiAnRHVzayBZYXJkIFNoaWZ0JyxcbiAgICB3ZWF0aGVyOiAnZHVzaycsXG4gICAgc3BlY2lhbDogJ3N0YW5kYXJkJyxcbiAgICB3ZWF0aGVyTGFiZWw6ICdGYWRpbmcgRGF5bGlnaHQgXHUyMDE0IENsaWNrIG92ZXJoZWFkIHlhcmQgbGFtcHMgKG9yIEwpIHRvIGxpZ2h0IHRoZSB5YXJkJyxcbiAgICBzdGVwczogW1xuICAgICAge1xuICAgICAgICBtb2RlOiAncGFjaycsXG4gICAgICAgIG51bWVyYXRvcjogMTQsXG4gICAgICAgIGRlbm9taW5hdG9yOiA2LFxuICAgICAgICBleHRyYURvY2tQbGFua3M6IDMsXG4gICAgICAgIGxhYmVsOiAnUGFjayBleGFjdGx5IDE0LzYgYmVmb3JlIG5pZ2h0ZmFsbCcsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBpZDogNyxcbiAgICBuYW1lOiAnQW50aXF1ZSBMb2NvbW90aXZlJyxcbiAgICB3ZWF0aGVyOiAnZHVzaycsXG4gICAgc3BlY2lhbDogJ2FudGlxdWUnLFxuICAgIHdlYXRoZXJMYWJlbDogJ0FudGlxdWUgQmFsYW5jZSBcdTIwMTQgRmlsbCBjYXJzIGNvbXBsZXRlbHkgbGVmdC10by1yaWdodCB3aXRoIG5vIGdhcHMhJyxcbiAgICByZXF1aXJlQmFsYW5jZWRPcmRlcjogdHJ1ZSxcbiAgICBzdGVwczogW1xuICAgICAge1xuICAgICAgICBtb2RlOiAncGFjaycsXG4gICAgICAgIG51bWVyYXRvcjogMTEsXG4gICAgICAgIGRlbm9taW5hdG9yOiA0LFxuICAgICAgICBleHRyYURvY2tQbGFua3M6IDMsXG4gICAgICAgIGxhYmVsOiAnQmFsYW5jZSAxMS80IGZyb20gZnJvbnQgY2FyIGJhY2snLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuICB7XG4gICAgaWQ6IDgsXG4gICAgbmFtZTogJ092ZXJzaXplZCBIZWF2eSBIYXVsJyxcbiAgICB3ZWF0aGVyOiAnc3Rvcm0nLFxuICAgIHNwZWNpYWw6ICdvdmVyc2l6ZWQnLFxuICAgIHdlYXRoZXJMYWJlbDogJ092ZXJzaXplZCBNdWx0aS1TdGVwIExvYWQgXHUyMDE0IFBhY2sgZnVsbCBoYXVsLCB0aGVuIHRyaW0gZm9yIGJyaWRnZSBsaW1pdCEnLFxuICAgIHJlcXVpcmVCYWxhbmNlZE9yZGVyOiB0cnVlLFxuICAgIHN0ZXBzOiBbXG4gICAgICB7XG4gICAgICAgIG1vZGU6ICdwYWNrJyxcbiAgICAgICAgbnVtZXJhdG9yOiAxNSxcbiAgICAgICAgZGVub21pbmF0b3I6IDQsXG4gICAgICAgIGV4dHJhRG9ja1BsYW5rczogMixcbiAgICAgICAgbGFiZWw6ICdTdGVwIDE6IFBhY2sgMTUvNCBvbnRvIGhlYXZ5IGZsYXRiZWRzJyxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIG1vZGU6ICd1bnBhY2snLFxuICAgICAgICBudW1lcmF0b3I6IDExLFxuICAgICAgICBkZW5vbWluYXRvcjogNCxcbiAgICAgICAgZXh0cmFEb2NrUGxhbmtzOiAwLFxuICAgICAgICBsYWJlbDogJ1N0ZXAgMjogVW5wYWNrIDIgMy80IG9udG8gdGhlIGRvY2sgc2NhbGUnLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdlbmVyYXRlRW5kbGVzc1NoaWZ0KHNoaWZ0TnVtYmVyOiBudW1iZXIpOiBTaGlmdENvbmZpZyB7XG4gIGNvbnN0IGRlbm9tcyA9IFszLCA0LCA1LCA2LCA4XTtcbiAgY29uc3QgZGVub20gPSBkZW5vbXNbKHNoaWZ0TnVtYmVyICogMyArIDEpICUgZGVub21zLmxlbmd0aF07XG4gIGNvbnN0IHdob2xlID0gMSArICgoc2hpZnROdW1iZXIgKiA3KSAlIDMpOyAvLyAxLi4zIGZ1bGwgY2Fyc1xuICBjb25zdCByZW0gPSAxICsgKChzaGlmdE51bWJlciAqIDUpICUgKGRlbm9tIC0gMSkpO1xuICBjb25zdCBudW1lcmF0b3IgPSB3aG9sZSAqIGRlbm9tICsgcmVtO1xuXG4gIGNvbnN0IG1vZGUgPSBzaGlmdE51bWJlciAlIDIgPT09IDAgPyAndW5wYWNrJyA6ICdwYWNrJztcbiAgY29uc3Qgd2VhdGhlcnM6IFdlYXRoZXJUeXBlW10gPSBbJ2NsZWFyJywgJ3dpbmQnLCAnZnJvc3QnLCAnZHVzaycsICdzdG9ybSddO1xuICBjb25zdCB3ZWF0aGVyID0gd2VhdGhlcnNbc2hpZnROdW1iZXIgJSB3ZWF0aGVycy5sZW5ndGhdO1xuICBjb25zdCBzcGVjaWFsczogU3BlY2lhbENhclR5cGVbXSA9IFsnc3RhbmRhcmQnLCAnZXhwcmVzcycsICdhbnRpcXVlJ107XG4gIGNvbnN0IHNwZWNpYWwgPSBzcGVjaWFsc1tzaGlmdE51bWJlciAlIHNwZWNpYWxzLmxlbmd0aF07XG5cbiAgY29uc3Qgd2VhdGhlckxhYmVsczogUmVjb3JkPFdlYXRoZXJUeXBlLCBzdHJpbmc+ID0ge1xuICAgIGNsZWFyOiAnQ2xlYXIgWWFyZCBcdTIwMTQgTWF0Y2ggdGhlIG1hbmlmZXN0IGV4YWN0bHknLFxuICAgIHdpbmQ6ICdBdXR1bW4gV2luZCBHdXN0cyBcdTIwMTQgTG9vc2UgZG9jayBwbGFua3MgZHJpZnQgaW4gdGhlIGJyZWV6ZScsXG4gICAgZnJvc3Q6ICdGcm9zdHkgUmFpbHMgXHUyMDE0IEljeSBmbGF0YmVkcyBnZW50bHkgc2xpZGUgYWxvbmcgdGhlIHJhaWxzJyxcbiAgICBkdXNrOiAnRHVzayBTaGlmdCBcdTIwMTQgVG9nZ2xlIG92ZXJoZWFkIHlhcmQgbGFtcHMgdG8ga2VlcCB0aGUgeWFyZCBsaXQnLFxuICAgIHN0b3JtOiAnRHVzayBXaW5kICYgRnJvc3QgXHUyMDE0IEtlZXAgbGFtcHMgbGl0IGFuZCBiYWxhbmNlIGNhcmVmdWxseScsXG4gIH07XG5cbiAgcmV0dXJuIHtcbiAgICBpZDogc2hpZnROdW1iZXIsXG4gICAgbmFtZTogYEVuZGxlc3MgU2hpZnQgIyR7c2hpZnROdW1iZXJ9YCxcbiAgICB3ZWF0aGVyLFxuICAgIHNwZWNpYWwsXG4gICAgd2VhdGhlckxhYmVsOiB3ZWF0aGVyTGFiZWxzW3dlYXRoZXJdLFxuICAgIHRpbWVMaW1pdFNlY29uZHM6IHNwZWNpYWwgPT09ICdleHByZXNzJyA/IDUwIDogdW5kZWZpbmVkLFxuICAgIHJlcXVpcmVCYWxhbmNlZE9yZGVyOiBzcGVjaWFsID09PSAnYW50aXF1ZScsXG4gICAgc3RlcHM6IFtcbiAgICAgIHtcbiAgICAgICAgbW9kZSxcbiAgICAgICAgbnVtZXJhdG9yLFxuICAgICAgICBkZW5vbWluYXRvcjogZGVub20sXG4gICAgICAgIGV4dHJhRG9ja1BsYW5rczogbW9kZSA9PT0gJ3BhY2snID8gMiArIChzaGlmdE51bWJlciAlIDIpIDogMCxcbiAgICAgICAgbGFiZWw6XG4gICAgICAgICAgbW9kZSA9PT0gJ3BhY2snXG4gICAgICAgICAgICA/IGBQYWNrICR7bnVtZXJhdG9yfS8ke2Rlbm9tfSBvbnRvIHJhaWxjYXJzYFxuICAgICAgICAgICAgOiBgVW5wYWNrICR7Zm9ybWF0TWl4ZWQobnVtZXJhdG9yLCBkZW5vbSl9IG9udG8gZG9ja2AsXG4gICAgICB9LFxuICAgIF0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgZm9ybWF0SW1wcm9wZXIsIGZvcm1hdE1peGVkLCB0b01peGVkIH0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHsgWWFyZFNuYXBzaG90IH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIHJlbmRlckZyYWN0aW9uSHRtbChudW06IG51bWJlciwgZGVub206IG51bWJlciwgYXNNaXhlZDogYm9vbGVhbik6IHN0cmluZyB7XG4gIGlmICghYXNNaXhlZCkge1xuICAgIHJldHVybiBgPHNwYW4gY2xhc3M9XCJmcmFjLXN0YWNrXCI+PHNwYW4+JHtudW19PC9zcGFuPjxzcGFuIGNsYXNzPVwiZnJhYy1iYXJcIj48L3NwYW4+PHNwYW4+JHtkZW5vbX08L3NwYW4+PC9zcGFuPmA7XG4gIH1cbiAgY29uc3QgeyB3aG9sZSwgcmVtIH0gPSB0b01peGVkKG51bSwgZGVub20pO1xuICBpZiAod2hvbGUgPT09IDApIHtcbiAgICByZXR1cm4gYDxzcGFuIGNsYXNzPVwiZnJhYy1zdGFja1wiPjxzcGFuPiR7cmVtfTwvc3Bhbj48c3BhbiBjbGFzcz1cImZyYWMtYmFyXCI+PC9zcGFuPjxzcGFuPiR7ZGVub219PC9zcGFuPjwvc3Bhbj5gO1xuICB9XG4gIGlmIChyZW0gPT09IDApIHtcbiAgICByZXR1cm4gYDxzcGFuIGNsYXNzPVwiZnJhYy13aG9sZVwiPiR7d2hvbGV9PC9zcGFuPmA7XG4gIH1cbiAgcmV0dXJuIGA8c3BhbiBjbGFzcz1cImZyYWMtd2hvbGVcIj4ke3dob2xlfTwvc3Bhbj48c3BhbiBjbGFzcz1cImZyYWMtc3RhY2tcIj48c3Bhbj4ke3JlbX08L3NwYW4+PHNwYW4gY2xhc3M9XCJmcmFjLWJhclwiPjwvc3Bhbj48c3Bhbj4ke2Rlbm9tfTwvc3Bhbj48L3NwYW4+YDtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBVSUNhbGxiYWNrcyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uRGlzcGF0Y2g6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTGFtcHM6ICgpID0+IHZvaWQ7XG4gIG9uUmVzZXRTaGlmdDogKCkgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiB2b2lkO1xuICBvblBsYXlBZ2FpbjogKCkgPT4gdm9pZDtcbiAgb25Db250aW51ZUVuZGxlc3M6ICgpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBZYXJkVUkge1xuICBwcml2YXRlIHVpTGF5ZXI6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kT3ZlcmxheTogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBodWRTaGlmdDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkU2NvcmU6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIGh1ZExpdmVzOiBIVE1MRWxlbWVudDtcblxuICBwcml2YXRlIG1hbmlmZXN0Q2FyZDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWFuaWZlc3RNb2RlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtYW5pZmVzdFN1YnRpdGxlOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBtYW5pZmVzdFRhcmdldDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWFuaWZlc3RDdXJyZW50V3JhcDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbWFuaWZlc3RDdXJyZW50TGFiZWw6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIG1hbmlmZXN0Q3VycmVudDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgdGltZXJQaWxsOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB0aW1lclZhbDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB3ZWF0aGVyRG90OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSB3ZWF0aGVyVGV4dDogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgaGludFRvYXN0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5MYW1wOiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXNldDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuTXV0ZTogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuRGlzcGF0Y2g6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgYnRuU3RhcnQ6IEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIHRpdGxlQmVzdDogSFRNTEVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBlbmRFeWVicm93OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmRUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kU3ViOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmRTY29yZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgZW5kU2hpZnRzOiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBlbmRCZXN0OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5FbmRQcmltYXJ5OiBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5FbmRTZWNvbmRhcnk6IEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgdG9hc3RUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZmxhc2hUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3IocHJpdmF0ZSBjYWxsYmFja3M6IFVJQ2FsbGJhY2tzKSB7XG4gICAgY29uc3QgZ2V0ID0gPFQgZXh0ZW5kcyBIVE1MRWxlbWVudD4oaWQ6IHN0cmluZyk6IFQgPT4ge1xuICAgICAgY29uc3QgZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZChpZCk7XG4gICAgICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgRE9NIGVsZW1lbnQgIyR7aWR9YCk7XG4gICAgICByZXR1cm4gZWwgYXMgVDtcbiAgICB9O1xuXG4gICAgdGhpcy51aUxheWVyID0gZ2V0KCd1aS1sYXllcicpO1xuICAgIHRoaXMudGl0bGVPdmVybGF5ID0gZ2V0KCd0aXRsZS1vdmVybGF5Jyk7XG4gICAgdGhpcy5lbmRPdmVybGF5ID0gZ2V0KCdlbmQtb3ZlcmxheScpO1xuXG4gICAgdGhpcy5odWRTaGlmdCA9IGdldCgnaHVkLXNoaWZ0Jyk7XG4gICAgdGhpcy5odWRTY29yZSA9IGdldCgnaHVkLXNjb3JlJyk7XG4gICAgdGhpcy5odWRMaXZlcyA9IGdldCgnaHVkLWxpdmVzJyk7XG5cbiAgICB0aGlzLm1hbmlmZXN0Q2FyZCA9IGdldCgnbWFuaWZlc3QtY2FyZCcpO1xuICAgIHRoaXMubWFuaWZlc3RNb2RlID0gZ2V0KCdtYW5pZmVzdC1tb2RlJyk7XG4gICAgdGhpcy5tYW5pZmVzdFN1YnRpdGxlID0gZ2V0KCdtYW5pZmVzdC1zdWJ0aXRsZScpO1xuICAgIHRoaXMubWFuaWZlc3RUYXJnZXQgPSBnZXQoJ21hbmlmZXN0LXRhcmdldCcpO1xuICAgIHRoaXMubWFuaWZlc3RDdXJyZW50V3JhcCA9IGdldCgnbWFuaWZlc3QtY3VycmVudC13cmFwJyk7XG4gICAgdGhpcy5tYW5pZmVzdEN1cnJlbnRMYWJlbCA9IGdldCgnbWFuaWZlc3QtY3VycmVudC1sYWJlbCcpO1xuICAgIHRoaXMubWFuaWZlc3RDdXJyZW50ID0gZ2V0KCdtYW5pZmVzdC1jdXJyZW50Jyk7XG4gICAgdGhpcy50aW1lclBpbGwgPSBnZXQoJ3RpbWVyLXBpbGwnKTtcbiAgICB0aGlzLnRpbWVyVmFsID0gZ2V0KCd0aW1lci12YWwnKTtcblxuICAgIHRoaXMud2VhdGhlckRvdCA9IGdldCgnd2VhdGhlci1kb3QnKTtcbiAgICB0aGlzLndlYXRoZXJUZXh0ID0gZ2V0KCd3ZWF0aGVyLXRleHQnKTtcbiAgICB0aGlzLmhpbnRUb2FzdCA9IGdldCgnaGludC10b2FzdCcpO1xuICAgIHRoaXMuYnRuTGFtcCA9IGdldDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1sYW1wJyk7XG4gICAgdGhpcy5idG5SZXNldCA9IGdldDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1yZXNldCcpO1xuICAgIHRoaXMuYnRuTXV0ZSA9IGdldDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1tdXRlJyk7XG4gICAgdGhpcy5idG5EaXNwYXRjaCA9IGdldDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1kaXNwYXRjaCcpO1xuXG4gICAgdGhpcy5idG5TdGFydCA9IGdldDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1zdGFydCcpO1xuICAgIHRoaXMudGl0bGVCZXN0ID0gZ2V0KCd0aXRsZS1iZXN0Jyk7XG5cbiAgICB0aGlzLmVuZEV5ZWJyb3cgPSBnZXQoJ2VuZC1leWVicm93Jyk7XG4gICAgdGhpcy5lbmRUaXRsZSA9IGdldCgnZW5kLXRpdGxlJyk7XG4gICAgdGhpcy5lbmRTdWIgPSBnZXQoJ2VuZC1zdWInKTtcbiAgICB0aGlzLmVuZFNjb3JlID0gZ2V0KCdlbmQtc2NvcmUnKTtcbiAgICB0aGlzLmVuZFNoaWZ0cyA9IGdldCgnZW5kLXNoaWZ0cycpO1xuICAgIHRoaXMuZW5kQmVzdCA9IGdldCgnZW5kLWJlc3QnKTtcbiAgICB0aGlzLmJ0bkVuZFByaW1hcnkgPSBnZXQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tZW5kLXByaW1hcnknKTtcbiAgICB0aGlzLmJ0bkVuZFNlY29uZGFyeSA9IGdldDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1lbmQtc2Vjb25kYXJ5Jyk7XG5cbiAgICAvLyBBZGFwdCBjb250cm9sIGhpbnQgY29weSBmb3IgdG91Y2ggZGV2aWNlc1xuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKT8ubWF0Y2hlcztcbiAgICBjb25zdCBjdHJsSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjdHJsLWhpbnQtMScpO1xuICAgIGlmIChjdHJsSGludCAmJiBpc0NvYXJzZSkge1xuICAgICAgY3RybEhpbnQudGV4dENvbnRlbnQgPSAnVGFwIG9yIERyYWcgUGxhbmtzJztcbiAgICB9XG5cbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25TdGFydCgpKTtcbiAgICB0aGlzLmJ0bkRpc3BhdGNoLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25EaXNwYXRjaCgpKTtcbiAgICB0aGlzLmJ0bkxhbXAuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblRvZ2dsZUxhbXBzKCkpO1xuICAgIHRoaXMuYnRuUmVzZXQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB0aGlzLmNhbGxiYWNrcy5vblJlc2V0U2hpZnQoKSk7XG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Ub2dnbGVNdXRlKCkpO1xuICAgIHRoaXMuYnRuRW5kUHJpbWFyeS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uUGxheUFnYWluKCkpO1xuICAgIHRoaXMuYnRuRW5kU2Vjb25kYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Db250aW51ZUVuZGxlc3MoKSk7XG4gIH1cblxuICBwdWJsaWMgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKHNuYXBzaG90OiBZYXJkU25hcHNob3QsIHdlYXRoZXJMYWJlbDogc3RyaW5nLCBzdGVwTGFiZWw6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IGlzUGxheWluZyA9IHNuYXBzaG90LnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIHRoaXMudWlMYXllci5zdHlsZS5kaXNwbGF5ID0gaXNQbGF5aW5nID8gJ2ZsZXgnIDogJ25vbmUnO1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXBzaG90LnNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5lbmRPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXBzaG90LnNjcmVlbiAhPT0gJ3ZpY3RvcnknICYmIHNuYXBzaG90LnNjcmVlbiAhPT0gJ2dhbWVvdmVyJyk7XG5cbiAgICBpZiAoc25hcHNob3Quc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnRpdGxlQmVzdC50ZXh0Q29udGVudCA9XG4gICAgICAgIHNuYXBzaG90LmhpZ2hTY29yZSA+IDAgPyBgQkVTVCBSRUNPUkQ6ICR7c25hcHNob3QuaGlnaFNjb3JlfSBQVFNgIDogJyc7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHNuYXBzaG90LnNjcmVlbiA9PT0gJ3ZpY3RvcnknIHx8IHNuYXBzaG90LnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgY29uc3QgaXNXaW4gPSBzbmFwc2hvdC5zY3JlZW4gPT09ICd2aWN0b3J5JztcbiAgICAgIHRoaXMuZW5kRXllYnJvdy50ZXh0Q29udGVudCA9IGlzV2luID8gJ1lBUkQgT1BFUkFUSU9OUyBDT01QTEVURScgOiAnU0hJRlQgSEFMVEVEJztcbiAgICAgIHRoaXMuZW5kVGl0bGUudGV4dENvbnRlbnQgPSBpc1dpbiA/ICdBTEwgU0hJRlRTIENMRUFSRUQhJyA6ICdTSUdOQUwgQkxPQ0tFRCc7XG4gICAgICB0aGlzLmVuZFN1Yi50ZXh0Q29udGVudCA9IGlzV2luXG4gICAgICAgID8gJ091dHN0YW5kaW5nIHJhaWwteWFyZCBtYXRoISBFdmVyeSB0aW1iZXIgbWFuaWZlc3QgY2xlYXJlZCB0aGUgYnJpZGdlIG9uIHRpbWUuJ1xuICAgICAgICA6ICdPdXQgb2YgZGlzcGF0Y2ggY2xlYXJhbmNlcy4gUmVzZXQgdGhlIHlhcmQgYW5kIHRyeSB0aGUgc2hpZnQgYWdhaW4hJztcbiAgICAgIHRoaXMuZW5kU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc25hcHNob3Quc2NvcmUpO1xuICAgICAgdGhpcy5lbmRTaGlmdHMudGV4dENvbnRlbnQgPSBTdHJpbmcoaXNXaW4gPyBzbmFwc2hvdC5zaGlmdEluZGV4ICsgMSA6IHNuYXBzaG90LnNoaWZ0SW5kZXgpO1xuICAgICAgdGhpcy5lbmRCZXN0LnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXBzaG90LmhpZ2hTY29yZSk7XG4gICAgICB0aGlzLmJ0bkVuZFNlY29uZGFyeS5zdHlsZS5kaXNwbGF5ID0gaXNXaW4gPyAnaW5saW5lLWJsb2NrJyA6ICdub25lJztcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBQbGF5aW5nIEhVRCB1cGRhdGVzXG4gICAgY29uc3Qgc2hpZnROdW0gPSBzbmFwc2hvdC5zaGlmdEluZGV4ICsgMTtcbiAgICBjb25zdCBzaGlmdEhlYWRlciA9XG4gICAgICBzaGlmdE51bSA8PSBzbmFwc2hvdC5zaGlmdFRvdGFsXG4gICAgICAgID8gYFNISUZUICR7c2hpZnROdW19IC8gJHtzbmFwc2hvdC5zaGlmdFRvdGFsfWBcbiAgICAgICAgOiBgRU5ETEVTUyAjJHtzaGlmdE51bX1gO1xuICAgIHRoaXMuaHVkU2hpZnQudGV4dENvbnRlbnQgPSBzaGlmdEhlYWRlcjtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gYFNDT1JFICR7c25hcHNob3Quc2NvcmV9YDtcbiAgICB0aGlzLmh1ZExpdmVzLnRleHRDb250ZW50ID0gJ1x1MjY2NScucmVwZWF0KE1hdGgubWF4KDAsIHNuYXBzaG90LmxpdmVzKSkgKyAnXHUyNjYxJy5yZXBlYXQoTWF0aC5tYXgoMCwgMyAtIHNuYXBzaG90LmxpdmVzKSk7XG5cbiAgICAvLyBNYW5pZmVzdCAvIEJyaWRnZSBXZWlnaHQgVGFnXG4gICAgY29uc3QgaXNQYWNrID0gc25hcHNob3QubW9kZSA9PT0gJ3BhY2snO1xuICAgIHRoaXMubWFuaWZlc3RNb2RlLnRleHRDb250ZW50ID0gaXNQYWNrID8gJ1BBQ0sgTUFOSUZFU1QnIDogJ0JSSURHRSBXRUlHSFQgVEFHJztcbiAgICB0aGlzLm1hbmlmZXN0TW9kZS5jbGFzc0xpc3QudG9nZ2xlKCd1bnBhY2snLCAhaXNQYWNrKTtcbiAgICB0aGlzLm1hbmlmZXN0U3VidGl0bGUudGV4dENvbnRlbnQgPSBzdGVwTGFiZWw7XG5cbiAgICBpZiAoaXNQYWNrKSB7XG4gICAgICAvLyBUYXJnZXQgaXMgaW1wcm9wZXIgZnJhY3Rpb24gLT4gYnVpbGQgbWl4ZWQgbnVtYmVyIG9uIHRyYWluXG4gICAgICB0aGlzLm1hbmlmZXN0VGFyZ2V0LmlubmVySFRNTCA9IHJlbmRlckZyYWN0aW9uSHRtbChzbmFwc2hvdC50YXJnZXROdW0sIHNuYXBzaG90LnRhcmdldERlbm9tLCBmYWxzZSk7XG4gICAgICB0aGlzLm1hbmlmZXN0Q3VycmVudExhYmVsLnRleHRDb250ZW50ID0gJ09OIFRSQUlOJztcbiAgICAgIHRoaXMubWFuaWZlc3RDdXJyZW50LmlubmVySFRNTCA9IHJlbmRlckZyYWN0aW9uSHRtbChzbmFwc2hvdC50cmFpblBsYW5rcywgc25hcHNob3QudGFyZ2V0RGVub20sIHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBUYXJnZXQgaXMgbWl4ZWQgbnVtYmVyIC0+IHVucGFjayB0byBsb29zZSBpbXByb3BlciBmcmFjdGlvbiBvbiBkb2NrXG4gICAgICB0aGlzLm1hbmlmZXN0VGFyZ2V0LmlubmVySFRNTCA9IHJlbmRlckZyYWN0aW9uSHRtbChzbmFwc2hvdC50YXJnZXROdW0sIHNuYXBzaG90LnRhcmdldERlbm9tLCB0cnVlKTtcbiAgICAgIHRoaXMubWFuaWZlc3RDdXJyZW50TGFiZWwudGV4dENvbnRlbnQgPSAnT04gRE9DSyc7XG4gICAgICB0aGlzLm1hbmlmZXN0Q3VycmVudC5pbm5lckhUTUwgPSByZW5kZXJGcmFjdGlvbkh0bWwoc25hcHNob3QuZG9ja1BsYW5rcywgc25hcHNob3QudGFyZ2V0RGVub20sIGZhbHNlKTtcbiAgICB9XG5cbiAgICB0aGlzLm1hbmlmZXN0Q3VycmVudFdyYXAuY2xhc3NMaXN0LnRvZ2dsZSgnZXhhY3QnLCBzbmFwc2hvdC5pc0V4YWN0TWF0Y2gpO1xuICAgIHRoaXMuYnRuRGlzcGF0Y2guY2xhc3NMaXN0LnRvZ2dsZSgncmVhZHknLCBzbmFwc2hvdC5pc0V4YWN0TWF0Y2gpO1xuICAgIHRoaXMuYnRuRGlzcGF0Y2gudGV4dENvbnRlbnQgPSBzbmFwc2hvdC5pc0V4YWN0TWF0Y2ggPyAnQ2xlYXIgU2lnbmFsIFx1MjcxMycgOiAnUHVsbCBTaWduYWwnO1xuXG4gICAgLy8gRXhwcmVzcyBUaW1lclxuICAgIGlmIChzbmFwc2hvdC50aW1lUmVtYWluaW5nICE9PSBudWxsKSB7XG4gICAgICB0aGlzLnRpbWVyUGlsbC5jbGFzc0xpc3QuYWRkKCd2aXNpYmxlJyk7XG4gICAgICBjb25zdCBzZWMgPSBNYXRoLm1heCgwLCBNYXRoLmNlaWwoc25hcHNob3QudGltZVJlbWFpbmluZykpO1xuICAgICAgdGhpcy50aW1lclZhbC50ZXh0Q29udGVudCA9IGAke3NlY31zYDtcbiAgICAgIHRoaXMudGltZXJQaWxsLmNsYXNzTGlzdC50b2dnbGUoJ3VyZ2VudCcsIHNlYyA8PSAxMCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMudGltZXJQaWxsLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnLCAndXJnZW50Jyk7XG4gICAgfVxuXG4gICAgLy8gV2VhdGhlciBiYWRnZVxuICAgIHRoaXMud2VhdGhlclRleHQudGV4dENvbnRlbnQgPSB3ZWF0aGVyTGFiZWw7XG4gICAgY29uc3QgZG90Q29sb3JzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmc+ID0ge1xuICAgICAgY2xlYXI6ICcjZmZkMTY2JyxcbiAgICAgIHdpbmQ6ICcjZTc2ZjUxJyxcbiAgICAgIGZyb3N0OiAnIzhiZTlmZCcsXG4gICAgICBkdXNrOiAnIzliODlmNycsXG4gICAgICBzdG9ybTogJyNmZjlmMWMnLFxuICAgIH07XG4gICAgdGhpcy53ZWF0aGVyRG90LnN0eWxlLmJhY2tncm91bmQgPSBkb3RDb2xvcnNbc25hcHNob3Qud2VhdGhlcl0gPz8gJyNmZmQxNjYnO1xuXG4gICAgLy8gTGFtcCBidXR0b24gc3RhdGVcbiAgICB0aGlzLmJ0bkxhbXAuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlLWxhbXAnLCBzbmFwc2hvdC5sYW1wc09uKTtcbiAgICB0aGlzLmJ0bkxhbXAudGV4dENvbnRlbnQgPSBzbmFwc2hvdC5sYW1wc09uID8gJ1x1RDgzRFx1RENBMSBMaXQnIDogJ1x1RDgzRFx1RENBMSBMYW1wcyc7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RvYXN0KG1lc3NhZ2U6IHN0cmluZywga2luZDogJ2luZm8nIHwgJ2Vycm9yJyB8ICdzdWNjZXNzJyA9ICdpbmZvJywgZHVyYXRpb25NcyA9IDM0MDApOiB2b2lkIHtcbiAgICB0aGlzLmhpbnRUb2FzdC50ZXh0Q29udGVudCA9IG1lc3NhZ2U7XG4gICAgdGhpcy5oaW50VG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgnZXJyb3InLCAnc3VjY2VzcycpO1xuICAgIGlmIChraW5kICE9PSAnaW5mbycpIHtcbiAgICAgIHRoaXMuaGludFRvYXN0LmNsYXNzTGlzdC5hZGQoa2luZCk7XG4gICAgfVxuICAgIHRoaXMuaGludFRvYXN0LmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcblxuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5oaW50VG9hc3QuY2xhc3NMaXN0LnJlbW92ZSgndmlzaWJsZScpO1xuICAgICAgdGhpcy50b2FzdFRpbWVyID0gbnVsbDtcbiAgICB9LCBkdXJhdGlvbk1zKTtcbiAgfVxuXG4gIHB1YmxpYyBmbGFzaE1hbmlmZXN0KGtpbmQ6ICdlcnJvcicgfCAnc3VjY2VzcycpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmlmZXN0Q2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdmbGFzaC1lcnJvcicsICdmbGFzaC1zdWNjZXNzJyk7XG4gICAgLy8gVHJpZ2dlciByZWZsb3cgZm9yIHJlcGVhdCBzaGFrZSBhbmltYXRpb25cbiAgICB2b2lkIHRoaXMubWFuaWZlc3RDYXJkLm9mZnNldFdpZHRoO1xuICAgIHRoaXMubWFuaWZlc3RDYXJkLmNsYXNzTGlzdC5hZGQoa2luZCA9PT0gJ2Vycm9yJyA/ICdmbGFzaC1lcnJvcicgOiAnZmxhc2gtc3VjY2VzcycpO1xuXG4gICAgaWYgKHRoaXMuZmxhc2hUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmZsYXNoVGltZXIpO1xuICAgIH1cbiAgICB0aGlzLmZsYXNoVGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLm1hbmlmZXN0Q2FyZC5jbGFzc0xpc3QucmVtb3ZlKCdmbGFzaC1lcnJvcicsICdmbGFzaC1zdWNjZXNzJyk7XG4gICAgICB0aGlzLmZsYXNoVGltZXIgPSBudWxsO1xuICAgIH0sIDY1MCk7XG4gIH1cblxuICBwdWJsaWMgYnVpbGRXcm9uZ01hdGNoSGludChzbmFwc2hvdDogWWFyZFNuYXBzaG90LCBiYWxhbmNlRXJyb3I6IGJvb2xlYW4pOiBzdHJpbmcge1xuICAgIGNvbnN0IGQgPSBzbmFwc2hvdC50YXJnZXREZW5vbTtcbiAgICBjb25zdCB0YXJnZXRNaXhlZCA9IGZvcm1hdE1peGVkKHNuYXBzaG90LnRhcmdldE51bSwgZCk7XG4gICAgY29uc3QgdGFyZ2V0SW1wID0gZm9ybWF0SW1wcm9wZXIoc25hcHNob3QudGFyZ2V0TnVtLCBkKTtcbiAgICBjb25zdCB7IHdob2xlLCByZW0gfSA9IHRvTWl4ZWQoc25hcHNob3QudGFyZ2V0TnVtLCBkKTtcblxuICAgIGlmIChiYWxhbmNlRXJyb3IpIHtcbiAgICAgIHJldHVybiBgVW5iYWxhbmNlZCBsb2FkISBGaWxsIGNhcnMgbGVmdC10by1yaWdodCAoJHt3aG9sZX0gZnVsbCBjYXIke3dob2xlID09PSAxID8gJycgOiAncyd9ICsgJHtyZW19LyR7ZH0pIHdpdGggbm8gZW1wdHkgZ2Fwcy5gO1xuICAgIH1cbiAgICBpZiAoc25hcHNob3QubW9kZSA9PT0gJ3BhY2snKSB7XG4gICAgICBjb25zdCBkaWZmID0gc25hcHNob3QudGFyZ2V0TnVtIC0gc25hcHNob3QudHJhaW5QbGFua3M7XG4gICAgICBjb25zdCBjdXJNaXhlZCA9IGZvcm1hdE1peGVkKHNuYXBzaG90LnRyYWluUGxhbmtzLCBkKTtcbiAgICAgIGlmIChkaWZmID4gMCkge1xuICAgICAgICByZXR1cm4gYFRyYWluIGhhcyAke2N1ck1peGVkfSAoJHtzbmFwc2hvdC50cmFpblBsYW5rc30vJHtkfSkuIExvYWQgJHtkaWZmfSBtb3JlIDEvJHtkfSBwbGFuayR7ZGlmZiA9PT0gMSA/ICcnIDogJ3MnfSB0byByZWFjaCAke3RhcmdldEltcH0hYDtcbiAgICAgIH1cbiAgICAgIHJldHVybiBgVG9vIGhlYXZ5ISBUcmFpbiBoYXMgJHtjdXJNaXhlZH0gKCR7c25hcHNob3QudHJhaW5QbGFua3N9LyR7ZH0pLiBSZW1vdmUgJHstZGlmZn0gcGxhbmskey1kaWZmID09PSAxID8gJycgOiAncyd9IHRvIG1hdGNoICR7dGFyZ2V0SW1wfS5gO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBkaWZmID0gc25hcHNob3QudGFyZ2V0TnVtIC0gc25hcHNob3QuZG9ja1BsYW5rcztcbiAgICAgIGlmIChkaWZmID4gMCkge1xuICAgICAgICByZXR1cm4gYERvY2sgaGFzICR7c25hcHNob3QuZG9ja1BsYW5rc30vJHtkfS4gVW5wYWNrICR7ZGlmZn0gbW9yZSAxLyR7ZH0gcGxhbmske2RpZmYgPT09IDEgPyAnJyA6ICdzJ30gKCR7d2hvbGV9XHUwMEQ3JHtkfSArICR7cmVtfSA9ICR7dGFyZ2V0SW1wfSkhYDtcbiAgICAgIH1cbiAgICAgIHJldHVybiBgRG9jayBoYXMgJHtzbmFwc2hvdC5kb2NrUGxhbmtzfS8ke2R9LiBSZWxvYWQgJHstZGlmZn0gcGxhbmskey1kaWZmID09PSAxID8gJycgOiAncyd9IHRvIG1hdGNoICR7dGFyZ2V0TWl4ZWR9ICgke3RhcmdldEltcH0pLmA7XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQzREbkIsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtBQUNBLFdBQU8sSUFBSSxRQUFXLENBQUMsU0FBUyxXQUFXO0FBQ3pDLFVBQUksVUFBVTtBQUNkLFlBQU0sUUFBUSxXQUFXLE1BQU07QUFDN0IsWUFBSSxRQUFTO0FBQ2Isa0JBQVU7QUFDVix5QkFBaUIsSUFBSSxPQUFPO0FBQzVCLGdCQUFRO0FBQUEsVUFDTjtBQUFBLFFBQ0Y7QUFDQSxlQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLE1BQzVDLEdBQUcsdUJBQXVCO0FBRTFCLGNBQVEsUUFBUSxFQUNiLEtBQUssRUFBRSxFQUNQO0FBQUEsUUFDQyxDQUFDLFVBQVU7QUFDVCx1QkFBYSxLQUFLO0FBQ2xCLGNBQUksQ0FBQyxTQUFTO0FBQ1osc0JBQVU7QUFDVixvQkFBUSxLQUFLO0FBQUEsVUFDZjtBQUFBLFFBQ0Y7QUFBQSxRQUNBLENBQUMsUUFBUTtBQUNQLHVCQUFhLEtBQUs7QUFDbEIsY0FBSSxDQUFDLFNBQVM7QUFDWixzQkFBVTtBQUNWLG1CQUFPLEdBQUc7QUFBQSxVQUNaO0FBQUEsUUFDRjtBQUFBLE1BQ0Y7QUFBQSxJQUNKLENBQUM7QUFBQSxFQUNIO0FBRUEsV0FBUyxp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
