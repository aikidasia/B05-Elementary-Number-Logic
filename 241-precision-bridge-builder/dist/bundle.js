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

  // ../tmp/pf-build-phaser-shim-yzTbz7/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-yzTbz7/phaser-global-shim.cjs"(exports, module) {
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
  async function deleteState(key) {
    const storage = getPillowfort()?.storage;
    if (storage?.delete) {
      try {
        await callHostStorage(storage, () => storage.delete(key));
        return;
      } catch {
      }
    }
    try {
      globalThis.localStorage?.removeItem(key);
    } catch {
    }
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
    bgm: "assets/audio/workshop_bgm.mp3",
    snap: "assets/audio/rail_snap.wav",
    annex: "assets/audio/annex_zero.wav",
    click: "assets/audio/ui_click.wav",
    laser: "assets/audio/laser_weld.wav",
    success: "assets/audio/success_chime.wav",
    buckle: "assets/audio/buckle_fail.wav",
    rumble: "assets/audio/truck_rumble.wav",
    alert: "assets/audio/hazard_alert.wav"
  };
  var WorkshopAudio = class {
    mgr;
    loaded = false;
    loadPromise = null;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "precision_bridge_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async unlockAndStartBgm() {
      await this.mgr.unlock();
      if (!this.loaded) {
        if (!this.loadPromise) {
          this.loadPromise = this.mgr.load(TRACKS).then(() => {
            this.loaded = true;
          });
        }
        await this.loadPromise;
      }
      if (!this.bgmStarted && this.loaded) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    safePlay(key, opts) {
      if (!this.loaded) return;
      this.mgr.playSfx(key, opts);
    }
    playSnap() {
      this.safePlay("snap", { volume: 0.78, jitter: 0.05 });
    }
    playAnnex() {
      this.safePlay("annex", { volume: 0.72, jitter: 0.04 });
    }
    playClick() {
      this.safePlay("click", { volume: 0.52, jitter: 0.05 });
    }
    playLaserWeld() {
      this.safePlay("laser", { volume: 0.8 });
    }
    playSuccess() {
      this.safePlay("success", { volume: 0.82 });
    }
    playBuckle() {
      this.safePlay("buckle", { volume: 0.85 });
    }
    playTruckRumble() {
      this.safePlay("rumble", { volume: 0.65 });
    }
    playHazardAlert() {
      this.safePlay("alert", { volume: 0.6 });
    }
  };

  // src/jobs.ts
  var SHIFTS = [
    {
      shiftNumber: 1,
      name: "West Approach",
      subtitle: "Align decimal points & annex trailing zeros.",
      hazards: [],
      jobs: [
        {
          id: "s1-1",
          shift: 1,
          spanIndex: 1,
          op: "+",
          termAStr: "12.4",
          termBStr: "3.75",
          initOffsetA: -1,
          initOffsetB: 1,
          baseReward: 100
        },
        {
          id: "s1-2",
          shift: 1,
          spanIndex: 2,
          op: "-",
          termAStr: "9.6",
          termBStr: "4.25",
          initOffsetA: 1,
          initOffsetB: -1,
          baseReward: 110
        },
        {
          id: "s1-3",
          shift: 1,
          spanIndex: 3,
          op: "+",
          termAStr: "14.8",
          termBStr: "5.36",
          initOffsetA: -1,
          initOffsetB: 1,
          baseReward: 120
        }
      ]
    },
    {
      shiftNumber: 2,
      name: "Sunbaked Arch",
      subtitle: "Watch for Thermal Expansion shifting strut lengths!",
      hazards: ["thermal"],
      jobs: [
        {
          id: "s2-1",
          shift: 2,
          spanIndex: 1,
          op: "+",
          termAStr: "11.5",
          termBStr: "6.48",
          initOffsetA: 1,
          initOffsetB: -1,
          thermalDriftHundredths: 15,
          thermalTempLabel: "+12\xB0C",
          baseReward: 130
        },
        {
          id: "s2-2",
          shift: 2,
          spanIndex: 2,
          op: "-",
          termAStr: "18.5",
          termBStr: "6.28",
          initOffsetA: -1,
          initOffsetB: 1,
          thermalDriftHundredths: -10,
          thermalTempLabel: "-8\xB0C",
          baseReward: 140
        },
        {
          id: "s2-3",
          shift: 2,
          spanIndex: 3,
          op: "+",
          termAStr: "15.75",
          termBStr: "8.6",
          initOffsetA: 1,
          initOffsetB: -1,
          thermalDriftHundredths: 20,
          thermalTempLabel: "+16\xB0C",
          baseReward: 150
        }
      ]
    },
    {
      shiftNumber: 3,
      name: "Freight Viaduct",
      subtitle: "Passing freight trucks trigger Vibration Shocks & High Winds.",
      hazards: ["vibration", "wind"],
      jobs: [
        {
          id: "s3-1",
          shift: 3,
          spanIndex: 1,
          op: "-",
          termAStr: "21.4",
          termBStr: "7.85",
          initOffsetA: -1,
          initOffsetB: 1,
          baseReward: 150
        },
        {
          id: "s3-2",
          shift: 3,
          spanIndex: 2,
          op: "+",
          termAStr: "13.9",
          termBStr: "9.47",
          initOffsetA: 1,
          initOffsetB: -1,
          baseReward: 160
        },
        {
          id: "s3-3",
          shift: 3,
          spanIndex: 3,
          op: "-",
          termAStr: "25.2",
          termBStr: "8.64",
          initOffsetA: -1,
          initOffsetB: 1,
          baseReward: 170
        }
      ]
    },
    {
      shiftNumber: 4,
      name: "Night Shift Surge",
      subtitle: "Power Surges dim the bay \u2014 track your arc-welder torch!",
      hazards: ["surge", "thermal"],
      jobs: [
        {
          id: "s4-1",
          shift: 4,
          spanIndex: 1,
          op: "+",
          termAStr: "16.8",
          termBStr: "12.55",
          initOffsetA: 1,
          initOffsetB: -1,
          thermalDriftHundredths: 10,
          thermalTempLabel: "+9\xB0C",
          baseReward: 180
        },
        {
          id: "s4-2",
          shift: 4,
          spanIndex: 2,
          op: "-",
          termAStr: "24.0",
          termBStr: "9.36",
          initOffsetA: -1,
          initOffsetB: 1,
          thermalDriftHundredths: -15,
          thermalTempLabel: "-11\xB0C",
          baseReward: 190
        },
        {
          id: "s4-3",
          shift: 4,
          spanIndex: 3,
          op: "+",
          termAStr: "19.45",
          termBStr: "14.8",
          initOffsetA: 1,
          initOffsetB: -1,
          thermalDriftHundredths: 25,
          thermalTempLabel: "+18\xB0C",
          baseReward: 200
        }
      ]
    },
    {
      shiftNumber: 5,
      name: "Center Master Span",
      subtitle: "Full canyon conditions: Thermal, Vibration, Surge & Wind!",
      hazards: ["thermal", "vibration", "surge", "wind"],
      jobs: [
        {
          id: "s5-1",
          shift: 5,
          spanIndex: 1,
          op: "-",
          termAStr: "30.5",
          termBStr: "14.78",
          initOffsetA: -1,
          initOffsetB: 1,
          thermalDriftHundredths: 12,
          thermalTempLabel: "+10\xB0C",
          baseReward: 210
        },
        {
          id: "s5-2",
          shift: 5,
          spanIndex: 2,
          op: "+",
          termAStr: "22.6",
          termBStr: "18.95",
          initOffsetA: 1,
          initOffsetB: -1,
          thermalDriftHundredths: -20,
          thermalTempLabel: "-14\xB0C",
          baseReward: 225
        },
        {
          id: "s5-3",
          shift: 5,
          spanIndex: 3,
          op: "-",
          termAStr: "40.0",
          termBStr: "16.47",
          initOffsetA: -1,
          initOffsetB: 1,
          thermalDriftHundredths: 15,
          thermalTempLabel: "+13\xB0C",
          baseReward: 250
        }
      ]
    }
  ];
  function parseHundredths(str) {
    const clean = str.trim();
    const neg = clean.startsWith("-");
    const body = neg ? clean.slice(1) : clean;
    const [wholePart = "0", fracPart = ""] = body.split(".");
    const whole = parseInt(wholePart || "0", 10);
    const fracPadded = (fracPart + "00").slice(0, 2);
    const frac = parseInt(fracPadded, 10);
    const total = whole * 100 + frac;
    return neg ? -total : total;
  }
  function formatHundredths(h, keepTrailingZero = true) {
    const neg = h < 0;
    const abs = Math.abs(Math.round(h));
    const whole = Math.floor(abs / 100);
    const frac = abs % 100;
    const fracStr = frac.toString().padStart(2, "0");
    const raw = `${neg ? "-" : ""}${whole}.${fracStr}`;
    if (!keepTrailingZero && fracStr.endsWith("0")) {
      return `${neg ? "-" : ""}${whole}.${fracStr[0]}`;
    }
    return raw;
  }
  function computeTargetHundredths(job, appliedDriftHundredths) {
    const a = parseHundredths(job.termAStr) + appliedDriftHundredths;
    const b = parseHundredths(job.termBStr);
    return job.op === "+" ? a + b : a - b;
  }
  var UPGRADE_SPECS = [
    {
      key: "calibration",
      name: "Precision Calibration",
      description: "Widens laser cutter safety tolerance margin while keeping Perfect Weld bonuses.",
      costs: [140, 240, 360],
      levelLabels: ["\xB10.00 m", "\xB10.01 m", "\xB10.02 m", "\xB10.03 m"]
    },
    {
      key: "clamps",
      name: "Automated Clamps",
      description: "Faster magnetic rail lock; Lv 2 auto-clamps Row A, Lv 3 auto-clamps both rows.",
      costs: [120, 220, 340],
      levelLabels: ["Manual", "Fast Snap", "Auto Row A", "Full Auto"]
    },
    {
      key: "workbench",
      name: "Reinforced Workbench",
      description: "Heavy damping insulation that suppresses freight truck vibration shock interference.",
      costs: [130, 230, 350],
      levelLabels: ["0% Damp", "35% Damp", "65% Damp", "90% Damp"]
    }
  ];

  // src/scenes/BridgeScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());
  var BridgeScene = class extends import_phaser.default.Scene {
    bg;
    gridGfx;
    trussGfx;
    fxGfx;
    thermalOverlay;
    surgeMaskGfx;
    workbenchSprite;
    fabricatorSprite;
    testTruck;
    freightTruck;
    calloutText;
    spanLabelText;
    scraps = [];
    sparks = [];
    callbacks = {};
    completedSpans = 0;
    // 0..3 in current shift
    activeSpanIdx = 0;
    activeHazards = /* @__PURE__ */ new Set();
    // Geometry metrics updated on resize
    bridgeStartX = 480;
    bridgeEndX = 1220;
    deckY = 340;
    trussHeight = 105;
    lowerDeckY = 560;
    wbX = 240;
    wbY = 390;
    // Dynamic animation state
    elapsed = 0;
    surgeActive = false;
    surgeAlpha = 0;
    surgeTimer = 0;
    thermalGlowColor = null;
    thermalGlowAlpha = 0;
    freightTimer = 5.5;
    freightActive = false;
    freightShockSent = false;
    vibrationDamping = 0;
    laserTimer = 0;
    pointerX = 640;
    pointerY = 360;
    // Installed strut visualization state for current test
    installedState = "pending";
    installedDiffMeters = 0;
    testPhase = "idle";
    testTimer = 0;
    currentOutcome = null;
    onTestCompleteCb = null;
    truckFailTriggered = false;
    handleResizeBound = () => this.layoutScene();
    constructor() {
      super("BridgeScene");
    }
    setCallbacks(cb) {
      this.callbacks = cb;
    }
    preload() {
      this.load.image("bg_drafting", "assets/backgrounds/drafting_bridge_bg.png");
      this.load.image("fabricator", "assets/sprites/fabricator.png");
      this.load.image("workbench", "assets/sprites/workbench_station.png");
      this.load.image("test_truck", "assets/sprites/test_truck.png");
      this.load.image("freight_truck", "assets/sprites/freight_truck.png");
    }
    create() {
      this.elapsed = 0;
      this.scraps = [];
      this.sparks = [];
      this.installedState = "pending";
      this.testPhase = "idle";
      this.surgeActive = false;
      this.surgeAlpha = 0;
      this.freightActive = false;
      this.freightTimer = 5.5;
      this.bg = this.add.image(0, 0, "bg_drafting").setOrigin(0.5, 0.5).setDepth(0);
      this.gridGfx = this.add.graphics().setDepth(1);
      this.trussGfx = this.add.graphics().setDepth(4);
      this.freightTruck = this.add.image(1600, 560, "freight_truck").setOrigin(0.5, 1).setDepth(3).setVisible(false);
      this.workbenchSprite = this.add.image(240, 390, "workbench").setOrigin(0.5, 1).setDepth(5);
      this.fabricatorSprite = this.add.image(140, 390, "fabricator").setOrigin(0.5, 1).setDepth(6);
      this.testTruck = this.add.image(420, 340, "test_truck").setOrigin(0.5, 1).setDepth(7).setVisible(false);
      this.fxGfx = this.add.graphics().setDepth(9);
      this.spanLabelText = this.add.text(640, 200, "SPAN 1 \xB7 TARGET STRUT", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#FFD100",
        backgroundColor: "rgba(11, 29, 58, 0.82)",
        padding: { x: 7, y: 3 }
      }).setOrigin(0.5, 1).setDepth(10);
      this.calloutText = this.add.text(640, 260, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#FFD100",
        backgroundColor: "rgba(11, 29, 58, 0.90)",
        padding: { x: 8, y: 4 }
      }).setOrigin(0.5, 0.5).setDepth(11).setVisible(false);
      this.thermalOverlay = this.add.graphics().setDepth(12);
      this.surgeMaskGfx = this.add.graphics().setDepth(13);
      this.input.on("pointermove", (pointer) => {
        this.pointerX = pointer.x;
        this.pointerY = pointer.y;
      });
      this.layoutScene();
      this.scale.on("resize", this.handleResizeBound, this);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.handleResizeBound, this);
      });
    }
    configureShift(completedSpans, hazards, vibrationDamping) {
      this.completedSpans = completedSpans;
      this.activeSpanIdx = Math.min(2, completedSpans);
      this.activeHazards = new Set(hazards);
      this.vibrationDamping = vibrationDamping;
      this.installedState = "pending";
      this.installedDiffMeters = 0;
      this.testPhase = "idle";
      this.calloutText.setVisible(false);
      this.testTruck.setVisible(false);
      this.thermalGlowColor = null;
      this.thermalGlowAlpha = 0;
      this.surgeTimer = 3.5;
      this.freightTimer = 4.5;
      this.syncWindScraps();
      this.redrawBridge();
    }
    triggerThermalVisual(deltaHundredths) {
      this.thermalGlowColor = deltaHundredths >= 0 ? 16752430 : 5427711;
      this.thermalGlowAlpha = 0.32;
    }
    playFabricationAndTest(outcome, onComplete) {
      this.currentOutcome = outcome;
      this.onTestCompleteCb = onComplete;
      this.testPhase = "laser";
      this.testTimer = 0;
      this.laserTimer = 0.75;
      this.truckFailTriggered = false;
      this.callbacks.onAudioEvent?.("laser");
    }
    getPlayerPosition() {
      return {
        x: Math.round(this.fabricatorSprite?.x ?? 0),
        y: Math.round(this.fabricatorSprite?.y ?? 0)
      };
    }
    stepSimulation(dtSeconds) {
      const dt = Math.min(0.05, Math.max(0, dtSeconds));
      this.elapsed += dt;
      if (this.fabricatorSprite) {
        const bob = Math.sin(this.elapsed * 2.6) * 2.2;
        this.fabricatorSprite.y = this.wbY + bob;
      }
      this.updateSparks(dt);
      this.updateWindScraps(dt);
      this.updateFreightHazard(dt);
      this.updateSurgeHazard(dt);
      this.updateThermalGlow(dt);
      this.updateTestSequence(dt);
      this.drawFxLayer();
    }
    update(_time, delta) {
      this.stepSimulation(delta / 1e3);
    }
    layoutScene() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (this.bg) {
        const scale = Math.max(w / 2048, h / 1024);
        this.bg.setPosition(w * 0.5, h * 0.5).setScale(scale);
      }
      const compact = w < 860 || h < 460;
      this.deckY = Math.round(h * (compact ? 0.52 : 0.46));
      this.trussHeight = Math.round(Math.min(118, Math.max(66, h * 0.17)));
      this.lowerDeckY = Math.round(h * 0.86);
      this.bridgeStartX = Math.round(w * (compact ? 0.44 : 0.4));
      this.bridgeEndX = Math.round(w * 0.96);
      this.wbX = Math.round(w * (compact ? 0.28 : 0.25));
      this.wbY = Math.round(this.deckY + (compact ? 4 : 12));
      const wbScale = Math.min(0.56, Math.max(0.32, w / 1280 * 0.48));
      if (this.workbenchSprite) {
        this.workbenchSprite.setPosition(this.wbX, this.wbY).setScale(wbScale);
      }
      if (this.fabricatorSprite) {
        const fabScale = wbScale * 0.72;
        this.fabricatorSprite.setPosition(this.wbX - 115 * wbScale * 1.8, this.wbY).setScale(fabScale);
      }
      if (this.testTruck) {
        const truckScale = Math.min(0.36, Math.max(0.22, w / 1280 * 0.3));
        this.testTruck.setScale(truckScale);
        if (!this.testTruck.visible) {
          this.testTruck.setPosition(this.bridgeStartX - 30, this.deckY - 6);
        }
      }
      if (this.freightTruck) {
        const fScale = Math.min(0.42, Math.max(0.24, w / 1280 * 0.36));
        this.freightTruck.setScale(fScale);
        this.freightTruck.y = this.lowerDeckY;
      }
      this.drawDraftingGrid();
      this.redrawBridge();
    }
    drawDraftingGrid() {
      const w = this.scale.width;
      const h = this.scale.height;
      this.gridGfx.clear();
      this.gridGfx.lineStyle(1, 7784447, 0.1);
      const step = 48;
      for (let x = 0; x < w; x += step) {
        this.gridGfx.lineBetween(x, 0, x, h);
      }
      for (let y = 0; y < h; y += step) {
        this.gridGfx.lineBetween(0, y, w, y);
      }
      this.gridGfx.lineStyle(1.5, 16765184, 0.32);
      this.gridGfx.lineBetween(w - 18, 64, w - 18, h - 32);
      for (let y = 72; y < h - 36; y += 24) {
        const tick = y % 72 === 0 ? 10 : 5;
        this.gridGfx.lineBetween(w - 18 - tick, y, w - 18, y);
      }
    }
    redrawBridge() {
      const g = this.trussGfx;
      g.clear();
      const startX = this.bridgeStartX;
      const endX = this.bridgeEndX;
      const spanW = endX - startX;
      const bays = 3;
      const bayW = spanW / bays;
      const deckY = this.deckY;
      const topY = deckY - this.trussHeight;
      g.fillStyle(1782616, 0.92);
      g.fillRect(0, deckY - 4, startX + 8, 16);
      g.lineStyle(2, 10465736, 0.85);
      g.strokeRect(0, deckY - 4, startX + 8, 16);
      g.fillStyle(2637406, 0.95);
      g.fillRect(startX - 18, deckY + 8, 34, this.scale.height - deckY);
      g.fillRect(endX - 16, deckY + 8, 36, this.scale.height - deckY);
      g.lineStyle(2, 7044243, 0.9);
      g.strokeRect(startX - 18, deckY + 8, 34, this.scale.height - deckY);
      g.strokeRect(endX - 16, deckY + 8, 36, this.scale.height - deckY);
      g.fillStyle(1057602, 0.88);
      g.fillRect(0, this.lowerDeckY - 2, this.scale.width, 12);
      g.lineStyle(1.5, 7044243, 0.65);
      g.lineBetween(0, this.lowerDeckY - 2, this.scale.width, this.lowerDeckY - 2);
      g.fillStyle(3820904, 1);
      g.fillRect(startX - 12, deckY - 6, spanW + 24, 14);
      g.lineStyle(2, 10465736, 1);
      g.strokeRect(startX - 12, deckY - 6, spanW + 24, 14);
      for (let i = 0; i < bays; i++) {
        const bx0 = startX + i * bayW;
        const bx1 = bx0 + bayW;
        const midX = (bx0 + bx1) * 0.5;
        g.lineStyle(6, 7044243, 1);
        g.lineBetween(bx0, deckY - 6, bx0, topY);
        if (i === bays - 1) {
          g.lineBetween(bx1, deckY - 6, bx1, topY);
        }
        g.lineStyle(4, 4939642, 0.85);
        g.lineBetween(bx0, topY, bx1, deckY - 6);
        if (i < this.completedSpans) {
          g.lineStyle(7, 10465736, 1);
          g.lineBetween(bx0, topY, bx1, topY);
          g.lineStyle(6, 10465736, 1);
          g.lineBetween(bx0, deckY - 6, bx1, topY);
          this.drawRivetedNode(g, bx0, topY, 3728780);
          this.drawRivetedNode(g, bx1, topY, 3728780);
        } else if (i === this.activeSpanIdx) {
          if (this.installedState === "pending") {
            this.drawDashedLine(g, bx0, topY, bx1, topY, 16765184, 4);
            this.drawDashedLine(g, bx0, deckY - 6, bx1, topY, 16765184, 3);
          } else if (this.installedState === "flush") {
            g.lineStyle(8, 3728780, 1);
            g.lineBetween(bx0, topY, bx1, topY);
            g.lineStyle(7, 14083317, 1);
            g.lineBetween(bx0, deckY - 6, bx1, topY);
            this.drawRivetedNode(g, bx0, topY, 16765184);
            this.drawRivetedNode(g, bx1, topY, 16765184);
          } else if (this.installedState === "gap") {
            const shortEnd = bx0 + bayW * 0.68;
            g.lineStyle(7, 10465736, 1);
            g.lineBetween(bx0, topY, shortEnd, topY);
            this.drawDashedLine(g, shortEnd + 4, topY, bx1 - 4, topY, 16734039, 4);
            g.lineStyle(2, 16734039, 0.9);
            g.strokeRect(shortEnd + 2, topY - 12, bx1 - shortEnd - 4, 24);
            g.lineStyle(3, 16734039, 0.85);
            g.lineBetween(bx0, deckY, midX, deckY + 11);
            g.lineBetween(midX, deckY + 11, bx1, deckY);
          } else if (this.installedState === "buckle") {
            const bowPeakY = topY - 34;
            g.lineStyle(8, 16734039, 1);
            g.lineBetween(bx0, topY, midX, bowPeakY);
            g.lineBetween(midX, bowPeakY, bx1, topY);
            g.lineStyle(4, 16752430, 0.95);
            g.lineBetween(bx0, deckY - 4, midX, deckY - 16);
            g.lineBetween(midX, deckY - 16, bx1, deckY - 4);
          }
          this.spanLabelText.setPosition(midX, topY - 16);
          this.spanLabelText.setText(`BAY ${i + 1} \xB7 ACTIVE STRUT`);
          if (this.installedState !== "pending") {
            this.calloutText.setPosition(midX, topY - 46);
            if (this.installedState === "flush") {
              this.calloutText.setText("FLUSH WELD \u2713").setColor("#38E58C").setVisible(true);
            } else if (this.installedState === "gap") {
              const diff = Math.abs(this.installedDiffMeters).toFixed(2);
              this.calloutText.setText(`GAP: -${diff} m`).setColor("#FF5757").setVisible(true);
            } else {
              const diff = Math.abs(this.installedDiffMeters).toFixed(2);
              this.calloutText.setText(`BUCKLE: +${diff} m`).setColor("#FF5757").setVisible(true);
            }
          }
        } else {
          this.drawDashedLine(g, bx0, topY, bx1, topY, 7044243, 2);
        }
        this.drawRivetedNode(g, bx0, deckY - 6, 10465736);
        if (i === bays - 1) {
          this.drawRivetedNode(g, bx1, deckY - 6, 10465736);
        }
      }
    }
    drawRivetedNode(g, x, y, color) {
      g.fillStyle(1256532, 1);
      g.fillCircle(x, y, 7);
      g.lineStyle(2, color, 1);
      g.strokeCircle(x, y, 7);
    }
    drawDashedLine(g, x0, y0, x1, y1, color, width) {
      const dist = import_phaser.default.Math.Distance.Between(x0, y0, x1, y1);
      const dash = 10;
      const gap = 7;
      const steps = Math.max(1, Math.floor(dist / (dash + gap)));
      g.lineStyle(width, color, 0.92);
      for (let s = 0; s < steps; s++) {
        const t0 = s * (dash + gap) / dist;
        const t1 = Math.min(1, (s * (dash + gap) + dash) / dist);
        g.lineBetween(
          import_phaser.default.Math.Linear(x0, x1, t0),
          import_phaser.default.Math.Linear(y0, y1, t0),
          import_phaser.default.Math.Linear(x0, x1, t1),
          import_phaser.default.Math.Linear(y0, y1, t1)
        );
      }
    }
    spawnSparks(x, y, count, color = 16765184) {
      for (let i = 0; i < count; i++) {
        const size = import_phaser.default.Math.Between(3, 6);
        const rect = this.add.rectangle(x, y, size, size * 0.5, color).setDepth(10);
        const angle = import_phaser.default.Math.FloatBetween(-Math.PI * 0.9, -Math.PI * 0.1);
        const speed = import_phaser.default.Math.FloatBetween(90, 260);
        this.sparks.push({
          gfx: rect,
          vx: Math.cos(angle) * speed,
          vy: Math.sin(angle) * speed,
          life: 0,
          maxLife: import_phaser.default.Math.FloatBetween(0.25, 0.55)
        });
      }
    }
    updateSparks(dt) {
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const p = this.sparks[i];
        p.life += dt;
        if (p.life >= p.maxLife) {
          p.gfx.destroy();
          this.sparks.splice(i, 1);
          continue;
        }
        p.vy += 420 * dt;
        p.gfx.x += p.vx * dt;
        p.gfx.y += p.vy * dt;
        p.gfx.alpha = 1 - p.life / p.maxLife;
      }
    }
    syncWindScraps() {
      for (const s of this.scraps) s.gfx.destroy();
      this.scraps = [];
      if (!this.activeHazards.has("wind")) return;
      const w = this.scale.width;
      const h = this.scale.height;
      for (let i = 0; i < 12; i++) {
        const rect = this.add.rectangle(
          import_phaser.default.Math.Between(0, w),
          import_phaser.default.Math.Between(40, h - 80),
          import_phaser.default.Math.Between(16, 28),
          import_phaser.default.Math.Between(10, 16),
          14083317,
          0.52
        ).setStrokeStyle(1, 7784447, 0.8).setDepth(8);
        this.scraps.push({
          gfx: rect,
          vx: import_phaser.default.Math.FloatBetween(130, 250),
          vy: import_phaser.default.Math.FloatBetween(-25, 35),
          rotSpeed: import_phaser.default.Math.FloatBetween(-3.2, 3.2)
        });
      }
    }
    updateWindScraps(dt) {
      if (this.scraps.length === 0) return;
      const w = this.scale.width;
      const h = this.scale.height;
      for (const s of this.scraps) {
        s.gfx.x += s.vx * dt;
        s.gfx.y += (s.vy + Math.sin(this.elapsed * 3 + s.gfx.x * 0.01) * 28) * dt;
        s.gfx.rotation += s.rotSpeed * dt;
        if (s.gfx.x > w + 40) {
          s.gfx.x = -30;
          s.gfx.y = import_phaser.default.Math.Between(50, h - 90);
        }
      }
    }
    updateFreightHazard(dt) {
      if (!this.activeHazards.has("vibration")) {
        this.freightTruck.setVisible(false);
        return;
      }
      if (!this.freightActive) {
        this.freightTimer -= dt;
        if (this.freightTimer <= 0) {
          this.freightActive = true;
          this.freightShockSent = false;
          this.freightTruck.setPosition(this.scale.width + 160, this.lowerDeckY).setVisible(true);
          this.callbacks.onAudioEvent?.("rumble");
        }
      } else {
        this.freightTruck.x -= 310 * dt;
        if (!this.freightShockSent && this.freightTruck.x < this.scale.width * 0.65) {
          this.freightShockSent = true;
          const shakeStrength = 6e-3 * (1 - this.vibrationDamping);
          if (shakeStrength > 8e-4) {
            this.cameras.main.shake(650, shakeStrength);
          }
          this.callbacks.onFreightShock?.();
        }
        if (this.freightTruck.x < -220) {
          this.freightActive = false;
          this.freightTruck.setVisible(false);
          this.freightTimer = import_phaser.default.Math.FloatBetween(7.5, 11.5);
        }
      }
    }
    updateSurgeHazard(dt) {
      this.surgeMaskGfx.clear();
      if (!this.activeHazards.has("surge")) {
        this.surgeActive = false;
        this.surgeAlpha = 0;
        return;
      }
      this.surgeTimer -= dt;
      if (this.surgeTimer <= 0) {
        this.surgeActive = !this.surgeActive;
        this.surgeTimer = this.surgeActive ? 6 : 5.5;
      }
      const targetAlpha = this.surgeActive ? 0.62 : 0;
      this.surgeAlpha = import_phaser.default.Math.Linear(this.surgeAlpha, targetAlpha, Math.min(1, dt * 4));
      if (this.surgeAlpha > 0.02) {
        const w = this.scale.width;
        const h = this.scale.height;
        this.surgeMaskGfx.fillStyle(264985, this.surgeAlpha);
        this.surgeMaskGfx.fillRect(0, 0, w, h);
        const torchX = this.pointerX || this.wbX + 60;
        const torchY = this.pointerY || this.wbY - 40;
        const flicker = 0.92 + Math.sin(this.elapsed * 26) * 0.08;
        this.surgeMaskGfx.fillStyle(16765184, 0.14 * flicker);
        this.surgeMaskGfx.fillCircle(torchX, torchY, 180);
        this.surgeMaskGfx.fillStyle(8969471, 0.12 * flicker);
        this.surgeMaskGfx.fillCircle(torchX, torchY, 95);
      }
    }
    updateThermalGlow(dt) {
      this.thermalOverlay.clear();
      if (this.thermalGlowColor === null || this.thermalGlowAlpha <= 0.01) return;
      this.thermalGlowAlpha = Math.max(0, this.thermalGlowAlpha - dt * 0.12);
      const w = this.scale.width;
      const h = this.scale.height;
      this.thermalOverlay.lineStyle(12, this.thermalGlowColor, this.thermalGlowAlpha);
      this.thermalOverlay.strokeRect(6, 6, w - 12, h - 12);
    }
    updateTestSequence(dt) {
      if (this.testPhase === "idle" || this.testPhase === "done" || !this.currentOutcome) return;
      this.testTimer += dt;
      if (this.testPhase === "laser") {
        this.laserTimer = Math.max(0, this.laserTimer - dt);
        if (Math.random() < 0.55) {
          this.spawnSparks(this.wbX + 12, this.wbY - 44, 2, 16765184);
        }
        if (this.testTimer >= 0.72) {
          this.laserTimer = 0;
          if (this.currentOutcome.passed) {
            this.installedState = "flush";
          } else if (this.currentOutcome.diffMeters < 0) {
            this.installedState = "gap";
          } else {
            this.installedState = "buckle";
          }
          this.installedDiffMeters = this.currentOutcome.diffMeters;
          this.redrawBridge();
          this.testPhase = "truck";
          this.testTimer = 0;
          this.testTruck.setPosition(this.bridgeStartX - 24, this.deckY - 6).setRotation(0).setVisible(true);
          this.callbacks.onAudioEvent?.("rumble");
        }
        return;
      }
      if (this.testPhase === "truck") {
        const bays = 3;
        const bayW = (this.bridgeEndX - this.bridgeStartX) / bays;
        const activeBayMidX = this.bridgeStartX + (this.activeSpanIdx + 0.5) * bayW;
        if (this.currentOutcome.passed) {
          const progress = Math.min(1, this.testTimer / 1.55);
          this.testTruck.x = import_phaser.default.Math.Linear(this.bridgeStartX - 20, this.bridgeEndX + 20, progress);
          this.testTruck.y = this.deckY - 6 + Math.sin(this.elapsed * 22) * 1.2;
          if (progress >= 1) {
            this.testPhase = "done";
            this.callbacks.onAudioEvent?.("success");
            this.onTestCompleteCb?.();
          }
        } else {
          const stopX = activeBayMidX - 10;
          if (this.testTruck.x < stopX && !this.truckFailTriggered) {
            this.testTruck.x += 270 * dt;
            this.testTruck.y = this.deckY - 6;
          } else {
            if (!this.truckFailTriggered) {
              this.truckFailTriggered = true;
              this.testTimer = 0;
              this.cameras.main.shake(450, 0.01);
              this.spawnSparks(activeBayMidX, this.deckY - 10, 18, 16734039);
              this.callbacks.onAudioEvent?.("buckle");
            }
            const tilt = this.installedState === "gap" ? 0.16 : -0.15;
            this.testTruck.rotation = tilt * Math.sin(Math.min(1, this.testTimer * 4) * Math.PI * 0.5);
            this.testTruck.y = this.deckY - 6 + (this.installedState === "gap" ? 10 : -11);
            if (this.testTimer >= 0.95) {
              this.testPhase = "done";
              this.onTestCompleteCb?.();
            }
          }
        }
      }
    }
    drawFxLayer() {
      this.fxGfx.clear();
      if (this.laserTimer > 0 && this.workbenchSprite) {
        const startX = this.wbX - 24;
        const startY = this.wbY - 82;
        const targetX = this.wbX + 12 + Math.sin(this.elapsed * 40) * 18;
        const targetY = this.wbY - 42;
        this.fxGfx.lineStyle(5, 5427711, 0.7);
        this.fxGfx.lineBetween(startX, startY, targetX, targetY);
        this.fxGfx.lineStyle(2, 16765184, 1);
        this.fxGfx.lineBetween(startX, startY, targetX, targetY);
        this.fxGfx.fillStyle(16777215, 0.95);
        this.fxGfx.fillCircle(targetX, targetY, 6);
      }
    }
  };

  // src/storage.ts
  var SAVE_KEY = "save_slot_1";
  var HIGH_SCORE_KEY = "high_score";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    shiftIndex: 0,
    credits: 0,
    score: 0,
    perfectWelds: 0,
    upgrades: {
      calibration: 0,
      clamps: 0,
      workbench: 0
    }
  };
  async function loadProgress() {
    const [rawSave, rawBest] = await Promise.all([
      loadState(SAVE_KEY, null),
      loadState(HIGH_SCORE_KEY, 0)
    ]);
    const highScore = Number.isFinite(rawBest) ? Math.max(0, Math.floor(rawBest)) : 0;
    if (!rawSave || typeof rawSave !== "object") {
      return { save: null, highScore };
    }
    const rawUpg = rawSave.upgrades && typeof rawSave.upgrades === "object" ? rawSave.upgrades : {};
    const save = {
      schemaVersion: 1,
      shiftIndex: Number.isFinite(rawSave.shiftIndex) ? Math.max(0, Math.min(4, Math.floor(rawSave.shiftIndex))) : 0,
      credits: Number.isFinite(rawSave.credits) ? Math.max(0, Math.floor(rawSave.credits)) : 0,
      score: Number.isFinite(rawSave.score) ? Math.max(0, Math.floor(rawSave.score)) : 0,
      perfectWelds: Number.isFinite(rawSave.perfectWelds) ? Math.max(0, Math.floor(rawSave.perfectWelds)) : 0,
      upgrades: {
        calibration: Number.isFinite(rawUpg.calibration) ? Math.max(0, Math.min(3, Math.floor(rawUpg.calibration))) : 0,
        clamps: Number.isFinite(rawUpg.clamps) ? Math.max(0, Math.min(3, Math.floor(rawUpg.clamps))) : 0,
        workbench: Number.isFinite(rawUpg.workbench) ? Math.max(0, Math.min(3, Math.floor(rawUpg.workbench))) : 0
      }
    };
    return { save, highScore };
  }
  async function persistProgress(save, highScore) {
    await Promise.all([
      saveState(SAVE_KEY, save),
      saveState(HIGH_SCORE_KEY, Math.max(highScore, save.score))
    ]);
  }
  async function clearRunSave() {
    await deleteState(SAVE_KEY);
  }
  function bindAutoSave(getSnapshot) {
    return registerAutoSave(
      () => {
        const snap = getSnapshot();
        return {
          [SAVE_KEY]: snap.save,
          [HIGH_SCORE_KEY]: Math.max(snap.highScore, snap.save.score)
        };
      },
      { intervalMs: 12e3 }
    );
  }

  // src/ui/WorkbenchUI.ts
  var WorkbenchUI = class {
    cb;
    hudBar = document.getElementById("hud-bar");
    hudShift = document.getElementById("hud-shift");
    hudSpan = document.getElementById("hud-span");
    hudCredits = document.getElementById("hud-credits");
    hudHearts = document.getElementById("hud-hearts");
    hazardBadge = document.getElementById("hazard-badge");
    btnMute = document.getElementById("btn-mute");
    wbWrap = document.getElementById("workbench-wrap");
    wbPanel = document.getElementById("workbench-panel");
    wbJobType = document.getElementById("wb-job-type");
    wbJobExpr = document.getElementById("wb-job-expr");
    wbThermalStrip = document.getElementById("wb-thermal-strip");
    wbThermalLabel = document.getElementById("wb-thermal-label");
    wbThermalDelta = document.getElementById("wb-thermal-delta");
    rowAEl = document.getElementById("rail-row-a");
    rowBEl = document.getElementById("rail-row-b");
    rowAnsEl = document.getElementById("rail-row-ans");
    wbHint = document.getElementById("wb-hint");
    btnCutWeld = document.getElementById("btn-cut-weld");
    keypadEl = document.getElementById("wb-keypad");
    resultBanner = document.getElementById("result-banner");
    resultTitle = document.getElementById("result-title");
    resultDetail = document.getElementById("result-detail");
    titleModal = document.getElementById("title-modal");
    btnStart = document.getElementById("btn-start");
    btnContinue = document.getElementById("btn-continue");
    shopModal = document.getElementById("shop-modal");
    shopShiftTag = document.getElementById("shop-shift-tag");
    shopCredits = document.getElementById("shop-credits");
    shopNextPreview = document.getElementById("shop-next-preview");
    upgradeGrid = document.getElementById("upgrade-grid");
    btnNextShift = document.getElementById("btn-next-shift");
    reportModal = document.getElementById("report-modal");
    reportTag = document.getElementById("report-tag");
    reportTitle = document.getElementById("report-title");
    reportSub = document.getElementById("report-sub");
    repScore = document.getElementById("rep-score");
    repPerfect = document.getElementById("rep-perfect");
    repBest = document.getElementById("rep-best");
    btnRestart = document.getElementById("btn-restart");
    // Active workbench job state
    currentJob = null;
    rowA = { rawStr: "0.0", offset: 0, annexedZero: false, needsAnnex: false };
    rowB = { rawStr: "0.0", offset: 0, annexedZero: false, needsAnnex: false };
    appliedThermalDelta = 0;
    answerDigits = ["", "", "", ""];
    // [tens, ones, tenths, hundredths]
    activeSlot = 1;
    // default to ones or tens
    inputLocked = false;
    jitterTimer = null;
    jittering = false;
    clampsLevel = 0;
    constructor(cb) {
      this.cb = cb;
      this.bindEvents();
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.cb.onSfx("click");
        this.cb.onStartNew();
      });
      this.btnContinue.addEventListener("click", () => {
        this.cb.onSfx("click");
        this.cb.onContinue();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.cb.onToggleMute();
        this.updateMuteLabel(muted);
      });
      this.btnCutWeld.addEventListener("click", () => {
        this.trySubmit();
      });
      this.btnNextShift.addEventListener("click", () => {
        this.cb.onSfx("click");
        this.cb.onNextShift();
      });
      this.btnRestart.addEventListener("click", () => {
        this.cb.onSfx("click");
        this.cb.onRestart();
      });
      this.keypadEl.addEventListener("click", (e) => {
        if (this.inputLocked) return;
        const btn = e.target.closest("button[data-key]");
        if (!btn) return;
        const key = btn.dataset.key;
        this.handleDigitInput(key);
      });
      window.addEventListener("keydown", (e) => {
        if (this.inputLocked || this.wbWrap.classList.contains("hidden")) return;
        if (e.key >= "0" && e.key <= "9") {
          e.preventDefault();
          this.handleDigitInput(e.key);
        } else if (e.key === "Backspace") {
          e.preventDefault();
          this.handleDigitInput("BACK");
        } else if (e.key === "Delete" || e.key === "Escape") {
          e.preventDefault();
          this.handleDigitInput("CLEAR");
        } else if (e.key === "ArrowLeft") {
          e.preventDefault();
          this.activeSlot = Math.max(0, this.activeSlot - 1);
          this.renderAnswerRow();
        } else if (e.key === "ArrowRight") {
          e.preventDefault();
          this.activeSlot = Math.min(3, this.activeSlot + 1);
          this.renderAnswerRow();
        } else if (e.key === "Enter") {
          e.preventDefault();
          if (!this.btnCutWeld.disabled) this.trySubmit();
        }
      });
    }
    updateMuteLabel(muted) {
      this.btnMute.textContent = muted ? "SFX OFF" : "SFX ON";
    }
    showTitle(canContinue, savedShiftNumber) {
      this.titleModal.classList.remove("hidden");
      this.shopModal.classList.add("hidden");
      this.reportModal.classList.add("hidden");
      this.hudBar.classList.add("hidden");
      this.wbWrap.classList.add("hidden");
      this.resultBanner.classList.add("hidden");
      if (canContinue && savedShiftNumber > 1) {
        this.btnContinue.textContent = `CONTINUE SHIFT ${savedShiftNumber}`;
        this.btnContinue.classList.remove("hidden");
      } else {
        this.btnContinue.classList.add("hidden");
      }
    }
    updateHud(shiftNum, spanNum, credits, lives, hazardLabel) {
      this.hudBar.classList.remove("hidden");
      this.hudShift.textContent = `${shiftNum} / ${SHIFTS.length}`;
      this.hudSpan.textContent = `${spanNum} / 3`;
      this.hudCredits.textContent = `${credits} \xA2`;
      const pips = this.hudHearts.querySelectorAll(".heart-pip");
      pips.forEach((pip, idx) => {
        pip.classList.toggle("lost", idx >= lives);
      });
      if (hazardLabel) {
        this.hazardBadge.textContent = hazardLabel;
        this.hazardBadge.classList.remove("hidden");
      } else {
        this.hazardBadge.classList.add("hidden");
      }
    }
    loadJob(job, upgrades) {
      this.currentJob = job;
      this.clampsLevel = upgrades.clamps;
      this.appliedThermalDelta = 0;
      this.inputLocked = false;
      this.jittering = false;
      this.titleModal.classList.add("hidden");
      this.shopModal.classList.add("hidden");
      this.reportModal.classList.add("hidden");
      this.resultBanner.classList.add("hidden");
      this.wbWrap.classList.remove("hidden");
      const offsetA = upgrades.clamps >= 2 ? 0 : job.initOffsetA;
      const offsetB = upgrades.clamps >= 3 ? 0 : job.initOffsetB;
      this.rowA = {
        rawStr: job.termAStr,
        offset: offsetA,
        annexedZero: false,
        needsAnnex: this.hasOneDecimalDigit(job.termAStr)
      };
      this.rowB = {
        rawStr: job.termBStr,
        offset: offsetB,
        annexedZero: false,
        needsAnnex: this.hasOneDecimalDigit(job.termBStr)
      };
      this.answerDigits = ["", "", "", ""];
      const targetVal = computeTargetHundredths(job, 0);
      this.activeSlot = targetVal >= 1e3 ? 0 : 1;
      this.wbThermalStrip.classList.add("hidden");
      this.renderJobHeader();
      this.renderRailRows();
      this.renderAnswerRow();
      this.updateActionState();
    }
    applyThermalShift(deltaHundredths, tempLabel) {
      if (!this.currentJob) return;
      this.appliedThermalDelta = deltaHundredths;
      const baseA = parseHundredths(this.currentJob.termAStr);
      const shiftedA = baseA + deltaHundredths;
      this.rowA.rawStr = formatHundredths(shiftedA, !this.hasOneDecimalDigit(formatHundredths(shiftedA, false)));
      this.rowA.needsAnnex = this.hasOneDecimalDigit(this.rowA.rawStr);
      if (!this.rowA.needsAnnex) this.rowA.annexedZero = false;
      const sign = deltaHundredths >= 0 ? "+" : "-";
      const meters = (Math.abs(deltaHundredths) / 100).toFixed(2);
      this.wbThermalLabel.textContent = `THERMAL DRIFT (${tempLabel})`;
      this.wbThermalDelta.textContent = `STRUT A ${sign}${meters} m`;
      this.wbThermalStrip.classList.remove("hidden");
      this.cb.onSfx("alert");
      this.renderJobHeader();
      this.renderRailRows();
      this.updateActionState();
    }
    triggerVibrationShock(damping) {
      if (this.inputLocked || this.wbWrap.classList.contains("hidden")) return;
      const durationMs = Math.round(1100 * (1 - damping * 0.85));
      if (durationMs < 160) return;
      this.wbPanel.classList.add("shaking");
      this.jittering = true;
      this.renderAnswerRow();
      if (this.jitterTimer !== null) window.clearTimeout(this.jitterTimer);
      this.jitterTimer = window.setTimeout(() => {
        this.wbPanel.classList.remove("shaking");
        this.jittering = false;
        this.renderAnswerRow();
      }, durationMs);
    }
    setInputLocked(locked) {
      this.inputLocked = locked;
      this.btnCutWeld.disabled = locked || !this.canSubmit();
    }
    showResultBanner(outcome) {
      this.resultBanner.classList.remove("hidden");
      this.resultBanner.classList.toggle("fail", !outcome.passed);
      const pStr = outcome.playerMeters.toFixed(2);
      const tStr = outcome.targetMeters.toFixed(2);
      const diff = Math.abs(outcome.diffMeters).toFixed(2);
      if (outcome.passed) {
        this.resultTitle.textContent = outcome.perfect ? `PERFECT WELD! +${outcome.earnedCredits} \xA2` : `WITHIN TOLERANCE! +${outcome.earnedCredits} \xA2`;
        this.resultTitle.style.color = "#38E58C";
        this.resultDetail.textContent = `CUT: ${pStr} m \xB7 TARGET: ${tStr} m \u2014 TEST TRUCK CROSSED CLEANLY`;
      } else {
        const kind = outcome.diffMeters < 0 ? `SHORT BY ${diff} m (GAP)` : `OVER BY ${diff} m (BUCKLE)`;
        this.resultTitle.textContent = "SPAN TEST FAILED";
        this.resultTitle.style.color = "#FF5757";
        this.resultDetail.textContent = `YOUR CUT: ${pStr} m \xB7 TARGET: ${tStr} m \xB7 ${kind}`;
      }
    }
    hideResultBanner() {
      this.resultBanner.classList.add("hidden");
    }
    showShop(completedShiftNum, credits, upgrades, nextShiftSummary) {
      this.wbWrap.classList.add("hidden");
      this.resultBanner.classList.add("hidden");
      this.shopModal.classList.remove("hidden");
      this.shopShiftTag.textContent = `SHIFT ${completedShiftNum} COMPLETE`;
      this.shopCredits.textContent = `${credits} \xA2`;
      this.shopNextPreview.textContent = `Next Shift: ${nextShiftSummary}`;
      this.upgradeGrid.innerHTML = "";
      for (const spec of UPGRADE_SPECS) {
        const lvl = upgrades[spec.key];
        const maxed = lvl >= 3;
        const cost = maxed ? 0 : spec.costs[lvl];
        const canAfford = !maxed && credits >= cost;
        const card = document.createElement("div");
        card.className = "upg-item";
        const pipsHtml = [0, 1, 2].map((i) => `<div class="upg-pip ${i < lvl ? "filled" : ""}"></div>`).join("");
        card.innerHTML = `
        <div>
          <div class="upg-name">${spec.name}</div>
          <div class="upg-desc">${spec.description}</div>
          <div style="margin-top:6px;font-family:var(--font-mono);font-size:12px;color:#fff;">
            Current: <strong style="color:var(--yellow);">${spec.levelLabels[lvl]}</strong>
          </div>
          <div class="upg-pips">${pipsHtml}</div>
        </div>
        <button class="upg-buy-btn" type="button" ${canAfford ? "" : "disabled"}>
          ${maxed ? "MAXED" : `UPGRADE \xB7 ${cost} \xA2`}
        </button>
      `;
        const buyBtn = card.querySelector("button");
        buyBtn.addEventListener("click", () => {
          if (!canAfford) return;
          this.cb.onSfx("snap");
          this.cb.onBuyUpgrade(spec.key);
        });
        this.upgradeGrid.appendChild(card);
      }
    }
    showReport(victory, score, perfectWelds, bestScore) {
      this.wbWrap.classList.add("hidden");
      this.shopModal.classList.add("hidden");
      this.resultBanner.classList.add("hidden");
      this.reportModal.classList.remove("hidden");
      this.reportTag.textContent = victory ? "CONTRACT COMPLETE" : "STRUCTURAL REVIEW";
      this.reportTitle.innerHTML = victory ? "BRIDGE <span>CERTIFIED</span>" : "SPAN <span>CONDEMNED</span>";
      this.reportSub.textContent = victory ? "All 5 engineering shifts passed load testing with precision steel fabrication!" : "Too many misaligned joints damaged the bridge truss. Recalibrate and run a fresh shift!";
      this.repScore.textContent = String(score);
      this.repPerfect.textContent = String(perfectWelds);
      this.repBest.textContent = String(bestScore);
    }
    /** Helper for deterministic verification */
    debugAlignAndSolve() {
      if (!this.currentJob || this.inputLocked) return;
      this.rowA.offset = 0;
      this.rowB.offset = 0;
      if (this.rowA.needsAnnex) this.rowA.annexedZero = true;
      if (this.rowB.needsAnnex) this.rowB.annexedZero = true;
      const target = computeTargetHundredths(this.currentJob, this.appliedThermalDelta);
      const formatted = formatHundredths(target, true);
      const [whole, frac] = formatted.split(".");
      const tens = whole.length > 1 ? whole[0] : "";
      const ones = whole.length > 1 ? whole[1] : whole[0];
      this.answerDigits = [tens, ones, frac[0], frac[1]];
      this.renderRailRows();
      this.renderAnswerRow();
      this.updateActionState();
      this.trySubmit();
    }
    hasOneDecimalDigit(str) {
      const parts = str.split(".");
      return parts.length === 2 && parts[1].length === 1;
    }
    renderJobHeader() {
      if (!this.currentJob) return;
      const isAdd = this.currentJob.op === "+";
      this.wbJobType.textContent = isAdd ? "COMBINE STRUTS (+)" : "CUT FROM STOCK (\u2212)";
      const opSym = isAdd ? "+" : "\u2212";
      this.wbJobExpr.textContent = `${this.rowA.rawStr} m ${opSym} ${this.rowB.rawStr} m`;
    }
    buildColumnsForRow(row) {
      const [whole = "0", frac = ""] = row.rawStr.split(".");
      const tens = whole.length >= 2 ? whole[whole.length - 2] : "";
      const ones = whole.length >= 1 ? whole[whole.length - 1] : "0";
      const tenths = frac.length >= 1 ? frac[0] : "0";
      const hund = frac.length >= 2 ? frac[1] : row.annexedZero ? "0" : "";
      return {
        cells: [tens, ones, tenths, hund],
        dotAligned: row.offset === 0,
        annexIndex: row.offset === 0 && row.needsAnnex && !row.annexedZero ? 3 : -1
      };
    }
    renderRailRows() {
      if (!this.currentJob) return;
      this.renderSingleRow(this.rowAEl, this.rowA, "", "A");
      this.renderSingleRow(this.rowBEl, this.rowB, this.currentJob.op === "+" ? "+" : "\u2212", "B");
    }
    renderSingleRow(container, row, opChar, which) {
      const { cells, dotAligned, annexIndex } = this.buildColumnsForRow(row);
      const stateCls = dotAligned ? "aligned" : "misaligned";
      const shiftPx = row.offset * 18;
      const shiftStyle = shiftPx !== 0 ? `style="transform: translateX(${shiftPx}px);"` : "";
      const makeDigitCell = (idx) => {
        if (idx === annexIndex) {
          return `<div class="digit-slot"><button class="annex-btn" data-annex="${which}" type="button">+0</button></div>`;
        }
        const ch = cells[idx];
        if (!ch) {
          return `<div class="digit-slot empty-slot" ${shiftStyle}>\xB7</div>`;
        }
        const isAnnexed = dotAligned && idx === 3 && row.annexedZero;
        return `<div class="digit-slot ${stateCls} ${isAnnexed ? "annexed-zero" : ""}" ${shiftStyle}>${ch}</div>`;
      };
      let controlsHtml = "";
      if (dotAligned) {
        controlsHtml = `<div class="locked-badge">LOCKED</div>`;
      } else if (this.clampsLevel >= 1) {
        controlsHtml = `<button class="nudge-btn snap-ready" data-snap="${which}" type="button">SNAP</button>`;
      } else {
        controlsHtml = `
        <button class="nudge-btn" data-nudge="${which}:-1" type="button" aria-label="Slide Left">\u25C0</button>
        <button class="nudge-btn" data-nudge="${which}:1" type="button" aria-label="Slide Right">\u25B6</button>
      `;
      }
      container.innerHTML = `
      <div class="op-cell">${opChar}</div>
      ${makeDigitCell(0)}
      ${makeDigitCell(1)}
      <div class="digit-slot dot-rail ${dotAligned ? "" : "off-rail"}" ${shiftStyle}>.</div>
      ${makeDigitCell(2)}
      ${makeDigitCell(3)}
      <div class="row-controls">${controlsHtml}</div>
    `;
      container.querySelectorAll("[data-nudge]").forEach((el) => {
        el.addEventListener("click", () => {
          if (this.inputLocked) return;
          const [r, dirStr] = el.dataset.nudge.split(":");
          const target = r === "A" ? this.rowA : this.rowB;
          target.offset = Math.max(-1, Math.min(1, target.offset + parseInt(dirStr, 10)));
          this.cb.onSfx(target.offset === 0 ? "snap" : "click");
          this.renderRailRows();
          this.updateActionState();
        });
      });
      container.querySelectorAll("[data-snap]").forEach((el) => {
        el.addEventListener("click", () => {
          if (this.inputLocked) return;
          const r = el.dataset.snap;
          const target = r === "A" ? this.rowA : this.rowB;
          target.offset = 0;
          this.cb.onSfx("snap");
          this.renderRailRows();
          this.updateActionState();
        });
      });
      container.querySelectorAll("[data-annex]").forEach((el) => {
        el.addEventListener("click", () => {
          if (this.inputLocked) return;
          const r = el.dataset.annex;
          const target = r === "A" ? this.rowA : this.rowB;
          target.annexedZero = true;
          this.cb.onSfx("annex");
          this.renderRailRows();
          this.updateActionState();
        });
      });
    }
    renderAnswerRow() {
      const slotHtml = (idx) => {
        const active = this.activeSlot === idx ? "active" : "";
        const jit = this.jittering && this.answerDigits[idx] !== "" ? "jitter" : "";
        let display = this.answerDigits[idx];
        if (this.jittering && display !== "") {
          display = String((parseInt(display, 10) + Math.floor(Math.random() * 5) + 1) % 10);
        }
        return `<button class="answer-slot ${active} ${jit}" data-slot="${idx}" type="button">${display}</button>`;
      };
      this.rowAnsEl.innerHTML = `
      <div class="op-cell">=</div>
      ${slotHtml(0)}
      ${slotHtml(1)}
      <div class="digit-slot dot-rail">.</div>
      ${slotHtml(2)}
      ${slotHtml(3)}
      <div style="text-align:center;font-family:var(--font-mono);font-size:13px;color:var(--steel-light);">meters</div>
    `;
      this.rowAnsEl.querySelectorAll("[data-slot]").forEach((el) => {
        el.addEventListener("click", () => {
          if (this.inputLocked) return;
          this.activeSlot = parseInt(el.dataset.slot, 10);
          this.cb.onSfx("click");
          this.renderAnswerRow();
        });
      });
    }
    handleDigitInput(key) {
      if (key === "CLEAR") {
        this.answerDigits = ["", "", "", ""];
        this.activeSlot = 0;
        this.cb.onSfx("click");
      } else if (key === "BACK") {
        if (this.answerDigits[this.activeSlot] !== "") {
          this.answerDigits[this.activeSlot] = "";
        } else if (this.activeSlot > 0) {
          this.activeSlot--;
          this.answerDigits[this.activeSlot] = "";
        }
        this.cb.onSfx("click");
      } else {
        this.answerDigits[this.activeSlot] = key;
        if (this.activeSlot < 3) this.activeSlot++;
        this.cb.onSfx("click");
      }
      this.renderAnswerRow();
      this.updateActionState();
    }
    canSubmit() {
      if (!this.currentJob) return false;
      const aligned = this.rowA.offset === 0 && this.rowB.offset === 0;
      const hasAnswer = this.answerDigits[1] !== "" && this.answerDigits[2] !== "" && this.answerDigits[3] !== "";
      return aligned && hasAnswer;
    }
    updateActionState() {
      const aligned = this.rowA.offset === 0 && this.rowB.offset === 0;
      const needsAnnex = this.rowA.offset === 0 && this.rowA.needsAnnex && !this.rowA.annexedZero || this.rowB.offset === 0 && this.rowB.needsAnnex && !this.rowB.annexedZero;
      if (!aligned) {
        this.wbHint.innerHTML = "Step 1: Slide <strong>\u25C0 / \u25B6</strong> to snap decimal points onto the yellow rail.";
      } else if (needsAnnex) {
        this.wbHint.innerHTML = "Step 2: Tap <strong>+0</strong> to annex the trailing zero, then enter your cut.";
      } else if (!this.canSubmit()) {
        this.wbHint.innerHTML = "Step 3: Enter ones, tenths & hundredths, then press <strong>CUT &amp; WELD</strong>.";
      } else {
        this.wbHint.innerHTML = "Rail locked &amp; length computed. Ready to <strong>CUT &amp; WELD</strong>!";
      }
      this.btnCutWeld.disabled = this.inputLocked || !this.canSubmit();
    }
    trySubmit() {
      if (!this.currentJob || this.inputLocked || !this.canSubmit()) return;
      const tens = this.answerDigits[0] === "" ? 0 : parseInt(this.answerDigits[0], 10);
      const ones = parseInt(this.answerDigits[1] || "0", 10);
      const tenths = parseInt(this.answerDigits[2] || "0", 10);
      const hund = parseInt(this.answerDigits[3] || "0", 10);
      const playerHundredths = tens * 1e3 + ones * 100 + tenths * 10 + hund;
      const targetHundredths = computeTargetHundredths(this.currentJob, this.appliedThermalDelta);
      this.cb.onSubmitAnswer(playerHundredths, targetHundredths);
    }
  };

  // src/main.ts
  var PrecisionBridgeGame = class {
    phaserGame;
    scene;
    audio = new WorkshopAudio();
    ui;
    screen = "title";
    save = structuredClone(DEFAULT_SAVE);
    loadedSave = null;
    highScore = 0;
    lives = 3;
    spanIndex = 0;
    // 0..2 within current shift
    activeHazard = null;
    thermalTimeout = null;
    resultTimeout = null;
    paused = false;
    constructor() {
      this.ui = new WorkbenchUI({
        onStartNew: () => this.startNewContract(),
        onContinue: () => this.continueSavedContract(),
        onSubmitAnswer: (playerH, targetH) => this.evaluateSubmission(playerH, targetH),
        onBuyUpgrade: (key) => this.buyUpgrade(key),
        onNextShift: () => this.advanceToNextShift(),
        onRestart: () => this.startNewContract(),
        onToggleMute: () => this.audio.toggleMute(),
        onSfx: (name) => {
          void this.audio.unlockAndStartBgm();
          if (name === "snap") this.audio.playSnap();
          else if (name === "annex") this.audio.playAnnex();
          else if (name === "click") this.audio.playClick();
          else if (name === "alert") this.audio.playHazardAlert();
        }
      });
      this.ui.updateMuteLabel(this.audio.isMuted());
      const bridgeScene = new BridgeScene();
      this.scene = bridgeScene;
      this.phaserGame = new import_phaser2.default.Game({
        type: import_phaser2.default.AUTO,
        parent: "game-container",
        width: window.innerWidth,
        height: window.innerHeight,
        backgroundColor: "#0B1D3A",
        render: {
          antialias: true,
          mipmapFilter: "LINEAR_MIPMAP_LINEAR"
        },
        scale: {
          mode: import_phaser2.default.Scale.RESIZE,
          autoCenter: import_phaser2.default.Scale.NO_CENTER
        },
        scene: [bridgeScene]
      });
      bridgeScene.setCallbacks({
        onFreightShock: () => {
          if (this.screen === "playing") {
            this.ui.triggerVibrationShock(this.getVibrationDamping());
          }
        },
        onAudioEvent: (ev) => {
          if (ev === "laser") this.audio.playLaserWeld();
          else if (ev === "rumble") this.audio.playTruckRumble();
          else if (ev === "success") this.audio.playSuccess();
          else if (ev === "buckle") this.audio.playBuckle();
        }
      });
      this.phaserGame.canvas?.addEventListener("webglcontextlost", (e) => {
        e.preventDefault();
      });
      this.registerWindowHandle();
      void this.hydrateAndShowTitle();
    }
    async hydrateAndShowTitle() {
      const { save, highScore } = await loadProgress();
      this.loadedSave = save;
      this.highScore = highScore;
      bindAutoSave(() => ({
        save: this.save,
        highScore: Math.max(this.highScore, this.save.score)
      }));
      const canContinue = Boolean(save && save.shiftIndex > 0);
      this.ui.showTitle(canContinue, (save?.shiftIndex ?? 0) + 1);
    }
    getToleranceHundredths() {
      return this.save.upgrades.calibration;
    }
    getVibrationDamping() {
      const table = [0, 0.35, 0.65, 0.9];
      return table[this.save.upgrades.workbench] ?? 0;
    }
    startNewContract() {
      void this.audio.unlockAndStartBgm();
      this.clearTimers();
      this.save = structuredClone(DEFAULT_SAVE);
      void clearRunSave();
      this.lives = 3;
      this.spanIndex = 0;
      this.beginCurrentSpan();
    }
    continueSavedContract() {
      void this.audio.unlockAndStartBgm();
      this.clearTimers();
      if (this.loadedSave) {
        this.save = structuredClone(this.loadedSave);
      } else {
        this.save = structuredClone(DEFAULT_SAVE);
      }
      this.lives = 3;
      this.spanIndex = 0;
      this.beginCurrentSpan();
    }
    beginCurrentSpan() {
      this.clearTimers();
      const shift = SHIFTS[this.save.shiftIndex] ?? SHIFTS[0];
      const job = shift.jobs[this.spanIndex] ?? shift.jobs[0];
      this.screen = "playing";
      this.activeHazard = shift.hazards[0] ?? null;
      const hazardText = shift.hazards.length === 0 ? null : shift.hazards.map(
        (h) => h === "thermal" ? "THERMAL" : h === "vibration" ? "VIBRATION" : h === "surge" ? "POWER SURGE" : "HIGH WIND"
      ).join(" \xB7 ");
      this.ui.updateHud(shift.shiftNumber, this.spanIndex + 1, this.save.credits, this.lives, hazardText);
      this.ui.loadJob(job, this.save.upgrades);
      this.scene.configureShift(this.spanIndex, shift.hazards, this.getVibrationDamping());
      if (job.thermalDriftHundredths && job.thermalTempLabel) {
        this.thermalTimeout = window.setTimeout(() => {
          if (this.screen !== "playing") return;
          this.ui.applyThermalShift(job.thermalDriftHundredths, job.thermalTempLabel);
          this.scene.triggerThermalVisual(job.thermalDriftHundredths);
        }, 3200);
      }
    }
    evaluateSubmission(playerHundredths, targetHundredths) {
      if (this.screen !== "playing") return;
      this.clearTimers();
      const shift = SHIFTS[this.save.shiftIndex] ?? SHIFTS[0];
      const job = shift.jobs[this.spanIndex] ?? shift.jobs[0];
      const diffH = playerHundredths - targetHundredths;
      const absDiffH = Math.abs(diffH);
      const toleranceH = this.getToleranceHundredths();
      const passed = absDiffH <= toleranceH;
      const perfect = absDiffH === 0;
      const earnedCredits = passed ? Math.round(job.baseReward * (perfect ? 1.25 : 1)) : 0;
      const earnedScore = passed ? (perfect ? 250 : 180) + shift.shiftNumber * 40 : 0;
      const outcome = {
        passed,
        perfect,
        playerMeters: playerHundredths / 100,
        targetMeters: targetHundredths / 100,
        diffMeters: diffH / 100,
        earnedCredits,
        earnedScore
      };
      this.screen = "testing";
      this.ui.setInputLocked(true);
      this.scene.playFabricationAndTest(outcome, () => {
        this.handleTestComplete(outcome);
      });
    }
    handleTestComplete(outcome) {
      this.ui.showResultBanner(outcome);
      if (outcome.passed) {
        this.save.credits += outcome.earnedCredits;
        this.save.score += outcome.earnedScore;
        if (outcome.perfect) this.save.perfectWelds += 1;
        this.highScore = Math.max(this.highScore, this.save.score);
        this.spanIndex += 1;
        const shift = SHIFTS[this.save.shiftIndex] ?? SHIFTS[0];
        this.ui.updateHud(shift.shiftNumber, Math.min(3, this.spanIndex + 1), this.save.credits, this.lives, null);
        void persistProgress(this.save, this.highScore);
        this.resultTimeout = window.setTimeout(() => {
          this.ui.hideResultBanner();
          if (this.spanIndex >= shift.jobs.length) {
            this.handleShiftComplete();
          } else {
            this.beginCurrentSpan();
          }
        }, 1750);
      } else {
        this.lives = Math.max(0, this.lives - 1);
        const shift = SHIFTS[this.save.shiftIndex] ?? SHIFTS[0];
        this.ui.updateHud(shift.shiftNumber, this.spanIndex + 1, this.save.credits, this.lives, null);
        this.resultTimeout = window.setTimeout(() => {
          this.ui.hideResultBanner();
          if (this.lives <= 0) {
            this.screen = "gameover";
            this.highScore = Math.max(this.highScore, this.save.score);
            void persistProgress(this.save, this.highScore);
            this.ui.showReport(false, this.save.score, this.save.perfectWelds, this.highScore);
          } else {
            this.beginCurrentSpan();
          }
        }, 2100);
      }
    }
    handleShiftComplete() {
      const completedShiftNum = this.save.shiftIndex + 1;
      if (this.save.shiftIndex >= SHIFTS.length - 1) {
        this.screen = "victory";
        this.highScore = Math.max(this.highScore, this.save.score);
        void clearRunSave();
        void persistProgress(this.save, this.highScore);
        this.ui.showReport(true, this.save.score, this.save.perfectWelds, this.highScore);
        return;
      }
      this.screen = "shop";
      this.save.shiftIndex += 1;
      this.spanIndex = 0;
      this.lives = 3;
      void persistProgress(this.save, this.highScore);
      const nextShift = SHIFTS[this.save.shiftIndex];
      this.ui.showShop(completedShiftNum, this.save.credits, this.save.upgrades, `${nextShift.name} \u2014 ${nextShift.subtitle}`);
    }
    buyUpgrade(key) {
      const spec = UPGRADE_SPECS.find((u) => u.key === key);
      if (!spec) return;
      const lvl = this.save.upgrades[key];
      if (lvl >= 3) return;
      const cost = spec.costs[lvl];
      if (this.save.credits < cost) return;
      this.save.credits -= cost;
      this.save.upgrades[key] = lvl + 1;
      void persistProgress(this.save, this.highScore);
      const nextShift = SHIFTS[this.save.shiftIndex];
      this.ui.showShop(this.save.shiftIndex, this.save.credits, this.save.upgrades, `${nextShift.name} \u2014 ${nextShift.subtitle}`);
    }
    advanceToNextShift() {
      this.beginCurrentSpan();
    }
    clearTimers() {
      if (this.thermalTimeout !== null) {
        window.clearTimeout(this.thermalTimeout);
        this.thermalTimeout = null;
      }
      if (this.resultTimeout !== null) {
        window.clearTimeout(this.resultTimeout);
        this.resultTimeout = null;
      }
    }
    getStateSnapshot() {
      return {
        screen: this.screen,
        score: this.save.score,
        lives: this.lives,
        credits: this.save.credits,
        shift: this.save.shiftIndex + 1,
        span: this.spanIndex + 1,
        perfectWelds: this.save.perfectWelds,
        upgrades: { ...this.save.upgrades },
        activeHazard: this.activeHazard,
        player: this.scene ? this.scene.getPlayerPosition() : { x: 0, y: 0 }
      };
    }
    registerWindowHandle() {
      const self = this;
      window.game = {
        get state() {
          return self.getStateSnapshot();
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            self.scene?.stepSimulation(dt);
          }
        },
        pause() {
          self.paused = true;
          self.phaserGame.scene.pause("BridgeScene");
        },
        resume() {
          self.paused = false;
          self.phaserGame.scene.resume("BridgeScene");
        },
        debugAlignAndSolve() {
          self.ui.debugAlignAndSolve();
        }
      };
    }
  };
  async function boot() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    new PrecisionBridgeGame();
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXl6VGJ6Ny9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvYXVkaW8udHMiLCAiLi4vc3JjL2pvYnMudHMiLCAiLi4vc3JjL3NjZW5lcy9CcmlkZ2VTY2VuZS50cyIsICIuLi9zcmMvc3RvcmFnZS50cyIsICIuLi9zcmMvdWkvV29ya2JlbmNoVUkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgV29ya3Nob3BBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgU0hJRlRTLCBVUEdSQURFX1NQRUNTIH0gZnJvbSAnLi9qb2JzJztcbmltcG9ydCB7IEJyaWRnZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvQnJpZGdlU2NlbmUnO1xuaW1wb3J0IHsgYmluZEF1dG9TYXZlLCBjbGVhclJ1blNhdmUsIERFRkFVTFRfU0FWRSwgbG9hZFByb2dyZXNzLCBwZXJzaXN0UHJvZ3Jlc3MgfSBmcm9tICcuL3N0b3JhZ2UnO1xuaW1wb3J0IHR5cGUgeyBHYW1lU3RhdGVTbmFwc2hvdCwgSGF6YXJkVHlwZSwgU2F2ZURhdGEsIFNjcmVlbk1vZGUsIFRlc3RPdXRjb21lIH0gZnJvbSAnLi90eXBlcyc7XG5pbXBvcnQgeyBXb3JrYmVuY2hVSSB9IGZyb20gJy4vdWkvV29ya2JlbmNoVUknO1xuXG5jbGFzcyBQcmVjaXNpb25CcmlkZ2VHYW1lIHtcbiAgcHJpdmF0ZSBwaGFzZXJHYW1lOiBQaGFzZXIuR2FtZTtcbiAgcHJpdmF0ZSBzY2VuZSE6IEJyaWRnZVNjZW5lO1xuICBwcml2YXRlIGF1ZGlvID0gbmV3IFdvcmtzaG9wQXVkaW8oKTtcbiAgcHJpdmF0ZSB1aTogV29ya2JlbmNoVUk7XG5cbiAgcHJpdmF0ZSBzY3JlZW46IFNjcmVlbk1vZGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHNhdmU6IFNhdmVEYXRhID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gIHByaXZhdGUgbG9hZGVkU2F2ZTogU2F2ZURhdGEgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuXG4gIHByaXZhdGUgbGl2ZXMgPSAzO1xuICBwcml2YXRlIHNwYW5JbmRleCA9IDA7IC8vIDAuLjIgd2l0aGluIGN1cnJlbnQgc2hpZnRcbiAgcHJpdmF0ZSBhY3RpdmVIYXphcmQ6IEhhemFyZFR5cGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0aGVybWFsVGltZW91dDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcmVzdWx0VGltZW91dDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy51aSA9IG5ldyBXb3JrYmVuY2hVSSh7XG4gICAgICBvblN0YXJ0TmV3OiAoKSA9PiB0aGlzLnN0YXJ0TmV3Q29udHJhY3QoKSxcbiAgICAgIG9uQ29udGludWU6ICgpID0+IHRoaXMuY29udGludWVTYXZlZENvbnRyYWN0KCksXG4gICAgICBvblN1Ym1pdEFuc3dlcjogKHBsYXllckgsIHRhcmdldEgpID0+IHRoaXMuZXZhbHVhdGVTdWJtaXNzaW9uKHBsYXllckgsIHRhcmdldEgpLFxuICAgICAgb25CdXlVcGdyYWRlOiAoa2V5KSA9PiB0aGlzLmJ1eVVwZ3JhZGUoa2V5KSxcbiAgICAgIG9uTmV4dFNoaWZ0OiAoKSA9PiB0aGlzLmFkdmFuY2VUb05leHRTaGlmdCgpLFxuICAgICAgb25SZXN0YXJ0OiAoKSA9PiB0aGlzLnN0YXJ0TmV3Q29udHJhY3QoKSxcbiAgICAgIG9uVG9nZ2xlTXV0ZTogKCkgPT4gdGhpcy5hdWRpby50b2dnbGVNdXRlKCksXG4gICAgICBvblNmeDogKG5hbWUpID0+IHtcbiAgICAgICAgdm9pZCB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGlmIChuYW1lID09PSAnc25hcCcpIHRoaXMuYXVkaW8ucGxheVNuYXAoKTtcbiAgICAgICAgZWxzZSBpZiAobmFtZSA9PT0gJ2FubmV4JykgdGhpcy5hdWRpby5wbGF5QW5uZXgoKTtcbiAgICAgICAgZWxzZSBpZiAobmFtZSA9PT0gJ2NsaWNrJykgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgICAgZWxzZSBpZiAobmFtZSA9PT0gJ2FsZXJ0JykgdGhpcy5hdWRpby5wbGF5SGF6YXJkQWxlcnQoKTtcbiAgICAgIH0sXG4gICAgfSk7XG5cbiAgICB0aGlzLnVpLnVwZGF0ZU11dGVMYWJlbCh0aGlzLmF1ZGlvLmlzTXV0ZWQoKSk7XG5cbiAgICBjb25zdCBicmlkZ2VTY2VuZSA9IG5ldyBCcmlkZ2VTY2VuZSgpO1xuICAgIHRoaXMuc2NlbmUgPSBicmlkZ2VTY2VuZTtcblxuICAgIHRoaXMucGhhc2VyR2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgICB0eXBlOiBQaGFzZXIuQVVUTyxcbiAgICAgIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICAgIGhlaWdodDogd2luZG93LmlubmVySGVpZ2h0LFxuICAgICAgYmFja2dyb3VuZENvbG9yOiAnIzBCMUQzQScsXG4gICAgICByZW5kZXI6IHtcbiAgICAgICAgYW50aWFsaWFzOiB0cnVlLFxuICAgICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICB9LFxuICAgICAgc2NhbGU6IHtcbiAgICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgICAgYXV0b0NlbnRlcjogUGhhc2VyLlNjYWxlLk5PX0NFTlRFUixcbiAgICAgIH0sXG4gICAgICBzY2VuZTogW2JyaWRnZVNjZW5lXSxcbiAgICB9KTtcblxuICAgIGJyaWRnZVNjZW5lLnNldENhbGxiYWNrcyh7XG4gICAgICBvbkZyZWlnaHRTaG9jazogKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgICAgIHRoaXMudWkudHJpZ2dlclZpYnJhdGlvblNob2NrKHRoaXMuZ2V0VmlicmF0aW9uRGFtcGluZygpKTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICAgIG9uQXVkaW9FdmVudDogKGV2KSA9PiB7XG4gICAgICAgIGlmIChldiA9PT0gJ2xhc2VyJykgdGhpcy5hdWRpby5wbGF5TGFzZXJXZWxkKCk7XG4gICAgICAgIGVsc2UgaWYgKGV2ID09PSAncnVtYmxlJykgdGhpcy5hdWRpby5wbGF5VHJ1Y2tSdW1ibGUoKTtcbiAgICAgICAgZWxzZSBpZiAoZXYgPT09ICdzdWNjZXNzJykgdGhpcy5hdWRpby5wbGF5U3VjY2VzcygpO1xuICAgICAgICBlbHNlIGlmIChldiA9PT0gJ2J1Y2tsZScpIHRoaXMuYXVkaW8ucGxheUJ1Y2tsZSgpO1xuICAgICAgfSxcbiAgICB9KTtcblxuICAgIHRoaXMucGhhc2VyR2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuICAgIHZvaWQgdGhpcy5oeWRyYXRlQW5kU2hvd1RpdGxlKCk7XG4gIH1cblxuICBwcml2YXRlIGFzeW5jIGh5ZHJhdGVBbmRTaG93VGl0bGUoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgY29uc3QgeyBzYXZlLCBoaWdoU2NvcmUgfSA9IGF3YWl0IGxvYWRQcm9ncmVzcygpO1xuICAgIHRoaXMubG9hZGVkU2F2ZSA9IHNhdmU7XG4gICAgdGhpcy5oaWdoU2NvcmUgPSBoaWdoU2NvcmU7XG5cbiAgICBiaW5kQXV0b1NhdmUoKCkgPT4gKHtcbiAgICAgIHNhdmU6IHRoaXMuc2F2ZSxcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuc2F2ZS5zY29yZSksXG4gICAgfSkpO1xuXG4gICAgY29uc3QgY2FuQ29udGludWUgPSBCb29sZWFuKHNhdmUgJiYgc2F2ZS5zaGlmdEluZGV4ID4gMCk7XG4gICAgdGhpcy51aS5zaG93VGl0bGUoY2FuQ29udGludWUsIChzYXZlPy5zaGlmdEluZGV4ID8/IDApICsgMSk7XG4gIH1cblxuICBwcml2YXRlIGdldFRvbGVyYW5jZUh1bmRyZWR0aHMoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gdGhpcy5zYXZlLnVwZ3JhZGVzLmNhbGlicmF0aW9uOyAvLyAwLCAxLCAyLCAzIGh1bmRyZWR0aHMgKDAuMDBtIC4uIDAuMDNtKVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRWaWJyYXRpb25EYW1waW5nKCk6IG51bWJlciB7XG4gICAgY29uc3QgdGFibGUgPSBbMCwgMC4zNSwgMC42NSwgMC45XTtcbiAgICByZXR1cm4gdGFibGVbdGhpcy5zYXZlLnVwZ3JhZGVzLndvcmtiZW5jaF0gPz8gMDtcbiAgfVxuXG4gIHByaXZhdGUgc3RhcnROZXdDb250cmFjdCgpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmNsZWFyVGltZXJzKCk7XG4gICAgdGhpcy5zYXZlID0gc3RydWN0dXJlZENsb25lKERFRkFVTFRfU0FWRSk7XG4gICAgdm9pZCBjbGVhclJ1blNhdmUoKTtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLnNwYW5JbmRleCA9IDA7XG4gICAgdGhpcy5iZWdpbkN1cnJlbnRTcGFuKCk7XG4gIH1cblxuICBwcml2YXRlIGNvbnRpbnVlU2F2ZWRDb250cmFjdCgpOiB2b2lkIHtcbiAgICB2b2lkIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmNsZWFyVGltZXJzKCk7XG4gICAgaWYgKHRoaXMubG9hZGVkU2F2ZSkge1xuICAgICAgdGhpcy5zYXZlID0gc3RydWN0dXJlZENsb25lKHRoaXMubG9hZGVkU2F2ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc2F2ZSA9IHN0cnVjdHVyZWRDbG9uZShERUZBVUxUX1NBVkUpO1xuICAgIH1cbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLnNwYW5JbmRleCA9IDA7XG4gICAgdGhpcy5iZWdpbkN1cnJlbnRTcGFuKCk7XG4gIH1cblxuICBwcml2YXRlIGJlZ2luQ3VycmVudFNwYW4oKTogdm9pZCB7XG4gICAgdGhpcy5jbGVhclRpbWVycygpO1xuICAgIGNvbnN0IHNoaWZ0ID0gU0hJRlRTW3RoaXMuc2F2ZS5zaGlmdEluZGV4XSA/PyBTSElGVFNbMF07XG4gICAgY29uc3Qgam9iID0gc2hpZnQuam9ic1t0aGlzLnNwYW5JbmRleF0gPz8gc2hpZnQuam9ic1swXTtcblxuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuYWN0aXZlSGF6YXJkID0gc2hpZnQuaGF6YXJkc1swXSA/PyBudWxsO1xuXG4gICAgY29uc3QgaGF6YXJkVGV4dCA9XG4gICAgICBzaGlmdC5oYXphcmRzLmxlbmd0aCA9PT0gMFxuICAgICAgICA/IG51bGxcbiAgICAgICAgOiBzaGlmdC5oYXphcmRzXG4gICAgICAgICAgICAubWFwKChoKSA9PlxuICAgICAgICAgICAgICBoID09PSAndGhlcm1hbCdcbiAgICAgICAgICAgICAgICA/ICdUSEVSTUFMJ1xuICAgICAgICAgICAgICAgIDogaCA9PT0gJ3ZpYnJhdGlvbidcbiAgICAgICAgICAgICAgICAgID8gJ1ZJQlJBVElPTidcbiAgICAgICAgICAgICAgICAgIDogaCA9PT0gJ3N1cmdlJ1xuICAgICAgICAgICAgICAgICAgICA/ICdQT1dFUiBTVVJHRSdcbiAgICAgICAgICAgICAgICAgICAgOiAnSElHSCBXSU5EJyxcbiAgICAgICAgICAgIClcbiAgICAgICAgICAgIC5qb2luKCcgXHUwMEI3ICcpO1xuXG4gICAgdGhpcy51aS51cGRhdGVIdWQoc2hpZnQuc2hpZnROdW1iZXIsIHRoaXMuc3BhbkluZGV4ICsgMSwgdGhpcy5zYXZlLmNyZWRpdHMsIHRoaXMubGl2ZXMsIGhhemFyZFRleHQpO1xuICAgIHRoaXMudWkubG9hZEpvYihqb2IsIHRoaXMuc2F2ZS51cGdyYWRlcyk7XG4gICAgdGhpcy5zY2VuZS5jb25maWd1cmVTaGlmdCh0aGlzLnNwYW5JbmRleCwgc2hpZnQuaGF6YXJkcywgdGhpcy5nZXRWaWJyYXRpb25EYW1waW5nKCkpO1xuXG4gICAgLy8gU2NoZWR1bGUgbWlkLWpvYiBUaGVybWFsIEV4cGFuc2lvbiBkcmlmdCBpZiBwcmVzZW50IG9uIHRoaXMgam9iXG4gICAgaWYgKGpvYi50aGVybWFsRHJpZnRIdW5kcmVkdGhzICYmIGpvYi50aGVybWFsVGVtcExhYmVsKSB7XG4gICAgICB0aGlzLnRoZXJtYWxUaW1lb3V0ID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgICAgICB0aGlzLnVpLmFwcGx5VGhlcm1hbFNoaWZ0KGpvYi50aGVybWFsRHJpZnRIdW5kcmVkdGhzISwgam9iLnRoZXJtYWxUZW1wTGFiZWwhKTtcbiAgICAgICAgdGhpcy5zY2VuZS50cmlnZ2VyVGhlcm1hbFZpc3VhbChqb2IudGhlcm1hbERyaWZ0SHVuZHJlZHRocyEpO1xuICAgICAgfSwgMzIwMCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBldmFsdWF0ZVN1Ym1pc3Npb24ocGxheWVySHVuZHJlZHRoczogbnVtYmVyLCB0YXJnZXRIdW5kcmVkdGhzOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuY2xlYXJUaW1lcnMoKTtcblxuICAgIGNvbnN0IHNoaWZ0ID0gU0hJRlRTW3RoaXMuc2F2ZS5zaGlmdEluZGV4XSA/PyBTSElGVFNbMF07XG4gICAgY29uc3Qgam9iID0gc2hpZnQuam9ic1t0aGlzLnNwYW5JbmRleF0gPz8gc2hpZnQuam9ic1swXTtcblxuICAgIGNvbnN0IGRpZmZIID0gcGxheWVySHVuZHJlZHRocyAtIHRhcmdldEh1bmRyZWR0aHM7XG4gICAgY29uc3QgYWJzRGlmZkggPSBNYXRoLmFicyhkaWZmSCk7XG4gICAgY29uc3QgdG9sZXJhbmNlSCA9IHRoaXMuZ2V0VG9sZXJhbmNlSHVuZHJlZHRocygpO1xuICAgIGNvbnN0IHBhc3NlZCA9IGFic0RpZmZIIDw9IHRvbGVyYW5jZUg7XG4gICAgY29uc3QgcGVyZmVjdCA9IGFic0RpZmZIID09PSAwO1xuXG4gICAgY29uc3QgZWFybmVkQ3JlZGl0cyA9IHBhc3NlZCA/IE1hdGgucm91bmQoam9iLmJhc2VSZXdhcmQgKiAocGVyZmVjdCA/IDEuMjUgOiAxLjApKSA6IDA7XG4gICAgY29uc3QgZWFybmVkU2NvcmUgPSBwYXNzZWQgPyAocGVyZmVjdCA/IDI1MCA6IDE4MCkgKyBzaGlmdC5zaGlmdE51bWJlciAqIDQwIDogMDtcblxuICAgIGNvbnN0IG91dGNvbWU6IFRlc3RPdXRjb21lID0ge1xuICAgICAgcGFzc2VkLFxuICAgICAgcGVyZmVjdCxcbiAgICAgIHBsYXllck1ldGVyczogcGxheWVySHVuZHJlZHRocyAvIDEwMCxcbiAgICAgIHRhcmdldE1ldGVyczogdGFyZ2V0SHVuZHJlZHRocyAvIDEwMCxcbiAgICAgIGRpZmZNZXRlcnM6IGRpZmZIIC8gMTAwLFxuICAgICAgZWFybmVkQ3JlZGl0cyxcbiAgICAgIGVhcm5lZFNjb3JlLFxuICAgIH07XG5cbiAgICB0aGlzLnNjcmVlbiA9ICd0ZXN0aW5nJztcbiAgICB0aGlzLnVpLnNldElucHV0TG9ja2VkKHRydWUpO1xuXG4gICAgdGhpcy5zY2VuZS5wbGF5RmFicmljYXRpb25BbmRUZXN0KG91dGNvbWUsICgpID0+IHtcbiAgICAgIHRoaXMuaGFuZGxlVGVzdENvbXBsZXRlKG91dGNvbWUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVUZXN0Q29tcGxldGUob3V0Y29tZTogVGVzdE91dGNvbWUpOiB2b2lkIHtcbiAgICB0aGlzLnVpLnNob3dSZXN1bHRCYW5uZXIob3V0Y29tZSk7XG5cbiAgICBpZiAob3V0Y29tZS5wYXNzZWQpIHtcbiAgICAgIHRoaXMuc2F2ZS5jcmVkaXRzICs9IG91dGNvbWUuZWFybmVkQ3JlZGl0cztcbiAgICAgIHRoaXMuc2F2ZS5zY29yZSArPSBvdXRjb21lLmVhcm5lZFNjb3JlO1xuICAgICAgaWYgKG91dGNvbWUucGVyZmVjdCkgdGhpcy5zYXZlLnBlcmZlY3RXZWxkcyArPSAxO1xuICAgICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zYXZlLnNjb3JlKTtcbiAgICAgIHRoaXMuc3BhbkluZGV4ICs9IDE7XG5cbiAgICAgIGNvbnN0IHNoaWZ0ID0gU0hJRlRTW3RoaXMuc2F2ZS5zaGlmdEluZGV4XSA/PyBTSElGVFNbMF07XG4gICAgICB0aGlzLnVpLnVwZGF0ZUh1ZChzaGlmdC5zaGlmdE51bWJlciwgTWF0aC5taW4oMywgdGhpcy5zcGFuSW5kZXggKyAxKSwgdGhpcy5zYXZlLmNyZWRpdHMsIHRoaXMubGl2ZXMsIG51bGwpO1xuICAgICAgdm9pZCBwZXJzaXN0UHJvZ3Jlc3ModGhpcy5zYXZlLCB0aGlzLmhpZ2hTY29yZSk7XG5cbiAgICAgIHRoaXMucmVzdWx0VGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgdGhpcy51aS5oaWRlUmVzdWx0QmFubmVyKCk7XG4gICAgICAgIGlmICh0aGlzLnNwYW5JbmRleCA+PSBzaGlmdC5qb2JzLmxlbmd0aCkge1xuICAgICAgICAgIHRoaXMuaGFuZGxlU2hpZnRDb21wbGV0ZSgpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuYmVnaW5DdXJyZW50U3BhbigpO1xuICAgICAgICB9XG4gICAgICB9LCAxNzUwKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSAxKTtcbiAgICAgIGNvbnN0IHNoaWZ0ID0gU0hJRlRTW3RoaXMuc2F2ZS5zaGlmdEluZGV4XSA/PyBTSElGVFNbMF07XG4gICAgICB0aGlzLnVpLnVwZGF0ZUh1ZChzaGlmdC5zaGlmdE51bWJlciwgdGhpcy5zcGFuSW5kZXggKyAxLCB0aGlzLnNhdmUuY3JlZGl0cywgdGhpcy5saXZlcywgbnVsbCk7XG5cbiAgICAgIHRoaXMucmVzdWx0VGltZW91dCA9IHdpbmRvdy5zZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgICAgdGhpcy51aS5oaWRlUmVzdWx0QmFubmVyKCk7XG4gICAgICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgICAgICB0aGlzLnNjcmVlbiA9ICdnYW1lb3Zlcic7XG4gICAgICAgICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zYXZlLnNjb3JlKTtcbiAgICAgICAgICB2b2lkIHBlcnNpc3RQcm9ncmVzcyh0aGlzLnNhdmUsIHRoaXMuaGlnaFNjb3JlKTtcbiAgICAgICAgICB0aGlzLnVpLnNob3dSZXBvcnQoZmFsc2UsIHRoaXMuc2F2ZS5zY29yZSwgdGhpcy5zYXZlLnBlcmZlY3RXZWxkcywgdGhpcy5oaWdoU2NvcmUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIC8vIFJldHJ5IHNhbWUgc3BhbiBjbGVhbmx5XG4gICAgICAgICAgdGhpcy5iZWdpbkN1cnJlbnRTcGFuKCk7XG4gICAgICAgIH1cbiAgICAgIH0sIDIxMDApO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlU2hpZnRDb21wbGV0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBjb21wbGV0ZWRTaGlmdE51bSA9IHRoaXMuc2F2ZS5zaGlmdEluZGV4ICsgMTtcbiAgICBpZiAodGhpcy5zYXZlLnNoaWZ0SW5kZXggPj0gU0hJRlRTLmxlbmd0aCAtIDEpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3ZpY3RvcnknO1xuICAgICAgdGhpcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLmhpZ2hTY29yZSwgdGhpcy5zYXZlLnNjb3JlKTtcbiAgICAgIHZvaWQgY2xlYXJSdW5TYXZlKCk7XG4gICAgICB2b2lkIHBlcnNpc3RQcm9ncmVzcyh0aGlzLnNhdmUsIHRoaXMuaGlnaFNjb3JlKTtcbiAgICAgIHRoaXMudWkuc2hvd1JlcG9ydCh0cnVlLCB0aGlzLnNhdmUuc2NvcmUsIHRoaXMuc2F2ZS5wZXJmZWN0V2VsZHMsIHRoaXMuaGlnaFNjb3JlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICB0aGlzLnNjcmVlbiA9ICdzaG9wJztcbiAgICB0aGlzLnNhdmUuc2hpZnRJbmRleCArPSAxO1xuICAgIHRoaXMuc3BhbkluZGV4ID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMzsgLy8gRnJlc2ggc3RydWN0dXJhbCBpbnNwZWN0aW9uIGtpdCBmb3IgbmV4dCBzaGlmdFxuICAgIHZvaWQgcGVyc2lzdFByb2dyZXNzKHRoaXMuc2F2ZSwgdGhpcy5oaWdoU2NvcmUpO1xuXG4gICAgY29uc3QgbmV4dFNoaWZ0ID0gU0hJRlRTW3RoaXMuc2F2ZS5zaGlmdEluZGV4XTtcbiAgICB0aGlzLnVpLnNob3dTaG9wKGNvbXBsZXRlZFNoaWZ0TnVtLCB0aGlzLnNhdmUuY3JlZGl0cywgdGhpcy5zYXZlLnVwZ3JhZGVzLCBgJHtuZXh0U2hpZnQubmFtZX0gXHUyMDE0ICR7bmV4dFNoaWZ0LnN1YnRpdGxlfWApO1xuICB9XG5cbiAgcHJpdmF0ZSBidXlVcGdyYWRlKGtleTogJ2NhbGlicmF0aW9uJyB8ICdjbGFtcHMnIHwgJ3dvcmtiZW5jaCcpOiB2b2lkIHtcbiAgICBjb25zdCBzcGVjID0gVVBHUkFERV9TUEVDUy5maW5kKCh1KSA9PiB1LmtleSA9PT0ga2V5KTtcbiAgICBpZiAoIXNwZWMpIHJldHVybjtcbiAgICBjb25zdCBsdmwgPSB0aGlzLnNhdmUudXBncmFkZXNba2V5XTtcbiAgICBpZiAobHZsID49IDMpIHJldHVybjtcbiAgICBjb25zdCBjb3N0ID0gc3BlYy5jb3N0c1tsdmxdO1xuICAgIGlmICh0aGlzLnNhdmUuY3JlZGl0cyA8IGNvc3QpIHJldHVybjtcblxuICAgIHRoaXMuc2F2ZS5jcmVkaXRzIC09IGNvc3Q7XG4gICAgdGhpcy5zYXZlLnVwZ3JhZGVzW2tleV0gPSBsdmwgKyAxO1xuICAgIHZvaWQgcGVyc2lzdFByb2dyZXNzKHRoaXMuc2F2ZSwgdGhpcy5oaWdoU2NvcmUpO1xuXG4gICAgY29uc3QgbmV4dFNoaWZ0ID0gU0hJRlRTW3RoaXMuc2F2ZS5zaGlmdEluZGV4XTtcbiAgICB0aGlzLnVpLnNob3dTaG9wKHRoaXMuc2F2ZS5zaGlmdEluZGV4LCB0aGlzLnNhdmUuY3JlZGl0cywgdGhpcy5zYXZlLnVwZ3JhZGVzLCBgJHtuZXh0U2hpZnQubmFtZX0gXHUyMDE0ICR7bmV4dFNoaWZ0LnN1YnRpdGxlfWApO1xuICB9XG5cbiAgcHJpdmF0ZSBhZHZhbmNlVG9OZXh0U2hpZnQoKTogdm9pZCB7XG4gICAgdGhpcy5iZWdpbkN1cnJlbnRTcGFuKCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyVGltZXJzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnRoZXJtYWxUaW1lb3V0ICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudGhlcm1hbFRpbWVvdXQpO1xuICAgICAgdGhpcy50aGVybWFsVGltZW91dCA9IG51bGw7XG4gICAgfVxuICAgIGlmICh0aGlzLnJlc3VsdFRpbWVvdXQgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5yZXN1bHRUaW1lb3V0KTtcbiAgICAgIHRoaXMucmVzdWx0VGltZW91dCA9IG51bGw7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRTdGF0ZVNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHNjb3JlOiB0aGlzLnNhdmUuc2NvcmUsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIGNyZWRpdHM6IHRoaXMuc2F2ZS5jcmVkaXRzLFxuICAgICAgc2hpZnQ6IHRoaXMuc2F2ZS5zaGlmdEluZGV4ICsgMSxcbiAgICAgIHNwYW46IHRoaXMuc3BhbkluZGV4ICsgMSxcbiAgICAgIHBlcmZlY3RXZWxkczogdGhpcy5zYXZlLnBlcmZlY3RXZWxkcyxcbiAgICAgIHVwZ3JhZGVzOiB7IC4uLnRoaXMuc2F2ZS51cGdyYWRlcyB9LFxuICAgICAgYWN0aXZlSGF6YXJkOiB0aGlzLmFjdGl2ZUhhemFyZCxcbiAgICAgIHBsYXllcjogdGhpcy5zY2VuZSA/IHRoaXMuc2NlbmUuZ2V0UGxheWVyUG9zaXRpb24oKSA6IHsgeDogMCwgeTogMCB9LFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZ2lzdGVyV2luZG93SGFuZGxlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNlbGYgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4gc2VsZi5nZXRTdGF0ZVNuYXBzaG90KCk7XG4gICAgICB9LFxuICAgICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHN0ZXBzOyBpKyspIHtcbiAgICAgICAgICBzZWxmLnNjZW5lPy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZSgpIHtcbiAgICAgICAgc2VsZi5wYXVzZWQgPSB0cnVlO1xuICAgICAgICBzZWxmLnBoYXNlckdhbWUuc2NlbmUucGF1c2UoJ0JyaWRnZVNjZW5lJyk7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBzZWxmLnBhdXNlZCA9IGZhbHNlO1xuICAgICAgICBzZWxmLnBoYXNlckdhbWUuc2NlbmUucmVzdW1lKCdCcmlkZ2VTY2VuZScpO1xuICAgICAgfSxcbiAgICAgIGRlYnVnQWxpZ25BbmRTb2x2ZSgpIHtcbiAgICAgICAgc2VsZi51aS5kZWJ1Z0FsaWduQW5kU29sdmUoKTtcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZG9jdW1lbnQuZm9udHM/LnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IGRvY3VtZW50LmZvbnRzLnJlYWR5O1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gUHJvY2VlZCBldmVuIGlmIGZvbnQgcmVhZGluZXNzIHJlamVjdHNcbiAgICB9XG4gIH1cbiAgbmV3IFByZWNpc2lvbkJyaWRnZUdhbWUoKTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jb25zdCBUUkFDS1M6IFJlY29yZDxzdHJpbmcsIHN0cmluZz4gPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby93b3Jrc2hvcF9iZ20ubXAzJyxcbiAgc25hcDogJ2Fzc2V0cy9hdWRpby9yYWlsX3NuYXAud2F2JyxcbiAgYW5uZXg6ICdhc3NldHMvYXVkaW8vYW5uZXhfemVyby53YXYnLFxuICBjbGljazogJ2Fzc2V0cy9hdWRpby91aV9jbGljay53YXYnLFxuICBsYXNlcjogJ2Fzc2V0cy9hdWRpby9sYXNlcl93ZWxkLndhdicsXG4gIHN1Y2Nlc3M6ICdhc3NldHMvYXVkaW8vc3VjY2Vzc19jaGltZS53YXYnLFxuICBidWNrbGU6ICdhc3NldHMvYXVkaW8vYnVja2xlX2ZhaWwud2F2JyxcbiAgcnVtYmxlOiAnYXNzZXRzL2F1ZGlvL3RydWNrX3J1bWJsZS53YXYnLFxuICBhbGVydDogJ2Fzc2V0cy9hdWRpby9oYXphcmRfYWxlcnQud2F2Jyxcbn07XG5cbmV4cG9ydCBjbGFzcyBXb3Jrc2hvcEF1ZGlvIHtcbiAgcHJpdmF0ZSBtZ3I6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBsb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBsb2FkUHJvbWlzZTogUHJvbWlzZTx2b2lkPiB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLm1nciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAncHJlY2lzaW9uX2JyaWRnZV9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGFzeW5jIHVubG9ja0FuZFN0YXJ0QmdtKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGF3YWl0IHRoaXMubWdyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5sb2FkZWQpIHtcbiAgICAgIGlmICghdGhpcy5sb2FkUHJvbWlzZSkge1xuICAgICAgICB0aGlzLmxvYWRQcm9taXNlID0gdGhpcy5tZ3IubG9hZChUUkFDS1MpLnRoZW4oKCkgPT4ge1xuICAgICAgICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgICBhd2FpdCB0aGlzLmxvYWRQcm9taXNlO1xuICAgIH1cbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCAmJiB0aGlzLmxvYWRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZU11dGUoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWdyLnRvZ2dsZU11dGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc2FmZVBsYXkoa2V5OiBzdHJpbmcsIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5tZ3IucGxheVNmeChrZXksIG9wdHMpO1xuICB9XG5cbiAgcHVibGljIHBsYXlTbmFwKCk6IHZvaWQge1xuICAgIHRoaXMuc2FmZVBsYXkoJ3NuYXAnLCB7IHZvbHVtZTogMC43OCwgaml0dGVyOiAwLjA1IH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlBbm5leCgpOiB2b2lkIHtcbiAgICB0aGlzLnNhZmVQbGF5KCdhbm5leCcsIHsgdm9sdW1lOiAwLjcyLCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMuc2FmZVBsYXkoJ2NsaWNrJywgeyB2b2x1bWU6IDAuNTIsIGppdHRlcjogMC4wNSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5TGFzZXJXZWxkKCk6IHZvaWQge1xuICAgIHRoaXMuc2FmZVBsYXkoJ2xhc2VyJywgeyB2b2x1bWU6IDAuOCB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5U3VjY2VzcygpOiB2b2lkIHtcbiAgICB0aGlzLnNhZmVQbGF5KCdzdWNjZXNzJywgeyB2b2x1bWU6IDAuODIgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUJ1Y2tsZSgpOiB2b2lkIHtcbiAgICB0aGlzLnNhZmVQbGF5KCdidWNrbGUnLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VHJ1Y2tSdW1ibGUoKTogdm9pZCB7XG4gICAgdGhpcy5zYWZlUGxheSgncnVtYmxlJywgeyB2b2x1bWU6IDAuNjUgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUhhemFyZEFsZXJ0KCk6IHZvaWQge1xuICAgIHRoaXMuc2FmZVBsYXkoJ2FsZXJ0JywgeyB2b2x1bWU6IDAuNiB9KTtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgU2hpZnRDb25maWcsIFN0cnV0Sm9iIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTSElGVFM6IFNoaWZ0Q29uZmlnW10gPSBbXG4gIHtcbiAgICBzaGlmdE51bWJlcjogMSxcbiAgICBuYW1lOiAnV2VzdCBBcHByb2FjaCcsXG4gICAgc3VidGl0bGU6ICdBbGlnbiBkZWNpbWFsIHBvaW50cyAmIGFubmV4IHRyYWlsaW5nIHplcm9zLicsXG4gICAgaGF6YXJkczogW10sXG4gICAgam9iczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3MxLTEnLFxuICAgICAgICBzaGlmdDogMSxcbiAgICAgICAgc3BhbkluZGV4OiAxLFxuICAgICAgICBvcDogJysnLFxuICAgICAgICB0ZXJtQVN0cjogJzEyLjQnLFxuICAgICAgICB0ZXJtQlN0cjogJzMuNzUnLFxuICAgICAgICBpbml0T2Zmc2V0QTogLTEsXG4gICAgICAgIGluaXRPZmZzZXRCOiAxLFxuICAgICAgICBiYXNlUmV3YXJkOiAxMDAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3MxLTInLFxuICAgICAgICBzaGlmdDogMSxcbiAgICAgICAgc3BhbkluZGV4OiAyLFxuICAgICAgICBvcDogJy0nLFxuICAgICAgICB0ZXJtQVN0cjogJzkuNicsXG4gICAgICAgIHRlcm1CU3RyOiAnNC4yNScsXG4gICAgICAgIGluaXRPZmZzZXRBOiAxLFxuICAgICAgICBpbml0T2Zmc2V0QjogLTEsXG4gICAgICAgIGJhc2VSZXdhcmQ6IDExMCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnczEtMycsXG4gICAgICAgIHNoaWZ0OiAxLFxuICAgICAgICBzcGFuSW5kZXg6IDMsXG4gICAgICAgIG9wOiAnKycsXG4gICAgICAgIHRlcm1BU3RyOiAnMTQuOCcsXG4gICAgICAgIHRlcm1CU3RyOiAnNS4zNicsXG4gICAgICAgIGluaXRPZmZzZXRBOiAtMSxcbiAgICAgICAgaW5pdE9mZnNldEI6IDEsXG4gICAgICAgIGJhc2VSZXdhcmQ6IDEyMCxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIHNoaWZ0TnVtYmVyOiAyLFxuICAgIG5hbWU6ICdTdW5iYWtlZCBBcmNoJyxcbiAgICBzdWJ0aXRsZTogJ1dhdGNoIGZvciBUaGVybWFsIEV4cGFuc2lvbiBzaGlmdGluZyBzdHJ1dCBsZW5ndGhzIScsXG4gICAgaGF6YXJkczogWyd0aGVybWFsJ10sXG4gICAgam9iczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3MyLTEnLFxuICAgICAgICBzaGlmdDogMixcbiAgICAgICAgc3BhbkluZGV4OiAxLFxuICAgICAgICBvcDogJysnLFxuICAgICAgICB0ZXJtQVN0cjogJzExLjUnLFxuICAgICAgICB0ZXJtQlN0cjogJzYuNDgnLFxuICAgICAgICBpbml0T2Zmc2V0QTogMSxcbiAgICAgICAgaW5pdE9mZnNldEI6IC0xLFxuICAgICAgICB0aGVybWFsRHJpZnRIdW5kcmVkdGhzOiAxNSxcbiAgICAgICAgdGhlcm1hbFRlbXBMYWJlbDogJysxMlx1MDBCMEMnLFxuICAgICAgICBiYXNlUmV3YXJkOiAxMzAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3MyLTInLFxuICAgICAgICBzaGlmdDogMixcbiAgICAgICAgc3BhbkluZGV4OiAyLFxuICAgICAgICBvcDogJy0nLFxuICAgICAgICB0ZXJtQVN0cjogJzE4LjUnLFxuICAgICAgICB0ZXJtQlN0cjogJzYuMjgnLFxuICAgICAgICBpbml0T2Zmc2V0QTogLTEsXG4gICAgICAgIGluaXRPZmZzZXRCOiAxLFxuICAgICAgICB0aGVybWFsRHJpZnRIdW5kcmVkdGhzOiAtMTAsXG4gICAgICAgIHRoZXJtYWxUZW1wTGFiZWw6ICctOFx1MDBCMEMnLFxuICAgICAgICBiYXNlUmV3YXJkOiAxNDAsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3MyLTMnLFxuICAgICAgICBzaGlmdDogMixcbiAgICAgICAgc3BhbkluZGV4OiAzLFxuICAgICAgICBvcDogJysnLFxuICAgICAgICB0ZXJtQVN0cjogJzE1Ljc1JyxcbiAgICAgICAgdGVybUJTdHI6ICc4LjYnLFxuICAgICAgICBpbml0T2Zmc2V0QTogMSxcbiAgICAgICAgaW5pdE9mZnNldEI6IC0xLFxuICAgICAgICB0aGVybWFsRHJpZnRIdW5kcmVkdGhzOiAyMCxcbiAgICAgICAgdGhlcm1hbFRlbXBMYWJlbDogJysxNlx1MDBCMEMnLFxuICAgICAgICBiYXNlUmV3YXJkOiAxNTAsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBzaGlmdE51bWJlcjogMyxcbiAgICBuYW1lOiAnRnJlaWdodCBWaWFkdWN0JyxcbiAgICBzdWJ0aXRsZTogJ1Bhc3NpbmcgZnJlaWdodCB0cnVja3MgdHJpZ2dlciBWaWJyYXRpb24gU2hvY2tzICYgSGlnaCBXaW5kcy4nLFxuICAgIGhhemFyZHM6IFsndmlicmF0aW9uJywgJ3dpbmQnXSxcbiAgICBqb2JzOiBbXG4gICAgICB7XG4gICAgICAgIGlkOiAnczMtMScsXG4gICAgICAgIHNoaWZ0OiAzLFxuICAgICAgICBzcGFuSW5kZXg6IDEsXG4gICAgICAgIG9wOiAnLScsXG4gICAgICAgIHRlcm1BU3RyOiAnMjEuNCcsXG4gICAgICAgIHRlcm1CU3RyOiAnNy44NScsXG4gICAgICAgIGluaXRPZmZzZXRBOiAtMSxcbiAgICAgICAgaW5pdE9mZnNldEI6IDEsXG4gICAgICAgIGJhc2VSZXdhcmQ6IDE1MCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnczMtMicsXG4gICAgICAgIHNoaWZ0OiAzLFxuICAgICAgICBzcGFuSW5kZXg6IDIsXG4gICAgICAgIG9wOiAnKycsXG4gICAgICAgIHRlcm1BU3RyOiAnMTMuOScsXG4gICAgICAgIHRlcm1CU3RyOiAnOS40NycsXG4gICAgICAgIGluaXRPZmZzZXRBOiAxLFxuICAgICAgICBpbml0T2Zmc2V0QjogLTEsXG4gICAgICAgIGJhc2VSZXdhcmQ6IDE2MCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnczMtMycsXG4gICAgICAgIHNoaWZ0OiAzLFxuICAgICAgICBzcGFuSW5kZXg6IDMsXG4gICAgICAgIG9wOiAnLScsXG4gICAgICAgIHRlcm1BU3RyOiAnMjUuMicsXG4gICAgICAgIHRlcm1CU3RyOiAnOC42NCcsXG4gICAgICAgIGluaXRPZmZzZXRBOiAtMSxcbiAgICAgICAgaW5pdE9mZnNldEI6IDEsXG4gICAgICAgIGJhc2VSZXdhcmQ6IDE3MCxcbiAgICAgIH0sXG4gICAgXSxcbiAgfSxcbiAge1xuICAgIHNoaWZ0TnVtYmVyOiA0LFxuICAgIG5hbWU6ICdOaWdodCBTaGlmdCBTdXJnZScsXG4gICAgc3VidGl0bGU6ICdQb3dlciBTdXJnZXMgZGltIHRoZSBiYXkgXHUyMDE0IHRyYWNrIHlvdXIgYXJjLXdlbGRlciB0b3JjaCEnLFxuICAgIGhhemFyZHM6IFsnc3VyZ2UnLCAndGhlcm1hbCddLFxuICAgIGpvYnM6IFtcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzNC0xJyxcbiAgICAgICAgc2hpZnQ6IDQsXG4gICAgICAgIHNwYW5JbmRleDogMSxcbiAgICAgICAgb3A6ICcrJyxcbiAgICAgICAgdGVybUFTdHI6ICcxNi44JyxcbiAgICAgICAgdGVybUJTdHI6ICcxMi41NScsXG4gICAgICAgIGluaXRPZmZzZXRBOiAxLFxuICAgICAgICBpbml0T2Zmc2V0QjogLTEsXG4gICAgICAgIHRoZXJtYWxEcmlmdEh1bmRyZWR0aHM6IDEwLFxuICAgICAgICB0aGVybWFsVGVtcExhYmVsOiAnKzlcdTAwQjBDJyxcbiAgICAgICAgYmFzZVJld2FyZDogMTgwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzNC0yJyxcbiAgICAgICAgc2hpZnQ6IDQsXG4gICAgICAgIHNwYW5JbmRleDogMixcbiAgICAgICAgb3A6ICctJyxcbiAgICAgICAgdGVybUFTdHI6ICcyNC4wJyxcbiAgICAgICAgdGVybUJTdHI6ICc5LjM2JyxcbiAgICAgICAgaW5pdE9mZnNldEE6IC0xLFxuICAgICAgICBpbml0T2Zmc2V0QjogMSxcbiAgICAgICAgdGhlcm1hbERyaWZ0SHVuZHJlZHRoczogLTE1LFxuICAgICAgICB0aGVybWFsVGVtcExhYmVsOiAnLTExXHUwMEIwQycsXG4gICAgICAgIGJhc2VSZXdhcmQ6IDE5MCxcbiAgICAgIH0sXG4gICAgICB7XG4gICAgICAgIGlkOiAnczQtMycsXG4gICAgICAgIHNoaWZ0OiA0LFxuICAgICAgICBzcGFuSW5kZXg6IDMsXG4gICAgICAgIG9wOiAnKycsXG4gICAgICAgIHRlcm1BU3RyOiAnMTkuNDUnLFxuICAgICAgICB0ZXJtQlN0cjogJzE0LjgnLFxuICAgICAgICBpbml0T2Zmc2V0QTogMSxcbiAgICAgICAgaW5pdE9mZnNldEI6IC0xLFxuICAgICAgICB0aGVybWFsRHJpZnRIdW5kcmVkdGhzOiAyNSxcbiAgICAgICAgdGhlcm1hbFRlbXBMYWJlbDogJysxOFx1MDBCMEMnLFxuICAgICAgICBiYXNlUmV3YXJkOiAyMDAsXG4gICAgICB9LFxuICAgIF0sXG4gIH0sXG4gIHtcbiAgICBzaGlmdE51bWJlcjogNSxcbiAgICBuYW1lOiAnQ2VudGVyIE1hc3RlciBTcGFuJyxcbiAgICBzdWJ0aXRsZTogJ0Z1bGwgY2FueW9uIGNvbmRpdGlvbnM6IFRoZXJtYWwsIFZpYnJhdGlvbiwgU3VyZ2UgJiBXaW5kIScsXG4gICAgaGF6YXJkczogWyd0aGVybWFsJywgJ3ZpYnJhdGlvbicsICdzdXJnZScsICd3aW5kJ10sXG4gICAgam9iczogW1xuICAgICAge1xuICAgICAgICBpZDogJ3M1LTEnLFxuICAgICAgICBzaGlmdDogNSxcbiAgICAgICAgc3BhbkluZGV4OiAxLFxuICAgICAgICBvcDogJy0nLFxuICAgICAgICB0ZXJtQVN0cjogJzMwLjUnLFxuICAgICAgICB0ZXJtQlN0cjogJzE0Ljc4JyxcbiAgICAgICAgaW5pdE9mZnNldEE6IC0xLFxuICAgICAgICBpbml0T2Zmc2V0QjogMSxcbiAgICAgICAgdGhlcm1hbERyaWZ0SHVuZHJlZHRoczogMTIsXG4gICAgICAgIHRoZXJtYWxUZW1wTGFiZWw6ICcrMTBcdTAwQjBDJyxcbiAgICAgICAgYmFzZVJld2FyZDogMjEwLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgaWQ6ICdzNS0yJyxcbiAgICAgICAgc2hpZnQ6IDUsXG4gICAgICAgIHNwYW5JbmRleDogMixcbiAgICAgICAgb3A6ICcrJyxcbiAgICAgICAgdGVybUFTdHI6ICcyMi42JyxcbiAgICAgICAgdGVybUJTdHI6ICcxOC45NScsXG4gICAgICAgIGluaXRPZmZzZXRBOiAxLFxuICAgICAgICBpbml0T2Zmc2V0QjogLTEsXG4gICAgICAgIHRoZXJtYWxEcmlmdEh1bmRyZWR0aHM6IC0yMCxcbiAgICAgICAgdGhlcm1hbFRlbXBMYWJlbDogJy0xNFx1MDBCMEMnLFxuICAgICAgICBiYXNlUmV3YXJkOiAyMjUsXG4gICAgICB9LFxuICAgICAge1xuICAgICAgICBpZDogJ3M1LTMnLFxuICAgICAgICBzaGlmdDogNSxcbiAgICAgICAgc3BhbkluZGV4OiAzLFxuICAgICAgICBvcDogJy0nLFxuICAgICAgICB0ZXJtQVN0cjogJzQwLjAnLFxuICAgICAgICB0ZXJtQlN0cjogJzE2LjQ3JyxcbiAgICAgICAgaW5pdE9mZnNldEE6IC0xLFxuICAgICAgICBpbml0T2Zmc2V0QjogMSxcbiAgICAgICAgdGhlcm1hbERyaWZ0SHVuZHJlZHRoczogMTUsXG4gICAgICAgIHRoZXJtYWxUZW1wTGFiZWw6ICcrMTNcdTAwQjBDJyxcbiAgICAgICAgYmFzZVJld2FyZDogMjUwLFxuICAgICAgfSxcbiAgICBdLFxuICB9LFxuXTtcblxuLyoqIENvbnZlcnQgYSBkZWNpbWFsIHN0cmluZyBsaWtlIFwiMTIuNFwiIHRvIGV4YWN0IGludGVnZXIgaHVuZHJlZHRocyAoMTI0MCkuICovXG5leHBvcnQgZnVuY3Rpb24gcGFyc2VIdW5kcmVkdGhzKHN0cjogc3RyaW5nKTogbnVtYmVyIHtcbiAgY29uc3QgY2xlYW4gPSBzdHIudHJpbSgpO1xuICBjb25zdCBuZWcgPSBjbGVhbi5zdGFydHNXaXRoKCctJyk7XG4gIGNvbnN0IGJvZHkgPSBuZWcgPyBjbGVhbi5zbGljZSgxKSA6IGNsZWFuO1xuICBjb25zdCBbd2hvbGVQYXJ0ID0gJzAnLCBmcmFjUGFydCA9ICcnXSA9IGJvZHkuc3BsaXQoJy4nKTtcbiAgY29uc3Qgd2hvbGUgPSBwYXJzZUludCh3aG9sZVBhcnQgfHwgJzAnLCAxMCk7XG4gIGNvbnN0IGZyYWNQYWRkZWQgPSAoZnJhY1BhcnQgKyAnMDAnKS5zbGljZSgwLCAyKTtcbiAgY29uc3QgZnJhYyA9IHBhcnNlSW50KGZyYWNQYWRkZWQsIDEwKTtcbiAgY29uc3QgdG90YWwgPSB3aG9sZSAqIDEwMCArIGZyYWM7XG4gIHJldHVybiBuZWcgPyAtdG90YWwgOiB0b3RhbDtcbn1cblxuLyoqIEZvcm1hdCBpbnRlZ2VyIGh1bmRyZWR0aHMgKGUuZy4gMTI0MCkgdG8gc3RyaW5nIHdpdGggMiBkZWNpbWFscyAoXCIxMi40MFwiKS4gKi9cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRIdW5kcmVkdGhzKGg6IG51bWJlciwga2VlcFRyYWlsaW5nWmVybyA9IHRydWUpOiBzdHJpbmcge1xuICBjb25zdCBuZWcgPSBoIDwgMDtcbiAgY29uc3QgYWJzID0gTWF0aC5hYnMoTWF0aC5yb3VuZChoKSk7XG4gIGNvbnN0IHdob2xlID0gTWF0aC5mbG9vcihhYnMgLyAxMDApO1xuICBjb25zdCBmcmFjID0gYWJzICUgMTAwO1xuICBjb25zdCBmcmFjU3RyID0gZnJhYy50b1N0cmluZygpLnBhZFN0YXJ0KDIsICcwJyk7XG4gIGNvbnN0IHJhdyA9IGAke25lZyA/ICctJyA6ICcnfSR7d2hvbGV9LiR7ZnJhY1N0cn1gO1xuICBpZiAoIWtlZXBUcmFpbGluZ1plcm8gJiYgZnJhY1N0ci5lbmRzV2l0aCgnMCcpKSB7XG4gICAgcmV0dXJuIGAke25lZyA/ICctJyA6ICcnfSR7d2hvbGV9LiR7ZnJhY1N0clswXX1gO1xuICB9XG4gIHJldHVybiByYXc7XG59XG5cbi8qKiBDb21wdXRlIGV4YWN0IHRhcmdldCBhbnN3ZXIgaW4gaHVuZHJlZHRocyBmb3IgYSBqb2IgKyBhcHBsaWVkIHRoZXJtYWwgZHJpZnQuICovXG5leHBvcnQgZnVuY3Rpb24gY29tcHV0ZVRhcmdldEh1bmRyZWR0aHMoam9iOiBTdHJ1dEpvYiwgYXBwbGllZERyaWZ0SHVuZHJlZHRoczogbnVtYmVyKTogbnVtYmVyIHtcbiAgY29uc3QgYSA9IHBhcnNlSHVuZHJlZHRocyhqb2IudGVybUFTdHIpICsgYXBwbGllZERyaWZ0SHVuZHJlZHRocztcbiAgY29uc3QgYiA9IHBhcnNlSHVuZHJlZHRocyhqb2IudGVybUJTdHIpO1xuICByZXR1cm4gam9iLm9wID09PSAnKycgPyBhICsgYiA6IGEgLSBiO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIFVwZ3JhZGVTcGVjIHtcbiAga2V5OiAnY2FsaWJyYXRpb24nIHwgJ2NsYW1wcycgfCAnd29ya2JlbmNoJztcbiAgbmFtZTogc3RyaW5nO1xuICBkZXNjcmlwdGlvbjogc3RyaW5nO1xuICBjb3N0czogW251bWJlciwgbnVtYmVyLCBudW1iZXJdO1xuICBsZXZlbExhYmVsczogW3N0cmluZywgc3RyaW5nLCBzdHJpbmcsIHN0cmluZ107XG59XG5cbmV4cG9ydCBjb25zdCBVUEdSQURFX1NQRUNTOiBVcGdyYWRlU3BlY1tdID0gW1xuICB7XG4gICAga2V5OiAnY2FsaWJyYXRpb24nLFxuICAgIG5hbWU6ICdQcmVjaXNpb24gQ2FsaWJyYXRpb24nLFxuICAgIGRlc2NyaXB0aW9uOiAnV2lkZW5zIGxhc2VyIGN1dHRlciBzYWZldHkgdG9sZXJhbmNlIG1hcmdpbiB3aGlsZSBrZWVwaW5nIFBlcmZlY3QgV2VsZCBib251c2VzLicsXG4gICAgY29zdHM6IFsxNDAsIDI0MCwgMzYwXSxcbiAgICBsZXZlbExhYmVsczogWydcdTAwQjEwLjAwIG0nLCAnXHUwMEIxMC4wMSBtJywgJ1x1MDBCMTAuMDIgbScsICdcdTAwQjEwLjAzIG0nXSxcbiAgfSxcbiAge1xuICAgIGtleTogJ2NsYW1wcycsXG4gICAgbmFtZTogJ0F1dG9tYXRlZCBDbGFtcHMnLFxuICAgIGRlc2NyaXB0aW9uOiAnRmFzdGVyIG1hZ25ldGljIHJhaWwgbG9jazsgTHYgMiBhdXRvLWNsYW1wcyBSb3cgQSwgTHYgMyBhdXRvLWNsYW1wcyBib3RoIHJvd3MuJyxcbiAgICBjb3N0czogWzEyMCwgMjIwLCAzNDBdLFxuICAgIGxldmVsTGFiZWxzOiBbJ01hbnVhbCcsICdGYXN0IFNuYXAnLCAnQXV0byBSb3cgQScsICdGdWxsIEF1dG8nXSxcbiAgfSxcbiAge1xuICAgIGtleTogJ3dvcmtiZW5jaCcsXG4gICAgbmFtZTogJ1JlaW5mb3JjZWQgV29ya2JlbmNoJyxcbiAgICBkZXNjcmlwdGlvbjogJ0hlYXZ5IGRhbXBpbmcgaW5zdWxhdGlvbiB0aGF0IHN1cHByZXNzZXMgZnJlaWdodCB0cnVjayB2aWJyYXRpb24gc2hvY2sgaW50ZXJmZXJlbmNlLicsXG4gICAgY29zdHM6IFsxMzAsIDIzMCwgMzUwXSxcbiAgICBsZXZlbExhYmVsczogWycwJSBEYW1wJywgJzM1JSBEYW1wJywgJzY1JSBEYW1wJywgJzkwJSBEYW1wJ10sXG4gIH0sXG5dO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB0eXBlIHsgSGF6YXJkVHlwZSwgVGVzdE91dGNvbWUgfSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBTY3JhcFBhcnRpY2xlIHtcbiAgZ2Z4OiBQaGFzZXIuR2FtZU9iamVjdHMuUmVjdGFuZ2xlO1xuICB2eDogbnVtYmVyO1xuICB2eTogbnVtYmVyO1xuICByb3RTcGVlZDogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3BhcmtQYXJ0aWNsZSB7XG4gIGdmeDogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgQnJpZGdlU2NlbmVDYWxsYmFja3Mge1xuICBvbkZyZWlnaHRTaG9jaz86ICgpID0+IHZvaWQ7XG4gIG9uQXVkaW9FdmVudD86IChldjogJ2xhc2VyJyB8ICdydW1ibGUnIHwgJ3N1Y2Nlc3MnIHwgJ2J1Y2tsZScpID0+IHZvaWQ7XG59XG5cbmV4cG9ydCBjbGFzcyBCcmlkZ2VTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHByaXZhdGUgYmchOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZ3JpZEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0cnVzc0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSB0aGVybWFsT3ZlcmxheSE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBzdXJnZU1hc2tHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSB3b3JrYmVuY2hTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZmFicmljYXRvclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSB0ZXN0VHJ1Y2shOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgZnJlaWdodFRydWNrITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIHByaXZhdGUgY2FsbG91dFRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBzcGFuTGFiZWxUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG5cbiAgcHJpdmF0ZSBzY3JhcHM6IFNjcmFwUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIHNwYXJrczogU3BhcmtQYXJ0aWNsZVtdID0gW107XG5cbiAgcHJpdmF0ZSBjYWxsYmFja3M6IEJyaWRnZVNjZW5lQ2FsbGJhY2tzID0ge307XG4gIHByaXZhdGUgY29tcGxldGVkU3BhbnMgPSAwOyAvLyAwLi4zIGluIGN1cnJlbnQgc2hpZnRcbiAgcHJpdmF0ZSBhY3RpdmVTcGFuSWR4ID0gMDtcbiAgcHJpdmF0ZSBhY3RpdmVIYXphcmRzOiBTZXQ8SGF6YXJkVHlwZT4gPSBuZXcgU2V0KCk7XG5cbiAgLy8gR2VvbWV0cnkgbWV0cmljcyB1cGRhdGVkIG9uIHJlc2l6ZVxuICBwcml2YXRlIGJyaWRnZVN0YXJ0WCA9IDQ4MDtcbiAgcHJpdmF0ZSBicmlkZ2VFbmRYID0gMTIyMDtcbiAgcHJpdmF0ZSBkZWNrWSA9IDM0MDtcbiAgcHJpdmF0ZSB0cnVzc0hlaWdodCA9IDEwNTtcbiAgcHJpdmF0ZSBsb3dlckRlY2tZID0gNTYwO1xuICBwcml2YXRlIHdiWCA9IDI0MDtcbiAgcHJpdmF0ZSB3YlkgPSAzOTA7XG5cbiAgLy8gRHluYW1pYyBhbmltYXRpb24gc3RhdGVcbiAgcHJpdmF0ZSBlbGFwc2VkID0gMDtcbiAgcHJpdmF0ZSBzdXJnZUFjdGl2ZSA9IGZhbHNlO1xuICBwcml2YXRlIHN1cmdlQWxwaGEgPSAwO1xuICBwcml2YXRlIHN1cmdlVGltZXIgPSAwO1xuICBwcml2YXRlIHRoZXJtYWxHbG93Q29sb3I6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHRoZXJtYWxHbG93QWxwaGEgPSAwO1xuXG4gIHByaXZhdGUgZnJlaWdodFRpbWVyID0gNS41O1xuICBwcml2YXRlIGZyZWlnaHRBY3RpdmUgPSBmYWxzZTtcbiAgcHJpdmF0ZSBmcmVpZ2h0U2hvY2tTZW50ID0gZmFsc2U7XG4gIHByaXZhdGUgdmlicmF0aW9uRGFtcGluZyA9IDA7XG5cbiAgcHJpdmF0ZSBsYXNlclRpbWVyID0gMDtcbiAgcHJpdmF0ZSBwb2ludGVyWCA9IDY0MDtcbiAgcHJpdmF0ZSBwb2ludGVyWSA9IDM2MDtcblxuICAvLyBJbnN0YWxsZWQgc3RydXQgdmlzdWFsaXphdGlvbiBzdGF0ZSBmb3IgY3VycmVudCB0ZXN0XG4gIHByaXZhdGUgaW5zdGFsbGVkU3RhdGU6ICdwZW5kaW5nJyB8ICdmbHVzaCcgfCAnZ2FwJyB8ICdidWNrbGUnID0gJ3BlbmRpbmcnO1xuICBwcml2YXRlIGluc3RhbGxlZERpZmZNZXRlcnMgPSAwO1xuICBwcml2YXRlIHRlc3RQaGFzZTogJ2lkbGUnIHwgJ2xhc2VyJyB8ICd0cnVjaycgfCAnZG9uZScgPSAnaWRsZSc7XG4gIHByaXZhdGUgdGVzdFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50T3V0Y29tZTogVGVzdE91dGNvbWUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBvblRlc3RDb21wbGV0ZUNiOiAoKCkgPT4gdm9pZCkgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB0cnVja0ZhaWxUcmlnZ2VyZWQgPSBmYWxzZTtcblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZUJvdW5kID0gKCkgPT4gdGhpcy5sYXlvdXRTY2VuZSgpO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKCdCcmlkZ2VTY2VuZScpO1xuICB9XG5cbiAgcHVibGljIHNldENhbGxiYWNrcyhjYjogQnJpZGdlU2NlbmVDYWxsYmFja3MpOiB2b2lkIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNiO1xuICB9XG5cbiAgcHVibGljIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiZ19kcmFmdGluZycsICdhc3NldHMvYmFja2dyb3VuZHMvZHJhZnRpbmdfYnJpZGdlX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZmFicmljYXRvcicsICdhc3NldHMvc3ByaXRlcy9mYWJyaWNhdG9yLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnd29ya2JlbmNoJywgJ2Fzc2V0cy9zcHJpdGVzL3dvcmtiZW5jaF9zdGF0aW9uLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGVzdF90cnVjaycsICdhc3NldHMvc3ByaXRlcy90ZXN0X3RydWNrLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZnJlaWdodF90cnVjaycsICdhc3NldHMvc3ByaXRlcy9mcmVpZ2h0X3RydWNrLnBuZycpO1xuICB9XG5cbiAgcHVibGljIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIHN0YXRlIGNsZWFubHlcbiAgICB0aGlzLmVsYXBzZWQgPSAwO1xuICAgIHRoaXMuc2NyYXBzID0gW107XG4gICAgdGhpcy5zcGFya3MgPSBbXTtcbiAgICB0aGlzLmluc3RhbGxlZFN0YXRlID0gJ3BlbmRpbmcnO1xuICAgIHRoaXMudGVzdFBoYXNlID0gJ2lkbGUnO1xuICAgIHRoaXMuc3VyZ2VBY3RpdmUgPSBmYWxzZTtcbiAgICB0aGlzLnN1cmdlQWxwaGEgPSAwO1xuICAgIHRoaXMuZnJlaWdodEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuZnJlaWdodFRpbWVyID0gNS41O1xuXG4gICAgdGhpcy5iZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiZ19kcmFmdGluZycpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG4gICAgdGhpcy5ncmlkR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxKTtcbiAgICB0aGlzLnRydXNzR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcblxuICAgIC8vIExvd2VyIHNlcnZpY2UgdmlhZHVjdCBmcmVpZ2h0IHRydWNrXG4gICAgdGhpcy5mcmVpZ2h0VHJ1Y2sgPSB0aGlzLmFkZC5pbWFnZSgxNjAwLCA1NjAsICdmcmVpZ2h0X3RydWNrJykuc2V0T3JpZ2luKDAuNSwgMSkuc2V0RGVwdGgoMykuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBXb3Jrc2hvcCBzdGF0aW9uICsgZmFicmljYXRvclxuICAgIHRoaXMud29ya2JlbmNoU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMjQwLCAzOTAsICd3b3JrYmVuY2gnKS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCg1KTtcbiAgICB0aGlzLmZhYnJpY2F0b3JTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgxNDAsIDM5MCwgJ2ZhYnJpY2F0b3InKS5zZXRPcmlnaW4oMC41LCAxKS5zZXREZXB0aCg2KTtcblxuICAgIC8vIEJyaWRnZSBsb2FkLXRlc3QgdHJ1Y2tcbiAgICB0aGlzLnRlc3RUcnVjayA9IHRoaXMuYWRkLmltYWdlKDQyMCwgMzQwLCAndGVzdF90cnVjaycpLnNldE9yaWdpbigwLjUsIDEpLnNldERlcHRoKDcpLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gTGFzZXIgYmVhbSAmIGVmZmVjdHMgbGF5ZXJcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg5KTtcblxuICAgIC8vIEJsdWVwcmludCBjYWxsb3V0IGxhYmVsc1xuICAgIHRoaXMuc3BhbkxhYmVsVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCg2NDAsIDIwMCwgJ1NQQU4gMSBcdTAwQjcgVEFSR0VUIFNUUlVUJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjRkZEMTAwJyxcbiAgICAgICAgYmFja2dyb3VuZENvbG9yOiAncmdiYSgxMSwgMjksIDU4LCAwLjgyKScsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogNywgeTogMyB9LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAxKVxuICAgICAgLnNldERlcHRoKDEwKTtcblxuICAgIHRoaXMuY2FsbG91dFRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoNjQwLCAyNjAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTRweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNGRkQxMDAnLFxuICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDExLCAyOSwgNTgsIDAuOTApJyxcbiAgICAgICAgcGFkZGluZzogeyB4OiA4LCB5OiA0IH0sXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXREZXB0aCgxMSlcbiAgICAgIC5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIFRoZXJtYWwgJiBQb3dlciBTdXJnZSBvdmVybGF5c1xuICAgIHRoaXMudGhlcm1hbE92ZXJsYXkgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEyKTtcbiAgICB0aGlzLnN1cmdlTWFza0dmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMTMpO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIHRoaXMucG9pbnRlclggPSBwb2ludGVyLng7XG4gICAgICB0aGlzLnBvaW50ZXJZID0gcG9pbnRlci55O1xuICAgIH0pO1xuXG4gICAgdGhpcy5sYXlvdXRTY2VuZSgpO1xuICAgIHRoaXMuc2NhbGUub24oJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplQm91bmQsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMuaGFuZGxlUmVzaXplQm91bmQsIHRoaXMpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIGNvbmZpZ3VyZVNoaWZ0KGNvbXBsZXRlZFNwYW5zOiBudW1iZXIsIGhhemFyZHM6IEhhemFyZFR5cGVbXSwgdmlicmF0aW9uRGFtcGluZzogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5jb21wbGV0ZWRTcGFucyA9IGNvbXBsZXRlZFNwYW5zO1xuICAgIHRoaXMuYWN0aXZlU3BhbklkeCA9IE1hdGgubWluKDIsIGNvbXBsZXRlZFNwYW5zKTtcbiAgICB0aGlzLmFjdGl2ZUhhemFyZHMgPSBuZXcgU2V0KGhhemFyZHMpO1xuICAgIHRoaXMudmlicmF0aW9uRGFtcGluZyA9IHZpYnJhdGlvbkRhbXBpbmc7XG4gICAgdGhpcy5pbnN0YWxsZWRTdGF0ZSA9ICdwZW5kaW5nJztcbiAgICB0aGlzLmluc3RhbGxlZERpZmZNZXRlcnMgPSAwO1xuICAgIHRoaXMudGVzdFBoYXNlID0gJ2lkbGUnO1xuICAgIHRoaXMuY2FsbG91dFRleHQuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy50ZXN0VHJ1Y2suc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy50aGVybWFsR2xvd0NvbG9yID0gbnVsbDtcbiAgICB0aGlzLnRoZXJtYWxHbG93QWxwaGEgPSAwO1xuICAgIHRoaXMuc3VyZ2VUaW1lciA9IDMuNTtcbiAgICB0aGlzLmZyZWlnaHRUaW1lciA9IDQuNTtcbiAgICB0aGlzLnN5bmNXaW5kU2NyYXBzKCk7XG4gICAgdGhpcy5yZWRyYXdCcmlkZ2UoKTtcbiAgfVxuXG4gIHB1YmxpYyB0cmlnZ2VyVGhlcm1hbFZpc3VhbChkZWx0YUh1bmRyZWR0aHM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMudGhlcm1hbEdsb3dDb2xvciA9IGRlbHRhSHVuZHJlZHRocyA+PSAwID8gMHhmZjlmMmUgOiAweDUyZDFmZjtcbiAgICB0aGlzLnRoZXJtYWxHbG93QWxwaGEgPSAwLjMyO1xuICB9XG5cbiAgcHVibGljIHBsYXlGYWJyaWNhdGlvbkFuZFRlc3Qob3V0Y29tZTogVGVzdE91dGNvbWUsIG9uQ29tcGxldGU6ICgpID0+IHZvaWQpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRPdXRjb21lID0gb3V0Y29tZTtcbiAgICB0aGlzLm9uVGVzdENvbXBsZXRlQ2IgPSBvbkNvbXBsZXRlO1xuICAgIHRoaXMudGVzdFBoYXNlID0gJ2xhc2VyJztcbiAgICB0aGlzLnRlc3RUaW1lciA9IDA7XG4gICAgdGhpcy5sYXNlclRpbWVyID0gMC43NTtcbiAgICB0aGlzLnRydWNrRmFpbFRyaWdnZXJlZCA9IGZhbHNlO1xuICAgIHRoaXMuY2FsbGJhY2tzLm9uQXVkaW9FdmVudD8uKCdsYXNlcicpO1xuICB9XG5cbiAgcHVibGljIGdldFBsYXllclBvc2l0aW9uKCk6IHsgeDogbnVtYmVyOyB5OiBudW1iZXIgfSB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHg6IE1hdGgucm91bmQodGhpcy5mYWJyaWNhdG9yU3ByaXRlPy54ID8/IDApLFxuICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmZhYnJpY2F0b3JTcHJpdGU/LnkgPz8gMCksXG4gICAgfTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdFNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oMC4wNSwgTWF0aC5tYXgoMCwgZHRTZWNvbmRzKSk7XG4gICAgdGhpcy5lbGFwc2VkICs9IGR0O1xuXG4gICAgLy8gU3VidGxlIGZhYnJpY2F0b3IgYnJlYXRoaW5nIGJvYlxuICAgIGlmICh0aGlzLmZhYnJpY2F0b3JTcHJpdGUpIHtcbiAgICAgIGNvbnN0IGJvYiA9IE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIuNikgKiAyLjI7XG4gICAgICB0aGlzLmZhYnJpY2F0b3JTcHJpdGUueSA9IHRoaXMud2JZICsgYm9iO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlU3BhcmtzKGR0KTtcbiAgICB0aGlzLnVwZGF0ZVdpbmRTY3JhcHMoZHQpO1xuICAgIHRoaXMudXBkYXRlRnJlaWdodEhhemFyZChkdCk7XG4gICAgdGhpcy51cGRhdGVTdXJnZUhhemFyZChkdCk7XG4gICAgdGhpcy51cGRhdGVUaGVybWFsR2xvdyhkdCk7XG4gICAgdGhpcy51cGRhdGVUZXN0U2VxdWVuY2UoZHQpO1xuICAgIHRoaXMuZHJhd0Z4TGF5ZXIoKTtcbiAgfVxuXG4gIHB1YmxpYyB1cGRhdGUoX3RpbWU6IG51bWJlciwgZGVsdGE6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZGVsdGEgLyAxMDAwKTtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0U2NlbmUoKTogdm9pZCB7XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuXG4gICAgLy8gQ292ZXItc2NhbGUgYmFja2dyb3VuZFxuICAgIGlmICh0aGlzLmJnKSB7XG4gICAgICBjb25zdCBzY2FsZSA9IE1hdGgubWF4KHcgLyAyMDQ4LCBoIC8gMTAyNCk7XG4gICAgICB0aGlzLmJnLnNldFBvc2l0aW9uKHcgKiAwLjUsIGggKiAwLjUpLnNldFNjYWxlKHNjYWxlKTtcbiAgICB9XG5cbiAgICBjb25zdCBjb21wYWN0ID0gdyA8IDg2MCB8fCBoIDwgNDYwO1xuICAgIHRoaXMuZGVja1kgPSBNYXRoLnJvdW5kKGggKiAoY29tcGFjdCA/IDAuNTIgOiAwLjQ2KSk7XG4gICAgdGhpcy50cnVzc0hlaWdodCA9IE1hdGgucm91bmQoTWF0aC5taW4oMTE4LCBNYXRoLm1heCg2NiwgaCAqIDAuMTcpKSk7XG4gICAgdGhpcy5sb3dlckRlY2tZID0gTWF0aC5yb3VuZChoICogMC44Nik7XG5cbiAgICAvLyBQb3NpdGlvbiBicmlkZ2UgdHJ1c3Mgb24gdGhlIHJpZ2h0IHNpZGUgc28gaXQgc3RheXMgY3J5c3RhbC1jbGVhciBiZXNpZGUgdGhlIHdvcmtiZW5jaCBVSVxuICAgIHRoaXMuYnJpZGdlU3RhcnRYID0gTWF0aC5yb3VuZCh3ICogKGNvbXBhY3QgPyAwLjQ0IDogMC40MCkpO1xuICAgIHRoaXMuYnJpZGdlRW5kWCA9IE1hdGgucm91bmQodyAqIDAuOTYpO1xuXG4gICAgLy8gUG9zaXRpb24gd29ya3Nob3AgcGxhdGZvcm0gb24gdGhlIHVwcGVyLWxlZnQgLyBtaWQtbGVmdCBhYm92ZSB0aGUgd29ya2JlbmNoIGNvbnNvbGVcbiAgICB0aGlzLndiWCA9IE1hdGgucm91bmQodyAqIChjb21wYWN0ID8gMC4yOCA6IDAuMjUpKTtcbiAgICB0aGlzLndiWSA9IE1hdGgucm91bmQodGhpcy5kZWNrWSArIChjb21wYWN0ID8gNCA6IDEyKSk7XG5cbiAgICBjb25zdCB3YlNjYWxlID0gTWF0aC5taW4oMC41NiwgTWF0aC5tYXgoMC4zMiwgKHcgLyAxMjgwKSAqIDAuNDgpKTtcbiAgICBpZiAodGhpcy53b3JrYmVuY2hTcHJpdGUpIHtcbiAgICAgIHRoaXMud29ya2JlbmNoU3ByaXRlLnNldFBvc2l0aW9uKHRoaXMud2JYLCB0aGlzLndiWSkuc2V0U2NhbGUod2JTY2FsZSk7XG4gICAgfVxuICAgIGlmICh0aGlzLmZhYnJpY2F0b3JTcHJpdGUpIHtcbiAgICAgIGNvbnN0IGZhYlNjYWxlID0gd2JTY2FsZSAqIDAuNzI7XG4gICAgICB0aGlzLmZhYnJpY2F0b3JTcHJpdGUuc2V0UG9zaXRpb24odGhpcy53YlggLSAxMTUgKiB3YlNjYWxlICogMS44LCB0aGlzLndiWSkuc2V0U2NhbGUoZmFiU2NhbGUpO1xuICAgIH1cbiAgICBpZiAodGhpcy50ZXN0VHJ1Y2spIHtcbiAgICAgIGNvbnN0IHRydWNrU2NhbGUgPSBNYXRoLm1pbigwLjM2LCBNYXRoLm1heCgwLjIyLCAodyAvIDEyODApICogMC4zMCkpO1xuICAgICAgdGhpcy50ZXN0VHJ1Y2suc2V0U2NhbGUodHJ1Y2tTY2FsZSk7XG4gICAgICBpZiAoIXRoaXMudGVzdFRydWNrLnZpc2libGUpIHtcbiAgICAgICAgdGhpcy50ZXN0VHJ1Y2suc2V0UG9zaXRpb24odGhpcy5icmlkZ2VTdGFydFggLSAzMCwgdGhpcy5kZWNrWSAtIDYpO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAodGhpcy5mcmVpZ2h0VHJ1Y2spIHtcbiAgICAgIGNvbnN0IGZTY2FsZSA9IE1hdGgubWluKDAuNDIsIE1hdGgubWF4KDAuMjQsICh3IC8gMTI4MCkgKiAwLjM2KSk7XG4gICAgICB0aGlzLmZyZWlnaHRUcnVjay5zZXRTY2FsZShmU2NhbGUpO1xuICAgICAgdGhpcy5mcmVpZ2h0VHJ1Y2sueSA9IHRoaXMubG93ZXJEZWNrWTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdEcmFmdGluZ0dyaWQoKTtcbiAgICB0aGlzLnJlZHJhd0JyaWRnZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RHJhZnRpbmdHcmlkKCk6IHZvaWQge1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICB0aGlzLmdyaWRHZnguY2xlYXIoKTtcbiAgICB0aGlzLmdyaWRHZngubGluZVN0eWxlKDEsIDB4NzZjN2ZmLCAwLjEpO1xuICAgIGNvbnN0IHN0ZXAgPSA0ODtcbiAgICBmb3IgKGxldCB4ID0gMDsgeCA8IHc7IHggKz0gc3RlcCkge1xuICAgICAgdGhpcy5ncmlkR2Z4LmxpbmVCZXR3ZWVuKHgsIDAsIHgsIGgpO1xuICAgIH1cbiAgICBmb3IgKGxldCB5ID0gMDsgeSA8IGg7IHkgKz0gc3RlcCkge1xuICAgICAgdGhpcy5ncmlkR2Z4LmxpbmVCZXR3ZWVuKDAsIHksIHcsIHkpO1xuICAgIH1cblxuICAgIC8vIFRlY2huaWNhbCBlbGV2YXRpb24gcnVsZXIgdGlja3MgYWxvbmcgcmlnaHQgbWFyZ2luXG4gICAgdGhpcy5ncmlkR2Z4LmxpbmVTdHlsZSgxLjUsIDB4ZmZkMTAwLCAwLjMyKTtcbiAgICB0aGlzLmdyaWRHZngubGluZUJldHdlZW4odyAtIDE4LCA2NCwgdyAtIDE4LCBoIC0gMzIpO1xuICAgIGZvciAobGV0IHkgPSA3MjsgeSA8IGggLSAzNjsgeSArPSAyNCkge1xuICAgICAgY29uc3QgdGljayA9ICh5ICUgNzIgPT09IDApID8gMTAgOiA1O1xuICAgICAgdGhpcy5ncmlkR2Z4LmxpbmVCZXR3ZWVuKHcgLSAxOCAtIHRpY2ssIHksIHcgLSAxOCwgeSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdCcmlkZ2UoKTogdm9pZCB7XG4gICAgY29uc3QgZyA9IHRoaXMudHJ1c3NHZng7XG4gICAgZy5jbGVhcigpO1xuXG4gICAgY29uc3Qgc3RhcnRYID0gdGhpcy5icmlkZ2VTdGFydFg7XG4gICAgY29uc3QgZW5kWCA9IHRoaXMuYnJpZGdlRW5kWDtcbiAgICBjb25zdCBzcGFuVyA9IGVuZFggLSBzdGFydFg7XG4gICAgY29uc3QgYmF5cyA9IDM7XG4gICAgY29uc3QgYmF5VyA9IHNwYW5XIC8gYmF5cztcbiAgICBjb25zdCBkZWNrWSA9IHRoaXMuZGVja1k7XG4gICAgY29uc3QgdG9wWSA9IGRlY2tZIC0gdGhpcy50cnVzc0hlaWdodDtcblxuICAgIC8vIFdvcmtzaG9wIGNvbmNyZXRlL3N0ZWVsIHBsYXRmb3JtIG9uIGxlZnRcbiAgICBnLmZpbGxTdHlsZSgweDFiMzM1OCwgMC45Mik7XG4gICAgZy5maWxsUmVjdCgwLCBkZWNrWSAtIDQsIHN0YXJ0WCArIDgsIDE2KTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweDlmYjFjOCwgMC44NSk7XG4gICAgZy5zdHJva2VSZWN0KDAsIGRlY2tZIC0gNCwgc3RhcnRYICsgOCwgMTYpO1xuXG4gICAgLy8gQ29uY3JldGUgYnJpZGdlIHBpZXJzIChsZWZ0ICYgcmlnaHQgYWJ1dG1lbnRzKVxuICAgIGcuZmlsbFN0eWxlKDB4MjgzZTVlLCAwLjk1KTtcbiAgICBnLmZpbGxSZWN0KHN0YXJ0WCAtIDE4LCBkZWNrWSArIDgsIDM0LCB0aGlzLnNjYWxlLmhlaWdodCAtIGRlY2tZKTtcbiAgICBnLmZpbGxSZWN0KGVuZFggLSAxNiwgZGVja1kgKyA4LCAzNiwgdGhpcy5zY2FsZS5oZWlnaHQgLSBkZWNrWSk7XG4gICAgZy5saW5lU3R5bGUoMiwgMHg2YjdjOTMsIDAuOSk7XG4gICAgZy5zdHJva2VSZWN0KHN0YXJ0WCAtIDE4LCBkZWNrWSArIDgsIDM0LCB0aGlzLnNjYWxlLmhlaWdodCAtIGRlY2tZKTtcbiAgICBnLnN0cm9rZVJlY3QoZW5kWCAtIDE2LCBkZWNrWSArIDgsIDM2LCB0aGlzLnNjYWxlLmhlaWdodCAtIGRlY2tZKTtcblxuICAgIC8vIExvd2VyIHNlcnZpY2UgdmlhZHVjdCByYWlsIChmb3IgZnJlaWdodCB0cnVja3MpXG4gICAgZy5maWxsU3R5bGUoMHgxMDIzNDIsIDAuODgpO1xuICAgIGcuZmlsbFJlY3QoMCwgdGhpcy5sb3dlckRlY2tZIC0gMiwgdGhpcy5zY2FsZS53aWR0aCwgMTIpO1xuICAgIGcubGluZVN0eWxlKDEuNSwgMHg2YjdjOTMsIDAuNjUpO1xuICAgIGcubGluZUJldHdlZW4oMCwgdGhpcy5sb3dlckRlY2tZIC0gMiwgdGhpcy5zY2FsZS53aWR0aCwgdGhpcy5sb3dlckRlY2tZIC0gMik7XG5cbiAgICAvLyBSb2Fkd2F5IGRlY2sgYmVhbVxuICAgIGcuZmlsbFN0eWxlKDB4M2E0ZDY4LCAxKTtcbiAgICBnLmZpbGxSZWN0KHN0YXJ0WCAtIDEyLCBkZWNrWSAtIDYsIHNwYW5XICsgMjQsIDE0KTtcbiAgICBnLmxpbmVTdHlsZSgyLCAweDlmYjFjOCwgMSk7XG4gICAgZy5zdHJva2VSZWN0KHN0YXJ0WCAtIDEyLCBkZWNrWSAtIDYsIHNwYW5XICsgMjQsIDE0KTtcblxuICAgIC8vIERyYXcgZWFjaCB0cnVzcyBiYXlcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGJheXM7IGkrKykge1xuICAgICAgY29uc3QgYngwID0gc3RhcnRYICsgaSAqIGJheVc7XG4gICAgICBjb25zdCBieDEgPSBieDAgKyBiYXlXO1xuICAgICAgY29uc3QgbWlkWCA9IChieDAgKyBieDEpICogMC41O1xuXG4gICAgICAvLyBWZXJ0aWNhbCBwb3N0c1xuICAgICAgZy5saW5lU3R5bGUoNiwgMHg2YjdjOTMsIDEpO1xuICAgICAgZy5saW5lQmV0d2VlbihieDAsIGRlY2tZIC0gNiwgYngwLCB0b3BZKTtcbiAgICAgIGlmIChpID09PSBiYXlzIC0gMSkge1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKGJ4MSwgZGVja1kgLSA2LCBieDEsIHRvcFkpO1xuICAgICAgfVxuXG4gICAgICAvLyBTZWNvbmRhcnkgc3VwcG9ydCBkaWFnb25hbCAoYWx3YXlzIHByZXNlbnQpXG4gICAgICBnLmxpbmVTdHlsZSg0LCAweDRiNWY3YSwgMC44NSk7XG4gICAgICBnLmxpbmVCZXR3ZWVuKGJ4MCwgdG9wWSwgYngxLCBkZWNrWSAtIDYpO1xuXG4gICAgICAvLyBUb3AgY2hvcmQgJiBwcmltYXJ5IGRpYWdvbmFsIHN0cnV0IHBlciBiYXkgc3RhdGVcbiAgICAgIGlmIChpIDwgdGhpcy5jb21wbGV0ZWRTcGFucykge1xuICAgICAgICAvLyBDb21wbGV0ZWQgYmF5IFx1MjAxNCBzb2xpZCBzdGVlbCArIGdyZWVuLWdvbGQgd2VsZCBub2Rlc1xuICAgICAgICBnLmxpbmVTdHlsZSg3LCAweDlmYjFjOCwgMSk7XG4gICAgICAgIGcubGluZUJldHdlZW4oYngwLCB0b3BZLCBieDEsIHRvcFkpO1xuICAgICAgICBnLmxpbmVTdHlsZSg2LCAweDlmYjFjOCwgMSk7XG4gICAgICAgIGcubGluZUJldHdlZW4oYngwLCBkZWNrWSAtIDYsIGJ4MSwgdG9wWSk7XG4gICAgICAgIHRoaXMuZHJhd1JpdmV0ZWROb2RlKGcsIGJ4MCwgdG9wWSwgMHgzOGU1OGMpO1xuICAgICAgICB0aGlzLmRyYXdSaXZldGVkTm9kZShnLCBieDEsIHRvcFksIDB4MzhlNThjKTtcbiAgICAgIH0gZWxzZSBpZiAoaSA9PT0gdGhpcy5hY3RpdmVTcGFuSWR4KSB7XG4gICAgICAgIC8vIEFjdGl2ZSB0YXJnZXQgYmF5IVxuICAgICAgICBpZiAodGhpcy5pbnN0YWxsZWRTdGF0ZSA9PT0gJ3BlbmRpbmcnKSB7XG4gICAgICAgICAgLy8gRGFzaGVkIHllbGxvdyBibHVlcHJpbnQgdGFyZ2V0IHN0cnV0XG4gICAgICAgICAgdGhpcy5kcmF3RGFzaGVkTGluZShnLCBieDAsIHRvcFksIGJ4MSwgdG9wWSwgMHhmZmQxMDAsIDQpO1xuICAgICAgICAgIHRoaXMuZHJhd0Rhc2hlZExpbmUoZywgYngwLCBkZWNrWSAtIDYsIGJ4MSwgdG9wWSwgMHhmZmQxMDAsIDMpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuaW5zdGFsbGVkU3RhdGUgPT09ICdmbHVzaCcpIHtcbiAgICAgICAgICBnLmxpbmVTdHlsZSg4LCAweDM4ZTU4YywgMSk7XG4gICAgICAgICAgZy5saW5lQmV0d2VlbihieDAsIHRvcFksIGJ4MSwgdG9wWSk7XG4gICAgICAgICAgZy5saW5lU3R5bGUoNywgMHhkNmU0ZjUsIDEpO1xuICAgICAgICAgIGcubGluZUJldHdlZW4oYngwLCBkZWNrWSAtIDYsIGJ4MSwgdG9wWSk7XG4gICAgICAgICAgdGhpcy5kcmF3Uml2ZXRlZE5vZGUoZywgYngwLCB0b3BZLCAweGZmZDEwMCk7XG4gICAgICAgICAgdGhpcy5kcmF3Uml2ZXRlZE5vZGUoZywgYngxLCB0b3BZLCAweGZmZDEwMCk7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5pbnN0YWxsZWRTdGF0ZSA9PT0gJ2dhcCcpIHtcbiAgICAgICAgICAvLyBWaXNpYmx5IFNIT1JUIHN0cnV0IGxlYXZpbmcgYW4gdW5taXN0YWthYmxlIHJlZCBnYXAhXG4gICAgICAgICAgY29uc3Qgc2hvcnRFbmQgPSBieDAgKyBiYXlXICogMC42ODtcbiAgICAgICAgICBnLmxpbmVTdHlsZSg3LCAweDlmYjFjOCwgMSk7XG4gICAgICAgICAgZy5saW5lQmV0d2VlbihieDAsIHRvcFksIHNob3J0RW5kLCB0b3BZKTtcbiAgICAgICAgICAvLyBSZWQgZ2FwIHdhcm5pbmcgem9uZVxuICAgICAgICAgIHRoaXMuZHJhd0Rhc2hlZExpbmUoZywgc2hvcnRFbmQgKyA0LCB0b3BZLCBieDEgLSA0LCB0b3BZLCAweGZmNTc1NywgNCk7XG4gICAgICAgICAgZy5saW5lU3R5bGUoMiwgMHhmZjU3NTcsIDAuOSk7XG4gICAgICAgICAgZy5zdHJva2VSZWN0KHNob3J0RW5kICsgMiwgdG9wWSAtIDEyLCBieDEgLSBzaG9ydEVuZCAtIDQsIDI0KTtcbiAgICAgICAgICAvLyBEZWNrIHNhZyBpbmRpY2F0b3JcbiAgICAgICAgICBnLmxpbmVTdHlsZSgzLCAweGZmNTc1NywgMC44NSk7XG4gICAgICAgICAgZy5saW5lQmV0d2VlbihieDAsIGRlY2tZLCBtaWRYLCBkZWNrWSArIDExKTtcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKG1pZFgsIGRlY2tZICsgMTEsIGJ4MSwgZGVja1kpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMuaW5zdGFsbGVkU3RhdGUgPT09ICdidWNrbGUnKSB7XG4gICAgICAgICAgLy8gVmlzaWJseSBMT05HIGJ1Y2tsZWQvYm93ZWQgc3RydXQgYmVuZGluZyB1cHdhcmQhXG4gICAgICAgICAgY29uc3QgYm93UGVha1kgPSB0b3BZIC0gMzQ7XG4gICAgICAgICAgZy5saW5lU3R5bGUoOCwgMHhmZjU3NTcsIDEpO1xuICAgICAgICAgIGcubGluZUJldHdlZW4oYngwLCB0b3BZLCBtaWRYLCBib3dQZWFrWSk7XG4gICAgICAgICAgZy5saW5lQmV0d2VlbihtaWRYLCBib3dQZWFrWSwgYngxLCB0b3BZKTtcbiAgICAgICAgICAvLyBCdWNrbGVkIGRlY2sgYnVtcFxuICAgICAgICAgIGcubGluZVN0eWxlKDQsIDB4ZmY5ZjJlLCAwLjk1KTtcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKGJ4MCwgZGVja1kgLSA0LCBtaWRYLCBkZWNrWSAtIDE2KTtcbiAgICAgICAgICBnLmxpbmVCZXR3ZWVuKG1pZFgsIGRlY2tZIC0gMTYsIGJ4MSwgZGVja1kgLSA0KTtcbiAgICAgICAgfVxuXG4gICAgICAgIC8vIFVwZGF0ZSBmbG9hdGluZyBibHVlcHJpbnQgc3BhbiBsYWJlbCBhYm92ZSBhY3RpdmUgYmF5XG4gICAgICAgIHRoaXMuc3BhbkxhYmVsVGV4dC5zZXRQb3NpdGlvbihtaWRYLCB0b3BZIC0gMTYpO1xuICAgICAgICB0aGlzLnNwYW5MYWJlbFRleHQuc2V0VGV4dChgQkFZICR7aSArIDF9IFx1MDBCNyBBQ1RJVkUgU1RSVVRgKTtcblxuICAgICAgICBpZiAodGhpcy5pbnN0YWxsZWRTdGF0ZSAhPT0gJ3BlbmRpbmcnKSB7XG4gICAgICAgICAgdGhpcy5jYWxsb3V0VGV4dC5zZXRQb3NpdGlvbihtaWRYLCB0b3BZIC0gNDYpO1xuICAgICAgICAgIGlmICh0aGlzLmluc3RhbGxlZFN0YXRlID09PSAnZmx1c2gnKSB7XG4gICAgICAgICAgICB0aGlzLmNhbGxvdXRUZXh0LnNldFRleHQoJ0ZMVVNIIFdFTEQgXHUyNzEzJykuc2V0Q29sb3IoJyMzOEU1OEMnKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICAgIH0gZWxzZSBpZiAodGhpcy5pbnN0YWxsZWRTdGF0ZSA9PT0gJ2dhcCcpIHtcbiAgICAgICAgICAgIGNvbnN0IGRpZmYgPSBNYXRoLmFicyh0aGlzLmluc3RhbGxlZERpZmZNZXRlcnMpLnRvRml4ZWQoMik7XG4gICAgICAgICAgICB0aGlzLmNhbGxvdXRUZXh0LnNldFRleHQoYEdBUDogLSR7ZGlmZn0gbWApLnNldENvbG9yKCcjRkY1NzU3Jykuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgICAgY29uc3QgZGlmZiA9IE1hdGguYWJzKHRoaXMuaW5zdGFsbGVkRGlmZk1ldGVycykudG9GaXhlZCgyKTtcbiAgICAgICAgICAgIHRoaXMuY2FsbG91dFRleHQuc2V0VGV4dChgQlVDS0xFOiArJHtkaWZmfSBtYCkuc2V0Q29sb3IoJyNGRjU3NTcnKS5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gVXBjb21pbmcgYmF5IFx1MjAxNCBmYWludCBibHVlcHJpbnQgZ2hvc3QgbGluZXNcbiAgICAgICAgdGhpcy5kcmF3RGFzaGVkTGluZShnLCBieDAsIHRvcFksIGJ4MSwgdG9wWSwgMHg2YjdjOTMsIDIpO1xuICAgICAgfVxuXG4gICAgICAvLyBHdXNzZXQgcml2ZXRzIGF0IGRlY2sgam9pbnRzXG4gICAgICB0aGlzLmRyYXdSaXZldGVkTm9kZShnLCBieDAsIGRlY2tZIC0gNiwgMHg5ZmIxYzgpO1xuICAgICAgaWYgKGkgPT09IGJheXMgLSAxKSB7XG4gICAgICAgIHRoaXMuZHJhd1JpdmV0ZWROb2RlKGcsIGJ4MSwgZGVja1kgLSA2LCAweDlmYjFjOCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBkcmF3Uml2ZXRlZE5vZGUoZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLCB4OiBudW1iZXIsIHk6IG51bWJlciwgY29sb3I6IG51bWJlcik6IHZvaWQge1xuICAgIGcuZmlsbFN0eWxlKDB4MTMyYzU0LCAxKTtcbiAgICBnLmZpbGxDaXJjbGUoeCwgeSwgNyk7XG4gICAgZy5saW5lU3R5bGUoMiwgY29sb3IsIDEpO1xuICAgIGcuc3Ryb2tlQ2lyY2xlKHgsIHksIDcpO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3RGFzaGVkTGluZShcbiAgICBnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3MsXG4gICAgeDA6IG51bWJlcixcbiAgICB5MDogbnVtYmVyLFxuICAgIHgxOiBudW1iZXIsXG4gICAgeTE6IG51bWJlcixcbiAgICBjb2xvcjogbnVtYmVyLFxuICAgIHdpZHRoOiBudW1iZXIsXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHgwLCB5MCwgeDEsIHkxKTtcbiAgICBjb25zdCBkYXNoID0gMTA7XG4gICAgY29uc3QgZ2FwID0gNztcbiAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGguZmxvb3IoZGlzdCAvIChkYXNoICsgZ2FwKSkpO1xuICAgIGcubGluZVN0eWxlKHdpZHRoLCBjb2xvciwgMC45Mik7XG4gICAgZm9yIChsZXQgcyA9IDA7IHMgPCBzdGVwczsgcysrKSB7XG4gICAgICBjb25zdCB0MCA9IChzICogKGRhc2ggKyBnYXApKSAvIGRpc3Q7XG4gICAgICBjb25zdCB0MSA9IE1hdGgubWluKDEsIChzICogKGRhc2ggKyBnYXApICsgZGFzaCkgLyBkaXN0KTtcbiAgICAgIGcubGluZUJldHdlZW4oXG4gICAgICAgIFBoYXNlci5NYXRoLkxpbmVhcih4MCwgeDEsIHQwKSxcbiAgICAgICAgUGhhc2VyLk1hdGguTGluZWFyKHkwLCB5MSwgdDApLFxuICAgICAgICBQaGFzZXIuTWF0aC5MaW5lYXIoeDAsIHgxLCB0MSksXG4gICAgICAgIFBoYXNlci5NYXRoLkxpbmVhcih5MCwgeTEsIHQxKSxcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNwYXJrcyh4OiBudW1iZXIsIHk6IG51bWJlciwgY291bnQ6IG51bWJlciwgY29sb3IgPSAweGZmZDEwMCk6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3Qgc2l6ZSA9IFBoYXNlci5NYXRoLkJldHdlZW4oMywgNik7XG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5hZGQucmVjdGFuZ2xlKHgsIHksIHNpemUsIHNpemUgKiAwLjUsIGNvbG9yKS5zZXREZXB0aCgxMCk7XG4gICAgICBjb25zdCBhbmdsZSA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtTWF0aC5QSSAqIDAuOSwgLU1hdGguUEkgKiAwLjEpO1xuICAgICAgY29uc3Qgc3BlZWQgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oOTAsIDI2MCk7XG4gICAgICB0aGlzLnNwYXJrcy5wdXNoKHtcbiAgICAgICAgZ2Z4OiByZWN0LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHZ5OiBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgbGlmZTogMCxcbiAgICAgICAgbWF4TGlmZTogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDAuMjUsIDAuNTUpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTcGFya3MoZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGZvciAobGV0IGkgPSB0aGlzLnNwYXJrcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuc3BhcmtzW2ldO1xuICAgICAgcC5saWZlICs9IGR0O1xuICAgICAgaWYgKHAubGlmZSA+PSBwLm1heExpZmUpIHtcbiAgICAgICAgcC5nZnguZGVzdHJveSgpO1xuICAgICAgICB0aGlzLnNwYXJrcy5zcGxpY2UoaSwgMSk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuICAgICAgcC52eSArPSA0MjAgKiBkdDtcbiAgICAgIHAuZ2Z4LnggKz0gcC52eCAqIGR0O1xuICAgICAgcC5nZngueSArPSBwLnZ5ICogZHQ7XG4gICAgICBwLmdmeC5hbHBoYSA9IDEgLSBwLmxpZmUgLyBwLm1heExpZmU7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzeW5jV2luZFNjcmFwcygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zY3JhcHMpIHMuZ2Z4LmRlc3Ryb3koKTtcbiAgICB0aGlzLnNjcmFwcyA9IFtdO1xuICAgIGlmICghdGhpcy5hY3RpdmVIYXphcmRzLmhhcygnd2luZCcpKSByZXR1cm47XG5cbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMjsgaSsrKSB7XG4gICAgICBjb25zdCByZWN0ID0gdGhpcy5hZGRcbiAgICAgICAgLnJlY3RhbmdsZShcbiAgICAgICAgICBQaGFzZXIuTWF0aC5CZXR3ZWVuKDAsIHcpLFxuICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oNDAsIGggLSA4MCksXG4gICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigxNiwgMjgpLFxuICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oMTAsIDE2KSxcbiAgICAgICAgICAweGQ2ZTRmNSxcbiAgICAgICAgICAwLjUyLFxuICAgICAgICApXG4gICAgICAgIC5zZXRTdHJva2VTdHlsZSgxLCAweDc2YzdmZiwgMC44KVxuICAgICAgICAuc2V0RGVwdGgoOCk7XG4gICAgICB0aGlzLnNjcmFwcy5wdXNoKHtcbiAgICAgICAgZ2Z4OiByZWN0LFxuICAgICAgICB2eDogUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDEzMCwgMjUwKSxcbiAgICAgICAgdnk6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMjUsIDM1KSxcbiAgICAgICAgcm90U3BlZWQ6IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigtMy4yLCAzLjIpLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVXaW5kU2NyYXBzKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JhcHMubGVuZ3RoID09PSAwKSByZXR1cm47XG4gICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgY29uc3QgaCA9IHRoaXMuc2NhbGUuaGVpZ2h0O1xuICAgIGZvciAoY29uc3QgcyBvZiB0aGlzLnNjcmFwcykge1xuICAgICAgcy5nZngueCArPSBzLnZ4ICogZHQ7XG4gICAgICBzLmdmeC55ICs9IChzLnZ5ICsgTWF0aC5zaW4odGhpcy5lbGFwc2VkICogMyArIHMuZ2Z4LnggKiAwLjAxKSAqIDI4KSAqIGR0O1xuICAgICAgcy5nZngucm90YXRpb24gKz0gcy5yb3RTcGVlZCAqIGR0O1xuICAgICAgaWYgKHMuZ2Z4LnggPiB3ICsgNDApIHtcbiAgICAgICAgcy5nZngueCA9IC0zMDtcbiAgICAgICAgcy5nZngueSA9IFBoYXNlci5NYXRoLkJldHdlZW4oNTAsIGggLSA5MCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVGcmVpZ2h0SGF6YXJkKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuYWN0aXZlSGF6YXJkcy5oYXMoJ3ZpYnJhdGlvbicpKSB7XG4gICAgICB0aGlzLmZyZWlnaHRUcnVjay5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKCF0aGlzLmZyZWlnaHRBY3RpdmUpIHtcbiAgICAgIHRoaXMuZnJlaWdodFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuZnJlaWdodFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5mcmVpZ2h0QWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5mcmVpZ2h0U2hvY2tTZW50ID0gZmFsc2U7XG4gICAgICAgIHRoaXMuZnJlaWdodFRydWNrLnNldFBvc2l0aW9uKHRoaXMuc2NhbGUud2lkdGggKyAxNjAsIHRoaXMubG93ZXJEZWNrWSkuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgdGhpcy5jYWxsYmFja3Mub25BdWRpb0V2ZW50Py4oJ3J1bWJsZScpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmZyZWlnaHRUcnVjay54IC09IDMxMCAqIGR0O1xuICAgICAgaWYgKCF0aGlzLmZyZWlnaHRTaG9ja1NlbnQgJiYgdGhpcy5mcmVpZ2h0VHJ1Y2sueCA8IHRoaXMuc2NhbGUud2lkdGggKiAwLjY1KSB7XG4gICAgICAgIHRoaXMuZnJlaWdodFNob2NrU2VudCA9IHRydWU7XG4gICAgICAgIGNvbnN0IHNoYWtlU3RyZW5ndGggPSAwLjAwNiAqICgxIC0gdGhpcy52aWJyYXRpb25EYW1waW5nKTtcbiAgICAgICAgaWYgKHNoYWtlU3RyZW5ndGggPiAwLjAwMDgpIHtcbiAgICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSg2NTAsIHNoYWtlU3RyZW5ndGgpO1xuICAgICAgICB9XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uRnJlaWdodFNob2NrPy4oKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLmZyZWlnaHRUcnVjay54IDwgLTIyMCkge1xuICAgICAgICB0aGlzLmZyZWlnaHRBY3RpdmUgPSBmYWxzZTtcbiAgICAgICAgdGhpcy5mcmVpZ2h0VHJ1Y2suc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICAgIHRoaXMuZnJlaWdodFRpbWVyID0gUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKDcuNSwgMTEuNSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVTdXJnZUhhemFyZChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdXJnZU1hc2tHZnguY2xlYXIoKTtcbiAgICBpZiAoIXRoaXMuYWN0aXZlSGF6YXJkcy5oYXMoJ3N1cmdlJykpIHtcbiAgICAgIHRoaXMuc3VyZ2VBY3RpdmUgPSBmYWxzZTtcbiAgICAgIHRoaXMuc3VyZ2VBbHBoYSA9IDA7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zdXJnZVRpbWVyIC09IGR0O1xuICAgIGlmICh0aGlzLnN1cmdlVGltZXIgPD0gMCkge1xuICAgICAgdGhpcy5zdXJnZUFjdGl2ZSA9ICF0aGlzLnN1cmdlQWN0aXZlO1xuICAgICAgdGhpcy5zdXJnZVRpbWVyID0gdGhpcy5zdXJnZUFjdGl2ZSA/IDYuMCA6IDUuNTtcbiAgICB9XG5cbiAgICBjb25zdCB0YXJnZXRBbHBoYSA9IHRoaXMuc3VyZ2VBY3RpdmUgPyAwLjYyIDogMDtcbiAgICB0aGlzLnN1cmdlQWxwaGEgPSBQaGFzZXIuTWF0aC5MaW5lYXIodGhpcy5zdXJnZUFscGhhLCB0YXJnZXRBbHBoYSwgTWF0aC5taW4oMSwgZHQgKiA0KSk7XG5cbiAgICBpZiAodGhpcy5zdXJnZUFscGhhID4gMC4wMikge1xuICAgICAgY29uc3QgdyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG4gICAgICAvLyBEYXJrZW4gcm9vbSB3aXRoIHN1YnRsZSByYWRpYWwgYXJjLXdlbGRlciB0b3JjaCBnbG93IG5lYXIgcG9pbnRlci9mYWJyaWNhdG9yXG4gICAgICB0aGlzLnN1cmdlTWFza0dmeC5maWxsU3R5bGUoMHgwNDBiMTksIHRoaXMuc3VyZ2VBbHBoYSk7XG4gICAgICB0aGlzLnN1cmdlTWFza0dmeC5maWxsUmVjdCgwLCAwLCB3LCBoKTtcblxuICAgICAgY29uc3QgdG9yY2hYID0gdGhpcy5wb2ludGVyWCB8fCB0aGlzLndiWCArIDYwO1xuICAgICAgY29uc3QgdG9yY2hZID0gdGhpcy5wb2ludGVyWSB8fCB0aGlzLndiWSAtIDQwO1xuICAgICAgY29uc3QgZmxpY2tlciA9IDAuOTIgKyBNYXRoLnNpbih0aGlzLmVsYXBzZWQgKiAyNikgKiAwLjA4O1xuICAgICAgdGhpcy5zdXJnZU1hc2tHZnguZmlsbFN0eWxlKDB4ZmZkMTAwLCAwLjE0ICogZmxpY2tlcik7XG4gICAgICB0aGlzLnN1cmdlTWFza0dmeC5maWxsQ2lyY2xlKHRvcmNoWCwgdG9yY2hZLCAxODApO1xuICAgICAgdGhpcy5zdXJnZU1hc2tHZnguZmlsbFN0eWxlKDB4ODhkY2ZmLCAwLjEyICogZmxpY2tlcik7XG4gICAgICB0aGlzLnN1cmdlTWFza0dmeC5maWxsQ2lyY2xlKHRvcmNoWCwgdG9yY2hZLCA5NSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVUaGVybWFsR2xvdyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy50aGVybWFsT3ZlcmxheS5jbGVhcigpO1xuICAgIGlmICh0aGlzLnRoZXJtYWxHbG93Q29sb3IgPT09IG51bGwgfHwgdGhpcy50aGVybWFsR2xvd0FscGhhIDw9IDAuMDEpIHJldHVybjtcbiAgICB0aGlzLnRoZXJtYWxHbG93QWxwaGEgPSBNYXRoLm1heCgwLCB0aGlzLnRoZXJtYWxHbG93QWxwaGEgLSBkdCAqIDAuMTIpO1xuICAgIGNvbnN0IHcgPSB0aGlzLnNjYWxlLndpZHRoO1xuICAgIGNvbnN0IGggPSB0aGlzLnNjYWxlLmhlaWdodDtcbiAgICB0aGlzLnRoZXJtYWxPdmVybGF5LmxpbmVTdHlsZSgxMiwgdGhpcy50aGVybWFsR2xvd0NvbG9yLCB0aGlzLnRoZXJtYWxHbG93QWxwaGEpO1xuICAgIHRoaXMudGhlcm1hbE92ZXJsYXkuc3Ryb2tlUmVjdCg2LCA2LCB3IC0gMTIsIGggLSAxMik7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZVRlc3RTZXF1ZW5jZShkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMudGVzdFBoYXNlID09PSAnaWRsZScgfHwgdGhpcy50ZXN0UGhhc2UgPT09ICdkb25lJyB8fCAhdGhpcy5jdXJyZW50T3V0Y29tZSkgcmV0dXJuO1xuICAgIHRoaXMudGVzdFRpbWVyICs9IGR0O1xuXG4gICAgaWYgKHRoaXMudGVzdFBoYXNlID09PSAnbGFzZXInKSB7XG4gICAgICB0aGlzLmxhc2VyVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmxhc2VyVGltZXIgLSBkdCk7XG4gICAgICBpZiAoTWF0aC5yYW5kb20oKSA8IDAuNTUpIHtcbiAgICAgICAgdGhpcy5zcGF3blNwYXJrcyh0aGlzLndiWCArIDEyLCB0aGlzLndiWSAtIDQ0LCAyLCAweGZmZDEwMCk7XG4gICAgICB9XG4gICAgICBpZiAodGhpcy50ZXN0VGltZXIgPj0gMC43Mikge1xuICAgICAgICB0aGlzLmxhc2VyVGltZXIgPSAwO1xuICAgICAgICAvLyBJbnN0YWxsIHN0cnV0IG9udG8gYnJpZGdlIGJheSFcbiAgICAgICAgaWYgKHRoaXMuY3VycmVudE91dGNvbWUucGFzc2VkKSB7XG4gICAgICAgICAgdGhpcy5pbnN0YWxsZWRTdGF0ZSA9ICdmbHVzaCc7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5jdXJyZW50T3V0Y29tZS5kaWZmTWV0ZXJzIDwgMCkge1xuICAgICAgICAgIHRoaXMuaW5zdGFsbGVkU3RhdGUgPSAnZ2FwJztcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmluc3RhbGxlZFN0YXRlID0gJ2J1Y2tsZSc7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5pbnN0YWxsZWREaWZmTWV0ZXJzID0gdGhpcy5jdXJyZW50T3V0Y29tZS5kaWZmTWV0ZXJzO1xuICAgICAgICB0aGlzLnJlZHJhd0JyaWRnZSgpO1xuXG4gICAgICAgIC8vIExhdW5jaCB0ZXN0IHRydWNrIVxuICAgICAgICB0aGlzLnRlc3RQaGFzZSA9ICd0cnVjayc7XG4gICAgICAgIHRoaXMudGVzdFRpbWVyID0gMDtcbiAgICAgICAgdGhpcy50ZXN0VHJ1Y2suc2V0UG9zaXRpb24odGhpcy5icmlkZ2VTdGFydFggLSAyNCwgdGhpcy5kZWNrWSAtIDYpLnNldFJvdGF0aW9uKDApLnNldFZpc2libGUodHJ1ZSk7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQXVkaW9FdmVudD8uKCdydW1ibGUnKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAodGhpcy50ZXN0UGhhc2UgPT09ICd0cnVjaycpIHtcbiAgICAgIGNvbnN0IGJheXMgPSAzO1xuICAgICAgY29uc3QgYmF5VyA9ICh0aGlzLmJyaWRnZUVuZFggLSB0aGlzLmJyaWRnZVN0YXJ0WCkgLyBiYXlzO1xuICAgICAgY29uc3QgYWN0aXZlQmF5TWlkWCA9IHRoaXMuYnJpZGdlU3RhcnRYICsgKHRoaXMuYWN0aXZlU3BhbklkeCArIDAuNSkgKiBiYXlXO1xuXG4gICAgICBpZiAodGhpcy5jdXJyZW50T3V0Y29tZS5wYXNzZWQpIHtcbiAgICAgICAgY29uc3QgcHJvZ3Jlc3MgPSBNYXRoLm1pbigxLCB0aGlzLnRlc3RUaW1lciAvIDEuNTUpO1xuICAgICAgICB0aGlzLnRlc3RUcnVjay54ID0gUGhhc2VyLk1hdGguTGluZWFyKHRoaXMuYnJpZGdlU3RhcnRYIC0gMjAsIHRoaXMuYnJpZGdlRW5kWCArIDIwLCBwcm9ncmVzcyk7XG4gICAgICAgIHRoaXMudGVzdFRydWNrLnkgPSB0aGlzLmRlY2tZIC0gNiArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDIyKSAqIDEuMjtcbiAgICAgICAgaWYgKHByb2dyZXNzID49IDEpIHtcbiAgICAgICAgICB0aGlzLnRlc3RQaGFzZSA9ICdkb25lJztcbiAgICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkF1ZGlvRXZlbnQ/Lignc3VjY2VzcycpO1xuICAgICAgICAgIHRoaXMub25UZXN0Q29tcGxldGVDYj8uKCk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIC8vIERyaXZlIHRvIHRoZSBkZWZlY3RpdmUgYmF5LCB3b2JibGUvam9sdCwgc3BhcmssIGFuZCBmYWlsXG4gICAgICAgIGNvbnN0IHN0b3BYID0gYWN0aXZlQmF5TWlkWCAtIDEwO1xuICAgICAgICBpZiAodGhpcy50ZXN0VHJ1Y2sueCA8IHN0b3BYICYmICF0aGlzLnRydWNrRmFpbFRyaWdnZXJlZCkge1xuICAgICAgICAgIHRoaXMudGVzdFRydWNrLnggKz0gMjcwICogZHQ7XG4gICAgICAgICAgdGhpcy50ZXN0VHJ1Y2sueSA9IHRoaXMuZGVja1kgLSA2O1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGlmICghdGhpcy50cnVja0ZhaWxUcmlnZ2VyZWQpIHtcbiAgICAgICAgICAgIHRoaXMudHJ1Y2tGYWlsVHJpZ2dlcmVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHRoaXMudGVzdFRpbWVyID0gMDtcbiAgICAgICAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDQ1MCwgMC4wMSk7XG4gICAgICAgICAgICB0aGlzLnNwYXduU3BhcmtzKGFjdGl2ZUJheU1pZFgsIHRoaXMuZGVja1kgLSAxMCwgMTgsIDB4ZmY1NzU3KTtcbiAgICAgICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQXVkaW9FdmVudD8uKCdidWNrbGUnKTtcbiAgICAgICAgICB9XG4gICAgICAgICAgY29uc3QgdGlsdCA9IHRoaXMuaW5zdGFsbGVkU3RhdGUgPT09ICdnYXAnID8gMC4xNiA6IC0wLjE1O1xuICAgICAgICAgIHRoaXMudGVzdFRydWNrLnJvdGF0aW9uID0gdGlsdCAqIE1hdGguc2luKE1hdGgubWluKDEsIHRoaXMudGVzdFRpbWVyICogNCkgKiBNYXRoLlBJICogMC41KTtcbiAgICAgICAgICB0aGlzLnRlc3RUcnVjay55ID0gdGhpcy5kZWNrWSAtIDYgKyAodGhpcy5pbnN0YWxsZWRTdGF0ZSA9PT0gJ2dhcCcgPyAxMCA6IC0xMSk7XG4gICAgICAgICAgaWYgKHRoaXMudGVzdFRpbWVyID49IDAuOTUpIHtcbiAgICAgICAgICAgIHRoaXMudGVzdFBoYXNlID0gJ2RvbmUnO1xuICAgICAgICAgICAgdGhpcy5vblRlc3RDb21wbGV0ZUNiPy4oKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdGeExheWVyKCk6IHZvaWQge1xuICAgIHRoaXMuZnhHZnguY2xlYXIoKTtcbiAgICBpZiAodGhpcy5sYXNlclRpbWVyID4gMCAmJiB0aGlzLndvcmtiZW5jaFNwcml0ZSkge1xuICAgICAgY29uc3Qgc3RhcnRYID0gdGhpcy53YlggLSAyNDtcbiAgICAgIGNvbnN0IHN0YXJ0WSA9IHRoaXMud2JZIC0gODI7XG4gICAgICBjb25zdCB0YXJnZXRYID0gdGhpcy53YlggKyAxMiArIE1hdGguc2luKHRoaXMuZWxhcHNlZCAqIDQwKSAqIDE4O1xuICAgICAgY29uc3QgdGFyZ2V0WSA9IHRoaXMud2JZIC0gNDI7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSg1LCAweDUyZDFmZiwgMC43KTtcbiAgICAgIHRoaXMuZnhHZngubGluZUJldHdlZW4oc3RhcnRYLCBzdGFydFksIHRhcmdldFgsIHRhcmdldFkpO1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMiwgMHhmZmQxMDAsIDEpO1xuICAgICAgdGhpcy5meEdmeC5saW5lQmV0d2VlbihzdGFydFgsIHN0YXJ0WSwgdGFyZ2V0WCwgdGFyZ2V0WSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxTdHlsZSgweGZmZmZmZiwgMC45NSk7XG4gICAgICB0aGlzLmZ4R2Z4LmZpbGxDaXJjbGUodGFyZ2V0WCwgdGFyZ2V0WSwgNik7XG4gICAgfVxuICB9XG59XG4iLCAiaW1wb3J0IHsgZGVsZXRlU3RhdGUsIGxvYWRTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSwgc2F2ZVN0YXRlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5pbXBvcnQgdHlwZSB7IFNhdmVEYXRhIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBjb25zdCBTQVZFX0tFWSA9ICdzYXZlX3Nsb3RfMSc7XG5leHBvcnQgY29uc3QgSElHSF9TQ09SRV9LRVkgPSAnaGlnaF9zY29yZSc7XG5cbmV4cG9ydCBjb25zdCBERUZBVUxUX1NBVkU6IFNhdmVEYXRhID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBzaGlmdEluZGV4OiAwLFxuICBjcmVkaXRzOiAwLFxuICBzY29yZTogMCxcbiAgcGVyZmVjdFdlbGRzOiAwLFxuICB1cGdyYWRlczoge1xuICAgIGNhbGlicmF0aW9uOiAwLFxuICAgIGNsYW1wczogMCxcbiAgICB3b3JrYmVuY2g6IDAsXG4gIH0sXG59O1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFByb2dyZXNzKCk6IFByb21pc2U8eyBzYXZlOiBTYXZlRGF0YSB8IG51bGw7IGhpZ2hTY29yZTogbnVtYmVyIH0+IHtcbiAgY29uc3QgW3Jhd1NhdmUsIHJhd0Jlc3RdID0gYXdhaXQgUHJvbWlzZS5hbGwoW1xuICAgIGxvYWRTdGF0ZTxQYXJ0aWFsPFNhdmVEYXRhPiB8IG51bGw+KFNBVkVfS0VZLCBudWxsKSxcbiAgICBsb2FkU3RhdGU8bnVtYmVyPihISUdIX1NDT1JFX0tFWSwgMCksXG4gIF0pO1xuXG4gIGNvbnN0IGhpZ2hTY29yZSA9IE51bWJlci5pc0Zpbml0ZShyYXdCZXN0KSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3IocmF3QmVzdCkpIDogMDtcblxuICBpZiAoIXJhd1NhdmUgfHwgdHlwZW9mIHJhd1NhdmUgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgc2F2ZTogbnVsbCwgaGlnaFNjb3JlIH07XG4gIH1cblxuICBjb25zdCByYXdVcGcgPSByYXdTYXZlLnVwZ3JhZGVzICYmIHR5cGVvZiByYXdTYXZlLnVwZ3JhZGVzID09PSAnb2JqZWN0JyA/IHJhd1NhdmUudXBncmFkZXMgOiAoe30gYXMgUGFydGlhbDxTYXZlRGF0YVsndXBncmFkZXMnXT4pO1xuICBjb25zdCBzYXZlOiBTYXZlRGF0YSA9IHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIHNoaWZ0SW5kZXg6IE51bWJlci5pc0Zpbml0ZShyYXdTYXZlLnNoaWZ0SW5kZXgpID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oNCwgTWF0aC5mbG9vcihyYXdTYXZlLnNoaWZ0SW5kZXghKSkpIDogMCxcbiAgICBjcmVkaXRzOiBOdW1iZXIuaXNGaW5pdGUocmF3U2F2ZS5jcmVkaXRzKSA/IE1hdGgubWF4KDAsIE1hdGguZmxvb3IocmF3U2F2ZS5jcmVkaXRzISkpIDogMCxcbiAgICBzY29yZTogTnVtYmVyLmlzRmluaXRlKHJhd1NhdmUuc2NvcmUpID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihyYXdTYXZlLnNjb3JlISkpIDogMCxcbiAgICBwZXJmZWN0V2VsZHM6IE51bWJlci5pc0Zpbml0ZShyYXdTYXZlLnBlcmZlY3RXZWxkcykgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHJhd1NhdmUucGVyZmVjdFdlbGRzISkpIDogMCxcbiAgICB1cGdyYWRlczoge1xuICAgICAgY2FsaWJyYXRpb246IE51bWJlci5pc0Zpbml0ZShyYXdVcGcuY2FsaWJyYXRpb24pID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oMywgTWF0aC5mbG9vcihyYXdVcGcuY2FsaWJyYXRpb24hKSkpIDogMCxcbiAgICAgIGNsYW1wczogTnVtYmVyLmlzRmluaXRlKHJhd1VwZy5jbGFtcHMpID8gTWF0aC5tYXgoMCwgTWF0aC5taW4oMywgTWF0aC5mbG9vcihyYXdVcGcuY2xhbXBzISkpKSA6IDAsXG4gICAgICB3b3JrYmVuY2g6IE51bWJlci5pc0Zpbml0ZShyYXdVcGcud29ya2JlbmNoKSA/IE1hdGgubWF4KDAsIE1hdGgubWluKDMsIE1hdGguZmxvb3IocmF3VXBnLndvcmtiZW5jaCEpKSkgOiAwLFxuICAgIH0sXG4gIH07XG5cbiAgcmV0dXJuIHsgc2F2ZSwgaGlnaFNjb3JlIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0UHJvZ3Jlc3Moc2F2ZTogU2F2ZURhdGEsIGhpZ2hTY29yZTogbnVtYmVyKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IFByb21pc2UuYWxsKFtcbiAgICBzYXZlU3RhdGUoU0FWRV9LRVksIHNhdmUpLFxuICAgIHNhdmVTdGF0ZShISUdIX1NDT1JFX0tFWSwgTWF0aC5tYXgoaGlnaFNjb3JlLCBzYXZlLnNjb3JlKSksXG4gIF0pO1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gY2xlYXJSdW5TYXZlKCk6IFByb21pc2U8dm9pZD4ge1xuICBhd2FpdCBkZWxldGVTdGF0ZShTQVZFX0tFWSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kQXV0b1NhdmUoZ2V0U25hcHNob3Q6ICgpID0+IHsgc2F2ZTogU2F2ZURhdGE7IGhpZ2hTY29yZTogbnVtYmVyIH0pOiAoKSA9PiB2b2lkIHtcbiAgcmV0dXJuIHJlZ2lzdGVyQXV0b1NhdmUoXG4gICAgKCkgPT4ge1xuICAgICAgY29uc3Qgc25hcCA9IGdldFNuYXBzaG90KCk7XG4gICAgICByZXR1cm4ge1xuICAgICAgICBbU0FWRV9LRVldOiBzbmFwLnNhdmUsXG4gICAgICAgIFtISUdIX1NDT1JFX0tFWV06IE1hdGgubWF4KHNuYXAuaGlnaFNjb3JlLCBzbmFwLnNhdmUuc2NvcmUpLFxuICAgICAgfTtcbiAgICB9LFxuICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfSxcbiAgKTtcbn1cbiIsICJpbXBvcnQgeyBjb21wdXRlVGFyZ2V0SHVuZHJlZHRocywgZm9ybWF0SHVuZHJlZHRocywgcGFyc2VIdW5kcmVkdGhzLCBTSElGVFMsIFVQR1JBREVfU1BFQ1MgfSBmcm9tICcuLi9qb2JzJztcbmltcG9ydCB0eXBlIHsgU3RydXRKb2IsIFRlc3RPdXRjb21lLCBVcGdyYWRlTGV2ZWxzIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFdvcmtiZW5jaENhbGxiYWNrcyB7XG4gIG9uU3RhcnROZXc6ICgpID0+IHZvaWQ7XG4gIG9uQ29udGludWU6ICgpID0+IHZvaWQ7XG4gIG9uU3VibWl0QW5zd2VyOiAocGxheWVySHVuZHJlZHRoczogbnVtYmVyLCB0YXJnZXRIdW5kcmVkdGhzOiBudW1iZXIpID0+IHZvaWQ7XG4gIG9uQnV5VXBncmFkZTogKGtleTogJ2NhbGlicmF0aW9uJyB8ICdjbGFtcHMnIHwgJ3dvcmtiZW5jaCcpID0+IHZvaWQ7XG4gIG9uTmV4dFNoaWZ0OiAoKSA9PiB2b2lkO1xuICBvblJlc3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlTXV0ZTogKCkgPT4gYm9vbGVhbjtcbiAgb25TZng6IChuYW1lOiAnc25hcCcgfCAnYW5uZXgnIHwgJ2NsaWNrJyB8ICdhbGVydCcpID0+IHZvaWQ7XG59XG5cbmludGVyZmFjZSBSb3dWaXN1YWxNb2RlbCB7XG4gIHJhd1N0cjogc3RyaW5nO1xuICBvZmZzZXQ6IG51bWJlcjsgLy8gLTEsIDAsICsxXG4gIGFubmV4ZWRaZXJvOiBib29sZWFuO1xuICBuZWVkc0FubmV4OiBib29sZWFuO1xufVxuXG5leHBvcnQgY2xhc3MgV29ya2JlbmNoVUkge1xuICBwcml2YXRlIGNiOiBXb3JrYmVuY2hDYWxsYmFja3M7XG5cbiAgcHJpdmF0ZSBodWRCYXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWJhcicpITtcbiAgcHJpdmF0ZSBodWRTaGlmdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2hpZnQnKSE7XG4gIHByaXZhdGUgaHVkU3BhbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3BhbicpITtcbiAgcHJpdmF0ZSBodWRDcmVkaXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1jcmVkaXRzJykhO1xuICBwcml2YXRlIGh1ZEhlYXJ0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtaGVhcnRzJykhO1xuICBwcml2YXRlIGhhemFyZEJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hhemFyZC1iYWRnZScpITtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSB3YldyYXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd29ya2JlbmNoLXdyYXAnKSE7XG4gIHByaXZhdGUgd2JQYW5lbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3b3JrYmVuY2gtcGFuZWwnKSE7XG4gIHByaXZhdGUgd2JKb2JUeXBlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3diLWpvYi10eXBlJykhO1xuICBwcml2YXRlIHdiSm9iRXhwciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3Yi1qb2ItZXhwcicpITtcbiAgcHJpdmF0ZSB3YlRoZXJtYWxTdHJpcCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3Yi10aGVybWFsLXN0cmlwJykhO1xuICBwcml2YXRlIHdiVGhlcm1hbExhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3diLXRoZXJtYWwtbGFiZWwnKSE7XG4gIHByaXZhdGUgd2JUaGVybWFsRGVsdGEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnd2ItdGhlcm1hbC1kZWx0YScpITtcbiAgcHJpdmF0ZSByb3dBRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmFpbC1yb3ctYScpITtcbiAgcHJpdmF0ZSByb3dCRWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmFpbC1yb3ctYicpITtcbiAgcHJpdmF0ZSByb3dBbnNFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyYWlsLXJvdy1hbnMnKSE7XG4gIHByaXZhdGUgd2JIaW50ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3diLWhpbnQnKSE7XG4gIHByaXZhdGUgYnRuQ3V0V2VsZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tY3V0LXdlbGQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBrZXlwYWRFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd3Yi1rZXlwYWQnKSE7XG5cbiAgcHJpdmF0ZSByZXN1bHRCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LWJhbm5lcicpITtcbiAgcHJpdmF0ZSByZXN1bHRUaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtdGl0bGUnKSE7XG4gIHByaXZhdGUgcmVzdWx0RGV0YWlsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1kZXRhaWwnKSE7XG5cbiAgcHJpdmF0ZSB0aXRsZU1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW1vZGFsJykhO1xuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNvbnRpbnVlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jb250aW51ZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgc2hvcE1vZGFsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nob3AtbW9kYWwnKSE7XG4gIHByaXZhdGUgc2hvcFNoaWZ0VGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nob3Atc2hpZnQtdGFnJykhO1xuICBwcml2YXRlIHNob3BDcmVkaXRzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Nob3AtY3JlZGl0cycpITtcbiAgcHJpdmF0ZSBzaG9wTmV4dFByZXZpZXcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc2hvcC1uZXh0LXByZXZpZXcnKSE7XG4gIHByaXZhdGUgdXBncmFkZUdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS1ncmlkJykhO1xuICBwcml2YXRlIGJ0bk5leHRTaGlmdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tbmV4dC1zaGlmdCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgcmVwb3J0TW9kYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwb3J0LW1vZGFsJykhO1xuICBwcml2YXRlIHJlcG9ydFRhZyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXBvcnQtdGFnJykhO1xuICBwcml2YXRlIHJlcG9ydFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcG9ydC10aXRsZScpITtcbiAgcHJpdmF0ZSByZXBvcnRTdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVwb3J0LXN1YicpITtcbiAgcHJpdmF0ZSByZXBTY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXAtc2NvcmUnKSE7XG4gIHByaXZhdGUgcmVwUGVyZmVjdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXAtcGVyZmVjdCcpITtcbiAgcHJpdmF0ZSByZXBCZXN0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlcC1iZXN0JykhO1xuICBwcml2YXRlIGJ0blJlc3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICAvLyBBY3RpdmUgd29ya2JlbmNoIGpvYiBzdGF0ZVxuICBwcml2YXRlIGN1cnJlbnRKb2I6IFN0cnV0Sm9iIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcm93QTogUm93VmlzdWFsTW9kZWwgPSB7IHJhd1N0cjogJzAuMCcsIG9mZnNldDogMCwgYW5uZXhlZFplcm86IGZhbHNlLCBuZWVkc0FubmV4OiBmYWxzZSB9O1xuICBwcml2YXRlIHJvd0I6IFJvd1Zpc3VhbE1vZGVsID0geyByYXdTdHI6ICcwLjAnLCBvZmZzZXQ6IDAsIGFubmV4ZWRaZXJvOiBmYWxzZSwgbmVlZHNBbm5leDogZmFsc2UgfTtcbiAgcHJpdmF0ZSBhcHBsaWVkVGhlcm1hbERlbHRhID0gMDtcbiAgcHJpdmF0ZSBhbnN3ZXJEaWdpdHM6IFtzdHJpbmcsIHN0cmluZywgc3RyaW5nLCBzdHJpbmddID0gWycnLCAnJywgJycsICcnXTsgLy8gW3RlbnMsIG9uZXMsIHRlbnRocywgaHVuZHJlZHRoc11cbiAgcHJpdmF0ZSBhY3RpdmVTbG90ID0gMTsgLy8gZGVmYXVsdCB0byBvbmVzIG9yIHRlbnNcbiAgcHJpdmF0ZSBpbnB1dExvY2tlZCA9IGZhbHNlO1xuICBwcml2YXRlIGppdHRlclRpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBqaXR0ZXJpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjbGFtcHNMZXZlbCA9IDA7XG5cbiAgY29uc3RydWN0b3IoY2I6IFdvcmtiZW5jaENhbGxiYWNrcykge1xuICAgIHRoaXMuY2IgPSBjYjtcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYi5vblNmeCgnY2xpY2snKTtcbiAgICAgIHRoaXMuY2Iub25TdGFydE5ldygpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5Db250aW51ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25TZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNiLm9uQ29udGludWUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGNvbnN0IG11dGVkID0gdGhpcy5jYi5vblRvZ2dsZU11dGUoKTtcbiAgICAgIHRoaXMudXBkYXRlTXV0ZUxhYmVsKG11dGVkKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuQ3V0V2VsZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMudHJ5U3VibWl0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk5leHRTaGlmdC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2Iub25TZngoJ2NsaWNrJyk7XG4gICAgICB0aGlzLmNiLm9uTmV4dFNoaWZ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNiLm9uU2Z4KCdjbGljaycpO1xuICAgICAgdGhpcy5jYi5vblJlc3RhcnQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMua2V5cGFkRWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoZSkgPT4ge1xuICAgICAgaWYgKHRoaXMuaW5wdXRMb2NrZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGJ0biA9IChlLnRhcmdldCBhcyBIVE1MRWxlbWVudCkuY2xvc2VzdCgnYnV0dG9uW2RhdGEta2V5XScpIGFzIEhUTUxCdXR0b25FbGVtZW50IHwgbnVsbDtcbiAgICAgIGlmICghYnRuKSByZXR1cm47XG4gICAgICBjb25zdCBrZXkgPSBidG4uZGF0YXNldC5rZXkhO1xuICAgICAgdGhpcy5oYW5kbGVEaWdpdElucHV0KGtleSk7XG4gICAgfSk7XG5cbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgICBpZiAodGhpcy5pbnB1dExvY2tlZCB8fCB0aGlzLndiV3JhcC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSByZXR1cm47XG4gICAgICBpZiAoZS5rZXkgPj0gJzAnICYmIGUua2V5IDw9ICc5Jykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuaGFuZGxlRGlnaXRJbnB1dChlLmtleSk7XG4gICAgICB9IGVsc2UgaWYgKGUua2V5ID09PSAnQmFja3NwYWNlJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuaGFuZGxlRGlnaXRJbnB1dCgnQkFDSycpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0RlbGV0ZScgfHwgZS5rZXkgPT09ICdFc2NhcGUnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgdGhpcy5oYW5kbGVEaWdpdElucHV0KCdDTEVBUicpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0Fycm93TGVmdCcpIHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICB0aGlzLmFjdGl2ZVNsb3QgPSBNYXRoLm1heCgwLCB0aGlzLmFjdGl2ZVNsb3QgLSAxKTtcbiAgICAgICAgdGhpcy5yZW5kZXJBbnN3ZXJSb3coKTtcbiAgICAgIH0gZWxzZSBpZiAoZS5rZXkgPT09ICdBcnJvd1JpZ2h0Jykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHRoaXMuYWN0aXZlU2xvdCA9IE1hdGgubWluKDMsIHRoaXMuYWN0aXZlU2xvdCArIDEpO1xuICAgICAgICB0aGlzLnJlbmRlckFuc3dlclJvdygpO1xuICAgICAgfSBlbHNlIGlmIChlLmtleSA9PT0gJ0VudGVyJykge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIGlmICghdGhpcy5idG5DdXRXZWxkLmRpc2FibGVkKSB0aGlzLnRyeVN1Ym1pdCgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZU11dGVMYWJlbChtdXRlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IG11dGVkID8gJ1NGWCBPRkYnIDogJ1NGWCBPTic7XG4gIH1cblxuICBwdWJsaWMgc2hvd1RpdGxlKGNhbkNvbnRpbnVlOiBib29sZWFuLCBzYXZlZFNoaWZ0TnVtYmVyOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnRpdGxlTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgdGhpcy5zaG9wTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZXBvcnRNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZEJhci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLndiV3JhcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlc3VsdEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcblxuICAgIGlmIChjYW5Db250aW51ZSAmJiBzYXZlZFNoaWZ0TnVtYmVyID4gMSkge1xuICAgICAgdGhpcy5idG5Db250aW51ZS50ZXh0Q29udGVudCA9IGBDT05USU5VRSBTSElGVCAke3NhdmVkU2hpZnROdW1iZXJ9YDtcbiAgICAgIHRoaXMuYnRuQ29udGludWUuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuYnRuQ29udGludWUuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVwZGF0ZUh1ZChzaGlmdE51bTogbnVtYmVyLCBzcGFuTnVtOiBudW1iZXIsIGNyZWRpdHM6IG51bWJlciwgbGl2ZXM6IG51bWJlciwgaGF6YXJkTGFiZWw6IHN0cmluZyB8IG51bGwpOiB2b2lkIHtcbiAgICB0aGlzLmh1ZEJhci5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB0aGlzLmh1ZFNoaWZ0LnRleHRDb250ZW50ID0gYCR7c2hpZnROdW19IC8gJHtTSElGVFMubGVuZ3RofWA7XG4gICAgdGhpcy5odWRTcGFuLnRleHRDb250ZW50ID0gYCR7c3Bhbk51bX0gLyAzYDtcbiAgICB0aGlzLmh1ZENyZWRpdHMudGV4dENvbnRlbnQgPSBgJHtjcmVkaXRzfSBcdTAwQTJgO1xuXG4gICAgY29uc3QgcGlwcyA9IHRoaXMuaHVkSGVhcnRzLnF1ZXJ5U2VsZWN0b3JBbGwoJy5oZWFydC1waXAnKTtcbiAgICBwaXBzLmZvckVhY2goKHBpcCwgaWR4KSA9PiB7XG4gICAgICBwaXAuY2xhc3NMaXN0LnRvZ2dsZSgnbG9zdCcsIGlkeCA+PSBsaXZlcyk7XG4gICAgfSk7XG5cbiAgICBpZiAoaGF6YXJkTGFiZWwpIHtcbiAgICAgIHRoaXMuaGF6YXJkQmFkZ2UudGV4dENvbnRlbnQgPSBoYXphcmRMYWJlbDtcbiAgICAgIHRoaXMuaGF6YXJkQmFkZ2UuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuaGF6YXJkQmFkZ2UuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGxvYWRKb2Ioam9iOiBTdHJ1dEpvYiwgdXBncmFkZXM6IFVwZ3JhZGVMZXZlbHMpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRKb2IgPSBqb2I7XG4gICAgdGhpcy5jbGFtcHNMZXZlbCA9IHVwZ3JhZGVzLmNsYW1wcztcbiAgICB0aGlzLmFwcGxpZWRUaGVybWFsRGVsdGEgPSAwO1xuICAgIHRoaXMuaW5wdXRMb2NrZWQgPSBmYWxzZTtcbiAgICB0aGlzLmppdHRlcmluZyA9IGZhbHNlO1xuXG4gICAgdGhpcy50aXRsZU1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMuc2hvcE1vZGFsLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVwb3J0TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZXN1bHRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy53YldyYXAuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICAvLyBBdXRvbWF0ZWQgQ2xhbXBzIEx2IDIgYXV0by1jbGFtcHMgUm93IEE7IEx2IDMgYXV0by1jbGFtcHMgYm90aCByb3dzXG4gICAgY29uc3Qgb2Zmc2V0QSA9IHVwZ3JhZGVzLmNsYW1wcyA+PSAyID8gMCA6IGpvYi5pbml0T2Zmc2V0QTtcbiAgICBjb25zdCBvZmZzZXRCID0gdXBncmFkZXMuY2xhbXBzID49IDMgPyAwIDogam9iLmluaXRPZmZzZXRCO1xuXG4gICAgdGhpcy5yb3dBID0ge1xuICAgICAgcmF3U3RyOiBqb2IudGVybUFTdHIsXG4gICAgICBvZmZzZXQ6IG9mZnNldEEsXG4gICAgICBhbm5leGVkWmVybzogZmFsc2UsXG4gICAgICBuZWVkc0FubmV4OiB0aGlzLmhhc09uZURlY2ltYWxEaWdpdChqb2IudGVybUFTdHIpLFxuICAgIH07XG4gICAgdGhpcy5yb3dCID0ge1xuICAgICAgcmF3U3RyOiBqb2IudGVybUJTdHIsXG4gICAgICBvZmZzZXQ6IG9mZnNldEIsXG4gICAgICBhbm5leGVkWmVybzogZmFsc2UsXG4gICAgICBuZWVkc0FubmV4OiB0aGlzLmhhc09uZURlY2ltYWxEaWdpdChqb2IudGVybUJTdHIpLFxuICAgIH07XG5cbiAgICB0aGlzLmFuc3dlckRpZ2l0cyA9IFsnJywgJycsICcnLCAnJ107XG4gICAgY29uc3QgdGFyZ2V0VmFsID0gY29tcHV0ZVRhcmdldEh1bmRyZWR0aHMoam9iLCAwKTtcbiAgICB0aGlzLmFjdGl2ZVNsb3QgPSB0YXJnZXRWYWwgPj0gMTAwMCA/IDAgOiAxO1xuXG4gICAgdGhpcy53YlRoZXJtYWxTdHJpcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlbmRlckpvYkhlYWRlcigpO1xuICAgIHRoaXMucmVuZGVyUmFpbFJvd3MoKTtcbiAgICB0aGlzLnJlbmRlckFuc3dlclJvdygpO1xuICAgIHRoaXMudXBkYXRlQWN0aW9uU3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBhcHBseVRoZXJtYWxTaGlmdChkZWx0YUh1bmRyZWR0aHM6IG51bWJlciwgdGVtcExhYmVsOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMuY3VycmVudEpvYikgcmV0dXJuO1xuICAgIHRoaXMuYXBwbGllZFRoZXJtYWxEZWx0YSA9IGRlbHRhSHVuZHJlZHRocztcbiAgICBjb25zdCBiYXNlQSA9IHBhcnNlSHVuZHJlZHRocyh0aGlzLmN1cnJlbnRKb2IudGVybUFTdHIpO1xuICAgIGNvbnN0IHNoaWZ0ZWRBID0gYmFzZUEgKyBkZWx0YUh1bmRyZWR0aHM7XG4gICAgdGhpcy5yb3dBLnJhd1N0ciA9IGZvcm1hdEh1bmRyZWR0aHMoc2hpZnRlZEEsICF0aGlzLmhhc09uZURlY2ltYWxEaWdpdChmb3JtYXRIdW5kcmVkdGhzKHNoaWZ0ZWRBLCBmYWxzZSkpKTtcbiAgICB0aGlzLnJvd0EubmVlZHNBbm5leCA9IHRoaXMuaGFzT25lRGVjaW1hbERpZ2l0KHRoaXMucm93QS5yYXdTdHIpO1xuICAgIGlmICghdGhpcy5yb3dBLm5lZWRzQW5uZXgpIHRoaXMucm93QS5hbm5leGVkWmVybyA9IGZhbHNlO1xuXG4gICAgY29uc3Qgc2lnbiA9IGRlbHRhSHVuZHJlZHRocyA+PSAwID8gJysnIDogJy0nO1xuICAgIGNvbnN0IG1ldGVycyA9IChNYXRoLmFicyhkZWx0YUh1bmRyZWR0aHMpIC8gMTAwKS50b0ZpeGVkKDIpO1xuICAgIHRoaXMud2JUaGVybWFsTGFiZWwudGV4dENvbnRlbnQgPSBgVEhFUk1BTCBEUklGVCAoJHt0ZW1wTGFiZWx9KWA7XG4gICAgdGhpcy53YlRoZXJtYWxEZWx0YS50ZXh0Q29udGVudCA9IGBTVFJVVCBBICR7c2lnbn0ke21ldGVyc30gbWA7XG4gICAgdGhpcy53YlRoZXJtYWxTdHJpcC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcblxuICAgIHRoaXMuY2Iub25TZngoJ2FsZXJ0Jyk7XG4gICAgdGhpcy5yZW5kZXJKb2JIZWFkZXIoKTtcbiAgICB0aGlzLnJlbmRlclJhaWxSb3dzKCk7XG4gICAgdGhpcy51cGRhdGVBY3Rpb25TdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHRyaWdnZXJWaWJyYXRpb25TaG9jayhkYW1waW5nOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5pbnB1dExvY2tlZCB8fCB0aGlzLndiV3JhcC5jbGFzc0xpc3QuY29udGFpbnMoJ2hpZGRlbicpKSByZXR1cm47XG4gICAgY29uc3QgZHVyYXRpb25NcyA9IE1hdGgucm91bmQoMTEwMCAqICgxIC0gZGFtcGluZyAqIDAuODUpKTtcbiAgICBpZiAoZHVyYXRpb25NcyA8IDE2MCkgcmV0dXJuO1xuXG4gICAgdGhpcy53YlBhbmVsLmNsYXNzTGlzdC5hZGQoJ3NoYWtpbmcnKTtcbiAgICB0aGlzLmppdHRlcmluZyA9IHRydWU7XG4gICAgdGhpcy5yZW5kZXJBbnN3ZXJSb3coKTtcblxuICAgIGlmICh0aGlzLmppdHRlclRpbWVyICE9PSBudWxsKSB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMuaml0dGVyVGltZXIpO1xuICAgIHRoaXMuaml0dGVyVGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLndiUGFuZWwuY2xhc3NMaXN0LnJlbW92ZSgnc2hha2luZycpO1xuICAgICAgdGhpcy5qaXR0ZXJpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMucmVuZGVyQW5zd2VyUm93KCk7XG4gICAgfSwgZHVyYXRpb25Ncyk7XG4gIH1cblxuICBwdWJsaWMgc2V0SW5wdXRMb2NrZWQobG9ja2VkOiBib29sZWFuKTogdm9pZCB7XG4gICAgdGhpcy5pbnB1dExvY2tlZCA9IGxvY2tlZDtcbiAgICB0aGlzLmJ0bkN1dFdlbGQuZGlzYWJsZWQgPSBsb2NrZWQgfHwgIXRoaXMuY2FuU3VibWl0KCk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1Jlc3VsdEJhbm5lcihvdXRjb21lOiBUZXN0T3V0Y29tZSk6IHZvaWQge1xuICAgIHRoaXMucmVzdWx0QmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIHRoaXMucmVzdWx0QmFubmVyLmNsYXNzTGlzdC50b2dnbGUoJ2ZhaWwnLCAhb3V0Y29tZS5wYXNzZWQpO1xuXG4gICAgY29uc3QgcFN0ciA9IG91dGNvbWUucGxheWVyTWV0ZXJzLnRvRml4ZWQoMik7XG4gICAgY29uc3QgdFN0ciA9IG91dGNvbWUudGFyZ2V0TWV0ZXJzLnRvRml4ZWQoMik7XG4gICAgY29uc3QgZGlmZiA9IE1hdGguYWJzKG91dGNvbWUuZGlmZk1ldGVycykudG9GaXhlZCgyKTtcblxuICAgIGlmIChvdXRjb21lLnBhc3NlZCkge1xuICAgICAgdGhpcy5yZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9IG91dGNvbWUucGVyZmVjdFxuICAgICAgICA/IGBQRVJGRUNUIFdFTEQhICske291dGNvbWUuZWFybmVkQ3JlZGl0c30gXHUwMEEyYFxuICAgICAgICA6IGBXSVRISU4gVE9MRVJBTkNFISArJHtvdXRjb21lLmVhcm5lZENyZWRpdHN9IFx1MDBBMmA7XG4gICAgICB0aGlzLnJlc3VsdFRpdGxlLnN0eWxlLmNvbG9yID0gJyMzOEU1OEMnO1xuICAgICAgdGhpcy5yZXN1bHREZXRhaWwudGV4dENvbnRlbnQgPSBgQ1VUOiAke3BTdHJ9IG0gXHUwMEI3IFRBUkdFVDogJHt0U3RyfSBtIFx1MjAxNCBURVNUIFRSVUNLIENST1NTRUQgQ0xFQU5MWWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGtpbmQgPSBvdXRjb21lLmRpZmZNZXRlcnMgPCAwID8gYFNIT1JUIEJZICR7ZGlmZn0gbSAoR0FQKWAgOiBgT1ZFUiBCWSAke2RpZmZ9IG0gKEJVQ0tMRSlgO1xuICAgICAgdGhpcy5yZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9ICdTUEFOIFRFU1QgRkFJTEVEJztcbiAgICAgIHRoaXMucmVzdWx0VGl0bGUuc3R5bGUuY29sb3IgPSAnI0ZGNTc1Nyc7XG4gICAgICB0aGlzLnJlc3VsdERldGFpbC50ZXh0Q29udGVudCA9IGBZT1VSIENVVDogJHtwU3RyfSBtIFx1MDBCNyBUQVJHRVQ6ICR7dFN0cn0gbSBcdTAwQjcgJHtraW5kfWA7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGhpZGVSZXN1bHRCYW5uZXIoKTogdm9pZCB7XG4gICAgdGhpcy5yZXN1bHRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBwdWJsaWMgc2hvd1Nob3AoY29tcGxldGVkU2hpZnROdW06IG51bWJlciwgY3JlZGl0czogbnVtYmVyLCB1cGdyYWRlczogVXBncmFkZUxldmVscywgbmV4dFNoaWZ0U3VtbWFyeTogc3RyaW5nKTogdm9pZCB7XG4gICAgdGhpcy53YldyYXAuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5yZXN1bHRCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5zaG9wTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG5cbiAgICB0aGlzLnNob3BTaGlmdFRhZy50ZXh0Q29udGVudCA9IGBTSElGVCAke2NvbXBsZXRlZFNoaWZ0TnVtfSBDT01QTEVURWA7XG4gICAgdGhpcy5zaG9wQ3JlZGl0cy50ZXh0Q29udGVudCA9IGAke2NyZWRpdHN9IFx1MDBBMmA7XG4gICAgdGhpcy5zaG9wTmV4dFByZXZpZXcudGV4dENvbnRlbnQgPSBgTmV4dCBTaGlmdDogJHtuZXh0U2hpZnRTdW1tYXJ5fWA7XG5cbiAgICB0aGlzLnVwZ3JhZGVHcmlkLmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3Qgc3BlYyBvZiBVUEdSQURFX1NQRUNTKSB7XG4gICAgICBjb25zdCBsdmwgPSB1cGdyYWRlc1tzcGVjLmtleV07XG4gICAgICBjb25zdCBtYXhlZCA9IGx2bCA+PSAzO1xuICAgICAgY29uc3QgY29zdCA9IG1heGVkID8gMCA6IHNwZWMuY29zdHNbbHZsXTtcbiAgICAgIGNvbnN0IGNhbkFmZm9yZCA9ICFtYXhlZCAmJiBjcmVkaXRzID49IGNvc3Q7XG5cbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gJ3VwZy1pdGVtJztcblxuICAgICAgY29uc3QgcGlwc0h0bWwgPSBbMCwgMSwgMl1cbiAgICAgICAgLm1hcCgoaSkgPT4gYDxkaXYgY2xhc3M9XCJ1cGctcGlwICR7aSA8IGx2bCA/ICdmaWxsZWQnIDogJyd9XCI+PC9kaXY+YClcbiAgICAgICAgLmpvaW4oJycpO1xuXG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidXBnLW5hbWVcIj4ke3NwZWMubmFtZX08L2Rpdj5cbiAgICAgICAgICA8ZGl2IGNsYXNzPVwidXBnLWRlc2NcIj4ke3NwZWMuZGVzY3JpcHRpb259PC9kaXY+XG4gICAgICAgICAgPGRpdiBzdHlsZT1cIm1hcmdpbi10b3A6NnB4O2ZvbnQtZmFtaWx5OnZhcigtLWZvbnQtbW9ubyk7Zm9udC1zaXplOjEycHg7Y29sb3I6I2ZmZjtcIj5cbiAgICAgICAgICAgIEN1cnJlbnQ6IDxzdHJvbmcgc3R5bGU9XCJjb2xvcjp2YXIoLS15ZWxsb3cpO1wiPiR7c3BlYy5sZXZlbExhYmVsc1tsdmxdfTwvc3Ryb25nPlxuICAgICAgICAgIDwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJ1cGctcGlwc1wiPiR7cGlwc0h0bWx9PC9kaXY+XG4gICAgICAgIDwvZGl2PlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwidXBnLWJ1eS1idG5cIiB0eXBlPVwiYnV0dG9uXCIgJHtjYW5BZmZvcmQgPyAnJyA6ICdkaXNhYmxlZCd9PlxuICAgICAgICAgICR7bWF4ZWQgPyAnTUFYRUQnIDogYFVQR1JBREUgXHUwMEI3ICR7Y29zdH0gXHUwMEEyYH1cbiAgICAgICAgPC9idXR0b24+XG4gICAgICBgO1xuXG4gICAgICBjb25zdCBidXlCdG4gPSBjYXJkLnF1ZXJ5U2VsZWN0b3IoJ2J1dHRvbicpITtcbiAgICAgIGJ1eUJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKCFjYW5BZmZvcmQpIHJldHVybjtcbiAgICAgICAgdGhpcy5jYi5vblNmeCgnc25hcCcpO1xuICAgICAgICB0aGlzLmNiLm9uQnV5VXBncmFkZShzcGVjLmtleSk7XG4gICAgICB9KTtcblxuICAgICAgdGhpcy51cGdyYWRlR3JpZC5hcHBlbmRDaGlsZChjYXJkKTtcbiAgICB9XG4gIH1cblxuICBwdWJsaWMgc2hvd1JlcG9ydCh2aWN0b3J5OiBib29sZWFuLCBzY29yZTogbnVtYmVyLCBwZXJmZWN0V2VsZHM6IG51bWJlciwgYmVzdFNjb3JlOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLndiV3JhcC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnNob3BNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlc3VsdEJhbm5lci5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnJlcG9ydE1vZGFsLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgdGhpcy5yZXBvcnRUYWcudGV4dENvbnRlbnQgPSB2aWN0b3J5ID8gJ0NPTlRSQUNUIENPTVBMRVRFJyA6ICdTVFJVQ1RVUkFMIFJFVklFVyc7XG4gICAgdGhpcy5yZXBvcnRUaXRsZS5pbm5lckhUTUwgPSB2aWN0b3J5XG4gICAgICA/ICdCUklER0UgPHNwYW4+Q0VSVElGSUVEPC9zcGFuPidcbiAgICAgIDogJ1NQQU4gPHNwYW4+Q09OREVNTkVEPC9zcGFuPic7XG4gICAgdGhpcy5yZXBvcnRTdWIudGV4dENvbnRlbnQgPSB2aWN0b3J5XG4gICAgICA/ICdBbGwgNSBlbmdpbmVlcmluZyBzaGlmdHMgcGFzc2VkIGxvYWQgdGVzdGluZyB3aXRoIHByZWNpc2lvbiBzdGVlbCBmYWJyaWNhdGlvbiEnXG4gICAgICA6ICdUb28gbWFueSBtaXNhbGlnbmVkIGpvaW50cyBkYW1hZ2VkIHRoZSBicmlkZ2UgdHJ1c3MuIFJlY2FsaWJyYXRlIGFuZCBydW4gYSBmcmVzaCBzaGlmdCEnO1xuXG4gICAgdGhpcy5yZXBTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzY29yZSk7XG4gICAgdGhpcy5yZXBQZXJmZWN0LnRleHRDb250ZW50ID0gU3RyaW5nKHBlcmZlY3RXZWxkcyk7XG4gICAgdGhpcy5yZXBCZXN0LnRleHRDb250ZW50ID0gU3RyaW5nKGJlc3RTY29yZSk7XG4gIH1cblxuICAvKiogSGVscGVyIGZvciBkZXRlcm1pbmlzdGljIHZlcmlmaWNhdGlvbiAqL1xuICBwdWJsaWMgZGVidWdBbGlnbkFuZFNvbHZlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJyZW50Sm9iIHx8IHRoaXMuaW5wdXRMb2NrZWQpIHJldHVybjtcbiAgICB0aGlzLnJvd0Eub2Zmc2V0ID0gMDtcbiAgICB0aGlzLnJvd0Iub2Zmc2V0ID0gMDtcbiAgICBpZiAodGhpcy5yb3dBLm5lZWRzQW5uZXgpIHRoaXMucm93QS5hbm5leGVkWmVybyA9IHRydWU7XG4gICAgaWYgKHRoaXMucm93Qi5uZWVkc0FubmV4KSB0aGlzLnJvd0IuYW5uZXhlZFplcm8gPSB0cnVlO1xuXG4gICAgY29uc3QgdGFyZ2V0ID0gY29tcHV0ZVRhcmdldEh1bmRyZWR0aHModGhpcy5jdXJyZW50Sm9iLCB0aGlzLmFwcGxpZWRUaGVybWFsRGVsdGEpO1xuICAgIGNvbnN0IGZvcm1hdHRlZCA9IGZvcm1hdEh1bmRyZWR0aHModGFyZ2V0LCB0cnVlKTtcbiAgICBjb25zdCBbd2hvbGUsIGZyYWNdID0gZm9ybWF0dGVkLnNwbGl0KCcuJyk7XG4gICAgY29uc3QgdGVucyA9IHdob2xlLmxlbmd0aCA+IDEgPyB3aG9sZVswXSA6ICcnO1xuICAgIGNvbnN0IG9uZXMgPSB3aG9sZS5sZW5ndGggPiAxID8gd2hvbGVbMV0gOiB3aG9sZVswXTtcbiAgICB0aGlzLmFuc3dlckRpZ2l0cyA9IFt0ZW5zLCBvbmVzLCBmcmFjWzBdLCBmcmFjWzFdXTtcbiAgICB0aGlzLnJlbmRlclJhaWxSb3dzKCk7XG4gICAgdGhpcy5yZW5kZXJBbnN3ZXJSb3coKTtcbiAgICB0aGlzLnVwZGF0ZUFjdGlvblN0YXRlKCk7XG4gICAgdGhpcy50cnlTdWJtaXQoKTtcbiAgfVxuXG4gIHByaXZhdGUgaGFzT25lRGVjaW1hbERpZ2l0KHN0cjogc3RyaW5nKTogYm9vbGVhbiB7XG4gICAgY29uc3QgcGFydHMgPSBzdHIuc3BsaXQoJy4nKTtcbiAgICByZXR1cm4gcGFydHMubGVuZ3RoID09PSAyICYmIHBhcnRzWzFdLmxlbmd0aCA9PT0gMTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVySm9iSGVhZGVyKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJyZW50Sm9iKSByZXR1cm47XG4gICAgY29uc3QgaXNBZGQgPSB0aGlzLmN1cnJlbnRKb2Iub3AgPT09ICcrJztcbiAgICB0aGlzLndiSm9iVHlwZS50ZXh0Q29udGVudCA9IGlzQWRkID8gJ0NPTUJJTkUgU1RSVVRTICgrKScgOiAnQ1VUIEZST00gU1RPQ0sgKFx1MjIxMiknO1xuICAgIGNvbnN0IG9wU3ltID0gaXNBZGQgPyAnKycgOiAnXHUyMjEyJztcbiAgICB0aGlzLndiSm9iRXhwci50ZXh0Q29udGVudCA9IGAke3RoaXMucm93QS5yYXdTdHJ9IG0gJHtvcFN5bX0gJHt0aGlzLnJvd0IucmF3U3RyfSBtYDtcbiAgfVxuXG4gIHByaXZhdGUgYnVpbGRDb2x1bW5zRm9yUm93KHJvdzogUm93VmlzdWFsTW9kZWwpOiB7XG4gICAgY2VsbHM6IFtzdHJpbmcsIHN0cmluZywgc3RyaW5nLCBzdHJpbmddO1xuICAgIGRvdEFsaWduZWQ6IGJvb2xlYW47XG4gICAgYW5uZXhJbmRleDogbnVtYmVyO1xuICB9IHtcbiAgICBjb25zdCBbd2hvbGUgPSAnMCcsIGZyYWMgPSAnJ10gPSByb3cucmF3U3RyLnNwbGl0KCcuJyk7XG4gICAgY29uc3QgdGVucyA9IHdob2xlLmxlbmd0aCA+PSAyID8gd2hvbGVbd2hvbGUubGVuZ3RoIC0gMl0gOiAnJztcbiAgICBjb25zdCBvbmVzID0gd2hvbGUubGVuZ3RoID49IDEgPyB3aG9sZVt3aG9sZS5sZW5ndGggLSAxXSA6ICcwJztcbiAgICBjb25zdCB0ZW50aHMgPSBmcmFjLmxlbmd0aCA+PSAxID8gZnJhY1swXSA6ICcwJztcbiAgICBjb25zdCBodW5kID0gZnJhYy5sZW5ndGggPj0gMiA/IGZyYWNbMV0gOiByb3cuYW5uZXhlZFplcm8gPyAnMCcgOiAnJztcblxuICAgIHJldHVybiB7XG4gICAgICBjZWxsczogW3RlbnMsIG9uZXMsIHRlbnRocywgaHVuZF0sXG4gICAgICBkb3RBbGlnbmVkOiByb3cub2Zmc2V0ID09PSAwLFxuICAgICAgYW5uZXhJbmRleDogcm93Lm9mZnNldCA9PT0gMCAmJiByb3cubmVlZHNBbm5leCAmJiAhcm93LmFubmV4ZWRaZXJvID8gMyA6IC0xLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclJhaWxSb3dzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJyZW50Sm9iKSByZXR1cm47XG4gICAgdGhpcy5yZW5kZXJTaW5nbGVSb3codGhpcy5yb3dBRWwsIHRoaXMucm93QSwgJycsICdBJyk7XG4gICAgdGhpcy5yZW5kZXJTaW5nbGVSb3codGhpcy5yb3dCRWwsIHRoaXMucm93QiwgdGhpcy5jdXJyZW50Sm9iLm9wID09PSAnKycgPyAnKycgOiAnXHUyMjEyJywgJ0InKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyU2luZ2xlUm93KGNvbnRhaW5lcjogSFRNTEVsZW1lbnQsIHJvdzogUm93VmlzdWFsTW9kZWwsIG9wQ2hhcjogc3RyaW5nLCB3aGljaDogJ0EnIHwgJ0InKTogdm9pZCB7XG4gICAgY29uc3QgeyBjZWxscywgZG90QWxpZ25lZCwgYW5uZXhJbmRleCB9ID0gdGhpcy5idWlsZENvbHVtbnNGb3JSb3cocm93KTtcbiAgICBjb25zdCBzdGF0ZUNscyA9IGRvdEFsaWduZWQgPyAnYWxpZ25lZCcgOiAnbWlzYWxpZ25lZCc7XG4gICAgY29uc3Qgc2hpZnRQeCA9IHJvdy5vZmZzZXQgKiAxODtcbiAgICBjb25zdCBzaGlmdFN0eWxlID0gc2hpZnRQeCAhPT0gMCA/IGBzdHlsZT1cInRyYW5zZm9ybTogdHJhbnNsYXRlWCgke3NoaWZ0UHh9cHgpO1wiYCA6ICcnO1xuXG4gICAgY29uc3QgbWFrZURpZ2l0Q2VsbCA9IChpZHg6IG51bWJlcik6IHN0cmluZyA9PiB7XG4gICAgICBpZiAoaWR4ID09PSBhbm5leEluZGV4KSB7XG4gICAgICAgIHJldHVybiBgPGRpdiBjbGFzcz1cImRpZ2l0LXNsb3RcIj48YnV0dG9uIGNsYXNzPVwiYW5uZXgtYnRuXCIgZGF0YS1hbm5leD1cIiR7d2hpY2h9XCIgdHlwZT1cImJ1dHRvblwiPiswPC9idXR0b24+PC9kaXY+YDtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGNoID0gY2VsbHNbaWR4XTtcbiAgICAgIGlmICghY2gpIHtcbiAgICAgICAgcmV0dXJuIGA8ZGl2IGNsYXNzPVwiZGlnaXQtc2xvdCBlbXB0eS1zbG90XCIgJHtzaGlmdFN0eWxlfT5cdTAwQjc8L2Rpdj5gO1xuICAgICAgfVxuICAgICAgY29uc3QgaXNBbm5leGVkID0gZG90QWxpZ25lZCAmJiBpZHggPT09IDMgJiYgcm93LmFubmV4ZWRaZXJvO1xuICAgICAgcmV0dXJuIGA8ZGl2IGNsYXNzPVwiZGlnaXQtc2xvdCAke3N0YXRlQ2xzfSAke2lzQW5uZXhlZCA/ICdhbm5leGVkLXplcm8nIDogJyd9XCIgJHtzaGlmdFN0eWxlfT4ke2NofTwvZGl2PmA7XG4gICAgfTtcblxuICAgIGxldCBjb250cm9sc0h0bWwgPSAnJztcbiAgICBpZiAoZG90QWxpZ25lZCkge1xuICAgICAgY29udHJvbHNIdG1sID0gYDxkaXYgY2xhc3M9XCJsb2NrZWQtYmFkZ2VcIj5MT0NLRUQ8L2Rpdj5gO1xuICAgIH0gZWxzZSBpZiAodGhpcy5jbGFtcHNMZXZlbCA+PSAxKSB7XG4gICAgICBjb250cm9sc0h0bWwgPSBgPGJ1dHRvbiBjbGFzcz1cIm51ZGdlLWJ0biBzbmFwLXJlYWR5XCIgZGF0YS1zbmFwPVwiJHt3aGljaH1cIiB0eXBlPVwiYnV0dG9uXCI+U05BUDwvYnV0dG9uPmA7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnRyb2xzSHRtbCA9IGBcbiAgICAgICAgPGJ1dHRvbiBjbGFzcz1cIm51ZGdlLWJ0blwiIGRhdGEtbnVkZ2U9XCIke3doaWNofTotMVwiIHR5cGU9XCJidXR0b25cIiBhcmlhLWxhYmVsPVwiU2xpZGUgTGVmdFwiPlx1MjVDMDwvYnV0dG9uPlxuICAgICAgICA8YnV0dG9uIGNsYXNzPVwibnVkZ2UtYnRuXCIgZGF0YS1udWRnZT1cIiR7d2hpY2h9OjFcIiB0eXBlPVwiYnV0dG9uXCIgYXJpYS1sYWJlbD1cIlNsaWRlIFJpZ2h0XCI+XHUyNUI2PC9idXR0b24+XG4gICAgICBgO1xuICAgIH1cblxuICAgIGNvbnRhaW5lci5pbm5lckhUTUwgPSBgXG4gICAgICA8ZGl2IGNsYXNzPVwib3AtY2VsbFwiPiR7b3BDaGFyfTwvZGl2PlxuICAgICAgJHttYWtlRGlnaXRDZWxsKDApfVxuICAgICAgJHttYWtlRGlnaXRDZWxsKDEpfVxuICAgICAgPGRpdiBjbGFzcz1cImRpZ2l0LXNsb3QgZG90LXJhaWwgJHtkb3RBbGlnbmVkID8gJycgOiAnb2ZmLXJhaWwnfVwiICR7c2hpZnRTdHlsZX0+LjwvZGl2PlxuICAgICAgJHttYWtlRGlnaXRDZWxsKDIpfVxuICAgICAgJHttYWtlRGlnaXRDZWxsKDMpfVxuICAgICAgPGRpdiBjbGFzcz1cInJvdy1jb250cm9sc1wiPiR7Y29udHJvbHNIdG1sfTwvZGl2PlxuICAgIGA7XG5cbiAgICAvLyBXaXJlIHJvdyBidXR0b25zXG4gICAgY29udGFpbmVyLnF1ZXJ5U2VsZWN0b3JBbGwoJ1tkYXRhLW51ZGdlXScpLmZvckVhY2goKGVsKSA9PiB7XG4gICAgICBlbC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuaW5wdXRMb2NrZWQpIHJldHVybjtcbiAgICAgICAgY29uc3QgW3IsIGRpclN0cl0gPSAoZWwgYXMgSFRNTEVsZW1lbnQpLmRhdGFzZXQubnVkZ2UhLnNwbGl0KCc6Jyk7XG4gICAgICAgIGNvbnN0IHRhcmdldCA9IHIgPT09ICdBJyA/IHRoaXMucm93QSA6IHRoaXMucm93QjtcbiAgICAgICAgdGFyZ2V0Lm9mZnNldCA9IE1hdGgubWF4KC0xLCBNYXRoLm1pbigxLCB0YXJnZXQub2Zmc2V0ICsgcGFyc2VJbnQoZGlyU3RyLCAxMCkpKTtcbiAgICAgICAgdGhpcy5jYi5vblNmeCh0YXJnZXQub2Zmc2V0ID09PSAwID8gJ3NuYXAnIDogJ2NsaWNrJyk7XG4gICAgICAgIHRoaXMucmVuZGVyUmFpbFJvd3MoKTtcbiAgICAgICAgdGhpcy51cGRhdGVBY3Rpb25TdGF0ZSgpO1xuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICBjb250YWluZXIucXVlcnlTZWxlY3RvckFsbCgnW2RhdGEtc25hcF0nKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmlucHV0TG9ja2VkKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHIgPSAoZWwgYXMgSFRNTEVsZW1lbnQpLmRhdGFzZXQuc25hcCE7XG4gICAgICAgIGNvbnN0IHRhcmdldCA9IHIgPT09ICdBJyA/IHRoaXMucm93QSA6IHRoaXMucm93QjtcbiAgICAgICAgdGFyZ2V0Lm9mZnNldCA9IDA7XG4gICAgICAgIHRoaXMuY2Iub25TZngoJ3NuYXAnKTtcbiAgICAgICAgdGhpcy5yZW5kZXJSYWlsUm93cygpO1xuICAgICAgICB0aGlzLnVwZGF0ZUFjdGlvblN0YXRlKCk7XG4gICAgICB9KTtcbiAgICB9KTtcblxuICAgIGNvbnRhaW5lci5xdWVyeVNlbGVjdG9yQWxsKCdbZGF0YS1hbm5leF0nKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmlucHV0TG9ja2VkKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHIgPSAoZWwgYXMgSFRNTEVsZW1lbnQpLmRhdGFzZXQuYW5uZXghO1xuICAgICAgICBjb25zdCB0YXJnZXQgPSByID09PSAnQScgPyB0aGlzLnJvd0EgOiB0aGlzLnJvd0I7XG4gICAgICAgIHRhcmdldC5hbm5leGVkWmVybyA9IHRydWU7XG4gICAgICAgIHRoaXMuY2Iub25TZngoJ2FubmV4Jyk7XG4gICAgICAgIHRoaXMucmVuZGVyUmFpbFJvd3MoKTtcbiAgICAgICAgdGhpcy51cGRhdGVBY3Rpb25TdGF0ZSgpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckFuc3dlclJvdygpOiB2b2lkIHtcbiAgICBjb25zdCBzbG90SHRtbCA9IChpZHg6IG51bWJlcik6IHN0cmluZyA9PiB7XG4gICAgICBjb25zdCBhY3RpdmUgPSB0aGlzLmFjdGl2ZVNsb3QgPT09IGlkeCA/ICdhY3RpdmUnIDogJyc7XG4gICAgICBjb25zdCBqaXQgPSB0aGlzLmppdHRlcmluZyAmJiB0aGlzLmFuc3dlckRpZ2l0c1tpZHhdICE9PSAnJyA/ICdqaXR0ZXInIDogJyc7XG4gICAgICBsZXQgZGlzcGxheSA9IHRoaXMuYW5zd2VyRGlnaXRzW2lkeF07XG4gICAgICBpZiAodGhpcy5qaXR0ZXJpbmcgJiYgZGlzcGxheSAhPT0gJycpIHtcbiAgICAgICAgZGlzcGxheSA9IFN0cmluZygocGFyc2VJbnQoZGlzcGxheSwgMTApICsgTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogNSkgKyAxKSAlIDEwKTtcbiAgICAgIH1cbiAgICAgIHJldHVybiBgPGJ1dHRvbiBjbGFzcz1cImFuc3dlci1zbG90ICR7YWN0aXZlfSAke2ppdH1cIiBkYXRhLXNsb3Q9XCIke2lkeH1cIiB0eXBlPVwiYnV0dG9uXCI+JHtkaXNwbGF5fTwvYnV0dG9uPmA7XG4gICAgfTtcblxuICAgIHRoaXMucm93QW5zRWwuaW5uZXJIVE1MID0gYFxuICAgICAgPGRpdiBjbGFzcz1cIm9wLWNlbGxcIj49PC9kaXY+XG4gICAgICAke3Nsb3RIdG1sKDApfVxuICAgICAgJHtzbG90SHRtbCgxKX1cbiAgICAgIDxkaXYgY2xhc3M9XCJkaWdpdC1zbG90IGRvdC1yYWlsXCI+LjwvZGl2PlxuICAgICAgJHtzbG90SHRtbCgyKX1cbiAgICAgICR7c2xvdEh0bWwoMyl9XG4gICAgICA8ZGl2IHN0eWxlPVwidGV4dC1hbGlnbjpjZW50ZXI7Zm9udC1mYW1pbHk6dmFyKC0tZm9udC1tb25vKTtmb250LXNpemU6MTNweDtjb2xvcjp2YXIoLS1zdGVlbC1saWdodCk7XCI+bWV0ZXJzPC9kaXY+XG4gICAgYDtcblxuICAgIHRoaXMucm93QW5zRWwucXVlcnlTZWxlY3RvckFsbCgnW2RhdGEtc2xvdF0nKS5mb3JFYWNoKChlbCkgPT4ge1xuICAgICAgZWwuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLmlucHV0TG9ja2VkKSByZXR1cm47XG4gICAgICAgIHRoaXMuYWN0aXZlU2xvdCA9IHBhcnNlSW50KChlbCBhcyBIVE1MRWxlbWVudCkuZGF0YXNldC5zbG90ISwgMTApO1xuICAgICAgICB0aGlzLmNiLm9uU2Z4KCdjbGljaycpO1xuICAgICAgICB0aGlzLnJlbmRlckFuc3dlclJvdygpO1xuICAgICAgfSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZURpZ2l0SW5wdXQoa2V5OiBzdHJpbmcpOiB2b2lkIHtcbiAgICBpZiAoa2V5ID09PSAnQ0xFQVInKSB7XG4gICAgICB0aGlzLmFuc3dlckRpZ2l0cyA9IFsnJywgJycsICcnLCAnJ107XG4gICAgICB0aGlzLmFjdGl2ZVNsb3QgPSAwO1xuICAgICAgdGhpcy5jYi5vblNmeCgnY2xpY2snKTtcbiAgICB9IGVsc2UgaWYgKGtleSA9PT0gJ0JBQ0snKSB7XG4gICAgICBpZiAodGhpcy5hbnN3ZXJEaWdpdHNbdGhpcy5hY3RpdmVTbG90XSAhPT0gJycpIHtcbiAgICAgICAgdGhpcy5hbnN3ZXJEaWdpdHNbdGhpcy5hY3RpdmVTbG90XSA9ICcnO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLmFjdGl2ZVNsb3QgPiAwKSB7XG4gICAgICAgIHRoaXMuYWN0aXZlU2xvdC0tO1xuICAgICAgICB0aGlzLmFuc3dlckRpZ2l0c1t0aGlzLmFjdGl2ZVNsb3RdID0gJyc7XG4gICAgICB9XG4gICAgICB0aGlzLmNiLm9uU2Z4KCdjbGljaycpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmFuc3dlckRpZ2l0c1t0aGlzLmFjdGl2ZVNsb3RdID0ga2V5O1xuICAgICAgaWYgKHRoaXMuYWN0aXZlU2xvdCA8IDMpIHRoaXMuYWN0aXZlU2xvdCsrO1xuICAgICAgdGhpcy5jYi5vblNmeCgnY2xpY2snKTtcbiAgICB9XG4gICAgdGhpcy5yZW5kZXJBbnN3ZXJSb3coKTtcbiAgICB0aGlzLnVwZGF0ZUFjdGlvblN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGNhblN1Ym1pdCgpOiBib29sZWFuIHtcbiAgICBpZiAoIXRoaXMuY3VycmVudEpvYikgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IGFsaWduZWQgPSB0aGlzLnJvd0Eub2Zmc2V0ID09PSAwICYmIHRoaXMucm93Qi5vZmZzZXQgPT09IDA7XG4gICAgY29uc3QgaGFzQW5zd2VyID0gdGhpcy5hbnN3ZXJEaWdpdHNbMV0gIT09ICcnICYmIHRoaXMuYW5zd2VyRGlnaXRzWzJdICE9PSAnJyAmJiB0aGlzLmFuc3dlckRpZ2l0c1szXSAhPT0gJyc7XG4gICAgcmV0dXJuIGFsaWduZWQgJiYgaGFzQW5zd2VyO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVBY3Rpb25TdGF0ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBhbGlnbmVkID0gdGhpcy5yb3dBLm9mZnNldCA9PT0gMCAmJiB0aGlzLnJvd0Iub2Zmc2V0ID09PSAwO1xuICAgIGNvbnN0IG5lZWRzQW5uZXggPVxuICAgICAgKHRoaXMucm93QS5vZmZzZXQgPT09IDAgJiYgdGhpcy5yb3dBLm5lZWRzQW5uZXggJiYgIXRoaXMucm93QS5hbm5leGVkWmVybykgfHxcbiAgICAgICh0aGlzLnJvd0Iub2Zmc2V0ID09PSAwICYmIHRoaXMucm93Qi5uZWVkc0FubmV4ICYmICF0aGlzLnJvd0IuYW5uZXhlZFplcm8pO1xuXG4gICAgaWYgKCFhbGlnbmVkKSB7XG4gICAgICB0aGlzLndiSGludC5pbm5lckhUTUwgPSAnU3RlcCAxOiBTbGlkZSA8c3Ryb25nPlx1MjVDMCAvIFx1MjVCNjwvc3Ryb25nPiB0byBzbmFwIGRlY2ltYWwgcG9pbnRzIG9udG8gdGhlIHllbGxvdyByYWlsLic7XG4gICAgfSBlbHNlIGlmIChuZWVkc0FubmV4KSB7XG4gICAgICB0aGlzLndiSGludC5pbm5lckhUTUwgPSAnU3RlcCAyOiBUYXAgPHN0cm9uZz4rMDwvc3Ryb25nPiB0byBhbm5leCB0aGUgdHJhaWxpbmcgemVybywgdGhlbiBlbnRlciB5b3VyIGN1dC4nO1xuICAgIH0gZWxzZSBpZiAoIXRoaXMuY2FuU3VibWl0KCkpIHtcbiAgICAgIHRoaXMud2JIaW50LmlubmVySFRNTCA9ICdTdGVwIDM6IEVudGVyIG9uZXMsIHRlbnRocyAmIGh1bmRyZWR0aHMsIHRoZW4gcHJlc3MgPHN0cm9uZz5DVVQgJmFtcDsgV0VMRDwvc3Ryb25nPi4nO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLndiSGludC5pbm5lckhUTUwgPSAnUmFpbCBsb2NrZWQgJmFtcDsgbGVuZ3RoIGNvbXB1dGVkLiBSZWFkeSB0byA8c3Ryb25nPkNVVCAmYW1wOyBXRUxEPC9zdHJvbmc+ISc7XG4gICAgfVxuXG4gICAgdGhpcy5idG5DdXRXZWxkLmRpc2FibGVkID0gdGhpcy5pbnB1dExvY2tlZCB8fCAhdGhpcy5jYW5TdWJtaXQoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJ5U3VibWl0KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJyZW50Sm9iIHx8IHRoaXMuaW5wdXRMb2NrZWQgfHwgIXRoaXMuY2FuU3VibWl0KCkpIHJldHVybjtcbiAgICBjb25zdCB0ZW5zID0gdGhpcy5hbnN3ZXJEaWdpdHNbMF0gPT09ICcnID8gMCA6IHBhcnNlSW50KHRoaXMuYW5zd2VyRGlnaXRzWzBdLCAxMCk7XG4gICAgY29uc3Qgb25lcyA9IHBhcnNlSW50KHRoaXMuYW5zd2VyRGlnaXRzWzFdIHx8ICcwJywgMTApO1xuICAgIGNvbnN0IHRlbnRocyA9IHBhcnNlSW50KHRoaXMuYW5zd2VyRGlnaXRzWzJdIHx8ICcwJywgMTApO1xuICAgIGNvbnN0IGh1bmQgPSBwYXJzZUludCh0aGlzLmFuc3dlckRpZ2l0c1szXSB8fCAnMCcsIDEwKTtcbiAgICBjb25zdCBwbGF5ZXJIdW5kcmVkdGhzID0gdGVucyAqIDEwMDAgKyBvbmVzICogMTAwICsgdGVudGhzICogMTAgKyBodW5kO1xuICAgIGNvbnN0IHRhcmdldEh1bmRyZWR0aHMgPSBjb21wdXRlVGFyZ2V0SHVuZHJlZHRocyh0aGlzLmN1cnJlbnRKb2IsIHRoaXMuYXBwbGllZFRoZXJtYWxEZWx0YSk7XG5cbiAgICB0aGlzLmNiLm9uU3VibWl0QW5zd2VyKHBsYXllckh1bmRyZWR0aHMsIHRhcmdldEh1bmRyZWR0aHMpO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFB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QUEsSUFFUSxtQkFBc0M7QUFDNUMsYUFBTztBQUFBLFFBQ0wsUUFBUSxLQUFLO0FBQUEsUUFDYixPQUFPLEtBQUssS0FBSztBQUFBLFFBQ2pCLE9BQU8sS0FBSztBQUFBLFFBQ1osU0FBUyxLQUFLLEtBQUs7QUFBQSxRQUNuQixPQUFPLEtBQUssS0FBSyxhQUFhO0FBQUEsUUFDOUIsTUFBTSxLQUFLLFlBQVk7QUFBQSxRQUN2QixjQUFjLEtBQUssS0FBSztBQUFBLFFBQ3hCLFVBQVUsRUFBRSxHQUFHLEtBQUssS0FBSyxTQUFTO0FBQUEsUUFDbEMsY0FBYyxLQUFLO0FBQUEsUUFDbkIsUUFBUSxLQUFLLFFBQVEsS0FBSyxNQUFNLGtCQUFrQixJQUFJLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLE1BQ3JFO0FBQUEsSUFDRjtBQUFBLElBRVEsdUJBQTZCO0FBQ25DLFlBQU0sT0FBTztBQUNiLGFBQU8sT0FBTztBQUFBLFFBQ1osSUFBSSxRQUFRO0FBQ1YsaUJBQU8sS0FBSyxpQkFBaUI7QUFBQSxRQUMvQjtBQUFBLFFBQ0EsSUFBSSxTQUFpQjtBQUNuQixnQkFBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxnQkFBTSxLQUFLLFVBQVU7QUFDckIsbUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGlCQUFLLE9BQU8sZUFBZSxFQUFFO0FBQUEsVUFDL0I7QUFBQSxRQUNGO0FBQUEsUUFDQSxRQUFRO0FBQ04sZUFBSyxTQUFTO0FBQ2QsZUFBSyxXQUFXLE1BQU0sTUFBTSxhQUFhO0FBQUEsUUFDM0M7QUFBQSxRQUNBLFNBQVM7QUFDUCxlQUFLLFNBQVM7QUFDZCxlQUFLLFdBQVcsTUFBTSxPQUFPLGFBQWE7QUFBQSxRQUM1QztBQUFBLFFBQ0EscUJBQXFCO0FBQ25CLGVBQUssR0FBRyxtQkFBbUI7QUFBQSxRQUM3QjtBQUFBLE1BQ0Y7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLGlCQUFlLE9BQXNCO0FBQ25DLFFBQUksU0FBUyxPQUFPLE9BQU87QUFDekIsVUFBSTtBQUNGLGNBQU0sU0FBUyxNQUFNO0FBQUEsTUFDdkIsUUFBUTtBQUFBLE1BRVI7QUFBQSxJQUNGO0FBQ0EsUUFBSSxvQkFBb0I7QUFBQSxFQUMxQjtBQUVBLE9BQUssS0FBSzsiLAogICJuYW1lcyI6IFsiaW1wb3J0X3BoYXNlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
