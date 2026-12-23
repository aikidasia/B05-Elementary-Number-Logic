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

  // ../tmp/pf-build-phaser-shim-jybjL6/phaser-global-shim.cjs
  var require_phaser_global_shim = __commonJS({
    "../tmp/pf-build-phaser-shim-jybjL6/phaser-global-shim.cjs"(exports, module) {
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
  var OrchardAudio = class {
    manager;
    loaded = false;
    bgmStarted = false;
    constructor() {
      this.manager = createAudio({
        bgmVolume: 0.34,
        sfxVolume: 0.72,
        muteStorageKey: "odd_even_orchard_muted",
        defaultSfxMinGapMs: 45
      });
    }
    async init() {
      if (this.loaded) return;
      this.loaded = true;
      await this.manager.load({
        bgm: "assets/audio/orchard_bgm.mp3",
        click: "assets/audio/click.wav",
        pop: "assets/audio/pop.wav",
        pair: "assets/audio/pair.wav",
        chute_good: "assets/audio/chute_good.wav",
        jam_clang: "assets/audio/jam_clang.wav",
        tap_gear: "assets/audio/tap_gear.wav",
        squirrel_squeak: "assets/audio/squirrel_squeak.wav",
        vip_bell: "assets/audio/vip_bell.wav",
        upgrade_chime: "assets/audio/upgrade_chime.wav",
        frost_crack: "assets/audio/frost_crack.wav"
      });
    }
    unlockAndStartBgm() {
      this.manager.unlock();
      if (!this.bgmStarted) {
        this.bgmStarted = true;
        this.manager.playBgm("bgm", { loop: true, volume: 0.34, fadeMs: 450 });
      }
    }
    play(key, rate = 1, jitter = 0.05) {
      this.manager.unlock();
      this.manager.playSfx(key, { rate, jitter });
    }
    toggleMute() {
      this.manager.unlock();
      const next = !this.manager.isMuted();
      this.manager.setMuted(next);
      return next;
    }
    isMuted() {
      return this.manager.isMuted();
    }
  };
  var orchardAudio = new OrchardAudio();

  // src/scenes/OrchardScene.ts
  var import_phaser = __toESM(require_phaser_global_shim());

  // src/config.ts
  var ROUNDS = [
    {
      round: 1,
      title: "Sunny Morning Harvest",
      goal: 6,
      minCount: 2,
      maxCount: 10,
      sumChance: 0,
      weatherSchedule: ["sunny", "rain"],
      vipId: "grandma",
      conveyorSpeed: 42
    },
    {
      round: 2,
      title: "Breezy Twin-Basket Trail",
      goal: 7,
      minCount: 3,
      maxCount: 12,
      sumChance: 0.4,
      weatherSchedule: ["sunny", "leaf_gust"],
      vipId: "baron",
      conveyorSpeed: 48
    },
    {
      round: 3,
      title: "Crisp Frosty Morning",
      goal: 8,
      minCount: 4,
      maxCount: 14,
      sumChance: 0.45,
      weatherSchedule: ["frosty", "sunny"],
      vipId: "ranger",
      conveyorSpeed: 52
    },
    {
      round: 4,
      title: "Autumn Shower Rush",
      goal: 9,
      minCount: 5,
      maxCount: 16,
      sumChance: 0.55,
      weatherSchedule: ["rain", "leaf_gust", "frosty"],
      vipId: "grandma",
      conveyorSpeed: 58
    },
    {
      round: 5,
      title: "Grand Orchard Festival",
      goal: 10,
      minCount: 6,
      maxCount: 18,
      sumChance: 0.65,
      weatherSchedule: ["leaf_gust", "frosty", "rain"],
      vipId: "baron",
      conveyorSpeed: 64
    }
  ];
  var VIPS = {
    grandma: {
      id: "grandma",
      name: "Grandma Higgins",
      targetParity: "even",
      quote: "Sort my EVEN harvest into twin-crates for apple pie!",
      bonusPoints: 150
    },
    baron: {
      id: "baron",
      name: "The Cider Baron",
      targetParity: "odd",
      quote: "I demand an ODD basket with one lucky cider apple!",
      bonusPoints: 175
    },
    ranger: {
      id: "ranger",
      name: "Forest Ranger",
      targetParity: "any_sum",
      quote: "Test my double-basket trail sum at the sorting gate!",
      bonusPoints: 200
    }
  };
  var UPGRADES = [
    {
      id: "turbo",
      name: "Turbo Conveyors",
      cost: 40,
      desc: "+25% cart speed & +20% bonus points on every basket!"
    },
    {
      id: "horseshoe",
      name: "Lucky Horseshoes",
      cost: 50,
      desc: "Shooing squirrels drops +25 coins & faster streak bonuses!"
    },
    {
      id: "braces",
      name: "Sturdy Gate Braces",
      cost: 45,
      desc: "+1 max Chute Health & jams clear 40% faster!"
    }
  ];
  var WEATHER_LABELS = {
    sunny: "Sunny Orchard",
    leaf_gust: "Leaf Gusts!",
    frosty: "Frosty Belt!",
    rain: "Rain Bonus 2x"
  };
  var STORAGE_HIGH_SCORE_KEY = "odd_even_orchard_high_score_v1";

  // ../home/sandbox/node_modules/eventemitter3/index.mjs
  var import_index = __toESM(require_eventemitter3(), 1);
  var eventemitter3_default = import_index.default;

  // src/events.ts
  var bus = new eventemitter3_default();

  // src/scenes/OrchardScene.ts
  var OrchardScene = class extends import_phaser.default.Scene {
    // Layout metrics (normalized in viewport pixels)
    viewW = 1280;
    viewH = 720;
    yardRect = new import_phaser.default.Geom.Rectangle(160, 110, 960, 440);
    beltY = 230;
    evenChutePos = { x: 185, y: 360 };
    oddChutePos = { x: 1095, y: 360 };
    // World visuals
    bgImage;
    beltGraphics;
    beltOffset = 0;
    evenChuteContainer;
    oddChuteContainer;
    gateArchGraphics;
    keeperSprite;
    keeperTarget = null;
    carriedIcon;
    weatherTint;
    // Dynamic entities
    baskets = [];
    squirrels = [];
    weatherParticles = [];
    nextBasketId = 1;
    // Simulation state
    screen = "title";
    round = 1;
    score = 0;
    highScore = 0;
    coins = 0;
    streak = 0;
    lives = 3;
    maxLives = 3;
    sortedThisRound = 0;
    goalThisRound = 6;
    totalSorted = 0;
    totalMistakes = 0;
    victory = false;
    weather = "sunny";
    weatherTimer = 0;
    weatherIdx = 0;
    activeBasketId = null;
    carryingBasketId = null;
    vipOrder = null;
    vipSpawnedThisRound = false;
    jam = null;
    upgrades = { turbo: false, horseshoe: false, braces: false };
    spawnTimer = 0;
    paused = false;
    // Input keys
    cursors;
    wasd;
    gamepadPrevSort = false;
    // Bound listener refs for clean teardown
    onResizeBound;
    busHandlers = [];
    constructor() {
      super({ key: "OrchardScene" });
    }
    preload() {
      this.load.image("orchard_bg", "assets/backgrounds/orchard_bg.png");
      this.load.image("keeper_cart", "assets/sprites/keeper_cart.png");
      this.load.image("basket", "assets/sprites/basket.png");
      this.load.image("apple_red", "assets/sprites/apple_red.png");
      this.load.image("apple_gold", "assets/sprites/apple_gold.png");
      this.load.image("squirrel", "assets/sprites/squirrel.png");
      this.load.image("leaf_gold", "assets/sprites/leaf_gold.png");
      this.load.image("twin_crate", "assets/sprites/twin_crate.png");
      this.load.image("cider_press", "assets/sprites/cider_press.png");
    }
    create() {
      this.baskets = [];
      this.squirrels = [];
      this.weatherParticles = [];
      this.nextBasketId = 1;
      this.paused = false;
      this.screen = "title";
      loadState(STORAGE_HIGH_SCORE_KEY, 0).then((val) => {
        if (Number.isFinite(val) && val > this.highScore) {
          this.highScore = val;
          this.emitState();
        }
      });
      this.bgImage = this.add.image(0, 0, "orchard_bg").setOrigin(0.5, 0.5).setDepth(0);
      this.beltGraphics = this.add.graphics().setDepth(2);
      this.gateArchGraphics = this.add.graphics().setDepth(3);
      this.evenChuteContainer = this.createChuteStation("even");
      this.oddChuteContainer = this.createChuteStation("odd");
      this.keeperSprite = this.add.image(640, 420, "keeper_cart").setDepth(12).setOrigin(0.5, 0.5);
      this.carriedIcon = this.add.container(0, 0).setDepth(13).setVisible(false);
      const carriedBasketImg = this.add.image(0, 0, "basket").setDisplaySize(44, 44);
      const carriedAppleImg = this.add.image(0, -2, "apple_red").setDisplaySize(22, 22);
      this.carriedIcon.add([carriedBasketImg, carriedAppleImg]);
      this.weatherTint = this.add.rectangle(0, 0, 1280, 720, 0, 0).setOrigin(0, 0).setDepth(18);
      this.spawnInitialWeatherParticles();
      this.input.on("pointerdown", (pointer) => {
        orchardAudio.unlockAndStartBgm();
        if (this.screen === "playing" || this.screen === "jammed") {
          for (const sq of this.squirrels) {
            if (sq.alive && import_phaser.default.Math.Distance.Between(pointer.x, pointer.y, sq.sprite.x, sq.sprite.y) < 46) {
              this.shooSquirrel(sq);
              return;
            }
          }
          if (this.screen === "playing") {
            for (const b of this.baskets) {
              if (import_phaser.default.Math.Distance.Between(pointer.x, pointer.y, b.data.x, b.data.y) < 48) {
                this.interactWithBasket(b);
                return;
              }
            }
            if (import_phaser.default.Math.Distance.Between(pointer.x, pointer.y, this.evenChutePos.x, this.evenChutePos.y) < 74) {
              this.sortActiveBasket("even");
              return;
            }
            if (import_phaser.default.Math.Distance.Between(pointer.x, pointer.y, this.oddChutePos.x, this.oddChutePos.y) < 74) {
              this.sortActiveBasket("odd");
              return;
            }
          }
          this.keeperTarget = {
            x: import_phaser.default.Math.Clamp(pointer.x, this.yardRect.left + 40, this.yardRect.right - 40),
            y: import_phaser.default.Math.Clamp(pointer.y, this.yardRect.top + 36, this.yardRect.bottom - 36)
          };
        }
      });
      this.input.on("pointermove", (pointer) => {
        if (pointer.isDown && (this.screen === "playing" || this.screen === "jammed")) {
          this.keeperTarget = {
            x: import_phaser.default.Math.Clamp(pointer.x, this.yardRect.left + 40, this.yardRect.right - 40),
            y: import_phaser.default.Math.Clamp(pointer.y, this.yardRect.top + 36, this.yardRect.bottom - 36)
          };
        }
      });
      if (this.input.keyboard) {
        this.cursors = this.input.keyboard.createCursorKeys();
        this.wasd = {
          w: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.W),
          a: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.A),
          s: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.S),
          d: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.D),
          e: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.E),
          o: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.O),
          one: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ONE),
          two: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.TWO),
          space: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.SPACE),
          enter: this.input.keyboard.addKey(import_phaser.default.Input.Keyboard.KeyCodes.ENTER)
        };
        this.wasd.e.on("down", () => {
          if (this.screen === "playing") this.sortActiveBasket("even");
          else if (this.screen === "jammed" && this.jam?.phase === "puzzle") this.answerJamPuzzle("even");
        });
        this.wasd.one.on("down", () => {
          if (this.screen === "playing") this.sortActiveBasket("even");
          else if (this.screen === "jammed" && this.jam?.phase === "puzzle") this.answerJamPuzzle("even");
        });
        this.wasd.o.on("down", () => {
          if (this.screen === "playing") this.sortActiveBasket("odd");
          else if (this.screen === "jammed" && this.jam?.phase === "puzzle") this.answerJamPuzzle("odd");
        });
        this.wasd.two.on("down", () => {
          if (this.screen === "playing") this.sortActiveBasket("odd");
          else if (this.screen === "jammed" && this.jam?.phase === "puzzle") this.answerJamPuzzle("odd");
        });
        this.wasd.space.on("down", () => {
          orchardAudio.unlockAndStartBgm();
          if (this.screen === "title") this.startNewGame();
          else if (this.screen === "jammed") this.handleUnjamTap();
          else if (this.screen === "playing") this.pairTwoActive();
        });
        this.wasd.enter.on("down", () => {
          orchardAudio.unlockAndStartBgm();
          if (this.screen === "title") this.startNewGame();
          else if (this.screen === "upgrade") this.startNextRound();
          else if (this.screen === "gameover") this.startNewGame();
        });
      }
      this.bindBus("ui:start", () => this.startNewGame());
      this.bindBus("ui:sort", (choice) => this.sortActiveBasket(choice));
      this.bindBus("ui:pairTwo", () => this.pairTwoActive());
      this.bindBus("ui:pairAll", () => this.pairAllActive());
      this.bindBus("ui:unjamTap", () => this.handleUnjamTap());
      this.bindBus("ui:puzzleAnswer", (choice) => this.answerJamPuzzle(choice));
      this.bindBus("ui:buyUpgrade", (id) => this.buyUpgrade(id));
      this.bindBus("ui:nextRound", () => this.startNextRound());
      this.bindBus("ui:restart", () => this.startNewGame());
      this.layout(this.scale.width, this.scale.height);
      this.onResizeBound = (gameSize) => {
        this.layout(gameSize.width, gameSize.height);
      };
      this.scale.on("resize", this.onResizeBound);
      this.events.once("shutdown", () => {
        if (this.onResizeBound) {
          this.scale.off("resize", this.onResizeBound);
        }
        for (const h of this.busHandlers) {
          bus.off(h.event, h.fn);
        }
        this.busHandlers = [];
      });
      this.emitState();
    }
    bindBus(event, fn) {
      bus.on(event, fn);
      this.busHandlers.push({ event, fn });
    }
    createChuteStation(parity) {
      const container = this.add.container(0, 0).setDepth(5);
      const isEven = parity === "even";
      const plate = this.add.graphics();
      const fillCol = isEven ? 3897898 : 11020830;
      const trimCol = isEven ? 7588185 : 15232079;
      plate.fillStyle(5122838, 1);
      plate.fillRoundedRect(-64, -56, 128, 112, 16);
      plate.fillStyle(fillCol, 1);
      plate.fillRoundedRect(-58, -50, 116, 100, 12);
      plate.lineStyle(3, trimCol, 1);
      plate.strokeRoundedRect(-56, -48, 112, 96, 11);
      const icon = this.add.image(0, -10, isEven ? "twin_crate" : "cider_press").setDisplaySize(64, 64);
      const title = this.add.text(0, 32, isEven ? "EVEN CHUTE" : "ODD CHUTE", {
        fontFamily: "Lilita One, sans-serif",
        fontSize: "16px",
        color: "#fff8e7",
        stroke: "#3a1f0f",
        strokeThickness: 4
      }).setOrigin(0.5);
      container.add([plate, icon, title]);
      return container;
    }
    layout(w, h) {
      this.viewW = Math.max(320, w);
      this.viewH = Math.max(240, h);
      if (this.bgImage) {
        const scaleX = this.viewW / this.bgImage.width;
        const scaleY = this.viewH / this.bgImage.height;
        const scale = Math.max(scaleX, scaleY);
        this.bgImage.setPosition(this.viewW / 2, this.viewH / 2).setScale(scale);
      }
      const topSafe = Math.max(66, this.viewH * 0.11);
      const bottomSafe = Math.max(118, this.viewH * 0.22);
      const sideMargin = Math.max(28, this.viewW * 0.08);
      const yardW = Math.max(260, this.viewW - sideMargin * 2);
      const yardH = Math.max(140, this.viewH - topSafe - bottomSafe);
      this.yardRect.setTo(sideMargin, topSafe, yardW, yardH);
      this.beltY = this.yardRect.top + this.yardRect.height * 0.34;
      const chuteInset = Math.min(82, yardW * 0.14);
      this.evenChutePos = {
        x: this.yardRect.left + chuteInset,
        y: this.yardRect.top + this.yardRect.height * 0.72
      };
      this.oddChutePos = {
        x: this.yardRect.right - chuteInset,
        y: this.yardRect.top + this.yardRect.height * 0.72
      };
      const chuteScale = import_phaser.default.Math.Clamp(Math.min(this.viewW / 1100, this.viewH / 640), 0.68, 1.05);
      this.evenChuteContainer?.setPosition(this.evenChutePos.x, this.evenChutePos.y).setScale(chuteScale);
      this.oddChuteContainer?.setPosition(this.oddChutePos.x, this.oddChutePos.y).setScale(chuteScale);
      const keeperScale = import_phaser.default.Math.Clamp(Math.min(this.viewW / 1280, this.viewH / 720) * 0.34, 0.22, 0.36);
      if (this.keeperSprite) {
        this.keeperSprite.setScale(keeperScale);
        this.keeperSprite.x = import_phaser.default.Math.Clamp(this.keeperSprite.x, this.yardRect.left + 40, this.yardRect.right - 40);
        this.keeperSprite.y = import_phaser.default.Math.Clamp(this.keeperSprite.y, this.yardRect.top + 40, this.yardRect.bottom - 30);
      }
      if (this.weatherTint) {
        this.weatherTint.setSize(this.viewW, this.viewH);
      }
      this.drawBeltAndGate();
    }
    drawBeltAndGate() {
      if (!this.beltGraphics || !this.gateArchGraphics) return;
      const g = this.beltGraphics;
      g.clear();
      const bx = this.yardRect.left + 12;
      const bw = this.yardRect.width - 24;
      const bh = 68;
      const by = this.beltY - bh / 2;
      g.fillStyle(5122838, 1);
      g.fillRoundedRect(bx - 4, by - 6, bw + 8, bh + 12, 14);
      g.fillStyle(this.weather === "frosty" ? 7252172 : 8210211, 1);
      g.fillRoundedRect(bx, by, bw, bh, 10);
      const slatSpacing = 34;
      const slatColor = this.weather === "frosty" ? 10473963 : 10708020;
      g.fillStyle(slatColor, 1);
      const offset = this.beltOffset % slatSpacing;
      for (let sx = bx + offset; sx < bx + bw - 10; sx += slatSpacing) {
        g.fillRoundedRect(sx, by + 6, 18, bh - 12, 4);
      }
      const gate = this.gateArchGraphics;
      gate.clear();
      const gx = this.yardRect.centerX;
      gate.fillStyle(5122838, 0.9);
      gate.fillRoundedRect(gx - 54, by - 16, 108, 16, 6);
      gate.fillStyle(15116311, 1);
      gate.fillRoundedRect(gx - 48, by - 13, 96, 10, 4);
    }
    // --- Public Game Lifecycle ---
    startNewGame() {
      this.round = 1;
      this.score = 0;
      this.coins = 20;
      this.streak = 0;
      this.maxLives = 3;
      this.lives = 3;
      this.totalSorted = 0;
      this.totalMistakes = 0;
      this.victory = false;
      this.upgrades = { turbo: false, horseshoe: false, braces: false };
      this.beginRound(1);
    }
    beginRound(roundNum) {
      this.clearBaskets();
      this.clearSquirrels();
      this.jam = null;
      this.carryingBasketId = null;
      this.activeBasketId = null;
      this.carriedIcon.setVisible(false);
      const cfg = ROUNDS[Math.min(roundNum - 1, ROUNDS.length - 1)];
      this.round = roundNum;
      this.sortedThisRound = 0;
      this.goalThisRound = cfg.goal;
      this.weatherIdx = 0;
      this.setWeather(cfg.weatherSchedule[0]);
      this.weatherTimer = 11;
      this.vipSpawnedThisRound = false;
      this.vipOrder = null;
      this.spawnTimer = 0.2;
      this.screen = "playing";
      this.keeperSprite.setPosition(this.yardRect.centerX, this.yardRect.top + this.yardRect.height * 0.74);
      this.keeperTarget = null;
      this.spawnBasket(0);
      this.spawnBasket(1);
      bus.emit("toast:show", `Round ${this.round}: ${cfg.title}!`, "good");
      this.emitState();
    }
    startNextRound() {
      if (this.round >= ROUNDS.length) {
        this.victory = true;
        this.screen = "gameover";
        this.saveHighScoreIfNeeded();
        this.emitState();
        return;
      }
      this.beginRound(this.round + 1);
    }
    setWeather(w) {
      this.weather = w;
      if (w === "frosty") {
        this.weatherTint.setFillStyle(8177909, 0.14);
        bus.emit("toast:show", "Frosty Conveyors! Tap icy baskets to thaw!", "warn");
      } else if (w === "leaf_gust") {
        this.weatherTint.setFillStyle(15244092, 0.1);
        bus.emit("toast:show", "Golden Leaf Gusts! Count & pair the apples!", "warn");
      } else if (w === "rain") {
        this.weatherTint.setFillStyle(4618677, 0.12);
        bus.emit("toast:show", "Gentle Rain Showers! Clean apples worth 2x!", "vip");
      } else {
        this.weatherTint.setFillStyle(0, 0);
      }
      this.drawBeltAndGate();
      this.emitState();
    }
    spawnBasket(initialSlot) {
      if (this.baskets.length >= 3) return;
      const cfg = ROUNDS[Math.min(this.round - 1, ROUNDS.length - 1)];
      let isVip = false;
      let vipId = null;
      if (!this.vipSpawnedThisRound && this.sortedThisRound >= Math.floor(cfg.goal / 2) - 1 && initialSlot === void 0) {
        this.vipSpawnedThisRound = true;
        isVip = true;
        vipId = cfg.vipId;
        const vipCfg = VIPS[vipId];
        this.vipOrder = {
          vipId,
          name: vipCfg.name,
          quote: vipCfg.quote,
          targetParity: vipCfg.targetParity,
          bonusPoints: vipCfg.bonusPoints,
          fulfilled: false
        };
        orchardAudio.play("vip_bell");
        bus.emit("toast:show", `${vipCfg.name} arrived with a custom order!`, "vip");
      }
      const isSumTest = isVip && vipId === "ranger" || cfg.sumChance > 0 && Math.random() < cfg.sumChance;
      let countA = import_phaser.default.Math.Between(cfg.minCount, cfg.maxCount);
      let countB = 0;
      if (isSumTest) {
        countA = import_phaser.default.Math.Between(2, Math.min(8, Math.ceil(cfg.maxCount / 2)));
        countB = import_phaser.default.Math.Between(2, Math.min(8, Math.ceil(cfg.maxCount / 2)));
      }
      if (isVip && vipId === "grandma" && (countA + countB) % 2 !== 0) {
        countA += 1;
      } else if (isVip && vipId === "baron" && (countA + countB) % 2 === 0) {
        countA += 1;
      }
      const total = countA + countB;
      const parity = total % 2 === 0 ? "even" : "odd";
      const startX = initialSlot !== void 0 ? this.yardRect.left + 120 + (1 - initialSlot) * 150 : this.yardRect.left + 58;
      const data = {
        id: this.nextBasketId++,
        countA,
        countB,
        isSumTest,
        total,
        parity,
        pairedCount: 0,
        frostHits: this.weather === "frosty" ? 2 : 0,
        rainBonus: this.weather === "rain",
        leafObscured: this.weather === "leaf_gust",
        vipId,
        x: startX,
        y: this.beltY,
        slotIndex: this.baskets.length
      };
      const visual = this.buildBasketVisual(data);
      this.baskets.push(visual);
      if (this.activeBasketId === null) {
        this.activeBasketId = data.id;
      }
      this.refreshBasketHighlights();
      this.emitState();
    }
    buildBasketVisual(data) {
      const container = this.add.container(data.x, data.y).setDepth(8);
      const selectRing = this.add.graphics();
      container.add(selectRing);
      const vipHalo = this.add.graphics();
      if (data.vipId) {
        vipHalo.lineStyle(4, 16765516, 1);
        vipHalo.strokeCircle(0, 0, 40);
      }
      container.add(vipHalo);
      const rainRing = this.add.graphics();
      if (data.rainBonus) {
        rainRing.lineStyle(3, 6801407, 0.9);
        rainRing.strokeCircle(0, 0, 36);
      }
      container.add(rainRing);
      const basketImg = this.add.image(0, 0, "basket").setDisplaySize(68, 68);
      container.add(basketImg);
      const displayApples = Math.min(data.total, 12);
      for (let i = 0; i < displayApples; i++) {
        const ring = i < 4 ? 0 : 1;
        const angle = ring === 0 ? i / Math.min(4, displayApples) * Math.PI * 2 : (i - 4) / Math.max(1, displayApples - 4) * Math.PI * 2;
        const rad = ring === 0 ? displayApples === 1 ? 0 : 9 : 18;
        const ax = Math.cos(angle) * rad;
        const ay = Math.sin(angle) * rad;
        const key = data.isSumTest && i >= Math.ceil(data.countA / data.total * displayApples) ? "apple_gold" : "apple_red";
        const mini = this.add.image(ax, ay, key).setDisplaySize(16, 16);
        container.add(mini);
      }
      const frostOverlay = this.add.graphics();
      if (data.frostHits > 0) {
        frostOverlay.fillStyle(10216191, 0.55);
        frostOverlay.fillCircle(0, 0, 32);
        frostOverlay.lineStyle(3, 15268351, 0.9);
        frostOverlay.strokeCircle(0, 0, 32);
      }
      container.add(frostOverlay);
      const badgeBg = this.add.graphics();
      badgeBg.fillStyle(5122838, 1);
      badgeBg.fillRoundedRect(-26, -48, 52, 24, 8);
      badgeBg.fillStyle(data.isSumTest ? 15908436 : 16774880, 1);
      badgeBg.fillRoundedRect(-23, -45, 46, 18, 6);
      container.add(badgeBg);
      const badgeLabel = data.isSumTest ? `${data.countA}+${data.countB}` : String(data.total);
      const badgeText = this.add.text(0, -36, badgeLabel, {
        fontFamily: "Lilita One, sans-serif",
        fontSize: data.isSumTest ? "13px" : "15px",
        color: "#3a1f0f"
      }).setOrigin(0.5);
      container.add(badgeText);
      const leafCover = this.add.image(0, -36, "leaf_gold").setDisplaySize(38, 38).setAngle(import_phaser.default.Math.Between(-25, 25)).setVisible(data.leafObscured);
      container.add(leafCover);
      return {
        data,
        container,
        badgeBg,
        badgeText,
        leafCover,
        frostOverlay,
        rainRing,
        vipHalo,
        selectRing
      };
    }
    refreshBasketHighlights() {
      for (const b of this.baskets) {
        b.selectRing.clear();
        if (b.data.id === this.activeBasketId) {
          b.selectRing.lineStyle(4, 16773258, 1);
          b.selectRing.strokeCircle(0, 0, 38);
        }
        b.frostOverlay.setVisible(b.data.frostHits > 0);
        b.leafCover.setVisible(b.data.leafObscured);
      }
    }
    interactWithBasket(b) {
      this.activeBasketId = b.data.id;
      if (b.data.frostHits > 0) {
        this.crackFrost(b);
        return;
      }
      this.carryingBasketId = b.data.id;
      this.carriedIcon.setVisible(true);
      orchardAudio.play("pop");
      this.refreshBasketHighlights();
      this.emitState();
    }
    crackFrost(b) {
      b.data.frostHits = Math.max(0, b.data.frostHits - 1);
      orchardAudio.play("frost_crack");
      this.spawnBurst(b.data.x, b.data.y, 11069183, 8);
      if (b.data.frostHits === 0) {
        bus.emit("toast:show", "Frost cracked! Ready to sort!", "good");
      }
      this.refreshBasketHighlights();
      this.emitState();
    }
    getActiveBasket() {
      if (this.baskets.length === 0) return null;
      if (this.activeBasketId !== null) {
        const found = this.baskets.find((b) => b.data.id === this.activeBasketId);
        if (found) return found;
      }
      let front = this.baskets[0];
      for (const b of this.baskets) {
        if (b.data.x > front.data.x) front = b;
      }
      this.activeBasketId = front.data.id;
      this.refreshBasketHighlights();
      return front;
    }
    pairTwoActive() {
      const b = this.getActiveBasket();
      if (!b) return;
      if (b.data.frostHits > 0) {
        this.crackFrost(b);
        return;
      }
      if (b.data.pairedCount + 2 <= b.data.total) {
        b.data.pairedCount += 2;
        orchardAudio.play("pair", 0.95 + b.data.pairedCount / Math.max(2, b.data.total) * 0.25);
        this.spawnBurst(b.data.x, b.data.y, 16765516, 5);
        this.emitState();
      } else {
        orchardAudio.play("pop", 1.15);
      }
    }
    pairAllActive() {
      const b = this.getActiveBasket();
      if (!b) return;
      if (b.data.frostHits > 0) {
        this.crackFrost(b);
        return;
      }
      const maxPairs = Math.floor(b.data.total / 2) * 2;
      if (b.data.pairedCount < maxPairs) {
        b.data.pairedCount = maxPairs;
        orchardAudio.play("pair", 1.15);
        this.spawnBurst(b.data.x, b.data.y, 16769638, 10);
        this.emitState();
      }
    }
    sortActiveBasket(choice) {
      if (this.screen !== "playing") return;
      const b = this.getActiveBasket();
      if (!b) return;
      if (b.data.frostHits > 0) {
        this.crackFrost(b);
        return;
      }
      const correct = b.data.parity === choice;
      const chutePos = choice === "even" ? this.evenChutePos : this.oddChutePos;
      if (correct) {
        this.handleCorrectSort(b, chutePos);
      } else {
        this.handleWrongSortJam(b, choice, chutePos);
      }
    }
    handleCorrectSort(b, chutePos) {
      orchardAudio.play("chute_good");
      this.streak += 1;
      this.sortedThisRound += 1;
      this.totalSorted += 1;
      const mult = this.upgrades.horseshoe ? Math.min(4, 1 + Math.floor(this.streak / 2)) : Math.min(4, 1 + Math.floor(this.streak / 3));
      let pts = 100 * mult;
      if (b.data.isSumTest) pts += 50;
      if (b.data.rainBonus) pts *= 2;
      if (this.upgrades.turbo) pts = Math.round(pts * 1.2);
      let coinsEarned = 10 + (b.data.rainBonus ? 5 : 0);
      if (b.data.vipId && this.vipOrder && !this.vipOrder.fulfilled) {
        this.vipOrder.fulfilled = true;
        pts += this.vipOrder.bonusPoints;
        coinsEarned += 20;
        orchardAudio.play("vip_bell");
        bus.emit("toast:show", `${this.vipOrder.name} thrilled! +${pts} pts!`, "vip");
      } else {
        const ruleExplain = b.data.isSumTest ? `${b.data.countA}+${b.data.countB}=${b.data.total} is ${b.data.parity.toUpperCase()}! +${pts}` : `${b.data.total} is ${b.data.parity.toUpperCase()}! +${pts}`;
        bus.emit("toast:show", ruleExplain, "good");
      }
      this.score += pts;
      this.coins += coinsEarned;
      this.saveHighScoreIfNeeded();
      this.spawnBurst(chutePos.x, chutePos.y, b.data.parity === "even" ? 7594074 : 16755251, 14);
      this.tweens.add({
        targets: b.data.parity === "even" ? this.evenChuteContainer : this.oddChuteContainer,
        scaleX: "+=0.1",
        scaleY: "+=0.1",
        duration: 110,
        yoyo: true
      });
      this.removeBasket(b.data.id);
      if (this.sortedThisRound >= this.goalThisRound) {
        this.completeRound();
      } else {
        if (this.baskets.length < 2) {
          this.spawnBasket();
        }
        this.emitState();
      }
    }
    handleWrongSortJam(b, chosen, chutePos) {
      orchardAudio.play("jam_clang");
      this.cameras.main.shake(220, 8e-3);
      this.streak = 0;
      this.totalMistakes += 1;
      this.lives = Math.max(0, this.lives - 1);
      this.spawnBurst(chutePos.x, chutePos.y, 16729139, 16);
      const pairs = Math.floor(b.data.total / 2);
      const reason = b.data.parity === "odd" ? `${b.data.total} apples = ${pairs} pairs + 1 leftover \u2192 ODD! (Jammed the ${chosen.toUpperCase()} chute!)` : `${b.data.total} apples = ${pairs} full pairs (0 leftover) \u2192 EVEN! (Jammed the ${chosen.toUpperCase()} chute!)`;
      this.removeBasket(b.data.id);
      if (this.lives <= 0) {
        this.victory = false;
        this.screen = "gameover";
        this.saveHighScoreIfNeeded();
        this.emitState();
        return;
      }
      const tapsNeeded = this.upgrades.braces ? 4 : 7;
      const pNum = import_phaser.default.Math.Between(3, 13);
      this.jam = {
        active: true,
        reason,
        progress: 0,
        tapsNeeded,
        tapsDone: 0,
        phase: "tapping",
        puzzle: {
          number: pNum,
          parity: pNum % 2 === 0 ? "even" : "odd",
          prompt: `Quick Gate Fix: Is ${pNum} EVEN or ODD?`
        },
        squirrelsActive: 2
      };
      this.screen = "jammed";
      this.spawnSquirrels(2);
      this.emitState();
    }
    spawnSquirrels(count) {
      this.clearSquirrels();
      for (let i = 0; i < count; i++) {
        const fromLeft = i % 2 === 0;
        const sx = fromLeft ? this.yardRect.left + 20 : this.yardRect.right - 20;
        const sy = import_phaser.default.Math.Between(Math.floor(this.yardRect.top + 40), Math.floor(this.yardRect.bottom - 40));
        const sprite = this.add.image(sx, sy, "squirrel").setDisplaySize(38, 76).setDepth(14).setInteractive({ useHandCursor: true });
        const sq = {
          sprite,
          targetX: this.yardRect.centerX + import_phaser.default.Math.Between(-90, 90),
          targetY: this.yardRect.centerY + import_phaser.default.Math.Between(-40, 60),
          speed: import_phaser.default.Math.Between(75, 110),
          alive: true
        };
        this.squirrels.push(sq);
      }
    }
    shooSquirrel(sq) {
      if (!sq.alive) return;
      sq.alive = false;
      orchardAudio.play("squirrel_squeak");
      this.spawnBurst(sq.sprite.x, sq.sprite.y, 16765516, 10);
      const bonusCoins = this.upgrades.horseshoe ? 25 : 8;
      this.coins += bonusCoins;
      this.score += 35;
      bus.emit("toast:show", `Squirrel shooed! +${bonusCoins} Coins!`, "good");
      this.tweens.add({
        targets: sq.sprite,
        alpha: 0,
        scale: 0.2,
        y: sq.sprite.y - 40,
        duration: 240,
        onComplete: () => sq.sprite.destroy()
      });
      if (this.jam) {
        this.jam.squirrelsActive = this.squirrels.filter((s) => s.alive).length;
        this.emitState();
      }
    }
    handleUnjamTap() {
      if (this.screen !== "jammed" || !this.jam || this.jam.phase !== "tapping") return;
      this.jam.tapsDone += 1;
      this.jam.progress = Math.min(100, this.jam.tapsDone / this.jam.tapsNeeded * 100);
      orchardAudio.play("tap_gear", 0.9 + this.jam.progress / 100 * 0.4);
      this.cameras.main.shake(50, 3e-3);
      if (this.jam.tapsDone >= this.jam.tapsNeeded) {
        this.jam.phase = "puzzle";
        orchardAudio.play("pop");
      }
      this.emitState();
    }
    answerJamPuzzle(choice) {
      if (this.screen !== "jammed" || !this.jam || this.jam.phase !== "puzzle") return;
      if (choice === this.jam.puzzle.parity) {
        orchardAudio.play("upgrade_chime");
        bus.emit("toast:show", "Gate fixed! Back to sorting!", "good");
        this.clearSquirrels();
        this.jam = null;
        this.screen = "playing";
        if (this.baskets.length < 2) this.spawnBasket();
        this.emitState();
      } else {
        orchardAudio.play("jam_clang", 1.2);
        bus.emit(
          "toast:show",
          `Try again! Count ${this.jam.puzzle.number} in pairs of 2!`,
          "warn"
        );
      }
    }
    completeRound() {
      orchardAudio.play("upgrade_chime");
      this.clearBaskets();
      this.clearSquirrels();
      this.carryingBasketId = null;
      this.carriedIcon.setVisible(false);
      if (this.round >= ROUNDS.length) {
        this.victory = true;
        this.screen = "gameover";
        this.saveHighScoreIfNeeded();
      } else {
        this.coins += 25;
        this.screen = "upgrade";
      }
      this.emitState();
    }
    buyUpgrade(id) {
      if (this.upgrades[id]) return;
      const cfg = UPGRADES.find((u) => u.id === id);
      if (!cfg || this.coins < cfg.cost) return;
      this.coins -= cfg.cost;
      this.upgrades[id] = true;
      if (id === "braces") {
        this.maxLives += 1;
        this.lives = Math.min(this.maxLives, this.lives + 1);
      }
      orchardAudio.play("upgrade_chime");
      bus.emit("toast:show", `Equipped ${cfg.name}!`, "vip");
      this.emitState();
    }
    removeBasket(id) {
      const idx = this.baskets.findIndex((b) => b.data.id === id);
      if (idx >= 0) {
        this.baskets[idx].container.destroy();
        this.baskets.splice(idx, 1);
      }
      if (this.activeBasketId === id) {
        this.activeBasketId = this.baskets.length > 0 ? this.baskets[0].data.id : null;
      }
      if (this.carryingBasketId === id) {
        this.carryingBasketId = null;
        this.carriedIcon.setVisible(false);
      }
      this.refreshBasketHighlights();
    }
    clearBaskets() {
      for (const b of this.baskets) b.container.destroy();
      this.baskets = [];
      this.activeBasketId = null;
    }
    clearSquirrels() {
      for (const s of this.squirrels) {
        if (s.alive) s.sprite.destroy();
      }
      this.squirrels = [];
    }
    spawnBurst(x, y, color, count) {
      for (let i = 0; i < count; i++) {
        const p = this.add.circle(x, y, import_phaser.default.Math.Between(3, 6), color).setDepth(16);
        const angle = Math.random() * Math.PI * 2;
        const dist = import_phaser.default.Math.Between(28, 76);
        this.tweens.add({
          targets: p,
          x: x + Math.cos(angle) * dist,
          y: y + Math.sin(angle) * dist,
          alpha: 0,
          scale: 0.2,
          duration: import_phaser.default.Math.Between(260, 460),
          onComplete: () => p.destroy()
        });
      }
    }
    spawnInitialWeatherParticles() {
      for (let i = 0; i < 18; i++) {
        const leaf = this.add.image(
          import_phaser.default.Math.Between(0, 1280),
          import_phaser.default.Math.Between(0, 720),
          "leaf_gold"
        ).setDisplaySize(24, 24).setAlpha(0.75).setDepth(19);
        this.weatherParticles.push({
          sprite: leaf,
          vx: import_phaser.default.Math.Between(18, 42),
          vy: import_phaser.default.Math.Between(22, 46),
          rotSpeed: import_phaser.default.Math.FloatBetween(-1.5, 1.5)
        });
      }
    }
    saveHighScoreIfNeeded() {
      if (this.score > this.highScore) {
        this.highScore = this.score;
        saveState(STORAGE_HIGH_SCORE_KEY, this.highScore).catch(() => {
        });
      }
    }
    // --- Frame Update & Deterministic Step ---
    update(_time, delta) {
      if (this.paused) return;
      const dt = Math.min(0.05, delta / 1e3);
      this.stepSimulation(dt);
    }
    stepSimulation(dt) {
      this.updateWeatherParticles(dt);
      const cfg = ROUNDS[Math.min(this.round - 1, ROUNDS.length - 1)];
      const speedMult = this.upgrades.turbo ? 1.25 : 1;
      const beltSpeed = this.screen === "playing" ? cfg.conveyorSpeed * speedMult : 22;
      this.beltOffset += beltSpeed * dt;
      this.drawBeltAndGate();
      if (this.screen !== "playing" && this.screen !== "jammed") return;
      this.updateKeeperMovement(dt);
      if (this.screen === "playing") {
        this.weatherTimer -= dt;
        if (this.weatherTimer <= 0 && cfg.weatherSchedule.length > 1) {
          this.weatherIdx = (this.weatherIdx + 1) % cfg.weatherSchedule.length;
          this.setWeather(cfg.weatherSchedule[this.weatherIdx]);
          this.weatherTimer = 14;
        }
        this.spawnTimer -= dt;
        if (this.spawnTimer <= 0 && this.baskets.length < 3) {
          this.spawnBasket();
          this.spawnTimer = 4.2;
        }
        const maxBeltX = this.yardRect.right - 90;
        for (let i = 0; i < this.baskets.length; i++) {
          const b = this.baskets[i];
          const stopX = maxBeltX - i * 115;
          if (b.data.x < stopX) {
            b.data.x = Math.min(stopX, b.data.x + beltSpeed * dt);
          }
          b.data.y = this.beltY;
          b.container.setPosition(b.data.x, b.data.y);
        }
        for (const b of this.baskets) {
          const dist = import_phaser.default.Math.Distance.Between(this.keeperSprite.x, this.keeperSprite.y, b.data.x, b.data.y);
          if (dist < 62 && this.carryingBasketId !== b.data.id) {
            if (b.data.frostHits === 0) {
              this.activeBasketId = b.data.id;
              this.carryingBasketId = b.data.id;
              this.carriedIcon.setVisible(true);
              orchardAudio.play("pop");
              this.refreshBasketHighlights();
              this.emitState();
            }
          }
        }
        if (this.carryingBasketId !== null) {
          this.carriedIcon.setPosition(this.keeperSprite.x, this.keeperSprite.y - 24);
          if (import_phaser.default.Math.Distance.Between(this.keeperSprite.x, this.keeperSprite.y, this.evenChutePos.x, this.evenChutePos.y) < 76) {
            this.sortActiveBasket("even");
          } else if (import_phaser.default.Math.Distance.Between(this.keeperSprite.x, this.keeperSprite.y, this.oddChutePos.x, this.oddChutePos.y) < 76) {
            this.sortActiveBasket("odd");
          }
        }
      }
      if (this.screen === "jammed") {
        for (const sq of this.squirrels) {
          if (!sq.alive) continue;
          const dx = sq.targetX - sq.sprite.x;
          const dy = sq.targetY - sq.sprite.y;
          const d = Math.hypot(dx, dy);
          if (d > 6) {
            sq.sprite.x += dx / d * sq.speed * dt;
            sq.sprite.y += dy / d * sq.speed * dt;
            sq.sprite.rotation = Math.atan2(dy, dx) + Math.PI / 2;
          } else {
            sq.targetX = import_phaser.default.Math.Between(Math.floor(this.yardRect.left + 60), Math.floor(this.yardRect.right - 60));
            sq.targetY = import_phaser.default.Math.Between(Math.floor(this.yardRect.top + 50), Math.floor(this.yardRect.bottom - 50));
          }
          if (import_phaser.default.Math.Distance.Between(this.keeperSprite.x, this.keeperSprite.y, sq.sprite.x, sq.sprite.y) < 56) {
            this.shooSquirrel(sq);
          }
        }
      }
    }
    updateKeeperMovement(dt) {
      let vx = 0;
      let vy = 0;
      if (this.cursors) {
        if (this.cursors.left.isDown || this.wasd.a.isDown) vx -= 1;
        if (this.cursors.right.isDown || this.wasd.d.isDown) vx += 1;
        if (this.cursors.up.isDown || this.wasd.w.isDown) vy -= 1;
        if (this.cursors.down.isDown || this.wasd.s.isDown) vy += 1;
      }
      const pads = navigator.getGamepads ? navigator.getGamepads() : [];
      const pad = pads?.[0];
      if (pad) {
        if (Math.abs(pad.axes[0] ?? 0) > 0.25) vx += pad.axes[0];
        if (Math.abs(pad.axes[1] ?? 0) > 0.25) vy += pad.axes[1];
        const sortEvenBtn = pad.buttons[2]?.pressed;
        const sortOddBtn = pad.buttons[1]?.pressed;
        const actionBtn = pad.buttons[0]?.pressed;
        if ((sortEvenBtn || sortOddBtn || actionBtn) && !this.gamepadPrevSort) {
          if (sortEvenBtn) this.sortActiveBasket("even");
          else if (sortOddBtn) this.sortActiveBasket("odd");
          else if (actionBtn && this.screen === "jammed") this.handleUnjamTap();
          else if (actionBtn && this.screen === "playing") this.pairTwoActive();
        }
        this.gamepadPrevSort = Boolean(sortEvenBtn || sortOddBtn || actionBtn);
      }
      const moveSpeed = this.upgrades.turbo ? 320 : 255;
      if (Math.hypot(vx, vy) > 0.1) {
        this.keeperTarget = null;
        const len = Math.hypot(vx, vy);
        vx /= len;
        vy /= len;
        this.keeperSprite.x += vx * moveSpeed * dt;
        this.keeperSprite.y += vy * moveSpeed * dt;
        this.keeperSprite.rotation = Math.atan2(vy, vx) - Math.PI / 2;
      } else if (this.keeperTarget) {
        const dx = this.keeperTarget.x - this.keeperSprite.x;
        const dy = this.keeperTarget.y - this.keeperSprite.y;
        const dist = Math.hypot(dx, dy);
        if (dist > 6) {
          const step = Math.min(dist, moveSpeed * dt);
          this.keeperSprite.x += dx / dist * step;
          this.keeperSprite.y += dy / dist * step;
          this.keeperSprite.rotation = Math.atan2(dy, dx) - Math.PI / 2;
        } else {
          this.keeperTarget = null;
        }
      }
      this.keeperSprite.x = import_phaser.default.Math.Clamp(this.keeperSprite.x, this.yardRect.left + 38, this.yardRect.right - 38);
      this.keeperSprite.y = import_phaser.default.Math.Clamp(this.keeperSprite.y, this.yardRect.top + 38, this.yardRect.bottom - 34);
    }
    updateWeatherParticles(dt) {
      const gustMult = this.weather === "leaf_gust" ? 3.8 : this.weather === "rain" ? 2.4 : 1;
      for (const p of this.weatherParticles) {
        const spr = p.sprite;
        if (this.weather === "rain") {
          spr.setTint(10216191).setScale(0.04, 0.14).setAngle(-18);
          spr.x -= 95 * dt;
          spr.y += 320 * dt;
        } else if (this.weather === "frosty") {
          spr.setTint(15268351).setScale(0.06, 0.06);
          spr.x += p.vx * 0.5 * dt;
          spr.y += p.vy * 0.9 * dt;
          spr.rotation += p.rotSpeed * dt;
        } else {
          spr.clearTint().setScale(0.095, 0.095);
          spr.x += p.vx * gustMult * dt;
          spr.y += p.vy * (this.weather === "leaf_gust" ? 1.4 : 1) * dt;
          spr.rotation += p.rotSpeed * gustMult * dt;
        }
        if (spr.x > this.viewW + 30) spr.x = -20;
        if (spr.x < -30) spr.x = this.viewW + 20;
        if (spr.y > this.viewH + 30) {
          spr.y = -20;
          spr.x = import_phaser.default.Math.Between(0, Math.floor(this.viewW));
        }
      }
    }
    getSnapshot() {
      const active = this.baskets.find((b) => b.data.id === this.activeBasketId)?.data ?? null;
      return {
        screen: this.screen,
        round: this.round,
        maxRounds: ROUNDS.length,
        score: this.score,
        highScore: this.highScore,
        coins: this.coins,
        streak: this.streak,
        lives: this.lives,
        maxLives: this.maxLives,
        sortedThisRound: this.sortedThisRound,
        goalThisRound: this.goalThisRound,
        totalSorted: this.totalSorted,
        totalMistakes: this.totalMistakes,
        weather: this.weather,
        activeBasket: active ? { ...active } : null,
        vipOrder: this.vipOrder ? { ...this.vipOrder } : null,
        jam: this.jam ? { ...this.jam, puzzle: { ...this.jam.puzzle } } : null,
        upgrades: { ...this.upgrades },
        player: {
          x: Math.round(this.keeperSprite?.x ?? 0),
          y: Math.round(this.keeperSprite?.y ?? 0),
          carryingBasketId: this.carryingBasketId
        },
        victory: this.victory
      };
    }
    emitState() {
      const snap = this.getSnapshot();
      if (window.game) {
        window.game.state = snap;
      }
      bus.emit("state:update", snap);
    }
    setPaused(p) {
      this.paused = p;
    }
  };

  // src/ui/OrchardUI.ts
  var OrchardUI = class {
    hudTop = document.getElementById("hud-top");
    hudRound = document.getElementById("hud-round");
    hudGoal = document.getElementById("hud-goal");
    hudScore = document.getElementById("hud-score");
    hudStreak = document.getElementById("hud-streak");
    hudLives = document.getElementById("hud-lives");
    hudCoins = document.getElementById("hud-coins");
    hudWeather = document.getElementById("hud-weather");
    btnMute = document.getElementById("btn-mute");
    workbench = document.getElementById("workbench");
    trayTitle = document.getElementById("tray-title");
    traySlots = document.getElementById("tray-slots");
    trayHint = document.getElementById("tray-hint");
    btnEven = document.getElementById("btn-even");
    btnOdd = document.getElementById("btn-odd");
    btnPairTwo = document.getElementById("btn-pair-two");
    btnPairAll = document.getElementById("btn-pair-all");
    vipCard = document.getElementById("vip-card");
    vipAvatar = document.getElementById("vip-avatar");
    vipName = document.getElementById("vip-name");
    vipQuote = document.getElementById("vip-quote");
    vipTag = document.getElementById("vip-tag");
    toastBanner = document.getElementById("toast-banner");
    toastTimer = null;
    titleOverlay = document.getElementById("title-overlay");
    titleBest = document.getElementById("title-best");
    titleControlsBadge = document.getElementById("title-controls-badge");
    btnStart = document.getElementById("btn-start");
    jamOverlay = document.getElementById("jam-overlay");
    jamReason = document.getElementById("jam-reason");
    jamFill = document.getElementById("jam-fill");
    jamTapSection = document.getElementById("jam-tap-section");
    jamPuzzleSection = document.getElementById("jam-puzzle-section");
    jamPuzzleQ = document.getElementById("jam-puzzle-q");
    btnUnjam = document.getElementById("btn-unjam");
    btnPuzzleEven = document.getElementById("btn-puzzle-even");
    btnPuzzleOdd = document.getElementById("btn-puzzle-odd");
    upgradeOverlay = document.getElementById("upgrade-overlay");
    upgradeHeader = document.getElementById("upgrade-header");
    upgradeStats = document.getElementById("upgrade-stats");
    upgradeGrid = document.getElementById("upgrade-grid");
    btnNextRound = document.getElementById("btn-next-round");
    gameoverOverlay = document.getElementById("gameover-overlay");
    goTitle = document.getElementById("go-title");
    goSubtitle = document.getElementById("go-subtitle");
    goStats = document.getElementById("go-stats");
    btnRestart = document.getElementById("btn-restart");
    lastBasketRenderKey = "";
    constructor() {
      this.setupTouchCopy();
      this.bindEvents();
    }
    setupTouchCopy() {
      const isCoarse = window.matchMedia?.("(pointer: coarse)").matches;
      if (isCoarse) {
        this.titleControlsBadge.textContent = "Controls: Drag Cart \xB7 Tap Apples & Chutes";
        const evenSub = this.btnEven.querySelector(".chute-sub");
        const oddSub = this.btnOdd.querySelector(".chute-sub");
        if (evenSub) evenSub.textContent = "All Paired!";
        if (oddSub) oddSub.textContent = "1 Leftover!";
        this.btnUnjam.textContent = "TAP TO UNJAM!";
      }
    }
    bindEvents() {
      this.btnStart.addEventListener("click", () => {
        orchardAudio.unlockAndStartBgm();
        orchardAudio.play("click");
        bus.emit("ui:start");
      });
      this.btnMute.addEventListener("click", () => {
        const muted = orchardAudio.toggleMute();
        this.btnMute.textContent = muted ? "MUTE" : "SFX";
      });
      this.btnEven.addEventListener("click", () => {
        orchardAudio.unlockAndStartBgm();
        bus.emit("ui:sort", "even");
      });
      this.btnOdd.addEventListener("click", () => {
        orchardAudio.unlockAndStartBgm();
        bus.emit("ui:sort", "odd");
      });
      this.btnPairTwo.addEventListener("click", () => {
        orchardAudio.unlockAndStartBgm();
        bus.emit("ui:pairTwo");
      });
      this.btnPairAll.addEventListener("click", () => {
        orchardAudio.unlockAndStartBgm();
        bus.emit("ui:pairAll");
      });
      this.btnUnjam.addEventListener("click", () => {
        orchardAudio.unlockAndStartBgm();
        bus.emit("ui:unjamTap");
      });
      this.btnPuzzleEven.addEventListener("click", () => {
        orchardAudio.unlockAndStartBgm();
        bus.emit("ui:puzzleAnswer", "even");
      });
      this.btnPuzzleOdd.addEventListener("click", () => {
        orchardAudio.unlockAndStartBgm();
        bus.emit("ui:puzzleAnswer", "odd");
      });
      this.btnNextRound.addEventListener("click", () => {
        orchardAudio.unlockAndStartBgm();
        orchardAudio.play("click");
        bus.emit("ui:nextRound");
      });
      this.btnRestart.addEventListener("click", () => {
        orchardAudio.unlockAndStartBgm();
        orchardAudio.play("click");
        bus.emit("ui:restart");
      });
      bus.on("state:update", (snap) => this.render(snap));
      bus.on("toast:show", (msg, tone) => this.showToast(msg, tone));
    }
    showToast(message, tone = "good") {
      this.toastBanner.textContent = message;
      if (tone === "warn") {
        this.toastBanner.style.background = "linear-gradient(180deg, #d94c38 0%, #992216 100%)";
      } else if (tone === "vip") {
        this.toastBanner.style.background = "linear-gradient(180deg, #e8aa24 0%, #b5710e 100%)";
      } else {
        this.toastBanner.style.background = "linear-gradient(180deg, #55a43e 0%, #347024 100%)";
      }
      this.toastBanner.classList.add("visible");
      if (this.toastTimer !== null) {
        window.clearTimeout(this.toastTimer);
      }
      this.toastTimer = window.setTimeout(() => {
        this.toastBanner.classList.remove("visible");
      }, 1850);
    }
    render(s) {
      const inActivePlay = s.screen === "playing" || s.screen === "jammed";
      this.titleOverlay.classList.toggle("visible", s.screen === "title");
      this.titleBest.textContent = String(s.highScore);
      this.hudTop.classList.toggle("visible", inActivePlay || s.screen === "upgrade");
      this.workbench.classList.toggle("visible", s.screen === "playing");
      this.jamOverlay.classList.toggle("visible", s.screen === "jammed");
      this.upgradeOverlay.classList.toggle("visible", s.screen === "upgrade");
      this.gameoverOverlay.classList.toggle("visible", s.screen === "gameover");
      this.hudRound.textContent = `${s.round}/${s.maxRounds}`;
      this.hudGoal.textContent = `${s.sortedThisRound}/${s.goalThisRound}`;
      this.hudScore.textContent = String(s.score);
      const mult = s.upgrades.horseshoe ? Math.min(4, 1 + Math.floor(s.streak / 2)) : Math.min(4, 1 + Math.floor(s.streak / 3));
      this.hudStreak.textContent = `x${mult}`;
      this.hudLives.textContent = "\u2665".repeat(Math.max(0, s.lives)) + "\u2661".repeat(Math.max(0, s.maxLives - s.lives));
      this.hudCoins.textContent = String(s.coins);
      this.hudWeather.textContent = WEATHER_LABELS[s.weather];
      this.hudWeather.className = `wood-bar hud-pill weather-pill ${s.weather}`;
      this.btnMute.textContent = orchardAudio.isMuted() ? "MUTE" : "SFX";
      if (s.screen === "playing" && s.vipOrder && !s.vipOrder.fulfilled) {
        this.vipCard.classList.add("visible");
        this.vipAvatar.className = `vip-avatar ${s.vipOrder.vipId}`;
        this.vipName.textContent = s.vipOrder.name;
        this.vipQuote.textContent = s.vipOrder.quote;
        this.vipTag.textContent = `+${s.vipOrder.bonusPoints} BONUS`;
      } else {
        this.vipCard.classList.remove("visible");
      }
      if (s.screen === "playing") {
        this.renderWorkbench(s.activeBasket);
      }
      if (s.screen === "jammed" && s.jam) {
        this.jamReason.textContent = s.jam.reason;
        this.jamFill.style.width = `${Math.min(100, Math.round(s.jam.progress))}%`;
        if (s.jam.phase === "tapping") {
          this.jamTapSection.style.display = "block";
          this.jamPuzzleSection.style.display = "none";
        } else {
          this.jamTapSection.style.display = "none";
          this.jamPuzzleSection.style.display = "block";
          this.jamPuzzleQ.textContent = s.jam.puzzle.prompt;
        }
      }
      if (s.screen === "upgrade") {
        this.renderUpgradeBarn(s);
      }
      if (s.screen === "gameover") {
        this.goTitle.textContent = s.victory ? "GRAND HARVEST VICTORY!" : "CHUTES JAMMED OUT!";
        this.goSubtitle.textContent = s.victory ? "You mastered Even & Odd pairing across the entire autumn orchard!" : "The apple chutes got overwhelmed \u2014 ready for another harvest?";
        const totalAttempts = Math.max(1, s.totalSorted + s.totalMistakes);
        const accuracy = Math.round(s.totalSorted / totalAttempts * 100);
        this.goStats.innerHTML = `
        <div class="stat-badge">Final Score: <strong>${s.score}</strong></div>
        <div class="stat-badge">Best Score: <strong>${s.highScore}</strong></div>
        <div class="stat-badge">Baskets Sorted: <strong>${s.totalSorted}</strong></div>
        <div class="stat-badge">Accuracy: <strong>${accuracy}%</strong></div>
      `;
      }
    }
    renderWorkbench(basket) {
      if (!basket) {
        if (this.lastBasketRenderKey !== "none") {
          this.lastBasketRenderKey = "none";
          this.trayTitle.textContent = "Waiting for Next Basket...";
          this.traySlots.innerHTML = "";
          this.trayHint.textContent = "Steer your cart or wait for the conveyor to bring apples!";
        }
        return;
      }
      const renderKey = `${basket.id}:${basket.pairedCount}:${basket.frostHits}:${basket.leafObscured}:${basket.rainBonus}`;
      if (renderKey === this.lastBasketRenderKey) return;
      this.lastBasketRenderKey = renderKey;
      if (basket.frostHits > 0) {
        this.trayTitle.textContent = `FROSTY BASKET! (${basket.frostHits} taps to thaw)`;
        this.trayHint.textContent = "Tap the frosty basket on the belt or tap Pair 2 to crack the ice!";
      } else if (basket.isSumTest) {
        const labelA = basket.leafObscured ? "?" : String(basket.countA);
        const labelB = basket.leafObscured ? "?" : String(basket.countB);
        const parityA = basket.countA % 2 === 0 ? "Even" : "Odd";
        const parityB = basket.countB % 2 === 0 ? "Even" : "Odd";
        this.trayTitle.textContent = basket.leafObscured ? `Sum-Test: ? + ? Apples (Count & Pair!)` : `Sum-Test: ${labelA} (${parityA}) + ${labelB} (${parityB}) = ?`;
        this.trayHint.textContent = basket.pairedCount >= basket.total - 1 ? basket.total % 2 === 0 ? "All apples paired into twin-crates! No leftover \u2192 EVEN!" : "1 lone leftover apple remains \u2192 ODD!" : "Pair red + gold apples into 2-slot trays to test the sum!";
      } else {
        const countText = basket.leafObscured ? "? Apples (Leaves Covering Number!)" : `${basket.total} Apples`;
        const bonusTag = basket.rainBonus ? " \xB7 RAIN 2x!" : "";
        this.trayTitle.textContent = `Basket: ${countText}${bonusTag}`;
        this.trayHint.textContent = basket.pairedCount >= basket.total - 1 ? basket.total % 2 === 0 ? "Every apple has a twin! Route to EVEN!" : "1 leftover apple without a twin! Route to ODD!" : "Tap apples (or Pair 2!) to group into twin-crates, then sort!";
      }
      this.traySlots.innerHTML = "";
      const pairsFormed = Math.floor(basket.pairedCount / 2);
      const total = basket.total;
      const getAppleSrc = (idx) => basket.isSumTest && idx >= basket.countA ? "assets/sprites/apple_gold.png" : "assets/sprites/apple_red.png";
      for (let p = 0; p < pairsFormed; p++) {
        const box = document.createElement("div");
        box.className = "twin-slot-box";
        const img1 = document.createElement("img");
        img1.className = "apple-chip";
        img1.src = getAppleSrc(p * 2);
        img1.alt = "Apple";
        const img2 = document.createElement("img");
        img2.className = "apple-chip";
        img2.src = getAppleSrc(p * 2 + 1);
        img2.alt = "Apple";
        box.appendChild(img1);
        box.appendChild(img2);
        this.traySlots.appendChild(box);
      }
      const remaining = total - pairsFormed * 2;
      if (remaining === 1) {
        const loneBox = document.createElement("div");
        loneBox.className = "twin-slot-box leftover";
        const img = document.createElement("img");
        img.className = "apple-chip";
        img.src = getAppleSrc(total - 1);
        img.alt = "Leftover Apple";
        loneBox.appendChild(img);
        this.traySlots.appendChild(loneBox);
      } else if (remaining > 1) {
        for (let i = pairsFormed * 2; i < total; i++) {
          const btn = document.createElement("button");
          btn.type = "button";
          btn.className = "loose-apple-btn";
          btn.title = "Tap to pair 2 apples";
          const img = document.createElement("img");
          img.src = getAppleSrc(i);
          img.alt = "Apple";
          btn.appendChild(img);
          btn.addEventListener("click", () => {
            orchardAudio.unlockAndStartBgm();
            bus.emit("ui:pairTwo");
          });
          this.traySlots.appendChild(btn);
        }
      }
    }
    renderUpgradeBarn(s) {
      this.upgradeHeader.textContent = `ROUND ${s.round} COMPLETE!`;
      this.upgradeStats.innerHTML = `
      <div class="stat-badge">Score: <strong>${s.score}</strong></div>
      <div class="stat-badge">Cider Coins: <strong>${s.coins}</strong></div>
      <div class="stat-badge">Chutes: <strong>${s.lives}/${s.maxLives}</strong></div>
    `;
      this.upgradeGrid.innerHTML = "";
      for (const up of UPGRADES) {
        const owned = s.upgrades[up.id];
        const canAfford = s.coins >= up.cost;
        const card = document.createElement("button");
        card.type = "button";
        card.className = `upgrade-card${owned ? " owned" : ""}`;
        card.disabled = owned || !canAfford;
        card.style.opacity = owned || canAfford ? "1" : "0.62";
        card.innerHTML = `
        <div class="upgrade-title">${up.name}</div>
        <div class="upgrade-desc">${up.desc}</div>
        <div class="upgrade-cost">${owned ? "EQUIPPED" : `${up.cost} Coins`}</div>
      `;
        if (!owned && canAfford) {
          card.addEventListener("click", () => {
            orchardAudio.unlockAndStartBgm();
            bus.emit("ui:buyUpgrade", up.id);
          });
        }
        this.upgradeGrid.appendChild(card);
      }
    }
  };

  // src/main.ts
  async function boot() {
    try {
      await document.fonts.ready;
    } catch {
    }
    orchardAudio.init().catch(() => {
    });
    const ui = new OrchardUI();
    void ui;
    const scene = new OrchardScene();
    const game = new import_phaser2.default.Game({
      type: import_phaser2.default.AUTO,
      parent: "game-container",
      width: window.innerWidth,
      height: window.innerHeight,
      backgroundColor: "#2e4a1f",
      scale: {
        mode: import_phaser2.default.Scale.RESIZE,
        autoCenter: import_phaser2.default.Scale.NO_CENTER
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
          scene.setPaused(true);
        });
        canvas.addEventListener("webglcontextrestored", () => {
          scene.setPaused(false);
        });
      }
    });
    window.game = {
      state: scene.getSnapshot(),
      sim(seconds) {
        const steps = Math.max(1, Math.round(seconds * 60));
        const dt = seconds / steps;
        for (let i = 0; i < steps; i++) {
          scene.stepSimulation(dt);
        }
        if (window.game) {
          window.game.state = scene.getSnapshot();
        }
      },
      pause() {
        scene.setPaused(true);
      },
      resume() {
        scene.setPaused(false);
      },
      startGame() {
        scene.startNewGame();
      },
      sortActive(choice) {
        scene.sortActiveBasket(choice);
      },
      restart() {
        scene.startNewGame();
      }
    };
  }
  boot();
})();
//# sourceMappingURL=data:application/json;base64,ewogICJ2ZXJzaW9uIjogMywKICAic291cmNlcyI6IFsiLi4vLi4vdG1wL3BmLWJ1aWxkLXBoYXNlci1zaGltLWp5YmpMNi9waGFzZXItZ2xvYmFsLXNoaW0uY2pzIiwgIi4uLy4uL2hvbWUvc2FuZGJveC9ub2RlX21vZHVsZXMvZXZlbnRlbWl0dGVyMy9pbmRleC5qcyIsICIuLi9zcmMvbWFpbi50cyIsICIuLi8uLi9vcHQvcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtLnRzIiwgIi4uLy4uL29wdC9waWxsb3dmb3J0L3dlYi1raXQvYXVkaW8udHMiLCAiLi4vc3JjL2F1ZGlvLnRzIiwgIi4uL3NyYy9zY2VuZXMvT3JjaGFyZFNjZW5lLnRzIiwgIi4uL3NyYy9jb25maWcudHMiLCAiLi4vLi4vaG9tZS9zYW5kYm94L25vZGVfbW9kdWxlcy9ldmVudGVtaXR0ZXIzL2luZGV4Lm1qcyIsICIuLi9zcmMvZXZlbnRzLnRzIiwgIi4uL3NyYy91aS9PcmNoYXJkVUkudHMiXSwKICAic291cmNlc0NvbnRlbnQiOiBbIm1vZHVsZS5leHBvcnRzID0gZ2xvYmFsVGhpcy5QaGFzZXI7XG4iLCAiJ3VzZSBzdHJpY3QnO1xuXG52YXIgaGFzID0gT2JqZWN0LnByb3RvdHlwZS5oYXNPd25Qcm9wZXJ0eVxuICAsIHByZWZpeCA9ICd+JztcblxuLyoqXG4gKiBDb25zdHJ1Y3RvciB0byBjcmVhdGUgYSBzdG9yYWdlIGZvciBvdXIgYEVFYCBvYmplY3RzLlxuICogQW4gYEV2ZW50c2AgaW5zdGFuY2UgaXMgYSBwbGFpbiBvYmplY3Qgd2hvc2UgcHJvcGVydGllcyBhcmUgZXZlbnQgbmFtZXMuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBFdmVudHMoKSB7fVxuXG4vL1xuLy8gV2UgdHJ5IHRvIG5vdCBpbmhlcml0IGZyb20gYE9iamVjdC5wcm90b3R5cGVgLiBJbiBzb21lIGVuZ2luZXMgY3JlYXRpbmcgYW5cbi8vIGluc3RhbmNlIGluIHRoaXMgd2F5IGlzIGZhc3RlciB0aGFuIGNhbGxpbmcgYE9iamVjdC5jcmVhdGUobnVsbClgIGRpcmVjdGx5LlxuLy8gSWYgYE9iamVjdC5jcmVhdGUobnVsbClgIGlzIG5vdCBzdXBwb3J0ZWQgd2UgcHJlZml4IHRoZSBldmVudCBuYW1lcyB3aXRoIGFcbi8vIGNoYXJhY3RlciB0byBtYWtlIHN1cmUgdGhhdCB0aGUgYnVpbHQtaW4gb2JqZWN0IHByb3BlcnRpZXMgYXJlIG5vdFxuLy8gb3ZlcnJpZGRlbiBvciB1c2VkIGFzIGFuIGF0dGFjayB2ZWN0b3IuXG4vL1xuaWYgKE9iamVjdC5jcmVhdGUpIHtcbiAgRXZlbnRzLnByb3RvdHlwZSA9IE9iamVjdC5jcmVhdGUobnVsbCk7XG5cbiAgLy9cbiAgLy8gVGhpcyBoYWNrIGlzIG5lZWRlZCBiZWNhdXNlIHRoZSBgX19wcm90b19fYCBwcm9wZXJ0eSBpcyBzdGlsbCBpbmhlcml0ZWQgaW5cbiAgLy8gc29tZSBvbGQgYnJvd3NlcnMgbGlrZSBBbmRyb2lkIDQsIGlQaG9uZSA1LjEsIE9wZXJhIDExIGFuZCBTYWZhcmkgNS5cbiAgLy9cbiAgaWYgKCFuZXcgRXZlbnRzKCkuX19wcm90b19fKSBwcmVmaXggPSBmYWxzZTtcbn1cblxuLyoqXG4gKiBSZXByZXNlbnRhdGlvbiBvZiBhIHNpbmdsZSBldmVudCBsaXN0ZW5lci5cbiAqXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBbb25jZT1mYWxzZV0gU3BlY2lmeSBpZiB0aGUgbGlzdGVuZXIgaXMgYSBvbmUtdGltZSBsaXN0ZW5lci5cbiAqIEBjb25zdHJ1Y3RvclxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gRUUoZm4sIGNvbnRleHQsIG9uY2UpIHtcbiAgdGhpcy5mbiA9IGZuO1xuICB0aGlzLmNvbnRleHQgPSBjb250ZXh0O1xuICB0aGlzLm9uY2UgPSBvbmNlIHx8IGZhbHNlO1xufVxuXG4vKipcbiAqIEFkZCBhIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7RXZlbnRFbWl0dGVyfSBlbWl0dGVyIFJlZmVyZW5jZSB0byB0aGUgYEV2ZW50RW1pdHRlcmAgaW5zdGFuY2UuXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IGNvbnRleHQgVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHBhcmFtIHtCb29sZWFufSBvbmNlIFNwZWNpZnkgaWYgdGhlIGxpc3RlbmVyIGlzIGEgb25lLXRpbWUgbGlzdGVuZXIuXG4gKiBAcmV0dXJucyB7RXZlbnRFbWl0dGVyfVxuICogQHByaXZhdGVcbiAqL1xuZnVuY3Rpb24gYWRkTGlzdGVuZXIoZW1pdHRlciwgZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIGlmICh0eXBlb2YgZm4gIT09ICdmdW5jdGlvbicpIHtcbiAgICB0aHJvdyBuZXcgVHlwZUVycm9yKCdUaGUgbGlzdGVuZXIgbXVzdCBiZSBhIGZ1bmN0aW9uJyk7XG4gIH1cblxuICB2YXIgbGlzdGVuZXIgPSBuZXcgRUUoZm4sIGNvbnRleHQgfHwgZW1pdHRlciwgb25jZSlcbiAgICAsIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnQ7XG5cbiAgaWYgKCFlbWl0dGVyLl9ldmVudHNbZXZ0XSkgZW1pdHRlci5fZXZlbnRzW2V2dF0gPSBsaXN0ZW5lciwgZW1pdHRlci5fZXZlbnRzQ291bnQrKztcbiAgZWxzZSBpZiAoIWVtaXR0ZXIuX2V2ZW50c1tldnRdLmZuKSBlbWl0dGVyLl9ldmVudHNbZXZ0XS5wdXNoKGxpc3RlbmVyKTtcbiAgZWxzZSBlbWl0dGVyLl9ldmVudHNbZXZ0XSA9IFtlbWl0dGVyLl9ldmVudHNbZXZ0XSwgbGlzdGVuZXJdO1xuXG4gIHJldHVybiBlbWl0dGVyO1xufVxuXG4vKipcbiAqIENsZWFyIGV2ZW50IGJ5IG5hbWUuXG4gKlxuICogQHBhcmFtIHtFdmVudEVtaXR0ZXJ9IGVtaXR0ZXIgUmVmZXJlbmNlIHRvIHRoZSBgRXZlbnRFbWl0dGVyYCBpbnN0YW5jZS5cbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldnQgVGhlIEV2ZW50IG5hbWUuXG4gKiBAcHJpdmF0ZVxuICovXG5mdW5jdGlvbiBjbGVhckV2ZW50KGVtaXR0ZXIsIGV2dCkge1xuICBpZiAoLS1lbWl0dGVyLl9ldmVudHNDb3VudCA9PT0gMCkgZW1pdHRlci5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICBlbHNlIGRlbGV0ZSBlbWl0dGVyLl9ldmVudHNbZXZ0XTtcbn1cblxuLyoqXG4gKiBNaW5pbWFsIGBFdmVudEVtaXR0ZXJgIGludGVyZmFjZSB0aGF0IGlzIG1vbGRlZCBhZ2FpbnN0IHRoZSBOb2RlLmpzXG4gKiBgRXZlbnRFbWl0dGVyYCBpbnRlcmZhY2UuXG4gKlxuICogQGNvbnN0cnVjdG9yXG4gKiBAcHVibGljXG4gKi9cbmZ1bmN0aW9uIEV2ZW50RW1pdHRlcigpIHtcbiAgdGhpcy5fZXZlbnRzID0gbmV3IEV2ZW50cygpO1xuICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG59XG5cbi8qKlxuICogUmV0dXJuIGFuIGFycmF5IGxpc3RpbmcgdGhlIGV2ZW50cyBmb3Igd2hpY2ggdGhlIGVtaXR0ZXIgaGFzIHJlZ2lzdGVyZWRcbiAqIGxpc3RlbmVycy5cbiAqXG4gKiBAcmV0dXJucyB7QXJyYXl9XG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZXZlbnROYW1lcyA9IGZ1bmN0aW9uIGV2ZW50TmFtZXMoKSB7XG4gIHZhciBuYW1lcyA9IFtdXG4gICAgLCBldmVudHNcbiAgICAsIG5hbWU7XG5cbiAgaWYgKHRoaXMuX2V2ZW50c0NvdW50ID09PSAwKSByZXR1cm4gbmFtZXM7XG5cbiAgZm9yIChuYW1lIGluIChldmVudHMgPSB0aGlzLl9ldmVudHMpKSB7XG4gICAgaWYgKGhhcy5jYWxsKGV2ZW50cywgbmFtZSkpIG5hbWVzLnB1c2gocHJlZml4ID8gbmFtZS5zbGljZSgxKSA6IG5hbWUpO1xuICB9XG5cbiAgaWYgKE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMpIHtcbiAgICByZXR1cm4gbmFtZXMuY29uY2F0KE9iamVjdC5nZXRPd25Qcm9wZXJ0eVN5bWJvbHMoZXZlbnRzKSk7XG4gIH1cblxuICByZXR1cm4gbmFtZXM7XG59O1xuXG4vKipcbiAqIFJldHVybiB0aGUgbGlzdGVuZXJzIHJlZ2lzdGVyZWQgZm9yIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge0FycmF5fSBUaGUgcmVnaXN0ZXJlZCBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJzID0gZnVuY3Rpb24gbGlzdGVuZXJzKGV2ZW50KSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50XG4gICAgLCBoYW5kbGVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghaGFuZGxlcnMpIHJldHVybiBbXTtcbiAgaWYgKGhhbmRsZXJzLmZuKSByZXR1cm4gW2hhbmRsZXJzLmZuXTtcblxuICBmb3IgKHZhciBpID0gMCwgbCA9IGhhbmRsZXJzLmxlbmd0aCwgZWUgPSBuZXcgQXJyYXkobCk7IGkgPCBsOyBpKyspIHtcbiAgICBlZVtpXSA9IGhhbmRsZXJzW2ldLmZuO1xuICB9XG5cbiAgcmV0dXJuIGVlO1xufTtcblxuLyoqXG4gKiBSZXR1cm4gdGhlIG51bWJlciBvZiBsaXN0ZW5lcnMgbGlzdGVuaW5nIHRvIGEgZ2l2ZW4gZXZlbnQuXG4gKlxuICogQHBhcmFtIHsoU3RyaW5nfFN5bWJvbCl9IGV2ZW50IFRoZSBldmVudCBuYW1lLlxuICogQHJldHVybnMge051bWJlcn0gVGhlIG51bWJlciBvZiBsaXN0ZW5lcnMuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUubGlzdGVuZXJDb3VudCA9IGZ1bmN0aW9uIGxpc3RlbmVyQ291bnQoZXZlbnQpIHtcbiAgdmFyIGV2dCA9IHByZWZpeCA/IHByZWZpeCArIGV2ZW50IDogZXZlbnRcbiAgICAsIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmICghbGlzdGVuZXJzKSByZXR1cm4gMDtcbiAgaWYgKGxpc3RlbmVycy5mbikgcmV0dXJuIDE7XG4gIHJldHVybiBsaXN0ZW5lcnMubGVuZ3RoO1xufTtcblxuLyoqXG4gKiBDYWxscyBlYWNoIG9mIHRoZSBsaXN0ZW5lcnMgcmVnaXN0ZXJlZCBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcmV0dXJucyB7Qm9vbGVhbn0gYHRydWVgIGlmIHRoZSBldmVudCBoYWQgbGlzdGVuZXJzLCBlbHNlIGBmYWxzZWAuXG4gKiBAcHVibGljXG4gKi9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuZW1pdCA9IGZ1bmN0aW9uIGVtaXQoZXZlbnQsIGExLCBhMiwgYTMsIGE0LCBhNSkge1xuICB2YXIgZXZ0ID0gcHJlZml4ID8gcHJlZml4ICsgZXZlbnQgOiBldmVudDtcblxuICBpZiAoIXRoaXMuX2V2ZW50c1tldnRdKSByZXR1cm4gZmFsc2U7XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdXG4gICAgLCBsZW4gPSBhcmd1bWVudHMubGVuZ3RoXG4gICAgLCBhcmdzXG4gICAgLCBpO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAobGlzdGVuZXJzLm9uY2UpIHRoaXMucmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGxpc3RlbmVycy5mbiwgdW5kZWZpbmVkLCB0cnVlKTtcblxuICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICBjYXNlIDE6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCksIHRydWU7XG4gICAgICBjYXNlIDI6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEpLCB0cnVlO1xuICAgICAgY2FzZSAzOiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiksIHRydWU7XG4gICAgICBjYXNlIDQ6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMyksIHRydWU7XG4gICAgICBjYXNlIDU6IHJldHVybiBsaXN0ZW5lcnMuZm4uY2FsbChsaXN0ZW5lcnMuY29udGV4dCwgYTEsIGEyLCBhMywgYTQpLCB0cnVlO1xuICAgICAgY2FzZSA2OiByZXR1cm4gbGlzdGVuZXJzLmZuLmNhbGwobGlzdGVuZXJzLmNvbnRleHQsIGExLCBhMiwgYTMsIGE0LCBhNSksIHRydWU7XG4gICAgfVxuXG4gICAgZm9yIChpID0gMSwgYXJncyA9IG5ldyBBcnJheShsZW4gLTEpOyBpIDwgbGVuOyBpKyspIHtcbiAgICAgIGFyZ3NbaSAtIDFdID0gYXJndW1lbnRzW2ldO1xuICAgIH1cblxuICAgIGxpc3RlbmVycy5mbi5hcHBseShsaXN0ZW5lcnMuY29udGV4dCwgYXJncyk7XG4gIH0gZWxzZSB7XG4gICAgdmFyIGxlbmd0aCA9IGxpc3RlbmVycy5sZW5ndGhcbiAgICAgICwgajtcblxuICAgIGZvciAoaSA9IDA7IGkgPCBsZW5ndGg7IGkrKykge1xuICAgICAgaWYgKGxpc3RlbmVyc1tpXS5vbmNlKSB0aGlzLnJlbW92ZUxpc3RlbmVyKGV2ZW50LCBsaXN0ZW5lcnNbaV0uZm4sIHVuZGVmaW5lZCwgdHJ1ZSk7XG5cbiAgICAgIHN3aXRjaCAobGVuKSB7XG4gICAgICAgIGNhc2UgMTogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQpOyBicmVhaztcbiAgICAgICAgY2FzZSAyOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEpOyBicmVhaztcbiAgICAgICAgY2FzZSAzOiBsaXN0ZW5lcnNbaV0uZm4uY2FsbChsaXN0ZW5lcnNbaV0uY29udGV4dCwgYTEsIGEyKTsgYnJlYWs7XG4gICAgICAgIGNhc2UgNDogbGlzdGVuZXJzW2ldLmZuLmNhbGwobGlzdGVuZXJzW2ldLmNvbnRleHQsIGExLCBhMiwgYTMpOyBicmVhaztcbiAgICAgICAgZGVmYXVsdDpcbiAgICAgICAgICBpZiAoIWFyZ3MpIGZvciAoaiA9IDEsIGFyZ3MgPSBuZXcgQXJyYXkobGVuIC0xKTsgaiA8IGxlbjsgaisrKSB7XG4gICAgICAgICAgICBhcmdzW2ogLSAxXSA9IGFyZ3VtZW50c1tqXTtcbiAgICAgICAgICB9XG5cbiAgICAgICAgICBsaXN0ZW5lcnNbaV0uZm4uYXBwbHkobGlzdGVuZXJzW2ldLmNvbnRleHQsIGFyZ3MpO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHJldHVybiB0cnVlO1xufTtcblxuLyoqXG4gKiBBZGQgYSBsaXN0ZW5lciBmb3IgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBUaGUgbGlzdGVuZXIgZnVuY3Rpb24uXG4gKiBAcGFyYW0geyp9IFtjb250ZXh0PXRoaXNdIFRoZSBjb250ZXh0IHRvIGludm9rZSB0aGUgbGlzdGVuZXIgd2l0aC5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5vbiA9IGZ1bmN0aW9uIG9uKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCBmYWxzZSk7XG59O1xuXG4vKipcbiAqIEFkZCBhIG9uZS10aW1lIGxpc3RlbmVyIGZvciBhIGdpdmVuIGV2ZW50LlxuICpcbiAqIEBwYXJhbSB7KFN0cmluZ3xTeW1ib2wpfSBldmVudCBUaGUgZXZlbnQgbmFtZS5cbiAqIEBwYXJhbSB7RnVuY3Rpb259IGZuIFRoZSBsaXN0ZW5lciBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gW2NvbnRleHQ9dGhpc10gVGhlIGNvbnRleHQgdG8gaW52b2tlIHRoZSBsaXN0ZW5lciB3aXRoLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uY2UgPSBmdW5jdGlvbiBvbmNlKGV2ZW50LCBmbiwgY29udGV4dCkge1xuICByZXR1cm4gYWRkTGlzdGVuZXIodGhpcywgZXZlbnQsIGZuLCBjb250ZXh0LCB0cnVlKTtcbn07XG5cbi8qKlxuICogUmVtb3ZlIHRoZSBsaXN0ZW5lcnMgb2YgYSBnaXZlbiBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gZXZlbnQgVGhlIGV2ZW50IG5hbWUuXG4gKiBAcGFyYW0ge0Z1bmN0aW9ufSBmbiBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgbWF0Y2ggdGhpcyBmdW5jdGlvbi5cbiAqIEBwYXJhbSB7Kn0gY29udGV4dCBPbmx5IHJlbW92ZSB0aGUgbGlzdGVuZXJzIHRoYXQgaGF2ZSB0aGlzIGNvbnRleHQuXG4gKiBAcGFyYW0ge0Jvb2xlYW59IG9uY2UgT25seSByZW1vdmUgb25lLXRpbWUgbGlzdGVuZXJzLlxuICogQHJldHVybnMge0V2ZW50RW1pdHRlcn0gYHRoaXNgLlxuICogQHB1YmxpY1xuICovXG5FdmVudEVtaXR0ZXIucHJvdG90eXBlLnJlbW92ZUxpc3RlbmVyID0gZnVuY3Rpb24gcmVtb3ZlTGlzdGVuZXIoZXZlbnQsIGZuLCBjb250ZXh0LCBvbmNlKSB7XG4gIHZhciBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuXG4gIGlmICghdGhpcy5fZXZlbnRzW2V2dF0pIHJldHVybiB0aGlzO1xuICBpZiAoIWZuKSB7XG4gICAgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICAgIHJldHVybiB0aGlzO1xuICB9XG5cbiAgdmFyIGxpc3RlbmVycyA9IHRoaXMuX2V2ZW50c1tldnRdO1xuXG4gIGlmIChsaXN0ZW5lcnMuZm4pIHtcbiAgICBpZiAoXG4gICAgICBsaXN0ZW5lcnMuZm4gPT09IGZuICYmXG4gICAgICAoIW9uY2UgfHwgbGlzdGVuZXJzLm9uY2UpICYmXG4gICAgICAoIWNvbnRleHQgfHwgbGlzdGVuZXJzLmNvbnRleHQgPT09IGNvbnRleHQpXG4gICAgKSB7XG4gICAgICBjbGVhckV2ZW50KHRoaXMsIGV2dCk7XG4gICAgfVxuICB9IGVsc2Uge1xuICAgIGZvciAodmFyIGkgPSAwLCBldmVudHMgPSBbXSwgbGVuZ3RoID0gbGlzdGVuZXJzLmxlbmd0aDsgaSA8IGxlbmd0aDsgaSsrKSB7XG4gICAgICBpZiAoXG4gICAgICAgIGxpc3RlbmVyc1tpXS5mbiAhPT0gZm4gfHxcbiAgICAgICAgKG9uY2UgJiYgIWxpc3RlbmVyc1tpXS5vbmNlKSB8fFxuICAgICAgICAoY29udGV4dCAmJiBsaXN0ZW5lcnNbaV0uY29udGV4dCAhPT0gY29udGV4dClcbiAgICAgICkge1xuICAgICAgICBldmVudHMucHVzaChsaXN0ZW5lcnNbaV0pO1xuICAgICAgfVxuICAgIH1cblxuICAgIC8vXG4gICAgLy8gUmVzZXQgdGhlIGFycmF5LCBvciByZW1vdmUgaXQgY29tcGxldGVseSBpZiB3ZSBoYXZlIG5vIG1vcmUgbGlzdGVuZXJzLlxuICAgIC8vXG4gICAgaWYgKGV2ZW50cy5sZW5ndGgpIHRoaXMuX2V2ZW50c1tldnRdID0gZXZlbnRzLmxlbmd0aCA9PT0gMSA/IGV2ZW50c1swXSA6IGV2ZW50cztcbiAgICBlbHNlIGNsZWFyRXZlbnQodGhpcywgZXZ0KTtcbiAgfVxuXG4gIHJldHVybiB0aGlzO1xufTtcblxuLyoqXG4gKiBSZW1vdmUgYWxsIGxpc3RlbmVycywgb3IgdGhvc2Ugb2YgdGhlIHNwZWNpZmllZCBldmVudC5cbiAqXG4gKiBAcGFyYW0geyhTdHJpbmd8U3ltYm9sKX0gW2V2ZW50XSBUaGUgZXZlbnQgbmFtZS5cbiAqIEByZXR1cm5zIHtFdmVudEVtaXR0ZXJ9IGB0aGlzYC5cbiAqIEBwdWJsaWNcbiAqL1xuRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVBbGxMaXN0ZW5lcnMgPSBmdW5jdGlvbiByZW1vdmVBbGxMaXN0ZW5lcnMoZXZlbnQpIHtcbiAgdmFyIGV2dDtcblxuICBpZiAoZXZlbnQpIHtcbiAgICBldnQgPSBwcmVmaXggPyBwcmVmaXggKyBldmVudCA6IGV2ZW50O1xuICAgIGlmICh0aGlzLl9ldmVudHNbZXZ0XSkgY2xlYXJFdmVudCh0aGlzLCBldnQpO1xuICB9IGVsc2Uge1xuICAgIHRoaXMuX2V2ZW50cyA9IG5ldyBFdmVudHMoKTtcbiAgICB0aGlzLl9ldmVudHNDb3VudCA9IDA7XG4gIH1cblxuICByZXR1cm4gdGhpcztcbn07XG5cbi8vXG4vLyBBbGlhcyBtZXRob2RzIG5hbWVzIGJlY2F1c2UgcGVvcGxlIHJvbGwgbGlrZSB0aGF0LlxuLy9cbkV2ZW50RW1pdHRlci5wcm90b3R5cGUub2ZmID0gRXZlbnRFbWl0dGVyLnByb3RvdHlwZS5yZW1vdmVMaXN0ZW5lcjtcbkV2ZW50RW1pdHRlci5wcm90b3R5cGUuYWRkTGlzdGVuZXIgPSBFdmVudEVtaXR0ZXIucHJvdG90eXBlLm9uO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBwcmVmaXguXG4vL1xuRXZlbnRFbWl0dGVyLnByZWZpeGVkID0gcHJlZml4O1xuXG4vL1xuLy8gQWxsb3cgYEV2ZW50RW1pdHRlcmAgdG8gYmUgaW1wb3J0ZWQgYXMgbW9kdWxlIG5hbWVzcGFjZS5cbi8vXG5FdmVudEVtaXR0ZXIuRXZlbnRFbWl0dGVyID0gRXZlbnRFbWl0dGVyO1xuXG4vL1xuLy8gRXhwb3NlIHRoZSBtb2R1bGUuXG4vL1xuaWYgKCd1bmRlZmluZWQnICE9PSB0eXBlb2YgbW9kdWxlKSB7XG4gIG1vZHVsZS5leHBvcnRzID0gRXZlbnRFbWl0dGVyO1xufVxuIiwgImltcG9ydCBQaGFzZXIgZnJvbSAncGhhc2VyJztcbmltcG9ydCB7IG9yY2hhcmRBdWRpbyB9IGZyb20gJy4vYXVkaW8nO1xuaW1wb3J0IHsgT3JjaGFyZFNjZW5lIH0gZnJvbSAnLi9zY2VuZXMvT3JjaGFyZFNjZW5lJztcbmltcG9ydCB7IE9yY2hhcmRVSSB9IGZyb20gJy4vdWkvT3JjaGFyZFVJJztcblxuYXN5bmMgZnVuY3Rpb24gYm9vdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgdHJ5IHtcbiAgICBhd2FpdCBkb2N1bWVudC5mb250cy5yZWFkeTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGZvbnQgcmVhZGluZXNzIGVycm9ycyBvbiBvbGRlciBicm93c2Vyc1xuICB9XG5cbiAgb3JjaGFyZEF1ZGlvLmluaXQoKS5jYXRjaCgoKSA9PiB7fSk7XG5cbiAgY29uc3QgdWkgPSBuZXcgT3JjaGFyZFVJKCk7XG4gIHZvaWQgdWk7XG5cbiAgY29uc3Qgc2NlbmUgPSBuZXcgT3JjaGFyZFNjZW5lKCk7XG5cbiAgY29uc3QgZ2FtZSA9IG5ldyBQaGFzZXIuR2FtZSh7XG4gICAgdHlwZTogUGhhc2VyLkFVVE8sXG4gICAgcGFyZW50OiAnZ2FtZS1jb250YWluZXInLFxuICAgIHdpZHRoOiB3aW5kb3cuaW5uZXJXaWR0aCxcbiAgICBoZWlnaHQ6IHdpbmRvdy5pbm5lckhlaWdodCxcbiAgICBiYWNrZ3JvdW5kQ29sb3I6ICcjMmU0YTFmJyxcbiAgICBzY2FsZToge1xuICAgICAgbW9kZTogUGhhc2VyLlNjYWxlLlJFU0laRSxcbiAgICAgIGF1dG9DZW50ZXI6IFBoYXNlci5TY2FsZS5OT19DRU5URVIsXG4gICAgfSxcbiAgICByZW5kZXI6IHtcbiAgICAgIGFudGlhbGlhczogdHJ1ZSxcbiAgICAgIG1pcG1hcEZpbHRlcjogJ0xJTkVBUl9NSVBNQVBfTElORUFSJyxcbiAgICB9LFxuICAgIHNjZW5lOiBbc2NlbmVdLFxuICB9KTtcblxuICAvLyBIYW5kbGUgV2ViR0wgY29udGV4dCBsb3NzIGdyYWNlZnVsbHlcbiAgZ2FtZS5ldmVudHMub25jZSgncmVhZHknLCAoKSA9PiB7XG4gICAgY29uc3QgY2FudmFzID0gZ2FtZS5jYW52YXM7XG4gICAgaWYgKGNhbnZhcykge1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dGxvc3QnLCAoZSkgPT4ge1xuICAgICAgICBlLnByZXZlbnREZWZhdWx0KCk7XG4gICAgICAgIHNjZW5lLnNldFBhdXNlZCh0cnVlKTtcbiAgICAgIH0pO1xuICAgICAgY2FudmFzLmFkZEV2ZW50TGlzdGVuZXIoJ3dlYmdsY29udGV4dHJlc3RvcmVkJywgKCkgPT4ge1xuICAgICAgICBzY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgICAgfSk7XG4gICAgfVxuICB9KTtcblxuICB3aW5kb3cuZ2FtZSA9IHtcbiAgICBzdGF0ZTogc2NlbmUuZ2V0U25hcHNob3QoKSxcbiAgICBzaW0oc2Vjb25kczogbnVtYmVyKSB7XG4gICAgICBjb25zdCBzdGVwcyA9IE1hdGgubWF4KDEsIE1hdGgucm91bmQoc2Vjb25kcyAqIDYwKSk7XG4gICAgICBjb25zdCBkdCA9IHNlY29uZHMgLyBzdGVwcztcbiAgICAgIGZvciAobGV0IGkgPSAwOyBpIDwgc3RlcHM7IGkrKykge1xuICAgICAgICBzY2VuZS5zdGVwU2ltdWxhdGlvbihkdCk7XG4gICAgICB9XG4gICAgICBpZiAod2luZG93LmdhbWUpIHtcbiAgICAgICAgd2luZG93LmdhbWUuc3RhdGUgPSBzY2VuZS5nZXRTbmFwc2hvdCgpO1xuICAgICAgfVxuICAgIH0sXG4gICAgcGF1c2UoKSB7XG4gICAgICBzY2VuZS5zZXRQYXVzZWQodHJ1ZSk7XG4gICAgfSxcbiAgICByZXN1bWUoKSB7XG4gICAgICBzY2VuZS5zZXRQYXVzZWQoZmFsc2UpO1xuICAgIH0sXG4gICAgc3RhcnRHYW1lKCkge1xuICAgICAgc2NlbmUuc3RhcnROZXdHYW1lKCk7XG4gICAgfSxcbiAgICBzb3J0QWN0aXZlKGNob2ljZSkge1xuICAgICAgc2NlbmUuc29ydEFjdGl2ZUJhc2tldChjaG9pY2UpO1xuICAgIH0sXG4gICAgcmVzdGFydCgpIHtcbiAgICAgIHNjZW5lLnN0YXJ0TmV3R2FtZSgpO1xuICAgIH0sXG4gIH07XG59XG5cbmJvb3QoKTtcbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgUGxhdGZvcm0gc3RvcmFnZSwgYXV0by1zYXZlLCBhbmQgdG91Y2gtZ2FtZXBhZCBoZWxwZXJzIGZvclxuICogUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogV3JhcHMgYHdpbmRvdy5waWxsb3dmb3J0Py5zdG9yYWdlYCAod2l0aCBhIHNhZmUgYGxvY2FsU3RvcmFnZWAgZmFsbGJhY2sgZm9yXG4gKiBsb2NhbCBwbGF5dGVzdHMgYW5kIHN0YW5kYWxvbmUgcHJldmlld3MpIGFuZCBgd2luZG93LnBpbGxvd2ZvcnQ/LmdhbWVwYWRgXG4gKiBzbyBnYW1lcyBkbyBub3QgbmVlZCB0byByZS1pbXBsZW1lbnQgcGVyc2lzdGVuY2UgcGx1bWJpbmcgb3IgcmVhZCBTREsgYC5kLnRzYFxuICogZmlsZXMgb24gZXZlcnkgYnVpbGQuXG4gKi9cblxuLyoqIEEgdG91Y2gtZ2FtZXBhZCBidXR0b24gc3BlYyBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IHR5cGUgR2FtZXBhZEJ1dHRvbiA9IHRydWUgfCBzdHJpbmcgfCB7bGFiZWw6IHN0cmluZzsga2V5OiBzdHJpbmd9O1xuXG4vKiogVG91Y2gtZ2FtZXBhZCBjb250cm9sIGxheW91dCBtYXRjaGluZyBgcGlsbG93Zm9ydC9nYW1lcGFkLmQudHNgLiAqL1xuZXhwb3J0IGludGVyZmFjZSBHYW1lcGFkQ29udHJvbHMge1xuICBkcGFkPzogdHJ1ZSB8ICdhcnJvd3MnIHwgJ3dhc2QnO1xuICBhPzogR2FtZXBhZEJ1dHRvbjtcbiAgYj86IEdhbWVwYWRCdXR0b247XG4gIHg/OiBHYW1lcGFkQnV0dG9uO1xuICB5PzogR2FtZXBhZEJ1dHRvbjtcbiAgbG9vaz86IChkeDogbnVtYmVyLCBkeTogbnVtYmVyKSA9PiB2b2lkO1xuICB6b29tPzogdHJ1ZTtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHJlZ2lzdGVyQXV0b1NhdmUoKSwgbWF0Y2hpbmcgYHBpbGxvd2ZvcnQvc3RvcmFnZS5kLnRzYC4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQXV0b1NhdmVPcHRpb25zIHtcbiAgLyoqIFBlcmlvZGljIHNhdmUgaW50ZXJ2YWwgaW4gbXMgKGRlZmF1bHQgMTAwMDAsIG1pbiAxMDAwOyAwIGRpc2FibGVzKS4gKi9cbiAgaW50ZXJ2YWxNcz86IG51bWJlcjtcbiAgLyoqIFdoZW4gc2V0LCBwZXJzaXN0cyB0aGUgY2FsbGJhY2sncyByZXR1cm4gdmFsdWUgdW5kZXIgdGhpcyBzaW5nbGUga2V5LiAqL1xuICBrZXk/OiBzdHJpbmc7XG59XG5cbi8qKiBDYWxsYmFjayBwYXNzZWQgdG8gcmVnaXN0ZXJBdXRvU2F2ZSgpLiAqL1xuZXhwb3J0IHR5cGUgQXV0b1NhdmVDYWxsYmFjayA9IChcbiAgcmVhc29uOiBzdHJpbmcsXG4pID0+XG4gIHwgUmVjb3JkPHN0cmluZywgdW5rbm93bj5cbiAgfCB1bmtub3duXG4gIHwgdm9pZFxuICB8IFByb21pc2U8UmVjb3JkPHN0cmluZywgdW5rbm93bj4gfCB1bmtub3duIHwgdm9pZD47XG5cbmludGVyZmFjZSBQaWxsb3dmb3J0U3RvcmFnZSB7XG4gIGdldDxUID0gdW5rbm93bj4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZT86IFQpOiBQcm9taXNlPFQgfCBudWxsPjtcbiAgc2V0PFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD47XG4gIGRlbGV0ZShrZXk6IHN0cmluZyk6IFByb21pc2U8dm9pZD47XG4gIG9uQXV0b1NhdmUoY2FsbGJhY2s6IEF1dG9TYXZlQ2FsbGJhY2ssIG9wdGlvbnM/OiBBdXRvU2F2ZU9wdGlvbnMpOiAoKSA9PiB2b2lkO1xufVxuXG5pbnRlcmZhY2UgUGlsbG93Zm9ydEdsb2JhbCB7XG4gIHN0b3JhZ2U/OiBQaWxsb3dmb3J0U3RvcmFnZTtcbiAgZ2FtZXBhZD86IHtcbiAgICBzZXRDb250cm9scyhjb250cm9sczogR2FtZXBhZENvbnRyb2xzIHwgbnVsbCk6IHZvaWQ7XG4gIH07XG59XG5cbi8qKlxuICogTWF4IHRpbWUgKG1zKSB0byB3YWl0IGZvciB0aGUgcGFyZW50LWZyYW1lIHN0b3JhZ2UgYnJpZGdlIGJlZm9yZSBmYWxsaW5nIGJhY2tcbiAqIHRvIGBsb2NhbFN0b3JhZ2VgLiBQcmV2ZW50cyAxNXMgZnJlZXplcyB3aGVuIGEgZ2FtZSBpcyBlbWJlZGRlZCBpbiBhbiBpZnJhbWVcbiAqIHdpdGhvdXQgUGlsbG93Zm9ydCdzIHN0b3JhZ2UgaG9zdCAoZS5nLiBaaXBsaW5lIFN4UyBvciBDcm93ZFBpeCkuXG4gKi9cbmNvbnN0IEhPU1RfU1RPUkFHRV9USU1FT1VUX01TID0gMjAwMDtcblxuLyoqIFN0b3JhZ2UgaW5zdGFuY2VzIHRoYXQgdGltZWQgb3V0IHdpdGggbm8gaG9zdCByZXNwb25kZXIgKGNpcmN1aXQgYnJlYWtlcikuICovXG5jb25zdCB0aW1lZE91dFN0b3JhZ2VzID0gbmV3IFdlYWtTZXQ8UGlsbG93Zm9ydFN0b3JhZ2U+KCk7XG5cbmZ1bmN0aW9uIGdldFBpbGxvd2ZvcnQoKTogUGlsbG93Zm9ydEdsb2JhbCB8IHVuZGVmaW5lZCB7XG4gIHJldHVybiAoZ2xvYmFsVGhpcyBhcyB7cGlsbG93Zm9ydD86IFBpbGxvd2ZvcnRHbG9iYWx9KS5waWxsb3dmb3J0O1xufVxuXG5mdW5jdGlvbiBjYWxsSG9zdFN0b3JhZ2U8VD4oXG4gIHN0b3JhZ2U6IFBpbGxvd2ZvcnRTdG9yYWdlLFxuICBmbjogKCkgPT4gUHJvbWlzZTxUPixcbik6IFByb21pc2U8VD4ge1xuICBpZiAodGltZWRPdXRTdG9yYWdlcy5oYXMoc3RvcmFnZSkpIHtcbiAgICByZXR1cm4gUHJvbWlzZS5yZWplY3QobmV3IEVycm9yKCdIb3N0IHN0b3JhZ2UgdGltZWQgb3V0JykpO1xuICB9XG4gIHJldHVybiBuZXcgUHJvbWlzZTxUPigocmVzb2x2ZSwgcmVqZWN0KSA9PiB7XG4gICAgbGV0IHNldHRsZWQgPSBmYWxzZTtcbiAgICBjb25zdCB0aW1lciA9IHNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgaWYgKHNldHRsZWQpIHJldHVybjtcbiAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgdGltZWRPdXRTdG9yYWdlcy5hZGQoc3RvcmFnZSk7XG4gICAgICBjb25zb2xlLndhcm4oXG4gICAgICAgICdbd2ViLWtpdF0gaG9zdCBzdG9yYWdlIHRpbWVkIG91dDsgZmFsbGluZyBiYWNrIHRvIGxvY2FsU3RvcmFnZSBmb3IgdGhpcyBzZXNzaW9uLicsXG4gICAgICApO1xuICAgICAgcmVqZWN0KG5ldyBFcnJvcignSG9zdCBzdG9yYWdlIHRpbWVkIG91dCcpKTtcbiAgICB9LCBIT1NUX1NUT1JBR0VfVElNRU9VVF9NUyk7XG5cbiAgICBQcm9taXNlLnJlc29sdmUoKVxuICAgICAgLnRoZW4oZm4pXG4gICAgICAudGhlbihcbiAgICAgICAgKHZhbHVlKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVzb2x2ZSh2YWx1ZSk7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgICAoZXJyKSA9PiB7XG4gICAgICAgICAgY2xlYXJUaW1lb3V0KHRpbWVyKTtcbiAgICAgICAgICBpZiAoIXNldHRsZWQpIHtcbiAgICAgICAgICAgIHNldHRsZWQgPSB0cnVlO1xuICAgICAgICAgICAgcmVqZWN0KGVycik7XG4gICAgICAgICAgfVxuICAgICAgICB9LFxuICAgICAgKTtcbiAgfSk7XG59XG5cbmZ1bmN0aW9uIHJlYWRMb2NhbFN0b3JhZ2U8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFQge1xuICB0cnkge1xuICAgIGNvbnN0IHJhdyA9IGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5nZXRJdGVtKGtleSk7XG4gICAgaWYgKHJhdyA9PT0gbnVsbCB8fCByYXcgPT09IHVuZGVmaW5lZCkgcmV0dXJuIGRlZmF1bHRWYWx1ZTtcbiAgICByZXR1cm4gSlNPTi5wYXJzZShyYXcpIGFzIFQ7XG4gIH0gY2F0Y2gge1xuICAgIHJldHVybiBkZWZhdWx0VmFsdWU7XG4gIH1cbn1cblxuZnVuY3Rpb24gd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5OiBzdHJpbmcsIHZhbHVlOiB1bmtub3duKTogdm9pZCB7XG4gIHRyeSB7XG4gICAgaWYgKHZhbHVlID09PSB1bmRlZmluZWQpIHtcbiAgICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIGNvbnN0IHNlcmlhbGl6ZWQgPSBKU09OLnN0cmluZ2lmeSh2YWx1ZSk7XG4gICAgaWYgKHNlcmlhbGl6ZWQgIT09IHVuZGVmaW5lZCkge1xuICAgICAgZ2xvYmFsVGhpcy5sb2NhbFN0b3JhZ2U/LnNldEl0ZW0oa2V5LCBzZXJpYWxpemVkKTtcbiAgICB9XG4gIH0gY2F0Y2gge1xuICAgIC8vIE9wYXF1ZSBibG9iOiBpZnJhbWVzIGFuZCBxdW90YSBlcnJvcnMgdGhyb3c7IGlnbm9yZSBzYWZlbHkuXG4gIH1cbn1cblxuLyoqXG4gKiBSZWFkcyBwZXJzaXN0ZWQgSlNPTiBmb3IgYGtleWAsIGZhbGxpbmcgYmFjayB0byBgbG9jYWxTdG9yYWdlYCBhbmQgdGhlblxuICogYGRlZmF1bHRWYWx1ZWAgd2hlbiBtaXNzaW5nIG9yIHVucmVhZGFibGUuXG4gKi9cbmV4cG9ydCBhc3luYyBmdW5jdGlvbiBsb2FkU3RhdGU8VD4oa2V5OiBzdHJpbmcsIGRlZmF1bHRWYWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uZ2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IHZhbHVlID0gYXdhaXQgY2FsbEhvc3RTdG9yYWdlKHN0b3JhZ2UsICgpID0+XG4gICAgICAgIHN0b3JhZ2UuZ2V0PFQ+KGtleSwgZGVmYXVsdFZhbHVlKSxcbiAgICAgICk7XG4gICAgICByZXR1cm4gdmFsdWUgPT09IG51bGwgfHwgdmFsdWUgPT09IHVuZGVmaW5lZCA/IGRlZmF1bHRWYWx1ZSA6IHZhbHVlO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgcmV0dXJuIHJlYWRMb2NhbFN0b3JhZ2Uoa2V5LCBkZWZhdWx0VmFsdWUpO1xufVxuXG4vKipcbiAqIFBlcnNpc3RzIEpTT04tc2VyaWFsaXphYmxlIGB2YWx1ZWAgdW5kZXIgYGtleWAgdmlhIHBsYXRmb3JtIHN0b3JhZ2UsIGZhbGxpbmdcbiAqIGJhY2sgdG8gYGxvY2FsU3RvcmFnZWAuIE5ldmVyIHRocm93cyBvbiBzdG9yYWdlIHVuYXZhaWxhYmlsaXR5LlxuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gc2F2ZVN0YXRlPFQ+KGtleTogc3RyaW5nLCB2YWx1ZTogVCk6IFByb21pc2U8VD4ge1xuICBjb25zdCBzdG9yYWdlID0gZ2V0UGlsbG93Zm9ydCgpPy5zdG9yYWdlO1xuICBpZiAoc3RvcmFnZT8uc2V0KSB7XG4gICAgdHJ5IHtcbiAgICAgIHJldHVybiBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5zZXQoa2V5LCB2YWx1ZSkpO1xuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gRmFsbCB0aHJvdWdoIHRvIGxvY2FsU3RvcmFnZSBmYWxsYmFjay5cbiAgICB9XG4gIH1cbiAgd3JpdGVMb2NhbFN0b3JhZ2Uoa2V5LCB2YWx1ZSk7XG4gIHJldHVybiB2YWx1ZTtcbn1cblxuLyoqIERlbGV0ZXMgYGtleWAgZnJvbSBwbGF0Zm9ybSBzdG9yYWdlIChvciBgbG9jYWxTdG9yYWdlYCBmYWxsYmFjaykuICovXG5leHBvcnQgYXN5bmMgZnVuY3Rpb24gZGVsZXRlU3RhdGUoa2V5OiBzdHJpbmcpOiBQcm9taXNlPHZvaWQ+IHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/LmRlbGV0ZSkge1xuICAgIHRyeSB7XG4gICAgICBhd2FpdCBjYWxsSG9zdFN0b3JhZ2Uoc3RvcmFnZSwgKCkgPT4gc3RvcmFnZS5kZWxldGUoa2V5KSk7XG4gICAgICByZXR1cm47XG4gICAgfSBjYXRjaCB7XG4gICAgICAvLyBGYWxsIHRocm91Z2ggdG8gbG9jYWxTdG9yYWdlIGZhbGxiYWNrLlxuICAgIH1cbiAgfVxuICB0cnkge1xuICAgIGdsb2JhbFRoaXMubG9jYWxTdG9yYWdlPy5yZW1vdmVJdGVtKGtleSk7XG4gIH0gY2F0Y2gge1xuICAgIC8vIElnbm9yZSBpbiBvcGFxdWUgaWZyYW1lcy5cbiAgfVxufVxuXG5mdW5jdGlvbiBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKFxuICBkYXRhOiB1bmtub3duLFxuICBvcHRpb25zOiBBdXRvU2F2ZU9wdGlvbnMsXG4pOiB2b2lkIHtcbiAgaWYgKGRhdGEgPT09IHVuZGVmaW5lZCB8fCBkYXRhID09PSBudWxsKSByZXR1cm47XG4gIGlmIChvcHRpb25zLmtleSkge1xuICAgIHdyaXRlTG9jYWxTdG9yYWdlKG9wdGlvbnMua2V5LCBkYXRhKTtcbiAgfSBlbHNlIGlmICh0eXBlb2YgZGF0YSA9PT0gJ29iamVjdCcgJiYgIUFycmF5LmlzQXJyYXkoZGF0YSkpIHtcbiAgICBmb3IgKGNvbnN0IFtrLCB2XSBvZiBPYmplY3QuZW50cmllcyhkYXRhIGFzIFJlY29yZDxzdHJpbmcsIHVua25vd24+KSkge1xuICAgICAgaWYgKHYgIT09IHVuZGVmaW5lZCkgd3JpdGVMb2NhbFN0b3JhZ2Uoaywgdik7XG4gICAgfVxuICB9XG59XG5cbmFzeW5jIGZ1bmN0aW9uIHBlcnNpc3RBdXRvU2F2ZVJlc3VsdChcbiAgZGF0YTogdW5rbm93bixcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zLFxuKTogUHJvbWlzZTx2b2lkPiB7XG4gIGlmIChkYXRhID09PSB1bmRlZmluZWQgfHwgZGF0YSA9PT0gbnVsbCkgcmV0dXJuO1xuICBpZiAob3B0aW9ucy5rZXkpIHtcbiAgICBhd2FpdCBzYXZlU3RhdGUob3B0aW9ucy5rZXksIGRhdGEpO1xuICB9IGVsc2UgaWYgKHR5cGVvZiBkYXRhID09PSAnb2JqZWN0JyAmJiAhQXJyYXkuaXNBcnJheShkYXRhKSkge1xuICAgIGF3YWl0IFByb21pc2UuYWxsKFxuICAgICAgT2JqZWN0LmVudHJpZXMoZGF0YSBhcyBSZWNvcmQ8c3RyaW5nLCB1bmtub3duPilcbiAgICAgICAgLmZpbHRlcigoWywgdl0pID0+IHYgIT09IHVuZGVmaW5lZClcbiAgICAgICAgLm1hcCgoW2ssIHZdKSA9PiBzYXZlU3RhdGUoaywgdikpLFxuICAgICk7XG4gIH1cbn1cblxuLyoqXG4gKiBSZWdpc3RlcnMgYW4gYXV0by1zYXZlIGNhbGxiYWNrIHVzaW5nIGBwaWxsb3dmb3J0LnN0b3JhZ2Uub25BdXRvU2F2ZWAgd2hlblxuICogYXZhaWxhYmxlLCBvciBmYWxscyBiYWNrIHRvIGB2aXNpYmlsaXR5Y2hhbmdlYCwgYHBhZ2VoaWRlYCwgYW5kIGEgcGVyaW9kaWNcbiAqIHRpbWVyIHdyaXRpbmcgdGhyb3VnaCBgc2F2ZVN0YXRlYC4gUmV0dXJucyBgdW5zdWJzY3JpYmUoKWAuXG4gKi9cbmV4cG9ydCBmdW5jdGlvbiByZWdpc3RlckF1dG9TYXZlKFxuICBjYWxsYmFjazogQXV0b1NhdmVDYWxsYmFjayxcbiAgb3B0aW9uczogQXV0b1NhdmVPcHRpb25zID0ge30sXG4pOiAoKSA9PiB2b2lkIHtcbiAgY29uc3Qgc3RvcmFnZSA9IGdldFBpbGxvd2ZvcnQoKT8uc3RvcmFnZTtcbiAgaWYgKHN0b3JhZ2U/Lm9uQXV0b1NhdmUgJiYgIXRpbWVkT3V0U3RvcmFnZXMuaGFzKHN0b3JhZ2UpKSB7XG4gICAgcmV0dXJuIHN0b3JhZ2Uub25BdXRvU2F2ZShhc3luYyAocmVhc29uKSA9PiB7XG4gICAgICBjb25zdCBkYXRhID0gYXdhaXQgY2FsbGJhY2socmVhc29uKTtcbiAgICAgIGlmICh0aW1lZE91dFN0b3JhZ2VzLmhhcyhzdG9yYWdlKSkge1xuICAgICAgICBhd2FpdCBwZXJzaXN0QXV0b1NhdmVSZXN1bHQoZGF0YSwgb3B0aW9ucyk7XG4gICAgICAgIHJldHVybiB1bmRlZmluZWQ7XG4gICAgICB9XG4gICAgICAvLyBNaXJyb3IgdG8gbG9jYWxTdG9yYWdlIChjYXVnaHQgbm8tb3AgaW4gcmVhbCBQaWxsb3dmb3J0IGdhbWUgaWZyYW1lcylcbiAgICAgIC8vIHNvIGhvc3RsZXNzIGlmcmFtZXMgc3RpbGwgcGVyc2lzdCBpZiBubyBlYXJsaWVyIHJlYWQgdGltZWQgb3V0LCB3aGlsZVxuICAgICAgLy8gcmV0dXJuaW5nIGBkYXRhYCBwcmVzZXJ2ZXMgc3RvcmFnZS5qcydzIHNldEJhdGNoICsgZmx1c2hJbW1lZGlhdGUuXG4gICAgICBtaXJyb3JBdXRvU2F2ZVRvTG9jYWxTdG9yYWdlKGRhdGEsIG9wdGlvbnMpO1xuICAgICAgcmV0dXJuIGRhdGE7XG4gICAgfSwgb3B0aW9ucyk7XG4gIH1cblxuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgY29uc3QgcnVuID0gYXN5bmMgKHJlYXNvbjogc3RyaW5nKSA9PiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgdHJ5IHtcbiAgICAgIGNvbnN0IGRhdGEgPSBhd2FpdCBjYWxsYmFjayhyZWFzb24pO1xuICAgICAgYXdhaXQgcGVyc2lzdEF1dG9TYXZlUmVzdWx0KGRhdGEsIG9wdGlvbnMpO1xuICAgIH0gY2F0Y2ggKGVycm9yKSB7XG4gICAgICBjb25zb2xlLmVycm9yKCdbd2ViLWtpdF0gYXV0by1zYXZlOicsIGVycm9yKTtcbiAgICB9XG4gIH07XG5cbiAgY29uc3QgYWJvcnQgPSBuZXcgQWJvcnRDb250cm9sbGVyKCk7XG4gIGNvbnN0IGxpc3RlbmVyT3B0cyA9IHtzaWduYWw6IGFib3J0LnNpZ25hbH07XG4gIGNvbnN0IGRvYyA9IChnbG9iYWxUaGlzIGFzIHtkb2N1bWVudD86IERvY3VtZW50fSkuZG9jdW1lbnQ7XG4gIGNvbnN0IHdpbiA9IChnbG9iYWxUaGlzIGFzIHt3aW5kb3c/OiBXaW5kb3d9KS53aW5kb3c7XG4gIGRvYz8uYWRkRXZlbnRMaXN0ZW5lcihcbiAgICAndmlzaWJpbGl0eWNoYW5nZScsXG4gICAgKCkgPT4ge1xuICAgICAgaWYgKGRvYz8udmlzaWJpbGl0eVN0YXRlID09PSAnaGlkZGVuJykgdm9pZCBydW4oJ3Zpc2liaWxpdHljaGFuZ2UnKTtcbiAgICB9LFxuICAgIGxpc3RlbmVyT3B0cyxcbiAgKTtcbiAgd2luPy5hZGRFdmVudExpc3RlbmVyKCdwYWdlaGlkZScsICgpID0+IHZvaWQgcnVuKCdwYWdlaGlkZScpLCBsaXN0ZW5lck9wdHMpO1xuXG4gIGNvbnN0IHJhd0ludGVydmFsID0gb3B0aW9ucy5pbnRlcnZhbE1zID8/IDEwMDAwO1xuICBsZXQgdGltZXI6IFJldHVyblR5cGU8dHlwZW9mIHNldEludGVydmFsPiB8IG51bGwgPSBudWxsO1xuICBpZiAoTnVtYmVyLmlzRmluaXRlKHJhd0ludGVydmFsKSAmJiByYXdJbnRlcnZhbCA+IDApIHtcbiAgICBjb25zdCBjbGFtcGVkTXMgPSBNYXRoLm1heCgxMDAwLCByYXdJbnRlcnZhbCk7XG4gICAgdGltZXIgPSBzZXRJbnRlcnZhbCgoKSA9PiB2b2lkIHJ1bignaW50ZXJ2YWwnKSwgY2xhbXBlZE1zKTtcbiAgfVxuXG4gIHJldHVybiAoKSA9PiB7XG4gICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgIGFib3J0LmFib3J0KCk7XG4gICAgaWYgKHRpbWVyICE9PSBudWxsKSBjbGVhckludGVydmFsKHRpbWVyKTtcbiAgfTtcbn1cblxuLyoqXG4gKiBTaG93cyBvciB1cGRhdGVzIHRvdWNoIGNvbnRyb2xzIG9uIHBob25lcywgb3IgaGlkZXMgdGhlbSB3aGVuIGBudWxsYC5cbiAqIFNhZmUgbm8tb3Agd2hlbiB0aGUgdG91Y2gtZ2FtZXBhZCBzY3JpcHQgaXMgbm90IGxvYWRlZC5cbiAqL1xuZXhwb3J0IGZ1bmN0aW9uIHNldFRvdWNoQ29udHJvbHMoY29udHJvbHM6IEdhbWVwYWRDb250cm9scyB8IG51bGwpOiB2b2lkIHtcbiAgdHJ5IHtcbiAgICAoXG4gICAgICBnbG9iYWxUaGlzIGFzIHtwaWxsb3dmb3J0PzogUGlsbG93Zm9ydEdsb2JhbH1cbiAgICApLnBpbGxvd2ZvcnQ/LmdhbWVwYWQ/LnNldENvbnRyb2xzKGNvbnRyb2xzKTtcbiAgfSBjYXRjaCB7XG4gICAgLy8gSWdub3JlIGlmIHRvdWNoLWdhbWVwYWQgaG9zdCBzY3JpcHQgaXMgdW5hdmFpbGFibGUuXG4gIH1cbn1cbiIsICIvKipcbiAqIEBmaWxlb3ZlcnZpZXcgRW5naW5lLWFnbm9zdGljIFdlYiBBdWRpbyBwbHVtYmluZyBmb3IgUGlsbG93Zm9ydCBXZWIgZ2FtZXMuXG4gKlxuICogSGFuZGxlcyBmaXJzdC1nZXN0dXJlIEF1ZGlvQ29udGV4dCB1bmxvY2ssIGlmcmFtZS1zYWZlIGBmZXRjaChzdHJpbmcpYCBhdWRpb1xuICogbG9hZGluZywgbG9vcGluZyBCR00gd2l0aCBjcm9zc2ZhZGUvc3RvcCwgcmF0ZS1saW1pdGVkIG9uZS1zaG90IFNGWCwgdm9sdW1lXG4gKiBidXNlcywgYW5kIG9wdGlvbmFsIG11dGUgcGVyc2lzdGVuY2UuIENvbnRhaW5zIG5vIHByZXNldCBzb3VuZHM7IGV4cG9zZXNcbiAqIGBjb250ZXh0YCBhbmQgYHNmeEdhaW5gL2BiZ21HYWluYCBzbyBnYW1lcyB3aXRoIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzIGNhblxuICogY29ubmVjdCBpbnRvIHRoZSBzYW1lIHVubG9ja2VkLCBtdXRlLWF3YXJlIGJ1cy5cbiAqL1xuXG5pbXBvcnQge2xvYWRTdGF0ZSwgc2F2ZVN0YXRlfSBmcm9tICdAcGlsbG93Zm9ydC93ZWIta2l0L3BsYXRmb3JtJztcblxuLyoqIE9wdGlvbnMgZm9yIGNyZWF0ZUF1ZGlvKCkuICovXG5leHBvcnQgaW50ZXJmYWNlIEF1ZGlvT3B0aW9ucyB7XG4gIC8qKiBJbml0aWFsIEJHTSBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC41LiAqL1xuICBiZ21Wb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIFNGWCBidXMgZ2FpbiBpbiBbMCwgMV0uIERlZmF1bHQgMC44LiAqL1xuICBzZnhWb2x1bWU/OiBudW1iZXI7XG4gIC8qKiBJbml0aWFsIG11dGUgc3RhdGUgKG92ZXJyaWRkZW4gaWYgYG11dGVTdG9yYWdlS2V5YCBoYXMgYSBzYXZlZCB2YWx1ZSkuICovXG4gIG11dGVkPzogYm9vbGVhbjtcbiAgLyoqIFdoZW4gc2V0LCBsb2FkcyBhbmQgcGVyc2lzdHMgdGhlIG11dGUgYm9vbGVhbiB1bmRlciB0aGlzIHN0b3JhZ2Uga2V5LiAqL1xuICBtdXRlU3RvcmFnZUtleT86IHN0cmluZztcbiAgLyoqIERlZmF1bHQgbWluaW11bSBtcyBiZXR3ZWVuIGlkZW50aWNhbCBTRlggcGxheXMuIERlZmF1bHQgNDAuICovXG4gIGRlZmF1bHRTZnhNaW5HYXBNcz86IG51bWJlcjtcbiAgLyoqIFRlc3QgaG9vayBmb3Igc3VwcGx5aW5nIGEgZmFrZSBBdWRpb0NvbnRleHQuICovXG4gIGNyZWF0ZUNvbnRleHQ/OiAoKSA9PiBBdWRpb0NvbnRleHQ7XG4gIC8qKiBUZXN0IGhvb2sgZm9yIHRoZSBtb25vdG9uaWMgY2xvY2sgKG1zKS4gRGVmYXVsdHMgdG8gYHBlcmZvcm1hbmNlLm5vd2AuICovXG4gIG5vdz86ICgpID0+IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlCZ20oKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgQmdtUGxheU9wdGlvbnMge1xuICBsb29wPzogYm9vbGVhbjtcbiAgLyoqIFBlci10cmFjayBnYWluIG11bHRpcGxpZXIgaW4gWzAsIDFdLiBEZWZhdWx0IDEuICovXG4gIHZvbHVtZT86IG51bWJlcjtcbiAgLyoqIE9wdGlvbmFsIGZhZGUtaW4vb3V0IGR1cmF0aW9uIGluIG1zLiBEZWZhdWx0IDAuICovXG4gIGZhZGVNcz86IG51bWJlcjtcbn1cblxuLyoqIE9wdGlvbnMgZm9yIHBsYXlTZngoKS4gKi9cbmV4cG9ydCBpbnRlcmZhY2UgU2Z4UGxheU9wdGlvbnMge1xuICAvKiogUGVyLXBsYXkgZ2FpbiBtdWx0aXBsaWVyIGluIFswLCAxXS4gRGVmYXVsdCAxLiAqL1xuICB2b2x1bWU/OiBudW1iZXI7XG4gIC8qKiBCYXNlIHBsYXliYWNrIHJhdGUuIERlZmF1bHQgMS4gKi9cbiAgcmF0ZT86IG51bWJlcjtcbiAgLyoqIFJhbmRvbSBcdTAwQjEgcGxheWJhY2sgcmF0ZSBzcHJlYWQgKGUuZy4gMC4wOCBcdTIxOTIgW3JhdGUtMC4wOCwgcmF0ZSswLjA4XSkuICovXG4gIGppdHRlcj86IG51bWJlcjtcbiAgLyoqIE1pbmltdW0gbXMgYmV0d2VlbiBwbGF5cyBvZiB0aGUgc2FtZSBrZXkuIERlZmF1bHRzIHRvIGBkZWZhdWx0U2Z4TWluR2FwTXNgLiAqL1xuICBtaW5HYXBNcz86IG51bWJlcjtcbn1cblxuLyoqIEhhbmRsZSByZXR1cm5lZCBieSBjcmVhdGVBdWRpbygpLiAqL1xuZXhwb3J0IGludGVyZmFjZSBBdWRpb01hbmFnZXIge1xuICAvKiogVW5sb2NrZWQgQXVkaW9Db250ZXh0IChudWxsIGJlZm9yZSBmaXJzdCB1bmxvY2sgb3Igd2hlbiB1bnN1cHBvcnRlZCkuICovXG4gIHJlYWRvbmx5IGNvbnRleHQ6IEF1ZGlvQ29udGV4dCB8IG51bGw7XG4gIC8qKiBCR00gZ2FpbiBidXMgZm9yIGN1c3RvbSByb3V0aW5nLiAqL1xuICByZWFkb25seSBiZ21HYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBTRlggZ2FpbiBidXMgZm9yIGN1c3RvbSBXZWIgQXVkaW8gc3ludGhzLiAqL1xuICByZWFkb25seSBzZnhHYWluOiBHYWluTm9kZSB8IG51bGw7XG4gIC8qKiBMYXppbHkgY3JlYXRlcyBhbmQgcmVzdW1lcyB0aGUgQXVkaW9Db250ZXh0OyBzYWZlIHRvIGNhbGwgcmVwZWF0ZWRseS4gKi9cbiAgdW5sb2NrKCk6IFByb21pc2U8dm9pZD47XG4gIC8qKiBQcmVsb2FkcyBuYW1lZCBhdWRpbyBVUkxzIGluIHBhcmFsbGVsOyBuZXZlciByZWplY3RzIG9uIG1pc3NpbmcgZmlsZXMuICovXG4gIGxvYWQoXG4gICAgdHJhY2tzOiBSZWNvcmQ8c3RyaW5nLCBzdHJpbmcgfCBVUkw+LFxuICApOiBQcm9taXNlPHtsb2FkZWQ6IHN0cmluZ1tdOyBmYWlsZWQ6IHN0cmluZ1tdfT47XG4gIC8qKiBQbGF5cyBhIHByZWxvYWRlZCBrZXkgb3IgVVJMIGFzIGxvb3BpbmcgQkdNLiAqL1xuICBwbGF5QmdtKGtleU9yVXJsOiBzdHJpbmcsIG9wdGlvbnM/OiBCZ21QbGF5T3B0aW9ucyk6IHZvaWQ7XG4gIC8qKiBTdG9wcyBhY3RpdmUgQkdNICh3aXRoIG9wdGlvbmFsIGZhZGUtb3V0IGluIG1zKS4gKi9cbiAgc3RvcEJnbShmYWRlTXM/OiBudW1iZXIpOiB2b2lkO1xuICAvKiogUGxheXMgYSBwcmVsb2FkZWQga2V5IG9yIFVSTCBhcyBhIG9uZS1zaG90IFNGWC4gKi9cbiAgcGxheVNmeChrZXlPclVybDogc3RyaW5nLCBvcHRpb25zPzogU2Z4UGxheU9wdGlvbnMpOiB2b2lkO1xuICBzZXRNdXRlZChtdXRlZDogYm9vbGVhbik6IHZvaWQ7XG4gIHRvZ2dsZU11dGUoKTogYm9vbGVhbjtcbiAgaXNNdXRlZCgpOiBib29sZWFuO1xuICBzZXRCZ21Wb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICBzZXRTZnhWb2x1bWUodm9sdW1lOiBudW1iZXIpOiB2b2lkO1xuICAvKiogU3RvcHMgYXVkaW8sIHJlbW92ZXMgZ2VzdHVyZSBsaXN0ZW5lcnMsIGFuZCBjbG9zZXMgdGhlIEF1ZGlvQ29udGV4dC4gKi9cbiAgZGlzcG9zZSgpOiB2b2lkO1xufVxuXG5mdW5jdGlvbiBjbGFtcDAxKHY6IG51bWJlcik6IG51bWJlciB7XG4gIHJldHVybiBOdW1iZXIuaXNGaW5pdGUodikgPyBNYXRoLm1pbigxLCBNYXRoLm1heCgwLCB2KSkgOiAwO1xufVxuXG5hc3luYyBmdW5jdGlvbiByZWFkU2F2ZWRNdXRlKGtleTogc3RyaW5nKTogUHJvbWlzZTxib29sZWFuIHwgbnVsbD4ge1xuICBjb25zdCB2YWwgPSBhd2FpdCBsb2FkU3RhdGU8Ym9vbGVhbiB8IG51bGw+KGtleSwgbnVsbCk7XG4gIHJldHVybiB0eXBlb2YgdmFsID09PSAnYm9vbGVhbicgPyB2YWwgOiBudWxsO1xufVxuXG5mdW5jdGlvbiB3cml0ZVNhdmVkTXV0ZShrZXk6IHN0cmluZywgbXV0ZWQ6IGJvb2xlYW4pOiB2b2lkIHtcbiAgdm9pZCBzYXZlU3RhdGUoa2V5LCBtdXRlZCk7XG59XG5cbi8qKiBDcmVhdGVzIGFuIGVuZ2luZS1hZ25vc3RpYyBXZWIgQXVkaW8gbWFuYWdlciB3aXRoIGF1dG9tYXRpYyBnZXN0dXJlIHVubG9jay4gKi9cbmV4cG9ydCBmdW5jdGlvbiBjcmVhdGVBdWRpbyhvcHRpb25zOiBBdWRpb09wdGlvbnMgPSB7fSk6IEF1ZGlvTWFuYWdlciB7XG4gIGxldCBiZ21Wb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuYmdtVm9sdW1lID8/IDAuNSk7XG4gIGxldCBzZnhWb2x1bWUgPSBjbGFtcDAxKG9wdGlvbnMuc2Z4Vm9sdW1lID8/IDAuOCk7XG4gIGxldCBtdXRlZCA9IEJvb2xlYW4ob3B0aW9ucy5tdXRlZCA/PyBmYWxzZSk7XG4gIGNvbnN0IG11dGVTdG9yYWdlS2V5ID0gb3B0aW9ucy5tdXRlU3RvcmFnZUtleTtcbiAgY29uc3QgZGVmYXVsdFNmeE1pbkdhcE1zID0gTWF0aC5tYXgoMCwgb3B0aW9ucy5kZWZhdWx0U2Z4TWluR2FwTXMgPz8gNDApO1xuICBjb25zdCBub3cgPSBvcHRpb25zLm5vdyA/PyAoKCkgPT4gcGVyZm9ybWFuY2Uubm93KCkpO1xuXG4gIGxldCBjdHg6IEF1ZGlvQ29udGV4dCB8IG51bGwgPSBudWxsO1xuICBsZXQgbWFzdGVyR2FpbjogR2Fpbk5vZGUgfCBudWxsID0gbnVsbDtcbiAgbGV0IGJnbUdhaW46IEdhaW5Ob2RlIHwgbnVsbCA9IG51bGw7XG4gIGxldCBzZnhHYWluOiBHYWluTm9kZSB8IG51bGwgPSBudWxsO1xuICBsZXQgZGlzcG9zZWQgPSBmYWxzZTtcbiAgbGV0IG11dGVFeHBsaWNpdGx5U2V0ID0gZmFsc2U7XG5cbiAgY29uc3QgcmF3Qnl0ZXMgPSBuZXcgTWFwPHN0cmluZywgQXJyYXlCdWZmZXI+KCk7XG4gIGNvbnN0IGRlY29kZWQgPSBuZXcgTWFwPHN0cmluZywgQXVkaW9CdWZmZXI+KCk7XG4gIGNvbnN0IHBlbmRpbmdMb2FkcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPHZvaWQ+PigpO1xuICBjb25zdCByZWdpc3RlcmVkS2V5cyA9IG5ldyBTZXQ8c3RyaW5nPigpO1xuICBjb25zdCBwZW5kaW5nRGVjb2RlcyA9IG5ldyBNYXA8c3RyaW5nLCBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4+KCk7XG4gIGNvbnN0IGxhc3RTZnhBdCA9IG5ldyBNYXA8c3RyaW5nLCBudW1iZXI+KCk7XG5cbiAgbGV0IGN1cnJlbnRCZ206IHtcbiAgICBrZXk6IHN0cmluZztcbiAgICBzb3VyY2U6IEF1ZGlvQnVmZmVyU291cmNlTm9kZTtcbiAgICBnYWluOiBHYWluTm9kZTtcbiAgfSB8IG51bGwgPSBudWxsO1xuICBsZXQgcGVuZGluZ0JnbToge2tleTogc3RyaW5nOyBvcHRzOiBCZ21QbGF5T3B0aW9uc30gfCBudWxsID0gbnVsbDtcbiAgbGV0IGxvYWRpbmdCZ21LZXk6IHN0cmluZyB8IG51bGwgPSBudWxsO1xuICBsZXQgYmdtR2VuZXJhdGlvbiA9IDA7XG5cbiAgaWYgKG11dGVTdG9yYWdlS2V5KSB7XG4gICAgdm9pZCByZWFkU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5KS50aGVuKChzYXZlZCkgPT4ge1xuICAgICAgaWYgKCFkaXNwb3NlZCAmJiAhbXV0ZUV4cGxpY2l0bHlTZXQgJiYgc2F2ZWQgIT09IG51bGwpIHtcbiAgICAgICAgbXV0ZWQgPSBzYXZlZDtcbiAgICAgICAgc3luY0dhaW5zKCk7XG4gICAgICB9XG4gICAgfSk7XG4gIH1cblxuICBmdW5jdGlvbiBzeW5jR2FpbnMoKTogdm9pZCB7XG4gICAgaWYgKG1hc3RlckdhaW4pIG1hc3RlckdhaW4uZ2Fpbi52YWx1ZSA9IG11dGVkID8gMCA6IDE7XG4gICAgaWYgKGJnbUdhaW4pIGJnbUdhaW4uZ2Fpbi52YWx1ZSA9IGJnbVZvbHVtZTtcbiAgICBpZiAoc2Z4R2Fpbikgc2Z4R2Fpbi5nYWluLnZhbHVlID0gc2Z4Vm9sdW1lO1xuICB9XG5cbiAgZnVuY3Rpb24gZW5zdXJlQ29udGV4dCgpOiBBdWRpb0NvbnRleHQgfCBudWxsIHtcbiAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgIGlmIChjdHgpIHJldHVybiBjdHg7XG4gICAgY29uc3QgY3RvciA9XG4gICAgICBvcHRpb25zLmNyZWF0ZUNvbnRleHQgPz9cbiAgICAgICgoKSA9PiB7XG4gICAgICAgIGNvbnN0IEF1ZGlvQ3R4ID1cbiAgICAgICAgICBnbG9iYWxUaGlzLkF1ZGlvQ29udGV4dCA/P1xuICAgICAgICAgIChnbG9iYWxUaGlzIGFzIHt3ZWJraXRBdWRpb0NvbnRleHQ/OiB0eXBlb2YgQXVkaW9Db250ZXh0fSlcbiAgICAgICAgICAgIC53ZWJraXRBdWRpb0NvbnRleHQ7XG4gICAgICAgIGlmICghQXVkaW9DdHgpIHRocm93IG5ldyBFcnJvcignQXVkaW9Db250ZXh0IHVuYXZhaWxhYmxlJyk7XG4gICAgICAgIHJldHVybiBuZXcgQXVkaW9DdHgoKTtcbiAgICAgIH0pO1xuICAgIHRyeSB7XG4gICAgICBjdHggPSBjdG9yKCk7XG4gICAgICBtYXN0ZXJHYWluID0gY3R4LmNyZWF0ZUdhaW4oKTtcbiAgICAgIGJnbUdhaW4gPSBjdHguY3JlYXRlR2FpbigpO1xuICAgICAgc2Z4R2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBiZ21HYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBzZnhHYWluLmNvbm5lY3QobWFzdGVyR2Fpbik7XG4gICAgICBtYXN0ZXJHYWluLmNvbm5lY3QoY3R4LmRlc3RpbmF0aW9uKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgICAgcmV0dXJuIGN0eDtcbiAgICB9IGNhdGNoIHtcbiAgICAgIGN0eCA9IG51bGw7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiBmZXRjaEJ5dGVzKHVybDogc3RyaW5nIHwgVVJMKTogUHJvbWlzZTxBcnJheUJ1ZmZlciB8IG51bGw+IHtcbiAgICB0cnkge1xuICAgICAgLy8gUGxhaW4gc3RyaW5nIGZldGNoKCkgd29ya3MgaW5zaWRlIHRoZSBibG9iOiBwcmV2aWV3IGlmcmFtZSBicmlkZ2UuXG4gICAgICBjb25zdCByZXMgPSBhd2FpdCBmZXRjaChTdHJpbmcodXJsKSk7XG4gICAgICBpZiAoIXJlcy5vaykgcmV0dXJuIG51bGw7XG4gICAgICByZXR1cm4gYXdhaXQgcmVzLmFycmF5QnVmZmVyKCk7XG4gICAgfSBjYXRjaCB7XG4gICAgICByZXR1cm4gbnVsbDtcbiAgICB9XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiByZXNvbHZlQnVmZmVyKGtleU9yVXJsOiBzdHJpbmcpOiBQcm9taXNlPEF1ZGlvQnVmZmVyIHwgbnVsbD4ge1xuICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgY29uc3QgY2FjaGVkID0gZGVjb2RlZC5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChjYWNoZWQpIHJldHVybiBjYWNoZWQ7XG4gICAgY29uc3QgaW5mbGlnaHQgPSBwZW5kaW5nRGVjb2Rlcy5nZXQoa2V5T3JVcmwpO1xuICAgIGlmIChpbmZsaWdodCkgcmV0dXJuIGluZmxpZ2h0O1xuXG4gICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICB0cnkge1xuICAgICAgICBjb25zdCBwZW5kaW5nTG9hZCA9IHBlbmRpbmdMb2Fkcy5nZXQoa2V5T3JVcmwpO1xuICAgICAgICBpZiAocGVuZGluZ0xvYWQpIHtcbiAgICAgICAgICBhd2FpdCBwZW5kaW5nTG9hZDtcbiAgICAgICAgICBpZiAoZGlzcG9zZWQpIHJldHVybiBudWxsO1xuICAgICAgICAgIGNvbnN0IGFmdGVyTG9hZCA9IGRlY29kZWQuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgICBpZiAoYWZ0ZXJMb2FkKSByZXR1cm4gYWZ0ZXJMb2FkO1xuICAgICAgICB9XG4gICAgICAgIGNvbnN0IGF1ZGlvQ3R4ID0gZW5zdXJlQ29udGV4dCgpO1xuICAgICAgICBpZiAoIWF1ZGlvQ3R4KSByZXR1cm4gbnVsbDtcbiAgICAgICAgbGV0IGJ5dGVzID0gcmF3Qnl0ZXMuZ2V0KGtleU9yVXJsKTtcbiAgICAgICAgaWYgKCFieXRlcykge1xuICAgICAgICAgIGlmIChyZWdpc3RlcmVkS2V5cy5oYXMoa2V5T3JVcmwpKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBjb25zdCBmZXRjaGVkID0gYXdhaXQgZmV0Y2hCeXRlcyhrZXlPclVybCk7XG4gICAgICAgICAgaWYgKCFmZXRjaGVkIHx8IGRpc3Bvc2VkKSByZXR1cm4gbnVsbDtcbiAgICAgICAgICBieXRlcyA9IGZldGNoZWQ7XG4gICAgICAgIH1cbiAgICAgICAgLy8gU2xpY2Ugc28gZGVjb2RlQXVkaW9EYXRhIGRldGFjaGluZyB0aGUgYnVmZmVyIGRvZXMgbm90IGNvcnJ1cHQgY2FjaGUuXG4gICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGF1ZGlvQ3R4LmRlY29kZUF1ZGlvRGF0YShieXRlcy5zbGljZSgwKSk7XG4gICAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIG51bGw7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIGRlY29kZWQuc2V0KGtleU9yVXJsLCBidWYpO1xuICAgICAgICByZXR1cm4gYnVmO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJhd0J5dGVzLmRlbGV0ZShrZXlPclVybCk7XG4gICAgICAgIHJldHVybiBudWxsO1xuICAgICAgfSBmaW5hbGx5IHtcbiAgICAgICAgcGVuZGluZ0RlY29kZXMuZGVsZXRlKGtleU9yVXJsKTtcbiAgICAgIH1cbiAgICB9KSgpO1xuICAgIHBlbmRpbmdEZWNvZGVzLnNldChrZXlPclVybCwgdGFzayk7XG4gICAgcmV0dXJuIHRhc2s7XG4gIH1cblxuICBmdW5jdGlvbiBzdG9wQmdtKGZhZGVNcyA9IDApOiB2b2lkIHtcbiAgICBiZ21HZW5lcmF0aW9uKys7XG4gICAgcGVuZGluZ0JnbSA9IG51bGw7XG4gICAgbG9hZGluZ0JnbUtleSA9IG51bGw7XG4gICAgaWYgKCFjdXJyZW50QmdtKSByZXR1cm47XG4gICAgY29uc3QgYWN0aXZlID0gY3VycmVudEJnbTtcbiAgICBjdXJyZW50QmdtID0gbnVsbDtcbiAgICB0cnkge1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgY3R4ICYmIGFjdGl2ZS5nYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUpIHtcbiAgICAgICAgY29uc3QgdCA9IGN0eC5jdXJyZW50VGltZTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5jYW5jZWxTY2hlZHVsZWRWYWx1ZXM/Lih0KTtcbiAgICAgICAgYWN0aXZlLmdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKGFjdGl2ZS5nYWluLmdhaW4udmFsdWUsIHQpO1xuICAgICAgICBhY3RpdmUuZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKDAsIHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgICAgYWN0aXZlLnNvdXJjZS5zdG9wKHQgKyBmYWRlTXMgLyAxMDAwKTtcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIGFjdGl2ZS5zb3VyY2Uuc3RvcCgpO1xuICAgICAgfVxuICAgIH0gY2F0Y2gge1xuICAgICAgLy8gU291cmNlIG1heSBhbHJlYWR5IGhhdmUgZW5kZWQuXG4gICAgfVxuICB9XG5cbiAgZnVuY3Rpb24gc3RhcnRCZ21Ob3coa2V5OiBzdHJpbmcsIG9wdHM6IEJnbVBsYXlPcHRpb25zLCBnZW46IG51bWJlcik6IHZvaWQge1xuICAgIGxvYWRpbmdCZ21LZXkgPSBrZXk7XG4gICAgdm9pZCByZXNvbHZlQnVmZmVyKGtleSkudGhlbigoYnVmZmVyKSA9PiB7XG4gICAgICBpZiAoZ2VuID09PSBiZ21HZW5lcmF0aW9uICYmIGxvYWRpbmdCZ21LZXkgPT09IGtleSkge1xuICAgICAgICBsb2FkaW5nQmdtS2V5ID0gbnVsbDtcbiAgICAgIH1cbiAgICAgIGlmIChkaXNwb3NlZCB8fCBnZW4gIT09IGJnbUdlbmVyYXRpb24gfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFiZ21HYWluKSB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICAgIGlmIChjdHguc3RhdGUgPT09ICdzdXNwZW5kZWQnKSB7XG4gICAgICAgIHBlbmRpbmdCZ20gPSB7a2V5LCBvcHRzfTtcbiAgICAgICAgcmV0dXJuO1xuICAgICAgfVxuICAgICAgY29uc3Qgc291cmNlID0gY3R4LmNyZWF0ZUJ1ZmZlclNvdXJjZSgpO1xuICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICBjb25zdCB0YXJnZXRWb2wgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgc291cmNlLmJ1ZmZlciA9IGJ1ZmZlcjtcbiAgICAgIHNvdXJjZS5sb29wID0gb3B0cy5sb29wID8/IHRydWU7XG4gICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgIGdhaW4uY29ubmVjdChiZ21HYWluKTtcbiAgICAgIGNvbnN0IGZhZGVNcyA9IE1hdGgubWF4KDAsIG9wdHMuZmFkZU1zID8/IDApO1xuICAgICAgaWYgKGZhZGVNcyA+IDAgJiYgZ2Fpbi5nYWluLmxpbmVhclJhbXBUb1ZhbHVlQXRUaW1lKSB7XG4gICAgICAgIGNvbnN0IHQgPSBjdHguY3VycmVudFRpbWU7XG4gICAgICAgIGdhaW4uZ2Fpbi5zZXRWYWx1ZUF0VGltZT8uKDAsIHQpO1xuICAgICAgICBnYWluLmdhaW4ubGluZWFyUmFtcFRvVmFsdWVBdFRpbWUodGFyZ2V0Vm9sLCB0ICsgZmFkZU1zIC8gMTAwMCk7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSB0YXJnZXRWb2w7XG4gICAgICB9XG4gICAgICBzb3VyY2Uub25lbmRlZCA9ICgpID0+IHtcbiAgICAgICAgaWYgKGN1cnJlbnRCZ20/LnNvdXJjZSA9PT0gc291cmNlKSB7XG4gICAgICAgICAgY3VycmVudEJnbSA9IG51bGw7XG4gICAgICAgIH1cbiAgICAgIH07XG4gICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIGN1cnJlbnRCZ20gPSB7a2V5LCBzb3VyY2UsIGdhaW59O1xuICAgIH0pO1xuICB9XG5cbiAgZnVuY3Rpb24gcGxheUJnbShrZXlPclVybDogc3RyaW5nLCBvcHRzOiBCZ21QbGF5T3B0aW9ucyA9IHt9KTogdm9pZCB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgaWYgKGN1cnJlbnRCZ20/LmtleSA9PT0ga2V5T3JVcmwgfHwgbG9hZGluZ0JnbUtleSA9PT0ga2V5T3JVcmwpIHJldHVybjtcbiAgICBzdG9wQmdtKG9wdHMuZmFkZU1zID8/IDApO1xuICAgIGNvbnN0IGdlbiA9ICsrYmdtR2VuZXJhdGlvbjtcbiAgICBjb25zdCBhdWRpb0N0eCA9IGVuc3VyZUNvbnRleHQoKTtcbiAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJykge1xuICAgICAgcGVuZGluZ0JnbSA9IHtrZXk6IGtleU9yVXJsLCBvcHRzfTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgc3RhcnRCZ21Ob3coa2V5T3JVcmwsIG9wdHMsIGdlbik7XG4gIH1cblxuICBhc3luYyBmdW5jdGlvbiB1bmxvY2soKTogUHJvbWlzZTx2b2lkPiB7XG4gICAgaWYgKGRpc3Bvc2VkKSByZXR1cm47XG4gICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgaWYgKCFhdWRpb0N0eCkgcmV0dXJuO1xuICAgIGlmIChhdWRpb0N0eC5zdGF0ZSA9PT0gJ3N1c3BlbmRlZCcpIHtcbiAgICAgIHRyeSB7XG4gICAgICAgIGF3YWl0IGF1ZGlvQ3R4LnJlc3VtZSgpO1xuICAgICAgfSBjYXRjaCB7XG4gICAgICAgIHJldHVybjtcbiAgICAgIH1cbiAgICB9XG4gICAgaWYgKGF1ZGlvQ3R4LnN0YXRlID09PSAncnVubmluZycpIHtcbiAgICAgIGFib3J0LmFib3J0KCk7XG4gICAgICBpZiAocGVuZGluZ0JnbSAmJiAhZGlzcG9zZWQpIHtcbiAgICAgICAgY29uc3Qge2tleSwgb3B0c30gPSBwZW5kaW5nQmdtO1xuICAgICAgICBwZW5kaW5nQmdtID0gbnVsbDtcbiAgICAgICAgc3RhcnRCZ21Ob3coa2V5LCBvcHRzLCBiZ21HZW5lcmF0aW9uKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBjb25zdCBhYm9ydCA9IG5ldyBBYm9ydENvbnRyb2xsZXIoKTtcbiAgY29uc3Qgd2luID0gKGdsb2JhbFRoaXMgYXMge3dpbmRvdz86IFdpbmRvd30pLndpbmRvdztcbiAgaWYgKHdpbj8uYWRkRXZlbnRMaXN0ZW5lcikge1xuICAgIGNvbnN0IG9uR2VzdHVyZSA9ICgpID0+IHtcbiAgICAgIHZvaWQgdW5sb2NrKCk7XG4gICAgfTtcbiAgICB3aW4uYWRkRXZlbnRMaXN0ZW5lcigncG9pbnRlcmRvd24nLCBvbkdlc3R1cmUsIHtzaWduYWw6IGFib3J0LnNpZ25hbH0pO1xuICAgIHdpbi5hZGRFdmVudExpc3RlbmVyKCdrZXlkb3duJywgb25HZXN0dXJlLCB7c2lnbmFsOiBhYm9ydC5zaWduYWx9KTtcbiAgfVxuXG4gIHJldHVybiB7XG4gICAgZ2V0IGNvbnRleHQoKSB7XG4gICAgICByZXR1cm4gY3R4O1xuICAgIH0sXG4gICAgZ2V0IGJnbUdhaW4oKSB7XG4gICAgICByZXR1cm4gYmdtR2FpbjtcbiAgICB9LFxuICAgIGdldCBzZnhHYWluKCkge1xuICAgICAgcmV0dXJuIHNmeEdhaW47XG4gICAgfSxcbiAgICB1bmxvY2ssXG4gICAgYXN5bmMgbG9hZCh0cmFja3MpIHtcbiAgICAgIGlmIChkaXNwb3NlZCkgcmV0dXJuIHtsb2FkZWQ6IFtdLCBmYWlsZWQ6IE9iamVjdC5rZXlzKHRyYWNrcyl9O1xuICAgICAgY29uc3QgbG9hZGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgY29uc3QgZmFpbGVkOiBzdHJpbmdbXSA9IFtdO1xuICAgICAgYXdhaXQgUHJvbWlzZS5hbGwoXG4gICAgICAgIE9iamVjdC5lbnRyaWVzKHRyYWNrcykubWFwKChba2V5LCB1cmxdKSA9PiB7XG4gICAgICAgICAgcmVnaXN0ZXJlZEtleXMuYWRkKGtleSk7XG4gICAgICAgICAgY29uc3QgdGFzayA9IChhc3luYyAoKSA9PiB7XG4gICAgICAgICAgICBjb25zdCBieXRlcyA9IGF3YWl0IGZldGNoQnl0ZXModXJsKTtcbiAgICAgICAgICAgIGlmICghYnl0ZXMgfHwgZGlzcG9zZWQpIHtcbiAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgICAgaWYgKGN0eCkge1xuICAgICAgICAgICAgICB0cnkge1xuICAgICAgICAgICAgICAgIGNvbnN0IGJ1ZiA9IGF3YWl0IGN0eC5kZWNvZGVBdWRpb0RhdGEoYnl0ZXMuc2xpY2UoMCkpO1xuICAgICAgICAgICAgICAgIGlmIChkaXNwb3NlZCkge1xuICAgICAgICAgICAgICAgICAgZmFpbGVkLnB1c2goa2V5KTtcbiAgICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgICB9XG4gICAgICAgICAgICAgICAgZGVjb2RlZC5zZXQoa2V5LCBidWYpO1xuICAgICAgICAgICAgICAgIGxvYWRlZC5wdXNoKGtleSk7XG4gICAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgICB9IGNhdGNoIHtcbiAgICAgICAgICAgICAgICBmYWlsZWQucHVzaChrZXkpO1xuICAgICAgICAgICAgICAgIHJldHVybjtcbiAgICAgICAgICAgICAgfVxuICAgICAgICAgICAgfVxuICAgICAgICAgICAgcmF3Qnl0ZXMuc2V0KGtleSwgYnl0ZXMpO1xuICAgICAgICAgICAgbG9hZGVkLnB1c2goa2V5KTtcbiAgICAgICAgICB9KSgpO1xuICAgICAgICAgIGNvbnN0IHRyYWNrZWQgPSB0YXNrLmZpbmFsbHkoKCkgPT4ge1xuICAgICAgICAgICAgaWYgKHBlbmRpbmdMb2Fkcy5nZXQoa2V5KSA9PT0gdHJhY2tlZCkge1xuICAgICAgICAgICAgICBwZW5kaW5nTG9hZHMuZGVsZXRlKGtleSk7XG4gICAgICAgICAgICB9XG4gICAgICAgICAgfSk7XG4gICAgICAgICAgcGVuZGluZ0xvYWRzLnNldChrZXksIHRyYWNrZWQpO1xuICAgICAgICAgIHJldHVybiB0cmFja2VkO1xuICAgICAgICB9KSxcbiAgICAgICk7XG4gICAgICByZXR1cm4ge2xvYWRlZCwgZmFpbGVkfTtcbiAgICB9LFxuICAgIHBsYXlCZ20sXG4gICAgc3RvcEJnbSxcbiAgICBwbGF5U2Z4KGtleU9yVXJsLCBvcHRzID0ge30pIHtcbiAgICAgIGlmIChkaXNwb3NlZCB8fCBtdXRlZCkgcmV0dXJuO1xuICAgICAgY29uc3QgYXVkaW9DdHggPSBlbnN1cmVDb250ZXh0KCk7XG4gICAgICBpZiAoIWF1ZGlvQ3R4IHx8IGF1ZGlvQ3R4LnN0YXRlID09PSAnc3VzcGVuZGVkJyB8fCAhc2Z4R2FpbikgcmV0dXJuO1xuICAgICAgY29uc3QgbWluR2FwID0gb3B0cy5taW5HYXBNcyA/PyBkZWZhdWx0U2Z4TWluR2FwTXM7XG4gICAgICBjb25zdCB0ID0gbm93KCk7XG4gICAgICBjb25zdCBwcmV2ID0gbGFzdFNmeEF0LmdldChrZXlPclVybCk7XG4gICAgICBpZiAobWluR2FwID4gMCAmJiBwcmV2ICE9PSB1bmRlZmluZWQgJiYgdCAtIHByZXYgPCBtaW5HYXApIHJldHVybjtcbiAgICAgIGxhc3RTZnhBdC5zZXQoa2V5T3JVcmwsIHQpO1xuXG4gICAgICB2b2lkIHJlc29sdmVCdWZmZXIoa2V5T3JVcmwpLnRoZW4oKGJ1ZmZlcikgPT4ge1xuICAgICAgICBpZiAoZGlzcG9zZWQgfHwgbXV0ZWQgfHwgIWJ1ZmZlciB8fCAhY3R4IHx8ICFzZnhHYWluKSByZXR1cm47XG4gICAgICAgIGNvbnN0IHNvdXJjZSA9IGN0eC5jcmVhdGVCdWZmZXJTb3VyY2UoKTtcbiAgICAgICAgY29uc3QgZ2FpbiA9IGN0eC5jcmVhdGVHYWluKCk7XG4gICAgICAgIHNvdXJjZS5idWZmZXIgPSBidWZmZXI7XG4gICAgICAgIGNvbnN0IGJhc2VSYXRlID0gb3B0cy5yYXRlID8/IDE7XG4gICAgICAgIGNvbnN0IGppdHRlciA9IG9wdHMuaml0dGVyID8/IDA7XG4gICAgICAgIGlmIChzb3VyY2UucGxheWJhY2tSYXRlKSB7XG4gICAgICAgICAgc291cmNlLnBsYXliYWNrUmF0ZS52YWx1ZSA9XG4gICAgICAgICAgICBqaXR0ZXIgPiAwXG4gICAgICAgICAgICAgID8gTWF0aC5tYXgoMC4yNSwgYmFzZVJhdGUgKyAoTWF0aC5yYW5kb20oKSAqIDIgLSAxKSAqIGppdHRlcilcbiAgICAgICAgICAgICAgOiBiYXNlUmF0ZTtcbiAgICAgICAgfVxuICAgICAgICBnYWluLmdhaW4udmFsdWUgPSBjbGFtcDAxKG9wdHMudm9sdW1lID8/IDEpO1xuICAgICAgICBzb3VyY2UuY29ubmVjdChnYWluKTtcbiAgICAgICAgZ2Fpbi5jb25uZWN0KHNmeEdhaW4pO1xuICAgICAgICBzb3VyY2Uuc3RhcnQoKTtcbiAgICAgIH0pO1xuICAgIH0sXG4gICAgc2V0TXV0ZWQobmV4dCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSBCb29sZWFuKG5leHQpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgICBpZiAobXV0ZVN0b3JhZ2VLZXkpIHdyaXRlU2F2ZWRNdXRlKG11dGVTdG9yYWdlS2V5LCBtdXRlZCk7XG4gICAgfSxcbiAgICB0b2dnbGVNdXRlKCkge1xuICAgICAgbXV0ZUV4cGxpY2l0bHlTZXQgPSB0cnVlO1xuICAgICAgbXV0ZWQgPSAhbXV0ZWQ7XG4gICAgICBzeW5jR2FpbnMoKTtcbiAgICAgIGlmIChtdXRlU3RvcmFnZUtleSkgd3JpdGVTYXZlZE11dGUobXV0ZVN0b3JhZ2VLZXksIG11dGVkKTtcbiAgICAgIHJldHVybiBtdXRlZDtcbiAgICB9LFxuICAgIGlzTXV0ZWQ6ICgpID0+IG11dGVkLFxuICAgIHNldEJnbVZvbHVtZSh2b2x1bWUpIHtcbiAgICAgIGJnbVZvbHVtZSA9IGNsYW1wMDEodm9sdW1lKTtcbiAgICAgIHN5bmNHYWlucygpO1xuICAgIH0sXG4gICAgc2V0U2Z4Vm9sdW1lKHZvbHVtZSkge1xuICAgICAgc2Z4Vm9sdW1lID0gY2xhbXAwMSh2b2x1bWUpO1xuICAgICAgc3luY0dhaW5zKCk7XG4gICAgfSxcbiAgICBkaXNwb3NlKCkge1xuICAgICAgZGlzcG9zZWQgPSB0cnVlO1xuICAgICAgc3RvcEJnbSgpO1xuICAgICAgYWJvcnQuYWJvcnQoKTtcbiAgICAgIGNvbnN0IHRvQ2xvc2UgPSBjdHg7XG4gICAgICBjdHggPSBudWxsO1xuICAgICAgbWFzdGVyR2FpbiA9IG51bGw7XG4gICAgICBiZ21HYWluID0gbnVsbDtcbiAgICAgIHNmeEdhaW4gPSBudWxsO1xuICAgICAgdm9pZCB0b0Nsb3NlPy5jbG9zZT8uKCkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH0sXG4gIH07XG59XG4iLCAiaW1wb3J0IHsgY3JlYXRlQXVkaW8sIHR5cGUgQXVkaW9NYW5hZ2VyIH0gZnJvbSAnQHBpbGxvd2ZvcnQvd2ViLWtpdC9hdWRpbyc7XG5cbmV4cG9ydCB0eXBlIFNmeEtleSA9XG4gIHwgJ2NsaWNrJ1xuICB8ICdwb3AnXG4gIHwgJ3BhaXInXG4gIHwgJ2NodXRlX2dvb2QnXG4gIHwgJ2phbV9jbGFuZydcbiAgfCAndGFwX2dlYXInXG4gIHwgJ3NxdWlycmVsX3NxdWVhaydcbiAgfCAndmlwX2JlbGwnXG4gIHwgJ3VwZ3JhZGVfY2hpbWUnXG4gIHwgJ2Zyb3N0X2NyYWNrJztcblxuY2xhc3MgT3JjaGFyZEF1ZGlvIHtcbiAgcHJpdmF0ZSBtYW5hZ2VyOiBBdWRpb01hbmFnZXI7XG4gIHByaXZhdGUgbG9hZGVkID0gZmFsc2U7XG4gIHByaXZhdGUgYmdtU3RhcnRlZCA9IGZhbHNlO1xuXG4gIGNvbnN0cnVjdG9yKCkge1xuICAgIHRoaXMubWFuYWdlciA9IGNyZWF0ZUF1ZGlvKHtcbiAgICAgIGJnbVZvbHVtZTogMC4zNCxcbiAgICAgIHNmeFZvbHVtZTogMC43MixcbiAgICAgIG11dGVTdG9yYWdlS2V5OiAnb2RkX2V2ZW5fb3JjaGFyZF9tdXRlZCcsXG4gICAgICBkZWZhdWx0U2Z4TWluR2FwTXM6IDQ1LFxuICAgIH0pO1xuICB9XG5cbiAgYXN5bmMgaW5pdCgpOiBQcm9taXNlPHZvaWQ+IHtcbiAgICBpZiAodGhpcy5sb2FkZWQpIHJldHVybjtcbiAgICB0aGlzLmxvYWRlZCA9IHRydWU7XG4gICAgYXdhaXQgdGhpcy5tYW5hZ2VyLmxvYWQoe1xuICAgICAgYmdtOiAnYXNzZXRzL2F1ZGlvL29yY2hhcmRfYmdtLm1wMycsXG4gICAgICBjbGljazogJ2Fzc2V0cy9hdWRpby9jbGljay53YXYnLFxuICAgICAgcG9wOiAnYXNzZXRzL2F1ZGlvL3BvcC53YXYnLFxuICAgICAgcGFpcjogJ2Fzc2V0cy9hdWRpby9wYWlyLndhdicsXG4gICAgICBjaHV0ZV9nb29kOiAnYXNzZXRzL2F1ZGlvL2NodXRlX2dvb2Qud2F2JyxcbiAgICAgIGphbV9jbGFuZzogJ2Fzc2V0cy9hdWRpby9qYW1fY2xhbmcud2F2JyxcbiAgICAgIHRhcF9nZWFyOiAnYXNzZXRzL2F1ZGlvL3RhcF9nZWFyLndhdicsXG4gICAgICBzcXVpcnJlbF9zcXVlYWs6ICdhc3NldHMvYXVkaW8vc3F1aXJyZWxfc3F1ZWFrLndhdicsXG4gICAgICB2aXBfYmVsbDogJ2Fzc2V0cy9hdWRpby92aXBfYmVsbC53YXYnLFxuICAgICAgdXBncmFkZV9jaGltZTogJ2Fzc2V0cy9hdWRpby91cGdyYWRlX2NoaW1lLndhdicsXG4gICAgICBmcm9zdF9jcmFjazogJ2Fzc2V0cy9hdWRpby9mcm9zdF9jcmFjay53YXYnLFxuICAgIH0pO1xuICB9XG5cbiAgdW5sb2NrQW5kU3RhcnRCZ20oKTogdm9pZCB7XG4gICAgdGhpcy5tYW5hZ2VyLnVubG9jaygpO1xuICAgIGlmICghdGhpcy5iZ21TdGFydGVkKSB7XG4gICAgICB0aGlzLmJnbVN0YXJ0ZWQgPSB0cnVlO1xuICAgICAgdGhpcy5tYW5hZ2VyLnBsYXlCZ20oJ2JnbScsIHsgbG9vcDogdHJ1ZSwgdm9sdW1lOiAwLjM0LCBmYWRlTXM6IDQ1MCB9KTtcbiAgICB9XG4gIH1cblxuICBwbGF5KGtleTogU2Z4S2V5LCByYXRlID0gMSwgaml0dGVyID0gMC4wNSk6IHZvaWQge1xuICAgIHRoaXMubWFuYWdlci51bmxvY2soKTtcbiAgICB0aGlzLm1hbmFnZXIucGxheVNmeChrZXksIHsgcmF0ZSwgaml0dGVyIH0pO1xuICB9XG5cbiAgdG9nZ2xlTXV0ZSgpOiBib29sZWFuIHtcbiAgICB0aGlzLm1hbmFnZXIudW5sb2NrKCk7XG4gICAgY29uc3QgbmV4dCA9ICF0aGlzLm1hbmFnZXIuaXNNdXRlZCgpO1xuICAgIHRoaXMubWFuYWdlci5zZXRNdXRlZChuZXh0KTtcbiAgICByZXR1cm4gbmV4dDtcbiAgfVxuXG4gIGlzTXV0ZWQoKTogYm9vbGVhbiB7XG4gICAgcmV0dXJuIHRoaXMubWFuYWdlci5pc011dGVkKCk7XG4gIH1cbn1cblxuZXhwb3J0IGNvbnN0IG9yY2hhcmRBdWRpbyA9IG5ldyBPcmNoYXJkQXVkaW8oKTtcbiIsICJpbXBvcnQgUGhhc2VyIGZyb20gJ3BoYXNlcic7XG5pbXBvcnQgeyBsb2FkU3RhdGUsIHNhdmVTdGF0ZSB9IGZyb20gJ0BwaWxsb3dmb3J0L3dlYi1raXQvcGxhdGZvcm0nO1xuaW1wb3J0IHsgUk9VTkRTLCBTVE9SQUdFX0hJR0hfU0NPUkVfS0VZLCBVUEdSQURFUywgVklQUyB9IGZyb20gJy4uL2NvbmZpZyc7XG5pbXBvcnQgeyBvcmNoYXJkQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBidXMgfSBmcm9tICcuLi9ldmVudHMnO1xuaW1wb3J0IHR5cGUge1xuICBCYXNrZXREYXRhLFxuICBHYW1lU3RhdGVTbmFwc2hvdCxcbiAgSmFtU3RhdGUsXG4gIFBhcml0eSxcbiAgU2NyZWVuU3RhdGUsXG4gIFVwZ3JhZGVJZCxcbiAgVXBncmFkZXNPd25lZCxcbiAgVmlwSWQsXG4gIFZpcE9yZGVyLFxuICBXZWF0aGVyVHlwZSxcbn0gZnJvbSAnLi4vdHlwZXMnO1xuXG5pbnRlcmZhY2UgQmFza2V0VmlzdWFsIHtcbiAgZGF0YTogQmFza2V0RGF0YTtcbiAgY29udGFpbmVyOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBiYWRnZUJnOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIGJhZGdlVGV4dDogUGhhc2VyLkdhbWVPYmplY3RzLlRleHQ7XG4gIGxlYWZDb3ZlcjogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBmcm9zdE92ZXJsYXk6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgcmFpblJpbmc6IFBoYXNlci5HYW1lT2JqZWN0cy5HcmFwaGljcztcbiAgdmlwSGFsbzogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBzZWxlY3RSaW5nOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG59XG5cbmludGVyZmFjZSBTcXVpcnJlbEVudGl0eSB7XG4gIHNwcml0ZTogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICB0YXJnZXRYOiBudW1iZXI7XG4gIHRhcmdldFk6IG51bWJlcjtcbiAgc3BlZWQ6IG51bWJlcjtcbiAgYWxpdmU6IGJvb2xlYW47XG59XG5cbmludGVyZmFjZSBXZWF0aGVyUGFydGljbGUge1xuICBzcHJpdGU6IFBoYXNlci5HYW1lT2JqZWN0cy5JbWFnZSB8IFBoYXNlci5HYW1lT2JqZWN0cy5SZWN0YW5nbGU7XG4gIHZ4OiBudW1iZXI7XG4gIHZ5OiBudW1iZXI7XG4gIHJvdFNwZWVkOiBudW1iZXI7XG59XG5cbmV4cG9ydCBjbGFzcyBPcmNoYXJkU2NlbmUgZXh0ZW5kcyBQaGFzZXIuU2NlbmUge1xuICAvLyBMYXlvdXQgbWV0cmljcyAobm9ybWFsaXplZCBpbiB2aWV3cG9ydCBwaXhlbHMpXG4gIHByaXZhdGUgdmlld1cgPSAxMjgwO1xuICBwcml2YXRlIHZpZXdIID0gNzIwO1xuICBwcml2YXRlIHlhcmRSZWN0ID0gbmV3IFBoYXNlci5HZW9tLlJlY3RhbmdsZSgxNjAsIDExMCwgOTYwLCA0NDApO1xuICBwcml2YXRlIGJlbHRZID0gMjMwO1xuICBwcml2YXRlIGV2ZW5DaHV0ZVBvcyA9IHsgeDogMTg1LCB5OiAzNjAgfTtcbiAgcHJpdmF0ZSBvZGRDaHV0ZVBvcyA9IHsgeDogMTA5NSwgeTogMzYwIH07XG5cbiAgLy8gV29ybGQgdmlzdWFsc1xuICBwcml2YXRlIGJnSW1hZ2UhOiBQaGFzZXIuR2FtZU9iamVjdHMuSW1hZ2U7XG4gIHByaXZhdGUgYmVsdEdyYXBoaWNzITogUGhhc2VyLkdhbWVPYmplY3RzLkdyYXBoaWNzO1xuICBwcml2YXRlIGJlbHRPZmZzZXQgPSAwO1xuICBwcml2YXRlIGV2ZW5DaHV0ZUNvbnRhaW5lciE6IFBoYXNlci5HYW1lT2JqZWN0cy5Db250YWluZXI7XG4gIHByaXZhdGUgb2RkQ2h1dGVDb250YWluZXIhOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIGdhdGVBcmNoR3JhcGhpY3MhOiBQaGFzZXIuR2FtZU9iamVjdHMuR3JhcGhpY3M7XG4gIHByaXZhdGUga2VlcGVyU3ByaXRlITogUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICBwcml2YXRlIGtlZXBlclRhcmdldDogeyB4OiBudW1iZXI7IHk6IG51bWJlciB9IHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY2FycmllZEljb24hOiBQaGFzZXIuR2FtZU9iamVjdHMuQ29udGFpbmVyO1xuICBwcml2YXRlIHdlYXRoZXJUaW50ITogUGhhc2VyLkdhbWVPYmplY3RzLlJlY3RhbmdsZTtcblxuICAvLyBEeW5hbWljIGVudGl0aWVzXG4gIHByaXZhdGUgYmFza2V0czogQmFza2V0VmlzdWFsW10gPSBbXTtcbiAgcHJpdmF0ZSBzcXVpcnJlbHM6IFNxdWlycmVsRW50aXR5W10gPSBbXTtcbiAgcHJpdmF0ZSB3ZWF0aGVyUGFydGljbGVzOiBXZWF0aGVyUGFydGljbGVbXSA9IFtdO1xuICBwcml2YXRlIG5leHRCYXNrZXRJZCA9IDE7XG5cbiAgLy8gU2ltdWxhdGlvbiBzdGF0ZVxuICBwcml2YXRlIHNjcmVlbjogU2NyZWVuU3RhdGUgPSAndGl0bGUnO1xuICBwcml2YXRlIHJvdW5kID0gMTtcbiAgcHJpdmF0ZSBzY29yZSA9IDA7XG4gIHByaXZhdGUgaGlnaFNjb3JlID0gMDtcbiAgcHJpdmF0ZSBjb2lucyA9IDA7XG4gIHByaXZhdGUgc3RyZWFrID0gMDtcbiAgcHJpdmF0ZSBsaXZlcyA9IDM7XG4gIHByaXZhdGUgbWF4TGl2ZXMgPSAzO1xuICBwcml2YXRlIHNvcnRlZFRoaXNSb3VuZCA9IDA7XG4gIHByaXZhdGUgZ29hbFRoaXNSb3VuZCA9IDY7XG4gIHByaXZhdGUgdG90YWxTb3J0ZWQgPSAwO1xuICBwcml2YXRlIHRvdGFsTWlzdGFrZXMgPSAwO1xuICBwcml2YXRlIHZpY3RvcnkgPSBmYWxzZTtcbiAgcHJpdmF0ZSB3ZWF0aGVyOiBXZWF0aGVyVHlwZSA9ICdzdW5ueSc7XG4gIHByaXZhdGUgd2VhdGhlclRpbWVyID0gMDtcbiAgcHJpdmF0ZSB3ZWF0aGVySWR4ID0gMDtcbiAgcHJpdmF0ZSBhY3RpdmVCYXNrZXRJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgY2FycnlpbmdCYXNrZXRJZDogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdmlwT3JkZXI6IFZpcE9yZGVyIHwgbnVsbCA9IG51bGw7XG4gIHByaXZhdGUgdmlwU3Bhd25lZFRoaXNSb3VuZCA9IGZhbHNlO1xuICBwcml2YXRlIGphbTogSmFtU3RhdGUgfCBudWxsID0gbnVsbDtcbiAgcHJpdmF0ZSB1cGdyYWRlczogVXBncmFkZXNPd25lZCA9IHsgdHVyYm86IGZhbHNlLCBob3JzZXNob2U6IGZhbHNlLCBicmFjZXM6IGZhbHNlIH07XG4gIHByaXZhdGUgc3Bhd25UaW1lciA9IDA7XG4gIHByaXZhdGUgcGF1c2VkID0gZmFsc2U7XG5cbiAgLy8gSW5wdXQga2V5c1xuICBwcml2YXRlIGN1cnNvcnMhOiBQaGFzZXIuVHlwZXMuSW5wdXQuS2V5Ym9hcmQuQ3Vyc29yS2V5cztcbiAgcHJpdmF0ZSB3YXNkIToge1xuICAgIHc6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgYTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBzOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIGQ6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICBvOiBQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5O1xuICAgIG9uZTogUGhhc2VyLklucHV0LktleWJvYXJkLktleTtcbiAgICB0d286IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgc3BhY2U6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gICAgZW50ZXI6IFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXk7XG4gIH07XG4gIHByaXZhdGUgZ2FtZXBhZFByZXZTb3J0ID0gZmFsc2U7XG5cbiAgLy8gQm91bmQgbGlzdGVuZXIgcmVmcyBmb3IgY2xlYW4gdGVhcmRvd25cbiAgcHJpdmF0ZSBvblJlc2l6ZUJvdW5kPzogKGdhbWVTaXplOiBQaGFzZXIuU3RydWN0cy5TaXplKSA9PiB2b2lkO1xuICBwcml2YXRlIGJ1c0hhbmRsZXJzOiBBcnJheTx7IGV2ZW50OiBrZXlvZiB0eXBlb2YgYnVzIGV4dGVuZHMgbmV2ZXIgPyBzdHJpbmcgOiBhbnk7IGZuOiAoLi4uYXJnczogYW55W10pID0+IHZvaWQgfT4gPSBbXTtcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICBzdXBlcih7IGtleTogJ09yY2hhcmRTY2VuZScgfSk7XG4gIH1cblxuICBwcmVsb2FkKCk6IHZvaWQge1xuICAgIHRoaXMubG9hZC5pbWFnZSgnb3JjaGFyZF9iZycsICdhc3NldHMvYmFja2dyb3VuZHMvb3JjaGFyZF9iZy5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2tlZXBlcl9jYXJ0JywgJ2Fzc2V0cy9zcHJpdGVzL2tlZXBlcl9jYXJ0LnBuZycpO1xuICAgIHRoaXMubG9hZC5pbWFnZSgnYmFza2V0JywgJ2Fzc2V0cy9zcHJpdGVzL2Jhc2tldC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2FwcGxlX3JlZCcsICdhc3NldHMvc3ByaXRlcy9hcHBsZV9yZWQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdhcHBsZV9nb2xkJywgJ2Fzc2V0cy9zcHJpdGVzL2FwcGxlX2dvbGQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdzcXVpcnJlbCcsICdhc3NldHMvc3ByaXRlcy9zcXVpcnJlbC5wbmcnKTtcbiAgICB0aGlzLmxvYWQuaW1hZ2UoJ2xlYWZfZ29sZCcsICdhc3NldHMvc3ByaXRlcy9sZWFmX2dvbGQucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCd0d2luX2NyYXRlJywgJ2Fzc2V0cy9zcHJpdGVzL3R3aW5fY3JhdGUucG5nJyk7XG4gICAgdGhpcy5sb2FkLmltYWdlKCdjaWRlcl9wcmVzcycsICdhc3NldHMvc3ByaXRlcy9jaWRlcl9wcmVzcy5wbmcnKTtcbiAgfVxuXG4gIGNyZWF0ZSgpOiB2b2lkIHtcbiAgICAvLyBSZXNldCBwZXItcnVuIGZsYWdzIGNsZWFubHlcbiAgICB0aGlzLmJhc2tldHMgPSBbXTtcbiAgICB0aGlzLnNxdWlycmVscyA9IFtdO1xuICAgIHRoaXMud2VhdGhlclBhcnRpY2xlcyA9IFtdO1xuICAgIHRoaXMubmV4dEJhc2tldElkID0gMTtcbiAgICB0aGlzLnBhdXNlZCA9IGZhbHNlO1xuICAgIHRoaXMuc2NyZWVuID0gJ3RpdGxlJztcblxuICAgIC8vIExvYWQgc2F2ZWQgaGlnaCBzY29yZSBhc3luY2hyb25vdXNseVxuICAgIGxvYWRTdGF0ZTxudW1iZXI+KFNUT1JBR0VfSElHSF9TQ09SRV9LRVksIDApLnRoZW4oKHZhbCkgPT4ge1xuICAgICAgaWYgKE51bWJlci5pc0Zpbml0ZSh2YWwpICYmIHZhbCA+IHRoaXMuaGlnaFNjb3JlKSB7XG4gICAgICAgIHRoaXMuaGlnaFNjb3JlID0gdmFsO1xuICAgICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgICAgfVxuICAgIH0pO1xuXG4gICAgLy8gQmFja2dyb3VuZFxuICAgIHRoaXMuYmdJbWFnZSA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdvcmNoYXJkX2JnJykuc2V0T3JpZ2luKDAuNSwgMC41KS5zZXREZXB0aCgwKTtcblxuICAgIC8vIEJlbHQgJiBTb3J0aW5nIEdhdGUgR3JhcGhpY3NcbiAgICB0aGlzLmJlbHRHcmFwaGljcyA9IHRoaXMuYWRkLmdyYXBoaWNzKCkuc2V0RGVwdGgoMik7XG4gICAgdGhpcy5nYXRlQXJjaEdyYXBoaWNzID0gdGhpcy5hZGQuZ3JhcGhpY3MoKS5zZXREZXB0aCgzKTtcblxuICAgIC8vIEVWRU4gJiBPREQgQ2h1dGUgU3RhdGlvbnNcbiAgICB0aGlzLmV2ZW5DaHV0ZUNvbnRhaW5lciA9IHRoaXMuY3JlYXRlQ2h1dGVTdGF0aW9uKCdldmVuJyk7XG4gICAgdGhpcy5vZGRDaHV0ZUNvbnRhaW5lciA9IHRoaXMuY3JlYXRlQ2h1dGVTdGF0aW9uKCdvZGQnKTtcblxuICAgIC8vIFBsYXllciBPcmNoYXJkIEtlZXBlciAmIENhcnRcbiAgICB0aGlzLmtlZXBlclNwcml0ZSA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoNjQwLCA0MjAsICdrZWVwZXJfY2FydCcpXG4gICAgICAuc2V0RGVwdGgoMTIpXG4gICAgICAuc2V0T3JpZ2luKDAuNSwgMC41KTtcblxuICAgIHRoaXMuY2FycmllZEljb24gPSB0aGlzLmFkZC5jb250YWluZXIoMCwgMCkuc2V0RGVwdGgoMTMpLnNldFZpc2libGUoZmFsc2UpO1xuICAgIGNvbnN0IGNhcnJpZWRCYXNrZXRJbWcgPSB0aGlzLmFkZC5pbWFnZSgwLCAwLCAnYmFza2V0Jykuc2V0RGlzcGxheVNpemUoNDQsIDQ0KTtcbiAgICBjb25zdCBjYXJyaWVkQXBwbGVJbWcgPSB0aGlzLmFkZC5pbWFnZSgwLCAtMiwgJ2FwcGxlX3JlZCcpLnNldERpc3BsYXlTaXplKDIyLCAyMik7XG4gICAgdGhpcy5jYXJyaWVkSWNvbi5hZGQoW2NhcnJpZWRCYXNrZXRJbWcsIGNhcnJpZWRBcHBsZUltZ10pO1xuXG4gICAgLy8gV2VhdGhlciBhdG1vc3BoZXJpYyB0aW50XG4gICAgdGhpcy53ZWF0aGVyVGludCA9IHRoaXMuYWRkXG4gICAgICAucmVjdGFuZ2xlKDAsIDAsIDEyODAsIDcyMCwgMHgwMDAwMDAsIDApXG4gICAgICAuc2V0T3JpZ2luKDAsIDApXG4gICAgICAuc2V0RGVwdGgoMTgpO1xuXG4gICAgLy8gQW1iaWVudCBmYWxsaW5nIGF1dHVtbiBsZWF2ZXNcbiAgICB0aGlzLnNwYXduSW5pdGlhbFdlYXRoZXJQYXJ0aWNsZXMoKTtcblxuICAgIC8vIFBvaW50ZXIgaW5wdXQgZm9yIHN0ZWVyaW5nIGNhcnQgJiBjbGlja2luZyB3b3JsZFxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJkb3duJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBvcmNoYXJkQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnIHx8IHRoaXMuc2NyZWVuID09PSAnamFtbWVkJykge1xuICAgICAgICAvLyBDaGVjayBpZiBjbGlja2luZyBhIHNxdWlycmVsIGZpcnN0XG4gICAgICAgIGZvciAoY29uc3Qgc3Egb2YgdGhpcy5zcXVpcnJlbHMpIHtcbiAgICAgICAgICBpZiAoc3EuYWxpdmUgJiYgUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbihwb2ludGVyLngsIHBvaW50ZXIueSwgc3Euc3ByaXRlLngsIHNxLnNwcml0ZS55KSA8IDQ2KSB7XG4gICAgICAgICAgICB0aGlzLnNob29TcXVpcnJlbChzcSk7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIC8vIENoZWNrIGlmIGNsaWNraW5nIGEgYmFza2V0XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB7XG4gICAgICAgICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYmFza2V0cykge1xuICAgICAgICAgICAgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocG9pbnRlci54LCBwb2ludGVyLnksIGIuZGF0YS54LCBiLmRhdGEueSkgPCA0OCkge1xuICAgICAgICAgICAgICB0aGlzLmludGVyYWN0V2l0aEJhc2tldChiKTtcbiAgICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgICAgfVxuICAgICAgICAgIH1cbiAgICAgICAgICAvLyBDaGVjayBpZiBjbGlja2luZyBFVkVOIG9yIE9ERCBjaHV0ZXMgZGlyZWN0bHkgb24gY2FudmFzXG4gICAgICAgICAgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4ocG9pbnRlci54LCBwb2ludGVyLnksIHRoaXMuZXZlbkNodXRlUG9zLngsIHRoaXMuZXZlbkNodXRlUG9zLnkpIDwgNzQpIHtcbiAgICAgICAgICAgIHRoaXMuc29ydEFjdGl2ZUJhc2tldCgnZXZlbicpO1xuICAgICAgICAgICAgcmV0dXJuO1xuICAgICAgICAgIH1cbiAgICAgICAgICBpZiAoUGhhc2VyLk1hdGguRGlzdGFuY2UuQmV0d2Vlbihwb2ludGVyLngsIHBvaW50ZXIueSwgdGhpcy5vZGRDaHV0ZVBvcy54LCB0aGlzLm9kZENodXRlUG9zLnkpIDwgNzQpIHtcbiAgICAgICAgICAgIHRoaXMuc29ydEFjdGl2ZUJhc2tldCgnb2RkJyk7XG4gICAgICAgICAgICByZXR1cm47XG4gICAgICAgICAgfVxuICAgICAgICB9XG4gICAgICAgIC8vIE90aGVyd2lzZSBzdGVlciBjYXJ0IHRvd2FyZCBwb2ludGVyIGluc2lkZSB5YXJkXG4gICAgICAgIHRoaXMua2VlcGVyVGFyZ2V0ID0ge1xuICAgICAgICAgIHg6IFBoYXNlci5NYXRoLkNsYW1wKHBvaW50ZXIueCwgdGhpcy55YXJkUmVjdC5sZWZ0ICsgNDAsIHRoaXMueWFyZFJlY3QucmlnaHQgLSA0MCksXG4gICAgICAgICAgeTogUGhhc2VyLk1hdGguQ2xhbXAocG9pbnRlci55LCB0aGlzLnlhcmRSZWN0LnRvcCArIDM2LCB0aGlzLnlhcmRSZWN0LmJvdHRvbSAtIDM2KSxcbiAgICAgICAgfTtcbiAgICAgIH1cbiAgICB9KTtcblxuICAgIHRoaXMuaW5wdXQub24oJ3BvaW50ZXJtb3ZlJywgKHBvaW50ZXI6IFBoYXNlci5JbnB1dC5Qb2ludGVyKSA9PiB7XG4gICAgICBpZiAocG9pbnRlci5pc0Rvd24gJiYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycgfHwgdGhpcy5zY3JlZW4gPT09ICdqYW1tZWQnKSkge1xuICAgICAgICB0aGlzLmtlZXBlclRhcmdldCA9IHtcbiAgICAgICAgICB4OiBQaGFzZXIuTWF0aC5DbGFtcChwb2ludGVyLngsIHRoaXMueWFyZFJlY3QubGVmdCArIDQwLCB0aGlzLnlhcmRSZWN0LnJpZ2h0IC0gNDApLFxuICAgICAgICAgIHk6IFBoYXNlci5NYXRoLkNsYW1wKHBvaW50ZXIueSwgdGhpcy55YXJkUmVjdC50b3AgKyAzNiwgdGhpcy55YXJkUmVjdC5ib3R0b20gLSAzNiksXG4gICAgICAgIH07XG4gICAgICB9XG4gICAgfSk7XG5cbiAgICAvLyBLZXlib2FyZCBiaW5kaW5nc1xuICAgIGlmICh0aGlzLmlucHV0LmtleWJvYXJkKSB7XG4gICAgICB0aGlzLmN1cnNvcnMgPSB0aGlzLmlucHV0LmtleWJvYXJkLmNyZWF0ZUN1cnNvcktleXMoKTtcbiAgICAgIHRoaXMud2FzZCA9IHtcbiAgICAgICAgdzogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLlcpLFxuICAgICAgICBhOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuQSksXG4gICAgICAgIHM6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TKSxcbiAgICAgICAgZDogdGhpcy5pbnB1dC5rZXlib2FyZC5hZGRLZXkoUGhhc2VyLklucHV0LktleWJvYXJkLktleUNvZGVzLkQpLFxuICAgICAgICBlOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRSksXG4gICAgICAgIG86IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5PKSxcbiAgICAgICAgb25lOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuT05FKSxcbiAgICAgICAgdHdvOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuVFdPKSxcbiAgICAgICAgc3BhY2U6IHRoaXMuaW5wdXQua2V5Ym9hcmQuYWRkS2V5KFBoYXNlci5JbnB1dC5LZXlib2FyZC5LZXlDb2Rlcy5TUEFDRSksXG4gICAgICAgIGVudGVyOiB0aGlzLmlucHV0LmtleWJvYXJkLmFkZEtleShQaGFzZXIuSW5wdXQuS2V5Ym9hcmQuS2V5Q29kZXMuRU5URVIpLFxuICAgICAgfTtcblxuICAgICAgdGhpcy53YXNkLmUub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB0aGlzLnNvcnRBY3RpdmVCYXNrZXQoJ2V2ZW4nKTtcbiAgICAgICAgZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdqYW1tZWQnICYmIHRoaXMuamFtPy5waGFzZSA9PT0gJ3B1enpsZScpIHRoaXMuYW5zd2VySmFtUHV6emxlKCdldmVuJyk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMud2FzZC5vbmUub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKSB0aGlzLnNvcnRBY3RpdmVCYXNrZXQoJ2V2ZW4nKTtcbiAgICAgICAgZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdqYW1tZWQnICYmIHRoaXMuamFtPy5waGFzZSA9PT0gJ3B1enpsZScpIHRoaXMuYW5zd2VySmFtUHV6emxlKCdldmVuJyk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMud2FzZC5vLm9uKCdkb3duJywgKCkgPT4ge1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5zb3J0QWN0aXZlQmFza2V0KCdvZGQnKTtcbiAgICAgICAgZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdqYW1tZWQnICYmIHRoaXMuamFtPy5waGFzZSA9PT0gJ3B1enpsZScpIHRoaXMuYW5zd2VySmFtUHV6emxlKCdvZGQnKTtcbiAgICAgIH0pO1xuICAgICAgdGhpcy53YXNkLnR3by5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMuc29ydEFjdGl2ZUJhc2tldCgnb2RkJyk7XG4gICAgICAgIGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAnamFtbWVkJyAmJiB0aGlzLmphbT8ucGhhc2UgPT09ICdwdXp6bGUnKSB0aGlzLmFuc3dlckphbVB1enpsZSgnb2RkJyk7XG4gICAgICB9KTtcbiAgICAgIHRoaXMud2FzZC5zcGFjZS5vbignZG93bicsICgpID0+IHtcbiAgICAgICAgb3JjaGFyZEF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICAgIGlmICh0aGlzLnNjcmVlbiA9PT0gJ3RpdGxlJykgdGhpcy5zdGFydE5ld0dhbWUoKTtcbiAgICAgICAgZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdqYW1tZWQnKSB0aGlzLmhhbmRsZVVuamFtVGFwKCk7XG4gICAgICAgIGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHRoaXMucGFpclR3b0FjdGl2ZSgpO1xuICAgICAgfSk7XG4gICAgICB0aGlzLndhc2QuZW50ZXIub24oJ2Rvd24nLCAoKSA9PiB7XG4gICAgICAgIG9yY2hhcmRBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICBpZiAodGhpcy5zY3JlZW4gPT09ICd0aXRsZScpIHRoaXMuc3RhcnROZXdHYW1lKCk7XG4gICAgICAgIGVsc2UgaWYgKHRoaXMuc2NyZWVuID09PSAndXBncmFkZScpIHRoaXMuc3RhcnROZXh0Um91bmQoKTtcbiAgICAgICAgZWxzZSBpZiAodGhpcy5zY3JlZW4gPT09ICdnYW1lb3ZlcicpIHRoaXMuc3RhcnROZXdHYW1lKCk7XG4gICAgICB9KTtcbiAgICB9XG5cbiAgICAvLyBCaW5kIFVJIEV2ZW50QnVzIGhhbmRsZXJzXG4gICAgdGhpcy5iaW5kQnVzKCd1aTpzdGFydCcsICgpID0+IHRoaXMuc3RhcnROZXdHYW1lKCkpO1xuICAgIHRoaXMuYmluZEJ1cygndWk6c29ydCcsIChjaG9pY2U6IFBhcml0eSkgPT4gdGhpcy5zb3J0QWN0aXZlQmFza2V0KGNob2ljZSkpO1xuICAgIHRoaXMuYmluZEJ1cygndWk6cGFpclR3bycsICgpID0+IHRoaXMucGFpclR3b0FjdGl2ZSgpKTtcbiAgICB0aGlzLmJpbmRCdXMoJ3VpOnBhaXJBbGwnLCAoKSA9PiB0aGlzLnBhaXJBbGxBY3RpdmUoKSk7XG4gICAgdGhpcy5iaW5kQnVzKCd1aTp1bmphbVRhcCcsICgpID0+IHRoaXMuaGFuZGxlVW5qYW1UYXAoKSk7XG4gICAgdGhpcy5iaW5kQnVzKCd1aTpwdXp6bGVBbnN3ZXInLCAoY2hvaWNlOiBQYXJpdHkpID0+IHRoaXMuYW5zd2VySmFtUHV6emxlKGNob2ljZSkpO1xuICAgIHRoaXMuYmluZEJ1cygndWk6YnV5VXBncmFkZScsIChpZDogVXBncmFkZUlkKSA9PiB0aGlzLmJ1eVVwZ3JhZGUoaWQpKTtcbiAgICB0aGlzLmJpbmRCdXMoJ3VpOm5leHRSb3VuZCcsICgpID0+IHRoaXMuc3RhcnROZXh0Um91bmQoKSk7XG4gICAgdGhpcy5iaW5kQnVzKCd1aTpyZXN0YXJ0JywgKCkgPT4gdGhpcy5zdGFydE5ld0dhbWUoKSk7XG5cbiAgICAvLyBJbml0aWFsIHJlc3BvbnNpdmUgbGF5b3V0ICsgcmVzaXplIGxpc3RlbmVyXG4gICAgdGhpcy5sYXlvdXQodGhpcy5zY2FsZS53aWR0aCwgdGhpcy5zY2FsZS5oZWlnaHQpO1xuICAgIHRoaXMub25SZXNpemVCb3VuZCA9IChnYW1lU2l6ZTogUGhhc2VyLlN0cnVjdHMuU2l6ZSkgPT4ge1xuICAgICAgdGhpcy5sYXlvdXQoZ2FtZVNpemUud2lkdGgsIGdhbWVTaXplLmhlaWdodCk7XG4gICAgfTtcbiAgICB0aGlzLnNjYWxlLm9uKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuXG4gICAgdGhpcy5ldmVudHMub25jZSgnc2h1dGRvd24nLCAoKSA9PiB7XG4gICAgICBpZiAodGhpcy5vblJlc2l6ZUJvdW5kKSB7XG4gICAgICAgIHRoaXMuc2NhbGUub2ZmKCdyZXNpemUnLCB0aGlzLm9uUmVzaXplQm91bmQpO1xuICAgICAgfVxuICAgICAgZm9yIChjb25zdCBoIG9mIHRoaXMuYnVzSGFuZGxlcnMpIHtcbiAgICAgICAgYnVzLm9mZihoLmV2ZW50LCBoLmZuKTtcbiAgICAgIH1cbiAgICAgIHRoaXMuYnVzSGFuZGxlcnMgPSBbXTtcbiAgICB9KTtcblxuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGJpbmRCdXM8SyBleHRlbmRzIGtleW9mIGltcG9ydCgnLi4vZXZlbnRzJykuT3JjaGFyZEV2ZW50cz4oXG4gICAgZXZlbnQ6IEssXG4gICAgZm46ICguLi5hcmdzOiBhbnlbXSkgPT4gdm9pZCxcbiAgKTogdm9pZCB7XG4gICAgYnVzLm9uKGV2ZW50LCBmbiBhcyBhbnkpO1xuICAgIHRoaXMuYnVzSGFuZGxlcnMucHVzaCh7IGV2ZW50LCBmbiB9KTtcbiAgfVxuXG4gIHByaXZhdGUgY3JlYXRlQ2h1dGVTdGF0aW9uKHBhcml0eTogUGFyaXR5KTogUGhhc2VyLkdhbWVPYmplY3RzLkNvbnRhaW5lciB7XG4gICAgY29uc3QgY29udGFpbmVyID0gdGhpcy5hZGQuY29udGFpbmVyKDAsIDApLnNldERlcHRoKDUpO1xuICAgIGNvbnN0IGlzRXZlbiA9IHBhcml0eSA9PT0gJ2V2ZW4nO1xuICAgIGNvbnN0IHBsYXRlID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb25zdCBmaWxsQ29sID0gaXNFdmVuID8gMHgzYjdhMmEgOiAweGE4MmExZTtcbiAgICBjb25zdCB0cmltQ29sID0gaXNFdmVuID8gMHg3M2M5NTkgOiAweGU4NmM0ZjtcblxuICAgIHBsYXRlLmZpbGxTdHlsZSgweDRlMmIxNiwgMSk7XG4gICAgcGxhdGUuZmlsbFJvdW5kZWRSZWN0KC02NCwgLTU2LCAxMjgsIDExMiwgMTYpO1xuICAgIHBsYXRlLmZpbGxTdHlsZShmaWxsQ29sLCAxKTtcbiAgICBwbGF0ZS5maWxsUm91bmRlZFJlY3QoLTU4LCAtNTAsIDExNiwgMTAwLCAxMik7XG4gICAgcGxhdGUubGluZVN0eWxlKDMsIHRyaW1Db2wsIDEpO1xuICAgIHBsYXRlLnN0cm9rZVJvdW5kZWRSZWN0KC01NiwgLTQ4LCAxMTIsIDk2LCAxMSk7XG5cbiAgICBjb25zdCBpY29uID0gdGhpcy5hZGRcbiAgICAgIC5pbWFnZSgwLCAtMTAsIGlzRXZlbiA/ICd0d2luX2NyYXRlJyA6ICdjaWRlcl9wcmVzcycpXG4gICAgICAuc2V0RGlzcGxheVNpemUoNjQsIDY0KTtcblxuICAgIGNvbnN0IHRpdGxlID0gdGhpcy5hZGRcbiAgICAgIC50ZXh0KDAsIDMyLCBpc0V2ZW4gPyAnRVZFTiBDSFVURScgOiAnT0REIENIVVRFJywge1xuICAgICAgICBmb250RmFtaWx5OiAnTGlsaXRhIE9uZSwgc2Fucy1zZXJpZicsXG4gICAgICAgIGZvbnRTaXplOiAnMTZweCcsXG4gICAgICAgIGNvbG9yOiAnI2ZmZjhlNycsXG4gICAgICAgIHN0cm9rZTogJyMzYTFmMGYnLFxuICAgICAgICBzdHJva2VUaGlja25lc3M6IDQsXG4gICAgICB9KVxuICAgICAgLnNldE9yaWdpbigwLjUpO1xuXG4gICAgY29udGFpbmVyLmFkZChbcGxhdGUsIGljb24sIHRpdGxlXSk7XG4gICAgcmV0dXJuIGNvbnRhaW5lcjtcbiAgfVxuXG4gIHByaXZhdGUgbGF5b3V0KHc6IG51bWJlciwgaDogbnVtYmVyKTogdm9pZCB7XG4gICAgdGhpcy52aWV3VyA9IE1hdGgubWF4KDMyMCwgdyk7XG4gICAgdGhpcy52aWV3SCA9IE1hdGgubWF4KDI0MCwgaCk7XG5cbiAgICAvLyBDb3ZlciBiYWNrZ3JvdW5kIHByb3BvcnRpb25hbGx5XG4gICAgaWYgKHRoaXMuYmdJbWFnZSkge1xuICAgICAgY29uc3Qgc2NhbGVYID0gdGhpcy52aWV3VyAvIHRoaXMuYmdJbWFnZS53aWR0aDtcbiAgICAgIGNvbnN0IHNjYWxlWSA9IHRoaXMudmlld0ggLyB0aGlzLmJnSW1hZ2UuaGVpZ2h0O1xuICAgICAgY29uc3Qgc2NhbGUgPSBNYXRoLm1heChzY2FsZVgsIHNjYWxlWSk7XG4gICAgICB0aGlzLmJnSW1hZ2Uuc2V0UG9zaXRpb24odGhpcy52aWV3VyAvIDIsIHRoaXMudmlld0ggLyAyKS5zZXRTY2FsZShzY2FsZSk7XG4gICAgfVxuXG4gICAgLy8gUmVzZXJ2ZSBzYWZlIHRvcCBIVUQgYW5kIGJvdHRvbSB3b3JrYmVuY2ggYXJlYVxuICAgIGNvbnN0IHRvcFNhZmUgPSBNYXRoLm1heCg2NiwgdGhpcy52aWV3SCAqIDAuMTEpO1xuICAgIGNvbnN0IGJvdHRvbVNhZmUgPSBNYXRoLm1heCgxMTgsIHRoaXMudmlld0ggKiAwLjIyKTtcbiAgICBjb25zdCBzaWRlTWFyZ2luID0gTWF0aC5tYXgoMjgsIHRoaXMudmlld1cgKiAwLjA4KTtcbiAgICBjb25zdCB5YXJkVyA9IE1hdGgubWF4KDI2MCwgdGhpcy52aWV3VyAtIHNpZGVNYXJnaW4gKiAyKTtcbiAgICBjb25zdCB5YXJkSCA9IE1hdGgubWF4KDE0MCwgdGhpcy52aWV3SCAtIHRvcFNhZmUgLSBib3R0b21TYWZlKTtcbiAgICB0aGlzLnlhcmRSZWN0LnNldFRvKHNpZGVNYXJnaW4sIHRvcFNhZmUsIHlhcmRXLCB5YXJkSCk7XG5cbiAgICB0aGlzLmJlbHRZID0gdGhpcy55YXJkUmVjdC50b3AgKyB0aGlzLnlhcmRSZWN0LmhlaWdodCAqIDAuMzQ7XG4gICAgY29uc3QgY2h1dGVJbnNldCA9IE1hdGgubWluKDgyLCB5YXJkVyAqIDAuMTQpO1xuICAgIHRoaXMuZXZlbkNodXRlUG9zID0ge1xuICAgICAgeDogdGhpcy55YXJkUmVjdC5sZWZ0ICsgY2h1dGVJbnNldCxcbiAgICAgIHk6IHRoaXMueWFyZFJlY3QudG9wICsgdGhpcy55YXJkUmVjdC5oZWlnaHQgKiAwLjcyLFxuICAgIH07XG4gICAgdGhpcy5vZGRDaHV0ZVBvcyA9IHtcbiAgICAgIHg6IHRoaXMueWFyZFJlY3QucmlnaHQgLSBjaHV0ZUluc2V0LFxuICAgICAgeTogdGhpcy55YXJkUmVjdC50b3AgKyB0aGlzLnlhcmRSZWN0LmhlaWdodCAqIDAuNzIsXG4gICAgfTtcblxuICAgIGNvbnN0IGNodXRlU2NhbGUgPSBQaGFzZXIuTWF0aC5DbGFtcChNYXRoLm1pbih0aGlzLnZpZXdXIC8gMTEwMCwgdGhpcy52aWV3SCAvIDY0MCksIDAuNjgsIDEuMDUpO1xuICAgIHRoaXMuZXZlbkNodXRlQ29udGFpbmVyPy5zZXRQb3NpdGlvbih0aGlzLmV2ZW5DaHV0ZVBvcy54LCB0aGlzLmV2ZW5DaHV0ZVBvcy55KS5zZXRTY2FsZShjaHV0ZVNjYWxlKTtcbiAgICB0aGlzLm9kZENodXRlQ29udGFpbmVyPy5zZXRQb3NpdGlvbih0aGlzLm9kZENodXRlUG9zLngsIHRoaXMub2RkQ2h1dGVQb3MueSkuc2V0U2NhbGUoY2h1dGVTY2FsZSk7XG5cbiAgICBjb25zdCBrZWVwZXJTY2FsZSA9IFBoYXNlci5NYXRoLkNsYW1wKE1hdGgubWluKHRoaXMudmlld1cgLyAxMjgwLCB0aGlzLnZpZXdIIC8gNzIwKSAqIDAuMzQsIDAuMjIsIDAuMzYpO1xuICAgIGlmICh0aGlzLmtlZXBlclNwcml0ZSkge1xuICAgICAgdGhpcy5rZWVwZXJTcHJpdGUuc2V0U2NhbGUoa2VlcGVyU2NhbGUpO1xuICAgICAgdGhpcy5rZWVwZXJTcHJpdGUueCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMua2VlcGVyU3ByaXRlLngsIHRoaXMueWFyZFJlY3QubGVmdCArIDQwLCB0aGlzLnlhcmRSZWN0LnJpZ2h0IC0gNDApO1xuICAgICAgdGhpcy5rZWVwZXJTcHJpdGUueSA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMua2VlcGVyU3ByaXRlLnksIHRoaXMueWFyZFJlY3QudG9wICsgNDAsIHRoaXMueWFyZFJlY3QuYm90dG9tIC0gMzApO1xuICAgIH1cblxuICAgIGlmICh0aGlzLndlYXRoZXJUaW50KSB7XG4gICAgICB0aGlzLndlYXRoZXJUaW50LnNldFNpemUodGhpcy52aWV3VywgdGhpcy52aWV3SCk7XG4gICAgfVxuXG4gICAgdGhpcy5kcmF3QmVsdEFuZEdhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgZHJhd0JlbHRBbmRHYXRlKCk6IHZvaWQge1xuICAgIGlmICghdGhpcy5iZWx0R3JhcGhpY3MgfHwgIXRoaXMuZ2F0ZUFyY2hHcmFwaGljcykgcmV0dXJuO1xuXG4gICAgY29uc3QgZyA9IHRoaXMuYmVsdEdyYXBoaWNzO1xuICAgIGcuY2xlYXIoKTtcblxuICAgIGNvbnN0IGJ4ID0gdGhpcy55YXJkUmVjdC5sZWZ0ICsgMTI7XG4gICAgY29uc3QgYncgPSB0aGlzLnlhcmRSZWN0LndpZHRoIC0gMjQ7XG4gICAgY29uc3QgYmggPSA2ODtcbiAgICBjb25zdCBieSA9IHRoaXMuYmVsdFkgLSBiaCAvIDI7XG5cbiAgICAvLyBDb252ZXlvciBvdXRlciB3b29kZW4gZnJhbWVcbiAgICBnLmZpbGxTdHlsZSgweDRlMmIxNiwgMSk7XG4gICAgZy5maWxsUm91bmRlZFJlY3QoYnggLSA0LCBieSAtIDYsIGJ3ICsgOCwgYmggKyAxMiwgMTQpO1xuICAgIGcuZmlsbFN0eWxlKHRoaXMud2VhdGhlciA9PT0gJ2Zyb3N0eScgPyAweDZlYThjYyA6IDB4N2Q0NzIzLCAxKTtcbiAgICBnLmZpbGxSb3VuZGVkUmVjdChieCwgYnksIGJ3LCBiaCwgMTApO1xuXG4gICAgLy8gQW5pbWF0ZWQgd29vZGVuIGNvbnZleW9yIHNsYXRzXG4gICAgY29uc3Qgc2xhdFNwYWNpbmcgPSAzNDtcbiAgICBjb25zdCBzbGF0Q29sb3IgPSB0aGlzLndlYXRoZXIgPT09ICdmcm9zdHknID8gMHg5ZmQxZWIgOiAweGEzNjQzNDtcbiAgICBnLmZpbGxTdHlsZShzbGF0Q29sb3IsIDEpO1xuICAgIGNvbnN0IG9mZnNldCA9IHRoaXMuYmVsdE9mZnNldCAlIHNsYXRTcGFjaW5nO1xuICAgIGZvciAobGV0IHN4ID0gYnggKyBvZmZzZXQ7IHN4IDwgYnggKyBidyAtIDEwOyBzeCArPSBzbGF0U3BhY2luZykge1xuICAgICAgZy5maWxsUm91bmRlZFJlY3Qoc3gsIGJ5ICsgNiwgMTgsIGJoIC0gMTIsIDQpO1xuICAgIH1cblxuICAgIC8vIFNvcnRpbmcgR2F0ZSBBcmNoIGluIHRoZSBjZW50ZXIgb2YgdGhlIGJlbHRcbiAgICBjb25zdCBnYXRlID0gdGhpcy5nYXRlQXJjaEdyYXBoaWNzO1xuICAgIGdhdGUuY2xlYXIoKTtcbiAgICBjb25zdCBneCA9IHRoaXMueWFyZFJlY3QuY2VudGVyWDtcbiAgICBnYXRlLmZpbGxTdHlsZSgweDRlMmIxNiwgMC45KTtcbiAgICBnYXRlLmZpbGxSb3VuZGVkUmVjdChneCAtIDU0LCBieSAtIDE2LCAxMDgsIDE2LCA2KTtcbiAgICBnYXRlLmZpbGxTdHlsZSgweGU2YTgxNywgMSk7XG4gICAgZ2F0ZS5maWxsUm91bmRlZFJlY3QoZ3ggLSA0OCwgYnkgLSAxMywgOTYsIDEwLCA0KTtcbiAgfVxuXG4gIC8vIC0tLSBQdWJsaWMgR2FtZSBMaWZlY3ljbGUgLS0tXG5cbiAgcHVibGljIHN0YXJ0TmV3R2FtZSgpOiB2b2lkIHtcbiAgICB0aGlzLnJvdW5kID0gMTtcbiAgICB0aGlzLnNjb3JlID0gMDtcbiAgICB0aGlzLmNvaW5zID0gMjA7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMubWF4TGl2ZXMgPSAzO1xuICAgIHRoaXMubGl2ZXMgPSAzO1xuICAgIHRoaXMudG90YWxTb3J0ZWQgPSAwO1xuICAgIHRoaXMudG90YWxNaXN0YWtlcyA9IDA7XG4gICAgdGhpcy52aWN0b3J5ID0gZmFsc2U7XG4gICAgdGhpcy51cGdyYWRlcyA9IHsgdHVyYm86IGZhbHNlLCBob3JzZXNob2U6IGZhbHNlLCBicmFjZXM6IGZhbHNlIH07XG4gICAgdGhpcy5iZWdpblJvdW5kKDEpO1xuICB9XG5cbiAgcHJpdmF0ZSBiZWdpblJvdW5kKHJvdW5kTnVtOiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyQmFza2V0cygpO1xuICAgIHRoaXMuY2xlYXJTcXVpcnJlbHMoKTtcbiAgICB0aGlzLmphbSA9IG51bGw7XG4gICAgdGhpcy5jYXJyeWluZ0Jhc2tldElkID0gbnVsbDtcbiAgICB0aGlzLmFjdGl2ZUJhc2tldElkID0gbnVsbDtcbiAgICB0aGlzLmNhcnJpZWRJY29uLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgY29uc3QgY2ZnID0gUk9VTkRTW01hdGgubWluKHJvdW5kTnVtIC0gMSwgUk9VTkRTLmxlbmd0aCAtIDEpXTtcbiAgICB0aGlzLnJvdW5kID0gcm91bmROdW07XG4gICAgdGhpcy5zb3J0ZWRUaGlzUm91bmQgPSAwO1xuICAgIHRoaXMuZ29hbFRoaXNSb3VuZCA9IGNmZy5nb2FsO1xuICAgIHRoaXMud2VhdGhlcklkeCA9IDA7XG4gICAgdGhpcy5zZXRXZWF0aGVyKGNmZy53ZWF0aGVyU2NoZWR1bGVbMF0pO1xuICAgIHRoaXMud2VhdGhlclRpbWVyID0gMTE7XG4gICAgdGhpcy52aXBTcGF3bmVkVGhpc1JvdW5kID0gZmFsc2U7XG4gICAgdGhpcy52aXBPcmRlciA9IG51bGw7XG4gICAgdGhpcy5zcGF3blRpbWVyID0gMC4yO1xuICAgIHRoaXMuc2NyZWVuID0gJ3BsYXlpbmcnO1xuXG4gICAgLy8gQ2VudGVyIGtlZXBlciBpbiBsb3dlciB5YXJkXG4gICAgdGhpcy5rZWVwZXJTcHJpdGUuc2V0UG9zaXRpb24odGhpcy55YXJkUmVjdC5jZW50ZXJYLCB0aGlzLnlhcmRSZWN0LnRvcCArIHRoaXMueWFyZFJlY3QuaGVpZ2h0ICogMC43NCk7XG4gICAgdGhpcy5rZWVwZXJUYXJnZXQgPSBudWxsO1xuXG4gICAgLy8gU3Bhd24gZmlyc3QgMiBiYXNrZXRzIGltbWVkaWF0ZWx5IHNvIHBsYXkgc3RhcnRzIGJyaXNrbHlcbiAgICB0aGlzLnNwYXduQmFza2V0KDApO1xuICAgIHRoaXMuc3Bhd25CYXNrZXQoMSk7XG5cbiAgICBidXMuZW1pdCgndG9hc3Q6c2hvdycsIGBSb3VuZCAke3RoaXMucm91bmR9OiAke2NmZy50aXRsZX0hYCwgJ2dvb2QnKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBzdGFydE5leHRSb3VuZCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5yb3VuZCA+PSBST1VORFMubGVuZ3RoKSB7XG4gICAgICB0aGlzLnZpY3RvcnkgPSB0cnVlO1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5zYXZlSGlnaFNjb3JlSWZOZWVkZWQoKTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuICAgIHRoaXMuYmVnaW5Sb3VuZCh0aGlzLnJvdW5kICsgMSk7XG4gIH1cblxuICBwcml2YXRlIHNldFdlYXRoZXIodzogV2VhdGhlclR5cGUpOiB2b2lkIHtcbiAgICB0aGlzLndlYXRoZXIgPSB3O1xuICAgIGlmICh3ID09PSAnZnJvc3R5Jykge1xuICAgICAgdGhpcy53ZWF0aGVyVGludC5zZXRGaWxsU3R5bGUoMHg3Y2M4ZjUsIDAuMTQpO1xuICAgICAgYnVzLmVtaXQoJ3RvYXN0OnNob3cnLCAnRnJvc3R5IENvbnZleW9ycyEgVGFwIGljeSBiYXNrZXRzIHRvIHRoYXchJywgJ3dhcm4nKTtcbiAgICB9IGVsc2UgaWYgKHcgPT09ICdsZWFmX2d1c3QnKSB7XG4gICAgICB0aGlzLndlYXRoZXJUaW50LnNldEZpbGxTdHlsZSgweGU4OWIzYywgMC4xKTtcbiAgICAgIGJ1cy5lbWl0KCd0b2FzdDpzaG93JywgJ0dvbGRlbiBMZWFmIEd1c3RzISBDb3VudCAmIHBhaXIgdGhlIGFwcGxlcyEnLCAnd2FybicpO1xuICAgIH0gZWxzZSBpZiAodyA9PT0gJ3JhaW4nKSB7XG4gICAgICB0aGlzLndlYXRoZXJUaW50LnNldEZpbGxTdHlsZSgweDQ2NzliNSwgMC4xMik7XG4gICAgICBidXMuZW1pdCgndG9hc3Q6c2hvdycsICdHZW50bGUgUmFpbiBTaG93ZXJzISBDbGVhbiBhcHBsZXMgd29ydGggMnghJywgJ3ZpcCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLndlYXRoZXJUaW50LnNldEZpbGxTdHlsZSgweDAwMDAwMCwgMCk7XG4gICAgfVxuICAgIHRoaXMuZHJhd0JlbHRBbmRHYXRlKCk7XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgc3Bhd25CYXNrZXQoaW5pdGlhbFNsb3Q/OiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5iYXNrZXRzLmxlbmd0aCA+PSAzKSByZXR1cm47XG4gICAgY29uc3QgY2ZnID0gUk9VTkRTW01hdGgubWluKHRoaXMucm91bmQgLSAxLCBST1VORFMubGVuZ3RoIC0gMSldO1xuXG4gICAgLy8gRGVjaWRlIGlmIHRoaXMgYmFza2V0IGlzIGEgVklQIG9yZGVyICh0cmlnZ2VyIGFyb3VuZCBoYWxmd2F5IHRocm91Z2ggdGhlIHJvdW5kKVxuICAgIGxldCBpc1ZpcCA9IGZhbHNlO1xuICAgIGxldCB2aXBJZDogVmlwSWQgfCBudWxsID0gbnVsbDtcbiAgICBpZiAoIXRoaXMudmlwU3Bhd25lZFRoaXNSb3VuZCAmJiB0aGlzLnNvcnRlZFRoaXNSb3VuZCA+PSBNYXRoLmZsb29yKGNmZy5nb2FsIC8gMikgLSAxICYmIGluaXRpYWxTbG90ID09PSB1bmRlZmluZWQpIHtcbiAgICAgIHRoaXMudmlwU3Bhd25lZFRoaXNSb3VuZCA9IHRydWU7XG4gICAgICBpc1ZpcCA9IHRydWU7XG4gICAgICB2aXBJZCA9IGNmZy52aXBJZDtcbiAgICAgIGNvbnN0IHZpcENmZyA9IFZJUFNbdmlwSWRdO1xuICAgICAgdGhpcy52aXBPcmRlciA9IHtcbiAgICAgICAgdmlwSWQsXG4gICAgICAgIG5hbWU6IHZpcENmZy5uYW1lLFxuICAgICAgICBxdW90ZTogdmlwQ2ZnLnF1b3RlLFxuICAgICAgICB0YXJnZXRQYXJpdHk6IHZpcENmZy50YXJnZXRQYXJpdHksXG4gICAgICAgIGJvbnVzUG9pbnRzOiB2aXBDZmcuYm9udXNQb2ludHMsXG4gICAgICAgIGZ1bGZpbGxlZDogZmFsc2UsXG4gICAgICB9O1xuICAgICAgb3JjaGFyZEF1ZGlvLnBsYXkoJ3ZpcF9iZWxsJyk7XG4gICAgICBidXMuZW1pdCgndG9hc3Q6c2hvdycsIGAke3ZpcENmZy5uYW1lfSBhcnJpdmVkIHdpdGggYSBjdXN0b20gb3JkZXIhYCwgJ3ZpcCcpO1xuICAgIH1cblxuICAgIGNvbnN0IGlzU3VtVGVzdCA9XG4gICAgICAoaXNWaXAgJiYgdmlwSWQgPT09ICdyYW5nZXInKSB8fFxuICAgICAgKGNmZy5zdW1DaGFuY2UgPiAwICYmIE1hdGgucmFuZG9tKCkgPCBjZmcuc3VtQ2hhbmNlKTtcblxuICAgIGxldCBjb3VudEEgPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKGNmZy5taW5Db3VudCwgY2ZnLm1heENvdW50KTtcbiAgICBsZXQgY291bnRCID0gMDtcblxuICAgIGlmIChpc1N1bVRlc3QpIHtcbiAgICAgIGNvdW50QSA9IFBoYXNlci5NYXRoLkJldHdlZW4oMiwgTWF0aC5taW4oOCwgTWF0aC5jZWlsKGNmZy5tYXhDb3VudCAvIDIpKSk7XG4gICAgICBjb3VudEIgPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKDIsIE1hdGgubWluKDgsIE1hdGguY2VpbChjZmcubWF4Q291bnQgLyAyKSkpO1xuICAgIH1cblxuICAgIC8vIE1hdGNoIFZJUCBwYXJpdHkgcHJlZmVyZW5jZSBpZiBHcmFuZG1hIChldmVuKSBvciBCYXJvbiAob2RkKVxuICAgIGlmIChpc1ZpcCAmJiB2aXBJZCA9PT0gJ2dyYW5kbWEnICYmIChjb3VudEEgKyBjb3VudEIpICUgMiAhPT0gMCkge1xuICAgICAgY291bnRBICs9IDE7XG4gICAgfSBlbHNlIGlmIChpc1ZpcCAmJiB2aXBJZCA9PT0gJ2Jhcm9uJyAmJiAoY291bnRBICsgY291bnRCKSAlIDIgPT09IDApIHtcbiAgICAgIGNvdW50QSArPSAxO1xuICAgIH1cblxuICAgIGNvbnN0IHRvdGFsID0gY291bnRBICsgY291bnRCO1xuICAgIGNvbnN0IHBhcml0eTogUGFyaXR5ID0gdG90YWwgJSAyID09PSAwID8gJ2V2ZW4nIDogJ29kZCc7XG5cbiAgICBjb25zdCBzdGFydFggPVxuICAgICAgaW5pdGlhbFNsb3QgIT09IHVuZGVmaW5lZFxuICAgICAgICA/IHRoaXMueWFyZFJlY3QubGVmdCArIDEyMCArICgxIC0gaW5pdGlhbFNsb3QpICogMTUwXG4gICAgICAgIDogdGhpcy55YXJkUmVjdC5sZWZ0ICsgNTg7XG5cbiAgICBjb25zdCBkYXRhOiBCYXNrZXREYXRhID0ge1xuICAgICAgaWQ6IHRoaXMubmV4dEJhc2tldElkKyssXG4gICAgICBjb3VudEEsXG4gICAgICBjb3VudEIsXG4gICAgICBpc1N1bVRlc3QsXG4gICAgICB0b3RhbCxcbiAgICAgIHBhcml0eSxcbiAgICAgIHBhaXJlZENvdW50OiAwLFxuICAgICAgZnJvc3RIaXRzOiB0aGlzLndlYXRoZXIgPT09ICdmcm9zdHknID8gMiA6IDAsXG4gICAgICByYWluQm9udXM6IHRoaXMud2VhdGhlciA9PT0gJ3JhaW4nLFxuICAgICAgbGVhZk9ic2N1cmVkOiB0aGlzLndlYXRoZXIgPT09ICdsZWFmX2d1c3QnLFxuICAgICAgdmlwSWQsXG4gICAgICB4OiBzdGFydFgsXG4gICAgICB5OiB0aGlzLmJlbHRZLFxuICAgICAgc2xvdEluZGV4OiB0aGlzLmJhc2tldHMubGVuZ3RoLFxuICAgIH07XG5cbiAgICBjb25zdCB2aXN1YWwgPSB0aGlzLmJ1aWxkQmFza2V0VmlzdWFsKGRhdGEpO1xuICAgIHRoaXMuYmFza2V0cy5wdXNoKHZpc3VhbCk7XG5cbiAgICBpZiAodGhpcy5hY3RpdmVCYXNrZXRJZCA9PT0gbnVsbCkge1xuICAgICAgdGhpcy5hY3RpdmVCYXNrZXRJZCA9IGRhdGEuaWQ7XG4gICAgfVxuICAgIHRoaXMucmVmcmVzaEJhc2tldEhpZ2hsaWdodHMoKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidWlsZEJhc2tldFZpc3VhbChkYXRhOiBCYXNrZXREYXRhKTogQmFza2V0VmlzdWFsIHtcbiAgICBjb25zdCBjb250YWluZXIgPSB0aGlzLmFkZC5jb250YWluZXIoZGF0YS54LCBkYXRhLnkpLnNldERlcHRoKDgpO1xuXG4gICAgLy8gU2VsZWN0aW9uIHJpbmdcbiAgICBjb25zdCBzZWxlY3RSaW5nID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBjb250YWluZXIuYWRkKHNlbGVjdFJpbmcpO1xuXG4gICAgLy8gVklQIEdvbGRlbiBIYWxvXG4gICAgY29uc3QgdmlwSGFsbyA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgaWYgKGRhdGEudmlwSWQpIHtcbiAgICAgIHZpcEhhbG8ubGluZVN0eWxlKDQsIDB4ZmZkMjRjLCAxKTtcbiAgICAgIHZpcEhhbG8uc3Ryb2tlQ2lyY2xlKDAsIDAsIDQwKTtcbiAgICB9XG4gICAgY29udGFpbmVyLmFkZCh2aXBIYWxvKTtcblxuICAgIC8vIFJhaW4gc3BhcmtsZSByaW5nXG4gICAgY29uc3QgcmFpblJpbmcgPSB0aGlzLmFkZC5ncmFwaGljcygpO1xuICAgIGlmIChkYXRhLnJhaW5Cb251cykge1xuICAgICAgcmFpblJpbmcubGluZVN0eWxlKDMsIDB4NjdjN2ZmLCAwLjkpO1xuICAgICAgcmFpblJpbmcuc3Ryb2tlQ2lyY2xlKDAsIDAsIDM2KTtcbiAgICB9XG4gICAgY29udGFpbmVyLmFkZChyYWluUmluZyk7XG5cbiAgICAvLyBXaWNrZXIgQmFza2V0IHNwcml0ZVxuICAgIGNvbnN0IGJhc2tldEltZyA9IHRoaXMuYWRkLmltYWdlKDAsIDAsICdiYXNrZXQnKS5zZXREaXNwbGF5U2l6ZSg2OCwgNjgpO1xuICAgIGNvbnRhaW5lci5hZGQoYmFza2V0SW1nKTtcblxuICAgIC8vIFJlbmRlciBtaW5pYXR1cmUgYXBwbGVzIGluc2lkZSB0aGUgYmFza2V0IHZpc3VhbGx5IVxuICAgIGNvbnN0IGRpc3BsYXlBcHBsZXMgPSBNYXRoLm1pbihkYXRhLnRvdGFsLCAxMik7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBkaXNwbGF5QXBwbGVzOyBpKyspIHtcbiAgICAgIGNvbnN0IHJpbmcgPSBpIDwgNCA/IDAgOiAxO1xuICAgICAgY29uc3QgYW5nbGUgPSByaW5nID09PSAwID8gKGkgLyBNYXRoLm1pbig0LCBkaXNwbGF5QXBwbGVzKSkgKiBNYXRoLlBJICogMiA6ICgoaSAtIDQpIC8gTWF0aC5tYXgoMSwgZGlzcGxheUFwcGxlcyAtIDQpKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3QgcmFkID0gcmluZyA9PT0gMCA/IChkaXNwbGF5QXBwbGVzID09PSAxID8gMCA6IDkpIDogMTg7XG4gICAgICBjb25zdCBheCA9IE1hdGguY29zKGFuZ2xlKSAqIHJhZDtcbiAgICAgIGNvbnN0IGF5ID0gTWF0aC5zaW4oYW5nbGUpICogcmFkO1xuICAgICAgY29uc3Qga2V5ID0gZGF0YS5pc1N1bVRlc3QgJiYgaSA+PSBNYXRoLmNlaWwoKGRhdGEuY291bnRBIC8gZGF0YS50b3RhbCkgKiBkaXNwbGF5QXBwbGVzKSA/ICdhcHBsZV9nb2xkJyA6ICdhcHBsZV9yZWQnO1xuICAgICAgY29uc3QgbWluaSA9IHRoaXMuYWRkLmltYWdlKGF4LCBheSwga2V5KS5zZXREaXNwbGF5U2l6ZSgxNiwgMTYpO1xuICAgICAgY29udGFpbmVyLmFkZChtaW5pKTtcbiAgICB9XG5cbiAgICAvLyBGcm9zdCBpY2Ugb3ZlcmxheVxuICAgIGNvbnN0IGZyb3N0T3ZlcmxheSA9IHRoaXMuYWRkLmdyYXBoaWNzKCk7XG4gICAgaWYgKGRhdGEuZnJvc3RIaXRzID4gMCkge1xuICAgICAgZnJvc3RPdmVybGF5LmZpbGxTdHlsZSgweDliZTJmZiwgMC41NSk7XG4gICAgICBmcm9zdE92ZXJsYXkuZmlsbENpcmNsZSgwLCAwLCAzMik7XG4gICAgICBmcm9zdE92ZXJsYXkubGluZVN0eWxlKDMsIDB4ZThmOWZmLCAwLjkpO1xuICAgICAgZnJvc3RPdmVybGF5LnN0cm9rZUNpcmNsZSgwLCAwLCAzMik7XG4gICAgfVxuICAgIGNvbnRhaW5lci5hZGQoZnJvc3RPdmVybGF5KTtcblxuICAgIC8vIFdvb2RlbiBOdW1iZXIgQmFkZ2VcbiAgICBjb25zdCBiYWRnZUJnID0gdGhpcy5hZGQuZ3JhcGhpY3MoKTtcbiAgICBiYWRnZUJnLmZpbGxTdHlsZSgweDRlMmIxNiwgMSk7XG4gICAgYmFkZ2VCZy5maWxsUm91bmRlZFJlY3QoLTI2LCAtNDgsIDUyLCAyNCwgOCk7XG4gICAgYmFkZ2VCZy5maWxsU3R5bGUoZGF0YS5pc1N1bVRlc3QgPyAweGYyYmU1NCA6IDB4ZmZmNmUwLCAxKTtcbiAgICBiYWRnZUJnLmZpbGxSb3VuZGVkUmVjdCgtMjMsIC00NSwgNDYsIDE4LCA2KTtcbiAgICBjb250YWluZXIuYWRkKGJhZGdlQmcpO1xuXG4gICAgY29uc3QgYmFkZ2VMYWJlbCA9IGRhdGEuaXNTdW1UZXN0ID8gYCR7ZGF0YS5jb3VudEF9KyR7ZGF0YS5jb3VudEJ9YCA6IFN0cmluZyhkYXRhLnRvdGFsKTtcbiAgICBjb25zdCBiYWRnZVRleHQgPSB0aGlzLmFkZFxuICAgICAgLnRleHQoMCwgLTM2LCBiYWRnZUxhYmVsLCB7XG4gICAgICAgIGZvbnRGYW1pbHk6ICdMaWxpdGEgT25lLCBzYW5zLXNlcmlmJyxcbiAgICAgICAgZm9udFNpemU6IGRhdGEuaXNTdW1UZXN0ID8gJzEzcHgnIDogJzE1cHgnLFxuICAgICAgICBjb2xvcjogJyMzYTFmMGYnLFxuICAgICAgfSlcbiAgICAgIC5zZXRPcmlnaW4oMC41KTtcbiAgICBjb250YWluZXIuYWRkKGJhZGdlVGV4dCk7XG5cbiAgICAvLyBMZWFmIEd1c3QgY292ZXIgb3ZlciBiYWRnZVxuICAgIGNvbnN0IGxlYWZDb3ZlciA9IHRoaXMuYWRkXG4gICAgICAuaW1hZ2UoMCwgLTM2LCAnbGVhZl9nb2xkJylcbiAgICAgIC5zZXREaXNwbGF5U2l6ZSgzOCwgMzgpXG4gICAgICAuc2V0QW5nbGUoUGhhc2VyLk1hdGguQmV0d2VlbigtMjUsIDI1KSlcbiAgICAgIC5zZXRWaXNpYmxlKGRhdGEubGVhZk9ic2N1cmVkKTtcbiAgICBjb250YWluZXIuYWRkKGxlYWZDb3Zlcik7XG5cbiAgICByZXR1cm4ge1xuICAgICAgZGF0YSxcbiAgICAgIGNvbnRhaW5lcixcbiAgICAgIGJhZGdlQmcsXG4gICAgICBiYWRnZVRleHQsXG4gICAgICBsZWFmQ292ZXIsXG4gICAgICBmcm9zdE92ZXJsYXksXG4gICAgICByYWluUmluZyxcbiAgICAgIHZpcEhhbG8sXG4gICAgICBzZWxlY3RSaW5nLFxuICAgIH07XG4gIH1cblxuICBwcml2YXRlIHJlZnJlc2hCYXNrZXRIaWdobGlnaHRzKCk6IHZvaWQge1xuICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJhc2tldHMpIHtcbiAgICAgIGIuc2VsZWN0UmluZy5jbGVhcigpO1xuICAgICAgaWYgKGIuZGF0YS5pZCA9PT0gdGhpcy5hY3RpdmVCYXNrZXRJZCkge1xuICAgICAgICBiLnNlbGVjdFJpbmcubGluZVN0eWxlKDQsIDB4ZmZmMDhhLCAxKTtcbiAgICAgICAgYi5zZWxlY3RSaW5nLnN0cm9rZUNpcmNsZSgwLCAwLCAzOCk7XG4gICAgICB9XG4gICAgICBiLmZyb3N0T3ZlcmxheS5zZXRWaXNpYmxlKGIuZGF0YS5mcm9zdEhpdHMgPiAwKTtcbiAgICAgIGIubGVhZkNvdmVyLnNldFZpc2libGUoYi5kYXRhLmxlYWZPYnNjdXJlZCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBpbnRlcmFjdFdpdGhCYXNrZXQoYjogQmFza2V0VmlzdWFsKTogdm9pZCB7XG4gICAgdGhpcy5hY3RpdmVCYXNrZXRJZCA9IGIuZGF0YS5pZDtcbiAgICBpZiAoYi5kYXRhLmZyb3N0SGl0cyA+IDApIHtcbiAgICAgIHRoaXMuY3JhY2tGcm9zdChiKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgdGhpcy5jYXJyeWluZ0Jhc2tldElkID0gYi5kYXRhLmlkO1xuICAgIHRoaXMuY2FycmllZEljb24uc2V0VmlzaWJsZSh0cnVlKTtcbiAgICBvcmNoYXJkQXVkaW8ucGxheSgncG9wJyk7XG4gICAgdGhpcy5yZWZyZXNoQmFza2V0SGlnaGxpZ2h0cygpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGNyYWNrRnJvc3QoYjogQmFza2V0VmlzdWFsKTogdm9pZCB7XG4gICAgYi5kYXRhLmZyb3N0SGl0cyA9IE1hdGgubWF4KDAsIGIuZGF0YS5mcm9zdEhpdHMgLSAxKTtcbiAgICBvcmNoYXJkQXVkaW8ucGxheSgnZnJvc3RfY3JhY2snKTtcbiAgICB0aGlzLnNwYXduQnVyc3QoYi5kYXRhLngsIGIuZGF0YS55LCAweGE4ZTZmZiwgOCk7XG4gICAgaWYgKGIuZGF0YS5mcm9zdEhpdHMgPT09IDApIHtcbiAgICAgIGJ1cy5lbWl0KCd0b2FzdDpzaG93JywgJ0Zyb3N0IGNyYWNrZWQhIFJlYWR5IHRvIHNvcnQhJywgJ2dvb2QnKTtcbiAgICB9XG4gICAgdGhpcy5yZWZyZXNoQmFza2V0SGlnaGxpZ2h0cygpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIGdldEFjdGl2ZUJhc2tldCgpOiBCYXNrZXRWaXN1YWwgfCBudWxsIHtcbiAgICBpZiAodGhpcy5iYXNrZXRzLmxlbmd0aCA9PT0gMCkgcmV0dXJuIG51bGw7XG4gICAgaWYgKHRoaXMuYWN0aXZlQmFza2V0SWQgIT09IG51bGwpIHtcbiAgICAgIGNvbnN0IGZvdW5kID0gdGhpcy5iYXNrZXRzLmZpbmQoKGIpID0+IGIuZGF0YS5pZCA9PT0gdGhpcy5hY3RpdmVCYXNrZXRJZCk7XG4gICAgICBpZiAoZm91bmQpIHJldHVybiBmb3VuZDtcbiAgICB9XG4gICAgLy8gRGVmYXVsdCB0byB0aGUgZnVydGhlc3QtYWxvbmcgYmFza2V0IG9uIHRoZSBjb252ZXlvclxuICAgIGxldCBmcm9udCA9IHRoaXMuYmFza2V0c1swXTtcbiAgICBmb3IgKGNvbnN0IGIgb2YgdGhpcy5iYXNrZXRzKSB7XG4gICAgICBpZiAoYi5kYXRhLnggPiBmcm9udC5kYXRhLngpIGZyb250ID0gYjtcbiAgICB9XG4gICAgdGhpcy5hY3RpdmVCYXNrZXRJZCA9IGZyb250LmRhdGEuaWQ7XG4gICAgdGhpcy5yZWZyZXNoQmFza2V0SGlnaGxpZ2h0cygpO1xuICAgIHJldHVybiBmcm9udDtcbiAgfVxuXG4gIHByaXZhdGUgcGFpclR3b0FjdGl2ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBiID0gdGhpcy5nZXRBY3RpdmVCYXNrZXQoKTtcbiAgICBpZiAoIWIpIHJldHVybjtcbiAgICBpZiAoYi5kYXRhLmZyb3N0SGl0cyA+IDApIHtcbiAgICAgIHRoaXMuY3JhY2tGcm9zdChiKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgaWYgKGIuZGF0YS5wYWlyZWRDb3VudCArIDIgPD0gYi5kYXRhLnRvdGFsKSB7XG4gICAgICBiLmRhdGEucGFpcmVkQ291bnQgKz0gMjtcbiAgICAgIG9yY2hhcmRBdWRpby5wbGF5KCdwYWlyJywgMC45NSArIChiLmRhdGEucGFpcmVkQ291bnQgLyBNYXRoLm1heCgyLCBiLmRhdGEudG90YWwpKSAqIDAuMjUpO1xuICAgICAgdGhpcy5zcGF3bkJ1cnN0KGIuZGF0YS54LCBiLmRhdGEueSwgMHhmZmQyNGMsIDUpO1xuICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICB9IGVsc2Uge1xuICAgICAgb3JjaGFyZEF1ZGlvLnBsYXkoJ3BvcCcsIDEuMTUpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcGFpckFsbEFjdGl2ZSgpOiB2b2lkIHtcbiAgICBjb25zdCBiID0gdGhpcy5nZXRBY3RpdmVCYXNrZXQoKTtcbiAgICBpZiAoIWIpIHJldHVybjtcbiAgICBpZiAoYi5kYXRhLmZyb3N0SGl0cyA+IDApIHtcbiAgICAgIHRoaXMuY3JhY2tGcm9zdChiKTtcbiAgICAgIHJldHVybjtcbiAgICB9XG4gICAgY29uc3QgbWF4UGFpcnMgPSBNYXRoLmZsb29yKGIuZGF0YS50b3RhbCAvIDIpICogMjtcbiAgICBpZiAoYi5kYXRhLnBhaXJlZENvdW50IDwgbWF4UGFpcnMpIHtcbiAgICAgIGIuZGF0YS5wYWlyZWRDb3VudCA9IG1heFBhaXJzO1xuICAgICAgb3JjaGFyZEF1ZGlvLnBsYXkoJ3BhaXInLCAxLjE1KTtcbiAgICAgIHRoaXMuc3Bhd25CdXJzdChiLmRhdGEueCwgYi5kYXRhLnksIDB4ZmZlMjY2LCAxMCk7XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHB1YmxpYyBzb3J0QWN0aXZlQmFza2V0KGNob2ljZTogUGFyaXR5KTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycpIHJldHVybjtcbiAgICBjb25zdCBiID0gdGhpcy5nZXRBY3RpdmVCYXNrZXQoKTtcbiAgICBpZiAoIWIpIHJldHVybjtcblxuICAgIGlmIChiLmRhdGEuZnJvc3RIaXRzID4gMCkge1xuICAgICAgdGhpcy5jcmFja0Zyb3N0KGIpO1xuICAgICAgcmV0dXJuO1xuICAgIH1cblxuICAgIGNvbnN0IGNvcnJlY3QgPSBiLmRhdGEucGFyaXR5ID09PSBjaG9pY2U7XG4gICAgY29uc3QgY2h1dGVQb3MgPSBjaG9pY2UgPT09ICdldmVuJyA/IHRoaXMuZXZlbkNodXRlUG9zIDogdGhpcy5vZGRDaHV0ZVBvcztcblxuICAgIGlmIChjb3JyZWN0KSB7XG4gICAgICB0aGlzLmhhbmRsZUNvcnJlY3RTb3J0KGIsIGNodXRlUG9zKTtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy5oYW5kbGVXcm9uZ1NvcnRKYW0oYiwgY2hvaWNlLCBjaHV0ZVBvcyk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVDb3JyZWN0U29ydChiOiBCYXNrZXRWaXN1YWwsIGNodXRlUG9zOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICBvcmNoYXJkQXVkaW8ucGxheSgnY2h1dGVfZ29vZCcpO1xuICAgIHRoaXMuc3RyZWFrICs9IDE7XG4gICAgdGhpcy5zb3J0ZWRUaGlzUm91bmQgKz0gMTtcbiAgICB0aGlzLnRvdGFsU29ydGVkICs9IDE7XG5cbiAgICBjb25zdCBtdWx0ID0gdGhpcy51cGdyYWRlcy5ob3JzZXNob2VcbiAgICAgID8gTWF0aC5taW4oNCwgMSArIE1hdGguZmxvb3IodGhpcy5zdHJlYWsgLyAyKSlcbiAgICAgIDogTWF0aC5taW4oNCwgMSArIE1hdGguZmxvb3IodGhpcy5zdHJlYWsgLyAzKSk7XG5cbiAgICBsZXQgcHRzID0gMTAwICogbXVsdDtcbiAgICBpZiAoYi5kYXRhLmlzU3VtVGVzdCkgcHRzICs9IDUwO1xuICAgIGlmIChiLmRhdGEucmFpbkJvbnVzKSBwdHMgKj0gMjtcbiAgICBpZiAodGhpcy51cGdyYWRlcy50dXJibykgcHRzID0gTWF0aC5yb3VuZChwdHMgKiAxLjIpO1xuXG4gICAgbGV0IGNvaW5zRWFybmVkID0gMTAgKyAoYi5kYXRhLnJhaW5Cb251cyA/IDUgOiAwKTtcblxuICAgIC8vIFZJUCBCb251cyBjaGVja1xuICAgIGlmIChiLmRhdGEudmlwSWQgJiYgdGhpcy52aXBPcmRlciAmJiAhdGhpcy52aXBPcmRlci5mdWxmaWxsZWQpIHtcbiAgICAgIHRoaXMudmlwT3JkZXIuZnVsZmlsbGVkID0gdHJ1ZTtcbiAgICAgIHB0cyArPSB0aGlzLnZpcE9yZGVyLmJvbnVzUG9pbnRzO1xuICAgICAgY29pbnNFYXJuZWQgKz0gMjA7XG4gICAgICBvcmNoYXJkQXVkaW8ucGxheSgndmlwX2JlbGwnKTtcbiAgICAgIGJ1cy5lbWl0KCd0b2FzdDpzaG93JywgYCR7dGhpcy52aXBPcmRlci5uYW1lfSB0aHJpbGxlZCEgKyR7cHRzfSBwdHMhYCwgJ3ZpcCcpO1xuICAgIH0gZWxzZSB7XG4gICAgICBjb25zdCBydWxlRXhwbGFpbiA9IGIuZGF0YS5pc1N1bVRlc3RcbiAgICAgICAgPyBgJHtiLmRhdGEuY291bnRBfSske2IuZGF0YS5jb3VudEJ9PSR7Yi5kYXRhLnRvdGFsfSBpcyAke2IuZGF0YS5wYXJpdHkudG9VcHBlckNhc2UoKX0hICske3B0c31gXG4gICAgICAgIDogYCR7Yi5kYXRhLnRvdGFsfSBpcyAke2IuZGF0YS5wYXJpdHkudG9VcHBlckNhc2UoKX0hICske3B0c31gO1xuICAgICAgYnVzLmVtaXQoJ3RvYXN0OnNob3cnLCBydWxlRXhwbGFpbiwgJ2dvb2QnKTtcbiAgICB9XG5cbiAgICB0aGlzLnNjb3JlICs9IHB0cztcbiAgICB0aGlzLmNvaW5zICs9IGNvaW5zRWFybmVkO1xuICAgIHRoaXMuc2F2ZUhpZ2hTY29yZUlmTmVlZGVkKCk7XG5cbiAgICAvLyBDZWxlYnJhdG9yeSBhbmltYXRpb24gJiBwYXJ0aWNsZXMgYXQgY2h1dGVcbiAgICB0aGlzLnNwYXduQnVyc3QoY2h1dGVQb3MueCwgY2h1dGVQb3MueSwgYi5kYXRhLnBhcml0eSA9PT0gJ2V2ZW4nID8gMHg3M2UwNWEgOiAweGZmYWEzMywgMTQpO1xuICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICB0YXJnZXRzOiBiLmRhdGEucGFyaXR5ID09PSAnZXZlbicgPyB0aGlzLmV2ZW5DaHV0ZUNvbnRhaW5lciA6IHRoaXMub2RkQ2h1dGVDb250YWluZXIsXG4gICAgICBzY2FsZVg6ICcrPTAuMScsXG4gICAgICBzY2FsZVk6ICcrPTAuMScsXG4gICAgICBkdXJhdGlvbjogMTEwLFxuICAgICAgeW95bzogdHJ1ZSxcbiAgICB9KTtcblxuICAgIHRoaXMucmVtb3ZlQmFza2V0KGIuZGF0YS5pZCk7XG5cbiAgICAvLyBDaGVjayByb3VuZCBjb21wbGV0aW9uXG4gICAgaWYgKHRoaXMuc29ydGVkVGhpc1JvdW5kID49IHRoaXMuZ29hbFRoaXNSb3VuZCkge1xuICAgICAgdGhpcy5jb21wbGV0ZVJvdW5kKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIGlmICh0aGlzLmJhc2tldHMubGVuZ3RoIDwgMikge1xuICAgICAgICB0aGlzLnNwYXduQmFza2V0KCk7XG4gICAgICB9XG4gICAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgaGFuZGxlV3JvbmdTb3J0SmFtKGI6IEJhc2tldFZpc3VhbCwgY2hvc2VuOiBQYXJpdHksIGNodXRlUG9zOiB7IHg6IG51bWJlcjsgeTogbnVtYmVyIH0pOiB2b2lkIHtcbiAgICBvcmNoYXJkQXVkaW8ucGxheSgnamFtX2NsYW5nJyk7XG4gICAgdGhpcy5jYW1lcmFzLm1haW4uc2hha2UoMjIwLCAwLjAwOCk7XG4gICAgdGhpcy5zdHJlYWsgPSAwO1xuICAgIHRoaXMudG90YWxNaXN0YWtlcyArPSAxO1xuICAgIHRoaXMubGl2ZXMgPSBNYXRoLm1heCgwLCB0aGlzLmxpdmVzIC0gMSk7XG5cbiAgICB0aGlzLnNwYXduQnVyc3QoY2h1dGVQb3MueCwgY2h1dGVQb3MueSwgMHhmZjQ0MzMsIDE2KTtcblxuICAgIGNvbnN0IHBhaXJzID0gTWF0aC5mbG9vcihiLmRhdGEudG90YWwgLyAyKTtcbiAgICBjb25zdCByZWFzb24gPVxuICAgICAgYi5kYXRhLnBhcml0eSA9PT0gJ29kZCdcbiAgICAgICAgPyBgJHtiLmRhdGEudG90YWx9IGFwcGxlcyA9ICR7cGFpcnN9IHBhaXJzICsgMSBsZWZ0b3ZlciBcdTIxOTIgT0REISAoSmFtbWVkIHRoZSAke2Nob3Nlbi50b1VwcGVyQ2FzZSgpfSBjaHV0ZSEpYFxuICAgICAgICA6IGAke2IuZGF0YS50b3RhbH0gYXBwbGVzID0gJHtwYWlyc30gZnVsbCBwYWlycyAoMCBsZWZ0b3ZlcikgXHUyMTkyIEVWRU4hIChKYW1tZWQgdGhlICR7Y2hvc2VuLnRvVXBwZXJDYXNlKCl9IGNodXRlISlgO1xuXG4gICAgdGhpcy5yZW1vdmVCYXNrZXQoYi5kYXRhLmlkKTtcblxuICAgIGlmICh0aGlzLmxpdmVzIDw9IDApIHtcbiAgICAgIHRoaXMudmljdG9yeSA9IGZhbHNlO1xuICAgICAgdGhpcy5zY3JlZW4gPSAnZ2FtZW92ZXInO1xuICAgICAgdGhpcy5zYXZlSGlnaFNjb3JlSWZOZWVkZWQoKTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgICByZXR1cm47XG4gICAgfVxuXG4gICAgY29uc3QgdGFwc05lZWRlZCA9IHRoaXMudXBncmFkZXMuYnJhY2VzID8gNCA6IDc7XG4gICAgY29uc3QgcE51bSA9IFBoYXNlci5NYXRoLkJldHdlZW4oMywgMTMpO1xuICAgIHRoaXMuamFtID0ge1xuICAgICAgYWN0aXZlOiB0cnVlLFxuICAgICAgcmVhc29uLFxuICAgICAgcHJvZ3Jlc3M6IDAsXG4gICAgICB0YXBzTmVlZGVkLFxuICAgICAgdGFwc0RvbmU6IDAsXG4gICAgICBwaGFzZTogJ3RhcHBpbmcnLFxuICAgICAgcHV6emxlOiB7XG4gICAgICAgIG51bWJlcjogcE51bSxcbiAgICAgICAgcGFyaXR5OiBwTnVtICUgMiA9PT0gMCA/ICdldmVuJyA6ICdvZGQnLFxuICAgICAgICBwcm9tcHQ6IGBRdWljayBHYXRlIEZpeDogSXMgJHtwTnVtfSBFVkVOIG9yIE9ERD9gLFxuICAgICAgfSxcbiAgICAgIHNxdWlycmVsc0FjdGl2ZTogMixcbiAgICB9O1xuXG4gICAgdGhpcy5zY3JlZW4gPSAnamFtbWVkJztcbiAgICB0aGlzLnNwYXduU3F1aXJyZWxzKDIpO1xuICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gIH1cblxuICBwcml2YXRlIHNwYXduU3F1aXJyZWxzKGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICB0aGlzLmNsZWFyU3F1aXJyZWxzKCk7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCBjb3VudDsgaSsrKSB7XG4gICAgICBjb25zdCBmcm9tTGVmdCA9IGkgJSAyID09PSAwO1xuICAgICAgY29uc3Qgc3ggPSBmcm9tTGVmdCA/IHRoaXMueWFyZFJlY3QubGVmdCArIDIwIDogdGhpcy55YXJkUmVjdC5yaWdodCAtIDIwO1xuICAgICAgY29uc3Qgc3kgPSBQaGFzZXIuTWF0aC5CZXR3ZWVuKE1hdGguZmxvb3IodGhpcy55YXJkUmVjdC50b3AgKyA0MCksIE1hdGguZmxvb3IodGhpcy55YXJkUmVjdC5ib3R0b20gLSA0MCkpO1xuICAgICAgY29uc3Qgc3ByaXRlID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKHN4LCBzeSwgJ3NxdWlycmVsJylcbiAgICAgICAgLnNldERpc3BsYXlTaXplKDM4LCA3NilcbiAgICAgICAgLnNldERlcHRoKDE0KVxuICAgICAgICAuc2V0SW50ZXJhY3RpdmUoeyB1c2VIYW5kQ3Vyc29yOiB0cnVlIH0pO1xuXG4gICAgICBjb25zdCBzcTogU3F1aXJyZWxFbnRpdHkgPSB7XG4gICAgICAgIHNwcml0ZSxcbiAgICAgICAgdGFyZ2V0WDogdGhpcy55YXJkUmVjdC5jZW50ZXJYICsgUGhhc2VyLk1hdGguQmV0d2VlbigtOTAsIDkwKSxcbiAgICAgICAgdGFyZ2V0WTogdGhpcy55YXJkUmVjdC5jZW50ZXJZICsgUGhhc2VyLk1hdGguQmV0d2VlbigtNDAsIDYwKSxcbiAgICAgICAgc3BlZWQ6IFBoYXNlci5NYXRoLkJldHdlZW4oNzUsIDExMCksXG4gICAgICAgIGFsaXZlOiB0cnVlLFxuICAgICAgfTtcbiAgICAgIHRoaXMuc3F1aXJyZWxzLnB1c2goc3EpO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2hvb1NxdWlycmVsKHNxOiBTcXVpcnJlbEVudGl0eSk6IHZvaWQge1xuICAgIGlmICghc3EuYWxpdmUpIHJldHVybjtcbiAgICBzcS5hbGl2ZSA9IGZhbHNlO1xuICAgIG9yY2hhcmRBdWRpby5wbGF5KCdzcXVpcnJlbF9zcXVlYWsnKTtcbiAgICB0aGlzLnNwYXduQnVyc3Qoc3Euc3ByaXRlLngsIHNxLnNwcml0ZS55LCAweGZmZDI0YywgMTApO1xuICAgIGNvbnN0IGJvbnVzQ29pbnMgPSB0aGlzLnVwZ3JhZGVzLmhvcnNlc2hvZSA/IDI1IDogODtcbiAgICB0aGlzLmNvaW5zICs9IGJvbnVzQ29pbnM7XG4gICAgdGhpcy5zY29yZSArPSAzNTtcbiAgICBidXMuZW1pdCgndG9hc3Q6c2hvdycsIGBTcXVpcnJlbCBzaG9vZWQhICske2JvbnVzQ29pbnN9IENvaW5zIWAsICdnb29kJyk7XG5cbiAgICB0aGlzLnR3ZWVucy5hZGQoe1xuICAgICAgdGFyZ2V0czogc3Euc3ByaXRlLFxuICAgICAgYWxwaGE6IDAsXG4gICAgICBzY2FsZTogMC4yLFxuICAgICAgeTogc3Euc3ByaXRlLnkgLSA0MCxcbiAgICAgIGR1cmF0aW9uOiAyNDAsXG4gICAgICBvbkNvbXBsZXRlOiAoKSA9PiBzcS5zcHJpdGUuZGVzdHJveSgpLFxuICAgIH0pO1xuXG4gICAgaWYgKHRoaXMuamFtKSB7XG4gICAgICB0aGlzLmphbS5zcXVpcnJlbHNBY3RpdmUgPSB0aGlzLnNxdWlycmVscy5maWx0ZXIoKHMpID0+IHMuYWxpdmUpLmxlbmd0aDtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBoYW5kbGVVbmphbVRhcCgpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5zY3JlZW4gIT09ICdqYW1tZWQnIHx8ICF0aGlzLmphbSB8fCB0aGlzLmphbS5waGFzZSAhPT0gJ3RhcHBpbmcnKSByZXR1cm47XG4gICAgdGhpcy5qYW0udGFwc0RvbmUgKz0gMTtcbiAgICB0aGlzLmphbS5wcm9ncmVzcyA9IE1hdGgubWluKDEwMCwgKHRoaXMuamFtLnRhcHNEb25lIC8gdGhpcy5qYW0udGFwc05lZWRlZCkgKiAxMDApO1xuICAgIG9yY2hhcmRBdWRpby5wbGF5KCd0YXBfZ2VhcicsIDAuOSArICh0aGlzLmphbS5wcm9ncmVzcyAvIDEwMCkgKiAwLjQpO1xuICAgIHRoaXMuY2FtZXJhcy5tYWluLnNoYWtlKDUwLCAwLjAwMyk7XG5cbiAgICBpZiAodGhpcy5qYW0udGFwc0RvbmUgPj0gdGhpcy5qYW0udGFwc05lZWRlZCkge1xuICAgICAgdGhpcy5qYW0ucGhhc2UgPSAncHV6emxlJztcbiAgICAgIG9yY2hhcmRBdWRpby5wbGF5KCdwb3AnKTtcbiAgICB9XG4gICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgfVxuXG4gIHByaXZhdGUgYW5zd2VySmFtUHV6emxlKGNob2ljZTogUGFyaXR5KTogdm9pZCB7XG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAnamFtbWVkJyB8fCAhdGhpcy5qYW0gfHwgdGhpcy5qYW0ucGhhc2UgIT09ICdwdXp6bGUnKSByZXR1cm47XG4gICAgaWYgKGNob2ljZSA9PT0gdGhpcy5qYW0ucHV6emxlLnBhcml0eSkge1xuICAgICAgb3JjaGFyZEF1ZGlvLnBsYXkoJ3VwZ3JhZGVfY2hpbWUnKTtcbiAgICAgIGJ1cy5lbWl0KCd0b2FzdDpzaG93JywgJ0dhdGUgZml4ZWQhIEJhY2sgdG8gc29ydGluZyEnLCAnZ29vZCcpO1xuICAgICAgdGhpcy5jbGVhclNxdWlycmVscygpO1xuICAgICAgdGhpcy5qYW0gPSBudWxsO1xuICAgICAgdGhpcy5zY3JlZW4gPSAncGxheWluZyc7XG4gICAgICBpZiAodGhpcy5iYXNrZXRzLmxlbmd0aCA8IDIpIHRoaXMuc3Bhd25CYXNrZXQoKTtcbiAgICAgIHRoaXMuZW1pdFN0YXRlKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIG9yY2hhcmRBdWRpby5wbGF5KCdqYW1fY2xhbmcnLCAxLjIpO1xuICAgICAgYnVzLmVtaXQoXG4gICAgICAgICd0b2FzdDpzaG93JyxcbiAgICAgICAgYFRyeSBhZ2FpbiEgQ291bnQgJHt0aGlzLmphbS5wdXp6bGUubnVtYmVyfSBpbiBwYWlycyBvZiAyIWAsXG4gICAgICAgICd3YXJuJyxcbiAgICAgICk7XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSBjb21wbGV0ZVJvdW5kKCk6IHZvaWQge1xuICAgIG9yY2hhcmRBdWRpby5wbGF5KCd1cGdyYWRlX2NoaW1lJyk7XG4gICAgdGhpcy5jbGVhckJhc2tldHMoKTtcbiAgICB0aGlzLmNsZWFyU3F1aXJyZWxzKCk7XG4gICAgdGhpcy5jYXJyeWluZ0Jhc2tldElkID0gbnVsbDtcbiAgICB0aGlzLmNhcnJpZWRJY29uLnNldFZpc2libGUoZmFsc2UpO1xuXG4gICAgaWYgKHRoaXMucm91bmQgPj0gUk9VTkRTLmxlbmd0aCkge1xuICAgICAgdGhpcy52aWN0b3J5ID0gdHJ1ZTtcbiAgICAgIHRoaXMuc2NyZWVuID0gJ2dhbWVvdmVyJztcbiAgICAgIHRoaXMuc2F2ZUhpZ2hTY29yZUlmTmVlZGVkKCk7XG4gICAgfSBlbHNlIHtcbiAgICAgIHRoaXMuY29pbnMgKz0gMjU7IC8vIHJvdW5kIGNvbXBsZXRpb24gYm9udXMgY29pbnNcbiAgICAgIHRoaXMuc2NyZWVuID0gJ3VwZ3JhZGUnO1xuICAgIH1cbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSBidXlVcGdyYWRlKGlkOiBVcGdyYWRlSWQpOiB2b2lkIHtcbiAgICBpZiAodGhpcy51cGdyYWRlc1tpZF0pIHJldHVybjtcbiAgICBjb25zdCBjZmcgPSBVUEdSQURFUy5maW5kKCh1KSA9PiB1LmlkID09PSBpZCk7XG4gICAgaWYgKCFjZmcgfHwgdGhpcy5jb2lucyA8IGNmZy5jb3N0KSByZXR1cm47XG5cbiAgICB0aGlzLmNvaW5zIC09IGNmZy5jb3N0O1xuICAgIHRoaXMudXBncmFkZXNbaWRdID0gdHJ1ZTtcbiAgICBpZiAoaWQgPT09ICdicmFjZXMnKSB7XG4gICAgICB0aGlzLm1heExpdmVzICs9IDE7XG4gICAgICB0aGlzLmxpdmVzID0gTWF0aC5taW4odGhpcy5tYXhMaXZlcywgdGhpcy5saXZlcyArIDEpO1xuICAgIH1cbiAgICBvcmNoYXJkQXVkaW8ucGxheSgndXBncmFkZV9jaGltZScpO1xuICAgIGJ1cy5lbWl0KCd0b2FzdDpzaG93JywgYEVxdWlwcGVkICR7Y2ZnLm5hbWV9IWAsICd2aXAnKTtcbiAgICB0aGlzLmVtaXRTdGF0ZSgpO1xuICB9XG5cbiAgcHJpdmF0ZSByZW1vdmVCYXNrZXQoaWQ6IG51bWJlcik6IHZvaWQge1xuICAgIGNvbnN0IGlkeCA9IHRoaXMuYmFza2V0cy5maW5kSW5kZXgoKGIpID0+IGIuZGF0YS5pZCA9PT0gaWQpO1xuICAgIGlmIChpZHggPj0gMCkge1xuICAgICAgdGhpcy5iYXNrZXRzW2lkeF0uY29udGFpbmVyLmRlc3Ryb3koKTtcbiAgICAgIHRoaXMuYmFza2V0cy5zcGxpY2UoaWR4LCAxKTtcbiAgICB9XG4gICAgaWYgKHRoaXMuYWN0aXZlQmFza2V0SWQgPT09IGlkKSB7XG4gICAgICB0aGlzLmFjdGl2ZUJhc2tldElkID0gdGhpcy5iYXNrZXRzLmxlbmd0aCA+IDAgPyB0aGlzLmJhc2tldHNbMF0uZGF0YS5pZCA6IG51bGw7XG4gICAgfVxuICAgIGlmICh0aGlzLmNhcnJ5aW5nQmFza2V0SWQgPT09IGlkKSB7XG4gICAgICB0aGlzLmNhcnJ5aW5nQmFza2V0SWQgPSBudWxsO1xuICAgICAgdGhpcy5jYXJyaWVkSWNvbi5zZXRWaXNpYmxlKGZhbHNlKTtcbiAgICB9XG4gICAgdGhpcy5yZWZyZXNoQmFza2V0SGlnaGxpZ2h0cygpO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhckJhc2tldHMoKTogdm9pZCB7XG4gICAgZm9yIChjb25zdCBiIG9mIHRoaXMuYmFza2V0cykgYi5jb250YWluZXIuZGVzdHJveSgpO1xuICAgIHRoaXMuYmFza2V0cyA9IFtdO1xuICAgIHRoaXMuYWN0aXZlQmFza2V0SWQgPSBudWxsO1xuICB9XG5cbiAgcHJpdmF0ZSBjbGVhclNxdWlycmVscygpOiB2b2lkIHtcbiAgICBmb3IgKGNvbnN0IHMgb2YgdGhpcy5zcXVpcnJlbHMpIHtcbiAgICAgIGlmIChzLmFsaXZlKSBzLnNwcml0ZS5kZXN0cm95KCk7XG4gICAgfVxuICAgIHRoaXMuc3F1aXJyZWxzID0gW107XG4gIH1cblxuICBwcml2YXRlIHNwYXduQnVyc3QoeDogbnVtYmVyLCB5OiBudW1iZXIsIGNvbG9yOiBudW1iZXIsIGNvdW50OiBudW1iZXIpOiB2b2lkIHtcbiAgICBmb3IgKGxldCBpID0gMDsgaSA8IGNvdW50OyBpKyspIHtcbiAgICAgIGNvbnN0IHAgPSB0aGlzLmFkZC5jaXJjbGUoeCwgeSwgUGhhc2VyLk1hdGguQmV0d2VlbigzLCA2KSwgY29sb3IpLnNldERlcHRoKDE2KTtcbiAgICAgIGNvbnN0IGFuZ2xlID0gTWF0aC5yYW5kb20oKSAqIE1hdGguUEkgKiAyO1xuICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkJldHdlZW4oMjgsIDc2KTtcbiAgICAgIHRoaXMudHdlZW5zLmFkZCh7XG4gICAgICAgIHRhcmdldHM6IHAsXG4gICAgICAgIHg6IHggKyBNYXRoLmNvcyhhbmdsZSkgKiBkaXN0LFxuICAgICAgICB5OiB5ICsgTWF0aC5zaW4oYW5nbGUpICogZGlzdCxcbiAgICAgICAgYWxwaGE6IDAsXG4gICAgICAgIHNjYWxlOiAwLjIsXG4gICAgICAgIGR1cmF0aW9uOiBQaGFzZXIuTWF0aC5CZXR3ZWVuKDI2MCwgNDYwKSxcbiAgICAgICAgb25Db21wbGV0ZTogKCkgPT4gcC5kZXN0cm95KCksXG4gICAgICB9KTtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHNwYXduSW5pdGlhbFdlYXRoZXJQYXJ0aWNsZXMoKTogdm9pZCB7XG4gICAgZm9yIChsZXQgaSA9IDA7IGkgPCAxODsgaSsrKSB7XG4gICAgICBjb25zdCBsZWFmID0gdGhpcy5hZGRcbiAgICAgICAgLmltYWdlKFxuICAgICAgICAgIFBoYXNlci5NYXRoLkJldHdlZW4oMCwgMTI4MCksXG4gICAgICAgICAgUGhhc2VyLk1hdGguQmV0d2VlbigwLCA3MjApLFxuICAgICAgICAgICdsZWFmX2dvbGQnLFxuICAgICAgICApXG4gICAgICAgIC5zZXREaXNwbGF5U2l6ZSgyNCwgMjQpXG4gICAgICAgIC5zZXRBbHBoYSgwLjc1KVxuICAgICAgICAuc2V0RGVwdGgoMTkpO1xuICAgICAgdGhpcy53ZWF0aGVyUGFydGljbGVzLnB1c2goe1xuICAgICAgICBzcHJpdGU6IGxlYWYsXG4gICAgICAgIHZ4OiBQaGFzZXIuTWF0aC5CZXR3ZWVuKDE4LCA0MiksXG4gICAgICAgIHZ5OiBQaGFzZXIuTWF0aC5CZXR3ZWVuKDIyLCA0NiksXG4gICAgICAgIHJvdFNwZWVkOiBQaGFzZXIuTWF0aC5GbG9hdEJldHdlZW4oLTEuNSwgMS41KSxcbiAgICAgIH0pO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgc2F2ZUhpZ2hTY29yZUlmTmVlZGVkKCk6IHZvaWQge1xuICAgIGlmICh0aGlzLnNjb3JlID4gdGhpcy5oaWdoU2NvcmUpIHtcbiAgICAgIHRoaXMuaGlnaFNjb3JlID0gdGhpcy5zY29yZTtcbiAgICAgIHNhdmVTdGF0ZShTVE9SQUdFX0hJR0hfU0NPUkVfS0VZLCB0aGlzLmhpZ2hTY29yZSkuY2F0Y2goKCkgPT4ge30pO1xuICAgIH1cbiAgfVxuXG4gIC8vIC0tLSBGcmFtZSBVcGRhdGUgJiBEZXRlcm1pbmlzdGljIFN0ZXAgLS0tXG5cbiAgdXBkYXRlKF90aW1lOiBudW1iZXIsIGRlbHRhOiBudW1iZXIpOiB2b2lkIHtcbiAgICBpZiAodGhpcy5wYXVzZWQpIHJldHVybjtcbiAgICBjb25zdCBkdCA9IE1hdGgubWluKDAuMDUsIGRlbHRhIC8gMTAwMCk7XG4gICAgdGhpcy5zdGVwU2ltdWxhdGlvbihkdCk7XG4gIH1cblxuICBwdWJsaWMgc3RlcFNpbXVsYXRpb24oZHQ6IG51bWJlcik6IHZvaWQge1xuICAgIC8vIEFuaW1hdGUgd2VhdGhlciBwYXJ0aWNsZXMgb24gYWxsIHNjcmVlbnMgKGluY2x1ZGluZyBsaXZlIHRpdGxlIHNjcmVlbiEpXG4gICAgdGhpcy51cGRhdGVXZWF0aGVyUGFydGljbGVzKGR0KTtcblxuICAgIC8vIEJlbHQgYW5pbWF0aW9uXG4gICAgY29uc3QgY2ZnID0gUk9VTkRTW01hdGgubWluKHRoaXMucm91bmQgLSAxLCBST1VORFMubGVuZ3RoIC0gMSldO1xuICAgIGNvbnN0IHNwZWVkTXVsdCA9IHRoaXMudXBncmFkZXMudHVyYm8gPyAxLjI1IDogMS4wO1xuICAgIGNvbnN0IGJlbHRTcGVlZCA9IHRoaXMuc2NyZWVuID09PSAncGxheWluZycgPyBjZmcuY29udmV5b3JTcGVlZCAqIHNwZWVkTXVsdCA6IDIyO1xuICAgIHRoaXMuYmVsdE9mZnNldCArPSBiZWx0U3BlZWQgKiBkdDtcbiAgICB0aGlzLmRyYXdCZWx0QW5kR2F0ZSgpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuICE9PSAncGxheWluZycgJiYgdGhpcy5zY3JlZW4gIT09ICdqYW1tZWQnKSByZXR1cm47XG5cbiAgICAvLyBNb3ZlIE9yY2hhcmQgS2VlcGVyIENhcnQgKEtleWJvYXJkIC8gR2FtZXBhZCAvIFBvaW50ZXIgVGFyZ2V0KVxuICAgIHRoaXMudXBkYXRlS2VlcGVyTW92ZW1lbnQoZHQpO1xuXG4gICAgaWYgKHRoaXMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIC8vIFdlYXRoZXIgcm90YXRpb24gdGltZXJcbiAgICAgIHRoaXMud2VhdGhlclRpbWVyIC09IGR0O1xuICAgICAgaWYgKHRoaXMud2VhdGhlclRpbWVyIDw9IDAgJiYgY2ZnLndlYXRoZXJTY2hlZHVsZS5sZW5ndGggPiAxKSB7XG4gICAgICAgIHRoaXMud2VhdGhlcklkeCA9ICh0aGlzLndlYXRoZXJJZHggKyAxKSAlIGNmZy53ZWF0aGVyU2NoZWR1bGUubGVuZ3RoO1xuICAgICAgICB0aGlzLnNldFdlYXRoZXIoY2ZnLndlYXRoZXJTY2hlZHVsZVt0aGlzLndlYXRoZXJJZHhdKTtcbiAgICAgICAgdGhpcy53ZWF0aGVyVGltZXIgPSAxNDtcbiAgICAgIH1cblxuICAgICAgLy8gQ29udmV5b3IgYmFza2V0IG1vdmVtZW50ICYgc3Bhd25pbmdcbiAgICAgIHRoaXMuc3Bhd25UaW1lciAtPSBkdDtcbiAgICAgIGlmICh0aGlzLnNwYXduVGltZXIgPD0gMCAmJiB0aGlzLmJhc2tldHMubGVuZ3RoIDwgMykge1xuICAgICAgICB0aGlzLnNwYXduQmFza2V0KCk7XG4gICAgICAgIHRoaXMuc3Bhd25UaW1lciA9IDQuMjtcbiAgICAgIH1cblxuICAgICAgY29uc3QgbWF4QmVsdFggPSB0aGlzLnlhcmRSZWN0LnJpZ2h0IC0gOTA7XG4gICAgICBmb3IgKGxldCBpID0gMDsgaSA8IHRoaXMuYmFza2V0cy5sZW5ndGg7IGkrKykge1xuICAgICAgICBjb25zdCBiID0gdGhpcy5iYXNrZXRzW2ldO1xuICAgICAgICBjb25zdCBzdG9wWCA9IG1heEJlbHRYIC0gaSAqIDExNTtcbiAgICAgICAgaWYgKGIuZGF0YS54IDwgc3RvcFgpIHtcbiAgICAgICAgICBiLmRhdGEueCA9IE1hdGgubWluKHN0b3BYLCBiLmRhdGEueCArIGJlbHRTcGVlZCAqIGR0KTtcbiAgICAgICAgfVxuICAgICAgICBiLmRhdGEueSA9IHRoaXMuYmVsdFk7XG4gICAgICAgIGIuY29udGFpbmVyLnNldFBvc2l0aW9uKGIuZGF0YS54LCBiLmRhdGEueSk7XG4gICAgICB9XG5cbiAgICAgIC8vIEF1dG8tcGlja3VwIHdoZW4gY2FydCBkcml2ZXMgY2xvc2UgdG8gYSBiYXNrZXRcbiAgICAgIGZvciAoY29uc3QgYiBvZiB0aGlzLmJhc2tldHMpIHtcbiAgICAgICAgY29uc3QgZGlzdCA9IFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5rZWVwZXJTcHJpdGUueCwgdGhpcy5rZWVwZXJTcHJpdGUueSwgYi5kYXRhLngsIGIuZGF0YS55KTtcbiAgICAgICAgaWYgKGRpc3QgPCA2MiAmJiB0aGlzLmNhcnJ5aW5nQmFza2V0SWQgIT09IGIuZGF0YS5pZCkge1xuICAgICAgICAgIGlmIChiLmRhdGEuZnJvc3RIaXRzID09PSAwKSB7XG4gICAgICAgICAgICB0aGlzLmFjdGl2ZUJhc2tldElkID0gYi5kYXRhLmlkO1xuICAgICAgICAgICAgdGhpcy5jYXJyeWluZ0Jhc2tldElkID0gYi5kYXRhLmlkO1xuICAgICAgICAgICAgdGhpcy5jYXJyaWVkSWNvbi5zZXRWaXNpYmxlKHRydWUpO1xuICAgICAgICAgICAgb3JjaGFyZEF1ZGlvLnBsYXkoJ3BvcCcpO1xuICAgICAgICAgICAgdGhpcy5yZWZyZXNoQmFza2V0SGlnaGxpZ2h0cygpO1xuICAgICAgICAgICAgdGhpcy5lbWl0U3RhdGUoKTtcbiAgICAgICAgICB9XG4gICAgICAgIH1cbiAgICAgIH1cblxuICAgICAgLy8gRGVsaXZlciBjYXJyaWVkIGJhc2tldCB3aGVuIGNhcnQgc3RlZXJzIGludG8gRVZFTiBvciBPREQgY2h1dGUhXG4gICAgICBpZiAodGhpcy5jYXJyeWluZ0Jhc2tldElkICE9PSBudWxsKSB7XG4gICAgICAgIHRoaXMuY2FycmllZEljb24uc2V0UG9zaXRpb24odGhpcy5rZWVwZXJTcHJpdGUueCwgdGhpcy5rZWVwZXJTcHJpdGUueSAtIDI0KTtcbiAgICAgICAgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5rZWVwZXJTcHJpdGUueCwgdGhpcy5rZWVwZXJTcHJpdGUueSwgdGhpcy5ldmVuQ2h1dGVQb3MueCwgdGhpcy5ldmVuQ2h1dGVQb3MueSkgPCA3Nikge1xuICAgICAgICAgIHRoaXMuc29ydEFjdGl2ZUJhc2tldCgnZXZlbicpO1xuICAgICAgICB9IGVsc2UgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5rZWVwZXJTcHJpdGUueCwgdGhpcy5rZWVwZXJTcHJpdGUueSwgdGhpcy5vZGRDaHV0ZVBvcy54LCB0aGlzLm9kZENodXRlUG9zLnkpIDwgNzYpIHtcbiAgICAgICAgICB0aGlzLnNvcnRBY3RpdmVCYXNrZXQoJ29kZCcpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBkYXRlIHNjYW1wZXJpbmcgc3F1aXJyZWxzIGR1cmluZyBKYW1cbiAgICBpZiAodGhpcy5zY3JlZW4gPT09ICdqYW1tZWQnKSB7XG4gICAgICBmb3IgKGNvbnN0IHNxIG9mIHRoaXMuc3F1aXJyZWxzKSB7XG4gICAgICAgIGlmICghc3EuYWxpdmUpIGNvbnRpbnVlO1xuICAgICAgICBjb25zdCBkeCA9IHNxLnRhcmdldFggLSBzcS5zcHJpdGUueDtcbiAgICAgICAgY29uc3QgZHkgPSBzcS50YXJnZXRZIC0gc3Euc3ByaXRlLnk7XG4gICAgICAgIGNvbnN0IGQgPSBNYXRoLmh5cG90KGR4LCBkeSk7XG4gICAgICAgIGlmIChkID4gNikge1xuICAgICAgICAgIHNxLnNwcml0ZS54ICs9IChkeCAvIGQpICogc3Euc3BlZWQgKiBkdDtcbiAgICAgICAgICBzcS5zcHJpdGUueSArPSAoZHkgLyBkKSAqIHNxLnNwZWVkICogZHQ7XG4gICAgICAgICAgc3Euc3ByaXRlLnJvdGF0aW9uID0gTWF0aC5hdGFuMihkeSwgZHgpICsgTWF0aC5QSSAvIDI7XG4gICAgICAgIH0gZWxzZSB7XG4gICAgICAgICAgLy8gUGljayBhIG5ldyBwbGF5ZnVsIHNwb3QgaW4gdGhlIHlhcmRcbiAgICAgICAgICBzcS50YXJnZXRYID0gUGhhc2VyLk1hdGguQmV0d2VlbihNYXRoLmZsb29yKHRoaXMueWFyZFJlY3QubGVmdCArIDYwKSwgTWF0aC5mbG9vcih0aGlzLnlhcmRSZWN0LnJpZ2h0IC0gNjApKTtcbiAgICAgICAgICBzcS50YXJnZXRZID0gUGhhc2VyLk1hdGguQmV0d2VlbihNYXRoLmZsb29yKHRoaXMueWFyZFJlY3QudG9wICsgNTApLCBNYXRoLmZsb29yKHRoaXMueWFyZFJlY3QuYm90dG9tIC0gNTApKTtcbiAgICAgICAgfVxuICAgICAgICAvLyBTaG9vIHNxdWlycmVsIGlmIGNhcnQgYnVtcHMgaXRcbiAgICAgICAgaWYgKFBoYXNlci5NYXRoLkRpc3RhbmNlLkJldHdlZW4odGhpcy5rZWVwZXJTcHJpdGUueCwgdGhpcy5rZWVwZXJTcHJpdGUueSwgc3Euc3ByaXRlLngsIHNxLnNwcml0ZS55KSA8IDU2KSB7XG4gICAgICAgICAgdGhpcy5zaG9vU3F1aXJyZWwoc3EpO1xuICAgICAgICB9XG4gICAgICB9XG4gICAgfVxuICB9XG5cbiAgcHJpdmF0ZSB1cGRhdGVLZWVwZXJNb3ZlbWVudChkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgbGV0IHZ4ID0gMDtcbiAgICBsZXQgdnkgPSAwO1xuICAgIGlmICh0aGlzLmN1cnNvcnMpIHtcbiAgICAgIGlmICh0aGlzLmN1cnNvcnMubGVmdC5pc0Rvd24gfHwgdGhpcy53YXNkLmEuaXNEb3duKSB2eCAtPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5yaWdodC5pc0Rvd24gfHwgdGhpcy53YXNkLmQuaXNEb3duKSB2eCArPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy51cC5pc0Rvd24gfHwgdGhpcy53YXNkLncuaXNEb3duKSB2eSAtPSAxO1xuICAgICAgaWYgKHRoaXMuY3Vyc29ycy5kb3duLmlzRG93biB8fCB0aGlzLndhc2Qucy5pc0Rvd24pIHZ5ICs9IDE7XG4gICAgfVxuXG4gICAgLy8gSGFyZHdhcmUgZ2FtZXBhZCBzdXBwb3J0XG4gICAgY29uc3QgcGFkcyA9IG5hdmlnYXRvci5nZXRHYW1lcGFkcyA/IG5hdmlnYXRvci5nZXRHYW1lcGFkcygpIDogW107XG4gICAgY29uc3QgcGFkID0gcGFkcz8uWzBdO1xuICAgIGlmIChwYWQpIHtcbiAgICAgIGlmIChNYXRoLmFicyhwYWQuYXhlc1swXSA/PyAwKSA+IDAuMjUpIHZ4ICs9IHBhZC5heGVzWzBdO1xuICAgICAgaWYgKE1hdGguYWJzKHBhZC5heGVzWzFdID8/IDApID4gMC4yNSkgdnkgKz0gcGFkLmF4ZXNbMV07XG4gICAgICBjb25zdCBzb3J0RXZlbkJ0biA9IHBhZC5idXR0b25zWzJdPy5wcmVzc2VkOyAvLyBYXG4gICAgICBjb25zdCBzb3J0T2RkQnRuID0gcGFkLmJ1dHRvbnNbMV0/LnByZXNzZWQ7IC8vIEJcbiAgICAgIGNvbnN0IGFjdGlvbkJ0biA9IHBhZC5idXR0b25zWzBdPy5wcmVzc2VkOyAvLyBBXG4gICAgICBpZiAoKHNvcnRFdmVuQnRuIHx8IHNvcnRPZGRCdG4gfHwgYWN0aW9uQnRuKSAmJiAhdGhpcy5nYW1lcGFkUHJldlNvcnQpIHtcbiAgICAgICAgaWYgKHNvcnRFdmVuQnRuKSB0aGlzLnNvcnRBY3RpdmVCYXNrZXQoJ2V2ZW4nKTtcbiAgICAgICAgZWxzZSBpZiAoc29ydE9kZEJ0bikgdGhpcy5zb3J0QWN0aXZlQmFza2V0KCdvZGQnKTtcbiAgICAgICAgZWxzZSBpZiAoYWN0aW9uQnRuICYmIHRoaXMuc2NyZWVuID09PSAnamFtbWVkJykgdGhpcy5oYW5kbGVVbmphbVRhcCgpO1xuICAgICAgICBlbHNlIGlmIChhY3Rpb25CdG4gJiYgdGhpcy5zY3JlZW4gPT09ICdwbGF5aW5nJykgdGhpcy5wYWlyVHdvQWN0aXZlKCk7XG4gICAgICB9XG4gICAgICB0aGlzLmdhbWVwYWRQcmV2U29ydCA9IEJvb2xlYW4oc29ydEV2ZW5CdG4gfHwgc29ydE9kZEJ0biB8fCBhY3Rpb25CdG4pO1xuICAgIH1cblxuICAgIGNvbnN0IG1vdmVTcGVlZCA9IHRoaXMudXBncmFkZXMudHVyYm8gPyAzMjAgOiAyNTU7XG5cbiAgICBpZiAoTWF0aC5oeXBvdCh2eCwgdnkpID4gMC4xKSB7XG4gICAgICB0aGlzLmtlZXBlclRhcmdldCA9IG51bGw7XG4gICAgICBjb25zdCBsZW4gPSBNYXRoLmh5cG90KHZ4LCB2eSk7XG4gICAgICB2eCAvPSBsZW47XG4gICAgICB2eSAvPSBsZW47XG4gICAgICB0aGlzLmtlZXBlclNwcml0ZS54ICs9IHZ4ICogbW92ZVNwZWVkICogZHQ7XG4gICAgICB0aGlzLmtlZXBlclNwcml0ZS55ICs9IHZ5ICogbW92ZVNwZWVkICogZHQ7XG4gICAgICAvLyBLZWVwZXIgc3ByaXRlIGFydCBmYWNlcyBkb3dud2FyZCAoK1kpLCBzbyBzdWJ0cmFjdCBQSS8yXG4gICAgICB0aGlzLmtlZXBlclNwcml0ZS5yb3RhdGlvbiA9IE1hdGguYXRhbjIodnksIHZ4KSAtIE1hdGguUEkgLyAyO1xuICAgIH0gZWxzZSBpZiAodGhpcy5rZWVwZXJUYXJnZXQpIHtcbiAgICAgIGNvbnN0IGR4ID0gdGhpcy5rZWVwZXJUYXJnZXQueCAtIHRoaXMua2VlcGVyU3ByaXRlLng7XG4gICAgICBjb25zdCBkeSA9IHRoaXMua2VlcGVyVGFyZ2V0LnkgLSB0aGlzLmtlZXBlclNwcml0ZS55O1xuICAgICAgY29uc3QgZGlzdCA9IE1hdGguaHlwb3QoZHgsIGR5KTtcbiAgICAgIGlmIChkaXN0ID4gNikge1xuICAgICAgICBjb25zdCBzdGVwID0gTWF0aC5taW4oZGlzdCwgbW92ZVNwZWVkICogZHQpO1xuICAgICAgICB0aGlzLmtlZXBlclNwcml0ZS54ICs9IChkeCAvIGRpc3QpICogc3RlcDtcbiAgICAgICAgdGhpcy5rZWVwZXJTcHJpdGUueSArPSAoZHkgLyBkaXN0KSAqIHN0ZXA7XG4gICAgICAgIHRoaXMua2VlcGVyU3ByaXRlLnJvdGF0aW9uID0gTWF0aC5hdGFuMihkeSwgZHgpIC0gTWF0aC5QSSAvIDI7XG4gICAgICB9IGVsc2Uge1xuICAgICAgICB0aGlzLmtlZXBlclRhcmdldCA9IG51bGw7XG4gICAgICB9XG4gICAgfVxuXG4gICAgdGhpcy5rZWVwZXJTcHJpdGUueCA9IFBoYXNlci5NYXRoLkNsYW1wKHRoaXMua2VlcGVyU3ByaXRlLngsIHRoaXMueWFyZFJlY3QubGVmdCArIDM4LCB0aGlzLnlhcmRSZWN0LnJpZ2h0IC0gMzgpO1xuICAgIHRoaXMua2VlcGVyU3ByaXRlLnkgPSBQaGFzZXIuTWF0aC5DbGFtcCh0aGlzLmtlZXBlclNwcml0ZS55LCB0aGlzLnlhcmRSZWN0LnRvcCArIDM4LCB0aGlzLnlhcmRSZWN0LmJvdHRvbSAtIDM0KTtcbiAgfVxuXG4gIHByaXZhdGUgdXBkYXRlV2VhdGhlclBhcnRpY2xlcyhkdDogbnVtYmVyKTogdm9pZCB7XG4gICAgY29uc3QgZ3VzdE11bHQgPSB0aGlzLndlYXRoZXIgPT09ICdsZWFmX2d1c3QnID8gMy44IDogdGhpcy53ZWF0aGVyID09PSAncmFpbicgPyAyLjQgOiAxLjA7XG4gICAgZm9yIChjb25zdCBwIG9mIHRoaXMud2VhdGhlclBhcnRpY2xlcykge1xuICAgICAgY29uc3Qgc3ByID0gcC5zcHJpdGUgYXMgUGhhc2VyLkdhbWVPYmplY3RzLkltYWdlO1xuICAgICAgaWYgKHRoaXMud2VhdGhlciA9PT0gJ3JhaW4nKSB7XG4gICAgICAgIHNwci5zZXRUaW50KDB4OWJlMmZmKS5zZXRTY2FsZSgwLjA0LCAwLjE0KS5zZXRBbmdsZSgtMTgpO1xuICAgICAgICBzcHIueCAtPSA5NSAqIGR0O1xuICAgICAgICBzcHIueSArPSAzMjAgKiBkdDtcbiAgICAgIH0gZWxzZSBpZiAodGhpcy53ZWF0aGVyID09PSAnZnJvc3R5Jykge1xuICAgICAgICBzcHIuc2V0VGludCgweGU4ZjlmZikuc2V0U2NhbGUoMC4wNiwgMC4wNik7XG4gICAgICAgIHNwci54ICs9IHAudnggKiAwLjUgKiBkdDtcbiAgICAgICAgc3ByLnkgKz0gcC52eSAqIDAuOSAqIGR0O1xuICAgICAgICBzcHIucm90YXRpb24gKz0gcC5yb3RTcGVlZCAqIGR0O1xuICAgICAgfSBlbHNlIHtcbiAgICAgICAgc3ByLmNsZWFyVGludCgpLnNldFNjYWxlKDAuMDk1LCAwLjA5NSk7XG4gICAgICAgIHNwci54ICs9IHAudnggKiBndXN0TXVsdCAqIGR0O1xuICAgICAgICBzcHIueSArPSBwLnZ5ICogKHRoaXMud2VhdGhlciA9PT0gJ2xlYWZfZ3VzdCcgPyAxLjQgOiAxLjApICogZHQ7XG4gICAgICAgIHNwci5yb3RhdGlvbiArPSBwLnJvdFNwZWVkICogZ3VzdE11bHQgKiBkdDtcbiAgICAgIH1cblxuICAgICAgaWYgKHNwci54ID4gdGhpcy52aWV3VyArIDMwKSBzcHIueCA9IC0yMDtcbiAgICAgIGlmIChzcHIueCA8IC0zMCkgc3ByLnggPSB0aGlzLnZpZXdXICsgMjA7XG4gICAgICBpZiAoc3ByLnkgPiB0aGlzLnZpZXdIICsgMzApIHtcbiAgICAgICAgc3ByLnkgPSAtMjA7XG4gICAgICAgIHNwci54ID0gUGhhc2VyLk1hdGguQmV0d2VlbigwLCBNYXRoLmZsb29yKHRoaXMudmlld1cpKTtcbiAgICAgIH1cbiAgICB9XG4gIH1cblxuICBwdWJsaWMgZ2V0U25hcHNob3QoKTogR2FtZVN0YXRlU25hcHNob3Qge1xuICAgIGNvbnN0IGFjdGl2ZSA9IHRoaXMuYmFza2V0cy5maW5kKChiKSA9PiBiLmRhdGEuaWQgPT09IHRoaXMuYWN0aXZlQmFza2V0SWQpPy5kYXRhID8/IG51bGw7XG4gICAgcmV0dXJuIHtcbiAgICAgIHNjcmVlbjogdGhpcy5zY3JlZW4sXG4gICAgICByb3VuZDogdGhpcy5yb3VuZCxcbiAgICAgIG1heFJvdW5kczogUk9VTkRTLmxlbmd0aCxcbiAgICAgIHNjb3JlOiB0aGlzLnNjb3JlLFxuICAgICAgaGlnaFNjb3JlOiB0aGlzLmhpZ2hTY29yZSxcbiAgICAgIGNvaW5zOiB0aGlzLmNvaW5zLFxuICAgICAgc3RyZWFrOiB0aGlzLnN0cmVhayxcbiAgICAgIGxpdmVzOiB0aGlzLmxpdmVzLFxuICAgICAgbWF4TGl2ZXM6IHRoaXMubWF4TGl2ZXMsXG4gICAgICBzb3J0ZWRUaGlzUm91bmQ6IHRoaXMuc29ydGVkVGhpc1JvdW5kLFxuICAgICAgZ29hbFRoaXNSb3VuZDogdGhpcy5nb2FsVGhpc1JvdW5kLFxuICAgICAgdG90YWxTb3J0ZWQ6IHRoaXMudG90YWxTb3J0ZWQsXG4gICAgICB0b3RhbE1pc3Rha2VzOiB0aGlzLnRvdGFsTWlzdGFrZXMsXG4gICAgICB3ZWF0aGVyOiB0aGlzLndlYXRoZXIsXG4gICAgICBhY3RpdmVCYXNrZXQ6IGFjdGl2ZSA/IHsgLi4uYWN0aXZlIH0gOiBudWxsLFxuICAgICAgdmlwT3JkZXI6IHRoaXMudmlwT3JkZXIgPyB7IC4uLnRoaXMudmlwT3JkZXIgfSA6IG51bGwsXG4gICAgICBqYW06IHRoaXMuamFtID8geyAuLi50aGlzLmphbSwgcHV6emxlOiB7IC4uLnRoaXMuamFtLnB1enpsZSB9IH0gOiBudWxsLFxuICAgICAgdXBncmFkZXM6IHsgLi4udGhpcy51cGdyYWRlcyB9LFxuICAgICAgcGxheWVyOiB7XG4gICAgICAgIHg6IE1hdGgucm91bmQodGhpcy5rZWVwZXJTcHJpdGU/LnggPz8gMCksXG4gICAgICAgIHk6IE1hdGgucm91bmQodGhpcy5rZWVwZXJTcHJpdGU/LnkgPz8gMCksXG4gICAgICAgIGNhcnJ5aW5nQmFza2V0SWQ6IHRoaXMuY2FycnlpbmdCYXNrZXRJZCxcbiAgICAgIH0sXG4gICAgICB2aWN0b3J5OiB0aGlzLnZpY3RvcnksXG4gICAgfTtcbiAgfVxuXG4gIHByaXZhdGUgZW1pdFN0YXRlKCk6IHZvaWQge1xuICAgIGNvbnN0IHNuYXAgPSB0aGlzLmdldFNuYXBzaG90KCk7XG4gICAgaWYgKHdpbmRvdy5nYW1lKSB7XG4gICAgICB3aW5kb3cuZ2FtZS5zdGF0ZSA9IHNuYXA7XG4gICAgfVxuICAgIGJ1cy5lbWl0KCdzdGF0ZTp1cGRhdGUnLCBzbmFwKTtcbiAgfVxuXG4gIHB1YmxpYyBzZXRQYXVzZWQocDogYm9vbGVhbik6IHZvaWQge1xuICAgIHRoaXMucGF1c2VkID0gcDtcbiAgfVxufVxuIiwgImltcG9ydCB0eXBlIHsgUGFyaXR5LCBVcGdyYWRlSWQsIFZpcElkLCBXZWF0aGVyVHlwZSB9IGZyb20gJy4vdHlwZXMnO1xuXG5leHBvcnQgaW50ZXJmYWNlIFJvdW5kQ29uZmlnIHtcbiAgcm91bmQ6IG51bWJlcjtcbiAgdGl0bGU6IHN0cmluZztcbiAgZ29hbDogbnVtYmVyO1xuICBtaW5Db3VudDogbnVtYmVyO1xuICBtYXhDb3VudDogbnVtYmVyO1xuICBzdW1DaGFuY2U6IG51bWJlcjtcbiAgd2VhdGhlclNjaGVkdWxlOiBXZWF0aGVyVHlwZVtdO1xuICB2aXBJZDogVmlwSWQ7XG4gIGNvbnZleW9yU3BlZWQ6IG51bWJlcjtcbn1cblxuZXhwb3J0IGNvbnN0IFJPVU5EUzogUm91bmRDb25maWdbXSA9IFtcbiAge1xuICAgIHJvdW5kOiAxLFxuICAgIHRpdGxlOiAnU3VubnkgTW9ybmluZyBIYXJ2ZXN0JyxcbiAgICBnb2FsOiA2LFxuICAgIG1pbkNvdW50OiAyLFxuICAgIG1heENvdW50OiAxMCxcbiAgICBzdW1DaGFuY2U6IDAuMCxcbiAgICB3ZWF0aGVyU2NoZWR1bGU6IFsnc3VubnknLCAncmFpbiddLFxuICAgIHZpcElkOiAnZ3JhbmRtYScsXG4gICAgY29udmV5b3JTcGVlZDogNDIsXG4gIH0sXG4gIHtcbiAgICByb3VuZDogMixcbiAgICB0aXRsZTogJ0JyZWV6eSBUd2luLUJhc2tldCBUcmFpbCcsXG4gICAgZ29hbDogNyxcbiAgICBtaW5Db3VudDogMyxcbiAgICBtYXhDb3VudDogMTIsXG4gICAgc3VtQ2hhbmNlOiAwLjQsXG4gICAgd2VhdGhlclNjaGVkdWxlOiBbJ3N1bm55JywgJ2xlYWZfZ3VzdCddLFxuICAgIHZpcElkOiAnYmFyb24nLFxuICAgIGNvbnZleW9yU3BlZWQ6IDQ4LFxuICB9LFxuICB7XG4gICAgcm91bmQ6IDMsXG4gICAgdGl0bGU6ICdDcmlzcCBGcm9zdHkgTW9ybmluZycsXG4gICAgZ29hbDogOCxcbiAgICBtaW5Db3VudDogNCxcbiAgICBtYXhDb3VudDogMTQsXG4gICAgc3VtQ2hhbmNlOiAwLjQ1LFxuICAgIHdlYXRoZXJTY2hlZHVsZTogWydmcm9zdHknLCAnc3VubnknXSxcbiAgICB2aXBJZDogJ3JhbmdlcicsXG4gICAgY29udmV5b3JTcGVlZDogNTIsXG4gIH0sXG4gIHtcbiAgICByb3VuZDogNCxcbiAgICB0aXRsZTogJ0F1dHVtbiBTaG93ZXIgUnVzaCcsXG4gICAgZ29hbDogOSxcbiAgICBtaW5Db3VudDogNSxcbiAgICBtYXhDb3VudDogMTYsXG4gICAgc3VtQ2hhbmNlOiAwLjU1LFxuICAgIHdlYXRoZXJTY2hlZHVsZTogWydyYWluJywgJ2xlYWZfZ3VzdCcsICdmcm9zdHknXSxcbiAgICB2aXBJZDogJ2dyYW5kbWEnLFxuICAgIGNvbnZleW9yU3BlZWQ6IDU4LFxuICB9LFxuICB7XG4gICAgcm91bmQ6IDUsXG4gICAgdGl0bGU6ICdHcmFuZCBPcmNoYXJkIEZlc3RpdmFsJyxcbiAgICBnb2FsOiAxMCxcbiAgICBtaW5Db3VudDogNixcbiAgICBtYXhDb3VudDogMTgsXG4gICAgc3VtQ2hhbmNlOiAwLjY1LFxuICAgIHdlYXRoZXJTY2hlZHVsZTogWydsZWFmX2d1c3QnLCAnZnJvc3R5JywgJ3JhaW4nXSxcbiAgICB2aXBJZDogJ2Jhcm9uJyxcbiAgICBjb252ZXlvclNwZWVkOiA2NCxcbiAgfSxcbl07XG5cbmV4cG9ydCBpbnRlcmZhY2UgVmlwQ29uZmlnIHtcbiAgaWQ6IFZpcElkO1xuICBuYW1lOiBzdHJpbmc7XG4gIHRhcmdldFBhcml0eTogUGFyaXR5IHwgJ2FueV9zdW0nO1xuICBxdW90ZTogc3RyaW5nO1xuICBib251c1BvaW50czogbnVtYmVyO1xufVxuXG5leHBvcnQgY29uc3QgVklQUzogUmVjb3JkPFZpcElkLCBWaXBDb25maWc+ID0ge1xuICBncmFuZG1hOiB7XG4gICAgaWQ6ICdncmFuZG1hJyxcbiAgICBuYW1lOiAnR3JhbmRtYSBIaWdnaW5zJyxcbiAgICB0YXJnZXRQYXJpdHk6ICdldmVuJyxcbiAgICBxdW90ZTogJ1NvcnQgbXkgRVZFTiBoYXJ2ZXN0IGludG8gdHdpbi1jcmF0ZXMgZm9yIGFwcGxlIHBpZSEnLFxuICAgIGJvbnVzUG9pbnRzOiAxNTAsXG4gIH0sXG4gIGJhcm9uOiB7XG4gICAgaWQ6ICdiYXJvbicsXG4gICAgbmFtZTogJ1RoZSBDaWRlciBCYXJvbicsXG4gICAgdGFyZ2V0UGFyaXR5OiAnb2RkJyxcbiAgICBxdW90ZTogJ0kgZGVtYW5kIGFuIE9ERCBiYXNrZXQgd2l0aCBvbmUgbHVja3kgY2lkZXIgYXBwbGUhJyxcbiAgICBib251c1BvaW50czogMTc1LFxuICB9LFxuICByYW5nZXI6IHtcbiAgICBpZDogJ3JhbmdlcicsXG4gICAgbmFtZTogJ0ZvcmVzdCBSYW5nZXInLFxuICAgIHRhcmdldFBhcml0eTogJ2FueV9zdW0nLFxuICAgIHF1b3RlOiAnVGVzdCBteSBkb3VibGUtYmFza2V0IHRyYWlsIHN1bSBhdCB0aGUgc29ydGluZyBnYXRlIScsXG4gICAgYm9udXNQb2ludHM6IDIwMCxcbiAgfSxcbn07XG5cbmV4cG9ydCBpbnRlcmZhY2UgVXBncmFkZUNvbmZpZyB7XG4gIGlkOiBVcGdyYWRlSWQ7XG4gIG5hbWU6IHN0cmluZztcbiAgY29zdDogbnVtYmVyO1xuICBkZXNjOiBzdHJpbmc7XG59XG5cbmV4cG9ydCBjb25zdCBVUEdSQURFUzogVXBncmFkZUNvbmZpZ1tdID0gW1xuICB7XG4gICAgaWQ6ICd0dXJibycsXG4gICAgbmFtZTogJ1R1cmJvIENvbnZleW9ycycsXG4gICAgY29zdDogNDAsXG4gICAgZGVzYzogJysyNSUgY2FydCBzcGVlZCAmICsyMCUgYm9udXMgcG9pbnRzIG9uIGV2ZXJ5IGJhc2tldCEnLFxuICB9LFxuICB7XG4gICAgaWQ6ICdob3JzZXNob2UnLFxuICAgIG5hbWU6ICdMdWNreSBIb3JzZXNob2VzJyxcbiAgICBjb3N0OiA1MCxcbiAgICBkZXNjOiAnU2hvb2luZyBzcXVpcnJlbHMgZHJvcHMgKzI1IGNvaW5zICYgZmFzdGVyIHN0cmVhayBib251c2VzIScsXG4gIH0sXG4gIHtcbiAgICBpZDogJ2JyYWNlcycsXG4gICAgbmFtZTogJ1N0dXJkeSBHYXRlIEJyYWNlcycsXG4gICAgY29zdDogNDUsXG4gICAgZGVzYzogJysxIG1heCBDaHV0ZSBIZWFsdGggJiBqYW1zIGNsZWFyIDQwJSBmYXN0ZXIhJyxcbiAgfSxcbl07XG5cbmV4cG9ydCBjb25zdCBXRUFUSEVSX0xBQkVMUzogUmVjb3JkPFdlYXRoZXJUeXBlLCBzdHJpbmc+ID0ge1xuICBzdW5ueTogJ1N1bm55IE9yY2hhcmQnLFxuICBsZWFmX2d1c3Q6ICdMZWFmIEd1c3RzIScsXG4gIGZyb3N0eTogJ0Zyb3N0eSBCZWx0IScsXG4gIHJhaW46ICdSYWluIEJvbnVzIDJ4Jyxcbn07XG5cbmV4cG9ydCBjb25zdCBTVE9SQUdFX0hJR0hfU0NPUkVfS0VZID0gJ29kZF9ldmVuX29yY2hhcmRfaGlnaF9zY29yZV92MSc7XG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICcuL2luZGV4LmpzJ1xuXG5leHBvcnQgeyBFdmVudEVtaXR0ZXIgfVxuZXhwb3J0IGRlZmF1bHQgRXZlbnRFbWl0dGVyXG4iLCAiaW1wb3J0IEV2ZW50RW1pdHRlciBmcm9tICdldmVudGVtaXR0ZXIzJztcbmltcG9ydCB0eXBlIHsgR2FtZVN0YXRlU25hcHNob3QsIFBhcml0eSwgVXBncmFkZUlkIH0gZnJvbSAnLi90eXBlcyc7XG5cbmV4cG9ydCBpbnRlcmZhY2UgT3JjaGFyZEV2ZW50cyB7XG4gICdzdGF0ZTp1cGRhdGUnOiAoc25hcHNob3Q6IEdhbWVTdGF0ZVNuYXBzaG90KSA9PiB2b2lkO1xuICAndG9hc3Q6c2hvdyc6IChtZXNzYWdlOiBzdHJpbmcsIHRvbmU/OiAnZ29vZCcgfCAnd2FybicgfCAndmlwJykgPT4gdm9pZDtcbiAgJ3VpOnN0YXJ0JzogKCkgPT4gdm9pZDtcbiAgJ3VpOnNvcnQnOiAoY2hvaWNlOiBQYXJpdHkpID0+IHZvaWQ7XG4gICd1aTpwYWlyVHdvJzogKCkgPT4gdm9pZDtcbiAgJ3VpOnBhaXJBbGwnOiAoKSA9PiB2b2lkO1xuICAndWk6dW5qYW1UYXAnOiAoKSA9PiB2b2lkO1xuICAndWk6cHV6emxlQW5zd2VyJzogKGNob2ljZTogUGFyaXR5KSA9PiB2b2lkO1xuICAndWk6YnV5VXBncmFkZSc6IChpZDogVXBncmFkZUlkKSA9PiB2b2lkO1xuICAndWk6bmV4dFJvdW5kJzogKCkgPT4gdm9pZDtcbiAgJ3VpOnJlc3RhcnQnOiAoKSA9PiB2b2lkO1xufVxuXG5leHBvcnQgY29uc3QgYnVzID0gbmV3IEV2ZW50RW1pdHRlcjxPcmNoYXJkRXZlbnRzPigpO1xuIiwgImltcG9ydCB7IFVQR1JBREVTLCBXRUFUSEVSX0xBQkVMUyB9IGZyb20gJy4uL2NvbmZpZyc7XG5pbXBvcnQgeyBvcmNoYXJkQXVkaW8gfSBmcm9tICcuLi9hdWRpbyc7XG5pbXBvcnQgeyBidXMgfSBmcm9tICcuLi9ldmVudHMnO1xuaW1wb3J0IHR5cGUgeyBCYXNrZXREYXRhLCBHYW1lU3RhdGVTbmFwc2hvdCB9IGZyb20gJy4uL3R5cGVzJztcblxuZXhwb3J0IGNsYXNzIE9yY2hhcmRVSSB7XG4gIHByaXZhdGUgaHVkVG9wID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC10b3AnKSE7XG4gIHByaXZhdGUgaHVkUm91bmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXJvdW5kJykhO1xuICBwcml2YXRlIGh1ZEdvYWwgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLWdvYWwnKSE7XG4gIHByaXZhdGUgaHVkU2NvcmUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnaHVkLXNjb3JlJykhO1xuICBwcml2YXRlIGh1ZFN0cmVhayA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtc3RyZWFrJykhO1xuICBwcml2YXRlIGh1ZExpdmVzID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2h1ZC1saXZlcycpITtcbiAgcHJpdmF0ZSBodWRDb2lucyA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtY29pbnMnKSE7XG4gIHByaXZhdGUgaHVkV2VhdGhlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdodWQtd2VhdGhlcicpITtcbiAgcHJpdmF0ZSBidG5NdXRlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1tdXRlJykhO1xuXG4gIHByaXZhdGUgd29ya2JlbmNoID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3dvcmtiZW5jaCcpITtcbiAgcHJpdmF0ZSB0cmF5VGl0bGUgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHJheS10aXRsZScpITtcbiAgcHJpdmF0ZSB0cmF5U2xvdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndHJheS1zbG90cycpITtcbiAgcHJpdmF0ZSB0cmF5SGludCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0cmF5LWhpbnQnKSE7XG4gIHByaXZhdGUgYnRuRXZlbiA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tZXZlbicpITtcbiAgcHJpdmF0ZSBidG5PZGQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLW9kZCcpITtcbiAgcHJpdmF0ZSBidG5QYWlyVHdvID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wYWlyLXR3bycpITtcbiAgcHJpdmF0ZSBidG5QYWlyQWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wYWlyLWFsbCcpITtcblxuICBwcml2YXRlIHZpcENhcmQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndmlwLWNhcmQnKSE7XG4gIHByaXZhdGUgdmlwQXZhdGFyID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpcC1hdmF0YXInKSE7XG4gIHByaXZhdGUgdmlwTmFtZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aXAtbmFtZScpITtcbiAgcHJpdmF0ZSB2aXBRdW90ZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd2aXAtcXVvdGUnKSE7XG4gIHByaXZhdGUgdmlwVGFnID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ3ZpcC10YWcnKSE7XG5cbiAgcHJpdmF0ZSB0b2FzdEJhbm5lciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd0b2FzdC1iYW5uZXInKSE7XG4gIHByaXZhdGUgdG9hc3RUaW1lcjogbnVtYmVyIHwgbnVsbCA9IG51bGw7XG5cbiAgcHJpdmF0ZSB0aXRsZU92ZXJsYXkgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtb3ZlcmxheScpITtcbiAgcHJpdmF0ZSB0aXRsZUJlc3QgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtYmVzdCcpITtcbiAgcHJpdmF0ZSB0aXRsZUNvbnRyb2xzQmFkZ2UgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndGl0bGUtY29udHJvbHMtYmFkZ2UnKSE7XG4gIHByaXZhdGUgYnRuU3RhcnQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXN0YXJ0JykhO1xuXG4gIHByaXZhdGUgamFtT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdqYW0tb3ZlcmxheScpITtcbiAgcHJpdmF0ZSBqYW1SZWFzb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnamFtLXJlYXNvbicpITtcbiAgcHJpdmF0ZSBqYW1GaWxsID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2phbS1maWxsJykhO1xuICBwcml2YXRlIGphbVRhcFNlY3Rpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnamFtLXRhcC1zZWN0aW9uJykhO1xuICBwcml2YXRlIGphbVB1enpsZVNlY3Rpb24gPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnamFtLXB1enpsZS1zZWN0aW9uJykhO1xuICBwcml2YXRlIGphbVB1enpsZVEgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnamFtLXB1enpsZS1xJykhO1xuICBwcml2YXRlIGJ0blVuamFtID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi11bmphbScpITtcbiAgcHJpdmF0ZSBidG5QdXp6bGVFdmVuID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1wdXp6bGUtZXZlbicpITtcbiAgcHJpdmF0ZSBidG5QdXp6bGVPZGQgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnYnRuLXB1enpsZS1vZGQnKSE7XG5cbiAgcHJpdmF0ZSB1cGdyYWRlT3ZlcmxheSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cGdyYWRlLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgdXBncmFkZUhlYWRlciA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cGdyYWRlLWhlYWRlcicpITtcbiAgcHJpdmF0ZSB1cGdyYWRlU3RhdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgndXBncmFkZS1zdGF0cycpITtcbiAgcHJpdmF0ZSB1cGdyYWRlR3JpZCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCd1cGdyYWRlLWdyaWQnKSE7XG4gIHByaXZhdGUgYnRuTmV4dFJvdW5kID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2J0bi1uZXh0LXJvdW5kJykhO1xuXG4gIHByaXZhdGUgZ2FtZW92ZXJPdmVybGF5ID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dhbWVvdmVyLW92ZXJsYXknKSE7XG4gIHByaXZhdGUgZ29UaXRsZSA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdnby10aXRsZScpITtcbiAgcHJpdmF0ZSBnb1N1YnRpdGxlID0gZG9jdW1lbnQuZ2V0RWxlbWVudEJ5SWQoJ2dvLXN1YnRpdGxlJykhO1xuICBwcml2YXRlIGdvU3RhdHMgPSBkb2N1bWVudC5nZXRFbGVtZW50QnlJZCgnZ28tc3RhdHMnKSE7XG4gIHByaXZhdGUgYnRuUmVzdGFydCA9IGRvY3VtZW50LmdldEVsZW1lbnRCeUlkKCdidG4tcmVzdGFydCcpITtcblxuICBwcml2YXRlIGxhc3RCYXNrZXRSZW5kZXJLZXkgPSAnJztcblxuICBjb25zdHJ1Y3RvcigpIHtcbiAgICB0aGlzLnNldHVwVG91Y2hDb3B5KCk7XG4gICAgdGhpcy5iaW5kRXZlbnRzKCk7XG4gIH1cblxuICBwcml2YXRlIHNldHVwVG91Y2hDb3B5KCk6IHZvaWQge1xuICAgIGNvbnN0IGlzQ29hcnNlID0gd2luZG93Lm1hdGNoTWVkaWE/LignKHBvaW50ZXI6IGNvYXJzZSknKS5tYXRjaGVzO1xuICAgIGlmIChpc0NvYXJzZSkge1xuICAgICAgdGhpcy50aXRsZUNvbnRyb2xzQmFkZ2UudGV4dENvbnRlbnQgPSAnQ29udHJvbHM6IERyYWcgQ2FydCBcdTAwQjcgVGFwIEFwcGxlcyAmIENodXRlcyc7XG4gICAgICBjb25zdCBldmVuU3ViID0gdGhpcy5idG5FdmVuLnF1ZXJ5U2VsZWN0b3IoJy5jaHV0ZS1zdWInKTtcbiAgICAgIGNvbnN0IG9kZFN1YiA9IHRoaXMuYnRuT2RkLnF1ZXJ5U2VsZWN0b3IoJy5jaHV0ZS1zdWInKTtcbiAgICAgIGlmIChldmVuU3ViKSBldmVuU3ViLnRleHRDb250ZW50ID0gJ0FsbCBQYWlyZWQhJztcbiAgICAgIGlmIChvZGRTdWIpIG9kZFN1Yi50ZXh0Q29udGVudCA9ICcxIExlZnRvdmVyISc7XG4gICAgICB0aGlzLmJ0blVuamFtLnRleHRDb250ZW50ID0gJ1RBUCBUTyBVTkpBTSEnO1xuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgYmluZEV2ZW50cygpOiB2b2lkIHtcbiAgICB0aGlzLmJ0blN0YXJ0LmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgb3JjaGFyZEF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBvcmNoYXJkQXVkaW8ucGxheSgnY2xpY2snKTtcbiAgICAgIGJ1cy5lbWl0KCd1aTpzdGFydCcpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5NdXRlLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgY29uc3QgbXV0ZWQgPSBvcmNoYXJkQXVkaW8udG9nZ2xlTXV0ZSgpO1xuICAgICAgdGhpcy5idG5NdXRlLnRleHRDb250ZW50ID0gbXV0ZWQgPyAnTVVURScgOiAnU0ZYJztcbiAgICB9KTtcblxuICAgIHRoaXMuYnRuRXZlbi5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIG9yY2hhcmRBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgYnVzLmVtaXQoJ3VpOnNvcnQnLCAnZXZlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5PZGQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBvcmNoYXJkQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGJ1cy5lbWl0KCd1aTpzb3J0JywgJ29kZCcpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QYWlyVHdvLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgb3JjaGFyZEF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBidXMuZW1pdCgndWk6cGFpclR3bycpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QYWlyQWxsLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgb3JjaGFyZEF1ZGlvLnVubG9ja0FuZFN0YXJ0QmdtKCk7XG4gICAgICBidXMuZW1pdCgndWk6cGFpckFsbCcpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5VbmphbS5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIG9yY2hhcmRBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgYnVzLmVtaXQoJ3VpOnVuamFtVGFwJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blB1enpsZUV2ZW4uYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBvcmNoYXJkQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGJ1cy5lbWl0KCd1aTpwdXp6bGVBbnN3ZXInLCAnZXZlbicpO1xuICAgIH0pO1xuXG4gICAgdGhpcy5idG5QdXp6bGVPZGQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBvcmNoYXJkQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIGJ1cy5lbWl0KCd1aTpwdXp6bGVBbnN3ZXInLCAnb2RkJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0bk5leHRSb3VuZC5hZGRFdmVudExpc3RlbmVyKCdjbGljaycsICgpID0+IHtcbiAgICAgIG9yY2hhcmRBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgb3JjaGFyZEF1ZGlvLnBsYXkoJ2NsaWNrJyk7XG4gICAgICBidXMuZW1pdCgndWk6bmV4dFJvdW5kJyk7XG4gICAgfSk7XG5cbiAgICB0aGlzLmJ0blJlc3RhcnQuYWRkRXZlbnRMaXN0ZW5lcignY2xpY2snLCAoKSA9PiB7XG4gICAgICBvcmNoYXJkQXVkaW8udW5sb2NrQW5kU3RhcnRCZ20oKTtcbiAgICAgIG9yY2hhcmRBdWRpby5wbGF5KCdjbGljaycpO1xuICAgICAgYnVzLmVtaXQoJ3VpOnJlc3RhcnQnKTtcbiAgICB9KTtcblxuICAgIGJ1cy5vbignc3RhdGU6dXBkYXRlJywgKHNuYXApID0+IHRoaXMucmVuZGVyKHNuYXApKTtcbiAgICBidXMub24oJ3RvYXN0OnNob3cnLCAobXNnLCB0b25lKSA9PiB0aGlzLnNob3dUb2FzdChtc2csIHRvbmUpKTtcbiAgfVxuXG4gIHByaXZhdGUgc2hvd1RvYXN0KG1lc3NhZ2U6IHN0cmluZywgdG9uZTogJ2dvb2QnIHwgJ3dhcm4nIHwgJ3ZpcCcgPSAnZ29vZCcpOiB2b2lkIHtcbiAgICB0aGlzLnRvYXN0QmFubmVyLnRleHRDb250ZW50ID0gbWVzc2FnZTtcbiAgICBpZiAodG9uZSA9PT0gJ3dhcm4nKSB7XG4gICAgICB0aGlzLnRvYXN0QmFubmVyLnN0eWxlLmJhY2tncm91bmQgPSAnbGluZWFyLWdyYWRpZW50KDE4MGRlZywgI2Q5NGMzOCAwJSwgIzk5MjIxNiAxMDAlKSc7XG4gICAgfSBlbHNlIGlmICh0b25lID09PSAndmlwJykge1xuICAgICAgdGhpcy50b2FzdEJhbm5lci5zdHlsZS5iYWNrZ3JvdW5kID0gJ2xpbmVhci1ncmFkaWVudCgxODBkZWcsICNlOGFhMjQgMCUsICNiNTcxMGUgMTAwJSknO1xuICAgIH0gZWxzZSB7XG4gICAgICB0aGlzLnRvYXN0QmFubmVyLnN0eWxlLmJhY2tncm91bmQgPSAnbGluZWFyLWdyYWRpZW50KDE4MGRlZywgIzU1YTQzZSAwJSwgIzM0NzAyNCAxMDAlKSc7XG4gICAgfVxuICAgIHRoaXMudG9hc3RCYW5uZXIuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgIGlmICh0aGlzLnRvYXN0VGltZXIgIT09IG51bGwpIHtcbiAgICAgIHdpbmRvdy5jbGVhclRpbWVvdXQodGhpcy50b2FzdFRpbWVyKTtcbiAgICB9XG4gICAgdGhpcy50b2FzdFRpbWVyID0gd2luZG93LnNldFRpbWVvdXQoKCkgPT4ge1xuICAgICAgdGhpcy50b2FzdEJhbm5lci5jbGFzc0xpc3QucmVtb3ZlKCd2aXNpYmxlJyk7XG4gICAgfSwgMTg1MCk7XG4gIH1cblxuICBwcml2YXRlIHJlbmRlcihzOiBHYW1lU3RhdGVTbmFwc2hvdCk6IHZvaWQge1xuICAgIGNvbnN0IGluQWN0aXZlUGxheSA9IHMuc2NyZWVuID09PSAncGxheWluZycgfHwgcy5zY3JlZW4gPT09ICdqYW1tZWQnO1xuXG4gICAgdGhpcy50aXRsZU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIHMuc2NyZWVuID09PSAndGl0bGUnKTtcbiAgICB0aGlzLnRpdGxlQmVzdC50ZXh0Q29udGVudCA9IFN0cmluZyhzLmhpZ2hTY29yZSk7XG5cbiAgICB0aGlzLmh1ZFRvcC5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgaW5BY3RpdmVQbGF5IHx8IHMuc2NyZWVuID09PSAndXBncmFkZScpO1xuICAgIHRoaXMud29ya2JlbmNoLmNsYXNzTGlzdC50b2dnbGUoJ3Zpc2libGUnLCBzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnKTtcbiAgICB0aGlzLmphbU92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIHMuc2NyZWVuID09PSAnamFtbWVkJyk7XG4gICAgdGhpcy51cGdyYWRlT3ZlcmxheS5jbGFzc0xpc3QudG9nZ2xlKCd2aXNpYmxlJywgcy5zY3JlZW4gPT09ICd1cGdyYWRlJyk7XG4gICAgdGhpcy5nYW1lb3Zlck92ZXJsYXkuY2xhc3NMaXN0LnRvZ2dsZSgndmlzaWJsZScsIHMuc2NyZWVuID09PSAnZ2FtZW92ZXInKTtcblxuICAgIHRoaXMuaHVkUm91bmQudGV4dENvbnRlbnQgPSBgJHtzLnJvdW5kfS8ke3MubWF4Um91bmRzfWA7XG4gICAgdGhpcy5odWRHb2FsLnRleHRDb250ZW50ID0gYCR7cy5zb3J0ZWRUaGlzUm91bmR9LyR7cy5nb2FsVGhpc1JvdW5kfWA7XG4gICAgdGhpcy5odWRTY29yZS50ZXh0Q29udGVudCA9IFN0cmluZyhzLnNjb3JlKTtcbiAgICBjb25zdCBtdWx0ID0gcy51cGdyYWRlcy5ob3JzZXNob2VcbiAgICAgID8gTWF0aC5taW4oNCwgMSArIE1hdGguZmxvb3Iocy5zdHJlYWsgLyAyKSlcbiAgICAgIDogTWF0aC5taW4oNCwgMSArIE1hdGguZmxvb3Iocy5zdHJlYWsgLyAzKSk7XG4gICAgdGhpcy5odWRTdHJlYWsudGV4dENvbnRlbnQgPSBgeCR7bXVsdH1gO1xuICAgIHRoaXMuaHVkTGl2ZXMudGV4dENvbnRlbnQgPSAnXHUyNjY1Jy5yZXBlYXQoTWF0aC5tYXgoMCwgcy5saXZlcykpICsgJ1x1MjY2MScucmVwZWF0KE1hdGgubWF4KDAsIHMubWF4TGl2ZXMgLSBzLmxpdmVzKSk7XG4gICAgdGhpcy5odWRDb2lucy50ZXh0Q29udGVudCA9IFN0cmluZyhzLmNvaW5zKTtcblxuICAgIHRoaXMuaHVkV2VhdGhlci50ZXh0Q29udGVudCA9IFdFQVRIRVJfTEFCRUxTW3Mud2VhdGhlcl07XG4gICAgdGhpcy5odWRXZWF0aGVyLmNsYXNzTmFtZSA9IGB3b29kLWJhciBodWQtcGlsbCB3ZWF0aGVyLXBpbGwgJHtzLndlYXRoZXJ9YDtcbiAgICB0aGlzLmJ0bk11dGUudGV4dENvbnRlbnQgPSBvcmNoYXJkQXVkaW8uaXNNdXRlZCgpID8gJ01VVEUnIDogJ1NGWCc7XG5cbiAgICAvLyBWSVAgQ2FyZFxuICAgIGlmIChzLnNjcmVlbiA9PT0gJ3BsYXlpbmcnICYmIHMudmlwT3JkZXIgJiYgIXMudmlwT3JkZXIuZnVsZmlsbGVkKSB7XG4gICAgICB0aGlzLnZpcENhcmQuY2xhc3NMaXN0LmFkZCgndmlzaWJsZScpO1xuICAgICAgdGhpcy52aXBBdmF0YXIuY2xhc3NOYW1lID0gYHZpcC1hdmF0YXIgJHtzLnZpcE9yZGVyLnZpcElkfWA7XG4gICAgICB0aGlzLnZpcE5hbWUudGV4dENvbnRlbnQgPSBzLnZpcE9yZGVyLm5hbWU7XG4gICAgICB0aGlzLnZpcFF1b3RlLnRleHRDb250ZW50ID0gcy52aXBPcmRlci5xdW90ZTtcbiAgICAgIHRoaXMudmlwVGFnLnRleHRDb250ZW50ID0gYCske3MudmlwT3JkZXIuYm9udXNQb2ludHN9IEJPTlVTYDtcbiAgICB9IGVsc2Uge1xuICAgICAgdGhpcy52aXBDYXJkLmNsYXNzTGlzdC5yZW1vdmUoJ3Zpc2libGUnKTtcbiAgICB9XG5cbiAgICAvLyBXb3JrYmVuY2ggVHdpbi1UcmF5XG4gICAgaWYgKHMuc2NyZWVuID09PSAncGxheWluZycpIHtcbiAgICAgIHRoaXMucmVuZGVyV29ya2JlbmNoKHMuYWN0aXZlQmFza2V0KTtcbiAgICB9XG5cbiAgICAvLyBKYW0gTW9kYWxcbiAgICBpZiAocy5zY3JlZW4gPT09ICdqYW1tZWQnICYmIHMuamFtKSB7XG4gICAgICB0aGlzLmphbVJlYXNvbi50ZXh0Q29udGVudCA9IHMuamFtLnJlYXNvbjtcbiAgICAgIHRoaXMuamFtRmlsbC5zdHlsZS53aWR0aCA9IGAke01hdGgubWluKDEwMCwgTWF0aC5yb3VuZChzLmphbS5wcm9ncmVzcykpfSVgO1xuICAgICAgaWYgKHMuamFtLnBoYXNlID09PSAndGFwcGluZycpIHtcbiAgICAgICAgdGhpcy5qYW1UYXBTZWN0aW9uLnN0eWxlLmRpc3BsYXkgPSAnYmxvY2snO1xuICAgICAgICB0aGlzLmphbVB1enpsZVNlY3Rpb24uc3R5bGUuZGlzcGxheSA9ICdub25lJztcbiAgICAgIH0gZWxzZSB7XG4gICAgICAgIHRoaXMuamFtVGFwU2VjdGlvbi5zdHlsZS5kaXNwbGF5ID0gJ25vbmUnO1xuICAgICAgICB0aGlzLmphbVB1enpsZVNlY3Rpb24uc3R5bGUuZGlzcGxheSA9ICdibG9jayc7XG4gICAgICAgIHRoaXMuamFtUHV6emxlUS50ZXh0Q29udGVudCA9IHMuamFtLnB1enpsZS5wcm9tcHQ7XG4gICAgICB9XG4gICAgfVxuXG4gICAgLy8gVXBncmFkZSBCYXJuXG4gICAgaWYgKHMuc2NyZWVuID09PSAndXBncmFkZScpIHtcbiAgICAgIHRoaXMucmVuZGVyVXBncmFkZUJhcm4ocyk7XG4gICAgfVxuXG4gICAgLy8gR2FtZSBPdmVyIC8gVmljdG9yeVxuICAgIGlmIChzLnNjcmVlbiA9PT0gJ2dhbWVvdmVyJykge1xuICAgICAgdGhpcy5nb1RpdGxlLnRleHRDb250ZW50ID0gcy52aWN0b3J5ID8gJ0dSQU5EIEhBUlZFU1QgVklDVE9SWSEnIDogJ0NIVVRFUyBKQU1NRUQgT1VUISc7XG4gICAgICB0aGlzLmdvU3VidGl0bGUudGV4dENvbnRlbnQgPSBzLnZpY3RvcnlcbiAgICAgICAgPyAnWW91IG1hc3RlcmVkIEV2ZW4gJiBPZGQgcGFpcmluZyBhY3Jvc3MgdGhlIGVudGlyZSBhdXR1bW4gb3JjaGFyZCEnXG4gICAgICAgIDogJ1RoZSBhcHBsZSBjaHV0ZXMgZ290IG92ZXJ3aGVsbWVkIFx1MjAxNCByZWFkeSBmb3IgYW5vdGhlciBoYXJ2ZXN0Pyc7XG4gICAgICBjb25zdCB0b3RhbEF0dGVtcHRzID0gTWF0aC5tYXgoMSwgcy50b3RhbFNvcnRlZCArIHMudG90YWxNaXN0YWtlcyk7XG4gICAgICBjb25zdCBhY2N1cmFjeSA9IE1hdGgucm91bmQoKHMudG90YWxTb3J0ZWQgLyB0b3RhbEF0dGVtcHRzKSAqIDEwMCk7XG4gICAgICB0aGlzLmdvU3RhdHMuaW5uZXJIVE1MID0gYFxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1iYWRnZVwiPkZpbmFsIFNjb3JlOiA8c3Ryb25nPiR7cy5zY29yZX08L3N0cm9uZz48L2Rpdj5cbiAgICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYmFkZ2VcIj5CZXN0IFNjb3JlOiA8c3Ryb25nPiR7cy5oaWdoU2NvcmV9PC9zdHJvbmc+PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWJhZGdlXCI+QmFza2V0cyBTb3J0ZWQ6IDxzdHJvbmc+JHtzLnRvdGFsU29ydGVkfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgICA8ZGl2IGNsYXNzPVwic3RhdC1iYWRnZVwiPkFjY3VyYWN5OiA8c3Ryb25nPiR7YWNjdXJhY3l9JTwvc3Ryb25nPjwvZGl2PlxuICAgICAgYDtcbiAgICB9XG4gIH1cblxuICBwcml2YXRlIHJlbmRlcldvcmtiZW5jaChiYXNrZXQ6IEJhc2tldERhdGEgfCBudWxsKTogdm9pZCB7XG4gICAgaWYgKCFiYXNrZXQpIHtcbiAgICAgIGlmICh0aGlzLmxhc3RCYXNrZXRSZW5kZXJLZXkgIT09ICdub25lJykge1xuICAgICAgICB0aGlzLmxhc3RCYXNrZXRSZW5kZXJLZXkgPSAnbm9uZSc7XG4gICAgICAgIHRoaXMudHJheVRpdGxlLnRleHRDb250ZW50ID0gJ1dhaXRpbmcgZm9yIE5leHQgQmFza2V0Li4uJztcbiAgICAgICAgdGhpcy50cmF5U2xvdHMuaW5uZXJIVE1MID0gJyc7XG4gICAgICAgIHRoaXMudHJheUhpbnQudGV4dENvbnRlbnQgPSAnU3RlZXIgeW91ciBjYXJ0IG9yIHdhaXQgZm9yIHRoZSBjb252ZXlvciB0byBicmluZyBhcHBsZXMhJztcbiAgICAgIH1cbiAgICAgIHJldHVybjtcbiAgICB9XG5cbiAgICBjb25zdCByZW5kZXJLZXkgPSBgJHtiYXNrZXQuaWR9OiR7YmFza2V0LnBhaXJlZENvdW50fToke2Jhc2tldC5mcm9zdEhpdHN9OiR7YmFza2V0LmxlYWZPYnNjdXJlZH06JHtiYXNrZXQucmFpbkJvbnVzfWA7XG4gICAgaWYgKHJlbmRlcktleSA9PT0gdGhpcy5sYXN0QmFza2V0UmVuZGVyS2V5KSByZXR1cm47XG4gICAgdGhpcy5sYXN0QmFza2V0UmVuZGVyS2V5ID0gcmVuZGVyS2V5O1xuXG4gICAgaWYgKGJhc2tldC5mcm9zdEhpdHMgPiAwKSB7XG4gICAgICB0aGlzLnRyYXlUaXRsZS50ZXh0Q29udGVudCA9IGBGUk9TVFkgQkFTS0VUISAoJHtiYXNrZXQuZnJvc3RIaXRzfSB0YXBzIHRvIHRoYXcpYDtcbiAgICAgIHRoaXMudHJheUhpbnQudGV4dENvbnRlbnQgPSAnVGFwIHRoZSBmcm9zdHkgYmFza2V0IG9uIHRoZSBiZWx0IG9yIHRhcCBQYWlyIDIgdG8gY3JhY2sgdGhlIGljZSEnO1xuICAgIH0gZWxzZSBpZiAoYmFza2V0LmlzU3VtVGVzdCkge1xuICAgICAgY29uc3QgbGFiZWxBID0gYmFza2V0LmxlYWZPYnNjdXJlZCA/ICc/JyA6IFN0cmluZyhiYXNrZXQuY291bnRBKTtcbiAgICAgIGNvbnN0IGxhYmVsQiA9IGJhc2tldC5sZWFmT2JzY3VyZWQgPyAnPycgOiBTdHJpbmcoYmFza2V0LmNvdW50Qik7XG4gICAgICBjb25zdCBwYXJpdHlBID0gYmFza2V0LmNvdW50QSAlIDIgPT09IDAgPyAnRXZlbicgOiAnT2RkJztcbiAgICAgIGNvbnN0IHBhcml0eUIgPSBiYXNrZXQuY291bnRCICUgMiA9PT0gMCA/ICdFdmVuJyA6ICdPZGQnO1xuICAgICAgdGhpcy50cmF5VGl0bGUudGV4dENvbnRlbnQgPSBiYXNrZXQubGVhZk9ic2N1cmVkXG4gICAgICAgID8gYFN1bS1UZXN0OiA/ICsgPyBBcHBsZXMgKENvdW50ICYgUGFpciEpYFxuICAgICAgICA6IGBTdW0tVGVzdDogJHtsYWJlbEF9ICgke3Bhcml0eUF9KSArICR7bGFiZWxCfSAoJHtwYXJpdHlCfSkgPSA/YDtcbiAgICAgIHRoaXMudHJheUhpbnQudGV4dENvbnRlbnQgPVxuICAgICAgICBiYXNrZXQucGFpcmVkQ291bnQgPj0gYmFza2V0LnRvdGFsIC0gMVxuICAgICAgICAgID8gYmFza2V0LnRvdGFsICUgMiA9PT0gMFxuICAgICAgICAgICAgPyAnQWxsIGFwcGxlcyBwYWlyZWQgaW50byB0d2luLWNyYXRlcyEgTm8gbGVmdG92ZXIgXHUyMTkyIEVWRU4hJ1xuICAgICAgICAgICAgOiAnMSBsb25lIGxlZnRvdmVyIGFwcGxlIHJlbWFpbnMgXHUyMTkyIE9ERCEnXG4gICAgICAgICAgOiAnUGFpciByZWQgKyBnb2xkIGFwcGxlcyBpbnRvIDItc2xvdCB0cmF5cyB0byB0ZXN0IHRoZSBzdW0hJztcbiAgICB9IGVsc2Uge1xuICAgICAgY29uc3QgY291bnRUZXh0ID0gYmFza2V0LmxlYWZPYnNjdXJlZCA/ICc/IEFwcGxlcyAoTGVhdmVzIENvdmVyaW5nIE51bWJlciEpJyA6IGAke2Jhc2tldC50b3RhbH0gQXBwbGVzYDtcbiAgICAgIGNvbnN0IGJvbnVzVGFnID0gYmFza2V0LnJhaW5Cb251cyA/ICcgXHUwMEI3IFJBSU4gMnghJyA6ICcnO1xuICAgICAgdGhpcy50cmF5VGl0bGUudGV4dENvbnRlbnQgPSBgQmFza2V0OiAke2NvdW50VGV4dH0ke2JvbnVzVGFnfWA7XG4gICAgICB0aGlzLnRyYXlIaW50LnRleHRDb250ZW50ID1cbiAgICAgICAgYmFza2V0LnBhaXJlZENvdW50ID49IGJhc2tldC50b3RhbCAtIDFcbiAgICAgICAgICA/IGJhc2tldC50b3RhbCAlIDIgPT09IDBcbiAgICAgICAgICAgID8gJ0V2ZXJ5IGFwcGxlIGhhcyBhIHR3aW4hIFJvdXRlIHRvIEVWRU4hJ1xuICAgICAgICAgICAgOiAnMSBsZWZ0b3ZlciBhcHBsZSB3aXRob3V0IGEgdHdpbiEgUm91dGUgdG8gT0REISdcbiAgICAgICAgICA6ICdUYXAgYXBwbGVzIChvciBQYWlyIDIhKSB0byBncm91cCBpbnRvIHR3aW4tY3JhdGVzLCB0aGVuIHNvcnQhJztcbiAgICB9XG5cbiAgICAvLyBCdWlsZCB2aXN1YWwgMi1zbG90IHR3aW4gdHJheXMgKyBsb29zZSBhcHBsZXNcbiAgICB0aGlzLnRyYXlTbG90cy5pbm5lckhUTUwgPSAnJztcbiAgICBjb25zdCBwYWlyc0Zvcm1lZCA9IE1hdGguZmxvb3IoYmFza2V0LnBhaXJlZENvdW50IC8gMik7XG4gICAgY29uc3QgdG90YWwgPSBiYXNrZXQudG90YWw7XG5cbiAgICAvLyBSZXByZXNlbnQgZWFjaCBhcHBsZSBpbmRleCAwLi50b3RhbC0xOiBpbmRpY2VzIDwgY291bnRBIGFyZSByZWQsID49IGNvdW50QSBhcmUgZ29sZFxuICAgIGNvbnN0IGdldEFwcGxlU3JjID0gKGlkeDogbnVtYmVyKSA9PlxuICAgICAgYmFza2V0LmlzU3VtVGVzdCAmJiBpZHggPj0gYmFza2V0LmNvdW50QVxuICAgICAgICA/ICdhc3NldHMvc3ByaXRlcy9hcHBsZV9nb2xkLnBuZydcbiAgICAgICAgOiAnYXNzZXRzL3Nwcml0ZXMvYXBwbGVfcmVkLnBuZyc7XG5cbiAgICBmb3IgKGxldCBwID0gMDsgcCA8IHBhaXJzRm9ybWVkOyBwKyspIHtcbiAgICAgIGNvbnN0IGJveCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2RpdicpO1xuICAgICAgYm94LmNsYXNzTmFtZSA9ICd0d2luLXNsb3QtYm94JztcbiAgICAgIGNvbnN0IGltZzEgPSBkb2N1bWVudC5jcmVhdGVFbGVtZW50KCdpbWcnKTtcbiAgICAgIGltZzEuY2xhc3NOYW1lID0gJ2FwcGxlLWNoaXAnO1xuICAgICAgaW1nMS5zcmMgPSBnZXRBcHBsZVNyYyhwICogMik7XG4gICAgICBpbWcxLmFsdCA9ICdBcHBsZSc7XG4gICAgICBjb25zdCBpbWcyID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnaW1nJyk7XG4gICAgICBpbWcyLmNsYXNzTmFtZSA9ICdhcHBsZS1jaGlwJztcbiAgICAgIGltZzIuc3JjID0gZ2V0QXBwbGVTcmMocCAqIDIgKyAxKTtcbiAgICAgIGltZzIuYWx0ID0gJ0FwcGxlJztcbiAgICAgIGJveC5hcHBlbmRDaGlsZChpbWcxKTtcbiAgICAgIGJveC5hcHBlbmRDaGlsZChpbWcyKTtcbiAgICAgIHRoaXMudHJheVNsb3RzLmFwcGVuZENoaWxkKGJveCk7XG4gICAgfVxuXG4gICAgY29uc3QgcmVtYWluaW5nID0gdG90YWwgLSBwYWlyc0Zvcm1lZCAqIDI7XG4gICAgaWYgKHJlbWFpbmluZyA9PT0gMSkge1xuICAgICAgLy8gU2luZ2xlIGxvbmUgbGVmdG92ZXIgYXBwbGUgaGlnaGxpZ2h0ZWQhXG4gICAgICBjb25zdCBsb25lQm94ID0gZG9jdW1lbnQuY3JlYXRlRWxlbWVudCgnZGl2Jyk7XG4gICAgICBsb25lQm94LmNsYXNzTmFtZSA9ICd0d2luLXNsb3QtYm94IGxlZnRvdmVyJztcbiAgICAgIGNvbnN0IGltZyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2ltZycpO1xuICAgICAgaW1nLmNsYXNzTmFtZSA9ICdhcHBsZS1jaGlwJztcbiAgICAgIGltZy5zcmMgPSBnZXRBcHBsZVNyYyh0b3RhbCAtIDEpO1xuICAgICAgaW1nLmFsdCA9ICdMZWZ0b3ZlciBBcHBsZSc7XG4gICAgICBsb25lQm94LmFwcGVuZENoaWxkKGltZyk7XG4gICAgICB0aGlzLnRyYXlTbG90cy5hcHBlbmRDaGlsZChsb25lQm94KTtcbiAgICB9IGVsc2UgaWYgKHJlbWFpbmluZyA+IDEpIHtcbiAgICAgIGZvciAobGV0IGkgPSBwYWlyc0Zvcm1lZCAqIDI7IGkgPCB0b3RhbDsgaSsrKSB7XG4gICAgICAgIGNvbnN0IGJ0biA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgICBidG4udHlwZSA9ICdidXR0b24nO1xuICAgICAgICBidG4uY2xhc3NOYW1lID0gJ2xvb3NlLWFwcGxlLWJ0bic7XG4gICAgICAgIGJ0bi50aXRsZSA9ICdUYXAgdG8gcGFpciAyIGFwcGxlcyc7XG4gICAgICAgIGNvbnN0IGltZyA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2ltZycpO1xuICAgICAgICBpbWcuc3JjID0gZ2V0QXBwbGVTcmMoaSk7XG4gICAgICAgIGltZy5hbHQgPSAnQXBwbGUnO1xuICAgICAgICBidG4uYXBwZW5kQ2hpbGQoaW1nKTtcbiAgICAgICAgYnRuLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIG9yY2hhcmRBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIGJ1cy5lbWl0KCd1aTpwYWlyVHdvJyk7XG4gICAgICAgIH0pO1xuICAgICAgICB0aGlzLnRyYXlTbG90cy5hcHBlbmRDaGlsZChidG4pO1xuICAgICAgfVxuICAgIH1cbiAgfVxuXG4gIHByaXZhdGUgcmVuZGVyVXBncmFkZUJhcm4oczogR2FtZVN0YXRlU25hcHNob3QpOiB2b2lkIHtcbiAgICB0aGlzLnVwZ3JhZGVIZWFkZXIudGV4dENvbnRlbnQgPSBgUk9VTkQgJHtzLnJvdW5kfSBDT01QTEVURSFgO1xuICAgIHRoaXMudXBncmFkZVN0YXRzLmlubmVySFRNTCA9IGBcbiAgICAgIDxkaXYgY2xhc3M9XCJzdGF0LWJhZGdlXCI+U2NvcmU6IDxzdHJvbmc+JHtzLnNjb3JlfTwvc3Ryb25nPjwvZGl2PlxuICAgICAgPGRpdiBjbGFzcz1cInN0YXQtYmFkZ2VcIj5DaWRlciBDb2luczogPHN0cm9uZz4ke3MuY29pbnN9PC9zdHJvbmc+PC9kaXY+XG4gICAgICA8ZGl2IGNsYXNzPVwic3RhdC1iYWRnZVwiPkNodXRlczogPHN0cm9uZz4ke3MubGl2ZXN9LyR7cy5tYXhMaXZlc308L3N0cm9uZz48L2Rpdj5cbiAgICBgO1xuXG4gICAgdGhpcy51cGdyYWRlR3JpZC5pbm5lckhUTUwgPSAnJztcbiAgICBmb3IgKGNvbnN0IHVwIG9mIFVQR1JBREVTKSB7XG4gICAgICBjb25zdCBvd25lZCA9IHMudXBncmFkZXNbdXAuaWRdO1xuICAgICAgY29uc3QgY2FuQWZmb3JkID0gcy5jb2lucyA+PSB1cC5jb3N0O1xuICAgICAgY29uc3QgY2FyZCA9IGRvY3VtZW50LmNyZWF0ZUVsZW1lbnQoJ2J1dHRvbicpO1xuICAgICAgY2FyZC50eXBlID0gJ2J1dHRvbic7XG4gICAgICBjYXJkLmNsYXNzTmFtZSA9IGB1cGdyYWRlLWNhcmQke293bmVkID8gJyBvd25lZCcgOiAnJ31gO1xuICAgICAgY2FyZC5kaXNhYmxlZCA9IG93bmVkIHx8ICFjYW5BZmZvcmQ7XG4gICAgICBjYXJkLnN0eWxlLm9wYWNpdHkgPSBvd25lZCB8fCBjYW5BZmZvcmQgPyAnMScgOiAnMC42Mic7XG4gICAgICBjYXJkLmlubmVySFRNTCA9IGBcbiAgICAgICAgPGRpdiBjbGFzcz1cInVwZ3JhZGUtdGl0bGVcIj4ke3VwLm5hbWV9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLWRlc2NcIj4ke3VwLmRlc2N9PC9kaXY+XG4gICAgICAgIDxkaXYgY2xhc3M9XCJ1cGdyYWRlLWNvc3RcIj4ke293bmVkID8gJ0VRVUlQUEVEJyA6IGAke3VwLmNvc3R9IENvaW5zYH08L2Rpdj5cbiAgICAgIGA7XG4gICAgICBpZiAoIW93bmVkICYmIGNhbkFmZm9yZCkge1xuICAgICAgICBjYXJkLmFkZEV2ZW50TGlzdGVuZXIoJ2NsaWNrJywgKCkgPT4ge1xuICAgICAgICAgIG9yY2hhcmRBdWRpby51bmxvY2tBbmRTdGFydEJnbSgpO1xuICAgICAgICAgIGJ1cy5lbWl0KCd1aTpidXlVcGdyYWRlJywgdXAuaWQpO1xuICAgICAgICB9KTtcbiAgICAgIH1cbiAgICAgIHRoaXMudXBncmFkZUdyaWQuYXBwZW5kQ2hpbGQoY2FyZCk7XG4gICAgfVxuICB9XG59XG4iXSwKICAibWFwcGluZ3MiOiAiOzs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7Ozs7OztBQUFBO0FBQUE7QUFBQSxhQUFPLFVBQVUsV0FBVztBQUFBO0FBQUE7OztBQ0E1QjtBQUFBO0FBQUE7QUFFQSxVQUFJLE1BQU0sT0FBTyxVQUFVO0FBQTNCLFVBQ0ksU0FBUztBQVNiLGVBQVMsU0FBUztBQUFBLE1BQUM7QUFTbkIsVUFBSSxPQUFPLFFBQVE7QUFDakIsZUFBTyxZQUFZLHVCQUFPLE9BQU8sSUFBSTtBQU1yQyxZQUFJLENBQUMsSUFBSSxPQUFPLEVBQUUsVUFBVyxVQUFTO0FBQUEsTUFDeEM7QUFXQSxlQUFTLEdBQUcsSUFBSSxTQUFTLE1BQU07QUFDN0IsYUFBSyxLQUFLO0FBQ1YsYUFBSyxVQUFVO0FBQ2YsYUFBSyxPQUFPLFFBQVE7QUFBQSxNQUN0QjtBQWFBLGVBQVMsWUFBWSxTQUFTLE9BQU8sSUFBSSxTQUFTLE1BQU07QUFDdEQsWUFBSSxPQUFPLE9BQU8sWUFBWTtBQUM1QixnQkFBTSxJQUFJLFVBQVUsaUNBQWlDO0FBQUEsUUFDdkQ7QUFFQSxZQUFJLFdBQVcsSUFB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U0FBaUI7QUFDbkIsY0FBTSxRQUFRLEtBQUssSUFBSSxHQUFHLEtBQUssTUFBTSxVQUFVLEVBQUUsQ0FBQztBQUNsRCxjQUFNLEtBQUssVUFBVTtBQUNyQixpQkFBUyxJQUFJLEdBQUcsSUFBSSxPQUFPLEtBQUs7QUFDOUIsZ0JBQU0sZUFBZSxFQUFFO0FBQUEsUUFDekI7QUFDQSxZQUFJLE9BQU8sTUFBTTtBQUNmLGlCQUFPLEtBQUssUUFBUSxNQUFNLFlBQVk7QUFBQSxRQUN4QztBQUFBLE1BQ0Y7QUFBQSxNQUNBLFFBQVE7QUFDTixjQUFNLFVBQVUsSUFBSTtBQUFBLE1BQ3RCO0FBQUEsTUFDQSxTQUFTO0FBQ1AsY0FBTSxVQUFVLEtBQUs7QUFBQSxNQUN2QjtBQUFBLE1BQ0EsWUFBWTtBQUNWLGNBQU0sYUFBYTtBQUFBLE1BQ3JCO0FBQUEsTUFDQSxXQUFXLFFBQVE7QUFDakIsY0FBTSxpQkFBaUIsTUFBTTtBQUFBLE1BQy9CO0FBQUEsTUFDQSxVQUFVO0FBQ1IsY0FBTSxhQUFhO0FBQUEsTUFDckI7QUFBQSxJQUNGO0FBQUEsRUFDRjtBQUVBLE9BQUs7IiwKICAibmFtZXMiOiBbIkV2ZW50RW1pdHRlciIsICJpbXBvcnRfcGhhc2VyIiwgIkV2ZW50RW1pdHRlciIsICJQaGFzZXIiLCAiUGhhc2VyIl0KfQo=
