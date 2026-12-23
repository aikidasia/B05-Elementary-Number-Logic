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

  // ../tmp/pf-build-phaser-shim-vQJ1T2/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-vQJ1T2/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // src/main.ts
  var import_phaser2 = __toESM(require_phaser_global_shim());

  // src/scenes/VaultScene.ts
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

  // src/systems/audio.ts
  var HorologyAudio = class {
    manager;
    bgmLoaded = false;
    bgmStarted = false;
    tickPhase = 0;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "decimal_vault_muted",
        defaultSfxMinGapMs: 35
      });
    }
    async preload() {
      if (this.bgmLoaded) return;
      try {
        const res = await this.manager.load({
          bgm: "assets/audio/horology_bgm.mp3"
        });
        this.bgmLoaded = res.loaded.includes("bgm");
      } catch {
        this.bgmLoaded = false;
      }
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 650 });
      }
    }
    isMuted() {
      return this.manager.isMuted();
    }
    toggleMute() {
      this.manager.unlock();
      const next = this.manager.toggleMute();
      if (!next && this.bgmLoaded && !this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 400 });
      }
      return next;
    }
    /** Soft mechanical pocket-watch escapement tick-tock */
    playTick() {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const freq = this.tickPhase % 2 === 0 ? 2250 : 1880;
      this.tickPhase++;
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now);
      osc.frequency.exponentialRampToValueAtTime(520, now + 0.022);
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(2400, now);
      filter.Q.setValueAtTime(3.2, now);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(0.07, now + 2e-3);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.026);
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.03);
    }
    /** Crisp brass gear ratchet click for UI, dragging, or zooming */
    playGearClick(pitchScale = 1) {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(1180 * pitchScale, now);
      osc.frequency.exponentialRampToValueAtTime(380 * pitchScale, now + 0.045);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(0.18, now + 3e-3);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.052);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.056);
    }
    /** Satisfying precision gear-lock chime + harmonic ping */
    playLockChime() {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const notes = [880, 1318.5, 1760];
      notes.forEach((freq, idx) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + idx * 0.045;
        osc.type = idx === 0 ? "triangle" : "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.linearRampToValueAtTime(idx === 0 ? 0.22 : 0.14, t + 8e-3);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.36);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.38);
      });
    }
    /** Mechanical grinding buzz when gears are out of ascending order */
    playGrind() {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc1 = ctx.createOscillator();
      const osc2 = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();
      osc1.type = "sawtooth";
      osc2.type = "square";
      osc1.frequency.setValueAtTime(112, now);
      osc1.frequency.linearRampToValueAtTime(84, now + 0.22);
      osc2.frequency.setValueAtTime(147, now);
      osc2.frequency.linearRampToValueAtTime(98, now + 0.22);
      filter.type = "bandpass";
      filter.frequency.setValueAtTime(620, now);
      filter.Q.setValueAtTime(2, now);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(0.16, now + 0.015);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.24);
      osc1.connect(filter);
      osc2.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      osc1.start(now);
      osc2.start(now);
      osc1.stop(now + 0.25);
      osc2.stop(now + 0.25);
    }
    /** Gentle spring recoil on wrong rounding benchmark */
    playErrorRecoil() {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(260, now);
      osc.frequency.exponentialRampToValueAtTime(125, now + 0.16);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(0.2, now + 8e-3);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.18);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      osc.stop(now + 0.19);
    }
    /** Precision bonus / stage cleared Westminster-style chime */
    playBonusChime() {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const chord = [523.25, 659.25, 783.99, 1046.5];
      chord.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        const t = now + i * 0.065;
        osc.type = "sine";
        osc.frequency.setValueAtTime(freq, t);
        gain.gain.setValueAtTime(1e-4, t);
        gain.gain.linearRampToValueAtTime(0.16, t + 0.01);
        gain.gain.exponentialRampToValueAtTime(1e-4, t + 0.48);
        osc.connect(gain);
        gain.connect(out);
        osc.start(t);
        osc.stop(t + 0.5);
      });
    }
    /** Thermal drift shimmer warning */
    playThermalWarn() {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const gain = ctx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(540, now);
      osc.frequency.linearRampToValueAtTime(610, now + 0.3);
      lfo.frequency.setValueAtTime(18, now);
      lfoGain.gain.setValueAtTime(24, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);
      gain.gain.setValueAtTime(1e-4, now);
      gain.gain.linearRampToValueAtTime(0.11, now + 0.05);
      gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.34);
      osc.connect(gain);
      gain.connect(out);
      osc.start(now);
      lfo.start(now);
      osc.stop(now + 0.36);
      lfo.stop(now + 0.36);
    }
    /** Cool vent stabilization hiss + chime */
    playCoolVent() {
      const ctx = this.manager.context;
      const out = this.manager.sfxGain;
      if (!ctx || !out || this.manager.isMuted()) return;
      const now = ctx.currentTime;
      const bufferSize = Math.floor(ctx.sampleRate * 0.18);
      const buffer = ctx.createBuffer(1, bufferSize, ctx.sampleRate);
      const data = buffer.getChannelData(0);
      for (let i = 0; i < bufferSize; i++) {
        data[i] = (Math.random() * 2 - 1) * (1 - i / bufferSize);
      }
      const noise = ctx.createBufferSource();
      noise.buffer = buffer;
      const filter = ctx.createBiquadFilter();
      filter.type = "highpass";
      filter.frequency.setValueAtTime(1800, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(1e-3, now + 0.18);
      noise.connect(filter);
      filter.connect(gain);
      gain.connect(out);
      noise.start(now);
      this.playGearClick(1.45);
    }
    playUpgradeUnlock() {
      this.playBonusChime();
    }
    dispose() {
      this.manager.dispose();
    }
  };

  // src/systems/puzzles.ts
  var SPRITE_CYCLE = [
    "brass_gear",
    "steel_gear",
    "balance_spring"
  ];
  function formatThousandths(thousandths, minDecimals = 1) {
    const safe = Math.round(thousandths);
    const whole = Math.floor(safe / 1e3);
    const rem = Math.abs(safe % 1e3);
    const frac3 = String(rem).padStart(3, "0");
    if (minDecimals >= 3) {
      return `${whole}.${frac3}`;
    }
    let trimmed = frac3.replace(/0+$/, "");
    while (trimmed.length < minDecimals) {
      trimmed += "0";
    }
    return `${whole}.${trimmed}`;
  }
  function formatTickLabel(value, zoomLevel) {
    const thousandths = Math.round(value * 1e3);
    if (zoomLevel === 0) {
      return `${Math.round(thousandths / 1e3)}`;
    }
    return formatThousandths(thousandths, zoomLevel);
  }
  function roundThousandthsToTarget(thousandths, target) {
    const unit = target === "tenth" ? 100 : 10;
    const remainder = thousandths % unit;
    const lower = thousandths - remainder;
    if (remainder * 2 >= unit) {
      return lower + unit;
    }
    return lower;
  }
  function getRoundingBounds(thousandths, target) {
    const unit = target === "tenth" ? 100 : 10;
    const lower = Math.floor(thousandths / unit) * unit;
    return { lower, upper: lower + unit };
  }
  function getRoundingExplanation(thousandths, target) {
    const rounded = roundThousandthsToTarget(thousandths, target);
    const { lower } = getRoundingBounds(thousandths, target);
    const decidingDigit = target === "tenth" ? Math.floor(thousandths % 100 / 10) : thousandths % 10;
    const placeName = target === "tenth" ? "hundredths" : "thousandths";
    const dir = rounded > lower ? "UP" : "DOWN";
    const cmp = decidingDigit >= 5 ? "\u2265 5" : "< 5";
    const formattedTarget = formatThousandths(rounded, target === "tenth" ? 1 : 2);
    return `Check the ${placeName} digit (${decidingDigit}): ${decidingDigit} ${cmp}, so round ${dir} to ${formattedTarget}.`;
  }
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }
  function shuffle(arr) {
    const copy = [...arr];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }
  function chooseModeForStage(stage, choice) {
    if (choice === "ascending") return "ascending";
    if (choice === "rounding") return "rounding";
    return stage % 2 === 1 ? "ascending" : "rounding";
  }
  function generatePuzzle(stage, choice) {
    const mode = chooseModeForStage(stage, choice);
    return mode === "ascending" ? generateAscendingPuzzle(stage) : generateRoundingPuzzle(stage);
  }
  function generateAscendingPuzzle(stage) {
    const whole = randInt(1, 8);
    const count = stage === 1 ? 3 : stage <= 3 ? 4 : 5;
    const values = /* @__PURE__ */ new Set();
    let recommendedZoom = 1;
    if (stage === 1) {
      const t = randInt(1, 7);
      values.add(whole * 1e3 + t * 100);
      values.add(whole * 1e3 + t * 10);
      values.add(whole * 1e3 + t * 100 + randInt(2, 8) * 10);
      recommendedZoom = 1;
    } else if (stage <= 3) {
      const tenth = randInt(1, 8);
      const base = whole * 1e3 + tenth * 100;
      const h = randInt(1, 6);
      values.add(base + h * 10 + randInt(1, 9));
      values.add(base + (h + 1) * 10);
      values.add(base + randInt(1, 9));
      while (values.size < count) {
        values.add(base + randInt(1, 95));
      }
      recommendedZoom = 2;
    } else {
      const tenth = randInt(1, 8);
      const hundredth = randInt(1, 7);
      const base = whole * 1e3 + tenth * 100 + hundredth * 10;
      values.add(base + 10);
      values.add(base + randInt(1, 4));
      values.add(base + randInt(5, 9));
      while (values.size < count) {
        values.add(base + randInt(11, 28));
      }
      recommendedZoom = 3;
    }
    const shuffledVals = shuffle(Array.from(values)).slice(0, count);
    const springs = shuffledVals.map((val, idx) => {
      const hasThousandths = val % 10 !== 0;
      const hasHundredths = val % 100 !== 0;
      const displayDecimals = hasThousandths ? 3 : hasHundredths ? 2 : 1;
      return {
        id: `spring_${stage}_${idx}`,
        baseThousandths: val,
        currentThousandths: val,
        displayDecimals,
        spriteKey: SPRITE_CYCLE[idx % SPRITE_CYCLE.length],
        slotIndex: null,
        drifting: false,
        driftDirection: Math.random() < 0.5 ? 1 : -1,
        driftProgress: 0,
        locked: false
      };
    });
    return {
      mode: "ascending",
      stage,
      promptTitle: `STAGE ${stage} \u2022 ASCENDING ORDER CALIBRATION`,
      promptHint: "Slot all springs from SMALLEST (left) to LARGEST (right). Zoom the scale to compare thousandths!",
      focusWhole: whole,
      recommendedZoom,
      springs
    };
  }
  function generateRoundingPuzzle(stage) {
    const whole = randInt(1, 8);
    const targetPlace = stage <= 2 ? "tenth" : stage % 2 === 0 ? "hundredth" : "tenth";
    let valThousandths;
    let displayDecimals;
    if (targetPlace === "tenth") {
      const tenth = randInt(0, 9);
      const hundredth = randInt(1, 9);
      const thousandth = stage >= 3 ? randInt(1, 9) : 0;
      valThousandths = whole * 1e3 + tenth * 100 + hundredth * 10 + thousandth;
      displayDecimals = thousandth > 0 ? 3 : 2;
    } else {
      const tenth = randInt(0, 9);
      const hundredth = randInt(0, 9);
      const thousandth = randInt(1, 9);
      valThousandths = whole * 1e3 + tenth * 100 + hundredth * 10 + thousandth;
      displayDecimals = 3;
    }
    const expected = roundThousandthsToTarget(valThousandths, targetPlace);
    const { lower, upper } = getRoundingBounds(valThousandths, targetPlace);
    const recommendedZoom = targetPlace === "tenth" ? 1 : 2;
    const placeUpper = targetPlace === "tenth" ? "TENTH (0.1)" : "HUNDREDTH (0.01)";
    return {
      mode: "rounding",
      stage,
      promptTitle: `STAGE ${stage} \u2022 ROUND TO NEAREST ${placeUpper}`,
      promptHint: `Zoom in and click the exact ${targetPlace} benchmark notch on the scale.`,
      targetPlace,
      baseThousandths: valThousandths,
      currentThousandths: valThousandths,
      displayDecimals,
      expectedBenchmarkThousandths: expected,
      lowerBenchmarkThousandths: lower,
      upperBenchmarkThousandths: upper,
      focusWhole: Math.floor(valThousandths / 1e3),
      recommendedZoom,
      drifting: false,
      driftDirection: Math.random() < 0.5 ? 1 : -1,
      driftProgress: 0
    };
  }

  // src/systems/numberLine.ts
  var ZOOM_LABELS = {
    0: "WHOLES (1)",
    1: "TENTHS (0.1)",
    2: "HUNDREDTHS (0.01)",
    3: "THOUSANDTHS (0.001)"
  };
  var ZOOM_SPAN = {
    0: 10,
    1: 1,
    2: 0.1,
    3: 0.01
  };
  var ZOOM_STEP = {
    0: 1,
    1: 0.1,
    2: 0.01,
    3: 1e-3
  };
  var TelescopingScale = class {
    level = 0;
    targetMin = 0;
    targetMax = 10;
    currentMin = 0;
    currentMax = 10;
    /** Reset to Wholes (0..10) immediately or smoothly */
    reset(immediate = false) {
      this.level = 0;
      this.targetMin = 0;
      this.targetMax = 10;
      if (immediate) {
        this.currentMin = 0;
        this.currentMax = 10;
      }
    }
    /** Smoothly interpolate current view toward target view */
    update(dtSec) {
      const t = Math.min(1, dtSec * 12);
      this.currentMin += (this.targetMin - this.currentMin) * t;
      this.currentMax += (this.targetMax - this.currentMax) * t;
      if (Math.abs(this.targetMin - this.currentMin) < 1e-6) {
        this.currentMin = this.targetMin;
      }
      if (Math.abs(this.targetMax - this.currentMax) < 1e-6) {
        this.currentMax = this.targetMax;
      }
    }
    /** Jump to a specific zoom level anchored around a decimal value */
    setLevel(level, anchorValue, immediate = false) {
      const clamped = Math.max(0, Math.min(3, level));
      this.level = clamped;
      if (clamped === 0) {
        this.targetMin = 0;
        this.targetMax = 10;
      } else {
        const center = anchorValue !== void 0 ? anchorValue : (this.targetMin + this.targetMax) / 2;
        const span = ZOOM_SPAN[clamped];
        const safeCenter = Math.max(0, Math.min(9.9999, center));
        const idx = Math.floor((safeCenter + 1e-9) / span);
        const min = Math.max(0, Math.min(10 - span, Math.round(idx * span * 1e3) / 1e3));
        this.targetMin = min;
        this.targetMax = Math.round((min + span) * 1e3) / 1e3;
      }
      if (immediate) {
        this.currentMin = this.targetMin;
        this.currentMax = this.targetMax;
      }
    }
    /** Zoom one level deeper centered on the segment containing value */
    zoomIn(anchorValue) {
      if (this.level >= 3) return false;
      const next = this.level + 1;
      this.setLevel(next, anchorValue);
      return true;
    }
    /** Zoom one level out while keeping current anchor aligned */
    zoomOut() {
      if (this.level <= 0) return false;
      const prev = this.level - 1;
      const mid = (this.targetMin + this.targetMax) / 2;
      this.setLevel(prev, mid);
      return true;
    }
    /** Pan left or right by one major interval at current zoom level */
    pan(direction) {
      if (this.level === 0) return false;
      const span = ZOOM_SPAN[this.level];
      const nextMin = Math.round((this.targetMin + direction * span) * 1e3) / 1e3;
      if (nextMin < -1e-6 || nextMin + span > 10 + 1e-6) return false;
      this.targetMin = Math.max(0, nextMin);
      this.targetMax = Math.round((this.targetMin + span) * 1e3) / 1e3;
      return true;
    }
    /** Map a decimal value to normalized [0..1] position along the current animated scale */
    valueToNorm(val) {
      const span = this.currentMax - this.currentMin;
      if (span <= 0) return 0;
      return (val - this.currentMin) / span;
    }
    /** Map normalized [0..1] coordinate to decimal value along target scale */
    normToValue(norm) {
      const clamped = Math.max(0, Math.min(1, norm));
      return this.targetMin + clamped * (this.targetMax - this.targetMin);
    }
    /** Return the 11 major tick values (indices 0..10) for the target view */
    getMajorTicks() {
      const step = ZOOM_STEP[this.level];
      const ticks = [];
      for (let i = 0; i <= 10; i++) {
        const val = Math.round((this.targetMin + i * step) * 1e3) / 1e3;
        ticks.push(val);
      }
      return ticks;
    }
    /** Build clickable breadcrumb trail from Wholes down to current level */
    getBreadcrumbs() {
      const items = [];
      const mid = (this.targetMin + this.targetMax) / 2;
      for (let lvl = 0; lvl <= this.level; lvl++) {
        const z = lvl;
        if (z === 0) {
          items.push({
            level: 0,
            label: "WHOLES",
            min: 0,
            max: 10,
            active: this.level === 0
          });
        } else {
          const span = ZOOM_SPAN[z];
          const idx = Math.floor((Math.max(0, Math.min(9.9999, mid)) + 1e-9) / span);
          const min = Math.round(idx * span * 1e3) / 1e3;
          const max = Math.round((min + span) * 1e3) / 1e3;
          const unitName = z === 1 ? "TENTHS" : z === 2 ? "HUNDREDTHS" : "THOUSANDTHS";
          items.push({
            level: z,
            label: `${formatTickLabel(min, z)}\u2013${formatTickLabel(max, z)} ${unitName}`,
            min,
            max,
            active: this.level === z
          });
        }
      }
      return items;
    }
  };

  // src/systems/storage.ts
  var SAVE_KEY = "decimal_vault_save_v1";
  var DEFAULT_SAVE = {
    schemaVersion: 1,
    highScore: 0,
    bestStage: 1,
    tokens: 0,
    upgrades: {
      precisionLoupe: false,
      thermalStabilizer: false,
      chronometerMainspring: false
    },
    totalCalibrations: 0
  };
  async function hydrateVaultSave() {
    const raw = await loadState(SAVE_KEY, null);
    if (!raw || typeof raw !== "object") {
      return structuredClone(DEFAULT_SAVE);
    }
    const upg = raw.upgrades && typeof raw.upgrades === "object" ? raw.upgrades : {};
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, Math.floor(raw.highScore)) : 0,
      bestStage: Number.isFinite(raw.bestStage) ? Math.max(1, Math.floor(raw.bestStage)) : 1,
      tokens: Number.isFinite(raw.tokens) ? Math.max(0, Math.floor(raw.tokens)) : 0,
      upgrades: {
        precisionLoupe: Boolean(upg.precisionLoupe),
        thermalStabilizer: Boolean(upg.thermalStabilizer),
        chronometerMainspring: Boolean(upg.chronometerMainspring)
      },
      totalCalibrations: Number.isFinite(raw.totalCalibrations) ? Math.max(0, Math.floor(raw.totalCalibrations)) : 0
    };
  }
  async function persistVaultSave(data) {
    await saveState(SAVE_KEY, data);
  }
  function bindVaultAutoSave(getSnapshot) {
    return registerAutoSave(() => getSnapshot(), {
      intervalMs: 12e3,
      key: SAVE_KEY
    });
  }

  // src/systems/ui.ts
  var UPGRADE_CATALOG = [
    {
      key: "precisionLoupe",
      name: "Precision Loupe",
      cost: 15,
      description: "Highlights the deciding place-value digit during rounding and flags misordered gears in the escapement rack."
    },
    {
      key: "thermalStabilizer",
      name: "Thermal Stabilizer",
      cost: 25,
      description: "Slows Thermal Drift by 60% and keeps delicate balance springs calibrated longer during heat fluctuations."
    },
    {
      key: "chronometerMainspring",
      name: "Chronometer Mainspring",
      cost: 35,
      description: "Adds +15s to starting chronometer time and grants +3s extra on every Precision Bonus."
    }
  ];
  var VaultOverlays = class {
    modalTitle;
    modalGuide;
    modalUpgrades;
    modalSummary;
    btnStart;
    upgradeList;
    upgradeTokenCount;
    selectedMode = "career";
    callbacks;
    returnTarget = "title";
    constructor(callbacks) {
      this.callbacks = callbacks;
      this.modalTitle = document.getElementById("modal-title");
      this.modalGuide = document.getElementById("modal-guide");
      this.modalUpgrades = document.getElementById("modal-upgrades");
      this.modalSummary = document.getElementById("modal-summary");
      this.btnStart = document.getElementById("btn-start");
      this.upgradeList = document.getElementById("upgrade-list");
      this.upgradeTokenCount = document.getElementById("upgrade-token-count");
      this.bindEvents();
    }
    bindEvents() {
      const modeBtns = document.querySelectorAll(".mode-btn");
      modeBtns.forEach((btn) => {
        btn.addEventListener("click", () => {
          this.callbacks.onClickSound();
          const mode = btn.dataset.mode;
          this.selectedMode = mode || "career";
          modeBtns.forEach((b) => b.classList.toggle("active", b === btn));
        });
      });
      this.btnStart.addEventListener("click", () => {
        if (this.btnStart.disabled) return;
        this.callbacks.onClickSound();
        this.hideAll();
        this.callbacks.onStart(this.selectedMode);
      });
      document.getElementById("btn-how-to-play")?.addEventListener("click", () => {
        this.callbacks.onClickSound();
        this.showGuide("title");
      });
      document.getElementById("btn-title-upgrades")?.addEventListener("click", () => {
        this.callbacks.onClickSound();
        this.returnTarget = "title";
        this.modalTitle.classList.add("hidden");
        this.modalUpgrades.classList.remove("hidden");
      });
      document.getElementById("btn-guide-close")?.addEventListener("click", () => {
        this.callbacks.onClickSound();
        this.modalGuide.classList.add("hidden");
        if (this.returnTarget === "title") {
          this.modalTitle.classList.remove("hidden");
        } else {
          this.callbacks.onCloseModal?.();
        }
      });
      document.getElementById("btn-upgrades-close")?.addEventListener("click", () => {
        this.callbacks.onClickSound();
        this.modalUpgrades.classList.add("hidden");
        if (this.returnTarget === "title") {
          this.modalTitle.classList.remove("hidden");
        } else if (this.returnTarget === "summary") {
          this.modalSummary.classList.remove("hidden");
        } else {
          this.callbacks.onCloseModal?.();
        }
      });
      document.getElementById("btn-replay")?.addEventListener("click", () => {
        this.callbacks.onClickSound();
        this.hideAll();
        this.callbacks.onReplay();
      });
      document.getElementById("btn-summary-upgrades")?.addEventListener("click", () => {
        this.callbacks.onClickSound();
        this.returnTarget = "summary";
        this.modalSummary.classList.add("hidden");
        this.modalUpgrades.classList.remove("hidden");
      });
      document.getElementById("btn-summary-title")?.addEventListener("click", () => {
        this.callbacks.onClickSound();
        this.callbacks.onReturnTitle();
      });
    }
    setReady(ready) {
      this.btnStart.disabled = !ready;
    }
    getSelectedMode() {
      return this.selectedMode;
    }
    hideAll() {
      this.modalTitle.classList.add("hidden");
      this.modalGuide.classList.add("hidden");
      this.modalUpgrades.classList.add("hidden");
      this.modalSummary.classList.add("hidden");
    }
    showTitle(save) {
      this.hideAll();
      this.syncStats(save);
      this.modalTitle.classList.remove("hidden");
    }
    showGuide(from) {
      this.returnTarget = from;
      this.hideAll();
      this.modalGuide.classList.remove("hidden");
    }
    showUpgrades(save, from) {
      this.returnTarget = from;
      this.syncStats(save);
      this.hideAll();
      this.modalUpgrades.classList.remove("hidden");
    }
    showSummary(stats) {
      this.hideAll();
      this.syncStats(stats.save);
      const heading = document.getElementById("summary-heading");
      const sub = document.getElementById("summary-subtitle");
      if (heading) {
        heading.textContent = stats.stagesCleared >= 5 ? "Master Horologist!" : "Chronometer Complete";
      }
      if (sub) {
        sub.textContent = stats.stagesCleared > 0 ? `You calibrated ${stats.stagesCleared} precision vault stage${stats.stagesCleared === 1 ? "" : "s"} with surgical accuracy.` : "Wind the escapement and try zooming deeper into tenths, hundredths, and thousandths.";
      }
      const setVal = (id, txt) => {
        const el = document.getElementById(id);
        if (el) el.textContent = txt;
      };
      setVal("sum-score", String(stats.score));
      setVal("sum-stages", String(stats.stagesCleared));
      setVal("sum-streak", String(stats.maxStreak));
      setVal("sum-tokens", `+${stats.runTokens}`);
      this.modalSummary.classList.remove("hidden");
    }
    syncStats(save) {
      const setVal = (id, txt) => {
        const el = document.getElementById(id);
        if (el) el.textContent = txt;
      };
      setVal("stat-best-score", String(save.highScore));
      setVal("stat-tokens", String(save.tokens));
      setVal("stat-best-stage", String(save.bestStage));
      this.upgradeTokenCount.textContent = String(save.tokens);
      this.renderUpgrades(save);
    }
    renderUpgrades(save) {
      this.upgradeList.innerHTML = "";
      for (const item of UPGRADE_CATALOG) {
        const owned = save.upgrades[item.key];
        const canAfford = save.tokens >= item.cost;
        const card = document.createElement("div");
        card.className = `upgrade-card${owned ? " owned" : ""}`;
        const info = document.createElement("div");
        info.className = "upgrade-info";
        const title = document.createElement("h4");
        title.textContent = item.name;
        const desc = document.createElement("p");
        desc.textContent = item.description;
        info.appendChild(title);
        info.appendChild(desc);
        const btn = document.createElement("button");
        btn.className = `upgrade-buy-btn${owned ? " owned" : ""}`;
        if (owned) {
          btn.textContent = "INSTALLED";
          btn.disabled = true;
        } else {
          btn.textContent = `${item.cost} RUBIES`;
          btn.disabled = !canAfford;
          btn.addEventListener("click", () => {
            const ok = this.callbacks.onBuyUpgrade(item.key, item.cost);
            if (ok) {
              this.renderUpgrades(save);
            }
          });
        }
        card.appendChild(info);
        card.appendChild(btn);
        this.upgradeList.appendChild(card);
      }
    }
  };

  // src/scenes/VaultScene.ts
  var VaultScene = class extends import_phaser.default.Scene {
    // Core systems
    audio;
    overlays;
    scaleModel = new TelescopingScale();
    saveData;
    unbindAutoSave = null;
    // Game state
    screen = "title";
    paused = false;
    modeChoice = "career";
    stage = 1;
    score = 0;
    streak = 0;
    maxStreak = 0;
    stagesCleared = 0;
    runTokens = 0;
    timeLeft = 90;
    stageMistakes = 0;
    puzzle = null;
    stageTransitioning = false;
    feedbackText = "";
    feedbackColor = "#2ee59d";
    feedbackTimer = 0;
    // Thermal drift state
    thermalTemp = 20;
    // Nominal 20.0°C
    thermalCooldown = 9;
    thermalActive = false;
    // Escapement ticking & grind timers
    tickAccum = 0;
    grindAccum = 0;
    ambientAngle = 0;
    // Layout geometry (recomputed on resize)
    W = 1280;
    H = 720;
    scaleBox = { x: 80, y: 150, w: 1120, h: 160, trackY: 245, padX: 46 };
    rackSlots = [];
    // Visual layers
    bgImage;
    bgGears = [];
    staticGfx;
    scaleGfx;
    fxGfx;
    hudTexts = {};
    hudRubyIcon;
    scaleTickLabels = [];
    breadcrumbTexts = [];
    dynamicButtons = [];
    hoverActionRect = null;
    // Ascending mode visuals
    springVisuals = [];
    selectedSpringId = null;
    rackSlotLabels = [];
    // Rounding mode visuals
    roundingContainer = null;
    roundingSpringImg = null;
    roundingReadoutText = null;
    roundingDecidingBadge = null;
    benchmarkButtons = [];
    // Particles & pulses
    sparks = [];
    pulses = [];
    floatingTexts = [];
    // Bound listener cleanup
    resizeHandler;
    wheelHandler;
    constructor() {
      super({ key: "VaultScene" });
    }
    init() {
      this.screen = "title";
      this.paused = false;
      this.stage = 1;
      this.score = 0;
      this.streak = 0;
      this.maxStreak = 0;
      this.stagesCleared = 0;
      this.runTokens = 0;
      this.timeLeft = 90;
      this.stageMistakes = 0;
      this.puzzle = null;
      this.stageTransitioning = false;
      this.feedbackText = "";
      this.feedbackTimer = 0;
      this.thermalTemp = 20;
      this.thermalCooldown = 9;
      this.thermalActive = false;
      this.selectedSpringId = null;
      this.sparks = [];
      this.pulses = [];
      this.floatingTexts = [];
      this.springVisuals = [];
      this.rackSlotLabels = [];
      this.benchmarkButtons = [];
      this.dynamicButtons = [];
    }
    preload() {
      this.load.image("watch_plate_bg", "assets/backgrounds/watch_plate_bg.png");
      this.load.image("brass_gear", "assets/sprites/brass_gear.png");
      this.load.image("steel_gear", "assets/sprites/steel_gear.png");
      this.load.image("balance_spring", "assets/sprites/balance_spring.png");
      this.load.image("ruby_bearing", "assets/sprites/ruby_bearing.png");
      this.load.image("loupe_emblem", "assets/sprites/loupe_emblem.png");
    }
    create() {
      this.W = this.scale.width;
      this.H = this.scale.height;
      this.audio = new HorologyAudio();
      void this.audio.preload();
      this.overlays = new VaultOverlays({
        onStart: (mode) => this.startNewRun(mode),
        onReplay: () => this.startNewRun(this.modeChoice),
        onReturnTitle: () => this.returnToTitle(),
        onBuyUpgrade: (key, cost) => this.purchaseUpgrade(key, cost),
        onClickSound: () => {
          this.audio.unlockAndStartBgm();
          this.audio.playGearClick(1.1);
        },
        onCloseModal: () => {
          if (this.screen === "playing") {
            this.paused = false;
          }
        }
      });
      this.bgImage = this.add.image(this.W / 2, this.H / 2, "watch_plate_bg").setDepth(0);
      const gearKeys = ["brass_gear", "steel_gear", "brass_gear", "steel_gear"];
      this.bgGears = gearKeys.map(
        (key) => this.add.image(0, 0, key).setAlpha(0.14).setDepth(1)
      );
      this.staticGfx = this.add.graphics().setDepth(5);
      this.scaleGfx = this.add.graphics().setDepth(10);
      this.fxGfx = this.add.graphics().setDepth(45);
      this.createHudObjects();
      this.setupInput();
      this.computeLayout();
      this.renderAllStaticAndScale();
      this.resizeHandler = (gameSize) => {
        this.W = gameSize.width;
        this.H = gameSize.height;
        this.computeLayout();
        this.repositionPuzzleVisuals();
        this.renderAllStaticAndScale();
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
        }
        if (this.wheelHandler) {
          this.input.off("wheel", this.wheelHandler);
        }
        if (this.unbindAutoSave) {
          this.unbindAutoSave();
          this.unbindAutoSave = null;
        }
      });
      this.registerWindowHandle();
      void hydrateVaultSave().then((loaded) => {
        this.saveData = loaded;
        this.overlays.syncStats(this.saveData);
        this.overlays.setReady(true);
        this.overlays.showTitle(this.saveData);
        this.unbindAutoSave = bindVaultAutoSave(() => this.saveData);
      });
    }
    createHudObjects() {
      const mono = (size, color = "#edf2f7", bold = true) => ({
        fontFamily: "SpaceMono, monospace",
        fontSize: `${size}px`,
        fontStyle: bold ? "bold" : "normal",
        color
      });
      const serif = (size, color = "#f7e6bf") => ({
        fontFamily: "Spectral, Georgia, serif",
        fontSize: `${size}px`,
        fontStyle: "bold",
        color
      });
      this.hudRubyIcon = this.add.image(0, 0, "ruby_bearing").setDepth(22).setVisible(false);
      this.hudTexts = {
        stage: this.add.text(0, 0, "STAGE 1", mono(14, "#f2cf7e")).setDepth(22),
        score: this.add.text(0, 0, "SCORE 0", mono(14, "#edf2f7")).setDepth(22),
        streak: this.add.text(0, 0, "STREAK 0", mono(13, "#2ee59d")).setDepth(22),
        tokens: this.add.text(0, 0, "0", mono(14, "#ff7b98")).setDepth(22),
        timer: this.add.text(0, 0, "01:30", mono(18, "#f7e6bf")).setOrigin(0.5, 0.5).setDepth(22),
        thermal: this.add.text(0, 0, "20.0\xB0C", mono(12, "#9eb0c2")).setOrigin(0.5, 0.5).setDepth(22),
        coolBtn: this.add.text(0, 0, "COOL", mono(11, "#14191f")).setOrigin(0.5, 0.5).setDepth(22),
        btnShop: this.add.text(0, 0, "SHOP", mono(12, "#f2cf7e")).setOrigin(0.5, 0.5).setDepth(22),
        btnHelp: this.add.text(0, 0, "?", mono(14, "#f2cf7e")).setOrigin(0.5, 0.5).setDepth(22),
        btnMute: this.add.text(0, 0, "SFX", mono(12, "#f2cf7e")).setOrigin(0.5, 0.5).setDepth(22),
        promptTitle: this.add.text(0, 0, "", serif(20, "#f7e6bf")).setOrigin(0.5, 0.5).setDepth(22),
        promptHint: this.add.text(0, 0, "", mono(12, "#c8d6e5", false)).setOrigin(0.5, 0.5).setDepth(22),
        zoomBadge: this.add.text(0, 0, "WHOLES (1)", mono(12, "#f2cf7e")).setOrigin(0.5, 0.5).setDepth(22),
        feedback: this.add.text(0, 0, "", mono(13, "#2ee59d")).setOrigin(0.5, 0.5).setDepth(35),
        zoomOutBtn: this.add.text(0, 0, "\u2212", mono(18, "#f7e6bf")).setOrigin(0.5, 0.5).setDepth(22),
        zoomInBtn: this.add.text(0, 0, "+", mono(18, "#f7e6bf")).setOrigin(0.5, 0.5).setDepth(22),
        panLeftBtn: this.add.text(0, 0, "\u25C0", mono(13, "#f2cf7e")).setOrigin(0.5, 0.5).setDepth(22),
        panRightBtn: this.add.text(0, 0, "\u25B6", mono(13, "#f2cf7e")).setOrigin(0.5, 0.5).setDepth(22),
        rackLeftLbl: this.add.text(0, 0, "\u25C4 SMALLEST", mono(11, "#d4a853")).setOrigin(0, 0.5).setDepth(22),
        rackRightLbl: this.add.text(0, 0, "LARGEST \u25BA", mono(11, "#d4a853")).setOrigin(1, 0.5).setDepth(22)
      };
      this.scaleTickLabels = [];
      for (let i = 0; i <= 10; i++) {
        const t = this.add.text(0, 0, "", mono(12, "#e2ebf3")).setOrigin(0.5, 0).setDepth(22);
        this.scaleTickLabels.push(t);
      }
      this.breadcrumbTexts = [];
      for (let i = 0; i < 4; i++) {
        const t = this.add.text(0, 0, "", mono(11, "#d4a853")).setOrigin(0, 0.5).setDepth(22);
        this.breadcrumbTexts.push(t);
      }
      this.setGameplayHudVisible(false);
    }
    setGameplayHudVisible(visible) {
      Object.values(this.hudTexts).forEach((t) => t.setVisible(visible));
      this.hudRubyIcon.setVisible(visible);
      this.scaleTickLabels.forEach((t) => t.setVisible(visible));
      this.breadcrumbTexts.forEach((t) => t.setVisible(visible));
      if (visible && this.puzzle) {
        const isAsc = this.puzzle.mode === "ascending";
        this.hudTexts.rackLeftLbl.setVisible(isAsc);
        this.hudTexts.rackRightLbl.setVisible(isAsc);
      }
    }
    setupInput() {
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing" || this.paused) return;
        this.audio.unlockAndStartBgm();
        for (const rect of this.dynamicButtons) {
          if (pointer.x >= rect.x && pointer.x <= rect.x + rect.w && pointer.y >= rect.y && pointer.y <= rect.y + rect.h) {
            rect.action();
            return;
          }
        }
        if (this.puzzle?.mode === "rounding" && !this.stageTransitioning) {
          for (const btn of this.benchmarkButtons) {
            if (pointer.x >= btn.x && pointer.x <= btn.x + btn.w && pointer.y >= btn.y && pointer.y <= btn.y + btn.h) {
              this.handleRoundingGuess(btn.thousandths, btn.x + btn.w / 2, btn.y + btn.h / 2);
              return;
            }
          }
        }
        const sb = this.scaleBox;
        if (pointer.x >= sb.x + sb.padX - 18 && pointer.x <= sb.x + sb.w - sb.padX + 18 && pointer.y >= sb.trackY - 46 && pointer.y <= sb.trackY + 48) {
          this.handleScaleClick(pointer.x, pointer.y);
          return;
        }
        if (this.puzzle?.mode === "ascending" && this.selectedSpringId && !this.stageTransitioning) {
          const slotIdx = this.findRackSlotAt(pointer.x, pointer.y);
          if (slotIdx !== -1) {
            this.placeSpringInSlot(this.selectedSpringId, slotIdx);
            this.selectedSpringId = null;
            return;
          }
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (this.screen !== "playing" || this.paused) return;
        this.hoverActionRect = null;
        for (const rect of this.dynamicButtons) {
          if (pointer.x >= rect.x && pointer.x <= rect.x + rect.w && pointer.y >= rect.y && pointer.y <= rect.y + rect.h) {
            this.hoverActionRect = rect;
            break;
          }
        }
      });
      this.wheelHandler = (pointer, _gameObjects, _deltaX, deltaY) => {
        if (this.screen !== "playing" || this.paused) return;
        this.audio.unlockAndStartBgm();
        const sb = this.scaleBox;
        const trackLeft = sb.x + sb.padX;
        const trackW = sb.w - sb.padX * 2;
        const norm = import_phaser.default.Math.Clamp((pointer.x - trackLeft) / trackW, 0, 1);
        const anchorVal = this.scaleModel.normToValue(norm);
        if (deltaY < 0) {
          if (this.scaleModel.zoomIn(anchorVal)) {
            this.audio.playGearClick(1.25);
          }
        } else if (deltaY > 0) {
          if (this.scaleModel.zoomOut()) {
            this.audio.playGearClick(0.85);
          }
        }
      };
      this.input.on("wheel", this.wheelHandler);
      this.input.keyboard?.on("keydown", (ev) => {
        if (this.screen !== "playing" || this.paused) return;
        if (ev.key === "+" || ev.key === "=") {
          if (this.scaleModel.zoomIn(this.getFocusAnchorValue())) {
            this.audio.playGearClick(1.25);
          }
        } else if (ev.key === "-" || ev.key === "_") {
          if (this.scaleModel.zoomOut()) {
            this.audio.playGearClick(0.85);
          }
        } else if (ev.key === "ArrowLeft") {
          if (this.scaleModel.pan(-1)) this.audio.playGearClick(0.95);
        } else if (ev.key === "ArrowRight") {
          if (this.scaleModel.pan(1)) this.audio.playGearClick(1.05);
        } else if (ev.key === "c" || ev.key === "C") {
          this.triggerCoolVent();
        } else if (ev.key === "m" || ev.key === "M") {
          this.audio.toggleMute();
        }
      });
    }
    getFocusAnchorValue() {
      if (!this.puzzle) return 5;
      if (this.puzzle.mode === "rounding") {
        return this.puzzle.currentThousandths / 1e3;
      }
      if (this.selectedSpringId) {
        const s = this.puzzle.springs.find((sp) => sp.id === this.selectedSpringId);
        if (s) return s.currentThousandths / 1e3;
      }
      if (this.puzzle.springs.length > 0) {
        const avg = this.puzzle.springs.reduce((acc, sp) => acc + sp.currentThousandths, 0) / this.puzzle.springs.length;
        return avg / 1e3;
      }
      return this.puzzle.focusWhole + 0.5;
    }
    handleScaleClick(px, py) {
      const sb = this.scaleBox;
      const trackLeft = sb.x + sb.padX;
      const trackW = sb.w - sb.padX * 2;
      const norm = import_phaser.default.Math.Clamp((px - trackLeft) / trackW, 0, 1);
      const clickedVal = this.scaleModel.normToValue(norm);
      if (this.puzzle?.mode === "rounding" && !this.stageTransitioning) {
        const rp = this.puzzle;
        const requiredLevel = rp.targetPlace === "tenth" ? 1 : 2;
        if (this.scaleModel.level >= requiredLevel) {
          const lowerNorm = this.scaleModel.valueToNorm(rp.lowerBenchmarkThousandths / 1e3);
          const upperNorm = this.scaleModel.valueToNorm(rp.upperBenchmarkThousandths / 1e3);
          const lowerX = trackLeft + lowerNorm * trackW;
          const upperX = trackLeft + upperNorm * trackW;
          const hitRadius = Math.max(28, trackW * 0.045);
          if (lowerNorm >= -0.02 && lowerNorm <= 1.02 && Math.abs(px - lowerX) <= hitRadius) {
            this.handleRoundingGuess(rp.lowerBenchmarkThousandths, lowerX, sb.trackY);
            return;
          }
          if (upperNorm >= -0.02 && upperNorm <= 1.02 && Math.abs(px - upperX) <= hitRadius) {
            this.handleRoundingGuess(rp.upperBenchmarkThousandths, upperX, sb.trackY);
            return;
          }
        }
      }
      if (this.scaleModel.level < 3) {
        this.scaleModel.zoomIn(clickedVal);
        this.audio.playGearClick(1.25);
        this.spawnPulse(px, py, 34, 13936723);
      } else {
        this.audio.playGearClick(1.4);
      }
    }
    // =========================================================================
    // GAME LIFECYCLE
    // =========================================================================
    startNewRun(mode) {
      this.audio.unlockAndStartBgm();
      this.modeChoice = mode;
      this.screen = "playing";
      this.paused = false;
      this.stage = 1;
      this.score = 0;
      this.streak = 0;
      this.maxStreak = 0;
      this.stagesCleared = 0;
      this.runTokens = 0;
      const baseTime = this.saveData?.upgrades.chronometerMainspring ? 105 : 90;
      this.timeLeft = baseTime;
      this.thermalTemp = 20;
      this.thermalCooldown = 9;
      this.thermalActive = false;
      this.feedbackText = "";
      this.feedbackTimer = 0;
      this.overlays.hideAll();
      this.setGameplayHudVisible(true);
      this.loadStage(1);
    }
    returnToTitle() {
      this.screen = "title";
      this.paused = false;
      this.clearPuzzleVisuals();
      this.setGameplayHudVisible(false);
      this.overlays.showTitle(this.saveData);
      this.renderAllStaticAndScale();
    }
    endRun() {
      this.screen = "gameover";
      this.paused = false;
      this.audio.playErrorRecoil();
      this.clearPuzzleVisuals();
      this.setGameplayHudVisible(false);
      if (this.saveData) {
        this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
        this.saveData.bestStage = Math.max(this.saveData.bestStage, this.stage);
        void persistVaultSave(this.saveData);
      }
      this.overlays.showSummary({
        score: this.score,
        stagesCleared: this.stagesCleared,
        maxStreak: this.maxStreak,
        runTokens: this.runTokens,
        save: this.saveData
      });
      this.renderAllStaticAndScale();
    }
    purchaseUpgrade(key, cost) {
      if (!this.saveData || this.saveData.upgrades[key] || this.saveData.tokens < cost) {
        return false;
      }
      this.saveData.tokens -= cost;
      this.saveData.upgrades[key] = true;
      this.audio.playUpgradeUnlock();
      this.overlays.syncStats(this.saveData);
      void persistVaultSave(this.saveData);
      if (this.puzzle?.mode === "rounding") {
        this.updateRoundingReadout();
      }
      return true;
    }
    // =========================================================================
    // STAGE LOADING & PUZZLE VISUALS
    // =========================================================================
    loadStage(stageNum) {
      this.stage = stageNum;
      this.stageMistakes = 0;
      this.stageTransitioning = false;
      this.selectedSpringId = null;
      this.thermalActive = false;
      this.thermalTemp = 20;
      this.thermalCooldown = Math.max(5.5, 11 - stageNum * 0.8);
      this.clearPuzzleVisuals();
      this.puzzle = generatePuzzle(stageNum, this.modeChoice);
      if (stageNum === 1) {
        this.scaleModel.reset(false);
      } else if (this.puzzle.mode === "rounding") {
        const startLevel = this.puzzle.targetPlace === "tenth" ? 0 : 1;
        this.scaleModel.setLevel(startLevel, this.puzzle.currentThousandths / 1e3, false);
      } else {
        this.scaleModel.setLevel(1, this.puzzle.focusWhole + 0.5, false);
      }
      this.hudTexts.promptTitle.setText(this.puzzle.promptTitle);
      this.hudTexts.promptHint.setText(this.puzzle.promptHint);
      this.hudTexts.rackLeftLbl.setVisible(this.puzzle.mode === "ascending");
      this.hudTexts.rackRightLbl.setVisible(this.puzzle.mode === "ascending");
      this.computeLayout();
      if (this.puzzle.mode === "ascending") {
        this.buildAscendingVisuals(this.puzzle);
      } else {
        this.buildRoundingVisuals(this.puzzle);
      }
      this.renderAllStaticAndScale();
    }
    clearPuzzleVisuals() {
      this.springVisuals.forEach((sv) => sv.container.destroy());
      this.springVisuals = [];
      this.rackSlotLabels.forEach((lbl) => lbl.destroy());
      this.rackSlotLabels = [];
      if (this.roundingContainer) {
        this.roundingContainer.destroy();
        this.roundingContainer = null;
      }
      this.roundingSpringImg = null;
      this.roundingReadoutText = null;
      this.roundingDecidingBadge = null;
      this.benchmarkButtons = [];
    }
    buildAscendingVisuals(puzzle) {
      const compact = this.H < 500;
      const n = puzzle.springs.length;
      const trayY = this.H - (compact ? 50 : 86);
      const spread = Math.min(this.W - 120, n * (compact ? 116 : 148));
      const startX = this.W / 2 - spread / 2 + spread / (2 * n);
      const stepX = spread / n;
      this.rackSlotLabels = [];
      for (let i = 0; i < n; i++) {
        const slot = this.rackSlots[i];
        const lbl = this.add.text(slot.x, slot.y + slot.r + (compact ? 10 : 14), `#${i + 1}`, {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "10px" : "11px",
          color: "#9eb0c2"
        }).setOrigin(0.5, 0.5).setDepth(16);
        this.rackSlotLabels.push(lbl);
      }
      const gearDisplaySize = compact ? 56 : 76;
      puzzle.springs.forEach((sp, i) => {
        const homeX = startX + i * stepX;
        const homeY = trayY;
        const container = this.add.container(homeX, homeY).setDepth(28);
        const ring = this.add.graphics();
        const sprite = this.add.image(0, 0, sp.spriteKey);
        sprite.setDisplaySize(gearDisplaySize, gearDisplaySize);
        const plate = this.add.graphics();
        const label = this.add.text(0, 0, formatThousandths(sp.currentThousandths, sp.displayDecimals), {
          fontFamily: "SpaceMono, monospace",
          fontSize: compact ? "13px" : "15px",
          fontStyle: "bold",
          color: "#fff8e7"
        }).setOrigin(0.5, 0.5);
        container.add([ring, sprite, plate, label]);
        const hitSize = Math.max(gearDisplaySize + 18, 64);
        container.setSize(hitSize, hitSize);
        container.setInteractive({ useHandCursor: true, draggable: true });
        const sv = {
          data: sp,
          container,
          sprite,
          ring,
          plate,
          label,
          homeX,
          homeY,
          dragging: false,
          grinding: false
        };
        this.drawSpringPlate(sv, false);
        let dragMoved = false;
        container.on("pointerdown", () => {
          if (this.screen !== "playing" || this.paused || this.stageTransitioning) return;
          this.audio.unlockAndStartBgm();
          this.audio.playGearClick(1.08);
          dragMoved = false;
          this.selectedSpringId = sp.id;
          container.setDepth(40);
        });
        container.on("dragstart", () => {
          if (this.screen !== "playing" || this.paused || this.stageTransitioning) return;
          sv.dragging = true;
          container.setDepth(42);
        });
        container.on("drag", (_pointer, dragX, dragY) => {
          if (!sv.dragging) return;
          if (Math.hypot(dragX - container.x, dragY - container.y) > 4) {
            dragMoved = true;
          }
          container.setPosition(dragX, dragY);
        });
        container.on("dragend", () => {
          if (!sv.dragging) return;
          sv.dragging = false;
          container.setDepth(28);
          if (!dragMoved) {
            this.snapSpringVisualToCurrentPos(sv);
            return;
          }
          const slotIdx = this.findRackSlotAt(container.x, container.y);
          if (slotIdx !== -1) {
            this.placeSpringInSlot(sp.id, slotIdx);
            this.selectedSpringId = null;
          } else {
            sp.slotIndex = null;
            this.snapSpringVisualToCurrentPos(sv);
            this.evaluateAscendingRack();
          }
        });
        this.springVisuals.push(sv);
      });
    }
    drawSpringPlate(sv, selected) {
      const compact = this.H < 500;
      const plateW = compact ? 68 : 80;
      const plateH = compact ? 22 : 25;
      sv.plate.clear();
      sv.plate.fillStyle(1054237, 0.92);
      sv.plate.fillRoundedRect(-plateW / 2, -plateH / 2, plateW, plateH, 6);
      let borderColor = 13936723;
      if (sv.data.locked) borderColor = 3073437;
      else if (sv.grinding) borderColor = 16734774;
      else if (sv.data.drifting) borderColor = 16096779;
      else if (selected) borderColor = 6220500;
      sv.plate.lineStyle(selected || sv.grinding ? 2.2 : 1.5, borderColor, 1);
      sv.plate.strokeRoundedRect(-plateW / 2, -plateH / 2, plateW, plateH, 6);
      sv.ring.clear();
      const radius = compact ? 31 : 41;
      if (selected) {
        sv.ring.lineStyle(2.5, 6220500, 0.9);
        sv.ring.strokeCircle(0, 0, radius + 3);
      } else if (sv.data.locked) {
        sv.ring.lineStyle(3, 3073437, 0.95);
        sv.ring.strokeCircle(0, 0, radius + 3);
      } else if (sv.grinding) {
        sv.ring.lineStyle(2.5, 16734774, 0.95);
        sv.ring.strokeCircle(0, 0, radius + 3);
      } else if (sv.data.drifting) {
        sv.ring.lineStyle(2.5, 16096779, 0.85);
        sv.ring.strokeCircle(0, 0, radius + 4);
      }
    }
    findRackSlotAt(x, y) {
      let best = -1;
      let bestDist = Infinity;
      for (let i = 0; i < this.rackSlots.length; i++) {
        const s = this.rackSlots[i];
        const d = Math.hypot(x - s.x, y - s.y);
        if (d <= s.r * 1.45 && d < bestDist) {
          best = i;
          bestDist = d;
        }
      }
      return best;
    }
    placeSpringInSlot(springId, targetSlot) {
      if (!this.puzzle || this.puzzle.mode !== "ascending") return;
      const moving = this.puzzle.springs.find((s) => s.id === springId);
      if (!moving) return;
      const prevSlot = moving.slotIndex;
      const occupant = this.puzzle.springs.find(
        (s) => s.slotIndex === targetSlot && s.id !== springId
      );
      if (occupant) {
        occupant.slotIndex = prevSlot;
      }
      moving.slotIndex = targetSlot;
      this.audio.playGearClick(1.2);
      this.springVisuals.forEach((sv) => this.snapSpringVisualToCurrentPos(sv));
      this.evaluateAscendingRack();
    }
    snapSpringVisualToCurrentPos(sv) {
      let tx = sv.homeX;
      let ty = sv.homeY;
      if (sv.data.slotIndex !== null && this.rackSlots[sv.data.slotIndex]) {
        tx = this.rackSlots[sv.data.slotIndex].x;
        ty = this.rackSlots[sv.data.slotIndex].y;
      }
      this.tweens.add({
        targets: sv.container,
        x: tx,
        y: ty,
        duration: 140,
        ease: "Cubic.easeOut"
      });
    }
    evaluateAscendingRack() {
      if (!this.puzzle || this.puzzle.mode !== "ascending" || this.stageTransitioning) return;
      const n = this.puzzle.springs.length;
      const bySlot = new Array(n).fill(null);
      for (const sv of this.springVisuals) {
        sv.grinding = false;
        if (sv.data.slotIndex !== null) {
          bySlot[sv.data.slotIndex] = sv;
        }
      }
      let anyGrind = false;
      for (let i = 0; i < n - 1; i++) {
        const left = bySlot[i];
        const right = bySlot[i + 1];
        if (left && right && left.data.currentThousandths > right.data.currentThousandths) {
          left.grinding = true;
          right.grinding = true;
          anyGrind = true;
          const mx = (this.rackSlots[i].x + this.rackSlots[i + 1].x) / 2;
          const my = this.rackSlots[i].y;
          this.spawnSparks(mx, my, 10, 16743222);
        }
      }
      if (anyGrind) {
        this.stageMistakes++;
        this.audio.playGrind();
        this.showFeedback(
          "ESCAPEMENT GRINDING! Adjacent gears are out of ascending order.",
          "#ff7b54",
          2.6
        );
        this.cameras.main.shake(120, 4e-3);
      }
      const allFilled = bySlot.every((s) => s !== null);
      if (allFilled && !anyGrind) {
        let sorted = true;
        for (let i = 0; i < n - 1; i++) {
          if (bySlot[i].data.currentThousandths > bySlot[i + 1].data.currentThousandths) {
            sorted = false;
            break;
          }
        }
        if (sorted) {
          this.handleStageSuccess();
        }
      }
    }
    // =========================================================================
    // ROUNDING MODE VISUALS & EVALUATION
    // =========================================================================
    buildRoundingVisuals(puzzle) {
      const compact = this.H < 500;
      const availTop = this.scaleBox.y + this.scaleBox.h + (compact ? 22 : 30);
      const centerY = availTop + (this.H - availTop) * 0.46;
      this.roundingContainer = this.add.container(this.W / 2, centerY).setDepth(24);
      const cardW = Math.min(560, this.W - 36);
      const spriteSize = compact ? 58 : 78;
      const springImg = this.add.image(-cardW * 0.34, compact ? -20 : -28, "steel_gear");
      springImg.setDisplaySize(spriteSize, spriteSize);
      this.roundingSpringImg = springImg;
      const readoutText = this.add.text(compact ? 18 : 22, compact ? -32 : -44, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "26px" : "36px",
        fontStyle: "bold",
        color: "#f7e6bf"
      }).setOrigin(0.5, 0.5);
      this.roundingReadoutText = readoutText;
      const decidingBadge = this.add.text(compact ? 18 : 22, compact ? -8 : -10, "", {
        fontFamily: "SpaceMono, monospace",
        fontSize: compact ? "11px" : "13px",
        color: "#2ee59d"
      }).setOrigin(0.5, 0.5);
      this.roundingDecidingBadge = decidingBadge;
      this.roundingContainer.add([springImg, readoutText, decidingBadge]);
      this.updateRoundingReadout();
      this.rebuildRoundingButtons();
    }
    updateRoundingReadout() {
      if (!this.puzzle || this.puzzle.mode !== "rounding" || !this.roundingReadoutText) return;
      const formatted = formatThousandths(this.puzzle.currentThousandths, this.puzzle.displayDecimals);
      this.roundingReadoutText.setText(`${formatted} mm`);
      if (this.roundingDecidingBadge) {
        const placeName = this.puzzle.targetPlace === "tenth" ? "HUNDREDTHS" : "THOUSANDTHS";
        const decidingDigit = this.puzzle.targetPlace === "tenth" ? Math.floor(this.puzzle.currentThousandths % 100 / 10) : this.puzzle.currentThousandths % 10;
        if (this.saveData?.upgrades.precisionLoupe) {
          const dir = decidingDigit >= 5 ? "\u2265 5 \u2192 ROUND UP" : "< 5 \u2192 ROUND DOWN";
          this.roundingDecidingBadge.setText(`LOUPE: ${placeName} DIGIT IS ${decidingDigit} (${dir})`).setColor("#2ee59d");
        } else {
          this.roundingDecidingBadge.setText(`TARGET: NEAREST ${this.puzzle.targetPlace.toUpperCase()}`).setColor("#d4a853");
        }
      }
    }
    rebuildRoundingButtons() {
      this.benchmarkButtons = [];
      if (!this.puzzle || this.puzzle.mode !== "rounding") return;
      const compact = this.H < 500;
      const availTop = this.scaleBox.y + this.scaleBox.h + (compact ? 22 : 30);
      const centerY = availTop + (this.H - availTop) * 0.46;
      const btnY = centerY + (compact ? 12 : 20);
      const btnW = compact ? 148 : 184;
      const btnH = compact ? 38 : 46;
      const gap = compact ? 16 : 26;
      const decimals = this.puzzle.targetPlace === "tenth" ? 1 : 2;
      const lowerLbl = formatThousandths(this.puzzle.lowerBenchmarkThousandths, decimals);
      const upperLbl = formatThousandths(this.puzzle.upperBenchmarkThousandths, decimals);
      this.benchmarkButtons.push(
        {
          thousandths: this.puzzle.lowerBenchmarkThousandths,
          x: this.W / 2 - btnW - gap / 2,
          y: btnY,
          w: btnW,
          h: btnH,
          label: `SNAP ${lowerLbl}`
        },
        {
          thousandths: this.puzzle.upperBenchmarkThousandths,
          x: this.W / 2 + gap / 2,
          y: btnY,
          w: btnW,
          h: btnH,
          label: `SNAP ${upperLbl}`
        }
      );
    }
    handleRoundingGuess(chosenThousandths, fxX, fxY) {
      if (!this.puzzle || this.puzzle.mode !== "rounding" || this.stageTransitioning) return;
      const expected = roundThousandthsToTarget(
        this.puzzle.currentThousandths,
        this.puzzle.targetPlace
      );
      if (chosenThousandths === expected) {
        this.spawnPulse(fxX, fxY, 64, 3073437);
        this.spawnSparks(fxX, fxY, 18, 3073437);
        this.handleStageSuccess();
      } else {
        this.stageMistakes++;
        this.streak = 0;
        this.audio.playErrorRecoil();
        this.spawnSparks(fxX, fxY, 12, 16734774);
        this.cameras.main.shake(110, 4e-3);
        const explanation = getRoundingExplanation(
          this.puzzle.currentThousandths,
          this.puzzle.targetPlace
        );
        this.showFeedback(explanation, "#ff8a65", 3.8);
      }
    }
    // =========================================================================
    // STAGE COMPLETION & PRECISION BONUSES
    // =========================================================================
    handleStageSuccess() {
      if (this.stageTransitioning) return;
      this.stageTransitioning = true;
      if (this.puzzle?.mode === "ascending") {
        this.puzzle.springs.forEach((sp) => sp.locked = true);
        this.rackSlots.forEach((slot) => {
          this.spawnPulse(slot.x, slot.y, slot.r * 1.9, 3073437);
          this.spawnSparks(slot.x, slot.y, 12, 3073437);
        });
      }
      this.stagesCleared++;
      const perfect = this.stageMistakes === 0;
      this.streak = perfect ? this.streak + 1 : 1;
      this.maxStreak = Math.max(this.maxStreak, this.streak);
      const basePts = 150 + this.stage * 45;
      const streakBonus = this.streak * 30;
      const earnedPts = basePts + (perfect ? streakBonus : 0);
      this.score += earnedPts;
      const mainspringExtra = this.saveData?.upgrades.chronometerMainspring ? 3 : 0;
      const timeBonus = (perfect ? 8 : 4) + (this.stage >= 3 ? 2 : 0) + mainspringExtra;
      this.timeLeft = Math.min(180, this.timeLeft + timeBonus);
      const earnedTokens = perfect ? 5 + Math.floor(this.stage / 2) : 3;
      this.runTokens += earnedTokens;
      if (this.saveData) {
        this.saveData.tokens += earnedTokens;
        this.saveData.totalCalibrations += 1;
        this.saveData.highScore = Math.max(this.saveData.highScore, this.score);
        this.saveData.bestStage = Math.max(this.saveData.bestStage, this.stage + 1);
        this.overlays.syncStats(this.saveData);
        void persistVaultSave(this.saveData);
      }
      this.audio.playLockChime();
      this.time.delayedCall(180, () => {
        if (this.screen === "playing") this.audio.playBonusChime();
      });
      const bonusMsg = perfect ? `PRECISION LOCK! +${earnedPts} PTS  \u2022  +${timeBonus}s BONUS  \u2022  +${earnedTokens} RUBIES` : `CALIBRATED! +${earnedPts} PTS  \u2022  +${timeBonus}s  \u2022  +${earnedTokens} RUBIES`;
      this.showFeedback(bonusMsg, "#2ee59d", 2);
      this.spawnFloatingText(this.W / 2, this.scaleBox.y + 30, `+${timeBonus}s PRECISION BONUS`, "#2ee59d");
      this.time.delayedCall(1250, () => {
        if (this.screen === "playing") {
          this.loadStage(this.stage + 1);
        }
      });
    }
    showFeedback(msg, color, duration) {
      this.feedbackText = msg;
      this.feedbackColor = color;
      this.feedbackTimer = duration;
      this.hudTexts.feedback.setText(msg).setColor(color).setVisible(true);
    }
    spawnFloatingText(x, y, text, color) {
      const obj = this.add.text(x, y, text, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "16px",
        fontStyle: "bold",
        color,
        stroke: "#0b0f14",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(50);
      this.floatingTexts.push({ obj, vy: -34, life: 1.35, maxLife: 1.35 });
    }
    spawnSparks(x, y, count, color) {
      for (let i = 0; i < count; i++) {
        const ang = Math.random() * Math.PI * 2;
        const spd = 65 + Math.random() * 145;
        this.sparks.push({
          x,
          y,
          vx: Math.cos(ang) * spd,
          vy: Math.sin(ang) * spd - 20,
          life: 0.35 + Math.random() * 0.25,
          maxLife: 0.6,
          color,
          size: 2 + Math.random() * 2.5
        });
      }
    }
    spawnPulse(x, y, maxRadius, color) {
      this.pulses.push({
        x,
        y,
        radius: 10,
        maxRadius,
        life: 0.45,
        maxLife: 0.45,
        color
      });
    }
    // =========================================================================
    // THERMAL DRIFT MECHANIC
    // =========================================================================
    triggerCoolVent() {
      if (!this.thermalActive || !this.puzzle) return;
      this.thermalActive = false;
      this.thermalTemp = 20;
      this.thermalCooldown = this.saveData?.upgrades.thermalStabilizer ? 15 : 9.5;
      this.audio.playCoolVent();
      if (this.puzzle.mode === "ascending") {
        this.puzzle.springs.forEach((sp) => {
          sp.drifting = false;
          sp.driftProgress = 0;
        });
      } else {
        this.puzzle.drifting = false;
        this.puzzle.driftProgress = 0;
      }
      this.showFeedback("THERMAL VENT ENGAGED \u2014 Springs stabilized at 20.0\xB0C", "#5eead4", 2);
      this.spawnPulse(this.W / 2, 28, 42, 6220500);
    }
    updateThermalDrift(dt) {
      if (this.stage < 2 || !this.puzzle || this.stageTransitioning) return;
      const stabilizerMult = this.saveData?.upgrades.thermalStabilizer ? 0.4 : 1;
      if (!this.thermalActive) {
        this.thermalCooldown -= dt * stabilizerMult;
        this.thermalTemp += (20 - this.thermalTemp) * Math.min(1, dt * 3);
        if (this.thermalCooldown <= 0) {
          this.thermalActive = true;
          this.audio.playThermalWarn();
          if (this.puzzle.mode === "ascending") {
            const candidates = this.puzzle.springs.filter((s) => !s.locked);
            if (candidates.length > 0) {
              const pick = candidates[Math.floor(Math.random() * candidates.length)];
              pick.drifting = true;
              pick.driftProgress = 0;
            }
          } else {
            this.puzzle.drifting = true;
            this.puzzle.driftProgress = 0;
          }
          this.showFeedback(
            "THERMAL DRIFT! Heat is warming a spring \u2014 tap COOL or lock it quickly!",
            "#f59e0b",
            2.8
          );
        }
        return;
      }
      this.thermalTemp = Math.min(34.5, this.thermalTemp + dt * 2.1 * stabilizerMult);
      if (this.puzzle.mode === "ascending") {
        const drifting = this.puzzle.springs.find((s) => s.drifting && !s.locked);
        if (drifting) {
          drifting.driftProgress += dt * stabilizerMult;
          if (drifting.driftProgress >= 3.2) {
            drifting.driftProgress = 0;
            const nextVal = import_phaser.default.Math.Clamp(
              drifting.currentThousandths + drifting.driftDirection,
              100,
              9900
            );
            const collision = this.puzzle.springs.some(
              (s) => s.id !== drifting.id && s.currentThousandths === nextVal
            );
            if (!collision) {
              drifting.currentThousandths = nextVal;
              drifting.displayDecimals = 3;
              const sv = this.springVisuals.find((v) => v.data.id === drifting.id);
              if (sv) {
                sv.label.setText(formatThousandths(drifting.currentThousandths, 3));
                this.spawnSparks(sv.container.x, sv.container.y, 6, 16096779);
              }
              this.evaluateAscendingRack();
            }
          }
        }
      } else if (this.puzzle.drifting) {
        this.puzzle.driftProgress += dt * stabilizerMult;
        if (this.puzzle.driftProgress >= 3.4) {
          this.puzzle.driftProgress = 0;
          const nextVal = import_phaser.default.Math.Clamp(
            this.puzzle.currentThousandths + this.puzzle.driftDirection,
            101,
            9899
          );
          this.puzzle.currentThousandths = nextVal;
          this.puzzle.displayDecimals = 3;
          const { lower, upper } = getRoundingBounds(nextVal, this.puzzle.targetPlace);
          this.puzzle.lowerBenchmarkThousandths = lower;
          this.puzzle.upperBenchmarkThousandths = upper;
          this.puzzle.expectedBenchmarkThousandths = roundThousandthsToTarget(
            nextVal,
            this.puzzle.targetPlace
          );
          this.updateRoundingReadout();
          this.rebuildRoundingButtons();
        }
      }
    }
    // =========================================================================
    // MAIN SIMULATION LOOP (supports deterministic sim(seconds))
    // =========================================================================
    update(_time, delta) {
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.ambientAngle += dt * 0.22;
      this.bgGears.forEach((g, idx) => {
        g.rotation = this.ambientAngle * (idx % 2 === 0 ? 1 : -0.75);
      });
      if (this.screen !== "playing" || this.paused) {
        return;
      }
      this.scaleModel.update(dt);
      if (!this.stageTransitioning) {
        this.timeLeft = Math.max(0, this.timeLeft - dt);
        if (this.timeLeft <= 0) {
          this.endRun();
          return;
        }
      }
      this.tickAccum += dt;
      if (this.tickAccum >= 1) {
        this.tickAccum -= 1;
        this.audio.playTick();
      }
      this.updateThermalDrift(dt);
      if (this.feedbackTimer > 0) {
        this.feedbackTimer -= dt;
        if (this.feedbackTimer <= 0) {
          this.hudTexts.feedback.setVisible(false);
        }
      }
      let hasGrinding = false;
      this.springVisuals.forEach((sv, idx) => {
        if (sv.data.locked) {
          sv.sprite.rotation += dt * (idx % 2 === 0 ? 1.8 : -1.8);
        } else if (sv.grinding) {
          hasGrinding = true;
          sv.sprite.rotation = Math.sin(this.ambientAngle * 55 + idx) * 0.14;
        } else if (sv.data.drifting) {
          sv.sprite.rotation += dt * 0.65;
        } else if (sv.data.slotIndex !== null) {
          sv.sprite.rotation += dt * 0.25;
        }
        this.drawSpringPlate(sv, this.selectedSpringId === sv.data.id);
      });
      if (hasGrinding) {
        this.grindAccum += dt;
        if (this.grindAccum >= 0.85) {
          this.grindAccum = 0;
          const firstGrind = this.springVisuals.find((s) => s.grinding);
          if (firstGrind) {
            this.spawnSparks(firstGrind.container.x + 26, firstGrind.container.y, 4, 16743222);
          }
        }
      } else {
        this.grindAccum = 0;
      }
      if (this.roundingSpringImg) {
        const speed = this.puzzle?.mode === "rounding" && this.puzzle.drifting ? 1.4 : 0.35;
        this.roundingSpringImg.rotation += dt * speed;
      }
      for (let i = this.sparks.length - 1; i >= 0; i--) {
        const p = this.sparks[i];
        p.x += p.vx * dt;
        p.y += p.vy * dt;
        p.vy += 240 * dt;
        p.life -= dt;
        if (p.life <= 0) this.sparks.splice(i, 1);
      }
      for (let i = this.pulses.length - 1; i >= 0; i--) {
        const r = this.pulses[i];
        r.life -= dt;
        const pct = 1 - Math.max(0, r.life / r.maxLife);
        r.radius = 12 + (r.maxRadius - 12) * pct;
        if (r.life <= 0) this.pulses.splice(i, 1);
      }
      for (let i = this.floatingTexts.length - 1; i >= 0; i--) {
        const ft = this.floatingTexts[i];
        ft.obj.y += ft.vy * dt;
        ft.life -= dt;
        ft.obj.setAlpha(Math.max(0, ft.life / ft.maxLife));
        if (ft.life <= 0) {
          ft.obj.destroy();
          this.floatingTexts.splice(i, 1);
        }
      }
      this.renderAllStaticAndScale();
    }
    // =========================================================================
    // LAYOUT & RENDERING
    // =========================================================================
    computeLayout() {
      const W = this.W;
      const H = this.H;
      const compact = H < 500;
      const narrow = W < 760;
      if (this.bgImage) {
        const sx = W / this.bgImage.width;
        const sy = H / this.bgImage.height;
        const sc = Math.max(sx, sy);
        this.bgImage.setPosition(W / 2, H / 2).setScale(sc);
      }
      const gearPos = [
        [W * 0.08, H * 0.22, compact ? 110 : 170],
        [W * 0.92, H * 0.24, compact ? 100 : 155],
        [W * 0.1, H * 0.84, compact ? 105 : 165],
        [W * 0.91, H * 0.82, compact ? 115 : 180]
      ];
      this.bgGears.forEach((g, i) => {
        g.setPosition(gearPos[i][0], gearPos[i][1]).setDisplaySize(gearPos[i][2], gearPos[i][2]);
      });
      const topHudH = compact ? 42 : 52;
      const bannerH = compact ? 44 : 58;
      const sideMargin = Math.max(16, Math.min(48, W * 0.04));
      const scaleY = topHudH + bannerH + (compact ? 6 : 12);
      const scaleH = compact ? Math.max(114, H * 0.34) : Math.max(152, Math.min(188, H * 0.27));
      this.scaleBox = {
        x: sideMargin,
        y: scaleY,
        w: W - sideMargin * 2,
        h: scaleH,
        trackY: scaleY + scaleH * 0.62,
        padX: narrow ? 26 : 44
      };
      const hudMidY = topHudH / 2;
      const leftPad = Math.max(18, sideMargin);
      this.hudTexts.stage.setPosition(leftPad, hudMidY).setOrigin(0, 0.5).setFontSize(compact ? 12 : 14);
      this.hudTexts.score.setPosition(leftPad + (narrow ? 78 : 104), hudMidY).setOrigin(0, 0.5).setFontSize(compact ? 12 : 14);
      this.hudTexts.streak.setPosition(leftPad + (narrow ? 164 : 226), hudMidY).setOrigin(0, 0.5).setFontSize(compact ? 11 : 13).setVisible(this.screen === "playing" && !narrow);
      const tokenX = narrow ? leftPad + 168 : leftPad + 330;
      this.hudRubyIcon.setPosition(tokenX, hudMidY).setDisplaySize(compact ? 18 : 22, compact ? 18 : 22);
      this.hudTexts.tokens.setPosition(tokenX + 14, hudMidY).setOrigin(0, 0.5).setFontSize(compact ? 12 : 14);
      this.hudTexts.timer.setPosition(W * 0.5, hudMidY).setFontSize(compact ? 16 : 20);
      const thermX = W * 0.5 + (narrow ? 76 : 108);
      this.hudTexts.thermal.setPosition(thermX, hudMidY).setFontSize(compact ? 11 : 12);
      this.hudTexts.coolBtn.setPosition(thermX + (narrow ? 48 : 56), hudMidY);
      const rightEdge = W - leftPad;
      this.hudTexts.btnMute.setPosition(rightEdge - 22, hudMidY);
      this.hudTexts.btnHelp.setPosition(rightEdge - 66, hudMidY);
      this.hudTexts.btnShop.setPosition(rightEdge - 116, hudMidY);
      this.hudTexts.promptTitle.setPosition(W / 2, topHudH + (compact ? 15 : 21)).setFontSize(compact ? 15 : 21);
      this.hudTexts.promptHint.setPosition(W / 2, topHudH + (compact ? 33 : 44)).setFontSize(compact ? 10 : 12);
      this.hudTexts.feedback.setPosition(W / 2, this.scaleBox.y + this.scaleBox.h + (compact ? 13 : 17)).setFontSize(compact ? 11 : 13);
      const count = this.puzzle?.mode === "ascending" ? this.puzzle.springs.length : 4;
      const rackY = this.scaleBox.y + this.scaleBox.h + (compact ? 58 : 88);
      const slotR = compact ? 31 : 44;
      const slotSpacing = Math.min(compact ? 94 : 132, (W - sideMargin * 2 - 40) / count);
      const rackStartX = W / 2 - (count - 1) * slotSpacing / 2;
      this.rackSlots = [];
      for (let i = 0; i < count; i++) {
        this.rackSlots.push({
          x: rackStartX + i * slotSpacing,
          y: rackY,
          r: slotR
        });
      }
      if (this.rackSlots.length > 0) {
        this.hudTexts.rackLeftLbl.setPosition(this.rackSlots[0].x - slotR, rackY - slotR - (compact ? 11 : 14));
        this.hudTexts.rackRightLbl.setPosition(
          this.rackSlots[this.rackSlots.length - 1].x + slotR,
          rackY - slotR - (compact ? 11 : 14)
        );
      }
    }
    repositionPuzzleVisuals() {
      if (!this.puzzle) return;
      const compact = this.H < 500;
      if (this.puzzle.mode === "ascending") {
        const n = this.puzzle.springs.length;
        const trayY = this.H - (compact ? 50 : 86);
        const spread = Math.min(this.W - 120, n * (compact ? 116 : 148));
        const startX = this.W / 2 - spread / 2 + spread / (2 * n);
        const stepX = spread / n;
        this.springVisuals.forEach((sv, i) => {
          sv.homeX = startX + i * stepX;
          sv.homeY = trayY;
          if (!sv.dragging) {
            if (sv.data.slotIndex !== null && this.rackSlots[sv.data.slotIndex]) {
              sv.container.setPosition(
                this.rackSlots[sv.data.slotIndex].x,
                this.rackSlots[sv.data.slotIndex].y
              );
            } else {
              sv.container.setPosition(sv.homeX, sv.homeY);
            }
          }
        });
        this.rackSlotLabels.forEach((lbl, i) => {
          if (this.rackSlots[i]) {
            lbl.setPosition(this.rackSlots[i].x, this.rackSlots[i].y + this.rackSlots[i].r + (compact ? 10 : 14));
          }
        });
      } else if (this.roundingContainer) {
        const availTop = this.scaleBox.y + this.scaleBox.h + (compact ? 22 : 30);
        const centerY = availTop + (this.H - availTop) * 0.46;
        this.roundingContainer.setPosition(this.W / 2, centerY);
        this.rebuildRoundingButtons();
      }
    }
    renderAllStaticAndScale() {
      this.staticGfx.clear();
      this.scaleGfx.clear();
      this.fxGfx.clear();
      this.dynamicButtons = [];
      this.staticGfx.lineStyle(3, 13936723, 0.35);
      this.staticGfx.strokeRect(6, 6, this.W - 12, this.H - 12);
      if (this.screen !== "playing") {
        return;
      }
      const compact = this.H < 500;
      const topHudH = compact ? 42 : 52;
      const sb = this.scaleBox;
      this.staticGfx.fillStyle(1054237, 0.94);
      this.staticGfx.fillRect(0, 0, this.W, topHudH);
      this.staticGfx.lineStyle(1.5, 13936723, 0.55);
      this.staticGfx.lineBetween(0, topHudH, this.W, topHudH);
      const bannerH = compact ? 42 : 54;
      const bannerW = Math.min(this.W - 32, Math.max(540, this.hudTexts.promptHint.width + 52));
      this.staticGfx.fillStyle(988445, 0.92);
      this.staticGfx.fillRoundedRect(this.W / 2 - bannerW / 2, topHudH + 4, bannerW, bannerH, 10);
      this.staticGfx.lineStyle(1.4, 13936723, 0.58);
      this.staticGfx.strokeRoundedRect(this.W / 2 - bannerW / 2, topHudH + 4, bannerW, bannerH, 10);
      if (this.feedbackTimer > 0 && this.hudTexts.feedback.visible) {
        const fbW = Math.min(this.W - 32, this.hudTexts.feedback.width + 32);
        const fbH = compact ? 22 : 26;
        const fbY = this.hudTexts.feedback.y;
        this.fxGfx.fillStyle(856858, 0.94);
        this.fxGfx.fillRoundedRect(this.W / 2 - fbW / 2, fbY - fbH / 2, fbW, fbH, 8);
        this.fxGfx.lineStyle(1.2, 13936723, 0.7);
        this.fxGfx.strokeRoundedRect(this.W / 2 - fbW / 2, fbY - fbH / 2, fbW, fbH, 8);
      }
      const mins = Math.floor(this.timeLeft / 60);
      const secs = Math.floor(this.timeLeft % 60);
      this.hudTexts.stage.setText(`STG ${this.stage}`);
      this.hudTexts.score.setText(`SCORE ${this.score}`);
      this.hudTexts.streak.setText(`STREAK ${this.streak}`);
      this.hudTexts.tokens.setText(`${this.saveData ? this.saveData.tokens : 0}`);
      this.hudTexts.timer.setText(`${String(mins).padStart(2, "0")}:${String(secs).padStart(2, "0")}`).setColor(this.timeLeft <= 15 ? "#ff6b6b" : "#f7e6bf");
      this.hudTexts.thermal.setText(`${this.thermalTemp.toFixed(1)}\xB0C`).setColor(this.thermalActive ? "#f59e0b" : "#8da2b8");
      const coolX = this.hudTexts.coolBtn.x;
      const coolY = this.hudTexts.coolBtn.y;
      this.hudTexts.coolBtn.setVisible(this.thermalActive);
      if (this.thermalActive) {
        const cw = 48;
        const ch = compact ? 24 : 28;
        this.staticGfx.fillStyle(6220500, 0.95);
        this.staticGfx.fillRoundedRect(coolX - cw / 2, coolY - ch / 2, cw, ch, 6);
        this.dynamicButtons.push({
          x: coolX - cw / 2,
          y: coolY - ch / 2,
          w: cw,
          h: ch,
          action: () => this.triggerCoolVent()
        });
      }
      this.hudTexts.btnMute.setText(this.audio.isMuted() ? "MUTE" : "SFX");
      this.drawHudButton(this.hudTexts.btnShop.x, this.hudTexts.btnShop.y, 48, compact ? 28 : 32, () => {
        this.audio.playGearClick(1.1);
        this.paused = true;
        this.overlays.showUpgrades(this.saveData, "playing");
      });
      this.drawHudButton(this.hudTexts.btnHelp.x, this.hudTexts.btnHelp.y, 34, compact ? 28 : 32, () => {
        this.audio.playGearClick(1.1);
        this.paused = true;
        this.overlays.showGuide("playing");
      });
      this.drawHudButton(this.hudTexts.btnMute.x, this.hudTexts.btnMute.y, 44, compact ? 28 : 32, () => {
        this.audio.toggleMute();
      });
      this.scaleGfx.fillStyle(1251874, 0.94);
      this.scaleGfx.fillRoundedRect(sb.x, sb.y, sb.w, sb.h, 12);
      this.scaleGfx.lineStyle(2, 13936723, 0.72);
      this.scaleGfx.strokeRoundedRect(sb.x, sb.y, sb.w, sb.h, 12);
      this.scaleGfx.lineStyle(1, 15912830, 0.22);
      this.scaleGfx.strokeRoundedRect(sb.x + 4, sb.y + 4, sb.w - 8, sb.h - 8, 9);
      const headerY = sb.y + (compact ? 18 : 22);
      const crumbs = this.scaleModel.getBreadcrumbs();
      let cx = sb.x + 14;
      this.breadcrumbTexts.forEach((txt, i) => {
        if (i < crumbs.length) {
          const c = crumbs[i];
          const prefix = i > 0 ? "\u203A " : "";
          txt.setText(`${prefix}${c.label}`).setPosition(cx, headerY).setColor(c.active ? "#2ee59d" : "#d4a853").setFontSize(compact ? 10 : 11).setVisible(true);
          const bw = txt.width + 10;
          if (!c.active) {
            this.dynamicButtons.push({
              x: cx - 2,
              y: headerY - 14,
              w: bw,
              h: 28,
              action: () => {
                this.scaleModel.setLevel(c.level, (c.min + c.max) / 2);
                this.audio.playGearClick(0.9);
              }
            });
          }
          cx += bw + 4;
        } else {
          txt.setVisible(false);
        }
      });
      const ctrlRight = sb.x + sb.w - 14;
      const btnH = compact ? 26 : 30;
      const zInX = ctrlRight - 18;
      const zOutX = ctrlRight - 56;
      const pRightX = ctrlRight - 98;
      const pLeftX = ctrlRight - 134;
      this.hudTexts.zoomInBtn.setPosition(zInX, headerY).setAlpha(this.scaleModel.level < 3 ? 1 : 0.35);
      this.hudTexts.zoomOutBtn.setPosition(zOutX, headerY).setAlpha(this.scaleModel.level > 0 ? 1 : 0.35);
      this.hudTexts.panRightBtn.setPosition(pRightX, headerY).setAlpha(this.scaleModel.level > 0 ? 1 : 0.3);
      this.hudTexts.panLeftBtn.setPosition(pLeftX, headerY).setAlpha(this.scaleModel.level > 0 ? 1 : 0.3);
      this.hudTexts.zoomBadge.setText(ZOOM_LABELS[this.scaleModel.level]).setPosition(pLeftX - (compact ? 64 : 84), headerY).setVisible(this.W >= 820);
      this.drawScaleControlButton(zInX, headerY, 32, btnH, this.scaleModel.level < 3, () => {
        if (this.scaleModel.zoomIn(this.getFocusAnchorValue())) this.audio.playGearClick(1.25);
      });
      this.drawScaleControlButton(zOutX, headerY, 32, btnH, this.scaleModel.level > 0, () => {
        if (this.scaleModel.zoomOut()) this.audio.playGearClick(0.85);
      });
      this.drawScaleControlButton(pRightX, headerY, 30, btnH, this.scaleModel.level > 0, () => {
        if (this.scaleModel.pan(1)) this.audio.playGearClick(1.05);
      });
      this.drawScaleControlButton(pLeftX, headerY, 30, btnH, this.scaleModel.level > 0, () => {
        if (this.scaleModel.pan(-1)) this.audio.playGearClick(0.95);
      });
      const trackLeft = sb.x + sb.padX;
      const trackW = sb.w - sb.padX * 2;
      const trackY = sb.trackY;
      this.scaleGfx.fillStyle(725014, 0.9);
      this.scaleGfx.fillRoundedRect(trackLeft - 8, trackY - 6, trackW + 16, 12, 6);
      this.scaleGfx.lineStyle(2, 13936723, 0.85);
      this.scaleGfx.lineBetween(trackLeft, trackY, trackLeft + trackW, trackY);
      for (let i = 0; i <= 100; i++) {
        const x = trackLeft + i / 100 * trackW;
        const isMajor = i % 10 === 0;
        const isHalf = i % 5 === 0 && !isMajor;
        if (isMajor) {
          this.scaleGfx.lineStyle(2.2, 15912830, 0.95);
          this.scaleGfx.lineBetween(x, trackY - 18, x, trackY + 18);
        } else if (isHalf) {
          this.scaleGfx.lineStyle(1.4, 10399938, 0.8);
          this.scaleGfx.lineBetween(x, trackY - 11, x, trackY + 11);
        } else {
          this.scaleGfx.lineStyle(1, 6058117, 0.52);
          this.scaleGfx.lineBetween(x, trackY - 6, x, trackY + 6);
        }
      }
      const ticks = this.scaleModel.getMajorTicks();
      for (let i = 0; i <= 10; i++) {
        const x = trackLeft + i / 10 * trackW;
        const lbl = this.scaleTickLabels[i];
        lbl.setText(formatTickLabel(ticks[i], this.scaleModel.level)).setPosition(x, trackY + (compact ? 20 : 23)).setFontSize(compact ? 10 : 12).setColor("#e2ebf3").setVisible(true);
      }
      if (this.puzzle?.mode === "ascending") {
        this.renderAscendingScaleMarkers(trackLeft, trackW, trackY);
        this.renderEscapementRack();
      } else if (this.puzzle?.mode === "rounding") {
        this.renderRoundingScaleMarkers(trackLeft, trackW, trackY);
        this.renderRoundingWorkspace();
      }
      this.pulses.forEach((r) => {
        const alpha = Math.max(0, r.life / r.maxLife);
        this.fxGfx.lineStyle(3.5, r.color, alpha);
        this.fxGfx.strokeCircle(r.x, r.y, r.radius);
      });
      this.sparks.forEach((p) => {
        const alpha = Math.max(0, p.life / p.maxLife);
        this.fxGfx.fillStyle(p.color, alpha);
        this.fxGfx.fillCircle(p.x, p.y, p.size);
      });
    }
    drawHudButton(x, y, w, h, action) {
      this.staticGfx.fillStyle(2042422, 0.92);
      this.staticGfx.fillRoundedRect(x - w / 2, y - h / 2, w, h, 6);
      this.staticGfx.lineStyle(1.2, 13936723, 0.65);
      this.staticGfx.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 6);
      this.dynamicButtons.push({ x: x - w / 2, y: y - h / 2, w, h, action });
    }
    drawScaleControlButton(x, y, w, h, enabled, action) {
      this.scaleGfx.fillStyle(enabled ? 2240318 : 1449254, 0.95);
      this.scaleGfx.fillRoundedRect(x - w / 2, y - h / 2, w, h, 6);
      this.scaleGfx.lineStyle(1.2, 13936723, enabled ? 0.8 : 0.25);
      this.scaleGfx.strokeRoundedRect(x - w / 2, y - h / 2, w, h, 6);
      if (enabled) {
        this.dynamicButtons.push({ x: x - w / 2, y: y - h / 2, w, h, action });
      }
    }
    renderAscendingScaleMarkers(trackLeft, trackW, trackY) {
      if (!this.puzzle || this.puzzle.mode !== "ascending") return;
      this.puzzle.springs.forEach((sp, idx) => {
        const val = sp.currentThousandths / 1e3;
        const norm = this.scaleModel.valueToNorm(val);
        const isSelected = this.selectedSpringId === sp.id;
        if (norm >= -0.01 && norm <= 1.01) {
          const mx = trackLeft + import_phaser.default.Math.Clamp(norm, 0, 1) * trackW;
          const pinColor = sp.locked ? 3073437 : isSelected ? 6220500 : sp.drifting ? 16096779 : 14232395;
          const stemTop = trackY - (isSelected ? 34 : 24 + idx % 2 * 6);
          this.scaleGfx.lineStyle(isSelected ? 2.5 : 1.8, pinColor, 0.95);
          this.scaleGfx.lineBetween(mx, trackY, mx, stemTop);
          this.scaleGfx.fillStyle(pinColor, 1);
          this.scaleGfx.fillCircle(mx, stemTop, isSelected ? 6.5 : 5);
          this.scaleGfx.lineStyle(1.2, 16246463, 0.9);
          this.scaleGfx.strokeCircle(mx, stemTop, isSelected ? 6.5 : 5);
        }
      });
    }
    renderEscapementRack() {
      if (!this.puzzle || this.puzzle.mode !== "ascending") return;
      const slots = this.rackSlots;
      if (slots.length === 0) return;
      const first = slots[0];
      const last = slots[slots.length - 1];
      this.staticGfx.fillStyle(1449511, 0.88);
      this.staticGfx.fillRoundedRect(
        first.x - first.r - 18,
        first.y - first.r - 8,
        last.x - first.x + first.r * 2 + 36,
        first.r * 2 + 16,
        16
      );
      this.staticGfx.lineStyle(1.8, 13936723, 0.55);
      this.staticGfx.strokeRoundedRect(
        first.x - first.r - 18,
        first.y - first.r - 8,
        last.x - first.x + first.r * 2 + 36,
        first.r * 2 + 16,
        16
      );
      slots.forEach((slot, idx) => {
        const occupant = this.springVisuals.find((sv) => sv.data.slotIndex === idx);
        let ringCol = 9202737;
        if (occupant?.data.locked) ringCol = 3073437;
        else if (occupant?.grinding) ringCol = 16734774;
        else if (this.selectedSpringId && !occupant) ringCol = 6220500;
        this.staticGfx.fillStyle(790807, 0.92);
        this.staticGfx.fillCircle(slot.x, slot.y, slot.r);
        this.staticGfx.lineStyle(2.2, ringCol, 0.95);
        this.staticGfx.strokeCircle(slot.x, slot.y, slot.r);
        if (!occupant) {
          this.staticGfx.fillStyle(14232395, 0.65);
          this.staticGfx.fillCircle(slot.x, slot.y, 5);
        }
        if (idx < slots.length - 1) {
          const mx = (slot.x + slots[idx + 1].x) / 2;
          const my = slot.y;
          const leftOcc = this.springVisuals.find((sv) => sv.data.slotIndex === idx);
          const rightOcc = this.springVisuals.find((sv) => sv.data.slotIndex === idx + 1);
          const badPair = leftOcc && rightOcc && leftOcc.data.currentThousandths > rightOcc.data.currentThousandths;
          this.staticGfx.lineStyle(2.5, badPair ? 16734774 : 13936723, badPair ? 1 : 0.7);
          this.staticGfx.lineBetween(mx + 4, my - 6, mx - 4, my);
          this.staticGfx.lineBetween(mx - 4, my, mx + 4, my + 6);
        }
      });
    }
    renderRoundingScaleMarkers(trackLeft, trackW, trackY) {
      if (!this.puzzle || this.puzzle.mode !== "rounding") return;
      const rp = this.puzzle;
      const val = rp.currentThousandths / 1e3;
      const norm = this.scaleModel.valueToNorm(val);
      const lowerNorm = this.scaleModel.valueToNorm(rp.lowerBenchmarkThousandths / 1e3);
      const upperNorm = this.scaleModel.valueToNorm(rp.upperBenchmarkThousandths / 1e3);
      if (upperNorm >= 0 && lowerNorm <= 1) {
        const lx = trackLeft + import_phaser.default.Math.Clamp(lowerNorm, 0, 1) * trackW;
        const ux = trackLeft + import_phaser.default.Math.Clamp(upperNorm, 0, 1) * trackW;
        this.scaleGfx.fillStyle(13936723, 0.14);
        this.scaleGfx.fillRect(lx, trackY - 22, Math.max(4, ux - lx), 44);
        if (this.saveData?.upgrades.precisionLoupe) {
          const expected = roundThousandthsToTarget(rp.currentThousandths, rp.targetPlace);
          const midX = (lx + ux) / 2;
          this.scaleGfx.fillStyle(3073437, 0.18);
          if (expected === rp.lowerBenchmarkThousandths) {
            this.scaleGfx.fillRect(lx, trackY - 22, Math.max(2, midX - lx), 44);
          } else {
            this.scaleGfx.fillRect(midX, trackY - 22, Math.max(2, ux - midX), 44);
          }
        }
        const requiredLevel = rp.targetPlace === "tenth" ? 1 : 2;
        if (this.scaleModel.level >= requiredLevel) {
          [
            { norm: lowerNorm, x: trackLeft + lowerNorm * trackW },
            { norm: upperNorm, x: trackLeft + upperNorm * trackW }
          ].forEach((b) => {
            if (b.norm >= -0.01 && b.norm <= 1.01) {
              this.scaleGfx.fillStyle(14232395, 0.95);
              this.scaleGfx.fillCircle(b.x, trackY, 9);
              this.scaleGfx.lineStyle(2.2, 15912830, 1);
              this.scaleGfx.strokeCircle(b.x, trackY, 9);
            }
          });
        }
      }
      if (norm >= -0.01 && norm <= 1.01) {
        const mx = trackLeft + import_phaser.default.Math.Clamp(norm, 0, 1) * trackW;
        const col = rp.drifting ? 16096779 : 6220500;
        this.scaleGfx.lineStyle(2.8, col, 1);
        this.scaleGfx.lineBetween(mx, trackY - 34, mx, trackY + 14);
        this.scaleGfx.fillStyle(col, 1);
        this.scaleGfx.fillTriangle(mx, trackY - 12, mx - 7, trackY - 28, mx + 7, trackY - 28);
      }
    }
    renderRoundingWorkspace() {
      if (!this.puzzle || this.puzzle.mode !== "rounding") return;
      const compact = this.H < 500;
      const availTop = this.scaleBox.y + this.scaleBox.h + (compact ? 22 : 30);
      const centerY = availTop + (this.H - availTop) * 0.46;
      const cardW = Math.min(560, this.W - 36);
      const cardH = compact ? 124 : 176;
      this.staticGfx.fillStyle(1251874, 0.94);
      this.staticGfx.fillRoundedRect(this.W / 2 - cardW / 2, centerY - cardH / 2, cardW, cardH, 14);
      this.staticGfx.lineStyle(1.8, this.puzzle.drifting ? 16096779 : 13936723, 0.78);
      this.staticGfx.strokeRoundedRect(this.W / 2 - cardW / 2, centerY - cardH / 2, cardW, cardH, 14);
      this.benchmarkButtons.forEach((btn) => {
        this.staticGfx.fillStyle(2042680, 0.96);
        this.staticGfx.fillRoundedRect(btn.x, btn.y, btn.w, btn.h, 9);
        this.staticGfx.lineStyle(2, 13936723, 0.92);
        this.staticGfx.strokeRoundedRect(btn.x, btn.y, btn.w, btn.h, 9);
      });
      this.syncBenchmarkButtonLabels();
    }
    syncBenchmarkButtonLabels() {
      if (!this.roundingContainer) return;
      this.benchmarkButtons.forEach((btn, idx) => {
        const key = `benchBtn_${idx}`;
        let txt = this.roundingContainer.getByName(key);
        if (!txt) {
          txt = this.add.text(0, 0, btn.label, {
            fontFamily: "SpaceMono, monospace",
            fontSize: this.H < 500 ? "13px" : "15px",
            fontStyle: "bold",
            color: "#f7e6bf"
          }).setOrigin(0.5, 0.5).setName(key);
          this.roundingContainer.add(txt);
        }
        txt.setText(btn.label);
        txt.setPosition(
          btn.x + btn.w / 2 - this.roundingContainer.x,
          btn.y + btn.h / 2 - this.roundingContainer.y
        );
      });
    }
    // =========================================================================
    // WINDOW.GAME DEBUG / PLAYTEST HANDLE
    // =========================================================================
    registerWindowHandle() {
      const getState = () => ({
        screen: this.screen,
        score: this.score,
        lives: Math.ceil(this.timeLeft / 30),
        stage: this.stage,
        streak: this.streak,
        maxStreak: this.maxStreak,
        timeLeft: Math.round(this.timeLeft * 10) / 10,
        tokens: this.saveData ? this.saveData.tokens : 0,
        runTokens: this.runTokens,
        modeChoice: this.modeChoice,
        activeMode: this.puzzle ? this.puzzle.mode : "ascending",
        zoomLevel: this.scaleModel.level,
        viewMin: this.scaleModel.targetMin,
        viewMax: this.scaleModel.targetMax,
        thermalTemp: Math.round(this.thermalTemp * 10) / 10,
        thermalActive: this.thermalActive,
        upgrades: this.saveData ? { ...this.saveData.upgrades } : { precisionLoupe: false, thermalStabilizer: false, chronometerMainspring: false },
        player: {
          loupeZoom: this.scaleModel.level,
          stage: this.stage,
          streak: this.streak
        }
      });
      window.game = {
        get state() {
          return getState();
        },
        sim: (seconds) => {
          const steps = Math.max(1, Math.round(seconds * 60));
          const dt = seconds / steps;
          for (let i = 0; i < steps; i++) {
            this.stepSimulation(dt);
          }
        },
        pause: () => {
          this.paused = true;
        },
        resume: () => {
          this.paused = false;
        },
        startGame: (mode) => {
          this.startNewRun(mode ?? this.overlays.getSelectedMode());
        },
        zoomIn: (targetValue) => {
          this.scaleModel.zoomIn(targetValue ?? this.getFocusAnchorValue());
          this.renderAllStaticAndScale();
        },
        zoomOut: () => {
          this.scaleModel.zoomOut();
          this.renderAllStaticAndScale();
        },
        setZoomLevel: (level, anchorValue) => {
          this.scaleModel.setLevel(level, anchorValue ?? this.getFocusAnchorValue(), true);
          this.renderAllStaticAndScale();
        }
      };
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts && document.fonts.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const root = document.getElementById("game-root");
    if (!root) return;
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: root,
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#14191f",
      antialias: true,
      roundPixels: false,
      render: {
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      scene: [VaultScene]
    });
    game.canvas?.addEventListener("webglcontextlost", (event) => {
      event.preventDefault();
    });
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXZRSjFUMi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uL3NyYy9tYWluLnRzIiwgIi4uL3NyYy9zY2VuZXMvVmF1bHRTY2VuZS50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvYXVkaW8udHMiLCAiLi4vc3JjL3N5c3RlbXMvcHV6emxlcy50cyIsICIuLi9zcmMvc3lzdGVtcy9udW1iZXJMaW5lLnRzIiwgIi4uL3NyYy9zeXN0ZW1zL3N0b3JhZ2UudHMiLCAiLi4vc3JjL3N5c3RlbXMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgVmF1bHRTY2VuZSB9IGZyb20gJy4vc2NlbmVzL1ZhdWx0U2NlbmUnO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGZvciBsb2NhbCBPRkwgZm9udHMgdG8gbG9hZCBiZWZvcmUgcmVuZGVyaW5nIGNhbnZhcyB0ZXh0XG4gIGlmIChkb2N1bWVudC5mb250cyAmJiBkb2N1bWVudC5mb250cy5yZWFkeSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFByb2NlZWQgZXZlbiBpZiBmb250IHJlYWRpbmVzcyByZWplY3RzXG4gICAgfVxuICB9XG5cbiAgY29uc3Qgcm9vdCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lLXJvb3QnKTtcbiAgaWYgKCFyb290KSByZXR1cm47XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiByb290LFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMTQxOTFmJyxcbiAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgcm91bmRQaXhlbHM6IGZhbHNlLFxuICAgIHJlbmRlcjoge1xuICAgICAgbWlwbWFwRmlsdGVyOiAnTElORUFSX01JUE1BUF9MSU5FQVInLFxuICAgIH0sXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgc2NlbmU6IFtWYXVsdFNjZW5lXSxcbiAgfSk7XG5cbiAgLy8gR3VhcmQgYWdhaW5zdCBXZWJHTCBjb250ZXh0IGxvc3NcbiAgZ2FtZS5jYW52YXM/LmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZXZlbnQpID0+IHtcbiAgICBldmVudC5wcmV2ZW50RGVmYXVsdCgpO1xuICB9KTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUge1xuICBBc2NlbmRpbmdQdXp6bGUsXG4gIENhbGlicmF0aW9uUHV6emxlLFxuICBHYW1lTW9kZUNob2ljZSxcbiAgR2FtZVB1YmxpY1N0YXRlLFxuICBHYW1lU2NyZWVuLFxuICBSb3VuZGluZ1B1enpsZSxcbiAgU3ByaW5nQ29tcG9uZW50LFxuICBVcGdyYWRlU3RhdGUsXG4gIFZhdWx0U2F2ZURhdGEsXG4gIFpvb21MZXZlbCxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgSG9yb2xvZ3lBdWRpbyB9IGZyb20gJy4uL3N5c3RlbXMvYXVkaW8nO1xuaW1wb3J0IHsgVGVsZXNjb3BpbmdTY2FsZSwgWk9PTV9MQUJFTFMsIFpPT01fU1RFUCB9IGZyb20gJy4uL3N5c3RlbXMvbnVtYmVyTGluZSc7XG5pbXBvcnQge1xuICBmb3JtYXRUaG91c2FuZHRocyxcbiAgZm9ybWF0VGlja0xhYmVsLFxuICBnZW5lcmF0ZVB1enpsZSxcbiAgZ2V0Um91bmRpbmdCb3VuZHMsXG4gIGdldFJvdW5kaW5nRXhwbGFuYXRpb24sXG4gIHJvdW5kVGhvdXNhbmR0aHNUb1RhcmdldCxcbn0gZnJvbSAnLi4vc3lzdGVtcy9wdXp6bGVzJztcbmltcG9ydCB7IGJpbmRWYXVsdEF1dG9TYXZlLCBoeWRyYXRlVmF1bHRTYXZlLCBwZXJzaXN0VmF1bHRTYXZlIH0gZnJvbSAnLi4vc3lzdGVtcy9zdG9yYWdlJztcbmltcG9ydCB7IFZhdWx0T3ZlcmxheXMgfSBmcm9tICcuLi9zeXN0ZW1zL3VpJztcblxuaW50ZXJmYWNlIEludGVyYWN0aXZlUmVjdCB7XG4gIHg6IG51bWJlcjtcbiAgeTogbnVtYmVyO1xuICB3OiBudW1iZXI7XG4gIGg6IG51bWJlcjtcbiAgYWN0aW9uOiAoKSA9PiB2b2lkO1xuICBob3ZlclRleHQ/OiBzdHJpbmc7XG59XG5cbmludGVyZmFjZSBTcHJpbmdWaXN1YWwge1xuICBkYXRhOiBTcHJpbmdDb21wb25lbnQ7XG4gIGNvbnRhaW5lcjogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgc3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcGxhdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgbGFiZWw6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBob21lWDogbnVtYmVyO1xuICBob21lWTogbnVtYmVyO1xuICBkcmFnZ2luZzogYm9vbGVhbjtcbiAgZ3JpbmRpbmc6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBTcGFya1BhcnRpY2xlIHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xuICBzaXplOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBQdWxzZVJpbmcge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBsaWZlOiBudW1iZXI7XG4gIG1heExpZmU6IG51bWJlcjtcbiAgY29sb3I6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNsYXNzIFZhdWx0U2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICAvLyBDb3JlIHN5c3RlbXNcbiAgcHJpdmF0ZSBhdWRpbyE6IEhvcm9sb2d5QXVkaW87XG4gIHByaXZhdGUgb3ZlcmxheXMhOiBWYXVsdE92ZXJsYXlzO1xuICBwcml2YXRlIHNjYWxlTW9kZWwgPSBuZXcgVGVsZXNjb3BpbmdTY2FsZSgpO1xuICBwcml2YXRlIHNhdmVEYXRhITogVmF1bHRTYXZlRGF0YTtcbiAgcHJpdmF0ZSB1bmJpbmRBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gR2FtZSBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG4gIHByaXZhdGUgbW9kZUNob2ljZTogR2FtZU1vZGVDaG9pY2UgPSAnY2FyZWVyJztcbiAgcHJpdmF0ZSBzdGFnZSA9IDE7XG4gIHByaXZhdGUgc2NvcmUgPSAwO1xuICBwcml2YXRlIHN0cmVhayA9IDA7XG4gIHByaXZhdGUgbWF4U3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBzdGFnZXNDbGVhcmVkID0gMDtcbiAgcHJpdmF0ZSBydW5Ub2tlbnMgPSAwO1xuICBwcml2YXRlIHRpbWVMZWZ0ID0gOTA7XG4gIHByaXZhdGUgc3RhZ2VNaXN0YWtlcyA9IDA7XG4gIHByaXZhdGUgcHV6emxlOiBDYWxpYnJhdGlvblB1enpsZSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHN0YWdlVHJhbnNpdGlvbmluZyA9IGZhbHNlO1xuICBwcml2YXRlIGZlZWRiYWNrVGV4dCA9ICcnO1xuICBwcml2YXRlIGZlZWRiYWNrQ29sb3IgPSAnIzJlZTU5ZCc7XG4gIHByaXZhdGUgZmVlZGJhY2tUaW1lciA9IDA7XG5cbiAgLy8gVGhlcm1hbCBkcmlmdCBzdGF0ZVxuICBwcml2YXRlIHRoZXJtYWxUZW1wID0gMjAuMDsgLy8gTm9taW5hbCAyMC4wXHUwMEIwQ1xuICBwcml2YXRlIHRoZXJtYWxDb29sZG93biA9IDkuMDtcbiAgcHJpdmF0ZSB0aGVybWFsQWN0aXZlID0gZmFsc2U7XG5cbiAgLy8gRXNjYXBlbWVudCB0aWNraW5nICYgZ3JpbmQgdGltZXJzXG4gIHByaXZhdGUgdGlja0FjY3VtID0gMDtcbiAgcHJpdmF0ZSBncmluZEFjY3VtID0gMDtcbiAgcHJpdmF0ZSBhbWJpZW50QW5nbGUgPSAwO1xuXG4gIC8vIExheW91dCBnZW9tZXRyeSAocmVjb21wdXRlZCBvbiByZXNpemUpXG4gIHByaXZhdGUgVyA9IDEyODA7XG4gIHByaXZhdGUgSCA9IDcyMDtcbiAgcHJpdmF0ZSBzY2FsZUJveCA9IHsgeDogODAsIHk6IDE1MCwgdzogMTEyMCwgaDogMTYwLCB0cmFja1k6IDI0NSwgcGFkWDogNDYgfTtcbiAgcHJpdmF0ZSByYWNrU2xvdHM6IEFycmF5PHsgeDogbnVtYmVyOyB5OiBudW1iZXI7IHI6IG51bWJlciB9PiA9IFtdO1xuXG4gIC8vIFZpc3VhbCBsYXllcnNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJnR2VhcnM6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZVtdID0gW107XG4gIHByaXZhdGUgc3RhdGljR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIHNjYWxlR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGh1ZFRleHRzOiBSZWNvcmQ8c3RyaW5nLCBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dD4gPSB7fTtcbiAgcHJpdmF0ZSBodWRSdWJ5SWNvbiE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBzY2FsZVRpY2tMYWJlbHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBicmVhZGNydW1iVGV4dHM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBkeW5hbWljQnV0dG9uczogSW50ZXJhY3RpdmVSZWN0W10gPSBbXTtcbiAgcHJpdmF0ZSBob3ZlckFjdGlvblJlY3Q6IEludGVyYWN0aXZlUmVjdCB8IG51bGwgPSBudWxsO1xuXG4gIC8vIEFzY2VuZGluZyBtb2RlIHZpc3VhbHNcbiAgcHJpdmF0ZSBzcHJpbmdWaXN1YWxzOiBTcHJpbmdWaXN1YWxbXSA9IFtdO1xuICBwcml2YXRlIHNlbGVjdGVkU3ByaW5nSWQ6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHJhY2tTbG90TGFiZWxzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG5cbiAgLy8gUm91bmRpbmcgbW9kZSB2aXN1YWxzXG4gIHByaXZhdGUgcm91bmRpbmdDb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByb3VuZGluZ1NwcmluZ0ltZzogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcm91bmRpbmdSZWFkb3V0VGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSByb3VuZGluZ0RlY2lkaW5nQmFkZ2U6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgYmVuY2htYXJrQnV0dG9uczogQXJyYXk8e1xuICAgIHRob3VzYW5kdGhzOiBudW1iZXI7XG4gICAgeDogbnVtYmVyO1xuICAgIHk6IG51bWJlcjtcbiAgICB3OiBudW1iZXI7XG4gICAgaDogbnVtYmVyO1xuICAgIGxhYmVsOiBzdHJpbmc7XG4gIH0+ID0gW107XG5cbiAgLy8gUGFydGljbGVzICYgcHVsc2VzXG4gIHByaXZhdGUgc3BhcmtzOiBTcGFya1BhcnRpY2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBwdWxzZXM6IFB1bHNlUmluZ1tdID0gW107XG4gIHByaXZhdGUgZmxvYXRpbmdUZXh0czogQXJyYXk8e1xuICAgIG9iajogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gICAgdnk6IG51bWJlcjtcbiAgICBsaWZlOiBudW1iZXI7XG4gICAgbWF4TGlmZTogbnVtYmVyO1xuICB9PiA9IFtdO1xuXG4gIC8vIEJvdW5kIGxpc3RlbmVyIGNsZWFudXBcbiAgcHJpdmF0ZSByZXNpemVIYW5kbGVyPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIHdoZWVsSGFuZGxlcj86IChcbiAgICBwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcixcbiAgICBnYW1lT2JqZWN0czogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3RbXSxcbiAgICBkZWx0YVg6IG51bWJlcixcbiAgICBkZWx0YVk6IG51bWJlcixcbiAgKSA9PiB2b2lkO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHN1cGVyKHsga2V5OiAnVmF1bHRTY2VuZScgfSk7XG4gIH1cblxuICBpbml0KCk6IHZvaWQge1xuICAgIC8vIFJlc2V0IHBlci1ydW4gc3RhdGUgY2xlYW5seSBvbiBzY2VuZSByZXN0YXJ0XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgdGhpcy5zdGFnZSA9IDE7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMubWF4U3RyZWFrID0gMDtcbiAgICB0aGlzLnN0YWdlc0NsZWFyZWQgPSAwO1xuICAgIHRoaXMucnVuVG9rZW5zID0gMDtcbiAgICB0aGlzLnRpbWVMZWZ0ID0gOTA7XG4gICAgdGhpcy5zdGFnZU1pc3Rha2VzID0gMDtcbiAgICB0aGlzLnB1enpsZSA9IG51bGw7XG4gICAgdGhpcy5zdGFnZVRyYW5zaXRpb25pbmcgPSBmYWxzZTtcbiAgICB0aGlzLmZlZWRiYWNrVGV4dCA9ICcnO1xuICAgIHRoaXMuZmVlZGJhY2tUaW1lciA9IDA7XG4gICAgdGhpcy50aGVybWFsVGVtcCA9IDIwLjA7XG4gICAgdGhpcy50aGVybWFsQ29vbGRvd24gPSA5LjA7XG4gICAgdGhpcy50aGVybWFsQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy5zZWxlY3RlZFNwcmluZ0lkID0gbnVsbDtcbiAgICB0aGlzLnNwYXJrcyA9IFtdO1xuICAgIHRoaXMucHVsc2VzID0gW107XG4gICAgdGhpcy5mbG9hdGluZ1RleHRzID0gW107XG4gICAgdGhpcy5zcHJpbmdWaXN1YWxzID0gW107XG4gICAgdGhpcy5yYWNrU2xvdExhYmVscyA9IFtdO1xuICAgIHRoaXMuYmVuY2htYXJrQnV0dG9ucyA9IFtdO1xuICAgIHRoaXMuZHluYW1pY0J1dHRvbnMgPSBbXTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3YXRjaF9wbGF0ZV9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvd2F0Y2hfcGxhdGVfYmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdicmFzc19nZWFyJywgJ2Fzc2V0cy9zcHJpdGVzL2JyYXNzX2dlYXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzdGVlbF9nZWFyJywgJ2Fzc2V0cy9zcHJpdGVzL3N0ZWVsX2dlYXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdiYWxhbmNlX3NwcmluZycsICdhc3NldHMvc3ByaXRlcy9iYWxhbmNlX3NwcmluZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3J1YnlfYmVhcmluZycsICdhc3NldHMvc3ByaXRlcy9ydWJ5X2JlYXJpbmcucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdsb3VwZV9lbWJsZW0nLCAnYXNzZXRzL3Nwcml0ZXMvbG91cGVfZW1ibGVtLnBuZycpO1xuICB9XG5cbiAgY3JlYXRlKCk6IHZvaWQge1xuICAgIHRoaXMuVyA9IHRoaXMuc2NhbGUud2lkdGg7XG4gICAgdGhpcy5IID0gdGhpcy5zY2FsZS5oZWlnaHQ7XG5cbiAgICB0aGlzLmF1ZGlvID0gbmV3IEhvcm9sb2d5QXVkaW8oKTtcbiAgICB2b2lkIHRoaXMuYXVkaW8ucHJlbG9hZCgpO1xuXG4gICAgdGhpcy5vdmVybGF5cyA9IG5ldyBWYXVsdE92ZXJsYXlzKHtcbiAgICAgIG9uU3RhcnQ6IChtb2RlKSA9PiB0aGlzLnN0YXJ0TmV3UnVuKG1vZGUpLFxuICAgICAgb25SZXBsYXk6ICgpID0+IHRoaXMuc3RhcnROZXdSdW4odGhpcy5tb2RlQ2hvaWNlKSxcbiAgICAgIG9uUmV0dXJuVGl0bGU6ICgpID0+IHRoaXMucmV0dXJuVG9UaXRsZSgpLFxuICAgICAgb25CdXlVcGdyYWRlOiAoa2V5LCBjb3N0KSA9PiB0aGlzLnB1cmNoYXNlVXBncmFkZShrZXksIGNvc3QpLFxuICAgICAgb25DbGlja1NvdW5kOiAoKSA9PiB7XG4gICAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5R2VhckNsaWNrKDEuMSk7XG4gICAgICB9LFxuICAgICAgb25DbG9zZU1vZGFsOiAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICAgICAgfVxuICAgICAgfSxcbiAgICB9KTtcblxuICAgIC8vIEJhY2tncm91bmQgJiBkZWNvcmF0aXZlIHJvdGF0aW5nIHdhdGNoIGdlYXJzXG4gICAgdGhpcy5iZ0ltYWdlID0gdGhpcy5hZGQuaW1hZ2UodGhpcy5XIC8gMiwgdGhpcy5IIC8gMiwgJ3dhdGNoX3BsYXRlX2JnJykuc2V0RGVwdGgoMCk7XG4gICAgY29uc3QgZ2VhcktleXMgPSBbJ2JyYXNzX2dlYXInLCAnc3RlZWxfZ2VhcicsICdicmFzc19nZWFyJywgJ3N0ZWVsX2dlYXInXSBhcyBjb25zdDtcbiAgICB0aGlzLmJnR2VhcnMgPSBnZWFyS2V5cy5tYXAoKGtleSkgPT5cbiAgICAgIHRoaXMuYWRkLmltYWdlKDAsIDAsIGtleSkuc2V0QWxwaGEoMC4xNCkuc2V0RGVwdGgoMSksXG4gICAgKTtcblxuICAgIC8vIENvcmUgZ3JhcGhpY3MgbGF5ZXJzXG4gICAgdGhpcy5zdGF0aWNHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDUpO1xuICAgIHRoaXMuc2NhbGVHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDEwKTtcbiAgICB0aGlzLmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCg0NSk7XG5cbiAgICB0aGlzLmNyZWF0ZUh1ZE9iamVjdHMoKTtcbiAgICB0aGlzLnNldHVwSW5wdXQoKTtcbiAgICB0aGlzLmNvbXB1dGVMYXlvdXQoKTtcbiAgICB0aGlzLnJlbmRlckFsbFN0YXRpY0FuZFNjYWxlKCk7XG5cbiAgICAvLyBSZXNwb25zaXZlIHJlc2l6ZSBzdWJzY3JpcHRpb25cbiAgICB0aGlzLnJlc2l6ZUhhbmRsZXIgPSAoZ2FtZVNpemU6IFBoYXNlci5TdHJ1Y3RzLlNpemUpID0+IHtcbiAgICAgIHRoaXMuVyA9IGdhbWVTaXplLndpZHRoO1xuICAgICAgdGhpcy5IID0gZ2FtZVNpemUuaGVpZ2h0O1xuICAgICAgdGhpcy5jb21wdXRlTGF5b3V0KCk7XG4gICAgICB0aGlzLnJlcG9zaXRpb25QdXp6bGVWaXN1YWxzKCk7XG4gICAgICB0aGlzLnJlbmRlckFsbFN0YXRpY0FuZFNjYWxlKCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5yZXNpemVIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLnJlc2l6ZUhhbmRsZXIpO1xuICAgICAgfVxuICAgICAgaWYgKHRoaXMud2hlZWxIYW5kbGVyKSB7XG4gICAgICAgIHRoaXMuaW5wdXQub2ZmKCd3aGVlbCcsIHRoaXMud2hlZWxIYW5kbGVyKTtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnVuYmluZEF1dG9TYXZlKSB7XG4gICAgICAgIHRoaXMudW5iaW5kQXV0b1NhdmUoKTtcbiAgICAgICAgdGhpcy51bmJpbmRBdXRvU2F2ZSA9IG51bGw7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBFeHBvc2Ugd2luZG93LmdhbWUgaGFuZGxlIGltbWVkaWF0ZWx5XG4gICAgdGhpcy5yZWdpc3RlcldpbmRvd0hhbmRsZSgpO1xuXG4gICAgLy8gSHlkcmF0ZSBzYXZlIGRhdGEgJiB1bmxvY2sgU3RhcnQgQ1RBXG4gICAgdm9pZCBoeWRyYXRlVmF1bHRTYXZlKCkudGhlbigobG9hZGVkKSA9PiB7XG4gICAgICB0aGlzLnNhdmVEYXRhID0gbG9hZGVkO1xuICAgICAgdGhpcy5vdmVybGF5cy5zeW5jU3RhdHModGhpcy5zYXZlRGF0YSk7XG4gICAgICB0aGlzLm92ZXJsYXlzLnNldFJlYWR5KHRydWUpO1xuICAgICAgdGhpcy5vdmVybGF5cy5zaG93VGl0bGUodGhpcy5zYXZlRGF0YSk7XG4gICAgICB0aGlzLnVuYmluZEF1dG9TYXZlID0gYmluZFZhdWx0QXV0b1NhdmUoKCkgPT4gdGhpcy5zYXZlRGF0YSk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUh1ZE9iamVjdHMoKTogdm9pZCB7XG4gICAgY29uc3QgbW9ubyA9IChzaXplOiBudW1iZXIsIGNvbG9yID0gJyNlZGYyZjcnLCBib2xkID0gdHJ1ZSk6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9PiAoe1xuICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiBgJHtzaXplfXB4YCxcbiAgICAgIGZvbnRTdHlsZTogYm9sZCA/ICdib2xkJyA6ICdub3JtYWwnLFxuICAgICAgY29sb3IsXG4gICAgfSk7XG4gICAgY29uc3Qgc2VyaWYgPSAoc2l6ZTogbnVtYmVyLCBjb2xvciA9ICcjZjdlNmJmJyk6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9PiAoe1xuICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICBmb250U2l6ZTogYCR7c2l6ZX1weGAsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yLFxuICAgIH0pO1xuXG4gICAgdGhpcy5odWRSdWJ5SWNvbiA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdydWJ5X2JlYXJpbmcnKS5zZXREZXB0aCgyMikuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICB0aGlzLmh1ZFRleHRzID0ge1xuICAgICAgc3RhZ2U6IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1NUQUdFIDEnLCBtb25vKDE0LCAnI2YyY2Y3ZScpKS5zZXREZXB0aCgyMiksXG4gICAgICBzY29yZTogdGhpcy5hZGQudGV4dCgwLCAwLCAnU0NPUkUgMCcsIG1vbm8oMTQsICcjZWRmMmY3JykpLnNldERlcHRoKDIyKSxcbiAgICAgIHN0cmVhazogdGhpcy5hZGQudGV4dCgwLCAwLCAnU1RSRUFLIDAnLCBtb25vKDEzLCAnIzJlZTU5ZCcpKS5zZXREZXB0aCgyMiksXG4gICAgICB0b2tlbnM6IHRoaXMuYWRkLnRleHQoMCwgMCwgJzAnLCBtb25vKDE0LCAnI2ZmN2I5OCcpKS5zZXREZXB0aCgyMiksXG4gICAgICB0aW1lcjogdGhpcy5hZGQudGV4dCgwLCAwLCAnMDE6MzAnLCBtb25vKDE4LCAnI2Y3ZTZiZicpKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDIyKSxcbiAgICAgIHRoZXJtYWw6IHRoaXMuYWRkLnRleHQoMCwgMCwgJzIwLjBcdTAwQjBDJywgbW9ubygxMiwgJyM5ZWIwYzInKSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgyMiksXG4gICAgICBjb29sQnRuOiB0aGlzLmFkZC50ZXh0KDAsIDAsICdDT09MJywgbW9ubygxMSwgJyMxNDE5MWYnKSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgyMiksXG4gICAgICBidG5TaG9wOiB0aGlzLmFkZC50ZXh0KDAsIDAsICdTSE9QJywgbW9ubygxMiwgJyNmMmNmN2UnKSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgyMiksXG4gICAgICBidG5IZWxwOiB0aGlzLmFkZC50ZXh0KDAsIDAsICc/JywgbW9ubygxNCwgJyNmMmNmN2UnKSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgyMiksXG4gICAgICBidG5NdXRlOiB0aGlzLmFkZC50ZXh0KDAsIDAsICdTRlgnLCBtb25vKDEyLCAnI2YyY2Y3ZScpKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDIyKSxcbiAgICAgIHByb21wdFRpdGxlOiB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCBzZXJpZigyMCwgJyNmN2U2YmYnKSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgyMiksXG4gICAgICBwcm9tcHRIaW50OiB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCBtb25vKDEyLCAnI2M4ZDZlNScsIGZhbHNlKSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgyMiksXG4gICAgICB6b29tQmFkZ2U6IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1dIT0xFUyAoMSknLCBtb25vKDEyLCAnI2YyY2Y3ZScpKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDIyKSxcbiAgICAgIGZlZWRiYWNrOiB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCBtb25vKDEzLCAnIzJlZTU5ZCcpKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDM1KSxcbiAgICAgIHpvb21PdXRCdG46IHRoaXMuYWRkLnRleHQoMCwgMCwgJ1x1MjIxMicsIG1vbm8oMTgsICcjZjdlNmJmJykpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMjIpLFxuICAgICAgem9vbUluQnRuOiB0aGlzLmFkZC50ZXh0KDAsIDAsICcrJywgbW9ubygxOCwgJyNmN2U2YmYnKSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgyMiksXG4gICAgICBwYW5MZWZ0QnRuOiB0aGlzLmFkZC50ZXh0KDAsIDAsICdcdTI1QzAnLCBtb25vKDEzLCAnI2YyY2Y3ZScpKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDIyKSxcbiAgICAgIHBhblJpZ2h0QnRuOiB0aGlzLmFkZC50ZXh0KDAsIDAsICdcdTI1QjYnLCBtb25vKDEzLCAnI2YyY2Y3ZScpKS5zZXRPcmlnaW4oMC41LCAwLjUpLnNldERlcHRoKDIyKSxcbiAgICAgIHJhY2tMZWZ0TGJsOiB0aGlzLmFkZC50ZXh0KDAsIDAsICdcdTI1QzQgU01BTExFU1QnLCBtb25vKDExLCAnI2Q0YTg1MycpKS5zZXRPcmlnaW4oMCwgMC41KS5zZXREZXB0aCgyMiksXG4gICAgICByYWNrUmlnaHRMYmw6IHRoaXMuYWRkLnRleHQoMCwgMCwgJ0xBUkdFU1QgXHUyNUJBJywgbW9ubygxMSwgJyNkNGE4NTMnKSkuc2V0T3JpZ2luKDEsIDAuNSkuc2V0RGVwdGgoMjIpLFxuICAgIH07XG5cbiAgICAvLyBQcmUtY3JlYXRlIDExIHRpY2sgbGFiZWwgb2JqZWN0cyBmb3IgdGhlIHRlbGVzY29waW5nIHNjYWxlXG4gICAgdGhpcy5zY2FsZVRpY2tMYWJlbHMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSAxMDsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywgbW9ubygxMiwgJyNlMmViZjMnKSkuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoMjIpO1xuICAgICAgdGhpcy5zY2FsZVRpY2tMYWJlbHMucHVzaCh0KTtcbiAgICB9XG5cbiAgICAvLyBQcmUtY3JlYXRlIDQgYnJlYWRjcnVtYiB0ZXh0IG9iamVjdHNcbiAgICB0aGlzLmJyZWFkY3J1bWJUZXh0cyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNDsgaSsrKSB7XG4gICAgICBjb25zdCB0ID0gdGhpcy5hZGQudGV4dCgwLCAwLCAnJywgbW9ubygxMSwgJyNkNGE4NTMnKSkuc2V0T3JpZ2luKDAsIDAuNSkuc2V0RGVwdGgoMjIpO1xuICAgICAgdGhpcy5icmVhZGNydW1iVGV4dHMucHVzaCh0KTtcbiAgICB9XG5cbiAgICB0aGlzLnNldEdhbWVwbGF5SHVkVmlzaWJsZShmYWxzZSk7XG4gIH1cblxuICBwcml2YXRlIHNldEdhbWVwbGF5SHVkVmlzaWJsZSh2aXNpYmxlOiBib29sZWFuKTogdm9pZCB7XG4gICAgT2JqZWN0LnZhbHVlcyh0aGlzLmh1ZFRleHRzKS5mb3JFYWNoKCh0KSA9PiB0LnNldFZpc2libGUodmlzaWJsZSkpO1xuICAgIHRoaXMuaHVkUnVieUljb24uc2V0VmlzaWJsZSh2aXNpYmxlKTtcbiAgICB0aGlzLnNjYWxlVGlja0xhYmVscy5mb3JFYWNoKCh0KSA9PiB0LnNldFZpc2libGUodmlzaWJsZSkpO1xuICAgIHRoaXMuYnJlYWRjcnVtYlRleHRzLmZvckVhY2goKHQpID0+IHQuc2V0VmlzaWJsZSh2aXNpYmxlKSk7XG4gICAgaWYgKHZpc2libGUgJiYgdGhpcy5wdXp6bGUpIHtcbiAgICAgIGNvbnN0IGlzQXNjID0gdGhpcy5wdXp6bGUubW9kZSA9PT0gJ2FzY2VuZGluZyc7XG4gICAgICB0aGlzLmh1ZFRleHRzLnJhY2tMZWZ0TGJsLnNldFZpc2libGUoaXNBc2MpO1xuICAgICAgdGhpcy5odWRUZXh0cy5yYWNrUmlnaHRMYmwuc2V0VmlzaWJsZShpc0FzYyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzZXR1cElucHV0KCk6IHZvaWQge1xuICAgIC8vIFBvaW50ZXIgY2xpY2sgaGFuZGxlciBmb3IgY2FudmFzIGJ1dHRvbnMsIHRlbGVzY29waW5nIHNjYWxlIHNlZ21lbnRzLCBhbmQgcmFjayBzbG90c1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBhdXNlZCkgcmV0dXJuO1xuICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuXG4gICAgICAvLyAxLiBDaGVjayBkeW5hbWljIEhVRC9zY2FsZSBidXR0b25zIGZpcnN0XG4gICAgICBmb3IgKGNvbnN0IHJlY3Qgb2YgdGhpcy5keW5hbWljQnV0dG9ucykge1xuICAgICAgICBpZiAoXG4gICAgICAgICAgcG9pbnRlci54ID49IHJlY3QueCAmJlxuICAgICAgICAgIHBvaW50ZXIueCA8PSByZWN0LnggKyByZWN0LncgJiZcbiAgICAgICAgICBwb2ludGVyLnkgPj0gcmVjdC55ICYmXG4gICAgICAgICAgcG9pbnRlci55IDw9IHJlY3QueSArIHJlY3QuaFxuICAgICAgICApIHtcbiAgICAgICAgICByZWN0LmFjdGlvbigpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICAvLyAyLiBDaGVjayByb3VuZGluZyBiZW5jaG1hcmsgc25hcCB0YXJnZXRzIGlmIGluIHJvdW5kaW5nIG1vZGVcbiAgICAgIGlmICh0aGlzLnB1enpsZT8ubW9kZSA9PT0gJ3JvdW5kaW5nJyAmJiAhdGhpcy5zdGFnZVRyYW5zaXRpb25pbmcpIHtcbiAgICAgICAgZm9yIChjb25zdCBidG4gb2YgdGhpcy5iZW5jaG1hcmtCdXR0b25zKSB7XG4gICAgICAgICAgaWYgKFxuICAgICAgICAgICAgcG9pbnRlci54ID49IGJ0bi54ICYmXG4gICAgICAgICAgICBwb2ludGVyLnggPD0gYnRuLnggKyBidG4udyAmJlxuICAgICAgICAgICAgcG9pbnRlci55ID49IGJ0bi55ICYmXG4gICAgICAgICAgICBwb2ludGVyLnkgPD0gYnRuLnkgKyBidG4uaFxuICAgICAgICAgICkge1xuICAgICAgICAgICAgdGhpcy5oYW5kbGVSb3VuZGluZ0d1ZXNzKGJ0bi50aG91c2FuZHRocywgYnRuLnggKyBidG4udyAvIDIsIGJ0bi55ICsgYnRuLmggLyAyKTtcbiAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gMy4gQ2hlY2sgdGVsZXNjb3Bpbmcgc2NhbGUgdHJhY2sgY2xpY2sgKGNsaWNrIHNlZ21lbnQgdG8gem9vbSBpbiwgb3IgY2xpY2sgYmVuY2htYXJrIG5vdGNoIGluIHJvdW5kaW5nIG1vZGUpXG4gICAgICBjb25zdCBzYiA9IHRoaXMuc2NhbGVCb3g7XG4gICAgICBpZiAoXG4gICAgICAgIHBvaW50ZXIueCA+PSBzYi54ICsgc2IucGFkWCAtIDE4ICYmXG4gICAgICAgIHBvaW50ZXIueCA8PSBzYi54ICsgc2IudyAtIHNiLnBhZFggKyAxOCAmJlxuICAgICAgICBwb2ludGVyLnkgPj0gc2IudHJhY2tZIC0gNDYgJiZcbiAgICAgICAgcG9pbnRlci55IDw9IHNiLnRyYWNrWSArIDQ4XG4gICAgICApIHtcbiAgICAgICAgdGhpcy5oYW5kbGVTY2FsZUNsaWNrKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuXG4gICAgICAvLyA0LiBJbiBhc2NlbmRpbmcgbW9kZSwgaWYgYSBzcHJpbmcgaXMgc2VsZWN0ZWQgdmlhIHRhcCwgdGFwcGluZyBhIHJhY2sgc2xvdCBwbGFjZXMgaXQgdGhlcmVcbiAgICAgIGlmICh0aGlzLnB1enpsZT8ubW9kZSA9PT0gJ2FzY2VuZGluZycgJiYgdGhpcy5zZWxlY3RlZFNwcmluZ0lkICYmICF0aGlzLnN0YWdlVHJhbnNpdGlvbmluZykge1xuICAgICAgICBjb25zdCBzbG90SWR4ID0gdGhpcy5maW5kUmFja1Nsb3RBdChwb2ludGVyLngsIHBvaW50ZXIueSk7XG4gICAgICAgIGlmIChzbG90SWR4ICE9PSAtMSkge1xuICAgICAgICAgIHRoaXMucGxhY2VTcHJpbmdJblNsb3QodGhpcy5zZWxlY3RlZFNwcmluZ0lkLCBzbG90SWR4KTtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkU3ByaW5nSWQgPSBudWxsO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcm1vdmUnLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICB0aGlzLmhvdmVyQWN0aW9uUmVjdCA9IG51bGw7XG4gICAgICBmb3IgKGNvbnN0IHJlY3Qgb2YgdGhpcy5keW5hbWljQnV0dG9ucykge1xuICAgICAgICBpZiAoXG4gICAgICAgICAgcG9pbnRlci54ID49IHJlY3QueCAmJlxuICAgICAgICAgIHBvaW50ZXIueCA8PSByZWN0LnggKyByZWN0LncgJiZcbiAgICAgICAgICBwb2ludGVyLnkgPj0gcmVjdC55ICYmXG4gICAgICAgICAgcG9pbnRlci55IDw9IHJlY3QueSArIHJlY3QuaFxuICAgICAgICApIHtcbiAgICAgICAgICB0aGlzLmhvdmVyQWN0aW9uUmVjdCA9IHJlY3Q7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIE1vdXNlIHdoZWVsIHpvb21pbmcgb24gdGhlIHRlbGVzY29waW5nIG51bWJlciBsaW5lXG4gICAgdGhpcy53aGVlbEhhbmRsZXIgPSAoXG4gICAgICBwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcixcbiAgICAgIF9nYW1lT2JqZWN0czogUGhhc2VyLkdhbWVPYmplY3RzLkdhbWVPYmplY3RbXSxcbiAgICAgIF9kZWx0YVg6IG51bWJlcixcbiAgICAgIGRlbHRhWTogbnVtYmVyLFxuICAgICkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGNvbnN0IHNiID0gdGhpcy5zY2FsZUJveDtcbiAgICAgIGNvbnN0IHRyYWNrTGVmdCA9IHNiLnggKyBzYi5wYWRYO1xuICAgICAgY29uc3QgdHJhY2tXID0gc2IudyAtIHNiLnBhZFggKiAyO1xuICAgICAgY29uc3Qgbm9ybSA9IFBoYXNlci5NYXRoLkNsYW1wKChwb2ludGVyLnggLSB0cmFja0xlZnQpIC8gdHJhY2tXLCAwLCAxKTtcbiAgICAgIGNvbnN0IGFuY2hvclZhbCA9IHRoaXMuc2NhbGVNb2RlbC5ub3JtVG9WYWx1ZShub3JtKTtcbiAgICAgIGlmIChkZWx0YVkgPCAwKSB7XG4gICAgICAgIGlmICh0aGlzLnNjYWxlTW9kZWwuem9vbUluKGFuY2hvclZhbCkpIHtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlHZWFyQ2xpY2soMS4yNSk7XG4gICAgICAgIH1cbiAgICAgIH0gZWxzZSBpZiAoZGVsdGFZID4gMCkge1xuICAgICAgICBpZiAodGhpcy5zY2FsZU1vZGVsLnpvb21PdXQoKSkge1xuICAgICAgICAgIHRoaXMuYXVkaW8ucGxheUdlYXJDbGljaygwLjg1KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH07XG4gICAgdGhpcy5pbnB1dC5vbignd2hlZWwnLCB0aGlzLndoZWVsSGFuZGxlcik7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgKCsvLSB6b29tLCBhcnJvdyBwYW4sIEMgdG8gY29vbCB0aGVybWFsIGRyaWZ0LCBNIG11dGUpXG4gICAgdGhpcy5pbnB1dC5rZXlib2FyZD8ub24oJ2tleWRvd24nLCAoZXY6IEtleWJvYXJkRXZlbnQpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGF1c2VkKSByZXR1cm47XG4gICAgICBpZiAoZXYua2V5ID09PSAnKycgfHwgZXYua2V5ID09PSAnPScpIHtcbiAgICAgICAgaWYgKHRoaXMuc2NhbGVNb2RlbC56b29tSW4odGhpcy5nZXRGb2N1c0FuY2hvclZhbHVlKCkpKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5R2VhckNsaWNrKDEuMjUpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJy0nIHx8IGV2LmtleSA9PT0gJ18nKSB7XG4gICAgICAgIGlmICh0aGlzLnNjYWxlTW9kZWwuem9vbU91dCgpKSB7XG4gICAgICAgICAgdGhpcy5hdWRpby5wbGF5R2VhckNsaWNrKDAuODUpO1xuICAgICAgICB9XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ0Fycm93TGVmdCcpIHtcbiAgICAgICAgaWYgKHRoaXMuc2NhbGVNb2RlbC5wYW4oLTEpKSB0aGlzLmF1ZGlvLnBsYXlHZWFyQ2xpY2soMC45NSk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ0Fycm93UmlnaHQnKSB7XG4gICAgICAgIGlmICh0aGlzLnNjYWxlTW9kZWwucGFuKDEpKSB0aGlzLmF1ZGlvLnBsYXlHZWFyQ2xpY2soMS4wNSk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ2MnIHx8IGV2LmtleSA9PT0gJ0MnKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlckNvb2xWZW50KCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmtleSA9PT0gJ20nIHx8IGV2LmtleSA9PT0gJ00nKSB7XG4gICAgICAgIHRoaXMuYXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRGb2N1c0FuY2hvclZhbHVlKCk6IG51bWJlciB7XG4gICAgaWYgKCF0aGlzLnB1enpsZSkgcmV0dXJuIDUuMDtcbiAgICBpZiAodGhpcy5wdXp6bGUubW9kZSA9PT0gJ3JvdW5kaW5nJykge1xuICAgICAgcmV0dXJuIHRoaXMucHV6emxlLmN1cnJlbnRUaG91c2FuZHRocyAvIDEwMDA7XG4gICAgfVxuICAgIGlmICh0aGlzLnNlbGVjdGVkU3ByaW5nSWQpIHtcbiAgICAgIGNvbnN0IHMgPSB0aGlzLnB1enpsZS5zcHJpbmdzLmZpbmQoKHNwKSA9PiBzcC5pZCA9PT0gdGhpcy5zZWxlY3RlZFNwcmluZ0lkKTtcbiAgICAgIGlmIChzKSByZXR1cm4gcy5jdXJyZW50VGhvdXNhbmR0aHMgLyAxMDAwO1xuICAgIH1cbiAgICBpZiAodGhpcy5wdXp6bGUuc3ByaW5ncy5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBhdmcgPVxuICAgICAgICB0aGlzLnB1enpsZS5zcHJpbmdzLnJlZHVjZSgoYWNjLCBzcCkgPT4gYWNjICsgc3AuY3VycmVudFRob3VzYW5kdGhzLCAwKSAvXG4gICAgICAgIHRoaXMucHV6emxlLnNwcmluZ3MubGVuZ3RoO1xuICAgICAgcmV0dXJuIGF2ZyAvIDEwMDA7XG4gICAgfVxuICAgIHJldHVybiB0aGlzLnB1enpsZS5mb2N1c1dob2xlICsgMC41O1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVTY2FsZUNsaWNrKHB4OiBudW1iZXIsIHB5OiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBzYiA9IHRoaXMuc2NhbGVCb3g7XG4gICAgY29uc3QgdHJhY2tMZWZ0ID0gc2IueCArIHNiLnBhZFg7XG4gICAgY29uc3QgdHJhY2tXID0gc2IudyAtIHNiLnBhZFggKiAyO1xuICAgIGNvbnN0IG5vcm0gPSBQaGFzZXIuTWF0aC5DbGFtcCgocHggLSB0cmFja0xlZnQpIC8gdHJhY2tXLCAwLCAxKTtcbiAgICBjb25zdCBjbGlja2VkVmFsID0gdGhpcy5zY2FsZU1vZGVsLm5vcm1Ub1ZhbHVlKG5vcm0pO1xuXG4gICAgLy8gSW4gcm91bmRpbmcgbW9kZSwgY2hlY2sgaWYgdXNlciBjbGlja2VkIGRpcmVjdGx5IG9uIGEgYmVuY2htYXJrIG5vdGNoIVxuICAgIGlmICh0aGlzLnB1enpsZT8ubW9kZSA9PT0gJ3JvdW5kaW5nJyAmJiAhdGhpcy5zdGFnZVRyYW5zaXRpb25pbmcpIHtcbiAgICAgIGNvbnN0IHJwID0gdGhpcy5wdXp6bGU7XG4gICAgICBjb25zdCByZXF1aXJlZExldmVsOiBab29tTGV2ZWwgPSBycC50YXJnZXRQbGFjZSA9PT0gJ3RlbnRoJyA/IDEgOiAyO1xuICAgICAgaWYgKHRoaXMuc2NhbGVNb2RlbC5sZXZlbCA+PSByZXF1aXJlZExldmVsKSB7XG4gICAgICAgIGNvbnN0IGxvd2VyTm9ybSA9IHRoaXMuc2NhbGVNb2RlbC52YWx1ZVRvTm9ybShycC5sb3dlckJlbmNobWFya1Rob3VzYW5kdGhzIC8gMTAwMCk7XG4gICAgICAgIGNvbnN0IHVwcGVyTm9ybSA9IHRoaXMuc2NhbGVNb2RlbC52YWx1ZVRvTm9ybShycC51cHBlckJlbmNobWFya1Rob3VzYW5kdGhzIC8gMTAwMCk7XG4gICAgICAgIGNvbnN0IGxvd2VyWCA9IHRyYWNrTGVmdCArIGxvd2VyTm9ybSAqIHRyYWNrVztcbiAgICAgICAgY29uc3QgdXBwZXJYID0gdHJhY2tMZWZ0ICsgdXBwZXJOb3JtICogdHJhY2tXO1xuICAgICAgICBjb25zdCBoaXRSYWRpdXMgPSBNYXRoLm1heCgyOCwgdHJhY2tXICogMC4wNDUpO1xuXG4gICAgICAgIGlmIChsb3dlck5vcm0gPj0gLTAuMDIgJiYgbG93ZXJOb3JtIDw9IDEuMDIgJiYgTWF0aC5hYnMocHggLSBsb3dlclgpIDw9IGhpdFJhZGl1cykge1xuICAgICAgICAgIHRoaXMuaGFuZGxlUm91bmRpbmdHdWVzcyhycC5sb3dlckJlbmNobWFya1Rob3VzYW5kdGhzLCBsb3dlclgsIHNiLnRyYWNrWSk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICAgIGlmICh1cHBlck5vcm0gPj0gLTAuMDIgJiYgdXBwZXJOb3JtIDw9IDEuMDIgJiYgTWF0aC5hYnMocHggLSB1cHBlclgpIDw9IGhpdFJhZGl1cykge1xuICAgICAgICAgIHRoaXMuaGFuZGxlUm91bmRpbmdHdWVzcyhycC51cHBlckJlbmNobWFya1Rob3VzYW5kdGhzLCB1cHBlclgsIHNiLnRyYWNrWSk7XG4gICAgICAgICAgcmV0dXJuO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gT3RoZXJ3aXNlLCBjbGlja2luZyBhIHNlZ21lbnQgem9vbXMgc21vb3RobHkgaW50byB0aGF0IHN1Yi1yYW5nZSFcbiAgICBpZiAodGhpcy5zY2FsZU1vZGVsLmxldmVsIDwgMykge1xuICAgICAgdGhpcy5zY2FsZU1vZGVsLnpvb21JbihjbGlja2VkVmFsKTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUdlYXJDbGljaygxLjI1KTtcbiAgICAgIHRoaXMuc3Bhd25QdWxzZShweCwgcHksIDM0LCAweGQ0YTg1Myk7XG4gICAgfSBlbHNlIHtcbiAgICAgIC8vIEFscmVhZHkgYXQgdGhvdXNhbmR0aHM7IGJyaWVmIHRhcCBmZWVkYmFja1xuICAgICAgdGhpcy5hdWRpby5wbGF5R2VhckNsaWNrKDEuNCk7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBHQU1FIExJRkVDWUNMRVxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbiAgcHVibGljIHN0YXJ0TmV3UnVuKG1vZGU6IEdhbWVNb2RlQ2hvaWNlKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMubW9kZUNob2ljZSA9IG1vZGU7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5wYXVzZWQgPSBmYWxzZTtcbiAgICB0aGlzLnN0YWdlID0gMTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5tYXhTdHJlYWsgPSAwO1xuICAgIHRoaXMuc3RhZ2VzQ2xlYXJlZCA9IDA7XG4gICAgdGhpcy5ydW5Ub2tlbnMgPSAwO1xuICAgIGNvbnN0IGJhc2VUaW1lID0gdGhpcy5zYXZlRGF0YT8udXBncmFkZXMuY2hyb25vbWV0ZXJNYWluc3ByaW5nID8gMTA1IDogOTA7XG4gICAgdGhpcy50aW1lTGVmdCA9IGJhc2VUaW1lO1xuICAgIHRoaXMudGhlcm1hbFRlbXAgPSAyMC4wO1xuICAgIHRoaXMudGhlcm1hbENvb2xkb3duID0gOS4wO1xuICAgIHRoaXMudGhlcm1hbEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMuZmVlZGJhY2tUZXh0ID0gJyc7XG4gICAgdGhpcy5mZWVkYmFja1RpbWVyID0gMDtcbiAgICB0aGlzLm92ZXJsYXlzLmhpZGVBbGwoKTtcbiAgICB0aGlzLnNldEdhbWVwbGF5SHVkVmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLmxvYWRTdGFnZSgxKTtcbiAgfVxuXG4gIHB1YmxpYyByZXR1cm5Ub1RpdGxlKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuY2xlYXJQdXp6bGVWaXN1YWxzKCk7XG4gICAgdGhpcy5zZXRHYW1lcGxheUh1ZFZpc2libGUoZmFsc2UpO1xuICAgIHRoaXMub3ZlcmxheXMuc2hvd1RpdGxlKHRoaXMuc2F2ZURhdGEpO1xuICAgIHRoaXMucmVuZGVyQWxsU3RhdGljQW5kU2NhbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZW5kUnVuKCk6IHZvaWQge1xuICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuYXVkaW8ucGxheUVycm9yUmVjb2lsKCk7XG4gICAgdGhpcy5jbGVhclB1enpsZVZpc3VhbHMoKTtcbiAgICB0aGlzLnNldEdhbWVwbGF5SHVkVmlzaWJsZShmYWxzZSk7XG5cbiAgICBpZiAodGhpcy5zYXZlRGF0YSkge1xuICAgICAgdGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmhpZ2hTY29yZSwgdGhpcy5zY29yZSk7XG4gICAgICB0aGlzLnNhdmVEYXRhLmJlc3RTdGFnZSA9IE1hdGgubWF4KHRoaXMuc2F2ZURhdGEuYmVzdFN0YWdlLCB0aGlzLnN0YWdlKTtcbiAgICAgIHZvaWQgcGVyc2lzdFZhdWx0U2F2ZSh0aGlzLnNhdmVEYXRhKTtcbiAgICB9XG5cbiAgICB0aGlzLm92ZXJsYXlzLnNob3dTdW1tYXJ5KHtcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgc3RhZ2VzQ2xlYXJlZDogdGhpcy5zdGFnZXNDbGVhcmVkLFxuICAgICAgbWF4U3RyZWFrOiB0aGlzLm1heFN0cmVhayxcbiAgICAgIHJ1blRva2VuczogdGhpcy5ydW5Ub2tlbnMsXG4gICAgICBzYXZlOiB0aGlzLnNhdmVEYXRhLFxuICAgIH0pO1xuICAgIHRoaXMucmVuZGVyQWxsU3RhdGljQW5kU2NhbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgcHVyY2hhc2VVcGdyYWRlKGtleToga2V5b2YgVXBncmFkZVN0YXRlLCBjb3N0OiBudW1iZXIpOiBib29sZWFuIHtcbiAgICBpZiAoIXRoaXMuc2F2ZURhdGEgfHwgdGhpcy5zYXZlRGF0YS51cGdyYWRlc1trZXldIHx8IHRoaXMuc2F2ZURhdGEudG9rZW5zIDwgY29zdCkge1xuICAgICAgcmV0dXJuIGZhbHNlO1xuICAgIH1cbiAgICB0aGlzLnNhdmVEYXRhLnRva2VucyAtPSBjb3N0O1xuICAgIHRoaXMuc2F2ZURhdGEudXBncmFkZXNba2V5XSA9IHRydWU7XG4gICAgdGhpcy5hdWRpby5wbGF5VXBncmFkZVVubG9jaygpO1xuICAgIHRoaXMub3ZlcmxheXMuc3luY1N0YXRzKHRoaXMuc2F2ZURhdGEpO1xuICAgIHZvaWQgcGVyc2lzdFZhdWx0U2F2ZSh0aGlzLnNhdmVEYXRhKTtcbiAgICAvLyBSZWZyZXNoIHJvdW5kaW5nIGhpZ2hsaWdodCBpZiBhY3RpdmVcbiAgICBpZiAodGhpcy5wdXp6bGU/Lm1vZGUgPT09ICdyb3VuZGluZycpIHtcbiAgICAgIHRoaXMudXBkYXRlUm91bmRpbmdSZWFkb3V0KCk7XG4gICAgfVxuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBTVEFHRSBMT0FESU5HICYgUFVaWkxFIFZJU1VBTFNcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4gIHByaXZhdGUgbG9hZFN0YWdlKHN0YWdlTnVtOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnN0YWdlID0gc3RhZ2VOdW07XG4gICAgdGhpcy5zdGFnZU1pc3Rha2VzID0gMDtcbiAgICB0aGlzLnN0YWdlVHJhbnNpdGlvbmluZyA9IGZhbHNlO1xuICAgIHRoaXMuc2VsZWN0ZWRTcHJpbmdJZCA9IG51bGw7XG4gICAgdGhpcy50aGVybWFsQWN0aXZlID0gZmFsc2U7XG4gICAgdGhpcy50aGVybWFsVGVtcCA9IDIwLjA7XG4gICAgdGhpcy50aGVybWFsQ29vbGRvd24gPSBNYXRoLm1heCg1LjUsIDExIC0gc3RhZ2VOdW0gKiAwLjgpO1xuICAgIHRoaXMuY2xlYXJQdXp6bGVWaXN1YWxzKCk7XG5cbiAgICB0aGlzLnB1enpsZSA9IGdlbmVyYXRlUHV6emxlKHN0YWdlTnVtLCB0aGlzLm1vZGVDaG9pY2UpO1xuXG4gICAgLy8gU3RhcnQgdGhlIHRlbGVzY29waW5nIHNjYWxlIGF0IFdob2xlcyAoMC4uMTApIG9uIFN0YWdlIDEgc28gdGhlIHBsYXllciBleHBlcmllbmNlcyB0aGUgZnVsbCB6b29tLFxuICAgIC8vIG9yIHNtb290aGx5IHRyYW5zaXRpb24gdG8gdGhlIHJlbGV2YW50IFdob2xlIC8gVGVudGggcmFuZ2Ugb24gbGF0ZXIgc3RhZ2VzIGZvciBzbmFwcHkgZmxvdy5cbiAgICBpZiAoc3RhZ2VOdW0gPT09IDEpIHtcbiAgICAgIHRoaXMuc2NhbGVNb2RlbC5yZXNldChmYWxzZSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnB1enpsZS5tb2RlID09PSAncm91bmRpbmcnKSB7XG4gICAgICAvLyBTdGFydCBvbmUgbGV2ZWwgYWJvdmUgdGFyZ2V0IHNvIHBsYXllciB6b29tcyBpbiAxIHN0ZXAhXG4gICAgICBjb25zdCBzdGFydExldmVsOiBab29tTGV2ZWwgPSB0aGlzLnB1enpsZS50YXJnZXRQbGFjZSA9PT0gJ3RlbnRoJyA/IDAgOiAxO1xuICAgICAgdGhpcy5zY2FsZU1vZGVsLnNldExldmVsKHN0YXJ0TGV2ZWwsIHRoaXMucHV6emxlLmN1cnJlbnRUaG91c2FuZHRocyAvIDEwMDAsIGZhbHNlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zY2FsZU1vZGVsLnNldExldmVsKDEsIHRoaXMucHV6emxlLmZvY3VzV2hvbGUgKyAwLjUsIGZhbHNlKTtcbiAgICB9XG5cbiAgICB0aGlzLmh1ZFRleHRzLnByb21wdFRpdGxlLnNldFRleHQodGhpcy5wdXp6bGUucHJvbXB0VGl0bGUpO1xuICAgIHRoaXMuaHVkVGV4dHMucHJvbXB0SGludC5zZXRUZXh0KHRoaXMucHV6emxlLnByb21wdEhpbnQpO1xuICAgIHRoaXMuaHVkVGV4dHMucmFja0xlZnRMYmwuc2V0VmlzaWJsZSh0aGlzLnB1enpsZS5tb2RlID09PSAnYXNjZW5kaW5nJyk7XG4gICAgdGhpcy5odWRUZXh0cy5yYWNrUmlnaHRMYmwuc2V0VmlzaWJsZSh0aGlzLnB1enpsZS5tb2RlID09PSAnYXNjZW5kaW5nJyk7XG5cbiAgICB0aGlzLmNvbXB1dGVMYXlvdXQoKTtcbiAgICBpZiAodGhpcy5wdXp6bGUubW9kZSA9PT0gJ2FzY2VuZGluZycpIHtcbiAgICAgIHRoaXMuYnVpbGRBc2NlbmRpbmdWaXN1YWxzKHRoaXMucHV6emxlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5idWlsZFJvdW5kaW5nVmlzdWFscyh0aGlzLnB1enpsZSk7XG4gICAgfVxuICAgIHRoaXMucmVuZGVyQWxsU3RhdGljQW5kU2NhbGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY2xlYXJQdXp6bGVWaXN1YWxzKCk6IHZvaWQge1xuICAgIHRoaXMuc3ByaW5nVmlzdWFscy5mb3JFYWNoKChzdikgPT4gc3YuY29udGFpbmVyLmRlc3Ryb3koKSk7XG4gICAgdGhpcy5zcHJpbmdWaXN1YWxzID0gW107XG4gICAgdGhpcy5yYWNrU2xvdExhYmVscy5mb3JFYWNoKChsYmwpID0+IGxibC5kZXN0cm95KCkpO1xuICAgIHRoaXMucmFja1Nsb3RMYWJlbHMgPSBbXTtcbiAgICBpZiAodGhpcy5yb3VuZGluZ0NvbnRhaW5lcikge1xuICAgICAgdGhpcy5yb3VuZGluZ0NvbnRhaW5lci5kZXN0cm95KCk7XG4gICAgICB0aGlzLnJvdW5kaW5nQ29udGFpbmVyID0gbnVsbDtcbiAgICB9XG4gICAgdGhpcy5yb3VuZGluZ1NwcmluZ0ltZyA9IG51bGw7XG4gICAgdGhpcy5yb3VuZGluZ1JlYWRvdXRUZXh0ID0gbnVsbDtcbiAgICB0aGlzLnJvdW5kaW5nRGVjaWRpbmdCYWRnZSA9IG51bGw7XG4gICAgdGhpcy5iZW5jaG1hcmtCdXR0b25zID0gW107XG4gIH1cblxuICBwcml2YXRlIGJ1aWxkQXNjZW5kaW5nVmlzdWFscyhwdXp6bGU6IEFzY2VuZGluZ1B1enpsZSk6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLkggPCA1MDA7XG4gICAgY29uc3QgbiA9IHB1enpsZS5zcHJpbmdzLmxlbmd0aDtcbiAgICBjb25zdCB0cmF5WSA9IHRoaXMuSCAtIChjb21wYWN0ID8gNTAgOiA4Nik7XG4gICAgY29uc3Qgc3ByZWFkID0gTWF0aC5taW4odGhpcy5XIC0gMTIwLCBuICogKGNvbXBhY3QgPyAxMTYgOiAxNDgpKTtcbiAgICBjb25zdCBzdGFydFggPSB0aGlzLlcgLyAyIC0gc3ByZWFkIC8gMiArIHNwcmVhZCAvICgyICogbik7XG4gICAgY29uc3Qgc3RlcFggPSBzcHJlYWQgLyBuO1xuXG4gICAgLy8gQ3JlYXRlIHJhY2sgc2xvdCBpbmRleCBsYWJlbHNcbiAgICB0aGlzLnJhY2tTbG90TGFiZWxzID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBuOyBpKyspIHtcbiAgICAgIGNvbnN0IHNsb3QgPSB0aGlzLnJhY2tTbG90c1tpXTtcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KHNsb3QueCwgc2xvdC55ICsgc2xvdC5yICsgKGNvbXBhY3QgPyAxMCA6IDE0KSwgYCMke2kgKyAxfWAsIHtcbiAgICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzEwcHgnIDogJzExcHgnLFxuICAgICAgICAgIGNvbG9yOiAnIzllYjBjMicsXG4gICAgICAgIH0pXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXREZXB0aCgxNik7XG4gICAgICB0aGlzLnJhY2tTbG90TGFiZWxzLnB1c2gobGJsKTtcbiAgICB9XG5cbiAgICBjb25zdCBnZWFyRGlzcGxheVNpemUgPSBjb21wYWN0ID8gNTYgOiA3NjtcblxuICAgIHB1enpsZS5zcHJpbmdzLmZvckVhY2goKHNwLCBpKSA9PiB7XG4gICAgICBjb25zdCBob21lWCA9IHN0YXJ0WCArIGkgKiBzdGVwWDtcbiAgICAgIGNvbnN0IGhvbWVZID0gdHJheVk7XG4gICAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoaG9tZVgsIGhvbWVZKS5zZXREZXB0aCgyOCk7XG5cbiAgICAgIGNvbnN0IHJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgc3Auc3ByaXRlS2V5KTtcbiAgICAgIHNwcml0ZS5zZXREaXNwbGF5U2l6ZShnZWFyRGlzcGxheVNpemUsIGdlYXJEaXNwbGF5U2l6ZSk7XG5cbiAgICAgIGNvbnN0IHBsYXRlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgIGNvbnN0IGxhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoMCwgMCwgZm9ybWF0VGhvdXNhbmR0aHMoc3AuY3VycmVudFRob3VzYW5kdGhzLCBzcC5kaXNwbGF5RGVjaW1hbHMpLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcxM3B4JyA6ICcxNXB4JyxcbiAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICBjb2xvcjogJyNmZmY4ZTcnLFxuICAgICAgICB9KVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgICAgY29udGFpbmVyLmFkZChbcmluZywgc3ByaXRlLCBwbGF0ZSwgbGFiZWxdKTtcbiAgICAgIGNvbnN0IGhpdFNpemUgPSBNYXRoLm1heChnZWFyRGlzcGxheVNpemUgKyAxOCwgNjQpO1xuICAgICAgY29udGFpbmVyLnNldFNpemUoaGl0U2l6ZSwgaGl0U2l6ZSk7XG4gICAgICBjb250YWluZXIuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlLCBkcmFnZ2FibGU6IHRydWUgfSk7XG5cbiAgICAgIGNvbnN0IHN2OiBTcHJpbmdWaXN1YWwgPSB7XG4gICAgICAgIGRhdGE6IHNwLFxuICAgICAgICBjb250YWluZXIsXG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgcmluZyxcbiAgICAgICAgcGxhdGUsXG4gICAgICAgIGxhYmVsLFxuICAgICAgICBob21lWCxcbiAgICAgICAgaG9tZVksXG4gICAgICAgIGRyYWdnaW5nOiBmYWxzZSxcbiAgICAgICAgZ3JpbmRpbmc6IGZhbHNlLFxuICAgICAgfTtcbiAgICAgIHRoaXMuZHJhd1NwcmluZ1BsYXRlKHN2LCBmYWxzZSk7XG5cbiAgICAgIGxldCBkcmFnTW92ZWQgPSBmYWxzZTtcblxuICAgICAgY29udGFpbmVyLm9uKCdwb2ludGVyZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQgfHwgdGhpcy5zdGFnZVRyYW5zaXRpb25pbmcpIHJldHVybjtcbiAgICAgICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlHZWFyQ2xpY2soMS4wOCk7XG4gICAgICAgIGRyYWdNb3ZlZCA9IGZhbHNlO1xuICAgICAgICB0aGlzLnNlbGVjdGVkU3ByaW5nSWQgPSBzcC5pZDtcbiAgICAgICAgY29udGFpbmVyLnNldERlcHRoKDQwKTtcbiAgICAgIH0pO1xuXG4gICAgICBjb250YWluZXIub24oJ2RyYWdzdGFydCcsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQgfHwgdGhpcy5zdGFnZVRyYW5zaXRpb25pbmcpIHJldHVybjtcbiAgICAgICAgc3YuZHJhZ2dpbmcgPSB0cnVlO1xuICAgICAgICBjb250YWluZXIuc2V0RGVwdGgoNDIpO1xuICAgICAgfSk7XG5cbiAgICAgIGNvbnRhaW5lci5vbignZHJhZycsIChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIsIGRyYWdYOiBudW1iZXIsIGRyYWdZOiBudW1iZXIpID0+IHtcbiAgICAgICAgaWYgKCFzdi5kcmFnZ2luZykgcmV0dXJuO1xuICAgICAgICBpZiAoTWF0aC5oeXBvdChkcmFnWCAtIGNvbnRhaW5lci54LCBkcmFnWSAtIGNvbnRhaW5lci55KSA+IDQpIHtcbiAgICAgICAgICBkcmFnTW92ZWQgPSB0cnVlO1xuICAgICAgICB9XG4gICAgICAgIGNvbnRhaW5lci5zZXRQb3NpdGlvbihkcmFnWCwgZHJhZ1kpO1xuICAgICAgfSk7XG5cbiAgICAgIGNvbnRhaW5lci5vbignZHJhZ2VuZCcsICgpID0+IHtcbiAgICAgICAgaWYgKCFzdi5kcmFnZ2luZykgcmV0dXJuO1xuICAgICAgICBzdi5kcmFnZ2luZyA9IGZhbHNlO1xuICAgICAgICBjb250YWluZXIuc2V0RGVwdGgoMjgpO1xuXG4gICAgICAgIGlmICghZHJhZ01vdmVkKSB7XG4gICAgICAgICAgLy8gVHJlYXQgYXMgYSB0YXAtc2VsZWN0OyBzbmFwIGJhY2sgdG8gY3VycmVudCBzbG90IG9yIGhvbWVcbiAgICAgICAgICB0aGlzLnNuYXBTcHJpbmdWaXN1YWxUb0N1cnJlbnRQb3Moc3YpO1xuICAgICAgICAgIHJldHVybjtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IHNsb3RJZHggPSB0aGlzLmZpbmRSYWNrU2xvdEF0KGNvbnRhaW5lci54LCBjb250YWluZXIueSk7XG4gICAgICAgIGlmIChzbG90SWR4ICE9PSAtMSkge1xuICAgICAgICAgIHRoaXMucGxhY2VTcHJpbmdJblNsb3Qoc3AuaWQsIHNsb3RJZHgpO1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRTcHJpbmdJZCA9IG51bGw7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gRHJvcHBlZCBvdXRzaWRlIHJhY2sgLT4gcmV0dXJuIHRvIGNvbXBvbmVudCB0cmF5XG4gICAgICAgICAgc3Auc2xvdEluZGV4ID0gbnVsbDtcbiAgICAgICAgICB0aGlzLnNuYXBTcHJpbmdWaXN1YWxUb0N1cnJlbnRQb3Moc3YpO1xuICAgICAgICAgIHRoaXMuZXZhbHVhdGVBc2NlbmRpbmdSYWNrKCk7XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnNwcmluZ1Zpc3VhbHMucHVzaChzdik7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGRyYXdTcHJpbmdQbGF0ZShzdjogU3ByaW5nVmlzdWFsLCBzZWxlY3RlZDogYm9vbGVhbik6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLkggPCA1MDA7XG4gICAgY29uc3QgcGxhdGVXID0gY29tcGFjdCA/IDY4IDogODA7XG4gICAgY29uc3QgcGxhdGVIID0gY29tcGFjdCA/IDIyIDogMjU7XG4gICAgc3YucGxhdGUuY2xlYXIoKTtcbiAgICBzdi5wbGF0ZS5maWxsU3R5bGUoMHgxMDE2MWQsIDAuOTIpO1xuICAgIHN2LnBsYXRlLmZpbGxSb3VuZGVkUmVjdCgtcGxhdGVXIC8gMiwgLXBsYXRlSCAvIDIsIHBsYXRlVywgcGxhdGVILCA2KTtcblxuICAgIGxldCBib3JkZXJDb2xvciA9IDB4ZDRhODUzO1xuICAgIGlmIChzdi5kYXRhLmxvY2tlZCkgYm9yZGVyQ29sb3IgPSAweDJlZTU5ZDtcbiAgICBlbHNlIGlmIChzdi5ncmluZGluZykgYm9yZGVyQ29sb3IgPSAweGZmNWEzNjtcbiAgICBlbHNlIGlmIChzdi5kYXRhLmRyaWZ0aW5nKSBib3JkZXJDb2xvciA9IDB4ZjU5ZTBiO1xuICAgIGVsc2UgaWYgKHNlbGVjdGVkKSBib3JkZXJDb2xvciA9IDB4NWVlYWQ0O1xuXG4gICAgc3YucGxhdGUubGluZVN0eWxlKHNlbGVjdGVkIHx8IHN2LmdyaW5kaW5nID8gMi4yIDogMS41LCBib3JkZXJDb2xvciwgMSk7XG4gICAgc3YucGxhdGUuc3Ryb2tlUm91bmRlZFJlY3QoLXBsYXRlVyAvIDIsIC1wbGF0ZUggLyAyLCBwbGF0ZVcsIHBsYXRlSCwgNik7XG5cbiAgICBzdi5yaW5nLmNsZWFyKCk7XG4gICAgY29uc3QgcmFkaXVzID0gY29tcGFjdCA/IDMxIDogNDE7XG4gICAgaWYgKHNlbGVjdGVkKSB7XG4gICAgICBzdi5yaW5nLmxpbmVTdHlsZSgyLjUsIDB4NWVlYWQ0LCAwLjkpO1xuICAgICAgc3YucmluZy5zdHJva2VDaXJjbGUoMCwgMCwgcmFkaXVzICsgMyk7XG4gICAgfSBlbHNlIGlmIChzdi5kYXRhLmxvY2tlZCkge1xuICAgICAgc3YucmluZy5saW5lU3R5bGUoMywgMHgyZWU1OWQsIDAuOTUpO1xuICAgICAgc3YucmluZy5zdHJva2VDaXJjbGUoMCwgMCwgcmFkaXVzICsgMyk7XG4gICAgfSBlbHNlIGlmIChzdi5ncmluZGluZykge1xuICAgICAgc3YucmluZy5saW5lU3R5bGUoMi41LCAweGZmNWEzNiwgMC45NSk7XG4gICAgICBzdi5yaW5nLnN0cm9rZUNpcmNsZSgwLCAwLCByYWRpdXMgKyAzKTtcbiAgICB9IGVsc2UgaWYgKHN2LmRhdGEuZHJpZnRpbmcpIHtcbiAgICAgIHN2LnJpbmcubGluZVN0eWxlKDIuNSwgMHhmNTllMGIsIDAuODUpO1xuICAgICAgc3YucmluZy5zdHJva2VDaXJjbGUoMCwgMCwgcmFkaXVzICsgNCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBmaW5kUmFja1Nsb3RBdCh4OiBudW1iZXIsIHk6IG51bWJlcik6IG51bWJlciB7XG4gICAgbGV0IGJlc3QgPSAtMTtcbiAgICBsZXQgYmVzdERpc3QgPSBJbmZpbml0eTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMucmFja1Nsb3RzLmxlbmd0aDsgaSsrKSB7XG4gICAgICBjb25zdCBzID0gdGhpcy5yYWNrU2xvdHNbaV07XG4gICAgICBjb25zdCBkID0gTWF0aC5oeXBvdCh4IC0gcy54LCB5IC0gcy55KTtcbiAgICAgIGlmIChkIDw9IHMuciAqIDEuNDUgJiYgZCA8IGJlc3REaXN0KSB7XG4gICAgICAgIGJlc3QgPSBpO1xuICAgICAgICBiZXN0RGlzdCA9IGQ7XG4gICAgICB9XG4gICAgfVxuICAgIHJldHVybiBiZXN0O1xuICB9XG5cbiAgcHJpdmF0ZSBwbGFjZVNwcmluZ0luU2xvdChzcHJpbmdJZDogc3RyaW5nLCB0YXJnZXRTbG90OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucHV6emxlIHx8IHRoaXMucHV6emxlLm1vZGUgIT09ICdhc2NlbmRpbmcnKSByZXR1cm47XG4gICAgY29uc3QgbW92aW5nID0gdGhpcy5wdXp6bGUuc3ByaW5ncy5maW5kKChzKSA9PiBzLmlkID09PSBzcHJpbmdJZCk7XG4gICAgaWYgKCFtb3ZpbmcpIHJldHVybjtcblxuICAgIGNvbnN0IHByZXZTbG90ID0gbW92aW5nLnNsb3RJbmRleDtcbiAgICBjb25zdCBvY2N1cGFudCA9IHRoaXMucHV6emxlLnNwcmluZ3MuZmluZChcbiAgICAgIChzKSA9PiBzLnNsb3RJbmRleCA9PT0gdGFyZ2V0U2xvdCAmJiBzLmlkICE9PSBzcHJpbmdJZCxcbiAgICApO1xuXG4gICAgaWYgKG9jY3VwYW50KSB7XG4gICAgICBvY2N1cGFudC5zbG90SW5kZXggPSBwcmV2U2xvdDtcbiAgICB9XG4gICAgbW92aW5nLnNsb3RJbmRleCA9IHRhcmdldFNsb3Q7XG5cbiAgICB0aGlzLmF1ZGlvLnBsYXlHZWFyQ2xpY2soMS4yKTtcbiAgICB0aGlzLnNwcmluZ1Zpc3VhbHMuZm9yRWFjaCgoc3YpID0+IHRoaXMuc25hcFNwcmluZ1Zpc3VhbFRvQ3VycmVudFBvcyhzdikpO1xuICAgIHRoaXMuZXZhbHVhdGVBc2NlbmRpbmdSYWNrKCk7XG4gIH1cblxuICBwcml2YXRlIHNuYXBTcHJpbmdWaXN1YWxUb0N1cnJlbnRQb3Moc3Y6IFNwcmluZ1Zpc3VhbCk6IHZvaWQge1xuICAgIGxldCB0eCA9IHN2LmhvbWVYO1xuICAgIGxldCB0eSA9IHN2LmhvbWVZO1xuICAgIGlmIChzdi5kYXRhLnNsb3RJbmRleCAhPT0gbnVsbCAmJiB0aGlzLnJhY2tTbG90c1tzdi5kYXRhLnNsb3RJbmRleF0pIHtcbiAgICAgIHR4ID0gdGhpcy5yYWNrU2xvdHNbc3YuZGF0YS5zbG90SW5kZXhdLng7XG4gICAgICB0eSA9IHRoaXMucmFja1Nsb3RzW3N2LmRhdGEuc2xvdEluZGV4XS55O1xuICAgIH1cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogc3YuY29udGFpbmVyLFxuICAgICAgeDogdHgsXG4gICAgICB5OiB0eSxcbiAgICAgIGR1cmF0aW9uOiAxNDAsXG4gICAgICBlYXNlOiAnQ3ViaWMuZWFzZU91dCcsXG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGV2YWx1YXRlQXNjZW5kaW5nUmFjaygpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucHV6emxlIHx8IHRoaXMucHV6emxlLm1vZGUgIT09ICdhc2NlbmRpbmcnIHx8IHRoaXMuc3RhZ2VUcmFuc2l0aW9uaW5nKSByZXR1cm47XG5cbiAgICBjb25zdCBuID0gdGhpcy5wdXp6bGUuc3ByaW5ncy5sZW5ndGg7XG4gICAgY29uc3QgYnlTbG90OiBBcnJheTxTcHJpbmdWaXN1YWwgfCBudWxsPiA9IG5ldyBBcnJheShuKS5maWxsKG51bGwpO1xuICAgIGZvciAoY29uc3Qgc3Ygb2YgdGhpcy5zcHJpbmdWaXN1YWxzKSB7XG4gICAgICBzdi5ncmluZGluZyA9IGZhbHNlO1xuICAgICAgaWYgKHN2LmRhdGEuc2xvdEluZGV4ICE9PSBudWxsKSB7XG4gICAgICAgIGJ5U2xvdFtzdi5kYXRhLnNsb3RJbmRleF0gPSBzdjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICBsZXQgYW55R3JpbmQgPSBmYWxzZTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IG4gLSAxOyBpKyspIHtcbiAgICAgIGNvbnN0IGxlZnQgPSBieVNsb3RbaV07XG4gICAgICBjb25zdCByaWdodCA9IGJ5U2xvdFtpICsgMV07XG4gICAgICBpZiAobGVmdCAmJiByaWdodCAmJiBsZWZ0LmRhdGEuY3VycmVudFRob3VzYW5kdGhzID4gcmlnaHQuZGF0YS5jdXJyZW50VGhvdXNhbmR0aHMpIHtcbiAgICAgICAgbGVmdC5ncmluZGluZyA9IHRydWU7XG4gICAgICAgIHJpZ2h0LmdyaW5kaW5nID0gdHJ1ZTtcbiAgICAgICAgYW55R3JpbmQgPSB0cnVlO1xuICAgICAgICAvLyBTcGF3biBzcGFya3MgYmV0d2VlbiB0aGUgZ3JpbmRpbmcgZ2VhcnMhXG4gICAgICAgIGNvbnN0IG14ID0gKHRoaXMucmFja1Nsb3RzW2ldLnggKyB0aGlzLnJhY2tTbG90c1tpICsgMV0ueCkgLyAyO1xuICAgICAgICBjb25zdCBteSA9IHRoaXMucmFja1Nsb3RzW2ldLnk7XG4gICAgICAgIHRoaXMuc3Bhd25TcGFya3MobXgsIG15LCAxMCwgMHhmZjdiMzYpO1xuICAgICAgfVxuICAgIH1cblxuICAgIGlmIChhbnlHcmluZCkge1xuICAgICAgdGhpcy5zdGFnZU1pc3Rha2VzKys7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlHcmluZCgpO1xuICAgICAgdGhpcy5zaG93RmVlZGJhY2soXG4gICAgICAgICdFU0NBUEVNRU5UIEdSSU5ESU5HISBBZGphY2VudCBnZWFycyBhcmUgb3V0IG9mIGFzY2VuZGluZyBvcmRlci4nLFxuICAgICAgICAnI2ZmN2I1NCcsXG4gICAgICAgIDIuNixcbiAgICAgICk7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxMjAsIDAuMDA0KTtcbiAgICB9XG5cbiAgICBjb25zdCBhbGxGaWxsZWQgPSBieVNsb3QuZXZlcnkoKHMpID0+IHMgIT09IG51bGwpO1xuICAgIGlmIChhbGxGaWxsZWQgJiYgIWFueUdyaW5kKSB7XG4gICAgICAvLyBEb3VibGUgY2hlY2sgc3RyaWN0IGFzY2VuZGluZyBhY3Jvc3MgYWxsIHNsb3RzXG4gICAgICBsZXQgc29ydGVkID0gdHJ1ZTtcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgbiAtIDE7IGkrKykge1xuICAgICAgICBpZiAoYnlTbG90W2ldIS5kYXRhLmN1cnJlbnRUaG91c2FuZHRocyA+IGJ5U2xvdFtpICsgMV0hLmRhdGEuY3VycmVudFRob3VzYW5kdGhzKSB7XG4gICAgICAgICAgc29ydGVkID0gZmFsc2U7XG4gICAgICAgICAgYnJlYWs7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIGlmIChzb3J0ZWQpIHtcbiAgICAgICAgdGhpcy5oYW5kbGVTdGFnZVN1Y2Nlc3MoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIFJPVU5ESU5HIE1PREUgVklTVUFMUyAmIEVWQUxVQVRJT05cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4gIHByaXZhdGUgYnVpbGRSb3VuZGluZ1Zpc3VhbHMocHV6emxlOiBSb3VuZGluZ1B1enpsZSk6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLkggPCA1MDA7XG4gICAgY29uc3QgYXZhaWxUb3AgPSB0aGlzLnNjYWxlQm94LnkgKyB0aGlzLnNjYWxlQm94LmggKyAoY29tcGFjdCA/IDIyIDogMzApO1xuICAgIGNvbnN0IGNlbnRlclkgPSBhdmFpbFRvcCArICh0aGlzLkggLSBhdmFpbFRvcCkgKiAwLjQ2O1xuICAgIHRoaXMucm91bmRpbmdDb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIodGhpcy5XIC8gMiwgY2VudGVyWSkuc2V0RGVwdGgoMjQpO1xuXG4gICAgY29uc3QgY2FyZFcgPSBNYXRoLm1pbig1NjAsIHRoaXMuVyAtIDM2KTtcbiAgICBjb25zdCBzcHJpdGVTaXplID0gY29tcGFjdCA/IDU4IDogNzg7XG4gICAgY29uc3Qgc3ByaW5nSW1nID0gdGhpcy5hZGQuaW1hZ2UoLWNhcmRXICogMC4zNCwgY29tcGFjdCA/IC0yMCA6IC0yOCwgJ3N0ZWVsX2dlYXInKTtcbiAgICBzcHJpbmdJbWcuc2V0RGlzcGxheVNpemUoc3ByaXRlU2l6ZSwgc3ByaXRlU2l6ZSk7XG4gICAgdGhpcy5yb3VuZGluZ1NwcmluZ0ltZyA9IHNwcmluZ0ltZztcblxuICAgIGNvbnN0IHJlYWRvdXRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGNvbXBhY3QgPyAxOCA6IDIyLCBjb21wYWN0ID8gLTMyIDogLTQ0LCAnJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogY29tcGFjdCA/ICcyNnB4JyA6ICczNnB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2Y3ZTZiZicsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG4gICAgdGhpcy5yb3VuZGluZ1JlYWRvdXRUZXh0ID0gcmVhZG91dFRleHQ7XG5cbiAgICBjb25zdCBkZWNpZGluZ0JhZGdlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KGNvbXBhY3QgPyAxOCA6IDIyLCBjb21wYWN0ID8gLTggOiAtMTAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiBjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyMyZWU1OWQnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMucm91bmRpbmdEZWNpZGluZ0JhZGdlID0gZGVjaWRpbmdCYWRnZTtcblxuICAgIHRoaXMucm91bmRpbmdDb250YWluZXIuYWRkKFtzcHJpbmdJbWcsIHJlYWRvdXRUZXh0LCBkZWNpZGluZ0JhZGdlXSk7XG4gICAgdGhpcy51cGRhdGVSb3VuZGluZ1JlYWRvdXQoKTtcbiAgICB0aGlzLnJlYnVpbGRSb3VuZGluZ0J1dHRvbnMoKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlUm91bmRpbmdSZWFkb3V0KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5wdXp6bGUgfHwgdGhpcy5wdXp6bGUubW9kZSAhPT0gJ3JvdW5kaW5nJyB8fCAhdGhpcy5yb3VuZGluZ1JlYWRvdXRUZXh0KSByZXR1cm47XG4gICAgY29uc3QgZm9ybWF0dGVkID0gZm9ybWF0VGhvdXNhbmR0aHModGhpcy5wdXp6bGUuY3VycmVudFRob3VzYW5kdGhzLCB0aGlzLnB1enpsZS5kaXNwbGF5RGVjaW1hbHMpO1xuICAgIHRoaXMucm91bmRpbmdSZWFkb3V0VGV4dC5zZXRUZXh0KGAke2Zvcm1hdHRlZH0gbW1gKTtcblxuICAgIGlmICh0aGlzLnJvdW5kaW5nRGVjaWRpbmdCYWRnZSkge1xuICAgICAgY29uc3QgcGxhY2VOYW1lID0gdGhpcy5wdXp6bGUudGFyZ2V0UGxhY2UgPT09ICd0ZW50aCcgPyAnSFVORFJFRFRIUycgOiAnVEhPVVNBTkRUSFMnO1xuICAgICAgY29uc3QgZGVjaWRpbmdEaWdpdCA9XG4gICAgICAgIHRoaXMucHV6emxlLnRhcmdldFBsYWNlID09PSAndGVudGgnXG4gICAgICAgICAgPyBNYXRoLmZsb29yKCh0aGlzLnB1enpsZS5jdXJyZW50VGhvdXNhbmR0aHMgJSAxMDApIC8gMTApXG4gICAgICAgICAgOiB0aGlzLnB1enpsZS5jdXJyZW50VGhvdXNhbmR0aHMgJSAxMDtcblxuICAgICAgaWYgKHRoaXMuc2F2ZURhdGE/LnVwZ3JhZGVzLnByZWNpc2lvbkxvdXBlKSB7XG4gICAgICAgIGNvbnN0IGRpciA9IGRlY2lkaW5nRGlnaXQgPj0gNSA/ICdcdTIyNjUgNSBcdTIxOTIgUk9VTkQgVVAnIDogJzwgNSBcdTIxOTIgUk9VTkQgRE9XTic7XG4gICAgICAgIHRoaXMucm91bmRpbmdEZWNpZGluZ0JhZGdlXG4gICAgICAgICAgLnNldFRleHQoYExPVVBFOiAke3BsYWNlTmFtZX0gRElHSVQgSVMgJHtkZWNpZGluZ0RpZ2l0fSAoJHtkaXJ9KWApXG4gICAgICAgICAgLnNldENvbG9yKCcjMmVlNTlkJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLnJvdW5kaW5nRGVjaWRpbmdCYWRnZVxuICAgICAgICAgIC5zZXRUZXh0KGBUQVJHRVQ6IE5FQVJFU1QgJHt0aGlzLnB1enpsZS50YXJnZXRQbGFjZS50b1VwcGVyQ2FzZSgpfWApXG4gICAgICAgICAgLnNldENvbG9yKCcjZDRhODUzJyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWJ1aWxkUm91bmRpbmdCdXR0b25zKCk6IHZvaWQge1xuICAgIHRoaXMuYmVuY2htYXJrQnV0dG9ucyA9IFtdO1xuICAgIGlmICghdGhpcy5wdXp6bGUgfHwgdGhpcy5wdXp6bGUubW9kZSAhPT0gJ3JvdW5kaW5nJykgcmV0dXJuO1xuXG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMuSCA8IDUwMDtcbiAgICBjb25zdCBhdmFpbFRvcCA9IHRoaXMuc2NhbGVCb3gueSArIHRoaXMuc2NhbGVCb3guaCArIChjb21wYWN0ID8gMjIgOiAzMCk7XG4gICAgY29uc3QgY2VudGVyWSA9IGF2YWlsVG9wICsgKHRoaXMuSCAtIGF2YWlsVG9wKSAqIDAuNDY7XG4gICAgY29uc3QgYnRuWSA9IGNlbnRlclkgKyAoY29tcGFjdCA/IDEyIDogMjApO1xuICAgIGNvbnN0IGJ0blcgPSBjb21wYWN0ID8gMTQ4IDogMTg0O1xuICAgIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gMzggOiA0NjtcbiAgICBjb25zdCBnYXAgPSBjb21wYWN0ID8gMTYgOiAyNjtcbiAgICBjb25zdCBkZWNpbWFscyA9IHRoaXMucHV6emxlLnRhcmdldFBsYWNlID09PSAndGVudGgnID8gMSA6IDI7XG5cbiAgICBjb25zdCBsb3dlckxibCA9IGZvcm1hdFRob3VzYW5kdGhzKHRoaXMucHV6emxlLmxvd2VyQmVuY2htYXJrVGhvdXNhbmR0aHMsIGRlY2ltYWxzKTtcbiAgICBjb25zdCB1cHBlckxibCA9IGZvcm1hdFRob3VzYW5kdGhzKHRoaXMucHV6emxlLnVwcGVyQmVuY2htYXJrVGhvdXNhbmR0aHMsIGRlY2ltYWxzKTtcblxuICAgIHRoaXMuYmVuY2htYXJrQnV0dG9ucy5wdXNoKFxuICAgICAge1xuICAgICAgICB0aG91c2FuZHRoczogdGhpcy5wdXp6bGUubG93ZXJCZW5jaG1hcmtUaG91c2FuZHRocyxcbiAgICAgICAgeDogdGhpcy5XIC8gMiAtIGJ0blcgLSBnYXAgLyAyLFxuICAgICAgICB5OiBidG5ZLFxuICAgICAgICB3OiBidG5XLFxuICAgICAgICBoOiBidG5ILFxuICAgICAgICBsYWJlbDogYFNOQVAgJHtsb3dlckxibH1gLFxuICAgICAgfSxcbiAgICAgIHtcbiAgICAgICAgdGhvdXNhbmR0aHM6IHRoaXMucHV6emxlLnVwcGVyQmVuY2htYXJrVGhvdXNhbmR0aHMsXG4gICAgICAgIHg6IHRoaXMuVyAvIDIgKyBnYXAgLyAyLFxuICAgICAgICB5OiBidG5ZLFxuICAgICAgICB3OiBidG5XLFxuICAgICAgICBoOiBidG5ILFxuICAgICAgICBsYWJlbDogYFNOQVAgJHt1cHBlckxibH1gLFxuICAgICAgfSxcbiAgICApO1xuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVSb3VuZGluZ0d1ZXNzKGNob3NlblRob3VzYW5kdGhzOiBudW1iZXIsIGZ4WDogbnVtYmVyLCBmeFk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICghdGhpcy5wdXp6bGUgfHwgdGhpcy5wdXp6bGUubW9kZSAhPT0gJ3JvdW5kaW5nJyB8fCB0aGlzLnN0YWdlVHJhbnNpdGlvbmluZykgcmV0dXJuO1xuXG4gICAgY29uc3QgZXhwZWN0ZWQgPSByb3VuZFRob3VzYW5kdGhzVG9UYXJnZXQoXG4gICAgICB0aGlzLnB1enpsZS5jdXJyZW50VGhvdXNhbmR0aHMsXG4gICAgICB0aGlzLnB1enpsZS50YXJnZXRQbGFjZSxcbiAgICApO1xuXG4gICAgaWYgKGNob3NlblRob3VzYW5kdGhzID09PSBleHBlY3RlZCkge1xuICAgICAgdGhpcy5zcGF3blB1bHNlKGZ4WCwgZnhZLCA2NCwgMHgyZWU1OWQpO1xuICAgICAgdGhpcy5zcGF3blNwYXJrcyhmeFgsIGZ4WSwgMTgsIDB4MmVlNTlkKTtcbiAgICAgIHRoaXMuaGFuZGxlU3RhZ2VTdWNjZXNzKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuc3RhZ2VNaXN0YWtlcysrO1xuICAgICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgICAgdGhpcy5hdWRpby5wbGF5RXJyb3JSZWNvaWwoKTtcbiAgICAgIHRoaXMuc3Bhd25TcGFya3MoZnhYLCBmeFksIDEyLCAweGZmNWEzNik7XG4gICAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgxMTAsIDAuMDA0KTtcbiAgICAgIGNvbnN0IGV4cGxhbmF0aW9uID0gZ2V0Um91bmRpbmdFeHBsYW5hdGlvbihcbiAgICAgICAgdGhpcy5wdXp6bGUuY3VycmVudFRob3VzYW5kdGhzLFxuICAgICAgICB0aGlzLnB1enpsZS50YXJnZXRQbGFjZSxcbiAgICAgICk7XG4gICAgICB0aGlzLnNob3dGZWVkYmFjayhleHBsYW5hdGlvbiwgJyNmZjhhNjUnLCAzLjgpO1xuICAgIH1cbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gU1RBR0UgQ09NUExFVElPTiAmIFBSRUNJU0lPTiBCT05VU0VTXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cblxuICBwcml2YXRlIGhhbmRsZVN0YWdlU3VjY2VzcygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGFnZVRyYW5zaXRpb25pbmcpIHJldHVybjtcbiAgICB0aGlzLnN0YWdlVHJhbnNpdGlvbmluZyA9IHRydWU7XG5cbiAgICAvLyBMb2NrIGFsbCBzcHJpbmdzIHZpc3VhbGx5XG4gICAgaWYgKHRoaXMucHV6emxlPy5tb2RlID09PSAnYXNjZW5kaW5nJykge1xuICAgICAgdGhpcy5wdXp6bGUuc3ByaW5ncy5mb3JFYWNoKChzcCkgPT4gKHNwLmxvY2tlZCA9IHRydWUpKTtcbiAgICAgIHRoaXMucmFja1Nsb3RzLmZvckVhY2goKHNsb3QpID0+IHtcbiAgICAgICAgdGhpcy5zcGF3blB1bHNlKHNsb3QueCwgc2xvdC55LCBzbG90LnIgKiAxLjksIDB4MmVlNTlkKTtcbiAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhzbG90LngsIHNsb3QueSwgMTIsIDB4MmVlNTlkKTtcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIHRoaXMuc3RhZ2VzQ2xlYXJlZCsrO1xuICAgIGNvbnN0IHBlcmZlY3QgPSB0aGlzLnN0YWdlTWlzdGFrZXMgPT09IDA7XG4gICAgdGhpcy5zdHJlYWsgPSBwZXJmZWN0ID8gdGhpcy5zdHJlYWsgKyAxIDogMTtcbiAgICB0aGlzLm1heFN0cmVhayA9IE1hdGgubWF4KHRoaXMubWF4U3RyZWFrLCB0aGlzLnN0cmVhayk7XG5cbiAgICBjb25zdCBiYXNlUHRzID0gMTUwICsgdGhpcy5zdGFnZSAqIDQ1O1xuICAgIGNvbnN0IHN0cmVha0JvbnVzID0gdGhpcy5zdHJlYWsgKiAzMDtcbiAgICBjb25zdCBlYXJuZWRQdHMgPSBiYXNlUHRzICsgKHBlcmZlY3QgPyBzdHJlYWtCb251cyA6IDApO1xuICAgIHRoaXMuc2NvcmUgKz0gZWFybmVkUHRzO1xuXG4gICAgY29uc3QgbWFpbnNwcmluZ0V4dHJhID0gdGhpcy5zYXZlRGF0YT8udXBncmFkZXMuY2hyb25vbWV0ZXJNYWluc3ByaW5nID8gMyA6IDA7XG4gICAgY29uc3QgdGltZUJvbnVzID0gKHBlcmZlY3QgPyA4IDogNCkgKyAodGhpcy5zdGFnZSA+PSAzID8gMiA6IDApICsgbWFpbnNwcmluZ0V4dHJhO1xuICAgIHRoaXMudGltZUxlZnQgPSBNYXRoLm1pbigxODAsIHRoaXMudGltZUxlZnQgKyB0aW1lQm9udXMpO1xuXG4gICAgY29uc3QgZWFybmVkVG9rZW5zID0gcGVyZmVjdCA/IDUgKyBNYXRoLmZsb29yKHRoaXMuc3RhZ2UgLyAyKSA6IDM7XG4gICAgdGhpcy5ydW5Ub2tlbnMgKz0gZWFybmVkVG9rZW5zO1xuXG4gICAgaWYgKHRoaXMuc2F2ZURhdGEpIHtcbiAgICAgIHRoaXMuc2F2ZURhdGEudG9rZW5zICs9IGVhcm5lZFRva2VucztcbiAgICAgIHRoaXMuc2F2ZURhdGEudG90YWxDYWxpYnJhdGlvbnMgKz0gMTtcbiAgICAgIHRoaXMuc2F2ZURhdGEuaGlnaFNjb3JlID0gTWF0aC5tYXgodGhpcy5zYXZlRGF0YS5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpO1xuICAgICAgdGhpcy5zYXZlRGF0YS5iZXN0U3RhZ2UgPSBNYXRoLm1heCh0aGlzLnNhdmVEYXRhLmJlc3RTdGFnZSwgdGhpcy5zdGFnZSArIDEpO1xuICAgICAgdGhpcy5vdmVybGF5cy5zeW5jU3RhdHModGhpcy5zYXZlRGF0YSk7XG4gICAgICB2b2lkIHBlcnNpc3RWYXVsdFNhdmUodGhpcy5zYXZlRGF0YSk7XG4gICAgfVxuXG4gICAgdGhpcy5hdWRpby5wbGF5TG9ja0NoaW1lKCk7XG4gICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDE4MCwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuYXVkaW8ucGxheUJvbnVzQ2hpbWUoKTtcbiAgICB9KTtcblxuICAgIGNvbnN0IGJvbnVzTXNnID0gcGVyZmVjdFxuICAgICAgPyBgUFJFQ0lTSU9OIExPQ0shICske2Vhcm5lZFB0c30gUFRTICBcdTIwMjIgICske3RpbWVCb251c31zIEJPTlVTICBcdTIwMjIgICske2Vhcm5lZFRva2Vuc30gUlVCSUVTYFxuICAgICAgOiBgQ0FMSUJSQVRFRCEgKyR7ZWFybmVkUHRzfSBQVFMgIFx1MjAyMiAgKyR7dGltZUJvbnVzfXMgIFx1MjAyMiAgKyR7ZWFybmVkVG9rZW5zfSBSVUJJRVNgO1xuICAgIHRoaXMuc2hvd0ZlZWRiYWNrKGJvbnVzTXNnLCAnIzJlZTU5ZCcsIDIuMCk7XG4gICAgdGhpcy5zcGF3bkZsb2F0aW5nVGV4dCh0aGlzLlcgLyAyLCB0aGlzLnNjYWxlQm94LnkgKyAzMCwgYCske3RpbWVCb251c31zIFBSRUNJU0lPTiBCT05VU2AsICcjMmVlNTlkJyk7XG5cbiAgICB0aGlzLnRpbWUuZGVsYXllZENhbGwoMTI1MCwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgICAgdGhpcy5sb2FkU3RhZ2UodGhpcy5zdGFnZSArIDEpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93RmVlZGJhY2sobXNnOiBzdHJpbmcsIGNvbG9yOiBzdHJpbmcsIGR1cmF0aW9uOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmZlZWRiYWNrVGV4dCA9IG1zZztcbiAgICB0aGlzLmZlZWRiYWNrQ29sb3IgPSBjb2xvcjtcbiAgICB0aGlzLmZlZWRiYWNrVGltZXIgPSBkdXJhdGlvbjtcbiAgICB0aGlzLmh1ZFRleHRzLmZlZWRiYWNrLnNldFRleHQobXNnKS5zZXRDb2xvcihjb2xvcikuc2V0VmlzaWJsZSh0cnVlKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25GbG9hdGluZ1RleHQoeDogbnVtYmVyLCB5OiBudW1iZXIsIHRleHQ6IHN0cmluZywgY29sb3I6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IG9iaiA9IHRoaXMuYWRkXG4gICAgICAudGV4dCh4LCB5LCB0ZXh0LCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcixcbiAgICAgICAgc3Ryb2tlOiAnIzBiMGYxNCcsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDUwKTtcbiAgICB0aGlzLmZsb2F0aW5nVGV4dHMucHVzaCh7IG9iaiwgdnk6IC0zNCwgbGlmZTogMS4zNSwgbWF4TGlmZTogMS4zNSB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25TcGFya3MoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvdW50OiBudW1iZXIsIGNvbG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IGFuZyA9IE1hdGgucmFuZG9tKCkgKiBNYXRoLlBJICogMjtcbiAgICAgIGNvbnN0IHNwZCA9IDY1ICsgTWF0aC5yYW5kb20oKSAqIDE0NTtcbiAgICAgIHRoaXMuc3BhcmtzLnB1c2goe1xuICAgICAgICB4LFxuICAgICAgICB5LFxuICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgdnk6IE1hdGguc2luKGFuZykgKiBzcGQgLSAyMCxcbiAgICAgICAgbGlmZTogMC4zNSArIE1hdGgucmFuZG9tKCkgKiAwLjI1LFxuICAgICAgICBtYXhMaWZlOiAwLjYsXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzaXplOiAyICsgTWF0aC5yYW5kb20oKSAqIDIuNSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25QdWxzZSh4OiBudW1iZXIsIHk6IG51bWJlciwgbWF4UmFkaXVzOiBudW1iZXIsIGNvbG9yOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnB1bHNlcy5wdXNoKHtcbiAgICAgIHgsXG4gICAgICB5LFxuICAgICAgcmFkaXVzOiAxMCxcbiAgICAgIG1heFJhZGl1cyxcbiAgICAgIGxpZmU6IDAuNDUsXG4gICAgICBtYXhMaWZlOiAwLjQ1LFxuICAgICAgY29sb3IsXG4gICAgfSk7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIFRIRVJNQUwgRFJJRlQgTUVDSEFOSUNcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4gIHByaXZhdGUgdHJpZ2dlckNvb2xWZW50KCk6IHZvaWQge1xuICAgIGlmICghdGhpcy50aGVybWFsQWN0aXZlIHx8ICF0aGlzLnB1enpsZSkgcmV0dXJuO1xuICAgIHRoaXMudGhlcm1hbEFjdGl2ZSA9IGZhbHNlO1xuICAgIHRoaXMudGhlcm1hbFRlbXAgPSAyMC4wO1xuICAgIHRoaXMudGhlcm1hbENvb2xkb3duID0gdGhpcy5zYXZlRGF0YT8udXBncmFkZXMudGhlcm1hbFN0YWJpbGl6ZXIgPyAxNS4wIDogOS41O1xuICAgIHRoaXMuYXVkaW8ucGxheUNvb2xWZW50KCk7XG5cbiAgICBpZiAodGhpcy5wdXp6bGUubW9kZSA9PT0gJ2FzY2VuZGluZycpIHtcbiAgICAgIHRoaXMucHV6emxlLnNwcmluZ3MuZm9yRWFjaCgoc3ApID0+IHtcbiAgICAgICAgc3AuZHJpZnRpbmcgPSBmYWxzZTtcbiAgICAgICAgc3AuZHJpZnRQcm9ncmVzcyA9IDA7XG4gICAgICB9KTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wdXp6bGUuZHJpZnRpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMucHV6emxlLmRyaWZ0UHJvZ3Jlc3MgPSAwO1xuICAgIH1cblxuICAgIHRoaXMuc2hvd0ZlZWRiYWNrKCdUSEVSTUFMIFZFTlQgRU5HQUdFRCBcdTIwMTQgU3ByaW5ncyBzdGFiaWxpemVkIGF0IDIwLjBcdTAwQjBDJywgJyM1ZWVhZDQnLCAyLjApO1xuICAgIHRoaXMuc3Bhd25QdWxzZSh0aGlzLlcgLyAyLCAyOCwgNDIsIDB4NWVlYWQ0KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlVGhlcm1hbERyaWZ0KGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zdGFnZSA8IDIgfHwgIXRoaXMucHV6emxlIHx8IHRoaXMuc3RhZ2VUcmFuc2l0aW9uaW5nKSByZXR1cm47XG5cbiAgICBjb25zdCBzdGFiaWxpemVyTXVsdCA9IHRoaXMuc2F2ZURhdGE/LnVwZ3JhZGVzLnRoZXJtYWxTdGFiaWxpemVyID8gMC40IDogMS4wO1xuXG4gICAgaWYgKCF0aGlzLnRoZXJtYWxBY3RpdmUpIHtcbiAgICAgIHRoaXMudGhlcm1hbENvb2xkb3duIC09IGR0ICogc3RhYmlsaXplck11bHQ7XG4gICAgICB0aGlzLnRoZXJtYWxUZW1wICs9ICgyMC4wIC0gdGhpcy50aGVybWFsVGVtcCkgKiBNYXRoLm1pbigxLCBkdCAqIDMpO1xuICAgICAgaWYgKHRoaXMudGhlcm1hbENvb2xkb3duIDw9IDApIHtcbiAgICAgICAgdGhpcy50aGVybWFsQWN0aXZlID0gdHJ1ZTtcbiAgICAgICAgdGhpcy5hdWRpby5wbGF5VGhlcm1hbFdhcm4oKTtcbiAgICAgICAgLy8gUGljayBvbmUgdW5wbGFjZWQgLyBhY3RpdmUgc3ByaW5nIHRvIGRyaWZ0XG4gICAgICAgIGlmICh0aGlzLnB1enpsZS5tb2RlID09PSAnYXNjZW5kaW5nJykge1xuICAgICAgICAgIGNvbnN0IGNhbmRpZGF0ZXMgPSB0aGlzLnB1enpsZS5zcHJpbmdzLmZpbHRlcigocykgPT4gIXMubG9ja2VkKTtcbiAgICAgICAgICBpZiAoY2FuZGlkYXRlcy5sZW5ndGggPiAwKSB7XG4gICAgICAgICAgICBjb25zdCBwaWNrID0gY2FuZGlkYXRlc1tNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiBjYW5kaWRhdGVzLmxlbmd0aCldO1xuICAgICAgICAgICAgcGljay5kcmlmdGluZyA9IHRydWU7XG4gICAgICAgICAgICBwaWNrLmRyaWZ0UHJvZ3Jlc3MgPSAwO1xuICAgICAgICAgIH1cbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLnB1enpsZS5kcmlmdGluZyA9IHRydWU7XG4gICAgICAgICAgdGhpcy5wdXp6bGUuZHJpZnRQcm9ncmVzcyA9IDA7XG4gICAgICAgIH1cbiAgICAgICAgdGhpcy5zaG93RmVlZGJhY2soXG4gICAgICAgICAgJ1RIRVJNQUwgRFJJRlQhIEhlYXQgaXMgd2FybWluZyBhIHNwcmluZyBcdTIwMTQgdGFwIENPT0wgb3IgbG9jayBpdCBxdWlja2x5IScsXG4gICAgICAgICAgJyNmNTllMGInLFxuICAgICAgICAgIDIuOCxcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBBY3RpdmUgdGhlcm1hbCBkcmlmdCB3YXJtcyB0aGUgY2hhbWJlciBhbmQgc2xvd2x5IHNoaWZ0cyBhIHRob3VzYW5kdGggZXZlcnkgZmV3IHNlY29uZHNcbiAgICB0aGlzLnRoZXJtYWxUZW1wID0gTWF0aC5taW4oMzQuNSwgdGhpcy50aGVybWFsVGVtcCArIGR0ICogMi4xICogc3RhYmlsaXplck11bHQpO1xuXG4gICAgaWYgKHRoaXMucHV6emxlLm1vZGUgPT09ICdhc2NlbmRpbmcnKSB7XG4gICAgICBjb25zdCBkcmlmdGluZyA9IHRoaXMucHV6emxlLnNwcmluZ3MuZmluZCgocykgPT4gcy5kcmlmdGluZyAmJiAhcy5sb2NrZWQpO1xuICAgICAgaWYgKGRyaWZ0aW5nKSB7XG4gICAgICAgIGRyaWZ0aW5nLmRyaWZ0UHJvZ3Jlc3MgKz0gZHQgKiBzdGFiaWxpemVyTXVsdDtcbiAgICAgICAgaWYgKGRyaWZ0aW5nLmRyaWZ0UHJvZ3Jlc3MgPj0gMy4yKSB7XG4gICAgICAgICAgZHJpZnRpbmcuZHJpZnRQcm9ncmVzcyA9IDA7XG4gICAgICAgICAgY29uc3QgbmV4dFZhbCA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgICAgICAgZHJpZnRpbmcuY3VycmVudFRob3VzYW5kdGhzICsgZHJpZnRpbmcuZHJpZnREaXJlY3Rpb24sXG4gICAgICAgICAgICAxMDAsXG4gICAgICAgICAgICA5OTAwLFxuICAgICAgICAgICk7XG4gICAgICAgICAgLy8gQXZvaWQgY29sbGlkaW5nIHdpdGggYW5vdGhlciBzcHJpbmcncyBleGFjdCB2YWx1ZVxuICAgICAgICAgIGNvbnN0IGNvbGxpc2lvbiA9IHRoaXMucHV6emxlLnNwcmluZ3Muc29tZShcbiAgICAgICAgICAgIChzKSA9PiBzLmlkICE9PSBkcmlmdGluZy5pZCAmJiBzLmN1cnJlbnRUaG91c2FuZHRocyA9PT0gbmV4dFZhbCxcbiAgICAgICAgICApO1xuICAgICAgICAgIGlmICghY29sbGlzaW9uKSB7XG4gICAgICAgICAgICBkcmlmdGluZy5jdXJyZW50VGhvdXNhbmR0aHMgPSBuZXh0VmFsO1xuICAgICAgICAgICAgZHJpZnRpbmcuZGlzcGxheURlY2ltYWxzID0gMztcbiAgICAgICAgICAgIGNvbnN0IHN2ID0gdGhpcy5zcHJpbmdWaXN1YWxzLmZpbmQoKHYpID0+IHYuZGF0YS5pZCA9PT0gZHJpZnRpbmcuaWQpO1xuICAgICAgICAgICAgaWYgKHN2KSB7XG4gICAgICAgICAgICAgIHN2LmxhYmVsLnNldFRleHQoZm9ybWF0VGhvdXNhbmR0aHMoZHJpZnRpbmcuY3VycmVudFRob3VzYW5kdGhzLCAzKSk7XG4gICAgICAgICAgICAgIHRoaXMuc3Bhd25TcGFya3Moc3YuY29udGFpbmVyLngsIHN2LmNvbnRhaW5lci55LCA2LCAweGY1OWUwYik7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgICB0aGlzLmV2YWx1YXRlQXNjZW5kaW5nUmFjaygpO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSBpZiAodGhpcy5wdXp6bGUuZHJpZnRpbmcpIHtcbiAgICAgIHRoaXMucHV6emxlLmRyaWZ0UHJvZ3Jlc3MgKz0gZHQgKiBzdGFiaWxpemVyTXVsdDtcbiAgICAgIGlmICh0aGlzLnB1enpsZS5kcmlmdFByb2dyZXNzID49IDMuNCkge1xuICAgICAgICB0aGlzLnB1enpsZS5kcmlmdFByb2dyZXNzID0gMDtcbiAgICAgICAgLy8gU2hpZnQgYnkgXHUwMEIxMSB0aG91c2FuZHRoIHdoaWxlIGtlZXBpbmcgdGhlIGJvdW5kcyAmIGV4cGVjdGVkIGJlbmNobWFyayBjbGVhbmx5IHN5bmNlZCFcbiAgICAgICAgY29uc3QgbmV4dFZhbCA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgICAgIHRoaXMucHV6emxlLmN1cnJlbnRUaG91c2FuZHRocyArIHRoaXMucHV6emxlLmRyaWZ0RGlyZWN0aW9uLFxuICAgICAgICAgIDEwMSxcbiAgICAgICAgICA5ODk5LFxuICAgICAgICApO1xuICAgICAgICB0aGlzLnB1enpsZS5jdXJyZW50VGhvdXNhbmR0aHMgPSBuZXh0VmFsO1xuICAgICAgICB0aGlzLnB1enpsZS5kaXNwbGF5RGVjaW1hbHMgPSAzO1xuICAgICAgICBjb25zdCB7IGxvd2VyLCB1cHBlciB9ID0gZ2V0Um91bmRpbmdCb3VuZHMobmV4dFZhbCwgdGhpcy5wdXp6bGUudGFyZ2V0UGxhY2UpO1xuICAgICAgICB0aGlzLnB1enpsZS5sb3dlckJlbmNobWFya1Rob3VzYW5kdGhzID0gbG93ZXI7XG4gICAgICAgIHRoaXMucHV6emxlLnVwcGVyQmVuY2htYXJrVGhvdXNhbmR0aHMgPSB1cHBlcjtcbiAgICAgICAgdGhpcy5wdXp6bGUuZXhwZWN0ZWRCZW5jaG1hcmtUaG91c2FuZHRocyA9IHJvdW5kVGhvdXNhbmR0aHNUb1RhcmdldChcbiAgICAgICAgICBuZXh0VmFsLFxuICAgICAgICAgIHRoaXMucHV6emxlLnRhcmdldFBsYWNlLFxuICAgICAgICApO1xuICAgICAgICB0aGlzLnVwZGF0ZVJvdW5kaW5nUmVhZG91dCgpO1xuICAgICAgICB0aGlzLnJlYnVpbGRSb3VuZGluZ0J1dHRvbnMoKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIE1BSU4gU0lNVUxBVElPTiBMT09QIChzdXBwb3J0cyBkZXRlcm1pbmlzdGljIHNpbShzZWNvbmRzKSlcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZHQgPSBNYXRoLm1pbigwLjA1LCBkZWx0YSAvIDEwMDApO1xuICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICB9XG5cbiAgcHVibGljIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmFtYmllbnRBbmdsZSArPSBkdCAqIDAuMjI7XG4gICAgdGhpcy5iZ0dlYXJzLmZvckVhY2goKGcsIGlkeCkgPT4ge1xuICAgICAgZy5yb3RhdGlvbiA9IHRoaXMuYW1iaWVudEFuZ2xlICogKGlkeCAlIDIgPT09IDAgPyAxIDogLTAuNzUpO1xuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5wYXVzZWQpIHtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICAvLyBTbW9vdGggdGVsZXNjb3Bpbmcgc2NhbGUgaW50ZXJwb2xhdGlvblxuICAgIHRoaXMuc2NhbGVNb2RlbC51cGRhdGUoZHQpO1xuXG4gICAgLy8gQ2hyb25vbWV0ZXIgY291bnRkb3duXG4gICAgaWYgKCF0aGlzLnN0YWdlVHJhbnNpdGlvbmluZykge1xuICAgICAgdGhpcy50aW1lTGVmdCA9IE1hdGgubWF4KDAsIHRoaXMudGltZUxlZnQgLSBkdCk7XG4gICAgICBpZiAodGhpcy50aW1lTGVmdCA8PSAwKSB7XG4gICAgICAgIHRoaXMuZW5kUnVuKCk7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBTb2Z0IGVzY2FwZW1lbnQgdGlja2luZyBldmVyeSAxLjBzXG4gICAgdGhpcy50aWNrQWNjdW0gKz0gZHQ7XG4gICAgaWYgKHRoaXMudGlja0FjY3VtID49IDEuMCkge1xuICAgICAgdGhpcy50aWNrQWNjdW0gLT0gMS4wO1xuICAgICAgdGhpcy5hdWRpby5wbGF5VGljaygpO1xuICAgIH1cblxuICAgIC8vIFRoZXJtYWwgZHJpZnQgdXBkYXRlXG4gICAgdGhpcy51cGRhdGVUaGVybWFsRHJpZnQoZHQpO1xuXG4gICAgLy8gRmVlZGJhY2sgYmFubmVyIGZhZGVcbiAgICBpZiAodGhpcy5mZWVkYmFja1RpbWVyID4gMCkge1xuICAgICAgdGhpcy5mZWVkYmFja1RpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuZmVlZGJhY2tUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuaHVkVGV4dHMuZmVlZGJhY2suc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gQW5pbWF0ZSBzcHJpbmdzIChtZXNoZWQgc3BpbiB3aGVuIGxvY2tlZCwgaml0dGVyIHdoZW4gZ3JpbmRpbmcsIGdlbnRsZSBoZWF0IHNoaW1tZXIgd2hlbiBkcmlmdGluZylcbiAgICBsZXQgaGFzR3JpbmRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLnNwcmluZ1Zpc3VhbHMuZm9yRWFjaCgoc3YsIGlkeCkgPT4ge1xuICAgICAgaWYgKHN2LmRhdGEubG9ja2VkKSB7XG4gICAgICAgIHN2LnNwcml0ZS5yb3RhdGlvbiArPSBkdCAqIChpZHggJSAyID09PSAwID8gMS44IDogLTEuOCk7XG4gICAgICB9IGVsc2UgaWYgKHN2LmdyaW5kaW5nKSB7XG4gICAgICAgIGhhc0dyaW5kaW5nID0gdHJ1ZTtcbiAgICAgICAgc3Yuc3ByaXRlLnJvdGF0aW9uID0gTWF0aC5zaW4odGhpcy5hbWJpZW50QW5nbGUgKiA1NSArIGlkeCkgKiAwLjE0O1xuICAgICAgfSBlbHNlIGlmIChzdi5kYXRhLmRyaWZ0aW5nKSB7XG4gICAgICAgIHN2LnNwcml0ZS5yb3RhdGlvbiArPSBkdCAqIDAuNjU7XG4gICAgICB9IGVsc2UgaWYgKHN2LmRhdGEuc2xvdEluZGV4ICE9PSBudWxsKSB7XG4gICAgICAgIHN2LnNwcml0ZS5yb3RhdGlvbiArPSBkdCAqIDAuMjU7XG4gICAgICB9XG4gICAgICB0aGlzLmRyYXdTcHJpbmdQbGF0ZShzdiwgdGhpcy5zZWxlY3RlZFNwcmluZ0lkID09PSBzdi5kYXRhLmlkKTtcbiAgICB9KTtcblxuICAgIGlmIChoYXNHcmluZGluZykge1xuICAgICAgdGhpcy5ncmluZEFjY3VtICs9IGR0O1xuICAgICAgaWYgKHRoaXMuZ3JpbmRBY2N1bSA+PSAwLjg1KSB7XG4gICAgICAgIHRoaXMuZ3JpbmRBY2N1bSA9IDA7XG4gICAgICAgIGNvbnN0IGZpcnN0R3JpbmQgPSB0aGlzLnNwcmluZ1Zpc3VhbHMuZmluZCgocykgPT4gcy5ncmluZGluZyk7XG4gICAgICAgIGlmIChmaXJzdEdyaW5kKSB7XG4gICAgICAgICAgdGhpcy5zcGF3blNwYXJrcyhmaXJzdEdyaW5kLmNvbnRhaW5lci54ICsgMjYsIGZpcnN0R3JpbmQuY29udGFpbmVyLnksIDQsIDB4ZmY3YjM2KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmdyaW5kQWNjdW0gPSAwO1xuICAgIH1cblxuICAgIGlmICh0aGlzLnJvdW5kaW5nU3ByaW5nSW1nKSB7XG4gICAgICBjb25zdCBzcGVlZCA9IHRoaXMucHV6emxlPy5tb2RlID09PSAncm91bmRpbmcnICYmIHRoaXMucHV6emxlLmRyaWZ0aW5nID8gMS40IDogMC4zNTtcbiAgICAgIHRoaXMucm91bmRpbmdTcHJpbmdJbWcucm90YXRpb24gKz0gZHQgKiBzcGVlZDtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgcGFydGljbGVzICYgcHVsc2VzXG4gICAgZm9yIChsZXQgaSA9IHRoaXMuc3BhcmtzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5zcGFya3NbaV07XG4gICAgICBwLnggKz0gcC52eCAqIGR0O1xuICAgICAgcC55ICs9IHAudnkgKiBkdDtcbiAgICAgIHAudnkgKz0gMjQwICogZHQ7XG4gICAgICBwLmxpZmUgLT0gZHQ7XG4gICAgICBpZiAocC5saWZlIDw9IDApIHRoaXMuc3BhcmtzLnNwbGljZShpLCAxKTtcbiAgICB9XG5cbiAgICBmb3IgKGxldCBpID0gdGhpcy5wdWxzZXMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHIgPSB0aGlzLnB1bHNlc1tpXTtcbiAgICAgIHIubGlmZSAtPSBkdDtcbiAgICAgIGNvbnN0IHBjdCA9IDEgLSBNYXRoLm1heCgwLCByLmxpZmUgLyByLm1heExpZmUpO1xuICAgICAgci5yYWRpdXMgPSAxMiArIChyLm1heFJhZGl1cyAtIDEyKSAqIHBjdDtcbiAgICAgIGlmIChyLmxpZmUgPD0gMCkgdGhpcy5wdWxzZXMuc3BsaWNlKGksIDEpO1xuICAgIH1cblxuICAgIGZvciAobGV0IGkgPSB0aGlzLmZsb2F0aW5nVGV4dHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IGZ0ID0gdGhpcy5mbG9hdGluZ1RleHRzW2ldO1xuICAgICAgZnQub2JqLnkgKz0gZnQudnkgKiBkdDtcbiAgICAgIGZ0LmxpZmUgLT0gZHQ7XG4gICAgICBmdC5vYmouc2V0QWxwaGEoTWF0aC5tYXgoMCwgZnQubGlmZSAvIGZ0Lm1heExpZmUpKTtcbiAgICAgIGlmIChmdC5saWZlIDw9IDApIHtcbiAgICAgICAgZnQub2JqLmRlc3Ryb3koKTtcbiAgICAgICAgdGhpcy5mbG9hdGluZ1RleHRzLnNwbGljZShpLCAxKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLnJlbmRlckFsbFN0YXRpY0FuZFNjYWxlKCk7XG4gIH1cblxuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG4gIC8vIExBWU9VVCAmIFJFTkRFUklOR1xuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbiAgcHJpdmF0ZSBjb21wdXRlTGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IFcgPSB0aGlzLlc7XG4gICAgY29uc3QgSCA9IHRoaXMuSDtcbiAgICBjb25zdCBjb21wYWN0ID0gSCA8IDUwMDtcbiAgICBjb25zdCBuYXJyb3cgPSBXIDwgNzYwO1xuXG4gICAgLy8gQ292ZXIgYmFja2dyb3VuZFxuICAgIGlmICh0aGlzLmJnSW1hZ2UpIHtcbiAgICAgIGNvbnN0IHN4ID0gVyAvIHRoaXMuYmdJbWFnZS53aWR0aDtcbiAgICAgIGNvbnN0IHN5ID0gSCAvIHRoaXMuYmdJbWFnZS5oZWlnaHQ7XG4gICAgICBjb25zdCBzYyA9IE1hdGgubWF4KHN4LCBzeSk7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24oVyAvIDIsIEggLyAyKS5zZXRTY2FsZShzYyk7XG4gICAgfVxuXG4gICAgLy8gQW1iaWVudCBjb3JuZXIgZ2VhcnNcbiAgICBjb25zdCBnZWFyUG9zID0gW1xuICAgICAgW1cgKiAwLjA4LCBIICogMC4yMiwgY29tcGFjdCA/IDExMCA6IDE3MF0sXG4gICAgICBbVyAqIDAuOTIsIEggKiAwLjI0LCBjb21wYWN0ID8gMTAwIDogMTU1XSxcbiAgICAgIFtXICogMC4xLCBIICogMC44NCwgY29tcGFjdCA/IDEwNSA6IDE2NV0sXG4gICAgICBbVyAqIDAuOTEsIEggKiAwLjgyLCBjb21wYWN0ID8gMTE1IDogMTgwXSxcbiAgICBdO1xuICAgIHRoaXMuYmdHZWFycy5mb3JFYWNoKChnLCBpKSA9PiB7XG4gICAgICBnLnNldFBvc2l0aW9uKGdlYXJQb3NbaV1bMF0sIGdlYXJQb3NbaV1bMV0pLnNldERpc3BsYXlTaXplKGdlYXJQb3NbaV1bMl0sIGdlYXJQb3NbaV1bMl0pO1xuICAgIH0pO1xuXG4gICAgY29uc3QgdG9wSHVkSCA9IGNvbXBhY3QgPyA0MiA6IDUyO1xuICAgIGNvbnN0IGJhbm5lckggPSBjb21wYWN0ID8gNDQgOiA1ODtcbiAgICBjb25zdCBzaWRlTWFyZ2luID0gTWF0aC5tYXgoMTYsIE1hdGgubWluKDQ4LCBXICogMC4wNCkpO1xuXG4gICAgY29uc3Qgc2NhbGVZID0gdG9wSHVkSCArIGJhbm5lckggKyAoY29tcGFjdCA/IDYgOiAxMik7XG4gICAgY29uc3Qgc2NhbGVIID0gY29tcGFjdCA/IE1hdGgubWF4KDExNCwgSCAqIDAuMzQpIDogTWF0aC5tYXgoMTUyLCBNYXRoLm1pbigxODgsIEggKiAwLjI3KSk7XG4gICAgdGhpcy5zY2FsZUJveCA9IHtcbiAgICAgIHg6IHNpZGVNYXJnaW4sXG4gICAgICB5OiBzY2FsZVksXG4gICAgICB3OiBXIC0gc2lkZU1hcmdpbiAqIDIsXG4gICAgICBoOiBzY2FsZUgsXG4gICAgICB0cmFja1k6IHNjYWxlWSArIHNjYWxlSCAqIDAuNjIsXG4gICAgICBwYWRYOiBuYXJyb3cgPyAyNiA6IDQ0LFxuICAgIH07XG5cbiAgICAvLyBQb3NpdGlvbiBIVUQgdGV4dHMgY2xlYW5seSBhY3Jvc3MgdG9wIGJhclxuICAgIGNvbnN0IGh1ZE1pZFkgPSB0b3BIdWRIIC8gMjtcbiAgICBjb25zdCBsZWZ0UGFkID0gTWF0aC5tYXgoMTgsIHNpZGVNYXJnaW4pO1xuICAgIHRoaXMuaHVkVGV4dHMuc3RhZ2Uuc2V0UG9zaXRpb24obGVmdFBhZCwgaHVkTWlkWSkuc2V0T3JpZ2luKDAsIDAuNSkuc2V0Rm9udFNpemUoY29tcGFjdCA/IDEyIDogMTQpO1xuICAgIHRoaXMuaHVkVGV4dHMuc2NvcmVcbiAgICAgIC5zZXRQb3NpdGlvbihsZWZ0UGFkICsgKG5hcnJvdyA/IDc4IDogMTA0KSwgaHVkTWlkWSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMiA6IDE0KTtcbiAgICB0aGlzLmh1ZFRleHRzLnN0cmVha1xuICAgICAgLnNldFBvc2l0aW9uKGxlZnRQYWQgKyAobmFycm93ID8gMTY0IDogMjI2KSwgaHVkTWlkWSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMSA6IDEzKVxuICAgICAgLnNldFZpc2libGUodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJyAmJiAhbmFycm93KTtcblxuICAgIGNvbnN0IHRva2VuWCA9IG5hcnJvdyA/IGxlZnRQYWQgKyAxNjggOiBsZWZ0UGFkICsgMzMwO1xuICAgIHRoaXMuaHVkUnVieUljb25cbiAgICAgIC5zZXRQb3NpdGlvbih0b2tlblgsIGh1ZE1pZFkpXG4gICAgICAuc2V0RGlzcGxheVNpemUoY29tcGFjdCA/IDE4IDogMjIsIGNvbXBhY3QgPyAxOCA6IDIyKTtcbiAgICB0aGlzLmh1ZFRleHRzLnRva2Vuc1xuICAgICAgLnNldFBvc2l0aW9uKHRva2VuWCArIDE0LCBodWRNaWRZKVxuICAgICAgLnNldE9yaWdpbigwLCAwLjUpXG4gICAgICAuc2V0Rm9udFNpemUoY29tcGFjdCA/IDEyIDogMTQpO1xuXG4gICAgLy8gQ2VudGVyIHRpbWVyICsgdGhlcm1hbCBnYXVnZVxuICAgIHRoaXMuaHVkVGV4dHMudGltZXIuc2V0UG9zaXRpb24oVyAqIDAuNSwgaHVkTWlkWSkuc2V0Rm9udFNpemUoY29tcGFjdCA/IDE2IDogMjApO1xuICAgIGNvbnN0IHRoZXJtWCA9IFcgKiAwLjUgKyAobmFycm93ID8gNzYgOiAxMDgpO1xuICAgIHRoaXMuaHVkVGV4dHMudGhlcm1hbC5zZXRQb3NpdGlvbih0aGVybVgsIGh1ZE1pZFkpLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMSA6IDEyKTtcbiAgICB0aGlzLmh1ZFRleHRzLmNvb2xCdG4uc2V0UG9zaXRpb24odGhlcm1YICsgKG5hcnJvdyA/IDQ4IDogNTYpLCBodWRNaWRZKTtcblxuICAgIC8vIFJpZ2h0IHV0aWxpdHkgYnV0dG9uc1xuICAgIGNvbnN0IHJpZ2h0RWRnZSA9IFcgLSBsZWZ0UGFkO1xuICAgIHRoaXMuaHVkVGV4dHMuYnRuTXV0ZS5zZXRQb3NpdGlvbihyaWdodEVkZ2UgLSAyMiwgaHVkTWlkWSk7XG4gICAgdGhpcy5odWRUZXh0cy5idG5IZWxwLnNldFBvc2l0aW9uKHJpZ2h0RWRnZSAtIDY2LCBodWRNaWRZKTtcbiAgICB0aGlzLmh1ZFRleHRzLmJ0blNob3Auc2V0UG9zaXRpb24ocmlnaHRFZGdlIC0gMTE2LCBodWRNaWRZKTtcblxuICAgIC8vIE1pc3Npb24gYmFubmVyXG4gICAgdGhpcy5odWRUZXh0cy5wcm9tcHRUaXRsZVxuICAgICAgLnNldFBvc2l0aW9uKFcgLyAyLCB0b3BIdWRIICsgKGNvbXBhY3QgPyAxNSA6IDIxKSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTUgOiAyMSk7XG4gICAgdGhpcy5odWRUZXh0cy5wcm9tcHRIaW50XG4gICAgICAuc2V0UG9zaXRpb24oVyAvIDIsIHRvcEh1ZEggKyAoY29tcGFjdCA/IDMzIDogNDQpKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAxMCA6IDEyKTtcblxuICAgIC8vIEZlZWRiYWNrIHRvYXN0IGRpcmVjdGx5IGJlbG93IHNjYWxlIGJveFxuICAgIHRoaXMuaHVkVGV4dHMuZmVlZGJhY2tcbiAgICAgIC5zZXRQb3NpdGlvbihXIC8gMiwgdGhpcy5zY2FsZUJveC55ICsgdGhpcy5zY2FsZUJveC5oICsgKGNvbXBhY3QgPyAxMyA6IDE3KSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTEgOiAxMyk7XG5cbiAgICAvLyBFc2NhcGVtZW50IFJhY2sgc2xvdHMgKGZvciBhc2NlbmRpbmcgbW9kZSlcbiAgICBjb25zdCBjb3VudCA9IHRoaXMucHV6emxlPy5tb2RlID09PSAnYXNjZW5kaW5nJyA/IHRoaXMucHV6emxlLnNwcmluZ3MubGVuZ3RoIDogNDtcbiAgICBjb25zdCByYWNrWSA9IHRoaXMuc2NhbGVCb3gueSArIHRoaXMuc2NhbGVCb3guaCArIChjb21wYWN0ID8gNTggOiA4OCk7XG4gICAgY29uc3Qgc2xvdFIgPSBjb21wYWN0ID8gMzEgOiA0NDtcbiAgICBjb25zdCBzbG90U3BhY2luZyA9IE1hdGgubWluKGNvbXBhY3QgPyA5NCA6IDEzMiwgKFcgLSBzaWRlTWFyZ2luICogMiAtIDQwKSAvIGNvdW50KTtcbiAgICBjb25zdCByYWNrU3RhcnRYID0gVyAvIDIgLSAoKGNvdW50IC0gMSkgKiBzbG90U3BhY2luZykgLyAyO1xuXG4gICAgdGhpcy5yYWNrU2xvdHMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIHRoaXMucmFja1Nsb3RzLnB1c2goe1xuICAgICAgICB4OiByYWNrU3RhcnRYICsgaSAqIHNsb3RTcGFjaW5nLFxuICAgICAgICB5OiByYWNrWSxcbiAgICAgICAgcjogc2xvdFIsXG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBpZiAodGhpcy5yYWNrU2xvdHMubGVuZ3RoID4gMCkge1xuICAgICAgdGhpcy5odWRUZXh0cy5yYWNrTGVmdExibC5zZXRQb3NpdGlvbih0aGlzLnJhY2tTbG90c1swXS54IC0gc2xvdFIsIHJhY2tZIC0gc2xvdFIgLSAoY29tcGFjdCA/IDExIDogMTQpKTtcbiAgICAgIHRoaXMuaHVkVGV4dHMucmFja1JpZ2h0TGJsLnNldFBvc2l0aW9uKFxuICAgICAgICB0aGlzLnJhY2tTbG90c1t0aGlzLnJhY2tTbG90cy5sZW5ndGggLSAxXS54ICsgc2xvdFIsXG4gICAgICAgIHJhY2tZIC0gc2xvdFIgLSAoY29tcGFjdCA/IDExIDogMTQpLFxuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlcG9zaXRpb25QdXp6bGVWaXN1YWxzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5wdXp6bGUpIHJldHVybjtcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy5IIDwgNTAwO1xuICAgIGlmICh0aGlzLnB1enpsZS5tb2RlID09PSAnYXNjZW5kaW5nJykge1xuICAgICAgY29uc3QgbiA9IHRoaXMucHV6emxlLnNwcmluZ3MubGVuZ3RoO1xuICAgICAgY29uc3QgdHJheVkgPSB0aGlzLkggLSAoY29tcGFjdCA/IDUwIDogODYpO1xuICAgICAgY29uc3Qgc3ByZWFkID0gTWF0aC5taW4odGhpcy5XIC0gMTIwLCBuICogKGNvbXBhY3QgPyAxMTYgOiAxNDgpKTtcbiAgICAgIGNvbnN0IHN0YXJ0WCA9IHRoaXMuVyAvIDIgLSBzcHJlYWQgLyAyICsgc3ByZWFkIC8gKDIgKiBuKTtcbiAgICAgIGNvbnN0IHN0ZXBYID0gc3ByZWFkIC8gbjtcblxuICAgICAgdGhpcy5zcHJpbmdWaXN1YWxzLmZvckVhY2goKHN2LCBpKSA9PiB7XG4gICAgICAgIHN2LmhvbWVYID0gc3RhcnRYICsgaSAqIHN0ZXBYO1xuICAgICAgICBzdi5ob21lWSA9IHRyYXlZO1xuICAgICAgICBpZiAoIXN2LmRyYWdnaW5nKSB7XG4gICAgICAgICAgaWYgKHN2LmRhdGEuc2xvdEluZGV4ICE9PSBudWxsICYmIHRoaXMucmFja1Nsb3RzW3N2LmRhdGEuc2xvdEluZGV4XSkge1xuICAgICAgICAgICAgc3YuY29udGFpbmVyLnNldFBvc2l0aW9uKFxuICAgICAgICAgICAgICB0aGlzLnJhY2tTbG90c1tzdi5kYXRhLnNsb3RJbmRleF0ueCxcbiAgICAgICAgICAgICAgdGhpcy5yYWNrU2xvdHNbc3YuZGF0YS5zbG90SW5kZXhdLnksXG4gICAgICAgICAgICApO1xuICAgICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgICBzdi5jb250YWluZXIuc2V0UG9zaXRpb24oc3YuaG9tZVgsIHN2LmhvbWVZKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH0pO1xuXG4gICAgICB0aGlzLnJhY2tTbG90TGFiZWxzLmZvckVhY2goKGxibCwgaSkgPT4ge1xuICAgICAgICBpZiAodGhpcy5yYWNrU2xvdHNbaV0pIHtcbiAgICAgICAgICBsYmwuc2V0UG9zaXRpb24odGhpcy5yYWNrU2xvdHNbaV0ueCwgdGhpcy5yYWNrU2xvdHNbaV0ueSArIHRoaXMucmFja1Nsb3RzW2ldLnIgKyAoY29tcGFjdCA/IDEwIDogMTQpKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgfSBlbHNlIGlmICh0aGlzLnJvdW5kaW5nQ29udGFpbmVyKSB7XG4gICAgICBjb25zdCBhdmFpbFRvcCA9IHRoaXMuc2NhbGVCb3gueSArIHRoaXMuc2NhbGVCb3guaCArIChjb21wYWN0ID8gMjIgOiAzMCk7XG4gICAgICBjb25zdCBjZW50ZXJZID0gYXZhaWxUb3AgKyAodGhpcy5IIC0gYXZhaWxUb3ApICogMC40NjtcbiAgICAgIHRoaXMucm91bmRpbmdDb250YWluZXIuc2V0UG9zaXRpb24odGhpcy5XIC8gMiwgY2VudGVyWSk7XG4gICAgICB0aGlzLnJlYnVpbGRSb3VuZGluZ0J1dHRvbnMoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlckFsbFN0YXRpY0FuZFNjYWxlKCk6IHZvaWQge1xuICAgIHRoaXMuc3RhdGljR2Z4LmNsZWFyKCk7XG4gICAgdGhpcy5zY2FsZUdmeC5jbGVhcigpO1xuICAgIHRoaXMuZnhHZnguY2xlYXIoKTtcbiAgICB0aGlzLmR5bmFtaWNCdXR0b25zID0gW107XG5cbiAgICAvLyBTdWJ0bGUgT3B0aWNhbCBMb3VwZSBmcmFtZSB2aWduZXR0ZSAoYWx3YXlzIHZpc2libGUgZm9yIGhvcm9sb2d5IGltbWVyc2lvbilcbiAgICB0aGlzLnN0YXRpY0dmeC5saW5lU3R5bGUoMywgMHhkNGE4NTMsIDAuMzUpO1xuICAgIHRoaXMuc3RhdGljR2Z4LnN0cm9rZVJlY3QoNiwgNiwgdGhpcy5XIC0gMTIsIHRoaXMuSCAtIDEyKTtcblxuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSB7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgY29tcGFjdCA9IHRoaXMuSCA8IDUwMDtcbiAgICBjb25zdCB0b3BIdWRIID0gY29tcGFjdCA/IDQyIDogNTI7XG4gICAgY29uc3Qgc2IgPSB0aGlzLnNjYWxlQm94O1xuXG4gICAgLy8gMS4gVG9wIEhVRCBCYXIgUGxhdGVcbiAgICB0aGlzLnN0YXRpY0dmeC5maWxsU3R5bGUoMHgxMDE2MWQsIDAuOTQpO1xuICAgIHRoaXMuc3RhdGljR2Z4LmZpbGxSZWN0KDAsIDAsIHRoaXMuVywgdG9wSHVkSCk7XG4gICAgdGhpcy5zdGF0aWNHZngubGluZVN0eWxlKDEuNSwgMHhkNGE4NTMsIDAuNTUpO1xuICAgIHRoaXMuc3RhdGljR2Z4LmxpbmVCZXR3ZWVuKDAsIHRvcEh1ZEgsIHRoaXMuVywgdG9wSHVkSCk7XG5cbiAgICAvLyAxYi4gTWlzc2lvbiBCYW5uZXIgRGFyayBDb250cmFzdCBQbGFxdWUgKGVuc3VyZXMgY3Jpc3AgbGVnaWJpbGl0eSBvdmVyIGJyYXNzIHRvcCBicmlkZ2UpXG4gICAgY29uc3QgYmFubmVySCA9IGNvbXBhY3QgPyA0MiA6IDU0O1xuICAgIGNvbnN0IGJhbm5lclcgPSBNYXRoLm1pbih0aGlzLlcgLSAzMiwgTWF0aC5tYXgoNTQwLCB0aGlzLmh1ZFRleHRzLnByb21wdEhpbnQud2lkdGggKyA1MikpO1xuICAgIHRoaXMuc3RhdGljR2Z4LmZpbGxTdHlsZSgweDBmMTUxZCwgMC45Mik7XG4gICAgdGhpcy5zdGF0aWNHZnguZmlsbFJvdW5kZWRSZWN0KHRoaXMuVyAvIDIgLSBiYW5uZXJXIC8gMiwgdG9wSHVkSCArIDQsIGJhbm5lclcsIGJhbm5lckgsIDEwKTtcbiAgICB0aGlzLnN0YXRpY0dmeC5saW5lU3R5bGUoMS40LCAweGQ0YTg1MywgMC41OCk7XG4gICAgdGhpcy5zdGF0aWNHZnguc3Ryb2tlUm91bmRlZFJlY3QodGhpcy5XIC8gMiAtIGJhbm5lclcgLyAyLCB0b3BIdWRIICsgNCwgYmFubmVyVywgYmFubmVySCwgMTApO1xuXG4gICAgLy8gMWMuIEZlZWRiYWNrIFRvYXN0IENvbnRyYXN0IFBpbGwgKHdoZW4gYWN0aXZlKVxuICAgIGlmICh0aGlzLmZlZWRiYWNrVGltZXIgPiAwICYmIHRoaXMuaHVkVGV4dHMuZmVlZGJhY2sudmlzaWJsZSkge1xuICAgICAgY29uc3QgZmJXID0gTWF0aC5taW4odGhpcy5XIC0gMzIsIHRoaXMuaHVkVGV4dHMuZmVlZGJhY2sud2lkdGggKyAzMik7XG4gICAgICBjb25zdCBmYkggPSBjb21wYWN0ID8gMjIgOiAyNjtcbiAgICAgIGNvbnN0IGZiWSA9IHRoaXMuaHVkVGV4dHMuZmVlZGJhY2sueTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFN0eWxlKDB4MGQxMzFhLCAwLjk0KTtcbiAgICAgIHRoaXMuZnhHZnguZmlsbFJvdW5kZWRSZWN0KHRoaXMuVyAvIDIgLSBmYlcgLyAyLCBmYlkgLSBmYkggLyAyLCBmYlcsIGZiSCwgOCk7XG4gICAgICB0aGlzLmZ4R2Z4LmxpbmVTdHlsZSgxLjIsIDB4ZDRhODUzLCAwLjcpO1xuICAgICAgdGhpcy5meEdmeC5zdHJva2VSb3VuZGVkUmVjdCh0aGlzLlcgLyAyIC0gZmJXIC8gMiwgZmJZIC0gZmJIIC8gMiwgZmJXLCBmYkgsIDgpO1xuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBsaXZlIEhVRCBzdHJpbmdzXG4gICAgY29uc3QgbWlucyA9IE1hdGguZmxvb3IodGhpcy50aW1lTGVmdCAvIDYwKTtcbiAgICBjb25zdCBzZWNzID0gTWF0aC5mbG9vcih0aGlzLnRpbWVMZWZ0ICUgNjApO1xuICAgIHRoaXMuaHVkVGV4dHMuc3RhZ2Uuc2V0VGV4dChgU1RHICR7dGhpcy5zdGFnZX1gKTtcbiAgICB0aGlzLmh1ZFRleHRzLnNjb3JlLnNldFRleHQoYFNDT1JFICR7dGhpcy5zY29yZX1gKTtcbiAgICB0aGlzLmh1ZFRleHRzLnN0cmVhay5zZXRUZXh0KGBTVFJFQUsgJHt0aGlzLnN0cmVha31gKTtcbiAgICB0aGlzLmh1ZFRleHRzLnRva2Vucy5zZXRUZXh0KGAke3RoaXMuc2F2ZURhdGEgPyB0aGlzLnNhdmVEYXRhLnRva2VucyA6IDB9YCk7XG4gICAgdGhpcy5odWRUZXh0cy50aW1lclxuICAgICAgLnNldFRleHQoYCR7U3RyaW5nKG1pbnMpLnBhZFN0YXJ0KDIsICcwJyl9OiR7U3RyaW5nKHNlY3MpLnBhZFN0YXJ0KDIsICcwJyl9YClcbiAgICAgIC5zZXRDb2xvcih0aGlzLnRpbWVMZWZ0IDw9IDE1ID8gJyNmZjZiNmInIDogJyNmN2U2YmYnKTtcblxuICAgIHRoaXMuaHVkVGV4dHMudGhlcm1hbFxuICAgICAgLnNldFRleHQoYCR7dGhpcy50aGVybWFsVGVtcC50b0ZpeGVkKDEpfVx1MDBCMENgKVxuICAgICAgLnNldENvbG9yKHRoaXMudGhlcm1hbEFjdGl2ZSA/ICcjZjU5ZTBiJyA6ICcjOGRhMmI4Jyk7XG5cbiAgICAvLyBDT09MIGJ1dHRvbiAoaW50ZXJhY3RpdmUgd2hlbiB0aGVybWFsIGRyaWZ0IGlzIGFjdGl2ZSlcbiAgICBjb25zdCBjb29sWCA9IHRoaXMuaHVkVGV4dHMuY29vbEJ0bi54O1xuICAgIGNvbnN0IGNvb2xZID0gdGhpcy5odWRUZXh0cy5jb29sQnRuLnk7XG4gICAgdGhpcy5odWRUZXh0cy5jb29sQnRuLnNldFZpc2libGUodGhpcy50aGVybWFsQWN0aXZlKTtcbiAgICBpZiAodGhpcy50aGVybWFsQWN0aXZlKSB7XG4gICAgICBjb25zdCBjdyA9IDQ4O1xuICAgICAgY29uc3QgY2ggPSBjb21wYWN0ID8gMjQgOiAyODtcbiAgICAgIHRoaXMuc3RhdGljR2Z4LmZpbGxTdHlsZSgweDVlZWFkNCwgMC45NSk7XG4gICAgICB0aGlzLnN0YXRpY0dmeC5maWxsUm91bmRlZFJlY3QoY29vbFggLSBjdyAvIDIsIGNvb2xZIC0gY2ggLyAyLCBjdywgY2gsIDYpO1xuICAgICAgdGhpcy5keW5hbWljQnV0dG9ucy5wdXNoKHtcbiAgICAgICAgeDogY29vbFggLSBjdyAvIDIsXG4gICAgICAgIHk6IGNvb2xZIC0gY2ggLyAyLFxuICAgICAgICB3OiBjdyxcbiAgICAgICAgaDogY2gsXG4gICAgICAgIGFjdGlvbjogKCkgPT4gdGhpcy50cmlnZ2VyQ29vbFZlbnQoKSxcbiAgICAgIH0pO1xuICAgIH1cblxuICAgIC8vIFJpZ2h0IHV0aWxpdHkgYnV0dG9ucyAoU0hPUCwgPywgU0ZYL01VVEUpXG4gICAgdGhpcy5odWRUZXh0cy5idG5NdXRlLnNldFRleHQodGhpcy5hdWRpby5pc011dGVkKCkgPyAnTVVURScgOiAnU0ZYJyk7XG4gICAgdGhpcy5kcmF3SHVkQnV0dG9uKHRoaXMuaHVkVGV4dHMuYnRuU2hvcC54LCB0aGlzLmh1ZFRleHRzLmJ0blNob3AueSwgNDgsIGNvbXBhY3QgPyAyOCA6IDMyLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlHZWFyQ2xpY2soMS4xKTtcbiAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMub3ZlcmxheXMuc2hvd1VwZ3JhZGVzKHRoaXMuc2F2ZURhdGEsICdwbGF5aW5nJyk7XG4gICAgfSk7XG4gICAgdGhpcy5kcmF3SHVkQnV0dG9uKHRoaXMuaHVkVGV4dHMuYnRuSGVscC54LCB0aGlzLmh1ZFRleHRzLmJ0bkhlbHAueSwgMzQsIGNvbXBhY3QgPyAyOCA6IDMyLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnBsYXlHZWFyQ2xpY2soMS4xKTtcbiAgICAgIHRoaXMucGF1c2VkID0gdHJ1ZTtcbiAgICAgIHRoaXMub3ZlcmxheXMuc2hvd0d1aWRlKCdwbGF5aW5nJyk7XG4gICAgfSk7XG4gICAgdGhpcy5kcmF3SHVkQnV0dG9uKHRoaXMuaHVkVGV4dHMuYnRuTXV0ZS54LCB0aGlzLmh1ZFRleHRzLmJ0bk11dGUueSwgNDQsIGNvbXBhY3QgPyAyOCA6IDMyLCAoKSA9PiB7XG4gICAgICB0aGlzLmF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB9KTtcblxuICAgIC8vIDIuIFRlbGVzY29waW5nIE51bWJlciBMaW5lIExvdXBlIERlY2tcbiAgICB0aGlzLnNjYWxlR2Z4LmZpbGxTdHlsZSgweDEzMWEyMiwgMC45NCk7XG4gICAgdGhpcy5zY2FsZUdmeC5maWxsUm91bmRlZFJlY3Qoc2IueCwgc2IueSwgc2Iudywgc2IuaCwgMTIpO1xuICAgIHRoaXMuc2NhbGVHZngubGluZVN0eWxlKDIsIDB4ZDRhODUzLCAwLjcyKTtcbiAgICB0aGlzLnNjYWxlR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KHNiLngsIHNiLnksIHNiLncsIHNiLmgsIDEyKTtcblxuICAgIC8vIElubmVyIG9wdGljYWwgZGlhbCByaW0gaGlnaGxpZ2h0XG4gICAgdGhpcy5zY2FsZUdmeC5saW5lU3R5bGUoMSwgMHhmMmNmN2UsIDAuMjIpO1xuICAgIHRoaXMuc2NhbGVHZnguc3Ryb2tlUm91bmRlZFJlY3Qoc2IueCArIDQsIHNiLnkgKyA0LCBzYi53IC0gOCwgc2IuaCAtIDgsIDkpO1xuXG4gICAgLy8gQnJlYWRjcnVtYiB0cmFpbCAmIFpvb20gYnV0dG9ucyBpbiB0b3AgaGVhZGVyIG9mIGRlY2tcbiAgICBjb25zdCBoZWFkZXJZID0gc2IueSArIChjb21wYWN0ID8gMTggOiAyMik7XG4gICAgY29uc3QgY3J1bWJzID0gdGhpcy5zY2FsZU1vZGVsLmdldEJyZWFkY3J1bWJzKCk7XG4gICAgbGV0IGN4ID0gc2IueCArIDE0O1xuICAgIHRoaXMuYnJlYWRjcnVtYlRleHRzLmZvckVhY2goKHR4dCwgaSkgPT4ge1xuICAgICAgaWYgKGkgPCBjcnVtYnMubGVuZ3RoKSB7XG4gICAgICAgIGNvbnN0IGMgPSBjcnVtYnNbaV07XG4gICAgICAgIGNvbnN0IHByZWZpeCA9IGkgPiAwID8gJ1x1MjAzQSAnIDogJyc7XG4gICAgICAgIHR4dFxuICAgICAgICAgIC5zZXRUZXh0KGAke3ByZWZpeH0ke2MubGFiZWx9YClcbiAgICAgICAgICAuc2V0UG9zaXRpb24oY3gsIGhlYWRlclkpXG4gICAgICAgICAgLnNldENvbG9yKGMuYWN0aXZlID8gJyMyZWU1OWQnIDogJyNkNGE4NTMnKVxuICAgICAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTAgOiAxMSlcbiAgICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgICAgY29uc3QgYncgPSB0eHQud2lkdGggKyAxMDtcbiAgICAgICAgaWYgKCFjLmFjdGl2ZSkge1xuICAgICAgICAgIHRoaXMuZHluYW1pY0J1dHRvbnMucHVzaCh7XG4gICAgICAgICAgICB4OiBjeCAtIDIsXG4gICAgICAgICAgICB5OiBoZWFkZXJZIC0gMTQsXG4gICAgICAgICAgICB3OiBidyxcbiAgICAgICAgICAgIGg6IDI4LFxuICAgICAgICAgICAgYWN0aW9uOiAoKSA9PiB7XG4gICAgICAgICAgICAgIHRoaXMuc2NhbGVNb2RlbC5zZXRMZXZlbChjLmxldmVsLCAoYy5taW4gKyBjLm1heCkgLyAyKTtcbiAgICAgICAgICAgICAgdGhpcy5hdWRpby5wbGF5R2VhckNsaWNrKDAuOSk7XG4gICAgICAgICAgICB9LFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICAgIGN4ICs9IGJ3ICsgNDtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHR4dC5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIC8vIFpvb20gJiBQYW4gY29udHJvbHMgb24gdG9wLXJpZ2h0IG9mIGRlY2tcbiAgICBjb25zdCBjdHJsUmlnaHQgPSBzYi54ICsgc2IudyAtIDE0O1xuICAgIGNvbnN0IGJ0bkggPSBjb21wYWN0ID8gMjYgOiAzMDtcbiAgICBjb25zdCB6SW5YID0gY3RybFJpZ2h0IC0gMTg7XG4gICAgY29uc3Qgek91dFggPSBjdHJsUmlnaHQgLSA1NjtcbiAgICBjb25zdCBwUmlnaHRYID0gY3RybFJpZ2h0IC0gOTg7XG4gICAgY29uc3QgcExlZnRYID0gY3RybFJpZ2h0IC0gMTM0O1xuXG4gICAgdGhpcy5odWRUZXh0cy56b29tSW5CdG4uc2V0UG9zaXRpb24oekluWCwgaGVhZGVyWSkuc2V0QWxwaGEodGhpcy5zY2FsZU1vZGVsLmxldmVsIDwgMyA/IDEgOiAwLjM1KTtcbiAgICB0aGlzLmh1ZFRleHRzLnpvb21PdXRCdG4uc2V0UG9zaXRpb24oek91dFgsIGhlYWRlclkpLnNldEFscGhhKHRoaXMuc2NhbGVNb2RlbC5sZXZlbCA+IDAgPyAxIDogMC4zNSk7XG4gICAgdGhpcy5odWRUZXh0cy5wYW5SaWdodEJ0bi5zZXRQb3NpdGlvbihwUmlnaHRYLCBoZWFkZXJZKS5zZXRBbHBoYSh0aGlzLnNjYWxlTW9kZWwubGV2ZWwgPiAwID8gMSA6IDAuMyk7XG4gICAgdGhpcy5odWRUZXh0cy5wYW5MZWZ0QnRuLnNldFBvc2l0aW9uKHBMZWZ0WCwgaGVhZGVyWSkuc2V0QWxwaGEodGhpcy5zY2FsZU1vZGVsLmxldmVsID4gMCA/IDEgOiAwLjMpO1xuICAgIHRoaXMuaHVkVGV4dHMuem9vbUJhZGdlXG4gICAgICAuc2V0VGV4dChaT09NX0xBQkVMU1t0aGlzLnNjYWxlTW9kZWwubGV2ZWxdKVxuICAgICAgLnNldFBvc2l0aW9uKHBMZWZ0WCAtIChjb21wYWN0ID8gNjQgOiA4NCksIGhlYWRlclkpXG4gICAgICAuc2V0VmlzaWJsZSh0aGlzLlcgPj0gODIwKTtcblxuICAgIHRoaXMuZHJhd1NjYWxlQ29udHJvbEJ1dHRvbih6SW5YLCBoZWFkZXJZLCAzMiwgYnRuSCwgdGhpcy5zY2FsZU1vZGVsLmxldmVsIDwgMywgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NhbGVNb2RlbC56b29tSW4odGhpcy5nZXRGb2N1c0FuY2hvclZhbHVlKCkpKSB0aGlzLmF1ZGlvLnBsYXlHZWFyQ2xpY2soMS4yNSk7XG4gICAgfSk7XG4gICAgdGhpcy5kcmF3U2NhbGVDb250cm9sQnV0dG9uKHpPdXRYLCBoZWFkZXJZLCAzMiwgYnRuSCwgdGhpcy5zY2FsZU1vZGVsLmxldmVsID4gMCwgKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NhbGVNb2RlbC56b29tT3V0KCkpIHRoaXMuYXVkaW8ucGxheUdlYXJDbGljaygwLjg1KTtcbiAgICB9KTtcbiAgICB0aGlzLmRyYXdTY2FsZUNvbnRyb2xCdXR0b24ocFJpZ2h0WCwgaGVhZGVyWSwgMzAsIGJ0bkgsIHRoaXMuc2NhbGVNb2RlbC5sZXZlbCA+IDAsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjYWxlTW9kZWwucGFuKDEpKSB0aGlzLmF1ZGlvLnBsYXlHZWFyQ2xpY2soMS4wNSk7XG4gICAgfSk7XG4gICAgdGhpcy5kcmF3U2NhbGVDb250cm9sQnV0dG9uKHBMZWZ0WCwgaGVhZGVyWSwgMzAsIGJ0bkgsIHRoaXMuc2NhbGVNb2RlbC5sZXZlbCA+IDAsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjYWxlTW9kZWwucGFuKC0xKSkgdGhpcy5hdWRpby5wbGF5R2VhckNsaWNrKDAuOTUpO1xuICAgIH0pO1xuXG4gICAgLy8gRHJhdyB0aGUgbWljcm8tc2NhbGUgYnJ1c2hlZCBzdGVlbCByYWlsICYgdWx0cmEtY3Jpc3AgdGlja3NcbiAgICBjb25zdCB0cmFja0xlZnQgPSBzYi54ICsgc2IucGFkWDtcbiAgICBjb25zdCB0cmFja1cgPSBzYi53IC0gc2IucGFkWCAqIDI7XG4gICAgY29uc3QgdHJhY2tZID0gc2IudHJhY2tZO1xuXG4gICAgLy8gU3VidGxlIHJlY2Vzc2VkIHN0ZWVsIGNoYW5uZWxcbiAgICB0aGlzLnNjYWxlR2Z4LmZpbGxTdHlsZSgweDBiMTAxNiwgMC45KTtcbiAgICB0aGlzLnNjYWxlR2Z4LmZpbGxSb3VuZGVkUmVjdCh0cmFja0xlZnQgLSA4LCB0cmFja1kgLSA2LCB0cmFja1cgKyAxNiwgMTIsIDYpO1xuICAgIHRoaXMuc2NhbGVHZngubGluZVN0eWxlKDIsIDB4ZDRhODUzLCAwLjg1KTtcbiAgICB0aGlzLnNjYWxlR2Z4LmxpbmVCZXR3ZWVuKHRyYWNrTGVmdCwgdHJhY2tZLCB0cmFja0xlZnQgKyB0cmFja1csIHRyYWNrWSk7XG5cbiAgICAvLyAxMDAgbWljcm8tdGlja3MgKHN1Yi1kaXZpc2lvbnMgb2YgMTAgcGVyIG1ham9yIGludGVydmFsKVxuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDEwMDsgaSsrKSB7XG4gICAgICBjb25zdCB4ID0gdHJhY2tMZWZ0ICsgKGkgLyAxMDApICogdHJhY2tXO1xuICAgICAgY29uc3QgaXNNYWpvciA9IGkgJSAxMCA9PT0gMDtcbiAgICAgIGNvbnN0IGlzSGFsZiA9IGkgJSA1ID09PSAwICYmICFpc01ham9yO1xuICAgICAgaWYgKGlzTWFqb3IpIHtcbiAgICAgICAgdGhpcy5zY2FsZUdmeC5saW5lU3R5bGUoMi4yLCAweGYyY2Y3ZSwgMC45NSk7XG4gICAgICAgIHRoaXMuc2NhbGVHZngubGluZUJldHdlZW4oeCwgdHJhY2tZIC0gMTgsIHgsIHRyYWNrWSArIDE4KTtcbiAgICAgIH0gZWxzZSBpZiAoaXNIYWxmKSB7XG4gICAgICAgIHRoaXMuc2NhbGVHZngubGluZVN0eWxlKDEuNCwgMHg5ZWIwYzIsIDAuOCk7XG4gICAgICAgIHRoaXMuc2NhbGVHZngubGluZUJldHdlZW4oeCwgdHJhY2tZIC0gMTEsIHgsIHRyYWNrWSArIDExKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuc2NhbGVHZngubGluZVN0eWxlKDEsIDB4NWM3MDg1LCAwLjUyKTtcbiAgICAgICAgdGhpcy5zY2FsZUdmeC5saW5lQmV0d2Vlbih4LCB0cmFja1kgLSA2LCB4LCB0cmFja1kgKyA2KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBNYWpvciB0aWNrIG51bWVyaWMgbGFiZWxzXG4gICAgY29uc3QgdGlja3MgPSB0aGlzLnNjYWxlTW9kZWwuZ2V0TWFqb3JUaWNrcygpO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDw9IDEwOyBpKyspIHtcbiAgICAgIGNvbnN0IHggPSB0cmFja0xlZnQgKyAoaSAvIDEwKSAqIHRyYWNrVztcbiAgICAgIGNvbnN0IGxibCA9IHRoaXMuc2NhbGVUaWNrTGFiZWxzW2ldO1xuICAgICAgbGJsXG4gICAgICAgIC5zZXRUZXh0KGZvcm1hdFRpY2tMYWJlbCh0aWNrc1tpXSwgdGhpcy5zY2FsZU1vZGVsLmxldmVsKSlcbiAgICAgICAgLnNldFBvc2l0aW9uKHgsIHRyYWNrWSArIChjb21wYWN0ID8gMjAgOiAyMykpXG4gICAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gMTAgOiAxMilcbiAgICAgICAgLnNldENvbG9yKCcjZTJlYmYzJylcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfVxuXG4gICAgLy8gMy4gUGxvdCBwdXp6bGUgbWFya2VycyBvbiB0aGUgdGVsZXNjb3Bpbmcgc2NhbGVcbiAgICBpZiAodGhpcy5wdXp6bGU/Lm1vZGUgPT09ICdhc2NlbmRpbmcnKSB7XG4gICAgICB0aGlzLnJlbmRlckFzY2VuZGluZ1NjYWxlTWFya2Vycyh0cmFja0xlZnQsIHRyYWNrVywgdHJhY2tZKTtcbiAgICAgIHRoaXMucmVuZGVyRXNjYXBlbWVudFJhY2soKTtcbiAgICB9IGVsc2UgaWYgKHRoaXMucHV6emxlPy5tb2RlID09PSAncm91bmRpbmcnKSB7XG4gICAgICB0aGlzLnJlbmRlclJvdW5kaW5nU2NhbGVNYXJrZXJzKHRyYWNrTGVmdCwgdHJhY2tXLCB0cmFja1kpO1xuICAgICAgdGhpcy5yZW5kZXJSb3VuZGluZ1dvcmtzcGFjZSgpO1xuICAgIH1cblxuICAgIC8vIDQuIFBhcnRpY2xlcyAmIGdyZWVuIGxvY2sgcHVsc2VzXG4gICAgdGhpcy5wdWxzZXMuZm9yRWFjaCgocikgPT4ge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCByLmxpZmUgLyByLm1heExpZmUpO1xuICAgICAgdGhpcy5meEdmeC5saW5lU3R5bGUoMy41LCByLmNvbG9yLCBhbHBoYSk7XG4gICAgICB0aGlzLmZ4R2Z4LnN0cm9rZUNpcmNsZShyLngsIHIueSwgci5yYWRpdXMpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zcGFya3MuZm9yRWFjaCgocCkgPT4ge1xuICAgICAgY29uc3QgYWxwaGEgPSBNYXRoLm1heCgwLCBwLmxpZmUgLyBwLm1heExpZmUpO1xuICAgICAgdGhpcy5meEdmeC5maWxsU3R5bGUocC5jb2xvciwgYWxwaGEpO1xuICAgICAgdGhpcy5meEdmeC5maWxsQ2lyY2xlKHAueCwgcC55LCBwLnNpemUpO1xuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBkcmF3SHVkQnV0dG9uKHg6IG51bWJlciwgeTogbnVtYmVyLCB3OiBudW1iZXIsIGg6IG51bWJlciwgYWN0aW9uOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgdGhpcy5zdGF0aWNHZnguZmlsbFN0eWxlKDB4MWYyYTM2LCAwLjkyKTtcbiAgICB0aGlzLnN0YXRpY0dmeC5maWxsUm91bmRlZFJlY3QoeCAtIHcgLyAyLCB5IC0gaCAvIDIsIHcsIGgsIDYpO1xuICAgIHRoaXMuc3RhdGljR2Z4LmxpbmVTdHlsZSgxLjIsIDB4ZDRhODUzLCAwLjY1KTtcbiAgICB0aGlzLnN0YXRpY0dmeC5zdHJva2VSb3VuZGVkUmVjdCh4IC0gdyAvIDIsIHkgLSBoIC8gMiwgdywgaCwgNik7XG4gICAgdGhpcy5keW5hbWljQnV0dG9ucy5wdXNoKHsgeDogeCAtIHcgLyAyLCB5OiB5IC0gaCAvIDIsIHcsIGgsIGFjdGlvbiB9KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd1NjYWxlQ29udHJvbEJ1dHRvbihcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgZW5hYmxlZDogYm9vbGVhbixcbiAgICBhY3Rpb246ICgpID0+IHZvaWQsXG4gICk6IHZvaWQge1xuICAgIHRoaXMuc2NhbGVHZnguZmlsbFN0eWxlKGVuYWJsZWQgPyAweDIyMmYzZSA6IDB4MTYxZDI2LCAwLjk1KTtcbiAgICB0aGlzLnNjYWxlR2Z4LmZpbGxSb3VuZGVkUmVjdCh4IC0gdyAvIDIsIHkgLSBoIC8gMiwgdywgaCwgNik7XG4gICAgdGhpcy5zY2FsZUdmeC5saW5lU3R5bGUoMS4yLCAweGQ0YTg1MywgZW5hYmxlZCA/IDAuOCA6IDAuMjUpO1xuICAgIHRoaXMuc2NhbGVHZnguc3Ryb2tlUm91bmRlZFJlY3QoeCAtIHcgLyAyLCB5IC0gaCAvIDIsIHcsIGgsIDYpO1xuICAgIGlmIChlbmFibGVkKSB7XG4gICAgICB0aGlzLmR5bmFtaWNCdXR0b25zLnB1c2goeyB4OiB4IC0gdyAvIDIsIHk6IHkgLSBoIC8gMiwgdywgaCwgYWN0aW9uIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyQXNjZW5kaW5nU2NhbGVNYXJrZXJzKHRyYWNrTGVmdDogbnVtYmVyLCB0cmFja1c6IG51bWJlciwgdHJhY2tZOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoIXRoaXMucHV6emxlIHx8IHRoaXMucHV6emxlLm1vZGUgIT09ICdhc2NlbmRpbmcnKSByZXR1cm47XG5cbiAgICB0aGlzLnB1enpsZS5zcHJpbmdzLmZvckVhY2goKHNwLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IHZhbCA9IHNwLmN1cnJlbnRUaG91c2FuZHRocyAvIDEwMDA7XG4gICAgICBjb25zdCBub3JtID0gdGhpcy5zY2FsZU1vZGVsLnZhbHVlVG9Ob3JtKHZhbCk7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gdGhpcy5zZWxlY3RlZFNwcmluZ0lkID09PSBzcC5pZDtcblxuICAgICAgaWYgKG5vcm0gPj0gLTAuMDEgJiYgbm9ybSA8PSAxLjAxKSB7XG4gICAgICAgIGNvbnN0IG14ID0gdHJhY2tMZWZ0ICsgUGhhc2VyLk1hdGguQ2xhbXAobm9ybSwgMCwgMSkgKiB0cmFja1c7XG4gICAgICAgIGNvbnN0IHBpbkNvbG9yID0gc3AubG9ja2VkXG4gICAgICAgICAgPyAweDJlZTU5ZFxuICAgICAgICAgIDogaXNTZWxlY3RlZFxuICAgICAgICAgICAgPyAweDVlZWFkNFxuICAgICAgICAgICAgOiBzcC5kcmlmdGluZ1xuICAgICAgICAgICAgICA/IDB4ZjU5ZTBiXG4gICAgICAgICAgICAgIDogMHhkOTJiNGI7XG4gICAgICAgIGNvbnN0IHN0ZW1Ub3AgPSB0cmFja1kgLSAoaXNTZWxlY3RlZCA/IDM0IDogMjQgKyAoaWR4ICUgMikgKiA2KTtcbiAgICAgICAgdGhpcy5zY2FsZUdmeC5saW5lU3R5bGUoaXNTZWxlY3RlZCA/IDIuNSA6IDEuOCwgcGluQ29sb3IsIDAuOTUpO1xuICAgICAgICB0aGlzLnNjYWxlR2Z4LmxpbmVCZXR3ZWVuKG14LCB0cmFja1ksIG14LCBzdGVtVG9wKTtcbiAgICAgICAgdGhpcy5zY2FsZUdmeC5maWxsU3R5bGUocGluQ29sb3IsIDEpO1xuICAgICAgICB0aGlzLnNjYWxlR2Z4LmZpbGxDaXJjbGUobXgsIHN0ZW1Ub3AsIGlzU2VsZWN0ZWQgPyA2LjUgOiA1KTtcbiAgICAgICAgdGhpcy5zY2FsZUdmeC5saW5lU3R5bGUoMS4yLCAweGY3ZTZiZiwgMC45KTtcbiAgICAgICAgdGhpcy5zY2FsZUdmeC5zdHJva2VDaXJjbGUobXgsIHN0ZW1Ub3AsIGlzU2VsZWN0ZWQgPyA2LjUgOiA1KTtcbiAgICAgIH1cbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyRXNjYXBlbWVudFJhY2soKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnB1enpsZSB8fCB0aGlzLnB1enpsZS5tb2RlICE9PSAnYXNjZW5kaW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IHNsb3RzID0gdGhpcy5yYWNrU2xvdHM7XG4gICAgaWYgKHNsb3RzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgLy8gQ29ubmVjdGluZyBicmFzcyBlc2NhcGVtZW50IGJyaWRnZSBiYXJcbiAgICBjb25zdCBmaXJzdCA9IHNsb3RzWzBdO1xuICAgIGNvbnN0IGxhc3QgPSBzbG90c1tzbG90cy5sZW5ndGggLSAxXTtcbiAgICB0aGlzLnN0YXRpY0dmeC5maWxsU3R5bGUoMHgxNjFlMjcsIDAuODgpO1xuICAgIHRoaXMuc3RhdGljR2Z4LmZpbGxSb3VuZGVkUmVjdChcbiAgICAgIGZpcnN0LnggLSBmaXJzdC5yIC0gMTgsXG4gICAgICBmaXJzdC55IC0gZmlyc3QuciAtIDgsXG4gICAgICBsYXN0LnggLSBmaXJzdC54ICsgZmlyc3QuciAqIDIgKyAzNixcbiAgICAgIGZpcnN0LnIgKiAyICsgMTYsXG4gICAgICAxNixcbiAgICApO1xuICAgIHRoaXMuc3RhdGljR2Z4LmxpbmVTdHlsZSgxLjgsIDB4ZDRhODUzLCAwLjU1KTtcbiAgICB0aGlzLnN0YXRpY0dmeC5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgIGZpcnN0LnggLSBmaXJzdC5yIC0gMTgsXG4gICAgICBmaXJzdC55IC0gZmlyc3QuciAtIDgsXG4gICAgICBsYXN0LnggLSBmaXJzdC54ICsgZmlyc3QuciAqIDIgKyAzNixcbiAgICAgIGZpcnN0LnIgKiAyICsgMTYsXG4gICAgICAxNixcbiAgICApO1xuXG4gICAgLy8gSW5kaXZpZHVhbCBnZWFyIHNvY2tldHNcbiAgICBzbG90cy5mb3JFYWNoKChzbG90LCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9jY3VwYW50ID0gdGhpcy5zcHJpbmdWaXN1YWxzLmZpbmQoKHN2KSA9PiBzdi5kYXRhLnNsb3RJbmRleCA9PT0gaWR4KTtcbiAgICAgIGxldCByaW5nQ29sID0gMHg4YzZjMzE7XG4gICAgICBpZiAob2NjdXBhbnQ/LmRhdGEubG9ja2VkKSByaW5nQ29sID0gMHgyZWU1OWQ7XG4gICAgICBlbHNlIGlmIChvY2N1cGFudD8uZ3JpbmRpbmcpIHJpbmdDb2wgPSAweGZmNWEzNjtcbiAgICAgIGVsc2UgaWYgKHRoaXMuc2VsZWN0ZWRTcHJpbmdJZCAmJiAhb2NjdXBhbnQpIHJpbmdDb2wgPSAweDVlZWFkNDtcblxuICAgICAgdGhpcy5zdGF0aWNHZnguZmlsbFN0eWxlKDB4MGMxMTE3LCAwLjkyKTtcbiAgICAgIHRoaXMuc3RhdGljR2Z4LmZpbGxDaXJjbGUoc2xvdC54LCBzbG90LnksIHNsb3Qucik7XG4gICAgICB0aGlzLnN0YXRpY0dmeC5saW5lU3R5bGUoMi4yLCByaW5nQ29sLCAwLjk1KTtcbiAgICAgIHRoaXMuc3RhdGljR2Z4LnN0cm9rZUNpcmNsZShzbG90LngsIHNsb3QueSwgc2xvdC5yKTtcblxuICAgICAgLy8gQ2VudGVyIHJ1YnkgcGl2b3QgZG90IHdoZW4gZW1wdHlcbiAgICAgIGlmICghb2NjdXBhbnQpIHtcbiAgICAgICAgdGhpcy5zdGF0aWNHZnguZmlsbFN0eWxlKDB4ZDkyYjRiLCAwLjY1KTtcbiAgICAgICAgdGhpcy5zdGF0aWNHZnguZmlsbENpcmNsZShzbG90LngsIHNsb3QueSwgNSk7XG4gICAgICB9XG5cbiAgICAgIC8vIERyYXcgXCI8XCIgY2hldnJvbiBiZXR3ZWVuIHNsb3RzXG4gICAgICBpZiAoaWR4IDwgc2xvdHMubGVuZ3RoIC0gMSkge1xuICAgICAgICBjb25zdCBteCA9IChzbG90LnggKyBzbG90c1tpZHggKyAxXS54KSAvIDI7XG4gICAgICAgIGNvbnN0IG15ID0gc2xvdC55O1xuICAgICAgICBjb25zdCBsZWZ0T2NjID0gdGhpcy5zcHJpbmdWaXN1YWxzLmZpbmQoKHN2KSA9PiBzdi5kYXRhLnNsb3RJbmRleCA9PT0gaWR4KTtcbiAgICAgICAgY29uc3QgcmlnaHRPY2MgPSB0aGlzLnNwcmluZ1Zpc3VhbHMuZmluZCgoc3YpID0+IHN2LmRhdGEuc2xvdEluZGV4ID09PSBpZHggKyAxKTtcbiAgICAgICAgY29uc3QgYmFkUGFpciA9XG4gICAgICAgICAgbGVmdE9jYyAmJlxuICAgICAgICAgIHJpZ2h0T2NjICYmXG4gICAgICAgICAgbGVmdE9jYy5kYXRhLmN1cnJlbnRUaG91c2FuZHRocyA+IHJpZ2h0T2NjLmRhdGEuY3VycmVudFRob3VzYW5kdGhzO1xuXG4gICAgICAgIHRoaXMuc3RhdGljR2Z4LmxpbmVTdHlsZSgyLjUsIGJhZFBhaXIgPyAweGZmNWEzNiA6IDB4ZDRhODUzLCBiYWRQYWlyID8gMSA6IDAuNyk7XG4gICAgICAgIHRoaXMuc3RhdGljR2Z4LmxpbmVCZXR3ZWVuKG14ICsgNCwgbXkgLSA2LCBteCAtIDQsIG15KTtcbiAgICAgICAgdGhpcy5zdGF0aWNHZngubGluZUJldHdlZW4obXggLSA0LCBteSwgbXggKyA0LCBteSArIDYpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXJSb3VuZGluZ1NjYWxlTWFya2Vycyh0cmFja0xlZnQ6IG51bWJlciwgdHJhY2tXOiBudW1iZXIsIHRyYWNrWTogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKCF0aGlzLnB1enpsZSB8fCB0aGlzLnB1enpsZS5tb2RlICE9PSAncm91bmRpbmcnKSByZXR1cm47XG4gICAgY29uc3QgcnAgPSB0aGlzLnB1enpsZTtcbiAgICBjb25zdCB2YWwgPSBycC5jdXJyZW50VGhvdXNhbmR0aHMgLyAxMDAwO1xuICAgIGNvbnN0IG5vcm0gPSB0aGlzLnNjYWxlTW9kZWwudmFsdWVUb05vcm0odmFsKTtcblxuICAgIC8vIEhpZ2hsaWdodCByb3VuZGluZyBiZW5jaG1hcmsgaW50ZXJ2YWwgd2hlbiB2aXNpYmxlXG4gICAgY29uc3QgbG93ZXJOb3JtID0gdGhpcy5zY2FsZU1vZGVsLnZhbHVlVG9Ob3JtKHJwLmxvd2VyQmVuY2htYXJrVGhvdXNhbmR0aHMgLyAxMDAwKTtcbiAgICBjb25zdCB1cHBlck5vcm0gPSB0aGlzLnNjYWxlTW9kZWwudmFsdWVUb05vcm0ocnAudXBwZXJCZW5jaG1hcmtUaG91c2FuZHRocyAvIDEwMDApO1xuXG4gICAgaWYgKHVwcGVyTm9ybSA+PSAwICYmIGxvd2VyTm9ybSA8PSAxKSB7XG4gICAgICBjb25zdCBseCA9IHRyYWNrTGVmdCArIFBoYXNlci5NYXRoLkNsYW1wKGxvd2VyTm9ybSwgMCwgMSkgKiB0cmFja1c7XG4gICAgICBjb25zdCB1eCA9IHRyYWNrTGVmdCArIFBoYXNlci5NYXRoLkNsYW1wKHVwcGVyTm9ybSwgMCwgMSkgKiB0cmFja1c7XG4gICAgICB0aGlzLnNjYWxlR2Z4LmZpbGxTdHlsZSgweGQ0YTg1MywgMC4xNCk7XG4gICAgICB0aGlzLnNjYWxlR2Z4LmZpbGxSZWN0KGx4LCB0cmFja1kgLSAyMiwgTWF0aC5tYXgoNCwgdXggLSBseCksIDQ0KTtcblxuICAgICAgLy8gUHJlY2lzaW9uIExvdXBlIHVwZ3JhZGUgaGlnaGxpZ2h0cyB0aGUgd2lubmluZyBoYWxmIGluIGVtZXJhbGQhXG4gICAgICBpZiAodGhpcy5zYXZlRGF0YT8udXBncmFkZXMucHJlY2lzaW9uTG91cGUpIHtcbiAgICAgICAgY29uc3QgZXhwZWN0ZWQgPSByb3VuZFRob3VzYW5kdGhzVG9UYXJnZXQocnAuY3VycmVudFRob3VzYW5kdGhzLCBycC50YXJnZXRQbGFjZSk7XG4gICAgICAgIGNvbnN0IG1pZFggPSAobHggKyB1eCkgLyAyO1xuICAgICAgICB0aGlzLnNjYWxlR2Z4LmZpbGxTdHlsZSgweDJlZTU5ZCwgMC4xOCk7XG4gICAgICAgIGlmIChleHBlY3RlZCA9PT0gcnAubG93ZXJCZW5jaG1hcmtUaG91c2FuZHRocykge1xuICAgICAgICAgIHRoaXMuc2NhbGVHZnguZmlsbFJlY3QobHgsIHRyYWNrWSAtIDIyLCBNYXRoLm1heCgyLCBtaWRYIC0gbHgpLCA0NCk7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgdGhpcy5zY2FsZUdmeC5maWxsUmVjdChtaWRYLCB0cmFja1kgLSAyMiwgTWF0aC5tYXgoMiwgdXggLSBtaWRYKSwgNDQpO1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIC8vIEludGVyYWN0aXZlIHJ1YnkgYmVuY2htYXJrIHNvY2tldHMgb24gdGhlIHNjYWxlIHdoZW4gem9vbWVkIHRvIHRhcmdldCBwbGFjZVxuICAgICAgY29uc3QgcmVxdWlyZWRMZXZlbDogWm9vbUxldmVsID0gcnAudGFyZ2V0UGxhY2UgPT09ICd0ZW50aCcgPyAxIDogMjtcbiAgICAgIGlmICh0aGlzLnNjYWxlTW9kZWwubGV2ZWwgPj0gcmVxdWlyZWRMZXZlbCkge1xuICAgICAgICBbXG4gICAgICAgICAgeyBub3JtOiBsb3dlck5vcm0sIHg6IHRyYWNrTGVmdCArIGxvd2VyTm9ybSAqIHRyYWNrVyB9LFxuICAgICAgICAgIHsgbm9ybTogdXBwZXJOb3JtLCB4OiB0cmFja0xlZnQgKyB1cHBlck5vcm0gKiB0cmFja1cgfSxcbiAgICAgICAgXS5mb3JFYWNoKChiKSA9PiB7XG4gICAgICAgICAgaWYgKGIubm9ybSA+PSAtMC4wMSAmJiBiLm5vcm0gPD0gMS4wMSkge1xuICAgICAgICAgICAgdGhpcy5zY2FsZUdmeC5maWxsU3R5bGUoMHhkOTJiNGIsIDAuOTUpO1xuICAgICAgICAgICAgdGhpcy5zY2FsZUdmeC5maWxsQ2lyY2xlKGIueCwgdHJhY2tZLCA5KTtcbiAgICAgICAgICAgIHRoaXMuc2NhbGVHZngubGluZVN0eWxlKDIuMiwgMHhmMmNmN2UsIDEpO1xuICAgICAgICAgICAgdGhpcy5zY2FsZUdmeC5zdHJva2VDaXJjbGUoYi54LCB0cmFja1ksIDkpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVGFyZ2V0IG1lYXN1cmVtZW50IG9wdGljYWwgbmVlZGxlXG4gICAgaWYgKG5vcm0gPj0gLTAuMDEgJiYgbm9ybSA8PSAxLjAxKSB7XG4gICAgICBjb25zdCBteCA9IHRyYWNrTGVmdCArIFBoYXNlci5NYXRoLkNsYW1wKG5vcm0sIDAsIDEpICogdHJhY2tXO1xuICAgICAgY29uc3QgY29sID0gcnAuZHJpZnRpbmcgPyAweGY1OWUwYiA6IDB4NWVlYWQ0O1xuICAgICAgdGhpcy5zY2FsZUdmeC5saW5lU3R5bGUoMi44LCBjb2wsIDEpO1xuICAgICAgdGhpcy5zY2FsZUdmeC5saW5lQmV0d2VlbihteCwgdHJhY2tZIC0gMzQsIG14LCB0cmFja1kgKyAxNCk7XG4gICAgICB0aGlzLnNjYWxlR2Z4LmZpbGxTdHlsZShjb2wsIDEpO1xuICAgICAgdGhpcy5zY2FsZUdmeC5maWxsVHJpYW5nbGUobXgsIHRyYWNrWSAtIDEyLCBteCAtIDcsIHRyYWNrWSAtIDI4LCBteCArIDcsIHRyYWNrWSAtIDI4KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclJvdW5kaW5nV29ya3NwYWNlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5wdXp6bGUgfHwgdGhpcy5wdXp6bGUubW9kZSAhPT0gJ3JvdW5kaW5nJykgcmV0dXJuO1xuICAgIGNvbnN0IGNvbXBhY3QgPSB0aGlzLkggPCA1MDA7XG4gICAgY29uc3QgYXZhaWxUb3AgPSB0aGlzLnNjYWxlQm94LnkgKyB0aGlzLnNjYWxlQm94LmggKyAoY29tcGFjdCA/IDIyIDogMzApO1xuICAgIGNvbnN0IGNlbnRlclkgPSBhdmFpbFRvcCArICh0aGlzLkggLSBhdmFpbFRvcCkgKiAwLjQ2O1xuICAgIGNvbnN0IGNhcmRXID0gTWF0aC5taW4oNTYwLCB0aGlzLlcgLSAzNik7XG4gICAgY29uc3QgY2FyZEggPSBjb21wYWN0ID8gMTI0IDogMTc2O1xuXG4gICAgdGhpcy5zdGF0aWNHZnguZmlsbFN0eWxlKDB4MTMxYTIyLCAwLjk0KTtcbiAgICB0aGlzLnN0YXRpY0dmeC5maWxsUm91bmRlZFJlY3QodGhpcy5XIC8gMiAtIGNhcmRXIC8gMiwgY2VudGVyWSAtIGNhcmRIIC8gMiwgY2FyZFcsIGNhcmRILCAxNCk7XG4gICAgdGhpcy5zdGF0aWNHZngubGluZVN0eWxlKDEuOCwgdGhpcy5wdXp6bGUuZHJpZnRpbmcgPyAweGY1OWUwYiA6IDB4ZDRhODUzLCAwLjc4KTtcbiAgICB0aGlzLnN0YXRpY0dmeC5zdHJva2VSb3VuZGVkUmVjdCh0aGlzLlcgLyAyIC0gY2FyZFcgLyAyLCBjZW50ZXJZIC0gY2FyZEggLyAyLCBjYXJkVywgY2FyZEgsIDE0KTtcblxuICAgIC8vIERyYXcgdGhlIHR3byB0YWN0aWxlIGJlbmNobWFyayBzbmFwIHBsYXRlc1xuICAgIHRoaXMuYmVuY2htYXJrQnV0dG9ucy5mb3JFYWNoKChidG4pID0+IHtcbiAgICAgIHRoaXMuc3RhdGljR2Z4LmZpbGxTdHlsZSgweDFmMmIzOCwgMC45Nik7XG4gICAgICB0aGlzLnN0YXRpY0dmeC5maWxsUm91bmRlZFJlY3QoYnRuLngsIGJ0bi55LCBidG4udywgYnRuLmgsIDkpO1xuICAgICAgdGhpcy5zdGF0aWNHZngubGluZVN0eWxlKDIsIDB4ZDRhODUzLCAwLjkyKTtcbiAgICAgIHRoaXMuc3RhdGljR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KGJ0bi54LCBidG4ueSwgYnRuLncsIGJ0bi5oLCA5KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc3luY0JlbmNobWFya0J1dHRvbkxhYmVscygpO1xuICB9XG5cbiAgcHJpdmF0ZSBzeW5jQmVuY2htYXJrQnV0dG9uTGFiZWxzKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5yb3VuZGluZ0NvbnRhaW5lcikgcmV0dXJuO1xuICAgIHRoaXMuYmVuY2htYXJrQnV0dG9ucy5mb3JFYWNoKChidG4sIGlkeCkgPT4ge1xuICAgICAgY29uc3Qga2V5ID0gYGJlbmNoQnRuXyR7aWR4fWA7XG4gICAgICBsZXQgdHh0ID0gdGhpcy5yb3VuZGluZ0NvbnRhaW5lciEuZ2V0QnlOYW1lKGtleSkgYXMgUGhhc2VyLkdhbWVPYmplY3RzLlRleHQgfCBudWxsO1xuICAgICAgaWYgKCF0eHQpIHtcbiAgICAgICAgdHh0ID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dCgwLCAwLCBidG4ubGFiZWwsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgICAgICBmb250U2l6ZTogdGhpcy5IIDwgNTAwID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgICAgICBjb2xvcjogJyNmN2U2YmYnLFxuICAgICAgICAgIH0pXG4gICAgICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgICAgICAuc2V0TmFtZShrZXkpO1xuICAgICAgICB0aGlzLnJvdW5kaW5nQ29udGFpbmVyIS5hZGQodHh0KTtcbiAgICAgIH1cbiAgICAgIHR4dC5zZXRUZXh0KGJ0bi5sYWJlbCk7XG4gICAgICB0eHQuc2V0UG9zaXRpb24oXG4gICAgICAgIGJ0bi54ICsgYnRuLncgLyAyIC0gdGhpcy5yb3VuZGluZ0NvbnRhaW5lciEueCxcbiAgICAgICAgYnRuLnkgKyBidG4uaCAvIDIgLSB0aGlzLnJvdW5kaW5nQ29udGFpbmVyIS55LFxuICAgICAgKTtcbiAgICB9KTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gV0lORE9XLkdBTUUgREVCVUcgLyBQTEFZVEVTVCBIQU5ETEVcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4gIHByaXZhdGUgcmVnaXN0ZXJXaW5kb3dIYW5kbGUoKTogdm9pZCB7XG4gICAgY29uc3QgZ2V0U3RhdGUgPSAoKTogR2FtZVB1YmxpY1N0YXRlID0+ICh7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogTWF0aC5jZWlsKHRoaXMudGltZUxlZnQgLyAzMCksXG4gICAgICBzdGFnZTogdGhpcy5zdGFnZSxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBtYXhTdHJlYWs6IHRoaXMubWF4U3RyZWFrLFxuICAgICAgdGltZUxlZnQ6IE1hdGgucm91bmQodGhpcy50aW1lTGVmdCAqIDEwKSAvIDEwLFxuICAgICAgdG9rZW5zOiB0aGlzLnNhdmVEYXRhID8gdGhpcy5zYXZlRGF0YS50b2tlbnMgOiAwLFxuICAgICAgcnVuVG9rZW5zOiB0aGlzLnJ1blRva2VucyxcbiAgICAgIG1vZGVDaG9pY2U6IHRoaXMubW9kZUNob2ljZSxcbiAgICAgIGFjdGl2ZU1vZGU6IHRoaXMucHV6emxlID8gdGhpcy5wdXp6bGUubW9kZSA6ICdhc2NlbmRpbmcnLFxuICAgICAgem9vbUxldmVsOiB0aGlzLnNjYWxlTW9kZWwubGV2ZWwsXG4gICAgICB2aWV3TWluOiB0aGlzLnNjYWxlTW9kZWwudGFyZ2V0TWluLFxuICAgICAgdmlld01heDogdGhpcy5zY2FsZU1vZGVsLnRhcmdldE1heCxcbiAgICAgIHRoZXJtYWxUZW1wOiBNYXRoLnJvdW5kKHRoaXMudGhlcm1hbFRlbXAgKiAxMCkgLyAxMCxcbiAgICAgIHRoZXJtYWxBY3RpdmU6IHRoaXMudGhlcm1hbEFjdGl2ZSxcbiAgICAgIHVwZ3JhZGVzOiB0aGlzLnNhdmVEYXRhXG4gICAgICAgID8geyAuLi50aGlzLnNhdmVEYXRhLnVwZ3JhZGVzIH1cbiAgICAgICAgOiB7IHByZWNpc2lvbkxvdXBlOiBmYWxzZSwgdGhlcm1hbFN0YWJpbGl6ZXI6IGZhbHNlLCBjaHJvbm9tZXRlck1haW5zcHJpbmc6IGZhbHNlIH0sXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgbG91cGVab29tOiB0aGlzLnNjYWxlTW9kZWwubGV2ZWwsXG4gICAgICAgIHN0YWdlOiB0aGlzLnN0YWdlLFxuICAgICAgICBzdHJlYWs6IHRoaXMuc3RyZWFrLFxuICAgICAgfSxcbiAgICB9KTtcblxuICAgIHdpbmRvdy5nYW1lID0ge1xuICAgICAgZ2V0IHN0YXRlKCkge1xuICAgICAgICByZXR1cm4gZ2V0U3RhdGUoKTtcbiAgICAgIH0sXG4gICAgICBzaW06IChzZWNvbmRzOiBudW1iZXIpID0+IHtcbiAgICAgICAgY29uc3Qgc3RlcHMgPSBNYXRoLm1heCgxLCBNYXRoLnJvdW5kKHNlY29uZHMgKiA2MCkpO1xuICAgICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICAgIH1cbiAgICAgIH0sXG4gICAgICBwYXVzZTogKCkgPT4ge1xuICAgICAgICB0aGlzLnBhdXNlZCA9IHRydWU7XG4gICAgICB9LFxuICAgICAgcmVzdW1lOiAoKSA9PiB7XG4gICAgICAgIHRoaXMucGF1c2VkID0gZmFsc2U7XG4gICAgICB9LFxuICAgICAgc3RhcnRHYW1lOiAobW9kZT86IEdhbWVNb2RlQ2hvaWNlKSA9PiB7XG4gICAgICAgIHRoaXMuc3RhcnROZXdSdW4obW9kZSA/PyB0aGlzLm92ZXJsYXlzLmdldFNlbGVjdGVkTW9kZSgpKTtcbiAgICAgIH0sXG4gICAgICB6b29tSW46ICh0YXJnZXRWYWx1ZT86IG51bWJlcikgPT4ge1xuICAgICAgICB0aGlzLnNjYWxlTW9kZWwuem9vbUluKHRhcmdldFZhbHVlID8/IHRoaXMuZ2V0Rm9jdXNBbmNob3JWYWx1ZSgpKTtcbiAgICAgICAgdGhpcy5yZW5kZXJBbGxTdGF0aWNBbmRTY2FsZSgpO1xuICAgICAgfSxcbiAgICAgIHpvb21PdXQ6ICgpID0+IHtcbiAgICAgICAgdGhpcy5zY2FsZU1vZGVsLnpvb21PdXQoKTtcbiAgICAgICAgdGhpcy5yZW5kZXJBbGxTdGF0aWNBbmRTY2FsZSgpO1xuICAgICAgfSxcbiAgICAgIHNldFpvb21MZXZlbDogKGxldmVsOiBab29tTGV2ZWwsIGFuY2hvclZhbHVlPzogbnVtYmVyKSA9PiB7XG4gICAgICAgIHRoaXMuc2NhbGVNb2RlbC5zZXRMZXZlbChsZXZlbCwgYW5jaG9yVmFsdWUgPz8gdGhpcy5nZXRGb2N1c0FuY2hvclZhbHVlKCksIHRydWUpO1xuICAgICAgICB0aGlzLnJlbmRlckFsbFN0YXRpY0FuZFNjYWxlKCk7XG4gICAgICB9LFxuICAgIH07XG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCBjbGFzcyBIb3JvbG9neUF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgYmdtTG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHRpY2tQaGFzZSA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgdGhpcy5tYW5hZ2VyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdkZWNpbWFsX3ZhdWx0X211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogMzUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmJnbUxvYWRlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCByZXMgPSBhd2FpdCB0aGlzLm1hbmFnZXIubG9hZCh7XG4gICAgICAgIGJnbTogJ2Fzc2V0cy9hdWRpby9ob3JvbG9neV9iZ20ubXAzJyxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5iZ21Mb2FkZWQgPSByZXMubG9hZGVkLmluY2x1ZGVzKCdiZ20nKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIHRoaXMuYmdtTG9hZGVkID0gZmFsc2U7XG4gICAgfVxuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICh0aGlzLmJnbUxvYWRlZCAmJiAhdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDY1MCB9KTtcbiAgICB9XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgY29uc3QgbmV4dCA9IHRoaXMubWFuYWdlci50b2dnbGVNdXRlKCk7XG4gICAgaWYgKCFuZXh0ICYmIHRoaXMuYmdtTG9hZGVkICYmICF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1hbmFnZXIucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNDAwIH0pO1xuICAgIH1cbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIC8qKiBTb2Z0IG1lY2hhbmljYWwgcG9ja2V0LXdhdGNoIGVzY2FwZW1lbnQgdGljay10b2NrICovXG4gIHBsYXlUaWNrKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgY29uc3QgZmlsdGVyID0gY3R4LmNyZWF0ZUJpcXVhZEZpbHRlcigpO1xuXG4gICAgY29uc3QgZnJlcSA9IHRoaXMudGlja1BoYXNlICUgMiA9PT0gMCA/IDIyNTAgOiAxODgwO1xuICAgIHRoaXMudGlja1BoYXNlKys7XG5cbiAgICBvc2MudHlwZSA9ICd0cmlhbmdsZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSg1MjAsIG5vdyArIDAuMDIyKTtcblxuICAgIGZpbHRlci50eXBlID0gJ2JhbmRwYXNzJztcbiAgICBmaWx0ZXIuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDI0MDAsIG5vdyk7XG4gICAgZmlsdGVyLlEuc2V0VmFsdWVBdFRpbWUoMy4yLCBub3cpO1xuXG4gICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgbm93KTtcbiAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4wNywgbm93ICsgMC4wMDIpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgMC4wMjYpO1xuXG4gICAgb3NjLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcblxuICAgIG9zYy5zdGFydChub3cpO1xuICAgIG9zYy5zdG9wKG5vdyArIDAuMDMpO1xuICB9XG5cbiAgLyoqIENyaXNwIGJyYXNzIGdlYXIgcmF0Y2hldCBjbGljayBmb3IgVUksIGRyYWdnaW5nLCBvciB6b29taW5nICovXG4gIHBsYXlHZWFyQ2xpY2socGl0Y2hTY2FsZSA9IDEuMCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG5cbiAgICBvc2MudHlwZSA9ICdzaW5lJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDExODAgKiBwaXRjaFNjYWxlLCBub3cpO1xuICAgIG9zYy5mcmVxdWVuY3kuZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgzODAgKiBwaXRjaFNjYWxlLCBub3cgKyAwLjA0NSk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjE4LCBub3cgKyAwLjAwMyk7XG4gICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCBub3cgKyAwLjA1Mik7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjA1Nik7XG4gIH1cblxuICAvKiogU2F0aXNmeWluZyBwcmVjaXNpb24gZ2Vhci1sb2NrIGNoaW1lICsgaGFybW9uaWMgcGluZyAqL1xuICBwbGF5TG9ja0NoaW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG5vdGVzID0gWzg4MCwgMTMxOC41LCAxNzYwXTtcbiAgICBub3Rlcy5mb3JFYWNoKChmcmVxLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IG9zYyA9IGN0eC5jcmVhdGVPc2NpbGxhdG9yKCk7XG4gICAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGNvbnN0IHQgPSBub3cgKyBpZHggKiAwLjA0NTtcbiAgICAgIG9zYy50eXBlID0gaWR4ID09PSAwID8gJ3RyaWFuZ2xlJyA6ICdzaW5lJztcbiAgICAgIG9zYy5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoZnJlcSwgdCk7XG5cbiAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIHQpO1xuICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKGlkeCA9PT0gMCA/IDAuMjIgOiAwLjE0LCB0ICsgMC4wMDgpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCB0ICsgMC4zNik7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC4zOCk7XG4gICAgfSk7XG4gIH1cblxuICAvKiogTWVjaGFuaWNhbCBncmluZGluZyBidXp6IHdoZW4gZ2VhcnMgYXJlIG91dCBvZiBhc2NlbmRpbmcgb3JkZXIgKi9cbiAgcGxheUdyaW5kKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IG9zYzEgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IG9zYzIgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGZpbHRlciA9IGN0eC5jcmVhdGVCaXF1YWRGaWx0ZXIoKTtcbiAgICBjb25zdCBnYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcblxuICAgIG9zYzEudHlwZSA9ICdzYXd0b290aCc7XG4gICAgb3NjMi50eXBlID0gJ3NxdWFyZSc7XG4gICAgb3NjMS5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTEyLCBub3cpO1xuICAgIG9zYzEuZnJlcXVlbmN5LmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDg0LCBub3cgKyAwLjIyKTtcbiAgICBvc2MyLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSgxNDcsIG5vdyk7XG4gICAgb3NjMi5mcmVxdWVuY3kubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoOTgsIG5vdyArIDAuMjIpO1xuXG4gICAgZmlsdGVyLnR5cGUgPSAnYmFuZHBhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoNjIwLCBub3cpO1xuICAgIGZpbHRlci5RLnNldFZhbHVlQXRUaW1lKDIuMCwgbm93KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMTYsIG5vdyArIDAuMDE1KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIDAuMjQpO1xuXG4gICAgb3NjMS5jb25uZWN0KGZpbHRlcik7XG4gICAgb3NjMi5jb25uZWN0KGZpbHRlcik7XG4gICAgZmlsdGVyLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG5cbiAgICBvc2MxLnN0YXJ0KG5vdyk7XG4gICAgb3NjMi5zdGFydChub3cpO1xuICAgIG9zYzEuc3RvcChub3cgKyAwLjI1KTtcbiAgICBvc2MyLnN0b3Aobm93ICsgMC4yNSk7XG4gIH1cblxuICAvKiogR2VudGxlIHNwcmluZyByZWNvaWwgb24gd3Jvbmcgcm91bmRpbmcgYmVuY2htYXJrICovXG4gIHBsYXlFcnJvclJlY29pbCgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhb3V0IHx8IHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBvc2MgPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIG9zYy50eXBlID0gJ3RyaWFuZ2xlJztcbiAgICBvc2MuZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDI2MCwgbm93KTtcbiAgICBvc2MuZnJlcXVlbmN5LmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMTI1LCBub3cgKyAwLjE2KTtcblxuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyk7XG4gICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAuMiwgbm93ICsgMC4wMDgpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAwMSwgbm93ICsgMC4xOCk7XG5cbiAgICBvc2MuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBvc2Muc3RhcnQobm93KTtcbiAgICBvc2Muc3RvcChub3cgKyAwLjE5KTtcbiAgfVxuXG4gIC8qKiBQcmVjaXNpb24gYm9udXMgLyBzdGFnZSBjbGVhcmVkIFdlc3RtaW5zdGVyLXN0eWxlIGNoaW1lICovXG4gIHBsYXlCb251c0NoaW1lKCk6IHZvaWQge1xuICAgIGNvbnN0IGN0eCA9IHRoaXMubWFuYWdlci5jb250ZXh0O1xuICAgIGNvbnN0IG91dCA9IHRoaXMubWFuYWdlci5zZnhHYWluO1xuICAgIGlmICghY3R4IHx8ICFvdXQgfHwgdGhpcy5tYW5hZ2VyLmlzTXV0ZWQoKSkgcmV0dXJuO1xuXG4gICAgY29uc3Qgbm93ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgIGNvbnN0IGNob3JkID0gWzUyMy4yNSwgNjU5LjI1LCA3ODMuOTksIDEwNDYuNV07XG4gICAgY2hvcmQuZm9yRWFjaCgoZnJlcSwgaSkgPT4ge1xuICAgICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdCA9IG5vdyArIGkgKiAwLjA2NTtcbiAgICAgIG9zYy50eXBlID0gJ3NpbmUnO1xuICAgICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZShmcmVxLCB0KTtcblxuICAgICAgZ2Fpbi5nYWluLnNldFZhbHVlQXRUaW1lKDAuMDAwMSwgdCk7XG4gICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUoMC4xNiwgdCArIDAuMDEpO1xuICAgICAgZ2Fpbi5nYWluLmV4cG9uZW50aWFsUmFtcFRvVmFsdWVBdFRpbWUoMC4wMDAxLCB0ICsgMC40OCk7XG5cbiAgICAgIG9zYy5jb25uZWN0KGdhaW4pO1xuICAgICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgICBvc2Muc3RhcnQodCk7XG4gICAgICBvc2Muc3RvcCh0ICsgMC41KTtcbiAgICB9KTtcbiAgfVxuXG4gIC8qKiBUaGVybWFsIGRyaWZ0IHNoaW1tZXIgd2FybmluZyAqL1xuICBwbGF5VGhlcm1hbFdhcm4oKTogdm9pZCB7XG4gICAgY29uc3QgY3R4ID0gdGhpcy5tYW5hZ2VyLmNvbnRleHQ7XG4gICAgY29uc3Qgb3V0ID0gdGhpcy5tYW5hZ2VyLnNmeEdhaW47XG4gICAgaWYgKCFjdHggfHwgIW91dCB8fCB0aGlzLm1hbmFnZXIuaXNNdXRlZCgpKSByZXR1cm47XG5cbiAgICBjb25zdCBub3cgPSBjdHguY3VycmVudFRpbWU7XG4gICAgY29uc3Qgb3NjID0gY3R4LmNyZWF0ZU9zY2lsbGF0b3IoKTtcbiAgICBjb25zdCBsZm8gPSBjdHguY3JlYXRlT3NjaWxsYXRvcigpO1xuICAgIGNvbnN0IGxmb0dhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuXG4gICAgb3NjLnR5cGUgPSAnc2luZSc7XG4gICAgb3NjLmZyZXF1ZW5jeS5zZXRWYWx1ZUF0VGltZSg1NDAsIG5vdyk7XG4gICAgb3NjLmZyZXF1ZW5jeS5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSg2MTAsIG5vdyArIDAuMyk7XG5cbiAgICBsZm8uZnJlcXVlbmN5LnNldFZhbHVlQXRUaW1lKDE4LCBub3cpO1xuICAgIGxmb0dhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgyNCwgbm93KTtcbiAgICBsZm8uY29ubmVjdChsZm9HYWluKTtcbiAgICBsZm9HYWluLmNvbm5lY3Qob3NjLmZyZXF1ZW5jeSk7XG5cbiAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWUoMC4wMDAxLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLjExLCBub3cgKyAwLjA1KTtcbiAgICBnYWluLmdhaW4uZXhwb25lbnRpYWxSYW1wVG9WYWx1ZUF0VGltZSgwLjAwMDEsIG5vdyArIDAuMzQpO1xuXG4gICAgb3NjLmNvbm5lY3QoZ2Fpbik7XG4gICAgZ2Fpbi5jb25uZWN0KG91dCk7XG4gICAgb3NjLnN0YXJ0KG5vdyk7XG4gICAgbGZvLnN0YXJ0KG5vdyk7XG4gICAgb3NjLnN0b3Aobm93ICsgMC4zNik7XG4gICAgbGZvLnN0b3Aobm93ICsgMC4zNik7XG4gIH1cblxuICAvKiogQ29vbCB2ZW50IHN0YWJpbGl6YXRpb24gaGlzcyArIGNoaW1lICovXG4gIHBsYXlDb29sVmVudCgpOiB2b2lkIHtcbiAgICBjb25zdCBjdHggPSB0aGlzLm1hbmFnZXIuY29udGV4dDtcbiAgICBjb25zdCBvdXQgPSB0aGlzLm1hbmFnZXIuc2Z4R2FpbjtcbiAgICBpZiAoIWN0eCB8fCAhb3V0IHx8IHRoaXMubWFuYWdlci5pc011dGVkKCkpIHJldHVybjtcblxuICAgIGNvbnN0IG5vdyA9IGN0eC5jdXJyZW50VGltZTtcbiAgICBjb25zdCBidWZmZXJTaXplID0gTWF0aC5mbG9vcihjdHguc2FtcGxlUmF0ZSAqIDAuMTgpO1xuICAgIGNvbnN0IGJ1ZmZlciA9IGN0eC5jcmVhdGVCdWZmZXIoMSwgYnVmZmVyU2l6ZSwgY3R4LnNhbXBsZVJhdGUpO1xuICAgIGNvbnN0IGRhdGEgPSBidWZmZXIuZ2V0Q2hhbm5lbERhdGEoMCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBidWZmZXJTaXplOyBpKyspIHtcbiAgICAgIGRhdGFbaV0gPSAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqICgxIC0gaSAvIGJ1ZmZlclNpemUpO1xuICAgIH1cblxuICAgIGNvbnN0IG5vaXNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgIG5vaXNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICBjb25zdCBmaWx0ZXIgPSBjdHguY3JlYXRlQmlxdWFkRmlsdGVyKCk7XG4gICAgZmlsdGVyLnR5cGUgPSAnaGlnaHBhc3MnO1xuICAgIGZpbHRlci5mcmVxdWVuY3kuc2V0VmFsdWVBdFRpbWUoMTgwMCwgbm93KTtcblxuICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZSgwLjEyLCBub3cpO1xuICAgIGdhaW4uZ2Fpbi5leHBvbmVudGlhbFJhbXBUb1ZhbHVlQXRUaW1lKDAuMDAxLCBub3cgKyAwLjE4KTtcblxuICAgIG5vaXNlLmNvbm5lY3QoZmlsdGVyKTtcbiAgICBmaWx0ZXIuY29ubmVjdChnYWluKTtcbiAgICBnYWluLmNvbm5lY3Qob3V0KTtcbiAgICBub2lzZS5zdGFydChub3cpO1xuXG4gICAgdGhpcy5wbGF5R2VhckNsaWNrKDEuNDUpO1xuICB9XG5cbiAgcGxheVVwZ3JhZGVVbmxvY2soKTogdm9pZCB7XG4gICAgdGhpcy5wbGF5Qm9udXNDaGltZSgpO1xuICB9XG5cbiAgZGlzcG9zZSgpOiB2b2lkIHtcbiAgICB0aGlzLm1hbmFnZXIuZGlzcG9zZSgpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUge1xuICBBc2NlbmRpbmdQdXp6bGUsXG4gIENhbGlicmF0aW9uTW9kZSxcbiAgQ2FsaWJyYXRpb25QdXp6bGUsXG4gIEdhbWVNb2RlQ2hvaWNlLFxuICBSb3VuZGluZ1B1enpsZSxcbiAgUm91bmRpbmdUYXJnZXQsXG4gIFNwcmluZ0NvbXBvbmVudCxcbiAgWm9vbUxldmVsLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbmNvbnN0IFNQUklURV9DWUNMRTogQXJyYXk8J2JyYXNzX2dlYXInIHwgJ3N0ZWVsX2dlYXInIHwgJ2JhbGFuY2Vfc3ByaW5nJz4gPSBbXG4gICdicmFzc19nZWFyJyxcbiAgJ3N0ZWVsX2dlYXInLFxuICAnYmFsYW5jZV9zcHJpbmcnLFxuXTtcblxuLyoqIEZvcm1hdCBhbiBpbnRlZ2VyIHRob3VzYW5kdGhzIHZhbHVlIGludG8gYSBjcmlzcCBkZWNpbWFsIHN0cmluZy4gKi9cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRUaG91c2FuZHRocyh0aG91c2FuZHRoczogbnVtYmVyLCBtaW5EZWNpbWFscyA9IDEpOiBzdHJpbmcge1xuICBjb25zdCBzYWZlID0gTWF0aC5yb3VuZCh0aG91c2FuZHRocyk7XG4gIGNvbnN0IHdob2xlID0gTWF0aC5mbG9vcihzYWZlIC8gMTAwMCk7XG4gIGNvbnN0IHJlbSA9IE1hdGguYWJzKHNhZmUgJSAxMDAwKTtcbiAgY29uc3QgZnJhYzMgPSBTdHJpbmcocmVtKS5wYWRTdGFydCgzLCAnMCcpO1xuICBpZiAobWluRGVjaW1hbHMgPj0gMykge1xuICAgIHJldHVybiBgJHt3aG9sZX0uJHtmcmFjM31gO1xuICB9XG4gIC8vIFRyaW0gdHJhaWxpbmcgemVyb3MgZG93biB0byBtaW5EZWNpbWFsc1xuICBsZXQgdHJpbW1lZCA9IGZyYWMzLnJlcGxhY2UoLzArJC8sICcnKTtcbiAgd2hpbGUgKHRyaW1tZWQubGVuZ3RoIDwgbWluRGVjaW1hbHMpIHtcbiAgICB0cmltbWVkICs9ICcwJztcbiAgfVxuICByZXR1cm4gYCR7d2hvbGV9LiR7dHJpbW1lZH1gO1xufVxuXG4vKiogRm9ybWF0IGEgbnVtYmVyIGxpbmUgdGljayBsYWJlbCBjbGVhbmx5IGZvciBhIGdpdmVuIHpvb20gbGV2ZWwuICovXG5leHBvcnQgZnVuY3Rpb24gZm9ybWF0VGlja0xhYmVsKHZhbHVlOiBudW1iZXIsIHpvb21MZXZlbDogWm9vbUxldmVsKTogc3RyaW5nIHtcbiAgY29uc3QgdGhvdXNhbmR0aHMgPSBNYXRoLnJvdW5kKHZhbHVlICogMTAwMCk7XG4gIGlmICh6b29tTGV2ZWwgPT09IDApIHtcbiAgICByZXR1cm4gYCR7TWF0aC5yb3VuZCh0aG91c2FuZHRocyAvIDEwMDApfWA7XG4gIH1cbiAgcmV0dXJuIGZvcm1hdFRob3VzYW5kdGhzKHRob3VzYW5kdGhzLCB6b29tTGV2ZWwpO1xufVxuXG4vKiogUm91bmQgYW4gaW50ZWdlciB0aG91c2FuZHRocyB2YWx1ZSB0byB0aGUgbmVhcmVzdCB0ZW50aCAobXVsdGlwbGUgb2YgMTAwKSBvciBodW5kcmVkdGggKG11bHRpcGxlIG9mIDEwKS4gKi9cbmV4cG9ydCBmdW5jdGlvbiByb3VuZFRob3VzYW5kdGhzVG9UYXJnZXQodGhvdXNhbmR0aHM6IG51bWJlciwgdGFyZ2V0OiBSb3VuZGluZ1RhcmdldCk6IG51bWJlciB7XG4gIGNvbnN0IHVuaXQgPSB0YXJnZXQgPT09ICd0ZW50aCcgPyAxMDAgOiAxMDtcbiAgY29uc3QgcmVtYWluZGVyID0gdGhvdXNhbmR0aHMgJSB1bml0O1xuICBjb25zdCBsb3dlciA9IHRob3VzYW5kdGhzIC0gcmVtYWluZGVyO1xuICAvLyBTdGFuZGFyZCBHcmFkZSA1IGhhbGYtdXAgcm91bmRpbmcgKD49IDUgaW4gdGhlIGRlY2lkaW5nIHBsYWNlIHJvdW5kcyB1cClcbiAgaWYgKHJlbWFpbmRlciAqIDIgPj0gdW5pdCkge1xuICAgIHJldHVybiBsb3dlciArIHVuaXQ7XG4gIH1cbiAgcmV0dXJuIGxvd2VyO1xufVxuXG4vKiogUmV0dXJuIGxvd2VyIGFuZCB1cHBlciBiZW5jaG1hcmsgYm91bmRzIGluIHRob3VzYW5kdGhzIGZvciBhIHZhbHVlIGFuZCB0YXJnZXQgcGxhY2UuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0Um91bmRpbmdCb3VuZHMoXG4gIHRob3VzYW5kdGhzOiBudW1iZXIsXG4gIHRhcmdldDogUm91bmRpbmdUYXJnZXQsXG4pOiB7IGxvd2VyOiBudW1iZXI7IHVwcGVyOiBudW1iZXIgfSB7XG4gIGNvbnN0IHVuaXQgPSB0YXJnZXQgPT09ICd0ZW50aCcgPyAxMDAgOiAxMDtcbiAgY29uc3QgbG93ZXIgPSBNYXRoLmZsb29yKHRob3VzYW5kdGhzIC8gdW5pdCkgKiB1bml0O1xuICByZXR1cm4geyBsb3dlciwgdXBwZXI6IGxvd2VyICsgdW5pdCB9O1xufVxuXG4vKiogRXhwbGFpbiB3aHkgYSByb3VuZGluZyBhbnN3ZXIgaXMgY29ycmVjdCAoR3JhZGUgNSBwbGFjZS12YWx1ZSBmZWVkYmFjaykuICovXG5leHBvcnQgZnVuY3Rpb24gZ2V0Um91bmRpbmdFeHBsYW5hdGlvbih0aG91c2FuZHRoczogbnVtYmVyLCB0YXJnZXQ6IFJvdW5kaW5nVGFyZ2V0KTogc3RyaW5nIHtcbiAgY29uc3Qgcm91bmRlZCA9IHJvdW5kVGhvdXNhbmR0aHNUb1RhcmdldCh0aG91c2FuZHRocywgdGFyZ2V0KTtcbiAgY29uc3QgeyBsb3dlciB9ID0gZ2V0Um91bmRpbmdCb3VuZHModGhvdXNhbmR0aHMsIHRhcmdldCk7XG4gIGNvbnN0IGRlY2lkaW5nRGlnaXQgPVxuICAgIHRhcmdldCA9PT0gJ3RlbnRoJ1xuICAgICAgPyBNYXRoLmZsb29yKCh0aG91c2FuZHRocyAlIDEwMCkgLyAxMCkgLy8gaHVuZHJlZHRocyBkaWdpdFxuICAgICAgOiB0aG91c2FuZHRocyAlIDEwOyAvLyB0aG91c2FuZHRocyBkaWdpdFxuICBjb25zdCBwbGFjZU5hbWUgPSB0YXJnZXQgPT09ICd0ZW50aCcgPyAnaHVuZHJlZHRocycgOiAndGhvdXNhbmR0aHMnO1xuICBjb25zdCBkaXIgPSByb3VuZGVkID4gbG93ZXIgPyAnVVAnIDogJ0RPV04nO1xuICBjb25zdCBjbXAgPSBkZWNpZGluZ0RpZ2l0ID49IDUgPyAnXHUyMjY1IDUnIDogJzwgNSc7XG4gIGNvbnN0IGZvcm1hdHRlZFRhcmdldCA9IGZvcm1hdFRob3VzYW5kdGhzKHJvdW5kZWQsIHRhcmdldCA9PT0gJ3RlbnRoJyA/IDEgOiAyKTtcbiAgcmV0dXJuIGBDaGVjayB0aGUgJHtwbGFjZU5hbWV9IGRpZ2l0ICgke2RlY2lkaW5nRGlnaXR9KTogJHtkZWNpZGluZ0RpZ2l0fSAke2NtcH0sIHNvIHJvdW5kICR7ZGlyfSB0byAke2Zvcm1hdHRlZFRhcmdldH0uYDtcbn1cblxuZnVuY3Rpb24gcmFuZEludChtaW46IG51bWJlciwgbWF4OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5mbG9vcihNYXRoLnJhbmRvbSgpICogKG1heCAtIG1pbiArIDEpKSArIG1pbjtcbn1cblxuZnVuY3Rpb24gc2h1ZmZsZTxUPihhcnI6IFRbXSk6IFRbXSB7XG4gIGNvbnN0IGNvcHkgPSBbLi4uYXJyXTtcbiAgZm9yIChsZXQgaSA9IGNvcHkubGVuZ3RoIC0gMTsgaSA+IDA7IGktLSkge1xuICAgIGNvbnN0IGogPSBNYXRoLmZsb29yKE1hdGgucmFuZG9tKCkgKiAoaSArIDEpKTtcbiAgICBbY29weVtpXSwgY29weVtqXV0gPSBbY29weVtqXSwgY29weVtpXV07XG4gIH1cbiAgcmV0dXJuIGNvcHk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBjaG9vc2VNb2RlRm9yU3RhZ2Uoc3RhZ2U6IG51bWJlciwgY2hvaWNlOiBHYW1lTW9kZUNob2ljZSk6IENhbGlicmF0aW9uTW9kZSB7XG4gIGlmIChjaG9pY2UgPT09ICdhc2NlbmRpbmcnKSByZXR1cm4gJ2FzY2VuZGluZyc7XG4gIGlmIChjaG9pY2UgPT09ICdyb3VuZGluZycpIHJldHVybiAncm91bmRpbmcnO1xuICAvLyBDYXJlZXIgbW9kZSBhbHRlcm5hdGVzIGNsZWFubHksIHN0YXJ0aW5nIHdpdGggQXNjZW5kaW5nIE9yZGVyIG9uIFN0YWdlIDFcbiAgcmV0dXJuIHN0YWdlICUgMiA9PT0gMSA/ICdhc2NlbmRpbmcnIDogJ3JvdW5kaW5nJztcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdlbmVyYXRlUHV6emxlKHN0YWdlOiBudW1iZXIsIGNob2ljZTogR2FtZU1vZGVDaG9pY2UpOiBDYWxpYnJhdGlvblB1enpsZSB7XG4gIGNvbnN0IG1vZGUgPSBjaG9vc2VNb2RlRm9yU3RhZ2Uoc3RhZ2UsIGNob2ljZSk7XG4gIHJldHVybiBtb2RlID09PSAnYXNjZW5kaW5nJyA/IGdlbmVyYXRlQXNjZW5kaW5nUHV6emxlKHN0YWdlKSA6IGdlbmVyYXRlUm91bmRpbmdQdXp6bGUoc3RhZ2UpO1xufVxuXG5mdW5jdGlvbiBnZW5lcmF0ZUFzY2VuZGluZ1B1enpsZShzdGFnZTogbnVtYmVyKTogQXNjZW5kaW5nUHV6emxlIHtcbiAgY29uc3Qgd2hvbGUgPSByYW5kSW50KDEsIDgpO1xuICBjb25zdCBjb3VudCA9IHN0YWdlID09PSAxID8gMyA6IHN0YWdlIDw9IDMgPyA0IDogNTtcbiAgY29uc3QgdmFsdWVzID0gbmV3IFNldDxudW1iZXI+KCk7XG5cbiAgbGV0IHJlY29tbWVuZGVkWm9vbTogWm9vbUxldmVsID0gMTtcblxuICBpZiAoc3RhZ2UgPT09IDEpIHtcbiAgICAvLyBUZW50aHMgJiBodW5kcmVkdGhzIHdpdGhpbiB0aGUgc2FtZSB3aG9sZSAoZS5nLiwgMi40LCAyLjA0LCAyLjQ1KVxuICAgIGNvbnN0IHQgPSByYW5kSW50KDEsIDcpO1xuICAgIHZhbHVlcy5hZGQod2hvbGUgKiAxMDAwICsgdCAqIDEwMCk7IC8vIGUuZy4gMi40XG4gICAgdmFsdWVzLmFkZCh3aG9sZSAqIDEwMDAgKyB0ICogMTApOyAvLyBlLmcuIDIuMDRcbiAgICB2YWx1ZXMuYWRkKHdob2xlICogMTAwMCArIHQgKiAxMDAgKyByYW5kSW50KDIsIDgpICogMTApOyAvLyBlLmcuIDIuNDVcbiAgICByZWNvbW1lbmRlZFpvb20gPSAxO1xuICB9IGVsc2UgaWYgKHN0YWdlIDw9IDMpIHtcbiAgICAvLyBIdW5kcmVkdGhzICYgdGhvdXNhbmR0aHMgd2l0aGluIGEgc2luZ2xlIHRlbnRoIChlLmcuLCA0LjMwNSwgNC4zMiwgNC4zMTIsIDQuMzE5KVxuICAgIGNvbnN0IHRlbnRoID0gcmFuZEludCgxLCA4KTtcbiAgICBjb25zdCBiYXNlID0gd2hvbGUgKiAxMDAwICsgdGVudGggKiAxMDA7XG4gICAgY29uc3QgaCA9IHJhbmRJbnQoMSwgNik7XG4gICAgdmFsdWVzLmFkZChiYXNlICsgaCAqIDEwICsgcmFuZEludCgxLCA5KSk7IC8vIGUuZy4gNC4zMTJcbiAgICB2YWx1ZXMuYWRkKGJhc2UgKyAoaCArIDEpICogMTApOyAvLyBlLmcuIDQuMzIgKGNsYXNzaWMgbWlzY29uY2VwdGlvbiB2cyA0LjMxOSlcbiAgICB2YWx1ZXMuYWRkKGJhc2UgKyByYW5kSW50KDEsIDkpKTsgLy8gZS5nLiA0LjMwNVxuICAgIHdoaWxlICh2YWx1ZXMuc2l6ZSA8IGNvdW50KSB7XG4gICAgICB2YWx1ZXMuYWRkKGJhc2UgKyByYW5kSW50KDEsIDk1KSk7XG4gICAgfVxuICAgIHJlY29tbWVuZGVkWm9vbSA9IDI7XG4gIH0gZWxzZSB7XG4gICAgLy8gVGlnaHQgdGhvdXNhbmR0aHMgY2x1c3RlciB3aXRoaW4gYSBuYXJyb3cgaHVuZHJlZHRocyBiYW5kIVxuICAgIGNvbnN0IHRlbnRoID0gcmFuZEludCgxLCA4KTtcbiAgICBjb25zdCBodW5kcmVkdGggPSByYW5kSW50KDEsIDcpO1xuICAgIGNvbnN0IGJhc2UgPSB3aG9sZSAqIDEwMDAgKyB0ZW50aCAqIDEwMCArIGh1bmRyZWR0aCAqIDEwO1xuICAgIC8vIEluY2x1ZGUgb25lIGNsZWFuIGh1bmRyZWR0aCArIHNldmVyYWwgdGhvdXNhbmR0aHMgbmVhciBpdFxuICAgIHZhbHVlcy5hZGQoYmFzZSArIDEwKTsgLy8gZS5nLiwgNS40M1xuICAgIHZhbHVlcy5hZGQoYmFzZSArIHJhbmRJbnQoMSwgNCkpO1xuICAgIHZhbHVlcy5hZGQoYmFzZSArIHJhbmRJbnQoNSwgOSkpO1xuICAgIHdoaWxlICh2YWx1ZXMuc2l6ZSA8IGNvdW50KSB7XG4gICAgICB2YWx1ZXMuYWRkKGJhc2UgKyByYW5kSW50KDExLCAyOCkpO1xuICAgIH1cbiAgICByZWNvbW1lbmRlZFpvb20gPSAzO1xuICB9XG5cbiAgY29uc3Qgc2h1ZmZsZWRWYWxzID0gc2h1ZmZsZShBcnJheS5mcm9tKHZhbHVlcykpLnNsaWNlKDAsIGNvdW50KTtcblxuICBjb25zdCBzcHJpbmdzOiBTcHJpbmdDb21wb25lbnRbXSA9IHNodWZmbGVkVmFscy5tYXAoKHZhbCwgaWR4KSA9PiB7XG4gICAgLy8gRGV0ZXJtaW5lIG5hdHVyYWwgZGlzcGxheSBwcmVjaXNpb24gKGF2b2lkIGhpZGluZyBub24temVybyBkaWdpdHMpXG4gICAgY29uc3QgaGFzVGhvdXNhbmR0aHMgPSB2YWwgJSAxMCAhPT0gMDtcbiAgICBjb25zdCBoYXNIdW5kcmVkdGhzID0gdmFsICUgMTAwICE9PSAwO1xuICAgIGNvbnN0IGRpc3BsYXlEZWNpbWFscyA9IGhhc1Rob3VzYW5kdGhzID8gMyA6IGhhc0h1bmRyZWR0aHMgPyAyIDogMTtcbiAgICByZXR1cm4ge1xuICAgICAgaWQ6IGBzcHJpbmdfJHtzdGFnZX1fJHtpZHh9YCxcbiAgICAgIGJhc2VUaG91c2FuZHRoczogdmFsLFxuICAgICAgY3VycmVudFRob3VzYW5kdGhzOiB2YWwsXG4gICAgICBkaXNwbGF5RGVjaW1hbHMsXG4gICAgICBzcHJpdGVLZXk6IFNQUklURV9DWUNMRVtpZHggJSBTUFJJVEVfQ1lDTEUubGVuZ3RoXSxcbiAgICAgIHNsb3RJbmRleDogbnVsbCxcbiAgICAgIGRyaWZ0aW5nOiBmYWxzZSxcbiAgICAgIGRyaWZ0RGlyZWN0aW9uOiBNYXRoLnJhbmRvbSgpIDwgMC41ID8gMSA6IC0xLFxuICAgICAgZHJpZnRQcm9ncmVzczogMCxcbiAgICAgIGxvY2tlZDogZmFsc2UsXG4gICAgfTtcbiAgfSk7XG5cbiAgcmV0dXJuIHtcbiAgICBtb2RlOiAnYXNjZW5kaW5nJyxcbiAgICBzdGFnZSxcbiAgICBwcm9tcHRUaXRsZTogYFNUQUdFICR7c3RhZ2V9IFx1MjAyMiBBU0NFTkRJTkcgT1JERVIgQ0FMSUJSQVRJT05gLFxuICAgIHByb21wdEhpbnQ6ICdTbG90IGFsbCBzcHJpbmdzIGZyb20gU01BTExFU1QgKGxlZnQpIHRvIExBUkdFU1QgKHJpZ2h0KS4gWm9vbSB0aGUgc2NhbGUgdG8gY29tcGFyZSB0aG91c2FuZHRocyEnLFxuICAgIGZvY3VzV2hvbGU6IHdob2xlLFxuICAgIHJlY29tbWVuZGVkWm9vbSxcbiAgICBzcHJpbmdzLFxuICB9O1xufVxuXG5mdW5jdGlvbiBnZW5lcmF0ZVJvdW5kaW5nUHV6emxlKHN0YWdlOiBudW1iZXIpOiBSb3VuZGluZ1B1enpsZSB7XG4gIGNvbnN0IHdob2xlID0gcmFuZEludCgxLCA4KTtcbiAgLy8gRWFybHkgc3RhZ2VzIGZvY3VzIG9uIG5lYXJlc3QgdGVudGggb3IgaHVuZHJlZHRoOyBsYXRlciBzdGFnZXMgZW1waGFzaXplIHRyaWNreSB0aG91c2FuZHRocyAtPiBodW5kcmVkdGhcbiAgY29uc3QgdGFyZ2V0UGxhY2U6IFJvdW5kaW5nVGFyZ2V0ID1cbiAgICBzdGFnZSA8PSAyID8gJ3RlbnRoJyA6IHN0YWdlICUgMiA9PT0gMCA/ICdodW5kcmVkdGgnIDogJ3RlbnRoJztcblxuICBsZXQgdmFsVGhvdXNhbmR0aHM6IG51bWJlcjtcbiAgbGV0IGRpc3BsYXlEZWNpbWFsczogbnVtYmVyO1xuXG4gIGlmICh0YXJnZXRQbGFjZSA9PT0gJ3RlbnRoJykge1xuICAgIGNvbnN0IHRlbnRoID0gcmFuZEludCgwLCA5KTtcbiAgICBjb25zdCBodW5kcmVkdGggPSByYW5kSW50KDEsIDkpOyAvLyBhdm9pZCAueDAgc28gcm91bmRpbmcgaXMgbWVhbmluZ2Z1bFxuICAgIGNvbnN0IHRob3VzYW5kdGggPSBzdGFnZSA+PSAzID8gcmFuZEludCgxLCA5KSA6IDA7XG4gICAgdmFsVGhvdXNhbmR0aHMgPSB3aG9sZSAqIDEwMDAgKyB0ZW50aCAqIDEwMCArIGh1bmRyZWR0aCAqIDEwICsgdGhvdXNhbmR0aDtcbiAgICBkaXNwbGF5RGVjaW1hbHMgPSB0aG91c2FuZHRoID4gMCA/IDMgOiAyO1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IHRlbnRoID0gcmFuZEludCgwLCA5KTtcbiAgICBjb25zdCBodW5kcmVkdGggPSByYW5kSW50KDAsIDkpO1xuICAgIGNvbnN0IHRob3VzYW5kdGggPSByYW5kSW50KDEsIDkpOyAvLyBhdm9pZCAueHgwIHNvIHJvdW5kaW5nIGlzIG1lYW5pbmdmdWxcbiAgICB2YWxUaG91c2FuZHRocyA9IHdob2xlICogMTAwMCArIHRlbnRoICogMTAwICsgaHVuZHJlZHRoICogMTAgKyB0aG91c2FuZHRoO1xuICAgIGRpc3BsYXlEZWNpbWFscyA9IDM7XG4gIH1cblxuICBjb25zdCBleHBlY3RlZCA9IHJvdW5kVGhvdXNhbmR0aHNUb1RhcmdldCh2YWxUaG91c2FuZHRocywgdGFyZ2V0UGxhY2UpO1xuICBjb25zdCB7IGxvd2VyLCB1cHBlciB9ID0gZ2V0Um91bmRpbmdCb3VuZHModmFsVGhvdXNhbmR0aHMsIHRhcmdldFBsYWNlKTtcbiAgY29uc3QgcmVjb21tZW5kZWRab29tOiBab29tTGV2ZWwgPSB0YXJnZXRQbGFjZSA9PT0gJ3RlbnRoJyA/IDEgOiAyO1xuXG4gIGNvbnN0IHBsYWNlVXBwZXIgPSB0YXJnZXRQbGFjZSA9PT0gJ3RlbnRoJyA/ICdURU5USCAoMC4xKScgOiAnSFVORFJFRFRIICgwLjAxKSc7XG5cbiAgcmV0dXJuIHtcbiAgICBtb2RlOiAncm91bmRpbmcnLFxuICAgIHN0YWdlLFxuICAgIHByb21wdFRpdGxlOiBgU1RBR0UgJHtzdGFnZX0gXHUyMDIyIFJPVU5EIFRPIE5FQVJFU1QgJHtwbGFjZVVwcGVyfWAsXG4gICAgcHJvbXB0SGludDogYFpvb20gaW4gYW5kIGNsaWNrIHRoZSBleGFjdCAke3RhcmdldFBsYWNlfSBiZW5jaG1hcmsgbm90Y2ggb24gdGhlIHNjYWxlLmAsXG4gICAgdGFyZ2V0UGxhY2UsXG4gICAgYmFzZVRob3VzYW5kdGhzOiB2YWxUaG91c2FuZHRocyxcbiAgICBjdXJyZW50VGhvdXNhbmR0aHM6IHZhbFRob3VzYW5kdGhzLFxuICAgIGRpc3BsYXlEZWNpbWFscyxcbiAgICBleHBlY3RlZEJlbmNobWFya1Rob3VzYW5kdGhzOiBleHBlY3RlZCxcbiAgICBsb3dlckJlbmNobWFya1Rob3VzYW5kdGhzOiBsb3dlcixcbiAgICB1cHBlckJlbmNobWFya1Rob3VzYW5kdGhzOiB1cHBlcixcbiAgICBmb2N1c1dob2xlOiBNYXRoLmZsb29yKHZhbFRob3VzYW5kdGhzIC8gMTAwMCksXG4gICAgcmVjb21tZW5kZWRab29tLFxuICAgIGRyaWZ0aW5nOiBmYWxzZSxcbiAgICBkcmlmdERpcmVjdGlvbjogTWF0aC5yYW5kb20oKSA8IDAuNSA/IDEgOiAtMSxcbiAgICBkcmlmdFByb2dyZXNzOiAwLFxuICB9O1xufVxuIiwgImltcG9ydCB0eXBlIHsgWm9vbUxldmVsIH0gZnJvbSAnLi4vdHlwZXMnO1xuaW1wb3J0IHsgZm9ybWF0VGlja0xhYmVsIH0gZnJvbSAnLi9wdXp6bGVzJztcblxuZXhwb3J0IGNvbnN0IFpPT01fTEFCRUxTOiBSZWNvcmQ8Wm9vbUxldmVsLCBzdHJpbmc+ID0ge1xuICAwOiAnV0hPTEVTICgxKScsXG4gIDE6ICdURU5USFMgKDAuMSknLFxuICAyOiAnSFVORFJFRFRIUyAoMC4wMSknLFxuICAzOiAnVEhPVVNBTkRUSFMgKDAuMDAxKScsXG59O1xuXG5leHBvcnQgY29uc3QgWk9PTV9TUEFOOiBSZWNvcmQ8Wm9vbUxldmVsLCBudW1iZXI+ID0ge1xuICAwOiAxMCxcbiAgMTogMSxcbiAgMjogMC4xLFxuICAzOiAwLjAxLFxufTtcblxuZXhwb3J0IGNvbnN0IFpPT01fU1RFUDogUmVjb3JkPFpvb21MZXZlbCwgbnVtYmVyPiA9IHtcbiAgMDogMSxcbiAgMTogMC4xLFxuICAyOiAwLjAxLFxuICAzOiAwLjAwMSxcbn07XG5cbmV4cG9ydCBpbnRlcmZhY2UgQnJlYWRjcnVtYkl0ZW0ge1xuICBsZXZlbDogWm9vbUxldmVsO1xuICBsYWJlbDogc3RyaW5nO1xuICBtaW46IG51bWJlcjtcbiAgbWF4OiBudW1iZXI7XG4gIGFjdGl2ZTogYm9vbGVhbjtcbn1cblxuZXhwb3J0IGNsYXNzIFRlbGVzY29waW5nU2NhbGUge1xuICBwdWJsaWMgbGV2ZWw6IFpvb21MZXZlbCA9IDA7XG4gIHB1YmxpYyB0YXJnZXRNaW4gPSAwO1xuICBwdWJsaWMgdGFyZ2V0TWF4ID0gMTA7XG4gIHB1YmxpYyBjdXJyZW50TWluID0gMDtcbiAgcHVibGljIGN1cnJlbnRNYXggPSAxMDtcblxuICAvKiogUmVzZXQgdG8gV2hvbGVzICgwLi4xMCkgaW1tZWRpYXRlbHkgb3Igc21vb3RobHkgKi9cbiAgcmVzZXQoaW1tZWRpYXRlID0gZmFsc2UpOiB2b2lkIHtcbiAgICB0aGlzLmxldmVsID0gMDtcbiAgICB0aGlzLnRhcmdldE1pbiA9IDA7XG4gICAgdGhpcy50YXJnZXRNYXggPSAxMDtcbiAgICBpZiAoaW1tZWRpYXRlKSB7XG4gICAgICB0aGlzLmN1cnJlbnRNaW4gPSAwO1xuICAgICAgdGhpcy5jdXJyZW50TWF4ID0gMTA7XG4gICAgfVxuICB9XG5cbiAgLyoqIFNtb290aGx5IGludGVycG9sYXRlIGN1cnJlbnQgdmlldyB0b3dhcmQgdGFyZ2V0IHZpZXcgKi9cbiAgdXBkYXRlKGR0U2VjOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCB0ID0gTWF0aC5taW4oMSwgZHRTZWMgKiAxMik7XG4gICAgdGhpcy5jdXJyZW50TWluICs9ICh0aGlzLnRhcmdldE1pbiAtIHRoaXMuY3VycmVudE1pbikgKiB0O1xuICAgIHRoaXMuY3VycmVudE1heCArPSAodGhpcy50YXJnZXRNYXggLSB0aGlzLmN1cnJlbnRNYXgpICogdDtcbiAgICBpZiAoTWF0aC5hYnModGhpcy50YXJnZXRNaW4gLSB0aGlzLmN1cnJlbnRNaW4pIDwgMWUtNikge1xuICAgICAgdGhpcy5jdXJyZW50TWluID0gdGhpcy50YXJnZXRNaW47XG4gICAgfVxuICAgIGlmIChNYXRoLmFicyh0aGlzLnRhcmdldE1heCAtIHRoaXMuY3VycmVudE1heCkgPCAxZS02KSB7XG4gICAgICB0aGlzLmN1cnJlbnRNYXggPSB0aGlzLnRhcmdldE1heDtcbiAgICB9XG4gIH1cblxuICAvKiogSnVtcCB0byBhIHNwZWNpZmljIHpvb20gbGV2ZWwgYW5jaG9yZWQgYXJvdW5kIGEgZGVjaW1hbCB2YWx1ZSAqL1xuICBzZXRMZXZlbChsZXZlbDogWm9vbUxldmVsLCBhbmNob3JWYWx1ZT86IG51bWJlciwgaW1tZWRpYXRlID0gZmFsc2UpOiB2b2lkIHtcbiAgICBjb25zdCBjbGFtcGVkID0gTWF0aC5tYXgoMCwgTWF0aC5taW4oMywgbGV2ZWwpKSBhcyBab29tTGV2ZWw7XG4gICAgdGhpcy5sZXZlbCA9IGNsYW1wZWQ7XG4gICAgaWYgKGNsYW1wZWQgPT09IDApIHtcbiAgICAgIHRoaXMudGFyZ2V0TWluID0gMDtcbiAgICAgIHRoaXMudGFyZ2V0TWF4ID0gMTA7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IGNlbnRlciA9XG4gICAgICAgIGFuY2hvclZhbHVlICE9PSB1bmRlZmluZWQgPyBhbmNob3JWYWx1ZSA6ICh0aGlzLnRhcmdldE1pbiArIHRoaXMudGFyZ2V0TWF4KSAvIDI7XG4gICAgICBjb25zdCBzcGFuID0gWk9PTV9TUEFOW2NsYW1wZWRdO1xuICAgICAgLy8gU25hcCB0byBjbGVhbiBkZWNpbWFsIGdyaWQgYm91bmRhcmllcyAoZS5nLiAyLjQwLi4yLjUwKVxuICAgICAgY29uc3Qgc2FmZUNlbnRlciA9IE1hdGgubWF4KDAsIE1hdGgubWluKDkuOTk5OSwgY2VudGVyKSk7XG4gICAgICBjb25zdCBpZHggPSBNYXRoLmZsb29yKChzYWZlQ2VudGVyICsgMWUtOSkgLyBzcGFuKTtcbiAgICAgIGNvbnN0IG1pbiA9IE1hdGgubWF4KDAsIE1hdGgubWluKDEwIC0gc3BhbiwgTWF0aC5yb3VuZChpZHggKiBzcGFuICogMTAwMCkgLyAxMDAwKSk7XG4gICAgICB0aGlzLnRhcmdldE1pbiA9IG1pbjtcbiAgICAgIHRoaXMudGFyZ2V0TWF4ID0gTWF0aC5yb3VuZCgobWluICsgc3BhbikgKiAxMDAwKSAvIDEwMDA7XG4gICAgfVxuICAgIGlmIChpbW1lZGlhdGUpIHtcbiAgICAgIHRoaXMuY3VycmVudE1pbiA9IHRoaXMudGFyZ2V0TWluO1xuICAgICAgdGhpcy5jdXJyZW50TWF4ID0gdGhpcy50YXJnZXRNYXg7XG4gICAgfVxuICB9XG5cbiAgLyoqIFpvb20gb25lIGxldmVsIGRlZXBlciBjZW50ZXJlZCBvbiB0aGUgc2VnbWVudCBjb250YWluaW5nIHZhbHVlICovXG4gIHpvb21JbihhbmNob3JWYWx1ZT86IG51bWJlcik6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLmxldmVsID49IDMpIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBuZXh0ID0gKHRoaXMubGV2ZWwgKyAxKSBhcyBab29tTGV2ZWw7XG4gICAgdGhpcy5zZXRMZXZlbChuZXh0LCBhbmNob3JWYWx1ZSk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICAvKiogWm9vbSBvbmUgbGV2ZWwgb3V0IHdoaWxlIGtlZXBpbmcgY3VycmVudCBhbmNob3IgYWxpZ25lZCAqL1xuICB6b29tT3V0KCk6IGJvb2xlYW4ge1xuICAgIGlmICh0aGlzLmxldmVsIDw9IDApIHJldHVybiBmYWxzZTtcbiAgICBjb25zdCBwcmV2ID0gKHRoaXMubGV2ZWwgLSAxKSBhcyBab29tTGV2ZWw7XG4gICAgY29uc3QgbWlkID0gKHRoaXMudGFyZ2V0TWluICsgdGhpcy50YXJnZXRNYXgpIC8gMjtcbiAgICB0aGlzLnNldExldmVsKHByZXYsIG1pZCk7XG4gICAgcmV0dXJuIHRydWU7XG4gIH1cblxuICAvKiogUGFuIGxlZnQgb3IgcmlnaHQgYnkgb25lIG1ham9yIGludGVydmFsIGF0IGN1cnJlbnQgem9vbSBsZXZlbCAqL1xuICBwYW4oZGlyZWN0aW9uOiAtMSB8IDEpOiBib29sZWFuIHtcbiAgICBpZiAodGhpcy5sZXZlbCA9PT0gMCkgcmV0dXJuIGZhbHNlO1xuICAgIGNvbnN0IHNwYW4gPSBaT09NX1NQQU5bdGhpcy5sZXZlbF07XG4gICAgY29uc3QgbmV4dE1pbiA9IE1hdGgucm91bmQoKHRoaXMudGFyZ2V0TWluICsgZGlyZWN0aW9uICogc3BhbikgKiAxMDAwKSAvIDEwMDA7XG4gICAgaWYgKG5leHRNaW4gPCAtMWUtNiB8fCBuZXh0TWluICsgc3BhbiA+IDEwICsgMWUtNikgcmV0dXJuIGZhbHNlO1xuICAgIHRoaXMudGFyZ2V0TWluID0gTWF0aC5tYXgoMCwgbmV4dE1pbik7XG4gICAgdGhpcy50YXJnZXRNYXggPSBNYXRoLnJvdW5kKCh0aGlzLnRhcmdldE1pbiArIHNwYW4pICogMTAwMCkgLyAxMDAwO1xuICAgIHJldHVybiB0cnVlO1xuICB9XG5cbiAgLyoqIE1hcCBhIGRlY2ltYWwgdmFsdWUgdG8gbm9ybWFsaXplZCBbMC4uMV0gcG9zaXRpb24gYWxvbmcgdGhlIGN1cnJlbnQgYW5pbWF0ZWQgc2NhbGUgKi9cbiAgdmFsdWVUb05vcm0odmFsOiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IHNwYW4gPSB0aGlzLmN1cnJlbnRNYXggLSB0aGlzLmN1cnJlbnRNaW47XG4gICAgaWYgKHNwYW4gPD0gMCkgcmV0dXJuIDA7XG4gICAgcmV0dXJuICh2YWwgLSB0aGlzLmN1cnJlbnRNaW4pIC8gc3BhbjtcbiAgfVxuXG4gIC8qKiBNYXAgbm9ybWFsaXplZCBbMC4uMV0gY29vcmRpbmF0ZSB0byBkZWNpbWFsIHZhbHVlIGFsb25nIHRhcmdldCBzY2FsZSAqL1xuICBub3JtVG9WYWx1ZShub3JtOiBudW1iZXIpOiBudW1iZXIge1xuICAgIGNvbnN0IGNsYW1wZWQgPSBNYXRoLm1heCgwLCBNYXRoLm1pbigxLCBub3JtKSk7XG4gICAgcmV0dXJuIHRoaXMudGFyZ2V0TWluICsgY2xhbXBlZCAqICh0aGlzLnRhcmdldE1heCAtIHRoaXMudGFyZ2V0TWluKTtcbiAgfVxuXG4gIC8qKiBSZXR1cm4gdGhlIDExIG1ham9yIHRpY2sgdmFsdWVzIChpbmRpY2VzIDAuLjEwKSBmb3IgdGhlIHRhcmdldCB2aWV3ICovXG4gIGdldE1ham9yVGlja3MoKTogbnVtYmVyW10ge1xuICAgIGNvbnN0IHN0ZXAgPSBaT09NX1NURVBbdGhpcy5sZXZlbF07XG4gICAgY29uc3QgdGlja3M6IG51bWJlcltdID0gW107XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPD0gMTA7IGkrKykge1xuICAgICAgY29uc3QgdmFsID0gTWF0aC5yb3VuZCgodGhpcy50YXJnZXRNaW4gKyBpICogc3RlcCkgKiAxMDAwKSAvIDEwMDA7XG4gICAgICB0aWNrcy5wdXNoKHZhbCk7XG4gICAgfVxuICAgIHJldHVybiB0aWNrcztcbiAgfVxuXG4gIC8qKiBCdWlsZCBjbGlja2FibGUgYnJlYWRjcnVtYiB0cmFpbCBmcm9tIFdob2xlcyBkb3duIHRvIGN1cnJlbnQgbGV2ZWwgKi9cbiAgZ2V0QnJlYWRjcnVtYnMoKTogQnJlYWRjcnVtYkl0ZW1bXSB7XG4gICAgY29uc3QgaXRlbXM6IEJyZWFkY3J1bWJJdGVtW10gPSBbXTtcbiAgICBjb25zdCBtaWQgPSAodGhpcy50YXJnZXRNaW4gKyB0aGlzLnRhcmdldE1heCkgLyAyO1xuICAgIGZvciAobGV0IGx2bCA9IDA7IGx2bCA8PSB0aGlzLmxldmVsOyBsdmwrKykge1xuICAgICAgY29uc3QgeiA9IGx2bCBhcyBab29tTGV2ZWw7XG4gICAgICBpZiAoeiA9PT0gMCkge1xuICAgICAgICBpdGVtcy5wdXNoKHtcbiAgICAgICAgICBsZXZlbDogMCxcbiAgICAgICAgICBsYWJlbDogJ1dIT0xFUycsXG4gICAgICAgICAgbWluOiAwLFxuICAgICAgICAgIG1heDogMTAsXG4gICAgICAgICAgYWN0aXZlOiB0aGlzLmxldmVsID09PSAwLFxuICAgICAgICB9KTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGNvbnN0IHNwYW4gPSBaT09NX1NQQU5bel07XG4gICAgICAgIGNvbnN0IGlkeCA9IE1hdGguZmxvb3IoKE1hdGgubWF4KDAsIE1hdGgubWluKDkuOTk5OSwgbWlkKSkgKyAxZS05KSAvIHNwYW4pO1xuICAgICAgICBjb25zdCBtaW4gPSBNYXRoLnJvdW5kKGlkeCAqIHNwYW4gKiAxMDAwKSAvIDEwMDA7XG4gICAgICAgIGNvbnN0IG1heCA9IE1hdGgucm91bmQoKG1pbiArIHNwYW4pICogMTAwMCkgLyAxMDAwO1xuICAgICAgICBjb25zdCB1bml0TmFtZSA9IHogPT09IDEgPyAnVEVOVEhTJyA6IHogPT09IDIgPyAnSFVORFJFRFRIUycgOiAnVEhPVVNBTkRUSFMnO1xuICAgICAgICBpdGVtcy5wdXNoKHtcbiAgICAgICAgICBsZXZlbDogeixcbiAgICAgICAgICBsYWJlbDogYCR7Zm9ybWF0VGlja0xhYmVsKG1pbiwgeil9XHUyMDEzJHtmb3JtYXRUaWNrTGFiZWwobWF4LCB6KX0gJHt1bml0TmFtZX1gLFxuICAgICAgICAgIG1pbixcbiAgICAgICAgICBtYXgsXG4gICAgICAgICAgYWN0aXZlOiB0aGlzLmxldmVsID09PSB6LFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIGl0ZW1zO1xuICB9XG59XG4iLCAiaW1wb3J0IHsgbG9hZFN0YXRlLCBzYXZlU3RhdGUsIHJlZ2lzdGVyQXV0b1NhdmUgfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcbmltcG9ydCB0eXBlIHsgVmF1bHRTYXZlRGF0YSB9IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgU0FWRV9LRVkgPSAnZGVjaW1hbF92YXVsdF9zYXZlX3YxJztcblxuZXhwb3J0IGNvbnN0IERFRkFVTFRfU0FWRTogVmF1bHRTYXZlRGF0YSA9IHtcbiAgc2NoZW1hVmVyc2lvbjogMSxcbiAgaGlnaFNjb3JlOiAwLFxuICBiZXN0U3RhZ2U6IDEsXG4gIHRva2VuczogMCxcbiAgdXBncmFkZXM6IHtcbiAgICBwcmVjaXNpb25Mb3VwZTogZmFsc2UsXG4gICAgdGhlcm1hbFN0YWJpbGl6ZXI6IGZhbHNlLFxuICAgIGNocm9ub21ldGVyTWFpbnNwcmluZzogZmFsc2UsXG4gIH0sXG4gIHRvdGFsQ2FsaWJyYXRpb25zOiAwLFxufTtcblxuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGh5ZHJhdGVWYXVsdFNhdmUoKTogUHJvbWlzZTxWYXVsdFNhdmVEYXRhPiB7XG4gIGNvbnN0IHJhdyA9IGF3YWl0IGxvYWRTdGF0ZTxQYXJ0aWFsPFZhdWx0U2F2ZURhdGE+IHwgbnVsbD4oU0FWRV9LRVksIG51bGwpO1xuICBpZiAoIXJhdyB8fCB0eXBlb2YgcmF3ICE9PSAnb2JqZWN0Jykge1xuICAgIHJldHVybiBzdHJ1Y3R1cmVkQ2xvbmUoREVGQVVMVF9TQVZFKTtcbiAgfVxuICBjb25zdCB1cGcgPSByYXcudXBncmFkZXMgJiYgdHlwZW9mIHJhdy51cGdyYWRlcyA9PT0gJ29iamVjdCcgPyByYXcudXBncmFkZXMgOiB7fTtcbiAgcmV0dXJuIHtcbiAgICBzY2hlbWFWZXJzaW9uOiAxLFxuICAgIGhpZ2hTY29yZTogTnVtYmVyLmlzRmluaXRlKHJhdy5oaWdoU2NvcmUpID8gTWF0aC5tYXgoMCwgTWF0aC5mbG9vcihyYXcuaGlnaFNjb3JlISkpIDogMCxcbiAgICBiZXN0U3RhZ2U6IE51bWJlci5pc0Zpbml0ZShyYXcuYmVzdFN0YWdlKSA/IE1hdGgubWF4KDEsIE1hdGguZmxvb3IocmF3LmJlc3RTdGFnZSEpKSA6IDEsXG4gICAgdG9rZW5zOiBOdW1iZXIuaXNGaW5pdGUocmF3LnRva2VucykgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHJhdy50b2tlbnMhKSkgOiAwLFxuICAgIHVwZ3JhZGVzOiB7XG4gICAgICBwcmVjaXNpb25Mb3VwZTogQm9vbGVhbigodXBnIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KS5wcmVjaXNpb25Mb3VwZSksXG4gICAgICB0aGVybWFsU3RhYmlsaXplcjogQm9vbGVhbigodXBnIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KS50aGVybWFsU3RhYmlsaXplciksXG4gICAgICBjaHJvbm9tZXRlck1haW5zcHJpbmc6IEJvb2xlYW4oKHVwZyBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikuY2hyb25vbWV0ZXJNYWluc3ByaW5nKSxcbiAgICB9LFxuICAgIHRvdGFsQ2FsaWJyYXRpb25zOiBOdW1iZXIuaXNGaW5pdGUocmF3LnRvdGFsQ2FsaWJyYXRpb25zKVxuICAgICAgPyBNYXRoLm1heCgwLCBNYXRoLmZsb29yKHJhdy50b3RhbENhbGlicmF0aW9ucyEpKVxuICAgICAgOiAwLFxuICB9O1xufVxuXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gcGVyc2lzdFZhdWx0U2F2ZShkYXRhOiBWYXVsdFNhdmVEYXRhKTogUHJvbWlzZTx2b2lkPiB7XG4gIGF3YWl0IHNhdmVTdGF0ZShTQVZFX0tFWSwgZGF0YSk7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBiaW5kVmF1bHRBdXRvU2F2ZShnZXRTbmFwc2hvdDogKCkgPT4gVmF1bHRTYXZlRGF0YSk6ICgpID0+IHZvaWQge1xuICByZXR1cm4gcmVnaXN0ZXJBdXRvU2F2ZSgoKSA9PiBnZXRTbmFwc2hvdCgpLCB7XG4gICAgaW50ZXJ2YWxNczogMTIwMDAsXG4gICAga2V5OiBTQVZFX0tFWSxcbiAgfSk7XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBHYW1lTW9kZUNob2ljZSwgVXBncmFkZVN0YXRlLCBWYXVsdFNhdmVEYXRhIH0gZnJvbSAnLi4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFVwZ3JhZGVEZWZpbml0aW9uIHtcbiAga2V5OiBrZXlvZiBVcGdyYWRlU3RhdGU7XG4gIG5hbWU6IHN0cmluZztcbiAgY29zdDogbnVtYmVyO1xuICBkZXNjcmlwdGlvbjogc3RyaW5nO1xufVxuXG5leHBvcnQgY29uc3QgVVBHUkFERV9DQVRBTE9HOiBVcGdyYWRlRGVmaW5pdGlvbltdID0gW1xuICB7XG4gICAga2V5OiAncHJlY2lzaW9uTG91cGUnLFxuICAgIG5hbWU6ICdQcmVjaXNpb24gTG91cGUnLFxuICAgIGNvc3Q6IDE1LFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ0hpZ2hsaWdodHMgdGhlIGRlY2lkaW5nIHBsYWNlLXZhbHVlIGRpZ2l0IGR1cmluZyByb3VuZGluZyBhbmQgZmxhZ3MgbWlzb3JkZXJlZCBnZWFycyBpbiB0aGUgZXNjYXBlbWVudCByYWNrLicsXG4gIH0sXG4gIHtcbiAgICBrZXk6ICd0aGVybWFsU3RhYmlsaXplcicsXG4gICAgbmFtZTogJ1RoZXJtYWwgU3RhYmlsaXplcicsXG4gICAgY29zdDogMjUsXG4gICAgZGVzY3JpcHRpb246XG4gICAgICAnU2xvd3MgVGhlcm1hbCBEcmlmdCBieSA2MCUgYW5kIGtlZXBzIGRlbGljYXRlIGJhbGFuY2Ugc3ByaW5ncyBjYWxpYnJhdGVkIGxvbmdlciBkdXJpbmcgaGVhdCBmbHVjdHVhdGlvbnMuJyxcbiAgfSxcbiAge1xuICAgIGtleTogJ2Nocm9ub21ldGVyTWFpbnNwcmluZycsXG4gICAgbmFtZTogJ0Nocm9ub21ldGVyIE1haW5zcHJpbmcnLFxuICAgIGNvc3Q6IDM1LFxuICAgIGRlc2NyaXB0aW9uOlxuICAgICAgJ0FkZHMgKzE1cyB0byBzdGFydGluZyBjaHJvbm9tZXRlciB0aW1lIGFuZCBncmFudHMgKzNzIGV4dHJhIG9uIGV2ZXJ5IFByZWNpc2lvbiBCb251cy4nLFxuICB9LFxuXTtcblxuZXhwb3J0IGludGVyZmFjZSBPdmVybGF5Q2FsbGJhY2tzIHtcbiAgb25TdGFydDogKG1vZGU6IEdhbWVNb2RlQ2hvaWNlKSA9PiB2b2lkO1xuICBvblJlcGxheTogKCkgPT4gdm9pZDtcbiAgb25SZXR1cm5UaXRsZTogKCkgPT4gdm9pZDtcbiAgb25CdXlVcGdyYWRlOiAoa2V5OiBrZXlvZiBVcGdyYWRlU3RhdGUsIGNvc3Q6IG51bWJlcikgPT4gYm9vbGVhbjtcbiAgb25DbGlja1NvdW5kOiAoKSA9PiB2b2lkO1xuICBvbkNsb3NlTW9kYWw/OiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY2xhc3MgVmF1bHRPdmVybGF5cyB7XG4gIHByaXZhdGUgbW9kYWxUaXRsZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxHdWlkZTogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxVcGdyYWRlczogSFRNTEVsZW1lbnQ7XG4gIHByaXZhdGUgbW9kYWxTdW1tYXJ5OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5TdGFydDogSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgdXBncmFkZUxpc3Q6IEhUTUxFbGVtZW50O1xuICBwcml2YXRlIHVwZ3JhZGVUb2tlbkNvdW50OiBIVE1MRWxlbWVudDtcbiAgcHJpdmF0ZSBzZWxlY3RlZE1vZGU6IEdhbWVNb2RlQ2hvaWNlID0gJ2NhcmVlcic7XG4gIHByaXZhdGUgY2FsbGJhY2tzOiBPdmVybGF5Q2FsbGJhY2tzO1xuICBwcml2YXRlIHJldHVyblRhcmdldDogJ3RpdGxlJyB8ICdzdW1tYXJ5JyB8ICdwbGF5aW5nJyA9ICd0aXRsZSc7XG5cbiAgY29uc3RydWN0b3IoY2FsbGJhY2tzOiBPdmVybGF5Q2FsbGJhY2tzKSB7XG4gICAgdGhpcy5jYWxsYmFja3MgPSBjYWxsYmFja3M7XG4gICAgdGhpcy5tb2RhbFRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ21vZGFsLXRpdGxlJykhO1xuICAgIHRoaXMubW9kYWxHdWlkZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdtb2RhbC1ndWlkZScpITtcbiAgICB0aGlzLm1vZGFsVXBncmFkZXMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtdXBncmFkZXMnKSE7XG4gICAgdGhpcy5tb2RhbFN1bW1hcnkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnbW9kYWwtc3VtbWFyeScpITtcbiAgICB0aGlzLmJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICAgIHRoaXMudXBncmFkZUxpc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS1saXN0JykhO1xuICAgIHRoaXMudXBncmFkZVRva2VuQ291bnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS10b2tlbi1jb3VudCcpITtcblxuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRXZlbnRzKCk6IHZvaWQge1xuICAgIGNvbnN0IG1vZGVCdG5zID0gZG9jdW1lbnQucXVlcnlTZWxlY3RvckFsbDxIVE1MQnV0dG9uRWxlbWVudD4oJy5tb2RlLWJ0bicpO1xuICAgIG1vZGVCdG5zLmZvckVhY2goKGJ0bikgPT4ge1xuICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkNsaWNrU291bmQoKTtcbiAgICAgICAgY29uc3QgbW9kZSA9IGJ0bi5kYXRhc2V0Lm1vZGUgYXMgR2FtZU1vZGVDaG9pY2U7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRNb2RlID0gbW9kZSB8fCAnY2FyZWVyJztcbiAgICAgICAgbW9kZUJ0bnMuZm9yRWFjaCgoYikgPT4gYi5jbGFzc0xpc3QudG9nZ2xlKCdhY3RpdmUnLCBiID09PSBidG4pKTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLmJ0blN0YXJ0LmRpc2FibGVkKSByZXR1cm47XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkNsaWNrU291bmQoKTtcbiAgICAgIHRoaXMuaGlkZUFsbCgpO1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25TdGFydCh0aGlzLnNlbGVjdGVkTW9kZSk7XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhvdy10by1wbGF5Jyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25DbGlja1NvdW5kKCk7XG4gICAgICB0aGlzLnNob3dHdWlkZSgndGl0bGUnKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tdGl0bGUtdXBncmFkZXMnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkNsaWNrU291bmQoKTtcbiAgICAgIHRoaXMucmV0dXJuVGFyZ2V0ID0gJ3RpdGxlJztcbiAgICAgIHRoaXMubW9kYWxUaXRsZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIHRoaXMubW9kYWxVcGdyYWRlcy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9KTtcblxuICAgIGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZ3VpZGUtY2xvc2UnKT8uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vbkNsaWNrU291bmQoKTtcbiAgICAgIHRoaXMubW9kYWxHdWlkZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICAgIGlmICh0aGlzLnJldHVyblRhcmdldCA9PT0gJ3RpdGxlJykge1xuICAgICAgICB0aGlzLm1vZGFsVGl0bGUuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmNhbGxiYWNrcy5vbkNsb3NlTW9kYWw/LigpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi11cGdyYWRlcy1jbG9zZScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2xpY2tTb3VuZCgpO1xuICAgICAgdGhpcy5tb2RhbFVwZ3JhZGVzLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgaWYgKHRoaXMucmV0dXJuVGFyZ2V0ID09PSAndGl0bGUnKSB7XG4gICAgICAgIHRoaXMubW9kYWxUaXRsZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy5yZXR1cm5UYXJnZXQgPT09ICdzdW1tYXJ5Jykge1xuICAgICAgICB0aGlzLm1vZGFsU3VtbWFyeS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2xvc2VNb2RhbD8uKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlcGxheScpPy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuY2FsbGJhY2tzLm9uQ2xpY2tTb3VuZCgpO1xuICAgICAgdGhpcy5oaWRlQWxsKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJlcGxheSgpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdW1tYXJ5LXVwZ3JhZGVzJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25DbGlja1NvdW5kKCk7XG4gICAgICB0aGlzLnJldHVyblRhcmdldCA9ICdzdW1tYXJ5JztcbiAgICAgIHRoaXMubW9kYWxTdW1tYXJ5LmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5tb2RhbFVwZ3JhZGVzLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuICAgIH0pO1xuXG4gICAgZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdW1tYXJ5LXRpdGxlJyk/LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5jYWxsYmFja3Mub25DbGlja1NvdW5kKCk7XG4gICAgICB0aGlzLmNhbGxiYWNrcy5vblJldHVyblRpdGxlKCk7XG4gICAgfSk7XG4gIH1cblxuICBzZXRSZWFkeShyZWFkeTogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMuYnRuU3RhcnQuZGlzYWJsZWQgPSAhcmVhZHk7XG4gIH1cblxuICBnZXRTZWxlY3RlZE1vZGUoKTogR2FtZU1vZGVDaG9pY2Uge1xuICAgIHJldHVybiB0aGlzLnNlbGVjdGVkTW9kZTtcbiAgfVxuXG4gIGhpZGVBbGwoKTogdm9pZCB7XG4gICAgdGhpcy5tb2RhbFRpdGxlLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgIHRoaXMubW9kYWxHdWlkZS5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLm1vZGFsVXBncmFkZXMuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgdGhpcy5tb2RhbFN1bW1hcnkuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gIH1cblxuICBzaG93VGl0bGUoc2F2ZTogVmF1bHRTYXZlRGF0YSk6IHZvaWQge1xuICAgIHRoaXMuaGlkZUFsbCgpO1xuICAgIHRoaXMuc3luY1N0YXRzKHNhdmUpO1xuICAgIHRoaXMubW9kYWxUaXRsZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHNob3dHdWlkZShmcm9tOiAndGl0bGUnIHwgJ3BsYXlpbmcnKTogdm9pZCB7XG4gICAgdGhpcy5yZXR1cm5UYXJnZXQgPSBmcm9tO1xuICAgIHRoaXMuaGlkZUFsbCgpO1xuICAgIHRoaXMubW9kYWxHdWlkZS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHNob3dVcGdyYWRlcyhzYXZlOiBWYXVsdFNhdmVEYXRhLCBmcm9tOiAndGl0bGUnIHwgJ3N1bW1hcnknIHwgJ3BsYXlpbmcnKTogdm9pZCB7XG4gICAgdGhpcy5yZXR1cm5UYXJnZXQgPSBmcm9tO1xuICAgIHRoaXMuc3luY1N0YXRzKHNhdmUpO1xuICAgIHRoaXMuaGlkZUFsbCgpO1xuICAgIHRoaXMubW9kYWxVcGdyYWRlcy5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHNob3dTdW1tYXJ5KHN0YXRzOiB7XG4gICAgc2NvcmU6IG51bWJlcjtcbiAgICBzdGFnZXNDbGVhcmVkOiBudW1iZXI7XG4gICAgbWF4U3RyZWFrOiBudW1iZXI7XG4gICAgcnVuVG9rZW5zOiBudW1iZXI7XG4gICAgc2F2ZTogVmF1bHRTYXZlRGF0YTtcbiAgfSk6IHZvaWQge1xuICAgIHRoaXMuaGlkZUFsbCgpO1xuICAgIHRoaXMuc3luY1N0YXRzKHN0YXRzLnNhdmUpO1xuICAgIGNvbnN0IGhlYWRpbmcgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnc3VtbWFyeS1oZWFkaW5nJyk7XG4gICAgY29uc3Qgc3ViID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3N1bW1hcnktc3VidGl0bGUnKTtcbiAgICBpZiAoaGVhZGluZykge1xuICAgICAgaGVhZGluZy50ZXh0Q29udGVudCA9XG4gICAgICAgIHN0YXRzLnN0YWdlc0NsZWFyZWQgPj0gNSA/ICdNYXN0ZXIgSG9yb2xvZ2lzdCEnIDogJ0Nocm9ub21ldGVyIENvbXBsZXRlJztcbiAgICB9XG4gICAgaWYgKHN1Yikge1xuICAgICAgc3ViLnRleHRDb250ZW50ID1cbiAgICAgICAgc3RhdHMuc3RhZ2VzQ2xlYXJlZCA+IDBcbiAgICAgICAgICA/IGBZb3UgY2FsaWJyYXRlZCAke3N0YXRzLnN0YWdlc0NsZWFyZWR9IHByZWNpc2lvbiB2YXVsdCBzdGFnZSR7c3RhdHMuc3RhZ2VzQ2xlYXJlZCA9PT0gMSA/ICcnIDogJ3MnfSB3aXRoIHN1cmdpY2FsIGFjY3VyYWN5LmBcbiAgICAgICAgICA6ICdXaW5kIHRoZSBlc2NhcGVtZW50IGFuZCB0cnkgem9vbWluZyBkZWVwZXIgaW50byB0ZW50aHMsIGh1bmRyZWR0aHMsIGFuZCB0aG91c2FuZHRocy4nO1xuICAgIH1cbiAgICBjb25zdCBzZXRWYWwgPSAoaWQ6IHN0cmluZywgdHh0OiBzdHJpbmcpID0+IHtcbiAgICAgIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICAgICAgaWYgKGVsKSBlbC50ZXh0Q29udGVudCA9IHR4dDtcbiAgICB9O1xuICAgIHNldFZhbCgnc3VtLXNjb3JlJywgU3RyaW5nKHN0YXRzLnNjb3JlKSk7XG4gICAgc2V0VmFsKCdzdW0tc3RhZ2VzJywgU3RyaW5nKHN0YXRzLnN0YWdlc0NsZWFyZWQpKTtcbiAgICBzZXRWYWwoJ3N1bS1zdHJlYWsnLCBTdHJpbmcoc3RhdHMubWF4U3RyZWFrKSk7XG4gICAgc2V0VmFsKCdzdW0tdG9rZW5zJywgYCske3N0YXRzLnJ1blRva2Vuc31gKTtcbiAgICB0aGlzLm1vZGFsU3VtbWFyeS5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHN5bmNTdGF0cyhzYXZlOiBWYXVsdFNhdmVEYXRhKTogdm9pZCB7XG4gICAgY29uc3Qgc2V0VmFsID0gKGlkOiBzdHJpbmcsIHR4dDogc3RyaW5nKSA9PiB7XG4gICAgICBjb25zdCBlbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKGlkKTtcbiAgICAgIGlmIChlbCkgZWwudGV4dENvbnRlbnQgPSB0eHQ7XG4gICAgfTtcbiAgICBzZXRWYWwoJ3N0YXQtYmVzdC1zY29yZScsIFN0cmluZyhzYXZlLmhpZ2hTY29yZSkpO1xuICAgIHNldFZhbCgnc3RhdC10b2tlbnMnLCBTdHJpbmcoc2F2ZS50b2tlbnMpKTtcbiAgICBzZXRWYWwoJ3N0YXQtYmVzdC1zdGFnZScsIFN0cmluZyhzYXZlLmJlc3RTdGFnZSkpO1xuICAgIHRoaXMudXBncmFkZVRva2VuQ291bnQudGV4dENvbnRlbnQgPSBTdHJpbmcoc2F2ZS50b2tlbnMpO1xuICAgIHRoaXMucmVuZGVyVXBncmFkZXMoc2F2ZSk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlclVwZ3JhZGVzKHNhdmU6IFZhdWx0U2F2ZURhdGEpOiB2b2lkIHtcbiAgICB0aGlzLnVwZ3JhZGVMaXN0LmlubmVySFRNTCA9ICcnO1xuICAgIGZvciAoY29uc3QgaXRlbSBvZiBVUEdSQURFX0NBVEFMT0cpIHtcbiAgICAgIGNvbnN0IG93bmVkID0gc2F2ZS51cGdyYWRlc1tpdGVtLmtleV07XG4gICAgICBjb25zdCBjYW5BZmZvcmQgPSBzYXZlLnRva2VucyA+PSBpdGVtLmNvc3Q7XG5cbiAgICAgIGNvbnN0IGNhcmQgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGNhcmQuY2xhc3NOYW1lID0gYHVwZ3JhZGUtY2FyZCR7b3duZWQgPyAnIG93bmVkJyA6ICcnfWA7XG5cbiAgICAgIGNvbnN0IGluZm8gPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdkaXYnKTtcbiAgICAgIGluZm8uY2xhc3NOYW1lID0gJ3VwZ3JhZGUtaW5mbyc7XG4gICAgICBjb25zdCB0aXRsZSA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2g0Jyk7XG4gICAgICB0aXRsZS50ZXh0Q29udGVudCA9IGl0ZW0ubmFtZTtcbiAgICAgIGNvbnN0IGRlc2MgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdwJyk7XG4gICAgICBkZXNjLnRleHRDb250ZW50ID0gaXRlbS5kZXNjcmlwdGlvbjtcbiAgICAgIGluZm8uYXBwZW5kQ2hpbGQodGl0bGUpO1xuICAgICAgaW5mby5hcHBlbmRDaGlsZChkZXNjKTtcblxuICAgICAgY29uc3QgYnRuID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnYnV0dG9uJyk7XG4gICAgICBidG4uY2xhc3NOYW1lID0gYHVwZ3JhZGUtYnV5LWJ0biR7b3duZWQgPyAnIG93bmVkJyA6ICcnfWA7XG4gICAgICBpZiAob3duZWQpIHtcbiAgICAgICAgYnRuLnRleHRDb250ZW50ID0gJ0lOU1RBTExFRCc7XG4gICAgICAgIGJ0bi5kaXNhYmxlZCA9IHRydWU7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBidG4udGV4dENvbnRlbnQgPSBgJHtpdGVtLmNvc3R9IFJVQklFU2A7XG4gICAgICAgIGJ0bi5kaXNhYmxlZCA9ICFjYW5BZmZvcmQ7XG4gICAgICAgIGJ0bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgICBjb25zdCBvayA9IHRoaXMuY2FsbGJhY2tzLm9uQnV5VXBncmFkZShpdGVtLmtleSwgaXRlbS5jb3N0KTtcbiAgICAgICAgICBpZiAob2spIHtcbiAgICAgICAgICAgIHRoaXMucmVuZGVyVXBncmFkZXMoc2F2ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9KTtcbiAgICAgIH1cblxuICAgICAgY2FyZC5hcHBlbmRDaGlsZChpbmZvKTtcbiAgICAgIGNhcmQuYXBwZW5kQ2hpbGQoYnRuKTtcbiAgICAgIHRoaXMudXBncmFkZUxpc3QuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QixNQUFBQSxpQkFBbUI7OztBQ0FuQixzQkFBbUI7OztBQzREbkIsTUFBTSwwQkFBMEI7QUFHaEMsTUFBTSxtQkFBbUIsb0JBQUksUUFBMkI7QUFFeEQsV0FBUyxnQkFBOEM7QUFDckQsV0FBUSxXQUErQztBQUFBLEVBQ3pEO0FBRUEsV0FBUyxnQkFDUCxTQUNBLElBQ1k7QUFDWixRQUFJLGlCQUFpQixJQUFJLE9BQU8sR0FBRztBQUNqQyxhQUFPLFFBQVEsT0FBTyxJQUFJLE1BQU0sd0JBQXdCLENBQUM7QUFBQSxJQUMzRDtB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QU8sS0FBSyxJQUFJLEtBQUssR0FBRyxHQUFHLFdBQVcsS0FBSyxJQUFJLFNBQVMsQ0FBQyxFQUFFLFNBQVMsRUFBRTtBQUFBLFFBQ3RFLE9BQU8sS0FBSyxJQUFJLEtBQUssR0FBRyxHQUFHLFdBQVcsS0FBSyxJQUFJLFNBQVMsQ0FBQyxFQUFFLFNBQVMsRUFBRTtBQUFBLFFBQ3RFLFFBQVEsS0FBSyxJQUFJLEtBQUssR0FBRyxHQUFHLFlBQVksS0FBSyxJQUFJLFNBQVMsQ0FBQyxFQUFFLFNBQVMsRUFBRTtBQUFBLFFBQ3hFLFFBQVEsS0FBSyxJQUFJLEtBQUssR0FBRyxHQUFHLEtBQUssS0FBSyxJQUFJLFNBQVMsQ0FBQyxFQUFFLFNBQVMsRUFBRTtBQUFBLFFBQ2pFLE9BQU8sS0FBSyxJQUFJLEtBQUssR0FBRyxHQUFHLFNBQVMsS0FBSyxJQUFJLFNBQVMsQ0FBQyxFQUFFLFVBQVUsS0FBSyxHQUFHLEVBQUUsU0FBUyxFQUFFO0FBQUEsUUFDeEYsU0FBUyxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsYUFBVSxLQUFLLElBQUksU0FBUyxDQUFDLEVBQUUsVUFBVSxLQUFLLEdBQUcsRUFBRSxTQUFTLEVBQUU7QUFBQSxRQUMzRixTQUFTLEtBQUssSUFBSSxLQUFLLEdBQUcsR0FBRyxRQUFRLEtBQUssSUFBSSxTQUFTLENBQUMsRUFBRSxVQUFVLEtBQUssR0FBRyxFQUFFLFNBQVMsRUFBRTtBQUFBLFFBQ3pGLFNBQVMsS0FBSyxJQUFJLEtBQUssR0FBRyxHQUFHLFFBQVEsS0FBSyxJQUFJLFNBQVMsQ0FBQyxFQUFFLFVBQVUsS0FBSyxHQUFHLEVBQUUsU0FBUyxFQUFFO0FBQUEsUUFDekYsU0FBUyxLQUFLLElBQUksS0FBSyxHQUFHLEdBQUcsS0FBSyxLQUFLLElBQUksU0FBUyxDQUFDLEVBQUUsVUFBVSxLQUFLLEdBQUcsRUFBRSxTQUFTLEVBQUU7QUFBQSxRQUN0RixTQUFTLEtBQUssSUFBSSxLQUFLLEdBQUcsR0FBRyxPQUFPLEtBQUssSUFBSSxTQUFTLENBQUMsRUFBRSxVQUFVLEtBQUssR0FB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
