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

  // ../tmp/pf-build-phaser-shim-F8JIXC/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-F8JIXC/phaser-global-shim.cjs"(exports, module) {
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

  // src/sfx.ts
  var VaultAudioController = class {
    manager;
    bgmLoaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.32,
        sfxVolume: 0.72,
        muteStorageKey: "neon_laser_vault_muted"
      });
    }
    async preloadBgm() {
      if (this.bgmLoaded) return;
      try {
        const res = await this.manager.load({
          bgm: "assets/audio/bgm_vault.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (this.bgmStarted) return;
      if (this.bgmLoaded) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      } else {
        void this.preloadBgm().then(() => {
          if (this.bgmLoaded && !this.bgmStarted) {
            this.bgmStarted = true;
            this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
          }
        });
      }
    }
    toggleMute() {
      const muted = this.manager.toggleMute();
      return muted;
    }
    isMuted() {
      return this.manager.isMuted();
    }
    getCtx() {
      if (this.manager.isMuted()) return null;
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || ctx.state !== "running") return null;
      return { ctx, out };
    }
    playStep() {
      const a = this.getCtx();
      if (!a) return;
      const now = a.ctx.currentTime;
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(220, now);
      osc.frequency.exponentialRampToValueAtTime(110, now + 0.065);
      gain.gain.setValueAtTime(0.18, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.07);
      osc.connect(gain).connect(a.out);
      osc.start(now);
      osc.stop(now + 0.075);
    }
    playValidMultiple(isCommon) {
      const a = this.getCtx();
      if (!a) return;
      const now = a.ctx.currentTime;
      const notes = isCommon ? [523.25, 659.25, 783.99, 1046.5] : [440, 659.25];
      notes.forEach((freq, idx) => {
        const osc = a.ctx.createOscillator();
        const gain = a.ctx.createGain();
        osc.type = isCommon ? "sine" : "triangle";
        const t = now + idx * 0.035;
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(isCommon ? 0.16 : 0.12, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.22);
        osc.connect(gain).connect(a.out);
        osc.start(t);
        osc.stop(t + 0.24);
      });
    }
    playEmitterToggle(active, freq) {
      const a = this.getCtx();
      if (!a) return;
      const now = a.ctx.currentTime;
      const base = 240 + freq * 36;
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(active ? base * 0.75 : base * 1.15, now);
      osc.frequency.exponentialRampToValueAtTime(active ? base * 1.35 : base * 0.65, now + 0.11);
      const filter = a.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(1400, now);
      gain.gain.setValueAtTime(0.14, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.12);
      osc.connect(filter).connect(gain).connect(a.out);
      osc.start(now);
      osc.stop(now + 0.13);
    }
    playAlarm() {
      const a = this.getCtx();
      if (!a) return;
      const now = a.ctx.currentTime;
      for (let i = 0; i < 2; i++) {
        const t = now + i * 0.16;
        const osc = a.ctx.createOscillator();
        const gain = a.ctx.createGain();
        osc.type = "sawtooth";
        osc.frequency.setValueAtTime(640, t);
        osc.frequency.linearRampToValueAtTime(340, t + 0.14);
        gain.gain.setValueAtTime(0.24, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.15);
        osc.connect(gain).connect(a.out);
        osc.start(t);
        osc.stop(t + 0.155);
      }
    }
    playDroneBuzz() {
      const a = this.getCtx();
      if (!a) return;
      const now = a.ctx.currentTime;
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(145, now);
      osc.frequency.linearRampToValueAtTime(175, now + 0.12);
      gain.gain.setValueAtTime(0.09, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.14);
      osc.connect(gain).connect(a.out);
      osc.start(now);
      osc.stop(now + 0.15);
    }
    playGadget(kind) {
      const a = this.getCtx();
      if (!a) return;
      const now = a.ctx.currentTime;
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      if (kind === "jammer") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(920, now);
        osc.frequency.exponentialRampToValueAtTime(140, now + 0.34);
        gain.gain.setValueAtTime(0.25, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.36);
      } else if (kind === "prism") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(360, now);
        osc.frequency.exponentialRampToValueAtTime(1180, now + 0.22);
        gain.gain.setValueAtTime(0.22, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.25);
      } else {
        osc.type = "sine";
        osc.frequency.setValueAtTime(660, now);
        osc.frequency.exponentialRampToValueAtTime(1320, now + 0.16);
        osc.frequency.exponentialRampToValueAtTime(880, now + 0.3);
        gain.gain.setValueAtTime(0.2, now);
        gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.32);
      }
      osc.connect(gain).connect(a.out);
      osc.start(now);
      osc.stop(now + 0.38);
    }
    playJewelCollect() {
      const a = this.getCtx();
      if (!a) return;
      const now = a.ctx.currentTime;
      const notes = [587.33, 739.99, 880, 1174.66];
      notes.forEach((f, i) => {
        const t = now + i * 0.055;
        const osc = a.ctx.createOscillator();
        const gain = a.ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.22, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.32);
        osc.connect(gain).connect(a.out);
        osc.start(t);
        osc.stop(t + 0.34);
      });
    }
    playVaultClear() {
      const a = this.getCtx();
      if (!a) return;
      const now = a.ctx.currentTime;
      const notes = [523.25, 659.25, 783.99, 1046.5, 1318.5];
      notes.forEach((f, i) => {
        const t = now + i * 0.075;
        const osc = a.ctx.createOscillator();
        const gain = a.ctx.createGain();
        osc.type = "triangle";
        osc.frequency.setValueAtTime(f, t);
        gain.gain.setValueAtTime(0.22, t);
        gain.gain.exponentialRampToValueAtTime(1e-3, t + 0.45);
        osc.connect(gain).connect(a.out);
        osc.start(t);
        osc.stop(t + 0.48);
      });
    }
    playFloorShift() {
      const a = this.getCtx();
      if (!a) return;
      const now = a.ctx.currentTime;
      const osc = a.ctx.createOscillator();
      const gain = a.ctx.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(180, now);
      osc.frequency.exponentialRampToValueAtTime(420, now + 0.18);
      osc.frequency.exponentialRampToValueAtTime(140, now + 0.4);
      const filter = a.ctx.createBiquadFilter();
      filter.type = "lowpass";
      filter.frequency.setValueAtTime(900, now);
      gain.gain.setValueAtTime(0.2, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.42);
      osc.connect(filter).connect(gain).connect(a.out);
      osc.start(now);
      osc.stop(now + 0.44);
    }
  };
  var vaultAudio = new VaultAudioController();

  // src/scenes/BootScene.ts
  var BootScene = class extends import_phaser.default.Scene {
    constructor() {
      super({ key: "BootScene" });
    }
    preload() {
      this.load.image("vault_bg", "assets/backgrounds/vault_bg.png");
      this.load.image("tester", "assets/sprites/tester.png");
      this.load.image("drone", "assets/sprites/drone.png");
      this.load.image("jewel", "assets/sprites/jewel.png");
      this.load.image("exit_portal", "assets/sprites/exit_portal.png");
      this.load.image("prism_bridge", "assets/sprites/prism_bridge.png");
    }
    create() {
      void vaultAudio.preloadBgm();
      const startVault = () => {
        this.scene.start("VaultScene");
      };
      if (document.fonts && document.fonts.ready) {
        Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 400))
        ]).then(startVault);
      } else {
        startVault();
      }
    }
  };

  // src/scenes/VaultScene.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/levels.ts
  var VAULT_LEVELS = [
    {
      id: 1,
      name: "Outer Perimeter",
      subtitle: "Multiples of 2, 3, 5 & 10",
      availableEmitters: [2, 3, 5, 10],
      initialEmitters: [2, 5],
      startNumber: 1,
      exitNumber: 50,
      jewelNumbers: [10, 30],
      gapNumbers: [],
      initialDrones: 0,
      droneSpeed: 1.1,
      gadgets: { jammer: 2, prism: 1, scanner: 3 }
    },
    {
      id: 2,
      name: "Laser Corridor",
      subtitle: "Introduce \xD74 & \xD76 + Prism Bridges",
      availableEmitters: [2, 3, 4, 5, 6],
      initialEmitters: [2, 3],
      startNumber: 1,
      exitNumber: 60,
      jewelNumbers: [12, 24, 30],
      gapNumbers: [14, 26, 40],
      initialDrones: 0,
      droneSpeed: 1.25,
      gadgets: { jammer: 2, prism: 4, scanner: 3 }
    },
    {
      id: 3,
      name: "Quad Matrix",
      subtitle: "Multiples of 4, 6 & 9 + Patrol Drone",
      availableEmitters: [2, 3, 4, 6, 9],
      initialEmitters: [2, 9],
      startNumber: 1,
      exitNumber: 90,
      jewelNumbers: [18, 36, 72],
      gapNumbers: [22, 42, 54, 68],
      initialDrones: 1,
      droneSpeed: 1.3,
      gadgets: { jammer: 3, prism: 4, scanner: 3 }
    },
    {
      id: 4,
      name: "Prism Core",
      subtitle: "High Common Multiples & Gap Vault",
      availableEmitters: [2, 3, 4, 5, 6, 9, 10],
      initialEmitters: [3, 5],
      startNumber: 1,
      exitNumber: 100,
      jewelNumbers: [15, 36, 45, 90],
      gapNumbers: [16, 25, 34, 56, 75, 84],
      initialDrones: 1,
      droneSpeed: 1.45,
      gadgets: { jammer: 3, prism: 5, scanner: 3 }
    },
    {
      id: 5,
      name: "Sovereign Vault",
      subtitle: "Full Frequency Array \u2022 Master Heist",
      availableEmitters: [2, 3, 4, 5, 6, 9, 10],
      initialEmitters: [2, 6],
      startNumber: 1,
      exitNumber: 100,
      jewelNumbers: [12, 30, 45, 60, 90],
      gapNumbers: [18, 28, 38, 48, 64, 74, 86],
      initialDrones: 2,
      droneSpeed: 1.55,
      gadgets: { jammer: 3, prism: 5, scanner: 4 }
    }
  ];

  // src/types.ts
  var EMITTER_META = {
    2: {
      freq: 2,
      label: "\xD72",
      colorHex: "#38e8ff",
      colorNum: 3729663,
      ruleHint: "Even numbers (ends in 0, 2, 4, 6, 8)"
    },
    3: {
      freq: 3,
      label: "\xD73",
      colorHex: "#ff3cac",
      colorNum: 16727212,
      ruleHint: "Digit sum is divisible by 3"
    },
    4: {
      freq: 4,
      label: "\xD74",
      colorHex: "#a78bfa",
      colorNum: 10980346,
      ruleHint: "Divisible by 4 (half is even)"
    },
    5: {
      freq: 5,
      label: "\xD75",
      colorHex: "#ffd166",
      colorNum: 16765286,
      ruleHint: "Ends in 0 or 5"
    },
    6: {
      freq: 6,
      label: "\xD76",
      colorHex: "#38f29c",
      colorNum: 3732124,
      ruleHint: "Divisible by BOTH 2 and 3"
    },
    9: {
      freq: 9,
      label: "\xD79",
      colorHex: "#ff8a3d",
      colorNum: 16747069,
      ruleHint: "Digit sum is divisible by 9"
    },
    10: {
      freq: 10,
      label: "\xD710",
      colorHex: "#5eead4",
      colorNum: 6220500,
      ruleHint: "Ends in 0"
    }
  };

  // src/hud.ts
  var HudController = class {
    callbacks;
    hudRoot = document.getElementById("hud-root");
    titleOverlay = document.getElementById("title-overlay");
    resultOverlay = document.getElementById("result-overlay");
    elLevel = document.getElementById("hud-level");
    elJewels = document.getElementById("hud-jewels");
    elShiftPill = document.getElementById("hud-shift-pill");
    elShift = document.getElementById("hud-shift");
    elHearts = document.getElementById("hud-hearts");
    elScore = document.getElementById("hud-score");
    elEmitters = document.getElementById("hud-emitters");
    elRuleReadout = document.getElementById("hud-rule-readout");
    elObjective = document.getElementById("hud-objective");
    btnMute = document.getElementById("btn-mute");
    btnRestart = document.getElementById("btn-restart");
    btnStart = document.getElementById("btn-start");
    btnResultPrimary = document.getElementById("btn-result-primary");
    btnJammer = document.getElementById("btn-jammer");
    btnPrism = document.getElementById("btn-prism");
    btnScanner = document.getElementById("btn-scanner");
    chargeJammer = document.getElementById("charge-jammer");
    chargePrism = document.getElementById("charge-prism");
    chargeScanner = document.getElementById("charge-scanner");
    resultKicker = document.getElementById("result-kicker");
    resultTitle = document.getElementById("result-title");
    resultDesc = document.getElementById("result-desc");
    resScore = document.getElementById("res-score");
    resBest = document.getElementById("res-best");
    resAccuracy = document.getElementById("res-accuracy");
    currentScreen = "title";
    builtEmitterKey = "";
    emitterButtons = /* @__PURE__ */ new Map();
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.bindEvents();
      this.applyPointerCopy();
    }
    applyPointerCopy() {
      const isTouch = window.matchMedia?.("(pointer: coarse)").matches;
      const copyEl = document.getElementById("title-controls-copy");
      if (copyEl && isTouch) {
        copyEl.textContent = "Tap adjacent tiles to move \u2022 Tap Emitters & Gadgets on the right rail";
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        this.callbacks.onStart();
      });
      this.btnRestart.addEventListener("click", () => {
        this.callbacks.onRestart();
      });
      this.btnMute.addEventListener("click", () => {
        const muted = this.callbacks.onToggleMute();
        this.btnMute.textContent = muted ? "SFX OFF" : "SFX ON";
      });
      this.btnJammer.addEventListener("click", () => this.callbacks.onUseGadget("jammer"));
      this.btnPrism.addEventListener("click", () => this.callbacks.onUseGadget("prism"));
      this.btnScanner.addEventListener("click", () => this.callbacks.onUseGadget("scanner"));
      this.btnResultPrimary.addEventListener("click", () => {
        if (this.currentScreen === "levelclear") {
          this.callbacks.onNextLevel();
        } else {
          this.callbacks.onStart();
        }
      });
    }
    sync(state) {
      this.currentScreen = state.screen;
      this.titleOverlay.classList.toggle("hidden", state.screen !== "title");
      this.hudRoot.classList.toggle("hidden", state.screen === "title");
      const showResult = state.screen === "levelclear" || state.screen === "gameover" || state.screen === "victory";
      this.resultOverlay.classList.toggle("hidden", !showResult);
      const lvlStr = String(state.levelIndex + 1).padStart(2, "0");
      const totStr = String(state.totalLevels).padStart(2, "0");
      this.elLevel.textContent = `${lvlStr}/${totStr}`;
      this.elJewels.textContent = `${state.jewelsCollected}/${state.jewelsTotal}`;
      this.elScore.textContent = String(state.score).padStart(4, "0");
      this.btnMute.textContent = state.muted ? "SFX OFF" : "SFX ON";
      const secs = Math.max(0, Math.ceil(state.shiftTimer));
      this.elShift.textContent = `${secs}s`;
      const urgent = secs <= 10 && state.screen === "playing";
      this.elShiftPill.classList.toggle("urgent", urgent);
      this.elShift.classList.toggle("danger", urgent);
      this.elShift.classList.toggle("gold", !urgent);
      const pips = this.elHearts.querySelectorAll(".heart-pip");
      pips.forEach((pip, idx) => {
        pip.classList.toggle("lost", idx >= state.lives);
      });
      const emitterKey = state.level.availableEmitters.join(",");
      if (emitterKey !== this.builtEmitterKey) {
        this.builtEmitterKey = emitterKey;
        this.elEmitters.innerHTML = "";
        this.emitterButtons.clear();
        state.level.availableEmitters.forEach((freq, idx) => {
          const meta = EMITTER_META[freq];
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "emitter-btn";
          btn.style.setProperty("--em-color", meta.colorHex);
          btn.innerHTML = `<span class="emitter-dot"></span><span>${meta.label}</span><span class="key-hint">${idx + 1}</span>`;
          btn.addEventListener("click", () => this.callbacks.onToggleEmitter(freq));
          this.elEmitters.appendChild(btn);
          this.emitterButtons.set(freq, btn);
        });
      }
      this.emitterButtons.forEach((btn, freq) => {
        btn.classList.toggle("active", state.activeEmitters.includes(freq));
      });
      if (state.activeEmitters.length === 0) {
        this.elRuleReadout.textContent = "Activate 1\u20132 laser frequencies to illuminate safe multiples!";
      } else if (state.activeEmitters.length === 1) {
        const f = state.activeEmitters[0];
        const meta = EMITTER_META[f];
        this.elRuleReadout.textContent = `${meta.label}: ${meta.ruleHint}. Add a 2nd laser for Common Multiples!`;
      } else {
        const [a, b] = state.activeEmitters;
        const lcmVal = lcm(a, b);
        const samples = [lcmVal, lcmVal * 2, lcmVal * 3].filter((n) => n <= 100).join(", ");
        this.elRuleReadout.textContent = `\xD7${a} & \xD7${b} CROSS: Common multiples of ${lcmVal} (${samples}...)`;
      }
      this.chargeJammer.textContent = String(state.gadgets.jammer);
      this.chargePrism.textContent = String(state.gadgets.prism);
      this.chargeScanner.textContent = String(state.gadgets.scanner);
      this.btnJammer.disabled = state.gadgets.jammer <= 0 && !state.jammerActive;
      this.btnPrism.disabled = state.gadgets.prism <= 0;
      this.btnScanner.disabled = state.gadgets.scanner <= 0 && !state.scannerActive;
      this.btnJammer.classList.toggle("active-gadget", state.jammerActive);
      this.btnScanner.classList.toggle("active-gadget", state.scannerActive);
      if (state.exitUnlocked) {
        this.elObjective.innerHTML = "<strong>EXIT UNLOCKED!</strong> Reach the glowing Vault Extraction Portal to clear this floor!";
      } else if (state.jammerActive) {
        this.elObjective.innerHTML = "<strong>JAMMER ACTIVE:</strong> Security drones frozen &amp; alarm barriers suppressed!";
      } else {
        this.elObjective.innerHTML = `<strong>${state.level.name.toUpperCase()}:</strong> Step on lit multiples. Cross <strong>2 beams</strong> on a Jewel tile to collect it!`;
      }
      if (showResult) {
        this.resScore.textContent = String(state.score);
        this.resBest.textContent = String(state.highScore);
        this.resAccuracy.textContent = `${Math.round(state.accuracy)}%`;
        if (state.screen === "levelclear") {
          this.resultKicker.textContent = `Vault 0${state.levelIndex + 1} Breached`;
          this.resultTitle.textContent = `${state.level.name} Cleared`;
          this.resultDesc.textContent = "All vault jewels secured and extraction portal reached.";
          this.btnResultPrimary.textContent = "Next Vault";
        } else if (state.screen === "victory") {
          this.resultKicker.textContent = "Master Heist Complete";
          this.resultTitle.textContent = "All 5 Vaults Cracked!";
          this.resultDesc.textContent = "You mastered multiples, divisibility rules, and common-multiple laser intersections!";
          this.btnResultPrimary.textContent = "Play Again";
        } else {
          this.resultKicker.textContent = "Security Lockdown";
          this.resultTitle.textContent = "Integrity Depleted";
          this.resultDesc.textContent = "Alarms or security drones neutralized your suit. Recalibrate your emitters and retry!";
          this.btnResultPrimary.textContent = "Retry Heist";
        }
      }
    }
  };
  function gcd(a, b) {
    let x = Math.abs(a);
    let y = Math.abs(b);
    while (y !== 0) {
      const t = y;
      y = x % y;
      x = t;
    }
    return x || 1;
  }
  function lcm(a, b) {
    return a * b / gcd(a, b);
  }

  // src/storage.ts
  var DEFAULT_RECORD = {
    schemaVersion: 1,
    highScore: 0,
    highestVaultCleared: 0
  };
  var STORAGE_KEY = "neon_laser_vault_records_v1";
  async function loadVaultRecords() {
    try {
      const raw = await loadState(STORAGE_KEY, DEFAULT_RECORD);
      return {
        schemaVersion: 1,
        highScore: Number.isFinite(raw?.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
        highestVaultCleared: Number.isFinite(raw?.highestVaultCleared) ? Math.max(0, Number(raw.highestVaultCleared)) : 0
      };
    } catch {
      return { ...DEFAULT_RECORD };
    }
  }
  async function persistVaultRecords(record) {
    try {
      await saveState(STORAGE_KEY, record);
    } catch {
    }
  }
  function bindVaultAutoSave(getRecord) {
    return registerAutoSave(
      () => ({ [STORAGE_KEY]: getRecord() }),
      { intervalMs: 12e3 }
    );
  }

  // src/scenes/VaultScene.ts
  var GRID_SIZE = 10;
  var SHIFT_INTERVAL = 60;
  var MAX_ACTIVE_EMITTERS = 2;
  var MAX_LIVES = 3;
  var VaultScene = class extends import_phaser2.default.Scene {
    hud;
    bgImage;
    gridGraphics;
    laserGraphics;
    fxGraphics;
    tiles = [];
    exitSprite;
    playerSprite;
    drones = [];
    // Board layout geometry (recomputed on resize)
    boardX = 0;
    boardY = 0;
    boardSize = 500;
    tileSize = 50;
    // Game state
    screen = "title";
    levelIndex = 0;
    score = 0;
    highScore = 0;
    highestVaultCleared = 0;
    lives = MAX_LIVES;
    validSteps = 0;
    totalSteps = 0;
    activeEmitters = [];
    shiftTimer = SHIFT_INTERVAL;
    jammerTimer = 0;
    scannerTimer = 0;
    shiftShieldTimer = 0;
    invulnTimer = 0;
    simTime = 0;
    gadgets = { jammer: 2, prism: 2, scanner: 2 };
    // Player grid & smooth interpolation state
    playerCol = 0;
    playerRow = 0;
    playerFromCol = 0;
    playerFromRow = 0;
    playerMoveT = 1;
    playerHeading = { dc: 1, dr: 0 };
    playerTargetRot = -Math.PI / 2;
    inputCooldown = 0;
    gamepadCooldown = 0;
    paused = false;
    unsubscribeAutoSave;
    resizeHandler;
    // Keyboard references
    cursors;
    wasd;
    constructor() {
      super({ key: "VaultScene" });
    }
    create() {
      this.resetRuntimeRefs();
      this.bgImage = this.add.image(0, 0, "vault_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.gridGraphics = this.add.graphics().setDepth(2);
      this.laserGraphics = this.add.graphics().setDepth(4);
      this.fxGraphics = this.add.graphics().setDepth(9);
      this.exitSprite = this.add.image(0, 0, "exit_portal").setDepth(5).setOrigin(0.5, 0.5);
      this.playerSprite = this.add.image(0, 0, "tester").setDepth(8).setOrigin(0.5, 0.5);
      this.hud = new HudController({
        onStart: () => this.startNewHeist(),
        onRestart: () => this.loadLevel(this.levelIndex, false),
        onNextLevel: () => this.advanceLevel(),
        onToggleEmitter: (freq) => this.toggleEmitter(freq),
        onUseGadget: (gadget) => this.useGadget(gadget),
        onToggleMute: () => {
          vaultAudio.unlockAndStartBgm();
          return vaultAudio.toggleMute();
        }
      });
      void loadVaultRecords().then((rec) => {
        this.highScore = Math.max(this.highScore, rec.highScore);
        this.highestVaultCleared = Math.max(this.highestVaultCleared, rec.highestVaultCleared);
        this.syncHud();
      });
      this.unsubscribeAutoSave = bindVaultAutoSave(() => ({
        schemaVersion: 1,
        highScore: Math.max(this.highScore, this.score),
        highestVaultCleared: this.highestVaultCleared
      }));
      this.bindInputs();
      this.layoutBoard();
      this.resizeHandler = () => {
        this.layoutBoard();
        this.repositionAllEntities();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        if (this.unsubscribeAutoSave) {
          this.unsubscribeAutoSave();
        }
      });
      this.screen = "title";
      this.loadLevel(0, true);
      this.registerWindowHandle();
    }
    resetRuntimeRefs() {
      this.tiles = [];
      this.drones = [];
      this.screen = "title";
      this.levelIndex = 0;
      this.score = 0;
      this.lives = MAX_LIVES;
      this.validSteps = 0;
      this.totalSteps = 0;
      this.shiftTimer = SHIFT_INTERVAL;
      this.jammerTimer = 0;
      this.scannerTimer = 0;
      this.shiftShieldTimer = 0;
      this.invulnTimer = 0;
      this.paused = false;
    }
    bindInputs() {
      const kb = this.input.keyboard;
      if (kb) {
        this.cursors = kb.createCursorKeys();
        this.wasd = {
          W: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.W),
          A: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.A),
          S: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.S),
          D: kb.addKey(import_phaser2.default.Input.Keyboard.KeyCodes.D)
        };
        kb.on("keydown", (ev) => {
          if (this.screen === "title" && (ev.code === "Enter" || ev.code === "Space")) {
            this.startNewHeist();
            return;
          }
          if (this.screen !== "playing") return;
          if (ev.key >= "1" && ev.key <= "7") {
            const idx = Number(ev.key) - 1;
            const level = this.currentLevel();
            if (idx < level.availableEmitters.length) {
              this.toggleEmitter(level.availableEmitters[idx]);
            }
            return;
          }
          if (ev.code === "KeyQ") this.useGadget("jammer");
          else if (ev.code === "KeyE") this.useGadget("prism");
          else if (ev.code === "KeyR") this.useGadget("scanner");
        });
      }
      this.input.on("pointerdown", (pointer) => {
        vaultAudio.unlockAndStartBgm();
        if (this.screen !== "playing") return;
        const col = Math.floor((pointer.x - this.boardX) / this.tileSize);
        const row = Math.floor((pointer.y - this.boardY) / this.tileSize);
        if (col < 0 || col >= GRID_SIZE || row < 0 || row >= GRID_SIZE) return;
        const dc = col - this.playerCol;
        const dr = row - this.playerRow;
        if (dc === 0 && dr === 0) return;
        if (Math.abs(dc) + Math.abs(dr) === 1) {
          const targetTile = this.getTile(col, row);
          if (targetTile && targetTile.isGap && !targetTile.isBridged && this.gadgets.prism > 0) {
            this.bridgeTile(targetTile);
            return;
          }
          this.stepDirection(dc, dr);
          return;
        }
        if (Math.abs(dc) >= Math.abs(dr)) {
          this.stepDirection(Math.sign(dc), 0);
        } else {
          this.stepDirection(0, Math.sign(dr));
        }
      });
    }
    currentLevel() {
      return VAULT_LEVELS[this.levelIndex] ?? VAULT_LEVELS[0];
    }
    startNewHeist() {
      vaultAudio.unlockAndStartBgm();
      this.score = 0;
      this.lives = MAX_LIVES;
      this.validSteps = 0;
      this.totalSteps = 0;
      this.levelIndex = 0;
      this.screen = "playing";
      this.loadLevel(0, false);
      this.syncHud();
    }
    advanceLevel() {
      vaultAudio.unlockAndStartBgm();
      if (this.levelIndex + 1 < VAULT_LEVELS.length) {
        this.levelIndex += 1;
        this.lives = Math.min(MAX_LIVES, this.lives + 1);
        this.screen = "playing";
        this.loadLevel(this.levelIndex, false);
        this.syncHud();
      } else {
        this.startNewHeist();
      }
    }
    loadLevel(index, keepTitleScreen) {
      this.levelIndex = import_phaser2.default.Math.Clamp(index, 0, VAULT_LEVELS.length - 1);
      const level = this.currentLevel();
      this.tiles.forEach((t) => {
        t.label.destroy();
        t.jewelSprite?.destroy();
        t.bridgeSprite?.destroy();
      });
      this.tiles = [];
      this.drones.forEach((d) => d.sprite.destroy());
      this.drones = [];
      if (!keepTitleScreen) {
        this.screen = "playing";
      }
      this.activeEmitters = [...level.initialEmitters];
      this.shiftTimer = SHIFT_INTERVAL;
      this.jammerTimer = 0;
      this.scannerTimer = 0;
      this.shiftShieldTimer = 0;
      this.invulnTimer = 0;
      this.gadgets = { ...level.gadgets };
      const gapSet = new Set(level.gapNumbers);
      const jewelSet = new Set(level.jewelNumbers);
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const num = r * GRID_SIZE + c + 1;
          const isStart = num === level.startNumber;
          const isExit = num === level.exitNumber;
          const hasJewel = jewelSet.has(num);
          const isGap = gapSet.has(num) && !isStart && !isExit && !hasJewel;
          const label = this.add.text(0, 0, String(num), {
            fontFamily: "SpaceMono, monospace",
            fontSize: "15px",
            fontStyle: "bold",
            color: "#c8def6"
          }).setOrigin(0.5, 0.5).setDepth(6);
          let jewelSprite;
          if (hasJewel) {
            jewelSprite = this.add.image(0, 0, "jewel").setDepth(7).setOrigin(0.5, 0.5);
          }
          if (isStart) {
            this.playerCol = c;
            this.playerRow = r;
            this.playerFromCol = c;
            this.playerFromRow = r;
            this.playerMoveT = 1;
          }
          this.tiles.push({
            col: c,
            row: r,
            num,
            isGap,
            isBridged: false,
            isStart,
            isExit,
            hasJewel,
            jewelCollected: false,
            alarmFlash: 0,
            goodFlash: 0,
            swapFlash: 0,
            label,
            jewelSprite
          });
        }
      }
      for (let i = 0; i < level.initialDrones; i++) {
        const spawnCol = i % 2 === 0 ? GRID_SIZE - 1 : 0;
        const spawnRow = i % 2 === 0 ? GRID_SIZE - 1 : GRID_SIZE - 1;
        this.spawnDrone(spawnCol, spawnRow);
      }
      this.layoutBoard();
      this.repositionAllEntities();
      this.syncHud();
    }
    layoutBoard() {
      const w = this.scale.width;
      const h = this.scale.height;
      if (this.bgImage) {
        this.bgImage.setPosition(w / 2, h / 2);
        const texW = this.bgImage.width || 2048;
        const texH = this.bgImage.height || 1024;
        const bgScale = Math.max(w / texW, h / texH);
        this.bgImage.setScale(bgScale);
      }
      const compact = h <= 480 || w <= 900;
      const topSafe = compact ? 52 : 68;
      const bottomSafe = compact ? 38 : 54;
      const rightSafe = compact ? 200 : 238;
      const leftSafe = compact ? 16 : 28;
      const emitterRim = compact ? 22 : 30;
      const availW = Math.max(180, w - leftSafe - rightSafe - emitterRim);
      const availH = Math.max(180, h - topSafe - bottomSafe - emitterRim);
      this.boardSize = Math.floor(Math.min(availW, availH));
      this.tileSize = this.boardSize / GRID_SIZE;
      const centerAreaW = w - leftSafe - rightSafe;
      this.boardX = Math.floor(leftSafe + (centerAreaW - this.boardSize) / 2 + emitterRim * 0.35);
      this.boardY = Math.floor(topSafe + (h - topSafe - bottomSafe - this.boardSize) / 2 + emitterRim * 0.25);
    }
    tileCenter(col, row) {
      return {
        x: this.boardX + (col + 0.5) * this.tileSize,
        y: this.boardY + (row + 0.5) * this.tileSize
      };
    }
    repositionAllEntities() {
      const fontPx = Math.max(10, Math.floor(this.tileSize * 0.34));
      const spriteFit = this.tileSize * 0.78 / 256;
      for (const tile of this.tiles) {
        const pos = this.tileCenter(tile.col, tile.row);
        const hasCenterIcon = tile.hasJewel && !tile.jewelCollected || tile.isExit;
        tile.label.setFontSize(`${hasCenterIcon ? Math.max(9, Math.floor(fontPx * 0.78)) : fontPx}px`);
        tile.label.setStroke("#060c18", hasCenterIcon ? 4 : 0);
        tile.label.setDepth(hasCenterIcon ? 8 : 6);
        if (hasCenterIcon) {
          tile.label.setOrigin(0, 0);
          tile.label.setPosition(
            this.boardX + tile.col * this.tileSize + Math.max(3, this.tileSize * 0.09),
            this.boardY + tile.row * this.tileSize + Math.max(2, this.tileSize * 0.06)
          );
        } else {
          tile.label.setOrigin(0.5, 0.5);
          tile.label.setPosition(pos.x, pos.y);
        }
        tile.label.setVisible(!tile.isGap || tile.isBridged);
        if (tile.jewelSprite) {
          tile.jewelSprite.setPosition(pos.x, pos.y);
          tile.jewelSprite.setScale(spriteFit * 0.84);
          tile.jewelSprite.setVisible(tile.hasJewel && !tile.jewelCollected);
        }
        if (tile.bridgeSprite) {
          tile.bridgeSprite.setPosition(pos.x, pos.y);
          tile.bridgeSprite.setScale(this.tileSize * 0.92 / 256);
        }
        if (tile.isExit) {
          this.exitSprite.setPosition(pos.x, pos.y);
          this.exitSprite.setScale(spriteFit * 0.96);
        }
      }
      const pPos = this.getInterpolatedPlayerPos();
      this.playerSprite.setPosition(pPos.x, pPos.y);
      this.playerSprite.setScale(spriteFit * 0.95);
      for (const d of this.drones) {
        const from = this.tileCenter(d.col, d.row);
        const to = this.tileCenter(d.targetCol, d.targetRow);
        d.x = import_phaser2.default.Math.Linear(from.x, to.x, d.moveProgress);
        d.y = import_phaser2.default.Math.Linear(from.y, to.y, d.moveProgress);
        d.sprite.setPosition(d.x, d.y);
        d.sprite.setScale(spriteFit * 0.9);
      }
    }
    getInterpolatedPlayerPos() {
      const from = this.tileCenter(this.playerFromCol, this.playerFromRow);
      const to = this.tileCenter(this.playerCol, this.playerRow);
      const t = import_phaser2.default.Math.Easing.Cubic.Out(import_phaser2.default.Math.Clamp(this.playerMoveT, 0, 1));
      return {
        x: import_phaser2.default.Math.Linear(from.x, to.x, t),
        y: import_phaser2.default.Math.Linear(from.y, to.y, t)
      };
    }
    getTile(col, row) {
      if (col < 0 || col >= GRID_SIZE || row < 0 || row >= GRID_SIZE) return void 0;
      return this.tiles[row * GRID_SIZE + col];
    }
    getMatchingEmitters(num) {
      return this.activeEmitters.filter((f) => num % f === 0);
    }
    isExitUnlocked() {
      return this.tiles.every((t) => !t.hasJewel || t.jewelCollected);
    }
    toggleEmitter(freq) {
      vaultAudio.unlockAndStartBgm();
      const level = this.currentLevel();
      if (!level.availableEmitters.includes(freq)) return;
      const idx = this.activeEmitters.indexOf(freq);
      if (idx >= 0) {
        this.activeEmitters.splice(idx, 1);
        vaultAudio.playEmitterToggle(false, freq);
      } else {
        if (this.activeEmitters.length >= MAX_ACTIVE_EMITTERS) {
          this.activeEmitters.shift();
        }
        this.activeEmitters.push(freq);
        vaultAudio.playEmitterToggle(true, freq);
      }
      if (this.screen === "playing") {
        const currentTile = this.getTile(this.playerCol, this.playerRow);
        if (currentTile && currentTile.hasJewel && !currentTile.jewelCollected) {
          if (this.getMatchingEmitters(currentTile.num).length >= 2) {
            this.collectJewel(currentTile);
          }
        }
      }
      this.syncHud();
    }
    useGadget(gadget) {
      vaultAudio.unlockAndStartBgm();
      if (this.screen !== "playing") return false;
      if (gadget === "jammer") {
        if (this.gadgets.jammer <= 0) return false;
        this.gadgets.jammer -= 1;
        this.jammerTimer = 6;
        vaultAudio.playGadget("jammer");
        this.spawnFloatText(this.playerSprite.x, this.playerSprite.y - 18, "JAMMER ACTIVE (6s)", "#38e8ff");
        this.syncHud();
        return true;
      }
      if (gadget === "scanner") {
        if (this.gadgets.scanner <= 0) return false;
        this.gadgets.scanner -= 1;
        this.scannerTimer = 6.5;
        vaultAudio.playGadget("scanner");
        this.spawnFloatText(this.playerSprite.x, this.playerSprite.y - 18, "COMMON MULTIPLES SCANNED", "#ffd166");
        this.syncHud();
        return true;
      }
      if (gadget === "prism") {
        if (this.gadgets.prism <= 0) return false;
        const candidates = [
          this.playerHeading,
          { dc: 1, dr: 0 },
          { dc: -1, dr: 0 },
          { dc: 0, dr: 1 },
          { dc: 0, dr: -1 }
        ];
        for (const dir of candidates) {
          const adj = this.getTile(this.playerCol + dir.dc, this.playerRow + dir.dr);
          if (adj && adj.isGap && !adj.isBridged) {
            return this.bridgeTile(adj);
          }
        }
        this.spawnFloatText(this.playerSprite.x, this.playerSprite.y - 18, "NO ADJACENT GAP", "#ff8a3d");
        return false;
      }
      return false;
    }
    bridgeTile(tile) {
      if (this.gadgets.prism <= 0 || !tile.isGap || tile.isBridged) return false;
      this.gadgets.prism -= 1;
      tile.isBridged = true;
      tile.goodFlash = 1;
      const pos = this.tileCenter(tile.col, tile.row);
      tile.bridgeSprite = this.add.image(pos.x, pos.y, "prism_bridge").setDepth(3).setOrigin(0.5, 0.5).setScale(this.tileSize * 0.92 / 256);
      tile.label.setVisible(true);
      vaultAudio.playGadget("prism");
      this.spawnFloatText(pos.x, pos.y - 16, "PRISM BRIDGE DEPLOYED", "#38e8ff");
      this.syncHud();
      return true;
    }
    stepDirection(dc, dr) {
      if (this.screen !== "playing") return false;
      const nextCol = this.playerCol + dc;
      const nextRow = this.playerRow + dr;
      const tile = this.getTile(nextCol, nextRow);
      if (!tile) return false;
      this.playerHeading = { dc, dr };
      this.playerTargetRot = Math.atan2(dr, dc) - Math.PI / 2;
      if (tile.isGap && !tile.isBridged) {
        const pos = this.tileCenter(tile.col, tile.row);
        this.spawnFloatText(pos.x, pos.y - 14, "GAP! USE PRISM [E]", "#ff4769");
        vaultAudio.playStep();
        return false;
      }
      this.playerFromCol = this.playerCol;
      this.playerFromRow = this.playerRow;
      this.playerCol = nextCol;
      this.playerRow = nextRow;
      this.playerMoveT = 0;
      vaultAudio.playStep();
      this.evaluateTileStep(tile);
      this.syncHud();
      return true;
    }
    evaluateTileStep(tile) {
      const pos = this.tileCenter(tile.col, tile.row);
      const matches = this.getMatchingEmitters(tile.num);
      const isSafeOverride = tile.isStart || tile.isBridged || this.jammerTimer > 0 || this.shiftShieldTimer > 0;
      this.totalSteps += 1;
      if (matches.length >= 1 || isSafeOverride) {
        this.validSteps += 1;
        const isCommon = matches.length >= 2;
        if (matches.length >= 1) {
          tile.goodFlash = 1;
          const pts = isCommon ? 40 : 15;
          this.addScore(pts);
          vaultAudio.playValidMultiple(isCommon);
        }
        if (tile.hasJewel && !tile.jewelCollected) {
          if (matches.length >= 2) {
            this.collectJewel(tile);
          } else {
            this.spawnFloatText(pos.x, pos.y - 20, "CROSS 2 BEAMS TO UNLOCK!", "#ffd166");
          }
        }
        if (tile.isExit && this.isExitUnlocked()) {
          this.completeLevel();
        }
        return;
      }
      this.triggerAlarm(tile);
    }
    collectJewel(tile) {
      tile.jewelCollected = true;
      tile.jewelSprite?.setVisible(false);
      tile.goodFlash = 1.4;
      this.addScore(250);
      vaultAudio.playJewelCollect();
      const pos = this.tileCenter(tile.col, tile.row);
      const unlockedAll = this.isExitUnlocked();
      this.spawnFloatText(
        pos.x,
        pos.y - 22,
        unlockedAll ? "JEWEL SECURED \u2022 EXIT OPEN!" : "COMMON MULTIPLE JEWEL +250",
        "#ffd166"
      );
      this.repositionAllEntities();
      this.syncHud();
    }
    triggerAlarm(tile) {
      tile.alarmFlash = 1;
      vaultAudio.playAlarm();
      this.cameras.main.shake(200, 8e-3);
      const pos = this.tileCenter(tile.col, tile.row);
      this.spawnFloatText(pos.x, pos.y - 22, `ALARM! ${tile.num} NOT A MULTIPLE`, "#ff4769");
      this.swapNearbyTiles(tile.col, tile.row);
      if (this.drones.length < 4) {
        const spawnCol = this.playerCol < GRID_SIZE / 2 ? GRID_SIZE - 1 : 0;
        const spawnRow = this.playerRow < GRID_SIZE / 2 ? GRID_SIZE - 1 : 0;
        this.spawnDrone(spawnCol, spawnRow);
      }
      this.damagePlayer();
    }
    swapNearbyTiles(centerCol, centerRow) {
      const swappable = this.tiles.filter(
        (t) => !t.isStart && !t.isExit && !t.hasJewel && !t.isGap && !(t.col === this.playerCol && t.row === this.playerRow) && Math.abs(t.col - centerCol) <= 2 && Math.abs(t.row - centerRow) <= 2
      );
      for (let i = 0; i + 1 < swappable.length && i < 4; i += 2) {
        const a = swappable[i];
        const b = swappable[i + 1];
        const tmp = a.num;
        a.num = b.num;
        b.num = tmp;
        a.label.setText(String(a.num));
        b.label.setText(String(b.num));
        a.swapFlash = 1;
        b.swapFlash = 1;
      }
    }
    spawnDrone(col, row) {
      const pos = this.tileCenter(col, row);
      const spriteFit = this.tileSize * 0.78 / 256;
      const sprite = this.add.image(pos.x, pos.y, "drone").setDepth(8).setOrigin(0.5, 0.5).setScale(spriteFit * 0.9);
      this.drones.push({
        col,
        row,
        x: pos.x,
        y: pos.y,
        targetCol: col,
        targetRow: row,
        moveProgress: 1,
        moveDuration: 1 / this.currentLevel().droneSpeed,
        sprite,
        buzzTimer: 1.5
      });
    }
    damagePlayer() {
      if (this.invulnTimer > 0) return;
      this.lives = Math.max(0, this.lives - 1);
      this.invulnTimer = 1.5;
      if (this.lives <= 0) {
        this.screen = "gameover";
        this.saveRecordsNow();
      }
      this.syncHud();
    }
    completeLevel() {
      this.addScore(500 + this.lives * 100);
      vaultAudio.playVaultClear();
      this.highestVaultCleared = Math.max(this.highestVaultCleared, this.levelIndex + 1);
      this.screen = this.levelIndex + 1 >= VAULT_LEVELS.length ? "victory" : "levelclear";
      this.saveRecordsNow();
      this.syncHud();
    }
    addScore(points) {
      this.score += points;
      if (this.score > this.highScore) {
        this.highScore = this.score;
      }
    }
    saveRecordsNow() {
      void persistVaultRecords({
        schemaVersion: 1,
        highScore: Math.max(this.highScore, this.score),
        highestVaultCleared: this.highestVaultCleared
      });
    }
    rotateFloorNumbers() {
      const snapshot = this.tiles.map((t) => ({
        num: t.num,
        isGap: t.isGap,
        isBridged: t.isBridged,
        isStart: t.isStart,
        isExit: t.isExit,
        hasJewel: t.hasJewel,
        jewelCollected: t.jewelCollected
      }));
      for (let r = 0; r < GRID_SIZE; r++) {
        for (let c = 0; c < GRID_SIZE; c++) {
          const src = snapshot[r * GRID_SIZE + c];
          const destCol = GRID_SIZE - 1 - r;
          const destRow = c;
          const dest = this.tiles[destRow * GRID_SIZE + destCol];
          dest.num = src.num;
          dest.isGap = src.isGap;
          dest.isBridged = src.isBridged;
          dest.isStart = src.isStart;
          dest.isExit = src.isExit;
          dest.hasJewel = src.hasJewel;
          dest.jewelCollected = src.jewelCollected;
          dest.swapFlash = 1;
          dest.label.setText(String(dest.num));
          dest.jewelSprite?.destroy();
          dest.jewelSprite = void 0;
          if (dest.hasJewel && !dest.jewelCollected) {
            dest.jewelSprite = this.add.image(0, 0, "jewel").setDepth(7).setOrigin(0.5, 0.5);
          }
          dest.bridgeSprite?.destroy();
          dest.bridgeSprite = void 0;
          if (dest.isBridged) {
            dest.bridgeSprite = this.add.image(0, 0, "prism_bridge").setDepth(3).setOrigin(0.5, 0.5);
          }
        }
      }
      const newPCol = GRID_SIZE - 1 - this.playerRow;
      const newPRow = this.playerCol;
      this.playerCol = newPCol;
      this.playerRow = newPRow;
      this.playerFromCol = newPCol;
      this.playerFromRow = newPRow;
      this.playerMoveT = 1;
      this.shiftShieldTimer = 2;
      vaultAudio.playFloorShift();
      this.cameras.main.shake(180, 5e-3);
      this.repositionAllEntities();
      this.spawnFloatText(
        this.boardX + this.boardSize / 2,
        this.boardY + this.boardSize / 2,
        "FLOOR ROTATED 90\xB0!",
        "#ffd166"
      );
    }
    spawnFloatText(x, y, text, color) {
      const label = this.add.text(x, y, text, {
        fontFamily: "ChakraPetch, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color,
        stroke: "#060c18",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(12);
      this.tweens.add({
        targets: label,
        y: y - 34,
        alpha: 0,
        duration: 950,
        ease: "Cubic.Out",
        onComplete: () => label.destroy()
      });
    }
    update(_time, delta) {
      const dt = Math.min(delta / 1e3, 0.05);
      if (!this.paused) {
        this.stepSimulation(dt);
      }
      this.renderBoard();
    }
    stepSimulation(dt) {
      this.simTime += dt;
      if (this.playerMoveT < 1) {
        this.playerMoveT = Math.min(1, this.playerMoveT + dt / 0.13);
      }
      const pPos = this.getInterpolatedPlayerPos();
      this.playerSprite.setPosition(pPos.x, pPos.y);
      this.playerSprite.rotation = import_phaser2.default.Math.Angle.RotateTo(
        this.playerSprite.rotation,
        this.playerTargetRot,
        dt * 14
      );
      if (this.invulnTimer > 0) {
        this.invulnTimer = Math.max(0, this.invulnTimer - dt);
        this.playerSprite.setAlpha(Math.sin(this.simTime * 28) > 0 ? 1 : 0.35);
      } else {
        this.playerSprite.setAlpha(1);
      }
      for (const tile of this.tiles) {
        if (tile.alarmFlash > 0) tile.alarmFlash = Math.max(0, tile.alarmFlash - dt * 2.2);
        if (tile.goodFlash > 0) tile.goodFlash = Math.max(0, tile.goodFlash - dt * 2.5);
        if (tile.swapFlash > 0) tile.swapFlash = Math.max(0, tile.swapFlash - dt * 2);
      }
      if (this.isExitUnlocked()) {
        this.exitSprite.rotation += dt * 0.9;
        this.exitSprite.setAlpha(1);
      } else {
        this.exitSprite.setAlpha(0.45);
      }
      if (this.screen !== "playing") return;
      this.pollMovementInput(dt);
      const prevJammer = this.jammerTimer > 0;
      const prevScanner = this.scannerTimer > 0;
      if (this.jammerTimer > 0) this.jammerTimer = Math.max(0, this.jammerTimer - dt);
      if (this.scannerTimer > 0) this.scannerTimer = Math.max(0, this.scannerTimer - dt);
      if (this.shiftShieldTimer > 0) this.shiftShieldTimer = Math.max(0, this.shiftShieldTimer - dt);
      const prevSec = Math.ceil(this.shiftTimer);
      this.shiftTimer -= dt;
      if (this.shiftTimer <= 0) {
        this.shiftTimer = SHIFT_INTERVAL;
        this.rotateFloorNumbers();
      }
      this.updateDrones(dt);
      if (Math.ceil(this.shiftTimer) !== prevSec || prevJammer !== this.jammerTimer > 0 || prevScanner !== this.scannerTimer > 0) {
        this.syncHud();
      }
    }
    pollMovementInput(dt) {
      this.inputCooldown = Math.max(0, this.inputCooldown - dt);
      this.gamepadCooldown = Math.max(0, this.gamepadCooldown - dt);
      if (this.inputCooldown <= 0) {
        let dc = 0;
        let dr = 0;
        if (this.cursors?.left.isDown || this.wasd?.A.isDown) dc = -1;
        else if (this.cursors?.right.isDown || this.wasd?.D.isDown) dc = 1;
        else if (this.cursors?.up.isDown || this.wasd?.W.isDown) dr = -1;
        else if (this.cursors?.down.isDown || this.wasd?.S.isDown) dr = 1;
        if (dc !== 0 || dr !== 0) {
          this.stepDirection(dc, dr);
          this.inputCooldown = 0.16;
        }
      }
      if (this.gamepadCooldown <= 0 && navigator.getGamepads) {
        const pads = navigator.getGamepads();
        const pad = pads?.[0];
        if (pad) {
          const axX = pad.axes[0] ?? 0;
          const axY = pad.axes[1] ?? 0;
          let dc = 0;
          let dr = 0;
          if (axX < -0.5 || pad.buttons[14]?.pressed) dc = -1;
          else if (axX > 0.5 || pad.buttons[15]?.pressed) dc = 1;
          else if (axY < -0.5 || pad.buttons[12]?.pressed) dr = -1;
          else if (axY > 0.5 || pad.buttons[13]?.pressed) dr = 1;
          if (dc !== 0 || dr !== 0) {
            this.stepDirection(dc, dr);
            this.gamepadCooldown = 0.18;
          }
        }
      }
    }
    updateDrones(dt) {
      const frozen = this.jammerTimer > 0;
      for (const d of this.drones) {
        if (frozen) {
          d.sprite.setTint(3729663);
          continue;
        }
        d.sprite.clearTint();
        d.sprite.rotation += dt * 2.2;
        d.buzzTimer -= dt;
        if (d.buzzTimer <= 0) {
          d.buzzTimer = 2.4;
          const distTiles = Math.hypot(d.col - this.playerCol, d.row - this.playerRow);
          if (distTiles <= 3.5) {
            vaultAudio.playDroneBuzz();
          }
        }
        d.moveProgress += dt / d.moveDuration;
        if (d.moveProgress >= 1) {
          d.col = d.targetCol;
          d.row = d.targetRow;
          d.moveProgress = 0;
          const dirs = [
            { dc: 1, dr: 0 },
            { dc: -1, dr: 0 },
            { dc: 0, dr: 1 },
            { dc: 0, dr: -1 }
          ];
          let best = { col: d.col, row: d.row, dist: Infinity };
          for (const dir of dirs) {
            const nc = d.col + dir.dc;
            const nr = d.row + dir.dr;
            const t = this.getTile(nc, nr);
            if (!t || t.isGap && !t.isBridged) continue;
            const dist = Math.abs(nc - this.playerCol) + Math.abs(nr - this.playerRow);
            if (dist < best.dist) {
              best = { col: nc, row: nr, dist };
            }
          }
          d.targetCol = best.col;
          d.targetRow = best.row;
        }
        const from = this.tileCenter(d.col, d.row);
        const to = this.tileCenter(d.targetCol, d.targetRow);
        d.x = import_phaser2.default.Math.Linear(from.x, to.x, d.moveProgress);
        d.y = import_phaser2.default.Math.Linear(from.y, to.y, d.moveProgress);
        d.sprite.setPosition(d.x, d.y);
        const distPx = Math.hypot(d.x - this.playerSprite.x, d.y - this.playerSprite.y);
        if (distPx < this.tileSize * 0.45 && this.invulnTimer <= 0) {
          vaultAudio.playAlarm();
          this.cameras.main.shake(180, 8e-3);
          this.spawnFloatText(this.playerSprite.x, this.playerSprite.y - 20, "DRONE HIT!", "#ff4769");
          this.damagePlayer();
        }
      }
    }
    renderBoard() {
      this.gridGraphics.clear();
      this.laserGraphics.clear();
      this.fxGraphics.clear();
      const bx = this.boardX;
      const by = this.boardY;
      const bs = this.boardSize;
      const ts = this.tileSize;
      const pulse = 0.5 + 0.5 * Math.sin(this.simTime * 5.2);
      this.gridGraphics.fillStyle(462106, 0.92);
      this.gridGraphics.fillRoundedRect(bx - 12, by - 12, bs + 24, bs + 24, 12);
      this.gridGraphics.lineStyle(2, 3729663, 0.45);
      this.gridGraphics.strokeRoundedRect(bx - 12, by - 12, bs + 24, bs + 24, 12);
      const level = this.currentLevel();
      level.availableEmitters.forEach((freq, idx) => {
        const meta = EMITTER_META[freq];
        const active = this.activeEmitters.includes(freq);
        const ex = bx + (idx + 0.5) / level.availableEmitters.length * bs;
        const ey = by - 12;
        this.laserGraphics.fillStyle(active ? meta.colorNum : 1977413, active ? 1 : 0.7);
        this.laserGraphics.fillCircle(ex, ey, active ? 6 : 4);
        if (active) {
          this.laserGraphics.lineStyle(2, meta.colorNum, 0.35 + pulse * 0.35);
          this.laserGraphics.strokeCircle(ex, ey, 10 + pulse * 2);
        }
      });
      for (const tile of this.tiles) {
        const tx = bx + tile.col * ts;
        const ty = by + tile.row * ts;
        const pad = Math.max(1.5, ts * 0.055);
        const inner = ts - pad * 2;
        if (tile.isGap && !tile.isBridged) {
          this.gridGraphics.fillStyle(263951, 0.95);
          this.gridGraphics.fillRoundedRect(tx + pad, ty + pad, inner, inner, 4);
          this.gridGraphics.lineStyle(1.5, 16729961, 0.45);
          this.gridGraphics.strokeRoundedRect(tx + pad, ty + pad, inner, inner, 4);
          this.gridGraphics.lineStyle(1, 16729961, 0.25);
          this.gridGraphics.lineBetween(tx + pad + 4, ty + pad + 4, tx + ts - pad - 4, ty + ts - pad - 4);
          this.gridGraphics.lineBetween(tx + ts - pad - 4, ty + pad + 4, tx + pad + 4, ty + ts - pad - 4);
          continue;
        }
        const matches = this.getMatchingEmitters(tile.num);
        const isCommon = matches.length >= 2;
        const isLit = matches.length >= 1;
        let fillCol = (tile.col + tile.row) % 2 === 0 ? 989743 : 1187896;
        let fillAlpha = 0.92;
        let borderCol = 2505824;
        let borderAlpha = 0.65;
        let borderWidth = 1;
        if (tile.isStart) {
          fillCol = 1058877;
          borderCol = 3729663;
          borderAlpha = 0.85;
          borderWidth = 1.5;
        }
        if (isLit) {
          const primary = EMITTER_META[matches[0]].colorNum;
          fillCol = primary;
          fillAlpha = isCommon ? 0.26 + pulse * 0.08 : 0.15;
          borderCol = isCommon ? 16765286 : primary;
          borderAlpha = isCommon ? 0.95 : 0.78;
          borderWidth = isCommon ? 2.2 : 1.5;
        }
        if (tile.alarmFlash > 0) {
          fillCol = 16729961;
          fillAlpha = 0.45 * tile.alarmFlash;
          borderCol = 16729961;
          borderAlpha = 1;
          borderWidth = 2.5;
        } else if (tile.swapFlash > 0) {
          borderCol = 16747069;
          borderAlpha = 0.9;
          borderWidth = 2;
        }
        this.gridGraphics.fillStyle(791848, 0.94);
        this.gridGraphics.fillRoundedRect(tx + pad, ty + pad, inner, inner, 4);
        if (isLit || tile.alarmFlash > 0 || tile.isStart) {
          this.gridGraphics.fillStyle(fillCol, fillAlpha);
          this.gridGraphics.fillRoundedRect(tx + pad, ty + pad, inner, inner, 4);
        }
        this.gridGraphics.lineStyle(borderWidth, borderCol, borderAlpha);
        this.gridGraphics.strokeRoundedRect(tx + pad, ty + pad, inner, inner, 4);
        if (isCommon) {
          const c1 = EMITTER_META[matches[0]].colorNum;
          const c2 = EMITTER_META[matches[1]].colorNum;
          const cx = tx + ts / 2;
          const cy = ty + ts / 2;
          this.laserGraphics.lineStyle(1.5, c1, 0.55);
          this.laserGraphics.lineBetween(tx + pad, cy, tx + ts - pad, cy);
          this.laserGraphics.lineStyle(1.5, c2, 0.55);
          this.laserGraphics.lineBetween(cx, ty + pad, cx, ty + ts - pad);
          if (this.scannerTimer > 0) {
            this.fxGraphics.lineStyle(2.5, 16765286, 0.65 + pulse * 0.35);
            this.fxGraphics.strokeRoundedRect(tx + 2, ty + 2, ts - 4, ts - 4, 6);
          }
        }
        if (tile.hasJewel && !tile.jewelCollected) {
          const cx = tx + ts / 2;
          const cy = ty + ts / 2;
          const ringColor = isCommon ? 16765286 : 16727212;
          this.fxGraphics.lineStyle(isCommon ? 2.5 : 1.8, ringColor, isCommon ? 0.95 : 0.65);
          this.fxGraphics.strokeCircle(cx, cy, ts * (isCommon ? 0.43 + pulse * 0.04 : 0.41));
        }
        if (isCommon) {
          tile.label.setColor("#ffe599");
        } else if (isLit) {
          tile.label.setColor("#ffffff");
        } else {
          tile.label.setColor("#7b95b5");
        }
      }
      this.activeEmitters.forEach((freq, idx) => {
        const meta = EMITTER_META[freq];
        const offset = idx === 0 ? -2 : 2;
        this.laserGraphics.lineStyle(1.2, meta.colorNum, 0.22);
        for (const tile of this.tiles) {
          if (tile.isGap && !tile.isBridged) continue;
          if (tile.num % freq !== 0) continue;
          const cx = bx + (tile.col + 0.5) * ts;
          const cy = by + (tile.row + 0.5) * ts;
          const right = this.getTile(tile.col + 1, tile.row);
          if (right && right.num % freq === 0 && (!right.isGap || right.isBridged)) {
            this.laserGraphics.lineBetween(cx, cy + offset, cx + ts, cy + offset);
          }
          const down = this.getTile(tile.col, tile.row + 1);
          if (down && down.num % freq === 0 && (!down.isGap || down.isBridged)) {
            this.laserGraphics.lineBetween(cx + offset, cy, cx + offset, cy + ts);
          }
        }
      });
      if (this.jammerTimer > 0) {
        this.fxGraphics.lineStyle(2.5, 3729663, 0.5 + pulse * 0.4);
        this.fxGraphics.strokeCircle(this.playerSprite.x, this.playerSprite.y, ts * (0.62 + pulse * 0.1));
      }
    }
    syncHud() {
      const level = this.currentLevel();
      const jewelsTotal = level.jewelNumbers.length;
      const jewelsCollected = this.tiles.filter((t) => t.hasJewel && t.jewelCollected).length;
      const accuracy = this.totalSteps > 0 ? this.validSteps / this.totalSteps * 100 : 100;
      this.hud.sync({
        screen: this.screen,
        level,
        levelIndex: this.levelIndex,
        totalLevels: VAULT_LEVELS.length,
        jewelsCollected,
        jewelsTotal,
        lives: this.lives,
        maxLives: MAX_LIVES,
        score: this.score,
        highScore: Math.max(this.highScore, this.score),
        accuracy,
        shiftTimer: this.shiftTimer,
        activeEmitters: [...this.activeEmitters],
        gadgets: { ...this.gadgets },
        jammerActive: this.jammerTimer > 0,
        scannerActive: this.scannerTimer > 0,
        exitUnlocked: this.isExitUnlocked(),
        muted: vaultAudio.isMuted()
      });
    }
    registerWindowHandle() {
      const scene = this;
      window.game = {
        get state() {
          const level = scene.currentLevel();
          const tile = scene.getTile(scene.playerCol, scene.playerRow);
          const jewelsCollected = scene.tiles.filter((t) => t.hasJewel && t.jewelCollected).length;
          return {
            screen: scene.screen,
            score: scene.score,
            highScore: Math.max(scene.highScore, scene.score),
            lives: scene.lives,
            level: scene.levelIndex + 1,
            totalLevels: VAULT_LEVELS.length,
            jewelsCollected,
            jewelsTotal: level.jewelNumbers.length,
            activeEmitters: [...scene.activeEmitters],
            shiftTimer: Math.round(scene.shiftTimer * 100) / 100,
            droneCount: scene.drones.length,
            jammerRemaining: Math.round(scene.jammerTimer * 100) / 100,
            scannerRemaining: Math.round(scene.scannerTimer * 100) / 100,
            player: {
              col: scene.playerCol,
              row: scene.playerRow,
              tileNumber: tile?.num ?? 1,
              x: Math.round(scene.playerSprite.x),
              y: Math.round(scene.playerSprite.y)
            }
          };
        },
        sim(seconds) {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            scene.stepSimulation(dt);
          }
          scene.renderBoard();
        },
        pause() {
          scene.paused = true;
        },
        resume() {
          scene.paused = false;
        },
        startGame() {
          scene.startNewHeist();
        },
        restartLevel() {
          scene.loadLevel(scene.levelIndex, false);
        },
        toggleEmitter(freq) {
          scene.toggleEmitter(freq);
        },
        useGadget(gadget) {
          return scene.useGadget(gadget);
        },
        stepDirection(dc, dr) {
          return scene.stepDirection(dc, dr);
        }
      };
    }
  };

  // src/main.ts
  var config = {
    type: import_phaser3.default.AUTO,
    parent: "game-container",
    backgroundColor: "#080d18",
    scale: {
      mode: import_phaser3.default.Scale.RESIZE,
      autoCenter: import_phaser3.default.Scale.NO_CENTER,
      width: window.innerWidth,
      height: window.innerHeight
    },
    render: {
      antialias: true,
      mipmapFilter: "LINEAR_MIPMAP_LINEAR",
      powerPreference: "high-performance"
    },
    scene: [BootScene, VaultScene]
  };
  var game = new import_phaser3.default.Game(config);
  window.addEventListener("webglcontextlost", (ev) => {
    ev.preventDefault();
  });
  window.addEventListener("webglcontextrestored", () => {
    if (game.isBooted) {
      game.scale.refresh();
    }
  });
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUY4SklYQy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvQm9vdFNjZW5lLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0udHMiLCAiLi4vLi4vb3B0L3BpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpby50cyIsICIuLi9zcmMvc2Z4LnRzIiwgIi4uL3NyYy9zY2VuZXMvVmF1bHRTY2VuZS50cyIsICIuLi9zcmMvbGV2ZWxzLnRzIiwgIi4uL3NyYy90eXBlcy50cyIsICIuLi9zcmMvaHVkLnRzIiwgIi4uL3NyYy9zdG9yYWdlLnRzIl0sCiAgInNvdXJjZXNDb250ZW50IjogWyJtb2R1bGUuZXhwb3J0cyA9IGdsb2JhbFRoaXMuUGhhc2VyO1xuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEJvb3RTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0Jvb3RTY2VuZSc7XG5pbXBvcnQgeyBWYXVsdFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvVmF1bHRTY2VuZSc7XG5cbmNvbnN0IGNvbmZpZzogUGhhc2VyLlR5cGVzLkNvcmUuR2FtZUNvbmZpZyA9IHtcbiAgdHlwZTogUGhhc2VyLkFVVE8sXG4gIHBhcmVudDogJ2dhbWUtY29udGFpbmVyJyxcbiAgYmFja2dyb3VuZENvbG9yOiAnIzA4MGQxOCcsXG4gIHNjYWxlOiB7XG4gICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgfSxcbiAgcmVuZGVyOiB7XG4gICAgYW50aWFsaWFzOiB0cnVlLFxuICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICBwb3dlclByZWZlcmVuY2U6ICdoaWdoLXBlcmZvcm1hbmNlJyxcbiAgfSxcbiAgc2NlbmU6IFtCb290U2NlbmUsIFZhdWx0U2NlbmVdLFxufTtcblxuY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZShjb25maWcpO1xuXG4vLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbndpbmRvdy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGV2KSA9PiB7XG4gIGV2LnByZXZlbnREZWZhdWx0KCk7XG59KTtcblxud2luZG93LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICBpZiAoZ2FtZS5pc0Jvb3RlZCkge1xuICAgIGdhbWUuc2NhbGUucmVmcmVzaCgpO1xuICB9XG59KTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyB2YXVsdEF1ZGlvIH0gZnJvbSAnLi4vc2Z4JztcblxuZXhwb3J0IGNsYXNzIEJvb3RTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnQm9vdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgndmF1bHRfYmcnLCAnYXNzZXRzL2JhY2tncm91bmRzL3ZhdWx0X2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgndGVzdGVyJywgJ2Fzc2V0cy9zcHJpdGVzL3Rlc3Rlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2Ryb25lJywgJ2Fzc2V0cy9zcHJpdGVzL2Ryb25lLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnamV3ZWwnLCAnYXNzZXRzL3Nwcml0ZXMvamV3ZWwucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdleGl0X3BvcnRhbCcsICdhc3NldHMvc3ByaXRlcy9leGl0X3BvcnRhbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3ByaXNtX2JyaWRnZScsICdhc3NldHMvc3ByaXRlcy9wcmlzbV9icmlkZ2UucG5nJyk7XG4gIH1cblxuICBwdWJsaWMgY3JlYXRlKCk6IHZvaWQge1xuICAgIHZvaWQgdmF1bHRBdWRpby5wcmVsb2FkQmdtKCk7XG5cbiAgICBjb25zdCBzdGFydFZhdWx0ID0gKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5zdGFydCgnVmF1bHRTY2VuZScpO1xuICAgIH07XG5cbiAgICBpZiAoZG9jdW1lbnQuZm9udHMgJiYgZG9jdW1lbnQuZm9udHMucmVhZHkpIHtcbiAgICAgIFByb21pc2UucmFjZShbXG4gICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCA0MDApKSxcbiAgICAgIF0pLnRoZW4oc3RhcnRWYXVsdCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHN0YXJ0VmF1bHQoKTtcbiAgICB9XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmNsYXNzIFZhdWx0QXVkaW9Db250cm9sbGVyIHtcbiAgcHVibGljIHJlYWRvbmx5IG1hbmFnZXI6IEF1ZGlvTWFuYWdlcjtcbiAgcHJpdmF0ZSBiZ21Mb2FkZWQgPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZ21TdGFydGVkID0gZmFsc2U7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjMyLFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICduZW9uX2xhc2VyX3ZhdWx0X211dGVkJyxcbiAgICB9KTtcbiAgfVxuXG4gIHB1YmxpYyBhc3luYyBwcmVsb2FkQmdtKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmJnbUxvYWRlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fdmF1bHQubXAzJyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdiZ20nKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICBpZiAodGhpcy5iZ21TdGFydGVkKSByZXR1cm47XG4gICAgaWYgKHRoaXMuYmdtTG9hZGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDYwMCB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdm9pZCB0aGlzLnByZWxvYWRCZ20oKS50aGVuKCgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgICAgIHRoaXMubWFuYWdlci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIHZvbHVtZTogMC4zNCwgZmFkZU1zOiA2MDAgfSk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gdGhpcy5tYW5hZ2VyLnRvZ2dsZU11dGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBwdWJsaWMgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0Q3R4KCk6IHsgY3R4OiBBdWRpb0NvbnRleHQ7IG91dDogR2Fpbk5vZGUgfSB8IG51bGwge1xuICAgIGlmICh0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm4gbnVsbDtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhb3V0IHx8IGN0eC5zdGF0ZSAhPT0gJ3J1bm5pbmcnKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4geyBjdHgsIG91dCB9O1xuICB9XG5cbiAgcHVibGljIHBsYXlTdGVwKCk6IHZvaWQge1xuICAgIGNvbnN0IGEgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghYSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGEuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGEuY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBnYWluID0gYS5jdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDIyMCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTEwLCBub3cgKyAwLjA2NSk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMTgsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMDcpO1xuICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3QoYS5vdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDc1KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5VmFsaWRNdWx0aXBsZShpc0NvbW1vbjogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGEgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghYSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGEuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vdGVzID0gaXNDb21tb24gPyBbNTIzLjI1LCA2NTkuMjUsIDc4My45OSwgMTA0Ni41XSA6IFs0NDAsIDY1OS4yNV07XG4gICAgbm90ZXMuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICBjb25zdCBvc2MgPSBhLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gYS5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSBpc0NvbW1vbiA/ICdzaW5lJyA6ICd0cmlhbmdsZSc7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaWR4ICogMC4wMzU7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGZyZXEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKGlzQ29tbW9uID8gMC4xNiA6IDAuMTIsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjIyKTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3QoYS5vdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMjQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlFbWl0dGVyVG9nZ2xlKGFjdGl2ZTogYm9vbGVhbiwgZnJlcTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFhKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gYS5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3QgYmFzZSA9IDI0MCArIGZyZXEgKiAzNjtcbiAgICBjb25zdCBvc2MgPSBhLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGEuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBvc2MudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShhY3RpdmUgPyBiYXNlICogMC43NSA6IGJhc2UgKiAxLjE1LCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZShhY3RpdmUgPyBiYXNlICogMS4zNSA6IGJhc2UgKiAwLjY1LCBub3cgKyAwLjExKTtcblxuICAgIGNvbnN0IGZpbHRlciA9IGEuY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuICAgIGZpbHRlci50eXBlID0gJ2xvd3Bhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTQwMCwgbm93KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjE0LCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjEyKTtcbiAgICBvc2MuY29ubmVjdChmaWx0ZXIpLmNvbm5lY3QoZ2FpbikuY29ubmVjdChhLm91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xMyk7XG4gIH1cblxuICBwdWJsaWMgcGxheUFsYXJtKCk6IHZvaWQge1xuICAgIGNvbnN0IGEgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghYSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGEuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMjsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMTY7XG4gICAgICBjb25zdCBvc2MgPSBhLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gYS5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg2NDAsIHQpO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgzNDAsIHQgKyAwLjE0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI0LCB0KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCB0ICsgMC4xNSk7XG4gICAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KGEub3V0KTtcbiAgICAgIG9zYy5zdGFydCh0KTtcbiAgICAgIG9zYy5zdG9wKHQgKyAwLjE1NSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIHBsYXlEcm9uZUJ1enooKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFhKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gYS5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gYS5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBhLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTQ1LCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMTc1LCBub3cgKyAwLjEyKTtcbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wOSwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC4xNCk7XG4gICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChhLm91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4xNSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUdhZGdldChraW5kOiAnamFtbWVyJyB8ICdwcmlzbScgfCAnc2Nhbm5lcicpOiB2b2lkIHtcbiAgICBjb25zdCBhID0gdGhpcy5nZXRDdHgoKTtcbiAgICBpZiAoIWEpIHJldHVybjtcbiAgICBjb25zdCBub3cgPSBhLmN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBhLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGEuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICBpZiAoa2luZCA9PT0gJ2phbW1lcicpIHtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg5MjAsIG5vdyk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTQwLCBub3cgKyAwLjM0KTtcbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjI1LCBub3cpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMzYpO1xuICAgIH0gZWxzZSBpZiAoa2luZCA9PT0gJ3ByaXNtJykge1xuICAgICAgb3NjLnR5cGUgPSAndHJpYW5nbGUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgzNjAsIG5vdyk7XG4gICAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTE4MCwgbm93ICsgMC4yMik7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yMiwgbm93KTtcbiAgICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjI1KTtcbiAgICB9IGVsc2Uge1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDY2MCwgbm93KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgxMzIwLCBub3cgKyAwLjE2KTtcbiAgICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg4ODAsIG5vdyArIDAuMyk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yLCBub3cpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIG5vdyArIDAuMzIpO1xuICAgIH1cbiAgICBvc2MuY29ubmVjdChnYWluKS5jb25uZWN0KGEub3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjM4KTtcbiAgfVxuXG4gIHB1YmxpYyBwbGF5SmV3ZWxDb2xsZWN0KCk6IHZvaWQge1xuICAgIGNvbnN0IGEgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghYSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGEuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vdGVzID0gWzU4Ny4zMywgNzM5Ljk5LCA4ODAsIDExNzQuNjZdO1xuICAgIG5vdGVzLmZvckVhY2goKGYsIGkpID0+IHtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpICogMC4wNTU7XG4gICAgICBjb25zdCBvc2MgPSBhLmN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gYS5jdHguY3JlYXRlR2FpbigpO1xuICAgICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKGYsIHQpO1xuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMjIsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDEsIHQgKyAwLjMyKTtcbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pLmNvbm5lY3QoYS5vdXQpO1xuICAgICAgb3NjLnN0YXJ0KHQpO1xuICAgICAgb3NjLnN0b3AodCArIDAuMzQpO1xuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHBsYXlWYXVsdENsZWFyKCk6IHZvaWQge1xuICAgIGNvbnN0IGEgPSB0aGlzLmdldEN0eCgpO1xuICAgIGlmICghYSkgcmV0dXJuO1xuICAgIGNvbnN0IG5vdyA9IGEuY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vdGVzID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNSwgMTMxOC41XTtcbiAgICBub3Rlcy5mb3JFYWNoKChmLCBpKSA9PiB7XG4gICAgICBjb25zdCB0ID0gbm93ICsgaSAqIDAuMDc1O1xuICAgICAgY29uc3Qgb3NjID0gYS5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgICAgY29uc3QgZ2FpbiA9IGEuY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZiwgdCk7XG4gICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4yMiwgdCk7XG4gICAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgdCArIDAuNDUpO1xuICAgICAgb3NjLmNvbm5lY3QoZ2FpbikuY29ubmVjdChhLm91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC40OCk7XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgcGxheUZsb29yU2hpZnQoKTogdm9pZCB7XG4gICAgY29uc3QgYSA9IHRoaXMuZ2V0Q3R4KCk7XG4gICAgaWYgKCFhKSByZXR1cm47XG4gICAgY29uc3Qgbm93ID0gYS5jdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gYS5jdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBhLmN0eC5jcmVhdGVHYWluKCk7XG4gICAgb3NjLnR5cGUgPSAnc2F3dG9vdGgnO1xuICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTgwLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg0MjAsIG5vdyArIDAuMTgpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgxNDAsIG5vdyArIDAuNCk7XG4gICAgY29uc3QgZmlsdGVyID0gYS5jdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnbG93cGFzcyc7XG4gICAgZmlsdGVyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg5MDAsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMiwgbm93KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMSwgbm93ICsgMC40Mik7XG4gICAgb3NjLmNvbm5lY3QoZmlsdGVyKS5jb25uZWN0KGdhaW4pLmNvbm5lY3QoYS5vdXQpO1xuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuNDQpO1xuICB9XG59XG5cbmV4cG9ydCBjb25zdCB2YXVsdEF1ZGlvID0gbmV3IFZhdWx0QXVkaW9Db250cm9sbGVyKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgVkFVTFRfTEVWRUxTIH0gZnJvbSAnLi4vbGV2ZWxzJztcbmltcG9ydCB7IEh1ZENvbnRyb2xsZXIgfSBmcm9tICcuLi9odWQnO1xuaW1wb3J0IHsgdmF1bHRBdWRpbyB9IGZyb20gJy4uL3NmeCc7XG5pbXBvcnQgeyBiaW5kVmF1bHRBdXRvU2F2ZSwgbG9hZFZhdWx0UmVjb3JkcywgcGVyc2lzdFZhdWx0UmVjb3JkcyB9IGZyb20gJy4uL3N0b3JhZ2UnO1xuaW1wb3J0IHtcbiAgRU1JVFRFUl9NRVRBLFxuICB0eXBlIEZyZXF1ZW5jeSxcbiAgdHlwZSBHYW1lU2NyZWVuLFxuICB0eXBlIExldmVsQ29uZmlnLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmludGVyZmFjZSBHcmlkVGlsZSB7XG4gIGNvbDogbnVtYmVyO1xuICByb3c6IG51bWJlcjtcbiAgbnVtOiBudW1iZXI7XG4gIGlzR2FwOiBib29sZWFuO1xuICBpc0JyaWRnZWQ6IGJvb2xlYW47XG4gIGlzU3RhcnQ6IGJvb2xlYW47XG4gIGlzRXhpdDogYm9vbGVhbjtcbiAgaGFzSmV3ZWw6IGJvb2xlYW47XG4gIGpld2VsQ29sbGVjdGVkOiBib29sZWFuO1xuICBhbGFybUZsYXNoOiBudW1iZXI7XG4gIGdvb2RGbGFzaDogbnVtYmVyO1xuICBzd2FwRmxhc2g6IG51bWJlcjtcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBqZXdlbFNwcml0ZT86IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgYnJpZGdlU3ByaXRlPzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xufVxuXG5pbnRlcmZhY2UgU2VjdXJpdHlEcm9uZSB7XG4gIGNvbDogbnVtYmVyO1xuICByb3c6IG51bWJlcjtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHRhcmdldENvbDogbnVtYmVyO1xuICB0YXJnZXRSb3c6IG51bWJlcjtcbiAgbW92ZVByb2dyZXNzOiBudW1iZXI7XG4gIG1vdmVEdXJhdGlvbjogbnVtYmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgYnV6elRpbWVyOiBudW1iZXI7XG59XG5cbmNvbnN0IEdSSURfU0laRSA9IDEwO1xuY29uc3QgU0hJRlRfSU5URVJWQUwgPSA2MDtcbmNvbnN0IE1BWF9BQ1RJVkVfRU1JVFRFUlMgPSAyO1xuY29uc3QgTUFYX0xJVkVTID0gMztcblxuZXhwb3J0IGNsYXNzIFZhdWx0U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGh1ZCE6IEh1ZENvbnRyb2xsZXI7XG4gIHByaXZhdGUgYmdJbWFnZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBncmlkR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgbGFzZXJHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBmeEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuXG4gIHByaXZhdGUgdGlsZXM6IEdyaWRUaWxlW10gPSBbXTtcbiAgcHJpdmF0ZSBleGl0U3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBsYXllclNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBkcm9uZXM6IFNlY3VyaXR5RHJvbmVbXSA9IFtdO1xuXG4gIC8vIEJvYXJkIGxheW91dCBnZW9tZXRyeSAocmVjb21wdXRlZCBvbiByZXNpemUpXG4gIHByaXZhdGUgYm9hcmRYID0gMDtcbiAgcHJpdmF0ZSBib2FyZFkgPSAwO1xuICBwcml2YXRlIGJvYXJkU2l6ZSA9IDUwMDtcbiAgcHJpdmF0ZSB0aWxlU2l6ZSA9IDUwO1xuXG4gIC8vIEdhbWUgc3RhdGVcbiAgcHJpdmF0ZSBzY3JlZW46IEdhbWVTY3JlZW4gPSAndGl0bGUnO1xuICBwcml2YXRlIGxldmVsSW5kZXggPSAwO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBoaWdoU2NvcmUgPSAwO1xuICBwcml2YXRlIGhpZ2hlc3RWYXVsdENsZWFyZWQgPSAwO1xuICBwcml2YXRlIGxpdmVzID0gTUFYX0xJVkVTO1xuICBwcml2YXRlIHZhbGlkU3RlcHMgPSAwO1xuICBwcml2YXRlIHRvdGFsU3RlcHMgPSAwO1xuXG4gIHByaXZhdGUgYWN0aXZlRW1pdHRlcnM6IEZyZXF1ZW5jeVtdID0gW107XG4gIHByaXZhdGUgc2hpZnRUaW1lciA9IFNISUZUX0lOVEVSVkFMO1xuICBwcml2YXRlIGphbW1lclRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzY2FubmVyVGltZXIgPSAwO1xuICBwcml2YXRlIHNoaWZ0U2hpZWxkVGltZXIgPSAwO1xuICBwcml2YXRlIGludnVsblRpbWVyID0gMDtcbiAgcHJpdmF0ZSBzaW1UaW1lID0gMDtcblxuICBwcml2YXRlIGdhZGdldHMgPSB7IGphbW1lcjogMiwgcHJpc206IDIsIHNjYW5uZXI6IDIgfTtcblxuICAvLyBQbGF5ZXIgZ3JpZCAmIHNtb290aCBpbnRlcnBvbGF0aW9uIHN0YXRlXG4gIHByaXZhdGUgcGxheWVyQ29sID0gMDtcbiAgcHJpdmF0ZSBwbGF5ZXJSb3cgPSAwO1xuICBwcml2YXRlIHBsYXllckZyb21Db2wgPSAwO1xuICBwcml2YXRlIHBsYXllckZyb21Sb3cgPSAwO1xuICBwcml2YXRlIHBsYXllck1vdmVUID0gMTtcbiAgcHJpdmF0ZSBwbGF5ZXJIZWFkaW5nID0geyBkYzogMSwgZHI6IDAgfTtcbiAgcHJpdmF0ZSBwbGF5ZXJUYXJnZXRSb3QgPSAtTWF0aC5QSSAvIDI7XG4gIHByaXZhdGUgaW5wdXRDb29sZG93biA9IDA7XG4gIHByaXZhdGUgZ2FtZXBhZENvb2xkb3duID0gMDtcblxuICBwcml2YXRlIHBhdXNlZCA9IGZhbHNlO1xuICBwcml2YXRlIHVuc3Vic2NyaWJlQXV0b1NhdmU/OiAoKSA9PiB2b2lkO1xuICBwcml2YXRlIHJlc2l6ZUhhbmRsZXI/OiAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHZvaWQ7XG5cbiAgLy8gS2V5Ym9hcmQgcmVmZXJlbmNlc1xuICBwcml2YXRlIGN1cnNvcnM/OiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSB3YXNkPzoge1xuICAgIFc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgQTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBTOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIEQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdWYXVsdFNjZW5lJyB9KTtcbiAgfVxuXG4gIHB1YmxpYyBjcmVhdGUoKTogdm9pZCB7XG4gICAgdGhpcy5yZXNldFJ1bnRpbWVSZWZzKCk7XG5cbiAgICAvLyBCYWNrZ3JvdW5kIGltYWdlIChjb3Zlci1zY2FsZWQgaW4gbGF5b3V0Qm9hcmQpXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3ZhdWx0X2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIExheWVyZWQgZ3JhcGhpY3MgZm9yIGNyaXNwIGN5YmVyLWhlaXN0IGJsdWVwcmludCByZW5kZXJpbmdcbiAgICB0aGlzLmdyaWRHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5sYXNlckdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0KTtcbiAgICB0aGlzLmZ4R3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDkpO1xuXG4gICAgLy8gRXhpdCBwb3J0YWwgc3ByaXRlXG4gICAgdGhpcy5leGl0U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2V4aXRfcG9ydGFsJykuc2V0RGVwdGgoNSkuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIC8vIFBsYXllciB0ZXN0ZXIgc3ByaXRlXG4gICAgdGhpcy5wbGF5ZXJTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndGVzdGVyJykuc2V0RGVwdGgoOCkuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIC8vIEhVRCBjb250cm9sbGVyXG4gICAgdGhpcy5odWQgPSBuZXcgSHVkQ29udHJvbGxlcih7XG4gICAgICBvblN0YXJ0OiAoKSA9PiB0aGlzLnN0YXJ0TmV3SGVpc3QoKSxcbiAgICAgIG9uUmVzdGFydDogKCkgPT4gdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4LCBmYWxzZSksXG4gICAgICBvbk5leHRMZXZlbDogKCkgPT4gdGhpcy5hZHZhbmNlTGV2ZWwoKSxcbiAgICAgIG9uVG9nZ2xlRW1pdHRlcjogKGZyZXEpID0+IHRoaXMudG9nZ2xlRW1pdHRlcihmcmVxKSxcbiAgICAgIG9uVXNlR2FkZ2V0OiAoZ2FkZ2V0KSA9PiB0aGlzLnVzZUdhZGdldChnYWRnZXQpLFxuICAgICAgb25Ub2dnbGVNdXRlOiAoKSA9PiB7XG4gICAgICAgIHZhdWx0QXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgcmV0dXJuIHZhdWx0QXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgfSxcbiAgICB9KTtcblxuICAgIC8vIExvYWQgcGVyc2lzdGVudCByZWNvcmRzXG4gICAgdm9pZCBsb2FkVmF1bHRSZWNvcmRzKCkudGhlbigocmVjKSA9PiB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IE1hdGgubWF4KHRoaXMuaGlnaFNjb3JlLCByZWMuaGlnaFNjb3JlKTtcbiAgICAgIHRoaXMuaGlnaGVzdFZhdWx0Q2xlYXJlZCA9IE1hdGgubWF4KHRoaXMuaGlnaGVzdFZhdWx0Q2xlYXJlZCwgcmVjLmhpZ2hlc3RWYXVsdENsZWFyZWQpO1xuICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUgPSBiaW5kVmF1bHRBdXRvU2F2ZSgoKSA9PiAoe1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgaGlnaGVzdFZhdWx0Q2xlYXJlZDogdGhpcy5oaWdoZXN0VmF1bHRDbGVhcmVkLFxuICAgIH0pKTtcblxuICAgIC8vIEJpbmQga2V5Ym9hcmQgJiBwb2ludGVyXG4gICAgdGhpcy5iaW5kSW5wdXRzKCk7XG5cbiAgICAvLyBSZXNwb25zaXZlIGxheW91dFxuICAgIHRoaXMubGF5b3V0Qm9hcmQoKTtcbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoKSA9PiB7XG4gICAgICB0aGlzLmxheW91dEJvYXJkKCk7XG4gICAgICB0aGlzLnJlcG9zaXRpb25BbGxFbnRpdGllcygpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcblxuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMucmVzaXplSGFuZGxlcikge1xuICAgICAgICB0aGlzLnNjYWxlLm9mZigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnVuc3Vic2NyaWJlQXV0b1NhdmUpIHtcbiAgICAgICAgdGhpcy51bnN1YnNjcmliZUF1dG9TYXZlKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBCdWlsZCBpbml0aWFsIHZhdWx0IGluIGxpdmUgYmFja2dyb3VuZCBiZWhpbmQgdGl0bGUgb3ZlcmxheVxuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLmxvYWRMZXZlbCgwLCB0cnVlKTtcbiAgICB0aGlzLnJlZ2lzdGVyV2luZG93SGFuZGxlKCk7XG4gIH1cblxuICBwcml2YXRlIHJlc2V0UnVudGltZVJlZnMoKTogdm9pZCB7XG4gICAgdGhpcy50aWxlcyA9IFtdO1xuICAgIHRoaXMuZHJvbmVzID0gW107XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMubGV2ZWxJbmRleCA9IDA7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IE1BWF9MSVZFUztcbiAgICB0aGlzLnZhbGlkU3RlcHMgPSAwO1xuICAgIHRoaXMudG90YWxTdGVwcyA9IDA7XG4gICAgdGhpcy5zaGlmdFRpbWVyID0gU0hJRlRfSU5URVJWQUw7XG4gICAgdGhpcy5qYW1tZXJUaW1lciA9IDA7XG4gICAgdGhpcy5zY2FubmVyVGltZXIgPSAwO1xuICAgIHRoaXMuc2hpZnRTaGllbGRUaW1lciA9IDA7XG4gICAgdGhpcy5pbnZ1bG5UaW1lciA9IDA7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgfVxuXG4gIHByaXZhdGUgYmluZElucHV0cygpOiB2b2lkIHtcbiAgICBjb25zdCBrYiA9IHRoaXMuaW5wdXQua2V5Ym9hcmQ7XG4gICAgaWYgKGtiKSB7XG4gICAgICB0aGlzLmN1cnNvcnMgPSBrYi5jcmVhdGVDdXJzb3JLZXlzKCk7XG4gICAgICB0aGlzLndhc2QgPSB7XG4gICAgICAgIFc6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVyksXG4gICAgICAgIEE6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICAgIFM6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUyksXG4gICAgICAgIEQ6IGtiLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRCksXG4gICAgICB9O1xuXG4gICAgICBrYi5vbigna2V5ZG93bicsIChldjogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScgJiYgKGV2LmNvZGUgPT09ICdFbnRlcicgfHwgZXYuY29kZSA9PT0gJ1NwYWNlJykpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0TmV3SGVpc3QoKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcblxuICAgICAgICAvLyBOdW1iZXIga2V5cyAxLi43IHRvZ2dsZSBhdmFpbGFibGUgZW1pdHRlcnNcbiAgICAgICAgaWYgKGV2LmtleSA+PSAnMScgJiYgZXYua2V5IDw9ICc3Jykge1xuICAgICAgICAgIGNvbnN0IGlkeCA9IE51bWJlcihldi5rZXkpIC0gMTtcbiAgICAgICAgICBjb25zdCBsZXZlbCA9IHRoaXMuY3VycmVudExldmVsKCk7XG4gICAgICAgICAgaWYgKGlkeCA8IGxldmVsLmF2YWlsYWJsZUVtaXR0ZXJzLmxlbmd0aCkge1xuICAgICAgICAgICAgdGhpcy50b2dnbGVFbWl0dGVyKGxldmVsLmF2YWlsYWJsZUVtaXR0ZXJzW2lkeF0pO1xuICAgICAgICAgIH1cbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cblxuICAgICAgICBpZiAoZXYuY29kZSA9PT0gJ0tleVEnKSB0aGlzLnVzZUdhZGdldCgnamFtbWVyJyk7XG4gICAgICAgIGVsc2UgaWYgKGV2LmNvZGUgPT09ICdLZXlFJykgdGhpcy51c2VHYWRnZXQoJ3ByaXNtJyk7XG4gICAgICAgIGVsc2UgaWYgKGV2LmNvZGUgPT09ICdLZXlSJykgdGhpcy51c2VHYWRnZXQoJ3NjYW5uZXInKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIERpcmVjdCB0YXAvY2xpY2sgb24gZ3JpZCB0aWxlc1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB2YXVsdEF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgICBjb25zdCBjb2wgPSBNYXRoLmZsb29yKChwb2ludGVyLnggLSB0aGlzLmJvYXJkWCkgLyB0aGlzLnRpbGVTaXplKTtcbiAgICAgIGNvbnN0IHJvdyA9IE1hdGguZmxvb3IoKHBvaW50ZXIueSAtIHRoaXMuYm9hcmRZKSAvIHRoaXMudGlsZVNpemUpO1xuICAgICAgaWYgKGNvbCA8IDAgfHwgY29sID49IEdSSURfU0laRSB8fCByb3cgPCAwIHx8IHJvdyA+PSBHUklEX1NJWkUpIHJldHVybjtcblxuICAgICAgY29uc3QgZGMgPSBjb2wgLSB0aGlzLnBsYXllckNvbDtcbiAgICAgIGNvbnN0IGRyID0gcm93IC0gdGhpcy5wbGF5ZXJSb3c7XG4gICAgICBpZiAoZGMgPT09IDAgJiYgZHIgPT09IDApIHJldHVybjtcblxuICAgICAgLy8gQWRqYWNlbnQgb3J0aG9nb25hbCBjbGlja1xuICAgICAgaWYgKE1hdGguYWJzKGRjKSArIE1hdGguYWJzKGRyKSA9PT0gMSkge1xuICAgICAgICBjb25zdCB0YXJnZXRUaWxlID0gdGhpcy5nZXRUaWxlKGNvbCwgcm93KTtcbiAgICAgICAgaWYgKHRhcmdldFRpbGUgJiYgdGFyZ2V0VGlsZS5pc0dhcCAmJiAhdGFyZ2V0VGlsZS5pc0JyaWRnZWQgJiYgdGhpcy5nYWRnZXRzLnByaXNtID4gMCkge1xuICAgICAgICAgIHRoaXMuYnJpZGdlVGlsZSh0YXJnZXRUaWxlKTtcbiAgICAgICAgICByZXR1cm47XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zdGVwRGlyZWN0aW9uKGRjLCBkcik7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cblxuICAgICAgLy8gQ2xpY2sgZnVydGhlciBhd2F5OiBzdGVwIG9uZSB0aWxlIGFsb25nIGRvbWluYW50IGF4aXMgdG93YXJkIHRhcFxuICAgICAgaWYgKE1hdGguYWJzKGRjKSA+PSBNYXRoLmFicyhkcikpIHtcbiAgICAgICAgdGhpcy5zdGVwRGlyZWN0aW9uKE1hdGguc2lnbihkYyksIDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zdGVwRGlyZWN0aW9uKDAsIE1hdGguc2lnbihkcikpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBjdXJyZW50TGV2ZWwoKTogTGV2ZWxDb25maWcge1xuICAgIHJldHVybiBWQVVMVF9MRVZFTFNbdGhpcy5sZXZlbEluZGV4XSA/PyBWQVVMVF9MRVZFTFNbMF07XG4gIH1cblxuICBwdWJsaWMgc3RhcnROZXdIZWlzdCgpOiB2b2lkIHtcbiAgICB2YXVsdEF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5saXZlcyA9IE1BWF9MSVZFUztcbiAgICB0aGlzLnZhbGlkU3RlcHMgPSAwO1xuICAgIHRoaXMudG90YWxTdGVwcyA9IDA7XG4gICAgdGhpcy5sZXZlbEluZGV4ID0gMDtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLmxvYWRMZXZlbCgwLCBmYWxzZSk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBwcml2YXRlIGFkdmFuY2VMZXZlbCgpOiB2b2lkIHtcbiAgICB2YXVsdEF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgaWYgKHRoaXMubGV2ZWxJbmRleCArIDEgPCBWQVVMVF9MRVZFTFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLmxldmVsSW5kZXggKz0gMTtcbiAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1pbihNQVhfTElWRVMsIHRoaXMubGl2ZXMgKyAxKTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgICAgdGhpcy5sb2FkTGV2ZWwodGhpcy5sZXZlbEluZGV4LCBmYWxzZSk7XG4gICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zdGFydE5ld0hlaXN0KCk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIGxvYWRMZXZlbChpbmRleDogbnVtYmVyLCBrZWVwVGl0bGVTY3JlZW46IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsSW5kZXggPSBQaGFzZXIuTWF0aC5DbGFtcChpbmRleCwgMCwgVkFVTFRfTEVWRUxTLmxlbmd0aCAtIDEpO1xuICAgIGNvbnN0IGxldmVsID0gdGhpcy5jdXJyZW50TGV2ZWwoKTtcblxuICAgIC8vIENsZWFuIHByZXZpb3VzIHRpbGUgbGFiZWxzL3Nwcml0ZXMgYW5kIGRyb25lc1xuICAgIHRoaXMudGlsZXMuZm9yRWFjaCgodCkgPT4ge1xuICAgICAgdC5sYWJlbC5kZXN0cm95KCk7XG4gICAgICB0Lmpld2VsU3ByaXRlPy5kZXN0cm95KCk7XG4gICAgICB0LmJyaWRnZVNwcml0ZT8uZGVzdHJveSgpO1xuICAgIH0pO1xuICAgIHRoaXMudGlsZXMgPSBbXTtcblxuICAgIHRoaXMuZHJvbmVzLmZvckVhY2goKGQpID0+IGQuc3ByaXRlLmRlc3Ryb3koKSk7XG4gICAgdGhpcy5kcm9uZXMgPSBbXTtcblxuICAgIGlmICgha2VlcFRpdGxlU2NyZWVuKSB7XG4gICAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB9XG5cbiAgICB0aGlzLmFjdGl2ZUVtaXR0ZXJzID0gWy4uLmxldmVsLmluaXRpYWxFbWl0dGVyc107XG4gICAgdGhpcy5zaGlmdFRpbWVyID0gU0hJRlRfSU5URVJWQUw7XG4gICAgdGhpcy5qYW1tZXJUaW1lciA9IDA7XG4gICAgdGhpcy5zY2FubmVyVGltZXIgPSAwO1xuICAgIHRoaXMuc2hpZnRTaGllbGRUaW1lciA9IDA7XG4gICAgdGhpcy5pbnZ1bG5UaW1lciA9IDA7XG4gICAgdGhpcy5nYWRnZXRzID0geyAuLi5sZXZlbC5nYWRnZXRzIH07XG5cbiAgICBjb25zdCBnYXBTZXQgPSBuZXcgU2V0KGxldmVsLmdhcE51bWJlcnMpO1xuICAgIGNvbnN0IGpld2VsU2V0ID0gbmV3IFNldChsZXZlbC5qZXdlbE51bWJlcnMpO1xuXG4gICAgLy8gQnVpbGQgMTB4MTAgZ3JpZCAoMS4uMTAwKVxuICAgIGZvciAobGV0IHIgPSAwOyByIDwgR1JJRF9TSVpFOyByKyspIHtcbiAgICAgIGZvciAobGV0IGMgPSAwOyBjIDwgR1JJRF9TSVpFOyBjKyspIHtcbiAgICAgICAgY29uc3QgbnVtID0gciAqIEdSSURfU0laRSArIGMgKyAxO1xuICAgICAgICBjb25zdCBpc1N0YXJ0ID0gbnVtID09PSBsZXZlbC5zdGFydE51bWJlcjtcbiAgICAgICAgY29uc3QgaXNFeGl0ID0gbnVtID09PSBsZXZlbC5leGl0TnVtYmVyO1xuICAgICAgICBjb25zdCBoYXNKZXdlbCA9IGpld2VsU2V0LmhhcyhudW0pO1xuICAgICAgICBjb25zdCBpc0dhcCA9IGdhcFNldC5oYXMobnVtKSAmJiAhaXNTdGFydCAmJiAhaXNFeGl0ICYmICFoYXNKZXdlbDtcblxuICAgICAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAgICAgLnRleHQoMCwgMCwgU3RyaW5nKG51bSksIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgICBmb250U2l6ZTogJzE1cHgnLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgICBjb2xvcjogJyNjOGRlZjYnLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgICAuc2V0RGVwdGgoNik7XG5cbiAgICAgICAgbGV0IGpld2VsU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2UgfCB1bmRlZmluZWQ7XG4gICAgICAgIGlmIChoYXNKZXdlbCkge1xuICAgICAgICAgIGpld2VsU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ2pld2VsJykuc2V0RGVwdGgoNykuc2V0T3JpZ2luKDAuNSwgMC41KTtcbiAgICAgICAgfVxuXG4gICAgICAgIGlmIChpc1N0YXJ0KSB7XG4gICAgICAgICAgdGhpcy5wbGF5ZXJDb2wgPSBjO1xuICAgICAgICAgIHRoaXMucGxheWVyUm93ID0gcjtcbiAgICAgICAgICB0aGlzLnBsYXllckZyb21Db2wgPSBjO1xuICAgICAgICAgIHRoaXMucGxheWVyRnJvbVJvdyA9IHI7XG4gICAgICAgICAgdGhpcy5wbGF5ZXJNb3ZlVCA9IDE7XG4gICAgICAgIH1cblxuICAgICAgICB0aGlzLnRpbGVzLnB1c2goe1xuICAgICAgICAgIGNvbDogYyxcbiAgICAgICAgICByb3c6IHIsXG4gICAgICAgICAgbnVtLFxuICAgICAgICAgIGlzR2FwLFxuICAgICAgICAgIGlzQnJpZGdlZDogZmFsc2UsXG4gICAgICAgICAgaXNTdGFydCxcbiAgICAgICAgICBpc0V4aXQsXG4gICAgICAgICAgaGFzSmV3ZWwsXG4gICAgICAgICAgamV3ZWxDb2xsZWN0ZWQ6IGZhbHNlLFxuICAgICAgICAgIGFsYXJtRmxhc2g6IDAsXG4gICAgICAgICAgZ29vZEZsYXNoOiAwLFxuICAgICAgICAgIHN3YXBGbGFzaDogMCxcbiAgICAgICAgICBsYWJlbCxcbiAgICAgICAgICBqZXdlbFNwcml0ZSxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gU3Bhd24gaW5pdGlhbCBwYXRyb2wgZHJvbmVzIGZvciBoaWdoZXIgdmF1bHRzXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBsZXZlbC5pbml0aWFsRHJvbmVzOyBpKyspIHtcbiAgICAgIGNvbnN0IHNwYXduQ29sID0gaSAlIDIgPT09IDAgPyBHUklEX1NJWkUgLSAxIDogMDtcbiAgICAgIGNvbnN0IHNwYXduUm93ID0gaSAlIDIgPT09IDAgPyBHUklEX1NJWkUgLSAxIDogR1JJRF9TSVpFIC0gMTtcbiAgICAgIHRoaXMuc3Bhd25Ecm9uZShzcGF3bkNvbCwgc3Bhd25Sb3cpO1xuICAgIH1cblxuICAgIHRoaXMubGF5b3V0Qm9hcmQoKTtcbiAgICB0aGlzLnJlcG9zaXRpb25BbGxFbnRpdGllcygpO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsYXlvdXRCb2FyZCgpOiB2b2lkIHtcbiAgICBjb25zdCB3ID0gdGhpcy5zY2FsZS53aWR0aDtcbiAgICBjb25zdCBoID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICAvLyBDb3Zlci1zY2FsZSBiYWNrZ3JvdW5kXG4gICAgaWYgKHRoaXMuYmdJbWFnZSkge1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHcgLyAyLCBoIC8gMik7XG4gICAgICBjb25zdCB0ZXhXID0gdGhpcy5iZ0ltYWdlLndpZHRoIHx8IDIwNDg7XG4gICAgICBjb25zdCB0ZXhIID0gdGhpcy5iZ0ltYWdlLmhlaWdodCB8fCAxMDI0O1xuICAgICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHcgLyB0ZXhXLCBoIC8gdGV4SCk7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0U2NhbGUoYmdTY2FsZSk7XG4gICAgfVxuXG4gICAgY29uc3QgY29tcGFjdCA9IGggPD0gNDgwIHx8IHcgPD0gOTAwO1xuICAgIGNvbnN0IHRvcFNhZmUgPSBjb21wYWN0ID8gNTIgOiA2ODtcbiAgICBjb25zdCBib3R0b21TYWZlID0gY29tcGFjdCA/IDM4IDogNTQ7XG4gICAgY29uc3QgcmlnaHRTYWZlID0gY29tcGFjdCA/IDIwMCA6IDIzODtcbiAgICBjb25zdCBsZWZ0U2FmZSA9IGNvbXBhY3QgPyAxNiA6IDI4O1xuICAgIGNvbnN0IGVtaXR0ZXJSaW0gPSBjb21wYWN0ID8gMjIgOiAzMDtcblxuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDE4MCwgdyAtIGxlZnRTYWZlIC0gcmlnaHRTYWZlIC0gZW1pdHRlclJpbSk7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMTgwLCBoIC0gdG9wU2FmZSAtIGJvdHRvbVNhZmUgLSBlbWl0dGVyUmltKTtcblxuICAgIHRoaXMuYm9hcmRTaXplID0gTWF0aC5mbG9vcihNYXRoLm1pbihhdmFpbFcsIGF2YWlsSCkpO1xuICAgIHRoaXMudGlsZVNpemUgPSB0aGlzLmJvYXJkU2l6ZSAvIEdSSURfU0laRTtcblxuICAgIGNvbnN0IGNlbnRlckFyZWFXID0gdyAtIGxlZnRTYWZlIC0gcmlnaHRTYWZlO1xuICAgIHRoaXMuYm9hcmRYID0gTWF0aC5mbG9vcihsZWZ0U2FmZSArIChjZW50ZXJBcmVhVyAtIHRoaXMuYm9hcmRTaXplKSAvIDIgKyBlbWl0dGVyUmltICogMC4zNSk7XG4gICAgdGhpcy5ib2FyZFkgPSBNYXRoLmZsb29yKHRvcFNhZmUgKyAoaCAtIHRvcFNhZmUgLSBib3R0b21TYWZlIC0gdGhpcy5ib2FyZFNpemUpIC8gMiArIGVtaXR0ZXJSaW0gKiAwLjI1KTtcbiAgfVxuXG4gIHByaXZhdGUgdGlsZUNlbnRlcihjb2w6IG51bWJlciwgcm93OiBudW1iZXIpOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIHJldHVybiB7XG4gICAgICB4OiB0aGlzLmJvYXJkWCArIChjb2wgKyAwLjUpICogdGhpcy50aWxlU2l6ZSxcbiAgICAgIHk6IHRoaXMuYm9hcmRZICsgKHJvdyArIDAuNSkgKiB0aGlzLnRpbGVTaXplLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlcG9zaXRpb25BbGxFbnRpdGllcygpOiB2b2lkIHtcbiAgICBjb25zdCBmb250UHggPSBNYXRoLm1heCgxMCwgTWF0aC5mbG9vcih0aGlzLnRpbGVTaXplICogMC4zNCkpO1xuICAgIGNvbnN0IHNwcml0ZUZpdCA9ICh0aGlzLnRpbGVTaXplICogMC43OCkgLyAyNTY7XG5cbiAgICBmb3IgKGNvbnN0IHRpbGUgb2YgdGhpcy50aWxlcykge1xuICAgICAgY29uc3QgcG9zID0gdGhpcy50aWxlQ2VudGVyKHRpbGUuY29sLCB0aWxlLnJvdyk7XG4gICAgICBjb25zdCBoYXNDZW50ZXJJY29uID0gKHRpbGUuaGFzSmV3ZWwgJiYgIXRpbGUuamV3ZWxDb2xsZWN0ZWQpIHx8IHRpbGUuaXNFeGl0O1xuICAgICAgdGlsZS5sYWJlbC5zZXRGb250U2l6ZShgJHtoYXNDZW50ZXJJY29uID8gTWF0aC5tYXgoOSwgTWF0aC5mbG9vcihmb250UHggKiAwLjc4KSkgOiBmb250UHh9cHhgKTtcbiAgICAgIHRpbGUubGFiZWwuc2V0U3Ryb2tlKCcjMDYwYzE4JywgaGFzQ2VudGVySWNvbiA/IDQgOiAwKTtcbiAgICAgIHRpbGUubGFiZWwuc2V0RGVwdGgoaGFzQ2VudGVySWNvbiA/IDggOiA2KTtcbiAgICAgIGlmIChoYXNDZW50ZXJJY29uKSB7XG4gICAgICAgIHRpbGUubGFiZWwuc2V0T3JpZ2luKDAsIDApO1xuICAgICAgICB0aWxlLmxhYmVsLnNldFBvc2l0aW9uKFxuICAgICAgICAgIHRoaXMuYm9hcmRYICsgdGlsZS5jb2wgKiB0aGlzLnRpbGVTaXplICsgTWF0aC5tYXgoMywgdGhpcy50aWxlU2l6ZSAqIDAuMDkpLFxuICAgICAgICAgIHRoaXMuYm9hcmRZICsgdGlsZS5yb3cgKiB0aGlzLnRpbGVTaXplICsgTWF0aC5tYXgoMiwgdGhpcy50aWxlU2l6ZSAqIDAuMDYpLFxuICAgICAgICApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGlsZS5sYWJlbC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgICB0aWxlLmxhYmVsLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSk7XG4gICAgICB9XG4gICAgICB0aWxlLmxhYmVsLnNldFZpc2libGUoIXRpbGUuaXNHYXAgfHwgdGlsZS5pc0JyaWRnZWQpO1xuXG4gICAgICBpZiAodGlsZS5qZXdlbFNwcml0ZSkge1xuICAgICAgICB0aWxlLmpld2VsU3ByaXRlLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSk7XG4gICAgICAgIHRpbGUuamV3ZWxTcHJpdGUuc2V0U2NhbGUoc3ByaXRlRml0ICogMC44NCk7XG4gICAgICAgIHRpbGUuamV3ZWxTcHJpdGUuc2V0VmlzaWJsZSh0aWxlLmhhc0pld2VsICYmICF0aWxlLmpld2VsQ29sbGVjdGVkKTtcbiAgICAgIH1cblxuICAgICAgaWYgKHRpbGUuYnJpZGdlU3ByaXRlKSB7XG4gICAgICAgIHRpbGUuYnJpZGdlU3ByaXRlLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSk7XG4gICAgICAgIHRpbGUuYnJpZGdlU3ByaXRlLnNldFNjYWxlKCh0aGlzLnRpbGVTaXplICogMC45MikgLyAyNTYpO1xuICAgICAgfVxuXG4gICAgICBpZiAodGlsZS5pc0V4aXQpIHtcbiAgICAgICAgdGhpcy5leGl0U3ByaXRlLnNldFBvc2l0aW9uKHBvcy54LCBwb3MueSk7XG4gICAgICAgIHRoaXMuZXhpdFNwcml0ZS5zZXRTY2FsZShzcHJpdGVGaXQgKiAwLjk2KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBQbGF5ZXIgc2NhbGUgJiBwb3NpdGlvblxuICAgIGNvbnN0IHBQb3MgPSB0aGlzLmdldEludGVycG9sYXRlZFBsYXllclBvcygpO1xuICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFBvc2l0aW9uKHBQb3MueCwgcFBvcy55KTtcbiAgICB0aGlzLnBsYXllclNwcml0ZS5zZXRTY2FsZShzcHJpdGVGaXQgKiAwLjk1KTtcblxuICAgIC8vIERyb25lc1xuICAgIGZvciAoY29uc3QgZCBvZiB0aGlzLmRyb25lcykge1xuICAgICAgY29uc3QgZnJvbSA9IHRoaXMudGlsZUNlbnRlcihkLmNvbCwgZC5yb3cpO1xuICAgICAgY29uc3QgdG8gPSB0aGlzLnRpbGVDZW50ZXIoZC50YXJnZXRDb2wsIGQudGFyZ2V0Um93KTtcbiAgICAgIGQueCA9IFBoYXNlci5NYXRoLkxpbmVhcihmcm9tLngsIHRvLngsIGQubW92ZVByb2dyZXNzKTtcbiAgICAgIGQueSA9IFBoYXNlci5NYXRoLkxpbmVhcihmcm9tLnksIHRvLnksIGQubW92ZVByb2dyZXNzKTtcbiAgICAgIGQuc3ByaXRlLnNldFBvc2l0aW9uKGQueCwgZC55KTtcbiAgICAgIGQuc3ByaXRlLnNldFNjYWxlKHNwcml0ZUZpdCAqIDAuOSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBnZXRJbnRlcnBvbGF0ZWRQbGF5ZXJQb3MoKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICBjb25zdCBmcm9tID0gdGhpcy50aWxlQ2VudGVyKHRoaXMucGxheWVyRnJvbUNvbCwgdGhpcy5wbGF5ZXJGcm9tUm93KTtcbiAgICBjb25zdCB0byA9IHRoaXMudGlsZUNlbnRlcih0aGlzLnBsYXllckNvbCwgdGhpcy5wbGF5ZXJSb3cpO1xuICAgIGNvbnN0IHQgPSBQaGFzZXIuTWF0aC5FYXNpbmcuQ3ViaWMuT3V0KFBoYXNlci5NYXRoLkNsYW1wKHRoaXMucGxheWVyTW92ZVQsIDAsIDEpKTtcbiAgICByZXR1cm4ge1xuICAgICAgeDogUGhhc2VyLk1hdGguTGluZWFyKGZyb20ueCwgdG8ueCwgdCksXG4gICAgICB5OiBQaGFzZXIuTWF0aC5MaW5lYXIoZnJvbS55LCB0by55LCB0KSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRUaWxlKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IEdyaWRUaWxlIHwgdW5kZWZpbmVkIHtcbiAgICBpZiAoY29sIDwgMCB8fCBjb2wgPj0gR1JJRF9TSVpFIHx8IHJvdyA8IDAgfHwgcm93ID49IEdSSURfU0laRSkgcmV0dXJuIHVuZGVmaW5lZDtcbiAgICByZXR1cm4gdGhpcy50aWxlc1tyb3cgKiBHUklEX1NJWkUgKyBjb2xdO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRNYXRjaGluZ0VtaXR0ZXJzKG51bTogbnVtYmVyKTogRnJlcXVlbmN5W10ge1xuICAgIHJldHVybiB0aGlzLmFjdGl2ZUVtaXR0ZXJzLmZpbHRlcigoZikgPT4gbnVtICUgZiA9PT0gMCk7XG4gIH1cblxuICBwcml2YXRlIGlzRXhpdFVubG9ja2VkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLnRpbGVzLmV2ZXJ5KCh0KSA9PiAhdC5oYXNKZXdlbCB8fCB0Lmpld2VsQ29sbGVjdGVkKTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVFbWl0dGVyKGZyZXE6IEZyZXF1ZW5jeSk6IHZvaWQge1xuICAgIHZhdWx0QXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCBsZXZlbCA9IHRoaXMuY3VycmVudExldmVsKCk7XG4gICAgaWYgKCFsZXZlbC5hdmFpbGFibGVFbWl0dGVycy5pbmNsdWRlcyhmcmVxKSkgcmV0dXJuO1xuXG4gICAgY29uc3QgaWR4ID0gdGhpcy5hY3RpdmVFbWl0dGVycy5pbmRleE9mKGZyZXEpO1xuICAgIGlmIChpZHggPj0gMCkge1xuICAgICAgdGhpcy5hY3RpdmVFbWl0dGVycy5zcGxpY2UoaWR4LCAxKTtcbiAgICAgIHZhdWx0QXVkaW8ucGxheUVtaXR0ZXJUb2dnbGUoZmFsc2UsIGZyZXEpO1xuICAgIH0gZWxzZSB7XG4gICAgICBpZiAodGhpcy5hY3RpdmVFbWl0dGVycy5sZW5ndGggPj0gTUFYX0FDVElWRV9FTUlUVEVSUykge1xuICAgICAgICB0aGlzLmFjdGl2ZUVtaXR0ZXJzLnNoaWZ0KCk7XG4gICAgICB9XG4gICAgICB0aGlzLmFjdGl2ZUVtaXR0ZXJzLnB1c2goZnJlcSk7XG4gICAgICB2YXVsdEF1ZGlvLnBsYXlFbWl0dGVyVG9nZ2xlKHRydWUsIGZyZXEpO1xuICAgIH1cblxuICAgIC8vIENoZWNrIGlmIHBsYXllciBpcyBjdXJyZW50bHkgc3RhbmRpbmcgb24gYW4gdW5jb2xsZWN0ZWQgamV3ZWwgdGhhdCBqdXN0IGJlY2FtZSB1bmxvY2tlZCFcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykge1xuICAgICAgY29uc3QgY3VycmVudFRpbGUgPSB0aGlzLmdldFRpbGUodGhpcy5wbGF5ZXJDb2wsIHRoaXMucGxheWVyUm93KTtcbiAgICAgIGlmIChjdXJyZW50VGlsZSAmJiBjdXJyZW50VGlsZS5oYXNKZXdlbCAmJiAhY3VycmVudFRpbGUuamV3ZWxDb2xsZWN0ZWQpIHtcbiAgICAgICAgaWYgKHRoaXMuZ2V0TWF0Y2hpbmdFbWl0dGVycyhjdXJyZW50VGlsZS5udW0pLmxlbmd0aCA+PSAyKSB7XG4gICAgICAgICAgdGhpcy5jb2xsZWN0SmV3ZWwoY3VycmVudFRpbGUpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gIH1cblxuICBwdWJsaWMgdXNlR2FkZ2V0KGdhZGdldDogJ2phbW1lcicgfCAncHJpc20nIHwgJ3NjYW5uZXInKTogYm9vbGVhbiB7XG4gICAgdmF1bHRBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm4gZmFsc2U7XG5cbiAgICBpZiAoZ2FkZ2V0ID09PSAnamFtbWVyJykge1xuICAgICAgaWYgKHRoaXMuZ2FkZ2V0cy5qYW1tZXIgPD0gMCkgcmV0dXJuIGZhbHNlO1xuICAgICAgdGhpcy5nYWRnZXRzLmphbW1lciAtPSAxO1xuICAgICAgdGhpcy5qYW1tZXJUaW1lciA9IDYuMDtcbiAgICAgIHZhdWx0QXVkaW8ucGxheUdhZGdldCgnamFtbWVyJyk7XG4gICAgICB0aGlzLnNwYXduRmxvYXRUZXh0KHRoaXMucGxheWVyU3ByaXRlLngsIHRoaXMucGxheWVyU3ByaXRlLnkgLSAxOCwgJ0pBTU1FUiBBQ1RJVkUgKDZzKScsICcjMzhlOGZmJyk7XG4gICAgICB0aGlzLnN5bmNIdWQoKTtcbiAgICAgIHJldHVybiB0cnVlO1xuICAgIH1cblxuICAgIGlmIChnYWRnZXQgPT09ICdzY2FubmVyJykge1xuICAgICAgaWYgKHRoaXMuZ2FkZ2V0cy5zY2FubmVyIDw9IDApIHJldHVybiBmYWxzZTtcbiAgICAgIHRoaXMuZ2FkZ2V0cy5zY2FubmVyIC09IDE7XG4gICAgICB0aGlzLnNjYW5uZXJUaW1lciA9IDYuNTtcbiAgICAgIHZhdWx0QXVkaW8ucGxheUdhZGdldCgnc2Nhbm5lcicpO1xuICAgICAgdGhpcy5zcGF3bkZsb2F0VGV4dCh0aGlzLnBsYXllclNwcml0ZS54LCB0aGlzLnBsYXllclNwcml0ZS55IC0gMTgsICdDT01NT04gTVVMVElQTEVTIFNDQU5ORUQnLCAnI2ZmZDE2NicpO1xuICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgICByZXR1cm4gdHJ1ZTtcbiAgICB9XG5cbiAgICBpZiAoZ2FkZ2V0ID09PSAncHJpc20nKSB7XG4gICAgICBpZiAodGhpcy5nYWRnZXRzLnByaXNtIDw9IDApIHJldHVybiBmYWxzZTtcbiAgICAgIC8vIFByaW9yaXRpemUgZ2FwIGluIGZhY2luZyBkaXJlY3Rpb24sIHRoZW4gYW55IG9ydGhvZ29uYWwgbmVpZ2hib3IgZ2FwXG4gICAgICBjb25zdCBjYW5kaWRhdGVzOiBBcnJheTx7IGRjOiBudW1iZXI7IGRyOiBudW1iZXIgfT4gPSBbXG4gICAgICAgIHRoaXMucGxheWVySGVhZGluZyxcbiAgICAgICAgeyBkYzogMSwgZHI6IDAgfSxcbiAgICAgICAgeyBkYzogLTEsIGRyOiAwIH0sXG4gICAgICAgIHsgZGM6IDAsIGRyOiAxIH0sXG4gICAgICAgIHsgZGM6IDAsIGRyOiAtMSB9LFxuICAgICAgXTtcbiAgICAgIGZvciAoY29uc3QgZGlyIG9mIGNhbmRpZGF0ZXMpIHtcbiAgICAgICAgY29uc3QgYWRqID0gdGhpcy5nZXRUaWxlKHRoaXMucGxheWVyQ29sICsgZGlyLmRjLCB0aGlzLnBsYXllclJvdyArIGRpci5kcik7XG4gICAgICAgIGlmIChhZGogJiYgYWRqLmlzR2FwICYmICFhZGouaXNCcmlkZ2VkKSB7XG4gICAgICAgICAgcmV0dXJuIHRoaXMuYnJpZGdlVGlsZShhZGopO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgICB0aGlzLnNwYXduRmxvYXRUZXh0KHRoaXMucGxheWVyU3ByaXRlLngsIHRoaXMucGxheWVyU3ByaXRlLnkgLSAxOCwgJ05PIEFESkFDRU5UIEdBUCcsICcjZmY4YTNkJyk7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuXG4gICAgcmV0dXJuIGZhbHNlO1xuICB9XG5cbiAgcHJpdmF0ZSBicmlkZ2VUaWxlKHRpbGU6IEdyaWRUaWxlKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuZ2FkZ2V0cy5wcmlzbSA8PSAwIHx8ICF0aWxlLmlzR2FwIHx8IHRpbGUuaXNCcmlkZ2VkKSByZXR1cm4gZmFsc2U7XG4gICAgdGhpcy5nYWRnZXRzLnByaXNtIC09IDE7XG4gICAgdGlsZS5pc0JyaWRnZWQgPSB0cnVlO1xuICAgIHRpbGUuZ29vZEZsYXNoID0gMS4wO1xuICAgIGNvbnN0IHBvcyA9IHRoaXMudGlsZUNlbnRlcih0aWxlLmNvbCwgdGlsZS5yb3cpO1xuICAgIHRpbGUuYnJpZGdlU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShwb3MueCwgcG9zLnksICdwcmlzbV9icmlkZ2UnKVxuICAgICAgLnNldERlcHRoKDMpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldFNjYWxlKCh0aGlzLnRpbGVTaXplICogMC45MikgLyAyNTYpO1xuICAgIHRpbGUubGFiZWwuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB2YXVsdEF1ZGlvLnBsYXlHYWRnZXQoJ3ByaXNtJyk7XG4gICAgdGhpcy5zcGF3bkZsb2F0VGV4dChwb3MueCwgcG9zLnkgLSAxNiwgJ1BSSVNNIEJSSURHRSBERVBMT1lFRCcsICcjMzhlOGZmJyk7XG4gICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICBwdWJsaWMgc3RlcERpcmVjdGlvbihkYzogbnVtYmVyLCBkcjogbnVtYmVyKTogYm9vbGVhbiB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBuZXh0Q29sID0gdGhpcy5wbGF5ZXJDb2wgKyBkYztcbiAgICBjb25zdCBuZXh0Um93ID0gdGhpcy5wbGF5ZXJSb3cgKyBkcjtcbiAgICBjb25zdCB0aWxlID0gdGhpcy5nZXRUaWxlKG5leHRDb2wsIG5leHRSb3cpO1xuICAgIGlmICghdGlsZSkgcmV0dXJuIGZhbHNlO1xuXG4gICAgdGhpcy5wbGF5ZXJIZWFkaW5nID0geyBkYywgZHIgfTtcbiAgICB0aGlzLnBsYXllclRhcmdldFJvdCA9IE1hdGguYXRhbjIoZHIsIGRjKSAtIE1hdGguUEkgLyAyO1xuXG4gICAgaWYgKHRpbGUuaXNHYXAgJiYgIXRpbGUuaXNCcmlkZ2VkKSB7XG4gICAgICBjb25zdCBwb3MgPSB0aGlzLnRpbGVDZW50ZXIodGlsZS5jb2wsIHRpbGUucm93KTtcbiAgICAgIHRoaXMuc3Bhd25GbG9hdFRleHQocG9zLngsIHBvcy55IC0gMTQsICdHQVAhIFVTRSBQUklTTSBbRV0nLCAnI2ZmNDc2OScpO1xuICAgICAgdmF1bHRBdWRpby5wbGF5U3RlcCgpO1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cblxuICAgIHRoaXMucGxheWVyRnJvbUNvbCA9IHRoaXMucGxheWVyQ29sO1xuICAgIHRoaXMucGxheWVyRnJvbVJvdyA9IHRoaXMucGxheWVyUm93O1xuICAgIHRoaXMucGxheWVyQ29sID0gbmV4dENvbDtcbiAgICB0aGlzLnBsYXllclJvdyA9IG5leHRSb3c7XG4gICAgdGhpcy5wbGF5ZXJNb3ZlVCA9IDA7XG5cbiAgICB2YXVsdEF1ZGlvLnBsYXlTdGVwKCk7XG4gICAgdGhpcy5ldmFsdWF0ZVRpbGVTdGVwKHRpbGUpO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgcHJpdmF0ZSBldmFsdWF0ZVRpbGVTdGVwKHRpbGU6IEdyaWRUaWxlKTogdm9pZCB7XG4gICAgY29uc3QgcG9zID0gdGhpcy50aWxlQ2VudGVyKHRpbGUuY29sLCB0aWxlLnJvdyk7XG4gICAgY29uc3QgbWF0Y2hlcyA9IHRoaXMuZ2V0TWF0Y2hpbmdFbWl0dGVycyh0aWxlLm51bSk7XG4gICAgY29uc3QgaXNTYWZlT3ZlcnJpZGUgPSB0aWxlLmlzU3RhcnQgfHwgdGlsZS5pc0JyaWRnZWQgfHwgdGhpcy5qYW1tZXJUaW1lciA+IDAgfHwgdGhpcy5zaGlmdFNoaWVsZFRpbWVyID4gMDtcblxuICAgIHRoaXMudG90YWxTdGVwcyArPSAxO1xuXG4gICAgaWYgKG1hdGNoZXMubGVuZ3RoID49IDEgfHwgaXNTYWZlT3ZlcnJpZGUpIHtcbiAgICAgIHRoaXMudmFsaWRTdGVwcyArPSAxO1xuICAgICAgY29uc3QgaXNDb21tb24gPSBtYXRjaGVzLmxlbmd0aCA+PSAyO1xuXG4gICAgICBpZiAobWF0Y2hlcy5sZW5ndGggPj0gMSkge1xuICAgICAgICB0aWxlLmdvb2RGbGFzaCA9IDEuMDtcbiAgICAgICAgY29uc3QgcHRzID0gaXNDb21tb24gPyA0MCA6IDE1O1xuICAgICAgICB0aGlzLmFkZFNjb3JlKHB0cyk7XG4gICAgICAgIHZhdWx0QXVkaW8ucGxheVZhbGlkTXVsdGlwbGUoaXNDb21tb24pO1xuICAgICAgfVxuXG4gICAgICAvLyBDaGVjayBKZXdlbCB1bmxvY2sgJiBjb2xsZWN0aW9uXG4gICAgICBpZiAodGlsZS5oYXNKZXdlbCAmJiAhdGlsZS5qZXdlbENvbGxlY3RlZCkge1xuICAgICAgICBpZiAobWF0Y2hlcy5sZW5ndGggPj0gMikge1xuICAgICAgICAgIHRoaXMuY29sbGVjdEpld2VsKHRpbGUpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc3Bhd25GbG9hdFRleHQocG9zLngsIHBvcy55IC0gMjAsICdDUk9TUyAyIEJFQU1TIFRPIFVOTE9DSyEnLCAnI2ZmZDE2NicpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIENoZWNrIEV4aXQgUG9ydGFsXG4gICAgICBpZiAodGlsZS5pc0V4aXQgJiYgdGhpcy5pc0V4aXRVbmxvY2tlZCgpKSB7XG4gICAgICAgIHRoaXMuY29tcGxldGVMZXZlbCgpO1xuICAgICAgfVxuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIE5vbi1tdWx0aXBsZSBzdGVwIC0+IFRyaWdnZXIgQWxhcm0gQmFycmllciFcbiAgICB0aGlzLnRyaWdnZXJBbGFybSh0aWxlKTtcbiAgfVxuXG4gIHByaXZhdGUgY29sbGVjdEpld2VsKHRpbGU6IEdyaWRUaWxlKTogdm9pZCB7XG4gICAgdGlsZS5qZXdlbENvbGxlY3RlZCA9IHRydWU7XG4gICAgdGlsZS5qZXdlbFNwcml0ZT8uc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGlsZS5nb29kRmxhc2ggPSAxLjQ7XG4gICAgdGhpcy5hZGRTY29yZSgyNTApO1xuICAgIHZhdWx0QXVkaW8ucGxheUpld2VsQ29sbGVjdCgpO1xuICAgIGNvbnN0IHBvcyA9IHRoaXMudGlsZUNlbnRlcih0aWxlLmNvbCwgdGlsZS5yb3cpO1xuICAgIGNvbnN0IHVubG9ja2VkQWxsID0gdGhpcy5pc0V4aXRVbmxvY2tlZCgpO1xuICAgIHRoaXMuc3Bhd25GbG9hdFRleHQoXG4gICAgICBwb3MueCxcbiAgICAgIHBvcy55IC0gMjIsXG4gICAgICB1bmxvY2tlZEFsbCA/ICdKRVdFTCBTRUNVUkVEIFx1MjAyMiBFWElUIE9QRU4hJyA6ICdDT01NT04gTVVMVElQTEUgSkVXRUwgKzI1MCcsXG4gICAgICAnI2ZmZDE2NicsXG4gICAgKTtcbiAgICB0aGlzLnJlcG9zaXRpb25BbGxFbnRpdGllcygpO1xuICAgIHRoaXMuc3luY0h1ZCgpO1xuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQWxhcm0odGlsZTogR3JpZFRpbGUpOiB2b2lkIHtcbiAgICB0aWxlLmFsYXJtRmxhc2ggPSAxLjA7XG4gICAgdmF1bHRBdWRpby5wbGF5QWxhcm0oKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyMDAsIDAuMDA4KTtcblxuICAgIGNvbnN0IHBvcyA9IHRoaXMudGlsZUNlbnRlcih0aWxlLmNvbCwgdGlsZS5yb3cpO1xuICAgIHRoaXMuc3Bhd25GbG9hdFRleHQocG9zLngsIHBvcy55IC0gMjIsIGBBTEFSTSEgJHt0aWxlLm51bX0gTk9UIEEgTVVMVElQTEVgLCAnI2ZmNDc2OScpO1xuXG4gICAgLy8gU3dhcCAyIHBhaXJzIG9mIG5lYXJieSBub24tc3BlY2lhbCB0aWxlc1xuICAgIHRoaXMuc3dhcE5lYXJieVRpbGVzKHRpbGUuY29sLCB0aWxlLnJvdyk7XG5cbiAgICAvLyBTcGF3biBhIGZsb2F0aW5nIHNlY3VyaXR5IGRyb25lICh1cCB0byA0IG1heClcbiAgICBpZiAodGhpcy5kcm9uZXMubGVuZ3RoIDwgNCkge1xuICAgICAgY29uc3Qgc3Bhd25Db2wgPSB0aGlzLnBsYXllckNvbCA8IEdSSURfU0laRSAvIDIgPyBHUklEX1NJWkUgLSAxIDogMDtcbiAgICAgIGNvbnN0IHNwYXduUm93ID0gdGhpcy5wbGF5ZXJSb3cgPCBHUklEX1NJWkUgLyAyID8gR1JJRF9TSVpFIC0gMSA6IDA7XG4gICAgICB0aGlzLnNwYXduRHJvbmUoc3Bhd25Db2wsIHNwYXduUm93KTtcbiAgICB9XG5cbiAgICB0aGlzLmRhbWFnZVBsYXllcigpO1xuICB9XG5cbiAgcHJpdmF0ZSBzd2FwTmVhcmJ5VGlsZXMoY2VudGVyQ29sOiBudW1iZXIsIGNlbnRlclJvdzogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3Qgc3dhcHBhYmxlID0gdGhpcy50aWxlcy5maWx0ZXIoXG4gICAgICAodCkgPT5cbiAgICAgICAgIXQuaXNTdGFydCAmJlxuICAgICAgICAhdC5pc0V4aXQgJiZcbiAgICAgICAgIXQuaGFzSmV3ZWwgJiZcbiAgICAgICAgIXQuaXNHYXAgJiZcbiAgICAgICAgISh0LmNvbCA9PT0gdGhpcy5wbGF5ZXJDb2wgJiYgdC5yb3cgPT09IHRoaXMucGxheWVyUm93KSAmJlxuICAgICAgICBNYXRoLmFicyh0LmNvbCAtIGNlbnRlckNvbCkgPD0gMiAmJlxuICAgICAgICBNYXRoLmFicyh0LnJvdyAtIGNlbnRlclJvdykgPD0gMixcbiAgICApO1xuXG4gICAgZm9yIChsZXQgaSA9IDA7IGkgKyAxIDwgc3dhcHBhYmxlLmxlbmd0aCAmJiBpIDwgNDsgaSArPSAyKSB7XG4gICAgICBjb25zdCBhID0gc3dhcHBhYmxlW2ldO1xuICAgICAgY29uc3QgYiA9IHN3YXBwYWJsZVtpICsgMV07XG4gICAgICBjb25zdCB0bXAgPSBhLm51bTtcbiAgICAgIGEubnVtID0gYi5udW07XG4gICAgICBiLm51bSA9IHRtcDtcbiAgICAgIGEubGFiZWwuc2V0VGV4dChTdHJpbmcoYS5udW0pKTtcbiAgICAgIGIubGFiZWwuc2V0VGV4dChTdHJpbmcoYi5udW0pKTtcbiAgICAgIGEuc3dhcEZsYXNoID0gMS4wO1xuICAgICAgYi5zd2FwRmxhc2ggPSAxLjA7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3bkRyb25lKGNvbDogbnVtYmVyLCByb3c6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHBvcyA9IHRoaXMudGlsZUNlbnRlcihjb2wsIHJvdyk7XG4gICAgY29uc3Qgc3ByaXRlRml0ID0gKHRoaXMudGlsZVNpemUgKiAwLjc4KSAvIDI1NjtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKHBvcy54LCBwb3MueSwgJ2Ryb25lJylcbiAgICAgIC5zZXREZXB0aCg4KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRTY2FsZShzcHJpdGVGaXQgKiAwLjkpO1xuXG4gICAgdGhpcy5kcm9uZXMucHVzaCh7XG4gICAgICBjb2wsXG4gICAgICByb3csXG4gICAgICB4OiBwb3MueCxcbiAgICAgIHk6IHBvcy55LFxuICAgICAgdGFyZ2V0Q29sOiBjb2wsXG4gICAgICB0YXJnZXRSb3c6IHJvdyxcbiAgICAgIG1vdmVQcm9ncmVzczogMSxcbiAgICAgIG1vdmVEdXJhdGlvbjogMSAvIHRoaXMuY3VycmVudExldmVsKCkuZHJvbmVTcGVlZCxcbiAgICAgIHNwcml0ZSxcbiAgICAgIGJ1enpUaW1lcjogMS41LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBkYW1hZ2VQbGF5ZXIoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaW52dWxuVGltZXIgPiAwKSByZXR1cm47XG4gICAgdGhpcy5saXZlcyA9IE1hdGgubWF4KDAsIHRoaXMubGl2ZXMgLSAxKTtcbiAgICB0aGlzLmludnVsblRpbWVyID0gMS41O1xuXG4gICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5zYXZlUmVjb3Jkc05vdygpO1xuICAgIH1cbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcGxldGVMZXZlbCgpOiB2b2lkIHtcbiAgICB0aGlzLmFkZFNjb3JlKDUwMCArIHRoaXMubGl2ZXMgKiAxMDApO1xuICAgIHZhdWx0QXVkaW8ucGxheVZhdWx0Q2xlYXIoKTtcbiAgICB0aGlzLmhpZ2hlc3RWYXVsdENsZWFyZWQgPSBNYXRoLm1heCh0aGlzLmhpZ2hlc3RWYXVsdENsZWFyZWQsIHRoaXMubGV2ZWxJbmRleCArIDEpO1xuICAgIHRoaXMuc2NyZWVuID0gdGhpcy5sZXZlbEluZGV4ICsgMSA+PSBWQVVMVF9MRVZFTFMubGVuZ3RoID8gJ3ZpY3RvcnknIDogJ2xldmVsY2xlYXInO1xuICAgIHRoaXMuc2F2ZVJlY29yZHNOb3coKTtcbiAgICB0aGlzLnN5bmNIdWQoKTtcbiAgfVxuXG4gIHByaXZhdGUgYWRkU2NvcmUocG9pbnRzOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNjb3JlICs9IHBvaW50cztcbiAgICBpZiAodGhpcy5zY29yZSA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICB0aGlzLmhpZ2hTY29yZSA9IHRoaXMuc2NvcmU7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzYXZlUmVjb3Jkc05vdygpOiB2b2lkIHtcbiAgICB2b2lkIHBlcnNpc3RWYXVsdFJlY29yZHMoe1xuICAgICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgaGlnaGVzdFZhdWx0Q2xlYXJlZDogdGhpcy5oaWdoZXN0VmF1bHRDbGVhcmVkLFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByb3RhdGVGbG9vck51bWJlcnMoKTogdm9pZCB7XG4gICAgLy8gUm90YXRlIDEweDEwIHRpbGUgbnVtYmVycyAmIHNwZWNpYWwgbWFya2VycyA5MCBkZWdyZWVzIGNsb2Nrd2lzZTogKGMsIHIpIC0+ICg5IC0gciwgYylcbiAgICAvLyBUaGlzIHByZXNlcnZlcyBhbGwgbnVtYmVyIGFkamFjZW5jaWVzICYgZnVsbCBzb2x2YWJpbGl0eSB3aGlsZSByZWZyZXNoaW5nIHRoZSBzcGF0aWFsIGJvYXJkIVxuICAgIGNvbnN0IHNuYXBzaG90ID0gdGhpcy50aWxlcy5tYXAoKHQpID0+ICh7XG4gICAgICBudW06IHQubnVtLFxuICAgICAgaXNHYXA6IHQuaXNHYXAsXG4gICAgICBpc0JyaWRnZWQ6IHQuaXNCcmlkZ2VkLFxuICAgICAgaXNTdGFydDogdC5pc1N0YXJ0LFxuICAgICAgaXNFeGl0OiB0LmlzRXhpdCxcbiAgICAgIGhhc0pld2VsOiB0Lmhhc0pld2VsLFxuICAgICAgamV3ZWxDb2xsZWN0ZWQ6IHQuamV3ZWxDb2xsZWN0ZWQsXG4gICAgfSkpO1xuXG4gICAgZm9yIChsZXQgciA9IDA7IHIgPCBHUklEX1NJWkU7IHIrKykge1xuICAgICAgZm9yIChsZXQgYyA9IDA7IGMgPCBHUklEX1NJWkU7IGMrKykge1xuICAgICAgICBjb25zdCBzcmMgPSBzbmFwc2hvdFtyICogR1JJRF9TSVpFICsgY107XG4gICAgICAgIGNvbnN0IGRlc3RDb2wgPSBHUklEX1NJWkUgLSAxIC0gcjtcbiAgICAgICAgY29uc3QgZGVzdFJvdyA9IGM7XG4gICAgICAgIGNvbnN0IGRlc3QgPSB0aGlzLnRpbGVzW2Rlc3RSb3cgKiBHUklEX1NJWkUgKyBkZXN0Q29sXTtcblxuICAgICAgICBkZXN0Lm51bSA9IHNyYy5udW07XG4gICAgICAgIGRlc3QuaXNHYXAgPSBzcmMuaXNHYXA7XG4gICAgICAgIGRlc3QuaXNCcmlkZ2VkID0gc3JjLmlzQnJpZGdlZDtcbiAgICAgICAgZGVzdC5pc1N0YXJ0ID0gc3JjLmlzU3RhcnQ7XG4gICAgICAgIGRlc3QuaXNFeGl0ID0gc3JjLmlzRXhpdDtcbiAgICAgICAgZGVzdC5oYXNKZXdlbCA9IHNyYy5oYXNKZXdlbDtcbiAgICAgICAgZGVzdC5qZXdlbENvbGxlY3RlZCA9IHNyYy5qZXdlbENvbGxlY3RlZDtcbiAgICAgICAgZGVzdC5zd2FwRmxhc2ggPSAxLjA7XG5cbiAgICAgICAgZGVzdC5sYWJlbC5zZXRUZXh0KFN0cmluZyhkZXN0Lm51bSkpO1xuXG4gICAgICAgIC8vIFJlYnVpbGQgamV3ZWwgJiBicmlkZ2Ugc3ByaXRlcyBjbGVhbmx5IG9uIHJvdGF0ZWQgZGVzdGluYXRpb25cbiAgICAgICAgZGVzdC5qZXdlbFNwcml0ZT8uZGVzdHJveSgpO1xuICAgICAgICBkZXN0Lmpld2VsU3ByaXRlID0gdW5kZWZpbmVkO1xuICAgICAgICBpZiAoZGVzdC5oYXNKZXdlbCAmJiAhZGVzdC5qZXdlbENvbGxlY3RlZCkge1xuICAgICAgICAgIGRlc3QuamV3ZWxTcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnamV3ZWwnKS5zZXREZXB0aCg3KS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgICAgICB9XG5cbiAgICAgICAgZGVzdC5icmlkZ2VTcHJpdGU/LmRlc3Ryb3koKTtcbiAgICAgICAgZGVzdC5icmlkZ2VTcHJpdGUgPSB1bmRlZmluZWQ7XG4gICAgICAgIGlmIChkZXN0LmlzQnJpZGdlZCkge1xuICAgICAgICAgIGRlc3QuYnJpZGdlU3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3ByaXNtX2JyaWRnZScpLnNldERlcHRoKDMpLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBSb3RhdGUgcGxheWVyIGFsb25nIHdpdGggdGhlIGZsb29yIHNvIHRoZXkgc3RheSBvbiB0aGUgZXhhY3Qgc2FtZSBzYWZlIHRpbGUhXG4gICAgY29uc3QgbmV3UENvbCA9IEdSSURfU0laRSAtIDEgLSB0aGlzLnBsYXllclJvdztcbiAgICBjb25zdCBuZXdQUm93ID0gdGhpcy5wbGF5ZXJDb2w7XG4gICAgdGhpcy5wbGF5ZXJDb2wgPSBuZXdQQ29sO1xuICAgIHRoaXMucGxheWVyUm93ID0gbmV3UFJvdztcbiAgICB0aGlzLnBsYXllckZyb21Db2wgPSBuZXdQQ29sO1xuICAgIHRoaXMucGxheWVyRnJvbVJvdyA9IG5ld1BSb3c7XG4gICAgdGhpcy5wbGF5ZXJNb3ZlVCA9IDE7XG4gICAgdGhpcy5zaGlmdFNoaWVsZFRpbWVyID0gMi4wO1xuXG4gICAgdmF1bHRBdWRpby5wbGF5Rmxvb3JTaGlmdCgpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDE4MCwgMC4wMDUpO1xuICAgIHRoaXMucmVwb3NpdGlvbkFsbEVudGl0aWVzKCk7XG4gICAgdGhpcy5zcGF3bkZsb2F0VGV4dChcbiAgICAgIHRoaXMuYm9hcmRYICsgdGhpcy5ib2FyZFNpemUgLyAyLFxuICAgICAgdGhpcy5ib2FyZFkgKyB0aGlzLmJvYXJkU2l6ZSAvIDIsXG4gICAgICAnRkxPT1IgUk9UQVRFRCA5MFx1MDBCMCEnLFxuICAgICAgJyNmZmQxNjYnLFxuICAgICk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduRmxvYXRUZXh0KHg6IG51bWJlciwgeTogbnVtYmVyLCB0ZXh0OiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcpOiB2b2lkIHtcbiAgICBjb25zdCBsYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdDaGFrcmFQZXRjaCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTVweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzA2MGMxOCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDEyKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBsYWJlbCxcbiAgICAgIHk6IHkgLSAzNCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDk1MCxcbiAgICAgIGVhc2U6ICdDdWJpYy5PdXQnLFxuICAgICAgb25Db21wbGV0ZTogKCkgPT4gbGFiZWwuZGVzdHJveSgpLFxuICAgIH0pO1xuICB9XG5cbiAgcHVibGljIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbihkZWx0YSAvIDEwMDAsIDAuMDUpO1xuICAgIGlmICghdGhpcy5wYXVzZWQpIHtcbiAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgIH1cbiAgICB0aGlzLnJlbmRlckJvYXJkKCk7XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnNpbVRpbWUgKz0gZHQ7XG5cbiAgICAvLyBBbmltYXRlIHBsYXllciBpbnRlcnBvbGF0aW9uXG4gICAgaWYgKHRoaXMucGxheWVyTW92ZVQgPCAxKSB7XG4gICAgICB0aGlzLnBsYXllck1vdmVUID0gTWF0aC5taW4oMSwgdGhpcy5wbGF5ZXJNb3ZlVCArIGR0IC8gMC4xMyk7XG4gICAgfVxuICAgIGNvbnN0IHBQb3MgPSB0aGlzLmdldEludGVycG9sYXRlZFBsYXllclBvcygpO1xuICAgIHRoaXMucGxheWVyU3ByaXRlLnNldFBvc2l0aW9uKHBQb3MueCwgcFBvcy55KTtcbiAgICB0aGlzLnBsYXllclNwcml0ZS5yb3RhdGlvbiA9IFBoYXNlci5NYXRoLkFuZ2xlLlJvdGF0ZVRvKFxuICAgICAgdGhpcy5wbGF5ZXJTcHJpdGUucm90YXRpb24sXG4gICAgICB0aGlzLnBsYXllclRhcmdldFJvdCxcbiAgICAgIGR0ICogMTQsXG4gICAgKTtcblxuICAgIC8vIEludnVsbmVyYWJpbGl0eSBibGlua1xuICAgIGlmICh0aGlzLmludnVsblRpbWVyID4gMCkge1xuICAgICAgdGhpcy5pbnZ1bG5UaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuaW52dWxuVGltZXIgLSBkdCk7XG4gICAgICB0aGlzLnBsYXllclNwcml0ZS5zZXRBbHBoYShNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiAyOCkgPiAwID8gMSA6IDAuMzUpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnBsYXllclNwcml0ZS5zZXRBbHBoYSgxKTtcbiAgICB9XG5cbiAgICAvLyBUaWxlIGZsYXNoIGRlY2F5XG4gICAgZm9yIChjb25zdCB0aWxlIG9mIHRoaXMudGlsZXMpIHtcbiAgICAgIGlmICh0aWxlLmFsYXJtRmxhc2ggPiAwKSB0aWxlLmFsYXJtRmxhc2ggPSBNYXRoLm1heCgwLCB0aWxlLmFsYXJtRmxhc2ggLSBkdCAqIDIuMik7XG4gICAgICBpZiAodGlsZS5nb29kRmxhc2ggPiAwKSB0aWxlLmdvb2RGbGFzaCA9IE1hdGgubWF4KDAsIHRpbGUuZ29vZEZsYXNoIC0gZHQgKiAyLjUpO1xuICAgICAgaWYgKHRpbGUuc3dhcEZsYXNoID4gMCkgdGlsZS5zd2FwRmxhc2ggPSBNYXRoLm1heCgwLCB0aWxlLnN3YXBGbGFzaCAtIGR0ICogMi4wKTtcbiAgICB9XG5cbiAgICAvLyBTdWJ0bGUgcm90YXRpb24gb24gdW5sb2NrZWQgZXhpdCBwb3J0YWxcbiAgICBpZiAodGhpcy5pc0V4aXRVbmxvY2tlZCgpKSB7XG4gICAgICB0aGlzLmV4aXRTcHJpdGUucm90YXRpb24gKz0gZHQgKiAwLjk7XG4gICAgICB0aGlzLmV4aXRTcHJpdGUuc2V0QWxwaGEoMSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZXhpdFNwcml0ZS5zZXRBbHBoYSgwLjQ1KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgLy8gSW5wdXQgcG9sbGluZyAoa2V5Ym9hcmQgKyBoYXJkd2FyZSBnYW1lcGFkKVxuICAgIHRoaXMucG9sbE1vdmVtZW50SW5wdXQoZHQpO1xuXG4gICAgLy8gR2FkZ2V0ICYgc2hpZWxkIHRpbWVyc1xuICAgIGNvbnN0IHByZXZKYW1tZXIgPSB0aGlzLmphbW1lclRpbWVyID4gMDtcbiAgICBjb25zdCBwcmV2U2Nhbm5lciA9IHRoaXMuc2Nhbm5lclRpbWVyID4gMDtcbiAgICBpZiAodGhpcy5qYW1tZXJUaW1lciA+IDApIHRoaXMuamFtbWVyVGltZXIgPSBNYXRoLm1heCgwLCB0aGlzLmphbW1lclRpbWVyIC0gZHQpO1xuICAgIGlmICh0aGlzLnNjYW5uZXJUaW1lciA+IDApIHRoaXMuc2Nhbm5lclRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5zY2FubmVyVGltZXIgLSBkdCk7XG4gICAgaWYgKHRoaXMuc2hpZnRTaGllbGRUaW1lciA+IDApIHRoaXMuc2hpZnRTaGllbGRUaW1lciA9IE1hdGgubWF4KDAsIHRoaXMuc2hpZnRTaGllbGRUaW1lciAtIGR0KTtcblxuICAgIC8vIER5bmFtaWMgNjAtc2Vjb25kIGZsb29yIHNoaWZ0IGNvdW50ZG93blxuICAgIGNvbnN0IHByZXZTZWMgPSBNYXRoLmNlaWwodGhpcy5zaGlmdFRpbWVyKTtcbiAgICB0aGlzLnNoaWZ0VGltZXIgLT0gZHQ7XG4gICAgaWYgKHRoaXMuc2hpZnRUaW1lciA8PSAwKSB7XG4gICAgICB0aGlzLnNoaWZ0VGltZXIgPSBTSElGVF9JTlRFUlZBTDtcbiAgICAgIHRoaXMucm90YXRlRmxvb3JOdW1iZXJzKCk7XG4gICAgfVxuXG4gICAgLy8gRHJvbmVzIHBhdHJvbCAmIGNoYXNlXG4gICAgdGhpcy51cGRhdGVEcm9uZXMoZHQpO1xuXG4gICAgaWYgKFxuICAgICAgTWF0aC5jZWlsKHRoaXMuc2hpZnRUaW1lcikgIT09IHByZXZTZWMgfHxcbiAgICAgIHByZXZKYW1tZXIgIT09ICh0aGlzLmphbW1lclRpbWVyID4gMCkgfHxcbiAgICAgIHByZXZTY2FubmVyICE9PSAodGhpcy5zY2FubmVyVGltZXIgPiAwKVxuICAgICkge1xuICAgICAgdGhpcy5zeW5jSHVkKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwb2xsTW92ZW1lbnRJbnB1dChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5pbnB1dENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5pbnB1dENvb2xkb3duIC0gZHQpO1xuICAgIHRoaXMuZ2FtZXBhZENvb2xkb3duID0gTWF0aC5tYXgoMCwgdGhpcy5nYW1lcGFkQ29vbGRvd24gLSBkdCk7XG5cbiAgICBpZiAodGhpcy5pbnB1dENvb2xkb3duIDw9IDApIHtcbiAgICAgIGxldCBkYyA9IDA7XG4gICAgICBsZXQgZHIgPSAwO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycz8ubGVmdC5pc0Rvd24gfHwgdGhpcy53YXNkPy5BLmlzRG93bikgZGMgPSAtMTtcbiAgICAgIGVsc2UgaWYgKHRoaXMuY3Vyc29ycz8ucmlnaHQuaXNEb3duIHx8IHRoaXMud2FzZD8uRC5pc0Rvd24pIGRjID0gMTtcbiAgICAgIGVsc2UgaWYgKHRoaXMuY3Vyc29ycz8udXAuaXNEb3duIHx8IHRoaXMud2FzZD8uVy5pc0Rvd24pIGRyID0gLTE7XG4gICAgICBlbHNlIGlmICh0aGlzLmN1cnNvcnM/LmRvd24uaXNEb3duIHx8IHRoaXMud2FzZD8uUy5pc0Rvd24pIGRyID0gMTtcblxuICAgICAgaWYgKGRjICE9PSAwIHx8IGRyICE9PSAwKSB7XG4gICAgICAgIHRoaXMuc3RlcERpcmVjdGlvbihkYywgZHIpO1xuICAgICAgICB0aGlzLmlucHV0Q29vbGRvd24gPSAwLjE2O1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIEhhcmR3YXJlIGdhbWVwYWQgc3VwcG9ydFxuICAgIGlmICh0aGlzLmdhbWVwYWRDb29sZG93biA8PSAwICYmIG5hdmlnYXRvci5nZXRHYW1lcGFkcykge1xuICAgICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpO1xuICAgICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgICAgaWYgKHBhZCkge1xuICAgICAgICBjb25zdCBheFggPSBwYWQuYXhlc1swXSA/PyAwO1xuICAgICAgICBjb25zdCBheFkgPSBwYWQuYXhlc1sxXSA/PyAwO1xuICAgICAgICBsZXQgZGMgPSAwO1xuICAgICAgICBsZXQgZHIgPSAwO1xuICAgICAgICBpZiAoYXhYIDwgLTAuNSB8fCBwYWQuYnV0dG9uc1sxNF0/LnByZXNzZWQpIGRjID0gLTE7XG4gICAgICAgIGVsc2UgaWYgKGF4WCA+IDAuNSB8fCBwYWQuYnV0dG9uc1sxNV0/LnByZXNzZWQpIGRjID0gMTtcbiAgICAgICAgZWxzZSBpZiAoYXhZIDwgLTAuNSB8fCBwYWQuYnV0dG9uc1sxMl0/LnByZXNzZWQpIGRyID0gLTE7XG4gICAgICAgIGVsc2UgaWYgKGF4WSA+IDAuNSB8fCBwYWQuYnV0dG9uc1sxM10/LnByZXNzZWQpIGRyID0gMTtcblxuICAgICAgICBpZiAoZGMgIT09IDAgfHwgZHIgIT09IDApIHtcbiAgICAgICAgICB0aGlzLnN0ZXBEaXJlY3Rpb24oZGMsIGRyKTtcbiAgICAgICAgICB0aGlzLmdhbWVwYWRDb29sZG93biA9IDAuMTg7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZURyb25lcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZnJvemVuID0gdGhpcy5qYW1tZXJUaW1lciA+IDA7XG4gICAgZm9yIChjb25zdCBkIG9mIHRoaXMuZHJvbmVzKSB7XG4gICAgICBpZiAoZnJvemVuKSB7XG4gICAgICAgIGQuc3ByaXRlLnNldFRpbnQoMHgzOGU4ZmYpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGQuc3ByaXRlLmNsZWFyVGludCgpO1xuICAgICAgZC5zcHJpdGUucm90YXRpb24gKz0gZHQgKiAyLjI7XG5cbiAgICAgIGQuYnV6elRpbWVyIC09IGR0O1xuICAgICAgaWYgKGQuYnV6elRpbWVyIDw9IDApIHtcbiAgICAgICAgZC5idXp6VGltZXIgPSAyLjQ7XG4gICAgICAgIGNvbnN0IGRpc3RUaWxlcyA9IE1hdGguaHlwb3QoZC5jb2wgLSB0aGlzLnBsYXllckNvbCwgZC5yb3cgLSB0aGlzLnBsYXllclJvdyk7XG4gICAgICAgIGlmIChkaXN0VGlsZXMgPD0gMy41KSB7XG4gICAgICAgICAgdmF1bHRBdWRpby5wbGF5RHJvbmVCdXp6KCk7XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgZC5tb3ZlUHJvZ3Jlc3MgKz0gZHQgLyBkLm1vdmVEdXJhdGlvbjtcbiAgICAgIGlmIChkLm1vdmVQcm9ncmVzcyA+PSAxKSB7XG4gICAgICAgIGQuY29sID0gZC50YXJnZXRDb2w7XG4gICAgICAgIGQucm93ID0gZC50YXJnZXRSb3c7XG4gICAgICAgIGQubW92ZVByb2dyZXNzID0gMDtcblxuICAgICAgICAvLyBDaG9vc2UgbmV4dCBvcnRob2dvbmFsIHN0ZXAgdG93YXJkIHBsYXllciAoYXZvaWRpbmcgZ2FwcylcbiAgICAgICAgY29uc3QgZGlycyA9IFtcbiAgICAgICAgICB7IGRjOiAxLCBkcjogMCB9LFxuICAgICAgICAgIHsgZGM6IC0xLCBkcjogMCB9LFxuICAgICAgICAgIHsgZGM6IDAsIGRyOiAxIH0sXG4gICAgICAgICAgeyBkYzogMCwgZHI6IC0xIH0sXG4gICAgICAgIF07XG4gICAgICAgIGxldCBiZXN0ID0geyBjb2w6IGQuY29sLCByb3c6IGQucm93LCBkaXN0OiBJbmZpbml0eSB9O1xuICAgICAgICBmb3IgKGNvbnN0IGRpciBvZiBkaXJzKSB7XG4gICAgICAgICAgY29uc3QgbmMgPSBkLmNvbCArIGRpci5kYztcbiAgICAgICAgICBjb25zdCBuciA9IGQucm93ICsgZGlyLmRyO1xuICAgICAgICAgIGNvbnN0IHQgPSB0aGlzLmdldFRpbGUobmMsIG5yKTtcbiAgICAgICAgICBpZiAoIXQgfHwgKHQuaXNHYXAgJiYgIXQuaXNCcmlkZ2VkKSkgY29udGludWU7XG4gICAgICAgICAgY29uc3QgZGlzdCA9IE1hdGguYWJzKG5jIC0gdGhpcy5wbGF5ZXJDb2wpICsgTWF0aC5hYnMobnIgLSB0aGlzLnBsYXllclJvdyk7XG4gICAgICAgICAgaWYgKGRpc3QgPCBiZXN0LmRpc3QpIHtcbiAgICAgICAgICAgIGJlc3QgPSB7IGNvbDogbmMsIHJvdzogbnIsIGRpc3QgfTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgICAgZC50YXJnZXRDb2wgPSBiZXN0LmNvbDtcbiAgICAgICAgZC50YXJnZXRSb3cgPSBiZXN0LnJvdztcbiAgICAgIH1cblxuICAgICAgY29uc3QgZnJvbSA9IHRoaXMudGlsZUNlbnRlcihkLmNvbCwgZC5yb3cpO1xuICAgICAgY29uc3QgdG8gPSB0aGlzLnRpbGVDZW50ZXIoZC50YXJnZXRDb2wsIGQudGFyZ2V0Um93KTtcbiAgICAgIGQueCA9IFBoYXNlci5NYXRoLkxpbmVhcihmcm9tLngsIHRvLngsIGQubW92ZVByb2dyZXNzKTtcbiAgICAgIGQueSA9IFBoYXNlci5NYXRoLkxpbmVhcihmcm9tLnksIHRvLnksIGQubW92ZVByb2dyZXNzKTtcbiAgICAgIGQuc3ByaXRlLnNldFBvc2l0aW9uKGQueCwgZC55KTtcblxuICAgICAgLy8gQ29sbGlzaW9uIHdpdGggcGxheWVyXG4gICAgICBjb25zdCBkaXN0UHggPSBNYXRoLmh5cG90KGQueCAtIHRoaXMucGxheWVyU3ByaXRlLngsIGQueSAtIHRoaXMucGxheWVyU3ByaXRlLnkpO1xuICAgICAgaWYgKGRpc3RQeCA8IHRoaXMudGlsZVNpemUgKiAwLjQ1ICYmIHRoaXMuaW52dWxuVGltZXIgPD0gMCkge1xuICAgICAgICB2YXVsdEF1ZGlvLnBsYXlBbGFybSgpO1xuICAgICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxODAsIDAuMDA4KTtcbiAgICAgICAgdGhpcy5zcGF3bkZsb2F0VGV4dCh0aGlzLnBsYXllclNwcml0ZS54LCB0aGlzLnBsYXllclNwcml0ZS55IC0gMjAsICdEUk9ORSBISVQhJywgJyNmZjQ3NjknKTtcbiAgICAgICAgdGhpcy5kYW1hZ2VQbGF5ZXIoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckJvYXJkKCk6IHZvaWQge1xuICAgIHRoaXMuZ3JpZEdyYXBoaWNzLmNsZWFyKCk7XG4gICAgdGhpcy5sYXNlckdyYXBoaWNzLmNsZWFyKCk7XG4gICAgdGhpcy5meEdyYXBoaWNzLmNsZWFyKCk7XG5cbiAgICBjb25zdCBieCA9IHRoaXMuYm9hcmRYO1xuICAgIGNvbnN0IGJ5ID0gdGhpcy5ib2FyZFk7XG4gICAgY29uc3QgYnMgPSB0aGlzLmJvYXJkU2l6ZTtcbiAgICBjb25zdCB0cyA9IHRoaXMudGlsZVNpemU7XG4gICAgY29uc3QgcHVsc2UgPSAwLjUgKyAwLjUgKiBNYXRoLnNpbih0aGlzLnNpbVRpbWUgKiA1LjIpO1xuXG4gICAgLy8gT3V0ZXIgYmx1ZXByaW50IHZhdWx0IGNoYXNzaXMgZnJhbWVcbiAgICB0aGlzLmdyaWRHcmFwaGljcy5maWxsU3R5bGUoMHgwNzBkMWEsIDAuOTIpO1xuICAgIHRoaXMuZ3JpZEdyYXBoaWNzLmZpbGxSb3VuZGVkUmVjdChieCAtIDEyLCBieSAtIDEyLCBicyArIDI0LCBicyArIDI0LCAxMik7XG4gICAgdGhpcy5ncmlkR3JhcGhpY3MubGluZVN0eWxlKDIsIDB4MzhlOGZmLCAwLjQ1KTtcbiAgICB0aGlzLmdyaWRHcmFwaGljcy5zdHJva2VSb3VuZGVkUmVjdChieCAtIDEyLCBieSAtIDEyLCBicyArIDI0LCBicyArIDI0LCAxMik7XG5cbiAgICAvLyBEcmF3IHBlcmltZXRlciBlbWl0dGVyIGluZGljYXRvcnMgYWxvbmcgdG9wICYgbGVmdCBmcmFtZVxuICAgIGNvbnN0IGxldmVsID0gdGhpcy5jdXJyZW50TGV2ZWwoKTtcbiAgICBsZXZlbC5hdmFpbGFibGVFbWl0dGVycy5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG1ldGEgPSBFTUlUVEVSX01FVEFbZnJlcV07XG4gICAgICBjb25zdCBhY3RpdmUgPSB0aGlzLmFjdGl2ZUVtaXR0ZXJzLmluY2x1ZGVzKGZyZXEpO1xuICAgICAgY29uc3QgZXggPSBieCArICgoaWR4ICsgMC41KSAvIGxldmVsLmF2YWlsYWJsZUVtaXR0ZXJzLmxlbmd0aCkgKiBicztcbiAgICAgIGNvbnN0IGV5ID0gYnkgLSAxMjtcbiAgICAgIHRoaXMubGFzZXJHcmFwaGljcy5maWxsU3R5bGUoYWN0aXZlID8gbWV0YS5jb2xvck51bSA6IDB4MWUyYzQ1LCBhY3RpdmUgPyAxIDogMC43KTtcbiAgICAgIHRoaXMubGFzZXJHcmFwaGljcy5maWxsQ2lyY2xlKGV4LCBleSwgYWN0aXZlID8gNiA6IDQpO1xuICAgICAgaWYgKGFjdGl2ZSkge1xuICAgICAgICB0aGlzLmxhc2VyR3JhcGhpY3MubGluZVN0eWxlKDIsIG1ldGEuY29sb3JOdW0sIDAuMzUgKyBwdWxzZSAqIDAuMzUpO1xuICAgICAgICB0aGlzLmxhc2VyR3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKGV4LCBleSwgMTAgKyBwdWxzZSAqIDIpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gRHJhdyAxMHgxMCB0aWxlc1xuICAgIGZvciAoY29uc3QgdGlsZSBvZiB0aGlzLnRpbGVzKSB7XG4gICAgICBjb25zdCB0eCA9IGJ4ICsgdGlsZS5jb2wgKiB0cztcbiAgICAgIGNvbnN0IHR5ID0gYnkgKyB0aWxlLnJvdyAqIHRzO1xuICAgICAgY29uc3QgcGFkID0gTWF0aC5tYXgoMS41LCB0cyAqIDAuMDU1KTtcbiAgICAgIGNvbnN0IGlubmVyID0gdHMgLSBwYWQgKiAyO1xuXG4gICAgICBpZiAodGlsZS5pc0dhcCAmJiAhdGlsZS5pc0JyaWRnZWQpIHtcbiAgICAgICAgLy8gUmVjZXNzZWQgdm9pZCBnYXAgdGlsZVxuICAgICAgICB0aGlzLmdyaWRHcmFwaGljcy5maWxsU3R5bGUoMHgwNDA3MGYsIDAuOTUpO1xuICAgICAgICB0aGlzLmdyaWRHcmFwaGljcy5maWxsUm91bmRlZFJlY3QodHggKyBwYWQsIHR5ICsgcGFkLCBpbm5lciwgaW5uZXIsIDQpO1xuICAgICAgICB0aGlzLmdyaWRHcmFwaGljcy5saW5lU3R5bGUoMS41LCAweGZmNDc2OSwgMC40NSk7XG4gICAgICAgIHRoaXMuZ3JpZEdyYXBoaWNzLnN0cm9rZVJvdW5kZWRSZWN0KHR4ICsgcGFkLCB0eSArIHBhZCwgaW5uZXIsIGlubmVyLCA0KTtcbiAgICAgICAgLy8gRGlhZ29uYWwgY2F1dGlvbiBsaW5lc1xuICAgICAgICB0aGlzLmdyaWRHcmFwaGljcy5saW5lU3R5bGUoMSwgMHhmZjQ3NjksIDAuMjUpO1xuICAgICAgICB0aGlzLmdyaWRHcmFwaGljcy5saW5lQmV0d2Vlbih0eCArIHBhZCArIDQsIHR5ICsgcGFkICsgNCwgdHggKyB0cyAtIHBhZCAtIDQsIHR5ICsgdHMgLSBwYWQgLSA0KTtcbiAgICAgICAgdGhpcy5ncmlkR3JhcGhpY3MubGluZUJldHdlZW4odHggKyB0cyAtIHBhZCAtIDQsIHR5ICsgcGFkICsgNCwgdHggKyBwYWQgKyA0LCB0eSArIHRzIC0gcGFkIC0gNCk7XG4gICAgICAgIGNvbnRpbnVlO1xuICAgICAgfVxuXG4gICAgICBjb25zdCBtYXRjaGVzID0gdGhpcy5nZXRNYXRjaGluZ0VtaXR0ZXJzKHRpbGUubnVtKTtcbiAgICAgIGNvbnN0IGlzQ29tbW9uID0gbWF0Y2hlcy5sZW5ndGggPj0gMjtcbiAgICAgIGNvbnN0IGlzTGl0ID0gbWF0Y2hlcy5sZW5ndGggPj0gMTtcblxuICAgICAgLy8gQmFzZSBkYXJrIHNsYXRlIHRpbGVcbiAgICAgIGxldCBmaWxsQ29sID0gKHRpbGUuY29sICsgdGlsZS5yb3cpICUgMiA9PT0gMCA/IDB4MGYxYTJmIDogMHgxMjIwMzg7XG4gICAgICBsZXQgZmlsbEFscGhhID0gMC45MjtcbiAgICAgIGxldCBib3JkZXJDb2wgPSAweDI2M2M2MDtcbiAgICAgIGxldCBib3JkZXJBbHBoYSA9IDAuNjU7XG4gICAgICBsZXQgYm9yZGVyV2lkdGggPSAxO1xuXG4gICAgICBpZiAodGlsZS5pc1N0YXJ0KSB7XG4gICAgICAgIGZpbGxDb2wgPSAweDEwMjgzZDtcbiAgICAgICAgYm9yZGVyQ29sID0gMHgzOGU4ZmY7XG4gICAgICAgIGJvcmRlckFscGhhID0gMC44NTtcbiAgICAgICAgYm9yZGVyV2lkdGggPSAxLjU7XG4gICAgICB9XG5cbiAgICAgIGlmIChpc0xpdCkge1xuICAgICAgICBjb25zdCBwcmltYXJ5ID0gRU1JVFRFUl9NRVRBW21hdGNoZXNbMF1dLmNvbG9yTnVtO1xuICAgICAgICBmaWxsQ29sID0gcHJpbWFyeTtcbiAgICAgICAgZmlsbEFscGhhID0gaXNDb21tb24gPyAwLjI2ICsgcHVsc2UgKiAwLjA4IDogMC4xNTtcbiAgICAgICAgYm9yZGVyQ29sID0gaXNDb21tb24gPyAweGZmZDE2NiA6IHByaW1hcnk7XG4gICAgICAgIGJvcmRlckFscGhhID0gaXNDb21tb24gPyAwLjk1IDogMC43ODtcbiAgICAgICAgYm9yZGVyV2lkdGggPSBpc0NvbW1vbiA/IDIuMiA6IDEuNTtcbiAgICAgIH1cblxuICAgICAgaWYgKHRpbGUuYWxhcm1GbGFzaCA+IDApIHtcbiAgICAgICAgZmlsbENvbCA9IDB4ZmY0NzY5O1xuICAgICAgICBmaWxsQWxwaGEgPSAwLjQ1ICogdGlsZS5hbGFybUZsYXNoO1xuICAgICAgICBib3JkZXJDb2wgPSAweGZmNDc2OTtcbiAgICAgICAgYm9yZGVyQWxwaGEgPSAxO1xuICAgICAgICBib3JkZXJXaWR0aCA9IDIuNTtcbiAgICAgIH0gZWxzZSBpZiAodGlsZS5zd2FwRmxhc2ggPiAwKSB7XG4gICAgICAgIGJvcmRlckNvbCA9IDB4ZmY4YTNkO1xuICAgICAgICBib3JkZXJBbHBoYSA9IDAuOTtcbiAgICAgICAgYm9yZGVyV2lkdGggPSAyO1xuICAgICAgfVxuXG4gICAgICB0aGlzLmdyaWRHcmFwaGljcy5maWxsU3R5bGUoMHgwYzE1MjgsIDAuOTQpO1xuICAgICAgdGhpcy5ncmlkR3JhcGhpY3MuZmlsbFJvdW5kZWRSZWN0KHR4ICsgcGFkLCB0eSArIHBhZCwgaW5uZXIsIGlubmVyLCA0KTtcbiAgICAgIGlmIChpc0xpdCB8fCB0aWxlLmFsYXJtRmxhc2ggPiAwIHx8IHRpbGUuaXNTdGFydCkge1xuICAgICAgICB0aGlzLmdyaWRHcmFwaGljcy5maWxsU3R5bGUoZmlsbENvbCwgZmlsbEFscGhhKTtcbiAgICAgICAgdGhpcy5ncmlkR3JhcGhpY3MuZmlsbFJvdW5kZWRSZWN0KHR4ICsgcGFkLCB0eSArIHBhZCwgaW5uZXIsIGlubmVyLCA0KTtcbiAgICAgIH1cblxuICAgICAgdGhpcy5ncmlkR3JhcGhpY3MubGluZVN0eWxlKGJvcmRlcldpZHRoLCBib3JkZXJDb2wsIGJvcmRlckFscGhhKTtcbiAgICAgIHRoaXMuZ3JpZEdyYXBoaWNzLnN0cm9rZVJvdW5kZWRSZWN0KHR4ICsgcGFkLCB0eSArIHBhZCwgaW5uZXIsIGlubmVyLCA0KTtcblxuICAgICAgLy8gQ29tbW9uIG11bHRpcGxlIGludGVyc2VjdGlvbiByZXRpY2xlXG4gICAgICBpZiAoaXNDb21tb24pIHtcbiAgICAgICAgY29uc3QgYzEgPSBFTUlUVEVSX01FVEFbbWF0Y2hlc1swXV0uY29sb3JOdW07XG4gICAgICAgIGNvbnN0IGMyID0gRU1JVFRFUl9NRVRBW21hdGNoZXNbMV1dLmNvbG9yTnVtO1xuICAgICAgICBjb25zdCBjeCA9IHR4ICsgdHMgLyAyO1xuICAgICAgICBjb25zdCBjeSA9IHR5ICsgdHMgLyAyO1xuICAgICAgICB0aGlzLmxhc2VyR3JhcGhpY3MubGluZVN0eWxlKDEuNSwgYzEsIDAuNTUpO1xuICAgICAgICB0aGlzLmxhc2VyR3JhcGhpY3MubGluZUJldHdlZW4odHggKyBwYWQsIGN5LCB0eCArIHRzIC0gcGFkLCBjeSk7XG4gICAgICAgIHRoaXMubGFzZXJHcmFwaGljcy5saW5lU3R5bGUoMS41LCBjMiwgMC41NSk7XG4gICAgICAgIHRoaXMubGFzZXJHcmFwaGljcy5saW5lQmV0d2VlbihjeCwgdHkgKyBwYWQsIGN4LCB0eSArIHRzIC0gcGFkKTtcblxuICAgICAgICAvLyBTY2FubmVyIGV4dHJhIGhpZ2hsaWdodFxuICAgICAgICBpZiAodGhpcy5zY2FubmVyVGltZXIgPiAwKSB7XG4gICAgICAgICAgdGhpcy5meEdyYXBoaWNzLmxpbmVTdHlsZSgyLjUsIDB4ZmZkMTY2LCAwLjY1ICsgcHVsc2UgKiAwLjM1KTtcbiAgICAgICAgICB0aGlzLmZ4R3JhcGhpY3Muc3Ryb2tlUm91bmRlZFJlY3QodHggKyAyLCB0eSArIDIsIHRzIC0gNCwgdHMgLSA0LCA2KTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyBKZXdlbCBsb2NrIC8gdW5sb2NrIGhvbG9ncmFwaGljIHJpbmdcbiAgICAgIGlmICh0aWxlLmhhc0pld2VsICYmICF0aWxlLmpld2VsQ29sbGVjdGVkKSB7XG4gICAgICAgIGNvbnN0IGN4ID0gdHggKyB0cyAvIDI7XG4gICAgICAgIGNvbnN0IGN5ID0gdHkgKyB0cyAvIDI7XG4gICAgICAgIGNvbnN0IHJpbmdDb2xvciA9IGlzQ29tbW9uID8gMHhmZmQxNjYgOiAweGZmM2NhYztcbiAgICAgICAgdGhpcy5meEdyYXBoaWNzLmxpbmVTdHlsZShpc0NvbW1vbiA/IDIuNSA6IDEuOCwgcmluZ0NvbG9yLCBpc0NvbW1vbiA/IDAuOTUgOiAwLjY1KTtcbiAgICAgICAgdGhpcy5meEdyYXBoaWNzLnN0cm9rZUNpcmNsZShjeCwgY3ksIHRzICogKGlzQ29tbW9uID8gMC40MyArIHB1bHNlICogMC4wNCA6IDAuNDEpKTtcbiAgICAgIH1cblxuICAgICAgLy8gTnVtYmVyIGNvbG9yICYgY29udHJhc3RcbiAgICAgIGlmIChpc0NvbW1vbikge1xuICAgICAgICB0aWxlLmxhYmVsLnNldENvbG9yKCcjZmZlNTk5Jyk7XG4gICAgICB9IGVsc2UgaWYgKGlzTGl0KSB7XG4gICAgICAgIHRpbGUubGFiZWwuc2V0Q29sb3IoJyNmZmZmZmYnKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRpbGUubGFiZWwuc2V0Q29sb3IoJyM3Yjk1YjUnKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBEcmF3IGNvbm5lY3RpbmcgbGFzZXIgYmVhbXMgZm9yIGFjdGl2ZSBlbWl0dGVycyBhbG9uZyByb3dzL2NvbHMgb2YgdGhlaXIgbXVsdGlwbGVzXG4gICAgdGhpcy5hY3RpdmVFbWl0dGVycy5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG1ldGEgPSBFTUlUVEVSX01FVEFbZnJlcV07XG4gICAgICBjb25zdCBvZmZzZXQgPSBpZHggPT09IDAgPyAtMiA6IDI7XG4gICAgICB0aGlzLmxhc2VyR3JhcGhpY3MubGluZVN0eWxlKDEuMiwgbWV0YS5jb2xvck51bSwgMC4yMik7XG4gICAgICBmb3IgKGNvbnN0IHRpbGUgb2YgdGhpcy50aWxlcykge1xuICAgICAgICBpZiAodGlsZS5pc0dhcCAmJiAhdGlsZS5pc0JyaWRnZWQpIGNvbnRpbnVlO1xuICAgICAgICBpZiAodGlsZS5udW0gJSBmcmVxICE9PSAwKSBjb250aW51ZTtcbiAgICAgICAgY29uc3QgY3ggPSBieCArICh0aWxlLmNvbCArIDAuNSkgKiB0cztcbiAgICAgICAgY29uc3QgY3kgPSBieSArICh0aWxlLnJvdyArIDAuNSkgKiB0cztcbiAgICAgICAgLy8gQ29ubmVjdCB0byByaWdodCBvciBkb3duIG5laWdoYm9yIGlmIGFsc28gYSBtdWx0aXBsZSBvZiBzYW1lIGZyZXFcbiAgICAgICAgY29uc3QgcmlnaHQgPSB0aGlzLmdldFRpbGUodGlsZS5jb2wgKyAxLCB0aWxlLnJvdyk7XG4gICAgICAgIGlmIChyaWdodCAmJiByaWdodC5udW0gJSBmcmVxID09PSAwICYmICghcmlnaHQuaXNHYXAgfHwgcmlnaHQuaXNCcmlkZ2VkKSkge1xuICAgICAgICAgIHRoaXMubGFzZXJHcmFwaGljcy5saW5lQmV0d2VlbihjeCwgY3kgKyBvZmZzZXQsIGN4ICsgdHMsIGN5ICsgb2Zmc2V0KTtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBkb3duID0gdGhpcy5nZXRUaWxlKHRpbGUuY29sLCB0aWxlLnJvdyArIDEpO1xuICAgICAgICBpZiAoZG93biAmJiBkb3duLm51bSAlIGZyZXEgPT09IDAgJiYgKCFkb3duLmlzR2FwIHx8IGRvd24uaXNCcmlkZ2VkKSkge1xuICAgICAgICAgIHRoaXMubGFzZXJHcmFwaGljcy5saW5lQmV0d2VlbihjeCArIG9mZnNldCwgY3ksIGN4ICsgb2Zmc2V0LCBjeSArIHRzKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gSmFtbWVyIEVNUCByaW5nIGFyb3VuZCBwbGF5ZXJcbiAgICBpZiAodGhpcy5qYW1tZXJUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5saW5lU3R5bGUoMi41LCAweDM4ZThmZiwgMC41ICsgcHVsc2UgKiAwLjQpO1xuICAgICAgdGhpcy5meEdyYXBoaWNzLnN0cm9rZUNpcmNsZSh0aGlzLnBsYXllclNwcml0ZS54LCB0aGlzLnBsYXllclNwcml0ZS55LCB0cyAqICgwLjYyICsgcHVsc2UgKiAwLjEpKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN5bmNIdWQoKTogdm9pZCB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLmN1cnJlbnRMZXZlbCgpO1xuICAgIGNvbnN0IGpld2Vsc1RvdGFsID0gbGV2ZWwuamV3ZWxOdW1iZXJzLmxlbmd0aDtcbiAgICBjb25zdCBqZXdlbHNDb2xsZWN0ZWQgPSB0aGlzLnRpbGVzLmZpbHRlcigodCkgPT4gdC5oYXNKZXdlbCAmJiB0Lmpld2VsQ29sbGVjdGVkKS5sZW5ndGg7XG4gICAgY29uc3QgYWNjdXJhY3kgPSB0aGlzLnRvdGFsU3RlcHMgPiAwID8gKHRoaXMudmFsaWRTdGVwcyAvIHRoaXMudG90YWxTdGVwcykgKiAxMDAgOiAxMDA7XG5cbiAgICB0aGlzLmh1ZC5zeW5jKHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICBsZXZlbCxcbiAgICAgIGxldmVsSW5kZXg6IHRoaXMubGV2ZWxJbmRleCxcbiAgICAgIHRvdGFsTGV2ZWxzOiBWQVVMVF9MRVZFTFMubGVuZ3RoLFxuICAgICAgamV3ZWxzQ29sbGVjdGVkLFxuICAgICAgamV3ZWxzVG90YWwsXG4gICAgICBsaXZlczogdGhpcy5saXZlcyxcbiAgICAgIG1heExpdmVzOiBNQVhfTElWRVMsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgodGhpcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgYWNjdXJhY3ksXG4gICAgICBzaGlmdFRpbWVyOiB0aGlzLnNoaWZ0VGltZXIsXG4gICAgICBhY3RpdmVFbWl0dGVyczogWy4uLnRoaXMuYWN0aXZlRW1pdHRlcnNdLFxuICAgICAgZ2FkZ2V0czogeyAuLi50aGlzLmdhZGdldHMgfSxcbiAgICAgIGphbW1lckFjdGl2ZTogdGhpcy5qYW1tZXJUaW1lciA+IDAsXG4gICAgICBzY2FubmVyQWN0aXZlOiB0aGlzLnNjYW5uZXJUaW1lciA+IDAsXG4gICAgICBleGl0VW5sb2NrZWQ6IHRoaXMuaXNFeGl0VW5sb2NrZWQoKSxcbiAgICAgIG11dGVkOiB2YXVsdEF1ZGlvLmlzTXV0ZWQoKSxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3Qgc2NlbmUgPSB0aGlzO1xuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICBjb25zdCBsZXZlbCA9IHNjZW5lLmN1cnJlbnRMZXZlbCgpO1xuICAgICAgICBjb25zdCB0aWxlID0gc2NlbmUuZ2V0VGlsZShzY2VuZS5wbGF5ZXJDb2wsIHNjZW5lLnBsYXllclJvdyk7XG4gICAgICAgIGNvbnN0IGpld2Vsc0NvbGxlY3RlZCA9IHNjZW5lLnRpbGVzLmZpbHRlcigodCkgPT4gdC5oYXNKZXdlbCAmJiB0Lmpld2VsQ29sbGVjdGVkKS5sZW5ndGg7XG4gICAgICAgIHJldHVybiB7XG4gICAgICAgICAgc2NyZWVuOiBzY2VuZS5zY3JlZW4sXG4gICAgICAgICAgc2NvcmU6IHNjZW5lLnNjb3JlLFxuICAgICAgICAgIGhpZ2hTY29yZTogTWF0aC5tYXgoc2NlbmUuaGlnaFNjb3JlLCBzY2VuZS5zY29yZSksXG4gICAgICAgICAgbGl2ZXM6IHNjZW5lLmxpdmVzLFxuICAgICAgICAgIGxldmVsOiBzY2VuZS5sZXZlbEluZGV4ICsgMSxcbiAgICAgICAgICB0b3RhbExldmVsczogVkFVTFRfTEVWRUxTLmxlbmd0aCxcbiAgICAgICAgICBqZXdlbHNDb2xsZWN0ZWQsXG4gICAgICAgICAgamV3ZWxzVG90YWw6IGxldmVsLmpld2VsTnVtYmVycy5sZW5ndGgsXG4gICAgICAgICAgYWN0aXZlRW1pdHRlcnM6IFsuLi5zY2VuZS5hY3RpdmVFbWl0dGVyc10sXG4gICAgICAgICAgc2hpZnRUaW1lcjogTWF0aC5yb3VuZChzY2VuZS5zaGlmdFRpbWVyICogMTAwKSAvIDEwMCxcbiAgICAgICAgICBkcm9uZUNvdW50OiBzY2VuZS5kcm9uZXMubGVuZ3RoLFxuICAgICAgICAgIGphbW1lclJlbWFpbmluZzogTWF0aC5yb3VuZChzY2VuZS5qYW1tZXJUaW1lciAqIDEwMCkgLyAxMDAsXG4gICAgICAgICAgc2Nhbm5lclJlbWFpbmluZzogTWF0aC5yb3VuZChzY2VuZS5zY2FubmVyVGltZXIgKiAxMDApIC8gMTAwLFxuICAgICAgICAgIHBsYXllcjoge1xuICAgICAgICAgICAgY29sOiBzY2VuZS5wbGF5ZXJDb2wsXG4gICAgICAgICAgICByb3c6IHNjZW5lLnBsYXllclJvdyxcbiAgICAgICAgICAgIHRpbGVOdW1iZXI6IHRpbGU/Lm51bSA/PyAxLFxuICAgICAgICAgICAgeDogTWF0aC5yb3VuZChzY2VuZS5wbGF5ZXJTcHJpdGUueCksXG4gICAgICAgICAgICB5OiBNYXRoLnJvdW5kKHNjZW5lLnBsYXllclNwcml0ZS55KSxcbiAgICAgICAgICB9LFxuICAgICAgICB9O1xuICAgICAgfSxcbiAgICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgc2NlbmUuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgICB9XG4gICAgICAgIHNjZW5lLnJlbmRlckJvYXJkKCk7XG4gICAgICB9LFxuICAgICAgcGF1c2UoKSB7XG4gICAgICAgIHNjZW5lLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lKCkge1xuICAgICAgICBzY2VuZS5wYXVzZWQgPSBmYWxzZTtcbiAgICAgIH0sXG4gICAgICBzdGFydEdhbWUoKSB7XG4gICAgICAgIHNjZW5lLnN0YXJ0TmV3SGVpc3QoKTtcbiAgICAgIH0sXG4gICAgICByZXN0YXJ0TGV2ZWwoKSB7XG4gICAgICAgIHNjZW5lLmxvYWRMZXZlbChzY2VuZS5sZXZlbEluZGV4LCBmYWxzZSk7XG4gICAgICB9LFxuICAgICAgdG9nZ2xlRW1pdHRlcihmcmVxOiBGcmVxdWVuY3kpIHtcbiAgICAgICAgc2NlbmUudG9nZ2xlRW1pdHRlcihmcmVxKTtcbiAgICAgIH0sXG4gICAgICB1c2VHYWRnZXQoZ2FkZ2V0OiAnamFtbWVyJyB8ICdwcmlzbScgfCAnc2Nhbm5lcicpIHtcbiAgICAgICAgcmV0dXJuIHNjZW5lLnVzZUdhZGdldChnYWRnZXQpO1xuICAgICAgfSxcbiAgICAgIHN0ZXBEaXJlY3Rpb24oZGM6IG51bWJlciwgZHI6IG51bWJlcikge1xuICAgICAgICByZXR1cm4gc2NlbmUuc3RlcERpcmVjdGlvbihkYywgZHIpO1xuICAgICAgfSxcbiAgICB9O1xuICB9XG59XG4iLCAiaW1wb3J0IHsgTGV2ZWxDb25maWcgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNvbnN0IFZBVUxUX0xFVkVMUzogTGV2ZWxDb25maWdbXSA9IFtcbiAge1xuICAgIGlkOiAxLFxuICAgIG5hbWU6ICdPdXRlciBQZXJpbWV0ZXInLFxuICAgIHN1YnRpdGxlOiAnTXVsdGlwbGVzIG9mIDIsIDMsIDUgJiAxMCcsXG4gICAgYXZhaWxhYmxlRW1pdHRlcnM6IFsyLCAzLCA1LCAxMF0sXG4gICAgaW5pdGlhbEVtaXR0ZXJzOiBbMiwgNV0sXG4gICAgc3RhcnROdW1iZXI6IDEsXG4gICAgZXhpdE51bWJlcjogNTAsXG4gICAgamV3ZWxOdW1iZXJzOiBbMTAsIDMwXSxcbiAgICBnYXBOdW1iZXJzOiBbXSxcbiAgICBpbml0aWFsRHJvbmVzOiAwLFxuICAgIGRyb25lU3BlZWQ6IDEuMSxcbiAgICBnYWRnZXRzOiB7IGphbW1lcjogMiwgcHJpc206IDEsIHNjYW5uZXI6IDMgfSxcbiAgfSxcbiAge1xuICAgIGlkOiAyLFxuICAgIG5hbWU6ICdMYXNlciBDb3JyaWRvcicsXG4gICAgc3VidGl0bGU6ICdJbnRyb2R1Y2UgXHUwMEQ3NCAmIFx1MDBENzYgKyBQcmlzbSBCcmlkZ2VzJyxcbiAgICBhdmFpbGFibGVFbWl0dGVyczogWzIsIDMsIDQsIDUsIDZdLFxuICAgIGluaXRpYWxFbWl0dGVyczogWzIsIDNdLFxuICAgIHN0YXJ0TnVtYmVyOiAxLFxuICAgIGV4aXROdW1iZXI6IDYwLFxuICAgIGpld2VsTnVtYmVyczogWzEyLCAyNCwgMzBdLFxuICAgIGdhcE51bWJlcnM6IFsxNCwgMjYsIDQwXSxcbiAgICBpbml0aWFsRHJvbmVzOiAwLFxuICAgIGRyb25lU3BlZWQ6IDEuMjUsXG4gICAgZ2FkZ2V0czogeyBqYW1tZXI6IDIsIHByaXNtOiA0LCBzY2FubmVyOiAzIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBuYW1lOiAnUXVhZCBNYXRyaXgnLFxuICAgIHN1YnRpdGxlOiAnTXVsdGlwbGVzIG9mIDQsIDYgJiA5ICsgUGF0cm9sIERyb25lJyxcbiAgICBhdmFpbGFibGVFbWl0dGVyczogWzIsIDMsIDQsIDYsIDldLFxuICAgIGluaXRpYWxFbWl0dGVyczogWzIsIDldLFxuICAgIHN0YXJ0TnVtYmVyOiAxLFxuICAgIGV4aXROdW1iZXI6IDkwLFxuICAgIGpld2VsTnVtYmVyczogWzE4LCAzNiwgNzJdLFxuICAgIGdhcE51bWJlcnM6IFsyMiwgNDIsIDU0LCA2OF0sXG4gICAgaW5pdGlhbERyb25lczogMSxcbiAgICBkcm9uZVNwZWVkOiAxLjMsXG4gICAgZ2FkZ2V0czogeyBqYW1tZXI6IDMsIHByaXNtOiA0LCBzY2FubmVyOiAzIH0sXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBuYW1lOiAnUHJpc20gQ29yZScsXG4gICAgc3VidGl0bGU6ICdIaWdoIENvbW1vbiBNdWx0aXBsZXMgJiBHYXAgVmF1bHQnLFxuICAgIGF2YWlsYWJsZUVtaXR0ZXJzOiBbMiwgMywgNCwgNSwgNiwgOSwgMTBdLFxuICAgIGluaXRpYWxFbWl0dGVyczogWzMsIDVdLFxuICAgIHN0YXJ0TnVtYmVyOiAxLFxuICAgIGV4aXROdW1iZXI6IDEwMCxcbiAgICBqZXdlbE51bWJlcnM6IFsxNSwgMzYsIDQ1LCA5MF0sXG4gICAgZ2FwTnVtYmVyczogWzE2LCAyNSwgMzQsIDU2LCA3NSwgODRdLFxuICAgIGluaXRpYWxEcm9uZXM6IDEsXG4gICAgZHJvbmVTcGVlZDogMS40NSxcbiAgICBnYWRnZXRzOiB7IGphbW1lcjogMywgcHJpc206IDUsIHNjYW5uZXI6IDMgfSxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIG5hbWU6ICdTb3ZlcmVpZ24gVmF1bHQnLFxuICAgIHN1YnRpdGxlOiAnRnVsbCBGcmVxdWVuY3kgQXJyYXkgXHUyMDIyIE1hc3RlciBIZWlzdCcsXG4gICAgYXZhaWxhYmxlRW1pdHRlcnM6IFsyLCAzLCA0LCA1LCA2LCA5LCAxMF0sXG4gICAgaW5pdGlhbEVtaXR0ZXJzOiBbMiwgNl0sXG4gICAgc3RhcnROdW1iZXI6IDEsXG4gICAgZXhpdE51bWJlcjogMTAwLFxuICAgIGpld2VsTnVtYmVyczogWzEyLCAzMCwgNDUsIDYwLCA5MF0sXG4gICAgZ2FwTnVtYmVyczogWzE4LCAyOCwgMzgsIDQ4LCA2NCwgNzQsIDg2XSxcbiAgICBpbml0aWFsRHJvbmVzOiAyLFxuICAgIGRyb25lU3BlZWQ6IDEuNTUsXG4gICAgZ2FkZ2V0czogeyBqYW1tZXI6IDMsIHByaXNtOiA1LCBzY2FubmVyOiA0IH0sXG4gIH0sXG5dO1xuIiwgImV4cG9ydCB0eXBlIEZyZXF1ZW5jeSA9IDIgfCAzIHwgNCB8IDUgfCA2IHwgOSB8IDEwO1xuXG5leHBvcnQgaW50ZXJmYWNlIEVtaXR0ZXJNZXRhIHtcbiAgZnJlcTogRnJlcXVlbmN5O1xuICBsYWJlbDogc3RyaW5nO1xuICBjb2xvckhleDogc3RyaW5nO1xuICBjb2xvck51bTogbnVtYmVyO1xuICBydWxlSGludDogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgRU1JVFRFUl9NRVRBOiBSZWNvcmQ8RnJlcXVlbmN5LCBFbWl0dGVyTWV0YT4gPSB7XG4gIDI6IHtcbiAgICBmcmVxOiAyLFxuICAgIGxhYmVsOiAnXHUwMEQ3MicsXG4gICAgY29sb3JIZXg6ICcjMzhlOGZmJyxcbiAgICBjb2xvck51bTogMHgzOGU4ZmYsXG4gICAgcnVsZUhpbnQ6ICdFdmVuIG51bWJlcnMgKGVuZHMgaW4gMCwgMiwgNCwgNiwgOCknLFxuICB9LFxuICAzOiB7XG4gICAgZnJlcTogMyxcbiAgICBsYWJlbDogJ1x1MDBENzMnLFxuICAgIGNvbG9ySGV4OiAnI2ZmM2NhYycsXG4gICAgY29sb3JOdW06IDB4ZmYzY2FjLFxuICAgIHJ1bGVIaW50OiAnRGlnaXQgc3VtIGlzIGRpdmlzaWJsZSBieSAzJyxcbiAgfSxcbiAgNDoge1xuICAgIGZyZXE6IDQsXG4gICAgbGFiZWw6ICdcdTAwRDc0JyxcbiAgICBjb2xvckhleDogJyNhNzhiZmEnLFxuICAgIGNvbG9yTnVtOiAweGE3OGJmYSxcbiAgICBydWxlSGludDogJ0RpdmlzaWJsZSBieSA0IChoYWxmIGlzIGV2ZW4pJyxcbiAgfSxcbiAgNToge1xuICAgIGZyZXE6IDUsXG4gICAgbGFiZWw6ICdcdTAwRDc1JyxcbiAgICBjb2xvckhleDogJyNmZmQxNjYnLFxuICAgIGNvbG9yTnVtOiAweGZmZDE2NixcbiAgICBydWxlSGludDogJ0VuZHMgaW4gMCBvciA1JyxcbiAgfSxcbiAgNjoge1xuICAgIGZyZXE6IDYsXG4gICAgbGFiZWw6ICdcdTAwRDc2JyxcbiAgICBjb2xvckhleDogJyMzOGYyOWMnLFxuICAgIGNvbG9yTnVtOiAweDM4ZjI5YyxcbiAgICBydWxlSGludDogJ0RpdmlzaWJsZSBieSBCT1RIIDIgYW5kIDMnLFxuICB9LFxuICA5OiB7XG4gICAgZnJlcTogOSxcbiAgICBsYWJlbDogJ1x1MDBENzknLFxuICAgIGNvbG9ySGV4OiAnI2ZmOGEzZCcsXG4gICAgY29sb3JOdW06IDB4ZmY4YTNkLFxuICAgIHJ1bGVIaW50OiAnRGlnaXQgc3VtIGlzIGRpdmlzaWJsZSBieSA5JyxcbiAgfSxcbiAgMTA6IHtcbiAgICBmcmVxOiAxMCxcbiAgICBsYWJlbDogJ1x1MDBENzEwJyxcbiAgICBjb2xvckhleDogJyM1ZWVhZDQnLFxuICAgIGNvbG9yTnVtOiAweDVlZWFkNCxcbiAgICBydWxlSGludDogJ0VuZHMgaW4gMCcsXG4gIH0sXG59O1xuXG5leHBvcnQgaW50ZXJmYWNlIExldmVsQ29uZmlnIHtcbiAgaWQ6IG51bWJlcjtcbiAgbmFtZTogc3RyaW5nO1xuICBzdWJ0aXRsZTogc3RyaW5nO1xuICBhdmFpbGFibGVFbWl0dGVyczogRnJlcXVlbmN5W107XG4gIGluaXRpYWxFbWl0dGVyczogRnJlcXVlbmN5W107XG4gIHN0YXJ0TnVtYmVyOiBudW1iZXI7XG4gIGV4aXROdW1iZXI6IG51bWJlcjtcbiAgamV3ZWxOdW1iZXJzOiBudW1iZXJbXTtcbiAgZ2FwTnVtYmVyczogbnVtYmVyW107XG4gIGluaXRpYWxEcm9uZXM6IG51bWJlcjtcbiAgZHJvbmVTcGVlZDogbnVtYmVyOyAvLyB0aWxlcyBwZXIgc2Vjb25kXG4gIGdhZGdldHM6IHtcbiAgICBqYW1tZXI6IG51bWJlcjtcbiAgICBwcmlzbTogbnVtYmVyO1xuICAgIHNjYW5uZXI6IG51bWJlcjtcbiAgfTtcbn1cblxuZXhwb3J0IHR5cGUgR2FtZVNjcmVlbiA9ICd0aXRsZScgfCAncGxheWluZycgfCAnbGV2ZWxjbGVhcicgfCAnZ2FtZW92ZXInIHwgJ3ZpY3RvcnknO1xuXG5leHBvcnQgaW50ZXJmYWNlIFBsYXllclNuYXBzaG90IHtcbiAgY29sOiBudW1iZXI7XG4gIHJvdzogbnVtYmVyO1xuICB0aWxlTnVtYmVyOiBudW1iZXI7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgc2NyZWVuOiBHYW1lU2NyZWVuO1xuICBzY29yZTogbnVtYmVyO1xuICBoaWdoU2NvcmU6IG51bWJlcjtcbiAgbGl2ZXM6IG51bWJlcjtcbiAgbGV2ZWw6IG51bWJlcjtcbiAgdG90YWxMZXZlbHM6IG51bWJlcjtcbiAgamV3ZWxzQ29sbGVjdGVkOiBudW1iZXI7XG4gIGpld2Vsc1RvdGFsOiBudW1iZXI7XG4gIGFjdGl2ZUVtaXR0ZXJzOiBGcmVxdWVuY3lbXTtcbiAgc2hpZnRUaW1lcjogbnVtYmVyO1xuICBkcm9uZUNvdW50OiBudW1iZXI7XG4gIGphbW1lclJlbWFpbmluZzogbnVtYmVyO1xuICBzY2FubmVyUmVtYWluaW5nOiBudW1iZXI7XG4gIHBsYXllcjogUGxheWVyU25hcHNob3Q7XG59XG5cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZUhhbmRsZSB7XG4gIHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdDtcbiAgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQ7XG4gIHBhdXNlKCk6IHZvaWQ7XG4gIHJlc3VtZSgpOiB2b2lkO1xuICBzdGFydEdhbWUoKTogdm9pZDtcbiAgcmVzdGFydExldmVsKCk6IHZvaWQ7XG4gIHRvZ2dsZUVtaXR0ZXIoZnJlcTogRnJlcXVlbmN5KTogdm9pZDtcbiAgdXNlR2FkZ2V0KGdhZGdldDogJ2phbW1lcicgfCAncHJpc20nIHwgJ3NjYW5uZXInKTogYm9vbGVhbjtcbiAgc3RlcERpcmVjdGlvbihkYzogbnVtYmVyLCBkcjogbnVtYmVyKTogYm9vbGVhbjtcbn1cblxuZGVjbGFyZSBnbG9iYWwge1xuICBpbnRlcmZhY2UgV2luZG93IHtcbiAgICBnYW1lPzogR2FtZUhhbmRsZTtcbiAgfVxufVxuIiwgImltcG9ydCB7IEVNSVRURVJfTUVUQSwgdHlwZSBGcmVxdWVuY3ksIHR5cGUgR2FtZVNjcmVlbiwgdHlwZSBMZXZlbENvbmZpZyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZENhbGxiYWNrcyB7XG4gIG9uU3RhcnQ6ICgpID0+IHZvaWQ7XG4gIG9uUmVzdGFydDogKCkgPT4gdm9pZDtcbiAgb25OZXh0TGV2ZWw6ICgpID0+IHZvaWQ7XG4gIG9uVG9nZ2xlRW1pdHRlcjogKGZyZXE6IEZyZXF1ZW5jeSkgPT4gdm9pZDtcbiAgb25Vc2VHYWRnZXQ6IChnYWRnZXQ6ICdqYW1tZXInIHwgJ3ByaXNtJyB8ICdzY2FubmVyJykgPT4gdm9pZDtcbiAgb25Ub2dnbGVNdXRlOiAoKSA9PiBib29sZWFuO1xufVxuXG5leHBvcnQgaW50ZXJmYWNlIEh1ZFJlbmRlclN0YXRlIHtcbiAgc2NyZWVuOiBHYW1lU2NyZWVuO1xuICBsZXZlbDogTGV2ZWxDb25maWc7XG4gIGxldmVsSW5kZXg6IG51bWJlcjtcbiAgdG90YWxMZXZlbHM6IG51bWJlcjtcbiAgamV3ZWxzQ29sbGVjdGVkOiBudW1iZXI7XG4gIGpld2Vsc1RvdGFsOiBudW1iZXI7XG4gIGxpdmVzOiBudW1iZXI7XG4gIG1heExpdmVzOiBudW1iZXI7XG4gIHNjb3JlOiBudW1iZXI7XG4gIGhpZ2hTY29yZTogbnVtYmVyO1xuICBhY2N1cmFjeTogbnVtYmVyO1xuICBzaGlmdFRpbWVyOiBudW1iZXI7XG4gIGFjdGl2ZUVtaXR0ZXJzOiBGcmVxdWVuY3lbXTtcbiAgZ2FkZ2V0czogeyBqYW1tZXI6IG51bWJlcjsgcHJpc206IG51bWJlcjsgc2Nhbm5lcjogbnVtYmVyIH07XG4gIGphbW1lckFjdGl2ZTogYm9vbGVhbjtcbiAgc2Nhbm5lckFjdGl2ZTogYm9vbGVhbjtcbiAgZXhpdFVubG9ja2VkOiBib29sZWFuO1xuICBtdXRlZDogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIEh1ZENvbnRyb2xsZXIge1xuICBwcml2YXRlIGNhbGxiYWNrczogSHVkQ2FsbGJhY2tzO1xuICBwcml2YXRlIGh1ZFJvb3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvb3QnKSE7XG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgcmVzdWx0T3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdyZXN1bHQtb3ZlcmxheScpITtcblxuICBwcml2YXRlIGVsTGV2ZWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWxldmVsJykhO1xuICBwcml2YXRlIGVsSmV3ZWxzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1qZXdlbHMnKSE7XG4gIHByaXZhdGUgZWxTaGlmdFBpbGwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNoaWZ0LXBpbGwnKSE7XG4gIHByaXZhdGUgZWxTaGlmdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc2hpZnQnKSE7XG4gIHByaXZhdGUgZWxIZWFydHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWhlYXJ0cycpITtcbiAgcHJpdmF0ZSBlbFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgcHJpdmF0ZSBlbEVtaXR0ZXJzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1lbWl0dGVycycpITtcbiAgcHJpdmF0ZSBlbFJ1bGVSZWFkb3V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ydWxlLXJlYWRvdXQnKSE7XG4gIHByaXZhdGUgZWxPYmplY3RpdmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLW9iamVjdGl2ZScpITtcblxuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5SZXN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1yZXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUmVzdWx0UHJpbWFyeSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdWx0LXByaW1hcnknKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGJ0bkphbW1lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tamFtbWVyJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuUHJpc20gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXByaXNtJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuU2Nhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tc2Nhbm5lcicpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGNoYXJnZUphbW1lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjaGFyZ2UtamFtbWVyJykhO1xuICBwcml2YXRlIGNoYXJnZVByaXNtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoYXJnZS1wcmlzbScpITtcbiAgcHJpdmF0ZSBjaGFyZ2VTY2FubmVyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2NoYXJnZS1zY2FubmVyJykhO1xuXG4gIHByaXZhdGUgcmVzdWx0S2lja2VyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3Jlc3VsdC1raWNrZXInKSE7XG4gIHByaXZhdGUgcmVzdWx0VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LXRpdGxlJykhO1xuICBwcml2YXRlIHJlc3VsdERlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzdWx0LWRlc2MnKSE7XG4gIHByaXZhdGUgcmVzU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLXNjb3JlJykhO1xuICBwcml2YXRlIHJlc0Jlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLWJlc3QnKSE7XG4gIHByaXZhdGUgcmVzQWNjdXJhY3kgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVzLWFjY3VyYWN5JykhO1xuXG4gIHByaXZhdGUgY3VycmVudFNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgYnVpbHRFbWl0dGVyS2V5ID0gJyc7XG4gIHByaXZhdGUgZW1pdHRlckJ1dHRvbnMgPSBuZXcgTWFwPEZyZXF1ZW5jeSwgSFRNTEJ1dHRvbkVsZW1lbnQ+KCk7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBIdWRDYWxsYmFja3MpIHtcbiAgICB0aGlzLmNhbGxiYWNrcyA9IGNhbGxiYWNrcztcbiAgICB0aGlzLmJpbmRFdmVudHMoKTtcbiAgICB0aGlzLmFwcGx5UG9pbnRlckNvcHkoKTtcbiAgfVxuXG4gIHByaXZhdGUgYXBwbHlQb2ludGVyQ29weSgpOiB2b2lkIHtcbiAgICBjb25zdCBpc1RvdWNoID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIGNvbnN0IGNvcHlFbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0aXRsZS1jb250cm9scy1jb3B5Jyk7XG4gICAgaWYgKGNvcHlFbCAmJiBpc1RvdWNoKSB7XG4gICAgICBjb3B5RWwudGV4dENvbnRlbnQgPSAnVGFwIGFkamFjZW50IHRpbGVzIHRvIG1vdmUgXHUyMDIyIFRhcCBFbWl0dGVycyAmIEdhZGdldHMgb24gdGhlIHJpZ2h0IHJhaWwnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydCgpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5SZXN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25SZXN0YXJ0KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBjb25zdCBtdXRlZCA9IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnU0ZYIE9GRicgOiAnU0ZYIE9OJztcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuSmFtbWVyLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Vc2VHYWRnZXQoJ2phbW1lcicpKTtcbiAgICB0aGlzLmJ0blByaXNtLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gdGhpcy5jYWxsYmFja3Mub25Vc2VHYWRnZXQoJ3ByaXNtJykpO1xuICAgIHRoaXMuYnRuU2Nhbm5lci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uVXNlR2FkZ2V0KCdzY2FubmVyJykpO1xuXG4gICAgdGhpcy5idG5SZXN1bHRQcmltYXJ5LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuY3VycmVudFNjcmVlbiA9PT0gJ2xldmVsY2xlYXInKSB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uTmV4dExldmVsKCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vblN0YXJ0KCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBwdWJsaWMgc3luYyhzdGF0ZTogSHVkUmVuZGVyU3RhdGUpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnJlbnRTY3JlZW4gPSBzdGF0ZS5zY3JlZW47XG5cbiAgICAvLyBWaXNpYmlsaXR5IG9mIG92ZXJsYXlzXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc3RhdGUuc2NyZWVuICE9PSAndGl0bGUnKTtcbiAgICB0aGlzLmh1ZFJvb3QuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc3RhdGUuc2NyZWVuID09PSAndGl0bGUnKTtcbiAgICBjb25zdCBzaG93UmVzdWx0ID1cbiAgICAgIHN0YXRlLnNjcmVlbiA9PT0gJ2xldmVsY2xlYXInIHx8IHN0YXRlLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJyB8fCBzdGF0ZS5zY3JlZW4gPT09ICd2aWN0b3J5JztcbiAgICB0aGlzLnJlc3VsdE92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIXNob3dSZXN1bHQpO1xuXG4gICAgLy8gVG9wIGJhclxuICAgIGNvbnN0IGx2bFN0ciA9IFN0cmluZyhzdGF0ZS5sZXZlbEluZGV4ICsgMSkucGFkU3RhcnQoMiwgJzAnKTtcbiAgICBjb25zdCB0b3RTdHIgPSBTdHJpbmcoc3RhdGUudG90YWxMZXZlbHMpLnBhZFN0YXJ0KDIsICcwJyk7XG4gICAgdGhpcy5lbExldmVsLnRleHRDb250ZW50ID0gYCR7bHZsU3RyfS8ke3RvdFN0cn1gO1xuICAgIHRoaXMuZWxKZXdlbHMudGV4dENvbnRlbnQgPSBgJHtzdGF0ZS5qZXdlbHNDb2xsZWN0ZWR9LyR7c3RhdGUuamV3ZWxzVG90YWx9YDtcbiAgICB0aGlzLmVsU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdGUuc2NvcmUpLnBhZFN0YXJ0KDQsICcwJyk7XG4gICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gc3RhdGUubXV0ZWQgPyAnU0ZYIE9GRicgOiAnU0ZYIE9OJztcblxuICAgIC8vIFNoaWZ0IGNvdW50ZG93blxuICAgIGNvbnN0IHNlY3MgPSBNYXRoLm1heCgwLCBNYXRoLmNlaWwoc3RhdGUuc2hpZnRUaW1lcikpO1xuICAgIHRoaXMuZWxTaGlmdC50ZXh0Q29udGVudCA9IGAke3NlY3N9c2A7XG4gICAgY29uc3QgdXJnZW50ID0gc2VjcyA8PSAxMCAmJiBzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICB0aGlzLmVsU2hpZnRQaWxsLmNsYXNzTGlzdC50b2dnbGUoJ3VyZ2VudCcsIHVyZ2VudCk7XG4gICAgdGhpcy5lbFNoaWZ0LmNsYXNzTGlzdC50b2dnbGUoJ2RhbmdlcicsIHVyZ2VudCk7XG4gICAgdGhpcy5lbFNoaWZ0LmNsYXNzTGlzdC50b2dnbGUoJ2dvbGQnLCAhdXJnZW50KTtcblxuICAgIC8vIEhlYXJ0c1xuICAgIGNvbnN0IHBpcHMgPSB0aGlzLmVsSGVhcnRzLnF1ZXJ5U2VsZWN0b3JBbGwoJy5oZWFydC1waXAnKTtcbiAgICBwaXBzLmZvckVhY2goKHBpcCwgaWR4KSA9PiB7XG4gICAgICBwaXAuY2xhc3NMaXN0LnRvZ2dsZSgnbG9zdCcsIGlkeCA+PSBzdGF0ZS5saXZlcyk7XG4gICAgfSk7XG5cbiAgICAvLyBFbWl0dGVyIGJ1dHRvbnMgKHJlYnVpbGQgb25seSB3aGVuIGxldmVsIGVtaXR0ZXJzIGNoYW5nZSlcbiAgICBjb25zdCBlbWl0dGVyS2V5ID0gc3RhdGUubGV2ZWwuYXZhaWxhYmxlRW1pdHRlcnMuam9pbignLCcpO1xuICAgIGlmIChlbWl0dGVyS2V5ICE9PSB0aGlzLmJ1aWx0RW1pdHRlcktleSkge1xuICAgICAgdGhpcy5idWlsdEVtaXR0ZXJLZXkgPSBlbWl0dGVyS2V5O1xuICAgICAgdGhpcy5lbEVtaXR0ZXJzLmlubmVySFRNTCA9ICcnO1xuICAgICAgdGhpcy5lbWl0dGVyQnV0dG9ucy5jbGVhcigpO1xuICAgICAgc3RhdGUubGV2ZWwuYXZhaWxhYmxlRW1pdHRlcnMuZm9yRWFjaCgoZnJlcSwgaWR4KSA9PiB7XG4gICAgICAgIGNvbnN0IG1ldGEgPSBFTUlUVEVSX01FVEFbZnJlcV07XG4gICAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgICBidG4uY2xhc3NOYW1lID0gJ2VtaXR0ZXItYnRuJztcbiAgICAgICAgYnRuLnN0eWxlLnNldFByb3BlcnR5KCctLWVtLWNvbG9yJywgbWV0YS5jb2xvckhleCk7XG4gICAgICAgIGJ0bi5pbm5lckhUTUwgPSBgPHNwYW4gY2xhc3M9XCJlbWl0dGVyLWRvdFwiPjwvc3Bhbj48c3Bhbj4ke21ldGEubGFiZWx9PC9zcGFuPjxzcGFuIGNsYXNzPVwia2V5LWhpbnRcIj4ke2lkeCArIDF9PC9zcGFuPmA7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHRoaXMuY2FsbGJhY2tzLm9uVG9nZ2xlRW1pdHRlcihmcmVxKSk7XG4gICAgICAgIHRoaXMuZWxFbWl0dGVycy5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgICB0aGlzLmVtaXR0ZXJCdXR0b25zLnNldChmcmVxLCBidG4pO1xuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gQWN0aXZlIGVtaXR0ZXIgaGlnaGxpZ2h0ICsgZGl2aXNpYmlsaXR5IHJlYWRvdXRcbiAgICB0aGlzLmVtaXR0ZXJCdXR0b25zLmZvckVhY2goKGJ0biwgZnJlcSkgPT4ge1xuICAgICAgYnRuLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHN0YXRlLmFjdGl2ZUVtaXR0ZXJzLmluY2x1ZGVzKGZyZXEpKTtcbiAgICB9KTtcblxuICAgIGlmIChzdGF0ZS5hY3RpdmVFbWl0dGVycy5sZW5ndGggPT09IDApIHtcbiAgICAgIHRoaXMuZWxSdWxlUmVhZG91dC50ZXh0Q29udGVudCA9ICdBY3RpdmF0ZSAxXHUyMDEzMiBsYXNlciBmcmVxdWVuY2llcyB0byBpbGx1bWluYXRlIHNhZmUgbXVsdGlwbGVzISc7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5hY3RpdmVFbWl0dGVycy5sZW5ndGggPT09IDEpIHtcbiAgICAgIGNvbnN0IGYgPSBzdGF0ZS5hY3RpdmVFbWl0dGVyc1swXTtcbiAgICAgIGNvbnN0IG1ldGEgPSBFTUlUVEVSX01FVEFbZl07XG4gICAgICB0aGlzLmVsUnVsZVJlYWRvdXQudGV4dENvbnRlbnQgPSBgJHttZXRhLmxhYmVsfTogJHttZXRhLnJ1bGVIaW50fS4gQWRkIGEgMm5kIGxhc2VyIGZvciBDb21tb24gTXVsdGlwbGVzIWA7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IFthLCBiXSA9IHN0YXRlLmFjdGl2ZUVtaXR0ZXJzO1xuICAgICAgY29uc3QgbGNtVmFsID0gbGNtKGEsIGIpO1xuICAgICAgY29uc3Qgc2FtcGxlcyA9IFtsY21WYWwsIGxjbVZhbCAqIDIsIGxjbVZhbCAqIDNdLmZpbHRlcigobikgPT4gbiA8PSAxMDApLmpvaW4oJywgJyk7XG4gICAgICB0aGlzLmVsUnVsZVJlYWRvdXQudGV4dENvbnRlbnQgPSBgXHUwMEQ3JHthfSAmIFx1MDBENyR7Yn0gQ1JPU1M6IENvbW1vbiBtdWx0aXBsZXMgb2YgJHtsY21WYWx9ICgke3NhbXBsZXN9Li4uKWA7XG4gICAgfVxuXG4gICAgLy8gR2FkZ2V0c1xuICAgIHRoaXMuY2hhcmdlSmFtbWVyLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLmdhZGdldHMuamFtbWVyKTtcbiAgICB0aGlzLmNoYXJnZVByaXNtLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLmdhZGdldHMucHJpc20pO1xuICAgIHRoaXMuY2hhcmdlU2Nhbm5lci50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS5nYWRnZXRzLnNjYW5uZXIpO1xuXG4gICAgdGhpcy5idG5KYW1tZXIuZGlzYWJsZWQgPSBzdGF0ZS5nYWRnZXRzLmphbW1lciA8PSAwICYmICFzdGF0ZS5qYW1tZXJBY3RpdmU7XG4gICAgdGhpcy5idG5QcmlzbS5kaXNhYmxlZCA9IHN0YXRlLmdhZGdldHMucHJpc20gPD0gMDtcbiAgICB0aGlzLmJ0blNjYW5uZXIuZGlzYWJsZWQgPSBzdGF0ZS5nYWRnZXRzLnNjYW5uZXIgPD0gMCAmJiAhc3RhdGUuc2Nhbm5lckFjdGl2ZTtcblxuICAgIHRoaXMuYnRuSmFtbWVyLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZS1nYWRnZXQnLCBzdGF0ZS5qYW1tZXJBY3RpdmUpO1xuICAgIHRoaXMuYnRuU2Nhbm5lci5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUtZ2FkZ2V0Jywgc3RhdGUuc2Nhbm5lckFjdGl2ZSk7XG5cbiAgICAvLyBPYmplY3RpdmUgYmFubmVyXG4gICAgaWYgKHN0YXRlLmV4aXRVbmxvY2tlZCkge1xuICAgICAgdGhpcy5lbE9iamVjdGl2ZS5pbm5lckhUTUwgPVxuICAgICAgICAnPHN0cm9uZz5FWElUIFVOTE9DS0VEITwvc3Ryb25nPiBSZWFjaCB0aGUgZ2xvd2luZyBWYXVsdCBFeHRyYWN0aW9uIFBvcnRhbCB0byBjbGVhciB0aGlzIGZsb29yISc7XG4gICAgfSBlbHNlIGlmIChzdGF0ZS5qYW1tZXJBY3RpdmUpIHtcbiAgICAgIHRoaXMuZWxPYmplY3RpdmUuaW5uZXJIVE1MID1cbiAgICAgICAgJzxzdHJvbmc+SkFNTUVSIEFDVElWRTo8L3N0cm9uZz4gU2VjdXJpdHkgZHJvbmVzIGZyb3plbiAmYW1wOyBhbGFybSBiYXJyaWVycyBzdXBwcmVzc2VkISc7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZWxPYmplY3RpdmUuaW5uZXJIVE1MID0gYDxzdHJvbmc+JHtzdGF0ZS5sZXZlbC5uYW1lLnRvVXBwZXJDYXNlKCl9Ojwvc3Ryb25nPiBTdGVwIG9uIGxpdCBtdWx0aXBsZXMuIENyb3NzIDxzdHJvbmc+MiBiZWFtczwvc3Ryb25nPiBvbiBhIEpld2VsIHRpbGUgdG8gY29sbGVjdCBpdCFgO1xuICAgIH1cblxuICAgIC8vIFJlc3VsdCBtb2RhbCBjb250ZW50XG4gICAgaWYgKHNob3dSZXN1bHQpIHtcbiAgICAgIHRoaXMucmVzU2NvcmUudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdGUuc2NvcmUpO1xuICAgICAgdGhpcy5yZXNCZXN0LnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLmhpZ2hTY29yZSk7XG4gICAgICB0aGlzLnJlc0FjY3VyYWN5LnRleHRDb250ZW50ID0gYCR7TWF0aC5yb3VuZChzdGF0ZS5hY2N1cmFjeSl9JWA7XG5cbiAgICAgIGlmIChzdGF0ZS5zY3JlZW4gPT09ICdsZXZlbGNsZWFyJykge1xuICAgICAgICB0aGlzLnJlc3VsdEtpY2tlci50ZXh0Q29udGVudCA9IGBWYXVsdCAwJHtzdGF0ZS5sZXZlbEluZGV4ICsgMX0gQnJlYWNoZWRgO1xuICAgICAgICB0aGlzLnJlc3VsdFRpdGxlLnRleHRDb250ZW50ID0gYCR7c3RhdGUubGV2ZWwubmFtZX0gQ2xlYXJlZGA7XG4gICAgICAgIHRoaXMucmVzdWx0RGVzYy50ZXh0Q29udGVudCA9ICdBbGwgdmF1bHQgamV3ZWxzIHNlY3VyZWQgYW5kIGV4dHJhY3Rpb24gcG9ydGFsIHJlYWNoZWQuJztcbiAgICAgICAgdGhpcy5idG5SZXN1bHRQcmltYXJ5LnRleHRDb250ZW50ID0gJ05leHQgVmF1bHQnO1xuICAgICAgfSBlbHNlIGlmIChzdGF0ZS5zY3JlZW4gPT09ICd2aWN0b3J5Jykge1xuICAgICAgICB0aGlzLnJlc3VsdEtpY2tlci50ZXh0Q29udGVudCA9ICdNYXN0ZXIgSGVpc3QgQ29tcGxldGUnO1xuICAgICAgICB0aGlzLnJlc3VsdFRpdGxlLnRleHRDb250ZW50ID0gJ0FsbCA1IFZhdWx0cyBDcmFja2VkISc7XG4gICAgICAgIHRoaXMucmVzdWx0RGVzYy50ZXh0Q29udGVudCA9XG4gICAgICAgICAgJ1lvdSBtYXN0ZXJlZCBtdWx0aXBsZXMsIGRpdmlzaWJpbGl0eSBydWxlcywgYW5kIGNvbW1vbi1tdWx0aXBsZSBsYXNlciBpbnRlcnNlY3Rpb25zISc7XG4gICAgICAgIHRoaXMuYnRuUmVzdWx0UHJpbWFyeS50ZXh0Q29udGVudCA9ICdQbGF5IEFnYWluJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMucmVzdWx0S2lja2VyLnRleHRDb250ZW50ID0gJ1NlY3VyaXR5IExvY2tkb3duJztcbiAgICAgICAgdGhpcy5yZXN1bHRUaXRsZS50ZXh0Q29udGVudCA9ICdJbnRlZ3JpdHkgRGVwbGV0ZWQnO1xuICAgICAgICB0aGlzLnJlc3VsdERlc2MudGV4dENvbnRlbnQgPVxuICAgICAgICAgICdBbGFybXMgb3Igc2VjdXJpdHkgZHJvbmVzIG5ldXRyYWxpemVkIHlvdXIgc3VpdC4gUmVjYWxpYnJhdGUgeW91ciBlbWl0dGVycyBhbmQgcmV0cnkhJztcbiAgICAgICAgdGhpcy5idG5SZXN1bHRQcmltYXJ5LnRleHRDb250ZW50ID0gJ1JldHJ5IEhlaXN0JztcbiAgICAgIH1cbiAgICB9XG4gIH1cbn1cblxuZnVuY3Rpb24gZ2NkKGE6IG51bWJlciwgYjogbnVtYmVyKTogbnVtYmVyIHtcbiAgbGV0IHggPSBNYXRoLmFicyhhKTtcbiAgbGV0IHkgPSBNYXRoLmFicyhiKTtcbiAgd2hpbGUgKHkgIT09IDApIHtcbiAgICBjb25zdCB0ID0geTtcbiAgICB5ID0geCAlIHk7XG4gICAgeCA9IHQ7XG4gIH1cbiAgcmV0dXJuIHggfHwgMTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGxjbShhOiBudW1iZXIsIGI6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiAoYSAqIGIpIC8gZ2NkKGEsIGIpO1xufVxuIiwgImltcG9ydCB7IGxvYWRTdGF0ZSwgc2F2ZVN0YXRlLCByZWdpc3RlckF1dG9TYXZlIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgVmF1bHRTYXZlUmVjb3JkIHtcbiAgc2NoZW1hVmVyc2lvbjogbnVtYmVyO1xuICBoaWdoU2NvcmU6IG51bWJlcjtcbiAgaGlnaGVzdFZhdWx0Q2xlYXJlZDogbnVtYmVyO1xufVxuXG5jb25zdCBERUZBVUxUX1JFQ09SRDogVmF1bHRTYXZlUmVjb3JkID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGhpZ2hlc3RWYXVsdENsZWFyZWQ6IDAsXG59O1xuXG5jb25zdCBTVE9SQUdFX0tFWSA9ICduZW9uX2xhc2VyX3ZhdWx0X3JlY29yZHNfdjEnO1xuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFZhdWx0UmVjb3JkcygpOiBQcm9taXNlPFZhdWx0U2F2ZVJlY29yZD4ge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFZhdWx0U2F2ZVJlY29yZD4+KFNUT1JBR0VfS0VZLCBERUZBVUxUX1JFQ09SRCk7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBoaWdoU2NvcmU6IE51bWJlci5pc0Zpbml0ZShyYXc/LmhpZ2hTY29yZSkgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3LmhpZ2hTY29yZSkpIDogMCxcbiAgICAgIGhpZ2hlc3RWYXVsdENsZWFyZWQ6IE51bWJlci5pc0Zpbml0ZShyYXc/LmhpZ2hlc3RWYXVsdENsZWFyZWQpXG4gICAgICAgID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5oaWdoZXN0VmF1bHRDbGVhcmVkKSlcbiAgICAgICAgOiAwLFxuICAgIH07XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiB7IC4uLkRFRkFVTFRfUkVDT1JEIH07XG4gIH1cbn1cblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RWYXVsdFJlY29yZHMocmVjb3JkOiBWYXVsdFNhdmVSZWNvcmQpOiBQcm9taXNlPHZvaWQ+IHtcbiAgdHJ5IHtcbiAgICBhd2FpdCBzYXZlU3RhdGUoU1RPUkFHRV9LRVksIHJlY29yZCk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIE5vbi1mYXRhbCBpbiByZXN0cmljdGVkIHByZXZpZXdzXG4gIH1cbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGJpbmRWYXVsdEF1dG9TYXZlKGdldFJlY29yZDogKCkgPT4gVmF1bHRTYXZlUmVjb3JkKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiByZWdpc3RlckF1dG9TYXZlKFxuICAgICgpID0+ICh7IFtTVE9SQUdFX0tFWV06IGdldFJlY29yZCgpIH0pLFxuICAgIHsgaW50ZXJ2YWxNczogMTIwMDAgfSxcbiAgKTtcbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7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Q0EsY0FBYyxNQUFpQjtBQUM3QixnQkFBTSxjQUFjLElBQUk7QUFBQSxRQUMxQjtBQUFBLFFBQ0EsVUFBVSxRQUF3QztBQUNoRCxpQkFBTyxNQUFNLFVBQVUsTUFBTTtBQUFBLFFBQy9CO0FBQUEsUUFDQSxjQUFjLElBQVksSUFBWTtBQUNwQyxpQkFBTyxNQUFNLGNBQWMsSUFBSSxFQUFFO0FBQUEsUUFDbkM7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUFBLEVBQ0Y7OztBTGx5Q0EsTUFBTSxTQUF1QztBQUFBLElBQzNDLE1BQU0sZUFBQUMsUUFBTztBQUFBLElBQ2IsUUFBUTtBQUFBLElBQ1IsaUJBQWlCO0FBQUEsSUFDakIsT0FBTztBQUFBLE1BQ0wsTUFBTSxlQUFBQSxRQUFPLE1BQU07QUFBQSxNQUNuQixZQUFZLGVBQUFBLFFBQU8sTUFBTTtBQUFBLE1BQ3pCLE9BQU8sT0FBTztBQUFBLE1BQ2QsUUFBUSxPQUFPO0FBQUEsSUFDakI7QUFBQSxJQUNBLFFBQVE7QUFBQSxNQUNOLFdBQVc7QUFBQSxNQUNYLGNBQWM7QUFBQSxNQUNkLGlCQUFpQjtBQUFBLElBQ25CO0FBQUEsSUFDQSxPQUFPLENBQUMsV0FBVyxVQUFVO0FBQUEsRUFDL0I7QUFFQSxNQUFNLE9BQU8sSUFBSSxlQUFBQSxRQUFPLEtBQUssTUFBTTtBQUduQyxTQUFPLGlCQUFpQixvQkFBb0IsQ0FBQyxPQUFPO0FBQ2xELE9BQUcsZUFBZTtBQUFBLEVBQ3BCLENBQUM7QUFFRCxTQUFPLGlCQUFpQix3QkFBd0IsTUFBTTtBQUNwRCxRQUFJLEtBQUssVUFBVTtBQUNqQixXQUFLLE1BQU0sUUFBUTtBQUFBLElBQ3JCO0FBQUEsRUFDRixDQUFDOyIsCiAgIm5hbWVzIjogWyJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJpbXBvcnRfcGhhc2VyIiwgIlBoYXNlciIsICJQaGFzZXIiXQp9Cg==
