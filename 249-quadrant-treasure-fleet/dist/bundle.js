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

  // ../tmp/pf-build-phaser-shim-C8aPjO/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-C8aPjO/phaser-global-shim.cjs"(exports, module) {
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
  var NauticalAudio = class {
    mgr;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.mgr = createAudio({
        bgmVolume: 0.38,
        sfxVolume: 0.72,
        muteStorageKey: "qtf_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      await this.mgr.load({
        bgm: "assets/audio/nautical_bgm.mp3",
        buoy_splash: "assets/audio/buoy_splash.wav",
        compass_chime: "assets/audio/compass_chime.wav",
        shoal_crunch: "assets/audio/shoal_crunch.wav",
        island_fanfare: "assets/audio/island_fanfare.wav",
        squall_wind: "assets/audio/squall_wind.wav",
        tick_step: "assets/audio/tick_step.wav",
        upgrade_brass: "assets/audio/upgrade_brass.wav"
      });
    }
    unlockAndStartBgm() {
      void this.mgr.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.mgr.playBgm("bgm", { loop: true, fadeMs: 600 });
      }
    }
    play(key, opts) {
      this.mgr.playSfx(key, opts);
    }
    toggleMute() {
      return this.mgr.toggleMute();
    }
    isMuted() {
      return this.mgr.isMuted();
    }
    dispose() {
      this.mgr.dispose();
    }
  };
  var nauticalAudio = new NauticalAudio();

  // src/scenes/ChartScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/voyages.ts
  var GRID_MAX = 10;
  var HANDCRAFTED_VOYAGES = [
    {
      id: 1,
      name: "Coral Triangle",
      islandName: "Coral Triangle Reef",
      shapeLabel: "Triangle",
      kind: "ordered-pairs",
      points: [
        { x: 2, y: 3 },
        { x: 7, y: 3 },
        { x: 5, y: 8 }
      ],
      closePolygon: true,
      squallCount: 0,
      islandColor: 4170620,
      bonusSalvage: 60
    },
    {
      id: 2,
      name: "Sunken Bastion",
      islandName: "Sunken Bastion Shoal",
      shapeLabel: "Rectangle",
      kind: "ordered-pairs",
      points: [
        { x: 2, y: 2 },
        { x: 8, y: 2 },
        { x: 8, y: 6 },
        { x: 2, y: 6 }
      ],
      closePolygon: true,
      squallCount: 0,
      islandColor: 4952948,
      bonusSalvage: 75
    },
    {
      id: 3,
      name: "Tradewind Passage",
      islandName: "Tradewind Atoll Chain",
      shapeLabel: "Coordinate Sequence",
      kind: "two-rule-sequence",
      sequenceRule: {
        start: { x: 1, y: 2 },
        dx: 2,
        dy: 2,
        stepsToPlot: 4
      },
      points: [
        { x: 1, y: 2 },
        { x: 3, y: 4 },
        { x: 5, y: 6 },
        { x: 7, y: 8 }
      ],
      closePolygon: false,
      squallCount: 0,
      islandColor: 3903372,
      bonusSalvage: 90
    },
    {
      id: 4,
      name: "Emerald Trapezoid",
      islandName: "Emerald Trapezoid Cay",
      shapeLabel: "Trapezoid",
      kind: "ordered-pairs",
      points: [
        { x: 2, y: 2 },
        { x: 9, y: 2 },
        { x: 7, y: 7 },
        { x: 4, y: 7 }
      ],
      closePolygon: true,
      squallCount: 2,
      islandColor: 3643752,
      bonusSalvage: 100
    },
    {
      id: 5,
      name: "Gale Reef Route",
      islandName: "Gale Reef Relic Chain",
      shapeLabel: "Two-Rule Sequence",
      kind: "two-rule-sequence",
      sequenceRule: {
        start: { x: 1, y: 1 },
        dx: 3,
        dy: 2,
        stepsToPlot: 4
      },
      points: [
        { x: 1, y: 1 },
        { x: 4, y: 3 },
        { x: 7, y: 5 },
        { x: 10, y: 7 }
      ],
      closePolygon: false,
      squallCount: 3,
      islandColor: 5021314,
      bonusSalvage: 115
    },
    {
      id: 6,
      name: "Crown Archipelago",
      islandName: "Crown of the Quadrant",
      shapeLabel: "Pentagon",
      kind: "ordered-pairs",
      points: [
        { x: 2, y: 2 },
        { x: 8, y: 2 },
        { x: 9, y: 6 },
        { x: 5, y: 9 },
        { x: 1, y: 6 }
      ],
      closePolygon: true,
      squallCount: 3,
      islandColor: 5151072,
      bonusSalvage: 140
    }
  ];
  var ENDLESS_NAMES = [
    "Sextant Lagoon",
    "Gilded Shoal",
    "Compass Key",
    "Astrolabe Reef",
    "Meridian Isle",
    "Mariner Atoll"
  ];
  function getVoyage(index) {
    if (index < HANDCRAFTED_VOYAGES.length) {
      return HANDCRAFTED_VOYAGES[index];
    }
    return buildEndlessVoyage(index);
  }
  function buildEndlessVoyage(index) {
    const seed = index + 1;
    const isSequence = seed % 2 === 1;
    const name = ENDLESS_NAMES[seed % ENDLESS_NAMES.length];
    if (isSequence) {
      const dx = 1 + seed % 3;
      const dy = 1 + (seed + 1) % 3;
      const startX = 1 + seed % 2;
      const startY = 1 + (seed + 1) % 2;
      const points2 = [];
      for (let i = 0; i < 4; i++) {
        const px = startX + dx * i;
        const py = startY + dy * i;
        if (px <= GRID_MAX && py <= GRID_MAX) {
          points2.push({ x: px, y: py });
        }
      }
      return {
        id: index + 1,
        name,
        islandName: `${name} Passage`,
        shapeLabel: "Two-Rule Sequence",
        kind: "two-rule-sequence",
        sequenceRule: {
          start: { x: startX, y: startY },
          dx,
          dy,
          stepsToPlot: points2.length
        },
        points: points2,
        closePolygon: false,
        squallCount: 3,
        islandColor: 4101252,
        bonusSalvage: 120 + (index - HANDCRAFTED_VOYAGES.length) * 15
      };
    }
    const cx = 5;
    const cy = 5;
    const rx = 2 + seed % 3;
    const ry = 2 + (seed + 1) % 3;
    const points = [
      { x: Math.max(1, cx - rx), y: cy },
      { x: cx, y: Math.min(GRID_MAX - 1, cy + ry) },
      { x: Math.min(GRID_MAX - 1, cx + rx), y: cy },
      { x: cx, y: Math.max(1, cy - ry) }
    ];
    return {
      id: index + 1,
      name,
      islandName: `${name} Diamond`,
      shapeLabel: "Diamond",
      kind: "ordered-pairs",
      points,
      closePolygon: true,
      squallCount: 3,
      islandColor: 4562034,
      bonusSalvage: 130 + (index - HANDCRAFTED_VOYAGES.length) * 15
    };
  }
  var UPGRADE_COSTS = {
    spyglass: [50, 100],
    hull: [60, 120],
    sails: [50, 100]
  };
  function getUpgradeCost(key, level) {
    const costs = UPGRADE_COSTS[key];
    if (level >= costs.length) return null;
    return costs[level];
  }

  // src/scenes/ChartScene.ts
  var ChartScene = class extends import_phaser.default.Scene {
    bus = new eventemitter3_default();
    screenMode = "title";
    score = 0;
    salvage = 0;
    lives = 3;
    maxLives = 3;
    voyageIndex = 0;
    currentVoyage = getVoyage(0);
    plottedPoints = [];
    cursor = { x: 0, y: 0 };
    islandsCharted = 0;
    attempts = 0;
    correctPlots = 0;
    streak = 0;
    upgrades = { spyglass: 0, hull: 0, sails: 0 };
    // Layout
    layout = {
      deskX: 20,
      deskY: 60,
      deskW: 600,
      deskH: 600,
      originX: 90,
      originY: 590,
      cellSize: 48,
      gridSpan: 480
    };
    // Display objects
    bgImage;
    deskGraphics;
    islandGraphics;
    gridGraphics;
    pathGraphics;
    fxGraphics;
    decorCompass;
    schooner;
    axisLabels = [];
    axisTitles = [];
    pathCalloutX;
    pathCalloutY;
    islandBanner;
    buoySprites = [];
    spinRoses = [];
    shoalSprites = [];
    relicSprite = null;
    squallClouds = [];
    wakeDots = [];
    ripples = [];
    floatingLabels = [];
    // Schooner movement (in grid coordinates for clean resize independence!)
    shipGridX = 0;
    shipGridY = 0;
    shipAngle = 0;
    // radians, 0 = East (right)
    sailingWaypoints = [];
    isSailing = false;
    pendingArrivalCallback = null;
    wakeEmitTimer = 0;
    bobTime = 0;
    titleCruiseAngle = 0;
    // Input / Gamepad
    keyCooldown = 0;
    gamepadDropLatch = false;
    cursors;
    keyW;
    keyA;
    keyS;
    keyD;
    keySpace;
    keyEnter;
    keyR;
    keyM;
    _isReady = false;
    _voyageRevealTimer = 0;
    _voyageRevealPending = false;
    _damageFlashTimer = 0;
    constructor() {
      super({ key: "ChartScene" });
    }
    preload() {
      this.load.image("parchment_sea", "assets/backgrounds/parchment_sea.png");
      this.load.image("schooner", "assets/sprites/schooner.png");
      this.load.image("compass_rose", "assets/sprites/compass_rose.png");
      this.load.image("sonar_buoy", "assets/sprites/sonar_buoy.png");
      this.load.image("rocky_shoals", "assets/sprites/rocky_shoals.png");
      this.load.image("treasure_relic", "assets/sprites/treasure_relic.png");
      this.load.image("squall_cloud", "assets/sprites/squall_cloud.png");
    }
    create() {
      this.screenMode = "title";
      this.score = 0;
      this.salvage = 0;
      this.lives = 3;
      this.maxLives = 3;
      this.voyageIndex = 0;
      this.currentVoyage = getVoyage(0);
      this.plottedPoints = [];
      this.cursor = { x: 0, y: 0 };
      this.islandsCharted = 0;
      this.attempts = 0;
      this.correctPlots = 0;
      this.streak = 0;
      this.upgrades = { spyglass: 0, hull: 0, sails: 0 };
      this.shipGridX = 0;
      this.shipGridY = 0;
      this.shipAngle = 0;
      this.sailingWaypoints = [];
      this.isSailing = false;
      this.pendingArrivalCallback = null;
      this._voyageRevealPending = false;
      this._voyageRevealTimer = 0;
      this._damageFlashTimer = 0;
      this.axisLabels = [];
      this.axisTitles = [];
      this.buoySprites = [];
      this.spinRoses = [];
      this.shoalSprites = [];
      this.relicSprite = null;
      this.squallClouds = [];
      this.wakeDots = [];
      this.ripples = [];
      this.floatingLabels = [];
      this.bgImage = this.add.image(0, 0, "parchment_sea").setOrigin(0.5, 0.5).setDepth(0);
      this.deskGraphics = this.add.graphics().setDepth(2);
      this.islandGraphics = this.add.graphics().setDepth(4);
      this.gridGraphics = this.add.graphics().setDepth(6);
      this.pathGraphics = this.add.graphics().setDepth(12);
      this.fxGraphics = this.add.graphics().setDepth(14);
      this.decorCompass = this.add.image(0, 0, "compass_rose").setOrigin(0.5, 0.5).setAlpha(0.28).setDepth(3);
      const calloutStyle = {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#fff6e0",
        backgroundColor: "rgba(20, 34, 42, 0.88)",
        padding: { left: 5, right: 5, top: 2, bottom: 2 }
      };
      this.pathCalloutX = this.add.text(0, 0, "", calloutStyle).setOrigin(0.5, 0.5).setDepth(16).setVisible(false);
      this.pathCalloutY = this.add.text(0, 0, "", calloutStyle).setOrigin(0.5, 0.5).setDepth(16).setVisible(false);
      this.islandBanner = this.add.text(0, 0, "", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "20px",
        fontStyle: "bold",
        color: "#f9e7b2",
        stroke: "#16242b",
        strokeThickness: 5
      }).setOrigin(0.5, 0.5).setDepth(24).setVisible(false);
      this.schooner = this.add.image(0, 0, "schooner").setOrigin(0.5, 0.5).setDepth(18);
      this.createAxisLabels();
      this.setupInputs();
      this.handleResize(this.scale.width, this.scale.height);
      this.scale.on("resize", this.onScaleResize, this);
      this.events.once("shutdown", this.onShutdown, this);
      this._isReady = true;
      this.bus.emit("ready");
      this.emitState();
    }
    onScaleResize(gameSize) {
      this.handleResize(gameSize.width, gameSize.height);
    }
    onShutdown() {
      this.scale.off("resize", this.onScaleResize, this);
      this.input.off("pointerdown", this.onPointerDown, this);
    }
    createAxisLabels() {
      const numStyle = {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#2b1d12"
      };
      for (let i = 1; i <= GRID_MAX; i++) {
        const tx = this.add.text(0, 0, `${i}`, numStyle).setOrigin(0.5, 0).setDepth(9);
        tx.setData("axis", "x");
        tx.setData("val", i);
        this.axisLabels.push(tx);
      }
      for (let j = 1; j <= GRID_MAX; j++) {
        const ty = this.add.text(0, 0, `${j}`, numStyle).setOrigin(1, 0.5).setDepth(9);
        ty.setData("axis", "y");
        ty.setData("val", j);
        this.axisLabels.push(ty);
      }
      const xTitle = this.add.text(0, 0, "X \xB7 EAST \u2192", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#9c5406"
      }).setOrigin(0.5, 0).setDepth(9);
      const yTitle = this.add.text(0, 0, "\u2191 Y \xB7 NORTH", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "12px",
        fontStyle: "bold",
        color: "#116961"
      }).setOrigin(0, 0.5).setDepth(9);
      const originTitle = this.add.text(0, 0, "(0,0)", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "11px",
        fontStyle: "bold",
        color: "#5a3a18"
      }).setOrigin(1, 0).setDepth(9);
      this.axisTitles.push(xTitle, yTitle, originTitle);
    }
    setupInputs() {
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.keyW = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W);
        this.keyA = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A);
        this.keyS = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S);
        this.keyD = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D);
        this.keySpace = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE);
        this.keyEnter = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER);
        this.keyR = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.R);
        this.keyM = this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.M);
      }
      this.input.on("pointerdown", this.onPointerDown, this);
    }
    onPointerDown(pointer) {
      nauticalAudio.unlockAndStartBgm();
      if (this.screenMode !== "playing" || this.isSailing || this._voyageRevealPending) return;
      const pt = this.screenToGrid(pointer.x, pointer.y);
      if (!pt) return;
      if (pt.x === this.cursor.x && pt.y === this.cursor.y) {
        this.dropBuoy();
      } else {
        this.cursor = pt;
        nauticalAudio.play("tick_step", { volume: 0.45, jitter: 0.08 });
        this.redrawPaths();
        this.emitState();
      }
    }
    handleResize(width, height) {
      const compact = width <= 900 || height <= 480;
      const rightReserve = compact ? 248 : 308;
      const topReserve = compact ? 48 : 62;
      const bottomReserve = compact ? 12 : 16;
      const leftReserve = compact ? 10 : 18;
      const availW = Math.max(240, width - rightReserve - leftReserve);
      const availH = Math.max(220, height - topReserve - bottomReserve);
      const deskW = Math.min(availW, availH + 56);
      const deskH = availH;
      const deskX = leftReserve + (availW - deskW) * 0.5;
      const deskY = topReserve;
      const padLeft = compact ? 38 : 54;
      const padBottom = compact ? 36 : 48;
      const padTop = compact ? 24 : 32;
      const padRight = compact ? 22 : 30;
      const usableW = Math.max(150, deskW - padLeft - padRight);
      const usableH = Math.max(150, deskH - padTop - padBottom);
      const gridSpan = Math.min(usableW, usableH);
      const cellSize = gridSpan / GRID_MAX;
      const extraX = (usableW - gridSpan) * 0.5;
      const extraY = (usableH - gridSpan) * 0.5;
      this.layout = {
        deskX,
        deskY,
        deskW,
        deskH,
        originX: deskX + padLeft + extraX,
        originY: deskY + padTop + extraY + gridSpan,
        cellSize,
        gridSpan
      };
      if (this.bgImage) {
        this.bgImage.setPosition(width * 0.5, height * 0.5);
        const scaleX = width / this.bgImage.width;
        const scaleY = height / this.bgImage.height;
        this.bgImage.setScale(Math.max(scaleX, scaleY));
      }
      if (this.decorCompass) {
        const cPos = this.gridToScreen(8.7, 8.7);
        this.decorCompass.setPosition(cPos.x, cPos.y);
        this.decorCompass.setScale(cellSize * 2.3 / 256);
      }
      this.drawDeskAndGrid(compact);
      this.repositionEntities();
      this.redrawIslandAndRoutes();
      this.redrawPaths();
    }
    gridToScreen(gx, gy) {
      return {
        x: this.layout.originX + gx * this.layout.cellSize,
        y: this.layout.originY - gy * this.layout.cellSize
      };
    }
    screenToGrid(sx, sy) {
      const { originX, originY, cellSize } = this.layout;
      const gx = Math.round((sx - originX) / cellSize);
      const gy = Math.round((originY - sy) / cellSize);
      if (gx < 0 || gx > GRID_MAX || gy < 0 || gy > GRID_MAX) return null;
      const snap = this.gridToScreen(gx, gy);
      if (Math.hypot(sx - snap.x, sy - snap.y) > cellSize * 0.72) return null;
      return { x: gx, y: gy };
    }
    drawDeskAndGrid(compact) {
      const { deskX, deskY, deskW, deskH, originX, originY, cellSize, gridSpan } = this.layout;
      this.deskGraphics.clear();
      this.deskGraphics.fillStyle(1451051, 0.92);
      this.deskGraphics.fillRoundedRect(deskX - 6, deskY - 6, deskW + 12, deskH + 12, 14);
      this.deskGraphics.fillStyle(16116175, 0.86);
      this.deskGraphics.fillRoundedRect(deskX + 4, deskY + 4, deskW - 8, deskH - 8, 9);
      this.deskGraphics.lineStyle(4, 13936202, 1);
      this.deskGraphics.strokeRoundedRect(deskX, deskY, deskW, deskH, 11);
      this.deskGraphics.lineStyle(1.5, 9200930, 0.85);
      this.deskGraphics.strokeRoundedRect(deskX + 7, deskY + 7, deskW - 14, deskH - 14, 7);
      const rivets = [
        [deskX + 12, deskY + 12],
        [deskX + deskW - 12, deskY + 12],
        [deskX + 12, deskY + deskH - 12],
        [deskX + deskW - 12, deskY + deskH - 12]
      ];
      for (const [rx, ry] of rivets) {
        this.deskGraphics.fillStyle(15912824, 1);
        this.deskGraphics.fillCircle(rx, ry, 3.5);
        this.deskGraphics.lineStyle(1, 7228436, 1);
        this.deskGraphics.strokeCircle(rx, ry, 3.5);
      }
      this.gridGraphics.clear();
      this.gridGraphics.fillStyle(13427423, 0.34);
      this.gridGraphics.fillRect(originX, originY - gridSpan, gridSpan, gridSpan);
      for (let i = 1; i <= GRID_MAX; i++) {
        const major = i % 5 === 0;
        const gx = originX + i * cellSize;
        const gy = originY - i * cellSize;
        this.gridGraphics.lineStyle(major ? 1.5 : 1, 5193e3, major ? 0.38 : 0.22);
        this.gridGraphics.lineBetween(gx, originY, gx, originY - gridSpan);
        this.gridGraphics.lineBetween(originX, gy, originX + gridSpan, gy);
      }
      this.gridGraphics.fillStyle(5193e3, 0.3);
      for (let ix = 0; ix <= GRID_MAX; ix++) {
        for (let iy = 0; iy <= GRID_MAX; iy++) {
          const p = this.gridToScreen(ix, iy);
          this.gridGraphics.fillCircle(p.x, p.y, 1.8);
        }
      }
      this.gridGraphics.lineStyle(3.5, 13072146, 1);
      this.gridGraphics.lineBetween(originX, originY, originX + gridSpan + 10, originY);
      this.gridGraphics.fillStyle(13072146, 1);
      this.gridGraphics.fillTriangle(
        originX + gridSpan + 14,
        originY,
        originX + gridSpan + 5,
        originY - 5,
        originX + gridSpan + 5,
        originY + 5
      );
      this.gridGraphics.lineStyle(3.5, 1472623, 1);
      this.gridGraphics.lineBetween(originX, originY, originX, originY - gridSpan - 10);
      this.gridGraphics.fillStyle(1472623, 1);
      this.gridGraphics.fillTriangle(
        originX,
        originY - gridSpan - 14,
        originX - 5,
        originY - gridSpan - 5,
        originX + 5,
        originY - gridSpan - 5
      );
      this.gridGraphics.fillStyle(13936202, 1);
      this.gridGraphics.fillCircle(originX, originY, 4.5);
      this.gridGraphics.lineStyle(1.5, 2825490, 1);
      this.gridGraphics.strokeCircle(originX, originY, 4.5);
      const fontSize = compact ? "11px" : "13px";
      for (const label of this.axisLabels) {
        label.setFontSize(fontSize);
        const axis = label.getData("axis");
        const val = label.getData("val");
        if (axis === "x") {
          const p = this.gridToScreen(val, 0);
          label.setPosition(p.x, p.y + (compact ? 6 : 8));
        } else {
          const p = this.gridToScreen(0, val);
          label.setPosition(p.x - (compact ? 7 : 10), p.y);
        }
      }
      const [xTitle, yTitle, originTitle] = this.axisTitles;
      if (xTitle && yTitle && originTitle) {
        const titleSize = compact ? "10px" : "12px";
        xTitle.setFontSize(titleSize);
        yTitle.setFontSize(titleSize);
        originTitle.setFontSize(compact ? "9px" : "11px");
        xTitle.setPosition(originX + gridSpan * 0.5, originY + (compact ? 21 : 27));
        yTitle.setPosition(originX + 8, originY - gridSpan - (compact ? 14 : 17));
        originTitle.setPosition(originX - 6, originY + (compact ? 6 : 8));
      }
    }
    repositionEntities() {
      const { cellSize } = this.layout;
      const shipPos = this.gridToScreen(this.shipGridX, this.shipGridY);
      this.schooner.setPosition(shipPos.x, shipPos.y);
      this.schooner.setScale(cellSize * 1.12 / 256);
      for (const b of this.buoySprites) {
        const p = this.gridToScreen(b.gx, b.gy);
        b.sprite.setPosition(p.x, p.y);
        b.sprite.setScale(cellSize * 0.62 / 256);
      }
      for (const r of this.spinRoses) {
        const p = this.gridToScreen(r.gx, r.gy);
        r.sprite.setPosition(p.x, p.y);
      }
      for (const sh of this.shoalSprites) {
        const p = this.gridToScreen(sh.gx, sh.gy);
        sh.sprite.setPosition(p.x, p.y);
        sh.sprite.setScale(cellSize * 0.78 / 256);
      }
      if (this.relicSprite && this.plottedPoints.length > 0) {
        const c = this.getPointsCentroid(this.currentVoyage.points);
        const p = this.gridToScreen(c.x, c.y);
        this.relicSprite.setPosition(p.x, p.y);
        this.relicSprite.setScale(cellSize * 0.95 / 256);
        this.islandBanner.setPosition(p.x, p.y - cellSize * 0.85);
      }
      for (const sq of this.squallClouds) {
        const p = this.gridToScreen(sq.gx, sq.gy);
        sq.sprite.setPosition(p.x, p.y);
        sq.baseScale = cellSize * 2.25 / 256;
        sq.sprite.setScale(sq.baseScale);
      }
    }
    redrawIslandAndRoutes() {
      this.islandGraphics.clear();
      if (this.plottedPoints.length === 0) return;
      const screenPts = this.plottedPoints.map((pt) => this.gridToScreen(pt.x, pt.y));
      const complete = this.plottedPoints.length >= this.currentVoyage.points.length;
      if (complete && this.currentVoyage.closePolygon && screenPts.length >= 3) {
        this.islandGraphics.lineStyle(10, 15257748, 0.82);
        this.islandGraphics.beginPath();
        this.islandGraphics.moveTo(screenPts[0].x, screenPts[0].y);
        for (let i = 1; i < screenPts.length; i++) {
          this.islandGraphics.lineTo(screenPts[i].x, screenPts[i].y);
        }
        this.islandGraphics.closePath();
        this.islandGraphics.strokePath();
        this.islandGraphics.fillStyle(this.currentVoyage.islandColor, 0.42);
        this.islandGraphics.beginPath();
        this.islandGraphics.moveTo(screenPts[0].x, screenPts[0].y);
        for (let i = 1; i < screenPts.length; i++) {
          this.islandGraphics.lineTo(screenPts[i].x, screenPts[i].y);
        }
        this.islandGraphics.closePath();
        this.islandGraphics.fillPath();
      }
      if (screenPts.length >= 2) {
        for (let i = 0; i < screenPts.length - 1; i++) {
          this.drawDashedLine(
            this.islandGraphics,
            screenPts[i].x,
            screenPts[i].y,
            screenPts[i + 1].x,
            screenPts[i + 1].y,
            2825490,
            2.6,
            8,
            5,
            0.85
          );
        }
        if (complete && this.currentVoyage.closePolygon && screenPts.length >= 3) {
          this.drawDashedLine(
            this.islandGraphics,
            screenPts[screenPts.length - 1].x,
            screenPts[screenPts.length - 1].y,
            screenPts[0].x,
            screenPts[0].y,
            2825490,
            2.6,
            8,
            5,
            0.85
          );
        }
      }
    }
    redrawPaths() {
      this.pathGraphics.clear();
      if (this.screenMode !== "playing") {
        this.pathCalloutX.setVisible(false);
        this.pathCalloutY.setVisible(false);
        return;
      }
      const origin = this.gridToScreen(0, 0);
      const xFoot = this.gridToScreen(this.cursor.x, 0);
      const target = this.gridToScreen(this.cursor.x, this.cursor.y);
      const { cellSize, gridSpan } = this.layout;
      if (this.upgrades.spyglass > 0) {
        const yFoot = this.gridToScreen(0, this.cursor.y);
        this.drawDashedLine(
          this.pathGraphics,
          yFoot.x,
          yFoot.y,
          origin.x + gridSpan,
          yFoot.y,
          3057820,
          1.5,
          5,
          5,
          0.45
        );
        this.drawDashedLine(
          this.pathGraphics,
          xFoot.x,
          origin.y,
          xFoot.x,
          origin.y - gridSpan,
          15113516,
          1.5,
          5,
          5,
          0.45
        );
      }
      if (this.cursor.x > 0) {
        this.drawDashedLine(this.pathGraphics, origin.x, origin.y, xFoot.x, xFoot.y, 15113516, 4, 9, 5, 0.95);
        this.pathGraphics.fillStyle(15113516, 1);
        this.pathGraphics.fillCircle(xFoot.x, xFoot.y, 4.5);
        this.pathCalloutX.setText(`X=${this.cursor.x}`).setColor("#ffd080").setPosition((origin.x + xFoot.x) * 0.5, origin.y - 16).setVisible(true);
      } else {
        this.pathCalloutX.setVisible(false);
      }
      if (this.cursor.y > 0) {
        this.drawDashedLine(this.pathGraphics, xFoot.x, xFoot.y, target.x, target.y, 2007957, 4, 9, 5, 0.95);
        const labelOffsetX = this.cursor.x >= GRID_MAX - 1 ? -30 : 30;
        this.pathCalloutY.setText(`Y=${this.cursor.y}`).setColor("#86f0e4").setPosition(xFoot.x + labelOffsetX, (xFoot.y + target.y) * 0.5).setVisible(true);
      } else {
        this.pathCalloutY.setVisible(false);
      }
      const r = Math.max(10, cellSize * 0.34);
      this.pathGraphics.lineStyle(2.5, 13936202, 1);
      this.pathGraphics.strokeCircle(target.x, target.y, r);
      this.pathGraphics.lineStyle(1.5, 2825490, 0.85);
      this.pathGraphics.strokeCircle(target.x, target.y, r + 3);
      this.pathGraphics.lineStyle(2, 2825490, 0.85);
      this.pathGraphics.lineBetween(target.x - r - 5, target.y, target.x - r + 3, target.y);
      this.pathGraphics.lineBetween(target.x + r - 3, target.y, target.x + r + 5, target.y);
      this.pathGraphics.lineBetween(target.x, target.y - r - 5, target.x, target.y - r + 3);
      this.pathGraphics.lineBetween(target.x, target.y + r - 3, target.x, target.y + r + 5);
    }
    drawDashedLine(g, x1, y1, x2, y2, color, lineWidth, dashLen, gapLen, alpha) {
      const dist = Math.hypot(x2 - x1, y2 - y1);
      if (dist < 1) return;
      const dx = (x2 - x1) / dist;
      const dy = (y2 - y1) / dist;
      g.lineStyle(lineWidth, color, alpha);
      let d = 0;
      while (d < dist) {
        const end = Math.min(dist, d + dashLen);
        g.lineBetween(x1 + dx * d, y1 + dy * d, x1 + dx * end, y1 + dy * end);
        d += dashLen + gapLen;
      }
    }
    // =========================================================================
    // PUBLIC GAMEPLAY ACTIONS
    // =========================================================================
    startNewGame() {
      nauticalAudio.unlockAndStartBgm();
      this.score = 0;
      this.salvage = 0;
      this.maxLives = 3;
      this.lives = 3;
      this.voyageIndex = 0;
      this.islandsCharted = 0;
      this.attempts = 0;
      this.correctPlots = 0;
      this.streak = 0;
      this.upgrades = { spyglass: 0, hull: 0, sails: 0 };
      this.screenMode = "playing";
      this.loadVoyage(0);
      this.emitToast("Chart the Quadrant! Sail East along X first, then North along Y.", "info");
    }
    startNextVoyage() {
      nauticalAudio.unlockAndStartBgm();
      this.voyageIndex += 1;
      this.screenMode = "playing";
      this.loadVoyage(this.voyageIndex);
    }
    loadVoyage(index) {
      this.clearVoyageObjects();
      this.currentVoyage = getVoyage(index);
      this.plottedPoints = [];
      this.cursor = { x: 0, y: 0 };
      this.shipGridX = 0;
      this.shipGridY = 0;
      this.shipAngle = 0;
      this.sailingWaypoints = [];
      this.isSailing = false;
      this.pendingArrivalCallback = null;
      this._voyageRevealPending = false;
      this._voyageRevealTimer = 0;
      this.islandBanner.setVisible(false);
      if (this.currentVoyage.squallCount > 0) {
        this.spawnSqualls(this.currentVoyage.squallCount);
        nauticalAudio.play("squall_wind", { volume: 0.55 });
        this.emitToast("Squall warning! Move your cursor or upgrade Spyglass to part the mist.", "info");
      }
      this.repositionEntities();
      this.redrawIslandAndRoutes();
      this.redrawPaths();
      this.emitState();
    }
    clearVoyageObjects() {
      for (const b of this.buoySprites) b.sprite.destroy();
      this.buoySprites = [];
      for (const r of this.spinRoses) r.sprite.destroy();
      this.spinRoses = [];
      for (const sh of this.shoalSprites) sh.sprite.destroy();
      this.shoalSprites = [];
      for (const sq of this.squallClouds) sq.sprite.destroy();
      this.squallClouds = [];
      if (this.relicSprite) {
        this.relicSprite.destroy();
        this.relicSprite = null;
      }
    }
    spawnSqualls(count) {
      const { cellSize } = this.layout;
      for (let i = 0; i < count; i++) {
        const gx = 2 + i * 3.1 % 7;
        const gy = 2 + (i * 2.7 + 1.5) % 7;
        const p = this.gridToScreen(gx, gy);
        const baseScale = cellSize * 2.25 / 256;
        const sprite = this.add.image(p.x, p.y, "squall_cloud").setOrigin(0.5, 0.5).setScale(baseScale).setAlpha(0.76).setDepth(20);
        this.squallClouds.push({
          sprite,
          gx,
          gy,
          vx: (i % 2 === 0 ? 1 : -1) * (0.22 + i * 0.06),
          vy: i % 2 === 0 ? 0.14 : -0.16,
          baseScale
        });
      }
    }
    moveCursor(dx, dy) {
      if (this.screenMode !== "playing" || this.isSailing || this._voyageRevealPending) return;
      const nx = import_phaser.default.Math.Clamp(this.cursor.x + dx, 0, GRID_MAX);
      const ny = import_phaser.default.Math.Clamp(this.cursor.y + dy, 0, GRID_MAX);
      if (nx !== this.cursor.x || ny !== this.cursor.y) {
        this.cursor = { x: nx, y: ny };
        nauticalAudio.play("tick_step", { volume: 0.4, jitter: 0.08 });
        this.redrawPaths();
        this.emitState();
      }
    }
    dropBuoyAt(gx, gy) {
      this.cursor = {
        x: import_phaser.default.Math.Clamp(Math.round(gx), 0, GRID_MAX),
        y: import_phaser.default.Math.Clamp(Math.round(gy), 0, GRID_MAX)
      };
      this.redrawPaths();
      this.dropBuoy();
    }
    dropBuoy() {
      if (this.screenMode !== "playing" || this.isSailing || this._voyageRevealPending) return;
      nauticalAudio.unlockAndStartBgm();
      const target = this.currentVoyage.points[this.plottedPoints.length];
      if (!target) return;
      this.attempts += 1;
      const gx = this.cursor.x;
      const gy = this.cursor.y;
      if (gx === target.x && gy === target.y) {
        this.correctPlots += 1;
        this.streak += 1;
        const bonusFromSails = this.upgrades.sails * 10;
        const salvageGain = 20 + bonusFromSails + Math.min(20, (this.streak - 1) * 5);
        const scoreGain = 50 + Math.min(50, (this.streak - 1) * 10);
        this.sailSchoonerXThenY(gx, gy, () => {
          this.salvage += salvageGain;
          this.score += scoreGain;
          this.plottedPoints.push({ x: gx, y: gy });
          this.spawnBuoyAndCompassHighlight(gx, gy, `+${salvageGain}g`);
          this.redrawIslandAndRoutes();
          nauticalAudio.play("buoy_splash", { volume: 0.75 });
          nauticalAudio.play("compass_chime", { volume: 0.65 });
          navigator.vibrate?.(15);
          if (this.plottedPoints.length >= this.currentVoyage.points.length) {
            this.triggerIslandReveal();
          } else {
            this.emitToast(`Buoy dropped at (${gx}, ${gy})! +${salvageGain} Salvage`, "success");
            this.emitState();
          }
        });
        this.emitState();
        return;
      }
      this.streak = 0;
      const isSwapped = gx === target.y && gy === target.x && target.x !== target.y;
      this.lives = Math.max(0, this.lives - 1);
      this.spawnRockyShoal(gx, gy);
      nauticalAudio.play("shoal_crunch", { volume: 0.85 });
      navigator.vibrate?.([25, 30, 25]);
      this.cameras.main.shake(220, 8e-3);
      this.triggerShipDamageFlash();
      if (isSwapped) {
        this.emitToast(
          `Rocky Shoals at (${gx}, ${gy})! You reversed X and Y \u2014 Sail East along X first, then North along Y!`,
          "danger"
        );
      } else if (this.currentVoyage.kind === "two-rule-sequence" && this.currentVoyage.sequenceRule) {
        const r = this.currentVoyage.sequenceRule;
        this.emitToast(
          `Reef scrape at (${gx}, ${gy})! Follow the rule: X +${r.dx} (East), Y +${r.dy} (North).`,
          "danger"
        );
      } else {
        this.emitToast(
          `Reef scrape at (${gx}, ${gy})! Check East X = ${target.x} first, then North Y = ${target.y}.`,
          "danger"
        );
      }
      if (this.lives <= 0) {
        this.screenMode = "gameover";
        this.emitState();
      } else {
        this.emitState();
      }
    }
    sailSchoonerXThenY(targetX, targetY, onArrive) {
      const waypoints = [];
      if (Math.abs(targetX - this.shipGridX) > 0.01) {
        waypoints.push({ x: targetX, y: this.shipGridY });
      }
      if (Math.abs(targetY - this.shipGridY) > 0.01) {
        waypoints.push({ x: targetX, y: targetY });
      }
      if (waypoints.length === 0) {
        onArrive();
        return;
      }
      this.sailingWaypoints = waypoints;
      this.isSailing = true;
      this.pendingArrivalCallback = onArrive;
    }
    spawnBuoyAndCompassHighlight(gx, gy, popupText) {
      const p = this.gridToScreen(gx, gy);
      const { cellSize } = this.layout;
      const buoy = this.add.image(p.x, p.y, "sonar_buoy").setOrigin(0.5, 0.5).setScale(cellSize * 0.62 / 256).setDepth(15);
      this.buoySprites.push({ sprite: buoy, gx, gy });
      const rose = this.add.image(p.x, p.y, "compass_rose").setOrigin(0.5, 0.5).setScale(cellSize * 0.2 / 256).setAlpha(0.95).setDepth(14);
      this.spinRoses.push({
        sprite: rose,
        gx,
        gy,
        age: 0,
        burstDuration: 0.9
      });
      this.ripples.push({
        x: p.x,
        y: p.y,
        radius: 4,
        maxRadius: cellSize * 0.95,
        alpha: 0.9,
        color: 3921090
      });
      const txt = this.add.text(p.x, p.y - cellSize * 0.45, popupText, {
        fontFamily: "SpaceMono, monospace",
        fontSize: "14px",
        fontStyle: "bold",
        color: "#ffe07d",
        stroke: "#16242b",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(25);
      this.floatingLabels.push({ text: txt, vy: -36, age: 0, maxAge: 1.05 });
    }
    spawnRockyShoal(gx, gy) {
      const p = this.gridToScreen(gx, gy);
      const { cellSize } = this.layout;
      const exists = this.shoalSprites.some((s) => s.gx === gx && s.gy === gy);
      if (!exists) {
        const shoal = this.add.image(p.x, p.y, "rocky_shoals").setOrigin(0.5, 0.5).setScale(cellSize * 0.78 / 256).setDepth(13);
        this.shoalSprites.push({ sprite: shoal, gx, gy });
      }
      this.ripples.push({
        x: p.x,
        y: p.y,
        radius: 6,
        maxRadius: cellSize * 0.9,
        alpha: 0.95,
        color: 15094341
      });
      const txt = this.add.text(p.x, p.y - cellSize * 0.45, "SHOALS!", {
        fontFamily: "SpaceMono, monospace",
        fontSize: "13px",
        fontStyle: "bold",
        color: "#ff8a80",
        stroke: "#2c0b09",
        strokeThickness: 4
      }).setOrigin(0.5, 0.5).setDepth(25);
      this.floatingLabels.push({ text: txt, vy: -30, age: 0, maxAge: 1.1 });
    }
    triggerShipDamageFlash() {
      this._damageFlashTimer = 0.28;
      this.schooner.setTint(16729139).setTintMode(import_phaser.default.TintModes.FILL);
    }
    triggerIslandReveal() {
      this.islandsCharted += 1;
      this.salvage += this.currentVoyage.bonusSalvage;
      this.score += this.currentVoyage.bonusSalvage * 2;
      this._voyageRevealPending = true;
      this._voyageRevealTimer = 1.25;
      for (const sq of this.squallClouds) {
        sq.sprite.setAlpha(0.15);
      }
      const c = this.getPointsCentroid(this.currentVoyage.points);
      const p = this.gridToScreen(c.x, c.y);
      const { cellSize } = this.layout;
      this.relicSprite = this.add.image(p.x, p.y, "treasure_relic").setOrigin(0.5, 0.5).setScale(cellSize * 0.95 / 256).setDepth(19);
      this.islandBanner.setText(`${this.currentVoyage.islandName} Charted!`).setPosition(p.x, p.y - cellSize * 0.85).setVisible(true);
      this.ripples.push({
        x: p.x,
        y: p.y,
        radius: 10,
        maxRadius: cellSize * 2.2,
        alpha: 0.95,
        color: 15912824
      });
      nauticalAudio.play("island_fanfare", { volume: 0.8 });
      this.emitToast(
        `${this.currentVoyage.islandName} revealed! +${this.currentVoyage.bonusSalvage}g Salvage Bonus!`,
        "success"
      );
      this.emitState();
    }
    purchaseUpgrade(key) {
      const level = this.upgrades[key];
      const cost = getUpgradeCost(key, level);
      if (cost === null || this.salvage < cost) return false;
      this.salvage -= cost;
      this.upgrades[key] = level + 1;
      if (key === "hull") {
        this.maxLives = Math.min(5, this.maxLives + 1);
        this.lives = Math.min(this.maxLives, this.lives + 1);
        this.emitToast("Reinforced Hull fitted! +1 Max Hull & Repaired.", "success");
      } else if (key === "spyglass") {
        this.emitToast("Brass Spyglass upgraded! Axis guide lines & wider squall clearing active.", "success");
      } else if (key === "sails") {
        this.emitToast("Swift Sails rigged! Faster sailing & +10 bonus salvage per buoy.", "success");
      }
      nauticalAudio.play("upgrade_brass", { volume: 0.75 });
      this.redrawPaths();
      this.emitState();
      return true;
    }
    toggleMute() {
      const muted = nauticalAudio.toggleMute();
      this.emitState();
      return muted;
    }
    getPointsCentroid(pts) {
      if (pts.length === 0) return { x: 5, y: 5 };
      let sx = 0;
      let sy = 0;
      for (const p of pts) {
        sx += p.x;
        sy += p.y;
      }
      return { x: sx / pts.length, y: sy / pts.length };
    }
    // =========================================================================
    // UPDATE & DETERMINISTIC SIMULATION STEP
    // =========================================================================
    update(_time, deltaMs) {
      const dt = Math.min(deltaMs / 1e3, 0.1);
      this.pollInputs(dt);
      this.stepSimulation(dt);
    }
    sim(seconds) {
      const step = 1 / 60;
      let remaining = Math.max(0, seconds);
      while (remaining > 1e-4) {
        const dt = Math.min(step, remaining);
        this.stepSimulation(dt);
        remaining -= dt;
      }
    }
    pollInputs(dt) {
      if (this.keyCooldown > 0) this.keyCooldown -= dt;
      if (this.keyM && import_phaser.default.Input.Keyboard.JustDown(this.keyM)) {
        this.toggleMute();
      }
      if (this.screenMode !== "playing") return;
      if (this.keyCooldown <= 0) {
        let dx = 0;
        let dy = 0;
        if (this.cursors?.left.isDown || this.keyA?.isDown) dx = -1;
        else if (this.cursors?.right.isDown || this.keyD?.isDown) dx = 1;
        else if (this.cursors?.up.isDown || this.keyW?.isDown) dy = 1;
        else if (this.cursors?.down.isDown || this.keyS?.isDown) dy = -1;
        if (dx !== 0 || dy !== 0) {
          this.moveCursor(dx, dy);
          this.keyCooldown = 0.14;
        }
      }
      if (this.keySpace && import_phaser.default.Input.Keyboard.JustDown(this.keySpace) || this.keyEnter && import_phaser.default.Input.Keyboard.JustDown(this.keyEnter)) {
        this.dropBuoy();
      }
      if (this.keyR && import_phaser.default.Input.Keyboard.JustDown(this.keyR)) {
        this.cursor = { x: 0, y: 0 };
        this.redrawPaths();
        this.emitState();
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (pad) {
        if (this.keyCooldown <= 0) {
          const axX = pad.axes[0] ?? 0;
          const axY = pad.axes[1] ?? 0;
          let gx = 0;
          let gy = 0;
          if (axX < -0.5 || pad.buttons[14]?.pressed) gx = -1;
          else if (axX > 0.5 || pad.buttons[15]?.pressed) gx = 1;
          else if (axY < -0.5 || pad.buttons[12]?.pressed) gy = 1;
          else if (axY > 0.5 || pad.buttons[13]?.pressed) gy = -1;
          if (gx !== 0 || gy !== 0) {
            this.moveCursor(gx, gy);
            this.keyCooldown = 0.16;
          }
        }
        const dropPressed = Boolean(pad.buttons[0]?.pressed || pad.buttons[2]?.pressed);
        if (dropPressed && !this.gamepadDropLatch) {
          this.gamepadDropLatch = true;
          this.dropBuoy();
        } else if (!dropPressed) {
          this.gamepadDropLatch = false;
        }
      }
    }
    stepSimulation(dt) {
      this.bobTime += dt;
      if (this.decorCompass) {
        this.decorCompass.rotation += dt * 0.08;
      }
      if (this._damageFlashTimer > 0) {
        this._damageFlashTimer -= dt;
        if (this._damageFlashTimer <= 0) {
          this.schooner.clearTint().setTintMode(import_phaser.default.TintModes.MULTIPLY);
        }
      }
      if (this.screenMode === "title") {
        this.titleCruiseAngle += dt * 0.45;
        const cx = 5 + Math.cos(this.titleCruiseAngle) * 2.8;
        const cy = 5 + Math.sin(this.titleCruiseAngle) * 2.2;
        const prev = this.gridToScreen(this.shipGridX, this.shipGridY);
        this.shipGridX = cx;
        this.shipGridY = cy;
        const next = this.gridToScreen(cx, cy);
        this.shipAngle = Math.atan2(next.y - prev.y, next.x - prev.x);
        this.schooner.setPosition(next.x, next.y + Math.sin(this.bobTime * 3.2) * 2);
        this.schooner.setRotation(this.shipAngle);
        this.emitWake(dt, next.x, next.y);
      } else {
        if (this.isSailing && this.sailingWaypoints.length > 0) {
          const speed = 5.4 + this.upgrades.sails * 2.4;
          const wp = this.sailingWaypoints[0];
          const dx = wp.x - this.shipGridX;
          const dy = wp.y - this.shipGridY;
          const dist = Math.hypot(dx, dy);
          if (dist <= speed * dt) {
            this.shipGridX = wp.x;
            this.shipGridY = wp.y;
            this.sailingWaypoints.shift();
            if (this.sailingWaypoints.length === 0) {
              this.isSailing = false;
              const cb = this.pendingArrivalCallback;
              this.pendingArrivalCallback = null;
              cb?.();
            }
          } else {
            this.shipGridX += dx / dist * speed * dt;
            this.shipGridY += dy / dist * speed * dt;
            this.shipAngle = Math.atan2(-dy, dx);
          }
          const sp = this.gridToScreen(this.shipGridX, this.shipGridY);
          this.schooner.setPosition(sp.x, sp.y + Math.sin(this.bobTime * 7) * 1.5);
          this.schooner.setRotation(this.shipAngle);
          this.emitWake(dt, sp.x, sp.y);
        } else {
          const sp = this.gridToScreen(this.shipGridX, this.shipGridY);
          this.schooner.setPosition(sp.x, sp.y + Math.sin(this.bobTime * 2.8) * 2.4);
          this.schooner.setRotation(this.shipAngle + Math.sin(this.bobTime * 2.1) * 0.045);
        }
      }
      if (this._voyageRevealPending) {
        this._voyageRevealTimer -= dt;
        if (this._voyageRevealTimer <= 0) {
          this._voyageRevealPending = false;
          this.screenMode = "voyage-complete";
          this.emitState();
        }
      }
      const { cellSize } = this.layout;
      for (const r of this.spinRoses) {
        r.age += dt;
        const t = Math.min(1, r.age / r.burstDuration);
        const easeOut = 1 - Math.pow(1 - t, 3);
        const targetScale = cellSize * (1.28 - 0.36 * easeOut) / 256;
        r.sprite.setScale(targetScale);
        const spinSpeed = t < 1 ? 5.5 * (1 - t * 0.7) : 0.45;
        r.sprite.rotation += dt * spinSpeed;
        r.sprite.setAlpha(t < 1 ? 0.95 : 0.55);
      }
      const clearRadius = 2 + this.upgrades.spyglass * 1.4;
      for (const sq of this.squallClouds) {
        sq.gx += sq.vx * dt;
        sq.gy += sq.vy * dt;
        if (sq.gx < 1.2 || sq.gx > GRID_MAX - 1.2) sq.vx *= -1;
        if (sq.gy < 1.2 || sq.gy > GRID_MAX - 1.2) sq.vy *= -1;
        const p = this.gridToScreen(sq.gx, sq.gy);
        sq.sprite.setPosition(p.x, p.y);
        sq.sprite.rotation += dt * 0.35;
        const distToCursor = Math.hypot(sq.gx - this.cursor.x, sq.gy - this.cursor.y);
        const targetAlpha = this._voyageRevealPending || this.screenMode !== "playing" ? 0.15 : distToCursor < clearRadius ? 0.18 : 0.78;
        sq.sprite.setAlpha(import_phaser.default.Math.Linear(sq.sprite.alpha, targetAlpha, Math.min(1, dt * 6)));
      }
      for (let i = this.floatingLabels.length - 1; i >= 0; i--) {
        const fl = this.floatingLabels[i];
        fl.age += dt;
        fl.text.y += fl.vy * dt;
        fl.text.setAlpha(Math.max(0, 1 - fl.age / fl.maxAge));
        if (fl.age >= fl.maxAge) {
          fl.text.destroy();
          this.floatingLabels.splice(i, 1);
        }
      }
      this.fxGraphics.clear();
      for (let i = this.wakeDots.length - 1; i >= 0; i--) {
        const w = this.wakeDots[i];
        w.life -= dt;
        if (w.life <= 0) {
          this.wakeDots.splice(i, 1);
          continue;
        }
        const ratio = w.life / w.maxLife;
        this.fxGraphics.fillStyle(16777215, ratio * 0.58);
        this.fxGraphics.fillCircle(w.x, w.y, w.radius * (1.35 - ratio * 0.35));
      }
      for (let i = this.ripples.length - 1; i >= 0; i--) {
        const rp = this.ripples[i];
        rp.radius += (rp.maxRadius - rp.radius) * Math.min(1, dt * 4.2) + dt * 14;
        rp.alpha -= dt * 1.15;
        if (rp.alpha <= 0) {
          this.ripples.splice(i, 1);
          continue;
        }
        this.fxGraphics.lineStyle(2.5, rp.color, rp.alpha);
        this.fxGraphics.strokeCircle(rp.x, rp.y, rp.radius);
      }
    }
    emitWake(dt, x, y) {
      this.wakeEmitTimer += dt;
      if (this.wakeEmitTimer >= 0.045) {
        this.wakeEmitTimer = 0;
        const offset = 12;
        const bx = x - Math.cos(this.shipAngle) * offset;
        const by = y - Math.sin(this.shipAngle) * offset;
        this.wakeDots.push({
          x: bx,
          y: by,
          life: 0.65,
          maxLife: 0.65,
          radius: 3.5 + this.upgrades.sails * 0.8
        });
      }
    }
    // =========================================================================
    // STATE SNAPSHOT & EVENTS
    // =========================================================================
    getStateSnapshot() {
      return {
        screen: this.screenMode,
        score: this.score,
        salvage: this.salvage,
        lives: this.lives,
        maxLives: this.maxLives,
        voyageIndex: this.voyageIndex,
        totalVoyages: HANDCRAFTED_VOYAGES.length,
        voyageName: this.currentVoyage.name,
        islandName: this.currentVoyage.islandName,
        shapeLabel: this.currentVoyage.shapeLabel,
        voyageKind: this.currentVoyage.kind,
        points: this.currentVoyage.points,
        plottedCount: this.plottedPoints.length,
        sequenceRule: this.currentVoyage.sequenceRule,
        cursor: { ...this.cursor },
        player: {
          x: Number(this.shipGridX.toFixed(2)),
          y: Number(this.shipGridY.toFixed(2)),
          sailing: this.isSailing
        },
        islandsCharted: this.islandsCharted,
        attempts: this.attempts,
        correctPlots: this.correctPlots,
        streak: this.streak,
        upgrades: { ...this.upgrades },
        squallActive: this.currentVoyage.squallCount > 0,
        muted: nauticalAudio.isMuted()
      };
    }
    isReady() {
      return this._isReady;
    }
    emitState() {
      this.bus.emit("state", this.getStateSnapshot());
    }
    emitToast(text, tone) {
      this.bus.emit("toast", { text, tone });
    }
  };

  // src/ui.ts
  var GameUI = class {
    scene;
    toastTimeout = null;
    // Elements
    topHud = document.getElementById("top-hud");
    hudBody = document.getElementById("hud-body");
    titleOverlay = document.getElementById("title-overlay");
    voyageModal = document.getElementById("voyage-modal");
    gameoverModal = document.getElementById("gameover-modal");
    btnStart = document.getElementById("btn-start");
    btnDrop = document.getElementById("btn-drop-buoy");
    btnMute = document.getElementById("btn-mute");
    btnNextVoyage = document.getElementById("btn-next-voyage");
    btnRestart = document.getElementById("btn-restart");
    hudVoyage = document.getElementById("hud-voyage");
    hudHearts = document.getElementById("hud-hearts");
    hudSalvage = document.getElementById("hud-salvage");
    hudScore = document.getElementById("hud-score");
    deskVoyageName = document.getElementById("desk-voyage-name");
    deskModeBadge = document.getElementById("desk-mode-badge");
    dispatchLabel = document.getElementById("dispatch-label");
    dispatchTarget = document.getElementById("dispatch-target");
    dispatchRule = document.getElementById("dispatch-rule");
    dispatchPoints = document.getElementById("dispatch-points");
    readoutX = document.getElementById("readout-x");
    readoutY = document.getElementById("readout-y");
    controlHint = document.getElementById("control-hint");
    toastBanner = document.getElementById("toast-banner");
    upgButtons = {
      spyglass: document.getElementById("upg-spyglass"),
      hull: document.getElementById("upg-hull"),
      sails: document.getElementById("upg-sails")
    };
    upgMetas = {
      spyglass: document.getElementById("upg-spyglass-meta"),
      hull: document.getElementById("upg-hull-meta"),
      sails: document.getElementById("upg-sails-meta")
    };
    vmTitle = document.getElementById("voyage-modal-title");
    vmDesc = document.getElementById("voyage-modal-desc");
    vmBonus = document.getElementById("vm-bonus");
    vmSalvage = document.getElementById("vm-salvage");
    vmScore = document.getElementById("vm-score");
    goScore = document.getElementById("go-score");
    goIslands = document.getElementById("go-islands");
    goAccuracy = document.getElementById("go-accuracy");
    constructor(scene) {
      this.scene = scene;
      this.updateDeviceHint();
      this.bindEvents();
    }
    updateDeviceHint() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      this.controlHint.textContent = isCoarse ? "Tap grid to aim \xB7 Tap again or Drop Buoy" : "Click grid or Arrows/WASD \xB7 Space to Drop";
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        if (!this.scene.isReady()) return;
        this.scene.startNewGame();
      });
      this.btnDrop.addEventListener("click", () => {
        this.scene.dropBuoy();
      });
      this.btnMute.addEventListener("click", () => {
        this.scene.toggleMute();
      });
      this.btnNextVoyage.addEventListener("click", () => {
        this.scene.startNextVoyage();
      });
      this.btnRestart.addEventListener("click", () => {
        this.scene.startNewGame();
      });
      ["spyglass", "hull", "sails"].forEach((key) => {
        this.upgButtons[key].addEventListener("click", () => {
          this.scene.purchaseUpgrade(key);
        });
      });
      window.addEventListener("keydown", (ev) => {
        if (ev.key === "Enter" || ev.key === " ") {
          const st = this.scene.getStateSnapshot();
          if (st.screen === "title" && this.scene.isReady()) {
            ev.preventDefault();
            this.scene.startNewGame();
          } else if (st.screen === "voyage-complete") {
            ev.preventDefault();
            this.scene.startNextVoyage();
          } else if (st.screen === "gameover") {
            ev.preventDefault();
            this.scene.startNewGame();
          }
        }
      });
      this.scene.bus.on("ready", () => {
        this.btnStart.disabled = false;
        this.btnStart.textContent = "Set Sail";
      });
      this.scene.bus.on("state", (snapshot) => {
        this.render(snapshot);
      });
      this.scene.bus.on("toast", (msg) => {
        this.showToast(msg);
      });
      if (this.scene.isReady()) {
        this.btnStart.disabled = false;
        this.btnStart.textContent = "Set Sail";
        this.render(this.scene.getStateSnapshot());
      }
    }
    render(s) {
      const isTitle = s.screen === "title";
      const isVoyageDone = s.screen === "voyage-complete";
      const isGameOver = s.screen === "gameover";
      this.titleOverlay.classList.toggle("hidden", !isTitle);
      this.voyageModal.classList.toggle("hidden", !isVoyageDone);
      this.gameoverModal.classList.toggle("hidden", !isGameOver);
      this.topHud.classList.toggle("hidden", isTitle);
      this.hudBody.classList.toggle("hidden", isTitle);
      const voyageNum = s.voyageIndex + 1;
      this.hudVoyage.textContent = voyageNum <= s.totalVoyages ? `Voyage ${voyageNum}/${s.totalVoyages}` : `Endless #${voyageNum}`;
      this.hudSalvage.textContent = `${s.salvage}g`;
      this.hudScore.textContent = `${s.score}`;
      this.btnMute.textContent = s.muted ? "SFX OFF" : "SFX ON";
      let heartsHtml = "";
      for (let i = 0; i < s.maxLives; i++) {
        heartsHtml += i < s.lives ? '<span class="heart-full">&#9829;</span>' : '<span class="heart-empty">&#9829;</span>';
      }
      this.hudHearts.innerHTML = heartsHtml;
      this.deskVoyageName.textContent = s.voyageName;
      this.deskModeBadge.textContent = s.voyageKind === "two-rule-sequence" ? "Two-Rule Seq" : "Ordered Pair";
      const nextPt = s.points[s.plottedCount];
      if (s.voyageKind === "two-rule-sequence" && s.sequenceRule) {
        const r = s.sequenceRule;
        this.dispatchLabel.textContent = `Sequence Step ${Math.min(s.plottedCount + 1, s.points.length)} of ${s.points.length}`;
        this.dispatchRule.classList.remove("hidden");
        this.dispatchRule.innerHTML = `Start: <strong>(${r.start.x}, ${r.start.y})</strong><br>Rule <span class="coord-x">X: +${r.dx}</span> &nbsp;|&nbsp; <span class="coord-y">Y: +${r.dy}</span>`;
        if (s.plottedCount === 0) {
          this.dispatchTarget.innerHTML = `<span>(<span class="coord-x">${r.start.x}</span>, <span class="coord-y">${r.start.y}</span>)</span>`;
        } else if (nextPt) {
          const prev = s.points[s.plottedCount - 1];
          this.dispatchTarget.innerHTML = `<span>(${prev.x}+${r.dx}, ${prev.y}+${r.dy})</span>`;
        } else {
          this.dispatchTarget.innerHTML = `<span>Charted!</span>`;
        }
      } else {
        this.dispatchRule.classList.add("hidden");
        this.dispatchLabel.textContent = `Plot Point ${Math.min(s.plottedCount + 1, s.points.length)} of ${s.points.length}`;
        if (nextPt) {
          this.dispatchTarget.innerHTML = `<span>(<span class="coord-x">${nextPt.x}</span>, <span class="coord-y">${nextPt.y}</span>)</span>`;
        } else {
          this.dispatchTarget.innerHTML = `<span>Charted!</span>`;
        }
      }
      this.dispatchPoints.innerHTML = s.points.map((pt, idx) => {
        const cls = idx < s.plottedCount ? "pt-chip done" : idx === s.plottedCount ? "pt-chip active" : "pt-chip";
        const showCoords = s.voyageKind === "ordered-pairs" || idx < s.plottedCount || idx === 0;
        const label = showCoords ? `(${pt.x},${pt.y})` : `(?,?)`;
        return `<span class="${cls}">${label}</span>`;
      }).join("");
      this.readoutX.textContent = `X: ${s.cursor.x}`;
      this.readoutY.textContent = `Y: ${s.cursor.y}`;
      this.btnDrop.disabled = s.player.sailing || s.screen !== "playing";
      this.btnDrop.textContent = `Drop Buoy (${s.cursor.x}, ${s.cursor.y})`;
      ["spyglass", "hull", "sails"].forEach((key) => {
        const lv = s.upgrades[key];
        const cost = getUpgradeCost(key, lv);
        const btn = this.upgButtons[key];
        const meta = this.upgMetas[key];
        if (cost === null) {
          meta.textContent = "MAX";
          btn.disabled = true;
          btn.classList.remove("affordable");
        } else {
          meta.textContent = `Lv${lv} \xB7 ${cost}g`;
          const canAfford = s.salvage >= cost;
          btn.disabled = !canAfford;
          btn.classList.toggle("affordable", canAfford);
        }
      });
      if (isVoyageDone) {
        this.vmTitle.textContent = `${s.islandName} Charted!`;
        this.vmDesc.textContent = `Connected ${s.points.length} Quadrant-I coordinates to reveal the ${s.shapeLabel}.`;
        this.vmBonus.textContent = `+${s.voyageIndex < 6 ? [60, 75, 90, 100, 115, 140][s.voyageIndex] : 120}g`;
        this.vmSalvage.textContent = `${s.salvage}g`;
        this.vmScore.textContent = `${s.score}`;
        this.btnNextVoyage.textContent = s.voyageIndex + 1 < s.totalVoyages ? `Sail Voyage ${s.voyageIndex + 2}` : "Sail Endless Chart";
      }
      if (isGameOver) {
        const acc = s.attempts > 0 ? Math.round(s.correctPlots / s.attempts * 100) : 0;
        this.goScore.textContent = `${s.score}`;
        this.goIslands.textContent = `${s.islandsCharted}`;
        this.goAccuracy.textContent = `${acc}%`;
      }
    }
    showToast(msg) {
      this.toastBanner.textContent = msg.text;
      this.toastBanner.className = msg.tone === "info" ? "" : msg.tone;
      if (this.toastTimeout !== null) {
        window.clearTimeout(this.toastTimeout);
      }
      this.toastTimeout = window.setTimeout(() => {
        this.toastBanner.className = "";
      }, 4200);
    }
  };

  // src/main.ts
  async function bootstrap() {
    if (document.fonts && document.fonts.ready) {
      try {
        await Promise.race([
          document.fonts.ready,
          new Promise((resolve) => setTimeout(resolve, 1200))
        ]);
      } catch {
      }
    }
    void nauticalAudio.preload();
    const chartScene = new ChartScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#16242b",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [chartScene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    new GameUI(chartScene);
    window.game = {
      get state() {
        return chartScene.getStateSnapshot();
      },
      sim(seconds) {
        chartScene.sim(seconds);
      },
      pause() {
        game.scene.pause("ChartScene");
      },
      resume() {
        game.scene.resume("ChartScene");
      },
      startGame() {
        chartScene.startNewGame();
      },
      dropAt(x, y) {
        chartScene.dropBuoyAt(x, y);
      }
    };
  }
  void bootstrap();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLUM4YVBqTy9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvQ2hhcnRTY2VuZS50cyIsICIuLi8uLi9ob21lL3NhbmRib3gvbm9kZV9tb2R1bGVzL2V2ZW50ZW1pdHRlcjMvaW5kZXgubWpzIiwgIi4uL3NyYy92b3lhZ2VzLnRzIiwgIi4uL3NyYy91aS50cyJdLAogICJzb3VyY2VzQ29udGVudCI6IFsibW9kdWxlLmV4cG9ydHMgPSBnbG9iYWxUaGlzLlBoYXNlcjtcbiIsICIndXNlIHN0cmljdCc7XG5cbnZhciBoYXMgPSBPYmplY3QucHJvdG90eXBlLmhhc093blByb3BlcnR5XG4gICwgcHJlZml4ID0gJ34nO1xuXG4vKipcbiAqIENvbnN0cnVjdG9yIHRvIGNyZWF0ZSBhIHN0b3JhZ2UgZm9yIG91ciBgRUVgIG9iamVjdHMuXG4gKiBBbiBgRXZlbnRzYCBpbnN0YW5jZSBpcyBhIHBsYWluIG9iamVjdCB3aG9zZSBwcm9wZXJ0aWVzIGFyZSBldmVudCBuYW1lcy5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIEV2ZW50cygpIHt9XG5cbi8vXG4vLyBXZSB0cnkgdG8gbm90IGluaGVyaXQgZnJvbSBgT2JqZWN0LnByb3RvdHlwZWAuIEluIHNvbWUgZW5naW5lcyBjcmVhdGluZyBhblxuLy8gaW5zdGFuY2UgaW4gdGhpcyB3YXkgaXMgZmFzdGVyIHRoYW4gY2FsbGluZyBgT2JqZWN0LmNyZWF0ZShudWxsKWAgZGlyZWN0bHkuXG4vLyBJZiBgT2JqZWN0LmNyZWF0ZShudWxsKWAgaXMgbm90IHN1cHBvcnRlZCB3ZSBwcmVmaXggdGhlIGV2ZW50IG5hbWVzIHdpdGggYVxuLy8gY2hhcmFjdGVyIHRvIG1ha2Ugc3VyZSB0aGF0IHRoZSBidWlsdC1pbiBvYmplY3QgcHJvcGVydGllcyBhcmUgbm90XG4vLyBvdmVycmlkZGVuIG9yIHVzZWQgYXMgYW4gYXR0YWNrIHZlY3Rvci5cbi8vXG5pZiAoT2JqZWN0LmNyZWF0ZSkge1xuICBFdmVudHMucHJvdG90eXBlID0gT2JqZWN0LmNyZWF0ZShudWxsKTtcblxuICAvL1xuICAvLyBUaGlzIGhhY2sgaXMgbmVlZGVkIGJlY2F1c2UgdGhlIGBfX3Byb3RvX19gIHByb3BlcnR5IGlzIHN0aWxsIGluaGVyaXRlZCBpblxuICAvLyBzb21lIG9sZCBicm93c2VycyBsaWtlIEFuZHJvaWQgNCwgaVBob25lIDUuMSwgT3BlcmEgMTEgYW5kIFNhZmFyaSA1LlxuICAvL1xuICBpZiAoIW5ldyBFdmVudHMoKS5fX3Byb3RvX18pIHByZWZpeCA9IGZhbHNlO1xufVxuXG4vKipcbiAqIFJlcHJlc2VudGF0aW9uIG9mIGEgc2luZ2xlIGV2ZW50IGxpc3RlbmVyLlxuICpcbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IFtvbmNlPWZhbHNlXSBTcGVjaWZ5IGlmIHRoZSBsaXN0ZW5lciBpcyBhIG9uZS10aW1lIGxpc3RlbmVyLlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFRShmbiwgY29udGV4dCwgb25jZSkge1xuICB0aGlzLmZuID0gZm47XG4gIHRoaXMuY29udGV4dCA9IGNvbnRleHQ7XG4gIHRoaXMub25jZSA9IG9uY2UgfHwgZmFsc2U7XG59XG5cbi8qKlxuICogQWRkIGEgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9XG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBhZGRMaXN0ZW5lcihlbWl0dGVyLCBldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgaWYgKHR5cGVvZiBmbiAhPT0gJ2Z1bmN0aW9uJykge1xuICAgIHRocm93IG5ldyBUeXBlRXJyb3IoJ1RoZSBsaXN0ZW5lciBtdXN0IGJlIGEgZnVuY3Rpb24nKTtcbiAgfVxuXG4gIHZhciBsaXN0ZW5lciA9IG5ldyBFRShmbiwgY29udGV4dCB8fCBlbWl0dGVyLCBvbmNlKVxuICAgICwgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdKSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IGxpc3RlbmVyLCBlbWl0dGVyLl9ldmVudHNDb3VudCsrO1xuICBlbHNlIGlmICghZW1pdHRlci5fZXZlbnRzW2V2dF0uZm4pIGVtaXR0ZXIuX2V2ZW50c1tldnRdLnB1c2gobGlzdGVuZXIpO1xuICBlbHNlIGVtaXR0ZXIuX2V2ZW50c1tldnRdID0gW2VtaXR0ZXIuX2V2ZW50c1tldnRdLCBsaXN0ZW5lcl07XG5cbiAgcmV0dXJuIGVtaXR0ZXI7XG59XG5cbi8qKlxuICogQ2xlYXIgZXZlbnQgYnkgbmFtZS5cbiAqXG4gKiBAcGFyYW0ge0V2ZW50RW1pdHRlcn0gZW1pdHRlciBSZWZlcmVuY2UgdG8gdGhlIGBFdmVudEVtaXR0ZXJgIGluc3RhbmNlLlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2dCBUaGUgRXZlbnQgbmFtZS5cbiAqIEBwcml2YXRlXG4gKi9cbmZ1bmN0aW9uIGNsZWFyRXZlbnQoZW1pdHRlciwgZXZ0KSB7XG4gIGlmICgtLWVtaXR0ZXIuX2V2ZW50c0NvdW50ID09PSAwKSBlbWl0dGVyLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIGVsc2UgZGVsZXRlIGVtaXR0ZXIuX2V2ZW50c1tldnRdO1xufVxuXG4vKipcbiAqIE1pbmltYWwgYEV2ZW50RW1pdHRlcmAgaW50ZXJmYWNlIHRoYXQgaXMgbW9sZGVkIGFnYWluc3QgdGhlIE5vZGUuanNcbiAqIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZS5cbiAqXG4gKiBAY29uc3RydWN0b3JcbiAqIEBwdWJsaWNcbiAqL1xuZnVuY3Rpb24gRXZlbnRFbWl0dGVyKCkge1xuICB0aGlzLl9ldmVudHMgPSBuZXcgRXZlbnRzKCk7XG4gIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbn1cblxuLyoqXG4gKiBSZXR1cm4gYW4gYXJyYXkgbGlzdGluZyB0aGUgZXZlbnRzIGZvciB3aGljaCB0aGUgZW1pdHRlciBoYXMgcmVnaXN0ZXJlZFxuICogbGlzdGVuZXJzLlxuICpcbiAqIEByZXR1cm5zIHtBcnJheX1cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5ldmVudE5hbWVzID0gZnVuY3Rpb24gZXZlbnROYW1lcygpIHtcbiAgdmFyIG5hbWVzID0gW11cbiAgICAsIGV2ZW50c1xuICAgICwgbmFtZTtcblxuICBpZiAodGhpcy5fZXZlbnRzQ291bnQgPT09IDApIHJldHVybiBuYW1lcztcblxuICBmb3IgKG5hbWUgaW4gKGV2ZW50cyA9IHRoaXMuX2V2ZW50cykpIHtcbiAgICBpZiAoaGFzLmNhbGwoZXZlbnRzLCBuYW1lKSkgbmFtZXMucHVzaChwcmVmaXggPyBuYW1lLnNsaWNlKDEpIDogbmFtZSk7XG4gIH1cblxuICBpZiAoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scykge1xuICAgIHJldHVybiBuYW1lcy5jb25jYXQoT2JqZWN0LmdldE93blByb3BlcnR5U3ltYm9scyhldmVudHMpKTtcbiAgfVxuXG4gIHJldHVybiBuYW1lcztcbn07XG5cbi8qKlxuICogUmV0dXJuIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7QXJyYXl9IFRoZSByZWdpc3RlcmVkIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lcnMgPSBmdW5jdGlvbiBsaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGhhbmRsZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFoYW5kbGVycykgcmV0dXJuIFtdO1xuICBpZiAoaGFuZGxlcnMuZm4pIHJldHVybiBbaGFuZGxlcnMuZm5dO1xuXG4gIGZvciAodmFyIGkgPSAwLCBsID0gaGFuZGxlcnMubGVuZ3RoLCBlZSA9IG5ldyBBcnJheShsKTsgaSA8IGw7IGkrKykge1xuICAgIGVlW2ldID0gaGFuZGxlcnNbaV0uZm47XG4gIH1cblxuICByZXR1cm4gZWU7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbnVtYmVyIG9mIGxpc3RlbmVycyBsaXN0ZW5pbmcgdG8gYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7TnVtYmVyfSBUaGUgbnVtYmVyIG9mIGxpc3RlbmVycy5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5saXN0ZW5lckNvdW50ID0gZnVuY3Rpb24gbGlzdGVuZXJDb3VudChldmVudCkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudFxuICAgICwgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKCFsaXN0ZW5lcnMpIHJldHVybiAwO1xuICBpZiAobGlzdGVuZXJzLmZuKSByZXR1cm4gMTtcbiAgcmV0dXJuIGxpc3RlbmVycy5sZW5ndGg7XG59O1xuXG4vKipcbiAqIENhbGxzIGVhY2ggb2YgdGhlIGxpc3RlbmVycyByZWdpc3RlcmVkIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtCb29sZWFufSBgdHJ1ZWAgaWYgdGhlIGV2ZW50IGhhZCBsaXN0ZW5lcnMsIGVsc2UgYGZhbHNlYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5lbWl0ID0gZnVuY3Rpb24gZW1pdChldmVudCwgYTEsIGEyLCBhMywgYTQsIGE1KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiBmYWxzZTtcblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF1cbiAgICAsIGxlbiA9IGFyZ3VtZW50cy5sZW5ndGhcbiAgICAsIGFyZ3NcbiAgICAsIGk7XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChsaXN0ZW5lcnMub25jZSkgdGhpcy5yZW1vdmVMaXN0ZW5lcihldmVudCwgbGlzdGVuZXJzLmZuLCB1bmRlZmluZWQsIHRydWUpO1xuXG4gICAgc3dpdGNoIChsZW4pIHtcbiAgICAgIGNhc2UgMTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0KSwgdHJ1ZTtcbiAgICAgIGNhc2UgMjogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSksIHRydWU7XG4gICAgICBjYXNlIDM6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNDogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzKSwgdHJ1ZTtcbiAgICAgIGNhc2UgNTogcmV0dXJuIGxpc3RlbmVycy5mbi5jYWxsKGxpc3RlbmVycy5jb250ZXh0LCBhMSwgYTIsIGEzLCBhNCksIHRydWU7XG4gICAgICBjYXNlIDY6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQsIGE1KSwgdHJ1ZTtcbiAgICB9XG5cbiAgICBmb3IgKGkgPSAxLCBhcmdzID0gbmV3IEFycmF5KGxlbiAtMSk7IGkgPCBsZW47IGkrKykge1xuICAgICAgYXJnc1tpIC0gMV0gPSBhcmd1bWVudHNbaV07XG4gICAgfVxuXG4gICAgbGlzdGVuZXJzLmZuLmFwcGx5KGxpc3RlbmVycy5jb250ZXh0LCBhcmdzKTtcbiAgfSBlbHNlIHtcbiAgICB2YXIgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aFxuICAgICAgLCBqO1xuXG4gICAgZm9yIChpID0gMDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAobGlzdGVuZXJzW2ldLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVyc1tpXS5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgICAgc3dpdGNoIChsZW4pIHtcbiAgICAgICAgY2FzZSAxOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCk7IGJyZWFrO1xuICAgICAgICBjYXNlIDI6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSk7IGJyZWFrO1xuICAgICAgICBjYXNlIDM6IGxpc3RlbmVyc1tpXS5mbi5jYWxsKGxpc3RlbmVyc1tpXS5jb250ZXh0LCBhMSwgYTIpOyBicmVhaztcbiAgICAgICAgY2FzZSA0OiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyLCBhMyk7IGJyZWFrO1xuICAgICAgICBkZWZhdWx0OlxuICAgICAgICAgIGlmICghYXJncykgZm9yIChqID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBqIDwgbGVuOyBqKyspIHtcbiAgICAgICAgICAgIGFyZ3NbaiAtIDFdID0gYXJndW1lbnRzW2pdO1xuICAgICAgICAgIH1cblxuICAgICAgICAgIGxpc3RlbmVyc1tpXS5mbi5hcHBseShsaXN0ZW5lcnNbaV0uY29udGV4dCwgYXJncyk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcmV0dXJuIHRydWU7XG59O1xuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uID0gZnVuY3Rpb24gb24oZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIGZhbHNlKTtcbn07XG5cbi8qKlxuICogQWRkIGEgb25lLXRpbWUgbGlzdGVuZXIgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHBhcmFtIHtGdW5jdGlvbn0gZm4gVGhlIGxpc3RlbmVyIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBbY29udGV4dD10aGlzXSBUaGUgY29udGV4dCB0byBpbnZva2UgdGhlIGxpc3RlbmVyIHdpdGguXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub25jZSA9IGZ1bmN0aW9uIG9uY2UoZXZlbnQsIGZuLCBjb250ZXh0KSB7XG4gIHJldHVybiBhZGRMaXN0ZW5lcih0aGlzLCBldmVudCwgZm4sIGNvbnRleHQsIHRydWUpO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgdGhlIGxpc3RlbmVycyBvZiBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBtYXRjaCB0aGlzIGZ1bmN0aW9uLlxuICogQHBhcmFtIHsqfSBjb250ZXh0IE9ubHkgcmVtb3ZlIHRoZSBsaXN0ZW5lcnMgdGhhdCBoYXZlIHRoaXMgY29udGV4dC5cbiAqIEBwYXJhbSB7Qm9vbGVhbn0gb25jZSBPbmx5IHJlbW92ZSBvbmUtdGltZSBsaXN0ZW5lcnMuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfSBgdGhpc2AuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUucmVtb3ZlTGlzdGVuZXIgPSBmdW5jdGlvbiByZW1vdmVMaXN0ZW5lcihldmVudCwgZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCF0aGlzLl9ldmVudHNbZXZ0XSkgcmV0dXJuIHRoaXM7XG4gIGlmICghZm4pIHtcbiAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgcmV0dXJuIHRoaXM7XG4gIH1cblxuICB2YXIgbGlzdGVuZXJzID0gdGhpcy5fZXZlbnRzW2V2dF07XG5cbiAgaWYgKGxpc3RlbmVycy5mbikge1xuICAgIGlmIChcbiAgICAgIGxpc3RlbmVycy5mbiA9PT0gZm4gJiZcbiAgICAgICghb25jZSB8fCBsaXN0ZW5lcnMub25jZSkgJiZcbiAgICAgICghY29udGV4dCB8fCBsaXN0ZW5lcnMuY29udGV4dCA9PT0gY29udGV4dClcbiAgICApIHtcbiAgICAgIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgICB9XG4gIH0gZWxzZSB7XG4gICAgZm9yICh2YXIgaSA9IDAsIGV2ZW50cyA9IFtdLCBsZW5ndGggPSBsaXN0ZW5lcnMubGVuZ3RoOyBpIDwgbGVuZ3RoOyBpKyspIHtcbiAgICAgIGlmIChcbiAgICAgICAgbGlzdGVuZXJzW2ldLmZuICE9PSBmbiB8fFxuICAgICAgICAob25jZSAmJiAhbGlzdGVuZXJzW2ldLm9uY2UpIHx8XG4gICAgICAgIChjb250ZXh0ICYmIGxpc3RlbmVyc1tpXS5jb250ZXh0ICE9PSBjb250ZXh0KVxuICAgICAgKSB7XG4gICAgICAgIGV2ZW50cy5wdXNoKGxpc3RlbmVyc1tpXSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy9cbiAgICAvLyBSZXNldCB0aGUgYXJyYXksIG9yIHJlbW92ZSBpdCBjb21wbGV0ZWx5IGlmIHdlIGhhdmUgbm8gbW9yZSBsaXN0ZW5lcnMuXG4gICAgLy9cbiAgICBpZiAoZXZlbnRzLmxlbmd0aCkgdGhpcy5fZXZlbnRzW2V2dF0gPSBldmVudHMubGVuZ3RoID09PSAxID8gZXZlbnRzWzBdIDogZXZlbnRzO1xuICAgIGVsc2UgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9XG5cbiAgcmV0dXJuIHRoaXM7XG59O1xuXG4vKipcbiAqIFJlbW92ZSBhbGwgbGlzdGVuZXJzLCBvciB0aG9zZSBvZiB0aGUgc3BlY2lmaWVkIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBbZXZlbnRdIFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUFsbExpc3RlbmVycyA9IGZ1bmN0aW9uIHJlbW92ZUFsbExpc3RlbmVycyhldmVudCkge1xuICB2YXIgZXZ0O1xuXG4gIGlmIChldmVudCkge1xuICAgIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG4gICAgaWYgKHRoaXMuX2V2ZW50c1tldnRdKSBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gIH0gZWxzZSB7XG4gICAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICAgIHRoaXMuX2V2ZW50c0NvdW50ID0gMDtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLy9cbi8vIEFsaWFzIG1ldGhvZHMgbmFtZXMgYmVjYXVzZSBwZW9wbGUgcm9sbCBsaWtlIHRoYXQuXG4vL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vZmYgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyO1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5hZGRMaXN0ZW5lciA9IEV2ZW50RW1pdHRlci5wcm90b3R5cGUub247XG5cbi8vXG4vLyBFeHBvc2UgdGhlIHByZWZpeC5cbi8vXG5FdmVudEVtaXR0ZXIucHJlZml4ZWQgPSBwcmVmaXg7XG5cbi8vXG4vLyBBbGxvdyBgRXZlbnRFbWl0dGVyYCB0byBiZSBpbXBvcnRlZCBhcyBtb2R1bGUgbmFtZXNwYWNlLlxuLy9cbkV2ZW50RW1pdHRlci5FdmVudEVtaXR0ZXIgPSBFdmVudEVtaXR0ZXI7XG5cbi8vXG4vLyBFeHBvc2UgdGhlIG1vZHVsZS5cbi8vXG5pZiAoJ3VuZGVmaW5lZCcgIT09IHR5cGVvZiBtb2R1bGUpIHtcbiAgbW9kdWxlLmV4cG9ydHMgPSBFdmVudEVtaXR0ZXI7XG59XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IHsgbmF1dGljYWxBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgQ2hhcnRTY2VuZSB9IGZyb20gJy4vc2NlbmVzL0NoYXJ0U2NlbmUnO1xuaW1wb3J0IHsgR2FtZVVJIH0gZnJvbSAnLi91aSc7XG5cbmFzeW5jIGZ1bmN0aW9uIGJvb3RzdHJhcCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgLy8gV2FpdCBmb3IgbG9jYWwgQGZvbnQtZmFjZSBmb250cyBzbyBjYW52YXMgbGFiZWxzIHJlbmRlciB3aXRoIGNyaXNwIHR5cG9ncmFwaHlcbiAgaWYgKGRvY3VtZW50LmZvbnRzICYmIGRvY3VtZW50LmZvbnRzLnJlYWR5KSB7XG4gICAgdHJ5IHtcbiAgICAgIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgICAgIGRvY3VtZW50LmZvbnRzLnJlYWR5LFxuICAgICAgICBuZXcgUHJvbWlzZSgocmVzb2x2ZSkgPT4gc2V0VGltZW91dChyZXNvbHZlLCAxMjAwKSksXG4gICAgICBdKTtcbiAgICB9IGNhdGNoIHtcbiAgICAgIC8vIElnbm9yZSBmb250LXJlYWR5IGVycm9yc1xuICAgIH1cbiAgfVxuXG4gIHZvaWQgbmF1dGljYWxBdWRpby5wcmVsb2FkKCk7XG5cbiAgY29uc3QgY2hhcnRTY2VuZSA9IG5ldyBDaGFydFNjZW5lKCk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMxNjI0MmInLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbY2hhcnRTY2VuZV0sXG4gIH0pO1xuXG4gIC8vIEhhbmRsZSBXZWJHTCBjb250ZXh0IGxvc3MgZ3JhY2VmdWxseVxuICBnYW1lLmV2ZW50cy5vbmNlKCdyZWFkeScsICgpID0+IHtcbiAgICBjb25zdCBjYW52YXMgPSBnYW1lLmNhbnZhcztcbiAgICBpZiAoY2FudmFzKSB7XG4gICAgICBjYW52YXMuYWRkRXZlbnRMaXN0ZW5lcignd2ViZ2xjb250ZXh0bG9zdCcsIChlKSA9PiB7XG4gICAgICAgIGUucHJldmVudERlZmF1bHQoKTtcbiAgICAgIH0pO1xuICAgIH1cbiAgfSk7XG5cbiAgLy8gV2lyZSBkaWVnZXRpYyBIVUQgb3ZlcmxheVxuICBuZXcgR2FtZVVJKGNoYXJ0U2NlbmUpO1xuXG4gIC8vIEV4cG9zZSBkZXRlcm1pbmlzdGljIHdpbmRvdy5nYW1lIGhhbmRsZSBmb3IgcGxheXRlc3RpbmcgYW5kIGluc3BlY3Rpb25cbiAgd2luZG93LmdhbWUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIGNoYXJ0U2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgIH0sXG4gICAgc2ltKHNlY29uZHM6IG51bWJlcikge1xuICAgICAgY2hhcnRTY2VuZS5zaW0oc2Vjb25kcyk7XG4gICAgfSxcbiAgICBwYXVzZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucGF1c2UoJ0NoYXJ0U2NlbmUnKTtcbiAgICB9LFxuICAgIHJlc3VtZSgpIHtcbiAgICAgIGdhbWUuc2NlbmUucmVzdW1lKCdDaGFydFNjZW5lJyk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBjaGFydFNjZW5lLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH0sXG4gICAgZHJvcEF0KHg6IG51bWJlciwgeTogbnVtYmVyKSB7XG4gICAgICBjaGFydFNjZW5lLmRyb3BCdW95QXQoeCwgeSk7XG4gICAgfSxcbiAgfTtcbn1cblxudm9pZCBib290c3RyYXAoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2J1b3lfc3BsYXNoJ1xuICB8ICdjb21wYXNzX2NoaW1lJ1xuICB8ICdzaG9hbF9jcnVuY2gnXG4gIHwgJ2lzbGFuZF9mYW5mYXJlJ1xuICB8ICdzcXVhbGxfd2luZCdcbiAgfCAndGlja19zdGVwJ1xuICB8ICd1cGdyYWRlX2JyYXNzJztcblxuY2xhc3MgTmF1dGljYWxBdWRpbyB7XG4gIHByaXZhdGUgbWdyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWdyID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM4LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjcyLFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdxdGZfbXV0ZWQnLFxuICAgICAgZGVmYXVsdFNmeE1pbkdhcE1zOiA0NSxcbiAgICB9KTtcbiAgfVxuXG4gIGFzeW5jIHByZWxvYWQoKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKHRoaXMubG9hZGVkKSByZXR1cm47XG4gICAgdGhpcy5sb2FkZWQgPSB0cnVlO1xuICAgIGF3YWl0IHRoaXMubWdyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL25hdXRpY2FsX2JnbS5tcDMnLFxuICAgICAgYnVveV9zcGxhc2g6ICdhc3NldHMvYXVkaW8vYnVveV9zcGxhc2gud2F2JyxcbiAgICAgIGNvbXBhc3NfY2hpbWU6ICdhc3NldHMvYXVkaW8vY29tcGFzc19jaGltZS53YXYnLFxuICAgICAgc2hvYWxfY3J1bmNoOiAnYXNzZXRzL2F1ZGlvL3Nob2FsX2NydW5jaC53YXYnLFxuICAgICAgaXNsYW5kX2ZhbmZhcmU6ICdhc3NldHMvYXVkaW8vaXNsYW5kX2ZhbmZhcmUud2F2JyxcbiAgICAgIHNxdWFsbF93aW5kOiAnYXNzZXRzL2F1ZGlvL3NxdWFsbF93aW5kLndhdicsXG4gICAgICB0aWNrX3N0ZXA6ICdhc3NldHMvYXVkaW8vdGlja19zdGVwLndhdicsXG4gICAgICB1cGdyYWRlX2JyYXNzOiAnYXNzZXRzL2F1ZGlvL3VwZ3JhZGVfYnJhc3Mud2F2JyxcbiAgICB9KTtcbiAgfVxuXG4gIHVubG9ja0FuZFN0YXJ0QmdtKCk6IHZvaWQge1xuICAgIHZvaWQgdGhpcy5tZ3IudW5sb2NrKCk7XG4gICAgaWYgKCF0aGlzLmJnbVN0YXJ0ZWQpIHtcbiAgICAgIHRoaXMuYmdtU3RhcnRlZCA9IHRydWU7XG4gICAgICB0aGlzLm1nci5wbGF5QmdtKCdiZ20nLCB7IGxvb3A6IHRydWUsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXkoa2V5OiBTZnhLZXksIG9wdHM/OiB7IHZvbHVtZT86IG51bWJlcjsgcmF0ZT86IG51bWJlcjsgaml0dGVyPzogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICB0aGlzLm1nci5wbGF5U2Z4KGtleSwgb3B0cyk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci50b2dnbGVNdXRlKCk7XG4gIH1cblxuICBpc011dGVkKCk6IGJvb2xlYW4ge1xuICAgIHJldHVybiB0aGlzLm1nci5pc011dGVkKCk7XG4gIH1cblxuICBkaXNwb3NlKCk6IHZvaWQge1xuICAgIHRoaXMubWdyLmRpc3Bvc2UoKTtcbiAgfVxufVxuXG5leHBvcnQgY29uc3QgbmF1dGljYWxBdWRpbyA9IG5ldyBOYXV0aWNhbEF1ZGlvKCk7XG4iLCAiaW1wb3J0IFBoYXNlciBmcm9tICdwaGFzZXInO1xuaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB7IG5hdXRpY2FsQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBHUklEX01BWCwgSEFORENSQUZURURfVk9ZQUdFUywgZ2V0VXBncmFkZUNvc3QsIGdldFZveWFnZSB9IGZyb20gJy4uL3ZveWFnZXMnO1xuaW1wb3J0IHR5cGUge1xuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgR3JpZFBvaW50LFxuICBTY3JlZW5Nb2RlLFxuICBUb2FzdE1lc3NhZ2UsXG4gIFVwZ3JhZGVLZXksXG4gIFVwZ3JhZGVMZXZlbHMsXG4gIFZveWFnZURlZixcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgR3JpZExheW91dCB7XG4gIGRlc2tYOiBudW1iZXI7XG4gIGRlc2tZOiBudW1iZXI7XG4gIGRlc2tXOiBudW1iZXI7XG4gIGRlc2tIOiBudW1iZXI7XG4gIG9yaWdpblg6IG51bWJlcjsgLy8gcGl4ZWwgeCBvZiAoMCwgMClcbiAgb3JpZ2luWTogbnVtYmVyOyAvLyBwaXhlbCB5IG9mICgwLCAwKVxuICBjZWxsU2l6ZTogbnVtYmVyO1xuICBncmlkU3BhbjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3F1YWxsQ2xvdWQge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgZ3g6IG51bWJlcjtcbiAgZ3k6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgYmFzZVNjYWxlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBXYWtlRG90IHtcbiAgeDogbnVtYmVyO1xuICB5OiBudW1iZXI7XG4gIGxpZmU6IG51bWJlcjtcbiAgbWF4TGlmZTogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIFJpcHBsZVJpbmcge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIG1heFJhZGl1czogbnVtYmVyO1xuICBhbHBoYTogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgU3BpblJvc2Uge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgZ3g6IG51bWJlcjtcbiAgZ3k6IG51bWJlcjtcbiAgYWdlOiBudW1iZXI7XG4gIGJ1cnN0RHVyYXRpb246IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZsb2F0aW5nTGFiZWwge1xuICB0ZXh0OiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgdnk6IG51bWJlcjtcbiAgYWdlOiBudW1iZXI7XG4gIG1heEFnZTogbnVtYmVyO1xufVxuXG5leHBvcnQgY2xhc3MgQ2hhcnRTY2VuZSBleHRlbmRzIFBoYXNlci5TY2VuZSB7XG4gIHB1YmxpYyByZWFkb25seSBidXMgPSBuZXcgRXZlbnRFbWl0dGVyKCk7XG5cbiAgcHJpdmF0ZSBzY3JlZW5Nb2RlOiBTY3JlZW5Nb2RlID0gJ3RpdGxlJztcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgc2FsdmFnZSA9IDA7XG4gIHByaXZhdGUgbGl2ZXMgPSAzO1xuICBwcml2YXRlIG1heExpdmVzID0gMztcbiAgcHJpdmF0ZSB2b3lhZ2VJbmRleCA9IDA7XG4gIHByaXZhdGUgY3VycmVudFZveWFnZTogVm95YWdlRGVmID0gZ2V0Vm95YWdlKDApO1xuICBwcml2YXRlIHBsb3R0ZWRQb2ludHM6IEdyaWRQb2ludFtdID0gW107XG4gIHByaXZhdGUgY3Vyc29yOiBHcmlkUG9pbnQgPSB7IHg6IDAsIHk6IDAgfTtcbiAgcHJpdmF0ZSBpc2xhbmRzQ2hhcnRlZCA9IDA7XG4gIHByaXZhdGUgYXR0ZW1wdHMgPSAwO1xuICBwcml2YXRlIGNvcnJlY3RQbG90cyA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSB1cGdyYWRlczogVXBncmFkZUxldmVscyA9IHsgc3B5Z2xhc3M6IDAsIGh1bGw6IDAsIHNhaWxzOiAwIH07XG5cbiAgLy8gTGF5b3V0XG4gIHByaXZhdGUgbGF5b3V0OiBHcmlkTGF5b3V0ID0ge1xuICAgIGRlc2tYOiAyMCxcbiAgICBkZXNrWTogNjAsXG4gICAgZGVza1c6IDYwMCxcbiAgICBkZXNrSDogNjAwLFxuICAgIG9yaWdpblg6IDkwLFxuICAgIG9yaWdpblk6IDU5MCxcbiAgICBjZWxsU2l6ZTogNDgsXG4gICAgZ3JpZFNwYW46IDQ4MCxcbiAgfTtcblxuICAvLyBEaXNwbGF5IG9iamVjdHNcbiAgcHJpdmF0ZSBiZ0ltYWdlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGRlc2tHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBpc2xhbmRHcmFwaGljcyE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBncmlkR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgcGF0aEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGZ4R3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgZGVjb3JDb21wYXNzITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIHNjaG9vbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuXG4gIHByaXZhdGUgYXhpc0xhYmVsczogUGhhc2VyLkdhbWVPYmplY3RzLlRleHRbXSA9IFtdO1xuICBwcml2YXRlIGF4aXNUaXRsZXM6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0W10gPSBbXTtcbiAgcHJpdmF0ZSBwYXRoQ2FsbG91dFghOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBwYXRoQ2FsbG91dFkhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBpc2xhbmRCYW5uZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcblxuICBwcml2YXRlIGJ1b3lTcHJpdGVzOiB7IHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlOyBneDogbnVtYmVyOyBneTogbnVtYmVyIH1bXSA9IFtdO1xuICBwcml2YXRlIHNwaW5Sb3NlczogU3BpblJvc2VbXSA9IFtdO1xuICBwcml2YXRlIHNob2FsU3ByaXRlczogeyBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTsgZ3g6IG51bWJlcjsgZ3k6IG51bWJlciB9W10gPSBbXTtcbiAgcHJpdmF0ZSByZWxpY1Nwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgc3F1YWxsQ2xvdWRzOiBTcXVhbGxDbG91ZFtdID0gW107XG4gIHByaXZhdGUgd2FrZURvdHM6IFdha2VEb3RbXSA9IFtdO1xuICBwcml2YXRlIHJpcHBsZXM6IFJpcHBsZVJpbmdbXSA9IFtdO1xuICBwcml2YXRlIGZsb2F0aW5nTGFiZWxzOiBGbG9hdGluZ0xhYmVsW10gPSBbXTtcblxuICAvLyBTY2hvb25lciBtb3ZlbWVudCAoaW4gZ3JpZCBjb29yZGluYXRlcyBmb3IgY2xlYW4gcmVzaXplIGluZGVwZW5kZW5jZSEpXG4gIHByaXZhdGUgc2hpcEdyaWRYID0gMDtcbiAgcHJpdmF0ZSBzaGlwR3JpZFkgPSAwO1xuICBwcml2YXRlIHNoaXBBbmdsZSA9IDA7IC8vIHJhZGlhbnMsIDAgPSBFYXN0IChyaWdodClcbiAgcHJpdmF0ZSBzYWlsaW5nV2F5cG9pbnRzOiBHcmlkUG9pbnRbXSA9IFtdO1xuICBwcml2YXRlIGlzU2FpbGluZyA9IGZhbHNlO1xuICBwcml2YXRlIHBlbmRpbmdBcnJpdmFsQ2FsbGJhY2s6ICgoKSA9PiB2b2lkKSB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIHdha2VFbWl0VGltZXIgPSAwO1xuICBwcml2YXRlIGJvYlRpbWUgPSAwO1xuICBwcml2YXRlIHRpdGxlQ3J1aXNlQW5nbGUgPSAwO1xuXG4gIC8vIElucHV0IC8gR2FtZXBhZFxuICBwcml2YXRlIGtleUNvb2xkb3duID0gMDtcbiAgcHJpdmF0ZSBnYW1lcGFkRHJvcExhdGNoID0gZmFsc2U7XG4gIHByaXZhdGUgY3Vyc29ycz86IFBoYXNlci5UeXBlcy5JbnB1dC5LZXlib2FyZC5DdXJzb3JLZXlzO1xuICBwcml2YXRlIGtleVc/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleUE/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVM/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleUQ/OiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICBwcml2YXRlIGtleVNwYWNlPzogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgcHJpdmF0ZSBrZXlFbnRlcj86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5Uj86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIHByaXZhdGUga2V5TT86IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG5cbiAgcHJpdmF0ZSBfaXNSZWFkeSA9IGZhbHNlO1xuICBwcml2YXRlIF92b3lhZ2VSZXZlYWxUaW1lciA9IDA7XG4gIHByaXZhdGUgX3ZveWFnZVJldmVhbFBlbmRpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBfZGFtYWdlRmxhc2hUaW1lciA9IDA7XG5cbiAgY29uc3RydWN0b3IoKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdDaGFydFNjZW5lJyB9KTtcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdwYXJjaG1lbnRfc2VhJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9wYXJjaG1lbnRfc2VhLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc2Nob29uZXInLCAnYXNzZXRzL3Nwcml0ZXMvc2Nob29uZXIucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjb21wYXNzX3Jvc2UnLCAnYXNzZXRzL3Nwcml0ZXMvY29tcGFzc19yb3NlLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc29uYXJfYnVveScsICdhc3NldHMvc3ByaXRlcy9zb25hcl9idW95LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgncm9ja3lfc2hvYWxzJywgJ2Fzc2V0cy9zcHJpdGVzL3JvY2t5X3Nob2Fscy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ3RyZWFzdXJlX3JlbGljJywgJ2Fzc2V0cy9zcHJpdGVzL3RyZWFzdXJlX3JlbGljLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnc3F1YWxsX2Nsb3VkJywgJ2Fzc2V0cy9zcHJpdGVzL3NxdWFsbF9jbG91ZC5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBzaW5nbGV0b24gc3RhdGUgY2xlYW5seVxuICAgIHRoaXMuc2NyZWVuTW9kZSA9ICd0aXRsZSc7XG4gICAgdGhpcy5zY29yZSA9IDA7XG4gICAgdGhpcy5zYWx2YWdlID0gMDtcbiAgICB0aGlzLmxpdmVzID0gMztcbiAgICB0aGlzLm1heExpdmVzID0gMztcbiAgICB0aGlzLnZveWFnZUluZGV4ID0gMDtcbiAgICB0aGlzLmN1cnJlbnRWb3lhZ2UgPSBnZXRWb3lhZ2UoMCk7XG4gICAgdGhpcy5wbG90dGVkUG9pbnRzID0gW107XG4gICAgdGhpcy5jdXJzb3IgPSB7IHg6IDAsIHk6IDAgfTtcbiAgICB0aGlzLmlzbGFuZHNDaGFydGVkID0gMDtcbiAgICB0aGlzLmF0dGVtcHRzID0gMDtcbiAgICB0aGlzLmNvcnJlY3RQbG90cyA9IDA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMudXBncmFkZXMgPSB7IHNweWdsYXNzOiAwLCBodWxsOiAwLCBzYWlsczogMCB9O1xuICAgIHRoaXMuc2hpcEdyaWRYID0gMDtcbiAgICB0aGlzLnNoaXBHcmlkWSA9IDA7XG4gICAgdGhpcy5zaGlwQW5nbGUgPSAwO1xuICAgIHRoaXMuc2FpbGluZ1dheXBvaW50cyA9IFtdO1xuICAgIHRoaXMuaXNTYWlsaW5nID0gZmFsc2U7XG4gICAgdGhpcy5wZW5kaW5nQXJyaXZhbENhbGxiYWNrID0gbnVsbDtcbiAgICB0aGlzLl92b3lhZ2VSZXZlYWxQZW5kaW5nID0gZmFsc2U7XG4gICAgdGhpcy5fdm95YWdlUmV2ZWFsVGltZXIgPSAwO1xuICAgIHRoaXMuX2RhbWFnZUZsYXNoVGltZXIgPSAwO1xuXG4gICAgdGhpcy5heGlzTGFiZWxzID0gW107XG4gICAgdGhpcy5heGlzVGl0bGVzID0gW107XG4gICAgdGhpcy5idW95U3ByaXRlcyA9IFtdO1xuICAgIHRoaXMuc3BpblJvc2VzID0gW107XG4gICAgdGhpcy5zaG9hbFNwcml0ZXMgPSBbXTtcbiAgICB0aGlzLnJlbGljU3ByaXRlID0gbnVsbDtcbiAgICB0aGlzLnNxdWFsbENsb3VkcyA9IFtdO1xuICAgIHRoaXMud2FrZURvdHMgPSBbXTtcbiAgICB0aGlzLnJpcHBsZXMgPSBbXTtcbiAgICB0aGlzLmZsb2F0aW5nTGFiZWxzID0gW107XG5cbiAgICAvLyBCYWNrZ3JvdW5kIHBhcmNobWVudCBzZWFcbiAgICB0aGlzLmJnSW1hZ2UgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAncGFyY2htZW50X3NlYScpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMCk7XG5cbiAgICAvLyBCcmFzcyBkZXNrIGZyYW1lICYgZ3JpZCBsYXllcnNcbiAgICB0aGlzLmRlc2tHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5pc2xhbmRHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoNCk7XG4gICAgdGhpcy5ncmlkR3JhcGhpY3MgPSB0aGlzLmFkZC5ncmFwaGljcygpLnNldERlcHRoKDYpO1xuICAgIHRoaXMucGF0aEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxMik7XG4gICAgdGhpcy5meEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgxNCk7XG5cbiAgICAvLyBEZWNvcmF0aXZlIGNvcm5lciBjb21wYXNzIHJvc2Ugb24gdGhlIHBhcmNobWVudCBjaGFydFxuICAgIHRoaXMuZGVjb3JDb21wYXNzID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAwLCAnY29tcGFzc19yb3NlJylcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0QWxwaGEoMC4yOClcbiAgICAgIC5zZXREZXB0aCgzKTtcblxuICAgIC8vIER5bmFtaWMgcGF0aCBjYWxsb3V0c1xuICAgIGNvbnN0IGNhbGxvdXRTdHlsZTogUGhhc2VyLlR5cGVzLkdhbWVPYmplY3RzLlRleHQuVGV4dFN0eWxlID0ge1xuICAgICAgZm9udEZhbWlseTogJ1NwYWNlTW9ubywgbW9ub3NwYWNlJyxcbiAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgIGNvbG9yOiAnI2ZmZjZlMCcsXG4gICAgICBiYWNrZ3JvdW5kQ29sb3I6ICdyZ2JhKDIwLCAzNCwgNDIsIDAuODgpJyxcbiAgICAgIHBhZGRpbmc6IHsgbGVmdDogNSwgcmlnaHQ6IDUsIHRvcDogMiwgYm90dG9tOiAyIH0sXG4gICAgfTtcbiAgICB0aGlzLnBhdGhDYWxsb3V0WCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgJycsIGNhbGxvdXRTdHlsZSkuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxNikuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgdGhpcy5wYXRoQ2FsbG91dFkgPSB0aGlzLmFkZC50ZXh0KDAsIDAsICcnLCBjYWxsb3V0U3R5bGUpLnNldE9yaWdpbigwLjUsIDAuNSkuc2V0RGVwdGgoMTYpLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5pc2xhbmRCYW5uZXIgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJycsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjBweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmOWU3YjInLFxuICAgICAgICBzdHJva2U6ICcjMTYyNDJiJyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA1LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjQpXG4gICAgICAuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyBTdXJ2ZXkgU2Nob29uZXJcbiAgICB0aGlzLnNjaG9vbmVyID0gdGhpcy5hZGQuaW1hZ2UoMCwgMCwgJ3NjaG9vbmVyJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgxOCk7XG5cbiAgICAvLyBCdWlsZCBheGlzIGxhYmVscyAwLi5HUklEX01BWFxuICAgIHRoaXMuY3JlYXRlQXhpc0xhYmVscygpO1xuXG4gICAgLy8gSW5wdXQgc2V0dXBcbiAgICB0aGlzLnNldHVwSW5wdXRzKCk7XG5cbiAgICAvLyBDb21wdXRlIGluaXRpYWwgbGF5b3V0ICYgZHJhd1xuICAgIHRoaXMuaGFuZGxlUmVzaXplKHRoaXMuc2NhbGUud2lkdGgsIHRoaXMuc2NhbGUuaGVpZ2h0KTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uU2NhbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuZXZlbnRzLm9uY2UoJ3NodXRkb3duJywgdGhpcy5vblNodXRkb3duLCB0aGlzKTtcblxuICAgIHRoaXMuX2lzUmVhZHkgPSB0cnVlO1xuICAgIHRoaXMuYnVzLmVtaXQoJ3JlYWR5Jyk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgb25TY2FsZVJlc2l6ZShnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSk6IHZvaWQge1xuICAgIHRoaXMuaGFuZGxlUmVzaXplKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICB9XG5cbiAgcHJpdmF0ZSBvblNodXRkb3duKCk6IHZvaWQge1xuICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uU2NhbGVSZXNpemUsIHRoaXMpO1xuICAgIHRoaXMuaW5wdXQub2ZmKCdwb2ludGVyZG93bicsIHRoaXMub25Qb2ludGVyRG93biwgdGhpcyk7XG4gIH1cblxuICBwcml2YXRlIGNyZWF0ZUF4aXNMYWJlbHMoKTogdm9pZCB7XG4gICAgY29uc3QgbnVtU3R5bGU6IFBoYXNlci5UeXBlcy5HYW1lT2JqZWN0cy5UZXh0LlRleHRTdHlsZSA9IHtcbiAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICBjb2xvcjogJyMyYjFkMTInLFxuICAgIH07XG4gICAgLy8gMS4uMTAgb24gWC1heGlzICgxMCBsYWJlbHMpIGFuZCAxLi4xMCBvbiBZLWF4aXMgKDEwIGxhYmVscykgLT4gb3JpZ2luIGxhYmVsZWQgYXMgKDAsMClcbiAgICBmb3IgKGxldCBpID0gMTsgaSA8PSBHUklEX01BWDsgaSsrKSB7XG4gICAgICBjb25zdCB0eCA9IHRoaXMuYWRkLnRleHQoMCwgMCwgYCR7aX1gLCBudW1TdHlsZSkuc2V0T3JpZ2luKDAuNSwgMCkuc2V0RGVwdGgoOSk7XG4gICAgICB0eC5zZXREYXRhKCdheGlzJywgJ3gnKTtcbiAgICAgIHR4LnNldERhdGEoJ3ZhbCcsIGkpO1xuICAgICAgdGhpcy5heGlzTGFiZWxzLnB1c2godHgpO1xuICAgIH1cbiAgICBmb3IgKGxldCBqID0gMTsgaiA8PSBHUklEX01BWDsgaisrKSB7XG4gICAgICBjb25zdCB0eSA9IHRoaXMuYWRkLnRleHQoMCwgMCwgYCR7an1gLCBudW1TdHlsZSkuc2V0T3JpZ2luKDEsIDAuNSkuc2V0RGVwdGgoOSk7XG4gICAgICB0eS5zZXREYXRhKCdheGlzJywgJ3knKTtcbiAgICAgIHR5LnNldERhdGEoJ3ZhbCcsIGopO1xuICAgICAgdGhpcy5heGlzTGFiZWxzLnB1c2godHkpO1xuICAgIH1cblxuICAgIGNvbnN0IHhUaXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnWCBcdTAwQjcgRUFTVCBcdTIxOTInLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM5YzU0MDYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwKVxuICAgICAgLnNldERlcHRoKDkpO1xuICAgIGNvbnN0IHlUaXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnXHUyMTkxIFkgXHUwMEI3IE5PUlRIJywge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzEycHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjMTE2OTYxJyxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAsIDAuNSlcbiAgICAgIC5zZXREZXB0aCg5KTtcbiAgICBjb25zdCBvcmlnaW5UaXRsZSA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgwLCAwLCAnKDAsMCknLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyM1YTNhMTgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMSwgMClcbiAgICAgIC5zZXREZXB0aCg5KTtcblxuICAgIHRoaXMuYXhpc1RpdGxlcy5wdXNoKHhUaXRsZSwgeVRpdGxlLCBvcmlnaW5UaXRsZSk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwSW5wdXRzKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmN1cnNvcnMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICAgIHRoaXMua2V5VyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5XKTtcbiAgICAgIHRoaXMua2V5QSA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5BKTtcbiAgICAgIHRoaXMua2V5UyA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKTtcbiAgICAgIHRoaXMua2V5RCA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5EKTtcbiAgICAgIHRoaXMua2V5U3BhY2UgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuU1BBQ0UpO1xuICAgICAgdGhpcy5rZXlFbnRlciA9IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5FTlRFUik7XG4gICAgICB0aGlzLmtleVIgPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuUik7XG4gICAgICB0aGlzLmtleU0gPSB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuTSk7XG4gICAgfVxuXG4gICAgdGhpcy5pbnB1dC5vbigncG9pbnRlcmRvd24nLCB0aGlzLm9uUG9pbnRlckRvd24sIHRoaXMpO1xuICB9XG5cbiAgcHJpdmF0ZSBvblBvaW50ZXJEb3duKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKTogdm9pZCB7XG4gICAgbmF1dGljYWxBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzU2FpbGluZyB8fCB0aGlzLl92b3lhZ2VSZXZlYWxQZW5kaW5nKSByZXR1cm47XG5cbiAgICBjb25zdCBwdCA9IHRoaXMuc2NyZWVuVG9HcmlkKHBvaW50ZXIueCwgcG9pbnRlci55KTtcbiAgICBpZiAoIXB0KSByZXR1cm47XG5cbiAgICAvLyBDbGlja2luZyB0aGUgYWxyZWFkeSBzZWxlY3RlZCBpbnRlcnNlY3Rpb24gZHJvcHMgdGhlIGJ1b3kgaW1tZWRpYXRlbHkhXG4gICAgaWYgKHB0LnggPT09IHRoaXMuY3Vyc29yLnggJiYgcHQueSA9PT0gdGhpcy5jdXJzb3IueSkge1xuICAgICAgdGhpcy5kcm9wQnVveSgpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLmN1cnNvciA9IHB0O1xuICAgICAgbmF1dGljYWxBdWRpby5wbGF5KCd0aWNrX3N0ZXAnLCB7IHZvbHVtZTogMC40NSwgaml0dGVyOiAwLjA4IH0pO1xuICAgICAgdGhpcy5yZWRyYXdQYXRocygpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVJlc2l6ZSh3aWR0aDogbnVtYmVyLCBoZWlnaHQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGNvbXBhY3QgPSB3aWR0aCA8PSA5MDAgfHwgaGVpZ2h0IDw9IDQ4MDtcbiAgICBjb25zdCByaWdodFJlc2VydmUgPSBjb21wYWN0ID8gMjQ4IDogMzA4O1xuICAgIGNvbnN0IHRvcFJlc2VydmUgPSBjb21wYWN0ID8gNDggOiA2MjtcbiAgICBjb25zdCBib3R0b21SZXNlcnZlID0gY29tcGFjdCA/IDEyIDogMTY7XG4gICAgY29uc3QgbGVmdFJlc2VydmUgPSBjb21wYWN0ID8gMTAgOiAxODtcblxuICAgIGNvbnN0IGF2YWlsVyA9IE1hdGgubWF4KDI0MCwgd2lkdGggLSByaWdodFJlc2VydmUgLSBsZWZ0UmVzZXJ2ZSk7XG4gICAgY29uc3QgYXZhaWxIID0gTWF0aC5tYXgoMjIwLCBoZWlnaHQgLSB0b3BSZXNlcnZlIC0gYm90dG9tUmVzZXJ2ZSk7XG5cbiAgICAvLyBEZXNrIGZyYW1lIGJvdW5kc1xuICAgIGNvbnN0IGRlc2tXID0gTWF0aC5taW4oYXZhaWxXLCBhdmFpbEggKyA1Nik7XG4gICAgY29uc3QgZGVza0ggPSBhdmFpbEg7XG4gICAgY29uc3QgZGVza1ggPSBsZWZ0UmVzZXJ2ZSArIChhdmFpbFcgLSBkZXNrVykgKiAwLjU7XG4gICAgY29uc3QgZGVza1kgPSB0b3BSZXNlcnZlO1xuXG4gICAgLy8gSW5uZXIgbWFyZ2lucyBmb3IgYXhlcyAmIGxhYmVsc1xuICAgIGNvbnN0IHBhZExlZnQgPSBjb21wYWN0ID8gMzggOiA1NDtcbiAgICBjb25zdCBwYWRCb3R0b20gPSBjb21wYWN0ID8gMzYgOiA0ODtcbiAgICBjb25zdCBwYWRUb3AgPSBjb21wYWN0ID8gMjQgOiAzMjtcbiAgICBjb25zdCBwYWRSaWdodCA9IGNvbXBhY3QgPyAyMiA6IDMwO1xuXG4gICAgY29uc3QgdXNhYmxlVyA9IE1hdGgubWF4KDE1MCwgZGVza1cgLSBwYWRMZWZ0IC0gcGFkUmlnaHQpO1xuICAgIGNvbnN0IHVzYWJsZUggPSBNYXRoLm1heCgxNTAsIGRlc2tIIC0gcGFkVG9wIC0gcGFkQm90dG9tKTtcbiAgICBjb25zdCBncmlkU3BhbiA9IE1hdGgubWluKHVzYWJsZVcsIHVzYWJsZUgpO1xuICAgIGNvbnN0IGNlbGxTaXplID0gZ3JpZFNwYW4gLyBHUklEX01BWDtcblxuICAgIGNvbnN0IGV4dHJhWCA9ICh1c2FibGVXIC0gZ3JpZFNwYW4pICogMC41O1xuICAgIGNvbnN0IGV4dHJhWSA9ICh1c2FibGVIIC0gZ3JpZFNwYW4pICogMC41O1xuXG4gICAgdGhpcy5sYXlvdXQgPSB7XG4gICAgICBkZXNrWCxcbiAgICAgIGRlc2tZLFxuICAgICAgZGVza1csXG4gICAgICBkZXNrSCxcbiAgICAgIG9yaWdpblg6IGRlc2tYICsgcGFkTGVmdCArIGV4dHJhWCxcbiAgICAgIG9yaWdpblk6IGRlc2tZICsgcGFkVG9wICsgZXh0cmFZICsgZ3JpZFNwYW4sXG4gICAgICBjZWxsU2l6ZSxcbiAgICAgIGdyaWRTcGFuLFxuICAgIH07XG5cbiAgICAvLyBTY2FsZSBwYXJjaG1lbnQgYmFja2dyb3VuZCB0byBjb3ZlciBmdWxsIHZpZXdwb3J0XG4gICAgaWYgKHRoaXMuYmdJbWFnZSkge1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFBvc2l0aW9uKHdpZHRoICogMC41LCBoZWlnaHQgKiAwLjUpO1xuICAgICAgY29uc3Qgc2NhbGVYID0gd2lkdGggLyB0aGlzLmJnSW1hZ2Uud2lkdGg7XG4gICAgICBjb25zdCBzY2FsZVkgPSBoZWlnaHQgLyB0aGlzLmJnSW1hZ2UuaGVpZ2h0O1xuICAgICAgdGhpcy5iZ0ltYWdlLnNldFNjYWxlKE1hdGgubWF4KHNjYWxlWCwgc2NhbGVZKSk7XG4gICAgfVxuXG4gICAgLy8gUG9zaXRpb24gZGVjb3JhdGl2ZSBjb21wYXNzIHJvc2UgaW4gdXBwZXItcmlnaHQgcXVhZHJhbnQgb2YgY2hhcnRcbiAgICBpZiAodGhpcy5kZWNvckNvbXBhc3MpIHtcbiAgICAgIGNvbnN0IGNQb3MgPSB0aGlzLmdyaWRUb1NjcmVlbig4LjcsIDguNyk7XG4gICAgICB0aGlzLmRlY29yQ29tcGFzcy5zZXRQb3NpdGlvbihjUG9zLngsIGNQb3MueSk7XG4gICAgICB0aGlzLmRlY29yQ29tcGFzcy5zZXRTY2FsZSgoY2VsbFNpemUgKiAyLjMpIC8gMjU2KTtcbiAgICB9XG5cbiAgICB0aGlzLmRyYXdEZXNrQW5kR3JpZChjb21wYWN0KTtcbiAgICB0aGlzLnJlcG9zaXRpb25FbnRpdGllcygpO1xuICAgIHRoaXMucmVkcmF3SXNsYW5kQW5kUm91dGVzKCk7XG4gICAgdGhpcy5yZWRyYXdQYXRocygpO1xuICB9XG5cbiAgcHVibGljIGdyaWRUb1NjcmVlbihneDogbnVtYmVyLCBneTogbnVtYmVyKTogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHtcbiAgICByZXR1cm4ge1xuICAgICAgeDogdGhpcy5sYXlvdXQub3JpZ2luWCArIGd4ICogdGhpcy5sYXlvdXQuY2VsbFNpemUsXG4gICAgICB5OiB0aGlzLmxheW91dC5vcmlnaW5ZIC0gZ3kgKiB0aGlzLmxheW91dC5jZWxsU2l6ZSxcbiAgICB9O1xuICB9XG5cbiAgcHJpdmF0ZSBzY3JlZW5Ub0dyaWQoc3g6IG51bWJlciwgc3k6IG51bWJlcik6IEdyaWRQb2ludCB8IG51bGwge1xuICAgIGNvbnN0IHsgb3JpZ2luWCwgb3JpZ2luWSwgY2VsbFNpemUgfSA9IHRoaXMubGF5b3V0O1xuICAgIGNvbnN0IGd4ID0gTWF0aC5yb3VuZCgoc3ggLSBvcmlnaW5YKSAvIGNlbGxTaXplKTtcbiAgICBjb25zdCBneSA9IE1hdGgucm91bmQoKG9yaWdpblkgLSBzeSkgLyBjZWxsU2l6ZSk7XG4gICAgaWYgKGd4IDwgMCB8fCBneCA+IEdSSURfTUFYIHx8IGd5IDwgMCB8fCBneSA+IEdSSURfTUFYKSByZXR1cm4gbnVsbDtcbiAgICAvLyBDaGVjayB0b2xlcmFuY2Ugd2l0aGluIDAuNjUgY2VsbHMgb2YgZ3JpZCBib3VuZHNcbiAgICBjb25zdCBzbmFwID0gdGhpcy5ncmlkVG9TY3JlZW4oZ3gsIGd5KTtcbiAgICBpZiAoTWF0aC5oeXBvdChzeCAtIHNuYXAueCwgc3kgLSBzbmFwLnkpID4gY2VsbFNpemUgKiAwLjcyKSByZXR1cm4gbnVsbDtcbiAgICByZXR1cm4geyB4OiBneCwgeTogZ3kgfTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Rlc2tBbmRHcmlkKGNvbXBhY3Q6IGJvb2xlYW4pOiB2b2lkIHtcbiAgICBjb25zdCB7IGRlc2tYLCBkZXNrWSwgZGVza1csIGRlc2tILCBvcmlnaW5YLCBvcmlnaW5ZLCBjZWxsU2l6ZSwgZ3JpZFNwYW4gfSA9IHRoaXMubGF5b3V0O1xuXG4gICAgLy8gMS4gQnJhc3MgUmFkYXIgRGVzayBGcmFtZVxuICAgIHRoaXMuZGVza0dyYXBoaWNzLmNsZWFyKCk7XG4gICAgLy8gT3V0ZXIgZGFyayBtYWhvZ2FueS9zbGF0ZSBiZXplbFxuICAgIHRoaXMuZGVza0dyYXBoaWNzLmZpbGxTdHlsZSgweDE2MjQyYiwgMC45Mik7XG4gICAgdGhpcy5kZXNrR3JhcGhpY3MuZmlsbFJvdW5kZWRSZWN0KGRlc2tYIC0gNiwgZGVza1kgLSA2LCBkZXNrVyArIDEyLCBkZXNrSCArIDEyLCAxNCk7XG4gICAgLy8gV2FybSBwYXJjaG1lbnQgY2hhcnQgc3VyZmFjZSBpbnNldFxuICAgIHRoaXMuZGVza0dyYXBoaWNzLmZpbGxTdHlsZSgweGY1ZTljZiwgMC44Nik7XG4gICAgdGhpcy5kZXNrR3JhcGhpY3MuZmlsbFJvdW5kZWRSZWN0KGRlc2tYICsgNCwgZGVza1kgKyA0LCBkZXNrVyAtIDgsIGRlc2tIIC0gOCwgOSk7XG4gICAgLy8gT3V0ZXIgYnJhc3MgcmltXG4gICAgdGhpcy5kZXNrR3JhcGhpY3MubGluZVN0eWxlKDQsIDB4ZDRhNjRhLCAxKTtcbiAgICB0aGlzLmRlc2tHcmFwaGljcy5zdHJva2VSb3VuZGVkUmVjdChkZXNrWCwgZGVza1ksIGRlc2tXLCBkZXNrSCwgMTEpO1xuICAgIC8vIElubmVyIGVuZ3JhdmVkIGJyYXNzIGZpbGlncmVlIGJvcmRlclxuICAgIHRoaXMuZGVza0dyYXBoaWNzLmxpbmVTdHlsZSgxLjUsIDB4OGM2NTIyLCAwLjg1KTtcbiAgICB0aGlzLmRlc2tHcmFwaGljcy5zdHJva2VSb3VuZGVkUmVjdChkZXNrWCArIDcsIGRlc2tZICsgNywgZGVza1cgLSAxNCwgZGVza0ggLSAxNCwgNyk7XG5cbiAgICAvLyBDb3JuZXIgYnJhc3Mgcml2ZXRzXG4gICAgY29uc3Qgcml2ZXRzID0gW1xuICAgICAgW2Rlc2tYICsgMTIsIGRlc2tZICsgMTJdLFxuICAgICAgW2Rlc2tYICsgZGVza1cgLSAxMiwgZGVza1kgKyAxMl0sXG4gICAgICBbZGVza1ggKyAxMiwgZGVza1kgKyBkZXNrSCAtIDEyXSxcbiAgICAgIFtkZXNrWCArIGRlc2tXIC0gMTIsIGRlc2tZICsgZGVza0ggLSAxMl0sXG4gICAgXTtcbiAgICBmb3IgKGNvbnN0IFtyeCwgcnldIG9mIHJpdmV0cykge1xuICAgICAgdGhpcy5kZXNrR3JhcGhpY3MuZmlsbFN0eWxlKDB4ZjJjZjc4LCAxKTtcbiAgICAgIHRoaXMuZGVza0dyYXBoaWNzLmZpbGxDaXJjbGUocngsIHJ5LCAzLjUpO1xuICAgICAgdGhpcy5kZXNrR3JhcGhpY3MubGluZVN0eWxlKDEsIDB4NmU0YzE0LCAxKTtcbiAgICAgIHRoaXMuZGVza0dyYXBoaWNzLnN0cm9rZUNpcmNsZShyeCwgcnksIDMuNSk7XG4gICAgfVxuXG4gICAgLy8gMi4gUXVhZHJhbnQtSSBHcmlkXG4gICAgdGhpcy5ncmlkR3JhcGhpY3MuY2xlYXIoKTtcbiAgICAvLyBTdWJ0bGUgb2NlYW4tcGFyY2htZW50IHRpbnQgaW5zaWRlIHRoZSBncmlkIHNxdWFyZVxuICAgIHRoaXMuZ3JpZEdyYXBoaWNzLmZpbGxTdHlsZSgweGNjZTJkZiwgMC4zNCk7XG4gICAgdGhpcy5ncmlkR3JhcGhpY3MuZmlsbFJlY3Qob3JpZ2luWCwgb3JpZ2luWSAtIGdyaWRTcGFuLCBncmlkU3BhbiwgZ3JpZFNwYW4pO1xuXG4gICAgLy8gTWlub3IgZ3JpZCBsaW5lc1xuICAgIGZvciAobGV0IGkgPSAxOyBpIDw9IEdSSURfTUFYOyBpKyspIHtcbiAgICAgIGNvbnN0IG1ham9yID0gaSAlIDUgPT09IDA7XG4gICAgICBjb25zdCBneCA9IG9yaWdpblggKyBpICogY2VsbFNpemU7XG4gICAgICBjb25zdCBneSA9IG9yaWdpblkgLSBpICogY2VsbFNpemU7XG4gICAgICB0aGlzLmdyaWRHcmFwaGljcy5saW5lU3R5bGUobWFqb3IgPyAxLjUgOiAxLCAweDRmM2QyOCwgbWFqb3IgPyAwLjM4IDogMC4yMik7XG4gICAgICB0aGlzLmdyaWRHcmFwaGljcy5saW5lQmV0d2VlbihneCwgb3JpZ2luWSwgZ3gsIG9yaWdpblkgLSBncmlkU3Bhbik7XG4gICAgICB0aGlzLmdyaWRHcmFwaGljcy5saW5lQmV0d2VlbihvcmlnaW5YLCBneSwgb3JpZ2luWCArIGdyaWRTcGFuLCBneSk7XG4gICAgfVxuXG4gICAgLy8gU3VidGxlIGludGVyc2VjdGlvbiBkb3RzIGZvciBjcmlzcCB0YWN0aWxlIGNsaWNrIHRhcmdldHNcbiAgICB0aGlzLmdyaWRHcmFwaGljcy5maWxsU3R5bGUoMHg0ZjNkMjgsIDAuMyk7XG4gICAgZm9yIChsZXQgaXggPSAwOyBpeCA8PSBHUklEX01BWDsgaXgrKykge1xuICAgICAgZm9yIChsZXQgaXkgPSAwOyBpeSA8PSBHUklEX01BWDsgaXkrKykge1xuICAgICAgICBjb25zdCBwID0gdGhpcy5ncmlkVG9TY3JlZW4oaXgsIGl5KTtcbiAgICAgICAgdGhpcy5ncmlkR3JhcGhpY3MuZmlsbENpcmNsZShwLngsIHAueSwgMS44KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBCb2xkIFgtQXhpcyAoQW1iZXItR29sZCwgRWFzdClcbiAgICB0aGlzLmdyaWRHcmFwaGljcy5saW5lU3R5bGUoMy41LCAweGM3NzcxMiwgMSk7XG4gICAgdGhpcy5ncmlkR3JhcGhpY3MubGluZUJldHdlZW4ob3JpZ2luWCwgb3JpZ2luWSwgb3JpZ2luWCArIGdyaWRTcGFuICsgMTAsIG9yaWdpblkpO1xuICAgIC8vIEFycm93aGVhZCBFYXN0XG4gICAgdGhpcy5ncmlkR3JhcGhpY3MuZmlsbFN0eWxlKDB4Yzc3NzEyLCAxKTtcbiAgICB0aGlzLmdyaWRHcmFwaGljcy5maWxsVHJpYW5nbGUoXG4gICAgICBvcmlnaW5YICsgZ3JpZFNwYW4gKyAxNCxcbiAgICAgIG9yaWdpblksXG4gICAgICBvcmlnaW5YICsgZ3JpZFNwYW4gKyA1LFxuICAgICAgb3JpZ2luWSAtIDUsXG4gICAgICBvcmlnaW5YICsgZ3JpZFNwYW4gKyA1LFxuICAgICAgb3JpZ2luWSArIDUsXG4gICAgKTtcblxuICAgIC8vIEJvbGQgWS1BeGlzIChQcnVzc2lhbiBUZWFsLCBOb3J0aClcbiAgICB0aGlzLmdyaWRHcmFwaGljcy5saW5lU3R5bGUoMy41LCAweDE2Nzg2ZiwgMSk7XG4gICAgdGhpcy5ncmlkR3JhcGhpY3MubGluZUJldHdlZW4ob3JpZ2luWCwgb3JpZ2luWSwgb3JpZ2luWCwgb3JpZ2luWSAtIGdyaWRTcGFuIC0gMTApO1xuICAgIC8vIEFycm93aGVhZCBOb3J0aFxuICAgIHRoaXMuZ3JpZEdyYXBoaWNzLmZpbGxTdHlsZSgweDE2Nzg2ZiwgMSk7XG4gICAgdGhpcy5ncmlkR3JhcGhpY3MuZmlsbFRyaWFuZ2xlKFxuICAgICAgb3JpZ2luWCxcbiAgICAgIG9yaWdpblkgLSBncmlkU3BhbiAtIDE0LFxuICAgICAgb3JpZ2luWCAtIDUsXG4gICAgICBvcmlnaW5ZIC0gZ3JpZFNwYW4gLSA1LFxuICAgICAgb3JpZ2luWCArIDUsXG4gICAgICBvcmlnaW5ZIC0gZ3JpZFNwYW4gLSA1LFxuICAgICk7XG5cbiAgICAvLyBPcmlnaW4gQnJhc3MgUmluZ1xuICAgIHRoaXMuZ3JpZEdyYXBoaWNzLmZpbGxTdHlsZSgweGQ0YTY0YSwgMSk7XG4gICAgdGhpcy5ncmlkR3JhcGhpY3MuZmlsbENpcmNsZShvcmlnaW5YLCBvcmlnaW5ZLCA0LjUpO1xuICAgIHRoaXMuZ3JpZEdyYXBoaWNzLmxpbmVTdHlsZSgxLjUsIDB4MmIxZDEyLCAxKTtcbiAgICB0aGlzLmdyaWRHcmFwaGljcy5zdHJva2VDaXJjbGUob3JpZ2luWCwgb3JpZ2luWSwgNC41KTtcblxuICAgIC8vIFJlcG9zaXRpb24gYXhpcyBudW1iZXIgbGFiZWxzXG4gICAgY29uc3QgZm9udFNpemUgPSBjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnO1xuICAgIGZvciAoY29uc3QgbGFiZWwgb2YgdGhpcy5heGlzTGFiZWxzKSB7XG4gICAgICBsYWJlbC5zZXRGb250U2l6ZShmb250U2l6ZSk7XG4gICAgICBjb25zdCBheGlzID0gbGFiZWwuZ2V0RGF0YSgnYXhpcycpIGFzICd4JyB8ICd5JztcbiAgICAgIGNvbnN0IHZhbCA9IGxhYmVsLmdldERhdGEoJ3ZhbCcpIGFzIG51bWJlcjtcbiAgICAgIGlmIChheGlzID09PSAneCcpIHtcbiAgICAgICAgY29uc3QgcCA9IHRoaXMuZ3JpZFRvU2NyZWVuKHZhbCwgMCk7XG4gICAgICAgIGxhYmVsLnNldFBvc2l0aW9uKHAueCwgcC55ICsgKGNvbXBhY3QgPyA2IDogOCkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgY29uc3QgcCA9IHRoaXMuZ3JpZFRvU2NyZWVuKDAsIHZhbCk7XG4gICAgICAgIGxhYmVsLnNldFBvc2l0aW9uKHAueCAtIChjb21wYWN0ID8gNyA6IDEwKSwgcC55KTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBBeGlzIFRpdGxlc1xuICAgIGNvbnN0IFt4VGl0bGUsIHlUaXRsZSwgb3JpZ2luVGl0bGVdID0gdGhpcy5heGlzVGl0bGVzO1xuICAgIGlmICh4VGl0bGUgJiYgeVRpdGxlICYmIG9yaWdpblRpdGxlKSB7XG4gICAgICBjb25zdCB0aXRsZVNpemUgPSBjb21wYWN0ID8gJzEwcHgnIDogJzEycHgnO1xuICAgICAgeFRpdGxlLnNldEZvbnRTaXplKHRpdGxlU2l6ZSk7XG4gICAgICB5VGl0bGUuc2V0Rm9udFNpemUodGl0bGVTaXplKTtcbiAgICAgIG9yaWdpblRpdGxlLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnOXB4JyA6ICcxMXB4Jyk7XG4gICAgICB4VGl0bGUuc2V0UG9zaXRpb24ob3JpZ2luWCArIGdyaWRTcGFuICogMC41LCBvcmlnaW5ZICsgKGNvbXBhY3QgPyAyMSA6IDI3KSk7XG4gICAgICB5VGl0bGUuc2V0UG9zaXRpb24ob3JpZ2luWCArIDgsIG9yaWdpblkgLSBncmlkU3BhbiAtIChjb21wYWN0ID8gMTQgOiAxNykpO1xuICAgICAgb3JpZ2luVGl0bGUuc2V0UG9zaXRpb24ob3JpZ2luWCAtIDYsIG9yaWdpblkgKyAoY29tcGFjdCA/IDYgOiA4KSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZXBvc2l0aW9uRW50aXRpZXMoKTogdm9pZCB7XG4gICAgY29uc3QgeyBjZWxsU2l6ZSB9ID0gdGhpcy5sYXlvdXQ7XG5cbiAgICAvLyBTY2hvb25lciBzY2FsZSAofjEuMDUgY2VsbHMgd2lkZSlcbiAgICBjb25zdCBzaGlwUG9zID0gdGhpcy5ncmlkVG9TY3JlZW4odGhpcy5zaGlwR3JpZFgsIHRoaXMuc2hpcEdyaWRZKTtcbiAgICB0aGlzLnNjaG9vbmVyLnNldFBvc2l0aW9uKHNoaXBQb3MueCwgc2hpcFBvcy55KTtcbiAgICB0aGlzLnNjaG9vbmVyLnNldFNjYWxlKChjZWxsU2l6ZSAqIDEuMTIpIC8gMjU2KTtcblxuICAgIC8vIEJ1b3lzXG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYnVveVNwcml0ZXMpIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmdyaWRUb1NjcmVlbihiLmd4LCBiLmd5KTtcbiAgICAgIGIuc3ByaXRlLnNldFBvc2l0aW9uKHAueCwgcC55KTtcbiAgICAgIGIuc3ByaXRlLnNldFNjYWxlKChjZWxsU2l6ZSAqIDAuNjIpIC8gMjU2KTtcbiAgICB9XG5cbiAgICAvLyBTcGlubmluZyBjb21wYXNzIHJvc2VzXG4gICAgZm9yIChjb25zdCByIG9mIHRoaXMuc3BpblJvc2VzKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5ncmlkVG9TY3JlZW4oci5neCwgci5neSk7XG4gICAgICByLnNwcml0ZS5zZXRQb3NpdGlvbihwLngsIHAueSk7XG4gICAgfVxuXG4gICAgLy8gU2hvYWxzXG4gICAgZm9yIChjb25zdCBzaCBvZiB0aGlzLnNob2FsU3ByaXRlcykge1xuICAgICAgY29uc3QgcCA9IHRoaXMuZ3JpZFRvU2NyZWVuKHNoLmd4LCBzaC5neSk7XG4gICAgICBzaC5zcHJpdGUuc2V0UG9zaXRpb24ocC54LCBwLnkpO1xuICAgICAgc2guc3ByaXRlLnNldFNjYWxlKChjZWxsU2l6ZSAqIDAuNzgpIC8gMjU2KTtcbiAgICB9XG5cbiAgICAvLyBUcmVhc3VyZSByZWxpY1xuICAgIGlmICh0aGlzLnJlbGljU3ByaXRlICYmIHRoaXMucGxvdHRlZFBvaW50cy5sZW5ndGggPiAwKSB7XG4gICAgICBjb25zdCBjID0gdGhpcy5nZXRQb2ludHNDZW50cm9pZCh0aGlzLmN1cnJlbnRWb3lhZ2UucG9pbnRzKTtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmdyaWRUb1NjcmVlbihjLngsIGMueSk7XG4gICAgICB0aGlzLnJlbGljU3ByaXRlLnNldFBvc2l0aW9uKHAueCwgcC55KTtcbiAgICAgIHRoaXMucmVsaWNTcHJpdGUuc2V0U2NhbGUoKGNlbGxTaXplICogMC45NSkgLyAyNTYpO1xuICAgICAgdGhpcy5pc2xhbmRCYW5uZXIuc2V0UG9zaXRpb24ocC54LCBwLnkgLSBjZWxsU2l6ZSAqIDAuODUpO1xuICAgIH1cblxuICAgIC8vIFNxdWFsbCBjbG91ZHNcbiAgICBmb3IgKGNvbnN0IHNxIG9mIHRoaXMuc3F1YWxsQ2xvdWRzKSB7XG4gICAgICBjb25zdCBwID0gdGhpcy5ncmlkVG9TY3JlZW4oc3EuZ3gsIHNxLmd5KTtcbiAgICAgIHNxLnNwcml0ZS5zZXRQb3NpdGlvbihwLngsIHAueSk7XG4gICAgICBzcS5iYXNlU2NhbGUgPSAoY2VsbFNpemUgKiAyLjI1KSAvIDI1NjtcbiAgICAgIHNxLnNwcml0ZS5zZXRTY2FsZShzcS5iYXNlU2NhbGUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3SXNsYW5kQW5kUm91dGVzKCk6IHZvaWQge1xuICAgIHRoaXMuaXNsYW5kR3JhcGhpY3MuY2xlYXIoKTtcbiAgICBpZiAodGhpcy5wbG90dGVkUG9pbnRzLmxlbmd0aCA9PT0gMCkgcmV0dXJuO1xuXG4gICAgY29uc3Qgc2NyZWVuUHRzID0gdGhpcy5wbG90dGVkUG9pbnRzLm1hcCgocHQpID0+IHRoaXMuZ3JpZFRvU2NyZWVuKHB0LngsIHB0LnkpKTtcbiAgICBjb25zdCBjb21wbGV0ZSA9IHRoaXMucGxvdHRlZFBvaW50cy5sZW5ndGggPj0gdGhpcy5jdXJyZW50Vm95YWdlLnBvaW50cy5sZW5ndGg7XG5cbiAgICAvLyBJZiBjb21wbGV0ZSBhbmQgY2xvc2VkIHBvbHlnb24sIGRyYXcgd2F0ZXJjb2xvciBnZW9tZXRyaWMgaXNsYW5kIGZpbGwhXG4gICAgaWYgKGNvbXBsZXRlICYmIHRoaXMuY3VycmVudFZveWFnZS5jbG9zZVBvbHlnb24gJiYgc2NyZWVuUHRzLmxlbmd0aCA+PSAzKSB7XG4gICAgICAvLyBTb2Z0IHNhbmR5IGJlYWNoIG91dGVyIHJpbVxuICAgICAgdGhpcy5pc2xhbmRHcmFwaGljcy5saW5lU3R5bGUoMTAsIDB4ZThkMDk0LCAwLjgyKTtcbiAgICAgIHRoaXMuaXNsYW5kR3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmlzbGFuZEdyYXBoaWNzLm1vdmVUbyhzY3JlZW5QdHNbMF0ueCwgc2NyZWVuUHRzWzBdLnkpO1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBzY3JlZW5QdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgdGhpcy5pc2xhbmRHcmFwaGljcy5saW5lVG8oc2NyZWVuUHRzW2ldLngsIHNjcmVlblB0c1tpXS55KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuaXNsYW5kR3JhcGhpY3MuY2xvc2VQYXRoKCk7XG4gICAgICB0aGlzLmlzbGFuZEdyYXBoaWNzLnN0cm9rZVBhdGgoKTtcblxuICAgICAgLy8gTHVzaCBlbWVyYWxkIGlzbGFuZCBpbnRlcmlvclxuICAgICAgdGhpcy5pc2xhbmRHcmFwaGljcy5maWxsU3R5bGUodGhpcy5jdXJyZW50Vm95YWdlLmlzbGFuZENvbG9yLCAwLjQyKTtcbiAgICAgIHRoaXMuaXNsYW5kR3JhcGhpY3MuYmVnaW5QYXRoKCk7XG4gICAgICB0aGlzLmlzbGFuZEdyYXBoaWNzLm1vdmVUbyhzY3JlZW5QdHNbMF0ueCwgc2NyZWVuUHRzWzBdLnkpO1xuICAgICAgZm9yIChsZXQgaSA9IDE7IGkgPCBzY3JlZW5QdHMubGVuZ3RoOyBpKyspIHtcbiAgICAgICAgdGhpcy5pc2xhbmRHcmFwaGljcy5saW5lVG8oc2NyZWVuUHRzW2ldLngsIHNjcmVlblB0c1tpXS55KTtcbiAgICAgIH1cbiAgICAgIHRoaXMuaXNsYW5kR3JhcGhpY3MuY2xvc2VQYXRoKCk7XG4gICAgICB0aGlzLmlzbGFuZEdyYXBoaWNzLmZpbGxQYXRoKCk7XG4gICAgfVxuXG4gICAgLy8gSW5rZWQgbmF1dGljYWwgZGFzaGVkIGNvbm5lY3RpbmcgbGluZXMgYmV0d2VlbiBwbG90dGVkIGJ1b3lzXG4gICAgaWYgKHNjcmVlblB0cy5sZW5ndGggPj0gMikge1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzY3JlZW5QdHMubGVuZ3RoIC0gMTsgaSsrKSB7XG4gICAgICAgIHRoaXMuZHJhd0Rhc2hlZExpbmUoXG4gICAgICAgICAgdGhpcy5pc2xhbmRHcmFwaGljcyxcbiAgICAgICAgICBzY3JlZW5QdHNbaV0ueCxcbiAgICAgICAgICBzY3JlZW5QdHNbaV0ueSxcbiAgICAgICAgICBzY3JlZW5QdHNbaSArIDFdLngsXG4gICAgICAgICAgc2NyZWVuUHRzW2kgKyAxXS55LFxuICAgICAgICAgIDB4MmIxZDEyLFxuICAgICAgICAgIDIuNixcbiAgICAgICAgICA4LFxuICAgICAgICAgIDUsXG4gICAgICAgICAgMC44NSxcbiAgICAgICAgKTtcbiAgICAgIH1cbiAgICAgIGlmIChjb21wbGV0ZSAmJiB0aGlzLmN1cnJlbnRWb3lhZ2UuY2xvc2VQb2x5Z29uICYmIHNjcmVlblB0cy5sZW5ndGggPj0gMykge1xuICAgICAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKFxuICAgICAgICAgIHRoaXMuaXNsYW5kR3JhcGhpY3MsXG4gICAgICAgICAgc2NyZWVuUHRzW3NjcmVlblB0cy5sZW5ndGggLSAxXS54LFxuICAgICAgICAgIHNjcmVlblB0c1tzY3JlZW5QdHMubGVuZ3RoIC0gMV0ueSxcbiAgICAgICAgICBzY3JlZW5QdHNbMF0ueCxcbiAgICAgICAgICBzY3JlZW5QdHNbMF0ueSxcbiAgICAgICAgICAweDJiMWQxMixcbiAgICAgICAgICAyLjYsXG4gICAgICAgICAgOCxcbiAgICAgICAgICA1LFxuICAgICAgICAgIDAuODUsXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdQYXRocygpOiB2b2lkIHtcbiAgICB0aGlzLnBhdGhHcmFwaGljcy5jbGVhcigpO1xuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJykge1xuICAgICAgdGhpcy5wYXRoQ2FsbG91dFguc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB0aGlzLnBhdGhDYWxsb3V0WS5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCBvcmlnaW4gPSB0aGlzLmdyaWRUb1NjcmVlbigwLCAwKTtcbiAgICBjb25zdCB4Rm9vdCA9IHRoaXMuZ3JpZFRvU2NyZWVuKHRoaXMuY3Vyc29yLngsIDApO1xuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuZ3JpZFRvU2NyZWVuKHRoaXMuY3Vyc29yLngsIHRoaXMuY3Vyc29yLnkpO1xuICAgIGNvbnN0IHsgY2VsbFNpemUsIGdyaWRTcGFuIH0gPSB0aGlzLmxheW91dDtcblxuICAgIC8vIFNweWdsYXNzIHVwZ3JhZGU6IGZ1bGwgY3Jpc3AgY3Jvc3NoYWlycyB0byBib3RoIGF4ZXNcbiAgICBpZiAodGhpcy51cGdyYWRlcy5zcHlnbGFzcyA+IDApIHtcbiAgICAgIGNvbnN0IHlGb290ID0gdGhpcy5ncmlkVG9TY3JlZW4oMCwgdGhpcy5jdXJzb3IueSk7XG4gICAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKFxuICAgICAgICB0aGlzLnBhdGhHcmFwaGljcyxcbiAgICAgICAgeUZvb3QueCxcbiAgICAgICAgeUZvb3QueSxcbiAgICAgICAgb3JpZ2luLnggKyBncmlkU3BhbixcbiAgICAgICAgeUZvb3QueSxcbiAgICAgICAgMHgyZWE4OWMsXG4gICAgICAgIDEuNSxcbiAgICAgICAgNSxcbiAgICAgICAgNSxcbiAgICAgICAgMC40NSxcbiAgICAgICk7XG4gICAgICB0aGlzLmRyYXdEYXNoZWRMaW5lKFxuICAgICAgICB0aGlzLnBhdGhHcmFwaGljcyxcbiAgICAgICAgeEZvb3QueCxcbiAgICAgICAgb3JpZ2luLnksXG4gICAgICAgIHhGb290LngsXG4gICAgICAgIG9yaWdpbi55IC0gZ3JpZFNwYW4sXG4gICAgICAgIDB4ZTY5ZDJjLFxuICAgICAgICAxLjUsXG4gICAgICAgIDUsXG4gICAgICAgIDUsXG4gICAgICAgIDAuNDUsXG4gICAgICApO1xuICAgIH1cblxuICAgIC8vIDFzdCBMZWc6IEhvcml6b250YWwgWC1BeGlzIHBhdGggKEFtYmVyLUdvbGQpIGZyb20gKDAsMCkgLT4gKGN1cnNvci54LCAwKVxuICAgIGlmICh0aGlzLmN1cnNvci54ID4gMCkge1xuICAgICAgdGhpcy5kcmF3RGFzaGVkTGluZSh0aGlzLnBhdGhHcmFwaGljcywgb3JpZ2luLngsIG9yaWdpbi55LCB4Rm9vdC54LCB4Rm9vdC55LCAweGU2OWQyYywgNCwgOSwgNSwgMC45NSk7XG4gICAgICAvLyBTbWFsbCBicmFzcyBkb3QgYXQgWCB0dXJuIHBvaW50XG4gICAgICB0aGlzLnBhdGhHcmFwaGljcy5maWxsU3R5bGUoMHhlNjlkMmMsIDEpO1xuICAgICAgdGhpcy5wYXRoR3JhcGhpY3MuZmlsbENpcmNsZSh4Rm9vdC54LCB4Rm9vdC55LCA0LjUpO1xuXG4gICAgICB0aGlzLnBhdGhDYWxsb3V0WFxuICAgICAgICAuc2V0VGV4dChgWD0ke3RoaXMuY3Vyc29yLnh9YClcbiAgICAgICAgLnNldENvbG9yKCcjZmZkMDgwJylcbiAgICAgICAgLnNldFBvc2l0aW9uKChvcmlnaW4ueCArIHhGb290LngpICogMC41LCBvcmlnaW4ueSAtIDE2KVxuICAgICAgICAuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5wYXRoQ2FsbG91dFguc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgfVxuXG4gICAgLy8gMm5kIExlZzogVmVydGljYWwgWS1BeGlzIHBhdGggKFRlYWwpIGZyb20gKGN1cnNvci54LCAwKSAtPiAoY3Vyc29yLngsIGN1cnNvci55KVxuICAgIGlmICh0aGlzLmN1cnNvci55ID4gMCkge1xuICAgICAgdGhpcy5kcmF3RGFzaGVkTGluZSh0aGlzLnBhdGhHcmFwaGljcywgeEZvb3QueCwgeEZvb3QueSwgdGFyZ2V0LngsIHRhcmdldC55LCAweDFlYTM5NSwgNCwgOSwgNSwgMC45NSk7XG4gICAgICBjb25zdCBsYWJlbE9mZnNldFggPSB0aGlzLmN1cnNvci54ID49IEdSSURfTUFYIC0gMSA/IC0zMCA6IDMwO1xuICAgICAgdGhpcy5wYXRoQ2FsbG91dFlcbiAgICAgICAgLnNldFRleHQoYFk9JHt0aGlzLmN1cnNvci55fWApXG4gICAgICAgIC5zZXRDb2xvcignIzg2ZjBlNCcpXG4gICAgICAgIC5zZXRQb3NpdGlvbih4Rm9vdC54ICsgbGFiZWxPZmZzZXRYLCAoeEZvb3QueSArIHRhcmdldC55KSAqIDAuNSlcbiAgICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMucGF0aENhbGxvdXRZLnNldFZpc2libGUoZmFsc2UpO1xuICAgIH1cblxuICAgIC8vIEJyYXNzIFRhcmdldCBSZXRpY2xlIGF0IChjdXJzb3IueCwgY3Vyc29yLnkpXG4gICAgY29uc3QgciA9IE1hdGgubWF4KDEwLCBjZWxsU2l6ZSAqIDAuMzQpO1xuICAgIHRoaXMucGF0aEdyYXBoaWNzLmxpbmVTdHlsZSgyLjUsIDB4ZDRhNjRhLCAxKTtcbiAgICB0aGlzLnBhdGhHcmFwaGljcy5zdHJva2VDaXJjbGUodGFyZ2V0LngsIHRhcmdldC55LCByKTtcbiAgICB0aGlzLnBhdGhHcmFwaGljcy5saW5lU3R5bGUoMS41LCAweDJiMWQxMiwgMC44NSk7XG4gICAgdGhpcy5wYXRoR3JhcGhpY3Muc3Ryb2tlQ2lyY2xlKHRhcmdldC54LCB0YXJnZXQueSwgciArIDMpO1xuICAgIC8vIENyb3NzaGFpciB0aWNrc1xuICAgIHRoaXMucGF0aEdyYXBoaWNzLmxpbmVTdHlsZSgyLCAweDJiMWQxMiwgMC44NSk7XG4gICAgdGhpcy5wYXRoR3JhcGhpY3MubGluZUJldHdlZW4odGFyZ2V0LnggLSByIC0gNSwgdGFyZ2V0LnksIHRhcmdldC54IC0gciArIDMsIHRhcmdldC55KTtcbiAgICB0aGlzLnBhdGhHcmFwaGljcy5saW5lQmV0d2Vlbih0YXJnZXQueCArIHIgLSAzLCB0YXJnZXQueSwgdGFyZ2V0LnggKyByICsgNSwgdGFyZ2V0LnkpO1xuICAgIHRoaXMucGF0aEdyYXBoaWNzLmxpbmVCZXR3ZWVuKHRhcmdldC54LCB0YXJnZXQueSAtIHIgLSA1LCB0YXJnZXQueCwgdGFyZ2V0LnkgLSByICsgMyk7XG4gICAgdGhpcy5wYXRoR3JhcGhpY3MubGluZUJldHdlZW4odGFyZ2V0LngsIHRhcmdldC55ICsgciAtIDMsIHRhcmdldC54LCB0YXJnZXQueSArIHIgKyA1KTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0Rhc2hlZExpbmUoXG4gICAgZzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzLFxuICAgIHgxOiBudW1iZXIsXG4gICAgeTE6IG51bWJlcixcbiAgICB4MjogbnVtYmVyLFxuICAgIHkyOiBudW1iZXIsXG4gICAgY29sb3I6IG51bWJlcixcbiAgICBsaW5lV2lkdGg6IG51bWJlcixcbiAgICBkYXNoTGVuOiBudW1iZXIsXG4gICAgZ2FwTGVuOiBudW1iZXIsXG4gICAgYWxwaGE6IG51bWJlcixcbiAgKTogdm9pZCB7XG4gICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoeDIgLSB4MSwgeTIgLSB5MSk7XG4gICAgaWYgKGRpc3QgPCAxKSByZXR1cm47XG4gICAgY29uc3QgZHggPSAoeDIgLSB4MSkgLyBkaXN0O1xuICAgIGNvbnN0IGR5ID0gKHkyIC0geTEpIC8gZGlzdDtcbiAgICBnLmxpbmVTdHlsZShsaW5lV2lkdGgsIGNvbG9yLCBhbHBoYSk7XG4gICAgbGV0IGQgPSAwO1xuICAgIHdoaWxlIChkIDwgZGlzdCkge1xuICAgICAgY29uc3QgZW5kID0gTWF0aC5taW4oZGlzdCwgZCArIGRhc2hMZW4pO1xuICAgICAgZy5saW5lQmV0d2Vlbih4MSArIGR4ICogZCwgeTEgKyBkeSAqIGQsIHgxICsgZHggKiBlbmQsIHkxICsgZHkgKiBlbmQpO1xuICAgICAgZCArPSBkYXNoTGVuICsgZ2FwTGVuO1xuICAgIH1cbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gUFVCTElDIEdBTUVQTEFZIEFDVElPTlNcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4gIHB1YmxpYyBzdGFydE5ld0dhbWUoKTogdm9pZCB7XG4gICAgbmF1dGljYWxBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuc2FsdmFnZSA9IDA7XG4gICAgdGhpcy5tYXhMaXZlcyA9IDM7XG4gICAgdGhpcy5saXZlcyA9IDM7XG4gICAgdGhpcy52b3lhZ2VJbmRleCA9IDA7XG4gICAgdGhpcy5pc2xhbmRzQ2hhcnRlZCA9IDA7XG4gICAgdGhpcy5hdHRlbXB0cyA9IDA7XG4gICAgdGhpcy5jb3JyZWN0UGxvdHMgPSAwO1xuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICB0aGlzLnVwZ3JhZGVzID0geyBzcHlnbGFzczogMCwgaHVsbDogMCwgc2FpbHM6IDAgfTtcbiAgICB0aGlzLnNjcmVlbk1vZGUgPSAncGxheWluZyc7XG4gICAgdGhpcy5sb2FkVm95YWdlKDApO1xuICAgIHRoaXMuZW1pdFRvYXN0KCdDaGFydCB0aGUgUXVhZHJhbnQhIFNhaWwgRWFzdCBhbG9uZyBYIGZpcnN0LCB0aGVuIE5vcnRoIGFsb25nIFkuJywgJ2luZm8nKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGFydE5leHRWb3lhZ2UoKTogdm9pZCB7XG4gICAgbmF1dGljYWxBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMudm95YWdlSW5kZXggKz0gMTtcbiAgICB0aGlzLnNjcmVlbk1vZGUgPSAncGxheWluZyc7XG4gICAgdGhpcy5sb2FkVm95YWdlKHRoaXMudm95YWdlSW5kZXgpO1xuICB9XG5cbiAgcHJpdmF0ZSBsb2FkVm95YWdlKGluZGV4OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyVm95YWdlT2JqZWN0cygpO1xuICAgIHRoaXMuY3VycmVudFZveWFnZSA9IGdldFZveWFnZShpbmRleCk7XG4gICAgdGhpcy5wbG90dGVkUG9pbnRzID0gW107XG4gICAgdGhpcy5jdXJzb3IgPSB7IHg6IDAsIHk6IDAgfTtcbiAgICB0aGlzLnNoaXBHcmlkWCA9IDA7XG4gICAgdGhpcy5zaGlwR3JpZFkgPSAwO1xuICAgIHRoaXMuc2hpcEFuZ2xlID0gMDtcbiAgICB0aGlzLnNhaWxpbmdXYXlwb2ludHMgPSBbXTtcbiAgICB0aGlzLmlzU2FpbGluZyA9IGZhbHNlO1xuICAgIHRoaXMucGVuZGluZ0Fycml2YWxDYWxsYmFjayA9IG51bGw7XG4gICAgdGhpcy5fdm95YWdlUmV2ZWFsUGVuZGluZyA9IGZhbHNlO1xuICAgIHRoaXMuX3ZveWFnZVJldmVhbFRpbWVyID0gMDtcbiAgICB0aGlzLmlzbGFuZEJhbm5lci5zZXRWaXNpYmxlKGZhbHNlKTtcblxuICAgIC8vIFNwYXduIGRyaWZ0aW5nIHNxdWFsbCBjbG91ZHMgZm9yIGxhdGVyIHZveWFnZXNcbiAgICBpZiAodGhpcy5jdXJyZW50Vm95YWdlLnNxdWFsbENvdW50ID4gMCkge1xuICAgICAgdGhpcy5zcGF3blNxdWFsbHModGhpcy5jdXJyZW50Vm95YWdlLnNxdWFsbENvdW50KTtcbiAgICAgIG5hdXRpY2FsQXVkaW8ucGxheSgnc3F1YWxsX3dpbmQnLCB7IHZvbHVtZTogMC41NSB9KTtcbiAgICAgIHRoaXMuZW1pdFRvYXN0KCdTcXVhbGwgd2FybmluZyEgTW92ZSB5b3VyIGN1cnNvciBvciB1cGdyYWRlIFNweWdsYXNzIHRvIHBhcnQgdGhlIG1pc3QuJywgJ2luZm8nKTtcbiAgICB9XG5cbiAgICB0aGlzLnJlcG9zaXRpb25FbnRpdGllcygpO1xuICAgIHRoaXMucmVkcmF3SXNsYW5kQW5kUm91dGVzKCk7XG4gICAgdGhpcy5yZWRyYXdQYXRocygpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGNsZWFyVm95YWdlT2JqZWN0cygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5idW95U3ByaXRlcykgYi5zcHJpdGUuZGVzdHJveSgpO1xuICAgIHRoaXMuYnVveVNwcml0ZXMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IHIgb2YgdGhpcy5zcGluUm9zZXMpIHIuc3ByaXRlLmRlc3Ryb3koKTtcbiAgICB0aGlzLnNwaW5Sb3NlcyA9IFtdO1xuICAgIGZvciAoY29uc3Qgc2ggb2YgdGhpcy5zaG9hbFNwcml0ZXMpIHNoLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgdGhpcy5zaG9hbFNwcml0ZXMgPSBbXTtcbiAgICBmb3IgKGNvbnN0IHNxIG9mIHRoaXMuc3F1YWxsQ2xvdWRzKSBzcS5zcHJpdGUuZGVzdHJveSgpO1xuICAgIHRoaXMuc3F1YWxsQ2xvdWRzID0gW107XG4gICAgaWYgKHRoaXMucmVsaWNTcHJpdGUpIHtcbiAgICAgIHRoaXMucmVsaWNTcHJpdGUuZGVzdHJveSgpO1xuICAgICAgdGhpcy5yZWxpY1Nwcml0ZSA9IG51bGw7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blNxdWFsbHMoY291bnQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHsgY2VsbFNpemUgfSA9IHRoaXMubGF5b3V0O1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgY29uc3QgZ3ggPSAyICsgKChpICogMy4xKSAlIDcpO1xuICAgICAgY29uc3QgZ3kgPSAyICsgKChpICogMi43ICsgMS41KSAlIDcpO1xuICAgICAgY29uc3QgcCA9IHRoaXMuZ3JpZFRvU2NyZWVuKGd4LCBneSk7XG4gICAgICBjb25zdCBiYXNlU2NhbGUgPSAoY2VsbFNpemUgKiAyLjI1KSAvIDI1NjtcbiAgICAgIGNvbnN0IHNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAgIC5pbWFnZShwLngsIHAueSwgJ3NxdWFsbF9jbG91ZCcpXG4gICAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAgIC5zZXRTY2FsZShiYXNlU2NhbGUpXG4gICAgICAgIC5zZXRBbHBoYSgwLjc2KVxuICAgICAgICAuc2V0RGVwdGgoMjApO1xuICAgICAgdGhpcy5zcXVhbGxDbG91ZHMucHVzaCh7XG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgZ3gsXG4gICAgICAgIGd5LFxuICAgICAgICB2eDogKGkgJSAyID09PSAwID8gMSA6IC0xKSAqICgwLjIyICsgaSAqIDAuMDYpLFxuICAgICAgICB2eTogKGkgJSAyID09PSAwID8gMC4xNCA6IC0wLjE2KSxcbiAgICAgICAgYmFzZVNjYWxlLFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgcHVibGljIG1vdmVDdXJzb3IoZHg6IG51bWJlciwgZHk6IG51bWJlcik6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzU2FpbGluZyB8fCB0aGlzLl92b3lhZ2VSZXZlYWxQZW5kaW5nKSByZXR1cm47XG4gICAgY29uc3QgbnggPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmN1cnNvci54ICsgZHgsIDAsIEdSSURfTUFYKTtcbiAgICBjb25zdCBueSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuY3Vyc29yLnkgKyBkeSwgMCwgR1JJRF9NQVgpO1xuICAgIGlmIChueCAhPT0gdGhpcy5jdXJzb3IueCB8fCBueSAhPT0gdGhpcy5jdXJzb3IueSkge1xuICAgICAgdGhpcy5jdXJzb3IgPSB7IHg6IG54LCB5OiBueSB9O1xuICAgICAgbmF1dGljYWxBdWRpby5wbGF5KCd0aWNrX3N0ZXAnLCB7IHZvbHVtZTogMC40LCBqaXR0ZXI6IDAuMDggfSk7XG4gICAgICB0aGlzLnJlZHJhd1BhdGhzKCk7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBkcm9wQnVveUF0KGd4OiBudW1iZXIsIGd5OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmN1cnNvciA9IHtcbiAgICAgIHg6IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgucm91bmQoZ3gpLCAwLCBHUklEX01BWCksXG4gICAgICB5OiBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLnJvdW5kKGd5KSwgMCwgR1JJRF9NQVgpLFxuICAgIH07XG4gICAgdGhpcy5yZWRyYXdQYXRocygpO1xuICAgIHRoaXMuZHJvcEJ1b3koKTtcbiAgfVxuXG4gIHB1YmxpYyBkcm9wQnVveSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW5Nb2RlICE9PSAncGxheWluZycgfHwgdGhpcy5pc1NhaWxpbmcgfHwgdGhpcy5fdm95YWdlUmV2ZWFsUGVuZGluZykgcmV0dXJuO1xuICAgIG5hdXRpY2FsQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcblxuICAgIGNvbnN0IHRhcmdldCA9IHRoaXMuY3VycmVudFZveWFnZS5wb2ludHNbdGhpcy5wbG90dGVkUG9pbnRzLmxlbmd0aF07XG4gICAgaWYgKCF0YXJnZXQpIHJldHVybjtcblxuICAgIHRoaXMuYXR0ZW1wdHMgKz0gMTtcbiAgICBjb25zdCBneCA9IHRoaXMuY3Vyc29yLng7XG4gICAgY29uc3QgZ3kgPSB0aGlzLmN1cnNvci55O1xuXG4gICAgLy8gMS4gRXhhY3QgTWF0Y2ghXG4gICAgaWYgKGd4ID09PSB0YXJnZXQueCAmJiBneSA9PT0gdGFyZ2V0LnkpIHtcbiAgICAgIHRoaXMuY29ycmVjdFBsb3RzICs9IDE7XG4gICAgICB0aGlzLnN0cmVhayArPSAxO1xuICAgICAgY29uc3QgYm9udXNGcm9tU2FpbHMgPSB0aGlzLnVwZ3JhZGVzLnNhaWxzICogMTA7XG4gICAgICBjb25zdCBzYWx2YWdlR2FpbiA9IDIwICsgYm9udXNGcm9tU2FpbHMgKyBNYXRoLm1pbigyMCwgKHRoaXMuc3RyZWFrIC0gMSkgKiA1KTtcbiAgICAgIGNvbnN0IHNjb3JlR2FpbiA9IDUwICsgTWF0aC5taW4oNTAsICh0aGlzLnN0cmVhayAtIDEpICogMTApO1xuXG4gICAgICAvLyBTYWlsIHNjaG9vbmVyIFgtZmlyc3QsIHRoZW4gWS1zZWNvbmQhXG4gICAgICB0aGlzLnNhaWxTY2hvb25lclhUaGVuWShneCwgZ3ksICgpID0+IHtcbiAgICAgICAgdGhpcy5zYWx2YWdlICs9IHNhbHZhZ2VHYWluO1xuICAgICAgICB0aGlzLnNjb3JlICs9IHNjb3JlR2FpbjtcbiAgICAgICAgdGhpcy5wbG90dGVkUG9pbnRzLnB1c2goeyB4OiBneCwgeTogZ3kgfSk7XG5cbiAgICAgICAgdGhpcy5zcGF3bkJ1b3lBbmRDb21wYXNzSGlnaGxpZ2h0KGd4LCBneSwgYCske3NhbHZhZ2VHYWlufWdgKTtcbiAgICAgICAgdGhpcy5yZWRyYXdJc2xhbmRBbmRSb3V0ZXMoKTtcbiAgICAgICAgbmF1dGljYWxBdWRpby5wbGF5KCdidW95X3NwbGFzaCcsIHsgdm9sdW1lOiAwLjc1IH0pO1xuICAgICAgICBuYXV0aWNhbEF1ZGlvLnBsYXkoJ2NvbXBhc3NfY2hpbWUnLCB7IHZvbHVtZTogMC42NSB9KTtcbiAgICAgICAgbmF2aWdhdG9yLnZpYnJhdGU/LigxNSk7XG5cbiAgICAgICAgaWYgKHRoaXMucGxvdHRlZFBvaW50cy5sZW5ndGggPj0gdGhpcy5jdXJyZW50Vm95YWdlLnBvaW50cy5sZW5ndGgpIHtcbiAgICAgICAgICB0aGlzLnRyaWdnZXJJc2xhbmRSZXZlYWwoKTtcbiAgICAgICAgfSBlbHNlIHtcbiAgICAgICAgICB0aGlzLmVtaXRUb2FzdChgQnVveSBkcm9wcGVkIGF0ICgke2d4fSwgJHtneX0pISArJHtzYWx2YWdlR2Fpbn0gU2FsdmFnZWAsICdzdWNjZXNzJyk7XG4gICAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgICAgfVxuICAgICAgfSk7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIC8vIDIuIFJldmVyc2VkICh5LCB4KSAtPiBSb2NreSBTaG9hbHMgSGF6YXJkIVxuICAgIHRoaXMuc3RyZWFrID0gMDtcbiAgICBjb25zdCBpc1N3YXBwZWQgPSBneCA9PT0gdGFyZ2V0LnkgJiYgZ3kgPT09IHRhcmdldC54ICYmIHRhcmdldC54ICE9PSB0YXJnZXQueTtcbiAgICB0aGlzLmxpdmVzID0gTWF0aC5tYXgoMCwgdGhpcy5saXZlcyAtIDEpO1xuXG4gICAgdGhpcy5zcGF3blJvY2t5U2hvYWwoZ3gsIGd5KTtcbiAgICBuYXV0aWNhbEF1ZGlvLnBsYXkoJ3Nob2FsX2NydW5jaCcsIHsgdm9sdW1lOiAwLjg1IH0pO1xuICAgIG5hdmlnYXRvci52aWJyYXRlPy4oWzI1LCAzMCwgMjVdKTtcbiAgICB0aGlzLmNhbWVyYXMubWFpbi5zaGFrZSgyMjAsIDAuMDA4KTtcbiAgICB0aGlzLnRyaWdnZXJTaGlwRGFtYWdlRmxhc2goKTtcblxuICAgIGlmIChpc1N3YXBwZWQpIHtcbiAgICAgIHRoaXMuZW1pdFRvYXN0KFxuICAgICAgICBgUm9ja3kgU2hvYWxzIGF0ICgke2d4fSwgJHtneX0pISBZb3UgcmV2ZXJzZWQgWCBhbmQgWSBcdTIwMTQgU2FpbCBFYXN0IGFsb25nIFggZmlyc3QsIHRoZW4gTm9ydGggYWxvbmcgWSFgLFxuICAgICAgICAnZGFuZ2VyJyxcbiAgICAgICk7XG4gICAgfSBlbHNlIGlmICh0aGlzLmN1cnJlbnRWb3lhZ2Uua2luZCA9PT0gJ3R3by1ydWxlLXNlcXVlbmNlJyAmJiB0aGlzLmN1cnJlbnRWb3lhZ2Uuc2VxdWVuY2VSdWxlKSB7XG4gICAgICBjb25zdCByID0gdGhpcy5jdXJyZW50Vm95YWdlLnNlcXVlbmNlUnVsZTtcbiAgICAgIHRoaXMuZW1pdFRvYXN0KFxuICAgICAgICBgUmVlZiBzY3JhcGUgYXQgKCR7Z3h9LCAke2d5fSkhIEZvbGxvdyB0aGUgcnVsZTogWCArJHtyLmR4fSAoRWFzdCksIFkgKyR7ci5keX0gKE5vcnRoKS5gLFxuICAgICAgICAnZGFuZ2VyJyxcbiAgICAgICk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW1pdFRvYXN0KFxuICAgICAgICBgUmVlZiBzY3JhcGUgYXQgKCR7Z3h9LCAke2d5fSkhIENoZWNrIEVhc3QgWCA9ICR7dGFyZ2V0Lnh9IGZpcnN0LCB0aGVuIE5vcnRoIFkgPSAke3RhcmdldC55fS5gLFxuICAgICAgICAnZGFuZ2VyJyxcbiAgICAgICk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMubGl2ZXMgPD0gMCkge1xuICAgICAgdGhpcy5zY3JlZW5Nb2RlID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBzYWlsU2Nob29uZXJYVGhlblkodGFyZ2V0WDogbnVtYmVyLCB0YXJnZXRZOiBudW1iZXIsIG9uQXJyaXZlOiAoKSA9PiB2b2lkKTogdm9pZCB7XG4gICAgY29uc3Qgd2F5cG9pbnRzOiBHcmlkUG9pbnRbXSA9IFtdO1xuICAgIC8vIEZpcnN0IGxlZzogaG9yaXpvbnRhbCBhbG9uZyBYIHRvICh0YXJnZXRYLCBjdXJyZW50WSlcbiAgICBpZiAoTWF0aC5hYnModGFyZ2V0WCAtIHRoaXMuc2hpcEdyaWRYKSA+IDAuMDEpIHtcbiAgICAgIHdheXBvaW50cy5wdXNoKHsgeDogdGFyZ2V0WCwgeTogdGhpcy5zaGlwR3JpZFkgfSk7XG4gICAgfVxuICAgIC8vIFNlY29uZCBsZWc6IHZlcnRpY2FsIGFsb25nIFkgdG8gKHRhcmdldFgsIHRhcmdldFkpXG4gICAgaWYgKE1hdGguYWJzKHRhcmdldFkgLSB0aGlzLnNoaXBHcmlkWSkgPiAwLjAxKSB7XG4gICAgICB3YXlwb2ludHMucHVzaCh7IHg6IHRhcmdldFgsIHk6IHRhcmdldFkgfSk7XG4gICAgfVxuXG4gICAgaWYgKHdheXBvaW50cy5sZW5ndGggPT09IDApIHtcbiAgICAgIG9uQXJyaXZlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgdGhpcy5zYWlsaW5nV2F5cG9pbnRzID0gd2F5cG9pbnRzO1xuICAgIHRoaXMuaXNTYWlsaW5nID0gdHJ1ZTtcbiAgICB0aGlzLnBlbmRpbmdBcnJpdmFsQ2FsbGJhY2sgPSBvbkFycml2ZTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CdW95QW5kQ29tcGFzc0hpZ2hsaWdodChneDogbnVtYmVyLCBneTogbnVtYmVyLCBwb3B1cFRleHQ6IHN0cmluZyk6IHZvaWQge1xuICAgIGNvbnN0IHAgPSB0aGlzLmdyaWRUb1NjcmVlbihneCwgZ3kpO1xuICAgIGNvbnN0IHsgY2VsbFNpemUgfSA9IHRoaXMubGF5b3V0O1xuXG4gICAgLy8gU29uYXIgYnVveSBzcHJpdGVcbiAgICBjb25zdCBidW95ID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShwLngsIHAueSwgJ3NvbmFyX2J1b3knKVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSlcbiAgICAgIC5zZXRTY2FsZSgoY2VsbFNpemUgKiAwLjYyKSAvIDI1NilcbiAgICAgIC5zZXREZXB0aCgxNSk7XG4gICAgdGhpcy5idW95U3ByaXRlcy5wdXNoKHsgc3ByaXRlOiBidW95LCBneCwgZ3kgfSk7XG5cbiAgICAvLyBTcGlubmluZyBjb21wYXNzIHJvc2UgaGlnaGxpZ2h0IGFyb3VuZCB0aGUgYnVveSFcbiAgICBjb25zdCByb3NlID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZShwLngsIHAueSwgJ2NvbXBhc3Nfcm9zZScpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldFNjYWxlKChjZWxsU2l6ZSAqIDAuMikgLyAyNTYpXG4gICAgICAuc2V0QWxwaGEoMC45NSlcbiAgICAgIC5zZXREZXB0aCgxNCk7XG4gICAgdGhpcy5zcGluUm9zZXMucHVzaCh7XG4gICAgICBzcHJpdGU6IHJvc2UsXG4gICAgICBneCxcbiAgICAgIGd5LFxuICAgICAgYWdlOiAwLFxuICAgICAgYnVyc3REdXJhdGlvbjogMC45LFxuICAgIH0pO1xuXG4gICAgLy8gV2F0ZXIgc3BsYXNoIHJpcHBsZVxuICAgIHRoaXMucmlwcGxlcy5wdXNoKHtcbiAgICAgIHg6IHAueCxcbiAgICAgIHk6IHAueSxcbiAgICAgIHJhZGl1czogNCxcbiAgICAgIG1heFJhZGl1czogY2VsbFNpemUgKiAwLjk1LFxuICAgICAgYWxwaGE6IDAuOSxcbiAgICAgIGNvbG9yOiAweDNiZDRjMixcbiAgICB9KTtcblxuICAgIC8vIEZsb2F0aW5nIHNhbHZhZ2UgcG9wdXBcbiAgICBjb25zdCB0eHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQocC54LCBwLnkgLSBjZWxsU2l6ZSAqIDAuNDUsIHBvcHVwVGV4dCwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BhY2VNb25vLCBtb25vc3BhY2UnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBmb250U3R5bGU6ICdib2xkJyxcbiAgICAgICAgY29sb3I6ICcjZmZlMDdkJyxcbiAgICAgICAgc3Ryb2tlOiAnIzE2MjQyYicsXG4gICAgICAgIHN0cm9rZVRoaWNrbmVzczogNCxcbiAgICAgIH0pXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldERlcHRoKDI1KTtcbiAgICB0aGlzLmZsb2F0aW5nTGFiZWxzLnB1c2goeyB0ZXh0OiB0eHQsIHZ5OiAtMzYsIGFnZTogMCwgbWF4QWdlOiAxLjA1IH0pO1xuICB9XG5cbiAgcHJpdmF0ZSBzcGF3blJvY2t5U2hvYWwoZ3g6IG51bWJlciwgZ3k6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHAgPSB0aGlzLmdyaWRUb1NjcmVlbihneCwgZ3kpO1xuICAgIGNvbnN0IHsgY2VsbFNpemUgfSA9IHRoaXMubGF5b3V0O1xuXG4gICAgLy8gQXZvaWQgZHVwbGljYXRpbmcgc2hvYWxzIG9uIGV4YWN0IHNhbWUgY2VsbFxuICAgIGNvbnN0IGV4aXN0cyA9IHRoaXMuc2hvYWxTcHJpdGVzLnNvbWUoKHMpID0+IHMuZ3ggPT09IGd4ICYmIHMuZ3kgPT09IGd5KTtcbiAgICBpZiAoIWV4aXN0cykge1xuICAgICAgY29uc3Qgc2hvYWwgPSB0aGlzLmFkZFxuICAgICAgICAuaW1hZ2UocC54LCBwLnksICdyb2NreV9zaG9hbHMnKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgICAuc2V0U2NhbGUoKGNlbGxTaXplICogMC43OCkgLyAyNTYpXG4gICAgICAgIC5zZXREZXB0aCgxMyk7XG4gICAgICB0aGlzLnNob2FsU3ByaXRlcy5wdXNoKHsgc3ByaXRlOiBzaG9hbCwgZ3gsIGd5IH0pO1xuICAgIH1cblxuICAgIHRoaXMucmlwcGxlcy5wdXNoKHtcbiAgICAgIHg6IHAueCxcbiAgICAgIHk6IHAueSxcbiAgICAgIHJhZGl1czogNixcbiAgICAgIG1heFJhZGl1czogY2VsbFNpemUgKiAwLjksXG4gICAgICBhbHBoYTogMC45NSxcbiAgICAgIGNvbG9yOiAweGU2NTI0NSxcbiAgICB9KTtcblxuICAgIGNvbnN0IHR4dCA9IHRoaXMuYWRkXG4gICAgICAudGV4dChwLngsIHAueSAtIGNlbGxTaXplICogMC40NSwgJ1NIT0FMUyEnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdTcGFjZU1vbm8sIG1vbm9zcGFjZScsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmZjhhODAnLFxuICAgICAgICBzdHJva2U6ICcjMmMwYjA5JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiA0LFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpXG4gICAgICAuc2V0RGVwdGgoMjUpO1xuICAgIHRoaXMuZmxvYXRpbmdMYWJlbHMucHVzaCh7IHRleHQ6IHR4dCwgdnk6IC0zMCwgYWdlOiAwLCBtYXhBZ2U6IDEuMSB9KTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclNoaXBEYW1hZ2VGbGFzaCgpOiB2b2lkIHtcbiAgICB0aGlzLl9kYW1hZ2VGbGFzaFRpbWVyID0gMC4yODtcbiAgICB0aGlzLnNjaG9vbmVyLnNldFRpbnQoMHhmZjQ0MzMpLnNldFRpbnRNb2RlKFBoYXNlci5UaW50TW9kZXMuRklMTCk7XG4gIH1cblxuICBwcml2YXRlIHRyaWdnZXJJc2xhbmRSZXZlYWwoKTogdm9pZCB7XG4gICAgdGhpcy5pc2xhbmRzQ2hhcnRlZCArPSAxO1xuICAgIHRoaXMuc2FsdmFnZSArPSB0aGlzLmN1cnJlbnRWb3lhZ2UuYm9udXNTYWx2YWdlO1xuICAgIHRoaXMuc2NvcmUgKz0gdGhpcy5jdXJyZW50Vm95YWdlLmJvbnVzU2FsdmFnZSAqIDI7XG4gICAgdGhpcy5fdm95YWdlUmV2ZWFsUGVuZGluZyA9IHRydWU7XG4gICAgdGhpcy5fdm95YWdlUmV2ZWFsVGltZXIgPSAxLjI1O1xuXG4gICAgLy8gQ2xlYXIgc3F1YWxscyB0cml1bXBoYW50bHlcbiAgICBmb3IgKGNvbnN0IHNxIG9mIHRoaXMuc3F1YWxsQ2xvdWRzKSB7XG4gICAgICBzcS5zcHJpdGUuc2V0QWxwaGEoMC4xNSk7XG4gICAgfVxuXG4gICAgLy8gUGxhY2UgdHJlYXN1cmUgcmVsaWMgYXQgY2VudHJvaWRcbiAgICBjb25zdCBjID0gdGhpcy5nZXRQb2ludHNDZW50cm9pZCh0aGlzLmN1cnJlbnRWb3lhZ2UucG9pbnRzKTtcbiAgICBjb25zdCBwID0gdGhpcy5ncmlkVG9TY3JlZW4oYy54LCBjLnkpO1xuICAgIGNvbnN0IHsgY2VsbFNpemUgfSA9IHRoaXMubGF5b3V0O1xuXG4gICAgdGhpcy5yZWxpY1Nwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UocC54LCBwLnksICd0cmVhc3VyZV9yZWxpYycpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldFNjYWxlKChjZWxsU2l6ZSAqIDAuOTUpIC8gMjU2KVxuICAgICAgLnNldERlcHRoKDE5KTtcblxuICAgIHRoaXMuaXNsYW5kQmFubmVyXG4gICAgICAuc2V0VGV4dChgJHt0aGlzLmN1cnJlbnRWb3lhZ2UuaXNsYW5kTmFtZX0gQ2hhcnRlZCFgKVxuICAgICAgLnNldFBvc2l0aW9uKHAueCwgcC55IC0gY2VsbFNpemUgKiAwLjg1KVxuICAgICAgLnNldFZpc2libGUodHJ1ZSk7XG5cbiAgICAvLyBHb2xkZW4gcmlwcGxlIGJ1cnN0XG4gICAgdGhpcy5yaXBwbGVzLnB1c2goe1xuICAgICAgeDogcC54LFxuICAgICAgeTogcC55LFxuICAgICAgcmFkaXVzOiAxMCxcbiAgICAgIG1heFJhZGl1czogY2VsbFNpemUgKiAyLjIsXG4gICAgICBhbHBoYTogMC45NSxcbiAgICAgIGNvbG9yOiAweGYyY2Y3OCxcbiAgICB9KTtcblxuICAgIG5hdXRpY2FsQXVkaW8ucGxheSgnaXNsYW5kX2ZhbmZhcmUnLCB7IHZvbHVtZTogMC44IH0pO1xuICAgIHRoaXMuZW1pdFRvYXN0KFxuICAgICAgYCR7dGhpcy5jdXJyZW50Vm95YWdlLmlzbGFuZE5hbWV9IHJldmVhbGVkISArJHt0aGlzLmN1cnJlbnRWb3lhZ2UuYm9udXNTYWx2YWdlfWcgU2FsdmFnZSBCb251cyFgLFxuICAgICAgJ3N1Y2Nlc3MnLFxuICAgICk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBwdXJjaGFzZVVwZ3JhZGUoa2V5OiBVcGdyYWRlS2V5KTogYm9vbGVhbiB7XG4gICAgY29uc3QgbGV2ZWwgPSB0aGlzLnVwZ3JhZGVzW2tleV07XG4gICAgY29uc3QgY29zdCA9IGdldFVwZ3JhZGVDb3N0KGtleSwgbGV2ZWwpO1xuICAgIGlmIChjb3N0ID09PSBudWxsIHx8IHRoaXMuc2FsdmFnZSA8IGNvc3QpIHJldHVybiBmYWxzZTtcblxuICAgIHRoaXMuc2FsdmFnZSAtPSBjb3N0O1xuICAgIHRoaXMudXBncmFkZXNba2V5XSA9IGxldmVsICsgMTtcblxuICAgIGlmIChrZXkgPT09ICdodWxsJykge1xuICAgICAgdGhpcy5tYXhMaXZlcyA9IE1hdGgubWluKDUsIHRoaXMubWF4TGl2ZXMgKyAxKTtcbiAgICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1pbih0aGlzLm1heExpdmVzLCB0aGlzLmxpdmVzICsgMSk7XG4gICAgICB0aGlzLmVtaXRUb2FzdCgnUmVpbmZvcmNlZCBIdWxsIGZpdHRlZCEgKzEgTWF4IEh1bGwgJiBSZXBhaXJlZC4nLCAnc3VjY2VzcycpO1xuICAgIH0gZWxzZSBpZiAoa2V5ID09PSAnc3B5Z2xhc3MnKSB7XG4gICAgICB0aGlzLmVtaXRUb2FzdCgnQnJhc3MgU3B5Z2xhc3MgdXBncmFkZWQhIEF4aXMgZ3VpZGUgbGluZXMgJiB3aWRlciBzcXVhbGwgY2xlYXJpbmcgYWN0aXZlLicsICdzdWNjZXNzJyk7XG4gICAgfSBlbHNlIGlmIChrZXkgPT09ICdzYWlscycpIHtcbiAgICAgIHRoaXMuZW1pdFRvYXN0KCdTd2lmdCBTYWlscyByaWdnZWQhIEZhc3RlciBzYWlsaW5nICYgKzEwIGJvbnVzIHNhbHZhZ2UgcGVyIGJ1b3kuJywgJ3N1Y2Nlc3MnKTtcbiAgICB9XG5cbiAgICBuYXV0aWNhbEF1ZGlvLnBsYXkoJ3VwZ3JhZGVfYnJhc3MnLCB7IHZvbHVtZTogMC43NSB9KTtcbiAgICB0aGlzLnJlZHJhd1BhdGhzKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICByZXR1cm4gdHJ1ZTtcbiAgfVxuXG4gIHB1YmxpYyB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIGNvbnN0IG11dGVkID0gbmF1dGljYWxBdWRpby50b2dnbGVNdXRlKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICByZXR1cm4gbXV0ZWQ7XG4gIH1cblxuICBwcml2YXRlIGdldFBvaW50c0NlbnRyb2lkKHB0czogR3JpZFBvaW50W10pOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0ge1xuICAgIGlmIChwdHMubGVuZ3RoID09PSAwKSByZXR1cm4geyB4OiA1LCB5OiA1IH07XG4gICAgbGV0IHN4ID0gMDtcbiAgICBsZXQgc3kgPSAwO1xuICAgIGZvciAoY29uc3QgcCBvZiBwdHMpIHtcbiAgICAgIHN4ICs9IHAueDtcbiAgICAgIHN5ICs9IHAueTtcbiAgICB9XG4gICAgcmV0dXJuIHsgeDogc3ggLyBwdHMubGVuZ3RoLCB5OiBzeSAvIHB0cy5sZW5ndGggfTtcbiAgfVxuXG4gIC8vID09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT1cbiAgLy8gVVBEQVRFICYgREVURVJNSU5JU1RJQyBTSU1VTEFUSU9OIFNURVBcbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YU1zOiBudW1iZXIpOiB2b2lkIHtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKGRlbHRhTXMgLyAxMDAwLCAwLjEpO1xuICAgIHRoaXMucG9sbElucHV0cyhkdCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc2ltKHNlY29uZHM6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IHN0ZXAgPSAxIC8gNjA7XG4gICAgbGV0IHJlbWFpbmluZyA9IE1hdGgubWF4KDAsIHNlY29uZHMpO1xuICAgIHdoaWxlIChyZW1haW5pbmcgPiAwLjAwMDEpIHtcbiAgICAgIGNvbnN0IGR0ID0gTWF0aC5taW4oc3RlcCwgcmVtYWluaW5nKTtcbiAgICAgIHRoaXMuc3RlcFNpbXVsYXRpb24oZHQpO1xuICAgICAgcmVtYWluaW5nIC09IGR0O1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcG9sbElucHV0cyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgaWYgKHRoaXMua2V5Q29vbGRvd24gPiAwKSB0aGlzLmtleUNvb2xkb3duIC09IGR0O1xuXG4gICAgaWYgKHRoaXMua2V5TSAmJiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuSnVzdERvd24odGhpcy5rZXlNKSkge1xuICAgICAgdGhpcy50b2dnbGVNdXRlKCk7XG4gICAgfVxuXG4gICAgaWYgKHRoaXMuc2NyZWVuTW9kZSAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG5cbiAgICAvLyBLZXlib2FyZCBkaXJlY3Rpb25hbCBzdGVwcGluZ1xuICAgIGlmICh0aGlzLmtleUNvb2xkb3duIDw9IDApIHtcbiAgICAgIGxldCBkeCA9IDA7XG4gICAgICBsZXQgZHkgPSAwO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycz8ubGVmdC5pc0Rvd24gfHwgdGhpcy5rZXlBPy5pc0Rvd24pIGR4ID0gLTE7XG4gICAgICBlbHNlIGlmICh0aGlzLmN1cnNvcnM/LnJpZ2h0LmlzRG93biB8fCB0aGlzLmtleUQ/LmlzRG93bikgZHggPSAxO1xuICAgICAgZWxzZSBpZiAodGhpcy5jdXJzb3JzPy51cC5pc0Rvd24gfHwgdGhpcy5rZXlXPy5pc0Rvd24pIGR5ID0gMTtcbiAgICAgIGVsc2UgaWYgKHRoaXMuY3Vyc29ycz8uZG93bi5pc0Rvd24gfHwgdGhpcy5rZXlTPy5pc0Rvd24pIGR5ID0gLTE7XG5cbiAgICAgIGlmIChkeCAhPT0gMCB8fCBkeSAhPT0gMCkge1xuICAgICAgICB0aGlzLm1vdmVDdXJzb3IoZHgsIGR5KTtcbiAgICAgICAgdGhpcy5rZXlDb29sZG93biA9IDAuMTQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgaWYgKFxuICAgICAgKHRoaXMua2V5U3BhY2UgJiYgUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5U3BhY2UpKSB8fFxuICAgICAgKHRoaXMua2V5RW50ZXIgJiYgUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5RW50ZXIpKVxuICAgICkge1xuICAgICAgdGhpcy5kcm9wQnVveSgpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmtleVIgJiYgUGhhc2VyLklucHV0LktleWJvYXJkLkp1c3REb3duKHRoaXMua2V5UikpIHtcbiAgICAgIHRoaXMuY3Vyc29yID0geyB4OiAwLCB5OiAwIH07XG4gICAgICB0aGlzLnJlZHJhd1BhdGhzKCk7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH1cblxuICAgIC8vIEhhcmR3YXJlIEdhbWVwYWQgc3VwcG9ydFxuICAgIGNvbnN0IHBhZHMgPSBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMgPyBuYXZpZ2F0b3IuZ2V0R2FtZXBhZHMoKSA6IFtdO1xuICAgIGNvbnN0IHBhZCA9IHBhZHM/LlswXTtcbiAgICBpZiAocGFkKSB7XG4gICAgICBpZiAodGhpcy5rZXlDb29sZG93biA8PSAwKSB7XG4gICAgICAgIGNvbnN0IGF4WCA9IHBhZC5heGVzWzBdID8/IDA7XG4gICAgICAgIGNvbnN0IGF4WSA9IHBhZC5heGVzWzFdID8/IDA7XG4gICAgICAgIGxldCBneCA9IDA7XG4gICAgICAgIGxldCBneSA9IDA7XG4gICAgICAgIGlmIChheFggPCAtMC41IHx8IHBhZC5idXR0b25zWzE0XT8ucHJlc3NlZCkgZ3ggPSAtMTtcbiAgICAgICAgZWxzZSBpZiAoYXhYID4gMC41IHx8IHBhZC5idXR0b25zWzE1XT8ucHJlc3NlZCkgZ3ggPSAxO1xuICAgICAgICBlbHNlIGlmIChheFkgPCAtMC41IHx8IHBhZC5idXR0b25zWzEyXT8ucHJlc3NlZCkgZ3kgPSAxO1xuICAgICAgICBlbHNlIGlmIChheFkgPiAwLjUgfHwgcGFkLmJ1dHRvbnNbMTNdPy5wcmVzc2VkKSBneSA9IC0xO1xuXG4gICAgICAgIGlmIChneCAhPT0gMCB8fCBneSAhPT0gMCkge1xuICAgICAgICAgIHRoaXMubW92ZUN1cnNvcihneCwgZ3kpO1xuICAgICAgICAgIHRoaXMua2V5Q29vbGRvd24gPSAwLjE2O1xuICAgICAgICB9XG4gICAgICB9XG5cbiAgICAgIGNvbnN0IGRyb3BQcmVzc2VkID0gQm9vbGVhbihwYWQuYnV0dG9uc1swXT8ucHJlc3NlZCB8fCBwYWQuYnV0dG9uc1syXT8ucHJlc3NlZCk7XG4gICAgICBpZiAoZHJvcFByZXNzZWQgJiYgIXRoaXMuZ2FtZXBhZERyb3BMYXRjaCkge1xuICAgICAgICB0aGlzLmdhbWVwYWREcm9wTGF0Y2ggPSB0cnVlO1xuICAgICAgICB0aGlzLmRyb3BCdW95KCk7XG4gICAgICB9IGVsc2UgaWYgKCFkcm9wUHJlc3NlZCkge1xuICAgICAgICB0aGlzLmdhbWVwYWREcm9wTGF0Y2ggPSBmYWxzZTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHN0ZXBTaW11bGF0aW9uKGR0OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmJvYlRpbWUgKz0gZHQ7XG5cbiAgICAvLyBHZW50bGUgcm90YXRpb24gb2YgZGVjb3JhdGl2ZSBjaGFydCBjb21wYXNzIHJvc2VcbiAgICBpZiAodGhpcy5kZWNvckNvbXBhc3MpIHtcbiAgICAgIHRoaXMuZGVjb3JDb21wYXNzLnJvdGF0aW9uICs9IGR0ICogMC4wODtcbiAgICB9XG5cbiAgICAvLyBEYW1hZ2UgZmxhc2ggcmVjb3ZlcnlcbiAgICBpZiAodGhpcy5fZGFtYWdlRmxhc2hUaW1lciA+IDApIHtcbiAgICAgIHRoaXMuX2RhbWFnZUZsYXNoVGltZXIgLT0gZHQ7XG4gICAgICBpZiAodGhpcy5fZGFtYWdlRmxhc2hUaW1lciA8PSAwKSB7XG4gICAgICAgIHRoaXMuc2Nob29uZXIuY2xlYXJUaW50KCkuc2V0VGludE1vZGUoUGhhc2VyLlRpbnRNb2Rlcy5NVUxUSVBMWSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVGl0bGUgc2NyZWVuIGFtYmllbnQgY3J1aXNlIHNvIHRoZSB3b3JsZCBmZWVscyBhbGl2ZSBiZWhpbmQgdGhlIHRpdGxlIGNhcmRcbiAgICBpZiAodGhpcy5zY3JlZW5Nb2RlID09PSAndGl0bGUnKSB7XG4gICAgICB0aGlzLnRpdGxlQ3J1aXNlQW5nbGUgKz0gZHQgKiAwLjQ1O1xuICAgICAgY29uc3QgY3ggPSA1ICsgTWF0aC5jb3ModGhpcy50aXRsZUNydWlzZUFuZ2xlKSAqIDIuODtcbiAgICAgIGNvbnN0IGN5ID0gNSArIE1hdGguc2luKHRoaXMudGl0bGVDcnVpc2VBbmdsZSkgKiAyLjI7XG4gICAgICBjb25zdCBwcmV2ID0gdGhpcy5ncmlkVG9TY3JlZW4odGhpcy5zaGlwR3JpZFgsIHRoaXMuc2hpcEdyaWRZKTtcbiAgICAgIHRoaXMuc2hpcEdyaWRYID0gY3g7XG4gICAgICB0aGlzLnNoaXBHcmlkWSA9IGN5O1xuICAgICAgY29uc3QgbmV4dCA9IHRoaXMuZ3JpZFRvU2NyZWVuKGN4LCBjeSk7XG4gICAgICB0aGlzLnNoaXBBbmdsZSA9IE1hdGguYXRhbjIobmV4dC55IC0gcHJldi55LCBuZXh0LnggLSBwcmV2LngpO1xuICAgICAgdGhpcy5zY2hvb25lci5zZXRQb3NpdGlvbihuZXh0LngsIG5leHQueSArIE1hdGguc2luKHRoaXMuYm9iVGltZSAqIDMuMikgKiAyKTtcbiAgICAgIHRoaXMuc2Nob29uZXIuc2V0Um90YXRpb24odGhpcy5zaGlwQW5nbGUpO1xuICAgICAgdGhpcy5lbWl0V2FrZShkdCwgbmV4dC54LCBuZXh0LnkpO1xuICAgIH0gZWxzZSB7XG4gICAgICAvLyBTYWlsaW5nIGFuaW1hdGlvbiBhbG9uZyBYLWZpcnN0LCB0aGVuIFktc2Vjb25kIHdheXBvaW50c1xuICAgICAgaWYgKHRoaXMuaXNTYWlsaW5nICYmIHRoaXMuc2FpbGluZ1dheXBvaW50cy5sZW5ndGggPiAwKSB7XG4gICAgICAgIGNvbnN0IHNwZWVkID0gNS40ICsgdGhpcy51cGdyYWRlcy5zYWlscyAqIDIuNDsgLy8gZ3JpZCBjZWxscyBwZXIgc2Vjb25kXG4gICAgICAgIGNvbnN0IHdwID0gdGhpcy5zYWlsaW5nV2F5cG9pbnRzWzBdO1xuICAgICAgICBjb25zdCBkeCA9IHdwLnggLSB0aGlzLnNoaXBHcmlkWDtcbiAgICAgICAgY29uc3QgZHkgPSB3cC55IC0gdGhpcy5zaGlwR3JpZFk7XG4gICAgICAgIGNvbnN0IGRpc3QgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG5cbiAgICAgICAgaWYgKGRpc3QgPD0gc3BlZWQgKiBkdCkge1xuICAgICAgICAgIHRoaXMuc2hpcEdyaWRYID0gd3AueDtcbiAgICAgICAgICB0aGlzLnNoaXBHcmlkWSA9IHdwLnk7XG4gICAgICAgICAgdGhpcy5zYWlsaW5nV2F5cG9pbnRzLnNoaWZ0KCk7XG4gICAgICAgICAgaWYgKHRoaXMuc2FpbGluZ1dheXBvaW50cy5sZW5ndGggPT09IDApIHtcbiAgICAgICAgICAgIHRoaXMuaXNTYWlsaW5nID0gZmFsc2U7XG4gICAgICAgICAgICBjb25zdCBjYiA9IHRoaXMucGVuZGluZ0Fycml2YWxDYWxsYmFjaztcbiAgICAgICAgICAgIHRoaXMucGVuZGluZ0Fycml2YWxDYWxsYmFjayA9IG51bGw7XG4gICAgICAgICAgICBjYj8uKCk7XG4gICAgICAgICAgfVxuICAgICAgICB9IGVsc2Uge1xuICAgICAgICAgIHRoaXMuc2hpcEdyaWRYICs9IChkeCAvIGRpc3QpICogc3BlZWQgKiBkdDtcbiAgICAgICAgICB0aGlzLnNoaXBHcmlkWSArPSAoZHkgLyBkaXN0KSAqIHNwZWVkICogZHQ7XG4gICAgICAgICAgLy8gU2NyZWVuLXNwYWNlIGFuZ2xlIChub3RlIFkgaXMgaW52ZXJ0ZWQgb24gc2NyZWVuISlcbiAgICAgICAgICB0aGlzLnNoaXBBbmdsZSA9IE1hdGguYXRhbjIoLWR5LCBkeCk7XG4gICAgICAgIH1cblxuICAgICAgICBjb25zdCBzcCA9IHRoaXMuZ3JpZFRvU2NyZWVuKHRoaXMuc2hpcEdyaWRYLCB0aGlzLnNoaXBHcmlkWSk7XG4gICAgICAgIHRoaXMuc2Nob29uZXIuc2V0UG9zaXRpb24oc3AueCwgc3AueSArIE1hdGguc2luKHRoaXMuYm9iVGltZSAqIDcpICogMS41KTtcbiAgICAgICAgdGhpcy5zY2hvb25lci5zZXRSb3RhdGlvbih0aGlzLnNoaXBBbmdsZSk7XG4gICAgICAgIHRoaXMuZW1pdFdha2UoZHQsIHNwLngsIHNwLnkpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgLy8gR2VudGxlIGlkbGUgYm9iYmluZyBhdCBhbmNob3JcbiAgICAgICAgY29uc3Qgc3AgPSB0aGlzLmdyaWRUb1NjcmVlbih0aGlzLnNoaXBHcmlkWCwgdGhpcy5zaGlwR3JpZFkpO1xuICAgICAgICB0aGlzLnNjaG9vbmVyLnNldFBvc2l0aW9uKHNwLngsIHNwLnkgKyBNYXRoLnNpbih0aGlzLmJvYlRpbWUgKiAyLjgpICogMi40KTtcbiAgICAgICAgdGhpcy5zY2hvb25lci5zZXRSb3RhdGlvbih0aGlzLnNoaXBBbmdsZSArIE1hdGguc2luKHRoaXMuYm9iVGltZSAqIDIuMSkgKiAwLjA0NSk7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVm95YWdlIHJldmVhbCBwYXVzZSBiZWZvcmUgb3BlbmluZyB0aGUgVm95YWdlIENvbXBsZXRlIG1vZGFsXG4gICAgaWYgKHRoaXMuX3ZveWFnZVJldmVhbFBlbmRpbmcpIHtcbiAgICAgIHRoaXMuX3ZveWFnZVJldmVhbFRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMuX3ZveWFnZVJldmVhbFRpbWVyIDw9IDApIHtcbiAgICAgICAgdGhpcy5fdm95YWdlUmV2ZWFsUGVuZGluZyA9IGZhbHNlO1xuICAgICAgICB0aGlzLnNjcmVlbk1vZGUgPSAndm95YWdlLWNvbXBsZXRlJztcbiAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgc3Bpbm5pbmcgY29tcGFzcyByb3NlIGhpZ2hsaWdodHMgb24gcGxvdHRlZCBidW95c1xuICAgIGNvbnN0IHsgY2VsbFNpemUgfSA9IHRoaXMubGF5b3V0O1xuICAgIGZvciAoY29uc3QgciBvZiB0aGlzLnNwaW5Sb3Nlcykge1xuICAgICAgci5hZ2UgKz0gZHQ7XG4gICAgICBjb25zdCB0ID0gTWF0aC5taW4oMSwgci5hZ2UgLyByLmJ1cnN0RHVyYXRpb24pO1xuICAgICAgY29uc3QgZWFzZU91dCA9IDEgLSBNYXRoLnBvdygxIC0gdCwgMyk7XG4gICAgICBjb25zdCB0YXJnZXRTY2FsZSA9IChjZWxsU2l6ZSAqICgxLjI4IC0gMC4zNiAqIGVhc2VPdXQpKSAvIDI1NjtcbiAgICAgIHIuc3ByaXRlLnNldFNjYWxlKHRhcmdldFNjYWxlKTtcbiAgICAgIC8vIEZhc3QgZHJhbWF0aWMgc3BpbiBkdXJpbmcgYnVyc3QsIHRoZW4gc2xvdyBzdGVhZHkgZ29sZGVuIHJvdGF0aW9uXG4gICAgICBjb25zdCBzcGluU3BlZWQgPSB0IDwgMSA/IDUuNSAqICgxIC0gdCAqIDAuNykgOiAwLjQ1O1xuICAgICAgci5zcHJpdGUucm90YXRpb24gKz0gZHQgKiBzcGluU3BlZWQ7XG4gICAgICByLnNwcml0ZS5zZXRBbHBoYSh0IDwgMSA/IDAuOTUgOiAwLjU1KTtcbiAgICB9XG5cbiAgICAvLyBVcGRhdGUgZHJpZnRpbmcgc3F1YWxsIGNsb3VkcyAoY2xlYXIgc29mdGx5IHdoZW4gY3Vyc29yL3NweWdsYXNzIGlzIG5lYXJieSlcbiAgICBjb25zdCBjbGVhclJhZGl1cyA9IDIuMCArIHRoaXMudXBncmFkZXMuc3B5Z2xhc3MgKiAxLjQ7XG4gICAgZm9yIChjb25zdCBzcSBvZiB0aGlzLnNxdWFsbENsb3Vkcykge1xuICAgICAgc3EuZ3ggKz0gc3EudnggKiBkdDtcbiAgICAgIHNxLmd5ICs9IHNxLnZ5ICogZHQ7XG4gICAgICBpZiAoc3EuZ3ggPCAxLjIgfHwgc3EuZ3ggPiBHUklEX01BWCAtIDEuMikgc3EudnggKj0gLTE7XG4gICAgICBpZiAoc3EuZ3kgPCAxLjIgfHwgc3EuZ3kgPiBHUklEX01BWCAtIDEuMikgc3EudnkgKj0gLTE7XG4gICAgICBjb25zdCBwID0gdGhpcy5ncmlkVG9TY3JlZW4oc3EuZ3gsIHNxLmd5KTtcbiAgICAgIHNxLnNwcml0ZS5zZXRQb3NpdGlvbihwLngsIHAueSk7XG4gICAgICBzcS5zcHJpdGUucm90YXRpb24gKz0gZHQgKiAwLjM1O1xuXG4gICAgICBjb25zdCBkaXN0VG9DdXJzb3IgPSBNYXRoLmh5cG90KHNxLmd4IC0gdGhpcy5jdXJzb3IueCwgc3EuZ3kgLSB0aGlzLmN1cnNvci55KTtcbiAgICAgIGNvbnN0IHRhcmdldEFscGhhID1cbiAgICAgICAgdGhpcy5fdm95YWdlUmV2ZWFsUGVuZGluZyB8fCB0aGlzLnNjcmVlbk1vZGUgIT09ICdwbGF5aW5nJ1xuICAgICAgICAgID8gMC4xNVxuICAgICAgICAgIDogZGlzdFRvQ3Vyc29yIDwgY2xlYXJSYWRpdXNcbiAgICAgICAgICAgID8gMC4xOFxuICAgICAgICAgICAgOiAwLjc4O1xuICAgICAgc3Euc3ByaXRlLnNldEFscGhhKFBoYXNlci5NYXRoLkxpbmVhcihzcS5zcHJpdGUuYWxwaGEsIHRhcmdldEFscGhhLCBNYXRoLm1pbigxLCBkdCAqIDYpKSk7XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIGZsb2F0aW5nIGxhYmVsc1xuICAgIGZvciAobGV0IGkgPSB0aGlzLmZsb2F0aW5nTGFiZWxzLmxlbmd0aCAtIDE7IGkgPj0gMDsgaS0tKSB7XG4gICAgICBjb25zdCBmbCA9IHRoaXMuZmxvYXRpbmdMYWJlbHNbaV07XG4gICAgICBmbC5hZ2UgKz0gZHQ7XG4gICAgICBmbC50ZXh0LnkgKz0gZmwudnkgKiBkdDtcbiAgICAgIGZsLnRleHQuc2V0QWxwaGEoTWF0aC5tYXgoMCwgMSAtIGZsLmFnZSAvIGZsLm1heEFnZSkpO1xuICAgICAgaWYgKGZsLmFnZSA+PSBmbC5tYXhBZ2UpIHtcbiAgICAgICAgZmwudGV4dC5kZXN0cm95KCk7XG4gICAgICAgIHRoaXMuZmxvYXRpbmdMYWJlbHMuc3BsaWNlKGksIDEpO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFVwZGF0ZSBmb2FtIHdha2UgJiB3YXRlciByaXBwbGVzXG4gICAgdGhpcy5meEdyYXBoaWNzLmNsZWFyKCk7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMud2FrZURvdHMubGVuZ3RoIC0gMTsgaSA+PSAwOyBpLS0pIHtcbiAgICAgIGNvbnN0IHcgPSB0aGlzLndha2VEb3RzW2ldO1xuICAgICAgdy5saWZlIC09IGR0O1xuICAgICAgaWYgKHcubGlmZSA8PSAwKSB7XG4gICAgICAgIHRoaXMud2FrZURvdHMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIGNvbnN0IHJhdGlvID0gdy5saWZlIC8gdy5tYXhMaWZlO1xuICAgICAgdGhpcy5meEdyYXBoaWNzLmZpbGxTdHlsZSgweGZmZmZmZiwgcmF0aW8gKiAwLjU4KTtcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5maWxsQ2lyY2xlKHcueCwgdy55LCB3LnJhZGl1cyAqICgxLjM1IC0gcmF0aW8gKiAwLjM1KSk7XG4gICAgfVxuXG4gICAgZm9yIChsZXQgaSA9IHRoaXMucmlwcGxlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcnAgPSB0aGlzLnJpcHBsZXNbaV07XG4gICAgICBycC5yYWRpdXMgKz0gKHJwLm1heFJhZGl1cyAtIHJwLnJhZGl1cykgKiBNYXRoLm1pbigxLCBkdCAqIDQuMikgKyBkdCAqIDE0O1xuICAgICAgcnAuYWxwaGEgLT0gZHQgKiAxLjE1O1xuICAgICAgaWYgKHJwLmFscGhhIDw9IDApIHtcbiAgICAgICAgdGhpcy5yaXBwbGVzLnNwbGljZShpLCAxKTtcbiAgICAgICAgY29udGludWU7XG4gICAgICB9XG4gICAgICB0aGlzLmZ4R3JhcGhpY3MubGluZVN0eWxlKDIuNSwgcnAuY29sb3IsIHJwLmFscGhhKTtcbiAgICAgIHRoaXMuZnhHcmFwaGljcy5zdHJva2VDaXJjbGUocnAueCwgcnAueSwgcnAucmFkaXVzKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGVtaXRXYWtlKGR0OiBudW1iZXIsIHg6IG51bWJlciwgeTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy53YWtlRW1pdFRpbWVyICs9IGR0O1xuICAgIGlmICh0aGlzLndha2VFbWl0VGltZXIgPj0gMC4wNDUpIHtcbiAgICAgIHRoaXMud2FrZUVtaXRUaW1lciA9IDA7XG4gICAgICBjb25zdCBvZmZzZXQgPSAxMjtcbiAgICAgIGNvbnN0IGJ4ID0geCAtIE1hdGguY29zKHRoaXMuc2hpcEFuZ2xlKSAqIG9mZnNldDtcbiAgICAgIGNvbnN0IGJ5ID0geSAtIE1hdGguc2luKHRoaXMuc2hpcEFuZ2xlKSAqIG9mZnNldDtcbiAgICAgIHRoaXMud2FrZURvdHMucHVzaCh7XG4gICAgICAgIHg6IGJ4LFxuICAgICAgICB5OiBieSxcbiAgICAgICAgbGlmZTogMC42NSxcbiAgICAgICAgbWF4TGlmZTogMC42NSxcbiAgICAgICAgcmFkaXVzOiAzLjUgKyB0aGlzLnVwZ3JhZGVzLnNhaWxzICogMC44LFxuICAgICAgfSk7XG4gICAgfVxuICB9XG5cbiAgLy8gPT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PVxuICAvLyBTVEFURSBTTkFQU0hPVCAmIEVWRU5UU1xuICAvLyA9PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09PT09XG5cbiAgcHVibGljIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuTW9kZSxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgc2FsdmFnZTogdGhpcy5zYWx2YWdlLFxuICAgICAgbGl2ZXM6IHRoaXMubGl2ZXMsXG4gICAgICBtYXhMaXZlczogdGhpcy5tYXhMaXZlcyxcbiAgICAgIHZveWFnZUluZGV4OiB0aGlzLnZveWFnZUluZGV4LFxuICAgICAgdG90YWxWb3lhZ2VzOiBIQU5EQ1JBRlRFRF9WT1lBR0VTLmxlbmd0aCxcbiAgICAgIHZveWFnZU5hbWU6IHRoaXMuY3VycmVudFZveWFnZS5uYW1lLFxuICAgICAgaXNsYW5kTmFtZTogdGhpcy5jdXJyZW50Vm95YWdlLmlzbGFuZE5hbWUsXG4gICAgICBzaGFwZUxhYmVsOiB0aGlzLmN1cnJlbnRWb3lhZ2Uuc2hhcGVMYWJlbCxcbiAgICAgIHZveWFnZUtpbmQ6IHRoaXMuY3VycmVudFZveWFnZS5raW5kLFxuICAgICAgcG9pbnRzOiB0aGlzLmN1cnJlbnRWb3lhZ2UucG9pbnRzLFxuICAgICAgcGxvdHRlZENvdW50OiB0aGlzLnBsb3R0ZWRQb2ludHMubGVuZ3RoLFxuICAgICAgc2VxdWVuY2VSdWxlOiB0aGlzLmN1cnJlbnRWb3lhZ2Uuc2VxdWVuY2VSdWxlLFxuICAgICAgY3Vyc29yOiB7IC4uLnRoaXMuY3Vyc29yIH0sXG4gICAgICBwbGF5ZXI6IHtcbiAgICAgICAgeDogTnVtYmVyKHRoaXMuc2hpcEdyaWRYLnRvRml4ZWQoMikpLFxuICAgICAgICB5OiBOdW1iZXIodGhpcy5zaGlwR3JpZFkudG9GaXhlZCgyKSksXG4gICAgICAgIHNhaWxpbmc6IHRoaXMuaXNTYWlsaW5nLFxuICAgICAgfSxcbiAgICAgIGlzbGFuZHNDaGFydGVkOiB0aGlzLmlzbGFuZHNDaGFydGVkLFxuICAgICAgYXR0ZW1wdHM6IHRoaXMuYXR0ZW1wdHMsXG4gICAgICBjb3JyZWN0UGxvdHM6IHRoaXMuY29ycmVjdFBsb3RzLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIHVwZ3JhZGVzOiB7IC4uLnRoaXMudXBncmFkZXMgfSxcbiAgICAgIHNxdWFsbEFjdGl2ZTogdGhpcy5jdXJyZW50Vm95YWdlLnNxdWFsbENvdW50ID4gMCxcbiAgICAgIG11dGVkOiBuYXV0aWNhbEF1ZGlvLmlzTXV0ZWQoKSxcbiAgICB9O1xuICB9XG5cbiAgcHVibGljIGlzUmVhZHkoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMuX2lzUmVhZHk7XG4gIH1cblxuICBwcml2YXRlIGVtaXRTdGF0ZSgpOiB2b2lkIHtcbiAgICB0aGlzLmJ1cy5lbWl0KCdzdGF0ZScsIHRoaXMuZ2V0U3RhdGVTbmFwc2hvdCgpKTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdFRvYXN0KHRleHQ6IHN0cmluZywgdG9uZTogVG9hc3RNZXNzYWdlWyd0b25lJ10pOiB2b2lkIHtcbiAgICB0aGlzLmJ1cy5lbWl0KCd0b2FzdCcsIHsgdGV4dCwgdG9uZSB9IHNhdGlzZmllcyBUb2FzdE1lc3NhZ2UpO1xuICB9XG59XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IHR5cGUgeyBHcmlkUG9pbnQsIFZveWFnZURlZiB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgR1JJRF9NQVggPSAxMDtcblxuZXhwb3J0IGNvbnN0IEhBTkRDUkFGVEVEX1ZPWUFHRVM6IFZveWFnZURlZltdID0gW1xuICB7XG4gICAgaWQ6IDEsXG4gICAgbmFtZTogJ0NvcmFsIFRyaWFuZ2xlJyxcbiAgICBpc2xhbmROYW1lOiAnQ29yYWwgVHJpYW5nbGUgUmVlZicsXG4gICAgc2hhcGVMYWJlbDogJ1RyaWFuZ2xlJyxcbiAgICBraW5kOiAnb3JkZXJlZC1wYWlycycsXG4gICAgcG9pbnRzOiBbXG4gICAgICB7IHg6IDIsIHk6IDMgfSxcbiAgICAgIHsgeDogNywgeTogMyB9LFxuICAgICAgeyB4OiA1LCB5OiA4IH0sXG4gICAgXSxcbiAgICBjbG9zZVBvbHlnb246IHRydWUsXG4gICAgc3F1YWxsQ291bnQ6IDAsXG4gICAgaXNsYW5kQ29sb3I6IDB4M2ZhMzdjLFxuICAgIGJvbnVzU2FsdmFnZTogNjAsXG4gIH0sXG4gIHtcbiAgICBpZDogMixcbiAgICBuYW1lOiAnU3Vua2VuIEJhc3Rpb24nLFxuICAgIGlzbGFuZE5hbWU6ICdTdW5rZW4gQmFzdGlvbiBTaG9hbCcsXG4gICAgc2hhcGVMYWJlbDogJ1JlY3RhbmdsZScsXG4gICAga2luZDogJ29yZGVyZWQtcGFpcnMnLFxuICAgIHBvaW50czogW1xuICAgICAgeyB4OiAyLCB5OiAyIH0sXG4gICAgICB7IHg6IDgsIHk6IDIgfSxcbiAgICAgIHsgeDogOCwgeTogNiB9LFxuICAgICAgeyB4OiAyLCB5OiA2IH0sXG4gICAgXSxcbiAgICBjbG9zZVBvbHlnb246IHRydWUsXG4gICAgc3F1YWxsQ291bnQ6IDAsXG4gICAgaXNsYW5kQ29sb3I6IDB4NGI5Mzc0LFxuICAgIGJvbnVzU2FsdmFnZTogNzUsXG4gIH0sXG4gIHtcbiAgICBpZDogMyxcbiAgICBuYW1lOiAnVHJhZGV3aW5kIFBhc3NhZ2UnLFxuICAgIGlzbGFuZE5hbWU6ICdUcmFkZXdpbmQgQXRvbGwgQ2hhaW4nLFxuICAgIHNoYXBlTGFiZWw6ICdDb29yZGluYXRlIFNlcXVlbmNlJyxcbiAgICBraW5kOiAndHdvLXJ1bGUtc2VxdWVuY2UnLFxuICAgIHNlcXVlbmNlUnVsZToge1xuICAgICAgc3RhcnQ6IHsgeDogMSwgeTogMiB9LFxuICAgICAgZHg6IDIsXG4gICAgICBkeTogMixcbiAgICAgIHN0ZXBzVG9QbG90OiA0LFxuICAgIH0sXG4gICAgcG9pbnRzOiBbXG4gICAgICB7IHg6IDEsIHk6IDIgfSxcbiAgICAgIHsgeDogMywgeTogNCB9LFxuICAgICAgeyB4OiA1LCB5OiA2IH0sXG4gICAgICB7IHg6IDcsIHk6IDggfSxcbiAgICBdLFxuICAgIGNsb3NlUG9seWdvbjogZmFsc2UsXG4gICAgc3F1YWxsQ291bnQ6IDAsXG4gICAgaXNsYW5kQ29sb3I6IDB4M2I4ZjhjLFxuICAgIGJvbnVzU2FsdmFnZTogOTAsXG4gIH0sXG4gIHtcbiAgICBpZDogNCxcbiAgICBuYW1lOiAnRW1lcmFsZCBUcmFwZXpvaWQnLFxuICAgIGlzbGFuZE5hbWU6ICdFbWVyYWxkIFRyYXBlem9pZCBDYXknLFxuICAgIHNoYXBlTGFiZWw6ICdUcmFwZXpvaWQnLFxuICAgIGtpbmQ6ICdvcmRlcmVkLXBhaXJzJyxcbiAgICBwb2ludHM6IFtcbiAgICAgIHsgeDogMiwgeTogMiB9LFxuICAgICAgeyB4OiA5LCB5OiAyIH0sXG4gICAgICB7IHg6IDcsIHk6IDcgfSxcbiAgICAgIHsgeDogNCwgeTogNyB9LFxuICAgIF0sXG4gICAgY2xvc2VQb2x5Z29uOiB0cnVlLFxuICAgIHNxdWFsbENvdW50OiAyLFxuICAgIGlzbGFuZENvbG9yOiAweDM3OTk2OCxcbiAgICBib251c1NhbHZhZ2U6IDEwMCxcbiAgfSxcbiAge1xuICAgIGlkOiA1LFxuICAgIG5hbWU6ICdHYWxlIFJlZWYgUm91dGUnLFxuICAgIGlzbGFuZE5hbWU6ICdHYWxlIFJlZWYgUmVsaWMgQ2hhaW4nLFxuICAgIHNoYXBlTGFiZWw6ICdUd28tUnVsZSBTZXF1ZW5jZScsXG4gICAga2luZDogJ3R3by1ydWxlLXNlcXVlbmNlJyxcbiAgICBzZXF1ZW5jZVJ1bGU6IHtcbiAgICAgIHN0YXJ0OiB7IHg6IDEsIHk6IDEgfSxcbiAgICAgIGR4OiAzLFxuICAgICAgZHk6IDIsXG4gICAgICBzdGVwc1RvUGxvdDogNCxcbiAgICB9LFxuICAgIHBvaW50czogW1xuICAgICAgeyB4OiAxLCB5OiAxIH0sXG4gICAgICB7IHg6IDQsIHk6IDMgfSxcbiAgICAgIHsgeDogNywgeTogNSB9LFxuICAgICAgeyB4OiAxMCwgeTogNyB9LFxuICAgIF0sXG4gICAgY2xvc2VQb2x5Z29uOiBmYWxzZSxcbiAgICBzcXVhbGxDb3VudDogMyxcbiAgICBpc2xhbmRDb2xvcjogMHg0YzllODIsXG4gICAgYm9udXNTYWx2YWdlOiAxMTUsXG4gIH0sXG4gIHtcbiAgICBpZDogNixcbiAgICBuYW1lOiAnQ3Jvd24gQXJjaGlwZWxhZ28nLFxuICAgIGlzbGFuZE5hbWU6ICdDcm93biBvZiB0aGUgUXVhZHJhbnQnLFxuICAgIHNoYXBlTGFiZWw6ICdQZW50YWdvbicsXG4gICAga2luZDogJ29yZGVyZWQtcGFpcnMnLFxuICAgIHBvaW50czogW1xuICAgICAgeyB4OiAyLCB5OiAyIH0sXG4gICAgICB7IHg6IDgsIHk6IDIgfSxcbiAgICAgIHsgeDogOSwgeTogNiB9LFxuICAgICAgeyB4OiA1LCB5OiA5IH0sXG4gICAgICB7IHg6IDEsIHk6IDYgfSxcbiAgICBdLFxuICAgIGNsb3NlUG9seWdvbjogdHJ1ZSxcbiAgICBzcXVhbGxDb3VudDogMyxcbiAgICBpc2xhbmRDb2xvcjogMHg0ZTk5NjAsXG4gICAgYm9udXNTYWx2YWdlOiAxNDAsXG4gIH0sXG5dO1xuXG5jb25zdCBFTkRMRVNTX05BTUVTID0gW1xuICAnU2V4dGFudCBMYWdvb24nLFxuICAnR2lsZGVkIFNob2FsJyxcbiAgJ0NvbXBhc3MgS2V5JyxcbiAgJ0FzdHJvbGFiZSBSZWVmJyxcbiAgJ01lcmlkaWFuIElzbGUnLFxuICAnTWFyaW5lciBBdG9sbCcsXG5dO1xuXG5leHBvcnQgZnVuY3Rpb24gZ2V0Vm95YWdlKGluZGV4OiBudW1iZXIpOiBWb3lhZ2VEZWYge1xuICBpZiAoaW5kZXggPCBIQU5EQ1JBRlRFRF9WT1lBR0VTLmxlbmd0aCkge1xuICAgIHJldHVybiBIQU5EQ1JBRlRFRF9WT1lBR0VTW2luZGV4XTtcbiAgfVxuICByZXR1cm4gYnVpbGRFbmRsZXNzVm95YWdlKGluZGV4KTtcbn1cblxuZnVuY3Rpb24gYnVpbGRFbmRsZXNzVm95YWdlKGluZGV4OiBudW1iZXIpOiBWb3lhZ2VEZWYge1xuICBjb25zdCBzZWVkID0gaW5kZXggKyAxO1xuICBjb25zdCBpc1NlcXVlbmNlID0gc2VlZCAlIDIgPT09IDE7XG4gIGNvbnN0IG5hbWUgPSBFTkRMRVNTX05BTUVTW3NlZWQgJSBFTkRMRVNTX05BTUVTLmxlbmd0aF07XG5cbiAgaWYgKGlzU2VxdWVuY2UpIHtcbiAgICBjb25zdCBkeCA9IDEgKyAoc2VlZCAlIDMpOyAvLyAxLi4zXG4gICAgY29uc3QgZHkgPSAxICsgKChzZWVkICsgMSkgJSAzKTsgLy8gMS4uM1xuICAgIGNvbnN0IHN0YXJ0WCA9IDEgKyAoc2VlZCAlIDIpO1xuICAgIGNvbnN0IHN0YXJ0WSA9IDEgKyAoKHNlZWQgKyAxKSAlIDIpO1xuICAgIGNvbnN0IHBvaW50czogR3JpZFBvaW50W10gPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDQ7IGkrKykge1xuICAgICAgY29uc3QgcHggPSBzdGFydFggKyBkeCAqIGk7XG4gICAgICBjb25zdCBweSA9IHN0YXJ0WSArIGR5ICogaTtcbiAgICAgIGlmIChweCA8PSBHUklEX01BWCAmJiBweSA8PSBHUklEX01BWCkge1xuICAgICAgICBwb2ludHMucHVzaCh7IHg6IHB4LCB5OiBweSB9KTtcbiAgICAgIH1cbiAgICB9XG4gICAgcmV0dXJuIHtcbiAgICAgIGlkOiBpbmRleCArIDEsXG4gICAgICBuYW1lLFxuICAgICAgaXNsYW5kTmFtZTogYCR7bmFtZX0gUGFzc2FnZWAsXG4gICAgICBzaGFwZUxhYmVsOiAnVHdvLVJ1bGUgU2VxdWVuY2UnLFxuICAgICAga2luZDogJ3R3by1ydWxlLXNlcXVlbmNlJyxcbiAgICAgIHNlcXVlbmNlUnVsZToge1xuICAgICAgICBzdGFydDogeyB4OiBzdGFydFgsIHk6IHN0YXJ0WSB9LFxuICAgICAgICBkeCxcbiAgICAgICAgZHksXG4gICAgICAgIHN0ZXBzVG9QbG90OiBwb2ludHMubGVuZ3RoLFxuICAgICAgfSxcbiAgICAgIHBvaW50cyxcbiAgICAgIGNsb3NlUG9seWdvbjogZmFsc2UsXG4gICAgICBzcXVhbGxDb3VudDogMyxcbiAgICAgIGlzbGFuZENvbG9yOiAweDNlOTQ4NCxcbiAgICAgIGJvbnVzU2FsdmFnZTogMTIwICsgKGluZGV4IC0gSEFORENSQUZURURfVk9ZQUdFUy5sZW5ndGgpICogMTUsXG4gICAgfTtcbiAgfVxuXG4gIC8vIEdlb21ldHJpYyBwb2x5Z29uIChkaWFtb25kIG9yIHBhcmFsbGVsb2dyYW0pXG4gIGNvbnN0IGN4ID0gNTtcbiAgY29uc3QgY3kgPSA1O1xuICBjb25zdCByeCA9IDIgKyAoc2VlZCAlIDMpO1xuICBjb25zdCByeSA9IDIgKyAoKHNlZWQgKyAxKSAlIDMpO1xuICBjb25zdCBwb2ludHM6IEdyaWRQb2ludFtdID0gW1xuICAgIHsgeDogTWF0aC5tYXgoMSwgY3ggLSByeCksIHk6IGN5IH0sXG4gICAgeyB4OiBjeCwgeTogTWF0aC5taW4oR1JJRF9NQVggLSAxLCBjeSArIHJ5KSB9LFxuICAgIHsgeDogTWF0aC5taW4oR1JJRF9NQVggLSAxLCBjeCArIHJ4KSwgeTogY3kgfSxcbiAgICB7IHg6IGN4LCB5OiBNYXRoLm1heCgxLCBjeSAtIHJ5KSB9LFxuICBdO1xuXG4gIHJldHVybiB7XG4gICAgaWQ6IGluZGV4ICsgMSxcbiAgICBuYW1lLFxuICAgIGlzbGFuZE5hbWU6IGAke25hbWV9IERpYW1vbmRgLFxuICAgIHNoYXBlTGFiZWw6ICdEaWFtb25kJyxcbiAgICBraW5kOiAnb3JkZXJlZC1wYWlycycsXG4gICAgcG9pbnRzLFxuICAgIGNsb3NlUG9seWdvbjogdHJ1ZSxcbiAgICBzcXVhbGxDb3VudDogMyxcbiAgICBpc2xhbmRDb2xvcjogMHg0NTljNzIsXG4gICAgYm9udXNTYWx2YWdlOiAxMzAgKyAoaW5kZXggLSBIQU5EQ1JBRlRFRF9WT1lBR0VTLmxlbmd0aCkgKiAxNSxcbiAgfTtcbn1cblxuZXhwb3J0IGNvbnN0IFVQR1JBREVfQ09TVFM6IFJlY29yZDwnc3B5Z2xhc3MnIHwgJ2h1bGwnIHwgJ3NhaWxzJywgW251bWJlciwgbnVtYmVyXT4gPSB7XG4gIHNweWdsYXNzOiBbNTAsIDEwMF0sXG4gIGh1bGw6IFs2MCwgMTIwXSxcbiAgc2FpbHM6IFs1MCwgMTAwXSxcbn07XG5cbmV4cG9ydCBmdW5jdGlvbiBnZXRVcGdyYWRlQ29zdChrZXk6ICdzcHlnbGFzcycgfCAnaHVsbCcgfCAnc2FpbHMnLCBsZXZlbDogbnVtYmVyKTogbnVtYmVyIHwgbnVsbCB7XG4gIGNvbnN0IGNvc3RzID0gVVBHUkFERV9DT1NUU1trZXldO1xuICBpZiAobGV2ZWwgPj0gY29zdHMubGVuZ3RoKSByZXR1cm4gbnVsbDtcbiAgcmV0dXJuIGNvc3RzW2xldmVsXTtcbn1cbiIsICJpbXBvcnQgdHlwZSB7IENoYXJ0U2NlbmUgfSBmcm9tICcuL3NjZW5lcy9DaGFydFNjZW5lJztcbmltcG9ydCB0eXBlIHsgR2FtZVN0YXRlU25hcHNob3QsIFRvYXN0TWVzc2FnZSwgVXBncmFkZUtleSB9IGZyb20gJy4vdHlwZXMnO1xuaW1wb3J0IHsgZ2V0VXBncmFkZUNvc3QgfSBmcm9tICcuL3ZveWFnZXMnO1xuXG5leHBvcnQgY2xhc3MgR2FtZVVJIHtcbiAgcHJpdmF0ZSBzY2VuZTogQ2hhcnRTY2VuZTtcbiAgcHJpdmF0ZSB0b2FzdFRpbWVvdXQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuXG4gIC8vIEVsZW1lbnRzXG4gIHByaXZhdGUgdG9wSHVkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RvcC1odWQnKSE7XG4gIHByaXZhdGUgaHVkQm9keSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYm9keScpITtcbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB2b3lhZ2VNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2b3lhZ2UtbW9kYWwnKSE7XG4gIHByaXZhdGUgZ2FtZW92ZXJNb2RhbCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnYW1lb3Zlci1tb2RhbCcpITtcblxuICBwcml2YXRlIGJ0blN0YXJ0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1zdGFydCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkRyb3AgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRyb3AtYnVveScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bk11dGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW11dGUnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBidG5OZXh0Vm95YWdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LXZveWFnZScpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0blJlc3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXJlc3RhcnQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGh1ZFZveWFnZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtdm95YWdlJykhO1xuICBwcml2YXRlIGh1ZEhlYXJ0cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtaGVhcnRzJykhO1xuICBwcml2YXRlIGh1ZFNhbHZhZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNhbHZhZ2UnKSE7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuXG4gIHByaXZhdGUgZGVza1ZveWFnZU5hbWUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGVzay12b3lhZ2UtbmFtZScpITtcbiAgcHJpdmF0ZSBkZXNrTW9kZUJhZGdlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rlc2stbW9kZS1iYWRnZScpITtcbiAgcHJpdmF0ZSBkaXNwYXRjaExhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rpc3BhdGNoLWxhYmVsJykhO1xuICBwcml2YXRlIGRpc3BhdGNoVGFyZ2V0ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Rpc3BhdGNoLXRhcmdldCcpITtcbiAgcHJpdmF0ZSBkaXNwYXRjaFJ1bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZGlzcGF0Y2gtcnVsZScpITtcbiAgcHJpdmF0ZSBkaXNwYXRjaFBvaW50cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdkaXNwYXRjaC1wb2ludHMnKSE7XG4gIHByaXZhdGUgcmVhZG91dFggPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgncmVhZG91dC14JykhO1xuICBwcml2YXRlIHJlYWRvdXRZID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3JlYWRvdXQteScpITtcbiAgcHJpdmF0ZSBjb250cm9sSGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdjb250cm9sLWhpbnQnKSE7XG4gIHByaXZhdGUgdG9hc3RCYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndG9hc3QtYmFubmVyJykhO1xuXG4gIHByaXZhdGUgdXBnQnV0dG9uczogUmVjb3JkPFVwZ3JhZGVLZXksIEhUTUxCdXR0b25FbGVtZW50PiA9IHtcbiAgICBzcHlnbGFzczogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZy1zcHlnbGFzcycpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIGh1bGw6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cGctaHVsbCcpIGFzIEhUTUxCdXR0b25FbGVtZW50LFxuICAgIHNhaWxzOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBnLXNhaWxzJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQsXG4gIH07XG5cbiAgcHJpdmF0ZSB1cGdNZXRhczogUmVjb3JkPFVwZ3JhZGVLZXksIEhUTUxFbGVtZW50PiA9IHtcbiAgICBzcHlnbGFzczogZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3VwZy1zcHlnbGFzcy1tZXRhJykhLFxuICAgIGh1bGw6IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cGctaHVsbC1tZXRhJykhLFxuICAgIHNhaWxzOiBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBnLXNhaWxzLW1ldGEnKSEsXG4gIH07XG5cbiAgcHJpdmF0ZSB2bVRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZveWFnZS1tb2RhbC10aXRsZScpITtcbiAgcHJpdmF0ZSB2bURlc2MgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndm95YWdlLW1vZGFsLWRlc2MnKSE7XG4gIHByaXZhdGUgdm1Cb251cyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2bS1ib251cycpITtcbiAgcHJpdmF0ZSB2bVNhbHZhZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndm0tc2FsdmFnZScpITtcbiAgcHJpdmF0ZSB2bVNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZtLXNjb3JlJykhO1xuXG4gIHByaXZhdGUgZ29TY29yZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby1zY29yZScpITtcbiAgcHJpdmF0ZSBnb0lzbGFuZHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28taXNsYW5kcycpITtcbiAgcHJpdmF0ZSBnb0FjY3VyYWN5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLWFjY3VyYWN5JykhO1xuXG4gIGNvbnN0cnVjdG9yKHNjZW5lOiBDaGFydFNjZW5lKSB7XG4gICAgdGhpcy5zY2VuZSA9IHNjZW5lO1xuICAgIHRoaXMudXBkYXRlRGV2aWNlSGludCgpO1xuICAgIHRoaXMuYmluZEV2ZW50cygpO1xuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVEZXZpY2VIaW50KCk6IHZvaWQge1xuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIHRoaXMuY29udHJvbEhpbnQudGV4dENvbnRlbnQgPSBpc0NvYXJzZVxuICAgICAgPyAnVGFwIGdyaWQgdG8gYWltIFx1MDBCNyBUYXAgYWdhaW4gb3IgRHJvcCBCdW95J1xuICAgICAgOiAnQ2xpY2sgZ3JpZCBvciBBcnJvd3MvV0FTRCBcdTAwQjcgU3BhY2UgdG8gRHJvcCc7XG4gIH1cblxuICBwcml2YXRlIGJpbmRFdmVudHMoKTogdm9pZCB7XG4gICAgdGhpcy5idG5TdGFydC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIGlmICghdGhpcy5zY2VuZS5pc1JlYWR5KCkpIHJldHVybjtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnROZXdHYW1lKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkRyb3AuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLmRyb3BCdW95KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk11dGUuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnRvZ2dsZU11dGUoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuTmV4dFZveWFnZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnROZXh0Vm95YWdlKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH0pO1xuXG4gICAgKFsnc3B5Z2xhc3MnLCAnaHVsbCcsICdzYWlscyddIGFzIFVwZ3JhZGVLZXlbXSkuZm9yRWFjaCgoa2V5KSA9PiB7XG4gICAgICB0aGlzLnVwZ0J1dHRvbnNba2V5XS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgICAgdGhpcy5zY2VuZS5wdXJjaGFzZVVwZ3JhZGUoa2V5KTtcbiAgICAgIH0pO1xuICAgIH0pO1xuXG4gICAgLy8gS2V5Ym9hcmQgc2hvcnRjdXQgb24gVGl0bGUgLyBNb2RhbHNcbiAgICB3aW5kb3cuYWRkRXZlbnRMaXN0ZW5lcigna2V5ZG93bicsIChldikgPT4ge1xuICAgICAgaWYgKGV2LmtleSA9PT0gJ0VudGVyJyB8fCBldi5rZXkgPT09ICcgJykge1xuICAgICAgICBjb25zdCBzdCA9IHRoaXMuc2NlbmUuZ2V0U3RhdGVTbmFwc2hvdCgpO1xuICAgICAgICBpZiAoc3Quc2NyZWVuID09PSAndGl0bGUnICYmIHRoaXMuc2NlbmUuaXNSZWFkeSgpKSB7XG4gICAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgICB9IGVsc2UgaWYgKHN0LnNjcmVlbiA9PT0gJ3ZveWFnZS1jb21wbGV0ZScpIHtcbiAgICAgICAgICBldi5wcmV2ZW50RGVmYXVsdCgpO1xuICAgICAgICAgIHRoaXMuc2NlbmUuc3RhcnROZXh0Vm95YWdlKCk7XG4gICAgICAgIH0gZWxzZSBpZiAoc3Quc2NyZWVuID09PSAnZ2FtZW92ZXInKSB7XG4gICAgICAgICAgZXYucHJldmVudERlZmF1bHQoKTtcbiAgICAgICAgICB0aGlzLnNjZW5lLnN0YXJ0TmV3R2FtZSgpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjZW5lLmJ1cy5vbigncmVhZHknLCAoKSA9PiB7XG4gICAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgICB0aGlzLmJ0blN0YXJ0LnRleHRDb250ZW50ID0gJ1NldCBTYWlsJztcbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmUuYnVzLm9uKCdzdGF0ZScsIChzbmFwc2hvdDogR2FtZVN0YXRlU25hcHNob3QpID0+IHtcbiAgICAgIHRoaXMucmVuZGVyKHNuYXBzaG90KTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmUuYnVzLm9uKCd0b2FzdCcsIChtc2c6IFRvYXN0TWVzc2FnZSkgPT4ge1xuICAgICAgdGhpcy5zaG93VG9hc3QobXNnKTtcbiAgICB9KTtcblxuICAgIGlmICh0aGlzLnNjZW5lLmlzUmVhZHkoKSkge1xuICAgICAgdGhpcy5idG5TdGFydC5kaXNhYmxlZCA9IGZhbHNlO1xuICAgICAgdGhpcy5idG5TdGFydC50ZXh0Q29udGVudCA9ICdTZXQgU2FpbCc7XG4gICAgICB0aGlzLnJlbmRlcih0aGlzLnNjZW5lLmdldFN0YXRlU25hcHNob3QoKSk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZW5kZXIoczogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICBjb25zdCBpc1RpdGxlID0gcy5zY3JlZW4gPT09ICd0aXRsZSc7XG4gICAgY29uc3QgaXNWb3lhZ2VEb25lID0gcy5zY3JlZW4gPT09ICd2b3lhZ2UtY29tcGxldGUnO1xuICAgIGNvbnN0IGlzR2FtZU92ZXIgPSBzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJztcblxuICAgIHRoaXMudGl0bGVPdmVybGF5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1RpdGxlKTtcbiAgICB0aGlzLnZveWFnZU1vZGFsLmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsICFpc1ZveWFnZURvbmUpO1xuICAgIHRoaXMuZ2FtZW92ZXJNb2RhbC5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCAhaXNHYW1lT3Zlcik7XG4gICAgdGhpcy50b3BIdWQuY2xhc3NMaXN0LnRvZ2dsZSgnaGlkZGVuJywgaXNUaXRsZSk7XG4gICAgdGhpcy5odWRCb2R5LmNsYXNzTGlzdC50b2dnbGUoJ2hpZGRlbicsIGlzVGl0bGUpO1xuXG4gICAgLy8gVG9wIEhVRFxuICAgIGNvbnN0IHZveWFnZU51bSA9IHMudm95YWdlSW5kZXggKyAxO1xuICAgIHRoaXMuaHVkVm95YWdlLnRleHRDb250ZW50ID1cbiAgICAgIHZveWFnZU51bSA8PSBzLnRvdGFsVm95YWdlcyA/IGBWb3lhZ2UgJHt2b3lhZ2VOdW19LyR7cy50b3RhbFZveWFnZXN9YCA6IGBFbmRsZXNzICMke3ZveWFnZU51bX1gO1xuICAgIHRoaXMuaHVkU2FsdmFnZS50ZXh0Q29udGVudCA9IGAke3Muc2FsdmFnZX1nYDtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gYCR7cy5zY29yZX1gO1xuICAgIHRoaXMuYnRuTXV0ZS50ZXh0Q29udGVudCA9IHMubXV0ZWQgPyAnU0ZYIE9GRicgOiAnU0ZYIE9OJztcblxuICAgIC8vIEh1bGwgSGVhcnRzXG4gICAgbGV0IGhlYXJ0c0h0bWwgPSAnJztcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IHMubWF4TGl2ZXM7IGkrKykge1xuICAgICAgaGVhcnRzSHRtbCArPVxuICAgICAgICBpIDwgcy5saXZlcyA/ICc8c3BhbiBjbGFzcz1cImhlYXJ0LWZ1bGxcIj4mIzk4Mjk7PC9zcGFuPicgOiAnPHNwYW4gY2xhc3M9XCJoZWFydC1lbXB0eVwiPiYjOTgyOTs8L3NwYW4+JztcbiAgICB9XG4gICAgdGhpcy5odWRIZWFydHMuaW5uZXJIVE1MID0gaGVhcnRzSHRtbDtcblxuICAgIC8vIFJpZ2h0IEJyYXNzIERpc3BhdGNoIERlc2tcbiAgICB0aGlzLmRlc2tWb3lhZ2VOYW1lLnRleHRDb250ZW50ID0gcy52b3lhZ2VOYW1lO1xuICAgIHRoaXMuZGVza01vZGVCYWRnZS50ZXh0Q29udGVudCA9XG4gICAgICBzLnZveWFnZUtpbmQgPT09ICd0d28tcnVsZS1zZXF1ZW5jZScgPyAnVHdvLVJ1bGUgU2VxJyA6ICdPcmRlcmVkIFBhaXInO1xuXG4gICAgY29uc3QgbmV4dFB0ID0gcy5wb2ludHNbcy5wbG90dGVkQ291bnRdO1xuICAgIGlmIChzLnZveWFnZUtpbmQgPT09ICd0d28tcnVsZS1zZXF1ZW5jZScgJiYgcy5zZXF1ZW5jZVJ1bGUpIHtcbiAgICAgIGNvbnN0IHIgPSBzLnNlcXVlbmNlUnVsZTtcbiAgICAgIHRoaXMuZGlzcGF0Y2hMYWJlbC50ZXh0Q29udGVudCA9IGBTZXF1ZW5jZSBTdGVwICR7TWF0aC5taW4ocy5wbG90dGVkQ291bnQgKyAxLCBzLnBvaW50cy5sZW5ndGgpfSBvZiAke3MucG9pbnRzLmxlbmd0aH1gO1xuICAgICAgdGhpcy5kaXNwYXRjaFJ1bGUuY2xhc3NMaXN0LnJlbW92ZSgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmRpc3BhdGNoUnVsZS5pbm5lckhUTUwgPVxuICAgICAgICBgU3RhcnQ6IDxzdHJvbmc+KCR7ci5zdGFydC54fSwgJHtyLnN0YXJ0Lnl9KTwvc3Ryb25nPjxicj5gICtcbiAgICAgICAgYFJ1bGUgPHNwYW4gY2xhc3M9XCJjb29yZC14XCI+WDogKyR7ci5keH08L3NwYW4+ICZuYnNwO3wmbmJzcDsgPHNwYW4gY2xhc3M9XCJjb29yZC15XCI+WTogKyR7ci5keX08L3NwYW4+YDtcblxuICAgICAgaWYgKHMucGxvdHRlZENvdW50ID09PSAwKSB7XG4gICAgICAgIHRoaXMuZGlzcGF0Y2hUYXJnZXQuaW5uZXJIVE1MID1cbiAgICAgICAgICBgPHNwYW4+KDxzcGFuIGNsYXNzPVwiY29vcmQteFwiPiR7ci5zdGFydC54fTwvc3Bhbj4sIDxzcGFuIGNsYXNzPVwiY29vcmQteVwiPiR7ci5zdGFydC55fTwvc3Bhbj4pPC9zcGFuPmA7XG4gICAgICB9IGVsc2UgaWYgKG5leHRQdCkge1xuICAgICAgICBjb25zdCBwcmV2ID0gcy5wb2ludHNbcy5wbG90dGVkQ291bnQgLSAxXTtcbiAgICAgICAgdGhpcy5kaXNwYXRjaFRhcmdldC5pbm5lckhUTUwgPVxuICAgICAgICAgIGA8c3Bhbj4oJHtwcmV2Lnh9KyR7ci5keH0sICR7cHJldi55fSske3IuZHl9KTwvc3Bhbj5gO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5kaXNwYXRjaFRhcmdldC5pbm5lckhUTUwgPSBgPHNwYW4+Q2hhcnRlZCE8L3NwYW4+YDtcbiAgICAgIH1cbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5kaXNwYXRjaFJ1bGUuY2xhc3NMaXN0LmFkZCgnaGlkZGVuJyk7XG4gICAgICB0aGlzLmRpc3BhdGNoTGFiZWwudGV4dENvbnRlbnQgPSBgUGxvdCBQb2ludCAke01hdGgubWluKHMucGxvdHRlZENvdW50ICsgMSwgcy5wb2ludHMubGVuZ3RoKX0gb2YgJHtzLnBvaW50cy5sZW5ndGh9YDtcbiAgICAgIGlmIChuZXh0UHQpIHtcbiAgICAgICAgdGhpcy5kaXNwYXRjaFRhcmdldC5pbm5lckhUTUwgPVxuICAgICAgICAgIGA8c3Bhbj4oPHNwYW4gY2xhc3M9XCJjb29yZC14XCI+JHtuZXh0UHQueH08L3NwYW4+LCA8c3BhbiBjbGFzcz1cImNvb3JkLXlcIj4ke25leHRQdC55fTwvc3Bhbj4pPC9zcGFuPmA7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmRpc3BhdGNoVGFyZ2V0LmlubmVySFRNTCA9IGA8c3Bhbj5DaGFydGVkITwvc3Bhbj5gO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vIFBvaW50cyBwcm9ncmVzcyBjaGlwc1xuICAgIHRoaXMuZGlzcGF0Y2hQb2ludHMuaW5uZXJIVE1MID0gcy5wb2ludHNcbiAgICAgIC5tYXAoKHB0LCBpZHgpID0+IHtcbiAgICAgICAgY29uc3QgY2xzID0gaWR4IDwgcy5wbG90dGVkQ291bnQgPyAncHQtY2hpcCBkb25lJyA6IGlkeCA9PT0gcy5wbG90dGVkQ291bnQgPyAncHQtY2hpcCBhY3RpdmUnIDogJ3B0LWNoaXAnO1xuICAgICAgICBjb25zdCBzaG93Q29vcmRzID0gcy52b3lhZ2VLaW5kID09PSAnb3JkZXJlZC1wYWlycycgfHwgaWR4IDwgcy5wbG90dGVkQ291bnQgfHwgaWR4ID09PSAwO1xuICAgICAgICBjb25zdCBsYWJlbCA9IHNob3dDb29yZHMgPyBgKCR7cHQueH0sJHtwdC55fSlgIDogYCg/LD8pYDtcbiAgICAgICAgcmV0dXJuIGA8c3BhbiBjbGFzcz1cIiR7Y2xzfVwiPiR7bGFiZWx9PC9zcGFuPmA7XG4gICAgICB9KVxuICAgICAgLmpvaW4oJycpO1xuXG4gICAgLy8gTGl2ZSBDdXJzb3IgUmVhZG91dFxuICAgIHRoaXMucmVhZG91dFgudGV4dENvbnRlbnQgPSBgWDogJHtzLmN1cnNvci54fWA7XG4gICAgdGhpcy5yZWFkb3V0WS50ZXh0Q29udGVudCA9IGBZOiAke3MuY3Vyc29yLnl9YDtcbiAgICB0aGlzLmJ0bkRyb3AuZGlzYWJsZWQgPSBzLnBsYXllci5zYWlsaW5nIHx8IHMuc2NyZWVuICE9PSAncGxheWluZyc7XG4gICAgdGhpcy5idG5Ecm9wLnRleHRDb250ZW50ID0gYERyb3AgQnVveSAoJHtzLmN1cnNvci54fSwgJHtzLmN1cnNvci55fSlgO1xuXG4gICAgLy8gVXBncmFkZXNcbiAgICAoWydzcHlnbGFzcycsICdodWxsJywgJ3NhaWxzJ10gYXMgVXBncmFkZUtleVtdKS5mb3JFYWNoKChrZXkpID0+IHtcbiAgICAgIGNvbnN0IGx2ID0gcy51cGdyYWRlc1trZXldO1xuICAgICAgY29uc3QgY29zdCA9IGdldFVwZ3JhZGVDb3N0KGtleSwgbHYpO1xuICAgICAgY29uc3QgYnRuID0gdGhpcy51cGdCdXR0b25zW2tleV07XG4gICAgICBjb25zdCBtZXRhID0gdGhpcy51cGdNZXRhc1trZXldO1xuICAgICAgaWYgKGNvc3QgPT09IG51bGwpIHtcbiAgICAgICAgbWV0YS50ZXh0Q29udGVudCA9ICdNQVgnO1xuICAgICAgICBidG4uZGlzYWJsZWQgPSB0cnVlO1xuICAgICAgICBidG4uY2xhc3NMaXN0LnJlbW92ZSgnYWZmb3JkYWJsZScpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgbWV0YS50ZXh0Q29udGVudCA9IGBMdiR7bHZ9IFx1MDBCNyAke2Nvc3R9Z2A7XG4gICAgICAgIGNvbnN0IGNhbkFmZm9yZCA9IHMuc2FsdmFnZSA+PSBjb3N0O1xuICAgICAgICBidG4uZGlzYWJsZWQgPSAhY2FuQWZmb3JkO1xuICAgICAgICBidG4uY2xhc3NMaXN0LnRvZ2dsZSgnYWZmb3JkYWJsZScsIGNhbkFmZm9yZCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBWb3lhZ2UgQ29tcGxldGUgTW9kYWxcbiAgICBpZiAoaXNWb3lhZ2VEb25lKSB7XG4gICAgICB0aGlzLnZtVGl0bGUudGV4dENvbnRlbnQgPSBgJHtzLmlzbGFuZE5hbWV9IENoYXJ0ZWQhYDtcbiAgICAgIHRoaXMudm1EZXNjLnRleHRDb250ZW50ID0gYENvbm5lY3RlZCAke3MucG9pbnRzLmxlbmd0aH0gUXVhZHJhbnQtSSBjb29yZGluYXRlcyB0byByZXZlYWwgdGhlICR7cy5zaGFwZUxhYmVsfS5gO1xuICAgICAgdGhpcy52bUJvbnVzLnRleHRDb250ZW50ID0gYCske3Mudm95YWdlSW5kZXggPCA2ID8gWzYwLCA3NSwgOTAsIDEwMCwgMTE1LCAxNDBdW3Mudm95YWdlSW5kZXhdIDogMTIwfWdgO1xuICAgICAgdGhpcy52bVNhbHZhZ2UudGV4dENvbnRlbnQgPSBgJHtzLnNhbHZhZ2V9Z2A7XG4gICAgICB0aGlzLnZtU2NvcmUudGV4dENvbnRlbnQgPSBgJHtzLnNjb3JlfWA7XG4gICAgICB0aGlzLmJ0bk5leHRWb3lhZ2UudGV4dENvbnRlbnQgPVxuICAgICAgICBzLnZveWFnZUluZGV4ICsgMSA8IHMudG90YWxWb3lhZ2VzID8gYFNhaWwgVm95YWdlICR7cy52b3lhZ2VJbmRleCArIDJ9YCA6ICdTYWlsIEVuZGxlc3MgQ2hhcnQnO1xuICAgIH1cblxuICAgIC8vIEdhbWUgT3ZlciBNb2RhbFxuICAgIGlmIChpc0dhbWVPdmVyKSB7XG4gICAgICBjb25zdCBhY2MgPSBzLmF0dGVtcHRzID4gMCA/IE1hdGgucm91bmQoKHMuY29ycmVjdFBsb3RzIC8gcy5hdHRlbXB0cykgKiAxMDApIDogMDtcbiAgICAgIHRoaXMuZ29TY29yZS50ZXh0Q29udGVudCA9IGAke3Muc2NvcmV9YDtcbiAgICAgIHRoaXMuZ29Jc2xhbmRzLnRleHRDb250ZW50ID0gYCR7cy5pc2xhbmRzQ2hhcnRlZH1gO1xuICAgICAgdGhpcy5nb0FjY3VyYWN5LnRleHRDb250ZW50ID0gYCR7YWNjfSVgO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KG1zZzogVG9hc3RNZXNzYWdlKTogdm9pZCB7XG4gICAgdGhpcy50b2FzdEJhbm5lci50ZXh0Q29udGVudCA9IG1zZy50ZXh0O1xuICAgIHRoaXMudG9hc3RCYW5uZXIuY2xhc3NOYW1lID0gbXNnLnRvbmUgPT09ICdpbmZvJyA/ICcnIDogbXNnLnRvbmU7XG4gICAgaWYgKHRoaXMudG9hc3RUaW1lb3V0ICE9PSBudWxsKSB7XG4gICAgICB3aW5kb3cuY2xlYXJUaW1lb3V0KHRoaXMudG9hc3RUaW1lb3V0KTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVvdXQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICB0aGlzLnRvYXN0QmFubmVyLmNsYXNzTmFtZSA9ICcnO1xuICAgIH0sIDQyMDApO1xuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFBSSxHQUFHLElBQUksV0FBVyxTQUFTLElBQUksR0FDOUMsTUFBTSxTQUFTLFNBQVMsUUFBUTtBQUVwQyxZQUFJLENBQUMsUUFBUSxRQUFRLEdBQUcsRUFBRyxTQUFRLFFBQVEsR0FBRyxJQUFJLFVBQVUsUUFBUTtBQUFBLGlCQUMzRCxDQUFDLFFBQVEsUUFBUSxHQUFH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LFFBQ1osT0FBTyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxRQUNwQixJQUFJO0FBQUEsUUFDSixJQUFJO0FBQUEsUUFDSixhQUFhO0FBQUEsTUFDZjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsUUFDYixFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxRQUNiLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLFFBQ2IsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDZjtBQUFBLE1BQ0EsY0FBYztBQUFBLE1BQ2QsYUFBYTtBQUFBLE1BQ2IsYUFBYTtBQUFBLE1BQ2IsY0FBYztBQUFBLElBQ2hCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osWUFBWTtBQUFBLE1BQ1osTUFBTTtBQUFBLE1BQ04sUUFBUTtBQUFBLFFBQ04sRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsUUFDYixFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxRQUNiLEVBQUUsR0FBRyxHQUFHLEdBQUcsRUFBRTtBQUFBLFFBQ2IsRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEsTUFDZjtBQUFBLE1BQ0EsY0FBYztBQUFBLE1BQ2QsYUFBYTtBQUFBLE1BQ2IsYUFBYTtBQUFBLE1BQ2IsY0FBYztBQUFBLElBQ2hCO0FBQUEsSUFDQTtBQUFBLE1BQ0UsSUFBSTtBQUFBLE1BQ0osTUFBTTtBQUFBLE1BQ04sWUFBWTtBQUFBLE1BQ1osWUFBWTtBQUFBLE1BQ1osTUFBTTtBQUFBLE1BQ04sY0FBYztBQUFBLFFBQ1osT0FBTyxFQUFFLEdBQUcsR0FBRyxHQUFHLEVBQUU7QUFBQSxRQUNwQixJQUFJO0FBQUEsUUFDSixJQUFJO0FBQUEsUUFDSixhQUFhO0FBQUEsTUFDZjtBQUFBLE1BQ0EsUUFBUTtBQUFBLFFBQ04sRUFBRSxHQUFHLEdBQUcsR0FBRyxFQUFFO0FBQUEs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
