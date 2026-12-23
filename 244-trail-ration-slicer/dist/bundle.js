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

  // ../tmp/pf-build-phaser-shim-sK8iqA/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-sK8iqA/phaser-global-shim.cjs"(exports, module) {
      module.exports = globalThis.Phaser;
    }
  });

  // ../home/sandbox/node_modules/eventemitter3/index.js
  var require_eventemitter3 = __commonJS({
    "../home/sandbox/node_modules/eventemitter3/index.js"(exports, module) {
      "use strict";
      var has = Object.prototype.hasOwnProperty;
      var prefix = "~";
      function Events() {
      }
      if (Object.create) {
        Events.prototype = /* @__PURE__ */ Object.create(null);
        if (!new Events().__proto__) prefix = false;
      }
      function EE(fn, context, once) {
        this.fn = fn;
        this.context = context;
        this.once = once || false;
      }
      function addListener(emitter, event, fn, context, once) {
        if (typeof fn !== "function") {
          throw new TypeError("The listener must be a function");
        }
        var listener = new EE(fn, context || emitter, once), evt = prefix ? prefix + event : event;
        if (!emitter._events[evt]) emitter._events[evt] = listener, emitter._eventsCount++;
        else if (!emitter._events[evt].fn) emitter._events[evt].push(listener);
        else emitter._events[evt] = [emitter._events[evt], listener];
        return emitter;
      }
      function clearEvent(emitter, evt) {
        if (--emitter._eventsCount === 0) emitter._events = new Events();
        else delete emitter._events[evt];
      }
      function EventEmitter2() {
        this._events = new Events();
        this._eventsCount = 0;
      }
      EventEmitter2.prototype.eventNames = function eventNames() {
        var names = [], events, name;
        if (this._eventsCount === 0) return names;
        for (name in events = this._events) {
          if (has.call(events, name)) names.push(prefix ? name.slice(1) : name);
        }
        if (Object.getOwnPropertySymbols) {
          return names.concat(Object.getOwnPropertySymbols(events));
        }
        return names;
      };
      EventEmitter2.prototype.listeners = function listeners(event) {
        var evt = prefix ? prefix + event : event, handlers = this._events[evt];
        if (!handlers) return [];
        if (handlers.fn) return [handlers.fn];
        for (var i = 0, l = handlers.length, ee = new Array(l); i < l; i++) {
          ee[i] = handlers[i].fn;
        }
        return ee;
      };
      EventEmitter2.prototype.listenerCount = function listenerCount(event) {
        var evt = prefix ? prefix + event : event, listeners = this._events[evt];
        if (!listeners) return 0;
        if (listeners.fn) return 1;
        return listeners.length;
      };
      EventEmitter2.prototype.emit = function emit(event, a1, a2, a3, a4, a5) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return false;
        var listeners = this._events[evt], len = arguments.length, args, i;
        if (listeners.fn) {
          if (listeners.once) this.removeListener(event, listeners.fn, void 0, true);
          switch (len) {
            case 1:
              return listeners.fn.call(listeners.context), true;
            case 2:
              return listeners.fn.call(listeners.context, a1), true;
            case 3:
              return listeners.fn.call(listeners.context, a1, a2), true;
            case 4:
              return listeners.fn.call(listeners.context, a1, a2, a3), true;
            case 5:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4), true;
            case 6:
              return listeners.fn.call(listeners.context, a1, a2, a3, a4, a5), true;
          }
          for (i = 1, args = new Array(len - 1); i < len; i++) {
            args[i - 1] = arguments[i];
          }
          listeners.fn.apply(listeners.context, args);
        } else {
          var length = listeners.length, j;
          for (i = 0; i < length; i++) {
            if (listeners[i].once) this.removeListener(event, listeners[i].fn, void 0, true);
            switch (len) {
              case 1:
                listeners[i].fn.call(listeners[i].context);
                break;
              case 2:
                listeners[i].fn.call(listeners[i].context, a1);
                break;
              case 3:
                listeners[i].fn.call(listeners[i].context, a1, a2);
                break;
              case 4:
                listeners[i].fn.call(listeners[i].context, a1, a2, a3);
                break;
              default:
                if (!args) for (j = 1, args = new Array(len - 1); j < len; j++) {
                  args[j - 1] = arguments[j];
                }
                listeners[i].fn.apply(listeners[i].context, args);
            }
          }
        }
        return true;
      };
      EventEmitter2.prototype.on = function on(event, fn, context) {
        return addListener(this, event, fn, context, false);
      };
      EventEmitter2.prototype.once = function once(event, fn, context) {
        return addListener(this, event, fn, context, true);
      };
      EventEmitter2.prototype.removeListener = function removeListener(event, fn, context, once) {
        var evt = prefix ? prefix + event : event;
        if (!this._events[evt]) return this;
        if (!fn) {
          clearEvent(this, evt);
          return this;
        }
        var listeners = this._events[evt];
        if (listeners.fn) {
          if (listeners.fn === fn && (!once || listeners.once) && (!context || listeners.context === context)) {
            clearEvent(this, evt);
          }
        } else {
          for (var i = 0, events = [], length = listeners.length; i < length; i++) {
            if (listeners[i].fn !== fn || once && !listeners[i].once || context && listeners[i].context !== context) {
              events.push(listeners[i]);
            }
          }
          if (events.length) this._events[evt] = events.length === 1 ? events[0] : events;
          else clearEvent(this, evt);
        }
        return this;
      };
      EventEmitter2.prototype.removeAllListeners = function removeAllListeners(event) {
        var evt;
        if (event) {
          evt = prefix ? prefix + event : event;
          if (this._events[evt]) clearEvent(this, evt);
        } else {
          this._events = new Events();
          this._eventsCount = 0;
        }
        return this;
      };
      EventEmitter2.prototype.off = EventEmitter2.prototype.removeListener;
      EventEmitter2.prototype.addListener = EventEmitter2.prototype.on;
      EventEmitter2.prefixed = prefix;
      EventEmitter2.EventEmitter = EventEmitter2;
      if ("undefined" !== typeof module) {
        module.exports = EventEmitter2;
      }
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
    bgm: "assets/audio/bgm_camp_kitchen.mp3",
    slice: "assets/audio/sfx_slice.wav",
    pack: "assets/audio/sfx_pack.wav",
    modeOk: "assets/audio/sfx_mode_ok.wav",
    error: "assets/audio/sfx_error.wav",
    complete: "assets/audio/sfx_order_complete.wav",
    click: "assets/audio/sfx_click.wav"
  };
  var KitchenAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "trail_ration_slicer_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load(TRACKS);
    }
    unlockAndStartBgm() {
      this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, fadeMs: 600 });
      }
    }
    playSlice() {
      this.mgr.playSfx("slice", { volume: 0.8, jitter: 0.08 });
    }
    playPack() {
      this.mgr.playSfx("pack", { volume: 0.78, jitter: 0.1 });
    }
    playModeOk() {
      this.mgr.playSfx("modeOk", { volume: 0.75 });
    }
    playError() {
      this.mgr.playSfx("error", { volume: 0.7 });
    }
    playComplete() {
      this.mgr.playSfx("complete", { volume: 0.82 });
    }
    playClick() {
      this.mgr.playSfx("click", { volume: 0.55, jitter: 0.06 });
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
  };

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/events.ts
  var gameBus = new eventemitter3_default();

  // src/scenes/KitchenScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/orders.ts
  var SHIFT_ORDER_COUNT = 10;
  var CURATED_ORDERS = [
    {
      id: 1,
      crewName: "Pine Ridge Patrol",
      loafFlavor: "honey",
      mode: "whole_by_unit",
      wholeCount: 2,
      unitDenom: 2,
      hikerCount: 0,
      prompt: "Pack 2 whole honey-oat loaves into 1/2-loaf hiking portions."
    },
    {
      id: 2,
      crewName: "Cedar Creek Scouts",
      loafFlavor: "berry",
      mode: "unit_by_whole",
      wholeCount: 1,
      unitDenom: 2,
      hikerCount: 2,
      prompt: "Share a leftover 1/2-loaf of wild berry bread evenly among 2 hikers."
    },
    {
      id: 3,
      crewName: "Summit Trail Crew",
      loafFlavor: "maple",
      mode: "whole_by_unit",
      wholeCount: 3,
      unitDenom: 4,
      hikerCount: 0,
      prompt: "Pack 3 whole maple-nut loaves into 1/4-loaf hiking portions."
    },
    {
      id: 4,
      crewName: "Eagle Peak Team",
      loafFlavor: "honey",
      mode: "unit_by_whole",
      wholeCount: 1,
      unitDenom: 3,
      hikerCount: 4,
      prompt: "Share a leftover 1/3-loaf of honey-oat bread evenly among 4 hikers."
    },
    {
      id: 5,
      crewName: "Granite Pass Rangers",
      loafFlavor: "berry",
      mode: "whole_by_unit",
      wholeCount: 2,
      unitDenom: 3,
      hikerCount: 0,
      prompt: "Pack 2 whole wild berry loaves into 1/3-loaf hiking portions."
    },
    {
      id: 6,
      crewName: "Timberline Pair",
      loafFlavor: "maple",
      mode: "unit_by_whole",
      wholeCount: 1,
      unitDenom: 4,
      hikerCount: 2,
      prompt: "Share a leftover 1/4-loaf of maple-nut bread evenly among 2 hikers."
    },
    {
      id: 7,
      crewName: "Redwood Basecamp",
      loafFlavor: "honey",
      mode: "whole_by_unit",
      wholeCount: 4,
      unitDenom: 2,
      hikerCount: 0,
      prompt: "Pack 4 whole honey-oat loaves into 1/2-loaf hiking portions."
    },
    {
      id: 8,
      crewName: "Canyon Overlook Duo",
      loafFlavor: "berry",
      mode: "unit_by_whole",
      wholeCount: 1,
      unitDenom: 5,
      hikerCount: 2,
      prompt: "Share a leftover 1/5-loaf of wild berry bread evenly among 2 hikers."
    },
    {
      id: 9,
      crewName: "Alpine Switchback Crew",
      loafFlavor: "maple",
      mode: "whole_by_unit",
      wholeCount: 2,
      unitDenom: 5,
      hikerCount: 0,
      prompt: "Pack 2 whole maple-nut loaves into 1/5-loaf hiking portions."
    },
    {
      id: 10,
      crewName: "Glacier Point Trio",
      loafFlavor: "honey",
      mode: "unit_by_whole",
      wholeCount: 1,
      unitDenom: 3,
      hikerCount: 3,
      prompt: "Share a leftover 1/3-loaf of honey-oat bread evenly among 3 hikers."
    }
  ];
  var CREW_NAMES = [
    "Aspen Ridge Crew",
    "Misty Falls Hikers",
    "Meadow Trail Scouts",
    "North Star Outfitter",
    "Sunset Peak Rangers",
    "Bear Creek Backpackers"
  ];
  var FLAVORS = ["honey", "berry", "maple"];
  var FLAVOR_LABELS = {
    honey: "honey-oat",
    berry: "wild berry",
    maple: "maple-nut"
  };
  function getOrderForIndex(index) {
    if (index < CURATED_ORDERS.length) {
      return CURATED_ORDERS[index];
    }
    const seed = index + 1;
    const mode = index % 2 === 0 ? "whole_by_unit" : "unit_by_whole";
    const loafFlavor = FLAVORS[seed % FLAVORS.length];
    const crewName = CREW_NAMES[seed % CREW_NAMES.length];
    if (mode === "whole_by_unit") {
      const wholeOptions = [2, 3, 4];
      const denomOptions = [2, 3, 4, 5];
      const wholeCount = wholeOptions[seed * 3 % wholeOptions.length];
      const unitDenom = denomOptions[seed * 5 % denomOptions.length];
      return {
        id: seed,
        crewName,
        loafFlavor,
        mode,
        wholeCount,
        unitDenom,
        hikerCount: 0,
        prompt: `Pack ${wholeCount} whole ${FLAVOR_LABELS[loafFlavor]} loaves into 1/${unitDenom}-loaf hiking portions.`
      };
    } else {
      const denomOptions = [2, 3, 4, 5];
      const hikerOptions = [2, 3, 4];
      const unitDenom = denomOptions[seed * 7 % denomOptions.length];
      const hikerCount = hikerOptions[seed * 2 % hikerOptions.length];
      return {
        id: seed,
        crewName,
        loafFlavor,
        mode,
        wholeCount: 1,
        unitDenom,
        hikerCount,
        prompt: `Share a leftover 1/${unitDenom}-loaf of ${FLAVOR_LABELS[loafFlavor]} bread evenly among ${hikerCount} hikers.`
      };
    }
  }
  function getEquationPrompt(order) {
    if (order.mode === "whole_by_unit") {
      return `${order.wholeCount} \xF7 1/${order.unitDenom} = ?`;
    }
    return `1/${order.unitDenom} \xF7 ${order.hikerCount} = ?`;
  }
  function getWrongModeExplanation(order) {
    if (order.mode === "unit_by_whole") {
      return `We're splitting a 1/${order.unitDenom} piece among ${order.hikerCount} hikers, so each share gets smaller!`;
    }
    return `We're slicing ${order.wholeCount} whole loaves into 1/${order.unitDenom}-loaf pieces, which makes more portions!`;
  }
  function getTargetPartsPerBar(order) {
    return order.mode === "whole_by_unit" ? order.unitDenom : order.hikerCount;
  }
  function getPieceFractionLabel(order, partsInBar) {
    if (order.mode === "whole_by_unit") {
      return partsInBar <= 1 ? "1" : `1/${partsInBar}`;
    }
    const totalDenom = order.unitDenom * Math.max(1, partsInBar);
    return `1/${totalDenom}`;
  }
  function validatePackedOrder(order, partsPerLoaf, packedCount) {
    if (order.mode === "whole_by_unit") {
      const targetParts = order.unitDenom;
      const expectedTotal = order.wholeCount * order.unitDenom;
      const allMatchSize = partsPerLoaf.every((p) => p === targetParts);
      if (allMatchSize && packedCount === expectedTotal) {
        return {
          ok: true,
          equationText: `${order.wholeCount} \xF7 1/${order.unitDenom} = ${expectedTotal} portions!`,
          explanation: `${order.wholeCount} whole loaves sliced into 1/${order.unitDenom} pieces make ${expectedTotal} trail ration pouches.`
        };
      }
      const firstParts = partsPerLoaf[0] ?? 1;
      const uniform = partsPerLoaf.every((p) => p === firstParts);
      if (!uniform) {
        return {
          ok: false,
          equationText: "",
          explanation: `Your loaves have different slice sizes! Slice every loaf into ${targetParts} equal pieces (1/${targetParts} each).`
        };
      }
      return {
        ok: false,
        equationText: "",
        explanation: `Those are 1/${firstParts} pieces (${packedCount} portions), but the order needs 1/${targetParts}-loaf portions. Reset cuts and slice each loaf into ${targetParts} parts!`
      };
    } else {
      const targetHikers = order.hikerCount;
      const parts = partsPerLoaf[0] ?? 1;
      const resultDenom = order.unitDenom * targetHikers;
      const actualDenom = order.unitDenom * parts;
      if (parts === targetHikers && packedCount === targetHikers) {
        return {
          ok: true,
          equationText: `1/${order.unitDenom} \xF7 ${targetHikers} = 1/${resultDenom} loaf each!`,
          explanation: `Subdividing 1/${order.unitDenom} among ${targetHikers} hikers gives each hiker 1/${resultDenom} of a whole loaf.`
        };
      }
      return {
        ok: false,
        equationText: "",
        explanation: `You made ${parts} pieces of 1/${actualDenom}, but ${targetHikers} hikers need equal shares. Reset cuts and divide the 1/${order.unitDenom} piece into ${targetHikers} equal parts!`
      };
    }
  }

  // src/storage.ts
  var STORAGE_KEY = "trail_ration_slicer_records";
  var DEFAULT_RECORD = {
    schemaVersion: 1,
    highScore: 0,
    bestStreak: 0,
    ordersCompleted: 0
  };
  async function loadRecords() {
    const raw = await loadState(STORAGE_KEY, DEFAULT_RECORD);
    if (!raw || typeof raw !== "object") {
      return { ...DEFAULT_RECORD };
    }
    return {
      schemaVersion: 1,
      highScore: Number.isFinite(raw.highScore) ? Math.max(0, Number(raw.highScore)) : 0,
      bestStreak: Number.isFinite(raw.bestStreak) ? Math.max(0, Number(raw.bestStreak)) : 0,
      ordersCompleted: Number.isFinite(raw.ordersCompleted) ? Math.max(0, Number(raw.ordersCompleted)) : 0
    };
  }
  async function persistRecords(record) {
    await saveState(STORAGE_KEY, record);
  }
  function attachAutoSave(getRecord) {
    return registerAutoSave(() => ({ [STORAGE_KEY]: getRecord() }), {
      intervalMs: 12e3
    });
  }

  // src/scenes/KitchenScene.ts
  var LOAF_TEXTURE_BY_FLAVOR = {
    honey: "loaf_honey",
    berry: "loaf_berry",
    maple: "loaf_maple"
  };
  var LOAF_BODY_BOUNDS = {
    honey: { x: 4, y: 5, w: 504, h: 246 },
    berry: { x: 4, y: 26, w: 501, h: 202 },
    maple: { x: 4, y: 20, w: 504, h: 216 }
  };
  var MAX_PARTS_PER_BAR = 6;
  var KitchenScene = class extends import_phaser.default.Scene {
    audio;
    records = {
      schemaVersion: 1,
      highScore: 0,
      bestStreak: 0,
      ordersCompleted: 0
    };
    unsubAutoSave = null;
    // Game State
    screen = "title";
    phase = "choose_mode";
    score = 0;
    streak = 0;
    bestStreak = 0;
    orderIndex = 0;
    endless = false;
    currentOrder = null;
    partsPerLoaf = [];
    packedCount = 0;
    ready = false;
    validating = false;
    // Layout & persistent scene props
    layout;
    bgImage;
    boardImage;
    packImage;
    packTitleText;
    packCountText;
    knifeSprite;
    swipeTrail;
    // Dynamic round objects
    boardLayer;
    packLayer;
    slices = [];
    loafHitZones = [];
    pouchSlots = [];
    // Swipe tracking
    isSwiping = false;
    swipeStartX = 0;
    swipeStartY = 0;
    swipeSlicedLoaves = /* @__PURE__ */ new Set();
    // Bound event listeners for clean shutdown
    boundResize = (gameSize) => {
      this.computeLayout(gameSize.width, gameSize.height);
      this.applyStaticLayout();
      this.rebuildBoardVisuals(false);
      this.rebuildPackVisuals();
    };
    constructor() {
      super({ key: "KitchenScene" });
    }
    setAudio(audio) {
      this.audio = audio;
    }
    preload() {
      this.load.image("camp_counter", "assets/backgrounds/camp_counter.png");
      this.load.image("cutting_board", "assets/sprites/cutting_board.png");
      this.load.image("loaf_honey", "assets/sprites/loaf_honey.png");
      this.load.image("loaf_berry", "assets/sprites/loaf_berry.png");
      this.load.image("loaf_maple", "assets/sprites/loaf_maple.png");
      this.load.image("ration_pouch", "assets/sprites/ration_pouch.png");
      this.load.image("camp_knife", "assets/sprites/camp_knife.png");
      this.load.image("trail_pack", "assets/sprites/trail_pack.png");
    }
    create() {
      this.screen = "title";
      this.phase = "choose_mode";
      this.score = 0;
      this.streak = 0;
      this.orderIndex = 0;
      this.endless = false;
      this.currentOrder = null;
      this.partsPerLoaf = [];
      this.packedCount = 0;
      this.validating = false;
      this.slices = [];
      this.loafHitZones = [];
      this.pouchSlots = [];
      this.createCrumbTexture();
      this.computeLayout(this.scale.width, this.scale.height);
      this.bgImage = this.add.image(0, 0, "camp_counter").setOrigin(0.5);
      this.boardImage = this.add.image(0, 0, "cutting_board").setOrigin(0.5);
      this.packImage = this.add.image(0, 0, "trail_pack").setOrigin(0.5);
      this.packTitleText = this.add.text(0, 0, "TRAIL PACK", {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: "20px",
        color: "#fdf4e1",
        stroke: "#3b2213",
        strokeThickness: 5
      }).setOrigin(0.5);
      this.packCountText = this.add.text(0, 0, "Ready", {
        fontFamily: "VarelaRound, sans-serif",
        fontSize: "15px",
        fontStyle: "bold",
        color: "#fae4b8",
        backgroundColor: "#3b2213cc",
        padding: { x: 10, y: 4 }
      }).setOrigin(0.5);
      this.boardLayer = this.add.container(0, 0).setDepth(5);
      this.packLayer = this.add.container(0, 0).setDepth(6);
      this.knifeSprite = this.add.image(0, 0, "camp_knife").setOrigin(0.5, 0.5).setDepth(20).setAlpha(0);
      this.swipeTrail = this.add.graphics().setDepth(19);
      this.applyStaticLayout();
      this.setupShowcaseTitleBoard();
      this.bindInputHandlers();
      this.bindBusHandlers();
      this.scale.on("resize", this.boundResize);
      this.events.once("shutdown", () => {
        this.scale.off("resize", this.boundResize);
        this.unbindBusHandlers();
        this.unsubAutoSave?.();
        this.unsubAutoSave = null;
      });
      void loadRecords().then((rec) => {
        this.records = rec;
        this.bestStreak = Math.max(this.bestStreak, rec.bestStreak);
        this.emitState();
      });
      this.unsubAutoSave = attachAutoSave(() => this.buildSaveRecord());
      this.ready = true;
      this.emitState();
    }
    createCrumbTexture() {
      if (this.textures.exists("crumb_dot")) return;
      const g = this.make.graphics({ x: 0, y: 0 }, false);
      g.fillStyle(16777215, 1);
      g.fillCircle(6, 6, 5);
      g.generateTexture("crumb_dot", 12, 12);
      g.destroy();
    }
    computeLayout(width, height) {
      const compact = height < 500 || width < 860;
      const playTop = compact ? 74 : 106;
      const playBottom = height - (compact ? 74 : 108);
      const playH = Math.max(180, playBottom - playTop);
      const centerY = playTop + playH * 0.5;
      const boardZoneW = width * 0.62;
      const boardMaxW = boardZoneW * 0.92;
      const boardMaxH = playH * 0.92;
      const boardScale = Math.min(boardMaxW / 504, boardMaxH / 317, 1.38);
      const boardX = width * 0.34;
      const boardY = centerY;
      const surfaceLeft = boardX + (78 - 256) * boardScale;
      const surfaceRight = boardX + (482 - 256) * boardScale;
      const surfaceTop = boardY + (120 - 256) * boardScale;
      const surfaceBottom = boardY + (392 - 256) * boardScale;
      const packZoneW = width * 0.34;
      const packHFactor = compact ? 0.62 : 0.72;
      const packScale = Math.min(packZoneW * 0.85 / 310, playH * packHFactor / 300, 1.05);
      const packX = width * 0.81;
      const packY = compact ? centerY - 6 : centerY + 6;
      this.layout = {
        width,
        height,
        playTop,
        playBottom,
        boardX,
        boardY,
        boardScale,
        surfaceLeft,
        surfaceRight,
        surfaceTop,
        surfaceBottom,
        packX,
        packY,
        packScale
      };
    }
    applyStaticLayout() {
      const { width, height, boardX, boardY, boardScale, packX, packY, packScale } = this.layout;
      const bgScale = Math.max(width / 2048, height / 1024);
      this.bgImage.setPosition(width * 0.5, height * 0.5).setScale(bgScale);
      this.boardImage.setPosition(boardX, boardY).setScale(boardScale);
      this.packImage.setPosition(packX, packY).setScale(packScale);
      const compCenterX = packX + 19 * packScale;
      const packTopEdge = packY - 155 * packScale;
      const packBottomEdge = packY + 158 * packScale;
      const showPackLabels = this.screen !== "title";
      this.packTitleText.setPosition(compCenterX, packTopEdge - 14).setFontSize(height < 500 ? "15px" : "20px").setVisible(showPackLabels);
      this.packCountText.setPosition(compCenterX, packBottomEdge + (height < 500 ? 6 : 12)).setFontSize(height < 500 ? "12px" : "15px").setVisible(showPackLabels);
    }
    setupShowcaseTitleBoard() {
      this.boardLayer.removeAll(true);
      this.packLayer.removeAll(true);
      const { surfaceLeft, surfaceRight, surfaceTop, surfaceBottom, packX, packY, packScale } = this.layout;
      const cx = (surfaceLeft + surfaceRight) * 0.5;
      const cy = (surfaceTop + surfaceBottom) * 0.5;
      const availW = surfaceRight - surfaceLeft;
      const availH = surfaceBottom - surfaceTop;
      const preview1 = this.add.image(cx, cy - availH * 0.22, "loaf_honey").setScale(Math.min(availW * 0.78 / 504, availH * 0.36 / 246));
      const preview2 = this.add.image(cx, cy + availH * 0.22, "loaf_berry").setScale(Math.min(availW * 0.78 / 501, availH * 0.36 / 202));
      this.boardLayer.add([preview1, preview2]);
      const compX = packX + 19 * packScale;
      const compY = packY - 8 * packScale;
      const pouchShadow = this.add.graphics();
      pouchShadow.fillStyle(2494982, 0.3);
      pouchShadow.fillRoundedRect(compX - 58 * packScale, compY - 64 * packScale, 120 * packScale, 134 * packScale, 10);
      const pouch = this.add.image(compX, compY, "ration_pouch").setScale(packScale * 0.52).setAngle(-3);
      this.packLayer.add([pouchShadow, pouch]);
      this.tweens.add({
        targets: pouch,
        angle: 3,
        duration: 2400,
        yoyo: true,
        repeat: -1,
        ease: "Sine.easeInOut"
      });
    }
    // --- Input Handling (Swipe & Tap Slicing) ---
    bindInputHandlers() {
      this.input.on("pointerdown", (pointer) => {
        if (this.screen !== "playing" || this.phase !== "slicing") return;
        this.isSwiping = true;
        this.swipeStartX = pointer.x;
        this.swipeStartY = pointer.y;
        this.swipeSlicedLoaves.clear();
      });
      this.input.on("pointermove", (pointer) => {
        if (!this.isSwiping || this.screen !== "playing" || this.phase !== "slicing") return;
        this.swipeTrail.clear();
        this.swipeTrail.lineStyle(4, 16774084, 0.85);
        this.swipeTrail.beginPath();
        this.swipeTrail.moveTo(this.swipeStartX, this.swipeStartY);
        this.swipeTrail.lineTo(pointer.x, pointer.y);
        this.swipeTrail.strokePath();
        const dist = import_phaser.default.Math.Distance.Between(this.swipeStartX, this.swipeStartY, pointer.x, pointer.y);
        if (dist > 26) {
          const line = new import_phaser.default.Geom.Line(this.swipeStartX, this.swipeStartY, pointer.x, pointer.y);
          for (let i = 0; i < this.loafHitZones.length; i++) {
            if (!this.swipeSlicedLoaves.has(i) && import_phaser.default.Geom.Intersects.LineToRectangle(line, this.loafHitZones[i])) {
              this.swipeSlicedLoaves.add(i);
              this.addCutToLoaf(i, pointer.x);
            }
          }
        }
      });
      this.input.on("pointerup", (pointer) => {
        if (!this.isSwiping) return;
        this.isSwiping = false;
        this.swipeTrail.clear();
        if (this.screen !== "playing" || this.phase !== "slicing") return;
        if (this.swipeSlicedLoaves.size === 0) {
          for (let i = 0; i < this.loafHitZones.length; i++) {
            if (this.loafHitZones[i].contains(pointer.x, pointer.y)) {
              this.addCutToLoaf(i, pointer.x);
              break;
            }
          }
        }
      });
    }
    // --- Event Bus Wiring ---
    onUiStart = () => this.startGame();
    onUiChooseMode = (mode) => this.chooseMode(mode);
    onUiCutAll = () => this.sliceAllOnce();
    onUiToPack = () => this.beginPacking();
    onUiPackNext = () => this.packNextPiece();
    onUiValidate = () => this.runValidation();
    onUiResetCuts = () => this.resetCuts();
    onUiNextOrder = () => this.nextOrder();
    onUiEndless = () => this.startEndless();
    onUiNewShift = () => this.startNewShift();
    bindBusHandlers() {
      gameBus.on("ui:start", this.onUiStart);
      gameBus.on("ui:choose-mode", this.onUiChooseMode);
      gameBus.on("ui:cut-all", this.onUiCutAll);
      gameBus.on("ui:to-pack", this.onUiToPack);
      gameBus.on("ui:pack-next", this.onUiPackNext);
      gameBus.on("ui:validate", this.onUiValidate);
      gameBus.on("ui:reset-cuts", this.onUiResetCuts);
      gameBus.on("ui:next-order", this.onUiNextOrder);
      gameBus.on("ui:endless", this.onUiEndless);
      gameBus.on("ui:new-shift", this.onUiNewShift);
    }
    unbindBusHandlers() {
      gameBus.off("ui:start", this.onUiStart);
      gameBus.off("ui:choose-mode", this.onUiChooseMode);
      gameBus.off("ui:cut-all", this.onUiCutAll);
      gameBus.off("ui:to-pack", this.onUiToPack);
      gameBus.off("ui:pack-next", this.onUiPackNext);
      gameBus.off("ui:validate", this.onUiValidate);
      gameBus.off("ui:reset-cuts", this.onUiResetCuts);
      gameBus.off("ui:next-order", this.onUiNextOrder);
      gameBus.off("ui:endless", this.onUiEndless);
      gameBus.off("ui:new-shift", this.onUiNewShift);
    }
    // --- Public Game Actions ---
    startGame() {
      this.audio?.unlockAndStartBgm();
      this.audio?.playClick();
      this.screen = "playing";
      this.score = 0;
      this.streak = 0;
      this.orderIndex = 0;
      this.endless = false;
      this.loadOrder(0);
    }
    startNewShift() {
      this.audio?.playClick();
      this.screen = "playing";
      this.score = 0;
      this.streak = 0;
      this.orderIndex = 0;
      this.endless = false;
      this.loadOrder(0);
    }
    startEndless() {
      this.audio?.playClick();
      this.screen = "playing";
      this.endless = true;
      this.orderIndex = SHIFT_ORDER_COUNT;
      this.loadOrder(this.orderIndex);
    }
    loadOrder(idx) {
      this.orderIndex = idx;
      this.currentOrder = getOrderForIndex(idx);
      this.phase = "choose_mode";
      this.validating = false;
      this.packedCount = 0;
      const barCount = this.currentOrder.mode === "whole_by_unit" ? this.currentOrder.wholeCount : 1;
      this.partsPerLoaf = Array.from({ length: barCount }, () => 1);
      this.rebuildBoardVisuals(false);
      this.rebuildPackVisuals();
      this.emitState();
    }
    chooseMode(chosen) {
      if (this.screen !== "playing" || this.phase !== "choose_mode" || !this.currentOrder) return;
      this.audio?.unlockAndStartBgm();
      if (chosen === this.currentOrder.mode) {
        this.audio?.playModeOk();
        this.phase = "slicing";
        gameBus.emit("feedback", {
          text: chosen === "whole_by_unit" ? `Spot on! Slicing ${this.currentOrder.wholeCount} wholes into 1/${this.currentOrder.unitDenom} pieces makes more portions.` : `Spot on! Splitting 1/${this.currentOrder.unitDenom} among ${this.currentOrder.hikerCount} hikers makes a smaller unit fraction.`,
          kind: "success",
          durationMs: 2600
        });
        this.rebuildBoardVisuals(false);
        this.rebuildPackVisuals();
        this.emitState();
      } else {
        this.audio?.playError();
        this.streak = 0;
        this.cameras.main.shake(120, 4e-3);
        gameBus.emit("feedback", {
          text: getWrongModeExplanation(this.currentOrder),
          kind: "warn",
          durationMs: 4200
        });
        this.emitState();
      }
    }
    addCutToLoaf(loafIndex, cutHintX) {
      if (this.screen !== "playing" || this.phase !== "slicing" || !this.currentOrder) return;
      const currentParts = this.partsPerLoaf[loafIndex];
      if (currentParts === void 0) return;
      if (currentParts >= MAX_PARTS_PER_BAR) {
        this.audio?.playError();
        gameBus.emit("feedback", {
          text: 'Maximum slices reached! Tap "Reset Cuts" if you want to start over.',
          kind: "info",
          durationMs: 2200
        });
        return;
      }
      this.partsPerLoaf[loafIndex] = currentParts + 1;
      this.audio?.playSlice();
      navigator.vibrate?.(12);
      const zone = this.loafHitZones[loafIndex];
      const slashX = cutHintX && zone ? import_phaser.default.Math.Clamp(cutHintX, zone.left + 12, zone.right - 12) : zone?.centerX ?? this.layout.boardX;
      const slashY = zone?.centerY ?? this.layout.boardY;
      this.playKnifeSlash(slashX, slashY, zone?.height ?? 80);
      this.spawnCrumbs(slashX, slashY, this.currentOrder.loafFlavor);
      this.rebuildBoardVisuals(true);
      this.emitState();
    }
    sliceAllOnce() {
      if (this.screen !== "playing" || this.phase !== "slicing" || !this.currentOrder) return;
      let slicedAny = false;
      for (let i = 0; i < this.partsPerLoaf.length; i++) {
        if (this.partsPerLoaf[i] < MAX_PARTS_PER_BAR) {
          this.partsPerLoaf[i] += 1;
          slicedAny = true;
        }
      }
      if (!slicedAny) {
        this.audio?.playError();
        gameBus.emit("feedback", {
          text: 'Maximum slices reached! Tap "Reset Cuts" to start fresh.',
          kind: "info",
          durationMs: 2200
        });
        return;
      }
      this.audio?.playSlice();
      navigator.vibrate?.(12);
      const midZone = this.loafHitZones[Math.floor(this.loafHitZones.length / 2)];
      if (midZone) {
        this.playKnifeSlash(midZone.centerX, midZone.centerY, midZone.height * 1.4);
        this.spawnCrumbs(midZone.centerX, midZone.centerY, this.currentOrder.loafFlavor);
      }
      this.rebuildBoardVisuals(true);
      this.emitState();
    }
    resetCuts() {
      if (this.screen !== "playing" || !this.currentOrder) return;
      if (this.phase !== "slicing" && this.phase !== "packing") return;
      this.audio?.playClick();
      this.phase = "slicing";
      this.packedCount = 0;
      this.validating = false;
      this.partsPerLoaf = this.partsPerLoaf.map(() => 1);
      this.rebuildBoardVisuals(false);
      this.rebuildPackVisuals();
      gameBus.emit("feedback", {
        text: "Cutting board reset! Ready for fresh slices.",
        kind: "info",
        durationMs: 1800
      });
      this.emitState();
    }
    beginPacking() {
      if (this.screen !== "playing" || this.phase !== "slicing" || !this.currentOrder) return;
      if (!this.partsPerLoaf.some((p) => p > 1)) return;
      this.audio?.playClick();
      this.phase = "packing";
      this.packedCount = 0;
      this.validating = false;
      this.rebuildBoardVisuals(false);
      this.rebuildPackVisuals();
      this.emitState();
    }
    packNextPiece() {
      if (this.screen !== "playing" || this.phase !== "packing") return;
      const next = this.slices.find((s) => !s.packed);
      if (next) {
        this.packSlice(next);
      }
    }
    packSlice(slice) {
      if (slice.packed || this.phase !== "packing") return;
      slice.packed = true;
      slice.container.disableInteractive();
      this.packedCount += 1;
      this.audio?.playPack();
      navigator.vibrate?.(10);
      const slotIdx = Math.min(this.packedCount - 1, Math.max(0, this.pouchSlots.length - 1));
      const slot = this.pouchSlots[slotIdx] ?? { x: this.layout.packX, y: this.layout.packY };
      const targetX = slot.x;
      const targetY = slot.y;
      this.tweens.add({
        targets: slice.container,
        x: targetX,
        y: targetY,
        scaleX: 0.42,
        scaleY: 0.42,
        alpha: 0.15,
        duration: 210,
        ease: "Cubic.easeIn",
        onComplete: () => {
          slice.container.setVisible(false);
          this.rebuildPackVisuals();
          this.emitState();
          if (this.packedCount >= this.slices.length && !this.validating) {
            this.validating = true;
            this.time.delayedCall(260, () => this.runValidation());
          }
        }
      });
    }
    runValidation() {
      if (!this.currentOrder || this.phase !== "packing") return;
      const res = validatePackedOrder(this.currentOrder, this.partsPerLoaf, this.packedCount);
      if (res.ok) {
        this.phase = "complete";
        this.streak += 1;
        this.bestStreak = Math.max(this.bestStreak, this.streak);
        const bonus = Math.min(this.streak - 1, 5) * 25;
        this.score += 100 + bonus;
        this.records.highScore = Math.max(this.records.highScore, this.score);
        this.records.bestStreak = Math.max(this.records.bestStreak, this.bestStreak);
        this.records.ordersCompleted += 1;
        void persistRecords(this.buildSaveRecord());
        this.audio?.playComplete();
        this.spawnCelebrationBurst(this.layout.packX, this.layout.packY);
        this.emitState();
        gameBus.emit("order:validated", res);
      } else {
        this.validating = false;
        this.streak = 0;
        this.audio?.playError();
        this.cameras.main.shake(150, 5e-3);
        gameBus.emit("feedback", {
          text: res.explanation,
          kind: "warn",
          durationMs: 5200
        });
        this.time.delayedCall(900, () => {
          if (this.phase === "packing" && !this.validating) {
            this.phase = "slicing";
            this.packedCount = 0;
            this.partsPerLoaf = this.partsPerLoaf.map(() => 1);
            this.rebuildBoardVisuals(false);
            this.rebuildPackVisuals();
            this.emitState();
          }
        });
        this.emitState();
      }
    }
    nextOrder() {
      if (this.screen !== "playing") return;
      this.audio?.playClick();
      const nextIdx = this.orderIndex + 1;
      if (!this.endless && nextIdx >= SHIFT_ORDER_COUNT) {
        this.screen = "gameover";
        this.emitState();
        gameBus.emit("shift:complete", this.getSnapshot());
        return;
      }
      this.loadOrder(nextIdx);
    }
    // --- Visual Builders ---
    rebuildBoardVisuals(animatePop) {
      if (this.screen === "title" || !this.currentOrder) return;
      this.boardLayer.removeAll(true);
      this.slices = [];
      this.loafHitZones = [];
      const order = this.currentOrder;
      const { surfaceLeft, surfaceRight, surfaceTop, surfaceBottom } = this.layout;
      const availW = surfaceRight - surfaceLeft;
      const availH = surfaceBottom - surfaceTop;
      const centerX = (surfaceLeft + surfaceRight) * 0.5;
      const texKey = LOAF_TEXTURE_BY_FLAVOR[order.loafFlavor];
      const body = LOAF_BODY_BOUNDS[order.loafFlavor];
      if (order.mode === "whole_by_unit") {
        const count = order.wholeCount;
        const rowGap = count >= 4 ? 10 : 14;
        const maxBarH = (availH - rowGap * (count - 1) - 16) / count;
        const barW = Math.min(availW * 0.88, maxBarH * 3.1);
        const barH = Math.min(maxBarH, barW * (body.h / body.w));
        const totalStackH = count * barH + (count - 1) * rowGap;
        const startY = surfaceTop + (availH - totalStackH) * 0.5 + barH * 0.5;
        for (let loafIdx = 0; loafIdx < count; loafIdx++) {
          const y = startY + loafIdx * (barH + rowGap);
          const parts = this.partsPerLoaf[loafIdx] ?? 1;
          const gap = parts > 1 ? 6 : 0;
          const totalGap = gap * (parts - 1);
          const pieceW = (barW - totalGap) / parts;
          const leftEdge = centerX - barW * 0.5;
          this.loafHitZones.push(new import_phaser.default.Geom.Rectangle(leftEdge - 8, y - barH * 0.5 - 4, barW + 16, barH + 8));
          for (let s = 0; s < parts; s++) {
            const pieceCenterX = leftEdge + s * (pieceW + gap) + pieceW * 0.5;
            const label = getPieceFractionLabel(order, parts);
            this.createSliceVisual({
              loafIndex: loafIdx,
              sliceIndex: s,
              texKey,
              body,
              u0: s / parts,
              u1: (s + 1) / parts,
              x: pieceCenterX,
              y,
              width: pieceW,
              height: barH,
              label,
              animatePop
            });
          }
        }
      } else {
        const startDenom = order.unitDenom;
        const parts = this.partsPerLoaf[0] ?? 1;
        const barW = availW * 0.9;
        const barH = Math.min(availH * 0.54, barW * (body.h / body.w));
        const centerY = surfaceTop + availH * 0.52;
        const leftEdge = centerX - barW * 0.5;
        const topEdge = centerY - barH * 0.5;
        const g = this.add.graphics();
        const activeSectionW = barW / startDenom;
        g.fillStyle(16643297, 0.24);
        g.fillRoundedRect(leftEdge, topEdge, barW, barH, 10);
        g.lineStyle(3, 3875347, 0.65);
        this.drawDashedRect(g, leftEdge, topEdge, barW, barH, 10, 6);
        for (let d = 1; d < startDenom; d++) {
          const dx = leftEdge + d * activeSectionW;
          g.lineStyle(2.5, 3875347, 0.5);
          this.drawDashedLine(g, dx, topEdge, dx, topEdge + barH, 6, 5);
        }
        if (parts > 1) {
          const totalSub = startDenom * parts;
          const subW = barW / totalSub;
          g.lineStyle(1.5, 2972220, 0.42);
          for (let k = 1; k < totalSub; k++) {
            if (k % parts === 0) continue;
            const sx = leftEdge + k * subW;
            this.drawDashedLine(g, sx, topEdge + 3, sx, topEdge + barH - 3, 4, 4);
          }
        }
        this.boardLayer.add(g);
        const wholeCaption = this.add.text(centerX, topEdge - 18, `1 Whole Loaf (starting piece: 1/${startDenom})`, {
          fontFamily: "LilitaOne, sans-serif",
          fontSize: this.layout.height < 500 ? "14px" : "17px",
          color: "#fdf4e1",
          stroke: "#3b2213",
          strokeThickness: 4
        }).setOrigin(0.5);
        this.boardLayer.add(wholeCaption);
        const ghostCenterX = leftEdge + activeSectionW + (barW - activeSectionW) * 0.5;
        const ghostLabel = this.add.text(
          ghostCenterX,
          centerY,
          parts > 1 ? `Rest of whole loaf
(${startDenom * parts} equal parts total)` : `Rest of whole loaf
(${startDenom - 1}/${startDenom} already packed)`,
          {
            fontFamily: "VarelaRound, sans-serif",
            fontSize: this.layout.height < 500 ? "12px" : "14px",
            fontStyle: "bold",
            color: "#3b2213",
            align: "center"
          }
        ).setOrigin(0.5).setAlpha(0.78);
        this.boardLayer.add(ghostLabel);
        this.loafHitZones.push(
          new import_phaser.default.Geom.Rectangle(leftEdge - 10, topEdge - 10, Math.max(activeSectionW + 20, 90), barH + 20)
        );
        const gap = parts > 1 ? 4 : 0;
        const totalGap = gap * (parts - 1);
        const pieceW = (activeSectionW - totalGap) / parts;
        const label = getPieceFractionLabel(order, parts);
        for (let s = 0; s < parts; s++) {
          const pieceCenterX = leftEdge + s * (pieceW + gap) + pieceW * 0.5;
          const u0 = s / (startDenom * parts);
          const u1 = (s + 1) / (startDenom * parts);
          this.createSliceVisual({
            loafIndex: 0,
            sliceIndex: s,
            texKey,
            body,
            u0,
            u1,
            x: pieceCenterX,
            y: centerY,
            width: pieceW,
            height: barH,
            label,
            animatePop
          });
        }
      }
    }
    createSliceVisual(cfg) {
      const container = this.add.container(cfg.x, cfg.y);
      const shadow = this.add.graphics();
      shadow.fillStyle(2494982, 0.34);
      shadow.fillRoundedRect(-cfg.width * 0.5 + 3, -cfg.height * 0.5 + 4, cfg.width, cfg.height, 6);
      container.add(shadow);
      const cropX = cfg.body.x + cfg.u0 * cfg.body.w;
      const cropW = Math.max(4, (cfg.u1 - cfg.u0) * cfg.body.w);
      const cropY = cfg.body.y;
      const cropH = cfg.body.h;
      const scaleX = cfg.width / cropW;
      const scaleY = cfg.height / cropH;
      const sprite = this.add.image(0, 0, cfg.texKey);
      sprite.setCrop(cropX, cropY, cropW, cropH);
      const cropCenterX = cropX + cropW * 0.5;
      const cropCenterY = cropY + cropH * 0.5;
      sprite.setPosition((256 - cropCenterX) * scaleX, (128 - cropCenterY) * scaleY);
      sprite.setScale(scaleX, scaleY);
      container.add(sprite);
      if (this.phase === "packing") {
        const outline = this.add.graphics();
        outline.lineStyle(3, 16234291, 0.95);
        outline.strokeRoundedRect(-cfg.width * 0.5, -cfg.height * 0.5, cfg.width, cfg.height, 6);
        container.add(outline);
      }
      const compact = this.layout.height < 500 || cfg.width < 52;
      const fontSize = compact ? 13 : 17;
      const badgeText = this.add.text(0, 0, cfg.label, {
        fontFamily: "LilitaOne, sans-serif",
        fontSize: `${fontSize}px`,
        color: "#2c190d"
      }).setOrigin(0.5);
      const padX = compact ? 5 : 8;
      const padY = compact ? 2 : 3;
      const bw = Math.max(26, badgeText.width + padX * 2);
      const bh = badgeText.height + padY * 2;
      const badgeBg = this.add.graphics();
      badgeBg.fillStyle(16775656, 0.95);
      badgeBg.lineStyle(2.5, 2972220, 1);
      badgeBg.fillRoundedRect(-bw * 0.5, -bh * 0.5, bw, bh, 8);
      badgeBg.strokeRoundedRect(-bw * 0.5, -bh * 0.5, bw, bh, 8);
      container.add([badgeBg, badgeText]);
      const visual = {
        loafIndex: cfg.loafIndex,
        sliceIndex: cfg.sliceIndex,
        container,
        sprite,
        badgeBg,
        badgeText,
        homeX: cfg.x,
        homeY: cfg.y,
        width: cfg.width,
        height: cfg.height,
        packed: false
      };
      if (this.phase === "packing") {
        const hitW = Math.max(44, cfg.width);
        const hitH = Math.max(44, cfg.height);
        container.setSize(hitW, hitH);
        container.setInteractive({ useHandCursor: true, draggable: true });
        this.input.setDraggable(container);
        let downX = 0;
        let downY = 0;
        container.on("pointerdown", (p) => {
          if (visual.packed) return;
          downX = p.x;
          downY = p.y;
          container.setDepth(15);
          this.tweens.add({ targets: container, scaleX: 1.08, scaleY: 1.08, duration: 90 });
        });
        container.on("drag", (_p, dragX, dragY) => {
          if (visual.packed) return;
          container.setPosition(dragX, dragY);
        });
        container.on("pointerup", (p) => {
          if (visual.packed) return;
          const moveDist = import_phaser.default.Math.Distance.Between(downX, downY, p.x, p.y);
          const droppedOnPack = p.x > this.layout.width * 0.56;
          if (moveDist < 16 || droppedOnPack) {
            this.packSlice(visual);
          } else {
            container.setDepth(0);
            this.tweens.add({
              targets: container,
              x: visual.homeX,
              y: visual.homeY,
              scaleX: 1,
              scaleY: 1,
              duration: 180,
              ease: "Back.easeOut"
            });
          }
        });
      }
      if (cfg.animatePop) {
        container.setScale(0.92);
        this.tweens.add({
          targets: container,
          scaleX: 1,
          scaleY: 1,
          duration: 160,
          ease: "Back.easeOut"
        });
      }
      this.boardLayer.add(container);
      this.slices.push(visual);
    }
    rebuildPackVisuals() {
      if (this.screen === "title" || !this.currentOrder) return;
      this.packTitleText.setVisible(true);
      this.packCountText.setVisible(true);
      this.packLayer.removeAll(true);
      this.pouchSlots = [];
      const order = this.currentOrder;
      const { packX, packY, packScale } = this.layout;
      const compX = packX + 19 * packScale;
      const compY = packY - 10 * packScale;
      const compW = 148 * packScale;
      const compH = 228 * packScale;
      if (order.mode === "unit_by_whole") {
        const hikers = order.hikerCount;
        const cols = hikers <= 2 ? 1 : 2;
        const rows = Math.ceil(hikers / cols);
        const cellW = compW / cols;
        const cellH = compH / rows;
        const pouchScale = Math.min(cellW * 0.88 / 226, cellH * 0.82 / 248, 0.42 * packScale);
        for (let i = 0; i < hikers; i++) {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const sx = compX - compW * 0.5 + (c + 0.5) * cellW;
          const sy = compY - compH * 0.5 + (r + 0.5) * cellH;
          const filled = i < this.packedCount;
          this.pouchSlots.push({ x: sx, y: sy, filled });
          if (filled) {
            const sh = this.add.graphics();
            sh.fillStyle(2494982, 0.34);
            sh.fillRoundedRect(
              sx - 110 * pouchScale + 3,
              sy - 120 * pouchScale + 4,
              220 * pouchScale,
              240 * pouchScale,
              6
            );
            this.packLayer.add(sh);
          }
          const pouch = this.add.image(sx, sy, "ration_pouch").setScale(pouchScale).setAlpha(filled ? 1 : 0.45);
          this.packLayer.add(pouch);
          const labelText = filled ? getPieceFractionLabel(order, this.partsPerLoaf[0] ?? 1) : `Hiker ${i + 1}`;
          const tag = this.add.text(sx, sy + 6, labelText, {
            fontFamily: "LilitaOne, sans-serif",
            fontSize: this.layout.height < 500 ? "12px" : "14px",
            color: filled ? "#1c4a2a" : "#4a2a12",
            backgroundColor: filled ? "#e3f5e4ee" : "#fff5deee",
            padding: { x: 5, y: 2 }
          }).setOrigin(0.5);
          this.packLayer.add(tag);
        }
        this.packCountText.setText(`Hikers: ${this.packedCount} / ${hikers}`);
      } else {
        const totalSlices = this.partsPerLoaf.reduce((sum, p) => sum + p, 0);
        const displaySlots = Math.max(totalSlices, this.packedCount, 4);
        const cols = displaySlots <= 6 ? 2 : 3;
        const rows = Math.ceil(displaySlots / cols);
        const cellW = compW / cols;
        const cellH = compH / rows;
        const pouchScale = Math.min(cellW * 0.92 / 226, cellH * 0.92 / 248, 0.34 * packScale);
        for (let i = 0; i < displaySlots; i++) {
          const c = i % cols;
          const r = Math.floor(i / cols);
          const sx = compX - compW * 0.5 + (c + 0.5) * cellW;
          const sy = compY - compH * 0.5 + (r + 0.5) * cellH;
          const filled = i < this.packedCount;
          this.pouchSlots.push({ x: sx, y: sy, filled });
          if (filled) {
            const sh = this.add.graphics();
            sh.fillStyle(2494982, 0.32);
            sh.fillRoundedRect(
              sx - 110 * pouchScale + 2,
              sy - 120 * pouchScale + 3,
              220 * pouchScale,
              240 * pouchScale,
              5
            );
            this.packLayer.add(sh);
            const pouch = this.add.image(sx, sy, "ration_pouch").setScale(pouchScale);
            this.packLayer.add(pouch);
          } else if (this.phase === "packing" && i < totalSlices) {
            const g = this.add.graphics();
            g.lineStyle(1.5, 6043162, 0.45);
            g.strokeRoundedRect(sx - cellW * 0.38, sy - cellH * 0.38, cellW * 0.76, cellH * 0.76, 5);
            this.packLayer.add(g);
          }
        }
        this.packCountText.setText(
          this.phase === "packing" || this.packedCount > 0 ? `Packed: ${this.packedCount} pouches` : "Waiting for slices"
        );
      }
    }
    // --- Effects & Juice ---
    playKnifeSlash(x, y, spanH) {
      this.tweens.killTweensOf(this.knifeSprite);
      this.knifeSprite.setPosition(x, y - spanH * 0.75).setScale(0.72).setAngle(12).setAlpha(1);
      this.tweens.add({
        targets: this.knifeSprite,
        y: y + spanH * 0.65,
        angle: -8,
        alpha: 0,
        duration: 210,
        ease: "Cubic.easeOut"
      });
    }
    spawnCrumbs(x, y, flavor) {
      const palette = flavor === "berry" ? [12073787, 3886458, 15254664] : flavor === "maple" ? [8012317, 4530706, 14721347] : [15909458, 13932085, 9347922];
      for (let i = 0; i < 12; i++) {
        const color = palette[i % palette.length];
        const dot = this.add.image(x, y, "crumb_dot").setTint(color).setDepth(18).setScale(import_phaser.default.Math.FloatBetween(0.35, 0.85));
        const angle = import_phaser.default.Math.FloatBetween(0, Math.PI * 2);
        const speed = import_phaser.default.Math.FloatBetween(24, 72);
        this.tweens.add({
          targets: dot,
          x: x + Math.cos(angle) * speed,
          y: y + Math.sin(angle) * speed,
          alpha: 0,
          scale: 0.1,
          duration: import_phaser.default.Math.Between(240, 420),
          ease: "Quad.easeOut",
          onComplete: () => dot.destroy()
        });
      }
    }
    spawnCelebrationBurst(x, y) {
      const colors = [16234291, 4887136, 16643297, 14248760];
      for (let i = 0; i < 24; i++) {
        const dot = this.add.image(x, y, "crumb_dot").setTint(colors[i % colors.length]).setDepth(22).setScale(import_phaser.default.Math.FloatBetween(0.5, 1.1));
        const angle = i / 24 * Math.PI * 2 + import_phaser.default.Math.FloatBetween(-0.15, 0.15);
        const dist = import_phaser.default.Math.FloatBetween(55, 130);
        this.tweens.add({
          targets: dot,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist,
          alpha: 0,
          scale: 0.15,
          duration: import_phaser.default.Math.Between(420, 680),
          ease: "Cubic.easeOut",
          onComplete: () => dot.destroy()
        });
      }
    }
    drawDashedLine(g, x1, y1, x2, y2, dash, gap) {
      const dist = import_phaser.default.Math.Distance.Between(x1, y1, x2, y2);
      const dx = (x2 - x1) / dist;
      const dy = (y2 - y1) / dist;
      let pos = 0;
      while (pos < dist) {
        const end = Math.min(pos + dash, dist);
        g.beginPath();
        g.moveTo(x1 + dx * pos, y1 + dy * pos);
        g.lineTo(x1 + dx * end, y1 + dy * end);
        g.strokePath();
        pos += dash + gap;
      }
    }
    drawDashedRect(g, x, y, w, h, dash, gap) {
      this.drawDashedLine(g, x, y, x + w, y, dash, gap);
      this.drawDashedLine(g, x + w, y, x + w, y + h, dash, gap);
      this.drawDashedLine(g, x + w, y + h, x, y + h, dash, gap);
      this.drawDashedLine(g, x, y + h, x, y, dash, gap);
    }
    // --- Snapshot & Persistence ---
    buildSaveRecord() {
      return {
        schemaVersion: 1,
        highScore: Math.max(this.records.highScore, this.score),
        bestStreak: Math.max(this.records.bestStreak, this.bestStreak),
        ordersCompleted: this.records.ordersCompleted
      };
    }
    getSnapshot() {
      return {
        screen: this.screen,
        phase: this.phase,
        score: this.score,
        lives: 3,
        streak: this.streak,
        bestStreak: this.bestStreak,
        highScore: Math.max(this.records.highScore, this.score),
        orderIndex: this.orderIndex,
        totalShiftOrders: SHIFT_ORDER_COUNT,
        endless: this.endless,
        currentOrder: this.currentOrder,
        cutsPerLoaf: [...this.partsPerLoaf],
        packedCount: this.packedCount,
        totalSlices: this.partsPerLoaf.reduce((a, b) => a + b, 0),
        ready: this.ready,
        player: {
          x: Math.round(this.layout?.boardX ?? 0),
          y: Math.round(this.layout?.boardY ?? 0)
        }
      };
    }
    emitState() {
      gameBus.emit("state:update", this.getSnapshot());
    }
  };

  // src/ui.ts
  function byId(id) {
    const el = document.getElementById(id);
    if (!el) throw new Error(`Missing required DOM element: #${id}`);
    return el;
  }
  var UIController = class {
    topHud = byId("top-hud");
    bottomDock = byId("bottom-dock");
    hudOrder = byId("hud-order");
    hudScore = byId("hud-score");
    hudStreak = byId("hud-streak");
    ticketCrew = byId("ticket-crew");
    ticketEq = byId("ticket-eq");
    ticketPrompt = byId("ticket-prompt");
    btnResetCuts = byId("btn-reset-cuts");
    btnMute = byId("btn-mute");
    feedbackBanner = byId("feedback-banner");
    feedbackTimer = null;
    modePanel = byId("mode-panel");
    btnModeWhole = byId("btn-mode-whole");
    btnModeUnit = byId("btn-mode-unit");
    sliceBar = byId("slice-bar");
    sliceHint = byId("slice-hint");
    btnCutAll = byId("btn-cut-all");
    btnToPack = byId("btn-to-pack");
    packBar = byId("pack-bar");
    packHint = byId("pack-hint");
    btnPackNext = byId("btn-pack-next");
    btnValidate = byId("btn-validate");
    titleModal = byId("title-modal");
    btnStart = byId("btn-start");
    titleBest = byId("title-best");
    completeModal = byId("complete-modal");
    completeEq = byId("complete-eq");
    completeNote = byId("complete-note");
    btnNextOrder = byId("btn-next-order");
    summaryModal = byId("summary-modal");
    sumScore = byId("sum-score");
    sumStreak = byId("sum-streak");
    sumHigh = byId("sum-high");
    btnEndless = byId("btn-endless");
    btnNewShift = byId("btn-new-shift");
    isCoarse = window.matchMedia?.("(pointer: coarse)").matches ?? false;
    constructor() {
      this.bindControls();
      this.bindEvents();
    }
    bindControls() {
      this.btnStart.addEventListener("click", () => gameBus.emit("ui:start"));
      this.btnModeWhole.addEventListener("click", () => gameBus.emit("ui:choose-mode", "whole_by_unit"));
      this.btnModeUnit.addEventListener("click", () => gameBus.emit("ui:choose-mode", "unit_by_whole"));
      this.btnCutAll.addEventListener("click", () => gameBus.emit("ui:cut-all"));
      this.btnToPack.addEventListener("click", () => gameBus.emit("ui:to-pack"));
      this.btnPackNext.addEventListener("click", () => gameBus.emit("ui:pack-next"));
      this.btnValidate.addEventListener("click", () => gameBus.emit("ui:validate"));
      this.btnResetCuts.addEventListener("click", () => gameBus.emit("ui:reset-cuts"));
      this.btnNextOrder.addEventListener("click", () => gameBus.emit("ui:next-order"));
      this.btnEndless.addEventListener("click", () => gameBus.emit("ui:endless"));
      this.btnNewShift.addEventListener("click", () => gameBus.emit("ui:new-shift"));
      this.btnMute.addEventListener("click", () => gameBus.emit("ui:toggle-mute"));
    }
    bindEvents() {
      gameBus.on("state:update", (snap) => this.render(snap));
      gameBus.on("feedback", ({ text, kind, durationMs }) => {
        this.showFeedback(text, kind, durationMs ?? 3600);
      });
      gameBus.on("order:validated", (res) => this.showOrderComplete(res));
      gameBus.on("shift:complete", (snap) => this.showShiftSummary(snap));
    }
    setMuteLabel(muted) {
      this.btnMute.textContent = muted ? "Muted" : "Sound On";
    }
    showFeedback(text, kind, durationMs) {
      this.feedbackBanner.textContent = text;
      this.feedbackBanner.className = kind;
      this.feedbackBanner.classList.remove("hidden");
      if (this.feedbackTimer !== null) {
        window.clearTimeout(this.feedbackTimer);
      }
      this.feedbackTimer = window.setTimeout(() => {
        this.feedbackBanner.classList.add("hidden");
        this.feedbackTimer = null;
      }, durationMs);
    }
    hideFeedback() {
      this.feedbackBanner.classList.add("hidden");
      if (this.feedbackTimer !== null) {
        window.clearTimeout(this.feedbackTimer);
        this.feedbackTimer = null;
      }
    }
    showOrderComplete(res) {
      this.hideFeedback();
      this.completeEq.textContent = res.equationText;
      this.completeNote.textContent = res.explanation;
      this.completeModal.classList.remove("hidden");
    }
    showShiftSummary(snap) {
      this.hideFeedback();
      this.completeModal.classList.add("hidden");
      this.sumScore.textContent = String(snap.score);
      this.sumStreak.textContent = String(snap.bestStreak);
      this.sumHigh.textContent = String(snap.highScore);
      this.summaryModal.classList.remove("hidden");
    }
    render(snap) {
      if (snap.ready && this.btnStart.disabled) {
        this.btnStart.disabled = false;
        this.btnStart.innerHTML = '<span class="btn-title">Start Packing</span>';
      }
      if (snap.highScore > 0) {
        this.titleBest.textContent = `Best Score: ${snap.highScore}  \u2022  Best Streak: ${snap.bestStreak}`;
        this.titleBest.classList.remove("hidden");
      }
      const isTitle = snap.screen === "title";
      const isPlaying = snap.screen === "playing";
      const isOver = snap.screen === "gameover";
      this.titleModal.classList.toggle("hidden", !isTitle);
      this.topHud.classList.toggle("hidden", !isPlaying);
      this.bottomDock.classList.toggle("hidden", !isPlaying || snap.phase === "complete");
      if (!isOver) {
        this.summaryModal.classList.add("hidden");
      }
      if (snap.phase !== "complete") {
        this.completeModal.classList.add("hidden");
      }
      if (!isPlaying || !snap.currentOrder) return;
      const order = snap.currentOrder;
      this.hudOrder.textContent = snap.endless ? `#${snap.orderIndex + 1}` : `${Math.min(snap.orderIndex + 1, snap.totalShiftOrders)} / ${snap.totalShiftOrders}`;
      this.hudScore.textContent = String(snap.score);
      this.hudStreak.textContent = String(snap.streak);
      this.ticketCrew.textContent = order.crewName;
      this.ticketPrompt.textContent = order.prompt;
      if (snap.phase === "choose_mode") {
        this.ticketEq.textContent = "Step 1: Pick Mode";
      } else {
        this.ticketEq.textContent = getEquationPrompt(order);
      }
      const canReset = snap.phase === "slicing" || snap.phase === "packing";
      this.btnResetCuts.classList.toggle("hidden", !canReset);
      this.modePanel.classList.toggle("hidden", snap.phase !== "choose_mode");
      this.sliceBar.classList.toggle("hidden", snap.phase !== "slicing");
      this.packBar.classList.toggle("hidden", snap.phase !== "packing");
      if (snap.phase === "slicing") {
        const verb = this.isCoarse ? "Swipe or tap" : "Swipe or click";
        const anyCut = snap.cutsPerLoaf.some((p) => p > 1);
        const targetParts = getTargetPartsPerBar(order);
        const allAtTarget = snap.cutsPerLoaf.every((p) => p === targetParts);
        this.sliceHint.textContent = order.mode === "whole_by_unit" ? `${verb} each loaf to slice into 1/${order.unitDenom} pieces.` : `${verb} the 1/${order.unitDenom} loaf to divide among ${order.hikerCount} hikers.`;
        this.btnToPack.disabled = !anyCut;
        this.btnToPack.classList.toggle("btn-pulse", allAtTarget);
      }
      if (snap.phase === "packing") {
        const remaining = Math.max(0, snap.totalSlices - snap.packedCount);
        const verb = this.isCoarse ? "Drag or tap" : "Drag or click";
        this.packHint.textContent = remaining > 0 ? `${verb} each piece into the kraft pouches (${snap.packedCount} / ${snap.totalSlices} packed).` : "All pieces packed! Checking trail ration order...";
        this.btnPackNext.classList.toggle("hidden", remaining === 0);
        this.btnValidate.classList.toggle("hidden", remaining > 0);
      }
    }
  };

  // src/main.ts
  async function boot() {
    if (document.fonts?.ready) {
      try {
        await document.fonts.ready;
      } catch {
      }
    }
    const audio = new KitchenAudio();
    void audio.init();
    const ui = new UIController();
    ui.setMuteLabel(audio.isMuted());
    gameBus.on("ui:toggle-mute", () => {
      audio.unlockAndStartBgm();
      const muted = audio.toggleMute();
      ui.setMuteLabel(muted);
    });
    const kitchenScene = new KitchenScene();
    kitchenScene.setAudio(audio);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-root",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#2b180c",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR",
        roundPixels: false
      },
      scene: [kitchenScene]
    });
    game.events.once(import_phaser2.default.Core.Events.READY, () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    window.addEventListener("keydown", (e) => {
      const snap = kitchenScene.getSnapshot();
      if (e.key === "m" || e.key === "M") {
        gameBus.emit("ui:toggle-mute");
        return;
      }
      if (snap.screen === "title" && (e.key === "Enter" || e.key === " ")) {
        e.preventDefault();
        kitchenScene.startGame();
        return;
      }
      if (snap.screen !== "playing") return;
      if (snap.phase === "choose_mode") {
        if (e.key === "1") kitchenScene.chooseMode("whole_by_unit");
        if (e.key === "2") kitchenScene.chooseMode("unit_by_whole");
      } else if (snap.phase === "slicing") {
        if (e.key === "r" || e.key === "R") kitchenScene.resetCuts();
        if (e.key === " ") {
          e.preventDefault();
          kitchenScene.sliceAllOnce();
        }
        if (e.key === "Enter") kitchenScene.beginPacking();
      } else if (snap.phase === "packing") {
        if (e.key === "r" || e.key === "R") kitchenScene.resetCuts();
        if (e.key === " ") {
          e.preventDefault();
          kitchenScene.packNextPiece();
        }
      } else if (snap.phase === "complete") {
        if (e.key === "Enter" || e.key === " ") {
          e.preventDefault();
          kitchenScene.nextOrder();
        }
      }
    });
    const handle = {
      get state() {
        return kitchenScene.getSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds * 1e3 / steps;
        const now = performance.now();
        for (let i = 0; i < steps; i++) {
          game.step(now + i * dt, dt);
        }
      },
      pause() {
        game.scene.pause("KitchenScene");
      },
      resume() {
        game.scene.resume("KitchenScene");
      },
      startGame() {
        kitchenScene.startGame();
      },
      chooseMode(mode) {
        kitchenScene.chooseMode(mode);
      },
      sliceAllOnce() {
        kitchenScene.sliceAllOnce();
      },
      beginPacking() {
        kitchenScene.beginPacking();
      },
      packNextPiece() {
        kitchenScene.packNextPiece();
      },
      resetCuts() {
        kitchenScene.resetCuts();
      },
      nextOrder() {
        kitchenScene.nextOrder();
      }
    };
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLXNLOGlxQS9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2V2ZW50cy50cyIsICIuLi9zcmMvc2NlbmVzL0tpdGNoZW5TY2VuZS50cyIsICIuLi9zcmMvb3JkZXJzLnRzIiwgIi4uL3NyYy9zdG9yYWdlLnRzIiwgIi4uL3NyYy91aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgS2l0Y2hlbkF1ZGlvIH0gZnJvbSAnLi9hdWRpbyc7XG5pbXBvcnQgeyBnYW1lQnVzIH0gZnJvbSAnLi9ldmVudHMnO1xuaW1wb3J0IHsgS2l0Y2hlblNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvS2l0Y2hlblNjZW5lJztcbmltcG9ydCB0eXBlIHsgR2FtZUhhbmRsZSwgR2FtZVN0YXRlU25hcHNob3QgfSBmcm9tICcuL3R5cGVzJztcbmltcG9ydCB7IFVJQ29udHJvbGxlciB9IGZyb20gJy4vdWknO1xuXG5hc3luYyBmdW5jdGlvbiBib290KCk6IFByb21pc2U8dm9pZD4ge1xuICAvLyBXYWl0IGZvciBsb2NhbCBPRkwgQGZvbnQtZmFjZSBmb250cyBiZWZvcmUgcmVuZGVyaW5nIENhbnZhcyB0ZXh0XG4gIGlmIChkb2N1bWVudC5mb250cz8ucmVhZHkpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgZG9jdW1lbnQuZm9udHMucmVhZHk7XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBDb250aW51ZSB3aXRoIGZhbGxiYWNrIGZvbnRzIGlmIGJyb3dzZXIgZm9udCBBUEkgcmVqZWN0c1xuICAgIH1cbiAgfVxuXG4gIGNvbnN0IGF1ZGlvID0gbmV3IEtpdGNoZW5BdWRpbygpO1xuICB2b2lkIGF1ZGlvLmluaXQoKTtcblxuICBjb25zdCB1aSA9IG5ldyBVSUNvbnRyb2xsZXIoKTtcbiAgdWkuc2V0TXV0ZUxhYmVsKGF1ZGlvLmlzTXV0ZWQoKSk7XG5cbiAgZ2FtZUJ1cy5vbigndWk6dG9nZ2xlLW11dGUnLCAoKSA9PiB7XG4gICAgYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCBtdXRlZCA9IGF1ZGlvLnRvZ2dsZU11dGUoKTtcbiAgICB1aS5zZXRNdXRlTGFiZWwobXV0ZWQpO1xuICB9KTtcblxuICBjb25zdCBraXRjaGVuU2NlbmUgPSBuZXcgS2l0Y2hlblNjZW5lKCk7XG4gIGtpdGNoZW5TY2VuZS5zZXRBdWRpbyhhdWRpbyk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1yb290JyxcbiAgICB3aWR0aDogd2luZG93LmlubmVyV2lkdGgsXG4gICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgYmFja2dyb3VuZENvbG9yOiAnIzJiMTgwYycsXG4gICAgc2NhbGU6IHtcbiAgICAgIG1vZGU6IFBoYXNlci5TY2FsZS5SRVNJWkUsXG4gICAgICBhdXRvQ2VudGVyOiBQaGFzZXIuU2NhbGUuTk9fQ0VOVEVSLFxuICAgIH0sXG4gICAgcmVuZGVyOiB7XG4gICAgICBhbnRpYWxpYXM6IHRydWUsXG4gICAgICBtaXBtYXBGaWx0ZXI6ICdMSU5FQVJfTUlQTUFQX0xJTkVBUicsXG4gICAgICByb3VuZFBpeGVsczogZmFsc2UsXG4gICAgfSxcbiAgICBzY2VuZTogW2tpdGNoZW5TY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmV2ZW50cy5vbmNlKFBoYXNlci5Db3JlLkV2ZW50cy5SRUFEWSwgKCkgPT4ge1xuICAgIGNvbnN0IGNhbnZhcyA9IGdhbWUuY2FudmFzO1xuICAgIGlmIChjYW52YXMpIHtcbiAgICAgIGNhbnZhcy5hZGRFdmVudExpc3RlbmVyKCd3ZWJnbGNvbnRleHRsb3N0JywgKGUpID0+IHtcbiAgICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICAvLyBLZXlib2FyZCBzaG9ydGN1dHMgZm9yIGRlc2t0b3AgYWNjZXNzaWJpbGl0eVxuICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChlKSA9PiB7XG4gICAgY29uc3Qgc25hcCA9IGtpdGNoZW5TY2VuZS5nZXRTbmFwc2hvdCgpO1xuICAgIGlmIChlLmtleSA9PT0gJ20nIHx8IGUua2V5ID09PSAnTScpIHtcbiAgICAgIGdhbWVCdXMuZW1pdCgndWk6dG9nZ2xlLW11dGUnKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKHNuYXAuc2NyZWVuID09PSAndGl0bGUnICYmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSkge1xuICAgICAgZS5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAga2l0Y2hlblNjZW5lLnN0YXJ0R2FtZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBpZiAoc25hcC5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuXG4gICAgaWYgKHNuYXAucGhhc2UgPT09ICdjaG9vc2VfbW9kZScpIHtcbiAgICAgIGlmIChlLmtleSA9PT0gJzEnKSBraXRjaGVuU2NlbmUuY2hvb3NlTW9kZSgnd2hvbGVfYnlfdW5pdCcpO1xuICAgICAgaWYgKGUua2V5ID09PSAnMicpIGtpdGNoZW5TY2VuZS5jaG9vc2VNb2RlKCd1bml0X2J5X3dob2xlJyk7XG4gICAgfSBlbHNlIGlmIChzbmFwLnBoYXNlID09PSAnc2xpY2luZycpIHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ3InIHx8IGUua2V5ID09PSAnUicpIGtpdGNoZW5TY2VuZS5yZXNldEN1dHMoKTtcbiAgICAgIGlmIChlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAga2l0Y2hlblNjZW5lLnNsaWNlQWxsT25jZSgpO1xuICAgICAgfVxuICAgICAgaWYgKGUua2V5ID09PSAnRW50ZXInKSBraXRjaGVuU2NlbmUuYmVnaW5QYWNraW5nKCk7XG4gICAgfSBlbHNlIGlmIChzbmFwLnBoYXNlID09PSAncGFja2luZycpIHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ3InIHx8IGUua2V5ID09PSAnUicpIGtpdGNoZW5TY2VuZS5yZXNldEN1dHMoKTtcbiAgICAgIGlmIChlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAga2l0Y2hlblNjZW5lLnBhY2tOZXh0UGllY2UoKTtcbiAgICAgIH1cbiAgICB9IGVsc2UgaWYgKHNuYXAucGhhc2UgPT09ICdjb21wbGV0ZScpIHtcbiAgICAgIGlmIChlLmtleSA9PT0gJ0VudGVyJyB8fCBlLmtleSA9PT0gJyAnKSB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAga2l0Y2hlblNjZW5lLm5leHRPcmRlcigpO1xuICAgICAgfVxuICAgIH1cbiAgfSk7XG5cbiAgLy8gRXhwb3NlIHR5cGVkIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgZGV0ZXJtaW5pc3RpYyBwbGF5dGVzdCAmIGluc3BlY3Rpb25cbiAgY29uc3QgaGFuZGxlOiBHYW1lSGFuZGxlID0ge1xuICAgIGdldCBzdGF0ZSgpOiBHYW1lU3RhdGVTbmFwc2hvdCB7XG4gICAgICByZXR1cm4ga2l0Y2hlblNjZW5lLmdldFNuYXBzaG90KCk7XG4gICAgfSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKTogdm9pZCB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IChzZWNvbmRzICogMTAwMCkgLyBzdGVwcztcbiAgICAgIGNvbnN0IG5vdyA9IHBlcmZvcm1hbmNlLm5vdygpO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIGdhbWUuc3RlcChub3cgKyBpICogZHQsIGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCk6IHZvaWQge1xuICAgICAgZ2FtZS5zY2VuZS5wYXVzZSgnS2l0Y2hlblNjZW5lJyk7XG4gICAgfSxcbiAgICByZXN1bWUoKTogdm9pZCB7XG4gICAgICBnYW1lLnNjZW5lLnJlc3VtZSgnS2l0Y2hlblNjZW5lJyk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgICBraXRjaGVuU2NlbmUuc3RhcnRHYW1lKCk7XG4gICAgfSxcbiAgICBjaG9vc2VNb2RlKG1vZGUpOiB2b2lkIHtcbiAgICAgIGtpdGNoZW5TY2VuZS5jaG9vc2VNb2RlKG1vZGUpO1xuICAgIH0sXG4gICAgc2xpY2VBbGxPbmNlKCk6IHZvaWQge1xuICAgICAga2l0Y2hlblNjZW5lLnNsaWNlQWxsT25jZSgpO1xuICAgIH0sXG4gICAgYmVnaW5QYWNraW5nKCk6IHZvaWQge1xuICAgICAga2l0Y2hlblNjZW5lLmJlZ2luUGFja2luZygpO1xuICAgIH0sXG4gICAgcGFja05leHRQaWVjZSgpOiB2b2lkIHtcbiAgICAgIGtpdGNoZW5TY2VuZS5wYWNrTmV4dFBpZWNlKCk7XG4gICAgfSxcbiAgICByZXNldEN1dHMoKTogdm9pZCB7XG4gICAgICBraXRjaGVuU2NlbmUucmVzZXRDdXRzKCk7XG4gICAgfSxcbiAgICBuZXh0T3JkZXIoKTogdm9pZCB7XG4gICAgICBraXRjaGVuU2NlbmUubmV4dE9yZGVyKCk7XG4gICAgfSxcbiAgfTtcblxuICB3aW5kb3cuZ2FtZSA9IGhhbmRsZTtcbn1cblxudm9pZCBib290KCk7XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IFBsYXRmb3JtIHN0b3JhZ2UsIGF1dG8tc2F2ZSwgYW5kIHRvdWNoLWdhbWVwYWQgaGVscGVycyBmb3JcbiAqIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIFdyYXBzIGB3aW5kb3cucGlsbG93Zm9ydD8uc3RvcmFnZWAgKHdpdGggYSBzYWZlIGBsb2NhbFN0b3JhZ2VgIGZhbGxiYWNrIGZvclxuICogbG9jYWwgcGxheXRlc3RzIGFuZCBzdGFuZGFsb25lIHByZXZpZXdzKSBhbmQgYHdpbmRvdy5waWxsb3dmb3J0Py5nYW1lcGFkYFxuICogc28gZ2FtZXMgZG8gbm90IG5lZWQgdG8gcmUtaW1wbGVtZW50IHBlcnNpc3RlbmNlIHBsdW1iaW5nIG9yIHJlYWQgU0RLIGAuZC50c2BcbiAqIGZpbGVzIG9uIGV2ZXJ5IGJ1aWxkLlxuICovXG5cbi8qKiBBIHRvdWNoLWdhbWVwYWQgYnV0dG9uIHNwZWMgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCB0eXBlIEdhbWVwYWRCdXR0b24gPSB0cnVlIHwgc3RyaW5nIHwge2xhYmVsOiBzdHJpbmc7IGtleTogc3RyaW5nfTtcblxuLyoqIFRvdWNoLWdhbWVwYWQgY29udHJvbCBsYXlvdXQgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvZ2FtZXBhZC5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgR2FtZXBhZENvbnRyb2xzIHtcbiAgZHBhZD86IHRydWUgfCAnYXJyb3dzJyB8ICd3YXNkJztcbiAgYT86IEdhbWVwYWRCdXR0b247XG4gIGI/OiBHYW1lcGFkQnV0dG9uO1xuICB4PzogR2FtZXBhZEJ1dHRvbjtcbiAgeT86IEdhbWVwYWRCdXR0b247XG4gIGxvb2s/OiAoZHg6IG51bWJlciwgZHk6IG51bWJlcikgPT4gdm9pZDtcbiAgem9vbT86IHRydWU7XG59XG5cbi8qKiBPcHRpb25zIGZvciByZWdpc3RlckF1dG9TYXZlKCksIG1hdGNoaW5nIGBwaWxsb3dmb3J0L3N0b3JhZ2UuZC50c2AuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1dG9TYXZlT3B0aW9ucyB7XG4gIC8qKiBQZXJpb2RpYyBzYXZlIGludGVydmFsIGluIG1zIChkZWZhdWx0IDEwMDAwLCBtaW4gMTAwMDsgMCBkaXNhYmxlcykuICovXG4gIGludGVydmFsTXM/OiBudW1iZXI7XG4gIC8qKiBXaGVuIHNldCwgcGVyc2lzdHMgdGhlIGNhbGxiYWNrJ3MgcmV0dXJuIHZhbHVlIHVuZGVyIHRoaXMgc2luZ2xlIGtleS4gKi9cbiAga2V5Pzogc3RyaW5nO1xufVxuXG4vKiogQ2FsbGJhY2sgcGFzc2VkIHRvIHJlZ2lzdGVyQXV0b1NhdmUoKS4gKi9cbmV4cG9ydCB0eXBlIEF1dG9TYXZlQ2FsbGJhY2sgPSAoXG4gIHJlYXNvbjogc3RyaW5nLFxuKSA9PlxuICB8IFJlY29yZDxzdHJpbmcsIHVua25vd24+XG4gIHwgdW5rbm93blxuICB8IHZvaWRcbiAgfCBQcm9taXNlPFJlY29yZDxzdHJpbmcsIHVua25vd24+IHwgdW5rbm93biB8IHZvaWQ+O1xuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydFN0b3JhZ2Uge1xuICBnZXQ8VCA9IHVua25vd24+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU/OiBUKTogUHJvbWlzZTxUIHwgbnVsbD47XG4gIHNldDxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+O1xuICBkZWxldGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+O1xuICBvbkF1dG9TYXZlKGNhbGxiYWNrOiBBdXRvU2F2ZUNhbGxiYWNrLCBvcHRpb25zPzogQXV0b1NhdmVPcHRpb25zKTogKCkgPT4gdm9pZDtcbn1cblxuaW50ZXJmYWNlIFBpbGxvd2ZvcnRHbG9iYWwge1xuICBzdG9yYWdlPzogUGlsbG93Zm9ydFN0b3JhZ2U7XG4gIGdhbWVwYWQ/OiB7XG4gICAgc2V0Q29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkO1xuICB9O1xufVxuXG4vKipcbiAqIE1heCB0aW1lIChtcykgdG8gd2FpdCBmb3IgdGhlIHBhcmVudC1mcmFtZSBzdG9yYWdlIGJyaWRnZSBiZWZvcmUgZmFsbGluZyBiYWNrXG4gKiB0byBgbG9jYWxTdG9yYWdlYC4gUHJldmVudHMgMTVzIGZyZWV6ZXMgd2hlbiBhIGdhbWUgaXMgZW1iZWRkZWQgaW4gYW4gaWZyYW1lXG4gKiB3aXRob3V0IFBpbGxvd2ZvcnQncyBzdG9yYWdlIGhvc3QgKGUuZy4gWmlwbGluZSBTeFMgb3IgQ3Jvd2RQaXgpLlxuICovXG5jb25zdCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyA9IDIwMDA7XG5cbi8qKiBTdG9yYWdlIGluc3RhbmNlcyB0aGF0IHRpbWVkIG91dCB3aXRoIG5vIGhvc3QgcmVzcG9uZGVyIChjaXJjdWl0IGJyZWFrZXIpLiAqL1xuY29uc3QgdGltZWRPdXRTdG9yYWdlcyA9IG5ldyBXZWFrU2V0PFBpbGxvd2ZvcnRTdG9yYWdlPigpO1xuXG5mdW5jdGlvbiBnZXRQaWxsb3dmb3J0KCk6IFBpbGxvd2ZvcnRHbG9iYWwgfCB1bmRlZmluZWQge1xuICByZXR1cm4gKGdsb2JhbFRoaXMgYXMge3BpbGxvd2ZvcnQ/OiBQaWxsb3dmb3J0R2xvYmFsfSkucGlsbG93Zm9ydDtcbn1cblxuZnVuY3Rpb24gY2FsbEhvc3RTdG9yYWdlPFQ+KFxuICBzdG9yYWdlOiBQaWxsb3dmb3J0U3RvcmFnZSxcbiAgZm46ICgpID0+IFByb21pc2U8VD4sXG4pOiBQcm9taXNlPFQ+IHtcbiAgaWYgKHRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIFByb21pc2UucmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgfVxuICByZXR1cm4gbmV3IFByb21pc2U8VD4oKHJlc29sdmUsIHJlamVjdCkgPT4ge1xuICAgIGxldCBzZXR0bGVkID0gZmFsc2U7XG4gICAgY29uc3QgdGltZXIgPSBzZXRUaW1lb3V0KCgpID0+IHtcbiAgICAgIGlmIChzZXR0bGVkKSByZXR1cm47XG4gICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgIHRpbWVkT3V0U3RvcmFnZXMuYWRkKHN0b3JhZ2UpO1xuICAgICAgY29uc29sZS53YXJuKFxuICAgICAgICAnW3dlYi1raXRdIGhvc3Qgc3RvcmFnZSB0aW1lZCBvdXQ7IGZhbGxpbmcgYmFjayB0byBsb2NhbFN0b3JhZ2UgZm9yIHRoaXMgc2Vzc2lvbi4nLFxuICAgICAgKTtcbiAgICAgIHJlamVjdChuZXcgRXJyb3IoJ0hvc3Qgc3RvcmFnZSB0aW1lZCBvdXQnKSk7XG4gICAgfSwgSE9TVF9TVE9SQUdFX1RJTUVPVVRfTVMpO1xuXG4gICAgUHJvbWlzZS5yZXNvbHZlKClcbiAgICAgIC50aGVuKGZuKVxuICAgICAgLnRoZW4oXG4gICAgICAgICh2YWx1ZSkgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlc29sdmUodmFsdWUpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICAgKGVycikgPT4ge1xuICAgICAgICAgIGNsZWFyVGltZW91dCh0aW1lcik7XG4gICAgICAgICAgaWYgKCFzZXR0bGVkKSB7XG4gICAgICAgICAgICBzZXR0bGVkID0gdHJ1ZTtcbiAgICAgICAgICAgIHJlamVjdChlcnIpO1xuICAgICAgICAgIH1cbiAgICAgICAgfSxcbiAgICAgICk7XG4gIH0pO1xufVxuXG5mdW5jdGlvbiByZWFkTG9jYWxTdG9yYWdlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBUIHtcbiAgdHJ5IHtcbiAgICBjb25zdCByYXcgPSBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8uZ2V0SXRlbShrZXkpO1xuICAgIGlmIChyYXcgPT09IG51bGwgfHwgcmF3ID09PSB1bmRlZmluZWQpIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gICAgcmV0dXJuIEpTT04ucGFyc2UocmF3KSBhcyBUO1xuICB9IGNhdGNoIHtcbiAgICByZXR1cm4gZGVmYXVsdFZhbHVlO1xuICB9XG59XG5cbmZ1bmN0aW9uIHdyaXRlTG9jYWxTdG9yYWdlKGtleTogc3RyaW5nLCB2YWx1ZTogdW5rbm93bik6IHZvaWQge1xuICB0cnkge1xuICAgIGlmICh2YWx1ZSA9PT0gdW5kZWZpbmVkKSB7XG4gICAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cbiAgICBjb25zdCBzZXJpYWxpemVkID0gSlNPTi5zdHJpbmdpZnkodmFsdWUpO1xuICAgIGlmIChzZXJpYWxpemVkICE9PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5zZXRJdGVtKGtleSwgc2VyaWFsaXplZCk7XG4gICAgfVxuICB9IGNhdGNoIHtcbiAgICAvLyBPcGFxdWUgYmxvYjogaWZyYW1lcyBhbmQgcXVvdGEgZXJyb3JzIHRocm93OyBpZ25vcmUgc2FmZWx5LlxuICB9XG59XG5cbi8qKlxuICogUmVhZHMgcGVyc2lzdGVkIEpTT04gZm9yIGBrZXlgLCBmYWxsaW5nIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAgYW5kIHRoZW5cbiAqIGBkZWZhdWx0VmFsdWVgIHdoZW4gbWlzc2luZyBvciB1bnJlYWRhYmxlLlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gbG9hZFN0YXRlPFQ+KGtleTogc3RyaW5nLCBkZWZhdWx0VmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmdldCkge1xuICAgIHRyeSB7XG4gICAgICBjb25zdCB2YWx1ZSA9IGF3YWl0IGNhbGxIb3N0U3RvcmFnZShzdG9yYWdlLCAoKSA9PlxuICAgICAgICBzdG9yYWdlLmdldDxUPihrZXksIGRlZmF1bHRWYWx1ZSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHZhbHVlID09PSBudWxsIHx8IHZhbHVlID09PSB1bmRlZmluZWQgPyBkZWZhdWx0VmFsdWUgOiB2YWx1ZTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHJldHVybiByZWFkTG9jYWxTdG9yYWdlKGtleSwgZGVmYXVsdFZhbHVlKTtcbn1cblxuLyoqXG4gKiBQZXJzaXN0cyBKU09OLXNlcmlhbGl6YWJsZSBgdmFsdWVgIHVuZGVyIGBrZXlgIHZpYSBwbGF0Zm9ybSBzdG9yYWdlLCBmYWxsaW5nXG4gKiBiYWNrIHRvIGBsb2NhbFN0b3JhZ2VgLiBOZXZlciB0aHJvd3Mgb24gc3RvcmFnZSB1bmF2YWlsYWJpbGl0eS5cbiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIHNhdmVTdGF0ZTxUPihrZXk6IHN0cmluZywgdmFsdWU6IFQpOiBQcm9taXNlPFQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LnNldCkge1xuICAgIHRyeSB7XG4gICAgICByZXR1cm4gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2Uuc2V0KGtleSwgdmFsdWUpKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIEZhbGwgdGhyb3VnaCB0byBsb2NhbFN0b3JhZ2UgZmFsbGJhY2suXG4gICAgfVxuICB9XG4gIHdyaXRlTG9jYWxTdG9yYWdlKGtleSwgdmFsdWUpO1xuICByZXR1cm4gdmFsdWU7XG59XG5cbi8qKiBEZWxldGVzIGBrZXlgIGZyb20gcGxhdGZvcm0gc3RvcmFnZSAob3IgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2spLiAqL1xuZXhwb3J0IGFzeW5jIGZ1bmN0aW9uIGRlbGV0ZVN0YXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTx2b2lkPiB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5kZWxldGUpIHtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+IHN0b3JhZ2UuZGVsZXRlKGtleSkpO1xuICAgICAgcmV0dXJuO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgdHJ5IHtcbiAgICBnbG9iYWxUaGlzLmxvY2FsU3RvcmFnZT8ucmVtb3ZlSXRlbShrZXkpO1xuICB9IGNhdGNoIHtcbiAgICAvLyBJZ25vcmUgaW4gb3BhcXVlIGlmcmFtZXMuXG4gIH1cbn1cblxuZnVuY3Rpb24gbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogdm9pZCB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICB3cml0ZUxvY2FsU3RvcmFnZShvcHRpb25zLmtleSwgZGF0YSk7XG4gIH0gZWxzZSBpZiAodHlwZW9mIGRhdGEgPT09ICdvYmplY3QnICYmICFBcnJheS5pc0FycmF5KGRhdGEpKSB7XG4gICAgZm9yIChjb25zdCBbaywgdl0gb2YgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPikpIHtcbiAgICAgIGlmICh2ICE9PSB1bmRlZmluZWQpIHdyaXRlTG9jYWxTdG9yYWdlKGssIHYpO1xuICAgIH1cbiAgfVxufVxuXG5hc3luYyBmdW5jdGlvbiBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoXG4gIGRhdGE6IHVua25vd24sXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyxcbik6IFByb21pc2U8dm9pZD4ge1xuICBpZiAoZGF0YSA9PT0gdW5kZWZpbmVkIHx8IGRhdGEgPT09IG51bGwpIHJldHVybjtcbiAgaWYgKG9wdGlvbnMua2V5KSB7XG4gICAgYXdhaXQgc2F2ZVN0YXRlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBhd2FpdCBQcm9taXNlLmFsbChcbiAgICAgIE9iamVjdC5lbnRyaWVzKGRhdGEgYXMgUmVjb3JkPHN0cmluZywgdW5rbm93bj4pXG4gICAgICAgIC5maWx0ZXIoKFssIHZdKSA9PiB2ICE9PSB1bmRlZmluZWQpXG4gICAgICAgIC5tYXAoKFtrLCB2XSkgPT4gc2F2ZVN0YXRlKGssIHYpKSxcbiAgICApO1xuICB9XG59XG5cbi8qKlxuICogUmVnaXN0ZXJzIGFuIGF1dG8tc2F2ZSBjYWxsYmFjayB1c2luZyBgcGlsbG93Zm9ydC5zdG9yYWdlLm9uQXV0b1NhdmVgIHdoZW5cbiAqIGF2YWlsYWJsZSwgb3IgZmFsbHMgYmFjayB0byBgdmlzaWJpbGl0eWNoYW5nZWAsIGBwYWdlaGlkZWAsIGFuZCBhIHBlcmlvZGljXG4gKiB0aW1lciB3cml0aW5nIHRocm91Z2ggYHNhdmVTdGF0ZWAuIFJldHVybnMgYHVuc3Vic2NyaWJlKClgLlxuICovXG5leHBvcnQgZnVuY3Rpb24gcmVnaXN0ZXJBdXRvU2F2ZShcbiAgY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssXG4gIG9wdGlvbnM6IEF1dG9TYXZlT3B0aW9ucyA9IHt9LFxuKTogKCkgPT4gdm9pZCB7XG4gIGNvbnN0IHN0b3JhZ2UgPSBnZXRQaWxsb3dmb3J0KCk/LnN0b3JhZ2U7XG4gIGlmIChzdG9yYWdlPy5vbkF1dG9TYXZlICYmICF0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgIHJldHVybiBzdG9yYWdlLm9uQXV0b1NhdmUoYXN5bmMgKHJlYXNvbikgPT4ge1xuICAgICAgY29uc3QgZGF0YSA9IGF3YWl0IGNhbGxiYWNrKHJlYXNvbik7XG4gICAgICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgICAgICByZXR1cm4gdW5kZWZpbmVkO1xuICAgICAgfVxuICAgICAgLy8gTWlycm9yIHRvIGxvY2FsU3RvcmFnZSAoY2F1Z2h0IG5vLW9wIGluIHJlYWwgUGlsbG93Zm9ydCBnYW1lIGlmcmFtZXMpXG4gICAgICAvLyBzbyBob3N0bGVzcyBpZnJhbWVzIHN0aWxsIHBlcnNpc3QgaWYgbm8gZWFybGllciByZWFkIHRpbWVkIG91dCwgd2hpbGVcbiAgICAgIC8vIHJldHVybmluZyBgZGF0YWAgcHJlc2VydmVzIHN0b3JhZ2UuanMncyBzZXRCYXRjaCArIGZsdXNoSW1tZWRpYXRlLlxuICAgICAgbWlycm9yQXV0b1NhdmVUb0xvY2FsU3RvcmFnZShkYXRhLCBvcHRpb25zKTtcbiAgICAgIHJldHVybiBkYXRhO1xuICAgIH0sIG9wdGlvbnMpO1xuICB9XG5cbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGNvbnN0IHJ1biA9IGFzeW5jIChyZWFzb246IHN0cmluZykgPT4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIHRyeSB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGF3YWl0IHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChkYXRhLCBvcHRpb25zKTtcbiAgICB9IGNhdGNoIChlcnJvcikge1xuICAgICAgY29uc29sZS5lcnJvcignW3dlYi1raXRdIGF1dG8tc2F2ZTonLCBlcnJvcik7XG4gICAgfVxuICB9O1xuXG4gIGNvbnN0IGFib3J0ID0gbmV3IEFib3J0Q29udHJvbGxlcigpO1xuICBjb25zdCBsaXN0ZW5lck9wdHMgPSB7c2lnbmFsOiBhYm9ydC5zaWduYWx9O1xuICBjb25zdCBkb2MgPSAoZ2xvYmFsVGhpcyBhcyB7ZG9jdW1lbnQ/OiBEb2N1bWVudH0pLmRvY3VtZW50O1xuICBjb25zdCB3aW4gPSAoZ2xvYmFsVGhpcyBhcyB7d2luZG93PzogV2luZG93fSkud2luZG93O1xuICBkb2M/LmFkZEV2ZW50TGlzdGVuZXIoXG4gICAgJ3Zpc2liaWxpdHljaGFuZ2UnLFxuICAgICgpID0+IHtcbiAgICAgIGlmIChkb2M/LnZpc2liaWxpdHlTdGF0ZSA9PT0gJ2hpZGRlbicpIHZvaWQgcnVuKCd2aXNpYmlsaXR5Y2hhbmdlJyk7XG4gICAgfSxcbiAgICBsaXN0ZW5lck9wdHMsXG4gICk7XG4gIHdpbj8uYWRkRXZlbnRMaXN0ZW5lcigncGFnZWhpZGUnLCAoKSA9PiB2b2lkIHJ1bigncGFnZWhpZGUnKSwgbGlzdGVuZXJPcHRzKTtcblxuICBjb25zdCByYXdJbnRlcnZhbCA9IG9wdGlvbnMuaW50ZXJ2YWxNcyA/PyAxMDAwMDtcbiAgbGV0IHRpbWVyOiBSZXR1cm5UeXBlPHR5cGVvZiBzZXRJbnRlcnZhbD4gfCBudWxsID0gbnVsbDtcbiAgaWYgKE51bWJlci5pc0Zpbml0ZShyYXdJbnRlcnZhbCkgJiYgcmF3SW50ZXJ2YWwgPiAwKSB7XG4gICAgY29uc3QgY2xhbXBlZE1zID0gTWF0aC5tYXgoMTAwMCwgcmF3SW50ZXJ2YWwpO1xuICAgIHRpbWVyID0gc2V0SW50ZXJ2YWwoKCkgPT4gdm9pZCBydW4oJ2ludGVydmFsJyksIGNsYW1wZWRNcyk7XG4gIH1cblxuICByZXR1cm4gKCkgPT4ge1xuICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICBhYm9ydC5hYm9ydCgpO1xuICAgIGlmICh0aW1lciAhPT0gbnVsbCkgY2xlYXJJbnRlcnZhbCh0aW1lcik7XG4gIH07XG59XG5cbi8qKlxuICogU2hvd3Mgb3IgdXBkYXRlcyB0b3VjaCBjb250cm9scyBvbiBwaG9uZXMsIG9yIGhpZGVzIHRoZW0gd2hlbiBgbnVsbGAuXG4gKiBTYWZlIG5vLW9wIHdoZW4gdGhlIHRvdWNoLWdhbWVwYWQgc2NyaXB0IGlzIG5vdCBsb2FkZWQuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiBzZXRUb3VjaENvbnRyb2xzKGNvbnRyb2xzOiBHYW1lcGFkQ29udHJvbHMgfCBudWxsKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgKFxuICAgICAgZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9XG4gICAgKS5waWxsb3dmb3J0Py5nYW1lcGFkPy5zZXRDb250cm9scyhjb250cm9scyk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpZiB0b3VjaC1nYW1lcGFkIGhvc3Qgc2NyaXB0IGlzIHVuYXZhaWxhYmxlLlxuICB9XG59XG4iLCAiLyoqXG4gKiBAZmlsZW92ZXJ2aWV3IEVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gcGx1bWJpbmcgZm9yIFBpbGxvd2ZvcnQgV2ViIGdhbWVzLlxuICpcbiAqIEhhbmRsZXMgZmlyc3QtZ2VzdHVyZSBBdWRpb0NvbnRleHQgdW5sb2NrLCBpZnJhbWUtc2FmZSBgZmV0Y2goc3RyaW5nKWAgYXVkaW9cbiAqIGxvYWRpbmcsIGxvb3BpbmcgQkdNIHdpdGggY3Jvc3NmYWRlL3N0b3AsIHJhdGUtbGltaXRlZCBvbmUtc2hvdCBTRlgsIHZvbHVtZVxuICogYnVzZXMsIGFuZCBvcHRpb25hbCBtdXRlIHBlcnNpc3RlbmNlLiBDb250YWlucyBubyBwcmVzZXQgc291bmRzOyBleHBvc2VzXG4gKiBgY29udGV4dGAgYW5kIGBzZnhHYWluYC9gYmdtR2FpbmAgc28gZ2FtZXMgd2l0aCBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocyBjYW5cbiAqIGNvbm5lY3QgaW50byB0aGUgc2FtZSB1bmxvY2tlZCwgbXV0ZS1hd2FyZSBidXMuXG4gKi9cblxuaW1wb3J0IHtsb2FkU3RhdGUsIHNhdmVTdGF0ZX0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9wbGF0Zm9ybSc7XG5cbi8qKiBPcHRpb25zIGZvciBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb09wdGlvbnMge1xuICAvKiogSW5pdGlhbCBCR00gYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuNS4gKi9cbiAgYmdtVm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBTRlggYnVzIGdhaW4gaW4gWzAsIDFdLiBEZWZhdWx0IDAuOC4gKi9cbiAgc2Z4Vm9sdW1lPzogbnVtYmVyO1xuICAvKiogSW5pdGlhbCBtdXRlIHN0YXRlIChvdmVycmlkZGVuIGlmIGBtdXRlU3RvcmFnZUtleWAgaGFzIGEgc2F2ZWQgdmFsdWUpLiAqL1xuICBtdXRlZD86IGJvb2xlYW47XG4gIC8qKiBXaGVuIHNldCwgbG9hZHMgYW5kIHBlcnNpc3RzIHRoZSBtdXRlIGJvb2xlYW4gdW5kZXIgdGhpcyBzdG9yYWdlIGtleS4gKi9cbiAgbXV0ZVN0b3JhZ2VLZXk/OiBzdHJpbmc7XG4gIC8qKiBEZWZhdWx0IG1pbmltdW0gbXMgYmV0d2VlbiBpZGVudGljYWwgU0ZYIHBsYXlzLiBEZWZhdWx0IDQwLiAqL1xuICBkZWZhdWx0U2Z4TWluR2FwTXM/OiBudW1iZXI7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHN1cHBseWluZyBhIGZha2UgQXVkaW9Db250ZXh0LiAqL1xuICBjcmVhdGVDb250ZXh0PzogKCkgPT4gQXVkaW9Db250ZXh0O1xuICAvKiogVGVzdCBob29rIGZvciB0aGUgbW9ub3RvbmljIGNsb2NrIChtcykuIERlZmF1bHRzIHRvIGBwZXJmb3JtYW5jZS5ub3dgLiAqL1xuICBub3c/OiAoKSA9PiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5QmdtKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEJnbVBsYXlPcHRpb25zIHtcbiAgbG9vcD86IGJvb2xlYW47XG4gIC8qKiBQZXItdHJhY2sgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBPcHRpb25hbCBmYWRlLWluL291dCBkdXJhdGlvbiBpbiBtcy4gRGVmYXVsdCAwLiAqL1xuICBmYWRlTXM/OiBudW1iZXI7XG59XG5cbi8qKiBPcHRpb25zIGZvciBwbGF5U2Z4KCkuICovXG5leHBvcnQgaW50ZXJmYWNlIFNmeFBsYXlPcHRpb25zIHtcbiAgLyoqIFBlci1wbGF5IGdhaW4gbXVsdGlwbGllciBpbiBbMCwgMV0uIERlZmF1bHQgMS4gKi9cbiAgdm9sdW1lPzogbnVtYmVyO1xuICAvKiogQmFzZSBwbGF5YmFjayByYXRlLiBEZWZhdWx0IDEuICovXG4gIHJhdGU/OiBudW1iZXI7XG4gIC8qKiBSYW5kb20gXHUwMEIxIHBsYXliYWNrIHJhdGUgc3ByZWFkIChlLmcuIDAuMDggXHUyMTkyIFtyYXRlLTAuMDgsIHJhdGUrMC4wOF0pLiAqL1xuICBqaXR0ZXI/OiBudW1iZXI7XG4gIC8qKiBNaW5pbXVtIG1zIGJldHdlZW4gcGxheXMgb2YgdGhlIHNhbWUga2V5LiBEZWZhdWx0cyB0byBgZGVmYXVsdFNmeE1pbkdhcE1zYC4gKi9cbiAgbWluR2FwTXM/OiBudW1iZXI7XG59XG5cbi8qKiBIYW5kbGUgcmV0dXJuZWQgYnkgY3JlYXRlQXVkaW8oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXVkaW9NYW5hZ2VyIHtcbiAgLyoqIFVubG9ja2VkIEF1ZGlvQ29udGV4dCAobnVsbCBiZWZvcmUgZmlyc3QgdW5sb2NrIG9yIHdoZW4gdW5zdXBwb3J0ZWQpLiAqL1xuICByZWFkb25seSBjb250ZXh0OiBBdWRpb0NvbnRleHQgfCBudWxsO1xuICAvKiogQkdNIGdhaW4gYnVzIGZvciBjdXN0b20gcm91dGluZy4gKi9cbiAgcmVhZG9ubHkgYmdtR2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogU0ZYIGdhaW4gYnVzIGZvciBjdXN0b20gV2ViIEF1ZGlvIHN5bnRocy4gKi9cbiAgcmVhZG9ubHkgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsO1xuICAvKiogTGF6aWx5IGNyZWF0ZXMgYW5kIHJlc3VtZXMgdGhlIEF1ZGlvQ29udGV4dDsgc2FmZSB0byBjYWxsIHJlcGVhdGVkbHkuICovXG4gIHVubG9jaygpOiBQcm9taXNlPHZvaWQ+O1xuICAvKiogUHJlbG9hZHMgbmFtZWQgYXVkaW8gVVJMcyBpbiBwYXJhbGxlbDsgbmV2ZXIgcmVqZWN0cyBvbiBtaXNzaW5nIGZpbGVzLiAqL1xuICBsb2FkKFxuICAgIHRyYWNrczogUmVjb3JkPHN0cmluZywgc3RyaW5nIHwgVVJMPixcbiAgKTogUHJvbWlzZTx7bG9hZGVkOiBzdHJpbmdbXTsgZmFpbGVkOiBzdHJpbmdbXX0+O1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBsb29waW5nIEJHTS4gKi9cbiAgcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogQmdtUGxheU9wdGlvbnMpOiB2b2lkO1xuICAvKiogU3RvcHMgYWN0aXZlIEJHTSAod2l0aCBvcHRpb25hbCBmYWRlLW91dCBpbiBtcykuICovXG4gIHN0b3BCZ20oZmFkZU1zPzogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFBsYXlzIGEgcHJlbG9hZGVkIGtleSBvciBVUkwgYXMgYSBvbmUtc2hvdCBTRlguICovXG4gIHBsYXlTZngoa2V5T3JVcmw6IHN0cmluZywgb3B0aW9ucz86IFNmeFBsYXlPcHRpb25zKTogdm9pZDtcbiAgc2V0TXV0ZWQobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkO1xuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW47XG4gIGlzTXV0ZWQoKTogYm9vbGVhbjtcbiAgc2V0QmdtVm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgc2V0U2Z4Vm9sdW1lKHZvbHVtZTogbnVtYmVyKTogdm9pZDtcbiAgLyoqIFN0b3BzIGF1ZGlvLCByZW1vdmVzIGdlc3R1cmUgbGlzdGVuZXJzLCBhbmQgY2xvc2VzIHRoZSBBdWRpb0NvbnRleHQuICovXG4gIGRpc3Bvc2UoKTogdm9pZDtcbn1cblxuZnVuY3Rpb24gY2xhbXAwMSh2OiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTnVtYmVyLmlzRmluaXRlKHYpID8gTWF0aC5taW4oMSwgTWF0aC5tYXgoMCwgdikpIDogMDtcbn1cblxuYXN5bmMgZnVuY3Rpb24gcmVhZFNhdmVkTXV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8Ym9vbGVhbiB8IG51bGw+IHtcbiAgY29uc3QgdmFsID0gYXdhaXQgbG9hZFN0YXRlPGJvb2xlYW4gfCBudWxsPihrZXksIG51bGwpO1xuICByZXR1cm4gdHlwZW9mIHZhbCA9PT0gJ2Jvb2xlYW4nID8gdmFsIDogbnVsbDtcbn1cblxuZnVuY3Rpb24gd3JpdGVTYXZlZE11dGUoa2V5OiBzdHJpbmcsIG11dGVkOiBib29sZWFuKTogdm9pZCB7XG4gIHZvaWQgc2F2ZVN0YXRlKGtleSwgbXV0ZWQpO1xufVxuXG4vKiogQ3JlYXRlcyBhbiBlbmdpbmUtYWdub3N0aWMgV2ViIEF1ZGlvIG1hbmFnZXIgd2l0aCBhdXRvbWF0aWMgZ2VzdHVyZSB1bmxvY2suICovXG5leHBvcnQgZnVuY3Rpb24gY3JlYXRlQXVkaW8ob3B0aW9uczogQXVkaW9PcHRpb25zID0ge30pOiBBdWRpb01hbmFnZXIge1xuICBsZXQgYmdtVm9sdW1lID0gY2xhbXAwMShvcHRpb25zLmJnbVZvbHVtZSA/PyAwLjUpO1xuICBsZXQgc2Z4Vm9sdW1lID0gY2xhbXAwMShvcHRpb25zLnNmeFZvbHVtZSA/PyAwLjgpO1xuICBsZXQgbXV0ZWQgPSBCb29sZWFuKG9wdGlvbnMubXV0ZWQgPz8gZmFsc2UpO1xuICBjb25zdCBtdXRlU3RvcmFnZUtleSA9IG9wdGlvbnMubXV0ZVN0b3JhZ2VLZXk7XG4gIGNvbnN0IGRlZmF1bHRTZnhNaW5HYXBNcyA9IE1hdGgubWF4KDAsIG9wdGlvbnMuZGVmYXVsdFNmeE1pbkdhcE1zID8/IDQwKTtcbiAgY29uc3Qgbm93ID0gb3B0aW9ucy5ub3cgPz8gKCgpID0+IHBlcmZvcm1hbmNlLm5vdygpKTtcblxuICBsZXQgY3R4OiBBdWRpb0NvbnRleHQgfCBudWxsID0gbnVsbDtcbiAgbGV0IG1hc3RlckdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBiZ21HYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgc2Z4R2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGRpc3Bvc2VkID0gZmFsc2U7XG4gIGxldCBtdXRlRXhwbGljaXRseVNldCA9IGZhbHNlO1xuXG4gIGNvbnN0IHJhd0J5dGVzID0gbmV3IE1hcDxzdHJpbmcsIEFycmF5QnVmZmVyPigpO1xuICBjb25zdCBkZWNvZGVkID0gbmV3IE1hcDxzdHJpbmcsIEF1ZGlvQnVmZmVyPigpO1xuICBjb25zdCBwZW5kaW5nTG9hZHMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTx2b2lkPj4oKTtcbiAgY29uc3QgcmVnaXN0ZXJlZEtleXMgPSBuZXcgU2V0PHN0cmluZz4oKTtcbiAgY29uc3QgcGVuZGluZ0RlY29kZXMgPSBuZXcgTWFwPHN0cmluZywgUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+PigpO1xuICBjb25zdCBsYXN0U2Z4QXQgPSBuZXcgTWFwPHN0cmluZywgbnVtYmVyPigpO1xuXG4gIGxldCBjdXJyZW50QmdtOiB7XG4gICAga2V5OiBzdHJpbmc7XG4gICAgc291cmNlOiBBdWRpb0J1ZmZlclNvdXJjZU5vZGU7XG4gICAgZ2FpbjogR2Fpbk5vZGU7XG4gIH0gfCBudWxsID0gbnVsbDtcbiAgbGV0IHBlbmRpbmdCZ206IHtrZXk6IHN0cmluZzsgb3B0czogQmdtUGxheU9wdGlvbnN9IHwgbnVsbCA9IG51bGw7XG4gIGxldCBsb2FkaW5nQmdtS2V5OiBzdHJpbmcgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdlbmVyYXRpb24gPSAwO1xuXG4gIGlmIChtdXRlU3RvcmFnZUtleSkge1xuICAgIHZvaWQgcmVhZFNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSkudGhlbigoc2F2ZWQpID0+IHtcbiAgICAgIGlmICghZGlzcG9zZWQgJiYgIW11dGVFeHBsaWNpdGx5U2V0ICYmIHNhdmVkICE9PSBudWxsKSB7XG4gICAgICAgIG11dGVkID0gc2F2ZWQ7XG4gICAgICAgIHN5bmNHYWlucygpO1xuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gc3luY0dhaW5zKCk6IHZvaWQge1xuICAgIGlmIChtYXN0ZXJHYWluKSBtYXN0ZXJHYWluLmdhaW4udmFsdWUgPSBtdXRlZCA/IDAgOiAxO1xuICAgIGlmIChiZ21HYWluKSBiZ21HYWluLmdhaW4udmFsdWUgPSBiZ21Wb2x1bWU7XG4gICAgaWYgKHNmeEdhaW4pIHNmeEdhaW4uZ2Fpbi52YWx1ZSA9IHNmeFZvbHVtZTtcbiAgfVxuXG4gIGZ1bmN0aW9uIGVuc3VyZUNvbnRleHQoKTogQXVkaW9Db250ZXh0IHwgbnVsbCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICBpZiAoY3R4KSByZXR1cm4gY3R4O1xuICAgIGNvbnN0IGN0b3IgPVxuICAgICAgb3B0aW9ucy5jcmVhdGVDb250ZXh0ID8/XG4gICAgICAoKCkgPT4ge1xuICAgICAgICBjb25zdCBBdWRpb0N0eCA9XG4gICAgICAgICAgZ2xvYmFsVGhpcy5BdWRpb0NvbnRleHQgPz9cbiAgICAgICAgICAoZ2xvYmFsVGhpcyBhcyB7d2Via2l0QXVkaW9Db250ZXh0PzogdHlwZW9mIEF1ZGlvQ29udGV4dH0pXG4gICAgICAgICAgICAud2Via2l0QXVkaW9Db250ZXh0O1xuICAgICAgICBpZiAoIUF1ZGlvQ3R4KSB0aHJvdyBuZXcgRXJyb3IoJ0F1ZGlvQ29udGV4dCB1bmF2YWlsYWJsZScpO1xuICAgICAgICByZXR1cm4gbmV3IEF1ZGlvQ3R4KCk7XG4gICAgICB9KTtcbiAgICB0cnkge1xuICAgICAgY3R4ID0gY3RvcigpO1xuICAgICAgbWFzdGVyR2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIHNmeEdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgYmdtR2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgc2Z4R2Fpbi5jb25uZWN0KG1hc3RlckdhaW4pO1xuICAgICAgbWFzdGVyR2Fpbi5jb25uZWN0KGN0eC5kZXN0aW5hdGlvbik7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIHJldHVybiBjdHg7XG4gICAgfSBjYXRjaCB7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gZmV0Y2hCeXRlcyh1cmw6IHN0cmluZyB8IFVSTCk6IFByb21pc2U8QXJyYXlCdWZmZXIgfCBudWxsPiB7XG4gICAgdHJ5IHtcbiAgICAgIC8vIFBsYWluIHN0cmluZyBmZXRjaCgpIHdvcmtzIGluc2lkZSB0aGUgYmxvYjogcHJldmlldyBpZnJhbWUgYnJpZGdlLlxuICAgICAgY29uc3QgcmVzID0gYXdhaXQgZmV0Y2goU3RyaW5nKHVybCkpO1xuICAgICAgaWYgKCFyZXMub2spIHJldHVybiBudWxsO1xuICAgICAgcmV0dXJuIGF3YWl0IHJlcy5hcnJheUJ1ZmZlcigpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgcmV0dXJuIG51bGw7XG4gICAgfVxuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gcmVzb2x2ZUJ1ZmZlcihrZXlPclVybDogc3RyaW5nKTogUHJvbWlzZTxBdWRpb0J1ZmZlciB8IG51bGw+IHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGNvbnN0IGNhY2hlZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoY2FjaGVkKSByZXR1cm4gY2FjaGVkO1xuICAgIGNvbnN0IGluZmxpZ2h0ID0gcGVuZGluZ0RlY29kZXMuZ2V0KGtleU9yVXJsKTtcbiAgICBpZiAoaW5mbGlnaHQpIHJldHVybiBpbmZsaWdodDtcblxuICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgdHJ5IHtcbiAgICAgICAgY29uc3QgcGVuZGluZ0xvYWQgPSBwZW5kaW5nTG9hZHMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKHBlbmRpbmdMb2FkKSB7XG4gICAgICAgICAgYXdhaXQgcGVuZGluZ0xvYWQ7XG4gICAgICAgICAgaWYgKGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBhZnRlckxvYWQgPSBkZWNvZGVkLmdldChrZXlPclVybCk7XG4gICAgICAgICAgaWYgKGFmdGVyTG9hZCkgcmV0dXJuIGFmdGVyTG9hZDtcbiAgICAgICAgfVxuICAgICAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICAgICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuIG51bGw7XG4gICAgICAgIGxldCBieXRlcyA9IHJhd0J5dGVzLmdldChrZXlPclVybCk7XG4gICAgICAgIGlmICghYnl0ZXMpIHtcbiAgICAgICAgICBpZiAocmVnaXN0ZXJlZEtleXMuaGFzKGtleU9yVXJsKSkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgY29uc3QgZmV0Y2hlZCA9IGF3YWl0IGZldGNoQnl0ZXMoa2V5T3JVcmwpO1xuICAgICAgICAgIGlmICghZmV0Y2hlZCB8fCBkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgICAgYnl0ZXMgPSBmZXRjaGVkO1xuICAgICAgICB9XG4gICAgICAgIC8vIFNsaWNlIHNvIGRlY29kZUF1ZGlvRGF0YSBkZXRhY2hpbmcgdGhlIGJ1ZmZlciBkb2VzIG5vdCBjb3JydXB0IGNhY2hlLlxuICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBhdWRpb0N0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICBkZWNvZGVkLnNldChrZXlPclVybCwgYnVmKTtcbiAgICAgICAgcmV0dXJuIGJ1ZjtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByYXdCeXRlcy5kZWxldGUoa2V5T3JVcmwpO1xuICAgICAgICByZXR1cm4gbnVsbDtcbiAgICAgIH0gZmluYWxseSB7XG4gICAgICAgIHBlbmRpbmdEZWNvZGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICB9XG4gICAgfSkoKTtcbiAgICBwZW5kaW5nRGVjb2Rlcy5zZXQoa2V5T3JVcmwsIHRhc2spO1xuICAgIHJldHVybiB0YXNrO1xuICB9XG5cbiAgZnVuY3Rpb24gc3RvcEJnbShmYWRlTXMgPSAwKTogdm9pZCB7XG4gICAgYmdtR2VuZXJhdGlvbisrO1xuICAgIHBlbmRpbmdCZ20gPSBudWxsO1xuICAgIGxvYWRpbmdCZ21LZXkgPSBudWxsO1xuICAgIGlmICghY3VycmVudEJnbSkgcmV0dXJuO1xuICAgIGNvbnN0IGFjdGl2ZSA9IGN1cnJlbnRCZ207XG4gICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgdHJ5IHtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGN0eCAmJiBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uY2FuY2VsU2NoZWR1bGVkVmFsdWVzPy4odCk7XG4gICAgICAgIGFjdGl2ZS5nYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LihhY3RpdmUuZ2Fpbi5nYWluLnZhbHVlLCB0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSgwLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCh0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBhY3RpdmUuc291cmNlLnN0b3AoKTtcbiAgICAgIH1cbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIFNvdXJjZSBtYXkgYWxyZWFkeSBoYXZlIGVuZGVkLlxuICAgIH1cbiAgfVxuXG4gIGZ1bmN0aW9uIHN0YXJ0QmdtTm93KGtleTogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucywgZ2VuOiBudW1iZXIpOiB2b2lkIHtcbiAgICBsb2FkaW5nQmdtS2V5ID0ga2V5O1xuICAgIHZvaWQgcmVzb2x2ZUJ1ZmZlcihrZXkpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgaWYgKGdlbiA9PT0gYmdtR2VuZXJhdGlvbiAmJiBsb2FkaW5nQmdtS2V5ID09PSBrZXkpIHtcbiAgICAgICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgICB9XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgZ2VuICE9PSBiZ21HZW5lcmF0aW9uIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhYmdtR2Fpbikge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgICBpZiAoY3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgICBwZW5kaW5nQmdtID0ge2tleSwgb3B0c307XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgY29uc3QgdGFyZ2V0Vm9sID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICBzb3VyY2UubG9vcCA9IG9wdHMubG9vcCA/PyB0cnVlO1xuICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICBnYWluLmNvbm5lY3QoYmdtR2Fpbik7XG4gICAgICBjb25zdCBmYWRlTXMgPSBNYXRoLm1heCgwLCBvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICAgIGlmIChmYWRlTXMgPiAwICYmIGdhaW4uZ2Fpbi5saW5lYXJSYW1wVG9WYWx1ZUF0VGltZSkge1xuICAgICAgICBjb25zdCB0ID0gY3R4LmN1cnJlbnRUaW1lO1xuICAgICAgICBnYWluLmdhaW4uc2V0VmFsdWVBdFRpbWU/LigwLCB0KTtcbiAgICAgICAgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKHRhcmdldFZvbCwgdCArIGZhZGVNcyAvIDEwMDApO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gdGFyZ2V0Vm9sO1xuICAgICAgfVxuICAgICAgc291cmNlLm9uZW5kZWQgPSAoKSA9PiB7XG4gICAgICAgIGlmIChjdXJyZW50QmdtPy5zb3VyY2UgPT09IHNvdXJjZSkge1xuICAgICAgICAgIGN1cnJlbnRCZ20gPSBudWxsO1xuICAgICAgICB9XG4gICAgICB9O1xuICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICBjdXJyZW50QmdtID0ge2tleSwgc291cmNlLCBnYWlufTtcbiAgICB9KTtcbiAgfVxuXG4gIGZ1bmN0aW9uIHBsYXlCZ20oa2V5T3JVcmw6IHN0cmluZywgb3B0czogQmdtUGxheU9wdGlvbnMgPSB7fSk6IHZvaWQge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGlmIChjdXJyZW50QmdtPy5rZXkgPT09IGtleU9yVXJsIHx8IGxvYWRpbmdCZ21LZXkgPT09IGtleU9yVXJsKSByZXR1cm47XG4gICAgc3RvcEJnbShvcHRzLmZhZGVNcyA/PyAwKTtcbiAgICBjb25zdCBnZW4gPSArK2JnbUdlbmVyYXRpb247XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHBlbmRpbmdCZ20gPSB7a2V5OiBrZXlPclVybCwgb3B0c307XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHN0YXJ0QmdtTm93KGtleU9yVXJsLCBvcHRzLCBnZW4pO1xuICB9XG5cbiAgYXN5bmMgZnVuY3Rpb24gdW5sb2NrKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuO1xuICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgIGlmICghYXVkaW9DdHgpIHJldHVybjtcbiAgICBpZiAoYXVkaW9DdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICB0cnkge1xuICAgICAgICBhd2FpdCBhdWRpb0N0eC5yZXN1bWUoKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICByZXR1cm47XG4gICAgICB9XG4gICAgfVxuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3J1bm5pbmcnKSB7XG4gICAgICBhYm9ydC5hYm9ydCgpO1xuICAgICAgaWYgKHBlbmRpbmdCZ20gJiYgIWRpc3Bvc2VkKSB7XG4gICAgICAgIGNvbnN0IHtrZXksIG9wdHN9ID0gcGVuZGluZ0JnbTtcbiAgICAgICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgICAgIHN0YXJ0QmdtTm93KGtleSwgb3B0cywgYmdtR2VuZXJhdGlvbik7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGlmICh3aW4/LmFkZEV2ZW50TGlzdGVuZXIpIHtcbiAgICBjb25zdCBvbkdlc3R1cmUgPSAoKSA9PiB7XG4gICAgICB2b2lkIHVubG9jaygpO1xuICAgIH07XG4gICAgd2luLmFkZEV2ZW50TGlzdGVuZXIoJ3BvaW50ZXJkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIG9uR2VzdHVyZSwge3NpZ25hbDogYWJvcnQuc2lnbmFsfSk7XG4gIH1cblxuICByZXR1cm4ge1xuICAgIGdldCBjb250ZXh0KCkge1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9LFxuICAgIGdldCBiZ21HYWluKCkge1xuICAgICAgcmV0dXJuIGJnbUdhaW47XG4gICAgfSxcbiAgICBnZXQgc2Z4R2FpbigpIHtcbiAgICAgIHJldHVybiBzZnhHYWluO1xuICAgIH0sXG4gICAgdW5sb2NrLFxuICAgIGFzeW5jIGxvYWQodHJhY2tzKSB7XG4gICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiB7bG9hZGVkOiBbXSwgZmFpbGVkOiBPYmplY3Qua2V5cyh0cmFja3MpfTtcbiAgICAgIGNvbnN0IGxvYWRlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGNvbnN0IGZhaWxlZDogc3RyaW5nW10gPSBbXTtcbiAgICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgICBPYmplY3QuZW50cmllcyh0cmFja3MpLm1hcCgoW2tleSwgdXJsXSkgPT4ge1xuICAgICAgICAgIHJlZ2lzdGVyZWRLZXlzLmFkZChrZXkpO1xuICAgICAgICAgIGNvbnN0IHRhc2sgPSAoYXN5bmMgKCkgPT4ge1xuICAgICAgICAgICAgY29uc3QgYnl0ZXMgPSBhd2FpdCBmZXRjaEJ5dGVzKHVybCk7XG4gICAgICAgICAgICBpZiAoIWJ5dGVzIHx8IGRpc3Bvc2VkKSB7XG4gICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIGlmIChjdHgpIHtcbiAgICAgICAgICAgICAgdHJ5IHtcbiAgICAgICAgICAgICAgICBjb25zdCBidWYgPSBhd2FpdCBjdHguZGVjb2RlQXVkaW9EYXRhKGJ5dGVzLnNsaWNlKDApKTtcbiAgICAgICAgICAgICAgICBpZiAoZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgICAgIGZhaWxlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgICAgIGRlY29kZWQuc2V0KGtleSwgYnVmKTtcbiAgICAgICAgICAgICAgICBsb2FkZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfSBjYXRjaCB7XG4gICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgICAgIH1cbiAgICAgICAgICAgIH1cbiAgICAgICAgICAgIHJhd0J5dGVzLnNldChrZXksIGJ5dGVzKTtcbiAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgfSkoKTtcbiAgICAgICAgICBjb25zdCB0cmFja2VkID0gdGFzay5maW5hbGx5KCgpID0+IHtcbiAgICAgICAgICAgIGlmIChwZW5kaW5nTG9hZHMuZ2V0KGtleSkgPT09IHRyYWNrZWQpIHtcbiAgICAgICAgICAgICAgcGVuZGluZ0xvYWRzLmRlbGV0ZShrZXkpO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH0pO1xuICAgICAgICAgIHBlbmRpbmdMb2Fkcy5zZXQoa2V5LCB0cmFja2VkKTtcbiAgICAgICAgICByZXR1cm4gdHJhY2tlZDtcbiAgICAgICAgfSksXG4gICAgICApO1xuICAgICAgcmV0dXJuIHtsb2FkZWQsIGZhaWxlZH07XG4gICAgfSxcbiAgICBwbGF5QmdtLFxuICAgIHN0b3BCZ20sXG4gICAgcGxheVNmeChrZXlPclVybCwgb3B0cyA9IHt9KSB7XG4gICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQpIHJldHVybjtcbiAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgaWYgKCFhdWRpb0N0eCB8fCBhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcgfHwgIXNmeEdhaW4pIHJldHVybjtcbiAgICAgIGNvbnN0IG1pbkdhcCA9IG9wdHMubWluR2FwTXMgPz8gZGVmYXVsdFNmeE1pbkdhcE1zO1xuICAgICAgY29uc3QgdCA9IG5vdygpO1xuICAgICAgY29uc3QgcHJldiA9IGxhc3RTZnhBdC5nZXQoa2V5T3JVcmwpO1xuICAgICAgaWYgKG1pbkdhcCA+IDAgJiYgcHJldiAhPT0gdW5kZWZpbmVkICYmIHQgLSBwcmV2IDwgbWluR2FwKSByZXR1cm47XG4gICAgICBsYXN0U2Z4QXQuc2V0KGtleU9yVXJsLCB0KTtcblxuICAgICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleU9yVXJsKS50aGVuKChidWZmZXIpID0+IHtcbiAgICAgICAgaWYgKGRpc3Bvc2VkIHx8IG11dGVkIHx8ICFidWZmZXIgfHwgIWN0eCB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgICBjb25zdCBzb3VyY2UgPSBjdHguY3JlYXRlQnVmZmVyU291cmNlKCk7XG4gICAgICAgIGNvbnN0IGdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgICBzb3VyY2UuYnVmZmVyID0gYnVmZmVyO1xuICAgICAgICBjb25zdCBiYXNlUmF0ZSA9IG9wdHMucmF0ZSA/PyAxO1xuICAgICAgICBjb25zdCBqaXR0ZXIgPSBvcHRzLmppdHRlciA/PyAwO1xuICAgICAgICBpZiAoc291cmNlLnBsYXliYWNrUmF0ZSkge1xuICAgICAgICAgIHNvdXJjZS5wbGF5YmFja1JhdGUudmFsdWUgPVxuICAgICAgICAgICAgaml0dGVyID4gMFxuICAgICAgICAgICAgICA/IE1hdGgubWF4KDAuMjUsIGJhc2VSYXRlICsgKE1hdGgucmFuZG9tKCkgKiAyIC0gMSkgKiBqaXR0ZXIpXG4gICAgICAgICAgICAgIDogYmFzZVJhdGU7XG4gICAgICAgIH1cbiAgICAgICAgZ2Fpbi5nYWluLnZhbHVlID0gY2xhbXAwMShvcHRzLnZvbHVtZSA/PyAxKTtcbiAgICAgICAgc291cmNlLmNvbm5lY3QoZ2Fpbik7XG4gICAgICAgIGdhaW4uY29ubmVjdChzZnhHYWluKTtcbiAgICAgICAgc291cmNlLnN0YXJ0KCk7XG4gICAgICB9KTtcbiAgICB9LFxuICAgIHNldE11dGVkKG5leHQpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gQm9vbGVhbihuZXh0KTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgaWYgKG11dGVTdG9yYWdlS2V5KSB3cml0ZVNhdmVkTXV0ZShtdXRlU3RvcmFnZUtleSwgbXV0ZWQpO1xuICAgIH0sXG4gICAgdG9nZ2xlTXV0ZSgpIHtcbiAgICAgIG11dGVFeHBsaWNpdGx5U2V0ID0gdHJ1ZTtcbiAgICAgIG11dGVkID0gIW11dGVkO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgICByZXR1cm4gbXV0ZWQ7XG4gICAgfSxcbiAgICBpc011dGVkOiAoKSA9PiBtdXRlZCxcbiAgICBzZXRCZ21Wb2x1bWUodm9sdW1lKSB7XG4gICAgICBiZ21Wb2x1bWUgPSBjbGFtcDAxKHZvbHVtZSk7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICB9LFxuICAgIHNldFNmeFZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIHNmeFZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgZGlzcG9zZSgpIHtcbiAgICAgIGRpc3Bvc2VkID0gdHJ1ZTtcbiAgICAgIHN0b3BCZ20oKTtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBjb25zdCB0b0Nsb3NlID0gY3R4O1xuICAgICAgY3R4ID0gbnVsbDtcbiAgICAgIG1hc3RlckdhaW4gPSBudWxsO1xuICAgICAgYmdtR2FpbiA9IG51bGw7XG4gICAgICBzZnhHYWluID0gbnVsbDtcbiAgICAgIHZvaWQgdG9DbG9zZT8uY2xvc2U/LigpLmNhdGNoKCgpID0+IHt9KTtcbiAgICB9LFxuICB9O1xufVxuIiwgImltcG9ydCB7IGNyZWF0ZUF1ZGlvLCB0eXBlIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5jb25zdCBUUkFDS1MgPSB7XG4gIGJnbTogJ2Fzc2V0cy9hdWRpby9iZ21fY2FtcF9raXRjaGVuLm1wMycsXG4gIHNsaWNlOiAnYXNzZXRzL2F1ZGlvL3NmeF9zbGljZS53YXYnLFxuICBwYWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9wYWNrLndhdicsXG4gIG1vZGVPazogJ2Fzc2V0cy9hdWRpby9zZnhfbW9kZV9vay53YXYnLFxuICBlcnJvcjogJ2Fzc2V0cy9hdWRpby9zZnhfZXJyb3Iud2F2JyxcbiAgY29tcGxldGU6ICdhc3NldHMvYXVkaW8vc2Z4X29yZGVyX2NvbXBsZXRlLndhdicsXG4gIGNsaWNrOiAnYXNzZXRzL2F1ZGlvL3NmeF9jbGljay53YXYnLFxufSBhcyBjb25zdDtcblxuZXhwb3J0IGNsYXNzIEtpdGNoZW5BdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICd0cmFpbF9yYXRpb25fc2xpY2VyX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDUsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBpbml0KCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICBhd2FpdCB0aGlzLm1nci5sb2FkKFRSQUNLUyk7XG4gIH1cblxuICB1bmxvY2tBbmRTdGFydEJnbSgpOiB2b2lkIHtcbiAgICB0aGlzLm1nci51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMubWdyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgZmFkZU1zOiA2MDAgfSk7XG4gICAgfVxuICB9XG5cbiAgcGxheVNsaWNlKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ3NsaWNlJywgeyB2b2x1bWU6IDAuOCwgaml0dGVyOiAwLjA4IH0pO1xuICB9XG5cbiAgcGxheVBhY2soKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgncGFjaycsIHsgdm9sdW1lOiAwLjc4LCBqaXR0ZXI6IDAuMSB9KTtcbiAgfVxuXG4gIHBsYXlNb2RlT2soKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnbW9kZU9rJywgeyB2b2x1bWU6IDAuNzUgfSk7XG4gIH1cblxuICBwbGF5RXJyb3IoKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnZXJyb3InLCB7IHZvbHVtZTogMC43IH0pO1xuICB9XG5cbiAgcGxheUNvbXBsZXRlKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLnBsYXlTZngoJ2NvbXBsZXRlJywgeyB2b2x1bWU6IDAuODIgfSk7XG4gIH1cblxuICBwbGF5Q2xpY2soKTogdm9pZCB7XG4gICAgdGhpcy5tZ3IucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC41NSwgaml0dGVyOiAwLjA2IH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IudG9nZ2xlTXV0ZSgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5tZ3IuaXNNdXRlZCgpO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB0eXBlIHsgR2FtZVN0YXRlU25hcHNob3QsIE9wZXJhdGlvbk1vZGUsIFZhbGlkYXRpb25SZXN1bHQgfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGludGVyZmFjZSBHYW1lRXZlbnRzIHtcbiAgJ3N0YXRlOnVwZGF0ZSc6IChzbmFwc2hvdDogR2FtZVN0YXRlU25hcHNob3QpID0+IHZvaWQ7XG4gICdmZWVkYmFjayc6IChwYXlsb2FkOiB7IHRleHQ6IHN0cmluZzsga2luZDogJ2luZm8nIHwgJ3dhcm4nIHwgJ3N1Y2Nlc3MnOyBkdXJhdGlvbk1zPzogbnVtYmVyIH0pID0+IHZvaWQ7XG4gICdvcmRlcjp2YWxpZGF0ZWQnOiAocmVzdWx0OiBWYWxpZGF0aW9uUmVzdWx0KSA9PiB2b2lkO1xuICAnc2hpZnQ6Y29tcGxldGUnOiAoc25hcHNob3Q6IEdhbWVTdGF0ZVNuYXBzaG90KSA9PiB2b2lkO1xuICAndWk6c3RhcnQnOiAoKSA9PiB2b2lkO1xuICAndWk6Y2hvb3NlLW1vZGUnOiAobW9kZTogT3BlcmF0aW9uTW9kZSkgPT4gdm9pZDtcbiAgJ3VpOmN1dC1hbGwnOiAoKSA9PiB2b2lkO1xuICAndWk6dG8tcGFjayc6ICgpID0+IHZvaWQ7XG4gICd1aTpwYWNrLW5leHQnOiAoKSA9PiB2b2lkO1xuICAndWk6dmFsaWRhdGUnOiAoKSA9PiB2b2lkO1xuICAndWk6cmVzZXQtY3V0cyc6ICgpID0+IHZvaWQ7XG4gICd1aTpuZXh0LW9yZGVyJzogKCkgPT4gdm9pZDtcbiAgJ3VpOmVuZGxlc3MnOiAoKSA9PiB2b2lkO1xuICAndWk6bmV3LXNoaWZ0JzogKCkgPT4gdm9pZDtcbiAgJ3VpOnRvZ2dsZS1tdXRlJzogKCkgPT4gdm9pZDtcbn1cblxuZXhwb3J0IGNvbnN0IGdhbWVCdXMgPSBuZXcgRXZlbnRFbWl0dGVyPEdhbWVFdmVudHM+KCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHR5cGUgeyBLaXRjaGVuQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBnYW1lQnVzIH0gZnJvbSAnLi4vZXZlbnRzJztcbmltcG9ydCB7XG4gIGdldE9yZGVyRm9ySW5kZXgsXG4gIGdldFBpZWNlRnJhY3Rpb25MYWJlbCxcbiAgZ2V0V3JvbmdNb2RlRXhwbGFuYXRpb24sXG4gIFNISUZUX09SREVSX0NPVU5ULFxuICB2YWxpZGF0ZVBhY2tlZE9yZGVyLFxufSBmcm9tICcuLi9vcmRlcnMnO1xuaW1wb3J0IHsgYXR0YWNoQXV0b1NhdmUsIGxvYWRSZWNvcmRzLCBwZXJzaXN0UmVjb3JkcyB9IGZyb20gJy4uL3N0b3JhZ2UnO1xuaW1wb3J0IHR5cGUge1xuICBHYW1lU2NyZWVuLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgTG9hZkZsYXZvcixcbiAgT3BlcmF0aW9uTW9kZSxcbiAgT3JkZXJEZWYsXG4gIE9yZGVyUGhhc2UsXG4gIFNhdmVSZWNvcmQsXG59IGZyb20gJy4uL3R5cGVzJztcblxuY29uc3QgTE9BRl9URVhUVVJFX0JZX0ZMQVZPUjogUmVjb3JkPExvYWZGbGF2b3IsIHN0cmluZz4gPSB7XG4gIGhvbmV5OiAnbG9hZl9ob25leScsXG4gIGJlcnJ5OiAnbG9hZl9iZXJyeScsXG4gIG1hcGxlOiAnbG9hZl9tYXBsZScsXG59O1xuXG5jb25zdCBMT0FGX0JPRFlfQk9VTkRTOiBSZWNvcmQ8TG9hZkZsYXZvciwgeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdzogbnVtYmVyOyBoOiBudW1iZXIgfT4gPSB7XG4gIGhvbmV5OiB7IHg6IDQsIHk6IDUsIHc6IDUwNCwgaDogMjQ2IH0sXG4gIGJlcnJ5OiB7IHg6IDQsIHk6IDI2LCB3OiA1MDEsIGg6IDIwMiB9LFxuICBtYXBsZTogeyB4OiA0LCB5OiAyMCwgdzogNTA0LCBoOiAyMTYgfSxcbn07XG5cbmNvbnN0IE1BWF9QQVJUU19QRVJfQkFSID0gNjtcblxuaW50ZXJmYWNlIFNsaWNlVmlzdWFsIHtcbiAgbG9hZkluZGV4OiBudW1iZXI7XG4gIHNsaWNlSW5kZXg6IG51bWJlcjtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgYmFkZ2VCZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBiYWRnZVRleHQ6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBob21lWDogbnVtYmVyO1xuICBob21lWTogbnVtYmVyO1xuICB3aWR0aDogbnVtYmVyO1xuICBoZWlnaHQ6IG51bWJlcjtcbiAgcGFja2VkOiBib29sZWFuO1xufVxuXG5pbnRlcmZhY2UgTGF5b3V0TWV0cmljcyB7XG4gIHdpZHRoOiBudW1iZXI7XG4gIGhlaWdodDogbnVtYmVyO1xuICBwbGF5VG9wOiBudW1iZXI7XG4gIHBsYXlCb3R0b206IG51bWJlcjtcbiAgYm9hcmRYOiBudW1iZXI7XG4gIGJvYXJkWTogbnVtYmVyO1xuICBib2FyZFNjYWxlOiBudW1iZXI7XG4gIHN1cmZhY2VMZWZ0OiBudW1iZXI7XG4gIHN1cmZhY2VSaWdodDogbnVtYmVyO1xuICBzdXJmYWNlVG9wOiBudW1iZXI7XG4gIHN1cmZhY2VCb3R0b206IG51bWJlcjtcbiAgcGFja1g6IG51bWJlcjtcbiAgcGFja1k6IG51bWJlcjtcbiAgcGFja1NjYWxlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBLaXRjaGVuU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwcml2YXRlIGF1ZGlvITogS2l0Y2hlbkF1ZGlvO1xuICBwcml2YXRlIHJlY29yZHM6IFNhdmVSZWNvcmQgPSB7XG4gICAgc2NoZW1hVmVyc2lvbjogMSxcbiAgICBoaWdoU2NvcmU6IDAsXG4gICAgYmVzdFN0cmVhazogMCxcbiAgICBvcmRlcnNDb21wbGV0ZWQ6IDAsXG4gIH07XG4gIHByaXZhdGUgdW5zdWJBdXRvU2F2ZTogKCgpID0+IHZvaWQpIHwgbnVsbCA9IG51bGw7XG5cbiAgLy8gR2FtZSBTdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogR2FtZVNjcmVlbiA9ICd0aXRsZSc7XG4gIHByaXZhdGUgcGhhc2U6IE9yZGVyUGhhc2UgPSAnY2hvb3NlX21vZGUnO1xuICBwcml2YXRlIHNjb3JlID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGJlc3RTdHJlYWsgPSAwO1xuICBwcml2YXRlIG9yZGVySW5kZXggPSAwO1xuICBwcml2YXRlIGVuZGxlc3MgPSBmYWxzZTtcbiAgcHJpdmF0ZSBjdXJyZW50T3JkZXI6IE9yZGVyRGVmIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgcGFydHNQZXJMb2FmOiBudW1iZXJbXSA9IFtdO1xuICBwcml2YXRlIHBhY2tlZENvdW50ID0gMDtcbiAgcHJpdmF0ZSByZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIHZhbGlkYXRpbmcgPSBmYWxzZTtcblxuICAvLyBMYXlvdXQgJiBwZXJzaXN0ZW50IHNjZW5lIHByb3BzXG4gIHByaXZhdGUgbGF5b3V0ITogTGF5b3V0TWV0cmljcztcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGJvYXJkSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgcGFja0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHBhY2tUaXRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwYWNrQ291bnRUZXh0ITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUga25pZmVTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc3dpcGVUcmFpbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcblxuICAvLyBEeW5hbWljIHJvdW5kIG9iamVjdHNcbiAgcHJpdmF0ZSBib2FyZExheWVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBwYWNrTGF5ZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHNsaWNlczogU2xpY2VWaXN1YWxbXSA9IFtdO1xuICBwcml2YXRlIGxvYWZIaXRab25lczogUGhhc2VyLkdlb20uUmVjdGFuZ2xlW10gPSBbXTtcbiAgcHJpdmF0ZSBwb3VjaFNsb3RzOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyOyBmaWxsZWQ6IGJvb2xlYW4gfVtdID0gW107XG5cbiAgLy8gU3dpcGUgdHJhY2tpbmdcbiAgcHJpdmF0ZSBpc1N3aXBpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBzd2lwZVN0YXJ0WCA9IDA7XG4gIHByaXZhdGUgc3dpcGVTdGFydFkgPSAwO1xuICBwcml2YXRlIHN3aXBlU2xpY2VkTG9hdmVzID0gbmV3IFNldDxudW1iZXI+KCk7XG5cbiAgLy8gQm91bmQgZXZlbnQgbGlzdGVuZXJzIGZvciBjbGVhbiBzaHV0ZG93blxuICBwcml2YXRlIGJvdW5kUmVzaXplID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgdGhpcy5jb21wdXRlTGF5b3V0KGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIHRoaXMuYXBwbHlTdGF0aWNMYXlvdXQoKTtcbiAgICB0aGlzLnJlYnVpbGRCb2FyZFZpc3VhbHMoZmFsc2UpO1xuICAgIHRoaXMucmVidWlsZFBhY2tWaXN1YWxzKCk7XG4gIH07XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdLaXRjaGVuU2NlbmUnIH0pO1xuICB9XG5cbiAgc2V0QXVkaW8oYXVkaW86IEtpdGNoZW5BdWRpbyk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYW1wX2NvdW50ZXInLCAnYXNzZXRzL2JhY2tncm91bmRzL2NhbXBfY291bnRlci5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2N1dHRpbmdfYm9hcmQnLCAnYXNzZXRzL3Nwcml0ZXMvY3V0dGluZ19ib2FyZC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xvYWZfaG9uZXknLCAnYXNzZXRzL3Nwcml0ZXMvbG9hZl9ob25leS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xvYWZfYmVycnknLCAnYXNzZXRzL3Nwcml0ZXMvbG9hZl9iZXJyeS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xvYWZfbWFwbGUnLCAnYXNzZXRzL3Nwcml0ZXMvbG9hZl9tYXBsZS5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3JhdGlvbl9wb3VjaCcsICdhc3NldHMvc3ByaXRlcy9yYXRpb25fcG91Y2gucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjYW1wX2tuaWZlJywgJ2Fzc2V0cy9zcHJpdGVzL2NhbXBfa25pZmUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0cmFpbF9wYWNrJywgJ2Fzc2V0cy9zcHJpdGVzL3RyYWlsX3BhY2sucG5nJyk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgYWxsIHBlci1ydW4gZmxhZ3Mgc2FmZWx5IG9uIGNyZWF0ZS9yZXN0YXJ0XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMucGhhc2UgPSAnY2hvb3NlX21vZGUnO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLm9yZGVySW5kZXggPSAwO1xuICAgIHRoaXMuZW5kbGVzcyA9IGZhbHNlO1xuICAgIHRoaXMuY3VycmVudE9yZGVyID0gbnVsbDtcbiAgICB0aGlzLnBhcnRzUGVyTG9hZiA9IFtdO1xuICAgIHRoaXMucGFja2VkQ291bnQgPSAwO1xuICAgIHRoaXMudmFsaWRhdGluZyA9IGZhbHNlO1xuICAgIHRoaXMuc2xpY2VzID0gW107XG4gICAgdGhpcy5sb2FmSGl0Wm9uZXMgPSBbXTtcbiAgICB0aGlzLnBvdWNoU2xvdHMgPSBbXTtcblxuICAgIHRoaXMuY3JlYXRlQ3J1bWJUZXh0dXJlKCk7XG4gICAgdGhpcy5jb21wdXRlTGF5b3V0KHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcblxuICAgIC8vIEJhY2tncm91bmQgd29vZGVuIGNhbXAgY291bnRlclxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjYW1wX2NvdW50ZXInKS5zZXRPcmlnaW4oMC41KTtcblxuICAgIC8vIFJ1c3RpYyB3b29kZW4gY3V0dGluZyBib2FyZFxuICAgIHRoaXMuYm9hcmRJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdjdXR0aW5nX2JvYXJkJykuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBPcGVuIGNhbnZhcyB0cmFpbCBwYWNrXG4gICAgdGhpcy5wYWNrSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAndHJhaWxfcGFjaycpLnNldE9yaWdpbigwLjUpO1xuXG4gICAgLy8gVHJhaWwgcGFjayBoZWFkZXIgJiBjb3VudGVyIGxhYmVscyAoaW4tY2FudmFzLCBoaWdoIGNvbnRyYXN0KVxuICAgIHRoaXMucGFja1RpdGxlVGV4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnVFJBSUwgUEFDSycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZkZjRlMScsXG4gICAgICAgIHN0cm9rZTogJyMzYjIyMTMnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDUsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgdGhpcy5wYWNrQ291bnRUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICdSZWFkeScsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcxNXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZhZTRiOCcsXG4gICAgICAgIGJhY2tncm91bmRDb2xvcjogJyMzYjIyMTNjYycsXG4gICAgICAgIHBhZGRpbmc6IHsgeDogMTAsIHk6IDQgfSxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICAvLyBEeW5hbWljIGxheWVycyBmb3IgbG9hdmVzL3NsaWNlcyBhbmQgcGFja2VkIHBvdWNoZXNcbiAgICB0aGlzLmJvYXJkTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNSk7XG4gICAgdGhpcy5wYWNrTGF5ZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoNik7XG5cbiAgICAvLyBDYW1wIGtuaWZlIChhbmltYXRlZCBkdXJpbmcgY3V0cylcbiAgICB0aGlzLmtuaWZlU3ByaXRlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnY2FtcF9rbmlmZScpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDIwKVxuICAgICAgLnNldEFscGhhKDApO1xuXG4gICAgLy8gU3dpcGUgdmlzdWFsIGd1aWRlIGxpbmVcbiAgICB0aGlzLnN3aXBlVHJhaWwgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDE5KTtcblxuICAgIHRoaXMuYXBwbHlTdGF0aWNMYXlvdXQoKTtcbiAgICB0aGlzLnNldHVwU2hvd2Nhc2VUaXRsZUJvYXJkKCk7XG4gICAgdGhpcy5iaW5kSW5wdXRIYW5kbGVycygpO1xuICAgIHRoaXMuYmluZEJ1c0hhbmRsZXJzKCk7XG5cbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLmJvdW5kUmVzaXplKTtcbiAgICAgIHRoaXMudW5iaW5kQnVzSGFuZGxlcnMoKTtcbiAgICAgIHRoaXMudW5zdWJBdXRvU2F2ZT8uKCk7XG4gICAgICB0aGlzLnVuc3ViQXV0b1NhdmUgPSBudWxsO1xuICAgIH0pO1xuXG4gICAgLy8gSHlkcmF0ZSBzYXZlZCByZWNvcmRzIGFzeW5jaHJvbm91c2x5XG4gICAgdm9pZCBsb2FkUmVjb3JkcygpLnRoZW4oKHJlYykgPT4ge1xuICAgICAgdGhpcy5yZWNvcmRzID0gcmVjO1xuICAgICAgdGhpcy5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5iZXN0U3RyZWFrLCByZWMuYmVzdFN0cmVhayk7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH0pO1xuICAgIHRoaXMudW5zdWJBdXRvU2F2ZSA9IGF0dGFjaEF1dG9TYXZlKCgpID0+IHRoaXMuYnVpbGRTYXZlUmVjb3JkKCkpO1xuXG4gICAgdGhpcy5yZWFkeSA9IHRydWU7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQ3J1bWJUZXh0dXJlKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnRleHR1cmVzLmV4aXN0cygnY3J1bWJfZG90JykpIHJldHVybjtcbiAgICBjb25zdCBnID0gdGhpcy5tYWtlLmdyYXBoaWNzKHsgeDogMCwgeTogMCB9LCBmYWxzZSk7XG4gICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDEpO1xuICAgIGcuZmlsbENpcmNsZSg2LCA2LCA1KTtcbiAgICBnLmdlbmVyYXRlVGV4dHVyZSgnY3J1bWJfZG90JywgMTIsIDEyKTtcbiAgICBnLmRlc3Ryb3koKTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZUxheW91dCh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSBoZWlnaHQgPCA1MDAgfHwgd2lkdGggPCA4NjA7XG4gICAgY29uc3QgcGxheVRvcCA9IGNvbXBhY3QgPyA3NCA6IDEwNjtcbiAgICBjb25zdCBwbGF5Qm90dG9tID0gaGVpZ2h0IC0gKGNvbXBhY3QgPyA3NCA6IDEwOCk7XG4gICAgY29uc3QgcGxheUggPSBNYXRoLm1heCgxODAsIHBsYXlCb3R0b20gLSBwbGF5VG9wKTtcbiAgICBjb25zdCBjZW50ZXJZID0gcGxheVRvcCArIHBsYXlIICogMC41O1xuXG4gICAgLy8gQ3V0dGluZyBib2FyZCBvY2N1cGllcyBsZWZ0IH42MCUgb2Ygdmlld3BvcnRcbiAgICBjb25zdCBib2FyZFpvbmVXID0gd2lkdGggKiAwLjYyO1xuICAgIGNvbnN0IGJvYXJkTWF4VyA9IGJvYXJkWm9uZVcgKiAwLjkyO1xuICAgIGNvbnN0IGJvYXJkTWF4SCA9IHBsYXlIICogMC45MjtcbiAgICAvLyBjdXR0aW5nX2JvYXJkIG9wYXF1ZSBib2R5IGlzIDUwNCB4IDMxNyBpbnNpZGUgNTEyIHggNTEyXG4gICAgY29uc3QgYm9hcmRTY2FsZSA9IE1hdGgubWluKGJvYXJkTWF4VyAvIDUwNCwgYm9hcmRNYXhIIC8gMzE3LCAxLjM4KTtcbiAgICBjb25zdCBib2FyZFggPSB3aWR0aCAqIDAuMzQ7XG4gICAgY29uc3QgYm9hcmRZID0gY2VudGVyWTtcblxuICAgIC8vIFVzYWJsZSBjdXR0aW5nIHN1cmZhY2UgcmlnaHQgb2YgdGhlIGhhbmRsZSBjdXRvdXQgKHg6IDc4Li40ODIsIHk6IDExOC4uMzk0IHJlbGF0aXZlIHRvIDUxMng1MTIgY2VudGVyIDI1NiwyNTYpXG4gICAgY29uc3Qgc3VyZmFjZUxlZnQgPSBib2FyZFggKyAoNzggLSAyNTYpICogYm9hcmRTY2FsZTtcbiAgICBjb25zdCBzdXJmYWNlUmlnaHQgPSBib2FyZFggKyAoNDgyIC0gMjU2KSAqIGJvYXJkU2NhbGU7XG4gICAgY29uc3Qgc3VyZmFjZVRvcCA9IGJvYXJkWSArICgxMjAgLSAyNTYpICogYm9hcmRTY2FsZTtcbiAgICBjb25zdCBzdXJmYWNlQm90dG9tID0gYm9hcmRZICsgKDM5MiAtIDI1NikgKiBib2FyZFNjYWxlO1xuXG4gICAgLy8gVHJhaWwgcGFjayBvY2N1cGllcyByaWdodCB+MzQlIG9mIHZpZXdwb3J0XG4gICAgY29uc3QgcGFja1pvbmVXID0gd2lkdGggKiAwLjM0O1xuICAgIGNvbnN0IHBhY2tIRmFjdG9yID0gY29tcGFjdCA/IDAuNjIgOiAwLjcyO1xuICAgIGNvbnN0IHBhY2tTY2FsZSA9IE1hdGgubWluKChwYWNrWm9uZVcgKiAwLjg1KSAvIDMxMCwgKHBsYXlIICogcGFja0hGYWN0b3IpIC8gMzAwLCAxLjA1KTtcbiAgICBjb25zdCBwYWNrWCA9IHdpZHRoICogMC44MTtcbiAgICBjb25zdCBwYWNrWSA9IGNvbXBhY3QgPyBjZW50ZXJZIC0gNiA6IGNlbnRlclkgKyA2O1xuXG4gICAgdGhpcy5sYXlvdXQgPSB7XG4gICAgICB3aWR0aCxcbiAgICAgIGhlaWdodCxcbiAgICAgIHBsYXlUb3AsXG4gICAgICBwbGF5Qm90dG9tLFxuICAgICAgYm9hcmRYLFxuICAgICAgYm9hcmRZLFxuICAgICAgYm9hcmRTY2FsZSxcbiAgICAgIHN1cmZhY2VMZWZ0LFxuICAgICAgc3VyZmFjZVJpZ2h0LFxuICAgICAgc3VyZmFjZVRvcCxcbiAgICAgIHN1cmZhY2VCb3R0b20sXG4gICAgICBwYWNrWCxcbiAgICAgIHBhY2tZLFxuICAgICAgcGFja1NjYWxlLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIGFwcGx5U3RhdGljTGF5b3V0KCk6IHZvaWQge1xuICAgIGNvbnN0IHsgd2lkdGgsIGhlaWdodCwgYm9hcmRYLCBib2FyZFksIGJvYXJkU2NhbGUsIHBhY2tYLCBwYWNrWSwgcGFja1NjYWxlIH0gPSB0aGlzLmxheW91dDtcblxuICAgIC8vIENvdmVyIGJhY2tncm91bmRcbiAgICBjb25zdCBiZ1NjYWxlID0gTWF0aC5tYXgod2lkdGggLyAyMDQ4LCBoZWlnaHQgLyAxMDI0KTtcbiAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24od2lkdGggKiAwLjUsIGhlaWdodCAqIDAuNSkuc2V0U2NhbGUoYmdTY2FsZSk7XG5cbiAgICAvLyBDdXR0aW5nIGJvYXJkXG4gICAgdGhpcy5ib2FyZEltYWdlLnNldFBvc2l0aW9uKGJvYXJkWCwgYm9hcmRZKS5zZXRTY2FsZShib2FyZFNjYWxlKTtcblxuICAgIC8vIFRyYWlsIHBhY2tcbiAgICB0aGlzLnBhY2tJbWFnZS5zZXRQb3NpdGlvbihwYWNrWCwgcGFja1kpLnNldFNjYWxlKHBhY2tTY2FsZSk7XG4gICAgY29uc3QgY29tcENlbnRlclggPSBwYWNrWCArIDE5ICogcGFja1NjYWxlO1xuICAgIGNvbnN0IHBhY2tUb3BFZGdlID0gcGFja1kgLSAxNTUgKiBwYWNrU2NhbGU7XG4gICAgY29uc3QgcGFja0JvdHRvbUVkZ2UgPSBwYWNrWSArIDE1OCAqIHBhY2tTY2FsZTtcbiAgICBjb25zdCBzaG93UGFja0xhYmVscyA9IHRoaXMuc2NyZWVuICE9PSAndGl0bGUnO1xuICAgIHRoaXMucGFja1RpdGxlVGV4dFxuICAgICAgLnNldFBvc2l0aW9uKGNvbXBDZW50ZXJYLCBwYWNrVG9wRWRnZSAtIDE0KVxuICAgICAgLnNldEZvbnRTaXplKGhlaWdodCA8IDUwMCA/ICcxNXB4JyA6ICcyMHB4JylcbiAgICAgIC5zZXRWaXNpYmxlKHNob3dQYWNrTGFiZWxzKTtcbiAgICB0aGlzLnBhY2tDb3VudFRleHRcbiAgICAgIC5zZXRQb3NpdGlvbihjb21wQ2VudGVyWCwgcGFja0JvdHRvbUVkZ2UgKyAoaGVpZ2h0IDwgNTAwID8gNiA6IDEyKSlcbiAgICAgIC5zZXRGb250U2l6ZShoZWlnaHQgPCA1MDAgPyAnMTJweCcgOiAnMTVweCcpXG4gICAgICAuc2V0VmlzaWJsZShzaG93UGFja0xhYmVscyk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwU2hvd2Nhc2VUaXRsZUJvYXJkKCk6IHZvaWQge1xuICAgIC8vIFNob3cgYSB3ZWxjb21pbmcgcHJldmlldyBsb2FmICYgcG91Y2ggb24gdGhlIGxpdmUgd29ya2JlbmNoIGJlaGluZCB0aGUgdGl0bGUgc2lnbmJvYXJkXG4gICAgdGhpcy5ib2FyZExheWVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLnBhY2tMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG5cbiAgICBjb25zdCB7IHN1cmZhY2VMZWZ0LCBzdXJmYWNlUmlnaHQsIHN1cmZhY2VUb3AsIHN1cmZhY2VCb3R0b20sIHBhY2tYLCBwYWNrWSwgcGFja1NjYWxlIH0gPSB0aGlzLmxheW91dDtcbiAgICBjb25zdCBjeCA9IChzdXJmYWNlTGVmdCArIHN1cmZhY2VSaWdodCkgKiAwLjU7XG4gICAgY29uc3QgY3kgPSAoc3VyZmFjZVRvcCArIHN1cmZhY2VCb3R0b20pICogMC41O1xuICAgIGNvbnN0IGF2YWlsVyA9IHN1cmZhY2VSaWdodCAtIHN1cmZhY2VMZWZ0O1xuICAgIGNvbnN0IGF2YWlsSCA9IHN1cmZhY2VCb3R0b20gLSBzdXJmYWNlVG9wO1xuXG4gICAgY29uc3QgcHJldmlldzEgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKGN4LCBjeSAtIGF2YWlsSCAqIDAuMjIsICdsb2FmX2hvbmV5JylcbiAgICAgIC5zZXRTY2FsZShNYXRoLm1pbigoYXZhaWxXICogMC43OCkgLyA1MDQsIChhdmFpbEggKiAwLjM2KSAvIDI0NikpO1xuICAgIGNvbnN0IHByZXZpZXcyID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShjeCwgY3kgKyBhdmFpbEggKiAwLjIyLCAnbG9hZl9iZXJyeScpXG4gICAgICAuc2V0U2NhbGUoTWF0aC5taW4oKGF2YWlsVyAqIDAuNzgpIC8gNTAxLCAoYXZhaWxIICogMC4zNikgLyAyMDIpKTtcblxuICAgIHRoaXMuYm9hcmRMYXllci5hZGQoW3ByZXZpZXcxLCBwcmV2aWV3Ml0pO1xuXG4gICAgY29uc3QgY29tcFggPSBwYWNrWCArIDE5ICogcGFja1NjYWxlO1xuICAgIGNvbnN0IGNvbXBZID0gcGFja1kgLSA4ICogcGFja1NjYWxlO1xuICAgIGNvbnN0IHBvdWNoU2hhZG93ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBwb3VjaFNoYWRvdy5maWxsU3R5bGUoMHgyNjEyMDYsIDAuMyk7XG4gICAgcG91Y2hTaGFkb3cuZmlsbFJvdW5kZWRSZWN0KGNvbXBYIC0gNTggKiBwYWNrU2NhbGUsIGNvbXBZIC0gNjQgKiBwYWNrU2NhbGUsIDEyMCAqIHBhY2tTY2FsZSwgMTM0ICogcGFja1NjYWxlLCAxMCk7XG5cbiAgICBjb25zdCBwb3VjaCA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoY29tcFgsIGNvbXBZLCAncmF0aW9uX3BvdWNoJylcbiAgICAgIC5zZXRTY2FsZShwYWNrU2NhbGUgKiAwLjUyKVxuICAgICAgLnNldEFuZ2xlKC0zKTtcbiAgICB0aGlzLnBhY2tMYXllci5hZGQoW3BvdWNoU2hhZG93LCBwb3VjaF0pO1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHBvdWNoLFxuICAgICAgYW5nbGU6IDMsXG4gICAgICBkdXJhdGlvbjogMjQwMCxcbiAgICAgIHlveW86IHRydWUsXG4gICAgICByZXBlYXQ6IC0xLFxuICAgICAgZWFzZTogJ1NpbmUuZWFzZUluT3V0JyxcbiAgICB9KTtcbiAgfVxuXG4gIC8vIC0tLSBJbnB1dCBIYW5kbGluZyAoU3dpcGUgJiBUYXAgU2xpY2luZykgLS0tXG5cbiAgcHJpdmF0ZSBiaW5kSW5wdXRIYW5kbGVycygpOiB2b2lkIHtcbiAgICB0aGlzLmlucHV0Lm9uKCdwb2ludGVyZG93bicsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ3NsaWNpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLmlzU3dpcGluZyA9IHRydWU7XG4gICAgICB0aGlzLnN3aXBlU3RhcnRYID0gcG9pbnRlci54O1xuICAgICAgdGhpcy5zd2lwZVN0YXJ0WSA9IHBvaW50ZXIueTtcbiAgICAgIHRoaXMuc3dpcGVTbGljZWRMb2F2ZXMuY2xlYXIoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAoIXRoaXMuaXNTd2lwaW5nIHx8IHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ3NsaWNpbmcnKSByZXR1cm47XG4gICAgICB0aGlzLnN3aXBlVHJhaWwuY2xlYXIoKTtcbiAgICAgIHRoaXMuc3dpcGVUcmFpbC5saW5lU3R5bGUoNCwgMHhmZmYzYzQsIDAuODUpO1xuICAgICAgdGhpcy5zd2lwZVRyYWlsLmJlZ2luUGF0aCgpO1xuICAgICAgdGhpcy5zd2lwZVRyYWlsLm1vdmVUbyh0aGlzLnN3aXBlU3RhcnRYLCB0aGlzLnN3aXBlU3RhcnRZKTtcbiAgICAgIHRoaXMuc3dpcGVUcmFpbC5saW5lVG8ocG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgdGhpcy5zd2lwZVRyYWlsLnN0cm9rZVBhdGgoKTtcblxuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5zd2lwZVN0YXJ0WCwgdGhpcy5zd2lwZVN0YXJ0WSwgcG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgaWYgKGRpc3QgPiAyNikge1xuICAgICAgICBjb25zdCBsaW5lID0gbmV3IFBoYXNlci5HZW9tLkxpbmUodGhpcy5zd2lwZVN0YXJ0WCwgdGhpcy5zd2lwZVN0YXJ0WSwgcG9pbnRlci54LCBwb2ludGVyLnkpO1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMubG9hZkhpdFpvbmVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKCF0aGlzLnN3aXBlU2xpY2VkTG9hdmVzLmhhcyhpKSAmJiBQaGFzZXIuR2VvbS5JbnRlcnNlY3RzLkxpbmVUb1JlY3RhbmdsZShsaW5lLCB0aGlzLmxvYWZIaXRab25lc1tpXSkpIHtcbiAgICAgICAgICAgIHRoaXMuc3dpcGVTbGljZWRMb2F2ZXMuYWRkKGkpO1xuICAgICAgICAgICAgdGhpcy5hZGRDdXRUb0xvYWYoaSwgcG9pbnRlci54KTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgaWYgKCF0aGlzLmlzU3dpcGluZykgcmV0dXJuO1xuICAgICAgdGhpcy5pc1N3aXBpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMuc3dpcGVUcmFpbC5jbGVhcigpO1xuXG4gICAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnc2xpY2luZycpIHJldHVybjtcblxuICAgICAgLy8gSWYgaXQgd2FzIGEgdGFwL2NsaWNrIChkaWRuJ3QgdHJpZ2dlciBhIHN3aXBlIGN1dCksIGNoZWNrIGlmIHVzZXIgdGFwcGVkIGEgbG9hZiBkaXJlY3RseVxuICAgICAgaWYgKHRoaXMuc3dpcGVTbGljZWRMb2F2ZXMuc2l6ZSA9PT0gMCkge1xuICAgICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMubG9hZkhpdFpvbmVzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgICAgaWYgKHRoaXMubG9hZkhpdFpvbmVzW2ldLmNvbnRhaW5zKHBvaW50ZXIueCwgcG9pbnRlci55KSkge1xuICAgICAgICAgICAgdGhpcy5hZGRDdXRUb0xvYWYoaSwgcG9pbnRlci54KTtcbiAgICAgICAgICAgIGJyZWFrO1xuICAgICAgICAgIH1cbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuICB9XG5cbiAgLy8gLS0tIEV2ZW50IEJ1cyBXaXJpbmcgLS0tXG5cbiAgcHJpdmF0ZSBvblVpU3RhcnQgPSAoKSA9PiB0aGlzLnN0YXJ0R2FtZSgpO1xuICBwcml2YXRlIG9uVWlDaG9vc2VNb2RlID0gKG1vZGU6IE9wZXJhdGlvbk1vZGUpID0+IHRoaXMuY2hvb3NlTW9kZShtb2RlKTtcbiAgcHJpdmF0ZSBvblVpQ3V0QWxsID0gKCkgPT4gdGhpcy5zbGljZUFsbE9uY2UoKTtcbiAgcHJpdmF0ZSBvblVpVG9QYWNrID0gKCkgPT4gdGhpcy5iZWdpblBhY2tpbmcoKTtcbiAgcHJpdmF0ZSBvblVpUGFja05leHQgPSAoKSA9PiB0aGlzLnBhY2tOZXh0UGllY2UoKTtcbiAgcHJpdmF0ZSBvblVpVmFsaWRhdGUgPSAoKSA9PiB0aGlzLnJ1blZhbGlkYXRpb24oKTtcbiAgcHJpdmF0ZSBvblVpUmVzZXRDdXRzID0gKCkgPT4gdGhpcy5yZXNldEN1dHMoKTtcbiAgcHJpdmF0ZSBvblVpTmV4dE9yZGVyID0gKCkgPT4gdGhpcy5uZXh0T3JkZXIoKTtcbiAgcHJpdmF0ZSBvblVpRW5kbGVzcyA9ICgpID0+IHRoaXMuc3RhcnRFbmRsZXNzKCk7XG4gIHByaXZhdGUgb25VaU5ld1NoaWZ0ID0gKCkgPT4gdGhpcy5zdGFydE5ld1NoaWZ0KCk7XG5cbiAgcHJpdmF0ZSBiaW5kQnVzSGFuZGxlcnMoKTogdm9pZCB7XG4gICAgZ2FtZUJ1cy5vbigndWk6c3RhcnQnLCB0aGlzLm9uVWlTdGFydCk7XG4gICAgZ2FtZUJ1cy5vbigndWk6Y2hvb3NlLW1vZGUnLCB0aGlzLm9uVWlDaG9vc2VNb2RlKTtcbiAgICBnYW1lQnVzLm9uKCd1aTpjdXQtYWxsJywgdGhpcy5vblVpQ3V0QWxsKTtcbiAgICBnYW1lQnVzLm9uKCd1aTp0by1wYWNrJywgdGhpcy5vblVpVG9QYWNrKTtcbiAgICBnYW1lQnVzLm9uKCd1aTpwYWNrLW5leHQnLCB0aGlzLm9uVWlQYWNrTmV4dCk7XG4gICAgZ2FtZUJ1cy5vbigndWk6dmFsaWRhdGUnLCB0aGlzLm9uVWlWYWxpZGF0ZSk7XG4gICAgZ2FtZUJ1cy5vbigndWk6cmVzZXQtY3V0cycsIHRoaXMub25VaVJlc2V0Q3V0cyk7XG4gICAgZ2FtZUJ1cy5vbigndWk6bmV4dC1vcmRlcicsIHRoaXMub25VaU5leHRPcmRlcik7XG4gICAgZ2FtZUJ1cy5vbigndWk6ZW5kbGVzcycsIHRoaXMub25VaUVuZGxlc3MpO1xuICAgIGdhbWVCdXMub24oJ3VpOm5ldy1zaGlmdCcsIHRoaXMub25VaU5ld1NoaWZ0KTtcbiAgfVxuXG4gIHByaXZhdGUgdW5iaW5kQnVzSGFuZGxlcnMoKTogdm9pZCB7XG4gICAgZ2FtZUJ1cy5vZmYoJ3VpOnN0YXJ0JywgdGhpcy5vblVpU3RhcnQpO1xuICAgIGdhbWVCdXMub2ZmKCd1aTpjaG9vc2UtbW9kZScsIHRoaXMub25VaUNob29zZU1vZGUpO1xuICAgIGdhbWVCdXMub2ZmKCd1aTpjdXQtYWxsJywgdGhpcy5vblVpQ3V0QWxsKTtcbiAgICBnYW1lQnVzLm9mZigndWk6dG8tcGFjaycsIHRoaXMub25VaVRvUGFjayk7XG4gICAgZ2FtZUJ1cy5vZmYoJ3VpOnBhY2stbmV4dCcsIHRoaXMub25VaVBhY2tOZXh0KTtcbiAgICBnYW1lQnVzLm9mZigndWk6dmFsaWRhdGUnLCB0aGlzLm9uVWlWYWxpZGF0ZSk7XG4gICAgZ2FtZUJ1cy5vZmYoJ3VpOnJlc2V0LWN1dHMnLCB0aGlzLm9uVWlSZXNldEN1dHMpO1xuICAgIGdhbWVCdXMub2ZmKCd1aTpuZXh0LW9yZGVyJywgdGhpcy5vblVpTmV4dE9yZGVyKTtcbiAgICBnYW1lQnVzLm9mZigndWk6ZW5kbGVzcycsIHRoaXMub25VaUVuZGxlc3MpO1xuICAgIGdhbWVCdXMub2ZmKCd1aTpuZXctc2hpZnQnLCB0aGlzLm9uVWlOZXdTaGlmdCk7XG4gIH1cblxuICAvLyAtLS0gUHVibGljIEdhbWUgQWN0aW9ucyAtLS1cblxuICBzdGFydEdhbWUoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLnNjcmVlbiA9ICdwbGF5aW5nJztcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5vcmRlckluZGV4ID0gMDtcbiAgICB0aGlzLmVuZGxlc3MgPSBmYWxzZTtcbiAgICB0aGlzLmxvYWRPcmRlcigwKTtcbiAgfVxuXG4gIHN0YXJ0TmV3U2hpZnQoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8ucGxheUNsaWNrKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMub3JkZXJJbmRleCA9IDA7XG4gICAgdGhpcy5lbmRsZXNzID0gZmFsc2U7XG4gICAgdGhpcy5sb2FkT3JkZXIoMCk7XG4gIH1cblxuICBzdGFydEVuZGxlc3MoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpbz8ucGxheUNsaWNrKCk7XG4gICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgdGhpcy5lbmRsZXNzID0gdHJ1ZTtcbiAgICB0aGlzLm9yZGVySW5kZXggPSBTSElGVF9PUkRFUl9DT1VOVDtcbiAgICB0aGlzLmxvYWRPcmRlcih0aGlzLm9yZGVySW5kZXgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkT3JkZXIoaWR4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLm9yZGVySW5kZXggPSBpZHg7XG4gICAgdGhpcy5jdXJyZW50T3JkZXIgPSBnZXRPcmRlckZvckluZGV4KGlkeCk7XG4gICAgdGhpcy5waGFzZSA9ICdjaG9vc2VfbW9kZSc7XG4gICAgdGhpcy52YWxpZGF0aW5nID0gZmFsc2U7XG4gICAgdGhpcy5wYWNrZWRDb3VudCA9IDA7XG4gICAgY29uc3QgYmFyQ291bnQgPSB0aGlzLmN1cnJlbnRPcmRlci5tb2RlID09PSAnd2hvbGVfYnlfdW5pdCcgPyB0aGlzLmN1cnJlbnRPcmRlci53aG9sZUNvdW50IDogMTtcbiAgICB0aGlzLnBhcnRzUGVyTG9hZiA9IEFycmF5LmZyb20oeyBsZW5ndGg6IGJhckNvdW50IH0sICgpID0+IDEpO1xuXG4gICAgdGhpcy5yZWJ1aWxkQm9hcmRWaXN1YWxzKGZhbHNlKTtcbiAgICB0aGlzLnJlYnVpbGRQYWNrVmlzdWFscygpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBjaG9vc2VNb2RlKGNob3NlbjogT3BlcmF0aW9uTW9kZSk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdjaG9vc2VfbW9kZScgfHwgIXRoaXMuY3VycmVudE9yZGVyKSByZXR1cm47XG4gICAgdGhpcy5hdWRpbz8udW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgIGlmIChjaG9zZW4gPT09IHRoaXMuY3VycmVudE9yZGVyLm1vZGUpIHtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlNb2RlT2soKTtcbiAgICAgIHRoaXMucGhhc2UgPSAnc2xpY2luZyc7XG4gICAgICBnYW1lQnVzLmVtaXQoJ2ZlZWRiYWNrJywge1xuICAgICAgICB0ZXh0OlxuICAgICAgICAgIGNob3NlbiA9PT0gJ3dob2xlX2J5X3VuaXQnXG4gICAgICAgICAgICA/IGBTcG90IG9uISBTbGljaW5nICR7dGhpcy5jdXJyZW50T3JkZXIud2hvbGVDb3VudH0gd2hvbGVzIGludG8gMS8ke3RoaXMuY3VycmVudE9yZGVyLnVuaXREZW5vbX0gcGllY2VzIG1ha2VzIG1vcmUgcG9ydGlvbnMuYFxuICAgICAgICAgICAgOiBgU3BvdCBvbiEgU3BsaXR0aW5nIDEvJHt0aGlzLmN1cnJlbnRPcmRlci51bml0RGVub219IGFtb25nICR7dGhpcy5jdXJyZW50T3JkZXIuaGlrZXJDb3VudH0gaGlrZXJzIG1ha2VzIGEgc21hbGxlciB1bml0IGZyYWN0aW9uLmAsXG4gICAgICAgIGtpbmQ6ICdzdWNjZXNzJyxcbiAgICAgICAgZHVyYXRpb25NczogMjYwMCxcbiAgICAgIH0pO1xuICAgICAgdGhpcy5yZWJ1aWxkQm9hcmRWaXN1YWxzKGZhbHNlKTtcbiAgICAgIHRoaXMucmVidWlsZFBhY2tWaXN1YWxzKCk7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5RXJyb3IoKTtcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDEyMCwgMC4wMDQpO1xuICAgICAgZ2FtZUJ1cy5lbWl0KCdmZWVkYmFjaycsIHtcbiAgICAgICAgdGV4dDogZ2V0V3JvbmdNb2RlRXhwbGFuYXRpb24odGhpcy5jdXJyZW50T3JkZXIpLFxuICAgICAgICBraW5kOiAnd2FybicsXG4gICAgICAgIGR1cmF0aW9uTXM6IDQyMDAsXG4gICAgICB9KTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgYWRkQ3V0VG9Mb2FmKGxvYWZJbmRleDogbnVtYmVyLCBjdXRIaW50WD86IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMucGhhc2UgIT09ICdzbGljaW5nJyB8fCAhdGhpcy5jdXJyZW50T3JkZXIpIHJldHVybjtcbiAgICBjb25zdCBjdXJyZW50UGFydHMgPSB0aGlzLnBhcnRzUGVyTG9hZltsb2FmSW5kZXhdO1xuICAgIGlmIChjdXJyZW50UGFydHMgPT09IHVuZGVmaW5lZCkgcmV0dXJuO1xuXG4gICAgaWYgKGN1cnJlbnRQYXJ0cyA+PSBNQVhfUEFSVFNfUEVSX0JBUikge1xuICAgICAgdGhpcy5hdWRpbz8ucGxheUVycm9yKCk7XG4gICAgICBnYW1lQnVzLmVtaXQoJ2ZlZWRiYWNrJywge1xuICAgICAgICB0ZXh0OiAnTWF4aW11bSBzbGljZXMgcmVhY2hlZCEgVGFwIFwiUmVzZXQgQ3V0c1wiIGlmIHlvdSB3YW50IHRvIHN0YXJ0IG92ZXIuJyxcbiAgICAgICAga2luZDogJ2luZm8nLFxuICAgICAgICBkdXJhdGlvbk1zOiAyMjAwLFxuICAgICAgfSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5wYXJ0c1BlckxvYWZbbG9hZkluZGV4XSA9IGN1cnJlbnRQYXJ0cyArIDE7XG4gICAgdGhpcy5hdWRpbz8ucGxheVNsaWNlKCk7XG4gICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxMik7XG5cbiAgICBjb25zdCB6b25lID0gdGhpcy5sb2FmSGl0Wm9uZXNbbG9hZkluZGV4XTtcbiAgICBjb25zdCBzbGFzaFggPSBjdXRIaW50WCAmJiB6b25lID8gUGhhc2VyLk1hdGguQ2xhbXAoY3V0SGludFgsIHpvbmUubGVmdCArIDEyLCB6b25lLnJpZ2h0IC0gMTIpIDogem9uZT8uY2VudGVyWCA/PyB0aGlzLmxheW91dC5ib2FyZFg7XG4gICAgY29uc3Qgc2xhc2hZID0gem9uZT8uY2VudGVyWSA/PyB0aGlzLmxheW91dC5ib2FyZFk7XG5cbiAgICB0aGlzLnBsYXlLbmlmZVNsYXNoKHNsYXNoWCwgc2xhc2hZLCB6b25lPy5oZWlnaHQgPz8gODApO1xuICAgIHRoaXMuc3Bhd25DcnVtYnMoc2xhc2hYLCBzbGFzaFksIHRoaXMuY3VycmVudE9yZGVyLmxvYWZGbGF2b3IpO1xuXG4gICAgdGhpcy5yZWJ1aWxkQm9hcmRWaXN1YWxzKHRydWUpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBzbGljZUFsbE9uY2UoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgdGhpcy5waGFzZSAhPT0gJ3NsaWNpbmcnIHx8ICF0aGlzLmN1cnJlbnRPcmRlcikgcmV0dXJuO1xuICAgIGxldCBzbGljZWRBbnkgPSBmYWxzZTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMucGFydHNQZXJMb2FmLmxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAodGhpcy5wYXJ0c1BlckxvYWZbaV0gPCBNQVhfUEFSVFNfUEVSX0JBUikge1xuICAgICAgICB0aGlzLnBhcnRzUGVyTG9hZltpXSArPSAxO1xuICAgICAgICBzbGljZWRBbnkgPSB0cnVlO1xuICAgICAgfVxuICAgIH1cbiAgICBpZiAoIXNsaWNlZEFueSkge1xuICAgICAgdGhpcy5hdWRpbz8ucGxheUVycm9yKCk7XG4gICAgICBnYW1lQnVzLmVtaXQoJ2ZlZWRiYWNrJywge1xuICAgICAgICB0ZXh0OiAnTWF4aW11bSBzbGljZXMgcmVhY2hlZCEgVGFwIFwiUmVzZXQgQ3V0c1wiIHRvIHN0YXJ0IGZyZXNoLicsXG4gICAgICAgIGtpbmQ6ICdpbmZvJyxcbiAgICAgICAgZHVyYXRpb25NczogMjIwMCxcbiAgICAgIH0pO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIHRoaXMuYXVkaW8/LnBsYXlTbGljZSgpO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oMTIpO1xuICAgIGNvbnN0IG1pZFpvbmUgPSB0aGlzLmxvYWZIaXRab25lc1tNYXRoLmZsb29yKHRoaXMubG9hZkhpdFpvbmVzLmxlbmd0aCAvIDIpXTtcbiAgICBpZiAobWlkWm9uZSkge1xuICAgICAgdGhpcy5wbGF5S25pZmVTbGFzaChtaWRab25lLmNlbnRlclgsIG1pZFpvbmUuY2VudGVyWSwgbWlkWm9uZS5oZWlnaHQgKiAxLjQpO1xuICAgICAgdGhpcy5zcGF3bkNydW1icyhtaWRab25lLmNlbnRlclgsIG1pZFpvbmUuY2VudGVyWSwgdGhpcy5jdXJyZW50T3JkZXIubG9hZkZsYXZvcik7XG4gICAgfVxuXG4gICAgdGhpcy5yZWJ1aWxkQm9hcmRWaXN1YWxzKHRydWUpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICByZXNldEN1dHMoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgfHwgIXRoaXMuY3VycmVudE9yZGVyKSByZXR1cm47XG4gICAgaWYgKHRoaXMucGhhc2UgIT09ICdzbGljaW5nJyAmJiB0aGlzLnBoYXNlICE9PSAncGFja2luZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLnBoYXNlID0gJ3NsaWNpbmcnO1xuICAgIHRoaXMucGFja2VkQ291bnQgPSAwO1xuICAgIHRoaXMudmFsaWRhdGluZyA9IGZhbHNlO1xuICAgIHRoaXMucGFydHNQZXJMb2FmID0gdGhpcy5wYXJ0c1BlckxvYWYubWFwKCgpID0+IDEpO1xuICAgIHRoaXMucmVidWlsZEJvYXJkVmlzdWFscyhmYWxzZSk7XG4gICAgdGhpcy5yZWJ1aWxkUGFja1Zpc3VhbHMoKTtcbiAgICBnYW1lQnVzLmVtaXQoJ2ZlZWRiYWNrJywge1xuICAgICAgdGV4dDogJ0N1dHRpbmcgYm9hcmQgcmVzZXQhIFJlYWR5IGZvciBmcmVzaCBzbGljZXMuJyxcbiAgICAgIGtpbmQ6ICdpbmZvJyxcbiAgICAgIGR1cmF0aW9uTXM6IDE4MDAsXG4gICAgfSk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIGJlZ2luUGFja2luZygpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAnc2xpY2luZycgfHwgIXRoaXMuY3VycmVudE9yZGVyKSByZXR1cm47XG4gICAgaWYgKCF0aGlzLnBhcnRzUGVyTG9hZi5zb21lKChwKSA9PiBwID4gMSkpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvPy5wbGF5Q2xpY2soKTtcbiAgICB0aGlzLnBoYXNlID0gJ3BhY2tpbmcnO1xuICAgIHRoaXMucGFja2VkQ291bnQgPSAwO1xuICAgIHRoaXMudmFsaWRhdGluZyA9IGZhbHNlO1xuICAgIHRoaXMucmVidWlsZEJvYXJkVmlzdWFscyhmYWxzZSk7XG4gICAgdGhpcy5yZWJ1aWxkUGFja1Zpc3VhbHMoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcGFja05leHRQaWVjZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLnBoYXNlICE9PSAncGFja2luZycpIHJldHVybjtcbiAgICBjb25zdCBuZXh0ID0gdGhpcy5zbGljZXMuZmluZCgocykgPT4gIXMucGFja2VkKTtcbiAgICBpZiAobmV4dCkge1xuICAgICAgdGhpcy5wYWNrU2xpY2UobmV4dCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBwYWNrU2xpY2Uoc2xpY2U6IFNsaWNlVmlzdWFsKTogdm9pZCB7XG4gICAgaWYgKHNsaWNlLnBhY2tlZCB8fCB0aGlzLnBoYXNlICE9PSAncGFja2luZycpIHJldHVybjtcbiAgICBzbGljZS5wYWNrZWQgPSB0cnVlO1xuICAgIHNsaWNlLmNvbnRhaW5lci5kaXNhYmxlSW50ZXJhY3RpdmUoKTtcbiAgICB0aGlzLnBhY2tlZENvdW50ICs9IDE7XG4gICAgdGhpcy5hdWRpbz8ucGxheVBhY2soKTtcbiAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDEwKTtcblxuICAgIC8vIENob29zZSB0YXJnZXQgcG91Y2ggc2xvdCBpbiB0aGUgdHJhaWwgcGFja1xuICAgIGNvbnN0IHNsb3RJZHggPSBNYXRoLm1pbih0aGlzLnBhY2tlZENvdW50IC0gMSwgTWF0aC5tYXgoMCwgdGhpcy5wb3VjaFNsb3RzLmxlbmd0aCAtIDEpKTtcbiAgICBjb25zdCBzbG90ID0gdGhpcy5wb3VjaFNsb3RzW3Nsb3RJZHhdID8/IHsgeDogdGhpcy5sYXlvdXQucGFja1gsIHk6IHRoaXMubGF5b3V0LnBhY2tZIH07XG4gICAgY29uc3QgdGFyZ2V0WCA9IHNsb3QueDtcbiAgICBjb25zdCB0YXJnZXRZID0gc2xvdC55O1xuXG4gICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgIHRhcmdldHM6IHNsaWNlLmNvbnRhaW5lcixcbiAgICAgIHg6IHRhcmdldFgsXG4gICAgICB5OiB0YXJnZXRZLFxuICAgICAgc2NhbGVYOiAwLjQyLFxuICAgICAgc2NhbGVZOiAwLjQyLFxuICAgICAgYWxwaGE6IDAuMTUsXG4gICAgICBkdXJhdGlvbjogMjEwLFxuICAgICAgZWFzZTogJ0N1YmljLmVhc2VJbicsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiB7XG4gICAgICAgIHNsaWNlLmNvbnRhaW5lci5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgICAgdGhpcy5yZWJ1aWxkUGFja1Zpc3VhbHMoKTtcbiAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcblxuICAgICAgICAvLyBBdXRvLXZhbGlkYXRlIG9uY2UgZXZlcnkgc2xpY2VkIHBpZWNlIGlzIHBhY2tlZFxuICAgICAgICBpZiAodGhpcy5wYWNrZWRDb3VudCA+PSB0aGlzLnNsaWNlcy5sZW5ndGggJiYgIXRoaXMudmFsaWRhdGluZykge1xuICAgICAgICAgIHRoaXMudmFsaWRhdGluZyA9IHRydWU7XG4gICAgICAgICAgdGhpcy50aW1lLmRlbGF5ZWRDYWxsKDI2MCwgKCkgPT4gdGhpcy5ydW5WYWxpZGF0aW9uKCkpO1xuICAgICAgICB9XG4gICAgICB9LFxuICAgIH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBydW5WYWxpZGF0aW9uKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5jdXJyZW50T3JkZXIgfHwgdGhpcy5waGFzZSAhPT0gJ3BhY2tpbmcnKSByZXR1cm47XG4gICAgY29uc3QgcmVzID0gdmFsaWRhdGVQYWNrZWRPcmRlcih0aGlzLmN1cnJlbnRPcmRlciwgdGhpcy5wYXJ0c1BlckxvYWYsIHRoaXMucGFja2VkQ291bnQpO1xuXG4gICAgaWYgKHJlcy5vaykge1xuICAgICAgdGhpcy5waGFzZSA9ICdjb21wbGV0ZSc7XG4gICAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgICAgdGhpcy5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5iZXN0U3RyZWFrLCB0aGlzLnN0cmVhayk7XG4gICAgICBjb25zdCBib251cyA9IE1hdGgubWluKHRoaXMuc3RyZWFrIC0gMSwgNSkgKiAyNTtcbiAgICAgIHRoaXMuc2NvcmUgKz0gMTAwICsgYm9udXM7XG5cbiAgICAgIHRoaXMucmVjb3Jkcy5oaWdoU2NvcmUgPSBNYXRoLm1heCh0aGlzLnJlY29yZHMuaGlnaFNjb3JlLCB0aGlzLnNjb3JlKTtcbiAgICAgIHRoaXMucmVjb3Jkcy5iZXN0U3RyZWFrID0gTWF0aC5tYXgodGhpcy5yZWNvcmRzLmJlc3RTdHJlYWssIHRoaXMuYmVzdFN0cmVhayk7XG4gICAgICB0aGlzLnJlY29yZHMub3JkZXJzQ29tcGxldGVkICs9IDE7XG4gICAgICB2b2lkIHBlcnNpc3RSZWNvcmRzKHRoaXMuYnVpbGRTYXZlUmVjb3JkKCkpO1xuXG4gICAgICB0aGlzLmF1ZGlvPy5wbGF5Q29tcGxldGUoKTtcbiAgICAgIHRoaXMuc3Bhd25DZWxlYnJhdGlvbkJ1cnN0KHRoaXMubGF5b3V0LnBhY2tYLCB0aGlzLmxheW91dC5wYWNrWSk7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgZ2FtZUJ1cy5lbWl0KCdvcmRlcjp2YWxpZGF0ZWQnLCByZXMpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnZhbGlkYXRpbmcgPSBmYWxzZTtcbiAgICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICAgIHRoaXMuYXVkaW8/LnBsYXlFcnJvcigpO1xuICAgICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMTUwLCAwLjAwNSk7XG4gICAgICBnYW1lQnVzLmVtaXQoJ2ZlZWRiYWNrJywge1xuICAgICAgICB0ZXh0OiByZXMuZXhwbGFuYXRpb24sXG4gICAgICAgIGtpbmQ6ICd3YXJuJyxcbiAgICAgICAgZHVyYXRpb25NczogNTIwMCxcbiAgICAgIH0pO1xuICAgICAgLy8gUmV0dXJuIHRvIHNsaWNpbmcgYWZ0ZXIgYSBicmllZiBiZWF0PyBLZWVwIGluIHBhY2tpbmcgd2l0aCBSZXNldCBDdXRzIGhpZ2hsaWdodGVkLCBvciBhdXRvLXJlc2V0IGN1dHMgY2xlYW5seSFcbiAgICAgIHRoaXMudGltZS5kZWxheWVkQ2FsbCg5MDAsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMucGhhc2UgPT09ICdwYWNraW5nJyAmJiAhdGhpcy52YWxpZGF0aW5nKSB7XG4gICAgICAgICAgdGhpcy5waGFzZSA9ICdzbGljaW5nJztcbiAgICAgICAgICB0aGlzLnBhY2tlZENvdW50ID0gMDtcbiAgICAgICAgICB0aGlzLnBhcnRzUGVyTG9hZiA9IHRoaXMucGFydHNQZXJMb2FmLm1hcCgoKSA9PiAxKTtcbiAgICAgICAgICB0aGlzLnJlYnVpbGRCb2FyZFZpc3VhbHMoZmFsc2UpO1xuICAgICAgICAgIHRoaXMucmVidWlsZFBhY2tWaXN1YWxzKCk7XG4gICAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIG5leHRPcmRlcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8/LnBsYXlDbGljaygpO1xuICAgIGNvbnN0IG5leHRJZHggPSB0aGlzLm9yZGVySW5kZXggKyAxO1xuICAgIGlmICghdGhpcy5lbmRsZXNzICYmIG5leHRJZHggPj0gU0hJRlRfT1JERVJfQ09VTlQpIHtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICBnYW1lQnVzLmVtaXQoJ3NoaWZ0OmNvbXBsZXRlJywgdGhpcy5nZXRTbmFwc2hvdCgpKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5sb2FkT3JkZXIobmV4dElkeCk7XG4gIH1cblxuICAvLyAtLS0gVmlzdWFsIEJ1aWxkZXJzIC0tLVxuXG4gIHByaXZhdGUgcmVidWlsZEJvYXJkVmlzdWFscyhhbmltYXRlUG9wOiBib29sZWFuKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnIHx8ICF0aGlzLmN1cnJlbnRPcmRlcikgcmV0dXJuO1xuXG4gICAgdGhpcy5ib2FyZExheWVyLnJlbW92ZUFsbCh0cnVlKTtcbiAgICB0aGlzLnNsaWNlcyA9IFtdO1xuICAgIHRoaXMubG9hZkhpdFpvbmVzID0gW107XG5cbiAgICBjb25zdCBvcmRlciA9IHRoaXMuY3VycmVudE9yZGVyO1xuICAgIGNvbnN0IHsgc3VyZmFjZUxlZnQsIHN1cmZhY2VSaWdodCwgc3VyZmFjZVRvcCwgc3VyZmFjZUJvdHRvbSB9ID0gdGhpcy5sYXlvdXQ7XG4gICAgY29uc3QgYXZhaWxXID0gc3VyZmFjZVJpZ2h0IC0gc3VyZmFjZUxlZnQ7XG4gICAgY29uc3QgYXZhaWxIID0gc3VyZmFjZUJvdHRvbSAtIHN1cmZhY2VUb3A7XG4gICAgY29uc3QgY2VudGVyWCA9IChzdXJmYWNlTGVmdCArIHN1cmZhY2VSaWdodCkgKiAwLjU7XG4gICAgY29uc3QgdGV4S2V5ID0gTE9BRl9URVhUVVJFX0JZX0ZMQVZPUltvcmRlci5sb2FmRmxhdm9yXTtcbiAgICBjb25zdCBib2R5ID0gTE9BRl9CT0RZX0JPVU5EU1tvcmRlci5sb2FmRmxhdm9yXTtcblxuICAgIGlmIChvcmRlci5tb2RlID09PSAnd2hvbGVfYnlfdW5pdCcpIHtcbiAgICAgIGNvbnN0IGNvdW50ID0gb3JkZXIud2hvbGVDb3VudDtcbiAgICAgIGNvbnN0IHJvd0dhcCA9IGNvdW50ID49IDQgPyAxMCA6IDE0O1xuICAgICAgY29uc3QgbWF4QmFySCA9IChhdmFpbEggLSByb3dHYXAgKiAoY291bnQgLSAxKSAtIDE2KSAvIGNvdW50O1xuICAgICAgY29uc3QgYmFyVyA9IE1hdGgubWluKGF2YWlsVyAqIDAuODgsIG1heEJhckggKiAzLjEpO1xuICAgICAgY29uc3QgYmFySCA9IE1hdGgubWluKG1heEJhckgsIGJhclcgKiAoYm9keS5oIC8gYm9keS53KSk7XG4gICAgICBjb25zdCB0b3RhbFN0YWNrSCA9IGNvdW50ICogYmFySCArIChjb3VudCAtIDEpICogcm93R2FwO1xuICAgICAgY29uc3Qgc3RhcnRZID0gc3VyZmFjZVRvcCArIChhdmFpbEggLSB0b3RhbFN0YWNrSCkgKiAwLjUgKyBiYXJIICogMC41O1xuXG4gICAgICBmb3IgKGxldCBsb2FmSWR4ID0gMDsgbG9hZklkeCA8IGNvdW50OyBsb2FmSWR4KyspIHtcbiAgICAgICAgY29uc3QgeSA9IHN0YXJ0WSArIGxvYWZJZHggKiAoYmFySCArIHJvd0dhcCk7XG4gICAgICAgIGNvbnN0IHBhcnRzID0gdGhpcy5wYXJ0c1BlckxvYWZbbG9hZklkeF0gPz8gMTtcbiAgICAgICAgY29uc3QgZ2FwID0gcGFydHMgPiAxID8gNiA6IDA7XG4gICAgICAgIGNvbnN0IHRvdGFsR2FwID0gZ2FwICogKHBhcnRzIC0gMSk7XG4gICAgICAgIGNvbnN0IHBpZWNlVyA9IChiYXJXIC0gdG90YWxHYXApIC8gcGFydHM7XG4gICAgICAgIGNvbnN0IGxlZnRFZGdlID0gY2VudGVyWCAtIGJhclcgKiAwLjU7XG5cbiAgICAgICAgdGhpcy5sb2FmSGl0Wm9uZXMucHVzaChuZXcgUGhhc2VyLkdlb20uUmVjdGFuZ2xlKGxlZnRFZGdlIC0gOCwgeSAtIGJhckggKiAwLjUgLSA0LCBiYXJXICsgMTYsIGJhckggKyA4KSk7XG5cbiAgICAgICAgZm9yIChsZXQgcyA9IDA7IHMgPCBwYXJ0czsgcysrKSB7XG4gICAgICAgICAgY29uc3QgcGllY2VDZW50ZXJYID0gbGVmdEVkZ2UgKyBzICogKHBpZWNlVyArIGdhcCkgKyBwaWVjZVcgKiAwLjU7XG4gICAgICAgICAgY29uc3QgbGFiZWwgPSBnZXRQaWVjZUZyYWN0aW9uTGFiZWwob3JkZXIsIHBhcnRzKTtcbiAgICAgICAgICB0aGlzLmNyZWF0ZVNsaWNlVmlzdWFsKHtcbiAgICAgICAgICAgIGxvYWZJbmRleDogbG9hZklkeCxcbiAgICAgICAgICAgIHNsaWNlSW5kZXg6IHMsXG4gICAgICAgICAgICB0ZXhLZXksXG4gICAgICAgICAgICBib2R5LFxuICAgICAgICAgICAgdTA6IHMgLyBwYXJ0cyxcbiAgICAgICAgICAgIHUxOiAocyArIDEpIC8gcGFydHMsXG4gICAgICAgICAgICB4OiBwaWVjZUNlbnRlclgsXG4gICAgICAgICAgICB5LFxuICAgICAgICAgICAgd2lkdGg6IHBpZWNlVyxcbiAgICAgICAgICAgIGhlaWdodDogYmFySCxcbiAgICAgICAgICAgIGxhYmVsLFxuICAgICAgICAgICAgYW5pbWF0ZVBvcCxcbiAgICAgICAgICB9KTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyB1bml0X2J5X3dob2xlOiBTaG93IHRoZSBmdWxsIHdob2xlIGxvYWYgb3V0bGluZSB3aXRoIHRoZSBzdGFydGluZyAxL0QgaGlnaGxpZ2h0ZWQgb24gdGhlIGxlZnRcbiAgICAgIGNvbnN0IHN0YXJ0RGVub20gPSBvcmRlci51bml0RGVub207XG4gICAgICBjb25zdCBwYXJ0cyA9IHRoaXMucGFydHNQZXJMb2FmWzBdID8/IDE7XG4gICAgICBjb25zdCBiYXJXID0gYXZhaWxXICogMC45O1xuICAgICAgY29uc3QgYmFySCA9IE1hdGgubWluKGF2YWlsSCAqIDAuNTQsIGJhclcgKiAoYm9keS5oIC8gYm9keS53KSk7XG4gICAgICBjb25zdCBjZW50ZXJZID0gc3VyZmFjZVRvcCArIGF2YWlsSCAqIDAuNTI7XG4gICAgICBjb25zdCBsZWZ0RWRnZSA9IGNlbnRlclggLSBiYXJXICogMC41O1xuICAgICAgY29uc3QgdG9wRWRnZSA9IGNlbnRlclkgLSBiYXJIICogMC41O1xuXG4gICAgICAvLyBXaG9sZSBsb2FmIGNvbnRleHQgZnJhbWUgJiBkYXNoZWQgZGl2aWRlcnNcbiAgICAgIGNvbnN0IGcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgLy8gU29mdCBjcmVhbSBnaG9zdCBiYWNrZ3JvdW5kIGZvciB0aGUgdW51c2VkIChELTEpL0QgcG9ydGlvblxuICAgICAgY29uc3QgYWN0aXZlU2VjdGlvblcgPSBiYXJXIC8gc3RhcnREZW5vbTtcbiAgICAgIGcuZmlsbFN0eWxlKDB4ZmRmNGUxLCAwLjI0KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KGxlZnRFZGdlLCB0b3BFZGdlLCBiYXJXLCBiYXJILCAxMCk7XG5cbiAgICAgIC8vIERhc2hlZCB3aG9sZS1sb2FmIGJvcmRlclxuICAgICAgZy5saW5lU3R5bGUoMywgMHgzYjIyMTMsIDAuNjUpO1xuICAgICAgdGhpcy5kcmF3RGFzaGVkUmVjdChnLCBsZWZ0RWRnZSwgdG9wRWRnZSwgYmFyVywgYmFySCwgMTAsIDYpO1xuXG4gICAgICAvLyBEaXZpZGVyIGxpbmVzIGZvciB0aGUgaW5pdGlhbCAxL0Qgc2VjdGlvbnMgYWNyb3NzIHRoZSB3aG9sZSBsb2FmXG4gICAgICBmb3IgKGxldCBkID0gMTsgZCA8IHN0YXJ0RGVub207IGQrKykge1xuICAgICAgICBjb25zdCBkeCA9IGxlZnRFZGdlICsgZCAqIGFjdGl2ZVNlY3Rpb25XO1xuICAgICAgICBnLmxpbmVTdHlsZSgyLjUsIDB4M2IyMjEzLCAwLjUpO1xuICAgICAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKGcsIGR4LCB0b3BFZGdlLCBkeCwgdG9wRWRnZSArIGJhckgsIDYsIDUpO1xuICAgICAgfVxuXG4gICAgICAvLyBXaGVuIHN1YmRpdmlkZWQgaW50byA+MSBwYXJ0cywgcHJvamVjdCBmYWludCBzdWJkaXZpc2lvbiBsaW5lcyBhY3Jvc3MgdGhlIGdob3N0ZWQgd2hvbGUgbG9hZlxuICAgICAgLy8gc28gR3JhZGUgNSBsZWFybmVycyB2aXN1YWxseSBzZWUgRCAqIHBhcnRzID0gdG90YWwgZXF1YWwgcGFydHMgaW4gdGhlIHdob2xlIVxuICAgICAgaWYgKHBhcnRzID4gMSkge1xuICAgICAgICBjb25zdCB0b3RhbFN1YiA9IHN0YXJ0RGVub20gKiBwYXJ0cztcbiAgICAgICAgY29uc3Qgc3ViVyA9IGJhclcgLyB0b3RhbFN1YjtcbiAgICAgICAgZy5saW5lU3R5bGUoMS41LCAweDJkNWEzYywgMC40Mik7XG4gICAgICAgIGZvciAobGV0IGsgPSAxOyBrIDwgdG90YWxTdWI7IGsrKykge1xuICAgICAgICAgIGlmIChrICUgcGFydHMgPT09IDApIGNvbnRpbnVlO1xuICAgICAgICAgIGNvbnN0IHN4ID0gbGVmdEVkZ2UgKyBrICogc3ViVztcbiAgICAgICAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKGcsIHN4LCB0b3BFZGdlICsgMywgc3gsIHRvcEVkZ2UgKyBiYXJIIC0gMywgNCwgNCk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMuYm9hcmRMYXllci5hZGQoZyk7XG5cbiAgICAgIC8vIFRvcCBjb250ZXh0IGNhcHRpb246IFwiMSBXaG9sZSBMb2FmXCIgYW5kIGJvdHRvbSBsaXZlIHN1YmRpdmlzaW9uIGNhbGxvdXRcbiAgICAgIGNvbnN0IHdob2xlQ2FwdGlvbiA9IHRoaXMuYWRkXG4gICAgICAgIC50ZXh0KGNlbnRlclgsIHRvcEVkZ2UgLSAxOCwgYDEgV2hvbGUgTG9hZiAoc3RhcnRpbmcgcGllY2U6IDEvJHtzdGFydERlbm9tfSlgLCB7XG4gICAgICAgICAgZm9udEZhbWlseTogJ0xpbGl0YU9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgICAgZm9udFNpemU6IHRoaXMubGF5b3V0LmhlaWdodCA8IDUwMCA/ICcxNHB4JyA6ICcxN3B4JyxcbiAgICAgICAgICBjb2xvcjogJyNmZGY0ZTEnLFxuICAgICAgICAgIHN0cm9rZTogJyMzYjIyMTMnLFxuICAgICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgICAgfSlcbiAgICAgICAgLnNldE9yaWdpbigwLjUpO1xuICAgICAgdGhpcy5ib2FyZExheWVyLmFkZCh3aG9sZUNhcHRpb24pO1xuXG4gICAgICBjb25zdCBnaG9zdENlbnRlclggPSBsZWZ0RWRnZSArIGFjdGl2ZVNlY3Rpb25XICsgKGJhclcgLSBhY3RpdmVTZWN0aW9uVykgKiAwLjU7XG4gICAgICBjb25zdCBnaG9zdExhYmVsID0gdGhpcy5hZGRcbiAgICAgICAgLnRleHQoXG4gICAgICAgICAgZ2hvc3RDZW50ZXJYLFxuICAgICAgICAgIGNlbnRlclksXG4gICAgICAgICAgcGFydHMgPiAxXG4gICAgICAgICAgICA/IGBSZXN0IG9mIHdob2xlIGxvYWZcXG4oJHtzdGFydERlbm9tICogcGFydHN9IGVxdWFsIHBhcnRzIHRvdGFsKWBcbiAgICAgICAgICAgIDogYFJlc3Qgb2Ygd2hvbGUgbG9hZlxcbigke3N0YXJ0RGVub20gLSAxfS8ke3N0YXJ0RGVub219IGFscmVhZHkgcGFja2VkKWAsXG4gICAgICAgICAge1xuICAgICAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYVJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiB0aGlzLmxheW91dC5oZWlnaHQgPCA1MDAgPyAnMTJweCcgOiAnMTRweCcsXG4gICAgICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgICAgIGNvbG9yOiAnIzNiMjIxMycsXG4gICAgICAgICAgICBhbGlnbjogJ2NlbnRlcicsXG4gICAgICAgICAgfVxuICAgICAgICApXG4gICAgICAgIC5zZXRPcmlnaW4oMC41KVxuICAgICAgICAuc2V0QWxwaGEoMC43OCk7XG4gICAgICB0aGlzLmJvYXJkTGF5ZXIuYWRkKGdob3N0TGFiZWwpO1xuXG4gICAgICAvLyBIaXQgem9uZSBjb3ZlcnMgdGhlIGFjdGl2ZSAxL0Qgc2VjdGlvbiAod2l0aCBnZW5lcm91cyB0b3VjaCBwYWRkaW5nKVxuICAgICAgdGhpcy5sb2FmSGl0Wm9uZXMucHVzaChcbiAgICAgICAgbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZShsZWZ0RWRnZSAtIDEwLCB0b3BFZGdlIC0gMTAsIE1hdGgubWF4KGFjdGl2ZVNlY3Rpb25XICsgMjAsIDkwKSwgYmFySCArIDIwKVxuICAgICAgKTtcblxuICAgICAgLy8gUmVuZGVyIHRoZSBhY3RpdmUgMS9EIHNlY3Rpb24gc3BsaXQgaW50byBgcGFydHNgIHZlcnRpY2FsIHBpZWNlc1xuICAgICAgY29uc3QgZ2FwID0gcGFydHMgPiAxID8gNCA6IDA7XG4gICAgICBjb25zdCB0b3RhbEdhcCA9IGdhcCAqIChwYXJ0cyAtIDEpO1xuICAgICAgY29uc3QgcGllY2VXID0gKGFjdGl2ZVNlY3Rpb25XIC0gdG90YWxHYXApIC8gcGFydHM7XG4gICAgICBjb25zdCBsYWJlbCA9IGdldFBpZWNlRnJhY3Rpb25MYWJlbChvcmRlciwgcGFydHMpO1xuXG4gICAgICBmb3IgKGxldCBzID0gMDsgcyA8IHBhcnRzOyBzKyspIHtcbiAgICAgICAgY29uc3QgcGllY2VDZW50ZXJYID0gbGVmdEVkZ2UgKyBzICogKHBpZWNlVyArIGdhcCkgKyBwaWVjZVcgKiAwLjU7XG4gICAgICAgIGNvbnN0IHUwID0gcyAvIChzdGFydERlbm9tICogcGFydHMpO1xuICAgICAgICBjb25zdCB1MSA9IChzICsgMSkgLyAoc3RhcnREZW5vbSAqIHBhcnRzKTtcbiAgICAgICAgdGhpcy5jcmVhdGVTbGljZVZpc3VhbCh7XG4gICAgICAgICAgbG9hZkluZGV4OiAwLFxuICAgICAgICAgIHNsaWNlSW5kZXg6IHMsXG4gICAgICAgICAgdGV4S2V5LFxuICAgICAgICAgIGJvZHksXG4gICAgICAgICAgdTAsXG4gICAgICAgICAgdTEsXG4gICAgICAgICAgeDogcGllY2VDZW50ZXJYLFxuICAgICAgICAgIHk6IGNlbnRlclksXG4gICAgICAgICAgd2lkdGg6IHBpZWNlVyxcbiAgICAgICAgICBoZWlnaHQ6IGJhckgsXG4gICAgICAgICAgbGFiZWwsXG4gICAgICAgICAgYW5pbWF0ZVBvcCxcbiAgICAgICAgfSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVTbGljZVZpc3VhbChjZmc6IHtcbiAgICBsb2FmSW5kZXg6IG51bWJlcjtcbiAgICBzbGljZUluZGV4OiBudW1iZXI7XG4gICAgdGV4S2V5OiBzdHJpbmc7XG4gICAgYm9keTogeyB4OiBudW1iZXI7IHk6IG51bWJlcjsgdzogbnVtYmVyOyBoOiBudW1iZXIgfTtcbiAgICB1MDogbnVtYmVyO1xuICAgIHUxOiBudW1iZXI7XG4gICAgeDogbnVtYmVyO1xuICAgIHk6IG51bWJlcjtcbiAgICB3aWR0aDogbnVtYmVyO1xuICAgIGhlaWdodDogbnVtYmVyO1xuICAgIGxhYmVsOiBzdHJpbmc7XG4gICAgYW5pbWF0ZVBvcDogYm9vbGVhbjtcbiAgfSk6IHZvaWQge1xuICAgIGNvbnN0IGNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcihjZmcueCwgY2ZnLnkpO1xuXG4gICAgLy8gU3VidGxlIHdvb2RlbiBkcm9wIHNoYWRvdyBiZW5lYXRoIGVhY2ggc2xpY2VcbiAgICBjb25zdCBzaGFkb3cgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHNoYWRvdy5maWxsU3R5bGUoMHgyNjEyMDYsIDAuMzQpO1xuICAgIHNoYWRvdy5maWxsUm91bmRlZFJlY3QoLWNmZy53aWR0aCAqIDAuNSArIDMsIC1jZmcuaGVpZ2h0ICogMC41ICsgNCwgY2ZnLndpZHRoLCBjZmcuaGVpZ2h0LCA2KTtcbiAgICBjb250YWluZXIuYWRkKHNoYWRvdyk7XG5cbiAgICAvLyBDcm9wcGVkIHJhc3RlciBsb2FmIHNsaWNlXG4gICAgY29uc3QgY3JvcFggPSBjZmcuYm9keS54ICsgY2ZnLnUwICogY2ZnLmJvZHkudztcbiAgICBjb25zdCBjcm9wVyA9IE1hdGgubWF4KDQsIChjZmcudTEgLSBjZmcudTApICogY2ZnLmJvZHkudyk7XG4gICAgY29uc3QgY3JvcFkgPSBjZmcuYm9keS55O1xuICAgIGNvbnN0IGNyb3BIID0gY2ZnLmJvZHkuaDtcblxuICAgIGNvbnN0IHNjYWxlWCA9IGNmZy53aWR0aCAvIGNyb3BXO1xuICAgIGNvbnN0IHNjYWxlWSA9IGNmZy5oZWlnaHQgLyBjcm9wSDtcbiAgICBjb25zdCBzcHJpdGUgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCBjZmcudGV4S2V5KTtcbiAgICBzcHJpdGUuc2V0Q3JvcChjcm9wWCwgY3JvcFksIGNyb3BXLCBjcm9wSCk7XG4gICAgLy8gT2Zmc2V0IHNvIHRoZSBjcm9wcGVkIHN1Yi1yZWN0IHNpdHMgY2VudGVyZWQgYXQgKDAsIDApIGluIHRoZSBjb250YWluZXJcbiAgICBjb25zdCBjcm9wQ2VudGVyWCA9IGNyb3BYICsgY3JvcFcgKiAwLjU7XG4gICAgY29uc3QgY3JvcENlbnRlclkgPSBjcm9wWSArIGNyb3BIICogMC41O1xuICAgIHNwcml0ZS5zZXRQb3NpdGlvbigoMjU2IC0gY3JvcENlbnRlclgpICogc2NhbGVYLCAoMTI4IC0gY3JvcENlbnRlclkpICogc2NhbGVZKTtcbiAgICBzcHJpdGUuc2V0U2NhbGUoc2NhbGVYLCBzY2FsZVkpO1xuICAgIGNvbnRhaW5lci5hZGQoc3ByaXRlKTtcblxuICAgIC8vIENyaXNwIGJyaWdodCBvdXRsaW5lIHdoZW4gcmVhZHkgdG8gcGFja1xuICAgIGlmICh0aGlzLnBoYXNlID09PSAncGFja2luZycpIHtcbiAgICAgIGNvbnN0IG91dGxpbmUgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgb3V0bGluZS5saW5lU3R5bGUoMywgMHhmN2I3MzMsIDAuOTUpO1xuICAgICAgb3V0bGluZS5zdHJva2VSb3VuZGVkUmVjdCgtY2ZnLndpZHRoICogMC41LCAtY2ZnLmhlaWdodCAqIDAuNSwgY2ZnLndpZHRoLCBjZmcuaGVpZ2h0LCA2KTtcbiAgICAgIGNvbnRhaW5lci5hZGQob3V0bGluZSk7XG4gICAgfVxuXG4gICAgLy8gQnJpZ2h0IHJlYWRhYmxlIGZyYWN0aW9uIHBpbGwgYmFkZ2VcbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy5sYXlvdXQuaGVpZ2h0IDwgNTAwIHx8IGNmZy53aWR0aCA8IDUyO1xuICAgIGNvbnN0IGZvbnRTaXplID0gY29tcGFjdCA/IDEzIDogMTc7XG4gICAgY29uc3QgYmFkZ2VUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsIGNmZy5sYWJlbCwge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGAke2ZvbnRTaXplfXB4YCxcbiAgICAgICAgY29sb3I6ICcjMmMxOTBkJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSk7XG5cbiAgICBjb25zdCBwYWRYID0gY29tcGFjdCA/IDUgOiA4O1xuICAgIGNvbnN0IHBhZFkgPSBjb21wYWN0ID8gMiA6IDM7XG4gICAgY29uc3QgYncgPSBNYXRoLm1heCgyNiwgYmFkZ2VUZXh0LndpZHRoICsgcGFkWCAqIDIpO1xuICAgIGNvbnN0IGJoID0gYmFkZ2VUZXh0LmhlaWdodCArIHBhZFkgKiAyO1xuXG4gICAgY29uc3QgYmFkZ2VCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgYmFkZ2VCZy5maWxsU3R5bGUoMHhmZmY5ZTgsIDAuOTUpO1xuICAgIGJhZGdlQmcubGluZVN0eWxlKDIuNSwgMHgyZDVhM2MsIDEpO1xuICAgIGJhZGdlQmcuZmlsbFJvdW5kZWRSZWN0KC1idyAqIDAuNSwgLWJoICogMC41LCBidywgYmgsIDgpO1xuICAgIGJhZGdlQmcuc3Ryb2tlUm91bmRlZFJlY3QoLWJ3ICogMC41LCAtYmggKiAwLjUsIGJ3LCBiaCwgOCk7XG5cbiAgICBjb250YWluZXIuYWRkKFtiYWRnZUJnLCBiYWRnZVRleHRdKTtcblxuICAgIGNvbnN0IHZpc3VhbDogU2xpY2VWaXN1YWwgPSB7XG4gICAgICBsb2FmSW5kZXg6IGNmZy5sb2FmSW5kZXgsXG4gICAgICBzbGljZUluZGV4OiBjZmcuc2xpY2VJbmRleCxcbiAgICAgIGNvbnRhaW5lcixcbiAgICAgIHNwcml0ZSxcbiAgICAgIGJhZGdlQmcsXG4gICAgICBiYWRnZVRleHQsXG4gICAgICBob21lWDogY2ZnLngsXG4gICAgICBob21lWTogY2ZnLnksXG4gICAgICB3aWR0aDogY2ZnLndpZHRoLFxuICAgICAgaGVpZ2h0OiBjZmcuaGVpZ2h0LFxuICAgICAgcGFja2VkOiBmYWxzZSxcbiAgICB9O1xuXG4gICAgaWYgKHRoaXMucGhhc2UgPT09ICdwYWNraW5nJykge1xuICAgICAgY29uc3QgaGl0VyA9IE1hdGgubWF4KDQ0LCBjZmcud2lkdGgpO1xuICAgICAgY29uc3QgaGl0SCA9IE1hdGgubWF4KDQ0LCBjZmcuaGVpZ2h0KTtcbiAgICAgIGNvbnRhaW5lci5zZXRTaXplKGhpdFcsIGhpdEgpO1xuICAgICAgY29udGFpbmVyLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSwgZHJhZ2dhYmxlOiB0cnVlIH0pO1xuICAgICAgdGhpcy5pbnB1dC5zZXREcmFnZ2FibGUoY29udGFpbmVyKTtcblxuICAgICAgbGV0IGRvd25YID0gMDtcbiAgICAgIGxldCBkb3duWSA9IDA7XG5cbiAgICAgIGNvbnRhaW5lci5vbigncG9pbnRlcmRvd24nLCAocDogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgICAgaWYgKHZpc3VhbC5wYWNrZWQpIHJldHVybjtcbiAgICAgICAgZG93blggPSBwLng7XG4gICAgICAgIGRvd25ZID0gcC55O1xuICAgICAgICBjb250YWluZXIuc2V0RGVwdGgoMTUpO1xuICAgICAgICB0aGlzLnR3ZWVucy5hZGQoeyB0YXJnZXRzOiBjb250YWluZXIsIHNjYWxlWDogMS4wOCwgc2NhbGVZOiAxLjA4LCBkdXJhdGlvbjogOTAgfSk7XG4gICAgICB9KTtcblxuICAgICAgY29udGFpbmVyLm9uKCdkcmFnJywgKF9wOiBQaGFzZXIuSW5wdXQuUG9pbnRlciwgZHJhZ1g6IG51bWJlciwgZHJhZ1k6IG51bWJlcikgPT4ge1xuICAgICAgICBpZiAodmlzdWFsLnBhY2tlZCkgcmV0dXJuO1xuICAgICAgICBjb250YWluZXIuc2V0UG9zaXRpb24oZHJhZ1gsIGRyYWdZKTtcbiAgICAgIH0pO1xuXG4gICAgICBjb250YWluZXIub24oJ3BvaW50ZXJ1cCcsIChwOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgICBpZiAodmlzdWFsLnBhY2tlZCkgcmV0dXJuO1xuICAgICAgICBjb25zdCBtb3ZlRGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4oZG93blgsIGRvd25ZLCBwLngsIHAueSk7XG4gICAgICAgIGNvbnN0IGRyb3BwZWRPblBhY2sgPSBwLnggPiB0aGlzLmxheW91dC53aWR0aCAqIDAuNTY7XG4gICAgICAgIGlmIChtb3ZlRGlzdCA8IDE2IHx8IGRyb3BwZWRPblBhY2spIHtcbiAgICAgICAgICB0aGlzLnBhY2tTbGljZSh2aXN1YWwpO1xuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIGNvbnRhaW5lci5zZXREZXB0aCgwKTtcbiAgICAgICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICAgICAgdGFyZ2V0czogY29udGFpbmVyLFxuICAgICAgICAgICAgeDogdmlzdWFsLmhvbWVYLFxuICAgICAgICAgICAgeTogdmlzdWFsLmhvbWVZLFxuICAgICAgICAgICAgc2NhbGVYOiAxLFxuICAgICAgICAgICAgc2NhbGVZOiAxLFxuICAgICAgICAgICAgZHVyYXRpb246IDE4MCxcbiAgICAgICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgICAgIH0pO1xuICAgICAgICB9XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICBpZiAoY2ZnLmFuaW1hdGVQb3ApIHtcbiAgICAgIGNvbnRhaW5lci5zZXRTY2FsZSgwLjkyKTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IGNvbnRhaW5lcixcbiAgICAgICAgc2NhbGVYOiAxLFxuICAgICAgICBzY2FsZVk6IDEsXG4gICAgICAgIGR1cmF0aW9uOiAxNjAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgdGhpcy5ib2FyZExheWVyLmFkZChjb250YWluZXIpO1xuICAgIHRoaXMuc2xpY2VzLnB1c2godmlzdWFsKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVidWlsZFBhY2tWaXN1YWxzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJyB8fCAhdGhpcy5jdXJyZW50T3JkZXIpIHJldHVybjtcbiAgICB0aGlzLnBhY2tUaXRsZVRleHQuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnBhY2tDb3VudFRleHQuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB0aGlzLnBhY2tMYXllci5yZW1vdmVBbGwodHJ1ZSk7XG4gICAgdGhpcy5wb3VjaFNsb3RzID0gW107XG5cbiAgICBjb25zdCBvcmRlciA9IHRoaXMuY3VycmVudE9yZGVyO1xuICAgIGNvbnN0IHsgcGFja1gsIHBhY2tZLCBwYWNrU2NhbGUgfSA9IHRoaXMubGF5b3V0O1xuICAgIC8vIE9wZW4gY29tcGFydG1lbnQgaW50ZXJpb3Igb2YgdHJhaWxfcGFjayBpcyBvZmZzZXQgKCsxOSwgLTEwKSBmcm9tIDUxMng1MTIgc3ByaXRlIGNlbnRlclxuICAgIGNvbnN0IGNvbXBYID0gcGFja1ggKyAxOSAqIHBhY2tTY2FsZTtcbiAgICBjb25zdCBjb21wWSA9IHBhY2tZIC0gMTAgKiBwYWNrU2NhbGU7XG4gICAgY29uc3QgY29tcFcgPSAxNDggKiBwYWNrU2NhbGU7XG4gICAgY29uc3QgY29tcEggPSAyMjggKiBwYWNrU2NhbGU7XG5cbiAgICBpZiAob3JkZXIubW9kZSA9PT0gJ3VuaXRfYnlfd2hvbGUnKSB7XG4gICAgICAvLyBEZWRpY2F0ZWQga3JhZnQgcG91Y2ggc2xvdCBwZXIgaGlrZXIhXG4gICAgICBjb25zdCBoaWtlcnMgPSBvcmRlci5oaWtlckNvdW50O1xuICAgICAgY29uc3QgY29scyA9IGhpa2VycyA8PSAyID8gMSA6IDI7XG4gICAgICBjb25zdCByb3dzID0gTWF0aC5jZWlsKGhpa2VycyAvIGNvbHMpO1xuICAgICAgY29uc3QgY2VsbFcgPSBjb21wVyAvIGNvbHM7XG4gICAgICBjb25zdCBjZWxsSCA9IGNvbXBIIC8gcm93cztcbiAgICAgIGNvbnN0IHBvdWNoU2NhbGUgPSBNYXRoLm1pbigoY2VsbFcgKiAwLjg4KSAvIDIyNiwgKGNlbGxIICogMC44MikgLyAyNDgsIDAuNDIgKiBwYWNrU2NhbGUpO1xuXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IGhpa2VyczsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGMgPSBpICUgY29scztcbiAgICAgICAgY29uc3QgciA9IE1hdGguZmxvb3IoaSAvIGNvbHMpO1xuICAgICAgICBjb25zdCBzeCA9IGNvbXBYIC0gY29tcFcgKiAwLjUgKyAoYyArIDAuNSkgKiBjZWxsVztcbiAgICAgICAgY29uc3Qgc3kgPSBjb21wWSAtIGNvbXBIICogMC41ICsgKHIgKyAwLjUpICogY2VsbEg7XG4gICAgICAgIGNvbnN0IGZpbGxlZCA9IGkgPCB0aGlzLnBhY2tlZENvdW50O1xuICAgICAgICB0aGlzLnBvdWNoU2xvdHMucHVzaCh7IHg6IHN4LCB5OiBzeSwgZmlsbGVkIH0pO1xuXG4gICAgICAgIGlmIChmaWxsZWQpIHtcbiAgICAgICAgICBjb25zdCBzaCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgICAgICAgc2guZmlsbFN0eWxlKDB4MjYxMjA2LCAwLjM0KTtcbiAgICAgICAgICBzaC5maWxsUm91bmRlZFJlY3QoXG4gICAgICAgICAgICBzeCAtIDExMCAqIHBvdWNoU2NhbGUgKyAzLFxuICAgICAgICAgICAgc3kgLSAxMjAgKiBwb3VjaFNjYWxlICsgNCxcbiAgICAgICAgICAgIDIyMCAqIHBvdWNoU2NhbGUsXG4gICAgICAgICAgICAyNDAgKiBwb3VjaFNjYWxlLFxuICAgICAgICAgICAgNlxuICAgICAgICAgICk7XG4gICAgICAgICAgdGhpcy5wYWNrTGF5ZXIuYWRkKHNoKTtcbiAgICAgICAgfVxuXG4gICAgICAgIGNvbnN0IHBvdWNoID0gdGhpcy5hZGRcbiAgICAgICAgICAuaW1hZ2Uoc3gsIHN5LCAncmF0aW9uX3BvdWNoJylcbiAgICAgICAgICAuc2V0U2NhbGUocG91Y2hTY2FsZSlcbiAgICAgICAgICAuc2V0QWxwaGEoZmlsbGVkID8gMSA6IDAuNDUpO1xuICAgICAgICB0aGlzLnBhY2tMYXllci5hZGQocG91Y2gpO1xuXG4gICAgICAgIGNvbnN0IGxhYmVsVGV4dCA9IGZpbGxlZFxuICAgICAgICAgID8gZ2V0UGllY2VGcmFjdGlvbkxhYmVsKG9yZGVyLCB0aGlzLnBhcnRzUGVyTG9hZlswXSA/PyAxKVxuICAgICAgICAgIDogYEhpa2VyICR7aSArIDF9YDtcbiAgICAgICAgY29uc3QgdGFnID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dChzeCwgc3kgKyA2LCBsYWJlbFRleHQsIHtcbiAgICAgICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGFPbmUsIHNhbnMtc2VyaWYnLFxuICAgICAgICAgICAgZm9udFNpemU6IHRoaXMubGF5b3V0LmhlaWdodCA8IDUwMCA/ICcxMnB4JyA6ICcxNHB4JyxcbiAgICAgICAgICAgIGNvbG9yOiBmaWxsZWQgPyAnIzFjNGEyYScgOiAnIzRhMmExMicsXG4gICAgICAgICAgICBiYWNrZ3JvdW5kQ29sb3I6IGZpbGxlZCA/ICcjZTNmNWU0ZWUnIDogJyNmZmY1ZGVlZScsXG4gICAgICAgICAgICBwYWRkaW5nOiB7IHg6IDUsIHk6IDIgfSxcbiAgICAgICAgICB9KVxuICAgICAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICAgICAgdGhpcy5wYWNrTGF5ZXIuYWRkKHRhZyk7XG4gICAgICB9XG5cbiAgICAgIHRoaXMucGFja0NvdW50VGV4dC5zZXRUZXh0KGBIaWtlcnM6ICR7dGhpcy5wYWNrZWRDb3VudH0gLyAke2hpa2Vyc31gKTtcbiAgICB9IGVsc2Uge1xuICAgICAgLy8gd2hvbGVfYnlfdW5pdDogUGFjayBrcmFmdCByYXRpb24gcG91Y2hlcyBuZWF0bHkgaW50byB0aGUgb3BlbiB0cmFpbCBwYWNrXG4gICAgICBjb25zdCB0b3RhbFNsaWNlcyA9IHRoaXMucGFydHNQZXJMb2FmLnJlZHVjZSgoc3VtLCBwKSA9PiBzdW0gKyBwLCAwKTtcbiAgICAgIGNvbnN0IGRpc3BsYXlTbG90cyA9IE1hdGgubWF4KHRvdGFsU2xpY2VzLCB0aGlzLnBhY2tlZENvdW50LCA0KTtcbiAgICAgIGNvbnN0IGNvbHMgPSBkaXNwbGF5U2xvdHMgPD0gNiA/IDIgOiAzO1xuICAgICAgY29uc3Qgcm93cyA9IE1hdGguY2VpbChkaXNwbGF5U2xvdHMgLyBjb2xzKTtcbiAgICAgIGNvbnN0IGNlbGxXID0gY29tcFcgLyBjb2xzO1xuICAgICAgY29uc3QgY2VsbEggPSBjb21wSCAvIHJvd3M7XG4gICAgICBjb25zdCBwb3VjaFNjYWxlID0gTWF0aC5taW4oKGNlbGxXICogMC45MikgLyAyMjYsIChjZWxsSCAqIDAuOTIpIC8gMjQ4LCAwLjM0ICogcGFja1NjYWxlKTtcblxuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBkaXNwbGF5U2xvdHM7IGkrKykge1xuICAgICAgICBjb25zdCBjID0gaSAlIGNvbHM7XG4gICAgICAgIGNvbnN0IHIgPSBNYXRoLmZsb29yKGkgLyBjb2xzKTtcbiAgICAgICAgY29uc3Qgc3ggPSBjb21wWCAtIGNvbXBXICogMC41ICsgKGMgKyAwLjUpICogY2VsbFc7XG4gICAgICAgIGNvbnN0IHN5ID0gY29tcFkgLSBjb21wSCAqIDAuNSArIChyICsgMC41KSAqIGNlbGxIO1xuICAgICAgICBjb25zdCBmaWxsZWQgPSBpIDwgdGhpcy5wYWNrZWRDb3VudDtcbiAgICAgICAgdGhpcy5wb3VjaFNsb3RzLnB1c2goeyB4OiBzeCwgeTogc3ksIGZpbGxlZCB9KTtcblxuICAgICAgICBpZiAoZmlsbGVkKSB7XG4gICAgICAgICAgY29uc3Qgc2ggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgICAgICAgIHNoLmZpbGxTdHlsZSgweDI2MTIwNiwgMC4zMik7XG4gICAgICAgICAgc2guZmlsbFJvdW5kZWRSZWN0KFxuICAgICAgICAgICAgc3ggLSAxMTAgKiBwb3VjaFNjYWxlICsgMixcbiAgICAgICAgICAgIHN5IC0gMTIwICogcG91Y2hTY2FsZSArIDMsXG4gICAgICAgICAgICAyMjAgKiBwb3VjaFNjYWxlLFxuICAgICAgICAgICAgMjQwICogcG91Y2hTY2FsZSxcbiAgICAgICAgICAgIDVcbiAgICAgICAgICApO1xuICAgICAgICAgIHRoaXMucGFja0xheWVyLmFkZChzaCk7XG4gICAgICAgICAgY29uc3QgcG91Y2ggPSB0aGlzLmFkZC5pbWFnZShzeCwgc3ksICdyYXRpb25fcG91Y2gnKS5zZXRTY2FsZShwb3VjaFNjYWxlKTtcbiAgICAgICAgICB0aGlzLnBhY2tMYXllci5hZGQocG91Y2gpO1xuICAgICAgICB9IGVsc2UgaWYgKHRoaXMucGhhc2UgPT09ICdwYWNraW5nJyAmJiBpIDwgdG90YWxTbGljZXMpIHtcbiAgICAgICAgICBjb25zdCBnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICAgICAgICBnLmxpbmVTdHlsZSgxLjUsIDB4NWMzNjFhLCAwLjQ1KTtcbiAgICAgICAgICBnLnN0cm9rZVJvdW5kZWRSZWN0KHN4IC0gY2VsbFcgKiAwLjM4LCBzeSAtIGNlbGxIICogMC4zOCwgY2VsbFcgKiAwLjc2LCBjZWxsSCAqIDAuNzYsIDUpO1xuICAgICAgICAgIHRoaXMucGFja0xheWVyLmFkZChnKTtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICB0aGlzLnBhY2tDb3VudFRleHQuc2V0VGV4dChcbiAgICAgICAgdGhpcy5waGFzZSA9PT0gJ3BhY2tpbmcnIHx8IHRoaXMucGFja2VkQ291bnQgPiAwXG4gICAgICAgICAgPyBgUGFja2VkOiAke3RoaXMucGFja2VkQ291bnR9IHBvdWNoZXNgXG4gICAgICAgICAgOiAnV2FpdGluZyBmb3Igc2xpY2VzJ1xuICAgICAgKTtcbiAgICB9XG4gIH1cblxuICAvLyAtLS0gRWZmZWN0cyAmIEp1aWNlIC0tLVxuXG4gIHByaXZhdGUgcGxheUtuaWZlU2xhc2goeDogbnVtYmVyLCB5OiBudW1iZXIsIHNwYW5IOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnR3ZWVucy5raWxsVHdlZW5zT2YodGhpcy5rbmlmZVNwcml0ZSk7XG4gICAgdGhpcy5rbmlmZVNwcml0ZVxuICAgICAgLnNldFBvc2l0aW9uKHgsIHkgLSBzcGFuSCAqIDAuNzUpXG4gICAgICAuc2V0U2NhbGUoMC43MilcbiAgICAgIC5zZXRBbmdsZSgxMilcbiAgICAgIC5zZXRBbHBoYSgxKTtcblxuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiB0aGlzLmtuaWZlU3ByaXRlLFxuICAgICAgeTogeSArIHNwYW5IICogMC42NSxcbiAgICAgIGFuZ2xlOiAtOCxcbiAgICAgIGFscGhhOiAwLFxuICAgICAgZHVyYXRpb246IDIxMCxcbiAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25DcnVtYnMoeDogbnVtYmVyLCB5OiBudW1iZXIsIGZsYXZvcjogTG9hZkZsYXZvcik6IHZvaWQge1xuICAgIGNvbnN0IHBhbGV0dGUgPVxuICAgICAgZmxhdm9yID09PSAnYmVycnknXG4gICAgICAgID8gWzB4YjgzYjNiLCAweDNiNGQ3YSwgMHhlOGM0ODhdXG4gICAgICAgIDogZmxhdm9yID09PSAnbWFwbGUnXG4gICAgICAgICAgPyBbMHg3YTQyMWQsIDB4NDUyMjEyLCAweGUwYTE0M11cbiAgICAgICAgICA6IFsweGYyYzI1MiwgMHhkNDk2MzUsIDB4OGVhMzUyXTtcblxuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgMTI7IGkrKykge1xuICAgICAgY29uc3QgY29sb3IgPSBwYWxldHRlW2kgJSBwYWxldHRlLmxlbmd0aF07XG4gICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZC5pbWFnZSh4LCB5LCAnY3J1bWJfZG90Jykuc2V0VGludChjb2xvcikuc2V0RGVwdGgoMTgpLnNldFNjYWxlKFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjM1LCAwLjg1KSk7XG4gICAgICBjb25zdCBhbmdsZSA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLCBNYXRoLlBJICogMik7XG4gICAgICBjb25zdCBzcGVlZCA9IFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigyNCwgNzIpO1xuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogZG90LFxuICAgICAgICB4OiB4ICsgTWF0aC5jb3MoYW5nbGUpICogc3BlZWQsXG4gICAgICAgIHk6IHkgKyBNYXRoLnNpbihhbmdsZSkgKiBzcGVlZCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiAwLjEsXG4gICAgICAgIGR1cmF0aW9uOiBQaGFzZXIuTWF0aC5CZXR3ZWVuKDI0MCwgNDIwKSxcbiAgICAgICAgZWFzZTogJ1F1YWQuZWFzZU91dCcsXG4gICAgICAgIG9uQ29tcGxldGU6ICgpID0+IGRvdC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduQ2VsZWJyYXRpb25CdXJzdCh4OiBudW1iZXIsIHk6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbG9ycyA9IFsweGY3YjczMywgMHg0YTkyNjAsIDB4ZmRmNGUxLCAweGQ5NmIzOF07XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAyNDsgaSsrKSB7XG4gICAgICBjb25zdCBkb3QgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UoeCwgeSwgJ2NydW1iX2RvdCcpXG4gICAgICAgIC5zZXRUaW50KGNvbG9yc1tpICUgY29sb3JzLmxlbmd0aF0pXG4gICAgICAgIC5zZXREZXB0aCgyMilcbiAgICAgICAgLnNldFNjYWxlKFBoYXNlci5NYXRoLkZsb2F0QmV0d2VlbigwLjUsIDEuMSkpO1xuICAgICAgY29uc3QgYW5nbGUgPSAoaSAvIDI0KSAqIE1hdGguUEkgKiAyICsgUGhhc2VyLk1hdGguRmxvYXRCZXR3ZWVuKC0wLjE1LCAwLjE1KTtcbiAgICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oNTUsIDEzMCk7XG4gICAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgICB0YXJnZXRzOiBkb3QsXG4gICAgICAgIHg6IHggKyBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0LFxuICAgICAgICB5OiB5ICsgTWF0aC5zaW4oYW5nbGUpICogZGlzdCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiAwLjE1LFxuICAgICAgICBkdXJhdGlvbjogUGhhc2VyLk1hdGguQmV0d2Vlbig0MjAsIDY4MCksXG4gICAgICAgIGVhc2U6ICdDdWJpYy5lYXNlT3V0JyxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gZG90LmRlc3Ryb3koKSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Rhc2hlZExpbmUoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHgxOiBudW1iZXIsXG4gICAgeTE6IG51bWJlcixcbiAgICB4MjogbnVtYmVyLFxuICAgIHkyOiBudW1iZXIsXG4gICAgZGFzaDogbnVtYmVyLFxuICAgIGdhcDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIGNvbnN0IGRpc3QgPSBQaGFzZXIuTWF0aC5EaXN0YW5jZS5CZXR3ZWVuKHgxLCB5MSwgeDIsIHkyKTtcbiAgICBjb25zdCBkeCA9ICh4MiAtIHgxKSAvIGRpc3Q7XG4gICAgY29uc3QgZHkgPSAoeTIgLSB5MSkgLyBkaXN0O1xuICAgIGxldCBwb3MgPSAwO1xuICAgIHdoaWxlIChwb3MgPCBkaXN0KSB7XG4gICAgICBjb25zdCBlbmQgPSBNYXRoLm1pbihwb3MgKyBkYXNoLCBkaXN0KTtcbiAgICAgIGcuYmVnaW5QYXRoKCk7XG4gICAgICBnLm1vdmVUbyh4MSArIGR4ICogcG9zLCB5MSArIGR5ICogcG9zKTtcbiAgICAgIGcubGluZVRvKHgxICsgZHggKiBlbmQsIHkxICsgZHkgKiBlbmQpO1xuICAgICAgZy5zdHJva2VQYXRoKCk7XG4gICAgICBwb3MgKz0gZGFzaCArIGdhcDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGRyYXdEYXNoZWRSZWN0KFxuICAgIGc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcyxcbiAgICB4OiBudW1iZXIsXG4gICAgeTogbnVtYmVyLFxuICAgIHc6IG51bWJlcixcbiAgICBoOiBudW1iZXIsXG4gICAgZGFzaDogbnVtYmVyLFxuICAgIGdhcDogbnVtYmVyXG4gICk6IHZvaWQge1xuICAgIHRoaXMuZHJhd0Rhc2hlZExpbmUoZywgeCwgeSwgeCArIHcsIHksIGRhc2gsIGdhcCk7XG4gICAgdGhpcy5kcmF3RGFzaGVkTGluZShnLCB4ICsgdywgeSwgeCArIHcsIHkgKyBoLCBkYXNoLCBnYXApO1xuICAgIHRoaXMuZHJhd0Rhc2hlZExpbmUoZywgeCArIHcsIHkgKyBoLCB4LCB5ICsgaCwgZGFzaCwgZ2FwKTtcbiAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKGcsIHgsIHkgKyBoLCB4LCB5LCBkYXNoLCBnYXApO1xuICB9XG5cbiAgLy8gLS0tIFNuYXBzaG90ICYgUGVyc2lzdGVuY2UgLS0tXG5cbiAgcHJpdmF0ZSBidWlsZFNhdmVSZWNvcmQoKTogU2F2ZVJlY29yZCB7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMucmVjb3Jkcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgYmVzdFN0cmVhazogTWF0aC5tYXgodGhpcy5yZWNvcmRzLmJlc3RTdHJlYWssIHRoaXMuYmVzdFN0cmVhayksXG4gICAgICBvcmRlcnNDb21wbGV0ZWQ6IHRoaXMucmVjb3Jkcy5vcmRlcnNDb21wbGV0ZWQsXG4gICAgfTtcbiAgfVxuXG4gIGdldFNuYXBzaG90KCk6IEdhbWVTdGF0ZVNuYXBzaG90IHtcbiAgICByZXR1cm4ge1xuICAgICAgc2NyZWVuOiB0aGlzLnNjcmVlbixcbiAgICAgIHBoYXNlOiB0aGlzLnBoYXNlLFxuICAgICAgc2NvcmU6IHRoaXMuc2NvcmUsXG4gICAgICBsaXZlczogMyxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBiZXN0U3RyZWFrOiB0aGlzLmJlc3RTdHJlYWssXG4gICAgICBoaWdoU2NvcmU6IE1hdGgubWF4KHRoaXMucmVjb3Jkcy5oaWdoU2NvcmUsIHRoaXMuc2NvcmUpLFxuICAgICAgb3JkZXJJbmRleDogdGhpcy5vcmRlckluZGV4LFxuICAgICAgdG90YWxTaGlmdE9yZGVyczogU0hJRlRfT1JERVJfQ09VTlQsXG4gICAgICBlbmRsZXNzOiB0aGlzLmVuZGxlc3MsXG4gICAgICBjdXJyZW50T3JkZXI6IHRoaXMuY3VycmVudE9yZGVyLFxuICAgICAgY3V0c1BlckxvYWY6IFsuLi50aGlzLnBhcnRzUGVyTG9hZl0sXG4gICAgICBwYWNrZWRDb3VudDogdGhpcy5wYWNrZWRDb3VudCxcbiAgICAgIHRvdGFsU2xpY2VzOiB0aGlzLnBhcnRzUGVyTG9hZi5yZWR1Y2UoKGEsIGIpID0+IGEgKyBiLCAwKSxcbiAgICAgIHJlYWR5OiB0aGlzLnJlYWR5LFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5sYXlvdXQ/LmJvYXJkWCA/PyAwKSxcbiAgICAgICAgeTogTWF0aC5yb3VuZCh0aGlzLmxheW91dD8uYm9hcmRZID8/IDApLFxuICAgICAgfSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBlbWl0U3RhdGUoKTogdm9pZCB7XG4gICAgZ2FtZUJ1cy5lbWl0KCdzdGF0ZTp1cGRhdGUnLCB0aGlzLmdldFNuYXBzaG90KCkpO1xuICB9XG59XG4iLCAiaW1wb3J0IHR5cGUgeyBMb2FmRmxhdm9yLCBPcGVyYXRpb25Nb2RlLCBPcmRlckRlZiwgVmFsaWRhdGlvblJlc3VsdCB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgU0hJRlRfT1JERVJfQ09VTlQgPSAxMDtcblxuZXhwb3J0IGNvbnN0IENVUkFURURfT1JERVJTOiBPcmRlckRlZltdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgY3Jld05hbWU6ICdQaW5lIFJpZGdlIFBhdHJvbCcsXG4gICAgbG9hZkZsYXZvcjogJ2hvbmV5JyxcbiAgICBtb2RlOiAnd2hvbGVfYnlfdW5pdCcsXG4gICAgd2hvbGVDb3VudDogMixcbiAgICB1bml0RGVub206IDIsXG4gICAgaGlrZXJDb3VudDogMCxcbiAgICBwcm9tcHQ6ICdQYWNrIDIgd2hvbGUgaG9uZXktb2F0IGxvYXZlcyBpbnRvIDEvMi1sb2FmIGhpa2luZyBwb3J0aW9ucy4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDIsXG4gICAgY3Jld05hbWU6ICdDZWRhciBDcmVlayBTY291dHMnLFxuICAgIGxvYWZGbGF2b3I6ICdiZXJyeScsXG4gICAgbW9kZTogJ3VuaXRfYnlfd2hvbGUnLFxuICAgIHdob2xlQ291bnQ6IDEsXG4gICAgdW5pdERlbm9tOiAyLFxuICAgIGhpa2VyQ291bnQ6IDIsXG4gICAgcHJvbXB0OiAnU2hhcmUgYSBsZWZ0b3ZlciAxLzItbG9hZiBvZiB3aWxkIGJlcnJ5IGJyZWFkIGV2ZW5seSBhbW9uZyAyIGhpa2Vycy4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDMsXG4gICAgY3Jld05hbWU6ICdTdW1taXQgVHJhaWwgQ3JldycsXG4gICAgbG9hZkZsYXZvcjogJ21hcGxlJyxcbiAgICBtb2RlOiAnd2hvbGVfYnlfdW5pdCcsXG4gICAgd2hvbGVDb3VudDogMyxcbiAgICB1bml0RGVub206IDQsXG4gICAgaGlrZXJDb3VudDogMCxcbiAgICBwcm9tcHQ6ICdQYWNrIDMgd2hvbGUgbWFwbGUtbnV0IGxvYXZlcyBpbnRvIDEvNC1sb2FmIGhpa2luZyBwb3J0aW9ucy4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDQsXG4gICAgY3Jld05hbWU6ICdFYWdsZSBQZWFrIFRlYW0nLFxuICAgIGxvYWZGbGF2b3I6ICdob25leScsXG4gICAgbW9kZTogJ3VuaXRfYnlfd2hvbGUnLFxuICAgIHdob2xlQ291bnQ6IDEsXG4gICAgdW5pdERlbm9tOiAzLFxuICAgIGhpa2VyQ291bnQ6IDQsXG4gICAgcHJvbXB0OiAnU2hhcmUgYSBsZWZ0b3ZlciAxLzMtbG9hZiBvZiBob25leS1vYXQgYnJlYWQgZXZlbmx5IGFtb25nIDQgaGlrZXJzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogNSxcbiAgICBjcmV3TmFtZTogJ0dyYW5pdGUgUGFzcyBSYW5nZXJzJyxcbiAgICBsb2FmRmxhdm9yOiAnYmVycnknLFxuICAgIG1vZGU6ICd3aG9sZV9ieV91bml0JyxcbiAgICB3aG9sZUNvdW50OiAyLFxuICAgIHVuaXREZW5vbTogMyxcbiAgICBoaWtlckNvdW50OiAwLFxuICAgIHByb21wdDogJ1BhY2sgMiB3aG9sZSB3aWxkIGJlcnJ5IGxvYXZlcyBpbnRvIDEvMy1sb2FmIGhpa2luZyBwb3J0aW9ucy4nLFxuICB9LFxuICB7XG4gICAgaWQ6IDYsXG4gICAgY3Jld05hbWU6ICdUaW1iZXJsaW5lIFBhaXInLFxuICAgIGxvYWZGbGF2b3I6ICdtYXBsZScsXG4gICAgbW9kZTogJ3VuaXRfYnlfd2hvbGUnLFxuICAgIHdob2xlQ291bnQ6IDEsXG4gICAgdW5pdERlbm9tOiA0LFxuICAgIGhpa2VyQ291bnQ6IDIsXG4gICAgcHJvbXB0OiAnU2hhcmUgYSBsZWZ0b3ZlciAxLzQtbG9hZiBvZiBtYXBsZS1udXQgYnJlYWQgZXZlbmx5IGFtb25nIDIgaGlrZXJzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogNyxcbiAgICBjcmV3TmFtZTogJ1JlZHdvb2QgQmFzZWNhbXAnLFxuICAgIGxvYWZGbGF2b3I6ICdob25leScsXG4gICAgbW9kZTogJ3dob2xlX2J5X3VuaXQnLFxuICAgIHdob2xlQ291bnQ6IDQsXG4gICAgdW5pdERlbm9tOiAyLFxuICAgIGhpa2VyQ291bnQ6IDAsXG4gICAgcHJvbXB0OiAnUGFjayA0IHdob2xlIGhvbmV5LW9hdCBsb2F2ZXMgaW50byAxLzItbG9hZiBoaWtpbmcgcG9ydGlvbnMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiA4LFxuICAgIGNyZXdOYW1lOiAnQ2FueW9uIE92ZXJsb29rIER1bycsXG4gICAgbG9hZkZsYXZvcjogJ2JlcnJ5JyxcbiAgICBtb2RlOiAndW5pdF9ieV93aG9sZScsXG4gICAgd2hvbGVDb3VudDogMSxcbiAgICB1bml0RGVub206IDUsXG4gICAgaGlrZXJDb3VudDogMixcbiAgICBwcm9tcHQ6ICdTaGFyZSBhIGxlZnRvdmVyIDEvNS1sb2FmIG9mIHdpbGQgYmVycnkgYnJlYWQgZXZlbmx5IGFtb25nIDIgaGlrZXJzLicsXG4gIH0sXG4gIHtcbiAgICBpZDogOSxcbiAgICBjcmV3TmFtZTogJ0FscGluZSBTd2l0Y2hiYWNrIENyZXcnLFxuICAgIGxvYWZGbGF2b3I6ICdtYXBsZScsXG4gICAgbW9kZTogJ3dob2xlX2J5X3VuaXQnLFxuICAgIHdob2xlQ291bnQ6IDIsXG4gICAgdW5pdERlbm9tOiA1LFxuICAgIGhpa2VyQ291bnQ6IDAsXG4gICAgcHJvbXB0OiAnUGFjayAyIHdob2xlIG1hcGxlLW51dCBsb2F2ZXMgaW50byAxLzUtbG9hZiBoaWtpbmcgcG9ydGlvbnMuJyxcbiAgfSxcbiAge1xuICAgIGlkOiAxMCxcbiAgICBjcmV3TmFtZTogJ0dsYWNpZXIgUG9pbnQgVHJpbycsXG4gICAgbG9hZkZsYXZvcjogJ2hvbmV5JyxcbiAgICBtb2RlOiAndW5pdF9ieV93aG9sZScsXG4gICAgd2hvbGVDb3VudDogMSxcbiAgICB1bml0RGVub206IDMsXG4gICAgaGlrZXJDb3VudDogMyxcbiAgICBwcm9tcHQ6ICdTaGFyZSBhIGxlZnRvdmVyIDEvMy1sb2FmIG9mIGhvbmV5LW9hdCBicmVhZCBldmVubHkgYW1vbmcgMyBoaWtlcnMuJyxcbiAgfSxcbl07XG5cbmNvbnN0IENSRVdfTkFNRVMgPSBbXG4gICdBc3BlbiBSaWRnZSBDcmV3JyxcbiAgJ01pc3R5IEZhbGxzIEhpa2VycycsXG4gICdNZWFkb3cgVHJhaWwgU2NvdXRzJyxcbiAgJ05vcnRoIFN0YXIgT3V0Zml0dGVyJyxcbiAgJ1N1bnNldCBQZWFrIFJhbmdlcnMnLFxuICAnQmVhciBDcmVlayBCYWNrcGFja2VycycsXG5dO1xuXG5jb25zdCBGTEFWT1JTOiBMb2FmRmxhdm9yW10gPSBbJ2hvbmV5JywgJ2JlcnJ5JywgJ21hcGxlJ107XG5jb25zdCBGTEFWT1JfTEFCRUxTOiBSZWNvcmQ8TG9hZkZsYXZvciwgc3RyaW5nPiA9IHtcbiAgaG9uZXk6ICdob25leS1vYXQnLFxuICBiZXJyeTogJ3dpbGQgYmVycnknLFxuICBtYXBsZTogJ21hcGxlLW51dCcsXG59O1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0T3JkZXJGb3JJbmRleChpbmRleDogbnVtYmVyKTogT3JkZXJEZWYge1xuICBpZiAoaW5kZXggPCBDVVJBVEVEX09SREVSUy5sZW5ndGgpIHtcbiAgICByZXR1cm4gQ1VSQVRFRF9PUkRFUlNbaW5kZXhdO1xuICB9XG4gIGNvbnN0IHNlZWQgPSBpbmRleCArIDE7XG4gIGNvbnN0IG1vZGU6IE9wZXJhdGlvbk1vZGUgPSBpbmRleCAlIDIgPT09IDAgPyAnd2hvbGVfYnlfdW5pdCcgOiAndW5pdF9ieV93aG9sZSc7XG4gIGNvbnN0IGxvYWZGbGF2b3IgPSBGTEFWT1JTW3NlZWQgJSBGTEFWT1JTLmxlbmd0aF07XG4gIGNvbnN0IGNyZXdOYW1lID0gQ1JFV19OQU1FU1tzZWVkICUgQ1JFV19OQU1FUy5sZW5ndGhdO1xuXG4gIGlmIChtb2RlID09PSAnd2hvbGVfYnlfdW5pdCcpIHtcbiAgICBjb25zdCB3aG9sZU9wdGlvbnMgPSBbMiwgMywgNF07XG4gICAgY29uc3QgZGVub21PcHRpb25zID0gWzIsIDMsIDQsIDVdO1xuICAgIGNvbnN0IHdob2xlQ291bnQgPSB3aG9sZU9wdGlvbnNbKHNlZWQgKiAzKSAlIHdob2xlT3B0aW9ucy5sZW5ndGhdO1xuICAgIGNvbnN0IHVuaXREZW5vbSA9IGRlbm9tT3B0aW9uc1soc2VlZCAqIDUpICUgZGVub21PcHRpb25zLmxlbmd0aF07XG4gICAgcmV0dXJuIHtcbiAgICAgIGlkOiBzZWVkLFxuICAgICAgY3Jld05hbWUsXG4gICAgICBsb2FmRmxhdm9yLFxuICAgICAgbW9kZSxcbiAgICAgIHdob2xlQ291bnQsXG4gICAgICB1bml0RGVub20sXG4gICAgICBoaWtlckNvdW50OiAwLFxuICAgICAgcHJvbXB0OiBgUGFjayAke3dob2xlQ291bnR9IHdob2xlICR7RkxBVk9SX0xBQkVMU1tsb2FmRmxhdm9yXX0gbG9hdmVzIGludG8gMS8ke3VuaXREZW5vbX0tbG9hZiBoaWtpbmcgcG9ydGlvbnMuYCxcbiAgICB9O1xuICB9IGVsc2Uge1xuICAgIGNvbnN0IGRlbm9tT3B0aW9ucyA9IFsyLCAzLCA0LCA1XTtcbiAgICBjb25zdCBoaWtlck9wdGlvbnMgPSBbMiwgMywgNF07XG4gICAgY29uc3QgdW5pdERlbm9tID0gZGVub21PcHRpb25zWyhzZWVkICogNykgJSBkZW5vbU9wdGlvbnMubGVuZ3RoXTtcbiAgICBjb25zdCBoaWtlckNvdW50ID0gaGlrZXJPcHRpb25zWyhzZWVkICogMikgJSBoaWtlck9wdGlvbnMubGVuZ3RoXTtcbiAgICByZXR1cm4ge1xuICAgICAgaWQ6IHNlZWQsXG4gICAgICBjcmV3TmFtZSxcbiAgICAgIGxvYWZGbGF2b3IsXG4gICAgICBtb2RlLFxuICAgICAgd2hvbGVDb3VudDogMSxcbiAgICAgIHVuaXREZW5vbSxcbiAgICAgIGhpa2VyQ291bnQsXG4gICAgICBwcm9tcHQ6IGBTaGFyZSBhIGxlZnRvdmVyIDEvJHt1bml0RGVub219LWxvYWYgb2YgJHtGTEFWT1JfTEFCRUxTW2xvYWZGbGF2b3JdfSBicmVhZCBldmVubHkgYW1vbmcgJHtoaWtlckNvdW50fSBoaWtlcnMuYCxcbiAgICB9O1xuICB9XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRFcXVhdGlvblByb21wdChvcmRlcjogT3JkZXJEZWYpOiBzdHJpbmcge1xuICBpZiAob3JkZXIubW9kZSA9PT0gJ3dob2xlX2J5X3VuaXQnKSB7XG4gICAgcmV0dXJuIGAke29yZGVyLndob2xlQ291bnR9IFx1MDBGNyAxLyR7b3JkZXIudW5pdERlbm9tfSA9ID9gO1xuICB9XG4gIHJldHVybiBgMS8ke29yZGVyLnVuaXREZW5vbX0gXHUwMEY3ICR7b3JkZXIuaGlrZXJDb3VudH0gPSA/YDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldFdyb25nTW9kZUV4cGxhbmF0aW9uKG9yZGVyOiBPcmRlckRlZik6IHN0cmluZyB7XG4gIGlmIChvcmRlci5tb2RlID09PSAndW5pdF9ieV93aG9sZScpIHtcbiAgICByZXR1cm4gYFdlJ3JlIHNwbGl0dGluZyBhIDEvJHtvcmRlci51bml0RGVub219IHBpZWNlIGFtb25nICR7b3JkZXIuaGlrZXJDb3VudH0gaGlrZXJzLCBzbyBlYWNoIHNoYXJlIGdldHMgc21hbGxlciFgO1xuICB9XG4gIHJldHVybiBgV2UncmUgc2xpY2luZyAke29yZGVyLndob2xlQ291bnR9IHdob2xlIGxvYXZlcyBpbnRvIDEvJHtvcmRlci51bml0RGVub219LWxvYWYgcGllY2VzLCB3aGljaCBtYWtlcyBtb3JlIHBvcnRpb25zIWA7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRUYXJnZXRQYXJ0c1BlckJhcihvcmRlcjogT3JkZXJEZWYpOiBudW1iZXIge1xuICByZXR1cm4gb3JkZXIubW9kZSA9PT0gJ3dob2xlX2J5X3VuaXQnID8gb3JkZXIudW5pdERlbm9tIDogb3JkZXIuaGlrZXJDb3VudDtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldEV4cGVjdGVkUG9ydGlvbkNvdW50KG9yZGVyOiBPcmRlckRlZik6IG51bWJlciB7XG4gIHJldHVybiBvcmRlci5tb2RlID09PSAnd2hvbGVfYnlfdW5pdCdcbiAgICA/IG9yZGVyLndob2xlQ291bnQgKiBvcmRlci51bml0RGVub21cbiAgICA6IG9yZGVyLmhpa2VyQ291bnQ7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRQaWVjZUZyYWN0aW9uTGFiZWwob3JkZXI6IE9yZGVyRGVmLCBwYXJ0c0luQmFyOiBudW1iZXIpOiBzdHJpbmcge1xuICBpZiAob3JkZXIubW9kZSA9PT0gJ3dob2xlX2J5X3VuaXQnKSB7XG4gICAgcmV0dXJuIHBhcnRzSW5CYXIgPD0gMSA/ICcxJyA6IGAxLyR7cGFydHNJbkJhcn1gO1xuICB9XG4gIGNvbnN0IHRvdGFsRGVub20gPSBvcmRlci51bml0RGVub20gKiBNYXRoLm1heCgxLCBwYXJ0c0luQmFyKTtcbiAgcmV0dXJuIGAxLyR7dG90YWxEZW5vbX1gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gdmFsaWRhdGVQYWNrZWRPcmRlcihcbiAgb3JkZXI6IE9yZGVyRGVmLFxuICBwYXJ0c1BlckxvYWY6IG51bWJlcltdLFxuICBwYWNrZWRDb3VudDogbnVtYmVyXG4pOiBWYWxpZGF0aW9uUmVzdWx0IHtcbiAgaWYgKG9yZGVyLm1vZGUgPT09ICd3aG9sZV9ieV91bml0Jykge1xuICAgIGNvbnN0IHRhcmdldFBhcnRzID0gb3JkZXIudW5pdERlbm9tO1xuICAgIGNvbnN0IGV4cGVjdGVkVG90YWwgPSBvcmRlci53aG9sZUNvdW50ICogb3JkZXIudW5pdERlbm9tO1xuICAgIGNvbnN0IGFsbE1hdGNoU2l6ZSA9IHBhcnRzUGVyTG9hZi5ldmVyeSgocCkgPT4gcCA9PT0gdGFyZ2V0UGFydHMpO1xuXG4gICAgaWYgKGFsbE1hdGNoU2l6ZSAmJiBwYWNrZWRDb3VudCA9PT0gZXhwZWN0ZWRUb3RhbCkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgb2s6IHRydWUsXG4gICAgICAgIGVxdWF0aW9uVGV4dDogYCR7b3JkZXIud2hvbGVDb3VudH0gXHUwMEY3IDEvJHtvcmRlci51bml0RGVub219ID0gJHtleHBlY3RlZFRvdGFsfSBwb3J0aW9ucyFgLFxuICAgICAgICBleHBsYW5hdGlvbjogYCR7b3JkZXIud2hvbGVDb3VudH0gd2hvbGUgbG9hdmVzIHNsaWNlZCBpbnRvIDEvJHtvcmRlci51bml0RGVub219IHBpZWNlcyBtYWtlICR7ZXhwZWN0ZWRUb3RhbH0gdHJhaWwgcmF0aW9uIHBvdWNoZXMuYCxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgY29uc3QgZmlyc3RQYXJ0cyA9IHBhcnRzUGVyTG9hZlswXSA/PyAxO1xuICAgIGNvbnN0IHVuaWZvcm0gPSBwYXJ0c1BlckxvYWYuZXZlcnkoKHApID0+IHAgPT09IGZpcnN0UGFydHMpO1xuICAgIGlmICghdW5pZm9ybSkge1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgb2s6IGZhbHNlLFxuICAgICAgICBlcXVhdGlvblRleHQ6ICcnLFxuICAgICAgICBleHBsYW5hdGlvbjogYFlvdXIgbG9hdmVzIGhhdmUgZGlmZmVyZW50IHNsaWNlIHNpemVzISBTbGljZSBldmVyeSBsb2FmIGludG8gJHt0YXJnZXRQYXJ0c30gZXF1YWwgcGllY2VzICgxLyR7dGFyZ2V0UGFydHN9IGVhY2gpLmAsXG4gICAgICB9O1xuICAgIH1cbiAgICByZXR1cm4ge1xuICAgICAgb2s6IGZhbHNlLFxuICAgICAgZXF1YXRpb25UZXh0OiAnJyxcbiAgICAgIGV4cGxhbmF0aW9uOiBgVGhvc2UgYXJlIDEvJHtmaXJzdFBhcnRzfSBwaWVjZXMgKCR7cGFja2VkQ291bnR9IHBvcnRpb25zKSwgYnV0IHRoZSBvcmRlciBuZWVkcyAxLyR7dGFyZ2V0UGFydHN9LWxvYWYgcG9ydGlvbnMuIFJlc2V0IGN1dHMgYW5kIHNsaWNlIGVhY2ggbG9hZiBpbnRvICR7dGFyZ2V0UGFydHN9IHBhcnRzIWAsXG4gICAgfTtcbiAgfSBlbHNlIHtcbiAgICBjb25zdCB0YXJnZXRIaWtlcnMgPSBvcmRlci5oaWtlckNvdW50O1xuICAgIGNvbnN0IHBhcnRzID0gcGFydHNQZXJMb2FmWzBdID8/IDE7XG4gICAgY29uc3QgcmVzdWx0RGVub20gPSBvcmRlci51bml0RGVub20gKiB0YXJnZXRIaWtlcnM7XG4gICAgY29uc3QgYWN0dWFsRGVub20gPSBvcmRlci51bml0RGVub20gKiBwYXJ0cztcblxuICAgIGlmIChwYXJ0cyA9PT0gdGFyZ2V0SGlrZXJzICYmIHBhY2tlZENvdW50ID09PSB0YXJnZXRIaWtlcnMpIHtcbiAgICAgIHJldHVybiB7XG4gICAgICAgIG9rOiB0cnVlLFxuICAgICAgICBlcXVhdGlvblRleHQ6IGAxLyR7b3JkZXIudW5pdERlbm9tfSBcdTAwRjcgJHt0YXJnZXRIaWtlcnN9ID0gMS8ke3Jlc3VsdERlbm9tfSBsb2FmIGVhY2ghYCxcbiAgICAgICAgZXhwbGFuYXRpb246IGBTdWJkaXZpZGluZyAxLyR7b3JkZXIudW5pdERlbm9tfSBhbW9uZyAke3RhcmdldEhpa2Vyc30gaGlrZXJzIGdpdmVzIGVhY2ggaGlrZXIgMS8ke3Jlc3VsdERlbm9tfSBvZiBhIHdob2xlIGxvYWYuYCxcbiAgICAgIH07XG4gICAgfVxuXG4gICAgcmV0dXJuIHtcbiAgICAgIG9rOiBmYWxzZSxcbiAgICAgIGVxdWF0aW9uVGV4dDogJycsXG4gICAgICBleHBsYW5hdGlvbjogYFlvdSBtYWRlICR7cGFydHN9IHBpZWNlcyBvZiAxLyR7YWN0dWFsRGVub219LCBidXQgJHt0YXJnZXRIaWtlcnN9IGhpa2VycyBuZWVkIGVxdWFsIHNoYXJlcy4gUmVzZXQgY3V0cyBhbmQgZGl2aWRlIHRoZSAxLyR7b3JkZXIudW5pdERlbm9tfSBwaWVjZSBpbnRvICR7dGFyZ2V0SGlrZXJzfSBlcXVhbCBwYXJ0cyFgLFxuICAgIH07XG4gIH1cbn1cbiIsICJpbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSwgcmVnaXN0ZXJBdXRvU2F2ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHR5cGUgeyBTYXZlUmVjb3JkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmNvbnN0IFNUT1JBR0VfS0VZID0gJ3RyYWlsX3JhdGlvbl9zbGljZXJfcmVjb3Jkcyc7XG5cbmNvbnN0IERFRkFVTFRfUkVDT1JEOiBTYXZlUmVjb3JkID0ge1xuICBzY2hlbWFWZXJzaW9uOiAxLFxuICBoaWdoU2NvcmU6IDAsXG4gIGJlc3RTdHJlYWs6IDAsXG4gIG9yZGVyc0NvbXBsZXRlZDogMCxcbn07XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkUmVjb3JkcygpOiBQcm9taXNlPFNhdmVSZWNvcmQ+IHtcbiAgY29uc3QgcmF3ID0gYXdhaXQgbG9hZFN0YXRlPFBhcnRpYWw8U2F2ZVJlY29yZD4+KFNUT1JBR0VfS0VZLCBERUZBVUxUX1JFQ09SRCk7XG4gIGlmICghcmF3IHx8IHR5cGVvZiByYXcgIT09ICdvYmplY3QnKSB7XG4gICAgcmV0dXJuIHsgLi4uREVGQVVMVF9SRUNPUkQgfTtcbiAgfVxuICByZXR1cm4ge1xuICAgIHNjaGVtYVZlcnNpb246IDEsXG4gICAgaGlnaFNjb3JlOiBOdW1iZXIuaXNGaW5pdGUocmF3LmhpZ2hTY29yZSkgPyBNYXRoLm1heCgwLCBOdW1iZXIocmF3LmhpZ2hTY29yZSkpIDogMCxcbiAgICBiZXN0U3RyZWFrOiBOdW1iZXIuaXNGaW5pdGUocmF3LmJlc3RTdHJlYWspID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5iZXN0U3RyZWFrKSkgOiAwLFxuICAgIG9yZGVyc0NvbXBsZXRlZDogTnVtYmVyLmlzRmluaXRlKHJhdy5vcmRlcnNDb21wbGV0ZWQpID8gTWF0aC5tYXgoMCwgTnVtYmVyKHJhdy5vcmRlcnNDb21wbGV0ZWQpKSA6IDAsXG4gIH07XG59XG5cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBwZXJzaXN0UmVjb3JkcyhyZWNvcmQ6IFNhdmVSZWNvcmQpOiBQcm9taXNlPHZvaWQ+IHtcbiAgYXdhaXQgc2F2ZVN0YXRlKFNUT1JBR0VfS0VZLCByZWNvcmQpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gYXR0YWNoQXV0b1NhdmUoZ2V0UmVjb3JkOiAoKSA9PiBTYXZlUmVjb3JkKTogKCkgPT4gdm9pZCB7XG4gIHJldHVybiByZWdpc3RlckF1dG9TYXZlKCgpID0+ICh7IFtTVE9SQUdFX0tFWV06IGdldFJlY29yZCgpIH0pLCB7XG4gICAgaW50ZXJ2YWxNczogMTIwMDAsXG4gIH0pO1xufVxuIiwgImltcG9ydCB7IGdhbWVCdXMgfSBmcm9tICcuL2V2ZW50cyc7XG5pbXBvcnQgeyBnZXRFcXVhdGlvblByb21wdCwgZ2V0VGFyZ2V0UGFydHNQZXJCYXIgfSBmcm9tICcuL29yZGVycyc7XG5pbXBvcnQgdHlwZSB7IEdhbWVTdGF0ZVNuYXBzaG90LCBWYWxpZGF0aW9uUmVzdWx0IH0gZnJvbSAnLi90eXBlcyc7XG5cbmZ1bmN0aW9uIGJ5SWQ8VCBleHRlbmRzIEhUTUxFbGVtZW50PihpZDogc3RyaW5nKTogVCB7XG4gIGNvbnN0IGVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoaWQpO1xuICBpZiAoIWVsKSB0aHJvdyBuZXcgRXJyb3IoYE1pc3NpbmcgcmVxdWlyZWQgRE9NIGVsZW1lbnQ6ICMke2lkfWApO1xuICByZXR1cm4gZWwgYXMgVDtcbn1cblxuZXhwb3J0IGNsYXNzIFVJQ29udHJvbGxlciB7XG4gIHByaXZhdGUgdG9wSHVkID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ3RvcC1odWQnKTtcbiAgcHJpdmF0ZSBib3R0b21Eb2NrID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2JvdHRvbS1kb2NrJyk7XG4gIHByaXZhdGUgaHVkT3JkZXIgPSBieUlkPEhUTUxFbGVtZW50PignaHVkLW9yZGVyJyk7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBieUlkPEhUTUxFbGVtZW50PignaHVkLXNjb3JlJyk7XG4gIHByaXZhdGUgaHVkU3RyZWFrID0gYnlJZDxIVE1MRWxlbWVudD4oJ2h1ZC1zdHJlYWsnKTtcbiAgcHJpdmF0ZSB0aWNrZXRDcmV3ID0gYnlJZDxIVE1MRWxlbWVudD4oJ3RpY2tldC1jcmV3Jyk7XG4gIHByaXZhdGUgdGlja2V0RXEgPSBieUlkPEhUTUxFbGVtZW50PigndGlja2V0LWVxJyk7XG4gIHByaXZhdGUgdGlja2V0UHJvbXB0ID0gYnlJZDxIVE1MRWxlbWVudD4oJ3RpY2tldC1wcm9tcHQnKTtcbiAgcHJpdmF0ZSBidG5SZXNldEN1dHMgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXJlc2V0LWN1dHMnKTtcbiAgcHJpdmF0ZSBidG5NdXRlID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1tdXRlJyk7XG5cbiAgcHJpdmF0ZSBmZWVkYmFja0Jhbm5lciA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdmZWVkYmFjay1iYW5uZXInKTtcbiAgcHJpdmF0ZSBmZWVkYmFja1RpbWVyOiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICBwcml2YXRlIG1vZGVQYW5lbCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdtb2RlLXBhbmVsJyk7XG4gIHByaXZhdGUgYnRuTW9kZVdob2xlID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1tb2RlLXdob2xlJyk7XG4gIHByaXZhdGUgYnRuTW9kZVVuaXQgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW1vZGUtdW5pdCcpO1xuXG4gIHByaXZhdGUgc2xpY2VCYXIgPSBieUlkPEhUTUxEaXZFbGVtZW50Pignc2xpY2UtYmFyJyk7XG4gIHByaXZhdGUgc2xpY2VIaW50ID0gYnlJZDxIVE1MRWxlbWVudD4oJ3NsaWNlLWhpbnQnKTtcbiAgcHJpdmF0ZSBidG5DdXRBbGwgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLWN1dC1hbGwnKTtcbiAgcHJpdmF0ZSBidG5Ub1BhY2sgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXRvLXBhY2snKTtcblxuICBwcml2YXRlIHBhY2tCYXIgPSBieUlkPEhUTUxEaXZFbGVtZW50PigncGFjay1iYXInKTtcbiAgcHJpdmF0ZSBwYWNrSGludCA9IGJ5SWQ8SFRNTEVsZW1lbnQ+KCdwYWNrLWhpbnQnKTtcbiAgcHJpdmF0ZSBidG5QYWNrTmV4dCA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tcGFjay1uZXh0Jyk7XG4gIHByaXZhdGUgYnRuVmFsaWRhdGUgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXZhbGlkYXRlJyk7XG5cbiAgcHJpdmF0ZSB0aXRsZU1vZGFsID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ3RpdGxlLW1vZGFsJyk7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLXN0YXJ0Jyk7XG4gIHByaXZhdGUgdGl0bGVCZXN0ID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ3RpdGxlLWJlc3QnKTtcblxuICBwcml2YXRlIGNvbXBsZXRlTW9kYWwgPSBieUlkPEhUTUxEaXZFbGVtZW50PignY29tcGxldGUtbW9kYWwnKTtcbiAgcHJpdmF0ZSBjb21wbGV0ZUVxID0gYnlJZDxIVE1MRGl2RWxlbWVudD4oJ2NvbXBsZXRlLWVxJyk7XG4gIHByaXZhdGUgY29tcGxldGVOb3RlID0gYnlJZDxIVE1MUGFyYWdyYXBoRWxlbWVudD4oJ2NvbXBsZXRlLW5vdGUnKTtcbiAgcHJpdmF0ZSBidG5OZXh0T3JkZXIgPSBieUlkPEhUTUxCdXR0b25FbGVtZW50PignYnRuLW5leHQtb3JkZXInKTtcblxuICBwcml2YXRlIHN1bW1hcnlNb2RhbCA9IGJ5SWQ8SFRNTERpdkVsZW1lbnQ+KCdzdW1tYXJ5LW1vZGFsJyk7XG4gIHByaXZhdGUgc3VtU2NvcmUgPSBieUlkPEhUTUxFbGVtZW50Pignc3VtLXNjb3JlJyk7XG4gIHByaXZhdGUgc3VtU3RyZWFrID0gYnlJZDxIVE1MRWxlbWVudD4oJ3N1bS1zdHJlYWsnKTtcbiAgcHJpdmF0ZSBzdW1IaWdoID0gYnlJZDxIVE1MRWxlbWVudD4oJ3N1bS1oaWdoJyk7XG4gIHByaXZhdGUgYnRuRW5kbGVzcyA9IGJ5SWQ8SFRNTEJ1dHRvbkVsZW1lbnQ+KCdidG4tZW5kbGVzcycpO1xuICBwcml2YXRlIGJ0bk5ld1NoaWZ0ID0gYnlJZDxIVE1MQnV0dG9uRWxlbWVudD4oJ2J0bi1uZXctc2hpZnQnKTtcblxuICBwcml2YXRlIGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzID8/IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMuYmluZENvbnRyb2xzKCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRDb250cm9scygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gZ2FtZUJ1cy5lbWl0KCd1aTpzdGFydCcpKTtcbiAgICB0aGlzLmJ0bk1vZGVXaG9sZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGdhbWVCdXMuZW1pdCgndWk6Y2hvb3NlLW1vZGUnLCAnd2hvbGVfYnlfdW5pdCcpKTtcbiAgICB0aGlzLmJ0bk1vZGVVbml0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gZ2FtZUJ1cy5lbWl0KCd1aTpjaG9vc2UtbW9kZScsICd1bml0X2J5X3dob2xlJykpO1xuICAgIHRoaXMuYnRuQ3V0QWxsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gZ2FtZUJ1cy5lbWl0KCd1aTpjdXQtYWxsJykpO1xuICAgIHRoaXMuYnRuVG9QYWNrLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gZ2FtZUJ1cy5lbWl0KCd1aTp0by1wYWNrJykpO1xuICAgIHRoaXMuYnRuUGFja05leHQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBnYW1lQnVzLmVtaXQoJ3VpOnBhY2stbmV4dCcpKTtcbiAgICB0aGlzLmJ0blZhbGlkYXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4gZ2FtZUJ1cy5lbWl0KCd1aTp2YWxpZGF0ZScpKTtcbiAgICB0aGlzLmJ0blJlc2V0Q3V0cy5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGdhbWVCdXMuZW1pdCgndWk6cmVzZXQtY3V0cycpKTtcbiAgICB0aGlzLmJ0bk5leHRPcmRlci5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGdhbWVCdXMuZW1pdCgndWk6bmV4dC1vcmRlcicpKTtcbiAgICB0aGlzLmJ0bkVuZGxlc3MuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiBnYW1lQnVzLmVtaXQoJ3VpOmVuZGxlc3MnKSk7XG4gICAgdGhpcy5idG5OZXdTaGlmdC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGdhbWVCdXMuZW1pdCgndWk6bmV3LXNoaWZ0JykpO1xuICAgIHRoaXMuYnRuTXV0ZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IGdhbWVCdXMuZW1pdCgndWk6dG9nZ2xlLW11dGUnKSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgZ2FtZUJ1cy5vbignc3RhdGU6dXBkYXRlJywgKHNuYXApID0+IHRoaXMucmVuZGVyKHNuYXApKTtcbiAgICBnYW1lQnVzLm9uKCdmZWVkYmFjaycsICh7IHRleHQsIGtpbmQsIGR1cmF0aW9uTXMgfSkgPT4ge1xuICAgICAgdGhpcy5zaG93RmVlZGJhY2sodGV4dCwga2luZCwgZHVyYXRpb25NcyA/PyAzNjAwKTtcbiAgICB9KTtcbiAgICBnYW1lQnVzLm9uKCdvcmRlcjp2YWxpZGF0ZWQnLCAocmVzKSA9PiB0aGlzLnNob3dPcmRlckNvbXBsZXRlKHJlcykpO1xuICAgIGdhbWVCdXMub24oJ3NoaWZ0OmNvbXBsZXRlJywgKHNuYXApID0+IHRoaXMuc2hvd1NoaWZ0U3VtbWFyeShzbmFwKSk7XG4gIH1cblxuICBzZXRNdXRlTGFiZWwobXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdNdXRlZCcgOiAnU291bmQgT24nO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93RmVlZGJhY2sodGV4dDogc3RyaW5nLCBraW5kOiAnaW5mbycgfCAnd2FybicgfCAnc3VjY2VzcycsIGR1cmF0aW9uTXM6IG51bWJlcik6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIudGV4dENvbnRlbnQgPSB0ZXh0O1xuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NOYW1lID0ga2luZDtcbiAgICB0aGlzLmZlZWRiYWNrQmFubmVyLmNsYXNzTGlzdC5yZW1vdmUoJ2hpZGRlbicpO1xuXG4gICAgaWYgKHRoaXMuZmVlZGJhY2tUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmZlZWRiYWNrVGltZXIpO1xuICAgIH1cbiAgICB0aGlzLmZlZWRiYWNrVGltZXIgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLmZlZWRiYWNrQmFubmVyLmNsYXNzTGlzdC5hZGQoJ2hpZGRlbicpO1xuICAgICAgdGhpcy5mZWVkYmFja1RpbWVyID0gbnVsbDtcbiAgICB9LCBkdXJhdGlvbk1zKTtcbiAgfVxuXG4gIHByaXZhdGUgaGlkZUZlZWRiYWNrKCk6IHZvaWQge1xuICAgIHRoaXMuZmVlZGJhY2tCYW5uZXIuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgaWYgKHRoaXMuZmVlZGJhY2tUaW1lciAhPT0gbnVsbCkge1xuICAgICAgd2luZG93LmNsZWFyVGltZW91dCh0aGlzLmZlZWRiYWNrVGltZXIpO1xuICAgICAgdGhpcy5mZWVkYmFja1RpbWVyID0gbnVsbDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNob3dPcmRlckNvbXBsZXRlKHJlczogVmFsaWRhdGlvblJlc3VsdCk6IHZvaWQge1xuICAgIHRoaXMuaGlkZUZlZWRiYWNrKCk7XG4gICAgdGhpcy5jb21wbGV0ZUVxLnRleHRDb250ZW50ID0gcmVzLmVxdWF0aW9uVGV4dDtcbiAgICB0aGlzLmNvbXBsZXRlTm90ZS50ZXh0Q29udGVudCA9IHJlcy5leHBsYW5hdGlvbjtcbiAgICB0aGlzLmNvbXBsZXRlTW9kYWwuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gIH1cblxuICBwcml2YXRlIHNob3dTaGlmdFN1bW1hcnkoc25hcDogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLmhpZGVGZWVkYmFjaygpO1xuICAgIHRoaXMuY29tcGxldGVNb2RhbC5jbGFzc0xpc3QuYWRkKCdoaWRkZW4nKTtcbiAgICB0aGlzLnN1bVNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuc2NvcmUpO1xuICAgIHRoaXMuc3VtU3RyZWFrLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuYmVzdFN0cmVhayk7XG4gICAgdGhpcy5zdW1IaWdoLnRleHRDb250ZW50ID0gU3RyaW5nKHNuYXAuaGlnaFNjb3JlKTtcbiAgICB0aGlzLnN1bW1hcnlNb2RhbC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyKHNuYXA6IEdhbWVTdGF0ZVNuYXBzaG90KTogdm9pZCB7XG4gICAgLy8gRW5hYmxlIFN0YXJ0IGJ1dHRvbiBvbmNlIHNjZW5lIGlzIHJlYWR5XG4gICAgaWYgKHNuYXAucmVhZHkgJiYgdGhpcy5idG5TdGFydC5kaXNhYmxlZCkge1xuICAgICAgdGhpcy5idG5TdGFydC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5idG5TdGFydC5pbm5lckhUTUwgPSAnPHNwYW4gY2xhc3M9XCJidG4tdGl0bGVcIj5TdGFydCBQYWNraW5nPC9zcGFuPic7XG4gICAgfVxuXG4gICAgaWYgKHNuYXAuaGlnaFNjb3JlID4gMCkge1xuICAgICAgdGhpcy50aXRsZUJlc3QudGV4dENvbnRlbnQgPSBgQmVzdCBTY29yZTogJHtzbmFwLmhpZ2hTY29yZX0gIFx1MjAyMiAgQmVzdCBTdHJlYWs6ICR7c25hcC5iZXN0U3RyZWFrfWA7XG4gICAgICB0aGlzLnRpdGxlQmVzdC5jbGFzc0xpc3QucmVtb3ZlKCdoaWRkZW4nKTtcbiAgICB9XG5cbiAgICAvLyBTY3JlZW4gdmlzaWJpbGl0eVxuICAgIGNvbnN0IGlzVGl0bGUgPSBzbmFwLnNjcmVlbiA9PT0gJ3RpdGxlJztcbiAgICBjb25zdCBpc1BsYXlpbmcgPSBzbmFwLnNjcmVlbiA9PT0gJ3BsYXlpbmcnO1xuICAgIGNvbnN0IGlzT3ZlciA9IHNuYXAuc2NyZWVuID09PSAnZ2FtZW92ZXInO1xuXG4gICAgdGhpcy50aXRsZU1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1RpdGxlKTtcbiAgICB0aGlzLnRvcEh1ZC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNQbGF5aW5nKTtcbiAgICB0aGlzLmJvdHRvbURvY2suY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWlzUGxheWluZyB8fCBzbmFwLnBoYXNlID09PSAnY29tcGxldGUnKTtcbiAgICBpZiAoIWlzT3Zlcikge1xuICAgICAgdGhpcy5zdW1tYXJ5TW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuICAgIGlmIChzbmFwLnBoYXNlICE9PSAnY29tcGxldGUnKSB7XG4gICAgICB0aGlzLmNvbXBsZXRlTW9kYWwuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgfVxuXG4gICAgaWYgKCFpc1BsYXlpbmcgfHwgIXNuYXAuY3VycmVudE9yZGVyKSByZXR1cm47XG5cbiAgICBjb25zdCBvcmRlciA9IHNuYXAuY3VycmVudE9yZGVyO1xuICAgIHRoaXMuaHVkT3JkZXIudGV4dENvbnRlbnQgPSBzbmFwLmVuZGxlc3NcbiAgICAgID8gYCMke3NuYXAub3JkZXJJbmRleCArIDF9YFxuICAgICAgOiBgJHtNYXRoLm1pbihzbmFwLm9yZGVySW5kZXggKyAxLCBzbmFwLnRvdGFsU2hpZnRPcmRlcnMpfSAvICR7c25hcC50b3RhbFNoaWZ0T3JkZXJzfWA7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnNjb3JlKTtcbiAgICB0aGlzLmh1ZFN0cmVhay50ZXh0Q29udGVudCA9IFN0cmluZyhzbmFwLnN0cmVhayk7XG5cbiAgICB0aGlzLnRpY2tldENyZXcudGV4dENvbnRlbnQgPSBvcmRlci5jcmV3TmFtZTtcbiAgICB0aGlzLnRpY2tldFByb21wdC50ZXh0Q29udGVudCA9IG9yZGVyLnByb21wdDtcblxuICAgIGlmIChzbmFwLnBoYXNlID09PSAnY2hvb3NlX21vZGUnKSB7XG4gICAgICB0aGlzLnRpY2tldEVxLnRleHRDb250ZW50ID0gJ1N0ZXAgMTogUGljayBNb2RlJztcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy50aWNrZXRFcS50ZXh0Q29udGVudCA9IGdldEVxdWF0aW9uUHJvbXB0KG9yZGVyKTtcbiAgICB9XG5cbiAgICBjb25zdCBjYW5SZXNldCA9IHNuYXAucGhhc2UgPT09ICdzbGljaW5nJyB8fCBzbmFwLnBoYXNlID09PSAncGFja2luZyc7XG4gICAgdGhpcy5idG5SZXNldEN1dHMuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgIWNhblJlc2V0KTtcblxuICAgIC8vIEJvdHRvbSBEb2NrIHBoYXNlIHBhbmVsc1xuICAgIHRoaXMubW9kZVBhbmVsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIHNuYXAucGhhc2UgIT09ICdjaG9vc2VfbW9kZScpO1xuICAgIHRoaXMuc2xpY2VCYXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5waGFzZSAhPT0gJ3NsaWNpbmcnKTtcbiAgICB0aGlzLnBhY2tCYXIuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgc25hcC5waGFzZSAhPT0gJ3BhY2tpbmcnKTtcblxuICAgIGlmIChzbmFwLnBoYXNlID09PSAnc2xpY2luZycpIHtcbiAgICAgIGNvbnN0IHZlcmIgPSB0aGlzLmlzQ29hcnNlID8gJ1N3aXBlIG9yIHRhcCcgOiAnU3dpcGUgb3IgY2xpY2snO1xuICAgICAgY29uc3QgYW55Q3V0ID0gc25hcC5jdXRzUGVyTG9hZi5zb21lKChwKSA9PiBwID4gMSk7XG4gICAgICBjb25zdCB0YXJnZXRQYXJ0cyA9IGdldFRhcmdldFBhcnRzUGVyQmFyKG9yZGVyKTtcbiAgICAgIGNvbnN0IGFsbEF0VGFyZ2V0ID0gc25hcC5jdXRzUGVyTG9hZi5ldmVyeSgocCkgPT4gcCA9PT0gdGFyZ2V0UGFydHMpO1xuXG4gICAgICB0aGlzLnNsaWNlSGludC50ZXh0Q29udGVudCA9XG4gICAgICAgIG9yZGVyLm1vZGUgPT09ICd3aG9sZV9ieV91bml0J1xuICAgICAgICAgID8gYCR7dmVyYn0gZWFjaCBsb2FmIHRvIHNsaWNlIGludG8gMS8ke29yZGVyLnVuaXREZW5vbX0gcGllY2VzLmBcbiAgICAgICAgICA6IGAke3ZlcmJ9IHRoZSAxLyR7b3JkZXIudW5pdERlbm9tfSBsb2FmIHRvIGRpdmlkZSBhbW9uZyAke29yZGVyLmhpa2VyQ291bnR9IGhpa2Vycy5gO1xuXG4gICAgICB0aGlzLmJ0blRvUGFjay5kaXNhYmxlZCA9ICFhbnlDdXQ7XG4gICAgICB0aGlzLmJ0blRvUGFjay5jbGFzc0xpc3QudG9nZ2xlKCdidG4tcHVsc2UnLCBhbGxBdFRhcmdldCk7XG4gICAgfVxuXG4gICAgaWYgKHNuYXAucGhhc2UgPT09ICdwYWNraW5nJykge1xuICAgICAgY29uc3QgcmVtYWluaW5nID0gTWF0aC5tYXgoMCwgc25hcC50b3RhbFNsaWNlcyAtIHNuYXAucGFja2VkQ291bnQpO1xuICAgICAgY29uc3QgdmVyYiA9IHRoaXMuaXNDb2Fyc2UgPyAnRHJhZyBvciB0YXAnIDogJ0RyYWcgb3IgY2xpY2snO1xuICAgICAgdGhpcy5wYWNrSGludC50ZXh0Q29udGVudCA9XG4gICAgICAgIHJlbWFpbmluZyA+IDBcbiAgICAgICAgICA/IGAke3ZlcmJ9IGVhY2ggcGllY2UgaW50byB0aGUga3JhZnQgcG91Y2hlcyAoJHtzbmFwLnBhY2tlZENvdW50fSAvICR7c25hcC50b3RhbFNsaWNlc30gcGFja2VkKS5gXG4gICAgICAgICAgOiAnQWxsIHBpZWNlcyBwYWNrZWQhIENoZWNraW5nIHRyYWlsIHJhdGlvbiBvcmRlci4uLic7XG5cbiAgICAgIHRoaXMuYnRuUGFja05leHQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgcmVtYWluaW5nID09PSAwKTtcbiAgICAgIHRoaXMuYnRuVmFsaWRhdGUuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgcmVtYWluaW5nID4gMCk7XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElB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QUFZO0FBQUEsTUFDWixXQUFXO0FBQUEsTUFDWCxZQUFZO0FBQUEsTUFDWixRQUFRO0FBQUEsSUFDVjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLE1BQU07QUFBQSxNQUNOLFlBQVk7QUFBQSxNQUNaLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLFFBQVE7QUFBQSxJQUNWO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osV0FBVztBQUFBLE1BQ1gsWUFBWTtBQUFBLE1BQ1osUUFBUTtBQUFBLElBQ1Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsTUFDWixXQUFXO0FBQUEsTUFDWCxZQUFZO0FBQUEsTUFDWixRQUFRO0FBQUEsSUFDVjtBQUFBLElBQ0E7QUFBQSxNQUNFLElBQUk7QUFBQSxNQUNKLFVBQVU7QUFBQSxNQUNWLFlBQVk7QUFBQSxNQUNaLE1BQU07QUFBQSxNQUNOLFlBQVk7QUFBQSxNQUNaLFdBQVc7QUFBQSxNQUNYLFlBQVk7QUFBQSxNQUNaLFFBQVE7QUFBQSxJQUNWO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osVUFBVTtBQUFBLE1BQ1YsWUFBWTtBQUFBLE1BQ1osTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osV0FBVztBQUFBLE1BQ1gsWUFBWTtBQUFBLE1BQ1osUUFBUTtBQUFBLElBQ1Y7QUFBQSxJQUNBO0FBQUEsTUFDRSxJQUFJO0FBQUEsTUFDSixVQUFVO0FBQUEsTUFDVixZQUFZO0FBQUEsTUFDWixNQUFNO0FBQUEsTUFDTixZQUFZO0FBQUEsTUFDWixXQUFXO0FBQUEsTUFDWCxZQUFZO0FBQUEsTUFDWixRQUFRO0FBQUEsSUFDVjtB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LEtBQU0sVUFBVSxNQUFRO0FBQzlCLGNBQU0sTUFBTSxZQUFZLElBQUk7QUFDNUIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGVBQUssS0FBSyxNQUFNLElBQUksSUFBSSxFQUFFO0FBQUEsUUFDNUI7QUFBQSxNQUNGO0FBQUEsTUFDQSxRQUFjO0FBQ1osYUFBSyxNQUFNLE1BQU0sY0FBYztBQUFBLE1BQ2pDO0FBQUEsTUFDQSxTQUFlO0FBQ2IsYUFBSyxNQUFNLE9BQU8sY0FBYztBQUFBLE1BQ2xDO0FBQUEsTUFDQSxZQUFrQjtBQUNoQixxQkFBYSxVQUFVO0FBQUEsTUFDekI7QUFBQSxNQUNBLFdBQVcsTUFBWTtBQUNyQixxQkFBYSxXQUFXLElBQUk7QUFBQSxNQUM5QjtBQUFBLE1BQ0EsZUFBcUI7QUFDbkIscUJBQWEsYUFBYTtBQUFBLE1BQzVCO0FBQUEsTUFDQSxlQUFxQjtBQUNuQixxQkFBYSxhQUFhO0FBQUEsTUFDNUI7QUFBQSxNQUNBLGdCQUFzQjtBQUNwQixxQkFBYSxjQUFjO0FBQUEsTUFDN0I7QUFBQSxNQUNBLFlBQWtCO0FBQ2hCLHFCQUFhLFVBQVU7QUFBQSxNQUN6QjtBQUFBLE1BQ0EsWUFBa0I7QUFDaEIscUJBQWEsVUFBVTtBQUFBLE1BQ3pCO0FBQUEsSUFDRjtBQUVBLFdBQU8sT0FBTztBQUFBLEVBQ2hCO0FBRUEsT0FBSyxLQUFLOyIsCiAgIm5hbWVzIjogWyJFdmVudEVtaXR0ZXIiLCAiaW1wb3J0X3BoYXNlciIsICJFdmVudEVtaXR0ZXIiLCAiUGhhc2VyIiwgIlBoYXNlciJdCn0K
