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

  // ../tmp/pf-build-phaser-shim-B8GFMe/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-B8GFMe/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser5 = __toESM(require_phaser_global_shim());

  // src/scenes/BootScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/data/gameData.ts
  var COLORS = {
    ivory: 16643558,
    cream: 16246724,
    crimson: 12597547,
    crimsonDark: 9315355,
    gold: 15841342,
    goldBright: 16767334,
    mint: 8376761,
    mintDark: 5023373,
    wood: 11955765,
    woodDark: 7027480,
    ink: 3875092,
    sky: 8570086,
    rose: 15110051
  };
  var HEX = {
    ivory: "#fdf5e6",
    cream: "#f7e7c4",
    crimson: "#c0392b",
    crimsonDark: "#8e241b",
    gold: "#f1b83e",
    goldBright: "#ffd966",
    mint: "#7fd1b9",
    woodDark: "#6b3b18",
    ink: "#3b2114"
  };
  var HATS = [
    {
      id: "none",
      name: "No Hat",
      frame: -1,
      cost: 0,
      description: "Natural circus style",
      offsetYBear: 0,
      offsetYRingmaster: 0,
      scaleBear: 1,
      scaleRingmaster: 1
    },
    {
      id: "top_hat",
      name: "Top Hat",
      frame: 0,
      cost: 0,
      description: "Classic ringmaster hat",
      offsetYBear: -50,
      offsetYRingmaster: -126,
      scaleBear: 0.095,
      scaleRingmaster: 0.145
    },
    {
      id: "jester",
      name: "Jester Cap",
      frame: 1,
      cost: 8,
      description: "Bells & giggles!",
      offsetYBear: -48,
      offsetYRingmaster: -124,
      scaleBear: 0.11,
      scaleRingmaster: 0.16
    },
    {
      id: "crown",
      name: "Star Crown",
      frame: 2,
      cost: 15,
      description: "Royal balance champ",
      offsetYBear: -48,
      offsetYRingmaster: -124,
      scaleBear: 0.095,
      scaleRingmaster: 0.14
    },
    {
      id: "wizard",
      name: "Star Wizard",
      frame: 3,
      cost: 25,
      description: "Magical math master",
      offsetYBear: -50,
      offsetYRingmaster: -126,
      scaleBear: 0.11,
      scaleRingmaster: 0.16
    }
  ];
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    tickets: 5,
    highScore: 0,
    bestStreak: 0,
    unlockedHats: ["none", "top_hat"],
    equippedHat: "top_hat",
    roundsSolved: 0
  };
  function getTrueSymbol(left, right) {
    if (left < right) return "<";
    if (left > right) return ">";
    return "=";
  }
  function generateRound(roundNumber) {
    const maxVal = roundNumber <= 2 ? 5 : roundNumber <= 5 ? 7 : 10;
    const minVal = 1;
    const isEqualize = roundNumber >= 4 && roundNumber % 4 === 0;
    let left = minVal + Math.floor(Math.random() * (maxVal - minVal + 1));
    let right = minVal + Math.floor(Math.random() * (maxVal - minVal + 1));
    if (isEqualize) {
      const diff = 1 + Math.floor(Math.random() * Math.min(3, maxVal - 1));
      if (Math.random() < 0.5) {
        left = Math.min(maxVal, Math.max(1, left));
        right = left + diff <= maxVal ? left + diff : Math.max(1, left - diff);
      } else {
        right = Math.min(maxVal, Math.max(1, right));
        left = right + diff <= maxVal ? right + diff : Math.max(1, right - diff);
      }
      if (left === right) {
        right = left < maxVal ? left + 1 : left - 1;
      }
    } else {
      const roll = Math.random();
      if (roll < 0.25) {
        right = left;
      } else if (left === right) {
        if (right < maxVal) right += 1;
        else left -= 1;
      }
    }
    const timeLimit = Math.max(14, 22 - Math.floor(roundNumber / 3));
    return {
      roundNumber,
      leftCount: left,
      rightCount: right,
      mode: isEqualize ? "equalize" : "compare",
      timeLimit
    };
  }
  function generateDoveQuestion(roundNumber) {
    const maxVal = roundNumber <= 3 ? 6 : 10;
    const left = 1 + Math.floor(Math.random() * maxVal);
    let right = 1 + Math.floor(Math.random() * maxVal);
    if (Math.random() < 0.28) {
      right = left;
    }
    return {
      left,
      right,
      answer: getTrueSymbol(left, right),
      reward: 5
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
  var TRACKS = {
    bgm: "assets/audio/circus_bgm.mp3",
    creak: "assets/audio/sfx_creak.wav",
    bear_hop: "assets/audio/sfx_bear_hop.wav",
    bear_remove: "assets/audio/sfx_bear_remove.wav",
    wedge_lock: "assets/audio/sfx_wedge_lock.wav",
    fanfare: "assets/audio/sfx_fanfare.wav",
    tumble: "assets/audio/sfx_tumble.wav",
    boing: "assets/audio/sfx_boing.wav",
    dove_coo: "assets/audio/sfx_dove_coo.wav",
    click: "assets/audio/sfx_click.wav",
    ticket: "assets/audio/sfx_ticket.wav"
  };
  var CircusAudio = class {
    mgr;
    loaded = false;
    loadingPromise = null;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.38,
        sfxVolume: 0.72,
        muteStorageKey: "balance_beam_bears_muted",
        defaultSfxMinGapMs: 45
      });
    }
    unlockAndStartBgm() {
      void this.mgr.unlock();
      if (!this.loaded && !this.loadingPromise) {
        this.loadingPromise = this.mgr.load(TRACKS).then(() => {
          this.loaded = true;
          if (!this.bgmStarted && !this.mgr.isMuted()) {
            this.bgmStarted = true;
            this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 600 });
          }
        });
      } else if (this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 400 });
      }
    }
    preload() {
      if (!this.loaded && !this.loadingPromise) {
        this.loadingPromise = this.mgr.load(TRACKS).then(() => {
          this.loaded = true;
        });
      }
    }
    playSfx(key, volume = 0.8, jitter = 0.06) {
      if (!this.loaded) return;
      this.mgr.playSfx(key, { volume, jitter });
    }
    toggleMute() {
      const muted = this.mgr.toggleMute();
      if (!muted && this.loaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.36, fadeMs: 400 });
      }
      return muted;
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };
  var circusAudio = new CircusAudio();

  // src/systems/storage.ts
  var SAVE_KEY = "balance_beam_bears_save_v1";
  var VALID_HAT_IDS = new Set(HATS.map((h) => h.id));
  var cachedSave = { ...DEFAULT_SAVE, unlockedHats: [...DEFAULT_SAVE.unlockedHats] };
  function getSaveData() {
    return cachedSave;
  }
  async function hydrateSaveData() {
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      cachedSave = { ...DEFAULT_SAVE, unlockedHats: [...DEFAULT_SAVE.unlockedHats] };
      return cachedSave;
    }
    const unlocked = Array.isArray(raw.unlockedHats) ? raw.unlockedHats.filter((id) => typeof id === "string" && VALID_HAT_IDS.has(id)) : [...DEFAULT_SAVE.unlockedHats];
    if (!unlocked.includes("none")) unlocked.unshift("none");
    if (!unlocked.includes("top_hat")) unlocked.push("top_hat");
    const equipped = typeof raw.equippedHat === "string" && unlocked.includes(raw.equippedHat) ? raw.equippedHat : DEFAULT_SAVE.equippedHat;
    cachedSave = {
      schemaVersion: 1,
      tickets: Number.isFinite(raw.tickets) && raw.tickets >= 0 ? Math.floor(raw.tickets) : DEFAULT_SAVE.tickets,
      highScore: Number.isFinite(raw.highScore) && raw.highScore >= 0 ? Math.floor(raw.highScore) : 0,
      bestStreak: Number.isFinite(raw.bestStreak) && raw.bestStreak >= 0 ? Math.floor(raw.bestStreak) : 0,
      unlockedHats: unlocked,
      equippedHat: equipped,
      roundsSolved: Number.isFinite(raw.roundsSolved) && raw.roundsSolved >= 0 ? Math.floor(raw.roundsSolved) : 0
    };
    return cachedSave;
  }
  function persistSaveData(partial) {
    if (partial) {
      cachedSave = {
        ...cachedSave,
        ...partial,
        unlockedHats: partial.unlockedHats ? [...partial.unlockedHats] : [...cachedSave.unlockedHats]
      };
    }
    void saveState(SAVE_KEY, cachedSave);
  }
  function bindAutoSave() {
    return registerAutoSave(() => cachedSave, {
      key: SAVE_KEY,
      intervalMs: 12e3
    });
  }

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      const { width, height } = this.scale;
      this.cameras.main.setBackgroundColor("#2b1810");
      const barBg = this.add.rectangle(width / 2, height / 2 + 24, Math.min(320, width * 0.6), 18, COLORS.woodDark, 1);
      barBg.setStrokeStyle(3, COLORS.gold);
      const barFill = this.add.rectangle(width / 2 - barBg.width / 2 + 4, height / 2 + 24, 4, 10, COLORS.goldBright, 1).setOrigin(0, 0.5);
      const loadingText = this.add.text(width / 2, height / 2 - 14, "Setting up the Big Top...", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "20px",
        color: HEX.cream
      }).setOrigin(0.5);
      this.load.on("progress", (val) => {
        barFill.width = Math.max(4, (barBg.width - 8) * val);
      });
      this.load.on("complete", () => {
        loadingText.setText("Curtain rising!");
      });
      this.load.image("circus_tent", "assets/backgrounds/circus_tent.png");
      this.load.image("pennant_banners", "assets/backgrounds/pennant_banners.png");
      this.load.image("ringmaster", "assets/sprites/ringmaster.png");
      this.load.image("circus_bear", "assets/sprites/circus_bear.png");
      this.load.image("seesaw_beam", "assets/sprites/seesaw_beam.png");
      this.load.image("seesaw_fulcrum", "assets/sprites/seesaw_fulcrum.png");
      this.load.image("clown_ball", "assets/sprites/clown_ball.png");
      this.load.image("circus_dove", "assets/sprites/circus_dove.png");
      this.load.image("ticket_icon", "assets/sprites/ticket_icon.png");
      this.load.spritesheet("circus_hats", "assets/sprites/circus_hats_4x1.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("circus_dove_fly", "assets/sprites/circus_dove_fly_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("circus_bear_cheer", "assets/sprites/circus_bear_cheer_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
      this.load.spritesheet("ringmaster_cheer", "assets/sprites/ringmaster_cheer_8x4.png", {
        frameWidth: 512,
        frameHeight: 512
      });
    }
    create() {
      this.createGeneratedParticles();
      this.registerAnimations();
      circusAudio.preload();
      const fontsReady = document.fonts ? document.fonts.ready : Promise.resolve();
      Promise.all([fontsReady, hydrateSaveData()]).finally(() => {
        this.scene.start("CircusScene");
      });
    }
    createGeneratedParticles() {
      if (!this.textures.exists("star_particle")) {
        const g = this.add.graphics();
        g.fillStyle(16777215, 1);
        const cx = 16;
        const cy = 16;
        const outer = 14;
        const inner = 6;
        g.beginPath();
        for (let i = 0; i < 10; i++) {
          const r = i % 2 === 0 ? outer : inner;
          const a = Math.PI / 5 * i - Math.PI / 2;
          const x = cx + Math.cos(a) * r;
          const y = cy + Math.sin(a) * r;
          if (i === 0) g.moveTo(x, y);
          else g.lineTo(x, y);
        }
        g.closePath();
        g.fillPath();
        g.generateTexture("star_particle", 32, 32);
        g.destroy();
      }
      if (!this.textures.exists("confetti_rect")) {
        const g = this.add.graphics();
        g.fillStyle(16777215, 1);
        g.fillRoundedRect(2, 4, 16, 10, 3);
        g.generateTexture("confetti_rect", 20, 18);
        g.destroy();
      }
      if (!this.textures.exists("soft_glow")) {
        const canvasTex = this.textures.createCanvas("soft_glow", 64, 64);
        if (canvasTex) {
          const ctx = canvasTex.getContext();
          const grad = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
          grad.addColorStop(0, "rgba(255, 232, 130, 0.95)");
          grad.addColorStop(0.55, "rgba(255, 200, 70, 0.35)");
          grad.addColorStop(1, "rgba(255, 200, 70, 0)");
          ctx.fillStyle = grad;
          ctx.fillRect(0, 0, 64, 64);
          canvasTex.refresh();
        }
      }
    }
    registerAnimations() {
      if (!this.anims.exists("dove_fly")) {
        this.anims.create({
          key: "dove_fly",
          frames: this.anims.generateFrameNumbers("circus_dove_fly", { start: 2, end: 25 }),
          frameRate: 12,
          repeat: -1
        });
      }
      if (!this.anims.exists("bear_cheer")) {
        this.anims.create({
          key: "bear_cheer",
          frames: this.anims.generateFrameNumbers("circus_bear_cheer", { start: 2, end: 26 }),
          frameRate: 12,
          repeat: -1
        });
      }
      if (!this.anims.exists("ringmaster_cheer")) {
        this.anims.create({
          key: "ringmaster_cheer",
          frames: this.anims.generateFrameNumbers("ringmaster_cheer", { start: 2, end: 23 }),
          frameRate: 12,
          repeat: -1
        });
      }
    }
  };

  // src/scenes/CircusScene.ts
  var import_phaser4 = __toESM(require_phaser_global_shim());

  // src/systems/CircusOverlays.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());
  var CircusOverlays = class {
    scene;
    cb;
    // Title overlay
    titleGroup;
    titleBgBanner;
    titleText;
    subtitleText;
    playBtn;
    titleHatBtn;
    // Gameplay HUD
    hudGroup;
    scorePill;
    scoreText;
    livesText;
    ticketPill;
    ticketText;
    roundBanner;
    roundBannerBg;
    roundBannerText;
    timerBarBg;
    timerBarFill;
    timerLabel;
    hudHatBtn;
    muteBtn;
    muteText;
    // Toast feedback banner
    toastContainer;
    toastBg;
    toastText;
    // Modals
    hatModal = null;
    doveModal = null;
    gameOverGroup = null;
    hatShopOpen = false;
    doveModalOpen = false;
    lastW = 1280;
    lastH = 720;
    constructor(scene, callbacks) {
      this.scene = scene;
      this.cb = callbacks;
      this.titleGroup = scene.add.container(0, 0).setDepth(60);
      this.titleBgBanner = scene.add.graphics();
      this.titleText = scene.add.text(0, 0, "BALANCE BEAM BEARS", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "52px",
        color: HEX.goldBright,
        stroke: HEX.ink,
        strokeThickness: 8,
        shadow: { offsetX: 0, offsetY: 5, color: "#2b1810", blur: 6, fill: true }
      }).setOrigin(0.5);
      this.subtitleText = scene.add.text(0, 0, "Lock the seesaw with <  >  =  before the acrobats jump!", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "19px",
        color: HEX.ivory,
        stroke: HEX.ink,
        strokeThickness: 5
      }).setOrigin(0.5);
      this.playBtn = this.makePillButton("PLAY SHOW", 220, 62, COLORS.crimson, HEX.ivory, 28, () => {
        circusAudio.unlockAndStartBgm();
        circusAudio.playSfx("click");
        this.cb.onStartGame();
      });
      this.titleHatBtn = this.makePillButton("HAT SHOP", 160, 48, COLORS.gold, HEX.ink, 20, () => {
        circusAudio.unlockAndStartBgm();
        circusAudio.playSfx("click");
        this.openHatShop();
      });
      this.titleGroup.add([this.titleBgBanner, this.titleText, this.subtitleText, this.playBtn, this.titleHatBtn]);
      this.hudGroup = scene.add.container(0, 0).setDepth(50).setVisible(false);
      this.scorePill = scene.add.container(0, 0);
      const spBg = scene.add.graphics();
      spBg.fillStyle(COLORS.ink, 0.85);
      spBg.fillRoundedRect(0, 0, 210, 48, 16);
      spBg.lineStyle(3, COLORS.gold, 1);
      spBg.strokeRoundedRect(0, 0, 210, 48, 16);
      this.scoreText = scene.add.text(14, 24, "SCORE 0", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: HEX.goldBright
      }).setOrigin(0, 0.5);
      this.livesText = scene.add.text(196, 24, "\u2605\u2605\u2605", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#ff6b6b"
      }).setOrigin(1, 0.5);
      this.scorePill.add([spBg, this.scoreText, this.livesText]);
      this.roundBanner = scene.add.container(0, 0);
      this.roundBannerBg = scene.add.graphics();
      this.roundBannerText = scene.add.text(0, -10, "ROUND 1 \u2022 COMPARE", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "19px",
        color: HEX.ivory
      }).setOrigin(0.5);
      this.timerBarBg = scene.add.graphics();
      this.timerBarFill = scene.add.graphics();
      this.timerLabel = scene.add.text(0, 14, "18s", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "12px",
        color: HEX.cream
      }).setOrigin(0.5);
      this.roundBanner.add([this.roundBannerBg, this.roundBannerText, this.timerBarBg, this.timerBarFill, this.timerLabel]);
      this.ticketPill = scene.add.container(0, 0);
      const tpBg = scene.add.graphics();
      tpBg.fillStyle(COLORS.ink, 0.85);
      tpBg.fillRoundedRect(0, 0, 108, 48, 16);
      tpBg.lineStyle(3, COLORS.gold, 1);
      tpBg.strokeRoundedRect(0, 0, 108, 48, 16);
      const tIcon = scene.add.image(28, 24, "ticket_icon").setScale(0.15);
      this.ticketText = scene.add.text(50, 24, String(getSaveData().tickets), {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "22px",
        color: HEX.goldBright
      }).setOrigin(0, 0.5);
      this.ticketPill.add([tpBg, tIcon, this.ticketText]);
      this.hudHatBtn = this.makePillButton("HATS", 84, 46, COLORS.gold, HEX.ink, 18, () => {
        circusAudio.unlockAndStartBgm();
        circusAudio.playSfx("click");
        this.openHatShop();
      });
      this.muteBtn = this.makePillButton("SFX", 68, 46, COLORS.cream, HEX.ink, 16, () => {
        circusAudio.unlockAndStartBgm();
        const muted = this.cb.onToggleMute();
        this.muteText.setText(muted ? "MUTE" : "SFX");
      });
      this.muteText = this.muteBtn.getAt(1);
      this.hudGroup.add([this.scorePill, this.roundBanner, this.ticketPill, this.hudHatBtn, this.muteBtn]);
      this.toastContainer = scene.add.container(0, 0).setDepth(58).setAlpha(0);
      this.toastBg = scene.add.graphics();
      this.toastText = scene.add.text(0, 0, "", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "24px",
        color: HEX.ivory,
        stroke: HEX.ink,
        strokeThickness: 4
      }).setOrigin(0.5);
      this.toastContainer.add([this.toastBg, this.toastText]);
    }
    makePillButton(label, w, h, fillColor, textColor, fontSize, onClick) {
      const c = this.scene.add.container(0, 0);
      const bg = this.scene.add.graphics();
      const draw = (hover) => {
        bg.clear();
        bg.fillStyle(COLORS.ink, 0.35);
        bg.fillRoundedRect(-w / 2, -h / 2 + 4, w, h, h / 2);
        bg.fillStyle(fillColor, 1);
        bg.fillRoundedRect(-w / 2, -h / 2, w, h, h / 2);
        bg.lineStyle(3, hover ? COLORS.goldBright : COLORS.ink, 1);
        bg.strokeRoundedRect(-w / 2, -h / 2, w, h, h / 2);
      };
      draw(false);
      const txt = this.scene.add.text(0, 0, label, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: `${fontSize}px`,
        color: textColor
      }).setOrigin(0.5);
      c.add([bg, txt]);
      c.setSize(w, h);
      c.setInteractive({ useHandCursor: true });
      c.on("pointerover", () => draw(true));
      c.on("pointerout", () => draw(false));
      c.on("pointerdown", () => {
        this.scene.tweens.add({
          targets: c,
          scaleX: c.scaleX * 0.93,
          scaleY: c.scaleY * 0.93,
          duration: 70,
          yoyo: true
        });
        onClick();
      });
      return c;
    }
    layout(w, h) {
      this.lastW = w;
      this.lastH = h;
      const compact = w < 900 || h < 450;
      const hudScale = compact ? Math.min(0.84, w / 960) : 1;
      const safeTop = compact ? 10 : 16;
      const safeLeft = compact ? 54 : 20;
      const safeRight = compact ? 14 : 20;
      const titleY = compact ? h * 0.24 : h * 0.23;
      this.titleText.setPosition(w / 2, titleY);
      this.titleText.setFontSize(compact ? "36px" : "56px");
      this.subtitleText.setPosition(w / 2, titleY + (compact ? 36 : 52));
      this.subtitleText.setFontSize(compact ? "15px" : "20px");
      this.titleBgBanner.clear();
      const bannerW = Math.min(w - 28, compact ? 520 : 710);
      const bannerH = compact ? 96 : 126;
      this.titleBgBanner.fillStyle(COLORS.crimsonDark, 0.92);
      this.titleBgBanner.fillRoundedRect(w / 2 - bannerW / 2, titleY - bannerH * 0.42, bannerW, bannerH, 24);
      this.titleBgBanner.lineStyle(4, COLORS.gold, 1);
      this.titleBgBanner.strokeRoundedRect(w / 2 - bannerW / 2, titleY - bannerH * 0.42, bannerW, bannerH, 24);
      this.playBtn.setPosition(w / 2, compact ? h * 0.78 : h * 0.79);
      this.playBtn.setScale(compact ? 0.88 : 1);
      this.titleHatBtn.setPosition(w / 2 + (compact ? 190 : 230), compact ? h * 0.78 : h * 0.79);
      this.titleHatBtn.setScale(compact ? 0.84 : 1);
      this.scorePill.setPosition(safeLeft, safeTop).setScale(hudScale);
      this.roundBanner.setPosition(w / 2, safeTop + 26 * hudScale).setScale(hudScale);
      this.muteBtn.setPosition(w - safeRight - 34 * hudScale, safeTop + 24 * hudScale).setScale(hudScale);
      this.hudHatBtn.setPosition(w - safeRight - 118 * hudScale, safeTop + 24 * hudScale).setScale(hudScale);
      this.ticketPill.setPosition(w - safeRight - 278 * hudScale, safeTop).setScale(hudScale);
      this.toastContainer.setPosition(w / 2, compact ? h * 0.25 : h * 0.22).setScale(compact ? 0.85 : 1);
      if (this.hatModal) {
        this.closeHatShop();
        this.openHatShop();
      }
      if (this.gameOverGroup) {
        this.gameOverGroup.setPosition(w / 2, h / 2).setScale(compact ? 0.84 : 1);
      }
    }
    showTitle() {
      this.closeAllModals();
      this.hideGameOver();
      this.titleGroup.setVisible(true);
      this.hudGroup.setVisible(false);
    }
    showPlaying() {
      this.closeAllModals();
      this.hideGameOver();
      this.titleGroup.setVisible(false);
      this.hudGroup.setVisible(true);
      this.muteText.setText(circusAudio.isMuted() ? "MUTE" : "SFX");
    }
    updateHud(score, lives, tickets, round, mode, timeLeft, timeLimit) {
      this.scoreText.setText(`SCORE ${score}`);
      this.livesText.setText("\u2605".repeat(Math.max(0, lives)) + "\u2606".repeat(Math.max(0, 3 - lives)));
      this.ticketText.setText(String(tickets));
      const label = mode === "equalize" ? `ROUND ${round} \u2022 MAKE EQUAL (=)` : `ROUND ${round} \u2022 COMPARE (< > =)`;
      this.roundBannerText.setText(label);
      const bw = 270;
      const bh = 52;
      this.roundBannerBg.clear();
      this.roundBannerBg.fillStyle(COLORS.ink, 0.85);
      this.roundBannerBg.fillRoundedRect(-bw / 2, -bh / 2, bw, bh, 16);
      this.roundBannerBg.lineStyle(3, mode === "equalize" ? COLORS.mint : COLORS.gold, 1);
      this.roundBannerBg.strokeRoundedRect(-bw / 2, -bh / 2, bw, bh, 16);
      const barW = 210;
      const barH = 10;
      const ratio = import_phaser2.default.Math.Clamp(timeLeft / Math.max(1, timeLimit), 0, 1);
      this.timerBarBg.clear();
      this.timerBarBg.fillStyle(2824208, 1);
      this.timerBarBg.fillRoundedRect(-barW / 2, 8, barW, barH, 5);
      this.timerBarFill.clear();
      const fillColor = ratio > 0.35 ? COLORS.mint : ratio > 0.18 ? COLORS.goldBright : COLORS.crimson;
      this.timerBarFill.fillStyle(fillColor, 1);
      this.timerBarFill.fillRoundedRect(-barW / 2, 8, Math.max(6, barW * ratio), barH, 5);
      this.timerLabel.setText(`${Math.ceil(timeLeft)}s`);
    }
    showToast(message, color = COLORS.crimson) {
      this.toastText.setText(message);
      const padX = 28;
      const w = Math.max(220, this.toastText.width + padX * 2);
      const h = 48;
      this.toastBg.clear();
      this.toastBg.fillStyle(color, 0.96);
      this.toastBg.fillRoundedRect(-w / 2, -h / 2, w, h, 24);
      this.toastBg.lineStyle(3, COLORS.goldBright, 1);
      this.toastBg.strokeRoundedRect(-w / 2, -h / 2, w, h, 24);
      this.scene.tweens.killTweensOf(this.toastContainer);
      this.toastContainer.setAlpha(0);
      this.scene.tweens.add({
        targets: this.toastContainer,
        alpha: 1,
        duration: 180,
        hold: 1550,
        yoyo: true
      });
    }
    openHatShop() {
      if (this.hatModal) return;
      this.closeDoveModal();
      this.hatShopOpen = true;
      this.cb.onModalStateChanged(true);
      const w = this.lastW;
      const h = this.lastH;
      const compact = w < 900 || h < 450;
      const panelW = Math.min(w - 32, 680);
      const panelH = Math.min(h - 32, 360);
      const modal = this.scene.add.container(w / 2, h / 2).setDepth(80);
      const dim = this.scene.add.rectangle(0, 0, w * 2, h * 2, 1707272, 0.65).setInteractive();
      const panel = this.scene.add.graphics();
      panel.fillStyle(COLORS.ivory, 1);
      panel.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 24);
      panel.lineStyle(5, COLORS.crimson, 1);
      panel.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 24);
      const save = getSaveData();
      const header = this.scene.add.text(-panelW / 2 + 24, -panelH / 2 + 26, "CIRCUS HAT BOUTIQUE", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "24px" : "30px",
        color: HEX.crimsonDark
      }).setOrigin(0, 0.5);
      const tCount = this.scene.add.text(panelW / 2 - 96, -panelH / 2 + 26, `Tickets: ${save.tickets}`, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "18px" : "22px",
        color: HEX.woodDark
      }).setOrigin(1, 0.5);
      const closeBtn = this.makePillButton("CLOSE", 78, 38, COLORS.crimson, HEX.ivory, 16, () => {
        circusAudio.playSfx("click");
        this.closeHatShop();
      });
      closeBtn.setPosition(panelW / 2 - 50, -panelH / 2 + 26);
      modal.add([dim, panel, header, tCount, closeBtn]);
      const cardCount = HATS.length;
      const gap = 10;
      const cardW = Math.floor((panelW - 44 - gap * (cardCount - 1)) / cardCount);
      const cardH = panelH - 102;
      const startX = -((cardW * cardCount + gap * (cardCount - 1)) / 2) + cardW / 2;
      HATS.forEach((hat, idx) => {
        const cx = startX + idx * (cardW + gap);
        const cy = 20;
        const unlocked = save.unlockedHats.includes(hat.id);
        const equipped = save.equippedHat === hat.id;
        const card = this.scene.add.container(cx, cy);
        const cg = this.scene.add.graphics();
        cg.fillStyle(equipped ? COLORS.goldBright : COLORS.cream, 1);
        cg.fillRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);
        cg.lineStyle(3, equipped ? COLORS.crimson : COLORS.woodDark, 1);
        cg.strokeRoundedRect(-cardW / 2, -cardH / 2, cardW, cardH, 16);
        card.add(cg);
        if (hat.frame >= 0) {
          const icon = this.scene.add.image(0, -cardH * 0.16, "circus_hats", hat.frame).setScale(compact ? 0.15 : 0.19);
          card.add(icon);
        } else {
          const bearIcon = this.scene.add.image(0, -cardH * 0.16, "circus_bear").setScale(compact ? 0.12 : 0.15);
          card.add(bearIcon);
        }
        const nameTxt = this.scene.add.text(0, cardH * 0.14, hat.name, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: compact ? "14px" : "16px",
          color: HEX.ink,
          align: "center",
          wordWrap: { width: cardW - 10 }
        }).setOrigin(0.5);
        card.add(nameTxt);
        const actionLabel = equipped ? "WORN" : unlocked ? "WEAR" : `${hat.cost} TIX`;
        const actionColor = equipped ? COLORS.mint : unlocked ? COLORS.gold : save.tickets >= hat.cost ? COLORS.crimson : 10392969;
        const actionTextColor = equipped || unlocked ? HEX.ink : HEX.ivory;
        const btn = this.makePillButton(actionLabel, Math.max(76, cardW - 18), 36, actionColor, actionTextColor, 14, () => {
          const cur = getSaveData();
          if (cur.unlockedHats.includes(hat.id)) {
            circusAudio.playSfx("click");
            persistSaveData({ equippedHat: hat.id });
            this.cb.onHatChanged(hat.id);
            this.closeHatShop();
            this.openHatShop();
          } else if (cur.tickets >= hat.cost) {
            circusAudio.playSfx("fanfare", 0.7);
            const nextUnlocked = [...cur.unlockedHats, hat.id];
            persistSaveData({
              tickets: cur.tickets - hat.cost,
              unlockedHats: nextUnlocked,
              equippedHat: hat.id
            });
            this.cb.onHatChanged(hat.id);
            this.ticketText.setText(String(getSaveData().tickets));
            this.closeHatShop();
            this.openHatShop();
          } else {
            circusAudio.playSfx("boing", 0.6);
            this.showToast(`Need ${hat.cost - cur.tickets} more tickets!`, COLORS.crimsonDark);
          }
        });
        btn.setPosition(0, cardH * 0.36);
        card.add(btn);
        modal.add(card);
      });
      this.hatModal = modal;
    }
    closeHatShop() {
      if (this.hatModal) {
        this.hatModal.destroy();
        this.hatModal = null;
      }
      this.hatShopOpen = false;
      this.cb.onModalStateChanged(this.doveModalOpen);
    }
    openDoveModal(question) {
      if (this.doveModal) return;
      this.closeHatShop();
      this.doveModalOpen = true;
      this.cb.onModalStateChanged(true);
      const w = this.lastW;
      const h = this.lastH;
      const compact = w < 900 || h < 450;
      const panelW = Math.min(w - 40, 480);
      const panelH = Math.min(h - 40, 300);
      const modal = this.scene.add.container(w / 2, h / 2).setDepth(85);
      const dim = this.scene.add.rectangle(0, 0, w * 2, h * 2, 1707272, 0.65).setInteractive();
      const panel = this.scene.add.graphics();
      panel.fillStyle(COLORS.ivory, 1);
      panel.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 24);
      panel.lineStyle(5, COLORS.gold, 1);
      panel.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 24);
      const doveIcon = this.scene.add.image(-panelW / 2 + 54, -panelH / 2 + 44, "circus_dove").setScale(0.18);
      const title = this.scene.add.text(14, -panelH / 2 + 38, `MYSTERY BONUS (+${question.reward} TIX!)`, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "20px" : "24px",
        color: HEX.crimson
      }).setOrigin(0.5);
      const promptTxt = this.scene.add.text(0, -14, `${question.left}   ?   ${question.right}`, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: compact ? "48px" : "62px",
        color: HEX.ink
      }).setOrigin(0.5);
      const subTxt = this.scene.add.text(0, 36, "Pick the true comparison symbol!", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "16px",
        color: HEX.woodDark
      }).setOrigin(0.5);
      modal.add([dim, panel, doveIcon, title, promptTxt, subTxt]);
      const symbols = ["<", "=", ">"];
      symbols.forEach((sym, i) => {
        const bx = (i - 1) * 116;
        const btn = this.makePillButton(sym, 86, 56, COLORS.goldBright, HEX.ink, 34, () => {
          const isCorrect = sym === question.answer;
          this.closeDoveModal();
          this.cb.onDoveAnswered(isCorrect, question.reward);
        });
        btn.setPosition(bx, panelH / 2 - 48);
        modal.add(btn);
      });
      this.doveModal = modal;
    }
    closeDoveModal() {
      if (this.doveModal) {
        this.doveModal.destroy();
        this.doveModal = null;
      }
      this.doveModalOpen = false;
      this.cb.onModalStateChanged(this.hatShopOpen);
    }
    showGameOver(score, highScore, ticketsEarned) {
      this.closeAllModals();
      this.hideGameOver();
      this.hudGroup.setVisible(false);
      const w = this.lastW;
      const h = this.lastH;
      const compact = w < 900 || h < 450;
      const panelW = 460;
      const panelH = 310;
      const g = this.scene.add.container(w / 2, h / 2).setDepth(75).setScale(compact ? 0.84 : 1);
      const dim = this.scene.add.rectangle(0, 0, w * 2.5, h * 2.5, 1707272, 0.6).setInteractive();
      const card = this.scene.add.graphics();
      card.fillStyle(COLORS.ivory, 1);
      card.fillRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 26);
      card.lineStyle(5, COLORS.crimson, 1);
      card.strokeRoundedRect(-panelW / 2, -panelH / 2, panelW, panelH, 26);
      const heading = this.scene.add.text(0, -104, "WHAT A CIRCUS SHOW!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "34px",
        color: HEX.crimson
      }).setOrigin(0.5);
      const stats = this.scene.add.text(
        0,
        -22,
        `Score: ${score}
Best Score: ${highScore}
Tickets Won: +${ticketsEarned}`,
        {
          fontFamily: "VarelaRound, sans-serif",
          fontSize: "21px",
          color: HEX.ink,
          align: "center",
          lineSpacing: 8
        }
      ).setOrigin(0.5);
      const replayBtn = this.makePillButton("PLAY AGAIN", 190, 56, COLORS.crimson, HEX.ivory, 24, () => {
        circusAudio.playSfx("click");
        this.cb.onRestartGame();
      });
      replayBtn.setPosition(-96, 94);
      const shopBtn = this.makePillButton("HAT SHOP", 156, 56, COLORS.gold, HEX.ink, 22, () => {
        circusAudio.playSfx("click");
        this.openHatShop();
      });
      shopBtn.setPosition(98, 94);
      g.add([dim, card, heading, stats, replayBtn, shopBtn]);
      this.gameOverGroup = g;
    }
    hideGameOver() {
      if (this.gameOverGroup) {
        this.gameOverGroup.destroy();
        this.gameOverGroup = null;
      }
    }
    closeAllModals() {
      this.closeHatShop();
      this.closeDoveModal();
    }
  };

  // src/systems/SeesawRig.ts
  var import_phaser3 = __toESM(require_phaser_global_shim());
  var SeesawRig = class {
    scene;
    pivotX = 640;
    pivotY = 430;
    unitScale = 1;
    leftCount = 0;
    rightCount = 0;
    angle = 0;
    // radians, positive tilts right side down
    angularVel = 0;
    locked = false;
    lockedSymbol = null;
    celebrating = false;
    tumbling = false;
    fulcrum;
    beamContainer;
    beamSprite;
    keyholeGlow;
    lockedBadgeContainer;
    lockedBadgeBg;
    lockedBadgeText;
    leftCountBadge;
    leftCountText;
    rightCountBadge;
    rightCountText;
    leftPlusBtn;
    leftMinusBtn;
    rightPlusBtn;
    rightMinusBtn;
    adjustControlsVisible = false;
    bears = [];
    equippedHat = HATS[1];
    onAdjustCallback = null;
    constructor(scene) {
      this.scene = scene;
      this.fulcrum = scene.add.image(0, 0, "seesaw_fulcrum").setOrigin(0.5, 0.14).setDepth(12);
      this.beamContainer = scene.add.container(0, 0).setDepth(16);
      this.beamSprite = scene.add.image(0, 0, "seesaw_beam").setOrigin(0.5, 0.5);
      this.keyholeGlow = scene.add.image(0, 0, "soft_glow").setAlpha(0).setDepth(17);
      this.beamContainer.add([this.beamSprite, this.keyholeGlow]);
      this.lockedBadgeContainer = scene.add.container(0, 0).setDepth(26).setVisible(false);
      this.lockedBadgeBg = scene.add.graphics();
      this.lockedBadgeText = scene.add.text(0, -1, "=", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "42px",
        color: HEX.ink
      }).setOrigin(0.5);
      this.lockedBadgeContainer.add([this.lockedBadgeBg, this.lockedBadgeText]);
      const leftBadge = this.createCountBadge(COLORS.crimson);
      this.leftCountBadge = leftBadge.container;
      this.leftCountText = leftBadge.text;
      const rightBadge = this.createCountBadge(COLORS.mintDark);
      this.rightCountBadge = rightBadge.container;
      this.rightCountText = rightBadge.text;
      this.leftPlusBtn = this.createAdjustButton("+", COLORS.mint, () => this.onAdjustCallback?.("left", 1));
      this.leftMinusBtn = this.createAdjustButton("\u2212", COLORS.rose, () => this.onAdjustCallback?.("left", -1));
      this.rightPlusBtn = this.createAdjustButton("+", COLORS.mint, () => this.onAdjustCallback?.("right", 1));
      this.rightMinusBtn = this.createAdjustButton("\u2212", COLORS.rose, () => this.onAdjustCallback?.("right", -1));
    }
    setOnAdjust(cb) {
      this.onAdjustCallback = cb;
    }
    setAdjustControlsVisible(visible) {
      this.adjustControlsVisible = visible;
      this.leftPlusBtn.setVisible(visible);
      this.leftMinusBtn.setVisible(visible);
      this.rightPlusBtn.setVisible(visible);
      this.rightMinusBtn.setVisible(visible);
    }
    setCountBadgesVisible(visible) {
      this.leftCountBadge.setVisible(visible);
      this.rightCountBadge.setVisible(visible);
    }
    createCountBadge(accentColor) {
      const container = this.scene.add.container(0, 0).setDepth(24);
      const g = this.scene.add.graphics();
      g.fillStyle(COLORS.ink, 0.25);
      g.fillCircle(0, 4, 30);
      g.fillStyle(COLORS.ivory, 1);
      g.fillCircle(0, 0, 28);
      g.lineStyle(4, accentColor, 1);
      g.strokeCircle(0, 0, 28);
      const text = this.scene.add.text(0, 1, "0", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "30px",
        color: HEX.ink
      }).setOrigin(0.5);
      container.add([g, text]);
      return { container, text };
    }
    createAdjustButton(label, fillColor, onClick) {
      const container = this.scene.add.container(0, 0).setDepth(28);
      const bg = this.scene.add.graphics();
      const draw = (pressed) => {
        bg.clear();
        bg.fillStyle(COLORS.ink, 0.35);
        bg.fillRoundedRect(-24, pressed ? -20 : -18, 48, 46, 13);
        bg.fillStyle(fillColor, 1);
        bg.fillRoundedRect(-24, pressed ? -21 : -24, 48, 46, 13);
        bg.lineStyle(3, COLORS.ink, 1);
        bg.strokeRoundedRect(-24, pressed ? -21 : -24, 48, 46, 13);
      };
      draw(false);
      const txt = this.scene.add.text(0, -2, label, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "30px",
        color: HEX.ink
      }).setOrigin(0.5);
      container.add([bg, txt]);
      container.setSize(52, 52);
      container.setInteractive({ useHandCursor: true });
      container.on("pointerdown", () => {
        draw(true);
        this.scene.tweens.add({
          targets: container,
          scaleX: this.unitScale * 0.92,
          scaleY: this.unitScale * 0.92,
          duration: 70,
          yoyo: true,
          onComplete: () => draw(false)
        });
        onClick();
      });
      container.on("pointerout", () => draw(false));
      return container;
    }
    layout(pivotX, pivotY, unitScale) {
      this.pivotX = pivotX;
      this.pivotY = pivotY;
      this.unitScale = unitScale;
      this.fulcrum.setPosition(pivotX, pivotY + 6 * unitScale);
      this.fulcrum.setScale(0.52 * unitScale);
      this.beamContainer.setPosition(pivotX, pivotY);
      this.beamSprite.setScale(0.68 * unitScale, 0.56 * unitScale);
      this.keyholeGlow.setScale(1.6 * unitScale);
      this.lockedBadgeContainer.setPosition(pivotX, pivotY);
      this.lockedBadgeContainer.setScale(unitScale);
      this.leftCountBadge.setScale(unitScale);
      this.rightCountBadge.setScale(unitScale);
      this.leftPlusBtn.setScale(unitScale);
      this.leftMinusBtn.setScale(unitScale);
      this.rightPlusBtn.setScale(unitScale);
      this.rightMinusBtn.setScale(unitScale);
      this.recomputeBearSlots();
      this.syncOverlayPositions();
    }
    setEquippedHat(hatId) {
      const found = HATS.find((h) => h.id === hatId) ?? HATS[1];
      this.equippedHat = found;
      for (const b of this.bears) {
        this.applyHatToBear(b);
      }
    }
    applyHatToBear(b) {
      if (this.equippedHat.frame < 0) {
        b.hatSprite.setVisible(false);
      } else {
        b.hatSprite.setVisible(true);
        b.hatSprite.setFrame(this.equippedHat.frame);
        b.hatSprite.setScale(this.equippedHat.scaleBear * this.unitScale);
        b.hatSprite.setPosition(0, this.equippedHat.offsetYBear * this.unitScale);
      }
    }
    setCounts(left, right, animateEntrance = true) {
      this.clearBears();
      this.leftCount = import_phaser3.default.Math.Clamp(left, 0, 10);
      this.rightCount = import_phaser3.default.Math.Clamp(right, 0, 10);
      this.locked = false;
      this.lockedSymbol = null;
      this.celebrating = false;
      this.tumbling = false;
      this.lockedBadgeContainer.setVisible(false);
      this.keyholeGlow.setAlpha(0);
      for (let i = 0; i < this.leftCount; i++) {
        this.spawnBear("left", i, animateEntrance ? i * 0.06 : 0);
      }
      for (let i = 0; i < this.rightCount; i++) {
        this.spawnBear("right", i, animateEntrance ? i * 0.06 : 0);
      }
      this.recomputeBearSlots();
      this.updateCountText();
      const diff = this.rightCount - this.leftCount;
      this.angularVel += diff * 0.12;
    }
    adjustSide(side, delta) {
      if (this.locked || this.celebrating || this.tumbling) return false;
      if (side === "left") {
        const next = this.leftCount + delta;
        if (next < 1 || next > 10) return false;
        if (delta > 0) {
          this.leftCount = next;
          this.spawnBear("left", this.leftCount - 1, 0);
          this.angularVel -= 0.42;
          circusAudio.playSfx("bear_hop", 0.75);
        } else {
          this.removeLastBear("left");
          this.leftCount = next;
          this.angularVel += 0.3;
          circusAudio.playSfx("bear_remove", 0.7);
        }
      } else {
        const next = this.rightCount + delta;
        if (next < 1 || next > 10) return false;
        if (delta > 0) {
          this.rightCount = next;
          this.spawnBear("right", this.rightCount - 1, 0);
          this.angularVel += 0.42;
          circusAudio.playSfx("bear_hop", 0.75);
        } else {
          this.removeLastBear("right");
          this.rightCount = next;
          this.angularVel -= 0.3;
          circusAudio.playSfx("bear_remove", 0.7);
        }
      }
      this.recomputeBearSlots();
      this.updateCountText();
      return true;
    }
    spawnBear(side, slotIndex, delaySec) {
      const container = this.scene.add.container(0, 0).setDepth(20);
      const sprite = this.scene.add.sprite(0, 0, "circus_bear").setOrigin(0.5, 0.92);
      sprite.setScale(0.165 * this.unitScale);
      const hatSprite = this.scene.add.image(0, 0, "circus_hats", Math.max(0, this.equippedHat.frame)).setOrigin(0.5, 0.94);
      container.add([sprite, hatSprite]);
      const actor = {
        container,
        sprite,
        hatSprite,
        side,
        slotIndex,
        baseLocalX: 0,
        baseLocalY: 0,
        hopProgress: -delaySec,
        bouncePhase: Math.random() * Math.PI * 2,
        tumbling: false,
        vx: 0,
        vy: 0,
        vr: 0,
        worldX: this.pivotX,
        worldY: this.pivotY,
        pyramidX: 0,
        pyramidY: 0
      };
      this.applyHatToBear(actor);
      this.bears.push(actor);
      this.beamContainer.add(container);
    }
    removeLastBear(side) {
      for (let i = this.bears.length - 1; i >= 0; i--) {
        if (this.bears[i].side === side) {
          this.bears[i].container.destroy();
          this.bears.splice(i, 1);
          return;
        }
      }
    }
    clearBears() {
      for (const b of this.bears) {
        b.container.destroy();
      }
      this.bears = [];
    }
    recomputeBearSlots() {
      const leftBears = this.bears.filter((b) => b.side === "left");
      const rightBears = this.bears.filter((b) => b.side === "right");
      const assignGroup = (group, dir) => {
        const count = group.length;
        const centerDist = 165 * this.unitScale;
        const bearW = 43 * this.unitScale;
        const rowH = 58 * this.unitScale;
        const beamTopY = -43 * this.unitScale;
        const bottomRowMax = Math.min(5, count);
        const topRowCount = Math.max(0, count - bottomRowMax);
        for (let i = 0; i < count; i++) {
          const b = group[i];
          b.slotIndex = i;
          b.sprite.setScale(0.165 * this.unitScale);
          this.applyHatToBear(b);
          if (i < bottomRowMax) {
            const offset = (i - (bottomRowMax - 1) / 2) * bearW;
            b.baseLocalX = dir * centerDist + offset;
            b.baseLocalY = beamTopY;
          } else {
            const topIdx = i - bottomRowMax;
            const offset = (topIdx - (topRowCount - 1) / 2) * bearW;
            b.baseLocalX = dir * centerDist + offset;
            b.baseLocalY = beamTopY - rowH;
          }
          const pyramidRows = [4, 3, 2, 1];
          let rem = i;
          let pRow = 0;
          while (pRow < pyramidRows.length - 1 && rem >= pyramidRows[pRow]) {
            rem -= pyramidRows[pRow];
            pRow++;
          }
          const rowLen = Math.min(pyramidRows[pRow], Math.max(1, count - pyramidRows.slice(0, pRow).reduce((a, c) => a + c, 0)));
          const pOffset = (rem - (rowLen - 1) / 2) * (38 * this.unitScale);
          b.pyramidX = dir * centerDist + pOffset;
          b.pyramidY = beamTopY - pRow * (48 * this.unitScale);
        }
      };
      assignGroup(leftBears, -1);
      assignGroup(rightBears, 1);
    }
    updateCountText() {
      this.leftCountText.setText(String(this.leftCount));
      this.rightCountText.setText(String(this.rightCount));
    }
    setKeyholeHighlight(active) {
      this.keyholeGlow.setAlpha(active ? 0.95 : 0);
    }
    getFulcrumPoint() {
      return { x: this.pivotX, y: this.pivotY };
    }
    bumpFromBall(impactX, strength = 0.55) {
      if (this.locked || this.celebrating || this.tumbling) return;
      const sideDir = impactX < this.pivotX ? -1 : 1;
      this.angularVel -= sideDir * strength;
      circusAudio.playSfx("creak", 0.45);
    }
    lockSuccess(symbol) {
      this.locked = true;
      this.lockedSymbol = symbol;
      this.celebrating = true;
      this.angularVel = 0;
      this.keyholeGlow.setAlpha(0.85);
      this.lockedBadgeBg.clear();
      this.lockedBadgeBg.fillStyle(COLORS.ink, 0.35);
      this.lockedBadgeBg.fillRoundedRect(-30, -26, 60, 60, 14);
      this.lockedBadgeBg.fillStyle(COLORS.goldBright, 1);
      this.lockedBadgeBg.fillRoundedRect(-30, -30, 60, 60, 14);
      this.lockedBadgeBg.lineStyle(4, COLORS.ink, 1);
      this.lockedBadgeBg.strokeRoundedRect(-30, -30, 60, 60, 14);
      this.lockedBadgeText.setText(symbol);
      this.lockedBadgeContainer.setVisible(true).setScale(this.unitScale * 0.4);
      this.scene.tweens.add({
        targets: this.lockedBadgeContainer,
        scaleX: this.unitScale * 1.12,
        scaleY: this.unitScale * 1.12,
        duration: 240,
        ease: "Back.easeOut",
        onComplete: () => {
          this.scene.tweens.add({
            targets: this.lockedBadgeContainer,
            scaleX: this.unitScale,
            scaleY: this.unitScale,
            duration: 140
          });
        }
      });
      for (const b of this.bears) {
        b.sprite.play("bear_cheer", true);
      }
    }
    triggerWrongSpill(chosenSymbol) {
      this.tumbling = true;
      this.locked = false;
      let tipDir = this.rightCount >= this.leftCount ? 1 : -1;
      if (this.rightCount === this.leftCount) {
        tipDir = chosenSymbol === "<" ? 1 : -1;
      }
      this.angularVel = tipDir * 4.5;
      const cos = Math.cos(this.angle);
      const sin = Math.sin(this.angle);
      for (const b of this.bears) {
        const wx = this.pivotX + b.container.x * cos - b.container.y * sin;
        const wy = this.pivotY + b.container.x * sin + b.container.y * cos;
        this.beamContainer.remove(b.container);
        this.scene.add.existing(b.container);
        b.container.setPosition(wx, wy).setDepth(25);
        b.tumbling = true;
        b.worldX = wx;
        b.worldY = wy;
        b.vx = (tipDir * (140 + Math.random() * 140) + (Math.random() - 0.5) * 90) * this.unitScale;
        b.vy = -(160 + Math.random() * 150) * this.unitScale;
        b.vr = (Math.random() < 0.5 ? -1 : 1) * (4 + Math.random() * 5);
      }
    }
    update(dt, elapsed, floorY) {
      const safeDt = Math.min(dt, 0.05);
      if (!this.locked) {
        const diff = this.rightCount - this.leftCount;
        const maxAngle = this.tumbling ? import_phaser3.default.Math.DegToRad(36) : import_phaser3.default.Math.DegToRad(21);
        const targetAngle = this.tumbling ? (this.angularVel >= 0 ? 1 : -1) * import_phaser3.default.Math.DegToRad(34) : import_phaser3.default.Math.Clamp(diff * import_phaser3.default.Math.DegToRad(4.4), -maxAngle, maxAngle);
        const stiffness = this.tumbling ? 18 : 26;
        const damping = this.tumbling ? 2.5 : 4.2;
        const accel = (targetAngle - this.angle) * stiffness;
        this.angularVel += accel * safeDt;
        this.angularVel *= Math.exp(-damping * safeDt);
        this.angle = import_phaser3.default.Math.Clamp(this.angle + this.angularVel * safeDt, -import_phaser3.default.Math.DegToRad(38), import_phaser3.default.Math.DegToRad(38));
      }
      this.beamContainer.setRotation(this.angle);
      const gravity = 820 * this.unitScale;
      for (const b of this.bears) {
        if (b.tumbling) {
          b.vy += gravity * safeDt;
          b.worldX += b.vx * safeDt;
          b.worldY += b.vy * safeDt;
          if (b.worldY > floorY) {
            b.worldY = floorY;
            b.vy = -Math.abs(b.vy) * 0.45;
            b.vx *= 0.72;
            b.vr *= 0.6;
          }
          b.container.setPosition(b.worldX, b.worldY);
          b.container.rotation += b.vr * safeDt;
        } else if (this.celebrating) {
          const lerpRate = 1 - Math.exp(-9 * safeDt);
          const hopBob = Math.abs(Math.sin(elapsed * 7 + b.slotIndex * 0.35)) * 10 * this.unitScale;
          b.container.x = import_phaser3.default.Math.Linear(b.container.x, b.pyramidX, lerpRate);
          b.container.y = import_phaser3.default.Math.Linear(b.container.y, b.pyramidY - hopBob, lerpRate);
          b.container.rotation = -this.angle;
        } else {
          b.hopProgress = Math.min(1, b.hopProgress + safeDt * 3.8);
          const t = Math.max(0, b.hopProgress);
          const hopArc = t < 1 ? Math.sin(t * Math.PI) * 34 * this.unitScale : 0;
          const idleBob = Math.sin(elapsed * 3.6 + b.bouncePhase) * 2.2 * this.unitScale;
          b.container.x = b.baseLocalX;
          b.container.y = b.baseLocalY - hopArc + idleBob;
          b.container.rotation = -this.angle * 0.65;
        }
      }
      this.syncOverlayPositions();
    }
    syncOverlayPositions() {
      const cos = Math.cos(this.angle);
      const sin = Math.sin(this.angle);
      const armDist = 175 * this.unitScale;
      const badgeDrop = 52 * this.unitScale;
      const lx = this.pivotX - armDist * cos;
      const ly = this.pivotY - armDist * sin + badgeDrop;
      const rx = this.pivotX + armDist * cos;
      const ry = this.pivotY + armDist * sin + badgeDrop;
      this.leftCountBadge.setPosition(lx, ly);
      this.rightCountBadge.setPosition(rx, ry);
      if (this.adjustControlsVisible) {
        const btnSpread = 54 * this.unitScale;
        this.leftMinusBtn.setPosition(lx - btnSpread, ly);
        this.leftPlusBtn.setPosition(lx + btnSpread, ly);
        this.rightMinusBtn.setPosition(rx - btnSpread, ry);
        this.rightPlusBtn.setPosition(rx + btnSpread, ry);
      }
    }
  };

  // src/scenes/CircusScene.ts
  var CircusScene = class extends import_phaser4.default.Scene {
    bg;
    pennants;
    ringmasterGroup;
    ringmasterSprite;
    ringmasterHat;
    seesaw;
    overlays;
    // Wedge tray (<, =, >)
    trayGroup;
    trayBg;
    trayHintText;
    wedges = [];
    // Dynamic circus stage extras
    clownBalls = [];
    ballTimer = 5.5;
    doveSprite = null;
    doveDir = 1;
    doveTimer = 11;
    // Game state
    screenMode = "title";
    score = 0;
    lives = 3;
    streak = 0;
    ticketsEarnedThisRun = 0;
    currentRound = generateRound(1);
    timeLeft = 18;
    elapsed = 0;
    roundResolving = false;
    pausedForModal = false;
    manualPaused = false;
    pendingNextRoundTimer = null;
    floorY = 620;
    unitScale = 1;
    unsubscribeAutoSave = null;
    constructor() {
      super({ key: "CircusScene" });
    }
    init() {
      this.screenMode = "title";
      this.score = 0;
      this.lives = 3;
      this.streak = 0;
      this.ticketsEarnedThisRun = 0;
      this.roundResolving = false;
      this.pausedForModal = false;
      this.manualPaused = false;
      this.clownBalls = [];
      this.doveSprite = null;
      this.wedges = [];
      this.elapsed = 0;
      this.ballTimer = 5.5;
      this.doveTimer = 10;
    }
    create() {
      this.bg = this.add.image(0, 0, "circus_tent").setOrigin(0.5, 0.5).setDepth(0);
      this.pennants = this.add.tileSprite(0, 0, 2048, 360, "pennant_banners").setOrigin(0.5, 0).setDepth(6);
      this.ringmasterGroup = this.add.container(0, 0).setDepth(18);
      this.ringmasterSprite = this.add.sprite(0, 0, "ringmaster").setOrigin(0.5, 0.92);
      this.ringmasterHat = this.add.image(0, 0, "circus_hats", 0).setOrigin(0.5, 0.78);
      this.ringmasterGroup.add([this.ringmasterSprite, this.ringmasterHat]);
      this.seesaw = new SeesawRig(this);
      this.seesaw.setOnAdjust((side, delta) => this.handleAdjustBears(side, delta));
      this.createWedgeTray();
      this.overlays = new CircusOverlays(this, {
        onStartGame: () => this.startGame(),
        onRestartGame: () => this.startGame(),
        onHatChanged: (hatId) => this.applyEquippedHat(hatId),
        onToggleMute: () => circusAudio.toggleMute(),
        onDoveAnswered: (correct, reward) => this.handleDoveResult(correct, reward),
        onModalStateChanged: (isOpen) => {
          this.pausedForModal = isOpen;
        }
      });
      this.applyEquippedHat(getSaveData().equippedHat);
      this.seesaw.setCounts(3, 2, false);
      this.seesaw.setCountBadgesVisible(false);
      this.seesaw.setAdjustControlsVisible(false);
      this.trayGroup.setVisible(false);
      this.overlays.showTitle();
      this.setupKeyboard();
      this.handleResize(this.scale.gameSize);
      this.scale.on("resize", this.handleResize, this);
      this.unsubscribeAutoSave = bindAutoSave();
      this.registerWindowHandle();
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResize, this);
        this.unsubscribeAutoSave?.();
        this.unsubscribeAutoSave = null;
        this.pendingNextRoundTimer?.remove();
      });
    }
    createWedgeTray() {
      this.trayGroup = this.add.container(0, 0).setDepth(38);
      this.trayBg = this.add.graphics();
      const isCoarse = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
      const hintCopy = isCoarse ? "Tap or drag  <  =  >  onto the fulcrum \u2022 Use + / \u2212 to balance bears!" : "Click or drag  <  =  >  into the fulcrum (or press \u2190 \u2193 \u2192) \u2022 Use + / \u2212 to adjust bears";
      this.trayHintText = this.add.text(0, 48, hintCopy, {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "14px",
        color: HEX.cream,
        stroke: HEX.ink,
        strokeThickness: 3
      }).setOrigin(0.5);
      this.trayGroup.add([this.trayBg, this.trayHintText]);
      const symbols = ["<", "=", ">"];
      const colors = [COLORS.goldBright, COLORS.mint, COLORS.goldBright];
      symbols.forEach((sym, i) => {
        const homeX = (i - 1) * 102;
        const homeY = -2;
        const c = this.add.container(homeX, homeY).setDepth(42);
        const bg = this.add.graphics();
        const drawWedge = (highlight) => {
          bg.clear();
          bg.fillStyle(COLORS.ink, 0.38);
          bg.fillRoundedRect(-36, -30, 72, 68, 16);
          bg.fillStyle(colors[i], 1);
          bg.fillRoundedRect(-36, -34, 72, 68, 16);
          bg.lineStyle(4, highlight ? COLORS.crimson : COLORS.ink, 1);
          bg.strokeRoundedRect(-36, -34, 72, 68, 16);
        };
        drawWedge(false);
        const txt = this.add.text(0, -1, sym, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: "42px",
          color: HEX.ink
        }).setOrigin(0.5);
        c.add([bg, txt]);
        c.setSize(76, 72);
        c.setInteractive({ useHandCursor: true, draggable: true });
        const wb = { symbol: sym, container: c, homeX, homeY, dragging: false };
        this.wedges.push(wb);
        this.trayGroup.add(c);
        let downX = 0;
        let downY = 0;
        c.on("pointerover", () => drawWedge(true));
        c.on("pointerout", () => {
          if (!wb.dragging) drawWedge(false);
        });
        c.on("pointerdown", (pointer) => {
          circusAudio.unlockAndStartBgm();
          downX = pointer.x;
          downY = pointer.y;
        });
        c.on("dragstart", () => {
          if (this.screenMode !== "playing" || this.roundResolving || this.pausedForModal) return;
          wb.dragging = true;
          c.setDepth(48);
          drawWedge(true);
        });
        c.on("drag", (_pointer, dragX, dragY) => {
          if (!wb.dragging) return;
          c.setPosition(dragX, dragY);
          const worldPos = this.trayGroup.getWorldTransformMatrix().transformPoint(dragX, dragY);
          const fulcrum = this.seesaw.getFulcrumPoint();
          const dist = import_phaser4.default.Math.Distance.Between(worldPos.x, worldPos.y, fulcrum.x, fulcrum.y);
          this.seesaw.setKeyholeHighlight(dist < 115 * this.unitScale);
        });
        c.on("dragend", (pointer) => {
          const moved = import_phaser4.default.Math.Distance.Between(downX, downY, pointer.x, pointer.y);
          const worldPos = this.trayGroup.getWorldTransformMatrix().transformPoint(c.x, c.y);
          const fulcrum = this.seesaw.getFulcrumPoint();
          const dist = import_phaser4.default.Math.Distance.Between(worldPos.x, worldPos.y, fulcrum.x, fulcrum.y);
          wb.dragging = false;
          drawWedge(false);
          this.seesaw.setKeyholeHighlight(false);
          if (this.screenMode === "playing" && !this.roundResolving && !this.pausedForModal) {
            if (dist < 130 * this.unitScale || moved < 18) {
              this.submitWedge(sym);
            }
          }
          this.tweens.add({
            targets: c,
            x: wb.homeX,
            y: wb.homeY,
            duration: 180,
            ease: "Back.easeOut"
          });
        });
        c.on("pointerup", (pointer) => {
          const moved = import_phaser4.default.Math.Distance.Between(downX, downY, pointer.x, pointer.y);
          if (moved < 10 && !wb.dragging && this.screenMode === "playing" && !this.roundResolving && !this.pausedForModal) {
            this.submitWedge(sym);
          }
        });
      });
    }
    setupKeyboard() {
      this.input.keyboard?.on("keydown", (ev) => {
        if (this.screenMode === "title" && (ev.code === "Space" || ev.code === "Enter")) {
          circusAudio.unlockAndStartBgm();
          this.startGame();
          return;
        }
        if (this.screenMode !== "playing" || this.roundResolving || this.pausedForModal) return;
        if (ev.code === "ArrowLeft" || ev.key === "<" || ev.key === ",") {
          this.submitWedge("<");
        } else if (ev.code === "ArrowDown" || ev.key === "=" || ev.code === "Space") {
          this.submitWedge("=");
        } else if (ev.code === "ArrowRight" || ev.key === ">" || ev.key === ".") {
          this.submitWedge(">");
        } else if (ev.key === "q" || ev.key === "Q") {
          this.handleAdjustBears("left", -1);
        } else if (ev.key === "w" || ev.key === "W") {
          this.handleAdjustBears("left", 1);
        } else if (ev.key === "o" || ev.key === "O") {
          this.handleAdjustBears("right", -1);
        } else if (ev.key === "p" || ev.key === "P") {
          this.handleAdjustBears("right", 1);
        }
      });
    }
    applyEquippedHat(hatId) {
      const hat = HATS.find((h) => h.id === hatId) ?? HATS[1];
      this.seesaw.setEquippedHat(hat.id);
      if (hat.frame < 0) {
        this.ringmasterHat.setVisible(false);
      } else {
        this.ringmasterHat.setVisible(true);
        this.ringmasterHat.setFrame(hat.frame);
        this.ringmasterHat.setScale(hat.scaleRingmaster * this.unitScale);
        this.ringmasterHat.setPosition(-2 * this.unitScale, hat.offsetYRingmaster * this.unitScale);
      }
    }
    handleResize(gameSize) {
      const w = Math.max(320, gameSize.width);
      const h = Math.max(280, gameSize.height);
      const compact = w < 900 || h < 450;
      const bgScale = Math.max(w / 2048, h / 1024);
      this.bg.setPosition(w / 2, h / 2).setScale(bgScale);
      const pennantScale = compact ? 0.32 : 0.42;
      this.pennants.setPosition(w / 2, -6).setSize(w / pennantScale + 64, 560).setScale(pennantScale);
      this.unitScale = import_phaser4.default.Math.Clamp(Math.min(w / 1120, h / 660), 0.56, 1.15);
      this.floorY = h * 0.84;
      const pivotX = w * 0.53;
      const pivotY = compact ? h * 0.51 : h * 0.54;
      this.seesaw.layout(pivotX, pivotY, this.unitScale);
      const rmX = Math.max(66 * this.unitScale, pivotX - 335 * this.unitScale);
      const rmY = compact ? h * 0.78 : h * 0.81;
      this.ringmasterGroup.setPosition(rmX, rmY);
      this.ringmasterSprite.setScale(0.38 * this.unitScale);
      this.applyEquippedHat(getSaveData().equippedHat);
      const trayY = h - (compact ? 64 : 78);
      this.trayGroup.setPosition(w * 0.53, trayY).setScale(compact ? 0.76 : 0.95);
      this.trayBg.clear();
      this.trayBg.fillStyle(COLORS.woodDark, 0.92);
      this.trayBg.fillRoundedRect(-170, -46, 340, 86, 22);
      this.trayBg.lineStyle(4, COLORS.gold, 1);
      this.trayBg.strokeRoundedRect(-170, -46, 340, 86, 22);
      this.overlays.layout(w, h);
    }
    startGame() {
      this.pendingNextRoundTimer?.remove();
      this.screenMode = "playing";
      this.score = 0;
      this.lives = 3;
      this.streak = 0;
      this.ticketsEarnedThisRun = 0;
      this.roundResolving = false;
      this.pausedForModal = false;
      this.ballTimer = 4.5;
      this.doveTimer = 9;
      this.overlays.showPlaying();
      this.seesaw.setCountBadgesVisible(true);
      this.seesaw.setAdjustControlsVisible(true);
      this.trayGroup.setVisible(true);
      this.startRound(1);
    }
    startRound(roundNumber) {
      this.roundResolving = false;
      this.currentRound = generateRound(roundNumber);
      this.timeLeft = this.currentRound.timeLimit;
      this.seesaw.setCounts(this.currentRound.leftCount, this.currentRound.rightCount, true);
      this.ringmasterSprite.stop();
      this.ringmasterSprite.setTexture("ringmaster");
      this.overlays.updateHud(
        this.score,
        this.lives,
        getSaveData().tickets,
        this.currentRound.roundNumber,
        this.currentRound.mode,
        this.timeLeft,
        this.currentRound.timeLimit
      );
      if (this.currentRound.mode === "equalize") {
        this.overlays.showToast("EQUALIZE ROUND! Use + / \u2212 then lock =", COLORS.mintDark);
      }
    }
    handleAdjustBears(side, delta) {
      if (this.screenMode !== "playing" || this.roundResolving || this.pausedForModal) return;
      const changed = this.seesaw.adjustSide(side, delta);
      if (changed) {
        circusAudio.playSfx("creak", 0.45);
      }
    }
    submitWedge(symbol) {
      if (this.screenMode !== "playing" || this.roundResolving || this.pausedForModal) return;
      const left = this.seesaw.leftCount;
      const right = this.seesaw.rightCount;
      const trueSym = getTrueSymbol(left, right);
      if (this.currentRound.mode === "equalize" && symbol !== "=") {
        if (symbol === trueSym) {
          this.overlays.showToast("Use + / \u2212 to make both sides EQUAL, then lock =", COLORS.woodDark);
          circusAudio.playSfx("boing", 0.65);
          return;
        }
      }
      this.roundResolving = true;
      if (symbol === trueSym) {
        circusAudio.playSfx("wedge_lock", 0.9);
        circusAudio.playSfx("fanfare", 0.85);
        this.seesaw.lockSuccess(symbol);
        this.ringmasterSprite.play("ringmaster_cheer", true);
        this.streak += 1;
        const bonus = 100 + Math.min(5, this.streak) * 25 + Math.ceil(this.timeLeft) * 5;
        this.score += bonus;
        const ticketsWon = this.currentRound.mode === "equalize" ? 4 : 2 + (this.streak >= 3 ? 1 : 0);
        this.ticketsEarnedThisRun += ticketsWon;
        const save = getSaveData();
        persistSaveData({
          tickets: save.tickets + ticketsWon,
          highScore: Math.max(save.highScore, this.score),
          bestStreak: Math.max(save.bestStreak, this.streak),
          roundsSolved: save.roundsSolved + 1
        });
        this.spawnStarConfetti();
        this.overlays.showToast(`${left} ${symbol} ${right}  BRAVO! +${ticketsWon} Tickets`, COLORS.mintDark);
        this.overlays.updateHud(
          this.score,
          this.lives,
          getSaveData().tickets,
          this.currentRound.roundNumber,
          this.currentRound.mode,
          this.timeLeft,
          this.currentRound.timeLimit
        );
        this.pendingNextRoundTimer = this.time.delayedCall(2100, () => {
          if (this.screenMode === "playing") {
            this.startRound(this.currentRound.roundNumber + 1);
          }
        });
      } else {
        circusAudio.playSfx("tumble", 0.9);
        this.seesaw.triggerWrongSpill(symbol);
        this.streak = 0;
        this.lives -= 1;
        const hint = trueSym === "=" ? `${left} = ${right} \u2014 Both sides are equal!` : trueSym === ">" ? `${left} > ${right} \u2014 Left side has more!` : `${left} < ${right} \u2014 Right side has more!`;
        this.overlays.showToast(`WHOA! ${hint}`, COLORS.crimson);
        this.overlays.updateHud(
          this.score,
          this.lives,
          getSaveData().tickets,
          this.currentRound.roundNumber,
          this.currentRound.mode,
          this.timeLeft,
          this.currentRound.timeLimit
        );
        this.pendingNextRoundTimer = this.time.delayedCall(2e3, () => {
          if (this.screenMode !== "playing") return;
          if (this.lives <= 0) {
            this.triggerGameOver();
          } else {
            this.startRound(this.currentRound.roundNumber);
          }
        });
      }
    }
    triggerGameOver() {
      this.screenMode = "gameover";
      this.trayGroup.setVisible(false);
      this.seesaw.setAdjustControlsVisible(false);
      const save = getSaveData();
      const high = Math.max(save.highScore, this.score);
      persistSaveData({ highScore: high });
      this.overlays.showGameOver(this.score, high, this.ticketsEarnedThisRun);
    }
    spawnStarConfetti() {
      const colors = [COLORS.goldBright, COLORS.crimson, COLORS.mint, COLORS.sky, COLORS.rose];
      const pivot = this.seesaw.getFulcrumPoint();
      const emitters = [pivot.x - 160 * this.unitScale, pivot.x, pivot.x + 160 * this.unitScale];
      for (const ex of emitters) {
        const p1 = this.add.particles(ex, pivot.y - 40 * this.unitScale, "star_particle", {
          speed: { min: 130, max: 320 },
          angle: { min: 215, max: 325 },
          scale: { start: 0.7 * this.unitScale, end: 0 },
          gravityY: 420,
          lifespan: 1150,
          tint: colors,
          rotate: { min: 0, max: 360 },
          emitting: false
        });
        p1.setDepth(52);
        p1.explode(14);
        this.time.delayedCall(1300, () => p1.destroy());
      }
    }
    spawnClownBall() {
      const fromLeft = Math.random() < 0.5;
      const startX = fromLeft ? -40 : this.scale.width + 40;
      const startY = this.floorY - 90 * this.unitScale;
      const sprite = this.add.image(startX, startY, "clown_ball").setScale(0.24 * this.unitScale).setDepth(30);
      sprite.setInteractive({ useHandCursor: true });
      const ball = {
        sprite,
        vx: (fromLeft ? 1 : -1) * (165 + Math.random() * 55) * this.unitScale,
        vy: -220 * this.unitScale,
        bumpedSeesaw: false
      };
      sprite.on("pointerdown", () => {
        circusAudio.playSfx("boing", 0.85);
        circusAudio.playSfx("ticket", 0.7);
        ball.vy = -340 * this.unitScale;
        ball.vx *= -1.1;
        const save = getSaveData();
        persistSaveData({ tickets: save.tickets + 1 });
        this.ticketsEarnedThisRun += 1;
        this.overlays.showToast("BOING! +1 Bonus Ticket!", COLORS.gold);
      });
      this.clownBalls.push(ball);
    }
    spawnMysteryDove() {
      if (this.doveSprite) return;
      const fromLeft = Math.random() < 0.5;
      this.doveDir = fromLeft ? 1 : -1;
      const startX = fromLeft ? -60 : this.scale.width + 60;
      const y = this.scale.height * 0.21;
      const dove = this.add.sprite(startX, y, "circus_dove_fly").setScale(0.24 * this.unitScale).setDepth(45);
      dove.setFlipX(!fromLeft);
      dove.play("dove_fly");
      dove.setInteractive({ useHandCursor: true });
      circusAudio.playSfx("dove_coo", 0.85);
      this.overlays.showToast("Tap the Flying Dove for +5 Bonus Tickets!", COLORS.sky);
      dove.on("pointerdown", () => {
        if (this.screenMode !== "playing" || this.pausedForModal) return;
        circusAudio.playSfx("dove_coo", 0.9);
        this.doveSprite?.destroy();
        this.doveSprite = null;
        const q = generateDoveQuestion(this.currentRound.roundNumber);
        this.overlays.openDoveModal(q);
      });
      this.doveSprite = dove;
    }
    handleDoveResult(correct, reward) {
      if (correct) {
        circusAudio.playSfx("fanfare", 0.85);
        circusAudio.playSfx("ticket", 0.9);
        const save = getSaveData();
        persistSaveData({ tickets: save.tickets + reward });
        this.ticketsEarnedThisRun += reward;
        this.score += 150;
        this.spawnStarConfetti();
        this.overlays.showToast(`DOVE BONUS! +${reward} Tickets!`, COLORS.mintDark);
        this.overlays.updateHud(
          this.score,
          this.lives,
          getSaveData().tickets,
          this.currentRound.roundNumber,
          this.currentRound.mode,
          this.timeLeft,
          this.currentRound.timeLimit
        );
      } else {
        circusAudio.playSfx("boing", 0.75);
        this.overlays.showToast("Good try! Catch the next dove!", COLORS.woodDark);
      }
    }
    stepSimulation(dt) {
      if (this.manualPaused) return;
      const safeDt = Math.min(dt, 0.05);
      this.elapsed += safeDt;
      this.pennants.tilePositionX = Math.sin(this.elapsed * 0.65) * 18;
      this.seesaw.update(safeDt, this.elapsed, this.floorY);
      if (this.screenMode !== "playing" || this.pausedForModal) {
        return;
      }
      if (!this.roundResolving) {
        this.timeLeft -= safeDt;
        if (this.timeLeft <= 0) {
          this.timeLeft = 0;
          this.roundResolving = true;
          circusAudio.playSfx("tumble", 0.8);
          this.seesaw.triggerWrongSpill("=");
          this.streak = 0;
          this.lives -= 1;
          this.overlays.showToast("TIME'S UP! The acrobats jumped!", COLORS.crimson);
          this.pendingNextRoundTimer = this.time.delayedCall(1800, () => {
            if (this.screenMode !== "playing") return;
            if (this.lives <= 0) this.triggerGameOver();
            else this.startRound(this.currentRound.roundNumber);
          });
        }
        this.overlays.updateHud(
          this.score,
          this.lives,
          getSaveData().tickets,
          this.currentRound.roundNumber,
          this.currentRound.mode,
          this.timeLeft,
          this.currentRound.timeLimit
        );
      }
      this.ballTimer -= safeDt;
      if (this.ballTimer <= 0 && this.clownBalls.length < 1 && !this.roundResolving) {
        this.spawnClownBall();
        this.ballTimer = 8 + Math.random() * 5;
      }
      const pivot = this.seesaw.getFulcrumPoint();
      for (let i = this.clownBalls.length - 1; i >= 0; i--) {
        const b = this.clownBalls[i];
        b.vy += 680 * this.unitScale * safeDt;
        b.sprite.x += b.vx * safeDt;
        b.sprite.y += b.vy * safeDt;
        b.sprite.rotation += b.vx / (42 * this.unitScale) * safeDt;
        if (b.sprite.y > this.floorY - 26 * this.unitScale) {
          b.sprite.y = this.floorY - 26 * this.unitScale;
          b.vy = -Math.max(210, Math.abs(b.vy) * 0.82) * this.unitScale;
          circusAudio.playSfx("boing", 0.38);
        }
        const distX = Math.abs(b.sprite.x - pivot.x);
        if (!b.bumpedSeesaw && distX > 90 * this.unitScale && distX < 210 * this.unitScale && Math.abs(b.sprite.y - pivot.y) < 110 * this.unitScale) {
          b.bumpedSeesaw = true;
          this.seesaw.bumpFromBall(b.sprite.x, 0.55);
          circusAudio.playSfx("boing", 0.72);
          b.vy = -260 * this.unitScale;
        }
        if (b.sprite.x < -120 || b.sprite.x > this.scale.width + 120) {
          b.sprite.destroy();
          this.clownBalls.splice(i, 1);
        }
      }
      this.doveTimer -= safeDt;
      if (this.doveTimer <= 0 && !this.doveSprite && !this.roundResolving) {
        this.spawnMysteryDove();
        this.doveTimer = 17 + Math.random() * 8;
      }
      if (this.doveSprite) {
        this.doveSprite.x += this.doveDir * 125 * this.unitScale * safeDt;
        this.doveSprite.y = this.scale.height * 0.21 + Math.sin(this.elapsed * 3.2) * 16 * this.unitScale;
        if (this.doveSprite.x < -120 || this.doveSprite.x > this.scale.width + 120) {
          this.doveSprite.destroy();
          this.doveSprite = null;
        }
      }
    }
    update(_time, delta) {
      this.stepSimulation(delta / 1e3);
    }
    registerWindowHandle() {
      const scene = this;
      window.game = {
        get state() {
          return {
            screen: scene.screenMode,
            score: scene.score,
            lives: scene.lives,
            tickets: getSaveData().tickets,
            streak: scene.streak,
            round: scene.currentRound.roundNumber,
            leftCount: scene.seesaw.leftCount,
            rightCount: scene.seesaw.rightCount,
            roundMode: scene.currentRound.mode,
            beamAngleDeg: Math.round(import_phaser4.default.Math.RadToDeg(scene.seesaw.angle) * 10) / 10,
            locked: scene.seesaw.locked,
            equippedHat: getSaveData().equippedHat,
            hatShopOpen: scene.overlays.hatShopOpen,
            doveModalOpen: scene.overlays.doveModalOpen,
            player: {
              x: Math.round(scene.ringmasterGroup.x),
              y: Math.round(scene.ringmasterGroup.y)
            }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          for (let i = 0; i < steps; i++) {
            scene.stepSimulation(1 / 60);
          }
        },
        pause() {
          scene.manualPaused = true;
        },
        resume() {
          scene.manualPaused = false;
        },
        startGame() {
          scene.startGame();
        },
        submitWedge(symbol) {
          scene.submitWedge(symbol);
        },
        adjustBears(side, delta) {
          scene.handleAdjustBears(side, delta);
        },
        spawnDoveNow() {
          scene.spawnMysteryDove();
        },
        spawnBallNow() {
          scene.spawnClownBall();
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
      const hwRepeat = !go.isCropped && glTex?.wrapS === import_phaser5.default.Textures.WrapMode.REPEAT && glTex?.wrapT === import_phaser5.default.Textures.WrapMode.REPEAT && f.u0 === 0 && f.v0 === 1 && f.u1 === 1 && f.v1 === 0;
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
    type: import_phaser5.default.AUTO,
    parent: "game-container",
    backgroundColor: "#2b1810",
    scale: {
      mode: import_phaser5.default.Scale.RESIZE,
      width: window.innerWidth,
      height: window.innerHeight,
      autoCenter: import_phaser5.default.Scale.NO_CENTER
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      roundPixels: false
    },
    callbacks: {
      postBoot: (game) => {
        enableTileSpriteHardwareRepeat(game);
        game.canvas?.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    },
    scene: [BootScene, CircusScene]
  };
  new import_phaser5.default.Game(config);
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUI4R0ZNZS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uL3NyYy9kYXRhL2dhbWVEYXRhLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9hdWRpby50cyIsICIuLi9zcmMvc3lzdGVtcy9zdG9yYWdlLnRzIiwgIi4uL3NyYy9zY2VuZXMvQ2lyY3VzU2NlbmUudHMiLCAiLi4vc3JjL3N5c3RlbXMvQ2lyY3VzT3ZlcmxheXMudHMiLCAiLi4vc3JjL3N5c3RlbXMvU2Vlc2F3UmlnLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJvb3RTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jvb3RTY2VuZSc7XG5pbXBvcnQgeyBDaXJjdXNTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0NpcmN1c1NjZW5lJztcblxuZnVuY3Rpb24gZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWU6IFBoYXNlci5HYW1lKTogdm9pZCB7XG4gIGNvbnN0IG5vZGVzID0gKGdhbWUucmVuZGVyZXIgYXMgdW5rbm93biBhcyB7IHJlbmRlck5vZGVzPzogeyBnZXROb2RlPzogKGs6IHN0cmluZykgPT4gYW55IH0gfSk/LnJlbmRlck5vZGVzO1xuICBjb25zdCBzdWJtaXR0ZXIgPSBub2Rlcz8uZ2V0Tm9kZT8uKCdTdWJtaXR0ZXJUaWxlU3ByaXRlJyk7XG4gIGNvbnN0IHRleHR1cmVyID0gbm9kZXM/LmdldE5vZGU/LignVGV4dHVyZXJUaWxlU3ByaXRlJyk7XG4gIGlmICghc3VibWl0dGVyIHx8ICF0ZXh0dXJlciB8fCB0ZXh0dXJlci5faHdSZXBlYXRQYXRjaGVkKSByZXR1cm47XG4gIHRleHR1cmVyLl9od1JlcGVhdFBhdGNoZWQgPSB0cnVlO1xuICBjb25zdCBvcmlnUnVuID0gdGV4dHVyZXIucnVuO1xuICB0ZXh0dXJlci5ydW4gPSBmdW5jdGlvbiAodGhpczogYW55LCBjdHg6IGFueSwgZ286IGFueSwgZWw6IGFueSkge1xuICAgIG9yaWdSdW4uY2FsbCh0aGlzLCBjdHgsIGdvLCBlbCk7XG4gICAgY29uc3QgZiA9IHRoaXMuZnJhbWU7XG4gICAgY29uc3QgZ2xUZXggPSBmPy5zb3VyY2U/LmdsVGV4dHVyZTtcbiAgICBjb25zdCBod1JlcGVhdCA9XG4gICAgICAhZ28uaXNDcm9wcGVkICYmXG4gICAgICBnbFRleD8ud3JhcFMgPT09IFBoYXNlci5UZXh0dXJlcy5XcmFwTW9kZS5SRVBFQVQgJiZcbiAgICAgIGdsVGV4Py53cmFwVCA9PT0gUGhhc2VyLlRleHR1cmVzLldyYXBNb2RlLlJFUEVBVCAmJlxuICAgICAgZi51MCA9PT0gMCAmJlxuICAgICAgZi52MCA9PT0gMSAmJlxuICAgICAgZi51MSA9PT0gMSAmJlxuICAgICAgZi52MSA9PT0gMDtcbiAgICBzdWJtaXR0ZXIuX3JlbmRlck9wdGlvbnMud3JhcEZyYW1lID0gIWh3UmVwZWF0O1xuICAgIGlmIChod1JlcGVhdCkge1xuICAgICAgY29uc3QgcSA9IHRoaXMudXZNYXRyaXgucXVhZDtcbiAgICAgIHFbMV0gPSAxIC0gcVsxXTtcbiAgICAgIHFbM10gPSAxIC0gcVszXTtcbiAgICAgIHFbNV0gPSAxIC0gcVs1XTtcbiAgICAgIHFbN10gPSAxIC0gcVs3XTtcbiAgICB9XG4gIH07XG59XG5cbmNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgdHlwZTogUGhhc2VyLkFVVE8sXG4gIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgYmFja2dyb3VuZENvbG9yOiAnIzJiMTgxMCcsXG4gIHNjYWxlOiB7XG4gICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICByb3VuZFBpeGVsczogZmFsc2UsXG4gIH0sXG4gIGNhbGxiYWNrczoge1xuICAgIHBvc3RCb290OiAoZ2FtZSkgPT4ge1xuICAgICAgZW5hYmxlVGlsZVNwcml0ZUhhcmR3YXJlUmVwZWF0KGdhbWUpO1xuICAgICAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICB9LFxuICBzY2VuZTogW0Jvb3RTY2VuZSwgQ2lyY3VzU2NlbmVdLFxufTtcblxubmV3IFBoYXNlci5HYW1lKGNvbmZpZyk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgQ09MT1JTLCBIRVggfSBmcm9tICcuLi9kYXRhL2dhbWVEYXRhJztcbmltcG9ydCB7IGNpcmN1c0F1ZGlvIH0gZnJvbSAnLi4vc3lzdGVtcy9hdWRpbyc7XG5pbXBvcnQgeyBoeWRyYXRlU2F2ZURhdGEgfSBmcm9tICcuLi9zeXN0ZW1zL3N0b3JhZ2UnO1xuXG5leHBvcnQgY2xhc3MgQm9vdFNjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdCb290U2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgY29uc3QgeyB3aWR0aCwgaGVpZ2h0IH0gPSB0aGlzLnNjYWxlO1xuXG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2V0QmFja2dyb3VuZENvbG9yKCcjMmIxODEwJyk7XG4gICAgY29uc3QgYmFyQmcgPSB0aGlzLmFkZC5yZWN0YW5nbGUod2lkdGggLyAyLCBoZWlnaHQgLyAyICsgMjQsIE1hdGgubWluKDMyMCwgd2lkdGggKiAwLjYpLCAxOCwgQ09MT1JTLndvb2REYXJrLCAxKTtcbiAgICBiYXJCZy5zZXRTdHJva2VTdHlsZSgzLCBDT0xPUlMuZ29sZCk7XG4gICAgY29uc3QgYmFyRmlsbCA9IHRoaXMuYWRkLnJlY3RhbmdsZSh3aWR0aCAvIDIgLSBiYXJCZy53aWR0aCAvIDIgKyA0LCBoZWlnaHQgLyAyICsgMjQsIDQsIDEwLCBDT0xPUlMuZ29sZEJyaWdodCwgMSkuc2V0T3JpZ2luKDAsIDAuNSk7XG5cbiAgICBjb25zdCBsb2FkaW5nVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh3aWR0aCAvIDIsIGhlaWdodCAvIDIgLSAxNCwgJ1NldHRpbmcgdXAgdGhlIEJpZyBUb3AuLi4nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiBIRVguY3JlYW0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5sb2FkLm9uKCdwcm9ncmVzcycsICh2YWw6IG51bWJlcikgPT4ge1xuICAgICAgYmFyRmlsbC53aWR0aCA9IE1hdGgubWF4KDQsIChiYXJCZy53aWR0aCAtIDgpICogdmFsKTtcbiAgICB9KTtcbiAgICB0aGlzLmxvYWQub24oJ2NvbXBsZXRlJywgKCkgPT4ge1xuICAgICAgbG9hZGluZ1RleHQuc2V0VGV4dCgnQ3VydGFpbiByaXNpbmchJyk7XG4gICAgfSk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kc1xuICAgIHRoaXMubG9hZC5pbWFnZSgnY2lyY3VzX3RlbnQnLCAnYXNzZXRzL2JhY2tncm91bmRzL2NpcmN1c190ZW50LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncGVubmFudF9iYW5uZXJzJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9wZW5uYW50X2Jhbm5lcnMucG5nJyk7XG5cbiAgICAvLyBTcHJpdGVzXG4gICAgdGhpcy5sb2FkLmltYWdlKCdyaW5nbWFzdGVyJywgJ2Fzc2V0cy9zcHJpdGVzL3JpbmdtYXN0ZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjaXJjdXNfYmVhcicsICdhc3NldHMvc3ByaXRlcy9jaXJjdXNfYmVhci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3NlZXNhd19iZWFtJywgJ2Fzc2V0cy9zcHJpdGVzL3NlZXNhd19iZWFtLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2Vlc2F3X2Z1bGNydW0nLCAnYXNzZXRzL3Nwcml0ZXMvc2Vlc2F3X2Z1bGNydW0ucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjbG93bl9iYWxsJywgJ2Fzc2V0cy9zcHJpdGVzL2Nsb3duX2JhbGwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjaXJjdXNfZG92ZScsICdhc3NldHMvc3ByaXRlcy9jaXJjdXNfZG92ZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RpY2tldF9pY29uJywgJ2Fzc2V0cy9zcHJpdGVzL3RpY2tldF9pY29uLnBuZycpO1xuXG4gICAgLy8gSGF0cyA0eDEgc2hlZXRcbiAgICB0aGlzLmxvYWQuc3ByaXRlc2hlZXQoJ2NpcmN1c19oYXRzJywgJ2Fzc2V0cy9zcHJpdGVzL2NpcmN1c19oYXRzXzR4MS5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuXG4gICAgLy8gQW5pbWF0ZWQgc3ByaXRlc2hlZXRzICg1MTJ4NTEyIGNlbGxzLCA4eDQgZ3JpZHMpXG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdjaXJjdXNfZG92ZV9mbHknLCAnYXNzZXRzL3Nwcml0ZXMvY2lyY3VzX2RvdmVfZmx5Xzh4NC5wbmcnLCB7XG4gICAgICBmcmFtZVdpZHRoOiA1MTIsXG4gICAgICBmcmFtZUhlaWdodDogNTEyLFxuICAgIH0pO1xuICAgIHRoaXMubG9hZC5zcHJpdGVzaGVldCgnY2lyY3VzX2JlYXJfY2hlZXInLCAnYXNzZXRzL3Nwcml0ZXMvY2lyY3VzX2JlYXJfY2hlZXJfOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdyaW5nbWFzdGVyX2NoZWVyJywgJ2Fzc2V0cy9zcHJpdGVzL3JpbmdtYXN0ZXJfY2hlZXJfOHg0LnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDUxMixcbiAgICAgIGZyYW1lSGVpZ2h0OiA1MTIsXG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY3JlYXRlR2VuZXJhdGVkUGFydGljbGVzKCk7XG4gICAgdGhpcy5yZWdpc3RlckFuaW1hdGlvbnMoKTtcbiAgICBjaXJjdXNBdWRpby5wcmVsb2FkKCk7XG5cbiAgICBjb25zdCBmb250c1JlYWR5ID0gZG9jdW1lbnQuZm9udHMgPyBkb2N1bWVudC5mb250cy5yZWFkeSA6IFByb21pc2UucmVzb2x2ZSgpO1xuICAgIFByb21pc2UuYWxsKFtmb250c1JlYWR5LCBoeWRyYXRlU2F2ZURhdGEoKV0pLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnQ2lyY3VzU2NlbmUnKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlR2VuZXJhdGVkUGFydGljbGVzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ3N0YXJfcGFydGljbGUnKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgICBjb25zdCBjeCA9IDE2O1xuICAgICAgY29uc3QgY3kgPSAxNjtcbiAgICAgIGNvbnN0IG91dGVyID0gMTQ7XG4gICAgICBjb25zdCBpbm5lciA9IDY7XG4gICAgICBnLmJlZ2luUGF0aCgpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IHIgPSBpICUgMiA9PT0gMCA/IG91dGVyIDogaW5uZXI7XG4gICAgICAgIGNvbnN0IGEgPSAoTWF0aC5QSSAvIDUpICogaSAtIE1hdGguUEkgLyAyO1xuICAgICAgICBjb25zdCB4ID0gY3ggKyBNYXRoLmNvcyhhKSAqIHI7XG4gICAgICAgIGNvbnN0IHkgPSBjeSArIE1hdGguc2luKGEpICogcjtcbiAgICAgICAgaWYgKGkgPT09IDApIGcubW92ZVRvKHgsIHkpO1xuICAgICAgICBlbHNlIGcubGluZVRvKHgsIHkpO1xuICAgICAgfVxuICAgICAgZy5jbG9zZVBhdGgoKTtcbiAgICAgIGcuZmlsbFBhdGgoKTtcbiAgICAgIGcuZ2VuZXJhdGVUZXh0dXJlKCdzdGFyX3BhcnRpY2xlJywgMzIsIDMyKTtcbiAgICAgIGcuZGVzdHJveSgpO1xuICAgIH1cblxuICAgIGlmICghdGhpcy50ZXh0dXJlcy5leGlzdHMoJ2NvbmZldHRpX3JlY3QnKSkge1xuICAgICAgY29uc3QgZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBnLmZpbGxTdHlsZSgweGZmZmZmZiwgMSk7XG4gICAgICBnLmZpbGxSb3VuZGVkUmVjdCgyLCA0LCAxNiwgMTAsIDMpO1xuICAgICAgZy5nZW5lcmF0ZVRleHR1cmUoJ2NvbmZldHRpX3JlY3QnLCAyMCwgMTgpO1xuICAgICAgZy5kZXN0cm95KCk7XG4gICAgfVxuXG4gICAgaWYgKCF0aGlzLnRleHR1cmVzLmV4aXN0cygnc29mdF9nbG93JykpIHtcbiAgICAgIGNvbnN0IGNhbnZhc1RleCA9IHRoaXMudGV4dHVyZXMuY3JlYXRlQ2FudmFzKCdzb2Z0X2dsb3cnLCA2NCwgNjQpO1xuICAgICAgaWYgKGNhbnZhc1RleCkge1xuICAgICAgICBjb25zdCBjdHggPSBjYW52YXNUZXguZ2V0Q29udGV4dCgpO1xuICAgICAgICBjb25zdCBncmFkID0gY3R4LmNyZWF0ZVJhZGlhbEdyYWRpZW50KDMyLCAzMiwgMiwgMzIsIDMyLCAzMCk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAsICdyZ2JhKDI1NSwgMjMyLCAxMzAsIDAuOTUpJyk7XG4gICAgICAgIGdyYWQuYWRkQ29sb3JTdG9wKDAuNTUsICdyZ2JhKDI1NSwgMjAwLCA3MCwgMC4zNSknKTtcbiAgICAgICAgZ3JhZC5hZGRDb2xvclN0b3AoMSwgJ3JnYmEoMjU1LCAyMDAsIDcwLCAwKScpO1xuICAgICAgICBjdHguZmlsbFN0eWxlID0gZ3JhZDtcbiAgICAgICAgY3R4LmZpbGxSZWN0KDAsIDAsIDY0LCA2NCk7XG4gICAgICAgIGNhbnZhc1RleC5yZWZyZXNoKCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWdpc3RlckFuaW1hdGlvbnMoKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLmFuaW1zLmV4aXN0cygnZG92ZV9mbHknKSkge1xuICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICBrZXk6ICdkb3ZlX2ZseScsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnY2lyY3VzX2RvdmVfZmx5JywgeyBzdGFydDogMiwgZW5kOiAyNSB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiAxMixcbiAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIH0pO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYW5pbXMuZXhpc3RzKCdiZWFyX2NoZWVyJykpIHtcbiAgICAgIHRoaXMuYW5pbXMuY3JlYXRlKHtcbiAgICAgICAga2V5OiAnYmVhcl9jaGVlcicsXG4gICAgICAgIGZyYW1lczogdGhpcy5hbmltcy5nZW5lcmF0ZUZyYW1lTnVtYmVycygnY2lyY3VzX2JlYXJfY2hlZXInLCB7IHN0YXJ0OiAyLCBlbmQ6IDI2IH0pLFxuICAgICAgICBmcmFtZVJhdGU6IDEyLFxuICAgICAgICByZXBlYXQ6IC0xLFxuICAgICAgfSk7XG4gICAgfVxuICAgIGlmICghdGhpcy5hbmltcy5leGlzdHMoJ3JpbmdtYXN0ZXJfY2hlZXInKSkge1xuICAgICAgdGhpcy5hbmltcy5jcmVhdGUoe1xuICAgICAgICBrZXk6ICdyaW5nbWFzdGVyX2NoZWVyJyxcbiAgICAgICAgZnJhbWVzOiB0aGlzLmFuaW1zLmdlbmVyYXRlRnJhbWVOdW1iZXJzKCdyaW5nbWFzdGVyX2NoZWVyJywgeyBzdGFydDogMiwgZW5kOiAyMyB9KSxcbiAgICAgICAgZnJhbWVSYXRlOiAxMixcbiAgICAgICAgcmVwZWF0OiAtMSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxufVxuIiwgImltcG9ydCB7IENvbXBhcmlzb25TeW1ib2wsIERvdmVRdWVzdGlvbiwgSGF0RGVmaW5pdGlvbiwgUm91bmRDaGFsbGVuZ2UsIFNhdmVEYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgQ09MT1JTID0ge1xuICBpdm9yeTogMHhmZGY1ZTYsXG4gIGNyZWFtOiAweGY3ZTdjNCxcbiAgY3JpbXNvbjogMHhjMDM5MmIsXG4gIGNyaW1zb25EYXJrOiAweDhlMjQxYixcbiAgZ29sZDogMHhmMWI4M2UsXG4gIGdvbGRCcmlnaHQ6IDB4ZmZkOTY2LFxuICBtaW50OiAweDdmZDFiOSxcbiAgbWludERhcms6IDB4NGNhNjhkLFxuICB3b29kOiAweGI2NmUzNSxcbiAgd29vZERhcms6IDB4NmIzYjE4LFxuICBpbms6IDB4M2IyMTE0LFxuICBza3k6IDB4ODJjNGU2LFxuICByb3NlOiAweGU2OGZhMyxcbn07XG5cbmV4cG9ydCBjb25zdCBIRVggPSB7XG4gIGl2b3J5OiAnI2ZkZjVlNicsXG4gIGNyZWFtOiAnI2Y3ZTdjNCcsXG4gIGNyaW1zb246ICcjYzAzOTJiJyxcbiAgY3JpbXNvbkRhcms6ICcjOGUyNDFiJyxcbiAgZ29sZDogJyNmMWI4M2UnLFxuICBnb2xkQnJpZ2h0OiAnI2ZmZDk2NicsXG4gIG1pbnQ6ICcjN2ZkMWI5JyxcbiAgd29vZERhcms6ICcjNmIzYjE4JyxcbiAgaW5rOiAnIzNiMjExNCcsXG59O1xuXG5leHBvcnQgY29uc3QgSEFUUzogSGF0RGVmaW5pdGlvbltdID0gW1xuICB7XG4gICAgaWQ6ICdub25lJyxcbiAgICBuYW1lOiAnTm8gSGF0JyxcbiAgICBmcmFtZTogLTEsXG4gICAgY29zdDogMCxcbiAgICBkZXNjcmlwdGlvbjogJ05hdHVyYWwgY2lyY3VzIHN0eWxlJyxcbiAgICBvZmZzZXRZQmVhcjogMCxcbiAgICBvZmZzZXRZUmluZ21hc3RlcjogMCxcbiAgICBzY2FsZUJlYXI6IDEsXG4gICAgc2NhbGVSaW5nbWFzdGVyOiAxLFxuICB9LFxuICB7XG4gICAgaWQ6ICd0b3BfaGF0JyxcbiAgICBuYW1lOiAnVG9wIEhhdCcsXG4gICAgZnJhbWU6IDAsXG4gICAgY29zdDogMCxcbiAgICBkZXNjcmlwdGlvbjogJ0NsYXNzaWMgcmluZ21hc3RlciBoYXQnLFxuICAgIG9mZnNldFlCZWFyOiAtNTAsXG4gICAgb2Zmc2V0WVJpbmdtYXN0ZXI6IC0xMjYsXG4gICAgc2NhbGVCZWFyOiAwLjA5NSxcbiAgICBzY2FsZVJpbmdtYXN0ZXI6IDAuMTQ1LFxuICB9LFxuICB7XG4gICAgaWQ6ICdqZXN0ZXInLFxuICAgIG5hbWU6ICdKZXN0ZXIgQ2FwJyxcbiAgICBmcmFtZTogMSxcbiAgICBjb3N0OiA4LFxuICAgIGRlc2NyaXB0aW9uOiAnQmVsbHMgJiBnaWdnbGVzIScsXG4gICAgb2Zmc2V0WUJlYXI6IC00OCxcbiAgICBvZmZzZXRZUmluZ21hc3RlcjogLTEyNCxcbiAgICBzY2FsZUJlYXI6IDAuMTEsXG4gICAgc2NhbGVSaW5nbWFzdGVyOiAwLjE2LFxuICB9LFxuICB7XG4gICAgaWQ6ICdjcm93bicsXG4gICAgbmFtZTogJ1N0YXIgQ3Jvd24nLFxuICAgIGZyYW1lOiAyLFxuICAgIGNvc3Q6IDE1LFxuICAgIGRlc2NyaXB0aW9uOiAnUm95YWwgYmFsYW5jZSBjaGFtcCcsXG4gICAgb2Zmc2V0WUJlYXI6IC00OCxcbiAgICBvZmZzZXRZUmluZ21hc3RlcjogLTEyNCxcbiAgICBzY2FsZUJlYXI6IDAuMDk1LFxuICAgIHNjYWxlUmluZ21hc3RlcjogMC4xNCxcbiAgfSxcbiAge1xuICAgIGlkOiAnd2l6YXJkJyxcbiAgICBuYW1lOiAnU3RhciBXaXphcmQnLFxuICAgIGZyYW1lOiAzLFxuICAgIGNvc3Q6IDI1LFxuICAgIGRlc2NyaXB0aW9uOiAnTWFnaWNhbCBtYXRoIG1hc3RlcicsXG4gICAgb2Zmc2V0WUJlYXI6IC01MCxcbiAgICBvZmZzZXRZUmluZ21hc3RlcjogLTEyNixcbiAgICBzY2FsZUJlYXI6IDAuMTEsXG4gICAgc2NhbGVSaW5nbWFzdGVyOiAwLjE2LFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogU2F2ZURhdGEgPSB7XG4gIHNjaGVtYVZlcnNpb246IDEsXG4gIHRpY2tldHM6IDUsXG4gIGhpZ2hTY29yZTogMCxcbiAgYmVzdFN0cmVhazogMCxcbiAgdW5sb2NrZWRIYXRzOiBbJ25vbmUnLCAndG9wX2hhdCddLFxuICBlcXVpcHBlZEhhdDogJ3RvcF9oYXQnLFxuICByb3VuZHNTb2x2ZWQ6IDAsXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0VHJ1ZVN5bWJvbChsZWZ0OiBudW1iZXIsIHJpZ2h0OiBudW1iZXIpOiBDb21wYXJpc29uU3ltYm9sIHtcbiAgaWYgKGxlZnQgPCByaWdodCkgcmV0dXJuICc8JztcbiAgaWYgKGxlZnQgPiByaWdodCkgcmV0dXJuICc+JztcbiAgcmV0dXJuICc9Jztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdlbmVyYXRlUm91bmQocm91bmROdW1iZXI6IG51bWJlcik6IFJvdW5kQ2hhbGxlbmdlIHtcbiAgLy8gUHJvZ3Jlc3NpdmUgS2luZGVyZ2FydGVuIC8gR3JhZGUgMSByYW5nZTpcbiAgLy8gUm91bmRzIDEtMjogMS4uNVxuICAvLyBSb3VuZHMgMy01OiAxLi43XG4gIC8vIFJvdW5kcyA2KzogIDEuLjEwXG4gIGNvbnN0IG1heFZhbCA9IHJvdW5kTnVtYmVyIDw9IDIgPyA1IDogcm91bmROdW1iZXIgPD0gNSA/IDcgOiAxMDtcbiAgY29uc3QgbWluVmFsID0gMTtcblxuICAvLyBFdmVyeSA0dGggcm91bmQgKHN0YXJ0aW5nIGF0IHJvdW5kIDQpIGlzIGFuIFwiRXF1YWxpemVcIiBzcG90bGlnaHQgcm91bmRcbiAgLy8gd2hlcmUgcGxheWVycyBjYW4gYWRkL3JlbW92ZSBiZWFycyB0byBtYWtlIGJvdGggc2lkZXMgZXF1YWwgKG9yIHN0aWxsIGxvY2sgPCAvID4gaWYgdGhleSBwcmVmZXI/XG4gIC8vIFdhaXQ6IGluIEVxdWFsaXplIHJvdW5kcywgdGhlIHByb21wdCBpbnZpdGVzIHRoZW0gdG8gbWFrZSBib3RoIHNpZGVzIEVRVUFMIGFuZCBsb2NrID0hKVxuICBjb25zdCBpc0VxdWFsaXplID0gcm91bmROdW1iZXIgPj0gNCAmJiByb3VuZE51bWJlciAlIDQgPT09IDA7XG5cbiAgbGV0IGxlZnQgPSBtaW5WYWwgKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAobWF4VmFsIC0gbWluVmFsICsgMSkpO1xuICBsZXQgcmlnaHQgPSBtaW5WYWwgKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAobWF4VmFsIC0gbWluVmFsICsgMSkpO1xuXG4gIGlmIChpc0VxdWFsaXplKSB7XG4gICAgLy8gRW5zdXJlIHRoZXkgc3RhcnQgdW5lcXVhbCBieSAxLi4zIHNvIHRoZSBwbGF5ZXIgZ2V0cyB0byBhZGQvcmVtb3ZlIGJlYXJzXG4gICAgY29uc3QgZGlmZiA9IDEgKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBNYXRoLm1pbigzLCBtYXhWYWwgLSAxKSk7XG4gICAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjUpIHtcbiAgICAgIGxlZnQgPSBNYXRoLm1pbihtYXhWYWwsIE1hdGgubWF4KDEsIGxlZnQpKTtcbiAgICAgIHJpZ2h0ID0gbGVmdCArIGRpZmYgPD0gbWF4VmFsID8gbGVmdCArIGRpZmYgOiBNYXRoLm1heCgxLCBsZWZ0IC0gZGlmZik7XG4gICAgfSBlbHNlIHtcbiAgICAgIHJpZ2h0ID0gTWF0aC5taW4obWF4VmFsLCBNYXRoLm1heCgxLCByaWdodCkpO1xuICAgICAgbGVmdCA9IHJpZ2h0ICsgZGlmZiA8PSBtYXhWYWwgPyByaWdodCArIGRpZmYgOiBNYXRoLm1heCgxLCByaWdodCAtIGRpZmYpO1xuICAgIH1cbiAgICBpZiAobGVmdCA9PT0gcmlnaHQpIHtcbiAgICAgIHJpZ2h0ID0gbGVmdCA8IG1heFZhbCA/IGxlZnQgKyAxIDogbGVmdCAtIDE7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIC8vIEVuc3VyZSBhIGdvb2QgbWl4IG9mIDwsID4sIGFuZCA9ICh+MjUlIGVxdWFsKVxuICAgIGNvbnN0IHJvbGwgPSBNYXRoLnJhbmRvbSgpO1xuICAgIGlmIChyb2xsIDwgMC4yNSkge1xuICAgICAgcmlnaHQgPSBsZWZ0O1xuICAgIH0gZWxzZSBpZiAobGVmdCA9PT0gcmlnaHQpIHtcbiAgICAgIGlmIChyaWdodCA8IG1heFZhbCkgcmlnaHQgKz0gMTtcbiAgICAgIGVsc2UgbGVmdCAtPSAxO1xuICAgIH1cbiAgfVxuXG4gIC8vIEdlbmVyb3VzIGtpZC1mcmllbmRseSBjb3VudGRvd24gdGltZXJcbiAgY29uc3QgdGltZUxpbWl0ID0gTWF0aC5tYXgoMTQsIDIyIC0gTWF0aC5mbG9vcihyb3VuZE51bWJlciAvIDMpKTtcblxuICByZXR1cm4ge1xuICAgIHJvdW5kTnVtYmVyLFxuICAgIGxlZnRDb3VudDogbGVmdCxcbiAgICByaWdodENvdW50OiByaWdodCxcbiAgICBtb2RlOiBpc0VxdWFsaXplID8gJ2VxdWFsaXplJyA6ICdjb21wYXJlJyxcbiAgICB0aW1lTGltaXQsXG4gIH07XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZW5lcmF0ZURvdmVRdWVzdGlvbihyb3VuZE51bWJlcjogbnVtYmVyKTogRG92ZVF1ZXN0aW9uIHtcbiAgY29uc3QgbWF4VmFsID0gcm91bmROdW1iZXIgPD0gMyA/IDYgOiAxMDtcbiAgY29uc3QgbGVmdCA9IDEgKyBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBtYXhWYWwpO1xuICBsZXQgcmlnaHQgPSAxICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogbWF4VmFsKTtcbiAgaWYgKE1hdGgucmFuZG9tKCkgPCAwLjI4KSB7XG4gICAgcmlnaHQgPSBsZWZ0O1xuICB9XG4gIHJldHVybiB7XG4gICAgbGVmdCxcbiAgICByaWdodCxcbiAgICBhbnN3ZXI6IGdldFRydWVTeW1ib2wobGVmdCwgcmlnaHQpLFxuICAgIHJld2FyZDogNSxcbiAgfTtcbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNvbnN0IFRSQUNLUzogUmVjb3JkPHN0cmluZywgc3RyaW5nPiA9IHtcbiAgYmdtOiAnYXNzZXRzL2F1ZGlvL2NpcmN1c19iZ20ubXAzJyxcbiAgY3JlYWs6ICdhc3NldHMvYXVkaW8vc2Z4X2NyZWFrLndhdicsXG4gIGJlYXJfaG9wOiAnYXNzZXRzL2F1ZGlvL3NmeF9iZWFyX2hvcC53YXYnLFxuICBiZWFyX3JlbW92ZTogJ2Fzc2V0cy9hdWRpby9zZnhfYmVhcl9yZW1vdmUud2F2JyxcbiAgd2VkZ2VfbG9jazogJ2Fzc2V0cy9hdWRpby9zZnhfd2VkZ2VfbG9jay53YXYnLFxuICBmYW5mYXJlOiAnYXNzZXRzL2F1ZGlvL3NmeF9mYW5mYXJlLndhdicsXG4gIHR1bWJsZTogJ2Fzc2V0cy9hdWRpby9zZnhfdHVtYmxlLndhdicsXG4gIGJvaW5nOiAnYXNzZXRzL2F1ZGlvL3NmeF9ib2luZy53YXYnLFxuICBkb3ZlX2NvbzogJ2Fzc2V0cy9hdWRpby9zZnhfZG92ZV9jb28ud2F2JyxcbiAgY2xpY2s6ICdhc3NldHMvYXVkaW8vc2Z4X2NsaWNrLndhdicsXG4gIHRpY2tldDogJ2Fzc2V0cy9hdWRpby9zZnhfdGlja2V0LndhdicsXG59O1xuXG5jbGFzcyBDaXJjdXNBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgbG9hZGluZ1Byb21pc2U6IFByb21pc2U8dm9pZD4gfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tZ3IgPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzgsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlU3RvcmFnZUtleTogJ2JhbGFuY2VfYmVhbV9iZWFyc19tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHZvaWQgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmxvYWRlZCAmJiAhdGhpcy5sb2FkaW5nUHJvbWlzZSkge1xuICAgICAgdGhpcy5sb2FkaW5nUHJvbWlzZSA9IHRoaXMubWdyLmxvYWQoVFJBQ0tTKS50aGVuKCgpID0+IHtcbiAgICAgICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgICAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCAmJiAhdGhpcy5tZ3IuaXNNdXRlZCgpKSB7XG4gICAgICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNiwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH0gZWxzZSBpZiAodGhpcy5sb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDQwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcHJlbG9hZCgpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkICYmICF0aGlzLmxvYWRpbmdQcm9taXNlKSB7XG4gICAgICB0aGlzLmxvYWRpbmdQcm9taXNlID0gdGhpcy5tZ3IubG9hZChUUkFDS1MpLnRoZW4oKCkgPT4ge1xuICAgICAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgcGxheVNmeChrZXk6IGtleW9mIHR5cGVvZiBUUkFDS1MsIHZvbHVtZSA9IDAuOCwgaml0dGVyID0gMC4wNik6IHZvaWQge1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KGtleSwgeyB2b2x1bWUsIGppdHRlciB9KTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICAgIGlmICghbXV0ZWQgJiYgdGhpcy5sb2FkZWQgJiYgIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM2LCBmYWRlTXM6IDQwMCB9KTtcbiAgICB9XG4gICAgcmV0dXJuIG11dGVkO1xuICB9XG5cbiAgcHVibGljIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLmlzTXV0ZWQoKTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgY2lyY3VzQXVkaW8gPSBuZXcgQ2lyY3VzQXVkaW8oKTtcbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgREVGQVVMVF9TQVZFLCBIQVRTIH0gZnJvbSAnLi4vZGF0YS9nYW1lRGF0YSc7XG5pbXBvcnQgeyBTYXZlRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnYmFsYW5jZV9iZWFtX2JlYXJzX3NhdmVfdjEnO1xuY29uc3QgVkFMSURfSEFUX0lEUyA9IG5ldyBTZXQoSEFUUy5tYXAoKGgpID0+IGguaWQpKTtcblxubGV0IGNhY2hlZFNhdmU6IFNhdmVEYXRhID0geyAuLi5ERUZBVUxUX1NBVkUsIHVubG9ja2VkSGF0czogWy4uLkRFRkFVTFRfU0FWRS51bmxvY2tlZEhhdHNdIH07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRTYXZlRGF0YSgpOiBTYXZlRGF0YSB7XG4gIHJldHVybiBjYWNoZWRTYXZlO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gaHlkcmF0ZVNhdmVEYXRhKCk6IFByb21pc2U8U2F2ZURhdGE+IHtcbiAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZURhdGE+IHwgbnVsbD4oU0FWRV9LRVksIG51bGwpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIGNhY2hlZFNhdmUgPSB7IC4uLkRFRkFVTFRfU0FWRSwgdW5sb2NrZWRIYXRzOiBbLi4uREVGQVVMVF9TQVZFLnVubG9ja2VkSGF0c10gfTtcbiAgICByZXR1cm4gY2FjaGVkU2F2ZTtcbiAgfVxuXG4gIGNvbnN0IHVubG9ja2VkID0gQXJyYXkuaXNBcnJheShyYXcudW5sb2NrZWRIYXRzKVxuICAgID8gcmF3LnVubG9ja2VkSGF0cy5maWx0ZXIoKGlkKTogaWQgaXMgc3RyaW5nID0+IHR5cGVvZiBpZCA9PT0gJ3N0cmluZycgJiYgVkFMSURfSEFUX0lEUy5oYXMoaWQpKVxuICAgIDogWy4uLkRFRkFVTFRfU0FWRS51bmxvY2tlZEhhdHNdO1xuICBpZiAoIXVubG9ja2VkLmluY2x1ZGVzKCdub25lJykpIHVubG9ja2VkLnVuc2hpZnQoJ25vbmUnKTtcbiAgaWYgKCF1bmxvY2tlZC5pbmNsdWRlcygndG9wX2hhdCcpKSB1bmxvY2tlZC5wdXNoKCd0b3BfaGF0Jyk7XG5cbiAgY29uc3QgZXF1aXBwZWQgPVxuICAgIHR5cGVvZiByYXcuZXF1aXBwZWRIYXQgPT09ICdzdHJpbmcnICYmIHVubG9ja2VkLmluY2x1ZGVzKHJhdy5lcXVpcHBlZEhhdClcbiAgICAgID8gcmF3LmVxdWlwcGVkSGF0XG4gICAgICA6IERFRkFVTFRfU0FWRS5lcXVpcHBlZEhhdDtcblxuICBjYWNoZWRTYXZlID0ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgdGlja2V0czogTnVtYmVyLmlzRmluaXRlKHJhdy50aWNrZXRzKSAmJiAocmF3LnRpY2tldHMgYXMgbnVtYmVyKSA+PSAwID8gTWF0aC5mbG9vcihyYXcudGlja2V0cyBhcyBudW1iZXIpIDogREVGQVVMVF9TQVZFLnRpY2tldHMsXG4gICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hTY29yZSkgJiYgKHJhdy5oaWdoU2NvcmUgYXMgbnVtYmVyKSA+PSAwID8gTWF0aC5mbG9vcihyYXcuaGlnaFNjb3JlIGFzIG51bWJlcikgOiAwLFxuICAgIGJlc3RTdHJlYWs6IE51bWJlci5pc0Zpbml0ZShyYXcuYmVzdFN0cmVhaykgJiYgKHJhdy5iZXN0U3RyZWFrIGFzIG51bWJlcikgPj0gMCA/IE1hdGguZmxvb3IocmF3LmJlc3RTdHJlYWsgYXMgbnVtYmVyKSA6IDAsXG4gICAgdW5sb2NrZWRIYXRzOiB1bmxvY2tlZCxcbiAgICBlcXVpcHBlZEhhdDogZXF1aXBwZWQsXG4gICAgcm91bmRzU29sdmVkOiBOdW1iZXIuaXNGaW5pdGUocmF3LnJvdW5kc1NvbHZlZCkgJiYgKHJhdy5yb3VuZHNTb2x2ZWQgYXMgbnVtYmVyKSA+PSAwID8gTWF0aC5mbG9vcihyYXcucm91bmRzU29sdmVkIGFzIG51bWJlcikgOiAwLFxuICB9O1xuICByZXR1cm4gY2FjaGVkU2F2ZTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIHBlcnNpc3RTYXZlRGF0YShwYXJ0aWFsPzogUGFydGlhbDxTYXZlRGF0YT4pOiB2b2lkIHtcbiAgaWYgKHBhcnRpYWwpIHtcbiAgICBjYWNoZWRTYXZlID0ge1xuICAgICAgLi4uY2FjaGVkU2F2ZSxcbiAgICAgIC4uLnBhcnRpYWwsXG4gICAgICB1bmxvY2tlZEhhdHM6IHBhcnRpYWwudW5sb2NrZWRIYXRzID8gWy4uLnBhcnRpYWwudW5sb2NrZWRIYXRzXSA6IFsuLi5jYWNoZWRTYXZlLnVubG9ja2VkSGF0c10sXG4gICAgfTtcbiAgfVxuICB2b2lkIHNhdmVTdGF0ZShTQVZFX0tFWSwgY2FjaGVkU2F2ZSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kQXV0b1NhdmUoKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiByZWdpc3RlckF1dG9TYXZlKCgpID0+IGNhY2hlZFNhdmUsIHtcbiAgICBrZXk6IFNBVkVfS0VZLFxuICAgIGludGVydmFsTXM6IDEyMDAwLFxuICB9KTtcbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBDT0xPUlMsIGdlbmVyYXRlRG92ZVF1ZXN0aW9uLCBnZW5lcmF0ZVJvdW5kLCBnZXRUcnVlU3ltYm9sLCBIQVRTLCBIRVggfSBmcm9tICcuLi9kYXRhL2dhbWVEYXRhJztcbmltcG9ydCB7IENvbXBhcmlzb25TeW1ib2wsIFJvdW5kQ2hhbGxlbmdlLCBTY3JlZW5Nb2RlIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgY2lyY3VzQXVkaW8gfSBmcm9tICcuLi9zeXN0ZW1zL2F1ZGlvJztcbmltcG9ydCB7IENpcmN1c092ZXJsYXlzIH0gZnJvbSAnLi4vc3lzdGVtcy9DaXJjdXNPdmVybGF5cyc7XG5pbXBvcnQgeyBTZWVzYXdSaWcgfSBmcm9tICcuLi9zeXN0ZW1zL1NlZXNhd1JpZyc7XG5pbXBvcnQgeyBiaW5kQXV0b1NhdmUsIGdldFNhdmVEYXRhLCBwZXJzaXN0U2F2ZURhdGEgfSBmcm9tICcuLi9zeXN0ZW1zL3N0b3JhZ2UnO1xuXG5pbnRlcmZhY2UgV2VkZ2VCdXR0b24ge1xuICBzeW1ib2w6IENvbXBhcmlzb25TeW1ib2w7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgaG9tZVg6IG51bWJlcjtcbiAgaG9tZVk6IG51bWJlcjtcbiAgZHJhZ2dpbmc6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBDbG93bkJhbGwge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgYnVtcGVkU2Vlc2F3OiBib29sZWFuO1xufVxuXG5leHBvcnQgY2xhc3MgQ2lyY3VzU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGJnITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBlbm5hbnRzITogUGhhc2VyLkdhbWVPYmplY3RzLlRpbGVTcHJpdGU7XG4gIHByaXZhdGUgcmluZ21hc3Rlckdyb3VwITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSByaW5nbWFzdGVyU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLlNwcml0ZTtcbiAgcHJpdmF0ZSByaW5nbWFzdGVySGF0ITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIHByaXZhdGUgc2Vlc2F3ITogU2Vlc2F3UmlnO1xuICBwcml2YXRlIG92ZXJsYXlzITogQ2lyY3VzT3ZlcmxheXM7XG5cbiAgLy8gV2VkZ2UgdHJheSAoPCwgPSwgPilcbiAgcHJpdmF0ZSB0cmF5R3JvdXAhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRyYXlCZyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0cmF5SGludFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB3ZWRnZXM6IFdlZGdlQnV0dG9uW10gPSBbXTtcblxuICAvLyBEeW5hbWljIGNpcmN1cyBzdGFnZSBleHRyYXNcbiAgcHJpdmF0ZSBjbG93bkJhbGxzOiBDbG93bkJhbGxbXSA9IFtdO1xuICBwcml2YXRlIGJhbGxUaW1lciA9IDUuNTtcbiAgcHJpdmF0ZSBkb3ZlU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZG92ZURpciA9IDE7XG4gIHByaXZhdGUgZG92ZVRpbWVyID0gMTE7XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbk1vZGU6IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDM7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSB0aWNrZXRzRWFybmVkVGhpc1J1biA9IDA7XG4gIHByaXZhdGUgY3VycmVudFJvdW5kOiBSb3VuZENoYWxsZW5nZSA9IGdlbmVyYXRlUm91bmQoMSk7XG4gIHByaXZhdGUgdGltZUxlZnQgPSAxODtcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSByb3VuZFJlc29sdmluZyA9IGZhbHNlO1xuICBwcml2YXRlIHBhdXNlZEZvck1vZGFsID0gZmFsc2U7XG4gIHByaXZhdGUgbWFudWFsUGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgcGVuZGluZ05leHRSb3VuZFRpbWVyOiBQaGFzZXIuVGltZS5UaW1lckV2ZW50IHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSBmbG9vclkgPSA2MjA7XG4gIHByaXZhdGUgdW5pdFNjYWxlID0gMTtcbiAgcHJpdmF0ZSB1bnN1YnNjcmliZUF1dG9TYXZlOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ0NpcmN1c1NjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBpbml0KCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuTW9kZSA9ICd0aXRsZSc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMudGlja2V0c0Vhcm5lZFRoaXNSdW4gPSAwO1xuICAgIHRoaXMucm91bmRSZXNvbHZpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnBhdXNlZEZvck1vZGFsID0gZmFsc2U7XG4gICAgdGhpcy5tYW51YWxQYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLmNsb3duQmFsbHMgPSBbXTtcbiAgICB0aGlzLmRvdmVTcHJpdGUgPSBudWxsO1xuICAgIHRoaXMud2VkZ2VzID0gW107XG4gICAgdGhpcy5lbGFwc2VkID0gMDtcbiAgICB0aGlzLmJhbGxUaW1lciA9IDUuNTtcbiAgICB0aGlzLmRvdmVUaW1lciA9IDEwO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyAxLiBCYWNrZ3JvdW5kICYgc3dheWluZyBwYXN0ZWwgcGVubmFudCBiYW5uZXJzXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjaXJjdXNfdGVudCcpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5wZW5uYW50cyA9IHRoaXMuYWRkLnRpbGVTcHJpdGUoMCwgMCwgMjA0OCwgMzYwLCAncGVubmFudF9iYW5uZXJzJykuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoNik7XG5cbiAgICAvLyAyLiBZb3VuZyBSaW5nbWFzdGVyIG9uIGxlZnQgc3RhZ2VcbiAgICB0aGlzLnJpbmdtYXN0ZXJHcm91cCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgxOCk7XG4gICAgdGhpcy5yaW5nbWFzdGVyU3ByaXRlID0gdGhpcy5hZGQuc3ByaXRlKDAsIDAsICdyaW5nbWFzdGVyJykuc2V0T3JpZ2luKDAuNSwgMC45Mik7XG4gICAgdGhpcy5yaW5nbWFzdGVySGF0ID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2NpcmN1c19oYXRzJywgMCkuc2V0T3JpZ2luKDAuNSwgMC43OCk7XG4gICAgdGhpcy5yaW5nbWFzdGVyR3JvdXAuYWRkKFt0aGlzLnJpbmdtYXN0ZXJTcHJpdGUsIHRoaXMucmluZ21hc3RlckhhdF0pO1xuXG4gICAgLy8gMy4gR2lhbnQgV29vZGVuIFNlZXNhdyBSaWdcbiAgICB0aGlzLnNlZXNhdyA9IG5ldyBTZWVzYXdSaWcodGhpcyk7XG4gICAgdGhpcy5zZWVzYXcuc2V0T25BZGp1c3QoKHNpZGUsIGRlbHRhKSA9PiB0aGlzLmhhbmRsZUFkanVzdEJlYXJzKHNpZGUsIGRlbHRhKSk7XG5cbiAgICAvLyA0LiBEcmFnZ2FibGUgJiBDbGlja2FibGUgTG9jay1XZWRnZSBUcmF5ICg8LCA9LCA+KVxuICAgIHRoaXMuY3JlYXRlV2VkZ2VUcmF5KCk7XG5cbiAgICAvLyA1LiBPdmVybGF5cyAoVGl0bGUsIEhVRCwgSGF0IFNob3AsIERvdmUgTXlzdGVyeSwgRW5jb3JlKVxuICAgIHRoaXMub3ZlcmxheXMgPSBuZXcgQ2lyY3VzT3ZlcmxheXModGhpcywge1xuICAgICAgb25TdGFydEdhbWU6ICgpID0+IHRoaXMuc3RhcnRHYW1lKCksXG4gICAgICBvblJlc3RhcnRHYW1lOiAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpLFxuICAgICAgb25IYXRDaGFuZ2VkOiAoaGF0SWQpID0+IHRoaXMuYXBwbHlFcXVpcHBlZEhhdChoYXRJZCksXG4gICAgICBvblRvZ2dsZU11dGU6ICgpID0+IGNpcmN1c0F1ZGlvLnRvZ2dsZU11dGUoKSxcbiAgICAgIG9uRG92ZUFuc3dlcmVkOiAoY29ycmVjdCwgcmV3YXJkKSA9PiB0aGlzLmhhbmRsZURvdmVSZXN1bHQoY29ycmVjdCwgcmV3YXJkKSxcbiAgICAgIG9uTW9kYWxTdGF0ZUNoYW5nZWQ6IChpc09wZW4pID0+IHtcbiAgICAgICAgdGhpcy5wYXVzZWRGb3JNb2RhbCA9IGlzT3BlbjtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICAvLyBBcHBseSBzYXZlZCBoYXRcbiAgICB0aGlzLmFwcGx5RXF1aXBwZWRIYXQoZ2V0U2F2ZURhdGEoKS5lcXVpcHBlZEhhdCk7XG5cbiAgICAvLyBTZXR1cCB0aXRsZSBsaXZlIHByZXZpZXcgYmVhcnNcbiAgICB0aGlzLnNlZXNhdy5zZXRDb3VudHMoMywgMiwgZmFsc2UpO1xuICAgIHRoaXMuc2Vlc2F3LnNldENvdW50QmFkZ2VzVmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5zZWVzYXcuc2V0QWRqdXN0Q29udHJvbHNWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnRyYXlHcm91cC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLm92ZXJsYXlzLnNob3dUaXRsZSgpO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXRzXG4gICAgdGhpcy5zZXR1cEtleWJvYXJkKCk7XG5cbiAgICAvLyBSZXNwb25zaXZlIGxheW91dFxuICAgIHRoaXMuaGFuZGxlUmVzaXplKHRoaXMuc2NhbGUuZ2FtZVNpemUpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplLCB0aGlzKTtcblxuICAgIC8vIEF1dG8tc2F2ZSBsaWZlY3ljbGVcbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSBiaW5kQXV0b1NhdmUoKTtcblxuICAgIC8vIEdsb2JhbCB3aW5kb3cuZ2FtZSBoYW5kbGUgZm9yIGRldGVybWluaXN0aWMgdGVzdGluZyAmIGRlYnVnZ2luZ1xuICAgIHRoaXMucmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTtcblxuICAgIC8vIENsZWFuIHNodXRkb3duXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5oYW5kbGVSZXNpemUsIHRoaXMpO1xuICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlPy4oKTtcbiAgICAgIHRoaXMudW5zdWJzY3JpYmVBdXRvU2F2ZSA9IG51bGw7XG4gICAgICB0aGlzLnBlbmRpbmdOZXh0Um91bmRUaW1lcj8ucmVtb3ZlKCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZVdlZGdlVHJheSgpOiB2b2lkIHtcbiAgICB0aGlzLnRyYXlHcm91cCA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgzOCk7XG4gICAgdGhpcy50cmF5QmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGlzQ29hcnNlID0gdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiYgd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIGNvbnN0IGhpbnRDb3B5ID0gaXNDb2Fyc2VcbiAgICAgID8gJ1RhcCBvciBkcmFnICA8ICA9ICA+ICBvbnRvIHRoZSBmdWxjcnVtIFx1MjAyMiBVc2UgKyAvIFx1MjIxMiB0byBiYWxhbmNlIGJlYXJzISdcbiAgICAgIDogJ0NsaWNrIG9yIGRyYWcgIDwgID0gID4gIGludG8gdGhlIGZ1bGNydW0gKG9yIHByZXNzIFx1MjE5MCBcdTIxOTMgXHUyMTkyKSBcdTIwMjIgVXNlICsgLyBcdTIyMTIgdG8gYWRqdXN0IGJlYXJzJztcbiAgICB0aGlzLnRyYXlIaW50VGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCA0OCwgaGludENvcHksIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNHB4JyxcbiAgICAgICAgY29sb3I6IEhFWC5jcmVhbSxcbiAgICAgICAgc3Ryb2tlOiBIRVguaW5rLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy50cmF5R3JvdXAuYWRkKFt0aGlzLnRyYXlCZywgdGhpcy50cmF5SGludFRleHRdKTtcblxuICAgIGNvbnN0IHN5bWJvbHM6IENvbXBhcmlzb25TeW1ib2xbXSA9IFsnPCcsICc9JywgJz4nXTtcbiAgICBjb25zdCBjb2xvcnMgPSBbQ09MT1JTLmdvbGRCcmlnaHQsIENPTE9SUy5taW50LCBDT0xPUlMuZ29sZEJyaWdodF07XG5cbiAgICBzeW1ib2xzLmZvckVhY2goKHN5bSwgaSkgPT4ge1xuICAgICAgY29uc3QgaG9tZVggPSAoaSAtIDEpICogMTAyO1xuICAgICAgY29uc3QgaG9tZVkgPSAtMjtcbiAgICAgIGNvbnN0IGMgPSB0aGlzLmFkZC5jb250YWluZXIoaG9tZVgsIGhvbWVZKS5zZXREZXB0aCg0Mik7XG4gICAgICBjb25zdCBiZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjb25zdCBkcmF3V2VkZ2UgPSAoaGlnaGxpZ2h0OiBib29sZWFuKSA9PiB7XG4gICAgICAgIGJnLmNsZWFyKCk7XG4gICAgICAgIGJnLmZpbGxTdHlsZShDT0xPUlMuaW5rLCAwLjM4KTtcbiAgICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC0zNiwgLTMwLCA3MiwgNjgsIDE2KTtcbiAgICAgICAgYmcuZmlsbFN0eWxlKGNvbG9yc1tpXSwgMSk7XG4gICAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtMzYsIC0zNCwgNzIsIDY4LCAxNik7XG4gICAgICAgIGJnLmxpbmVTdHlsZSg0LCBoaWdobGlnaHQgPyBDT0xPUlMuY3JpbXNvbiA6IENPTE9SUy5pbmssIDEpO1xuICAgICAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtMzYsIC0zNCwgNzIsIDY4LCAxNik7XG4gICAgICB9O1xuICAgICAgZHJhd1dlZGdlKGZhbHNlKTtcblxuICAgICAgY29uc3QgdHh0ID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgLTEsIHN5bSwge1xuICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnNDJweCcsXG4gICAgICAgICAgY29sb3I6IEhFWC5pbmssXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgICAgYy5hZGQoW2JnLCB0eHRdKTtcbiAgICAgIGMuc2V0U2l6ZSg3NiwgNzIpO1xuICAgICAgYy5zZXRJbnRlcmFjdGl2ZSh7IHVzZUhhbmRDdXJzb3I6IHRydWUsIGRyYWdnYWJsZTogdHJ1ZSB9KTtcblxuICAgICAgY29uc3Qgd2I6IFdlZGdlQnV0dG9uID0geyBzeW1ib2w6IHN5bSwgY29udGFpbmVyOiBjLCBob21lWCwgaG9tZVksIGRyYWdnaW5nOiBmYWxzZSB9O1xuICAgICAgdGhpcy53ZWRnZXMucHVzaCh3Yik7XG4gICAgICB0aGlzLnRyYXlHcm91cC5hZGQoYyk7XG5cbiAgICAgIGxldCBkb3duWCA9IDA7XG4gICAgICBsZXQgZG93blkgPSAwO1xuXG4gICAgICBjLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXdXZWRnZSh0cnVlKSk7XG4gICAgICBjLm9uKCdwb2ludGVyb3V0JywgKCkgPT4ge1xuICAgICAgICBpZiAoIXdiLmRyYWdnaW5nKSBkcmF3V2VkZ2UoZmFsc2UpO1xuICAgICAgfSk7XG5cbiAgICAgIGMub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIGNpcmN1c0F1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGRvd25YID0gcG9pbnRlci54O1xuICAgICAgICBkb3duWSA9IHBvaW50ZXIueTtcbiAgICAgIH0pO1xuXG4gICAgICBjLm9uKCdkcmFnc3RhcnQnLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnJvdW5kUmVzb2x2aW5nIHx8IHRoaXMucGF1c2VkRm9yTW9kYWwpIHJldHVybjtcbiAgICAgICAgd2IuZHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgICBjLnNldERlcHRoKDQ4KTtcbiAgICAgICAgZHJhd1dlZGdlKHRydWUpO1xuICAgICAgfSk7XG5cbiAgICAgIGMub24oJ2RyYWcnLCAoX3BvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyLCBkcmFnWDogbnVtYmVyLCBkcmFnWTogbnVtYmVyKSA9PiB7XG4gICAgICAgIGlmICghd2IuZHJhZ2dpbmcpIHJldHVybjtcbiAgICAgICAgYy5zZXRQb3NpdGlvbihkcmFnWCwgZHJhZ1kpO1xuICAgICAgICBjb25zdCB3b3JsZFBvcyA9IHRoaXMudHJheUdyb3VwLmdldFdvcmxkVHJhbnNmb3JtTWF0cml4KCkudHJhbnNmb3JtUG9pbnQoZHJhZ1gsIGRyYWdZKTtcbiAgICAgICAgY29uc3QgZnVsY3J1bSA9IHRoaXMuc2Vlc2F3LmdldEZ1bGNydW1Qb2ludCgpO1xuICAgICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih3b3JsZFBvcy54LCB3b3JsZFBvcy55LCBmdWxjcnVtLngsIGZ1bGNydW0ueSk7XG4gICAgICAgIHRoaXMuc2Vlc2F3LnNldEtleWhvbGVIaWdobGlnaHQoZGlzdCA8IDExNSAqIHRoaXMudW5pdFNjYWxlKTtcbiAgICAgIH0pO1xuXG4gICAgICBjLm9uKCdkcmFnZW5kJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIGNvbnN0IG1vdmVkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbihkb3duWCwgZG93blksIHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgICAgY29uc3Qgd29ybGRQb3MgPSB0aGlzLnRyYXlHcm91cC5nZXRXb3JsZFRyYW5zZm9ybU1hdHJpeCgpLnRyYW5zZm9ybVBvaW50KGMueCwgYy55KTtcbiAgICAgICAgY29uc3QgZnVsY3J1bSA9IHRoaXMuc2Vlc2F3LmdldEZ1bGNydW1Qb2ludCgpO1xuICAgICAgICBjb25zdCBkaXN0ID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbih3b3JsZFBvcy54LCB3b3JsZFBvcy55LCBmdWxjcnVtLngsIGZ1bGNydW0ueSk7XG5cbiAgICAgICAgd2IuZHJhZ2dpbmcgPSBmYWxzZTtcbiAgICAgICAgZHJhd1dlZGdlKGZhbHNlKTtcbiAgICAgICAgdGhpcy5zZWVzYXcuc2V0S2V5aG9sZUhpZ2hsaWdodChmYWxzZSk7XG5cbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnJvdW5kUmVzb2x2aW5nICYmICF0aGlzLnBhdXNlZEZvck1vZGFsKSB7XG4gICAgICAgICAgLy8gRWl0aGVyIGRyb3BwZWQgbmVhciBmdWxjcnVtIE9SIHRhcHBlZC9jbGlja2VkIGRpcmVjdGx5IVxuICAgICAgICAgIGlmIChkaXN0IDwgMTMwICogdGhpcy51bml0U2NhbGUgfHwgbW92ZWQgPCAxOCkge1xuICAgICAgICAgICAgdGhpcy5zdWJtaXRXZWRnZShzeW0pO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFJldHVybiBzbW9vdGhseSB0byBob21lIHNsb3RcbiAgICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiBjLFxuICAgICAgICAgIHg6IHdiLmhvbWVYLFxuICAgICAgICAgIHk6IHdiLmhvbWVZLFxuICAgICAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICAgICAgZWFzZTogJ0JhY2suZWFzZU91dCcsXG4gICAgICAgIH0pO1xuICAgICAgfSk7XG5cbiAgICAgIC8vIEFsc28gc3VwcG9ydCBjbGVhbiBjbGljayBpZiBkcmFnIGRvZXNuJ3QgZmlyZVxuICAgICAgYy5vbigncG9pbnRlcnVwJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICAgIGNvbnN0IG1vdmVkID0gUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbihkb3duWCwgZG93blksIHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgICAgaWYgKG1vdmVkIDwgMTAgJiYgIXdiLmRyYWdnaW5nICYmIHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnICYmICF0aGlzLnJvdW5kUmVzb2x2aW5nICYmICF0aGlzLnBhdXNlZEZvck1vZGFsKSB7XG4gICAgICAgICAgdGhpcy5zdWJtaXRXZWRnZShzeW0pO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc2V0dXBLZXlib2FyZCgpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bicsIChldjogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3RpdGxlJyAmJiAoZXYuY29kZSA9PT0gJ1NwYWNlJyB8fCBldi5jb2RlID09PSAnRW50ZXInKSkge1xuICAgICAgICBjaXJjdXNBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycgfHwgdGhpcy5yb3VuZFJlc29sdmluZyB8fCB0aGlzLnBhdXNlZEZvck1vZGFsKSByZXR1cm47XG5cbiAgICAgIGlmIChldi5jb2RlID09PSAnQXJyb3dMZWZ0JyB8fCBldi5rZXkgPT09ICc8JyB8fCBldi5rZXkgPT09ICcsJykge1xuICAgICAgICB0aGlzLnN1Ym1pdFdlZGdlKCc8Jyk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdBcnJvd0Rvd24nIHx8IGV2LmtleSA9PT0gJz0nIHx8IGV2LmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgdGhpcy5zdWJtaXRXZWRnZSgnPScpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnQXJyb3dSaWdodCcgfHwgZXYua2V5ID09PSAnPicgfHwgZXYua2V5ID09PSAnLicpIHtcbiAgICAgICAgdGhpcy5zdWJtaXRXZWRnZSgnPicpO1xuICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICdxJyB8fCBldi5rZXkgPT09ICdRJykge1xuICAgICAgICB0aGlzLmhhbmRsZUFkanVzdEJlYXJzKCdsZWZ0JywgLTEpO1xuICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICd3JyB8fCBldi5rZXkgPT09ICdXJykge1xuICAgICAgICB0aGlzLmhhbmRsZUFkanVzdEJlYXJzKCdsZWZ0JywgMSk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ28nIHx8IGV2LmtleSA9PT0gJ08nKSB7XG4gICAgICAgIHRoaXMuaGFuZGxlQWRqdXN0QmVhcnMoJ3JpZ2h0JywgLTEpO1xuICAgICAgfSBlbHNlIGlmIChldi5rZXkgPT09ICdwJyB8fCBldi5rZXkgPT09ICdQJykge1xuICAgICAgICB0aGlzLmhhbmRsZUFkanVzdEJlYXJzKCdyaWdodCcsIDEpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBhcHBseUVxdWlwcGVkSGF0KGhhdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBoYXQgPSBIQVRTLmZpbmQoKGgpID0+IGguaWQgPT09IGhhdElkKSA/PyBIQVRTWzFdO1xuICAgIHRoaXMuc2Vlc2F3LnNldEVxdWlwcGVkSGF0KGhhdC5pZCk7XG4gICAgaWYgKGhhdC5mcmFtZSA8IDApIHtcbiAgICAgIHRoaXMucmluZ21hc3RlckhhdC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5yaW5nbWFzdGVySGF0LnNldFZpc2libGUodHJ1ZSk7XG4gICAgICB0aGlzLnJpbmdtYXN0ZXJIYXQuc2V0RnJhbWUoaGF0LmZyYW1lKTtcbiAgICAgIHRoaXMucmluZ21hc3RlckhhdC5zZXRTY2FsZShoYXQuc2NhbGVSaW5nbWFzdGVyICogdGhpcy51bml0U2NhbGUpO1xuICAgICAgdGhpcy5yaW5nbWFzdGVySGF0LnNldFBvc2l0aW9uKC0yICogdGhpcy51bml0U2NhbGUsIGhhdC5vZmZzZXRZUmluZ21hc3RlciAqIHRoaXMudW5pdFNjYWxlKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSBNYXRoLm1heCgzMjAsIGdhbWVTaXplLndpZHRoKTtcbiAgICBjb25zdCBoID0gTWF0aC5tYXgoMjgwLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIGNvbnN0IGNvbXBhY3QgPSB3IDwgOTAwIHx8IGggPCA0NTA7XG5cbiAgICAvLyBDb3Zlci1maXQgYmFja2dyb3VuZCBwcmVzZXJ2aW5nIGFzcGVjdCByYXRpb1xuICAgIGNvbnN0IGJnU2NhbGUgPSBNYXRoLm1heCh3IC8gMjA0OCwgaCAvIDEwMjQpO1xuICAgIHRoaXMuYmcuc2V0UG9zaXRpb24odyAvIDIsIGggLyAyKS5zZXRTY2FsZShiZ1NjYWxlKTtcblxuICAgIC8vIFBlbm5hbnRzIGFsb25nIHRvcCBlZGdlXG4gICAgY29uc3QgcGVubmFudFNjYWxlID0gY29tcGFjdCA/IDAuMzIgOiAwLjQyO1xuICAgIHRoaXMucGVubmFudHMuc2V0UG9zaXRpb24odyAvIDIsIC02KS5zZXRTaXplKHcgLyBwZW5uYW50U2NhbGUgKyA2NCwgNTYwKS5zZXRTY2FsZShwZW5uYW50U2NhbGUpO1xuXG4gICAgLy8gUmVzcG9uc2l2ZSBzY2FsZSBmYWN0b3IgZm9yIHN0YWdlIHByb3BzXG4gICAgdGhpcy51bml0U2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLm1pbih3IC8gMTEyMCwgaCAvIDY2MCksIDAuNTYsIDEuMTUpO1xuICAgIHRoaXMuZmxvb3JZID0gaCAqIDAuODQ7XG5cbiAgICAvLyBTZWVzYXcgc2l0cyBoZXJvaWNhbGx5IGluIGNlbnRlclxuICAgIGNvbnN0IHBpdm90WCA9IHcgKiAwLjUzO1xuICAgIGNvbnN0IHBpdm90WSA9IGNvbXBhY3QgPyBoICogMC41MSA6IGggKiAwLjU0O1xuICAgIHRoaXMuc2Vlc2F3LmxheW91dChwaXZvdFgsIHBpdm90WSwgdGhpcy51bml0U2NhbGUpO1xuXG4gICAgLy8gUmluZ21hc3RlciBzdGFuZHMgcHJvdWRseSBvbiBsZWZ0IHNpZGUgb2YgY2lyY3VzIHJpbmdcbiAgICBjb25zdCBybVggPSBNYXRoLm1heCg2NiAqIHRoaXMudW5pdFNjYWxlLCBwaXZvdFggLSAzMzUgKiB0aGlzLnVuaXRTY2FsZSk7XG4gICAgY29uc3Qgcm1ZID0gY29tcGFjdCA/IGggKiAwLjc4IDogaCAqIDAuODE7XG4gICAgdGhpcy5yaW5nbWFzdGVyR3JvdXAuc2V0UG9zaXRpb24ocm1YLCBybVkpO1xuICAgIHRoaXMucmluZ21hc3RlclNwcml0ZS5zZXRTY2FsZSgwLjM4ICogdGhpcy51bml0U2NhbGUpO1xuICAgIHRoaXMuYXBwbHlFcXVpcHBlZEhhdChnZXRTYXZlRGF0YSgpLmVxdWlwcGVkSGF0KTtcblxuICAgIC8vIFdlZGdlIHRyYXkgYW5jaG9yZWQgbmVhdGx5IGF0IGJvdHRvbSBjZW50ZXJcbiAgICBjb25zdCB0cmF5WSA9IGggLSAoY29tcGFjdCA/IDY0IDogNzgpO1xuICAgIHRoaXMudHJheUdyb3VwLnNldFBvc2l0aW9uKHcgKiAwLjUzLCB0cmF5WSkuc2V0U2NhbGUoY29tcGFjdCA/IDAuNzYgOiAwLjk1KTtcbiAgICB0aGlzLnRyYXlCZy5jbGVhcigpO1xuICAgIHRoaXMudHJheUJnLmZpbGxTdHlsZShDT0xPUlMud29vZERhcmssIDAuOTIpO1xuICAgIHRoaXMudHJheUJnLmZpbGxSb3VuZGVkUmVjdCgtMTcwLCAtNDYsIDM0MCwgODYsIDIyKTtcbiAgICB0aGlzLnRyYXlCZy5saW5lU3R5bGUoNCwgQ09MT1JTLmdvbGQsIDEpO1xuICAgIHRoaXMudHJheUJnLnN0cm9rZVJvdW5kZWRSZWN0KC0xNzAsIC00NiwgMzQwLCA4NiwgMjIpO1xuXG4gICAgdGhpcy5vdmVybGF5cy5sYXlvdXQodywgaCk7XG4gIH1cblxuICBwdWJsaWMgc3RhcnRHYW1lKCk6IHZvaWQge1xuICAgIHRoaXMucGVuZGluZ05leHRSb3VuZFRpbWVyPy5yZW1vdmUoKTtcbiAgICB0aGlzLnNjcmVlbk1vZGUgPSAncGxheWluZyc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMudGlja2V0c0Vhcm5lZFRoaXNSdW4gPSAwO1xuICAgIHRoaXMucm91bmRSZXNvbHZpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnBhdXNlZEZvck1vZGFsID0gZmFsc2U7XG4gICAgdGhpcy5iYWxsVGltZXIgPSA0LjU7XG4gICAgdGhpcy5kb3ZlVGltZXIgPSA5O1xuXG4gICAgdGhpcy5vdmVybGF5cy5zaG93UGxheWluZygpO1xuICAgIHRoaXMuc2Vlc2F3LnNldENvdW50QmFkZ2VzVmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnNlZXNhdy5zZXRBZGp1c3RDb250cm9sc1Zpc2libGUodHJ1ZSk7XG4gICAgdGhpcy50cmF5R3JvdXAuc2V0VmlzaWJsZSh0cnVlKTtcblxuICAgIHRoaXMuc3RhcnRSb3VuZCgxKTtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnRSb3VuZChyb3VuZE51bWJlcjogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5yb3VuZFJlc29sdmluZyA9IGZhbHNlO1xuICAgIHRoaXMuY3VycmVudFJvdW5kID0gZ2VuZXJhdGVSb3VuZChyb3VuZE51bWJlcik7XG4gICAgdGhpcy50aW1lTGVmdCA9IHRoaXMuY3VycmVudFJvdW5kLnRpbWVMaW1pdDtcblxuICAgIHRoaXMuc2Vlc2F3LnNldENvdW50cyh0aGlzLmN1cnJlbnRSb3VuZC5sZWZ0Q291bnQsIHRoaXMuY3VycmVudFJvdW5kLnJpZ2h0Q291bnQsIHRydWUpO1xuICAgIHRoaXMucmluZ21hc3RlclNwcml0ZS5zdG9wKCk7XG4gICAgdGhpcy5yaW5nbWFzdGVyU3ByaXRlLnNldFRleHR1cmUoJ3JpbmdtYXN0ZXInKTtcblxuICAgIHRoaXMub3ZlcmxheXMudXBkYXRlSHVkKFxuICAgICAgdGhpcy5zY29yZSxcbiAgICAgIHRoaXMubGl2ZXMsXG4gICAgICBnZXRTYXZlRGF0YSgpLnRpY2tldHMsXG4gICAgICB0aGlzLmN1cnJlbnRSb3VuZC5yb3VuZE51bWJlcixcbiAgICAgIHRoaXMuY3VycmVudFJvdW5kLm1vZGUsXG4gICAgICB0aGlzLnRpbWVMZWZ0LFxuICAgICAgdGhpcy5jdXJyZW50Um91bmQudGltZUxpbWl0XG4gICAgKTtcblxuICAgIGlmICh0aGlzLmN1cnJlbnRSb3VuZC5tb2RlID09PSAnZXF1YWxpemUnKSB7XG4gICAgICB0aGlzLm92ZXJsYXlzLnNob3dUb2FzdCgnRVFVQUxJWkUgUk9VTkQhIFVzZSArIC8gXHUyMjEyIHRoZW4gbG9jayA9JywgQ09MT1JTLm1pbnREYXJrKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaGFuZGxlQWRqdXN0QmVhcnMoc2lkZTogJ2xlZnQnIHwgJ3JpZ2h0JywgZGVsdGE6IDEgfCAtMSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnJvdW5kUmVzb2x2aW5nIHx8IHRoaXMucGF1c2VkRm9yTW9kYWwpIHJldHVybjtcbiAgICBjb25zdCBjaGFuZ2VkID0gdGhpcy5zZWVzYXcuYWRqdXN0U2lkZShzaWRlLCBkZWx0YSk7XG4gICAgaWYgKGNoYW5nZWQpIHtcbiAgICAgIGNpcmN1c0F1ZGlvLnBsYXlTZngoJ2NyZWFrJywgMC40NSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHN1Ym1pdFdlZGdlKHN5bWJvbDogQ29tcGFyaXNvblN5bWJvbCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnJvdW5kUmVzb2x2aW5nIHx8IHRoaXMucGF1c2VkRm9yTW9kYWwpIHJldHVybjtcblxuICAgIGNvbnN0IGxlZnQgPSB0aGlzLnNlZXNhdy5sZWZ0Q291bnQ7XG4gICAgY29uc3QgcmlnaHQgPSB0aGlzLnNlZXNhdy5yaWdodENvdW50O1xuICAgIGNvbnN0IHRydWVTeW0gPSBnZXRUcnVlU3ltYm9sKGxlZnQsIHJpZ2h0KTtcblxuICAgIC8vIEluIEVxdWFsaXplIHNwb3RsaWdodCByb3VuZHMsIGdlbnRseSBndWlkZSBwbGF5ZXJzIGlmIHRoZXkgdHJ5IDwgb3IgPiBiZWZvcmUgZXF1YWxpemluZyxcbiAgICAvLyBPUiBhY2NlcHQgdHJ1ZSBjb21wYXJpc29uIGlmIHRoZXkgZXF1YWxpemVkIHRvID0hXG4gICAgaWYgKHRoaXMuY3VycmVudFJvdW5kLm1vZGUgPT09ICdlcXVhbGl6ZScgJiYgc3ltYm9sICE9PSAnPScpIHtcbiAgICAgIGlmIChzeW1ib2wgPT09IHRydWVTeW0pIHtcbiAgICAgICAgdGhpcy5vdmVybGF5cy5zaG93VG9hc3QoJ1VzZSArIC8gXHUyMjEyIHRvIG1ha2UgYm90aCBzaWRlcyBFUVVBTCwgdGhlbiBsb2NrID0nLCBDT0xPUlMud29vZERhcmspO1xuICAgICAgICBjaXJjdXNBdWRpby5wbGF5U2Z4KCdib2luZycsIDAuNjUpO1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yb3VuZFJlc29sdmluZyA9IHRydWU7XG5cbiAgICBpZiAoc3ltYm9sID09PSB0cnVlU3ltKSB7XG4gICAgICAvLyBTVUNDRVNTIVxuICAgICAgY2lyY3VzQXVkaW8ucGxheVNmeCgnd2VkZ2VfbG9jaycsIDAuOSk7XG4gICAgICBjaXJjdXNBdWRpby5wbGF5U2Z4KCdmYW5mYXJlJywgMC44NSk7XG4gICAgICB0aGlzLnNlZXNhdy5sb2NrU3VjY2VzcyhzeW1ib2wpO1xuICAgICAgdGhpcy5yaW5nbWFzdGVyU3ByaXRlLnBsYXkoJ3JpbmdtYXN0ZXJfY2hlZXInLCB0cnVlKTtcblxuICAgICAgdGhpcy5zdHJlYWsgKz0gMTtcbiAgICAgIGNvbnN0IGJvbnVzID0gMTAwICsgTWF0aC5taW4oNSwgdGhpcy5zdHJlYWspICogMjUgKyBNYXRoLmNlaWwodGhpcy50aW1lTGVmdCkgKiA1O1xuICAgICAgdGhpcy5zY29yZSArPSBib251cztcbiAgICAgIGNvbnN0IHRpY2tldHNXb24gPSB0aGlzLmN1cnJlbnRSb3VuZC5tb2RlID09PSAnZXF1YWxpemUnID8gNCA6IDIgKyAodGhpcy5zdHJlYWsgPj0gMyA/IDEgOiAwKTtcbiAgICAgIHRoaXMudGlja2V0c0Vhcm5lZFRoaXNSdW4gKz0gdGlja2V0c1dvbjtcblxuICAgICAgY29uc3Qgc2F2ZSA9IGdldFNhdmVEYXRhKCk7XG4gICAgICBwZXJzaXN0U2F2ZURhdGEoe1xuICAgICAgICB0aWNrZXRzOiBzYXZlLnRpY2tldHMgKyB0aWNrZXRzV29uLFxuICAgICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHNhdmUuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKSxcbiAgICAgICAgYmVzdFN0cmVhazogTWF0aC5tYXgoc2F2ZS5iZXN0U3RyZWFrLCB0aGlzLnN0cmVhayksXG4gICAgICAgIHJvdW5kc1NvbHZlZDogc2F2ZS5yb3VuZHNTb2x2ZWQgKyAxLFxuICAgICAgfSk7XG5cbiAgICAgIHRoaXMuc3Bhd25TdGFyQ29uZmV0dGkoKTtcbiAgICAgIHRoaXMub3ZlcmxheXMuc2hvd1RvYXN0KGAke2xlZnR9ICR7c3ltYm9sfSAke3JpZ2h0fSAgQlJBVk8hICske3RpY2tldHNXb259IFRpY2tldHNgLCBDT0xPUlMubWludERhcmspO1xuICAgICAgdGhpcy5vdmVybGF5cy51cGRhdGVIdWQoXG4gICAgICAgIHRoaXMuc2NvcmUsXG4gICAgICAgIHRoaXMubGl2ZXMsXG4gICAgICAgIGdldFNhdmVEYXRhKCkudGlja2V0cyxcbiAgICAgICAgdGhpcy5jdXJyZW50Um91bmQucm91bmROdW1iZXIsXG4gICAgICAgIHRoaXMuY3VycmVudFJvdW5kLm1vZGUsXG4gICAgICAgIHRoaXMudGltZUxlZnQsXG4gICAgICAgIHRoaXMuY3VycmVudFJvdW5kLnRpbWVMaW1pdFxuICAgICAgKTtcblxuICAgICAgdGhpcy5wZW5kaW5nTmV4dFJvdW5kVGltZXIgPSB0aGlzLnRpbWUuZGVsYXllZENhbGwoMjEwMCwgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW5Nb2RlID09PSAncGxheWluZycpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0Um91bmQodGhpcy5jdXJyZW50Um91bmQucm91bmROdW1iZXIgKyAxKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIFdST05HIFNZTUJPTCBcdTIwMTQgQkVBTSBUSVBTICYgQkVBUlMgVFVNQkxFIVxuICAgICAgY2lyY3VzQXVkaW8ucGxheVNmeCgndHVtYmxlJywgMC45KTtcbiAgICAgIHRoaXMuc2Vlc2F3LnRyaWdnZXJXcm9uZ1NwaWxsKHN5bWJvbCk7XG4gICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgICB0aGlzLmxpdmVzIC09IDE7XG5cbiAgICAgIGNvbnN0IGhpbnQgPVxuICAgICAgICB0cnVlU3ltID09PSAnPSdcbiAgICAgICAgICA/IGAke2xlZnR9ID0gJHtyaWdodH0gXHUyMDE0IEJvdGggc2lkZXMgYXJlIGVxdWFsIWBcbiAgICAgICAgICA6IHRydWVTeW0gPT09ICc+J1xuICAgICAgICAgICAgPyBgJHtsZWZ0fSA+ICR7cmlnaHR9IFx1MjAxNCBMZWZ0IHNpZGUgaGFzIG1vcmUhYFxuICAgICAgICAgICAgOiBgJHtsZWZ0fSA8ICR7cmlnaHR9IFx1MjAxNCBSaWdodCBzaWRlIGhhcyBtb3JlIWA7XG5cbiAgICAgIHRoaXMub3ZlcmxheXMuc2hvd1RvYXN0KGBXSE9BISAke2hpbnR9YCwgQ09MT1JTLmNyaW1zb24pO1xuICAgICAgdGhpcy5vdmVybGF5cy51cGRhdGVIdWQoXG4gICAgICAgIHRoaXMuc2NvcmUsXG4gICAgICAgIHRoaXMubGl2ZXMsXG4gICAgICAgIGdldFNhdmVEYXRhKCkudGlja2V0cyxcbiAgICAgICAgdGhpcy5jdXJyZW50Um91bmQucm91bmROdW1iZXIsXG4gICAgICAgIHRoaXMuY3VycmVudFJvdW5kLm1vZGUsXG4gICAgICAgIHRoaXMudGltZUxlZnQsXG4gICAgICAgIHRoaXMuY3VycmVudFJvdW5kLnRpbWVMaW1pdFxuICAgICAgKTtcblxuICAgICAgdGhpcy5wZW5kaW5nTmV4dFJvdW5kVGltZXIgPSB0aGlzLnRpbWUuZGVsYXllZENhbGwoMjAwMCwgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICAgICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgICAgIHRoaXMudHJpZ2dlckdhbWVPdmVyKCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zdGFydFJvdW5kKHRoaXMuY3VycmVudFJvdW5kLnJvdW5kTnVtYmVyKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyR2FtZU92ZXIoKTogdm9pZCB7XG4gICAgdGhpcy5zY3JlZW5Nb2RlID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnRyYXlHcm91cC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLnNlZXNhdy5zZXRBZGp1c3RDb250cm9sc1Zpc2libGUoZmFsc2UpO1xuXG4gICAgY29uc3Qgc2F2ZSA9IGdldFNhdmVEYXRhKCk7XG4gICAgY29uc3QgaGlnaCA9IE1hdGgubWF4KHNhdmUuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICBwZXJzaXN0U2F2ZURhdGEoeyBoaWdoU2NvcmU6IGhpZ2ggfSk7XG4gICAgdGhpcy5vdmVybGF5cy5zaG93R2FtZU92ZXIodGhpcy5zY29yZSwgaGlnaCwgdGhpcy50aWNrZXRzRWFybmVkVGhpc1J1bik7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3RhckNvbmZldHRpKCk6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9ycyA9IFtDT0xPUlMuZ29sZEJyaWdodCwgQ09MT1JTLmNyaW1zb24sIENPTE9SUy5taW50LCBDT0xPUlMuc2t5LCBDT0xPUlMucm9zZV07XG4gICAgY29uc3QgcGl2b3QgPSB0aGlzLnNlZXNhdy5nZXRGdWxjcnVtUG9pbnQoKTtcbiAgICBjb25zdCBlbWl0dGVycyA9IFtwaXZvdC54IC0gMTYwICogdGhpcy51bml0U2NhbGUsIHBpdm90LngsIHBpdm90LnggKyAxNjAgKiB0aGlzLnVuaXRTY2FsZV07XG5cbiAgICBmb3IgKGNvbnN0IGV4IG9mIGVtaXR0ZXJzKSB7XG4gICAgICBjb25zdCBwMSA9IHRoaXMuYWRkLnBhcnRpY2xlcyhleCwgcGl2b3QueSAtIDQwICogdGhpcy51bml0U2NhbGUsICdzdGFyX3BhcnRpY2xlJywge1xuICAgICAgICBzcGVlZDogeyBtaW46IDEzMCwgbWF4OiAzMjAgfSxcbiAgICAgICAgYW5nbGU6IHsgbWluOiAyMTUsIG1heDogMzI1IH0sXG4gICAgICAgIHNjYWxlOiB7IHN0YXJ0OiAwLjcgKiB0aGlzLnVuaXRTY2FsZSwgZW5kOiAwIH0sXG4gICAgICAgIGdyYXZpdHlZOiA0MjAsXG4gICAgICAgIGxpZmVzcGFuOiAxMTUwLFxuICAgICAgICB0aW50OiBjb2xvcnMsXG4gICAgICAgIHJvdGF0ZTogeyBtaW46IDAsIG1heDogMzYwIH0sXG4gICAgICAgIGVtaXR0aW5nOiBmYWxzZSxcbiAgICAgIH0pO1xuICAgICAgcDEuc2V0RGVwdGgoNTIpO1xuICAgICAgcDEuZXhwbG9kZSgxNCk7XG4gICAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMTMwMCwgKCkgPT4gcDEuZGVzdHJveSgpKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc3Bhd25DbG93bkJhbGwoKTogdm9pZCB7XG4gICAgY29uc3QgZnJvbUxlZnQgPSBNYXRoLnJhbmRvbSgpIDwgMC41O1xuICAgIGNvbnN0IHN0YXJ0WCA9IGZyb21MZWZ0ID8gLTQwIDogdGhpcy5zY2FsZS53aWR0aCArIDQwO1xuICAgIGNvbnN0IHN0YXJ0WSA9IHRoaXMuZmxvb3JZIC0gOTAgKiB0aGlzLnVuaXRTY2FsZTtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZShzdGFydFgsIHN0YXJ0WSwgJ2Nsb3duX2JhbGwnKS5zZXRTY2FsZSgwLjI0ICogdGhpcy51bml0U2NhbGUpLnNldERlcHRoKDMwKTtcbiAgICBzcHJpdGUuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgY29uc3QgYmFsbDogQ2xvd25CYWxsID0ge1xuICAgICAgc3ByaXRlLFxuICAgICAgdng6IChmcm9tTGVmdCA/IDEgOiAtMSkgKiAoMTY1ICsgTWF0aC5yYW5kb20oKSAqIDU1KSAqIHRoaXMudW5pdFNjYWxlLFxuICAgICAgdnk6IC0yMjAgKiB0aGlzLnVuaXRTY2FsZSxcbiAgICAgIGJ1bXBlZFNlZXNhdzogZmFsc2UsXG4gICAgfTtcblxuICAgIHNwcml0ZS5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBjaXJjdXNBdWRpby5wbGF5U2Z4KCdib2luZycsIDAuODUpO1xuICAgICAgY2lyY3VzQXVkaW8ucGxheVNmeCgndGlja2V0JywgMC43KTtcbiAgICAgIGJhbGwudnkgPSAtMzQwICogdGhpcy51bml0U2NhbGU7XG4gICAgICBiYWxsLnZ4ICo9IC0xLjE7XG4gICAgICBjb25zdCBzYXZlID0gZ2V0U2F2ZURhdGEoKTtcbiAgICAgIHBlcnNpc3RTYXZlRGF0YSh7IHRpY2tldHM6IHNhdmUudGlja2V0cyArIDEgfSk7XG4gICAgICB0aGlzLnRpY2tldHNFYXJuZWRUaGlzUnVuICs9IDE7XG4gICAgICB0aGlzLm92ZXJsYXlzLnNob3dUb2FzdCgnQk9JTkchICsxIEJvbnVzIFRpY2tldCEnLCBDT0xPUlMuZ29sZCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNsb3duQmFsbHMucHVzaChiYWxsKTtcbiAgfVxuXG4gIHB1YmxpYyBzcGF3bk15c3RlcnlEb3ZlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmRvdmVTcHJpdGUpIHJldHVybjtcbiAgICBjb25zdCBmcm9tTGVmdCA9IE1hdGgucmFuZG9tKCkgPCAwLjU7XG4gICAgdGhpcy5kb3ZlRGlyID0gZnJvbUxlZnQgPyAxIDogLTE7XG4gICAgY29uc3Qgc3RhcnRYID0gZnJvbUxlZnQgPyAtNjAgOiB0aGlzLnNjYWxlLndpZHRoICsgNjA7XG4gICAgY29uc3QgeSA9IHRoaXMuc2NhbGUuaGVpZ2h0ICogMC4yMTtcblxuICAgIGNvbnN0IGRvdmUgPSB0aGlzLmFkZC5zcHJpdGUoc3RhcnRYLCB5LCAnY2lyY3VzX2RvdmVfZmx5Jykuc2V0U2NhbGUoMC4yNCAqIHRoaXMudW5pdFNjYWxlKS5zZXREZXB0aCg0NSk7XG4gICAgZG92ZS5zZXRGbGlwWCghZnJvbUxlZnQpO1xuICAgIGRvdmUucGxheSgnZG92ZV9mbHknKTtcbiAgICBkb3ZlLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIGNpcmN1c0F1ZGlvLnBsYXlTZngoJ2RvdmVfY29vJywgMC44NSk7XG4gICAgdGhpcy5vdmVybGF5cy5zaG93VG9hc3QoJ1RhcCB0aGUgRmx5aW5nIERvdmUgZm9yICs1IEJvbnVzIFRpY2tldHMhJywgQ09MT1JTLnNreSk7XG5cbiAgICBkb3ZlLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZEZvck1vZGFsKSByZXR1cm47XG4gICAgICBjaXJjdXNBdWRpby5wbGF5U2Z4KCdkb3ZlX2NvbycsIDAuOSk7XG4gICAgICB0aGlzLmRvdmVTcHJpdGU/LmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuZG92ZVNwcml0ZSA9IG51bGw7XG4gICAgICBjb25zdCBxID0gZ2VuZXJhdGVEb3ZlUXVlc3Rpb24odGhpcy5jdXJyZW50Um91bmQucm91bmROdW1iZXIpO1xuICAgICAgdGhpcy5vdmVybGF5cy5vcGVuRG92ZU1vZGFsKHEpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5kb3ZlU3ByaXRlID0gZG92ZTtcbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlRG92ZVJlc3VsdChjb3JyZWN0OiBib29sZWFuLCByZXdhcmQ6IG51bWJlcik6IHZvaWQge1xuICAgIGlmIChjb3JyZWN0KSB7XG4gICAgICBjaXJjdXNBdWRpby5wbGF5U2Z4KCdmYW5mYXJlJywgMC44NSk7XG4gICAgICBjaXJjdXNBdWRpby5wbGF5U2Z4KCd0aWNrZXQnLCAwLjkpO1xuICAgICAgY29uc3Qgc2F2ZSA9IGdldFNhdmVEYXRhKCk7XG4gICAgICBwZXJzaXN0U2F2ZURhdGEoeyB0aWNrZXRzOiBzYXZlLnRpY2tldHMgKyByZXdhcmQgfSk7XG4gICAgICB0aGlzLnRpY2tldHNFYXJuZWRUaGlzUnVuICs9IHJld2FyZDtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTUwO1xuICAgICAgdGhpcy5zcGF3blN0YXJDb25mZXR0aSgpO1xuICAgICAgdGhpcy5vdmVybGF5cy5zaG93VG9hc3QoYERPVkUgQk9OVVMhICske3Jld2FyZH0gVGlja2V0cyFgLCBDT0xPUlMubWludERhcmspO1xuICAgICAgdGhpcy5vdmVybGF5cy51cGRhdGVIdWQoXG4gICAgICAgIHRoaXMuc2NvcmUsXG4gICAgICAgIHRoaXMubGl2ZXMsXG4gICAgICAgIGdldFNhdmVEYXRhKCkudGlja2V0cyxcbiAgICAgICAgdGhpcy5jdXJyZW50Um91bmQucm91bmROdW1iZXIsXG4gICAgICAgIHRoaXMuY3VycmVudFJvdW5kLm1vZGUsXG4gICAgICAgIHRoaXMudGltZUxlZnQsXG4gICAgICAgIHRoaXMuY3VycmVudFJvdW5kLnRpbWVMaW1pdFxuICAgICAgKTtcbiAgICB9IGVsc2Uge1xuICAgICAgY2lyY3VzQXVkaW8ucGxheVNmeCgnYm9pbmcnLCAwLjc1KTtcbiAgICAgIHRoaXMub3ZlcmxheXMuc2hvd1RvYXN0KCdHb29kIHRyeSEgQ2F0Y2ggdGhlIG5leHQgZG92ZSEnLCBDT0xPUlMud29vZERhcmspO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMubWFudWFsUGF1c2VkKSByZXR1cm47XG4gICAgY29uc3Qgc2FmZUR0ID0gTWF0aC5taW4oZHQsIDAuMDUpO1xuICAgIHRoaXMuZWxhcHNlZCArPSBzYWZlRHQ7XG5cbiAgICAvLyBHZW50bGUgc3dheSBvbiBwYXN0ZWwgcGVubmFudCBiYW5uZXJzXG4gICAgdGhpcy5wZW5uYW50cy50aWxlUG9zaXRpb25YID0gTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMC42NSkgKiAxODtcblxuICAgIC8vIEFsd2F5cyBhbmltYXRlIHNlZXNhdyBwaHlzaWNzIChpbmNsdWRpbmcgbGl2ZSB0aXRsZSBzY3JlZW4hKVxuICAgIHRoaXMuc2Vlc2F3LnVwZGF0ZShzYWZlRHQsIHRoaXMuZWxhcHNlZCwgdGhpcy5mbG9vclkpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkRm9yTW9kYWwpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDb3VudGRvd24gdGltZXIgd2hpbGUgcm91bmQgaXMgYWN0aXZlXG4gICAgaWYgKCF0aGlzLnJvdW5kUmVzb2x2aW5nKSB7XG4gICAgICB0aGlzLnRpbWVMZWZ0IC09IHNhZmVEdDtcbiAgICAgIGlmICh0aGlzLnRpbWVMZWZ0IDw9IDApIHtcbiAgICAgICAgdGhpcy50aW1lTGVmdCA9IDA7XG4gICAgICAgIC8vIEFjcm9iYXRzIGp1bXAgZWFybHkgXHUyMDE0IGdlbnRsZSB0dW1ibGUhXG4gICAgICAgIHRoaXMucm91bmRSZXNvbHZpbmcgPSB0cnVlO1xuICAgICAgICBjaXJjdXNBdWRpby5wbGF5U2Z4KCd0dW1ibGUnLCAwLjgpO1xuICAgICAgICB0aGlzLnNlZXNhdy50cmlnZ2VyV3JvbmdTcGlsbCgnPScpO1xuICAgICAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgICAgIHRoaXMubGl2ZXMgLT0gMTtcbiAgICAgICAgdGhpcy5vdmVybGF5cy5zaG93VG9hc3QoXCJUSU1FJ1MgVVAhIFRoZSBhY3JvYmF0cyBqdW1wZWQhXCIsIENPTE9SUy5jcmltc29uKTtcbiAgICAgICAgdGhpcy5wZW5kaW5nTmV4dFJvdW5kVGltZXIgPSB0aGlzLnRpbWUuZGVsYXllZENhbGwoMTgwMCwgKCkgPT4ge1xuICAgICAgICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHRoaXMudHJpZ2dlckdhbWVPdmVyKCk7XG4gICAgICAgICAgZWxzZSB0aGlzLnN0YXJ0Um91bmQodGhpcy5jdXJyZW50Um91bmQucm91bmROdW1iZXIpO1xuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5vdmVybGF5cy51cGRhdGVIdWQoXG4gICAgICAgIHRoaXMuc2NvcmUsXG4gICAgICAgIHRoaXMubGl2ZXMsXG4gICAgICAgIGdldFNhdmVEYXRhKCkudGlja2V0cyxcbiAgICAgICAgdGhpcy5jdXJyZW50Um91bmQucm91bmROdW1iZXIsXG4gICAgICAgIHRoaXMuY3VycmVudFJvdW5kLm1vZGUsXG4gICAgICAgIHRoaXMudGltZUxlZnQsXG4gICAgICAgIHRoaXMuY3VycmVudFJvdW5kLnRpbWVMaW1pdFxuICAgICAgKTtcbiAgICB9XG5cbiAgICAvLyBTcGF3biBib3VuY2luZyBjbG93biBiYWxscyBvY2Nhc2lvbmFsbHlcbiAgICB0aGlzLmJhbGxUaW1lciAtPSBzYWZlRHQ7XG4gICAgaWYgKHRoaXMuYmFsbFRpbWVyIDw9IDAgJiYgdGhpcy5jbG93bkJhbGxzLmxlbmd0aCA8IDEgJiYgIXRoaXMucm91bmRSZXNvbHZpbmcpIHtcbiAgICAgIHRoaXMuc3Bhd25DbG93bkJhbGwoKTtcbiAgICAgIHRoaXMuYmFsbFRpbWVyID0gOCArIE1hdGgucmFuZG9tKCkgKiA1O1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBjbG93biBiYWxsc1xuICAgIGNvbnN0IHBpdm90ID0gdGhpcy5zZWVzYXcuZ2V0RnVsY3J1bVBvaW50KCk7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuY2xvd25CYWxscy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgYiA9IHRoaXMuY2xvd25CYWxsc1tpXTtcbiAgICAgIGIudnkgKz0gNjgwICogdGhpcy51bml0U2NhbGUgKiBzYWZlRHQ7XG4gICAgICBiLnNwcml0ZS54ICs9IGIudnggKiBzYWZlRHQ7XG4gICAgICBiLnNwcml0ZS55ICs9IGIudnkgKiBzYWZlRHQ7XG4gICAgICBiLnNwcml0ZS5yb3RhdGlvbiArPSAoYi52eCAvICg0MiAqIHRoaXMudW5pdFNjYWxlKSkgKiBzYWZlRHQ7XG5cbiAgICAgIGlmIChiLnNwcml0ZS55ID4gdGhpcy5mbG9vclkgLSAyNiAqIHRoaXMudW5pdFNjYWxlKSB7XG4gICAgICAgIGIuc3ByaXRlLnkgPSB0aGlzLmZsb29yWSAtIDI2ICogdGhpcy51bml0U2NhbGU7XG4gICAgICAgIGIudnkgPSAtTWF0aC5tYXgoMjEwLCBNYXRoLmFicyhiLnZ5KSAqIDAuODIpICogdGhpcy51bml0U2NhbGU7XG4gICAgICAgIGNpcmN1c0F1ZGlvLnBsYXlTZngoJ2JvaW5nJywgMC4zOCk7XG4gICAgICB9XG5cbiAgICAgIC8vIEJ1bXAgc2Vlc2F3IHdoZW4gcm9sbGluZyBwYXN0IHVuZGVyIHRoZSBlbmRzXG4gICAgICBjb25zdCBkaXN0WCA9IE1hdGguYWJzKGIuc3ByaXRlLnggLSBwaXZvdC54KTtcbiAgICAgIGlmICghYi5idW1wZWRTZWVzYXcgJiYgZGlzdFggPiA5MCAqIHRoaXMudW5pdFNjYWxlICYmIGRpc3RYIDwgMjEwICogdGhpcy51bml0U2NhbGUgJiYgTWF0aC5hYnMoYi5zcHJpdGUueSAtIHBpdm90LnkpIDwgMTEwICogdGhpcy51bml0U2NhbGUpIHtcbiAgICAgICAgYi5idW1wZWRTZWVzYXcgPSB0cnVlO1xuICAgICAgICB0aGlzLnNlZXNhdy5idW1wRnJvbUJhbGwoYi5zcHJpdGUueCwgMC41NSk7XG4gICAgICAgIGNpcmN1c0F1ZGlvLnBsYXlTZngoJ2JvaW5nJywgMC43Mik7XG4gICAgICAgIGIudnkgPSAtMjYwICogdGhpcy51bml0U2NhbGU7XG4gICAgICB9XG5cbiAgICAgIGlmIChiLnNwcml0ZS54IDwgLTEyMCB8fCBiLnNwcml0ZS54ID4gdGhpcy5zY2FsZS53aWR0aCArIDEyMCkge1xuICAgICAgICBiLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuY2xvd25CYWxscy5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gZmx5aW5nIG15c3RlcnkgZG92ZSBwZXJpb2RpY2FsbHlcbiAgICB0aGlzLmRvdmVUaW1lciAtPSBzYWZlRHQ7XG4gICAgaWYgKHRoaXMuZG92ZVRpbWVyIDw9IDAgJiYgIXRoaXMuZG92ZVNwcml0ZSAmJiAhdGhpcy5yb3VuZFJlc29sdmluZykge1xuICAgICAgdGhpcy5zcGF3bk15c3RlcnlEb3ZlKCk7XG4gICAgICB0aGlzLmRvdmVUaW1lciA9IDE3ICsgTWF0aC5yYW5kb20oKSAqIDg7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGZseWluZyBkb3ZlXG4gICAgaWYgKHRoaXMuZG92ZVNwcml0ZSkge1xuICAgICAgdGhpcy5kb3ZlU3ByaXRlLnggKz0gdGhpcy5kb3ZlRGlyICogMTI1ICogdGhpcy51bml0U2NhbGUgKiBzYWZlRHQ7XG4gICAgICB0aGlzLmRvdmVTcHJpdGUueSA9IHRoaXMuc2NhbGUuaGVpZ2h0ICogMC4yMSArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDMuMikgKiAxNiAqIHRoaXMudW5pdFNjYWxlO1xuICAgICAgaWYgKHRoaXMuZG92ZVNwcml0ZS54IDwgLTEyMCB8fCB0aGlzLmRvdmVTcHJpdGUueCA+IHRoaXMuc2NhbGUud2lkdGggKyAxMjApIHtcbiAgICAgICAgdGhpcy5kb3ZlU3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5kb3ZlU3ByaXRlID0gbnVsbDtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGRlbHRhIC8gMTAwMCk7XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNjZW5lID0gdGhpcztcbiAgICB3aW5kb3cuZ2FtZSA9IHtcbiAgICAgIGdldCBzdGF0ZSgpIHtcbiAgICAgICAgcmV0dXJuIHtcbiAgICAgICAgICBzY3JlZW46IHNjZW5lLnNjcmVlbk1vZGUsXG4gICAgICAgICAgc2NvcmU6IHNjZW5lLnNjb3JlLFxuICAgICAgICAgIGxpdmVzOiBzY2VuZS5saXZlcyxcbiAgICAgICAgICB0aWNrZXRzOiBnZXRTYXZlRGF0YSgpLnRpY2tldHMsXG4gICAgICAgICAgc3RyZWFrOiBzY2VuZS5zdHJlYWssXG4gICAgICAgICAgcm91bmQ6IHNjZW5lLmN1cnJlbnRSb3VuZC5yb3VuZE51bWJlcixcbiAgICAgICAgICBsZWZ0Q291bnQ6IHNjZW5lLnNlZXNhdy5sZWZ0Q291bnQsXG4gICAgICAgICAgcmlnaHRDb3VudDogc2NlbmUuc2Vlc2F3LnJpZ2h0Q291bnQsXG4gICAgICAgICAgcm91bmRNb2RlOiBzY2VuZS5jdXJyZW50Um91bmQubW9kZSxcbiAgICAgICAgICBiZWFtQW5nbGVEZWc6IE1hdGgucm91bmQoUGhhc2VyLk1hdGguUmFkVG9EZWcoc2NlbmUuc2Vlc2F3LmFuZ2xlKSAqIDEwKSAvIDEwLFxuICAgICAgICAgIGxvY2tlZDogc2NlbmUuc2Vlc2F3LmxvY2tlZCxcbiAgICAgICAgICBlcXVpcHBlZEhhdDogZ2V0U2F2ZURhdGEoKS5lcXVpcHBlZEhhdCxcbiAgICAgICAgICBoYXRTaG9wT3Blbjogc2NlbmUub3ZlcmxheXMuaGF0U2hvcE9wZW4sXG4gICAgICAgICAgZG92ZU1vZGFsT3Blbjogc2NlbmUub3ZlcmxheXMuZG92ZU1vZGFsT3BlbixcbiAgICAgICAgICBwbGF5ZXI6IHtcbiAgICAgICAgICAgIHg6IE1hdGgucm91bmQoc2NlbmUucmluZ21hc3Rlckdyb3VwLngpLFxuICAgICAgICAgICAgeTogTWF0aC5yb3VuZChzY2VuZS5yaW5nbWFzdGVyR3JvdXAueSksXG4gICAgICAgICAgfSxcbiAgICAgICAgfTtcbiAgICAgIH0sXG4gICAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2NlbmUuc3RlcFNpbXVsYXRpb24oMSAvIDYwKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIHBhdXNlKCkge1xuICAgICAgICBzY2VuZS5tYW51YWxQYXVzZWQgPSB0cnVlO1xuICAgICAgfSxcbiAgICAgIHJlc3VtZSgpIHtcbiAgICAgICAgc2NlbmUubWFudWFsUGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lKCkge1xuICAgICAgICBzY2VuZS5zdGFydEdhbWUoKTtcbiAgICAgIH0sXG4gICAgICBzdWJtaXRXZWRnZShzeW1ib2w6IENvbXBhcmlzb25TeW1ib2wpIHtcbiAgICAgICAgc2NlbmUuc3VibWl0V2VkZ2Uoc3ltYm9sKTtcbiAgICAgIH0sXG4gICAgICBhZGp1c3RCZWFycyhzaWRlOiAnbGVmdCcgfCAncmlnaHQnLCBkZWx0YTogMSB8IC0xKSB7XG4gICAgICAgIHNjZW5lLmhhbmRsZUFkanVzdEJlYXJzKHNpZGUsIGRlbHRhKTtcbiAgICAgIH0sXG4gICAgICBzcGF3bkRvdmVOb3coKSB7XG4gICAgICAgIHNjZW5lLnNwYXduTXlzdGVyeURvdmUoKTtcbiAgICAgIH0sXG4gICAgICBzcGF3bkJhbGxOb3coKSB7XG4gICAgICAgIHNjZW5lLnNwYXduQ2xvd25CYWxsKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBDT0xPUlMsIEhBVFMsIEhFWCB9IGZyb20gJy4uL2RhdGEvZ2FtZURhdGEnO1xuaW1wb3J0IHsgQ29tcGFyaXNvblN5bWJvbCwgRG92ZVF1ZXN0aW9uIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgY2lyY3VzQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcbmltcG9ydCB7IGdldFNhdmVEYXRhLCBwZXJzaXN0U2F2ZURhdGEgfSBmcm9tICcuL3N0b3JhZ2UnO1xuXG5leHBvcnQgaW50ZXJmYWNlIE92ZXJsYXlDYWxsYmFja3Mge1xuICBvblN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgb25SZXN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgb25IYXRDaGFuZ2VkOiAoaGF0SWQ6IHN0cmluZykgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiBib29sZWFuO1xuICBvbkRvdmVBbnN3ZXJlZDogKGNvcnJlY3Q6IGJvb2xlYW4sIHJld2FyZDogbnVtYmVyKSA9PiB2b2lkO1xuICBvbk1vZGFsU3RhdGVDaGFuZ2VkOiAoaXNPcGVuOiBib29sZWFuKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgQ2lyY3VzT3ZlcmxheXMge1xuICBwcml2YXRlIHNjZW5lOiBQaGFzZXIuU2NlbmU7XG4gIHByaXZhdGUgY2I6IE92ZXJsYXlDYWxsYmFja3M7XG5cbiAgLy8gVGl0bGUgb3ZlcmxheVxuICBwcml2YXRlIHRpdGxlR3JvdXA6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgdGl0bGVCZ0Jhbm5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHRpdGxlVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgc3VidGl0bGVUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwbGF5QnRuOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRpdGxlSGF0QnRuOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuXG4gIC8vIEdhbWVwbGF5IEhVRFxuICBwcml2YXRlIGh1ZEdyb3VwOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHNjb3JlUGlsbDogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBzY29yZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGxpdmVzVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgdGlja2V0UGlsbDogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSB0aWNrZXRUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSByb3VuZEJhbm5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSByb3VuZEJhbm5lckJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcm91bmRCYW5uZXJUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSB0aW1lckJhckJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGltZXJCYXJGaWxsOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgdGltZXJMYWJlbDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgaHVkSGF0QnRuOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIG11dGVCdG46IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbXV0ZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIFRvYXN0IGZlZWRiYWNrIGJhbm5lclxuICBwcml2YXRlIHRvYXN0Q29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHRvYXN0Qmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0b2FzdFRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIC8vIE1vZGFsc1xuICBwcml2YXRlIGhhdE1vZGFsOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZG92ZU1vZGFsOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZ2FtZU92ZXJHcm91cDogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB8IG51bGwgPSBudWxsO1xuXG4gIHB1YmxpYyBoYXRTaG9wT3BlbiA9IGZhbHNlO1xuICBwdWJsaWMgZG92ZU1vZGFsT3BlbiA9IGZhbHNlO1xuXG4gIHByaXZhdGUgbGFzdFcgPSAxMjgwO1xuICBwcml2YXRlIGxhc3RIID0gNzIwO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBQaGFzZXIuU2NlbmUsIGNhbGxiYWNrczogT3ZlcmxheUNhbGxiYWNrcykge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcbiAgICB0aGlzLmNiID0gY2FsbGJhY2tzO1xuXG4gICAgLy8gMS4gVGl0bGUgT3ZlcmxheSAocmVuZGVyZWQgb3ZlciBsaXZlIGFuaW1hdGVkIHN0YWdlKVxuICAgIHRoaXMudGl0bGVHcm91cCA9IHNjZW5lLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNjApO1xuICAgIHRoaXMudGl0bGVCZ0Jhbm5lciA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudGl0bGVUZXh0ID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnQkFMQU5DRSBCRUFNIEJFQVJTJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICc1MnB4JyxcbiAgICAgICAgY29sb3I6IEhFWC5nb2xkQnJpZ2h0LFxuICAgICAgICBzdHJva2U6IEhFWC5pbmssXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogOCxcbiAgICAgICAgc2hhZG93OiB7IG9mZnNldFg6IDAsIG9mZnNldFk6IDUsIGNvbG9yOiAnIzJiMTgxMCcsIGJsdXI6IDYsIGZpbGw6IHRydWUgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICB0aGlzLnN1YnRpdGxlVGV4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJ0xvY2sgdGhlIHNlZXNhdyB3aXRoIDwgID4gID0gIGJlZm9yZSB0aGUgYWNyb2JhdHMganVtcCEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTlweCcsXG4gICAgICAgIGNvbG9yOiBIRVguaXZvcnksXG4gICAgICAgIHN0cm9rZTogSEVYLmluayxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcblxuICAgIHRoaXMucGxheUJ0biA9IHRoaXMubWFrZVBpbGxCdXR0b24oJ1BMQVkgU0hPVycsIDIyMCwgNjIsIENPTE9SUy5jcmltc29uLCBIRVguaXZvcnksIDI4LCAoKSA9PiB7XG4gICAgICBjaXJjdXNBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY2lyY3VzQXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuY2Iub25TdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMudGl0bGVIYXRCdG4gPSB0aGlzLm1ha2VQaWxsQnV0dG9uKCdIQVQgU0hPUCcsIDE2MCwgNDgsIENPTE9SUy5nb2xkLCBIRVguaW5rLCAyMCwgKCkgPT4ge1xuICAgICAgY2lyY3VzQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNpcmN1c0F1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5IYXRTaG9wKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnRpdGxlR3JvdXAuYWRkKFt0aGlzLnRpdGxlQmdCYW5uZXIsIHRoaXMudGl0bGVUZXh0LCB0aGlzLnN1YnRpdGxlVGV4dCwgdGhpcy5wbGF5QnRuLCB0aGlzLnRpdGxlSGF0QnRuXSk7XG5cbiAgICAvLyAyLiBHYW1lcGxheSBIVURcbiAgICB0aGlzLmh1ZEdyb3VwID0gc2NlbmUuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCg1MCkuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBTY29yZSAmIEhlYXJ0cyBQaWxsICh0b3AtbGVmdCwgY2xlYXIgb2YgaG9zdCBQbGF5IG1lbnUpXG4gICAgdGhpcy5zY29yZVBpbGwgPSBzY2VuZS5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIGNvbnN0IHNwQmcgPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgICBzcEJnLmZpbGxTdHlsZShDT0xPUlMuaW5rLCAwLjg1KTtcbiAgICBzcEJnLmZpbGxSb3VuZGVkUmVjdCgwLCAwLCAyMTAsIDQ4LCAxNik7XG4gICAgc3BCZy5saW5lU3R5bGUoMywgQ09MT1JTLmdvbGQsIDEpO1xuICAgIHNwQmcuc3Ryb2tlUm91bmRlZFJlY3QoMCwgMCwgMjEwLCA0OCwgMTYpO1xuICAgIHRoaXMuc2NvcmVUZXh0ID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgxNCwgMjQsICdTQ09SRSAwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMHB4JyxcbiAgICAgICAgY29sb3I6IEhFWC5nb2xkQnJpZ2h0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcbiAgICB0aGlzLmxpdmVzVGV4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMTk2LCAyNCwgJ1x1MjYwNVx1MjYwNVx1MjYwNScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmNmI2YicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuICAgIHRoaXMuc2NvcmVQaWxsLmFkZChbc3BCZywgdGhpcy5zY29yZVRleHQsIHRoaXMubGl2ZXNUZXh0XSk7XG5cbiAgICAvLyBSb3VuZCAvIE9iamVjdGl2ZSArIFRpbWVyIEJhbm5lciAodG9wLWNlbnRlcilcbiAgICB0aGlzLnJvdW5kQmFubmVyID0gc2NlbmUuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLnJvdW5kQmFubmVyQmcgPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnJvdW5kQmFubmVyVGV4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgLTEwLCAnUk9VTkQgMSBcdTIwMjIgQ09NUEFSRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTlweCcsXG4gICAgICAgIGNvbG9yOiBIRVguaXZvcnksXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIHRoaXMudGltZXJCYXJCZyA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMudGltZXJCYXJGaWxsID0gc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy50aW1lckxhYmVsID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAxNCwgJzE4cycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxMnB4JyxcbiAgICAgICAgY29sb3I6IEhFWC5jcmVhbSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5yb3VuZEJhbm5lci5hZGQoW3RoaXMucm91bmRCYW5uZXJCZywgdGhpcy5yb3VuZEJhbm5lclRleHQsIHRoaXMudGltZXJCYXJCZywgdGhpcy50aW1lckJhckZpbGwsIHRoaXMudGltZXJMYWJlbF0pO1xuXG4gICAgLy8gVGlja2V0IFBpbGwgKyBIYXQgU2hvcCArIE11dGUgKHRvcC1yaWdodClcbiAgICB0aGlzLnRpY2tldFBpbGwgPSBzY2VuZS5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIGNvbnN0IHRwQmcgPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0cEJnLmZpbGxTdHlsZShDT0xPUlMuaW5rLCAwLjg1KTtcbiAgICB0cEJnLmZpbGxSb3VuZGVkUmVjdCgwLCAwLCAxMDgsIDQ4LCAxNik7XG4gICAgdHBCZy5saW5lU3R5bGUoMywgQ09MT1JTLmdvbGQsIDEpO1xuICAgIHRwQmcuc3Ryb2tlUm91bmRlZFJlY3QoMCwgMCwgMTA4LCA0OCwgMTYpO1xuICAgIGNvbnN0IHRJY29uID0gc2NlbmUuYWRkLmltYWdlKDI4LCAyNCwgJ3RpY2tldF9pY29uJykuc2V0U2NhbGUoMC4xNSk7XG4gICAgdGhpcy50aWNrZXRUZXh0ID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCg1MCwgMjQsIFN0cmluZyhnZXRTYXZlRGF0YSgpLnRpY2tldHMpLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzIycHgnLFxuICAgICAgICBjb2xvcjogSEVYLmdvbGRCcmlnaHQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpO1xuICAgIHRoaXMudGlja2V0UGlsbC5hZGQoW3RwQmcsIHRJY29uLCB0aGlzLnRpY2tldFRleHRdKTtcblxuICAgIHRoaXMuaHVkSGF0QnRuID0gdGhpcy5tYWtlUGlsbEJ1dHRvbignSEFUUycsIDg0LCA0NiwgQ09MT1JTLmdvbGQsIEhFWC5pbmssIDE4LCAoKSA9PiB7XG4gICAgICBjaXJjdXNBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgY2lyY3VzQXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMub3BlbkhhdFNob3AoKTtcbiAgICB9KTtcblxuICAgIHRoaXMubXV0ZUJ0biA9IHRoaXMubWFrZVBpbGxCdXR0b24oJ1NGWCcsIDY4LCA0NiwgQ09MT1JTLmNyZWFtLCBIRVguaW5rLCAxNiwgKCkgPT4ge1xuICAgICAgY2lyY3VzQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5jYi5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMubXV0ZVRleHQuc2V0VGV4dChtdXRlZCA/ICdNVVRFJyA6ICdTRlgnKTtcbiAgICB9KTtcbiAgICB0aGlzLm11dGVUZXh0ID0gdGhpcy5tdXRlQnRuLmdldEF0KDEpIGFzIFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gICAgdGhpcy5odWRHcm91cC5hZGQoW3RoaXMuc2NvcmVQaWxsLCB0aGlzLnJvdW5kQmFubmVyLCB0aGlzLnRpY2tldFBpbGwsIHRoaXMuaHVkSGF0QnRuLCB0aGlzLm11dGVCdG5dKTtcblxuICAgIC8vIDMuIEZlZWRiYWNrIFRvYXN0IEJhbm5lclxuICAgIHRoaXMudG9hc3RDb250YWluZXIgPSBzY2VuZS5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDU4KS5zZXRBbHBoYSgwKTtcbiAgICB0aGlzLnRvYXN0QmcgPSBzY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLnRvYXN0VGV4dCA9IHNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjRweCcsXG4gICAgICAgIGNvbG9yOiBIRVguaXZvcnksXG4gICAgICAgIHN0cm9rZTogSEVYLmluayxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICB0aGlzLnRvYXN0Q29udGFpbmVyLmFkZChbdGhpcy50b2FzdEJnLCB0aGlzLnRvYXN0VGV4dF0pO1xuICB9XG5cbiAgcHJpdmF0ZSBtYWtlUGlsbEJ1dHRvbihcbiAgICBsYWJlbDogc3RyaW5nLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgZmlsbENvbG9yOiBudW1iZXIsXG4gICAgdGV4dENvbG9yOiBzdHJpbmcsXG4gICAgZm9udFNpemU6IG51bWJlcixcbiAgICBvbkNsaWNrOiAoKSA9PiB2b2lkXG4gICk6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIge1xuICAgIGNvbnN0IGMgPSB0aGlzLnNjZW5lLmFkZC5jb250YWluZXIoMCwgMCk7XG4gICAgY29uc3QgYmcgPSB0aGlzLnNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGRyYXcgPSAoaG92ZXI6IGJvb2xlYW4pID0+IHtcbiAgICAgIGJnLmNsZWFyKCk7XG4gICAgICBiZy5maWxsU3R5bGUoQ09MT1JTLmluaywgMC4zNSk7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoLXcgLyAyLCAtaCAvIDIgKyA0LCB3LCBoLCBoIC8gMik7XG4gICAgICBiZy5maWxsU3R5bGUoZmlsbENvbG9yLCAxKTtcbiAgICAgIGJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgaCAvIDIpO1xuICAgICAgYmcubGluZVN0eWxlKDMsIGhvdmVyID8gQ09MT1JTLmdvbGRCcmlnaHQgOiBDT0xPUlMuaW5rLCAxKTtcbiAgICAgIGJnLnN0cm9rZVJvdW5kZWRSZWN0KC13IC8gMiwgLWggLyAyLCB3LCBoLCBoIC8gMik7XG4gICAgfTtcbiAgICBkcmF3KGZhbHNlKTtcblxuICAgIGNvbnN0IHR4dCA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAwLCBsYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGAke2ZvbnRTaXplfXB4YCxcbiAgICAgICAgY29sb3I6IHRleHRDb2xvcixcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjLmFkZChbYmcsIHR4dF0pO1xuICAgIGMuc2V0U2l6ZSh3LCBoKTtcbiAgICBjLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICBjLm9uKCdwb2ludGVyb3ZlcicsICgpID0+IGRyYXcodHJ1ZSkpO1xuICAgIGMub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBkcmF3KGZhbHNlKSk7XG4gICAgYy5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBjLFxuICAgICAgICBzY2FsZVg6IGMuc2NhbGVYICogMC45MyxcbiAgICAgICAgc2NhbGVZOiBjLnNjYWxlWSAqIDAuOTMsXG4gICAgICAgIGR1cmF0aW9uOiA3MCxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgIH0pO1xuICAgICAgb25DbGljaygpO1xuICAgIH0pO1xuICAgIHJldHVybiBjO1xuICB9XG5cbiAgcHVibGljIGxheW91dCh3OiBudW1iZXIsIGg6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMubGFzdFcgPSB3O1xuICAgIHRoaXMubGFzdEggPSBoO1xuICAgIGNvbnN0IGNvbXBhY3QgPSB3IDwgOTAwIHx8IGggPCA0NTA7XG4gICAgY29uc3QgaHVkU2NhbGUgPSBjb21wYWN0ID8gTWF0aC5taW4oMC44NCwgdyAvIDk2MCkgOiAxO1xuICAgIGNvbnN0IHNhZmVUb3AgPSBjb21wYWN0ID8gMTAgOiAxNjtcbiAgICBjb25zdCBzYWZlTGVmdCA9IGNvbXBhY3QgPyA1NCA6IDIwOyAvLyBsZWF2ZSByb29tIGZvciBob3N0IFBsYXkgbWVudSBvbiBwaG9uZXNcbiAgICBjb25zdCBzYWZlUmlnaHQgPSBjb21wYWN0ID8gMTQgOiAyMDtcblxuICAgIC8vIFRpdGxlIGxheW91dFxuICAgIGNvbnN0IHRpdGxlWSA9IGNvbXBhY3QgPyBoICogMC4yNCA6IGggKiAwLjIzO1xuICAgIHRoaXMudGl0bGVUZXh0LnNldFBvc2l0aW9uKHcgLyAyLCB0aXRsZVkpO1xuICAgIHRoaXMudGl0bGVUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMzZweCcgOiAnNTZweCcpO1xuXG4gICAgdGhpcy5zdWJ0aXRsZVRleHQuc2V0UG9zaXRpb24odyAvIDIsIHRpdGxlWSArIChjb21wYWN0ID8gMzYgOiA1MikpO1xuICAgIHRoaXMuc3VidGl0bGVUZXh0LnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTVweCcgOiAnMjBweCcpO1xuXG4gICAgdGhpcy50aXRsZUJnQmFubmVyLmNsZWFyKCk7XG4gICAgY29uc3QgYmFubmVyVyA9IE1hdGgubWluKHcgLSAyOCwgY29tcGFjdCA/IDUyMCA6IDcxMCk7XG4gICAgY29uc3QgYmFubmVySCA9IGNvbXBhY3QgPyA5NiA6IDEyNjtcbiAgICB0aGlzLnRpdGxlQmdCYW5uZXIuZmlsbFN0eWxlKENPTE9SUy5jcmltc29uRGFyaywgMC45Mik7XG4gICAgdGhpcy50aXRsZUJnQmFubmVyLmZpbGxSb3VuZGVkUmVjdCh3IC8gMiAtIGJhbm5lclcgLyAyLCB0aXRsZVkgLSBiYW5uZXJIICogMC40MiwgYmFubmVyVywgYmFubmVySCwgMjQpO1xuICAgIHRoaXMudGl0bGVCZ0Jhbm5lci5saW5lU3R5bGUoNCwgQ09MT1JTLmdvbGQsIDEpO1xuICAgIHRoaXMudGl0bGVCZ0Jhbm5lci5zdHJva2VSb3VuZGVkUmVjdCh3IC8gMiAtIGJhbm5lclcgLyAyLCB0aXRsZVkgLSBiYW5uZXJIICogMC40MiwgYmFubmVyVywgYmFubmVySCwgMjQpO1xuXG4gICAgdGhpcy5wbGF5QnRuLnNldFBvc2l0aW9uKHcgLyAyLCBjb21wYWN0ID8gaCAqIDAuNzggOiBoICogMC43OSk7XG4gICAgdGhpcy5wbGF5QnRuLnNldFNjYWxlKGNvbXBhY3QgPyAwLjg4IDogMSk7XG5cbiAgICB0aGlzLnRpdGxlSGF0QnRuLnNldFBvc2l0aW9uKHcgLyAyICsgKGNvbXBhY3QgPyAxOTAgOiAyMzApLCBjb21wYWN0ID8gaCAqIDAuNzggOiBoICogMC43OSk7XG4gICAgdGhpcy50aXRsZUhhdEJ0bi5zZXRTY2FsZShjb21wYWN0ID8gMC44NCA6IDEpO1xuXG4gICAgLy8gSFVEIGxheW91dFxuICAgIHRoaXMuc2NvcmVQaWxsLnNldFBvc2l0aW9uKHNhZmVMZWZ0LCBzYWZlVG9wKS5zZXRTY2FsZShodWRTY2FsZSk7XG4gICAgdGhpcy5yb3VuZEJhbm5lci5zZXRQb3NpdGlvbih3IC8gMiwgc2FmZVRvcCArIDI2ICogaHVkU2NhbGUpLnNldFNjYWxlKGh1ZFNjYWxlKTtcblxuICAgIHRoaXMubXV0ZUJ0bi5zZXRQb3NpdGlvbih3IC0gc2FmZVJpZ2h0IC0gMzQgKiBodWRTY2FsZSwgc2FmZVRvcCArIDI0ICogaHVkU2NhbGUpLnNldFNjYWxlKGh1ZFNjYWxlKTtcbiAgICB0aGlzLmh1ZEhhdEJ0bi5zZXRQb3NpdGlvbih3IC0gc2FmZVJpZ2h0IC0gMTE4ICogaHVkU2NhbGUsIHNhZmVUb3AgKyAyNCAqIGh1ZFNjYWxlKS5zZXRTY2FsZShodWRTY2FsZSk7XG4gICAgdGhpcy50aWNrZXRQaWxsLnNldFBvc2l0aW9uKHcgLSBzYWZlUmlnaHQgLSAyNzggKiBodWRTY2FsZSwgc2FmZVRvcCkuc2V0U2NhbGUoaHVkU2NhbGUpO1xuXG4gICAgLy8gVG9hc3RcbiAgICB0aGlzLnRvYXN0Q29udGFpbmVyLnNldFBvc2l0aW9uKHcgLyAyLCBjb21wYWN0ID8gaCAqIDAuMjUgOiBoICogMC4yMikuc2V0U2NhbGUoY29tcGFjdCA/IDAuODUgOiAxKTtcblxuICAgIC8vIFJlZmxvdyBvcGVuIG1vZGFscyBpZiB2aWV3cG9ydCBjaGFuZ2VkXG4gICAgaWYgKHRoaXMuaGF0TW9kYWwpIHtcbiAgICAgIHRoaXMuY2xvc2VIYXRTaG9wKCk7XG4gICAgICB0aGlzLm9wZW5IYXRTaG9wKCk7XG4gICAgfVxuICAgIGlmICh0aGlzLmdhbWVPdmVyR3JvdXApIHtcbiAgICAgIHRoaXMuZ2FtZU92ZXJHcm91cC5zZXRQb3NpdGlvbih3IC8gMiwgaCAvIDIpLnNldFNjYWxlKGNvbXBhY3QgPyAwLjg0IDogMSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHNob3dUaXRsZSgpOiB2b2lkIHtcbiAgICB0aGlzLmNsb3NlQWxsTW9kYWxzKCk7XG4gICAgdGhpcy5oaWRlR2FtZU92ZXIoKTtcbiAgICB0aGlzLnRpdGxlR3JvdXAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLmh1ZEdyb3VwLnNldFZpc2libGUoZmFsc2UpO1xuICB9XG5cbiAgcHVibGljIHNob3dQbGF5aW5nKCk6IHZvaWQge1xuICAgIHRoaXMuY2xvc2VBbGxNb2RhbHMoKTtcbiAgICB0aGlzLmhpZGVHYW1lT3ZlcigpO1xuICAgIHRoaXMudGl0bGVHcm91cC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB0aGlzLmh1ZEdyb3VwLnNldFZpc2libGUodHJ1ZSk7XG4gICAgdGhpcy5tdXRlVGV4dC5zZXRUZXh0KGNpcmN1c0F1ZGlvLmlzTXV0ZWQoKSA/ICdNVVRFJyA6ICdTRlgnKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGVIdWQoXG4gICAgc2NvcmU6IG51bWJlcixcbiAgICBsaXZlczogbnVtYmVyLFxuICAgIHRpY2tldHM6IG51bWJlcixcbiAgICByb3VuZDogbnVtYmVyLFxuICAgIG1vZGU6ICdjb21wYXJlJyB8ICdlcXVhbGl6ZScsXG4gICAgdGltZUxlZnQ6IG51bWJlcixcbiAgICB0aW1lTGltaXQ6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICB0aGlzLnNjb3JlVGV4dC5zZXRUZXh0KGBTQ09SRSAke3Njb3JlfWApO1xuICAgIHRoaXMubGl2ZXNUZXh0LnNldFRleHQoJ1x1MjYwNScucmVwZWF0KE1hdGgubWF4KDAsIGxpdmVzKSkgKyAnXHUyNjA2Jy5yZXBlYXQoTWF0aC5tYXgoMCwgMyAtIGxpdmVzKSkpO1xuICAgIHRoaXMudGlja2V0VGV4dC5zZXRUZXh0KFN0cmluZyh0aWNrZXRzKSk7XG5cbiAgICBjb25zdCBsYWJlbCA9IG1vZGUgPT09ICdlcXVhbGl6ZScgPyBgUk9VTkQgJHtyb3VuZH0gXHUyMDIyIE1BS0UgRVFVQUwgKD0pYCA6IGBST1VORCAke3JvdW5kfSBcdTIwMjIgQ09NUEFSRSAoPCA+ID0pYDtcbiAgICB0aGlzLnJvdW5kQmFubmVyVGV4dC5zZXRUZXh0KGxhYmVsKTtcblxuICAgIGNvbnN0IGJ3ID0gMjcwO1xuICAgIGNvbnN0IGJoID0gNTI7XG4gICAgdGhpcy5yb3VuZEJhbm5lckJnLmNsZWFyKCk7XG4gICAgdGhpcy5yb3VuZEJhbm5lckJnLmZpbGxTdHlsZShDT0xPUlMuaW5rLCAwLjg1KTtcbiAgICB0aGlzLnJvdW5kQmFubmVyQmcuZmlsbFJvdW5kZWRSZWN0KC1idyAvIDIsIC1iaCAvIDIsIGJ3LCBiaCwgMTYpO1xuICAgIHRoaXMucm91bmRCYW5uZXJCZy5saW5lU3R5bGUoMywgbW9kZSA9PT0gJ2VxdWFsaXplJyA/IENPTE9SUy5taW50IDogQ09MT1JTLmdvbGQsIDEpO1xuICAgIHRoaXMucm91bmRCYW5uZXJCZy5zdHJva2VSb3VuZGVkUmVjdCgtYncgLyAyLCAtYmggLyAyLCBidywgYmgsIDE2KTtcblxuICAgIGNvbnN0IGJhclcgPSAyMTA7XG4gICAgY29uc3QgYmFySCA9IDEwO1xuICAgIGNvbnN0IHJhdGlvID0gUGhhc2VyLk1hdGguQ2xhbXAodGltZUxlZnQgLyBNYXRoLm1heCgxLCB0aW1lTGltaXQpLCAwLCAxKTtcbiAgICB0aGlzLnRpbWVyQmFyQmcuY2xlYXIoKTtcbiAgICB0aGlzLnRpbWVyQmFyQmcuZmlsbFN0eWxlKDB4MmIxODEwLCAxKTtcbiAgICB0aGlzLnRpbWVyQmFyQmcuZmlsbFJvdW5kZWRSZWN0KC1iYXJXIC8gMiwgOCwgYmFyVywgYmFySCwgNSk7XG5cbiAgICB0aGlzLnRpbWVyQmFyRmlsbC5jbGVhcigpO1xuICAgIGNvbnN0IGZpbGxDb2xvciA9IHJhdGlvID4gMC4zNSA/IENPTE9SUy5taW50IDogcmF0aW8gPiAwLjE4ID8gQ09MT1JTLmdvbGRCcmlnaHQgOiBDT0xPUlMuY3JpbXNvbjtcbiAgICB0aGlzLnRpbWVyQmFyRmlsbC5maWxsU3R5bGUoZmlsbENvbG9yLCAxKTtcbiAgICB0aGlzLnRpbWVyQmFyRmlsbC5maWxsUm91bmRlZFJlY3QoLWJhclcgLyAyLCA4LCBNYXRoLm1heCg2LCBiYXJXICogcmF0aW8pLCBiYXJILCA1KTtcbiAgICB0aGlzLnRpbWVyTGFiZWwuc2V0VGV4dChgJHtNYXRoLmNlaWwodGltZUxlZnQpfXNgKTtcbiAgfVxuXG4gIHB1YmxpYyBzaG93VG9hc3QobWVzc2FnZTogc3RyaW5nLCBjb2xvcjogbnVtYmVyID0gQ09MT1JTLmNyaW1zb24pOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0VGV4dC5zZXRUZXh0KG1lc3NhZ2UpO1xuICAgIGNvbnN0IHBhZFggPSAyODtcbiAgICBjb25zdCB3ID0gTWF0aC5tYXgoMjIwLCB0aGlzLnRvYXN0VGV4dC53aWR0aCArIHBhZFggKiAyKTtcbiAgICBjb25zdCBoID0gNDg7XG4gICAgdGhpcy50b2FzdEJnLmNsZWFyKCk7XG4gICAgdGhpcy50b2FzdEJnLmZpbGxTdHlsZShjb2xvciwgMC45Nik7XG4gICAgdGhpcy50b2FzdEJnLmZpbGxSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMjQpO1xuICAgIHRoaXMudG9hc3RCZy5saW5lU3R5bGUoMywgQ09MT1JTLmdvbGRCcmlnaHQsIDEpO1xuICAgIHRoaXMudG9hc3RCZy5zdHJva2VSb3VuZGVkUmVjdCgtdyAvIDIsIC1oIC8gMiwgdywgaCwgMjQpO1xuXG4gICAgdGhpcy5zY2VuZS50d2VlbnMua2lsbFR3ZWVuc09mKHRoaXMudG9hc3RDb250YWluZXIpO1xuICAgIHRoaXMudG9hc3RDb250YWluZXIuc2V0QWxwaGEoMCk7XG4gICAgdGhpcy5zY2VuZS50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHRoaXMudG9hc3RDb250YWluZXIsXG4gICAgICBhbHBoYTogMSxcbiAgICAgIGR1cmF0aW9uOiAxODAsXG4gICAgICBob2xkOiAxNTUwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuSGF0U2hvcCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5oYXRNb2RhbCkgcmV0dXJuO1xuICAgIHRoaXMuY2xvc2VEb3ZlTW9kYWwoKTtcbiAgICB0aGlzLmhhdFNob3BPcGVuID0gdHJ1ZTtcbiAgICB0aGlzLmNiLm9uTW9kYWxTdGF0ZUNoYW5nZWQodHJ1ZSk7XG5cbiAgICBjb25zdCB3ID0gdGhpcy5sYXN0VztcbiAgICBjb25zdCBoID0gdGhpcy5sYXN0SDtcbiAgICBjb25zdCBjb21wYWN0ID0gdyA8IDkwMCB8fCBoIDwgNDUwO1xuICAgIGNvbnN0IHBhbmVsVyA9IE1hdGgubWluKHcgLSAzMiwgNjgwKTtcbiAgICBjb25zdCBwYW5lbEggPSBNYXRoLm1pbihoIC0gMzIsIDM2MCk7XG5cbiAgICBjb25zdCBtb2RhbCA9IHRoaXMuc2NlbmUuYWRkLmNvbnRhaW5lcih3IC8gMiwgaCAvIDIpLnNldERlcHRoKDgwKTtcbiAgICBjb25zdCBkaW0gPSB0aGlzLnNjZW5lLmFkZC5yZWN0YW5nbGUoMCwgMCwgdyAqIDIsIGggKiAyLCAweDFhMGQwOCwgMC42NSkuc2V0SW50ZXJhY3RpdmUoKTtcbiAgICBjb25zdCBwYW5lbCA9IHRoaXMuc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gICAgcGFuZWwuZmlsbFN0eWxlKENPTE9SUy5pdm9yeSwgMSk7XG4gICAgcGFuZWwuZmlsbFJvdW5kZWRSZWN0KC1wYW5lbFcgLyAyLCAtcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDI0KTtcbiAgICBwYW5lbC5saW5lU3R5bGUoNSwgQ09MT1JTLmNyaW1zb24sIDEpO1xuICAgIHBhbmVsLnN0cm9rZVJvdW5kZWRSZWN0KC1wYW5lbFcgLyAyLCAtcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDI0KTtcblxuICAgIGNvbnN0IHNhdmUgPSBnZXRTYXZlRGF0YSgpO1xuICAgIGNvbnN0IGhlYWRlciA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAudGV4dCgtcGFuZWxXIC8gMiArIDI0LCAtcGFuZWxIIC8gMiArIDI2LCAnQ0lSQ1VTIEhBVCBCT1VUSVFVRScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzI0cHgnIDogJzMwcHgnLFxuICAgICAgICBjb2xvcjogSEVYLmNyaW1zb25EYXJrLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIGNvbnN0IHRDb3VudCA9IHRoaXMuc2NlbmUuYWRkXG4gICAgICAudGV4dChwYW5lbFcgLyAyIC0gOTYsIC1wYW5lbEggLyAyICsgMjYsIGBUaWNrZXRzOiAke3NhdmUudGlja2V0c31gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxOHB4JyA6ICcyMnB4JyxcbiAgICAgICAgY29sb3I6IEhFWC53b29kRGFyayxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDEsIDAuNSk7XG5cbiAgICBjb25zdCBjbG9zZUJ0biA9IHRoaXMubWFrZVBpbGxCdXR0b24oJ0NMT1NFJywgNzgsIDM4LCBDT0xPUlMuY3JpbXNvbiwgSEVYLml2b3J5LCAxNiwgKCkgPT4ge1xuICAgICAgY2lyY3VzQXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuY2xvc2VIYXRTaG9wKCk7XG4gICAgfSk7XG4gICAgY2xvc2VCdG4uc2V0UG9zaXRpb24ocGFuZWxXIC8gMiAtIDUwLCAtcGFuZWxIIC8gMiArIDI2KTtcblxuICAgIG1vZGFsLmFkZChbZGltLCBwYW5lbCwgaGVhZGVyLCB0Q291bnQsIGNsb3NlQnRuXSk7XG5cbiAgICAvLyA1IGhhdCBjYXJkcyBpbiBhIGNsZWFuIGhvcml6b250YWwgcm93XG4gICAgY29uc3QgY2FyZENvdW50ID0gSEFUUy5sZW5ndGg7XG4gICAgY29uc3QgZ2FwID0gMTA7XG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLmZsb29yKChwYW5lbFcgLSA0NCAtIGdhcCAqIChjYXJkQ291bnQgLSAxKSkgLyBjYXJkQ291bnQpO1xuICAgIGNvbnN0IGNhcmRIID0gcGFuZWxIIC0gMTAyO1xuICAgIGNvbnN0IHN0YXJ0WCA9IC0oKGNhcmRXICogY2FyZENvdW50ICsgZ2FwICogKGNhcmRDb3VudCAtIDEpKSAvIDIpICsgY2FyZFcgLyAyO1xuXG4gICAgSEFUUy5mb3JFYWNoKChoYXQsIGlkeCkgPT4ge1xuICAgICAgY29uc3QgY3ggPSBzdGFydFggKyBpZHggKiAoY2FyZFcgKyBnYXApO1xuICAgICAgY29uc3QgY3kgPSAyMDtcbiAgICAgIGNvbnN0IHVubG9ja2VkID0gc2F2ZS51bmxvY2tlZEhhdHMuaW5jbHVkZXMoaGF0LmlkKTtcbiAgICAgIGNvbnN0IGVxdWlwcGVkID0gc2F2ZS5lcXVpcHBlZEhhdCA9PT0gaGF0LmlkO1xuXG4gICAgICBjb25zdCBjYXJkID0gdGhpcy5zY2VuZS5hZGQuY29udGFpbmVyKGN4LCBjeSk7XG4gICAgICBjb25zdCBjZyA9IHRoaXMuc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gICAgICBjZy5maWxsU3R5bGUoZXF1aXBwZWQgPyBDT0xPUlMuZ29sZEJyaWdodCA6IENPTE9SUy5jcmVhbSwgMSk7XG4gICAgICBjZy5maWxsUm91bmRlZFJlY3QoLWNhcmRXIC8gMiwgLWNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxNik7XG4gICAgICBjZy5saW5lU3R5bGUoMywgZXF1aXBwZWQgPyBDT0xPUlMuY3JpbXNvbiA6IENPTE9SUy53b29kRGFyaywgMSk7XG4gICAgICBjZy5zdHJva2VSb3VuZGVkUmVjdCgtY2FyZFcgLyAyLCAtY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE2KTtcbiAgICAgIGNhcmQuYWRkKGNnKTtcblxuICAgICAgaWYgKGhhdC5mcmFtZSA+PSAwKSB7XG4gICAgICAgIGNvbnN0IGljb24gPSB0aGlzLnNjZW5lLmFkZC5pbWFnZSgwLCAtY2FyZEggKiAwLjE2LCAnY2lyY3VzX2hhdHMnLCBoYXQuZnJhbWUpLnNldFNjYWxlKGNvbXBhY3QgPyAwLjE1IDogMC4xOSk7XG4gICAgICAgIGNhcmQuYWRkKGljb24pO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgYmVhckljb24gPSB0aGlzLnNjZW5lLmFkZC5pbWFnZSgwLCAtY2FyZEggKiAwLjE2LCAnY2lyY3VzX2JlYXInKS5zZXRTY2FsZShjb21wYWN0ID8gMC4xMiA6IDAuMTUpO1xuICAgICAgICBjYXJkLmFkZChiZWFySWNvbik7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IG5hbWVUeHQgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgICAudGV4dCgwLCBjYXJkSCAqIDAuMTQsIGhhdC5uYW1lLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IGNvbXBhY3QgPyAnMTRweCcgOiAnMTZweCcsXG4gICAgICAgICAgY29sb3I6IEhFWC5pbmssXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIHdvcmRXcmFwOiB7IHdpZHRoOiBjYXJkVyAtIDEwIH0sXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgIGNhcmQuYWRkKG5hbWVUeHQpO1xuXG4gICAgICBjb25zdCBhY3Rpb25MYWJlbCA9IGVxdWlwcGVkID8gJ1dPUk4nIDogdW5sb2NrZWQgPyAnV0VBUicgOiBgJHtoYXQuY29zdH0gVElYYDtcbiAgICAgIGNvbnN0IGFjdGlvbkNvbG9yID0gZXF1aXBwZWQgPyBDT0xPUlMubWludCA6IHVubG9ja2VkID8gQ09MT1JTLmdvbGQgOiBzYXZlLnRpY2tldHMgPj0gaGF0LmNvc3QgPyBDT0xPUlMuY3JpbXNvbiA6IDB4OWU5NTg5O1xuICAgICAgY29uc3QgYWN0aW9uVGV4dENvbG9yID0gZXF1aXBwZWQgfHwgdW5sb2NrZWQgPyBIRVguaW5rIDogSEVYLml2b3J5O1xuXG4gICAgICBjb25zdCBidG4gPSB0aGlzLm1ha2VQaWxsQnV0dG9uKGFjdGlvbkxhYmVsLCBNYXRoLm1heCg3NiwgY2FyZFcgLSAxOCksIDM2LCBhY3Rpb25Db2xvciwgYWN0aW9uVGV4dENvbG9yLCAxNCwgKCkgPT4ge1xuICAgICAgICBjb25zdCBjdXIgPSBnZXRTYXZlRGF0YSgpO1xuICAgICAgICBpZiAoY3VyLnVubG9ja2VkSGF0cy5pbmNsdWRlcyhoYXQuaWQpKSB7XG4gICAgICAgICAgY2lyY3VzQXVkaW8ucGxheVNmeCgnY2xpY2snKTtcbiAgICAgICAgICBwZXJzaXN0U2F2ZURhdGEoeyBlcXVpcHBlZEhhdDogaGF0LmlkIH0pO1xuICAgICAgICAgIHRoaXMuY2Iub25IYXRDaGFuZ2VkKGhhdC5pZCk7XG4gICAgICAgICAgdGhpcy5jbG9zZUhhdFNob3AoKTtcbiAgICAgICAgICB0aGlzLm9wZW5IYXRTaG9wKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoY3VyLnRpY2tldHMgPj0gaGF0LmNvc3QpIHtcbiAgICAgICAgICBjaXJjdXNBdWRpby5wbGF5U2Z4KCdmYW5mYXJlJywgMC43KTtcbiAgICAgICAgICBjb25zdCBuZXh0VW5sb2NrZWQgPSBbLi4uY3VyLnVubG9ja2VkSGF0cywgaGF0LmlkXTtcbiAgICAgICAgICBwZXJzaXN0U2F2ZURhdGEoe1xuICAgICAgICAgICAgdGlja2V0czogY3VyLnRpY2tldHMgLSBoYXQuY29zdCxcbiAgICAgICAgICAgIHVubG9ja2VkSGF0czogbmV4dFVubG9ja2VkLFxuICAgICAgICAgICAgZXF1aXBwZWRIYXQ6IGhhdC5pZCxcbiAgICAgICAgICB9KTtcbiAgICAgICAgICB0aGlzLmNiLm9uSGF0Q2hhbmdlZChoYXQuaWQpO1xuICAgICAgICAgIHRoaXMudGlja2V0VGV4dC5zZXRUZXh0KFN0cmluZyhnZXRTYXZlRGF0YSgpLnRpY2tldHMpKTtcbiAgICAgICAgICB0aGlzLmNsb3NlSGF0U2hvcCgpO1xuICAgICAgICAgIHRoaXMub3BlbkhhdFNob3AoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICBjaXJjdXNBdWRpby5wbGF5U2Z4KCdib2luZycsIDAuNik7XG4gICAgICAgICAgdGhpcy5zaG93VG9hc3QoYE5lZWQgJHtoYXQuY29zdCAtIGN1ci50aWNrZXRzfSBtb3JlIHRpY2tldHMhYCwgQ09MT1JTLmNyaW1zb25EYXJrKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICBidG4uc2V0UG9zaXRpb24oMCwgY2FyZEggKiAwLjM2KTtcbiAgICAgIGNhcmQuYWRkKGJ0bik7XG5cbiAgICAgIG1vZGFsLmFkZChjYXJkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaGF0TW9kYWwgPSBtb2RhbDtcbiAgfVxuXG4gIHB1YmxpYyBjbG9zZUhhdFNob3AoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaGF0TW9kYWwpIHtcbiAgICAgIHRoaXMuaGF0TW9kYWwuZGVzdHJveSgpO1xuICAgICAgdGhpcy5oYXRNb2RhbCA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMuaGF0U2hvcE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLmNiLm9uTW9kYWxTdGF0ZUNoYW5nZWQodGhpcy5kb3ZlTW9kYWxPcGVuKTtcbiAgfVxuXG4gIHB1YmxpYyBvcGVuRG92ZU1vZGFsKHF1ZXN0aW9uOiBEb3ZlUXVlc3Rpb24pOiB2b2lkIHtcbiAgICBpZiAodGhpcy5kb3ZlTW9kYWwpIHJldHVybjtcbiAgICB0aGlzLmNsb3NlSGF0U2hvcCgpO1xuICAgIHRoaXMuZG92ZU1vZGFsT3BlbiA9IHRydWU7XG4gICAgdGhpcy5jYi5vbk1vZGFsU3RhdGVDaGFuZ2VkKHRydWUpO1xuXG4gICAgY29uc3QgdyA9IHRoaXMubGFzdFc7XG4gICAgY29uc3QgaCA9IHRoaXMubGFzdEg7XG4gICAgY29uc3QgY29tcGFjdCA9IHcgPCA5MDAgfHwgaCA8IDQ1MDtcbiAgICBjb25zdCBwYW5lbFcgPSBNYXRoLm1pbih3IC0gNDAsIDQ4MCk7XG4gICAgY29uc3QgcGFuZWxIID0gTWF0aC5taW4oaCAtIDQwLCAzMDApO1xuXG4gICAgY29uc3QgbW9kYWwgPSB0aGlzLnNjZW5lLmFkZC5jb250YWluZXIodyAvIDIsIGggLyAyKS5zZXREZXB0aCg4NSk7XG4gICAgY29uc3QgZGltID0gdGhpcy5zY2VuZS5hZGQucmVjdGFuZ2xlKDAsIDAsIHcgKiAyLCBoICogMiwgMHgxYTBkMDgsIDAuNjUpLnNldEludGVyYWN0aXZlKCk7XG4gICAgY29uc3QgcGFuZWwgPSB0aGlzLnNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIHBhbmVsLmZpbGxTdHlsZShDT0xPUlMuaXZvcnksIDEpO1xuICAgIHBhbmVsLmZpbGxSb3VuZGVkUmVjdCgtcGFuZWxXIC8gMiwgLXBhbmVsSCAvIDIsIHBhbmVsVywgcGFuZWxILCAyNCk7XG4gICAgcGFuZWwubGluZVN0eWxlKDUsIENPTE9SUy5nb2xkLCAxKTtcbiAgICBwYW5lbC5zdHJva2VSb3VuZGVkUmVjdCgtcGFuZWxXIC8gMiwgLXBhbmVsSCAvIDIsIHBhbmVsVywgcGFuZWxILCAyNCk7XG5cbiAgICBjb25zdCBkb3ZlSWNvbiA9IHRoaXMuc2NlbmUuYWRkLmltYWdlKC1wYW5lbFcgLyAyICsgNTQsIC1wYW5lbEggLyAyICsgNDQsICdjaXJjdXNfZG92ZScpLnNldFNjYWxlKDAuMTgpO1xuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5zY2VuZS5hZGRcbiAgICAgIC50ZXh0KDE0LCAtcGFuZWxIIC8gMiArIDM4LCBgTVlTVEVSWSBCT05VUyAoKyR7cXVlc3Rpb24ucmV3YXJkfSBUSVghKWAsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzIwcHgnIDogJzI0cHgnLFxuICAgICAgICBjb2xvcjogSEVYLmNyaW1zb24sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3QgcHJvbXB0VHh0ID0gdGhpcy5zY2VuZS5hZGRcbiAgICAgIC50ZXh0KDAsIC0xNCwgYCR7cXVlc3Rpb24ubGVmdH0gICA/ICAgJHtxdWVzdGlvbi5yaWdodH1gLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICc0OHB4JyA6ICc2MnB4JyxcbiAgICAgICAgY29sb3I6IEhFWC5pbmssXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3ViVHh0ID0gdGhpcy5zY2VuZS5hZGRcbiAgICAgIC50ZXh0KDAsIDM2LCAnUGljayB0aGUgdHJ1ZSBjb21wYXJpc29uIHN5bWJvbCEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGFSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiBIRVgud29vZERhcmssXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgbW9kYWwuYWRkKFtkaW0sIHBhbmVsLCBkb3ZlSWNvbiwgdGl0bGUsIHByb21wdFR4dCwgc3ViVHh0XSk7XG5cbiAgICBjb25zdCBzeW1ib2xzOiBDb21wYXJpc29uU3ltYm9sW10gPSBbJzwnLCAnPScsICc+J107XG4gICAgc3ltYm9scy5mb3JFYWNoKChzeW0sIGkpID0+IHtcbiAgICAgIGNvbnN0IGJ4ID0gKGkgLSAxKSAqIDExNjtcbiAgICAgIGNvbnN0IGJ0biA9IHRoaXMubWFrZVBpbGxCdXR0b24oc3ltLCA4NiwgNTYsIENPTE9SUy5nb2xkQnJpZ2h0LCBIRVguaW5rLCAzNCwgKCkgPT4ge1xuICAgICAgICBjb25zdCBpc0NvcnJlY3QgPSBzeW0gPT09IHF1ZXN0aW9uLmFuc3dlcjtcbiAgICAgICAgdGhpcy5jbG9zZURvdmVNb2RhbCgpO1xuICAgICAgICB0aGlzLmNiLm9uRG92ZUFuc3dlcmVkKGlzQ29ycmVjdCwgcXVlc3Rpb24ucmV3YXJkKTtcbiAgICAgIH0pO1xuICAgICAgYnRuLnNldFBvc2l0aW9uKGJ4LCBwYW5lbEggLyAyIC0gNDgpO1xuICAgICAgbW9kYWwuYWRkKGJ0bik7XG4gICAgfSk7XG5cbiAgICB0aGlzLmRvdmVNb2RhbCA9IG1vZGFsO1xuICB9XG5cbiAgcHVibGljIGNsb3NlRG92ZU1vZGFsKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmRvdmVNb2RhbCkge1xuICAgICAgdGhpcy5kb3ZlTW9kYWwuZGVzdHJveSgpO1xuICAgICAgdGhpcy5kb3ZlTW9kYWwgPSBudWxsO1xuICAgIH1cbiAgICB0aGlzLmRvdmVNb2RhbE9wZW4gPSBmYWxzZTtcbiAgICB0aGlzLmNiLm9uTW9kYWxTdGF0ZUNoYW5nZWQodGhpcy5oYXRTaG9wT3Blbik7XG4gIH1cblxuICBwdWJsaWMgc2hvd0dhbWVPdmVyKHNjb3JlOiBudW1iZXIsIGhpZ2hTY29yZTogbnVtYmVyLCB0aWNrZXRzRWFybmVkOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNsb3NlQWxsTW9kYWxzKCk7XG4gICAgdGhpcy5oaWRlR2FtZU92ZXIoKTtcbiAgICB0aGlzLmh1ZEdyb3VwLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgY29uc3QgdyA9IHRoaXMubGFzdFc7XG4gICAgY29uc3QgaCA9IHRoaXMubGFzdEg7XG4gICAgY29uc3QgY29tcGFjdCA9IHcgPCA5MDAgfHwgaCA8IDQ1MDtcbiAgICBjb25zdCBwYW5lbFcgPSA0NjA7XG4gICAgY29uc3QgcGFuZWxIID0gMzEwO1xuXG4gICAgY29uc3QgZyA9IHRoaXMuc2NlbmUuYWRkLmNvbnRhaW5lcih3IC8gMiwgaCAvIDIpLnNldERlcHRoKDc1KS5zZXRTY2FsZShjb21wYWN0ID8gMC44NCA6IDEpO1xuICAgIGNvbnN0IGRpbSA9IHRoaXMuc2NlbmUuYWRkLnJlY3RhbmdsZSgwLCAwLCB3ICogMi41LCBoICogMi41LCAweDFhMGQwOCwgMC42KS5zZXRJbnRlcmFjdGl2ZSgpO1xuICAgIGNvbnN0IGNhcmQgPSB0aGlzLnNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIGNhcmQuZmlsbFN0eWxlKENPTE9SUy5pdm9yeSwgMSk7XG4gICAgY2FyZC5maWxsUm91bmRlZFJlY3QoLXBhbmVsVyAvIDIsIC1wYW5lbEggLyAyLCBwYW5lbFcsIHBhbmVsSCwgMjYpO1xuICAgIGNhcmQubGluZVN0eWxlKDUsIENPTE9SUy5jcmltc29uLCAxKTtcbiAgICBjYXJkLnN0cm9rZVJvdW5kZWRSZWN0KC1wYW5lbFcgLyAyLCAtcGFuZWxIIC8gMiwgcGFuZWxXLCBwYW5lbEgsIDI2KTtcblxuICAgIGNvbnN0IGhlYWRpbmcgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgLTEwNCwgJ1dIQVQgQSBDSVJDVVMgU0hPVyEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzM0cHgnLFxuICAgICAgICBjb2xvcjogSEVYLmNyaW1zb24sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29uc3Qgc3RhdHMgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgLnRleHQoXG4gICAgICAgIDAsXG4gICAgICAgIC0yMixcbiAgICAgICAgYFNjb3JlOiAke3Njb3JlfVxcbkJlc3QgU2NvcmU6ICR7aGlnaFNjb3JlfVxcblRpY2tldHMgV29uOiArJHt0aWNrZXRzRWFybmVkfWAsXG4gICAgICAgIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgIGZvbnRTaXplOiAnMjFweCcsXG4gICAgICAgICAgY29sb3I6IEhFWC5pbmssXG4gICAgICAgICAgYWxpZ246ICdjZW50ZXInLFxuICAgICAgICAgIGxpbmVTcGFjaW5nOiA4LFxuICAgICAgICB9XG4gICAgICApXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCByZXBsYXlCdG4gPSB0aGlzLm1ha2VQaWxsQnV0dG9uKCdQTEFZIEFHQUlOJywgMTkwLCA1NiwgQ09MT1JTLmNyaW1zb24sIEhFWC5pdm9yeSwgMjQsICgpID0+IHtcbiAgICAgIGNpcmN1c0F1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNiLm9uUmVzdGFydEdhbWUoKTtcbiAgICB9KTtcbiAgICByZXBsYXlCdG4uc2V0UG9zaXRpb24oLTk2LCA5NCk7XG5cbiAgICBjb25zdCBzaG9wQnRuID0gdGhpcy5tYWtlUGlsbEJ1dHRvbignSEFUIFNIT1AnLCAxNTYsIDU2LCBDT0xPUlMuZ29sZCwgSEVYLmluaywgMjIsICgpID0+IHtcbiAgICAgIGNpcmN1c0F1ZGlvLnBsYXlTZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLm9wZW5IYXRTaG9wKCk7XG4gICAgfSk7XG4gICAgc2hvcEJ0bi5zZXRQb3NpdGlvbig5OCwgOTQpO1xuXG4gICAgZy5hZGQoW2RpbSwgY2FyZCwgaGVhZGluZywgc3RhdHMsIHJlcGxheUJ0biwgc2hvcEJ0bl0pO1xuICAgIHRoaXMuZ2FtZU92ZXJHcm91cCA9IGc7XG4gIH1cblxuICBwdWJsaWMgaGlkZUdhbWVPdmVyKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmdhbWVPdmVyR3JvdXApIHtcbiAgICAgIHRoaXMuZ2FtZU92ZXJHcm91cC5kZXN0cm95KCk7XG4gICAgICB0aGlzLmdhbWVPdmVyR3JvdXAgPSBudWxsO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBjbG9zZUFsbE1vZGFscygpOiB2b2lkIHtcbiAgICB0aGlzLmNsb3NlSGF0U2hvcCgpO1xuICAgIHRoaXMuY2xvc2VEb3ZlTW9kYWwoKTtcbiAgfVxufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IENPTE9SUywgSEFUUywgSEVYIH0gZnJvbSAnLi4vZGF0YS9nYW1lRGF0YSc7XG5pbXBvcnQgeyBDb21wYXJpc29uU3ltYm9sLCBIYXREZWZpbml0aW9uIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgY2lyY3VzQXVkaW8gfSBmcm9tICcuL2F1ZGlvJztcblxuaW50ZXJmYWNlIEJlYXJBY3RvciB7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuU3ByaXRlO1xuICBoYXRTcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgc2lkZTogJ2xlZnQnIHwgJ3JpZ2h0JztcbiAgc2xvdEluZGV4OiBudW1iZXI7XG4gIGJhc2VMb2NhbFg6IG51bWJlcjtcbiAgYmFzZUxvY2FsWTogbnVtYmVyO1xuICBob3BQcm9ncmVzczogbnVtYmVyO1xuICBib3VuY2VQaGFzZTogbnVtYmVyO1xuICAvLyBUdW1ibGluZyBwaHlzaWNzIHN0YXRlIHdoZW4gd3Jvbmcgc3ltYm9sIHRpcHMgdGhlIGJlYW1cbiAgdHVtYmxpbmc6IGJvb2xlYW47XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHZyOiBudW1iZXI7XG4gIHdvcmxkWDogbnVtYmVyO1xuICB3b3JsZFk6IG51bWJlcjtcbiAgLy8gUHlyYW1pZCBjZWxlYnJhdGlvbiB0YXJnZXRcbiAgcHlyYW1pZFg6IG51bWJlcjtcbiAgcHlyYW1pZFk6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFNlZXNhd1JpZyB7XG4gIHByaXZhdGUgc2NlbmU6IFBoYXNlci5TY2VuZTtcbiAgcHVibGljIHBpdm90WCA9IDY0MDtcbiAgcHVibGljIHBpdm90WSA9IDQzMDtcbiAgcHVibGljIHVuaXRTY2FsZSA9IDE7XG5cbiAgcHVibGljIGxlZnRDb3VudCA9IDA7XG4gIHB1YmxpYyByaWdodENvdW50ID0gMDtcbiAgcHVibGljIGFuZ2xlID0gMDsgLy8gcmFkaWFucywgcG9zaXRpdmUgdGlsdHMgcmlnaHQgc2lkZSBkb3duXG4gIHB1YmxpYyBhbmd1bGFyVmVsID0gMDtcbiAgcHVibGljIGxvY2tlZCA9IGZhbHNlO1xuICBwdWJsaWMgbG9ja2VkU3ltYm9sOiBDb21wYXJpc29uU3ltYm9sIHwgbnVsbCA9IG51bGw7XG4gIHB1YmxpYyBjZWxlYnJhdGluZyA9IGZhbHNlO1xuICBwdWJsaWMgdHVtYmxpbmcgPSBmYWxzZTtcblxuICBwcml2YXRlIGZ1bGNydW06IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBiZWFtQ29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGJlYW1TcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBrZXlob2xlR2xvdzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGxvY2tlZEJhZGdlQ29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGxvY2tlZEJhZGdlQmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBsb2NrZWRCYWRnZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuXG4gIHByaXZhdGUgbGVmdENvdW50QmFkZ2U6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgbGVmdENvdW50VGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgcmlnaHRDb3VudEJhZGdlOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHJpZ2h0Q291bnRUZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGxlZnRQbHVzQnRuOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGxlZnRNaW51c0J0bjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSByaWdodFBsdXNCdG46IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgcmlnaHRNaW51c0J0bjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBhZGp1c3RDb250cm9sc1Zpc2libGUgPSBmYWxzZTtcblxuICBwcml2YXRlIGJlYXJzOiBCZWFyQWN0b3JbXSA9IFtdO1xuICBwcml2YXRlIGVxdWlwcGVkSGF0OiBIYXREZWZpbml0aW9uID0gSEFUU1sxXTtcbiAgcHJpdmF0ZSBvbkFkanVzdENhbGxiYWNrOiAoKHNpZGU6ICdsZWZ0JyB8ICdyaWdodCcsIGRlbHRhOiAxIHwgLTEpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgY29uc3RydWN0b3Ioc2NlbmU6IFBoYXNlci5TY2VuZSkge1xuICAgIHRoaXMuc2NlbmUgPSBzY2VuZTtcblxuICAgIC8vIEZ1bGNydW0gc3RhbmRzIGJlaGluZCB0aGUgYmVhbVxuICAgIHRoaXMuZnVsY3J1bSA9IHNjZW5lLmFkZC5pbWFnZSgwLCAwLCAnc2Vlc2F3X2Z1bGNydW0nKS5zZXRPcmlnaW4oMC41LCAwLjE0KS5zZXREZXB0aCgxMik7XG5cbiAgICAvLyBCZWFtIGNvbnRhaW5lciByb3RhdGVzIGFyb3VuZCBwaXZvdFxuICAgIHRoaXMuYmVhbUNvbnRhaW5lciA9IHNjZW5lLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTYpO1xuICAgIHRoaXMuYmVhbVNwcml0ZSA9IHNjZW5lLmFkZC5pbWFnZSgwLCAwLCAnc2Vlc2F3X2JlYW0nKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMua2V5aG9sZUdsb3cgPSBzY2VuZS5hZGQuaW1hZ2UoMCwgMCwgJ3NvZnRfZ2xvdycpLnNldEFscGhhKDApLnNldERlcHRoKDE3KTtcbiAgICB0aGlzLmJlYW1Db250YWluZXIuYWRkKFt0aGlzLmJlYW1TcHJpdGUsIHRoaXMua2V5aG9sZUdsb3ddKTtcblxuICAgIC8vIExvY2tlZCBiYWRnZSBzaXRzIGluIGNlbnRlciBvZiBmdWxjcnVtIHdoZW4gbG9ja2VkXG4gICAgdGhpcy5sb2NrZWRCYWRnZUNvbnRhaW5lciA9IHNjZW5lLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjYpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMubG9ja2VkQmFkZ2VCZyA9IHNjZW5lLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMubG9ja2VkQmFkZ2VUZXh0ID0gc2NlbmUuYWRkXG4gICAgICAudGV4dCgwLCAtMSwgJz0nLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzQycHgnLFxuICAgICAgICBjb2xvcjogSEVYLmluayxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG4gICAgdGhpcy5sb2NrZWRCYWRnZUNvbnRhaW5lci5hZGQoW3RoaXMubG9ja2VkQmFkZ2VCZywgdGhpcy5sb2NrZWRCYWRnZVRleHRdKTtcblxuICAgIC8vIENvdW50IGJhZGdlcyBmbG9hdCBuZWF0bHkgYmVsb3cvYmVzaWRlIGVhY2ggcGFuXG4gICAgY29uc3QgbGVmdEJhZGdlID0gdGhpcy5jcmVhdGVDb3VudEJhZGdlKENPTE9SUy5jcmltc29uKTtcbiAgICB0aGlzLmxlZnRDb3VudEJhZGdlID0gbGVmdEJhZGdlLmNvbnRhaW5lcjtcbiAgICB0aGlzLmxlZnRDb3VudFRleHQgPSBsZWZ0QmFkZ2UudGV4dDtcblxuICAgIGNvbnN0IHJpZ2h0QmFkZ2UgPSB0aGlzLmNyZWF0ZUNvdW50QmFkZ2UoQ09MT1JTLm1pbnREYXJrKTtcbiAgICB0aGlzLnJpZ2h0Q291bnRCYWRnZSA9IHJpZ2h0QmFkZ2UuY29udGFpbmVyO1xuICAgIHRoaXMucmlnaHRDb3VudFRleHQgPSByaWdodEJhZGdlLnRleHQ7XG5cbiAgICAvLyBXb29kZW4gKy8tIGJlYXIgYWRqdXN0ZXIgYnV0dG9uc1xuICAgIHRoaXMubGVmdFBsdXNCdG4gPSB0aGlzLmNyZWF0ZUFkanVzdEJ1dHRvbignKycsIENPTE9SUy5taW50LCAoKSA9PiB0aGlzLm9uQWRqdXN0Q2FsbGJhY2s/LignbGVmdCcsIDEpKTtcbiAgICB0aGlzLmxlZnRNaW51c0J0biA9IHRoaXMuY3JlYXRlQWRqdXN0QnV0dG9uKCdcdTIyMTInLCBDT0xPUlMucm9zZSwgKCkgPT4gdGhpcy5vbkFkanVzdENhbGxiYWNrPy4oJ2xlZnQnLCAtMSkpO1xuICAgIHRoaXMucmlnaHRQbHVzQnRuID0gdGhpcy5jcmVhdGVBZGp1c3RCdXR0b24oJysnLCBDT0xPUlMubWludCwgKCkgPT4gdGhpcy5vbkFkanVzdENhbGxiYWNrPy4oJ3JpZ2h0JywgMSkpO1xuICAgIHRoaXMucmlnaHRNaW51c0J0biA9IHRoaXMuY3JlYXRlQWRqdXN0QnV0dG9uKCdcdTIyMTInLCBDT0xPUlMucm9zZSwgKCkgPT4gdGhpcy5vbkFkanVzdENhbGxiYWNrPy4oJ3JpZ2h0JywgLTEpKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRPbkFkanVzdChjYjogKHNpZGU6ICdsZWZ0JyB8ICdyaWdodCcsIGRlbHRhOiAxIHwgLTEpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLm9uQWRqdXN0Q2FsbGJhY2sgPSBjYjtcbiAgfVxuXG4gIHB1YmxpYyBzZXRBZGp1c3RDb250cm9sc1Zpc2libGUodmlzaWJsZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYWRqdXN0Q29udHJvbHNWaXNpYmxlID0gdmlzaWJsZTtcbiAgICB0aGlzLmxlZnRQbHVzQnRuLnNldFZpc2libGUodmlzaWJsZSk7XG4gICAgdGhpcy5sZWZ0TWludXNCdG4uc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICB0aGlzLnJpZ2h0UGx1c0J0bi5zZXRWaXNpYmxlKHZpc2libGUpO1xuICAgIHRoaXMucmlnaHRNaW51c0J0bi5zZXRWaXNpYmxlKHZpc2libGUpO1xuICB9XG5cbiAgcHVibGljIHNldENvdW50QmFkZ2VzVmlzaWJsZSh2aXNpYmxlOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5sZWZ0Q291bnRCYWRnZS5zZXRWaXNpYmxlKHZpc2libGUpO1xuICAgIHRoaXMucmlnaHRDb3VudEJhZGdlLnNldFZpc2libGUodmlzaWJsZSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUNvdW50QmFkZ2UoYWNjZW50Q29sb3I6IG51bWJlcik6IHtcbiAgICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gICAgdGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIH0ge1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuc2NlbmUuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyNCk7XG4gICAgY29uc3QgZyA9IHRoaXMuc2NlbmUuYWRkLmdyYXBoaWNzKCk7XG4gICAgZy5maWxsU3R5bGUoQ09MT1JTLmluaywgMC4yNSk7XG4gICAgZy5maWxsQ2lyY2xlKDAsIDQsIDMwKTtcbiAgICBnLmZpbGxTdHlsZShDT0xPUlMuaXZvcnksIDEpO1xuICAgIGcuZmlsbENpcmNsZSgwLCAwLCAyOCk7XG4gICAgZy5saW5lU3R5bGUoNCwgYWNjZW50Q29sb3IsIDEpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKDAsIDAsIDI4KTtcbiAgICBjb25zdCB0ZXh0ID0gdGhpcy5zY2VuZS5hZGRcbiAgICAgIC50ZXh0KDAsIDEsICcwJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICczMHB4JyxcbiAgICAgICAgY29sb3I6IEhFWC5pbmssXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgIGNvbnRhaW5lci5hZGQoW2csIHRleHRdKTtcbiAgICByZXR1cm4geyBjb250YWluZXIsIHRleHQgfTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQWRqdXN0QnV0dG9uKFxuICAgIGxhYmVsOiBzdHJpbmcsXG4gICAgZmlsbENvbG9yOiBudW1iZXIsXG4gICAgb25DbGljazogKCkgPT4gdm9pZFxuICApOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyIHtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLnNjZW5lLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMjgpO1xuICAgIGNvbnN0IGJnID0gdGhpcy5zY2VuZS5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBkcmF3ID0gKHByZXNzZWQ6IGJvb2xlYW4pID0+IHtcbiAgICAgIGJnLmNsZWFyKCk7XG4gICAgICBiZy5maWxsU3R5bGUoQ09MT1JTLmluaywgMC4zNSk7XG4gICAgICBiZy5maWxsUm91bmRlZFJlY3QoLTI0LCBwcmVzc2VkID8gLTIwIDogLTE4LCA0OCwgNDYsIDEzKTtcbiAgICAgIGJnLmZpbGxTdHlsZShmaWxsQ29sb3IsIDEpO1xuICAgICAgYmcuZmlsbFJvdW5kZWRSZWN0KC0yNCwgcHJlc3NlZCA/IC0yMSA6IC0yNCwgNDgsIDQ2LCAxMyk7XG4gICAgICBiZy5saW5lU3R5bGUoMywgQ09MT1JTLmluaywgMSk7XG4gICAgICBiZy5zdHJva2VSb3VuZGVkUmVjdCgtMjQsIHByZXNzZWQgPyAtMjEgOiAtMjQsIDQ4LCA0NiwgMTMpO1xuICAgIH07XG4gICAgZHJhdyhmYWxzZSk7XG5cbiAgICBjb25zdCB0eHQgPSB0aGlzLnNjZW5lLmFkZFxuICAgICAgLnRleHQoMCwgLTIsIGxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzMwcHgnLFxuICAgICAgICBjb2xvcjogSEVYLmluayxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb250YWluZXIuYWRkKFtiZywgdHh0XSk7XG4gICAgY29udGFpbmVyLnNldFNpemUoNTIsIDUyKTtcbiAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAoKSA9PiB7XG4gICAgICBkcmF3KHRydWUpO1xuICAgICAgdGhpcy5zY2VuZS50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogY29udGFpbmVyLFxuICAgICAgICBzY2FsZVg6IHRoaXMudW5pdFNjYWxlICogMC45MixcbiAgICAgICAgc2NhbGVZOiB0aGlzLnVuaXRTY2FsZSAqIDAuOTIsXG4gICAgICAgIGR1cmF0aW9uOiA3MCxcbiAgICAgICAgeW95bzogdHJ1ZSxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gZHJhdyhmYWxzZSksXG4gICAgICB9KTtcbiAgICAgIG9uQ2xpY2soKTtcbiAgICB9KTtcbiAgICBjb250YWluZXIub24oJ3BvaW50ZXJvdXQnLCAoKSA9PiBkcmF3KGZhbHNlKSk7XG4gICAgcmV0dXJuIGNvbnRhaW5lcjtcbiAgfVxuXG4gIHB1YmxpYyBsYXlvdXQocGl2b3RYOiBudW1iZXIsIHBpdm90WTogbnVtYmVyLCB1bml0U2NhbGU6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMucGl2b3RYID0gcGl2b3RYO1xuICAgIHRoaXMucGl2b3RZID0gcGl2b3RZO1xuICAgIHRoaXMudW5pdFNjYWxlID0gdW5pdFNjYWxlO1xuXG4gICAgdGhpcy5mdWxjcnVtLnNldFBvc2l0aW9uKHBpdm90WCwgcGl2b3RZICsgNiAqIHVuaXRTY2FsZSk7XG4gICAgdGhpcy5mdWxjcnVtLnNldFNjYWxlKDAuNTIgKiB1bml0U2NhbGUpO1xuXG4gICAgdGhpcy5iZWFtQ29udGFpbmVyLnNldFBvc2l0aW9uKHBpdm90WCwgcGl2b3RZKTtcbiAgICB0aGlzLmJlYW1TcHJpdGUuc2V0U2NhbGUoMC42OCAqIHVuaXRTY2FsZSwgMC41NiAqIHVuaXRTY2FsZSk7XG4gICAgdGhpcy5rZXlob2xlR2xvdy5zZXRTY2FsZSgxLjYgKiB1bml0U2NhbGUpO1xuXG4gICAgdGhpcy5sb2NrZWRCYWRnZUNvbnRhaW5lci5zZXRQb3NpdGlvbihwaXZvdFgsIHBpdm90WSk7XG4gICAgdGhpcy5sb2NrZWRCYWRnZUNvbnRhaW5lci5zZXRTY2FsZSh1bml0U2NhbGUpO1xuXG4gICAgdGhpcy5sZWZ0Q291bnRCYWRnZS5zZXRTY2FsZSh1bml0U2NhbGUpO1xuICAgIHRoaXMucmlnaHRDb3VudEJhZGdlLnNldFNjYWxlKHVuaXRTY2FsZSk7XG4gICAgdGhpcy5sZWZ0UGx1c0J0bi5zZXRTY2FsZSh1bml0U2NhbGUpO1xuICAgIHRoaXMubGVmdE1pbnVzQnRuLnNldFNjYWxlKHVuaXRTY2FsZSk7XG4gICAgdGhpcy5yaWdodFBsdXNCdG4uc2V0U2NhbGUodW5pdFNjYWxlKTtcbiAgICB0aGlzLnJpZ2h0TWludXNCdG4uc2V0U2NhbGUodW5pdFNjYWxlKTtcblxuICAgIHRoaXMucmVjb21wdXRlQmVhclNsb3RzKCk7XG4gICAgdGhpcy5zeW5jT3ZlcmxheVBvc2l0aW9ucygpO1xuICB9XG5cbiAgcHVibGljIHNldEVxdWlwcGVkSGF0KGhhdElkOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBmb3VuZCA9IEhBVFMuZmluZCgoaCkgPT4gaC5pZCA9PT0gaGF0SWQpID8/IEhBVFNbMV07XG4gICAgdGhpcy5lcXVpcHBlZEhhdCA9IGZvdW5kO1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJlYXJzKSB7XG4gICAgICB0aGlzLmFwcGx5SGF0VG9CZWFyKGIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlIYXRUb0JlYXIoYjogQmVhckFjdG9yKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuZXF1aXBwZWRIYXQuZnJhbWUgPCAwKSB7XG4gICAgICBiLmhhdFNwcml0ZS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgYi5oYXRTcHJpdGUuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIGIuaGF0U3ByaXRlLnNldEZyYW1lKHRoaXMuZXF1aXBwZWRIYXQuZnJhbWUpO1xuICAgICAgYi5oYXRTcHJpdGUuc2V0U2NhbGUodGhpcy5lcXVpcHBlZEhhdC5zY2FsZUJlYXIgKiB0aGlzLnVuaXRTY2FsZSk7XG4gICAgICBiLmhhdFNwcml0ZS5zZXRQb3NpdGlvbigwLCB0aGlzLmVxdWlwcGVkSGF0Lm9mZnNldFlCZWFyICogdGhpcy51bml0U2NhbGUpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzZXRDb3VudHMobGVmdDogbnVtYmVyLCByaWdodDogbnVtYmVyLCBhbmltYXRlRW50cmFuY2UgPSB0cnVlKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhckJlYXJzKCk7XG4gICAgdGhpcy5sZWZ0Q291bnQgPSBQaGFzZXIuTWF0aC5DbGFtcChsZWZ0LCAwLCAxMCk7XG4gICAgdGhpcy5yaWdodENvdW50ID0gUGhhc2VyLk1hdGguQ2xhbXAocmlnaHQsIDAsIDEwKTtcbiAgICB0aGlzLmxvY2tlZCA9IGZhbHNlO1xuICAgIHRoaXMubG9ja2VkU3ltYm9sID0gbnVsbDtcbiAgICB0aGlzLmNlbGVicmF0aW5nID0gZmFsc2U7XG4gICAgdGhpcy50dW1ibGluZyA9IGZhbHNlO1xuICAgIHRoaXMubG9ja2VkQmFkZ2VDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5rZXlob2xlR2xvdy5zZXRBbHBoYSgwKTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdGhpcy5sZWZ0Q291bnQ7IGkrKykge1xuICAgICAgdGhpcy5zcGF3bkJlYXIoJ2xlZnQnLCBpLCBhbmltYXRlRW50cmFuY2UgPyBpICogMC4wNiA6IDApO1xuICAgIH1cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMucmlnaHRDb3VudDsgaSsrKSB7XG4gICAgICB0aGlzLnNwYXduQmVhcigncmlnaHQnLCBpLCBhbmltYXRlRW50cmFuY2UgPyBpICogMC4wNiA6IDApO1xuICAgIH1cblxuICAgIHRoaXMucmVjb21wdXRlQmVhclNsb3RzKCk7XG4gICAgdGhpcy51cGRhdGVDb3VudFRleHQoKTtcblxuICAgIC8vIEdpdmUgYSBsaXZlbHkgaW5pdGlhbCB3ZWlnaHQgaW1wdWxzZSBzbyB0aGUgc2Vlc2F3IHZpc2libHkgcmVhY3RzXG4gICAgY29uc3QgZGlmZiA9IHRoaXMucmlnaHRDb3VudCAtIHRoaXMubGVmdENvdW50O1xuICAgIHRoaXMuYW5ndWxhclZlbCArPSBkaWZmICogMC4xMjtcbiAgfVxuXG4gIHB1YmxpYyBhZGp1c3RTaWRlKHNpZGU6ICdsZWZ0JyB8ICdyaWdodCcsIGRlbHRhOiAxIHwgLTEpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5sb2NrZWQgfHwgdGhpcy5jZWxlYnJhdGluZyB8fCB0aGlzLnR1bWJsaW5nKSByZXR1cm4gZmFsc2U7XG4gICAgaWYgKHNpZGUgPT09ICdsZWZ0Jykge1xuICAgICAgY29uc3QgbmV4dCA9IHRoaXMubGVmdENvdW50ICsgZGVsdGE7XG4gICAgICBpZiAobmV4dCA8IDEgfHwgbmV4dCA+IDEwKSByZXR1cm4gZmFsc2U7XG4gICAgICBpZiAoZGVsdGEgPiAwKSB7XG4gICAgICAgIHRoaXMubGVmdENvdW50ID0gbmV4dDtcbiAgICAgICAgdGhpcy5zcGF3bkJlYXIoJ2xlZnQnLCB0aGlzLmxlZnRDb3VudCAtIDEsIDApO1xuICAgICAgICB0aGlzLmFuZ3VsYXJWZWwgLT0gMC40MjtcbiAgICAgICAgY2lyY3VzQXVkaW8ucGxheVNmeCgnYmVhcl9ob3AnLCAwLjc1KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucmVtb3ZlTGFzdEJlYXIoJ2xlZnQnKTtcbiAgICAgICAgdGhpcy5sZWZ0Q291bnQgPSBuZXh0O1xuICAgICAgICB0aGlzLmFuZ3VsYXJWZWwgKz0gMC4zO1xuICAgICAgICBjaXJjdXNBdWRpby5wbGF5U2Z4KCdiZWFyX3JlbW92ZScsIDAuNyk7XG4gICAgICB9XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IG5leHQgPSB0aGlzLnJpZ2h0Q291bnQgKyBkZWx0YTtcbiAgICAgIGlmIChuZXh0IDwgMSB8fCBuZXh0ID4gMTApIHJldHVybiBmYWxzZTtcbiAgICAgIGlmIChkZWx0YSA+IDApIHtcbiAgICAgICAgdGhpcy5yaWdodENvdW50ID0gbmV4dDtcbiAgICAgICAgdGhpcy5zcGF3bkJlYXIoJ3JpZ2h0JywgdGhpcy5yaWdodENvdW50IC0gMSwgMCk7XG4gICAgICAgIHRoaXMuYW5ndWxhclZlbCArPSAwLjQyO1xuICAgICAgICBjaXJjdXNBdWRpby5wbGF5U2Z4KCdiZWFyX2hvcCcsIDAuNzUpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5yZW1vdmVMYXN0QmVhcigncmlnaHQnKTtcbiAgICAgICAgdGhpcy5yaWdodENvdW50ID0gbmV4dDtcbiAgICAgICAgdGhpcy5hbmd1bGFyVmVsIC09IDAuMztcbiAgICAgICAgY2lyY3VzQXVkaW8ucGxheVNmeCgnYmVhcl9yZW1vdmUnLCAwLjcpO1xuICAgICAgfVxuICAgIH1cbiAgICB0aGlzLnJlY29tcHV0ZUJlYXJTbG90cygpO1xuICAgIHRoaXMudXBkYXRlQ291bnRUZXh0KCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwcml2YXRlIHNwYXduQmVhcihzaWRlOiAnbGVmdCcgfCAncmlnaHQnLCBzbG90SW5kZXg6IG51bWJlciwgZGVsYXlTZWM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuc2NlbmUuYWRkLmNvbnRhaW5lcigwLCAwKS5zZXREZXB0aCgyMCk7XG4gICAgY29uc3Qgc3ByaXRlID0gdGhpcy5zY2VuZS5hZGQuc3ByaXRlKDAsIDAsICdjaXJjdXNfYmVhcicpLnNldE9yaWdpbigwLjUsIDAuOTIpO1xuICAgIHNwcml0ZS5zZXRTY2FsZSgwLjE2NSAqIHRoaXMudW5pdFNjYWxlKTtcblxuICAgIGNvbnN0IGhhdFNwcml0ZSA9IHRoaXMuc2NlbmUuYWRkLmltYWdlKDAsIDAsICdjaXJjdXNfaGF0cycsIE1hdGgubWF4KDAsIHRoaXMuZXF1aXBwZWRIYXQuZnJhbWUpKS5zZXRPcmlnaW4oMC41LCAwLjk0KTtcbiAgICBjb250YWluZXIuYWRkKFtzcHJpdGUsIGhhdFNwcml0ZV0pO1xuXG4gICAgY29uc3QgYWN0b3I6IEJlYXJBY3RvciA9IHtcbiAgICAgIGNvbnRhaW5lcixcbiAgICAgIHNwcml0ZSxcbiAgICAgIGhhdFNwcml0ZSxcbiAgICAgIHNpZGUsXG4gICAgICBzbG90SW5kZXgsXG4gICAgICBiYXNlTG9jYWxYOiAwLFxuICAgICAgYmFzZUxvY2FsWTogMCxcbiAgICAgIGhvcFByb2dyZXNzOiAtZGVsYXlTZWMsXG4gICAgICBib3VuY2VQaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgdHVtYmxpbmc6IGZhbHNlLFxuICAgICAgdng6IDAsXG4gICAgICB2eTogMCxcbiAgICAgIHZyOiAwLFxuICAgICAgd29ybGRYOiB0aGlzLnBpdm90WCxcbiAgICAgIHdvcmxkWTogdGhpcy5waXZvdFksXG4gICAgICBweXJhbWlkWDogMCxcbiAgICAgIHB5cmFtaWRZOiAwLFxuICAgIH07XG5cbiAgICB0aGlzLmFwcGx5SGF0VG9CZWFyKGFjdG9yKTtcbiAgICB0aGlzLmJlYXJzLnB1c2goYWN0b3IpO1xuICAgIHRoaXMuYmVhbUNvbnRhaW5lci5hZGQoY29udGFpbmVyKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVtb3ZlTGFzdEJlYXIoc2lkZTogJ2xlZnQnIHwgJ3JpZ2h0Jyk6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmJlYXJzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBpZiAodGhpcy5iZWFyc1tpXS5zaWRlID09PSBzaWRlKSB7XG4gICAgICAgIHRoaXMuYmVhcnNbaV0uY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5iZWFycy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGNsZWFyQmVhcnMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYmVhcnMpIHtcbiAgICAgIGIuY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5iZWFycyA9IFtdO1xuICB9XG5cbiAgcHJpdmF0ZSByZWNvbXB1dGVCZWFyU2xvdHMoKTogdm9pZCB7XG4gICAgY29uc3QgbGVmdEJlYXJzID0gdGhpcy5iZWFycy5maWx0ZXIoKGIpID0+IGIuc2lkZSA9PT0gJ2xlZnQnKTtcbiAgICBjb25zdCByaWdodEJlYXJzID0gdGhpcy5iZWFycy5maWx0ZXIoKGIpID0+IGIuc2lkZSA9PT0gJ3JpZ2h0Jyk7XG5cbiAgICBjb25zdCBhc3NpZ25Hcm91cCA9IChncm91cDogQmVhckFjdG9yW10sIGRpcjogLTEgfCAxKSA9PiB7XG4gICAgICBjb25zdCBjb3VudCA9IGdyb3VwLmxlbmd0aDtcbiAgICAgIGNvbnN0IGNlbnRlckRpc3QgPSAxNjUgKiB0aGlzLnVuaXRTY2FsZTtcbiAgICAgIGNvbnN0IGJlYXJXID0gNDMgKiB0aGlzLnVuaXRTY2FsZTtcbiAgICAgIGNvbnN0IHJvd0ggPSA1OCAqIHRoaXMudW5pdFNjYWxlO1xuICAgICAgY29uc3QgYmVhbVRvcFkgPSAtNDMgKiB0aGlzLnVuaXRTY2FsZTtcblxuICAgICAgLy8gQXJyYW5nZSBjbGVhbmx5IGluIDEgb3IgMiBjb3p5IHJvd3MgKGJvdHRvbSByb3cgdXAgdG8gNSwgc2Vjb25kIHJvdyBzdGFja2VkIG9uIHRvcClcbiAgICAgIGNvbnN0IGJvdHRvbVJvd01heCA9IE1hdGgubWluKDUsIGNvdW50KTtcbiAgICAgIGNvbnN0IHRvcFJvd0NvdW50ID0gTWF0aC5tYXgoMCwgY291bnQgLSBib3R0b21Sb3dNYXgpO1xuXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgICAgY29uc3QgYiA9IGdyb3VwW2ldO1xuICAgICAgICBiLnNsb3RJbmRleCA9IGk7XG4gICAgICAgIGIuc3ByaXRlLnNldFNjYWxlKDAuMTY1ICogdGhpcy51bml0U2NhbGUpO1xuICAgICAgICB0aGlzLmFwcGx5SGF0VG9CZWFyKGIpO1xuXG4gICAgICAgIGlmIChpIDwgYm90dG9tUm93TWF4KSB7XG4gICAgICAgICAgY29uc3Qgb2Zmc2V0ID0gKGkgLSAoYm90dG9tUm93TWF4IC0gMSkgLyAyKSAqIGJlYXJXO1xuICAgICAgICAgIGIuYmFzZUxvY2FsWCA9IGRpciAqIGNlbnRlckRpc3QgKyBvZmZzZXQ7XG4gICAgICAgICAgYi5iYXNlTG9jYWxZID0gYmVhbVRvcFk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgY29uc3QgdG9wSWR4ID0gaSAtIGJvdHRvbVJvd01heDtcbiAgICAgICAgICBjb25zdCBvZmZzZXQgPSAodG9wSWR4IC0gKHRvcFJvd0NvdW50IC0gMSkgLyAyKSAqIGJlYXJXO1xuICAgICAgICAgIGIuYmFzZUxvY2FsWCA9IGRpciAqIGNlbnRlckRpc3QgKyBvZmZzZXQ7XG4gICAgICAgICAgYi5iYXNlTG9jYWxZID0gYmVhbVRvcFkgLSByb3dIO1xuICAgICAgICB9XG5cbiAgICAgICAgLy8gQ29tcHV0ZSBweXJhbWlkIGNlbGVicmF0aW9uIHN0YWNrIHBvc2l0aW9ucyAobmVhdCB0cmlhbmdsZSBweXJhbWlkISlcbiAgICAgICAgLy8gUm93IGNhcGFjaXRpZXMgZnJvbSBib3R0b206IDQsIDMsIDIsIDEgKGhhbmRsZXMgdXAgdG8gMTAgYmVhcnMpXG4gICAgICAgIGNvbnN0IHB5cmFtaWRSb3dzID0gWzQsIDMsIDIsIDFdO1xuICAgICAgICBsZXQgcmVtID0gaTtcbiAgICAgICAgbGV0IHBSb3cgPSAwO1xuICAgICAgICB3aGlsZSAocFJvdyA8IHB5cmFtaWRSb3dzLmxlbmd0aCAtIDEgJiYgcmVtID49IHB5cmFtaWRSb3dzW3BSb3ddKSB7XG4gICAgICAgICAgcmVtIC09IHB5cmFtaWRSb3dzW3BSb3ddO1xuICAgICAgICAgIHBSb3crKztcbiAgICAgICAgfVxuICAgICAgICBjb25zdCByb3dMZW4gPSBNYXRoLm1pbihweXJhbWlkUm93c1twUm93XSwgTWF0aC5tYXgoMSwgY291bnQgLSBweXJhbWlkUm93cy5zbGljZSgwLCBwUm93KS5yZWR1Y2UoKGEsIGMpID0+IGEgKyBjLCAwKSkpO1xuICAgICAgICBjb25zdCBwT2Zmc2V0ID0gKHJlbSAtIChyb3dMZW4gLSAxKSAvIDIpICogKDM4ICogdGhpcy51bml0U2NhbGUpO1xuICAgICAgICBiLnB5cmFtaWRYID0gZGlyICogY2VudGVyRGlzdCArIHBPZmZzZXQ7XG4gICAgICAgIGIucHlyYW1pZFkgPSBiZWFtVG9wWSAtIHBSb3cgKiAoNDggKiB0aGlzLnVuaXRTY2FsZSk7XG4gICAgICB9XG4gICAgfTtcblxuICAgIGFzc2lnbkdyb3VwKGxlZnRCZWFycywgLTEpO1xuICAgIGFzc2lnbkdyb3VwKHJpZ2h0QmVhcnMsIDEpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVDb3VudFRleHQoKTogdm9pZCB7XG4gICAgdGhpcy5sZWZ0Q291bnRUZXh0LnNldFRleHQoU3RyaW5nKHRoaXMubGVmdENvdW50KSk7XG4gICAgdGhpcy5yaWdodENvdW50VGV4dC5zZXRUZXh0KFN0cmluZyh0aGlzLnJpZ2h0Q291bnQpKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRLZXlob2xlSGlnaGxpZ2h0KGFjdGl2ZTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMua2V5aG9sZUdsb3cuc2V0QWxwaGEoYWN0aXZlID8gMC45NSA6IDApO1xuICB9XG5cbiAgcHVibGljIGdldEZ1bGNydW1Qb2ludCgpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7IHg6IHRoaXMucGl2b3RYLCB5OiB0aGlzLnBpdm90WSB9O1xuICB9XG5cbiAgcHVibGljIGJ1bXBGcm9tQmFsbChpbXBhY3RYOiBudW1iZXIsIHN0cmVuZ3RoID0gMC41NSk6IHZvaWQge1xuICAgIGlmICh0aGlzLmxvY2tlZCB8fCB0aGlzLmNlbGVicmF0aW5nIHx8IHRoaXMudHVtYmxpbmcpIHJldHVybjtcbiAgICBjb25zdCBzaWRlRGlyID0gaW1wYWN0WCA8IHRoaXMucGl2b3RYID8gLTEgOiAxO1xuICAgIC8vIFB1c2hpbmcgdXB3YXJkIGZyb20gdW5kZXJuZWF0aCBsaWZ0cyB0aGF0IHNpZGVcbiAgICB0aGlzLmFuZ3VsYXJWZWwgLT0gc2lkZURpciAqIHN0cmVuZ3RoO1xuICAgIGNpcmN1c0F1ZGlvLnBsYXlTZngoJ2NyZWFrJywgMC40NSk7XG4gIH1cblxuICBwdWJsaWMgbG9ja1N1Y2Nlc3Moc3ltYm9sOiBDb21wYXJpc29uU3ltYm9sKTogdm9pZCB7XG4gICAgdGhpcy5sb2NrZWQgPSB0cnVlO1xuICAgIHRoaXMubG9ja2VkU3ltYm9sID0gc3ltYm9sO1xuICAgIHRoaXMuY2VsZWJyYXRpbmcgPSB0cnVlO1xuICAgIHRoaXMuYW5ndWxhclZlbCA9IDA7XG4gICAgdGhpcy5rZXlob2xlR2xvdy5zZXRBbHBoYSgwLjg1KTtcblxuICAgIC8vIERyYXcgZ2xlYW1pbmcgZ29sZGVuIGxvY2std2VkZ2UgYmFkZ2UgYXQgZnVsY3J1bVxuICAgIHRoaXMubG9ja2VkQmFkZ2VCZy5jbGVhcigpO1xuICAgIHRoaXMubG9ja2VkQmFkZ2VCZy5maWxsU3R5bGUoQ09MT1JTLmluaywgMC4zNSk7XG4gICAgdGhpcy5sb2NrZWRCYWRnZUJnLmZpbGxSb3VuZGVkUmVjdCgtMzAsIC0yNiwgNjAsIDYwLCAxNCk7XG4gICAgdGhpcy5sb2NrZWRCYWRnZUJnLmZpbGxTdHlsZShDT0xPUlMuZ29sZEJyaWdodCwgMSk7XG4gICAgdGhpcy5sb2NrZWRCYWRnZUJnLmZpbGxSb3VuZGVkUmVjdCgtMzAsIC0zMCwgNjAsIDYwLCAxNCk7XG4gICAgdGhpcy5sb2NrZWRCYWRnZUJnLmxpbmVTdHlsZSg0LCBDT0xPUlMuaW5rLCAxKTtcbiAgICB0aGlzLmxvY2tlZEJhZGdlQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTMwLCAtMzAsIDYwLCA2MCwgMTQpO1xuICAgIHRoaXMubG9ja2VkQmFkZ2VUZXh0LnNldFRleHQoc3ltYm9sKTtcbiAgICB0aGlzLmxvY2tlZEJhZGdlQ29udGFpbmVyLnNldFZpc2libGUodHJ1ZSkuc2V0U2NhbGUodGhpcy51bml0U2NhbGUgKiAwLjQpO1xuICAgIHRoaXMuc2NlbmUudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmxvY2tlZEJhZGdlQ29udGFpbmVyLFxuICAgICAgc2NhbGVYOiB0aGlzLnVuaXRTY2FsZSAqIDEuMTIsXG4gICAgICBzY2FsZVk6IHRoaXMudW5pdFNjYWxlICogMS4xMixcbiAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICBlYXNlOiAnQmFjay5lYXNlT3V0JyxcbiAgICAgIG9uQ29tcGxldGU6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zY2VuZS50d2VlbnMuYWRkKHtcbiAgICAgICAgICB0YXJnZXRzOiB0aGlzLmxvY2tlZEJhZGdlQ29udGFpbmVyLFxuICAgICAgICAgIHNjYWxlWDogdGhpcy51bml0U2NhbGUsXG4gICAgICAgICAgc2NhbGVZOiB0aGlzLnVuaXRTY2FsZSxcbiAgICAgICAgICBkdXJhdGlvbjogMTQwLFxuICAgICAgICB9KTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICAvLyBQbGF5IGJlYXIgY2hlZXIgYW5pbWF0aW9uICYgaG9wIGludG8gcHlyYW1pZCBzdGFja1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJlYXJzKSB7XG4gICAgICBiLnNwcml0ZS5wbGF5KCdiZWFyX2NoZWVyJywgdHJ1ZSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHRyaWdnZXJXcm9uZ1NwaWxsKGNob3NlblN5bWJvbDogQ29tcGFyaXNvblN5bWJvbCk6IHZvaWQge1xuICAgIHRoaXMudHVtYmxpbmcgPSB0cnVlO1xuICAgIHRoaXMubG9ja2VkID0gZmFsc2U7XG5cbiAgICAvLyBEcmFtYXRpYyB0aXAgdG93YXJkIHRoZSBoZWF2aWVyIHNpZGUgKG9yIGNob3NlbiB3cm9uZyBkaXJlY3Rpb24gaWYgZXF1YWwpXG4gICAgbGV0IHRpcERpciA9IHRoaXMucmlnaHRDb3VudCA+PSB0aGlzLmxlZnRDb3VudCA/IDEgOiAtMTtcbiAgICBpZiAodGhpcy5yaWdodENvdW50ID09PSB0aGlzLmxlZnRDb3VudCkge1xuICAgICAgdGlwRGlyID0gY2hvc2VuU3ltYm9sID09PSAnPCcgPyAxIDogLTE7XG4gICAgfVxuICAgIHRoaXMuYW5ndWxhclZlbCA9IHRpcERpciAqIDQuNTtcblxuICAgIC8vIERldGFjaCBiZWFycyBmcm9tIGJlYW0gaW50byB3b3JsZCBzcGFjZSB3aXRoIGNvbWljYWwgdHVtYmxlIHZlbG9jaXRpZXNcbiAgICBjb25zdCBjb3MgPSBNYXRoLmNvcyh0aGlzLmFuZ2xlKTtcbiAgICBjb25zdCBzaW4gPSBNYXRoLnNpbih0aGlzLmFuZ2xlKTtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5iZWFycykge1xuICAgICAgY29uc3Qgd3ggPSB0aGlzLnBpdm90WCArIGIuY29udGFpbmVyLnggKiBjb3MgLSBiLmNvbnRhaW5lci55ICogc2luO1xuICAgICAgY29uc3Qgd3kgPSB0aGlzLnBpdm90WSArIGIuY29udGFpbmVyLnggKiBzaW4gKyBiLmNvbnRhaW5lci55ICogY29zO1xuICAgICAgdGhpcy5iZWFtQ29udGFpbmVyLnJlbW92ZShiLmNvbnRhaW5lcik7XG4gICAgICB0aGlzLnNjZW5lLmFkZC5leGlzdGluZyhiLmNvbnRhaW5lcik7XG4gICAgICBiLmNvbnRhaW5lci5zZXRQb3NpdGlvbih3eCwgd3kpLnNldERlcHRoKDI1KTtcbiAgICAgIGIudHVtYmxpbmcgPSB0cnVlO1xuICAgICAgYi53b3JsZFggPSB3eDtcbiAgICAgIGIud29ybGRZID0gd3k7XG4gICAgICBiLnZ4ID0gKHRpcERpciAqICgxNDAgKyBNYXRoLnJhbmRvbSgpICogMTQwKSArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDkwKSAqIHRoaXMudW5pdFNjYWxlO1xuICAgICAgYi52eSA9IC0oMTYwICsgTWF0aC5yYW5kb20oKSAqIDE1MCkgKiB0aGlzLnVuaXRTY2FsZTtcbiAgICAgIGIudnIgPSAoTWF0aC5yYW5kb20oKSA8IDAuNSA/IC0xIDogMSkgKiAoNCArIE1hdGgucmFuZG9tKCkgKiA1KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgdXBkYXRlKGR0OiBudW1iZXIsIGVsYXBzZWQ6IG51bWJlciwgZmxvb3JZOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzYWZlRHQgPSBNYXRoLm1pbihkdCwgMC4wNSk7XG5cbiAgICBpZiAoIXRoaXMubG9ja2VkKSB7XG4gICAgICAvLyBFeGFjdCBjb3VudCBwaHlzaWNzOiB0YXJnZXQgYW5nbGUgcHJvcG9ydGlvbmFsIHRvIChyaWdodENvdW50IC0gbGVmdENvdW50KVxuICAgICAgY29uc3QgZGlmZiA9IHRoaXMucmlnaHRDb3VudCAtIHRoaXMubGVmdENvdW50O1xuICAgICAgY29uc3QgbWF4QW5nbGUgPSB0aGlzLnR1bWJsaW5nID8gUGhhc2VyLk1hdGguRGVnVG9SYWQoMzYpIDogUGhhc2VyLk1hdGguRGVnVG9SYWQoMjEpO1xuICAgICAgY29uc3QgdGFyZ2V0QW5nbGUgPSB0aGlzLnR1bWJsaW5nXG4gICAgICAgID8gKHRoaXMuYW5ndWxhclZlbCA+PSAwID8gMSA6IC0xKSAqIFBoYXNlci5NYXRoLkRlZ1RvUmFkKDM0KVxuICAgICAgICA6IFBoYXNlci5NYXRoLkNsYW1wKGRpZmYgKiBQaGFzZXIuTWF0aC5EZWdUb1JhZCg0LjQpLCAtbWF4QW5nbGUsIG1heEFuZ2xlKTtcblxuICAgICAgY29uc3Qgc3RpZmZuZXNzID0gdGhpcy50dW1ibGluZyA/IDE4IDogMjY7XG4gICAgICBjb25zdCBkYW1waW5nID0gdGhpcy50dW1ibGluZyA/IDIuNSA6IDQuMjtcbiAgICAgIGNvbnN0IGFjY2VsID0gKHRhcmdldEFuZ2xlIC0gdGhpcy5hbmdsZSkgKiBzdGlmZm5lc3M7XG4gICAgICB0aGlzLmFuZ3VsYXJWZWwgKz0gYWNjZWwgKiBzYWZlRHQ7XG4gICAgICB0aGlzLmFuZ3VsYXJWZWwgKj0gTWF0aC5leHAoLWRhbXBpbmcgKiBzYWZlRHQpO1xuICAgICAgdGhpcy5hbmdsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuYW5nbGUgKyB0aGlzLmFuZ3VsYXJWZWwgKiBzYWZlRHQsIC1QaGFzZXIuTWF0aC5EZWdUb1JhZCgzOCksIFBoYXNlci5NYXRoLkRlZ1RvUmFkKDM4KSk7XG4gICAgfVxuXG4gICAgdGhpcy5iZWFtQ29udGFpbmVyLnNldFJvdGF0aW9uKHRoaXMuYW5nbGUpO1xuXG4gICAgLy8gVXBkYXRlIGJlYXJzXG4gICAgY29uc3QgZ3Jhdml0eSA9IDgyMCAqIHRoaXMudW5pdFNjYWxlO1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJlYXJzKSB7XG4gICAgICBpZiAoYi50dW1ibGluZykge1xuICAgICAgICBiLnZ5ICs9IGdyYXZpdHkgKiBzYWZlRHQ7XG4gICAgICAgIGIud29ybGRYICs9IGIudnggKiBzYWZlRHQ7XG4gICAgICAgIGIud29ybGRZICs9IGIudnkgKiBzYWZlRHQ7XG4gICAgICAgIGlmIChiLndvcmxkWSA+IGZsb29yWSkge1xuICAgICAgICAgIGIud29ybGRZID0gZmxvb3JZO1xuICAgICAgICAgIGIudnkgPSAtTWF0aC5hYnMoYi52eSkgKiAwLjQ1O1xuICAgICAgICAgIGIudnggKj0gMC43MjtcbiAgICAgICAgICBiLnZyICo9IDAuNjtcbiAgICAgICAgfVxuICAgICAgICBiLmNvbnRhaW5lci5zZXRQb3NpdGlvbihiLndvcmxkWCwgYi53b3JsZFkpO1xuICAgICAgICBiLmNvbnRhaW5lci5yb3RhdGlvbiArPSBiLnZyICogc2FmZUR0O1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmNlbGVicmF0aW5nKSB7XG4gICAgICAgIC8vIFNtb290aGx5IGhvcCBpbnRvIHN5bmNocm9uaXplZCBweXJhbWlkIGZvcm1hdGlvblxuICAgICAgICBjb25zdCBsZXJwUmF0ZSA9IDEgLSBNYXRoLmV4cCgtOSAqIHNhZmVEdCk7XG4gICAgICAgIGNvbnN0IGhvcEJvYiA9IE1hdGguYWJzKE1hdGguc2luKGVsYXBzZWQgKiA3ICsgYi5zbG90SW5kZXggKiAwLjM1KSkgKiAxMCAqIHRoaXMudW5pdFNjYWxlO1xuICAgICAgICBiLmNvbnRhaW5lci54ID0gUGhhc2VyLk1hdGguTGluZWFyKGIuY29udGFpbmVyLngsIGIucHlyYW1pZFgsIGxlcnBSYXRlKTtcbiAgICAgICAgYi5jb250YWluZXIueSA9IFBoYXNlci5NYXRoLkxpbmVhcihiLmNvbnRhaW5lci55LCBiLnB5cmFtaWRZIC0gaG9wQm9iLCBsZXJwUmF0ZSk7XG4gICAgICAgIGIuY29udGFpbmVyLnJvdGF0aW9uID0gLXRoaXMuYW5nbGU7IC8vIEtlZXAgYmVhcnMgdXByaWdodCBvbiBweXJhbWlkIVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgYi5ob3BQcm9ncmVzcyA9IE1hdGgubWluKDEsIGIuaG9wUHJvZ3Jlc3MgKyBzYWZlRHQgKiAzLjgpO1xuICAgICAgICBjb25zdCB0ID0gTWF0aC5tYXgoMCwgYi5ob3BQcm9ncmVzcyk7XG4gICAgICAgIGNvbnN0IGhvcEFyYyA9IHQgPCAxID8gTWF0aC5zaW4odCAqIE1hdGguUEkpICogMzQgKiB0aGlzLnVuaXRTY2FsZSA6IDA7XG4gICAgICAgIGNvbnN0IGlkbGVCb2IgPSBNYXRoLnNpbihlbGFwc2VkICogMy42ICsgYi5ib3VuY2VQaGFzZSkgKiAyLjIgKiB0aGlzLnVuaXRTY2FsZTtcbiAgICAgICAgYi5jb250YWluZXIueCA9IGIuYmFzZUxvY2FsWDtcbiAgICAgICAgYi5jb250YWluZXIueSA9IGIuYmFzZUxvY2FsWSAtIGhvcEFyYyArIGlkbGVCb2I7XG4gICAgICAgIGIuY29udGFpbmVyLnJvdGF0aW9uID0gLXRoaXMuYW5nbGUgKiAwLjY1O1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuc3luY092ZXJsYXlQb3NpdGlvbnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY092ZXJsYXlQb3NpdGlvbnMoKTogdm9pZCB7XG4gICAgY29uc3QgY29zID0gTWF0aC5jb3ModGhpcy5hbmdsZSk7XG4gICAgY29uc3Qgc2luID0gTWF0aC5zaW4odGhpcy5hbmdsZSk7XG4gICAgY29uc3QgYXJtRGlzdCA9IDE3NSAqIHRoaXMudW5pdFNjYWxlO1xuICAgIGNvbnN0IGJhZGdlRHJvcCA9IDUyICogdGhpcy51bml0U2NhbGU7XG5cbiAgICBjb25zdCBseCA9IHRoaXMucGl2b3RYIC0gYXJtRGlzdCAqIGNvcztcbiAgICBjb25zdCBseSA9IHRoaXMucGl2b3RZIC0gYXJtRGlzdCAqIHNpbiArIGJhZGdlRHJvcDtcbiAgICBjb25zdCByeCA9IHRoaXMucGl2b3RYICsgYXJtRGlzdCAqIGNvcztcbiAgICBjb25zdCByeSA9IHRoaXMucGl2b3RZICsgYXJtRGlzdCAqIHNpbiArIGJhZGdlRHJvcDtcblxuICAgIHRoaXMubGVmdENvdW50QmFkZ2Uuc2V0UG9zaXRpb24obHgsIGx5KTtcbiAgICB0aGlzLnJpZ2h0Q291bnRCYWRnZS5zZXRQb3NpdGlvbihyeCwgcnkpO1xuXG4gICAgaWYgKHRoaXMuYWRqdXN0Q29udHJvbHNWaXNpYmxlKSB7XG4gICAgICBjb25zdCBidG5TcHJlYWQgPSA1NCAqIHRoaXMudW5pdFNjYWxlO1xuICAgICAgdGhpcy5sZWZ0TWludXNCdG4uc2V0UG9zaXRpb24obHggLSBidG5TcHJlYWQsIGx5KTtcbiAgICAgIHRoaXMubGVmdFBsdXNCdG4uc2V0UG9zaXRpb24obHggKyBidG5TcHJlYWQsIGx5KTtcbiAgICAgIHRoaXMucmlnaHRNaW51c0J0bi5zZXRQb3NpdGlvbihyeCAtIGJ0blNwcmVhZCwgcnkpO1xuICAgICAgdGhpcy5yaWdodFBsdXNCdG4uc2V0UG9zaXRpb24ocnggKyBidG5TcHJlYWQsIHJ5KTtcbiAgICB9XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDQW5CLHNCQUFtQjs7O0FDRVosTUFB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QU0sV0FBVyxPQUFPLFVBQVUsb0JBQW9CO0FBQ3RELFFBQUksQ0FBQyxhQUFhLENBQUMsWUFBWSxTQUFTLGlCQUFrQjtBQUMxRCxhQUFTLG1CQUFtQjtBQUM1QixVQUFNLFVBQVUsU0FBUztBQUN6QixhQUFTLE1BQU0sU0FBcUIsS0FBVSxJQUFTLElBQVM7QUFDOUQsY0FBUSxLQUFLLE1BQU0sS0FBSyxJQUFJLEVBQUU7QUFDOUIsWUFBTSxJQUFJLEtBQUs7QUFDZixZQUFNLFFBQVEsR0FBRyxRQUFRO0FBQ3pCLFlBQU0sV0FDSixDQUFDLEdBQUcsYUFDSixPQUFPLFVBQVUsZUFBQUMsUUFBTyxTQUFTLFNBQVMsVUFDMUMsT0FBTyxVQUFVLGVBQUFBLFFBQU8sU0FBUyxTQUFTLFVBQzFDLEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTyxLQUNULEVBQUUsT0FBTztBQUNYLGdCQUFVLGVBQWUsWUFBWSxDQUFDO0FBQ3RDLFVBQUksVUFBVTtBQUNaLGNBQU0sSUFBSSxLQUFLLFNBQVM7QUFDeEIsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFDZCxVQUFFLENBQUMsSUFBSSxJQUFJLEVBQUUsQ0FBQztBQUNkLFVBQUUsQ0FBQyxJQUFJLElBQUksRUFBRSxDQUFDO0FBQ2QsVUFBRSxDQUFDLElBQUksSUFBSSxFQUFFLENBQUM7QUFBQSxNQUNoQjtBQUFBLElBQ0Y7QUFBQSxFQUNGO0FBRUEsTUFBTSxTQUF1QztBQUFBLElBQzNDLE1BQU0sZUFBQUEsUUFBTztBQUFBLElBQ2IsUUFBUTtBQUFBLElBQ1IsaUJBQWlCO0FBQUEsSUFDakIsT0FBTztBQUFBLE1BQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUNuQixPQUFPLE9BQU87QUFBQSxNQUNkLFFBQVEsT0FBTztBQUFBLE1BQ2YsWUFBWSxlQUFBQSxRQUFPLE1BQU07QUFBQSxJQUMzQjtBQUFBLElBQ0EsUUFBUTtBQUFBLE1BQ04sV0FBVztBQUFBLE1BQ1gsY0FBYztBQUFBLE1BQ2QsYUFBYTtBQUFBLElBQ2Y7QUFBQSxJQUNBLFdBQVc7QUFBQSxNQUNULFVBQVUsQ0FBQyxTQUFTO0FBQ2xCLHVDQUErQixJQUFJO0FBQ25DLGFBQUssUUFBUSxpQkFBaUIsb0JBQW9CLENBQUMsTUFBTTtBQUN2RCxZQUFFLGVBQWU7QUFBQSxRQUNuQixDQUFDO0FBQUEsTUFDSDtBQUFBLElBQ0Y7QUFBQSxJQUNBLE9BQU8sQ0FBQyxXQUFXLFdBQVc7QUFBQSxFQUNoQztBQUVBLE1BQUksZUFBQUEsUUFBTyxLQUFLLE1BQU07IiwKICAibmFtZXMiOiBbImltcG9ydF9waGFzZXIiLCAiUGhhc2VyIiwgImltcG9ydF9waGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
