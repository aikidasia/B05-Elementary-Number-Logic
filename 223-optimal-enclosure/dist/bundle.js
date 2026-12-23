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

  // ../tmp/pf-build-phaser-shim-WZp4iX/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-WZp4iX/phaser-global-shim.cjs"(exports, module) {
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
  var ParkAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor(initialMuted = false) {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muted: initialMuted,
        muteStorageKey: "optimal_enclosure_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.audio.load({
        bgm: "assets/audio/bgm_park.mp3",
        snap: "assets/audio/sfx_snap.wav",
        area_match: "assets/audio/sfx_area_match.wav",
        clear: "assets/audio/sfx_clear.wav",
        click: "assets/audio/sfx_click.wav",
        blocked: "assets/audio/sfx_blocked.wav"
      });
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, fadeMs: 600 });
      }
    }
    playSnap(pitchJitter = 0.08) {
      this.audio.playSfx("snap", { volume: 0.6, jitter: pitchJitter, minGapMs: 30 });
    }
    playAreaMatch() {
      this.audio.playSfx("area_match", { volume: 0.75, minGapMs: 120 });
    }
    playClear() {
      this.audio.playSfx("clear", { volume: 0.85, minGapMs: 250 });
    }
    playClick() {
      this.audio.playSfx("click", { volume: 0.55, minGapMs: 40 });
    }
    playBlocked() {
      this.audio.playSfx("blocked", { volume: 0.55, minGapMs: 90 });
    }
    toggleMute() {
      this.audio.unlock();
      const muted = this.audio.toggleMute();
      if (!muted && !this.bgmStarted) {
        this.unlockAndStartBgm();
      }
      return muted;
    }
    setMuted(muted) {
      this.audio.setMuted(muted);
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/levels.ts
  function rowTiles(row, startCol, endCol) {
    const out = [];
    for (let c = startCol; c <= endCol; c++) {
      out.push({ col: c, row });
    }
    return out;
  }
  function rectTiles(c0, r0, c1, r1) {
    const out = [];
    for (let r = r0; r <= r1; r++) {
      for (let c = c0; c <= c1; c++) {
        out.push({ col: c, row: r });
      }
    }
    return out;
  }
  var LEVELS = [
    {
      id: 1,
      name: "Capybara Meadow",
      subtitle: "Shortest Fence Budget",
      animal: "capybara",
      animalCount: 2,
      gridCols: 8,
      gridRows: 7,
      targetArea: 12,
      perimeterGoalType: "min",
      perimeterTarget: 14,
      startRect: { col: 1, row: 2, w: 6, h: 2 },
      boardwalk: [],
      viewingDecks: [],
      shadeTiles: [],
      heatwaveTiles: [],
      hint: "Try making the rectangle closer to a square! What two numbers multiply to 12 with the smallest sum?",
      mathInsight: "Both 6 \xD7 2 and 4 \xD7 3 give 12 sq units of grass, but 4 \xD7 3 is more compact and cuts the fence from 16 down to 14 units!"
    },
    {
      id: 2,
      name: "Red Panda Retreat",
      subtitle: "Perfect Square Savings",
      animal: "red_panda",
      animalCount: 2,
      gridCols: 9,
      gridRows: 7,
      targetArea: 16,
      perimeterGoalType: "min",
      perimeterTarget: 16,
      startRect: { col: 0, row: 2, w: 8, h: 2 },
      boardwalk: [],
      viewingDecks: [],
      shadeTiles: [],
      heatwaveTiles: [],
      hint: "A square always gives the shortest fence for its area. Which equal sides multiply to 16?",
      mathInsight: "A 4 \xD7 4 square holds 16 sq units of grass using only 16 units of fence \u2014 4 units shorter than 8 \xD7 2!"
    },
    {
      id: 3,
      name: "Flamingo Promenade",
      subtitle: "Longest Viewing Fence",
      animal: "flamingo",
      animalCount: 3,
      gridCols: 10,
      gridRows: 7,
      targetArea: 10,
      perimeterGoalType: "max",
      perimeterTarget: 22,
      startRect: { col: 2, row: 2, w: 5, h: 2 },
      boardwalk: [],
      viewingDecks: [],
      shadeTiles: [],
      heatwaveTiles: [],
      hint: "Visitors want the LONGEST glass viewing fence! Stretch the 10 sq units into a long, skinny strip.",
      mathInsight: "Stretching 10 sq units into a 10 \xD7 1 promenade increases the viewing fence from 14 all the way to 22 units!"
    },
    {
      id: 4,
      name: "Tortoise Sanctuary",
      subtitle: "24 Sq Units Optimization",
      animal: "tortoise",
      animalCount: 2,
      gridCols: 9,
      gridRows: 8,
      targetArea: 24,
      perimeterGoalType: "min",
      perimeterTarget: 20,
      startRect: { col: 0, row: 2, w: 8, h: 3 },
      boardwalk: [],
      viewingDecks: [],
      shadeTiles: [],
      heatwaveTiles: [],
      hint: "Factors of 24 are 3 \xD7 8 (fence 22) and 4 \xD7 6 (fence 20). Reshape it to the closer pair!",
      mathInsight: "A 6 \xD7 4 sanctuary gives the same 24 sq units of grass as 8 \xD7 3, while saving 2 full units of perimeter fence!"
    },
    {
      id: 5,
      name: "Boardwalk Vista",
      subtitle: "Touch the Viewing Deck",
      animal: "meerkat",
      animalCount: 3,
      gridCols: 9,
      gridRows: 8,
      targetArea: 18,
      perimeterGoalType: "min",
      perimeterTarget: 18,
      startRect: { col: 0, row: 3, w: 9, h: 2 },
      boardwalk: rowTiles(0, 0, 8),
      viewingDecks: [{ col: 4, row: 0 }],
      shadeTiles: [],
      heatwaveTiles: [],
      hint: "Reshape 18 sq units into 6 \xD7 3 (or 3 \xD7 6) for fence 18, and slide it up against the Viewing Deck without overlapping the boardwalk!",
      mathInsight: "6 \xD7 3 gives 18 sq units with the shortest fence (18) while placing the glass wall right beside the visitor viewing deck."
    },
    {
      id: 6,
      name: "Twin Deck Boardwalk",
      subtitle: "Connect Both Vistas",
      animal: "flamingo",
      animalCount: 3,
      gridCols: 10,
      gridRows: 8,
      targetArea: 12,
      perimeterGoalType: "max",
      perimeterTarget: 16,
      startRect: { col: 3, row: 3, w: 4, h: 3 },
      boardwalk: [...rowTiles(0, 0, 9), ...rectTiles(0, 5, 1, 7)],
      viewingDecks: [
        { col: 4, row: 0 },
        { col: 8, row: 0 }
      ],
      shadeTiles: [],
      heatwaveTiles: [],
      hint: "To reach BOTH viewing decks with 12 sq units, stretch into a 6 \xD7 2 strip along row 1 (perimeter 16)!",
      mathInsight: "Changing 4 \xD7 3 into 6 \xD7 2 keeps the area at 12 sq units, boosts the viewing fence to 16, and connects both visitor decks!"
    },
    {
      id: 7,
      name: "Heatwave Canopy",
      subtitle: "Include Cool Shade",
      animal: "capybara",
      animalCount: 2,
      gridCols: 9,
      gridRows: 8,
      targetArea: 20,
      perimeterGoalType: "min",
      perimeterTarget: 18,
      startRect: { col: 0, row: 4, w: 5, h: 4 },
      boardwalk: [],
      viewingDecks: [],
      shadeTiles: [{ col: 1, row: 1 }],
      heatwaveTiles: rectTiles(5, 0, 8, 2),
      hint: "Keep 4 \xD7 5 or 5 \xD7 4 (area 20, fence 18), cover the cool Shade Tree tile, and stay clear of the scorching sun tiles!",
      mathInsight: "A compact 4 \xD7 5 or 5 \xD7 4 layout hits 20 sq units with only 18 fence units while sheltering the capybaras under the shade canopy."
    },
    {
      id: 8,
      name: "Grand Oasis Masterplan",
      subtitle: "Deck + Shade + Budget",
      animal: "red_panda",
      animalCount: 3,
      gridCols: 10,
      gridRows: 8,
      targetArea: 24,
      perimeterGoalType: "min",
      perimeterTarget: 20,
      startRect: { col: 0, row: 3, w: 6, h: 4 },
      boardwalk: rowTiles(0, 0, 9),
      viewingDecks: [{ col: 6, row: 0 }],
      shadeTiles: [{ col: 3, row: 4 }],
      heatwaveTiles: rectTiles(8, 1, 9, 4),
      hint: "Build a 6 \xD7 4 or 4 \xD7 6 habitat (area 24, fence 20) that includes the Shade Tree at (3,4), touches the Viewing Deck, and avoids the heatwave!",
      mathInsight: "Masterful planning! A 6 \xD7 4 or 4 \xD7 6 sanctuary minimizes fence to 20 units for 24 sq units while balancing shade, heat avoidance, and visitor views."
    }
  ];
  function rectContainsTile(rect, tile) {
    return tile.col >= rect.col && tile.col < rect.col + rect.w && tile.row >= rect.row && tile.row < rect.row + rect.h;
  }
  function rectTouchesTileOrthogonally(rect, tile) {
    const neighbors = [
      { col: tile.col + 1, row: tile.row },
      { col: tile.col - 1, row: tile.row },
      { col: tile.col, row: tile.row + 1 },
      { col: tile.col, row: tile.row - 1 }
    ];
    return neighbors.some((n) => rectContainsTile(rect, n));
  }
  function evaluateEnclosure(level, rect) {
    const area = rect.w * rect.h;
    const perimeter = 2 * (rect.w + rect.h);
    const areaMatch = area === level.targetArea;
    const perimeterMatch = level.perimeterGoalType === "min" ? perimeter <= level.perimeterTarget : perimeter >= level.perimeterTarget;
    const boardwalkClear = level.boardwalk.every((t) => !rectContainsTile(rect, t));
    const totalDeckCount = level.viewingDecks.length;
    const touchedDeckCount = level.viewingDecks.filter(
      (d) => rectTouchesTileOrthogonally(rect, d)
    ).length;
    const viewingDecksTouched = touchedDeckCount === totalDeckCount;
    const totalShadeCount = level.shadeTiles.length;
    const includedShadeCount = level.shadeTiles.filter(
      (s) => rectContainsTile(rect, s)
    ).length;
    const shadeIncluded = includedShadeCount === totalShadeCount;
    const heatwaveClear = level.heatwaveTiles.every((h) => !rectContainsTile(rect, h));
    const allValid = areaMatch && perimeterMatch && boardwalkClear && viewingDecksTouched && shadeIncluded && heatwaveClear;
    return {
      area,
      perimeter,
      areaMatch,
      perimeterMatch,
      boardwalkClear,
      viewingDecksTouched,
      touchedDeckCount,
      totalDeckCount,
      shadeIncluded,
      includedShadeCount,
      totalShadeCount,
      heatwaveClear,
      allValid
    };
  }

  // src/scenes/ParkScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/iso.ts
  function computeIsoLayout(viewW, viewH, gridCols, gridRows) {
    const isCompactH = viewH < 480;
    const topPad = isCompactH ? 62 : viewW < 540 ? 128 : 96;
    const bottomPad = isCompactH ? 42 : 66;
    const sidePad = Math.max(24, viewW * 0.06);
    const availW = Math.max(240, viewW - sidePad * 2);
    const availH = Math.max(180, viewH - topPad - bottomPad);
    const span = gridCols + gridRows;
    const maxTileWByWidth = availW / span * 2;
    const maxTileWByHeight = availH * 0.88 / span * 4;
    const tileW = Math.max(36, Math.min(92, Math.min(maxTileWByWidth, maxTileWByHeight)));
    const tileH = tileW * 0.5;
    const halfW = tileW * 0.5;
    const halfH = tileH * 0.5;
    const centerX = viewW * 0.5;
    const originX = centerX - (gridCols - gridRows) * halfW * 0.5;
    const totalDiamondH = span * halfH;
    const safeCenterY = topPad + availH * 0.52;
    const originY = safeCenterY - totalDiamondH * 0.5;
    return { originX, originY, tileW, tileH, halfW, halfH };
  }
  function gridToScreen(layout, col, row) {
    return {
      x: layout.originX + (col - row) * layout.halfW,
      y: layout.originY + (col + row) * layout.halfH
    };
  }
  function screenToGrid(layout, x, y) {
    const dx = (x - layout.originX) / layout.halfW;
    const dy = (y - layout.originY) / layout.halfH;
    return {
      col: (dx + dy) * 0.5,
      row: (dy - dx) * 0.5
    };
  }

  // src/scenes/ParkScene.ts
  var ParkScene = class extends import_phaser.default.Scene {
    audio;
    callbacks;
    levelIndex = 0;
    level = LEVELS[0];
    rect = { ...LEVELS[0].startRect };
    status = evaluateEnclosure(LEVELS[0], LEVELS[0].startRect);
    screenMode = "title";
    clearedThisAttempt = false;
    clearTimer = 0;
    prevAreaMatch = false;
    layout = computeIsoLayout(1280, 720, 8, 7);
    elapsed = 0;
    // Graphics layers (depth-ordered)
    bgGfx;
    floorGfx;
    backFenceGfx;
    frontFenceGfx;
    handleGfx;
    fxGfx;
    // Sprite pools
    animals = [];
    propSprites = [];
    // Dimension pill labels on canvas
    widthLabel;
    heightLabel;
    badgeLabel;
    // Interaction state
    drag = null;
    hoveredHandle = null;
    confetti = [];
    resizeHandler;
    keyCooldown = 0;
    padCooldown = 0;
    keys;
    constructor() {
      super({ key: "ParkScene" });
    }
    configure(audio, callbacks) {
      this.audio = audio;
      this.callbacks = callbacks;
    }
    preload() {
      this.load.image("capybara", "assets/sprites/capybara.png");
      this.load.image("red_panda", "assets/sprites/red_panda.png");
      this.load.image("tortoise", "assets/sprites/tortoise.png");
      this.load.image("flamingo", "assets/sprites/flamingo.png");
      this.load.image("meerkat", "assets/sprites/meerkat.png");
      this.load.image("shade_tree", "assets/sprites/shade_tree.png");
      this.load.image("viewing_deck", "assets/sprites/viewing_deck.png");
    }
    create() {
      this.drag = null;
      this.hoveredHandle = null;
      this.confetti = [];
      this.clearedThisAttempt = false;
      this.clearTimer = 0;
      this.bgGfx = this.add.graphics().setDepth(0);
      this.floorGfx = this.add.graphics().setDepth(10);
      this.backFenceGfx = this.add.graphics().setDepth(20);
      this.frontFenceGfx = this.add.graphics().setDepth(70);
      this.handleGfx = this.add.graphics().setDepth(80);
      this.fxGfx = this.add.graphics().setDepth(95);
      const pillStyle = {
        fontFamily: "LilitaOne, VarelaRound, sans-serif",
        fontSize: "15px",
        color: "#ffffff",
        backgroundColor: "#1f4e5f",
        padding: { x: 9, y: 4 },
        stroke: "#102b35",
        strokeThickness: 2
      };
      this.widthLabel = this.add.text(0, 0, "W = 6", pillStyle).setOrigin(0.5).setDepth(85);
      this.heightLabel = this.add.text(0, 0, "H = 2", pillStyle).setOrigin(0.5).setDepth(85);
      this.badgeLabel = this.add.text(0, 0, "PERFECT!", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "18px",
        color: "#ffffff",
        backgroundColor: "#26a65b",
        padding: { x: 12, y: 5 },
        stroke: "#124e2b",
        strokeThickness: 3
      }).setOrigin(0.5).setDepth(90).setVisible(false);
      this.input.on("pointerdown", this.onPointerDown, this);
      this.input.on("pointermove", this.onPointerMove, this);
      this.input.on("pointerup", this.onPointerUp, this);
      this.input.on("pointerupoutside", this.onPointerUp, this);
      if (this.input.keyboard) {
        this.keys = {
          up: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.UP),
          down: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.DOWN),
          left: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.LEFT),
          right: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.RIGHT),
          w: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          a: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          s: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          d: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          shift: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SHIFT),
          r: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.R)
        };
      }
      this.resizeHandler = () => {
        this.recomputeLayout();
        this.drawStaticBackground();
        this.syncPropSprites();
        this.renderPark();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
      });
      this.loadLevel(this.levelIndex, this.screenMode);
    }
    setScreenMode(mode) {
      this.screenMode = mode;
      if (mode !== "playing") {
        this.drag = null;
        this.hoveredHandle = null;
      }
      this.emitState();
      this.renderPark();
    }
    getScreenMode() {
      return this.screenMode;
    }
    getLevelIndex() {
      return this.levelIndex;
    }
    getLevel() {
      return this.level;
    }
    getRect() {
      return { ...this.rect };
    }
    getStatus() {
      return { ...this.status };
    }
    loadLevel(index, mode = "playing") {
      const clamped = Math.max(0, Math.min(LEVELS.length - 1, index));
      this.levelIndex = clamped;
      this.level = LEVELS[clamped];
      this.rect = { ...this.level.startRect };
      this.status = evaluateEnclosure(this.level, this.rect);
      this.prevAreaMatch = this.status.areaMatch;
      this.screenMode = mode;
      this.clearedThisAttempt = false;
      this.clearTimer = 0;
      this.drag = null;
      this.hoveredHandle = null;
      this.confetti = [];
      this.recomputeLayout();
      this.drawStaticBackground();
      this.rebuildSprites();
      this.renderPark();
      this.emitState();
    }
    resetLevel() {
      this.audio?.playClick();
      this.loadLevel(this.levelIndex, "playing");
    }
    setRect(col, row, w, h, triggerClear = true) {
      const nw = Math.max(1, Math.min(this.level.gridCols, Math.round(w)));
      const nh = Math.max(1, Math.min(this.level.gridRows, Math.round(h)));
      const nc = Math.max(0, Math.min(this.level.gridCols - nw, Math.round(col)));
      const nr = Math.max(0, Math.min(this.level.gridRows - nh, Math.round(row)));
      const changed = nc !== this.rect.col || nr !== this.rect.row || nw !== this.rect.w || nh !== this.rect.h;
      this.rect = { col: nc, row: nr, w: nw, h: nh };
      this.status = evaluateEnclosure(this.level, this.rect);
      if (changed) {
        if (this.status.areaMatch && !this.prevAreaMatch) {
          this.audio?.playAreaMatch();
        } else {
          this.audio?.playSnap();
        }
        this.prevAreaMatch = this.status.areaMatch;
      }
      this.renderPark();
      this.emitState();
      if (triggerClear && this.screenMode === "playing" && this.status.allValid && !this.clearedThisAttempt) {
        this.triggerVictoryCelebration();
      }
    }
    stepSimulation(dt) {
      this.elapsed += dt;
      if (this.keyCooldown > 0) this.keyCooldown -= dt;
      if (this.padCooldown > 0) this.padCooldown -= dt;
      if (this.screenMode === "playing" && !this.clearedThisAttempt) {
        this.pollKeyboardAndGamepad();
      }
      this.updateAnimals(dt);
      if (this.confetti.length > 0) {
        this.updateConfetti(dt);
      }
      if (this.clearedThisAttempt && this.clearTimer > 0) {
        this.clearTimer -= dt;
        if (this.clearTimer <= 0) {
          this.clearTimer = 0;
          this.screenMode = this.levelIndex === LEVELS.length - 1 ? "victory" : "levelclear";
          this.callbacks?.onLevelCleared(this.level, this.levelIndex, this.getRect(), this.getStatus());
          this.emitState();
        }
      }
      this.renderPark();
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      this.stepSimulation(dt);
    }
    recomputeLayout() {
      const w = this.scale.width || window.innerWidth;
      const h = this.scale.height || window.innerHeight;
      this.layout = computeIsoLayout(w, h, this.level.gridCols, this.level.gridRows);
    }
    drawStaticBackground() {
      const w = this.scale.width || window.innerWidth;
      const h = this.scale.height || window.innerHeight;
      const g = this.bgGfx;
      g.clear();
      g.fillGradientStyle(14282724, 13363420, 11984587, 12838100, 1);
      g.fillRect(0, 0, w, h);
      g.lineStyle(1, 2911843, 0.08);
      const step = 48;
      for (let x = -h; x < w + h; x += step) {
        g.lineBetween(x, 0, x + h * 2, h);
        g.lineBetween(x + h * 2, 0, x, h);
      }
      g.fillStyle(16775650, 0.32);
      g.fillEllipse(w * 0.5, h * 0.52, Math.min(w * 0.85, 920), Math.min(h * 0.72, 520));
    }
    rebuildSprites() {
      for (const a of this.animals) {
        a.sprite.destroy();
        a.shadow.destroy();
      }
      this.animals = [];
      for (const p of this.propSprites) {
        p.destroy();
      }
      this.propSprites = [];
      const count = this.level.animalCount;
      for (let i = 0; i < count; i++) {
        const u = count === 1 ? 0.5 : 0.24 + i / (count - 1) * 0.52;
        const v = 0.34 + i % 2 * 0.32;
        const shadow = this.add.ellipse(0, 0, 26, 12, 1720872, 0.26).setDepth(26);
        const sprite = this.add.image(0, 0, this.level.animal).setOrigin(0.5, 0.85).setDepth(30);
        this.animals.push({
          sprite,
          shadow,
          u,
          v,
          targetU: u,
          targetV: v,
          hopPhase: i * 1.9,
          hopSpeed: 3.1 + i * 0.4,
          wanderTimer: 1.5 + i * 1.1,
          facingRight: i % 2 === 0
        });
      }
      for (const deck of this.level.viewingDecks) {
        const img = this.add.image(0, 0, "viewing_deck").setOrigin(0.5, 0.78);
        img.setData("kind", "viewing_deck");
        img.setData("col", deck.col);
        img.setData("row", deck.row);
        this.propSprites.push(img);
      }
      for (const shade of this.level.shadeTiles) {
        const img = this.add.image(0, 0, "shade_tree").setOrigin(0.5, 0.82);
        img.setData("kind", "shade_tree");
        img.setData("col", shade.col);
        img.setData("row", shade.row);
        this.propSprites.push(img);
      }
      this.syncPropSprites();
      this.updateAnimals(0);
    }
    syncPropSprites() {
      const scaleBase = this.layout.tileW / 256;
      for (const img of this.propSprites) {
        const kind = img.getData("kind");
        const col = img.getData("col");
        const row = img.getData("row");
        const pos = gridToScreen(this.layout, col + 0.5, row + 0.5);
        img.setPosition(pos.x, pos.y + this.layout.halfH * 0.2);
        const mult = kind === "shade_tree" ? 1.15 : 1.02;
        img.setScale(scaleBase * mult);
        img.setDepth(28 + (col + row) * 1.5);
      }
    }
    updateAnimals(dt) {
      const happy = this.status.allValid || this.clearedThisAttempt;
      const scaleBase = this.layout.tileW / 256 * 0.72;
      for (let i = 0; i < this.animals.length; i++) {
        const a = this.animals[i];
        a.hopPhase += dt * (happy ? 8.5 : a.hopSpeed);
        a.wanderTimer -= dt;
        if (a.wanderTimer <= 0) {
          a.wanderTimer = 1.6 + (i * 0.73 + this.elapsed * 0.3) % 2.2;
          const seed = Math.sin((this.elapsed + 1) * (i + 2.3) * 1.7);
          const seed2 = Math.cos((this.elapsed + 2) * (i + 1.9) * 1.3);
          a.targetU = 0.2 + (seed * 0.5 + 0.5) * 0.6;
          a.targetV = 0.2 + (seed2 * 0.5 + 0.5) * 0.6;
        }
        const du = a.targetU - a.u;
        const dv = a.targetV - a.v;
        const dist = Math.hypot(du, dv);
        if (dist > 0.01 && dt > 0) {
          const step = Math.min(dist, dt * 0.28);
          a.u += du / dist * step;
          a.v += dv / dist * step;
          a.facingRight = du - dv >= 0;
        }
        a.u = Math.max(0.15, Math.min(0.85, a.u));
        a.v = Math.max(0.15, Math.min(0.85, a.v));
        const gCol = this.rect.col + a.u * this.rect.w;
        const gRow = this.rect.row + a.v * this.rect.h;
        const pos = gridToScreen(this.layout, gCol, gRow);
        const bounce = happy ? Math.abs(Math.sin(a.hopPhase)) * this.layout.tileH * 0.42 : Math.max(0, Math.sin(a.hopPhase)) * this.layout.tileH * 0.12;
        a.shadow.setPosition(pos.x, pos.y + 2);
        a.shadow.setSize(this.layout.tileW * 0.36, this.layout.tileH * 0.28);
        a.shadow.setDepth(27 + (gCol + gRow) * 1.5);
        a.sprite.setPosition(pos.x, pos.y - bounce);
        const squash = happy ? 1 + Math.sin(a.hopPhase * 2) * 0.06 : 1;
        a.sprite.setScale((a.facingRight ? 1 : -1) * scaleBase * (1 / squash), scaleBase * squash);
        a.sprite.setDepth(28 + (gCol + gRow) * 1.5 + 0.2);
      }
    }
    renderPark() {
      const g = this.floorGfx;
      const bf = this.backFenceGfx;
      const ff = this.frontFenceGfx;
      const hg = this.handleGfx;
      g.clear();
      bf.clear();
      ff.clear();
      hg.clear();
      const cols = this.level.gridCols;
      const rows = this.level.gridRows;
      const L = this.layout;
      const pTop = gridToScreen(L, 0, 0);
      const pRight = gridToScreen(L, cols, 0);
      const pBottom = gridToScreen(L, cols, rows);
      const pLeft = gridToScreen(L, 0, rows);
      const rimDepth = Math.max(12, L.tileH * 0.42);
      g.fillStyle(1588531, 0.18);
      g.beginPath();
      g.moveTo(pLeft.x - 4, pLeft.y + rimDepth + 8);
      g.lineTo(pBottom.x, pBottom.y + rimDepth + 14);
      g.lineTo(pRight.x + 4, pRight.y + rimDepth + 8);
      g.lineTo(pRight.x, pRight.y + 4);
      g.lineTo(pLeft.x, pLeft.y + 4);
      g.closePath();
      g.fillPath();
      g.fillStyle(10123091, 1);
      g.beginPath();
      g.moveTo(pLeft.x, pLeft.y);
      g.lineTo(pBottom.x, pBottom.y);
      g.lineTo(pBottom.x, pBottom.y + rimDepth);
      g.lineTo(pLeft.x, pLeft.y + rimDepth);
      g.closePath();
      g.fillPath();
      g.fillStyle(8150334, 1);
      g.beginPath();
      g.moveTo(pBottom.x, pBottom.y);
      g.lineTo(pRight.x, pRight.y);
      g.lineTo(pRight.x, pRight.y + rimDepth);
      g.lineTo(pBottom.x, pBottom.y + rimDepth);
      g.closePath();
      g.fillPath();
      for (let r2 = 0; r2 < rows; r2++) {
        for (let c = 0; c < cols; c++) {
          const isBoardwalk = this.level.boardwalk.some((t) => t.col === c && t.row === r2);
          const isDeck = this.level.viewingDecks.some((t) => t.col === c && t.row === r2);
          const isShade = this.level.shadeTiles.some((t) => t.col === c && t.row === r2);
          const isHeat = this.level.heatwaveTiles.some((t) => t.col === c && t.row === r2);
          const inside = rectContainsTile(this.rect, { col: c, row: r2 });
          let fillColor = (c + r2) % 2 === 0 ? 8834160 : 8110694;
          let strokeColor = 16777215;
          let strokeAlpha = 0.24;
          if (isBoardwalk || isDeck) {
            fillColor = (c + r2) % 2 === 0 ? 13345134 : 12621154;
            strokeColor = 8280628;
            strokeAlpha = 0.45;
          } else if (isHeat) {
            const pulse = 0.5 + 0.5 * Math.sin(this.elapsed * 4 + c + r2);
            fillColor = pulse > 0.5 ? 15902556 : 15374410;
            strokeColor = 13916972;
            strokeAlpha = 0.55;
          } else if (inside) {
            if (this.status.allValid) {
              fillColor = (c + r2) % 2 === 0 ? 10087293 : 9167472;
            } else if (this.status.areaMatch) {
              fillColor = (c + r2) % 2 === 0 ? 10807930 : 9953645;
            } else {
              fillColor = (c + r2) % 2 === 0 ? 11856252 : 11001712;
            }
            strokeColor = 16777215;
            strokeAlpha = 0.48;
          }
          if (inside && (isBoardwalk || isHeat)) {
            fillColor = 15559258;
            strokeColor = 10364185;
            strokeAlpha = 0.85;
          }
          this.fillIsoTile(g, c, r2, fillColor, 1);
          this.strokeIsoTile(g, c, r2, strokeColor, strokeAlpha, 1.2);
          const center = gridToScreen(L, c + 0.5, r2 + 0.5);
          if (isBoardwalk || isDeck) {
            g.lineStyle(1.2, 9134648, 0.45);
            for (let k = 0.25; k <= 0.75; k += 0.25) {
              const a = gridToScreen(L, c, r2 + k);
              const b = gridToScreen(L, c + 1, r2 + k);
              g.lineBetween(a.x, a.y, b.x, b.y);
            }
          }
          if (isDeck) {
            const touched = rectTouchesTileOrthogonally(this.rect, { col: c, row: r2 });
            const pulse = 0.65 + 0.35 * Math.sin(this.elapsed * 5);
            this.strokeIsoTile(g, c, r2, touched ? 2532955 : 15903010, touched ? 0.95 : pulse, 2.8);
            if (r2 + 1 < rows) {
              this.strokeIsoTile(
                g,
                c,
                r2 + 1,
                touched ? 2532955 : 16096779,
                touched ? 0.85 : 0.75 * pulse,
                2.6
              );
              const targetCenter = gridToScreen(L, c + 0.5, r2 + 1.5);
              g.fillStyle(touched ? 2532955 : 16096779, touched ? 0.25 : 0.22 * pulse);
              g.fillCircle(targetCenter.x, targetCenter.y, L.tileH * 0.26);
            }
          }
          if (isShade) {
            const pulse = 0.7 + 0.3 * Math.sin(this.elapsed * 3.5);
            g.fillStyle(1800798, 0.28);
            g.fillEllipse(center.x, center.y + 1, L.tileW * 0.74, L.tileH * 0.68);
            this.strokeIsoTile(
              g,
              c,
              r2,
              inside ? 1483594 : 959908,
              inside ? 0.95 : 0.85 * pulse,
              2.4
            );
          }
          if (isHeat) {
            const pulse = 0.75 + 0.25 * Math.sin(this.elapsed * 4.5 + c + r2);
            g.fillStyle(16774084, 0.65 * pulse);
            g.fillCircle(center.x, center.y, L.tileH * 0.17);
            g.lineStyle(1.6, 16774084, 0.7 * pulse);
            g.strokeCircle(center.x, center.y, L.tileH * 0.27);
          }
          if (!isBoardwalk && !isDeck && !isHeat && !isShade && (c * 7 + r2 * 13) % 5 === 0) {
            g.fillStyle(inside ? 16775352 : 15726552, 0.75);
            g.fillCircle(center.x - 4, center.y + 1, 2.1);
            g.fillCircle(center.x + 5, center.y - 2, 1.7);
          }
        }
      }
      const fenceH = Math.max(14, L.tileH * 0.55);
      const r = this.rect;
      const isValid = this.status.allValid;
      const wallGlassColor = isValid ? 6220500 : this.status.areaMatch ? 8246268 : 9684477;
      const railColor = isValid ? 1409085 : 7031856;
      this.drawFenceSegment(bf, r.col, r.row, r.col + r.w, r.row, fenceH, wallGlassColor, railColor, 0.36);
      this.drawFenceSegment(bf, r.col, r.row, r.col, r.row + r.h, fenceH, wallGlassColor, railColor, 0.36);
      this.drawFenceSegment(ff, r.col, r.row + r.h, r.col + r.w, r.row + r.h, fenceH, wallGlassColor, railColor, 0.28);
      this.drawFenceSegment(ff, r.col + r.w, r.row, r.col + r.w, r.row + r.h, fenceH, wallGlassColor, railColor, 0.28);
      const cNW = gridToScreen(L, r.col, r.row);
      const cNE = gridToScreen(L, r.col + r.w, r.row);
      const cSE = gridToScreen(L, r.col + r.w, r.row + r.h);
      const cSW = gridToScreen(L, r.col, r.row + r.h);
      ff.lineStyle(3, isValid ? 1483594 : this.status.areaMatch ? 165063 : 2051679, 0.95);
      ff.beginPath();
      ff.moveTo(cNW.x, cNW.y);
      ff.lineTo(cNE.x, cNE.y);
      ff.lineTo(cSE.x, cSE.y);
      ff.lineTo(cSW.x, cSW.y);
      ff.closePath();
      ff.strokePath();
      const southMid = gridToScreen(L, r.col + r.w * 0.5, r.row + r.h);
      const eastMid = gridToScreen(L, r.col + r.w, r.row + r.h * 0.5);
      const pillBg = isValid ? "#16a34a" : this.status.areaMatch ? "#0d9488" : "#1f4e5f";
      this.widthLabel.setText(`W = ${r.w}`).setBackgroundColor(pillBg).setPosition(southMid.x - 10, southMid.y + 20);
      this.heightLabel.setText(`H = ${r.h}`).setBackgroundColor(pillBg).setPosition(eastMid.x + 14, eastMid.y + 18);
      const encCenter = gridToScreen(L, r.col + r.w * 0.5, r.row + r.h * 0.5);
      if (isValid && this.screenMode === "playing") {
        const pop = 1 + Math.sin(this.elapsed * 8) * 0.05;
        this.badgeLabel.setText("OPTIMAL HABITAT!").setPosition(encCenter.x, encCenter.y - L.tileH * 0.85).setScale(pop).setVisible(true);
      } else {
        this.badgeLabel.setVisible(false);
      }
      if (this.screenMode === "playing" && !this.clearedThisAttempt) {
        const handles = this.getHandlePositions();
        for (const h of handles) {
          const isActive = this.drag?.kind === h.kind || this.hoveredHandle === h.kind;
          const isCorner = h.kind.length === 2;
          const radius = isCorner ? isActive ? 10 : 7.5 : isActive ? 12.5 : 10;
          hg.fillStyle(1059637, 0.35);
          hg.fillCircle(h.x, h.y + 2, radius + 1.5);
          hg.fillStyle(isActive ? 16096779 : isCorner ? 889992 : 1357990, 1);
          hg.fillCircle(h.x, h.y, radius);
          hg.lineStyle(2.5, 16777215, 1);
          hg.strokeCircle(h.x, h.y, radius);
          hg.fillStyle(16777215, 0.95);
          hg.fillCircle(h.x, h.y, isCorner ? 2.4 : 3.2);
        }
      }
      this.renderConfetti();
    }
    fillIsoTile(g, col, row, color, alpha) {
      const p0 = gridToScreen(this.layout, col, row);
      const p1 = gridToScreen(this.layout, col + 1, row);
      const p2 = gridToScreen(this.layout, col + 1, row + 1);
      const p3 = gridToScreen(this.layout, col, row + 1);
      g.fillStyle(color, alpha);
      g.beginPath();
      g.moveTo(p0.x, p0.y);
      g.lineTo(p1.x, p1.y);
      g.lineTo(p2.x, p2.y);
      g.lineTo(p3.x, p3.y);
      g.closePath();
      g.fillPath();
    }
    strokeIsoTile(g, col, row, color, alpha, lineWidth) {
      const p0 = gridToScreen(this.layout, col, row);
      const p1 = gridToScreen(this.layout, col + 1, row);
      const p2 = gridToScreen(this.layout, col + 1, row + 1);
      const p3 = gridToScreen(this.layout, col, row + 1);
      g.lineStyle(lineWidth, color, alpha);
      g.beginPath();
      g.moveTo(p0.x, p0.y);
      g.lineTo(p1.x, p1.y);
      g.lineTo(p2.x, p2.y);
      g.lineTo(p3.x, p3.y);
      g.closePath();
      g.strokePath();
    }
    drawFenceSegment(g, c0, r0, c1, r1, height, glassColor, railColor, glassAlpha) {
      const a = gridToScreen(this.layout, c0, r0);
      const b = gridToScreen(this.layout, c1, r1);
      g.fillStyle(glassColor, glassAlpha);
      g.beginPath();
      g.moveTo(a.x, a.y);
      g.lineTo(b.x, b.y);
      g.lineTo(b.x, b.y - height);
      g.lineTo(a.x, a.y - height);
      g.closePath();
      g.fillPath();
      g.lineStyle(3.2, railColor, 0.95);
      g.lineBetween(a.x, a.y - height, b.x, b.y - height);
      g.lineStyle(1.4, 16777215, 0.55);
      g.lineBetween(a.x, a.y - height + 3, b.x, b.y - height + 3);
      const steps = Math.max(Math.abs(c1 - c0), Math.abs(r1 - r0));
      g.lineStyle(2.4, railColor, 0.95);
      for (let i = 0; i <= steps; i++) {
        const t = steps === 0 ? 0 : i / steps;
        const px = a.x + (b.x - a.x) * t;
        const py = a.y + (b.y - a.y) * t;
        g.lineBetween(px, py, px, py - height - 2);
      }
    }
    getHandlePositions() {
      const r = this.rect;
      const L = this.layout;
      const midCol = r.col + r.w * 0.5;
      const midRow = r.row + r.h * 0.5;
      const lift = Math.max(8, L.tileH * 0.25);
      const pts = [
        { kind: "n", col: midCol, row: r.row },
        { kind: "s", col: midCol, row: r.row + r.h },
        { kind: "w", col: r.col, row: midRow },
        { kind: "e", col: r.col + r.w, row: midRow },
        { kind: "nw", col: r.col, row: r.row },
        { kind: "ne", col: r.col + r.w, row: r.row },
        { kind: "sw", col: r.col, row: r.row + r.h },
        { kind: "se", col: r.col + r.w, row: r.row + r.h }
      ];
      return pts.map((p) => {
        const sc = gridToScreen(L, p.col, p.row);
        return { kind: p.kind, x: sc.x, y: sc.y - lift };
      });
    }
    hitTestHandle(px, py) {
      const handles = this.getHandlePositions();
      let best = null;
      let bestDist = 28;
      for (const h of handles) {
        const d = Math.hypot(px - h.x, py - h.y);
        if (d < bestDist) {
          bestDist = d;
          best = h.kind;
        }
      }
      return best;
    }
    onPointerDown(pointer) {
      this.audio?.unlockAndStartBgm();
      if (this.screenMode !== "playing" || this.clearedThisAttempt) return;
      const handle = this.hitTestHandle(pointer.x, pointer.y);
      const gPos = screenToGrid(this.layout, pointer.x, pointer.y);
      if (handle) {
        this.drag = {
          kind: handle,
          pointerId: pointer.id,
          startGridCol: gPos.col,
          startGridRow: gPos.row,
          origRect: { ...this.rect }
        };
        this.audio?.playClick();
        return;
      }
      const inside = gPos.col >= this.rect.col && gPos.col <= this.rect.col + this.rect.w && gPos.row >= this.rect.row && gPos.row <= this.rect.row + this.rect.h;
      if (inside) {
        this.drag = {
          kind: "move",
          pointerId: pointer.id,
          startGridCol: gPos.col,
          startGridRow: gPos.row,
          origRect: { ...this.rect }
        };
        this.audio?.playClick();
      }
    }
    onPointerMove(pointer) {
      if (this.screenMode !== "playing" || this.clearedThisAttempt) return;
      if (!this.drag) {
        const h = this.hitTestHandle(pointer.x, pointer.y);
        this.hoveredHandle = h;
        this.input.setDefaultCursor(h ? "grab" : "default");
        return;
      }
      if (pointer.id !== this.drag.pointerId) return;
      this.input.setDefaultCursor("grabbing");
      const gPos = screenToGrid(this.layout, pointer.x, pointer.y);
      const dCol = Math.round(gPos.col - this.drag.startGridCol);
      const dRow = Math.round(gPos.row - this.drag.startGridRow);
      const orig = this.drag.origRect;
      const maxC = this.level.gridCols;
      const maxR = this.level.gridRows;
      let c0 = orig.col;
      let r0 = orig.row;
      let c1 = orig.col + orig.w;
      let r1 = orig.row + orig.h;
      if (this.drag.kind === "move") {
        c0 = Math.max(0, Math.min(maxC - orig.w, orig.col + dCol));
        r0 = Math.max(0, Math.min(maxR - orig.h, orig.row + dRow));
        c1 = c0 + orig.w;
        r1 = r0 + orig.h;
      } else {
        if (this.drag.kind.includes("w")) {
          c0 = Math.max(0, Math.min(c1 - 1, orig.col + dCol));
        }
        if (this.drag.kind.includes("e")) {
          c1 = Math.min(maxC, Math.max(c0 + 1, orig.col + orig.w + dCol));
        }
        if (this.drag.kind.includes("n")) {
          r0 = Math.max(0, Math.min(r1 - 1, orig.row + dRow));
        }
        if (this.drag.kind.includes("s")) {
          r1 = Math.min(maxR, Math.max(r0 + 1, orig.row + orig.h + dRow));
        }
      }
      const nw = c1 - c0;
      const nh = r1 - r0;
      if (c0 !== this.rect.col || r0 !== this.rect.row || nw !== this.rect.w || nh !== this.rect.h) {
        this.setRect(c0, r0, nw, nh, false);
      }
    }
    onPointerUp(pointer) {
      if (!this.drag || pointer.id !== this.drag.pointerId) return;
      this.drag = null;
      this.input.setDefaultCursor("default");
      if (this.screenMode === "playing" && this.status.allValid && !this.clearedThisAttempt) {
        this.triggerVictoryCelebration();
      }
    }
    pollKeyboardAndGamepad() {
      if (this.keys && this.keyCooldown <= 0) {
        if (import_phaser.default.Input.Keyboard.JustDown(this.keys.r)) {
          this.resetLevel();
          this.keyCooldown = 0.25;
          return;
        }
        const left = this.keys.left.isDown || this.keys.a.isDown;
        const right = this.keys.right.isDown || this.keys.d.isDown;
        const up = this.keys.up.isDown || this.keys.w.isDown;
        const down = this.keys.down.isDown || this.keys.s.isDown;
        if (left || right || up || down) {
          const resize = this.keys.shift.isDown;
          const dc = (right ? 1 : 0) - (left ? 1 : 0);
          const dr = (down ? 1 : 0) - (up ? 1 : 0);
          if (resize) {
            this.setRect(this.rect.col, this.rect.row, this.rect.w + dc, this.rect.h + dr, true);
          } else {
            this.setRect(this.rect.col + dc, this.rect.row + dr, this.rect.w, this.rect.h, true);
          }
          this.keyCooldown = 0.16;
        }
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads[0];
      if (pad && this.padCooldown <= 0) {
        const axX = pad.axes[0] ?? 0;
        const axY = pad.axes[1] ?? 0;
        const dc = axX > 0.5 || pad.buttons[15]?.pressed ? 1 : axX < -0.5 || pad.buttons[14]?.pressed ? -1 : 0;
        const dr = axY > 0.5 || pad.buttons[13]?.pressed ? 1 : axY < -0.5 || pad.buttons[12]?.pressed ? -1 : 0;
        const resize = Boolean(pad.buttons[0]?.pressed || pad.buttons[4]?.pressed || pad.buttons[5]?.pressed);
        if (dc !== 0 || dr !== 0) {
          if (resize) {
            this.setRect(this.rect.col, this.rect.row, this.rect.w + dc, this.rect.h + dr, true);
          } else {
            this.setRect(this.rect.col + dc, this.rect.row + dr, this.rect.w, this.rect.h, true);
          }
          this.padCooldown = 0.18;
        }
      }
    }
    triggerVictoryCelebration() {
      this.clearedThisAttempt = true;
      this.clearTimer = 0.85;
      this.audio?.playClear();
      if (typeof navigator !== "undefined" && navigator.vibrate) {
        navigator.vibrate(25);
      }
      const center = gridToScreen(
        this.layout,
        this.rect.col + this.rect.w * 0.5,
        this.rect.row + this.rect.h * 0.5
      );
      const colors = [2532955, 16096779, 1357990, 16007006, 3718648, 16436245];
      for (let i = 0; i < 42; i++) {
        const angle = Math.PI * 2 * i / 42 + (Math.random() - 0.5) * 0.25;
        const speed = 110 + Math.random() * 190;
        this.confetti.push({
          x: center.x + (Math.random() - 0.5) * 40,
          y: center.y - 16 + (Math.random() - 0.5) * 20,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed - 130,
          rot: Math.random() * Math.PI * 2,
          vrot: (Math.random() - 0.5) * 10,
          size: 5 + Math.random() * 5,
          color: colors[i % colors.length],
          life: 0,
          maxLife: 1.1 + Math.random() * 0.6
        });
      }
    }
    updateConfetti(dt) {
      for (let i = this.confetti.length - 1; i >= 0; i--) {
        const c = this.confetti[i];
        c.life += dt;
        c.x += c.vx * dt;
        c.y += c.vy * dt;
        c.vy += 320 * dt;
        c.rot += c.vrot * dt;
        if (c.life >= c.maxLife) {
          this.confetti.splice(i, 1);
        }
      }
    }
    renderConfetti() {
      const g = this.fxGfx;
      g.clear();
      for (const c of this.confetti) {
        const alpha = Math.max(0, 1 - c.life / c.maxLife);
        g.fillStyle(c.color, alpha);
        g.fillRect(c.x - c.size * 0.5, c.y - c.size * 0.35, c.size, c.size * 0.7);
      }
    }
    emitState() {
      this.callbacks?.onStateChange(
        this.level,
        this.levelIndex,
        this.getRect(),
        this.getStatus(),
        this.screenMode
      );
    }
  };

  // src/ui.ts
  var ParkUI = class {
    constructor(handlers) {
      this.handlers = handlers;
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      if (isCoarse) {
        this.controlHint.textContent = "Drag handles to resize \u2022 Drag inside to move";
      } else {
        this.controlHint.textContent = "Drag handles to resize \u2022 Drag inside to move (or Arrows + Shift)";
      }
      document.getElementById("btn-start").addEventListener("click", () => {
        this.handlers.onStartGame();
      });
      document.getElementById("btn-title-levels").addEventListener("click", () => {
        this.openLevelsModal();
      });
      document.getElementById("btn-levels").addEventListener("click", () => {
        this.openLevelsModal();
      });
      document.getElementById("btn-close-levels").addEventListener("click", () => {
        this.closeLevelsModal();
      });
      document.getElementById("btn-hint").addEventListener("click", () => {
        this.showHint(this.currentLevel.hint);
      });
      document.getElementById("btn-reset").addEventListener("click", () => {
        this.handlers.onReset();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.handlers.onToggleMute();
        this.setMutedVisual(muted);
      });
      document.getElementById("btn-next-level").addEventListener("click", () => {
        this.clearOverlay.classList.add("hidden");
        this.handlers.onNextLevel();
      });
      document.getElementById("btn-replay-level").addEventListener("click", () => {
        this.clearOverlay.classList.add("hidden");
        this.handlers.onReplayLevel();
      });
      document.getElementById("btn-victory-replay").addEventListener("click", () => {
        this.victoryOverlay.classList.add("hidden");
        this.handlers.onReplayAll();
      });
      document.getElementById("btn-victory-levels").addEventListener("click", () => {
        this.victoryOverlay.classList.add("hidden");
        this.openLevelsModal();
      });
    }
    handlers;
    uiLayer = document.getElementById("ui-layer");
    titleOverlay = document.getElementById("title-overlay");
    clearOverlay = document.getElementById("clear-overlay");
    levelsOverlay = document.getElementById("levels-overlay");
    victoryOverlay = document.getElementById("victory-overlay");
    hintToast = document.getElementById("hint-toast");
    hudLevelBadge = document.getElementById("hud-level-badge");
    hudLevelName = document.getElementById("hud-level-name");
    hudLevelSub = document.getElementById("hud-level-sub");
    metricArea = document.getElementById("metric-area");
    hudAreaVal = document.getElementById("hud-area-val");
    hudAreaFormula = document.getElementById("hud-area-formula");
    metricPerim = document.getElementById("metric-perim");
    hudPerimGoalLabel = document.getElementById("hud-perim-goal-label");
    hudPerimVal = document.getElementById("hud-perim-val");
    hudPerimFormula = document.getElementById("hud-perim-formula");
    constraintStrip = document.getElementById("constraint-strip");
    controlHint = document.getElementById("control-hint");
    btnMute = document.getElementById("btn-mute");
    clearTitle = document.getElementById("clear-title");
    clearAreaVal = document.getElementById("clear-area-val");
    clearPerimVal = document.getElementById("clear-perim-val");
    clearInsight = document.getElementById("clear-insight");
    levelsGrid = document.getElementById("levels-grid");
    currentLevel = LEVELS[0];
    currentLevelIndex = 0;
    clearedIds = /* @__PURE__ */ new Set();
    hintTimer = null;
    setClearedIds(ids) {
      this.clearedIds = new Set(ids);
    }
    setMutedVisual(muted) {
      this.btnMute.textContent = muted ? "Muted" : "SFX On";
    }
    sync(level, levelIndex, rect, status, screen) {
      this.currentLevel = level;
      this.currentLevelIndex = levelIndex;
      this.titleOverlay.classList.toggle("hidden", screen !== "title");
      this.uiLayer.classList.toggle("hidden", screen === "title");
      this.clearOverlay.classList.toggle("hidden", screen !== "levelclear");
      this.victoryOverlay.classList.toggle("hidden", screen !== "victory");
      this.hudLevelBadge.textContent = `LVL ${levelIndex + 1}/${LEVELS.length}`;
      this.hudLevelName.textContent = level.name;
      this.hudLevelSub.textContent = level.subtitle;
      this.hudAreaVal.textContent = `${status.area} / ${level.targetArea} sq`;
      this.hudAreaFormula.textContent = `${rect.w} \xD7 ${rect.h} = ${status.area}`;
      this.metricArea.classList.remove("ok", "warn", "bad");
      this.metricArea.classList.add(status.areaMatch ? "ok" : "warn");
      const goalOp = level.perimeterGoalType === "min" ? "\u2264" : "\u2265";
      const goalName = level.perimeterGoalType === "min" ? "Shortest Fence" : "Longest Fence";
      this.hudPerimGoalLabel.textContent = goalName;
      this.hudPerimVal.textContent = `${status.perimeter} (${goalOp} ${level.perimeterTarget})`;
      this.hudPerimFormula.textContent = `2 \xD7 (${rect.w} + ${rect.h}) = ${status.perimeter}`;
      this.metricPerim.classList.remove("ok", "warn", "bad");
      if (status.areaMatch && status.perimeterMatch) {
        this.metricPerim.classList.add("ok");
      } else if (status.perimeterMatch) {
        this.metricPerim.classList.add("warn");
      }
      const chips = [];
      if (level.boardwalk.length > 0) {
        chips.push({
          text: status.boardwalkClear ? "Boardwalk Clear" : "Off Boardwalk!",
          state: status.boardwalkClear ? "ok" : "bad"
        });
      }
      if (level.viewingDecks.length > 0) {
        const label = level.viewingDecks.length === 1 ? status.viewingDecksTouched ? "Viewing Deck Connected" : "Touch Viewing Deck" : `Viewing Decks: ${status.touchedDeckCount}/${status.totalDeckCount}`;
        chips.push({
          text: label,
          state: status.viewingDecksTouched ? "ok" : "warn"
        });
      }
      if (level.shadeTiles.length > 0) {
        chips.push({
          text: status.shadeIncluded ? "Cool Shade Included" : "Include Shade Tree",
          state: status.shadeIncluded ? "ok" : "warn"
        });
      }
      if (level.heatwaveTiles.length > 0) {
        chips.push({
          text: status.heatwaveClear ? "Heatwave Avoided" : "Avoid Heatwave!",
          state: status.heatwaveClear ? "ok" : "bad"
        });
      }
      this.constraintStrip.innerHTML = "";
      for (const chip of chips) {
        const el = document.createElement("div");
        el.className = `rule-chip ${chip.state}`;
        el.innerHTML = `<span class="rule-dot"></span><span>${chip.text}</span>`;
        this.constraintStrip.appendChild(el);
      }
    }
    showLevelClear(level, rect, status) {
      this.clearTitle.textContent = level.name;
      this.clearAreaVal.textContent = `${rect.w} \xD7 ${rect.h} = ${status.area}`;
      this.clearPerimVal.textContent = `${status.perimeter} units`;
      this.clearInsight.textContent = level.mathInsight;
    }
    openLevelsModal() {
      this.levelsGrid.innerHTML = "";
      LEVELS.forEach((lvl, idx) => {
        const cleared = this.clearedIds.has(lvl.id);
        const btn = document.createElement("button");
        btn.className = `level-card-btn${idx === this.currentLevelIndex ? " current" : ""}${cleared ? " cleared" : ""}`;
        const goalOp = lvl.perimeterGoalType === "min" ? "\u2264" : "\u2265";
        btn.innerHTML = `
        <div class="level-card-top">
          <span>${idx + 1}. ${lvl.name}</span>
          <span class="star-badge">${cleared ? "\u2605 Cleared" : ""}</span>
        </div>
        <div class="level-card-meta">Area ${lvl.targetArea} \u2022 Fence ${goalOp} ${lvl.perimeterTarget} \u2022 ${lvl.subtitle}</div>
      `;
        btn.addEventListener("click", () => {
          this.closeLevelsModal();
          this.handlers.onSelectLevel(idx);
        });
        this.levelsGrid.appendChild(btn);
      });
      this.levelsOverlay.classList.remove("hidden");
    }
    closeLevelsModal() {
      this.levelsOverlay.classList.add("hidden");
    }
    showHint(text) {
      this.hintToast.textContent = text;
      this.hintToast.classList.remove("hidden");
      if (this.hintTimer !== null) {
        window.clearTimeout(this.hintTimer);
      }
      this.hintTimer = window.setTimeout(() => {
        this.hintToast.classList.add("hidden");
        this.hintTimer = null;
      }, 5200);
    }
  };

  // src/main.ts
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    currentLevelIndex: 0,
    clearedLevelIds: [],
    muted: false
  };
  function boot() {
    const saveData = {
      schemaVersion: 1,
      currentLevelIndex: 0,
      clearedLevelIds: [],
      muted: false
    };
    const audio = new ParkAudio(saveData.muted);
    void audio.preload();
    const parkScene = new ParkScene();
    let latestState = {
      screen: "title",
      score: saveData.clearedLevelIds.length * 100,
      lives: 3,
      levelIndex: saveData.currentLevelIndex,
      levelId: LEVELS[saveData.currentLevelIndex].id,
      levelName: LEVELS[saveData.currentLevelIndex].name,
      clearedCount: saveData.clearedLevelIds.length,
      totalLevels: LEVELS.length,
      rect: { ...LEVELS[saveData.currentLevelIndex].startRect },
      area: LEVELS[saveData.currentLevelIndex].startRect.w * LEVELS[saveData.currentLevelIndex].startRect.h,
      targetArea: LEVELS[saveData.currentLevelIndex].targetArea,
      perimeter: 2 * (LEVELS[saveData.currentLevelIndex].startRect.w + LEVELS[saveData.currentLevelIndex].startRect.h),
      perimeterTarget: LEVELS[saveData.currentLevelIndex].perimeterTarget,
      perimeterGoalType: LEVELS[saveData.currentLevelIndex].perimeterGoalType,
      allValid: false,
      player: {
        x: LEVELS[saveData.currentLevelIndex].startRect.col,
        y: LEVELS[saveData.currentLevelIndex].startRect.row,
        w: LEVELS[saveData.currentLevelIndex].startRect.w,
        h: LEVELS[saveData.currentLevelIndex].startRect.h
      }
    };
    const ui = new ParkUI({
      onStartGame: () => {
        audio.unlockAndStartBgm();
        audio.playClick();
        parkScene.loadLevel(saveData.currentLevelIndex, "playing");
      },
      onSelectLevel: (idx) => {
        audio.unlockAndStartBgm();
        audio.playClick();
        saveData.currentLevelIndex = idx;
        void saveState("save_slot_1", saveData);
        parkScene.loadLevel(idx, "playing");
      },
      onNextLevel: () => {
        audio.playClick();
        const next = (parkScene.getLevelIndex() + 1) % LEVELS.length;
        saveData.currentLevelIndex = next;
        void saveState("save_slot_1", saveData);
        parkScene.loadLevel(next, "playing");
      },
      onReplayLevel: () => {
        audio.playClick();
        parkScene.resetLevel();
      },
      onReset: () => {
        parkScene.resetLevel();
      },
      onToggleMute: () => {
        const muted = audio.toggleMute();
        saveData.muted = muted;
        void saveState("save_slot_1", saveData);
        return muted;
      },
      onReplayAll: () => {
        audio.playClick();
        saveData.currentLevelIndex = 0;
        void saveState("save_slot_1", saveData);
        parkScene.loadLevel(0, "playing");
      }
    });
    ui.setClearedIds(saveData.clearedLevelIds);
    ui.setMutedVisual(saveData.muted);
    const updateSnapshot = (level, levelIndex, rect, status, screen) => {
      latestState = {
        screen,
        score: saveData.clearedLevelIds.length * 100,
        lives: 3,
        levelIndex,
        levelId: level.id,
        levelName: level.name,
        clearedCount: saveData.clearedLevelIds.length,
        totalLevels: LEVELS.length,
        rect: { ...rect },
        area: status.area,
        targetArea: level.targetArea,
        perimeter: status.perimeter,
        perimeterTarget: level.perimeterTarget,
        perimeterGoalType: level.perimeterGoalType,
        allValid: status.allValid,
        player: { x: rect.col, y: rect.row, w: rect.w, h: rect.h }
      };
      if (window.game) {
        window.game.state = latestState;
      }
      ui.sync(level, levelIndex, rect, status, screen);
    };
    parkScene.configure(audio, {
      onStateChange: updateSnapshot,
      onLevelCleared: (level, levelIndex, rect, status) => {
        if (!saveData.clearedLevelIds.includes(level.id)) {
          saveData.clearedLevelIds.push(level.id);
          ui.setClearedIds(saveData.clearedLevelIds);
        }
        saveData.currentLevelIndex = Math.min(LEVELS.length - 1, levelIndex + 1);
        void saveState("save_slot_1", saveData);
        ui.showLevelClear(level, rect, status);
      }
    });
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#cfe8dc",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        roundPixels: false
      },
      scene: [parkScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    void loadState("save_slot_1", DEFAULT_SAVE).then((rawSave) => {
      if (!rawSave || typeof rawSave !== "object") return;
      if (typeof rawSave.currentLevelIndex === "number" && rawSave.currentLevelIndex >= 0 && rawSave.currentLevelIndex < LEVELS.length) {
        saveData.currentLevelIndex = Math.floor(rawSave.currentLevelIndex);
      }
      if (Array.isArray(rawSave.clearedLevelIds)) {
        saveData.clearedLevelIds = rawSave.clearedLevelIds.filter((id) => typeof id === "number");
        ui.setClearedIds(saveData.clearedLevelIds);
      }
      if (typeof rawSave.muted === "boolean") {
        saveData.muted = rawSave.muted;
        audio.setMuted(rawSave.muted);
        ui.setMutedVisual(rawSave.muted);
      }
    });
    registerAutoSave(() => saveData, { intervalMs: 12e3, key: "save_slot_1" });
    window.game = {
      state: latestState,
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          parkScene.stepSimulation(dt);
        }
      },
      pause() {
        game.scene.pause("ParkScene");
      },
      resume() {
        game.scene.resume("ParkScene");
      },
      startGame() {
        audio.unlockAndStartBgm();
        parkScene.loadLevel(saveData.currentLevelIndex, "playing");
      },
      loadLevel(index) {
        parkScene.loadLevel(index, "playing");
      },
      setRect(col, row, w, h) {
        parkScene.setRect(col, row, w, h, true);
      }
    };
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVdacDRpWC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2xldmVscy50cyIsICIuLi9zcmMvc2NlbmVzL1BhcmtTY2VuZS50cyIsICIuLi9zcmMvaXNvLnRzIiwgIi4uL3NyYy91aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgUGFya0F1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBMRVZFTFMgfSBmcm9tICcuL2xldmVscyc7XG5pbXBvcnQgeyBQYXJrU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9QYXJrU2NlbmUnO1xuaW1wb3J0IHsgUGFya1VJIH0gZnJvbSAnLi91aSc7XG5pbXBvcnQgdHlwZSB7XG4gIENvbnN0cmFpbnRTdGF0dXMsXG4gIEVuY2xvc3VyZVJlY3QsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBMZXZlbERlZixcbiAgU2F2ZURhdGEsXG4gIFNjcmVlbk1vZGUsXG59IGZyb20gJy4vdHlwZXMnO1xuXG5jb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBjdXJyZW50TGV2ZWxJbmRleDogMCxcbiAgY2xlYXJlZExldmVsSWRzOiBbXSxcbiAgbXV0ZWQ6IGZhbHNlLFxufTtcblxuZnVuY3Rpb24gYm9vdCgpOiB2b2lkIHtcbiAgY29uc3Qgc2F2ZURhdGE6IFNhdmVEYXRhID0ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgY3VycmVudExldmVsSW5kZXg6IDAsXG4gICAgY2xlYXJlZExldmVsSWRzOiBbXSxcbiAgICBtdXRlZDogZmFsc2UsXG4gIH07XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgUGFya0F1ZGlvKHNhdmVEYXRhLm11dGVkKTtcbiAgdm9pZCBhdWRpby5wcmVsb2FkKCk7XG5cbiAgY29uc3QgcGFya1NjZW5lID0gbmV3IFBhcmtTY2VuZSgpO1xuXG4gIGxldCBsYXRlc3RTdGF0ZTogR2FtZVN0YXRlU25hcHNob3QgPSB7XG4gICAgc2NyZWVuOiAndGl0bGUnLFxuICAgIHNjb3JlOiBzYXZlRGF0YS5jbGVhcmVkTGV2ZWxJZHMubGVuZ3RoICogMTAwLFxuICAgIGxpdmVzOiAzLFxuICAgIGxldmVsSW5kZXg6IHNhdmVEYXRhLmN1cnJlbnRMZXZlbEluZGV4LFxuICAgIGxldmVsSWQ6IExFVkVMU1tzYXZlRGF0YS5jdXJyZW50TGV2ZWxJbmRleF0uaWQsXG4gICAgbGV2ZWxOYW1lOiBMRVZFTFNbc2F2ZURhdGEuY3VycmVudExldmVsSW5kZXhdLm5hbWUsXG4gICAgY2xlYXJlZENvdW50OiBzYXZlRGF0YS5jbGVhcmVkTGV2ZWxJZHMubGVuZ3RoLFxuICAgIHRvdGFsTGV2ZWxzOiBMRVZFTFMubGVuZ3RoLFxuICAgIHJlY3Q6IHsgLi4uTEVWRUxTW3NhdmVEYXRhLmN1cnJlbnRMZXZlbEluZGV4XS5zdGFydFJlY3QgfSxcbiAgICBhcmVhOiBMRVZFTFNbc2F2ZURhdGEuY3VycmVudExldmVsSW5kZXhdLnN0YXJ0UmVjdC53ICogTEVWRUxTW3NhdmVEYXRhLmN1cnJlbnRMZXZlbEluZGV4XS5zdGFydFJlY3QuaCxcbiAgICB0YXJnZXRBcmVhOiBMRVZFTFNbc2F2ZURhdGEuY3VycmVudExldmVsSW5kZXhdLnRhcmdldEFyZWEsXG4gICAgcGVyaW1ldGVyOlxuICAgICAgMiAqXG4gICAgICAoTEVWRUxTW3NhdmVEYXRhLmN1cnJlbnRMZXZlbEluZGV4XS5zdGFydFJlY3QudyArXG4gICAgICAgIExFVkVMU1tzYXZlRGF0YS5jdXJyZW50TGV2ZWxJbmRleF0uc3RhcnRSZWN0LmgpLFxuICAgIHBlcmltZXRlclRhcmdldDogTEVWRUxTW3NhdmVEYXRhLmN1cnJlbnRMZXZlbEluZGV4XS5wZXJpbWV0ZXJUYXJnZXQsXG4gICAgcGVyaW1ldGVyR29hbFR5cGU6IExFVkVMU1tzYXZlRGF0YS5jdXJyZW50TGV2ZWxJbmRleF0ucGVyaW1ldGVyR29hbFR5cGUsXG4gICAgYWxsVmFsaWQ6IGZhbHNlLFxuICAgIHBsYXllcjoge1xuICAgICAgeDogTEVWRUxTW3NhdmVEYXRhLmN1cnJlbnRMZXZlbEluZGV4XS5zdGFydFJlY3QuY29sLFxuICAgICAgeTogTEVWRUxTW3NhdmVEYXRhLmN1cnJlbnRMZXZlbEluZGV4XS5zdGFydFJlY3Qucm93LFxuICAgICAgdzogTEVWRUxTW3NhdmVEYXRhLmN1cnJlbnRMZXZlbEluZGV4XS5zdGFydFJlY3QudyxcbiAgICAgIGg6IExFVkVMU1tzYXZlRGF0YS5jdXJyZW50TGV2ZWxJbmRleF0uc3RhcnRSZWN0LmgsXG4gICAgfSxcbiAgfTtcblxuICBjb25zdCB1aSA9IG5ldyBQYXJrVUkoe1xuICAgIG9uU3RhcnRHYW1lOiAoKSA9PiB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICBwYXJrU2NlbmUubG9hZExldmVsKHNhdmVEYXRhLmN1cnJlbnRMZXZlbEluZGV4LCAncGxheWluZycpO1xuICAgIH0sXG4gICAgb25TZWxlY3RMZXZlbDogKGlkeCkgPT4ge1xuICAgICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgc2F2ZURhdGEuY3VycmVudExldmVsSW5kZXggPSBpZHg7XG4gICAgICB2b2lkIHNhdmVTdGF0ZSgnc2F2ZV9zbG90XzEnLCBzYXZlRGF0YSk7XG4gICAgICBwYXJrU2NlbmUubG9hZExldmVsKGlkeCwgJ3BsYXlpbmcnKTtcbiAgICB9LFxuICAgIG9uTmV4dExldmVsOiAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIGNvbnN0IG5leHQgPSAocGFya1NjZW5lLmdldExldmVsSW5kZXgoKSArIDEpICUgTEVWRUxTLmxlbmd0aDtcbiAgICAgIHNhdmVEYXRhLmN1cnJlbnRMZXZlbEluZGV4ID0gbmV4dDtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKCdzYXZlX3Nsb3RfMScsIHNhdmVEYXRhKTtcbiAgICAgIHBhcmtTY2VuZS5sb2FkTGV2ZWwobmV4dCwgJ3BsYXlpbmcnKTtcbiAgICB9LFxuICAgIG9uUmVwbGF5TGV2ZWw6ICgpID0+IHtcbiAgICAgIGF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgcGFya1NjZW5lLnJlc2V0TGV2ZWwoKTtcbiAgICB9LFxuICAgIG9uUmVzZXQ6ICgpID0+IHtcbiAgICAgIHBhcmtTY2VuZS5yZXNldExldmVsKCk7XG4gICAgfSxcbiAgICBvblRvZ2dsZU11dGU6ICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgc2F2ZURhdGEubXV0ZWQgPSBtdXRlZDtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKCdzYXZlX3Nsb3RfMScsIHNhdmVEYXRhKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIG9uUmVwbGF5QWxsOiAoKSA9PiB7XG4gICAgICBhdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHNhdmVEYXRhLmN1cnJlbnRMZXZlbEluZGV4ID0gMDtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKCdzYXZlX3Nsb3RfMScsIHNhdmVEYXRhKTtcbiAgICAgIHBhcmtTY2VuZS5sb2FkTGV2ZWwoMCwgJ3BsYXlpbmcnKTtcbiAgICB9LFxuICB9KTtcblxuICB1aS5zZXRDbGVhcmVkSWRzKHNhdmVEYXRhLmNsZWFyZWRMZXZlbElkcyk7XG4gIHVpLnNldE11dGVkVmlzdWFsKHNhdmVEYXRhLm11dGVkKTtcblxuICBjb25zdCB1cGRhdGVTbmFwc2hvdCA9IChcbiAgICBsZXZlbDogTGV2ZWxEZWYsXG4gICAgbGV2ZWxJbmRleDogbnVtYmVyLFxuICAgIHJlY3Q6IEVuY2xvc3VyZVJlY3QsXG4gICAgc3RhdHVzOiBDb25zdHJhaW50U3RhdHVzLFxuICAgIHNjcmVlbjogU2NyZWVuTW9kZVxuICApOiB2b2lkID0+IHtcbiAgICBsYXRlc3RTdGF0ZSA9IHtcbiAgICAgIHNjcmVlbixcbiAgICAgIHNjb3JlOiBzYXZlRGF0YS5jbGVhcmVkTGV2ZWxJZHMubGVuZ3RoICogMTAwLFxuICAgICAgbGl2ZXM6IDMsXG4gICAgICBsZXZlbEluZGV4LFxuICAgICAgbGV2ZWxJZDogbGV2ZWwuaWQsXG4gICAgICBsZXZlbE5hbWU6IGxldmVsLm5hbWUsXG4gICAgICBjbGVhcmVkQ291bnQ6IHNhdmVEYXRhLmNsZWFyZWRMZXZlbElkcy5sZW5ndGgsXG4gICAgICB0b3RhbExldmVsczogTEVWRUxTLmxlbmd0aCxcbiAgICAgIHJlY3Q6IHsgLi4ucmVjdCB9LFxuICAgICAgYXJlYTogc3RhdHVzLmFyZWEsXG4gICAgICB0YXJnZXRBcmVhOiBsZXZlbC50YXJnZXRBcmVhLFxuICAgICAgcGVyaW1ldGVyOiBzdGF0dXMucGVyaW1ldGVyLFxuICAgICAgcGVyaW1ldGVyVGFyZ2V0OiBsZXZlbC5wZXJpbWV0ZXJUYXJnZXQsXG4gICAgICBwZXJpbWV0ZXJHb2FsVHlwZTogbGV2ZWwucGVyaW1ldGVyR29hbFR5cGUsXG4gICAgICBhbGxWYWxpZDogc3RhdHVzLmFsbFZhbGlkLFxuICAgICAgcGxheWVyOiB7IHg6IHJlY3QuY29sLCB5OiByZWN0LnJvdywgdzogcmVjdC53LCBoOiByZWN0LmggfSxcbiAgICB9O1xuICAgIGlmICh3aW5kb3cuZ2FtZSkge1xuICAgICAgd2luZG93LmdhbWUuc3RhdGUgPSBsYXRlc3RTdGF0ZTtcbiAgICB9XG4gICAgdWkuc3luYyhsZXZlbCwgbGV2ZWxJbmRleCwgcmVjdCwgc3RhdHVzLCBzY3JlZW4pO1xuICB9O1xuXG4gIHBhcmtTY2VuZS5jb25maWd1cmUoYXVkaW8sIHtcbiAgICBvblN0YXRlQ2hhbmdlOiB1cGRhdGVTbmFwc2hvdCxcbiAgICBvbkxldmVsQ2xlYXJlZDogKGxldmVsLCBsZXZlbEluZGV4LCByZWN0LCBzdGF0dXMpID0+IHtcbiAgICAgIGlmICghc2F2ZURhdGEuY2xlYXJlZExldmVsSWRzLmluY2x1ZGVzKGxldmVsLmlkKSkge1xuICAgICAgICBzYXZlRGF0YS5jbGVhcmVkTGV2ZWxJZHMucHVzaChsZXZlbC5pZCk7XG4gICAgICAgIHVpLnNldENsZWFyZWRJZHMoc2F2ZURhdGEuY2xlYXJlZExldmVsSWRzKTtcbiAgICAgIH1cbiAgICAgIHNhdmVEYXRhLmN1cnJlbnRMZXZlbEluZGV4ID0gTWF0aC5taW4oTEVWRUxTLmxlbmd0aCAtIDEsIGxldmVsSW5kZXggKyAxKTtcbiAgICAgIHZvaWQgc2F2ZVN0YXRlKCdzYXZlX3Nsb3RfMScsIHNhdmVEYXRhKTtcbiAgICAgIHVpLnNob3dMZXZlbENsZWFyKGxldmVsLCByZWN0LCBzdGF0dXMpO1xuICAgIH0sXG4gIH0pO1xuXG4gIGNvbnN0IGdhbWUgPSBuZXcgUGhhc2VyLkdhbWUoe1xuICAgIHR5cGU6IFBoYXNlci5BVVRPLFxuICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnI2NmZThkYycsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICByb3VuZFBpeGVsczogZmFsc2UsXG4gICAgfSxcbiAgICBzY2VuZTogW3BhcmtTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgY2xlYW5seVxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gSHlkcmF0ZSBzYXZlZCBwcm9ncmVzc2lvbiBhc3luY2hyb25vdXNseSB3aXRob3V0IGRlbGF5aW5nIGZpcnN0LWZyYW1lIHJlbmRlclxuICB2b2lkIGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPj4oJ3NhdmVfc2xvdF8xJywgREVGQVVMVF9TQVZFKS50aGVuKChyYXdTYXZlKSA9PiB7XG4gICAgaWYgKCFyYXdTYXZlIHx8IHR5cGVvZiByYXdTYXZlICE9PSAnb2JqZWN0JykgcmV0dXJuO1xuICAgIGlmIChcbiAgICAgIHR5cGVvZiByYXdTYXZlLmN1cnJlbnRMZXZlbEluZGV4ID09PSAnbnVtYmVyJyAmJlxuICAgICAgcmF3U2F2ZS5jdXJyZW50TGV2ZWxJbmRleCA+PSAwICYmXG4gICAgICByYXdTYXZlLmN1cnJlbnRMZXZlbEluZGV4IDwgTEVWRUxTLmxlbmd0aFxuICAgICkge1xuICAgICAgc2F2ZURhdGEuY3VycmVudExldmVsSW5kZXggPSBNYXRoLmZsb29yKHJhd1NhdmUuY3VycmVudExldmVsSW5kZXgpO1xuICAgIH1cbiAgICBpZiAoQXJyYXkuaXNBcnJheShyYXdTYXZlLmNsZWFyZWRMZXZlbElkcykpIHtcbiAgICAgIHNhdmVEYXRhLmNsZWFyZWRMZXZlbElkcyA9IHJhd1NhdmUuY2xlYXJlZExldmVsSWRzLmZpbHRlcigoaWQpID0+IHR5cGVvZiBpZCA9PT0gJ251bWJlcicpO1xuICAgICAgdWkuc2V0Q2xlYXJlZElkcyhzYXZlRGF0YS5jbGVhcmVkTGV2ZWxJZHMpO1xuICAgIH1cbiAgICBpZiAodHlwZW9mIHJhd1NhdmUubXV0ZWQgPT09ICdib29sZWFuJykge1xuICAgICAgc2F2ZURhdGEubXV0ZWQgPSByYXdTYXZlLm11dGVkO1xuICAgICAgYXVkaW8uc2V0TXV0ZWQocmF3U2F2ZS5tdXRlZCk7XG4gICAgICB1aS5zZXRNdXRlZFZpc3VhbChyYXdTYXZlLm11dGVkKTtcbiAgICB9XG4gIH0pO1xuXG4gIHJlZ2lzdGVyQXV0b1NhdmUoKCkgPT4gc2F2ZURhdGEsIHsgaW50ZXJ2YWxNczogMTIwMDAsIGtleTogJ3NhdmVfc2xvdF8xJyB9KTtcblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBzdGF0ZTogbGF0ZXN0U3RhdGUsXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgY29uc3QgZHQgPSBzZWNvbmRzIC8gc3RlcHM7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgcGFya1NjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZ2FtZS5zY2VuZS5wYXVzZSgnUGFya1NjZW5lJyk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYW1lLnNjZW5lLnJlc3VtZSgnUGFya1NjZW5lJyk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBhdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgcGFya1NjZW5lLmxvYWRMZXZlbChzYXZlRGF0YS5jdXJyZW50TGV2ZWxJbmRleCwgJ3BsYXlpbmcnKTtcbiAgICB9LFxuICAgIGxvYWRMZXZlbChpbmRleDogbnVtYmVyKSB7XG4gICAgICBwYXJrU2NlbmUubG9hZExldmVsKGluZGV4LCAncGxheWluZycpO1xuICAgIH0sXG4gICAgc2V0UmVjdChjb2w6IG51bWJlciwgcm93OiBudW1iZXIsIHc6IG51bWJlciwgaDogbnVtYmVyKSB7XG4gICAgICBwYXJrU2NlbmUuc2V0UmVjdChjb2wsIHJvdywgdywgaCwgdHJ1ZSk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgUGFya0F1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3Rvcihpbml0aWFsTXV0ZWQgPSBmYWxzZSkge1xuICAgIHRoaXMuYXVkaW8gPSBjcmVhdGVBdWRpbyh7XG4gICAgICBiZ21Wb2x1bWU6IDAuMzQsXG4gICAgICBzZnhWb2x1bWU6IDAuNzIsXG4gICAgICBtdXRlZDogaW5pdGlhbE11dGVkLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdvcHRpbWFsX2VuY2xvc3VyZV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDM1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgcHJlbG9hZCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fcGFyay5tcDMnLFxuICAgICAgc25hcDogJ2Fzc2V0cy9hdWRpby9zZnhfc25hcC53YXYnLFxuICAgICAgYXJlYV9tYXRjaDogJ2Fzc2V0cy9hdWRpby9zZnhfYXJlYV9tYXRjaC53YXYnLFxuICAgICAgY2xlYXI6ICdhc3NldHMvYXVkaW8vc2Z4X2NsZWFyLndhdicsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgIGJsb2NrZWQ6ICdhc3NldHMvYXVkaW8vc2Z4X2Jsb2NrZWQud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheVNuYXAocGl0Y2hKaXR0ZXIgPSAwLjA4KTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdzbmFwJywgeyB2b2x1bWU6IDAuNiwgaml0dGVyOiBwaXRjaEppdHRlciwgbWluR2FwTXM6IDMwIH0pO1xuICB9XG5cbiAgcGxheUFyZWFNYXRjaCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2FyZWFfbWF0Y2gnLCB7IHZvbHVtZTogMC43NSwgbWluR2FwTXM6IDEyMCB9KTtcbiAgfVxuXG4gIHBsYXlDbGVhcigpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2NsZWFyJywgeyB2b2x1bWU6IDAuODUsIG1pbkdhcE1zOiAyNTAgfSk7XG4gIH1cblxuICBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdjbGljaycsIHsgdm9sdW1lOiAwLjU1LCBtaW5HYXBNczogNDAgfSk7XG4gIH1cblxuICBwbGF5QmxvY2tlZCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ2Jsb2NrZWQnLCB7IHZvbHVtZTogMC41NSwgbWluR2FwTXM6IDkwIH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLmF1ZGlvLnVubG9jaygpO1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFtdXRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgfVxuICAgIHJldHVybiBtdXRlZDtcbiAgfVxuXG4gIHNldE11dGVkKG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5zZXRNdXRlZChtdXRlZCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgQ29uc3RyYWludFN0YXR1cywgRW5jbG9zdXJlUmVjdCwgTGV2ZWxEZWYsIFRpbGVDb29yZCB9IGZyb20gJy4vdHlwZXMnO1xuXG5mdW5jdGlvbiByb3dUaWxlcyhyb3c6IG51bWJlciwgc3RhcnRDb2w6IG51bWJlciwgZW5kQ29sOiBudW1iZXIpOiBUaWxlQ29vcmRbXSB7XG4gIGNvbnN0IG91dDogVGlsZUNvb3JkW10gPSBbXTtcbiAgZm9yIChsZXQgYyA9IHN0YXJ0Q29sOyBjIDw9IGVuZENvbDsgYysrKSB7XG4gICAgb3V0LnB1c2goeyBjb2w6IGMsIHJvdyB9KTtcbiAgfVxuICByZXR1cm4gb3V0O1xufVxuXG5mdW5jdGlvbiByZWN0VGlsZXMoYzA6IG51bWJlciwgcjA6IG51bWJlciwgYzE6IG51bWJlciwgcjE6IG51bWJlcik6IFRpbGVDb29yZFtdIHtcbiAgY29uc3Qgb3V0OiBUaWxlQ29vcmRbXSA9IFtdO1xuICBmb3IgKGxldCByID0gcjA7IHIgPD0gcjE7IHIrKykge1xuICAgIGZvciAobGV0IGMgPSBjMDsgYyA8PSBjMTsgYysrKSB7XG4gICAgICBvdXQucHVzaCh7IGNvbDogYywgcm93OiByIH0pO1xuICAgIH1cbiAgfVxuICByZXR1cm4gb3V0O1xufVxuXG5leHBvcnQgY29uc3QgTEVWRUxTOiBMZXZlbERlZltdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgbmFtZTogJ0NhcHliYXJhIE1lYWRvdycsXG4gICAgc3VidGl0bGU6ICdTaG9ydGVzdCBGZW5jZSBCdWRnZXQnLFxuICAgIGFuaW1hbDogJ2NhcHliYXJhJyxcbiAgICBhbmltYWxDb3VudDogMixcbiAgICBncmlkQ29sczogOCxcbiAgICBncmlkUm93czogNyxcbiAgICB0YXJnZXRBcmVhOiAxMixcbiAgICBwZXJpbWV0ZXJHb2FsVHlwZTogJ21pbicsXG4gICAgcGVyaW1ldGVyVGFyZ2V0OiAxNCxcbiAgICBzdGFydFJlY3Q6IHsgY29sOiAxLCByb3c6IDIsIHc6IDYsIGg6IDIgfSxcbiAgICBib2FyZHdhbGs6IFtdLFxuICAgIHZpZXdpbmdEZWNrczogW10sXG4gICAgc2hhZGVUaWxlczogW10sXG4gICAgaGVhdHdhdmVUaWxlczogW10sXG4gICAgaGludDogJ1RyeSBtYWtpbmcgdGhlIHJlY3RhbmdsZSBjbG9zZXIgdG8gYSBzcXVhcmUhIFdoYXQgdHdvIG51bWJlcnMgbXVsdGlwbHkgdG8gMTIgd2l0aCB0aGUgc21hbGxlc3Qgc3VtPycsXG4gICAgbWF0aEluc2lnaHQ6ICdCb3RoIDYgXHUwMEQ3IDIgYW5kIDQgXHUwMEQ3IDMgZ2l2ZSAxMiBzcSB1bml0cyBvZiBncmFzcywgYnV0IDQgXHUwMEQ3IDMgaXMgbW9yZSBjb21wYWN0IGFuZCBjdXRzIHRoZSBmZW5jZSBmcm9tIDE2IGRvd24gdG8gMTQgdW5pdHMhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIG5hbWU6ICdSZWQgUGFuZGEgUmV0cmVhdCcsXG4gICAgc3VidGl0bGU6ICdQZXJmZWN0IFNxdWFyZSBTYXZpbmdzJyxcbiAgICBhbmltYWw6ICdyZWRfcGFuZGEnLFxuICAgIGFuaW1hbENvdW50OiAyLFxuICAgIGdyaWRDb2xzOiA5LFxuICAgIGdyaWRSb3dzOiA3LFxuICAgIHRhcmdldEFyZWE6IDE2LFxuICAgIHBlcmltZXRlckdvYWxUeXBlOiAnbWluJyxcbiAgICBwZXJpbWV0ZXJUYXJnZXQ6IDE2LFxuICAgIHN0YXJ0UmVjdDogeyBjb2w6IDAsIHJvdzogMiwgdzogOCwgaDogMiB9LFxuICAgIGJvYXJkd2FsazogW10sXG4gICAgdmlld2luZ0RlY2tzOiBbXSxcbiAgICBzaGFkZVRpbGVzOiBbXSxcbiAgICBoZWF0d2F2ZVRpbGVzOiBbXSxcbiAgICBoaW50OiAnQSBzcXVhcmUgYWx3YXlzIGdpdmVzIHRoZSBzaG9ydGVzdCBmZW5jZSBmb3IgaXRzIGFyZWEuIFdoaWNoIGVxdWFsIHNpZGVzIG11bHRpcGx5IHRvIDE2PycsXG4gICAgbWF0aEluc2lnaHQ6ICdBIDQgXHUwMEQ3IDQgc3F1YXJlIGhvbGRzIDE2IHNxIHVuaXRzIG9mIGdyYXNzIHVzaW5nIG9ubHkgMTYgdW5pdHMgb2YgZmVuY2UgXHUyMDE0IDQgdW5pdHMgc2hvcnRlciB0aGFuIDggXHUwMEQ3IDIhJyxcbiAgfSxcbiAge1xuICAgIGlkOiAzLFxuICAgIG5hbWU6ICdGbGFtaW5nbyBQcm9tZW5hZGUnLFxuICAgIHN1YnRpdGxlOiAnTG9uZ2VzdCBWaWV3aW5nIEZlbmNlJyxcbiAgICBhbmltYWw6ICdmbGFtaW5nbycsXG4gICAgYW5pbWFsQ291bnQ6IDMsXG4gICAgZ3JpZENvbHM6IDEwLFxuICAgIGdyaWRSb3dzOiA3LFxuICAgIHRhcmdldEFyZWE6IDEwLFxuICAgIHBlcmltZXRlckdvYWxUeXBlOiAnbWF4JyxcbiAgICBwZXJpbWV0ZXJUYXJnZXQ6IDIyLFxuICAgIHN0YXJ0UmVjdDogeyBjb2w6IDIsIHJvdzogMiwgdzogNSwgaDogMiB9LFxuICAgIGJvYXJkd2FsazogW10sXG4gICAgdmlld2luZ0RlY2tzOiBbXSxcbiAgICBzaGFkZVRpbGVzOiBbXSxcbiAgICBoZWF0d2F2ZVRpbGVzOiBbXSxcbiAgICBoaW50OiAnVmlzaXRvcnMgd2FudCB0aGUgTE9OR0VTVCBnbGFzcyB2aWV3aW5nIGZlbmNlISBTdHJldGNoIHRoZSAxMCBzcSB1bml0cyBpbnRvIGEgbG9uZywgc2tpbm55IHN0cmlwLicsXG4gICAgbWF0aEluc2lnaHQ6ICdTdHJldGNoaW5nIDEwIHNxIHVuaXRzIGludG8gYSAxMCBcdTAwRDcgMSBwcm9tZW5hZGUgaW5jcmVhc2VzIHRoZSB2aWV3aW5nIGZlbmNlIGZyb20gMTQgYWxsIHRoZSB3YXkgdG8gMjIgdW5pdHMhJyxcbiAgfSxcbiAge1xuICAgIGlkOiA0LFxuICAgIG5hbWU6ICdUb3J0b2lzZSBTYW5jdHVhcnknLFxuICAgIHN1YnRpdGxlOiAnMjQgU3EgVW5pdHMgT3B0aW1pemF0aW9uJyxcbiAgICBhbmltYWw6ICd0b3J0b2lzZScsXG4gICAgYW5pbWFsQ291bnQ6IDIsXG4gICAgZ3JpZENvbHM6IDksXG4gICAgZ3JpZFJvd3M6IDgsXG4gICAgdGFyZ2V0QXJlYTogMjQsXG4gICAgcGVyaW1ldGVyR29hbFR5cGU6ICdtaW4nLFxuICAgIHBlcmltZXRlclRhcmdldDogMjAsXG4gICAgc3RhcnRSZWN0OiB7IGNvbDogMCwgcm93OiAyLCB3OiA4LCBoOiAzIH0sXG4gICAgYm9hcmR3YWxrOiBbXSxcbiAgICB2aWV3aW5nRGVja3M6IFtdLFxuICAgIHNoYWRlVGlsZXM6IFtdLFxuICAgIGhlYXR3YXZlVGlsZXM6IFtdLFxuICAgIGhpbnQ6ICdGYWN0b3JzIG9mIDI0IGFyZSAzIFx1MDBENyA4IChmZW5jZSAyMikgYW5kIDQgXHUwMEQ3IDYgKGZlbmNlIDIwKS4gUmVzaGFwZSBpdCB0byB0aGUgY2xvc2VyIHBhaXIhJyxcbiAgICBtYXRoSW5zaWdodDogJ0EgNiBcdTAwRDcgNCBzYW5jdHVhcnkgZ2l2ZXMgdGhlIHNhbWUgMjQgc3EgdW5pdHMgb2YgZ3Jhc3MgYXMgOCBcdTAwRDcgMywgd2hpbGUgc2F2aW5nIDIgZnVsbCB1bml0cyBvZiBwZXJpbWV0ZXIgZmVuY2UhJyxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIG5hbWU6ICdCb2FyZHdhbGsgVmlzdGEnLFxuICAgIHN1YnRpdGxlOiAnVG91Y2ggdGhlIFZpZXdpbmcgRGVjaycsXG4gICAgYW5pbWFsOiAnbWVlcmthdCcsXG4gICAgYW5pbWFsQ291bnQ6IDMsXG4gICAgZ3JpZENvbHM6IDksXG4gICAgZ3JpZFJvd3M6IDgsXG4gICAgdGFyZ2V0QXJlYTogMTgsXG4gICAgcGVyaW1ldGVyR29hbFR5cGU6ICdtaW4nLFxuICAgIHBlcmltZXRlclRhcmdldDogMTgsXG4gICAgc3RhcnRSZWN0OiB7IGNvbDogMCwgcm93OiAzLCB3OiA5LCBoOiAyIH0sXG4gICAgYm9hcmR3YWxrOiByb3dUaWxlcygwLCAwLCA4KSxcbiAgICB2aWV3aW5nRGVja3M6IFt7IGNvbDogNCwgcm93OiAwIH1dLFxuICAgIHNoYWRlVGlsZXM6IFtdLFxuICAgIGhlYXR3YXZlVGlsZXM6IFtdLFxuICAgIGhpbnQ6ICdSZXNoYXBlIDE4IHNxIHVuaXRzIGludG8gNiBcdTAwRDcgMyAob3IgMyBcdTAwRDcgNikgZm9yIGZlbmNlIDE4LCBhbmQgc2xpZGUgaXQgdXAgYWdhaW5zdCB0aGUgVmlld2luZyBEZWNrIHdpdGhvdXQgb3ZlcmxhcHBpbmcgdGhlIGJvYXJkd2FsayEnLFxuICAgIG1hdGhJbnNpZ2h0OiAnNiBcdTAwRDcgMyBnaXZlcyAxOCBzcSB1bml0cyB3aXRoIHRoZSBzaG9ydGVzdCBmZW5jZSAoMTgpIHdoaWxlIHBsYWNpbmcgdGhlIGdsYXNzIHdhbGwgcmlnaHQgYmVzaWRlIHRoZSB2aXNpdG9yIHZpZXdpbmcgZGVjay4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDYsXG4gICAgbmFtZTogJ1R3aW4gRGVjayBCb2FyZHdhbGsnLFxuICAgIHN1YnRpdGxlOiAnQ29ubmVjdCBCb3RoIFZpc3RhcycsXG4gICAgYW5pbWFsOiAnZmxhbWluZ28nLFxuICAgIGFuaW1hbENvdW50OiAzLFxuICAgIGdyaWRDb2xzOiAxMCxcbiAgICBncmlkUm93czogOCxcbiAgICB0YXJnZXRBcmVhOiAxMixcbiAgICBwZXJpbWV0ZXJHb2FsVHlwZTogJ21heCcsXG4gICAgcGVyaW1ldGVyVGFyZ2V0OiAxNixcbiAgICBzdGFydFJlY3Q6IHsgY29sOiAzLCByb3c6IDMsIHc6IDQsIGg6IDMgfSxcbiAgICBib2FyZHdhbGs6IFsuLi5yb3dUaWxlcygwLCAwLCA5KSwgLi4ucmVjdFRpbGVzKDAsIDUsIDEsIDcpXSxcbiAgICB2aWV3aW5nRGVja3M6IFtcbiAgICAgIHsgY29sOiA0LCByb3c6IDAgfSxcbiAgICAgIHsgY29sOiA4LCByb3c6IDAgfSxcbiAgICBdLFxuICAgIHNoYWRlVGlsZXM6IFtdLFxuICAgIGhlYXR3YXZlVGlsZXM6IFtdLFxuICAgIGhpbnQ6ICdUbyByZWFjaCBCT1RIIHZpZXdpbmcgZGVja3Mgd2l0aCAxMiBzcSB1bml0cywgc3RyZXRjaCBpbnRvIGEgNiBcdTAwRDcgMiBzdHJpcCBhbG9uZyByb3cgMSAocGVyaW1ldGVyIDE2KSEnLFxuICAgIG1hdGhJbnNpZ2h0OiAnQ2hhbmdpbmcgNCBcdTAwRDcgMyBpbnRvIDYgXHUwMEQ3IDIga2VlcHMgdGhlIGFyZWEgYXQgMTIgc3EgdW5pdHMsIGJvb3N0cyB0aGUgdmlld2luZyBmZW5jZSB0byAxNiwgYW5kIGNvbm5lY3RzIGJvdGggdmlzaXRvciBkZWNrcyEnLFxuICB9LFxuICB7XG4gICAgaWQ6IDcsXG4gICAgbmFtZTogJ0hlYXR3YXZlIENhbm9weScsXG4gICAgc3VidGl0bGU6ICdJbmNsdWRlIENvb2wgU2hhZGUnLFxuICAgIGFuaW1hbDogJ2NhcHliYXJhJyxcbiAgICBhbmltYWxDb3VudDogMixcbiAgICBncmlkQ29sczogOSxcbiAgICBncmlkUm93czogOCxcbiAgICB0YXJnZXRBcmVhOiAyMCxcbiAgICBwZXJpbWV0ZXJHb2FsVHlwZTogJ21pbicsXG4gICAgcGVyaW1ldGVyVGFyZ2V0OiAxOCxcbiAgICBzdGFydFJlY3Q6IHsgY29sOiAwLCByb3c6IDQsIHc6IDUsIGg6IDQgfSxcbiAgICBib2FyZHdhbGs6IFtdLFxuICAgIHZpZXdpbmdEZWNrczogW10sXG4gICAgc2hhZGVUaWxlczogW3sgY29sOiAxLCByb3c6IDEgfV0sXG4gICAgaGVhdHdhdmVUaWxlczogcmVjdFRpbGVzKDUsIDAsIDgsIDIpLFxuICAgIGhpbnQ6ICdLZWVwIDQgXHUwMEQ3IDUgb3IgNSBcdTAwRDcgNCAoYXJlYSAyMCwgZmVuY2UgMTgpLCBjb3ZlciB0aGUgY29vbCBTaGFkZSBUcmVlIHRpbGUsIGFuZCBzdGF5IGNsZWFyIG9mIHRoZSBzY29yY2hpbmcgc3VuIHRpbGVzIScsXG4gICAgbWF0aEluc2lnaHQ6ICdBIGNvbXBhY3QgNCBcdTAwRDcgNSBvciA1IFx1MDBENyA0IGxheW91dCBoaXRzIDIwIHNxIHVuaXRzIHdpdGggb25seSAxOCBmZW5jZSB1bml0cyB3aGlsZSBzaGVsdGVyaW5nIHRoZSBjYXB5YmFyYXMgdW5kZXIgdGhlIHNoYWRlIGNhbm9weS4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDgsXG4gICAgbmFtZTogJ0dyYW5kIE9hc2lzIE1hc3RlcnBsYW4nLFxuICAgIHN1YnRpdGxlOiAnRGVjayArIFNoYWRlICsgQnVkZ2V0JyxcbiAgICBhbmltYWw6ICdyZWRfcGFuZGEnLFxuICAgIGFuaW1hbENvdW50OiAzLFxuICAgIGdyaWRDb2xzOiAxMCxcbiAgICBncmlkUm93czogOCxcbiAgICB0YXJnZXRBcmVhOiAyNCxcbiAgICBwZXJpbWV0ZXJHb2FsVHlwZTogJ21pbicsXG4gICAgcGVyaW1ldGVyVGFyZ2V0OiAyMCxcbiAgICBzdGFydFJlY3Q6IHsgY29sOiAwLCByb3c6IDMsIHc6IDYsIGg6IDQgfSxcbiAgICBib2FyZHdhbGs6IHJvd1RpbGVzKDAsIDAsIDkpLFxuICAgIHZpZXdpbmdEZWNrczogW3sgY29sOiA2LCByb3c6IDAgfV0sXG4gICAgc2hhZGVUaWxlczogW3sgY29sOiAzLCByb3c6IDQgfV0sXG4gICAgaGVhdHdhdmVUaWxlczogcmVjdFRpbGVzKDgsIDEsIDksIDQpLFxuICAgIGhpbnQ6ICdCdWlsZCBhIDYgXHUwMEQ3IDQgb3IgNCBcdTAwRDcgNiBoYWJpdGF0IChhcmVhIDI0LCBmZW5jZSAyMCkgdGhhdCBpbmNsdWRlcyB0aGUgU2hhZGUgVHJlZSBhdCAoMyw0KSwgdG91Y2hlcyB0aGUgVmlld2luZyBEZWNrLCBhbmQgYXZvaWRzIHRoZSBoZWF0d2F2ZSEnLFxuICAgIG1hdGhJbnNpZ2h0OiAnTWFzdGVyZnVsIHBsYW5uaW5nISBBIDYgXHUwMEQ3IDQgb3IgNCBcdTAwRDcgNiBzYW5jdHVhcnkgbWluaW1pemVzIGZlbmNlIHRvIDIwIHVuaXRzIGZvciAyNCBzcSB1bml0cyB3aGlsZSBiYWxhbmNpbmcgc2hhZGUsIGhlYXQgYXZvaWRhbmNlLCBhbmQgdmlzaXRvciB2aWV3cy4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGZ1bmN0aW9uIHJlY3RDb250YWluc1RpbGUocmVjdDogRW5jbG9zdXJlUmVjdCwgdGlsZTogVGlsZUNvb3JkKTogYm9vbGVhbiB7XG4gIHJldHVybiAoXG4gICAgdGlsZS5jb2wgPj0gcmVjdC5jb2wgJiZcbiAgICB0aWxlLmNvbCA8IHJlY3QuY29sICsgcmVjdC53ICYmXG4gICAgdGlsZS5yb3cgPj0gcmVjdC5yb3cgJiZcbiAgICB0aWxlLnJvdyA8IHJlY3Qucm93ICsgcmVjdC5oXG4gICk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiByZWN0VG91Y2hlc1RpbGVPcnRob2dvbmFsbHkocmVjdDogRW5jbG9zdXJlUmVjdCwgdGlsZTogVGlsZUNvb3JkKTogYm9vbGVhbiB7XG4gIC8vIENoZWNrIGlmIGFueSBvZiB0aGUgNCBvcnRob2dvbmFsIG5laWdoYm9ycyBvZiBgdGlsZWAgaXMgaW5zaWRlIGByZWN0YFxuICBjb25zdCBuZWlnaGJvcnM6IFRpbGVDb29yZFtdID0gW1xuICAgIHsgY29sOiB0aWxlLmNvbCArIDEsIHJvdzogdGlsZS5yb3cgfSxcbiAgICB7IGNvbDogdGlsZS5jb2wgLSAxLCByb3c6IHRpbGUucm93IH0sXG4gICAgeyBjb2w6IHRpbGUuY29sLCByb3c6IHRpbGUucm93ICsgMSB9LFxuICAgIHsgY29sOiB0aWxlLmNvbCwgcm93OiB0aWxlLnJvdyAtIDEgfSxcbiAgXTtcbiAgcmV0dXJuIG5laWdoYm9ycy5zb21lKChuKSA9PiByZWN0Q29udGFpbnNUaWxlKHJlY3QsIG4pKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGV2YWx1YXRlRW5jbG9zdXJlKGxldmVsOiBMZXZlbERlZiwgcmVjdDogRW5jbG9zdXJlUmVjdCk6IENvbnN0cmFpbnRTdGF0dXMge1xuICBjb25zdCBhcmVhID0gcmVjdC53ICogcmVjdC5oO1xuICBjb25zdCBwZXJpbWV0ZXIgPSAyICogKHJlY3QudyArIHJlY3QuaCk7XG4gIGNvbnN0IGFyZWFNYXRjaCA9IGFyZWEgPT09IGxldmVsLnRhcmdldEFyZWE7XG4gIGNvbnN0IHBlcmltZXRlck1hdGNoID1cbiAgICBsZXZlbC5wZXJpbWV0ZXJHb2FsVHlwZSA9PT0gJ21pbidcbiAgICAgID8gcGVyaW1ldGVyIDw9IGxldmVsLnBlcmltZXRlclRhcmdldFxuICAgICAgOiBwZXJpbWV0ZXIgPj0gbGV2ZWwucGVyaW1ldGVyVGFyZ2V0O1xuXG4gIGNvbnN0IGJvYXJkd2Fsa0NsZWFyID0gbGV2ZWwuYm9hcmR3YWxrLmV2ZXJ5KCh0KSA9PiAhcmVjdENvbnRhaW5zVGlsZShyZWN0LCB0KSk7XG5cbiAgY29uc3QgdG90YWxEZWNrQ291bnQgPSBsZXZlbC52aWV3aW5nRGVja3MubGVuZ3RoO1xuICBjb25zdCB0b3VjaGVkRGVja0NvdW50ID0gbGV2ZWwudmlld2luZ0RlY2tzLmZpbHRlcigoZCkgPT5cbiAgICByZWN0VG91Y2hlc1RpbGVPcnRob2dvbmFsbHkocmVjdCwgZClcbiAgKS5sZW5ndGg7XG4gIGNvbnN0IHZpZXdpbmdEZWNrc1RvdWNoZWQgPSB0b3VjaGVkRGVja0NvdW50ID09PSB0b3RhbERlY2tDb3VudDtcblxuICBjb25zdCB0b3RhbFNoYWRlQ291bnQgPSBsZXZlbC5zaGFkZVRpbGVzLmxlbmd0aDtcbiAgY29uc3QgaW5jbHVkZWRTaGFkZUNvdW50ID0gbGV2ZWwuc2hhZGVUaWxlcy5maWx0ZXIoKHMpID0+XG4gICAgcmVjdENvbnRhaW5zVGlsZShyZWN0LCBzKVxuICApLmxlbmd0aDtcbiAgY29uc3Qgc2hhZGVJbmNsdWRlZCA9IGluY2x1ZGVkU2hhZGVDb3VudCA9PT0gdG90YWxTaGFkZUNvdW50O1xuXG4gIGNvbnN0IGhlYXR3YXZlQ2xlYXIgPSBsZXZlbC5oZWF0d2F2ZVRpbGVzLmV2ZXJ5KChoKSA9PiAhcmVjdENvbnRhaW5zVGlsZShyZWN0LCBoKSk7XG5cbiAgY29uc3QgYWxsVmFsaWQgPVxuICAgIGFyZWFNYXRjaCAmJlxuICAgIHBlcmltZXRlck1hdGNoICYmXG4gICAgYm9hcmR3YWxrQ2xlYXIgJiZcbiAgICB2aWV3aW5nRGVja3NUb3VjaGVkICYmXG4gICAgc2hhZGVJbmNsdWRlZCAmJlxuICAgIGhlYXR3YXZlQ2xlYXI7XG5cbiAgcmV0dXJuIHtcbiAgICBhcmVhLFxuICAgIHBlcmltZXRlcixcbiAgICBhcmVhTWF0Y2gsXG4gICAgcGVyaW1ldGVyTWF0Y2gsXG4gICAgYm9hcmR3YWxrQ2xlYXIsXG4gICAgdmlld2luZ0RlY2tzVG91Y2hlZCxcbiAgICB0b3VjaGVkRGVja0NvdW50LFxuICAgIHRvdGFsRGVja0NvdW50LFxuICAgIHNoYWRlSW5jbHVkZWQsXG4gICAgaW5jbHVkZWRTaGFkZUNvdW50LFxuICAgIHRvdGFsU2hhZGVDb3VudCxcbiAgICBoZWF0d2F2ZUNsZWFyLFxuICAgIGFsbFZhbGlkLFxuICB9O1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IGNvbXB1dGVJc29MYXlvdXQsIGdyaWRUb1NjcmVlbiwgc2NyZWVuVG9HcmlkLCB0eXBlIElzb0xheW91dCB9IGZyb20gJy4uL2lzbyc7XG5pbXBvcnQgeyBldmFsdWF0ZUVuY2xvc3VyZSwgTEVWRUxTLCByZWN0Q29udGFpbnNUaWxlLCByZWN0VG91Y2hlc1RpbGVPcnRob2dvbmFsbHkgfSBmcm9tICcuLi9sZXZlbHMnO1xuaW1wb3J0IHR5cGUgeyBQYXJrQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgdHlwZSB7XG4gIENvbnN0cmFpbnRTdGF0dXMsXG4gIEVuY2xvc3VyZVJlY3QsXG4gIExldmVsRGVmLFxuICBTY3JlZW5Nb2RlLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbnR5cGUgRHJhZ0tpbmQgPVxuICB8ICdtb3ZlJ1xuICB8ICduJ1xuICB8ICdzJ1xuICB8ICd3J1xuICB8ICdlJ1xuICB8ICdudydcbiAgfCAnbmUnXG4gIHwgJ3N3J1xuICB8ICdzZSc7XG5cbmludGVyZmFjZSBEcmFnU2Vzc2lvbiB7XG4gIGtpbmQ6IERyYWdLaW5kO1xuICBwb2ludGVySWQ6IG51bWJlcjtcbiAgc3RhcnRHcmlkQ29sOiBudW1iZXI7XG4gIHN0YXJ0R3JpZFJvdzogbnVtYmVyO1xuICBvcmlnUmVjdDogRW5jbG9zdXJlUmVjdDtcbn1cblxuaW50ZXJmYWNlIEFuaW1hbEFjdG9yIHtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHNoYWRvdzogUGhhc2VyLkdhbWVPYmplY3RzLkVsbGlwc2U7XG4gIC8qKiBOb3JtYWxpemVkIHBvc2l0aW9uIFswLjE4Li4wLjgyXSBpbnNpZGUgdGhlIGN1cnJlbnQgZW5jbG9zdXJlIHJlY3QgKi9cbiAgdTogbnVtYmVyO1xuICB2OiBudW1iZXI7XG4gIHRhcmdldFU6IG51bWJlcjtcbiAgdGFyZ2V0VjogbnVtYmVyO1xuICBob3BQaGFzZTogbnVtYmVyO1xuICBob3BTcGVlZDogbnVtYmVyO1xuICB3YW5kZXJUaW1lcjogbnVtYmVyO1xuICBmYWNpbmdSaWdodDogYm9vbGVhbjtcbn1cblxuaW50ZXJmYWNlIENvbmZldHRpUGllY2Uge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcm90OiBudW1iZXI7XG4gIHZyb3Q6IG51bWJlcjtcbiAgc2l6ZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbn1cblxuZXhwb3J0IGludGVyZmFjZSBQYXJrU2NlbmVDYWxsYmFja3Mge1xuICBvblN0YXRlQ2hhbmdlOiAoXG4gICAgbGV2ZWw6IExldmVsRGVmLFxuICAgIGxldmVsSW5kZXg6IG51bWJlcixcbiAgICByZWN0OiBFbmNsb3N1cmVSZWN0LFxuICAgIHN0YXR1czogQ29uc3RyYWludFN0YXR1cyxcbiAgICBzY3JlZW46IFNjcmVlbk1vZGVcbiAgKSA9PiB2b2lkO1xuICBvbkxldmVsQ2xlYXJlZDogKFxuICAgIGxldmVsOiBMZXZlbERlZixcbiAgICBsZXZlbEluZGV4OiBudW1iZXIsXG4gICAgcmVjdDogRW5jbG9zdXJlUmVjdCxcbiAgICBzdGF0dXM6IENvbnN0cmFpbnRTdGF0dXNcbiAgKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgUGFya1NjZW5lIGV4dGVuZHMgUGhhc2VyLlNjZW5lIHtcbiAgcHJpdmF0ZSBhdWRpbyE6IFBhcmtBdWRpbztcbiAgcHJpdmF0ZSBjYWxsYmFja3MhOiBQYXJrU2NlbmVDYWxsYmFja3M7XG5cbiAgcHJpdmF0ZSBsZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBsZXZlbDogTGV2ZWxEZWYgPSBMRVZFTFNbMF07XG4gIHByaXZhdGUgcmVjdDogRW5jbG9zdXJlUmVjdCA9IHsgLi4uTEVWRUxTWzBdLnN0YXJ0UmVjdCB9O1xuICBwcml2YXRlIHN0YXR1czogQ29uc3RyYWludFN0YXR1cyA9IGV2YWx1YXRlRW5jbG9zdXJlKExFVkVMU1swXSwgTEVWRUxTWzBdLnN0YXJ0UmVjdCk7XG4gIHByaXZhdGUgc2NyZWVuTW9kZTogU2NyZWVuTW9kZSA9ICd0aXRsZSc7XG4gIHByaXZhdGUgY2xlYXJlZFRoaXNBdHRlbXB0ID0gZmFsc2U7XG4gIHByaXZhdGUgY2xlYXJUaW1lciA9IDA7XG4gIHByaXZhdGUgcHJldkFyZWFNYXRjaCA9IGZhbHNlO1xuXG4gIHByaXZhdGUgbGF5b3V0OiBJc29MYXlvdXQgPSBjb21wdXRlSXNvTGF5b3V0KDEyODAsIDcyMCwgOCwgNyk7XG4gIHByaXZhdGUgZWxhcHNlZCA9IDA7XG5cbiAgLy8gR3JhcGhpY3MgbGF5ZXJzIChkZXB0aC1vcmRlcmVkKVxuICBwcml2YXRlIGJnR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZsb29yR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJhY2tGZW5jZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmcm9udEZlbmNlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGhhbmRsZUdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBTcHJpdGUgcG9vbHNcbiAgcHJpdmF0ZSBhbmltYWxzOiBBbmltYWxBY3RvcltdID0gW107XG4gIHByaXZhdGUgcHJvcFNwcml0ZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG5cbiAgLy8gRGltZW5zaW9uIHBpbGwgbGFiZWxzIG9uIGNhbnZhc1xuICBwcml2YXRlIHdpZHRoTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBoZWlnaHRMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIGJhZGdlTGFiZWwhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICAvLyBJbnRlcmFjdGlvbiBzdGF0ZVxuICBwcml2YXRlIGRyYWc6IERyYWdTZXNzaW9uIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgaG92ZXJlZEhhbmRsZTogRHJhZ0tpbmQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBjb25mZXR0aTogQ29uZmV0dGlQaWVjZVtdID0gW107XG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86ICgpID0+IHZvaWQ7XG4gIHByaXZhdGUga2V5Q29vbGRvd24gPSAwO1xuICBwcml2YXRlIHBhZENvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBrZXlzPzoge1xuICAgIHVwOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGRvd246IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgbGVmdDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICByaWdodDogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICB3OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGE6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgczogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBkOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHNoaWZ0OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIHI6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdQYXJrU2NlbmUnIH0pO1xuICB9XG5cbiAgcHVibGljIGNvbmZpZ3VyZShhdWRpbzogUGFya0F1ZGlvLCBjYWxsYmFja3M6IFBhcmtTY2VuZUNhbGxiYWNrcyk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYXB5YmFyYScsICdhc3NldHMvc3ByaXRlcy9jYXB5YmFyYS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JlZF9wYW5kYScsICdhc3NldHMvc3ByaXRlcy9yZWRfcGFuZGEucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0b3J0b2lzZScsICdhc3NldHMvc3ByaXRlcy90b3J0b2lzZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2ZsYW1pbmdvJywgJ2Fzc2V0cy9zcHJpdGVzL2ZsYW1pbmdvLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnbWVlcmthdCcsICdhc3NldHMvc3ByaXRlcy9tZWVya2F0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2hhZGVfdHJlZScsICdhc3NldHMvc3ByaXRlcy9zaGFkZV90cmVlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndmlld2luZ19kZWNrJywgJ2Fzc2V0cy9zcHJpdGVzL3ZpZXdpbmdfZGVjay5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmRyYWcgPSBudWxsO1xuICAgIHRoaXMuaG92ZXJlZEhhbmRsZSA9IG51bGw7XG4gICAgdGhpcy5jb25mZXR0aSA9IFtdO1xuICAgIHRoaXMuY2xlYXJlZFRoaXNBdHRlbXB0ID0gZmFsc2U7XG4gICAgdGhpcy5jbGVhclRpbWVyID0gMDtcblxuICAgIC8vIERlcHRoLW9yZGVyZWQgR3JhcGhpY3MgbGF5ZXJzXG4gICAgdGhpcy5iZ0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5mbG9vckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTApO1xuICAgIHRoaXMuYmFja0ZlbmNlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgyMCk7XG4gICAgLy8gUHJvcHMgJiBhbmltYWxzIGxpdmUgaW4gZGVwdGggMjUuLjY1IHNvcnRlZCBieSBpc29tZXRyaWMgKGNvbCArIHJvdylcbiAgICB0aGlzLmZyb250RmVuY2VHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDcwKTtcbiAgICB0aGlzLmhhbmRsZUdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoODApO1xuICAgIHRoaXMuZnhHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDk1KTtcblxuICAgIGNvbnN0IHBpbGxTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgVmFyZWxhUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMWY0ZTVmJyxcbiAgICAgIHBhZGRpbmc6IHsgeDogOSwgeTogNCB9LFxuICAgICAgc3Ryb2tlOiAnIzEwMmIzNScsXG4gICAgICBzdHJva2VUaGlja25lc3M6IDIsXG4gICAgfTtcblxuICAgIHRoaXMud2lkdGhMYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1cgPSA2JywgcGlsbFN0eWxlKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCg4NSk7XG4gICAgdGhpcy5oZWlnaHRMYWJlbCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0ggPSAyJywgcGlsbFN0eWxlKS5zZXRPcmlnaW4oMC41KS5zZXREZXB0aCg4NSk7XG4gICAgdGhpcy5iYWRnZUxhYmVsID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdQRVJGRUNUIScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMThweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZmZmZicsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMyNmE2NWInLFxuICAgICAgICBwYWRkaW5nOiB7IHg6IDEyLCB5OiA1IH0sXG4gICAgICAgIHN0cm9rZTogJyMxMjRlMmInLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpXG4gICAgICAuc2V0RGVwdGgoOTApXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBJbnB1dCBsaXN0ZW5lcnNcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIHRoaXMub25Qb2ludGVyRG93biwgdGhpcyk7XG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCB0aGlzLm9uUG9pbnRlck1vdmUsIHRoaXMpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIHRoaXMub25Qb2ludGVyVXAsIHRoaXMpO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cG91dHNpZGUnLCB0aGlzLm9uUG9pbnRlclVwLCB0aGlzKTtcblxuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmtleXMgPSB7XG4gICAgICAgIHVwOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVVApLFxuICAgICAgICBkb3duOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRE9XTiksXG4gICAgICAgIGxlZnQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5MRUZUKSxcbiAgICAgICAgcmlnaHQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5SSUdIVCksXG4gICAgICAgIHc6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XKSxcbiAgICAgICAgYTogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkEpLFxuICAgICAgICBzOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyksXG4gICAgICAgIGQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKSxcbiAgICAgICAgc2hpZnQ6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TSElGVCksXG4gICAgICAgIHI6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5SKSxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKCkgPT4ge1xuICAgICAgdGhpcy5yZWNvbXB1dGVMYXlvdXQoKTtcbiAgICAgIHRoaXMuZHJhd1N0YXRpY0JhY2tncm91bmQoKTtcbiAgICAgIHRoaXMuc3luY1Byb3BTcHJpdGVzKCk7XG4gICAgICB0aGlzLnJlbmRlclBhcmsoKTtcbiAgICB9O1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4LCB0aGlzLnNjcmVlbk1vZGUpO1xuICB9XG5cbiAgcHVibGljIHNldFNjcmVlbk1vZGUobW9kZTogU2NyZWVuTW9kZSk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuTW9kZSA9IG1vZGU7XG4gICAgaWYgKG1vZGUgIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5kcmFnID0gbnVsbDtcbiAgICAgIHRoaXMuaG92ZXJlZEhhbmRsZSA9IG51bGw7XG4gICAgfVxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgdGhpcy5yZW5kZXJQYXJrKCk7XG4gIH1cblxuICBwdWJsaWMgZ2V0U2NyZWVuTW9kZSgpOiBTY3JlZW5Nb2RlIHtcbiAgICByZXR1cm4gdGhpcy5zY3JlZW5Nb2RlO1xuICB9XG5cbiAgcHVibGljIGdldExldmVsSW5kZXgoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5sZXZlbEluZGV4O1xuICB9XG5cbiAgcHVibGljIGdldExldmVsKCk6IExldmVsRGVmIHtcbiAgICByZXR1cm4gdGhpcy5sZXZlbDtcbiAgfVxuXG4gIHB1YmxpYyBnZXRSZWN0KCk6IEVuY2xvc3VyZVJlY3Qge1xuICAgIHJldHVybiB7IC4uLnRoaXMucmVjdCB9O1xuICB9XG5cbiAgcHVibGljIGdldFN0YXR1cygpOiBDb25zdHJhaW50U3RhdHVzIHtcbiAgICByZXR1cm4geyAuLi50aGlzLnN0YXR1cyB9O1xuICB9XG5cbiAgcHVibGljIGxvYWRMZXZlbChpbmRleDogbnVtYmVyLCBtb2RlOiBTY3JlZW5Nb2RlID0gJ3BsYXlpbmcnKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZCA9IE1hdGgubWF4KDAsIE1hdGgubWluKExFVkVMUy5sZW5ndGggLSAxLCBpbmRleCkpO1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IGNsYW1wZWQ7XG4gICAgdGhpcy5sZXZlbCA9IExFVkVMU1tjbGFtcGVkXTtcbiAgICB0aGlzLnJlY3QgPSB7IC4uLnRoaXMubGV2ZWwuc3RhcnRSZWN0IH07XG4gICAgdGhpcy5zdGF0dXMgPSBldmFsdWF0ZUVuY2xvc3VyZSh0aGlzLmxldmVsLCB0aGlzLnJlY3QpO1xuICAgIHRoaXMucHJldkFyZWFNYXRjaCA9IHRoaXMuc3RhdHVzLmFyZWFNYXRjaDtcbiAgICB0aGlzLnNjcmVlbk1vZGUgPSBtb2RlO1xuICAgIHRoaXMuY2xlYXJlZFRoaXNBdHRlbXB0ID0gZmFsc2U7XG4gICAgdGhpcy5jbGVhclRpbWVyID0gMDtcbiAgICB0aGlzLmRyYWcgPSBudWxsO1xuICAgIHRoaXMuaG92ZXJlZEhhbmRsZSA9IG51bGw7XG4gICAgdGhpcy5jb25mZXR0aSA9IFtdO1xuXG4gICAgdGhpcy5yZWNvbXB1dGVMYXlvdXQoKTtcbiAgICB0aGlzLmRyYXdTdGF0aWNCYWNrZ3JvdW5kKCk7XG4gICAgdGhpcy5yZWJ1aWxkU3ByaXRlcygpO1xuICAgIHRoaXMucmVuZGVyUGFyaygpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgcmVzZXRMZXZlbCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLmxvYWRMZXZlbCh0aGlzLmxldmVsSW5kZXgsICdwbGF5aW5nJyk7XG4gIH1cblxuICBwdWJsaWMgc2V0UmVjdChjb2w6IG51bWJlciwgcm93OiBudW1iZXIsIHc6IG51bWJlciwgaDogbnVtYmVyLCB0cmlnZ2VyQ2xlYXIgPSB0cnVlKTogdm9pZCB7XG4gICAgY29uc3QgbncgPSBNYXRoLm1heCgxLCBNYXRoLm1pbih0aGlzLmxldmVsLmdyaWRDb2xzLCBNYXRoLnJvdW5kKHcpKSk7XG4gICAgY29uc3QgbmggPSBNYXRoLm1heCgxLCBNYXRoLm1pbih0aGlzLmxldmVsLmdyaWRSb3dzLCBNYXRoLnJvdW5kKGgpKSk7XG4gICAgY29uc3QgbmMgPSBNYXRoLm1heCgwLCBNYXRoLm1pbih0aGlzLmxldmVsLmdyaWRDb2xzIC0gbncsIE1hdGgucm91bmQoY29sKSkpO1xuICAgIGNvbnN0IG5yID0gTWF0aC5tYXgoMCwgTWF0aC5taW4odGhpcy5sZXZlbC5ncmlkUm93cyAtIG5oLCBNYXRoLnJvdW5kKHJvdykpKTtcblxuICAgIGNvbnN0IGNoYW5nZWQgPVxuICAgICAgbmMgIT09IHRoaXMucmVjdC5jb2wgfHwgbnIgIT09IHRoaXMucmVjdC5yb3cgfHwgbncgIT09IHRoaXMucmVjdC53IHx8IG5oICE9PSB0aGlzLnJlY3QuaDtcbiAgICB0aGlzLnJlY3QgPSB7IGNvbDogbmMsIHJvdzogbnIsIHc6IG53LCBoOiBuaCB9O1xuICAgIHRoaXMuc3RhdHVzID0gZXZhbHVhdGVFbmNsb3N1cmUodGhpcy5sZXZlbCwgdGhpcy5yZWN0KTtcblxuICAgIGlmIChjaGFuZ2VkKSB7XG4gICAgICBpZiAodGhpcy5zdGF0dXMuYXJlYU1hdGNoICYmICF0aGlzLnByZXZBcmVhTWF0Y2gpIHtcbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheUFyZWFNYXRjaCgpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5hdWRpbz8ucGxheVNuYXAoKTtcbiAgICAgIH1cbiAgICAgIHRoaXMucHJldkFyZWFNYXRjaCA9IHRoaXMuc3RhdHVzLmFyZWFNYXRjaDtcbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlclBhcmsoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuXG4gICAgaWYgKHRyaWdnZXJDbGVhciAmJiB0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJyAmJiB0aGlzLnN0YXR1cy5hbGxWYWxpZCAmJiAhdGhpcy5jbGVhcmVkVGhpc0F0dGVtcHQpIHtcbiAgICAgIHRoaXMudHJpZ2dlclZpY3RvcnlDZWxlYnJhdGlvbigpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgaWYgKHRoaXMua2V5Q29vbGRvd24gPiAwKSB0aGlzLmtleUNvb2xkb3duIC09IGR0O1xuICAgIGlmICh0aGlzLnBhZENvb2xkb3duID4gMCkgdGhpcy5wYWRDb29sZG93biAtPSBkdDtcblxuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgPT09ICdwbGF5aW5nJyAmJiAhdGhpcy5jbGVhcmVkVGhpc0F0dGVtcHQpIHtcbiAgICAgIHRoaXMucG9sbEtleWJvYXJkQW5kR2FtZXBhZCgpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBhbmltYWxzIGdlbnRseSB3YW5kZXJpbmcvaG9wcGluZyBpbnNpZGUgdGhlIGVuY2xvc3VyZVxuICAgIHRoaXMudXBkYXRlQW5pbWFscyhkdCk7XG5cbiAgICAvLyBVcGRhdGUgY29uZmV0dGlcbiAgICBpZiAodGhpcy5jb25mZXR0aS5sZW5ndGggPiAwKSB7XG4gICAgICB0aGlzLnVwZGF0ZUNvbmZldHRpKGR0KTtcbiAgICB9XG5cbiAgICAvLyBUcmlnZ2VyIGNsZWFyIG1vZGFsIGFmdGVyIGJyaWVmIGNlbGVicmF0aW9uXG4gICAgaWYgKHRoaXMuY2xlYXJlZFRoaXNBdHRlbXB0ICYmIHRoaXMuY2xlYXJUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuY2xlYXJUaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLmNsZWFyVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLmNsZWFyVGltZXIgPSAwO1xuICAgICAgICB0aGlzLnNjcmVlbk1vZGUgPSB0aGlzLmxldmVsSW5kZXggPT09IExFVkVMUy5sZW5ndGggLSAxID8gJ3ZpY3RvcnknIDogJ2xldmVsY2xlYXInO1xuICAgICAgICB0aGlzLmNhbGxiYWNrcz8ub25MZXZlbENsZWFyZWQodGhpcy5sZXZlbCwgdGhpcy5sZXZlbEluZGV4LCB0aGlzLmdldFJlY3QoKSwgdGhpcy5nZXRTdGF0dXMoKSk7XG4gICAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5yZW5kZXJQYXJrKCk7XG4gIH1cblxuICB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oZGVsdGEgLyAxMDAwLCAwLjA1KTtcbiAgICB0aGlzLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVjb21wdXRlTGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoIHx8IHdpbmRvdy5pbm5lcldpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodCB8fCB3aW5kb3cuaW5uZXJIZWlnaHQ7XG4gICAgdGhpcy5sYXlvdXQgPSBjb21wdXRlSXNvTGF5b3V0KHcsIGgsIHRoaXMubGV2ZWwuZ3JpZENvbHMsIHRoaXMubGV2ZWwuZ3JpZFJvd3MpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3U3RhdGljQmFja2dyb3VuZCgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aCB8fCB3aW5kb3cuaW5uZXJXaWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQgfHwgd2luZG93LmlubmVySGVpZ2h0O1xuICAgIGNvbnN0IGcgPSB0aGlzLmJnR2Z4O1xuICAgIGcuY2xlYXIoKTtcblxuICAgIC8vIFNvZnQgc3VubGl0IHNhZ2UtdG8tbWludCBibHVlcHJpbnQgZHJhZnRpbmcgc3VyZmFjZVxuICAgIGcuZmlsbEdyYWRpZW50U3R5bGUoMHhkOWVmZTQsIDB4Y2JlOGRjLCAweGI2ZGVjYiwgMHhjM2U0ZDQsIDEpO1xuICAgIGcuZmlsbFJlY3QoMCwgMCwgdywgaCk7XG5cbiAgICAvLyBTdWJ0bGUgaXNvbWV0cmljIGJsdWVwcmludCBkcmFmdGluZyBsaW5lcyBhY3Jvc3MgdGhlIG1hdFxuICAgIGcubGluZVN0eWxlKDEsIDB4MmM2ZTYzLCAwLjA4KTtcbiAgICBjb25zdCBzdGVwID0gNDg7XG4gICAgZm9yIChsZXQgeCA9IC1oOyB4IDwgdyArIGg7IHggKz0gc3RlcCkge1xuICAgICAgZy5saW5lQmV0d2Vlbih4LCAwLCB4ICsgaCAqIDIsIGgpO1xuICAgICAgZy5saW5lQmV0d2Vlbih4ICsgaCAqIDIsIDAsIHgsIGgpO1xuICAgIH1cblxuICAgIC8vIFNvZnQgd2FybSBzdW5saWdodCByYWRpYWwgZ2xvdyBiZWhpbmQgdGhlIHBhcmsgaXNsYW5kXG4gICAgZy5maWxsU3R5bGUoMHhmZmY5ZTIsIDAuMzIpO1xuICAgIGcuZmlsbEVsbGlwc2UodyAqIDAuNSwgaCAqIDAuNTIsIE1hdGgubWluKHcgKiAwLjg1LCA5MjApLCBNYXRoLm1pbihoICogMC43MiwgNTIwKSk7XG4gIH1cblxuICBwcml2YXRlIHJlYnVpbGRTcHJpdGVzKCk6IHZvaWQge1xuICAgIC8vIENsZWFuIHVwIHByZXZpb3VzIGFuaW1hbHMgJiBwcm9wc1xuICAgIGZvciAoY29uc3QgYSBvZiB0aGlzLmFuaW1hbHMpIHtcbiAgICAgIGEuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICAgIGEuc2hhZG93LmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5hbmltYWxzID0gW107XG5cbiAgICBmb3IgKGNvbnN0IHAgb2YgdGhpcy5wcm9wU3ByaXRlcykge1xuICAgICAgcC5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMucHJvcFNwcml0ZXMgPSBbXTtcblxuICAgIC8vIFNwYXduIGxldmVsIGFuaW1hbHNcbiAgICBjb25zdCBjb3VudCA9IHRoaXMubGV2ZWwuYW5pbWFsQ291bnQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCB1ID0gY291bnQgPT09IDEgPyAwLjUgOiAwLjI0ICsgKGkgLyAoY291bnQgLSAxKSkgKiAwLjUyO1xuICAgICAgY29uc3QgdiA9IDAuMzQgKyAoKGkgJSAyKSAqIDAuMzIpO1xuICAgICAgY29uc3Qgc2hhZG93ID0gdGhpcy5hZGQuZWxsaXBzZSgwLCAwLCAyNiwgMTIsIDB4MWE0MjI4LCAwLjI2KS5zZXREZXB0aCgyNik7XG4gICAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCB0aGlzLmxldmVsLmFuaW1hbCkuc2V0T3JpZ2luKDAuNSwgMC44NSkuc2V0RGVwdGgoMzApO1xuICAgICAgdGhpcy5hbmltYWxzLnB1c2goe1xuICAgICAgICBzcHJpdGUsXG4gICAgICAgIHNoYWRvdyxcbiAgICAgICAgdSxcbiAgICAgICAgdixcbiAgICAgICAgdGFyZ2V0VTogdSxcbiAgICAgICAgdGFyZ2V0VjogdixcbiAgICAgICAgaG9wUGhhc2U6IGkgKiAxLjksXG4gICAgICAgIGhvcFNwZWVkOiAzLjEgKyBpICogMC40LFxuICAgICAgICB3YW5kZXJUaW1lcjogMS41ICsgaSAqIDEuMSxcbiAgICAgICAgZmFjaW5nUmlnaHQ6IGkgJSAyID09PSAwLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gc3RhdGljIHByb3BzICh2aWV3aW5nIGRlY2tzICYgc2hhZGUgdHJlZXMpXG4gICAgZm9yIChjb25zdCBkZWNrIG9mIHRoaXMubGV2ZWwudmlld2luZ0RlY2tzKSB7XG4gICAgICBjb25zdCBpbWcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndmlld2luZ19kZWNrJykuc2V0T3JpZ2luKDAuNSwgMC43OCk7XG4gICAgICBpbWcuc2V0RGF0YSgna2luZCcsICd2aWV3aW5nX2RlY2snKTtcbiAgICAgIGltZy5zZXREYXRhKCdjb2wnLCBkZWNrLmNvbCk7XG4gICAgICBpbWcuc2V0RGF0YSgncm93JywgZGVjay5yb3cpO1xuICAgICAgdGhpcy5wcm9wU3ByaXRlcy5wdXNoKGltZyk7XG4gICAgfVxuXG4gICAgZm9yIChjb25zdCBzaGFkZSBvZiB0aGlzLmxldmVsLnNoYWRlVGlsZXMpIHtcbiAgICAgIGNvbnN0IGltZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdzaGFkZV90cmVlJykuc2V0T3JpZ2luKDAuNSwgMC44Mik7XG4gICAgICBpbWcuc2V0RGF0YSgna2luZCcsICdzaGFkZV90cmVlJyk7XG4gICAgICBpbWcuc2V0RGF0YSgnY29sJywgc2hhZGUuY29sKTtcbiAgICAgIGltZy5zZXREYXRhKCdyb3cnLCBzaGFkZS5yb3cpO1xuICAgICAgdGhpcy5wcm9wU3ByaXRlcy5wdXNoKGltZyk7XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jUHJvcFNwcml0ZXMoKTtcbiAgICB0aGlzLnVwZGF0ZUFuaW1hbHMoMCk7XG4gIH1cblxuICBwcml2YXRlIHN5bmNQcm9wU3ByaXRlcygpOiB2b2lkIHtcbiAgICBjb25zdCBzY2FsZUJhc2UgPSB0aGlzLmxheW91dC50aWxlVyAvIDI1NjtcbiAgICBmb3IgKGNvbnN0IGltZyBvZiB0aGlzLnByb3BTcHJpdGVzKSB7XG4gICAgICBjb25zdCBraW5kID0gaW1nLmdldERhdGEoJ2tpbmQnKSBhcyBzdHJpbmc7XG4gICAgICBjb25zdCBjb2wgPSBpbWcuZ2V0RGF0YSgnY29sJykgYXMgbnVtYmVyO1xuICAgICAgY29uc3Qgcm93ID0gaW1nLmdldERhdGEoJ3JvdycpIGFzIG51bWJlcjtcbiAgICAgIGNvbnN0IHBvcyA9IGdyaWRUb1NjcmVlbih0aGlzLmxheW91dCwgY29sICsgMC41LCByb3cgKyAwLjUpO1xuICAgICAgaW1nLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSArIHRoaXMubGF5b3V0LmhhbGZIICogMC4yKTtcbiAgICAgIGNvbnN0IG11bHQgPSBraW5kID09PSAnc2hhZGVfdHJlZScgPyAxLjE1IDogMS4wMjtcbiAgICAgIGltZy5zZXRTY2FsZShzY2FsZUJhc2UgKiBtdWx0KTtcbiAgICAgIGltZy5zZXREZXB0aCgyOCArIChjb2wgKyByb3cpICogMS41KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUFuaW1hbHMoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGhhcHB5ID0gdGhpcy5zdGF0dXMuYWxsVmFsaWQgfHwgdGhpcy5jbGVhcmVkVGhpc0F0dGVtcHQ7XG4gICAgY29uc3Qgc2NhbGVCYXNlID0gKHRoaXMubGF5b3V0LnRpbGVXIC8gMjU2KSAqIDAuNzI7XG5cbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuYW5pbWFscy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3QgYSA9IHRoaXMuYW5pbWFsc1tpXTtcbiAgICAgIGEuaG9wUGhhc2UgKz0gZHQgKiAoaGFwcHkgPyA4LjUgOiBhLmhvcFNwZWVkKTtcbiAgICAgIGEud2FuZGVyVGltZXIgLT0gZHQ7XG5cbiAgICAgIGlmIChhLndhbmRlclRpbWVyIDw9IDApIHtcbiAgICAgICAgYS53YW5kZXJUaW1lciA9IDEuNiArICgoaSAqIDAuNzMgKyB0aGlzLmVsYXBzZWQgKiAwLjMpICUgMi4yKTtcbiAgICAgICAgLy8gUGljayBkZXRlcm1pbmlzdGljLWZlZWxpbmcgcGxheWZ1bCB0YXJnZXQgaW5zaWRlIGVuY2xvc3VyZVxuICAgICAgICBjb25zdCBzZWVkID0gTWF0aC5zaW4oKHRoaXMuZWxhcHNlZCArIDEpICogKGkgKyAyLjMpICogMS43KTtcbiAgICAgICAgY29uc3Qgc2VlZDIgPSBNYXRoLmNvcygodGhpcy5lbGFwc2VkICsgMikgKiAoaSArIDEuOSkgKiAxLjMpO1xuICAgICAgICBhLnRhcmdldFUgPSAwLjIgKyAoc2VlZCAqIDAuNSArIDAuNSkgKiAwLjY7XG4gICAgICAgIGEudGFyZ2V0ViA9IDAuMiArIChzZWVkMiAqIDAuNSArIDAuNSkgKiAwLjY7XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGR1ID0gYS50YXJnZXRVIC0gYS51O1xuICAgICAgY29uc3QgZHYgPSBhLnRhcmdldFYgLSBhLnY7XG4gICAgICBjb25zdCBkaXN0ID0gTWF0aC5oeXBvdChkdSwgZHYpO1xuICAgICAgaWYgKGRpc3QgPiAwLjAxICYmIGR0ID4gMCkge1xuICAgICAgICBjb25zdCBzdGVwID0gTWF0aC5taW4oZGlzdCwgZHQgKiAwLjI4KTtcbiAgICAgICAgYS51ICs9IChkdSAvIGRpc3QpICogc3RlcDtcbiAgICAgICAgYS52ICs9IChkdiAvIGRpc3QpICogc3RlcDtcbiAgICAgICAgYS5mYWNpbmdSaWdodCA9IGR1IC0gZHYgPj0gMDtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xhbXAgc2FmZWx5IGluc2lkZSBbMC4xNS4uMC44NV1cbiAgICAgIGEudSA9IE1hdGgubWF4KDAuMTUsIE1hdGgubWluKDAuODUsIGEudSkpO1xuICAgICAgYS52ID0gTWF0aC5tYXgoMC4xNSwgTWF0aC5taW4oMC44NSwgYS52KSk7XG5cbiAgICAgIGNvbnN0IGdDb2wgPSB0aGlzLnJlY3QuY29sICsgYS51ICogdGhpcy5yZWN0Lnc7XG4gICAgICBjb25zdCBnUm93ID0gdGhpcy5yZWN0LnJvdyArIGEudiAqIHRoaXMucmVjdC5oO1xuICAgICAgY29uc3QgcG9zID0gZ3JpZFRvU2NyZWVuKHRoaXMubGF5b3V0LCBnQ29sLCBnUm93KTtcblxuICAgICAgY29uc3QgYm91bmNlID0gaGFwcHlcbiAgICAgICAgPyBNYXRoLmFicyhNYXRoLnNpbihhLmhvcFBoYXNlKSkgKiB0aGlzLmxheW91dC50aWxlSCAqIDAuNDJcbiAgICAgICAgOiBNYXRoLm1heCgwLCBNYXRoLnNpbihhLmhvcFBoYXNlKSkgKiB0aGlzLmxheW91dC50aWxlSCAqIDAuMTI7XG5cbiAgICAgIGEuc2hhZG93LnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSArIDIpO1xuICAgICAgYS5zaGFkb3cuc2V0U2l6ZSh0aGlzLmxheW91dC50aWxlVyAqIDAuMzYsIHRoaXMubGF5b3V0LnRpbGVIICogMC4yOCk7XG4gICAgICBhLnNoYWRvdy5zZXREZXB0aCgyNyArIChnQ29sICsgZ1JvdykgKiAxLjUpO1xuXG4gICAgICBhLnNwcml0ZS5zZXRQb3NpdGlvbihwb3MueCwgcG9zLnkgLSBib3VuY2UpO1xuICAgICAgY29uc3Qgc3F1YXNoID0gaGFwcHkgPyAxICsgTWF0aC5zaW4oYS5ob3BQaGFzZSAqIDIpICogMC4wNiA6IDE7XG4gICAgICBhLnNwcml0ZS5zZXRTY2FsZSgoYS5mYWNpbmdSaWdodCA/IDEgOiAtMSkgKiBzY2FsZUJhc2UgKiAoMSAvIHNxdWFzaCksIHNjYWxlQmFzZSAqIHNxdWFzaCk7XG4gICAgICBhLnNwcml0ZS5zZXREZXB0aCgyOCArIChnQ29sICsgZ1JvdykgKiAxLjUgKyAwLjIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyUGFyaygpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5mbG9vckdmeDtcbiAgICBjb25zdCBiZiA9IHRoaXMuYmFja0ZlbmNlR2Z4O1xuICAgIGNvbnN0IGZmID0gdGhpcy5mcm9udEZlbmNlR2Z4O1xuICAgIGNvbnN0IGhnID0gdGhpcy5oYW5kbGVHZng7XG4gICAgZy5jbGVhcigpO1xuICAgIGJmLmNsZWFyKCk7XG4gICAgZmYuY2xlYXIoKTtcbiAgICBoZy5jbGVhcigpO1xuXG4gICAgY29uc3QgY29scyA9IHRoaXMubGV2ZWwuZ3JpZENvbHM7XG4gICAgY29uc3Qgcm93cyA9IHRoaXMubGV2ZWwuZ3JpZFJvd3M7XG4gICAgY29uc3QgTCA9IHRoaXMubGF5b3V0O1xuXG4gICAgLy8gMS4gRXh0cnVkZWQgUGFyayBJc2xhbmQgUmltIChkaW9yYW1hIGJhc2UpXG4gICAgY29uc3QgcFRvcCA9IGdyaWRUb1NjcmVlbihMLCAwLCAwKTtcbiAgICBjb25zdCBwUmlnaHQgPSBncmlkVG9TY3JlZW4oTCwgY29scywgMCk7XG4gICAgY29uc3QgcEJvdHRvbSA9IGdyaWRUb1NjcmVlbihMLCBjb2xzLCByb3dzKTtcbiAgICBjb25zdCBwTGVmdCA9IGdyaWRUb1NjcmVlbihMLCAwLCByb3dzKTtcbiAgICBjb25zdCByaW1EZXB0aCA9IE1hdGgubWF4KDEyLCBMLnRpbGVIICogMC40Mik7XG5cbiAgICAvLyBTb2Z0IGlzbGFuZCBkcm9wIHNoYWRvd1xuICAgIGcuZmlsbFN0eWxlKDB4MTgzZDMzLCAwLjE4KTtcbiAgICBnLmJlZ2luUGF0aCgpO1xuICAgIGcubW92ZVRvKHBMZWZ0LnggLSA0LCBwTGVmdC55ICsgcmltRGVwdGggKyA4KTtcbiAgICBnLmxpbmVUbyhwQm90dG9tLngsIHBCb3R0b20ueSArIHJpbURlcHRoICsgMTQpO1xuICAgIGcubGluZVRvKHBSaWdodC54ICsgNCwgcFJpZ2h0LnkgKyByaW1EZXB0aCArIDgpO1xuICAgIGcubGluZVRvKHBSaWdodC54LCBwUmlnaHQueSArIDQpO1xuICAgIGcubGluZVRvKHBMZWZ0LngsIHBMZWZ0LnkgKyA0KTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuZmlsbFBhdGgoKTtcblxuICAgIC8vIExlZnQtZnJvbnQgZWFydGggcmltXG4gICAgZy5maWxsU3R5bGUoMHg5YTc3NTMsIDEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8ocExlZnQueCwgcExlZnQueSk7XG4gICAgZy5saW5lVG8ocEJvdHRvbS54LCBwQm90dG9tLnkpO1xuICAgIGcubGluZVRvKHBCb3R0b20ueCwgcEJvdHRvbS55ICsgcmltRGVwdGgpO1xuICAgIGcubGluZVRvKHBMZWZ0LngsIHBMZWZ0LnkgKyByaW1EZXB0aCk7XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICAvLyBSaWdodC1mcm9udCBlYXJ0aCByaW0gKHNsaWdodGx5IHNoYWRlZClcbiAgICBnLmZpbGxTdHlsZSgweDdjNWQzZSwgMSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhwQm90dG9tLngsIHBCb3R0b20ueSk7XG4gICAgZy5saW5lVG8ocFJpZ2h0LngsIHBSaWdodC55KTtcbiAgICBnLmxpbmVUbyhwUmlnaHQueCwgcFJpZ2h0LnkgKyByaW1EZXB0aCk7XG4gICAgZy5saW5lVG8ocEJvdHRvbS54LCBwQm90dG9tLnkgKyByaW1EZXB0aCk7XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG5cbiAgICAvLyAyLiBSZW5kZXIgUGFyayBHcmlkIFRpbGVzXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCByb3dzOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgY29sczsgYysrKSB7XG4gICAgICAgIGNvbnN0IGlzQm9hcmR3YWxrID0gdGhpcy5sZXZlbC5ib2FyZHdhbGsuc29tZSgodCkgPT4gdC5jb2wgPT09IGMgJiYgdC5yb3cgPT09IHIpO1xuICAgICAgICBjb25zdCBpc0RlY2sgPSB0aGlzLmxldmVsLnZpZXdpbmdEZWNrcy5zb21lKCh0KSA9PiB0LmNvbCA9PT0gYyAmJiB0LnJvdyA9PT0gcik7XG4gICAgICAgIGNvbnN0IGlzU2hhZGUgPSB0aGlzLmxldmVsLnNoYWRlVGlsZXMuc29tZSgodCkgPT4gdC5jb2wgPT09IGMgJiYgdC5yb3cgPT09IHIpO1xuICAgICAgICBjb25zdCBpc0hlYXQgPSB0aGlzLmxldmVsLmhlYXR3YXZlVGlsZXMuc29tZSgodCkgPT4gdC5jb2wgPT09IGMgJiYgdC5yb3cgPT09IHIpO1xuICAgICAgICBjb25zdCBpbnNpZGUgPSByZWN0Q29udGFpbnNUaWxlKHRoaXMucmVjdCwgeyBjb2w6IGMsIHJvdzogciB9KTtcblxuICAgICAgICBsZXQgZmlsbENvbG9yID0gKGMgKyByKSAlIDIgPT09IDAgPyAweDg2Y2M3MCA6IDB4N2JjMjY2O1xuICAgICAgICBsZXQgc3Ryb2tlQ29sb3IgPSAweGZmZmZmZjtcbiAgICAgICAgbGV0IHN0cm9rZUFscGhhID0gMC4yNDtcblxuICAgICAgICBpZiAoaXNCb2FyZHdhbGsgfHwgaXNEZWNrKSB7XG4gICAgICAgICAgZmlsbENvbG9yID0gKGMgKyByKSAlIDIgPT09IDAgPyAweGNiYTE2ZSA6IDB4YzA5NTYyO1xuICAgICAgICAgIHN0cm9rZUNvbG9yID0gMHg3ZTVhMzQ7XG4gICAgICAgICAgc3Ryb2tlQWxwaGEgPSAwLjQ1O1xuICAgICAgICB9IGVsc2UgaWYgKGlzSGVhdCkge1xuICAgICAgICAgIGNvbnN0IHB1bHNlID0gMC41ICsgMC41ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNCArIGMgKyByKTtcbiAgICAgICAgICBmaWxsQ29sb3IgPSBwdWxzZSA+IDAuNSA/IDB4ZjJhNzVjIDogMHhlYTk4NGE7XG4gICAgICAgICAgc3Ryb2tlQ29sb3IgPSAweGQ0NWIyYztcbiAgICAgICAgICBzdHJva2VBbHBoYSA9IDAuNTU7XG4gICAgICAgIH0gZWxzZSBpZiAoaW5zaWRlKSB7XG4gICAgICAgICAgaWYgKHRoaXMuc3RhdHVzLmFsbFZhbGlkKSB7XG4gICAgICAgICAgICBmaWxsQ29sb3IgPSAoYyArIHIpICUgMiA9PT0gMCA/IDB4OTllYjdkIDogMHg4YmUyNzA7XG4gICAgICAgICAgfSBlbHNlIGlmICh0aGlzLnN0YXR1cy5hcmVhTWF0Y2gpIHtcbiAgICAgICAgICAgIGZpbGxDb2xvciA9IChjICsgcikgJSAyID09PSAwID8gMHhhNGVhN2EgOiAweDk3ZTE2ZDtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgZmlsbENvbG9yID0gKGMgKyByKSAlIDIgPT09IDAgPyAweGI0ZTk3YyA6IDB4YTdkZjcwO1xuICAgICAgICAgIH1cbiAgICAgICAgICBzdHJva2VDb2xvciA9IDB4ZmZmZmZmO1xuICAgICAgICAgIHN0cm9rZUFscGhhID0gMC40ODtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIENvbmZsaWN0IG92ZXJsYXkgKGJvYXJkd2FsayBvciBoZWF0d2F2ZSBpbnNpZGUgZW5jbG9zdXJlKVxuICAgICAgICBpZiAoaW5zaWRlICYmIChpc0JvYXJkd2FsayB8fCBpc0hlYXQpKSB7XG4gICAgICAgICAgZmlsbENvbG9yID0gMHhlZDZhNWE7XG4gICAgICAgICAgc3Ryb2tlQ29sb3IgPSAweDllMjUxOTtcbiAgICAgICAgICBzdHJva2VBbHBoYSA9IDAuODU7XG4gICAgICAgIH1cblxuICAgICAgICB0aGlzLmZpbGxJc29UaWxlKGcsIGMsIHIsIGZpbGxDb2xvciwgMSk7XG4gICAgICAgIHRoaXMuc3Ryb2tlSXNvVGlsZShnLCBjLCByLCBzdHJva2VDb2xvciwgc3Ryb2tlQWxwaGEsIDEuMik7XG5cbiAgICAgICAgY29uc3QgY2VudGVyID0gZ3JpZFRvU2NyZWVuKEwsIGMgKyAwLjUsIHIgKyAwLjUpO1xuXG4gICAgICAgIC8vIEJvYXJkd2FsayB3b29kIHBsYW5rIGxpbmVzXG4gICAgICAgIGlmIChpc0JvYXJkd2FsayB8fCBpc0RlY2spIHtcbiAgICAgICAgICBnLmxpbmVTdHlsZSgxLjIsIDB4OGI2MjM4LCAwLjQ1KTtcbiAgICAgICAgICBmb3IgKGxldCBrID0gMC4yNTsgayA8PSAwLjc1OyBrICs9IDAuMjUpIHtcbiAgICAgICAgICAgIGNvbnN0IGEgPSBncmlkVG9TY3JlZW4oTCwgYywgciArIGspO1xuICAgICAgICAgICAgY29uc3QgYiA9IGdyaWRUb1NjcmVlbihMLCBjICsgMSwgciArIGspO1xuICAgICAgICAgICAgZy5saW5lQmV0d2VlbihhLngsIGEueSwgYi54LCBiLnkpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFZpZXdpbmcgRGVjayBzaWdodGxpbmUgaW5kaWNhdG9yXG4gICAgICAgIGlmIChpc0RlY2spIHtcbiAgICAgICAgICBjb25zdCB0b3VjaGVkID0gcmVjdFRvdWNoZXNUaWxlT3J0aG9nb25hbGx5KHRoaXMucmVjdCwgeyBjb2w6IGMsIHJvdzogciB9KTtcbiAgICAgICAgICBjb25zdCBwdWxzZSA9IDAuNjUgKyAwLjM1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNSk7XG4gICAgICAgICAgdGhpcy5zdHJva2VJc29UaWxlKGcsIGMsIHIsIHRvdWNoZWQgPyAweDI2YTY1YiA6IDB4ZjJhOTIyLCB0b3VjaGVkID8gMC45NSA6IHB1bHNlLCAyLjgpO1xuICAgICAgICAgIC8vIEhpZ2hsaWdodCB0aGUgc291dGggYWRqYWNlbnQgdmlld2luZyB0aWxlIHRhcmdldFxuICAgICAgICAgIGlmIChyICsgMSA8IHJvd3MpIHtcbiAgICAgICAgICAgIHRoaXMuc3Ryb2tlSXNvVGlsZShcbiAgICAgICAgICAgICAgZyxcbiAgICAgICAgICAgICAgYyxcbiAgICAgICAgICAgICAgciArIDEsXG4gICAgICAgICAgICAgIHRvdWNoZWQgPyAweDI2YTY1YiA6IDB4ZjU5ZTBiLFxuICAgICAgICAgICAgICB0b3VjaGVkID8gMC44NSA6IDAuNzUgKiBwdWxzZSxcbiAgICAgICAgICAgICAgMi42XG4gICAgICAgICAgICApO1xuICAgICAgICAgICAgY29uc3QgdGFyZ2V0Q2VudGVyID0gZ3JpZFRvU2NyZWVuKEwsIGMgKyAwLjUsIHIgKyAxLjUpO1xuICAgICAgICAgICAgZy5maWxsU3R5bGUodG91Y2hlZCA/IDB4MjZhNjViIDogMHhmNTllMGIsIHRvdWNoZWQgPyAwLjI1IDogMC4yMiAqIHB1bHNlKTtcbiAgICAgICAgICAgIGcuZmlsbENpcmNsZSh0YXJnZXRDZW50ZXIueCwgdGFyZ2V0Q2VudGVyLnksIEwudGlsZUggKiAwLjI2KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTaGFkZSBDYW5vcHkgY29vbCBzaGFkb3cgcmluZ1xuICAgICAgICBpZiAoaXNTaGFkZSkge1xuICAgICAgICAgIGNvbnN0IHB1bHNlID0gMC43ICsgMC4zICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMy41KTtcbiAgICAgICAgICBnLmZpbGxTdHlsZSgweDFiN2E1ZSwgMC4yOCk7XG4gICAgICAgICAgZy5maWxsRWxsaXBzZShjZW50ZXIueCwgY2VudGVyLnkgKyAxLCBMLnRpbGVXICogMC43NCwgTC50aWxlSCAqIDAuNjgpO1xuICAgICAgICAgIHRoaXMuc3Ryb2tlSXNvVGlsZShcbiAgICAgICAgICAgIGcsXG4gICAgICAgICAgICBjLFxuICAgICAgICAgICAgcixcbiAgICAgICAgICAgIGluc2lkZSA/IDB4MTZhMzRhIDogMHgwZWE1YTQsXG4gICAgICAgICAgICBpbnNpZGUgPyAwLjk1IDogMC44NSAqIHB1bHNlLFxuICAgICAgICAgICAgMi40XG4gICAgICAgICAgKTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIEhlYXR3YXZlIHN1biBlbWJsZW0gKyBzaGltbWVyXG4gICAgICAgIGlmIChpc0hlYXQpIHtcbiAgICAgICAgICBjb25zdCBwdWxzZSA9IDAuNzUgKyAwLjI1ICogTWF0aC5zaW4odGhpcy5lbGFwc2VkICogNC41ICsgYyArIHIpO1xuICAgICAgICAgIGcuZmlsbFN0eWxlKDB4ZmZmM2M0LCAwLjY1ICogcHVsc2UpO1xuICAgICAgICAgIGcuZmlsbENpcmNsZShjZW50ZXIueCwgY2VudGVyLnksIEwudGlsZUggKiAwLjE3KTtcbiAgICAgICAgICBnLmxpbmVTdHlsZSgxLjYsIDB4ZmZmM2M0LCAwLjcgKiBwdWxzZSk7XG4gICAgICAgICAgZy5zdHJva2VDaXJjbGUoY2VudGVyLngsIGNlbnRlci55LCBMLnRpbGVIICogMC4yNyk7XG4gICAgICAgIH1cblxuICAgICAgICAvLyBTdWJ0bGUgY2xvdmVyL2Zsb3dlciBkZXRhaWwgb24gZW1wdHkgbWVhZG93IHRpbGVzXG4gICAgICAgIGlmICghaXNCb2FyZHdhbGsgJiYgIWlzRGVjayAmJiAhaXNIZWF0ICYmICFpc1NoYWRlICYmIChjICogNyArIHIgKiAxMykgJSA1ID09PSAwKSB7XG4gICAgICAgICAgZy5maWxsU3R5bGUoaW5zaWRlID8gMHhmZmY4YjggOiAweGVmZjdkOCwgMC43NSk7XG4gICAgICAgICAgZy5maWxsQ2lyY2xlKGNlbnRlci54IC0gNCwgY2VudGVyLnkgKyAxLCAyLjEpO1xuICAgICAgICAgIGcuZmlsbENpcmNsZShjZW50ZXIueCArIDUsIGNlbnRlci55IC0gMiwgMS43KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDMuIEVuY2xvc3VyZSBHbGFzcyAmIFRpbWJlciBWaWV3aW5nIFdhbGxzXG4gICAgY29uc3QgZmVuY2VIID0gTWF0aC5tYXgoMTQsIEwudGlsZUggKiAwLjU1KTtcbiAgICBjb25zdCByID0gdGhpcy5yZWN0O1xuICAgIGNvbnN0IGlzVmFsaWQgPSB0aGlzLnN0YXR1cy5hbGxWYWxpZDtcbiAgICBjb25zdCB3YWxsR2xhc3NDb2xvciA9IGlzVmFsaWRcbiAgICAgID8gMHg1ZWVhZDRcbiAgICAgIDogdGhpcy5zdGF0dXMuYXJlYU1hdGNoXG4gICAgICA/IDB4N2RkM2ZjXG4gICAgICA6IDB4OTNjNWZkO1xuICAgIGNvbnN0IHJhaWxDb2xvciA9IGlzVmFsaWQgPyAweDE1ODAzZCA6IDB4NmI0YzMwO1xuXG4gICAgLy8gQmFjayB3YWxsczogTm9ydGggKGNvbC4uY29sK3cgYXQgcm93KSBhbmQgV2VzdCAocm93Li5yb3craCBhdCBjb2wpXG4gICAgdGhpcy5kcmF3RmVuY2VTZWdtZW50KGJmLCByLmNvbCwgci5yb3csIHIuY29sICsgci53LCByLnJvdywgZmVuY2VILCB3YWxsR2xhc3NDb2xvciwgcmFpbENvbG9yLCAwLjM2KTtcbiAgICB0aGlzLmRyYXdGZW5jZVNlZ21lbnQoYmYsIHIuY29sLCByLnJvdywgci5jb2wsIHIucm93ICsgci5oLCBmZW5jZUgsIHdhbGxHbGFzc0NvbG9yLCByYWlsQ29sb3IsIDAuMzYpO1xuXG4gICAgLy8gRnJvbnQgd2FsbHM6IFNvdXRoIChjb2wuLmNvbCt3IGF0IHJvdytoKSBhbmQgRWFzdCAocm93Li5yb3craCBhdCBjb2wrdylcbiAgICB0aGlzLmRyYXdGZW5jZVNlZ21lbnQoZmYsIHIuY29sLCByLnJvdyArIHIuaCwgci5jb2wgKyByLncsIHIucm93ICsgci5oLCBmZW5jZUgsIHdhbGxHbGFzc0NvbG9yLCByYWlsQ29sb3IsIDAuMjgpO1xuICAgIHRoaXMuZHJhd0ZlbmNlU2VnbWVudChmZiwgci5jb2wgKyByLncsIHIucm93LCByLmNvbCArIHIudywgci5yb3cgKyByLmgsIGZlbmNlSCwgd2FsbEdsYXNzQ29sb3IsIHJhaWxDb2xvciwgMC4yOCk7XG5cbiAgICAvLyBCbHVlcHJpbnQgZ2xvd2luZyBncm91bmQgb3V0bGluZSBhcm91bmQgZW5jbG9zdXJlXG4gICAgY29uc3QgY05XID0gZ3JpZFRvU2NyZWVuKEwsIHIuY29sLCByLnJvdyk7XG4gICAgY29uc3QgY05FID0gZ3JpZFRvU2NyZWVuKEwsIHIuY29sICsgci53LCByLnJvdyk7XG4gICAgY29uc3QgY1NFID0gZ3JpZFRvU2NyZWVuKEwsIHIuY29sICsgci53LCByLnJvdyArIHIuaCk7XG4gICAgY29uc3QgY1NXID0gZ3JpZFRvU2NyZWVuKEwsIHIuY29sLCByLnJvdyArIHIuaCk7XG5cbiAgICBmZi5saW5lU3R5bGUoMywgaXNWYWxpZCA/IDB4MTZhMzRhIDogdGhpcy5zdGF0dXMuYXJlYU1hdGNoID8gMHgwMjg0YzcgOiAweDFmNGU1ZiwgMC45NSk7XG4gICAgZmYuYmVnaW5QYXRoKCk7XG4gICAgZmYubW92ZVRvKGNOVy54LCBjTlcueSk7XG4gICAgZmYubGluZVRvKGNORS54LCBjTkUueSk7XG4gICAgZmYubGluZVRvKGNTRS54LCBjU0UueSk7XG4gICAgZmYubGluZVRvKGNTVy54LCBjU1cueSk7XG4gICAgZmYuY2xvc2VQYXRoKCk7XG4gICAgZmYuc3Ryb2tlUGF0aCgpO1xuXG4gICAgLy8gNC4gQ3Jpc3AgQmx1ZXByaW50IEVkZ2UgRGltZW5zaW9uIExhYmVsc1xuICAgIGNvbnN0IHNvdXRoTWlkID0gZ3JpZFRvU2NyZWVuKEwsIHIuY29sICsgci53ICogMC41LCByLnJvdyArIHIuaCk7XG4gICAgY29uc3QgZWFzdE1pZCA9IGdyaWRUb1NjcmVlbihMLCByLmNvbCArIHIudywgci5yb3cgKyByLmggKiAwLjUpO1xuXG4gICAgY29uc3QgcGlsbEJnID0gaXNWYWxpZCA/ICcjMTZhMzRhJyA6IHRoaXMuc3RhdHVzLmFyZWFNYXRjaCA/ICcjMGQ5NDg4JyA6ICcjMWY0ZTVmJztcbiAgICB0aGlzLndpZHRoTGFiZWxcbiAgICAgIC5zZXRUZXh0KGBXID0gJHtyLnd9YClcbiAgICAgIC5zZXRCYWNrZ3JvdW5kQ29sb3IocGlsbEJnKVxuICAgICAgLnNldFBvc2l0aW9uKHNvdXRoTWlkLnggLSAxMCwgc291dGhNaWQueSArIDIwKTtcbiAgICB0aGlzLmhlaWdodExhYmVsXG4gICAgICAuc2V0VGV4dChgSCA9ICR7ci5ofWApXG4gICAgICAuc2V0QmFja2dyb3VuZENvbG9yKHBpbGxCZylcbiAgICAgIC5zZXRQb3NpdGlvbihlYXN0TWlkLnggKyAxNCwgZWFzdE1pZC55ICsgMTgpO1xuXG4gICAgY29uc3QgZW5jQ2VudGVyID0gZ3JpZFRvU2NyZWVuKEwsIHIuY29sICsgci53ICogMC41LCByLnJvdyArIHIuaCAqIDAuNSk7XG4gICAgaWYgKGlzVmFsaWQgJiYgdGhpcy5zY3JlZW5Nb2RlID09PSAncGxheWluZycpIHtcbiAgICAgIGNvbnN0IHBvcCA9IDEgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiA4KSAqIDAuMDU7XG4gICAgICB0aGlzLmJhZGdlTGFiZWxcbiAgICAgICAgLnNldFRleHQoJ09QVElNQUwgSEFCSVRBVCEnKVxuICAgICAgICAuc2V0UG9zaXRpb24oZW5jQ2VudGVyLngsIGVuY0NlbnRlci55IC0gTC50aWxlSCAqIDAuODUpXG4gICAgICAgIC5zZXRTY2FsZShwb3ApXG4gICAgICAgIC5zZXRWaXNpYmxlKHRydWUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmJhZGdlTGFiZWwuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gNS4gSW50ZXJhY3RpdmUgUmVzaXplIEhhbmRsZXMgKHNob3duIGR1cmluZyBnYW1lcGxheSlcbiAgICBpZiAodGhpcy5zY3JlZW5Nb2RlID09PSAncGxheWluZycgJiYgIXRoaXMuY2xlYXJlZFRoaXNBdHRlbXB0KSB7XG4gICAgICBjb25zdCBoYW5kbGVzID0gdGhpcy5nZXRIYW5kbGVQb3NpdGlvbnMoKTtcbiAgICAgIGZvciAoY29uc3QgaCBvZiBoYW5kbGVzKSB7XG4gICAgICAgIGNvbnN0IGlzQWN0aXZlID0gdGhpcy5kcmFnPy5raW5kID09PSBoLmtpbmQgfHwgdGhpcy5ob3ZlcmVkSGFuZGxlID09PSBoLmtpbmQ7XG4gICAgICAgIGNvbnN0IGlzQ29ybmVyID0gaC5raW5kLmxlbmd0aCA9PT0gMjtcbiAgICAgICAgY29uc3QgcmFkaXVzID0gaXNDb3JuZXIgPyAoaXNBY3RpdmUgPyAxMCA6IDcuNSkgOiBpc0FjdGl2ZSA/IDEyLjUgOiAxMDtcblxuICAgICAgICAvLyBPdXRlciBzaGFkb3cgcmluZ1xuICAgICAgICBoZy5maWxsU3R5bGUoMHgxMDJiMzUsIDAuMzUpO1xuICAgICAgICBoZy5maWxsQ2lyY2xlKGgueCwgaC55ICsgMiwgcmFkaXVzICsgMS41KTtcblxuICAgICAgICAvLyBNYWluIGhhbmRsZSBrbm9iXG4gICAgICAgIGhnLmZpbGxTdHlsZShpc0FjdGl2ZSA/IDB4ZjU5ZTBiIDogaXNDb3JuZXIgPyAweDBkOTQ4OCA6IDB4MTRiOGE2LCAxKTtcbiAgICAgICAgaGcuZmlsbENpcmNsZShoLngsIGgueSwgcmFkaXVzKTtcblxuICAgICAgICAvLyBDcmlzcCB3aGl0ZSByaW5nXG4gICAgICAgIGhnLmxpbmVTdHlsZSgyLjUsIDB4ZmZmZmZmLCAxKTtcbiAgICAgICAgaGcuc3Ryb2tlQ2lyY2xlKGgueCwgaC55LCByYWRpdXMpO1xuXG4gICAgICAgIC8vIENlbnRlciBkb3RcbiAgICAgICAgaGcuZmlsbFN0eWxlKDB4ZmZmZmZmLCAwLjk1KTtcbiAgICAgICAgaGcuZmlsbENpcmNsZShoLngsIGgueSwgaXNDb3JuZXIgPyAyLjQgOiAzLjIpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIDYuIENvbmZldHRpIHBhcnRpY2xlc1xuICAgIHRoaXMucmVuZGVyQ29uZmV0dGkoKTtcbiAgfVxuXG4gIHByaXZhdGUgZmlsbElzb1RpbGUoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGNvbDogbnVtYmVyLFxuICAgIHJvdzogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgYWxwaGE6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBwMCA9IGdyaWRUb1NjcmVlbih0aGlzLmxheW91dCwgY29sLCByb3cpO1xuICAgIGNvbnN0IHAxID0gZ3JpZFRvU2NyZWVuKHRoaXMubGF5b3V0LCBjb2wgKyAxLCByb3cpO1xuICAgIGNvbnN0IHAyID0gZ3JpZFRvU2NyZWVuKHRoaXMubGF5b3V0LCBjb2wgKyAxLCByb3cgKyAxKTtcbiAgICBjb25zdCBwMyA9IGdyaWRUb1NjcmVlbih0aGlzLmxheW91dCwgY29sLCByb3cgKyAxKTtcbiAgICBnLmZpbGxTdHlsZShjb2xvciwgYWxwaGEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8ocDAueCwgcDAueSk7XG4gICAgZy5saW5lVG8ocDEueCwgcDEueSk7XG4gICAgZy5saW5lVG8ocDIueCwgcDIueSk7XG4gICAgZy5saW5lVG8ocDMueCwgcDMueSk7XG4gICAgZy5jbG9zZVBhdGgoKTtcbiAgICBnLmZpbGxQYXRoKCk7XG4gIH1cblxuICBwcml2YXRlIHN0cm9rZUlzb1RpbGUoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIGNvbDogbnVtYmVyLFxuICAgIHJvdzogbnVtYmVyLFxuICAgIGNvbG9yOiBudW1iZXIsXG4gICAgYWxwaGE6IG51bWJlcixcbiAgICBsaW5lV2lkdGg6IG51bWJlclxuICApOiB2b2lkIHtcbiAgICBjb25zdCBwMCA9IGdyaWRUb1NjcmVlbih0aGlzLmxheW91dCwgY29sLCByb3cpO1xuICAgIGNvbnN0IHAxID0gZ3JpZFRvU2NyZWVuKHRoaXMubGF5b3V0LCBjb2wgKyAxLCByb3cpO1xuICAgIGNvbnN0IHAyID0gZ3JpZFRvU2NyZWVuKHRoaXMubGF5b3V0LCBjb2wgKyAxLCByb3cgKyAxKTtcbiAgICBjb25zdCBwMyA9IGdyaWRUb1NjcmVlbih0aGlzLmxheW91dCwgY29sLCByb3cgKyAxKTtcbiAgICBnLmxpbmVTdHlsZShsaW5lV2lkdGgsIGNvbG9yLCBhbHBoYSk7XG4gICAgZy5iZWdpblBhdGgoKTtcbiAgICBnLm1vdmVUbyhwMC54LCBwMC55KTtcbiAgICBnLmxpbmVUbyhwMS54LCBwMS55KTtcbiAgICBnLmxpbmVUbyhwMi54LCBwMi55KTtcbiAgICBnLmxpbmVUbyhwMy54LCBwMy55KTtcbiAgICBnLmNsb3NlUGF0aCgpO1xuICAgIGcuc3Ryb2tlUGF0aCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RmVuY2VTZWdtZW50KFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICBjMDogbnVtYmVyLFxuICAgIHIwOiBudW1iZXIsXG4gICAgYzE6IG51bWJlcixcbiAgICByMTogbnVtYmVyLFxuICAgIGhlaWdodDogbnVtYmVyLFxuICAgIGdsYXNzQ29sb3I6IG51bWJlcixcbiAgICByYWlsQ29sb3I6IG51bWJlcixcbiAgICBnbGFzc0FscGhhOiBudW1iZXJcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IGdyaWRUb1NjcmVlbih0aGlzLmxheW91dCwgYzAsIHIwKTtcbiAgICBjb25zdCBiID0gZ3JpZFRvU2NyZWVuKHRoaXMubGF5b3V0LCBjMSwgcjEpO1xuXG4gICAgLy8gVHJhbnNsdWNlbnQgZ2xhc3Mgd2FsbCBwYW5lbFxuICAgIGcuZmlsbFN0eWxlKGdsYXNzQ29sb3IsIGdsYXNzQWxwaGEpO1xuICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgZy5tb3ZlVG8oYS54LCBhLnkpO1xuICAgIGcubGluZVRvKGIueCwgYi55KTtcbiAgICBnLmxpbmVUbyhiLngsIGIueSAtIGhlaWdodCk7XG4gICAgZy5saW5lVG8oYS54LCBhLnkgLSBoZWlnaHQpO1xuICAgIGcuY2xvc2VQYXRoKCk7XG4gICAgZy5maWxsUGF0aCgpO1xuXG4gICAgLy8gVG9wIHRpbWJlciBoYW5kcmFpbFxuICAgIGcubGluZVN0eWxlKDMuMiwgcmFpbENvbG9yLCAwLjk1KTtcbiAgICBnLmxpbmVCZXR3ZWVuKGEueCwgYS55IC0gaGVpZ2h0LCBiLngsIGIueSAtIGhlaWdodCk7XG5cbiAgICAvLyBTdWJ0bGUgZ2xhc3Mgc2hlZW4gaGlnaGxpZ2h0XG4gICAgZy5saW5lU3R5bGUoMS40LCAweGZmZmZmZiwgMC41NSk7XG4gICAgZy5saW5lQmV0d2VlbihhLngsIGEueSAtIGhlaWdodCArIDMsIGIueCwgYi55IC0gaGVpZ2h0ICsgMyk7XG5cbiAgICAvLyBGZW5jZSBwb3N0cyBhdCBlYWNoIHVuaXQgaW50ZXJ2YWxcbiAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KE1hdGguYWJzKGMxIC0gYzApLCBNYXRoLmFicyhyMSAtIHIwKSk7XG4gICAgZy5saW5lU3R5bGUoMi40LCByYWlsQ29sb3IsIDAuOTUpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IHN0ZXBzOyBpKyspIHtcbiAgICAgIGNvbnN0IHQgPSBzdGVwcyA9PT0gMCA/IDAgOiBpIC8gc3RlcHM7XG4gICAgICBjb25zdCBweCA9IGEueCArIChiLnggLSBhLngpICogdDtcbiAgICAgIGNvbnN0IHB5ID0gYS55ICsgKGIueSAtIGEueSkgKiB0O1xuICAgICAgZy5saW5lQmV0d2VlbihweCwgcHksIHB4LCBweSAtIGhlaWdodCAtIDIpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZ2V0SGFuZGxlUG9zaXRpb25zKCk6IEFycmF5PHsga2luZDogRHJhZ0tpbmQ7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0+IHtcbiAgICBjb25zdCByID0gdGhpcy5yZWN0O1xuICAgIGNvbnN0IEwgPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBtaWRDb2wgPSByLmNvbCArIHIudyAqIDAuNTtcbiAgICBjb25zdCBtaWRSb3cgPSByLnJvdyArIHIuaCAqIDAuNTtcbiAgICBjb25zdCBsaWZ0ID0gTWF0aC5tYXgoOCwgTC50aWxlSCAqIDAuMjUpO1xuXG4gICAgY29uc3QgcHRzOiBBcnJheTx7IGtpbmQ6IERyYWdLaW5kOyBjb2w6IG51bWJlcjsgcm93OiBudW1iZXIgfT4gPSBbXG4gICAgICB7IGtpbmQ6ICduJywgY29sOiBtaWRDb2wsIHJvdzogci5yb3cgfSxcbiAgICAgIHsga2luZDogJ3MnLCBjb2w6IG1pZENvbCwgcm93OiByLnJvdyArIHIuaCB9LFxuICAgICAgeyBraW5kOiAndycsIGNvbDogci5jb2wsIHJvdzogbWlkUm93IH0sXG4gICAgICB7IGtpbmQ6ICdlJywgY29sOiByLmNvbCArIHIudywgcm93OiBtaWRSb3cgfSxcbiAgICAgIHsga2luZDogJ253JywgY29sOiByLmNvbCwgcm93OiByLnJvdyB9LFxuICAgICAgeyBraW5kOiAnbmUnLCBjb2w6IHIuY29sICsgci53LCByb3c6IHIucm93IH0sXG4gICAgICB7IGtpbmQ6ICdzdycsIGNvbDogci5jb2wsIHJvdzogci5yb3cgKyByLmggfSxcbiAgICAgIHsga2luZDogJ3NlJywgY29sOiByLmNvbCArIHIudywgcm93OiByLnJvdyArIHIuaCB9LFxuICAgIF07XG5cbiAgICByZXR1cm4gcHRzLm1hcCgocCkgPT4ge1xuICAgICAgY29uc3Qgc2MgPSBncmlkVG9TY3JlZW4oTCwgcC5jb2wsIHAucm93KTtcbiAgICAgIHJldHVybiB7IGtpbmQ6IHAua2luZCwgeDogc2MueCwgeTogc2MueSAtIGxpZnQgfTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgaGl0VGVzdEhhbmRsZShweDogbnVtYmVyLCBweTogbnVtYmVyKTogRHJhZ0tpbmQgfCBudWxsIHtcbiAgICBjb25zdCBoYW5kbGVzID0gdGhpcy5nZXRIYW5kbGVQb3NpdGlvbnMoKTtcbiAgICBsZXQgYmVzdDogRHJhZ0tpbmQgfCBudWxsID0gbnVsbDtcbiAgICBsZXQgYmVzdERpc3QgPSAyODsgLy8gR2VuZXJvdXMgdG91Y2gtZnJpZW5kbHkgcmFkaXVzXG4gICAgZm9yIChjb25zdCBoIG9mIGhhbmRsZXMpIHtcbiAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KHB4IC0gaC54LCBweSAtIGgueSk7XG4gICAgICBpZiAoZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgYmVzdCA9IGgua2luZDtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGJlc3Q7XG4gIH1cblxuICBwcml2YXRlIG9uUG9pbnRlckRvd24ocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvPy51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLmNsZWFyZWRUaGlzQXR0ZW1wdCkgcmV0dXJuO1xuXG4gICAgY29uc3QgaGFuZGxlID0gdGhpcy5oaXRUZXN0SGFuZGxlKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICBjb25zdCBnUG9zID0gc2NyZWVuVG9HcmlkKHRoaXMubGF5b3V0LCBwb2ludGVyLngsIHBvaW50ZXIueSk7XG5cbiAgICBpZiAoaGFuZGxlKSB7XG4gICAgICB0aGlzLmRyYWcgPSB7XG4gICAgICAgIGtpbmQ6IGhhbmRsZSxcbiAgICAgICAgcG9pbnRlcklkOiBwb2ludGVyLmlkLFxuICAgICAgICBzdGFydEdyaWRDb2w6IGdQb3MuY29sLFxuICAgICAgICBzdGFydEdyaWRSb3c6IGdQb3Mucm93LFxuICAgICAgICBvcmlnUmVjdDogeyAuLi50aGlzLnJlY3QgfSxcbiAgICAgIH07XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5Q2xpY2soKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBDaGVjayBpZiBwb2ludGVyIGlzIGluc2lkZSB0aGUgZW5jbG9zdXJlIGZvciBkcmFnLXRvLW1vdmVcbiAgICBjb25zdCBpbnNpZGUgPVxuICAgICAgZ1Bvcy5jb2wgPj0gdGhpcy5yZWN0LmNvbCAmJlxuICAgICAgZ1Bvcy5jb2wgPD0gdGhpcy5yZWN0LmNvbCArIHRoaXMucmVjdC53ICYmXG4gICAgICBnUG9zLnJvdyA+PSB0aGlzLnJlY3Qucm93ICYmXG4gICAgICBnUG9zLnJvdyA8PSB0aGlzLnJlY3Qucm93ICsgdGhpcy5yZWN0Lmg7XG5cbiAgICBpZiAoaW5zaWRlKSB7XG4gICAgICB0aGlzLmRyYWcgPSB7XG4gICAgICAgIGtpbmQ6ICdtb3ZlJyxcbiAgICAgICAgcG9pbnRlcklkOiBwb2ludGVyLmlkLFxuICAgICAgICBzdGFydEdyaWRDb2w6IGdQb3MuY29sLFxuICAgICAgICBzdGFydEdyaWRSb3c6IGdQb3Mucm93LFxuICAgICAgICBvcmlnUmVjdDogeyAuLi50aGlzLnJlY3QgfSxcbiAgICAgIH07XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5Q2xpY2soKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG9uUG9pbnRlck1vdmUocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycgfHwgdGhpcy5jbGVhcmVkVGhpc0F0dGVtcHQpIHJldHVybjtcblxuICAgIGlmICghdGhpcy5kcmFnKSB7XG4gICAgICBjb25zdCBoID0gdGhpcy5oaXRUZXN0SGFuZGxlKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgIHRoaXMuaG92ZXJlZEhhbmRsZSA9IGg7XG4gICAgICB0aGlzLmlucHV0LnNldERlZmF1bHRDdXJzb3IoaCA/ICdncmFiJyA6ICdkZWZhdWx0Jyk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgaWYgKHBvaW50ZXIuaWQgIT09IHRoaXMuZHJhZy5wb2ludGVySWQpIHJldHVybjtcbiAgICB0aGlzLmlucHV0LnNldERlZmF1bHRDdXJzb3IoJ2dyYWJiaW5nJyk7XG5cbiAgICBjb25zdCBnUG9zID0gc2NyZWVuVG9HcmlkKHRoaXMubGF5b3V0LCBwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgY29uc3QgZENvbCA9IE1hdGgucm91bmQoZ1Bvcy5jb2wgLSB0aGlzLmRyYWcuc3RhcnRHcmlkQ29sKTtcbiAgICBjb25zdCBkUm93ID0gTWF0aC5yb3VuZChnUG9zLnJvdyAtIHRoaXMuZHJhZy5zdGFydEdyaWRSb3cpO1xuICAgIGNvbnN0IG9yaWcgPSB0aGlzLmRyYWcub3JpZ1JlY3Q7XG4gICAgY29uc3QgbWF4QyA9IHRoaXMubGV2ZWwuZ3JpZENvbHM7XG4gICAgY29uc3QgbWF4UiA9IHRoaXMubGV2ZWwuZ3JpZFJvd3M7XG5cbiAgICBsZXQgYzAgPSBvcmlnLmNvbDtcbiAgICBsZXQgcjAgPSBvcmlnLnJvdztcbiAgICBsZXQgYzEgPSBvcmlnLmNvbCArIG9yaWcudztcbiAgICBsZXQgcjEgPSBvcmlnLnJvdyArIG9yaWcuaDtcblxuICAgIGlmICh0aGlzLmRyYWcua2luZCA9PT0gJ21vdmUnKSB7XG4gICAgICBjMCA9IE1hdGgubWF4KDAsIE1hdGgubWluKG1heEMgLSBvcmlnLncsIG9yaWcuY29sICsgZENvbCkpO1xuICAgICAgcjAgPSBNYXRoLm1heCgwLCBNYXRoLm1pbihtYXhSIC0gb3JpZy5oLCBvcmlnLnJvdyArIGRSb3cpKTtcbiAgICAgIGMxID0gYzAgKyBvcmlnLnc7XG4gICAgICByMSA9IHIwICsgb3JpZy5oO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAodGhpcy5kcmFnLmtpbmQuaW5jbHVkZXMoJ3cnKSkge1xuICAgICAgICBjMCA9IE1hdGgubWF4KDAsIE1hdGgubWluKGMxIC0gMSwgb3JpZy5jb2wgKyBkQ29sKSk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5kcmFnLmtpbmQuaW5jbHVkZXMoJ2UnKSkge1xuICAgICAgICBjMSA9IE1hdGgubWluKG1heEMsIE1hdGgubWF4KGMwICsgMSwgb3JpZy5jb2wgKyBvcmlnLncgKyBkQ29sKSk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5kcmFnLmtpbmQuaW5jbHVkZXMoJ24nKSkge1xuICAgICAgICByMCA9IE1hdGgubWF4KDAsIE1hdGgubWluKHIxIC0gMSwgb3JpZy5yb3cgKyBkUm93KSk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy5kcmFnLmtpbmQuaW5jbHVkZXMoJ3MnKSkge1xuICAgICAgICByMSA9IE1hdGgubWluKG1heFIsIE1hdGgubWF4KHIwICsgMSwgb3JpZy5yb3cgKyBvcmlnLmggKyBkUm93KSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgY29uc3QgbncgPSBjMSAtIGMwO1xuICAgIGNvbnN0IG5oID0gcjEgLSByMDtcbiAgICBpZiAoYzAgIT09IHRoaXMucmVjdC5jb2wgfHwgcjAgIT09IHRoaXMucmVjdC5yb3cgfHwgbncgIT09IHRoaXMucmVjdC53IHx8IG5oICE9PSB0aGlzLnJlY3QuaCkge1xuICAgICAgLy8gRG8gbm90IHRyaWdnZXIgbGV2ZWwgY2xlYXIgbWlkLWRyYWc7IHdhaXQgdW50aWwgcG9pbnRlciB1cCBzbyBwbGF5ZXIgY2FuIGFkanVzdCBzbW9vdGhseVxuICAgICAgdGhpcy5zZXRSZWN0KGMwLCByMCwgbncsIG5oLCBmYWxzZSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJVcChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5kcmFnIHx8IHBvaW50ZXIuaWQgIT09IHRoaXMuZHJhZy5wb2ludGVySWQpIHJldHVybjtcbiAgICB0aGlzLmRyYWcgPSBudWxsO1xuICAgIHRoaXMuaW5wdXQuc2V0RGVmYXVsdEN1cnNvcignZGVmYXVsdCcpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSA9PT0gJ3BsYXlpbmcnICYmIHRoaXMuc3RhdHVzLmFsbFZhbGlkICYmICF0aGlzLmNsZWFyZWRUaGlzQXR0ZW1wdCkge1xuICAgICAgdGhpcy50cmlnZ2VyVmljdG9yeUNlbGVicmF0aW9uKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsS2V5Ym9hcmRBbmRHYW1lcGFkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmtleXMgJiYgdGhpcy5rZXlDb29sZG93biA8PSAwKSB7XG4gICAgICBpZiAoUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5cy5yKSkge1xuICAgICAgICB0aGlzLnJlc2V0TGV2ZWwoKTtcbiAgICAgICAgdGhpcy5rZXlDb29sZG93biA9IDAuMjU7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgY29uc3QgbGVmdCA9IHRoaXMua2V5cy5sZWZ0LmlzRG93biB8fCB0aGlzLmtleXMuYS5pc0Rvd247XG4gICAgICBjb25zdCByaWdodCA9IHRoaXMua2V5cy5yaWdodC5pc0Rvd24gfHwgdGhpcy5rZXlzLmQuaXNEb3duO1xuICAgICAgY29uc3QgdXAgPSB0aGlzLmtleXMudXAuaXNEb3duIHx8IHRoaXMua2V5cy53LmlzRG93bjtcbiAgICAgIGNvbnN0IGRvd24gPSB0aGlzLmtleXMuZG93bi5pc0Rvd24gfHwgdGhpcy5rZXlzLnMuaXNEb3duO1xuXG4gICAgICBpZiAobGVmdCB8fCByaWdodCB8fCB1cCB8fCBkb3duKSB7XG4gICAgICAgIGNvbnN0IHJlc2l6ZSA9IHRoaXMua2V5cy5zaGlmdC5pc0Rvd247XG4gICAgICAgIGNvbnN0IGRjID0gKHJpZ2h0ID8gMSA6IDApIC0gKGxlZnQgPyAxIDogMCk7XG4gICAgICAgIGNvbnN0IGRyID0gKGRvd24gPyAxIDogMCkgLSAodXAgPyAxIDogMCk7XG4gICAgICAgIGlmIChyZXNpemUpIHtcbiAgICAgICAgICB0aGlzLnNldFJlY3QodGhpcy5yZWN0LmNvbCwgdGhpcy5yZWN0LnJvdywgdGhpcy5yZWN0LncgKyBkYywgdGhpcy5yZWN0LmggKyBkciwgdHJ1ZSk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zZXRSZWN0KHRoaXMucmVjdC5jb2wgKyBkYywgdGhpcy5yZWN0LnJvdyArIGRyLCB0aGlzLnJlY3QudywgdGhpcy5yZWN0LmgsIHRydWUpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMua2V5Q29vbGRvd24gPSAwLjE2O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgc3VwcG9ydFxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGNvbnN0IHBhZCA9IHBhZHNbMF07XG4gICAgaWYgKHBhZCAmJiB0aGlzLnBhZENvb2xkb3duIDw9IDApIHtcbiAgICAgIGNvbnN0IGF4WCA9IHBhZC5heGVzWzBdID8/IDA7XG4gICAgICBjb25zdCBheFkgPSBwYWQuYXhlc1sxXSA/PyAwO1xuICAgICAgY29uc3QgZGMgPSBheFggPiAwLjUgfHwgcGFkLmJ1dHRvbnNbMTVdPy5wcmVzc2VkID8gMSA6IGF4WCA8IC0wLjUgfHwgcGFkLmJ1dHRvbnNbMTRdPy5wcmVzc2VkID8gLTEgOiAwO1xuICAgICAgY29uc3QgZHIgPSBheFkgPiAwLjUgfHwgcGFkLmJ1dHRvbnNbMTNdPy5wcmVzc2VkID8gMSA6IGF4WSA8IC0wLjUgfHwgcGFkLmJ1dHRvbnNbMTJdPy5wcmVzc2VkID8gLTEgOiAwO1xuICAgICAgY29uc3QgcmVzaXplID0gQm9vbGVhbihwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1s0XT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1s1XT8ucHJlc3NlZCk7XG4gICAgICBpZiAoZGMgIT09IDAgfHwgZHIgIT09IDApIHtcbiAgICAgICAgaWYgKHJlc2l6ZSkge1xuICAgICAgICAgIHRoaXMuc2V0UmVjdCh0aGlzLnJlY3QuY29sLCB0aGlzLnJlY3Qucm93LCB0aGlzLnJlY3QudyArIGRjLCB0aGlzLnJlY3QuaCArIGRyLCB0cnVlKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnNldFJlY3QodGhpcy5yZWN0LmNvbCArIGRjLCB0aGlzLnJlY3Qucm93ICsgZHIsIHRoaXMucmVjdC53LCB0aGlzLnJlY3QuaCwgdHJ1ZSk7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5wYWRDb29sZG93biA9IDAuMTg7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyVmljdG9yeUNlbGVicmF0aW9uKCk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJlZFRoaXNBdHRlbXB0ID0gdHJ1ZTtcbiAgICB0aGlzLmNsZWFyVGltZXIgPSAwLjg1O1xuICAgIHRoaXMuYXVkaW8/LnBsYXlDbGVhcigpO1xuICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiBuYXZpZ2F0b3IudmlicmF0ZSkge1xuICAgICAgbmF2aWdhdG9yLnZpYnJhdGUoMjUpO1xuICAgIH1cblxuICAgIC8vIFNwYXduIGpveWZ1bCBjb25mZXR0aSBidXJzdCBvdmVyIHRoZSBlbmNsb3N1cmVcbiAgICBjb25zdCBjZW50ZXIgPSBncmlkVG9TY3JlZW4oXG4gICAgICB0aGlzLmxheW91dCxcbiAgICAgIHRoaXMucmVjdC5jb2wgKyB0aGlzLnJlY3QudyAqIDAuNSxcbiAgICAgIHRoaXMucmVjdC5yb3cgKyB0aGlzLnJlY3QuaCAqIDAuNVxuICAgICk7XG4gICAgY29uc3QgY29sb3JzID0gWzB4MjZhNjViLCAweGY1OWUwYiwgMHgxNGI4YTYsIDB4ZjQzZjVlLCAweDM4YmRmOCwgMHhmYWNjMTVdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDI7IGkrKykge1xuICAgICAgY29uc3QgYW5nbGUgPSAoTWF0aC5QSSAqIDIgKiBpKSAvIDQyICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogMC4yNTtcbiAgICAgIGNvbnN0IHNwZWVkID0gMTEwICsgTWF0aC5yYW5kb20oKSAqIDE5MDtcbiAgICAgIHRoaXMuY29uZmV0dGkucHVzaCh7XG4gICAgICAgIHg6IGNlbnRlci54ICsgKE1hdGgucmFuZG9tKCkgLSAwLjUpICogNDAsXG4gICAgICAgIHk6IGNlbnRlci55IC0gMTYgKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyMCxcbiAgICAgICAgdng6IE1hdGguY29zKGFuZ2xlKSAqIHNwZWVkLFxuICAgICAgICB2eTogTWF0aC5zaW4oYW5nbGUpICogc3BlZWQgLSAxMzAsXG4gICAgICAgIHJvdDogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgICB2cm90OiAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAxMCxcbiAgICAgICAgc2l6ZTogNSArIE1hdGgucmFuZG9tKCkgKiA1LFxuICAgICAgICBjb2xvcjogY29sb3JzW2kgJSBjb2xvcnMubGVuZ3RoXSxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogMS4xICsgTWF0aC5yYW5kb20oKSAqIDAuNixcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlQ29uZmV0dGkoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmNvbmZldHRpLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy5jb25mZXR0aVtpXTtcbiAgICAgIGMubGlmZSArPSBkdDtcbiAgICAgIGMueCArPSBjLnZ4ICogZHQ7XG4gICAgICBjLnkgKz0gYy52eSAqIGR0O1xuICAgICAgYy52eSArPSAzMjAgKiBkdDtcbiAgICAgIGMucm90ICs9IGMudnJvdCAqIGR0O1xuICAgICAgaWYgKGMubGlmZSA+PSBjLm1heExpZmUpIHtcbiAgICAgICAgdGhpcy5jb25mZXR0aS5zcGxpY2UoaSwgMSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJDb25mZXR0aSgpOiB2b2lkIHtcbiAgICBjb25zdCBnID0gdGhpcy5meEdmeDtcbiAgICBnLmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBjIG9mIHRoaXMuY29uZmV0dGkpIHtcbiAgICAgIGNvbnN0IGFscGhhID0gTWF0aC5tYXgoMCwgMSAtIGMubGlmZSAvIGMubWF4TGlmZSk7XG4gICAgICBnLmZpbGxTdHlsZShjLmNvbG9yLCBhbHBoYSk7XG4gICAgICBnLmZpbGxSZWN0KGMueCAtIGMuc2l6ZSAqIDAuNSwgYy55IC0gYy5zaXplICogMC4zNSwgYy5zaXplLCBjLnNpemUgKiAwLjcpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZW1pdFN0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMuY2FsbGJhY2tzPy5vblN0YXRlQ2hhbmdlKFxuICAgICAgdGhpcy5sZXZlbCxcbiAgICAgIHRoaXMubGV2ZWxJbmRleCxcbiAgICAgIHRoaXMuZ2V0UmVjdCgpLFxuICAgICAgdGhpcy5nZXRTdGF0dXMoKSxcbiAgICAgIHRoaXMuc2NyZWVuTW9kZVxuICAgICk7XG4gIH1cbn1cbiIsICJleHBvcnQgaW50ZXJmYWNlIElzb0xheW91dCB7XG4gIG9yaWdpblg6IG51bWJlcjtcbiAgb3JpZ2luWTogbnVtYmVyO1xuICB0aWxlVzogbnVtYmVyO1xuICB0aWxlSDogbnVtYmVyO1xuICBoYWxmVzogbnVtYmVyO1xuICBoYWxmSDogbnVtYmVyO1xufVxuXG4vKipcbiAqIENvbXB1dGVzIGlzb21ldHJpYyB0aWxlIHNpemUgYW5kIHRvcC1jb3JuZXIgb3JpZ2luIHNvIHRoZSBlbnRpcmUgZ3JpZFxuICogc2l0cyBjbGVhbmx5IGNlbnRlcmVkIGluc2lkZSB0aGUgdmlld3BvcnQgc2FmZSB6b25lIChjbGVhcmluZyB0b3AgSFVEICYgYm90dG9tIHN0cmlwKS5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIGNvbXB1dGVJc29MYXlvdXQoXG4gIHZpZXdXOiBudW1iZXIsXG4gIHZpZXdIOiBudW1iZXIsXG4gIGdyaWRDb2xzOiBudW1iZXIsXG4gIGdyaWRSb3dzOiBudW1iZXJcbik6IElzb0xheW91dCB7XG4gIGNvbnN0IGlzQ29tcGFjdEggPSB2aWV3SCA8IDQ4MDtcbiAgY29uc3QgdG9wUGFkID0gaXNDb21wYWN0SCA/IDYyIDogdmlld1cgPCA1NDAgPyAxMjggOiA5NjtcbiAgY29uc3QgYm90dG9tUGFkID0gaXNDb21wYWN0SCA/IDQyIDogNjY7XG4gIGNvbnN0IHNpZGVQYWQgPSBNYXRoLm1heCgyNCwgdmlld1cgKiAwLjA2KTtcblxuICBjb25zdCBhdmFpbFcgPSBNYXRoLm1heCgyNDAsIHZpZXdXIC0gc2lkZVBhZCAqIDIpO1xuICBjb25zdCBhdmFpbEggPSBNYXRoLm1heCgxODAsIHZpZXdIIC0gdG9wUGFkIC0gYm90dG9tUGFkKTtcblxuICAvLyBBbiBpc29tZXRyaWMgZ3JpZCBvZiAoY29scyB4IHJvd3MpIGhhcyB0b3RhbCBkaWFtb25kIHNwYW46XG4gIC8vIHdpZHRoID0gKGNvbHMgKyByb3dzKSAqIGhhbGZXXG4gIC8vIGhlaWdodCA9IChjb2xzICsgcm93cykgKiBoYWxmSCArIGV4dHJhIHZlcnRpY2FsIGNsZWFyYW5jZSBmb3IgZmVuY2VzL3RyZWVzXG4gIGNvbnN0IHNwYW4gPSBncmlkQ29scyArIGdyaWRSb3dzO1xuICBjb25zdCBtYXhUaWxlV0J5V2lkdGggPSAoYXZhaWxXIC8gc3BhbikgKiAyO1xuICBjb25zdCBtYXhUaWxlV0J5SGVpZ2h0ID0gKChhdmFpbEggKiAwLjg4KSAvIHNwYW4pICogNDtcblxuICBjb25zdCB0aWxlVyA9IE1hdGgubWF4KDM2LCBNYXRoLm1pbig5MiwgTWF0aC5taW4obWF4VGlsZVdCeVdpZHRoLCBtYXhUaWxlV0J5SGVpZ2h0KSkpO1xuICBjb25zdCB0aWxlSCA9IHRpbGVXICogMC41O1xuICBjb25zdCBoYWxmVyA9IHRpbGVXICogMC41O1xuICBjb25zdCBoYWxmSCA9IHRpbGVIICogMC41O1xuXG4gIC8vIENlbnRlciB0aGUgZ3JpZCdzIGJvdW5kaW5nIGJveCBpbnNpZGUgdGhlIHNhZmUgem9uZVxuICAvLyBMZWZ0bW9zdCBjb3JuZXIgaXMgYXQgY29sPTAsIHJvdz1ncmlkUm93cyAtPiB4ID0gb3JpZ2luWCAtIGdyaWRSb3dzICogaGFsZldcbiAgLy8gUmlnaHRtb3N0IGNvcm5lciBpcyBhdCBjb2w9Z3JpZENvbHMsIHJvdz0wIC0+IHggPSBvcmlnaW5YICsgZ3JpZENvbHMgKiBoYWxmV1xuICAvLyBIb3Jpem9udGFsIGNlbnRlciBvZiBkaWFtb25kID0gb3JpZ2luWCArIChncmlkQ29scyAtIGdyaWRSb3dzKSAqIGhhbGZXIC8gMlxuICBjb25zdCBjZW50ZXJYID0gdmlld1cgKiAwLjU7XG4gIGNvbnN0IG9yaWdpblggPSBjZW50ZXJYIC0gKChncmlkQ29scyAtIGdyaWRSb3dzKSAqIGhhbGZXKSAqIDAuNTtcblxuICBjb25zdCB0b3RhbERpYW1vbmRIID0gc3BhbiAqIGhhbGZIO1xuICBjb25zdCBzYWZlQ2VudGVyWSA9IHRvcFBhZCArIGF2YWlsSCAqIDAuNTI7XG4gIGNvbnN0IG9yaWdpblkgPSBzYWZlQ2VudGVyWSAtIHRvdGFsRGlhbW9uZEggKiAwLjU7XG5cbiAgcmV0dXJuIHsgb3JpZ2luWCwgb3JpZ2luWSwgdGlsZVcsIHRpbGVILCBoYWxmVywgaGFsZkggfTtcbn1cblxuLyoqXG4gKiBDb252ZXJ0cyBjb250aW51b3VzIGlzb21ldHJpYyBncmlkIGNvb3JkaW5hdGVzIChjb2wsIHJvdykgdG8gc2NyZWVuIHBpeGVscy5cbiAqIFRpbGUgKGMsIHIpIGhhcyBjb3JuZXJzIChjLCByKSwgKGMrMSwgciksIChjKzEsIHIrMSksIChjLCByKzEpLlxuICovXG5leHBvcnQgZnVuY3Rpb24gZ3JpZFRvU2NyZWVuKFxuICBsYXlvdXQ6IElzb0xheW91dCxcbiAgY29sOiBudW1iZXIsXG4gIHJvdzogbnVtYmVyXG4pOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICByZXR1cm4ge1xuICAgIHg6IGxheW91dC5vcmlnaW5YICsgKGNvbCAtIHJvdykgKiBsYXlvdXQuaGFsZlcsXG4gICAgeTogbGF5b3V0Lm9yaWdpblkgKyAoY29sICsgcm93KSAqIGxheW91dC5oYWxmSCxcbiAgfTtcbn1cblxuLyoqXG4gKiBDb252ZXJ0cyBzY3JlZW4gcGl4ZWwgY29vcmRpbmF0ZXMgKHgsIHkpIGJhY2sgdG8gY29udGludW91cyBncmlkIGNvb3JkaW5hdGVzIChjb2wsIHJvdykuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzY3JlZW5Ub0dyaWQoXG4gIGxheW91dDogSXNvTGF5b3V0LFxuICB4OiBudW1iZXIsXG4gIHk6IG51bWJlclxuKTogeyBjb2w6IG51bWJlcjsgcm93OiBudW1iZXIgfSB7XG4gIGNvbnN0IGR4ID0gKHggLSBsYXlvdXQub3JpZ2luWCkgLyBsYXlvdXQuaGFsZlc7XG4gIGNvbnN0IGR5ID0gKHkgLSBsYXlvdXQub3JpZ2luWSkgLyBsYXlvdXQuaGFsZkg7XG4gIHJldHVybiB7XG4gICAgY29sOiAoZHggKyBkeSkgKiAwLjUsXG4gICAgcm93OiAoZHkgLSBkeCkgKiAwLjUsXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgTEVWRUxTIH0gZnJvbSAnLi9sZXZlbHMnO1xuaW1wb3J0IHR5cGUgeyBDb25zdHJhaW50U3RhdHVzLCBFbmNsb3N1cmVSZWN0LCBMZXZlbERlZiwgU2NyZWVuTW9kZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVJSGFuZGxlcnMge1xuICBvblN0YXJ0R2FtZTogKCkgPT4gdm9pZDtcbiAgb25TZWxlY3RMZXZlbDogKGluZGV4OiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uTmV4dExldmVsOiAoKSA9PiB2b2lkO1xuICBvblJlcGxheUxldmVsOiAoKSA9PiB2b2lkO1xuICBvblJlc2V0OiAoKSA9PiB2b2lkO1xuICBvblRvZ2dsZU11dGU6ICgpID0+IGJvb2xlYW47XG4gIG9uUmVwbGF5QWxsOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgUGFya1VJIHtcbiAgcHJpdmF0ZSB1aUxheWVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VpLWxheWVyJykhO1xuICBwcml2YXRlIHRpdGxlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1vdmVybGF5JykhO1xuICBwcml2YXRlIGNsZWFyT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGVhci1vdmVybGF5JykhO1xuICBwcml2YXRlIGxldmVsc092ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGV2ZWxzLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgdmljdG9yeU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmljdG9yeS1vdmVybGF5JykhO1xuICBwcml2YXRlIGhpbnRUb2FzdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoaW50LXRvYXN0JykhO1xuXG4gIHByaXZhdGUgaHVkTGV2ZWxCYWRnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtbGV2ZWwtYmFkZ2UnKSE7XG4gIHByaXZhdGUgaHVkTGV2ZWxOYW1lID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sZXZlbC1uYW1lJykhO1xuICBwcml2YXRlIGh1ZExldmVsU3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1sZXZlbC1zdWInKSE7XG5cbiAgcHJpdmF0ZSBtZXRyaWNBcmVhID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21ldHJpYy1hcmVhJykhO1xuICBwcml2YXRlIGh1ZEFyZWFWYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWFyZWEtdmFsJykhO1xuICBwcml2YXRlIGh1ZEFyZWFGb3JtdWxhID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1hcmVhLWZvcm11bGEnKSE7XG5cbiAgcHJpdmF0ZSBtZXRyaWNQZXJpbSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtZXRyaWMtcGVyaW0nKSE7XG4gIHByaXZhdGUgaHVkUGVyaW1Hb2FsTGFiZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBlcmltLWdvYWwtbGFiZWwnKSE7XG4gIHByaXZhdGUgaHVkUGVyaW1WYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBlcmltLXZhbCcpITtcbiAgcHJpdmF0ZSBodWRQZXJpbUZvcm11bGEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXBlcmltLWZvcm11bGEnKSE7XG5cbiAgcHJpdmF0ZSBjb25zdHJhaW50U3RyaXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY29uc3RyYWludC1zdHJpcCcpITtcbiAgcHJpdmF0ZSBjb250cm9sSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9sLWhpbnQnKSE7XG4gIHByaXZhdGUgYnRuTXV0ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbXV0ZScpITtcblxuICBwcml2YXRlIGNsZWFyVGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xlYXItdGl0bGUnKSE7XG4gIHByaXZhdGUgY2xlYXJBcmVhVmFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NsZWFyLWFyZWEtdmFsJykhO1xuICBwcml2YXRlIGNsZWFyUGVyaW1WYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnY2xlYXItcGVyaW0tdmFsJykhO1xuICBwcml2YXRlIGNsZWFySW5zaWdodCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjbGVhci1pbnNpZ2h0JykhO1xuICBwcml2YXRlIGxldmVsc0dyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbGV2ZWxzLWdyaWQnKSE7XG5cbiAgcHJpdmF0ZSBjdXJyZW50TGV2ZWw6IExldmVsRGVmID0gTEVWRUxTWzBdO1xuICBwcml2YXRlIGN1cnJlbnRMZXZlbEluZGV4ID0gMDtcbiAgcHJpdmF0ZSBjbGVhcmVkSWRzID0gbmV3IFNldDxudW1iZXI+KCk7XG4gIHByaXZhdGUgaGludFRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBjb25zdHJ1Y3Rvcihwcml2YXRlIGhhbmRsZXJzOiBVSUhhbmRsZXJzKSB7XG4gICAgLy8gRGV2aWNlLWF3YXJlIGNvbnRyb2wgaGludCBjb3B5XG4gICAgY29uc3QgaXNDb2Fyc2UgPSB3aW5kb3cubWF0Y2hNZWRpYT8uKCcocG9pbnRlcjogY29hcnNlKScpLm1hdGNoZXM7XG4gICAgaWYgKGlzQ29hcnNlKSB7XG4gICAgICB0aGlzLmNvbnRyb2xIaW50LnRleHRDb250ZW50ID0gJ0RyYWcgaGFuZGxlcyB0byByZXNpemUgXHUyMDIyIERyYWcgaW5zaWRlIHRvIG1vdmUnO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmNvbnRyb2xIaW50LnRleHRDb250ZW50ID0gJ0RyYWcgaGFuZGxlcyB0byByZXNpemUgXHUyMDIyIERyYWcgaW5zaWRlIHRvIG1vdmUgKG9yIEFycm93cyArIFNoaWZ0KSc7XG4gICAgfVxuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25TdGFydEdhbWUoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdGl0bGUtbGV2ZWxzJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5vcGVuTGV2ZWxzTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbGV2ZWxzJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5vcGVuTGV2ZWxzTW9kYWwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY2xvc2UtbGV2ZWxzJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbG9zZUxldmVsc01vZGFsKCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhpbnQnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNob3dIaW50KHRoaXMuY3VycmVudExldmVsLmhpbnQpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXNldCcpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25SZXNldCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSB0aGlzLmhhbmRsZXJzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5zZXRNdXRlZFZpc3VhbChtdXRlZCk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW5leHQtbGV2ZWwnKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNsZWFyT3ZlcmxheS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMuaGFuZGxlcnMub25OZXh0TGV2ZWwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVwbGF5LWxldmVsJykhLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jbGVhck92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmhhbmRsZXJzLm9uUmVwbGF5TGV2ZWwoKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdmljdG9yeS1yZXBsYXknKSEuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnZpY3RvcnlPdmVybGF5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5oYW5kbGVycy5vblJlcGxheUFsbCgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi12aWN0b3J5LWxldmVscycpIS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMudmljdG9yeU92ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLm9wZW5MZXZlbHNNb2RhbCgpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHNldENsZWFyZWRJZHMoaWRzOiBudW1iZXJbXSk6IHZvaWQge1xuICAgIHRoaXMuY2xlYXJlZElkcyA9IG5ldyBTZXQoaWRzKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRNdXRlZFZpc3VhbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ011dGVkJyA6ICdTRlggT24nO1xuICB9XG5cbiAgcHVibGljIHN5bmMoXG4gICAgbGV2ZWw6IExldmVsRGVmLFxuICAgIGxldmVsSW5kZXg6IG51bWJlcixcbiAgICByZWN0OiBFbmNsb3N1cmVSZWN0LFxuICAgIHN0YXR1czogQ29uc3RyYWludFN0YXR1cyxcbiAgICBzY3JlZW46IFNjcmVlbk1vZGVcbiAgKTogdm9pZCB7XG4gICAgdGhpcy5jdXJyZW50TGV2ZWwgPSBsZXZlbDtcbiAgICB0aGlzLmN1cnJlbnRMZXZlbEluZGV4ID0gbGV2ZWxJbmRleDtcblxuICAgIC8vIFNob3cvaGlkZSBvdmVybGF5c1xuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiAhPT0gJ3RpdGxlJyk7XG4gICAgdGhpcy51aUxheWVyLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNjcmVlbiA9PT0gJ3RpdGxlJyk7XG4gICAgdGhpcy5jbGVhck92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAnbGV2ZWxjbGVhcicpO1xuICAgIHRoaXMudmljdG9yeU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc2NyZWVuICE9PSAndmljdG9yeScpO1xuXG4gICAgLy8gSGVhZGVyXG4gICAgdGhpcy5odWRMZXZlbEJhZGdlLnRleHRDb250ZW50ID0gYExWTCAke2xldmVsSW5kZXggKyAxfS8ke0xFVkVMUy5sZW5ndGh9YDtcbiAgICB0aGlzLmh1ZExldmVsTmFtZS50ZXh0Q29udGVudCA9IGxldmVsLm5hbWU7XG4gICAgdGhpcy5odWRMZXZlbFN1Yi50ZXh0Q29udGVudCA9IGxldmVsLnN1YnRpdGxlO1xuXG4gICAgLy8gQXJlYSBNZXRyaWNcbiAgICB0aGlzLmh1ZEFyZWFWYWwudGV4dENvbnRlbnQgPSBgJHtzdGF0dXMuYXJlYX0gLyAke2xldmVsLnRhcmdldEFyZWF9IHNxYDtcbiAgICB0aGlzLmh1ZEFyZWFGb3JtdWxhLnRleHRDb250ZW50ID0gYCR7cmVjdC53fSBcdTAwRDcgJHtyZWN0Lmh9ID0gJHtzdGF0dXMuYXJlYX1gO1xuICAgIHRoaXMubWV0cmljQXJlYS5jbGFzc0xpc3QucmVtb3ZlKCdvaycsICd3YXJuJywgJ2JhZCcpO1xuICAgIHRoaXMubWV0cmljQXJlYS5jbGFzc0xpc3QuYWRkKHN0YXR1cy5hcmVhTWF0Y2ggPyAnb2snIDogJ3dhcm4nKTtcblxuICAgIC8vIFBlcmltZXRlciBNZXRyaWNcbiAgICBjb25zdCBnb2FsT3AgPSBsZXZlbC5wZXJpbWV0ZXJHb2FsVHlwZSA9PT0gJ21pbicgPyAnXHUyMjY0JyA6ICdcdTIyNjUnO1xuICAgIGNvbnN0IGdvYWxOYW1lID0gbGV2ZWwucGVyaW1ldGVyR29hbFR5cGUgPT09ICdtaW4nID8gJ1Nob3J0ZXN0IEZlbmNlJyA6ICdMb25nZXN0IEZlbmNlJztcbiAgICB0aGlzLmh1ZFBlcmltR29hbExhYmVsLnRleHRDb250ZW50ID0gZ29hbE5hbWU7XG4gICAgdGhpcy5odWRQZXJpbVZhbC50ZXh0Q29udGVudCA9IGAke3N0YXR1cy5wZXJpbWV0ZXJ9ICgke2dvYWxPcH0gJHtsZXZlbC5wZXJpbWV0ZXJUYXJnZXR9KWA7XG4gICAgdGhpcy5odWRQZXJpbUZvcm11bGEudGV4dENvbnRlbnQgPSBgMiBcdTAwRDcgKCR7cmVjdC53fSArICR7cmVjdC5ofSkgPSAke3N0YXR1cy5wZXJpbWV0ZXJ9YDtcbiAgICB0aGlzLm1ldHJpY1BlcmltLmNsYXNzTGlzdC5yZW1vdmUoJ29rJywgJ3dhcm4nLCAnYmFkJyk7XG4gICAgaWYgKHN0YXR1cy5hcmVhTWF0Y2ggJiYgc3RhdHVzLnBlcmltZXRlck1hdGNoKSB7XG4gICAgICB0aGlzLm1ldHJpY1BlcmltLmNsYXNzTGlzdC5hZGQoJ29rJyk7XG4gICAgfSBlbHNlIGlmIChzdGF0dXMucGVyaW1ldGVyTWF0Y2gpIHtcbiAgICAgIHRoaXMubWV0cmljUGVyaW0uY2xhc3NMaXN0LmFkZCgnd2FybicpO1xuICAgIH1cblxuICAgIC8vIER5bmFtaWMgU3BhdGlhbCBDb25zdHJhaW50IENoaXBzXG4gICAgY29uc3QgY2hpcHM6IEFycmF5PHsgdGV4dDogc3RyaW5nOyBzdGF0ZTogJ29rJyB8ICd3YXJuJyB8ICdiYWQnIH0+ID0gW107XG5cbiAgICBpZiAobGV2ZWwuYm9hcmR3YWxrLmxlbmd0aCA+IDApIHtcbiAgICAgIGNoaXBzLnB1c2goe1xuICAgICAgICB0ZXh0OiBzdGF0dXMuYm9hcmR3YWxrQ2xlYXIgPyAnQm9hcmR3YWxrIENsZWFyJyA6ICdPZmYgQm9hcmR3YWxrIScsXG4gICAgICAgIHN0YXRlOiBzdGF0dXMuYm9hcmR3YWxrQ2xlYXIgPyAnb2snIDogJ2JhZCcsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBpZiAobGV2ZWwudmlld2luZ0RlY2tzLmxlbmd0aCA+IDApIHtcbiAgICAgIGNvbnN0IGxhYmVsID1cbiAgICAgICAgbGV2ZWwudmlld2luZ0RlY2tzLmxlbmd0aCA9PT0gMVxuICAgICAgICAgID8gc3RhdHVzLnZpZXdpbmdEZWNrc1RvdWNoZWRcbiAgICAgICAgICAgID8gJ1ZpZXdpbmcgRGVjayBDb25uZWN0ZWQnXG4gICAgICAgICAgICA6ICdUb3VjaCBWaWV3aW5nIERlY2snXG4gICAgICAgICAgOiBgVmlld2luZyBEZWNrczogJHtzdGF0dXMudG91Y2hlZERlY2tDb3VudH0vJHtzdGF0dXMudG90YWxEZWNrQ291bnR9YDtcbiAgICAgIGNoaXBzLnB1c2goe1xuICAgICAgICB0ZXh0OiBsYWJlbCxcbiAgICAgICAgc3RhdGU6IHN0YXR1cy52aWV3aW5nRGVja3NUb3VjaGVkID8gJ29rJyA6ICd3YXJuJyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIGlmIChsZXZlbC5zaGFkZVRpbGVzLmxlbmd0aCA+IDApIHtcbiAgICAgIGNoaXBzLnB1c2goe1xuICAgICAgICB0ZXh0OiBzdGF0dXMuc2hhZGVJbmNsdWRlZCA/ICdDb29sIFNoYWRlIEluY2x1ZGVkJyA6ICdJbmNsdWRlIFNoYWRlIFRyZWUnLFxuICAgICAgICBzdGF0ZTogc3RhdHVzLnNoYWRlSW5jbHVkZWQgPyAnb2snIDogJ3dhcm4nLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgaWYgKGxldmVsLmhlYXR3YXZlVGlsZXMubGVuZ3RoID4gMCkge1xuICAgICAgY2hpcHMucHVzaCh7XG4gICAgICAgIHRleHQ6IHN0YXR1cy5oZWF0d2F2ZUNsZWFyID8gJ0hlYXR3YXZlIEF2b2lkZWQnIDogJ0F2b2lkIEhlYXR3YXZlIScsXG4gICAgICAgIHN0YXRlOiBzdGF0dXMuaGVhdHdhdmVDbGVhciA/ICdvaycgOiAnYmFkJyxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuY29uc3RyYWludFN0cmlwLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgY2hpcCBvZiBjaGlwcykge1xuICAgICAgY29uc3QgZWwgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGVsLmNsYXNzTmFtZSA9IGBydWxlLWNoaXAgJHtjaGlwLnN0YXRlfWA7XG4gICAgICBlbC5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJydWxlLWRvdFwiPjwvc3Bhbj48c3Bhbj4ke2NoaXAudGV4dH08L3NwYW4+YDtcbiAgICAgIHRoaXMuY29uc3RyYWludFN0cmlwLmFwcGVuZENoaWxkKGVsKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd0xldmVsQ2xlYXIobGV2ZWw6IExldmVsRGVmLCByZWN0OiBFbmNsb3N1cmVSZWN0LCBzdGF0dXM6IENvbnN0cmFpbnRTdGF0dXMpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyVGl0bGUudGV4dENvbnRlbnQgPSBsZXZlbC5uYW1lO1xuICAgIHRoaXMuY2xlYXJBcmVhVmFsLnRleHRDb250ZW50ID0gYCR7cmVjdC53fSBcdTAwRDcgJHtyZWN0Lmh9ID0gJHtzdGF0dXMuYXJlYX1gO1xuICAgIHRoaXMuY2xlYXJQZXJpbVZhbC50ZXh0Q29udGVudCA9IGAke3N0YXR1cy5wZXJpbWV0ZXJ9IHVuaXRzYDtcbiAgICB0aGlzLmNsZWFySW5zaWdodC50ZXh0Q29udGVudCA9IGxldmVsLm1hdGhJbnNpZ2h0O1xuICB9XG5cbiAgcHVibGljIG9wZW5MZXZlbHNNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsc0dyaWQuaW5uZXJIVE1MID0gJyc7XG4gICAgTEVWRUxTLmZvckVhY2goKGx2bCwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBjbGVhcmVkID0gdGhpcy5jbGVhcmVkSWRzLmhhcyhsdmwuaWQpO1xuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYGxldmVsLWNhcmQtYnRuJHtpZHggPT09IHRoaXMuY3VycmVudExldmVsSW5kZXggPyAnIGN1cnJlbnQnIDogJyd9JHtcbiAgICAgICAgY2xlYXJlZCA/ICcgY2xlYXJlZCcgOiAnJ1xuICAgICAgfWA7XG4gICAgICBjb25zdCBnb2FsT3AgPSBsdmwucGVyaW1ldGVyR29hbFR5cGUgPT09ICdtaW4nID8gJ1x1MjI2NCcgOiAnXHUyMjY1JztcbiAgICAgIGJ0bi5pbm5lckhUTUwgPSBgXG4gICAgICAgIDxkaXYgY2xhc3M9XCJsZXZlbC1jYXJkLXRvcFwiPlxuICAgICAgICAgIDxzcGFuPiR7aWR4ICsgMX0uICR7bHZsLm5hbWV9PC9zcGFuPlxuICAgICAgICAgIDxzcGFuIGNsYXNzPVwic3Rhci1iYWRnZVwiPiR7Y2xlYXJlZCA/ICdcdTI2MDUgQ2xlYXJlZCcgOiAnJ308L3NwYW4+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwibGV2ZWwtY2FyZC1tZXRhXCI+QXJlYSAke2x2bC50YXJnZXRBcmVhfSBcdTIwMjIgRmVuY2UgJHtnb2FsT3B9ICR7bHZsLnBlcmltZXRlclRhcmdldH0gXHUyMDIyICR7bHZsLnN1YnRpdGxlfTwvZGl2PlxuICAgICAgYDtcbiAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5jbG9zZUxldmVsc01vZGFsKCk7XG4gICAgICAgIHRoaXMuaGFuZGxlcnMub25TZWxlY3RMZXZlbChpZHgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLmxldmVsc0dyaWQuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICB9KTtcbiAgICB0aGlzLmxldmVsc092ZXJsYXkuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgY2xvc2VMZXZlbHNNb2RhbCgpOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsc092ZXJsYXkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd0hpbnQodGV4dDogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy5oaW50VG9hc3QudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMuaGludFRvYXN0LmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIGlmICh0aGlzLmhpbnRUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmhpbnRUaW1lcik7XG4gICAgfVxuICAgIHRoaXMuaGludFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy5oaW50VG9hc3QuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmhpbnRUaW1lciA9IG51bGw7XG4gICAgfSwgNTIwMCk7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCLE1BQUFBLGlCQUFtQjs7O0FDNERuQixNQUFNLDBCQUEwQjtBQUdoQyxNQUFNLG1CQUFtQixvQkFBSSxRQUEyQjtBQUV4RCxXQUFTLGdCQUE4QztBQUNyRCxXQUFRLFdBQStDO0FBQUEsRUFDekQ7QUFFQSxXQUFTLGdCQUNQLFNBQ0EsSUFDWTtBQUNaLFFBQUksaUJBQWlCLElBQUksT0FBTyxHQUFHO0FBQ2pDLGFBQU8sUUFBUSxPQUFPLElBQUksTUFBTSx3QkFBd0IsQ0FBQztBQUFBLElBQzNEO0FBQ0EsV0FBTyxJQUFJLFFBQVcsQ0FBQyxTQUFTLFdBQVc7QUFDekMsVUFBSSxVQUFVO0FBQ2QsWUFBTSxRQUFRLFdBQVcsTUFBTTtBQUM3QixZQUFJLFFBQVM7QUFDYixrQkFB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QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLG9CQUFVLGVBQWUsRUFBRTtBQUFBLFFBQzdCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLGFBQUssTUFBTSxNQUFNLFdBQVc7QUFBQSxNQUM5QjtBQUFBLE1BQ0EsU0FBUztBQUNQLGFBQUssTUFBTSxPQUFPLFdBQVc7QUFBQSxNQUMvQjtBQUFBLE1BQ0EsWUFBWTtBQUNWLGNBQU0sa0JBQWtCO0FBQ3hCLGtCQUFVLFVBQVUsU0FBUyxtQkFBbUIsU0FBUztBQUFBLE1BQzNEO0FBQUEsTUFDQSxVQUFVLE9BQWU7QUFDdkIsa0JBQVUsVUFBVSxPQUFPLFNBQVM7QUFBQSxNQUN0QztBQUFBLE1BQ0EsUUFBUSxLQUFhLEtBQWEsR0FBVyxHQUFXO0FBQ3RELGtCQUFVLFFBQVEsS0FBSyxLQUFLLEdBQUcsR0FBRyxJQUFJO0FBQUEsTUFDeEM7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiciIsICJQaGFzZXIiXQp9Cg==
