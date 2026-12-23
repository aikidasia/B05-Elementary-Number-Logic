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

  // ../tmp/pf-build-phaser-shim-Z8D4TP/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-Z8D4TP/phaser-global-shim.cjs"(exports, module) {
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
  var GreenhouseAudio = class {
    audio;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.audio = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.65,
        muteStorageKey: "alchemical_bloom_muted",
        defaultSfxMinGapMs: 40
      });
    }
    async preload() {
      if (this.loaded) return;
      this.loaded = true;
      try {
        await this.audio.load({
          bgm: "assets/audio/greenhouse_bgm.mp3",
          pickup: "assets/audio/sfx_pickup.wav",
          place: "assets/audio/sfx_place.wav",
          swap: "assets/audio/sfx_swap.wav",
          tool: "assets/audio/sfx_tool.wav",
          snap: "assets/audio/sfx_snap.wav",
          bloom: "assets/audio/sfx_bloom.wav",
          tilt: "assets/audio/sfx_tilt.wav",
          click: "assets/audio/sfx_click.wav"
        });
      } catch {
      }
    }
    unlockAndStartBgm() {
      this.audio.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.audio.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 600 });
      }
    }
    playPickup() {
      this.audio.playSfx("pickup", { volume: 0.6, jitter: 0.06 });
    }
    playPlace() {
      this.audio.playSfx("place", { volume: 0.68, jitter: 0.05 });
    }
    playSwap() {
      this.audio.playSfx("swap", { volume: 0.68, jitter: 0.05 });
    }
    playTool() {
      this.audio.playSfx("tool", { volume: 0.58, jitter: 0.04 });
    }
    playSnap() {
      this.audio.playSfx("snap", { volume: 0.62 });
    }
    playBloom() {
      this.audio.playSfx("bloom", { volume: 0.85 });
    }
    playTilt() {
      this.audio.playSfx("tilt", { volume: 0.72 });
    }
    playClick() {
      this.audio.playSfx("click", { volume: 0.5, jitter: 0.04 });
    }
    toggleMute() {
      this.audio.unlock();
      this.audio.toggleMute();
      return this.audio.isMuted();
    }
    isMuted() {
      return this.audio.isMuted();
    }
  };

  // src/scenes/GreenhouseScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/fractions.ts
  var ELIXIR_COLORS = [
    {
      name: "Amber Sun",
      bodyHex: 15111460,
      glowHex: 16765546,
      topHex: 16771230,
      cssHex: "#f5a631"
    },
    {
      name: "Emerald Dew",
      bodyHex: 2405741,
      glowHex: 7337395,
      topHex: 12124123,
      cssHex: "#4de39a"
    },
    {
      name: "Golden Honey",
      bodyHex: 14265638,
      glowHex: 16770168,
      topHex: 16774072,
      cssHex: "#f4cc6c"
    },
    {
      name: "Jade Nectar",
      bodyHex: 2005898,
      glowHex: 5957329,
      topHex: 11467504,
      cssHex: "#43d4be"
    },
    {
      name: "Citrus Glow",
      bodyHex: 9749541,
      glowHex: 13628770,
      topHex: 15400877,
      cssHex: "#b4e647"
    }
  ];
  var GRID_DENOMINATORS = [2, 4, 6, 8, 10, 12, 16, 20];
  function gcd(a, b) {
    let x = Math.abs(Math.round(a));
    let y = Math.abs(Math.round(b));
    while (y !== 0) {
      const t = y;
      y = x % y;
      x = t;
    }
    return x || 1;
  }
  function lcm(a, b) {
    return Math.abs(a * b) / gcd(a, b);
  }
  function fracValue(f) {
    return f.num / f.den;
  }
  function compareFractions(a, b) {
    return a.num * b.den - b.num * a.den;
  }
  function formatFraction(f) {
    return `${f.num}/${f.den}`;
  }
  function isSortedAscending(fractions) {
    for (let i = 0; i < fractions.length - 1; i++) {
      if (compareFractions(fractions[i], fractions[i + 1]) > 0) {
        return false;
      }
    }
    return true;
  }
  function findFirstMismatch(fractions) {
    for (let i = 0; i < fractions.length - 1; i++) {
      if (compareFractions(fractions[i], fractions[i + 1]) > 0) {
        const left = fractions[i];
        const right = fractions[i + 1];
        const commonDen = lcm(left.den, right.den);
        return {
          leftIndex: i,
          rightIndex: i + 1,
          left,
          right,
          commonDen,
          leftScaled: left.num * (commonDen / left.den),
          rightScaled: right.num * (commonDen / right.den)
        };
      }
    }
    return null;
  }
  var LEVELS = [
    {
      round: 1,
      title: "Benchmark Warm-Up",
      hint: "Use the 1/2 Benchmark line to compare quarters",
      fractions: [
        { num: 3, den: 4 },
        { num: 1, den: 4 }
      ],
      recommendedGridDen: 4
    },
    {
      round: 2,
      title: "The 1/2 Balance",
      hint: "Which flask is less than 1/2, equal to 1/2, and greater than 1/2?",
      fractions: [
        { num: 3, den: 4 },
        { num: 1, den: 3 },
        { num: 1, den: 2 }
      ],
      recommendedGridDen: 12
    },
    {
      round: 3,
      title: "Eighths Around Half",
      hint: "Compare 3/8, 1/2, and 5/8 using eighths on the grid",
      fractions: [
        { num: 5, den: 8 },
        { num: 3, den: 8 },
        { num: 1, den: 2 }
      ],
      recommendedGridDen: 8
    },
    {
      round: 4,
      title: "Twelfths & Sixths",
      hint: "Try the 12ths grid to compare 2/3 and 5/6 cleanly",
      fractions: [
        { num: 5, den: 6 },
        { num: 1, den: 4 },
        { num: 2, den: 3 }
      ],
      recommendedGridDen: 12
    },
    {
      round: 5,
      title: "Tenths & Fifths Elixir",
      hint: "Align fifths and tenths on the 10ths grid",
      fractions: [
        { num: 7, den: 10 },
        { num: 1, den: 5 },
        { num: 4, den: 5 },
        { num: 1, den: 2 }
      ],
      recommendedGridDen: 10
    },
    {
      round: 6,
      title: "Precision Twelfths",
      hint: "Compare 1/3 (4/12) and 5/12 using the 12ths grid",
      fractions: [
        { num: 5, den: 6 },
        { num: 5, den: 12 },
        { num: 3, den: 4 },
        { num: 1, den: 3 }
      ],
      recommendedGridDen: 12
    },
    {
      round: 7,
      title: "Eighths Conservatory",
      hint: "Order all four flasks from least to greatest",
      fractions: [
        { num: 7, den: 8 },
        { num: 3, den: 8 },
        { num: 5, den: 8 },
        { num: 1, den: 4 }
      ],
      recommendedGridDen: 8
    },
    {
      round: 8,
      title: "Master Botanist Scale",
      hint: "Arrange all five elixirs using 1/2 and 12ths",
      fractions: [
        { num: 5, den: 6 },
        { num: 1, den: 3 },
        { num: 3, den: 4 },
        { num: 1, den: 6 },
        { num: 1, den: 2 }
      ],
      recommendedGridDen: 12
    }
  ];
  function seededRandom(seed) {
    let s = seed >>> 0;
    return () => {
      s = s * 1664525 + 1013904223 >>> 0;
      return s / 4294967296;
    };
  }
  function getLevelConfig(round) {
    if (round >= 1 && round <= LEVELS.length) {
      return LEVELS[round - 1];
    }
    const rng = seededRandom(round * 9301 + 49297);
    const pools = [
      {
        den: 12,
        items: [
          { num: 1, den: 6 },
          { num: 1, den: 4 },
          { num: 1, den: 3 },
          { num: 5, den: 12 },
          { num: 1, den: 2 },
          { num: 7, den: 12 },
          { num: 2, den: 3 },
          { num: 3, den: 4 },
          { num: 5, den: 6 },
          { num: 11, den: 12 }
        ]
      },
      {
        den: 10,
        items: [
          { num: 1, den: 5 },
          { num: 3, den: 10 },
          { num: 2, den: 5 },
          { num: 1, den: 2 },
          { num: 3, den: 5 },
          { num: 7, den: 10 },
          { num: 4, den: 5 },
          { num: 9, den: 10 }
        ]
      },
      {
        den: 8,
        items: [
          { num: 1, den: 8 },
          { num: 1, den: 4 },
          { num: 3, den: 8 },
          { num: 1, den: 2 },
          { num: 5, den: 8 },
          { num: 3, den: 4 },
          { num: 7, den: 8 }
        ]
      }
    ];
    const pool = pools[(round - 1) % pools.length];
    const copy = [...pool.items];
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(rng() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    const count = 5;
    const chosen = copy.slice(0, count);
    if (isSortedAscending(chosen)) {
      [chosen[0], chosen[chosen.length - 1]] = [chosen[chosen.length - 1], chosen[0]];
    }
    return {
      round,
      title: `Mastery Blend #${round}`,
      hint: `Compare all ${count} flasks using ${pool.den}ths`,
      fractions: chosen,
      recommendedGridDen: pool.den
    };
  }

  // src/scenes/GreenhouseScene.ts
  var FLASK_TEX_W = 256;
  var FLASK_TEX_H = 512;
  var FLASK_INNER_LEFT = 88;
  var FLASK_INNER_RIGHT = 166;
  var FLASK_INNER_TOP = 63;
  var FLASK_INNER_BOTTOM = 425;
  var FLASK_INNER_H = FLASK_INNER_BOTTOM - FLASK_INNER_TOP;
  var GreenhouseScene = class extends import_phaser.default.Scene {
    eventsBus = new eventemitter3_default();
    audio;
    // Game progression state
    screen = "title";
    round = 1;
    score = 0;
    blooms = 0;
    streak = 0;
    attemptsThisRound = 0;
    currentLevel;
    // Tool state
    benchmarkOn = false;
    benchmarkLevel = 0.5;
    draggingBenchmark = false;
    gridOn = false;
    gridDenominator = 12;
    // Evaluation & shelf tilt physics
    isEvaluating = false;
    isTilted = false;
    shelfAngle = 0;
    shelfTargetAngle = 0;
    shelfAngleVel = 0;
    nextRoundTimer = 0;
    elapsedSec = 0;
    // Selection & drag state
    selectedSlot = null;
    draggedFlask = null;
    dragStartPointer = { x: 0, y: 0 };
    dragMoved = false;
    hoveredSlot = null;
    // Layout metrics
    viewW = 1280;
    viewH = 720;
    shelfCenterX = 680;
    shelfPivotY = 560;
    shelfWidth = 680;
    shelfTopLocalY = -22;
    flaskScale = 0.54;
    slotXs = [];
    // Scene display objects
    bgSprite;
    vignetteGfx;
    ambientGfx;
    botanistSprite;
    botanistBaseY = 600;
    botanistBaseScale = 0.7;
    botanistCheerTimer = 0;
    shelfContainer;
    shelfSprite;
    shelfDecorGfx;
    leastLabel;
    greatestLabel;
    slotHighlightGfx;
    flasksLayer;
    flasks = [];
    gridContainer;
    gridGfx;
    gridLabelTexts = [];
    benchmarkContainer;
    benchmarkGfx;
    benchmarkHandle;
    benchmarkHandleBg;
    benchmarkHandleText;
    benchmarkSnapFlash = 0;
    bloomContainer;
    bloomSprites = [];
    vfxGfx;
    dustParticles = [];
    ambientMotes = [];
    resizeHandler;
    constructor(audio) {
      super({ key: "GreenhouseScene" });
      this.audio = audio;
    }
    preload() {
      this.load.image("greenhouse_bg", "assets/backgrounds/greenhouse_bg.png");
      this.load.image("botanist", "assets/sprites/botanist.png");
      this.load.image("workbench_shelf", "assets/sprites/workbench_shelf.png");
      this.load.image("flask_glass", "assets/sprites/flask_glass.png");
      this.load.spritesheet("bloom_flowers", "assets/sprites/bloom_flowers_4x1.png", {
        frameWidth: 256,
        frameHeight: 256
      });
    }
    create() {
      this.screen = "title";
      this.round = 1;
      this.score = 0;
      this.blooms = 0;
      this.streak = 0;
      this.attemptsThisRound = 0;
      this.benchmarkOn = false;
      this.benchmarkLevel = 0.5;
      this.draggingBenchmark = false;
      this.gridOn = false;
      this.isEvaluating = false;
      this.isTilted = false;
      this.shelfAngle = 0;
      this.shelfTargetAngle = 0;
      this.shelfAngleVel = 0;
      this.nextRoundTimer = 0;
      this.selectedSlot = null;
      this.draggedFlask = null;
      this.dustParticles = [];
      this.bloomSprites = [];
      this.flasks = [];
      this.viewW = this.scale.width || 1280;
      this.viewH = this.scale.height || 720;
      this.bgSprite = this.add.image(this.viewW / 2, this.viewH / 2, "greenhouse_bg");
      this.vignetteGfx = this.add.graphics();
      this.ambientGfx = this.add.graphics();
      this.ambientMotes = [];
      for (let i = 0; i < 28; i++) {
        this.ambientMotes.push({
          x: Math.random() * this.viewW,
          y: Math.random() * this.viewH,
          vx: 6 + Math.random() * 10,
          vy: -5 - Math.random() * 9,
          radius: 1.5 + Math.random() * 2.5,
          phase: Math.random() * Math.PI * 2
        });
      }
      this.bloomContainer = this.add.container(0, 0);
      this.botanistSprite = this.add.image(150, 600, "botanist").setOrigin(0.5, 1);
      this.shelfContainer = this.add.container(this.shelfCenterX, this.shelfPivotY);
      this.shelfSprite = this.add.image(0, 0, "workbench_shelf").setOrigin(0.5, 0.5);
      this.shelfDecorGfx = this.add.graphics();
      this.slotHighlightGfx = this.add.graphics();
      this.leastLabel = this.add.text(-220, 6, "LEAST", {
        fontFamily: "Varela Round, sans-serif",
        fontSize: "13px",
        color: "#f4cc6c",
        stroke: "#1b1409",
        strokeThickness: 3
      }).setOrigin(0, 0.5);
      this.greatestLabel = this.add.text(220, 6, "GREATEST", {
        fontFamily: "Varela Round, sans-serif",
        fontSize: "13px",
        color: "#6ff5b3",
        stroke: "#1b1409",
        strokeThickness: 3
      }).setOrigin(1, 0.5);
      this.flasksLayer = this.add.container(0, 0);
      this.gridContainer = this.add.container(0, 0);
      this.gridGfx = this.add.graphics();
      this.gridContainer.add(this.gridGfx);
      this.gridContainer.setVisible(false);
      this.benchmarkContainer = this.add.container(0, 0);
      this.benchmarkGfx = this.add.graphics();
      this.benchmarkHandle = this.add.container(0, 0);
      this.benchmarkHandleBg = this.add.graphics();
      this.benchmarkHandleText = this.add.text(0, 0, "1/2", {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "17px",
        fontStyle: "bold",
        color: "#141c15"
      }).setOrigin(0.5, 0.5);
      this.benchmarkHandle.add([this.benchmarkHandleBg, this.benchmarkHandleText]);
      this.benchmarkHandle.setSize(52, 34);
      this.benchmarkHandle.setInteractive({ useHandCursor: true });
      this.benchmarkHandle.on("pointerdown", (pointer) => {
        if (this.screen !== "playing" || this.isEvaluating) return;
        this.audio.unlockAndStartBgm();
        this.draggingBenchmark = true;
        this.audio.playPickup();
        pointer.event?.stopPropagation?.();
      });
      this.benchmarkContainer.add([this.benchmarkGfx, this.benchmarkHandle]);
      this.benchmarkContainer.setVisible(false);
      this.shelfContainer.add([
        this.shelfSprite,
        this.shelfDecorGfx,
        this.leastLabel,
        this.greatestLabel,
        this.slotHighlightGfx,
        this.flasksLayer,
        this.gridContainer,
        this.benchmarkContainer
      ]);
      this.vfxGfx = this.add.graphics();
      this.input.on("pointermove", (pointer) => {
        this.handlePointerMove(pointer);
      });
      this.input.on("pointerup", (pointer) => {
        this.handlePointerUp(pointer);
      });
      this.input.keyboard?.on("keydown", (ev) => {
        if (this.screen === "title") {
          if (ev.code === "Enter" || ev.code === "Space") {
            this.startGame();
          }
          return;
        }
        if (this.screen !== "playing" || this.isEvaluating) return;
        if (ev.code === "KeyB") {
          this.toggleBenchmark();
        } else if (ev.code === "KeyG") {
          this.toggleGrid();
        } else if (ev.code === "Enter") {
          this.checkOrder();
        } else if (ev.code === "ArrowLeft") {
          this.moveKeyboardSelection(-1);
        } else if (ev.code === "ArrowRight") {
          this.moveKeyboardSelection(1);
        } else if (ev.code === "Space") {
          if (this.selectedSlot !== null) {
            const next = (this.selectedSlot + 1) % this.flasks.length;
            this.swapSlots(this.selectedSlot, next);
            this.selectedSlot = next;
          } else if (this.flasks.length > 0) {
            this.selectedSlot = 0;
            this.audio.playPickup();
          }
        }
      });
      this.loadRound(1);
      this.layoutScene(this.viewW, this.viewH);
      this.resizeHandler = (gameSize) => {
        this.layoutScene(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.resizeHandler);
      this.events.once("shutdown", () => {
        if (this.resizeHandler) {
          this.scale.off("resize", this.resizeHandler);
          this.resizeHandler = void 0;
        }
      });
      this.eventsBus.emit("ready", this.getStateSnapshot());
    }
    startGame() {
      if (this.screen === "playing") return;
      this.audio.unlockAndStartBgm();
      this.audio.playClick();
      this.screen = "playing";
      this.emitState();
    }
    toggleBenchmark() {
      if (this.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      this.benchmarkOn = !this.benchmarkOn;
      if (this.benchmarkOn) {
        this.benchmarkLevel = 0.5;
        this.benchmarkSnapFlash = 0.35;
      }
      this.benchmarkContainer.setVisible(this.benchmarkOn);
      this.audio.playTool();
      this.redrawBenchmark();
      this.emitState();
    }
    toggleGrid() {
      if (this.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      this.gridOn = !this.gridOn;
      this.gridContainer.setVisible(this.gridOn);
      this.audio.playTool();
      this.updateEquivBadges();
      this.redrawGrid();
      this.emitState();
    }
    stepGridDenominator(delta) {
      if (this.screen !== "playing") return;
      this.audio.unlockAndStartBgm();
      const idx = GRID_DENOMINATORS.indexOf(this.gridDenominator);
      const cur = idx >= 0 ? idx : 5;
      const nextIdx = import_phaser.default.Math.Clamp(cur + delta, 0, GRID_DENOMINATORS.length - 1);
      if (nextIdx !== cur) {
        this.gridDenominator = GRID_DENOMINATORS[nextIdx];
        this.audio.playClick();
        this.updateEquivBadges();
        this.redrawGrid();
        this.emitState();
      }
    }
    moveKeyboardSelection(dir) {
      const n = this.flasks.length;
      if (n === 0) return;
      if (this.selectedSlot === null) {
        this.selectedSlot = dir > 0 ? 0 : n - 1;
      } else {
        this.selectedSlot = (this.selectedSlot + dir + n) % n;
      }
      this.audio.playClick();
      this.emitState();
    }
    loadRound(roundNum) {
      this.round = roundNum;
      this.currentLevel = getLevelConfig(roundNum);
      this.attemptsThisRound = 0;
      this.isEvaluating = false;
      this.isTilted = false;
      this.shelfTargetAngle = 0;
      this.selectedSlot = null;
      this.draggedFlask = null;
      this.nextRoundTimer = 0;
      this.gridDenominator = this.currentLevel.recommendedGridDen;
      for (const f of this.flasks) {
        f.container.destroy();
      }
      this.flasks = [];
      for (const b of this.bloomSprites) {
        b.destroy();
      }
      this.bloomSprites = [];
      const colors = [...ELIXIR_COLORS];
      const rot = roundNum * 2 % colors.length;
      const rotatedColors = colors.slice(rot).concat(colors.slice(0, rot));
      this.currentLevel.fractions.forEach((frac, idx) => {
        const color = rotatedColors[idx % rotatedColors.length];
        const data = {
          id: `r${roundNum}_f${idx}`,
          fraction: { ...frac },
          color,
          slotIndex: idx
        };
        const fv = this.createFlaskVisual(data);
        this.flasks.push(fv);
        this.flasksLayer.add(fv.container);
      });
      this.computeSlotPositions();
      for (const fv of this.flasks) {
        fv.targetX = this.slotXs[fv.data.slotIndex];
        fv.targetY = this.shelfTopLocalY;
        fv.container.setPosition(fv.targetX, fv.targetY);
      }
      this.updateEquivBadges();
      this.redrawGrid();
      this.redrawBenchmark();
      this.eventsBus.emit("roundChanged", this.currentLevel);
      this.emitState();
    }
    createFlaskVisual(data) {
      const container = this.add.container(0, 0);
      const glassSprite = this.add.image(0, 0, "flask_glass").setOrigin(0.5, 1);
      const liquidGfx = this.add.graphics();
      const highlightGfx = this.add.graphics();
      const badgeContainer = this.add.container(0, 12);
      const badgeBg = this.add.graphics();
      badgeBg.fillStyle(1449237, 0.94);
      badgeBg.lineStyle(2, 15253090, 0.95);
      badgeBg.fillRoundedRect(-28, -28, 56, 54, 10);
      badgeBg.strokeRoundedRect(-28, -28, 56, 54, 10);
      badgeBg.lineStyle(2, 16043116, 1);
      badgeBg.lineBetween(-15, -1, 15, -1);
      const badgeNumText = this.add.text(0, -14, String(data.fraction.num), {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "21px",
        fontStyle: "bold",
        color: "#fcf5e3"
      }).setOrigin(0.5, 0.5);
      const badgeDenText = this.add.text(0, 13, String(data.fraction.den), {
        fontFamily: "Spectral, Georgia, serif",
        fontSize: "21px",
        fontStyle: "bold",
        color: "#f4cc6c"
      }).setOrigin(0.5, 0.5);
      badgeContainer.add([badgeBg, badgeNumText, badgeDenText]);
      const equivBadge = this.add.container(0, -260);
      const equivBg = this.add.graphics();
      equivBg.fillStyle(1256222, 0.92);
      equivBg.lineStyle(1.5, 5104538, 0.95);
      equivBg.fillRoundedRect(-32, -13, 64, 26, 8);
      equivBg.strokeRoundedRect(-32, -13, 64, 26, 8);
      const equivText = this.add.text(0, 0, "", {
        fontFamily: "Varela Round, sans-serif",
        fontSize: "14px",
        color: "#8effc8"
      }).setOrigin(0.5, 0.5);
      equivBadge.add([equivBg, equivText]);
      equivBadge.setVisible(false);
      const hitZone = this.add.zone(0, -120, 110, 290).setOrigin(0.5, 0.5).setInteractive({ useHandCursor: true });
      container.add([
        highlightGfx,
        glassSprite,
        liquidGfx,
        badgeContainer,
        equivBadge,
        hitZone
      ]);
      const bubbles = [];
      for (let i = 0; i < 6; i++) {
        bubbles.push({
          rx: 0.18 + Math.random() * 0.64,
          ry: Math.random(),
          speed: 0.18 + Math.random() * 0.25,
          radius: 1.6 + Math.random() * 2.2
        });
      }
      const fv = {
        data,
        container,
        glassSprite,
        liquidGfx,
        highlightGfx,
        badgeContainer,
        badgeNumText,
        badgeDenText,
        equivBadge,
        equivText,
        hitZone,
        bubbles,
        targetX: 0,
        targetY: 0,
        currentScale: 1,
        isDragging: false,
        mismatchPulse: 0
      };
      hitZone.on("pointerdown", (pointer) => {
        if (this.screen !== "playing" || this.isEvaluating) return;
        this.audio.unlockAndStartBgm();
        this.clearTilt();
        this.draggedFlask = fv;
        this.dragStartPointer = { x: pointer.x, y: pointer.y };
        this.dragMoved = false;
        this.hoveredSlot = fv.data.slotIndex;
        this.flasksLayer.bringToTop(fv.container);
      });
      return fv;
    }
    clearTilt() {
      if (this.isTilted) {
        this.isTilted = false;
        this.shelfTargetAngle = 0;
        for (const f of this.flasks) {
          f.mismatchPulse = 0;
        }
        this.eventsBus.emit("hideHint");
        this.emitState();
      }
    }
    handlePointerMove(pointer) {
      if (this.draggingBenchmark) {
        const localY = pointer.y - this.shelfPivotY;
        const bottomY = this.getLiquidBottomLocalY();
        const height = this.getLiquidHeightPx();
        const rawLevel = (bottomY - localY) / height;
        this.benchmarkLevel = import_phaser.default.Math.Clamp(rawLevel, 0.05, 0.95);
        this.redrawBenchmark();
        return;
      }
      if (!this.draggedFlask) return;
      const dx = pointer.x - this.dragStartPointer.x;
      const dy = pointer.y - this.dragStartPointer.y;
      if (!this.dragMoved && Math.hypot(dx, dy) > 8) {
        this.dragMoved = true;
        this.draggedFlask.isDragging = true;
        this.selectedSlot = null;
        this.audio.playPickup();
      }
      if (this.dragMoved) {
        const localX = pointer.x - this.shelfCenterX;
        const clampedX = import_phaser.default.Math.Clamp(
          localX,
          -this.shelfWidth * 0.48,
          this.shelfWidth * 0.48
        );
        this.draggedFlask.container.x = clampedX;
        this.draggedFlask.container.y = this.shelfTopLocalY - 18;
        let bestSlot = 0;
        let bestDist = Infinity;
        for (let i = 0; i < this.slotXs.length; i++) {
          const d = Math.abs(clampedX - this.slotXs[i]);
          if (d < bestDist) {
            bestDist = d;
            bestSlot = i;
          }
        }
        this.hoveredSlot = bestSlot;
      }
    }
    handlePointerUp(_pointer) {
      if (this.draggingBenchmark) {
        this.draggingBenchmark = false;
        if (Math.abs(this.benchmarkLevel - 0.5) < 0.07) {
          this.benchmarkLevel = 0.5;
          this.benchmarkSnapFlash = 0.45;
          this.audio.playSnap();
        } else {
          this.audio.playClick();
        }
        this.redrawBenchmark();
        this.emitState();
        return;
      }
      if (!this.draggedFlask) return;
      const fv = this.draggedFlask;
      this.draggedFlask = null;
      fv.isDragging = false;
      if (this.dragMoved) {
        const targetSlot = this.hoveredSlot ?? fv.data.slotIndex;
        if (targetSlot !== fv.data.slotIndex) {
          this.swapSlots(fv.data.slotIndex, targetSlot);
        } else {
          this.audio.playPlace();
        }
      } else {
        const clickedSlot = fv.data.slotIndex;
        if (this.selectedSlot === null) {
          this.selectedSlot = clickedSlot;
          this.audio.playPickup();
        } else if (this.selectedSlot === clickedSlot) {
          this.selectedSlot = null;
          this.audio.playClick();
        } else {
          this.swapSlots(this.selectedSlot, clickedSlot);
          this.selectedSlot = null;
        }
      }
      this.hoveredSlot = null;
      this.emitState();
    }
    swapSlots(slotA, slotB) {
      if (slotA === slotB) return;
      const fA = this.flasks.find((f) => f.data.slotIndex === slotA);
      const fB = this.flasks.find((f) => f.data.slotIndex === slotB);
      if (!fA || !fB) return;
      fA.data.slotIndex = slotB;
      fB.data.slotIndex = slotA;
      fA.targetX = this.slotXs[slotB];
      fB.targetX = this.slotXs[slotA];
      this.clearTilt();
      this.audio.playSwap();
      this.emitState();
    }
    sortFlasksForDebug() {
      const sorted = [...this.flasks].sort(
        (a, b) => fracValue(a.data.fraction) - fracValue(b.data.fraction)
      );
      sorted.forEach((f, idx) => {
        f.data.slotIndex = idx;
        f.targetX = this.slotXs[idx];
        f.container.x = f.targetX;
      });
      this.clearTilt();
      this.emitState();
    }
    getOrderedFlasks() {
      return [...this.flasks].sort((a, b) => a.data.slotIndex - b.data.slotIndex);
    }
    checkOrder() {
      if (this.screen !== "playing" || this.isEvaluating) return;
      this.audio.unlockAndStartBgm();
      this.selectedSlot = null;
      this.attemptsThisRound++;
      const ordered = this.getOrderedFlasks();
      const fracs = ordered.map((f) => f.data.fraction);
      if (isSortedAscending(fracs)) {
        this.triggerBloomSuccess(ordered);
      } else {
        const mismatch = findFirstMismatch(fracs);
        if (mismatch) {
          this.triggerShelfTilt(ordered, mismatch);
        }
      }
    }
    triggerBloomSuccess(ordered) {
      this.isEvaluating = true;
      this.isTilted = false;
      this.shelfTargetAngle = 0;
      this.updateEquivBadges();
      this.eventsBus.emit("hideHint");
      this.streak++;
      const bonus = this.attemptsThisRound === 1 ? 50 : 0;
      const gained = 100 + bonus + Math.min(this.streak * 10, 50);
      this.score += gained;
      this.blooms += ordered.length;
      this.botanistCheerTimer = 1.6;
      this.audio.playBloom();
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        try {
          navigator.vibrate?.([15, 30, 20]);
        } catch {
        }
      }
      const baseYWorld = this.shelfPivotY + this.shelfTopLocalY;
      ordered.forEach((fv, idx) => {
        const wx = this.shelfCenterX + fv.targetX;
        for (let i = 0; i < 16; i++) {
          const ang = Math.PI * 2 * i / 16 + Math.random() * 0.3;
          const spd = 40 + Math.random() * 95;
          this.dustParticles.push({
            x: wx + (Math.random() - 0.5) * 28,
            y: baseYWorld - 6,
            vx: Math.cos(ang) * spd,
            vy: Math.sin(ang) * spd * 0.55 - 35,
            life: 0,
            maxLife: 0.55 + Math.random() * 0.4,
            radius: 2.5 + Math.random() * 3.5,
            color: i % 2 === 0 ? 16770180 : 7337395
          });
        }
        for (let i = 0; i < 10; i++) {
          this.dustParticles.push({
            x: wx + (Math.random() - 0.5) * 34,
            y: baseYWorld - 60 - Math.random() * 110,
            vx: (Math.random() - 0.5) * 24,
            vy: -85 - Math.random() * 75,
            life: 0,
            maxLife: 0.9 + Math.random() * 0.6,
            radius: 2 + Math.random() * 3,
            color: fv.data.color.glowHex
          });
        }
        const flowerFrame = (this.round + idx) % 4;
        const flowerY = Math.max(
          118,
          this.shelfPivotY + this.getLiquidTopLocalY() - 56
        );
        const flowerScale = import_phaser.default.Math.Clamp(this.flaskScale * 0.86, 0.28, 0.52);
        const flower = this.add.image(wx, flowerY, "bloom_flowers", flowerFrame).setOrigin(0.5, 0.85).setScale(0.01);
        this.bloomContainer.add(flower);
        this.bloomSprites.push(flower);
        this.tweens.add({
          targets: flower,
          scaleX: flowerScale,
          scaleY: flowerScale,
          duration: 460,
          delay: idx * 70,
          ease: "Back.easeOut"
        });
      });
      this.eventsBus.emit("bloomSuccess", {
        round: this.round,
        gained,
        bloomsAdded: ordered.length
      });
      this.nextRoundTimer = 2.1;
      this.emitState();
    }
    triggerShelfTilt(ordered, mismatch) {
      this.isTilted = true;
      this.streak = 0;
      const leftSide = mismatch.leftIndex < ordered.length / 2;
      this.shelfTargetAngle = leftSide ? -0.075 : 0.075;
      this.shelfAngleVel = leftSide ? -0.35 : 0.35;
      ordered[mismatch.leftIndex].mismatchPulse = 1;
      ordered[mismatch.rightIndex].mismatchPulse = 1;
      this.audio.playTilt();
      if (typeof navigator !== "undefined" && "vibrate" in navigator) {
        try {
          navigator.vibrate?.(25);
        } catch {
        }
      }
      this.eventsBus.emit("mismatch", mismatch);
      this.emitState();
    }
    getLiquidBottomLocalY() {
      return this.shelfTopLocalY - (FLASK_TEX_H - FLASK_INNER_BOTTOM) * this.flaskScale;
    }
    getLiquidTopLocalY() {
      return this.shelfTopLocalY - (FLASK_TEX_H - FLASK_INNER_TOP) * this.flaskScale;
    }
    getLiquidHeightPx() {
      return FLASK_INNER_H * this.flaskScale;
    }
    computeSlotPositions() {
      const count = Math.max(1, this.flasks.length);
      const usableW = this.shelfWidth * 0.78;
      const spacing = count > 1 ? Math.min(136, usableW / count) : 0;
      const totalSpan = spacing * (count - 1);
      this.slotXs = [];
      for (let i = 0; i < count; i++) {
        this.slotXs.push(-totalSpan / 2 + i * spacing);
      }
    }
    layoutScene(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(280, h);
      const bgScale = Math.max(this.viewW / 2048, this.viewH / 1024);
      this.bgSprite.setPosition(this.viewW / 2, this.viewH / 2).setScale(bgScale);
      this.vignetteGfx.clear();
      this.vignetteGfx.fillGradientStyle(
        725516,
        725516,
        725516,
        725516,
        0.55,
        0.55,
        0,
        0
      );
      this.vignetteGfx.fillRect(0, 0, this.viewW, Math.min(110, this.viewH * 0.18));
      this.vignetteGfx.fillGradientStyle(
        725516,
        725516,
        725516,
        725516,
        0,
        0,
        0.62,
        0.62
      );
      this.vignetteGfx.fillRect(
        0,
        this.viewH - Math.min(100, this.viewH * 0.16),
        this.viewW,
        Math.min(100, this.viewH * 0.16)
      );
      const compact = this.viewH < 480 || this.viewW < 760;
      const showBotanist = this.viewW >= 620;
      this.shelfWidth = Math.min(
        this.viewW * (showBotanist ? 0.72 : 0.9),
        760
      );
      this.shelfCenterX = showBotanist ? Math.max(this.viewW * 0.55, this.shelfWidth * 0.5 + 145) : this.viewW * 0.5;
      this.shelfCenterX = Math.min(
        this.shelfCenterX,
        this.viewW - this.shelfWidth * 0.5 - 24
      );
      this.shelfPivotY = this.viewH * (compact ? 0.77 : 0.79);
      const shelfScaleX = this.shelfWidth / 504;
      const shelfScaleY = import_phaser.default.Math.Clamp(shelfScaleX * 0.72, 0.42, 0.82);
      this.shelfSprite.setScale(shelfScaleX, shelfScaleY);
      this.shelfTopLocalY = -18 * shelfScaleY;
      this.shelfContainer.setPosition(this.shelfCenterX, this.shelfPivotY);
      const labelY = 8 * shelfScaleY;
      this.leastLabel.setPosition(-this.shelfWidth * 0.43, labelY).setFontSize(compact ? "11px" : "13px");
      this.greatestLabel.setPosition(this.shelfWidth * 0.43, labelY).setFontSize(compact ? "11px" : "13px");
      this.shelfDecorGfx.clear();
      this.shelfDecorGfx.lineStyle(2, 16043116, 0.45);
      this.shelfDecorGfx.lineBetween(
        -this.shelfWidth * 0.28,
        labelY,
        this.shelfWidth * 0.28,
        labelY
      );
      this.shelfDecorGfx.fillStyle(7337395, 0.75);
      this.shelfDecorGfx.fillTriangle(
        this.shelfWidth * 0.28 + 8,
        labelY,
        this.shelfWidth * 0.28 - 2,
        labelY - 4,
        this.shelfWidth * 0.28 - 2,
        labelY + 4
      );
      this.botanistSprite.setVisible(showBotanist);
      if (showBotanist) {
        const targetBotanistH = import_phaser.default.Math.Clamp(this.viewH * 0.46, 175, 340);
        this.botanistBaseScale = targetBotanistH / 512;
        const bx = Math.max(
          68,
          this.shelfCenterX - this.shelfWidth * 0.5 - 52 * this.botanistBaseScale
        );
        this.botanistBaseY = Math.min(this.viewH - 64, this.shelfPivotY + 56);
        this.botanistSprite.setPosition(bx, this.botanistBaseY).setScale(this.botanistBaseScale);
      }
      const maxFlaskH = Math.min(
        this.shelfPivotY - (compact ? 92 : 155),
        compact ? 210 : 300
      );
      const maxFlaskByWidth = this.shelfWidth * 0.76 / Math.max(3, this.flasks.length) / 145;
      this.flaskScale = import_phaser.default.Math.Clamp(
        Math.min(maxFlaskH / FLASK_TEX_H, maxFlaskByWidth),
        0.34,
        0.62
      );
      this.computeSlotPositions();
      for (const fv of this.flasks) {
        fv.glassSprite.setScale(this.flaskScale);
        const badgeScale = import_phaser.default.Math.Clamp(this.flaskScale / 0.52, 0.74, 1.05);
        fv.badgeContainer.setPosition(0, 14 * badgeScale).setScale(badgeScale);
        fv.equivBadge.setPosition(0, -FLASK_TEX_H * this.flaskScale - 16).setScale(import_phaser.default.Math.Clamp(badgeScale, 0.78, 1));
        fv.hitZone.setPosition(0, -FLASK_TEX_H * this.flaskScale * 0.46);
        fv.hitZone.setSize(
          Math.max(82, 165 * this.flaskScale + 18),
          FLASK_TEX_H * this.flaskScale + 54
        );
        fv.targetX = this.slotXs[fv.data.slotIndex];
        fv.targetY = this.shelfTopLocalY;
        if (!fv.isDragging) {
          fv.container.setPosition(fv.targetX, fv.targetY);
        }
      }
      this.redrawGrid();
      this.redrawBenchmark();
    }
    updateEquivBadges() {
      for (const fv of this.flasks) {
        const f = fv.data.fraction;
        if (!this.isEvaluating && this.gridOn && this.gridDenominator % f.den === 0) {
          const scaledNum = f.num * (this.gridDenominator / f.den);
          fv.equivText.setText(`${scaledNum}/${this.gridDenominator}`);
          fv.equivBadge.setVisible(true);
        } else {
          fv.equivBadge.setVisible(false);
        }
      }
    }
    redrawGrid() {
      this.gridGfx.clear();
      for (const t of this.gridLabelTexts) {
        t.destroy();
      }
      this.gridLabelTexts = [];
      if (!this.gridOn) return;
      const bottomY = this.getLiquidBottomLocalY();
      const topY = this.getLiquidTopLocalY();
      const h = bottomY - topY;
      const halfW = this.shelfWidth * 0.44;
      const den = this.gridDenominator;
      this.gridGfx.fillStyle(994850, 0.16);
      this.gridGfx.fillRoundedRect(-halfW, topY - 4, halfW * 2, h + 8, 8);
      this.gridGfx.lineStyle(1.5, 5104538, 0.5);
      this.gridGfx.strokeRoundedRect(-halfW, topY - 4, halfW * 2, h + 8, 8);
      for (let i = 0; i <= den; i++) {
        const y = bottomY - i / den * h;
        const isHalf = den % 2 === 0 && i === den / 2;
        const isEdge = i === 0 || i === den;
        this.gridGfx.lineStyle(
          isHalf ? 2 : isEdge ? 1.5 : 1,
          isHalf ? 16770180 : 7337395,
          isHalf ? 0.85 : isEdge ? 0.75 : 0.48
        );
        this.gridGfx.lineBetween(-halfW, y, halfW, y);
        const stepLabel = den <= 8 ? 1 : den <= 12 ? 2 : 4;
        if (i % stepLabel === 0 || isHalf || isEdge) {
          const lbl = this.add.text(-halfW - 6, y, `${i}/${den}`, {
            fontFamily: "Varela Round, sans-serif",
            fontSize: "12px",
            color: isHalf ? "#ffe484" : "#96f7c9",
            stroke: "#0d1a12",
            strokeThickness: 3
          }).setOrigin(1, 0.5);
          this.gridContainer.add(lbl);
          this.gridLabelTexts.push(lbl);
        }
      }
    }
    redrawBenchmark() {
      this.benchmarkGfx.clear();
      if (!this.benchmarkOn) return;
      const bottomY = this.getLiquidBottomLocalY();
      const h = this.getLiquidHeightPx();
      const y = bottomY - this.benchmarkLevel * h;
      const halfW = this.shelfWidth * 0.45;
      const isHalf = Math.abs(this.benchmarkLevel - 0.5) < 0.015;
      this.benchmarkGfx.lineStyle(
        isHalf ? 7 : 5,
        isHalf ? 16769146 : 7598847,
        0.26 + this.benchmarkSnapFlash * 0.5
      );
      this.benchmarkGfx.lineBetween(-halfW, y, halfW, y);
      this.benchmarkGfx.lineStyle(
        2.5,
        isHalf ? 16773288 : 11795455,
        0.95
      );
      this.benchmarkGfx.lineBetween(-halfW, y, halfW, y);
      this.benchmarkHandle.setPosition(halfW + 24, y);
      this.benchmarkHandleBg.clear();
      this.benchmarkHandleBg.fillStyle(isHalf ? 16043116 : 7598847, 1);
      this.benchmarkHandleBg.lineStyle(2, 2759944, 1);
      this.benchmarkHandleBg.fillRoundedRect(-26, -15, 52, 30, 10);
      this.benchmarkHandleBg.strokeRoundedRect(-26, -15, 52, 30, 10);
      const pct = Math.round(this.benchmarkLevel * 100);
      this.benchmarkHandleText.setText(isHalf ? "1/2" : `${pct}%`);
    }
    redrawFlaskLiquids(dt) {
      const innerLeft = (FLASK_INNER_LEFT - FLASK_TEX_W / 2) * this.flaskScale;
      const innerW = (FLASK_INNER_RIGHT - FLASK_INNER_LEFT) * this.flaskScale;
      const bottomLocalY = -(FLASK_TEX_H - FLASK_INNER_BOTTOM) * this.flaskScale;
      const innerH = FLASK_INNER_H * this.flaskScale;
      for (const fv of this.flasks) {
        const val = fracValue(fv.data.fraction);
        const fillH = Math.max(4, val * innerH);
        const fillTopY = bottomLocalY - fillH;
        for (const b of fv.bubbles) {
          b.ry += b.speed * dt;
          if (b.ry > 1) {
            b.ry -= 1;
            b.rx = 0.16 + Math.random() * 0.68;
          }
        }
        const g = fv.liquidGfx;
        g.clear();
        g.fillStyle(fv.data.color.bodyHex, 0.88);
        g.fillRoundedRect(innerLeft, fillTopY, innerW, fillH, {
          tl: 3,
          tr: 3,
          bl: 5,
          br: 5
        });
        g.fillStyle(fv.data.color.glowHex, 0.45);
        g.fillRect(
          innerLeft + innerW * 0.18,
          fillTopY + 3,
          innerW * 0.36,
          Math.max(2, fillH - 6)
        );
        g.fillStyle(fv.data.color.topHex, 0.72);
        for (const b of fv.bubbles) {
          const bx = innerLeft + b.rx * innerW;
          const by = bottomLocalY - b.ry * (fillH - 6) - 3;
          g.fillCircle(bx, by, b.radius * Math.max(0.7, this.flaskScale * 1.4));
        }
        g.fillStyle(fv.data.color.topHex, 0.94);
        g.fillEllipse(
          innerLeft + innerW / 2,
          fillTopY + 1,
          innerW - 2,
          Math.max(5, 10 * this.flaskScale)
        );
        g.fillStyle(16777215, 0.22);
        g.fillRect(
          innerLeft + innerW * 0.12,
          bottomLocalY - innerH + 4,
          Math.max(3, innerW * 0.12),
          innerH - 8
        );
        const den = fv.data.fraction.den;
        g.lineStyle(1, 3877396, 0.45);
        for (let t = 1; t < den; t++) {
          const ty = bottomLocalY - t / den * innerH;
          const tickLen = t * 2 === den ? innerW * 0.34 : innerW * 0.2;
          g.lineBetween(innerLeft + innerW - tickLen, ty, innerLeft + innerW, ty);
        }
        const hg = fv.highlightGfx;
        hg.clear();
        const isSelected = this.selectedSlot === fv.data.slotIndex;
        if (isSelected || fv.isDragging) {
          hg.lineStyle(3.5, 16770180, 0.92);
          hg.strokeRoundedRect(
            innerLeft - 10,
            bottomLocalY - innerH - 12,
            innerW + 20,
            innerH + 34,
            12
          );
        } else if (fv.mismatchPulse > 0) {
          const pulseAlpha = 0.35 + 0.45 * Math.abs(Math.sin(this.elapsedSec * 7));
          hg.lineStyle(4, 16747563, pulseAlpha);
          hg.strokeRoundedRect(
            innerLeft - 12,
            bottomLocalY - innerH - 14,
            innerW + 24,
            innerH + 38,
            12
          );
        }
      }
    }
    redrawSlotHighlights() {
      this.slotHighlightGfx.clear();
      for (let i = 0; i < this.slotXs.length; i++) {
        const sx = this.slotXs[i];
        const isHovered = this.hoveredSlot === i && this.dragMoved;
        this.slotHighlightGfx.fillStyle(
          isHovered ? 16770180 : 5104538,
          isHovered ? 0.32 : 0.12
        );
        this.slotHighlightGfx.fillEllipse(
          sx,
          this.shelfTopLocalY + 2,
          isHovered ? 84 : 66,
          isHovered ? 18 : 13
        );
      }
    }
    stepSimulation(dt) {
      const clampedDt = Math.min(dt, 0.05);
      this.elapsedSec += clampedDt;
      const stiffness = 62;
      const damping = 9.5;
      const accel = (this.shelfTargetAngle - this.shelfAngle) * stiffness - this.shelfAngleVel * damping;
      this.shelfAngleVel += accel * clampedDt;
      this.shelfAngle += this.shelfAngleVel * clampedDt;
      this.shelfContainer.setRotation(this.shelfAngle);
      for (const fv of this.flasks) {
        if (!fv.isDragging) {
          const lift = this.selectedSlot === fv.data.slotIndex ? -12 : 0;
          fv.container.x = import_phaser.default.Math.Linear(
            fv.container.x,
            fv.targetX,
            Math.min(1, clampedDt * 14)
          );
          fv.container.y = import_phaser.default.Math.Linear(
            fv.container.y,
            fv.targetY + lift,
            Math.min(1, clampedDt * 14)
          );
          fv.currentScale = import_phaser.default.Math.Linear(
            fv.currentScale,
            this.selectedSlot === fv.data.slotIndex ? 1.04 : 1,
            Math.min(1, clampedDt * 14)
          );
        } else {
          fv.currentScale = import_phaser.default.Math.Linear(
            fv.currentScale,
            1.07,
            Math.min(1, clampedDt * 14)
          );
        }
        fv.container.setScale(fv.currentScale);
      }
      if (this.botanistSprite.visible) {
        let bobY = Math.sin(this.elapsedSec * 2.2) * 2.5;
        if (this.botanistCheerTimer > 0) {
          this.botanistCheerTimer = Math.max(0, this.botanistCheerTimer - clampedDt);
          bobY -= Math.abs(Math.sin(this.elapsedSec * 11)) * 12;
        }
        this.botanistSprite.y = this.botanistBaseY + bobY;
        this.botanistSprite.setRotation(
          this.isTilted ? -0.05 : Math.sin(this.elapsedSec * 1.4) * 0.015
        );
      }
      this.bloomSprites.forEach((flower, idx) => {
        flower.setRotation(Math.sin(this.elapsedSec * 2.4 + idx * 1.2) * 0.06);
      });
      if (this.benchmarkSnapFlash > 0) {
        this.benchmarkSnapFlash = Math.max(0, this.benchmarkSnapFlash - clampedDt);
        if (this.benchmarkOn) {
          this.redrawBenchmark();
        }
      }
      this.redrawFlaskLiquids(clampedDt);
      this.redrawSlotHighlights();
      this.ambientGfx.clear();
      for (const m of this.ambientMotes) {
        m.x += m.vx * clampedDt;
        m.y += m.vy * clampedDt;
        if (m.x > this.viewW + 10) m.x = -10;
        if (m.y < -10) m.y = this.viewH + 10;
        const alpha = 0.22 + 0.24 * Math.sin(this.elapsedSec * 1.8 + m.phase);
        this.ambientGfx.fillStyle(16770713, alpha);
        this.ambientGfx.fillCircle(m.x, m.y, m.radius);
      }
      this.vfxGfx.clear();
      for (let i = this.dustParticles.length - 1; i >= 0; i--) {
        const p = this.dustParticles[i];
        p.life += clampedDt;
        if (p.life >= p.maxLife) {
          this.dustParticles.splice(i, 1);
          continue;
        }
        p.x += p.vx * clampedDt;
        p.y += p.vy * clampedDt;
        p.vx *= 0.96;
        const t = 1 - p.life / p.maxLife;
        this.vfxGfx.fillStyle(p.color, t * 0.9);
        this.vfxGfx.fillCircle(p.x, p.y, p.radius * (0.4 + 0.6 * t));
      }
      if (this.nextRoundTimer > 0) {
        this.nextRoundTimer -= clampedDt;
        if (this.nextRoundTimer <= 0) {
          this.nextRoundTimer = 0;
          this.loadRound(this.round + 1);
        }
      }
    }
    update(_time, delta) {
      this.stepSimulation(delta / 1e3);
    }
    getStateSnapshot() {
      const ordered = this.getOrderedFlasks();
      const fracs = ordered.map((f) => f.data.fraction);
      return {
        screen: this.screen,
        round: this.round,
        score: this.score,
        blooms: this.blooms,
        lives: 3,
        streak: this.streak,
        benchmarkOn: this.benchmarkOn,
        benchmarkLevel: Number(this.benchmarkLevel.toFixed(3)),
        gridOn: this.gridOn,
        gridDenominator: this.gridDenominator,
        isTilted: this.isTilted,
        isEvaluating: this.isEvaluating,
        order: fracs.map(formatFraction),
        isSorted: isSortedAscending(fracs),
        player: {
          x: Math.round(this.botanistSprite?.x ?? 150),
          y: Math.round(this.botanistSprite?.y ?? 600),
          selectedSlot: this.selectedSlot
        }
      };
    }
    emitState() {
      this.eventsBus.emit("stateChanged", this.getStateSnapshot());
    }
  };

  // src/ui.ts
  var UIController = class {
    scene;
    audio;
    titleOverlay = document.getElementById("title-overlay");
    btnStart = document.getElementById("btn-start");
    hudTop = document.getElementById("hud-top");
    hudBottom = document.getElementById("hud-bottom");
    hudRound = document.getElementById("hud-round");
    hudBlooms = document.getElementById("hud-blooms");
    hudScore = document.getElementById("hud-score");
    hudPrompt = document.getElementById("hud-prompt");
    btnMute = document.getElementById("btn-mute");
    btnBenchmark = document.getElementById("btn-benchmark");
    btnGrid = document.getElementById("btn-grid");
    gridStepper = document.getElementById("grid-stepper");
    gridDenLabel = document.getElementById("grid-den-label");
    btnDenDown = document.getElementById("btn-den-down");
    btnDenUp = document.getElementById("btn-den-up");
    btnCheck = document.getElementById("btn-check");
    bloomBanner = document.getElementById("bloom-banner");
    bannerTitle = document.getElementById("banner-title");
    bannerSub = document.getElementById("banner-sub");
    hintCard = document.getElementById("hint-card");
    hintBars = document.getElementById("hint-bars");
    hintFooter = document.getElementById("hint-footer");
    btnHintClose = document.getElementById("btn-hint-close");
    bannerTimeout = null;
    isTouch = false;
    constructor(scene, audio) {
      this.scene = scene;
      this.audio = audio;
      this.isTouch = typeof window !== "undefined" && window.matchMedia?.("(pointer: coarse)").matches;
      this.bindDOM();
      this.bindSceneEvents();
      this.updateMuteIcon();
    }
    bindDOM() {
      const startAction = () => {
        if (this.btnStart.disabled) return;
        this.scene.startGame();
      };
      this.btnStart.addEventListener("click", startAction);
      this.titleOverlay.addEventListener("click", (e) => {
        if (e.target === this.titleOverlay) {
          startAction();
        }
      });
      this.btnBenchmark.addEventListener("click", () => {
        this.scene.toggleBenchmark();
      });
      this.btnGrid.addEventListener("click", () => {
        this.scene.toggleGrid();
      });
      this.btnDenDown.addEventListener("click", () => {
        this.scene.stepGridDenominator(-1);
      });
      this.btnDenUp.addEventListener("click", () => {
        this.scene.stepGridDenominator(1);
      });
      this.btnCheck.addEventListener("click", () => {
        this.scene.checkOrder();
      });
      this.btnMute.addEventListener("click", () => {
        this.audio.toggleMute();
        this.updateMuteIcon();
      });
      this.btnHintClose.addEventListener("click", () => {
        this.audio.playClick();
        this.hideHint();
      });
    }
    bindSceneEvents() {
      this.scene.eventsBus.on("ready", (state) => {
        this.btnStart.disabled = false;
        this.syncState(state);
      });
      this.scene.eventsBus.on("stateChanged", (state) => {
        this.syncState(state);
      });
      this.scene.eventsBus.on("roundChanged", (level) => {
        const verb = this.isTouch ? "Drag/tap" : "Drag/click";
        this.hudPrompt.innerHTML = `${verb}: <strong>Least \u2192 Greatest</strong> \u2022 ${level.title}`;
        this.hideHint();
      });
      this.scene.eventsBus.on(
        "bloomSuccess",
        (info) => {
          this.hideHint();
          this.bannerTitle.textContent = `Alchemical Bloom!`;
          this.bannerSub.textContent = `+${info.gained} Essence \u2022 ${info.bloomsAdded} rare flowers sprouted`;
          this.bloomBanner.classList.add("visible");
          if (this.bannerTimeout !== null) {
            window.clearTimeout(this.bannerTimeout);
          }
          this.bannerTimeout = window.setTimeout(() => {
            this.bloomBanner.classList.remove("visible");
          }, 1850);
        }
      );
      this.scene.eventsBus.on("mismatch", (mismatch) => {
        this.showMismatchHint(mismatch);
      });
      this.scene.eventsBus.on("hideHint", () => {
        this.hideHint();
      });
    }
    syncState(state) {
      const playing = state.screen === "playing";
      this.titleOverlay.classList.toggle("hidden", playing);
      this.hudTop.classList.toggle("visible", playing);
      this.hudBottom.classList.toggle("visible", playing);
      this.hudRound.textContent = String(state.round);
      this.hudBlooms.textContent = String(state.blooms);
      this.hudScore.textContent = String(state.score);
      this.btnBenchmark.classList.toggle("active", state.benchmarkOn);
      this.btnGrid.classList.toggle("active", state.gridOn);
      this.gridStepper.classList.toggle("visible", state.gridOn);
      this.gridDenLabel.textContent = `${state.gridDenominator}ths`;
      this.btnCheck.disabled = state.isEvaluating;
    }
    showMismatchHint(m) {
      const leftText = formatFraction(m.left);
      const rightText = formatFraction(m.right);
      const leftEquiv = `${m.leftScaled}/${m.commonDen}`;
      const rightEquiv = `${m.rightScaled}/${m.commonDen}`;
      const buildRow = (orig, equiv, filled, total, fillClass) => {
        let segs = "";
        for (let i = 0; i < total; i++) {
          segs += `<div class="hint-seg ${i < filled ? fillClass : ""}"></div>`;
        }
        const label = orig === equiv ? `<span>${orig}</span>` : `${orig} = <span>${equiv}</span>`;
        return `
        <div class="hint-bar-row">
          <div class="hint-frac-label">${label}</div>
          <div class="hint-bar-track">${segs}</div>
        </div>
      `;
      };
      this.hintBars.innerHTML = buildRow(leftText, leftEquiv, m.leftScaled, m.commonDen, "filled-amber") + buildRow(rightText, rightEquiv, m.rightScaled, m.commonDen, "filled-emerald");
      this.hintFooter.innerHTML = `<strong>${leftEquiv}</strong> is greater than <strong>${rightEquiv}</strong> \u2014 swap them so the smaller fraction comes first!`;
      this.hintCard.classList.add("visible");
    }
    hideHint() {
      this.hintCard.classList.remove("visible");
    }
    updateMuteIcon() {
      const muted = this.audio.isMuted();
      this.btnMute.textContent = muted ? "\u{1F507}" : "\u{1F50A}";
    }
  };

  // src/main.ts
  async function waitForFonts() {
    if (!("fonts" in document)) return;
    await Promise.race([
      document.fonts.ready,
      new Promise((resolve) => setTimeout(resolve, 1200))
    ]);
  }
  async function boot() {
    await waitForFonts();
    const audio = new GreenhouseAudio();
    void audio.preload();
    const scene = new GreenhouseScene(audio);
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      backgroundColor: "#141c15",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        width: window.innerWidth,
        height: window.innerHeight
      },
      render: {
        antialias: true,
        mipmapFilter: "LINEAR_MIPMAP_LINEAR"
      },
      scene: [scene]
    });
    game.events.once("ready", () => {
      const canvas = game.canvas;
      if (canvas) {
        canvas.addEventListener("webglcontextlost", (e) => {
          e.preventDefault();
        });
      }
    });
    new UIController(scene, audio);
    const handle = {
      get state() {
        return scene.getStateSnapshot();
      },
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
      },
      pause() {
        game.scene.pause("GreenhouseScene");
      },
      resume() {
        game.scene.resume("GreenhouseScene");
      },
      startGame() {
        scene.startGame();
      },
      checkOrder() {
        scene.checkOrder();
      },
      toggleBenchmark() {
        scene.toggleBenchmark();
      },
      toggleGrid() {
        scene.toggleGrid();
      },
      stepGridDenominator(delta) {
        scene.stepGridDenominator(delta);
      },
      swapSlots(a, b) {
        scene.swapSlots(a, b);
      },
      sortFlasksForDebug() {
        scene.sortFlasksForDebug();
      }
    };
    window.game = handle;
  }
  void boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLVo4RDRUUC9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvR3JlZW5ob3VzZVNjZW5lLnRzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5tanMiLCAiLi4vc3JjL2ZyYWN0aW9ucy50cyIsICIuLi9zcmMvdWkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IEdyZWVuaG91c2VBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgR3JlZW5ob3VzZVNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvR3JlZW5ob3VzZVNjZW5lJztcbmltcG9ydCB7IFVJQ29udHJvbGxlciB9IGZyb20gJy4vdWknO1xuaW1wb3J0IHsgR2FtZUhhbmRsZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5hc3luYyBmdW5jdGlvbiB3YWl0Rm9yRm9udHMoKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmICghKCdmb250cycgaW4gZG9jdW1lbnQpKSByZXR1cm47XG4gIGF3YWl0IFByb21pc2UucmFjZShbXG4gICAgZG9jdW1lbnQuZm9udHMucmVhZHksXG4gICAgbmV3IFByb21pc2UoKHJlc29sdmUpID0+IHNldFRpbWVvdXQocmVzb2x2ZSwgMTIwMCkpLFxuICBdKTtcbn1cblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgYXdhaXQgd2FpdEZvckZvbnRzKCk7XG5cbiAgY29uc3QgYXVkaW8gPSBuZXcgR3JlZW5ob3VzZUF1ZGlvKCk7XG4gIHZvaWQgYXVkaW8ucHJlbG9hZCgpO1xuXG4gIGNvbnN0IHNjZW5lID0gbmV3IEdyZWVuaG91c2VTY2VuZShhdWRpbyk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIGJhY2tncm91bmRDb2xvcjogJyMxNDFjMTUnLFxuICAgIHNjYWxlOiB7XG4gICAgICBtb2RlOiBQaGFzZXIuU2NhbGUuUkVTSVpFLFxuICAgICAgd2lkdGg6IHdpbmRvdy5pbm5lcldpZHRoLFxuICAgICAgaGVpZ2h0OiB3aW5kb3cuaW5uZXJIZWlnaHQsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICB9KTtcbiAgICB9XG4gIH0pO1xuXG4gIG5ldyBVSUNvbnRyb2xsZXIoc2NlbmUsIGF1ZGlvKTtcblxuICBjb25zdCBoYW5kbGU6IEdhbWVIYW5kbGUgPSB7XG4gICAgZ2V0IHN0YXRlKCkge1xuICAgICAgcmV0dXJuIHNjZW5lLmdldFN0YXRlU25hcHNob3QoKTtcbiAgICB9LFxuICAgIHNpbShzZWNvbmRzOiBudW1iZXIpIHtcbiAgICAgIGNvbnN0IHN0ZXBzID0gTWF0aC5tYXgoMSwgTWF0aC5yb3VuZChzZWNvbmRzICogNjApKTtcbiAgICAgIGNvbnN0IGR0ID0gc2Vjb25kcyAvIHN0ZXBzO1xuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCBzdGVwczsgaSsrKSB7XG4gICAgICAgIHNjZW5lLnN0ZXBTaW11bGF0aW9uKGR0KTtcbiAgICAgIH1cbiAgICB9LFxuICAgIHBhdXNlKCkge1xuICAgICAgZ2FtZS5zY2VuZS5wYXVzZSgnR3JlZW5ob3VzZVNjZW5lJyk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBnYW1lLnNjZW5lLnJlc3VtZSgnR3JlZW5ob3VzZVNjZW5lJyk7XG4gICAgfSxcbiAgICBzdGFydEdhbWUoKSB7XG4gICAgICBzY2VuZS5zdGFydEdhbWUoKTtcbiAgICB9LFxuICAgIGNoZWNrT3JkZXIoKSB7XG4gICAgICBzY2VuZS5jaGVja09yZGVyKCk7XG4gICAgfSxcbiAgICB0b2dnbGVCZW5jaG1hcmsoKSB7XG4gICAgICBzY2VuZS50b2dnbGVCZW5jaG1hcmsoKTtcbiAgICB9LFxuICAgIHRvZ2dsZUdyaWQoKSB7XG4gICAgICBzY2VuZS50b2dnbGVHcmlkKCk7XG4gICAgfSxcbiAgICBzdGVwR3JpZERlbm9taW5hdG9yKGRlbHRhOiBudW1iZXIpIHtcbiAgICAgIHNjZW5lLnN0ZXBHcmlkRGVub21pbmF0b3IoZGVsdGEpO1xuICAgIH0sXG4gICAgc3dhcFNsb3RzKGE6IG51bWJlciwgYjogbnVtYmVyKSB7XG4gICAgICBzY2VuZS5zd2FwU2xvdHMoYSwgYik7XG4gICAgfSxcbiAgICBzb3J0Rmxhc2tzRm9yRGVidWcoKSB7XG4gICAgICBzY2VuZS5zb3J0Rmxhc2tzRm9yRGVidWcoKTtcbiAgICB9LFxuICB9O1xuXG4gIHdpbmRvdy5nYW1lID0gaGFuZGxlO1xufVxuXG52b2lkIGJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIEF1ZGlvTWFuYWdlciB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvYXVkaW8nO1xuXG5leHBvcnQgY2xhc3MgR3JlZW5ob3VzZUF1ZGlvIHtcbiAgcHJpdmF0ZSBhdWRpbzogQXVkaW9NYW5hZ2VyO1xuICBwcml2YXRlIGxvYWRlZCA9IGZhbHNlO1xuICBwcml2YXRlIGJnbVN0YXJ0ZWQgPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLmF1ZGlvID0gY3JlYXRlQXVkaW8oe1xuICAgICAgYmdtVm9sdW1lOiAwLjM0LFxuICAgICAgc2Z4Vm9sdW1lOiAwLjY1LFxuICAgICAgbXV0ZVN0b3JhZ2VLZXk6ICdhbGNoZW1pY2FsX2Jsb29tX211dGVkJyxcbiAgICAgIGRlZmF1bHRTZnhNaW5HYXBNczogNDAsXG4gICAgfSk7XG4gIH1cblxuICBhc3luYyBwcmVsb2FkKCk6IFByb21pc2U8dm9pZD4ge1xuICAgIGlmICh0aGlzLmxvYWRlZCkgcmV0dXJuO1xuICAgIHRoaXMubG9hZGVkID0gdHJ1ZTtcbiAgICB0cnkge1xuICAgICAgYXdhaXQgdGhpcy5hdWRpby5sb2FkKHtcbiAgICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL2dyZWVuaG91c2VfYmdtLm1wMycsXG4gICAgICAgIHBpY2t1cDogJ2Fzc2V0cy9hdWRpby9zZnhfcGlja3VwLndhdicsXG4gICAgICAgIHBsYWNlOiAnYXNzZXRzL2F1ZGlvL3NmeF9wbGFjZS53YXYnLFxuICAgICAgICBzd2FwOiAnYXNzZXRzL2F1ZGlvL3NmeF9zd2FwLndhdicsXG4gICAgICAgIHRvb2w6ICdhc3NldHMvYXVkaW8vc2Z4X3Rvb2wud2F2JyxcbiAgICAgICAgc25hcDogJ2Fzc2V0cy9hdWRpby9zZnhfc25hcC53YXYnLFxuICAgICAgICBibG9vbTogJ2Fzc2V0cy9hdWRpby9zZnhfYmxvb20ud2F2JyxcbiAgICAgICAgdGlsdDogJ2Fzc2V0cy9hdWRpby9zZnhfdGlsdC53YXYnLFxuICAgICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9zZnhfY2xpY2sud2F2JyxcbiAgICAgIH0pO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gTm9uLWZhdGFsIGlmIGF1ZGlvIGZhaWxzIGluIGhlYWRsZXNzIGVudmlyb25tZW50XG4gICAgfVxuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby51bmxvY2soKTtcbiAgICBpZiAoIXRoaXMuYmdtU3RhcnRlZCkge1xuICAgICAgdGhpcy5iZ21TdGFydGVkID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUJnbSgnYmdtJywgeyBsb29wOiB0cnVlLCB2b2x1bWU6IDAuMzQsIGZhZGVNczogNjAwIH0pO1xuICAgIH1cbiAgfVxuXG4gIHBsYXlQaWNrdXAoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwaWNrdXAnLCB7IHZvbHVtZTogMC42LCBqaXR0ZXI6IDAuMDYgfSk7XG4gIH1cblxuICBwbGF5UGxhY2UoKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCdwbGFjZScsIHsgdm9sdW1lOiAwLjY4LCBqaXR0ZXI6IDAuMDUgfSk7XG4gIH1cblxuICBwbGF5U3dhcCgpOiB2b2lkIHtcbiAgICB0aGlzLmF1ZGlvLnBsYXlTZngoJ3N3YXAnLCB7IHZvbHVtZTogMC42OCwgaml0dGVyOiAwLjA1IH0pO1xuICB9XG5cbiAgcGxheVRvb2woKTogdm9pZCB7XG4gICAgdGhpcy5hdWRpby5wbGF5U2Z4KCd0b29sJywgeyB2b2x1bWU6IDAuNTgsIGppdHRlcjogMC4wNCB9KTtcbiAgfVxuXG4gIHBsYXlTbmFwKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnc25hcCcsIHsgdm9sdW1lOiAwLjYyIH0pO1xuICB9XG5cbiAgcGxheUJsb29tKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnYmxvb20nLCB7IHZvbHVtZTogMC44NSB9KTtcbiAgfVxuXG4gIHBsYXlUaWx0KCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgndGlsdCcsIHsgdm9sdW1lOiAwLjcyIH0pO1xuICB9XG5cbiAgcGxheUNsaWNrKCk6IHZvaWQge1xuICAgIHRoaXMuYXVkaW8ucGxheVNmeCgnY2xpY2snLCB7IHZvbHVtZTogMC41LCBqaXR0ZXI6IDAuMDQgfSk7XG4gIH1cblxuICB0b2dnbGVNdXRlKCk6IGJvb2xlYW4ge1xuICAgIHRoaXMuYXVkaW8udW5sb2NrKCk7XG4gICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgcmV0dXJuIHRoaXMuYXVkaW8uaXNNdXRlZCgpO1xuICB9XG5cbiAgaXNNdXRlZCgpOiBib29sZWFuIHtcbiAgICByZXR1cm4gdGhpcy5hdWRpby5pc011dGVkKCk7XG4gIH1cbn1cbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgRXZlbnRFbWl0dGVyIGZyb20gJ2V2ZW50ZW1pdHRlcjMnO1xuaW1wb3J0IHtcbiAgRUxJWElSX0NPTE9SUyxcbiAgR1JJRF9ERU5PTUlOQVRPUlMsXG4gIGZpbmRGaXJzdE1pc21hdGNoLFxuICBmb3JtYXRGcmFjdGlvbixcbiAgZnJhY1ZhbHVlLFxuICBnZXRMZXZlbENvbmZpZyxcbiAgaXNTb3J0ZWRBc2NlbmRpbmcsXG59IGZyb20gJy4uL2ZyYWN0aW9ucyc7XG5pbXBvcnQgeyBHcmVlbmhvdXNlQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQge1xuICBGbGFza0RhdGEsXG4gIEdhbWVTdGF0ZVNuYXBzaG90LFxuICBMZXZlbENvbmZpZyxcbiAgTWlzbWF0Y2hJbmZvLFxufSBmcm9tICcuLi90eXBlcyc7XG5cbi8vIE1lYXN1cmVkIHBpeGVsIGJvdW5kcyBvZiBpbm5lciBjbGVhciBnbGFzcyBjeWxpbmRlciBpbiAyNTZ4NTEyIGZsYXNrX2dsYXNzLnBuZ1xuY29uc3QgRkxBU0tfVEVYX1cgPSAyNTY7XG5jb25zdCBGTEFTS19URVhfSCA9IDUxMjtcbmNvbnN0IEZMQVNLX0lOTkVSX0xFRlQgPSA4ODtcbmNvbnN0IEZMQVNLX0lOTkVSX1JJR0hUID0gMTY2O1xuY29uc3QgRkxBU0tfSU5ORVJfVE9QID0gNjM7XG5jb25zdCBGTEFTS19JTk5FUl9CT1RUT00gPSA0MjU7XG5jb25zdCBGTEFTS19JTk5FUl9IID0gRkxBU0tfSU5ORVJfQk9UVE9NIC0gRkxBU0tfSU5ORVJfVE9QOyAvLyAzNjJcblxuaW50ZXJmYWNlIEJ1YmJsZSB7XG4gIHJ4OiBudW1iZXI7IC8vIDAuLjEgYWNyb3NzIGlubmVyIHdpZHRoXG4gIHJ5OiBudW1iZXI7IC8vIDAuLjEgb2YgbGlxdWlkIGhlaWdodFxuICBzcGVlZDogbnVtYmVyO1xuICByYWRpdXM6IG51bWJlcjtcbn1cblxuaW50ZXJmYWNlIEZsYXNrVmlzdWFsIHtcbiAgZGF0YTogRmxhc2tEYXRhO1xuICBjb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGdsYXNzU3ByaXRlOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIGxpcXVpZEdmeDogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBoaWdobGlnaHRHZng6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgYmFkZ2VDb250YWluZXI6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGJhZGdlTnVtVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGJhZGdlRGVuVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGVxdWl2QmFkZ2U6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIGVxdWl2VGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGhpdFpvbmU6IFBoYXNlci5HYW1lT2JqZWN0cy5ab25lO1xuICBidWJibGVzOiBCdWJibGVbXTtcbiAgdGFyZ2V0WDogbnVtYmVyO1xuICB0YXJnZXRZOiBudW1iZXI7XG4gIGN1cnJlbnRTY2FsZTogbnVtYmVyO1xuICBpc0RyYWdnaW5nOiBib29sZWFuO1xuICBtaXNtYXRjaFB1bHNlOiBudW1iZXI7XG59XG5cbmludGVyZmFjZSBEdXN0UGFydGljbGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgbGlmZTogbnVtYmVyO1xuICBtYXhMaWZlOiBudW1iZXI7XG4gIHJhZGl1czogbnVtYmVyO1xuICBjb2xvcjogbnVtYmVyO1xufVxuXG5pbnRlcmZhY2UgQW1iaWVudE1vdGUge1xuICB4OiBudW1iZXI7XG4gIHk6IG51bWJlcjtcbiAgdng6IG51bWJlcjtcbiAgdnk6IG51bWJlcjtcbiAgcmFkaXVzOiBudW1iZXI7XG4gIHBoYXNlOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBHcmVlbmhvdXNlU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICBwdWJsaWMgZXZlbnRzQnVzID0gbmV3IEV2ZW50RW1pdHRlcigpO1xuICBwcml2YXRlIGF1ZGlvOiBHcmVlbmhvdXNlQXVkaW87XG5cbiAgLy8gR2FtZSBwcm9ncmVzc2lvbiBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogJ3RpdGxlJyB8ICdwbGF5aW5nJyB8ICdnYW1lb3ZlcicgPSAndGl0bGUnO1xuICBwcml2YXRlIHJvdW5kID0gMTtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgYmxvb21zID0gMDtcbiAgcHJpdmF0ZSBzdHJlYWsgPSAwO1xuICBwcml2YXRlIGF0dGVtcHRzVGhpc1JvdW5kID0gMDtcbiAgcHJpdmF0ZSBjdXJyZW50TGV2ZWwhOiBMZXZlbENvbmZpZztcblxuICAvLyBUb29sIHN0YXRlXG4gIHByaXZhdGUgYmVuY2htYXJrT24gPSBmYWxzZTtcbiAgcHJpdmF0ZSBiZW5jaG1hcmtMZXZlbCA9IDAuNTtcbiAgcHJpdmF0ZSBkcmFnZ2luZ0JlbmNobWFyayA9IGZhbHNlO1xuICBwcml2YXRlIGdyaWRPbiA9IGZhbHNlO1xuICBwcml2YXRlIGdyaWREZW5vbWluYXRvciA9IDEyO1xuXG4gIC8vIEV2YWx1YXRpb24gJiBzaGVsZiB0aWx0IHBoeXNpY3NcbiAgcHJpdmF0ZSBpc0V2YWx1YXRpbmcgPSBmYWxzZTtcbiAgcHJpdmF0ZSBpc1RpbHRlZCA9IGZhbHNlO1xuICBwcml2YXRlIHNoZWxmQW5nbGUgPSAwO1xuICBwcml2YXRlIHNoZWxmVGFyZ2V0QW5nbGUgPSAwO1xuICBwcml2YXRlIHNoZWxmQW5nbGVWZWwgPSAwO1xuICBwcml2YXRlIG5leHRSb3VuZFRpbWVyID0gMDtcbiAgcHJpdmF0ZSBlbGFwc2VkU2VjID0gMDtcblxuICAvLyBTZWxlY3Rpb24gJiBkcmFnIHN0YXRlXG4gIHByaXZhdGUgc2VsZWN0ZWRTbG90OiBudW1iZXIgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSBkcmFnZ2VkRmxhc2s6IEZsYXNrVmlzdWFsIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgZHJhZ1N0YXJ0UG9pbnRlciA9IHsgeDogMCwgeTogMCB9O1xuICBwcml2YXRlIGRyYWdNb3ZlZCA9IGZhbHNlO1xuICBwcml2YXRlIGhvdmVyZWRTbG90OiBudW1iZXIgfCBudWxsID0gbnVsbDtcblxuICAvLyBMYXlvdXQgbWV0cmljc1xuICBwcml2YXRlIHZpZXdXID0gMTI4MDtcbiAgcHJpdmF0ZSB2aWV3SCA9IDcyMDtcbiAgcHJpdmF0ZSBzaGVsZkNlbnRlclggPSA2ODA7XG4gIHByaXZhdGUgc2hlbGZQaXZvdFkgPSA1NjA7XG4gIHByaXZhdGUgc2hlbGZXaWR0aCA9IDY4MDtcbiAgcHJpdmF0ZSBzaGVsZlRvcExvY2FsWSA9IC0yMjtcbiAgcHJpdmF0ZSBmbGFza1NjYWxlID0gMC41NDtcbiAgcHJpdmF0ZSBzbG90WHM6IG51bWJlcltdID0gW107XG5cbiAgLy8gU2NlbmUgZGlzcGxheSBvYmplY3RzXG4gIHByaXZhdGUgYmdTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgdmlnbmV0dGVHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUgYW1iaWVudEdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBib3RhbmlzdFNwcml0ZSE6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZTtcbiAgcHJpdmF0ZSBib3RhbmlzdEJhc2VZID0gNjAwO1xuICBwcml2YXRlIGJvdGFuaXN0QmFzZVNjYWxlID0gMC43O1xuICBwcml2YXRlIGJvdGFuaXN0Q2hlZXJUaW1lciA9IDA7XG5cbiAgcHJpdmF0ZSBzaGVsZkNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgc2hlbGZTcHJpdGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgc2hlbGZEZWNvckdmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBsZWFzdExhYmVsITogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIHByaXZhdGUgZ3JlYXRlc3RMYWJlbCE6IFBoYXNlci5HYW1lT2JqZWN0cy5UZXh0O1xuICBwcml2YXRlIHNsb3RIaWdobGlnaHRHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBmbGFza3NMYXllciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgZmxhc2tzOiBGbGFza1Zpc3VhbFtdID0gW107XG5cbiAgcHJpdmF0ZSBncmlkQ29udGFpbmVyITogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lcjtcbiAgcHJpdmF0ZSBncmlkR2Z4ITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGdyaWRMYWJlbFRleHRzOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dFtdID0gW107XG5cbiAgcHJpdmF0ZSBiZW5jaG1hcmtDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGJlbmNobWFya0dmeCE6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcHJpdmF0ZSBiZW5jaG1hcmtIYW5kbGUhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGJlbmNobWFya0hhbmRsZUJnITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJlbmNobWFya0hhbmRsZVRleHQhOiBQaGFzZXIuR2FtZU9iamVjdHMuVGV4dDtcbiAgcHJpdmF0ZSBiZW5jaG1hcmtTbmFwRmxhc2ggPSAwO1xuXG4gIHByaXZhdGUgYmxvb21Db250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGJsb29tU3ByaXRlczogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlW10gPSBbXTtcbiAgcHJpdmF0ZSB2ZnhHZnghOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG5cbiAgcHJpdmF0ZSBkdXN0UGFydGljbGVzOiBEdXN0UGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIGFtYmllbnRNb3RlczogQW1iaWVudE1vdGVbXSA9IFtdO1xuXG4gIHByaXZhdGUgcmVzaXplSGFuZGxlcj86IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4gdm9pZDtcblxuICBjb25zdHJ1Y3RvcihhdWRpbzogR3JlZW5ob3VzZUF1ZGlvKSB7XG4gICAgc3VwZXIoeyBrZXk6ICdHcmVlbmhvdXNlU2NlbmUnIH0pO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgfVxuXG4gIHByZWxvYWQoKTogdm9pZCB7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdncmVlbmhvdXNlX2JnJywgJ2Fzc2V0cy9iYWNrZ3JvdW5kcy9ncmVlbmhvdXNlX2JnLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYm90YW5pc3QnLCAnYXNzZXRzL3Nwcml0ZXMvYm90YW5pc3QucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd3b3JrYmVuY2hfc2hlbGYnLCAnYXNzZXRzL3Nwcml0ZXMvd29ya2JlbmNoX3NoZWxmLnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnZmxhc2tfZ2xhc3MnLCAnYXNzZXRzL3Nwcml0ZXMvZmxhc2tfZ2xhc3MucG5nJyk7XG4gICAgdGhpcy5sb2FkLnNwcml0ZXNoZWV0KCdibG9vbV9mbG93ZXJzJywgJ2Fzc2V0cy9zcHJpdGVzL2Jsb29tX2Zsb3dlcnNfNHgxLnBuZycsIHtcbiAgICAgIGZyYW1lV2lkdGg6IDI1NixcbiAgICAgIGZyYW1lSGVpZ2h0OiAyNTYsXG4gICAgfSk7XG4gIH1cblxuICBjcmVhdGUoKTogdm9pZCB7XG4gICAgLy8gUmVzZXQgcGVyLXJ1biBmbGFncyBjbGVhbmx5XG4gICAgdGhpcy5zY3JlZW4gPSAndGl0bGUnO1xuICAgIHRoaXMucm91bmQgPSAxO1xuICAgIHRoaXMuc2NvcmUgPSAwO1xuICAgIHRoaXMuYmxvb21zID0gMDtcbiAgICB0aGlzLnN0cmVhayA9IDA7XG4gICAgdGhpcy5hdHRlbXB0c1RoaXNSb3VuZCA9IDA7XG4gICAgdGhpcy5iZW5jaG1hcmtPbiA9IGZhbHNlO1xuICAgIHRoaXMuYmVuY2htYXJrTGV2ZWwgPSAwLjU7XG4gICAgdGhpcy5kcmFnZ2luZ0JlbmNobWFyayA9IGZhbHNlO1xuICAgIHRoaXMuZ3JpZE9uID0gZmFsc2U7XG4gICAgdGhpcy5pc0V2YWx1YXRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmlzVGlsdGVkID0gZmFsc2U7XG4gICAgdGhpcy5zaGVsZkFuZ2xlID0gMDtcbiAgICB0aGlzLnNoZWxmVGFyZ2V0QW5nbGUgPSAwO1xuICAgIHRoaXMuc2hlbGZBbmdsZVZlbCA9IDA7XG4gICAgdGhpcy5uZXh0Um91bmRUaW1lciA9IDA7XG4gICAgdGhpcy5zZWxlY3RlZFNsb3QgPSBudWxsO1xuICAgIHRoaXMuZHJhZ2dlZEZsYXNrID0gbnVsbDtcbiAgICB0aGlzLmR1c3RQYXJ0aWNsZXMgPSBbXTtcbiAgICB0aGlzLmJsb29tU3ByaXRlcyA9IFtdO1xuICAgIHRoaXMuZmxhc2tzID0gW107XG5cbiAgICB0aGlzLnZpZXdXID0gdGhpcy5zY2FsZS53aWR0aCB8fCAxMjgwO1xuICAgIHRoaXMudmlld0ggPSB0aGlzLnNjYWxlLmhlaWdodCB8fCA3MjA7XG5cbiAgICAvLyAxLiBCYWNrZ3JvdW5kXG4gICAgdGhpcy5iZ1Nwcml0ZSA9IHRoaXMuYWRkLmltYWdlKHRoaXMudmlld1cgLyAyLCB0aGlzLnZpZXdIIC8gMiwgJ2dyZWVuaG91c2VfYmcnKTtcbiAgICB0aGlzLnZpZ25ldHRlR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIC8vIDIuIEFtYmllbnQgc3VuYmVhbSBtb3Rlc1xuICAgIHRoaXMuYW1iaWVudEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5hbWJpZW50TW90ZXMgPSBbXTtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IDI4OyBpKyspIHtcbiAgICAgIHRoaXMuYW1iaWVudE1vdGVzLnB1c2goe1xuICAgICAgICB4OiBNYXRoLnJhbmRvbSgpICogdGhpcy52aWV3VyxcbiAgICAgICAgeTogTWF0aC5yYW5kb20oKSAqIHRoaXMudmlld0gsXG4gICAgICAgIHZ4OiA2ICsgTWF0aC5yYW5kb20oKSAqIDEwLFxuICAgICAgICB2eTogLTUgLSBNYXRoLnJhbmRvbSgpICogOSxcbiAgICAgICAgcmFkaXVzOiAxLjUgKyBNYXRoLnJhbmRvbSgpICogMi41LFxuICAgICAgICBwaGFzZTogTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgLy8gMy4gQmxvb20gY29udGFpbmVyIChiZWhpbmQvYWJvdmUgc2hlbGYgc28gZmxvd2VycyBzcHJvdXQgbWFqZXN0aWNhbGx5KVxuICAgIHRoaXMuYmxvb21Db250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCk7XG5cbiAgICAvLyA0LiBCb3RhbmlzdCBjaGFyYWN0ZXIgb24gdGhlIGxlZnRcbiAgICB0aGlzLmJvdGFuaXN0U3ByaXRlID0gdGhpcy5hZGQuaW1hZ2UoMTUwLCA2MDAsICdib3RhbmlzdCcpLnNldE9yaWdpbigwLjUsIDEuMCk7XG5cbiAgICAvLyA1LiBUaWx0aW5nIFdvb2RlbiBXb3JrYmVuY2ggU2hlbGYgQ29udGFpbmVyXG4gICAgdGhpcy5zaGVsZkNvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcih0aGlzLnNoZWxmQ2VudGVyWCwgdGhpcy5zaGVsZlBpdm90WSk7XG4gICAgdGhpcy5zaGVsZlNwcml0ZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICd3b3JrYmVuY2hfc2hlbGYnKS5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMuc2hlbGZEZWNvckdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgdGhpcy5zbG90SGlnaGxpZ2h0R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIHRoaXMubGVhc3RMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgtMjIwLCA2LCAnTEVBU1QnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGEgUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzEzcHgnLFxuICAgICAgICBjb2xvcjogJyNmNGNjNmMnLFxuICAgICAgICBzdHJva2U6ICcjMWIxNDA5JyxcbiAgICAgICAgc3Ryb2tlVGhpY2tuZXNzOiAzLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMCwgMC41KTtcblxuICAgIHRoaXMuZ3JlYXRlc3RMYWJlbCA9IHRoaXMuYWRkXG4gICAgICAudGV4dCgyMjAsIDYsICdHUkVBVEVTVCcsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1ZhcmVsYSBSb3VuZCwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTNweCcsXG4gICAgICAgIGNvbG9yOiAnIzZmZjViMycsXG4gICAgICAgIHN0cm9rZTogJyMxYjE0MDknLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigxLCAwLjUpO1xuXG4gICAgdGhpcy5mbGFza3NMYXllciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcblxuICAgIC8vIENvbW1vbi1EZW5vbWluYXRvciBHcmlkIE92ZXJsYXkgKG92ZXIgZmxhc2tzKVxuICAgIHRoaXMuZ3JpZENvbnRhaW5lciA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmdyaWRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIHRoaXMuZ3JpZENvbnRhaW5lci5hZGQodGhpcy5ncmlkR2Z4KTtcbiAgICB0aGlzLmdyaWRDb250YWluZXIuc2V0VmlzaWJsZShmYWxzZSk7XG5cbiAgICAvLyAxLzIgQmVuY2htYXJrIExpbmUgT3ZlcmxheSAob3ZlciBmbGFza3MgJiBncmlkKVxuICAgIHRoaXMuYmVuY2htYXJrQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuICAgIHRoaXMuYmVuY2htYXJrR2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmJlbmNobWFya0hhbmRsZSA9IHRoaXMuYWRkLmNvbnRhaW5lcigwLCAwKTtcbiAgICB0aGlzLmJlbmNobWFya0hhbmRsZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICB0aGlzLmJlbmNobWFya0hhbmRsZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMCwgJzEvMicsIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTdweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyMxNDFjMTUnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIHRoaXMuYmVuY2htYXJrSGFuZGxlLmFkZChbdGhpcy5iZW5jaG1hcmtIYW5kbGVCZywgdGhpcy5iZW5jaG1hcmtIYW5kbGVUZXh0XSk7XG4gICAgdGhpcy5iZW5jaG1hcmtIYW5kbGUuc2V0U2l6ZSg1MiwgMzQpO1xuICAgIHRoaXMuYmVuY2htYXJrSGFuZGxlLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcbiAgICB0aGlzLmJlbmNobWFya0hhbmRsZS5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNFdmFsdWF0aW5nKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmRyYWdnaW5nQmVuY2htYXJrID0gdHJ1ZTtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVBpY2t1cCgpO1xuICAgICAgcG9pbnRlci5ldmVudD8uc3RvcFByb3BhZ2F0aW9uPy4oKTtcbiAgICB9KTtcbiAgICB0aGlzLmJlbmNobWFya0NvbnRhaW5lci5hZGQoW3RoaXMuYmVuY2htYXJrR2Z4LCB0aGlzLmJlbmNobWFya0hhbmRsZV0pO1xuICAgIHRoaXMuYmVuY2htYXJrQ29udGFpbmVyLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgdGhpcy5zaGVsZkNvbnRhaW5lci5hZGQoW1xuICAgICAgdGhpcy5zaGVsZlNwcml0ZSxcbiAgICAgIHRoaXMuc2hlbGZEZWNvckdmeCxcbiAgICAgIHRoaXMubGVhc3RMYWJlbCxcbiAgICAgIHRoaXMuZ3JlYXRlc3RMYWJlbCxcbiAgICAgIHRoaXMuc2xvdEhpZ2hsaWdodEdmeCxcbiAgICAgIHRoaXMuZmxhc2tzTGF5ZXIsXG4gICAgICB0aGlzLmdyaWRDb250YWluZXIsXG4gICAgICB0aGlzLmJlbmNobWFya0NvbnRhaW5lcixcbiAgICBdKTtcblxuICAgIC8vIDYuIFRvcCBWRlggbGF5ZXIgKGdvbGRlbiBkdXN0IHBvcHMgJiByaXNpbmcgc3BvcmVzKVxuICAgIHRoaXMudmZ4R2Z4ID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcblxuICAgIC8vIFBvaW50ZXIgbGlzdGVuZXJzIGZvciBkcmFnZ2luZyBmbGFza3MgJiBiZW5jaG1hcmsgbGluZVxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICB0aGlzLmhhbmRsZVBvaW50ZXJNb3ZlKHBvaW50ZXIpO1xuICAgIH0pO1xuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJ1cCcsIChwb2ludGVyOiBQaGFzZXIuSW5wdXQuUG9pbnRlcikgPT4ge1xuICAgICAgdGhpcy5oYW5kbGVQb2ludGVyVXAocG9pbnRlcik7XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBzaG9ydGN1dHNcbiAgICB0aGlzLmlucHV0LmtleWJvYXJkPy5vbigna2V5ZG93bicsIChldjogS2V5Ym9hcmRFdmVudCkgPT4ge1xuICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAndGl0bGUnKSB7XG4gICAgICAgIGlmIChldi5jb2RlID09PSAnRW50ZXInIHx8IGV2LmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgICB0aGlzLnN0YXJ0R2FtZSgpO1xuICAgICAgICB9XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNFdmFsdWF0aW5nKSByZXR1cm47XG4gICAgICBpZiAoZXYuY29kZSA9PT0gJ0tleUInKSB7XG4gICAgICAgIHRoaXMudG9nZ2xlQmVuY2htYXJrKCk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdLZXlHJykge1xuICAgICAgICB0aGlzLnRvZ2dsZUdyaWQoKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0VudGVyJykge1xuICAgICAgICB0aGlzLmNoZWNrT3JkZXIoKTtcbiAgICAgIH0gZWxzZSBpZiAoZXYuY29kZSA9PT0gJ0Fycm93TGVmdCcpIHtcbiAgICAgICAgdGhpcy5tb3ZlS2V5Ym9hcmRTZWxlY3Rpb24oLTEpO1xuICAgICAgfSBlbHNlIGlmIChldi5jb2RlID09PSAnQXJyb3dSaWdodCcpIHtcbiAgICAgICAgdGhpcy5tb3ZlS2V5Ym9hcmRTZWxlY3Rpb24oMSk7XG4gICAgICB9IGVsc2UgaWYgKGV2LmNvZGUgPT09ICdTcGFjZScpIHtcbiAgICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRTbG90ICE9PSBudWxsKSB7XG4gICAgICAgICAgY29uc3QgbmV4dCA9ICh0aGlzLnNlbGVjdGVkU2xvdCArIDEpICUgdGhpcy5mbGFza3MubGVuZ3RoO1xuICAgICAgICAgIHRoaXMuc3dhcFNsb3RzKHRoaXMuc2VsZWN0ZWRTbG90LCBuZXh0KTtcbiAgICAgICAgICB0aGlzLnNlbGVjdGVkU2xvdCA9IG5leHQ7XG4gICAgICAgIH0gZWxzZSBpZiAodGhpcy5mbGFza3MubGVuZ3RoID4gMCkge1xuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRTbG90ID0gMDtcbiAgICAgICAgICB0aGlzLmF1ZGlvLnBsYXlQaWNrdXAoKTtcbiAgICAgICAgfVxuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gTG9hZCBpbml0aWFsIHJvdW5kIHZpc3VhbGx5IGJlaGluZCB0aGUgdGl0bGUgb3ZlcmxheVxuICAgIHRoaXMubG9hZFJvdW5kKDEpO1xuICAgIHRoaXMubGF5b3V0U2NlbmUodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG5cbiAgICAvLyBSZXNwb25zaXZlIHJlc2l6ZSBzdWJzY3JpcHRpb24gKyBjbGVhbnVwXG4gICAgdGhpcy5yZXNpemVIYW5kbGVyID0gKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB7XG4gICAgICB0aGlzLmxheW91dFNjZW5lKGdhbWVTaXplLndpZHRoLCBnYW1lU2l6ZS5oZWlnaHQpO1xuICAgIH07XG4gICAgdGhpcy5zY2FsZS5vbigncmVzaXplJywgdGhpcy5yZXNpemVIYW5kbGVyKTtcbiAgICB0aGlzLmV2ZW50cy5vbmNlKCdzaHV0ZG93bicsICgpID0+IHtcbiAgICAgIGlmICh0aGlzLnJlc2l6ZUhhbmRsZXIpIHtcbiAgICAgICAgdGhpcy5zY2FsZS5vZmYoJ3Jlc2l6ZScsIHRoaXMucmVzaXplSGFuZGxlcik7XG4gICAgICAgIHRoaXMucmVzaXplSGFuZGxlciA9IHVuZGVmaW5lZDtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3JlYWR5JywgdGhpcy5nZXRTdGF0ZVNuYXBzaG90KCkpO1xuICB9XG5cbiAgcHVibGljIHN0YXJ0R2FtZSgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgdG9nZ2xlQmVuY2htYXJrKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnKSByZXR1cm47XG4gICAgdGhpcy5hdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgIHRoaXMuYmVuY2htYXJrT24gPSAhdGhpcy5iZW5jaG1hcmtPbjtcbiAgICBpZiAodGhpcy5iZW5jaG1hcmtPbikge1xuICAgICAgdGhpcy5iZW5jaG1hcmtMZXZlbCA9IDAuNTtcbiAgICAgIHRoaXMuYmVuY2htYXJrU25hcEZsYXNoID0gMC4zNTtcbiAgICB9XG4gICAgdGhpcy5iZW5jaG1hcmtDb250YWluZXIuc2V0VmlzaWJsZSh0aGlzLmJlbmNobWFya09uKTtcbiAgICB0aGlzLmF1ZGlvLnBsYXlUb29sKCk7XG4gICAgdGhpcy5yZWRyYXdCZW5jaG1hcmsoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHRvZ2dsZUdyaWQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgdGhpcy5ncmlkT24gPSAhdGhpcy5ncmlkT247XG4gICAgdGhpcy5ncmlkQ29udGFpbmVyLnNldFZpc2libGUodGhpcy5ncmlkT24pO1xuICAgIHRoaXMuYXVkaW8ucGxheVRvb2woKTtcbiAgICB0aGlzLnVwZGF0ZUVxdWl2QmFkZ2VzKCk7XG4gICAgdGhpcy5yZWRyYXdHcmlkKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHB1YmxpYyBzdGVwR3JpZERlbm9taW5hdG9yKGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICBjb25zdCBpZHggPSBHUklEX0RFTk9NSU5BVE9SUy5pbmRleE9mKHRoaXMuZ3JpZERlbm9taW5hdG9yKTtcbiAgICBjb25zdCBjdXIgPSBpZHggPj0gMCA/IGlkeCA6IDU7XG4gICAgY29uc3QgbmV4dElkeCA9IFBoYXNlci5NYXRoLkNsYW1wKGN1ciArIGRlbHRhLCAwLCBHUklEX0RFTk9NSU5BVE9SUy5sZW5ndGggLSAxKTtcbiAgICBpZiAobmV4dElkeCAhPT0gY3VyKSB7XG4gICAgICB0aGlzLmdyaWREZW5vbWluYXRvciA9IEdSSURfREVOT01JTkFUT1JTW25leHRJZHhdO1xuICAgICAgdGhpcy5hdWRpby5wbGF5Q2xpY2soKTtcbiAgICAgIHRoaXMudXBkYXRlRXF1aXZCYWRnZXMoKTtcbiAgICAgIHRoaXMucmVkcmF3R3JpZCgpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIG1vdmVLZXlib2FyZFNlbGVjdGlvbihkaXI6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IG4gPSB0aGlzLmZsYXNrcy5sZW5ndGg7XG4gICAgaWYgKG4gPT09IDApIHJldHVybjtcbiAgICBpZiAodGhpcy5zZWxlY3RlZFNsb3QgPT09IG51bGwpIHtcbiAgICAgIHRoaXMuc2VsZWN0ZWRTbG90ID0gZGlyID4gMCA/IDAgOiBuIC0gMTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5zZWxlY3RlZFNsb3QgPSAodGhpcy5zZWxlY3RlZFNsb3QgKyBkaXIgKyBuKSAlIG47XG4gICAgfVxuICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgbG9hZFJvdW5kKHJvdW5kTnVtOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLnJvdW5kID0gcm91bmROdW07XG4gICAgdGhpcy5jdXJyZW50TGV2ZWwgPSBnZXRMZXZlbENvbmZpZyhyb3VuZE51bSk7XG4gICAgdGhpcy5hdHRlbXB0c1RoaXNSb3VuZCA9IDA7XG4gICAgdGhpcy5pc0V2YWx1YXRpbmcgPSBmYWxzZTtcbiAgICB0aGlzLmlzVGlsdGVkID0gZmFsc2U7XG4gICAgdGhpcy5zaGVsZlRhcmdldEFuZ2xlID0gMDtcbiAgICB0aGlzLnNlbGVjdGVkU2xvdCA9IG51bGw7XG4gICAgdGhpcy5kcmFnZ2VkRmxhc2sgPSBudWxsO1xuICAgIHRoaXMubmV4dFJvdW5kVGltZXIgPSAwO1xuXG4gICAgLy8gRGVmYXVsdCBncmlkIGRlbm9taW5hdG9yIHRvIHRoaXMgcm91bmQncyByZWNvbW1lbmRlZCBjb21tb24gZGVub21pbmF0b3JcbiAgICB0aGlzLmdyaWREZW5vbWluYXRvciA9IHRoaXMuY3VycmVudExldmVsLnJlY29tbWVuZGVkR3JpZERlbjtcblxuICAgIC8vIENsZWFyIHByZXZpb3VzIGZsYXNrc1xuICAgIGZvciAoY29uc3QgZiBvZiB0aGlzLmZsYXNrcykge1xuICAgICAgZi5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmZsYXNrcyA9IFtdO1xuXG4gICAgLy8gQ2xlYXIgcHJldmlvdXMgcm91bmQncyB0ZW1wb3JhcnkgYmxvb21zIChrZWVwIHVwIHRvIDQgbW9zdCByZWNlbnQgaW4gYmFja2dyb3VuZD8gTm8sIGNsZWFyIGNsZWFubHkgcGVyIHJvdW5kIHNvIG5ldyByYXJlIGZsb3dlcnMgc3Byb3V0ISlcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5ibG9vbVNwcml0ZXMpIHtcbiAgICAgIGIuZGVzdHJveSgpO1xuICAgIH1cbiAgICB0aGlzLmJsb29tU3ByaXRlcyA9IFtdO1xuXG4gICAgLy8gU2h1ZmZsZSBlbGl4aXIgY29sb3JzIGRldGVybWluaXN0aWNhbGx5IHBlciByb3VuZCBzbyBjb2xvcnMgZG9uJ3QgZ2l2ZSBhd2F5IG9yZGVyXG4gICAgY29uc3QgY29sb3JzID0gWy4uLkVMSVhJUl9DT0xPUlNdO1xuICAgIGNvbnN0IHJvdCA9IChyb3VuZE51bSAqIDIpICUgY29sb3JzLmxlbmd0aDtcbiAgICBjb25zdCByb3RhdGVkQ29sb3JzID0gY29sb3JzLnNsaWNlKHJvdCkuY29uY2F0KGNvbG9ycy5zbGljZSgwLCByb3QpKTtcblxuICAgIHRoaXMuY3VycmVudExldmVsLmZyYWN0aW9ucy5mb3JFYWNoKChmcmFjLCBpZHgpID0+IHtcbiAgICAgIGNvbnN0IGNvbG9yID0gcm90YXRlZENvbG9yc1tpZHggJSByb3RhdGVkQ29sb3JzLmxlbmd0aF07XG4gICAgICBjb25zdCBkYXRhOiBGbGFza0RhdGEgPSB7XG4gICAgICAgIGlkOiBgciR7cm91bmROdW19X2Yke2lkeH1gLFxuICAgICAgICBmcmFjdGlvbjogeyAuLi5mcmFjIH0sXG4gICAgICAgIGNvbG9yLFxuICAgICAgICBzbG90SW5kZXg6IGlkeCxcbiAgICAgIH07XG4gICAgICBjb25zdCBmdiA9IHRoaXMuY3JlYXRlRmxhc2tWaXN1YWwoZGF0YSk7XG4gICAgICB0aGlzLmZsYXNrcy5wdXNoKGZ2KTtcbiAgICAgIHRoaXMuZmxhc2tzTGF5ZXIuYWRkKGZ2LmNvbnRhaW5lcik7XG4gICAgfSk7XG5cbiAgICB0aGlzLmNvbXB1dGVTbG90UG9zaXRpb25zKCk7XG4gICAgZm9yIChjb25zdCBmdiBvZiB0aGlzLmZsYXNrcykge1xuICAgICAgZnYudGFyZ2V0WCA9IHRoaXMuc2xvdFhzW2Z2LmRhdGEuc2xvdEluZGV4XTtcbiAgICAgIGZ2LnRhcmdldFkgPSB0aGlzLnNoZWxmVG9wTG9jYWxZO1xuICAgICAgZnYuY29udGFpbmVyLnNldFBvc2l0aW9uKGZ2LnRhcmdldFgsIGZ2LnRhcmdldFkpO1xuICAgIH1cblxuICAgIHRoaXMudXBkYXRlRXF1aXZCYWRnZXMoKTtcbiAgICB0aGlzLnJlZHJhd0dyaWQoKTtcbiAgICB0aGlzLnJlZHJhd0JlbmNobWFyaygpO1xuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3JvdW5kQ2hhbmdlZCcsIHRoaXMuY3VycmVudExldmVsKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBjcmVhdGVGbGFza1Zpc3VhbChkYXRhOiBGbGFza0RhdGEpOiBGbGFza1Zpc3VhbCB7XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApO1xuXG4gICAgY29uc3QgZ2xhc3NTcHJpdGUgPSB0aGlzLmFkZFxuICAgICAgLmltYWdlKDAsIDAsICdmbGFza19nbGFzcycpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMS4wKTtcbiAgICBjb25zdCBsaXF1aWRHZnggPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGNvbnN0IGhpZ2hsaWdodEdmeCA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG5cbiAgICAvLyBGcmFjdGlvbiBiYWRnZSBtb3VudGVkIG5lYXRseSBhdCB0aGUgYnJhc3MgYmFzZVxuICAgIGNvbnN0IGJhZGdlQ29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDEyKTtcbiAgICBjb25zdCBiYWRnZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiYWRnZUJnLmZpbGxTdHlsZSgweDE2MWQxNSwgMC45NCk7XG4gICAgYmFkZ2VCZy5saW5lU3R5bGUoMiwgMHhlOGJlNjIsIDAuOTUpO1xuICAgIGJhZGdlQmcuZmlsbFJvdW5kZWRSZWN0KC0yOCwgLTI4LCA1NiwgNTQsIDEwKTtcbiAgICBiYWRnZUJnLnN0cm9rZVJvdW5kZWRSZWN0KC0yOCwgLTI4LCA1NiwgNTQsIDEwKTtcbiAgICAvLyBWaW5jdWx1bSBmcmFjdGlvbiBiYXJcbiAgICBiYWRnZUJnLmxpbmVTdHlsZSgyLCAweGY0Y2M2YywgMSk7XG4gICAgYmFkZ2VCZy5saW5lQmV0d2VlbigtMTUsIC0xLCAxNSwgLTEpO1xuXG4gICAgY29uc3QgYmFkZ2VOdW1UZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIC0xNCwgU3RyaW5nKGRhdGEuZnJhY3Rpb24ubnVtKSwge1xuICAgICAgICBmb250RmFtaWx5OiAnU3BlY3RyYWwsIEdlb3JnaWEsIHNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6ICcyMXB4JyxcbiAgICAgICAgZm9udFN0eWxlOiAnYm9sZCcsXG4gICAgICAgIGNvbG9yOiAnI2ZjZjVlMycsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUsIDAuNSk7XG5cbiAgICBjb25zdCBiYWRnZURlblRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgMTMsIFN0cmluZyhkYXRhLmZyYWN0aW9uLmRlbiksIHtcbiAgICAgICAgZm9udEZhbWlseTogJ1NwZWN0cmFsLCBHZW9yZ2lhLCBzZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMjFweCcsXG4gICAgICAgIGZvbnRTdHlsZTogJ2JvbGQnLFxuICAgICAgICBjb2xvcjogJyNmNGNjNmMnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuXG4gICAgYmFkZ2VDb250YWluZXIuYWRkKFtiYWRnZUJnLCBiYWRnZU51bVRleHQsIGJhZGdlRGVuVGV4dF0pO1xuXG4gICAgLy8gRXF1aXZhbGVudCBmcmFjdGlvbiBwaWxsIHNob3duIGFib3ZlIHJpbSB3aGVuIENvbW1vbi1EZW5vbWluYXRvciBHcmlkIGlzIGFjdGl2ZVxuICAgIGNvbnN0IGVxdWl2QmFkZ2UgPSB0aGlzLmFkZC5jb250YWluZXIoMCwgLTI2MCk7XG4gICAgY29uc3QgZXF1aXZCZyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgZXF1aXZCZy5maWxsU3R5bGUoMHgxMzJiMWUsIDAuOTIpO1xuICAgIGVxdWl2QmcubGluZVN0eWxlKDEuNSwgMHg0ZGUzOWEsIDAuOTUpO1xuICAgIGVxdWl2QmcuZmlsbFJvdW5kZWRSZWN0KC0zMiwgLTEzLCA2NCwgMjYsIDgpO1xuICAgIGVxdWl2Qmcuc3Ryb2tlUm91bmRlZFJlY3QoLTMyLCAtMTMsIDY0LCAyNiwgOCk7XG4gICAgY29uc3QgZXF1aXZUZXh0ID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDAsICcnLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdWYXJlbGEgUm91bmQsIHNhbnMtc2VyaWYnLFxuICAgICAgICBmb250U2l6ZTogJzE0cHgnLFxuICAgICAgICBjb2xvcjogJyM4ZWZmYzgnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41LCAwLjUpO1xuICAgIGVxdWl2QmFkZ2UuYWRkKFtlcXVpdkJnLCBlcXVpdlRleHRdKTtcbiAgICBlcXVpdkJhZGdlLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgLy8gR2VuZXJvdXMgaW50ZXJhY3RpdmUgaGl0IHpvbmUgY292ZXJpbmcgY3lsaW5kZXIgKyBiYWRnZVxuICAgIGNvbnN0IGhpdFpvbmUgPSB0aGlzLmFkZFxuICAgICAgLnpvbmUoMCwgLTEyMCwgMTEwLCAyOTApXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KVxuICAgICAgLnNldEludGVyYWN0aXZlKHsgdXNlSGFuZEN1cnNvcjogdHJ1ZSB9KTtcblxuICAgIGNvbnRhaW5lci5hZGQoW1xuICAgICAgaGlnaGxpZ2h0R2Z4LFxuICAgICAgZ2xhc3NTcHJpdGUsXG4gICAgICBsaXF1aWRHZngsXG4gICAgICBiYWRnZUNvbnRhaW5lcixcbiAgICAgIGVxdWl2QmFkZ2UsXG4gICAgICBoaXRab25lLFxuICAgIF0pO1xuXG4gICAgLy8gUmlzaW5nIG1pY3JvLWJ1YmJsZXMgaW5zaWRlIHRoZSBlbGl4aXJcbiAgICBjb25zdCBidWJibGVzOiBCdWJibGVbXSA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgNjsgaSsrKSB7XG4gICAgICBidWJibGVzLnB1c2goe1xuICAgICAgICByeDogMC4xOCArIE1hdGgucmFuZG9tKCkgKiAwLjY0LFxuICAgICAgICByeTogTWF0aC5yYW5kb20oKSxcbiAgICAgICAgc3BlZWQ6IDAuMTggKyBNYXRoLnJhbmRvbSgpICogMC4yNSxcbiAgICAgICAgcmFkaXVzOiAxLjYgKyBNYXRoLnJhbmRvbSgpICogMi4yLFxuICAgICAgfSk7XG4gICAgfVxuXG4gICAgY29uc3QgZnY6IEZsYXNrVmlzdWFsID0ge1xuICAgICAgZGF0YSxcbiAgICAgIGNvbnRhaW5lcixcbiAgICAgIGdsYXNzU3ByaXRlLFxuICAgICAgbGlxdWlkR2Z4LFxuICAgICAgaGlnaGxpZ2h0R2Z4LFxuICAgICAgYmFkZ2VDb250YWluZXIsXG4gICAgICBiYWRnZU51bVRleHQsXG4gICAgICBiYWRnZURlblRleHQsXG4gICAgICBlcXVpdkJhZGdlLFxuICAgICAgZXF1aXZUZXh0LFxuICAgICAgaGl0Wm9uZSxcbiAgICAgIGJ1YmJsZXMsXG4gICAgICB0YXJnZXRYOiAwLFxuICAgICAgdGFyZ2V0WTogMCxcbiAgICAgIGN1cnJlbnRTY2FsZTogMSxcbiAgICAgIGlzRHJhZ2dpbmc6IGZhbHNlLFxuICAgICAgbWlzbWF0Y2hQdWxzZTogMCxcbiAgICB9O1xuXG4gICAgaGl0Wm9uZS5vbigncG9pbnRlcmRvd24nLCAocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpID0+IHtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiAhPT0gJ3BsYXlpbmcnIHx8IHRoaXMuaXNFdmFsdWF0aW5nKSByZXR1cm47XG4gICAgICB0aGlzLmF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICB0aGlzLmNsZWFyVGlsdCgpO1xuXG4gICAgICB0aGlzLmRyYWdnZWRGbGFzayA9IGZ2O1xuICAgICAgdGhpcy5kcmFnU3RhcnRQb2ludGVyID0geyB4OiBwb2ludGVyLngsIHk6IHBvaW50ZXIueSB9O1xuICAgICAgdGhpcy5kcmFnTW92ZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuaG92ZXJlZFNsb3QgPSBmdi5kYXRhLnNsb3RJbmRleDtcbiAgICAgIHRoaXMuZmxhc2tzTGF5ZXIuYnJpbmdUb1RvcChmdi5jb250YWluZXIpO1xuICAgIH0pO1xuXG4gICAgcmV0dXJuIGZ2O1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhclRpbHQoKTogdm9pZCB7XG4gICAgaWYgKHRoaXMuaXNUaWx0ZWQpIHtcbiAgICAgIHRoaXMuaXNUaWx0ZWQgPSBmYWxzZTtcbiAgICAgIHRoaXMuc2hlbGZUYXJnZXRBbmdsZSA9IDA7XG4gICAgICBmb3IgKGNvbnN0IGYgb2YgdGhpcy5mbGFza3MpIHtcbiAgICAgICAgZi5taXNtYXRjaFB1bHNlID0gMDtcbiAgICAgIH1cbiAgICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ2hpZGVIaW50Jyk7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlUG9pbnRlck1vdmUocG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5kcmFnZ2luZ0JlbmNobWFyaykge1xuICAgICAgY29uc3QgbG9jYWxZID0gcG9pbnRlci55IC0gdGhpcy5zaGVsZlBpdm90WTtcbiAgICAgIGNvbnN0IGJvdHRvbVkgPSB0aGlzLmdldExpcXVpZEJvdHRvbUxvY2FsWSgpO1xuICAgICAgY29uc3QgaGVpZ2h0ID0gdGhpcy5nZXRMaXF1aWRIZWlnaHRQeCgpO1xuICAgICAgY29uc3QgcmF3TGV2ZWwgPSAoYm90dG9tWSAtIGxvY2FsWSkgLyBoZWlnaHQ7XG4gICAgICB0aGlzLmJlbmNobWFya0xldmVsID0gUGhhc2VyLk1hdGguQ2xhbXAocmF3TGV2ZWwsIDAuMDUsIDAuOTUpO1xuICAgICAgdGhpcy5yZWRyYXdCZW5jaG1hcmsoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuZHJhZ2dlZEZsYXNrKSByZXR1cm47XG5cbiAgICBjb25zdCBkeCA9IHBvaW50ZXIueCAtIHRoaXMuZHJhZ1N0YXJ0UG9pbnRlci54O1xuICAgIGNvbnN0IGR5ID0gcG9pbnRlci55IC0gdGhpcy5kcmFnU3RhcnRQb2ludGVyLnk7XG4gICAgaWYgKCF0aGlzLmRyYWdNb3ZlZCAmJiBNYXRoLmh5cG90KGR4LCBkeSkgPiA4KSB7XG4gICAgICB0aGlzLmRyYWdNb3ZlZCA9IHRydWU7XG4gICAgICB0aGlzLmRyYWdnZWRGbGFzay5pc0RyYWdnaW5nID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2VsZWN0ZWRTbG90ID0gbnVsbDtcbiAgICAgIHRoaXMuYXVkaW8ucGxheVBpY2t1cCgpO1xuICAgIH1cblxuICAgIGlmICh0aGlzLmRyYWdNb3ZlZCkge1xuICAgICAgY29uc3QgbG9jYWxYID0gcG9pbnRlci54IC0gdGhpcy5zaGVsZkNlbnRlclg7XG4gICAgICBjb25zdCBjbGFtcGVkWCA9IFBoYXNlci5NYXRoLkNsYW1wKFxuICAgICAgICBsb2NhbFgsXG4gICAgICAgIC10aGlzLnNoZWxmV2lkdGggKiAwLjQ4LFxuICAgICAgICB0aGlzLnNoZWxmV2lkdGggKiAwLjQ4XG4gICAgICApO1xuICAgICAgdGhpcy5kcmFnZ2VkRmxhc2suY29udGFpbmVyLnggPSBjbGFtcGVkWDtcbiAgICAgIHRoaXMuZHJhZ2dlZEZsYXNrLmNvbnRhaW5lci55ID0gdGhpcy5zaGVsZlRvcExvY2FsWSAtIDE4O1xuXG4gICAgICAvLyBEZXRlcm1pbmUgbmVhcmVzdCBzbG90XG4gICAgICBsZXQgYmVzdFNsb3QgPSAwO1xuICAgICAgbGV0IGJlc3REaXN0ID0gSW5maW5pdHk7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuc2xvdFhzLmxlbmd0aDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGQgPSBNYXRoLmFicyhjbGFtcGVkWCAtIHRoaXMuc2xvdFhzW2ldKTtcbiAgICAgICAgaWYgKGQgPCBiZXN0RGlzdCkge1xuICAgICAgICAgIGJlc3REaXN0ID0gZDtcbiAgICAgICAgICBiZXN0U2xvdCA9IGk7XG4gICAgICAgIH1cbiAgICAgIH1cbiAgICAgIHRoaXMuaG92ZXJlZFNsb3QgPSBiZXN0U2xvdDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGhhbmRsZVBvaW50ZXJVcChfcG9pbnRlcjogUGhhc2VyLklucHV0LlBvaW50ZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5kcmFnZ2luZ0JlbmNobWFyaykge1xuICAgICAgdGhpcy5kcmFnZ2luZ0JlbmNobWFyayA9IGZhbHNlO1xuICAgICAgaWYgKE1hdGguYWJzKHRoaXMuYmVuY2htYXJrTGV2ZWwgLSAwLjUpIDwgMC4wNykge1xuICAgICAgICB0aGlzLmJlbmNobWFya0xldmVsID0gMC41O1xuICAgICAgICB0aGlzLmJlbmNobWFya1NuYXBGbGFzaCA9IDAuNDU7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVNuYXAoKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB9XG4gICAgICB0aGlzLnJlZHJhd0JlbmNobWFyaygpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBpZiAoIXRoaXMuZHJhZ2dlZEZsYXNrKSByZXR1cm47XG4gICAgY29uc3QgZnYgPSB0aGlzLmRyYWdnZWRGbGFzaztcbiAgICB0aGlzLmRyYWdnZWRGbGFzayA9IG51bGw7XG4gICAgZnYuaXNEcmFnZ2luZyA9IGZhbHNlO1xuXG4gICAgaWYgKHRoaXMuZHJhZ01vdmVkKSB7XG4gICAgICBjb25zdCB0YXJnZXRTbG90ID0gdGhpcy5ob3ZlcmVkU2xvdCA/PyBmdi5kYXRhLnNsb3RJbmRleDtcbiAgICAgIGlmICh0YXJnZXRTbG90ICE9PSBmdi5kYXRhLnNsb3RJbmRleCkge1xuICAgICAgICB0aGlzLnN3YXBTbG90cyhmdi5kYXRhLnNsb3RJbmRleCwgdGFyZ2V0U2xvdCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlQbGFjZSgpO1xuICAgICAgfVxuICAgIH0gZWxzZSB7XG4gICAgICAvLyBDbGljayAvIFRhcC10by1TZWxlY3QgJiBTd2FwXG4gICAgICBjb25zdCBjbGlja2VkU2xvdCA9IGZ2LmRhdGEuc2xvdEluZGV4O1xuICAgICAgaWYgKHRoaXMuc2VsZWN0ZWRTbG90ID09PSBudWxsKSB7XG4gICAgICAgIHRoaXMuc2VsZWN0ZWRTbG90ID0gY2xpY2tlZFNsb3Q7XG4gICAgICAgIHRoaXMuYXVkaW8ucGxheVBpY2t1cCgpO1xuICAgICAgfSBlbHNlIGlmICh0aGlzLnNlbGVjdGVkU2xvdCA9PT0gY2xpY2tlZFNsb3QpIHtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFNsb3QgPSBudWxsO1xuICAgICAgICB0aGlzLmF1ZGlvLnBsYXlDbGljaygpO1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgdGhpcy5zd2FwU2xvdHModGhpcy5zZWxlY3RlZFNsb3QsIGNsaWNrZWRTbG90KTtcbiAgICAgICAgdGhpcy5zZWxlY3RlZFNsb3QgPSBudWxsO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMuaG92ZXJlZFNsb3QgPSBudWxsO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwdWJsaWMgc3dhcFNsb3RzKHNsb3RBOiBudW1iZXIsIHNsb3RCOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAoc2xvdEEgPT09IHNsb3RCKSByZXR1cm47XG4gICAgY29uc3QgZkEgPSB0aGlzLmZsYXNrcy5maW5kKChmKSA9PiBmLmRhdGEuc2xvdEluZGV4ID09PSBzbG90QSk7XG4gICAgY29uc3QgZkIgPSB0aGlzLmZsYXNrcy5maW5kKChmKSA9PiBmLmRhdGEuc2xvdEluZGV4ID09PSBzbG90Qik7XG4gICAgaWYgKCFmQSB8fCAhZkIpIHJldHVybjtcblxuICAgIGZBLmRhdGEuc2xvdEluZGV4ID0gc2xvdEI7XG4gICAgZkIuZGF0YS5zbG90SW5kZXggPSBzbG90QTtcbiAgICBmQS50YXJnZXRYID0gdGhpcy5zbG90WHNbc2xvdEJdO1xuICAgIGZCLnRhcmdldFggPSB0aGlzLnNsb3RYc1tzbG90QV07XG5cbiAgICB0aGlzLmNsZWFyVGlsdCgpO1xuICAgIHRoaXMuYXVkaW8ucGxheVN3YXAoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHVibGljIHNvcnRGbGFza3NGb3JEZWJ1ZygpOiB2b2lkIHtcbiAgICBjb25zdCBzb3J0ZWQgPSBbLi4udGhpcy5mbGFza3NdLnNvcnQoXG4gICAgICAoYSwgYikgPT4gZnJhY1ZhbHVlKGEuZGF0YS5mcmFjdGlvbikgLSBmcmFjVmFsdWUoYi5kYXRhLmZyYWN0aW9uKVxuICAgICk7XG4gICAgc29ydGVkLmZvckVhY2goKGYsIGlkeCkgPT4ge1xuICAgICAgZi5kYXRhLnNsb3RJbmRleCA9IGlkeDtcbiAgICAgIGYudGFyZ2V0WCA9IHRoaXMuc2xvdFhzW2lkeF07XG4gICAgICBmLmNvbnRhaW5lci54ID0gZi50YXJnZXRYO1xuICAgIH0pO1xuICAgIHRoaXMuY2xlYXJUaWx0KCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0T3JkZXJlZEZsYXNrcygpOiBGbGFza1Zpc3VhbFtdIHtcbiAgICByZXR1cm4gWy4uLnRoaXMuZmxhc2tzXS5zb3J0KChhLCBiKSA9PiBhLmRhdGEuc2xvdEluZGV4IC0gYi5kYXRhLnNsb3RJbmRleCk7XG4gIH1cblxuICBwdWJsaWMgY2hlY2tPcmRlcigpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdwbGF5aW5nJyB8fCB0aGlzLmlzRXZhbHVhdGluZykgcmV0dXJuO1xuICAgIHRoaXMuYXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICB0aGlzLnNlbGVjdGVkU2xvdCA9IG51bGw7XG4gICAgdGhpcy5hdHRlbXB0c1RoaXNSb3VuZCsrO1xuXG4gICAgY29uc3Qgb3JkZXJlZCA9IHRoaXMuZ2V0T3JkZXJlZEZsYXNrcygpO1xuICAgIGNvbnN0IGZyYWNzID0gb3JkZXJlZC5tYXAoKGYpID0+IGYuZGF0YS5mcmFjdGlvbik7XG5cbiAgICBpZiAoaXNTb3J0ZWRBc2NlbmRpbmcoZnJhY3MpKSB7XG4gICAgICB0aGlzLnRyaWdnZXJCbG9vbVN1Y2Nlc3Mob3JkZXJlZCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGNvbnN0IG1pc21hdGNoID0gZmluZEZpcnN0TWlzbWF0Y2goZnJhY3MpO1xuICAgICAgaWYgKG1pc21hdGNoKSB7XG4gICAgICAgIHRoaXMudHJpZ2dlclNoZWxmVGlsdChvcmRlcmVkLCBtaXNtYXRjaCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB0cmlnZ2VyQmxvb21TdWNjZXNzKG9yZGVyZWQ6IEZsYXNrVmlzdWFsW10pOiB2b2lkIHtcbiAgICB0aGlzLmlzRXZhbHVhdGluZyA9IHRydWU7XG4gICAgdGhpcy5pc1RpbHRlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2hlbGZUYXJnZXRBbmdsZSA9IDA7XG4gICAgdGhpcy51cGRhdGVFcXVpdkJhZGdlcygpO1xuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ2hpZGVIaW50Jyk7XG5cbiAgICB0aGlzLnN0cmVhaysrO1xuICAgIGNvbnN0IGJvbnVzID0gdGhpcy5hdHRlbXB0c1RoaXNSb3VuZCA9PT0gMSA/IDUwIDogMDtcbiAgICBjb25zdCBnYWluZWQgPSAxMDAgKyBib251cyArIE1hdGgubWluKHRoaXMuc3RyZWFrICogMTAsIDUwKTtcbiAgICB0aGlzLnNjb3JlICs9IGdhaW5lZDtcbiAgICB0aGlzLmJsb29tcyArPSBvcmRlcmVkLmxlbmd0aDtcbiAgICB0aGlzLmJvdGFuaXN0Q2hlZXJUaW1lciA9IDEuNjtcblxuICAgIHRoaXMuYXVkaW8ucGxheUJsb29tKCk7XG4gICAgaWYgKHR5cGVvZiBuYXZpZ2F0b3IgIT09ICd1bmRlZmluZWQnICYmICd2aWJyYXRlJyBpbiBuYXZpZ2F0b3IpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIG5hdmlnYXRvci52aWJyYXRlPy4oWzE1LCAzMCwgMjBdKTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBJZ25vcmUgb24gdW5zdXBwb3J0ZWQgYnJvd3NlcnNcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyBHb2xkZW4gZHVzdCBwb3AgYXQgZXZlcnkgZmxhc2sgYmFzZSArIHJpc2luZyBiaW9sdW1pbmVzY2VudCBzcG9yZXNcbiAgICBjb25zdCBiYXNlWVdvcmxkID0gdGhpcy5zaGVsZlBpdm90WSArIHRoaXMuc2hlbGZUb3BMb2NhbFk7XG4gICAgb3JkZXJlZC5mb3JFYWNoKChmdiwgaWR4KSA9PiB7XG4gICAgICBjb25zdCB3eCA9IHRoaXMuc2hlbGZDZW50ZXJYICsgZnYudGFyZ2V0WDtcbiAgICAgIC8vIEdvbGRlbiBkdXN0IGJ1cnN0IGFyb3VuZCBiYXNlXG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IDE2OyBpKyspIHtcbiAgICAgICAgY29uc3QgYW5nID0gKE1hdGguUEkgKiAyICogaSkgLyAxNiArIE1hdGgucmFuZG9tKCkgKiAwLjM7XG4gICAgICAgIGNvbnN0IHNwZCA9IDQwICsgTWF0aC5yYW5kb20oKSAqIDk1O1xuICAgICAgICB0aGlzLmR1c3RQYXJ0aWNsZXMucHVzaCh7XG4gICAgICAgICAgeDogd3ggKyAoTWF0aC5yYW5kb20oKSAtIDAuNSkgKiAyOCxcbiAgICAgICAgICB5OiBiYXNlWVdvcmxkIC0gNixcbiAgICAgICAgICB2eDogTWF0aC5jb3MoYW5nKSAqIHNwZCxcbiAgICAgICAgICB2eTogTWF0aC5zaW4oYW5nKSAqIHNwZCAqIDAuNTUgLSAzNSxcbiAgICAgICAgICBsaWZlOiAwLFxuICAgICAgICAgIG1heExpZmU6IDAuNTUgKyBNYXRoLnJhbmRvbSgpICogMC40LFxuICAgICAgICAgIHJhZGl1czogMi41ICsgTWF0aC5yYW5kb20oKSAqIDMuNSxcbiAgICAgICAgICBjb2xvcjogaSAlIDIgPT09IDAgPyAweGZmZTQ4NCA6IDB4NmZmNWIzLFxuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIC8vIFJpc2luZyBzcG9yZXMgdG93YXJkIGJsb29tIGZsb3dlclxuICAgICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxMDsgaSsrKSB7XG4gICAgICAgIHRoaXMuZHVzdFBhcnRpY2xlcy5wdXNoKHtcbiAgICAgICAgICB4OiB3eCArIChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDM0LFxuICAgICAgICAgIHk6IGJhc2VZV29ybGQgLSA2MCAtIE1hdGgucmFuZG9tKCkgKiAxMTAsXG4gICAgICAgICAgdng6IChNYXRoLnJhbmRvbSgpIC0gMC41KSAqIDI0LFxuICAgICAgICAgIHZ5OiAtODUgLSBNYXRoLnJhbmRvbSgpICogNzUsXG4gICAgICAgICAgbGlmZTogMCxcbiAgICAgICAgICBtYXhMaWZlOiAwLjkgKyBNYXRoLnJhbmRvbSgpICogMC42LFxuICAgICAgICAgIHJhZGl1czogMiArIE1hdGgucmFuZG9tKCkgKiAzLFxuICAgICAgICAgIGNvbG9yOiBmdi5kYXRhLmNvbG9yLmdsb3dIZXgsXG4gICAgICAgIH0pO1xuICAgICAgfVxuXG4gICAgICAvLyBTcHJvdXQgcmFyZSBsdW1pbm91cyBmbG93ZXIgYWJvdmUgZWFjaCBmbGFza1xuICAgICAgY29uc3QgZmxvd2VyRnJhbWUgPSAodGhpcy5yb3VuZCArIGlkeCkgJSA0O1xuICAgICAgY29uc3QgZmxvd2VyWSA9IE1hdGgubWF4KFxuICAgICAgICAxMTgsXG4gICAgICAgIHRoaXMuc2hlbGZQaXZvdFkgKyB0aGlzLmdldExpcXVpZFRvcExvY2FsWSgpIC0gNTZcbiAgICAgICk7XG4gICAgICBjb25zdCBmbG93ZXJTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuZmxhc2tTY2FsZSAqIDAuODYsIDAuMjgsIDAuNTIpO1xuICAgICAgY29uc3QgZmxvd2VyID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHd4LCBmbG93ZXJZLCAnYmxvb21fZmxvd2VycycsIGZsb3dlckZyYW1lKVxuICAgICAgICAuc2V0T3JpZ2luKDAuNSwgMC44NSlcbiAgICAgICAgLnNldFNjYWxlKDAuMDEpO1xuICAgICAgdGhpcy5ibG9vbUNvbnRhaW5lci5hZGQoZmxvd2VyKTtcbiAgICAgIHRoaXMuYmxvb21TcHJpdGVzLnB1c2goZmxvd2VyKTtcblxuICAgICAgdGhpcy50d2VlbnMuYWRkKHtcbiAgICAgICAgdGFyZ2V0czogZmxvd2VyLFxuICAgICAgICBzY2FsZVg6IGZsb3dlclNjYWxlLFxuICAgICAgICBzY2FsZVk6IGZsb3dlclNjYWxlLFxuICAgICAgICBkdXJhdGlvbjogNDYwLFxuICAgICAgICBkZWxheTogaWR4ICogNzAsXG4gICAgICAgIGVhc2U6ICdCYWNrLmVhc2VPdXQnLFxuICAgICAgfSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdibG9vbVN1Y2Nlc3MnLCB7XG4gICAgICByb3VuZDogdGhpcy5yb3VuZCxcbiAgICAgIGdhaW5lZCxcbiAgICAgIGJsb29tc0FkZGVkOiBvcmRlcmVkLmxlbmd0aCxcbiAgICB9KTtcblxuICAgIHRoaXMubmV4dFJvdW5kVGltZXIgPSAyLjE7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgdHJpZ2dlclNoZWxmVGlsdChcbiAgICBvcmRlcmVkOiBGbGFza1Zpc3VhbFtdLFxuICAgIG1pc21hdGNoOiBNaXNtYXRjaEluZm9cbiAgKTogdm9pZCB7XG4gICAgdGhpcy5pc1RpbHRlZCA9IHRydWU7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIC8vIFRpbHQgdG93YXJkIHRoZSBoZWF2aWVyIChsZWZ0KSBtaXNwbGFjZWQgZmxhc2tcbiAgICBjb25zdCBsZWZ0U2lkZSA9IG1pc21hdGNoLmxlZnRJbmRleCA8IG9yZGVyZWQubGVuZ3RoIC8gMjtcbiAgICB0aGlzLnNoZWxmVGFyZ2V0QW5nbGUgPSBsZWZ0U2lkZSA/IC0wLjA3NSA6IDAuMDc1O1xuICAgIHRoaXMuc2hlbGZBbmdsZVZlbCA9IGxlZnRTaWRlID8gLTAuMzUgOiAwLjM1O1xuXG4gICAgb3JkZXJlZFttaXNtYXRjaC5sZWZ0SW5kZXhdLm1pc21hdGNoUHVsc2UgPSAxLjA7XG4gICAgb3JkZXJlZFttaXNtYXRjaC5yaWdodEluZGV4XS5taXNtYXRjaFB1bHNlID0gMS4wO1xuXG4gICAgdGhpcy5hdWRpby5wbGF5VGlsdCgpO1xuICAgIGlmICh0eXBlb2YgbmF2aWdhdG9yICE9PSAndW5kZWZpbmVkJyAmJiAndmlicmF0ZScgaW4gbmF2aWdhdG9yKSB7XG4gICAgICB0cnkge1xuICAgICAgICBuYXZpZ2F0b3IudmlicmF0ZT8uKDI1KTtcbiAgICAgIH0gY2F0Y2gge1xuICAgICAgICAvLyBJZ25vcmVcbiAgICAgIH1cbiAgICB9XG5cbiAgICB0aGlzLmV2ZW50c0J1cy5lbWl0KCdtaXNtYXRjaCcsIG1pc21hdGNoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBnZXRMaXF1aWRCb3R0b21Mb2NhbFkoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gKFxuICAgICAgdGhpcy5zaGVsZlRvcExvY2FsWSAtXG4gICAgICAoRkxBU0tfVEVYX0ggLSBGTEFTS19JTk5FUl9CT1RUT00pICogdGhpcy5mbGFza1NjYWxlXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0TGlxdWlkVG9wTG9jYWxZKCk6IG51bWJlciB7XG4gICAgcmV0dXJuIChcbiAgICAgIHRoaXMuc2hlbGZUb3BMb2NhbFkgLSAoRkxBU0tfVEVYX0ggLSBGTEFTS19JTk5FUl9UT1ApICogdGhpcy5mbGFza1NjYWxlXG4gICAgKTtcbiAgfVxuXG4gIHByaXZhdGUgZ2V0TGlxdWlkSGVpZ2h0UHgoKTogbnVtYmVyIHtcbiAgICByZXR1cm4gRkxBU0tfSU5ORVJfSCAqIHRoaXMuZmxhc2tTY2FsZTtcbiAgfVxuXG4gIHByaXZhdGUgY29tcHV0ZVNsb3RQb3NpdGlvbnMoKTogdm9pZCB7XG4gICAgY29uc3QgY291bnQgPSBNYXRoLm1heCgxLCB0aGlzLmZsYXNrcy5sZW5ndGgpO1xuICAgIGNvbnN0IHVzYWJsZVcgPSB0aGlzLnNoZWxmV2lkdGggKiAwLjc4O1xuICAgIGNvbnN0IHNwYWNpbmcgPSBjb3VudCA+IDEgPyBNYXRoLm1pbigxMzYsIHVzYWJsZVcgLyBjb3VudCkgOiAwO1xuICAgIGNvbnN0IHRvdGFsU3BhbiA9IHNwYWNpbmcgKiAoY291bnQgLSAxKTtcbiAgICB0aGlzLnNsb3RYcyA9IFtdO1xuICAgIGZvciAobGV0IGkgPSAwOyBpIDwgY291bnQ7IGkrKykge1xuICAgICAgdGhpcy5zbG90WHMucHVzaCgtdG90YWxTcGFuIC8gMiArIGkgKiBzcGFjaW5nKTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIGxheW91dFNjZW5lKHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IE1hdGgubWF4KDMyMCwgdyk7XG4gICAgdGhpcy52aWV3SCA9IE1hdGgubWF4KDI4MCwgaCk7XG5cbiAgICAvLyBDb3Zlci1zY2FsZSBiYWNrZ3JvdW5kXG4gICAgY29uc3QgYmdTY2FsZSA9IE1hdGgubWF4KHRoaXMudmlld1cgLyAyMDQ4LCB0aGlzLnZpZXdIIC8gMTAyNCk7XG4gICAgdGhpcy5iZ1Nwcml0ZS5zZXRQb3NpdGlvbih0aGlzLnZpZXdXIC8gMiwgdGhpcy52aWV3SCAvIDIpLnNldFNjYWxlKGJnU2NhbGUpO1xuXG4gICAgLy8gU3VidGxlIGRhcmsgZ3JhZGllbnQgZWRnZXMgZm9yIEhVRCBjb250cmFzdFxuICAgIHRoaXMudmlnbmV0dGVHZnguY2xlYXIoKTtcbiAgICB0aGlzLnZpZ25ldHRlR2Z4LmZpbGxHcmFkaWVudFN0eWxlKFxuICAgICAgMHgwYjEyMGMsXG4gICAgICAweDBiMTIwYyxcbiAgICAgIDB4MGIxMjBjLFxuICAgICAgMHgwYjEyMGMsXG4gICAgICAwLjU1LFxuICAgICAgMC41NSxcbiAgICAgIDAsXG4gICAgICAwXG4gICAgKTtcbiAgICB0aGlzLnZpZ25ldHRlR2Z4LmZpbGxSZWN0KDAsIDAsIHRoaXMudmlld1csIE1hdGgubWluKDExMCwgdGhpcy52aWV3SCAqIDAuMTgpKTtcbiAgICB0aGlzLnZpZ25ldHRlR2Z4LmZpbGxHcmFkaWVudFN0eWxlKFxuICAgICAgMHgwYjEyMGMsXG4gICAgICAweDBiMTIwYyxcbiAgICAgIDB4MGIxMjBjLFxuICAgICAgMHgwYjEyMGMsXG4gICAgICAwLFxuICAgICAgMCxcbiAgICAgIDAuNjIsXG4gICAgICAwLjYyXG4gICAgKTtcbiAgICB0aGlzLnZpZ25ldHRlR2Z4LmZpbGxSZWN0KFxuICAgICAgMCxcbiAgICAgIHRoaXMudmlld0ggLSBNYXRoLm1pbigxMDAsIHRoaXMudmlld0ggKiAwLjE2KSxcbiAgICAgIHRoaXMudmlld1csXG4gICAgICBNYXRoLm1pbigxMDAsIHRoaXMudmlld0ggKiAwLjE2KVxuICAgICk7XG5cbiAgICBjb25zdCBjb21wYWN0ID0gdGhpcy52aWV3SCA8IDQ4MCB8fCB0aGlzLnZpZXdXIDwgNzYwO1xuICAgIGNvbnN0IHNob3dCb3RhbmlzdCA9IHRoaXMudmlld1cgPj0gNjIwO1xuXG4gICAgLy8gU2hlbGYgc2l6ZSBhbmQgcG9zaXRpb25cbiAgICB0aGlzLnNoZWxmV2lkdGggPSBNYXRoLm1pbihcbiAgICAgIHRoaXMudmlld1cgKiAoc2hvd0JvdGFuaXN0ID8gMC43MiA6IDAuOSksXG4gICAgICA3NjBcbiAgICApO1xuICAgIHRoaXMuc2hlbGZDZW50ZXJYID0gc2hvd0JvdGFuaXN0XG4gICAgICA/IE1hdGgubWF4KHRoaXMudmlld1cgKiAwLjU1LCB0aGlzLnNoZWxmV2lkdGggKiAwLjUgKyAxNDUpXG4gICAgICA6IHRoaXMudmlld1cgKiAwLjU7XG4gICAgLy8gQ2xhbXAgc28gcmlnaHQgc2lkZSBuZXZlciBjbGlwc1xuICAgIHRoaXMuc2hlbGZDZW50ZXJYID0gTWF0aC5taW4oXG4gICAgICB0aGlzLnNoZWxmQ2VudGVyWCxcbiAgICAgIHRoaXMudmlld1cgLSB0aGlzLnNoZWxmV2lkdGggKiAwLjUgLSAyNFxuICAgICk7XG4gICAgdGhpcy5zaGVsZlBpdm90WSA9IHRoaXMudmlld0ggKiAoY29tcGFjdCA/IDAuNzcgOiAwLjc5KTtcblxuICAgIGNvbnN0IHNoZWxmU2NhbGVYID0gdGhpcy5zaGVsZldpZHRoIC8gNTA0O1xuICAgIGNvbnN0IHNoZWxmU2NhbGVZID0gUGhhc2VyLk1hdGguQ2xhbXAoc2hlbGZTY2FsZVggKiAwLjcyLCAwLjQyLCAwLjgyKTtcbiAgICB0aGlzLnNoZWxmU3ByaXRlLnNldFNjYWxlKHNoZWxmU2NhbGVYLCBzaGVsZlNjYWxlWSk7XG4gICAgdGhpcy5zaGVsZlRvcExvY2FsWSA9IC0xOCAqIHNoZWxmU2NhbGVZO1xuICAgIHRoaXMuc2hlbGZDb250YWluZXIuc2V0UG9zaXRpb24odGhpcy5zaGVsZkNlbnRlclgsIHRoaXMuc2hlbGZQaXZvdFkpO1xuXG4gICAgLy8gRGlyZWN0aW9uIGxhYmVscyBhbG9uZyB0aGUgZnJvbnQgZWRnZSBvZiBzaGVsZlxuICAgIGNvbnN0IGxhYmVsWSA9IDggKiBzaGVsZlNjYWxlWTtcbiAgICB0aGlzLmxlYXN0TGFiZWxcbiAgICAgIC5zZXRQb3NpdGlvbigtdGhpcy5zaGVsZldpZHRoICogMC40MywgbGFiZWxZKVxuICAgICAgLnNldEZvbnRTaXplKGNvbXBhY3QgPyAnMTFweCcgOiAnMTNweCcpO1xuICAgIHRoaXMuZ3JlYXRlc3RMYWJlbFxuICAgICAgLnNldFBvc2l0aW9uKHRoaXMuc2hlbGZXaWR0aCAqIDAuNDMsIGxhYmVsWSlcbiAgICAgIC5zZXRGb250U2l6ZShjb21wYWN0ID8gJzExcHgnIDogJzEzcHgnKTtcblxuICAgIHRoaXMuc2hlbGZEZWNvckdmeC5jbGVhcigpO1xuICAgIHRoaXMuc2hlbGZEZWNvckdmeC5saW5lU3R5bGUoMiwgMHhmNGNjNmMsIDAuNDUpO1xuICAgIHRoaXMuc2hlbGZEZWNvckdmeC5saW5lQmV0d2VlbihcbiAgICAgIC10aGlzLnNoZWxmV2lkdGggKiAwLjI4LFxuICAgICAgbGFiZWxZLFxuICAgICAgdGhpcy5zaGVsZldpZHRoICogMC4yOCxcbiAgICAgIGxhYmVsWVxuICAgICk7XG4gICAgLy8gQXJyb3doZWFkIHBvaW50aW5nIHJpZ2h0XG4gICAgdGhpcy5zaGVsZkRlY29yR2Z4LmZpbGxTdHlsZSgweDZmZjViMywgMC43NSk7XG4gICAgdGhpcy5zaGVsZkRlY29yR2Z4LmZpbGxUcmlhbmdsZShcbiAgICAgIHRoaXMuc2hlbGZXaWR0aCAqIDAuMjggKyA4LFxuICAgICAgbGFiZWxZLFxuICAgICAgdGhpcy5zaGVsZldpZHRoICogMC4yOCAtIDIsXG4gICAgICBsYWJlbFkgLSA0LFxuICAgICAgdGhpcy5zaGVsZldpZHRoICogMC4yOCAtIDIsXG4gICAgICBsYWJlbFkgKyA0XG4gICAgKTtcblxuICAgIC8vIEJvdGFuaXN0IHN0YW5kaW5nIHRvIHRoZSBsZWZ0IG9mIHRoZSBzaGVsZlxuICAgIHRoaXMuYm90YW5pc3RTcHJpdGUuc2V0VmlzaWJsZShzaG93Qm90YW5pc3QpO1xuICAgIGlmIChzaG93Qm90YW5pc3QpIHtcbiAgICAgIGNvbnN0IHRhcmdldEJvdGFuaXN0SCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMudmlld0ggKiAwLjQ2LCAxNzUsIDM0MCk7XG4gICAgICB0aGlzLmJvdGFuaXN0QmFzZVNjYWxlID0gdGFyZ2V0Qm90YW5pc3RIIC8gNTEyO1xuICAgICAgY29uc3QgYnggPSBNYXRoLm1heChcbiAgICAgICAgNjgsXG4gICAgICAgIHRoaXMuc2hlbGZDZW50ZXJYIC0gdGhpcy5zaGVsZldpZHRoICogMC41IC0gNTIgKiB0aGlzLmJvdGFuaXN0QmFzZVNjYWxlXG4gICAgICApO1xuICAgICAgdGhpcy5ib3RhbmlzdEJhc2VZID0gTWF0aC5taW4odGhpcy52aWV3SCAtIDY0LCB0aGlzLnNoZWxmUGl2b3RZICsgNTYpO1xuICAgICAgdGhpcy5ib3RhbmlzdFNwcml0ZVxuICAgICAgICAuc2V0UG9zaXRpb24oYngsIHRoaXMuYm90YW5pc3RCYXNlWSlcbiAgICAgICAgLnNldFNjYWxlKHRoaXMuYm90YW5pc3RCYXNlU2NhbGUpO1xuICAgIH1cblxuICAgIC8vIEZsYXNrIHNjYWxlIGZpdHMgY2xlYW5seSBiZXR3ZWVuIHRvcCBIVUQgYW5kIHdvb2RlbiBzaGVsZlxuICAgIGNvbnN0IG1heEZsYXNrSCA9IE1hdGgubWluKFxuICAgICAgdGhpcy5zaGVsZlBpdm90WSAtIChjb21wYWN0ID8gOTIgOiAxNTUpLFxuICAgICAgY29tcGFjdCA/IDIxMCA6IDMwMFxuICAgICk7XG4gICAgY29uc3QgbWF4Rmxhc2tCeVdpZHRoID1cbiAgICAgICh0aGlzLnNoZWxmV2lkdGggKiAwLjc2KSAvIE1hdGgubWF4KDMsIHRoaXMuZmxhc2tzLmxlbmd0aCkgLyAxNDU7XG4gICAgdGhpcy5mbGFza1NjYWxlID0gUGhhc2VyLk1hdGguQ2xhbXAoXG4gICAgICBNYXRoLm1pbihtYXhGbGFza0ggLyBGTEFTS19URVhfSCwgbWF4Rmxhc2tCeVdpZHRoKSxcbiAgICAgIDAuMzQsXG4gICAgICAwLjYyXG4gICAgKTtcblxuICAgIHRoaXMuY29tcHV0ZVNsb3RQb3NpdGlvbnMoKTtcbiAgICBmb3IgKGNvbnN0IGZ2IG9mIHRoaXMuZmxhc2tzKSB7XG4gICAgICBmdi5nbGFzc1Nwcml0ZS5zZXRTY2FsZSh0aGlzLmZsYXNrU2NhbGUpO1xuICAgICAgY29uc3QgYmFkZ2VTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMuZmxhc2tTY2FsZSAvIDAuNTIsIDAuNzQsIDEuMDUpO1xuICAgICAgZnYuYmFkZ2VDb250YWluZXJcbiAgICAgICAgLnNldFBvc2l0aW9uKDAsIDE0ICogYmFkZ2VTY2FsZSlcbiAgICAgICAgLnNldFNjYWxlKGJhZGdlU2NhbGUpO1xuICAgICAgZnYuZXF1aXZCYWRnZVxuICAgICAgICAuc2V0UG9zaXRpb24oMCwgLUZMQVNLX1RFWF9IICogdGhpcy5mbGFza1NjYWxlIC0gMTYpXG4gICAgICAgIC5zZXRTY2FsZShQaGFzZXIuTWF0aC5DbGFtcChiYWRnZVNjYWxlLCAwLjc4LCAxLjApKTtcbiAgICAgIGZ2LmhpdFpvbmUuc2V0UG9zaXRpb24oMCwgLUZMQVNLX1RFWF9IICogdGhpcy5mbGFza1NjYWxlICogMC40Nik7XG4gICAgICBmdi5oaXRab25lLnNldFNpemUoXG4gICAgICAgIE1hdGgubWF4KDgyLCAxNjUgKiB0aGlzLmZsYXNrU2NhbGUgKyAxOCksXG4gICAgICAgIEZMQVNLX1RFWF9IICogdGhpcy5mbGFza1NjYWxlICsgNTRcbiAgICAgICk7XG4gICAgICBmdi50YXJnZXRYID0gdGhpcy5zbG90WHNbZnYuZGF0YS5zbG90SW5kZXhdO1xuICAgICAgZnYudGFyZ2V0WSA9IHRoaXMuc2hlbGZUb3BMb2NhbFk7XG4gICAgICBpZiAoIWZ2LmlzRHJhZ2dpbmcpIHtcbiAgICAgICAgZnYuY29udGFpbmVyLnNldFBvc2l0aW9uKGZ2LnRhcmdldFgsIGZ2LnRhcmdldFkpO1xuICAgICAgfVxuICAgIH1cblxuICAgIHRoaXMucmVkcmF3R3JpZCgpO1xuICAgIHRoaXMucmVkcmF3QmVuY2htYXJrKCk7XG4gIH1cblxuICBwcml2YXRlIHVwZGF0ZUVxdWl2QmFkZ2VzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgZnYgb2YgdGhpcy5mbGFza3MpIHtcbiAgICAgIGNvbnN0IGYgPSBmdi5kYXRhLmZyYWN0aW9uO1xuICAgICAgaWYgKCF0aGlzLmlzRXZhbHVhdGluZyAmJiB0aGlzLmdyaWRPbiAmJiB0aGlzLmdyaWREZW5vbWluYXRvciAlIGYuZGVuID09PSAwKSB7XG4gICAgICAgIGNvbnN0IHNjYWxlZE51bSA9IGYubnVtICogKHRoaXMuZ3JpZERlbm9taW5hdG9yIC8gZi5kZW4pO1xuICAgICAgICBmdi5lcXVpdlRleHQuc2V0VGV4dChgJHtzY2FsZWROdW19LyR7dGhpcy5ncmlkRGVub21pbmF0b3J9YCk7XG4gICAgICAgIGZ2LmVxdWl2QmFkZ2Uuc2V0VmlzaWJsZSh0cnVlKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGZ2LmVxdWl2QmFkZ2Uuc2V0VmlzaWJsZShmYWxzZSk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdHcmlkKCk6IHZvaWQge1xuICAgIHRoaXMuZ3JpZEdmeC5jbGVhcigpO1xuICAgIGZvciAoY29uc3QgdCBvZiB0aGlzLmdyaWRMYWJlbFRleHRzKSB7XG4gICAgICB0LmRlc3Ryb3koKTtcbiAgICB9XG4gICAgdGhpcy5ncmlkTGFiZWxUZXh0cyA9IFtdO1xuXG4gICAgaWYgKCF0aGlzLmdyaWRPbikgcmV0dXJuO1xuXG4gICAgY29uc3QgYm90dG9tWSA9IHRoaXMuZ2V0TGlxdWlkQm90dG9tTG9jYWxZKCk7XG4gICAgY29uc3QgdG9wWSA9IHRoaXMuZ2V0TGlxdWlkVG9wTG9jYWxZKCk7XG4gICAgY29uc3QgaCA9IGJvdHRvbVkgLSB0b3BZO1xuICAgIGNvbnN0IGhhbGZXID0gdGhpcy5zaGVsZldpZHRoICogMC40NDtcbiAgICBjb25zdCBkZW4gPSB0aGlzLmdyaWREZW5vbWluYXRvcjtcblxuICAgIC8vIFRyYW5zbHVjZW50IGVtZXJhbGQtdGludGVkIGdsYXNzIGJhY2tkcm9wIHBhbmVsXG4gICAgdGhpcy5ncmlkR2Z4LmZpbGxTdHlsZSgweDBmMmUyMiwgMC4xNik7XG4gICAgdGhpcy5ncmlkR2Z4LmZpbGxSb3VuZGVkUmVjdCgtaGFsZlcsIHRvcFkgLSA0LCBoYWxmVyAqIDIsIGggKyA4LCA4KTtcbiAgICB0aGlzLmdyaWRHZngubGluZVN0eWxlKDEuNSwgMHg0ZGUzOWEsIDAuNSk7XG4gICAgdGhpcy5ncmlkR2Z4LnN0cm9rZVJvdW5kZWRSZWN0KC1oYWxmVywgdG9wWSAtIDQsIGhhbGZXICogMiwgaCArIDgsIDgpO1xuXG4gICAgLy8gRHJhdyBob3Jpem9udGFsIGRpdmlzaW9uIGxpbmVzIGZvciBlYWNoIDEvZGVuIHN0ZXBcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8PSBkZW47IGkrKykge1xuICAgICAgY29uc3QgeSA9IGJvdHRvbVkgLSAoaSAvIGRlbikgKiBoO1xuICAgICAgY29uc3QgaXNIYWxmID0gZGVuICUgMiA9PT0gMCAmJiBpID09PSBkZW4gLyAyO1xuICAgICAgY29uc3QgaXNFZGdlID0gaSA9PT0gMCB8fCBpID09PSBkZW47XG4gICAgICB0aGlzLmdyaWRHZngubGluZVN0eWxlKFxuICAgICAgICBpc0hhbGYgPyAyIDogaXNFZGdlID8gMS41IDogMSxcbiAgICAgICAgaXNIYWxmID8gMHhmZmU0ODQgOiAweDZmZjViMyxcbiAgICAgICAgaXNIYWxmID8gMC44NSA6IGlzRWRnZSA/IDAuNzUgOiAwLjQ4XG4gICAgICApO1xuICAgICAgdGhpcy5ncmlkR2Z4LmxpbmVCZXR3ZWVuKC1oYWxmVywgeSwgaGFsZlcsIHkpO1xuXG4gICAgICAvLyBTaG93IGNyaXNwIHVuaXQgbGFiZWxzIG9uIHRoZSBsZWZ0IG1hcmdpbiB3aXRob3V0IGNyb3dkaW5nXG4gICAgICBjb25zdCBzdGVwTGFiZWwgPSBkZW4gPD0gOCA/IDEgOiBkZW4gPD0gMTIgPyAyIDogNDtcbiAgICAgIGlmIChpICUgc3RlcExhYmVsID09PSAwIHx8IGlzSGFsZiB8fCBpc0VkZ2UpIHtcbiAgICAgICAgY29uc3QgbGJsID0gdGhpcy5hZGRcbiAgICAgICAgICAudGV4dCgtaGFsZlcgLSA2LCB5LCBgJHtpfS8ke2Rlbn1gLCB7XG4gICAgICAgICAgICBmb250RmFtaWx5OiAnVmFyZWxhIFJvdW5kLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgICAgIGZvbnRTaXplOiAnMTJweCcsXG4gICAgICAgICAgICBjb2xvcjogaXNIYWxmID8gJyNmZmU0ODQnIDogJyM5NmY3YzknLFxuICAgICAgICAgICAgc3Ryb2tlOiAnIzBkMWExMicsXG4gICAgICAgICAgICBzdHJva2VUaGlja25lc3M6IDMsXG4gICAgICAgICAgfSlcbiAgICAgICAgICAuc2V0T3JpZ2luKDEsIDAuNSk7XG4gICAgICAgIHRoaXMuZ3JpZENvbnRhaW5lci5hZGQobGJsKTtcbiAgICAgICAgdGhpcy5ncmlkTGFiZWxUZXh0cy5wdXNoKGxibCk7XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSByZWRyYXdCZW5jaG1hcmsoKTogdm9pZCB7XG4gICAgdGhpcy5iZW5jaG1hcmtHZnguY2xlYXIoKTtcbiAgICBpZiAoIXRoaXMuYmVuY2htYXJrT24pIHJldHVybjtcblxuICAgIGNvbnN0IGJvdHRvbVkgPSB0aGlzLmdldExpcXVpZEJvdHRvbUxvY2FsWSgpO1xuICAgIGNvbnN0IGggPSB0aGlzLmdldExpcXVpZEhlaWdodFB4KCk7XG4gICAgY29uc3QgeSA9IGJvdHRvbVkgLSB0aGlzLmJlbmNobWFya0xldmVsICogaDtcbiAgICBjb25zdCBoYWxmVyA9IHRoaXMuc2hlbGZXaWR0aCAqIDAuNDU7XG4gICAgY29uc3QgaXNIYWxmID0gTWF0aC5hYnModGhpcy5iZW5jaG1hcmtMZXZlbCAtIDAuNSkgPCAwLjAxNTtcblxuICAgIC8vIE91dGVyIGx1bWlub3VzIGdsb3cgYmVhbVxuICAgIHRoaXMuYmVuY2htYXJrR2Z4LmxpbmVTdHlsZShcbiAgICAgIGlzSGFsZiA/IDcgOiA1LFxuICAgICAgaXNIYWxmID8gMHhmZmUwN2EgOiAweDczZjJmZixcbiAgICAgIDAuMjYgKyB0aGlzLmJlbmNobWFya1NuYXBGbGFzaCAqIDAuNVxuICAgICk7XG4gICAgdGhpcy5iZW5jaG1hcmtHZngubGluZUJldHdlZW4oLWhhbGZXLCB5LCBoYWxmVywgeSk7XG5cbiAgICAvLyBDcmlzcCBicmlnaHQgY2VudGVyIGxpbmVcbiAgICB0aGlzLmJlbmNobWFya0dmeC5saW5lU3R5bGUoXG4gICAgICAyLjUsXG4gICAgICBpc0hhbGYgPyAweGZmZjBhOCA6IDB4YjNmYmZmLFxuICAgICAgMC45NVxuICAgICk7XG4gICAgdGhpcy5iZW5jaG1hcmtHZngubGluZUJldHdlZW4oLWhhbGZXLCB5LCBoYWxmVywgeSk7XG5cbiAgICAvLyBCcmFzcyBkcmFnZ2FibGUgaGFuZGxlIG1lZGFsbGlvbiBvbiB0aGUgcmlnaHQgc2lkZVxuICAgIHRoaXMuYmVuY2htYXJrSGFuZGxlLnNldFBvc2l0aW9uKGhhbGZXICsgMjQsIHkpO1xuICAgIHRoaXMuYmVuY2htYXJrSGFuZGxlQmcuY2xlYXIoKTtcbiAgICB0aGlzLmJlbmNobWFya0hhbmRsZUJnLmZpbGxTdHlsZShpc0hhbGYgPyAweGY0Y2M2YyA6IDB4NzNmMmZmLCAxKTtcbiAgICB0aGlzLmJlbmNobWFya0hhbmRsZUJnLmxpbmVTdHlsZSgyLCAweDJhMWQwOCwgMSk7XG4gICAgdGhpcy5iZW5jaG1hcmtIYW5kbGVCZy5maWxsUm91bmRlZFJlY3QoLTI2LCAtMTUsIDUyLCAzMCwgMTApO1xuICAgIHRoaXMuYmVuY2htYXJrSGFuZGxlQmcuc3Ryb2tlUm91bmRlZFJlY3QoLTI2LCAtMTUsIDUyLCAzMCwgMTApO1xuXG4gICAgY29uc3QgcGN0ID0gTWF0aC5yb3VuZCh0aGlzLmJlbmNobWFya0xldmVsICogMTAwKTtcbiAgICB0aGlzLmJlbmNobWFya0hhbmRsZVRleHQuc2V0VGV4dChpc0hhbGYgPyAnMS8yJyA6IGAke3BjdH0lYCk7XG4gIH1cblxuICBwcml2YXRlIHJlZHJhd0ZsYXNrTGlxdWlkcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgaW5uZXJMZWZ0ID0gKEZMQVNLX0lOTkVSX0xFRlQgLSBGTEFTS19URVhfVyAvIDIpICogdGhpcy5mbGFza1NjYWxlO1xuICAgIGNvbnN0IGlubmVyVyA9IChGTEFTS19JTk5FUl9SSUdIVCAtIEZMQVNLX0lOTkVSX0xFRlQpICogdGhpcy5mbGFza1NjYWxlO1xuICAgIGNvbnN0IGJvdHRvbUxvY2FsWSA9IC0oRkxBU0tfVEVYX0ggLSBGTEFTS19JTk5FUl9CT1RUT00pICogdGhpcy5mbGFza1NjYWxlO1xuICAgIGNvbnN0IGlubmVySCA9IEZMQVNLX0lOTkVSX0ggKiB0aGlzLmZsYXNrU2NhbGU7XG5cbiAgICBmb3IgKGNvbnN0IGZ2IG9mIHRoaXMuZmxhc2tzKSB7XG4gICAgICBjb25zdCB2YWwgPSBmcmFjVmFsdWUoZnYuZGF0YS5mcmFjdGlvbik7XG4gICAgICBjb25zdCBmaWxsSCA9IE1hdGgubWF4KDQsIHZhbCAqIGlubmVySCk7XG4gICAgICBjb25zdCBmaWxsVG9wWSA9IGJvdHRvbUxvY2FsWSAtIGZpbGxIO1xuXG4gICAgICAvLyBVcGRhdGUgcmlzaW5nIG1pY3JvLWJ1YmJsZXNcbiAgICAgIGZvciAoY29uc3QgYiBvZiBmdi5idWJibGVzKSB7XG4gICAgICAgIGIucnkgKz0gYi5zcGVlZCAqIGR0O1xuICAgICAgICBpZiAoYi5yeSA+IDEpIHtcbiAgICAgICAgICBiLnJ5IC09IDE7XG4gICAgICAgICAgYi5yeCA9IDAuMTYgKyBNYXRoLnJhbmRvbSgpICogMC42ODtcbiAgICAgICAgfVxuICAgICAgfVxuXG4gICAgICBjb25zdCBnID0gZnYubGlxdWlkR2Z4O1xuICAgICAgZy5jbGVhcigpO1xuXG4gICAgICAvLyBNYWluIGdsb3dpbmcgZWxpeGlyIGNvbHVtblxuICAgICAgZy5maWxsU3R5bGUoZnYuZGF0YS5jb2xvci5ib2R5SGV4LCAwLjg4KTtcbiAgICAgIGcuZmlsbFJvdW5kZWRSZWN0KGlubmVyTGVmdCwgZmlsbFRvcFksIGlubmVyVywgZmlsbEgsIHtcbiAgICAgICAgdGw6IDMsXG4gICAgICAgIHRyOiAzLFxuICAgICAgICBibDogNSxcbiAgICAgICAgYnI6IDUsXG4gICAgICB9KTtcblxuICAgICAgLy8gTHVtaW5vdXMgaW5uZXIgY29yZSBoaWdobGlnaHRcbiAgICAgIGcuZmlsbFN0eWxlKGZ2LmRhdGEuY29sb3IuZ2xvd0hleCwgMC40NSk7XG4gICAgICBnLmZpbGxSZWN0KFxuICAgICAgICBpbm5lckxlZnQgKyBpbm5lclcgKiAwLjE4LFxuICAgICAgICBmaWxsVG9wWSArIDMsXG4gICAgICAgIGlubmVyVyAqIDAuMzYsXG4gICAgICAgIE1hdGgubWF4KDIsIGZpbGxIIC0gNilcbiAgICAgICk7XG5cbiAgICAgIC8vIFJpc2luZyBtaWNyby1idWJibGVzXG4gICAgICBnLmZpbGxTdHlsZShmdi5kYXRhLmNvbG9yLnRvcEhleCwgMC43Mik7XG4gICAgICBmb3IgKGNvbnN0IGIgb2YgZnYuYnViYmxlcykge1xuICAgICAgICBjb25zdCBieCA9IGlubmVyTGVmdCArIGIucnggKiBpbm5lclc7XG4gICAgICAgIGNvbnN0IGJ5ID0gYm90dG9tTG9jYWxZIC0gYi5yeSAqIChmaWxsSCAtIDYpIC0gMztcbiAgICAgICAgZy5maWxsQ2lyY2xlKGJ4LCBieSwgYi5yYWRpdXMgKiBNYXRoLm1heCgwLjcsIHRoaXMuZmxhc2tTY2FsZSAqIDEuNCkpO1xuICAgICAgfVxuXG4gICAgICAvLyBHbG93aW5nIGN1cnZlZCBtZW5pc2N1cyBhdCBleGFjdCBmcmFjdGlvbiBoZWlnaHRcbiAgICAgIGcuZmlsbFN0eWxlKGZ2LmRhdGEuY29sb3IudG9wSGV4LCAwLjk0KTtcbiAgICAgIGcuZmlsbEVsbGlwc2UoXG4gICAgICAgIGlubmVyTGVmdCArIGlubmVyVyAvIDIsXG4gICAgICAgIGZpbGxUb3BZICsgMSxcbiAgICAgICAgaW5uZXJXIC0gMixcbiAgICAgICAgTWF0aC5tYXgoNSwgMTAgKiB0aGlzLmZsYXNrU2NhbGUpXG4gICAgICApO1xuXG4gICAgICAvLyBTdWJ0bGUgZ2xhc3Mgc3BlY3VsYXIgcmVmbGVjdGlvbiBvdmVyIGxpcXVpZFxuICAgICAgZy5maWxsU3R5bGUoMHhmZmZmZmYsIDAuMjIpO1xuICAgICAgZy5maWxsUmVjdChcbiAgICAgICAgaW5uZXJMZWZ0ICsgaW5uZXJXICogMC4xMixcbiAgICAgICAgYm90dG9tTG9jYWxZIC0gaW5uZXJIICsgNCxcbiAgICAgICAgTWF0aC5tYXgoMywgaW5uZXJXICogMC4xMiksXG4gICAgICAgIGlubmVySCAtIDhcbiAgICAgICk7XG5cbiAgICAgIC8vIFN1YnRsZSBkZW5vbWluYXRvciB0aWNrIG1hcmtzIGFsb25nIHJpZ2h0IGlubmVyIHdhbGxcbiAgICAgIGNvbnN0IGRlbiA9IGZ2LmRhdGEuZnJhY3Rpb24uZGVuO1xuICAgICAgZy5saW5lU3R5bGUoMSwgMHgzYjJhMTQsIDAuNDUpO1xuICAgICAgZm9yIChsZXQgdCA9IDE7IHQgPCBkZW47IHQrKykge1xuICAgICAgICBjb25zdCB0eSA9IGJvdHRvbUxvY2FsWSAtICh0IC8gZGVuKSAqIGlubmVySDtcbiAgICAgICAgY29uc3QgdGlja0xlbiA9IHQgKiAyID09PSBkZW4gPyBpbm5lclcgKiAwLjM0IDogaW5uZXJXICogMC4yO1xuICAgICAgICBnLmxpbmVCZXR3ZWVuKGlubmVyTGVmdCArIGlubmVyVyAtIHRpY2tMZW4sIHR5LCBpbm5lckxlZnQgKyBpbm5lclcsIHR5KTtcbiAgICAgIH1cblxuICAgICAgLy8gU2VsZWN0aW9uIC8gaG92ZXIgLyBtaXNtYXRjaCBnbG93IGhhbG8gYmVoaW5kIGZsYXNrXG4gICAgICBjb25zdCBoZyA9IGZ2LmhpZ2hsaWdodEdmeDtcbiAgICAgIGhnLmNsZWFyKCk7XG4gICAgICBjb25zdCBpc1NlbGVjdGVkID0gdGhpcy5zZWxlY3RlZFNsb3QgPT09IGZ2LmRhdGEuc2xvdEluZGV4O1xuICAgICAgaWYgKGlzU2VsZWN0ZWQgfHwgZnYuaXNEcmFnZ2luZykge1xuICAgICAgICBoZy5saW5lU3R5bGUoMy41LCAweGZmZTQ4NCwgMC45Mik7XG4gICAgICAgIGhnLnN0cm9rZVJvdW5kZWRSZWN0KFxuICAgICAgICAgIGlubmVyTGVmdCAtIDEwLFxuICAgICAgICAgIGJvdHRvbUxvY2FsWSAtIGlubmVySCAtIDEyLFxuICAgICAgICAgIGlubmVyVyArIDIwLFxuICAgICAgICAgIGlubmVySCArIDM0LFxuICAgICAgICAgIDEyXG4gICAgICAgICk7XG4gICAgICB9IGVsc2UgaWYgKGZ2Lm1pc21hdGNoUHVsc2UgPiAwKSB7XG4gICAgICAgIGNvbnN0IHB1bHNlQWxwaGEgPVxuICAgICAgICAgIDAuMzUgKyAwLjQ1ICogTWF0aC5hYnMoTWF0aC5zaW4odGhpcy5lbGFwc2VkU2VjICogNykpO1xuICAgICAgICBoZy5saW5lU3R5bGUoNCwgMHhmZjhjMmIsIHB1bHNlQWxwaGEpO1xuICAgICAgICBoZy5zdHJva2VSb3VuZGVkUmVjdChcbiAgICAgICAgICBpbm5lckxlZnQgLSAxMixcbiAgICAgICAgICBib3R0b21Mb2NhbFkgLSBpbm5lckggLSAxNCxcbiAgICAgICAgICBpbm5lclcgKyAyNCxcbiAgICAgICAgICBpbm5lckggKyAzOCxcbiAgICAgICAgICAxMlxuICAgICAgICApO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVkcmF3U2xvdEhpZ2hsaWdodHMoKTogdm9pZCB7XG4gICAgdGhpcy5zbG90SGlnaGxpZ2h0R2Z4LmNsZWFyKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCB0aGlzLnNsb3RYcy5sZW5ndGg7IGkrKykge1xuICAgICAgY29uc3Qgc3ggPSB0aGlzLnNsb3RYc1tpXTtcbiAgICAgIGNvbnN0IGlzSG92ZXJlZCA9IHRoaXMuaG92ZXJlZFNsb3QgPT09IGkgJiYgdGhpcy5kcmFnTW92ZWQ7XG4gICAgICB0aGlzLnNsb3RIaWdobGlnaHRHZnguZmlsbFN0eWxlKFxuICAgICAgICBpc0hvdmVyZWQgPyAweGZmZTQ4NCA6IDB4NGRlMzlhLFxuICAgICAgICBpc0hvdmVyZWQgPyAwLjMyIDogMC4xMlxuICAgICAgKTtcbiAgICAgIHRoaXMuc2xvdEhpZ2hsaWdodEdmeC5maWxsRWxsaXBzZShcbiAgICAgICAgc3gsXG4gICAgICAgIHRoaXMuc2hlbGZUb3BMb2NhbFkgKyAyLFxuICAgICAgICBpc0hvdmVyZWQgPyA4NCA6IDY2LFxuICAgICAgICBpc0hvdmVyZWQgPyAxOCA6IDEzXG4gICAgICApO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzdGVwU2ltdWxhdGlvbihkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgY2xhbXBlZER0ID0gTWF0aC5taW4oZHQsIDAuMDUpO1xuICAgIHRoaXMuZWxhcHNlZFNlYyArPSBjbGFtcGVkRHQ7XG5cbiAgICAvLyAxLiBTaGVsZiBzcHJpbmcgdGlsdCBwaHlzaWNzXG4gICAgY29uc3Qgc3RpZmZuZXNzID0gNjI7XG4gICAgY29uc3QgZGFtcGluZyA9IDkuNTtcbiAgICBjb25zdCBhY2NlbCA9XG4gICAgICAodGhpcy5zaGVsZlRhcmdldEFuZ2xlIC0gdGhpcy5zaGVsZkFuZ2xlKSAqIHN0aWZmbmVzcyAtXG4gICAgICB0aGlzLnNoZWxmQW5nbGVWZWwgKiBkYW1waW5nO1xuICAgIHRoaXMuc2hlbGZBbmdsZVZlbCArPSBhY2NlbCAqIGNsYW1wZWREdDtcbiAgICB0aGlzLnNoZWxmQW5nbGUgKz0gdGhpcy5zaGVsZkFuZ2xlVmVsICogY2xhbXBlZER0O1xuICAgIHRoaXMuc2hlbGZDb250YWluZXIuc2V0Um90YXRpb24odGhpcy5zaGVsZkFuZ2xlKTtcblxuICAgIC8vIDIuIFNtb290aCBmbGFzayBpbnRlcnBvbGF0aW9uIHRvd2FyZCB0YXJnZXQgc2xvdHNcbiAgICBmb3IgKGNvbnN0IGZ2IG9mIHRoaXMuZmxhc2tzKSB7XG4gICAgICBpZiAoIWZ2LmlzRHJhZ2dpbmcpIHtcbiAgICAgICAgY29uc3QgbGlmdCA9IHRoaXMuc2VsZWN0ZWRTbG90ID09PSBmdi5kYXRhLnNsb3RJbmRleCA/IC0xMiA6IDA7XG4gICAgICAgIGZ2LmNvbnRhaW5lci54ID0gUGhhc2VyLk1hdGguTGluZWFyKFxuICAgICAgICAgIGZ2LmNvbnRhaW5lci54LFxuICAgICAgICAgIGZ2LnRhcmdldFgsXG4gICAgICAgICAgTWF0aC5taW4oMSwgY2xhbXBlZER0ICogMTQpXG4gICAgICAgICk7XG4gICAgICAgIGZ2LmNvbnRhaW5lci55ID0gUGhhc2VyLk1hdGguTGluZWFyKFxuICAgICAgICAgIGZ2LmNvbnRhaW5lci55LFxuICAgICAgICAgIGZ2LnRhcmdldFkgKyBsaWZ0LFxuICAgICAgICAgIE1hdGgubWluKDEsIGNsYW1wZWREdCAqIDE0KVxuICAgICAgICApO1xuICAgICAgICBmdi5jdXJyZW50U2NhbGUgPSBQaGFzZXIuTWF0aC5MaW5lYXIoXG4gICAgICAgICAgZnYuY3VycmVudFNjYWxlLFxuICAgICAgICAgIHRoaXMuc2VsZWN0ZWRTbG90ID09PSBmdi5kYXRhLnNsb3RJbmRleCA/IDEuMDQgOiAxLjAsXG4gICAgICAgICAgTWF0aC5taW4oMSwgY2xhbXBlZER0ICogMTQpXG4gICAgICAgICk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBmdi5jdXJyZW50U2NhbGUgPSBQaGFzZXIuTWF0aC5MaW5lYXIoXG4gICAgICAgICAgZnYuY3VycmVudFNjYWxlLFxuICAgICAgICAgIDEuMDcsXG4gICAgICAgICAgTWF0aC5taW4oMSwgY2xhbXBlZER0ICogMTQpXG4gICAgICAgICk7XG4gICAgICB9XG4gICAgICBmdi5jb250YWluZXIuc2V0U2NhbGUoZnYuY3VycmVudFNjYWxlKTtcbiAgICB9XG5cbiAgICAvLyAzLiBCb3RhbmlzdCBzdWJ0bGUgYnJlYXRoaW5nICYgY2VsZWJyYXRpb24gY2hlZXJcbiAgICBpZiAodGhpcy5ib3RhbmlzdFNwcml0ZS52aXNpYmxlKSB7XG4gICAgICBsZXQgYm9iWSA9IE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDIuMikgKiAyLjU7XG4gICAgICBpZiAodGhpcy5ib3RhbmlzdENoZWVyVGltZXIgPiAwKSB7XG4gICAgICAgIHRoaXMuYm90YW5pc3RDaGVlclRpbWVyID0gTWF0aC5tYXgoMCwgdGhpcy5ib3RhbmlzdENoZWVyVGltZXIgLSBjbGFtcGVkRHQpO1xuICAgICAgICBib2JZIC09IE1hdGguYWJzKE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDExKSkgKiAxMjtcbiAgICAgIH1cbiAgICAgIHRoaXMuYm90YW5pc3RTcHJpdGUueSA9IHRoaXMuYm90YW5pc3RCYXNlWSArIGJvYlk7XG4gICAgICB0aGlzLmJvdGFuaXN0U3ByaXRlLnNldFJvdGF0aW9uKFxuICAgICAgICB0aGlzLmlzVGlsdGVkID8gLTAuMDUgOiBNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiAxLjQpICogMC4wMTVcbiAgICAgICk7XG4gICAgfVxuXG4gICAgLy8gNC4gR2VudGxlIHN3YXkgb24gYmxvb21lZCBmbG93ZXJzXG4gICAgdGhpcy5ibG9vbVNwcml0ZXMuZm9yRWFjaCgoZmxvd2VyLCBpZHgpID0+IHtcbiAgICAgIGZsb3dlci5zZXRSb3RhdGlvbihNYXRoLnNpbih0aGlzLmVsYXBzZWRTZWMgKiAyLjQgKyBpZHggKiAxLjIpICogMC4wNik7XG4gICAgfSk7XG5cbiAgICAvLyA1LiBCZW5jaG1hcmsgc25hcCBmbGFzaCBkZWNheVxuICAgIGlmICh0aGlzLmJlbmNobWFya1NuYXBGbGFzaCA+IDApIHtcbiAgICAgIHRoaXMuYmVuY2htYXJrU25hcEZsYXNoID0gTWF0aC5tYXgoMCwgdGhpcy5iZW5jaG1hcmtTbmFwRmxhc2ggLSBjbGFtcGVkRHQpO1xuICAgICAgaWYgKHRoaXMuYmVuY2htYXJrT24pIHtcbiAgICAgICAgdGhpcy5yZWRyYXdCZW5jaG1hcmsoKTtcbiAgICAgIH1cbiAgICB9XG5cbiAgICAvLyA2LiBSZWRyYXcgZmxhc2sgbGlxdWlkcywgYnViYmxlcyAmIHNsb3QgaGlnaGxpZ2h0c1xuICAgIHRoaXMucmVkcmF3Rmxhc2tMaXF1aWRzKGNsYW1wZWREdCk7XG4gICAgdGhpcy5yZWRyYXdTbG90SGlnaGxpZ2h0cygpO1xuXG4gICAgLy8gNy4gQW1iaWVudCBncmVlbmhvdXNlIG1vdGVzXG4gICAgdGhpcy5hbWJpZW50R2Z4LmNsZWFyKCk7XG4gICAgZm9yIChjb25zdCBtIG9mIHRoaXMuYW1iaWVudE1vdGVzKSB7XG4gICAgICBtLnggKz0gbS52eCAqIGNsYW1wZWREdDtcbiAgICAgIG0ueSArPSBtLnZ5ICogY2xhbXBlZER0O1xuICAgICAgaWYgKG0ueCA+IHRoaXMudmlld1cgKyAxMCkgbS54ID0gLTEwO1xuICAgICAgaWYgKG0ueSA8IC0xMCkgbS55ID0gdGhpcy52aWV3SCArIDEwO1xuICAgICAgY29uc3QgYWxwaGEgPSAwLjIyICsgMC4yNCAqIE1hdGguc2luKHRoaXMuZWxhcHNlZFNlYyAqIDEuOCArIG0ucGhhc2UpO1xuICAgICAgdGhpcy5hbWJpZW50R2Z4LmZpbGxTdHlsZSgweGZmZTY5OSwgYWxwaGEpO1xuICAgICAgdGhpcy5hbWJpZW50R2Z4LmZpbGxDaXJjbGUobS54LCBtLnksIG0ucmFkaXVzKTtcbiAgICB9XG5cbiAgICAvLyA4LiBHb2xkZW4gZHVzdCAmIHNwb3JlIHBhcnRpY2xlc1xuICAgIHRoaXMudmZ4R2Z4LmNsZWFyKCk7XG4gICAgZm9yIChsZXQgaSA9IHRoaXMuZHVzdFBhcnRpY2xlcy5sZW5ndGggLSAxOyBpID49IDA7IGktLSkge1xuICAgICAgY29uc3QgcCA9IHRoaXMuZHVzdFBhcnRpY2xlc1tpXTtcbiAgICAgIHAubGlmZSArPSBjbGFtcGVkRHQ7XG4gICAgICBpZiAocC5saWZlID49IHAubWF4TGlmZSkge1xuICAgICAgICB0aGlzLmR1c3RQYXJ0aWNsZXMuc3BsaWNlKGksIDEpO1xuICAgICAgICBjb250aW51ZTtcbiAgICAgIH1cbiAgICAgIHAueCArPSBwLnZ4ICogY2xhbXBlZER0O1xuICAgICAgcC55ICs9IHAudnkgKiBjbGFtcGVkRHQ7XG4gICAgICBwLnZ4ICo9IDAuOTY7XG4gICAgICBjb25zdCB0ID0gMSAtIHAubGlmZSAvIHAubWF4TGlmZTtcbiAgICAgIHRoaXMudmZ4R2Z4LmZpbGxTdHlsZShwLmNvbG9yLCB0ICogMC45KTtcbiAgICAgIHRoaXMudmZ4R2Z4LmZpbGxDaXJjbGUocC54LCBwLnksIHAucmFkaXVzICogKDAuNCArIDAuNiAqIHQpKTtcbiAgICB9XG5cbiAgICAvLyA5LiBBZHZhbmNlIHRvIG5leHQgcm91bmQgYWZ0ZXIgYmxvb20gY2VsZWJyYXRpb25cbiAgICBpZiAodGhpcy5uZXh0Um91bmRUaW1lciA+IDApIHtcbiAgICAgIHRoaXMubmV4dFJvdW5kVGltZXIgLT0gY2xhbXBlZER0O1xuICAgICAgaWYgKHRoaXMubmV4dFJvdW5kVGltZXIgPD0gMCkge1xuICAgICAgICB0aGlzLm5leHRSb3VuZFRpbWVyID0gMDtcbiAgICAgICAgdGhpcy5sb2FkUm91bmQodGhpcy5yb3VuZCArIDEpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHVwZGF0ZShfdGltZTogbnVtYmVyLCBkZWx0YTogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkZWx0YSAvIDEwMDApO1xuICB9XG5cbiAgcHVibGljIGdldFN0YXRlU25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IG9yZGVyZWQgPSB0aGlzLmdldE9yZGVyZWRGbGFza3MoKTtcbiAgICBjb25zdCBmcmFjcyA9IG9yZGVyZWQubWFwKChmKSA9PiBmLmRhdGEuZnJhY3Rpb24pO1xuICAgIHJldHVybiB7XG4gICAgICBzY3JlZW46IHRoaXMuc2NyZWVuLFxuICAgICAgcm91bmQ6IHRoaXMucm91bmQsXG4gICAgICBzY29yZTogdGhpcy5zY29yZSxcbiAgICAgIGJsb29tczogdGhpcy5ibG9vbXMsXG4gICAgICBsaXZlczogMyxcbiAgICAgIHN0cmVhazogdGhpcy5zdHJlYWssXG4gICAgICBiZW5jaG1hcmtPbjogdGhpcy5iZW5jaG1hcmtPbixcbiAgICAgIGJlbmNobWFya0xldmVsOiBOdW1iZXIodGhpcy5iZW5jaG1hcmtMZXZlbC50b0ZpeGVkKDMpKSxcbiAgICAgIGdyaWRPbjogdGhpcy5ncmlkT24sXG4gICAgICBncmlkRGVub21pbmF0b3I6IHRoaXMuZ3JpZERlbm9taW5hdG9yLFxuICAgICAgaXNUaWx0ZWQ6IHRoaXMuaXNUaWx0ZWQsXG4gICAgICBpc0V2YWx1YXRpbmc6IHRoaXMuaXNFdmFsdWF0aW5nLFxuICAgICAgb3JkZXI6IGZyYWNzLm1hcChmb3JtYXRGcmFjdGlvbiksXG4gICAgICBpc1NvcnRlZDogaXNTb3J0ZWRBc2NlbmRpbmcoZnJhY3MpLFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5ib3RhbmlzdFNwcml0ZT8ueCA/PyAxNTApLFxuICAgICAgICB5OiBNYXRoLnJvdW5kKHRoaXMuYm90YW5pc3RTcHJpdGU/LnkgPz8gNjAwKSxcbiAgICAgICAgc2VsZWN0ZWRTbG90OiB0aGlzLnNlbGVjdGVkU2xvdCxcbiAgICAgIH0sXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdFN0YXRlKCk6IHZvaWQge1xuICAgIHRoaXMuZXZlbnRzQnVzLmVtaXQoJ3N0YXRlQ2hhbmdlZCcsIHRoaXMuZ2V0U3RhdGVTbmFwc2hvdCgpKTtcbiAgfVxufVxuIiwgImltcG9ydCBFdmVudEVtaXR0ZXIgZnJvbSAnLi9pbmRleC5qcydcblxuZXhwb3J0IHsgRXZlbnRFbWl0dGVyIH1cbmV4cG9ydCBkZWZhdWx0IEV2ZW50RW1pdHRlclxuIiwgImltcG9ydCB7IEVsaXhpckNvbG9yLCBGcmFjdGlvbiwgTGV2ZWxDb25maWcsIE1pc21hdGNoSW5mbyB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgY29uc3QgRUxJWElSX0NPTE9SUzogRWxpeGlyQ29sb3JbXSA9IFtcbiAge1xuICAgIG5hbWU6ICdBbWJlciBTdW4nLFxuICAgIGJvZHlIZXg6IDB4ZTY5NTI0LFxuICAgIGdsb3dIZXg6IDB4ZmZkMjZhLFxuICAgIHRvcEhleDogMHhmZmU4OWUsXG4gICAgY3NzSGV4OiAnI2Y1YTYzMScsXG4gIH0sXG4gIHtcbiAgICBuYW1lOiAnRW1lcmFsZCBEZXcnLFxuICAgIGJvZHlIZXg6IDB4MjRiNTZkLFxuICAgIGdsb3dIZXg6IDB4NmZmNWIzLFxuICAgIHRvcEhleDogMHhiOGZmZGIsXG4gICAgY3NzSGV4OiAnIzRkZTM5YScsXG4gIH0sXG4gIHtcbiAgICBuYW1lOiAnR29sZGVuIEhvbmV5JyxcbiAgICBib2R5SGV4OiAweGQ5YWQyNixcbiAgICBnbG93SGV4OiAweGZmZTQ3OCxcbiAgICB0b3BIZXg6IDB4ZmZmM2I4LFxuICAgIGNzc0hleDogJyNmNGNjNmMnLFxuICB9LFxuICB7XG4gICAgbmFtZTogJ0phZGUgTmVjdGFyJyxcbiAgICBib2R5SGV4OiAweDFlOWI4YSxcbiAgICBnbG93SGV4OiAweDVhZTZkMSxcbiAgICB0b3BIZXg6IDB4YWVmYWYwLFxuICAgIGNzc0hleDogJyM0M2Q0YmUnLFxuICB9LFxuICB7XG4gICAgbmFtZTogJ0NpdHJ1cyBHbG93JyxcbiAgICBib2R5SGV4OiAweDk0YzQyNSxcbiAgICBnbG93SGV4OiAweGNmZjU2MixcbiAgICB0b3BIZXg6IDB4ZWFmZmFkLFxuICAgIGNzc0hleDogJyNiNGU2NDcnLFxuICB9LFxuXTtcblxuZXhwb3J0IGNvbnN0IEdSSURfREVOT01JTkFUT1JTID0gWzIsIDQsIDYsIDgsIDEwLCAxMiwgMTYsIDIwXTtcblxuZXhwb3J0IGZ1bmN0aW9uIGdjZChhOiBudW1iZXIsIGI6IG51bWJlcik6IG51bWJlciB7XG4gIGxldCB4ID0gTWF0aC5hYnMoTWF0aC5yb3VuZChhKSk7XG4gIGxldCB5ID0gTWF0aC5hYnMoTWF0aC5yb3VuZChiKSk7XG4gIHdoaWxlICh5ICE9PSAwKSB7XG4gICAgY29uc3QgdCA9IHk7XG4gICAgeSA9IHggJSB5O1xuICAgIHggPSB0O1xuICB9XG4gIHJldHVybiB4IHx8IDE7XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBsY20oYTogbnVtYmVyLCBiOiBudW1iZXIpOiBudW1iZXIge1xuICByZXR1cm4gTWF0aC5hYnMoYSAqIGIpIC8gZ2NkKGEsIGIpO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gbGNkT2YoZnJhY3Rpb25zOiBGcmFjdGlvbltdKTogbnVtYmVyIHtcbiAgcmV0dXJuIGZyYWN0aW9ucy5yZWR1Y2UoKGFjYywgZikgPT4gbGNtKGFjYywgZi5kZW4pLCAxKTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGZyYWNWYWx1ZShmOiBGcmFjdGlvbik6IG51bWJlciB7XG4gIHJldHVybiBmLm51bSAvIGYuZGVuO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gY29tcGFyZUZyYWN0aW9ucyhhOiBGcmFjdGlvbiwgYjogRnJhY3Rpb24pOiBudW1iZXIge1xuICByZXR1cm4gYS5udW0gKiBiLmRlbiAtIGIubnVtICogYS5kZW47XG59XG5cbmV4cG9ydCBmdW5jdGlvbiBmb3JtYXRGcmFjdGlvbihmOiBGcmFjdGlvbik6IHN0cmluZyB7XG4gIHJldHVybiBgJHtmLm51bX0vJHtmLmRlbn1gO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gaXNTb3J0ZWRBc2NlbmRpbmcoZnJhY3Rpb25zOiBGcmFjdGlvbltdKTogYm9vbGVhbiB7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgZnJhY3Rpb25zLmxlbmd0aCAtIDE7IGkrKykge1xuICAgIGlmIChjb21wYXJlRnJhY3Rpb25zKGZyYWN0aW9uc1tpXSwgZnJhY3Rpb25zW2kgKyAxXSkgPiAwKSB7XG4gICAgICByZXR1cm4gZmFsc2U7XG4gICAgfVxuICB9XG4gIHJldHVybiB0cnVlO1xufVxuXG5leHBvcnQgZnVuY3Rpb24gZmluZEZpcnN0TWlzbWF0Y2goZnJhY3Rpb25zOiBGcmFjdGlvbltdKTogTWlzbWF0Y2hJbmZvIHwgbnVsbCB7XG4gIGZvciAobGV0IGkgPSAwOyBpIDwgZnJhY3Rpb25zLmxlbmd0aCAtIDE7IGkrKykge1xuICAgIGlmIChjb21wYXJlRnJhY3Rpb25zKGZyYWN0aW9uc1tpXSwgZnJhY3Rpb25zW2kgKyAxXSkgPiAwKSB7XG4gICAgICBjb25zdCBsZWZ0ID0gZnJhY3Rpb25zW2ldO1xuICAgICAgY29uc3QgcmlnaHQgPSBmcmFjdGlvbnNbaSArIDFdO1xuICAgICAgY29uc3QgY29tbW9uRGVuID0gbGNtKGxlZnQuZGVuLCByaWdodC5kZW4pO1xuICAgICAgcmV0dXJuIHtcbiAgICAgICAgbGVmdEluZGV4OiBpLFxuICAgICAgICByaWdodEluZGV4OiBpICsgMSxcbiAgICAgICAgbGVmdCxcbiAgICAgICAgcmlnaHQsXG4gICAgICAgIGNvbW1vbkRlbixcbiAgICAgICAgbGVmdFNjYWxlZDogbGVmdC5udW0gKiAoY29tbW9uRGVuIC8gbGVmdC5kZW4pLFxuICAgICAgICByaWdodFNjYWxlZDogcmlnaHQubnVtICogKGNvbW1vbkRlbiAvIHJpZ2h0LmRlbiksXG4gICAgICB9O1xuICAgIH1cbiAgfVxuICByZXR1cm4gbnVsbDtcbn1cblxuZXhwb3J0IGNvbnN0IExFVkVMUzogTGV2ZWxDb25maWdbXSA9IFtcbiAge1xuICAgIHJvdW5kOiAxLFxuICAgIHRpdGxlOiAnQmVuY2htYXJrIFdhcm0tVXAnLFxuICAgIGhpbnQ6ICdVc2UgdGhlIDEvMiBCZW5jaG1hcmsgbGluZSB0byBjb21wYXJlIHF1YXJ0ZXJzJyxcbiAgICBmcmFjdGlvbnM6IFtcbiAgICAgIHsgbnVtOiAzLCBkZW46IDQgfSxcbiAgICAgIHsgbnVtOiAxLCBkZW46IDQgfSxcbiAgICBdLFxuICAgIHJlY29tbWVuZGVkR3JpZERlbjogNCxcbiAgfSxcbiAge1xuICAgIHJvdW5kOiAyLFxuICAgIHRpdGxlOiAnVGhlIDEvMiBCYWxhbmNlJyxcbiAgICBoaW50OiAnV2hpY2ggZmxhc2sgaXMgbGVzcyB0aGFuIDEvMiwgZXF1YWwgdG8gMS8yLCBhbmQgZ3JlYXRlciB0aGFuIDEvMj8nLFxuICAgIGZyYWN0aW9uczogW1xuICAgICAgeyBudW06IDMsIGRlbjogNCB9LFxuICAgICAgeyBudW06IDEsIGRlbjogMyB9LFxuICAgICAgeyBudW06IDEsIGRlbjogMiB9LFxuICAgIF0sXG4gICAgcmVjb21tZW5kZWRHcmlkRGVuOiAxMixcbiAgfSxcbiAge1xuICAgIHJvdW5kOiAzLFxuICAgIHRpdGxlOiAnRWlnaHRocyBBcm91bmQgSGFsZicsXG4gICAgaGludDogJ0NvbXBhcmUgMy84LCAxLzIsIGFuZCA1LzggdXNpbmcgZWlnaHRocyBvbiB0aGUgZ3JpZCcsXG4gICAgZnJhY3Rpb25zOiBbXG4gICAgICB7IG51bTogNSwgZGVuOiA4IH0sXG4gICAgICB7IG51bTogMywgZGVuOiA4IH0sXG4gICAgICB7IG51bTogMSwgZGVuOiAyIH0sXG4gICAgXSxcbiAgICByZWNvbW1lbmRlZEdyaWREZW46IDgsXG4gIH0sXG4gIHtcbiAgICByb3VuZDogNCxcbiAgICB0aXRsZTogJ1R3ZWxmdGhzICYgU2l4dGhzJyxcbiAgICBoaW50OiAnVHJ5IHRoZSAxMnRocyBncmlkIHRvIGNvbXBhcmUgMi8zIGFuZCA1LzYgY2xlYW5seScsXG4gICAgZnJhY3Rpb25zOiBbXG4gICAgICB7IG51bTogNSwgZGVuOiA2IH0sXG4gICAgICB7IG51bTogMSwgZGVuOiA0IH0sXG4gICAgICB7IG51bTogMiwgZGVuOiAzIH0sXG4gICAgXSxcbiAgICByZWNvbW1lbmRlZEdyaWREZW46IDEyLFxuICB9LFxuICB7XG4gICAgcm91bmQ6IDUsXG4gICAgdGl0bGU6ICdUZW50aHMgJiBGaWZ0aHMgRWxpeGlyJyxcbiAgICBoaW50OiAnQWxpZ24gZmlmdGhzIGFuZCB0ZW50aHMgb24gdGhlIDEwdGhzIGdyaWQnLFxuICAgIGZyYWN0aW9uczogW1xuICAgICAgeyBudW06IDcsIGRlbjogMTAgfSxcbiAgICAgIHsgbnVtOiAxLCBkZW46IDUgfSxcbiAgICAgIHsgbnVtOiA0LCBkZW46IDUgfSxcbiAgICAgIHsgbnVtOiAxLCBkZW46IDIgfSxcbiAgICBdLFxuICAgIHJlY29tbWVuZGVkR3JpZERlbjogMTAsXG4gIH0sXG4gIHtcbiAgICByb3VuZDogNixcbiAgICB0aXRsZTogJ1ByZWNpc2lvbiBUd2VsZnRocycsXG4gICAgaGludDogJ0NvbXBhcmUgMS8zICg0LzEyKSBhbmQgNS8xMiB1c2luZyB0aGUgMTJ0aHMgZ3JpZCcsXG4gICAgZnJhY3Rpb25zOiBbXG4gICAgICB7IG51bTogNSwgZGVuOiA2IH0sXG4gICAgICB7IG51bTogNSwgZGVuOiAxMiB9LFxuICAgICAgeyBudW06IDMsIGRlbjogNCB9LFxuICAgICAgeyBudW06IDEsIGRlbjogMyB9LFxuICAgIF0sXG4gICAgcmVjb21tZW5kZWRHcmlkRGVuOiAxMixcbiAgfSxcbiAge1xuICAgIHJvdW5kOiA3LFxuICAgIHRpdGxlOiAnRWlnaHRocyBDb25zZXJ2YXRvcnknLFxuICAgIGhpbnQ6ICdPcmRlciBhbGwgZm91ciBmbGFza3MgZnJvbSBsZWFzdCB0byBncmVhdGVzdCcsXG4gICAgZnJhY3Rpb25zOiBbXG4gICAgICB7IG51bTogNywgZGVuOiA4IH0sXG4gICAgICB7IG51bTogMywgZGVuOiA4IH0sXG4gICAgICB7IG51bTogNSwgZGVuOiA4IH0sXG4gICAgICB7IG51bTogMSwgZGVuOiA0IH0sXG4gICAgXSxcbiAgICByZWNvbW1lbmRlZEdyaWREZW46IDgsXG4gIH0sXG4gIHtcbiAgICByb3VuZDogOCxcbiAgICB0aXRsZTogJ01hc3RlciBCb3RhbmlzdCBTY2FsZScsXG4gICAgaGludDogJ0FycmFuZ2UgYWxsIGZpdmUgZWxpeGlycyB1c2luZyAxLzIgYW5kIDEydGhzJyxcbiAgICBmcmFjdGlvbnM6IFtcbiAgICAgIHsgbnVtOiA1LCBkZW46IDYgfSxcbiAgICAgIHsgbnVtOiAxLCBkZW46IDMgfSxcbiAgICAgIHsgbnVtOiAzLCBkZW46IDQgfSxcbiAgICAgIHsgbnVtOiAxLCBkZW46IDYgfSxcbiAgICAgIHsgbnVtOiAxLCBkZW46IDIgfSxcbiAgICBdLFxuICAgIHJlY29tbWVuZGVkR3JpZERlbjogMTIsXG4gIH0sXG5dO1xuXG4vLyBEZXRlcm1pbmlzdGljIHNlZWRlZCBzaHVmZmxlIGZvciBlbmRsZXNzIG1hc3Rlcnkgcm91bmRzIGFmdGVyIFJvdW5kIDhcbmZ1bmN0aW9uIHNlZWRlZFJhbmRvbShzZWVkOiBudW1iZXIpOiAoKSA9PiBudW1iZXIge1xuICBsZXQgcyA9IHNlZWQgPj4+IDA7XG4gIHJldHVybiAoKSA9PiB7XG4gICAgcyA9IChzICogMTY2NDUyNSArIDEwMTM5MDQyMjMpID4+PiAwO1xuICAgIHJldHVybiBzIC8gNDI5NDk2NzI5NjtcbiAgfTtcbn1cblxuZXhwb3J0IGZ1bmN0aW9uIGdldExldmVsQ29uZmlnKHJvdW5kOiBudW1iZXIpOiBMZXZlbENvbmZpZyB7XG4gIGlmIChyb3VuZCA+PSAxICYmIHJvdW5kIDw9IExFVkVMUy5sZW5ndGgpIHtcbiAgICByZXR1cm4gTEVWRUxTW3JvdW5kIC0gMV07XG4gIH1cbiAgY29uc3Qgcm5nID0gc2VlZGVkUmFuZG9tKHJvdW5kICogOTMwMSArIDQ5Mjk3KTtcbiAgY29uc3QgcG9vbHM6IHsgZGVuOiBudW1iZXI7IGl0ZW1zOiBGcmFjdGlvbltdIH1bXSA9IFtcbiAgICB7XG4gICAgICBkZW46IDEyLFxuICAgICAgaXRlbXM6IFtcbiAgICAgICAgeyBudW06IDEsIGRlbjogNiB9LFxuICAgICAgICB7IG51bTogMSwgZGVuOiA0IH0sXG4gICAgICAgIHsgbnVtOiAxLCBkZW46IDMgfSxcbiAgICAgICAgeyBudW06IDUsIGRlbjogMTIgfSxcbiAgICAgICAgeyBudW06IDEsIGRlbjogMiB9LFxuICAgICAgICB7IG51bTogNywgZGVuOiAxMiB9LFxuICAgICAgICB7IG51bTogMiwgZGVuOiAzIH0sXG4gICAgICAgIHsgbnVtOiAzLCBkZW46IDQgfSxcbiAgICAgICAgeyBudW06IDUsIGRlbjogNiB9LFxuICAgICAgICB7IG51bTogMTEsIGRlbjogMTIgfSxcbiAgICAgIF0sXG4gICAgfSxcbiAgICB7XG4gICAgICBkZW46IDEwLFxuICAgICAgaXRlbXM6IFtcbiAgICAgICAgeyBudW06IDEsIGRlbjogNSB9LFxuICAgICAgICB7IG51bTogMywgZGVuOiAxMCB9LFxuICAgICAgICB7IG51bTogMiwgZGVuOiA1IH0sXG4gICAgICAgIHsgbnVtOiAxLCBkZW46IDIgfSxcbiAgICAgICAgeyBudW06IDMsIGRlbjogNSB9LFxuICAgICAgICB7IG51bTogNywgZGVuOiAxMCB9LFxuICAgICAgICB7IG51bTogNCwgZGVuOiA1IH0sXG4gICAgICAgIHsgbnVtOiA5LCBkZW46IDEwIH0sXG4gICAgICBdLFxuICAgIH0sXG4gICAge1xuICAgICAgZGVuOiA4LFxuICAgICAgaXRlbXM6IFtcbiAgICAgICAgeyBudW06IDEsIGRlbjogOCB9LFxuICAgICAgICB7IG51bTogMSwgZGVuOiA0IH0sXG4gICAgICAgIHsgbnVtOiAzLCBkZW46IDggfSxcbiAgICAgICAgeyBudW06IDEsIGRlbjogMiB9LFxuICAgICAgICB7IG51bTogNSwgZGVuOiA4IH0sXG4gICAgICAgIHsgbnVtOiAzLCBkZW46IDQgfSxcbiAgICAgICAgeyBudW06IDcsIGRlbjogOCB9LFxuICAgICAgXSxcbiAgICB9LFxuICBdO1xuICBjb25zdCBwb29sID0gcG9vbHNbKHJvdW5kIC0gMSkgJSBwb29scy5sZW5ndGhdO1xuICBjb25zdCBjb3B5ID0gWy4uLnBvb2wuaXRlbXNdO1xuICBmb3IgKGxldCBpID0gY29weS5sZW5ndGggLSAxOyBpID4gMDsgaS0tKSB7XG4gICAgY29uc3QgaiA9IE1hdGguZmxvb3Iocm5nKCkgKiAoaSArIDEpKTtcbiAgICBbY29weVtpXSwgY29weVtqXV0gPSBbY29weVtqXSwgY29weVtpXV07XG4gIH1cbiAgY29uc3QgY291bnQgPSA1O1xuICBjb25zdCBjaG9zZW4gPSBjb3B5LnNsaWNlKDAsIGNvdW50KTtcbiAgLy8gR3VhcmFudGVlIG5vdCBhbHJlYWR5IHNvcnRlZFxuICBpZiAoaXNTb3J0ZWRBc2NlbmRpbmcoY2hvc2VuKSkge1xuICAgIFtjaG9zZW5bMF0sIGNob3NlbltjaG9zZW4ubGVuZ3RoIC0gMV1dID0gW2Nob3NlbltjaG9zZW4ubGVuZ3RoIC0gMV0sIGNob3NlblswXV07XG4gIH1cbiAgcmV0dXJuIHtcbiAgICByb3VuZCxcbiAgICB0aXRsZTogYE1hc3RlcnkgQmxlbmQgIyR7cm91bmR9YCxcbiAgICBoaW50OiBgQ29tcGFyZSBhbGwgJHtjb3VudH0gZmxhc2tzIHVzaW5nICR7cG9vbC5kZW59dGhzYCxcbiAgICBmcmFjdGlvbnM6IGNob3NlbixcbiAgICByZWNvbW1lbmRlZEdyaWREZW46IHBvb2wuZGVuLFxuICB9O1xufVxuIiwgImltcG9ydCB7IEdyZWVuaG91c2VBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgZm9ybWF0RnJhY3Rpb24gfSBmcm9tICcuL2ZyYWN0aW9ucyc7XG5pbXBvcnQgeyBHcmVlbmhvdXNlU2NlbmUgfSBmcm9tICcuL3NjZW5lcy9HcmVlbmhvdXNlU2NlbmUnO1xuaW1wb3J0IHsgR2FtZVN0YXRlU25hcHNob3QsIExldmVsQ29uZmlnLCBNaXNtYXRjaEluZm8gfSBmcm9tICcuL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIFVJQ29udHJvbGxlciB7XG4gIHByaXZhdGUgc2NlbmU6IEdyZWVuaG91c2VTY2VuZTtcbiAgcHJpdmF0ZSBhdWRpbzogR3JlZW5ob3VzZUF1ZGlvO1xuXG4gIHByaXZhdGUgdGl0bGVPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3RpdGxlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSE7XG4gIHByaXZhdGUgaHVkQm90dG9tID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1ib3R0b20nKSE7XG4gIHByaXZhdGUgaHVkUm91bmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvdW5kJykhO1xuICBwcml2YXRlIGh1ZEJsb29tcyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtYmxvb21zJykhO1xuICBwcml2YXRlIGh1ZFNjb3JlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1zY29yZScpITtcbiAgcHJpdmF0ZSBodWRQcm9tcHQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXByb21wdCcpITtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG5cbiAgcHJpdmF0ZSBidG5CZW5jaG1hcmsgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWJlbmNobWFyaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkdyaWQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWdyaWQnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcbiAgcHJpdmF0ZSBncmlkU3RlcHBlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdncmlkLXN0ZXBwZXInKSE7XG4gIHByaXZhdGUgZ3JpZERlbkxhYmVsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dyaWQtZGVuLWxhYmVsJykhO1xuICBwcml2YXRlIGJ0bkRlbkRvd24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRlbi1kb3duJykgYXMgSFRNTEJ1dHRvbkVsZW1lbnQ7XG4gIHByaXZhdGUgYnRuRGVuVXAgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWRlbi11cCcpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuICBwcml2YXRlIGJ0bkNoZWNrID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1jaGVjaycpIGFzIEhUTUxCdXR0b25FbGVtZW50O1xuXG4gIHByaXZhdGUgYmxvb21CYW5uZXIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmxvb20tYmFubmVyJykhO1xuICBwcml2YXRlIGJhbm5lclRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2Jhbm5lci10aXRsZScpITtcbiAgcHJpdmF0ZSBiYW5uZXJTdWIgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYmFubmVyLXN1YicpITtcblxuICBwcml2YXRlIGhpbnRDYXJkID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2hpbnQtY2FyZCcpITtcbiAgcHJpdmF0ZSBoaW50QmFycyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoaW50LWJhcnMnKSE7XG4gIHByaXZhdGUgaGludEZvb3RlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdoaW50LWZvb3RlcicpITtcbiAgcHJpdmF0ZSBidG5IaW50Q2xvc2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLWhpbnQtY2xvc2UnKSBhcyBIVE1MQnV0dG9uRWxlbWVudDtcblxuICBwcml2YXRlIGJhbm5lclRpbWVvdXQ6IG51bWJlciB8IG51bGwgPSBudWxsO1xuICBwcml2YXRlIGlzVG91Y2ggPSBmYWxzZTtcblxuICBjb25zdHJ1Y3RvcihzY2VuZTogR3JlZW5ob3VzZVNjZW5lLCBhdWRpbzogR3JlZW5ob3VzZUF1ZGlvKSB7XG4gICAgdGhpcy5zY2VuZSA9IHNjZW5lO1xuICAgIHRoaXMuYXVkaW8gPSBhdWRpbztcbiAgICB0aGlzLmlzVG91Y2ggPVxuICAgICAgdHlwZW9mIHdpbmRvdyAhPT0gJ3VuZGVmaW5lZCcgJiZcbiAgICAgIHdpbmRvdy5tYXRjaE1lZGlhPy4oJyhwb2ludGVyOiBjb2Fyc2UpJykubWF0Y2hlcztcblxuICAgIHRoaXMuYmluZERPTSgpO1xuICAgIHRoaXMuYmluZFNjZW5lRXZlbnRzKCk7XG4gICAgdGhpcy51cGRhdGVNdXRlSWNvbigpO1xuICB9XG5cbiAgcHJpdmF0ZSBiaW5kRE9NKCk6IHZvaWQge1xuICAgIGNvbnN0IHN0YXJ0QWN0aW9uID0gKCkgPT4ge1xuICAgICAgaWYgKHRoaXMuYnRuU3RhcnQuZGlzYWJsZWQpIHJldHVybjtcbiAgICAgIHRoaXMuc2NlbmUuc3RhcnRHYW1lKCk7XG4gICAgfTtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgc3RhcnRBY3Rpb24pO1xuXG4gICAgLy8gQWxsb3cgdGFwcGluZyBhbnl3aGVyZSBvbiB0aXRsZSBvdmVybGF5IHRvIHN0YXJ0IG9uY2UgcmVhZHlcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsIChlKSA9PiB7XG4gICAgICBpZiAoZS50YXJnZXQgPT09IHRoaXMudGl0bGVPdmVybGF5KSB7XG4gICAgICAgIHN0YXJ0QWN0aW9uKCk7XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkJlbmNobWFyay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUudG9nZ2xlQmVuY2htYXJrKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkdyaWQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICB0aGlzLnNjZW5lLnRvZ2dsZUdyaWQoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuRGVuRG93bi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuc3RlcEdyaWREZW5vbWluYXRvcigtMSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkRlblVwLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5zY2VuZS5zdGVwR3JpZERlbm9taW5hdG9yKDEpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5DaGVjay5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuc2NlbmUuY2hlY2tPcmRlcigpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgdGhpcy5hdWRpby50b2dnbGVNdXRlKCk7XG4gICAgICB0aGlzLnVwZGF0ZU11dGVJY29uKCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bkhpbnRDbG9zZS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIHRoaXMuYXVkaW8ucGxheUNsaWNrKCk7XG4gICAgICB0aGlzLmhpZGVIaW50KCk7XG4gICAgfSk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRTY2VuZUV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLnNjZW5lLmV2ZW50c0J1cy5vbigncmVhZHknLCAoc3RhdGU6IEdhbWVTdGF0ZVNuYXBzaG90KSA9PiB7XG4gICAgICB0aGlzLmJ0blN0YXJ0LmRpc2FibGVkID0gZmFsc2U7XG4gICAgICB0aGlzLnN5bmNTdGF0ZShzdGF0ZSk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjZW5lLmV2ZW50c0J1cy5vbignc3RhdGVDaGFuZ2VkJywgKHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCkgPT4ge1xuICAgICAgdGhpcy5zeW5jU3RhdGUoc3RhdGUpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5zY2VuZS5ldmVudHNCdXMub24oJ3JvdW5kQ2hhbmdlZCcsIChsZXZlbDogTGV2ZWxDb25maWcpID0+IHtcbiAgICAgIGNvbnN0IHZlcmIgPSB0aGlzLmlzVG91Y2ggPyAnRHJhZy90YXAnIDogJ0RyYWcvY2xpY2snO1xuICAgICAgdGhpcy5odWRQcm9tcHQuaW5uZXJIVE1MID0gYCR7dmVyYn06IDxzdHJvbmc+TGVhc3QgXHUyMTkyIEdyZWF0ZXN0PC9zdHJvbmc+IFx1MjAyMiAke2xldmVsLnRpdGxlfWA7XG4gICAgICB0aGlzLmhpZGVIaW50KCk7XG4gICAgfSk7XG5cbiAgICB0aGlzLnNjZW5lLmV2ZW50c0J1cy5vbihcbiAgICAgICdibG9vbVN1Y2Nlc3MnLFxuICAgICAgKGluZm86IHsgcm91bmQ6IG51bWJlcjsgZ2FpbmVkOiBudW1iZXI7IGJsb29tc0FkZGVkOiBudW1iZXIgfSkgPT4ge1xuICAgICAgICB0aGlzLmhpZGVIaW50KCk7XG4gICAgICAgIHRoaXMuYmFubmVyVGl0bGUudGV4dENvbnRlbnQgPSBgQWxjaGVtaWNhbCBCbG9vbSFgO1xuICAgICAgICB0aGlzLmJhbm5lclN1Yi50ZXh0Q29udGVudCA9IGArJHtpbmZvLmdhaW5lZH0gRXNzZW5jZSBcdTIwMjIgJHtpbmZvLmJsb29tc0FkZGVkfSByYXJlIGZsb3dlcnMgc3Byb3V0ZWRgO1xuICAgICAgICB0aGlzLmJsb29tQmFubmVyLmNsYXNzTGlzdC5hZGQoJ3Zpc2libGUnKTtcbiAgICAgICAgaWYgKHRoaXMuYmFubmVyVGltZW91dCAhPT0gbnVsbCkge1xuICAgICAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy5iYW5uZXJUaW1lb3V0KTtcbiAgICAgICAgfVxuICAgICAgICB0aGlzLmJhbm5lclRpbWVvdXQgPSB3aW5kb3cuc2V0VGltZW91dCgoKSA9PiB7XG4gICAgICAgICAgdGhpcy5ibG9vbUJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgICAgIH0sIDE4NTApO1xuICAgICAgfVxuICAgICk7XG5cbiAgICB0aGlzLnNjZW5lLmV2ZW50c0J1cy5vbignbWlzbWF0Y2gnLCAobWlzbWF0Y2g6IE1pc21hdGNoSW5mbykgPT4ge1xuICAgICAgdGhpcy5zaG93TWlzbWF0Y2hIaW50KG1pc21hdGNoKTtcbiAgICB9KTtcblxuICAgIHRoaXMuc2NlbmUuZXZlbnRzQnVzLm9uKCdoaWRlSGludCcsICgpID0+IHtcbiAgICAgIHRoaXMuaGlkZUhpbnQoKTtcbiAgICB9KTtcbiAgfVxuXG4gIHByaXZhdGUgc3luY1N0YXRlKHN0YXRlOiBHYW1lU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IHBsYXlpbmcgPSBzdGF0ZS5zY3JlZW4gPT09ICdwbGF5aW5nJztcbiAgICB0aGlzLnRpdGxlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCdoaWRkZW4nLCBwbGF5aW5nKTtcbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgcGxheWluZyk7XG4gICAgdGhpcy5odWRCb3R0b20uY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIHBsYXlpbmcpO1xuXG4gICAgdGhpcy5odWRSb3VuZC50ZXh0Q29udGVudCA9IFN0cmluZyhzdGF0ZS5yb3VuZCk7XG4gICAgdGhpcy5odWRCbG9vbXMudGV4dENvbnRlbnQgPSBTdHJpbmcoc3RhdGUuYmxvb21zKTtcbiAgICB0aGlzLmh1ZFNjb3JlLnRleHRDb250ZW50ID0gU3RyaW5nKHN0YXRlLnNjb3JlKTtcblxuICAgIHRoaXMuYnRuQmVuY2htYXJrLmNsYXNzTGlzdC50b2dnbGUoJ2FjdGl2ZScsIHN0YXRlLmJlbmNobWFya09uKTtcbiAgICB0aGlzLmJ0bkdyaWQuY2xhc3NMaXN0LnRvZ2dsZSgnYWN0aXZlJywgc3RhdGUuZ3JpZE9uKTtcbiAgICB0aGlzLmdyaWRTdGVwcGVyLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBzdGF0ZS5ncmlkT24pO1xuICAgIHRoaXMuZ3JpZERlbkxhYmVsLnRleHRDb250ZW50ID0gYCR7c3RhdGUuZ3JpZERlbm9taW5hdG9yfXRoc2A7XG5cbiAgICB0aGlzLmJ0bkNoZWNrLmRpc2FibGVkID0gc3RhdGUuaXNFdmFsdWF0aW5nO1xuICB9XG5cbiAgcHJpdmF0ZSBzaG93TWlzbWF0Y2hIaW50KG06IE1pc21hdGNoSW5mbyk6IHZvaWQge1xuICAgIGNvbnN0IGxlZnRUZXh0ID0gZm9ybWF0RnJhY3Rpb24obS5sZWZ0KTtcbiAgICBjb25zdCByaWdodFRleHQgPSBmb3JtYXRGcmFjdGlvbihtLnJpZ2h0KTtcbiAgICBjb25zdCBsZWZ0RXF1aXYgPSBgJHttLmxlZnRTY2FsZWR9LyR7bS5jb21tb25EZW59YDtcbiAgICBjb25zdCByaWdodEVxdWl2ID0gYCR7bS5yaWdodFNjYWxlZH0vJHttLmNvbW1vbkRlbn1gO1xuXG4gICAgY29uc3QgYnVpbGRSb3cgPSAoXG4gICAgICBvcmlnOiBzdHJpbmcsXG4gICAgICBlcXVpdjogc3RyaW5nLFxuICAgICAgZmlsbGVkOiBudW1iZXIsXG4gICAgICB0b3RhbDogbnVtYmVyLFxuICAgICAgZmlsbENsYXNzOiBzdHJpbmdcbiAgICApOiBzdHJpbmcgPT4ge1xuICAgICAgbGV0IHNlZ3MgPSAnJztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgdG90YWw7IGkrKykge1xuICAgICAgICBzZWdzICs9IGA8ZGl2IGNsYXNzPVwiaGludC1zZWcgJHtpIDwgZmlsbGVkID8gZmlsbENsYXNzIDogJyd9XCI+PC9kaXY+YDtcbiAgICAgIH1cbiAgICAgIGNvbnN0IGxhYmVsID1cbiAgICAgICAgb3JpZyA9PT0gZXF1aXYgPyBgPHNwYW4+JHtvcmlnfTwvc3Bhbj5gIDogYCR7b3JpZ30gPSA8c3Bhbj4ke2VxdWl2fTwvc3Bhbj5gO1xuICAgICAgcmV0dXJuIGBcbiAgICAgICAgPGRpdiBjbGFzcz1cImhpbnQtYmFyLXJvd1wiPlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJoaW50LWZyYWMtbGFiZWxcIj4ke2xhYmVsfTwvZGl2PlxuICAgICAgICAgIDxkaXYgY2xhc3M9XCJoaW50LWJhci10cmFja1wiPiR7c2Vnc308L2Rpdj5cbiAgICAgICAgPC9kaXY+XG4gICAgICBgO1xuICAgIH07XG5cbiAgICB0aGlzLmhpbnRCYXJzLmlubmVySFRNTCA9XG4gICAgICBidWlsZFJvdyhsZWZ0VGV4dCwgbGVmdEVxdWl2LCBtLmxlZnRTY2FsZWQsIG0uY29tbW9uRGVuLCAnZmlsbGVkLWFtYmVyJykgK1xuICAgICAgYnVpbGRSb3cocmlnaHRUZXh0LCByaWdodEVxdWl2LCBtLnJpZ2h0U2NhbGVkLCBtLmNvbW1vbkRlbiwgJ2ZpbGxlZC1lbWVyYWxkJyk7XG5cbiAgICB0aGlzLmhpbnRGb290ZXIuaW5uZXJIVE1MID0gYDxzdHJvbmc+JHtsZWZ0RXF1aXZ9PC9zdHJvbmc+IGlzIGdyZWF0ZXIgdGhhbiA8c3Ryb25nPiR7cmlnaHRFcXVpdn08L3N0cm9uZz4gXHUyMDE0IHN3YXAgdGhlbSBzbyB0aGUgc21hbGxlciBmcmFjdGlvbiBjb21lcyBmaXJzdCFgO1xuICAgIHRoaXMuaGludENhcmQuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICB9XG5cbiAgcHJpdmF0ZSBoaWRlSGludCgpOiB2b2lkIHtcbiAgICB0aGlzLmhpbnRDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlTXV0ZUljb24oKTogdm9pZCB7XG4gICAgY29uc3QgbXV0ZWQgPSB0aGlzLmF1ZGlvLmlzTXV0ZWQoKTtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBtdXRlZCA/ICdcdUQ4M0RcdUREMDcnIDogJ1x1RDgzRFx1REQwQSc7XG4gIH1cbn1cbiJdLAogICJtYXBwaW5ncyI6ICI7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7O0FBQUE7QUFBQTtBQUFBLGFBQU8sVUFBVSxXQUFXO0FBQUE7QUFBQTs7O0FDQTVCO0FBQUE7QUFBQTtBQUVBLFVBQUksTUFBTSxPQUFPLFVBQVU7QUFBM0IsVUFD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QUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsUUFDVCxFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxRQUNqQixFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxRQUNqQixFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxNQUNuQjtBQUFBLE1BQ0Esb0JBQW9CO0FBQUEsSUFDdEI7QUFBQSxJQUNBO0FBQUEsTUFDRSxPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsUUFDVCxFQUFFLEtBQUssR0FBRyxLQUFLLEdBQUc7QUFBQSxRQUNsQixFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxRQUNqQixFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxRQUNqQixFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxNQUNuQjtBQUFBLE1BQ0Esb0JBQW9CO0FBQUEsSUFDdEI7QUFBQSxJQUNBO0FBQUEsTUFDRSxPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsUUFDVCxFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxRQUNqQixFQUFFLEtBQUssR0FBRyxLQUFLLEdBQUc7QUFBQSxRQUNsQixFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxRQUNqQixFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxNQUNuQjtBQUFBLE1BQ0Esb0JBQW9CO0FBQUEsSUFDdEI7QUFBQSxJQUNBO0FBQUEsTUFDRSxPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsUUFDVCxFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxRQUNqQixFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxRQUNqQixFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxRQUNqQixFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxNQUNuQjtBQUFBLE1BQ0Esb0JBQW9CO0FBQUEsSUFDdEI7QUFBQSxJQUNBO0FBQUEsTUFDRSxPQUFPO0FBQUEsTUFDUCxPQUFPO0FBQUEsTUFDUCxNQUFNO0FBQUEsTUFDTixXQUFXO0FBQUEsUUFDVCxFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxRQUNqQixFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxRQUNqQixFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxRQUNqQixFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxRQUNqQixFQUFFLEtBQUssR0FBRyxLQUFLLEVBQUU7QUFBQSxNQUNuQjtBQUFBLE1BQ0Esb0JBQW9CO0FBQUEsSUFDdEI7QUFBQSxFQUNGO0FBR0EsV0FBUyxhQUFhLE1BQTRCO0FBQ2hELFFBQUksSUFBSSxTQUFTO0FBQ2pCLFdBQU8sTUFBTTtBQUNYLFVBQUssSUFBSSxVQUFVLGVBQWdCO0FBQ25DLGFBQU8sSUFBSTtBQUFBLElBQ2I7QUFBQSxFQUNGO0FBRU8sV0FBUyxlQUFlLE9BQTRCO0FBQ3pELFFBQUksU0FBUyxLQUFLLFNBQVMsT0FBTyxRQUFRO0FBQ3hDLGFBQU8sT0FBTyxRQUFRLENBQUM7QUFBQSxJQUN6QjtBQUNBLFVBQU0sTUFBTSxhQUFhLFFBQVEsT0FBTyxLQUFLO0FBQzdDLFVBQU0sUUFBOEM7QUFBQSxNQUNsRDtBQUFBLFFBQ0UsS0FBSztBQUFBLFFBQ0wsT0FBTztBQUFBLFVBQ0wsRUFBRSxLQUFLLEdBQUcsS0FBSyxFQUFFO0FBQUEsVUFDakIsRUFBRSxLQUFLLEdBQUcsS0FBSyxFQUFFO0FBQUEsVUFDakIsRUFBRSxLQUFLLEdBQUcsS0FBSyxFQUFFO0FBQUEsVUFDakIsRUFBRSxLQUFLLEdBQUcsS0FBSyxHQUFHO0FBQUEsVUFDbEIsRUFBRSxLQUFLLEdBQUcsS0FBSyxFQUFFO0FBQUEsVUFDakIsRUFBRSxLQUFLLEdBQUcsS0FBSyxHQUFHO0FBQUEsVUFDbEIsRUFBRSxLQUFLLEdBQUcsS0FBSyxFQUFFO0FBQUEsVUFDakIsRUFBRSxLQUFLLEdBQUcsS0FBSyxFQUFFO0FBQUEsVUFDakIsRUFBRSxLQUFLLEdBQUcsS0FBSyxFQUFFO0FBQUEsVUFDakIsRUFBRSxLQUFLLElBQUksS0FBSyxHQUFHO0FBQUEsUUFDckI7QUFBQSxNQUNGO0FBQUEsTUFDQTtBQUFBLFFBQ0UsS0FBSztBQUFBLFFBQ0wsT0FBTztBQUFBLFVBQ0wsRUFBRSxLQUFLLEdBQUcsS0FBSyxFQUFFO0FBQUEsVUFDakIsRUFBRSxLQUFLLEdBQUcsS0FBSyxHQUFHO0FBQUEsVUFDbEIsRUFBRSxLQUFLLEdBQUcsS0FBSyxFQUFFO0FBQUEsVUFDakIsRUFBRSxLQUFLLEdBQUcsS0FBSyxFQUFFO0FBQUEsVUFDakIsRUFBRSxLQUFLLEdBQUcsS0FBSyxFQUFFO0FBQUEsVUFDakIsRUFBRSxLQUFLLEdBQUcsS0FBSyxHQUFHO0FBQUEsVUFDbEIsRUFBRSxLQUFLLEdBQUcsS0FBSyxFQUFFO0FBQUEsVUFDakIsRUFBRSxLQUFLLEdBQUcsS0FBSyxHQUFHO0FBQUEsUUFDcEI7QUFBQSxNQUNGO0FBQUEsTUFDQTtBQUFBLFFBQ0UsS0FBSztBQUFBLFFBQ0wsT0FBTztBQUFBLFVBQ0wsRUFBRSxLQUFLLEdBQUcsS0FBSyxFQUFFO0FBQUEsVUFDakIsRUFBRSxLQUFLLEdBQUcsS0FBSyxFQUFFO0FBQUEsVUFDakIsRUFBRSxLQUFLLEdBQUcsS0FBSyxFQUFFO0FBQUEsVUFDakIsRUFBRSxLQUFLLEdBQUcsS0FBSyxFQUFFO0FBQUEsVUFDakIsRUFBRSxLQUFLLEdBQUcsS0FBSyxFQUFFO0FBQUEsVUFDakIsRUFBRSxLQUFLLEdBQUcsS0FBSyxFQUFFO0FBQUEsVUFDakIsRUFBRSxLQUFLLEdBQUcsS0FBSyxFQUFFO0FBQUEsUUFDbkI7QUFBQSxNQUNGO0FBQUEsSUFDRjtBQUNBLFVBQU0sT0FBTyxPQUFPLFFBQVEsS0FBSyxNQUFNLE1BQU07QUFDN0MsVUFBTSxPQUFPLENBQUMsR0FBRyxLQUFLLEtBQUs7QUFDM0IsYUFBUyxJQUFJLEtBQUssU0FBUyxHQUFHLElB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Y0FBTSxLQUFLLFVBQVU7QUFDckIsaUJBQVMsSUFBSSxHQUFHLElBQUksT0FBTyxLQUFLO0FBQzlCLGdCQUFNLGVBQWUsRUFBRTtBQUFBLFFBQ3pCO0FBQUEsTUFDRjtBQUFBLE1BQ0EsUUFBUTtBQUNOLGFBQUssTUFBTSxNQUFNLGlCQUFpQjtBQUFBLE1BQ3BDO0FBQUEsTUFDQSxTQUFTO0FBQ1AsYUFBSyxNQUFNLE9BQU8saUJBQWlCO0FBQUEsTUFDckM7QUFBQSxNQUNBLFlBQVk7QUFDVixjQUFNLFVBQVU7QUFBQSxNQUNsQjtBQUFBLE1BQ0EsYUFBYTtBQUNYLGNBQU0sV0FBVztBQUFBLE1BQ25CO0FBQUEsTUFDQSxrQkFBa0I7QUFDaEIsY0FBTSxnQkFBZ0I7QUFBQSxNQUN4QjtBQUFBLE1BQ0EsYUFBYTtBQUNYLGNBQU0sV0FBVztBQUFBLE1BQ25CO0FBQUEsTUFDQSxvQkFBb0IsT0FBZTtBQUNqQyxjQUFNLG9CQUFvQixLQUFLO0FBQUEsTUFDakM7QUFBQSxNQUNBLFVBQVUsR0FBVyxHQUFXO0FBQzlCLGNBQU0sVUFBVSxHQUFHLENBQUM7QUFBQSxNQUN0QjtBQUFBLE1BQ0EscUJBQXFCO0FBQ25CLGNBQU0sbUJBQW1CO0FBQUEsTUFDM0I7QUFBQSxJQUNGO0FBRUEsV0FBTyxPQUFPO0FBQUEsRUFDaEI7QUFFQSxPQUFLLEtBQUs7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
